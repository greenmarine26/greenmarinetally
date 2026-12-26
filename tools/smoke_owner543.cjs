// 5.43 연막검사 — 관리앱 2차(출입 두 쪽 · 퇴사자 · 콘앱 기기 칩 · 활동 세 칸 · 비용 카드 · 기타 타일 여섯) + 5.42 검수 결함 일곱 손질.
//   실자료 고정본(tools/fixtures/owner543_20261207.json — 실 RTDB GET 2026-12-07 00:16 KST)을 메모리 DB 에 올리고, 정답은 이 검사가 원자료에서 따로 센다(앱 함수로 세지 않는다).
//   ① 판정·집계 한 벌(useReq.js · ownerBoard.js) ② 실소스 화면(jsdom) — 출입 검수앱 사람·콘앱 기기 · 퇴사자 판 · 급할 때 · 요청 승인·거부(꼴 다른 열쇠·이미 열린 기기·퇴사자 요청) ·
//   ③ 활동 ④ 비용 ⑤ 기타 ⑥ 헤더 «!» ⑦ 연결 구조·판 번호. 실 Firebase 로 나가는 요청은 0건이어야 한다. 번들이 안 묶여도 실패다(건너뜀 없음).
//   실행 — TZ=Asia/Seoul node tools/smoke_owner543.cjs <repoRoot>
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
const BAN = /차단|허용|오프|ON|부여|회수|해제|(^|[^가-힣])온([^가-힣]|$)/;   // «출입»·판·확인창에서 쓰지 않는 말
const OWNER = '김성일';
const HIDDEN = ['클로드', '클로드2'];
//  고정본을 받은 때 — 2026-12-07 00:16 KST. «최근 30일»·«7일»을 이 날부터 센다(나중에 돌려도 같은 숫자).
const FIXNOW = Date.UTC(2026, 11, 6, 15, 16, 0);

