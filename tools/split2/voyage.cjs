// 항차 화면 가르기 — VoyagePage 를 속(src/voyage/useVoyage.js)·함께 창(src/voyage)·옛 그림·새 그림·문패로 나눈다. 글자·주석·data-* 는 원문 그대로 옮긴다.
//   돌리는 법: git checkout <바탕> -- src/pages/VoyagePage.jsx && node tools/split2/voyage.cjs && node tools/split2/doors.cjs
//   표지(문장의 첫 글자들)를 못 찾거나 둘이면 멈춘다. 새 화면에서 다르게 하는 손질은 여기 말고 after_voyage.patch 에 둔다(설계 3-1).
const fs = require('fs'), path = require('path');
const L = require('./cutlib.cjs');
const { ROOT, die } = L;
const PAGE = 'src/pages/VoyagePage.jsx';
const FN = 'VoyagePage';
const MARK = 'const renderDetail';
const R = (f) => path.join(ROOT, f);
const parse = (s, jsx = true) => require(R('node_modules/@babel/parser')).parse(s, { sourceType: 'module', plugins: jsx ? ['jsx'] : [] });
const orig = fs.readFileSync(R(PAGE), 'utf8');
if (!orig.includes('export default function VoyagePage({ onSpot')) die('VoyagePage 가 이미 갈라졌거나 모양이 바뀌었다 — git checkout <바탕> -- ' + PAGE + ' 뒤에 돌린다');

const once = (s, a, b, what) => { const i = s.indexOf(a); if (i < 0 || s.indexOf(a, i + 1) >= 0) die(`«${what}» 를 한 곳에서 못 찾음`); return s.slice(0, i) + b + s.slice(i + a.length); };
const topNodes = (s) => parse(s).program.body;
const declOf = (n) => n.declaration || n;
const nameOf = (n) => { const d = declOf(n); return d.id ? d.id.name : d.declarations ? d.declarations[0].id.name : ''; };
//  최상위의 것 하나를 앞 주석까지 글로
function topText(s, name) {
  const body = topNodes(s); const i = body.findIndex((n) => n.type !== 'ImportDeclaration' && nameOf(n) === name);
  if (i < 0) die('최상위에 ' + name + ' 없음');
  const from = s.indexOf('\n', body[i - 1].end) + 1;
  return { lead: s.slice(from, body[i].start).replace(/^\n+/, ''), code: s.slice(declOf(body[i]).start, body[i].end) };
}
const mainFn = (s) => { const n = topNodes(s).find((x) => x.type !== 'ImportDeclaration' && nameOf(x) === FN); if (!n) die(FN + ' 없음'); return declOf(n); };

// ── 1. 속으로 올릴 저장 다섯(설계 2-6) ───────────────────────
let src = orig;
const lift = (o) => { const r = L.lift(src, { fn: FN, before: MARK, ...o }); src = r.src; console.log(`  올림 ${o.name}(${r.params.join(', ')})`); };
lift({ mark: 'await fbMarkMadeDone(voyageKey, mode, mo.cns', name: 'markMade' });
lift({ mark: 'await fbRemoveSwapFix(voyageKey, lastSwapFix.id)', name: 'undoSwapFix' });
lift({ mark: 'await fbSetActualPosition(voyageKey, mode, pendingMove.cn', name: 'commitMove' });
lift({ mark: 'if (pm.berth && voyage?.info)', name: 'savePierOf', stmt: true });
lift({ mark: 'await remove(ref(db, `port_mis_data/${matchedKey}`))', name: 'removePm' });

// ── 2. 셈만 하는 셋은 속으로(앞 주석까지) ─────────────────────
for (const name of ['pickSide', 'openList', 'resumeWork']) {
  const body = mainFn(src).body.body;
  const i = body.findIndex((s) => s.type === 'VariableDeclaration' && s.declarations[0].id.name === name);
  if (i < 0) die(`${name} 선언 없음`);
  const from = src.indexOf('\n', body[i - 1].end) + 1, to = src.indexOf('\n', body[i].end) + 1;
  const piece = src.slice(from, to);
  src = src.slice(0, from) + src.slice(to);
  const m = mainFn(src).body.body.filter((s) => src.slice(s.start, s.end).startsWith(MARK)); if (m.length !== 1) die('표지 ' + MARK);
  const at = src.lastIndexOf('\n', m[0].start) + 1;
  src = src.slice(0, at) + piece + src.slice(at);
}

