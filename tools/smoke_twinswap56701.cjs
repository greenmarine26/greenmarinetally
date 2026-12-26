// 5.67-01 연막검사 — 트윈 «⇅ 앞뒤 맞교환» 한 벌: 실자료(ATPR 2657W 2026-12-24 01:33:31 직전)로 저장 함수의 실패 갈래와, 실제 화면(자동 가이드·트윈 탭)에서 단추 → 트윈 카드 유지 → 확인 한 번 → 두 대 완료까지 이어 누른다
//   사건 — 엠티 20피트 둘(13·15-02-02)에서 단추를 누르자 한 컨만 옮겨져 한 칸에 두 대가 되고 카드가 한 대씩 나왔다. 실 Firebase 로 나가는 통로는 없다(메모리 DB).
//   실행 — node tools/smoke_twinswap56701.cjs [repoRoot]
'use strict';
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const HERE = path.join(__dirname, '..');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clone = (o) => JSON.parse(JSON.stringify(o));
let n = 0, bad = 0;
const ok = (m, c, d) => { n++; console.log(`  ${c ? '✔' : '✘'} ${m}${c || d === undefined ? '' : ' — ' + (typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 700)}`); if (!c) bad++; };
const FX = JSON.parse(fs.readFileSync(path.join(HERE, 'tools/fixtures/atpr2657w_56701.json'), 'utf8'));
const KX = JSON.parse(fs.readFileSync(path.join(HERE, 'tools/fixtures/obwh2823e_keyslot.json'), 'utf8'));
const VK = FX.key, A = 'SKLU1627337', B = 'SKLU0536844', ME = '홍길동';   // 앞 13-02-02 · 뒤 15-02-02
const voy0 = () => ({ info: clone(FX.info), loading: clone(FX.loading), reports: clone(FX.reports) });
//  이 파일이 따로 읽는 자리(앱 함수를 부르지 않는다) — 실자리 → 정한 자리 → 계획
const P = (b, r, t) => `${parseInt(b, 10)}-${String(r).padStart(2, '0')}-${String(t).padStart(2, '0')}`;
const posOf = (sec, cn) => { const r = (sec.records || {})[cn] || {}, e = (sec.ediContainers || {})[cn] || {}; return r.bay_actual ? P(r.bay_actual, r.row_actual, r.tier_actual) : r.bay_assign ? P(r.bay_assign, r.row_assign, r.tier_assign) : e.bay ? P(e.bay, e.row, e.tier) : ''; };
//  두 컨의 기록·완료만 빼고 통째로 견준다
const others = (v, cns) => { const o = clone(v); for (const m of ['loading', 'discharge']) for (const k of ['records', 'completed']) if (o[m] && o[m][k]) for (const c of cns) delete o[m][k][c]; return JSON.stringify(o); };

const HOOK = (S) => `import * as M from ${JSON.stringify(S)}; export * from ${JSON.stringify(S)};
const subs = new Set(); const fire = () => setTimeout(() => { for (const s of [...subs]) M.onValue(s.r, s.cb); }, 0);
export const onValue = (r, cb) => { const s = { r, cb }; if (!String(r.path).startsWith('.info')) subs.add(s); M.onValue(r, cb); return () => subs.delete(s); };
export const set = async (r, v) => { const p = M.set(r, v); fire(); return p; };
export const remove = async (r) => { const p = M.remove(r); fire(); return p; };
export const update = async (r, v) => {
  const mine = /records$/.test(String(r.path)) && Object.keys(v || {}).some((k) => /\\//.test(k));
  if (global.__swapFail && mine) throw new Error('PERMISSION_DENIED 흉내');
  if (global.__swapDrop && mine) return undefined;                                       // 서버에 안 닿았는데 성공이라고 답함
  if (global.__swapHang && mine) { M.update(r, v); fire(); return new Promise(() => {}); }   // 신호 약함 — 화면에는 반영되고 서버 답이 안 온다(실 SDK 와 같음)
  const p = M.update(r, v); fire(); return p;
};`;

