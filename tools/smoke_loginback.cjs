//  연막 — 로그인 화면의 «하던 배로» 와 관리자 작업자 판정. 실제 App 을 jsdom 에 띄우고 DB 는 메모리(실 DB 에 읽지도 쓰지도 않는다).
//  기기 하나 = 저장소(localStorage·sessionStorage) 한 벌. 새로고침은 같은 저장소로 창을 다시 띄운다. 두 기기는 DB 만 함께 쓴다.
//  TABLE=1 을 주면 단언 대신 «보여야 할 모습» 표를 채워 찍는다(고치기 앞과 뒤를 견줄 때).
const path = require('path'), fs = require('fs'), os = require('os'), crypto = require('crypto');
const ROOT = path.resolve(process.argv[2] || '.');
const esbuild = require(path.join(ROOT, 'node_modules/esbuild'));
const { JSDOM, VirtualConsole } = require(path.join(ROOT, 'node_modules/jsdom'));
const guardLocal = require(path.join(ROOT, 'tools/guardLocal.cjs'));
const STUB = path.join(ROOT, 'tools/stub_fbdb_mem.js');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'loginback-'));
const TABLE = !!process.env.TABLE;
let pass = 0, fail = 0;
const ok = (c, m, extra = '') => { if (c) { pass++; if (process.env.VERBOSE) console.log('  통과 ' + m); } else { fail++; console.log('  실패 ' + m + (extra ? ' — ' + extra : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

async function build() {
  const out = path.join(TMP, 'app.js');
  const wrap = path.join(TMP, 'fb.js');
  //  명단(inspectors)을 쓰면 듣는 창 모두에 새 값이 간다 — 두 기기 시험에 필요하다.
  fs.writeFileSync(wrap, `export * from ${JSON.stringify(STUB)};
import { onValue as on0, update as up0 } from ${JSON.stringify(STUB)};
const bus = () => (window.__bus = window.__bus || []);
export function onValue(r, cb) { if (r.path === 'inspectors') bus().push(() => on0(r, cb)); return on0(r, cb); }
export async function update(r, p) { await up0(r, p); if (/^inspectors(\\/|$)/.test(r.path)) bus().forEach((f) => f()); }
`);
  //  공용 PC 의 비밀번호 확인은 이 시험의 대상이 아니다 — 비밀번호를 넣지 않고 «맞았다» 뒤의 길만 탄다(window.__pwPassed 를 켠 시험에서만).
  const sharedGate = { name: 'shared-gate', setup(b) { b.onLoad({ filter: /pages[\\/]LoginPage\.jsx$/ }, (a) => {
    const from = 'if (isSharedPc()) { pickOnSharedPc(name); return; }';
    const src = fs.readFileSync(a.path, 'utf8');
    if (!src.includes(from)) throw new Error('공용 PC 문을 못 찾음');
    return { contents: src.replace(from, 'if (isSharedPc() && window.__pwPassed) { commitSelect(name, { pwOk: true }); return; } ' + from), loader: 'jsx' };
  }); } };
  await esbuild.build({
    stdin: { contents: `import React from 'react'; import { createRoot } from 'react-dom/client'; import App from './src/App.jsx'; import * as lp from './src/lastPlace.js';
window.__lp = lp; window.__mount = () => createRoot(document.getElementById('root')).render(<App/>);`, resolveDir: ROOT, loader: 'jsx' },
    plugins: [sharedGate],
    bundle: true, format: 'iife', outfile: out, jsx: 'automatic', logLevel: 'error', absWorkingDir: ROOT, nodePaths: [path.join(ROOT, 'node_modules')],
    loader: { '.js': 'jsx', '.png': 'dataurl', '.json': 'json', '.css': 'empty', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl' }, external: ['fs', 'path', 'url'],
    define: { global: 'window', 'process.env.NODE_ENV': '"development"', 'import.meta.env': '{}' },
    alias: { 'firebase/app': STUB, 'firebase/database': wrap, 'firebase/storage': STUB, 'pdfjs-dist/build/pdf': path.join(ROOT, 'tools/stub_pdfjs.js') },
  });
  return fs.readFileSync(out, 'utf8');
}

//  한국 시각. 'MM-DD HH:MM' (2026년 12월 · 2027년 1월)
const K = (s) => { const [d, t] = s.split(' '); const [mo, da] = d.split('-').map(Number); const [h, m] = t.split(':').map(Number); return Date.UTC(mo === 1 ? 2027 : 2026, mo - 1, da, h - 9, m); };
let SRC = '';
const clock = { now: K('12-30 20:00') };
const ADMIN = '클로드', OWNER = '김성일', CHIEF = '이현규', TESTER = '시험담당', EXEC = '신성호', GEN = '최관식';
const VK = 'ABCD_1E', VK2 = 'EFGH_2W';
const voy = (vsl, crew) => ({ info: { vsl, voyage: '1E', ...(crew ? { craneCrew: crew } : {}) } });
function newWorld(extra = {}) {
  return { db: { voyages: { [VK]: voy('ABCD'), [VK2]: voy('EFGH'), OBWH_3N: voy('OBWH'), RZOR_4N: voy('RZOR'), SMYA_5N: voy('SMYA') },
    inspectors: { 장문영: { loggedIn: false } }, exec_view: { [EXEC]: { name: EXEC } }, admin_guard: { admins: { [OWNER]: { at: 1 }, [ADMIN]: { at: 1 } } }, staffList: { [TESTER]: { name: TESTER, role: '테스터' }, [ADMIN]: { name: ADMIN, role: '테스터' } }, ...extra }, bus: [] };
}
const newDevice = (name) => ({ name, ls: { t1_scr_find: '1', t1_newHome: '1' }, ss: {}, win: null });

async function boot(world, dev, { resume } = {}) {
  close(dev);
  const errors = [];
  const vc = new VirtualConsole(); vc.on('jsdomError', (e) => errors.push(String((e && e.message) || e)));
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { url: 'https://smoke.test/#/login', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc });
  const W = dom.window;
  const Real = W.Date;
  W.__clock = clock;
  W.eval(`(() => { const R = Date; class F extends R { constructor(...a) { if (a.length) super(...a); else super(window.__clock.now); } static now() { return window.__clock.now; } } window.Date = F; })()`);
  void Real;
  for (const [k, v] of Object.entries(dev.ls)) W.localStorage.setItem(k, v);
  for (const [k, v] of Object.entries(dev.ss)) W.sessionStorage.setItem(k, v);
  if (resume) W.sessionStorage.setItem('gm_update_resume', JSON.stringify({ inspector: resume, hash: dev.hash || '', at: clock.now }));
  W.__memdb = world.db; W.__bus = [];
  const intervals = [];
  W.setInterval = (fn, ms) => { intervals.push({ fn, ms }); return intervals.length; };
  W.clearInterval = (id) => { if (intervals[id - 1]) intervals[id - 1].fn = null; };
  W.fetch = (u) => { const keys = /\/voyages\.json\?shallow=true/.test(String(u)); const j = () => Promise.resolve(keys ? Object.fromEntries(Object.keys(world.db.voyages).map((k) => [k, true])) : null);
    return Promise.resolve({ ok: keys, status: keys ? 200 : 404, json: j, text: () => Promise.resolve('') }); };
  W.__GM_GUARD_LOCAL__ = guardLocal(() => W.__memdb.admin_guard || {}, () => {}, () => Object.keys(W.__memdb));
  W.scrollTo = () => {}; W.alert = (m) => { errors.push("alert: " + m); }; W.confirm = () => true;
  W.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  W.ResizeObserver = W.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  W.Element.prototype.scrollIntoView = () => {};
  if (!W.crypto.subtle) Object.defineProperty(W, 'crypto', { value: crypto.webcrypto, configurable: true });
  W.console.log = W.console.warn = W.console.info = () => {};
  W.console.error = (...a) => { errors.push(a.map(String).join(' ').slice(0, 300)); };
  dev.win = W; dev.intervals = intervals; dev.errors = errors; dev.world = world;
  W.eval(SRC); W.__mount();
  await sleep(120);
  return W;
}
function close(dev) {
  const W = dev.win;
  if (!W) return;
  const dump = (s) => Object.fromEntries(Object.keys(s).map((k) => [k, s.getItem(k)]));
  dev.ls = dump(W.localStorage); dev.ss = dump(W.sessionStorage); dev.hash = W.location.hash;
  delete dev.ss.gm_update_resume;
  W.close(); dev.win = null;
}
//  다른 창이 명단을 바꾼 것은 그 창의 구독이 알려 줘야 한다
const sync = async (...devs) => { for (const d of devs) if (d.win) d.win.__bus.forEach((f) => f()); await sleep(40); };
const tick = async (dev, ms = 30000) => { for (const i of dev.intervals.slice()) if (i.ms === ms && i.fn) i.fn(); await sleep(60); };
const $ = (dev, q) => dev.win.document.querySelector(q);
const $$ = (dev, q) => [...dev.win.document.querySelectorAll(q)];
const click = async (dev, el, ms = 150) => { if (!el) throw new Error('누를 것이 없다: ' + dev.win.document.body.textContent.slice(0, 300)); el.click(); await sleep(ms); };
const button = (dev, text) => $$(dev, 'button').find((b) => b.textContent.includes(text));
const pass_ = (dev, name) => dev.win.sessionStorage.setItem(`gm_admin_session_ok:${name}`, '1');   // 비밀번호는 이 시험의 대상이 아니다
//  이름 줄 — 직접 입력 → [선택] → [… 님으로 시작]
async function nameLine(dev, name) {
  pass_(dev, name);
  const input = $$(dev, 'input[placeholder]').pop();
  Object.getOwnPropertyDescriptor(dev.win.HTMLInputElement.prototype, 'value').set.call(input, name);
  input.dispatchEvent(new dev.win.Event('input', { bubbles: true })); await sleep(60);
  await click(dev, $$(dev, 'button').find((b) => b.textContent.trim() === '선택'), 80);
  await click(dev, button(dev, "님으로 시작") || (() => { throw new Error("[님으로 시작] 없음 " + dev.errors.join(" | ").slice(0, 600)); })(), 250);
}
const goShip = async (dev, vk) => { dev.win.history.replaceState(null, '', `#/voyage/${vk}`); dev.win.dispatchEvent(new dev.win.Event('hashchange')); await sleep(500); };
const goBtn = (dev) => $(dev, '[data-login-resume-go]');
async function green(dev, name) {
  pass_(dev, name);
  for (let i = 0; i < 40 && (!goBtn(dev) || goBtn(dev).disabled); i += 1) await sleep(50);
  await click(dev, goBtn(dev), 300);
}
const row = (world, name) => world.db.inspectors[name] || {};
const cell = (r) => (r.workMode === 'work' ? `work ${r.assignEquip || '(호기 없음)'}` : r.workMode || '(없음)');
const seed = (dev, place) => { dev.ls.t1_lastPlace = JSON.stringify({ mode: 'discharge', screen: 'bay', vsl: place.voyageKey.split('_')[0], doneAt: 0, seen: place.at, ...place }); };
const placeOf = (name, at, choice, voyageKey = VK) => ({ name, voyageKey, at, choice: { voyageKey, equip: '', shift: '', offShift: false, ...choice } });

//  ── 표 — 관리자 로그인 뒤 명단 줄 ─────────────────────────────
const NIGHT = '12-30 야간';
const reg = (at, src) => ({ name: ADMIN, at, ...(src ? { src, wat: at } : { wat: at }) });
async function adminRow(road, mem, has) {
  const w = newWorld(); const d = newDevice('폰');
  clock.now = K('12-30 20:00');
  if (has === 'reg') w.db.voyages[VK].info.craneCrew = { [NIGHT]: { '1호기': reg(K('12-30 18:00')) } };
  if (has === 'mir') w.db.voyages[VK].info.craneCrew = { [NIGHT]: { '1호기': reg(K('12-30 18:00'), 'mir') } };
  const choice = mem === 'work' ? { mode: 'work', equip: '1호기', shift: 'night' } : { mode: 'admin' };
  const kst = new Date(clock.now + 9 * 3600000).toISOString().slice(0, 10);
  const remember = () => { d.ls.tallyone_work_choice = JSON.stringify({ name: ADMIN, ymd: kst, voyageKey: VK, ...choice }); };
  seed(d, placeOf(ADMIN, K('12-30 19:40'), choice));
  remember();
  const crew0 = JSON.stringify(w.db.voyages[VK].info.craneCrew || null);
  if (road === 'line') { await boot(w, d); await nameLine(d, ADMIN); }
  if (road === 'green') { await boot(w, d); await green(d, ADMIN); }
  if (road === 'auto') { d.hash = `#/voyage/${VK}`; pass_tab(d, ADMIN); await boot(w, d, { resume: ADMIN }); await sleep(250); }
  if (road === 'f5') { await boot(w, d); await nameLine(d, ADMIN); remember(); await boot(w, d); await nameLine(d, ADMIN); }
  await tick(d);
  const out = { cell: cell(row(w, ADMIN)), crewSame: JSON.stringify(w.db.voyages[VK].info.craneCrew || null) === crew0, errors: d.errors.slice() };
  close(d); return out;
}
function pass_tab(d, name) { d.ss[`gm_admin_session_ok:${name}`] = '1'; }

const ROADS = [
  ['이름 줄', 'line', 'admin', ['view', 'view', 'work 1호기']],
  ['이름 줄(기억 작업자)', 'line', 'work', ['view', 'view', 'work 1호기']],
  ['초록 «관리자»', 'green', 'admin', ['view', 'view', 'work 1호기']],
  ['초록 «작업자 · 1호기»', 'green', 'work', ['work 1호기', 'work 1호기', 'work 1호기']],
  ['새 판 뒤 자동 재로그인(관리자)', 'auto', 'admin', ['view', null, 'work 1호기']],
  ['새 판 뒤 자동 재로그인(작업자)', 'auto', 'work', ['work 1호기', 'work 1호기', 'work 1호기']],
  ['새로고침 → 이름 줄', 'f5', 'admin', ['view', 'view', 'work 1호기']],
  ['새로고침 → 이름 줄(기억 작업자)', 'f5', 'work', ['view', 'view', 'work 1호기']],
];
async function table() {
  console.log('■ 관리자 로그인 뒤 명단 줄');
  for (const [label, road, mem, want] of ROADS) {
    const got = [];
    for (const [i, has] of ['none', 'reg', 'mir'].entries()) {
      //  mir 칸은 '이 조에 미르에게 말로 한 등록'
      const r = await adminRow(road, mem, has);
      got.push(r.cell);
      if (!TABLE && want[i] !== null) ok(r.cell === want[i], `${label} · ${['등록 없음', '등록 있음', '미르 등록'][i]} → ${want[i]}`, r.cell + (r.errors.length ? ' / ' + r.errors[0] : ''));
      if (!TABLE) ok(r.crewSame, `${label} · ${has} — 호기 등록 칸은 앞뒤가 같다`);
    }
    if (TABLE) console.log(`| ${label} | ${got.join(' | ')} |`);
  }
}

//  ── 표 — «하던 배로» 가 뜨는가 ────────────────────────────────
//  [이름, 사람, 마지막 역할, 배, 마지막 자리의 때, 다시 만진 때('' 없음), 보는 때, 뜨는가]
const W_ = (shift) => ({ mode: 'work', equip: '1호기', shift });
const A_ = { mode: 'admin' }, V_ = { mode: 'view' };
const SHOW = [
  ['관리자 04:16 → 06:29', ADMIN, A_, VK, '12-30 04:16', '', '12-30 06:29', true],
  ['관리자 04:16 → 06:31', ADMIN, A_, VK, '12-30 04:16', '', '12-30 06:31', false],
  ['관리자 04:16 → 13:27', ADMIN, A_, VK, '12-30 04:16', '', '12-30 13:27', false],
  ['관리자 04:16 → 23:50', ADMIN, A_, VK, '12-30 04:16', '', '12-30 23:50', false],
  ['관리자 23:50 → 00:10(같은 야간)', ADMIN, A_, VK, '12-30 23:50', '', '12-31 00:10', true],
  ['수석 조회만 10:00 → 20:00', CHIEF, V_, VK, '12-30 10:00', '', '12-30 20:00', false],
  ['수석 조회만 10:00 → 16:00', CHIEF, V_, VK, '12-30 10:00', '', '12-30 16:00', true],
  ['부수석(소유자) 관리자 10:00 → 20:00', OWNER, A_, VK, '12-30 10:00', '', '12-30 20:00', false],
  ['테스터 작업자 10:00 → 20:00', TESTER, W_('day'), VK, '12-30 10:00', '', '12-30 20:00', false],
  ['임원진 조회만 10:00 → 20:00', EXEC, V_, VK, '12-30 10:00', '', '12-30 20:00', false],
  ['일반 야간 04:16 → 13:27', GEN, W_('night'), VK, '12-30 04:16', '', '12-30 13:27', false],
  ['일반 야간 04:16, 06:35 에 만짐 → 13:27', GEN, W_('night'), VK, '12-30 04:16', '12-30 06:35', '12-30 13:27', false],
  ['관리자 04:16, 06:35 에 만짐 → 13:27', ADMIN, A_, VK, '12-30 04:16', '12-30 06:35', '12-30 13:27', false],
  ['일반 주간 10:00, 17:40 에 만짐 → 21:00', GEN, W_('day'), VK, '12-30 10:00', '12-30 17:40', '12-30 21:00', false],
  ['일반 야간 04:16, 06:35 에 배 화면이 다시 적음 → 13:27', GEN, W_('night'), VK, '12-30 04:16', '다시 적음 12-30 06:35', '12-30 13:27', false],
  ['일반 조회만 10:00 → 20:00', GEN, V_, VK, '12-30 10:00', '', '12-30 20:00', false],
  ['일반 야간 23:50 → 00:10', GEN, W_('night'), VK, '12-30 23:50', '', '12-31 00:10', true],
  ['조 없는 배 OBWH 일반 10시간', GEN, W_(''), 'OBWH_3N', '12-30 04:00', '', '12-30 14:00', true],
  ['조 없는 배 OBWH 일반 12시간 반', GEN, W_(''), 'OBWH_3N', '12-30 04:00', '', '12-30 16:30', false],
  ['조 없는 배 RZOR 관리자 10시간', ADMIN, A_, 'RZOR_4N', '12-30 10:00', '', '12-30 20:00', true],
  ['조 없는 배 RZOR 관리자 12시간 반', ADMIN, A_, 'RZOR_4N', '12-30 10:00', '', '12-30 22:30', false],
  ['조 없는 배 SMYA 수석 10시간', CHIEF, V_, 'SMYA_5N', '12-30 10:00', '', '12-30 20:00', true],
];
async function shows() {
  console.log('■ «하던 배로» 가 뜨는가');
  for (const [label, name, choice, vk, at, touched, look, want] of SHOW) {
    const w = newWorld(); const d = newDevice('폰');
    seed(d, placeOf(name, K(at), choice, vk));
    if (touched) {   // 앱이 쓰는 그 함수로 때를 밀어 적는다
      const again = touched.startsWith('다시 적음 ');
      clock.now = K(again ? touched.slice(6) : touched); await boot(w, d);
      if (again) d.win.__lp.writeLastPlace(d.win.__lp.readLastPlace()); else d.win.__lp.touchLastPlace(clock.now);
    }
    clock.now = K(look); await boot(w, d); await sleep(100);
    const got = !!goBtn(d);
    if (TABLE) console.log(`| ${label} | ${got ? '뜬다' : '안 뜬다'} |`);
    else ok(got === want, `${label} → ${want ? '뜬다' : '안 뜬다'}`, got ? goBtn(d).textContent : '단추 없음');
    close(d);
  }
}

//  ── 초록 단추 밑 고르기 · 명단 ────────────────────────────────
async function below() {
  console.log('■ 단추 밑 고르기 · 이름 명단');
  const look = async (name, choice, at = '12-30 23:50', now = '12-31 00:10') => {
    const w = newWorld(); const d = newDevice('폰');
    seed(d, placeOf(name, K(at), choice)); clock.now = K(now);
    await boot(w, d); await sleep(100);
    return { w, d };
  };
  const roles = (d) => $$(d, '[data-login-resume-role]').map((b) => b.textContent.trim()).join(' / ');
  const listed = (d, name) => $$(d, 'button').some((b) => !b.closest('[data-login-resume]') && b.textContent.includes(name) && !b.textContent.includes('님으로'));
  for (const [name, choice, want, plain] of [
    [ADMIN, A_, '관리자로 들어가기 / 작업자 — 배와 호기 고르기', false], [CHIEF, V_, '조회만 / 작업자 — 배와 호기 고르기', false],
    [OWNER, A_, '관리자로 들어가기 / 작업자 — 배와 호기 고르기', false], [TESTER, V_, '조회만 / 작업자 — 배와 호기 고르기', false],
    [EXEC, V_, '조회만', false], [GEN, W_('night'), '', true]]) {
    const { d } = await look(name, choice);
    ok(!!goBtn(d), `${name} — 초록 단추가 뜬다`, d.errors[0] || '');
    ok(roles(d) === want, `${name} — 밑 고르기 «${want || '없음'}»`, roles(d));
    ok(!!$(d, '[data-login-resume-change]') === plain, `${name} — [배나 호기 바꾸기] ${plain ? '있다' : '없다'}`);
    ok(listed(d, name), `${name} — 자정을 넘겨도 이름 명단에 남는다`);
    close(d);
  }
  {
    const { d } = await look(ADMIN, W_('night'));
    ok(goBtn(d) && goBtn(d).textContent.includes('작업자 · 1호기'), '작업자로 이을 때 «작업자 · 1호기»', goBtn(d) && goBtn(d).textContent);
    close(d);
  }
  //  누른 결과
  {
    const { w, d } = await look(ADMIN, W_('night'), '12-30 19:40', '12-30 20:00');
    pass_(d, ADMIN); await click(d, $(d, '[data-login-resume-role="admin"]'), 300); await tick(d);
    ok(row(w, ADMIN).workMode === 'view' && !row(w, ADMIN).assignEquip, '[관리자로 들어가기] → 조회(view) · 호기 없음', cell(row(w, ADMIN)));
    close(d);
  }
  {
    const { d } = await look(ADMIN, A_, '12-30 19:40', '12-30 20:00');
    pass_(d, ADMIN); await click(d, $(d, '[data-login-resume-role="work"]'), 300);
    ok(!!$(d, '[data-login-choice="vessel"]'), '[작업자 — 배와 호기 고르기] → 선박 고르기 화면', d.win.document.body.textContent.slice(0, 120));
    await click(d, $(d, `[data-choice-voyage="${VK}"]`));
    await click(d, $(d, '[data-choice-equip="2호기"]'));
    await click(d, $(d, '[data-choice-start]'), 300); await tick(d);
    ok(cell(row(d.world, ADMIN)) === 'work 2호기', '새로 고른 배·호기는 작업자', cell(row(d.world, ADMIN)));
    d.hash = d.win.location.hash; await boot(d.world, d, { resume: ADMIN }); await sleep(250); await tick(d);
    ok(cell(row(d.world, ADMIN)) === 'work 2호기', '고른 뒤 새 판 자동 재로그인 — 하던 호기 유지', cell(row(d.world, ADMIN)));
    close(d);
  }
  {
    const { w, d } = await look(CHIEF, W_('night'), '12-30 19:40', '12-30 20:00');
    pass_(d, CHIEF); await click(d, $(d, '[data-login-resume-role="view"]'), 300); await tick(d);
    ok(row(w, CHIEF).workMode === 'view', '수석 [조회만] → view', cell(row(w, CHIEF)));
    close(d);
  }
}

//  ── 자동 재로그인과 등록의 앞뒤 · 때 표시가 없는 첫 새 판 · 교대 ───
async function autoCases() {
  console.log('■ 새 판 뒤 자동 재로그인 · 교대');
  {
    const w = newWorld(); const d = newDevice('폰'); clock.now = K('12-30 20:00');
    w.db.voyages[VK].info.craneCrew = { [NIGHT]: { '1호기': reg(K('12-30 18:00')) } };
    await boot(w, d); await nameLine(d, ADMIN); await tick(d);
    ok(row(w, ADMIN).workMode === 'view', '로그인 앞의 등록 — view', cell(row(w, ADMIN)));
    d.hash = `#/voyage/${VK}`; await boot(w, d, { resume: ADMIN }); await sleep(250); await tick(d);
    ok(row(w, ADMIN).workMode === 'view', '자동 재로그인 — 로그인 앞의 등록은 그대로 view', cell(row(w, ADMIN)));
    clock.now = K('12-30 21:00');
    w.db.voyages[VK].info.craneCrew[NIGHT]['1호기'] = reg(clock.now);   // 로그인 뒤에 한 등록
    d.hash = `#/voyage/${VK}`; await boot(w, d, { resume: ADMIN }); await sleep(250); await tick(d);
    ok(cell(row(w, ADMIN)) === 'work 1호기', '자동 재로그인 — 이번 로그인 뒤에 한 등록이면 work', cell(row(w, ADMIN)));
    close(d);
  }
  {   // 다른 호기 교대를 적으며 다시 쓴 칸(at 은 조 시작, inAt 이 처음 때)
    const w = newWorld(); const d = newDevice('폰'); clock.now = K('12-30 18:00');
    await boot(w, d); await nameLine(d, ADMIN);
    clock.now = K('12-30 20:00');
    w.db.voyages[VK].info.craneCrew = { [NIGHT]: { '1호기': { name: ADMIN, at: K('12-30 17:30'), inAt: K('12-30 19:00') } } };
    d.hash = `#/voyage/${VK}`; await boot(w, d, { resume: ADMIN }); await sleep(250); await tick(d);
    ok(cell(row(w, ADMIN)) === 'work 1호기', '조 시작으로 맞춰 다시 쓴 칸도 처음 때(inAt)로 본다', cell(row(w, ADMIN)));
    close(d);
  }
  {   // 앞 판에서 로그인해 때 표시가 없는 탭 — 앞 로그인 시각 뒤의 등록만
    for (const [regAt, want] of [['12-30 18:00', 'view'], ['12-30 19:30', 'work 1호기']]) {
      const w = newWorld(); const d = newDevice('폰'); clock.now = K('12-30 19:00');
      await boot(w, d); await nameLine(d, ADMIN); close(d);
      delete d.ss.gm_hand_login;
      w.db.voyages[VK].info.craneCrew = { [NIGHT]: { '1호기': reg(K(regAt)) } };
      clock.now = K('12-30 20:00'); d.hash = `#/voyage/${VK}`; await boot(w, d, { resume: ADMIN }); await sleep(250); await tick(d);
      ok(cell(row(w, ADMIN)) === want, `때 표시 없는 첫 새 판 — ${regAt} 등록 → ${want}`, cell(row(w, ADMIN)));
      close(d);
    }
  }
  {   // 교대 — 주간에 관리자가 고른 호기는 야간 손 로그인에서 작업자가 아니다
    const w = newWorld(); const d = newDevice('폰'); clock.now = K('12-30 17:00');
    w.db.voyages[VK].info.craneCrew = { '12-30 주간': { '1호기': reg(K('12-30 16:00')) } };
    clock.now = K('12-30 19:00'); seed(d, placeOf(ADMIN, K('12-30 17:00'), W_('day')));
    await boot(w, d); ok(!goBtn(d), '교대 뒤에는 작업자였던 관리자에게도 단추가 없다');
    await nameLine(d, ADMIN); await tick(d);
    ok(row(w, ADMIN).workMode === 'view', '교대 뒤 이름 줄 → 관리자', cell(row(w, ADMIN)));
    close(d);
  }
}

//  ── 내가 등록해 일하던 배 화면으로 «하던 배로» — 새로고침·앱 꺼짐 ─────
//  흐름 그대로: 이름 줄 로그인 → 배 화면(자리를 적음) → 호기 등록 → 다시 들어와 초록 단추.
async function worked({ vk = VK, key = NIGHT, src, before = false, change, look = '12-30 20:30', killed = false, after } = {}) {
  const w = newWorld(); const d = newDevice('폰'); clock.now = K('12-30 20:00');
  const reg1 = (at) => { w.db.voyages[vk].info.craneCrew = { [key]: { '1호기': reg(at, src) } }; };
  if (before) reg1(K('12-30 18:00'));
  await boot(w, d); await nameLine(d, ADMIN);
  clock.now = K('12-30 20:05');
  await goShip(d, vk);
  if (!before) reg1(clock.now);
  await tick(d);
  if (after) await after(w, d);
  if (change) change(w.db.voyages[vk].info.craneCrew[key], w);
  close(d); if (killed) d.ss = {};
  const crew0 = JSON.stringify(w.db.voyages[vk].info.craneCrew);
  const saved = JSON.parse(d.ls.t1_lastPlace || 'null') || {};
  clock.now = K(look); await boot(w, d); await sleep(100);
  const label = goBtn(d) ? goBtn(d).textContent : '';
  let got = '(단추 없음)';
  if (goBtn(d)) { await green(d, ADMIN); await tick(d); got = cell(row(w, ADMIN)); }
  const out = { w, d, saved, label, got, crewSame: JSON.stringify(w.db.voyages[vk].info.craneCrew) === crew0 };
  return out;
}
const short = (l) => (!l ? '단추 없음' : /작업자 · 1호기/.test(l) ? '«작업자 · 1호기»' : /관리자/.test(l) ? '«관리자»' : l);
const WORKED = [
  ['F5', {}, '«작업자 · 1호기»', 'work 1호기'],
  ['앱이 꺼짐', { killed: true }, '«작업자 · 1호기»', 'work 1호기'],
  ['그새 다른 사람이 맡음', { killed: true, change: (c) => { c['1호기'] = { name: GEN, at: clock.now, wat: clock.now }; } }, '«관리자»', 'view'],
  ['떠난 표시', { killed: true, change: (c) => { c['1호기'].leftAt = clock.now; } }, '«관리자»', 'view'],
  ['그 뒤 다른 배에 등록', { killed: true, change: (c, w) => { w.db.voyages[VK2].info.craneCrew = { [NIGHT]: { '3호기': reg(clock.now + 60000) } }; } }, '«관리자»', 'view'],
  ['조가 바뀜', { killed: true, look: '12-31 07:00' }, '단추 없음', '(단추 없음)'],
  ['로그인보다 앞선 등록만', { killed: true, before: true }, '«관리자»', 'view'],
  ['앞선 미르 등록', { killed: true, before: true, src: 'mir' }, '«작업자 · 1호기»', 'work 1호기'],
  ['조 없는 배 RZOR', { killed: true, vk: 'RZOR_4N', look: '12-31 07:00' }, '«작업자 · 1호기»', 'work 1호기'],
  ['옛 판이 남긴 자리(손 로그인 때 없음)', { killed: true, after: async (w, d) => { d.win.__lp.writeLastPlace({ ...d.win.__lp.readLastPlace(), hand: undefined }); d.win.__lp.writeLastPlace = () => {}; } }, '«관리자»', 'view'],
];
async function resumeWork() {
  console.log('■ 내가 등록해 일하던 배로 — 새로고침·앱 꺼짐');
  for (const [name, opt, label, want] of WORKED) {
    const r = await worked(opt);
    if (TABLE) console.log(`| 등록해 일하던 배 · ${name} | ${short(r.label)} | ${r.got} |`);
    else {
      ok(r.saved.voyageKey === (opt.vk || VK), `${name} — 마지막 자리가 일하던 배`, JSON.stringify(r.saved).slice(0, 200) + r.d.errors.slice(0, 1));
      ok(short(r.label) === label, `${name} — 단추 글 ${label}`, r.label || '없음');
      ok(r.got === want, `${name} — 누른 뒤 ${want}`, r.got);
      ok(r.crewSame, `${name} — 호기 등록 칸은 앞뒤가 같다`);
    }
    close(r.d);
  }
  if (TABLE) return;
  //  이름 줄과 [관리자로 들어가기]는 그대로 view — 그 뒤 다시 열면 «관리자»(새 로그인 앞의 등록이 됐다)
  for (const how of ['이름 줄', '[관리자로 들어가기]']) {
    const w = newWorld(); const d = newDevice('폰'); clock.now = K('12-30 20:00');
    await boot(w, d); await nameLine(d, ADMIN);
    await goShip(d, VK);
    clock.now = K('12-30 20:05'); w.db.voyages[VK].info.craneCrew = { [NIGHT]: { '1호기': reg(clock.now) } };
    close(d); d.ss = {}; clock.now = K('12-30 20:30'); await boot(w, d); await sleep(100);
    if (how === '이름 줄') await nameLine(d, ADMIN); else { pass_(d, ADMIN); await click(d, $(d, '[data-login-resume-role="admin"]'), 300); }
    //  배 화면을 다시 거치지 않고 꺼져도 «관리자» 다
    await tick(d);
    ok(row(w, ADMIN).workMode === 'view', `${how} → view`, cell(row(w, ADMIN)));
    close(d); d.ss = {}; clock.now = K('12-30 20:40'); await boot(w, d); await sleep(100);
    ok(short(goBtn(d) && goBtn(d).textContent) === '«관리자»', `${how} 뒤 다시 열면 «관리자»`, goBtn(d) ? goBtn(d).textContent : '단추 없음');
    close(d);
  }
}

//  ── 조를 안 묻는 사람(관리자·수석·테스터) — 17:30 앞에 작업자를 고르고 야간까지 이어 일한다(고른 조는 day 로 남는다) ──
function dayWorker(name, at, shift = 'day', chosen = '12-30') {
  const w = newWorld(); const d = newDevice('폰');
  seed(d, placeOf(name, K(at), W_(shift)));
  d.ls.tallyone_work_choice = JSON.stringify({ name, ymd: `2026-${chosen}`, mode: 'work', voyageKey: VK, equip: '1호기', shift });
  return { w, d };
}
async function exempt() {
  console.log('■ 조를 안 묻는 사람 — 고른 조가 day 로 남은 채 야간까지');
  const full = (w, name) => { const r = row(w, name); return [r.workMode, r.assignEquip, r.workShift].join(' '); };
  for (const name of [ADMIN, CHIEF, TESTER]) {
    for (const look of ['12-30 20:05', '12-31 00:10']) {
      const { w, d } = dayWorker(name, '12-30 20:00'); clock.now = K(look); await boot(w, d); await sleep(100);
      const label = goBtn(d) ? goBtn(d).textContent : '';
      ok(/작업자 · 1호기/.test(label), `${name} 20:00 자리 → ${look} «작업자 · 1호기»`, label || '단추 없음');
      if (label) { await green(d, name); await tick(d); }
      ok(full(w, name) === 'work 1호기 night', `${name} ${look} 누르면 work 1호기 night`, full(w, name));
      close(d);
    }
    for (const [at, look, chosen] of [['12-30 17:29', '12-30 17:31', '12-30'], ['12-30 17:49', '12-30 17:50', '12-30'], ['12-30 23:58', '12-31 00:02', '12-30'], ['12-31 06:29', '12-31 06:31', '12-30']]) {
      const { w, d } = dayWorker(name, at, at.endsWith('06:29') ? 'night' : 'day', chosen); clock.now = K(look);
      d.hash = `#/voyage/${VK}`; pass_tab(d, name); await boot(w, d, { resume: name }); await sleep(300); await tick(d);
      ok(cell(row(w, name)) === 'work 1호기' && !$(d, '[data-login-choice]'), `${name} 자동 재로그인 ${at} 자리 → ${look} work 1호기(고르기 화면 없음)`, cell(row(w, name)) + ($(d, '[data-login-choice]') ? ' 고르기 화면' : ''));
      close(d);
    }
    for (const [at, look, shift] of [['12-30 17:40', '12-30 21:00', 'day'], ['12-31 06:35', '12-31 13:27', 'night'], ['12-30 04:16', '12-30 06:31', 'night']]) {
      const { w, d } = dayWorker(name, at, shift, at.slice(0, 5)); clock.now = K(look); await boot(w, d); await sleep(100);
      ok(!goBtn(d), `${name} ${shift} 고름 · ${at} 자리 → ${look} 안 뜸`, goBtn(d) && goBtn(d).textContent);
      close(d);
    }
  }
  {   // 일반 검수원은 그대로 — 고른 조가 지금 조와 다르면 조부터 묻는다
    const { w, d } = dayWorker(GEN, '12-30 20:00'); clock.now = K('12-30 20:05'); await boot(w, d); await sleep(100);
    ok(!goBtn(d), '일반 검수원 day 고름 · 20:00 자리 → 초록 단추 없음', goBtn(d) && goBtn(d).textContent);
    await nameLine(d, GEN);
    ok(!!$(d, '[data-login-choice="vessel"]'), '일반 검수원 — 이름 줄은 조부터 묻는다', d.win.document.body.textContent.slice(0, 120));
    close(d);
  }
}

//  ── 조를 고르지 않는 사람·자리(관리자 · 수석 조회만 · 일반 조회만) — 자리를 적은 때로만 본다 ──
async function noPick() {
  console.log('■ 조를 고르지 않는 자리 — 교대 뒤 한 시간');
  for (const [who, name, choice] of [['관리자', ADMIN, A_], ['수석 조회만', CHIEF, V_], ['일반 조회만', GEN, V_], ['일반 조회만(근무시간 밖)', GEN, { mode: 'view', offShift: true, shift: 'day' }]]) {
    //  일반 검수원의 그냥 조회만은 배가 안 열려 누를 탭이 없다(canSeeVoyage) — 배를 여는 조회만은 근무시간 밖 조회만뿐이다
    if (!(name === GEN && !choice.offShift)) {   // 04:16 에 보던 배 — 06:35 에 진짜 탭 하나를 눌러 자리가 새로 적힌다
      const w = newWorld(); const d = newDevice('폰'); clock.now = K('12-31 04:16');
      d.ls.tallyone_work_choice = JSON.stringify({ name, ymd: '2026-12-31', voyageKey: VK, ...choice });   // 일반 조회만은 고른 배만 열린다
      await boot(w, d); await nameLine(d, name); await goShip(d, VK);
      clock.now = K('12-31 06:35');
      const tab = $$(d, 'button').find((b) => /^\W*베이$/.test(b.textContent.trim()));
      await click(d, tab, 300);
      const saved = JSON.parse(d.win.localStorage.getItem('t1_lastPlace') || 'null') || {};
      ok(saved.at === clock.now && saved.screen === 'bay', `${who} — [베이] 를 누르면 자리가 06:35 로 새로 적힌다`, JSON.stringify(saved).slice(0, 200));
      close(d); d.ss = {}; clock.now = K('12-31 13:27'); await boot(w, d); await sleep(100);
      ok(!goBtn(d), `${who} 04:16 → 06:35 탭 → 13:27 안 뜸`, goBtn(d) && goBtn(d).textContent);
      close(d);
    }
    for (const [at, look, want] of [['12-31 06:50', '12-31 06:55', true], ['12-31 07:40', '12-31 13:27', true], ['12-30 20:00', '12-31 00:10', true], ['12-30 17:40', '12-30 21:00', false], ['12-31 06:50', '12-31 13:27', false]]) {
      const w = newWorld(); const d = newDevice('폰'); seed(d, placeOf(name, K(at), choice)); clock.now = K(look); await boot(w, d); await sleep(100);
      ok(!!goBtn(d) === want, `${who} ${at} 자리 → ${look} ${want ? '뜸' : '안 뜸'}`, goBtn(d) ? goBtn(d).textContent : '단추 없음');
      close(d);
    }
  }
}

//  ── 공용 PC 의 «하던 배로» — 호기를 등록해 일하던 관리자 · hand 는 관리자 자리에만 ──
async function sharedPc() {
  console.log('■ 공용 PC 의 «하던 배로»');
  const slot = (d, name) => JSON.parse(d.win.localStorage.getItem(`t1_lp:${d.win.__lp.placeTag(name)}`) || 'null');
  const enter = async (w, d, name) => { await boot(w, d); d.win.__pwPassed = true; await nameLine(d, name); };
  const sharedGo = (d) => $(d, '[data-login-shared-go]');
  for (const [label, regAt, want] of [['이번 로그인 뒤 등록', '12-30 20:10', 'work 1호기'], ['로그인 앞에 남은 등록', '12-30 18:00', 'view']]) {
    const w = newWorld(); const d = newDevice('공용'); d.ls.gmSharedPc = JSON.stringify({ on: 1, name: '사무실' });
    clock.now = K('12-30 20:00'); await enter(w, d, ADMIN); await goShip(d, VK);
    ok(!!(slot(d, ADMIN) && slot(d, ADMIN).hand), `공용 ${label} — 관리자 자리에는 손 로그인 때가 적힌다`, JSON.stringify(slot(d, ADMIN)));
    w.db.voyages[VK].info.craneCrew = { [NIGHT]: { '1호기': reg(K(regAt)) } };
    close(d); d.ss = {}; clock.now = K('12-30 20:30'); await enter(w, d, ADMIN);
    const b = sharedGo(d);
    ok(!!b, `공용 ${label} — «하던 배로» 단추가 뜬다`, d.win.document.body.textContent.slice(0, 200));
    if (b) {
      ok(b.textContent.includes('작업자 · 1호기') === (want !== 'view'), `공용 ${label} — 단추 글`, b.textContent);
      await click(d, b, 400); await tick(d);
      ok(cell(row(w, ADMIN)) === want, `공용 ${label} → ${want}`, cell(row(w, ADMIN)) + (d.errors.length ? ' / ' + d.errors[0] : ''));
    }
    close(d);
  }
  for (const [who, name, shared] of [['수석', CHIEF, false], ['일반', GEN, false], ['공용 수석', CHIEF, true]]) {
    const w = newWorld(); const d = newDevice('폰'); if (shared) d.ls.gmSharedPc = JSON.stringify({ on: 1, name: '사무실' });
    clock.now = K('12-30 20:00');
    d.ls.tallyone_work_choice = JSON.stringify({ name, ymd: '2026-12-30', mode: 'work', voyageKey: VK, equip: '1호기', shift: 'night' });
    if (shared) await enter(w, d, name); else { await boot(w, d); await nameLine(d, name); }
    if (shared) { const work = $$(d, 'button').find((x) => x.textContent.includes('조회만')); await click(d, work, 300); }
    await goShip(d, VK);
    const saved = shared ? slot(d, name) : JSON.parse(d.win.localStorage.getItem('t1_lastPlace') || 'null');
    ok(!!saved && !('hand' in saved), `${who} 자리에는 hand 를 적지 않는다`, JSON.stringify(saved));
    close(d);
  }
}

//  ── 교대 뒤 한 시간 안에 이 조를 시작한 사람 · 새 판 뒤 자동 재로그인의 한 시간 ──
async function startShift() {
  console.log('■ 교대 뒤 한 시간 안에 이 조를 시작한 사람');
  const green1 = async (d, name, label) => {
    ok(!!goBtn(d), `${label} 뜸`, '단추 없음');
    if (!goBtn(d)) return;
    await green(d, name); await tick(d);
    ok(cell(row(d.world, name)) === 'work 1호기', `${label} → work 1호기`, cell(row(d.world, name)) + (d.errors.length ? ' / ' + d.errors[0] : ''));
  };
  for (const [label, login, regAt, key, look, f5] of [['06:40 로그인·06:45 등록 → 09:00 F5', '12-30 06:40', '12-30 06:45', '12-30 주간', '12-30 09:00', true],
    ['17:40 로그인·17:45 등록 → 18:50 앱 꺼짐', '12-30 17:40', '12-30 17:45', NIGHT, '12-30 18:50', false]]) {
    const w = newWorld(); const d = newDevice('폰'); clock.now = K(login);
    await boot(w, d); await nameLine(d, ADMIN); await goShip(d, VK);
    w.db.voyages[VK].info.craneCrew = { [key]: { '1호기': reg(K(regAt)) } };
    close(d); if (!f5) d.ss = {}; clock.now = K(look); await boot(w, d); await sleep(100);
    await green1(d, ADMIN, `관리자 ${label}`);
    close(d);
  }
  for (const [who, name] of [['관리자', ADMIN], ['테스터', TESTER]]) {
    const w = newWorld(); const d = newDevice('폰'); seed(d, placeOf(name, K('12-30 17:45'), W_('night'))); clock.now = K('12-30 18:50'); await boot(w, d); await sleep(100);
    await green1(d, name, `${who} 17:45 [작업자] 1호기 → 18:50`);
    close(d);
    for (const [label, at, shift, look] of [['17:20 고름·17:40 자리 → 21:00', '12-30 17:40', 'day', '12-30 21:00'], ['04:16 고름·06:35 탭 → 13:27', '12-30 06:35', 'night', '12-30 13:27']]) {
      const w2 = newWorld(); const d2 = newDevice('폰'); seed(d2, placeOf(name, K(at), W_(shift))); clock.now = K(look); await boot(w2, d2); await sleep(100);
      ok(!goBtn(d2), `${who} ${label} 안 뜸`, goBtn(d2) && goBtn(d2).textContent);
      close(d2);
    }
  }
  //  자리를 적은 때(seen)는 저녁, 새로 고침 직전 pagehide 가 적은 때(at)는 00:29
  for (const [who, name] of [['관리자', ADMIN], ['테스터', TESTER]]) {
    for (const [label, seen, choice, regAt] of [['17:45 작업자 고름', '12-30 17:45', W_('night'), ''], ['17:20 작업자 고름', '12-30 17:20', W_('day'), ''], ['17:45 등록', '12-30 17:40', A_, '12-30 17:45']]) {
      if (regAt && name !== ADMIN) continue;
      const w = newWorld(); const d = newDevice('폰');
      if (regAt) w.db.voyages[VK].info.craneCrew = { [NIGHT]: { '1호기': reg(K(regAt)) } };
      seed(d, { ...placeOf(name, K('12-31 00:29'), choice), seen: K(seen), hand: K(seen) });
      clock.now = K('12-31 00:30'); d.hash = `#/voyage/${VK}`; pass_tab(d, name); d.ss.gm_hand_login = String(K(seen)); await boot(w, d, { resume: name }); await sleep(250); await tick(d);
      const r = row(w, name), saved = JSON.parse(d.win.localStorage.getItem('tallyone_work_choice') || 'null') || {};
      ok(cell(r) === 'work 1호기' && (regAt || saved.shift === 'night'), `${who} ${label} → 00:30 새 판 새로 고침 work 1호기 night`, `${cell(r)} ${saved.shift} ${d.win.document.body.textContent.slice(0, 80)}`);
      close(d);
    }
  }
}

//  ── 두 기기 ─────────────────────────────────────────────
async function twoDevices() {
  console.log('■ 두 기기 — 폰에서 1호기 일 중에 컴에서 관리자로');
  const w = newWorld(); const phone = newDevice('폰'), pc = newDevice('컴');
  clock.now = K('12-30 20:00');
  //  폰: 마지막 자리가 작업자 1호기 — 초록 단추로 잇는다
  seed(phone, placeOf(ADMIN, clock.now - 60000, W_('night')));
  phone.ls.tallyone_work_choice = JSON.stringify({ name: ADMIN, ymd: '2026-12-30', mode: 'work', voyageKey: VK, equip: '1호기', shift: 'night' });
  await boot(w, phone); await green(phone, ADMIN);
  await tick(phone);
  const cells = () => { const r = row(w, ADMIN); return [r.workMode, r.assignVoyage, r.assignEquip, r.workShift].join('|'); };
  const WORK = `work|${VK}|1호기|night`;
  ok(cells() === WORK, '폰 — 1호기 일 중', cells());
  const crew0 = JSON.stringify(w.db.voyages[VK].info.craneCrew || null);
  clock.now += 20000;
  await boot(w, pc); await nameLine(pc, ADMIN); await sync(phone, pc);
  ok(cells() === WORK, '컴 관리자 로그인 직후에도 폰의 배·호기·조 칸이 남는다', cells());
  const seen = [];
  for (let i = 0; i < 4; i += 1) {
    clock.now += 15000; await tick(phone); await sync(pc); seen.push(cells());
    clock.now += 15000; await tick(pc); await sync(phone); seen.push(cells());
  }
  ok(seen.every((c) => c === WORK), '30초마다 번갈아 덮지 않는다', [...new Set(seen)].join('  '));
  ok(JSON.stringify(w.db.voyages[VK].info.craneCrew || null) === crew0, '호기 등록 칸은 그대로');
  //  폰이 쉰다(화면 꺼짐) → 90초 뒤 컴의 관리자 상태가 적힌다
  clock.now += 120000; await tick(pc); await sync(phone, pc);
  ok(row(w, ADMIN).workMode === 'view' && !row(w, ADMIN).assignEquip, '폰이 쉬면 컴의 관리자 상태가 적힌다', cells());
  //  폰이 다시 켜지면 배·호기 칸까지 되살아난다
  clock.now += 30000; await tick(phone); await sync(pc);
  ok(cells() === WORK, '폰이 다시 켜지면 배·호기·조 칸이 되살아난다', cells());
  clock.now += 15000; await tick(pc); await sync(phone);
  ok(cells() === WORK, '그 뒤 컴의 틱이 덮지 않는다', cells());
  //  폰에서 손 로그아웃 → 컴의 상태가 적힌다
  phone.win.document.body.click();
  close(phone); w.db.inspectors[ADMIN].loggedIn = false;
  clock.now += 15000; await sync(pc); await tick(pc);
  ok(row(w, ADMIN).workMode === 'view' && row(w, ADMIN).loggedIn !== undefined, '폰이 나가면 컴의 관리자 상태가 적힌다', cells() + ' loggedIn=' + row(w, ADMIN).loggedIn);
  close(pc);
  //  일반 검수원의 두 기기는 지금처럼
  {
    const w2 = newWorld(); const a = newDevice('폰'); clock.now = K('12-30 20:00');
    w2.db.inspectors[GEN] = { name: GEN, loggedIn: true, workMode: 'work', assignVoyage: VK, assignEquip: '1호기', lastActive: clock.now - 5000 };
    a.ls.tallyone_work_choice = JSON.stringify({ name: GEN, ymd: '2026-12-30', mode: 'view' });
    await boot(w2, a); await nameLine(a, GEN); await tick(a);
    ok(row(w2, GEN).workMode === 'view', '일반 검수원 줄은 지금처럼 새 기기가 적는다', cell(row(w2, GEN)));
    close(a);
  }
}

(async () => {
  SRC = await build();
  const only = process.env.ONLY;
  for (const [n, f] of [['table', table], ['shows', shows], ['below', below], ['auto', autoCases], ['resume', resumeWork], ['exempt', exempt], ['nopick', noPick], ['shared', sharedPc], ['start', startShift], ['two', twoDevices]]) {
    if (only && only !== n) continue;
    if (TABLE && !['table', 'shows', 'resume'].includes(n)) continue;
    try { await f(); } catch (e) { fail++; console.log('  실패 ' + n + ' 도중에 멈춤 — ' + (e && e.stack || e).toString().slice(0, 600)); }
  }
  fs.rmSync(TMP, { recursive: true, force: true });
  if (!TABLE) console.log(`연막 loginback: 통과 ${pass} · 실패 ${fail}`);
  process.exit(fail ? 1 : 0);
})();