// ── 3. 문패가 주는 고르기 값 ──────────────────────────────
src = once(src, "  const findOn = useSyncExternalStore(subscribeScreens, () => isScreenOn('find'), () => false);\n", '', 'findOn 줄');
src = once(src, 'const workNewOn = useWorkNew();', 'const workNewOn = workOn;', 'workNewOn 줄');
src = once(src, 'resumeSpot = null, onResumed = null }) {', 'resumeSpot = null, onResumed = null, findOn = false, workOn = false }) {', '받는 값');
//  자료 없음 — 속은 null 만 돌려주고 글은 문패가 그린다
const early = mainFn(src).body.body.find((s) => s.type === 'IfStatement' && src.slice(s.start, s.end).startsWith('if (!voyage) {'));
if (!early) die('if (!voyage) 없음');
const missingJsx = (() => { const r = early.consequent.body.find((x) => x.type === 'ReturnStatement'); return src.slice(r.argument.start, r.argument.end); })();
//  원문은 여기서 화면(JSX)을 돌려줬다. 속은 그림을 그리지 않으므로 false 를 돌려주고 글은 문패가 그린다.
//    이른 돌아감 뒤에 훅이 있는 것은 옛 모양 그대로다(App 은 자료가 있을 때만 그린다 — 설계 6-1 의 5). smoke_hooks 는 «return null» 뒤의 훅만 세므로 원문 때처럼 걸리지 않는다. 고친 것이 아니다.
src = src.slice(0, early.start) + 'if (!voyage) {\n    return false;   // 자료 없음 글은 문패가 그린다\n  }' + src.slice(early.end);

// ── 4. 자르기 — 머리 = 속 훅 · 꼬리 = 그림 ────────────────────
const c = L.cut(src, FN, MARK, [], { early: true });
if (!c.early.every((t) => t === 'return false;   // 자료 없음 글은 문패가 그린다' || t === 'return false;')) die('머리의 이른 return 이 더 있다: ' + c.early.join(' | ').slice(0, 300));
console.log(`  머리 ${c.head.split('\n').length}줄 · 꼬리 ${c.tail.split('\n').length}줄 · 속→그림 ${c.need.length}개 · 머리 바깥 ${c.headOuter.join(' ') || '-'} · 꼬리 바깥 ${c.tailOuter.join(' ')}`);

//  꼬리 문장을 이름으로 모은다(앞 주석 포함)
const T = `function T() {\n  ${c.tail}}\n`;
const tStmts = parse(T).program.body[0].body.body;
const piece = {}; let prevEnd = T.indexOf('{') + 1;
for (const s of tStmts) {
  const t = T.slice(prevEnd, s.end).replace(/^[ \t]*\n+/, ''); prevEnd = s.end;
  const key = s.type === 'VariableDeclaration' ? s.declarations[0].id.name : s.type === 'ReturnStatement' ? 'jsx' : s.type === 'IfStatement' ? T.slice(s.start, s.start + 14) : '?';
  if (piece[key]) die('꼬리에 같은 이름이 둘 — ' + key);
  piece[key] = { text: t, node: s };
}
const BOXES = ['boxLiveHold', 'boxCkBad', 'boxMade', 'boxCancelSusp', 'boxTermFix', 'boxKakao', 'boxPrePlan', 'boxDepart', 'boxReefer', 'boxSummary', 'boxWork', 'boxDiag'];
const NEW_HELPERS = ['segCount', 'openNotice', 'boxValid', 'noticeSheet', 'findPanel', 'findTabs', 'moreMenu'];
const OTHER = ['renderDetail', 'renderUndo', '_planOverlay', 'if (mirPlan) r', 'departInfo', 'notice', 'if (findUi) {\n', 'jsx'];
const known = new Set([...BOXES, ...NEW_HELPERS, ...OTHER]);
const unknown = Object.keys(piece).filter((k) => !known.has(k)); if (unknown.length) die('모르는 꼬리 문장: ' + unknown.join(' | '));
for (const k of known) if (!piece[k]) die('꼬리 문장이 없다: ' + k);

