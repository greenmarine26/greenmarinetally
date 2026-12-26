// 신·구 화면 목록 만들기 — 화면 고르기를 모두 끈 때와 모두 켠 때 닿는 화면 조각을 소스에서 세어 «구만·신만·함께»로 가른다(읽기 전용).
//   쓰는 법: node tools/split_list.cjs [--md 파일]  — 고르기 이름(newHome·newOn·findUi·findOn·workNew…)이 든 조건은 켠 값·끈 값으로 풀어 죽은 갈래를 뺀다.
const fs = require('fs'), path = require('path');
const { parse } = require('@babel/parser');
const traverse = require('@babel/traverse').default;
const ROOT = path.resolve(__dirname, '..');
//  고르기 값이 담기는 이름. w2On·w2Pane·w2 는 새 화면이어도 참이 아닐 때가 있어(수동·손 물음) 켠 때는 «모름»으로 둔다.
const FLAG = new Set(['newHome', 'newOn', 'findUi', 'findOn', 'workNew', 'workNewOn', 'w2On', 'w2Pane', 'w2', 'newStart', 'xrayNew', 'homeNew']);
const MAYBE = new Set(['w2On', 'w2Pane', 'w2', 'newStart']);
const rel = (f) => path.relative(ROOT, f).replace(/\\/g, '/');
const resolve = (from, s) => {
  if (!s.startsWith('.')) return null;
  const b = path.resolve(path.dirname(from), s.split('?')[0]);
  for (const c of [b, b + '.js', b + '.jsx', b + '/index.js']) if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  return null;
};
const mods = new Map();
function load(f) {
  if (mods.has(f)) return mods.get(f);
  const m = { f, imports: {}, exports: {}, decl: {}, stars: [], side: [], top: [] };
  mods.set(f, m);
  if (!/\.(jsx?|mjs)$/.test(f)) return m;
  const ast = parse(fs.readFileSync(f, 'utf8'), { sourceType: 'module', plugins: ['jsx'] });
  m.ast = ast;
  for (const n of ast.program.body) {
    if (n.type === 'ImportDeclaration') {
      const t = resolve(f, n.source.value);
      if (t && !n.specifiers.length) m.side.push(t);
      for (const s of n.specifiers) if (t) m.imports[s.local.name] = [t, s.type === 'ImportDefaultSpecifier' ? 'default' : s.type === 'ImportNamespaceSpecifier' ? '*' : s.imported.name];
      continue;
    }
    if (n.type === 'ExportAllDeclaration') { const t = resolve(f, n.source.value); if (t) m.stars.push(t); continue; }
    if (n.type === 'ExportNamedDeclaration' && n.source) { const t = resolve(f, n.source.value); for (const s of n.specifiers) m.exports[s.exported.name] = t ? [t, s.local.name] : null; continue; }
    const d = (n.type === 'ExportNamedDeclaration' || n.type === 'ExportDefaultDeclaration') ? n.declaration : n;
    if (n.type === 'ExportNamedDeclaration') for (const s of n.specifiers || []) m.exports[s.exported.name] = s.local.name;
    if (n.type === 'ExportDefaultDeclaration') {
      if (d.type === 'Identifier') m.exports.default = d.name;
      else { const nm = d.id ? d.id.name : 'default'; m.decl[nm] = d; m.exports.default = nm; }
      continue;
    }
    if (!d) continue;
    if (d.type === 'FunctionDeclaration' || d.type === 'ClassDeclaration') { m.decl[d.id.name] = d; if (n !== d) m.exports[d.id.name] = d.id.name; }
    else if (d.type === 'VariableDeclaration') for (const v of d.declarations) {
      const ids = []; (function w(p) { if (!p) return; if (p.type === 'Identifier') ids.push(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach((x) => w(x.value || x.argument)); else if (p.type === 'ArrayPattern') p.elements.forEach(w); else if (p.type === 'AssignmentPattern') w(p.left); })(v.id);
      for (const i of ids) { m.decl[i] = v; if (n !== d) m.exports[i] = i; }
    } else m.top.push(n);
  }
  return m;
}
function find(f, name, seen = new Set()) {   // 내보낸 이름 → [파일, 그 파일 안의 이름]
  const k = f + '#' + name; if (seen.has(k)) return null; seen.add(k);
  const m = load(f); const e = m.exports[name];
  if (Array.isArray(e)) return find(e[0], e[1], seen);
  if (e) { if (m.decl[e]) return [f, e]; if (m.imports[e]) return m.imports[e][1] === '*' ? [m.imports[e][0], '*'] : find(m.imports[e][0], m.imports[e][1], seen); return null; }
  for (const s of m.stars) { const r = find(s, name, seen); if (r) return r; }
  return null;
}
const ev = (n, on) => {   // 고르기 값으로 풀리는 조건 — true·false·undefined(모름)
  if (!n) return undefined;
  if (n.type === 'Identifier' && FLAG.has(n.name)) return on ? (MAYBE.has(n.name) ? undefined : true) : false;
  if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && /^(isWorkNew|isNewHomeOn|isNewXrayOn|isScreenOn)$/.test(n.callee.name)) return on;
  if (n.type === 'UnaryExpression' && n.operator === '!') { const v = ev(n.argument, on); return v === undefined ? undefined : !v; }
  if (n.type === 'LogicalExpression') {
    const a = ev(n.left, on), b = ev(n.right, on);
    if (n.operator === '&&') return a === false || b === false ? false : a && b ? true : undefined;
    if (n.operator === '||') return a || b ? true : a === false && b === false ? false : undefined;
  }
  return undefined;
};
const exits = (n) => !!n && (n.type === 'ReturnStatement' || (n.type === 'BlockStatement' && n.body.some(exits)));
function refs(m, node, on) {   // 살아 있는 갈래에서 쓰는 이름들
  const out = new Set(), dyn = new Set(); let jsx = false;
  const own = new Set([...Object.keys(m.decl), ...Object.keys(m.imports)]);
  (function w(n, sh) {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { for (const x of n) w(x, sh); return; }
    if (!n.type) return;
    if (n.type === 'IfStatement') { const v = ev(n.test, on); w(n.test, sh); if (v !== false) w(n.consequent, sh); if (v !== true) w(n.alternate, sh); return; }
    if (n.type === 'ConditionalExpression') { const v = ev(n.test, on); w(n.test, sh); if (v !== false) w(n.consequent, sh); if (v !== true) w(n.alternate, sh); return; }
    if (n.type === 'LogicalExpression') { w(n.left, sh); const a = ev(n.left, on); if ((n.operator === '&&' && a === false) || (n.operator === '||' && a === true)) return; w(n.right, sh); return; }
    if (n.type === 'BlockStatement') { for (const s of n.body) { w(s, sh); if (s.type === 'IfStatement' && ev(s.test, on) === true && exits(s.consequent)) break; } return; }
    if (n.type === 'Identifier' || n.type === 'JSXIdentifier') { if (own.has(n.name)) out.add(n.name); return; }
    if (n.type === 'JSXElement' || n.type === 'JSXFragment') jsx = true;
    if (n.type === 'CallExpression' && n.callee.type === 'Import' && n.arguments[0].type === 'StringLiteral') { const t = resolve(m.f, n.arguments[0].value); if (t) dyn.add(t); }
    if (n.type === 'ImportExpression' && n.source.type === 'StringLiteral') { const t = resolve(m.f, n.source.value); if (t) dyn.add(t); }
    if ((n.type === 'MemberExpression' || n.type === 'OptionalMemberExpression') && !n.computed) { w(n.object, sh); return; }
    if (n.type === 'JSXMemberExpression') { w(n.object, sh); return; }
    if (n.type === 'JSXAttribute') { w(n.value, sh); return; }
    if (n.type === 'ObjectProperty' && !n.computed) { w(n.value, sh); return; }
    for (const k of Object.keys(n)) { if (k === 'loc' || k === 'leadingComments' || k === 'trailingComments' || k === 'innerComments' || k === 'extra') continue; const v = n[k]; if (v && typeof v === 'object') w(v, sh); }
  })(node, null);
  return { out, dyn, jsx };
}
const jsxOf = new Map();
function walk(on, cut = new Set()) {
  const seen = new Map(), q = [[path.join(ROOT, 'src/App.jsx'), 'App', '']];
  const push = (f, n, from) => q.push([f, n, from]);
  const appDef = load(path.join(ROOT, 'src/App.jsx')).exports.default; q[0][1] = appDef;
  while (q.length) {
    const [f, name, from] = q.shift(); const k = rel(f) + '#' + name;
    if (seen.has(k)) { if (from) seen.get(k).add(from); continue; }
    if (cut.has(rel(f)) && !cut.keep) { if (!cut.onlyFiles) continue; }
    seen.set(k, new Set(from ? [from] : []));
    const m = load(f); const node = m.decl[name]; if (!node) { if (name === '*') for (const e of Object.keys(m.exports)) { const r = find(f, e); if (r) push(r[0], r[1], k); } continue; }
    const r = refs(m, node, on); jsxOf.set(k, r.jsx || jsxOf.get(k));
    for (const id of r.out) {
      if (m.decl[id] && id !== name) push(f, id, k);
      else if (m.imports[id]) { const [t, nm] = m.imports[id]; const x = nm === '*' ? [t, '*'] : find(t, nm); if (x) push(x[0], x[1], k); }
    }
    for (const t of r.dyn) for (const e of Object.keys(load(t).exports)) { const x = find(t, e); if (x) push(x[0], x[1], k); }
  }
  return seen;
}
const isPiece = (k) => /#[A-Z][A-Za-z0-9]*$/.test(k) && /\.jsx#/.test(k) && jsxOf.get(k) && !/#[A-Z0-9_]+$/.test(k);
const OLD_FILES = process.env.OLD_FILES ? process.env.OLD_FILES.split(',') : ['src/pages/HomePage.jsx', 'src/pages/VoyagePage.jsx', 'src/components/XrayTab.jsx', 'src/components/BayViewWork.jsx', 'src/components/GuidedWorkPanel.jsx', 'src/components/SearchPanel.jsx'];
const off = walk(false), on = walk(true), onCut = walk(true, new Set(OLD_FILES));
const all = new Set([...off.keys(), ...on.keys()]);
const rows = [...all].filter(isPiece).map((k) => {
  const o = off.has(k), n = on.has(k);
  return { k, kind: o && n ? '함께' : o ? '구만' : '신만', lost: n && !onCut.has(k), from: [...new Set([...(on.get(k) || []), ...(off.get(k) || [])])] };
}).sort((a, b) => a.kind.localeCompare(b.kind) || a.k.localeCompare(b.k));
const cnt = (f) => rows.filter(f).length;
const head = `조각 ${rows.length} — 구만 ${cnt((r) => r.kind === '구만')} · 신만 ${cnt((r) => r.kind === '신만')} · 함께 ${cnt((r) => r.kind === '함께')} / 옛 파일을 지우면 새 화면에서 없어지는 것 ${cnt((r) => r.lost)}(함께 ${cnt((r) => r.lost && r.kind === '함께')} · 신만 ${cnt((r) => r.lost && r.kind === '신만')})`;
console.log(head);
const i = process.argv.indexOf('--md');
if (i > 0) {
  const nm = (k) => k.replace(/^src\//, '').replace('#', ' · ');
  fs.writeFileSync(process.argv[i + 1], `${head}\n\n| 조각 | 갈래 | 옛 파일을 지우면 새 화면에서 | 여는 곳 |\n|---|---|---|---|\n` + rows.map((r) => `| ${nm(r.k)} | ${r.kind} | ${r.lost ? '없어짐' : r.kind === '구만' ? '-' : '남음'} | ${r.from.slice(0, 5).map((x) => x.split('#')[1]).join(', ')}${r.from.length > 5 ? ` 외 ${r.from.length - 5}` : ''} |`).join('\n') + '\n');
}
if (process.argv.includes('--lost')) for (const r of rows.filter((x) => x.lost)) console.log(r.kind, r.k, '<-', r.from.map((x) => x.split('#')[1]).join(','));
module.exports = { rows };
