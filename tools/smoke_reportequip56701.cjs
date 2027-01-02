// 5.67-01 연막검사 — 보고의 «내 호기»: 사람이 고른 호기가 조 등록보다 늦으면 그 뒤 보고는 바꾼 호기다. 실자료(ATPR 2657W 2026-12-24 — 1호기 등록, 04:21:50 에 2호기로 바꿈, 04:30 중단 보고가 1호기로 나감)
//   ① 판정 한 벌 ② 고른 기록(기기) — 배·사람마다 따로 · 깨진 저장소 ③ 실제 앱(App)을 띄워 헤더에서 바꾸고 → [2호기 선적 중단] → 보고 · 새로고침·재로그인·로그아웃. 실 Firebase 로 나가는 통로는 없다(메모리 DB).
//   실행 — node tools/smoke_reportequip56701.cjs [repoRoot]
'use strict';
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.resolve(process.argv[2] || process.cwd()), HERE = path.join(__dirname, '..');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clone = (o) => JSON.parse(JSON.stringify(o));
let n = 0, bad = 0;
const ok = (m, c, d) => { n++; console.log(`  ${c ? '✔' : '✘'} ${m}${c || d === undefined ? '' : ' — ' + (typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 700)}`); if (!c) bad++; };
const FX = JSON.parse(fs.readFileSync(path.join(HERE, 'tools/fixtures/atpr2657w_56701.json'), 'utf8'));
const SW = JSON.parse(fs.readFileSync(path.join(HERE, 'tools/fixtures/myequip52403.json'), 'utf8'));
const VK = FX.key, ME = '홍길동', YOU = '김철수', EQ = ['1호기', '2호기', '3호기', '4호기', '5호기'];
const T = (s) => new Date(s.replace(' ', 'T') + '+09:00').getTime();
const REG = FX.info.craneCrew['12-23 야간']['1호기'].at, PICK = FX.pickAt;
const before = () => { const v = { info: clone(FX.info), loading: clone(FX.loading), reports: {} }; for (const [k, r] of Object.entries(FX.reports)) if (+k < PICK) v.reports[k] = r; return v; };