// ── 5. 뿌리 div 의 아이들을 자리별로 ──────────────────────────
const rootEl = piece.jsx.node.argument;
if (rootEl.type !== 'JSXElement') die('뿌리가 div 가 아니다');
const kids = rootEl.children;
const BUCKETS = [
  ['top', ['{showDis && showLoa &&', '{!showDis && !showLoa', '{(showDis !== showLoa)', '<LivePrevPortNote', '{!findUi && (<>', '{!findUi && <nav', '{moreTabs && (!findUi)']],
  ['win', ['{ownerPick &&', '{showReefer &&', '{showPrintHub &&', '{xrayPrintNow &&', '{_planOverlay}', '{showSheetPhoto &&', '{listCell && listPlace', '{detailC && !detailPanelHere', '{undoReq &&', '<ShipPolicyModal', '{showWorkReport && workNewOn', '<WorkReportModal', '<WorkClosingChecklist']],
  ['bay', ["{!_sideCanc && tab === 'bay'"]],
  ['work', ["{!_sideCanc && tab === 'search'"]],
  ['body', ['{_sideCanc && (', '{findUi && !_sideCanc &&', '{findUi && resumeSpot', '{findUi && !noticeOpen && !wideFind', "{findUi && tab === 'find'", "{findUi && tab === 'eseal'", "{findUi && tab === 'more'",
    "{!_sideCanc && tab === 'list'", "{!_sideCanc && tab === 'lolo'", "{!_sideCanc && tab === 'stats'", "{!_sideCanc && tab === 'xray'", "{!_sideCanc && tab === 'report'", "{!_sideCanc && tab === 'data'"]],
  ['info', ["{(!findUi || tab === 'more') && <ShipIntroCard", "{(!findUi || tab === 'more') && (() => {"]],
  ['end', ['{findUi && noticeOpen', '{findUi && !mirPlan &&', '{findUi && <FindTabs', '{findUi && <div className="h-16"', "{(!findUi || tab === 'list') && <ScrollTopButton"]],
  ['crane', ['<CraneAskHost']],
];
const B = Object.fromEntries(BUCKETS.map(([k]) => [k, []]));
{
  let pendingComments = '', last = null, pe = rootEl.openingElement.end;
  for (const k of kids) {
    if (k.type === 'JSXText' && !T.slice(k.start, k.end).trim()) continue;
    const gap = T.slice(pe, k.start); const text = T.slice(k.start, k.end); pe = k.end;
    const isComment = k.type === 'JSXExpressionContainer' && k.expression.type === 'JSXEmptyExpression';
    if (isComment) { if (last && !pendingComments && !gap.includes('\n')) last.text += gap + text; else pendingComments += gap + text; continue; }
    const hit = BUCKETS.filter(([, marks]) => marks.some((m) => text.startsWith(m)));
    if (hit.length !== 1) die(`뿌리 아이를 자리에 못 놓음(${hit.length}곳): ${text.slice(0, 90)}`);
    last = { text: pendingComments + gap + text, raw: text, node: k };
    B[hit[0][0]].push(last); pendingComments = '';
  }
  if (pendingComments.trim()) B.crane[B.crane.length - 1].text += pendingComments;
}
const want = { top: 7, win: 13, bay: 1, work: 6, body: 16, info: 2, end: 5, crane: 1 };
for (const [k, n] of Object.entries(want)) if (B[k].length !== n) die(`${k} 자리에 ${B[k].length}개(알고 있던 것 ${n}) — 뿌리 아이가 늘거나 줄었다. 표를 고칠 것`);
const join = (list) => list.map((x) => x.text).join('');

