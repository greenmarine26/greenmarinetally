// 5.70-02 연막검사 — 검수원 작업 화면 수리 7건(닫기 뒤 데크 · 선적 홀드 끝 · 두 번 누름 · 호기 물음 한 번 · 중단 뒤 재개 띠 · 양하 취소 글 · 베이모드 첫 테두리)
//   실제 화면(VoyagePage)을 jsdom 에 띄워 단추를 누른다. DB 는 메모리 스텁이라 실 Firebase 로 나가는 통로가 없다. 실행 — node tools/smoke_workfix57002.cjs [repoRoot]
'use strict';
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const HERE = path.join(__dirname, '..');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clone = (o) => JSON.parse(JSON.stringify(o));
let n = 0, bad = 0;
const ok = (m, c, d) => { n++; console.log(`  ${c ? '✔' : '✘'} ${m}${c || d === undefined ? '' : ' — ' + String(typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 600)}`); if (!c) bad++; };
const KX = JSON.parse(fs.readFileSync(path.join(HERE, 'tools/fixtures/obwh2823e_keyslot.json'), 'utf8'));
const ME = '홍길동', KEY = 'TSTA_1001E';

//  ── 만든 표본 — 2번 베이(40피트) 한 장. hold = 홀드 대수, deck = 데크 대수 ──
const CN = (p, i) => `${p}${String(1000000 + i)}`;
function voy({ mode = 'loading', hold = 2, deck = 2, vsl = 'TSTA', done = [], held = [], reports = {}, extra = null } = {}) {
  const E = {};
  const add = (cn, row, tier) => { E[cn] = { cn, bay: '02', row, tier, iso: '45G1', fe: 'F', wt: 12000, op: 'SKR', pod: mode === 'loading' ? 'CNTAO' : 'KRPTK', pol: mode === 'loading' ? 'KRPTK' : 'CNTAO', sl: `AB${cn.slice(-6)}` }; };
  const H = [], D = [];
  for (let i = 0; i < hold; i++) { const cn = CN('HLDU', i + 1); H.push(cn); add(cn, `0${i + 1}`, '02'); }
  for (let i = 0; i < deck; i++) { const cn = CN('DCKU', i + 1); D.push(cn); add(cn, `0${i + 1}`, '82'); }
  const completed = {};
  for (const d of done) completed[d.cn || d] = { at: Date.now() - 5 * 60000, by: ME, equip: '1호기', ...(d.cn ? d : {}) };
  const v = { info: { vsl, voy_d: '1001E', voy_l: '1001W', voy: '1001E', berth: 'PCTC 1', berthSide: 'starboard', planDate: new Date().toISOString().slice(0, 10) }, discharge: {}, loading: {}, reports };
  v[mode] = { ediContainers: E, records: {}, completed };
  if (held.length) v[mode].held = Object.fromEntries(held.map((cn) => [cn, { cn, mode, reason: '콘 잠김', by: ME, equip: '1호기', at: Date.now() - 60000 }]));
  if (extra) extra(v);
  return { v, H, D };
}
const rep = (min, o) => { const ts = Date.now() - min * 60000; return { [ts]: { ts, by: ME, ...o } }; };

const HOOK = (S) => `import * as M from ${JSON.stringify(S)}; export * from ${JSON.stringify(S)};
const subs = new Set(); const fire = () => setTimeout(() => { for (const s of [...subs]) M.onValue(s.r, s.cb); }, 0);
export const onValue = (r, cb) => { const s = { r, cb }; if (!String(r.path).startsWith('.info')) subs.add(s); M.onValue(r, cb); return () => subs.delete(s); };
export const set = async (r, v) => { const p = M.set(r, v); fire(); return p; };
export const remove = async (r) => { const p = M.remove(r); fire(); return p; };
export const update = async (r, v) => { const p = M.update(r, v); fire(); return p; };`;