(async () => {
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'req56701_'));
  process.on('exit', () => fs.rmSync(TMP, { recursive: true, force: true }));
  const esb = require(path.join(ROOT, 'node_modules/esbuild'));
  const S = path.join(ROOT, 'tools/stub_fbdb_mem.js'), hook = path.join(TMP, 'fb.js');
  fs.writeFileSync(hook, `import * as M from ${JSON.stringify(S)}; export * from ${JSON.stringify(S)};
const subs = new Set(); const fire = () => setTimeout(() => { for (const s of [...subs]) M.onValue(s.r, s.cb); }, 0);
export const onValue = (r, cb) => { const s = { r, cb }; if (!String(r.path).startsWith('.info')) subs.add(s); M.onValue(r, cb); return () => subs.delete(s); };
export const set = async (r, v) => { const p = M.set(r, v); fire(); return p; };
export const update = async (r, v) => { const p = M.update(r, v); fire(); return p; };
export const remove = async (r) => { const p = M.remove(r); fire(); return p; };
export class GoogleAuthProvider {}
${['getAuth', 'initializeAuth', 'signInAnonymously', 'signOut', 'linkWithPopup', 'signInWithPopup', 'signInWithRedirect', 'signInWithCredential', 'getRedirectResult', 'getMessaging', 'getToken', 'deleteToken'].map((k) => `export const ${k} = async () => ({});`).join('\n')}
export const onAuthStateChanged = () => () => {}, onMessage = () => () => {}, isSupported = async () => false, indexedDBLocalPersistence = {}, browserLocalPersistence = {}, browserPopupRedirectResolver = {};`);
  const alias = {}; for (const k of ['app', 'database', 'storage', 'auth', 'messaging']) alias['firebase/' + k] = hook; alias['pdfjs-dist/build/pdf'] = path.join(ROOT, 'tools/stub_pdfjs.js');
  const loader = { '.js': 'jsx', '.jsx': 'jsx', '.png': 'dataurl', '.json': 'json', '.webp': 'dataurl', '.css': 'empty' };

  console.log('[1] 판정 — 언제 골랐나로 가린다');
  const store = {}; let full = false;
  const LS = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { if (full) throw new Error('QuotaExceeded 흉내'); store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  const events = [];
  global.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent: (e) => { events.push([e.type, e.detail]); return true; }, localStorage: LS, sessionStorage: LS, location: { hash: '' } };
  global.localStorage = LS; global.sessionStorage = LS; global.CustomEvent = class { constructor(t, o) { this.type = t; this.detail = o && o.detail; } };
  global.document = { addEventListener() {}, createElement: () => ({ style: {} }), documentElement: { style: {} } };
  await esb.build({ stdin: { contents: 'export * as U from "./src/utils.js"; export * as W from "./src/workChoice.js"; export * as F from "./src/firebase.js"; export * as C from "./src/craneAsk.js"; export * as TC from "./src/crewTimed.js"; export { OWNER_NAME } from "./src/adminGuard.js";', resolveDir: ROOT, loader: 'js' },
    bundle: true, platform: 'node', format: 'cjs', outfile: path.join(TMP, 'm.cjs'), logLevel: 'error', loader, jsx: 'automatic', define: { 'import.meta.env': '{}' }, alias });
  const { U, W, F, C, TC, OWNER_NAME } = require(path.join(TMP, 'm.cjs'));
  const realNow = Date.now, cw = console.warn; let clock = PICK + 60000; Date.now = () => clock; console.warn = () => {};
  const V = (f) => { const v = before(); if (f) f(v); return v; };
  const mine = (v, pick, head = '2호기') => U.myReportEquipOf(v, ME, EQ, head, pick);
  const p2 = { equip: '2호기', at: PICK };
  ok('사건 — 1호기 등록 뒤 04:21:50 에 2호기를 골랐으면 2호기', mine(V(), p2) === '2호기', mine(V(), p2));
  ok('언제 골랐는지 모르는 머리 호기는 종전대로 — 등록 1호기', mine(V(), null) === '1호기' && U.myReportEquipOf(V(), ME, EQ, '2호기') === '1호기');
  ok('등록보다 먼저 고른 호기는 등록에 진다 — 1호기', mine(V(), { equip: '2호기', at: REG - 1000 }) === '1호기');
  ok('고른 뒤 다시 조 등록(3호기)이 오면 3호기 — 옛 칸(1호기)이 남아 있어도', mine(V((v) => { v.info.craneCrew['12-23 야간']['3호기'] = { name: ME, at: PICK + 9000 }; }), p2) === '3호기');
  ok('남의 등록이 늦게 와도 흔들리지 않는다', mine(V((v) => { v.info.craneCrew['12-23 야간']['4호기'] = { name: YOU, at: PICK + 9000 }; }), p2) === '2호기');
  const mv = (at, from, to, by = ME) => (v) => { v.reports[at] = { type: 'crane_move', kind: 'move', equip: from, to, by }; };
  ok('5.61 — 등록 뒤 1→3호기 이동 보고면 3호기(고른 적 없음)', mine(V(mv(REG + 5000, '1호기', '3호기')), null) === '3호기');
  ok('이동 보고 뒤 2호기를 골랐으면 2호기', mine(V(mv(REG + 5000, '1호기', '3호기')), p2) === '2호기');
  ok('고른 뒤 2→4호기 이동 보고면 4호기', mine(V(mv(PICK + 5000, '2호기', '4호기')), p2) === '4호기');
  ok('이동한 뒤 처음 호기를 다시 골랐으면 그 호기', mine(V(mv(REG + 5000, '1호기', '3호기')), { equip: '1호기', at: PICK }) === '1호기');
  ok('남이 보낸 이동 보고는 안 따라간다', mine(V(mv(PICK + 5000, '2호기', '4호기', YOU)), p2) === '2호기');
  ok('이 부두에 없는 번호를 골랐으면 버린다', mine(V(), { equip: '7호기', at: PICK }) === '1호기');
  ok('등록이 없으면 — 고른 호기 > 내 마지막 시작 보고 > 머리 호기', mine(V((v) => { delete v.info.craneCrew; }), p2) === '2호기' && mine(V((v) => { delete v.info.craneCrew; }), null) === '1호기' && mine(V((v) => { delete v.info.craneCrew; v.reports = {}; }), null) === '2호기');
  ok('공동 담당 — 넘겨받은 기록보다 늦게 골랐으면 고른 호기, 먼저면 넘겨받은 호기', (() => { const pool = (at) => V((v) => { v.info.crewPool = { names: [ME, YOU], at: REG }; v.info.crewPoolLog = { [`${at}_3`]: { at, equip: '3호기', name: ME } }; }); return mine(pool(PICK - 5000), p2) === '2호기' && mine(pool(PICK + 5000), p2) === '3호기'; })());
  { const v = { info: SW.info, reports: SW.reports }; clock = T('2026-11-25 21:44:00'); const g = (nm, h, p) => U.myReportEquipOf(v, nm, EQ, h, p); const N = SW.info.craneCrew['11-25 야간']['4호기'].name;
    ok('5.24-03 사건 — 고른 기록이 없거나 등록 전이면 지금과 같은 답(4호기)', g(N, '') === '4호기' && g(N, '3호기') === '4호기' && g(N, '3호기', { equip: '3호기', at: SW.info.craneCrew['11-25 야간']['4호기'].at - 1 }) === '4호기'); clock = PICK + 60000; }

  console.log('[1-2] 다음 조 · 시각 붙인 등록 · 넘겨준 호기 (02b)');
  {
    const D = (hm, d = 23) => T(`2026-12-${d} ${hm}:00`), K = '12-23 야간', DAY = '12-23 주간', X = '이영희', NM = [ME, YOU, X, '박영수', '최민수'];
    const at = (hm, info, pick, o = {}) => { clock = D(hm, o.d); const r = U.myReportEquipOf({ info: { vsl: 'ATPR', ...info }, reports: o.rep || {} }, ME, EQ, o.head === undefined ? '2호기' : o.head, pick); return r; };
    const pre = { craneCrew: { [DAY]: { '1호기': { name: ME, at: D('08:10') } }, [K]: { '3호기': { name: ME, at: D('16:00') } } } }, p1630 = { equip: '2호기', at: D('16:30') };
    ok('미리 적은 야간 3호기 · 16:30 에 2호기 → 19:00 앞은 2호기, 19:30 은 3호기', at('18:50', pre, p1630) === '2호기' && at('19:30', pre, p1630) === '3호기', [at('18:50', pre, p1630), at('19:30', pre, p1630)]);
    const pre2 = { craneCrew: { [K]: pre.craneCrew[K] } };
    ok('주간 등록이 없어도 같다 · 야간에 들어와 다시 고르면 고른 호기', at('16:40', pre2, p1630) === '2호기' && at('18:50', pre2, p1630) === '2호기' && at('19:30', pre2, p1630) === '3호기' && at('20:10', pre, { equip: '2호기', at: D('20:00') }) === '2호기');
    //  시각 붙여 적은 등록 — 실제 저장 함수로
    const say = async (hm, info, text) => { clock = D(hm); global.__memdb = { voyages: { [VK]: { info: clone({ vsl: 'ATPR', ...info }) } } }; await F.fbSaveTimedCrew(VK, TC.parseTimedCrew(text, NM), YOU); return global.__memdb.voyages[VK].info; };
    const p1930 = { equip: '4호기', at: D('19:30') };
    let I = await say('21:00', {}, `1호기 ${ME} 2호기 ${YOU} 20:30 ${X} 2호기 ${YOU}과 교대`);
    ok('19:30 에 4호기로 들어옴 → 21:00 «1호기 홍길동 … 20:30 교대» → 21:10 은 1호기 · 21:30 에 2호기로 바꾸면 2호기', at('21:10', I, p1930, { head: '4호기' }) === '1호기' && at('21:40', I, { equip: '2호기', at: D('21:30') }) === '2호기', [I.craneCrew, at('21:10', I, p1930, { head: '4호기' })]);
    const strip = (o) => JSON.parse(JSON.stringify(o, (k, v) => (k === 'wat' || k === 'inAt' ? undefined : v)));
    ok('종전에 at 을 읽던 답은 그대로 — 조 등록·교대 구간·그 시각 이름', JSON.stringify([U.craneCrewOf(I), U.crewSegments(I)]) === JSON.stringify([U.craneCrewOf(strip(I)), U.crewSegments(strip(I))]) && I.craneCrew[K]['1호기'].at === D('19:00') && U.crewNameAt(I, D('20:29'), '2호기') === YOU && U.crewNameAt(I, D('20:31'), '2호기') === X);
    const late = { craneCrew: { [K]: { '3호기': { name: ME, at: D('22:00') } } } }, p2100 = { equip: '4호기', at: D('21:00') }, b4 = at('22:10', late, p2100, { head: '4호기' });
    I = await say('22:30', late, `1호기 ${YOU} 22:20 ${X} 1호기 ${YOU}과 교대`);
    ok('남의 교대를 뒤늦게 적어 내 칸 at 이 19:00 으로 바뀌어도 3호기 — 한 번 더 적어도', b4 === '3호기' && I.craneCrew[K]['3호기'].at === D('19:00') && at('22:40', I, p2100, { head: '4호기' }) === '3호기' && at('22:50', await say('22:45', I, `2호기 ${YOU} 22:40 ${X} 2호기 ${YOU}과 교대`), p2100, { head: '4호기' }) === '3호기', [b4, I.craneCrew[K], at('22:40', I, p2100, { head: '4호기' })]);
    //  넘겨준 호기 — 04:21 에 2호기를 골랐다
    const p21 = { equip: '2호기', at: D('04:21', 24) }, reg = (o) => ({ craneCrew: { [K]: { '1호기': { name: ME, at: D('21:57') }, ...o } } }), n = { d: 24 };
    ok('그 뒤 남이 2호기로 등록 — 고른 기록이 없던 때와 같은 1호기', at('04:40', reg({ '2호기': { name: X, at: D('04:30', 24) } }), p21, n) === '1호기' && at('04:40', reg({ '2호기': { name: X, at: D('04:30', 24) } }), null, n) === '1호기');
    ok('남의 등록이 내가 고른 때보다 이르면 2호기(오늘 사건)', at('04:40', reg({ '2호기': { name: X, at: D('19:05') } }), p21, n) === '2호기' && at('04:40', reg({ '2호기': X }), p21, n) === '2호기');
    ok('교대 기록으로만 넘어가도 1호기 — 교대한 시각이 내가 고르기 전(04:10)이면 뒤늦게 05:00 에 적어도 2호기', at('05:10', { ...reg({}), crewPoolLog: { a: { at: D('04:50', 24), equip: '2호기', name: X, from: ME } } }, p21, n) === '1호기' && at('05:10', { ...reg({}), crewPoolLog: { a: { at: D('04:10', 24), wat: D('05:00', 24), equip: '2호기', name: X, from: YOU } } }, p21, n) === '2호기');
    ok('아직 안 온 교대 예정은 그때부터', (() => { const i = { ...reg({}), crewPoolLog: { a: { at: D('05:30', 24), wat: D('04:30', 24), equip: '2호기', name: X, from: ME, plan: true } } }; return at('05:10', i, p21, n) === '2호기' && at('05:40', i, p21, n) === '1호기'; })());
    ok('지난 주간 등록을 뒤늦게 적은 것은 넘겨준 것이 아니다', at('04:40', { craneCrew: { ...reg({}).craneCrew, [DAY]: { '2호기': { name: X, at: D('04:30', 24) } } } }, p21, n) === '2호기');
    ok('내 등록이 없어도 머리 호기·그전 시작·이동 보고로 2호기가 되살아나지 않는다', (() => { const i = { craneCrew: { [K]: { '2호기': { name: X, at: D('04:30', 24) } } } }, st = (hm, e) => ({ [D(hm, 24)]: { type: 'work_status', action: 'loading_start', mode: 'loading', equip: e, by: ME } });
      return at('04:40', i, p21, n) === '' && at('04:40', i, p21, { ...n, rep: st('04:22', '2호기') }) === '' && at('04:40', i, p21, { ...n, rep: { ...st('03:00', '1호기'), ...st('04:22', '2호기') } }) === '1호기' && at('04:40', reg({ '2호기': { name: X, at: D('04:30', 24) } }), p21, { ...n, rep: { [D('04:21', 24)]: { type: 'crane_move', kind: 'move', equip: '1호기', to: '2호기', by: ME } } }) === '1호기' && at('04:40', i, p21, { ...n, rep: st('04:35', '2호기') }) === '2호기'; })());
    //  02c
    { const p2130 = { equip: '2호기', at: D('21:30') }, mine1 = { craneCrew: { [K]: { '1호기': { name: ME, at: D('19:05') }, '2호기': { name: YOU, at: D('19:05') } } } };
      const J = await say('21:40', mine1, `20:30 ${X} 2호기 ${YOU}과 교대`);
      ok('02c-3 21:30 에 2호기 → 21:40 에 누가 «20:30 이영희 2호기 교대» 를 뒤늦게 적어도 2호기 · 22:00 교대면 그때부터 1호기', at('21:50', J, p2130) === '2호기' && at('22:10', await say('22:05', J, `22:00 ${YOU} 2호기 ${X}과 교대`), p2130) === '1호기', [J, at('21:50', J, p2130)]);
      const Z = { craneCrew: { [K]: { '1호기': { name: ME, at: D('19:05') }, '2호기': { name: X, at: D('22:00') } } } }, z0 = at('22:10', Z, p2130), Z2 = await say('22:30', Z, `4호기 ${YOU} 22:20 박영수 4호기 ${YOU}과 교대`);
      ok('02c-3 22:00 에 남이 2호기로 등록 → 1호기 · 그 칸이 뒤에 at 19:00 으로 다시 적혀도 1호기', z0 === '1호기' && Z2.craneCrew[K]['2호기'].at === D('19:00') && at('22:40', Z2, p2130) === '1호기', [z0, Z2, at('22:40', Z2, p2130)]); }
    { //  02d-3 — 배를 옮기며 22:00 부터 있던 것으로 22:05 에 적힌 칸(at 22:00 · wat 22:05)을 남의 교대가 at 19:00 으로 다시 적는다
      const q = { equip: '2호기', at: D('21:30') }, Z = { craneCrew: { [K]: { '1호기': { name: ME, at: D('19:05') }, '2호기': { name: X, at: D('22:00'), wat: D('22:05'), src: 'follow' }, '3호기': { name: '박영수', at: D('19:00'), wat: D('21:00') } } } }, z0 = at('22:10', Z, q), z3 = at('22:10', Z, { equip: '3호기', at: D('20:30') });
      const R = (await say('22:30', Z, `4호기 ${YOU} 22:20 최민수 4호기 ${YOU}과 교대`)), c = R.craneCrew[K];
      ok('02d-3 적은 시각이 따로 있는 칸도 처음 있게 된 시각(22:00)을 잃지 않는다 · 19:00 부터 있던 칸은 그대로', z0 === '1호기' && c['2호기'].at === D('19:00') && c['2호기'].inAt === D('22:00') && c['2호기'].wat === D('22:05') && at('22:40', R, q) === '1호기' && !('inAt' in c['3호기']) && c['3호기'].wat === D('21:00') && z3 === '3호기' && at('22:40', R, { equip: '3호기', at: D('20:30') }) === '3호기', [z0, z3, c]); }
    { const g = (s, hm, d) => ({ craneCrew: { [s]: { '1호기': { name: ME, at: D(hm, d) } } } }), p1840 = { equip: '3호기', at: D('18:40') }, N = g(K, '18:10');
      ok('02c-1 야간 1호기 등록 18:10 → 18:40 에 3호기 → 18:50·19:01·22:00 모두 3호기', ['18:50', '19:01', '22:00'].every((t) => at(t, N, p1840, { head: '3호기' }) === '3호기'), ['18:50', '19:01', '22:00'].map((t) => at(t, N, p1840)));
      const M = g('12-24 주간', '07:10', 24), p0740 = { equip: '3호기', at: D('07:40', 24) };
      ok('02c-1 주간도 — 07:10 등록 → 07:40 에 3호기 → 07:50·08:01·12:00', ['07:50', '08:01', '12:00'].every((t) => at(t, M, p0740, { d: 24 }) === '3호기'));
      const R = await say('20:40', N, `2호기 ${YOU} 20:30 ${X} 2호기 ${YOU}과 교대`);
      ok('02c-1 그 뒤 남의 교대를 적어 내 칸 at 이 19:00 으로 바뀌어도 3호기 · 21:00 에 다시 1호기로 등록하면 1호기', R.craneCrew[K]['1호기'].at === D('19:00') && at('20:50', R, p1840) === '3호기' && at('21:10', g(K, '21:00'), p1840) === '1호기', [R.craneCrew[K], at('20:50', R, p1840)]);
      const both = { craneCrew: { ...g(DAY, '08:10').craneCrew, ...N.craneCrew } };
      ok('02c-1 끝나 가는 주간에 내 등록이 있으면(연장) — 19:00 앞은 3호기, 야간은 등록 1호기 · 관리자로 떠난 칸이면 없는 것과 같다', at('18:50', both, p1840) === '3호기' && at('19:01', both, p1840) === '1호기' && at('19:01', { craneCrew: { ...N.craneCrew, [DAY]: { '1호기': { name: ME, at: D('08:10'), leftAt: D('17:00'), leftAs: 'admin' } } } }, p1840) === '3호기');
      ok('02c-1 등록보다 먼저 고른 것(18:05) · 조 사이가 아닌 16:30 은 등록 1호기', at('19:01', N, { equip: '3호기', at: D('18:05') }) === '1호기' && at('19:01', N, { equip: '3호기', at: D('16:30') }) === '1호기');
      const oth = (hm) => ({ craneCrew: { [K]: { '1호기': { name: ME, at: D('18:10') }, '3호기': { name: X, at: D(hm) } } } });
      ok('02c-1 3호기에 남이 야간으로 적힌 것이 내가 고르기 전(16:00)이면 3호기, 고른 뒤(18:50)면 1호기', at('19:30', oth('16:00'), p1840) === '3호기' && at('19:30', oth('18:50'), p1840) === '1호기', [at('19:30', oth('16:00'), p1840), at('19:30', oth('18:50'), p1840)]); }
    ok('넘겨준 뒤 다시 2호기를 고르면 2호기', at('04:50', reg({ '2호기': { name: X, at: D('04:30', 24) } }), { equip: '2호기', at: D('04:45', 24) }, n) === '2호기');
    clock = PICK + 60000;
  }

  console.log('[2] 고른 기록 — 배·사람마다');
  if (typeof U.equipPickOf !== 'function') ok('고른 기록을 읽는 함수가 있다', false, '앞 판 코드');
  else {
    const wipe = () => { for (const k of Object.keys(store)) delete store[k]; events.length = 0; };
    const pk = (k = VK, by = ME) => { const p = U.equipPickOf(k, by); return p && p.equip; };
    wipe(); clock = PICK; U.setEquipNumber('2호기', { voyageKey: VK, by: ME });
    ok('고르면 머리 호기와 시각·배·사람이 같이 남는다', U.getEquipNumber() === '2호기' && pk() === '2호기' && U.equipPickOf(VK, ME).at === PICK);
    ok('다른 배·다른 사람 것은 안 읽힌다', !pk('DXQD_2649W') && !pk(VK, YOU));
    clock += 1000; U.setEquipNumber('3호기', { voyageKey: 'DXQD_2649W', by: ME }); U.setEquipNumber('4호기', { voyageKey: VK, by: YOU });
    ok('다른 배에서 3호기, 다른 사람이 4호기를 골라도 이 배 내 것은 2호기', pk() === '2호기' && pk('DXQD_2649W') === '3호기');
    U.setEquipNumber('1호기'); ok('사람이 고른 것이 아닌 맞춤(배·사람을 안 줌)은 기록을 바꾸지 않는다', U.getEquipNumber() === '1호기' && pk() === '2호기');
    U.setEquipNumber('', { voyageKey: VK, by: ME }); ok('호기를 풀면 그 배 기록도 없다', U.getEquipNumber() === '' && !pk() && pk('DXQD_2649W') === '3호기');
    U.setEquipNumber('2호기', { voyageKey: VK, by: ME }); clock += 4 * 86400000; ok('나흘 지난 기록은 안 쓴다', !pk()); clock = PICK;
    wipe(); store.gm_equip_picks = '{깨짐'; ok('깨진 저장 칸 — 없는 것으로 읽고 다시 적는다', !pk() && (U.setEquipNumber('2호기', { voyageKey: VK, by: ME }), pk() === '2호기'));
    full = true; let threw = false; try { U.setEquipNumber('3호기', { voyageKey: VK, by: ME }); } catch (e) { threw = true; } full = false; ok('저장소가 가득 차도 던지지 않는다', !threw);
    //  기억하는 선택(로그인 때 고른 배·호기) — 앱이 스스로 새로고침하거나 재로그인할 때 읽는 값
    wipe(); clock = T('2026-12-24 00:10:00'); W.saveWorkChoice({ name: ME, mode: 'work', voyageKey: VK, equip: '1호기', shift: 'night' });
    clock = PICK; ok('기억 — 바꾸기 전에는 1호기', W.readWorkChoice(ME).equip === '1호기');
    U.setEquipNumber('3호기', { voyageKey: 'DXQD_2649W', by: ME }); ok('기억 — 다른 배에서 고른 호기는 안 섞인다', W.readWorkChoice(ME).equip === '1호기');
    U.setEquipNumber('2호기', { voyageKey: VK, by: ME }); ok('기억 — 헤더에서 바꾼 2호기를 읽는다', W.readWorkChoice(ME).equip === '2호기');
    clock += 5000; W.saveWorkChoice({ name: ME, mode: 'work', voyageKey: VK, equip: '4호기', shift: 'night' }); ok('기억 — 그 뒤 [변경]으로 다시 고른 것이 이긴다', W.readWorkChoice(ME).equip === '4호기');
    W.clearWorkChoice(); ok('로그아웃하면 고른 기록도 지운다', !W.readWorkChoice(ME) && !pk());
    //  앱이 대신 호기를 바꾸는 길 — 호기 묻기 · 교대 · 미르 조 등록
    wipe(); store[U.SK.activeInspector] = ME; store.gm_equip_no = '1호기';
    global.__memdb = { voyages: { [VK]: { info: clone(FX.info) } } };
    await F.fbRelieveCrane(VK, '12-23 야간', '2호기', YOU, ME); ok('교대로 이어받은 호기 — 등록과 고른 기록이 같이 남고 내 호기는 2호기', pk() === '2호기' && U.myReportEquipOf({ info: global.__memdb.voyages[VK].info, reports: {} }, ME, EQ, U.getEquipNumber(), U.equipPickOf(VK, ME)) === '2호기' && U.myReportEquipOf({ info: global.__memdb.voyages[VK].info, reports: {} }, ME, EQ, '') === '2호기');
    wipe(); store[U.SK.activeInspector] = ME; store.gm_equip_no = '1호기'; global.__memdb = { voyages: { [VK]: { info: {} } } };
    await F.fbSetVoyageCraneCrew(VK, U.crewShiftKey(undefined, clock, 0).key, [{ no: 3, name: ME }]); ok('미르 조 등록으로 따라 바뀐 호기도 새로고침 뒤 남는다', U.getEquipNumber() === '3호기' && pk() === '3호기');
    const src = fs.readFileSync(path.join(ROOT, 'src/craneAsk.js'), 'utf8'); ok('호기 묻기의 «예» 도 고른 기록을 남긴다', /setEquipNumber\(n, \{ voyageKey/.test(src));
  }
  Date.now = realNow; console.warn = cw;
  {   // 사람이 고르는 길은 빠짐없이 배·사람을 준다 — 새 길이 생기면 여기서 걸린다
    const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.jsx?$/.test(e.name) ? [path.join(d, e.name)] : []));
    const bare = {};
    //  27.01.006: 손 로그아웃이 기기 호기를 «비우는» 한 곳 — 빈 값만 넣고 배·사람 기록을 건드리지 않아 일하는 중에 남의 배에 호기가 붙을 수 없다. App.jsx 의 handleLogout 안 그 부름만 이름을 적어 따로 센다.
    const appSrc = fs.readFileSync(path.join(ROOT, 'src/App.jsx'), 'utf8');
    const outBody = appSrc.slice(appSrc.indexOf('const handleLogout = useCallback('), appSrc.indexOf('const closeFarewell'));
    for (const f of walk(path.join(ROOT, 'src'))) for (const l of fs.readFileSync(f, 'utf8').split('\n')) { if (/^\s*\/\//.test(l)) continue; for (const m of l.matchAll(/(?<!function )setEquipNumber\(([^)]*)\)/g)) if (!/voyageKey/.test(l.slice(m.index))) { const b = path.basename(f); const k = b === 'App.jsx' && m[1] === "''" && outBody.includes(l) ? 'App.jsx handleLogout 비움' : b; bare[k] = (bare[k] || 0) + 1; } }
    ok('배·사람 없이 부르는 곳은 넷 — App 등록 맞춤·새로고침 맞춤 · 보고 창 빈 호기 채움 · 관리자 그 자리 바꾸기 — 와 로그아웃 비움 하나', JSON.stringify(Object.entries(bare).sort()) === JSON.stringify([['App.jsx', 2], ['App.jsx handleLogout 비움', 1], ['WorkReportModal.jsx', 1], ['modeSwitch.js', 1]].sort()), bare);
  }

  console.log('[3] 실제 앱 — 헤더에서 바꾸고 보고한다');
  const ent = path.join(TMP, 'app.jsx');
  fs.writeFileSync(ent, `import React from "react"; import { createRoot } from "react-dom/client"; import App from "${ROOT}/src/App.jsx"; window.__go = () => createRoot(document.getElementById('root')).render(<App/>);`);
  await esb.build({ entryPoints: [ent], bundle: true, outfile: path.join(TMP, 'app.js'), logLevel: 'error', loader, jsx: 'automatic', external: ['fs', 'path', 'url'], alias, nodePaths: [path.join(ROOT, 'node_modules')], define: { 'process.env.NODE_ENV': '"development"', 'import.meta.env': '{}', 'import.meta.url': '"http://localhost/"' } });
  const code = fs.readFileSync(path.join(TMP, 'app.js'), 'utf8');
  const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
  //  keep = 앞 화면에서 이어받을 { ls, db } — 앱이 스스로 새로고침한 것과 같다
  const boot = async ({ at, who = ME, ls = {}, ss = {}, db, hash = `#/voyage/${VK}`, resume = true, fast = false }) => {
    const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' + hash });
    const w = dom.window, d = w.document, H = { w, d, errs: [], shared: [] };
    w.addEventListener('error', (e) => H.errs.push(e.message)); w.console.warn = () => {}; w.console.log = () => {}; w.console.error = () => {}; w.console.info = () => {};
    w.eval(`(() => { const R = Date, off = ${at} - R.now(); class D extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } } window.Date = D; })()`);
    w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
    w.scrollTo = () => {}; w.scrollBy = () => {}; w.HTMLElement.prototype.scrollIntoView = function () {}; w.global = w; w.fetch = (u) => (/\/guard$/.test(String(u)) ? Promise.resolve({ ok: true, status: 200, json: async () => ({ ok: true, guard: { admins: {}, locks: {} } }), text: async () => '{}' }) : new Promise(() => {}));   // 비밀번호 창구만 «잠근 사람 없음» · 그 밖은 답 없음
    w.SpeechSynthesisUtterance = function (t) { this.text = t; }; w.speechSynthesis = { speak() {}, cancel() {}, getVoices() { return []; } }; w.alert = (m) => H.shared.push(String(m)); w.confirm = () => true; w.open = () => null;
    if (fast) { const si = w.setInterval.bind(w); w.setInterval = (f, ms, ...a) => si(f, ms === 60000 ? 300 : ms, ...a); }   // 1분마다 재는 것을 당겨 조가 바뀌는 순간을 본다
    for (const [k, v] of Object.entries(ls)) w.localStorage.setItem(k, v);
    for (const [k, v] of Object.entries(ss)) w.sessionStorage.setItem(k, v);   // 새 판 새로고침은 탭 저장소(손 로그인 때)를 이어받는다
    if (resume) w.sessionStorage.setItem('gm_update_resume', JSON.stringify({ inspector: who, hash, at }));
    w.__memdb = clone(db);
    try { w.eval(code); w.__go(); } catch (e) { H.errs.push('THROW ' + e.message); }
    await sleep(900);
    H.txt = (b) => b.textContent.replace(/\s+/g, ' ').trim();
    H.click = async (b, ms = 350) => { if (b) { b.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await sleep(ms); } return !!b; };
    H.btn = (re) => [...d.querySelectorAll('button')].find((b) => re.test(H.txt(b)) && !b.disabled);
    H.until = async (fn, ms = 6000) => { const e = Date.now() + ms; let x = fn(); while (!x && Date.now() < e) { await sleep(60); x = fn(); } return x; };
    H.head = () => (w.localStorage.getItem('gm_equip_no') || '');
    H.keep = () => { const o = {}; for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); o[k] = w.localStorage.getItem(k); } return { ls: o, db: clone(w.__memdb) }; };
    H.pick = async (no) => { await H.click(await H.until(() => d.querySelector('[data-equip-btn]')), 350); const m = await H.until(() => { const c = d.querySelector('[data-equip-close]'); return c && c.closest('.fixed'); }, 2000); await H.click(m && [...m.querySelectorAll('button')].find((b) => H.txt(b).includes(no)), 400); };
    H.report = async () => { await H.click(await H.until(() => H.btn(/작업 ?보고/)), 500); return H.until(() => d.querySelector('[data-crane-move]'), 3000); };
    H.reports = () => Object.entries(w.__memdb.voyages[VK].reports || {}).filter(([k]) => +k >= at).map(([, r]) => r);
    H.end = () => { try { w.close(); } catch (e) { /* 끝 */ } };
    return H;
  };
  const act0 = () => ({ [VK]: { '1호기': { loading: { mode: 'loading', status: 'running', startedAt: 1798031912471, voy: '2657W', vsl: 'ATPR' } } } });
  const db0 = (who = ME) => ({ voyages: { [VK]: JSON.parse(JSON.stringify(before()).split(ME).join(who)) }, activeWork: act0(), inspectors: { [who]: { name: who, loggedIn: true } } });
  const choice = (at, equip, who = ME) => ({ tallyone_work_choice: JSON.stringify({ name: who, ymd: '2026-12-24', mode: 'work', voyageKey: VK, equip, shift: 'night', offShift: false, at }), tallyone_me_today: JSON.stringify({ name: who, ymd: '2026-12-24' }) });
  let k1;
  {
    const H = await boot({ at: PICK, ls: { ...choice(T('2026-12-24 00:10:00'), '1호기'), gm_equip_no: '1호기' }, db: db0() });
    ok('앱이 다시 열려 1호기로 들어온다', H.head() === '1호기' && !!H.d.querySelector('[data-equip-btn]'), [H.head(), H.errs.slice(0, 3), H.d.body.textContent.slice(0, 300)]);
    await H.report();
    ok('바꾸기 전 — 내 호기 1호기 카드 · 2호기 단추 없음', !!H.d.querySelector('[data-my-equip="1"]') && !H.btn(/^2호기 선적 중단$/), H.d.body.textContent.slice(0, 200));
    await H.click([...H.d.querySelectorAll('button')].find((b) => b.querySelector('.lucide-x') && /작업 보고/.test(b.parentElement.textContent)), 300);
    await H.pick('2호기'); ok('헤더에서 2호기', H.head() === '2호기', H.head());
    await H.report(); const crew0 = JSON.stringify(H.w.__memdb.voyages[VK].info.craneCrew);
    ok('작업 보고 첫 화면 — [2호기 선적 중단] 이 바로 있고 1호기 카드도 그대로', !!H.btn(/^⏸? ?2호기 선적 중단$/) && /1호기/.test(H.d.body.textContent) && !!H.btn(/^선적 중단$/) && !H.d.querySelector('[data-my-equip="1"]'), [...H.d.querySelectorAll('button')].map(H.txt).filter((t) => /중단|완료/.test(t)));
    k1 = H.keep();
    await H.click(H.btn(/^⏸? ?2호기 선적 중단$/), 350); await H.click(H.btn(/^악천후$/), 700);
    const r = H.reports();
    ok('누르는 횟수 둘(중단 → 사유) — 보고는 2호기 선적 중단', r.length === 1 && r[0].equip === '2호기' && r[0].action === 'loading_pause' && /2호기/.test(r[0].message), r);
    ok('2호기 중단 표시가 서고 1호기 표시·조 등록은 그대로', H.w.__memdb.activeWork[VK]['2호기'].loading.status === 'paused' && JSON.stringify(H.w.__memdb.activeWork[VK]['1호기']) === JSON.stringify(act0()[VK]['1호기']) && JSON.stringify(H.w.__memdb.voyages[VK].info.craneCrew) === crew0);
    ok('화면 오류 없음', !H.errs.length, H.errs.slice(0, 3)); H.end();
  }
  {   // 해치·콘박스·수동·호기 이동 — 기본 호기
    const H = await boot({ at: PICK + 60000, ...k1 }); await H.report();
    const on = () => [...H.d.querySelectorAll('button')].filter((b) => /^(🏗 ?)?[1-5]호기$/.test(H.txt(b)) && /(orange|amber|cyan|purple|indigo)-(500|600|700)|border-orange-300/.test(b.className) && !/bg-ink-800/.test(b.className)).map((b) => H.txt(b).replace(/^🏗 ?/, ''));
    const see = async (re) => { await H.click(H.btn(re), 350); const o = on(); await H.click(H.btn(/돌아가기/), 300); return o.join(); };
    const got = { 해치: await see(/^해치커버$/), 콘박스: await see(/^콘박스$/), 수동: await see(/수동 보고/), 시작: await see(/새 작업 시작/) };
    await H.click(H.btn(/호기 이동 \(철수/), 350); await H.click(H.btn(/^철수$/), 300); got.이동 = on().join();
    ok(`모든 보고의 기본 호기가 2호기 — ${JSON.stringify(got)}`, Object.values(got).every((x) => x === '2호기'), got); H.end();
  }
  {   // 아무 호기에도 진행 표시가 없을 때 — 내 호기로 한 일이 있고 완료 보고 전이면 보이고, 시작 전이거나 완료 보고 뒤면 안 보인다
    const see = async (f) => { const k = { ls: k1.ls, db: clone(k1.db) }; k.db.activeWork = {}; f(k.db.voyages[VK]); const H = await boot({ at: PICK + 90000, ...k }); await H.report(); const r = [!!H.btn(/2호기 선적 중단$/), !!H.d.querySelector('[data-my-equip-nostart]')]; H.end(); return r.join(); };
    const did = (v) => { v.loading.completed.ZZZU0000001 = { at: PICK + 1, by: ME, equip: '2호기' }; };
    ok('진행 표시가 없어도 2호기로 실은 컨이 있으면 [2호기 선적 중단]', await see(did) === 'true,true');
    ok('시작 전 · 완료 보고 뒤에는 안 나온다', await see((v) => { for (const [c, r] of Object.entries(v.loading.completed)) if (r.equip === '2호기') delete v.loading.completed[c]; }) === 'false,false' && await see((v) => { did(v); v.reports[PICK + 60000] = { type: 'work_status', action: 'loading_done', mode: 'loading', equip: '2호기', by: ME }; }) === 'false,false');
  }
  {   // 앱이 스스로 새로고침
    const H = await boot({ at: PICK + 120000, ...k1 });
    ok('업데이트로 새로고침해도 2호기 그대로(머리·기억·서버 명단)', H.head() === '2호기' && H.w.__memdb.inspectors[ME].assignEquip === '2호기', [H.head(), H.w.__memdb.inspectors[ME]]);
    await H.report(); ok('새로고침 뒤 보고도 2호기', !!H.btn(/2호기 선적 중단$/));
    const k2 = H.keep(); H.end();
    const H2 = await boot({ at: PICK + 180000, ls: k2.ls, db: (() => { const d = clone(k2.db); d.voyages[VK].info.craneCrew['12-23 야간']['3호기'] = { name: ME, at: PICK + 150000, src: 'mir' }; return d; })() });
    await H2.report(); ok('그 뒤 조 등록이 3호기로 오면 보고는 3호기(재로그인이 고른 시각을 새로 만들지 않는다)', !!H2.btn(/3호기 선적 중단$/) && !H2.btn(/2호기 선적 중단$/), [...H2.d.querySelectorAll('button')].map(H2.txt).filter((t) => /중단/.test(t))); H2.end();
  }
  {   // 5번 — 남의 1호기 작업이 돌고 있어도 내 호기 완료 보고를 마쳤으면 [2호기 선적 중단] 은 없다
    const see = async (f) => { const k = { ls: k1.ls, db: clone(k1.db) }; f(k.db.voyages[VK]); const H = await boot({ at: PICK + 90000, ...k }); await H.report(); const r = [!!H.btn(/2호기 선적 중단$/), !!H.btn(/^선적 중단$/)]; H.end(); return r.join(); };
    const fin = (ts, a = 'loading_done') => (v) => { v.reports[ts] = { type: 'work_status', action: a, mode: 'loading', equip: '2호기', by: ME }; };
    ok('1호기가 돌고 있을 때 — 완료 보고 뒤에는 없고, 완료 뒤 다시 시작했거나 완료를 안 눌렀으면 있다', await see(fin(PICK + 60000)) === 'false,true' && await see((v) => { fin(PICK + 60000)(v); fin(PICK + 70000, 'loading_start')(v); }) === 'true,true' && await see(() => {}) === 'true,true');
  }
  {   // 02c-2 — 앞사람이 그 호기 완료를 보고한 뒤 이어받음(최관식 04:20 «2호기 선적 완료» 자리)
    const see = async (f) => { const k = { ls: k1.ls, db: clone(k1.db) }; f(k.db.voyages[VK], k.db); const H = await boot({ at: PICK + 8 * 60000, ...k }); await H.report(); const r = !!H.btn(/2호기 선적 중단$/); H.end(); return r; };
    const fin = (v, ts, by) => { v.reports[ts] = { type: 'work_status', action: 'loading_done', mode: 'loading', equip: '2호기', by }; }, put = (v, ts) => { v.loading.completed[`ZZZU${ts % 1e7}`] = { at: ts, by: ME, equip: '2호기' }; };
    ok('앞사람 완료 04:20 → 2호기로 바꿔 4대 실음 → [2호기 선적 중단] 이 뜬다 · 진행 표시가 하나도 없어도', await see((v) => { fin(v, PICK - 110000, YOU); for (let i = 1; i < 5; i++) put(v, PICK + i * 60000); }) && await see((v, db) => { db.activeWork = {}; fin(v, PICK - 110000, YOU); for (let i = 1; i < 5; i++) put(v, PICK + i * 60000); }));
    ok('아직 한 대도 안 실었어도 고르기 전 완료면 뜬다', await see((v) => { for (const [c, r] of Object.entries(v.loading.completed)) if (r.at > PICK - 110000) delete v.loading.completed[c]; fin(v, PICK - 110000, YOU); }));
    ok('내가 완료를 보고한 뒤 — 실은 컨이 없으면 안 뜨고, 더 실었으면 뜬다', !(await see((v) => { put(v, PICK + 60000); fin(v, PICK + 120000, ME); })) && await see((v) => { fin(v, PICK + 120000, ME); put(v, PICK + 180000); }));
  }
  {   // 02d-2 — 완료 보고 뒤 늦게 들어온 터미널 자동 기록은 «그 뒤 실은 컨» 이 아니다
    const see = async (rec) => { const k = { ls: k1.ls, db: clone(k1.db) }, v = k.db.voyages[VK]; v.reports[PICK + 120000] = { type: 'work_status', action: 'loading_done', mode: 'loading', equip: '2호기', by: ME }; v.loading.completed.ZZZU0000009 = { at: PICK + 180000, equip: '2호기', ...rec }; const H = await boot({ at: PICK + 8 * 60000, ...k }); await H.report(); const r = !!H.btn(/2호기 선적 중단$/); H.end(); return r; };
    ok('02d-2 완료 보고 뒤 — 터미널 자동 기록만 있으면 안 뜨고 사람이 완료한 컨이면 뜬다', !(await see({ by: '터미널', src: 'term' })) && await see({ by: ME }));
  }
  {   // 02d-1 — 작업 배(주간·야간 등록)를 떠나 다른 배에서 4호기를 고르고 19:00 을 넘긴다(자유 열람)
    const D = (hm) => T(`2026-12-23 ${hm}`), O = OWNER_NAME, SK2 = 'SWAL_2611N', db = db0(O), v = db.voyages[VK];
    v.info.craneCrew = { '12-23 주간': { '1호기': { name: O, at: D('08:10:00') } }, '12-23 야간': { '3호기': { name: O, at: D('16:00:00') } } }; v.reports = {};
    db.voyages[SK2] = { info: { ...clone(v.info), vsl: 'SWAL', craneCrew: null }, loading: { ediContainers: clone(v.loading.ediContainers) }, reports: {} };
    const ls = { tallyone_work_choice: JSON.stringify({ name: O, ymd: '2026-12-23', mode: 'work', voyageKey: VK, equip: '1호기', shift: 'night', offShift: false, at: D('08:00:00') }), tallyone_me_today: JSON.stringify({ name: O, ymd: '2026-12-23' }), gm_equip_no: '2호기', gm_equip_picks: JSON.stringify({ [`${VK}|${O}`]: { equip: '2호기', at: D('16:30:00') } }) };
    const H = await boot({ at: D('18:59:52'), who: O, ls, db, fast: true }), a = H.head();
    H.w.location.hash = `#/voyage/${SK2}`; await sleep(700); await H.pick('4호기'); const b = H.head(), t0 = H.w.Date.now();
    await H.until(() => H.w.Date.now() > D('19:00:02'), 12000); await sleep(700); const c = H.head();
    H.w.location.hash = `#/voyage/${VK}`; await H.until(() => H.head() === '3호기', 3000); const d = H.head();
    ok('02d-1 다른 배에서 고른 4호기는 19:00 을 넘겨도 그대로 · 작업 배 화면으로 돌아오면 3호기', [a, b, c, d].join() === '2호기,4호기,4호기,3호기' && t0 < D('19:00:00'), [a, b, c, d, t0 - D('19:00:00'), H.errs.slice(0, 2)]); H.end();
  }
  {   // 02c-1 — 화면을 켜 둔 채 19:00 을 넘긴다(일반 검수원)
    const D = (hm) => T(`2026-12-23 ${hm}`), night = async (crew, pick, pat) => {
      const db = db0(), v = db.voyages[VK]; v.info.craneCrew = crew; v.reports = {};
      const ls = { tallyone_work_choice: JSON.stringify({ name: ME, ymd: '2026-12-23', mode: 'work', voyageKey: VK, equip: '1호기', shift: 'night', offShift: false, at: D('08:00:00') }), tallyone_me_today: JSON.stringify({ name: ME, ymd: '2026-12-23' }), gm_equip_no: pick, gm_equip_picks: JSON.stringify({ [`${VK}|${ME}`]: { equip: pick, at: D(pat) } }) };
      const H = await boot({ at: D('18:59:57'), ls, db, fast: true }), a = H.head(); await sleep(3300); const b = H.head(); await H.report(); await H.click(H.btn(/수동 보고/), 350);
      const c = [...H.d.querySelectorAll('button')].filter((x) => /^[1-5]호기$/.test(H.txt(x)) && /(orange|amber|cyan|purple|indigo)-(500|600|700)|border-orange-300/.test(x.className) && !/bg-ink-800/.test(x.className)).map(H.txt).join(); H.end(); return [a, b, c].join(); };
    const N = (no, hm) => ({ '12-23 야간': { [no]: { name: ME, at: D(hm) } } });
    let r = await night(N('1호기', '18:10:00'), '3호기', '18:40:00'); ok('조 사이에 고른 3호기 — 19:00 을 넘겨도 머리 호기·보고가 3호기', r === '3호기,3호기,3호기', r);
    r = await night({ '12-23 주간': { '1호기': { name: ME, at: D('08:10:00') } }, ...N('3호기', '16:00:00') }, '2호기', '16:30:00'); ok('연장 — 미리 적은 야간 3호기가 시작하면 머리 호기(완료 기록)와 보고가 같이 3호기로', r === '2호기,3호기,3호기', r);
  }
  {   // 3번 — 04:21 에 고른 2호기를 넘겨준 뒤 25분 닫혀 있던 폰
    const AT = PICK + 25 * 60000, X = '이영희', give = (k, f) => { const db = clone(k.db), v = db.voyages[VK]; v.info.craneCrew['12-23 야간']['2호기'] = { name: X, at: PICK + 120000 }; db.inspectors[ME] = { ...db.inspectors[ME], relievedAt: PICK + 120000, relievedBy: X, relievedVoyage: VK, relievedEquip: '2호기', relievedWhy: 'relieve' }; if (f) f(db, v); return { ls: k.ls, db }; };
    const H = await boot({ at: AT, ...give(k1) });
    ok('새로고침 — 넘겨준 2호기가 아니라 1호기(머리·서버 명단)', H.head() === '1호기' && H.w.__memdb.inspectors[ME].assignEquip === '1호기', [H.head(), H.w.__memdb.inspectors[ME], H.errs.slice(0, 2)]);
    await H.report(); ok('보고도 1호기 · [2호기 선적 중단] 없음', !!H.d.querySelector('[data-my-equip="1"]') && !H.btn(/2호기 선적 중단$/)); const kg = H.keep(); H.end();
    const H1 = await boot({ at: AT + 60000, ...kg }); ok('한 번 더 새로고침해도 1호기', H1.head() === '1호기', H1.head()); H1.end();
    const H2 = await boot({ at: AT, ...give(k1, (db, v) => { delete v.info.craneCrew['12-23 야간']['1호기']; }) }); ok('내 등록이 없으면 — 로그인 때 고른 1호기(고른 기록이 없던 때와 같다)', H2.head() === '1호기', H2.head()); H2.end();
    const L = await boot({ at: AT, ...give(k1), resume: false, hash: '#/login' });
    await L.click(await L.until(() => [...L.d.querySelectorAll('button')].find((b) => L.txt(b).includes(ME) && !/님으로 시작/.test(L.txt(b)))), 400); await L.click(await L.until(() => L.btn(new RegExp(`${ME} 님으로 시작`)), 3000), 1300);
    ok('재로그인도 1호기', L.head() === '1호기' && !!L.d.querySelector('[data-equip-btn]'), [L.head(), L.errs.slice(0, 2)]); L.end();
    const E = await boot({ at: AT, ls: k1.ls, db: (() => { const d = clone(k1.db); d.voyages[VK].info.craneCrew['12-23 야간']['2호기'] = { name: X, at: REG }; return d; })() }); ok('남의 등록이 내가 고른 때보다 이르면 새로고침해도 2호기', E.head() === '2호기', E.head()); E.end();
  }
  {   // 30분 자동 로그아웃 뒤 로그인 화면에서 같은 이름
    const H = await boot({ at: PICK + 120000, ...k1, resume: false, hash: '#/login' });
    await H.click(await H.until(() => [...H.d.querySelectorAll('button')].find((b) => H.txt(b).includes(ME) && !/님으로 시작/.test(H.txt(b)))), 400);
    await H.click(await H.until(() => H.btn(new RegExp(`${ME} 님으로 시작`)), 3000), 1200);
    ok('로그인 화면에서 다시 들어와도 2호기', H.head() === '2호기' && !!H.d.querySelector('[data-equip-btn]'), [H.head(), H.shared, H.errs.slice(0, 2), H.d.body.textContent.slice(0, 200)]);
    await H.report(); ok('재로그인 뒤 보고도 2호기', !!H.btn(/2호기 선적 중단$/)); H.end();
  }
  {   // 관리자(소유자) — 조 등록 1호기인 배를 보다가 2호기로 바꾸고, 다른 화면에 갔다 온다
    const O = OWNER_NAME, mir = (db) => { for (const c of Object.values(db.voyages[VK].info.craneCrew)) for (const r of Object.values(c)) if (r.name === O) r.src = 'mir'; return db; };   // 로그인 전에 한 등록은 미르에게 말로 한 것만 작업 선박이 된다
    const ls = { tallyone_work_choice: JSON.stringify({ name: O, ymd: '2026-12-24', mode: 'admin', voyageKey: '', equip: '', at: REG }), tallyone_me_today: JSON.stringify({ name: O, ymd: '2026-12-24' }), gm_equip_no: '3호기' };
    const N = await boot({ at: PICK, who: O, ls, db: db0(O) }), row = N.w.__memdb.inspectors[O];
    ok('관리자 — src 없는 앞선 등록만 있으면 작업자가 아니다(머리 3호기 그대로 · 명단 조회)', N.head() === '3호기' && row.workMode === 'view' && !row.assignEquip, [N.head(), row, N.errs.slice(0, 2)]); N.end();
    const H = await boot({ at: PICK, who: O, ls, db: mir(db0(O)) });
    ok('관리자 — 등록된 배에 들어오면 등록 호기 1호기(종전 그대로)', H.head() === '1호기' && !!H.d.querySelector('[data-equip-btn]'), [H.head(), H.errs.slice(0, 2)]);
    await H.pick('2호기');
    //  5.85-01: 작업자이면서 관리자가 남이 등록한 호기를 고르면 먼저 묻는다 — [교대] 뒤에 2호기
    const why = await H.until(() => H.d.querySelector('[data-equip-dup-why="relieve"]'), 3000);
    ok('관리자 — 남의 등록 호기는 먼저 묻는다(답하기 전 1호기)', !!why && H.head() === '1호기', H.head());
    await H.click(why, 900); H.w.location.hash = '#/aux'; await sleep(500); H.w.location.hash = `#/voyage/${VK}`; await sleep(900);
    ok('관리자 — 다른 화면에 갔다 와도 2호기', H.head() === '2호기', H.head());
    await H.report(); ok('관리자 — 보고도 2호기', !!H.btn(/2호기 선적 중단$/), H.d.body.textContent.slice(0, 200));
    const k = { ...H.keep(), ss: { gm_hand_login: H.w.sessionStorage.getItem('gm_hand_login') } }; H.end();
    const H2 = await boot({ at: PICK + 60000, who: O, ...k }); ok('관리자 — 새로고침해도 2호기', H2.head() === '2호기', H2.head()); H2.end();
    const g = { ls: k.ls, ss: k.ss, db: clone(k.db) }; g.db.voyages[VK].info.craneCrew['12-23 야간']['2호기'] = { name: '이영희', at: PICK + 30000 };
    const H3 = await boot({ at: PICK + 60000, who: O, ...g }); ok('관리자 — 넘겨준 2호기로 되살아나지 않는다(등록 1호기)', H3.head() === '1호기', H3.head()); H3.end();
    //  미리 적은 다음 조 — 주간 1호기 · 야간 3호기 등록 · 16:30 에 2호기
    const D = (hm) => T(`2026-12-23 ${hm}`), pd = db0(O), pv = pd.voyages[VK]; pv.info.craneCrew = { '12-23 주간': { '1호기': { name: O, at: D('08:10:00') } }, '12-23 야간': { '3호기': { name: O, at: D('16:00:00') } } }; pv.reports = {}; mir(pd);
    const pl = { tallyone_work_choice: JSON.stringify({ name: O, ymd: '2026-12-23', mode: 'admin', voyageKey: '', equip: '', at: D('08:00:00') }), tallyone_me_today: JSON.stringify({ name: O, ymd: '2026-12-23' }), gm_equip_no: '2호기', gm_equip_picks: JSON.stringify({ [`${VK}|${O}`]: { equip: '2호기', at: D('16:30:00') } }) };
    const H4 = await boot({ at: D('18:59:57'), who: O, ls: pl, db: pd, fast: true }), a = H4.head(); await H4.until(() => H4.head() === '3호기', 5000);
    ok('관리자 — 다음 조가 시작하기 전에는 2호기, 19:00 이 되면 등록한 3호기(완료 기록까지)', a === '2호기' && H4.head() === '3호기', [a, H4.head(), H4.errs.slice(0, 2)]); H4.end();
  }
  console.log(`smoke_reportequip56701 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✗ 실행 오류', e); process.exit(1); });
