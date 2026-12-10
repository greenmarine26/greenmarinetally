// 5.49 «언제 끝나» 를 무브로 · 야드 한 줄 — 연막검사
//  검수사 2026-12-10 07:57 «대수가 아니고 무브수로 계산 해야 합니다» · 08:01 «솜이나 미르나 브리핑이나 언제 끝나 하고 물어보면 이 계산식을 알고 있어야 합니다. 거기다가 야드상황이 포함되어야 하고요»
//  실자료 고정본 fixtures/etamoves549_pcsz.json(2026-12-10 08:05 GET PCSZ 2637E — 터미널 잔여 양하 122·선적 889, 선적 20피트 엠티 대부분 트윈 자리 · 야드 PCTC). 실 Firebase 에 쓰지 않는다.
{ const RD = Date, T0 = RD.parse('2026-12-10T08:05:00+09:00'), OFF = T0 - RD.now();
  global.Date = class extends RD { constructor(...a) { if (a.length === 0) super(RD.now() + OFF); else super(...a); } static now() { return RD.now() + OFF; } }; }
const fs = require('fs'), path = require('path');
const OUT = process.argv[2], ROOT = process.argv[3] || process.cwd();
global.window = { addEventListener() {}, dispatchEvent() { return true; }, __fbShipBayDict: {} };
global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
global.document = { addEventListener() {}, dispatchEvent() { return true; }, querySelector() { return null; }, documentElement: { style: {}, setAttribute() {} }, body: { style: {} } };
try { Object.defineProperty(global, 'navigator', { value: { userAgent: 'node', language: 'ko-KR' }, configurable: true }); } catch (e) { /* */ }
global.speechSynthesis = { speak() {}, cancel() {}, getVoices() { return []; } };
global.fetch = () => Promise.reject(new Error('연막: 네트워크 없음'));
const M = require(path.resolve(OUT));
const F = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/etamoves549_pcsz.json'), 'utf8'));
let bad = 0; const check = (n, c, d = '') => { if (c) console.log(`  ✔ ${n}`); else { bad++; console.log(`  ✘ ${n}${d ? ' — ' + d : ''}`); } };
const V = F.voyage; const info = V.info;
info.termStat.at = Date.now() - 60000;
F.yard.PCTC.at = Date.now() - 60000;
const CS = [...M.toMirContainers(Object.values(V.discharge.ediContainers), 'discharge'), ...M.toMirContainers(Object.values(V.loading.ediContainers), 'loading')];
const vc = { total: 1011, done: 0 };
const X = M.etaExtrasOf(V, 'PCSZ_2637E', CS, { total: 1011, done: 0 }, info, F.yard);
check('남은 무브가 남은 대수보다 적다(트윈을 뺐다)', X.etaMoves && X.etaMoves.twinPairs > 200 && X.etaMoves.remainMoves < 1011 - 200, JSON.stringify(X.etaMoves));
check('트윈이 많은 작업 — 규칙 갱당 30무브', X.etaMoves && X.etaMoves.ruleRate === 30, JSON.stringify(X.etaMoves));
check('야드 한 줄 — PCTC 판정어·반입·반출', /야드: PCTC .*반입 \d+대 · 반출 \d+대/.test(X.yardLine || ''), X.yardLine);
const ctx = { app: 'tally', smallTalkLast: true, execDevice: true, modeChoice: 'both', countFallback: true, inspector: '연막', isChief: true, portMisData: {}, pilotForecast: {}, shipSpeed: {},
  voyages: { PCSZ_2637E: V }, flat: CS, voyageKey: 'PCSZ_2637E', voyage: V, info, mode: 'discharge', containers: CS, compMap: {}, vsl: info.vsl, pier: info.pier, yard: F.yard, _trace: {} };
const a = String(M.answerOneRaw('몇시에 끝나', ctx) || '');
check('«몇시에 끝나» 답에 무브 줄', /무브: 트윈 \d+쌍을 빼면 \d+무브/.test(a), a.slice(0, 400));
check('«몇시에 끝나» 답에 야드 줄', /야드: PCTC/.test(a), a.slice(0, 400));
check('본선현황 기준 표시는 그대로', /본선현황/.test(a), a.slice(0, 400));
console.log(bad ? `\n✗ ${bad}건 실패` : '\n✓ 모두 통과');
process.exit(bad ? 1 : 0);