// ── 6. 새 파일 만들기 ─────────────────────────────────
const need = c.need;
const vPick = `  const { ${need.join(', ')} } = v;\n`;
const EXTRA = {
  ListTab: ['src/voyage/ListTab.jsx', 'd'], LoloTab: ['src/voyage/LoloTab.jsx', 'd'], EsealRangeCard: ['src/voyage/EsealRangeCard.jsx', 'd'], InlineAnswerCard: ['src/voyage/InlineAnswerCard.jsx', 'd'],
  ForecastCard: ['src/voyage/ForecastCard.jsx', 'd'], WorkReportHistory: ['src/voyage/WorkReportHistory.jsx', 'd'], ModeSetup: ['src/voyage/ModeSetup.jsx', 'd'],
  vbListsOf: ['src/voyage/voyageCore.js'], noticeOf: ['src/voyage/voyageCore.js'], useAskSaves: ['src/voyage/useAsk.js'], useVoiceAsk: ['src/voyage/useAsk.js'],
  BackToFind: ['src/voyage/VoyageWindows.jsx'], detailOf: ['src/voyage/VoyageWindows.jsx'], planOverlayOf: ['src/voyage/VoyageWindows.jsx'], PlanOverlay: ['src/voyage/VoyageWindows.jsx'],
  VoyageWindows: ['src/voyage/VoyageWindows.jsx', 'd'], VoyageModals: ['src/voyage/VoyageWindows.jsx'], VoyageClosing: ['src/voyage/VoyageWindows.jsx'], voyageBoxes: ['src/voyage/VoyageBoxes.jsx', 'd'], WorkArea: ['src/voyage/WorkArea.jsx', 'd'], BayTab: ['src/voyage/BayTab.jsx', 'd'],
  PortMisCard: ['src/voyage/PortMisCard.jsx', 'd'], useVoyage: ['src/voyage/useVoyage.js', 'd'], useFindFace: ['src/components/faces.js'], useWorkFace: ['src/components/faces.js'],
  VoyageOld: ['src/old/index.js'], VoyageBodyOld: ['src/old/index.js'], VoyageNew: ['src/new/index.js'], VoyageBodyNew: ['src/new/index.js'], VoyageEndNew: ['src/new/index.js'],
};
const GLOBALS = new Set(['window', 'document', 'console', 'localStorage', 'sessionStorage', 'alert', 'confirm', 'prompt', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'CustomEvent', 'Event', 'navigator', 'location', 'history',
  'Date', 'Math', 'Number', 'String', 'Object', 'Array', 'Set', 'Map', 'JSON', 'Promise', 'Boolean', 'RegExp', 'Error', 'Symbol', 'URL', 'Blob', 'FileReader', 'Intl', 'parseInt', 'parseFloat', 'isNaN', 'isFinite', 'Infinity', 'NaN', 'undefined', 'encodeURIComponent', 'fetch']);
const rel = (from, to) => { let p = path.posix.relative(path.posix.dirname(from), to); return p.startsWith('.') ? p : './' + p; };
const written = [];
function emit(file, head, body, { jsx = true } = {}) {
  const kept = L.importsFor(orig, PAGE, file, body);
  const imported = new Set(parse(kept).program.body.flatMap((n) => n.specifiers.map((s) => s.local.name)));
  const own = new Set(topNodes(body).map(nameOf));
  const by = {}; const lost = [];
  for (const n of L.freeNames(body)) {
    if (imported.has(n) || own.has(n)) continue;
    if (EXTRA[n]) { const [to, d] = EXTRA[n]; (by[to] = by[to] || { def: '', named: [] }); if (d) by[to].def = n; else by[to].named.push(n); } else if (!GLOBALS.has(n)) lost.push(n);
  }
  if (lost.length) die(`${file} — 어디에도 없는 이름: ${lost.join(' ')}`);
  const extra = Object.entries(by).map(([to, x]) => `import ${[x.def, x.named.length && `{ ${x.named.join(', ')} }`].filter(Boolean).join(', ')} from '${rel(file, to)}';`).join('\n');
  const text = `${head}\n${[jsx || L.freeNames(body).has('React') ? kept : kept.replace(/^import React, \{/gm, 'import {').replace(/^import React from 'react';\n?/gm, ''), extra].filter((x) => x && x.trim()).join('\n')}\n\n${body}`.replace(/\n{3,}/g, '\n\n').replace(/[ \t]+$/gm, '');
  try { parse(text, jsx); } catch (e) { die(`${file} 문법: ${e.message}`); }
  fs.mkdirSync(path.dirname(R(file)), { recursive: true });
  fs.writeFileSync(R(file), text.endsWith('\n') ? text : text + '\n');
  written.push([file, text.split('\n').length]);
}
//  고르기 값으로 치고 쓴다(설계 3-1)
const cutFor = (code, findUi) => L.sweep(L.prune(code, { findUi }));

