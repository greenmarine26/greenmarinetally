// 화면 가르기 도구 한 벌 — 이름·표지로 자리를 찾아 «속 훅 / 그림»으로 자르고(cut), 고르기 값으로 가지를 치고(prune), 안 쓰는 것을 쓸고(sweep), 그림 속 저장을 올린다(lift). 조건이 어긋나면 멈춘다.
//   설계 3-1. 손으로 옮기지 않는다 — 글자·주석·data-* 는 원문 그대로 둔다.
//   쓰는 법(work.cjs·voyage.cjs 에서):
//     const L = require('./cutlib.cjs');
//     src = L.lift(src, { fn, mark, name, before }).src;                 // 그림 속 저장 → 속 함수 (cut 앞에서)
//     const c = L.cut(src, fn, mark, moveUp);                            // { params, head, tail, need, start, end, early, headOuter, tailOuter }
//     let t = L.prune(`function X({ ${c.need.join(', ')} }) {\n  ${c.tail}}\n`, { w2: true });
//     t = L.sweep(t); t = L.keepProps(t, 'P', ['fix', 'slotMode', 'holdPanel']); t = L.sweep(t);
//     L.importsFor(src, 원래자리, 새자리, t)
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const { parse } = require(ROOT + '/node_modules/@babel/parser');
const traverse = require(ROOT + '/node_modules/@babel/traverse').default;
const parseSrc = (s) => parse(s, { sourceType: 'module', plugins: ['jsx'] });
const die = (m) => { throw new Error('✘ 가르기 — ' + m); };
const SKIP = /^(loc|start|end|extra|leadingComments|trailingComments|innerComments|errors|comments|_child)$/;
const kids = (n) => Object.keys(n).filter((k) => !SKIP.test(k)).flatMap((k) => (Array.isArray(n[k]) ? n[k] : [n[k]])).filter((c) => c && typeof c.type === 'string');
const walk = (n, f) => { if (f(n) === false) return; for (const c of kids(n)) walk(c, f); };
const isHookName = (c) => { const nm = c.type === 'Identifier' ? c.name : c.type === 'MemberExpression' && c.object.name === 'React' ? c.property.name : ''; return /^use[A-Z]/.test(nm) ? nm : ''; };
const applyEdits = (src, eds) => { let r = '', p = 0; for (const x of eds.sort((a, b) => a.s - b.s || b.e - a.e)) { if (x.s < p) continue; r += src.slice(p, x.s) + x.t; p = x.e; } return r + src.slice(p); };
//  묶인 곳 없는 이름(바깥에서 와야 하는 것) — import·모듈 선언을 챙길 때와 «지운 것을 누가 아직 쓰나» 검사에 쓴다
function freeNames(code) {
  const out = new Set();
  traverse(parseSrc(code), { enter(p) { if (p.isReferencedIdentifier() && !p.scope.hasBinding(p.node.name)) out.add(p.node.name);
    if (p.isAssignmentExpression() || p.isUpdateExpression()) for (const n of Object.keys(p.getBindingIdentifiers())) if (!p.scope.hasBinding(n)) out.add(n); } });
  return out;
}

