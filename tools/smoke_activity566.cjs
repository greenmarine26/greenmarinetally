// 5.66 연막검사 — ① «한 일» 기록(activityLog.logWork — 10분 한 줄·대수·저장 실패·느림·자정·재전송) ② 실제 쓰기 함수가 저장된 뒤에만 남기는가 ③ 관리앱 목록(ownerBoard.inputBoard — 5.65 이력과 한 줄) ④ 출력 단추 ⑤ 수석 상황판 호기 이름(미르 등록)·카드 맨 밑 줄.
//   고정본은 실물(OBWH 2825E 2026-12-23 — 호기 등록·보고·이력 꼴 그대로 · 컨번호는 지어낸 것). 실 Firebase 로 나가는 통로는 없다(메모리 DB).
//   실행 — node tools/smoke_activity566.cjs [repoRoot]
'use strict';
const { verGe, curVer } = require('./verGe.cjs');   // 판 번호 견주기 한 벌
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.resolve(process.argv[2] || process.cwd());
let n = 0, bad = 0;
const ok = (m, c, d) => { n++; console.log(`  ${c ? '✔' : '✘'} ${m}${c || d === undefined ? '' : ' — ' + (typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 900)}`); if (!c) bad++; };
const T = (s) => new Date(s.replace(' ', 'T') + '+09:00').getTime();
const tick = () => new Promise((r) => setTimeout(r, 15));
const cn = (i) => `TSTU${String(9000000 + i)}`, SECRET = 'KR777';
const V = 'OBWH_2825E';

//  브라우저 흉내 — 기기 보관함·로그인 이름·창
const store = {};
const LS = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { if (global.__lsFull) throw new Error('QuotaExceeded 흉내'); store[k] = String(v); }, removeItem: (k) => { delete store[k]; }, clear: () => {} };
const opened = [], alerts = [];
let popup = true;
const mkWin = () => { const el = () => ({ style: {}, appendChild() {}, removeChild() {}, click() {}, addEventListener() {}, insertAdjacentHTML() {}, set textContent(v) {}, setAttribute() {}, querySelector: () => null, querySelectorAll: () => [] }); return { document: { open() {}, write() {}, close() {}, createElement: el, head: el(), body: el(), getElementById: () => null, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] }, focus() {}, alert() {} }; };
global.window = { addEventListener(k, f) { if (k === 'online') global.__online = f; }, removeEventListener() {}, dispatchEvent: () => true, localStorage: LS, sessionStorage: LS, location: { hash: '' }, open: () => { if (!popup) return null; const w = mkWin(); opened.push(w); return w; } };
global.localStorage = LS; global.sessionStorage = LS; global.alert = (m) => alerts.push(m);
global.document = { addEventListener() {}, querySelector: () => null, createElement: () => ({ style: {}, click() {} }), documentElement: { style: {}, setAttribute() {} }, body: { style: {}, appendChild() {}, removeChild() {} } };
global.CustomEvent = global.CustomEvent || class { constructor(t, o) { this.type = t; this.detail = o && o.detail; } };

