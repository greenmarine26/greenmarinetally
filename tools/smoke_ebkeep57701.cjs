// 오류 화면이 로그인 이름을 맡기는 조건(5.77-01) 연막검사 — 멈춘 화면을 30분 넘게 두었으면 맡기지 않는다. 자동 로그아웃이 없는 사람(수석 — isChief)은 그대로.
//  크로뮴 없이 ErrorBoundary 를 node 에서 만들어 단추를 누른다. 바깥 요청은 막는다. 실 Firebase 에 쓰지 않는다.
//  실행 — node tools/smoke_ebkeep57701.cjs [저장소]
'use strict';
const path = require('path');
const ROOT = path.resolve(process.argv[2] || path.resolve(__dirname, '..'));
const esbuild = require(path.join(ROOT, 'node_modules/esbuild'));
const store = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), clear: () => m.clear() }; };
global.localStorage = store(); global.sessionStorage = store();
let reloads = 0;
const loc = { hash: '', reload() { reloads += 1; } };
global.window = { location: loc, history: { replaceState: (a, b, h) => { loc.hash = h; } }, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
global.document = { addEventListener() {}, querySelector() { return null; } };
try { Object.defineProperty(global, 'navigator', { value: { userAgent: 'node' }, configurable: true }); } catch (e) { /* */ }
global.fetch = () => Promise.reject(new Error('연막: 네트워크 없음'));
const RD = Date; let NOW = RD.parse('2026-12-26T12:00:00+09:00');
global.Date = class extends RD { constructor(...a) { if (a.length === 0) super(NOW); else super(...a); } static now() { return NOW; } };
let n = 0, bad = 0;
const ok = (name, c, d = '') => { n += 1; if (c) console.log('  ✔ ' + name); else { bad += 1; console.log('  ✘ ' + name + (d ? ' — ' + d : '')); } };

(async () => {
  console.warn = () => {}; console.error = () => {};
  const out = (await esbuild.build({ stdin: { contents: "export { default as EB } from './src/components/ErrorBoundary.jsx'; export { setLiveLogin } from './src/updateResume.js'; export { setServerRoles, setExecView } from './src/staffList.js';", resolveDir: ROOT, loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', loader: { '.js': 'jsx', '.json': 'json', '.png': 'dataurl' }, external: ['fs', 'path', 'url', 'firebase', 'firebase/*'], logLevel: 'error', absWorkingDir: ROOT })).outputFiles[0].text;
  const m = { exports: {} }; new Function('module', 'exports', 'require', out)(m, m.exports, require); const M = m.exports;
  M.setServerRoles({ 가수석: '수석검수', 나검수: '검수원', 다임원: '검수원' });
  M.setExecView({ 다임원: true });
  const find = (el, pred) => { if (!el || typeof el !== 'object') return null; if (Array.isArray(el)) { for (const x of el) { const f = find(x, pred); if (f) return f; } return null; } if (pred(el)) return el; return find(el.props && el.props.children, pred); };
  const text = (el) => (typeof el === 'string' ? el : Array.isArray(el) ? el.map(text).join('') : el && el.props ? text(el.props.children) : '');
  //  name 이 로그인한 채 멈추고 wait 분 뒤에 단추를 누른다 → { hash, stash }
  const run = (name, wait, button) => {
    sessionStorage.clear(); localStorage.clear(); loc.hash = '#/voyage/ABCD_1E'; reloads = 0; NOW = RD.parse('2026-12-26T12:00:00+09:00');
    localStorage.setItem('t1_newHome', '1');
    M.setLiveLogin(name);
    const b = new M.EB({ name: '앱 전체', reloadButton: true });
    b.setState = (s) => { Object.assign(b.state, s); };
    Object.assign(b.state, M.EB.getDerivedStateFromError(new Error('일부러 멈춤')));
    b.componentDidCatch(new Error('일부러 멈춤'), { componentStack: '' });
    NOW += wait * 60000;
    const btn = find(b.render(), (e) => e.type === 'button' && text(e) === button);
    if (!btn) return { missing: true };
    btn.props.onClick();
    return { hash: loc.hash, stash: JSON.parse(sessionStorage.getItem('gm_update_resume') || 'null'), reloads };
  };
  const BACK = '지금 화면으로 돌아가기';
  const kept = (r, name) => !r.missing && r.hash === '#/voyage/ABCD_1E' && !!r.stash && r.stash.inspector === name;
  const dropped = (r) => !r.missing && r.hash === '#/login' && !r.stash;
  let r = run('나검수', 29, BACK); ok('검수원 29분 — 이름과 보던 자리를 맡긴다', kept(r, '나검수'), JSON.stringify(r));
  r = run('나검수', 31, BACK); ok('검수원 31분 — 맡기지 않고 로그인 화면', dropped(r), JSON.stringify(r));
  r = run('가수석', 180, BACK); ok('수석 3시간 — 그대로 맡긴다', kept(r, '가수석'), JSON.stringify(r));
  r = run('다임원', 29, BACK); ok('임원 29분 — 맡긴다', kept(r, '다임원'), JSON.stringify(r));
  r = run('다임원', 31, BACK); ok('임원 31분 — 자동 로그아웃 대상이라 맡기지 않는다', dropped(r), JSON.stringify(r));
  {
    const rd = (f) => require('fs').readFileSync(path.join(ROOT, f), 'utf8');
    const app = rd('src/App.jsx'), eb = rd('src/components/ErrorBoundary.jsx');
    ok('자동 로그아웃(App.jsx)과 오류 화면이 같은 함수 noIdleLogout 으로 제외를 가른다', /if \(noIdleLogout\(inspector\)\) return;/.test(app) && /noIdleLogout\(/.test(eb) && !/isChief\(|isExecOnly\(/.test(eb));
  }
  r = run('나검수', 31, '앱 새로고침'); ok('검수원 31분 «앱 새로고침» — 로그인 화면 주소로 다시 연다(공용 PC 되살리기도 버린다)', dropped(r) && r.reloads === 1, JSON.stringify(r));
  r = run('나검수', 29, '앱 새로고침'); ok('검수원 29분 «앱 새로고침» — 앞 판 그대로', !r.missing && r.hash === '#/voyage/ABCD_1E' && r.reloads === 1, JSON.stringify(r));
  for (const btn of ['다시 시도', '홈으로 나가기']) { r = run('나검수', 31, btn); ok(`검수원 31분 «${btn}» — 로그인 화면 주소`, dropped(r), JSON.stringify(r)); }
  console.log(`\n오류 화면 이름 맡김 연막검사(5.77-01) — ${n}항 중 ${bad}건 실패`);
  if (bad) process.exit(1);
  console.log('✓ 통과');
})().catch((e) => { process.stdout.write(String(e && e.stack || e) + '\n'); process.exit(1); });