// 6-1 옛 그림 · 새 그림
const boxesPick = `  const { departInfo, ${BOXES.join(', ')} } = boxes;\n`;
const preambleOf = (neu) => `${vPick}${boxesPick}  const { notice, findValid } = note;\n  const renderDetail = detailOf(v);\n${neu ? NEW_HELPERS.map((k) => '  ' + piece[k].text.replace(/^\s+/, '') + '\n').join('') : ''}`;
const pic = (decl, inner, neu) => `${decl} {\n${preambleOf(neu)}  return (\n    <>${inner}\n    </>\n  );\n}\n`;
const placeholders = (list) => list.map((x) => (x.raw.startsWith('{findUi') ? { text: '\n      {null /* 새 화면에만 있는 자리 — 화면을 바꿔도 아래의 업로드·목록이 다시 태어나지 않게 자리만 둔다 */}' } : x));

const oldTop = cutFor(pic('export default function VoyageOld({ v, boxes, note })', join(B.top)), false);
const oldBody = cutFor(pic('export function VoyageBodyOld({ v, boxes, note, DataTab })', join(placeholders(B.body))), false);
emit('src/old/VoyageOld.jsx', '// 항차 화면의 옛 그림(지금 화면) — 위 줄(양하·선적 · 주의 상자 · 독 · 더보기 줄)과 탭 본문. 저장·판정은 속(useVoyage)과 함께 창이 한다.\n//   훅이 없는 그림 함수다. 문패(VoyagePage)가 그대로 불러 쓴다.',
  `${oldTop}\n${oldBody}`);

const newTop = cutFor(pic('export default function VoyageNew({ v, boxes, note })', join(B.top), true), true);
const newBody = cutFor(pic('export function VoyageBodyNew({ v, boxes, note, DataTab })', join(B.body), true), true);
const newEnd = cutFor(pic('export function VoyageEndNew({ v, boxes, note })', join(B.end), true), true);
const held = topText(orig, 'HeldLine'), finder = topText(orig, 'FindPanel');
emit('src/new/VoyageNew.jsx', '// 항차 화면의 새 그림(«돌아오기와 찾기») — 위 줄(칸에 대수) · 찾기·엠티실·더보기와 탭 본문 · «알릴 것» 판과 아래 탭. 저장·판정은 속(useVoyage)이 한다.\n//   그림 함수에는 훅이 없다(HeldLine·FindPanel 은 제 작은 상태를 쥔 부품).',
  `${newTop}\n${newBody}\n${newEnd}\n${held.lead}${held.code}\n\n${finder.lead}${finder.code}\n`);