//  고르기 값으로 풀리는 식 — true·false·undefined(모름). flags = { 이름: true|false }
function val(n, F) {
  if (!n) return undefined;
  if (n.type === 'Identifier' && Object.prototype.hasOwnProperty.call(F, n.name)) return !!F[n.name];
  if (n.type === 'UnaryExpression' && n.operator === '!') { const v = val(n.argument, F); return v === undefined ? undefined : !v; }
  if (n.type === 'LogicalExpression') { const a = val(n.left, F), b = val(n.right, F);
    if (n.operator === '&&') return a === false || b === false ? false : a && b ? true : undefined;
    if (n.operator === '||') return a || b ? true : a === false && b === false ? false : undefined; }
  if (n.type === 'ParenthesizedExpression') return val(n.expression, F);
  return undefined;
}
//  가지치기 — 글은 그대로 두고 죽은 갈래만 지운다(주석도 남는다)
function prune(src, F) {
  const ast = parseSrc(src);
  const out = (n) => { const eds = []; collect(n, eds, true); return apply(n.start, n.end, eds); };   // 노드 글(안쪽 고침을 먹인 것)
  const apply = (s, e, eds) => { let r = '', p = s; for (const x of eds.sort((a, b) => a.s - b.s)) { if (x.s < p) continue; r += src.slice(p, x.s) + x.t; p = x.e; } return r + src.slice(p, e); };
  const paren = (n) => { const t = out(n); return /^(ConditionalExpression|LogicalExpression|ArrowFunctionExpression|AssignmentExpression|SequenceExpression|JSX)/.test(n.type) ? `(${t})` : t; };
  //  돌려주는 값 — 바꿀 글 또는 null(그대로 두고 안쪽만)
  function fold(n) {
    if (n.type === 'ConditionalExpression') { const v = val(n.test, F); if (v !== undefined) return paren(v ? n.consequent : n.alternate); }
    if (n.type === 'LogicalExpression') {
      const a = val(n.left, F), b = val(n.right, F);
      if (n.operator === '&&') { if (a === false) return 'false'; if (b === false) return 'false'; if (a === true) return paren(n.right); if (b === true && a === undefined) return paren(n.left); }
      if (n.operator === '||') { if (a === true) return 'true'; if (a === false) return paren(n.right); if (b === false) return paren(n.left); }
    }
    if (n.type === 'UnaryExpression') { const v = val(n, F); if (v !== undefined) return String(v); }
    return null;
  }
  function collect(n, eds, self) {
    if (!n || typeof n.type !== 'string') return;
    if (!self) {
      if (n.type === 'JSXExpressionContainer' && n.expression.type !== 'JSXEmptyExpression') {
        const e = n.expression; const v = val(e, F) ?? (e.type === 'ConditionalExpression' && val(e.test, F) !== undefined ? ((k) => (k.type === 'NullLiteral' ? false : undefined))(val(e.test, F) ? e.consequent : e.alternate) : undefined);
        if (v === false && n._child) { eds.push({ s: n.start, e: n.end, t: '' }); return; }
      }
      if (n.type === 'IfStatement') { const v = val(n.test, F);
        if (v === false) { eds.push({ s: n.start, e: n.end, t: n.alternate ? out(n.alternate) : '' }); return; }
        if (v === true) { eds.push({ s: n.start, e: n.end, t: out(n.consequent) }); return; }
        const sp = n.test.type === 'LogicalExpression' ? fold(n.test) : null; if (sp) { eds.push({ s: n.test.start, e: n.test.end, t: sp }); collect(n.consequent, eds); collect(n.alternate, eds); return; } }
      const f = fold(n); if (f !== null) { eds.push({ s: n.start, e: n.end, t: f }); return; }
    } else { const f = /Expression$/.test(n.type) ? fold(n) : null; if (f !== null) { eds.push({ s: n.start, e: n.end, t: f }); return; } }
    for (const k of Object.keys(n)) { if (SKIP.test(k)) continue; const c = n[k];
      if (Array.isArray(c)) { if ((n.type === 'JSXElement' || n.type === 'JSXFragment') && k === 'children') c.forEach((x) => { if (x) x._child = true; }); c.forEach((x) => collect(x, eds)); }
      else if (c && typeof c === 'object') collect(c, eds); }
  }
  const eds = []; collect(ast.program, eds);
  return apply(0, src.length, eds);
}

//  쓰는 import 만 남긴다. from = 원래 파일 자리, to = 새 파일 자리, code = 새 파일 몸(그대로 파싱되어야 한다)
function importsFor(src, from, to, code) {
  const used = freeNames(code); const out = [];
  for (const n of parseSrc(src).program.body) { if (n.type !== 'ImportDeclaration') continue;
    const sp = n.specifiers.filter((s) => used.has(s.local.name) || s.local.name === 'React'); if (!sp.length) continue;
    let p = n.source.value; if (p.startsWith('.')) { p = path.posix.relative(path.posix.dirname(to), path.posix.normalize(path.posix.join(path.posix.dirname(from), p))); if (!p.startsWith('.')) p = './' + p; }
    const d = sp.find((s) => s.type === 'ImportDefaultSpecifier'), ns = sp.find((s) => s.type === 'ImportNamespaceSpecifier'), nm = sp.filter((s) => s.type === 'ImportSpecifier').map((s) => (s.imported.name === s.local.name ? s.local.name : `${s.imported.name} as ${s.local.name}`));
    out.push(`import ${[d && d.local.name, ns && `* as ${ns.local.name}`, nm.length && `{ ${nm.join(', ')} }`].filter(Boolean).join(', ')} from '${p}';`); }
  return out.join('\n');
}