(async () => {
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'tsw56701_'));
  process.on('exit', () => fs.rmSync(TMP, { recursive: true, force: true }));
  const esb = require(path.join(ROOT, 'node_modules/esbuild'));
  const hook = path.join(TMP, 'fb.js'); fs.writeFileSync(hook, HOOK(path.join(ROOT, 'tools/stub_fbdb_mem.js')));
  const alias = { 'firebase/app': hook, 'firebase/database': hook, 'firebase/storage': hook };
  const loader = { '.js': 'jsx', '.jsx': 'jsx', '.png': 'dataurl', '.json': 'json', '.webp': 'dataurl' };

  //  ── ① 저장 함수 ──
  const store = {};
  const LS = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  const notices = [];
  global.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent: (e) => { if (e.detail && e.detail.message) notices.push(`${e.type}:${e.detail.message}`); return true; }, localStorage: LS, sessionStorage: LS, location: { hash: '' } };
  global.localStorage = LS; global.sessionStorage = LS; global.CustomEvent = class { constructor(t, o) { this.type = t; this.detail = o && o.detail; } };
  global.document = { addEventListener() {}, createElement: () => ({ style: {} }), documentElement: { style: {} } };
  await esb.build({ stdin: { contents: 'export * as F from "./src/firebase.js"; export * as U from "./src/utils.js"; export * as W from "./src/workChoice.js"; export * as L from "./src/activityLog.js";', resolveDir: ROOT, loader: 'js' },
    bundle: true, platform: 'node', format: 'cjs', outfile: path.join(TMP, 'm.cjs'), logLevel: 'error', loader, jsx: 'automatic', define: { 'import.meta.env': '{}' }, alias });
  const { F, U, W, L } = require(path.join(TMP, 'm.cjs'));
  const cw = console.warn; console.warn = () => {};
  const load = (v, k = VK) => { global.__memdb = { voyages: { [k]: clone(v) } }; global.__memlog = []; notices.length = 0; };
  const now = (k = VK) => global.__memdb.voyages[k];
  const writes = () => global.__memlog.filter((x) => /voyages\//.test(x.path));
  //  화면이 넘기는 컨 — 기록을 얹고 보이는 자리로 올린다(SearchPanel 목록과 같은 차례)
  const card = (cn, mode = 'loading', k = VK) => { const s = now(k)[mode], q = posOf(s, cn).split('-'); return { ...(s.ediContainers || {})[cn], ...((s.records || {})[cn] || {}), cn, _mode: mode, bay: q[0] || '', row: q[1] || '', tier: q[2] || '' }; };
  const swap = (x, y, mode = 'loading', k = VK, ca = card(x, mode, k), cb = card(y, mode, k)) => F.fbSwapTwinPositions(k, mode, ca, cb, ME);
  const at = (x, y, mode = 'loading', k = VK) => `${posOf(now(k)[mode], x)} ${posOf(now(k)[mode], y)}`;
  console.log('[1] 저장 — 두 자리를 한 번에');
  if (typeof F.fbSwapTwinPositions !== 'function') ok('맞교환 저장 함수가 있다', false, '앞 판 코드');
  else {
    const kept = async (name, v, x, y, mode, k, why) => {   // 거절 갈래 — 말이 있고 DB 는 그대로
      const was = JSON.stringify(now(k)); const r = await why(); const same = JSON.stringify(now(k)) === was;
      ok(`${name} — 두 컨 모두 그대로 · «${r.message}»`, !r.ok && same && /[가-힣]/.test(r.message), { r, same });
      return r;
    };
    load(voy0()); L.setActivityUser(ME);
    ok('표본 — 누르기 직전 앞 13-02-02 · 뒤 15-02-02 · 둘 다 엠티 20피트 · 아직 안 실림', at(A, B) === '13-02-02 15-02-02' && [A, B].every((c) => FX.loading.ediContainers[c].fe === 'E' && !FX.loading.completed[c]));
    const v0 = voy0(); let r = await swap(A, B);
    ok('엠티끼리 — 두 자리가 서로 바뀐다', r.ok && at(A, B) === '15-02-02 13-02-02', [r, at(A, B)]);
    ok('쓰기는 한 번 · 두 컨 말고 바뀐 기록 0', writes().length === 1 && others(now(), [A, B]) === others(v0, [A, B]) && !Object.keys(now().loading.completed).some((c) => c === A || c === B), writes());
    ok('아직 안 실린 컨은 «정한 자리» 만 — 실자리·계획은 안 바뀐다', [A, B].every((c) => !now().loading.records[c].bay_actual && now().loading.records[c].assign_by === ME) && JSON.stringify(now().loading.ediContainers) === JSON.stringify(v0.loading.ediContainers));
    ok('경로에 상대 컨이 남는다', [[A, B, '13-02-02', '15-02-02'], [B, A, '15-02-02', '13-02-02']].every(([c, o, f, t]) => { const m = now().loading.records[c].moves.slice(-1)[0]; return m.why === 'twinSwap' && m.byCn === o && m.from === f && m.to === t; }), now().loading.records[A].moves);
    ok('이력 말 — «맞바꿔» · 사유 없음이라 하지 않는다', /SKLU0536844 와 자리를 맞바꿔 15-02-02/.test(U.describeMovePath(card(A))) && !/사유 기록 없음/.test(U.describeMovePath(card(A))), U.describeMovePath(card(A)));
    await sleep(20);
    const acts = Object.values(global.__memdb.activity_log || {}).flatMap((o) => Object.values(o));
    ok('한 일 — «맞바꿈» 한 줄 · 2대', acts.length === 1 && acts[0].what === '맞바꿈' && acts[0].n === 2, acts);
    await F.fbCompleteContainersAtomic(VK, 'loading', [A, B], ME, '1호기'); await sleep(60);
    ok('이어 확인하면 둘 다 바뀐 자리가 실자리', [A, B].every((c) => now().loading.completed[c]) && at(A, B) === '15-02-02 13-02-02' && now().loading.records[A].bay_actual === '15' && now().loading.records[B].bay_actual === '13');
    r = await swap(A, B);
    ok('완료 뒤에도 실자리가 서로 바뀐다 · 완료 기록은 그대로', r.ok && at(A, B) === '13-02-02 15-02-02' && now().loading.records[A].bay_actual === '13' && now().loading.completed[A].equip === '1호기', at(A, B));
    load(voy0()); const c1 = card(A), c2 = card(B); await swap(A, B); r = await F.fbSwapTwinPositions(VK, 'loading', { ...c1, ...r.pos[A], bay: '15' }, { ...c2, bay: '13' }, ME);
    ok('두 번 누르면 처음 자리로', r.ok && at(A, B) === '13-02-02 15-02-02', [r, at(A, B)]);

    console.log('[1-2] 맞교환 → 확인 → 취소 → 다시 확인 (02b)');
    { const rec = (c) => now().loading.records[c], done = (c) => !!now().loading.completed[c], S = { [A]: '15-02-02', [B]: '13-02-02' };
      const wait = () => sleep(40), go = async (cs) => { await F.fbCompleteContainersAtomic(VK, 'loading', cs, ME, '1호기'); await wait(); };
      const real = (c) => (rec(c).bay_actual ? P(rec(c).bay_actual, rec(c).row_actual, rec(c).tier_actual) : '');
      const cancel = async (c, k = 'loading') => { const x = await F.fbCancelComplete(VK, k, c, {}); await wait(); return x; };
      for (const [nm, off] of [['앞 한 대', [A]], ['뒤 한 대', [B]], ['앞 → 뒤', [A, B]], ['뒤 → 앞', [B, A]]]) {
        load(voy0()); await swap(A, B); await go([A, B]); const c0 = others(now(), [A, B]); const rs = []; for (const c of off) rs.push(await cancel(c));
        const back = off.every((c) => !done(c) && !real(c) && posOf(now().loading, c) === S[c]) && at(A, B) === '15-02-02 13-02-02';
        const mid = off.map((c) => [posOf(now().loading, c), real(c)]);
        for (const c of off) { await F.fbCompleteContainer(VK, 'loading', c, ME, 'normal', '', '1호기'); await wait(); }
        ok(`${nm} 취소 — 맞교환한 자리로 돌아가고 다시 확인하면 둘 다 실자리 · 한 칸에 한 대`, rs.every((x) => x.ok && x.restored && !x.origOccupied) && back && [A, B].every((c) => done(c) && real(c) === S[c]) && others(now(), [A, B]) === c0, [rs, mid, real(A), real(B)]);
      }
      { load(voy0()); await swap(A, B); await go([A, B]); for (let i = 0; i < 2; i++) { await cancel(A); await cancel(B); await go([A, B]); } ok('두 번 되풀이해도 그대로', real(A) === S[A] && real(B) === S[B], [real(A), real(B)]); }
      { load(voy0()); await go([A, B]); await swap(A, B); await cancel(A); await go([A]); ok('확인한 뒤에 맞교환한 것도 — 취소하면 맞교환한 자리', real(A) === S[A] && real(B) === S[B], [real(A), real(B)]); }
      { load(voy0()); await swap(A, B); await go([A, B]); await cancel(A); const D = Object.keys(now().loading.ediContainers).find((c) => c !== A && c !== B && !done(c));
        await F.fbSetActualPosition(VK, 'loading', D, '15', '02', '02', ME); await go([A]); const x = await cancel(A); ok('그 사이 다른 컨이 그 칸에 실렸으면 — 겹치지 않게 자리를 비우고 말한다', x.ok && x.origOccupied && !real(A) && posOf(now().loading, A) !== '15-02-02', [x, posOf(now().loading, A)]); }
      { load(voy0()); await swap(A, B); await F.fbReassignContainerPosition(VK, 'loading', A, '17', '02', '02', ME, { actualWork: true }); await go([A]); const x = await cancel(A); ok('맞교환 뒤 다른 자리로 옮긴 컨은 앞 판 그대로 — 맞교환한 자리로 가지 않는다', x.ok && !x.twinSwap && posOf(now().loading, A) !== '15-02-02', [x, posOf(now().loading, A)]); }
      { load(voy0()); await go([A, B]); const x = await cancel(A); ok('맞교환하지 않은 컨 — 원계획 자리 · 정한 자리 표시 없음(앞 판 그대로)', x.ok && !x.twinSwap && posOf(now().loading, A) === '13-02-02' && !rec(A).bay_assign && !real(A), [x, rec(A)]); }
      { load(voy0()); await swap(A, B); await go([A, B]); const x = await F.fbCancelComplete(VK, 'loading', A, { reason: 'wrongSlot' }); ok('«실렸는데 자리가 틀렸다» 는 앞 판 그대로 — 완료는 두고 자리만 비운다', x.keptCompleted && done(A) && !real(A) && !rec(A).bay_assign, x); }
    }

    console.log('[2] 실패 갈래 — 한쪽만 옮겨지지 않는다');
    load(voy0()); global.__swapFail = true; await kept('저장이 거절됨', 0, A, B, 'loading', VK, () => swap(A, B)); global.__swapFail = false;
    load(voy0()); global.__swapDrop = true; await kept('저장됐다는데 되읽으니 옛 자리', 0, A, B, 'loading', VK, () => swap(A, B)); global.__swapDrop = false;
    load(voy0()); { const a0 = card(A), b0 = card(B); global.__memfail = (p) => new RegExp(`records/${B}`).test(p); await kept('뒤 컨 자료를 못 읽음', 0, A, B, 'loading', VK, () => F.fbSwapTwinPositions(VK, 'loading', a0, b0, ME)); global.__memfail = (p) => /completed/.test(p); await kept('완료 여부를 못 읽음', 0, A, B, 'loading', VK, () => F.fbSwapTwinPositions(VK, 'loading', a0, b0, ME)); global.__memfail = null; }
    { load(voy0()); const a0 = card(A), b0 = card(B), rs = await Promise.all([F.fbSwapTwinPositions(VK, 'loading', a0, b0, ME), F.fbSwapTwinPositions(VK, 'loading', a0, b0, '김철수')]);
      ok('두 폰이 같은 때 누름 — 되돌려지지 않고 한 번 바뀐 자리', rs.some((x) => x.ok) && at(A, B) === '15-02-02 13-02-02', [rs, at(A, B)]);
      r = await kept('다른 폰이 먼저 맞바꿨는데 옛 화면으로 누름', 0, A, B, 'loading', VK, () => F.fbSwapTwinPositions(VK, 'loading', a0, b0, '김철수')); ok('지금 자리를 말한다', r.reason === 'moved' && /15-02-02/.test(r.message), r.message); }
    { load(voy0()); global.__swapHang = true; const t0 = Date.now(); r = await swap(A, B); global.__swapHang = false; const el = Date.now() - t0;
      ok(`서버 답이 안 옴 — ${el}ms 뒤 기다림을 놓고 알린다 · 둘 다 바뀐 자리`, r.ok && el < 9500 && at(A, B) === '15-02-02 13-02-02' && notices.some((x) => /앞뒤 맞교환.*연결되면 저장/.test(x)), [r, el, notices]); }
    load(voy0()); global.__memdb.voyages[VK].loading.records[B].bay_assign = '13'; Object.assign(global.__memdb.voyages[VK].loading.records[B], { row_assign: '02', tier_assign: '02', assign_by: ME });
    await kept('두 컨이 이미 한 칸에 적혀 있음', 0, A, B, 'loading', VK, () => swap(A, B));
    load(voy0()); { const a0 = { ...card(A), bay: '', row: '', tier: '' }; await kept('자리 없는 컨', 0, A, B, 'loading', VK, () => F.fbSwapTwinPositions(VK, 'loading', a0, card(B), ME)); }
    load(voy0()); W.setActiveWorkChoice({ name: ME, mode: 'view' }); { const was = JSON.stringify(now()); r = await swap(A, B); ok('조회만 — 쓰지 않고 띠로 알린다', !r.ok && r.reason === 'viewOnly' && JSON.stringify(now()) === was && notices.some((x) => /^viewOnlyBlocked/.test(x)), [r, notices]); } W.setActiveWorkChoice(undefined); W.clearWorkChoice();
    ok('실패한 누름은 «한 일» 에 안 남는다', !global.__memdb.activity_log);

    console.log('[3] 어떤 컨이든 같다');
    const mk = (o) => { const v = voy0(); for (const c of [A, B]) { Object.assign(v.loading.ediContainers[c], o); Object.assign(v.loading.records[c], o); } return v; };
    for (const [nm, o] of [['풀', { fe: 'F', wt: 12000 }], ['풀 리퍼', { fe: 'F', rf: true, iso: '22R1' }], ['위험물', { fe: 'F', dg: true }], ['FR', { fe: 'F', fr: true, iso: '22P1' }], ['풀·엠티 모름', { fe: '' }]]) {
      const miss = [];
      for (const sq of [null, 'fullSeq', 'fullOnlySeq', 'allActual']) {
        const v = mk(o); if (sq) v.info.seqMode = sq; load(v); r = await swap(A, B);
        if (!(r.ok && at(A, B) === '15-02-02 13-02-02' && writes().length === 1 && others(now(), [A, B]) === others(v, [A, B]))) miss.push([sq, r, at(A, B)]);
      }
      ok(`${nm} — 시퀀스 값이 무엇이든 되묻지 않고 두 컨만 바뀐다`, !miss.length, miss);
    }
    { const v = mk({}); Object.assign(v.loading.ediContainers[B], { fe: 'F', pod: 'CNWEI' }); load(v); r = await swap(A, B); ok('한쪽만 풀·도착항이 달라도 바뀐다', r.ok && at(A, B) === '15-02-02 13-02-02'); }
    { const v = voy0(); delete v.loading.records[A]; delete v.loading.records[B]; load(v); r = await swap(A, B); ok('기록 없이 EDI 만 있는 컨 — 컨번호가 든 새 기록', r.ok && at(A, B) === '15-02-02 13-02-02' && now().loading.records[A].cn === A, [r, now().loading.records[A]]); }
    { const v = voy0(); v.loading.completed[A] = { at: 1, by: ME, equip: '1호기' }; Object.assign(v.loading.records[A], { bay_actual: '13', row_actual: '02', tier_actual: '02', actual_by: ME }); load(v); r = await swap(A, B);
      ok('한 대만 실린 뒤 — 실린 컨은 실자리, 남은 컨은 정한 자리', r.ok && now().loading.records[A].bay_actual === '15' && !now().loading.records[B].bay_actual && now().loading.records[B].bay_assign === '13', r); }
    { const v = voy0(); Object.assign(v.loading.records[A], { bay_actual: '13', row_actual: '02', tier_actual: '02', actual_by: ME }); load(v); r = await swap(A, B); ok('완료 전에 실자리를 적어 둔 컨 — 보이는 자리가 바뀐다', r.ok && at(A, B) === '15-02-02 13-02-02', at(A, B)); }
    { const v = voy0(); v.loading.records[A].bay_actual = '__STG__'; load(v); r = await F.fbSwapTwinPositions(VK, 'loading', { ...card(A), bay: '13', row: '02', tier: '02' }, card(B), ME); ok('창고 표식이 남은 컨도 새 자리로 보인다', r.ok && at(A, B) === '15-02-02 13-02-02' && !now().loading.records[A].bay_actual, now().loading.records[A]); }
    { //  다른 컨이 제 계획 칸에 실려 앱이 옮겨 보이는 자리(3.13 — 메모리에만)도 보이는 자리대로 바뀐다
      const v = voy0(), X = 'SKLU0700794'; Object.assign(v.loading.records[X], { bay_actual: '13', row_actual: '02', tier_actual: '02' }); load(v);
      const view = U.applyAutoSwap(clone(v)).loading.records[A]; const q = [view.bay_assign, view.row_assign, view.tier_assign];
      r = await F.fbSwapTwinPositions(VK, 'loading', { ...card(A), ...view, bay: q[0], row: q[1], tier: q[2] }, card(B), ME);
      ok(`앱이 옮겨 보인 자리(${P(...q)})도 보이는 대로 · 그 칸에 실린 컨은 그대로`, r.ok && at(A, B) === `15-02-02 ${P(...q)}` && others(now(), [A, B]) === others(v, [A, B]), [r, at(A, B)]); }

    console.log('[4] 양하 · 키자리');
    const KV = KX.key, D = KX.discharge.ediContainers;
    const tw = (E, no) => { for (const x of Object.values(E)) if (/^2/.test(x.iso || '') && +x.bay % 4 === 1 && !no.includes(x.cn)) { const y = Object.values(E).find((z) => +z.bay === +x.bay + 2 && z.row === x.row && z.tier === x.tier && /^2/.test(z.iso || '')); if (y) return [x.cn, y.cn]; } return []; };
    const kv = () => ({ info: clone(KX.info), discharge: clone(KX.discharge), loading: clone(KX.loading) });
    const [d1, d2] = tw(D, []);
    { const v = kv(); for (const c of [d1, d2]) delete v.discharge.completed[c]; load(v, KV); const w = at(d1, d2, 'discharge', KV).split(' '); r = await swap(d1, d2, 'discharge', KV);
      ok(`양하 완료 전(${d1.slice(-4)}·${d2.slice(-4)} ${w.join(' ')}) — 서로 바뀌고 다른 컨은 그대로`, r.ok && at(d1, d2, 'discharge', KV) === `${w[1]} ${w[0]}` && writes().length === 1 && others(now(KV), [d1, d2]) === others(v, [d1, d2]), [r, at(d1, d2, 'discharge', KV)]);
      for (const c of [d1, d2]) await F.fbCompleteContainer(KV, 'discharge', c, ME, 'normal', '', '1호기'); for (const c of [d1, d2]) await F.fbCancelComplete(KV, 'discharge', c, {});
      ok('양하 — 맞교환 뒤 확인하고 취소해도 맞교환한 자리', at(d1, d2, 'discharge', KV) === `${w[1]} ${w[0]}` && ![d1, d2].some((c) => now(KV).discharge.completed[c]), at(d1, d2, 'discharge', KV));
      const v2 = kv(); for (const c of [d1, d2]) v2.discharge.completed[c] = { at: 1, by: ME }; load(v2, KV); const w2 = at(d1, d2, 'discharge', KV).split(' '); r = await swap(d1, d2, 'discharge', KV); ok('양하 완료 뒤 — 실자리로', r.ok && at(d1, d2, 'discharge', KV) === `${w2[1]} ${w2[0]}` && !!now(KV).discharge.records[d1].bay_actual, r); }
    { const [l1, l2] = tw(KX.loading.ediContainers, []); const v = kv(); load(v, KV); const was = JSON.stringify(now(KV));
      r = await F.fbSwapTwinPositions(KV, 'loading', { ...card(l1, 'loading', KV), bay: '07', row: '03', tier: '02' }, card(l2, 'loading', KV), ME);
      ok(`선적 키자리로는 맞바꾸지 않는다 — «${r.message}»`, !r.ok && r.reason === 'key' && /키자리/.test(r.message) && JSON.stringify(now(KV)) === was, r); }
  }
  console.warn = cw;

  //  ── ② 화면 ──
  console.log('[5] 자동 가이드 화면');
  const ent = path.join(TMP, 'ui.jsx');
  fs.writeFileSync(ent, `import React from "react"; import { createRoot } from "react-dom/client"; import VoyagePage from "${ROOT}/src/pages/VoyagePage.jsx"; import { fbSubscribeVoyages } from "${ROOT}/src/firebase.js"; import { KeySlotHost } from "${ROOT}/src/components/KeySlotNotice.jsx";
    function Live({ k, mode }) { const [all, setAll] = React.useState(null); React.useEffect(() => fbSubscribeVoyages((v) => setAll(v)), []); if (!all || !all[k]) return null;
      return <><KeySlotHost voyages={all}/><VoyagePage voyageKey={k} voyage={{ ...all[k], key: k }} inspector="${ME}" inspectors={{}} portMisData={{}} pilotForecast={{}} onGoHome={() => {}} onModeChange={() => {}} initModeOverride={mode}/></>; }
    window.__go = (k, mode) => createRoot(document.getElementById('root')).render(<Live k={k} mode={mode}/>);`);
  await esb.build({ entryPoints: [ent], bundle: true, outfile: path.join(TMP, 'ui.js'), logLevel: 'error', loader, jsx: 'automatic', external: ['fs', 'path', 'url'], alias, nodePaths: [path.join(ROOT, 'node_modules')], define: { 'process.env.NODE_ENV': '"development"', 'import.meta.env': '{}' } });
  const src = fs.readFileSync(path.join(TMP, 'ui.js'), 'utf8');
  const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
  const boot = async (v, k = VK, mode = 'loading', dict = null) => {
    const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
    const w = dom.window, d = w.document, H = { w, d, errs: [], said: [], alerts: [] };
    w.addEventListener('error', (e) => H.errs.push(e.message)); w.addEventListener('unhandledrejection', (e) => H.errs.push(String(e.reason))); w.console.warn = () => {}; w.console.log = () => {}; w.console.error = () => {};
    w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
    w.scrollTo = () => {}; w.scrollBy = () => {}; w.HTMLElement.prototype.scrollIntoView = function () {}; w.global = w;
    w.SpeechSynthesisUtterance = function (t) { this.text = t; }; w.speechSynthesis = { speak(u) { H.said.push(u.text); }, cancel() {}, getVoices() { return []; } }; w.alert = (m) => H.alerts.push(String(m));
    w.localStorage.setItem('gm_equip_no', '1호기'); w.localStorage.setItem('master_active_inspector_v1', ME);
    w.__memdb = { voyages: { [k]: clone(v) }, ...(dict ? { ship_bay_dict_v3: clone(dict) } : {}) }; if (dict) w.__fbShipBayDict = clone(dict);
    try { w.eval(src); w.__go(k, mode); } catch (e) { H.errs.push('THROW ' + e.message); }
    await sleep(500);
    H.txt = (b) => b.textContent.replace(/\s+/g, ' ').trim();
    H.click = async (b, ms = 300) => { if (b) { b.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await sleep(ms); } return !!b; };
    H.all = (re) => [...d.querySelectorAll('button')].filter((b) => re.test(H.txt(b)) && !b.disabled);
    H.btn = (re) => H.all(re)[0];
    H.until = async (fn, ms = 5000) => { const e = Date.now() + ms; let x = fn(); while (!x && Date.now() < e) { await sleep(60); x = fn(); } return x; };
    H.type = async (inp, t) => { if (!inp) return; Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(inp, t); inp.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(350); };
    H.v = () => w.__memdb.voyages[k];
    H.sec = () => H.v()[mode];
    H.modal = () => [...d.querySelectorAll('div.fixed.inset-0')].filter((x) => /맞교환|맞바꾸/.test(x.textContent)).slice(-1)[0];
    H.end = () => { try { w.close(); } catch (e) { /* 끝 */ } };
    await H.click(await H.until(() => [...d.querySelectorAll('button[role="tab"]')].find((b) => /작업 시작/.test(b.textContent))), 350);
    return H;
  };
  const cards = (H) => [...H.d.querySelectorAll('[data-gw-card]')].map((c) => `${c.getAttribute('data-gw-card')} ${c.getAttribute('data-gw-cn')} ${c.getAttribute('data-gw-pos')}`);
  const toCard = async (H, bay, tier) => {   // 자동 가이드 → 베이 묶음 → 단
    await H.click(await H.until(() => H.btn(/^🤖\s*자동 가이드$/)), 350);
    { const s = H.btn(/우현 접안/); if (s && !/작업할 베이를 선택하세요/.test(H.d.body.textContent)) { await H.click(s, 300); await H.click(H.btn(/^맞습니다$/), 300); } }
    await H.click(await H.until(() => H.all(/^B[\d·]+/).find((b) => { const m = H.txt(b).match(/^B([\d·]+)/); return m && m[1].split('·').map(Number).includes(bay); })), 350);
    await H.click(H.btn(/호기 그대로$/), 300);
    if (!cards(H).length) await H.click(H.btn(tier === 'hold' ? /홀드/ : /데크/), 400);
    await H.until(() => cards(H).length > 0);
  };
  const flow = async (name, v, k, mode, bay, tier, dict) => {   // 단추 → 트윈 그대로 → 확인 한 번
    const H = await boot(v, k, mode, dict); await toCard(H, bay, tier);
    const c0 = cards(H), m = c0.map((x) => x.split(' '));
    ok(`${name} — 트윈 카드 ${c0.join(' / ')}`, c0.length === 2 && m[0][0] === '앞' && m[1][0] === '뒤', [c0, H.errs, H.d.body.textContent.slice(0, 300)]);
    if (c0.length !== 2) { H.end(); return null; }
    const [x, y] = [m[0][1], m[1][1]], v0 = clone(H.v());
    await H.click(H.btn(/⇅ 앞뒤 맞교환/), 300); await H.click(H.btn(/^맞바꾼다$/), 600);
    const c1 = cards(H);
    ok(`단추 한 번 — 트윈 한 장 그대로 앞뒤만 바뀐다 · ${c1.join(' / ')}`, c1.join('/') === `앞 ${y} ${m[0][2]}/뒤 ${x} ${m[1][2]}`, [c1, H.errs]);
    ok('되묻는 창이 없다 · 두 컨 말고 바뀐 기록 0', !/시퀀스 자리입니다|맞바꾸지 못했습니다|앞 컨만/.test(H.d.body.textContent) && others(H.v(), [x, y]) === others(v0, [x, y]));
    const done0 = Object.keys(H.sec().completed || {}).length;
    await H.click(H.btn(mode === 'loading' ? /선적확인/ : /양하확인/), 900);
    const S = H.sec();
    ok('확인 한 번 — 둘 다 완료 · 둘 다 바뀐 자리', !!S.completed[x] && !!S.completed[y] && Object.keys(S.completed).length === done0 + 2 && [posOf(S, x), posOf(S, y)].join() === [m[1][2], m[0][2]].map((s) => P(...s.split('-'))).join(), [posOf(S, x), posOf(S, y), S.completed[x], S.completed[y]]);
    ok('확인 뒤에도 두 컨 말고 바뀐 기록 0 · 다음 카드로 넘어간다', others(H.v(), [x, y]) === others(v0, [x, y]) && cards(H).length > 0 && !cards(H).some((s) => s.includes(x) || s.includes(y)), cards(H));
    ok('화면 오류 없음', !H.errs.length, H.errs.slice(0, 3)); H.end(); return [x, y];
  };
  const inc = await flow('사건 그대로(엠티·기본 시퀀스)', voy0(), VK, 'loading', 14, 'hold');
  ok('사건의 두 컨이 맞다', !!inc && inc.join() === [A, B].join(), inc);
  { const v = voy0(); for (const c of [A, B]) for (const o of [v.loading.ediContainers[c], v.loading.records[c]]) Object.assign(o, { fe: 'F', wt: 12000 }); v.info.seqMode = 'fullSeq'; await flow('풀 · 전체 시퀀스', v, VK, 'loading', 14, 'hold'); }
  { const v = voy0(); for (const [c, pod] of [[A, 'CNDLC'], [B, 'CNWEI']]) for (const o of [v.loading.ediContainers[c], v.loading.records[c]]) { o.pod = pod; delete o.podFinal; } await flow('도착항이 다른 두 컨', v, VK, 'loading', 14, 'hold'); }
  { const v = { info: clone(KX.info), discharge: clone(KX.discharge), loading: clone(KX.loading) }; v.discharge.completed = {}; const D = Object.values(v.discharge.ediContainers); const f = D.filter((x) => +x.tier < 80 && +x.bay % 2 === 1); v.discharge.ediContainers = Object.fromEntries(f.map((x) => [x.cn, x])); await flow('양하', v, KX.key, 'discharge', +f[0].bay % 4 === 1 ? +f[0].bay + 1 : +f[0].bay - 1, 'hold', { OBWH: KX.shipDict }); }
  {   // 저장 실패·다른 폰 먼저
    const H = await boot(voy0()); await toCard(H, 14, 'hold'); const c0 = cards(H).join('/'), was = JSON.stringify(H.v()); H.w.__swapFail = true;
    await H.click(H.btn(/⇅ 앞뒤 맞교환/), 300); await H.click(H.btn(/^맞바꾼다$/), 600);
    ok('저장 실패 — 화면이 말하고 카드·자료는 그대로', /맞바꾸지 못했습니다/.test(H.d.body.textContent) && /두 컨 모두 옛 자리 그대로/.test(H.d.body.textContent) && cards(H).join('/') === c0 && JSON.stringify(H.v()) === was, [cards(H), H.errs]);
    H.w.__swapFail = false; await H.click(H.btn(/^확인$/), 300); await H.click(H.btn(/⇅ 앞뒤 맞교환/), 300); await H.click(H.btn(/^맞바꾼다$/), 600);
    ok('다시 누르면 바뀐다', cards(H).join('/') === `앞 ${B} 13-02-02/뒤 ${A} 15-02-02`, cards(H));
    await H.click(H.btn(/⇅ 앞뒤 맞교환/), 300); await H.click(H.btn(/^맞바꾼다$/), 600);
    ok('한 번 더 누르면 처음대로', cards(H).join('/') === c0, cards(H)); H.end();
  }

  {   // 사건은 베이모드였다 — 베이 그림에서 뒤 컨을 눌러 띄운 트윈
    const H = await boot(voy0());
    await H.click(await H.until(() => H.btn(/^베이뷰 작업/)), 400); await H.click(await H.until(() => H.btn(/자동 가이드$/)), 450);
    await H.click(await H.until(() => H.all(/^B[\d·]+/).find((b) => H.txt(b).match(/^B([\d·]+)/)[1].split('·').map(Number).includes(14))), 400); await H.click(H.btn(/호기 그대로$/), 300);
    await H.click(await H.until(() => H.d.querySelector('[data-bayview-baymode-on]')), 700);
    const bot = () => H.d.querySelector('[data-bayview-bottom]') || H.d, cell = (cn) => [...bot().querySelectorAll('button')].find((b) => H.txt(b).includes(cn.slice(-4)) && b.className.includes('relative'));
    await H.click(await H.until(() => cell(B)), 1300); const c0 = cards(H).join('/');
    await H.click(H.btn(/⇅ 앞뒤 맞교환/), 300); await H.click(H.btn(/^맞바꾼다$/), 700); const c1 = cards(H).join('/');
    await H.click(H.btn(/선적확인/), 900);
    ok(`베이모드 — ${c0} → ${c1} → 확인 한 번에 두 대`, c0 === `앞 ${A} 13-02-02/뒤 ${B} 15-02-02` && c1 === `앞 ${B} 13-02-02/뒤 ${A} 15-02-02` && [A, B].every((c) => H.sec().completed[c]) && H.sec().records[A].bay_actual === '15' && H.sec().records[B].bay_actual === '13', [H.errs, H.sec().records[A]]); H.end();
  }

  console.log('[6] 트윈 탭');
  const toTwin = async (H, bay, tier, a, b) => {
    await H.click(await H.until(() => H.btn(/^✋?\s*수동/)), 350);
    { const s = H.btn(/우현 접안/); if (s) { await H.click(s, 300); await H.click(H.btn(/^맞습니다$/), 300); } }
    await H.click(await H.until(() => H.all(/^B[\d·]+/).find((x) => { const m = H.txt(x).match(/^B([\d·]+)/); return m && m[1].split('·').map(Number).includes(bay); })), 350);
    await H.click(H.btn(/호기 그대로$/), 300);
    if (!H.btn(/^트윈$/)) await H.click(H.btn(tier === 'hold' ? /홀드/ : /데크/), 400);
    await H.click(await H.until(() => H.btn(/^트윈$/)), 350);
    await H.type(await H.until(() => H.d.querySelector('[data-twin-box="앞"] input')), a.slice(-4));
    await H.type(H.d.querySelector('[data-twin-box="뒤"] input'), b.slice(-4));
    await H.click(H.d.querySelector('[data-twin-go="next"]'), 400);
  };
  {
    const H = await boot(voy0()); await toTwin(H, 14, 'hold', A, B); const v0 = clone(H.v());
    const seen = () => H.d.body.textContent.replace(/\s+/g, ' ');
    ok('카드 두 장 · 맞교환 단추', !!H.btn(/⇅ 앞뒤 맞교환/) && seen().includes(A) && seen().includes(B), [H.errs, seen().slice(0, 400)]);
    H.w.__swapFail = true; await H.click(H.btn(/⇅ 앞뒤 맞교환/), 300); await H.click(H.btn(/^맞바꾸기$/), 700); H.w.__swapFail = false;
    ok('저장 실패 — 말하고 자료는 그대로', H.alerts.some((m) => /맞바꾸지 못했습니다/.test(m)) && JSON.stringify(H.v()) === JSON.stringify(v0), H.alerts);
    await H.click(H.btn(/⇅ 앞뒤 맞교환/), 300); await H.click(H.btn(/^맞바꾸기$/), 700);
    ok('자동 가이드와 같은 결과 — 두 자리만 바뀐다', [posOf(H.sec(), A), posOf(H.sec(), B)].join() === '15-02-02,13-02-02' && others(H.v(), [A, B]) === others(v0, [A, B]), [posOf(H.sec(), A), posOf(H.sec(), B)]);
    await H.click(H.d.querySelector('[data-twin-go="both"]'), 1000);
    ok('[트윈 한 번에] — 둘 다 바뀐 자리로 완료', [A, B].every((c) => H.sec().completed[c]) && H.sec().records[A].bay_actual === '15' && H.sec().records[B].bay_actual === '13', H.sec().records[A]);
    ok('화면 오류 없음', !H.errs.length, H.errs.slice(0, 3)); H.end();
  }
  {   // 앞 한 대만 확인한 뒤 앞뒤가 바뀐 것을 안 경우
    const H = await boot(voy0()); await toTwin(H, 14, 'hold', A, B);
    await H.click(H.d.querySelector('[data-twin-ex="single"]'), 250); await H.click([...H.d.querySelectorAll('[data-twin-panel="single"] button')][0], 900);
    const one = !!H.sec().completed[A] && !H.sec().completed[B] && H.sec().records[A].bay_actual === '13';
    await H.click(H.btn(/⇅ 앞뒤 맞교환/), 300); await H.click(H.btn(/^맞바꾸기$/), 700);
    const mid = [posOf(H.sec(), A), posOf(H.sec(), B)].join(); await H.click(H.d.querySelector('[data-twin-go="both"]'), 1000);
    ok('한 대 확인 뒤 맞교환 — 실린 컨도 바뀐 자리 · 남은 한 대까지 완료', one && mid === '15-02-02,13-02-02' && H.sec().records[A].bay_actual === '15' && H.sec().records[B].bay_actual === '13' && !!H.sec().completed[B], [one, mid, H.sec().records[A], H.errs]); H.end();
  }
  {   // 베이뷰 «수동 · 트윈» — 한 화면 틀이 아닌 옛 꼴
    const H = await boot(voy0()); await H.click(await H.until(() => H.btn(/^베이뷰 작업/)), 400); await H.click(await H.until(() => H.btn(/수동 · 트윈$/)), 450);
    await H.click(await H.until(() => H.all(/^B[\d·]+/).find((b) => H.txt(b).match(/^B([\d·]+)/)[1].split('·').map(Number).includes(14))), 400); await H.click(H.btn(/호기 그대로$/), 300);
    if (!H.d.querySelector('input[placeholder="끝 4자리 또는 컨번호"]')) await H.click(H.btn(/홀드/), 400);
    await H.type(await H.until(() => H.d.querySelector('input[placeholder="끝 4자리 또는 컨번호"]')), A.slice(-4));
    await H.click(H.btn(/⇅ 앞뒤 맞교환/), 300); await H.click(H.btn(/^맞바꾸기$/), 700); const mid = [posOf(H.sec(), A), posOf(H.sec(), B)].join();
    await H.click(H.btn(/⇅ 앞뒤 맞교환/), 300); await H.click(H.btn(/^맞바꾸기$/), 700); const back = [posOf(H.sec(), A), posOf(H.sec(), B)].join();
    await H.click(H.btn(/⇅ 앞뒤 맞교환/), 300); await H.click(H.btn(/^맞바꾸기$/), 700); await H.click(H.btn(/트윈 한 번에 선적확인/), 1000);
    ok(`베이뷰 수동 트윈 — ${mid} → 다시 ${back} → 바꿔 두 대 완료`, mid === '15-02-02,13-02-02' && back === '13-02-02,15-02-02' && [A, B].every((c) => H.sec().completed[c]) && H.sec().records[A].bay_actual === '15', [mid, back, H.alerts, H.errs, H.d.body.textContent.slice(0, 300)]); H.end();
  }
  console.log(`smoke_twinswap56701 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✗ 실행 오류', e); process.exit(1); });
