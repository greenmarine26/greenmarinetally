// 작업 화면 가르기(2단) — GuidedWorkPanel → SearchPanel → BayViewWork 를 «속 훅 / 옛 그림 / 새 그림 / 문패»로 도구가 가른다. 글자·주석·data-* 는 원문 그대로.
//   쓰는 법(새 바탕에서): git checkout <바탕> -- src/components/{BayViewWork,SearchPanel,GuidedWorkPanel}.jsx && node tools/split2/work.cjs [guide|search|bay …] && node tools/split2/doors.cjs
//   길 잇기·컴 화면 손질은 이 도구 다음에 tools/split2/after_work.patch 를 얹는다. 표지가 없으면 멈춘다 — 그때는 아래 표지만 고친다.
const fs = require('fs'), path = require('path');
const L = require('./cutlib.cjs');
const { ROOT, parseSrc, die } = L;
const R = (p) => path.join(ROOT, p);
const read = (p) => fs.readFileSync(R(p), 'utf8');
const written = [];
const write = (p, text) => {
  parseSrc(text);
  fs.mkdirSync(path.dirname(R(p)), { recursive: true });
  fs.writeFileSync(R(p), text.replace(/\n{4,}/g, '\n\n\n').replace(/\n*$/, '\n'));
  written.push(`${p} ${text.split('\n').length}줄`);
};

// ── 공통 ─────────────────────────────────────────────
//  파일의 첫 import 앞 주석 = 그 파일 설명. 문패에 남긴다.
const headComment = (src) => src.slice(0, parseSrc(src).program.body[0].start).split('\n').filter((l) => l.startsWith('//')).join('\n');
//  최상위 문장 하나의 글(앞 주석 · 같은 줄 뒤 주석까지)
function stmtText(src, n) {
  //  앞줄 코드 뒤에 붙은 주석(그 줄의 것)은 이 문장의 것이 아니다
  const own = (n.leadingComments || []).find((c) => /^[ \t]*$/.test(src.slice(src.lastIndexOf('\n', c.start - 1) + 1, c.start)));
  const a = own ? own.start : n.start;
  let b = src.indexOf('\n', n.end); if (b < 0) b = src.length;
  return src.slice(a, b);
}
const declName = (n) => { const d = n.declaration || n; return d.id ? d.id.name : d.declarations ? d.declarations[0].id.name : ''; };
//  모듈 최상위(가져오기·주 함수 빼고)를 이름으로 모은다
function moduleStmts(src, main) {
  const out = new Map();
  for (const n of parseSrc(src).program.body) {
    if (n.type === 'ImportDeclaration') continue;
    const nm = declName(n); if (!nm) die(`이름 없는 최상위 문장: ${src.slice(n.start, n.start + 60)}`);
    if (nm !== main) out.set(nm, { n, text: stmtText(src, n) });
  }
  return out;
}
//  몸(body)이 쓰는 import — 원래 파일의 것 + 새 파일끼리의 것(locals = { 이름: ['자리', 'default'?] })
function headImports(src, from, to, body, locals = {}) {
  const free = L.freeNames(body);
  const lines = [L.importsFor(src, from, to, body)].filter(Boolean);
  const by = new Map();
  for (const [name, [file, kind]] of Object.entries(locals)) {
    if (!free.has(name) || file === to) continue;
    let p = path.posix.relative(path.posix.dirname(to), file); if (!p.startsWith('.')) p = './' + p;
    if (!by.has(p)) by.set(p, { def: '', named: [] });
    if (kind === 'default') by.get(p).def = name; else by.get(p).named.push(name);
  }
  for (const [p, v] of by) lines.push(`import ${[v.def, v.named.length && `{ ${v.named.join(', ')} }`].filter(Boolean).join(', ')} from '${p}';`);
  return lines.join('\n');
}
//  속 훅의 몸 — 머리(훅·셈) 그대로 + 그림이 쓰는 이름을 돌려준다
function hookText(name, params, head, need) {
  return `export function ${name}(${params}) {\n${head.replace(/\n+$/, '')}\n\n  return {\n${wrap(need, '    ')}\n  };\n}\n`;
}
function wrap(names, pad) {
  const out = []; let line = '';
  for (const n of names) { if (line && (line + n).length > 150) { out.push(pad + line.trimEnd()); line = ''; } line += n + ', '; }
  if (line) out.push(pad + line.trimEnd());
  return out.join('\n');
}
//  그림 함수 — 몸이 쓰는 이름만 속(v)에서 꺼낸다
function picText(name, need, body, exp = 'export function') {
  const free = L.freeNames(`function _() {\n${body}\n}`);
  const take = need.filter((n) => free.has(n));
  return `${exp} ${name}(${take.length ? `{\n${wrap(take, '  ')}\n}` : ''}) {\n${body.replace(/\n+$/, '')}\n}\n`;
}
//  꼬리에서 모듈 이름 챙기기 — 속에 둔 것은 export 를 붙인다
const exported = (text) => (/^\s*(\/\/[^\n]*\n|\/\*[\s\S]*?\*\/\s*)*export /.test(text) ? text : text.replace(/^((?:\s*\/\/[^\n]*\n|\s*\/\*[\s\S]*?\*\/\s*\n)*\s*)(const|let|function|async function)\b/, '$1export $2'));

