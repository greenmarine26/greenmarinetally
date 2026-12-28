// 5.85-02 연막검사 — 작업 화면의 «남은 대수» 나눔(src/remainCount.js 한 벌): 합 = 합계 · 시프팅·모름·예정 · 선적 · 0 일 때 · (환경변수가 있으면) 실제 항차 사본
//   돌리는 법: node tools/smoke_remain58502.cjs   ·  실제 값까지: REMAIN_VOY=<사본 폴더> node tools/smoke_remain58502.cjs  (사본은 저장소에 넣지 않는다)
const fs = require('fs');
const path = require('path');
const os = require('os');
const esbuild = require(path.join(__dirname, '..', 'node_modules', 'esbuild'));
const root = path.join(__dirname, '..');
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'remain58502-'));
fs.writeFileSync(path.join(out, 'in.js'), `export * from ${JSON.stringify(path.join(root, 'src/remainCount.js'))};\nexport { statusOf } from ${JSON.stringify(path.join(root, 'src/work2/scene.js'))};\nexport { shiftCnSetOf, isPyeongtaekPort } from ${JSON.stringify(path.join(root, 'src/utils.js'))};\n`);
esbuild.buildSync({ entryPoints: [path.join(out, 'in.js')], bundle: true, platform: 'node', format: 'cjs', outfile: path.join(out, 'b.cjs'), logLevel: 'error', loader: { '.js': 'jsx' }, external: ['firebase', 'firebase/*'], nodePaths: [path.join(root, 'node_modules')] });
const M = require(path.join(out, 'b.cjs'));
let n = 0, bad = 0;
const ok = (name, c, d = '') => { n += 1; if (!c) { bad += 1; console.log(`  FAIL ${name} ${d}`); } else console.log(`  PASS ${name}`); };
const sum = (x) => x.full + x.empty + x.unknown + x.shift;

