// 늦는 배 알림 연막검사 — 판정·글(src/prevPort.js)과 검수앱(지금 홈·새 홈·항차 화면·미르)·콘앱(실제 cone.html) 글이 글자까지 같은지.
//   표본은 2026-12-26 09:51 실자료(NSDC 2612N·DJCT 0231E·PCSZ 2639E 의 info)를 줄인 tools/fixtures/lateship.json. 기대 글은 손으로 적었다.
//   바깥 요청은 모두 자료 사본으로 물린다(실 Firebase 에 닿지 않는다). 콘앱이 받는 mir-core 는 이 검사가 임시 폴더에 새로 묶는다.
//   실행 — node tools/smoke_lateship.cjs   ·  화면 사진 — SHOTS=<폴더> node tools/smoke_lateship.cjs
'use strict';
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
const fs = require('fs'), path = require('path'), os = require('os');
const { execSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'lateship_'));
process.on('exit', () => { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { console.warn('임시 폴더를 못 지움', e.message); } });
const SHOTS = process.env.SHOTS || '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0, bad = 0;
const ok = (m, c, d = '') => { n += 1; if (c) console.log(`  ✔ ${m}`); else { bad += 1; console.log(`  ✘ ${m}${d !== '' && d !== undefined ? ' — ' + String(typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 600) : ''}`); } };
const eq = (m, got, want) => ok(m, got === want, `나온 것 «${got}» · 바란 것 «${want}»`);
const clone = (o) => JSON.parse(JSON.stringify(o));
const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const K = (s) => Date.parse(s.replace(' ', 'T') + ':00+09:00');

const FX = JSON.parse(src('tools/fixtures/lateship.json'));
const NOW = FX.at;   // 2026-12-26 09:51 KST
const NSDC = FX.voyages.NSDC_2612N.info, DJCT = FX.voyages.DJCT_0231E.info, PCSZ = FX.voyages.PCSZ_2639E.info;

const T_NSDC = 'NSDC 2612N 인천에서 오늘 07:00에 출항해 오늘 14:00정도로 예상됩니다.';
const T_DJCT = 'DJCT 0231E 인천 출항 예정이 오늘 23:59라 내일 07:00정도로 예상됩니다.';
const MARK = '터미널 예정 · 늦어짐';

const voy = (info, pp, more, extra) => ({ key: `${info.vsl}_${info.voy}`, info: { ...info, ...(pp === undefined ? {} : { prevPort: pp }), ...(more || {}) }, discharge: { records: {}, ediContainers: {}, completed: {} }, loading: {}, ...(extra || {}) });
const nsdc = (pp, more) => voy(NSDC, { ...NSDC.prevPort, ...(pp || {}) }, more);
const djct = (pp, more) => voy(DJCT, { ...DJCT.prevPort, ...(pp || {}) }, more);
//  늦지 않은 배(자료 있음 · 작업 예정이 멀다) — DJCT 자료를 이름만 바꿔 쓴다
const SWSR = { ...DJCT, vsl: 'SWSR', vslFull: 'SAWASDEE SUNRISE', voy: '2613N', voy_d: '2613N', voy_l: '2614S', planDate: '2026-12-28 19:00 ~ 2026-12-29 06:00' };
const T_SWSR = '인천 접안 중 · 26일 23:59 출항 예정 · 평택 27일 06:59쯤(어림)';
const FLEET = () => ({ NSDC_2612N: voy(NSDC), DJCT_0231E: voy(DJCT), SWSR_2613N: voy(SWSR), PCSZ_2639E: voy(PCSZ) });

const stub = './tools/stub_fbdb_mem.js';
const alias = `--alias:firebase/app=${stub} --alias:firebase/database=${stub} --alias:firebase/storage=${stub} --alias:pdfjs-dist/build/pdf=./tools/stub_pdfjs.js`;
const LD = '--loader:.jsx=jsx --loader:.js=jsx --loader:.png=dataurl --loader:.json=json --loader:.css=empty --jsx=automatic';
const bundle = (code, out, extra) => { const e = path.join(TMP, path.basename(out) + '.src.jsx'); fs.writeFileSync(e, code); execSync(`npx esbuild "${e}" --bundle ${LD} ${alias} ${extra} --outfile="${out}" --log-level=error`, { cwd: ROOT, stdio: ['ignore', 'pipe', 'inherit'] }); };