// ── ① GuidedWorkPanel ────────────────────────────────
function guide() {
  const FROM = 'src/components/GuidedWorkPanel.jsx', CORE = 'src/work/useGuide.js', OLD = 'src/old/GuideOld.jsx', NEU = 'src/new/GuideNew.jsx';
  const MARK = "if (mode !== 'discharge' && mode";
  let src = read(FROM);
  const lifts = [
    { name: 'savePos', mark: 'fbReassignContainerPosition(voyageKey, mode, posFor.cn' },
    { name: 'savePosMate', mark: 'fbReassignContainerPosition(voyageKey, mode, cn, b2' },
    { name: 'donePos', mark: 'if (cns.length > 1) await fbCompleteContainersAtomic' },
  ];
  for (const l of lifts) src = L.lift(src, { fn: 'GuidedWorkPanel', mark: l.mark, name: l.name, before: MARK, head: ['closeFix'] }).src;
  const c = L.cut(src, 'GuidedWorkPanel', MARK, ['closeFix']);
  const mod = moduleStmts(src, 'GuidedWorkPanel');
  const coreNames = [...mod.keys()];
  const fromCore = Object.fromEntries(coreNames.map((n) => [n, [CORE]]));

  const need = c.need;
  const modBody = coreNames.map((n) => (c.tailOuter.includes(n) || n === 'shouldAskHatchClose' ? exported(mod.get(n).text) : mod.get(n).text)).join('\n\n');
  const coreBody = `${modBody}\n\n${hookText('useGuide', c.params, c.head, need)}`;
  write(CORE, `// 자동 가이드의 속 — 훅·판정·저장 한 벌(옛 화면과 새 화면이 같이 쓴다). 그림은 src/old/GuideOld.jsx · src/new/GuideNew.jsx.\n${headImports(src, FROM, CORE, coreBody)}\n\n${coreBody}`);

  const wholeTail = `export function GuideX({ ${need.join(', ')} }) {\n  ${c.tail}}\n`;
  const old = L.prune(wholeTail, { w2: false }).replace('function GuideX(', 'function GuideOld(');
  write(OLD, `// 자동 가이드 — 옛 그림(지금 화면). 판정·저장은 src/work/useGuide.js 한 벌. 여기서는 그리기만 한다.\n${headImports(src, FROM, OLD, old, fromCore)}\n\n${old}`);

  let nu = L.sweep(L.prune(wholeTail, { w2: true }));
  nu = L.sweep(L.keepProps(nu, 'P', ['fix', 'slotMode', 'holdPanel', 'next']));
  nu = nu.replace('function GuideX(', 'function GuideNew(');
  write(NEU, `// 자동 가이드 — 새 그림(새 작업 화면). 판정·저장은 src/work/useGuide.js 한 벌, 몸은 src/work2/Work2Body.jsx.\n${headImports(src, FROM, NEU, nu, fromCore)}\n\n${nu}`);

  const gate = `export default function GuidedWorkPanel(props) {
  const v = useGuide(props);
  if (v.mode !== 'discharge' && v.mode !== 'loading') return null;
  const V = props.w2 ? New.GuideNew || Old.GuideOld : Old.GuideOld || New.GuideNew;
  return <V {...v}/>;
}
export { shouldAskHatchClose } from '../work/useGuide.js';
`;
  write(FROM, `${headComment(src)}
//   2단 — 이 파일은 문패다. 속(훅·판정·저장)은 src/work/useGuide.js, 그림은 옛 문 src/old · 새 문 src/new.
import React from 'react';
import { useGuide } from '../work/useGuide.js';
import * as Old from '../old/index.js';
import * as New from '../new/index.js';

${gate}`);
}

