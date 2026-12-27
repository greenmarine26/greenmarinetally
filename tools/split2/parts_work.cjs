// 작업 화면 딸린 조각 가르기(2단 2차) — 싱글·트윈·위치 지정 트윈 조회창을 «속 훅 / 옛 그림 / 새 그림 / 문패»로 도구가 가른다. 글자·주석·data-* 는 원문 그대로.
//   쓰는 법(새 바탕에서): git checkout <바탕> -- src/work/{SingleSearch,TwinSearch,ManualTwinLoad,SmallResultCard}.jsx src/{old,new}/Search{Old,New}.jsx src/components/SearchPanel.jsx
//     (바탕에 그 파일이 없는 쪽은 뺀다) && node tools/split2/parts_work.cjs && node tools/split2/doors.cjs
//   표지가 없거나 글이 표와 다르면 멈춘다 — 그때는 아래 표지만 고친다.
const fs = require('fs'), path = require('path');
const L = require('./cutlib.cjs');
const { ROOT, parseSrc, die } = L;
const R = (p) => path.join(ROOT, p);
const read = (p) => fs.readFileSync(R(p), 'utf8');
const written = [];
const write = (p, text) => {
  parseSrc(text);
  fs.writeFileSync(R(p), text.replace(/\n{4,}/g, '\n\n\n').replace(/\n*$/, '\n'));
  written.push(`${p} ${text.split('\n').length}줄`);
};

// ── 공통 ─────────────────────────────────────────────
//  최상위 문장 하나의 글(앞 주석 · 같은 줄 뒤 주석까지) — work.cjs 와 같은 꼴
function stmtText(src, n) {
  const own = (n.leadingComments || []).find((c) => /^[ \t]*$/.test(src.slice(src.lastIndexOf('\n', c.start - 1) + 1, c.start)));
  const a = own ? own.start : n.start;
  let b = src.indexOf('\n', n.end); if (b < 0) b = src.length;
  return src.slice(a, b);
}
//  모듈 최상위 문장(가져오기 빼고) — 이름이 표와 다르면 멈춘다
function moduleStmts(src, names) {
  const out = new Map();
  for (const n of parseSrc(src).program.body) {
    if (n.type === 'ImportDeclaration') continue;
    const d = n.declaration || n; const nm = d.id ? d.id.name : d.declarations ? d.declarations[0].id.name : '';
    if (!nm) die(`이름 없는 최상위 문장: ${src.slice(n.start, n.start + 60)}`);
    out.set(nm, stmtText(src, n));
  }
  if ([...out.keys()].join() !== names.join()) die(`최상위 문장이 표와 다르다: ${[...out.keys()].join(' ')} (표 ${names.join(' ')})`);
  return out;
}
//  두 원본의 가져오기를 합친다(같은 이름은 한 번) — 두 파일이 같은 폴더여야 한다
function mergeImports(a, b) {
  const have = new Set(parseSrc(a).program.body.filter((n) => n.type === 'ImportDeclaration').flatMap((n) => n.specifiers.map((s) => s.local.name)));
  const more = [];
  for (const n of parseSrc(b).program.body) {
    if (n.type !== 'ImportDeclaration') continue;
    for (const s of n.specifiers) {
      if (have.has(s.local.name)) continue;
      have.add(s.local.name);
      const what = s.type === 'ImportDefaultSpecifier' ? s.local.name : `{ ${s.local.name} }`;
      more.push(`import ${what} from '${n.source.value}';`);
    }
  }
  return `${more.join('\n')}\n${a}`;
}
//  몸(body)이 쓰는 import — 원래 파일의 것 + 새 속 파일의 것(locals = { 이름: '자리' })
function headImports(src, from, to, body, locals = {}) {
  const free = L.freeNames(body);
  const lines = [L.importsFor(src, from, to, body)].filter(Boolean);
  const by = new Map();
  for (const [name, file] of Object.entries(locals)) {
    if (!free.has(name)) continue;
    let p = path.posix.relative(path.posix.dirname(to), file); if (!p.startsWith('.')) p = './' + p;
    if (!by.has(p)) by.set(p, []);
    by.get(p).push(name);
  }
  for (const [p, v] of by) lines.push(`import { ${v.join(', ')} } from '${p}';`);
  return lines.join('\n');
}
function wrap(names, pad) {
  const out = []; let line = '';
  for (const n of names) { if (line && (line + n).length > 150) { out.push(pad + line.trimEnd()); line = ''; } line += n + ', '; }
  if (line) out.push(pad + line.trimEnd());
  return out.join('\n');
}
const hookText = (name, c) => `export function ${name}(${c.params}) {\n${c.head.replace(/\n+$/, '')}\n\n  return {\n${wrap(c.need, '    ')}\n  };\n}\n`;
//  그림 함수 — 속이 돌려준 값만 받는다. 몸은 꼬리 글 그대로
const picText = (head, c) => `${head}({\n${wrap(c.need, '  ')}\n}) {\n  ${c.tail.replace(/\n+$/, '')}\n}\n`;
//  상태를 쥔 작은 조각 — 훅은 속에, 그림은 받은 값과 속 훅의 값으로 그린다
const subText = (name, sig, hook, arg, c) => `function ${name}(${sig}) {\n  const { ${c.need.filter((n) => !new RegExp(`\\b${n}\\b`).test(sig)).join(', ')} } = ${hook}(${arg});\n  ${c.tail.replace(/\n+$/, '')}\n}\n`;