// 6-2 속 훅
const dest = (code) => { const out = []; L.traverse(parse(code), { VariableDeclarator(p) { if (p.node.id.type === 'ObjectPattern' && p.node.init && p.node.init.name === 'v') out.push(...Object.keys(p.get('id').getBindingIdentifiers())); } }); return out; };
const boxNames = ['departInfo', ...BOXES];
const boxesFile = L.sweep(`export default function voyageBoxes(v) {\n${vPick}  ${piece.departInfo.text.replace(/^\s+/, '')}\n${BOXES.map((k) => piece[k].text).join('\n')}\n  return { ${boxNames.join(', ')} };\n}\n`);
const noticeFn = L.sweep(`export function noticeOf(v, departInfo) {\n${vPick}  ${piece.notice.text.replace(/^\s+/, '')}\n${piece['if (findUi) {\n'].text}\n  return { notice, findValid };\n}\n`);
const detailFn = L.sweep(`export function detailOf(v) {\n${vPick}${piece.renderDetail.text}\n  return renderDetail;\n}\n`);
const planFn = L.sweep(`export function planOverlayOf(v, VoyagePage) {\n${vPick}${piece._planOverlay.text}\n  return _planOverlay;\n}\n`);
const lazy = topText(orig, 'PrintHubModal');
//  창은 원본 뿌리 div 에 있던 차례대로 네 자리에 다시 놓는다 — 창을 연 DOM 도 옛 화면과 같게(위 창 · 작업 칸 속 둘 · 아래 창 · 마감 점검).
const winAt = (mark) => { const hit = B.win.filter((x) => x.raw.startsWith(mark)); if (hit.length !== 1) die(`창 자리표 ${mark} 가 ${hit.length}곳`); return hit[0]; };
const WIN_TOP = ['{ownerPick &&', '{showReefer &&', '{showPrintHub &&', '{xrayPrintNow &&', '{_planOverlay}'].map(winAt);
const WIN_WORK = ['{showSheetPhoto &&', '{listCell && listPlace'].map(winAt);
const WIN_LOW = ['{detailC && !detailPanelHere', '{undoReq &&', '<ShipPolicyModal', '{showWorkReport && workNewOn', '<WorkReportModal'].map(winAt);
const WIN_CLOSE = ['<WorkClosingChecklist'].map(winAt);
if (WIN_TOP.length + WIN_WORK.length + WIN_LOW.length + WIN_CLOSE.length !== B.win.length) die('창 자리표에 빠진 창이 있다');
const winFn = (decl, list) => L.sweep(`${decl} {\n${vPick}  const renderDetail = detailOf(v);\n${piece.renderUndo.text}\n  const _planOverlay = planOverlayOf(v, Self);\n  return (\n    <>${join(list)}\n    </>\n  );\n}\n`);
const windowsFn = [
  winFn('export default function VoyageWindows({ v, Self })', WIN_TOP),
  winFn('//  컨 상세 · 되돌리기 · 선박 정책 · 작업 보고 — 탭 본문 다음 자리\nexport function VoyageModals({ v })', WIN_LOW),
  winFn('//  마감 점검 — 배 정보 칸 다음 자리\nexport function VoyageClosing({ v })', WIN_CLOSE),
].join('\n');
const overlayComp = `//  미르 플랜 덮개만 돌려준다(홈에서 물었을 때) — 자기 자신(항차 화면)은 문패가 넘긴다\nexport function PlanOverlay({ v, Self }) {\n  return planOverlayOf(v, Self);\n}\n`;
const back = topText(orig, 'BackToFind');
emit('src/voyage/VoyageWindows.jsx', '// 항차 화면의 창(옛·새가 함께 씀) — 컨 상세 · 되돌리기 · 플랜 덮개 · 작업자 고르기 · 리퍼 · 출력 센터 · 작업 보고 · 마감 점검 · 뒤로가기 겹.',
  `${lazy.lead}${lazy.code}\n\n${detailFn}\n${planFn}\n${overlayComp}\n${back.lead}export ${back.code}\n\n${windowsFn}`);
emit('src/voyage/VoyageBoxes.jsx', '// 항차 화면의 주의 상자 한 벌(옛·새가 함께 씀) — 옛 화면은 위 줄에, 새 화면은 «알릴 것» 판에 그린다. departInfo 는 출항 임박 상자가 채운다.', boxesFile);

//  작업 칸에 원래 끼어 있던 창 둘(기록지 사진 · 빈 칸 넣기)은 그 자리(기록지 단추 다음, 덮개 앞)에 둔다
const workAt = B.work.findIndex((x) => x.raw.includes("workStyle === 'bayview' && !isLoloShip && (") && x.raw.includes('<BayViewWork'));
if (workAt < 0) die('작업 칸에서 덮개 자리를 못 찾음');
const workFn = L.sweep(`export default function WorkArea({ v }) {\n${vPick}  return (\n    <>${join([...B.work.slice(0, workAt), ...WIN_WORK, ...B.work.slice(workAt)])}\n    </>\n  );\n}\n`);
emit('src/voyage/WorkArea.jsx', '// [작업 시작] 탭의 틀(옛·새 항차 화면이 함께 씀) — 베이뷰 덮개(BayViewWork) 아니면 작업 칸(SearchPanel). 상태를 쥔 자식은 늘 같은 자리.', workFn);