// ── ② SearchPanel ────────────────────────────────────
function search() {
  const FROM = 'src/components/SearchPanel.jsx', CORE = 'src/work/useSearchPane.js', OLD = 'src/old/SearchOld.jsx', NEU = 'src/new/SearchNew.jsx', EQ = 'src/work/equipNo.js';
  const MARK = 'const askEl';
  let src = read(FROM);
  const MODS = moduleStmts(src, 'SearchPanel');
  //  딸린 조각 — 이번에는 src/work 로 옮기기만 한다(2차에 두 벌)
  const MOVES = [
    { file: EQ, head: '// 호기 번호·전체 컨번호 좁히기·컨 읽어 주기 — 검색 패널의 속과 조회창들이 같이 쓰는 도우미.', names: ['useEquipNo', 'fullCnOf', 'narrowByFullCn', 'announceContainer'], export: ['useEquipNo', 'narrowByFullCn', 'announceContainer'] },
    { file: 'src/work/SmallResultCard.jsx', head: '// 작은 결과 카드 — 조회 답의 한 줄 카드(옛 화면과 새 화면이 함께 쓴다).', names: ['SmallResultCard'], def: 'SmallResultCard' },
    { file: 'src/work/SingleSearch.jsx', head: '// 싱글 조회창 — 끝 4자리·음성·질문 답(옛 화면과 새 화면이 함께 쓴다).', names: ['twinHintOf', 'TwinPossibleHint', '_hm', 'SingleSearch'], def: 'SingleSearch' },
    { file: 'src/work/ManualTwinLoad.jsx', head: '// 선적 위치 지정 트윈 — 두 조회창(옛 화면과 새 화면이 함께 쓴다).', names: ['ManualTwinLoad'], def: 'ManualTwinLoad' },
    { file: 'src/work/TwinSearch.jsx', head: '// 트윈 조회창 — 자동 짝꿍·양쪽 동시 완료(옛 화면과 새 화면이 함께 쓴다).', names: ['TwinSearch', 'ManualTwinPicker'], def: 'TwinSearch' },
  ];
  const locals = { _hatchInFlightAll: [CORE] };
  for (const m of MOVES) { for (const n of m.export || []) locals[n] = [m.file]; if (m.def) locals[m.def] = [m.file, 'default']; }
  const moved = new Set(MOVES.flatMap((m) => m.names));
  const rest = [...MODS.keys()].filter((n) => !moved.has(n));
  if (rest.join() !== '_hatchInFlightAll') die(`SearchPanel 의 최상위 문장이 표와 다르다: ${rest.join(' ')}`);
  for (const n of moved) if (!MODS.has(n)) die(`SearchPanel 에 ${n} 이 없다`);

  for (const l of [{ name: 'removeExtra', mark: "fbRemoveExtraContainer(voyageKey, 'discharge'" }, { name: 'saveExtra', mark: "fbAddExtraContainer(voyageKey, 'discharge'" }]) src = L.lift(src, { fn: 'SearchPanel', mark: l.mark, name: l.name, before: MARK }).src;

  for (const m of MOVES) {
    const text = m.names.map((n) => { let t = MODS.get(n).text; if (m.def === n) t = t.replace(new RegExp(`^((?:\\s*//[^\\n]*\\n|\\s*/\\*[\\s\\S]*?\\*/\\s*\\n)*\\s*)function ${n}\\b`), `$1export default function ${n}`); else if ((m.export || []).includes(n)) t = exported(t); return t; }).join('\n\n');
    if (m.def && !text.includes(`export default function ${m.def}`)) die(`${m.def} 에 export default 를 못 붙였다`);
    write(m.file, `${m.head}\n${headImports(src, FROM, m.file, text, locals)}\n\n${text}`);
  }

  const c = L.cut(src, 'SearchPanel', MARK);
  //  꼬리 = askEl·extraEl·hatchEl 세 상수 + return( 뿌리 div )
  const whole = `function X() {\n  ${c.tail}}\n`;
  const ast = parseSrc(whole); const body = ast.program.body[0].body.body;
  const txt = (n) => whole.slice(n.start, n.end);
  const consts = body.filter((s) => s.type === 'VariableDeclaration');
  if (consts.map((s) => s.declarations[0].id.name).join() !== 'askEl,extraEl,hatchEl') die('꼬리의 상수가 askEl·extraEl·hatchEl 이 아니다');
  const constText = whole.slice(consts[0].start, consts[consts.length - 1].end);
  const ret = body[body.length - 1]; if (ret.type !== 'ReturnStatement' || ret.argument.type !== 'JSXElement') die('꼬리 끝이 return (<div>) 가 아니다');
  const kids = ret.argument.children;
  const ci = kids.findIndex((k) => k.type === 'JSXExpressionContainer' && k.expression.type === 'ConditionalExpression' && txt(k.expression.consequent).startsWith('<GuidedWorkPanel'));
  if (ci < 0) die('자동 가이드 갈래를 못 찾음');
  const cond = kids[ci].expression;
  const guideEl = txt(cond.consequent), manualFrag = txt(cond.alternate);
  if (cond.alternate.type !== 'JSXFragment') die('수동 갈래가 조각(<>)이 아니다');
  const topJsx = whole.slice(kids[0].start, kids[ci].start).replace(/\s+$/, '');
  const after = kids.slice(ci + 1).filter((k) => k.type === 'JSXElement');
  if (after.length !== 1 || !txt(after[0]).startsWith('<ExtraContainerModal')) die('갈래 뒤는 ExtraContainerModal 하나여야 한다');
  const attr = cond.consequent.openingElement.attributes.find((a) => a.type === 'JSXAttribute' && a.name.name === 'w2Extra');
  if (!attr || attr.value.expression.type !== 'ConditionalExpression') die('w2Extra 속성을 못 찾음');
  const extraObj = txt(attr.value.expression.consequent);

  const nuLines = `\n  //  2단 — 새 그림인가(문패가 준 workOn·덮개가 준 work2) · 자동 가이드를 그리는가\n  const nu = bayView ? !!bayView.work2 : (workOn && isLoloShip);\n  const guideOn = guideMode && workFilter !== 'completed' && !isLoloShip;\n`;
  const need = [...c.need, 'nu', 'guideOn'];
  if (/\b(nu|guideOn)\b/.test(c.need.join(' '))) die('nu·guideOn 이름이 겹친다');
  const params = c.params.replace(/\s*}$/, ', workOn = false }');
  const coreBody = `${exported(MODS.get('_hatchInFlightAll').text)}\n\n${hookText('useSearchPane', params, c.head + nuLines, need)}`;
  write(CORE, `// 검색 패널의 속 — 훅·판정·저장 한 벌(옛 화면과 새 화면이 같이 쓴다). 그림은 src/old/SearchOld.jsx · src/new/SearchNew.jsx.\n${headImports(src, FROM, CORE, coreBody, locals)}\n\n${coreBody}`);

  const topBody = `  ${constText}\n  return (\n    <>\n      ${topJsx}\n    </>\n  );`;
  const manualBody = `  return (\n      ${manualFrag}\n  );`;
  const w2Body = `  ${constText}\n  return ${extraObj};`;
  const pics = (side, extra = '') => {
    const nu = side === 'new';
    const parts = [picText(nu ? 'SearchTopNew' : 'SearchTopOld', need, topBody), picText(nu ? 'ManualNew' : 'ManualOld', need, manualBody)];
    if (nu) parts.push(`//  새 작업 화면(자동 가이드)의 판에 옮겨 그릴 것 — 지금 화면의 그 요소다.\n${picText('work2Extra', need, w2Body)}`);
    return parts.join('\n');
  };
  const oldBody = pics('old');
  write(OLD, `// 검색 패널 — 옛 그림(지금 화면): 위 덩어리(답·모드·초과·해치·자동/수동)와 수동. 판정·저장은 src/work/useSearchPane.js.\n${headImports(src, FROM, OLD, oldBody, locals)}\n\n${oldBody}`);
  const newBody = pics('new');
  write(NEU, `// 검색 패널 — 새 그림(새 작업 화면): 위 덩어리와 수동, 새 화면 판에 옮길 것. 판정·저장은 src/work/useSearchPane.js.\n${headImports(src, FROM, NEU, newBody, locals)}\n\n${newBody}`);

  const w2Val = txt(attr.value.expression);
  const gEl = guideEl.replace('<GuidedWorkPanel', '<GuidedWorkPanel key="guide"').replace(w2Val, 'w2Pane && New.work2Extra ? New.work2Extra(s) : null');
  const modal = txt(after[0]).replace('<ExtraContainerModal', '<ExtraContainerModal key="extra"');
  const jsx = `  return (
    <div className="space-y-3">
      <Top key="top" {...s}/>
      {guideMode && workFilter !== 'completed' && !isLoloShip ? (
        ${gEl}
      ) : <Manual key="manual" {...s}/>}
      ${modal}
    </div>
  );`;
  const take = need.filter((n) => L.freeNames(`function _() {\n${jsx}\n}`).has(n));
  const gate = `export default function SearchPanel(props) {
  const s = useSearchPane(props);
  const Top = s.nu ? New.SearchTopNew || Old.SearchTopOld : Old.SearchTopOld || New.SearchTopNew;
  const Manual = s.nu ? New.ManualNew || Old.ManualOld : Old.ManualOld || New.ManualNew;
  const {
${wrap(take, '    ')}
  } = s;
${jsx}
}
`;
  write(FROM, `${headComment(src)}
//   2단 — 이 파일은 문패·틀이다. 속은 src/work/useSearchPane.js, 그림은 옛 문 src/old · 새 문 src/new, 딸린 조회창은 src/work.
import React from 'react';
${headImports(src, FROM, FROM, gate).split('\n').filter((l) => !/^import React/.test(l)).join('\n')}
import { useSearchPane } from '../work/useSearchPane.js';
import * as Old from '../old/index.js';
import * as New from '../new/index.js';

${gate}`);
}

