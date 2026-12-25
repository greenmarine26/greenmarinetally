// 5.49-03 «언제 끝나» 트윈 쌍은 남은 대수 안에서만 — 연막검사
//  검수사 2026-12-10 14:19 «미르의 섣부른 판단실수 지금 미르에게 작업중인 선박 몇시에 끝나 하고 물어보세요» — 5.49 미르가 PCSZ 2638W 남은 173대에 «트윈 388쌍을 빼면 1무브 · 약 1분 · 2시 20분» 이라고 답했다.
//  14:27 «선석배정목록의 총개수에서 완료한 갯수를 빼야 맞습니다» — 남은 대수 = 선석배정 − 터미널 완료.
//  실자료 고정본 fixtures/etamoves54903_pcsz.json(2026-12-10 14:22 GET PCSZ 2637E — 터미널 선적 잔여 172/243 · 앱 선적 리스트 889 중 완료 72 · 야드). 실 Firebase 에 쓰지 않는다.
{ const RD = Date, T0 = RD.parse('2026-12-10T14:22:00+09:00'), OFF = T0 - RD.now();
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
const F = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/etamoves54903_pcsz.json'), 'utf8'));
let bad = 0; const check = (n, c, d = '') => { if (c) console.log(`  ✔ ${n}`); else { bad++; console.log(`  ✘ ${n}${d ? ' — ' + d : ''}`); } };
const V = F.voyage; const info = V.info;
info.termStat.at = Date.now() - 60000;
for (const p of Object.keys(F.yard || {})) F.yard[p].at = Date.now() - 60000;
const CS = [...M.toMirContainers(Object.values(V.discharge.ediContainers), 'discharge'), ...M.toMirContainers(Object.values(V.loading.ediContainers), 'loading')];
//  남은 대수 = 선석배정목록 총 개수 − 터미널 완료(검수사 14:27). 선석배정 선적 889 · 본선현황 선적 작업량 243(야드 준비분) · 완료 71.
const T = M.workTotalsOf(info, null, Date.now());   // 5.77-01: 전체·남은 대수 한 벌
check('workTotalsOf — 선적 전체 = 선석배정 889(본선현황 243 아님)', T && T.byMode.loading.total === 889 && T.byMode.loading.done === 71, JSON.stringify(T && T.byMode));
check('남은 대수 818(889 − 71) · 양하 0', T && T.rest === 818, T && T.rest);
const X = M.etaExtrasOf(V, 'PCSZ_2637E', CS, T, info, F.yard);
const e = X.etaMoves || {};
console.log('  · ' + JSON.stringify(e));
check('남은 무브 = 818 − 트윈 쌍(300쌍 넘게) — 400무브대', e.twinPairs > 300 && e.remainMoves >= 400 && e.remainMoves <= 520, JSON.stringify(e));
check('트윈 쌍은 남은 대수의 절반을 넘지 않는다(안전 한도)', M.etaExtrasOf(V, 'PCSZ_2637E', CS, { total: 680, done: 507 }, info, F.yard).etaMoves.twinPairs <= 86);
const ctx = { app: 'tally', smallTalkLast: true, execDevice: true, modeChoice: 'both', countFallback: true, inspector: '연막', isChief: true, portMisData: {}, pilotForecast: {}, shipSpeed: {},
  voyages: { PCSZ_2637E: V }, flat: CS, voyageKey: 'PCSZ_2637E', voyage: V, info, mode: 'loading', containers: CS, compMap: {}, vsl: info.vsl, pier: info.pier, yard: F.yard, _trace: {} };
const a = String(M.answerOneRaw('작업중인 선박 몇시에 끝나', ctx) || '');
console.log('  · ' + a.split('\n').slice(0, 4).join(' / ').slice(0, 400));
check('«몇시에 끝나» — 818대 남음', /818대 남았어요/.test(a), a.slice(0, 300));
check('«몇시에 끝나» — «약 1분»·«1무브» 아님 · 무브 줄', !/약 1분|빼면 1무브/.test(a) && /무브: 트윈 \d+쌍을 빼면 \d+무브/.test(a), a.slice(0, 500));

//  14:32 «지금은 3갱인데 야간도 3갱인가요? 2갱인가요? 또는 계속3갱인가요? 하고 되물어야» · 14:34 «주간에 끝낼수 있는 갯수인데 야간갱을 물어보면 안됩니다. 상황판단을 하고 되물어야»
console.log('[근무별 갱 수]');
check('본선현황 잔여가 걸린 호기 = 3(102·103·104)', M.termGangsOf(info) === 3, M.termGangsOf(info));
M._gangPlanReset();
check('되물음 말이 아니면 갱 답이 아니다', M.parseGangPlan('몇 시에 끝나') === null && JSON.stringify(M.parseGangPlan('야간 2갱').plan) === '{"night":2}' && JSON.stringify(M.parseGangPlan('계속 3갱').plan) === '{"day":3,"night":3}' && M.parseGangPlan('PCSZ 야간 2갱').ship === 'PCSZ');
const t1425 = Date.parse('2026-12-10T14:25:00+09:00');
const S1 = M.shiftEtaOf(t1425, 431, 30, 'PCTC', 3, null);
check('431무브 · 주간 3갱 — 17:30 까지 못 끝냄 → 야간 갱 수를 묻는다', S1.ask === 'night' && S1.curKind === 'day', JSON.stringify(S1));
const S2 = M.shiftEtaOf(t1425, 200, 30, 'PCTC', 3, null);
check('200무브 · 주간 3갱 — 주간에 끝남 → 묻지 않는다(14:34)', !S2.ask && S2.eta && S2.eta.getHours() < 18, JSON.stringify(S2));
const S3 = M.shiftEtaOf(t1425, 431, 30, 'PCTC', 3, { night: 2 });
const hm = (d) => `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
check('야간 2갱이라 하면 — 주간 3갱·야간 2갱으로 21시 반 무렵', S3.eta && S3.eta.getHours() === 21 && S3.used.day === 3 && S3.used.night === 2, S3.eta && hm(S3.eta));
const S4 = M.shiftEtaOf(Date.parse('2026-12-10T20:00:00+09:00'), 600, 30, 'PCTC', 2, null);   // 야간 2갱 540무브(20~24시·01~03:30·04~06:30) 넘음
check('야간에 묻고 아침으로 넘어가면 주간 갱 수를 묻는다', S4.ask === 'day', JSON.stringify(S4));
const a1 = String(M.answerOneRaw('작업중인 선박 몇시에 끝나', { ...ctx, _trace: {} }) || '');
console.log('  · ' + a1.split('\n')[0]);
check('«몇시에 끝나» — «지금은 3갱인데 야간도 3갱인가요? 2갱인가요? 또는 계속 3갱인가요?» 로 되묻는다', /지금은 3갱인데 야간도 3갱인가요\? 2갱인가요\? 또는 계속 3갱인가요\?/.test(a1) && !/예상 완료/.test(a1), a1.slice(0, 300));
const a2 = String(M.answerOneRaw('야간 2갱', { ...ctx, _trace: {} }) || '');
console.log('  · ' + a2.split('\n').slice(0, 3).join(' / ').slice(0, 300));
check('«야간 2갱» — 그 갱 수로 끝나는 시각을 센다(주간 3갱 → 야간 2갱)', /예상 완료/.test(a2) && /주간 3갱 → 야간 2갱/.test(a2), a2.slice(0, 400));
const a3 = String(M.answerOneRaw('몇시에 끝나', { ...ctx, _trace: {} }) || '');
check('한 번 답한 뒤에는 다시 묻지 않는다', /예상 완료/.test(a3) && !/갱인가요/.test(a3), a3.slice(0, 200));
M._gangPlanReset();
console.log(bad ? `\n✗ ${bad}건 실패` : '\n✓ 모두 통과');
process.exit(bad ? 1 : 0);
