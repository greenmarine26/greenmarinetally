// 5.31-01 연막검사 — 작업 보고 창의 진행 표시(activeWork) 쓰기가 신호 끊김에 끝없이 매달리지 않는다.
//   실사건 MAMP 646N 2026-11-29 14:53 — 2호기 «선적 중단하고 양하 시작» 중 신호가 끊겨 «저장 중…» 에서 멈춤 → 다시 접속하느라 앱을 닫아 «선적 중단» 보고 글이 사라짐
//   (검수사 15:06 «선적중단 양하시작 보고시에 멈춤현상이 있었고 그래서 재접속해서 로그인하니 그문제가 생겼음»). 빠진 보고는 승인 받아 activeWork pausedAt 시각으로 채웠다.
//   실소스 firebase.js(fbSetAckOrQueue → _ackOrQueue 한 벌)를 메모리 스텁으로 — global.__sethang 이 «응답 없는 쓰기», __setfail 이 «거절»을 흉내낸다.
'use strict';
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'); const path = require('path'); const os = require('os'); const { execSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.cwd());
let n = 0, bad = 0;
const ok = (name, cond, detail = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${detail ? ' — ' + String(detail).slice(0, 400) : ''}`); } };
(async () => {
  try {
    const TMP = fs.mkdtempSync(path.join(fs.existsSync('/dev/shm/hometmp') ? '/dev/shm/hometmp' : os.tmpdir(), 'rh53101_'));
    const ent = path.join(TMP, 'e.mjs'), out = path.join(TMP, 'b.cjs');
    fs.writeFileSync(ent, `export { fbSetAckOrQueue, fbUpdateVoyageInfoAck } from "${ROOT}/src/firebase.js";`);
    const stub = './tools/stub_fbdb_mem.js';
    execSync(`npx esbuild "${ent}" --bundle --platform=node --format=cjs --outfile="${out}" --loader:.js=jsx --jsx=automatic --alias:firebase/app=${stub} --alias:firebase/database=${stub} --alias:firebase/storage=${stub} --log-level=error`, { cwd: ROOT, stdio: 'pipe' });
    global.window = global.window || { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, location: { href: '' } };
    global.localStorage = global.localStorage || { _m: {}, getItem(k) { return this._m[k] ?? null; }, setItem(k, v) { this._m[k] = String(v); }, removeItem(k) { delete this._m[k]; } };
    const notices = []; global.window.dispatchEvent = (ev) => { if (ev && ev.detail && ev.detail.message) notices.push(ev.detail.message); return true; };
    global.CustomEvent = global.CustomEvent || class { constructor(t, i) { this.type = t; this.detail = i && i.detail; } };
    const B = require(out);
    const P = 'activeWork/MAMP_646N/2호기/discharge';
    //  ① 신호가 살아 있으면 바로 끝난다
    let t0 = Date.now(); await B.fbSetAckOrQueue(P, { status: 'running' }, '작업 시작 보고');
    ok(`① 응답이 오면 바로 끝난다(${Date.now() - t0}ms)`, Date.now() - t0 < 1000);
    //  ② 응답이 영영 안 오면 8초 뒤 풀리고 «신호가 약해요» 띠
    global.__sethang = (p) => p === P;
    t0 = Date.now(); const r = await B.fbSetAckOrQueue(P, { status: 'running' }, '작업 시작 보고'); const el = Date.now() - t0;
    ok(`② 응답 없는 쓰기도 ${el}ms 뒤 풀린다(끝없이 기다리지 않는다 — 8초)`, el >= 7500 && el < 9500 && r === undefined, String(el));
    ok(`② 띠 «신호가 약해요 … 연결되면 저장됩니다» — ${notices[0] || '(없음)'}`, notices.some((m) => /작업 시작 보고 — 신호가 약해요/.test(m)));
    global.__sethang = null;
    //  ③ 서버가 거절하면(8초 안) 던진다 — 보고 창이 알림을 띄운다
    global.__setfail = (p) => p === P;
    let threw = false; try { await B.fbSetAckOrQueue(P, { status: 'running' }, '작업 시작 보고'); } catch (e) { threw = true; }
    ok('③ 거절은 던진다(창의 setActiveWorkSafe 가 «저장 실패» 알림)', threw);
    global.__setfail = null;
    //  ⑤ 감사 중 — 수동 해치 보고의 해치 표시(hatchDone)도 8초 규칙(종전 fbUpdateVoyageInfo 맨 update 무한 대기)
    global.__updhang = (p) => /\/info$/.test(p);
    t0 = Date.now(); await B.fbUpdateVoyageInfoAck('MAMP_646N', { hatchDone: { 18: 'close' } }, '해치 표시'); const el5 = Date.now() - t0;
    ok(`⑤ 해치 표시 쓰기도 ${el5}ms 뒤 풀린다`, el5 >= 7500 && el5 < 9500, String(el5));
    global.__updhang = null;
    //  ⑥ 감사 중 — 한 번 붙었다가 끊긴 걸 알면 다음 쓰기부터 1.5초(네 쓰기 32초 → 8+1.5×3)
    for (const cb of (global.__connCbs || [])) { cb({ val: () => true }); cb({ val: () => false }); }
    global.__sethang = (p) => p === P;
    t0 = Date.now(); await B.fbSetAckOrQueue(P, { status: 'running' }, '작업 시작 보고'); const el6 = Date.now() - t0;
    ok(`⑥ 끊긴 줄 알면 ${el6}ms 만 기다린다(1.5초)`, el6 >= 1300 && el6 < 2500 && (global.__connCbs || []).length > 0, `${el6} cbs=${(global.__connCbs || []).length}`);
    for (const cb of (global.__connCbs || [])) cb({ val: () => true });
    global.__sethang = null;
    //  ④ 배선 — 보고 창의 진행 표시 쓰기가 한 벌을 탄다
    const w = fs.readFileSync(path.join(ROOT, 'src/components/WorkReportModal.jsx'), 'utf8');
    ok('④ WorkReportModal.setActiveWorkSafe 가 fbSetAckOrQueue 를 쓴다(맨 set 대기 0)', /try \{ await fbSetAckOrQueue\(path, val, what\); return true; \}/.test(w) && !/await set\(ref\(db/.test(w));
    ok('④ 수동 해치 보고의 해치 표시는 fbUpdateVoyageInfoAck(8초 규칙)', /await fbUpdateVoyageInfoAck\(voyageKey, \{ hatchDone: next \}, '해치 표시'\)/.test(w) && !/await fbUpdateVoyageInfo\(voyageKey, \{ hatchDone/.test(w));
  } catch (e) { bad += 1; console.log('  ✘ 실행 오류 — ' + (e && e.stack || e)); }
  console.log(`5.31-01 보고 멈춤 연막검사 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})();