//  ── ① 판정과 글
function unit(M) {
  {
    const N = (v, now, fleet = FLEET()) => M.prevPortNotice(v, now, fleet);
    console.log('■ ①-2 경계 — 자정 지난 묵은 자료 · 작업 예정 = 출항 예정 · 작업을 시작한 배');
    const at = K('2026-12-27 00:10');
    const old = djct({ readAt: at - 14 * 3600000 });
    eq('자정 지남 + 14시간 묵은 자료 — 작업 예정이 출항 예정보다 앞(그것만으로 늦음)', (N(old, at) || {}).text, 'DJCT 0231E 인천 출항 예정이 어제 23:59였는데 아직 출항 기록이 없어 작업 예정보다 늦습니다. · 14시간 전 자료');
    ok('  … 작업 예정 = 출항 예정이면 묵은 자료로는 늦다고 하지 않는다', !(N(djct({ readAt: at - 14 * 3600000 }, { planDate: '2026-12-26 23:59' }), at) || {}).late);
    ok('  … 1분 앞이면 늦음', !!(N(djct({ readAt: at - 14 * 3600000 }, { planDate: '2026-12-26 23:58' }), at) || {}).late);
    ok('출항 전 — 작업 예정 = 출항 예정이면 걸리는 시간 없이는 늦지 않다', !(N(djct({}, { planDate: '2026-12-26 23:59' }), NOW, {}) || {}).late);
    const qc = { planDate: '2026-12-26 08:00', qcWork: { QC1: { disDone: 3, disRest: 10 } } };
    eq('qcWork 로 작업을 시작한 배는 글이 없다', M.prevPortLine(djct({}, qc), NOW, FLEET()), '');
    ok('  … 대조 — 끝낸 것이 0이면 글이 있다', !!M.prevPortLine(djct({}, { ...qc, qcWork: { QC1: { disDone: 0, disRest: 10 } } }), NOW, FLEET()));
    console.log('■ ①-3 미르 말투 — 앞 항구 글만 그대로');
    for (const t of ['작업은 17시 정도로 예상됩니다. 확인합니다.', '작업 예정보다 늦습니다. 확인합니다.']) ok(`다른 답은 말투를 바꾼다 — ${t}`, M.mirTone(t) !== t, M.mirTone(t));
    for (const t of [`🚢 ${T_NSDC}`, `🚢 ${T_DJCT}`, `🚢 ${(N(old, at) || {}).text}`, '🚢 DJCT 0231E 인천 입항 예정이 28일(월) 20:00라 작업 예정보다 늦습니다.', '🚢 NSDC 2612N 인천에서 어제 23:00에 출항해 작업 예정보다 늦습니다.']) eq('앞 항구 글은 글자 그대로', M.mirTone(t), t);
  }
  const N = (v, now = NOW, fleet = FLEET()) => M.prevPortNotice(v, now, fleet);
  const L = (v, now = NOW, fleet = FLEET()) => M.prevPortLine(v, now, fleet);
  const late = (v, now, fleet) => !!(N(v, now, fleet) || {}).late;

  console.log('■ ① 보여야 할 모습 — 글자 그대로');
  eq('떠난 배(실자료 NSDC)', L(voy(NSDC)), T_NSDC);
  eq('안 떠난 배(실자료 DJCT) — 걸리는 시간은 같은 항구 다른 배', L(voy(DJCT)), T_DJCT);
  const parts = N(voy(DJCT));
  ok('도착 시각 부분이 따로 온다(크게 그림)', parts.late && parts.when === '내일 07:00' && parts.head + parts.when + parts.tail === T_DJCT, parts);
  eq('안 떠남 · 걸리는 시간을 전혀 모름', L(voy(DJCT), NOW, {}), 'DJCT 0231E 인천 출항 예정이 오늘 23:59라 작업 예정보다 늦습니다.');
  eq('떠남 · 걸리는 시간을 전혀 모름', L(nsdc({ sailMin: null }, { planDate: '2026-12-26 06:00' }), NOW, {}), 'NSDC 2612N 인천에서 오늘 07:00에 출항해 작업 예정보다 늦습니다.');
  const gone = djct({ etd: '2026-12-26 02:00', readAt: NOW - 600000 }, { planDate: '2026-12-26 01:00' });
  eq('출항 예정이 지났는데 기록 없음 — 도착을 짓지 않는다', L(gone), 'DJCT 0231E 인천 출항 예정이 오늘 02:00였는데 아직 출항 기록이 없어 작업 예정보다 늦습니다.');
  ok('그 글에는 크게 그릴 도착 시각이 없다', N(gone).when === '');
  ok('같은 갈래 — 새 자료이고 지금+걸리는 시간이 작업 예정을 넘으면 늦음', late(djct({ etd: '2026-12-26 02:00', readAt: NOW - 600000 }, { planDate: '2026-12-26 16:50' })));
  ok('  … 딱 같으면 늦지 않음(09:51 + 420분 = 16:51)', !late(djct({ etd: '2026-12-26 02:00', readAt: NOW - 600000 }, { planDate: '2026-12-26 16:51' }), K('2026-12-26 09:51')));
  ok('  … 두 시간 넘게 묵은 자료면 그 셈은 안 한다', !late(djct({ etd: '2026-12-26 02:00', readAt: NOW - 3 * 3600000 }, { planDate: '2026-12-26 16:50' })));
  eq('출항 예정 없이 입항 예정만 · 작업 예정보다 뒤', L(djct({ etd: '', arr: '2026-12-26 20:00' })), 'DJCT 0231E 인천 입항 예정이 오늘 20:00라 작업 예정보다 늦습니다.');
  ok('  … 작업 예정보다 앞이면 늦지 않음', !late(djct({ etd: '', arr: '2026-12-26 18:00' })));
  ok('작업 예정이 없으면 늦음을 말하지 않는다', !late(voy(DJCT, undefined, { planDate: '' })) && !late(voy(NSDC, undefined, { planDate: '' })));

  console.log('■ ② 10분 반올림 — 글에만');
  const eta = (etd, plan) => N(djct({ etd }, { planDate: plan }));
  eq('06:55 → 07:00', eta('2026-12-26 23:55', '2026-12-26 19:00').when, '내일 07:00');
  eq('06:54 → 06:50', eta('2026-12-26 23:54', '2026-12-26 19:00').when, '내일 06:50');
  ok('판정은 반올림 전 — 도착 06:56 · 작업 06:56 은 늦지 않음', !eta('2026-12-26 23:56', '2026-12-27 06:56').late);
  ok('  … 1분 앞이면 늦음', eta('2026-12-26 23:56', '2026-12-27 06:55').late);

  console.log('■ ③ 날 이름 · 자정 경계 · 하루 여러 때');
  eq('자정 지나 본 DJCT(출항 기록이 그대로 없음)', L(djct({ readAt: K('2026-12-26 23:50') }), K('2026-12-27 00:10')), 'DJCT 0231E 인천 출항 예정이 어제 23:59였는데 아직 출항 기록이 없어 작업 예정보다 늦습니다.');
  eq('밤에 떠난 배를 자정 지나 보면 «어제 … 오늘»', L(nsdc({ atd: '2026-12-26 23:00' }), K('2026-12-27 00:05')), 'NSDC 2612N 인천에서 어제 23:00에 출항해 오늘 06:00정도로 예상됩니다.');
  eq('도착 어림 + 6시간이 지나면 온 배로 본다(종전)', L(voy(NSDC), K('2026-12-27 00:05')), '');
  eq('하루 전에 보면 «내일»', L(voy(DJCT), K('2026-12-25 12:00')).split(' 출항 예정이 ')[1].slice(0, 8), '내일 23:59');
  eq('그 밖의 날은 «28일(월)»', L(djct({ etd: '2026-12-28 10:00' })), 'DJCT 0231E 인천 출항 예정이 28일(월) 10:00라 28일(월) 17:00정도로 예상됩니다.');
  for (const hhmm of ['00:00', '06:30', '12:00', '18:45', '23:58', '23:59']) {
    eq(`${hhmm} 에 본 DJCT(새 자료)`, L(djct({ readAt: K(`2026-12-26 ${hhmm}`) }), K(`2026-12-26 ${hhmm}`)), T_DJCT);
  }

  console.log('■ ④ 오래된 자료 꼬리');
  eq('안 떠난 배 3시간', L(djct({ readAt: NOW - 3 * 3600000 - 60000 })), `${T_DJCT} · 3시간 전 자료`);
  eq('딱 두 시간은 안 붙인다', L(djct({ readAt: NOW - 2 * 3600000 })), T_DJCT);
  eq('떠난 배는 안 붙인다', L(nsdc({ readAt: NOW - 9 * 3600000 })), T_NSDC);

  console.log('■ ⑤ 늦지 않은 배는 종전 글 · 없는 것은 빈 글');
  const sw = N(voy(SWSR));
  ok('늦지 않은 배 — 종전 글(걸리는 시간은 같이 빌려 씀)', sw && !sw.late && sw.text === T_SWSR, sw);
  eq('늦지 않은 배 · 걸리는 시간 모름', L(voy(SWSR), NOW, {}), '인천 접안 중 · 26일 23:59 출항 예정');
  eq('자료 없는 배', L(voy(PCSZ)), '');
  eq('작업 중인 배', L(nsdc({}, { terminalStatus: 'working', workStartAt: '2026-12-26 09:00' })), '');
  eq('완료 기록이 있는 배', L(voy(NSDC, undefined, {}, { discharge: { completed: { X: 1 } } })), '');
  for (const v of [null, {}, { info: null }]) eq(`이상한 항차 ${JSON.stringify(v)}`, L(v), '');

  console.log('■ ⑥ 걸리는 시간 빌리기 — 가운뎃값');
  const other = (vsl, sailMin, more) => ({ info: { vsl, prevPort: { port: 'KRINC', sailMin, sailN: 1, etd: '2026-12-20 00:00', ...(more || {}) } } });
  const when = (fleet) => (N(djct(), NOW, fleet) || {}).when;
  eq('셋의 가운데(300·420·600)', when({ a: other('A', 600), b: other('B', 300), c: other('C', 420) }), '내일 07:00');
  eq('둘이면 두 값의 가운데(300·420 → 360)', when({ a: other('A', 300), b: other('B', 420) }), '내일 06:00');
  eq('sailN 0 은 뺀다', when({ a: other('A', 900, { sailN: 0 }), b: other('B', 420) }), '내일 07:00');
  eq('다른 항구는 뺀다', when({ a: other('A', 900, { port: 'CNTAO' }), b: other('B', 420) }), '내일 07:00');
  eq('같은 배의 다른 항차는 «다른 배» 가 아니다', when({ a: other('DJCT', 900), b: other('B', 420) }), '내일 07:00');
  eq('그 배의 값이 있으면 그 값', (N(djct({ sailMin: 300 }), NOW, { b: other('B', 420) }) || {}).when, '내일 05:00');
  M.notePrevPortFleet(FLEET());
  eq('적어 둔 전체 항차를 쓴다(넘기지 않아도)', M.prevPortLine(voy(DJCT), NOW), T_DJCT);
  M.notePrevPortFleet({});
  eq('빈 목록은 적어 둔 것을 지우지 않는다', M.prevPortLine(voy(DJCT), NOW), T_DJCT);
  M.notePrevPortFleet(Object.values(FLEET()).map((v) => ({ key: v.key, _info: v.info })));
  eq('콘앱 목록 모양(_info)도 읽는다', M.prevPortLine(voy(DJCT), NOW), T_DJCT);

  console.log('■ ⑦ 미르 — 같은 글 · 말투를 입혀도 그대로');
  const VS = FLEET();
  M.notePrevPortFleet(VS);
  const home = () => ({ app: 'tally', voyages: VS, flat: [], pilotForecast: {}, portMisData: {}, _now: NOW, _trace: {} });
  const own = (k) => ({ ...home(), voyageKey: k, voyage: VS[k], info: VS[k].info, containers: [], voyages: undefined, mode: 'discharge' });
  const real = Date.now; Date.now = () => NOW;
  for (const [q, c, want] of [['NSDC 인천에서 언제 떠나', home(), T_NSDC], ['DJCT 인천 출항 예정', home(), T_DJCT], ['DJCT 인천에서 언제 떠나', own('DJCT_0231E'), T_DJCT]]) {
    eq(`미르 «${q}»`, String(M.answerOne(q, c)), `🚢 ${want}`);
  }
  const all = String(M.answerOne('인천에서 언제 떠나', home()));
  ok('배를 안 대면 모두 — 늦는 배 글 그대로', all.includes(`🚢 ${T_NSDC}`) && all.includes(`🚢 ${T_DJCT}`) && all.includes('🚢 SWSR 2613N — 인천'), all);
  eq('말투 한 겹을 다시 입혀도 그대로', M.mirTone(`🚢 ${T_DJCT}`), `🚢 ${T_DJCT}`);
  eq('다른 말은 종전대로 해요체', M.mirTone('확인합니다'), '확인해요');
  Date.now = real;
}

