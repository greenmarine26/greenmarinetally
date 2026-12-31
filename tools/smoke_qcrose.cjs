// 동방 호기 표가 늘고 있는 호기가 상황판에서 «작업 없음»으로 빠지지 않는지, 끝난 호기·철수한 호기는 되살리지 않는지 본다(utils.craneBoardOf·craneBoardSplit).
const path = require('path'), fs = require('fs'), os = require('os');
const root = path.join(__dirname, '..');
const build = (entry, name) => { const o = path.join(os.tmpdir(), name); require('esbuild').buildSync({ entryPoints: [path.join(root, entry)], bundle: true, platform: 'node', format: 'cjs', external: ['firebase', 'firebase/*'], outfile: o, logLevel: 'error' }); return o; };
const store = new Map();
global.window = global.window || {}; global.document = global.document || { createElement: () => ({}) };
global.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const uOut = build('src/utils.js', 'qcrose_u.cjs');
const U = require(uOut), W = require(build('src/workBays.js', 'qcrose_w.cjs'));
let fail = 0; const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fail++; };
const M = 60000, T = new Date('2026-12-31T13:00:00+09:00').getTime();
//  QC101 = 1호기 · QC102 = 2호기. 완료 기록은 모두 2호기로 붙는다(수집기 베이 짐작) — 1호기의 lastAt 은 T 에서 멈춘다.
const voy = (q1, q2, at2, tag, extra = {}) => ({
  info: { vsl: 'OBWH', voy: tag, qcWork: { QC101: { qc: 'QC101', disDone: q1, disRest: 9, lodDone: 0, lodRest: 0 }, QC102: { qc: 'QC102', disDone: q2, disRest: 9, lodDone: 0, lodRest: 0 } }, ...extra },
  discharge: { completed: { A: { at: T, equip: '1호기', by: '가' }, B: { at: at2, equip: '2호기', by: '나' } } }, loading: {},
});
//  상황판(ChiefDashboard)과 새 화면 배 칸(tileParts)이 부르는 꼴 그대로
const split = (v, now) => U.craneBoardSplit(U.craneBoardOf(v, [], null, now, { roster: {} }), now, undefined, U.termFinishedCranesOf(v.info), U.craneMoveStateOf(v));
const nos = (a) => a.map((c) => c.no).join('·');
//  1) 처음 본 값은 오른 것이 아니다 → 70분 뒤 1호기는 지금처럼 빠진다
let S = split(voy(115, 40, T + 70 * M, 'a'), T + 70 * M);
ok(nos(S.active) === '2' && nos(S.stopped) === '1', `처음 본 값은 오른 것으로 치지 않는다 — 일 ${nos(S.active)} / 멈춤 ${nos(S.stopped)}`);
//  2) 1호기 대수가 오른다 → 남는다
for (let m = 40; m <= 66; m += 2) split(voy(115, 40, T + m * M, 'b'), T + m * M);
const now = T + 70 * M, up = voy(119, 40, now, 'b');
split(voy(115, 40, T + 68 * M, 'b'), T + 68 * M);
S = split(up, now);
ok(nos(S.active) === '1·2' && !S.stopped.length, `호기 표가 오른 호기는 남는다(수석 상황판·새 배 칸) — 일 ${nos(S.active)}`);
//  검수원 수 — 동방 고정 인원이 아닌 배 이름으로
const dx = (q1, at2) => { const v = voy(q1, 40, at2, 'h'); v.info.vsl = 'DXQD'; return v; };
split(dx(115, T + 68 * M), T + 68 * M);
let H = U.crewHeadOf(dx(119, now), now, 0);
ok(H.gangs === 2 && H.src === 'recent', `검수원 수(crewHeadOf)는 두 갱 — ${JSON.stringify(H)}`);
//  홈 작업 베이 — split 을 같이 따른다(15분 규칙은 그대로: 1호기의 자리는 «지금»이 아니다)
const bay = (q1, at2, tag) => { const v = voy(q1, 40, at2, tag); v.discharge.records = { A: { bay_actual: '10', row_actual: '01', tier_actual: '82' } }; return v; };
split(bay(115, T + 68 * M, 'w'), T + 68 * M);
let B = W.workBaysOf(bay(119, now, 'w'), 'discharge', now);
ok(B.last && B.last.bay === 10 && !B.now.size, `홈 작업 베이(workBaysOf)는 오른 호기의 자리를 마지막 작업으로 — ${JSON.stringify(B.last)}`);
//  3) 마지막으로 오른 뒤 60분이면 지금처럼 빠진다
for (let m = 72; m <= 130; m += 2) split(voy(119, 40, T + m * M, 'b'), T + m * M);
S = split(voy(119, 40, T + 132 * M, 'b'), T + 132 * M);
ok(nos(S.stopped) === '1' && S.stopped[0].idleMin === 62, `끝난 호기는 마지막으로 오른 뒤 60분에 빠진다 — ${JSON.stringify(S.stopped)}`);
//  4) 오래 안 보다가 본 값은 언제 올랐는지 몰라 되살리지 않는다(어제 끝난 호기)
split(voy(100, 40, T, 'c'), T);
S = split(voy(150, 40, T + 106 * M, 'c'), T + 106 * M);
ok(nos(S.stopped) === '1', `106분 만에 본 값은 오른 것으로 치지 않는다 — 멈춤 ${nos(S.stopped)}`);
S = split(voy(151, 40, T + 107 * M, 'c'), T + 107 * M);
ok(nos(S.active) === '1·2', '그다음 한 대가 오르면 남는다');
//  4-1) 10분 넘게 안 보다가 늘어난 것을 봄 — 앞에 본 때가 60분 안이면 그때 오른 것으로 적는다
const gap = (min, tag) => { split(voy(100, 40, T + 62 * M, tag), T + 62 * M); return split(voy(112, 40, T + (62 + min) * M, tag), T + (62 + min) * M); };
S = gap(11, 'i1');
ok(nos(S.active) === '1·2', `11분 만에 본 값 — 남는다 (일 ${nos(S.active)})`);
S = gap(59, 'i59');
ok(nos(S.active) === '1·2', `59분 만에 본 값 — 남는다 (일 ${nos(S.active)})`);
S = split(voy(112, 40, T + 122 * M, 'i59'), T + 122 * M);
ok(nos(S.stopped) === '1' && S.stopped[0].idleMin === 60, `끝난 호기는 앞에 본 때부터 60분보다 더 남지 않는다 — ${JSON.stringify(S.stopped)}`);
S = gap(61, 'i61');
ok(nos(S.stopped) === '1', `61분 만에 본 값은 언제 올랐는지 몰라 되살리지 않는다 — 멈춤 ${nos(S.stopped)}`);
//  5) 값이 내려갔다 돌아온 것은 오른 것이 아니다
split(voy(100, 40, T + 62 * M, 'd'), T + 62 * M); split(voy(0, 40, T + 64 * M, 'd'), T + 64 * M);
S = split(voy(100, 40, T + 66 * M, 'd'), T + 66 * M);
ok(nos(S.stopped) === '1', `0 으로 갔다 돌아온 값은 오른 것이 아니다 — 멈춤 ${nos(S.stopped)}`);
//  6) 철수를 알린 호기는 대수가 올라도 되살리지 않는다(동방 hold) · 호기 수(craneLeftNowOf)
const gone = (q1, t) => { const v = voy(q1, 40, t, 'e'); v.reports = { r: { type: 'crane_move', kind: 'withdraw', equip: '1호기', ts: T + 60 * M } }; v.info.qcWork.QC101.qc = 'QC101'; v.info.pier = '동방'; return v; };
split(gone(100, T + 68 * M), T + 68 * M);
S = split(gone(105, now), now);
ok(S.stopped.some((c) => c.no === 1 && c.withdrawn), `철수한 호기는 그대로 멈춤 — ${JSON.stringify(S.stopped)}`);
const L = U.craneLeftNowOf(gone(106, now + M), now + M);
ok(!!L && L.left.has(1) && L.active === 1, `미르 속도의 남은 호기(craneLeftNowOf) — 1 (${L && L.active})`);
//  철수가 다른 호기면 오른 호기는 남은 호기에 든다
const other = (q1, t) => { const v = voy(q1, 40, t, 'f'); v.info.qcWork.QC103 = { qc: 'QC103', disDone: 5, disRest: 1, lodDone: 0, lodRest: 0 }; v.reports = { r: { type: 'crane_move', kind: 'withdraw', equip: '3호기', ts: T + 60 * M } }; return v; };
split(other(100, T + 68 * M), T + 68 * M);
const L2 = U.craneLeftNowOf(other(104, now), now);
ok(!!L2 && L2.active === 2, `남은 호기 2 — ${L2 && L2.active}`);
//  7) 앱을 다시 켜도 기억은 남고, 저장 항차 자료에는 넣지 않는다
delete require.cache[uOut];
const U2 = require(uOut);
split(voy(200, 40, T, 'g'), T + 2 * M);
const keep = voy(201, 40, T + 70 * M, 'g');
for (let m = 4; m <= 68; m += 8) split(voy(200, 40, T + m * M, 'g'), T + m * M);
split(keep, T + 70 * M);
const S7 = U2.craneBoardSplit(U2.craneBoardOf(voy(201, 40, T + 75 * M, 'g'), [], null, T + 75 * M), T + 75 * M);
ok(nos(S7.active) === '1·2', `다시 켠 뒤에도 오른 때를 읽는다 — ${nos(S7.active)}`);
ok(!/roseAt/.test(JSON.stringify(keep)), '항차 자료(info)에는 적지 않는다');
process.exit(fail ? 1 : 0);
