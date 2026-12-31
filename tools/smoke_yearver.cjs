// 새해 번호 연막 — 내부 번호는 «해.달.세자리», 화면은 «해.달», 업데이트 배너는 내부 번호가 다르면 뜨고 같으면 안 뜬다.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');
const root = process.argv[2] || path.join(__dirname, '..');
const esb = require(path.join(root, 'node_modules/esbuild'));
const { JSDOM } = require(path.join(root, 'node_modules/jsdom'));
const { verGe, curVer, noteVer } = require('./verGe.cjs');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let bad = 0;
const ok = (c, name, extra) => { if (c) console.log('  ✓ ' + name); else { bad++; console.log('  ✗ ' + name + (extra !== undefined ? ' — ' + JSON.stringify(extra) : '')); } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const THIRD = /(?<![\d.])\d{2}\.\d{2}\.\d{3}(?!\d)/;   // 화면에 보이면 안 되는 셋째 덩어리
const bundle = (entry, extra = {}) => esb.build({ stdin: { contents: entry, resolveDir: root, loader: 'js' }, bundle: true, write: false, logLevel: 'error',
  platform: 'node', format: 'cjs', jsx: 'automatic', loader: { '.js': 'jsx', '.png': 'dataurl', '.json': 'json', '.css': 'empty', '.webp': 'dataurl' },
  define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, ...extra }).then((r) => r.outputFiles[0].text);
const load = (code, ctx = {}) => { const m = { exports: {} }; vm.runInNewContext(code, { module: m, exports: m.exports, require, console, setTimeout, clearTimeout, setInterval, clearInterval, URL, ...ctx }); return m.exports; };

(async () => {
  console.log('[1] 연막 도우미 — 옛 번호와 새 번호를 숫자로 견준다');
  const order = ['4.08-01', '4.09', '4.10', '5.02-04', '5.85-06', '27.01.001', '27.01.002', '27.02.001', '28.01.001'];
  const wrong = [];
  order.forEach((a, i) => order.forEach((b, j) => { if (verGe(a, b) !== (i >= j) || verGe('TallyOne ' + a, b) !== (i >= j)) wrong.push(a + ' ≥ ' + b); }));
  ok(!wrong.length, order.join(' < '), wrong.slice(0, 5));
  ok(!verGe('X-RAY', '4.09') && !verGe('', '4.09') && !verGe('27.01.1', '4.09') && !verGe('TallyOne 27.01.001 덧글', '4.09'), '번호 꼴이 아니면 «이상» 이 아니다');

  console.log('[2] 줄이는 셈 한 벌(src/verShort.js)');
  const { shortVer } = await import(path.join(root, 'src/verShort.js'));
  const cases = [['TallyOne 27.01.001', 'TallyOne 27.01'], ['27.12.999', '27.12'], ['TallyOne 28.01.001', 'TallyOne 28.01'], ['TallyOne 5.85-06', 'TallyOne 5.85-06'], ['5.85', '5.85'], ['4.16', '4.16'], ['TallyOne 27.01', 'TallyOne 27.01'], ['', ''], [undefined, ''], ['ConeOne 3.17-02 · TallyOne 27.01.001', 'ConeOne 3.17-02 · TallyOne 27.01']];
  const miss = cases.filter(([i, o]) => shortVer(i) !== o);
  ok(!miss.length, '새 번호만 앞 두 덩어리 · 옛 번호는 그대로', miss.map(([i]) => [i, shortVer(i)]));

  ok(!/\(\?<[=!]/.test(rd('src/verShort.js').replace(/\/\/[^\n]*/g, '')), '뒤돌아보기 정규식 없음(옛 아이폰이 앱을 못 읽는다)');
  console.log('[3] 단일 소스와 맞춤');
  const utils = rd('src/utils.js'), sw = rd('public/sw.js'), cone = rd('public/cone.html'), build = rd('build.sh');
  const ver = curVer(utils);
  const note = (utils.match(/^export const APP_NOTE = '([^']*)'/m) || [])[1] || '';
  ok(/^TallyOne \d{2}\.\d{2}\.\d{3}$/.test(ver) && verGe(ver, '27.01.001'), 'APP_VERSION 은 «TallyOne 해.달.세자리»', ver);
  ok((sw.match(/^const VERSION = '([^']*)';/m) || [])[1] === ver, 'sw.js VERSION = APP_VERSION(내부 번호 그대로)');
  ok((sw.match(/^const NOTE = '([^']*)';/m) || [])[1] === note, 'sw.js NOTE = APP_NOTE');
  ok((cone.match(/^window\.__APPV='([^']*)'/m) || [])[1] === ver, 'cone.html __APPV = APP_VERSION(캐시 열쇠는 내부 번호)');
  ok((cone.match(/^window\.__APPSHOW='([^']*)'/m) || [])[1] === shortVer(ver), 'cone.html __APPSHOW = 줄인 번호', shortVer(ver));
  ok(!THIRD.test(note) && (!noteVer(note) || !/\.\d{3}$/.test(noteVer(note))), '배너 글(APP_NOTE)에 셋째 덩어리가 없다', note);
  if (ver === 'TallyOne 27.01.001') ok(/^27\.01 /.test(note) && (note.match(/[.!?](\s|$)/g) || []).length <= 2 && !/['|&\/]/.test(note) && note.length < 120, '27.01.001 의 APP_NOTE — «27.01 » 두 문장 이내', note);

  console.log('[4] build.sh — 뽑은 번호의 꼴 검사와 콘앱 화면 번호 맞춤');
  const rx = (build.match(/echo "\$APPVER" \| grep -qE "([^"]+)"/) || [])[1];
  const passes = (s) => { try { execFileSync('grep', ['-qE', rx], { input: s + '\n' }); return true; } catch (e) { return false; } };
  const yes = [ver, 'TallyOne 27.01.001', 'TallyOne 27.12.999', 'TallyOne 28.01.001', 'TallyOne 5.85-06', 'TallyOne 5.85'];
  const no = ['X-RAY', '', 'TallyOne', 'TallyOne 27.01', 'TallyOne 27.13.001', 'TallyOne 27.00.001', 'TallyOne 27.01.000', 'TallyOne 27.01.01', 'TallyOne 27.01.0001', 'TallyOne 27.01.001-02', '27.01.001'];
  ok(!!rx && yes.every(passes), 'build.sh 가 새 번호를 받는다', yes.filter((s) => !rx || !passes(s)));
  ok(!!rx && !no.some(passes), '엉뚱한 글은 멈춘다', no.filter((s) => rx && passes(s)));
  const sync = (build.match(/^\s*APPSHOW=\$\([\s\S]*?sed -i[^\n]*__APPSHOW[^\n]*/m) || [])[0];
  let synced = '';
  if (sync) {
    const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'yv-'));
    fs.mkdirSync(path.join(tmp, 'public')); fs.mkdirSync(path.join(tmp, 'src'));
    fs.copyFileSync(path.join(root, 'src/verShort.js'), path.join(tmp, 'src/verShort.js'));
    fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
    fs.writeFileSync(path.join(tmp, 'public/cone.html'), "window.__APPSHOW='옛것';\n");
    try { execFileSync('bash', ['-ec', 'APPVER="TallyOne 27.02.007"\n' + sync], { cwd: tmp, stdio: 'pipe' }); synced = fs.readFileSync(path.join(tmp, 'public/cone.html'), 'utf8'); } catch (e) { synced = String(e.stderr || e); }
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  ok(synced === "window.__APPSHOW='TallyOne 27.02';\n", '다음 판에서도 build.sh 가 콘앱 화면 번호를 같은 셈으로 맞춘다', synced);

  console.log('[5] 콘앱 머리 줄');
  const lines = [/^window\.__APPV='[^\n]*/m, /^window\.__APPSHOW='[^\n]*/m, /^window\.__CONEV='[^\n]*/m, /^try\{ var _vb=document\.getElementById\('coneVerBig'\)[^\n]*/m].map((r) => (cone.match(r) || [''])[0]);
  const el = { textContent: '' };
  const cw = {}; vm.runInNewContext(lines.join('\n'), { window: cw, document: { getElementById: () => el } });
  ok(el.textContent === `${cw.__CONEV} · ${shortVer(ver)}` && !THIRD.test(el.textContent), '머리 = 콘앱 판 · 줄인 검수앱 판', el.textContent);

  console.log('[6] 업데이트 배너(실제 렌더 · 가짜 서비스워커)');
  const stub = { name: 'stub', setup(b) {
    b.onResolve({ filter: /(\/utils\.js|\/staffList\.js|\/adminGuard\.js|\/updateResume\.js)$/ }, (a) => (a.importer.startsWith(path.join(root, 'src')) ? { path: path.basename(a.path), namespace: 'stub' } : null));
    b.onLoad({ filter: /.*/, namespace: 'stub' }, (a) => ({ contents: {
      'utils.js': 'export const APP_VERSION = globalThis.__CUR;', 'staffList.js': 'export const isChief = () => false;',
      'adminGuard.js': 'export const isOwnerName = () => false;', 'updateResume.js': 'export const stashForUpdate = () => {};' }[a.path], loader: 'js' }));
  } };
  const ui = await esb.build({ stdin: { contents: "import React from 'react'; import { createRoot } from 'react-dom/client'; import U from './src/components/UpdatePrompt.jsx'; window.__mount = () => { const h = document.createElement('div'); document.body.appendChild(h); const r = createRoot(h); r.render(React.createElement(U, {})); return () => { r.unmount(); h.remove(); }; };", resolveDir: root, loader: 'jsx' },
    bundle: true, write: false, format: 'iife', platform: 'browser', jsx: 'automatic', loader: { '.js': 'jsx' }, logLevel: 'error', plugins: [stub], define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' } }).then((r) => r.outputFiles[0].text);
  //  배너 전환 시험의 글은 표지 없는 고정 글 — 지금 APP_NOTE 를 쓰면 «[관리]»·«[수석]» 판에서 배너가 가려져 거짓 실패한다(가리는 판정은 updateAudience 연막 몫).
  const BANNER_NOTE = '연막 — 새 판 시험 글입니다.';
  async function banner(cur, next) {
    const d = new JSDOM('<!doctype html><body></body>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
    const w = d.window; w.__CUR = 'TallyOne ' + cur;
    const posted = [];
    w.MessageChannel = class { constructor() { const p1 = { onmessage: null }; this.port1 = p1; this.port2 = { postMessage: (x) => setTimeout(() => p1.onmessage && p1.onmessage({ data: x }), 0) }; } };
    const sww = { state: 'installed', addEventListener() {}, postMessage(m, ports) { posted.push(m.type); if (m.type === 'GET_VERSION' && ports && ports[0]) ports[0].postMessage({ version: 'TallyOne ' + next, note: BANNER_NOTE }); } };
    Object.defineProperty(w.navigator, 'serviceWorker', { configurable: true, value: { controller: {}, addEventListener() {}, removeEventListener() {}, register: async () => ({ waiting: sww, installing: null, addEventListener() {}, update: async () => {} }) } });
    w.fetch = () => Promise.resolve({ text: () => Promise.resolve(`const VERSION = 'TallyOne ${next}';`) });
    w.eval(ui);
    const un = w.__mount(); await wait(120);
    const b = w.document.querySelector('[data-update-banner]');
    const out = { shown: !!b, text: b ? b.textContent : '', posted };
    un(); w.close(); return out;
  }
  for (const [cur, next, show] of [['5.85-06', '27.01.001', '27.01'], ['27.01.001', '27.01.002', '27.01'], ['27.01.002', '27.02.001', '27.02'], ['27.12.999', '28.01.001', '28.01']]) {
    const r = await banner(cur, next);
    ok(r.shown && r.text.includes('새 버전 출시 — ' + show) && !THIRD.test(r.text), `${cur} → ${next} 배너가 뜨고 «${show}» 만 보인다`, r);
  }
  for (const same of ['27.01.001', '27.01.002', '5.85-06']) {
    const r = await banner(same, same);
    ok(!r.shown && r.posted.includes('SKIP_WAITING'), `${same} 같은 판은 배너 없음(조용히 넘김)`, r);
  }

  console.log('[7] 눈에 보이는 자리');
  const uses = (file, rxs) => { const s = rd(file); return rxs.filter((r) => !r.test(s)).map(String); };
  for (const [file, rxs] of [
    ['src/pages/LoginPage.jsx', [/shortVer\(APP_VERSION\)/]],
    ['src/components/Header.jsx', [/const verShort = shortVer\(APP_VERSION\)/, /title=\{shortVer\(APP_VERSION\)\}/]],
    ['src/board2/HeadBar.jsx', [/`TallyOne \$\{shortVer\(APP_VERSION\)\}`/, />\{shortVer\(APP_VERSION\)\.replace/]],
    ['src/new/VoyageNew.jsx', [/data-find-version="1">\{shortVer\(APP_VERSION\)\}/]],
    ['src/components/ClaudeMemoModal.jsx', [/\{' · '\}\{shortVer\(ver\)\}/, /appVersion: ver, kind/]],
    ['src/components/WrongAnswerModal.jsx', [/앱 \{shortVer\(APP_VERSION\)\} 자동 기록/, /appVersion: APP_VERSION,/]],
    ['src/components/UpdatePrompt.jsx', [/shortVer\(note\.v\)/]],
    ['src/pages/AuxPage.jsx', [/v\{shortVer\(f\.appVersion\) \|\| '-'\}/]],
    ['src/pages/ChiefDashboard.jsx', [/>v\{shortVer\(f\.appVersion\)\}</, /· v\$\{f\.appVersion \|\| '\?'\}/]],   // 복사해 넘기는 글은 내부 번호
    ['src/old/DataOld.jsx', [/\{shortVer\(rawMeta\.parserVersion\) \|\| '\?'\}/]],   // 분석에 쓴 앱 판(autoRegApi 가 APP_VERSION 을 싣는다)
    ['src/new/DataNew.jsx', [/\{shortVer\(rawMeta\.parserVersion\) \|\| '\?'\}/]],
  ]) { const m = uses(file, rxs); ok(!m.length, file, m); }
  ok(!/(title|data-app-version)=\{APP_VERSION\}|>\{APP_VERSION\}</.test(['src/components/Header.jsx', 'src/pages/LoginPage.jsx', 'src/new/VoyageNew.jsx', 'src/board2/HeadBar.jsx'].map(rd).join('\n')), '내부 번호를 그대로 그리는 곳이 없다');
  const lib = load(await bundle("export { generateIntroAnswer } from './src/nlSearch.js'; export { answerFeedback } from './src/chiefAnswers.js';"));
  const intro = lib.generateIntroAnswer('');
  ok(intro.includes(`(${shortVer(ver)})`) && !THIRD.test(intro), '미르 자기 소개', intro.split('\n')[1]);
  const fb = lib.answerFeedback({ a: { query: '질문 하나', appVersion: 'TallyOne 27.01.001' }, b: { query: '질문 둘', appVersion: 'TallyOne 5.85-06' } });
  ok(fb.includes('TallyOne 27.01') && fb.includes('TallyOne 5.85-06') && !THIRD.test(fb), '미르 오답 목록 — 새 번호는 줄이고 옛 기록은 그대로', fb);

  console.log('[8] 연말 인사 카드 — 날짜만 본다');
  const card = load(await bundle("export { cardIdAt } from './src/card/cardPeriod.js';"));
  const at = (s) => card.cardIdAt(Date.parse(s));
  ok(at('2026-12-31T23:59:59+09:00') === 'bye2026' && at('2027-01-01T00:00:00+09:00') === 'new2027', '12-31 23:59:59 송년 · 1-1 00:00:00 새해');
  ok(!/APP_VERSION|verShort|shortVer|utils\.js/.test(['cardPeriod.js', 'cardCore.js', 'cardView.js', 'cardServer.js', 'CardHost.jsx', 'coneCard.entry.js'].map((f) => rd('src/card/' + f)).join('\n')), '카드 부품은 판 번호를 읽지 않는다');

  if (bad) { console.log(`✗ 새해 번호 연막 ${bad}건 실패`); process.exit(1); }
  console.log('✓ 새해 번호 연막 통과'); process.exit(0);
})().catch((e) => { console.log('✗ 새해 번호 연막 오류 — ' + (e && e.stack || e)); process.exit(1); });
