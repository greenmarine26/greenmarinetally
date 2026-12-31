// 5.42 연막검사 — 사용 요청(승인·거부). 실자료 고정본(2026-12-06 18:02 staffOff·staffList·cone_allow·dev_access·matrix_editors·access_log)을 메모리 DB 에 올리고
//   ① 판정 한 벌(useReq.js) ② 검수앱 막힌 화면 → 관리앱 «출입» → 승인·거부·다시 막기·급할 때 직접 열기(실소스 firebase.js + 진짜 화면 jsdom 렌더)
//   ③ 콘앱 문지기(cone.html 을 jsdom 에서 — REST 를 같은 메모리 DB 에 잇는다)가 같은 글·같은 판정으로 도는지 ④ 탭 넷에 있던 기능이 다 있는지 ⑤ 헤더 👑 숫자 ⑥ 연결 구조·판 번호를 본다.
//   5.43 — «출입»이 [검수앱 사람 | 콘앱 기기] 두 쪽이 되고(콘앱 [목록] → 사용 기기 칩·판·급할 때 막힌 기기) 활동·비용·기타가 새 모습이 되어, 옛 모습을 세던 단언을 새 자리로 옮겼다(요청 흐름·판정·저장 단언은 그대로).
//   5.44 — 승인받았던 사람·기기의 [막기]는 확인창 대신 «그때의 요청서» 판([약속 위반으로 막기]·[그냥 막기])이 뜬다(검수사 2026-12-07 03:51). 그래서 [6]·[9]의 «한 번 묻고 막는다» 단언을
//          판 → [닫기]면 저장 안 함 · [그냥 막기]면 같은 저장으로 옮겼다. 요청 저장에 보관 기록 한 줄이 붙어 시간 제한 수가 3 → 4, 승인의 접근 열기에 {viaReq:true}가 붙었다(뜻은 같음).
//   실행 — node tools/smoke_usereq542.cjs <repoRoot>. 번들이 안 묶여도 실패다(건너뜀 없음). 실 Firebase 로 나가는 요청은 0건이어야 한다.
'use strict';
const { verGe, curVer } = require('./verGe.cjs');   // 판 번호 견주기 한 벌
const path = require('path');
const fs = require('fs');
const root = path.resolve(process.argv[2] || process.cwd());
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const noCmt = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');
let n = 0, bad = 0;
const ok = (c, m, d) => { n++; console.log((c ? '  PASS ' : '  FAIL ') + m + (c || d === undefined ? '' : `\n        → ${String(typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 500)}`)); if (!c) bad++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 4000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (fn()) return true; } catch (e) { /* 아직 안 그려짐 — 다시 본다 */ } await wait(25); } return false; };
const BAN = /차단|허용|오프|ON|부여|회수|(^|[^가-힣])온([^가-힣]|$)/;   // «출입» 화면에서 쓰지 않는 말
const OWNER = '김성일';