// ── ③ BayViewWork ────────────────────────────────────
function bay() {
  const FROM = 'src/components/BayViewWork.jsx', CORE = 'src/work/useBayView.js', OLD = 'src/old/BayOld.jsx', NEU = 'src/new/BayNew.jsx';
  const MARK = "if (step === 'pick')";
  const UP = ['goBay', 'bmAfter', 'curHatch', 'titleOf', 'craneRows', 'canFollow', 'startFollow', 'stopFollow', 'toManual', 'w2', 'setTierTo', 'pressTier', 'ending', 'bayViewProps'];
  let src = read(FROM);
  //  고르기는 문패가 한다 — 속은 받은 workOn 을 쓴다(src/components/faces.js)
  const swap = (from, to) => { if (src.split(from).length !== 2) die(`BayViewWork 에서 «${from}» 가 한 곳이 아니다`); src = src.replace(from, to); };
  swap('const workNew = useWorkNew();', 'const workNew = workOn;   // 2단 — 문패가 준 값(고르기는 src/components/faces.js)');
  swap('useState(() => isWorkNew() && bayModeOkFor(mode))', 'useState(() => workOn && bayModeOkFor(mode))');
  //  관리자 «보기만» 줄은 그림이라 문패가 만든다
  const bar = /\n  const viewBar = barOn \? (<ViewCraneBar [^\n]*\/>) : null;/.exec(src);
  if (!bar) die('viewBar 줄을 못 찾음');
  src = src.replace(bar[0], '');
  const c = L.cut(src, 'BayViewWork', MARK, UP);
  const mod = moduleStmts(src, 'BayViewWork');
  const coreNames = [...mod.keys()];
  const fromCore = Object.fromEntries(coreNames.map((n) => [n, [CORE]]));
  const need = c.need;
  const params = c.params.replace(/\s*}$/, ', workOn = false }');

  const whole = `function X() {\n  ${c.tail}}\n`;
  const ast = parseSrc(whole); const body = ast.program.body[0].body.body;
  const txt = (n) => whole.slice(n.start, n.end);
  const rest = body.filter((s) => s.type !== 'EmptyStatement');
  if (rest.length !== 2 || rest[0].type !== 'IfStatement' || rest[1].type !== 'ReturnStatement') die(`BayViewWork 의 꼬리가 «if (pick) · return» 둘이 아니다(${rest.map((s) => s.type).join(' ')})`);
  const pickBody = whole.slice(rest[0].consequent.start + 1, rest[0].consequent.end - 1).replace(/^\n/, '').replace(/\s+$/, '');
  const root = rest[1].argument;
  const elems = (n) => n.children.filter((k) => k.type === 'JSXElement' || (k.type === 'JSXExpressionContainer' && k.expression.type !== 'JSXEmptyExpression'));
  const kids = elems(root);
  const is = (k, head) => txt(k).startsWith(head);
  if (kids.length !== 5 || !is(kids[0], '{w2On ? (') || !is(kids[1], '{viewBar}') || !is(kids[2], '{!w2On && bayMode && bmList') || !is(kids[3], '{!w2On && showConf') || kids[4].type !== 'JSXElement') die('뿌리 div 의 다섯 덩어리가 표와 다르다');
  const panes = elems(kids[4]); if (panes.length !== 3) die('두 칸 div 가 셋(자료·손잡이·그림)이 아니다');
  const [topPane, handle, bottom] = panes;
  const bkids = elems(bottom); if (bkids.length !== 2 || !is(bkids[0], '{(!w2On || isWide)') || !is(bkids[1], '{gridBay != null ?')) die('그림 칸이 «도구 · 그림»이 아니다');
  const tools = txt(bkids[0].expression);
  const emptyEl = txt(bkids[1].expression.alternate);
  const styleOf = (el) => { const a = el.openingElement.attributes.find((x) => x.type === 'JSXAttribute' && x.name.name === 'style'); if (!a) die('style 속성 없음'); return a.value.expression; };
  const stTop = txt(styleOf(topPane)), stBottom = txt(styleOf(bottom)), stHandle = styleOf(handle);
  if (stHandle.type !== 'ConditionalExpression') die('손잡이 style 이 ?: 가 아니다');
  const hideWhen = txt(stHandle.test);

  //  고르기 값(w2On)으로 식 하나를 가지친다
  const fold = (expr, on) => { const t = L.prune(`const _x = (${expr});\n`, { w2On: on }); return t.slice('const _x = ('.length, t.length - ');\n'.length); };
  //  «(…)» 로 감싼 JSX 는 그대로 두고 앞뒤 빈 괄호만 정리
  const jsxReturn = (expr) => `  return (\n    ${expr}\n  );`;
  const headExpr = txt(kids[0].expression);
  const under = `<>\n      ${whole.slice(kids[2].start, kids[3].end)}\n    </>`;
  const underOld = L.prune(`const _x = (${under});\n`, { w2On: false }).slice('const _x = ('.length).replace(/\);\n$/, '');
  const lay = (name, on) => {
    const b = `  return {\n    top: ${fold(stTop, on)},\n    handle: ${fold(`!(${hideWhen})`, on)},\n    bottom: ${fold(stBottom, on)},\n  };`;
    return picText(name, need, b);
  };

  const oldBody = [
    picText('BayPickOld', [...need, 'viewBar'], pickBody),
    picText('BayHeadOld', need, jsxReturn(fold(headExpr, false))),
    picText('BayUnderOld', need, jsxReturn(underOld)),
    picText('BayToolsOld', need, jsxReturn(fold(tools, false))),
    picText('BayEmptyOld', need, jsxReturn(emptyEl)),
    `//  칸 크기 — 위(자료) · 손잡이를 보일지 · 아래(그림)\n${lay('layOld', false)}`,
  ].join('\n');
  const newBody = [
    picText('BayHeadNew', need, jsxReturn(fold(headExpr, true))),
    picText('BayToolsNew', need, jsxReturn(fold(tools, true))),
    picText('BayEmptyNew', need, jsxReturn(emptyEl)),
    `//  칸 크기 — 위(자료) · 손잡이를 보일지 · 아래(그림)\n${lay('layNew', true)}`,
  ].join('\n');

  const modBody = coreNames.map((n) => exported(mod.get(n).text)).join('\n');
  for (const n of coreNames) if (!new RegExp(`export (const|let|function|async function) ${n}\\b`).test(modBody)) die(`${n} 에 export 를 못 붙였다`);
  const coreBody = `${modBody}\n\n${hookText('useBayView', params, c.head, need)}`;
  write(CORE, `// 베이뷰 덮개의 속 — 훅·판정·자리 기억 한 벌(옛 화면과 새 화면이 같이 쓴다). 그림은 src/old/BayOld.jsx · src/new/BayNew.jsx.\n${headImports(src, FROM, CORE, coreBody)}\n\n${coreBody}`);
  write(OLD, `// 베이뷰 덮개 — 옛 그림(지금 화면): 고르기 화면·머리 띠·장 목록·불일치·도구 줄·빈 칸·칸 크기.\n${headImports(src, FROM, OLD, oldBody, fromCore)}\n\n${oldBody}`);
  write(NEU, `// 베이뷰 덮개 — 새 그림(새 작업 화면): 머리줄·도구 줄·빈 칸·칸 크기.\n${headImports(src, FROM, NEU, newBody, fromCore)}\n\n${newBody}`);

  //  문패·틀 — 뿌리 div 의 글은 원문에서 덩어리만 갈아 끼운다
  let frame = txt(root);
  const put = (node, t) => { const piece = txt(node); if (frame.split(piece).length !== 2) die(`틀에서 덩어리를 한 곳으로 못 찾음: ${piece.slice(0, 60)}`); frame = frame.replace(piece, () => t); };
  put(kids[0], '{Head(V)}');
  put(kids[2], '{!w2On && Under ? Under(V) : null}');
  const k3 = txt(kids[3]); frame = frame.replace(new RegExp(`\\n[ \\t]*${k3.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`), '');
  put(bkids[0], '{Tools(V)}');
  put(bkids[1].expression.alternate, 'Empty(V)');
  const attrText = (el) => { const a = el.openingElement.attributes.find((x) => x.type === 'JSXAttribute' && x.name.name === 'style'); return txt(a); };
  const swapIn = (from, to) => { if (frame.split(from).length !== 2) die(`틀에서 «${from.slice(0, 50)}» 가 한 곳이 아니다`); frame = frame.replace(from, () => to); };
  swapIn(attrText(topPane), 'style={lay.top}');
  swapIn(attrText(handle), "style={lay.handle ? undefined : { display: 'none' }}");
  swapIn(attrText(bottom), 'style={lay.bottom}');

  const main = `export default function BayViewWork(props) {
  const workOn = useWorkFace();   // 새 작업 화면인가(설정 → 화면) — 고르기는 faces.js 한 곳
  const v = useBayView({ ...props, workOn });
  const viewBar = v.barOn ? ${bar[1].replace(/voyageKey=\{voyageKey\}/, 'voyageKey={v.voyageKey}').replace(/info=\{info\}/, 'info={v.info}')} : null;
  const V = { ...v, viewBar };
  if (v.step === 'pick') {
    //  고르기 화면은 요소로 부른다(훅 없는 그림) — 덮개의 뿌리 div 가 고르기 ↔ 보기에서 종전처럼 그대로 이어진다.
    const Pick = Old.BayPickOld;
    return Pick ? Pick(V) : null;
  }
  const nu = v.w2On;
  const Head = nu ? New.BayHeadNew || Old.BayHeadOld : Old.BayHeadOld || New.BayHeadNew;
  const Under = Old.BayUnderOld;
  const Tools = nu ? New.BayToolsNew || Old.BayToolsOld : Old.BayToolsOld || New.BayToolsNew;
  const Empty = nu ? New.BayEmptyNew || Old.BayEmptyOld : Old.BayEmptyOld || New.BayEmptyNew;
  const lay = (nu ? New.layNew || Old.layOld : Old.layOld || New.layNew)(v);
  @@TAKE@@
  return (
    ${frame}
  );
}
`;
  const free = L.freeNames(main.replace('@@TAKE@@', ''));
  const take = need.filter((n) => free.has(n));
  const gate = main.replace('@@TAKE@@', `const {\n${wrap(take, '    ')}\n  } = v;`);
  write(FROM, `${headComment(src)}
//   2단 — 이 파일은 문패·틀이다. 속은 src/work/useBayView.js, 그림은 옛 문 src/old · 새 문 src/new. 자료 칸(SearchPanel)과 그림(BayPlan)은 늘 여기 같은 자리에 둔다.
import React from 'react';
${headImports(src, FROM, FROM, gate).split('\n').filter((l) => !/^import React/.test(l)).join('\n')}
import { useBayView } from '../work/useBayView.js';
import * as Old from '../old/index.js';
import * as New from '../new/index.js';
import { useWorkFace } from './faces.js';

${gate}`);
}

const want = process.argv.slice(2);
for (const [name, fn] of [['guide', guide], ['search', search], ['bay', bay]]) if (!want.length || want.includes(name)) fn();
console.log(written.join('\n'));
