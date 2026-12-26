// 5.55 연막검사 — 관리앱 덮어 띄우기(작업 화면 위 👑 → 관리앱 · 주소 그대로 · 작업 화면 언마운트 없음) · 뒤로가기 겹 한 벌 · 인원 관리·AI 검색 키 자리 옮김.
//   검수사 2026-12-14 «검수작업을 하다가 관리앱을 보려면 작업모드에서 나와야 하고 또다시 작업모드 설정을 해야 되는 불편함 때문이야» · «인원관리를 그곳에서 빼서 관리앱안에 넣어 주시면 됩니다» · «AI 검색키도 뺴야 합니다.»
//   ① 문지기 차례(모듈이 읽힐 때 · App 의 정적 import 줄기 안) ② 실소스 화면을 눌러 본다(jsdom · 메모리 DB) — 단추·뒤로가기·두 번 누름·겹 하나씩·소유자 아닌 사람 ③ 자리 옮긴 단추·안내 글·판 번호.
//   폭(360·412)과 실제 작업 화면 왕복은 jsdom 이 못 잰다(자리 계산 없음) — 여기서는 그 배선만 본다. 번들이 안 묶이면 실패다(건너뜀 없음).
//   실행 — TZ=Asia/Seoul node tools/smoke_ownerover555.cjs <repoRoot>
'use strict';
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
const path = require('path');
const fs = require('fs');
const root = path.resolve(process.argv[2] || process.cwd());
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const noCmt = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');
let n = 0, bad = 0;
const ok = (c, m, d) => { n++; console.log((c ? '  PASS ' : '  FAIL ') + m + (c || d === undefined ? '' : `\n        → ${String(typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 600)}`)); if (!c) bad++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 5000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (fn()) return true; } catch (e) { /* 아직 안 그려짐 — 다시 본다 */ } await wait(25); } return false; };
const OWNER = '김성일';

