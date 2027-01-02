//  연막 27.01.006 — 시작·마침 영상 틀(진입 html 의 조종대), 로그아웃 순서(지우기 먼저 → 영상 → 마침 화면), 실패 갈래(날씨 늦음·영상 못 열림·로그아웃 도중 앱 꺼짐·바로 다음 사람·뒤로 가기·두 번 누름).
//  조종대는 _index.entry.html 의 실제 스크립트를 jsdom 에서 가짜 시계로 돌리고, 로그아웃은 실제 App 을 메모리 DB 로 띄운다(실 DB·외부 요청 0).
//  실행 — node tools/smoke_portshow27006.cjs [저장소 루트]
const path = require('path'), fs = require('fs'), os = require('os'), crypto = require('crypto');
const ROOT = path.resolve(process.argv[2] || '.');
const esbuild = require(path.join(ROOT, 'node_modules/esbuild'));
const { JSDOM, VirtualConsole } = require(path.join(ROOT, 'node_modules/jsdom'));
const guardLocal = require(path.join(ROOT, 'tools/guardLocal.cjs'));
const STUB = path.join(ROOT, 'tools/stub_fbdb_mem.js');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'portshow-'));
let pass = 0, fail = 0;
const ok = (c, m, extra = '') => { if (c) { pass++; if (process.env.VERBOSE) console.log('  통과 ' + m); } else { fail++; console.log('  실패 ' + m + (extra ? ' — ' + extra : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const read = (f) => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch (e) { return ''; } };

const ENTRY = read('_index.entry.html');
const CTRL = (ENTRY.match(/<script>([\s\S]*?)<\/script>/g) || []).map((s) => s.replace(/^<script>|<\/script>$/g, '')).find((s) => s.includes('__portShow')) || '';

// ─── ① 조종대(가짜 시계) ──────────────────────────────────────
function stage({ shared, reload, ss = {}, ls = {}, reduced = false, hash = '#/login', inShow = false } = {}) {
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { url: 'https://x.test/' + hash, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: new VirtualConsole() });
  const W = dom.window;
  W.eval(`(() => { let now = 1000000, q = [], id = 0;
    window.setTimeout = (f, ms) => { q.push({ id: ++id, at: now + (ms || 0), f }); return id; };
    window.clearTimeout = (i) => { q = q.filter((t) => t.id !== i); };
    Date.now = () => now;
    window.requestAnimationFrame = (f) => window.setTimeout(f, 16);
    window.__at = (t) => { now = t; };
    window.__adv = (ms) => { const end = now + ms; for (;;) { q.sort((a, b) => a.at - b.at || a.id - b.id); if (!q.length || q[0].at > end) break; const t = q.shift(); now = t.at; t.f(); } now = end; };
  })()`);
  W.console.warn = W.console.log = W.console.info = () => {};
  W.matchMedia = (s) => ({ matches: reduced && /reduce/.test(s), addEventListener() {}, removeEventListener() {} });
  for (const [k, v] of Object.entries(ls)) W.localStorage.setItem(k, v);
  for (const [k, v] of Object.entries(ss)) W.sessionStorage.setItem(k, typeof v === 'function' ? v(W.Date.now()) : v);
  if (shared) W.localStorage.setItem('gmSharedPc', JSON.stringify({ on: 1, name: '', uid: 'u' }));
  Object.defineProperty(W.performance, 'getEntriesByType', { configurable: true, value: () => [{ type: reload ? 'reload' : 'navigate' }] });
  if (inShow) Object.defineProperty(W, 'frameElement', { configurable: true, get: () => ({ getAttribute: (k) => (k === 'data-portshow-frame' ? '1' : null) }) });   // 영상 자리 안에 앱이 실린 꼴
  try { W.eval(CTRL); } catch (e) { ok(false, '조종대 스크립트 실행', e.message); }
  return W;
}
const box = (W, kind) => W.document.querySelector(kind ? `[data-portshow="${kind}"]` : '[data-portshow]');
const frameOf = (W, kind) => W.document.querySelector((kind ? `[data-portshow="${kind}"] ` : '') + 'iframe[data-portshow-frame]');
const skipOf = (W) => W.document.querySelector('[data-portshow-skip]');
function video({ noStart, boom, cross } = {}) {
  const calls = [], on = {};
  const w = { location: { href: 'https://x.test/portshow.html?v=intro' }, calls,
    addEventListener: (t, f) => { on[t] = f; }, removeEventListener: (t) => { delete on[t]; },
    자료다왔음: () => calls.push(['data']), 건너뛰기: () => calls.push(['skip']), fire: (t) => on[t] && on[t]({ type: t }) };
  if (!noStart) w.영상시작 = (kind, when) => { if (boom) throw new Error('영상 고장'); calls.push(['start', kind, when]); };
  w.cross = cross;
  return w;
}
function load(W, v) {
  const f = frameOf(W);
  Object.defineProperty(f, 'contentWindow', { configurable: true, get: () => { if (v.cross) throw new Error('막힘'); return v; } });
  f.dispatchEvent(new W.Event('load'));
}
const count = (v, k) => v.calls.filter((c) => c[0] === k).length;

function controller() {
  console.log('■ 영상 틀');
  ok(!!CTRL, '진입 html 에 조종대 스크립트가 있다');
  if (!CTRL) return;
  ok(ENTRY.indexOf('__portShow') < ENTRY.indexOf('type="module"'), '조종대가 큰 묶음(module)보다 먼저 돈다');
  let W = stage();
  ok(!!box(W, 'intro'), '앱을 새로 열면 시작 영상 자리가 바로 뜬다');
  ok(/portshow\.html\?v=intro&bar=0$/.test((frameOf(W) || {}).getAttribute?.('src') || ''), 'iframe 이 portshow.html?v=intro&bar=0');
  ok(!!skipOf(W), '누르는 자리(건너뛰기)가 있다');
  W = stage({ inShow: true }); ok(!box(W) && !!W.__portShow, '영상 자리 안에 앱이 실려 와도 덮개를 겹쳐 띄우지 않는다');

  W = stage({ ss: { gm_update_resume: (now) => JSON.stringify({ inspector: '홍', hash: '#/', at: now - 5000 }) } });
  ok(!box(W), '새 판 새로고침 뒤 하던 일로 돌아갈 때는 안 띄운다');
  W = stage({ ss: { gm_update_resume: (now) => JSON.stringify({ inspector: '홍', hash: '#/', at: now - 61000 }) } });
  ok(!!box(W), '시한이 지난 새로고침 표는 새로 연 것이다');
  W = stage({ shared: true, reload: true, hash: '#/', ss: { master_active_inspector_v1: '홍' } });
  ok(!box(W), '공용 PC 새로고침으로 로그인이 이어질 때는 안 띄운다');
  W = stage({ shared: true, reload: false, hash: '#/', ss: { master_active_inspector_v1: '홍' } });
  ok(!!box(W), '공용 PC 를 새로 연 것이면 띄운다');

  W = stage(); W.__adv(3999); ok(!!box(W), '못 열림 — 4초 전에는 기다린다'); W.__adv(1); W.__adv(400);
  ok(!box(W), '못 열림 — 4초 안에 안 열리면 걷는다(10초를 기다리지 않는다)');
  for (const [m, o] of [['영상시작이 없는 쪽(404·다른 문서)', { noStart: true }], ['영상시작이 터짐', { boom: true }], ['창에 못 닿음', { cross: true }]]) {
    W = stage(); load(W, video(o)); W.__adv(400); ok(!box(W), `${m} → 바로 걷는다`);
  }
  W = stage(); let v = video(); load(W, v); v.fire('error'); W.__adv(400); ok(!box(W), '영상 안에서 오류 → 걷는다');

  W = stage(); v = video(); load(W, v);
  ok(count(v, 'start') === 1 && v.calls[0][1] === 'intro' && ['새벽', '아침', '낮', '저녁', '밤'].includes(v.calls[0][2]), '열리면 영상시작("intro", 때)', JSON.stringify(v.calls));
  W.__adv(9999); ok(!!box(W), '자료가 안 오면 10초까지 돈다'); W.__adv(1); W.__adv(400); ok(!box(W), '늦어도 10초에 걷는다');

  W = stage(); v = video(); load(W, v); W.__adv(500); W.__portShow.ready(); W.__portShow.ready();
  W.__adv(1600); ok(count(v, 'data') === 1, '자료가 오면 자료다왔음() 한 번', JSON.stringify(v.calls));
  v.fire('영상끝'); W.__adv(800); ok(!!box(W), '3초 전에 영상이 끝나도 3초까지는 둔다');
  W.__adv(400); ok(!box(W), '3초에 걷는다');
  W = stage(); v = video(); load(W, v); W.__adv(500); W.__portShow.ready(); W.__adv(7000); ok(!box(W), '자료 뒤 영상끝이 안 와도 10초를 채우지 않고 걷는다');
  W = stage(); W.__adv(200); W.__portShow.ready(); W.__adv(2300); ok(!box(W), '자료가 먼저 왔는데 영상이 아직이면 붙잡지 않는다');

  W = stage(); v = video(); load(W, v); W.__adv(300);
  const s = skipOf(W); s.click(); s.click(); W.__adv(1); s.click(); W.__adv(400);
  ok(!box(W) && count(v, 'skip') === 1, '한 번 누르면 바로 끝 · 두 번 눌러도 건너뛰기 한 번', JSON.stringify(v.calls));
  W = stage(); v = video(); load(W, v); W.dispatchEvent(new W.PopStateEvent('popstate')); W.__adv(400); ok(!box(W), '뒤로 가기 → 걷는다');
  W = stage({ reduced: true }); v = video(); load(W, v); v.fire('영상끝'); W.__adv(400); ok(!box(W), '움직임 줄이기 — 영상끝에 바로 걷는다');

  W = stage(); W.__adv(12000);
  let done = 0, v2 = video();
  const h = W.__portShow.play('outro', { onDone: () => { done += 1; } });
  const h2 = W.__portShow.play('outro', { onDone: () => { done += 100; } });
  ok(W.document.querySelectorAll('[data-portshow]').length === 1 && h === h2, '마침 영상을 두 번 불러도 한 장');
  load(W, v2); ok(count(v2, 'start') === 1 && v2.calls[0][1] === 'outro', '마침은 영상시작("outro")');
  W.__adv(100); skipOf(W).click(); W.__adv(400); ok(!!box(W, 'outro') && done === 0, '로그아웃 단추를 두 번 누른 손은 영상을 건너뛰지 않는다');
  W.__adv(100); skipOf(W).click(); W.__adv(400); ok(!box(W) && done === 1, '그 뒤 한 번 누르면 끝 · 끝 알림 한 번', String(done));
  done = 0; const h3 = W.__portShow.play('outro', { onDone: () => { done += 1; } }); h3.close(); W.__adv(400);
  ok(!box(W) && done === 0, '화면 쪽에서 걷으면(close) 끝 알림 없이 걷힌다');
}

//  자리·때·걷는 모양(으뜸 영상과의 약속)
function placing() {
  console.log('■ 영상에 넘기는 자리와 걷는 모양');
  if (!CTRL) return;
  const put = (W, cls, size) => { const root = W.document.createElement('div'); root.className = cls; for (const [c, top, h] of [['gm-stage', 100, size], ['gm-lamps', 300, 24]]) { const e = W.document.createElement('div'); e.className = c; e.getBoundingClientRect = () => ({ left: 10, top, width: h ? 340 : 0, height: h }); root.appendChild(e); } if (cls === 'gm-names') { const hero = W.document.createElement('div'); hero.className = 'gm-hero'; while (root.firstChild) hero.appendChild(root.firstChild); root.appendChild(hero); } W.document.getElementById('root').appendChild(root); };
  const withPlace = (boom) => { const v = video(); v.자리 = (p) => { if (boom) throw new Error('자리 고장'); v.calls.push(['place', p]); }; return v; };
  const want = JSON.stringify({ 그림: { 왼쪽: 10, 위: 100, 너비: 340, 높이: 150 }, 등: { 왼쪽: 10, 위: 300, 너비: 340, 높이: 24 } });
  const order = (v) => v.calls.map((c) => c[0]).join();

  let W = stage(), v = withPlace(); load(W, v); put(W, 'gm-names', 150); W.__portShow.ready(); W.__adv(2200);
  ok(order(v) === 'start,place,data' && JSON.stringify(v.calls[1][1]) === want, '시작 영상 — 자료다왔음 바로 앞에 자리', order(v) + ' ' + JSON.stringify(v.calls[1]));
  for (const [m, size] of [['그림 자리가 없음', -1], ['그림 자리 높이 0', 0]]) {
    W = stage(); v = withPlace(); load(W, v); if (size >= 0) put(W, 'gm-names', size); W.__portShow.ready(); W.__adv(2200);
    ok(order(v) === 'start,place,data' && v.calls[1][1] === null, m + ' → 자리(null)', JSON.stringify(v.calls));
  }
  for (const [kind, w2] of [['intro', stage()], ['outro', stage()]]) {
    v = withPlace(true); if (kind === 'outro') { w2.__adv(12000); w2.__portShow.play('outro', {}); } load(w2, v); w2.__portShow.ready(); w2.__adv(2200);
    ok(count(v, 'start') === 1 && (kind === 'outro' || count(v, 'data') === 1) && !!box(w2), `${kind} — 자리 함수가 터져도 영상은 그대로`, JSON.stringify(v.calls));
  }
  W = stage(); W.__adv(12000); v = withPlace(); put(W, 'gm-farewell', 150); W.__portShow.play('outro', {}); load(W, v);
  ok(order(v) === 'place,start' && JSON.stringify(v.calls[0][1]) === want, '마침 영상 — 영상시작 바로 앞에 자리', order(v) + ' ' + JSON.stringify(v.calls[0]));

  //  걷기 — 0.25초 흐림, 그동안 누름은 덮개가 먹는다
  W = stage(); W.__adv(12000); v = video(); let done = 0; W.__portShow.play('outro', { onDone: () => { done += 1; } }); load(W, v);
  W.__adv(1000); v.fire('영상끝'); W.__adv(1);
  ok(!!box(W) && box(W).style.opacity === '0' && /opacity 250ms/.test(box(W).style.cssText), '영상끝 → 0.25초에 걸쳐 흐려진다', box(W) && box(W).style.cssText);
  skipOf(W) && skipOf(W).click(); W.__adv(200);
  ok(!!box(W) && box(W).style.pointerEvents !== 'none' && count(v, 'skip') === 0 && done === 1, '걷는 동안 누름은 덮개에 머문다', String(done));
  W.__adv(60); ok(!box(W), '0.25초 뒤에는 덮개가 없다(바로 눌린다)');
  W = stage({ reduced: true }); v = video(); load(W, v); v.fire('영상끝'); W.__adv(0);
  ok(!box(W), '움직임 줄이기 — 흐림 없이 바로 걷는다');
}

// ─── ② 마침 화면의 글 ─────────────────────────────────────────
async function words() {
  console.log('■ 마침 화면 글');
  const out = path.join(TMP, 'farewell.cjs');
  try { await esbuild.build({ entryPoints: [path.join(ROOT, 'src/farewell.js')], bundle: true, format: 'cjs', platform: 'node', outfile: out, logLevel: 'silent' }); }
  catch (e) { ok(false, 'src/farewell.js 가 있다', e.message.slice(0, 200)); return; }
  const F = require(out);
  const T = (s) => Date.parse(s + '+09:00');
  const a = F.stayOf(T('2027-01-01T18:40:00'), T('2027-01-02T02:15:00'));
  ok(a.lamps === 7 && a.say === '등 하나가 한 시간, 모두 7시간 35분입니다.' && a.inAt === '18:40' && a.outAt === '02:15', '머문 시간 — 등 7개', JSON.stringify(a));
  ok(F.stayOf(T('2027-01-02T07:00:00'), T('2027-01-02T07:40:00')).say === '로그인해 계신 시간은 40분입니다.', '한 시간 미만');
  for (const [m, inn] of [['로그인 때 모름', 0], ['24시간 넘음', T('2026-12-30T00:00:00')], ['앞뒤가 안 맞음', T('2027-01-03T00:00:00')]]) {
    const r = F.stayOf(inn, T('2027-01-02T07:00:00'));
    ok(r.say === '나가시는 길에 등을 켜 두었습니다.' && !r.inAt, m + ' → 시간을 말하지 않는다', JSON.stringify(r));
  }
  //  때의 경계 — 조종대와 앱 하늘(skyOf)이 스물네 시간 모두 같다
  const KO = { dawn: '새벽', day: '낮', evening: '저녁', night: '밤' };
  const diff = [];
  for (let h = 0; h < 24; h++) for (const mm of ['00', '59']) {
    const at = T(`2027-01-02T${String(h).padStart(2, '0')}:${mm}:00`);
    const W = stage(), v = video(); W.__adv(12000); W.__portShow.play('outro', { at }); load(W, v);
    const got = (v.calls.find((c) => c[0] === 'start') || [])[2];
    if (got !== KO[F.skyOf(at)]) diff.push(`${h}:${mm} ${got}/${KO[F.skyOf(at)]}`);
  }
  ok(diff.length === 0, '영상의 때 = 앱 하늘(넘겨준 시각으로)', diff.slice(0, 6).join(' · '));
  { const W = stage(), v = video(); W.__adv(12000); W.__at(T('2027-01-02T10:00:00')); W.__portShow.play('outro', {}); load(W, v); ok((v.calls[0] || [])[2] === '낮', '시각을 안 주면 지금 시각', JSON.stringify(v.calls)); }
  const now = T('2027-01-02T07:10:00');
  const hourly = Array.from({ length: 13 }, (_, i) => ({ time: new Date(T('2027-01-02T07:00:00') + i * 3600000 + 9 * 3600000).toISOString().slice(0, 16), temp: -5 + i, weatherCode: i === 8 ? 61 : 1, windSpeed: i === 12 ? 14 : 3 }));
  const slots = F.weatherSlots({ temp: -5, weatherCode: 0, windSpeed: 2, hourly }, now);
  ok(slots.length === 4 && slots.map((x) => x.label).join() === '지금,4시간 뒤,8시간 뒤,12시간 뒤', '날씨 네 칸', JSON.stringify(slots));
  ok(slots.map((x) => x.temp).join() === '-5°,-1°,3°,7°' && slots.map((x) => x.word).join() === '맑음,구름,비,강풍', '기온과 한마디', JSON.stringify(slots));
  ok(F.weatherSlots(null, now).length === 0 && F.weatherSlots({ temp: 1, weatherCode: 0, hourly: [] }, now).slice(1).every((x) => x.temp === '—'), '날씨가 없거나 예보가 비어도 안 터진다');
  ok(F.byeLine({ weatherCode: 73 }, now) === '눈길 살펴 가십시오.' && F.byeLine({ weatherCode: 63 }, now) === '빗길 살펴 가십시오.' && F.byeLine({ weatherCode: 45 }, now) === '안갯길 살펴 가십시오.' && F.byeLine({ weatherCode: 0, windSpeed: 13 }, now) === '바람이 셉니다. 살펴 가십시오.', '날씨에 따른 둘째 줄');
  ok(F.byeLine(null, now) === '부두에 날이 밝았습니다. 살펴 가십시오.' && F.byeLine(null, T('2027-01-02T23:00:00')) === '밤늦도록 애쓰셨습니다. 살펴 가십시오.', '날씨가 없으면 시각에 따른 둘째 줄');
  const snap = F.farewellSnapshot({ name: '홍길동', role: '검수', workChoice: { mode: 'work', voyageKey: 'AB_1E', equip: '3호기' }, route: { name: 'voyage', voyageKey: 'AB_1E', mode: 'loading' }, voyages: { AB_1E: { info: { vsl: '견본호' } } }, lastPlace: null, loginAt: 5, now });
  ok(snap.ship === '견본호' && snap.equip === '3호기' && snap.mode === '선적' && snap.loginAt === 5 && snap.logoutAt === now, '지우기 전 사본 — 배·선적·호기·로그인 때', JSON.stringify(snap));
  const view = F.farewellSnapshot({ name: '홍길동', role: '수석', workChoice: { mode: 'view', voyageKey: '' }, route: { name: 'home' }, voyages: {}, lastPlace: null, loginAt: 0, now });
  ok(!view.ship && !view.equip && !view.mode, '조회만이면 배·호기를 적지 않는다');
}

// ─── ③ 실제 App 의 로그아웃 ───────────────────────────────────
async function buildApp() {
  const out = path.join(TMP, 'app.js');
  const wrap = path.join(TMP, 'fb.js');
  fs.writeFileSync(wrap, `export * from ${JSON.stringify(STUB)};
import { update as up0 } from ${JSON.stringify(STUB)};
export async function update(r, p) { (window.__writes = window.__writes || []).push([r.path, JSON.parse(JSON.stringify(p))]); await up0(r, p); }
`);
  await esbuild.build({
    stdin: { contents: `import React from 'react'; import { createRoot } from 'react-dom/client'; import App from './src/App.jsx'; window.__mount = () => createRoot(document.getElementById('root')).render(<App/>);`, resolveDir: ROOT, loader: 'jsx' },
    bundle: true, format: 'iife', outfile: out, jsx: 'automatic', logLevel: 'error', absWorkingDir: ROOT, nodePaths: [path.join(ROOT, 'node_modules')],
    loader: { '.js': 'jsx', '.png': 'dataurl', '.json': 'json', '.css': 'empty', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl' }, external: ['fs', 'path', 'url'],
    define: { global: 'window', 'process.env.NODE_ENV': '"development"', 'import.meta.env': '{}' },
    alias: { 'firebase/app': STUB, 'firebase/database': wrap, 'firebase/storage': STUB, 'pdfjs-dist/build/pdf': path.join(ROOT, 'tools/stub_pdfjs.js') },
  });
  return fs.readFileSync(out, 'utf8');
}
const VK = 'ABCD_1E';
const GEN = '최관식', GEN2 = '장문영';
const kst = () => new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
const newDb = () => ({ voyages: { [VK]: { info: { vsl: '견본호', voyage: '1E' } } }, inspectors: { [GEN2]: { loggedIn: false } }, admin_guard: { admins: { 김성일: { at: 1 } } } });
const choiceOf = (name) => JSON.stringify({ name, ymd: kst(), mode: 'work', voyageKey: VK, equip: '1호기', shift: '', offShift: false, at: Date.now() });

let SRC = '';
async function boot(db, store = { ls: {}, ss: {} }, { noCtrl, weather = 'hang' } = {}) {
  const errors = [];
  const vc = new VirtualConsole(); vc.on('jsdomError', (e) => errors.push(String((e && e.message) || e)));
  const W = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { url: 'https://smoke.test/#/login', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc }).window;
  for (const [k, v] of Object.entries(store.ls)) W.localStorage.setItem(k, v);
  for (const [k, v] of Object.entries(store.ss)) W.sessionStorage.setItem(k, v);
  W.__memdb = db; W.__writes = []; W.__weather = [];
  W.fetch = (u) => {
    if (/open-meteo/.test(String(u))) return weather === 'fail' ? Promise.reject(new Error('offline')) : new Promise((res) => W.__weather.push((j) => res({ ok: true, json: () => Promise.resolve(j) })));
    const keys = /\/voyages\.json\?shallow=true/.test(String(u));
    const j = () => Promise.resolve(keys ? Object.fromEntries(Object.keys(db.voyages).map((k) => [k, true])) : null);
    return Promise.resolve({ ok: keys, status: keys ? 200 : 404, json: j, text: () => Promise.resolve('') });
  };
  W.AbortSignal.timeout = () => undefined;
  W.__GM_GUARD_LOCAL__ = guardLocal(() => W.__memdb.admin_guard || {}, () => {}, () => Object.keys(W.__memdb));
  W.scrollTo = () => {}; W.alert = (m) => { errors.push('alert: ' + m); }; W.confirm = () => true;
  W.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  W.ResizeObserver = W.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  W.Element.prototype.scrollIntoView = () => {};
  Object.assign(W.HTMLMediaElement.prototype, { play: () => Promise.resolve(), pause() {}, load() {} });   // 연말 카드의 소리 — jsdom 에는 없다
  if (!W.crypto.subtle) Object.defineProperty(W, 'crypto', { value: crypto.webcrypto, configurable: true });
  W.console.log = W.console.warn = W.console.info = () => {};
  W.console.error = (...a) => { errors.push(a.map(String).join(' ').slice(0, 300)); };
  const vid = video();
  Object.defineProperty(W.HTMLIFrameElement.prototype, 'contentWindow', { configurable: true, get() { return this.hasAttribute('data-portshow-frame') ? vid : null; } });
  if (!noCtrl) W.eval(CTRL);
  W.eval(SRC); W.__mount();
  await sleep(150);
  return { W, errors, vid, db };
}
const dump = (W) => ({ ls: Object.fromEntries(Object.keys(W.localStorage).map((k) => [k, W.localStorage.getItem(k)])), ss: Object.fromEntries(Object.keys(W.sessionStorage).map((k) => [k, W.sessionStorage.getItem(k)])) });
const $ = (d, q) => d.W.document.querySelector(q);
const $$ = (d, q) => [...d.W.document.querySelectorAll(q)];
const text = (d) => d.W.document.body.textContent;
const btn = (d, t) => $$(d, 'button').find((b) => b.textContent.trim() === t);
async function nameLine(d, name) {
  d.W.sessionStorage.setItem(`gm_admin_session_ok:${name}`, '1');   // 비밀번호는 이 시험의 대상이 아니다
  d.W.localStorage.setItem('tallyone_work_choice', choiceOf(name));   // 오늘 고른 배가 있는 검수원 — 배 고르는 단계는 이 시험의 대상이 아니다
  const input = $$(d, 'input[placeholder="목록에 없으면 이름 입력"]').pop();
  Object.getOwnPropertyDescriptor(d.W.HTMLInputElement.prototype, 'value').set.call(input, name);
  input.dispatchEvent(new d.W.Event('input', { bubbles: true })); await sleep(60);
  btn(d, '선택').click(); await sleep(80);
  $$(d, 'button').find((b) => b.textContent.includes('님으로 시작')).click(); await sleep(400);
}
//  헤더 ⋮ → 로그아웃 → 확인 창의 [로그아웃]. 확인 단추를 돌려준다(두 번 누르기 시험).
async function askLogout(d) {
  let item = $$(d, 'button').find((b) => b.textContent.trim() === '로그아웃');
  if (!item) { for (const b of $$(d, 'header button').reverse()) { b.click(); await sleep(60); item = $$(d, 'button').find((x) => x.textContent.trim() === '로그아웃'); if (item) break; } }
  if (!item) throw new Error('로그아웃 항목을 못 찾음 ' + text(d).slice(0, 300));
  item.click(); await sleep(120);
  const yes = $$(d, 'button').filter((b) => b.textContent.trim() === '로그아웃').pop();
  if (!yes) throw new Error('확인 단추 없음');
  return yes;
}
async function loggedIn(db, opts, name = GEN) {
  const d = await boot(db, { ls: { tallyone_work_choice: choiceOf(name), t1_scr_find: '1', gmCardSeen: JSON.stringify({ new2027: { cone: 1 }, bye2026: { cone: 1 } }) }, ss: {} }, opts);   // 돌아오기와 찾기를 켠 폰 — 마지막 자리가 실제로 생긴다
  await nameLine(d, name);
  if (!$(d, 'header')) throw new Error('로그인 못 함 ' + d.errors.join(' | ').slice(0, 400) + ' ' + text(d).slice(0, 300));
  const skip = $(d, '[data-portshow="intro"] [data-portshow-skip]');   // 시작 영상이 아직 떠 있으면 한 번 눌러 걷는다
  if (skip) { skip.click(); await sleep(300); }
  return d;
}
const marks = (d, name) => d.W.__writes.filter(([p, v]) => p === `inspectors/${name}` && v.loggedIn === false).length;
const cleared = (d) => {
  const ls = d.W.localStorage;
  return ['master_active_inspector_v1', 'gm_login_time', 'gm_login_inspector', 'gm_equip_no', 'tallyone_work_choice', 't1_lastPlace', 'gm_equip_picks'].filter((k) => { const v = ls.getItem(k); return v !== null && v !== '' && v !== '""'; });
};
const WEATHER = () => ({ current: { temperature_2m: -3, weather_code: 71, wind_speed_10m: 2, precipitation: 0, relative_humidity_2m: 50, time: '' },
  hourly: { time: Array.from({ length: 13 }, (_, i) => new Date(Date.now() + (9 + i) * 3600000).toISOString().slice(0, 13) + ':00'), temperature_2m: Array(13).fill(-3), weather_code: Array(13).fill(1), precipitation: Array(13).fill(0), wind_speed_10m: Array(13).fill(2) } });

async function app() {
  console.log('■ 실제 App 로그아웃');
  SRC = await buildApp();

  //  시작 — 자료가 오면 App 이 영상에 알린다
  let db = newDb();
  let d = await boot(db);
  ok(!!$(d, '[data-portshow="intro"]'), 'App 을 새로 열면 시작 영상 자리');
  frameOf(d.W).dispatchEvent(new d.W.Event('load'));
  await sleep(2400);
  ok(count(d.vid, 'data') === 1, '자료를 다 읽으면 App 이 자료다왔음 을 부른다', JSON.stringify(d.vid.calls));
  d.W.close();

  //  이름 줄의 등 — 고른 사람만 켜진다
  const two = newDb(); for (const n of [GEN, GEN2]) two.inspectors[n] = { name: n, loggedIn: true, lastActive: Date.now() };
  d = await boot(two);
  const rows = () => $$(d, '[data-login-names] button[aria-pressed]');
  for (let i = 0; i < 100 && rows().length < 2; i++) await sleep(100);   // 바쁜 기계 — 명단이 그려질 때까지 기다린다(최대 10초)
  ok(rows().length >= 2 && $$(d, '.gm-bulb').length === rows().length && $$(d, '.gm-bulb.gm-lit').length === 0, '고르기 전에는 켜진 등이 없다', `${rows().length}·${$$(d, '.gm-bulb.gm-lit').length}`);
  rows()[1]?.click(); await sleep(80);
  ok($$(d, '.gm-bulb.gm-lit').length === 1 && !!rows()[1]?.querySelector('.gm-bulb.gm-lit'), '고른 사람의 등 하나만 켜진다', String($$(d, '.gm-bulb.gm-lit').length));
  d.W.close();

  //  그날 첫 로그인 — 날씨 답이 오기 전에 로그아웃하면 늦은 답이 인사 창을 띄우지 않는다
  db = newDb(); d = await loggedIn(db);
  ok(d.W.__weather.length === 1, '로그인 때 부른 날씨가 아직 안 왔다', String(d.W.__weather.length));
  (await askLogout(d)).click(); await sleep(100);
  d.W.__weather.splice(0).forEach((f) => f(WEATHER())); await sleep(150);
  ok(!!$(d, '[data-farewell]') && !btn(d, '시작하기') && !text(d).includes('환영합니다'), '로그아웃 뒤에 온 날씨로 «환영합니다» 창이 뜨지 않는다');
  d.W.close();
  db = newDb(); d = await loggedIn(db);
  d.W.__weather.splice(0).forEach((f) => f(WEATHER())); await sleep(150);
  ok(!!btn(d, '시작하기'), '로그인해 있으면 같은 답으로 인사 창이 뜬다(위 단언의 대조)');
  d.W.close();

  //  로그인 시각 — 새 판 새로고침으로 저절로 이어지면 앞의 시각, 손으로 로그인하면 새로
  const old = String(Date.now() - 5 * 3600000);
  const kept0 = { tallyone_work_choice: choiceOf(GEN), gm_login_time: old, gm_login_inspector: GEN };
  d = await boot(newDb(), { ls: kept0, ss: { gm_update_resume: JSON.stringify({ inspector: GEN, hash: '#/', at: Date.now() }) } });
  await sleep(400);
  ok(!!$(d, 'header') && d.W.localStorage.getItem('gm_login_time') === old, '저절로 이어진 로그인은 앞의 로그인 시각을 지킨다', `${!!$(d, 'header')} ${d.W.localStorage.getItem('gm_login_time')} ${old}`);
  d.W.close();
  d = await boot(newDb(), { ls: kept0, ss: {} });
  await nameLine(d, GEN);
  ok(Number(d.W.localStorage.getItem('gm_login_time')) > Number(old) + 4 * 3600000, '손으로 다시 로그인하면 새 시각', d.W.localStorage.getItem('gm_login_time'));
  d.W.close();

  //  로그아웃 — 지우기 먼저, 그 뒤 영상, 그 뒤 마침 화면
  db = newDb(); d = await loggedIn(db);
  ok(!!d.W.localStorage.getItem('t1_lastPlace'), '로그아웃 앞에 마지막 자리가 있다');
  let yes = await askLogout(d);
  d.W.__writes.length = 0;
  yes.click(); yes.click();
  await sleep(120);
  ok(marks(d, GEN) === 1, '서버 표시는 영상 앞에 한 번(두 번 눌러도)', String(marks(d, GEN)));
  ok(cleared(d).length === 0, '기기의 배·호기·마지막 자리·이름을 영상 앞에 지운다', cleared(d).join());
  ok(d.W.location.hash === '#/login' && !$(d, 'header'), '화면은 이미 이름 고르는 쪽');
  ok($$(d, '[data-portshow="outro"]').length === 1, '종료 영상 한 장');
  ok($$(d, '[data-farewell]').length === 1, '영상 밑에 마침 화면 한 장');
  const who = (($(d, '[data-farewell]') || {}).textContent) || '';
  ok(who.includes(GEN) && who.includes('수고하셨습니다') && who.includes('견본호') && who.includes('1호기'), '지우기 전에 떠 둔 이름·배·호기를 그린다', who.slice(0, 200));
  ok(who.includes('로그아웃 완료'), '날씨를 기다리지 않는다 — [로그아웃 완료] 가 벌써 있다');
  ok($$(d, '[data-farewell-slot]').length === 0 && d.W.__weather.length >= 1, '날씨는 뒤에서 받는 중');
  d.W.__weather.splice(0).forEach((f) => f(WEATHER())); await sleep(100);
  ok($$(d, '[data-farewell-slot]').length === 4 && text(d).includes('눈길 살펴 가십시오.'), '늦게 온 날씨가 네 칸과 둘째 줄을 채운다', String($$(d, '[data-farewell-slot]').length));
  frameOf(d.W, 'outro')?.dispatchEvent(new d.W.Event('load')); await sleep(50);
  ok(d.vid.calls.some((c) => c[0] === 'start' && c[1] === 'outro'), '영상시작("outro")');
  await sleep(500); d.vid.fire('영상끝'); await sleep(400);
  ok(!$(d, '[data-portshow]') && !!$(d, '[data-farewell]'), '영상이 끝나면 마침 화면에서 멈춘다');
  ok(/1[45]초 뒤 저절로 닫힙니다/.test(text(d)), '15초 세기', (text(d).match(/\d+초 뒤[^.]*/) || [''])[0]);
  $(d, '[data-farewell-done]').click(); await sleep(100);
  ok(!!$(d, '[data-farewell].gm-leaving') && !!$$(d, 'input[placeholder="목록에 없으면 이름 입력"]').length, '[로그아웃 완료] → 이름 고르는 화면 위에서 흐려진다');
  await sleep(450);
  ok(!$(d, '[data-farewell]') && !!$$(d, 'input[placeholder="목록에 없으면 이름 입력"]').length, '[로그아웃 완료] → 이름 고르는 화면');

  //  바로 다음 사람
  await nameLine(d, GEN2);
  d.W.__weather.splice(0).forEach((f) => f(WEATHER())); await sleep(60);
  ok(!$(d, '[data-farewell]') && !$(d, '[data-portshow]') && d.W.localStorage.getItem('master_active_inspector_v1') === GEN2, '바로 다음 사람 로그인 — 앞 사람 화면이 남지 않고 그대로 들어간다', d.errors.join('|').slice(0, 200));
  d.W.close();

  //  로그아웃 도중 앱이 꺼짐
  db = newDb(); d = await loggedIn(db);
  (await askLogout(d)).click(); await sleep(40);
  const kept = dump(d.W); d.W.close();
  ok(db.inspectors[GEN].loggedIn === false, '꺼지기 전에 서버 표시는 벌써 갔다');
  d = await boot(db, kept);
  ok(!$(d, 'header') && !$(d, '[data-farewell]') && !kept.ls.gm_login_time && !kept.ls.gm_equip_no && !kept.ls.tallyone_work_choice && !kept.ss.gm_update_resume, '다시 열면 이름 고르는 화면 — 앞 로그인이 남지 않는다');
  d.W.close();

  //  뒤로 가기
  db = newDb(); d = await loggedIn(db, { weather: 'fail' });
  (await askLogout(d)).click(); await sleep(150);
  ok(!!$(d, '[data-farewell]'), '날씨를 못 받아도 마침 화면');
  d.W.history.back(); await sleep(500);
  ok(!$(d, '[data-farewell]') && !$(d, '[data-portshow]') && !$(d, 'header') && !!$$(d, 'input[placeholder="목록에 없으면 이름 입력"]').length, '뒤로 가기 → 영상까지 걷고 이름 고르는 화면', d.W.location.hash);
  d.W.close();

  //  두 번 누름 — 확인 단추의 둘째 손이 [로그아웃 완료] 에 닿아도 닫지 않는다 · 15초면 저절로 닫힌다
  db = newDb(); d = await loggedIn(db, { noCtrl: true, weather: 'fail' });
  (await askLogout(d)).click(); await sleep(60);
  ok(!!$(d, '[data-farewell]') && !$(d, '[data-portshow]'), '영상 틀이 없어도 로그아웃과 마침 화면은 된다');
  { const r = await loggedIn(newDb(), { noCtrl: true, weather: 'fail' }); (await askLogout(r)).click(); await sleep(700);
    r.W.matchMedia = (q) => ({ matches: /reduce/.test(q), addEventListener() {}, removeEventListener() {} });
    $(r, '[data-farewell-done]').click(); await sleep(60);
    ok(!$(r, '[data-farewell]'), '움직임 줄이기 — 마침 화면도 흐림 없이 바로 넘어간다'); r.W.close(); }
  $(d, '[data-farewell-done]').click(); await sleep(60);
  ok(!!$(d, '[data-farewell]'), '뜨자마자 온 둘째 손은 먹는다');
  const RealNow = d.W.Date.now; d.W.Date.now = () => RealNow() + 16000; await sleep(800);
  ok(!$(d, '[data-farewell]'), '15초 뒤 저절로 닫힌다');
  d.W.Date.now = RealNow;
  await nameLine(d, GEN2);
  ok(!!$(d, 'header'), '영상 틀이 없어도 로그인은 된다', d.errors.join('|').slice(0, 200));
  d.W.close();
}

// ─── ④ 딸린 파일 ──────────────────────────────────────────────
function files() {
  console.log('■ 딸린 파일');
  const show = read('public/portshow.html');
  ok(show.length > 0 && show.length <= 150 * 1024, 'portshow.html 150KB 안', String(show.length));
  ok(['영상시작', '자료다왔음', '건너뛰기', '영상끝', 'prefers-reduced-motion'].every((k) => show.includes(k)), 'portshow.html 약속한 이름');
  ok(!/(src|href)\s*=\s*["']https?:|url\(\s*["']?https?:/.test(show), 'portshow.html 바깥 자원 0');
  const sw = read('public/sw.js');
  ok(/portshow\.html/.test(sw), '서비스워커가 portshow.html 을 미리 받는다');
  ok(!fs.existsSync(path.join(ROOT, 'public/intro.html')) && !fs.existsSync(path.join(ROOT, 'intro.html')), '낡은 intro.html 은 걷었다');
  ok(!/intro\.html/.test(read('src/components/GreetingModal.jsx') + read('src/App.jsx')), 'intro.html 을 부르는 곳 0');
}
async function swRules() {
  const vm = require('vm');
  const src = read('public/sw.js');
  const handlers = {}, store = { './portshow.html': { tag: 'cachedShow' }, './index.html': { tag: 'cachedIndex' } };
  const self = { location: { origin: 'https://x.test' }, addEventListener: (t, f) => { handlers[t] = f; }, __NET_WAIT_MS: 30, clients: { claim() {}, matchAll: async () => [] }, registration: {} };
  const run = (fetchImpl, map) => {
    const caches = { match: async (req) => map[typeof req === 'string' ? req : req.url], open: async () => ({ put: async () => {} }), keys: async () => [] };
    vm.runInNewContext(src, { self, caches, fetch: fetchImpl, URL, console: { info() {}, warn() {} }, setTimeout, clearTimeout, Promise, Response: class { constructor(b, o) { this.status = (o || {}).status; this.tag = 'empty'; } } });
    return new Promise((res) => handlers.fetch({ request: { method: 'GET', mode: 'navigate', url: 'https://x.test/portshow.html?v=outro&bar=0' }, respondWith: (p) => res(p) }));
  };
  let r = await run(async () => { throw new Error('offline'); }, store);
  ok(r && r.tag === 'cachedShow', '끊긴 곳 — 영상 자리는 미리 받은 portshow.html', JSON.stringify(r));
  r = await run(async () => { throw new Error('offline'); }, { './index.html': { tag: 'cachedIndex' } });
  ok(r && r.tag === 'empty', '저장본이 없으면 빈 답 — 영상 자리에 앱(index.html)이 뜨지 않는다', JSON.stringify(r));
}

(async () => {
  controller();
  placing();
  await words();
  files();
  await swRules();
  await app();
  console.log(`27.01.006 영상 틀·로그아웃 — 통과 ${pass} · 실패 ${fail}`);
  fs.rmSync(TMP, { recursive: true, force: true });
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.log('실패 — 연막이 끝까지 못 돌았다 · ' + (e && e.stack || e)); process.exit(1); });