//  최상위 함수 하나를 찾는다
function topFn(ast, fn) {
  let found = null;
  traverse(ast, { FunctionDeclaration(p) { if (p.node.id && p.node.id.name === fn && (p.parentPath.isProgram() || p.parentPath.isExportNamedDeclaration() || p.parentPath.isExportDefaultDeclaration())) { found = p; p.stop(); } } });
  if (!found) die(`함수 ${fn} 없음`); return found;
}
//  표지(문장의 첫 글자들)로 시작하는 몸 문장 — 없거나 둘 이상이면 멈춘다
function markAt(src, body, fn, mark) {
  const hit = body.map((s, i) => [s, i]).filter(([s]) => src.slice(s.node.start, s.node.end).startsWith(mark));
  if (hit.length !== 1) die(`${fn} 에서 표지 «${mark}» 가 ${hit.length}곳 (한 곳이어야 한다)`);
  return hit[0][1];
}
//  함수 하나를 자른다 — 머리(훅·셈)와 꼬리(그림). mark = 꼬리 첫 문장(없으면 첫 return). moveUp = 꼬리에 있지만 머리가 쓰는 선언 이름.
//   멈추는 조건: 표지 뒤에 훅 · 속이 그림 이름을 씀 · 그림이 속 값을 고쳐 씀 · 머리에 이른 return(opts.early 를 줘야 지난다)
function cut(src, fn, mark, moveUp = [], opts = {}) {
  const p = topFn(parseSrc(src), fn);
  const body = p.get('body').get('body'); const txt = (n) => src.slice(n.start, n.end);
  const i = mark ? markAt(src, body, fn, mark) : body.findIndex((s) => s.isReturnStatement());
  if (i < 0) die(`${fn} 에 return 이 없음`);
  const cs = body[i].node.start; const bind = { ...p.scope.bindings, ...p.get('body').scope.bindings };
  p.traverse({ CallExpression(q) { const n = isHookName(q.node.callee); if (n && q.node.start >= cs) die(`${fn} 의 표지 뒤에 훅 ${n}`); } });
  const up = moveUp.map((nm) => { const b = body.find((s) => s.isVariableDeclaration() && s.node.start >= cs && s.node.declarations.some((d) => d.id.name === nm)); if (!b) die(`${fn} 꼬리에 ${nm} 선언이 없음`); return b.node; });
  const isUp = (pos) => up.some((n) => pos >= n.start && pos < n.end); const inTail = (pos) => pos >= cs && !isUp(pos);
  const need = [], back = [];
  for (const [n, b] of Object.entries(bind)) { const at = b.identifier.start; const rs = [...b.referencePaths, ...b.constantViolations].map((x) => x.node.start);
    if (!inTail(at) && rs.some(inTail)) need.push(n); if (inTail(at) && rs.some((x) => !inTail(x))) back.push(n); if (!inTail(at) && b.constantViolations.some((v) => inTail(v.node.start))) die(`${fn} 그림이 속 값 ${n} 을 고쳐 쓴다`); }
  if (back.length) die(`${fn} 의 속이 그림 이름을 쓴다: ${back.join(' ')}`);
  const early = [];
  for (const s of body.slice(0, i)) walk(s.node, (n) => { if (/Function|ClassMethod|ObjectMethod/.test(n.type)) return false; if (n.type === 'ReturnStatement') early.push(txt(n)); });
  if (early.length && !opts.early) die(`${fn} 의 머리에 이른 return 이 있다(속 훅이 그림을 돌려주게 된다): ${early.join(' | ').slice(0, 200)}`);
  let tail = src.slice(cs, p.node.body.end - 1); for (const n of [...up].sort((a, b) => b.start - a.start)) tail = tail.slice(0, n.start - cs) + tail.slice(n.end - cs);
  const head = src.slice(p.node.body.start + 1, cs) + up.map((n) => '  ' + txt(n)).join('\n') + '\n';
  //  모듈 최상위의 것(import 아닌 상수·함수) 가운데 머리·꼬리가 쓰는 이름 — 새 파일에 챙겨 줘야 한다
  const mod = Object.entries(p.scope.getProgramParent().bindings).filter(([, b]) => b.kind !== 'module');
  const used = (a, z, skip) => mod.filter(([, b]) => [...b.referencePaths, ...b.constantViolations].some((x) => x.node.start >= a && x.node.start < z && !(skip && skip(x.node.start)))).map(([n]) => n);
  const P = p.node.params;
  return { params: P.length ? src.slice(P[0].start, P[P.length - 1].end) : '', head, tail, need, start: p.node.start, end: p.node.end, early,
    headOuter: [...new Set([...used(p.node.start, cs), ...up.flatMap((n) => used(n.start, n.end))])], tailOuter: used(cs, p.node.end, isUp) };
}