const SIDES = [['old', 'Old', '옛 그림(지금 화면)'], ['new', 'New', '새 그림(새 작업 화면)']];

// ── ① 싱글 조회창 ─────────────────────────────────────
function single() {
  const FROM = 'src/work/SingleSearch.jsx', SMALL = 'src/work/SmallResultCard.jsx', CORE = 'src/work/useSingle.js';
  const src = read(FROM), small = read(SMALL);
  const mod = moduleStmts(src, ['twinHintOf', 'TwinPossibleHint', '_hm', 'SingleSearch']);
  const smallCard = moduleStmts(small, ['SmallResultCard']).get('SmallResultCard').replace('export default function SmallResultCard', 'function SmallResultCard');
  const all = mergeImports(src, small);

  const hint = L.cut(src, 'TwinPossibleHint', 'if (!h)');
  const main = L.cut(src, 'SingleSearch', null);
  const locals = { _hm: CORE, useTwinHint: CORE };
  const coreBody = [mod.get('twinHintOf'), mod.get('_hm').replace(/^const _hm\b/m, 'export const _hm'),
    `//  «트윈 가능» 안내 한 줄의 셈 — 그림(옛·새)의 TwinPossibleHint 가 쓴다\n${hookText('useTwinHint', hint)}`, hookText('useSingle', main)].join('\n\n');
  if (!coreBody.includes('export const _hm')) die('_hm 에 export 를 못 붙였다');
  write(CORE, `// 싱글 조회창의 속 — 훅·판정·저장 한 벌(옛 화면과 새 화면이 같이 쓴다). 그림은 src/old/SingleOld.jsx · src/new/SingleNew.jsx, 문패는 src/components/searchParts.jsx.\n${headImports(all, FROM, CORE, coreBody)}\n\n${coreBody}`);

  for (const [side, Side, label] of SIDES) {
    const to = `src/${side}/Single${Side}.jsx`;
    const sig = `{ ${hint.params.replace(/^\{\s*|\s*\}$/g, '')} }`;
    const body = [smallCard, subText('TwinPossibleHint', sig, 'useTwinHint', sig, hint), picText(`export default function Single${Side}`, main)].join('\n\n');
    write(to, `// 싱글 조회창 — ${label}: 입력·답 카드·결과 카드. 판정·저장은 src/work/useSingle.js.\n${headImports(all, FROM, to, body, locals)}\n\n${body}`);
  }
  fs.unlinkSync(R(FROM)); fs.unlinkSync(R(SMALL));
}

// ── ② 트윈 조회창 ─────────────────────────────────────
function twin() {
  const FROM = 'src/work/TwinSearch.jsx', CORE = 'src/work/useTwin.js', MARK = 'if (full)';
  let src = read(FROM);
  moduleStmts(src, ['TwinSearch', 'ManualTwinPicker']);
  src = L.lift(src, { fn: 'TwinSearch', mark: 'await fbHoldContainers(', name: 'holdTwin', before: MARK }).src;
  const main = L.cut(src, 'TwinSearch', MARK);
  const pick = L.cut(src, 'ManualTwinPicker', null);
  const coreBody = [hookText('useTwin', main), `//  «뒤 컨 손으로 고르기» 의 친 번호·후보 — 그림(옛·새)의 ManualTwinPicker 가 쓴다\n${hookText('useManualTwinPicker', pick)}`].join('\n\n');
  write(CORE, `// 트윈 조회창의 속 — 훅·판정·저장 한 벌(옛 화면과 새 화면이 같이 쓴다). 그림은 src/old/TwinOld.jsx · src/new/TwinNew.jsx, 문패는 src/components/searchParts.jsx.\n${headImports(src, FROM, CORE, coreBody)}\n\n${coreBody}`);

  for (const [side, Side, label] of SIDES) {
    const to = `src/${side}/Twin${Side}.jsx`;
    const body = [picText(`export default function Twin${Side}`, main),
      subText('ManualTwinPicker', pick.params, 'useManualTwinPicker', pick.params.replace(/\s*=\s*''/, ''), pick)].join('\n\n');
    write(to, `// 트윈 조회창 — ${label}: 앞·뒤 칸, 카드 두 장, 한 화면 틀. 판정·저장은 src/work/useTwin.js.\n${headImports(src, FROM, to, body, { useManualTwinPicker: CORE })}\n\n${body}`);
  }
  fs.unlinkSync(R(FROM));
}

