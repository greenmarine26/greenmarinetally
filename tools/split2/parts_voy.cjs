// 항차 화면의 딸린 조각 여섯 가르기 — 속 훅(src/voyage/use*.js) + 옛 그림 + 새 그림 + 문패(src/pages/voyageParts.jsx). 글자·주석·data-* 는 원문 그대로.
//   돌리는 법(바탕 7dd9d87f): git checkout <바탕> -- src/voyage src/pages/VoyagePage.jsx src/old/VoyageOld.jsx src/new/VoyageNew.jsx && node tools/split2/parts_voy.cjs && node tools/split2/doors.cjs
//   차례 — ① 그림 속 셈(엠티실 인쇄 재료)을 속으로 올림 ② 마지막 return 에서 자름(이른 return null 은 속에 남아 문패가 받음) ③ 옛·새 그림은 같은 글 두 벌 ④ 문패 ⑤ 부르는 곳 고침.
const fs = require('fs'), path = require('path');
const L = require('./cutlib.cjs');
const { ROOT, die } = L;
const R = (f) => path.join(ROOT, f);

const PARTS = [
  { fn: 'ListTab', hook: 'useListTab', pic: 'List', answer: true, label: '검수 목록 탭' },
  { fn: 'LoloTab', hook: 'useLoloTab', pic: 'Lolo', answer: true, label: 'LOLO(덱플랜 배) 탭' },
  { fn: 'InlineAnswerCard', hook: 'useAnswer', pic: 'Answer', label: '질문한 자리에서 바로 답하는 카드' },
  { fn: 'EsealRangeCard', hook: 'useEseal', pic: 'Eseal', label: '엠티실 구간 카드' },
  { fn: 'ForecastCard', hook: 'useForecast', pic: 'Forecast', label: 'EDI 가 오기 전 예보 카드' },
  { fn: 'WorkReportHistory', hook: 'useHistory', pic: 'History', label: '이 항차 작업 보고 이력' },
];
const once = (s, a, b, what) => { const i = s.indexOf(a); if (i < 0 || s.indexOf(a, i + 1) >= 0) die(`«${what}» 를 한 곳에서 못 찾음`); return s.slice(0, i) + b + s.slice(i + a.length); };
const write = (f, t) => { L.parseSrc(t); fs.writeFileSync(R(f), t); console.log(`  ${f.padEnd(36)} ${t.split('\n').length - 1}줄`); };

for (const P of PARTS) {
  const from = `src/voyage/${P.fn}.jsx`;
  if (!fs.existsSync(R(from))) die(`${from} 이 없다 — 이미 갈랐으면 git checkout <바탕> 뒤에 돌린다`);
  let src = fs.readFileSync(R(from), 'utf8');
  if (P.fn === 'EsealRangeCard') src = L.lift(src, { fn: P.fn, mark: 'const sealOf = {}; for', name: 'esealSheetArgs', before: 'return (' }).src;
  const c = L.cut(src, P.fn, null, [], { early: true });
  if (!c.early.every((t) => t === 'return null;' || t === 'return;')) die(`${P.fn} 머리의 이른 return: ${c.early.join(' | ').slice(0, 200)}`);
  if (c.headOuter.length || c.tailOuter.length) die(`${P.fn} 모듈 최상위 이름: ${c.headOuter} ${c.tailOuter}`);
  //  앞 주석 — 마지막 import 뒤부터 함수 앞까지
  const body = L.parseSrc(src).program.body;
  const lastImp = body.filter((n) => n.type === 'ImportDeclaration').pop();
  const fnNode = body.find((n) => n.type === 'ExportDefaultDeclaration');
  const lead = src.slice(lastImp.end, fnNode.start).replace(/^[^\n]*\n/, '').replace(/^\s*\n/, '');
  const imports = (to, code) => L.importsFor(src, from, to, code).split('\n').filter((l) => !(P.answer && /InlineAnswerCard\.jsx/.test(l))).join('\n');

  const hookTo = `src/voyage/${P.hook}.js`;
  const hookBody = `${lead}export default function ${P.hook}(${c.params}) {${c.head.replace(/\s+$/, '')}\n  return { ${c.need.join(', ')} };\n}\n`;
  write(hookTo, `// ${P.label}의 속 — 상태·훅·판정·저장 한 벌(옛·새 그림이 함께 씀). 그림은 문패(pages/voyageParts.jsx)가 고른다.\n${imports(hookTo, hookBody)}\n\n${hookBody}`);

  const names = [...c.need, ...(P.answer ? ['InlineAnswerCard'] : [])];
  for (const [side, Side, word] of [['old', 'Old', '옛'], ['new', 'New', '새']]) {
    const to = `src/${side}/${P.pic}${Side}.jsx`;
    const picBody = `export default function ${P.pic}${Side}({ ${names.join(', ')} }) {\n  ${c.tail.replace(/\s+$/, '')}\n}\n`;
    write(to, `// ${P.label}의 ${word} 그림 — 훅·저장이 없다. 값은 문패(pages/voyageParts.jsx)가 속(voyage/${P.hook}.js)에서 받아 준다.\n${imports(to, picBody)}\n\n${picBody}`);
  }
  fs.unlinkSync(R(from));
}