//  지운 범위를 «줄째» 넓힌다 — 그 줄에 다른 것이 없을 때만
function wholeLines(src, s, e) {
  const ls = src.lastIndexOf('\n', s - 1) + 1; let le = src.indexOf('\n', e); if (le < 0) le = src.length;
  if (/^[ \t]*$/.test(src.slice(ls, s)) && /^[ \t]*(\/\/[^\n]*)?$/.test(src.slice(e, le))) return { s: ls, e: Math.min(src.length, le + 1), t: '' };
  return { s, e, t: '' };
}
//  목록(속성·선언자)에서 몇 개만 남기는 고침 — 남는 것 사이의 쉼표·줄바꿈은 원문 그대로
function keepItems(src, items, keep, closeAt) {
  const idx = items.map((x, i) => i).filter((i) => keep(items[i]));
  if (idx.length === items.length) return null;
  if (!idx.length) return { s: items[0].start, e: closeAt, t: '' };
  let t = ''; idx.forEach((i, k) => { if (k) t += src.slice(items[i - 1].end, items[i].start); t += src.slice(items[i].start, items[i].end); });
  return { s: items[0].start, e: items[items.length - 1].end, t };
}
const alwaysLeaves = (s) => s && (s.type === 'ReturnStatement' || s.type === 'ThrowStatement' || (s.type === 'BlockStatement' && s.body.some(alwaysLeaves)) || (s.type === 'IfStatement' && !!s.alternate && alwaysLeaves(s.consequent) && alwaysLeaves(s.alternate)));
//  돌아간 뒤의 문장(함수 선언은 남긴다)
function cutUnreachable(src) {
  const eds = [];
  walk(parseSrc(src).program, (n) => { if (n.type !== 'BlockStatement') return; const i = n.body.findIndex(alwaysLeaves); if (i < 0) return;
    for (const s of n.body.slice(i + 1)) if (s.type !== 'FunctionDeclaration') eds.push(wholeLines(src, s.start, s.end)); });
  return eds.length ? applyEdits(src, eds) : src;
}
//  지워도 되는 첫 값인가 — 훅·저장·상태 바꾸기·바깥 값 고치기가 «바로 도는» 선언은 안 지우고 멈춘다
function mustBePure(declPath) {
  const init = declPath.get('init'); if (!init.node) return;
  const bad = (p) => {
    if (p.isFunction() && !(p.parentPath.isCallExpression() && p.parentPath.node.callee === p.node)) return p.skip();
    if (p.isCallExpression()) { const c = p.node.callee; const nm = c.type === 'Identifier' ? c.name : ''; if (isHookName(c) || /^(fb[A-Z]|set[A-Z]|alert$|confirm$|prompt$)/.test(nm)) die(`안 쓰는 선언이 일을 한다 — ${nm || isHookName(c)} (${declPath.toString().slice(0, 80)})`); }
    if (p.isAwaitExpression()) die(`안 쓰는 선언에 await — ${declPath.toString().slice(0, 80)}`);
    if (p.isAssignmentExpression() || p.isUpdateExpression()) for (const n of Object.keys(p.getBindingIdentifiers())) { const b = p.scope.getBinding(n); if (!b || b.identifier.start < init.node.start || b.identifier.start >= init.node.end) die(`안 쓰는 선언이 바깥 값 ${n} 을 고친다 — ${declPath.toString().slice(0, 80)}`); }
  };
  bad(init); if (!init.isFunction()) init.traverse({ enter: bad });
}
//  안 쓰는 선언 — 살아 있는 글에서 닿는 것만 남긴다(서로만 부르는 묶음도 함께 지운다). 최상위 함수의 { 받는 값 } 도 안 쓰면 뺀다.
function dropDead(src) {
  const units = []; const params = [];
  //  모듈과 최상위 함수의 몸만 본다 — 누름 처리 같은 안쪽 함수의 글은 건드리지 않는다
  const top = (p) => { const f = p.getFunctionParent(); return !f || f.parentPath.isProgram() || f.parentPath.isExportNamedDeclaration() || f.parentPath.isExportDefaultDeclaration(); };
  traverse(parseSrc(src), {
    VariableDeclarator(p) { const d = p.parentPath; const up = d.parentPath; if (!top(p) || up.isExportNamedDeclaration() || up.isFor() || up.isForInStatement() || up.isForOfStatement()) return;
      units.push({ kind: 'var', path: p, node: p.node, decl: d.node, binds: Object.keys(p.get('id').getBindingIdentifiers()).map((n) => p.scope.getBinding(n)) }); },
    FunctionDeclaration(p) { const up = p.parentPath; if ((up.isProgram() || up.isExportNamedDeclaration() || up.isExportDefaultDeclaration()) && p.node.params.length === 1 && p.node.params[0].type === 'ObjectPattern') params.push({ pat: p.node.params[0], scope: p.scope });
      if (up.isExportNamedDeclaration() || up.isExportDefaultDeclaration() || !p.node.id || !(up.isProgram() || top(p.parentPath))) return; units.push({ kind: 'fn', node: p.node, binds: [p.parentPath.scope.getBinding(p.node.id.name)] }); },
  });
  const refs = (b) => [...b.referencePaths, ...b.constantViolations.filter((v) => !v.isVariableDeclarator() && !v.isFunctionDeclaration())].map((x) => x.node.start);
  const dead = new Set(units); const inDead = (pos) => { for (const u of dead) if (pos >= u.node.start && pos < u.node.end) return true; return false; };
  for (let more = true; more;) { more = false; for (const u of [...dead]) if (u.binds.some((b) => refs(b).some((r) => !inDead(r)))) { dead.delete(u); more = true; } }
  const covered = (u) => [...dead].some((o) => o !== u && o.node.start <= u.node.start && o.node.end >= u.node.end);
  for (const u of dead) if (u.kind === 'var' && !covered(u)) mustBePure(u.path);
  const eds = [];
  const byDecl = new Map(); for (const u of units) if (u.kind === 'var') { if (!byDecl.has(u.decl)) byDecl.set(u.decl, []); byDecl.get(u.decl).push(u); }
  for (const u of dead) if (u.kind === 'fn') eds.push(wholeLines(src, u.node.start, u.node.end));
  for (const [decl, us] of byDecl) {
    const gone = us.filter((u) => dead.has(u));
    if (gone.length === us.length) eds.push(wholeLines(src, decl.start, decl.end));
    else if (gone.length) { const e = keepItems(src, decl.declarations, (x) => !gone.some((u) => u.node === x), decl.declarations[decl.declarations.length - 1].end); eds.push(e); }
  }
  //  { a, b, c } = v 와 function X({ a, b }) — 안 쓰는 이름만 뺀다(... 이 있으면 건드리지 않는다)
  const thin = (pat, scope) => { if (pat.properties.some((x) => x.type === 'RestElement')) return;
    const e = keepItems(src, pat.properties, (x) => { if (x.computed) return true; let v = x.value; if (v.type === 'AssignmentPattern') v = v.left; if (v.type !== 'Identifier') return true; const b = scope.getBinding(v.name); return refs(b).some((r) => !inDead(r)); }, pat.end - 1);
    if (e) eds.push(e); };
  for (const u of units) if (u.kind === 'var' && !dead.has(u) && u.node.id.type === 'ObjectPattern') thin(u.node.id, u.path.scope);
  for (const x of params) thin(x.pat, x.scope);
  return eds.length ? applyEdits(src, eds) : src;
}
//  쓸기 — 돌아간 뒤의 문장과 안 쓰는 선언을 더 없을 때까지 지운다. 지운 탓에 새로 묶인 곳 없는 이름이 생기면 멈춘다.
function sweep(src) {
  const before = freeNames(src); let cur = src;
  for (let i = 0; ; i++) { if (i > 50) die('쓸기가 끝나지 않는다'); const next = dropDead(cutUnreachable(cur)); if (next === cur) break; parseSrc(next); cur = next; }
  const lost = [...freeNames(cur)].filter((n) => !before.has(n)); if (lost.length) die('쓸고 나니 쓰는데 선언이 없는 이름: ' + lost.join(' '));
  return cur;
}

