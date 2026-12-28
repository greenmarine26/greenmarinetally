// 5.85-02 연막검사 — 작업 화면의 «남은 대수» 나눔(src/remainCount.js 한 벌): 합 = 합계 · 시프팅·모름·예정 · 선적 · 0 일 때 · (환경변수가 있으면) 실제 항차 사본
//   돌리는 법: node tools/smoke_remain58502.cjs   ·  실제 값까지: REMAIN_VOY=<사본 폴더> node tools/smoke_remain58502.cjs  (사본은 저장소에 넣지 않는다)
const fs = require('fs');
const path = require('path');
const os = require('os');
const esbuild = require(path.join(__dirname, '..', 'node_modules', 'esbuild'));
const root = path.join(__dirname, '..');
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'remain58502-'));
fs.writeFileSync(path.join(out, 'in.js'), `export * from ${JSON.stringify(path.join(root, 'src/remainCount.js'))};\nexport { statusOf, sceneOf, primaryOf } from ${JSON.stringify(path.join(root, 'src/work2/scene.js'))};\nexport { shiftCnSetOf, isPyeongtaekPort } from ${JSON.stringify(path.join(root, 'src/utils.js'))};\n`);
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
ok('⑦ 선적 — 풀·엠티·모름 없이 시프팅은 «예정» · «실음»', L.tier.full + L.tier.empty + L.tier.unknown + L.tier.shift === 0 && L.tier.n === 4 && L.tier.planned === 2 && M.splitTextOf(L.tier) === '시프팅 예정 2' && M.doneTextOf(L.tier, 'loading') === '(3/7 실음)', JSON.stringify(L.tier));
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

//  5.85-03 — 선적 시프팅은 «예정» · restowActual · 예정만 남은 단 · 양하 불변
const S = (o) => asL(C({ _shift: 'in', _ptk: false, ...o }));
const s1 = S(), s2 = S(), s3 = S({ tier: '04' });
const lv = { restowActual: { [s2.cn]: { to: '060182' } }, catosPlan: { shift: { [s1.cn]: { from: '060182' }, PLAN0000009: { from: '060182' }, [s2.cn]: { from: '060182' } } } };
const la = { remaining: [asL(C()), s1, s2, s3], unassigned: [], all: [asL(C({ _comp: { at: 1 } }))], mode: 'loading', voyage: lv, shiftSet: new Set(), inPlace: here, tier: 'deck' };
const l1 = M.remainInfoOf(la);
ok('⑬ 선적 — 남은 합계는 평택분만 · 시프팅은 예정 · restowActual 은 빼고 · 두 번 안 센다', l1.tier.n === 1 && l1.tier.planned === 1 && l1.ship.n === 1 && l1.planShift === 3 && l1.tier.shift === 0 && M.splitTextOf(l1.tier) === '시프팅 예정 1' && M.splitTextOf(l1.ship, l1.planShift) === '시프팅 예정 3', JSON.stringify(l1));
const l2 = M.remainInfoOf({ ...la, tier: 'hold' });
ok('⑭ 예정만 남은 단 — «이 홀드 시프팅 예정 1» · 머리칸 «1 예정» · 둘째 줄 없음', M.tierHeadOf(l2) === '이 홀드 시프팅 예정 1' && M.shortLeftOf(l2.tier).v === '1' && M.shortLeftOf(l2.tier).u === '예정' && M.splitTextOf(l2.tier) === '', M.tierHeadOf(l2));
const l3 = M.remainInfoOf({ ...la, remaining: [s1] });
ok('⑮ 평택분을 다 실었으면 «이 데크 끝 (1/1 실음)» + «시프팅 예정 1» · 배 줄에도', M.tierHeadOf(l3) === '이 데크 끝' && M.doneTextOf(l3.tier, 'loading') === '(1/1 실음)' && M.splitTextOf(l3.tier) === '시프팅 예정 1' && l3.ship.n === 0 && l3.planShift === 2 && M.shipHeadOf(l3) === '배 끝', JSON.stringify(l3));
ok('⑯ 양하는 그대로 — 시프팅이 남은 합계에 든다', info.tier.n === 6 && info.tier.shift === 2 && info.tier.planned === 0 && info.ship.n === 8);
const sh = M.bayShowOf({ remaining: la.remaining, all: la.all, mode: 'loading', voyage: lv, centerOf: () => 6 })[0];
ok('⑰ 장 칩·머리칸의 수 = 아래 줄의 수', sh.dn === l1.tier.n && sh.dp === l1.tier.planned && sh.hn === l2.tier.n && sh.hp === l2.tier.planned, JSON.stringify(sh));

