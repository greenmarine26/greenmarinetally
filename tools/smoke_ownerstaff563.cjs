// 5.63 연막검사 — 관리앱 «인원 관리» 탭 화면(팝업 창 아님) · 퇴사자는 «기타 › 퇴사자»에서만.
//   검수사 2026-12-22 «네 다른 화면과 같게 만들어 주세요 그리고 퇴사자는 인원관리에 넣을 필요는 없고 따로 관리 해야 합니다. 자꾸 따라 다니게 둘 필요는 없습니다.»
//   실소스 화면(jsdom)을 실자료 고정본(owner543_20261207.json)을 올린 메모리 DB 에 붙여 눌러 본다. 사람 수의 정답은 원자료에서 따로 센다. 진입점·메모리 DB 는 5.43 연막과 같은 것을 쓴다.
//   명단·퇴사 표시는 앱에서 prop 으로 오므로 저장 뒤 앱처럼 새 값으로 다시 mount 한다. 실 Firebase 로 나가는 요청은 0건이어야 한다. 번들이 안 묶이면 실패다(건너뜀 없음).
//   실행 — TZ=Asia/Seoul node tools/smoke_ownerstaff563.cjs <repoRoot>
'use strict';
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
const BAN = /차단|허용|오프|부여|회수|해제/;   // 관리앱 화면·확인창에서 쓰지 않는 말
const FIXNOW = Date.UTC(2026, 11, 6, 15, 16, 0);   // 고정본을 받은 때