//  객체 선언(const P = 조건 ? {…} : null)에서 적은 열쇠만 남긴다. 다른 열쇠를 읽는 곳이 남아 있으면 멈춘다(먼저 sweep 할 것).
function keepProps(src, name, keys) {
  const found = [];
  traverse(parseSrc(src), { VariableDeclarator(p) { if (p.node.id.name === name) found.push(p); } });
  if (found.length !== 1) die(`${name} 선언이 ${found.length}곳 (한 곳이어야 한다)`);
  const p = found[0]; const objs = [];
  const dig = (n) => { if (!n) return; if (n.type === 'ObjectExpression') objs.push(n); else if (n.type === 'ConditionalExpression') { dig(n.consequent); dig(n.alternate); } else if (n.type === 'LogicalExpression') dig(n.right); };
  dig(p.node.init); if (!objs.length) die(`${name} 에 객체가 없다`);
  const have = new Set(); const eds = [];
  for (const o of objs) {
    for (const x of o.properties) { if (x.type === 'SpreadElement' || x.computed) die(`${name} 에 펼침·계산 열쇠가 있다`); have.add(x.key.name || x.key.value); }
    const e = keepItems(src, o.properties, (x) => keys.includes(x.key.name || x.key.value), o.end - 1); if (e) eds.push(e);
  }
  const miss = keys.filter((k) => !have.has(k)); if (miss.length) die(`${name} 에 없는 열쇠: ${miss.join(' ')}`);
  for (const r of p.scope.getBinding(name).referencePaths) { const m = r.parentPath; const mem = (m.isMemberExpression() || m.isOptionalMemberExpression()) && m.node.object === r.node;
    if (mem) { if (m.node.computed || !keys.includes(m.node.property.name)) die(`지우는 열쇠를 아직 읽는다: ${m.toString().slice(0, 80)}`); }
    else if (!(m.isLogicalExpression() || m.isIfStatement() || m.isUnaryExpression() || (m.isConditionalExpression() && m.node.test === r.node))) die(`${name} 을 통째로 넘기는 곳이 있다: ${m.toString().slice(0, 80)}`); }
  return applyEdits(src, eds);
}