//  5.85-03 — 큰 단추·작은 글의 수 = 머리칸 수(글자만 · 판정 값은 그대로)
const rowsA = [asL(C()), asL(C()), s1, s2, s3];
ok('⑱ leftOf — 선적은 확실한 수와 예정 · restowActual 은 예정에서 뺀다 · 양하는 행 수', JSON.stringify(M.leftOf(rowsA, 'loading', lv)) === '{"n":2,"p":2}' && JSON.stringify(M.leftOf(rowsA, 'discharge', lv)) === '{"n":5,"p":0}', JSON.stringify(M.leftOf(rowsA, 'loading', lv)));
ok('⑲ leftWordOf', M.leftWordOf({ n: 31, p: 29 }) === '31대' && M.leftWordOf({ n: 0, p: 29 }) === '시프팅 예정 29대' && M.leftWordOf({ n: 0, p: 0 }) === '0대');
const base = { mode: 'loading', tier: 'deck', restN: 60, unassignedN: 0, groupsN: 3, holdN: 34, deckN: 60, otherN: 34, loadN: 5, tierDone: 2, tierAll: 62, byTier: { deck: { done: 2, all: 62 }, hold: { done: 1, all: 35 } }, bayDone: 3, bayAll: 97, myEquip: '1호기' };
const show = { deck: { n: 31, p: 29 }, hold: { n: 0, p: 5 }, bay: { n: 31, p: 34 }, other: { n: 0, p: 5 }, ship: { n: 31, p: 29 }, load: { n: 0, p: 2 } };
const T = (x, id) => { const sc = M.sceneOf({ ...x, ...({ noBay: { noGroup: true }, noTier: { noTier: true }, otherTier: {}, holdL: { holdL: true }, loadNext: { loadNext: true }, bayEnd: { otherN: 0 }, mineEnd: { otherN: 0, mineEnd: { mine: true } } }[id]) }); return [sc.id, sc.big, sc.small, M.primaryOf({ ...x, ...(id === 'noTier' ? { noTier: true } : id === 'loadNext' ? { loadNext: true } : {}) }, id).text].join(' | '); };
const big = (x, id) => M.primaryOf(x, id).text;
const sx = { ...base, show };
ok('⑳ 선적(시프팅 섞임) 큰 단추 = 확실한 수', big({ ...sx, tierPick: 'deck' }, 'noTier') === '데크 31대로' && big({ ...sx, holdN: 0 }, 'noTier') === '데크 31대로' && big({ ...sx, tier: 'hold' }, 'otherTier') === '데크 시프팅 예정 5대로' && big({ ...sx, tier: 'hold', show: { ...show, other: { n: 31, p: 29 } } }, 'otherTier') === '데크 31대로', big({ ...sx, holdN: 0 }, 'noTier'));
ok('㉑ 선적(예정만) 큰 단추', big(sx, 'otherTier') === '홀드 시프팅 예정 5대로' && big({ ...sx, show: { ...show, hold: { n: 0, p: 5 } }, tierPick: null }, 'noTier') === '홀드 시프팅 예정 5대로' && big(sx, 'loadNext') === '이 홀드 바로 선적 (시프팅 예정 2대)', `${big(sx, 'otherTier')} / ${big(sx, 'loadNext')}`);
ok('㉒ 선적 작은 글 — 다른 단·홀드 끝·배 전체·완료/전체', T(sx, 'otherTier').includes('이 데크 2 / 33 끝 | 홀드에 시프팅 예정 5대 남았습니다.') && T(sx, 'holdL').includes('이 홀드 1 / 1 끝 | 데크에 31대 남았습니다.') && T(sx, 'noBay').includes('남은 컨 31대 · 베이 3곳') && T(sx, 'bayEnd').includes('이 베이 3 / 34 끝 | 배에는 31대 남았습니다.') && T(sx, 'mineEnd').startsWith('mineEnd') && T(sx, 'mineEnd').includes('배에는 31대 남았습니다.'), [T(sx, 'otherTier'), T(sx, 'holdL'), T(sx, 'noBay'), T(sx, 'bayEnd'), T(sx, 'mineEnd')].join(' // '));
ok('㉓ 선적 배 전체가 예정만', T({ ...sx, show: { ...show, ship: { n: 0, p: 29 } } }, 'noBay').includes('시프팅 예정 29대 · 베이 3곳'));
const ids = ['noBay', 'noTier', 'otherTier', 'holdL', 'bayEnd', 'mineEnd'];
const dx = { ...base, mode: 'discharge' };
ok('㉔ 양하 글은 show 가 있으나 없으나 같다', ids.every((id) => T(dx, id) === T({ ...dx, show }, id)), ids.map((id) => T({ ...dx, show }, id)).join(' // '));
ok('㉕ 양하의 «선적 컨» 글만 바뀐다 · show 가 없으면 종전 글', T({ ...dx, show }, 'loadNext').includes('이 홀드에 시프팅 예정 2대가 있어') && T(dx, 'loadNext').includes('이 홀드에 실을 컨 5대가 있어') && big(base, 'noTier') === '홀드 34대로', T({ ...dx, show }, 'loadNext'));
const hd = M.bayShowOf({ remaining: la.remaining, all: la.all, mode: 'loading', voyage: lv, centerOf: () => 6 })[0];
ok('㉖ 머리칸 수 = 큰 단추 수', big({ ...sx, show: { ...show, deck: M.leftOf(la.remaining.filter((c) => parseInt(c.tier, 10) >= 80), 'loading', lv) }, holdN: 0 }, 'noTier') === `데크 ${hd.dn}대로`);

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
      ok(`실제 ${key} ${mode} — 남음 ${r.ship.n} · ${M.splitTextOf(r.ship, r.planShift) || '나눔 없음'}`, r.ship.n === (mode === 'loading' ? rem.filter((c) => !c._shift).length : rem.length) && (mode === 'loading' || sum(r.ship) === r.ship.n));
    }
  }
}
console.log(`\n5.85-02 남은 대수 연막 — ${n}개 중 실패 ${bad}개`);
fs.rmSync(out, { recursive: true, force: true });
process.exit(bad ? 1 : 0);