(async () => {
  const esb = require(path.join(root, 'node_modules/esbuild'));
  const { JSDOM } = require(path.join(root, 'node_modules/jsdom'));
  const FIX = JSON.parse(rd('tools/fixtures/owner543_20261207.json'));
  const copy = (v) => JSON.parse(JSON.stringify(v));

  const M = path.join(root, 'tools/smoke_usereq544_memfb.js');   // 5.44 연막과 같은 덮개(읽기 실패를 일부러 낼 수 있다)
  const res = await esb.build({ entryPoints: [path.join(root, 'tools/smoke_owner543_entry.jsx')], bundle: true, platform: 'browser', format: 'iife', write: false, logLevel: 'error',
    loader: { '.js': 'jsx', '.jsx': 'jsx', '.png': 'dataurl', '.json': 'json', '.css': 'empty', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl' }, jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, external: ['fs', 'path', 'url'],
    alias: { 'pdfjs-dist/build/pdf': path.join(root, 'tools/stub_pdfjs.js'), 'firebase/app': M, 'firebase/database': M, 'firebase/storage': M, 'firebase/messaging': M } });
  const code = res.outputFiles[0].text;
  ok(/sandbox/.test(code) && !/firebaseio\.com/.test(code), '시험 번들 — firebase SDK 를 메모리 DB 로 바꿔 끼웠다');
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/#/owner' });
  const w = dom.window, doc = w.document;
  const net = [], shallow = [];
  w.fetch = (...a) => { const u = String(a[0]); if ((/\/(activity_log|access_log)\.json\?shallow=true$/.test(u) || /\/mir_config\.json$/.test(u)) && !(a[1] && a[1].method)) { shallow.push(u); return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(/mir_config/.test(u) ? null : {}) }); } net.push(u); return Promise.reject(new Error('연막검사 — 네트워크 없음')); };
  w.__sbxRawFetch = w.fetch;
  const errs = [];
  w.addEventListener('error', (e) => errs.push(String(e.message)));
  w.console.error = (...a) => { const s = a.map(String).join(' '); errs.push(s.split('\n')[0].slice(0, 200)); };
  const warns = []; w.console.warn = (...a) => warns.push(a.map(String).join(' ').slice(0, 200));
  const confirms = []; let confirmAns = true; w.confirm = (m) => { confirms.push(String(m)); return confirmAns; };
  const prompts = []; w.prompt = (m) => { prompts.push(String(m)); return '7531'; };
  w.alert = (m) => errs.push('alert 이 떴다(관리앱은 화면 알림 줄로 알린다): ' + m);
  w.scrollTo = () => {};
  if (!w.crypto || !w.crypto.subtle) Object.defineProperty(w, 'crypto', { value: require('crypto').webcrypto, configurable: true });   // 비밀번호 해시(SHA-256)
  w.URL.createObjectURL = () => 'blob:smoke'; w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () { (w.__dl = w.__dl || []).push(this.download); };
  w.eval(`(function(){ var RD = Date, T0 = ${FIXNOW}, R0 = RD.now(); function now(){ return T0 + (RD.now() - R0); } class FD extends RD { constructor(...a){ if (a.length === 0) super(now()); else super(...a); } static now(){ return now(); } } window.Date = FD; })();`);
  let threw = '';
  try { w.eval(code); } catch (e) { threw = String(e && e.stack || e); }
  const A = w.__O543;
  ok(!threw && A && typeof A.mountOwner === 'function', '화면·저장 통로를 띄웠다', threw);
  if (!A) { console.log('\n✗ 5.63 인원 관리 연막검사 — 번들을 띄우지 못했다'); process.exit(1); }
  const DB = A.sbx;
  w.__GM_GUARD_LOCAL__ = require(path.join(__dirname, 'guardLocal.cjs'))(() => { const v = DB.getAt('admin_guard'); return v === undefined ? null : copy(v); }, (pt) => { for (const [k, v] of Object.entries(pt)) DB.setAt('admin_guard/' + k, v); });
  const seed = (top, v) => { DB.setAt(top, v); DB.markLoaded(top); };
  for (const k of ['staffOff', 'staffList', 'cone_allow', 'dev_access', 'matrix_editors', 'access_log', 'activity_log', 'mir_model_log', 'ai_call_log', 'mir_websearch', 'ai_console', 'deletedStaff']) seed(k, copy(FIX[k]));
  seed('admin_guard', { admins: { [OWNER]: { pwHash: 'x', salt: 'y', grantedBy: '(초기)' } } });
  for (const k of ['use_req', 'use_req_log', 'exec_view', 'inspectors', 'mir_config', 'term_snapshot']) DB.markLoaded(k);
  const getAt = (p) => { const v = DB.getAt(p); return v === undefined ? null : copy(v); };
  const $ = (sel, el) => (el || doc).querySelector(sel);
  const $$ = (sel, el) => [...(el || doc).querySelectorAll(sel)];
  const click = (el) => { if (!el) throw new Error('누를 것이 없다'); el.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); };
  const setVal = (el, v) => { Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new w.Event('input', { bubbles: true })); };
  const tabNow = () => $('[data-owner-root]').getAttribute('data-owner-tab');
  const tabTo = async (k) => { click($(`[data-owner-tabbtn="${k}"]`)); await until(() => tabNow() === k); await wait(120); };
  const pane = () => $('[data-owner-pane="staff"]');
  const seg = async (k) => { click($(`[data-owner-seg="staff"] [data-owner-segbtn="${k}"]`)); await until(() => $(`[data-staff-list="${k}"]`)); };
  const rows = () => $$('[data-staff-row]', pane()).map((b) => b.getAttribute('data-staff-row'));
  const segText = () => $$('[data-owner-seg="staff"] button').map((b) => b.textContent).join();
  const notice = () => ($('[data-gate-notice]') || { textContent: '' }).textContent;
  const sheet = () => $('[data-gate-sheet]');
  const popups = () => $$('.fixed.inset-0').length;
  const pick = async (name) => { click($(`[data-staff-row="${name}"]`)); await until(() => $(`[data-gate-sheet="${name}"]`)); };
  const shut = async () => { click($('[data-gate-sheet-close]')); await until(() => !sheet()); };
  //  앱(App.jsx)이 하는 일 — 서버 명단·접근 목록을 staffList 에 넣고 새 prop 으로 그린다
  const NOW = w.Date.now();
  const inspectors = { a: { name: '이강익', loggedIn: true, lastActive: NOW + 600000 }, b: { name: '성창모', loggedIn: true, lastActive: NOW - 5 * 60000 } };   // 이강익은 시험 내내 «방금 활동»
  const app = async (who = OWNER) => { A.staff.setServerRoles(getAt('staffList') || {}); A.staff.setStaffOff(getAt('staffOff') || {}); A.mountOwner({ inspector: who, inspectors, extraStaff: getAt('staffList') || {}, deletedStaff: getAt('deletedStaff') || {} }); await wait(120); };

  // ───────────────────────── 정답 — 원자료에서 따로 센다
  const ansRetired = Object.keys(FIX.deletedStaff);
  const ansBlocked = Object.keys(FIX.staffOff).filter((x) => !FIX.deletedStaff[x] && x !== OWNER).sort();
  const ansOpen = ['성창모', '이강익', '전우수', '김성일', '최관식', '이형출', '최원형'];   // 5.43 연막과 같은 답(명단 − 막힘 − 퇴사 · 숨김 계정 뺌)
  const HID = A.staff.HIDDEN_STAFF;
  console.log(`  (정답) 쓰는 사람 ${ansOpen.length} · 막힌 사람 ${ansBlocked.length} · 퇴사자 ${ansRetired.length}`);

  console.log('[1] 탭 — 다른 탭처럼 화면이 바뀐다(팝업 없음)');
  await app(); await until(() => $$('[data-gate-open] [data-gate-chip]').length === ansOpen.length);
  const gateT = $('[data-owner-gate]').textContent;
  ok(!/퇴사/.test(gateT) && ansRetired.every((x) => !gateT.includes(x)) && !$('[data-gate-retired]'), '«출입»에 퇴사자 줄·이름이 없다');
  click($('[data-gate-urgent]')); await until(() => $('[data-gate-offlist]'));
  const offT = $('[data-gate-offlist]').textContent;
  ok(!/퇴사/.test(offT) && ansRetired.every((x) => !offT.includes(x)), '«급할 때» 막힌 사람 목록에도 퇴사자가 없다');
  click($('[data-gate-offclose]')); await until(() => !$('[data-gate-offlist]'));
  const h0 = w.history.length, hash0 = w.location.hash;
  await tabTo('staff');
  ok(!!pane() && !$('[data-owner-gate]') && popups() === 0 && $('[data-owner-tabbtn="staff"]').getAttribute('aria-pressed') === 'true' && !$('[data-owner-tabbtn="staff"]').hasAttribute('aria-haspopup'), '[인원 관리] — «출입»이 사라지고 그 자리에 인원 관리 화면 · 팝업 창 0개 · 탭이 눌린 모양', { popups: popups(), tab: tabNow() });
  ok(w.history.length === h0 && w.location.hash === hash0 && !(w.history.state && w.history.state.backLayer), '뒤로가기 칸을 쌓지 않는다(창이 아니다) · 주소 그대로');
  ok(!doc.documentElement.hasAttribute('data-owner-fill'), '«출입»이 아니므로 앱 본문 아래 여백(탭 줄에 안 가림)을 되살린다');
  for (const k of ['act', 'cost', 'etc', 'gate']) { await tabTo(k); ok(!pane() && tabNow() === k, `«${k}» 탭으로 가면 인원 관리 화면은 내려간다`); }
  await tabTo('staff');

  console.log('[2] 두 칸 — [쓰는 사람 | 막힌 사람]');
  ok(segText() === `쓰는 사람 ${ansOpen.length},막힌 사람 ${ansBlocked.length}` && new RegExp(`재직 ${ansOpen.length + ansBlocked.length}명`).test(pane().textContent), '두 칸 숫자 = 따로 센 값 · 재직 합계', segText());
  ok(rows().slice().sort().join() === ansOpen.slice().sort().join() && $(`[data-staff-row="${OWNER}"]`).getAttribute('data-staff-state') === 'owner', '쓰는 사람 줄 = 따로 센 이름(소유자 포함)', rows());
  ok(/작업 중/.test($('[data-staff-row="이강익"]').textContent) && /로그인/.test($('[data-staff-row="성창모"]').textContent) && !/작업 중|로그인/.test($('[data-staff-row="최원형"]').textContent) && /소유자/.test($(`[data-staff-row="${OWNER}"]`).textContent), '줄마다 표시 — 작업 중 · 로그인 · 소유자');
  await seg('blocked');
  ok(rows().slice().sort().join() === ansBlocked.join() && $$('[data-staff-row]').every((b) => b.getAttribute('data-staff-state') === 'blocked'), '막힌 사람 줄 = 따로 센 이름', rows());
  ok(ansRetired.every((x) => !pane().textContent.includes(x)) && !/퇴사자/.test(pane().textContent) && !HID.some((x) => rows().includes(x)), '두 칸 어디에도 퇴사자·숨김 계정이 없다');
  ok(!BAN.test(pane().textContent), '화면 글에 차단·허용·오프·부여·회수·해제가 없다');
  await seg('open');

  console.log('[3] 사람 판 — 막기 · 열기 · 권한');
  await pick('최원형');
  ok($('[data-gate-toggle]', sheet()).textContent === '막기' && $$('[data-gate-perm]', sheet()).map((x) => x.getAttribute('data-gate-perm')).join() === '관리자,개발용,매트릭스,임원진,테스터' && !!$('[data-gate-retire]', sheet()) && !!$('[data-gate-kick]', sheet()), '이름을 누르면 «출입»과 같은 사람 판(막기 · 권한 다섯 · 퇴사 처리 · 접속 기록 지우기)');
  confirms.length = 0; confirmAns = false;
  click($('[data-gate-toggle]', sheet())); await until(() => confirms.length === 1); await wait(100);
  ok(confirms.length === 1 && /최원형 님을 막습니다/.test(confirms[0]) && getAt('staffOff/최원형') === null, '요청서로 승인받은 적이 없으면 한 번 묻고 — 아니오면 저장하지 않는다', confirms);
  confirmAns = true;
  click($('[data-gate-toggle]', sheet())); await until(() => getAt('staffOff/최원형') && $('[data-gate-toggle]', sheet()).textContent === '열기');
  const oneIn = (re) => $$('[data-gate-notice]').length === 1 && !!$('[data-gate-sheet-head] [data-gate-notice]', sheet()) && re.test(notice());   // 판 안에 한 번만
  await until(() => oneIn(/막았습니다/));
  ok(oneIn(/최원형 님을 막았습니다/) && /sticky/.test($('[data-gate-sheet-head]').getAttribute('style')), '막기 결과가 판 안(맨 위에 붙은 자리)에 한 번만 보인다 — 뒤쪽 목록에는 없다', $$('[data-gate-notice]').map((x) => x.textContent));
  ok(getAt('staffOff/최원형').by === OWNER && segText() === `쓰는 사람 ${ansOpen.length - 1},막힌 사람 ${ansBlocked.length + 1}` && !rows().includes('최원형') && !!sheet(), '[막기] — staffOff/최원형 저장 · 숫자·줄이 바로 바뀌고 판은 [열기]로 남는다', segText());
  await shut(); await seg('blocked');
  ok(rows().includes('최원형'), '막힌 사람 칸으로 옮겨 갔다');
  await pick('최원형'); click($('[data-gate-toggle]', sheet())); await until(() => getAt('staffOff/최원형') === null && $('[data-gate-toggle]', sheet()).textContent === '막기');
  ok(getAt('staffOff/최원형') === null && segText() === `쓰는 사람 ${ansOpen.length},막힌 사람 ${ansBlocked.length}`, '[열기] — 막힘이 풀리고 숫자가 돌아온다', segText());
  ok(oneIn(/최원형 님을 열었습니다/), '열기 결과도 판 안에 한 번만', notice());
  await shut(); ok(!notice(), '판을 닫으면 본 알림은 걷힌다');
  await seg('open'); await pick('최원형');
  const gl = w.__GM_GUARD_LOCAL__; w.__GM_GUARD_LOCAL__ = () => Promise.reject(new Error('연막 — 창구 끊김'));
  click($('[data-gate-perm="관리자"] [role="switch"]', sheet())); await until(() => !!notice());
  ok($$('[data-gate-notice]').length === 1 && !!$('[data-gate-sheet-head] [data-gate-notice="err"]', sheet()) && getAt('admin_guard/admins/최원형') === null, '저장 실패도 판 안에 빨간 줄로 한 번만', $$('[data-gate-notice]').map((x) => x.textContent));
  w.__GM_GUARD_LOCAL__ = gl;
  for (let i = errs.length - 1; i >= 0; i--) if (/연막 — 창구 끊김/.test(errs[i])) errs.splice(i, 1);   // 일부러 낸 실패의 콘솔 줄
  const sw = (k) => $(`[data-gate-perm="${k}"] [role="switch"]`, sheet());
  confirms.length = 0;
  click(sw('개발용')); await until(() => getAt('dev_access/최원형'));
  click(sw('매트릭스')); await until(() => (getAt('matrix_editors') || []).includes('최원형'));
  click(sw('임원진')); await until(() => getAt('exec_view/최원형'));
  await until(() => ['개발용', '매트릭스', '임원진'].every((k) => sw(k).getAttribute('aria-checked') === 'true'));
  ok(confirms.length === 3 && ['개발용', '매트릭스', '임원진'].every((k) => sw(k).getAttribute('aria-checked') === 'true' && $('[data-staff-row="최원형"]').textContent.includes(k)) && !confirms.some((c) => BAN.test(c)), '권한 스위치 — 한 번씩 묻고 저장 · 줄에 개발용·매트릭스·임원진 표시', $('[data-staff-row="최원형"]').textContent);
  for (const k of ['개발용', '매트릭스', '임원진']) { click(sw(k)); await until(() => sw(k).getAttribute('aria-checked') === 'false'); }
  ok(getAt('dev_access/최원형') === null && !(getAt('matrix_editors') || []).includes('최원형') && getAt('exec_view/최원형') === null, '스위치를 끄면 걷힌다');
  click(sw('관리자')); await until(() => getAt('admin_guard/admins/최원형') && /관리자/.test($('[data-staff-row="최원형"]').textContent));
  ok(getAt('admin_guard/admins/최원형').grantedBy === OWNER && sw('관리자').getAttribute('aria-checked') === 'true' && /관리자 권한을 주었습니다/.test(notice()), '관리자 — 저장 뒤 줄 표시와 알림이 바로 바뀐다(처리기 한 벌이라 다시 열 필요가 없다)', notice());
  await shut();
  await pick(OWNER);
  ok(!$('[data-gate-toggle]', sheet()) && !$('[data-gate-retire]', sheet()) && !!$('[data-gate-owner-fixed]', sheet()) && sw('관리자').disabled, '소유자 판에는 [막기]·[퇴사 처리]가 없다');
  await shut(); await pick('이강익');
  click($('[data-gate-kick]', sheet())); await until(() => !!notice());
  ok(oneIn(/이강익.*접속 기록을 지웠습니다/), '접속 기록 지우기 결과도 판 안에', notice());
  await shut();

  console.log('[4] 승인받았던 사람 막기 — 요청서 먼저');
  const back = ansBlocked[0];
  await A.fb.fbSendUseReq({ kind: 'tally', id: back, promise: true, memo: '새벽 작업 있습니다', role: '검수' });
  const ap = await A.fb.fbApproveUseReq(OWNER, 'tally', back); await until(() => rows().includes(back));
  ok(ap.ok && rows().includes(back), `${back} — 요청서로 승인받아 쓰는 사람이 되었다`, ap);
  await pick(back); confirms.length = 0;
  const cut = () => $(`[data-owner-sheet="cutask:tally:${back}"]`);
  click($('[data-gate-toggle]', sheet())); await until(cut);
  ok(!!cut() && /새벽 작업 있습니다/.test(cut().textContent) && $$('[data-cutask-pick]', cut()).map((b) => b.textContent).join() === '약속 위반으로 막기,그냥 막기' && confirms.length === 0 && getAt('staffOff/' + back) === null, '[막기] — 그때의 요청서와 [약속 위반으로 막기]·[그냥 막기]가 먼저 나온다(아직 저장 전)');
  click($('[data-cutask-pick="promise"]', cut())); await until(() => getAt('staffOff/' + back) && !cut());
  ok(getAt('staffOff/' + back).by === OWNER && (getAt('use_req/tally/' + back) || {}).st === 'cut' && !rows().includes(back) && $('[data-gate-toggle]', sheet()).textContent === '열기', '[약속 위반으로 막기] — 막히고 까닭이 남는다(«출입»에서 막은 것과 같은 저장)');
  await shut();

  console.log('[5] 퇴사 처리 — 명단에서 빠지고 «기타 › 퇴사자»에만');
  await pick('최원형'); confirms.length = 0;
  //  퇴사 처리가 폰을 찾는 창구는 흉내 낸다 — 최원형은 열린 폰·요청이 없는 사람(막기·거부 판정은 smoke_gate571)
  const admitOps = []; w.__GM_ADMIT_LOCAL__ = async (b) => { admitOps.push(b.op); return { ok: true, rows: [], owners: [] }; };
  click($('[data-gate-retire]', sheet())); await until(() => getAt('deletedStaff/최원형')); await wait(80);
  delete w.__GM_ADMIT_LOCAL__;
  ok(admitOps.join() === 'reqList' && /이 이름으로 열려 있는 폰은 없습니다\./.test(confirms[0]), '퇴사 처리 — 폰을 먼저 찾고, 없으면 없다고 적는다', admitOps);
  ok(confirms.length === 1 && /퇴사 처리하시겠습니까/.test(confirms[0]) && /관리자 권한도 함께/.test(confirms[0]) && getAt('admin_guard/admins/최원형') === null, '한 번 묻고 퇴사 표시 · 관리자 권한도 함께 걷는다', confirms);
  await app(); await until(() => !rows().includes('최원형'));
  ok(!rows().includes('최원형') && !sheet() && segText().startsWith(`쓰는 사람 ${ansOpen.length - 1},`), '쓰는 사람에서 빠지고 열린 판도 닫힌다', segText());
  ok($$('[data-gate-notice]').length === 1 && !!$('[data-gate-notice="ok"]', pane()) && /최원형.*퇴사 처리했습니다/.test(notice()) && /sticky/.test($('[data-staff-notice]').getAttribute('style')) && /--hdr-h/.test($('[data-staff-notice]').getAttribute('style')), '판이 저절로 사라지면 퇴사 처리 결과가 목록에 보인다(머리띠 밑에 붙는 줄)', notice());
  await seg('blocked'); ok(!rows().includes('최원형'), '막힌 사람에도 없다');
  await tabTo('gate'); ok(!$('[data-owner-gate]').textContent.includes('최원형'), '«출입»에도 없다');
  await tabTo('etc'); ok(new RegExp(`${ansRetired.length + 1}명`).test($('[data-etc-tile="ret"]').textContent), '«기타 › 퇴사자» 타일 숫자가 하나 는다', $('[data-etc-tile="ret"]').textContent);
  //  퇴사자 이름은 인원 추가로 넣지 못한다 — 코드 명단 이름(최원형) · 서버 명단 이름(표인수) · 명단 밖 이름(고현석) · 열쇠와 이름이 다른 칸
  DB.setAt('deletedStaff/옛열쇠', { name: '박시험', deletedAt: 5 }); DB.setAt('deletedStaff/표인수', { name: '표인수', deletedAt: 6 }); await app(); await tabTo('staff');
  click($('[data-staff-add]')); await until(() => $('[data-owner-sheet="add"]')); confirms.length = 0;
  const before = Object.fromEntries(['최원형', '표인수', '고현석', '박시험'].map((x) => [x, JSON.stringify(getAt('staffList/' + x))]));
  for (const nm of ['최원형', '표인수', '고현석', '박시험']) {
    setVal($('[data-etc-add-name]'), nm); await wait(60); click($('[data-etc-add-go]')); await until(() => notice().includes(nm));
    ok(notice().includes(`${nm} 님은 퇴사자입니다. «기타 › 퇴사자»에서 [복구]하십시오.`) && confirms.length === 0 && JSON.stringify(getAt('staffList/' + nm)) === before[nm], `퇴사자 ${nm} — 추가하지 않고 복구할 자리를 알린다`, { t: notice(), s: getAt('staffList/' + nm) });
  }
  click($('[data-owner-sheet="add"] [data-owner-sheet-close]')); await until(() => !$('[data-owner-sheet="add"]'));
  DB.setAt('deletedStaff/옛열쇠', null); DB.setAt('deletedStaff/표인수', null); await app(); await tabTo('etc');
  click($('[data-etc-tile="ret"]')); await until(() => $('[data-owner-sheet="retired"]'));
  const ret = () => $$('[data-retired]').map((x) => x.getAttribute('data-retired'));
  ok(ret().length === ansRetired.length + 1 && ret()[0] === '최원형' && ansRetired.every((x) => ret().includes(x)), '퇴사자 판 — 방금 퇴사한 최원형이 맨 위 · 종전 퇴사자 전부', ret());
  click($('[data-retired-restore="최원형"]')); await until(() => getAt('deletedStaff/최원형') === null); await app(); await until(() => !ret().includes('최원형')); await wait(100);
  ok(!ret().includes('최원형') && !sheet(), '[복구] — 퇴사자에서 빠지고, 예전에 보던 사람 판이 저절로 다시 뜨지 않는다');
  ok(/퇴사 처리 때 막은 폰은 막힌 채이니 그 폰에서 사용 요청을 다시 보내야 열립니다/.test(notice()) && !/바로 들어옵니다/.test(notice()), '복구 알림 — 막은 폰은 막힌 채 · 폰에서 다시 요청', notice());
  click($('[data-owner-sheet="retired"] [data-owner-sheet-close]')); await until(() => !$('[data-owner-sheet="retired"]'));
  await tabTo('staff'); ok(rows().includes('최원형') && popups() === 0, '복구한 사람은 인원 관리로 돌아온다');

  console.log('[6] [+ 인원 추가]');
  click($('[data-staff-add]')); await until(() => $('[data-owner-sheet="add"]')); confirms.length = 0;
  setVal($('[data-etc-add-name]'), '홍길동'); await wait(60);
  click($('[data-etc-add-go]')); await until(() => getAt('staffList/홍길동') && /명단에 넣었습니다/.test(notice()));
  ok(getAt('staffList/홍길동').role === '검수' && confirms.length === 1 && $$('[data-gate-notice]').length === 1 && !!$('[data-owner-sheet="add"] [data-gate-notice]'), '이름만 넣고 [추가] — 직책 «검수»로 저장 · 결과는 판 안에 한 번만 알린다', notice());
  await app(); await until(() => rows().includes('홍길동'));
  ok(rows().includes('홍길동') && segText().startsWith(`쓰는 사람 ${ansOpen.length + 1},`), '명단에 바로 나온다', segText());
  setVal($('[data-etc-add-name]'), '홍길동'); await wait(60); click($('[data-etc-add-go]')); await until(() => /이미 명단에 있습니다/.test(notice()));
  ok(/이미 명단에 있습니다/.test(notice()) && confirms.length === 1, '같은 이름은 다시 넣지 않는다', notice());
  click($('[data-owner-sheet="add"] [data-owner-sheet-close]')); await until(() => !$('[data-owner-sheet="add"]'));
  ok(!notice() && !!pane(), '판을 닫으면 알림도 걷히고 인원 관리에 남는다');

  //  «출입»·«급할 때»에서 연 판도 같다
  await tabTo('gate'); await until(() => $('[data-gate-urgent]')); click($('[data-gate-urgent]')); await until(() => $('[data-gate-offlist]'));
  const off1 = $('[data-gate-offlist] [data-gate-chip]').getAttribute('data-gate-chip'); click($('[data-gate-offlist] [data-gate-chip]')); await until(sheet); click($('[data-gate-toggle]', sheet())); await until(() => !!notice());
  ok(oneIn(/열었습니다/) && getAt('staffOff/' + off1) === null, '«급할 때»에서 연 판도 결과가 판 안에 한 번만 나온다', $$('[data-gate-notice]').map((x) => x.textContent));
  await shut(); click($('[data-gate-offclose]')); await until(() => !$('[data-gate-offlist]'));

  //  콘앱 기기 판 — 결과·실패가 판 안에 한 번만
  const oneDev = (kind, re) => $$('[data-gate-notice]').length === 1 && !!$(`[data-owner-sheet^="cone:"] [data-gate-notice="${kind}"]`) && re.test(notice());
  click($('[data-owner-segbtn="cone"]')); await until(() => $('[data-gate-cone] [data-cone-chip]') && $('[data-gate-coneurgent]').getAttribute('data-gate-coneurgent') > '0');
  const dv = $('[data-gate-cone] [data-cone-chip]').getAttribute('data-cone-chip'), rec = getAt('cone_allow/' + dv);
  click($(`[data-cone-chip="${dv}"]`)); await until(() => $(`[data-owner-sheet="cone:${dv}"]`));
  w.__u544FailRead = /^use_req_log$/; confirmAns = false; click($('[data-cone-toggle]')); await until(() => !!notice());
  ok(oneDev('err', /요청 기록을 읽지 못해/) && !!getAt('cone_allow/' + dv), '사용 기기 판 — 실패가 판 안에 한 번만(뒤쪽 «출입» 알림 숨김)', $$('[data-gate-notice]').map((x) => x.textContent));
  w.__u544FailRead = null; confirmAns = true; click($('[data-owner-sheet^="cone:"] [data-owner-sheet-close]')); await until(() => !$('[data-owner-sheet^="cone:"]'));
  ok(!notice(), '기기 판을 닫으면 본 알림은 걷힌다');
  click($(`[data-cone-chip="${dv}"]`)); await until(() => $('[data-cone-toggle]')); click($('[data-cone-toggle]')); await until(() => getAt('cone_allow/' + dv) === null && !$('[data-owner-sheet^="cone:"]'));
  ok($$('[data-gate-notice]').length === 1 && /막았습니다/.test(notice()), '막아서 판이 사라지면 결과는 «출입»에 한 번만', notice());
  DB.setAt('cone_allow/' + dv, rec);
  click($('[data-gate-coneurgent]')); await until(() => $('[data-conedev-blocked] [data-cone-chip]'));
  click($('[data-conedev-blocked] [data-cone-chip]')); await until(() => $('[data-owner-sheet^="cone:"]')); w.__u544FailRead = /^cone_allow$/; click($('[data-cone-toggle]')); await until(() => /다시 읽지 못했습니다/.test(notice())); await wait(80); w.__u544FailRead = null;
  ok($$('[data-gate-notice]').length === 1 && !!$('[data-conedev-list] [data-gate-notice="err"]'), '«급할 때» 막힌 기기 — 결과가 한 번만(뒤쪽 «출입»과 겹치지 않는다)', $$('[data-gate-notice]').map((x) => x.textContent));
  click($('[data-conedev-close]')); await until(() => !$('[data-conedev-list]'));

  console.log('[7] 소유자 아닌 사람 · 바깥 요청');
  A.unmountOwner(); await wait(40);
  const readN = (w.__u544Reads || []).length;
  await app('이현규');
  ok(!!$('[data-owner-denied]') && !pane() && !$('[data-owner-tabs]') && $$('[data-staff-row]').length === 0 && (w.__u544Reads || []).length === readN, '소유자가 아니면 «소유자 전용» 안내만 — 탭·명단이 없고 읽지도 않는다');
  A.unmountOwner(); await wait(40);
  ok(net.length === 0, '실 Firebase 로 나간 요청 0건', net.slice(0, 3));
  ok(errs.length === 0, '화면 오류·alert 0건', errs.slice(0, 4));
  dom.window.close();

  console.log('[8] 연결 구조 · 안내 글 · 판 번호');
  const op = noCmt(rd('src/pages/OwnerPage.jsx')), st = noCmt(rd('src/components/OwnerStaff.jsx')), sa = noCmt(rd('src/useStaffActions.js'));
  ok(!fs.existsSync(path.join(root, 'src/components/StaffManagerModal.jsx')) && !/StaffManagerModal|RetiredSheet|showRet|showStaff|lazyScreen/.test(op) && !/reloadGuard|words/.test(sa), '옛 창과 그 창 전용 배선이 남지 않았다');
  ok(!/fbSet|fbAdd|fbDelete|gatePeople|useStaffActions/.test(st) && /import \{ AddSheet \} from '\.\/OwnerEtc\.jsx'/.test(st) && (op.match(/gatePeople\(/g) || []).length === 1 && (op.match(/<PersonSheet /g) || []).length === 1, '막힘 판정·저장·사람 판·인원 추가 판은 한 벌(인원 관리 화면은 받아 그리기만)');
  const help = noCmt(rd('src/data/helpData.js')), fi = noCmt(rd('src/data/featureIndex.js')), lp = noCmt(rd('src/pages/LoginPage.jsx'));
  ok(!/테스터부여|테스터회수|임원부여|임원회수|접근차단|\[인원 관리\] → \[🔑|\[ON\]|\[OFF\]|퇴사자 N명/.test(help + fi) && !/\[인원 관리\]에서 새로 만들어/.test(lp), '안내 글에 없어진 단추 이름·길이 남지 않았다');
  ok(/\[기타\] → \[비밀번호\] → \[복구 코드 만들기\]/.test(help) && /«기타» → \[비밀번호\]에서 새로 만들어/.test(lp) && /l: '🧾 퇴사자 \(복구\)', w: '헤더 👑 관리앱 → 아래 탭 «기타» → \[퇴사자\] 타일'/.test(fi), '복구 코드는 «기타 › 비밀번호» · 퇴사자는 «기타 › 퇴사자» 로 안내한다');
  ok(/퇴사 처리 때 막은 폰은 막힌 채/.test(help) && /퇴사 처리 때 막은 폰은 복구해도 막힌 채/.test(fi) && !/바로 들어옵니다\. ?퇴사/.test(help + fi), '매뉴얼 — 퇴사 처리·퇴사자 줄에 «복구해도 폰은 막힌 채»');
  const ut = rd('src/utils.js');
  ok(/export const APP_VERSION = 'TallyOne (?:5\.(?:6[3-9]|[7-9]\d)|[6-9]\.\d\d)(-\d\d)?'/.test(ut) && /\/\/ \(앞 판\) APP_VERSION = 'TallyOne 5\.62'/.test(ut) && /\/\/ \(앞 판\) APP_NOTE = '\[관리\] 5\.62 /.test(ut), 'APP_VERSION 5.63 이후 · 앞 판 주석');
  ok(/node tools\/smoke_ownerstaff563\.cjs/.test(rd('build.sh')), 'build.sh 가 이 연막검사를 돌린다');

  console.log(bad ? `\n✗ 5.63 인원 관리 연막검사 — 통과 ${n - bad} · 실패 ${bad}` : `\n✓ 5.63 인원 관리 연막검사 — 통과 ${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✗ 5.63 인원 관리 연막검사 실행 실패', e); process.exit(1); });