(async () => {
  const esb = require(path.join(root, 'node_modules/esbuild'));
  const { JSDOM } = require(path.join(root, 'node_modules/jsdom'));
  const LD = { '.js': 'jsx', '.jsx': 'jsx', '.png': 'dataurl', '.json': 'json', '.css': 'empty', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl' };

  // ───────────────────────── ① 문지기 차례
  console.log('[1] 뒤로가기 문지기는 어떤 화면보다 먼저 걸린다');
  const g = await esb.build({ entryPoints: [path.join(root, 'src/App.jsx')], bundle: true, write: false, metafile: true, packages: 'external', platform: 'browser', format: 'esm', outdir: path.join(root, 'zz_mem_only'), logLevel: 'silent', loader: LD, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' } });
  const inp = g.metafile.inputs, appKey = Object.keys(inp).find((k) => /(^|\/)src\/App\.jsx$/.test(k)), bhKey = Object.keys(inp).find((k) => /(^|\/)src\/backHandler\.js$/.test(k));
  const seen = new Set([appKey]), q = [appKey];
  while (q.length) for (const im of (inp[q.shift()] || { imports: [] }).imports) if (im.kind === 'import-statement' && !im.external && !seen.has(im.path)) { seen.add(im.path); q.push(im.path); }
  ok(appKey && bhKey && seen.has(bhKey), 'backHandler.js 는 App 의 정적 import 줄기 안이다 — 첫 화면의 useEffect 보다 먼저 읽힌다(import 차례가 바뀌어도 같다)', { appKey, bhKey, n: seen.size });
  const popFiles = Object.keys(inp).filter((k) => /(^|\/)src\//.test(k) && /addEventListener\('popstate'/.test(noCmt(rd(k.slice(k.indexOf('src/')))))).map((k) => k.slice(k.indexOf('src/') + 4)).sort();
  ok(popFiles.join() === 'App.jsx,backHandler.js,components/WorkFrame.jsx', '뒤로가기를 듣는 파일은 셋뿐(App 홈 가드 · backHandler · WorkFrame) — 새로 생기면 겹과 엉키는지 다시 본다', popFiles);

  // ───────────────────────── ② 실소스 번들
  const M = path.join(root, 'tools/smoke_usereq542_memfb.js');
  const res = await esb.build({ entryPoints: [path.join(root, 'tools/smoke_ownerover555_entry.jsx')], bundle: true, platform: 'browser', format: 'iife', write: false, logLevel: 'error', loader: LD, jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, external: ['fs', 'path', 'url'],
    alias: { 'pdfjs-dist/build/pdf': path.join(root, 'tools/stub_pdfjs.js'), 'firebase/app': M, 'firebase/database': M, 'firebase/storage': M, 'firebase/messaging': M } });
  const FIX = JSON.parse(rd('tools/fixtures/owner543_20261207.json'));
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/#/voyage/SWBT_2619N/discharge' });
  const w = dom.window, doc = w.document;
  const net = [];
  w.fetch = (...a) => { const u = String(a[0]); if (/\.json(\?|$)/.test(u) && !(a[1] && a[1].method)) return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(null) }); net.push(u); return Promise.reject(new Error('연막검사 — 네트워크 없음')); };
  w.__sbxRawFetch = w.fetch;
  const errs = [];
  w.addEventListener('error', (e) => errs.push(String(e.message)));
  w.console.error = (...a) => errs.push(a.map(String).join(' ').split('\n')[0].slice(0, 200));
  w.console.warn = () => {};
  w.confirm = () => true; w.alert = (m) => errs.push('alert: ' + m); w.scrollTo = () => {};
  const pops = []; const add0 = w.addEventListener.bind(w);
  w.addEventListener = (t, f, o) => { if (t === 'popstate') pops.push(f); return add0(t, f, o); };
  w.history.replaceState({ inApp: true, backLayer: 2, backRun: 7 }, '');   // 덮개가 뜬 채 새로고침한 자리
  let threw = ''; try { w.eval(res.outputFiles[0].text); } catch (e) { threw = String(e && e.stack || e); }
  const A = w.__O555;
  ok(!threw && !!A, '실소스 화면을 띄웠다', threw);
  if (!A) { console.log('\n✗ 5.55 연막검사 — 번들을 띄우지 못했다'); process.exit(1); }
  ok(w.history.state && w.history.state.inApp === true && !('backLayer' in w.history.state) && !('backRun' in w.history.state), '덮개가 뜬 채 새로고침하면 남은 겹 표를 지운다', w.history.state);
  ok(pops.length === 1, '파일이 읽힐 때 문지기 하나가 걸린다(화면이 서기 전)', pops.length);

  const $ = (s, el) => (el || doc).querySelector(s);
  const click = (el) => { if (!el) throw new Error('누를 것이 없다'); el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true })); };
  const back = async () => { w.history.back(); await wait(120); };
  const C = w.__cnt;
  const clone = (v) => JSON.parse(JSON.stringify(v));
  w.__GM_GUARD_LOCAL__ = require(path.join(root, 'tools', 'guardLocal.cjs'))(() => { const v = A.sbx.getAt('admin_guard'); return v === undefined ? null : clone(v); }, (pt) => { for (const [k, v] of Object.entries(pt)) A.sbx.setAt('admin_guard/' + k, v); });
  const seed = (top, v) => { A.sbx.setAt(top, v); A.sbx.markLoaded(top); };
  for (const k of ['staffOff', 'staffList', 'cone_allow', 'dev_access', 'matrix_editors', 'access_log', 'activity_log', 'mir_model_log', 'ai_call_log', 'mir_websearch', 'ai_console', 'deletedStaff']) seed(k, clone(FIX[k]));
  seed('admin_guard', { admins: { [OWNER]: { pwHash: 'x', salt: 'y', grantedBy: '(초기)' } } });
  for (const k of ['use_req', 'use_req_log', 'inspectors', 'mir_config', 'term_snapshot']) A.sbx.markLoaded(k);
  A.staff.setServerRoles(FIX.staffList); A.staff.setStaffOff(FIX.staffOff);
  const people = { inspectors: {}, extraStaff: [], deletedStaff: FIX.deletedStaff };

  console.log('[2] 왕복 — 단추 · 뒤로가기 · 두 번 누름');
  A.mountStage({ who: OWNER, n: 3, people }); await until(() => $('[data-owner-door]')); await wait(80);
  const inEl = $('[data-t-in]'); inEl.value = '193'; inEl.__same = 1;
  const hash0 = w.location.hash, len0 = w.history.length;
  const over = () => $('[data-owner-over]');
  const intact = () => $('[data-t-in]') === inEl && inEl.value === '193' && w.location.hash === hash0 && C.wfBack === 0 && !!$('[data-workframe]');
  ok(w.history.state && w.history.state.wf === 1 && !w.history.state.backLayer, '작업 틀이 제 칸(wf) 하나를 세웠다');
  click($('[data-owner-door]')); await until(() => $('[data-owner-over] [data-owner-root]')); await wait(80);
  ok(!!over() && intact(), '👑 — 관리앱이 위에 뜨고 주소·작업 화면·친 글자가 그대로다');
  ok(w.history.length === len0 + 1 && w.history.state.backLayer === 1 && w.history.state.wf === 1, '겹 하나 = history 한 칸 · 작업 틀의 표(wf)를 이어 적는다', w.history.state);
  { const z = (el) => Number((/(?:^|\s)z-\[(\d+)\]/.exec(el.className) || [])[1]); const zo = z(over()), zw = z($('[data-workframe]')), zb = Number((/fixed inset-0 z-\[(\d+)\][^>]*data-bayview=/.exec(rd('src/components/BayViewWork.jsx')) || [])[1]); ok(zo > zw && zo > zb && zw > 0 && zb > 0 && /(^|\s)fixed(\s|$)/.test(over().className) && /(^|\s)inset-0(\s|$)/.test(over().className), '덮개는 작업 틀·베이뷰보다 위에 그려진다(겹침 순서)', { zo, zw, zb }); }
  ok(doc.body.style.overflow === 'hidden' && !doc.documentElement.hasAttribute('data-owner-fill'), '열린 동안 밑 화면 스크롤을 잠그고 앱 본문 여백은 건드리지 않는다');
  ok($('[data-owner-go="inspect"]').textContent === '✕ 작업으로' && !$('[data-owner-go="chief"]'), '덮개에서는 [✕ 작업으로] · 다른 화면으로 떠나는 단추가 없다');
  click($('[data-owner-go="inspect"]')); await wait(150);
  ok(!over() && intact() && !w.history.state.backLayer && w.history.state.wf === 1 && doc.body.style.overflow === '', '[✕ 작업으로] — 하던 화면 그대로 · 쌓은 칸과 스크롤 잠금을 되돌린다', w.history.state);
  await wait(400);
  click($('[data-owner-door]')); await until(over); await wait(80); await back();
  ok(!over() && intact(), '폰 뒤로가기 — 덮개만 닫히고 작업 틀 뒤로가기는 불리지 않는다', C.wfBack);
  await wait(400);
  click($('[data-owner-door]')); await until(over); await wait(80);
  { const x = $('[data-owner-go="inspect"]'); click(x); click(x); await wait(60); click($('[data-wf-back]')); await wait(150); }
  ok(!over() && intact(), '닫기를 두 번·같은 자리를 또 눌러도 작업 화면은 닫히지 않는다', C.wfBack);
  await wait(400);
  click($('[data-wf-back]')); await wait(60);
  ok(C.wfBack === 1, '잠깐 뒤에는 작업 틀 [◀]가 종전대로 듣는다', C.wfBack);
  await back(); ok(C.wfBack === 2, '덮개가 없으면 뒤로가기는 종전대로 작업 틀이 받는다', C.wfBack);
  C.wfBack = 0;
  click($('[data-owner-door]')); await until(over); await wait(80); w.history.back(); w.history.back(); await wait(250);
  ok(!over() && intact() && w.history.state.wf === 1 && !w.history.state.backLayer, '뒤로가기를 빠르게 두 번 — 첫 번은 덮개, 0.35초 안의 둘째는 작업 틀을 닫지 않는다(0회)', { wf: C.wfBack, st: w.history.state });
  await wait(400); await back(); ok(C.wfBack === 1 && $('[data-t-in]') === inEl, '그 시간이 지난 뒤의 뒤로가기는 종전대로 작업 틀이 받는다(1회)', C.wfBack);
  C.wfBack = 0;

  //  02b: 앞으로 가기(PC 단추·마우스 옆 단추·아이폰 화면 밀기) — 아무것도 닫지 않고, 그 뒤 뒤로가기 한 번이 작업 틀 하나만 닫는다
  const fwd = async (ms = 250) => { w.history.forward(); await wait(ms); };
  console.log('[2-2] 앞으로 가기 · 늦은 되감기');
  for (const how of ['단추', '뒤로가기']) {
    click($('[data-owner-door]')); await until(over); await wait(80);
    if (how === '단추') click($('[data-owner-go="inspect"]')); else w.history.back();
    await wait(500); await fwd();
    ok(!over() && intact() && w.history.state.wf === 1 && !w.history.state.backLayer, `${how}로 닫은 뒤 앞으로 가기 — 작업 화면 그대로 · 서 있던 칸으로 돌아온다`, { wf: C.wfBack, st: w.history.state });
    C.wfBack = 0; await back(); ok(C.wfBack === 1, `${how} · 앞으로 가기 뒤의 뒤로가기 한 번 — 작업 틀 하나만`, C.wfBack); C.wfBack = 0;
  }
  click($('[data-owner-door]')); await until(() => $('[data-owner-over] [data-owner-root]')); await wait(80); click($('[data-owner-tabbtn="staff"]')); await until(() => $('[data-staff-row]')); click($('[data-staff-row]')); await until(() => $('[data-gate-sheet]')); await wait(60); await back(); await wait(60); await fwd();
  ok(!!over() && !$('[data-gate-sheet]') && !!$('[data-staff-row]') && intact() && w.history.state.backLayer === 1, '판만 닫고 앞으로 가기 — 관리앱은 남는다', { over: !!over(), st: w.history.state });
  if (!over()) { click($('[data-owner-door]')); await until(over); await wait(80); }
  await back(); ok(!over() && intact(), '그 뒤 뒤로가기 한 번은 관리앱만 닫는다', C.wfBack);
  await wait(450); w.history.forward(); w.history.forward(); await wait(300);
  ok(!over() && intact() && !w.history.state.backLayer, '앞으로 가기를 빠르게 두 번(남은 칸 둘)도 작업 화면은 그대로', { wf: C.wfBack, st: w.history.state });
  C.wfBack = 0;
  {
    const seenHash = []; const hc = () => seenHash.push(w.location.hash); w.addEventListener('hashchange', hc);
    w.history.replaceState(w.history.state, '', '#/voyage/SWBT_2619N/loading'); await fwd();
    ok(!seenHash.includes(hash0) && w.location.hash === '#/voyage/SWBT_2619N/loading' && C.wfBack === 0, '닫은 뒤 양하·선적을 바꿨어도 앞으로 가기가 옛 주소를 화면에 알리지 않는다', { seenHash, h: w.location.hash });
    w.removeEventListener('hashchange', hc); if (w.history.state.backLayer) { w.history.back(); await wait(150); } w.history.replaceState(w.history.state, '', hash0); C.wfBack = 0;
  }
  {
    const go0 = w.history.go.bind(w.history); w.history.go = (k) => { setTimeout(() => go0(k), 1500); };
    click($('[data-owner-door]')); await until(over); await wait(80); click($('[data-owner-go="inspect"]')); await wait(1900);
    ok(!over() && intact() && !w.history.state.backLayer, '되감기 소식이 1.5초 늦게 와도 [✕ 작업으로] 한 번에 작업 화면이 남는다', { wf: C.wfBack, st: w.history.state });
    delete w.history.go; await wait(400); C.wfBack = 0; await back(); ok(C.wfBack === 1, '늦은 되감기 뒤의 뒤로가기도 한 번에 하나', C.wfBack); C.wfBack = 0;
  }
  click($('[data-owner-door]')); await until(over); await wait(80); click($('[data-owner-go="inspect"]')); w.history.back(); await wait(250);
  ok(!over() && intact() && w.history.state.wf === 1, '[✕ 작업으로]에 이어 바로 뒤로가기 — 작업 화면은 남는다', C.wfBack);
  C.wfBack = 0; await wait(400);

  console.log('[3] 덮개 위의 판 — 뒤로가기는 맨 위 하나만');
  click($('[data-owner-door]')); await until(over); await until(() => $('[data-gate-chip]')); await wait(100);
  const one = async (name, open, sel) => { await open(); const up = await until(() => $(sel), 3000); await wait(60); const d0 = w.history.state && w.history.state.backLayer; await back(); ok(up && d0 === 2 && !$(sel) && !!over() && intact(), `${name} — 뒤로가기로 그 창만 닫히고 관리앱은 남는다`, { up, d0, left: !!$(sel), over: !!over(), wf: C.wfBack }); };
  const tab = async (k) => { click($(`[data-owner-tabbtn="${k}"]`)); await wait(150); };
  await tab('staff');
  ok($('[data-owner-pane="staff"] [data-staff-row]') && !$('[data-owner-gate]') && w.history.state.backLayer === 1 && $('[data-owner-over] [data-owner-root]').style.paddingBottom === '5rem', '5.63 인원 관리 — 겹(뒤로가기 칸)을 쌓지 않는 탭 화면이고, 덮개에서 아래 탭 줄에 가리지 않을 여백이 있다', { st: w.history.state, pb: $('[data-owner-over] [data-owner-root]').style.paddingBottom });
  await one('인원 관리 › 사람 판', () => click($(`[data-staff-row]:not([data-staff-row="${OWNER}"])`)), '[data-gate-sheet]');
  await one('인원 관리 › 인원 추가 판', () => click($('[data-staff-add]')), '[data-owner-sheet="add"]');
  await tab('gate'); await until(() => $('[data-gate-chip]'));
  await one('사람 판', () => click($(`[data-gate-chip]:not([data-gate-chip="${OWNER}"])`)), '[data-owner-sheet], [data-gate-sheet]');
  ok(![...doc.querySelectorAll('[data-owner-over] button')].some((b) => /퇴사자/.test(b.textContent)), '5.63 «출입»에 퇴사자 단추가 없다(퇴사자 판은 아래 기타 «ret»)');
  await tab('etc');
  for (const [k, sel] of [['shift', '[data-etc-shift]'], ['add', '[data-owner-sheet]'], ['pw', '[data-owner-sheet]'], ['dev', '[data-owner-sheet]'], ['ret', '[data-owner-sheet]'], ['bak', '[data-owner-sheet]']]) await one(`기타 «${k}» 판`, () => click($(`[data-etc-tile="${k}"]`)), sel);
  const keyBox = () => [...doc.querySelectorAll('.fixed')].find((x) => !x.hasAttribute('data-owner-over') && !x.hasAttribute('data-workframe') && /Gemini/.test(x.textContent) && x.querySelector('input'));
  click($('[data-etc-tile="key"]')); const kUp = await until(keyBox); await wait(60); await back();
  ok(kUp && !keyBox() && !!over() && intact(), 'AI 검색 키 창 — 기타 타일로 열리고 뒤로가기로 그 창만 닫힌다');
  click($('[data-etc-tile="add"]')); await until(() => $('[data-owner-sheet]')); await wait(60); click($('[data-owner-sheet-close]')); await wait(150);
  ok(!$('[data-owner-sheet]') && !!over() && w.history.state.backLayer === 1, '판의 [닫기]도 그 판만 닫고 칸을 되돌린다', w.history.state);
  click($('[data-etc-tile="add"]')); await until(() => $('[data-owner-sheet]')); await wait(60); w.__setOver(false); await wait(200);
  ok(!over() && !$('[data-owner-sheet]') && !w.history.state.backLayer && w.history.state.wf === 1 && intact(), '판이 열린 채 관리앱이 한꺼번에 걷혀도 칸이 남지 않는다', w.history.state);
  await wait(400);
  click($('[data-owner-door]')); await until(over); await wait(60); w.location.hash = '#/voyage/OTHER_1/loading'; await wait(80); w.__setOver(false); await wait(200);
  ok(w.location.hash === '#/voyage/OTHER_1/loading', '그 사이 다른 화면으로 옮겨 갔으면 남의 칸을 되감지 않는다', w.location.hash);
  A.unmountStage(); await wait(80);

  console.log('[4] 겹 한 벌 — 다른 뒤로가기와 함께');
  C.under = 0; w.__closed = []; A.mountLayers({ init: ['a'] }); await wait(120);
  ok(w.history.state.backLayer === 1, '겹 하나가 선 채로 시작');
  { const L0 = w.history.length; w.__setL(['b']); await wait(120); ok(w.history.length === L0 && w.history.state.backLayer === 1, '한 판이 닫히며 다른 판이 열리면 칸은 그대로'); }
  w.__setL(['b', 'c', 'd']); await wait(120); await back(); await back();
  ok(w.__closed.join() === 'd,c' && C.under === 0, '세 겹에서 두 번 — 위에서부터 하나씩, 밑의 useBackHandler 는 불리지 않는다', { c: w.__closed, u: C.under });
  await back(); await back();
  ok(w.__closed.join() === 'd,c,b' && C.under === 1, '겹이 다 걷힌 뒤의 뒤로가기는 밑의 useBackHandler 로 간다', { c: w.__closed, u: C.under });
  A.unmountLayers(); await wait(80);
  w.__closed = []; A.mountLayers({ init: ['r'], refuse: true }); await wait(120); await back(); await wait(60); await back();
  ok(w.__closed.join() === 'r,r' && C.under === 1, '닫기를 받지 않은 겹은 칸을 다시 채워 다음 뒤로가기도 받는다', { c: w.__closed, u: C.under });
  A.unmountLayers(); await wait(200);
  C.under = 0; w.__closed = []; A.mountLayers({ init: ['z'] }); await wait(120); w.history.pushState({ inApp: true }, ''); w.__setL([]); await wait(120); await back();
  ok(C.under === 1 && !w.history.state.backLayer, '겹 위에 다른 화면이 제 칸을 쌓았으면 그 칸의 뒤로가기는 그 화면이 받는다(앞으로 가기로 잘못 보지 않는다)', { u: C.under, st: w.history.state });
  A.unmountLayers(); await wait(200);

  console.log('[4-2] 덮개가 뜬 채 주소가 바뀜(폰 알림 · 콘앱 QR) — 주소와 화면이 늘 같고 덮개 없던 5.54 와 같은 차례로 돌아온다');
  {
    const V = '#/voyage/SWBT_2619N/discharge';
    const scr = () => { const e = $('[data-t-screen]'); return e ? e.dataset.tScreen : ''; };
    const want = () => { const r = A.parseHash(w.location.hash); return [r.name, r.voyageKey || '', r.mode || ''].join('|'); };
    //  같은 일을 덮개 없이(panes −1) 한 번, 덮개와 판을 띄우고 한 번 — 뒤로가기마다 [주소, 화면, 작업 틀]을 적어 견준다
    const trace = async (navs, gap, panes) => {
      w.location.hash = '#/search'; await wait(60); A.mountRouted({ who: OWNER }); await wait(60); w.location.hash = V; await wait(80); w.__work(true); await wait(80);
      if (panes >= 0) { w.__open(panes); await until(() => over() && doc.querySelectorAll('[data-t-pane]').length === panes); await wait(80); }
      for (const h of navs) { w.location.hash = h; await wait(gap); }
      await wait(150);
      const log = []; const note = () => log.push([w.location.hash, scr() === want() ? '같음' : `화면 ${scr()}`, !!$('[data-workframe]') ? '틀' : '', over() ? '덮개' : ''].join(' '));
      note(); for (let i = 0; i < 4; i++) { w.history.back(); await wait(170); note(); }
      A.unmountRouted(); await wait(60); return log;
    };
    for (const [name, navs, gap, panes] of [
      ['수석 상황판', ['#/chief'], 0, [0, 1, 2]], ['콘앱 기기 주소', ['#/owner/cone/tt98'], 0, [0, 2]], ['다른 항차', ['#/voyage/OTHER_1/loading'], 0, [0, 1]], ['같은 항차 양하 → 선적', ['#/voyage/SWBT_2619N/loading'], 0, [0, 2]],
      ['바로 이어 두 번(수석 → 같은 항차 선적)', ['#/chief', '#/voyage/SWBT_2619N/loading'], 0, [0, 2]], ['사이를 두고 두 번(수석 → 다른 항차)', ['#/chief', '#/voyage/OTHER_1/loading'], 450, [0, 1]]]) {
      const ref = await trace(navs, gap, -1);
      for (const p of panes) { const got = await trace(navs, gap, p); ok(ref.every((x) => / 같음 /.test(x + ' ')) && got.join('\n') === ref.join('\n'), `${name} · 관리앱 위 판 ${p}겹`, { 덮개없이: ref, 덮개: got }); }
    }
    //  그렇게 돌아온 항차 화면에서 다시 작업 — 뒤로가기 한 번이 작업 틀 하나만 닫는다
    w.location.hash = '#/search'; await wait(60); A.mountRouted({ who: OWNER }); await wait(60); w.location.hash = V; await wait(80); w.__work(true); await wait(80); w.__open(1); await until(() => $('[data-t-pane]')); await wait(80); w.location.hash = '#/chief'; await wait(150);
    await back(); await back(); await wait(100); w.__work(true); await wait(80); const up = !!$('[data-workframe]') && w.location.hash === V; w.__open(0); await until(over); await wait(60); await back(); const kept = !over() && !!$('[data-workframe]'); await wait(400); await back();
    ok(up && kept && !$('[data-workframe]') && w.location.hash === V, '돌아온 항차에서 다시 작업 틀 · 관리앱 — 뒤로가기가 종전대로 한 겹씩', { up, kept, h: w.location.hash });
    A.unmountRouted(); await wait(60);

    //  02e: 주소 바뀜 → 뒤로 둘 → 앞으로 하나(묻힌 칸을 아래에서 밟는다) → 다시 작업·👑
    const calm = () => { const k = A.peek(); return !!k && !k.going && k.pos === k.open; };
    const e0 = errs.length; w.location.hash = '#/search'; await wait(60); A.mountRouted({ who: OWNER }); await wait(60); w.location.hash = V; await wait(80); w.__work(true); await wait(80); w.__open(0); await until(over); await wait(80); w.location.hash = '#/chief'; await wait(150);
    await back(); await back(); await wait(80); const at1 = [w.location.hash, scr() === want()]; w.history.forward(); await wait(200); const at2 = [w.location.hash, scr() === want(), calm()];
    ok(at1[0] === V && at1[1] && at2[0] === '#/chief' && at2[1] && at2[2] && errs.length === e0, '돌아온 항차에서 앞으로 가기 한 번 — 5.54 처럼 바뀐 화면으로 · 오류 0 · 이동 표시 안 남음', { at1, at2, e: errs.slice(e0) });
    for (let i = 0; i < 3 && w.location.hash !== V; i++) await back();
    w.__work(true); await until(() => $('[data-t-rin]')); await wait(60); if ($('[data-t-rin]')) $('[data-t-rin]').value = '7177'; w.__open(0); await until(over); await wait(80); await back();
    ok(!over() && $('[data-t-rin]') && $('[data-t-rin]').value === '7177' && w.location.hash === V && calm() && errs.length === e0, '그 뒤 다시 연 👑 — 뒤로가기 한 번이 덮개만 닫고 7177 이 남는다', { over: !!over(), v: $('[data-t-rin]') && $('[data-t-rin]').value, h: w.location.hash, k: A.peek(), e: errs.slice(e0) });
    await wait(400); A.unmountRouted(); await wait(60);
  }

  console.log('[4-3] 섞은 순서 — 뒤로 · 앞으로 · 주소 바뀜 · 👑 · 판 · 닫기(씨앗 고정)');
  {
    const SETS = 200, LEN = 12, now0 = w.Date.now.bind(w.Date); let skew = 0; w.Date.now = () => now0() + skew;   // 걸음 사이에 0.35초(둘째 손가락)가 지난 것으로 친다
    const scr = () => { const e = $('[data-t-screen]'); return e ? e.dataset.tScreen : ''; };
    const want = () => { const r = A.parseHash(w.location.hash); return [r.name, r.voyageKey || '', r.mode || ''].join('|'); };
    let ev = 0; const onEv = () => { ev++; }; add0('popstate', onEv); const tick = () => new Promise((r) => setTimeout(r, 4));
    //  가라앉을 때까지 — 이동을 부른 걸음은 첫 소식을 기다리고(끝이면 60ms 뒤 포기), 그 뒤 소식이 셋 동안 없고 이동 표시가 비면 끝
    const settle = async (moves) => { const t = performance.now(), v0 = ev; if (moves) while (ev === v0 && performance.now() - t < 60) await tick(); for (let q = 0, v = ev; q < 3 && performance.now() - t < 1500;) { await tick(); const k = A.peek(); if (ev !== v || (k && k.going)) { v = ev; q = 0; } else q++; } };
    const HS = ['#/chief', '#/owner/cone/tt98', '#/voyage/OTHER_1/loading', '#/voyage/SWBT_2619N/loading', '#/voyage/SWBT_2619N/discharge', '#/search'];
    const t43 = performance.now(), fails = [], cnt = {}; let steps = 0, shut = 0;
    for (let s = 1; s <= SETS && fails.length < 5; s++) {   // 다섯이 실패하면 더 돌지 않는다
      let x = (s * 2654435761) >>> 0; const rnd = (m) => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x % m; };
      for (let i = 0; i < 14; i++) w.history.pushState(null, '', '#/search');   // 뒤로가기가 시험 밖으로 나가지 않게
      A.mountRouted({ who: OWNER }); await settle(false); w.location.hash = '#/voyage/SWBT_2619N/discharge'; await settle(true); w.__work(true); await settle(false); w.__open(rnd(3)); await settle(false);
      const e0 = errs.length, log = [];
      for (let i = 0; i < LEN; i++) {
        skew += 400; const voy = A.parseHash(w.location.hash).name === 'voyage', has = { over: !!over(), wf: !!$('[data-workframe]'), n: doc.querySelectorAll('[data-t-pane]').length }, r = rnd(20); let op;
        if (r < 6) { op = '뒤로'; w.history.back(); } else if (r < 10) { op = '앞으로'; w.history.forward(); } else if (r < 13) { op = HS[rnd(HS.length)]; if (w.location.hash === op) op = '#/chief' === op ? '#/search' : '#/chief'; w.location.hash = op; }
        else if (has.over) { if (r < 17) { op = '판'; w.__open(has.n + 1); } else { op = '닫기'; w.__close(); } } else if (voy && !has.wf) { op = '작업'; w.__work(true); } else if (voy) { op = '👑'; w.__open(rnd(3)); } else { op = '뒤로'; w.history.back(); }
        await settle(op === '뒤로' || op === '앞으로' || op[0] === '#'); log.push(op); steps++; cnt[op[0] === '#' ? '주소' : op] = (cnt[op[0] === '#' ? '주소' : op] || 0) + 1;
        const k = A.peek(), why = [];
        if (errs.length > e0) why.push('오류 ' + errs[e0]); if (scr() !== want()) why.push(`주소 ${w.location.hash} 화면 ${scr()}`); if (!k || k.going) why.push('이동 표시 남음');
        if (k && (k.pos !== k.open || k.open !== (over() ? 1 : 0) + doc.querySelectorAll('[data-t-pane]').length || (Number((w.history.state || {}).backLayer) || 0) !== k.open)) why.push('겹과 칸이 어긋남 ' + JSON.stringify([k, w.history.state]));
        if (op === '뒤로' && has.over) { shut++; const left = (over() ? 1 : 0) + doc.querySelectorAll('[data-t-pane]').length; if (has.wf && !$('[data-workframe]')) why.push('덮개보다 작업 틀이 먼저 닫힘'); if (left !== has.n) why.push(`겹 ${has.n + 1} → ${left}`); }
        if (why.length) { fails.push({ 씨앗: s, 걸음: log.join(' · '), 까닭: why }); break; }
      }
      A.unmountRouted(); skew += 400; await settle(false);
    }
    w.removeEventListener('popstate', onEv); delete w.Date.now; w.Date.now = now0;
    ok(!fails.length && steps === SETS * LEN && shut > 100 && Object.keys(cnt).length === 7, `섞은 순서 ${SETS}벌 · ${steps}걸음(덮개가 뜬 채 뒤로가기 ${shut}번 · ${Math.round((performance.now() - t43) / 1000)}초) — 오류 0 · 주소와 화면 같음 · 이동 표시 안 남음 · 작업 틀이 먼저 닫히지 않음`, { 실패: fails.length, cnt, 첫: fails.slice(0, 3) });
    await wait(100);
  }

  console.log('[5] 주소로 연 관리앱(#/owner)도 같은 규칙 · 숫자 · 소유자 아닌 사람');
  w.location.hash = '#/owner'; await wait(60);
  A.mountOwner({ inspector: OWNER, ...people }); await until(() => $('[data-gate-chip]')); await wait(80);
  ok($('[data-owner-go="inspect"]').textContent === '🚢 검수앱' && doc.documentElement.getAttribute('data-owner-fill') !== null, '주소로 열면 종전대로 [🚢 검수앱] · 앱 본문 여백 표식');
  ok([...doc.querySelectorAll('[data-owner-tabbtn]')].map((b) => b.textContent).join() === '출입,인원 관리,활동,비용,기타', '아래 탭 줄에 «인원 관리»');
  click($('[data-owner-tabbtn="staff"]')); const sUp = await until(() => $('[data-staff-row]')); await wait(60); const L0 = $('[data-owner-root]').getAttribute('data-owner-tab'), fill = doc.documentElement.getAttribute('data-owner-fill');
  click($('[data-staff-row]')); const pUp = await until(() => $('[data-gate-sheet]')); await wait(60); await back();
  ok(sUp && L0 === 'staff' && fill === null && pUp && !$('[data-gate-sheet]') && !!$('[data-staff-row]') && w.location.hash === '#/owner', '인원 관리 — 다른 탭처럼 화면이 바뀌고(본문 여백 되살림) 사람 판은 뒤로가기로 그 판만 닫힌다 · 주소 그대로(5.63)', { L0, fill, h: w.location.hash });
  A.unmountOwner(); await wait(60);
  for (const [p, want] of [[{ n: 0 }, ''], [{ n: 3 }, '3'], [{ n: 120 }, '99+'], [{ n: 3, err: 'permission_denied' }, '!']]) { A.mountStage({ who: OWNER, people, ...p }); await wait(80); const b = $('[data-owner-door-n], [data-owner-door-err]'); ok((b ? b.textContent : '') === want && /관리앱 열기/.test($('[data-owner-door]').getAttribute('aria-label')), `작업 줄 👑 숫자 — ${JSON.stringify(p)} → «${want || '없음'}»`, b && b.textContent); }
  ok($('[data-wf-back]').getAttribute('aria-label') === '◀ 전 화면' && /◀/.test($('[data-wf-back]').textContent), '소유자의 좁은 [◀]도 «전 화면» 이라는 뜻을 지닌다');
  A.unmountStage(); await wait(40);
  A.mountStage({ who: '이현규', n: 3, people }); await wait(80);
  const barHtml = $('[data-wf-bar]').outerHTML; ok(!$('[data-owner-door]') && w.__headerOpen === null && !$('[data-wf-back]').hasAttribute('aria-label') && $('[data-wf-back]').textContent === '◀ 전 화면', '소유자가 아니면 👑가 없고 [◀ 전 화면]이 종전 그대로다');
  A.unmountStage(); await wait(40); A.mountStage({ who: '이현규', noDoor: true, people }); await wait(80);
  ok($('[data-wf-bar]').outerHTML === barHtml && barHtml === '<div class="h-10 shrink-0 flex items-center gap-1.5 px-2 bg-ink-900 border-b border-line whitespace-nowrap" data-wf-bar="1"><div class="min-w-0 flex-1 flex items-center gap-1.5 overflow-hidden"><span data-t-bar="1">남은 12대</span></div> <button class="shrink-0 px-2.5 py-1 rounded-pill text-xs font-black bg-ink-800 border border-line text-dim-100" data-wf-back="1">◀ 전 화면</button></div>', '소유자가 아닌 사람의 작업 줄은 5.54 와 글자 하나까지 같다', barHtml);
  A.unmountStage(); await wait(40);
  ok(!A.isOwnerName('클로드') && !A.isAdminName({ admins: {} }, '클로드') && A.isOwnerName(OWNER), '시험 계정을 소유자로 보는 시안용 손질이 저장소에 없다');
  A.mountHeader({ inspector: OWNER, onOpenOwner: () => {} }); await wait(100);
  click($('header button[aria-label="메뉴"]')); await wait(80);
  const menu = $('[data-hdr-menu]').textContent;
  ok(!/인원 관리|AI 검색 키/.test(menu) && /보조기능/.test(menu) && !/animate-pulse/.test($('header button[aria-label="메뉴"]').innerHTML), '소유자의 헤더 ⋮ 메뉴에 [인원 관리]·[AI 검색 키]·빨간 점이 없다', menu);
  A.unmountHeader();
  ok(errs.length === 0, '화면 오류·alert 0건', errs.slice(0, 4));
  ok(net.length === 0, '읽기 말고 밖으로 나간 요청 0건', net.slice(0, 3));

  // ───────────────────────── ③ 배선 · 안내 글 · 판 번호
  console.log('[6] 배선 · 안내 글 · 판 번호');
  const app = noCmt(rd('src/App.jsx')), bv = noCmt(rd('src/components/BayViewWork.jsx')), wf = noCmt(rd('src/components/WorkFrame.jsx')), hd = noCmt(rd('src/components/Header.jsx')), op = noCmt(rd('src/pages/OwnerPage.jsx')), et = noCmt(rd('src/components/OwnerEtc.jsx')), ax = noCmt(rd('src/pages/AuxPage.jsx')), md = rd('src/components/OwnerStaff.jsx');
  const oo = noCmt(rd('src/components/OwnerOver.jsx'));
  ok(/const \{ ownerDoor, openOwner, closeOwner, ownerOver \} = useOwnerOver\(\{ inspector, route, navigate, n: ownerReqCount, err: ownerReqErr \}\);/.test(app) && /const ownerReqErr = gateNew \? gateCrown\.err : useReqErr;/.test(app) && (app.match(/useOwnerOver\(/g) || []).length === 1 && /<OwnerDoorCtx\.Provider value=\{ownerDoor\}>/.test(app) && !/setOwnerOver|ownerDoor =/.test(app), 'App — 문·덮개 판정은 useOwnerOver 한 벌(위에서 눌러 본 것과 같은 함수) · 숫자는 헤더 👑 와 같은 값');
  ok(/=== 'voyage'\) setOn\(true\); else navigate\('owner'\)/.test(oo) && /onOpenOwner=\{openOwner\}/.test(app), 'App — 항차 화면이면 덮개, 그 밖의 화면은 #/owner');
  ok(/\{ownerOver && \(\s*<OwnerOver onClose=\{closeOwner\}>/.test(app) && /setOn\(false\); \}, \[route\.name, route\.voyageKey, inspector\]\)/.test(oo), 'App — 다른 화면·다른 항차·로그아웃이면 덮개를 걷는다');
  ok(app.indexOf('= useOwnerOver(') < app.indexOf('<LoginPage') && app.indexOf('</OwnerDoorCtx.Provider>') < app.indexOf('<OwnerOver '), 'App — 훅은 로그인 화면으로 일찍 나가기 전에 · 덮개는 작업 화면의 형제');
  ok(/<OwnerDoorChip where="bayview-pick" \/>/.test(bv) && /<OwnerDoorChip where="bayview" \/>/.test(bv) && /<OwnerDoorChip where="workframe" \/>/.test(wf), '👑 자리 셋 — 작업 틀 · 베이뷰 고르기 · 베이뷰 작업');
  for (const [f, re] of [['src/components/ownerUi.jsx', /function Sheet\([^\n]*\n\s*useBackLayer\(onClose\)/], ['src/components/ConeDevList.jsx', /useBackLayer\(onClose\)/], ['src/components/OwnerEtc.jsx', /function ShiftSheet\([^\n]*\n\s*useBackLayer\(onClose\)/], ['src/pages/OwnerPage.jsx', /function PersonSheet\([\s\S]{0,600}?useBackLayer\(onClose\)/]]) ok(re.test(noCmt(rd(f))), `겹 — ${f}`);
  ok(!/history\.(back|go)\(/.test(op + et + noCmt(rd('src/components/OwnerOver.jsx')) + noCmt(rd('src/components/ownerUi.jsx'))), '관리앱 화면은 history 를 직접 만지지 않는다(되감기는 backHandler 한 곳)');
  ok(/onClick=\{\(\) => \{ setTab\(k\); setSel\(''\); setGateNotice\(null\); \}\}/.test(op) && !/setShowStaff|reloadGuard/.test(op) && (op.match(/useStaffActions\(\{/g) || []).length === 1 && /<GeminiKeyModal onClose=\{close\} \/>/.test(et), '인원 관리 탭·AI 검색 키 창은 관리앱이 연다 · 탭을 옮기면 열린 사람 판을 비운다 · 관리자 보호 정보는 처리기 한 벌이라 따로 다시 읽을 것이 없다');
  ok(!/GeminiKeyModal|AI 검색 키/.test(ax) && !/GeminiKeyModal|onOpenStaffManager|hasUserKey/.test(hd), '보조기능·헤더에 AI 검색 키 입구가 없다');
  ok(/fontSize: 17, fontWeight: 800, flex: 'none' \}\}>\{n\}/.test(md) && /flex flex-wrap flex-1 min-w-0/.test(md) && /minmax\(min\(100%, 330px\), 1fr\)/.test(md), '인원 관리 줄 — 이름은 줄지 않고 표시(작업 중·임원진 …)만 접혀 내려간다(폭 360·412 실측은 화면 시험)');
  const bads = ['src/data/helpData.js', 'src/data/featureIndex.js', 'src/gemini.js', 'src/mixerUpload.js', 'src/pages/VoyagePage.jsx', 'src/pages/LoginPage.jsx', 'src/components/PortMisCaptureModal.jsx', 'src/components/ShipIntroCard.jsx'].filter((f) => /⋮[^\n']{0,24}(인원 관리|AI 검색 키)|헤더 🔑|보조기능[^\n']{0,12}AI 검색 키/.test(noCmt(rd(f))));
  ok(bads.length === 0, '안내 글에 옛 길(⋮ 메뉴 → 인원 관리·AI 검색 키)이 남지 않았다', bads);
  ok(/^\/\/ [^\n]*[가-힣]/.test(rd('src/components/OwnerOver.jsx')), '새 파일 첫 줄은 역할을 적은 한국어 주석');
  const ut = rd('src/utils.js');
  ok(/export const APP_VERSION = 'TallyOne (?:5\.(?:5[5-9]|[6-9]\d)|[6-9]\.\d\d)(-\d\d)?'/.test(ut) && /\/\/ \(앞 판\) APP_VERSION = 'TallyOne 5\.54'/.test(ut), 'APP_VERSION 5.55 이후 · 앞 판 주석');
  ok(A.APP_VERSION !== 'TallyOne 5.55' || (/^\[관리\] 5\.55 /.test(A.APP_NOTE) && (A.APP_NOTE.replace('5.55', '').match(/[.?!](\s|$)/g) || []).length <= 2 && A.APP_NOTE.length < 120 && !/['/|&]/.test(A.APP_NOTE) && /^\/\/ \(앞 판\) APP_NOTE = '5\.54 /m.test(ut)), 'APP_NOTE — «[관리]» 표지 · 두 문장 이내 · 앞 글은 주석으로', A.APP_NOTE);
  ok(/node tools\/smoke_ownerover555\.cjs/.test(rd('build.sh')), 'build.sh 가 이 연막검사를 돌린다');
  dom.window.close();
  console.log(bad ? `\n✗ 5.55 관리앱 덮어 띄우기 연막검사 — 통과 ${n - bad} · 실패 ${bad}` : `\n✓ 5.55 관리앱 덮어 띄우기 연막검사 — 통과 ${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✗ 5.55 연막검사가 던졌다 —', e && e.stack || e); process.exit(1); });