//  그림 속 저장을 속 함수로 올린다. cut 앞의 원문에서 한다.
//    fn     — 저장이 든 최상위 함수 이름
//    mark   — 옮길 곳 안의 글(함수 안에서 한 곳이어야 한다). 그 글을 감싼 «가장 안쪽 함수»를 통째로 옮긴다. stmt: true 면 그 글로 시작하는 문장을 옮긴다.
//    name   — 속에서 부를 이름
//    before — 새 함수를 둘 자리: fn 몸의 이 표지 문장 바로 앞(보통 cut 의 표지와 같다)
//    head   — before 뒤에 선언됐지만 속에 있게 될 이름(cut 의 moveUp)
//    몸은 글자 그대로. 그림에만 있는 값(.map 의 c 등)은 앞쪽 받는 값으로 바뀌고, 부르던 자리는 () => name(c) 가 된다. 돌려주는 값 { src, params }
function lift(src, { fn, mark, name, before, stmt = false, head = [] }) {
  const p = topFn(parseSrc(src), fn);
  const body = p.get('body').get('body');
  const bi = markAt(src, body, fn, before); const at = body[bi].node.start;
  if (p.scope.hasBinding(name)) die(`${fn} 에 이미 ${name} 이 있다`);
  const seg = src.slice(p.node.start, p.node.end);
  const hits = []; for (let i = seg.indexOf(mark); i >= 0; i = seg.indexOf(mark, i + 1)) hits.push(p.node.start + i);
  if (!hits.length) die(`${fn} 에 «${mark}» 가 없다`);
  let target = null;
  if (stmt) { const st = []; p.traverse({ Statement(q) { if (!q.isBlockStatement() && src.slice(q.node.start, q.node.end).startsWith(mark)) st.push(q); } });
    if (st.length !== 1) die(`«${mark}» 로 시작하는 문장이 ${st.length}곳`); target = st[0]; }
  else { if (hits.length !== 1) die(`${fn} 에 «${mark}» 가 ${hits.length}곳 (한 곳이어야 한다)`);
    p.traverse({ Function(q) { if (q.node.start <= hits[0] && q.node.end >= hits[0] + mark.length && (!target || q.node.start > target.node.start)) target = q; } });
    if (!target) die(`«${mark}» 를 감싼 함수가 없다`); if (target.isFunctionDeclaration() || target.isObjectMethod()) die(`«${mark}» 를 감싼 것이 이름 있는 함수·메서드다`); }
  const node = target.node; if (node.start < at) die(`«${mark}» 가 표지 앞(속)에 있다 — 올릴 것이 없다`);
  //  그림에만 있는 이름 — fn 안에서 선언됐고, 옮길 것 밖이며, 속(표지 앞·받는 값·head)이 아닌 것
  const free = []; const fnScope = p.scope;
  target.traverse({ enter(q) {
    const names = q.isReferencedIdentifier() ? [q.node.name] : (q.isAssignmentExpression() || q.isUpdateExpression()) ? Object.keys(q.getBindingIdentifiers()) : [];
    for (const n of names) { const b = q.scope.getBinding(n); if (!b) continue; const d = b.identifier.start;
      if (d >= node.start && d < node.end) continue; if (d < p.node.start || d >= p.node.end) continue;
      if (b.scope === fnScope && (b.kind === 'param' || d < at || head.includes(n))) continue;
      if (q.isAssignmentExpression() || q.isUpdateExpression()) die(`옮길 몸이 그림의 값 ${n} 을 고쳐 쓴다`);
      if (!free.includes(n)) free.push(n); }
  } });
  let decl, call;
  if (stmt) {
    let jumps = ''; walk(node, (n) => { if (/Function/.test(n.type)) return false; if (/^(Return|Break|Continue)Statement$/.test(n.type)) jumps = n.type; });
    if (jumps) die(`옮길 문장에 ${jumps} 가 있다`);
    let aw = false; walk(node, (n) => { if (/Function/.test(n.type)) return false; if (n.type === 'AwaitExpression') aw = true; });
    decl = `const ${name} = ${aw ? 'async ' : ''}(${free.join(', ')}) => {\n    ${src.slice(node.start, node.end)}\n  };`;
    call = `${aw ? 'await ' : ''}${name}(${free.join(', ')});`;
  } else {
    let t = src.slice(node.start, node.end);
    if (free.length) {
      if (node.params.length) { const a = node.params[0].start - node.start; const paren = /\(\s*$/.test(t.slice(0, a));
        t = paren ? t.slice(0, a) + free.join(', ') + ', ' + t.slice(a) : t.slice(0, a) + '(' + free.join(', ') + ', ' + t.slice(a, node.params[0].end - node.start) + ')' + t.slice(node.params[0].end - node.start); }
      else { const i = t.indexOf('()'); if (i < 0) die('받는 값 괄호를 못 찾음'); t = t.slice(0, i) + '(' + free.join(', ') + ')' + t.slice(i + 2); }
    }
    decl = `const ${name} = ${t};`;
    call = !free.length ? name : node.params.length ? `(...args) => ${name}(${free.join(', ')}, ...args)` : `() => ${name}(${free.join(', ')})`;
  }
  const ls = src.lastIndexOf('\n', at - 1) + 1;
  const out = applyEdits(src, [{ s: ls, e: ls, t: `  ${decl}\n` }, { s: node.start, e: node.end, t: call }]);
  parseSrc(out); return { src: out, params: free };
}

module.exports = { ROOT, parseSrc, traverse, prune, importsFor, cut, sweep, lift, keepProps, freeNames, die };