(async () => {
  const esb = require(path.join(root, 'node_modules/esbuild'));
  const { JSDOM } = require(path.join(root, 'node_modules/jsdom'));
  const FIX = JSON.parse(rd('tools/fixtures/usereq542_gate.json'));

  // ───────────────────────── ① 판정 한 벌 — useReq.js 순수 함수
  console.log('[1] 판정 한 벌(useReq.js)');
  const pure = esb.buildSync({ entryPoints: [path.join(root, 'src/useReq.js')], bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'error' });
  const pm = { exports: {} }; new Function('module', 'exports', 'require', pure.outputFiles[0].text)(pm, pm.exports, require);
  const U = pm.exports;
  const T = U.USE_REQ_TEXT;
  ok(T.title === '관리자에게 사용 요청하기' && T.promise === '열어 주시면 꾸준히 사용할 것을 약속합니다' && T.memoLabel === '하고 싶은 말 (안 적어도 됩니다)' && T.send === '사용 요청하기', '요청서 글 — 제목·약속·글 칸·단추(검수사가 정한 그대로)');
  ok(T.sent === '사용 요청을 보냈습니다. 관리자가 열어 주면 이 화면이 바로 걷힙니다.' && T.noHead === '이번에는 열어 드리지 못했습니다.'
    && T.noBody === '이 앱은 쓰는 만큼 자료 사용 요금이 나옵니다. 그래서 한 번에 쓸 수 있는 인원을 정해 두고, 자리가 나는 대로 차례로 열어 드리고 있습니다. 요청서는 다시 써서 보낼 수 있습니다.' && T.again === '다시 요청서 쓰기' && T.none === '들어온 사용 요청이 없습니다.', '보냄·거부·다시 쓰기·빈 목록 글');
  ok(U.useReqHead('tally', '최관식').head === '최관식 님은 지금 검수앱을 쓸 수 없습니다' && U.useReqHead('tally', '최관식').sub === '관리자가 열어 주어야 쓸 수 있습니다' && U.useReqHead('cone').head === '이 폰은 지금 콘앱을 쓸 수 없습니다', '막힌 화면 머리 두 줄(검수앱·콘앱)');
  const b0 = U.buildUseReq({ kind: 'tally', id: '최관식', promise: false, memo: 'x' }, 1000);
  const b1 = U.buildUseReq({ kind: 'tally', id: ' 최관식 ', promise: true, memo: '  새벽 작업에  \n 씁니다 ', role: '검수', dev: 'abcd1234efgh' }, 1796400000000);
  const b2 = U.buildUseReq({ kind: 'cone', id: 'K7Q2 m9xa-55tw', promise: true, memo: 'ㄱ'.repeat(300) }, 5);
  ok(!b0.ok && b0.reason === T.needPromise, '약속에 표시하지 않으면 요청서를 만들지 않는다');
  ok(b1.ok && b1.path === 'use_req/tally/최관식' && b1.rec.st === 'wait' && b1.rec.promise === true && b1.rec.memo === '새벽 작업에 씁니다' && b1.rec.role === '검수' && b1.rec.at === 1796400000000, '검수원 요청서 — use_req/tally/{이름} · 대기 · 글 정리', b1);
  ok(b2.ok && b2.path === 'use_req/cone/k7q2m9xa55tw' && b2.rec.memo.length === U.USE_REQ_MEMO_MAX && !('role' in b2.rec), '콘앱 요청서 — use_req/cone/{기기}(띄움·대문자 정리) · 글은 200자에서 자름', b2.path);
  ok(!U.buildUseReq({ kind: 'tally', id: 'a/b', promise: true }, 1).ok && !U.buildUseReq({ kind: 'tally', id: '', promise: true }, 1).ok && !U.buildUseReq({ kind: 'cone', id: 'abc', promise: true }, 1).ok && !U.buildUseReq({ kind: 'x', id: '최관식', promise: true }, 1).ok
    && U.useReqPath('tally', '최.관') === '' && U.useReqPath('cone', '../x') === '', '이름·기기 꼴이 아니면(키로 못 쓰는 글자 포함) 자리를 만들지 않는다');
  ok(U.useReqState(null) === 'none' && U.useReqState(b1.rec) === 'wait' && U.useReqState(U.rejectUseReq(b1.rec, OWNER, 9)) === 'no' && U.useReqState({ st: 'wait' }) === 'none' && U.useReqState({ promise: true, st: 'ok' }) === 'none', '상태 — 없음·대기·거부(약속 표시 없는 칸은 요청이 아니다)');
  ok(U.canWriteUseReq(null) && !U.canWriteUseReq(b1.rec) && U.canWriteUseReq(U.rejectUseReq(b1.rec, OWNER, 9)), '다시 요청 — 대기 중이면 못 쓰고, 없음·거부면 쓴다');
  ok(U.useReqView(undefined, false) === 'check' && U.useReqView(null, false) === 'form' && U.useReqView(b1.rec, false) === 'sent' && U.useReqView(b1.rec, true) === 'sent' && U.useReqView(U.rejectUseReq(b1.rec, OWNER, 9), false) === 'no' && U.useReqView(U.rejectUseReq(b1.rec, OWNER, 9), true) === 'form', '막힌 화면 모습 — 확인 중·요청서·보냄·거부·다시 쓰기');
  ok(U.fmtUseReqAt(Date.UTC(2026, 11, 5, 20, 2)) === '12-06 05:02' && U.fmtUseReqAt(0) === '', '요청 시각은 한국 시각 «12-06 05:02»(기기 시간대와 무관)');
  const tree0 = { tally: { 최관식: { ...b1.rec }, 송제욱: { ...b1.rec, id: '송제욱', at: 1796300000000, memo: '' }, 길태윤: { ...b1.rec, id: '길태윤' }, 김성일: { ...b1.rec, id: OWNER }, 클로드: { ...b1.rec, id: '클로드' }, 이형출: { ...b1.rec, id: '이형출', st: 'no' }, 김판석: { st: 'wait' } },
    cone: { k7q2m9xa55tw: { ...b2.rec, at: 7 }, p3hd55twab12: { ...b2.rec, id: 'p3hd55twab12', at: 9 }, zzzz: { ...b2.rec } } };
  const offFix = { 최관식: true, 송제욱: { name: '송제욱' }, 클로드: true, 이형출: true, 김판석: true, 김성일: true };
  const P0 = U.pendingUseReqs(tree0, { staffOff: offFix, skip: [OWNER, '클로드', '클로드2'], roleOf: () => '검수' });
  ok(P0.map((q) => q.key).join() === 'tally/최관식,tally/송제욱,cone/p3hd55twab12,cone/k7q2m9xa55tw', '대기 목록 — 약속하고 대기 중인 것만 · 검수앱 먼저 · 늦게 온 것이 위 · 소유자·숨김 계정·이미 열린 사람(길태윤)·거부된 것·꼴 아닌 칸은 뺀다', P0.map((q) => q.key));
  ok(P0[0].title === '최관식' && P0[0].tag === '검수 · 검수앱' && /^꾸준히 사용 약속함 · \d\d-\d\d \d\d:\d\d$/.test(P0[0].sub) && P0[0].memo === '새벽 작업에 씁니다' && P0[2].title === '콘앱 기기 p3hd 55tw ab12' && P0[2].tag === '', '줄 글 — «이름 · 직책 · 검수앱» · «콘앱 기기 <코드>» · «꾸준히 사용 약속함 · 시각» · 남긴 말', P0[0]);
  ok(U.pendingUseReqCount(tree0, { staffOff: offFix, skip: [OWNER, '클로드', '클로드2'] }) === 4 && U.pendingUseReqCount({}, {}) === 0 && U.pendingUseReqCount(null) === 0, '대기 수(헤더 숫자) = 목록 줄 수 · 빈 값은 0');

  // ───────────────────────── ② 실소스 번들 — 메모리 DB
  console.log('[2] 실소스 번들(메모리 DB) — 실자료 고정본');
  const M = path.join(root, 'tools/smoke_usereq542_memfb.js');
  const res = await esb.build({ entryPoints: [path.join(root, 'tools/smoke_usereq542_entry.jsx')], bundle: true, platform: 'browser', format: 'iife', write: false, logLevel: 'error',
    loader: { '.js': 'jsx', '.jsx': 'jsx', '.png': 'dataurl', '.json': 'json', '.css': 'empty', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl' }, jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, external: ['fs', 'path', 'url'],
    alias: { 'pdfjs-dist/build/pdf': path.join(root, 'tools/stub_pdfjs.js'), 'firebase/app': M, 'firebase/database': M, 'firebase/storage': M, 'firebase/messaging': M } });
  const code = res.outputFiles[0].text;
  ok(/sandbox/.test(code) && !/firebaseio\.com/.test(code), '시험 번들 — firebase SDK 를 메모리 DB 로 바꿔 끼웠다');
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/#/owner' });
  const w = dom.window, doc = w.document;
  const net = [];
  const shallow = [];   // 종전부터 있던 읽기 GET(활동 로그·접속 기록의 옛 날짜 정리용 ?shallow=true 목록 · 미르 설정 mir_config)은 빈 값으로 답하고 따로 센다
  w.fetch = (...a) => { const u = String(a[0]); if ((/\/(activity_log|access_log)\.json\?shallow=true$/.test(u) || /\/mir_config\.json$/.test(u)) && !(a[1] && a[1].method)) { shallow.push(u); return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(/mir_config/.test(u) ? null : {}) }); } net.push(u); return Promise.reject(new Error('연막검사 — 네트워크 없음')); };
  w.__sbxRawFetch = w.fetch;
  const errs = [];
  w.addEventListener('error', (e) => errs.push(String(e.message)));
  const ce = w.console.error; w.console.error = (...a) => { const s = a.map(String).join(' '); errs.push(s.split('\n')[0].slice(0, 200)); };
  const warns = []; w.console.warn = (...a) => warns.push(a.map(String).join(' ').slice(0, 200));
  const confirms = []; let confirmAns = true;
  w.confirm = (m) => { confirms.push(String(m)); return confirmAns; };
  const alerts = []; w.alert = (m) => alerts.push(String(m));
  w.scrollTo = () => {};
  //  시계 — 고정본을 받은 때(2026-12-06 18:02 KST)로 맞춘다. 접속 기록 화면이 «최근 30일»을 오늘부터 세므로, 나중에 돌려도 같은 숫자가 나오게 한다(흐름은 실제 시계대로 흐른다).
  const FIXNOW = Date.UTC(2026, 11, 6, 9, 2, 0);
  w.eval(`(function(){ var RD = Date, T0 = ${FIXNOW}, R0 = RD.now(); function now(){ return T0 + (RD.now() - R0); } class FD extends RD { constructor(...a){ if (a.length === 0) super(now()); else super(...a); } static now(){ return now(); } } window.Date = FD; })();`);
  let threw = '';
  try { w.eval(code); } catch (e) { threw = String(e && e.stack || e); }
  const A = w.__U542;
  ok(!threw && A && typeof A.mountOwner === 'function', '화면·저장 통로를 띄웠다', threw);
  if (!A) { console.log('\n✗ 5.42 사용 요청 연막검사 — 번들을 띄우지 못했다'); process.exit(1); }
  const DB = A.sbx;
  //  5.52: 앱은 admin_guard 를 창구로만 — 연막은 메모리 DB 로 같은 일을 하는 흉내(tools/guardLocal.cjs)
  w.__GM_GUARD_LOCAL__ = require(path.join(__dirname, 'guardLocal.cjs'))(() => { const v = DB.getAt('admin_guard'); return v === undefined ? null : JSON.parse(JSON.stringify(v)); }, (pt) => { for (const [k, v] of Object.entries(pt)) DB.setAt('admin_guard/' + k, v); });
  const seed = (top, v) => { DB.setAt(top, v); DB.markLoaded(top); };
  for (const k of ['staffOff', 'staffList', 'cone_allow', 'dev_access', 'matrix_editors', 'access_log']) seed(k, JSON.parse(JSON.stringify(FIX[k])));
  seed('admin_guard', { admins: { [OWNER]: { pwHash: 'x', salt: 'y', grantedBy: '(초기)' } } });   // 관리자 보호 값은 고정본에 없다(비밀번호 칸) — 소유자 한 명만 둔 꼴로 넣는다
  for (const k of ['use_req', 'exec_view', 'inspectors', 'deletedStaff', 'mir_model_log', 'ai_call_log', 'mir_websearch', 'mir_config', 'ai_console']) DB.markLoaded(k);   // 고정본에 없는 자리 — 빈 것으로 둔다(AI 비용 패널이 읽는 자리 포함)
  A.staff.setServerRoles(FIX.staffList);   // App 의 명단 구독이 하는 일
  const getAt = (p) => { const v = DB.getAt(p); return v === undefined ? null : JSON.parse(JSON.stringify(v)); };
  const writes = () => DB.state.log.filter((l) => l.op !== 'get');
  const $ = (sel, el) => (el || doc).querySelector(sel);
  const $$ = (sel, el) => [...(el || doc).querySelectorAll(sel)];
  const click = (el) => { if (!el) throw new Error('누를 것이 없다'); el.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); };
  const setText = (el, v) => { Object.getOwnPropertyDescriptor(w.HTMLTextAreaElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new w.Event('input', { bubbles: true })); };
  const gateText = () => ($('[data-gate-body]') || { textContent: '' }).textContent;
  const reqN = () => Number(($('[data-gate-reqn]') || { getAttribute: () => '-1' }).getAttribute('data-gate-reqall'));   // 5.43: 두 쪽 합(헤더 👑 와 같은 수) — 쪽마다의 수는 data-gate-reqn
  const side = async (k) => { click($(`[data-owner-segbtn="${k}"]`)); await until(() => $('[data-gate-body]') && $('[data-gate-body]').getAttribute('data-gate-side') === k); await wait(60); };
  const openNames = () => $$('[data-gate-open] [data-gate-chip]').map((b) => b.textContent);

  // ── 관리앱 «출입» 첫 화면 — 실자료
  console.log('[3] 관리앱 «출입» — 실자료 고정본 첫 화면');
  A.mountOwner({ inspector: OWNER, inspectors: {}, extraStaff: FIX.staffList, deletedStaff: {} });
  await until(() => openNames().length > 0 && /막힌 사람 23명/.test(gateText()) && reads().filter((x) => x === 'cone_allow').length === 1);
  const offNames = Object.keys(FIX.staffOff);
  const hidden = A.staff.HIDDEN_STAFF;
  const allNames = A.staff.allStaffNames().filter((x) => !hidden.includes(x));
  const expectOpen = allNames.filter((x) => !offNames.includes(x));
  ok($('[data-owner-root]') && $('[data-owner-root]').getAttribute('data-owner-tab') === 'gate' && $('[data-owner-gate]'), '관리앱 첫 화면은 «출입»이다');
  ok(reqN() === 0 && /사용 요청 0건/.test(gateText()) && $('[data-gate-noreq]') && $('[data-gate-noreq]').textContent === T.none, '요청이 없으면 «사용 요청 0건» · «들어온 사용 요청이 없습니다.»');
  ok(openNames().length === 14 && openNames().length === expectOpen.length && expectOpen.every((x) => openNames().includes(x)) && /사용자 14명/.test(gateText()), `사용자 14명 — 지금 쓸 수 있는 사람만 이름 칩(고정본 명단 ${allNames.length}명 − 막힘 ${allNames.length - expectOpen.length}명)`, openNames());
  ok(offNames.every((x) => !openNames().includes(x)) && !hidden.some((x) => gateText().includes(x)), '막힌 사람 23명과 숨김 계정(클로드·클로드2)은 이 화면에 이름이 없다');
  ok(/repeat\(4,/.test($('[data-gate-open]').getAttribute('style') || ''), '이름 칩은 한 줄 네 명');
  const ownChip = $(`[data-gate-chip="${OWNER}"]`);
  ok(ownChip && ownChip.getAttribute('data-gate-state') === 'owner' && /#f0c040|240, 192, 64/.test(ownChip.getAttribute('style')), '소유자 칩은 금색');
  ok($('[data-gate-urgent]').textContent === '급할 때 — 요청 없이 직접 열기 (막힌 사람 23명)', '맨 아래 «급할 때 — 요청 없이 직접 열기 (막힌 사람 23명)»', $('[data-gate-urgent]').textContent);
  ok($$('[data-owner-tabbtn]').map((b) => b.textContent).join(' · ') === '출입 · 인원 관리 · 활동 · 비용 · 기타', '아래 탭 줄 «출입 · 인원 관리 · 활동 · 비용 · 기타»(5.55)');
  ok(!BAN.test(gateText()), '«출입» 화면 글에 차단·허용·온·오프·ON·부여·회수가 없다', (gateText().match(BAN) || [''])[0]);
  const reads = () => w.__ur542Reads || [];
  ok(reads().length > 0 && !reads().some((x) => /access_log|activity_log|reports/.test(x)) && reads().filter((x) => x === 'sub:use_req').length === 1 && reads().filter((x) => x === 'cone_allow').length === 1, '첫 화면(검수앱 사람 쪽)은 접속 기록·활동 로그·작업 보고를 읽지 않는다 — 요청 목록 구독 하나와 기기 목록 한 번 읽기뿐(읽는 양을 늘리지 않는다)', reads());
  await side('cone');
  await until(() => $('[data-gate-conen]') && $('[data-gate-conen]').getAttribute('data-gate-conen') === '21' && $$('[data-gate-cone] [data-cone-chip]').length === 21);
  ok($('[data-gate-conen]').getAttribute('data-gate-conen') === '21' && /사용 기기\s*21대/.test(gateText()) && $$('[data-gate-cone] [data-cone-chip]').length === 21 && !!$('[data-gate-coneurgent]'), '5.43 [콘앱 기기] 쪽 — «사용 기기 21대» 칩 21개 · «급할 때 — 요청 없이 직접 열기 (막힌 기기 N대)»');
  ok(reads().filter((x) => /^access_log/.test(x)).length > 0, '5.43 콘앱 기기 쪽을 열 때 비로소 접속 기록(30일)을 한 번 읽는다');
  await side('tally');
  const w0 = writes().length;

  // ── 막힌 사람 — 검수앱 막힌 화면
  console.log('[4] 검수앱 막힌 화면 — 최관식(실자료에서 막혀 있는 사람)');
  A.staff.setStaffOff(FIX.staffOff);
  ok(A.staff.isStaffOff('최관식') && A.staff.lockedNameOf({ 최관식: true }, '', '최관식') === '최관식' && A.staff.lockedNameOf({ 최관식: true }, '최관식', '') === '최관식', '막힘 판정은 그대로 — 로그인을 시도한 사람·로그인해 있다 덮인 사람 둘 다 같은 이름으로 덮는다');
  A.mountLock('최관식');
  await until(() => $('[data-usereq-form]'));
  const lock = () => $('[data-testid="access-lock"]');
  ok(lock() && $('img[alt="자물쇠"]', lock()) && /^data:image\/png;base64,/.test($('img', lock()).getAttribute('src')), '자물쇠 그림은 그대로(PNG)');
  ok($('[data-lock-head]').textContent === '최관식 님은 지금 검수앱을 쓸 수 없습니다' && lock().textContent.includes('관리자가 열어 주어야 쓸 수 있습니다'), '«최관식 님은 지금 검수앱을 쓸 수 없습니다» · «관리자가 열어 주어야 쓸 수 있습니다»');
  ok(lock().textContent.includes(T.title) && $('[data-usereq-who]').textContent === '최관식 · 검수' && lock().textContent.includes(T.promise) && lock().textContent.includes(T.memoLabel) && $('[data-usereq-send]').textContent === T.send, '요청서 — 제목 · 요청하는 사람(이름 자동) · 약속 칸 · 글 칸 · [사용 요청하기]');
  ok(!$('[data-usereq-promise]').checked && $('[data-usereq-send]').getAttribute('aria-disabled') === 'true' && /#2a333d|42, 51, 61/.test($('[data-usereq-send]').getAttribute('style')), '약속 표시 전 — 단추가 꺼진 모양');
  click($('[data-usereq-send]')); await wait(120);
  ok(getAt('use_req') === null && writes().length === w0 && $('[data-usereq-form]') && $('[data-usereq-err]') && $('[data-usereq-err]').textContent === T.needPromise, '약속 표시 없이 누르면 저장되지 않는다(쓰기 0건 · 안내 한 줄)');
  ok(reqN() === 0, '관리 화면에도 요청이 뜨지 않는다');
  click($('[data-usereq-promise]')); await wait(60);
  setText($('[data-usereq-memo]'), '새벽 작업에 꼭 필요합니다'); await wait(30);
  ok($('[data-usereq-promise]').checked && $('[data-usereq-send]').getAttribute('aria-disabled') === 'false' && /#f0c040|240, 192, 64/.test($('[data-usereq-send]').getAttribute('style')), '약속에 표시하면 단추가 켜진다');
  //  저장 실패 — «보냈습니다»를 띄우지 않고 실패를 알린다
  w.__ur542Fail = true;
  click($('[data-usereq-send]')); await until(() => $('[data-usereq-err]'));
  ok(!$('[data-usereq-sent]') && $('[data-usereq-err]') && $('[data-usereq-err]').textContent.startsWith(T.sendFail) && getAt('use_req') === null && $('[data-usereq-promise]').checked && $('[data-usereq-memo]').value === '새벽 작업에 꼭 필요합니다', '저장 실패 — «보냈습니다»를 띄우지 않고 «요청을 보내지 못했습니다 — …»(쓴 글은 그대로)', $('[data-usereq-err]') && $('[data-usereq-err]').textContent);
  w.__ur542Fail = false;
  click($('[data-usereq-send]')); await until(() => $('[data-usereq-sent]'));
  const r1 = getAt('use_req/tally/최관식');
  ok($('[data-usereq-sent]') && $('[data-usereq-sent]').textContent.includes(T.sent) && $('[data-usereq-sent]').textContent.includes(T.sentSub) && !$('[data-usereq-form]'), '보내면 «사용 요청을 보냈습니다. 관리자가 열어 주면 이 화면이 바로 걷힙니다.»');
  ok(r1 && r1.st === 'wait' && r1.promise === true && r1.memo === '새벽 작업에 꼭 필요합니다' && r1.id === '최관식' && r1.kind === 'tally' && r1.role === '검수' && verGe(r1.ver, '5.00'), '저장 — use_req/tally/최관식 {약속·글·시각·대기}', r1);
  ok(!$$('button, a, nav', lock()).length, '보낸 뒤 화면에는 누를 것이 없다(메뉴·단추 0)');
  //  앱을 다시 열어도 이 상태 · 두 건이 되지 않는다
  A.unmountLock(); await wait(30); A.mountLock('최관식'); await until(() => $('[data-usereq-sent]'));
  const dup = await A.fb.fbSendUseReq({ kind: 'tally', id: '최관식', promise: true, memo: '또 보냄' });
  const r1b = getAt('use_req/tally/최관식');
  ok($('[data-usereq-sent]') && !$('[data-usereq-form]') && dup.ok && dup.dup === true && r1b.at === r1.at && r1b.memo === r1.memo && Object.keys(getAt('use_req/tally')).length === 1, '대기 중에 앱을 다시 열어도 «보냄» 상태이고, 다시 보내도 요청은 한 건 그대로다', { dup, n: Object.keys(getAt('use_req/tally') || {}) });

  // ── 관리 화면에 요청이 뜬다
  console.log('[5] 관리앱 — 요청 줄 · 거부 · 다시 쓰기 · 승인');
  await until(() => reqN() === 1);
  const row = () => $('[data-gate-req="tally/최관식"]');
  ok(reqN() === 1 && row() && /최관식\s*검수 · 검수앱/.test(row().textContent) && new RegExp(`꾸준히 사용 약속함 · ${U.fmtUseReqAt(r1.at)}`).test(row().textContent) && $('[data-gate-req-memo]', row()).textContent === '💬 새벽 작업에 꼭 필요합니다', '«사용 요청 1건» — 최관식 · 검수 · 검수앱 · 꾸준히 사용 약속함 · 요청 시각 · 남긴 말 한 줄', row() && row().textContent);
  const okB = $('[data-gate-ok]', row()), noB = $('[data-gate-no]', row());
  ok(okB.textContent === '승인' && /#3ddc84|61, 220, 132/.test(okB.getAttribute('style')) && noB.textContent === '거부' && /#ff6b6b|255, 107, 107/.test(noB.getAttribute('style')), '줄마다 [승인](초록)·[거부](빨강)');
  //  콘앱 요청은 뒤(③)에서 문지기로 보낸다 — 여기서는 저장 통로만 먼저 본다
  click(noB); await until(() => reqN() === 0);
  const r2 = getAt('use_req/tally/최관식');
  ok(reqN() === 0 && !row() && r2 && r2.st === 'no' && r2.doneBy === OWNER && getAt('staffOff/최관식') && !openNames().includes('최관식'), '[거부] — 요청 줄만 사라지고 최관식은 막힌 채(staffOff 그대로 · 요청 칸은 거부 표시)', r2);
  await until(() => $('[data-usereq-no]'));
  ok($('[data-usereq-no]') && $('[data-usereq-no]').textContent.includes(T.noHead) && $('[data-usereq-no]').textContent.includes(T.noBody) && $('[data-usereq-again]').textContent === T.again && !$('[data-usereq-form]'), '거부되면 막힌 화면이 «이번에는 열어 드리지 못했습니다.» · 요금·인원 설명 · [다시 요청서 쓰기]');
  A.unmountLock(); await wait(30); A.mountLock('최관식'); await until(() => $('[data-usereq-no]'));
  ok(!!$('[data-usereq-no]'), '거부 뒤 앱을 다시 열어도 거부 화면이다');
  click($('[data-usereq-again]')); await until(() => $('[data-usereq-form]'));
  ok($('[data-usereq-form]') && !$('[data-usereq-promise]').checked && $('[data-usereq-memo]').value === '' && $('[data-usereq-send]').getAttribute('aria-disabled') === 'true', '[다시 요청서 쓰기] — 약속 표시부터 다시(표시 꺼짐 · 글 비움)');
  click($('[data-usereq-promise]')); await wait(40); click($('[data-usereq-send]')); await until(() => $('[data-usereq-sent]') && reqN() === 1);
  ok(getAt('use_req/tally/최관식').st === 'wait' && !getAt('use_req/tally/최관식').doneAt && reqN() === 1 && Object.keys(getAt('use_req/tally')).length === 1, '다시 보내면 대기로 돌아오고 관리 화면에 다시 뜬다(여전히 한 건)');
  click($('[data-gate-ok]', row())); await until(() => reqN() === 0 && openNames().includes('최관식'));
  ok(getAt('staffOff/최관식') === null && getAt('use_req/tally/최관식') === null && reqN() === 0 && openNames().includes('최관식') && /사용자 15명/.test(gateText()) && /막힌 사람 22명/.test(gateText()), '[승인] — 접근이 열리고(staffOff 칸 지움 = 지금의 «접근 온»과 같은 저장) 요청 줄이 사라지며 사용자 15명에 들어온다');
  ok($('[data-gate-notice="ok"]') && /최관식 — 승인했습니다/.test($('[data-gate-notice]').textContent), '승인 결과를 화면에 알린다');
  A.staff.setStaffOff(getAt('staffOff') || {});
  ok(!A.staff.isStaffOff('최관식') && A.staff.lockedNameOf({}, '최관식', '최관식') === '', '승인되면 자물쇠 판정이 풀린다 — App 이 막힌 화면을 걷는다(접근을 켰을 때와 같은 동작)');
  A.unmountLock();

  // ── 이름 칩 → 판 — 막기 · 권한 스위치 넷
  console.log('[6] 이름 칩 → 판 — [막기] · 권한 스위치 넷 · 소유자');
  confirms.length = 0;
  click($('[data-gate-chip="최관식"]')); await until(() => $('[data-gate-sheet="최관식"]'));
  const sheet = () => $('[data-gate-sheet]');
  ok(sheet() && $('[data-gate-toggle]', sheet()).textContent === '막기' && $$('[data-gate-perm]', sheet()).map((x) => x.getAttribute('data-gate-perm')).join() === '관리자,개발용,매트릭스,임원진,테스터' && $('[data-gate-retire]', sheet()).textContent === '퇴사 처리' && $('[data-gate-kick]', sheet()).textContent === '접속 기록 지우기', '판 — 큰 [막기] · 권한 스위치 다섯(관리자·개발용·매트릭스·임원진·테스터 — 5.54 임원진) · 퇴사 처리 · 접속 기록 지우기');
  //  5.44: 최관식은 위에서 요청서로 승인받았다 — [막기]를 누르면 확인창 대신 그때의 요청서 판이 뜬다
  click($('[data-gate-toggle]', sheet())); await until(() => $('[data-owner-sheet="cutask:tally:최관식"]'));
  const cutSheet = () => $('[data-owner-sheet="cutask:tally:최관식"]');
  ok(cutSheet() && $('[data-cutask-pick="promise"]', cutSheet()).textContent === '약속 위반으로 막기' && $('[data-cutask-pick="plain"]', cutSheet()).textContent === '그냥 막기' && /새벽 작업에 꼭 필요합니다|남긴 말 없음/.test(cutSheet().textContent) && confirms.length === 0, '5.44 승인받았던 사람의 [막기] — 그때의 요청서 판 · [약속 위반으로 막기] · [그냥 막기](확인창 없음)', cutSheet() && cutSheet().textContent);
  click($('[data-owner-sheet-close]', cutSheet())); await wait(150);
  ok(getAt('staffOff/최관식') === null && !cutSheet(), '[막기]는 한 번 묻고, 아니오면 저장하지 않는다(5.44: 요청서 판을 [닫기]하면 저장하지 않는다)');
  click($('[data-gate-toggle]', sheet())); await until(() => cutSheet());
  click($('[data-cutask-pick="plain"]', cutSheet())); await until(() => getAt('staffOff/최관식') && !openNames().includes('최관식'));
  const so = getAt('staffOff/최관식');
  ok(so && so.name === '최관식' && so.by === OWNER && !openNames().includes('최관식') && $('[data-gate-toggle]', sheet()).textContent === '열기', '[막기] — staffOff/최관식 {name, by, at}(«인원 관리»에서 막는 것과 같은 저장) · 사용자 칸에서 빠진다', so);
  ok(getAt('use_req/tally/최관식') === null && U.canWriteUseReq(getAt('use_req/tally/최관식')), '승인했던 사람을 다시 막으면 요청 칸이 비어 있어 다시 요청서를 쓸 수 있다');
  A.mountLock('최관식'); await until(() => $('[data-usereq-form]'));
  ok(!!$('[data-usereq-form]') && !$('[data-usereq-sent]') && !$('[data-usereq-no]'), '다시 막힌 최관식의 화면은 새 요청서다');
  A.unmountLock();
  click($('[data-gate-sheet-close]')); await until(() => !sheet());
  //  권한 스위치 — 길태윤(실자료에서 열려 있는 검수)
  click($('[data-gate-chip="길태윤"]')); await until(() => $('[data-gate-sheet="길태윤"]'));
  const sw = (label) => $(`[data-gate-perm="${label}"] [role="switch"]`, sheet());
  ok(['관리자', '개발용', '매트릭스', '테스터'].every((k) => sw(k).getAttribute('aria-checked') === 'false' && !sw(k).disabled), '길태윤 — 스위치 넷 모두 꺼져 있고 누를 수 있다');
  confirms.length = 0;
  click(sw('개발용')); await until(() => getAt('dev_access/길태윤'));
  click(sw('매트릭스')); await until(() => (getAt('matrix_editors') || []).includes('길태윤'));
  click(sw('테스터')); await until(() => (getAt('staffList/길태윤') || {}).role === '테스터');
  click(sw('관리자')); await until(() => getAt('admin_guard/admins/길태윤'));
  A.staff.setServerRoles(getAt('staffList'));
  A.mountOwner({ inspector: OWNER, inspectors: {}, extraStaff: getAt('staffList'), deletedStaff: {} });
  await until(() => sw('테스터').getAttribute('aria-checked') === 'true' && sw('관리자').getAttribute('aria-checked') === 'true');
  ok(getAt('dev_access/길태윤').grantedBy === OWNER && getAt('matrix_editors').join() === '김성일,길태윤' && getAt('staffList/길태윤').role === '테스터' && getAt('admin_guard/admins/길태윤').grantedBy === OWNER, '스위치 넷 — dev_access · matrix_editors · staffList role · admin_guard 에 정해진 꼴로 저장된다');
  ok(['관리자', '개발용', '매트릭스', '테스터'].every((k) => sw(k).getAttribute('aria-checked') === 'true'), '저장 뒤 스위치 넷이 켜진 모양으로 바뀐다');
  ok(confirms.length === 4 && confirms.every((c) => /길태윤/.test(c)), '권한마다 확인을 한 번씩 묻는다', confirms.length);
  click(sw('개발용')); await until(() => getAt('dev_access/길태윤') === null);
  click(sw('매트릭스')); await until(() => (getAt('matrix_editors') || []).join() === '김성일');
  click(sw('관리자')); await until(() => getAt('admin_guard/admins/길태윤') === null);
  ok(getAt('dev_access/길태윤') === null && getAt('matrix_editors').join() === '김성일' && getAt('admin_guard/admins/길태윤') === null, '스위치를 다시 누르면 권한이 걷힌다');
  const gateSay = confirms.concat(alerts).concat($$('[data-gate-notice]').map((x) => x.textContent)).join('\n');
  ok(!BAN.test(gateSay), '«출입»의 확인창·알림 글에도 차단·허용·온·오프·ON·부여·회수가 없다', (gateSay.match(BAN) || [''])[0] + ' | ' + gateSay.slice(0, 200));
  click($('[data-gate-sheet-close]')); await until(() => !sheet());
  //  소유자 칩
  click($(`[data-gate-chip="${OWNER}"]`)); await until(() => $(`[data-gate-sheet="${OWNER}"]`));
  ok(!$('[data-gate-toggle]', sheet()) && $('[data-gate-owner-fixed]', sheet()) && sw('관리자').disabled && sw('관리자').getAttribute('aria-checked') === 'true' && sw('매트릭스').getAttribute('aria-checked') === 'true', '소유자 판에는 [막기]가 없다 · 관리자 스위치는 켜진 채 고정');
  const ownOff = await A.fb.fbSetStaffOff(OWNER, OWNER, true);
  ok(!ownOff.ok && ownOff.reason === 'owner' && getAt('staffOff/' + OWNER) === null, '저장 통로도 소유자는 막지 않는다(금지 규칙 그대로)');
  click($('[data-gate-sheet-close]')); await until(() => !sheet());
  //  마지막 매트릭스 권한자·수석의 테스터 — 금지 규칙
  click($('[data-gate-chip="전우수"]')); await until(() => $('[data-gate-sheet="전우수"]'));
  ok(sw('테스터').disabled && /수석 권한이 이미 있음/.test($('[data-gate-perm="테스터"]', sheet()).textContent), '수석검수(전우수)는 테스터 스위치가 잠겨 있다(옛 인원 관리 창에서 단추를 숨기던 규칙)');
  click($('[data-gate-sheet-close]')); await until(() => !sheet());

  // ── 급할 때 — 요청 없이 직접 열기 · 대기 중이던 요청도 빠진다
  console.log('[7] «급할 때 — 요청 없이 직접 열기» · 대기 중인 사람을 직접 열면 요청도 빠진다');
  const sj = await A.fb.fbSendUseReq({ kind: 'tally', id: '송제욱', promise: true, memo: '', role: '검수' });
  await until(() => reqN() === 1);
  ok(sj.ok && reqN() === 1 && $('[data-gate-req="tally/송제욱"]') && !$('[data-gate-req-memo]', $('[data-gate-req="tally/송제욱"]')), '송제욱(실자료에서 막힘)이 요청을 보냈다 — 남긴 말이 없으면 말 줄이 없다');
  click($('[data-gate-urgent]')); await until(() => $('[data-gate-offlist]'));
  const offChips = () => $$('[data-gate-offlist] [data-gate-chip]').map((b) => b.textContent);
  ok($('[data-gate-offn]').getAttribute('data-gate-offn') === '23' && offChips().length === 23 && offChips().includes('최관식') && offChips().includes('고현석') && offChips().includes('안용준') && !offChips().includes('길태윤'), '막힌 사람 23명 칩 목록(명단에 없는 고현석·안용준 포함)', offChips());
  ok(!BAN.test($('[data-gate-offlist]').textContent), '막힌 사람 목록 글에도 금지 낱말이 없다');
  click($('[data-gate-offlist] [data-gate-chip="송제욱"]')); await until(() => $('[data-gate-sheet="송제욱"]'));
  ok($('[data-gate-toggle]', sheet()).textContent === '열기' && $('[data-gate-toggle]', sheet()).getAttribute('data-gate-toggle') === 'open', '이름을 누르면 [열기]가 나온다');
  click($('[data-gate-toggle]', sheet())); await until(() => getAt('staffOff/송제욱') === null && reqN() === 0);
  ok(getAt('staffOff/송제욱') === null && getAt('use_req/tally/송제욱') === null && reqN() === 0, '대기 중인 사람을 «급할 때»로 직접 열면 그 요청도 대기에서 빠진다');
  click($('[data-gate-sheet-close]')); await until(() => !sheet());
  click($('[data-gate-offlist] [data-gate-chip="고현석"]')); await until(() => $('[data-gate-sheet="고현석"]'));
  ok(/명단에 없음 · 막힘/.test(sheet().textContent) && !$('[data-gate-perm]', sheet()) && $('[data-gate-toggle]', sheet()).textContent === '열기', '명단에 없는 이름은 «명단에 없음» — [열기]만 있고 권한 스위치는 없다');
  click($('[data-gate-sheet-close]')); await until(() => !sheet());
  click($('[data-gate-offclose]')); await until(() => !$('[data-gate-offlist]'));
  ok(!$('[data-gate-offlist]') && !!$('[data-gate-body]') && openNames().includes('송제욱'), '[닫기]로 «출입»으로 돌아온다 — 송제욱이 사용자 칸에 있다');

  // ───────────────────────── ③ 콘앱 문지기 — 같은 메모리 DB 에 REST 로 붙인다
  console.log('[8] 콘앱 막힌 화면(cone.html 문지기 · jsdom) — 같은 글·같은 판정');
  const cone = rd('public/cone.html');
  const gm = cone.match(/<script>\n\/\/ ── ★ ConeOne 3\.07[\s\S]*?<\/script>/);
  const gate = gm ? gm[0].replace(/^<script>/, '').replace(/<\/script>$/, '') : '';
  ok(!!gm && /ConeOne 3\.08/.test(gate) && /cone-usereq\.js/.test(gate), '문지기 스크립트에 3.08 사용 요청 절이 있다');
  const libSrc = rd('public/cone-usereq.js');
  const fresh = esb.buildSync({ entryPoints: [path.join(root, 'src/coneUseReq.entry.js')], bundle: true, format: 'iife', globalName: 'TallyUseReq', write: false, logLevel: 'error', target: 'es2017' }).outputFiles[0].text;
  const evalLib = (src) => { const d = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only' }); d.window.eval(src); const L = d.window.TallyUseReq; const out = L ? JSON.stringify({ t: L.USE_REQ_TEXT, h: L.useReqHead('cone'), h2: L.useReqHead('tally', '최관식'), b: L.buildUseReq({ kind: 'cone', id: 'tt98jeqb7ued', promise: true, memo: ' 가  나 ' }, 77), v: [undefined, null, { promise: true, st: 'wait' }, { promise: true, st: 'no' }].map((r) => [L.useReqView(r, false), L.useReqView(r, true)]), k: Object.keys(L).sort() }) : ''; d.window.close(); return out; };
  ok(evalLib(libSrc) !== '' && evalLib(libSrc) === evalLib(fresh), 'public/cone-usereq.js 는 지금의 src/useReq.js 를 묶은 것과 같은 답을 낸다(글·머리·요청서 모양·화면 판정 · 한 벌)');
  ok(Object.values(T).filter((s) => s.length >= 8).every((s) => !noCmt(gate).includes(s)) && !/님은 지금 검수앱을|이 폰은 지금 콘앱을/.test(cone), 'cone.html 에는 요청서 글을 손으로 다시 적지 않았다(글은 번들에서만 온다)');
  const DEV = 'k7q2m9xa55tw';   // 고정본 허가 목록에 없는 기기(막힌 폰)
  const DEV_OK = Object.keys(FIX.cone_allow)[0];   // 고정본에서 이미 허가된 기기
  ok(!FIX.cone_allow[DEV] && !!FIX.cone_allow[DEV_OK], '시험 기기 — 막힌 폰은 고정본 허가 목록에 없고, 허가된 폰은 고정본에 있는 기기다');
  const FBURL = 'https://greenmarinetally-default-rtdb.asia-southeast1.firebasedatabase.app/';
  async function runCone({ skip = false, lib = true, failPut = false, dev = DEV } = {}) {
    const d = new JSDOM('<!doctype html><html><head></head><body><div id="app">본체</div></body></html>', { url: 'https://greenmarine26.github.io/greenmarinetally/cone.html', runScripts: 'outside-only', pretendToBeVisual: true });
    const cw = d.window;
    cw.localStorage.setItem('tallyAccessDev', dev);
    if (skip) cw.localStorage.setItem('tallyAccessSkip', '1');
    const calls = [];
    const st = { failPut };
    cw.fetch = (u, opt) => {
      const url = String(u); const method = (opt && opt.method) || 'GET';
      calls.push(method + ' ' + url.replace(FBURL, '').replace(/\.json(\?_ck=\d+)?$/, ''));
      if (!url.startsWith(FBURL)) return Promise.reject(new Error('연막 — 다른 주소'));
      const p = decodeURIComponent(url.slice(FBURL.length).replace(/\.json(\?.*)?$/, ''));
      if (method === 'PUT') { if (st.failPut) return Promise.resolve({ ok: false, status: 503 }); DB.setAt(p, JSON.parse(opt.body)); return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(JSON.parse(opt.body)) }); }
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(getAt(p)) });
    };
    const cwarn = []; cw.console.warn = (...a) => cwarn.push(a.map(String).join(' '));
    cw.__CONEV = 'ConeOne 3.08';
    if (lib) cw.eval(libSrc);
    if (!cw.DbPass) cw.DbPass = { start: () => Promise.resolve({ state: 'error' }), recheck: () => Promise.resolve({ state: 'error' }), uid: () => '' };   // 5.56: 출입증 창구 «모름» — 종전 판정(자기 칸 읽기)을 잰다
    cw.eval(gate);
    await wait(60);
    const q = (sel) => cw.document.querySelector(sel);
    return { d, cw, calls, cwarn, st, q, box: () => cw.document.getElementById('coneGate'), G: cw.__coneGate };
  }
  let c = await runCone({ skip: true });
  ok(c.G.state === 'owner' && c.calls.length === 0 && !c.box(), '소유자·클로드 기기는 종전대로 — 묻지도 요청서를 보이지도 않는다');
  c.d.window.close();
  c = await runCone({ dev: DEV_OK });
  ok(c.G.state === 'ok' && !c.box() && !c.calls.some((x) => /use_req/.test(x)), '이미 허가된 기기는 종전대로 열리고 요청 칸을 읽지 않는다', c.calls);
  c.d.window.close();
  c = await runCone();
  await until(() => c.q('[data-usereq-form]'));
  const ctext = () => c.box().textContent;
  ok(c.G.state === 'blocked' && c.box().getAttribute('data-req-view') === 'form' && c.q('[data-lock-head]').textContent === '이 폰은 지금 콘앱을 쓸 수 없습니다' && ctext().includes('관리자가 이 폰을 열어 주어야 쓸 수 있습니다'), '막힌 폰 — «이 폰은 지금 콘앱을 쓸 수 없습니다»');
  c.q('[data-usereq-memoopen]').click(); await wait(30);
  ok(ctext().includes('콘앱 사용 요청') && ctext().includes(T.whoCone) && c.q('[data-usereq-who]').textContent === 'k7q2 m9xa 55tw' && ctext().includes(T.promise) && ctext().includes(T.memoLabel) && c.q('[data-usereq-send]').textContent === T.send, '요청서 — 머리 «콘앱 사용 요청» · «이 폰의 기기인식번호» 자동 · 같은 약속 칸 · 같은 글 칸 · [사용 요청하기]');
  ok(/콘앱 이용 안내/.test(ctext()) && /양해를 부탁드립니다/.test(ctext()) && c.q('#coneGateQr') && c.q('#coneGateDev').textContent === 'k7q2 m9xa 55tw' && !c.q('#coneGateRetry'), '이용 안내·QR 은 접혀 있고 기기인식번호는 한 곳 · 요청서를 쓰는 중에는 [다시 확인] 없음');
  ok(ctext().indexOf('콘앱 사용 요청') < ctext().indexOf('콘앱 이용 안내'), '요청서가 이용 안내보다 위에 있다');
  ok(c.calls.join() === `GET cone_allow/${DEV},GET use_req/cone/${DEV}`, '읽기는 자기 허가 칸과 자기 요청 칸 둘뿐이다', c.calls);
  c.q('[data-usereq-send]').click(); await wait(60);
  ok(!c.calls.some((x) => /^PUT/.test(x)) && c.q('[data-usereq-err]') && c.q('[data-usereq-err]').textContent === T.needPromise && getAt('use_req/cone') === null, '약속 표시 없이 누르면 저장되지 않는다(PUT 0건)');
  c.q('[data-usereq-promise]').click(); c.q('[data-usereq-promise]').dispatchEvent(new c.cw.Event('change', { bubbles: true })); await wait(30);
  c.q('[data-usereq-memo]').value = '2호기 콘 작업자입니다'; c.q('[data-usereq-memo]').dispatchEvent(new c.cw.Event('input', { bubbles: true }));
  ok(c.q('[data-usereq-promise]').checked && c.q('[data-usereq-send]').getAttribute('aria-disabled') === 'false', '약속에 표시하면 단추가 켜진다');
  c.st.failPut = true; c.q('[data-usereq-send]').click(); await until(() => c.q('[data-usereq-err]'));
  ok(!c.q('[data-usereq-sent]') && c.q('[data-usereq-err]').textContent.startsWith(T.sendFail) && getAt('use_req/cone') === null && c.cwarn.some((x) => /보내기 실패/.test(x)) && c.q('[data-usereq-memo]').value === '2호기 콘 작업자입니다', '저장 실패 — «보냈습니다»를 띄우지 않고 실패를 알린다(쓴 글은 그대로)', c.q('[data-usereq-err]').textContent);
  c.st.failPut = false; c.q('[data-usereq-send]').click(); await until(() => c.q('[data-usereq-sent]'));
  const cr = getAt('use_req/cone/' + DEV);
  ok(c.q('[data-usereq-sent]') && c.q('[data-usereq-sent]').textContent.includes(T.sent) && cr && cr.st === 'wait' && cr.promise === true && cr.kind === 'cone' && cr.id === DEV && cr.memo === '2호기 콘 작업자입니다' && cr.ver === 'ConeOne 3.08', '보내면 같은 «사용 요청을 보냈습니다 …» · use_req/cone/{기기} 에 대기로 저장', cr);
  await until(() => reqN() === 1);
  await side('cone');   // 5.43: 콘앱 요청 줄은 [콘앱 기기] 쪽에 뜬다
  const crow = () => $(`[data-gate-req="cone/${DEV}"]`);
  ok(reqN() === 1 && crow() && crow().textContent.includes('콘앱 기기 k7q2 m9xa 55tw') && crow().textContent.includes(`꾸준히 사용 약속함 · ${U.fmtUseReqAt(cr.at)}`) && crow().textContent.includes('💬 2호기 콘 작업자입니다'), '관리 화면 — «콘앱 기기 k7q2 m9xa 55tw» · 꾸준히 사용 약속함 · 시각 · 남긴 말', crow() && crow().textContent);
  //  콘앱을 다시 열어도 보냄 상태
  c.d.window.close(); c = await runCone(); await until(() => c.q('[data-usereq-sent]'));
  ok(c.q('[data-usereq-sent]') && !c.q('[data-usereq-form]') && !c.calls.some((x) => /^PUT/.test(x)), '대기 중에 콘앱을 다시 열어도 «보냄» 상태이고 다시 쓰지 않는다');
  click($('[data-gate-no]', crow())); await until(() => reqN() === 0);
  ok(getAt('use_req/cone/' + DEV).st === 'no' && getAt('cone_allow/' + DEV) === null && $('[data-gate-conen]').getAttribute('data-gate-conen') === '21', '[거부] — 요청 줄만 사라지고 그 기기는 막힌 채(기기 수 21대 그대로)');
  await c.G.pollOnce(); await until(() => c.q('[data-usereq-no]'));
  ok(c.q('[data-usereq-no]') && c.q('[data-usereq-no]').textContent.includes(T.noHead) && c.q('[data-usereq-no]').textContent.includes(T.noBody) && c.q('[data-usereq-again]').textContent === T.again, '콘앱도 거부되면 같은 글 — «이번에는 열어 드리지 못했습니다.» · 요금·인원 설명 · [다시 요청서 쓰기]');
  c.q('[data-usereq-again]').click(); await wait(30);
  ok(c.q('[data-usereq-form]') && !c.q('[data-usereq-promise]').checked && !c.q('[data-usereq-memo]') && !!c.q('[data-usereq-memoopen]'), '[다시 요청서 쓰기] — 약속 표시부터 다시(쓴 말은 비움)');
  c.q('[data-usereq-promise]').click(); c.q('[data-usereq-promise]').dispatchEvent(new c.cw.Event('change', { bubbles: true })); await wait(30);
  c.q('[data-usereq-send]').click(); await until(() => c.q('[data-usereq-sent]') && reqN() === 1);
  ok(getAt('use_req/cone/' + DEV).st === 'wait' && reqN() === 1, '다시 보내면 관리 화면에 다시 뜬다');
  click($('[data-gate-ok]', crow())); await until(() => reqN() === 0 && $('[data-gate-conen]').getAttribute('data-gate-conen') === '22');
  const ca = getAt('cone_allow/' + DEV);
  ok(ca && ca.by === OWNER && ca.how === 'req' && getAt('use_req/cone/' + DEV) === null && $('[data-gate-conen]').getAttribute('data-gate-conen') === '22', '[승인] — 그 기기를 연다(cone_allow 칸 = 지금의 기기 열기와 같은 저장) · 기기 수 22대 · 요청 줄 사라짐', ca);
  await c.G.pollOnce(); await wait(40);
  ok(c.G.state === 'ok' && !c.box() && c.cw.localStorage.getItem('coneAllowOk') === DEV, '승인되면 대기 중인 콘앱이 스스로 확인해 열린다(화면이 보일 때 1분에 한 번 · [다시 확인]으로도)');
  ok(/setTimeout\(tick, ?pollN<40\?15000:pollN>70\?300000:60000\)/.test(gate) && /pollN>70 && !lateWait\(\)/.test(gate) && /visibilityState/.test(gate), '스스로 확인은 처음 10분 15초마다·그 뒤 1분마다 · 많아야 70번(닫힌 채 연장·신청 답을 기다리는 폰만 5분마다 이어서) · 화면이 보일 때만(3.12 — 승인하면 바로 열리게)');
  c.d.window.close();
  //  요청서 부품을 못 받았을 때(아직 허가 없는 다른 폰)
  c = await runCone({ lib: false, dev: 'p3hd55twab12' });
  const sc = [...c.cw.document.querySelectorAll('script')].find((x) => /cone-usereq\.js/.test(x.src));
  ok(c.G.state === 'blocked' && !!sc && /준비하고 있습니다/.test(c.q('#coneReq').textContent) && /콘앱 이용 안내/.test(ctext()), '요청서 부품(cone-usereq.js)을 받는 동안에도 이용 안내·QR·기기 번호는 보인다');
  if (sc && sc.onerror) sc.onerror(); await wait(30);
  ok(c.q('[data-usereq-libfail]') && c.cwarn.some((x) => /요청서 부품/.test(x)), '부품을 못 받으면 «사용 요청서를 불러오지 못했습니다 …»라고 알린다(조용히 넘기지 않는다)');
  c.d.window.close();

  // ───────────────────────── ④ 탭 넷 — 있던 기능이 다 있다
  console.log('[9] 탭 넷 — 활동 · 비용 · 기타 · 콘앱 기기 [목록]');
  const tabTo = async (k) => { click($(`[data-owner-tabbtn="${k}"]`)); await until(() => $('[data-owner-root]').getAttribute('data-owner-tab') === k); await wait(250); };
  await until(() => $$('[data-gate-cone] [data-cone-chip]').length === 22);
  ok($$('[data-gate-cone] [data-cone-chip]').length === 22 && /사용 기기 22대/.test(gateText()), '5.43 콘앱 기기 쪽 — 승인한 기기까지 칩 22개');
  ok(!BAN.test(gateText()), '콘앱 기기 쪽 글도 열기·막기로만 말한다', (gateText().match(BAN) || [''])[0]);
  confirms.length = 0;
  click($(`[data-gate-cone] [data-cone-chip="${DEV}"]`)); await until(() => $(`[data-owner-sheet="cone:${DEV}"]`));
  ok($('[data-cone-toggle]').textContent === '막기' && $(`[data-owner-sheet="cone:${DEV}"]`).textContent.includes('k7q2 m9xa 55tw'), '5.43 칩을 누르면 판 — 고유 코드 전체 · 큰 [막기]');
  click($('[data-cone-toggle]')); await until(() => $(`[data-owner-sheet="cutask:cone:${DEV}"]`));   // 5.44: 요청서로 승인받은 기기 — 그때의 요청서 판
  ok(!!$(`[data-owner-sheet="cutask:cone:${DEV}"]`) && confirms.length === 0, '5.44 요청서로 승인받은 기기의 [막기] — 그때의 요청서 판이 먼저 뜬다');
  click($('[data-cutask-pick="plain"]')); await until(() => getAt('cone_allow/' + DEV) === null && $$('[data-gate-cone] [data-cone-chip]').length === 21);
  ok(getAt('cone_allow/' + DEV) === null && confirms.length === 0 && !BAN.test($('[data-gate-body]').textContent), '기기 [막기] — 한 번 묻고 cone_allow 칸을 지운다(5.44: 요청서 판의 [그냥 막기]가 그 물음이다)');
  ok($('[data-gate-conen]').getAttribute('data-gate-conen') === '21', '막은 뒤 «사용 기기 21대»');
  click($('[data-gate-coneurgent]')); await until(() => $('[data-conedev-list]'));
  ok($('[data-coneallow-input]') && $('[data-coneallow-add]').textContent === '열기' && !BAN.test($('[data-conedev-list]').textContent), '5.43 «급할 때» 막힌 기기 목록 — 기기 번호로 [열기] 칸이 있다(옛 [목록] 안의 것)');
  click($('[data-conedev-close]')); await until(() => !$('[data-conedev-list]'));
  await side('tally');
  await tabTo('act');
  await until(() => $('[data-owner-act]') && $('[data-act-grid="tally"], [data-act-empty]'));
  const actText = $('[data-owner-pane="act"]').textContent;
  ok(/누가 썼나/.test(actText) && /몇 시에 쓰나/.test(actText) && /선박별 인원/.test(actText) && !/막힌 뒤|접속시도|시도/.test(actText), '5.43 활동 — 누가 썼나 · 몇 시에 쓰나 · 선박별 인원(막힌 뒤 시도 칸 없음)');
  click($('[data-owner-segbtn="cone"]')); await until(() => $('[data-owner-act="cone"]'));
  ok(/7일 쓴 기기 \d+대 중/.test($('[data-owner-pane="act"]').textContent) && !$('[data-accesslog-voy]') && !$('[data-accesslog-cone]'), '5.43 활동 콘앱 — 누가 썼나(기기 칸표) · 콘앱 많이 연 배 막대 없음');
  const alReads = reads().filter((x) => /^access_log/.test(x)).length;
  await tabTo('cost');
  await until(() => $('[data-accesslog-usage]'));
  const costText = $('[data-owner-pane="cost"]').textContent;
  ok(/클로드 AI/.test(costText) && /이번 달 쓴 돈/.test(costText) && $('[data-accesslog-usage]') && /Firebase 받은 양/.test(costText) && $$('[data-accesslog-usageday]').length > 0, '비용 — 클로드 AI 카드 + Firebase 받은 양(실자료 날짜별)');
  ok(alReads > 0 && reads().filter((x) => /^access_log/.test(x)).length === alReads, '활동 → 비용으로 넘어갈 때 접속 기록을 다시 읽지 않는다(한 번 읽은 것을 같이 쓴다)');
  await tabTo('etc');
  const etc = $('[data-owner-menu]');
  ok(etc && $$('[data-etc-tile]', etc).map((b) => b.getAttribute('data-etc-tile')).join() === 'shift,add,pw,dev,ret,bak,key,card' && !$('[data-danger-zone]') && !/인원 관리|모든 작업 보고 삭제|위험 구역/.test(etc.textContent), '5.43 기타 — 타일 여덟(교대 시각·인원 추가·비밀번호·신뢰 기기·퇴사자·백업·5.55 AI 검색 키·5.84 인사 카드) · 위험 구역·인원 관리 창 입구 없음');
  click($('[data-etc-tile="shift"]')); await until(() => $('[data-etc-shift]'));
  ok(!!$('[data-etc-shift] [data-shiftsnap]'), '기타 — [교대 시각] 타일이 교대 시각 판을 연다');
  click($('[data-etc-shift] [data-owner-sheet-close]')); await until(() => !$('[data-etc-shift]'));
  await tabTo('gate');
  ok(!!$('[data-gate-body]') && reqN() === 0 && /사용자 15명/.test(gateText()), '«출입»으로 돌아오면 지금 상태 그대로(사용자 15명 — 14 + 승인 1 − 다시 막기 1 + 직접 열기 1)', gateText().slice(0, 60));
  //  QR 로 들어온 카드 — 그대로 맨 위에
  A.unmountOwner(); await wait(30);
  w.location.hash = '#/owner/cone/abcd1234wxyz';
  A.mountOwner({ inspector: OWNER, inspectors: {}, extraStaff: getAt('staffList'), deletedStaff: {} });
  await until(() => $('[data-coneallow-ask]'));
  const gateEl = $('[data-owner-gate]');
  ok($('[data-coneallow-ask]') && gateEl.firstElementChild === $('[data-coneallow-ask]') && /이 폰을 열까요/.test($('[data-coneallow-ask]').textContent) && !/허용/.test($('[data-coneallow-ask]').textContent), 'QR 로 들어온 «이 폰을 열까요?» 카드는 그대로 «출입» 맨 위에 뜬다(5.43 — «허용» 낱말 없음)');
  //  비소유자
  A.unmountOwner(); await wait(30); w.location.hash = '#/owner';
  const logLen = DB.state.log.length, readLen = reads().length;
  A.mountOwner({ inspector: '이현규', inspectors: {}, extraStaff: {}, deletedStaff: {} }); await wait(200);
  ok($('[data-owner-denied]') && !$('[data-owner-gate]') && !$('[data-owner-tabs]') && DB.state.log.length === logLen && reads().length === readLen, '소유자가 아니면 «소유자 전용» 안내만 — 요청 목록·명단을 읽지도 그리지도 않는다');
  let thrown = '';
  try { A.fb.fbSubscribeUseReqs('이현규', () => {}); } catch (e) { thrown = String(e && e.message); }
  const rj = await A.fb.fbRejectUseReq('이현규', 'tally', '최관식').then(() => '', (e) => String(e && e.message));
  const ap = await A.fb.fbApproveUseReq('이현규', 'tally', '최관식').then(() => '', (e) => String(e && e.message));
  ok(/소유자만/.test(thrown) && /소유자만/.test(rj) && /소유자만/.test(ap), '요청 목록 구독·승인·거부는 소유자만(저장 통로 문지기)');
  A.unmountOwner();

  // ───────────────────────── ⑤ 헤더 👑 숫자
  console.log('[10] 헤더 👑 — 대기 중인 요청 수');
  A.mountHeader({ inspector: OWNER, onOpenOwner: () => {}, ownerReqCount: 3 }); await wait(150);
  const crown = () => $('[data-hdr-owner]');
  ok(crown() && $('[data-hdr-owner-n]', crown()) && $('[data-hdr-owner-n]', crown()).textContent === '3' && /#e5342b|229, 52, 43/.test($('[data-hdr-owner-n]', crown()).getAttribute('style')) && /top: ?-/.test($('[data-hdr-owner-n]', crown()).getAttribute('style')) && /right: ?-/.test($('[data-hdr-owner-n]', crown()).getAttribute('style')), '요청 3건 — 👑 단추 오른쪽 위 빨간 숫자 3');
  A.mountHeader({ inspector: OWNER, onOpenOwner: () => {}, ownerReqCount: 0 }); await wait(80);
  ok(crown() && !$('[data-hdr-owner-n]'), '0건이면 숫자가 없다');
  A.mountHeader({ inspector: '이현규', onOpenOwner: null, ownerReqCount: 5 }); await wait(80);
  ok(!crown() && !$('[data-hdr-owner-n]'), '소유자가 아니면 👑 도 숫자도 없다');
  A.unmountHeader();
  ok(net.length === 0, `네트워크 요청 0건 — 실 Firebase 에 읽기도 쓰기도 나가지 않았다(종전부터 있던 읽기 GET ${shallow.length}건은 빈 값으로 답함)`, net.slice(0, 5));
  ok(errs.length === 0, '화면 오류 0건', errs.slice(0, 4));
  w.console.error = ce;
  dom.window.close();

  // ───────────────────────── ⑥ 연결 구조 · 판 번호
  console.log('[11] 연결 구조 · 판 번호');
  const app = rd('src/App.jsx'), hd = rd('src/components/Header.jsx'), op = rd('src/pages/OwnerPage.jsx'), lk = rd('src/components/AccessLockScreen.jsx'), fb = noCmt(rd('src/firebase.js')), ur = rd('src/useReq.js'), sa = rd('src/useStaffActions.js'), md = rd('src/components/OwnerStaff.jsx') + rd('src/components/OwnerEtc.jsx'), bs = rd('build.sh');
  ok(/^\/\/ 사용 요청/.test(ur) && !/from '(react|\.\/firebase\.js|\.\/utils\.js)'/.test(ur), '판정 한 벌 파일(useReq.js) — 첫 줄 역할 주석 · React·firebase·utils 를 부르지 않는 순수 함수');
  ok(/if \(!isOwnerName\(inspector\)\) \{ setUseReqTree\(\{\}\); setUseReqErr\(''\); return undefined; \}\s*try \{ return fbSubscribeUseReqs\(inspector, \(t\) =>/.test(app) && /pendingUseReqCount\(useReqTree, \{ staffOff: staffOffMap, skip: \[inspector, \.\.\.HIDDEN_STAFF\], deleted: deletedStaff, coneAllow: reqConeAllow \|\| undefined \}\)/.test(app) && /ownerReqCount=\{ownerReqCount\}/.test(app) && /ownerReqErr=/.test(app), 'App — 요청 목록은 소유자일 때만 구독하고, 헤더 숫자는 같은 판정(pendingUseReqCount · 5.43 퇴사자·열린 기기 뺌)으로 센다 · 구독 실패는 헤더에 알린다');
  ok(/return <AccessLockScreen name=\{lockedName\} \/>/.test(app) && app.indexOf('<AccessLockScreen name={lockedName} />') < app.indexOf("if (!inspector || route.name === 'login' || needChoice)"), 'App — 막힌 사람(로그인 시도·로그인해 있다 덮인 사람)은 같은 막힌 화면 하나로 간다');
  ok(/pendingUseReqs\(reqTree, \{ staffOff: act\.staffOff, skip: \[inspector, \.\.\.HIDDEN_STAFF\]/.test(op) && /gatePeople\(names, act\.staffOff, \{ owner: inspector, hidden: HIDDEN_STAFF, deleted: deletedStaff \}\)/.test(op), '관리앱 — 헤더와 같은 판정·같은 제외(소유자·숨김 계정)로 목록을 만든다');
  ok(/fbSubscribeMyUseReq\('tally', who,/.test(lk) && !/fbSubscribeUseReqs/.test(lk) && /fbSubscribeMyUseReq[\s\S]{0,300}useReqPath\(kind, id\)/.test(fb), '막힌 사람은 자기 칸 하나(use_req/tally/{이름})만 구독한다');
  ok(/export function fbSubscribeUseReqs\(by, cb, onErr\) \{\s*assertOwner\(/.test(fb) && /export async function fbApproveUseReq\(by, kind, id, rawKey\) \{\s*assertOwner\(/.test(fb) && /export async function fbRejectUseReq\(by, kind, id, rawKey\) \{\s*assertOwner\(/.test(fb), '목록 구독·승인·거부 — 소유자만(assertOwner)');
  const sendFn = fb.slice(fb.indexOf('export async function fbSendUseReq'), fb.indexOf('export function fbSubscribeUseReqs'));
  const apFn = fb.slice(fb.indexOf('export async function fbApproveUseReq'), fb.indexOf('export async function fbRejectUseReq'));
  ok((sendFn.match(/_withTimeout\(/g) || []).length >= 4 && !/await (get|set|remove)\(/.test(sendFn) && !/await (get|set|remove)\(/.test(apFn) && !/await (get|set|remove)\(/.test(fb.slice(fb.indexOf('export async function fbRejectUseReq'))), '요청 저장·승인·거부의 읽기·쓰기는 전부 시간 제한(_withTimeout)을 건다');
  ok(/fbSetStaffOff\(by, id, false(, \{ viaReq: true \})?\)/.test(apFn) && /fbSetConeAllow\(by, id, true, 'req'\)/.test(apFn), '승인 = 지금의 접근 열기·기기 열기 저장을 그대로 부른다(저장 한 벌)');
  ok((op.match(/useStaffActions\(\{/g) || []).length === 1 && !/useStaffActions\(/.test(noCmt(md)) && /<OwnerStaff people=\{people\} act=\{act\}/.test(op) && /import useStaffActions from '\.\.\/useStaffActions\.js'/.test(op) && !/fbSetStaffOff|fbSetDevAccess|fbSetMatrixEditors|fbSetStaffRole/.test(noCmt(md)) && !/fbSetStaffOff|fbSetDevAccess|fbSetMatrixEditors|fbSetStaffRole/.test(noCmt(op)) && /fbSetStaffOff\(current, name, turnOff\)/.test(sa), '막기·권한 저장은 useStaffActions 한 벌 — 관리앱이 한 번 불러 «출입»·«인원 관리»·«기타»가 같은 처리기를 쓴다(두 벌 없음)');
  ok(!/words|SAY\b/.test(noCmt(op) + noCmt(sa)) && /^const T = \{$/m.test(sa) && !BAN.test(noCmt(sa).slice(noCmt(sa).indexOf('const T = {'), noCmt(sa).indexOf('\n};', noCmt(sa).indexOf('const T = {')))), '5.63 확인창 글은 한 벌 — 옛 창의 글(차단·부여·회수)이 남지 않았다');
  ok(Object.values(T).filter((s) => s.length >= 8).every((s) => !noCmt(lk).includes(s) && !noCmt(op).includes(s)), '막힌 화면·관리 화면 소스에 요청서 글을 다시 적지 않았다(useReq.js 한 곳)');
  ok(/esbuild src\/coneUseReq\.entry\.js --bundle --outfile=public\/cone-usereq\.js[\s\S]{0,200}--global-name=TallyUseReq/.test(bs) && /node tools\/smoke_usereq542\.cjs/.test(bs), 'build.sh — 콘앱용 한 벌 번들을 만들고 이 연막검사를 돌린다');
  ok(/'use_req'/.test(rd('src/sandbox/memfb.js')) && ['fbSendUseReq', 'fbSubscribeMyUseReq', 'fbSubscribeUseReqs', 'fbApproveUseReq', 'fbRejectUseReq'].every((x) => new RegExp(`export const ${x} =`).test(rd('tools/fb_stub_search.js'))), '시험장 빈 자리에 use_req · firebase 스텁에 새 이름 다섯');
  ok(/막혔을 때 사용 요청하는 법/.test(rd('src/data/helpData.js')) && /사용 요청/.test(rd('src/data/featureIndex.js')), '매뉴얼 «막혔을 때 사용 요청하는 법» · 기능 찾기 낱말');
  const utils = rd('src/utils.js');
  ok(verGe(curVer(utils), '5.42'), 'APP_VERSION TallyOne 5.42 이후');
  const note = (utils.match(/export const APP_NOTE = '([^']*)'/) || [])[1] || '';
  ok(!/^5\.42 /.test(note) || (/사용 요청/.test(note) && (note.match(/[.!?](\s|$)/g) || []).length <= 2 && !/['\/]/.test(note) && note.length < 120 && !/관리앱|관리 화면|승인|거부|출입/.test(note)), 'APP_NOTE — 두 문장 이내 · 막힌 화면에서 사용 요청을 보낼 수 있다는 것만(관리 화면 이야기 없음)', note);
  ok(/window\.__CONEV='ConeOne (?:3\.(?:0[89]|[1-9]\d)|[4-9]\.\d\d)(-\d\d)?';/.test(cone) && /\/\/ \(앞 판\) window\.__CONEV='ConeOne 3\.07';/.test(cone), '콘앱 판 3.08 이후(앞 판 주석 관례)');
  ok(!/staffOff|StaffOff/.test(cone), '콘앱은 검수앱 접근 명단(staffOff)을 보지 않는다(종전대로)');

  console.log(bad ? `\n✗ 5.42 사용 요청 연막검사 — 통과 ${n - bad} · 실패 ${bad}` : `\n✓ 5.42 사용 요청 연막검사 — 통과 ${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✗ 5.42 사용 요청 연막검사 실행 실패', e); process.exit(1); });
