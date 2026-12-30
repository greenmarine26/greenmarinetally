// 5.68 연막검사 — 미르에게 말로 알리는 모든 보고(철수·이동·복귀·장비교체 · 시작·중단·재개·완료·해치·콘박스 · 배 전체 멈춤 · 교대)가 «누가 · 몇 시 몇 분 · 몇 호기 · 무엇을(사유)» 어떤 차례로 와도 같은 기록이 되는가
//   검수사 2026-12-24 09:31 «다만 철수한 시간을 제대로 기록이 안됩니다. 미르에게 시간에 철수호기를 알리면 앱에 적용이 되게 해야 할것입니다.»
//   · 09:57 «미르에게 알리는건 검수원 몇시 몇분 각종보고내용(검수원 교대, 장비교체, 작업 중단사유 포함)» · «위 내용도 포함 되어야 합니다».
//   실자료 — ATPR 2657W 2026-12-23 야간 ~ 12-24 09:31 (1호기 04:21 철수 → 2호기로 10번 베이 마무리 · 아침 07:50~08:24 동방 실적에 수집기가 1호기라고 짐작해 붙인 16대). 이름은 지어낸 것.
//   [1] 말 읽기 [2] 시각 · 하루 여섯 «지금» [3] 이름·호기 [4] 중단·종료·시작 [5] 장비교체·이동 [6] 교대 [7] 읽는 곳들이 같은 답(상황판·검수원 수·홈·속도) [8] 동방 짐작 호기 [9] 바로잡기·두 번 말함
//   [10] 물음·부정·예정·남의 말 · 다른 기능 [11] 검수 1차 열여섯 가지(02c — 실자료 재현 · 전수 표) [11-2] 검수 2차 열 가지(02d) [11-3] 검수 3차(02e) [12] 두 미르 칸을 실제로 띄워 적기 · 저장 실패·답 없음·동시·되읽기 불일치 · 앞 판 자료
//   실 Firebase 로 나가는 통로는 없다(메모리 DB). 실행 — node tools/smoke_mirreport568.cjs [repoRoot]
'use strict';
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.resolve(process.argv[2] || process.cwd()), HERE = path.join(__dirname, '..');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clone = (o) => JSON.parse(JSON.stringify(o));
let n = 0, bad = 0;
const ok = (m, c, d) => { n++; if (!c) bad++; if (!c || process.env.V) console.log(`  ${c ? '✔' : '✘'} ${m}${c || d === undefined ? '' : ' — ' + (typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 600)}`); };
const part = (t) => console.log(t);
const T = (s) => new Date(s.replace(' ', 'T') + (s.length <= 16 ? ':00' : '') + '+09:00').getTime();
const hm = (ms) => { if (!ms) return ''; const d = new Date(ms); return `${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const FX = JSON.parse(fs.readFileSync(path.join(HERE, 'tools/fixtures/atpr2657w_568.json'), 'utf8'));
const VK = FX.key, A = '홍길동', B2 = '김철수', C3 = '이영희', NIGHT = '12-23 야간';   // A = 1호기 · B2 = 2호기(조 등록) · C3 = 접속만 한 사람
//  그 시각까지의 배 — 그 뒤에 찍힌 완료·보고는 아직 없다
const ship = (now, f) => {
  const v = { info: clone(FX.info), loading: { completed: {}, ediContainers: {}, records: {} }, discharge: {}, reports: {} };
  for (const [cn, at, eq, term, bay, row, tier] of FX.done) { v.loading.ediContainers[cn] = { cn, bay, row, tier, iso: '45GE', pol: 'KRPTK' }; if (at <= now) v.loading.completed[cn] = term ? { at, by: '', src: 'term', ...(eq ? { equip: `${eq}호기` } : {}) } : { at, by: eq === '2' ? B2 : A, equip: `${eq}호기` }; }
  for (const [cn, bay, row, tier] of FX.rest) v.loading.ediContainers[cn] = { cn, bay, row, tier, iso: '45GE', pol: 'KRPTK' };
  for (const [k, r] of Object.entries(FX.reports)) if (r.type !== 'crane_move' && +k <= now) v.reports[k] = clone(r);
  if (f) f(v); return v;
};
const NOWS = ['2026-12-24 04:32', '2026-12-24 08:15', '2026-12-24 09:13', '2026-12-24 18:00', '2026-12-24 23:58', '2026-12-25 00:03'];
const RUN = { '1호기': { loading: { status: 'running', mode: 'loading', startedAt: T('2026-12-23 22:18'), vsl: 'ATPR', voy: '2657W' } }, '2호기': { loading: { status: 'running', mode: 'loading', startedAt: T('2026-12-23 21:36'), vsl: 'ATPR', voy: '2657W' } } };
const INSP = { [C3]: { name: C3, loggedIn: true, workMode: 'work', assignVoyage: VK, assignEquip: '3호기', assignAt: T('2026-12-24 01:00'), lastActive: T('2026-12-24 04:00'), loginAt: T('2026-12-24 01:00') } };

(async () => {
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mr568_'));
  process.on('exit', () => fs.rmSync(TMP, { recursive: true, force: true }));
  const esb = require(path.join(ROOT, 'node_modules/esbuild'));
  const S = path.join(HERE, 'tools/stub_fbdb_mem.js'), hook = path.join(TMP, 'fb.js');
  fs.writeFileSync(hook, `import * as M from ${JSON.stringify(S)}; export * from ${JSON.stringify(S)};
export class GoogleAuthProvider {}
${['getAuth', 'initializeAuth', 'signInAnonymously', 'signOut', 'linkWithPopup', 'signInWithPopup', 'signInWithRedirect', 'signInWithCredential', 'getRedirectResult', 'getMessaging', 'getToken', 'deleteToken'].map((k) => `export const ${k} = async () => ({});`).join('\n')}
export const onAuthStateChanged = () => () => {}, onMessage = () => () => {}, isSupported = async () => false, indexedDBLocalPersistence = {}, browserLocalPersistence = {}, browserPopupRedirectResolver = {};`);
  const alias = {}; for (const k of ['app', 'database', 'storage', 'auth', 'messaging']) alias['firebase/' + k] = hook; alias['pdfjs-dist/build/pdf'] = path.join(HERE, 'tools/stub_pdfjs.js');
  const loader = { '.js': 'jsx', '.jsx': 'jsx', '.png': 'dataurl', '.json': 'json', '.webp': 'dataurl', '.css': 'empty' };
  const store = {}; const LS = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  global.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent: () => true, localStorage: LS, sessionStorage: LS, location: { hash: '', href: '' }, __fbShipBayDict: {} };
  global.localStorage = LS; global.sessionStorage = LS; global.CustomEvent = class { constructor(t, o) { this.type = t; this.detail = o && o.detail; } };
  global.document = { addEventListener() {}, dispatchEvent() { return true; }, querySelector() { return null; }, createElement: () => ({ style: {} }), documentElement: { style: {}, setAttribute() {} }, body: { style: {} } };
  global.fetch = () => Promise.reject(new Error('연막: 네트워크 없음'));
  await esb.build({ stdin: { contents: ['export { parseNaturalQuery, recentPaceOf, paceNowOf, voyageDoneAts, voyageReportSpan } from "./src/nlSearch.js";', 'export * as U from "./src/utils.js"; export * as F from "./src/firebase.js";',
    'export * as P from "./src/workReportPlan.js"; export * as K from "./src/spokenClock.js"; export * as W from "./src/reportWords.js"; export * as M from "./src/craneMove.js"; export * as TC from "./src/crewTimed.js";',
    'export { workBaysOf } from "./src/workBays.js"; export { answerOneRaw, isWeakAnswer, workPauseOf, isWriteParse } from "./src/mir.js"; export { buildTimeSheet } from "./src/tallyReport.js"; export { setServerRoles } from "./src/staffList.js"; export { diffAgainstReports, parseKakaoWorkLog } from "./src/kakaoWorkLog.js";'].join('\n'), resolveDir: ROOT, loader: 'js' },
  bundle: true, platform: 'node', format: 'cjs', outfile: path.join(TMP, 'm.cjs'), logLevel: 'error', loader, jsx: 'automatic', define: { 'import.meta.env': '{}' }, alias });
  const Q = require(path.join(TMP, 'm.cjs')), { U, F, P, K, M, TC } = Q;
  const cw = console.warn; console.warn = (...a) => { if (process.env.W) cw(...a); };
  const realNow = Date.now; let clock = T(NOWS[0]); Date.now = () => clock;
  Q.setServerRoles({ [A]: '검수', [B2]: '검수', [C3]: '검수', 박영수: '검수' });

  //  말 한마디를 앱과 같은 길로 — 읽기(parseNaturalQuery) → 계획(planMirWorkReport) → 배에 얹기. 돌려주는 것 { p, wr, pl, v, rep(새로 생기거나 바뀐 보고들) }
  const nameMiss = [];
  const say = (q, now, o = {}) => {
    clock = typeof now === 'string' ? T(now) : now;
    const v = o.v ? o.v : ship(clock, o.f), aw = o.keepAw ? o.aw : clone(o.aw || RUN), me = o.me === undefined ? '박영수' : o.me;
    const p = Q.parseNaturalQuery(`미르야 ${q}`, { names: U.crewNamesOf(v.info) });
    const wr = P.mirReportOf(p);
    if (!wr) return { p, wr: null, pl: null, v, rep: [] };
    const pl = P.planMirWorkReport(wr, { voyageKey: VK, voyage: v, activeWork: aw, inspectors: o.insp || INSP, relayBy: me, nowMs: clock });
    const rep = [];
    //  되읽기의 이름 = 실제로 저장되는 by — 새로 적든 바로잡든 모든 보고에서(여러 호기는 호기마다 «(이름)»)
    for (const w of pl.writes || []) { const r = w.report || (w.fix && w.fix.next), hd = String(pl.readback || '').split(' — ')[0]; if (r && r.by && !/철수 취소/.test(hd) && (!hd.includes(r.by) || pl.by !== r.by && !/호기마다/.test(pl.readback))) nameMiss.push([q, r.by, pl.by, hd]); }
    let ts = clock;
    for (const w of pl.writes || []) {
      if (w.report) { while (v.reports[ts]) ts++; v.reports[ts] = clone({ ...w.report, ts, created_at: new Date(ts).toISOString() }); rep.push(v.reports[ts]); }
      if (w.fix) { v.reports[w.fix.key] = clone(w.fix.next); rep.push(v.reports[w.fix.key]); }
      if (w.aw) { (aw[w.aw.equip] = aw[w.aw.equip] || {})[w.aw.mode] = w.aw.val; }
    }
    return { p, wr, pl, v, aw, rep };
  };
  //  보고 한 건을 한 줄로 — «때 이름 호기 내용(사유)»
  const line = (r) => (!r ? '없음' : `${r.saidAt ? hm(r.saidAt) : '지금'} ${r.by} ${r.equip || '배'}${r.to ? `→${r.to}` : ''} ${r.type === 'crane_move' ? U.CRANE_MOVE_KO[r.kind] : r.type === 'external_pause' ? '멈춤' : U.reportTitleOf(r)}${r.reason && !(r.type === 'crane_move' && r.reason === U.CRANE_MOVE_KO[r.kind]) ? `(${r.reason})` : ''}${r.type === 'hatch' ? ` ${r.bays.join()}번 ${r.panelCount}장` : r.type === 'conbox' ? ` ${r.conBoxType}자 ${r.conBoxCount}개` : ''}`);
  const got = (q, now = NOWS[0], o) => { const s = say(q, now, o); return s.pl && s.pl.ask ? `? ${s.pl.ask}` : s.rep.map(line).join(' / ') || '없음'; };
  const same = (want, list, now, o) => { const miss = list.map((q) => [q, got(q, now, o)]).filter(([, g]) => g !== want); ok(`${want} ← ${list.length}가지 말`, !miss.length, miss.slice(0, 4)); };

  part('[1] 말 읽기 — 어떤 차례로 말해도 같은 기록');
  same(`24 04:21 ${A} 1호기 철수`, ['04:21 1호기 철수', '1호기 04:21 철수', '1호기 철수 04:21', '1호기 4시 21분에 철수', '4시 21분 1호기 철수했어', '1호기를 새벽 4시 21분쯤 철수했습니다', 'ATPR 1호기 04:21 철수', 'ATPR 2657W 04:21에 1호기 철수함',
    '1호기 ATPR 04:21 철수', '홍길동 04:21 1호기 철수', '04:21 홍길동 1호기 철수', '1호기 홍길동 04:21 철수', '1호기 04:21 철수 홍길동', '홍길동 1호기 철수 04:21', '홍길동 검수원 04:21 1호기 철수', '1호기 04시 21분경 철수 완료', '1호기에서 04:21에 철수', '1호기 철수 시각 04:21', '새벽에 1호기 4시 21분 철수', '1호기 네 시 이십일 분에 철수']);
  same(`24 04:21 ${A} 1호기→2호기 철수`, ['04:21 홍길동 1호기 철수 2호기로 이동', '1호기 04:21 철수하고 2호기로 이동', '1호기 철수하고 2호기로 이동 04:21', '1호기 4시 21분 철수 2호기로 이동', '04:21 1호기 철수 2호기로 10번베이 1단 마무리', '1호기 04:21 철수, 2호기로 넘어감']);
  //  카톡 2026-12-24 04:21 실제 말 — 뒤에 «이동» 이 없어도 «N호기 철수 … M호기로» 의 M 이 간 호기다
  same(`24 04:21 ${A} 1호기→2호기 철수`, ['04:21 1호기 철수 2호기로 10번베이 1단 마무리', '1호기 04:21 철수 2호기로 10번베이 1단 마무리', '1호기 철수 2호기로 10번베이 1단 마무리 04:21', '04:21 1호기 철수 10번베이 마무리하러 2호기로', '04:21 1호기 철수 2호기로', '04:21 1호기 철수하고 2호기로 가서 마무리']);
  same('지금 홍길동 1호기→2호기 철수', ['1호기 철수 2호기로 10번베이 1단 마무리', '1호기 철수 2호기로', '1호기 철수하고 2호기로 가서 10번베이 마무리', '1호기 철수 2호기로 야식 전 마무리']);
  same('지금 홍길동 1호기→2호기 철수(장비고장)', ['1호기 장비고장으로 철수 2호기로 10번베이 1단 마무리']);
  ok('간 호기로 읽지 않는 말 — «2호기로 인해» · 같은 호기 · 105호기 · «2호기» 만', ['1호기 철수 2호기로 인해 대기', '1호기 철수 1호기로', '1호기 철수 105호기로', '1호기 철수 2호기'].every((q) => { const r = say(q, NOWS[0]).rep; return r.length === 1 && !r[0].to && !/인해/.test(r[0].reason); }), ['1호기 철수 2호기로 인해 대기', '1호기 철수 2호기'].map((q) => got(q)));
  same(`24 04:21 ${A} 1호기→2호기 이동(호기 이동)`.replace('(호기 이동)', ''), ['04:21 1호기에서 2호기로 이동', '1호기에서 04:21 2호기로 이동했어', '1호기에서 2호기로 04:21 이동', '1호기 04:21 2호기로 이동', '홍길동 1호기에서 2호기로 새벽 4시 21분 이동']);
  same(`24 04:21 ${B2} 2호기 복귀`, ['2호기 04:21 복귀', '04:21 2호기 복귀했어', '2호기 복귀 04:21', '김철수 4시 21분 2호기 복귀']);
  same(`24 04:15 ${A} 1호기 선적 완료`, ['04:15 1호기 선적 완료', '1호기 04:15 선적 완료', '1호기 선적 완료 04:15', '홍길동 1호기 선적 04:15 완료했어', '04:15 홍길동 1호기 선적 종료', '선적 완료 1호기 04:15 홍길동', '1호기 선적 끝 4시 15분']);
  same(`24 02:40 ${A} 1호기 선적 재개`, ['02:40 1호기 선적 재개', '1호기 02:40 선적 재개', '홍길동 1호기 새벽 2시 40분 선적 재개했어', '1호기 재개 02:40'], NOWS[0], { aw: { '1호기': { loading: { status: 'paused', mode: 'loading', pauseReason: '야식', startedAt: T('2026-12-23 22:18'), pausedAt: T('2026-12-24 02:10') } } } });
  same(`24 03:12 ${A} 1호기 해치 닫기 14번 2장`, ['1호기 03:12 14번 베이 해치 닫았어 2장', '03:12 1호기 14번 베이 해치 2장 닫았어', '홍길동 14번 베이 해치 닫았어 2장 1호기 03:12', '1호기 14번 베이 커버 닫힘 2장 3시 12분']);
  same(`24 03:12 ${A} 1호기 콘박스 20자 3개`, ['1호기 03:12 콘박스 20자 3개', '03:12 홍길동 1호기 콘박스 20자 3개', '1호기 콘박스 20자 3개 03:12', '콘박스 20자 3개 1호기 새벽 3시 12분']);

  part('[2] 시각 — 하루 여섯 «지금» · 못 쓰는 시각은 묻는다');
  {
    //  분명한 시각은 24시간 안 가장 가까운 지난 그 시각 · 헷갈리는 시각은 가까운 지난 쪽
    const W = (q, wants) => { const g = NOWS.map((now) => { const s = say(`${q} 1호기 철수`, now, { f: (v) => { v.info.craneCrew = {}; } }); return s.pl.ask ? '?' : hm(s.rep[0].saidAt); }); ok(`«${q}» — 여섯 지금`, g.join(' | ') === wants.join(' | '), g); };
    W('04:21', ['24 04:21', '24 04:21', '24 04:21', '24 04:21', '24 04:21', '24 04:21']);
    W('4시 21분', ['24 04:21', '24 04:21', '24 04:21', '24 16:21', '24 16:21', '24 16:21']);
    W('새벽 4시 반', ['24 04:30', '24 04:30', '24 04:30', '24 04:30', '24 04:30', '24 04:30']);
    W('어제 23:50', ['23 23:50', '23 23:50', '23 23:50', '23 23:50', '?', '24 23:50']);
    W('오늘 04:21', ['24 04:21', '24 04:21', '24 04:21', '24 04:21', '24 04:21', '?']);
    W('23:55', ['23 23:55', '23 23:55', '23 23:55', '23 23:55', '24 23:55', '24 23:55']);
    W('00:10', ['24 00:10', '24 00:10', '24 00:10', '24 00:10', '?', '?']);
    W('오후 4시 21분', ['23 16:21', '23 16:21', '23 16:21', '24 16:21', '24 16:21', '24 16:21']);
    W('밤 11시', ['23 23:00', '23 23:00', '23 23:00', '23 23:00', '24 23:00', '24 23:00']);
    W('30분 전에', ['24 04:02', '24 07:45', '24 08:43', '24 17:30', '24 23:28', '24 23:33']);
    //  못 쓰는 시각 — 모든 보고가 같은 말로 묻고 아무것도 안 적는다
    const kinds = ['1호기 철수', '2호기 복귀', '1호기에서 2호기로 이동', '1호기 장비교체', '1호기 선적 완료', '1호기 선적 시작', '1호기 선적 재개', '1호기 선적 중단 강풍', '1호기 14번 베이 해치 닫았어 2장', '1호기 콘박스 20자 3개', '강풍으로 작업 중단'];
    for (const [t, re] of [['25:10', /«25:10» 는 없는 시각/], ['04:75', /«04:75» 는 없는 시각/], ['11:00', /아직 안 온 시각/], ['26시간 전에', /하루보다 전/]]) {
      const g = kinds.map((k) => { const s = say(`${t} ${k}`, '2026-12-24 09:13'); return s.pl && !s.pl.writes && re.test(s.pl.ask) && /아직 안 적었어요/.test(s.pl.ask) && /다시 말해 주세요/.test(s.pl.ask) && !s.rep.length ? '' : `${k} → ${s.pl ? s.pl.ask || s.rep.map(line) : '못 읽음'}`; }).filter(Boolean);
      ok(`«${t}» 은 ${kinds.length}가지 보고 모두 까닭과 함께 되묻고 안 적는다`, !g.length, g);
    }
    ok('시각 둘 · «4시 전에» 도 묻는다', ['04:21 05:10 1호기 철수', '04:21에 1호기 05:10 철수', '4시 전에 1호기 철수', '1호기 04:21 지나서 철수'].every((q) => /어느 것인지|앞뒤라고만/.test(got(q))), ['04:21 05:10 1호기 철수', '4시 전에 1호기 철수'].map((q) => got(q)));
    ok('숫자가 섞여도 시각으로 안 본다 — 2시간 · 20자 3개 · 14번 베이 · 컨번호', !say('1호기 콘박스 20자 3개', NOWS[0]).rep[0].saidAt && !say('1호기 14번 베이 해치 닫았어 2장', NOWS[0]).rep[0].saidAt && !say('2호기 선적 중단 2시간 야드 대기', NOWS[0]).rep[0].saidAt && !K.spokenClockOf('TCKU6959884 0421 어디') && !K.spokenClockOf('2시간'));
    const s = say('04:21 1호기 철수', NOWS[2]).rep[0];
    ok('적은 때(ts)와 있었던 때(saidAt)가 둘 다 남고 글에도 말한 시각 · 목록과 카드 글도 그 시각', s.ts === T(NOWS[2]) && hm(s.saidAt) === '24 04:21' && /시각: 12\. 24\. 04:21/.test(s.message) && U.reportWhenOf(s) === s.saidAt && /04:21/.test(U.reportFootText(s)), [s, U.reportFootText(s)]);
    const M0 = kinds.map((k) => say(`03:12 ${k}`, NOWS[0], { aw: /재개/.test(k) ? { '1호기': { loading: { status: 'paused', mode: 'loading', pausedAt: T('2026-12-24 03:00'), pauseReason: '야식' } } } : /시작/.test(k) ? {} : undefined, f: (v) => { if (/시작|재개/.test(k)) v.reports = {}; } })).map((x, i) => [kinds[i], x.rep.length && x.rep.every((r) => hm(r.saidAt) === '24 03:12' && /시각: 12\. 24\. 03:12/.test(r.message) && U.reportWhenOf(r) === r.saidAt && /03:12/.test(U.reportFootText(r))), x.rep.length ? x.rep.map((r) => r.message) : x.pl && x.pl.ask]).filter((x) => !x[1]);
    ok('열한 가지 보고 모두 말한 시각이 기록·글·카드 줄에', !M0.length, M0);
  }

  const noRep = (v) => { v.reports = {}; };   // 실제 04:30 중단 보고가 없는 배
  part('[3] 누가 · 몇 호기');
  {
    ok('명단에 있는 이름이면 그 사람 보고 · 전한 사람은 relayBy', got(`04:21 ${C3} 1호기 철수`) === `24 04:21 ${C3} 1호기 철수` && say(`04:21 ${C3} 1호기 철수`, NOWS[0]).rep[0].relayBy === '박영수', got(`04:21 ${C3} 1호기 철수`));
    same(`24 04:21 ${A} 1호기 철수`, [`${A} 04:21 철수`, `04:21 ${A} 철수했어`, `${A} 새벽 4시 21분에 철수`]);
    same(`24 04:21 ${C3} 3호기 철수`, [`${C3} 04:21 철수`]);
    same(`24 04:30 ${B2} 2호기 선적 중단(악천후(강풍))`, [`${B2} 04:30 선적 중단 강풍`, `04:30 ${B2} 강풍으로 선적 중단`], NOWS[0], { f: noRep });
    same(`24 04:21 ${A} 1호기→2호기 이동`, [`${A} 04:21 2호기로 이동`]);
    ok('이름만 말했는데 그 시각 호기를 모르면 묻는다', /몇 호기였는지 앱에 없어요/.test(got('박영수 04:21 철수')) && /몇 호기였는지 앱에 없어요/.test(got('박영수 04:30 선적 완료')), [got('박영수 04:21 철수'), got('박영수 04:30 선적 완료')]);
    { const s = say('박철민 04:21 1호기 철수', NOWS[0]); ok('명단에 없는 이름은 안 적고 그렇다고 말한다', s.rep[0].by === A && !JSON.stringify(s.pl.writes).includes('박철민') && /«박철민» 은 명단에 없어/.test(s.pl.readback), s.pl.readback); }
    { const s = say(`${C3} 1호기 04:15 선적 완료`, NOWS[0]); ok('이름을 말해도 조 등록은 안 바뀐다', s.rep[0].by === C3 && s.pl.writes.every((w) => w.report || w.aw || w.fix) && !s.p.crewSet, s.pl.writes); }
    ok('이름 둘은 묻는다', /이름을 둘 말해서/.test(got(`04:21 ${A} ${B2} 1호기 철수`)), got(`04:21 ${A} ${B2} 1호기 철수`));
    { const s = say('1호기 철수', NOWS[0]); const r = clone(s.rep[0]); ok('시각도 이름도 없으면 — 그 호기 검수원 이름 · 말한 사람은 전한 사람 · 지금 · 글은 5.67-01 그대로', !('saidAt' in r) && r.relayBy === '박영수' && r.by === A && r.reason === '철수' && r.message === '[호기 철수 보고]\n선박: ATPR\n호기: 1호기\n(미르에게 말로 알림 — 박영수)', r); }
    { const f = (v) => { v.info.crewPoolLog = { a: { at: T('2026-12-24 01:00'), equip: '1호기', name: C3, from: A } }; }; ok('01:00 에 교대했으면 04:21 철수는 바뀐 사람 이름 · 00:30 보고는 앞사람', got('04:21 1호기 철수', NOWS[0], { f }) === `24 04:21 ${C3} 1호기 철수` && got('00:30 1호기 콘박스 20자 3개', NOWS[0], { f }) === `24 00:30 ${A} 1호기 콘박스 20자 3개`, [got('04:21 1호기 철수', NOWS[0], { f }), got('00:30 1호기 콘박스 20자 3개', NOWS[0], { f })]); }
  }

  part('[4] 중단 사유 · 종료 · 시작');
  {
    const P2 = `24 02:10 ${A} 1호기 선적 중단`;
    for (const [why, qs] of [['장비고장', ['02:10 1호기 장비고장으로 중단', '1호기 02:10 장비고장 중단', '1호기 02:10 선적 중단 장비고장', '02:10 1호기 선적중단 사유 장비고장']], ['스프레더 고장', ['1호기 02:10 스프레더 고장으로 선적 중단', '02:10 1호기 선적 중단 사유는 스프레더 고장', '홍길동 1호기 스프레더 고장으로 중단 02:10']],
      ['야식', ['1호기 새벽 2시 10분 야식으로 중단', '1호기 02:10 야식 때문에 선적 중단']], ['악천후(우천)', ['02:10 1호기 우천으로 작업 중단', '1호기 우천 선적 중단 02:10']], ['야간작업 종료', ['02:10 1호기 선적 중단 야간작업 종료', '1호기 02:10 야간작업 종료로 선적 중단']],
      ['선사 지시', ['1호기 02:10 선사 지시로 선적 중단']], ['해치커버 문제', ['1호기 02:10 해치커버 문제로 선적 중단']]]) same(`${P2}(${why})`, qs);
    ok('말한 사유가 글에도 그대로', /사유: 스프레더 고장$/.test(say('1호기 02:10 스프레더 고장으로 선적 중단', NOWS[0]).rep[0].message));
    { const s = say('02:10 1호기 장비고장으로 중단', NOWS[0], { f: (v) => { v.discharge = { ediContainers: { X: { cn: 'X', bay: '10' } } }; }, aw: {} }); ok('양하·선적을 못 정하면 묻는다', !s.rep.length && /양하예요, 선적이에요/.test(s.pl.ask), s.pl.ask); }
    same('24 03:00 박영수 배 멈춤(악천후(강풍))', ['03:00 강풍으로 작업 중단', '강풍으로 03:00 작업 중단', '강풍으로 작업 중단 새벽 3시', '03:00부터 강풍 대기 중']);
    same(`24 03:00 ${B2} 배 멈춤(악천후(강풍))`, [`${B2} 03:00 강풍으로 배 전체 작업 중단`]);
    { const s = say('03:00 강풍으로 작업 중단', NOWS[0], { f: (v) => { v.reports = {}; } }); const w = Q.workPauseOf(s.v, T(NOWS[0])); ok('멈춤을 읽는 곳도 03:00 부터', w && hm(w.ts) === '24 03:00' && w.reason === '악천후(강풍)', w); }
    same(`24 04:15 ${A} 1호기 선적 완료`, ['04:15 1호기 선적 종료', '1호기 선적 종료 04:15']);
    for (const q of ['2호기 종료 04:20', `${B2} 04:20 2호기 종료`, '04:20 2호기 작업 종료', '2호기 야간종료 04:20']) ok(`«${q}» — 무엇이 끝났는지 묻는다`, /다 끝냈는지, 오늘 작업만 끝난 건지/.test(got(q)) && !say(q, NOWS[0]).rep.length, got(q));
    same(`23 22:16 ${A} 1호기 선적 시작`, ['22:16 1호기 선적 시작', `22:16에 ${A} 1호기 선적 시작`, '1호기 22:16 선적 시작했어', '어제 22:16 1호기 선적 시작'], NOWS[0], { aw: {}, f: (v) => { v.reports = {}; } });
    { const a = say('22시 시작', NOWS[0]), b = say('2호기 23:15 3호기 23:20 시작', NOWS[0]), c = say('1호기 09시 30분 시작', NOWS[0]); ok('작업 시작 시각 말은 그대로(보고 아님)', !a.wr && !b.wr && !c.wr && a.p.startSet && b.p.startSet.cranes.length === 2 && c.p.startSet, [a.p.startSet, b.p.startSet, c.p.startSet]); }
    //  진행 표시 — 말한 때로 · 이미 뒤에 다른 보고가 있으면 보고만
    { const s = say('04:15 1호기 선적 완료', NOWS[2]); ok('완료 — 진행 표시가 지워진다', s.aw['1호기'].loading === null); }
    { const s = say('02:10 1호기 선적 중단 야식', NOWS[2], { f: (v) => { v.reports[T('2026-12-24 02:40')] = { type: 'work_status', action: 'loading_resume', mode: 'loading', equip: '1호기', by: A, ts: T('2026-12-24 02:40') }; }, aw: { '1호기': { loading: { status: 'running', mode: 'loading', startedAt: T('2026-12-23 22:18'), resumedAt: T('2026-12-24 02:40') } } } }); ok('이미 재개한 뒤 늦게 알린 중단 — 보고만 남고 지금 진행 표시는 그대로', s.rep.length === 1 && hm(s.rep[0].saidAt) === '24 02:10' && s.aw['1호기'].loading.status === 'running', s.pl); }
    ok('카톡 읽기도 같은 판정 — 선적종료는 완료 · 선적중단 야간종료는 중단', (() => { const f = (b) => (Q.parseKakaoWorkLog(`2026년 12월 24일 오전 4:20, 김철수 : ${b}`, { baseYear: 2026 }) || {}).items || []; const a = f('2호기 선적종료'), b = f('2호기 04:30 선적중단 야간종료'); return (!a.length || /done$/.test(a[0].action)) && (!b.length || /pause$/.test(b[0].action)); })());
  }

  part('[5] 장비교체 · 이동 사유');
  {
    same(`24 01:00 ${A} 1호기 철수(장비교체)`, ['01:00 1호기 장비교체', '1호기 01:00 장비교체', '1호기 장비교체 01:00', `${A} 01:00 1호기 장비교체했어`, '새벽 1시에 1호기 크레인 교체']);
    { const m = say('01:00 1호기 장비교체', NOWS[0]).rep[0], b = M.craneMoveReportOf({ kind: 'withdraw', equip: '1호기', reason: '장비교체', vsl: 'ATPR', inspector: A }); ok('작업 보고 창 «장비교체» 단추와 같은 기록(종류·호기·사유)', ['type', 'kind', 'equip', 'to', 'reason'].every((k) => m[k] === b[k]) && /사유: 장비교체/.test(m.message), [m, b]); }
    same(`24 01:00 ${A} 1호기→3호기 이동(장비교체)`, ['1호기에서 3호기로 01:00 장비교체', '01:00 1호기에서 3호기로 장비교체', '1호기 01:00 3호기로 장비교체', `${A} 1호기에서 3호기로 장비교체 01:00`]);
    same(`24 04:21 ${A} 1호기 철수(장비고장)`, ['04:21 1호기 장비고장으로 철수', '1호기 04:21 장비고장으로 철수', '1호기 장비고장 철수 04:21']);
    { const s = say('1호기 장비교체', NOWS[0]).rep[0]; ok('시각 없는 «1호기 장비교체» 도 같은 기록 · 지금', s && s.kind === 'withdraw' && s.reason === '장비교체' && !s.saidAt, s); }
  }

  part('[6] 검수원 교대');
  {
    const plan = (q, now = NOWS[0], f) => { clock = T(now); const v = ship(clock, f); const p = Q.parseNaturalQuery(`미르야 ${q}`, { names: U.crewNamesOf(v.info) }); const tc = p.crewSet && p.crewSet.timed; const r = tc ? TC.timedCrewPlanOf(tc, clock, v.info) : null; return { p, tc, r, v, txt: tc ? TC.timedCrewText(tc, 'ATPR', clock, v.info) : '' }; };
    const g = (q, now, f) => { const x = plan(q, now, f); return !x.tc ? '못 읽음' : !x.r.ok ? `? ${x.r.why}` : x.r.items.map((i) => `${hm(i.ms)} ${i.no}호기 ${i.from}→${i.name}`).join(); };
    const want = `24 01:00 1호기 ${A}→${C3}`;
    const qs = [`01:00 1호기 ${A} ${C3} 교대`, `1호기 01:00 ${A} ${C3} 교대`, `1호기 ${A} ${C3} 교대 01:00`, `01:00 ${A}에서 ${C3}으로 1호기 교대`, `1호기 ${A}에서 ${C3}으로 교대 01:00`, `1호기 01:00 ${C3}으로 교대`, `01:00 1호기 ${C3}으로 교대`, `01:00 ${C3} 1호기 ${A}과 교대`, `${C3} 1호기 01:00 ${A}과 교대`, `새벽 1시 1호기 ${A} ${C3} 교대했어`, `01:00 1호기 ${C3} ${A} 교대`, `ATPR 01:00 1호기 ${A} ${C3} 교대`, `ATPR 2657W 1호기 ${A}에서 ${C3}으로 01:00 교대`];
    const miss = qs.map((q) => [q, g(q)]).filter(([, x]) => x !== want); ok(`${want} ← ${qs.length}가지 말`, !miss.length, miss);
    ok('둘 다 등록에 없으면 묻는다', /^\? /.test(g('01:00 1호기 이영희 박영수 교대')), g('01:00 1호기 이영희 박영수 교대'));
    ok('등록과 거꾸로 말하면 묻는다', /^\? /.test(g(`01:00 ${C3}에서 ${A}으로 1호기 교대`)), g(`01:00 ${C3}에서 ${A}으로 1호기 교대`));
    { const x = plan('01:00 1호기 이영희 박영수 교대'); ok('묻는 말에 까닭 · 안 적었다', /아직 적지 않았어요/.test(x.txt), x.txt); }
    ok('교대 말은 작업보고·이동으로 안 읽힌다', qs.every((q) => { const p = plan(q).p; return !p.workRep && !p.moveSet && !p.pauseSet; }));
    { const x = plan(`1호기 ${C3}`); ok('시각 없는 등록 말은 그대로', !x.tc && x.p.crewSet && x.p.crewSet.crew.length === 1, x.p.crewSet); }
    { const x = plan(qs[0]); const info = clone(x.v.info); info.crewPoolLog = Object.fromEntries(x.r.items.map((i) => [`${i.ms}_${i.no}`, { at: i.ms, equip: `${i.no}호기`, name: i.name, from: i.from }])); for (const k of x.r.keep) info.craneCrew[NIGHT][`${k.no}호기`].at = x.r.shiftStart; ok('교대 뒤 01:30 은 바뀐 사람 · 00:30 은 앞사람', U.crewNameAt(info, T('2026-12-24 01:30'), '1호기') === C3 && U.crewNameAt(info, T('2026-12-24 00:30'), '1호기') === A, [U.crewNameAt(info, T('2026-12-24 01:30'), '1호기'), U.crewNameAt(info, T('2026-12-24 00:30'), '1호기')]); }
  }

  //  읽는 곳들 — 검수원 수 · 상황판 · 홈 작업 베이 · 미르 갱 수
  const seen = (v, now) => { const t = typeof now === 'string' ? T(now) : now; clock = t; const rows = U.craneBoardOf(v, [], null, t, {}); const sp = U.craneBoardSplit(rows, t, undefined, U.termFinishedCranesOf(v.info, t), U.craneMoveStateOf(v)); const wb = Q.workBaysOf(v, 'loading', t), R = Q.recentPaceOf(v, t);
    return { rows, sp, act: sp.active.map((c) => c.no).sort().join(), out: sp.stopped.filter((c) => c.withdrawn).map((c) => c.no).join(), at: sp.stopped.filter((c) => c.withdrawn).map((c) => hm(c.moveAt)).join(), head: U.crewHeadOf(v, t).n, home: [...new Set([...wb.now.values()].flat().map((x) => x.no))].sort().join(), pace: R ? R.equips.join() : '', R }; };
  part('[7] 철수한 때부터 모두 같은 답(여섯 지금)');
  for (const now of NOWS) {
    const v0 = ship(T(now)), b = seen(v0, now), { v } = say('04:21 1호기 철수 2호기로 이동', now), a = seen(v, now);
    ok(`${now} — 1호기는 철수(04:21) · 검수원 1명 · 홈·미르 갱에 1호기 없음`, a.out === '1' && a.at === '24 04:21' && a.act === '2' && a.head === 1 && !/1/.test(a.home) && !/1호기/.test(a.pace), { a: [a.act, a.out, a.at, a.head, a.home, a.pace], b: [b.act, b.out, b.head, b.home, b.pace] });
    ok(`${now} — 완료 대수는 그대로`, a.rows.reduce((x, c) => x + c.done, 0) === b.rows.reduce((x, c) => x + c.done, 0), [a.rows.map((c) => [c.no, c.done]), b.rows.map((c) => [c.no, c.done])]);
  }
  {
    const now = '2026-12-24 08:15', { v } = say('04:21 1호기 철수 2호기로 이동', now), v0 = ship(T(now)), a = seen(v, now), b = seen(v0, now);
    const pn = (x) => Q.paceNowOf(Q.voyageDoneAts(x), x.info, x, T(now)); const p1 = pn(v), p0 = pn(v0);
    ok('08:15 — 시간당 속도·끝나는 시각도 1갱으로(앞 판은 철수를 말해도 1호기로 셈)', p1.gangs === 1 && a.R && a.R.gangs === 1 && a.R.equips.join() === '2호기' && Math.abs(p1.perHour - p1.perGangHour * p1.gangs) < 1e-9, { after: [p1.gangs, p1.perHour], before: [p0.gangs, p0.perHour, b.pace] });
    const early = seen(say('04:21 1호기 철수 2호기로 이동', now).v, '2026-12-24 04:15'); ok('철수 전(04:15)에는 두 호기가 일하던 것으로', /1호기/.test(early.pace) || early.act === '1,2', [early.act, early.pace]);
  }

  part('[8] 동방 — 짐작 호기가 철수를 풀지 않는다');
  {
    const N9 = '2026-12-24 09:13', { v } = say('04:21 1호기 철수 2호기로 이동', N9), keep = JSON.stringify(v.loading.completed), a = seen(v, N9);
    ok('07:58~08:24 에 1호기라고 붙은 16대는 2호기 줄로 읽는다 · 저장값은 그대로', JSON.stringify(v.loading.completed) === keep && a.rows.find((c) => c.no === 1).done === ship(T(N9)).info.qcWork.QC101.lodDone - 16 || a.rows.find((c) => c.no === 1).lastAt < T('2026-12-24 04:21'), a.rows.map((c) => [c.no, c.done, hm(c.lastAt)]));
    ok('1호기 마지막 작업은 04:21 앞', (a.rows.find((c) => c.no === 1) || { lastAt: 0 }).lastAt < T('2026-12-24 04:21'), a.rows.map((c) => [c.no, hm(c.lastAt)]));
    const doneBy = (at, by, eq) => (x) => { x.loading.completed.ZZZU0000001 = { at: T(at), by, equip: eq }; x.loading.ediContainers.ZZZU0000001 = { cn: 'ZZZU0000001', bay: '14', row: '01', tier: '82', pol: 'KRPTK' }; };
    { const w = say('04:21 1호기 철수 2호기로 이동', '2026-12-24 04:32').v; const x = ship(T(N9)); x.reports = { ...x.reports, ...w.reports }; doneBy('2026-12-24 09:05', A, '1호기')(x); const s = seen(x, N9); ok('사람이 1호기로 찍은 완료(09:05)로는 풀린다', !s.out && /1/.test(s.act), [s.act, s.out]); }
    { const x = clone(v); clock = T('2026-12-24 09:14'); const r = say('1호기 복귀', '2026-12-24 09:14', { v: x }); const s = seen(r.v, '2026-12-24 09:14'); ok('복귀 보고로 풀린다', !s.out && /1/.test(s.act), [s.act, s.out]); }
    { const x = clone(v); const r = say('09:00 1호기 복귀', '2026-12-24 09:14', { v: x }); const s = seen(r.v, '2026-12-24 09:14'); ok('시각 붙인 복귀(09:00)로 풀린다', !s.out && hm(U.craneLeftSpansOf(r.v)[0].until) === '24 09:00', U.craneLeftSpansOf(r.v)); }
    { const x = clone(v); x.info.craneCrew['12-24 주간'] = { '1호기': { name: C3, at: T('2026-12-24 07:50'), by: C3 } }; const s = seen(x, N9); ok('다음 조에 사람이 1호기 검수원을 등록했으면 그 조부터 다시 일하는 호기', !s.out, [s.act, s.out]); x.info.craneCrew['12-24 주간']['1호기'].src = 'follow'; ok('자동으로 따라온 등록으로는 안 풀린다', seen(x, N9).out === '1'); }
    { const x = clone(v); x.info.pier = 'PCTC'; for (const c of Object.values(x.loading.completed)) if (c.src === 'term' && c.at < T('2026-12-24 04:21')) c.at = c.at; ok('PCTC 는 터미널이 준 호기 실적으로 풀린다(지금 규칙)', U.voyagePierOf(x.info) === 'PCTC' ? (() => { const y = say('04:21 1호기 철수 2호기로 이동', '2026-12-24 04:32').v; const z = ship(T(N9)); z.info.pier = 'PCTC'; z.reports = { ...z.reports, ...y.reports }; return !seen(z, N9).out; })() : true); }
    ok('철수를 안 알렸으면 짐작 호기도 5.67-01 그대로(PNCT)', U.pnctCraneEyeOf(ship(T(N9))) === null);
  }

  part('[9] 시각을 붙여 다시 말하면 바로잡힌다 — 두 건이 아니다');
  {
    const a = say('1호기 철수', '2026-12-24 09:12'), b = say('04:21 1호기 철수', '2026-12-24 09:13', { v: a.v });
    const mv = Object.values(b.v.reports).filter((r) => r.type === 'crane_move');
    ok('한 건만 남고 있었던 때가 04:21 · 적은 때는 처음 그대로 · 처음 값과 고친 내력', mv.length === 1 && hm(mv[0].saidAt) === '24 04:21' && mv[0].ts === T('2026-12-24 09:12') && mv[0].orig && mv[0].edits.length === 1 && /시각: 12\. 24\. 04:21/.test(mv[0].message), mv);
    ok('바로잡았다고 말한다 · 고친 줄에 시각', /09:12 로 적은 보고를 바로잡았어요/.test(b.pl.readback) && /시각 09:12.*04:21/.test(U.reportEditSummary(mv[0].edits[0].from, mv[0].edits[0].to)), [b.pl.readback, U.reportEditSummary(mv[0].edits[0].from, mv[0].edits[0].to)]);
    const cnt = (v, now) => (U.equipReportBoard(Object.values(v.reports), T(now) - 86400000) || []); const c1 = JSON.stringify(cnt(b.v, '2026-12-24 09:13')); ok('호기별 집계에도 철수 한 번', (c1.match(/"withdraw":1/g) || []).length === 1 && !/"withdraw":2/.test(c1), c1.slice(0, 400));
    { const c = say('04:21 1호기 철수 2호기로 이동', '2026-12-24 09:14', { v: b.v }); const m = Object.values(c.v.reports).filter((r) => r.type === 'crane_move'); ok('간 호기를 덧붙여 다시 말하면 그 한 건에 더해진다', m.length === 1 && m[0].to === '2호기' && m[0].edits.length === 2, m); const d = say('04:21 1호기 철수 2호기로 이동', '2026-12-24 09:15', { v: c.v }); ok('똑같이 또 말하면 이미 적혀 있다고', !d.rep.length && /이미 적혀 있어요/.test(d.pl.ask), d.pl); }
    { const x = say('1호기 철수 05:10 으로 고쳐', '2026-12-24 09:16', { v: clone(b.v) }); const m = Object.values(x.v.reports).filter((r) => r.type === 'crane_move'); ok('틀린 시각은 «고쳐» 라고 말하면 새 시각으로', m.length === 1 && hm(m[0].saidAt) === '24 05:10', m); }
    { //  남이(단추로) 적은 철수 — 고칠 수는 없고 새 보고가 대신한다
      const v = ship(T('2026-12-24 09:13')); v.reports[T('2026-12-24 09:00')] = { type: 'crane_move', kind: 'withdraw', equip: '1호기', to: '2호기', by: B2, via: 'button', reason: '철수', ts: T('2026-12-24 09:00'), message: 'x' };
      const s = say('1호기 철수 04:21 로 고쳐', '2026-12-24 09:13', { v }); const c = JSON.stringify(cnt(s.v, '2026-12-24 09:13')); const e = seen(s.v, '2026-12-24 09:13');
      ok('남의 보고는 그대로 두고 새 시각이 이긴다 · 세는 것은 한 건', s.rep.length === 1 && s.rep[0].fixOf === String(T('2026-12-24 09:00')) && s.rep[0].to === '2호기' && e.at === '24 04:21' && (c.match(/"withdraw":1/g) || []).length === 1 && M.withdrawnCranesOf(s.v).length === 1, [s.rep, e.at, c.slice(0, 300)]); }
    { const v = ship(T('2026-12-24 09:13'), (x) => { for (const [k, r] of Object.entries(FX.reports)) x.reports[k] = clone(r); }); const s = say('04:21 1호기 철수 2호기로 이동', '2026-12-24 09:13', { v }); ok('실제로 04:21 에 단추로 적힌 배에서 또 말하면 «이미 적혀 있어요»', !s.rep.length && /이미 적혀 있어요/.test(s.pl.ask), s.pl); }
    { const s0 = say('1호기 선적 완료', '2026-12-24 09:12'), s = say('04:15 1호기 선적 완료', '2026-12-24 09:13', { v: s0.v, aw: s0.aw, keepAw: true }); const m = Object.values(s.v.reports).filter((r) => r.action === 'loading_done'); ok('완료도 시각을 붙여 다시 말하면 한 건', m.length === 1 && hm(m[0].saidAt) === '24 04:15', m); }
    { const s0 = say('1호기 콘박스 20자 3개', '2026-12-24 09:12'), s = say('03:12 1호기 콘박스 20자 3개', '2026-12-24 09:13', { v: s0.v }); const m = Object.values(s.v.reports).filter((r) => r.type === 'conbox'); ok('콘박스도 방금 적은 것의 시각을 바로잡는다', m.length === 1 && hm(m[0].saidAt) === '24 03:12', m); }
    { const s0 = say('1호기 14번 베이 해치 닫았어 2장', '2026-12-24 09:12'), s = say('03:12 1호기 14번 베이 해치 닫았어 2장', '2026-12-24 09:13', { v: s0.v }); const m = Object.values(s.v.reports).filter((r) => r.type === 'hatch'); ok('해치도', m.length === 1 && hm(m[0].saidAt) === '24 03:12' && m[0].panelCount === 2, m); }
    { const s0 = say('강풍으로 작업 중단', '2026-12-24 09:12'); const v = s0.v; clock = T('2026-12-24 09:13'); const p = Q.parseNaturalQuery('미르야 09:05 강풍으로 작업 중단'); const pl = P.planMirWorkReport(P.mirReportOf(p), { voyageKey: VK, voyage: v, activeWork: {}, inspectors: {}, relayBy: '박영수', nowMs: clock, paused: Q.workPauseOf(v, clock) }); ok('배 전체 멈춤도 바로잡는다', pl.writes && pl.writes.length === 1 && pl.writes[0].fix && hm(pl.writes[0].fix.next.saidAt) === '24 09:05', pl); }
    { //  ATPR 2657W 04:30 «야간작업 종료» 가 이미 있는데 사유만 다르게 말한 것 — 두 건이 되지 않는다
      const real = (x) => { for (const [k, r] of Object.entries(FX.reports)) x.reports[k] = clone(r); }, paused = { '2호기': { loading: { status: 'paused', mode: 'loading', pauseReason: '야간작업 종료', pausedAt: T('2026-12-24 04:30') } } };
      const cntP = (v) => Object.values(v.reports).filter((r) => r.action === 'loading_pause').length;
      for (const [nm, aw] of [['중단 표시가 있을 때', paused], ['중단 표시가 없을 때', {}]]) for (const q of ['2호기 04:30 선적중단 야간종료', `${B2} 04:30 2호기 선적중단 야간종료`, '2호기 04:32 선적중단 야간종료']) { const s = say(q, '2026-12-24 09:13', { v: ship(T('2026-12-24 09:13'), real), aw }); ok(`실제 배 — «${q}» 는 이미 적혀 있다고 말하고 안 적는다(남의 보고 · ${nm})`, !s.rep.length && cntP(s.v) === 1 && /이미 (?:적혀 있어요|중단 중이에요)/.test(s.pl.ask), s.pl); }
      { const s = say('2호기 04:30 선적중단 야간종료', '2026-12-24 09:13', { v: ship(T('2026-12-24 09:13'), real), aw: paused, me: A }); const r = Object.values(s.v.reports).find((x) => x.action === 'loading_pause'); ok('그 보고를 보낸 사람이 말하면 사유를 바로잡는다 — 한 건 · 글·진행 표시도', cntP(s.v) === 1 && r.reason === '야간종료' && /사유: 야간종료$/.test(r.message) && s.aw['2호기'].loading.pauseReason === '야간종료' && r.orig.reason === '야간작업 종료' && hm(r.saidAt) === '24 04:30', [r, s.pl]); }
      //  보낸 사람이 조 등록과 다른 보고(04:30 2호기 — 보낸 사람 홍길동 · 조 등록 김철수)를 바로잡으면 되읽기도 홍길동
      { const s = say('2호기 04:30 선적중단 야간종료', '2026-12-24 09:13', { v: ship(T('2026-12-24 09:13'), real), aw: paused, me: A }); ok('바로잡기 되읽기의 이름 = 저장된 이름(작업 상태)', s.rep[0].by === A && s.pl.by === A && new RegExp(`^📝 ATPR 04:30 ${A} 2호기 선적 중단`).test(s.pl.readback) && !s.pl.readback.includes(B2), s.pl.readback); }
      { const v = ship(T('2026-12-24 09:13'), noRep); v.reports[T('2026-12-24 08:00')] = { type: 'external_pause', reason: '강풍 대기', by: B2, via: 'mir', relayBy: '박영수', ts: T('2026-12-24 08:00'), saidAt: T('2026-12-24 03:00'), message: 'x' };
        const s = say('03:00 우천으로 작업 중단', '2026-12-24 09:13', { v: clone(v) }); ok('배 전체 멈춤 — 사유 바로잡기도 저장된 이름', s.rep.length === 1 && s.rep[0].by === B2 && s.pl.by === B2 && s.pl.readback.includes(`03:00 ${B2} 작업 중단`), s.pl.readback);
        clock = T('2026-12-24 09:13'); const x = clone(v), p = Q.parseNaturalQuery('미르야 강풍으로 작업 중단 02:50로 고쳐'), pl = P.planMirWorkReport(P.mirReportOf(p), { voyageKey: VK, voyage: x, activeWork: {}, inspectors: {}, relayBy: '박영수', nowMs: clock, paused: { reason: '강풍 대기', ts: T('2026-12-24 03:00') } }); ok('배 전체 멈춤 — 시각 바로잡기도 저장된 이름', pl.writes && pl.writes[0].fix.next.by === B2 && pl.by === B2 && pl.readback.includes(`02:50 ${B2} 작업 중단`), pl); }
      { const v = ship(T('2026-12-24 09:13'), noRep); v.reports[T('2026-12-24 09:00')] = { type: 'crane_move', kind: 'withdraw', equip: '1호기', to: '', by: B2, via: 'button', reason: '철수', ts: T('2026-12-24 09:00'), message: 'x' }; const s = say('1호기 철수 04:21 로 고쳐', '2026-12-24 09:13', { v, me: B2 }); ok('호기 이동 — 단추로 보낸 내 보고를 바로잡아도 저장된 이름', s.rep.length === 1 && s.rep[0].by === B2 && s.pl.readback.includes(`04:21 ${B2} 1호기 철수`), [s.rep, s.pl.readback]); }
      { const s0 = say('2호기 04:30 선적중단 야간작업 종료', '2026-12-24 09:12', { f: noRep }), s = say('2호기 04:30 선적중단 야간종료', '2026-12-24 09:13', { v: s0.v, aw: s0.aw, keepAw: true }); ok('미르에게 말한 것도 사유만 바뀐다', cntP(s.v) === 1 && s.rep[0].reason === '야간종료' && /바로잡았어요/.test(s.pl.readback), s.pl); }
      { const s0 = say('2호기 02:10 선적중단 야식', '2026-12-24 09:12', { f: noRep }), s = say('2호기 04:30 선적중단 야간종료', '2026-12-24 09:13', { v: s0.v, aw: {} }); ok('두 시간 넘게 떨어진 다른 중단은 따로 적는다', cntP(s.v) === 2, s.pl); }
      { const s0 = say('03:00 강풍으로 작업 중단', '2026-12-24 09:12', { f: noRep }), s = say('03:00 우천으로 작업 중단', '2026-12-24 09:13', { v: s0.v }); const e = Object.values(s.v.reports).filter((r) => r.type === 'external_pause'); ok('배 전체 멈춤도 같은 분이면 사유만 바뀐다', e.length === 1 && e[0].reason === '악천후(우천)' && /사유: 악천후\(우천\)/.test(e[0].message), e); const s2 = say('03:00 안개로 작업 중단', '2026-12-24 09:14', { v: s.v, me: C3 }); ok('남이 적은 것이면 이미 적혀 있다고', !s2.rep.length && /이미 적혀 있어요/.test(s2.pl.ask), s2.pl); }
      { const s = say('04:21 1호기 장비고장으로 철수', '2026-12-24 09:13', { v: ship(T('2026-12-24 09:13'), real) }); ok('철수도 같은 분에 사유만 다르면 두 건이 되지 않는다', !s.rep.length && /이미 적혀 있어요/.test(s.pl.ask), s.pl); }
    }
    { const w = say('04:21 1호기 철수', '2026-12-24 09:12'); const s = say('03:00 1호기 복귀', '2026-12-24 09:13', { v: w.v }); ok('철수보다 앞선 복귀는 묻는다', !s.rep.length && /복귀가 그보다 앞/.test(s.pl.ask), s.pl); }
    { const a1 = say('1호기 철수', '2026-12-24 09:12'); const s = say('1호기 철수', '2026-12-24 09:15', { v: a1.v }); ok('시각 없는 같은 말 10분 안 되풀이는 다시 안 적는다', !s.rep.length && /이미 적혀 있어요/.test(s.pl.ask), s.pl); }
    { const s = say('04:21 1호기 철수', '2026-12-24 09:13', { f: (v) => { v.loading.completed.ZZZU0000001 = { at: T('2026-12-24 06:10'), by: A, equip: '1호기' }; } }); ok('그 뒤 1호기로 다시 일한 기록이 있으면 그렇다고 말한다', /06:10 에 1호기로 다시 일한 기록/.test(s.pl.readback), s.pl.readback); }
  }

  part('[10] 안 적는 말 · 다른 기능');
  {
    const no = ['몇 시에 1호기 철수했어?', '1호기 언제 철수했어', '1호기 04:21에 철수했나', '1호기 04:21 철수했어요?', '1호기 04:21 철수 안 했어요 맞죠?', '1호기 05:30 철수 예정', '1호기 철수 예정', '1호기 이따 철수할게', '04:21에 1호기 철수할 거야', '1호기 04:21 철수했대', '포맨이 1호기 04:21 철수했다더라', '1호기 04:21 철수하라고 했어',
      '1호기 04:21 아직 철수 안 했어', '2호기 04:30 선적 중단 예정', '2호기 04:30 선적 중단했대', '2호기 04:30 선적 완료했어?', '04:30 2호기 선적 완료 아직', '1호기 04:15 선적 완료했다더라', '01:00 1호기 장비교체 예정', '1호기 장비교체했어?', '1호기 콘박스 몇 개', '14번 베이 해치 닫았어?', '1호기 누구야', '1호기 몇 대 했어', '철수 뜻이 뭐야', '1호기 철수 04:21 맞아?'];
    const miss = no.map((q) => { const s = say(q, NOWS[2]); return s.wr && s.wr.move !== 'cancel' && (s.rep.length || (s.pl && s.pl.writes)) ? `${q} → ${s.rep.map(line)}` : ''; }).filter(Boolean); ok(`물음·부정·예정·남의 말 ${no.length}가지는 안 적는다`, !miss.length, miss);
    const other = ['4721 어디', '2호기 몇 대 했어', '14번 베이 정리해줘', '이 배 몇 시에 끝나', '날씨 어때', '리퍼 몇 대', '04:21 이후 몇 대 했어', '20풀 몇 대', '선적 얼마나 남았어', '1호기 어느 베이야', '야식 시간 몇 시야', '미르야 안녕', '3426 온도', '홍길동 몇 개 했어', '점심 뭐 먹지', '도선 몇 시야', '14번 베이 몇 대 남았어'];
    const m2 = other.filter((q) => { const p = Q.parseNaturalQuery(q); return P.mirReportOf(p); }); ok(`조회 말 ${other.length}가지는 보고로 안 읽힌다`, !m2.length, m2);
    ok('다른 배로 옮김(5.14)은 그대로 · 이 배 보고로 안 적는다', ['2호기 04:00 KSKM으로 이동', '04:00 2호기 KSKM으로 이동했어'].every((q) => { const p = Q.parseNaturalQuery(q); return p.moveSet && p.moveSet.kind === 'ship' && p.moveSet.hh === '04' && !P.mirReportOf(p); }));
    ok('«1호기 철수 안 했어» 는 철수 취소', say('1호기 철수 안 했어', NOWS[2]).wr.move === 'cancel');
    ok('기록 말은 모델·별칭으로 안 넘어간다(isWriteParse)', ['04:21 1호기 철수', '1호기 04:15 선적 완료', '03:00 강풍으로 작업 중단', '01:00 1호기 장비교체'].every((q) => Q.isWriteParse(Q.parseNaturalQuery(q))));
  }

  ok('여기까지 말한 모든 보고 — 되읽기의 이름이 저장되는 이름과 같다', !nameMiss.length, nameMiss.slice(0, 4));

  //  앞서 말한 보고를 얹은 채 그 뒤 시각의 배로(실적은 그 시각까지)
  const later = (v, now, f) => { const x = ship(T(now), f); for (const [k, r] of Object.entries(v.reports)) if (!x.reports[k] || r.type === 'crane_move') x.reports[k] = clone(r); return x; };
  const seq = (list, o = {}) => { let v = o.v || null, aw = clone(o.aw || RUN), last = null; for (const [q, now] of list) { v = v ? later(v, now, o.f) : ship(T(now), o.f); last = say(q, now, { v, aw, keepAw: true, me: o.me, insp: o.insp }); v = last.v; aw = last.aw || aw; } return last; };
  const moves = (v) => Object.values(v.reports).filter((r) => r.type === 'crane_move'), pauses = (v) => Object.values(v.reports).filter((r) => /_pause$/.test(r.action || '')).map(line);

  part('[11] 02c — 검수 1차 «부» 열여섯 가지');
  Date.now = () => clock;
  {
    const N9 = '2026-12-24 09:13', board = (v, now) => { clock = T(now); const b = U.craneBoardSplit(U.craneBoardOf(v, [], null, clock, {}), clock, undefined, U.termFinishedCranesOf(v.info, clock), U.craneMoveStateOf(v)); return { on: b.active.map((c) => Number(c.no)).sort().join(','), out: b.stopped.filter((c) => c.withdrawn).map((c) => Number(c.no)).sort().join(','), last: hm(Math.max(0, ...b.active.map((c) => c.lastAt || 0))), n: U.crewHeadOf(v, clock, 0).n, bay: b.active.map((c) => c.bay).join(','), pace: Q.recentPaceOf(v, clock) }; };

    //  가 1 — 일하는 호기가 하나도 안 남았는데 실적이 이어진다
    { const s = seq([['04:21 1호기 철수 2호기로 이동', '2026-12-24 04:40'], ['04:30 2호기 철수', '2026-12-24 04:40']]), a = board(later(s.v, '2026-12-24 08:15'), '2026-12-24 08:15'), b = board(later(s.v, N9), N9), o = board(ship(T(N9)), N9);
      ok('1 — 두 호기 모두 철수 뒤 아침 실적이 이어지면 그 호기는 다시 일한다(08:15)', a.on === '1' && a.out === '2' && a.last === '24 08:13' && a.n === 1 && !!a.pace, a);
      ok('1 — 09:13 에도 마지막 시각·베이·속도가 앞 판(보고 없음)보다 나쁘지 않다 · 검수원 1명', b.last === '24 09:12' && b.n === 1 && /20/.test(b.bay) && !!b.pace && o.last === b.last, [b, o]);
      const c = later(s.v, '2026-12-24 04:41', (v) => { v.loading.completed.ZZZU0000009 = { at: T('2026-12-24 04:41'), by: '', src: 'term', equip: '2호기' }; }); const m = board(c, '2026-12-24 04:42'); ok('1 — 철수를 말한 바로 뒤에 늦게 올라온 한 대는 «이어서 일한다» 는 증거가 아니다', U.craneMoveStateOf(c).get(2).until === Infinity && m.n >= 1, m); }
    //  가 2 — 다음 조가 두 호기로 함께 일한다(OBWH 2791E 고정본에 철수를 얹는다)
    { const V0 = JSON.parse(fs.readFileSync(path.join(HERE, 'tools/fixtures/mytoday501_real.json'), 'utf8')).voyages.OBWH_2791E, ats = ['discharge', 'loading'].flatMap((m) => Object.values((V0[m] || {}).completed || {})).filter((c) => c && c.at).map((c) => ({ at: Number(c.at), no: U.crewCraneNo(c.equip) })).sort((x, y) => x.at - y.at);
      const t0 = ats[Math.floor(ats.length / 3)].at, w = { ...clone(V0), reports: { [t0]: { type: 'crane_move', kind: 'withdraw', equip: '1호기', to: '2호기', by: A, via: 'mir', reason: '철수', ts: t0 } } }, end = t0 + 90 * 60000, x = clone(w); for (const m of ['discharge', 'loading']) for (const [cn, c] of Object.entries((x[m] || {}).completed || {})) if (c.at > end) delete x[m].completed[cn];
      const sp = U.craneLeftSpansOf(x).find((q) => q.no === 1), cnt = (v, no) => { const eye = U.pnctCraneEyeOf(v); return ['discharge', 'loading'].flatMap((m) => Object.values((v[m] || {}).completed || {})).filter((c) => c.at > end - 3600000 && c.at <= end && (eye ? eye.of(U.crewCraneNo(c.equip), Number(c.at)) : U.crewCraneNo(c.equip)) === no).length; }, y = { ...clone(x), reports: {} };
      ok('2 — OBWH 2791E: 두 호기가 번갈아 이어지면 겹침이 시작된 때부터 돌아온 것 — 30분 안에 풀리고 그 뒤 한 시간 두 줄이 앞 판과 같다', sp && sp.until - t0 < 30 * 60000 && cnt(x, 1) === cnt(y, 1) && cnt(x, 2) === cnt(y, 2) && cnt(x, 1) > 20, [sp && (sp.until - t0) / 60000, cnt(x, 1), cnt(y, 1), cnt(x, 2), cnt(y, 2)]);
      const p = U.craneLeftSpansOf(x).length && board(x, new Date(end + 9 * 3600000).toISOString().slice(0, 16).replace('T', ' ')); ok('2 — 상황판도 두 갱', p.on === '1,2' && !p.out, p);
      const s = seq([['04:21 1호기 철수 2호기로 이동', '2026-12-24 04:40']]), m = board(later(s.v, N9), N9); ok('2 — ATPR 아침(07:58~08:24 · 08:26~09:01 · 09:06~)은 한 번도 안 겹친다 — 1명 · 2호기 그대로', m.on === '2' && m.out === '1' && m.n === 1, m);
      //  한 호기가 베이를 세 번 옮긴 모양(번갈음 셋)은 돌아온 것이 아니다
      const one = later(s.v, N9, (v) => { [['06:00', 1], ['06:05', 1], ['06:12', 2], ['06:20', 1], ['06:27', 2], ['06:33', 2]].forEach(([h, no], i) => { v.loading.completed[`ZZZU000010${i}`] = { at: T(`2026-12-24 ${h}`), by: '', src: 'term', equip: `${no}호기` }; }); }); ok('2 — 번갈음 세 번까지는 한 호기가 베이를 옮긴 것으로 본다', U.craneLeftSpansOf(one).find((q) => q.no === 1).until === Infinity, U.craneLeftSpansOf(one)); }
    //  가 3 — 취소는 없던 일 · 복귀와 다르다
    { const s = seq([['04:21 1호기 철수', N9], ['1호기 철수 취소', N9]]), a = board(s.v, N9), o = board(ship(T(N9)), N9); ok('3 — 철수 취소 뒤 상황판·검수원 수가 보고 전과 같다', JSON.stringify(a) === JSON.stringify(o) && a.on === '1,2' && moves(s.v).length === 2, [a, o]);
      ok('3 — 취소한 철수는 장비별 보고 판에서도 세지 않는다', !U.equipReportBoard(Object.entries(s.v.reports).map(([k, r]) => ({ ...r, voyageKey: VK, ts: Number(r.ts || k) })), { [VK]: s.v }, T(N9) - 60000).rows.some((r) => r.cells.some((c) => c.s && Object.keys(c.s.craneMove || {}).length)));
      const r = seq([['04:21 1호기 철수', N9], ['1호기 복귀', N9]]); ok('3 — 복귀는 그때부터다(철수는 남는다)', U.craneLeftSpansOf(r.v).length === 1 && hm(U.craneLeftSpansOf(r.v)[0].until) === '24 09:13'); }
    //  가 4 — 다시 일한 뒤의 두 번째 철수
    { const s = seq([['22:40 1호기 철수', '2026-12-23 22:41'], ['04:21 1호기 철수 2호기로', '2026-12-24 04:40']]); ok('4 — 22:40 철수 → 다시 일함 → 04:21 철수는 새 철수다(22:40 은 남는다)', moves(s.v).map((r) => hm(r.saidAt)).join() === '23 22:40,24 04:21' && line(s.rep[0]) === `24 04:21 ${A} 1호기→2호기 철수` && U.craneLeftSpansOf(s.v).length === 2, moves(s.v).map(line));
      const t = seq([['04:10 1호기 철수', '2026-12-24 04:22'], ['04:21 1호기 철수', '2026-12-24 04:23']], { f: (v) => { for (const c of Object.values(v.loading.completed)) if (c.equip === '1호기' && c.at > T('2026-12-24 04:09')) c.equip = '2호기'; } }); ok('4 — 사이에 다시 일한 증거가 없으면 같은 철수다 — 새로 적지도 바꾸지도 않는다(02d)', moves(t.v).length === 1 && hm(moves(t.v)[0].saidAt) === '24 04:10' && /04:10 .*이미 적혀 있어요/.test(t.pl.ask), [moves(t.v).map(line), t.pl]); }

    //  나 5 — 이동 보고를 따라간다
    { const mv = ['04:21 1호기 철수 2호기로', '2026-12-24 04:22'];
      ok('5 — 옮긴 사람의 이름만 말하면 옮긴 호기', line(seq([mv, [`${A} 04:30 선적 중단 야간작업 종료`, '2026-12-24 04:31']], { f: noRep }).rep[0]) === `24 04:30 ${A} 2호기 선적 중단(야간작업 종료)`);
      ok('5 — 옮긴 호기만 말하면 옮겨 온 사람', line(seq([mv, ['04:30 2호기 선적 중단 야간작업 종료', '2026-12-24 04:31']], { f: noRep }).rep[0]) === `24 04:30 ${A} 2호기 선적 중단(야간작업 종료)`);
      ok('5 — 해치·콘박스도 같은 한 벌', line(seq([mv, ['04:29 2호기 콘박스 20자 3개', '2026-12-24 04:31']]).rep[0]).startsWith(`24 04:29 ${A} 2호기`) && line(seq([mv, [`${A} 04:29 14번 베이 해치 닫았어 2장`, '2026-12-24 04:31']]).rep[0]).startsWith(`24 04:29 ${A} 2호기`));
      const s = seq([mv, [`04:35 ${A} 철수`, '2026-12-24 04:36']]); ok('5 — 그 뒤의 «이름 철수» 는 옮긴 호기의 철수 · 앞 철수를 안 덮는다', moves(s.v).map(line).join(' / ') === `24 04:21 ${A} 1호기→2호기 철수 / 24 04:35 ${A} 2호기 철수`, moves(s.v).map(line));
      ok('5 — 옮기기 전 시각은 옮기기 전 자리', line(seq([mv, ['04:15 2호기 선적 중단 강풍', '2026-12-24 04:31']]).rep[0]) === `24 04:15 ${B2} 2호기 선적 중단(악천후(강풍))`);
      const re = seq([mv]).v; re.info.crewPoolLog = { x: { at: T('2026-12-24 04:25'), equip: '2호기', name: C3, from: A } }; ok('5 — 이동 보고보다 늦은 교대가 이긴다', line(say('04:30 2호기 선적 중단 강풍', '2026-12-24 04:31', { v: re }).rep[0]) === `24 04:30 ${C3} 2호기 선적 중단(악천후(강풍))`);
      { const v = seq([mv]).v, sw = (q, now) => { clock = T(now); const t = Q.parseNaturalQuery(`미르야 ${q}`, { names: U.crewNamesOf(v.info) }).crewSet.timed, pl = TC.timedCrewPlanOf(t, clock, v.info, v); return pl.ok ? pl.items.map((x) => `${x.no} ${x.from}→${x.name}`).join() : pl.why; }; ok('5 — 교대의 앞사람도 옮겨 온 사람', sw(`2호기 ${A} ${B2} 교대`, '2026-12-24 04:35') === `2 ${A}→${B2}` && sw(`2호기 ${C3}으로 교대`, '2026-12-24 04:35') === `2 ${A}→${C3}`, sw(`2호기 ${A} ${B2} 교대`, '2026-12-24 04:35')); }
      { const v = ship(T('2026-12-24 04:41')); v.info.crewPoolLog = { x: { at: T('2026-12-24 04:35'), equip: '2호기', name: A, from: B2 } }; ok('5 — 교대로 다른 호기에 간 사람은 옛 호기 사람이 아니다', say('1호기 철수', '2026-12-24 04:41', { v }).rep[0].by === '박영수'); }
      ok('5 — 조 등록 자체는 안 바뀐다', seq([mv]).v.info.craneCrew[NIGHT]['2호기'].name === B2 && seq([mv]).v.info.craneCrew[NIGHT]['1호기'].name === A);
      ok('5 — 복귀하면 제자리로(2호기는 다시 등록된 사람)', JSON.stringify(U.crewPlacesOf(seq([mv, ['04:25 1호기 복귀', '2026-12-24 04:26']]).v, T('2026-12-24 04:27')).cranes) === JSON.stringify({ 1: A, 2: B2 })); }
    //  나 6 — 시각이 없어도 그 호기 검수원 이름
    { for (const [q, want, f] of [['1호기 철수', `지금 ${A} 1호기 철수`], ['1호기에서 2호기로 이동', `지금 ${A} 1호기→2호기 이동`], ['2호기 장비교체', `지금 ${B2} 2호기 철수(장비교체)`], ['2호기 복귀', `지금 ${B2} 2호기 복귀`]]) { const s = say(q, NOWS[0], { f }); ok(`6 — 이름·시각 없는 «${q}» 는 그 호기 검수원 이름 · 말한 사람은 전한 사람`, line(s.rep[0]) === want && s.rep[0].relayBy === '박영수', s.rep[0]); }
      const s = say('1호기 철수', NOWS[0], { f: (v) => { v.info.craneCrew = {}; }, insp: {} }); ok('6 — 등록이 없으면 말한 사람', s.rep[0].by === '박영수' && !s.rep[0].relayBy, s.rep[0]); }
    //  나 7 — 시각 없는 교대
    { const v = ship(T(NOWS[0])), want = (q) => { clock = T(NOWS[0]); const p = Q.parseNaturalQuery(`미르야 ${q}`, { names: U.crewNamesOf(v.info) }), t = p.crewSet && p.crewSet.timed, pl = t && TC.timedCrewPlanOf(t, clock, v.info); return pl && pl.ok ? pl.items.map((x) => `${hm(x.ms)} ${x.no}호기 ${x.from}→${x.name}`).join() : `? ${pl && pl.why} ${JSON.stringify((p.crewSet || {}).crew || '')}`; };
      const list = [`2호기 ${B2} ${A} 교대`, `2호기 ${A} ${B2} 교대`, `${B2}에서 ${A}으로 2호기 교대`, `2호기 ${A}으로 교대`, `${A} 2호기 ${B2}과 교대`, `2호기 교대 ${B2} ${A}`, `교대 2호기 ${B2} ${A}`, `2호기 사람 교대 ${B2} → ${A}`, `ATPR 2호기 ${B2} ${A} 교대`, `2호기 ${B2} ${A} 교대했어`], miss = list.map((q) => [q, want(q)]).filter(([, g]) => g !== `24 04:32 2호기 ${B2}→${A}`); ok(`7 — 시각 없는 교대 ${list.length}가지 말은 지금의 교대다(앞사람 등록으로 안 남는다)`, !miss.length, miss);
      ok('7 — «야간 교대 1호기 … 2호기 …» 는 종전대로 등록이다', !!(Q.parseNaturalQuery(`미르야 야간 교대 1호기 ${A} 2호기 ${B2}`).crewSet || {}).crew.length); }

    //  다 8·11 — 모든 보고 종류 × (배 이름 자리마다 · 부정 · 물음 · 시각 · 이름) 전수
    { const PAU = { ...RUN, '1호기': { loading: { ...RUN['1호기'].loading, status: 'paused', pausedAt: T('2026-12-24 02:30'), pauseReason: '야식' } } }, left = (v) => { v.reports[T('2026-12-24 04:00')] = { type: 'crane_move', kind: 'withdraw', equip: '1호기', to: '', by: A, via: 'button', reason: '철수', ts: T('2026-12-24 04:00') }; };
      const one = (q, o) => { clock = T(NOWS[0]); const p = Q.parseNaturalQuery(`미르야 ${q}`, { names: U.crewNamesOf(FX.info) }); if (p.crewSet) { const t = p.crewSet.timed, pl = t && TC.timedCrewPlanOf(t, clock, FX.info); return pl && pl.ok ? `교대 ${pl.items.map((x) => `${hm(x.ms)} ${x.no} ${x.from}→${x.name}`)}` : `등록 ${JSON.stringify(p.crewSet.crew)}`; } const s = say(q, NOWS[0], o); return !s.wr ? '—' : s.rep.length ? s.rep.map(line).join(' / ') : `? ${s.pl.ask}`; };
      const KIND = [['T N 1호기 선적 시작', { aw: {} }, ['1호기 선적 시작 안 했어', '1호기 선적 시작하지 마'], ['1호기 선적 시작했나요']], ['T N 1호기 선적 재개', { aw: PAU }, ['1호기 선적 재개 안 했어', '1호기 재개 아니야'], ['1호기 선적 재개했나']], ['T N 1호기 선적 완료', {}, ['1호기 선적 완료 안 됐어', '1호기 선적 안 끝났어'], ['1호기 선적 끝났나']],
        ['T N 2호기 스프레더 고장으로 선적 중단', {}, ['2호기 선적 중단 안 했어', '2호기 선적 중단 아니야', '2호기 선적 중단하지 마', '2호기 안 멈췄어'], ['2호기 선적 중단했나요', '2호기 중단했어?']], ['T N 2호기 선적 중단 선사 지시', {}, [], []], ['T N 1호기 철수', {}, ['1호기 철수하지 마', '1호기 철수한 적 없어'], ['1호기 철수했나요', '1호기 철수했지']], ['T N 1호기 철수 2호기로 10번베이 1단 마무리', {}, [], []],
        ['T N 1호기에서 2호기로 이동', {}, ['1호기에서 2호기로 이동 안 했어', '2호기로 이동하지 마'], ['2호기로 이동했나요']], ['T N 1호기 복귀', { f: left }, ['1호기 복귀 안 했어', '1호기 복귀 아니야'], ['1호기 복귀했나요']], ['T N 1호기 장비교체', {}, ['1호기 장비교체 안 했어', '1호기 장비교체하지 마'], ['1호기 장비교체했나요']], ['T N 1호기 장비교체 완료', { f: left }, ['1호기 장비교체 완료 안 됐어'], ['1호기 장비교체 완료됐나요']],
        ['T N 1호기 14번 베이 해치 열었어 2장', {}, ['1호기 14번 베이 해치 안 열었어 2장', '14번 베이 해치 열지 마'], ['14번 베이 해치 열었나요']], ['T N 1호기 14번 베이 해치 닫았어 2장', {}, ['14번 베이 해치 닫지 않았어'], ['14번 베이 해치 닫혔나']], ['T N 1호기 콘박스 20자 3개', {}, ['1호기 콘박스 20자 3개 안 내렸어', '1호기 콘박스 20자 3개 아니야'], ['1호기 콘박스 20자 3개 내렸나요']],
        ['T N 우천으로 작업 중단', {}, ['작업 중단 안 했어', '작업 중단 아니야', '작업 중단하지 마', '강풍대기 아니야'], ['작업 중단했나요']], ['T N 전 호기 작업 중단', {}, [], []], [`T 2호기 ${B2} ${A} 교대`, {}, [`2호기 ${B2} ${A} 교대 안 했어`, `2호기 ${B2} ${A} 교대하지 마`], [`2호기 ${B2} ${A} 교대했나요`]]];
      let cells = 0; const miss = [];
      for (const [tpl, o, neg, ask] of KIND) {
        for (const nm of /N/.test(tpl) ? ['', A] : ['']) for (const t of ['', '04:21']) { const s = tpl.replace('T', t).replace('N', nm).replace(/\s+/g, ' ').trim(), base = one(s, o), w = s.split(' '); cells++; if (/^[—?]|^등록/.test(base)) miss.push([s, base]); for (let i = 0; i <= w.length; i++) for (const sh of ['ATPR', 'ATPR 2657W']) { cells++; const x = [...w.slice(0, i), sh, ...w.slice(i)].join(' '), g = one(x, o); if (g !== base) miss.push([x, g, base]); } }
        for (const q of [...neg, ...ask]) for (const x of [q, `04:21 ${q}`, `ATPR ${q}`, `${q} ATPR`]) { cells++; const g = one(x, o); if (!/^(?:—|\? )/.test(g)) miss.push([x, g]); }
      }
      ok(`8·11 — 보고 종류 ${KIND.length} × 배 이름 자리·부정·물음·시각·이름 ${cells}칸 — 배 이름은 어디에 붙어도 같은 기록 · 부정·물음은 안 적는다`, cells > 700 && !miss.length, miss.slice(0, 5));
      ok('8 — 사유에 배 이름이 안 섞인다', got('ATPR 2호기 스프레더 고장으로 중단 03:20') === `24 03:20 ${B2} 2호기 선적 중단(스프레더 고장)` && got(`ATPR ${A} 04:21 철수`) === `24 04:21 ${A} 1호기 철수` && got('ATPR 01:00 1호기 장비교체') === `24 01:00 ${A} 1호기 철수(장비교체)`);
      ok('11 — 사유 속 부정은 보고를 막지 않는다', got('2호기 장비 이동 안 돼서 선적 중단').includes('선적 중단') && got('비가 그치지 않아 작업 중단').includes('멈춤') && got('2호기 선적 중단 스프레더 안 열림').includes('스프레더 안 열림'), [got('2호기 장비 이동 안 돼서 선적 중단'), got('비가 그치지 않아 작업 중단'), got('2호기 선적 중단 스프레더 안 열림')]); }
    //  다 9 — 다른 배 이름
    { const no = ['KSKM 1호기 철수', '1호기 철수 KSKM', 'KSKM 2호기 선적 중단 강풍', 'KSKM 우천으로 작업 중단', 'KSKM 1호기 콘박스 20자 3개', 'KSKM 1호기 14번 베이 해치 열었어 2장', 'KSKM 1호기 04:15 선적 완료 2호기 04:20 선적 완료', 'ATPR 2655W 1호기 철수'].map((q) => say(q, NOWS[0])).filter((s) => s.rep.length || !/에는 안 적었어요/.test((s.pl || {}).ask)); ok('9 — 다른 배(다른 항차) 이름을 붙인 보고는 안 적고 왜인지 말한다', !no.length, no.map((s) => s.pl));
      ok('9 — 오타 낸 이 배 이름·입항 쪽 항차 번호는 이 배다', got('ATRP 1호기 철수') === `지금 ${A} 1호기 철수` && got('ATPR 2656E 1호기 철수') === `지금 ${A} 1호기 철수`);
      clock = T(NOWS[0]); const v = ship(clock), eng = (q) => String(Q.answerOneRaw(`미르야 ${q}`, { app: 'tally', voyage: v, info: v.info, vsl: 'ATPR', voyageKey: VK, containers: [], moveRecorder: true, _now: clock, _trace: {} })); ok('9 — 엔진 답도 «적을게요» 라고 하지 않는다(교대 포함)', ['KSKM 1호기 철수', 'KSKM 강풍대기', `KSKM 1호기 ${A} ${C3} 교대`].every((q) => /^KSKM 보고라 ATPR에는 안 적었어요/.test(eng(q))), eng(`KSKM 1호기 ${A} ${C3} 교대`)); }
    //  다 10 — 장비교체 완료는 복귀
    { const miss = ['1호기 장비교체 완료', '1호기 장비교체 끝', '1호기 장비교체 끝났어', '1호기 장비 교체 다 됐어', '1호기 크레인 교체 완료했어'].map((q) => [q, got(q)]).filter(([, g]) => g !== `지금 ${A} 1호기 복귀(장비교체 완료)`); ok('10 — 장비교체 완료·끝은 그 호기의 복귀', !miss.length, miss);
      const s = seq([['04:20 1호기 장비교체', '2026-12-24 04:21'], ['04:27 1호기 장비교체 완료', '2026-12-24 04:28']]); ok('10 — 그때부터 다시 일하는 호기', hm(U.craneLeftSpansOf(s.v)[0].until) === '24 04:27', U.craneLeftSpansOf(s.v));
      ok('10 — 수리 완료·고장 해결은 중단도 완료도 아니다', ['2호기 장비 수리 완료', '2호기 고장 해결', '2호기 장비 수리 작업 완료', '2호기 선적 고장 수리 완료', '2호기 중단 고장 해결', '2호기 스프레더 고장 해결됐어'].every((q) => !say(q, NOWS[0]).rep.length), ['2호기 장비 수리 완료', '2호기 고장 해결', '2호기 장비 수리 작업 완료', '2호기 선적 고장 수리 완료', '2호기 중단 고장 해결'].map((q) => got(q))); }
    //  다 12 — 사유는 어디에 와도 · 밤 식사
    { const want = [['04:30 작업 중단 선사 지시', '24 04:30 박영수 배 멈춤(선사 지시)'], ['04:30 선사 지시로 작업 중단', '24 04:30 박영수 배 멈춤(선사 지시)'], ['1호기 철수 사유 물량 없음', `지금 ${A} 1호기 철수(물량 없음)`], ['1호기 물량 없어서 철수', `지금 ${A} 1호기 철수(물량 없어서)`], ['2호기 선적 중단 사유 유압 고장', `지금 ${B2} 2호기 선적 중단(유압 고장)`], ['03:00 저녁 식사로 작업 중단', '24 03:00 박영수 배 멈춤(석식)'], ['야간 식사로 작업 중단', '지금 박영수 배 멈춤(야식)'], ['점심 식사로 작업 중단', '지금 박영수 배 멈춤(중식)']], miss = want.map(([q, w]) => [q, got(q, '2026-12-24 04:32'), w]).filter(([, g, w]) => g !== w); ok('12 — 사유는 앞이든 뒤든 말한 그대로 · 밤 식사는 «점심 식사» 가 아니다', !miss.length, miss); }
    //  다 13 — 여러 호기 · 한마디에 두 건
    { const two = `24 04:30 ${A} 1호기 철수 / 24 04:30 ${B2} 2호기 철수`; ok('13 — 함께 말한 호기는 모두 철수', ['1호기 2호기 철수 04:30', '04:30 1,2호기 철수', '1호기와 2호기 04:30 철수', '04:30 1호기, 2호기 철수'].every((q) => got(q) === two), ['1호기 2호기 철수 04:30', '04:30 1,2호기 철수', '1호기와 2호기 04:30 철수'].map((q) => got(q)));
      const d = `24 04:15 ${A} 1호기 선적 완료 / 24 04:20 ${B2} 2호기 선적 완료`; ok('13 — 두 건을 한마디로 말해도 둘 다', ['1호기 04:15 선적 완료 2호기 04:20 선적 완료', '04:15 1호기 선적 완료 04:20 2호기 선적 완료', '1호기 선적 완료 04:15 2호기 선적 완료 04:20', '1호기 04:15 선적 완료, 2호기 04:20 선적 완료'].every((q) => got(q) === d), got('1호기 선적 완료 04:15 2호기 선적 완료 04:20'));
      const s = say('1호기 04:15 선적 완료 2호기 04:20 선적 완료', NOWS[0], { f: noRep }); ok('13 — 되읽기도 두 건 · 진행 표시도 둘 다', /04:15 홍길동 1호기 선적 완료 · 04:20 김철수 2호기 선적 완료 — 2건 적었어요/.test(s.pl.readback) && s.aw['1호기'].loading === null && s.aw['2호기'].loading === null, s.pl);
      ok('13 — 이동과 그 뒤의 철수도 두 건', got('04:21 1호기 철수 2호기로 이동 04:30 2호기 철수') === `24 04:21 ${A} 1호기→2호기 철수 / 24 04:30 ${A} 2호기 철수`, got('04:21 1호기 철수 2호기로 이동 04:30 2호기 철수'));
      ok('13 — 같은 호기의 중단과 재개도 두 건', got('04:20 2호기 강풍으로 선적 중단 04:25 재개') === `24 04:20 ${B2} 2호기 선적 중단(악천후(강풍)) / 24 04:25 ${B2} 2호기 선적 재개`, got('04:20 2호기 강풍으로 선적 중단 04:25 재개'));
      ok('13 — 해치 둘(연 것·닫은 것)·콘박스 크기 둘도 저마다 한 건', got('1호기 14번 베이 해치 열고 22번 베이 해치 닫았어', NOWS[0], { f: (v) => { v.loading.ediContainers.ZZZU0000022 = { cn: 'ZZZU0000022', bay: '22', row: '01', tier: '82', iso: '45GE', pol: 'KRPTK' }; } }).split(' / ').length === 2 && got('1호기 콘박스 20자 3개 40자 2개').split(' / ').length === 2, [got('1호기 14번 베이 해치 열고 22번 베이 해치 닫았어'), got('1호기 콘박스 20자 3개 40자 2개')]);
      ok('13 — 못 가르면 한 건씩 말해 달라고 묻고 하나도 안 적는다', ['1호기 철수 04:30 2호기 선적 중단 04:35 3호기 선적 완료', '1호기 04:15 선적 완료 2호기 04:20 선적 완료 안 됐어'].every((q) => { const x = say(q, NOWS[0]); return !x.rep.length && /한 건씩/.test(x.pl.ask); }));
      ok('13 — 한 건이라도 되물으면 모두 안 적는다', (() => { const x = say('1호기 04:15 선적 완료 2호기 04:20 선적 중단', NOWS[0]); return !x.rep.length && /모두 아직 안 적었어요 — 2호기 선적 중단 사유/.test(x.pl.ask); })());
      ok('13 — 사유 속 호기·시작 시각 둘은 두 건으로 안 가른다', got('4호기 작업중단 3호기 고장', NOWS[0], { aw: {} }).split(' / ').length === 1 && !!Q.parseNaturalQuery('미르야 1호기 09:30 시작 2호기 10:00 시작').startSet); }
    //  다 14 — «전 호기» · 동사가 앞에 온 말
    ok('5 — 앞에 말한 호기 하나가 떠난 호기다', got('1호기 고장이라 2호기로 옮겼어') === `지금 ${A} 1호기→2호기 이동(고장)` && got('2호기 선적 완료 후 1호기로 이동') === `지금 ${B2} 2호기→1호기 이동(선적 완료)`, [got('1호기 고장이라 2호기로 옮겼어'), got('2호기 선적 완료 후 1호기로 이동')]);
    ok('11 — «…취소» 는 그 보고가 아니다(«철수 취소» 만 거두는 말)', ['1호기 복귀 취소', '2호기 선적 중단 취소', '작업 중단 취소', '2호기 장비교체 취소'].every((q) => !say(q, NOWS[0]).rep.length));
    { ok('14 — «02:00 전 호기 작업 중단» 의 «전» 은 모두다', got('02:00 전 호기 작업 중단') === '24 02:00 박영수 배 멈춤(쉬는 중)', got('02:00 전 호기 작업 중단')); ok('14 — «04:30 전 호기 철수» 는 일하던 호기 모두', got('04:30 전 호기 철수') === `24 04:30 ${A} 1호기 철수 / 24 04:30 ${B2} 2호기 철수`, got('04:30 전 호기 철수'));
      ok('14 — «4시 전에» 는 여전히 못 쓰는 시각', /^\?/.test(got('4시 전에 1호기 철수'))); ok('14 — «철수 1호기 04:21»', ['철수 1호기 04:21', '04:21 철수 1호기', '철수 04:21 1호기'].every((q) => got(q) === `24 04:21 ${A} 1호기 철수`) && got('철수 1호기 2호기로 04:21') === `24 04:21 ${A} 1호기→2호기 철수`, got('철수 1호기 04:21')); }

    //  라 15 — 같은 일인가 다른 일인가
    { const P2 = (a, b, o) => pauses(seq([a, b], { f: noRep, ...o }).v).join(' / ');
      ok('15 — 01:00 우천과 04:05 우천(사이에 일함)은 다른 일', P2(['01:00 2호기 우천으로 선적 중단', '2026-12-24 01:01'], ['04:05 2호기 우천으로 선적 중단', '2026-12-24 04:06']) === `24 01:00 ${B2} 2호기 선적 중단(악천후(우천)) / 24 04:05 ${B2} 2호기 선적 중단(악천후(우천))`);
      ok('15 — 배 전체 멈춤도 사이에 일했으면 다른 일', (() => { const v = seq([['01:00 우천으로 작업 중단', '2026-12-24 01:01'], ['04:05 우천으로 작업 중단', '2026-12-24 04:06']]).v; return Object.values(v.reports).filter((r) => r.type === 'external_pause').map((r) => hm(r.saidAt)).join() === '24 01:00,24 04:05'; })());
      ok('15 — 다른 두 사람의 04:20 과 04:30', P2([`${B2} 04:20 선적 중단 야간작업 종료`, '2026-12-24 04:21'], [`${A} 04:30 2호기 선적 중단 야간작업 종료`, '2026-12-24 04:31']) === `24 04:20 ${B2} 2호기 선적 중단(야간작업 종료) / 24 04:30 ${A} 2호기 선적 중단(야간작업 종료)`);
      ok('15 — 04:30 야간작업 종료와 04:25 유압 고장', P2(['04:30 2호기 선적 중단 야간작업 종료', '2026-12-24 04:31'], ['04:25 2호기 유압 고장으로 선적 중단', '2026-12-24 04:35']) === `24 04:25 ${B2} 2호기 선적 중단(유압 고장) / 24 04:30 ${B2} 2호기 선적 중단(야간작업 종료)` || P2(['04:30 2호기 선적 중단 야간작업 종료', '2026-12-24 04:31'], ['04:25 2호기 유압 고장으로 선적 중단', '2026-12-24 04:35']) === `24 04:30 ${B2} 2호기 선적 중단(야간작업 종료) / 24 04:25 ${B2} 2호기 선적 중단(유압 고장)`);
      ok('15 — 시각 없이 말한 것에 시각을 붙이면 바로잡기', P2(['2호기 선적 중단 야간작업 종료', '2026-12-24 04:35'], ['04:30 2호기 선적 중단 야간작업 종료', '2026-12-24 04:36']) === `24 04:30 ${B2} 2호기 선적 중단(야간작업 종료)`);
      ok('15 — 같은 분에 사유를 보태면 바로잡기', P2(['04:30 2호기 선적 중단 야간작업 종료', '2026-12-24 04:31'], ['04:30 2호기 선적 중단 야간종료 선사 지시', '2026-12-24 04:36']).split(' / ').length === 1);
      ok('15 — «고쳐»·«바꿔» 를 붙이면 바로잡기', ['2호기 선적 중단 04:27로 고쳐', '2호기 선적 중단 시각 04:27로 바꿔줘', '04:27 2호기 선적 중단으로 고쳐줘'].every((q) => P2(['04:30 2호기 선적 중단 야간작업 종료', '2026-12-24 04:31'], [q, '2026-12-24 04:36']) === `24 04:27 ${B2} 2호기 선적 중단(야간작업 종료)`), P2(['04:30 2호기 선적 중단 야간작업 종료', '2026-12-24 04:31'], ['2호기 선적 중단 시각 04:27로 바꿔줘', '2026-12-24 04:36']));
      ok('15 — 철수도 «고쳐»', (() => { const v = seq([['04:21 1호기 철수', '2026-12-24 04:22'], ['1호기 철수 04:18로 고쳐', '2026-12-24 04:25']]).v; return moves(v).length === 1 && hm(moves(v)[0].saidAt) === '24 04:18'; })()); ok('15 — «2호기로 바꿔» 는 여전히 호기 이동', got('1호기에서 2호기로 바꿨어').includes('1호기→2호기'), got('1호기에서 2호기로 바꿨어')); }
    //  라 16 — 철수한 호기의 시작·재개
    { const a = seq([['04:21 1호기 철수', '2026-12-24 04:22'], ['1호기 선적 시작', '2026-12-24 04:40']]), b = seq([['04:21 1호기 철수', N9], ['08:00 1호기 선적 재개', N9]]);
      ok('16 — 철수 뒤 «1호기 선적 시작» 은 적힌다(진행 표시가 남아 있어도)', a.rep.length === 1 && line(a.rep[0]) === `지금 ${A} 1호기 선적 시작` && U.craneLeftSpansOf(a.v)[0].until === T('2026-12-24 04:40'), [a.pl, U.craneLeftSpansOf(a.v)]);
      ok('16 — «08:00 1호기 선적 재개» 도 · 그때부터 일하는 호기', b.rep.length === 1 && hm(b.rep[0].saidAt) === '24 08:00' && board(b.v, N9).on === '1,2' && hm(U.craneLeftSpansOf(b.v)[0].until) === '24 08:00', [b.pl, board(b.v, N9)]);
      ok('16 — 철수하지 않은 호기의 시작은 종전대로 «이미 진행 중»', /이미 진행 중/.test(say('1호기 선적 시작', NOWS[0]).pl.ask)); }
    //  덧붙임 — 띄어쓰기 · 호기도 이름도 없는 보고 · 부르는 말 · 교대 답 글
    { const say2 = ['04:15 1호기 선적 완료', '04:21 2호기 선적 중단 야간작업 종료', '04:21 2호기 유압 고장으로 선적 중단', '04:21 1호기 철수', '04:21 1호기 철수 2호기로 10번베이 1단 마무리', '01:00 1호기 장비 교체', '1호기 14번 베이 해치 열었어 2장', '1호기 콘박스 20자 3개', '04:31 선적 중단 야간 종료', '04:30 선적 중단', '04:30 작업 중단 선사 지시', '02:00 전 호기 작업 중단', '1호기 2호기 철수 04:30', '1호기 04:15 선적 완료 2호기 04:20 선적 완료', `${A} 04:21 1호기 철수`], tight = (x) => x.replace(/\(([^)]*)\)/g, (m, z) => `(${z.replace(/\s/g, '')})`), miss = []; let cnt = 0;
      for (const q of say2) { const w = q.split(' '), base = tight(got(q, NOWS[0], { f: noRep })); for (const x of [...w.slice(1).map((_, i) => [...w.slice(0, i), w[i] + w[i + 1], ...w.slice(i + 2)].join(' ')), w.join('')]) { cnt++; const g = tight(got(x, NOWS[0], { f: noRep })); if (g !== base) miss.push([x, g, base]); } }
      ok(`띄어쓰기만 다른 말 ${cnt}가지는 같은 기록`, cnt > 60 && !miss.length, miss.slice(0, 4)); ok('카톡 말 «04:31 선적중단 야간종료» — 배 전체 멈춤 · 시각 · 뒤에 온 사유', got('04:31 선적중단 야간종료', NOWS[0], { f: noRep }) === '24 04:31 박영수 배 멈춤(야간종료)' && got('작업 중단 종료') === '없음' && got('강풍대기 종료') === '없음', got('04:31 선적중단 야간종료', NOWS[0], { f: noRep })); }
    { const o = { me: B2, f: noRep }; ok('호기도 이름도 없는 완료·재개 — 말한 사람이 그 시각 쥔 호기로', got('04:20 선적 완료', NOWS[0], o) === `24 04:20 ${B2} 2호기 선적 완료` && got('04:20 선적완료했어', NOWS[0], o) === `24 04:20 ${B2} 2호기 선적 완료` && got('02:40 선적 재개', NOWS[0], { ...o, aw: { '2호기': { loading: { ...RUN['2호기'].loading, status: 'paused', pausedAt: T('2026-12-24 02:10'), pauseReason: '야식' } } } }) === `24 02:40 ${B2} 2호기 선적 재개`, got('04:20 선적 완료', NOWS[0], o));
      ok('호기도 이름도 없는 시작은 앞 판 그대로 배의 작업 시작 시각 — 호기나 이름이 있을 때만 그 호기의 시작 보고', ['22:16 선적 시작', '22:16 양하 시작했어', '22시 시작', '22시 선적 시작'].every((q) => { const p = Q.parseNaturalQuery(`미르야 ${q}`); return !!p.startSet && !p.workRep && !p.startSet.cranes.length; }) && !P.mirReportOf(Q.parseNaturalQuery('미르야 선적 시작')) && got('22:16 1호기 선적 시작', NOWS[0], { ...o, aw: {} }) === `23 22:16 ${A} 1호기 선적 시작` && got(`${B2} 22:16 선적 시작`, NOWS[0], { ...o, aw: {} }) === `23 22:16 ${B2} 2호기 선적 시작`, [got('22:16 1호기 선적 시작', NOWS[0], { ...o, aw: {} }), got(`${B2} 22:16 선적 시작`, NOWS[0], { ...o, aw: {} })]);
      ok('옮긴 사람이면 옮긴 호기로', line(seq([['04:21 1호기 철수 2호기로', '2026-12-24 04:22'], ['04:30 선적 완료', '2026-12-24 04:31']], { me: A, f: noRep }).rep[0]) === `24 04:30 ${A} 2호기 선적 완료`);
      ok('호기를 한 번도 안 말한 두 건은 한 건씩 말해 달라고 묻고 · 호기를 말했으면 둘 다', /한 건씩/.test(got('04:10 양하 완료하고 04:20 선적 시작', NOWS[0], { ...o, aw: {} })) && /한 건씩/.test(got('선적 중단하고 양하 시작', NOWS[0], o)) && got('2호기 04:10 양하 완료하고 04:20 선적 시작', NOWS[0], { ...o, aw: {} }) === `24 04:10 ${B2} 2호기 양하 완료 / 24 04:20 ${B2} 2호기 선적 시작`, [got('04:10 양하 완료하고 04:20 선적 시작', NOWS[0], { ...o, aw: {} }), got('2호기 04:10 양하 완료하고 04:20 선적 시작', NOWS[0], { ...o, aw: {} })]);
      ok('쥔 호기를 모르면 «몇 호기» 를 묻는다', ['04:20 선적 완료', '02:40 선적 재개'].every((q) => { const x = say(q, NOWS[0], { f: noRep, insp: {} }); return !x.rep.length && /^몇 호기 선적/.test(x.pl.ask); }), say('04:20 선적 완료', NOWS[0], { insp: {} }).pl);
      ok('대수·잔여를 묻는 말과 «22시 시작» 은 그대로', ['선적 완료 몇 대', '선적 완료 대수', '양하 완료 몇대 남았어', '20풀 선적 완료', '선적 완료'].every((q) => !say(q, NOWS[0], o).wr) && !!Q.parseNaturalQuery('미르야 22시 시작').startSet && !Q.parseNaturalQuery('미르야 22시 시작').workRep); }
    { const call = (q) => { clock = T(NOWS[0]); const p = Q.parseNaturalQuery(q, { names: U.crewNamesOf(FX.info) }), wr = P.mirReportOf(p), pl = P.planMirWorkReport(wr, { voyageKey: VK, voyage: ship(clock, noRep), activeWork: clone(RUN), inspectors: INSP, relayBy: '박영수', nowMs: clock }); return pl.writes ? pl.writes.filter((w) => w.report).map((w) => line(w.report)).join() : `? ${pl.ask}`; }, want = `24 01:05 ${A} 1호기 선적 중단(장비 교체)`;
      ok('부르는 말은 사유·이름에 안 남는다(미르·미르야·미르님 · 앞·뒤)', ['미르 1호기 장비 교체 때문에 01시 5분에 중단', '미르야 1호기 장비 교체 때문에 01시 5분에 중단', '미르님, 1호기 장비 교체 때문에 01시 5분에 중단', '1호기 장비 교체 때문에 01시 5분에 중단 미르야'].every((q) => call(q) === want) && call('04:30 작업 중단 선사 지시 미르야') === '24 04:30 박영수 배 멈춤(선사 지시)', ['미르 1호기 장비 교체 때문에 01시 5분에 중단', '04:30 작업 중단 선사 지시 미르야'].map(call)); }
    { const v = ship(T('2026-12-24 04:35')), eng = (q, now) => { clock = T(now); return String(Q.answerOneRaw(q, { app: 'tally', voyage: v, info: v.info, vsl: 'ATPR', voyageKey: VK, containers: [], _trace: {} })); }, q = `2호기 ${B2} ${A} 교대`, a = eng(q, '2026-12-24 04:35'); v.info.crewPoolLog = { x: { at: T('2026-12-24 04:35'), equip: '2호기', name: A, from: B2 } }; const b = eng(q, '2026-12-24 04:37');
      ok('시각 없는 교대 — 적은 뒤 답을 다시 그려도 거꾸로 뒤집히지 않는다', a.includes(`04:35 2호기 ${A}(←${B2})`) && b.includes(`04:35 2호기 ${A}(←${B2})`) && /이미 적혀/.test(b), [a, b]);
      const key = (x) => Q.parseNaturalQuery(x, { names: U.crewNamesOf(FX.info) }).crewSet.timed.swaps.map((z) => `${z.hh}${z.mm}${z.no}${z.name}`).join(); ok('같은 호기의 다른 교대는 되풀이로 보지 않는다', key(q) !== key(`2호기 ${A} ${C3} 교대`)); }
    //  지킬 것 — 철수 보고가 없는 배는 앞 판 그대로
    ok('보통 배(철수 보고 없음) — 구간·눈·자리 모두 비어 있어 종전 계산만 쓴다', NOWS.every((x) => { const v = ship(T(x)); return !U.craneLeftSpansOf(v).length && U.pnctCraneEyeOf(v) === null && !U.crewPlacesOf(v, T(x)).moved; }));
  }

  part('[11-2] 02d — 검수 2차 열 가지');
  {
    const at = (h) => `2026-12-24 ${h}`, noWork = (v) => { noRep(v); for (const [cn, c] of Object.entries(v.loading.completed)) if (c.at > T(at('04:21'))) delete v.loading.completed[cn]; }, ks = (s) => s.rep.map(line).join(' / ');
    //  1 — 이미 철수해 있는 호기의 철수
    { const a = seq([['04:21 1호기 철수 2호기로', at('04:22')]], { f: noWork }), b = say('04:30 1호기 2호기 철수', at('04:31'), { v: clone(a.v) });
      ok('1 — 이미 철수한 1호기는 그대로 두고 2호기만 · 이름은 옮겨 온 사람 · 답에 둘 다', moves(b.v).length === 2 && hm(moves(b.v)[0].saidAt) === '24 04:21' && !moves(b.v)[0].edits && ks(b) === `24 04:30 ${A} 2호기 철수` && /1호기 철수는 04:21 로 이미 적혀 있어요/.test(b.pl.readback) && b.pl.readback.includes(`04:30 ${A} 2호기 철수`), [moves(b.v).map(line), b.pl.readback]);
      const c = say('04:30 1호기 철수', at('04:31'), { v: clone(a.v) }); ok('1 — 한 호기만 다른 시각으로 또 말하면 적지 않고 고치는 말을 알려 준다', !c.rep.length && /04:21 .*이미 적혀 있어요/.test(c.pl.ask) && c.pl.ask.includes('«1호기 철수 04:30 으로 고쳐»'), c.pl);
      const d = say('1호기 철수 04:30 으로 고쳐', at('04:32'), { v: clone(a.v) }); ok('1 — 그 말대로 하면 고쳐진다', moves(d.v).length === 1 && line(moves(d.v)[0]) === `24 04:30 ${A} 1호기→2호기 철수`, moves(d.v).map(line));
      const e = say('1호기 철수', at('04:50'), { v: clone(a.v) }); ok('1 — 시각 없이 또 말해도 새 철수가 아니다', !e.rep.length && /이미 적혀 있어요/.test(e.pl.ask), e.pl);
      const f = say('04:21 1호기 장비고장으로 철수', at('04:31'), { v: clone(a.v) }); ok('1 — 같은 분이면 사유를 보탠다', moves(f.v).length === 1 && line(moves(f.v)[0]) === `24 04:21 ${A} 1호기→2호기 철수(장비고장)`, moves(f.v).map(line));
      const g = say('04:30 1호기 철수 2호기 강풍으로 선적 중단', at('04:31'), { v: clone(a.v) }); ok('1 — 다른 보고와 섞여 있어도 그 호기만 뺀다', ks(g) === `24 04:30 ${A} 2호기 선적 중단(악천후(강풍))` && /1호기 철수는 04:21 로 이미/.test(g.pl.readback), [ks(g), g.pl]);
      const h = say('04:30 1호기에서 2호기로 이동', at('04:31'), { v: seq([['04:21 1호기 철수', at('04:22')]], { f: noWork }).v }); ok('1 — 떠난 것만 적혀 있으면 04:30 은 2호기에 온 시각이다', hm(moves(h.v)[0].saidAt) === '24 04:21' && ks(h) === `24 04:30 ${A} 배→2호기 이동`, moves(h.v).map(line));
      const i = say('04:21 1호기 철수', at('04:23'), { v: seq([['1호기 철수', at('04:22')]], { f: noWork }).v }); ok('1 — 시각 없이 말한 것에는 시각을 붙인다', moves(i.v).length === 1 && hm(moves(i.v)[0].saidAt) === '24 04:21', moves(i.v).map(line)); }
    //  2 — 시각 하나로 두 건
    { const two = `24 04:30 ${A} 1호기 철수 / 24 04:30 ${B2} 2호기 선적 중단(악천후(강풍))`, o = { f: noRep }; same(two, ['04:30 1호기 철수 2호기 강풍으로 선적 중단', '1호기 철수 2호기 강풍으로 선적 중단 04:30', '1호기 철수 04:30 2호기 강풍으로 선적 중단', '1호기 04:30 철수 그리고 2호기 강풍으로 선적 중단', '1호기 철수하고 2호기 04:30 강풍으로 선적 중단'], NOWS[0], o);
      same(`24 04:20 ${A} 1호기 선적 완료 / 24 04:20 ${B2} 2호기 선적 완료`, ['04:20 1호기 선적 완료 2호기 선적 완료', '1호기 선적 완료 2호기 선적 완료 04:20', '1호기 선적 완료 04:20 2호기 선적 완료', '1호기 선적 완료 2호기 선적 완료 새벽 4시 20분에'], NOWS[0], o);
      ok('2 — 시각이 둘인데 안 붙은 건이 있으면 묻는다(조용히 지금으로 적지 않는다)', (() => { const x = say('04:10 1호기 선적 완료 04:20 2호기 선적 완료 3호기 선적 완료', NOWS[0], o); return !x.rep.length && /한 건씩/.test(x.pl.ask); })()); }
    //  3 — 바로잡아도 이름은 앞 보고 것
    { const a = seq([[`${B2} 1호기 철수`, at('04:22')], ['04:21 1호기 철수', at('04:23')]], { f: noWork }); ok('3 — 시각만 바로잡으면 앞 보고의 이름 그대로', moves(a.v).map(line).join() === `24 04:21 ${B2} 1호기 철수` && a.pl.by === B2, moves(a.v).map(line));
      const b = say(`${A} 1호기 철수 04:20 으로 고쳐`, at('04:24'), { v: clone(a.v) }); ok('3 — 새 이름을 말하면 바뀐다', moves(b.v).map(line).join() === `24 04:20 ${A} 1호기 철수`, moves(b.v).map(line));
      const c = seq([[`${A} 2호기 선적 중단 강풍`, at('04:31')], ['04:30 2호기 선적 중단 강풍', at('04:32')]], { f: noWork }); ok('3 — 작업 상태도', Object.values(c.v.reports).filter((r) => r.action === 'loading_pause').map(line).join() === `24 04:30 ${A} 2호기 선적 중단(악천후(강풍))` && c.pl.by === A, c.pl);
      const d = seq([['04:21 1호기 철수 2호기로', at('04:22')], [`${A} 철수 04:25 로 고쳐`, at('04:26')]], { f: noWork }); ok('3 — 고칠 보고는 사람↔호기 판정에서 뺀다(이름만 말한 고침은 그 사람이 떠난 호기)', moves(d.v).map(line).join() === `24 04:25 ${A} 1호기→2호기 철수`, moves(d.v).map(line)); }
    //  4 — 컨번호는 배 이름이 아니다
    { const w = [['1호기 SKLU1627337 때문에 04:10 선적 중단', `24 04:10 ${A} 1호기 선적 중단(SKLU1627337)`], ['HALU 컨 데미지로 중단', '지금 박영수 배 멈춤(HALU 컨 데미지)'], ['2호기 HALU 컨 데미지로 선적 중단', `지금 ${B2} 2호기 선적 중단(HALU 컨 데미지)`], ['2호기 HALU 데미지로 선적 중단', `지금 ${B2} 2호기 선적 중단(HALU 데미지)`], ['1호기 HALU1234567 데미지로 철수', `지금 ${A} 1호기 철수(HALU1234567 데미지)`], ['ATPR 2호기 SKLU 1627337 컨 데미지로 04:10 선적 중단', `24 04:10 ${B2} 2호기 선적 중단(SKLU 1627337 컨 데미지)`]].map(([q, x]) => [q, got(q, NOWS[0], { f: noRep }), x]).filter((x) => x[1] !== x[2]);
      ok('4 — 컨번호가 든 보고 — 거절도 깎임도 없다', !w.length, w); ok('4 — 다른 배 이름은 그대로 거절', /KSKM 보고라 ATPR에는 안 적었어요/.test(got('KSKM 1호기 04:21 철수'))); }
    //  5 — 말한 호기 모두
    { const two = `24 04:30 ${A} 1호기 철수 / 24 04:30 ${B2} 2호기 철수`; same(two, ['모두', '다', '둘 다', '둘다', '전부', '같이'].map((x) => `04:30 1호기 2호기 ${x} 철수`), NOWS[0], { f: noRep }); same(`24 04:30 ${A} 1호기 선적 중단(악천후(강풍)) / 24 04:30 ${B2} 2호기 선적 중단(악천후(강풍))`, ['04:30 1호기 2호기 모두 강풍으로 선적 중단', '1,2호기 둘 다 강풍으로 선적 중단 04:30'], NOWS[0], { f: noRep }); }
    //  6 — 맞는 보고를 막지 않는다 · 안 멈춘 것은 안 적는다 · 복귀 취소
    { const w = [['2호기 04:30 야간작업 끝나서 선적 중단', `24 04:30 ${B2} 2호기 선적 중단(야간작업 끝나서)`], ['2호기 누가 다쳐서 선적 중단', `지금 ${B2} 2호기 선적 중단(누가 다쳐서)`], ['누가 다쳐서 선적 중단', '지금 박영수 배 멈춤(누가 다쳐서)'], ['2호기 곧 비 온다고 해서 중단', `지금 ${B2} 2호기 선적 중단(곧 비 온다고 해서)`], ['1호기 04:20 선적 완료했습니다 수고하셨습니다', `24 04:20 ${A} 1호기 선적 완료`]].map(([q, x]) => [q, got(q, NOWS[0], { f: noRep }), x]).filter((x) => x[1] !== x[2]); ok('6 — 사유 속 «끝나서·누가·곧» 과 끝인사는 보고를 막지 않는다', !w.length, w);
      const no = ['2호기 선적 중단 아직', '2호기 선적 중단은 아직이요', '누가 2호기 선적 중단했어', '곧 2호기 선적 중단', '2호기 곧 강풍으로 선적 중단', '끝나면 2호기 철수', '누가 철수했어', '2호기 왜 비 와서 중단했어', '2호기 누가 다쳐서 중단한 거야'].filter((q) => say(q, NOWS[0], { f: noRep }).rep.length); ok('6 — 물음·예정·안 멈춘 것은 그대로 안 적는다', !no.length, no);
      const s = seq([['04:21 1호기 철수', at('04:22')], ['1호기 복귀', at('04:25')], ['1호기 복귀 취소', at('04:26')]], { f: noWork }), x = U.craneLeftSpansOf(s.v).find((q) => q.no === 1); ok('6 — «복귀 취소» 는 그 복귀를 없던 것으로 — 1호기는 04:21 부터 그대로 철수', hm(x.from) === '24 04:21' && x.until === Infinity && /1호기 복귀 취소 — 04:25 복귀는 없던 것으로/.test(s.pl.readback) && U.reportTitleOf(s.rep[0]) === '호기 복귀 취소' && /^\[호기 복귀 취소\]/.test(s.rep[0].message), [x, s.pl]);
      ok('6 — 거둘 복귀가 없으면 없다고 한다', /복귀로 적힌 기록이 없어요/.test(got('1호기 복귀 취소', NOWS[0]))); }
    //  7 — 사유
    { const w = [['2호기 04:30 강풍으로 선적 중단 수고하셨습니다', `24 04:30 ${B2} 2호기 선적 중단(악천후(강풍))`], ['2호기 선적 중단 강풍이었어', `지금 ${B2} 2호기 선적 중단(악천후(강풍))`], ['04:30 작업 중단 선사 지시입니다 감사합니다', '24 04:30 박영수 배 멈춤(선사 지시)'], ['2호기 우천 중단 아니고 강풍 중단', `지금 ${B2} 2호기 선적 중단(악천후(강풍))`], ['1호기 아니고 2호기 강풍으로 선적 중단', `지금 ${B2} 2호기 선적 중단(악천후(강풍))`], ['2호기 선적 중단 세관 감사', `지금 ${B2} 2호기 선적 중단(세관 감사)`], ['우천 중단 아니고 강풍 중단', '지금 박영수 배 멈춤(악천후(강풍))'], ['2호기 전원이 나가서 중단', `지금 ${B2} 2호기 선적 중단(전원이 나가서)`],
      ['2호기 자리 확인 중이라 중단', `지금 ${B2} 2호기 선적 중단(자리 확인 중)`], ['자리 확인 중이라 작업 중단', '지금 박영수 배 멈춤(자리 확인 중)'], ['2호기 포맨이 중단하라고 해서 중단', `지금 ${B2} 2호기 선적 중단(포맨이 중단하라고 해서)`], ['포맨이 중단하라고 해서 작업 중단', '지금 박영수 배 멈춤(포맨이 중단하라고 해서)'], ['2호기 포맨이 중단하라고 해서', `지금 ${B2} 2호기 선적 중단(포맨이 중단하라고 해서)`]].map(([q, x]) => [q, got(q, NOWS[0], { f: noRep }), x]).filter((x) => x[1] !== x[2]); ok('7 — 사유는 말한 그대로 · 인사와 말끝은 뺀다', !w.length, w);
      const st = (v) => Object.values(v.reports).filter((r) => r.action === 'loading_pause' || r.type === 'external_pause').map(line).join(' / ');
      const a = seq([['2호기 선적 중단 야간작업 종료', at('04:31')], ['2호기 선적 중단 04:26이었어', at('04:33')]], { f: noWork }), b = say('중단 04:27이었어', at('04:34'), { v: clone(a.v), aw: a.aw, keepAw: true }); ok('7 — «중단 04:26이었어» 는 앞 중단의 시각 — 두 번째 중단을 만들지 않는다', st(a.v) === `24 04:26 ${B2} 2호기 선적 중단(야간작업 종료)` && st(b.v) === `24 04:27 ${B2} 2호기 선적 중단(야간작업 종료)`, [st(a.v), st(b.v), b.pl]);
      const c = say('중단 04:27이었어', at('04:34'), { f: noWork }); ok('7 — 고칠 중단이 없으면 묻는다', !c.rep.length && /고칠 중단 보고를 못 찾았어요/.test(c.pl.ask), c.pl); ok('7 — 사유 없이 말한 중단은 지금대로 사유를 묻는다', /중단 사유를 붙여 주세요/.test(got('2호기 선적 중단', NOWS[0], { f: noRep }))); }
    //  9 — 철수 취소
    { const a = seq([['22:40 1호기 철수', '2026-12-23 22:41'], ['04:21 1호기 철수 2호기로', at('04:40')]]), b = say('22:40 1호기 철수 취소', at('04:41'), { v: clone(a.v) }), left = U.craneMoveEventsOf(b.v).filter((e) => e.state === 'left').map((e) => hm(e.at)).join(); ok('9 — 시각을 말한 취소는 그 철수를 거둔다', left === '24 04:21' && /22:40 철수는 없던 것으로/.test(b.pl.readback), [left, b.pl]);
      ok('9 — 그 시각 철수가 없으면 아무것도 안 바꾼다', (() => { const c = say('04:10 1호기 철수 취소', at('04:41'), { v: clone(a.v) }); return !c.rep.length && /04:10 1호기 철수로 적힌 기록이 없어요/.test(c.pl.ask); })()); ok('9 — 보고 이름과 첫 줄이 «철수 취소»', U.reportTitleOf(b.rep[0]) === '호기 철수 취소' && b.rep[0].message.split('\n')[0] === '[호기 철수 취소]' && !/복귀/.test(b.rep[0].message), b.rep[0]);
      const eng = String(Q.answerOneRaw('1호기 철수 취소', { app: 'tally', mirBox: true, moveRecorder: true, voyage: a.v, info: a.v.info, vsl: 'ATPR', voyageKey: VK, containers: [], _trace: {} })); ok('9 — 미르 답도 «취소(복귀)» 라고 하지 않는다', /1호기 철수 취소 — 적을게요/.test(eng) && !/복귀/.test(eng), eng); }
    //  10 — 원래 사람
    { const who = (v, h) => { const c = U.crewPlacesOf(v, T(at(h))).cranes; return `${c[1]}·${c[2]}`; };
      const a = seq([['04:10 1호기에서 2호기로 이동', at('04:11')], ['04:25 2호기에서 1호기로 이동', at('04:26')]], { f: noWork }); ok('10 — 2호기에 갔다가 돌아오면 두 호기 모두 원래 사람', who(a.v, '04:20') === `undefined·${A}` && who(a.v, '04:31') === `${A}·${B2}`, [who(a.v, '04:20'), who(a.v, '04:31')]);
      const sw = [[['04:10 1호기에서 2호기로 이동', at('04:15')], ['04:10 2호기에서 1호기로 이동', at('04:16')]], [['1호기에서 2호기로 이동', at('04:15')], ['2호기에서 1호기로 이동', at('04:16')]], [['1호기는 2호기로 이동하고 2호기는 1호기로 이동', at('04:15')]]].map((l) => who(seq(l, { f: noWork }).v, '04:31')); ok('10 — 이름 없이 말한 맞바꿈 — 두 사람이 자리를 바꿔 모두 남는다', sw.every((x) => x === `${B2}·${A}`), sw); }
  }

  part('[11-3] 02e — 검수 3차 «부» 둘과 가벼운 셋');
  {
    const at = (h) => `2026-12-24 ${h}`, pm = (h) => `2026-12-23 ${h}`, o = { f: noRep, me: A }, st = (v) => Object.values(v.reports).filter((r) => r.type === 'crane_move' || /_pause$/.test(r.action || '') || r.type === 'external_pause').map(line).join(' / ');
    //  1 — 호기도 시각도 없는 완료·재개는 조회다(앞 판과 같은 뜻)
    { const asks = ['선적 다 끝났어', '선적 끝났어', '선적 완료됐어', '선적 끝', '양하 끝났어', '양하 재개', '선적 재개', '선적 전부 완료', '전체 선적 끝났어', '양하 전부 완료', '선적 모두 끝났어', '선적 종료', '04:20에 선적 끝났어?', '04:20에 선적 끝났나'], w = asks.filter((q) => say(q, at('04:40'), o).wr); ok('1 — 호기도 시각도 없는 완료·재개, 시각이 있어도 묻는 말은 적지 않는다', !w.length, w);
      const eng = String(Q.answerOneRaw('미르야 선적 다 끝났어', { app: 'tally', mirBox: true, moveRecorder: true, voyage: ship(T(at('04:40')), noRep), info: FX.info, vsl: 'ATPR', voyageKey: VK, containers: [], mode: 'loading', modeChoice: 'both', _trace: {} })); ok('1 — «미르야 선적 다 끝났어» 의 답은 보고 확인이 아니다', !/작업보고|적을게요|적었어요/.test(eng), eng);
      const s = say('04:20 선적 완료', at('04:40'), o); ok('1 — 시각을 말하면 말한 사람 호기의 보고', line(s.rep[0]) === `24 04:20 ${A} 1호기 선적 완료`, s.pl); ok('1 — «04:20 전 호기 선적 완료» 는 두 호기 모두', say('04:20 전 호기 선적 완료', at('04:40'), o).rep.length === 2);
      //  검수 4차 — 이름이나 «전 호기» 가 붙어도 시각도 호기 번호도 없으면 조회다
      const mix = [A, B2, `${A} 검수원`, '전 호기', '모든 호기', '두 호기', '전체'].flatMap((x) => ['선적 끝났어', '선적 다 끝났어', '선적 완료', '선적 완료했습니다', '작업 끝났어', '선적 종료', '작업 종료', '양하 끝났어', '선적 재개', '작업 재개했어'].map((e) => `${x} ${e}`)), m = mix.filter((q) => say(q, at('04:40'), o).wr); ok(`1 — 이름·전 호기 × 끝맺음 ${mix.length}가지는 적지 않는다`, !m.length, m.slice(0, 6));
      ok('1 — 시각이나 호기 번호가 있으면 적는다', line(say(`04:20 ${B2} 선적 완료`, at('04:40'), o).rep[0]) === `24 04:20 ${B2} 2호기 선적 완료` && line(say('1호기 선적 끝났어', at('04:40'), o).rep[0]) === `지금 ${A} 1호기 선적 완료` && line(say(`${A} 1호기 선적 끝났어`, at('04:40'), o).rep[0]) === `지금 ${A} 1호기 선적 완료`); }
    //  2 — 어느 보고를 고치나
    { const a = seq([['22:00 2호기 우천으로 선적 중단', pm('22:01')], ['22:30 2호기 선적 재개', pm('22:31')], ['2호기 야식 중단 23:30이었어', pm('23:35')]], { f: noRep }); ok('2 — 재개한 뒤의 «이었어» 는 새 중단이다', st(a.v) === `23 22:00 ${B2} 2호기 선적 중단(악천후(우천)) / 23 23:30 ${B2} 2호기 선적 중단(야식)`, [st(a.v), a.pl]);
      const b = seq([['01:00 1호기 우천으로 선적 중단', at('01:01')], ['02:00 1호기 선적 재개', at('02:01')], ['04:15 1호기 야식으로 선적 중단', at('04:16')], ['1호기 우천 중단 01:03으로 고쳐', at('04:20')]], { f: noRep }); ok('2 — 말한 사유와 같은 보고를 고친다', st(b.v) === `24 01:03 ${A} 1호기 선적 중단(악천후(우천)) / 24 04:15 ${A} 1호기 선적 중단(야식)`, [st(b.v), b.pl]);
      const c = say('1호기 중단 01:10으로 고쳐', at('04:21'), { v: clone(b.v), aw: b.aw, keepAw: true }); ok('2 — 사유를 안 말하면 말한 시각에 가까운 보고', st(c.v) === `24 01:10 ${A} 1호기 선적 중단(악천후(우천)) / 24 04:15 ${A} 1호기 선적 중단(야식)`, [st(c.v), c.pl]);
      const c2 = say('1호기 우천 중단 04:10으로 고쳐', at('04:21'), { v: clone(b.v), aw: b.aw, keepAw: true }); ok('2 — 다른 사유의 보고가 더 가까워도 말한 사유의 것을 고친다', st(c2.v) === `24 04:10 ${A} 1호기 선적 중단(악천후(우천)) / 24 04:15 ${A} 1호기 선적 중단(야식)`, [st(c2.v), c2.pl]);
      const d = seq([['22:40 1호기 철수', pm('22:41')], ['1호기 철수 04:21이었어', at('04:22')]], { f: noRep }); ok('2 — 철수 뒤 다시 일했으면 «이었어» 는 새 철수다', st(d.v) === `23 22:40 ${A} 1호기 철수 / 24 04:21 ${A} 1호기 철수`, [st(d.v), d.pl]);
      const e = say('1호기 철수 22:45로 고쳐', at('04:23'), { v: clone(d.v) }); ok('2 — 철수도 가까운 것을 고친다(가장 늦은 것이 아니다)', st(e.v) === `23 22:45 ${A} 1호기 철수 / 24 04:21 ${A} 1호기 철수`, [st(e.v), e.pl]);
      const f = seq([['01:00 1호기 우천으로 선적 중단', at('01:01')], ['01:10 1호기 야식으로 선적 중단', at('01:11')], ['1호기 중단 01:05로 고쳐', at('01:20')]], { f: noRep }); ok('2 — 똑같이 맞으면 어느 것인지 묻는다', !f.rep.length && /01:00 .*우천.* · 01:10 .*야식.* 가운데 어느 보고를 고칠까요/.test(f.pl.ask), f.pl); }
    //  3 — 가벼운 셋
    { same(`24 04:30 ${A} 1호기 철수 / 24 04:30 ${B2} 2호기 철수`, ['두 호기 다 철수 04:30', '04:30 두 호기 철수', '두 호기 모두 04:30 철수'], NOWS[0], { f: noRep }); same(`24 04:30 ${B2} 2호기 선적 완료`, ['2호기 04:30 다 끝나서 선적 완료', '2호기 04:30 선적 완료하고 퇴근', '2호기 04:30 선적 완료 확인 부탁드립니다'], NOWS[0], { f: noRep });
      same(`24 04:30 ${B2} 2호기 선적 중단(악천후(강풍))`, ['확인 부탁드립니다', '하고 퇴근', '끝', '. 끝'].map((x) => `2호기 04:30 강풍으로 선적 중단 ${x}`).concat('2호기 04:30 선적 중단 강풍 끝', '2호기 04:30 선적 중단 강풍 확인 부탁드립니다'), NOWS[0], { f: noRep }); ok('3 — «야간작업 끝» 의 «끝» 은 사유다', got('2호기 04:30 선적 중단 야간작업 끝', NOWS[0], { f: noRep }) === `24 04:30 ${B2} 2호기 선적 중단(야간작업 끝)`); }
  }

  part('[12] 두 미르 칸을 실제로 띄워 말한다 — 저장·되읽기·실패·동시');
  Date.now = realNow;
  if (process.env.NOUI !== '1') {   // NOUI=1 — 변이 시험처럼 말·계획만 여러 번 돌릴 때
    const ent = path.join(TMP, 'ui.jsx');
    fs.writeFileSync(ent, `import React from 'react'; import { createRoot } from 'react-dom/client'; import MirFab from ${JSON.stringify(ROOT + '/src/components/MirFab.jsx')}; import SearchPanel from ${JSON.stringify(ROOT + '/src/components/SearchPanel.jsx')}; import { ListTab } from ${JSON.stringify(ROOT + '/src/pages/VoyagePage.jsx')}; import { setServerRoles } from ${JSON.stringify(ROOT + '/src/staffList.js')};
window.__roles = setServerRoles; const roots = {};
window.__show = (kind, props) => { const el = document.getElementById('root'); roots.r = roots.r || createRoot(el); roots.r.render(React.createElement(kind === 'fab' ? MirFab : kind === 'tab' ? ListTab : SearchPanel, props)); };`);
    const uo = path.join(TMP, 'ui.js');
    await esb.build({ entryPoints: [ent], bundle: true, outfile: uo, logLevel: 'error', loader, jsx: 'automatic', external: ['fs', 'path', 'url'], alias, nodePaths: [path.join(ROOT, 'node_modules')], define: { 'process.env.NODE_ENV': '"development"', 'import.meta.env': '{}', 'import.meta.url': '"http://localhost/"' }, format: 'iife', platform: 'browser' });
    const code = fs.readFileSync(uo, 'utf8'), { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
    const ME = '박영수';
    //  한 화면 — 지금 시각을 옮겨 놓고 앱과 같은 부품으로 말한다. ask 는 답이 올 때까지 기다려 화면 글과 그 뒤의 DB 를 돌려준다.
    const boot = async (kind, now, f) => {
      const at = T(now), dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' }), w = dom.window, d = w.document, H = { w, d, errs: [] };
      w.addEventListener('error', (e) => H.errs.push(e.message)); for (const k of ['warn', 'log', 'error', 'info']) w.console[k] = () => {};
      w.eval(`(() => { const R = Date; let off = ${at} - R.now(); window.__later = (ms) => { off += ms; }; class D extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } } window.Date = D; })()`);
      w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }); w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = function () {}; w.global = w; w.fetch = () => Promise.reject(new Error('연막: 네트워크 없음')); w.__fbShipBayDict = {};
      w.SpeechSynthesisUtterance = function (t) { this.text = t; }; w.speechSynthesis = { speak() {}, cancel() {}, getVoices() { return []; } }; w.alert = () => {}; w.confirm = () => true;
      w.localStorage.setItem('tallyone_work_choice', JSON.stringify({ name: ME, ymd: '2026-12-24', mode: 'work', voyageKey: VK, equip: '1호기', shift: 'night', at })); w.localStorage.setItem('tallyone_me_today', JSON.stringify({ name: ME, ymd: '2026-12-24' }));
      const v = ship(at, f); w.__memdb = { voyages: { [VK]: clone(v) }, activeWork: { [VK]: clone(RUN) }, inspectors: clone(INSP) };
      w.eval(code); w.__roles({ [A]: '검수', [B2]: '검수', [C3]: '검수', [ME]: '검수' });
      H.reps = () => Object.entries(w.__memdb.voyages[VK].reports || {}).filter(([k]) => +k >= at).map(([, r]) => r);
      H.now = () => w.__memdb.voyages[VK];
      const txt = () => d.body.textContent;
      if (kind === 'fab') {
        w.__show('fab', { voyages: { [VK]: v }, inspector: ME, isChief: true }); await sleep(250);
        d.querySelector('button[aria-label="미르에게 묻기"]').click(); await sleep(80);
        H.fresh = async () => { w.__show('fab', { voyages: { [VK]: clone(w.__memdb.voyages[VK]) }, inspector: ME, isChief: true }); await sleep(120); };   // 앱에서는 구독이 새 항차를 내려준다
        H.ask = async (q, ms = 700) => { const el = d.getElementById('mirFabIn'); Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(el, q); el.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(20); [...d.querySelectorAll('button')].find((b) => b.textContent.trim() === '질문').click(); await sleep(ms); return txt(); };
      } else if (kind === 'tab') {   // 양하·선적 탭 검색칸 — 답 카드(InlineAnswerCard)
        H.show = async () => { const v2 = clone(H.now()); w.__show('tab', { voyageKey: VK, mode: 'loading', containers: [], ediMap: {}, recMap: {}, xrayMap: {}, xraySeals: {}, compMap: {}, inspector: ME, onOpenContainer() {}, vsl: 'ATPR', pier: 'PNCT', voyageInfo: v2.info, briefCtx: { voyage: v2, voyageKey: VK, info: v2.info, inspector: ME, comp: {} } }); await sleep(200); }; await H.show();
        H.ask = async (q, ms = 700) => { const el = [...d.querySelectorAll('input')].find((x) => /찾|질문|검색|조회|번호/.test(x.placeholder || '')) || d.querySelector('input'); Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(el, q); el.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(30); el.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await sleep(ms); return txt(); };
      } else {
        const show = (q) => w.__show('sp', { voyage: H.now(), voyageKey: VK, inspector: ME, onOpenContainer() {}, mode: 'loading', relayQuery: q, onOpenPlan() {} });
        H.ask = async (q, ms = 700) => { show(q); await sleep(ms); return txt(); };
      }
      H.end = () => { try { w.close(); } catch (e) { /* 끝 */ } };
      return H;
    };
    //  양하·선적 탭 — 교대 답 글은 저장한 것과 같다(이동 보고로 옮겨 온 사람이 앞사람 · 다음 분에 다시 그려도 · 못 적으면 그렇다고)
    { const H = await boot('tab', '2026-12-24 04:35', (v) => { v.reports[T('2026-12-24 04:22')] = { type: 'crane_move', kind: 'withdraw', equip: '1호기', to: '2호기', by: A, relayBy: ME, via: 'mir', reason: '철수', saidAt: T('2026-12-24 04:21'), ts: T('2026-12-24 04:22') }; }), saved = () => Object.values(H.now().info.crewPoolLog || {}).map((x) => `${hm(x.at).slice(3)} ${x.equip} ${x.name}(←${x.from})`);
      let t = await H.ask(`2호기 ${A} ${B2} 교대`); ok('양하·선적 탭 — 교대 답 글이 저장된 것과 같다', saved().length === 1 && saved()[0].endsWith(`2호기 ${B2}(←${A})`) && t.includes(saved()[0]) && /교대를 적었어요/.test(t), [saved(), t.slice(-300), H.errs.slice(0, 2)]);
      H.w.__later(3 * 60000); await H.show(); t = H.d.body.textContent; ok('양하·선적 탭 — 몇 분 뒤 다시 그려도 저장된 그대로', t.includes(saved()[0]) && !t.includes(`${A}(←${B2})`), [saved(), t.slice(-300)]);
      t = await H.ask(`2호기 ${B2} ${C3} 교대`); ok('양하·선적 탭 — 이어진 다른 교대도 적히고 그대로 되읽는다', saved().length === 2 && saved().some((x) => x.endsWith(`2호기 ${C3}(←${B2})`) && t.includes(x)), [saved(), t.slice(-300)]); H.end();
      const F0 = await boot('tab', '2026-12-24 04:35'); F0.w.__memfail = (p2) => /info/.test(p2); t = await F0.ask(`2호기 ${B2} ${A} 교대`); ok('양하·선적 탭 — 못 적었으면 답 글도 그렇다고 한다', !F0.now().info.crewPoolLog && /교대 기록이 안 됐어요/.test(t) && !/적을게요|적었어요/.test(t), t.slice(-300)); F0.end(); }
    //  02d 8 — 탭 검색칸은 적지 않는 말에 «적을게요» 라고 하지 않는다
    { const H = await boot('tab', '2026-12-24 04:35'), out = []; for (const q of ['미르 강풍으로 작업 중단', '미르 작업 중단 강풍대기', '미르 2호기 선적 중단 강풍', '미르 1호기 철수', '강풍으로 작업 중단']) { const x = await H.ask(q, 350); if (/적을게요|적었어요/.test(x)) out.push([q, x.slice(-200)]); } ok('양하·선적 탭 — 적지 않는 보고 말에 «적을게요» 라고 하지 않는다', !out.length && !H.reps().length, out);
      const e = String(Q.answerOneRaw('미르 강풍으로 작업 중단', { app: 'tally', limited: true, voyage: H.now(), info: H.now().info, vsl: 'ATPR', voyageKey: VK, containers: [], _trace: {} })); ok('양하·선적 탭 — 배 전체 멈춤도 다른 보고 말과 같은 안내', /이 화면에서는 작업보고가 적히지 않아요/.test(e) && !/적을게요/.test(e), e); H.end(); }
    const Q9 = '2026-12-24 09:13', both = [['fab', '떠 있는 미르', 'ATPR '], ['sp', '통합검색', '미르야 ']];
    const said = {};
    for (const [k, ko, pre] of both) {
      const H = await boot(k, Q9, (v) => { for (const [ts, r] of Object.entries(v.reports)) if (r.action === 'loading_pause') delete v.reports[ts]; }); let t = await H.ask(`${pre}04:21 1호기 철수 2호기로 이동`); let r = H.reps();
      ok(`${ko} — «04:21 1호기 철수 2호기로 이동» 이 한 건 적히고 되읽는다`, r.length === 1 && line(r[0]) === `24 04:21 ${A} 1호기→2호기 철수` && r[0].relayBy === ME && new RegExp(`📝 ATPR 04:21 ${A} 1호기 철수 → 2호기 — 적었어요`).test(t), [r, t.slice(-400), H.errs.slice(0, 2)]);
      t = await H.ask(`${pre}${B2} 04:30 2호기 선적 중단 야간작업 종료`); r = H.reps(); ok(`${ko} — 이름·시각·호기·사유가 든 중단`, r.length === 2 && line(r[1]) === `24 04:30 ${B2} 2호기 선적 중단(야간작업 종료)` && H.w.__memdb.activeWork[VK]['2호기'].loading.status === 'paused' && hm(H.w.__memdb.activeWork[VK]['2호기'].loading.pausedAt) === '24 04:30', [r[1], t.slice(-300)]);
      t = await H.ask(`${pre}25:10 1호기 복귀`); ok(`${ko} — 없는 시각은 안 적고 묻는다`, H.reps().length === 2 && /«25:10» 는 없는 시각이에요/.test(t) && !/복귀 — 적었어요/.test(t), t.slice(-300));
      t = await H.ask(`${pre}2호기 종료 04:20`); ok(`${ko} — «2호기 종료» 는 묻는다`, H.reps().length === 2 && /다 끝냈는지, 오늘 작업만 끝난 건지/.test(t), t.slice(-300));
      t = await H.ask(`${pre}보고 취소`); r = H.reps(); ok(`${ko} — «보고 취소» 는 방금 적은 중단을 거둔다`, r.length === 1 && /1건을 지웠어요/.test(t) && H.w.__memdb.activeWork[VK]['2호기'].loading.status === 'running', [r.length, t.slice(-200)]);
      ok(`${ko} — 화면 오류 없음`, !H.errs.length, H.errs.slice(0, 3)); H.end();
      //  02d 4 — 컨번호가 든 보고(두 칸이 같은 기록)
      { const X = await boot(k, Q9, noRep), a1 = `${pre}1호기 SKLU1627337 때문에 04:10 선적 중단`, a2 = `${pre}HALU 컨 데미지로 중단`; await X.ask(a1); t = await X.ask(a2); r = X.reps().map(line).join(' / '); ok(`${ko} — 컨번호는 배 이름이 아니다`, r === `24 04:10 ${A} 1호기 선적 중단(SKLU1627337) / 지금 ${ME} 배 멈춤(HALU 컨 데미지)`, [r, t.slice(-300)]); X.end(); }
      //  바로잡기 — 먼저 시각 없이, 이어서 시각을 붙여(기다리지 않고 바로)
      const G = await boot(k, Q9); await G.ask(`${pre}1호기 철수`, k === 'fab' ? 700 : 60); t = await G.ask(`${pre}04:21 1호기 철수`, 900);
      //  고정 대기만으로는 바쁜 기계에서 아직 안 적힌다 — 바로잡은 기록과 답 글이 올 때까지 더 기다린다(상한 20초). 단언은 그대로다.
      for (let i = 0; i < 400 && !((G.reps()[0] || {}).edits && /바로잡았어요/.test(G.d.body.textContent)); i++) await sleep(50);
      t = G.d.body.textContent; r = G.reps();
      ok(`${ko} — «1호기 철수» 뒤 «04:21 1호기 철수» 는 한 건으로 바로잡힌다`, r.length === 1 && hm(r[0].saidAt) === '24 04:21' && !!r[0].edits && r[0].edits.length === 1 && /바로잡았어요/.test(t), [r, t.slice(-300)]);
      t = await G.ask(`${pre}보고 취소`); r = G.reps(); ok(`${ko} — 바로잡은 것을 취소하면 바로잡기 전으로`, r.length === 1 && !r[0].saidAt && /바로잡기 전으로 되돌렸어요/.test(t), [r, t.slice(-200)]); G.end();
      //  저장 실패 — 적었다고 하지 않는다
      const F1 = await boot(k, Q9); F1.w.__memfail = (p2) => /reports|inspectors/.test(p2); t = await F1.ask(`${pre}04:21 1호기 철수`); ok(`${ko} — 읽기가 막히면 안 적고 그렇다고 말한다`, !F1.reps().length && /적지 못했어요/.test(t) && !/— 적었어요/.test(t), t.slice(-300)); F1.end();
      //  앞 판(5.67-01)이 적은 보고 — saidAt·relayBy 가 없다
      const O1 = await boot(k, Q9, (v) => { const ts = T('2026-12-24 08:50'); v.reports[ts] = { type: 'crane_move', kind: 'withdraw', equip: '1호기', to: '', reason: '철수', via: 'mir', by: ME, ts, message: '[호기 철수 보고]\n선박: ATPR\n호기: 1호기\n(미르에게 말로 알림 — 박영수)' }; });
      t = await O1.ask(`${pre}04:21 1호기 철수`); const om = Object.values(O1.now().reports).filter((x) => x.type === 'crane_move'); ok(`${ko} — 앞 판이 적은 철수도 시각을 붙여 말하면 바로잡힌다`, om.length === 1 && hm(om[0].saidAt) === '24 04:21' && om[0].ts === T('2026-12-24 08:50'), [om, t.slice(-200)]); O1.end();
      //  교대 — 5.22 기록 한 벌
      const C = await boot(k, NOWS[0]); t = await C.ask(`${pre}01:00 1호기 ${A} ${C3} 교대`); const lg = Object.values(C.now().info.crewPoolLog || {}); ok(`${ko} — 교대가 그 시각에 기록된다`, lg.length === 1 && lg[0].name === C3 && hm(lg[0].at) === '24 01:00' && lg[0].equip === '1호기' && !C.reps().length, [lg, t.slice(-300)]); C.end();
      const C2 = await boot(k, NOWS[0]); C2.w.__memfail = (p2) => /info/.test(p2); t = await C2.ask(`${pre}01:00 1호기 ${A} ${C3} 교대`); ok(`${ko} — 교대 저장이 막히면 화면에 말한다`, !C2.now().info.crewPoolLog && /교대 기록이 안 됐어요/.test(t), t.slice(-300)); C2.end();
      //  물음은 안 적는다 · 시각 없는 말은 종전 기록
      const N = await boot(k, Q9); await N.ask(`${pre}1호기 04:21에 철수했어?`); ok(`${ko} — 물음은 안 적는다`, !N.reps().length); t = await N.ask(`${pre}1호기 철수`); r = N.reps(); ok(`${ko} — 시각 없는 말은 지금·말한 사람으로`, r.length === 1 && !r[0].saidAt && r[0].by === ME, r); said[k] = r[0] && r[0].message; N.end();
      //  02c — 다른 배 이름 · 시각 없는 교대 · 한마디에 두 건 · 철수 취소
      if (k === 'fab') for (const [q, want, f] of [['1호기 04:21 철수', `24 04:21 ${A} 1호기 철수`], [`${A} 04:21 철수`, `24 04:21 ${A} 1호기 철수`], ['01:00 1호기 장비교체', `24 01:00 ${A} 1호기 철수(장비교체)`], ['2호기 스프레더 고장으로 중단 03:20', `24 03:20 ${B2} 2호기 선적 중단(스프레더 고장)`], ['04:15 1호기 선적 완료', `24 04:15 ${A} 1호기 선적 완료`], ['1호기 03:12 콘박스 20자 3개', `24 03:12 ${A} 1호기 콘박스 20자 3개`], ['03:00 우천으로 작업 중단', '24 03:00 박영수 배 멈춤(악천후(우천))']]) {
        const X = await boot(k, Q9, noRep); t = await X.ask(q); const n0 = X.reps().length, b = [...X.d.querySelectorAll('button')].find((z) => z.textContent.trim().startsWith('ATPR ') && !/질문/.test(z.textContent)); const lab = b ? b.textContent.trim() : '';
        if (b) { b.click(); await sleep(800); } r = X.reps(); ok(`${ko} — 배를 물을 때 뜬 단추 «${lab || q}» 를 누르면 그대로 적힌다`, !n0 && !!b && r.length === 1 && line(r[0]).startsWith(want), [lab, n0, r.map(line), t.slice(-260)]); X.end();
      }
      { const X = await boot(k, Q9), h = k === 'fab' ? '' : '미르야 '; t = await X.ask(`${h}KSKM 1호기 철수`); ok(`${ko} — 다른 배 이름을 붙인 철수는 열린 배에 안 적고 한 번만 왜인지 말한다`, !X.reps().length && (t.match(/에는 안 적었어요/g) || []).length <= 1 && (/KSKM 보고라 ATPR에는 안 적었어요/.test(t) || (k === 'fab' && /어느 배|배 이름/.test(t))), t.slice(-260)); X.end(); }
      { const X = await boot(k, NOWS[0]); t = await X.ask(`${pre}2호기 ${B2} ${A} 교대`); const g = Object.values(X.now().info.crewPoolLog || {}); ok(`${ko} — 시각 없는 교대는 지금의 교대로 기록된다(등록으로 안 남는다)`, g.length === 1 && g[0].name === A && g[0].equip === '2호기' && Math.abs(g[0].at - T(NOWS[0])) < 120000, [g, t.slice(-200)]); X.end(); }
      { const X = await boot(k, Q9, noRep); t = await X.ask(`${pre}1호기 04:15 선적 완료 2호기 04:20 선적 완료`); r = X.reps(); ok(`${ko} — 한마디 두 건이 둘 다 적힌다`, r.map(line).join(' / ') === `24 04:15 ${A} 1호기 선적 완료 / 24 04:20 ${B2} 2호기 선적 완료` && /2건 적었어요/.test(t), [r.map(line), t.slice(-300)]); t = await X.ask(`${pre}보고 취소`); ok(`${ko} — «보고 취소» 는 두 건 모두 거둔다`, !X.reps().length && /2건을 지웠어요/.test(t), t.slice(-200)); X.end(); }
      { const X = await boot(k, Q9); await X.ask(`${pre}04:21 1호기 철수`); if (X.fresh) await X.fresh(); t = await X.ask(`${pre}1호기 철수 취소`); ok(`${ko} — 철수 취소 뒤에는 빠진 호기가 없다`, !U.craneLeftSpansOf(X.now()).length && /없던 것으로/.test(t), [X.reps(), t.slice(-300)]); X.end(); }
      const S1 = await boot(k, Q9); t = await S1.ask(`${pre}03:00 강풍으로 작업 중단`); r = S1.reps(); ok(`${ko} — 배 전체 멈춤도 말한 시각으로`, r.length === 1 && r[0].type === 'external_pause' && hm(r[0].saidAt) === '24 03:00' && /03:00/.test(t), [r, t.slice(-200)]); S1.end();
    }
    ok('두 칸이 같은 글을 남긴다', said.fab && said.fab === said.sp, said);
    {   // 서버가 거절 · 답 없음 · 안 닿음(되읽기 불일치)
      const D = await boot('fab', Q9); D.w.__updDrop = () => true; let t = await D.ask('ATPR 1호기 철수', 500); D.w.__updDrop = null; D.now().reports[T(Q9) + 5] = { type: 'crane_move', kind: 'withdraw', equip: '1호기', to: '', reason: '철수', via: 'mir', by: ME, ts: T(Q9) + 5, message: 'x' };
      D.w.__updDrop = () => true; t = await D.ask('ATPR 04:21 1호기 철수', 900); ok('바로잡은 시각이 되읽히지 않으면 «바로잡았어요» 라고 하지 않는다', !/바로잡았어요/.test(t) && /확인하지 못했어요/.test(t), t.slice(-300)); D.end();
      const Z = await boot('fab', Q9); Z.w.__updhang = () => true; t = await Z.ask('ATPR 04:21 1호기 철수', 900); const early = /적었어요/.test(t); await sleep(8200); t = Z.d.body.textContent; ok('답이 없는 저장 — 기다리는 동안에도, 8초 뒤에도 «적었어요» 라고 하지 않는다', !early && !/— 적었어요/.test(t) && /아직 저장 확인을 못 받았어요/.test(t), t.slice(-300)); Z.end();
      const X = await boot('fab', Q9); const p1 = X.ask('ATPR 04:21 1호기 철수', 30), _ = await p1; await X.ask('ATPR 04:21 1호기 철수', 900); ok('빠르게 두 번 보내도 한 건', X.reps().length === 1, X.reps()); X.end();
    }
  }

  Date.now = realNow; console.warn = cw;
  console.log(`\n${bad ? '✘' : '✔'} 5.68 미르에게 알리는 보고 연막검사 — ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✘ 연막검사 실행 오류', e); process.exit(1); });
