// 27.01.004 연막검사 — 앞뒤가 둘 다 밀려난 컨의 트윈(utils.swapTwinBlocked 한 벌). 실자료(DXQD 2649W 선적 2027-01-01 · 7·9번 베이)로 묶이는 쌍 여섯과 안 묶이는 쌍을 판정·트윈 조회·수동 트윈·안내·미르·화면에서 잰다.
//   까닭 — 계획 칸에 다른 컨이 먼저 실려 밀려난 컨은 한 대라도 끼면 트윈으로 묶지 않았다(4.23-01 · OBWH 0468 거짓 완료). 앞뒤가 둘 다 밀려나 짝 칸으로 옮겨진 것까지 막혔다. 한쪽만 밀려난 쌍은 지금도 안 묶는다.
//   실행 — node tools/smoke_swaptwin27004.cjs [repoRoot]   (쓰기는 메모리 DB 에만 한다. 실 Firebase 로 나가는 통로가 없다)
'use strict';
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const HERE = path.join(__dirname, '..');
const FX = JSON.parse(fs.readFileSync(path.join(HERE, 'tools/fixtures/dxqd2649w_swaptwin.json'), 'utf8'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clone = (o) => JSON.parse(JSON.stringify(o));
let n = 0, bad = 0;
const ok = (m, c, d) => { n++; console.log(`  ${c ? '✔' : '✘'} ${m}${c || d === undefined ? '' : ' — ' + String(typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 600)}`); if (!c) bad++; };
const VK = FX.key, ME = '홍길동';
//  묶이는 쌍 — [앞, 뒤, 옮겨진 앞 자리, 뒤 자리]
const DECK = [['SEGU1998042', 'DWSU2404015', '7-01-82', '9-01-82'], ['GWSU5000637', 'DWSU2403071', '7-02-82', '9-02-82'], ['DWSU1003445', 'DWSU1002182', '7-04-82', '9-04-82'], ['DWSU2400318', 'CBLU1114965', '7-06-82', '9-06-82']];
const HOLD = [['TRLU2791187', 'DWSU1002515', '7-05-06', '9-05-06'], ['DWSU2407396', 'TMAU2000356', '7-07-06', '9-07-06']];   // 실은 뒤라 완료 전으로 되돌려 본다
const voy0 = (undoHold) => {
  const v = { info: clone(FX.info), loading: clone(FX.loading) };
  if (undoHold) for (const cn of HOLD.flatMap((p) => p.slice(0, 2))) {
    delete v.loading.completed[cn]; const r = v.loading.records[cn], e = v.loading.ediContainers[cn];
    for (const k of ['bay_actual', 'row_actual', 'tier_actual', 'actual_at', 'actual_by', 'moves']) delete r[k];
    Object.assign(r, { bay: e.bay, row: e.row, tier: e.tier });
  }
  return v;
};
const P = (b, r, t) => `${parseInt(b, 10)}-${String(r).padStart(2, '0')}-${String(t).padStart(2, '0')}`;

const ENTRY = `import React, { act } from 'react'; import { createRoot } from 'react-dom/client';
export * as U from './src/utils.js'; export * as M from './src/mir.js'; export * as T from './src/twin.js'; export * as Q from './src/guidedQueue.js';
export { useTwin } from './src/work/useTwin.js'; export { useManualTwin } from './src/work/useManualTwin.js'; export { useTwinHint } from './src/work/useSingle.js';
export { React, act, createRoot };`;

(async () => {
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'stw27004_'));
  process.on('exit', () => fs.rmSync(TMP, { recursive: true, force: true }));
  const esb = require(path.join(ROOT, 'node_modules/esbuild'));
  const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
  const stub = path.join(HERE, 'tools/stub_fbdb_mem.js');
  const alias = { 'firebase/app': stub, 'firebase/database': stub, 'firebase/storage': stub };
  const loader = { '.js': 'jsx', '.jsx': 'jsx', '.png': 'dataurl', '.json': 'json', '.webp': 'dataurl' };
  const base = { bundle: true, logLevel: 'error', loader, jsx: 'automatic', alias, nodePaths: [path.join(ROOT, 'node_modules')], define: { 'process.env.NODE_ENV': '"development"', 'import.meta.env': '{}' } };

  const dom0 = new JSDOM('<!doctype html><html><body></body></html>', { pretendToBeVisual: true, url: 'http://localhost/' });
  global.window = dom0.window; global.document = dom0.window.document; global.HTMLElement = dom0.window.HTMLElement; global.Node = dom0.window.Node;
  Object.defineProperty(global, 'navigator', { value: dom0.window.navigator, configurable: true });
  global.localStorage = dom0.window.localStorage; global.sessionStorage = dom0.window.sessionStorage; global.IS_REACT_ACT_ENVIRONMENT = true;
  await esb.build({ ...base, stdin: { contents: ENTRY, resolveDir: ROOT, loader: 'js' }, platform: 'node', format: 'cjs', outfile: path.join(TMP, 'm.cjs') });
  const cw = console.warn, cl = console.log, ce = console.error; console.warn = () => {}; console.error = () => {};
  const { U, M, T, Q, useTwin, useManualTwin, useTwinHint, React, act, createRoot } = require(path.join(TMP, 'm.cjs'));

  const poolOf = (v) => M.flattenVoyages({ [VK]: U.applyAutoSwap(U.applyCatosPos(clone(v))) });
  const remOf = (pool) => pool.filter((c) => c._mode === 'loading' && c._ptk && !c._comp);
  const byCn = (pool, cn) => pool.find((c) => c.cn === cn);
  const find = U.guideTwinOf((t, a, u) => T.findTwinCandidate(t, a, u, '', 'DXQD'));
  const mateOf = (pool, cn) => { const t = byCn(pool, cn); const m = t && find(t, remOf(pool), new Set([cn])); return m ? m.cn : null; };

  console.log('[1] 묶이는 쌍 — 앞뒤가 둘 다 밀려나 짝 칸으로 옮겨진 20피트');
  const pool = poolOf(voy0(true));
  const queue = Q.buildGuidedQueue({ containers: remOf(pool), mode: 'loading', evenRowsSeaSide: true, findTwin: find, bayPairs: T.getBayPairs(pool, '', 'DXQD') });
  for (const [a, b, pa, pb] of [...DECK, ...HOLD]) {
    const A = byCn(pool, a), B = byCn(pool, b), la = U.loadingSlotOf(A), lb = U.loadingSlotOf(B);
    const moved = la.kind === 'swap' && lb.kind === 'swap' && P(...la.pos.split('-')) === pa && P(...lb.pos.split('-')) === pb;
    const card = queue.find((k) => k.main.cn === a || k.main.cn === b);
    ok(`${pa} ${a.slice(-4)} · ${pb} ${b.slice(-4)} — 둘 다 옮겨진 자리 · 어느 쪽에서 물어도 서로 짝 · 가이드 카드 한 장`, moved && mateOf(pool, a) === b && mateOf(pool, b) === a && !!card && [card.main.cn, card.twin && card.twin.cn].sort().join() === [a, b].sort().join(), [la.kind, la.pos, lb.kind, lb.pos, mateOf(pool, a), mateOf(pool, b), card && [card.main.cn, card.twin && card.twin.cn]]);
  }

  console.log('[2] 안 묶이는 쌍');
  const [A0, B0] = DECK[0];
  const not = (name, mut, who = B0) => {
    const p = clone(pool), x = byCn(p, who); mut(x, p);
    const m1 = mateOf(p, A0), m2 = mateOf(p, B0);
    ok(name, m1 !== B0 && m2 !== A0, [m1, m2]);
  };
  const asPlan = (x) => { for (const k of ['bay_assign', 'row_assign', 'tier_assign', 'assign_by', '_assign_src', '_assign_from', '_assign_byCn', '_assign_warn', '_bay_planned', '_row_planned', '_tier_planned']) delete x[k]; };
  const move = (x, b, r, t) => Object.assign(x, { bay: b, row: r, tier: t, bay_assign: b, row_assign: r, tier_assign: t });
  not('뒤 한 대만 계획 자리(앞만 밀려남)', asPlan);
  not('앞 한 대만 계획 자리(뒤만 밀려남)', asPlan, A0);
  not('규격이 다름', (x) => { x.iso = '22R1'; });
  not('40피트', (x) => { x.iso = '42G0'; });
  not('양하지가 다름', (x) => { x.pod = 'CNWEI'; });
  not('선적지가 다름', (x) => { x.pol = 'KRINC'; });
  not('풀·엠티가 다름', (x) => { x.fe = 'F'; });
  not('로우가 다름', (x) => move(x, '9', '03', '82'));
  not('단이 다름', (x) => move(x, '9', '01', '84'));
  not('짝 베이가 아님', (x) => move(x, '11', '01', '82'));
  not('swapWarn(규격·풀엠티·항구가 다른 맞교환)', (x) => { x._assign_warn = '규격·풀엠티·항구가 다름'; });
  not('이미 실림', (x) => { x._comp = { at: 1, by: ME }; });
  not('검수원이 정한 자리(밀려난 것이 아님)', (x) => { x.assign_by = ME; delete x._assign_src; });
  ok('양하 — 판정이 끼어들지 않는다(맞교환 자리는 선적만)', typeof U.swapTwinBlocked === 'function' && U.swapTwinBlocked({ ...byCn(pool, A0), _mode: 'discharge' }, { ...byCn(pool, B0), _mode: 'discharge' }) === false && U.swapTwinBlocked({ ...byCn(pool, A0), _mode: 'discharge' }, byCn(pool, B0)) === true);
  {   // 줄·단 순서 짝(orphanTwinMate)으로는 밀려난 컨을 묶지 않는다
    const p = clone(pool); move(byCn(p, B0), '9', '11', '82'); const m = mateOf(p, A0);
    ok('줄·단 순서 짝으로는 밀려난 컨을 묶지 않는다', m === null, m);
  }

  console.log('[3] 트윈 조회(autoMate) · 수동 트윈 · «트윈 가능» 안내 · 미르');
  const live = poolOf(voy0(false)), lf = remOf(live);
  const voy = { ...voy0(false), key: VK };
  const probe = async (hook, props) => {
    const host = document.createElement('div'); let cur = null; const root = createRoot(host);
    const C = () => { cur = hook(props); return null; };
    await act(async () => { root.render(React.createElement(C)); });
    return { get: () => cur, do: async (fn) => { await act(async () => { fn(cur); }); await act(async () => { await sleep(5); }); }, end: () => act(async () => { root.unmount(); }) };
  };
  const one = clone(lf); asPlan(byCn(one, B0));   // 뒤만 계획 자리
  for (const [pl, want, label] of [[lf, true, '둘 다 밀려남'], [one, false, '한쪽만 밀려남']]) {
    const t = await probe(useTwin, { voyage: voy, voyageKey: VK, inspector: ME, allContainers: pl, workFilter: 'loading' });
    const pairs = want ? DECK : [DECK[0]];
    const got = pairs.map(([a, b]) => [t.get().autoMate(byCn(pl, a))?.cn || null, t.get().autoMate(byCn(pl, b))?.cn || null]);
    ok(`트윈 조회 — ${label}: ${want ? '앞뒤가 서로를 짝으로 낸다' : '짝을 내지 않는다'}`, want ? pairs.every(([a, b], i) => got[i][0] === b && got[i][1] === a) : got[0][0] === null && got[0][1] === null, got); await t.end();
    const h = await probe(useManualTwin, { voyage: voy, voyageKey: VK, inspector: ME, allContainers: pl });
    await h.do((v) => v.setQ1(A0.slice(-4)));
    ok(`수동 트윈 — ${label}: ${want ? '뒤 칸이 짝으로 찬다' : '뒤 칸을 비워 둔다'}`, h.get().c1?.cn === A0 && (want ? h.get().c2?.cn === B0 : !h.get().c2), [h.get().c1?.cn, h.get().c2?.cn]); await h.end();
    const s = await probe(useTwinHint, { c: byCn(pl, A0), allContainers: pl, voyage: voy });
    ok(`«트윈 가능» 안내 — ${label}: ${want ? '짝을 알린다' : '말하지 않는다'}`, want ? s.get().h?.mate.cn === B0 : !s.get().h, s.get().h && s.get().h.mate.cn); await s.end();
  }
  {
    const say = (v) => { let a = null; try { a = M.mirSee('9번 베이 데크 선적 순서', { voyage: v, voyageKey: VK, vsl: 'DXQD', info: v.info, mode: 'loading', containers: M.flattenVoyages({ [VK]: v }), bayPairs: T.getBayPairs(M.flattenVoyages({ [VK]: v }), '', 'DXQD') }); } catch (e) { a = 'THROW ' + e.message; } return typeof a === 'string' ? a : JSON.stringify(a); };
    const txt = say(U.applyAutoSwap(clone(voy0(false))));
    ok('미르 «지금 차례» — 앞뒤가 둘 다 밀려난 카드를 트윈으로 말한다', /트윈/.test(txt) && DECK.some(([a, b]) => txt.includes(a) && txt.includes(b)), txt);
  }

  //  ── 화면 ──
  const ent = path.join(TMP, 'ui.jsx');
  fs.writeFileSync(ent, `import React from "react"; import { createRoot } from "react-dom/client"; import VoyagePage from "${ROOT}/src/pages/VoyagePage.jsx"; import { fbSubscribeVoyages } from "${ROOT}/src/firebase.js"; import { KeySlotHost } from "${ROOT}/src/components/KeySlotNotice.jsx";
    function Live() { const [all, setAll] = React.useState(null); React.useEffect(() => fbSubscribeVoyages((v) => setAll(v)), []); if (!all || !all["${VK}"]) return null;
      return <><KeySlotHost voyages={all}/><VoyagePage voyageKey="${VK}" voyage={{ ...all["${VK}"], key: "${VK}" }} inspector="${ME}" inspectors={{}} portMisData={{}} pilotForecast={{}} onGoHome={() => {}} onModeChange={() => {}} initModeOverride="loading"/></>; }
    window.__go = () => createRoot(document.getElementById('root')).render(<Live/>);`);
  //  화면용 DB — 메모리 스텁에 «쓰면 구독이 다시 불린다» 를 얹는다(smoke_twinswap56701 과 같은 꼴)
  const hook = path.join(TMP, 'fb.js');
  fs.writeFileSync(hook, `import * as M from ${JSON.stringify(stub)}; export * from ${JSON.stringify(stub)};
const subs = new Set(); const fire = () => setTimeout(() => { for (const s of [...subs]) M.onValue(s.r, s.cb); }, 0);
export const onValue = (r, cb) => { const s = { r, cb }; if (!String(r.path).startsWith('.info')) subs.add(s); M.onValue(r, cb); return () => subs.delete(s); };
export const set = async (r, v) => { const p = M.set(r, v); fire(); return p; };
export const remove = async (r) => { const p = M.remove(r); fire(); return p; };
export const update = async (r, v) => { const p = M.update(r, v); fire(); return p; };`);
  await esb.build({ ...base, alias: { 'firebase/app': hook, 'firebase/database': hook, 'firebase/storage': hook }, entryPoints: [ent], outfile: path.join(TMP, 'ui.js'), external: ['fs', 'path', 'url'] });
  const src = fs.readFileSync(path.join(TMP, 'ui.js'), 'utf8');
  const posOf = (sec, cn) => { const r = (sec.records || {})[cn] || {}; return r.bay_actual ? P(r.bay_actual, r.row_actual, r.tier_actual) : ''; };
  const boot = async (v, opt = {}) => {
    const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
    const w = dom.window, d = w.document, H = { w, d, errs: [], alerts: [] };
    w.addEventListener('error', (e) => H.errs.push(e.message)); w.addEventListener('unhandledrejection', (e) => H.errs.push(String(e.reason))); w.console.warn = () => {}; w.console.log = () => {}; w.console.error = () => {};
    w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
    w.scrollTo = () => {}; w.scrollBy = () => {}; w.HTMLElement.prototype.scrollIntoView = function () {}; w.global = w; w.fetch = () => Promise.reject(new Error('바깥 요청 막음'));
    w.SpeechSynthesisUtterance = function (t) { this.text = t; }; w.speechSynthesis = { speak() {}, cancel() {}, getVoices() { return []; } }; w.alert = (m) => H.alerts.push(String(m));
    w.localStorage.setItem('gm_equip_no', '1호기'); if (opt.nu) w.localStorage.setItem('t1_scr_work', '1'); w.localStorage.setItem('master_active_inspector_v1', ME);
    w.__memdb = { voyages: { [VK]: clone(v) } };
    try { w.eval(src); w.__go(); } catch (e) { H.errs.push('THROW ' + e.message); }
    await sleep(600);
    H.txt = (b) => b.textContent.replace(/\s+/g, ' ').trim();
    H.click = async (b, ms = 350) => { if (b) { b.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await sleep(ms); } return !!b; };
    H.all = (re) => [...d.querySelectorAll('button')].filter((b) => re.test(H.txt(b)) && !b.disabled);
    H.btn = (re) => H.all(re)[0];
    H.until = async (fn, ms = 6000) => { const e = Date.now() + ms; let x = fn(); while (!x && Date.now() < e) { await sleep(80); x = fn(); } return x; };
    H.type = async (inp, t) => { if (!inp) return; Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(inp, t); inp.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(450); };
    H.sec = () => w.__memdb.voyages[VK].loading;
    H.end = () => { try { w.close(); } catch (e) { /* 끝 */ } };
    await H.click(await H.until(() => [...d.querySelectorAll('button[role="tab"]')].find((b) => /작업 시작/.test(b.textContent))), 400);
    return H;
  };
  const cards = (H) => [...H.d.querySelectorAll('[data-gw-card]')].map((c) => [c.getAttribute('data-gw-card'), c.getAttribute('data-gw-cn'), c.getAttribute('data-gw-pos')]);
  const bay9 = async (H) => H.click(await H.until(() => H.all(/^B[\d·]+/).find((b) => { const m = H.txt(b).match(/^B([\d·]+)/); return m && m[1].split('·').map(Number).includes(9); })), 400);
  const doneTwin = (H, [a, b, pa, pb]) => { const s = H.sec(); return !!s.completed[a] && !!s.completed[b] && posOf(s, a) === pa && posOf(s, b) === pb; };

  console.log('[4] 자동 가이드 화면 — 남은 데크 82단을 차례로 확인한다');
  {
    const H = await boot(voy0(false));
    await H.click(await H.until(() => H.btn(/^🤖\s*자동 가이드$/)), 450);
    await bay9(H); await H.click(H.btn(/호기 그대로$/), 350);
    for (let i = 0; i < 4 && !cards(H).length; i++) await H.click(H.btn(/클로즈 보고$/) || H.btn(/해치커버 클로즈/) || H.btn(/데크/), 900);   // 홀드가 끝난 베이 — 커버를 닫고 데크로
    await H.until(() => cards(H).length > 0);
    const left = [...DECK], seen = []; let twins = 0;
    for (let i = 0; i < 12 && left.length; i++) {
      const c = cards(H); if (!c.length) break;
      const hit = left.findIndex(([a, b]) => c.some((x) => x[1] === a || x[1] === b));
      const before = Object.keys(H.sec().completed).length;
      const label = c.map((x) => `${x[0]} ${x[1]} ${x[2]}`).join(' / '); seen.push(label);
      await sleep(900);   // 확인 뒤 0.8초 잠금(utils.confirmTapLocked)
      await H.click(H.btn(/선적확인/), 300); await H.until(() => Object.keys(H.sec().completed).length > before, 8000); await sleep(900);
      if (hit >= 0) { const p = left.splice(hit, 1)[0]; const good = c.length === 2 && doneTwin(H, p) && Object.keys(H.sec().completed).length === before + 2; if (good) twins++; ok(`카드 ${label} → 확인 한 번에 두 대 · 옮겨진 자리로 적힘`, good, [posOf(H.sec(), p[0]), posOf(H.sec(), p[1]), Object.keys(H.sec().completed).length - before]); }
      if (Object.keys(H.sec().completed).length === before) break;
    }
    ok('남은 82단 네 쌍이 모두 트윈 카드로 나왔다', twins === DECK.length, [left.map((p) => p[0]), seen]);
    ok('화면 오류 없음', !H.errs.length, H.errs.slice(0, 3)); H.end();
  }

  console.log('[5] 트윈 조회 화면');
  const toTwin = async (H, tier, a) => {
    await H.click(await H.until(() => H.btn(/^✋?\s*수동/)), 450);
    await bay9(H); await H.click(H.btn(/호기 그대로$/), 350);
    if (!H.btn(/^트윈$/)) await H.click(H.btn(tier === 'hold' ? /홀드/ : /데크/), 500);
    await H.click(await H.until(() => H.btn(/^트윈$/)), 400);
    await H.type(await H.until(() => H.d.querySelector('[data-twin-box="앞"] input')), a.slice(-4));
  };
  for (const [tier, p, undo] of [['deck', DECK[0], false], ['hold', HOLD[0], true]]) {
    const H = await boot(voy0(undo)); const [a, b] = p; await toTwin(H, tier, a);
    const cand = await H.until(() => H.d.querySelector('[data-twin-mate]'), 3000);
    ok(`${p[2]} 앞 ${a.slice(-4)} — 짝 후보 ${b.slice(-4)} 가 뜨고 «앱이 정하지 않습니다» 는 없다`, cand?.getAttribute('data-twin-mate') === b && !/뒤 컨을 앱이 정하지 않습니다/.test(H.d.body.textContent), [cand && cand.getAttribute('data-twin-mate'), H.errs, H.d.body.textContent.slice(0, 300)]);
    await H.click(cand, 500); await H.click(H.d.querySelector('[data-twin-go="next"]'), 500);
    await H.click(H.d.querySelector('[data-twin-go="both"]'), 1100);
    ok('[트윈 한 번에] — 두 대 완료 · 옮겨진 자리로 적힘', doneTwin(H, p), [posOf(H.sec(), a), posOf(H.sec(), b), !!H.sec().completed[a], !!H.sec().completed[b], H.alerts]);
    ok('화면 오류 없음', !H.errs.length, H.errs.slice(0, 3)); H.end();
  }

  console.log('[6] 베이뷰(베이모드) — 자동 가이드와 «수동 · 트윈»');
  const openBay = async (H, re) => {
    await H.click(await H.until(() => H.btn(/^베이뷰 작업/)), 500); await H.click(await H.until(() => H.btn(re)), 550);
    await H.click(await H.until(() => H.all(/^B[\d·]+/).find((b) => H.txt(b).match(/^B([\d·]+)/)[1].split('·').map(Number).includes(9))), 500); await H.click(H.btn(/호기 그대로$/), 350);
  };
  {
    const H = await boot(voy0(false)); await openBay(H, /자동 가이드$/);
    for (let i = 0; i < 4 && !H.d.querySelector('[data-bayview-baymode-on]') && !cards(H).length; i++) await H.click(H.btn(/클로즈 보고$/) || H.btn(/해치커버 클로즈/) || H.btn(/데크/), 900);
    await H.click(await H.until(() => H.d.querySelector('[data-bayview-baymode-on]')), 900);
    for (let i = 0; i < 4 && !cards(H).length; i++) await H.click(H.btn(/클로즈 보고$/) || H.btn(/해치커버 클로즈/) || H.btn(/데크/), 900);
    const [a, b] = DECK[0];
    const cell = () => [...(H.d.querySelector('[data-bayview-bottom]') || H.d).querySelectorAll('button')].find((x) => H.txt(x).includes(a.slice(-4)) && x.className.includes('relative'));
    await H.click(await H.until(cell), 1300);
    const c = cards(H); await sleep(900); const before = Object.keys(H.sec().completed).length;
    await H.click(H.btn(/선적확인/), 300); await H.until(() => Object.keys(H.sec().completed).length > before, 8000); await sleep(500);
    ok(`베이모드 — 베이 그림에서 ${a.slice(-4)} 를 누르면 트윈 카드 · 확인 한 번에 두 대`, c.length === 2 && c.some((x) => x[1] === b) && doneTwin(H, DECK[0]), [c, posOf(H.sec(), a), posOf(H.sec(), b), H.errs]); H.end();
  }
  {
    const H = await boot(voy0(false)); await openBay(H, /수동 · 트윈$/);
    const inp = () => H.d.querySelector('input[placeholder="끝 4자리 또는 컨번호"]');
    for (let i = 0; i < 4 && !inp(); i++) await H.click(H.btn(/데크/), 700);
    const [a, b] = DECK[1]; await H.type(await H.until(inp), a.slice(-4)); await H.until(() => H.btn(/트윈 한 번에 선적확인/), 4000);
    const txt = H.d.body.textContent;
    await H.click(H.btn(/트윈 한 번에 선적확인/), 300); await H.until(() => H.sec().completed[b], 8000); await sleep(500);
    ok(`베이뷰 수동 트윈 — 앞 ${a.slice(-4)} 만 넣으면 뒤 ${b.slice(-4)} 가 차고 확인 한 번에 두 대`, txt.includes(b) && !/뒤 컨을 앱이 정하지 않습니다/.test(txt) && doneTwin(H, DECK[1]), [posOf(H.sec(), a), posOf(H.sec(), b), H.alerts, H.errs, txt.slice(0, 200)]); H.end();
  }

  console.log('[7] 새 화면(설정 «검수원 작업»)');
  {
    const H = await boot(voy0(false), { nu: true }); const [a, b] = DECK[2];
    await H.click(await H.until(() => H.btn(/^✋?\s*수동/)), 450); await bay9(H); await H.click(H.btn(/호기 그대로$/), 350);
    const inp = () => H.d.querySelector('[data-twin-box="앞"] input') || [...H.d.querySelectorAll('input')].find((x) => /앞 컨테이너|끝 4자리/.test(x.placeholder));
    for (let i = 0; i < 4 && !H.btn(/^트윈$/) && !inp(); i++) await H.click(H.btn(/데크/), 600);
    await H.click(await H.until(() => H.btn(/^트윈$/)), 400); await H.type(await H.until(inp), a.slice(-4));
    await H.until(() => H.btn(/트윈 한 번에/), 4000); const txt = H.d.body.textContent;
    await H.click(H.btn(/트윈 한 번에/), 300); await H.until(() => H.sec().completed[b], 8000); await sleep(500);
    ok(`새 화면 수동 트윈 — 앞 ${a.slice(-4)} 만 넣으면 뒤 ${b.slice(-4)} 가 차고 확인 한 번에 두 대`, txt.includes(b) && !/뒤 컨을 앱이 정하지 않습니다/.test(txt) && doneTwin(H, DECK[2]), [posOf(H.sec(), a), posOf(H.sec(), b), H.alerts, H.errs, txt.slice(0, 300)]); H.end();
  }

  console.warn = cw; console.log = cl; console.error = ce;
  console.log(`smoke_swaptwin27004 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { process.stdout.write('✗ 실행 오류 ' + (e.stack || e) + '\n'); process.exit(1); });