(async () => {
  if (process.env.TZ !== 'Asia/Seoul') console.log('  (알림) TZ=Asia/Seoul 로 돌려야 날 경계가 앱과 같다 — build.sh 는 그렇게 돈다');
  const esb = require(path.join(root, 'node_modules/esbuild'));
  const { JSDOM } = require(path.join(root, 'node_modules/jsdom'));
  const FIX = JSON.parse(rd('tools/fixtures/owner543_20261207.json'));

  // ───────────────────────── 정답 — 원자료에서 따로 센다
  const dayKey = (t) => { const d = new Date(t + 9 * 3600000); const p = (x) => String(x).padStart(2, '0'); return `${p(d.getUTCFullYear() % 100)}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}`; };
  const days30 = Array.from({ length: 30 }, (_, i) => dayKey(FIXNOW - i * 86400000));
  const days7 = Array.from({ length: 7 }, (_, i) => dayKey(FIXNOW - i * 86400000)).reverse();
  const accRows = days30.flatMap((k) => Object.values(FIX.access_log[k] || {}).map((v) => ({ ...v, day: k })));
  const skipDev = new Set(accRows.filter((r) => r.t === 'skip').map((r) => r.d));
  const coneDays = {};
  for (const r of accRows) if ((r.t === 'cone' || r.t === 'coneVoy') && r.d && !skipDev.has(r.d)) (coneDays[r.d] = coneDays[r.d] || new Set()).add(r.day);
  const allowKeys = Object.keys(FIX.cone_allow);
  const ansBlockedDev = Object.keys(coneDays).filter((d) => !FIX.cone_allow[d]).map((d) => ({ d, n: coneDays[d].size })).sort((a, b) => b.n - a.n);
  const ansTT = coneDays.tt98jeqb7ued;
  const ansRetired = Object.values(FIX.deletedStaff).sort((a, b) => b.deletedAt - a.deletedAt).map((x) => x.name);
  const ansBlocked = Object.keys(FIX.staffOff).filter((x) => !FIX.deletedStaff[x] && x !== OWNER).sort();
  const ansUsers = ['성창모', '이강익', '전우수', '김성일', '최관식', '이형출', '최원형'];   // 그림·따로 센 답(명단 − 막힘 − 퇴사 · 숨김 계정 뺌)
  const actRows = days7.flatMap((k) => Object.entries(FIX.activity_log[k] || {}).map(([id, v]) => ({ ...v, id, day: k })));
  const tallyCnt = {};
  for (const r of actRows) { if (!r.who || r.who === OWNER || HIDDEN.includes(r.who)) continue; const o = tallyCnt[r.who] || (tallyCnt[r.who] = { total: 0, by: {} }); if (r.type !== 'view') continue; o.total++; o.by[r.day] = (o.by[r.day] || 0) + 1; }   // «틀린 숫자» 판(2026-12-25): 칸 숫자 = 화면 열기만(로그인만 한 사람도 줄은 남는다)
  const tallyHours = Array(24).fill(0);
  for (const r of actRows) if (r.who && r.who !== OWNER && !HIDDEN.includes(r.who)) tallyHours[new Date(r.at + 9 * 3600000).getUTCHours()]++;
  const tallyShip = {};
  for (const r of actRows) if (r.who && r.who !== OWNER && !HIDDEN.includes(r.who) && r.type === 'view' && r.route === 'voyage' && r.voyageKey) (tallyShip[r.voyageKey.split('_')[0]] = tallyShip[r.voyageKey.split('_')[0]] || new Set()).add(r.who);
  const cone7 = accRows.filter((r) => days7.includes(r.day) && (r.t === 'cone' || r.t === 'coneVoy') && !skipDev.has(r.d));
  const coneUse7 = {};
  for (const r of cone7) if (FIX.cone_allow[r.d]) coneUse7[r.d] = (coneUse7[r.d] || 0) + 1;
  const coneShip = {};
  for (const r of cone7) if (r.t === 'coneVoy') (coneShip[r.vsl || String(r.k).split('_')[0]] = coneShip[r.vsl || String(r.k).split('_')[0]] || new Set()).add(r.d);
  console.log(`  (정답) 사용자 ${ansUsers.length} · 퇴사자 ${ansRetired.length} · 막힌 사람 ${ansBlocked.length} · 콘앱 사용 기기 ${allowKeys.length} · 막힌 기기 ${ansBlockedDev.length}(첫 ${ansBlockedDev[0].d.slice(0, 4)} ${ansBlockedDev[0].n}일) · TT98 ${ansTT.size}일 · 7일 쓴 콘앱 사용 기기 ${Object.keys(coneUse7).length}대`);

  // ───────────────────────── ② 실소스 번들
  const M = path.join(root, 'tools/smoke_usereq542_memfb.js');   // 5.42 연막과 같은 덮개(use_req 쓰기 실패를 일부러 낼 수 있다 · 읽은 자리를 센다)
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
  if (!A) { console.log('\n✗ 5.43 관리앱 연막검사 — 번들을 띄우지 못했다'); process.exit(1); }
  const U = A.UR, B = A.OB;

  // ───────────────────────── ① 판정·집계 한 벌
  console.log('[1] 판정·집계 한 벌(useReq.js · ownerBoard.js) — 실자료');
  A.staff.setServerRoles(FIX.staffList);
  const names = [...A.staff.allStaffNames()].sort(A.staff.compareStaff);
  const gp = U.gatePeople(names, FIX.staffOff, { owner: OWNER, hidden: A.staff.HIDDEN_STAFF, deleted: FIX.deletedStaff });
  ok(gp.open.length === 7 && ansUsers.every((x) => gp.open.some((p) => p.name === x)), '사용자 7명 — 명단 − 막힘 − 퇴사(소유자 포함)', gp.open.map((p) => p.name));
  ok(gp.blocked.length === 20 && gp.blocked.map((p) => p.name).sort().join() === ansBlocked.join() && !gp.blocked.some((p) => p.name === '고현석' || p.name === '안용준'), '막힌 사람 20명 = 지금 막힌 22명 − 퇴사자 고현석·안용준(결함 ⑤)', gp.blocked.map((p) => p.name));
  const rt = U.retiredPeople(FIX.deletedStaff, names, { hidden: A.staff.HIDDEN_STAFF, owner: OWNER });
  ok(rt.length === 11 && rt.map((r) => r.name).join() === ansRetired.join() && rt.find((r) => r.name === '고현석').inList === false && rt.find((r) => r.name === '안용준').inList === false, '퇴사자 11명 — 퇴사한 날 늦은 순 · 명단 밖 이름(고현석·안용준) 포함', rt.map((r) => r.name));
  const cb = B.coneDevBoard(FIX.cone_allow, accRows);
  ok(cb.allowed.length === 21 && cb.allowed[0].short === 'TT98' && cb.allowed[0].days === ansTT.size && cb.allowed[0].last === [...ansTT].sort().pop() && cb.allowed.every((o) => o.days === (coneDays[o.dev] ? coneDays[o.dev].size : 0)), `콘앱 사용 기기 21대 — 쓴 날은 따로 센 값과 같다(TT98 ${ansTT.size}일 · ${[...ansTT].sort().pop()})`, cb.allowed.slice(0, 3));
  ok(cb.blocked.length === ansBlockedDev.length && cb.blocked[0].days === ansBlockedDev[0].n && cb.blocked[0].short === 'P65L', `막힌 기기 ${ansBlockedDev.length}대 — 최근 30일 콘앱을 연 기기 중 허가 없는 것(쓴 날 많은 순 · 첫 P65L ${ansBlockedDev[0].n}일)`, cb.blocked.slice(0, 2));
  ok(B.coneDaysTone(8) === 'hi' && B.coneDaysTone(7) === 'mid' && B.coneDaysTone(5) === 'mid' && B.coneDaysTone(4) === 'lo' && B.cellTone(15) === 'hi' && B.cellTone(4) === 'mid' && B.cellTone(3) === 'lo' && B.cellTone(0) === 'none', '진하기 세 단 — 쓴 날 8·5·4 · 칸 숫자 15·4·1(그림 값)');
  const tb = B.activityBoard('tally', actRows, { days: days7, skip: [OWNER, ...HIDDEN] });
  ok(tb.people.length === Object.keys(tallyCnt).length && tb.people.every((p) => p.total === tallyCnt[p.id].total && days7.every((d) => (p.byDay[d] || 0) === (tallyCnt[p.id].by[d] || 0))), `검수앱 누가 썼나 — ${Object.keys(tallyCnt).join('·')} 칸 숫자가 따로 센 값과 같다(소유자·숨김 계정 뺌)`, tb.people);
  ok(tb.hours.join() === tallyHours.join(), '몇 시에 쓰나 — 24칸이 따로 센 값과 같다', tb.hours.join());
  ok(tb.ships.length === Object.keys(tallyShip).length && tb.ships.every((s) => s.n === tallyShip[s.vsl].size && s.names.join() === [...tallyShip[s.vsl]].sort((a, b) => a.localeCompare(b, 'ko')).join()), '선박별 인원(검수앱) — 그 배를 연 사람 수와 이름', tb.ships);
  const cg = B.activityBoard('cone', accRows, { days: days7, only: allowKeys });
  { const cn = B.activityBoard('cone', accRows, { days: days7, only: new Set(['없는기기']) }), ca = B.activityBoard('cone', accRows, { days: days7 }); ok(cn.total > 0 && cn.total === ca.total, `5.59-02 열린 기기 목록과 겹치는 기기가 없으면 거르지 않는다(«7일 쓴 기기 0대» 막기) — ${cn.total}/${ca.total}`); }
  ok(cg.total === Object.keys(coneUse7).length && cg.people.length === Math.min(10, cg.total) && cg.people.every((p) => p.total === coneUse7[p.id]), `콘앱 누가 썼나 — 7일 쓴 사용 기기 ${Object.keys(coneUse7).length}대 중 많이 쓴 10대`, cg.people.map((p) => p.label + ' ' + p.total));
  ok(cg.ships.every((s) => s.n === coneShip[s.vsl].size) && cg.ships.length === Object.keys(coneShip).length, '선박별 인원(콘앱) — 그 배를 연 기기 수', cg.ships.slice(0, 4));
  //  5.42 결함 ①④⑥ — 판정
  const tree = { tally: { 송제욱: { kind: 'tally', id: '송제욱', promise: true, st: 'wait', at: 5, dev: 'abcd1234wxyz' }, 안용준: { kind: 'tally', id: '안용준', promise: true, st: 'wait', at: 6 }, ' 이종현': { kind: 'tally', id: '이종현', promise: true, st: 'wait', at: 7 } },
    cone: { tt98jeqb7ued: { kind: 'cone', id: 'tt98jeqb7ued', promise: true, st: 'wait', at: 8 }, P65LQVLSZX3O: { kind: 'cone', id: 'P65LQVLSZX3O', promise: true, st: 'wait', at: 9 }, lqjqep7s0kf8: { kind: 'cone', id: 'lqjqep7s0kf8', promise: true, st: 'wait', at: 10 } } };
  const pr = U.pendingUseReqs(tree, { staffOff: FIX.staffOff, skip: [OWNER, ...HIDDEN], deleted: FIX.deletedStaff, coneAllow: FIX.cone_allow });
  ok(pr.map((q) => q.key).join() === 'tally/이종현,tally/송제욱,cone/lqjqep7s0kf8,cone/p65lqvlszx3o', '대기 — 이미 열린 콘앱 기기(TT98)·퇴사자(안용준)의 요청은 세지 않는다(결함 ①·⑤)', pr.map((q) => q.key));
  ok(pr.find((q) => q.id === '이종현').rawKey === ' 이종현' && pr.find((q) => q.kind === 'cone' && q.id === 'p65lqvlszx3o').rawKey === 'P65LQVLSZX3O' && U.useReqRawPath('cone', 'P65LQVLSZX3O') === 'use_req/cone/P65LQVLSZX3O' && U.useReqRawPath('cone', 'a/b') === '' && U.useReqRawPath('tally', 'x.y') === '', '꼴 다른 열쇠는 놓인 자리(rawKey)를 기억한다 — RTDB 열쇠로 못 쓰는 글자는 자리를 만들지 않는다(결함 ④)');
  ok(pr.find((q) => q.id === '송제욱').dev === 'ABCD' && pr.find((q) => q.id === '이종현').dev === '' && U.coneDevShort('tt98 jeqb') === 'TT98', '검수앱 요청 줄에 요청한 기기 코드 앞 넉 자(ABCD) — 기록이 없으면 비움(결함 ⑥)');
  ok(U.pendingUseReqCount(tree, { staffOff: FIX.staffOff, skip: [OWNER, ...HIDDEN] }) === 6, '허가 목록·퇴사 표시를 주지 않으면(못 읽음) 종전처럼 센다 — 빼는 쪽으로 속이지 않는다');

  // ───────────────────────── ② 출입 — 실자료 화면
  console.log('[2] 관리앱 «출입» — 검수앱 사람 · 퇴사자 · 급할 때 · 요청');
  const DB = A.sbx;
  //  5.52: 앱은 admin_guard 를 창구로만 — 연막은 메모리 DB 로 같은 일을 하는 흉내(tools/guardLocal.cjs)
  w.__GM_GUARD_LOCAL__ = require(path.join(__dirname, 'guardLocal.cjs'))(() => { const v = DB.getAt('admin_guard'); return v === undefined ? null : JSON.parse(JSON.stringify(v)); }, (pt) => { for (const [k, v] of Object.entries(pt)) DB.setAt('admin_guard/' + k, v); });
  const seed = (top, v) => { DB.setAt(top, v); DB.markLoaded(top); };
  for (const k of ['staffOff', 'staffList', 'cone_allow', 'dev_access', 'matrix_editors', 'access_log', 'activity_log', 'mir_model_log', 'ai_call_log', 'mir_websearch', 'ai_console', 'deletedStaff']) seed(k, JSON.parse(JSON.stringify(FIX[k])));
  DB.setAt('ai_console/at', Date.now());   // 5.70 가7: 고정본의 적은 때가 지난달이면 큰 숫자가 «—» 다 — 이번 달에 적은 값으로 맞춘다
  const DEV_HERE = A.getAdminDeviceId();
  seed('admin_guard', { admins: { [OWNER]: { pwHash: 'x', salt: 'y', grantedBy: '(초기)', devices: { [DEV_HERE]: { label: '이 폰(시험)', addedAt: FIXNOW - 86400000 }, devB: { label: '집 컴퓨터', addedAt: FIXNOW - 5 * 86400000 } } } } });
  seed('use_req', JSON.parse(JSON.stringify(tree)));
  for (const k of ['inspectors', 'mir_config', 'term_snapshot']) DB.markLoaded(k);
  A.staff.setStaffOff(FIX.staffOff);
  const getAt = (p) => { const v = DB.getAt(p); return v === undefined ? null : JSON.parse(JSON.stringify(v)); };
  const $ = (sel, el) => (el || doc).querySelector(sel);
  const $$ = (sel, el) => [...(el || doc).querySelectorAll(sel)];
  const click = (el) => { if (!el) throw new Error('누를 것이 없다'); el.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); };
  const setVal = (el, v) => { const proto = el.tagName === 'SELECT' ? w.HTMLSelectElement.prototype : w.HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v); el.dispatchEvent(new w.Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); };
  const gateText = () => ($('[data-gate-body]') || { textContent: '' }).textContent;
  const reads = () => w.__ur542Reads || [];
  const side = async (k) => { click($(`[data-owner-segbtn="${k}"]`)); await until(() => $('[data-gate-body]') && $('[data-gate-body]').getAttribute('data-gate-side') === k); await wait(80); };
  const tabTo = async (k) => { click($(`[data-owner-tabbtn="${k}"]`)); await until(() => $('[data-owner-root]').getAttribute('data-owner-tab') === k); await wait(250); };
  const notice = () => ($('[data-gate-notice]') || { textContent: '' }).textContent;
  A.mountOwner({ inspector: OWNER, inspectors: {}, extraStaff: FIX.staffList, deletedStaff: FIX.deletedStaff });
  await until(() => $$('[data-gate-open] [data-gate-chip]').length === 7 && $('[data-gate-reqn]'));
  const openNames = () => $$('[data-gate-open] [data-gate-chip]').map((b) => b.textContent);
  ok($('[data-owner-seg="gate"]') && $$('[data-owner-seg="gate"] [data-owner-segbtn]').map((b) => b.textContent.split(' · ')[0]).join() === '검수앱 사람,콘앱 기기' && $$('[data-owner-seg="gate"] button').every((b) => /minHeight|min-height/.test(b.getAttribute('style')) && /44px/.test(b.getAttribute('style'))), '맨 위 [검수앱 사람 | 콘앱 기기] 전환(44px)');
  ok(openNames().length === 7 && ansUsers.every((x) => openNames().includes(x)) && /사용자 7명/.test(gateText()) && $(`[data-gate-chip="${OWNER}"]`).getAttribute('data-gate-state') === 'owner', '사용자 7명 칩(소유자 금색) — 막힘·퇴사·숨김 계정 없음', openNames());
  ok(!$('[data-gate-retired]') && !/퇴사/.test(gateText()) && ansRetired.every((x) => !gateText().includes(x)), '5.63 «출입»에 퇴사자 줄·이름이 없다(«기타 › 퇴사자»에서만)');
  ok($('[data-gate-urgent]').textContent === '급할 때 — 요청 없이 직접 열기 (막힌 사람 20명)', '«급할 때 — 요청 없이 직접 열기 (막힌 사람 20명)» — 퇴사자를 뺐다', $('[data-gate-urgent]').textContent);
  ok($('[data-gate-reqn]').getAttribute('data-gate-reqn') === '2' && $('[data-gate-reqn]').getAttribute('data-gate-reqall') === '4' && $$('[data-gate-req]').map((x) => x.getAttribute('data-gate-req')).join() === 'tally/이종현,tally/송제욱', '검수앱 쪽에 검수앱 요청만 2건(두 쪽 합 4 — 이미 열린 기기·퇴사자 요청은 없다)');
  ok($('[data-gate-req="tally/송제욱"] [data-gate-req-dev]') && $('[data-gate-req="tally/송제욱"] [data-gate-req-dev]').textContent.includes('기기 ABCD') && !$('[data-gate-req="tally/이종현"] [data-gate-req-dev]'), '송제욱 요청 줄에 «기기 ABCD»(결함 ⑥)');
  ok(!/시도|\d+회/.test(gateText()) && !BAN.test(gateText()), '«출입»에 시도 횟수 글자가 없고 차단·허용·온·오프·부여·회수·해제가 없다', (gateText().match(BAN) || [''])[0]);
  ok(reads().filter((x) => /^access_log|^activity_log/.test(x)).length === 0 && reads().filter((x) => x === 'sub:use_req').length === 1 && reads().filter((x) => x === 'cone_allow').length === 1, '첫 화면(검수앱 사람)은 요청 목록 구독 하나·허가 목록 한 번뿐(읽는 양을 늘리지 않는다)', reads());
  //  퇴사자 판 — 5.63: «기타» 타일에서 연다
  await tabTo('etc'); click($('[data-etc-tile="ret"]')); await until(() => $('[data-owner-sheet="retired"]'));
  const retRows = () => $$('[data-retired]').map((x) => x.getAttribute('data-retired'));
  ok(retRows().join() === ansRetired.join() && /안용준\s*26-11-17/.test($('[data-retired="안용준"]').textContent) && /고현석\s*26-10-22/.test($('[data-retired="고현석"]').textContent) && $$('[data-retired-restore]').length === 11, '퇴사자 판 — 11명 퇴사한 날 순(안용준 26-11-17 · 고현석 26-10-22 포함) · 이름마다 [복구]', retRows());
  confirms.length = 0;
  click($('[data-retired-restore="안용준"]')); await until(() => getAt('deletedStaff/안용준') === null && /복구했습니다/.test(notice()));
  ok(getAt('deletedStaff/안용준') === null && confirms.length === 1 && /안용준/.test(confirms[0]) && /복구했습니다/.test(notice()), '[복구] — 한 번 묻고 deletedStaff/안용준 을 지운다 · 결과를 알린다');
  ok(!BAN.test($('[data-owner-sheet="retired"]').textContent), '퇴사자 판 글에 금지 낱말이 없다');
  DB.setAt('deletedStaff/안용준', FIX.deletedStaff.안용준);   // 되돌림(아래 단계는 고정본 그대로 본다)
  click($('[data-owner-sheet="retired"] [data-owner-sheet-close]')); await until(() => !$('[data-owner-sheet="retired"]'));
  await tabTo('gate');
  //  급할 때 — 막힌 사람
  click($('[data-gate-urgent]')); await until(() => $('[data-gate-offlist]'));
  const offChips = () => $$('[data-gate-offlist] [data-gate-chip]').map((b) => b.textContent);
  ok(offChips().length === 20 && !offChips().includes('고현석') && !offChips().includes('안용준') && offChips().sort().join() === ansBlocked.join() && !/시도|\d+회/.test($('[data-gate-offlist]').textContent), '급할 때 목록 — 막힌 사람 20명(퇴사자 없음 · 시도 횟수 없음)', offChips());
  //  결함 ② — 요청 칸 비우기 실패를 «성공»으로 넘기지 않는다
  w.__ur542Fail = true;
  click($('[data-gate-offlist] [data-gate-chip="송제욱"]')); await until(() => $('[data-gate-sheet="송제욱"]'));
  click($('[data-gate-toggle]', $('[data-gate-sheet="송제욱"]'))); await until(() => getAt('staffOff/송제욱') === null && /요청 줄을 지우지 못했습니다/.test(notice()));
  ok(getAt('staffOff/송제욱') === null && getAt('use_req/tally/송제욱') && /송제욱 님 열기는 저장했지만 사용 요청 줄을 지우지 못했습니다/.test(notice()) && $('[data-gate-notice]').getAttribute('data-gate-notice') === 'err' && warns.some((x) => /요청 칸을 비우지 못했습니다\(2번째/.test(x)), '열기는 저장됐는데 요청 칸을 못 비우면 한 번 더 해 보고 화면에 빨간 줄로 알린다(결함 ②)', notice());
  w.__ur542Fail = false;
  click($('[data-gate-sheet-close]')); await until(() => !$('[data-gate-sheet="송제욱"]'));
  click($('[data-gate-offclose]')); await until(() => !$('[data-gate-offlist]'));
  //  남은 송제욱 요청 줄 — [거부]로 정리된다(열린 사람의 묵은 칸은 대기에서 빠진다)
  ok(!$('[data-gate-req="tally/송제욱"]') && $('[data-gate-reqn]').getAttribute('data-gate-reqall') === '3', '열린 송제욱의 묵은 칸은 대기에서 빠진다(헤더 숫자와 같은 판정)');
  DB.setAt('use_req/tally/송제욱', null); DB.setAt('staffOff/송제욱', FIX.staffOff.송제욱);
  //  결함 ④ — 꼴 다른 열쇠(« 이종현») [승인]
  await until(() => $('[data-gate-req="tally/이종현"]'));
  click($('[data-gate-ok="tally/이종현"]')); await until(() => getAt('use_req/tally/ 이종현') === null && getAt('staffOff/이종현') === null);
  ok(getAt('use_req/tally/ 이종현') === null && getAt('use_req/tally/이종현') === null && getAt('staffOff/이종현') === null && /이종현 — 승인했습니다/.test(notice()) && openNames().includes('이종현'), '꼴 다른 열쇠(« 이종현»)의 요청도 [승인]으로 열리고 칸이 지워진다(결함 ④)', notice());
  //  QR 카드(결함 ③)
  A.unmountOwner(); await wait(30);
  w.location.hash = '#/owner/cone/abcd1234wxyz';
  A.mountOwner({ inspector: OWNER, inspectors: {}, extraStaff: FIX.staffList, deletedStaff: FIX.deletedStaff });
  await until(() => $('[data-coneallow-ask]'));
  const ask = $('[data-coneallow-ask]').textContent;
  ok(/이 폰을 열까요\?/.test(ask) && $('[data-coneallow-yes]').textContent === '열기' && !/허용|접속 기록/.test(ask), 'QR 카드 «이 폰을 열까요?» [열기] — «허용»·없어진 «🚪 접속 기록» 안내 없음(결함 ③)', ask);
  click($('[data-coneallow-yes]')); await until(() => getAt('cone_allow/abcd1234wxyz'));
  ok(getAt('cone_allow/abcd1234wxyz').how === 'qr' && /이 폰\(abcd 1234 wxyz\)을 열었습니다/.test($('[data-coneallow-ask]').textContent), '[열기] — cone_allow 칸 how:qr · «이 폰을 열었습니다»');
  DB.setAt('cone_allow/abcd1234wxyz', null);
  A.unmountOwner(); await wait(30); w.location.hash = '#/owner';
  A.mountOwner({ inspector: OWNER, inspectors: {}, extraStaff: FIX.staffList, deletedStaff: FIX.deletedStaff });
  await until(() => $('[data-gate-reqn]'));

  // ── 콘앱 기기 쪽
  console.log('[3] 관리앱 «출입» — 콘앱 기기 칩 · 판 · 급할 때 · 요청');
  await side('cone');
  await until(() => $$('[data-gate-cone] [data-cone-chip]').length === 21 && $('[data-gate-coneurgent]') && $('[data-gate-coneurgent]').getAttribute('data-gate-coneurgent') === String(ansBlockedDev.length));
  const chips = () => $$('[data-gate-cone] [data-cone-chip]');
  ok(/사용 기기 21대/.test(gateText()) && chips().length === 21 && chips()[0].textContent === `TT98${ansTT.size}일 · ${[...ansTT].sort().pop().slice(2, 4)}-${[...ansTT].sort().pop().slice(4, 6)}`, `«사용 기기 21대» 칩 — 첫 칩 TT98 «${ansTT.size}일 · 12-04»(앞 넉 자 대문자 · 쓴 날 · 마지막 날)`, chips()[0] && chips()[0].textContent);
  ok(/repeat\(4,/.test($('[data-gate-cone]').getAttribute('style')) && chips().every((c) => { const d = cb.allowed.find((o) => o.dev === c.getAttribute('data-cone-chip')); return d && c.getAttribute('data-cone-tone') === B.coneDaysTone(d.days); }), '한 줄 네 대 · 많이 쓸수록 진한 초록(세 단)');
  ok($('[data-gate-coneurgent]').textContent === `급할 때 — 요청 없이 직접 열기 (막힌 기기 ${ansBlockedDev.length}대)`, `«급할 때 — 요청 없이 직접 열기 (막힌 기기 ${ansBlockedDev.length}대)»`, $('[data-gate-coneurgent]').textContent);
  ok($('[data-gate-reqn]').getAttribute('data-gate-reqn') === '2' && $$('[data-gate-req]').map((x) => x.getAttribute('data-gate-req')).join() === 'cone/lqjqep7s0kf8,cone/p65lqvlszx3o' && /콘앱 기기 p65l qvls zx3o/.test(gateText()), '콘앱 쪽에 콘앱 요청만 2건 — 이미 열린 TT98 의 요청은 없다(결함 ①)');
  ok(!BAN.test(gateText()) && !/시도|\d+회/.test(gateText()), '콘앱 쪽 글에도 금지 낱말·시도 횟수가 없다', (gateText().match(BAN) || [''])[0]);
  ok(reads().filter((x) => /^access_log\//.test(x)).length === 30, '콘앱 기기 쪽을 처음 열 때 접속 기록 30일을 한 번 읽는다', reads().filter((x) => /^access_log/.test(x)).length);
  //  칩 → 판
  click(chips()[0]); await until(() => $('[data-owner-sheet="cone:tt98jeqb7ued"]'));
  const sh = $('[data-owner-sheet="cone:tt98jeqb7ued"]');
  ok(sh.textContent.includes('tt98 jeqb 7ued') && $('[data-cone-sheet-days]', sh).getAttribute('data-cone-sheet-days') === String(ansTT.size) && /마지막 날 12-04/.test(sh.textContent) && /주로 연 배 [A-Z]{4}\(\d+일\)/.test($('[data-cone-sheet-ships]', sh).textContent) && $('[data-cone-toggle]', sh).textContent === '막기' && Number(/min-height: ?(\d+)/.exec($('[data-cone-toggle]', sh).getAttribute('style'))[1]) >= 52, '판 — 고유 코드 전체 · 30일 쓴 날 · 마지막 날 · 주로 연 배 · 큰 [막기]', sh.textContent);
  ok(!BAN.test(sh.textContent), '판 글에 금지 낱말이 없다', (sh.textContent.match(BAN) || [''])[0]);
  //  결함 ① — 이미 열린 기기의 요청을 승인해도 cone_allow 칸을 덮지 않는다
  const before = getAt('cone_allow/tt98jeqb7ued');
  const ap1 = await A.fb.fbApproveUseReq(OWNER, 'cone', 'tt98jeqb7ued', 'tt98jeqb7ued');
  ok(ap1.ok && JSON.stringify(getAt('cone_allow/tt98jeqb7ued')) === JSON.stringify(before) && before.how === 'seed' && getAt('use_req/cone/tt98jeqb7ued') === null, '이미 열린 기기의 요청을 승인하면 요청 칸만 지우고 cone_allow 의 how·at·by 는 그대로(결함 ①)', getAt('cone_allow/tt98jeqb7ued'));
  confirms.length = 0;
  //  5.44: 바로 위에서 요청서로 승인받은 기기라 [막기]는 확인창 대신 그때의 요청서 판([약속 위반으로 막기]·[그냥 막기])이 뜬다 — [그냥 막기]가 그 물음이다
  click($('[data-cone-toggle]', sh)); await until(() => $('[data-owner-sheet="cutask:cone:tt98jeqb7ued"]'));
  click($('[data-cutask-pick="plain"]')); await until(() => getAt('cone_allow/tt98jeqb7ued') === null && chips().length === 20);
  ok(getAt('cone_allow/tt98jeqb7ued') === null && confirms.length === 0 && !BAN.test(confirms[0]) && /tt98 jeqb 7ued — 막았습니다/.test(notice()) && /사용 기기 20대/.test(gateText()), '[막기] — 한 번 묻고(금지 낱말 없음) 칸을 지운다 · 칩 20개');
  DB.setAt('cone_allow/tt98jeqb7ued', before);
  //  꼴 다른 열쇠(P65L… 대문자) [승인] · lqjq [거부]
  click($('[data-gate-ok="cone/p65lqvlszx3o"]')); await until(() => getAt('cone_allow/p65lqvlszx3o') && getAt('use_req/cone/P65LQVLSZX3O') === null);
  ok(getAt('cone_allow/p65lqvlszx3o').how === 'req' && getAt('use_req/cone/P65LQVLSZX3O') === null && getAt('use_req/cone/p65lqvlszx3o') === null, '대문자 열쇠의 콘앱 요청도 [승인]으로 열리고 칸이 지워진다(결함 ④)');
  click($('[data-gate-no="cone/lqjqep7s0kf8"]')); await until(() => (getAt('use_req/cone/lqjqep7s0kf8') || {}).st === 'no');
  ok(getAt('use_req/cone/lqjqep7s0kf8').st === 'no' && getAt('use_req/cone/lqjqep7s0kf8').doneBy === OWNER && $('[data-gate-reqn]').getAttribute('data-gate-reqall') === '0', '[거부] — 거부 표시 · 대기 0건');
  //  급할 때 — 막힌 기기
  click($('[data-gate-coneurgent]')); await until(() => $('[data-conedev-list]'));
  const bl = $$('[data-conedev-blocked] [data-cone-chip]');
  ok(bl.length === ansBlockedDev.length - 1 && bl[0].getAttribute('data-cone-tone') === 'blocked' && Number($('[data-conedev-blockedn]').getAttribute('data-conedev-blockedn')) === bl.length && !bl.some((c) => c.getAttribute('data-cone-chip') === 'p65lqvlszx3o'), `막힌 기기 목록 — 쓴 날 많은 순(방금 연 P65L 은 빠져 ${ansBlockedDev.length - 1}대)`, bl.length);
  ok($('[data-coneallow-input]') && $('[data-coneallow-add]').textContent === '열기' && !BAN.test($('[data-conedev-list]').textContent), '기기 번호로 직접 열기 칸이 여기 있다');
  const firstB = bl[0].getAttribute('data-cone-chip');
  click(bl[0]); await until(() => $(`[data-owner-sheet="cone:${firstB}"]`));
  ok($('[data-cone-toggle]', $(`[data-owner-sheet="cone:${firstB}"]`)).textContent === '열기', '막힌 기기를 누르면 판에 [열기]');
  click($('[data-cone-toggle]', $(`[data-owner-sheet="cone:${firstB}"]`))); await until(() => getAt('cone_allow/' + firstB));
  ok(getAt('cone_allow/' + firstB).how === 'code' && getAt('cone_allow/' + firstB).by === OWNER, '[열기] — cone_allow 칸 how:code(종전 기기 번호 열기와 같은 저장)');
  DB.setAt('cone_allow/' + firstB, null); DB.setAt('cone_allow/p65lqvlszx3o', null);
  setVal($('[data-coneallow-input]'), 'ZZZZ 1111 2222'); await wait(60);
  click($('[data-coneallow-add]')); await until(() => getAt('cone_allow/zzzz11112222'));
  ok(getAt('cone_allow/zzzz11112222').how === 'code', '기기 번호를 넣고 [열기] — 띄움·대문자를 정리해 연다');
  DB.setAt('cone_allow/zzzz11112222', null);
  click($('[data-conedev-close]')); await until(() => !$('[data-conedev-list]'));

  // ───────────────────────── ③ 활동
  console.log('[4] «활동» — 검수앱 · 콘앱 세 칸');
  const accReads = reads().filter((x) => /^access_log/.test(x)).length;
  await tabTo('act');
  await until(() => $('[data-act-grid="tally"]'));
  const act = () => $('[data-owner-pane="act"]');
  ok($('[data-owner-seg="act"]') && $$('[data-owner-seg="act"] button').map((b) => b.textContent).join() === '검수앱,콘앱', '맨 위 [검수앱 | 콘앱]');
  const cell = (id, d) => Number(($(`[data-act-cell="${id}|${d}"]`) || { getAttribute: () => '-1' }).getAttribute('data-n'));
  ok($$('[data-act-who]').map((b) => b.textContent).join() === tb.people.map((p) => p.id).join() && Object.keys(tallyCnt).every((x) => days7.every((d) => cell(x, d) === (tallyCnt[x].by[d] || 0))) && cell('이형출', '261204') === 31 && cell('이형출', '261202') === 16, '누가 썼나 — 사람 × 7일 칸표 · 칸 숫자 = 따로 센 값(화면 열기만 · 이형출 12-02 16 · 12-04 31)');   // «틀린 숫자» 판: 전 기록 27·50 → 화면 열기 16·31
  ok($$('[data-act-grid="tally"] > div').slice(1, 8).map((x) => x.textContent).join() === days7.map((d) => d.slice(4) + '일').join(), `날 머리 ${days7.map((d) => d.slice(4) + '일').join(' ')}`);
  ok($('[data-act-hours]').getAttribute('data-act-hours') === tallyHours.join(), '몇 시에 쓰나 — 24칸 = 따로 센 값');
  const obwh = $('[data-act-ships="tally"] [data-act-ship="OBWH"]');
  ok(obwh && /2명 · 이형출·최관식/.test(obwh.textContent) && $$('[data-act-ships="tally"] [data-act-ship]').length === Object.keys(tallyShip).length, '선박별 인원 — OBWH 2명 · 이형출·최관식');
  ok(!/막힌 뒤|접속시도|시도/.test(act().textContent) && !$('[data-accesslog-denied]'), '막힌 뒤 시도 칸이 없다(시도 횟수 글자 없음)');
  ok(reads().filter((x) => /^activity_log\//.test(x)).length === 7 && reads().filter((x) => /^access_log/.test(x)).length === accReads, '활동은 탭을 열 때 한 번 — 활동 기록 7일 읽기 · 접속 기록은 다시 읽지 않는다(구독 없음)', reads().filter((x) => /activity_log|access_log/.test(x)).length);
  click($('[data-act-who="이형출"]')); await until(() => $('[data-act-log="이형출"]'));
  const lg = $('[data-owner-sheet="act:이형출"]');
  const myRows = actRows.filter((r) => r.who === '이형출');
  ok(lg && new RegExp(`로그인 ${myRows.filter((r) => r.type === 'login').length}회 · 열람 ${myRows.filter((r) => r.type === 'view').length}건`).test(lg.textContent) && $$('[data-act-log="이형출"] > div.flex').length === myRows.length, `이름을 누르면 그 사람 시간순 기록 판(${myRows.length}줄 · 요약 줄)`);
  click($('[data-owner-sheet-close]', lg)); await until(() => !$('[data-act-log="이형출"]'));
  click($('[data-owner-segbtn="cone"]')); await until(() => $('[data-act-grid="cone"]'));
  ok(new RegExp(`7일 쓴 기기 ${Object.keys(coneUse7).length}대 중 많이 쓴 10대`).test(act().textContent) && $$('[data-act-who]').length === 10 && $$('[data-act-who]').every((b) => /^[A-Z0-9]{4}$/.test(b.textContent)), `콘앱 누가 썼나 — 기기 코드 칸표(7일 쓴 기기 ${Object.keys(coneUse7).length}대 중 10대)`);
  const dx = $('[data-act-ships="cone"] [data-act-ship]');
  ok(dx && Number(dx.getAttribute('data-n')) === Math.max(...Object.values(coneShip).map((s) => s.size)) && /\d+대/.test(dx.textContent) && !$('[data-accesslog-voy]'), `선박별 인원(콘앱) — 맨 위 ${dx && dx.getAttribute('data-act-ship')} ${dx && dx.getAttribute('data-n')}대 · 많이 연 배 막대(옛 칸) 없음`);
  click($$('[data-act-who]')[0]); await until(() => $('[data-act-log]'));
  ok(/콘앱 열기|열람/.test($('[data-act-log]').textContent), '기기 코드를 누르면 그 기기 시간순 기록');
  click($('[data-owner-sheet-close]', $('[data-act-log]').closest('[data-owner-sheet]'))); await wait(80);

  // ───────────────────────── ④ 비용
  console.log('[5] «비용» — 카드 · Firebase 받은 양 · 설명 보기');
  await tabTo('cost');
  await until(() => $('[data-aicost-card="spend"]') && $('[data-accesslog-usage]') && $$('[data-accesslog-usageday]').length > 0, 6000);
  const ctext = (k) => ($(`[data-aicost-card="${k}"]`) || { textContent: '' }).textContent;
  ok(/이번 달 쓴 돈\s*\$0\.33\s*한도 \$100/.test(ctext('spend')) && /남은 크레딧\s*\$99\.67/.test(ctext('credit')), '큰 숫자 카드 — 이번 달 쓴 돈 $0.33(한도 $100) · 남은 크레딧 $99.67(ai_console)', ctext('spend') + ' | ' + ctext('credit'));
  ok($('[data-aicost-pct]').textContent === '0.3%' && $('[data-aicost-limit]').getAttribute('data-aicost-limit') === 'ok', '한도까지 0.3%(빨강 아님)');
  ok(/오늘 미르\s*0회/.test(ctext('mir')) && /사진 읽기\s*0회/.test(ctext('photo')) && /웹 검색\s*\$0\.00\s*하루 \$3/.test(ctext('web')), '작은 카드 셋 — 오늘 미르 0회 · 사진 읽기 0회 · 웹 검색 $0.00(하루 $3)', ctext('mir') + ' | ' + ctext('web'));
  const usageDays = new Set(accRows.filter((r) => r.t === 'usage' && Number(r.b) > 0).map((r) => r.day));
  const lastUsage = [...usageDays].sort().pop();
  const ub = $$('[data-accesslog-usage] [data-accesslog-usagekind]');
  const ubytes = {};
  for (const r of accRows) if (r.t === 'usage' && r.day === lastUsage && Number(r.b) > 0) { const who = r.k === 'collector' ? '수집기' : r.k === 'cone' ? `콘앱 기기 ${String(r.d || '').slice(0, 4)}` : (r.n || '로그인 전(이름 없음)'); ubytes[who] = (ubytes[who] || 0) + Number(r.b); }
  const uTop = Object.entries(ubytes).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k]) => k);
  ok($$('[data-accesslog-usageday]').length === Math.min(7, usageDays.size) && $('[data-accesslog-usageday][aria-pressed="true"]').getAttribute('data-accesslog-usageday') === lastUsage && ub.map((x) => x.firstChild.textContent).join() === uTop.join(), `Firebase 받은 양 — 가장 최근 날(${lastUsage}) 많이 받은 순 막대 ${uTop.length}줄(따로 센 순서)`, ub.map((x) => x.firstChild.textContent));
  ok(!$('[data-aicost-detail]') && !/100만 토큰당/.test($('[data-owner-pane="cost"]').textContent) && /Console 숫자 적기/.test($('[data-owner-pane="cost"]').textContent), '긴 설명(단가·한도 규칙·표)은 [설명 보기] 뒤 · [✏️ Console 숫자 적기]는 늘 보인다');
  click($('[data-aicost-more]')); await until(() => $('[data-aicost-detail]'));
  ok(/100만 토큰당/.test($('[data-aicost-detail]').textContent) && $('[data-aicost-table]') && /받은 본문 바이트를 센 값/.test($('[data-aicost-detail]').textContent), '[설명 보기] — 단가·표·Console 맞대기·받은 양 설명');
  DB.setAt('ai_console/monthSpend', 96);
  click([...$$('[data-aicost-detail] button')].find((b) => /새로 고침/.test(b.textContent))); await until(() => $('[data-aicost-limit]') && $('[data-aicost-limit]').getAttribute('data-aicost-limit') === 'red');
  ok($('[data-aicost-limit]').getAttribute('data-aicost-limit') === 'red' && $('[data-aicost-pct]').textContent === '96%', '95%를 넘으면 한도 막대가 빨강(96%)');
  DB.setAt('ai_console/monthSpend', FIX.ai_console.monthSpend);
  //  5.70 가7 — 지난달에 적은 값은 큰 숫자로 보이지 않고 «이번 달 숫자를 적어 주세요» 로 바뀐다(아래에서 이번 달로 되돌린다)
  DB.setAt('ai_console/at', Date.now() - 40 * 86400000);
  click([...$$('[data-aicost-detail] button')].find((b) => /새로 고침/.test(b.textContent))); await until(() => /이번 달 숫자를 적어/.test(ctext('spend')));
  ok(/이번 달 쓴 돈\s*—\s*이번 달 숫자를 적어 주세요 \(\d\d-\d\d에 적은 값\)/.test(ctext('spend')) && !/\$99\.67/.test(ctext('credit')), '5.70 지난달에 적은 값은 큰 숫자로 안 보인다', ctext('spend') + ' | ' + ctext('credit'));
  DB.setAt('ai_console/at', Date.now());

  // ───────────────────────── ⑤ 기타
  console.log('[6] «기타» — 타일 일곱 · 각자 작은 판');
  await tabTo('etc');
  const tiles = $$('[data-etc-tile]');
  ok(tiles.map((t) => t.getAttribute('data-etc-tile')).join() === 'shift,add,pw,dev,ret,bak,key,card' && /repeat\(2,/.test(tiles[0].parentElement.getAttribute('style')) && /퇴사자11명 · 복구/.test($('[data-etc-tile="ret"]').textContent), '타일 여덟(2열) — 교대 시각 · 인원 추가 · 비밀번호 · 신뢰 기기 · 퇴사자(11명 · 복구) · 백업 · AI 검색 키(5.55) · 인사 카드(5.84)');
  ok(!$('[data-danger-zone]') && !/위험 구역|모든 작업 보고 삭제|인원 관리/.test($('[data-owner-menu]').textContent), '위험 구역·모든 작업 보고 삭제·인원 관리 입구가 없다');
  //  교대 시각
  click($('[data-etc-tile="shift"]')); await until(() => $('[data-etc-shift] [data-shiftsnap]'));
  ok(/아직 읽은 기록이 없습니다/.test($('[data-etc-shift]').textContent) && !/외부 현황 사이트/.test($('[data-etc-shift]').textContent) && $('[data-shiftsnap-more]'), '교대 시각 판 — 긴 설명은 [설명 보기] 뒤(한 줄 대조·[승인]은 4.11 연막이 실자료로 잰다)');
  click($('[data-etc-shift] [data-owner-sheet-close]')); await until(() => !$('[data-etc-shift]'));
  //  인원 추가
  click($('[data-etc-tile="add"]')); await until(() => $('[data-owner-sheet="add"]'));
  setVal($('[data-etc-add-name]'), '홍길동'); setVal($('[data-etc-add-rank]'), '과장'); setVal($('[data-etc-add-duty]'), '수석검수'); await wait(80);
  ok(/저장되는 값 과장\(수석검수\)/.test($('[data-owner-sheet="add"]').textContent), '이름·직급·직책 — 저장되는 값 미리보기');
  confirms.length = 0;
  click($('[data-etc-add-go]')); await until(() => getAt('staffList/홍길동'));
  ok(getAt('staffList/홍길동').role === '과장(수석검수)' && confirms.length === 1 && /홍길동/.test(confirms[0]) && /명단에 넣었습니다/.test(notice()), '[추가] — staffList/홍길동 {role 과장(수석검수)}');
  click($('[data-etc-add-go]')); await wait(120);
  ok(/이미 명단에 있습니다|이름은/.test(notice()) || $('[data-etc-add-name]').value === '', '추가 뒤 칸이 비고, 같은 이름은 다시 넣지 않는다');
  DB.setAt('staffList/홍길동', null);
  click($('[data-owner-sheet="add"] [data-owner-sheet-close]')); await until(() => !$('[data-owner-sheet="add"]'));
  //  비밀번호
  click($('[data-etc-tile="pw"]')); await until(() => $('[data-owner-sheet="pw"]'));
  ok($('[data-etc-pw-change]').textContent === '내 비밀번호 바꾸기' && $('[data-etc-pw-recovery]').textContent === '복구 코드 만들기', '비밀번호 판 — [내 비밀번호 바꾸기] · [복구 코드 만들기]');
  click($('[data-etc-pw-change]')); await until(() => getAt('admin_guard/admins/김성일/pwHash') !== 'x');
  ok(getAt('admin_guard/admins/김성일/pwHash') !== 'x' && getAt('admin_guard/admins/김성일/salt') !== 'y' && prompts.length === 1 && /비밀번호 변경 완료/.test(notice()), '[내 비밀번호 바꾸기] — 내 칸(admins/김성일)만 바꾼다');
  click($('[data-etc-pw-recovery]')); await until(() => $('[data-etc-recovery-shown]'));
  ok(getAt('admin_guard/recovery/김성일') && $('[data-etc-recovery-shown]') && (w.__dl || []).some((x) => /복구|recovery/i.test(String(x))), '[복구 코드 만들기] — 저장한 뒤 한 번 보여 주고 파일로 내린다');
  click($('[data-owner-sheet="pw"] [data-owner-sheet-close]')); await until(() => !$('[data-owner-sheet="pw"]'));
  //  신뢰 기기
  click($('[data-etc-tile="dev"]')); await until(() => $('[data-owner-sheet="dev"]'));
  ok($$('[data-etc-dev]').length === 2 && $(`[data-etc-dev="${DEV_HERE}"] [data-etc-dev-here]`) && $(`[data-etc-dev="${DEV_HERE}"] [data-etc-dev-here]`).textContent.includes('이 기기') && $$('[data-etc-dev-out]').every((b) => b.textContent === '빼기'), '신뢰 기기 — 목록 · 지금 기기에 «이 기기» · [빼기]');
  confirms.length = 0;
  click($('[data-etc-dev-out="devB"]')); await until(() => getAt('admin_guard/admins/김성일/devices/devB') === null);
  ok(getAt('admin_guard/admins/김성일/devices/devB') === null && getAt(`admin_guard/admins/김성일/devices/${DEV_HERE}`) && confirms.length === 1 && !/해제/.test(confirms[0]) && /뺐습니다/.test(notice()), '[빼기] — 그 기기만 지운다 · 확인창·알림에 «해제» 글자 없음');
  click($('[data-owner-sheet="dev"] [data-owner-sheet-close]')); await until(() => !$('[data-owner-sheet="dev"]'));
  //  퇴사자 타일
  click($('[data-etc-tile="ret"]')); await until(() => $('[data-owner-sheet="retired"]'));
  ok($$('[data-retired]').length === 11, '퇴사자 타일 — 퇴사자 11명');
  click($('[data-owner-sheet="retired"] [data-owner-sheet-close]')); await until(() => !$('[data-owner-sheet="retired"]'));
  //  백업
  click($('[data-etc-tile="bak"]')); await until(() => $('[data-owner-sheet="backup"]'));
  ok($('[data-etc-backup-go]').textContent === '전체 자료 받기', '백업 판 — 단추 하나 «전체 자료 받기»');
  click($('[data-etc-backup-go]')); await until(() => /백업 완료/.test(notice()));
  ok(/백업 완료/.test(notice()) && (w.__dl || []).some((x) => /^tallyman_backup_/.test(String(x))), '[전체 자료 받기] — 백업 파일을 내리고 결과를 알린다');
  click($('[data-owner-sheet="backup"] [data-owner-sheet-close]')); await wait(60);
  await tabTo('gate');
  ok($('[data-gate-body]') && $$('[data-owner-tabbtn]').map((b) => b.textContent).join() === '출입,인원 관리,활동,비용,기타', '아래 탭 줄(5.55 인원 관리 더함) · «출입»으로 돌아온다');

  // ───────────────────────── ⑥ 헤더
  console.log('[7] 헤더 👑 — 숫자 · 구독 실패 «!»');
  A.mountHeader({ inspector: OWNER, onOpenOwner: () => {}, ownerReqCount: 3, ownerReqErr: '' }); await wait(120);
  ok($('[data-hdr-owner-n]') && $('[data-hdr-owner-n]').textContent === '3' && !$('[data-hdr-owner-err]'), '요청 3건 — 빨간 숫자 3');
  A.mountHeader({ inspector: OWNER, onOpenOwner: () => {}, ownerReqCount: 3, ownerReqErr: 'permission_denied' }); await wait(120);
  ok($('[data-hdr-owner-err]') && $('[data-hdr-owner-err]').textContent === '!' && !$('[data-hdr-owner-n]') && /읽지 못했습니다/.test($('[data-hdr-owner]').getAttribute('aria-label')), '구독이 실패하면 숫자 대신 노란 «!» — 조용히 멈추지 않는다(결함 ⑦)');
  A.unmountHeader();
  A.unmountOwner(); await wait(40);
  ok(net.length === 0, `네트워크 요청 0건 — 실 Firebase 에 읽기도 쓰기도 나가지 않았다(종전부터 있던 정리용 shallow GET ${shallow.length}건은 빈 값으로 답함)`, net.slice(0, 5));
  ok(errs.length === 0, '화면 오류·alert 0건', errs.slice(0, 4));
  dom.window.close();

  // ───────────────────────── ⑦ 연결 구조 · 판 번호
  console.log('[8] 연결 구조 · 판 번호');
  const op = rd('src/pages/OwnerPage.jsx'), app = rd('src/App.jsx'), hd = rd('src/components/Header.jsx'), ob = rd('src/ownerBoard.js'), ur = rd('src/useReq.js'), fb = noCmt(rd('src/firebase.js')), sa = rd('src/useStaffActions.js'), md = rd('src/components/OwnerStaff.jsx'), et = rd('src/components/OwnerEtc.jsx'), ac = rd('src/components/OwnerActivity.jsx'), bs = rd('build.sh');
  ok(/^\/\/ 관리앱 집계 한 벌/.test(ob) && !/from '(react|\.\/firebase\.js)'/.test(ob) && /^\/\/ /.test(et) && /^\/\/ /.test(ac) && /^\/\/ /.test(rd('src/components/ownerUi.jsx')), '새 파일 첫 줄 한국어 역할 주석 · 집계 파일은 React·firebase 를 부르지 않는다');
  ok(!/fbClearAllReportsAllVoyages|data-danger-zone|askClearAllDanger|onOpenStaffManager/.test(noCmt(op) + noCmt(et)) && /export async function fbClearAllReportsAllVoyages/.test(fb), '관리앱에 위험 구역이 없다(firebase 함수는 남김)');
  ok(!/onOpenStaffManager|showStaffManager|StaffManagerModal/.test(noCmt(app)) && !/onOpenStaffManager|GeminiKeyModal/.test(noCmt(hd)) && /\{tab === 'staff' && <OwnerStaff people=\{people\}/.test(op) && !/StaffManagerModal/.test(noCmt(op)), '5.55 [인원 관리]는 헤더 ⋮ 메뉴에서 빠지고 관리앱 아래 탭 줄에 있다 · 5.63 창이 아니라 탭 화면(OwnerStaff)');
  ok(/import \{ AddSheet \} from '\.\/OwnerEtc\.jsx'/.test(md) && /act\.handleAddStaff\(name, rank, duty\)/.test(et) && !/fbAddStaff|fbBackupAll|hashPassword|buildRecoveryRecord/.test(noCmt(md) + noCmt(et)) && /fbAddStaff\(raw, role\)/.test(sa) && /fbBackupAll\(\)/.test(sa), '인원 추가·비밀번호·복구 코드·신뢰 기기·백업 처리기는 useStaffActions 한 벌 — «인원 관리»의 [+ 인원 추가]와 «기타» 타일이 같은 판(AddSheet)을 쓴다');
  ok(/pendingUseReqs\(reqTree, \{ staffOff: act\.staffOff, skip: \[inspector, \.\.\.HIDDEN_STAFF\], roleOf: displayRole, deleted: deletedStaff, coneAllow: coneAllow \|\| undefined \}\)/.test(op) && /pendingUseReqCount\(useReqTree, \{ staffOff: staffOffMap, skip: \[inspector, \.\.\.HIDDEN_STAFF\], deleted: deletedStaff, coneAllow: reqConeAllow \|\| undefined \}\)/.test(app), '«출입»과 헤더 숫자가 같은 판정·같은 제외(퇴사자·열린 기기)로 센다');
  ok(!/onValue|onChild/.test(noCmt(op) + noCmt(ac)) && (op.match(/fbGetAccessLog\(/g) || []).length === 1 && (op.match(/fbGetActivityDays\(/g) || []).length === 1, '활동·접속 기록은 구독하지 않고 한 번씩만 읽는다');
  ok(!/denied|summarizeAccess|시도/.test(noCmt(ac)) && !/t === 'denied'|\.denied\b|deniedTotal/.test(noCmt(op)), '화면 어디에도 막힌 뒤 시도 횟수를 내지 않는다(기록 logDeniedAttempt 는 그대로)') ;
  ok(/logDeniedAttempt\(name\)/.test(app), '막힌 이름 시도 기록은 뒤에서 그대로 쌓인다');
  ok(/_dropUseReqQuiet\('tally', t\);[\s\S]{0,200}reqLeft: true/.test(fb) && /_dropUseReqQuiet\('cone', d\);[\s\S]{0,200}reqLeft: true/.test(fb) && /for \(let i = 0; i < 2; i\+\+\)/.test(fb), '요청 칸 비우기는 두 번 해 보고 실패하면 reqLeft 로 알린다(결함 ②)');
  ok(/export function retiredPeople/.test(ur) && /export function useReqRawPath/.test(ur) && /export function coneDevShort/.test(ur), 'useReq.js 한 벌에 퇴사자 목록·놓인 자리·기기 코드');
  ok(/node tools\/smoke_owner543\.cjs/.test(bs), 'build.sh 가 이 연막검사를 돌린다');
  const utils = rd('src/utils.js');
  ok(/export const APP_VERSION = 'TallyOne (?:5\.(?:4[3-9]|[5-9]\d)|[6-9]\.\d\d)(-\d\d)?'/.test(utils) && /\/\/ \(앞 판\) APP_VERSION = 'TallyOne 5\.42'/.test(utils), 'APP_VERSION TallyOne 5.43 이후 · 앞 판 주석');   // 5.43-01: 다음 판에서도 돌게
  const note = (utils.match(/export const APP_NOTE = '([^']*)'/) || [])[1] || '';
  //  5.43-01: 뒤 판 알림 글이면 5.43 은 배너를 안 바꿨다는 것(소유자 화면 말이 없음)만 본다
  ok((/^5\.42 /.test(note) || !/^5\.4[23] /.test(note)) && !/관리앱|퇴사자|소유자/.test(note), 'APP_NOTE 는 5.42 그대로 — 소유자 화면만 바뀐 판은 배너를 바꾸지 않는다(4.29-02)', note);
  ok(!/관리앱 «출입»|퇴사자 판|위험 구역/.test(rd('src/data/helpData.js')), '검수원 매뉴얼(helpData)에 소유자 화면 설명을 넣지 않았다');

  console.log(bad ? `\n✗ 5.43 관리앱 연막검사 — 통과 ${n - bad} · 실패 ${bad}` : `\n✓ 5.43 관리앱 연막검사 — 통과 ${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✗ 5.43 관리앱 연막검사 실행 실패', e); process.exit(1); });