//  지은 자료 — 데크 남음 = 풀 2 · 엠티 1 · 모름 1 · 시프팅 2, 홀드 남음 = 풀 1, 자리 없음 = 엠티 1, 완료 = 데크 3 · 홀드 1
let seq = 0;
const C = (o) => ({ cn: `TEST${String(++seq).padStart(7, '0')}`, _mode: 'discharge', _ptk: true, bay: '06', row: '01', tier: '82', fe: 'F', ...o });
const remaining = [C(), C({ fe: 'f' }), C({ fe: 'E' }), C({ fe: '' }), C({ _shift: 'out', _ptk: false }), C({ _shift: 'out', _ptk: false, fe: 'E' }), C({ tier: '04' })];
const unassigned = [C({ bay: '', row: '', tier: '', fe: 'E' })];
const done = [C({ _comp: { at: 1 } }), C({ _comp: { at: 1 } }), C({ _comp: { at: 1 } }), C({ _comp: { at: 1 }, tier: '02' })];
const all = [...remaining, ...unassigned, ...done];
const here = () => true;
const planned = ['PLAN0000001', 'PLAN0000002', 'PLAN0000003', remaining[0].cn];
const voyage = { catosPlan: { shift: Object.fromEntries(planned.map((c) => [c, { from: '060182' }])) }, discharge: { completed: { PLAN0000002: { at: 1 } } } };
const arg = { remaining, unassigned, all, mode: 'discharge', voyage, shiftSet: new Set(['PLAN0000003']), inPlace: here, tier: 'deck' };
const info = M.remainInfoOf(arg);
ok('① 데크 = 풀 2 · 엠티 1 · 모름 1 · 시프팅 2, 합 6', info.tier.n === 6 && info.tier.full === 2 && info.tier.empty === 1 && info.tier.unknown === 1 && info.tier.shift === 2 && sum(info.tier) === info.tier.n, JSON.stringify(info.tier));
ok('② 완료/전체는 평택분만 — 3/7 (시프팅 2 는 전체에 안 든다)', info.tier.done === 3 && info.tier.all === 7 && M.doneTextOf(info.tier, 'discharge') === '(3/7 내림)', JSON.stringify(info.tier));
ok('③ 배 = remaining + unassigned, 합 = 합계', info.ship.n === 8 && sum(info.ship) === 8 && info.ship.done === 4 && info.ship.all === 10, JSON.stringify(info.ship));
ok('④ 예정 시프팅 — 확정·완료·이미 남은 컨은 빼고 1, 합계에 안 섞인다', info.planShift === 1, String(info.planShift));
ok('⑤ 글 — 0 인 칸은 안 쓴다', M.splitTextOf(info.tier) === '풀 2 · 엠티 1 · 모름 1 · 시프팅 2' && M.splitTextOf(info.ship, info.planShift) === '풀 3 · 엠티 2 · 모름 1 · 시프팅 2 · 시프팅 예정 1', M.splitTextOf(info.ship, info.planShift));
const noShift = M.remainInfoOf({ ...arg, remaining: remaining.filter((c) => !c._shift), voyage: {}, shiftSet: new Set() });
ok('⑥ 시프팅 없는 배에는 «시프팅» 글자가 없다', !/시프팅/.test(M.splitTextOf(noShift.ship, noShift.planShift) + M.splitTextOf(noShift.tier)) && noShift.planShift === 0);
const asL = (c) => ({ ...c, _mode: 'loading' });
const L = M.remainInfoOf({ remaining: remaining.map(asL), unassigned: [], all: done.map(asL), mode: 'loading', voyage: {}, inPlace: here, tier: 'deck' });
ok('⑦ 선적 — 풀·엠티·모름 없이 시프팅만 · «실음»', L.tier.full + L.tier.empty + L.tier.unknown === 0 && M.splitTextOf(L.tier) === '시프팅 2' && M.doneTextOf(L.tier, 'loading') === '(3/7 실음)' && L.tier.n === 6, JSON.stringify(L.tier));
const Z = M.remainInfoOf({ ...arg, remaining: [], unassigned: [] });
ok('⑧ 0 — 완료가 있으면 «이 데크 끝» · 예정 시프팅은 남은 컨이 있을 때만', M.tierHeadOf(Z) === '이 데크 끝' && M.shipHeadOf(Z) === '배 끝' && Z.planShift === 0 && M.doneTextOf(Z.tier, 'discharge') === '(3/3 내림)');
const E = M.remainInfoOf({ ...arg, remaining: [], unassigned: [], all: [] });
ok('⑨ 0 — 완료도 없으면 «없음» · 괄호 없음', M.tierHeadOf(E) === '이 데크 없음' && M.doneTextOf(E.tier, 'discharge') === '');
const SO = M.remainInfoOf({ ...arg, remaining: [], unassigned: [], all: [C({ _shift: 'out', _ptk: false, _comp: { at: 1 } })] });
ok('⑨-2 시프팅만 있던 단을 다 내리면 «끝» · 평택분 괄호는 없음', M.tierHeadOf(SO) === '이 데크 끝' && M.shipHeadOf(SO) === '배 끝' && SO.tier.done === 0 && SO.tier.all === 0 && M.doneTextOf(SO.tier, 'discharge') === '', JSON.stringify(SO.tier));
ok('⑩ 장을 안 골랐으면 단 줄이 없다', M.remainInfoOf({ ...arg, inPlace: null }).tier === null && M.tierHeadOf(M.remainInfoOf({ ...arg, inPlace: null })) === '');
const st = M.statusOf({ tier: 'deck', left: info });
ok('⑪ 새 화면 상태 줄 세 줄', st.text === '이 데크 6 남음 (3/7 내림)' && st.sub.map((p) => p.node).join('') === '풀 2 · 엠티 1 · 모름 1 · 시프팅 2' && st.ship.map((p) => p.node).join(' ') === '배 8 남음 (4/10 내림) · 풀 3 · 엠티 2 · 모름 1 · 시프팅 2 · 시프팅 예정 1', JSON.stringify(st.ship));
const al = M.statusOf({ tier: 'deck', left: info, noPosN: 1 });
ok('⑫ 알림이 있으면 첫 줄은 알림, 둘째 줄에 «이 데크 6 남음 · 풀 …»', al.text === '자리 없음 1' && al.sub.map((p) => p.node).join(' · ') === '이 데크 6 남음 · 풀 2 · 엠티 1 · 모름 1 · 시프팅 2' && al.ship.length === st.ship.length);

//  실제 항차 사본(있을 때만) — 나눔 합 = 합계
const dir = process.env.REMAIN_VOY;
if (dir && fs.existsSync(dir)) {
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const v = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    const key = f.replace(/\.json$/, '');
    for (const mode of ['discharge', 'loading']) {
      const sec = v[mode] || {};
      const src = { ...(sec.records || {}), ...(sec.ediContainers || {}) };
      const list = Object.keys(src).map((cn) => ({ ...(sec.records || {})[cn], ...(sec.ediContainers || {})[cn], cn, _mode: mode, _ptk: M.isPyeongtaekPort(mode === 'discharge' ? src[cn].pod : src[cn].pol), _comp: (sec.completed || {})[cn] || null }));
      const rem = list.filter((c) => c._ptk && !c._comp);
      const r = M.remainInfoOf({ remaining: rem, all: list, mode, voyage: v, shiftSet: M.shiftCnSetOf(key, v), inPlace: (c) => parseInt(c.bay, 10) > 0, tier: 'hold' });
      ok(`실제 ${key} ${mode} — 남음 ${r.ship.n} · ${M.splitTextOf(r.ship, r.planShift) || '나눔 없음'}`, r.ship.n === rem.length && (mode === 'loading' || sum(r.ship) === r.ship.n));
    }
  }
}
console.log(`\n5.85-02 남은 대수 연막 — ${n}개 중 실패 ${bad}개`);
fs.rmSync(out, { recursive: true, force: true });
process.exit(bad ? 1 : 0);