//  베이 탭 — findUi 로 다르던 두 줄(도구줄 높이·맞교환 줄 붙박이)은 pin 값 하나로 받는다(설계 2-4)
const bayText = (() => {
  const x = B.bay[0]; const wrap = `<>${x.text}</>`; const eds = [];
  L.traverse(parse(wrap), { Identifier(p) { if (p.node.name === 'findUi' && p.isReferencedIdentifier()) eds.push(p.node); } });
  if (!eds.length) die('베이 탭에 findUi 가 없다');
  let t = wrap; for (const n of eds.sort((a, b) => b.start - a.start)) t = t.slice(0, n.start) + 'pin' + t.slice(n.end);
  return t.slice(2, -3);
})();
const bayFn = L.sweep(`export default function BayTab({ v, pin }) {\n${vPick}  return (\n    <>${bayText}\n    </>\n  );\n}\n`);
emit('src/voyage/BayTab.jsx', '// 베이 탭의 틀(옛·새 항차 화면이 함께 씀) — 맞교환 되돌리기 줄과 베이 그림. pin = 새 화면(위 독이 없어 도구줄·되돌리기 줄을 머리띠 밑에 붙인다).', bayFn);

const pmArrow = B.info[1].node.expression.right.callee;
if (!pmArrow || pmArrow.type !== 'ArrowFunctionExpression' || pmArrow.body.type !== 'BlockStatement') die('PORT-MIS 칸의 모양이 바뀌었다');
const pmBody = T.slice(pmArrow.body.start + 1, pmArrow.body.end - 1);
const pmFn = L.sweep(`export default function PortMisCard({ v }) {\n${vPick}${pmBody}}\n`);
emit('src/voyage/PortMisCard.jsx', '// PORT-MIS 입출항 칸(옛·새 항차 화면이 함께 씀) — 부두 자동 저장과 옛 자료 삭제는 속(useVoyage)의 savePierOf·removePm 이 한다.', pmFn);

// 6-3 딸린 조각(이번에는 옮기기만)
const MOVE = [
  ['ModeSetup', 'src/voyage/ModeSetup.jsx', '// 자료가 하나도 없는 항차의 안내 한 칸(옛·새가 함께 씀).'],
  ['ListTab', 'src/voyage/ListTab.jsx', '// 검수 목록 탭(옛·새가 함께 씀) — 5.73 뒤의 ListTab 그대로. 두 벌 가르기는 2차.'],
  ['LoloTab', 'src/voyage/LoloTab.jsx', '// LOLO(덱플랜 배) 탭(옛·새가 함께 씀) — 그대로 옮김.'],
  ['EsealRangeCard', 'src/voyage/EsealRangeCard.jsx', '// 엠티실 구간 카드(옛·새가 함께 씀) — 그대로 옮김.'],
  ['InlineAnswerCard', 'src/voyage/InlineAnswerCard.jsx', '// 질문한 자리에서 바로 답하는 카드(옛·새가 함께 씀) — 그대로 옮김.'],
  ['ForecastCard', 'src/voyage/ForecastCard.jsx', '// EDI 가 오기 전 예보 카드(옛·새가 함께 씀) — 그대로 옮김.'],
  ['WorkReportHistory', 'src/voyage/WorkReportHistory.jsx', '// 이 항차 작업 보고 이력(옛·새가 함께 씀) — 그대로 옮김.'],
];
for (const [name, file, head] of MOVE) {
  const t = topText(orig, name);
  emit(file, head, `${t.lead}export default ${t.code.replace(/^export default /, '')}\n`);
}
const vb = topText(orig, 'vbListsOf');
const nf = noticeFn;
emit('src/voyage/voyageCore.js', '// 항차 화면의 셈(속) — 검증 상자에 넘길 사본(vbListsOf)과 «알릴 것» 줄(noticeOf). 문패가 주의 상자 다음에 부른다(departInfo).', `${vb.lead}export ${vb.code}\n\n${nf}`, { jsx: false });
const ua = topText(orig, 'useAskSaves'), uv = topText(orig, 'useVoiceAsk');
emit('src/voyage/useAsk.js', '// 검수 목록과 [찾기] 장이 같이 쓰는 두 훅(속) — 말·글 질문의 저장(갱·시작 시각·검수원 교대)과 음성 입력.', `${ua.lead}export ${ua.code}\n\nexport ${uv.code}\n`, { jsx: false });