(async () => {
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'wf571_'));
  process.on('exit', () => fs.rmSync(TMP, { recursive: true, force: true }));
  const esb = require(path.join(ROOT, 'node_modules/esbuild'));
  const hook = path.join(TMP, 'fb.js'); fs.writeFileSync(hook, HOOK(path.join(ROOT, 'tools/stub_fbdb_mem.js')));
  const alias = { 'firebase/app': hook, 'firebase/database': hook, 'firebase/storage': hook };
  const loader = { '.js': 'jsx', '.jsx': 'jsx', '.png': 'dataurl', '.json': 'json', '.webp': 'dataurl' };
  const store = {};
  const LS = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  global.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent: () => true, localStorage: LS, sessionStorage: LS, location: { hash: '' } };
  global.localStorage = LS; global.sessionStorage = LS; global.CustomEvent = class { constructor(t, o) { this.type = t; this.detail = o && o.detail; } };
  global.document = { addEventListener() {}, createElement: () => ({ style: {} }), documentElement: { style: {} } };
  await esb.build({ stdin: { contents: 'export * as U from "./src/utils.js"; export * as M from "./src/mir.js"; export * as C from "./src/craneAsk.js";', resolveDir: ROOT, loader: 'js' },
    bundle: true, platform: 'node', format: 'cjs', outfile: path.join(TMP, 'm.cjs'), logLevel: 'error', loader, jsx: 'automatic', define: { 'import.meta.env': '{}' }, alias });
  const { U, M, C } = require(path.join(TMP, 'm.cjs'));
  const cw = console.warn; console.warn = () => {};

  console.log('[판정] 중단 — 재개 보고가 올 때까지');
  {
    const me = { inspector: ME, equip: '1호기' };
    const pause = (min, o = {}) => rep(min, { type: 'work_status', action: 'discharge_pause', mode: 'discharge', equip: '1호기', reason: '장비 고장', ...o });
    const comp = { discharge: { completed: { X: { at: Date.now() - 60000, by: ME, equip: '1호기' } } } };
    const P = (reports, own = me, o = { untilResume: true }) => M.workPauseOf({ ...comp, reports }, Date.now(), own, o);
    ok('중단 뒤 내가 확인했어도 재개 보고가 없으면 남는다', !!P(pause(30)) && P(pause(30)).reason === '장비 고장', P(pause(30)));
    ok('값을 안 준 호출부의 답은 그대로(확인하면 재개)', M.workPauseOf({ ...comp, reports: pause(30) }, Date.now(), me) === null && M.workPauseOf({ ...comp, reports: pause(30) }) === null);
    ok('재개 보고가 뒤에 오면 없다', P({ ...pause(30), ...rep(10, { type: 'work_status', action: 'discharge_resume', mode: 'discharge', equip: '1호기' }) }) === null);
    ok('카톡 이관 꼴 «resume» 도 끝낸다', P({ ...pause(30), ...rep(10, { type: 'work_status', action: 'resume', equip: '1호기' }) }) === null);
    ok('선적 시작(작업 바꿈) 보고도 끝낸다', P({ ...pause(30), ...rep(10, { type: 'work_status', action: 'loading_start', mode: 'loading', equip: '1호기' }) }) === null);
    ok('양하 완료 보고가 뒤에 오면 없다', P({ ...pause(30), ...rep(10, { type: 'work_status', action: 'discharge_done', mode: 'discharge', equip: '1호기' }) }) === null);
    ok('남의 호기·남의 보고 중단은 안 뜬다', P(pause(30, { equip: '2호기', by: '김철수' })) === null, P(pause(30, { equip: '2호기', by: '김철수' })));
    ok('내가 보낸 다른 호기 중단은 뜬다', !!P(pause(30, { equip: '2호기' })));
    ok('남의 재개는 내 중단을 끝내지 않는다', !!P({ ...pause(30), ...rep(10, { type: 'work_status', action: 'discharge_resume', mode: 'discharge', equip: '2호기', by: '김철수' }) }));
    const ext = rep(30, { type: 'external_pause', reason: '강풍', by: '김철수' });
    ok('배 전체 중단(external_pause)은 남이 보냈어도 뜬다', !!P(ext));
    ok('배 전체 중단 — 아무 호기나 재개 보고를 하면 없다', P({ ...ext, ...rep(10, { type: 'work_status', action: 'discharge_resume', mode: 'discharge', equip: '2호기', by: '김철수' }) }) === null);
    ok('12시간 넘은 중단은 안 본다', P(pause(13 * 60)) === null);
    //  호기 이동 — 보고 모양은 작업 보고 «호기 이동» 단추와 한 벌(craneMove.craneMoveReportOf)
    const mv = (min, kind, equip, to = '', x = {}) => rep(min, { type: 'crane_move', kind, equip, to, reason: kind, via: 'button', ...x });
    const after = { ...me, equip: '2호기' };
    ok('1→2호기 이동 보고 뒤에는 1호기 재개를 묻지 않는다', P({ ...pause(30), ...mv(20, 'move', '1호기', '2호기') }, after) === null);
    ok('호기 철수 보고 뒤에도 없다', P({ ...pause(30), ...mv(20, 'withdraw', '1호기') }) === null);
    ok('장비교체(철수 + 사유) 뒤에도 없다', P({ ...pause(30), ...mv(20, 'withdraw', '1호기', '', { reason: '장비교체' }) }) === null);
    ok('배 전체에서 봐도(own 없음) 떠난 호기 중단은 없다', P({ ...pause(30), ...mv(20, 'withdraw', '1호기') }, null) === null);
    ok('다른 호기의 이동은 상관없다', !!P({ ...pause(30), ...mv(20, 'move', '3호기', '4호기') }) && !!P({ ...pause(30), ...mv(20, 'withdraw', '2호기') }));
    ok('떠났다가 같은 호기로 복귀하면 없다', P({ ...pause(30), ...mv(20, 'withdraw', '1호기'), ...mv(10, 'return', '1호기') }) === null);
    ok('중단 앞의 이동은 띠를 내리지 않는다', !!P({ ...mv(40, 'withdraw', '1호기'), ...pause(30) }));
    const w = mv(20, 'withdraw', '1호기'), wk = Object.keys(w)[0];
    ok('철수를 취소하면 띠가 돌아온다', !!P({ ...pause(30), ...w, ...mv(10, 'return', '1호기', '', { cancelOf: wk }) }));
    ok('배 전체 중단은 호기 이동으로 안 풀린다', !!P({ ...rep(30, { type: 'external_pause', reason: '강풍', by: ME }), ...mv(20, 'move', '1호기', '2호기') }, after));
    ok('값을 안 준 호출부는 이동 보고와 상관없이 종전 그대로', !!M.workPauseOf({ reports: { ...pause(30), ...mv(20, 'withdraw', '1호기') } }, Date.now(), me));
  }

  console.log('[판정] 호기 «그대로» 를 장에 적는다');
  {
    const asked = [];
    const now = Date.now();
    const v = { discharge: { termWork: { T: { at: now - 60000, pos: '030102', equip: '2호기' } }, completed: {}, records: {}, ediContainers: { A: { cn: 'A', bay: '03', row: '01', tier: '02' }, B: { cn: 'B', bay: '01', row: '01', tier: '02' } } } };
    C.registerCraneAsk({ getVoyage: () => v, ask: (q) => { asked.push(q); return Promise.resolve(false); } });
    ok('적는 함수가 있다', typeof C.keepCraneFor === 'function');
    if (C.keepCraneFor) {
      C.keepCraneFor('K1', '1호기', ['02', 1, '3']);
      await C.askCraneBeforeComplete('K1', 'discharge', '1호기', 'A', now); await C.askCraneBeforeComplete('K1', 'discharge', '1호기', 'B', now);
      ok('적은 베이(가운데·앞뒤 홀수)는 안 묻는다', !asked.length, asked);
      await C.askCraneBeforeComplete('K2', 'discharge', '1호기', 'A', now);
      ok('다른 배는 묻는다', asked.length === 1, asked);
      await C.askCraneBeforeComplete('K1', 'discharge', '3호기', 'A', now);
      ok('호기를 바꾸면 묻는다', asked.length === 2, asked);
    }
  }

  console.log('[판정] 두 번 누름 · 취소 글');
  ok('잠금 판정이 있다', typeof U.confirmTapLocked === 'function');
  if (U.confirmTapLocked) {
    ok('저장 중에는 잠긴다', U.confirmTapLocked(true, 0, 10000));
    ok('확인 뒤 0.3초는 잠기고 0.8초부터 풀린다', U.confirmTapLocked(false, 10000, 10300) && !U.confirmTapLocked(false, 10000, 10800));
    ok('확인이 안 찍혔으면 안 막는다', !U.confirmTapLocked(false, 0, 10000));
  }
  ok('취소 글 한 벌이 있다', typeof U.doneCancelAskOf === 'function');
  if (U.doneCancelAskOf) {
    const d = U.doneCancelAskOf('discharge', 'ABCU1234567'), l = U.doneCancelAskOf('loading', 'ABCU1234567');
    ok('양하 글', /컨을 배에서 내렸나요\?/.test(d.description) && /고른 답에 따라 마감 숫자가 달라집니다/.test(d.description) && /ABCU1234567/.test(d.description) && d.options.map((o) => `${o.key}:${o.label}`).join('|') === 'notLoaded:안 내렸다 (완료 취소)|wrongSlot:내렸다 — 자리만 비우기' && /완료는 그대로 둡니다/.test(d.options[1].desc) && d.cancelLabel === '닫기', d);
    ok('선적 글은 그대로', /왜 취소합니까\? 실물이 배에 실렸는지에 따라 마감 숫자가 달라집니다\./.test(l.description) && l.options.map((o) => o.label).join('|') === '잘못 눌렀다 (실물 안 실림)|실렸는데 자리가 틀렸다' && l.options[0].desc === '선적확인을 지우고 계획 자리로 되돌립니다.' && !l.cancelLabel, l);
  }
  for (const f of ['ContainerDetailModal', 'BigResultCard', 'ContainerList']) {
    const s = fs.readFileSync(path.join(ROOT, `src/components/${f}.jsx`), 'utf8');
    ok(`${f} 가 한 벌을 쓴다`, /askChoice\(doneCancelAskOf\(/.test(s) && !/실물 안 실림/.test(s));
  }
  console.warn = cw;

  //  ── 화면 ──
  const ent = path.join(TMP, 'ui.jsx');
  fs.writeFileSync(ent, `import React from "react"; import { createRoot } from "react-dom/client"; import VoyagePage from "${ROOT}/src/pages/VoyagePage.jsx"; import * as F from "${ROOT}/src/firebase.js"; const { fbSubscribeVoyages } = F; window.__F = F;
    function Live({ k, mode }) { const [all, setAll] = React.useState(null); React.useEffect(() => fbSubscribeVoyages((v) => setAll(v)), []); if (!all || !all[k]) return null;
      return <VoyagePage voyageKey={k} voyage={{ ...all[k], key: k }} inspector="${ME}" inspectors={{}} portMisData={{}} pilotForecast={{}} onGoHome={() => {}} onModeChange={() => {}} initModeOverride={mode}/>; }
    window.__go = (k, mode) => createRoot(document.getElementById('root')).render(<Live k={k} mode={mode}/>);`);
  await esb.build({ entryPoints: [ent], bundle: true, outfile: path.join(TMP, 'ui.js'), logLevel: 'error', loader, jsx: 'automatic', external: ['fs', 'path', 'url'], alias, nodePaths: [path.join(ROOT, 'node_modules')], define: { 'process.env.NODE_ENV': '"development"', 'import.meta.env': '{}' } });
  const src = fs.readFileSync(path.join(TMP, 'ui.js'), 'utf8');
  const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
  const boot = async (v, { k = KEY, mode = 'loading', dict = null, tab = true } = {}) => {
    const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
    const w = dom.window, d = w.document, H = { w, d, errs: [] };
    w.addEventListener('error', (e) => H.errs.push(e.message)); w.addEventListener('unhandledrejection', (e) => H.errs.push(String(e.reason))); w.console.warn = () => {}; w.console.log = () => {}; w.console.error = () => {};
    w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
    w.scrollTo = () => {}; w.scrollBy = () => {}; w.HTMLElement.prototype.scrollIntoView = function () {}; w.global = w;
    w.SpeechSynthesisUtterance = function (t) { this.text = t; }; w.speechSynthesis = { speak() {}, cancel() {}, getVoices() { return []; } }; w.alert = () => {}; w.open = () => null;
    try { Object.defineProperty(w.navigator, 'clipboard', { value: { writeText: async () => {} }, configurable: true }); Object.defineProperty(w.navigator, 'share', { value: async () => {}, configurable: true }); } catch (e) { /* 공유 없음 */ }
    w.localStorage.setItem('gm_equip_no', '1호기'); w.localStorage.setItem('master_active_inspector_v1', ME);
    w.__memdb = { voyages: { [k]: clone(v) }, ...(dict ? { ship_bay_dict_v3: clone(dict) } : {}) }; if (dict) w.__fbShipBayDict = clone(dict);
    try { w.eval(src); w.__go(k, mode); } catch (e) { H.errs.push('THROW ' + e.message); }
    await sleep(500);
    H.txt = (b) => b.textContent.replace(/\s+/g, ' ').trim();
    H.body = () => H.txt(d.body);
    H.click = async (b, ms = 250) => { if (b) { b.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await sleep(ms); } return !!b; };
    H.all = (re) => [...d.querySelectorAll('button')].filter((b) => re.test(H.txt(b)) && !b.disabled);
    H.btn = (re) => H.all(re)[0];
    H.q = (s) => d.querySelector(s);
    H.until = async (fn, ms = 4000) => { const e = Date.now() + ms; let x = fn(); while (!x && Date.now() < e) { await sleep(50); x = fn(); } return x; };
    H.done = () => Object.keys((w.__memdb.voyages[k][mode] || {}).completed || {}).length;
    H.reports = () => Object.values(w.__memdb.voyages[k].reports || {});
    H.end = () => { try { w.close(); } catch (e) { /* 끝 */ } };
    if (tab) await H.click(await H.until(() => [...d.querySelectorAll('button[role="tab"]')].find((b) => /작업 시작/.test(b.textContent))), 300);
    return H;
  };
  const cards = (H) => [...H.d.querySelectorAll('[data-gw-card]')].map((c) => c.getAttribute('data-gw-cn'));
  const head = (H) => (H.q('[data-wf-bar]') ? H.txt(H.q('[data-wf-bar]')) : H.body());
  const openGroup = async (H, gang = /호기 그대로$/) => {
    await H.click(await H.until(() => H.btn(/^🤖\s*자동 가이드$/)), 350);
    { const s = H.btn(/우현 접안/); if (s && !/작업할 베이를 선택하세요/.test(H.body())) { await H.click(s); await H.click(H.btn(/^맞습니다$/)); } }
    await H.click(await H.until(() => H.btn(/^B0?2\b|^B2\b/)), 300);
    if (gang) await H.click(H.btn(gang), 250);
  };
  const toHold = async (H) => { if (!cards(H).length) await H.click(H.btn(/홀드/), 350); await H.until(() => cards(H).length > 0); };
  const confirmBtn = (H) => H.btn(/^(트윈 한 번에 )?(양하|선적)확인/);
  const confirmOne = async (H, ms = 1100) => { await H.click(confirmBtn(H), ms); };   // 0.8초 잠금이 풀린 뒤에 다음 누름
  const sealInput = (H) => H.q('input[placeholder="실번호 입력"]');
  const countYes = async (H) => { const m = await H.until(() => H.q('[data-hatch-confirm]'), 1500); if (!m) return false; if (m.querySelector('[data-hatch-ok]').disabled) await H.click(m.querySelector('[data-hatch-count="1"]'), 100); const b = m.querySelector('[data-hatch-ok]'); if (b.disabled) return false; await H.click(b, 700); return true; };
  const countNo = async (H) => { const m = await H.until(() => H.q('[data-hatch-confirm]'), 1500); if (!m) return false; const b = [...m.querySelectorAll('button')].find((x) => /취소/.test(x.textContent)); await H.click(b, 500); return !!b; };

  console.log('[1] 선적 해치 닫기 뒤 데크로');
  {
    const { v, H: holds, D } = voy({ hold: 1, deck: 2 });
    const H = await boot(v); await openGroup(H); await toHold(H);
    ok('홀드 카드', cards(H)[0] === holds[0], [cards(H), H.errs, H.body().slice(0, 200)]);
    await confirmOne(H);
    const close = () => H.q('[data-hold-close-l]') && [...H.q('[data-hold-close-l]').querySelectorAll('button')].find((b) => /클로즈/.test(b.textContent));
    ok('홀드 끝 — 닫기 물음이 뜬다(빈 카드 자리)', !!close(), H.body().slice(0, 300));
    await H.click(close(), 300); await countNo(H);
    ok('장수 확인에서 취소 — 그대로(홀드 · 물음 남음 · 보고 0)', !!close() && !cards(H).length && !H.reports().length, [cards(H), H.reports()]);
    await H.click(close(), 300); const y = await countYes(H);
    await H.until(() => cards(H).length, 1500);
    ok('닫음 보고 뒤 바로 데크 카드', y && H.reports().some((r) => r.action === 'close') && D.includes(cards(H)[0]), [y, cards(H), H.body().slice(0, 300), H.errs]);
    H.end();
  }
  {
    //  다른 베이에 일이 남아 있어야 마감 화면이 아니라 닫기 물음이 뜬다
    const { v } = voy({ hold: 1, deck: 0, extra: (x) => { x.loading.ediContainers.OTHU1000001 = { cn: 'OTHU1000001', bay: '10', row: '01', tier: '82', iso: '45G1', fe: 'F', wt: 12000, op: 'SKR', pod: 'CNTAO', pol: 'KRPTK', sl: 'AB000001' }; } });
    const H = await boot(v); await openGroup(H); await toHold(H); await confirmOne(H);
    const b = H.q('[data-hold-close-l]') && [...H.q('[data-hold-close-l]').querySelectorAll('button')].find((x) => /클로즈/.test(x.textContent));
    await H.click(b, 300); const y = await countYes(H);
    ok('데크 0 — 닫아도 데크로 가지 않는다(종전 그대로)', y && !cards(H).length && !/데크 — 남은/.test(H.body()), [y, H.body().slice(0, 300)]);
    H.end();
  }
  {
    const base = voy({ hold: 1, deck: 2 });
    const { v, D } = voy({ hold: 1, deck: 2, done: [base.H[0]] });
    const H = await boot(v); await openGroup(H); await H.until(() => H.btn(/해치커버 클로즈/) || cards(H).length);
    const b = H.btn(/해치커버 클로즈 → 데크 계속/);
    ok('카드가 있는 자리의 닫기 물음', !!b, H.body().slice(0, 300));
    await H.click(b, 300); await countYes(H); await H.until(() => cards(H).length, 1500);
    ok('그 자리도 닫은 뒤 데크 카드', D.includes(cards(H)[0]), [cards(H), H.body().slice(0, 300)]);
    H.end();
  }

  console.log('[2] 선적 홀드 끝 — 물음 없이 데크로');
  const endHold = async (opt) => { const s = voy(opt); const H = await boot(s.v); await openGroup(H); await toHold(H); await confirmOne(H); await sleep(200); return { ...s, H, holds: s.H }; };
  {
    const { H, D } = await endHold({ hold: 1, deck: 2, vsl: 'OBWH' });
    ok('해치 보고 안 하는 배 — 데크 첫 카드', D.includes(cards(H)[0]) && !H.q('[data-hold-close-l]'), [cards(H), H.body().slice(0, 300), H.errs]);
    H.end();
  }
  {
    const base = voy({ hold: 2, deck: 2, vsl: 'OBWH' });
    const s = voy({ hold: 2, deck: 2, vsl: 'OBWH', held: [base.H[1]] });
    const H = await boot(s.v); await openGroup(H); await toHold(H); await confirmOne(H); await sleep(200);
    ok('보류 컨만 남은 홀드는 끝이 아니다 — 홀드에 그대로', !cards(H).length && /홀드에서 지금 할 컨이 없습니다/.test(H.body()) && /보류 1대/.test(H.body()), [cards(H), H.body().slice(0, 400)]);
    H.end();
  }
  {
    const { H } = await endHold({ hold: 1, deck: 2 });
    ok('닫기 물음이 떠 있으면 안 넘어간다', !!H.q('[data-hold-close-l]') && !cards(H).length, [cards(H), H.body().slice(0, 300)]);
    H.end();
  }
  {   //  이미 닫은 장 — 홀드 선적을 시작한 뒤에 닫음 보고가 들어와 있다
    const s = voy({ hold: 2, deck: 2 });
    s.v.loading.completed[s.H[0]] = { at: Date.now() - 20 * 60000, by: ME, equip: '1호기' };
    s.v.reports = rep(10, { type: 'hatch', action: 'close', mode: 'loading', bays: ['02'], equip: '1호기' });
    const H = await boot(s.v); await openGroup(H); await toHold(H); await confirmOne(H); await sleep(200);
    ok('이미 닫은 장 — 데크로', s.D.includes(cards(H)[0]), [cards(H), H.body().slice(0, 300), H.errs]);
    H.end();
  }
  {
    const { H } = await endHold({ hold: 1, deck: 2, vsl: 'OBWH', reports: rep(30, { type: 'work_status', action: 'loading_pause', mode: 'loading', equip: '1호기', reason: '장비 고장' }) });
    //  확인하면 ownPause 는 풀린다(완료가 중단 뒤) — 그때는 다시 일하는 것이라 넘어간다. 확인 전에 중단 중이던 것으로는 막지 않는다
    ok('중단 뒤 확인(일을 다시 함) — 데크로', cards(H).length > 0, H.body().slice(0, 300));
    H.end();
  }

  console.log('[3] 확인 직후 실번호 단추');
  {
    const { v, H: holds } = voy({ hold: 3, deck: 0, vsl: 'OBWH' });
    const H = await boot(v); await openGroup(H); await toHold(H);
    await H.click(confirmBtn(H), 300);
    await H.click(H.q('[data-gw-seal]'), 100);
    ok('0.3초 뒤 같은 자리 — 한 대만 완료 · 실번호 칸 안 열림', H.done() === 1 && !sealInput(H), [H.done(), !!sealInput(H), holds]);
    await H.click(confirmBtn(H), 100);
    ok('확인 단추가 그 자리면 — 둘째 누름은 다음 컨을 확인하지 않는다', H.done() === 1, H.done());
    await sleep(700); await H.click(H.q('[data-gw-seal]'), 150);
    ok('1초 뒤에는 듣는다', !!sealInput(H), H.body().slice(0, 300));
    H.end();
  }
  {
    const { v } = voy({ hold: 3, deck: 0, vsl: 'OBWH' });
    const H = await boot(v); await openGroup(H); await toHold(H);
    await H.click(confirmBtn(H), 900); await H.click(confirmBtn(H), 300);
    ok('0.8초가 지나면 다음 확인은 듣는다', H.done() === 2, H.done());
    H.end();
  }
  {
    const { v } = voy({ hold: 3, deck: 0, vsl: 'OBWH' });
    const H = await boot(v); await openGroup(H); await toHold(H);
    H.w.__memlag = 1500;   // 저장이 늦게 끝나는 폰 — 화면은 곧 다음 카드로 바뀌고 확인은 아직 진행 중
    await H.click(confirmBtn(H), 400);
    await H.click(H.q('[data-gw-seal]'), 100);
    ok('저장이 끝나기 전의 두 번째 누름도 안 듣는다', !sealInput(H), H.body().slice(0, 300));
    H.end();
  }
  {
    const base = voy({ mode: 'discharge', hold: 2, deck: 0, vsl: 'OBWH' });
    const s = voy({ mode: 'discharge', hold: 2, deck: 0, vsl: 'OBWH' });
    for (const cn of base.H) s.v.discharge.ediContainers[cn].xray = true;
    s.v.discharge.xrayList = Object.fromEntries(base.H.map((cn) => [cn, { cn }]));
    const H = await boot(s.v, { mode: 'discharge' }); await openGroup(H); await toHold(H);
    await H.click(confirmBtn(H), 200);
    const blocked = H.done() === 0;
    const cancel = H.btn(/^취소$/); if (cancel) await H.click(cancel, 100);
    await H.click(H.q('[data-gw-seal]'), 150);
    ok('확인이 안 찍혔으면(차단) 막지 않는다', blocked && !!sealInput(H), [blocked, H.body().slice(0, 300)]);
    H.end();
  }

  console.log('[4] «그대로» 라고 답하면 첫 확인에서 다시 안 묻는다');
  const craneVoy = () => {
    const s = voy({ mode: 'discharge', hold: 3, deck: 0, vsl: 'OBWH' });
    s.v.discharge.completed[s.H[0]] = { at: Date.now() - 2 * 60000, by: '김철수', equip: '2호기' };
    s.v.discharge.termWork = { [s.H[0]]: { at: Date.now() - 2 * 60000, pos: '020102', equip: '2호기' } };
    return s;
  };
  {
    const s = craneVoy(); const H = await boot(s.v, { mode: 'discharge', k: 'TSTB_1' }); await openGroup(H, null);
    await H.click(await H.until(() => H.btn(/^1호기 그대로$/)), 300); await toHold(H);
    await H.click(confirmBtn(H), 700);
    ok('장에서 [1호기 그대로] → 첫 확인에 호기 물음 0', !H.q('[data-crane-ask]') && H.done() === 2, [!!H.q('[data-crane-ask]'), H.done(), H.body().slice(0, 300)]);
    H.end();
  }
  {
    const s = craneVoy(); const H = await boot(s.v, { mode: 'discharge', k: 'TSTC_1' }); await openGroup(H, null);
    await H.until(() => /이 베이는 다른 갱도 작업했습니다/.test(H.body()));
    const x = [...H.d.querySelectorAll('button')].find((b) => !H.txt(b) && b.closest('div.fixed') && /다른 갱도/.test(b.closest('div.fixed').textContent));
    await H.click(x, 300); await toHold(H);
    await H.click(confirmBtn(H), 700);
    ok('✕ 로 닫은 것은 답이 아니다 — 첫 확인에서 묻는다', !!x && !!H.q('[data-crane-ask]'), [!!x, H.body().slice(0, 300)]);
    H.end();
  }

  console.log('[6] 중단 뒤 재개 보고가 없으면 띠가 남는다');
  const band = (H) => H.q('[data-resume-missing]');
  const pauseRep = (o = {}) => rep(30, { type: 'work_status', action: 'discharge_pause', mode: 'discharge', equip: '1호기', reason: '장비 고장', ...o });
  for (const [nm, vsl] of [['카드 화면', 'OBWH']]) {
    const { v } = voy({ mode: 'discharge', hold: 3, deck: 0, vsl, reports: pauseRep() });
    const H = await boot(v, { mode: 'discharge' }); await openGroup(H); await toHold(H);
    ok(`${nm} — 확인 전에는 새 띠 없음`, !band(H), H.body().slice(0, 200));
    await confirmOne(H, 700);
    ok(`${nm} — 확인 뒤 «재개 보고가 없습니다 [재개 보고]»`, !!band(H) && /중단 보고 뒤 재개 보고가 없습니다/.test(H.txt(band(H))) && !!band(H).querySelector('[data-resume-report]'), [H.body().slice(0, 300), H.errs]);
    const before = H.reports().length;
    await H.click(band(H) && band(H).querySelector('[data-resume-report]'), 500);
    const send = H.all(/^재개 보고$/).find((b) => !b.hasAttribute('data-resume-report'));
    ok(`${nm} — 누르면 재개 화면이 바로 열린다 · 저절로 보내지 않는다`, !!send && /수동 보고/.test(H.body()) && H.reports().length === before, [H.body().slice(-300), H.errs]);
    await H.click(send, 900);
    ok(`${nm} — 보내면 띠가 사라진다`, H.reports().some((r) => r.action === 'discharge_resume' && r.equip === '1호기') && !band(H), [H.reports(), !!band(H)]);
    H.end();
  }
  for (const [nm, reports] of [['남의 호기 중단', pauseRep({ equip: '2호기', by: '김철수' })], ['양하 완료 보고가 뒤에 옴', { ...pauseRep(), ...rep(10, { type: 'work_status', action: 'discharge_done', mode: 'discharge', equip: '1호기' }) }]]) {
    const { v } = voy({ mode: 'discharge', hold: 3, deck: 0, vsl: 'OBWH', reports });
    const H = await boot(v, { mode: 'discharge' }); await openGroup(H); await toHold(H); await confirmOne(H, 500);
    ok(`${nm} — 띠 없음`, !band(H), H.body().slice(0, 200));
    H.end();
  }

  console.log('[9] 베이모드에 들어간 순간 첫 카드의 칸에 테두리');
  {
    const v = { info: { ...clone(KX.info), berthSide: 'starboard' }, discharge: clone(KX.discharge), loading: clone(KX.loading) };
    v.discharge.completed = {};
    const H = await boot(v, { k: KX.key, mode: 'discharge', dict: { OBWH: KX.shipDict } });
    await H.click(await H.until(() => H.btn(/베이뷰 작업 — /)), 500);
    await H.click(await H.until(() => H.btn(/^자동 가이드로 /) || H.btn(/자동 가이드/)), 700);
    { const s = H.btn(/우현 접안/); if (s && H.btn(/좌현 접안/)) { await H.click(s); await H.click(H.btn(/^맞습니다$/)); } }
    if (!H.btn(/🎯 베이모드/)) await H.click(H.btn(/^B\d/), 500);
    else await H.click(H.btn(/^B\d/), 500);
    await H.click(H.btn(/호기 그대로$/), 300);
    if (!cards(H).length) await H.click(H.btn(/데크/), 500);
    await H.until(() => cards(H).length);
    const c0 = cards(H).slice();
    await H.click(H.btn(/🎯 베이모드/), 900);
    await H.until(() => H.d.querySelectorAll('.ring-violet-400').length, 2000);
    ok('들어간 순간(확인 전) 보라 테두리', c0.length > 0 && H.d.querySelectorAll('.ring-violet-400').length >= 1 && H.done() === 0 && !!H.q('[data-bayview-baymode]'), [c0, cards(H), !!H.q('[data-bayview-baymode]'), H.d.querySelectorAll('.ring-violet-400').length, H.body().slice(0, 300), H.errs]);
    H.end();
  }

  console.log('[12] 취소한 컨을 맞교환해도 카드 자리 = 맞교환 자리 — 실제 SearchPanel 병합');
  {
    const A = 'DCKU1000001', B = 'DCKU1000002', C = 'DCKU1000003', D = 'DCKU1000004';
    //  카드를 차례로 확인하며 컨마다 카드에 뜬 자리를 모은다
    const walk = async (H) => {
      await openGroup(H); if (!cards(H).length) await H.click(H.btn(/데크/), 350); await H.until(() => cards(H).length > 0);
      const seen = {}; let lost = false;
      for (let i = 0; i < 6 && cards(H).length; i++) {
        for (const el of H.d.querySelectorAll('[data-gw-card]')) { const m = el.textContent.match(/(\d)-(\d\d)-(\d\d)/); seen[el.getAttribute('data-gw-cn')] = m ? m[0] : '?'; }   // 컨번호 끝 숫자와 붙어 읽혀 베이는 한 자리(2번)만 읽는다
        if (/자리 없음/.test(H.body())) lost = true;
        await confirmOne(H);
      }
      return { seen, lost };
    };
    const disc = async (deck, extra, prep) => {
      const s = voy({ mode: 'discharge', hold: 0, deck, vsl: 'OBWH', extra });
      const H = await boot(s.v, { mode: 'discharge' });
      if (prep) { await prep(H.w.__F); await sleep(300); }
      const r = await walk(H); const rec = H.w.__memdb.voyages[KEY].discharge.records || {}; H.end();
      return { ...r, rec, errs: H.errs };
    };
    {
      const r = await disc(2, null, async (F) => {
        await F.fbCompleteContainer(KEY, 'discharge', A, ME, 'normal', '', '1호기');
        await F.fbCancelComplete(KEY, 'discharge', A, { reason: 'notLoaded' });
        await F.fbAddSwapFix(KEY, A, B, ME);
      });
      ok('취소가 records 에 계획 자리를 적었다(재현 조건)', r.rec[A] && r.rec[A].row === '01' && r.rec[A].tier === '82', r.rec[A]);
      ok('확인→취소→맞교환 — 두 컨 카드가 맞교환 자리 · 자리 없음 0', r.seen[A] === '2-02-82' && r.seen[B] === '2-01-82' && !r.lost, [r.seen, r.lost, r.errs]);
    }
    {
      const r = await disc(2, (v) => {
        Object.assign(v.discharge.ediContainers[B], { bay: '', row: '', tier: '' });
        v.discharge.records = { [B]: { cn: B, bay: '02', row: '03', tier: '82' } };
      });
      ok('EDI 자리가 빈 컨은 records 자리를 쓴다', r.seen[B] === '2-03-82', [r.seen, r.errs]);
    }
    {
      const r = await disc(2, (v) => { v.discharge.records = { [A]: { cn: A, bay: '02', row: '01', tier: '82', bay_actual: '02', row_actual: '06', tier_actual: '82' } }; });
      ok('사람이 고친 실자리(bay_actual)는 그대로 이긴다', r.seen[A] === '2-06-82', [r.seen, r.errs]);
    }
    {
      const s = voy({ hold: 0, deck: 2, vsl: 'OBWH', extra: (v) => { v.loading.records = { [A]: { cn: A, bay: '02', row: '05', tier: '82' } }; } });
      const H = await boot(s.v); const r = await walk(H);
      ok('선적은 종전과 같다(records 자리가 덮는다)', r.seen[A] === '2-05-82', [r.seen, H.errs]); H.end();
    }
  }

  console.log(bad ? `✗ 5.70-02 연막 실패 ${bad}/${n}` : `✔ 5.70-02 연막 통과 ${n}/${n}`); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('✗ 연막이 죽었다', e && e.stack || e); process.exit(1); });