// ── ③ 위치 지정 트윈 ──────────────────────────────────
function manualTwin() {
  const FROM = 'src/work/ManualTwinLoad.jsx', CORE = 'src/work/useManualTwin.js';
  const src = read(FROM);
  moduleStmts(src, ['ManualTwinLoad']);
  const c = L.cut(src, 'ManualTwinLoad', 'const pickBox');
  const coreBody = hookText('useManualTwin', c);
  write(CORE, `// 위치 지정 트윈의 속 — 훅·판정·저장 한 벌(옛 화면과 새 화면이 같이 쓴다). 그림은 src/old/ManualTwinOld.jsx · src/new/ManualTwinNew.jsx, 문패는 src/components/searchParts.jsx.\n${headImports(src, FROM, CORE, coreBody)}\n\n${coreBody}`);
  for (const [side, Side, label] of SIDES) {
    const to = `src/${side}/ManualTwin${Side}.jsx`;
    const body = picText(`export default function ManualTwin${Side}`, c);
    write(to, `// 선적 위치 지정 트윈 — ${label}: 두 조회창과 자리 고르기. 판정·저장은 src/work/useManualTwin.js.\n${headImports(src, FROM, to, body)}\n\n${body}`);
  }
  fs.unlinkSync(R(FROM));
}

// ── ④ 문패 ───────────────────────────────────────────
const GATES = [['SingleSearch', 'useSingle', 'Single'], ['TwinSearch', 'useTwin', 'Twin'], ['ManualTwinLoad', 'useManualTwin', 'ManualTwin']];
function gates() {
  const body = GATES.map(([name, hook, base]) => `export function ${name}({ nu, ...p }) {
  const v = ${hook}(p);
  const V = nu ? New.${base}New || Old.${base}Old : Old.${base}Old || New.${base}New;
  return V(v);
}
`).join('\n');
  write('src/components/searchParts.jsx', `// 작업 조회창 문패 셋(싱글·트윈·위치 지정 트윈) — 속 훅을 늘 같은 차례로 돌리고, nu(새 화면인가)로 옛 그림·새 그림 하나를 부른다. 그림에는 훅이 없어 함수로 부른다.
${GATES.map(([, hook]) => `import { ${hook} } from '../work/${hook}.js';`).join('\n')}
import * as Old from '../old/index.js';
import * as New from '../new/index.js';

${body}`);
}

// ── ⑤ 검색 패널 — 조회창을 직접 부르던 그림이 위에서 받게 ─────────────
const PARTS = GATES.map((g) => g[0]);
function searchPictures() {
  for (const [side, Side] of SIDES) {
    const file = `src/${side}/Search${Side}.jsx`;
    let src = read(file);
    for (const name of PARTS) {
      const line = new RegExp(`^import ${name} from '\\.\\./work/${name}\\.jsx';\\n`, 'm');
      if (!line.test(src)) die(`${file} 에 ${name} 가져오기가 없다`);
      src = src.replace(line, '');
    }
    const eds = [];
    for (const x of parseSrc(src).program.body) {
      const fn = x.declaration || x; if (fn.type !== 'FunctionDeclaration') continue;
      const used = new Set();
      L.traverse(parseSrc(src.slice(fn.start, fn.end)), { JSXOpeningElement(p) {
        const nm = p.node.name.name; if (!PARTS.includes(nm)) return;
        used.add(nm); eds.push({ at: fn.start + p.node.name.end, t: ' nu={nu}' });
      } });
      if (!used.size) continue;
      const pat = fn.params[0]; if (!pat || pat.type !== 'ObjectPattern') die(`${file} ${fn.id.name} 의 받는 값이 { } 가 아니다`);
      const have = pat.properties.map((q) => q.key.name);
      const add = ['nu', ...PARTS.filter((n) => used.has(n))].filter((n) => !have.includes(n));
      const last = pat.properties[pat.properties.length - 1];
      eds.push({ at: last.end, t: `, ${add.join(', ')}` });
    }
    for (const e of eds.sort((a, b) => b.at - a.at)) src = src.slice(0, e.at) + e.t + src.slice(e.at);
    write(file, src);
  }
}
function searchPanel() {
  const file = 'src/components/SearchPanel.jsx';
  let src = read(file);
  const swap = (from, to) => { if (src.split(from).length !== 2) die(`SearchPanel 에서 «${from}» 가 한 곳이 아니다`); src = src.replace(from, () => to); };
  swap("import { useSearchPane } from '../work/useSearchPane.js';", `import { useSearchPane } from '../work/useSearchPane.js';\nimport { ${PARTS.join(', ')} } from './searchParts.jsx';`);
  swap('<Top key="top" {...s}/>', '<Top key="top" {...s} SingleSearch={SingleSearch}/>');
  swap('<Manual key="manual" {...s}/>', `<Manual key="manual" {...s} ${PARTS.map((n) => `${n}={${n}}`).join(' ')}/>`);
  swap('New.work2Extra(s)', 'New.work2Extra({ ...s, SingleSearch })');
  swap('딸린 조회창은 src/work.', '딸린 조회창의 문패는 ./searchParts.jsx(그림에는 여기서 넘긴다).');
  write(file, src);
}

single(); twin(); manualTwin(); gates(); searchPictures(); searchPanel();
console.log(written.join('\n'));