(async () => {
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'act566_'));
  process.on('exit', () => fs.rmSync(TMP, { recursive: true, force: true }));
  const esb = require(path.join(ROOT, 'node_modules/esbuild'));
  const S = path.join(ROOT, 'tools/stub_fbdb_mem.js');
  //  활동 기록 쓰기만 골라 막거나 늦추는 겹
  const HOOK = path.join(TMP, 'fb.js');
  fs.writeFileSync(HOOK, `import * as M from ${JSON.stringify(S)}; export * from ${JSON.stringify(S)};
export const set = (r, v) => { const act = /^activity_log/.test(String(r.path)); if (act) { global.__actWrites = (global.__actWrites || 0) + 1; if (global.__actFail) return Promise.reject(new Error('PERMISSION_DENIED 흉내')); if (global.__actHang) return new Promise(() => {}); } return M.set(r, v); };
export const update = (r, v) => (global.__workFail ? Promise.reject(new Error('저장 실패 흉내')) : M.update(r, v));`);
  await esb.build({ stdin: { contents: 'export * as A from "./src/activityLog.js"; export * as F from "./src/firebase.js"; export * as B from "./src/ownerBoard.js"; export * as U from "./src/utils.js"; export * as I from "./src/inspectionList.js"; export * as W from "./src/workingReport.js"; export { APP_VERSION, APP_NOTE } from "./src/utils.js";', resolveDir: ROOT, loader: 'js' },
    bundle: true, platform: 'node', format: 'cjs', outfile: path.join(TMP, 'm.cjs'), logLevel: 'error', loader: { '.js': 'jsx', '.png': 'dataurl', '.json': 'json', '.webp': 'dataurl' }, jsx: 'automatic', define: { 'import.meta.env': '{}' },
    alias: { 'firebase/app': HOOK, 'firebase/database': HOOK, 'firebase/storage': HOOK } });
  const { A, F, B, U, I, W } = require(path.join(TMP, 'm.cjs'));
  const realNow = Date.now; let clock = T('2026-12-23 11:00:00');
  Date.now = () => clock;
  const at = (s) => { clock = T(s); };
  const cw = console.warn; console.warn = () => {};
  const rows = () => Object.entries((global.__memdb || {}).activity_log || {}).flatMap(([day, o]) => Object.entries(o).map(([id, v]) => ({ id, day, ...v })));
  const works = () => rows().filter((r) => r.type === 'work');
  const reset = () => { global.__memdb = {}; global.__actWrites = 0; for (const k of Object.keys(store)) delete store[k]; };
  const box = () => Object.keys(JSON.parse(store.gm_work_outbox || '{}')).length;
  const days = () => B.ownerDayKeys(7, clock).slice().reverse();
  const list = (voy = {}, r = rows(), skip = []) => B.inputBoard(voy, { days: days(), skip, rows: r }).map((x) => `${x.who} ${B.fmtHM(x.at)} ${x.text}`);

  console.log('[1] 기록 — logWork');
  reset(); A.logWork('완료', { voyageKey: V, mode: 'discharge', cn: cn(1) }); await tick();
  ok('로그인하지 않았으면 남기지 않는다', works().length === 0);
  A.setActivityUser('송제욱');
  for (let i = 0; i < 250; i++) { clock += 20000; A.logWork('완료', { voyageKey: V, mode: 'discharge', cn: cn(i) }); }
  await tick();
  ok('완료 250대를 이어 하면 저장도 한 줄 · 250대', works().length === 1 && works()[0].n === 250 && list().join() === '송제욱 11:00 OBWH 양하 완료 250대', [works().length, list()]);
  ok('컨번호·실번호는 저장하지 않는다', !/TSTU|KR777/.test(JSON.stringify(global.__memdb) + JSON.stringify(store)));
  ok('보낸 줄은 기기 보관함에서 지워진다', box() === 0);
  reset(); at('2026-12-23 23:55:00');
  A.logWork('완료', { voyageKey: V, mode: 'loading', cn: cn(1) }); A.logWork('완료', { voyageKey: V, mode: 'loading', cn: cn(1) });
  at('2026-12-24 00:04:00'); A.logWork('완료', { voyageKey: V, mode: 'loading', cn: cn(2) }); await tick();
  ok('같은 컨 두 번은 한 대 · 자정을 넘겨 이어 하면 처음 날에 한 줄', works().length === 1 && works()[0].day === '261223' && works()[0].n === 2, works());
  at('2026-12-24 00:14:01'); A.logWork('완료', { voyageKey: V, mode: 'loading', cn: cn(3) }); await tick();
  ok('10분을 넘기면 새 줄', works().length === 2 && works()[1].day === '261224');
  A.logWork('완료', { voyageKey: V, mode: 'discharge', cn: cn(3) }); A.logWork('완료 취소', { voyageKey: V, mode: 'loading', cn: cn(3) }); A.logWork('완료', { voyageKey: 'DXQD_2649W', mode: 'loading', cn: cn(3) }); await tick();
  ok('배·모드·한 일이 다르면 다른 줄', works().length === 5);
  reset(); at('2026-12-24 09:00:00');
  A.logView({ route: 'voyage', voyageKey: V, mode: 'loading', tab: 'list' }); A.logOutput('검수 리스트'); await tick();
  ok('배를 안 주면 지금 연 배로 — «OBWH 선적 검수 리스트 출력» · 대수 없음', list().join() === '송제욱 09:00 OBWH 선적 검수 리스트 출력' && works()[0].out === true, list());
  A.logView({ route: 'home' }); A.logWork('맛집 등록', { voyageKey: '' }); await tick();
  ok('배 없는 일은 배 이름 없이', list().includes('송제욱 09:00 맛집 등록'), list());

  console.log('[2] 저장 실패·멈춤·다시 보내기');
  reset(); at('2026-12-24 10:00:00'); global.__actFail = true;
  let threw = false; try { A.logWork('보류', { voyageKey: V, mode: 'discharge', cn: cn(1) }); } catch (e) { threw = true; } await tick();
  ok('기록이 거절돼도 던지지 않고 보관함에 남는다', !threw && works().length === 0 && box() === 1);
  global.__actFail = false; at('2026-12-24 10:01:30'); A.logWork('보류', { voyageKey: V, mode: 'discharge', cn: cn(2) }); await tick();
  ok('다음 기록이 앞의 것까지 담아 같은 줄에 간다', works().length === 1 && works()[0].n === 2 && box() === 0, works());
  global.__actFail = true; at('2026-12-24 11:00:00'); A.logWork('보류', { voyageKey: V, mode: 'discharge', cn: cn(3) }); await tick();
  global.__actFail = false; at('2026-12-24 13:00:00'); A.setActivityUser('송제욱'); await tick();
  ok('앱을 다시 열어(로그인) 못 보낸 줄을 다시 보낸다 — 시각은 한 때 그대로', works().length === 2 && works().some((r) => r.at === T('2026-12-24 11:00:00')) && box() === 0, works());
  const before = JSON.stringify(rows()); const keep = works()[0]; await F.fbSetActivityRow(keep.day, keep.id, (({ id, day, ...r }) => r)(keep));
  ok('같은 줄을 두 번 보내도 한 줄·같은 대수', JSON.stringify(rows()) === before);
  global.__actHang = true; at('2026-12-24 14:00:00'); const t0 = realNow(); await F.fbSetEmptySeal(V, 'loading', cn(9), { eseal: SECRET }, '송제욱', 'attach'); 
  ok('기록이 멈춰 있어도 본 저장은 바로 끝난다', realNow() - t0 < 500 && global.__memdb.voyages[V].loading.records[cn(9)].eseal === SECRET);
  global.__actHang = false; at('2026-12-24 14:05:00'); if (global.__online) global.__online(); await tick();
  global.__lsFull = true; threw = false; at('2026-12-24 15:00:00'); try { A.logWork('자리 고침', { voyageKey: V, mode: 'loading', cn: cn(1) }); } catch (e) { threw = true; } await tick(); global.__lsFull = false;
  reset(); global.__lsFull = true; global.__actFail = true; at('2026-12-24 15:20:00'); A.logWork('보류', { voyageKey: V, mode: 'discharge', cn: cn(1) }); await tick(); global.__actFail = false; at('2026-12-24 15:25:00'); A.logWork('자리 고침', { voyageKey: V, mode: 'loading', cn: cn(1) }); await tick();
  ok('기기 보관함이 가득 차고 저장도 거절됐으면 메모리에서 다시 보낸다', works().map((r) => r.what).sort().join() === '보류,자리 고침', works()); global.__lsFull = false; at('2026-12-24 15:40:00');
  A.logWork('자리 고침', { voyageKey: V, mode: 'loading', cn: cn(1) }); await tick();
  ok('기기 보관함을 못 써도 기록은 간다', !threw && works().some((r) => r.what === '자리 고침'));

  console.log('[3] 실제 쓰기 함수 — 저장된 뒤에만');
  reset(); at('2026-12-24 16:00:00');
  await F.fbCompleteContainer(V, 'discharge', cn(1), '송제욱', 'normal', '', '1호기'); await F.fbCompleteContainersAtomic(V, 'discharge', [cn(2), cn(3)], '송제욱', '1호기');
  await F.fbCompleteContainer(V, 'discharge', cn(1), '송제욱', 'normal', '', '1호기'); await tick();
  ok('완료 한 대 + 트윈 = «완료 3대» · 이미 완료한 컨은 안 센다', list().join() === '송제욱 16:00 OBWH 양하 완료 3대', list());
  await F.fbCancelComplete(V, 'discharge', cn(1), { reason: 'notLoaded' }); await tick();
  ok('완료 취소', list().includes('송제욱 16:00 OBWH 양하 완료 취소'), list());
  reset(); global.__workFail = true; let e1 = null;
  try { await F.fbHoldContainers(V, 'discharge', [cn(1)], '사유', '송제욱'); } catch (e) { e1 = e; } global.__workFail = false; await tick();
  ok('본 저장이 실패하면 «한 일» 도 없다', !!e1 && works().length === 0);
  await F.fbAddWorkReport(V, { type: 'work_status', action: 'discharge_start', mode: 'discharge', equip: '3호기' });
  await F.fbAddWorkReport(V, { type: 'hatch', action: 'open', mode: 'discharge', auto: true, equip: '3호기' });
  await F.fbAddWorkReport(V, { type: 'damage', cn: cn(1), equip: '3호기' }); await tick();
  ok('작업 보고는 종류 이름까지 · 앱이 스스로 적은 자동 보고는 세지 않는다', list().sort().join('/') === '송제욱 16:00 OBWH 데미지 보고/송제욱 16:00 OBWH 양하 시작 보고', list());
  reset(); await F.fbReassignContainerPosition(V, 'discharge', cn(1), '14', '03', '82', '송제욱', {}); await F.fbReassignContainerPosition(V, 'discharge', cn(1), '', '', '', '송제욱', {}); await tick();
  ok('자리 바꿈 — 잠깐 비우는 것은 안 센다', list().join() === '송제욱 16:00 OBWH 양하 자리 바꿈', list());

  //  한 번 누르면 한 줄 — 완료에 딸린 자리는 조용히 · 완료가 안 되면 옮긴 자리를 남긴다
  reset(); at('2026-12-24 16:20:00'); const Q = { quiet: true };
  await A.moveThenDone({ voyageKey: V, mode: 'loading', cns: [cn(1), cn(2)] }, async () => { await F.fbReassignContainerPosition(V, 'loading', cn(1), '14', '03', '82', '송제욱', Q); await F.fbReassignContainerPosition(V, 'loading', cn(2), '14', '05', '82', '송제욱', Q); await F.fbCompleteContainersAtomic(V, 'loading', [cn(1), cn(2)], '송제욱'); });
  await F.fbCompleteContainer(V, 'discharge', cn(3), '송제욱'); await F.fbSetActualPosition(V, 'discharge', cn(3), '14', '03', '82', '송제욱', Q); await tick();
  ok('자리 옮기고 완료 · 완료 뒤 자동 자리 — «완료» 한 줄씩', list().sort().join('/') === '송제욱 16:20 OBWH 선적 완료 2대/송제욱 16:20 OBWH 양하 완료', list());
  reset(); await A.moveThenDone({ voyageKey: V, mode: 'loading', cns: [cn(4)] }, async () => false); try { await A.moveThenDone({ voyageKey: V, mode: 'loading', cns: [cn(5)] }, async () => { throw new Error('완료 실패 흉내'); }); } catch (e) { /* 그대로 던진다 */ } await tick();
  ok('완료까지 못 갔으면(취소·실패) 옮긴 자리를 남긴다', list().join() === '송제욱 16:20 OBWH 선적 자리 바꿈 2대', list());
  //  함수별 표 — 부르면 꼭 그 한 줄(이름·모드·대수)만 남는다
  const P1 = ['14', '03', '82'];
  const TABLE = [
    ['엠티실 입력', () => F.fbSetEmptySeal(V, 'loading', cn(1), { eseal: 'E1' }, '송제욱', 'attach'), 'OBWH 엠티실 입력'],
    ['엠티실 지움', () => F.fbSetEmptySeal(V, 'loading', cn(1), { eseal: '' }, '송제욱', 'attach'), 'OBWH 엠티실 지움', { loading: { records: { [cn(1)]: { eseal: 'E1' } } } }],
    ['추가컨 넣기', () => F.fbAddExtraContainer(V, 'discharge', cn(1), '송제욱', {}, '1호기'), 'OBWH 양하 추가컨 넣기'],
    ['추가컨 빼기', () => F.fbRemoveExtraContainer(V, 'discharge', cn(1)), 'OBWH 양하 추가컨 빼기'],
    ['빈 칸 넣기 = 선적 완료', () => F.fbPlaceAndCompleteLoading(V, cn(1), ...P1, '송제욱', '1호기'), 'OBWH 선적 완료'],
    ['자리만 고침', () => F.fbSetActualPosition(V, 'loading', cn(1), ...P1, '송제욱'), 'OBWH 선적 자리 고침'],
    ['창고', () => F.fbBatchMoveToStorage(V, 'loading', [cn(1), cn(2)], '송제욱'), 'OBWH 선적 창고로 옮김 2대'],
    ['보류', () => F.fbHoldContainers(V, 'discharge', [cn(1), cn(2)], '사유', '송제욱'), 'OBWH 양하 보류 2대'],
    ['온도', () => F.fbUpdateRecordField(V, 'discharge', cn(1), 'tmp', '-18', '송제욱'), 'OBWH 양하 온도 고침'],
    ['누락 완료', () => F.fbCompleteContainer(V, 'discharge', cn(1), '송제욱', 'missing', '선박에 없음'), 'OBWH 양하 누락 완료'],
    ['맞바꿈', () => F.fbAddSwapFix(V, cn(1), cn(2), '송제욱'), 'OBWH 맞바꿈 2대'],
    ['호기 등록', () => F.fbSetVoyageCraneCrew(V, '12-24 주간', [{ no: 1, name: '이종현' }]), 'OBWH 호기 등록'],
    ['데미지 예약 승격(자동)', () => F.fbPromotePendingDamage(V, cn(1), [{ ts: 1, cn: cn(1), type: 'damage', status: 'waiting', data: 'x' }]), ''],
    ['터미널 반영', () => F.fbApplyTermWork(V, 'discharge'), 'OBWH 양하 터미널 실적 반영', { discharge: { termWork: { [cn(1)]: { at: clock, equip: 'GC101' } } } }],
  ];
  for (const [name, fn, want1, seed] of TABLE) {
    reset(); at('2026-12-24 16:40:00'); if (seed) global.__memdb = { voyages: { [V]: JSON.parse(JSON.stringify(seed)) } };
    let err = ''; try { await fn(); } catch (e) { err = e.message; } await tick();
    ok(`${name} → «${want1 || '남지 않음'}»`, !err && list().join('/') === (want1 ? `송제욱 16:40 ${want1}` : ''), [err, list()]);
    A.setActivityUser('송제욱');
  }

  console.log('[4] 관리앱 목록 — 5.65 이력과 한 줄');
  reset(); at('2026-12-24 17:00:00');
  for (let i = 0; i < 3; i++) { clock += 10000; await F.fbSetXraySeal(V, cn(i), SECRET + i, '', '송제욱'); await F.fbUpdateRecordSeal(V, 'discharge', cn(i), SECRET, '송제욱'); }
  await F.fbSetXraySeal(V, cn(0), '', '', '송제욱'); await tick();
  const voy = { [V]: { info: { vsl: 'OBWH' }, ...JSON.parse(JSON.stringify(global.__memdb.voyages[V])) } };
  const want = '송제욱 17:00 OBWH XRAY 입력 3대/송제욱 17:00 OBWH XRAY 지움/송제욱 17:00 OBWH 실번호 입력 3대';
  ok('같은 일이 이력과 새 기록에 다 있어도 한 줄', list(voy).sort().join('/') === want, list(voy));
  ok('배가 보관소로 가 이력이 없어져도 그대로', list({}).sort().join('/') === want, list({}));
  ok('이 판 이전 이력만 있으면 종전처럼', list(voy, []).sort().join('/') === want, list(voy, []));
  ok('소유자·숨김 이름은 뺀다', list(voy, rows(), ['송제욱']).length === 0);
  const base = [{ who: '송제욱', type: 'login', at: clock, day: '261224' }, { who: '송제욱', type: 'view', route: 'voyage', voyageKey: V, at: clock, day: '261224' }];
  const b0 = B.activityBoard('tally', base, { days: days() }), b1 = B.activityBoard('tally', [...base, ...rows()], { days: days() });
  ok('누가 썼나·몇 시에·선박별 인원·사람 요약 숫자는 그대로', JSON.stringify(b0) === JSON.stringify(b1) && JSON.stringify(B.tallyPersonSum(base, '송제욱')) === JSON.stringify(B.tallyPersonSum([...base, ...rows()], '송제욱')) && rows().length > 0);

  console.log('[5] 출력');
  reset(); at('2026-12-24 18:00:00');
  const cons = [{ cn: cn(1), iso: '45G1', fe: 'F', op: 'COS', bay: '14', row: '03', tier: '82' }];
  popup = false; I.openVgmListPrint(cons, { vsl: 'OBWH' }, V); await tick();
  ok('팝업이 막히면 남기지 않는다', works().length === 0 && alerts.length === 1);
  popup = true; const order = []; const oo = window.open; window.open = (...a) => { order.push(global.__actWrites || 0); return oo(...a); };
  I.openVgmListPrint(cons, { vsl: 'OBWH' }, V); I.openXrayListPrint([], { voyageKey: V }); I.openInspectionListPrint(cons, 'loading', { vsl: 'OBWH' }, [], { voyageKey: V }); W.openWorkingReportPrint({ info: { vsl: 'OBWH' } }, {}, 'settlement', { voyageKey: V });
  window.open = oo; const wr = opened[opened.length - 1]; await tick();
  ok('단추 이름 그대로 · 창은 누른 순간 연다(기록보다 먼저)', order[0] === 0 && list().sort().join('/') === ['송제욱 18:00 OBWH FINAL WORKING REPORT 결재용 출력', '송제욱 18:00 OBWH 선적 VGM 리스트 출력', '송제욱 18:00 OBWH 선적 검수 리스트 출력', '송제욱 18:00 OBWH 양하 X-RAY 리스트 출력'].sort().join('/'), list());
  wr.__onExcelSaved(); await tick();
  ok('새 창의 «엑셀 다운로드»도 따로 남는다', list().includes('송제욱 18:00 OBWH FINAL WORKING REPORT 결재용 엑셀') && /window\.__onExcelSaved\(\)/.test(fs.readFileSync(path.join(ROOT, 'src/printHelper.js'), 'utf8')), list());

  console.log('[6] 상황판 — 미르로 등록한 이름');
  {
    reset(); at('2026-12-23 14:05:26'); store.gm_active_inspector = '김성일';
    const SK = U.crewShiftKey(undefined, clock, 0).key; const REG = clock;
    await F.fbSetVoyageCraneCrew(V, SK, [{ no: 1, name: '이종현' }, { no: 3, name: '이형출' }]);
    const cc = global.__memdb.voyages[V].info.craneCrew[SK];
    ok('미르·검색창 등록에 출처가 남는다', cc['1호기'].src === 'mir' && cc['3호기'].src === 'mir' && cc['1호기'].name === '이종현', cc);
    const NOW = T('2026-12-23 14:09:00'), last = T('2026-12-23 13:58:00');
    const mk = (info, comp = {}) => ({ info: { vsl: 'OBWH', ...info }, discharge: { completed: comp, termWork: { [cn(1)]: { at: last, equip: 'GC101' }, [cn(3)]: { at: last, equip: 'GC103' } } }, loading: {} });
    const nm = (v, roster, w = [], t = NOW) => Object.fromEntries(U.craneBoardOf(v, w, null, t, { roster }).map((c) => [c.no, c.name + (c.nameAi ? ' AI' : '')]));
    const OUT = { 이형출: { loggedIn: false, here: true, no: 0, at: 1 } };
    let r = nm(mk({ craneCrew: { [SK]: cc } }), OUT);
    ok('등록 뒤 완료가 아직 없어도 바로 — 1호기 이종현 AI · 3호기 이형출 AI', r[1] === '이종현 AI' && r[3] === '이형출 AI', r);
    const btn = { [SK]: { '1호기': { name: '이종현', at: REG }, '3호기': { name: '이형출', at: REG } } };
    r = nm(mk({ craneCrew: btn }), OUT); ok('호기 단추로만 등록한 사람은 종전대로 로그인해 있을 때만', !r[1] && !r[3], r);
    r = nm(mk({ craneCrew: btn }), { 이형출: { loggedIn: true, here: true, no: 3 } }); ok('로그인해 있으면 AI 없이 이름', r[3] === '이형출', r);
    r = nm(mk({ craneCrew: { [SK]: cc } }), { 이형출: { loggedIn: true, here: false, no: 0, at: REG + 1000 } }); ok('등록 뒤 앱에서 다른 배로 옮긴 사람은 빠진다', !r[3], r);
    r = nm(mk({ craneCrew: { [SK]: cc } }), { 이형출: { loggedIn: true, here: false, no: 0, at: REG - 86400000 } }); ok('어제 다른 배에 로그인한 채 두었어도 등록한 이름이 나온다', r[3] === '이형출 AI', r);
    r = nm(mk({ craneCrew: { [SK]: { ...cc, '1호기': { ...cc['1호기'], leftAt: REG + 1000, leftAs: 'admin' } } } }), OUT); ok('관리자로 떠난 칸은 빈칸', !r[1], r);
    r = nm(mk({ craneCrew: { [SK]: cc } }, { [cn(5)]: { at: last, by: '최관식', equip: '1호기' } }), { ...OUT, 최관식: { loggedIn: true, here: true, no: 0 } }); ok('앞사람이 찍은 뒤 새로 등록하면 새 사람', r[1] === '이종현 AI', r);
    r = nm(mk({ craneCrew: { [SK]: cc } }, { [cn(5)]: { at: REG + 60000, by: '최관식', equip: '1호기' } }), { ...OUT, 최관식: { loggedIn: true, here: true, no: 0 } }); ok('등록 뒤에 다른 사람이 앱으로 찍으면 찍은 사람', r[1] === '최관식', r);
    r = nm(mk({ craneCrew: { [SK]: cc } }), { ...OUT, 최관식: { loggedIn: true, here: true, no: 1 } }, [{ name: '최관식', equip: '1호기', mode: 'discharge' }]); ok('앱에 붙어 일하는 사람이 있으면 그 사람', r[1] === '최관식', r);
    const mv = { ...cc, '2호기': { name: '이종현', at: REG + 60000, src: 'mir' } }; const v2 = mk({ craneCrew: { [SK]: mv } }); v2.discharge.termWork[cn(2)] = { at: last, equip: 'GC102' };
    r = nm(v2, OUT); ok('다른 호기로 다시 등록하면 새 호기에만', !r[1] && r[2] === '이종현 AI', r);
    //  두 호기에 같은 이름 — 등록 뒤 다른 호기에서 찍고 있으면 찍는 쪽 · 다른 호기에서 찍은 뒤 새로 등록했으면 등록한 쪽
    const two = (t, reg = 'mir') => { const v = mk({ craneCrew: { [SK]: { '2호기': { name: '최관식', at: REG, src: reg } } } }, { [cn(6)]: { at: t, by: '최관식', equip: '3호기' } }); v.discharge.termWork[cn(2)] = { at: last, equip: 'GC102' }; return nm(v, { 최관식: { loggedIn: true, here: true, no: 0 } }); };
    r = two(REG + 60000); ok('미르로 2호기 등록된 사람이 3호기에서 찍고 있으면 3호기에만', !r[2] && r[3] === '최관식', r);
    r = two(last - 60000); ok('3호기에서 찍은 뒤 미르로 2호기에 등록했으면 2호기에만', r[2] === '최관식' && !r[3], r);
    for (const src of ['kakao', 'follow']) { r = nm(mk({ craneCrew: { [SK]: { '1호기': { name: '이종현', at: REG, src } } } }), OUT); ok(`${src} 등록은 종전 그대로 — 등록 뒤 완료가 찍혀야 나온다`, !r[1], r); }
    r = nm(mk({ craneCrew: { [SK]: cc } }), OUT, [], T('2026-12-24 05:00:00')); ok('지난 조·14시간 지난 등록은 올리지 않는다', !r[1] && !r[3], r);
    ok('봉인자 등이 쓰는 crewNameAt 답은 그대로', ['1호기', '3호기'].every((e) => U.crewNameAt({ vsl: 'OBWH', craneCrew: { [SK]: cc } }, NOW, e) === U.crewNameAt({ vsl: 'OBWH', craneCrew: btn }, NOW, e)));
  }

  console.log('[7] 상황판 맨 밑 줄');
  {
    const now = T('2026-12-23 14:09:00'), t = T('2026-12-23 11:49:00'), f = (r, w = now) => U.reportFootText({ ts: t, equip: '3호기', ...r }, w);
    ok('실물 — «3호기 양하 시작 11:49»', f({ type: 'work_status', action: 'discharge_start' }) === '3호기 양하 시작 11:49');
    ok('오늘이 아니면 날짜도 · 해가 다르면 해도', f({ type: 'work_status', action: 'loading_done' }, now + 86400000) === '3호기 선적 완료 12-23 11:49' && f({ type: 'conbox' }, T('2027-01-02 09:00:00')) === '3호기 콘박스 2026-12-23 11:49');
    const kinds = [{ type: 'hatch', action: 'open' }, { type: 'hatch', action: 'close' }, { type: 'crane_move', kind: 'withdraw' }, { type: 'crane_move', kind: 'move' }, { type: 'crane_move', kind: 'return' }, { type: 'conbox' }, { type: 'damage' }, { type: 'seal_error' }, { type: 'external_pause', equip: '' }, { type: 'hold_event', action: 'hold' }, { type: 'hold_event', action: 'release' }, { type: 'daynight' }, { type: 'stop' }, { type: 'new_kind' }, { type: 'work_status', action: 'x' }].map((r) => f(r));
    ok('모든 종류가 한글 이름', kinds.join('/') === '3호기 해치 열기 11:49/3호기 해치 닫기 11:49/3호기 철수 11:49/3호기 이동 11:49/3호기 복귀 11:49/3호기 콘박스 11:49/3호기 데미지 11:49/3호기 실오류 11:49/작업 중단 11:49/3호기 보류 11:49/3호기 보류 해제 11:49/3호기 주야간 11:49/3호기 중단 11:49/3호기 작업 보고 11:49/3호기 작업 11:49', kinds);
    ok('카톡이 말한 시각·자동 해치의 사건 시각 · 시각이 없으면 이름만', f({ type: 'conbox', saidAt: t - 600000 }) === '3호기 콘박스 11:39' && f({ type: 'hatch', action: 'open', auto: true, eventTs: t - 60000 }) === '3호기 해치 열기 11:48' && U.reportFootText({ type: 'conbox', equip: '3' }, now) === '3호기 콘박스' && U.reportFootText(null) === '');
    const ch = fs.readFileSync(path.join(ROOT, 'src/pages/ChiefDashboard.jsx'), 'utf8');
    ok('카드가 이 글을 쓰고 한 줄로 둔다', /whitespace-nowrap[^>]*data-board-report[^>]*>\{repIcon\} \{reportFootText\(lastReport\)\}/.test(ch) && !/timeAgo\(lastReport/.test(ch));
  }

  console.log('[8] 연결 구조');
  {
    const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
    const auto = [['src/autoClose.js'], ['src/kakaoLive.js'], ['src/autoRegApi.js'], ['src/hatchReport.js'], ['src/somiAsk.js']].filter(([f]) => /logWork|logOutput/.test(rd(f)));
    ok('자동으로 도는 파일은 부르지 않는다', auto.length === 0, auto);
    ok('콘앱도 쓰는 그림 부품은 기록 함수를 직접 부르지 않는다', ['PrintableCargoPlanV2', 'PrintableDeckPlan', 'PrintableBayDetail'].every((f) => !/activityLog/.test(rd(`src/components/${f}.jsx`)) && /onPrinted/.test(rd(`src/components/${f}.jsx`))));
    //  화면 자리 — 부르는 곳이 빠지거나 조용히가 풀리면 걸린다
    const has = (f, ...rx) => { const t = rd(f); return rx.filter((x) => !x.test(t)).map(String); };
    const miss = [
      ...has('src/components/Header.jsx', /if \(inspector && canRecordWorkNow\(\) && !pn\.includes\(inspector\)\) logWork\(num \? '호기 등록' : '호기 풀기'/),
      ...has('src/App.jsx', /ch\.equip && !\(opts && opts\.pool\)\) logWork\('호기 등록'/), ...has('src/pages/LoginPage.jsx', /shift: rs\.shift \}, \{ pool \}\)/, /if \(pool\) \{\s*fbPoolTakeCrane/),
      ...has('src/components/PrintHubModal.jsx', /useEffect\(\(\) => \{ if \(outName\) logTile\(\); \}, \[outName\]\)/, /printSub === 'cargo-v2' \? 'PLAN' : printSub === 'detail' \? '베이 상세'/),
      ...has('src/components/GuidedWorkPanel.jsx', /String\(slot\.tier\), inspector, \{ quiet: true \}\)/, /moveThenDone\(moved, \(\) => applyFixOneCore/, /logTo=\{\{ voyageKey, mode \}\}/),
      ...['ContainerDetailModal', 'BigResultCard', 'SlotLookupModal'].flatMap((f) => has(`src/components/${f}.jsx`, /logTo=\{\{ voyageKey, mode/)),
      ...has('src/components/BayGridEditor.jsx', /if \(onPrinted\) onPrinted\(\); window\.print\(\)/), ...has('src/components/LoadingPlanEdit.jsx', /'확정플랜 변경내역'.*'JSON'/, /onPrinted=/), ...has('src/components/ChiefBayEdit.jsx', /onPrinted=/),
      ...has('src/components/SheetPhotoModal.jsx', /r\.tier, by, \{ quiet: true \}\)/), ...has('src/components/DeckPlanView.jsx', /\{ quiet: true \}\);\s*let r;\s*try \{ r = await moveThenDone/), ...has('src/components/SearchPanel.jsx', /await moveThenDone\(moved/),
    ];
    ok('화면 자리가 다 이어져 있다(한 번 누르면 한 줄 · 출력 타일 · 조회만 호기)', miss.length === 0, miss);
    ok('판 번호 5.66 이후 · 앞 판 주석', verGe(curVer(rd('src/utils.js')), '5.66') && /^\/\/ \(앞 판\) APP_VERSION = 'TallyOne 5\.65'/m.test(rd('src/utils.js')));
    ok('build.sh 가 이 연막검사를 돌린다', /smoke_activity566\.cjs/.test(rd('build.sh')));
  }
  console.log('[9] 화면을 실제로 눌러 — 자리 창 · 기록지 사진');
  Date.now = realNow; console.warn = cw;
  {
    const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
    //  사진 읽기(AI)만 시험이 준 줄로 바꾼다 — 맞추기 뒤 표·검사·저장은 실제 화면 그대로
    const plug = { name: 'sheet', setup(b) { b.onResolve({ filter: /\/sheetPhoto\.js$/ }, (a) => (/SheetPhotoModal/.test(a.importer) ? { path: 'sheet', namespace: 'fake' } : null)); b.onLoad({ filter: /.*/, namespace: 'fake' }, () => ({ resolveDir: ROOT, contents: 'export { sheetCandidates, isoOk, sheetSlotOk } from "./src/sheetPhoto.js"; export const readSheetPhoto = async () => [1, 2]; export const matchSheetRuns = () => window.__rows;' })); } };
    const b = await esb.build({ stdin: { contents: `import React from 'react'; import { createRoot } from 'react-dom/client'; import Pos from './src/components/PositionEditModal.jsx'; import Sheet from './src/components/SheetPhotoModal.jsx'; import * as A from './src/activityLog.js'; import * as F from './src/firebase.js'; import * as U from './src/utils.js'; import * as WC from './src/workChoice.js';
      let root = null; window.__T = { A, F, U, WC, mount(k, p) { if (root) root.unmount(); document.body.innerHTML = '<div id="h"></div>'; root = createRoot(document.getElementById('h')); root.render(React.createElement(k === 'pos' ? Pos : Sheet, p)); } };`, resolveDir: ROOT, loader: 'jsx' },
      bundle: true, write: false, platform: 'browser', format: 'iife', logLevel: 'error', jsx: 'automatic', plugins: [plug], loader: { '.js': 'jsx', '.png': 'dataurl', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl', '.json': 'json', '.css': 'empty' },
      define: { global: 'window', 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, external: ['fs', 'path', 'url'],
      alias: { 'pdfjs-dist/build/pdf': path.join(ROOT, 'tools/stub_pdfjs.js'), 'firebase/app': S, 'firebase/database': S, 'firebase/storage': S, 'firebase/messaging': S } });
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
    const w = dom.window, doc = w.document; w.fetch = () => Promise.reject(new Error('연막 — 밖으로 나가지 않는다')); w.alert = () => {}; w.confirm = () => true; w.console.warn = () => {}; w.scrollTo = () => {};
    w.eval(b.outputFiles[0].text);
    const X = w.__T; X.A.setActivityUser('송제욱'); X.WC.setActiveWorkChoice({ name: '송제욱', mode: 'work', voyageKey: V, equip: '1호기' }); X.U.setEquipNumber('1호기');
    const wait = async (fn) => { for (let i = 0; i < 200; i++) { if (fn()) return true; await tick(); } return false; };
    const press = (t) => { const e = [...doc.querySelectorAll('button')].find((x) => x.textContent.includes(t)); if (e) e.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); return !!e; };
    const got = () => Object.values((w.__memdb || {}).activity_log || {}).flatMap((o) => Object.values(o)).filter((r) => r.type === 'work').map((r) => `${r.mode} ${r.what} ${r.n || ''}`.trim()).sort().join('/');
    let vk = 0;   // 배를 바꿔 가며 누른다(같은 배·같은 일은 10분 안이면 한 줄로 이어지므로)
    //  자리 창 — 14-03-82 에서 14-05-82 로 «변경 확정». 완료·되돌리기를 시험이 정한다
    const pos = async (also, { fail = false, rollback = true } = {}) => {
      w.__memdb = {}; const key = `PS${vk++}_1E`; let saves = 0, end = false;
      const con = { cn: cn(1), iso: '45G1', fe: 'E', pod: 'KRPTK', pol: 'KRPTK', bay: '14', row: '03', tier: '82' };
      X.mount('pos', { open: true, container: con, allContainers: [con], defaultPos: { bay: '14', row: '05', tier: '82' }, shipCode: 'PS', logTo: { voyageKey: key, mode: 'loading' }, defaultAlsoComplete: also, onClose: () => { end = true; },
        onSave: async (bb, r, t, o) => { saves++; if (saves > 1 && !rollback) return { ok: false }; return X.F.fbReassignContainerPosition(key, 'loading', con.cn, bb, r, t, '송제욱', o); },
        onCompleteBoth: async (cns) => { if (fail) throw new Error('완료 실패 흉내'); await X.F.fbCompleteContainer(key, 'loading', cns[0], '송제욱', 'normal', '', '1호기'); } });
      let calm = 0;   // 창이 처음 뜨며 도는 효과가 접어 버리면 다시 연다 — 칸 셋이 다섯 번 이어 보일 때까지
      await wait(() => { if (doc.querySelectorAll('input[inputmode="numeric"]').length >= 3) return ++calm >= 5; calm = 0; press('▼ 직접 입력'); return false; });
      ['14', '05', '82'].forEach((val, i) => { const e = doc.querySelectorAll('input[inputmode="numeric"]')[i]; Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(e, val); e.dispatchEvent(new w.Event('input', { bubbles: true })); });
      await tick();
      for (let i = 0; i < 200 && !end && !/완료 실패 흉내/.test(doc.body.textContent); i++) { press('이 칸에 저장') || press('그래도') || press('바꾸기') || press('변경 확정') || press('다음'); await tick(); }
      await tick(); return { got: got(), saves, text: doc.body.textContent.slice(0, 300) };
    };
    let r = await pos(false); ok('자리 창 — 자리만 바꾸면 «자리 바꿈» 한 줄', r.got === 'loading 자리 바꿈 1' && r.saves === 1, r);
    r = await pos(true); ok('자리 창 — 배정 후 완료면 «완료» 한 줄', r.got === 'loading 완료 1', r);
    r = await pos(true, { fail: true }); ok('자리 창 — 완료가 실패해 앞 컨을 되돌렸으면 아무것도 안 남는다', r.got === '' && r.saves === 2, r);
    r = await pos(true, { fail: true, rollback: false }); ok('자리 창 — 되돌리지도 못했으면 옮긴 자리가 남는다', r.got === 'loading 자리 바꿈 1' && r.saves === 2, r);
    //  기록지 사진
    const real = (i) => { const p = `TSTU${String(700000 + i)}`; return [...'0123456789'].map((d) => p + d).find((c) => X.U.isoCheckDigit(c) === true); };
    const sheet = async (doneCns) => {
      w.__memdb = {}; const key = `SH${vk++}_1W`; const cs = [real(1), real(2)];
      const v = { info: { vsl: 'SH' }, loading: { ediContainers: Object.fromEntries(cs.map((c) => [c, { cn: c, iso: '45G1', pol: 'KRPTK', pod: 'CNYNT' }])), completed: Object.fromEntries(doneCns.map((i) => [cs[i], { by: '송제욱', at: 1 }])) } };
      w.__memdb = { voyages: { [key]: JSON.parse(JSON.stringify(v)) } };
      w.__rows = cs.map((c, i) => ({ slot: `14030${i}`, bay: '14', row: '03', tier: i ? '84' : '82', cn: c, kind: 'hand' }));
      X.mount('sheet', { voyage: v, voyageKey: key, inspector: '송제욱', onClose() {} }); await wait(() => doc.getElementById('sheetPhotoIn'));
      const inp = doc.getElementById('sheetPhotoIn'); Object.defineProperty(inp, 'files', { value: [new w.File(['x'], 'a.jpg')], configurable: true }); inp.dispatchEvent(new w.Event('change', { bubbles: true }));
      await wait(() => { const e = doc.querySelector('button.bg-emerald-600'); return e && !e.disabled; }); doc.querySelector('button.bg-emerald-600').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
      await wait(() => /기록 \d+대/.test(doc.body.textContent)); await tick(); return { got: got(), text: doc.body.textContent.slice(-300) };
    };
    r = await sheet([0, 1]); ok('기록지 사진 — 모두 이미 완료된 컨이면 «자리 고침» 한 줄', r.got === 'loading 자리 고침 2', r);
    r = await sheet([]); ok('기록지 사진 — 새로 완료하면 «완료» 한 줄', r.got === 'loading 완료 2', r);
    w.close();
  }
  if (bad) { console.log(`\n✗ 5.66 한 일·상황판 연막검사 — ${n}건 중 ${bad}건 실패`); process.exit(1); }
  console.log(`\n✓ 5.66 한 일·상황판 연막검사 통과 (${n}건)`); process.exit(0);
})().catch((e) => { console.error('연막 중 예외', e); process.exit(1); });