//  속 훅이 돌려줄 이름 = 위에서 만든 파일들이 v 에서 꺼내 쓰는 것 + 문패가 쓰는 것
const usedNames = new Set(['findUi', 'wideFind', 'tab', 'voyage', 'voyageKey', 'inspector', 'portMisData']);
for (const [f] of written) for (const n of dest(fs.readFileSync(R(f), 'utf8'))) usedNames.add(n);
const notHead = [...usedNames].filter((n) => !need.includes(n) && !['findUi', 'wideFind', 'tab', 'voyage', 'voyageKey', 'inspector', 'portMisData'].includes(n));
if (notHead.length) die('속에 없는 이름을 꺼내 쓴다: ' + notHead.join(' '));
const ret = need.filter((n) => usedNames.has(n));
const headText = c.head.replace(/\n{3,}/g, '\n\n').replace(/\s+$/, '');
emit('src/voyage/useVoyage.js', '// 항차 화면의 속 — 상태·훅·판정·저장 한 벌. 그림은 그리지 않는다(자료가 없으면 null). 고르기 값 findOn·workOn 은 문패가 준다.',
  `export default function useVoyage({ ${c.params.replace(/^\{\s*/, '').replace(/\s*\}$/, '')} }) {${headText}\n  return { ${ret.join(', ')} };\n}\n`, { jsx: false });

// 6-4 문패
const pageParts = [topText(orig, 'OneDropBox'), topText(orig, 'DataTab')];
const missing = missingJsx.replace('onClick={onGoHome}', 'onClick={props.onGoHome}');
const gate = `//  옛·새 항차 그림 고르기 — 훅 없는 그림 함수를 그대로 불러, 화면을 바꿔도 같은 자리의 업로드·목록 상태가 남는다. 한쪽 문이 비면 남은 그림.
function VoyageFace({ findUi, at, ...p }) {
  const Top = findUi ? (VoyageNew || VoyageOld) : (VoyageOld || VoyageNew);
  const Body = findUi ? (VoyageBodyNew || VoyageBodyOld) : (VoyageBodyOld || VoyageBodyNew);
  return (at === 'body' ? Body : Top)(p);
}

export default function VoyagePage(props) {
  const v = useVoyage({ ...props, findOn: useFindFace(), workOn: useWorkFace() });
  if (!v) {
    return ${missing};
  }
  if (props.mirPlan) return <PlanOverlay v={v} Self={VoyagePage} />;   // 2.87: 홈에서 물었으면 플랜만
  const { findUi, wideFind, tab, voyage, voyageKey, inspector, portMisData } = v;
  const boxes = voyageBoxes(v);
  const note = findUi ? noticeOf(v, boxes.departInfo) : { notice: null, findValid: null };   // 출항 임박(departInfo)은 상자가 채운다 — 상자 다음에 셈
  return (
    <div className=${T.slice(rootEl.openingElement.attributes[0].value.start, rootEl.openingElement.attributes[0].value.end)}>
      <VoyageFace key="top" at="top" findUi={findUi} v={v} boxes={boxes} note={note} />
      <VoyageWindows key="win" v={v} Self={VoyagePage} />
      <WorkArea key="work" v={v} />
      <BayTab key="bay" v={v} pin={findUi} />
      <VoyageFace key="body" at="body" findUi={findUi} v={v} boxes={boxes} note={note} DataTab={DataTab} />
      <VoyageModals key="low" v={v} />
${B.info[0].text.replace(/^\n+/, '')}
      {(!findUi || tab === 'more') && <PortMisCard v={v} />}
      <VoyageClosing key="close" v={v} />
      {findUi ? <VoyageEndNew v={v} boxes={boxes} note={note} /> : <><ScrollTopButton />   </>}{/* 원본 줄의 빈칸 글 마디까지 같게(옛 화면 DOM 대조) */}
${B.crane[0].text.replace(/^\n+/, '')}
    </div>
  );
}

export { default as ListTab } from '../voyage/ListTab.jsx';   // 연막·출력 허브가 옛 이름으로 부른다

${pageParts[0].lead}${pageParts[0].code.startsWith('export') ? '' : 'export '}${pageParts[0].code}

${pageParts[1].lead}${pageParts[1].code}
`;
emit(PAGE, '// 항차 화면의 문패 — 속(useVoyage)을 부르고 옛·새 그림을 고른다. 내보내는 이름 VoyagePage·ListTab·OneDropBox.', gate);

for (const [f, n] of written) console.log(`  ${f.padEnd(36)} ${n}줄`);