// ── 문패 ─────────────────────────────────────────────
const gate = (P) => `export function ${P.fn}(p) {
  const nu = React.useContext(VoyageNu);
  const v = ${P.hook}(p);${['InlineAnswerCard', 'EsealRangeCard', 'ForecastCard', 'WorkReportHistory'].includes(P.fn) && P.fn !== 'EsealRangeCard' ? '\n  if (!v) return null;' : ''}
  const V = nu ? (${P.pic}New || ${P.pic}Old) : (${P.pic}Old || ${P.pic}New);
  return V(${P.answer ? '{ ...v, InlineAnswerCard }' : 'v'});
}
`;
write('src/pages/voyageParts.jsx', `// 항차 화면 딸린 조각 여섯의 문패 — 속 훅을 한 번 부르고 옛·새 그림을 고른다. 고르기(VoyageNu)는 VoyagePage 가 담아 주고, 없이 부르면 옛 그림.
//   그림은 훅 없는 함수라 그대로 부른다 — 화면을 바꿔도 같은 자리의 고른 칩·찾던 글·편 줄이 남는다.
import React from 'react';
${PARTS.map((P) => `import ${P.hook} from '../voyage/${P.hook}.js';`).join('\n')}
import { ${PARTS.map((P) => P.pic + 'Old').join(', ')} } from '../old/index.js';
import { ${PARTS.map((P) => P.pic + 'New').join(', ')} } from '../new/index.js';

export const VoyageNu = React.createContext(false);

${PARTS.map(gate).join('\n')}
export const voyageParts = { ${PARTS.map((P) => P.fn).join(', ')} };
`);

// ── 부르는 곳 ─────────────────────────────────────────
const edit = (f, fn) => write(f, fn(fs.readFileSync(R(f), 'utf8')));
const dropImports = (s) => s.replace(/^import (\w+) from '\.\.\/voyage\/(\w+)\.jsx';\n/gm, (line, a, b) => (PARTS.some((P) => P.fn === b) ? '' : line));
edit('src/old/VoyageOld.jsx', (s) => once(dropImports(s), 'export function VoyageBodyOld({ v, DataTab }) {', 'export function VoyageBodyOld({ v, DataTab, ListTab, LoloTab, EsealRangeCard, ForecastCard, WorkReportHistory }) {', '옛 본문 받는 값'));
edit('src/new/VoyageNew.jsx', (s) => {
  s = dropImports(s);
  s = once(s, 'export function VoyageBodyNew({ v, boxes, note, DataTab }) {', 'export function VoyageBodyNew({ v, boxes, note, DataTab, ListTab, LoloTab, EsealRangeCard, ForecastCard, WorkReportHistory, InlineAnswerCard }) {', '새 본문 받는 값');
  s = once(s, 'export function VoyageEndNew({ v, boxes, note }) {', 'export function VoyageEndNew({ v, boxes, note, ForecastCard }) {', '새 끝 받는 값');
  s = once(s, '<FindPanel\n', '<FindPanel InlineAnswerCard={InlineAnswerCard}\n', 'FindPanel 부름');
  return once(s, 'briefCtx, bowStern, onMany, ...view }) {', 'briefCtx, bowStern, onMany, InlineAnswerCard, ...view }) {', 'FindPanel 받는 값');
});
edit('src/pages/VoyagePage.jsx', (s) => {
  s = once(s, "import PortMisCard from '../voyage/PortMisCard.jsx';\n", "import PortMisCard from '../voyage/PortMisCard.jsx';\nimport { VoyageNu, voyageParts } from './voyageParts.jsx';\n", 'import');
  s = once(s, '  return (\n    <div className={`${wideFind', '  return (\n    <VoyageNu.Provider value={findUi}>\n    <div className={`${wideFind', '뿌리 열기');
  s = once(s, '{/* 4.85: 완료 직전 호기 한 번 묻기 */}\n    </div>\n', '{/* 4.85: 완료 직전 호기 한 번 묻기 */}\n    </div>\n    </VoyageNu.Provider>\n', '뿌리 닫기');
  s = once(s, 'note={note} DataTab={DataTab} />', 'note={note} DataTab={DataTab} {...voyageParts} />', '본문 넘기기');
  s = once(s, '<VoyageEndNew v={v} boxes={boxes} note={note} />', '<VoyageEndNew v={v} boxes={boxes} note={note} ForecastCard={voyageParts.ForecastCard} />', '끝 넘기기');
  return once(s, "export { default as ListTab } from '../voyage/ListTab.jsx';   // 연막·출력 허브가 옛 이름으로 부른다", "export { ListTab } from './voyageParts.jsx';   // 연막·출력 허브가 옛 이름으로 부른다(고르기 없이 부르면 옛 그림)", 'ListTab 내보내기');
});