//  ── ⑧ 검수앱 화면(jsdom)
async function tally() {
  console.log('■ ⑧ 검수앱 화면 — 지금 홈 · 새 홈 · 항차 화면');
  const out = path.join(TMP, 'ui.js');
  bundle([
    `import React from "${ROOT}/node_modules/react/index.js";`, `import { createRoot } from "${ROOT}/node_modules/react-dom/client.js";`,
    `import HomePage from "${ROOT}/src/pages/HomePage.jsx";`, `import VoyagePage from "${ROOT}/src/pages/VoyagePage.jsx";`, `import { setActiveWorkChoice } from "${ROOT}/src/workChoice.js";`,
    `import { notePrevPortFleet, needsPrevPortFleet } from "${ROOT}/src/prevPort.js";`, `import { watchPrevPortFleet } from "${ROOT}/src/prevPortFleet.js";`,
    `const nop = () => {}; const E = React.createElement; const go = (el) => { createRoot(document.getElementById('root')).render(el); };`,
    `window.__home = (v) => { setActiveWorkChoice({ mode: 'work', voyageKey: '' }); go(E(HomePage, { voyages: v, inspectors: {}, inspector: '연막', portMisData: {}, pilotForecast: {}, heartbeat: null, collectorHb: null, onRefreshData: nop, refreshing: false, onOpenVoyage: nop, onCreateVoyage: nop, onDeleteVoyage: nop })); };`,
    //  항차 화면은 App 이 적어 둔 전체 항차를 읽는다
    `window.__voy = (k, all) => { notePrevPortFleet(all); go(E(VoyagePage, { voyageKey: k, voyage: all[k], inspector: '연막', inspectors: [], portMisData: {}, pilotForecast: {}, onGoHome: nop, onModeChange: nop, initModeOverride: 'discharge' })); };`,
    //  body 범위 새로고침 — App 과 같은 배선(받은 것은 이 배 하나, 다른 배의 앞 항구만 읽고 다시 그린다)
    `window.__body = (k, all) => { const Body = () => { const [, setRev] = React.useState(0); notePrevPortFleet(all); React.useEffect(() => (needsPrevPortFleet(all[k]) ? watchPrevPortFleet(k, () => setRev((x) => x + 1)) : undefined), []); return E(VoyagePage, { voyageKey: k, voyage: all[k], inspector: '연막', inspectors: [], portMisData: {}, pilotForecast: {}, onGoHome: nop, onModeChange: nop, initModeOverride: 'discharge' }); }; go(E(Body)); };`,
  ].join('\n'), out, '--external:fs --external:path --external:url');
  const code = fs.readFileSync(out, 'utf8');
  const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
  const boot = async (fn, voyages, newHome, narrow) => {
    const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
    const W = dom.window, errs = [];
    W.addEventListener('error', (e) => errs.push(e.message)); W.console.warn = () => {}; W.console.log = () => {}; W.console.error = () => {};
    W.eval(`(function(){var R=Date;window.__now=${NOW};window.Date=class extends R{constructor(...a){if(a.length)super(...a);else super(window.__now);}static now(){return window.__now;}};var si=window.setInterval;window.__ticks=[];window.setInterval=function(f,ms){if(ms>=10000)window.__ticks.push(f);return si.apply(window,arguments);};})()`);
    W.matchMedia = (q) => ({ matches: !narrow && /min-width/.test(q), addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
    W.scrollTo = () => {}; W.scrollBy = () => {}; W.HTMLElement.prototype.scrollIntoView = function () {}; W.alert = () => {};
    W.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }; W.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
    W.localStorage.setItem('master_active_inspector_v1', '연막'); if (newHome) W.localStorage.setItem('t1_newHome', '1');
    W.__memdb = { voyages: clone(voyages) };
    W.eval(code); fn(W); await sleep(900);
    return { W, errs, end: () => { try { W.close(); } catch (e) { console.warn('창 닫기 실패', e.message); } } };
  };
  const notes = (root) => [...root.querySelectorAll('[data-prevport]')].map((e) => e.textContent.trim());
  const marks = (root) => [...root.querySelectorAll('[data-latemark]')].map((e) => e.textContent.trim());
  const VOY = FLEET();
  const WANT = { NSDC_2612N: `🚢 ${T_NSDC}`, DJCT_0231E: `🚢 ${T_DJCT}`, SWSR_2613N: `🚢 ${T_SWSR}`, PCSZ_2639E: '' };
  for (const [nm, nw] of [['지금 홈', false], ['새 홈', true]]) for (const [dev, narrow] of [['컴', false], ['폰', true]]) {
    const H = await boot((W) => W.__home(clone(VOY)), VOY, nw, narrow);
    const D = H.W.document;
    const shown = (k) => [...D.querySelectorAll(`[data-ship-row="${k}"]`)].find((x) => !nw || !x.classList.contains('home-row'));
    if (nw && !shown('PCSZ_2639E')) { const f = [...D.querySelectorAll('button')].find((b) => /자료 대기 \d+척/.test(b.textContent)); if (f) { f.click(); await sleep(200); } }
    for (const k of Object.keys(WANT)) {
      const r = shown(k), late = k === 'NSDC_2612N' || k === 'DJCT_0231E';
      const got = r ? notes(r) : ['(줄 없음)'];
      ok(`${nm} ${dev} 목록 ${k} — 글`, WANT[k] ? got.length === 1 && got[0] === WANT[k] : got.length === 0, got);
      ok(`${nm} ${dev} 목록 ${k} — 작업 시각 옆 표시${late ? '' : ' 없음'}`, !!r && (late ? marks(r).join() === MARK && /(19|13):00/.test(r.textContent) : marks(r).length === 0), r ? marks(r) : '');
      if (late) ok(`${nm} ${dev} 목록 ${k} — 색 상자이고 도착 시각이 크다`, !!r && !!r.querySelector('[data-prevport][data-late="1"] [data-late-when]'), r && r.innerHTML.slice(-300));
    }
    for (const k of Object.keys(WANT)) {
      const c = D.querySelector('[data-home-sheet-close]'); if (c) { c.click(); await sleep(100); }
      const r = shown(k); if (!r) { ok(`${nm} ${dev} 상세 ${k} — 줄을 못 찾음`, false); continue; }
      (r.matches('button') ? r : r.querySelector('button') || r).click(); await sleep(250);
      const d = D.querySelector(nw ? `[data-home2-detail="${k}"]` : `[data-ship-detail="${k}"]`), late = k === 'NSDC_2612N' || k === 'DJCT_0231E';
      const got = d ? notes(d) : ['(상세 없음)'];
      ok(`${nm} ${dev} 상세 ${k} — 글`, WANT[k] ? got.length === 1 && got[0] === WANT[k] : got.length === 0, got);
      ok(`${nm} ${dev} 상세 ${k} — 작업 시각 옆 표시${late ? '' : ' 없음'}`, !!d && (late ? marks(d).join() === MARK && /(19|13):00/.test(d.textContent) : marks(d).length === 0), d ? marks(d) : '');
    }
    if (!nw && !narrow) {
      //  화면을 새로 열지 않고 자정이 지난다 — 1분 안에 글이 바뀐다
      H.W.__now = K('2026-12-27 00:05'); H.W.__ticks.forEach((f) => f()); await sleep(300);
      const got = notes(D).join(' | ');
      ok('지금 홈 — 켜 둔 채 자정이 지나면 «어제» 로 바뀐다', got.includes('DJCT 0231E 인천 출항 예정이 어제 23:59였는데 아직 출항 기록이 없어'), got);
    }
    ok(`${nm} ${dev} — 오류 0`, !H.errs.length, H.errs.join(' | '));
    H.end();
  }
  for (const k of Object.keys(WANT)) {
    const H = await boot((W) => W.__voy(k, clone(VOY)), VOY);
    const got = notes(H.W.document);
    ok(`항차 화면 ${k} — 홈과 같은 글`, WANT[k] ? got.length === 1 && got[0] === WANT[k] : got.length === 0, got);
    ok(`항차 화면 ${k} — 오류 0`, !H.errs.length, H.errs.join(' | '));
    H.end();
  }
  {
    const log = [];
    const H = await boot((W) => { W.fetch = fakeRest(log); W.__body('DJCT_0231E', { DJCT_0231E: clone(VOY.DJCT_0231E) }); }, VOY);
    const got = notes(H.W.document);
    ok('항차 화면 body 범위 새로고침 — 콘앱과 같은 글로 다시 그려진다', got.length === 1 && got[0] === `🚢 ${T_DJCT}`, got);
    ok('  … 오류 0', !H.errs.length, H.errs.join(' | '));
    H.end();
  }
  console.log('■ ⑫ 새 홈 — 밀린 늦는 배는 «오늘» 묶음(옛 홈과 같은 판정)');
  {
    //  줄마다 바로 위 묶음 머리를 읽는다 — 옛 홈은 data-home-group, 새 홈은 «오늘 2» 글.
    const groupsOf = (D) => {
      const out = {}; let cur = '';
      for (const e of D.querySelectorAll('[data-home-group], div.font-semibold > span.break-keep, [data-ship-row]')) {
        if (e.dataset.shipRow) out[e.dataset.shipRow] = cur; else cur = e.textContent.replace(/^\W*?(?=[가-힣0-9])/, '').replace(/\s*\d+\s*$/, '').trim();
      }
      return out;
    };
    for (const at of ['2026-12-27 00:02', '2026-12-27 07:30']) {
      const v = { DJCT_0231E: voy(DJCT, { ...DJCT.prevPort, readAt: K(at) - 600000 }), NSDC_2612N: voy(NSDC) };
      //  자료가 있는 배여야 날짜 묶음에 선다(없으면 «자료 대기» 접힘).
      const edi = JSON.parse(src('tools/fixtures/conehome313.json')).voyage.discharge.ediContainers;
      for (const x of Object.values(v)) x.discharge.ediContainers = clone(edi);
      const H = await boot((W) => { W.__now = K(at); W.__home(clone(v)); }, v, true, true);
      const D = H.W.document, row = [...D.querySelectorAll('[data-ship-row="DJCT_0231E"]')].find((x) => !x.classList.contains('home-row'));
      eq(`새 홈 폰 ${at} — 늦는 DJCT 는 «오늘» 묶음`, row ? groupsOf(D).DJCT_0231E : '(접힘에 들어감)', '오늘');
      ok(`  … 노란 상자가 보인다`, !!row && !!row.querySelector('[data-prevport][data-late="1"]'), row && notes(row));
      H.end();
    }
    const F = JSON.parse(src('tools/fixtures/chief424_board.json')), H425 = JSON.parse(src('tools/fixtures/home425.json'));
    const ships = {};
    for (const [k, v] of Object.entries(F.voyages)) { const c = clone(v); const rm = (H425.raw_meta || {})[k]; if (rm) for (const m of Object.keys(rm)) if (c[m]) c[m].raw = rm[m]; ships[k] = c; }
    for (const days of [0, 1, 2]) {
      const at = F.now + days * 86400000;
      const sets = [];
      for (const nw of [false, true]) {
        const H = await boot((W) => { W.__now = at; W.__home(clone(ships)); }, ships, nw, false);
        const g = groupsOf(H.W.document);
        sets.push(Object.keys(g).filter((k) => g[k] === '오늘').sort().join(' '));
        H.end();
      }
      ok(`${Object.keys(ships).length}척 · ${days}일 뒤 — «오늘» 묶음의 배가 옛 홈과 새 홈에서 같다`, sets[0] === sets[1], { 옛: sets[0], 새: sets[1] });
    }
  }
  const app = src('src/App.jsx');
  ok('App 배선 — body 범위이고 읽어야 할 배일 때만 읽고, 도착하면 voyages 를 새로 낸다', /voyScope\.startsWith\('body:'\) && needsPrevPortFleet\(/.test(app) && /watchPrevPortFleet\(fleetKey,/.test(app) && /\[liveVoy, fleetRev\]/.test(app));
  ok('App 이 전체 항차를 적어 둔다(항차 화면·미르가 홈과 같은 걸리는 시간)', /notePrevPortFleet\(liveVoy\.all\)/.test(src('src/App.jsx')));
  ok('사용 안내에 한 줄(검수앱)', /늦어짐/.test(src('src/data/helpData.js')));
  ok('사용 안내에 한 줄(콘앱)', /class="hint">[^\n]*늦어짐/.test(src('public/cone.html')));
}

//  ── ⑨ 콘앱(크로뮴에 실제 public/cone.html)
async function cone() {
  console.log('■ ⑨ 콘앱 — 실제 cone.html');
  let pw; try { pw = require(path.join(ROOT, 'node_modules/playwright')); } catch (e) { try { pw = require('playwright'); } catch (e2) { ok('playwright 가 있다', false); return; } }
  const CHROME = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium/chrome-linux/chrome', '/opt/pw-browsers/chromium'].find((p) => { try { return fs.statSync(p).isFile(); } catch (e) { return false; } });
  const core = path.join(TMP, 'mir-core.js');
  const line = src('build.sh').split('\n').findIndex((l) => l.includes('esbuild src/mirCore.entry.js --bundle --outfile=public/mir-core.js'));
  const lines = src('build.sh').split('\n');
  let cmd = lines[line]; for (let i = line; /\\\s*$/.test(lines[i]); i += 1) cmd = cmd.replace(/\\\s*$/, ' ') + lines[i + 1];
  execSync(cmd.replace('public/mir-core.js', core), { cwd: ROOT, shell: '/bin/bash', stdio: ['ignore', 'pipe', 'pipe'] });
  const CF = JSON.parse(src('tools/fixtures/conehome313.json'));
  const db = () => {
    const mk = (info) => { const v = clone(CF.voyage); for (const m of ['discharge', 'loading']) { delete v[m].completed; delete v[m].termWork; delete v[m].bayWork; } delete v.qc; v.info = clone(info); return v; };
    return { voyages: { NSDC_2612N: mk(NSDC), DJCT_0231E: mk(DJCT), SWSR_2613N: mk(SWSR), PCSZ_2639E: mk(PCSZ) }, ship_bay_dict_v3: CF.ship_bay_dict_v3 };
  };
  const get = (o, p) => { for (const s of p) { if (o == null || typeof o !== 'object') return null; o = o[s]; } return o === undefined ? null : o; };
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const browser = await pw.chromium.launch(CHROME ? { executablePath: CHROME } : {});
  const open = async (opt) => {
    const S = Object.assign({ db: db(), w: 390, h: 844, at: NOW, coreDelay: 0, coreFail: 0, coreHits: 0, infoHits: 0, listHits: 0, writes: [], warns: [], ls: { coneAllowOk: '1', cone_seen_intro: '1' } }, opt);
    const ctx = await browser.newContext({ viewport: { width: S.w, height: S.h }, hasTouch: S.mobile !== false, isMobile: S.mobile !== false, timezoneId: 'Asia/Seoul', locale: 'ko-KR', serviceWorkers: 'block' });
    const json = (route, o, status = 200) => route.fulfill({ status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Expose-Headers': 'ETag', ETag: 'e' + S.at + '_' + Math.random() }, body: JSON.stringify(o) });
    await ctx.route(/^https?:/, async (route) => {
      try {
        const req = route.request(), u = new URL(req.url());
        if (req.method() === 'OPTIONS') return await json(route, {});
        if (u.hostname === 'greenmarine26.github.io') {
          const name = decodeURIComponent(u.pathname.replace('/greenmarinetally/', '')) || 'cone.html';
          const f = name === 'mir-core.js' ? core : path.join(ROOT, 'public', name);
          if (name === 'mir-core.js') { S.coreHits += 1; if (S.coreFail > 0) { S.coreFail -= 1; return await route.abort(); } await sleep(S.coreDelay); }
          if (!fs.existsSync(f)) return await route.fulfill({ status: 404, body: '' });
          const ct = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json' }[path.extname(f)] || 'application/octet-stream';
          return await route.fulfill({ status: 200, contentType: ct, body: fs.readFileSync(f) });
        }
        if (u.hostname === 'identitytoolkit.googleapis.com' || u.hostname === 'securetoken.googleapis.com') {
          const t = 'x.' + b64({ exp: Math.floor(S.at / 1000) + 86400 * 30, user_id: 'testuid01' }) + '.y';
          return await json(route, { idToken: t, id_token: t, refreshToken: 'r', refresh_token: 'r', localId: 'testuid01', user_id: 'testuid01' });
        }
        if (u.pathname.endsWith('/admit')) return await json(route, { ok: true, admitted: true, uid: 'testuid01' });
        if (u.hostname.endsWith('firebasedatabase.app')) {
          const p = decodeURIComponent(u.pathname.replace(/\.json$/, '')).split('/').filter(Boolean);
          if (req.method() !== 'GET') { S.writes.push(p.join('/')); return await json(route, { name: 'x' }); }
          if (p[0] === 'voyages' && p[2] === 'info' && p.length === 3) S.infoHits += 1;
          if (p[0] === 'voyages' && p.length === 1) { S.listHits += 1; if (S.failList) return await json(route, null, 500); }
          let v = get(S.db, p);
          if (u.searchParams.get('shallow') === 'true' && v && typeof v === 'object') v = Object.fromEntries(Object.keys(v).map((k) => [k, true]));
          return await json(route, v);
        }
        return await route.abort();
      } catch (e) { try { await route.abort(); } catch (e2) { console.warn('닫힌 화면', e2.message); } }
    });
    const page = await ctx.newPage();
    const errs = []; page.on('pageerror', (e) => errs.push(String(e))); page.on('dialog', (d) => d.accept().catch(() => {}));
    page.on('console', (m) => { if (m.type() === 'warning') S.warns.push(m.text()); });
    await page.addInitScript((ls) => { if (!sessionStorage.getItem('__seed')) { for (const [k, v] of Object.entries(ls)) localStorage.setItem(k, v);
      localStorage.setItem('gmCardSeen', JSON.stringify({ bye2026: { cone: 1 }, new2027: { cone: 1 } }));   // 5.84: 이 기기는 연말 인사 카드를 이미 확인했다 — 진짜 날짜로 열어도 카드가 화면을 덮지 않는다
      localStorage.setItem('coneNotiLater', JSON.stringify({ n: 2, at: 1 }));   // 3.19: 알림 허용 안내에 이미 답한 폰 — 이 연막은 늦는 배 상자만 있는 화면을 잰다(안내가 뜬 화면은 smoke_conemsg_cone 이 본다)
      sessionStorage.setItem('__seed', '1'); } }, S.ls);
    await page.clock.install({ time: S.at });
    await page.goto('https://greenmarine26.github.io/greenmarinetally/cone.html', { waitUntil: 'load' });
    return { S, ctx, page, errs };
  };
  const listNotes = (p) => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#cx-pick .voy-item')].map((b) => [b.dataset.vk, {
    text: [...b.querySelectorAll('[data-prevport]')].map((e) => e.textContent.trim()),
    mark: [...b.querySelectorAll('[data-latemark]')].map((e) => e.textContent.trim()),
    big: !!b.querySelector('[data-late="1"] [data-late-when]'),
    after: (() => { const e = b.querySelector('[data-pp]'); return e && e.previousElementSibling ? e.previousElementSibling.textContent : ''; })(),
  }])));
  const top = (p) => p.evaluate(() => { const h = document.getElementById('cxLate'); if (!h || !h.getClientRects().length) return []; return [...h.querySelectorAll('[data-prevport]')].map((e) => e.textContent.trim()); });
  const overflow = (p) => p.evaluate(() => {
    const z = document.documentElement.clientWidth, out = [];
    for (const e of document.querySelectorAll('[data-prevport], [data-latemark], [data-late-when]')) {
      if (!e.getClientRects().length) continue;
      const r = e.getBoundingClientRect();
      if (r.right > z + 0.5 || r.left < -0.5 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') out.push([e.textContent.slice(0, 30), r.left, r.right, z]);
    }
    return out;
  });
  const closePlan = (p) => p.evaluate(() => { if (window.ConeCargoPlan && window.ConeCargoPlan.close) window.ConeCargoPlan.close(); });
  const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, name + '.png') }); };
  const waitNotes = (p) => p.waitForFunction(() => document.querySelector('#cx-pick [data-prevport]'), null, { timeout: 20000 }).catch(() => {});
  const pick = async (t, k) => {
    const p = t.page;
    if (!(await p.isVisible('#cx-pick'))) await p.click('#voyPickOpen');
    await p.click(`.voy-item[data-vk="${k}"]`);
    await p.waitForFunction((key) => state.voyageKey === key && !state.opening, k, { timeout: 30000 });
    await sleep(1200); await closePlan(p); await sleep(300);
  };

  try {
    for (const [w, h] of [[360, 740], [390, 844]]) for (const [bn, b] of [['어두움', '1'], ['밝음', '4']]) {
      const t = await open({ w, h, ls: { coneAllowOk: '1', cone_seen_intro: '1', master_brightness_v1: b } });
      const p = t.page, tag = `${w}-${bn}`;
      await p.waitForSelector('.voy-item'); await waitNotes(p);
      const l = await listNotes(p);
      ok(`콘 ${tag} 목록 NSDC — 검수앱과 같은 글`, l.NSDC_2612N.text.join() === `🚢 ${T_NSDC}` && l.NSDC_2612N.big, l.NSDC_2612N);
      ok(`콘 ${tag} 목록 DJCT — 검수앱과 같은 글`, l.DJCT_0231E.text.join() === `🚢 ${T_DJCT}` && l.DJCT_0231E.big, l.DJCT_0231E);
      //  5.82: 작업 시각 글이 검수앱 홈과 같은 모양(오늘 19:00)이 되었다 — 종전 «12-26 19:00».
      ok(`콘 ${tag} 목록 — 작업 시각 줄 바로 아래 · 시각은 그대로 · 옆에 표시`, /📅 작업 오늘 19:00/.test(l.DJCT_0231E.after) && l.DJCT_0231E.after.includes(MARK) && l.DJCT_0231E.mark.join() === MARK, l.DJCT_0231E);
      ok(`콘 ${tag} 목록 — 늦지 않은 배는 종전 글 · 표시 없음`, l.SWSR_2613N.text.join() === `🚢 ${T_SWSR}` && !l.SWSR_2613N.mark.length, l.SWSR_2613N);
      ok(`콘 ${tag} 목록 — 자료 없는 배는 아무것도 없다`, !l.PCSZ_2639E.text.length && !l.PCSZ_2639E.mark.length, l.PCSZ_2639E);
      ok(`콘 ${tag} 목록 — 넘침 없음`, !(await overflow(p)).length, await overflow(p));
      await shot(p, `cone-list-${tag}`);
      await pick(t, 'DJCT_0231E');
      eq(`콘 ${tag} 고른 배 [신호] 맨 위`, (await top(p)).join(' | '), `🚢 ${T_DJCT}`);
      const under = await p.evaluate(() => { const b = document.getElementById('cxLate').getBoundingClientRect(), s = document.getElementById('cx-sig').getBoundingClientRect(), hd = document.getElementById('cxHead').getBoundingClientRect(); return { b: [b.top, b.bottom], s: s.top, hd: hd.bottom }; });
      ok(`콘 ${tag} [신호] — 머리 아래에 있고 카드를 덮지 않는다`, under.b[0] >= under.hd - 1 && under.s >= under.b[1] - 1, under);
      await shot(p, `cone-sig-${tag}`);
      const sc = await p.evaluate(() => !!document.querySelector('#cx-sig [data-t]'));
      if (sc) { await p.click('#tCont'); await sleep(300); }
      await p.click('#cxNav [data-tab=cnt]'); await sleep(1500);
      await p.evaluate(() => window.scrollTo(0, 500)); await sleep(200);
      eq(`콘 ${tag} [콘 개수] 계산 결과를 내려 봐도 맨 위`, (await top(p)).join(' | '), `🚢 ${T_DJCT}`);
      ok(`콘 ${tag} [콘 개수] — 결과가 있다`, await p.evaluate(() => document.getElementById('resultArea').innerText.length > 20));
      await shot(p, `cone-cnt-${tag}`);
      await p.evaluate(() => window.scrollTo(0, 0)); await sleep(200);
      ok(`콘 ${tag} [콘 개수] — 첫 내용이 상자에 가리지 않는다`, await p.evaluate(() => document.getElementById('cx-cnt').firstElementChild.getBoundingClientRect().top >= document.getElementById('cxLate').getBoundingClientRect().bottom - 1));
      await shot(p, `cone-cnt-top-${tag}`);
      await p.click('#cxNav [data-tab=plan]'); await sleep(1000); await closePlan(p); await sleep(300);
      eq(`콘 ${tag} [플랜] 맨 위`, (await top(p)).join(' | '), `🚢 ${T_DJCT}`);
      ok(`콘 ${tag} 고른 배 — 넘침 없음`, !(await overflow(p)).length, await overflow(p));
      await p.click('#cxNav [data-tab=more]'); await sleep(200);
      ok(`콘 ${tag} [더보기] 에는 없다`, !(await top(p)).length);
      await p.click('#cxNav [data-tab=sig]');
      await pick(t, 'SWSR_2613N');
      eq(`콘 ${tag} 늦지 않은 배를 고르면 종전 글`, (await top(p)).join(' | '), `🚢 ${T_SWSR}`);
      await pick(t, 'PCSZ_2639E');
      ok(`콘 ${tag} 자료 없는 배를 고르면 상자 없음 · 자리도 없음`, !(await top(p)).length && await p.evaluate(() => document.getElementById('cx-sig').getBoundingClientRect().top < 72));
      ok(`콘 ${tag} — 오류 0 · prevPort 쓰기 0`, !t.errs.length && !t.S.writes.some((x) => /prevPort/.test(x)), t.errs.join(' | '));
      await t.ctx.close();
    }
    {
      const t = await open({ coreDelay: 3000 });
      await t.page.waitForSelector('.voy-item'); await waitNotes(t.page);
      const l = await listNotes(t.page);
      ok('콘 — 번들이 늦게 와도 누르지 않아도 줄이 나타난다', l.DJCT_0231E.text.join() === `🚢 ${T_DJCT}`, l.DJCT_0231E);
      const q = await t.page.evaluate(() => window.ConeMir.answerOne('DJCT 인천 출항 예정', { app: 'cone', voyage: { info: state.voyages.find((v) => v.vsl === 'DJCT')._info }, containers: [], cone: { rows: [], dischRows: [], stowRows: [] } }));
      eq('콘 미르 — 같은 글', String(q), `🚢 ${T_DJCT}`);
      //  켜 둔 채 시간이 간다
      await t.page.clock.fastForward('14:15:00'); await sleep(800);
      const after = (await listNotes(t.page)).DJCT_0231E.text.join();
      ok('콘 — 켜 둔 채 자정이 지나면 «어제» 로 바뀐다', after.includes('출항 예정이 어제 23:59였는데'), after);
      await t.ctx.close();
    }
    {
      const t = await open({ coreFail: 2 });
      await t.page.waitForSelector('.voy-item'); await sleep(1500);
      await t.page.clock.fastForward(20000); await sleep(1500); await t.page.clock.fastForward(20000); await sleep(1500);
      await waitNotes(t.page);
      const l = await listNotes(t.page);
      ok('콘 — 번들을 못 받으면 콘솔에 까닭을 남긴다', t.S.warns.some((w) => /늦는 배/.test(w)), t.S.warns.slice(0, 6));
      ok('콘 — 다시 받아 줄이 나타난다', t.S.coreHits >= 3 && l.DJCT_0231E.text.join() === `🚢 ${T_DJCT}`, { hits: t.S.coreHits, l: l.DJCT_0231E });
      await t.ctx.close();
    }
    {
      const t = await open({});
      const p = t.page;
      await p.waitForSelector('.voy-item'); await waitNotes(p);
      const hide = (h) => p.evaluate((x) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => x }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (x ? 'hidden' : 'visible') }); document.dispatchEvent(new Event('visibilitychange')); }, h);
      t.S.db.voyages.DJCT_0231E.info.prevPort = { ...DJCT.prevPort, atd: '2026-12-26 09:00', readAt: NOW };
      const listed = t.S.listHits;
      await hide(true); await p.clock.fastForward(60000); await hide(false); await sleep(800);
      let l = await listNotes(p);
      ok('콘 — 5분 안에 돌아오면 다시 받지 않는다(글 그대로)', l.DJCT_0231E.text.join() === `🚢 ${T_DJCT}`, l.DJCT_0231E);
      const before = t.S.infoHits;
      await hide(true); await p.clock.fastForward(6 * 60000); await hide(false); await sleep(1500);
      l = await listNotes(p);
      ok('콘 — 5분 넘어 돌아오면 새 자료(09:00 출항 → 16:00 · 작업 19:00)로 바뀌고 표시가 걷힌다', /인천 09:00 출항/.test(l.DJCT_0231E.text.join()) && !l.DJCT_0231E.mark.length, l.DJCT_0231E);
      ok('  … 배 info 를 배 수만큼 받고 목록 전체는 다시 받지 않는다', t.S.infoHits - before >= 4 && t.S.listHits === listed, [t.S.infoHits - before, t.S.listHits - listed]);
      await t.ctx.close();
    }
    console.log('■ ⑩ 콘앱 베이플랜 — 번호 단추 줄은 상자 바로 아래');
    for (const [w, h, mobile] of [[360, 740, true], [390, 844, true], [1280, 800, false]]) {
      const t = await open({ w, h, mobile });
      const p = t.page, tag = `${w}`;
      await p.waitForSelector('.voy-item'); await waitNotes(p);
      if (w === 1280) await shot(p, 'cone-list-1280');
      const bayView = async () => { await p.click('#cxNav [data-tab=plan]'); await sleep(900); await closePlan(p); await sleep(300); await p.click('#bayViewBtn'); await p.waitForSelector('#bvChips button'); await sleep(1500); };
      const down = async () => { await p.evaluate(() => { const c = document.getElementById('bvChips'); window.scrollTo(0, c.getBoundingClientRect().top + scrollY + 500); }); await sleep(300); };
      const pos = () => p.evaluate(() => { const bar = document.getElementById('cxLate'), c = document.getElementById('bvChips').getBoundingClientRect(); return { chips: c.top, chipsBottom: c.bottom, box: bar.getClientRects().length ? bar.getBoundingClientRect().bottom : 0, head: document.getElementById('cxHead').getBoundingClientRect().bottom, v: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cx-late')) || 0, h: bar.getClientRects().length ? bar.offsetHeight : 0 }; });
      await pick(t, 'DJCT_0231E');
      if (w === 1280) await shot(p, 'cone-sig-1280');
      await bayView(); await down();
      let q = await pos();
      ok(`콘 ${tag} 베이플랜 내려 봄 — 단추 줄이 상자 바로 아래`, q.box > q.head && Math.abs(q.chips - q.box) < 1.5, q);
      await shot(p, `cone-bay-${tag}`);
      await p.evaluate(() => { document.getElementById('cxLate').style.paddingBottom = '34px'; }); await sleep(300);
      q = await pos();
      ok(`콘 ${tag} 상자 높이가 바뀌면 단추 줄도 따라간다`, Math.abs(q.v - q.h) < 1 && Math.abs(q.chips - q.box) < 1.5, q);
      await p.evaluate(() => { document.getElementById('cxLate').style.paddingBottom = ''; }); await sleep(300);
      await p.evaluate(() => { document.querySelectorAll('#bvChips button')[1].click(); }); await sleep(1800);
      const bay = await p.evaluate(() => document.getElementById('bv-bay-1').getBoundingClientRect().top);
      q = await pos();
      ok(`콘 ${tag} 번호를 누르면 그 베이가 단추 줄 아래에 온다`, bay >= q.chipsBottom - 1, { bay, ...q });
      await p.evaluate(() => document.getElementById('bvTop').click()); await sleep(1800);
      const ra = await p.evaluate(() => document.getElementById('resultArea').getBoundingClientRect().top);
      q = await pos();
      ok(`콘 ${tag} [TOP] — 결과 첫머리가 상자에 가리지 않는다`, ra >= q.box - 1, { ra, ...q });
      await p.evaluate(() => document.getElementById('bvFsBtn').click()); await sleep(400);
      await p.clock.fastForward(31000); await sleep(300);
      const hidden = await pos();   // 전체 화면 동안 0 으로 재 놓은 상태
      await p.evaluate(() => document.querySelector('.bv-fsx').click()); await sleep(300);   // 닫기는 history.back 을 거친다
      q = await pos();
      ok(`콘 ${tag} 전체 화면을 닫은 직후 — 상자 높이를 바로 다시 잰다`, hidden.v === 0 && q.h > 0 && Math.abs(q.v - q.h) < 1, { hidden, ...q });
      await p.click('#cxNav [data-tab=sig]'); await pick(t, 'PCSZ_2639E'); await bayView(); await down();
      q = await pos();
      ok(`콘 ${tag} 상자가 없으면 종전과 같다(머리 바로 아래 64)`, q.box === 0 && q.v === 0 && Math.abs(q.chips - 64) < 1.5, q);
      ok(`콘 ${tag} 베이플랜 — 오류 0`, !t.errs.length, t.errs.join(' | '));
      await t.ctx.close();
    }

    console.log('■ ⑪ 콘앱 — 목록 받기 실패 · 미르 · 작업 시각');
    for (const [nm, delay] of [['번들이 있을 때', 0], ['번들이 실패 뒤에 올 때', 9000]]) {
      const t = await open({ coreDelay: delay });
      const p = t.page;
      await p.waitForSelector('.voy-item'); if (!delay) await waitNotes(p);
      await pick(t, 'DJCT_0231E');
      t.S.failList = true;
      const cnt = await p.evaluate(async () => { await loadVoyageList(); return state.voyages.length; });
      await p.waitForFunction(() => window.ConeMir && window.ConeMir.prevPortNotice, null, { timeout: 20000 }).catch(() => {}); await sleep(500);
      await p.evaluate(() => cxLatePaint());
      const got = await top(p);
      ok(`목록 실패(${nm}) — 고른 배의 상자가 남고 빌린 시간도 그대로`, cnt === 0 && got.join() === `🚢 ${T_DJCT}`, { cnt, got });
      await t.ctx.close();
    }
    {
      const t = await open({});
      const p = t.page;
      await p.waitForSelector('.voy-item'); await waitNotes(p);
      await pick(t, 'DJCT_0231E');
      t.S.failList = true;
      await p.evaluate(async () => { await loadVoyageList(); });
      t.S.db.voyages.DJCT_0231E.info.prevPort = { ...DJCT.prevPort, atd: '2026-12-26 09:00', readAt: NOW };
      await p.clock.fastForward(61000); await sleep(1500);
      const got = await top(p);
      ok('목록 실패 동안에도 30초 읽기의 새 info 를 본다', /인천 09:00 출항/.test(got.join()), got);
      t.S.failList = false; delete t.S.db.voyages.DJCT_0231E;
      await p.evaluate(async () => { await loadVoyageList(); cxLatePaint(); }); await sleep(500);
      const gone = await p.evaluate(() => ({ n: state.voyages.length, key: state.voyageKey }));
      ok('목록에서 지워진 배의 상자는 남지 않는다', gone.n > 0 && !(await top(p)).length, { ...gone, top: await top(p) });
      await t.ctx.close();
    }
    {
      const t = await open({});
      const p = t.page;
      await p.waitForSelector('.voy-item'); await waitNotes(p);
      const a = String(await p.evaluate(() => mirAsk('인천에서 언제 떠나', {})));
      ok('배를 안 고르고 미르 «인천에서 언제 떠나» — 목록의 상자와 같은 글', [T_DJCT, T_NSDC, T_SWSR].every((x) => a.includes(x)), a);
      await pick(t, 'DJCT_0231E');
      t.S.db.voyages.DJCT_0231E.info.planDate = '2026-12-27 19:00 ~ 2026-12-28 06:00';
      await p.clock.fastForward(61000); await sleep(1500);
      const got = await p.evaluate(() => { const v = state.voyages.find((x) => x.key === 'DJCT_0231E'); return [v.planDate, v._info.planDate]; });
      ok('30초 읽기 뒤 — 목록의 작업 시각과 판정이 같은 자료', got[0] === got[1] && /^2026-12-27 19:00/.test(got[0]), got);
      await t.ctx.close();
    }
  } finally { await browser.close(); }
}

//  ── ⑨ body 범위(일반 검수원이 고른 배 하나만 받음) 새로고침 — 다른 배의 info/prevPort 만 읽어 같은 글을 낸다
//  가짜 REST — 키 목록(shallow)과 항차별 info/prevPort 만 준다. 그 밖의 주소는 기록만 하고 404.
function fakeRest(log, fail = () => false) {
  const all = FLEET();
  return async (url, opt) => {
    const u = String(url); log.push({ u, method: (opt && opt.method) || 'GET', signal: !!(opt && opt.signal) });
    const res = (v, status = 200) => ({ ok: status < 300, status, json: async () => v });
    if (fail(u)) return res(null, 500);
    if (/\/voyages\.json\?shallow=true/.test(u)) return res(Object.fromEntries(Object.keys(all).map((k) => [k, true])));
    const m = u.match(/\/voyages\/([^/]+)\/info\/prevPort\.json/);
    return m ? res((all[decodeURIComponent(m[1])] || { info: {} }).info.prevPort || null) : res(null, 404);
  };
}
async function body() {
  console.log('■ ⑨ body 범위 새로고침');
  if (!fs.existsSync(path.join(ROOT, 'src/prevPortFleet.js'))) { ok('src/prevPortFleet.js 가 있다', false); return; }
  const out = path.join(TMP, 'body.cjs');
  bundle([`export * from "${ROOT}/src/prevPort.js";`, `export * from "${ROOT}/src/prevPortFleet.js";`].join('\n'), out, '--platform=node --format=cjs');
  //  새로 연 앱 — 묶음을 매번 새로 읽어 적어 둔 전체 항차가 비어 있게 한다
  const fresh = () => { delete require.cache[require.resolve(out)]; return require(out); };
  const realFetch = global.fetch, realWarn = console.warn;
  const warns = []; console.warn = (...a) => warns.push(a.map((x) => String((x && x.message) || x)).join(' '));
  try {
    const timers = []; let t = NOW;
    const env = { now: () => t, later: (f, ms) => { const x = { f, ms }; timers.push(x); return x; }, cancel: (x) => { const i = timers.indexOf(x); if (i >= 0) timers.splice(i, 1); } };
    let M = fresh(), log = [], came = 0; global.fetch = fakeRest(log);
    const me = voy(DJCT), only = { DJCT_0231E: me };
    M.notePrevPortFleet(only);
    eq('읽기 전 — 다른 배가 없어 시각을 모른다', M.prevPortLine(me, NOW), 'DJCT 0231E 인천 출항 예정이 오늘 23:59라 작업 예정보다 늦습니다.');
    ok('읽어야 하는 배', M.needsPrevPortFleet(me) === true);
    let stop = M.watchPrevPortFleet('DJCT_0231E', () => { came += 1; }, env); await sleep(50);
    eq('읽은 뒤 — 콘앱과 같은 글(항차 화면)', M.prevPortLine(me, NOW), T_DJCT);
    eq('  … 미르 글도 같다', M.prevPortAnswer('인천에서 언제 출항해', me, only, NOW), `🚢 ${T_DJCT}`);
    ok('도착하면 화면에 알린다(한 번)', came === 1, came);
    const urls = log.map((x) => x.u.replace(/^https:\/\/[^/]+/, ''));
    ok('키 목록 1번 + 다른 항차의 info/prevPort 만(내 배·본문은 안 읽는다)', urls.length === 4 && urls[0] === '/voyages.json?shallow=true' && urls.slice(1).every((u) => /^\/voyages\/(NSDC_2612N|SWSR_2613N|PCSZ_2639E)\/info\/prevPort\.json$/.test(u)), urls);
    ok('읽기만 하고(GET) 모두 시간 제한이 있다', log.every((x) => x.method === 'GET' && x.signal), log);
    ok('다음 읽기는 30분 뒤로만 잡힌다', timers.length === 1 && timers[0].ms === 30 * 60000, timers.map((x) => x.ms));
    stop(); ok('그치면 잡아 둔 것도 걷는다', timers.length === 0, timers.length);
    log.length = 0; t += 10 * 60000; stop = M.watchPrevPortFleet('DJCT_0231E', () => {}, env); await sleep(30);
    ok('같은 배를 30분 안에 다시 — 읽기 0, 남은 20분 뒤로 잡는다', log.length === 0 && timers.length === 1 && timers[0].ms === 20 * 60000, [log.length, timers.map((x) => x.ms)]);
    stop(); log.length = 0; stop = M.watchPrevPortFleet('PCSZ_2639E', () => {}, env); await sleep(30);
    ok('배가 바뀌면 다시 읽는다', log.length === 4, log.length); stop();

    console.log('  · 읽지 않는 때');
    for (const [nm, v] of [['sailMin 이 있다', voy(NSDC)], ['prevPort 가 없다', voy(SWSR, null)], ['앞 항구 코드가 없다', djct({ port: '' })], ['배가 없다', undefined]]) ok(`${nm} — 읽기 0`, M.needsPrevPortFleet(v) === false);

    console.log('  · 읽기 실패 뒤 다시');
    for (const [nm, fail] of [['키 목록 실패', (u) => /shallow/.test(u)], ['한 배만 실패', (u) => /NSDC_2612N/.test(u)]]) {
      M = fresh(); timers.length = 0; warns.length = 0; log = []; came = 0; let broken = true;
      global.fetch = fakeRest(log, (u) => broken && fail(u));
      stop = M.watchPrevPortFleet('DJCT_0231E', () => { came += 1; }, env); await sleep(50);
      ok(`${nm} — 콘솔에 까닭(HTTP 500)`, warns.some((w) => /HTTP 500/.test(w)), warns);
      ok(`${nm} — 15초 뒤 다시 잡는다`, timers.length === 1 && timers[0].ms === 15000, timers.map((x) => x.ms));
      timers.shift().f(); await sleep(50);
      ok(`${nm} — 또 실패하면 30초 뒤`, timers.length === 1 && timers[0].ms === 30000, timers.map((x) => x.ms));
      broken = false; timers.shift().f(); await sleep(50);
      eq(`${nm} — 되면 같은 글`, M.prevPortLine(me, NOW), T_DJCT);
      ok(`${nm} — 되면 화면에 알리고 30분 뒤로`, came >= 1 && timers.length === 1 && timers[0].ms === 30 * 60000, [came, timers.map((x) => x.ms)]);
      stop();
    }
  } finally { global.fetch = realFetch; console.warn = realWarn; }
}

(async () => {
  if (!fs.existsSync(path.join(ROOT, 'src/prevPort.js'))) { ok('src/prevPort.js 가 있다', false); process.exit(1); }
  const coreCjs = path.join(TMP, 'core.cjs');
  bundle([`export * from "${ROOT}/src/prevPort.js";`, `export { answerOne, mirTone } from "${ROOT}/src/mir.js";`].join('\n'), coreCjs, '--platform=node --format=cjs');
  global.window = { addEventListener() {}, removeEventListener() {} };
  const M = require(coreCjs);
  if (!M.prevPortNotice || !M.notePrevPortFleet) { ok('prevPortNotice·notePrevPortFleet 가 있다', false); console.log(`\n✘ 늦는 배 연막검사 — ${n - bad}/${n}`); process.exit(1); }
  unit(M);
  await body();
  await tally();
  await cone();
  console.log(`\n${bad ? '✘' : '✔'} 늦는 배 연막검사 — ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✘ 늦는 배 연막검사가 죽었다 —', e && e.stack || e); process.exit(1); });
