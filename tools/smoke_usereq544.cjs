// 5.44 연막검사 — 사용 요청 결과 알림 · 요청 기록 보관 · 약속 위반으로 다시 막기 · 5.43 검수 다음 판 후보(①③⑤⑥⑦).
//   실자료 고정본(tools/fixtures/owner543_20261207.json — 실 RTDB GET 2026-12-07 00:16 KST)을 메모리 DB 에 올리고 가짜 Notification·가짜 FCM 으로
//   ① 판정 한 벌(useReq.js) ② 검수앱 막힌 화면 세 갈래(알림 허락 · 막음 · 미지원) + 토큰 실패 ③ 관리앱 «출입» 승인·거부 저장 모양 · 보관 기록 · «N번째 요청 · 거부 M번» ·
//   «처리한 요청» 판 · 직접 열기 · 다시 막기(약속 위반 · 그냥) ④ 막힌 화면 약속 위반 안내 ⑤ 콘앱 문지기(cone.html jsdom · REST 를 같은 메모리 DB 에) 같은 갈래 ·
//   ⑥ 서비스워커 알림 그리기(cone-sw.js · sw.js) ⑦ 5.43 다음 판 후보 ⑧ 연결 구조·판 번호를 본다. 실 Firebase·실 FCM 으로 나가는 요청은 0건이어야 한다. 번들이 안 묶여도 실패다(건너뜀 없음).
//   실행 — TZ=Asia/Seoul node tools/smoke_usereq544.cjs <repoRoot>
'use strict';
const { verGe, curVer } = require('./verGe.cjs');   // 판 번호 견주기 한 벌
const path = require('path');
const fs = require('fs');
const root = path.resolve(process.argv[2] || process.cwd());
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let n = 0, bad = 0;
const ok = (c, m, d) => { n++; console.log((c ? '  PASS ' : '  FAIL ') + m + (c || d === undefined ? '' : `\n        → ${String(typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 600)}`)); if (!c) bad++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 5000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (fn()) return true; } catch (e) { /* 아직 안 그려짐 — 다시 본다 */ } await wait(25); } return false; };
const BAN = /차단|허용|오프|ON|부여|회수|해제|(^|[^가-힣])온([^가-힣]|$)/;   // 이 판 화면 글에 쓰지 않는 말(검수사 03:51 절 사-5)
const OWNER = '김성일';
const FIXNOW = Date.UTC(2026, 11, 6, 15, 16, 0);   // 2026-12-07 00:16 KST
const TOK = (c) => `fcmTok_${c}_` + 'x'.repeat(40);

(async () => {
  const esb = require(path.join(root, 'node_modules/esbuild'));
  const { JSDOM } = require(path.join(root, 'node_modules/jsdom'));
  const FIX = JSON.parse(rd('tools/fixtures/owner543_20261207.json'));

  // ───────────────────────── ① 판정 한 벌
  console.log('[1] 판정 한 벌(useReq.js) — 알림 허락·토큰·기록·횟수·처리한 요청·약속 위반 안내');
  const pure = esb.buildSync({ entryPoints: [path.join(root, 'src/useReq.js')], bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'error' });
  const pm = { exports: {} }; new Function('module', 'exports', 'require', pure.outputFiles[0].text)(pm, pm.exports, require);
  const U = pm.exports, T = U.USE_REQ_TEXT;
  ok(T.notifyOn === '결과를 이 폰으로 알려 드립니다.' && T.notifyOff === '이 폰은 알림을 받을 수 없습니다. 앱을 다시 열어 결과를 확인하세요.', '보낸 뒤 알림 한 줄 — «결과를 이 폰으로 알려 드립니다.» · «이 폰은 알림을 받을 수 없습니다. 앱을 다시 열어 결과를 확인하세요.»');
  ok(U.USE_REQ_PUSH.ok === '사용 요청이 승인되었습니다. 앱을 열면 바로 쓸 수 있습니다.' && U.USE_REQ_PUSH.no === '이번에는 열어 드리지 못했습니다. 앱에서 까닭을 보고 요청서를 다시 보낼 수 있습니다.'
    && U.USE_REQ_PUSH.tally.title !== U.USE_REQ_PUSH.cone.title && U.USE_REQ_PUSH.cone.url === './cone.html' && U.USE_REQ_PUSH.tally.url === './', '결과 알림 글(작업지시서 그대로) · 검수앱·콘앱 제목 구분 · 누르면 그 앱');
  let asked = 0;
  const fakeN = (perm, ans, cbStyle) => ({ permission: perm, requestPermission: (cb) => { asked++; if (cbStyle) { setTimeout(() => cb(ans), 5); return undefined; } return Promise.resolve(ans); } });
  asked = 0;
  const p1 = await U.askNotifyPerm(undefined), p2 = await U.askNotifyPerm(fakeN('granted', 'x')), p3 = await U.askNotifyPerm(fakeN('denied', 'x'));
  ok(p1 === 'unsupported' && p2 === 'granted' && p3 === 'denied' && asked === 0, '알림 허락 — 알림이 없는 폰은 «미지원» · 이미 정한 폰(허락·막음)은 묻지 않는다');
  const p4 = await U.askNotifyPerm(fakeN('default', 'granted')), p5 = await U.askNotifyPerm(fakeN('default', 'denied', true));
  ok(p4 === 'granted' && p5 === 'denied' && asked === 2, '아직 안 정한 폰은 한 번 묻는다(약속 꼴·옛 사파리 콜백 꼴 둘 다)');
  let gt = 0;
  const getTok = (v) => () => { gt++; return typeof v === 'function' ? v() : Promise.resolve(v); };
  const r1 = await U.useReqPushToken({ permP: Promise.resolve('granted'), getTok: getTok(TOK('a')) });
  const r2 = await U.useReqPushToken({ permP: Promise.resolve('denied'), getTok: getTok(TOK('b')) });
  const r3 = await U.useReqPushToken({ permP: Promise.resolve('unsupported'), getTok: getTok(TOK('c')) });
  ok(r1.tok === TOK('a') && r1.why === 'ok' && r2.tok === '' && r2.why === 'denied' && r3.tok === '' && r3.why === 'unsupported' && gt === 1, '세 갈래 — 허락하면 토큰 · 막으면 없음(토큰을 받지 않음) · 미지원이면 없음', { r1, r2, r3, gt });
  const r4 = await U.useReqPushToken({ permP: new Promise(() => {}), getTok: getTok(TOK('d')), permMs: 60 });
  const r5 = await U.useReqPushToken({ permP: Promise.resolve('granted'), getTok: getTok(() => Promise.reject(new Error('꺼짐'))) });
  const r6 = await U.useReqPushToken({ permP: Promise.resolve('granted'), getTok: getTok(() => new Promise(() => {})), tokMs: 60 });
  const r7 = await U.useReqPushToken({ permP: Promise.resolve('granted'), getTok: getTok('unsupported') });
  const r8 = await U.useReqPushToken({ permP: Promise.resolve('granted'), getTok: getTok('짧음') });
  ok(r4.why === 'timeout' && r5.why === 'fail' && /꺼짐/.test(r5.err) && r6.why === 'fail' && r7.why === 'unsupported' && r8.why === 'fail' && [r4, r5, r6, r7, r8].every((x) => x.tok === ''), '허락 창 무응답·토큰 실패·토큰 무응답·미지원 브라우저·꼴 아닌 토큰 — 시간 제한으로 끊고 토큰 없이(요청은 막지 않는다)', { r4, r5, r6, r7, r8 });
  ok(Object.values(U.USE_REQ_NOTIFY_WHY).every((s) => /[.]$/.test(s)) && U.useReqNotifyNote({ tok: TOK('a') }, '').on && !U.useReqNotifyNote({}, 'denied').on && U.useReqNotifyNote({}, 'denied').why === U.USE_REQ_NOTIFY_WHY.denied && U.useReqNotifyNote({}, '').why === '', '알림 한 줄 — 칸에 토큰이 있으면 «알려 드립니다» · 없으면 «받을 수 없습니다»(방금 보낸 때만 까닭 한 줄)');
  const bt = U.buildUseReq({ kind: 'tally', id: '송제욱', promise: true, memo: 'a', tok: TOK('a'), lk: '-Nabc' }, 5), bt2 = U.buildUseReq({ kind: 'cone', id: 'k7q2m9xa55tw', promise: true, tok: 'a b', lk: 'x/y' }, 5);
  ok(bt.rec.tok === TOK('a') && bt.rec.lk === '-Nabc' && !('tok' in bt2.rec) && !('lk' in bt2.rec), '요청서에 토큰·기록 열쇠가 실린다(꼴이 아니면 싣지 않는다)');
  ok(U.useReqState({ promise: true, st: 'ok' }) === 'none' && U.useReqState({ st: 'cut', why: 'promise' }) === 'none' && U.useReqResult({ promise: true, st: 'ok' }) === 'ok' && U.useReqResult({ promise: true, st: 'no' }) === 'no' && U.useReqResult({ promise: true, st: 'wait' }) === '',
    '승인 표시·다시 막힘 칸은 대기로 세지 않고(막힌 화면은 새 요청서) · 결과는 승인·거부 둘');
  const lg = { tally: { 송제욱: { a: { t: 'req', at: 10, promise: true, memo: '첫', res: 'no', doneAt: 20, doneBy: OWNER }, b: { t: 'req', at: 30, promise: true, memo: '둘', res: 'ok', doneAt: 40, doneBy: OWNER }, c: { t: 'cut', at: 50, by: OWNER, why: 'promise', ref: 'b' }, d: { t: 'req', at: 60, promise: true, memo: '셋' } } } };
  ok(U.useReqCountText(U.useReqCountsOf(lg, 'tally', '송제욱', 'd')) === '3번째 요청 · 거부 1번' && U.useReqCountText(U.useReqCountsOf(lg, 'tally', '송제욱', '')) === '3번째 요청 · 거부 1번' && U.useReqCountText(U.useReqCountsOf({}, 'tally', '송제욱', '')) === '',
    '«N번째 요청 · 거부 M번» — 처리된 기록 줄 + 지금 요청 하나 · 옛 칸(기록 없음)도 같은 셈 · 첫 요청이면 생략');
  //  02b-C — 칸에 닿지 못한 고아 줄(처리 결과 없음)·void 줄은 세지 않는다
  const lgO = { tally: { 김석: { o1: { t: 'req', at: 10, promise: true }, o2: { t: 'req', at: 20, promise: true, res: 'void' }, r1: { t: 'req', at: 30, promise: true, res: 'no', doneAt: 31 }, cur: { t: 'req', at: 40, promise: true } } } };
  ok(U.useReqCountText(U.useReqCountsOf(lgO, 'tally', '김석', 'cur')) === '2번째 요청 · 거부 1번', '02b-C 고아 2 + 거부 1 → «2번째 요청 · 거부 1번»(실제로 관리자에게 온 요청만 센다)', U.useReqCountsOf(lgO, 'tally', '김석', 'cur'));
  ok(U.useReqHistory(lgO, 'tally', { curLks: ['cur'] }).people[0].req === 2 && U.useReqHistory(lgO, 'tally', {}).people[0].req === 1, '처리한 요청 판의 사람별 «요청 n» 도 고아 줄을 세지 않는다(지금 대기 줄만 더함)');
  ok(U.lastOkUseReq({ tally: { 김석: { a: { t: 'req', at: 1, promise: true, res: 'direct', doneAt: 5 } } } }, 'tally', '김석').res === 'direct', '02b-2 «직접 열기»로 연 요청서도 약속 근거(다시 막을 때 보인다)');
  const hs = U.useReqHistory(lg, 'tally', { skip: [OWNER], curLks: ['d'] });
  ok(hs.done === 2 && hs.rows[0].res === 'ok' && /^승인 \d\d-\d\d \d\d:\d\d → 약속 위반으로 다시 막힘 /.test(hs.rows[0].chain) && hs.rows[1].res === 'no' && hs.people[0].req === 3 && hs.people[0].ok === 1 && hs.people[0].no === 1 && hs.people[0].cut === 1,
    '처리한 요청 — 대기 줄은 빼고 최근 순 · 줄마다 «승인 → 약속 위반으로 다시 막힘» 사슬 · 사람별 요청·승인·거부·다시 막힘', hs);
  ok(U.lastOkUseReq(lg, 'tally', '송제욱').key === 'b' && U.lastOkUseReq(lg, 'tally', '이종현') === null, '마지막 승인된 요청서를 찾는다(없으면 null)');
  const cutRow = U.useReqCutRow('tally', '송제욱', { at: Date.UTC(2026, 11, 6, 15, 0), promise: true, memo: '둘', doneAt: 40 }, OWNER, 99);
  const cn = U.useReqCutNotice(cutRow);
  ok(cn && cn.text === '12월 7일에 보내신 사용 요청서에서 꾸준히 사용하기로 약속하셨으나, 사용이 이어지지 않아 다시 막혔습니다.' && cn.memo === '둘' && cn.promise === T.promised && U.useReqCutNotice({ ...cutRow, why: 'plain' }) === null && U.useReqCutNotice(null) === null,
    '약속 위반 안내 — «○월 ○일에 보내신 … 다시 막혔습니다.»(그냥 막힘은 안내 없음)', cn);
  const carried = U.useReqCarryCut(cutRow);
  const nb = U.buildUseReq({ kind: 'tally', id: '송제욱', promise: true, cut: carried }, 7);
  ok(carried && nb.rec.cut && U.useReqCutNotice(nb.rec) && U.useReqCutNotice(nb.rec).text === cn.text && U.useReqCutNotice(U.rejectUseReq(nb.rec, OWNER, 8)).text === cn.text && U.useReqWasCutText({}, 'tally', '송제욱', nb.rec) === '약속 위반으로 막혔던 사람 · 1월 1일 다시 막힘',
    '02b-3 새 요청서(대기)·거부 칸에도 약속 위반 근거가 실려 안내가 남는다 · 관리 화면 «약속 위반으로 막혔던 사람»', U.useReqWasCutText({}, 'tally', '송제욱', nb.rec));

  // ───────────────────────── ①-2 02d 5.43 판 updateAudience 고정본 — 배포 순간 배너를 판정하는 것은 이용자 폰에 깔린 5.43 코드다
  console.log('[1-2] 02d 5.43 판 updateAudience(고정본 · git 5.43 커밋과 같은 글)로 5.44 APP_NOTE 판정');
  const UA543_SRC = rd('tools/fixtures/updateAudience_543.js'), UP_SRC = rd('tools/fixtures/UpdatePrompt_543.jsx');   // 5.43 폰의 배너 글 고정본 — 지금 UpdatePrompt.jsx 는 줄인 판 번호를 보여 5.43 과 다르다
  //  5.43(3b3e3ffb)과 라이브 5.43-01(c657bb8e) 둘 다 — 이용자 폰에 깔려 있을 수 있는 판
  const cp = require('child_process');
  let gitRead = 0;
  for (const [h, tag] of [['3b3e3ffb', '5.43'], ['c657bb8e', '5.43-01']]) {
    let ua = null, up = null;
    try {
      ua = cp.execFileSync('git', ['-C', root, 'show', `${h}:src/updateAudience.js`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 10000 });
      up = cp.execFileSync('git', ['-C', root, 'show', `${h}:src/components/UpdatePrompt.jsx`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 10000 });
    } catch (e) { console.log(`  (참고) git 으로 ${tag} 커밋(${h})을 읽지 못했다 — 고정본으로만 시험한다: ` + String(e && e.message || e).split('\n')[0]); continue; }
    gitRead++;
    ok(ua === UA543_SRC, `고정본 tools/fixtures/updateAudience_543.js 가 ${tag} 커밋(${h})의 src/updateAudience.js 와 글자까지 같다`);
    ok(up === UP_SRC, `고정본 tools/fixtures/UpdatePrompt_543.jsx 가 ${tag} 커밋(${h})의 src/components/UpdatePrompt.jsx 와 글자까지 같다(${tag} 폰의 배너 = 이 글 + 고정본 updateAudience)`);
  }
  ok((UP_SRC.match(/from '\.\.\/updateAudience\.js'/g) || []).length === 1, 'UpdatePrompt.jsx 는 updateAudience 를 한 자리에서 부른다(연막이 그 자리를 5.43 판으로 바꿔 끼운다)');
  ok(!/OWNER_ONLY_MARK|\[관리\]/.test(UA543_SRC) && /CHIEF_ONLY_MARK = '\[수석\]'/.test(UA543_SRC), '5.43 판 updateAudience 는 «[수석]» 만 안다(«[관리]» 를 모른다)');
  const ua43b = esb.buildSync({ stdin: { contents: UA543_SRC, loader: 'js', resolveDir: path.join(root, 'src') }, bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'error' });
  const ua43m = { exports: {} }; new Function('module', 'exports', 'require', ua43b.outputFiles[0].text)(ua43m, ua43m.exports, require);
  const UA43 = ua43m.exports;
  //  5.44-01: 뒤 판이 올라가면 5.44 알림 글은 «(앞 판) APP_NOTE» 주석이 된다 — 판정은 그 5.44 글로(owner543 이 5.43-01 에서 쓴 관례)
  const NOTE544 = (rd('src/utils.js').match(/^export const APP_NOTE = '(\[수석\] 5\.44 [^']*)'/m) || rd('src/utils.js').match(/^\/\/ \(앞 판\) APP_NOTE = '(\[수석\] 5\.44 [^']*)'/m) || [])[1] || '';
  globalThis.__NOTE544 = NOTE544;
  ok(/^\[수석\] 5\.44 /.test(NOTE544), '02d 5.44 APP_NOTE 는 «[수석]» 표지다(5.43 폰이 알아듣는 표지)', NOTE544);
  ok(UA43.canSeeUpdateNote(NOTE544, { isChief: false, isOwner: false }) === false, '5.43 판정 — 일반 검수원에게 5.44 배너 없음');
  ok(UA43.canSeeUpdateNote(NOTE544, { isChief: true, isOwner: false }) === true && UA43.canSeeUpdateNote(NOTE544, { isChief: false, isOwner: true }) === true, '5.43 판정 — 수석·부수석·테스터와 소유자에게는 있음');
  ok(UA43.splitNoteAudience(NOTE544).chiefOnly === true && !/\[수석\]|\[관리\]/.test(UA43.splitNoteAudience(NOTE544).text) && /^5\.44 사용 요청을 보낼 때/.test(UA43.splitNoteAudience(NOTE544).text), '5.43 판정 — 화면 글에 표지 글자가 없다', UA43.splitNoteAudience(NOTE544));
  //  02c-2 안이 왜 틀렸는지 — 5.43 폰은 «[관리]» 를 모르니 모두에게 글자째 띄운다(이번 판에 «[관리]» 를 쓰면 안 되는 까닭)
  const NOTE_OWN = '[관리] 5.44 사용 요청을 보낼 때 알림을 허락하면 승인·거부 결과를 알림으로 받습니다.';
  ok(UA43.canSeeUpdateNote(NOTE_OWN, {}) === true && /^\[관리\]/.test(UA43.splitNoteAudience(NOTE_OWN).text), '(까닭 확인) 5.43 판정으로는 «[관리]» 글이 일반 검수원에게도 «[관리] …» 글자째 뜬다 — 그래서 5.44 는 «[수석]»');

  // ───────────────────────── ② 실소스 번들
  console.log('[2] 실소스 번들(메모리 DB · 가짜 FCM) — 실자료 고정본');
  const M = path.join(root, 'tools/smoke_usereq544_memfb.js');
  const res = await esb.build({ entryPoints: [path.join(root, 'tools/smoke_usereq544_entry.jsx')], bundle: true, platform: 'browser', format: 'iife', write: false, logLevel: 'error',
    loader: { '.js': 'jsx', '.jsx': 'jsx', '.png': 'dataurl', '.json': 'json', '.css': 'empty', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl' }, jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, external: ['fs', 'path', 'url'],
    alias: { 'pdfjs-dist/build/pdf': path.join(root, 'tools/stub_pdfjs.js'), 'firebase/app': M, 'firebase/database': M, 'firebase/storage': M, 'firebase/messaging': M },
    //  02d: 5.43 폰의 배너 — UpdatePrompt.jsx(5.43 과 같은 글) 에 5.43 판 updateAudience 고정본을 물린 둘째 모듈을 같은 번들에 만든다(React·staffList·adminGuard 는 한 벌 공유)
    plugins: [{ name: 'u544-543', setup(b) {
      b.onResolve({ filter: /^u544-543:/ }, (a) => ({ path: a.path.slice('u544-543:'.length), namespace: 'u544-543' }));
      b.onLoad({ filter: /.*/, namespace: 'u544-543' }, (a) => a.path === 'updateAudience'
        ? { contents: UA543_SRC, loader: 'js', resolveDir: path.join(root, 'src') }
        : { contents: UP_SRC.replace("from '../updateAudience.js'", "from 'u544-543:updateAudience'"), loader: 'jsx', resolveDir: path.join(root, 'src/components') });
    } }] });
  const code = res.outputFiles[0].text;
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/#/owner' });
  const w = dom.window, doc = w.document;
  const net = [];
  const swPolls = [];   // 02c-2 배너 시험 — UpdatePrompt 가 서버 판을 보려 sw.js 를 부른다(바깥 요청 아님 · 가짜 글로 답)
  w.fetch = (...a) => { const u = String(a[0]); if (/^\.\/sw\.js\?v=\d+$/.test(u)) { swPolls.push(u); return Promise.resolve({ ok: true, status: 200, text: () => Promise.resolve("const VERSION = 'TallyOne 5.45';") }); } if ((/\/(activity_log|access_log)\.json\?shallow=true$/.test(u) || /\/mir_config\.json$/.test(u)) && !(a[1] && a[1].method)) return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(/mir_config/.test(u) ? null : {}) }); net.push(u); return Promise.reject(new Error('연막검사 — 네트워크 없음')); };
  w.__sbxRawFetch = w.fetch;
  const warns = []; w.console.warn = (...a) => warns.push(a.map(String).join(' ').slice(0, 300));
  const errs = []; w.console.error = (...a) => errs.push(a.map(String).join(' ').split('\n')[0].slice(0, 200));
  const confirms = []; w.confirm = (m) => { confirms.push(String(m)); return true; };
  w.alert = () => {}; w.scrollTo = () => {};
  //  가짜 서비스워커 등록(검수앱 sw.js 자리) — push.js getReqPushToken 이 쓴다
  Object.defineProperty(w.navigator, 'serviceWorker', { configurable: true, value: { getRegistration: async () => ({ active: { scriptURL: 'http://localhost/sw.js' } }), register: async () => ({ active: {} }) } });
  w.eval(`(function(){ var RD = Date, T0 = ${FIXNOW}, R0 = RD.now(); function now(){ return T0 + (RD.now() - R0); } class FD extends RD { constructor(...a){ if (a.length === 0) super(now()); else super(...a); } static now(){ return now(); } } window.Date = FD; })();`);
  let threw = '';
  try { w.eval(code); } catch (e) { threw = String(e && e.stack || e); }
  const A = w.__U544;
  ok(!threw && A && typeof A.mountLock === 'function', '화면·저장 통로를 띄웠다', threw);
  if (!A) { console.log('\n✗ 5.44 연막검사 — 번들을 띄우지 못했다'); process.exit(1); }
  const DB = A.sbx;
  //  5.52: 앱은 admin_guard 를 창구로만 — 연막은 메모리 DB 로 같은 일을 하는 흉내(tools/guardLocal.cjs)
  w.__GM_GUARD_LOCAL__ = require(path.join(__dirname, 'guardLocal.cjs'))(() => { const v = DB.getAt('admin_guard'); return v === undefined ? null : JSON.parse(JSON.stringify(v)); }, (pt) => { for (const [k, v] of Object.entries(pt)) DB.setAt('admin_guard/' + k, v); });
  const seed = (top, v) => { DB.setAt(top, v); DB.markLoaded(top); };
  for (const k of ['staffOff', 'staffList', 'cone_allow', 'dev_access', 'matrix_editors', 'access_log', 'activity_log', 'deletedStaff']) seed(k, JSON.parse(JSON.stringify(FIX[k])));
  seed('admin_guard', { admins: { [OWNER]: { pwHash: 'x', salt: 'y', grantedBy: '(초기)' } } });
  for (const k of ['use_req', 'use_req_log', 'inspectors', 'mir_model_log', 'ai_call_log', 'mir_websearch', 'mir_config', 'ai_console', 'term_snapshot']) DB.markLoaded(k);
  A.staff.setServerRoles(FIX.staffList); A.staff.setStaffOff(FIX.staffOff);
  const getAt = (p) => { const v = DB.getAt(p); return v === undefined ? null : JSON.parse(JSON.stringify(v)); };
  const $ = (sel, el) => (el || doc).querySelector(sel);
  const $$ = (sel, el) => [...(el || doc).querySelectorAll(sel)];
  const click = (el) => { if (!el) throw new Error('누를 것이 없다'); el.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); };
  const logOf = (kind, id) => Object.entries(getAt(`use_req_log/${kind}/${id}`) || {}).map(([k, v]) => ({ key: k, ...v }));
  let wasked = 0;
  const setN = (perm, ans) => { if (perm === null) { delete w.Notification; return; } w.Notification = { permission: perm, requestPermission: () => { wasked++; w.Notification.permission = ans; return Promise.resolve(ans); } }; };

  // ── 검수앱 막힌 화면 — 세 갈래 + 토큰 실패
  console.log('[3] 검수앱 막힌 화면 — 알림 허락 · 막음 · 미지원 · 토큰 실패');
  async function lockSend(name, memo) {
    A.mountLock(name); await until(() => $('[data-usereq-form]'));
    click($('[data-usereq-promise]')); await wait(40);
    if (memo) { const ta = $('[data-usereq-memo]'); Object.getOwnPropertyDescriptor(w.HTMLTextAreaElement.prototype, 'value').set.call(ta, memo); ta.dispatchEvent(new w.Event('input', { bubbles: true })); await wait(20); }
    click($('[data-usereq-send]')); await until(() => $('[data-usereq-sent]'), 6000);
  }
  //  (가) 알림 허락 — 아직 안 정한 폰 · 허락 · 토큰 받음
  setN('default', 'granted'); w.__fcm = { tok: TOK('song') }; wasked = 0;
  A.mountLock('송제욱'); await until(() => $('[data-usereq-form]'));
  click($('[data-usereq-send]')); await wait(80);
  ok(wasked === 0 && getAt('use_req/tally/송제욱') === null, '약속 표시 전에 누르면 알림 허락도 묻지 않고 저장하지 않는다');
  A.unmountLock();
  await lockSend('송제욱', '야간 작업에 씁니다');
  const s1 = getAt('use_req/tally/송제욱');
  const l1 = logOf('tally', '송제욱');
  ok(wasked === 1 && s1 && s1.st === 'wait' && s1.tok === TOK('song') && typeof s1.lk === 'string' && l1.length === 1 && l1[0].key === s1.lk, '(가) 허락한 폰 — 같은 누름에서 한 번 묻고 토큰을 요청 칸(use_req tok)에 · 기록 열쇠(lk)', { wasked, s1, l1 });
  ok(l1[0].t === 'req' && l1[0].at === s1.at && l1[0].promise === true && l1[0].memo === '야간 작업에 씁니다' && typeof l1[0].dev === 'string' && verGe(l1[0].ver, '5.44') && !('tok' in l1[0]) && !l1[0].res, '보관 기록 한 줄 — 보낸 때·약속·남긴 말·기기 코드·앱 판(토큰은 기록에 남기지 않음)', l1[0]);
  ok($('[data-usereq-notify="on"]') && $('[data-usereq-notify]').textContent.includes(T.notifyOn) && !$('[data-usereq-notifywhy]'), '보낸 뒤 «결과를 이 폰으로 알려 드립니다.»');
  ok(!getAt('push_tokens') && (w.__fcmCalls || []).length === 1 && w.__fcmCalls[0].vapid && w.__fcmCalls[0].reg, '토큰은 검수앱 서비스워커 등록·공개 키로 받고 push_tokens(검수사 폰 알림 명단)에는 적지 않는다');
  A.unmountLock();
  //  (나) 막아 둔 폰 — 묻지 않는다
  setN('denied', 'denied'); wasked = 0;
  await lockSend('이종현', '');
  const s2 = getAt('use_req/tally/이종현');
  ok(wasked === 0 && s2 && s2.st === 'wait' && !('tok' in s2) && $('[data-usereq-notify="off"]') && $('[data-usereq-notify]').textContent.includes(T.notifyOff) && $('[data-usereq-notifywhy]').textContent === U.USE_REQ_NOTIFY_WHY.denied, '(나) 알림을 막아 둔 폰 — 묻지 않고 요청은 그대로 · «이 폰은 알림을 받을 수 없습니다 …» + 까닭 한 줄', s2);
  A.unmountLock(); A.mountLock('이종현'); await until(() => $('[data-usereq-sent]'));
  ok($('[data-usereq-notify="off"]') && !$('[data-usereq-notifywhy]'), '앱을 다시 열면 «받을 수 없습니다» 한 줄만(까닭은 보낸 그때만)');
  A.unmountLock();
  //  (다) 미지원(아이폰 홈 화면 미설치 등 — Notification 없음)
  setN(null); wasked = 0;
  await lockSend('박진우', '');
  const s3 = getAt('use_req/tally/박진우');
  ok(s3 && s3.st === 'wait' && !('tok' in s3) && $('[data-usereq-notifywhy]').textContent === U.USE_REQ_NOTIFY_WHY.unsupported, '(다) 알림이 없는 폰 — 요청은 그대로 · 까닭 «아이폰은 홈 화면에 추가한 앱에서만 …»');
  A.unmountLock();
  //  (라) 허락했지만 토큰 받기 실패 — 조용히 넘기지 않는다(콘솔 + 한 줄)
  setN('granted', 'granted'); w.__fcm = { fail: true }; warns.length = 0;
  await lockSend('고종웅', '');
  const s4 = getAt('use_req/tally/고종웅');
  ok(s4 && s4.st === 'wait' && !('tok' in s4) && $('[data-usereq-notifywhy]').textContent === U.USE_REQ_NOTIFY_WHY.fail && warns.some((x) => /결과 알림 없이 보냅니다/.test(x)), '(라) 토큰 받기 실패 — 요청은 그대로 · «알림 등록을 하지 못했습니다.» · 콘솔에 남김');
  A.unmountLock();

  // ── 관리앱 «출입»
  console.log('[4] 관리앱 «출입» — 승인·거부 저장 모양 · 보관 기록 · 횟수 · 직접 열기 · 처리한 요청');
  w.__fcm = { tok: TOK('song2') };
  A.mountOwner({ inspector: OWNER, inspectors: {}, extraStaff: FIX.staffList, deletedStaff: FIX.deletedStaff });
  const gateText = () => ($('[data-gate-body]') || { textContent: '' }).textContent;
  const reqAll = () => Number(($('[data-gate-reqn]') || { getAttribute: () => '-1' }).getAttribute('data-gate-reqall'));
  const notice = () => ($('[data-gate-notice]') || { textContent: '' }).textContent;
  await until(() => reqAll() === 4 && $('[data-gate-history]') && $('[data-gate-history]').getAttribute('data-gate-history') !== '');
  ok(reqAll() === 4 && $('[data-gate-history]').getAttribute('data-gate-history') === '0' && /처리한 요청 0건/.test($('[data-gate-history]').textContent) && !$('[data-gate-req-count]'), '대기 4건 · «처리한 요청 0건» · 첫 요청들이라 횟수 표기 없음');
  ok((w.__u544Reads || []).filter((x) => x === 'use_req_log').length === 1 && !(w.__u544Reads || []).some((x) => /^use_req_log\//.test(x)), '보관 기록은 «출입»을 열 때 한 번 읽는다(구독 없음)');
  //  거부(토큰 있음) → 칸 st:no + tok 그대로 · 기록 res:no
  click($('[data-gate-no="tally/송제욱"]')); await until(() => (getAt('use_req/tally/송제욱') || {}).st === 'no');
  const n1 = getAt('use_req/tally/송제욱'), nl = logOf('tally', '송제욱');
  ok(n1.st === 'no' && n1.tok === TOK('song') && n1.doneBy === OWNER && !n1.pushAt && nl.length === 1 && nl[0].res === 'no' && nl[0].doneBy === OWNER && nl[0].doneAt === n1.doneAt, '거부 — 칸은 st:no 로 남고 토큰도 남는다(수집기가 알림 1통 뒤 pushAt) · 기록 줄에 «거부»·처리한 때·처리한 사람', { n1, nl });
  //  다시 보낸다 — 새 기록 줄 · «2번째 요청 · 거부 1번»
  const again = await A.fb.fbSendUseReq({ kind: 'tally', id: '송제욱', promise: true, memo: '꼭 쓰겠습니다', role: '검수', tok: TOK('song2') });
  await until(() => $('[data-gate-req="tally/송제욱"] [data-gate-req-count]'));
  const s5 = getAt('use_req/tally/송제욱');
  ok(again.ok && s5.st === 'wait' && s5.tok === TOK('song2') && !s5.pushAt && !s5.doneAt && logOf('tally', '송제욱').length === 2, '거부 뒤 다시 보내면 칸은 새 대기(알림 표시 없음 · 새 토큰) · 기록은 덮지 않고 두 줄로 쌓인다');
  ok($('[data-gate-req="tally/송제욱"] [data-gate-req-count]').getAttribute('data-gate-req-count') === '2번째 요청 · 거부 1번' && reqAll() === 4, '대기 줄에 «2번째 요청 · 거부 1번» · 대기 수는 그대로', $('[data-gate-req="tally/송제욱"]').textContent);
  //  승인(토큰 있음) → 칸 st:ok + tok · 기록 res:ok · 막힌 판정 풀림
  click($('[data-gate-ok="tally/송제욱"]')); await until(() => getAt('staffOff/송제욱') === null && (getAt('use_req/tally/송제욱') || {}).st === 'ok');
  const o1 = getAt('use_req/tally/송제욱'), ol = logOf('tally', '송제욱').sort((a, b) => a.at - b.at);
  ok(o1.st === 'ok' && o1.tok === TOK('song2') && o1.doneBy === OWNER && o1.promise === true && U.useReqResult(o1) === 'ok' && U.useReqState(o1) === 'none', '승인(토큰 있음) — 칸을 지우지 않고 st:ok 로 남긴다(수집기가 알림 1통 뒤 지운다)', o1);
  ok(ol[1].res === 'ok' && ol[1].doneBy === OWNER && ol[0].res === 'no', '기록 — 둘째 줄 «승인» · 첫 줄 «거부» 그대로');
  ok(reqAll() === 3 && !$('[data-gate-req="tally/송제욱"]') && U.pendingUseReqCount(getAt('use_req'), { staffOff: getAt('staffOff'), skip: [OWNER, ...A.staff.HIDDEN_STAFF] }) === 3, '승인 칸(st:ok)은 대기로 세지 않는다(헤더 숫자와 같은 셈)');
  A.staff.setStaffOff(getAt('staffOff') || {});
  //  승인(토큰 없음) → 칸 지움(5.43 그대로)
  click($('[data-gate-ok="tally/이종현"]')); await until(() => getAt('staffOff/이종현') === null && getAt('use_req/tally/이종현') === null);
  ok(getAt('use_req/tally/이종현') === null && logOf('tally', '이종현')[0].res === 'ok', '승인(토큰 없음) — 칸은 지금처럼 지운다 · 기록 «승인»');
  //  옛 칸(기록 열쇠 없음) — 기록이 없어도 깨지지 않고 처리하면 줄을 새로 적는다
  DB.setAt('use_req/tally/김판석', { kind: 'tally', id: '김판석', promise: true, st: 'wait', at: FIXNOW - 86400000, memo: '옛 칸' });
  await until(() => $('[data-gate-req="tally/김판석"]'));
  ok(!!$('[data-gate-req="tally/김판석"]') && !$('[data-gate-req="tally/김판석"] [data-gate-req-count]'), '옛 칸(보관 기록 없음)도 대기 줄이 깨지지 않는다(1번째로 본다)');
  //  급할 때 직접 열기 — 대기 중이던 박진우
  click($('[data-gate-urgent]')); await until(() => $('[data-gate-offlist]'));
  click($('[data-gate-offlist] [data-gate-chip="박진우"]')); await until(() => $('[data-gate-sheet="박진우"]'));
  click($('[data-gate-toggle]', $('[data-gate-sheet]'))); await until(() => getAt('staffOff/박진우') === null && getAt('use_req/tally/박진우') === null);
  ok(logOf('tally', '박진우')[0].res === 'direct' && logOf('tally', '박진우')[0].doneBy === OWNER, '«급할 때 직접 열기»로 연 대기 중 사람 — 그 기록 줄도 «직접 열기»로 처리 표시');
  click($('[data-gate-sheet-close]')); await until(() => !$('[data-gate-sheet]'));
  click($('[data-gate-offclose]')); await until(() => !$('[data-gate-offlist]'));
  //  거부 — 옛 칸 김판석 → 기록 줄을 새로 적는다
  click($('[data-gate-no="tally/김판석"]')); await until(() => logOf('tally', '김판석').length === 1);
  ok(logOf('tally', '김판석')[0].res === 'no' && logOf('tally', '김판석')[0].memo === '옛 칸' && logOf('tally', '김판석')[0].at === FIXNOW - 86400000, '옛 칸을 처리하면 그 요청서로 기록 줄을 새로 쌓는다(보낸 때·남긴 말 그대로)');
  //  처리한 요청 판
  await until(() => $('[data-gate-history]').getAttribute('data-gate-history') === '5');
  ok(/처리한 요청 5건/.test($('[data-gate-history]').textContent), '«처리한 요청 5건»(송제욱 거부·승인 · 이종현 승인 · 박진우 직접 열기 · 김판석 거부)', $('[data-gate-history]').textContent);
  click($('[data-gate-history]')); await until(() => $('[data-owner-sheet="usereq-history"]') && $$('[data-usereq-histrow]').length === 5);
  const hsSheet = $('[data-owner-sheet="usereq-history"]');
  const person = (id) => ($(`[data-owner-sheet="usereq-history"] [data-usereq-person="${id}"]`) || { textContent: '' }).textContent;
  ok(/요청 2 · 승인 1 · 거부 1/.test(person('송제욱')) && /요청 1 · 승인 0 · 거부 0/.test(person('박진우')) && $$('[data-usereq-person]', hsSheet)[0].getAttribute('data-usereq-person') === '송제욱', '판 위 사람별 요약 — 송제욱 «요청 2 · 승인 1 · 거부 1»(요청 많은 순)', person('송제욱'));
  const rows = $$('[data-usereq-histrow]', hsSheet).map((r) => r.textContent);
  ok(rows.length === 5 && rows.some((t) => /송제욱.*보낸 때.*💬 꼭 쓰겠습니다.*꾸준히 사용 약속함 · 승인 \d\d-\d\d/.test(t)) && rows.some((t) => /박진우.*직접 열기/.test(t)) && !BAN.test(hsSheet.textContent), '최근 순 목록 — 이름 · 보낸 때 · 남긴 말 · 결과·처리한 때(금지 낱말 없음)', rows);
  click($('[data-owner-sheet-close]', hsSheet)); await until(() => !$('[data-owner-sheet="usereq-history"]'));

  // ── 다시 막기 — 약속 위반 · 그냥 · 요청서 없는 사람
  console.log('[5] 다시 막기 — 약속 위반 · 그냥 · 승인 요청서 없는 사람 · 막힌 화면 안내');
  confirms.length = 0;
  click($('[data-gate-chip="송제욱"]')); await until(() => $('[data-gate-sheet="송제욱"]'));
  click($('[data-gate-toggle]', $('[data-gate-sheet]'))); await until(() => $('[data-owner-sheet="cutask:tally:송제욱"]'));
  const ca = $('[data-owner-sheet="cutask:tally:송제욱"]');
  ok(confirms.length === 0 && /꼭 쓰겠습니다/.test($('[data-cutask-ref]', ca).textContent) && /보낸 때 \d\d-\d\d \d\d:\d\d/.test(ca.textContent) && /승인한 때 \d\d-\d\d \d\d:\d\d · 김성일/.test(ca.textContent) && /꾸준히 사용 약속함/.test(ca.textContent) && !BAN.test(ca.textContent),
    '승인받았던 사람의 [막기] — 마지막 승인된 요청서(보낸 때 · «꾸준히 사용 약속» · 남긴 말 · 승인한 때) · 금지 낱말 없음', ca.textContent);
  ok($('[data-cutask-pick="promise"]', ca).textContent === '약속 위반으로 막기' && $('[data-cutask-pick="plain"]', ca).textContent === '그냥 막기', '단추 둘 — [약속 위반으로 막기] · [그냥 막기]');
  click($('[data-cutask-pick="promise"]', ca)); await until(() => getAt('staffOff/송제욱') && (getAt('use_req/tally/송제욱') || {}).st === 'cut');
  const c1 = getAt('use_req/tally/송제욱'), okLine = logOf('tally', '송제욱').find((l) => l.res === 'ok'), cutLine = logOf('tally', '송제욱').find((l) => l.t === 'cut');
  ok(getAt('staffOff/송제욱').by === OWNER && c1.why === 'promise' && c1.ref.memo === '꼭 쓰겠습니다' && c1.ref.at === okLine.at && c1.ref.promise === true && !('promise' in c1) && cutLine && cutLine.why === 'promise' && cutLine.by === OWNER && cutLine.ref === okLine.key,
    '약속 위반으로 막기 — staffOff 저장 · 기록에 «막은 줄»(누구·때·사람·까닭·근거 요청서 열쇠) · 요청 칸에 까닭(근거 요청서)', { c1, cutLine });
  ok(/약속 위반으로 다시 막았습니다/.test(notice()) && !BAN.test(notice()) && reqAll() === 1, '결과 알림 줄 · 대기 수에 들지 않는다(남은 대기는 고종웅 1건)', notice());
  click($('[data-gate-sheet-close]')); await until(() => !$('[data-gate-sheet]'));
  click($('[data-gate-history]')); await until(() => $$('[data-usereq-histrow]').length === 5);
  ok($$('[data-usereq-histrow]').some((r) => /승인 \d\d-\d\d \d\d:\d\d → 약속 위반으로 다시 막힘 \d\d-\d\d \d\d:\d\d/.test(r.textContent)) && /다시 막힘 1/.test(person('송제욱')), '처리한 요청 판 — 같은 줄에 «승인 → 약속 위반으로 다시 막힘»');
  click($('[data-owner-sheet-close]', $('[data-owner-sheet="usereq-history"]'))); await wait(60);
  //  막힌 화면 — 약속 위반 안내 + 그 요청서 + 새 요청서
  A.staff.setStaffOff(getAt('staffOff') || {});
  const readsBefore = (w.__u544Reads || []).length;
  A.mountLock('송제욱'); await until(() => $('[data-usereq-cut]') && $('[data-usereq-form]'));
  const lockReads = (w.__u544Reads || []).slice(readsBefore);
  ok($('[data-usereq-cut]').textContent.includes('12월 7일에 보내신 사용 요청서에서 꾸준히 사용하기로 약속하셨으나, 사용이 이어지지 않아 다시 막혔습니다.') && /💬 꼭 쓰겠습니다/.test($('[data-usereq-cutref]').textContent) && /꾸준히 사용 약속함/.test($('[data-usereq-cutref]').textContent),
    '약속 위반으로 막힌 사람의 막힌 화면 — 위쪽에 정중한 안내 + 그 요청서 한 칸(보낸 때·약속·남긴 말)', $('[data-usereq-cut]').textContent);
  ok(!!$('[data-usereq-send]') && $('[data-testid="access-lock"]').textContent.indexOf('다시 막힌 까닭') < $('[data-testid="access-lock"]').textContent.indexOf(T.title) && !BAN.test($('[data-testid="access-lock"]').textContent), '그 아래 지금처럼 새 요청서(다시 보낼 수 있다)');
  ok(lockReads.length > 0 && lockReads.every((x) => /^(sub:)?use_req\/tally\/송제욱$/.test(x)), '막힌 사람은 자기 칸 하나만 읽는다(남의 기록·목록·보관 기록을 읽지 않음)', lockReads);
  setN('granted', 'granted'); w.__fcm = { tok: TOK('song3') };
  click($('[data-usereq-promise]')); await wait(30); click($('[data-usereq-send]')); await until(() => $('[data-usereq-sent]'));
  ok(getAt('use_req/tally/송제욱').st === 'wait' && logOf('tally', '송제욱').filter((l) => l.t === 'req').length === 3, '약속 위반으로 막힌 사람도 새 요청서를 보낼 수 있다(기록 셋째 줄)');
  ok($('[data-usereq-sent]') && $('[data-usereq-cut]') && /12월 7일에 보내신/.test($('[data-usereq-cut]').textContent) && getAt('use_req/tally/송제욱').cut && getAt('use_req/tally/송제욱').cut.ref.memo === '꼭 쓰겠습니다', '02b-3 새 요청서를 보내 대기 중이어도 막힌 화면 위쪽 약속 위반 안내가 그대로 보인다');
  await until(() => $('[data-gate-req="tally/송제욱"] [data-gate-req-wascut]'));
  ok(/약속 위반으로 막혔던 사람 · 12월 7일 다시 막힘/.test(($('[data-gate-req="tally/송제욱"] [data-gate-req-wascut]') || {}).textContent || ''), '02b-3 관리 화면 대기 줄에 «약속 위반으로 막혔던 사람» 한 줄');
  A.unmountLock();
  //  그냥 막기 — 이종현(승인받았던 사람)
  click($('[data-gate-chip="이종현"]')); await until(() => $('[data-gate-sheet="이종현"]'));
  click($('[data-gate-toggle]', $('[data-gate-sheet]'))); await until(() => $('[data-owner-sheet="cutask:tally:이종현"]'));
  click($('[data-cutask-pick="plain"]')); await until(() => getAt('staffOff/이종현') && logOf('tally', '이종현').some((l) => l.t === 'cut'));
  ok(logOf('tally', '이종현').find((l) => l.t === 'cut').why === 'plain' && getAt('use_req/tally/이종현') === null, '그냥 막기 — 기록에 «막은 줄»(까닭 그냥) · 요청 칸은 비어 막힌 화면은 지금 그대로');
  click($('[data-gate-sheet-close]')); await until(() => !$('[data-gate-sheet]'));
  A.staff.setStaffOff(getAt('staffOff') || {});
  A.mountLock('이종현'); await until(() => $('[data-usereq-form]'));
  ok(!$('[data-usereq-cut]'), '그냥 막힌 사람의 막힌 화면에는 안내가 없다');
  A.unmountLock();
  //  승인 요청서가 없는 사람 — 지금처럼 [막기] 하나(확인창)
  confirms.length = 0;
  click($('[data-gate-chip="이형출"]')); await until(() => $('[data-gate-sheet="이형출"]'));
  click($('[data-gate-toggle]', $('[data-gate-sheet]'))); await until(() => getAt('staffOff/이형출'));
  ok(confirms.length === 1 && !$('[data-owner-sheet^="cutask"]') && logOf('tally', '이형출').length === 0, '승인된 요청서가 없는 사람은 지금처럼 [막기] 하나(한 번 묻고 막음 · 기록 없음)');
  click($('[data-gate-sheet-close]')); await until(() => !$('[data-gate-sheet]'));

  // ── 02b — 칸에 닿지 못한 요청(고아 줄) · 직접 열기 요청서(토큰 → 알림 칸 · 다시 막을 때 약속 근거)
  console.log('[5-2] 02b — 칸 저장 실패 → 기록 줄 void · 세지 않음 · 직접 열기 요청서 알림·약속 근거');
  setN('granted', 'granted'); w.__fcm = { tok: TOK('choi') }; warns.length = 0;
  w.__u544FailWrite = /^use_req\/tally\/최관묵$/;
  A.mountLock('최관묵'); await until(() => $('[data-usereq-form]'));
  click($('[data-usereq-promise]')); await wait(30); click($('[data-usereq-send]')); await until(() => $('[data-usereq-err]'), 6000);
  const ol0 = logOf('tally', '최관묵');
  ok($('[data-usereq-err]') && !$('[data-usereq-sent]') && getAt('use_req/tally/최관묵') === null && ol0.length === 1 && ol0[0].res === 'void', '02b-C 칸 저장이 실패하면 «보냈습니다»를 띄우지 않고 방금 쌓은 기록 줄을 void 로 닫는다', ol0);
  w.__u544FailWrite = null;
  click($('[data-usereq-send]')); await until(() => $('[data-usereq-sent]'));
  A.unmountLock();
  await until(() => $('[data-gate-req="tally/최관묵"]'));
  ok(!$('[data-gate-req="tally/최관묵"] [data-gate-req-count]') && logOf('tally', '최관묵').length === 2, '다시 보낸 요청은 «1번째»(void 줄은 세지 않는다 · 횟수 표기 없음)');
  click($('[data-gate-urgent]')); await until(() => $('[data-gate-offlist]'));
  click($('[data-gate-offlist] [data-gate-chip="최관묵"]')); await until(() => $('[data-gate-sheet="최관묵"]'));
  click($('[data-gate-toggle]', $('[data-gate-sheet]'))); await until(() => getAt('staffOff/최관묵') === null && (getAt('use_req/tally/최관묵') || {}).st === 'ok');
  const dk = getAt('use_req/tally/최관묵'), dl = logOf('tally', '최관묵').find((l) => l.res === 'direct');
  ok(dk.st === 'ok' && dk.how === 'direct' && dk.tok === TOK('choi') && dl && dk.doneAt === dl.doneAt && U.pendingUseReqCount(getAt('use_req'), { staffOff: getAt('staffOff'), skip: [OWNER] }) >= 0, '02b-4 대기 중이던 요청서를 «직접 열기»로 열면 토큰이 있으니 승인 칸(st:ok · how direct)을 남겨 수집기가 알림 1통 · 기록 «직접 열기»와 같은 시각', dk);
  click($('[data-gate-sheet-close]')); await until(() => !$('[data-gate-sheet]'));
  click($('[data-gate-offclose]')); await until(() => !$('[data-gate-offlist]'));
  A.staff.setStaffOff(getAt('staffOff') || {});
  await until(() => $('[data-gate-chip="최관묵"]'));
  click($('[data-gate-chip="최관묵"]')); await until(() => $('[data-gate-sheet="최관묵"]'));
  click($('[data-gate-toggle]', $('[data-gate-sheet]'))); await until(() => $('[data-owner-sheet="cutask:tally:최관묵"]'));
  ok(/직접 연 때 \d\d-\d\d \d\d:\d\d/.test($('[data-owner-sheet="cutask:tally:최관묵"]').textContent) && !!$('[data-cutask-pick="promise"]'), '02b-2 «직접 열기»로 연 사람도 다시 막을 때 그 요청서를 보이고 [약속 위반으로 막기]를 고를 수 있다');
  click($('[data-owner-sheet-close]', $('[data-owner-sheet="cutask:tally:최관묵"]'))); await wait(60);
  click($('[data-gate-sheet-close]')); await until(() => !$('[data-gate-sheet]'));

  // ── 콘앱 문지기
  // ── 02c-3·4 — 못 적은 처리 결과 다시 적기 · void 는 처리된 줄을 덮지 않는다
  console.log('[5-3] 02c — 승인·거부 기록 못 적음 → 다음 «출입» 열 때 다시 적기 · void 는 결과 있는 줄을 덮지 않음');
  setN(null);
  const s9 = await A.fb.fbSendUseReq({ kind: 'tally', id: '이현규', promise: true, memo: '기록 실패 시험', role: '검수' });
  await until(() => $('[data-gate-req="tally/이현규"]'));
  w.__u544FailWrite = /^use_req_log\/tally\/이현규\//;
  click($('[data-gate-no="tally/이현규"]')); await until(() => (getAt('use_req/tally/이현규') || {}).st === 'no');
  await wait(150);
  const lh0 = logOf('tally', '이현규')[0];
  ok(s9.ok && lh0 && !lh0.res && /요청 기록에 결과를 적지 못했습니다/.test(notice()) && JSON.parse(w.localStorage.getItem('gm_usereq_logfix_v1') || '[]').length === 1, '거부는 됐지만 기록 줄에 결과를 못 적음 — 화면에 알리고 이 기기에 «다시 적을 것»으로 남김', { lh0, n: notice() });
  w.__u544FailWrite = null;
  A.unmountOwner(); await wait(60);
  A.mountOwner({ inspector: OWNER, inspectors: {}, extraStaff: FIX.staffList, deletedStaff: FIX.deletedStaff });
  await until(() => (logOf('tally', '이현규')[0] || {}).res === 'no');
  const lh1 = logOf('tally', '이현규')[0], rh1 = getAt('use_req/tally/이현규');
  ok(lh1.res === 'no' && lh1.doneAt === rh1.doneAt && !w.localStorage.getItem('gm_usereq_logfix_v1'), '다음에 «출입»을 열면 그 줄에 «거부»를 다시 적는다(칸과 같은 처리 시각 · 남은 것 없음)', lh1);
  //  void 가 처리된 줄을 덮지 않는다 — 칸 저장이 실패하는 사이 그 줄이 처리되었다고 흉내
  w.__u544FailWrite = /^use_req\/tally\/류청호$/;
  w.__u544BeforeFail = () => { const t = getAt('use_req_log/tally/류청호') || {}; for (const k of Object.keys(t)) DB.setAt(`use_req_log/tally/류청호/${k}/res`, 'ok'); };
  const s10 = await A.fb.fbSendUseReq({ kind: 'tally', id: '류청호', promise: true }).catch((e) => ({ ok: false, err: String(e) }));
  w.__u544FailWrite = null;
  const lv = logOf('tally', '류청호');
  ok(!s10.ok && lv.length === 1 && lv[0].res === 'ok' && !lv[0].voidWhy, '02c-4 칸 저장 실패 때 void 는 «아직 결과가 없는 내 줄»에만 — 그 사이 결과가 적힌 줄은 덮지 않는다', lv);
  DB.setAt('use_req_log/tally/류청호', null);
  //  02c-4(실 SDK 꼴) — void 쓰기는 트랜잭션. 실 SDK 는 캐시가 없으면 처음에 null 로 부른다 — 그때 포기하면 서버를 안 보고 끝난다
  w.__u544TxCalls = [];
  w.__u544FailWrite = /^use_req\/tally\/류청호$/;
  const s11 = await A.fb.fbSendUseReq({ kind: 'tally', id: '류청호', promise: true }).catch((e) => ({ ok: false, err: String(e) }));
  w.__u544FailWrite = null;
  const lv2 = logOf('tally', '류청호'), tx2 = w.__u544TxCalls.filter((c) => /^use_req_log\/tally\/류청호\//.test(c.path));
  ok(!s11.ok && lv2.length === 1 && lv2[0].res === 'void' && tx2.length === 2 && tx2[0].cur === null && tx2[1].cur && !tx2[1].cur.res, '02c-4 void 는 트랜잭션 — 처음 null 로 불려도 포기하지 않고 서버 값으로 다시 불려 «결과 없는 내 줄»을 닫는다(실 SDK 꼴)', { lv2, tx2 });
  DB.setAt('use_req_log/tally/류청호', null);
  //  읽은 뒤 트랜잭션 전에 관리자가 처리 — 덮지 않는다(PATCH 는 조건을 못 건다 · 읽고 고치기 사이 경합)
  w.__u544FailWrite = /^use_req\/tally\/류청호$/;
  w.__u544BeforeTx = (p) => DB.setAt(`${p}/res`, 'no');
  await A.fb.fbSendUseReq({ kind: 'tally', id: '류청호', promise: true }).catch(() => null);
  w.__u544FailWrite = null; w.__u544BeforeTx = null;
  const lv3 = logOf('tally', '류청호');
  ok(lv3.length === 1 && lv3[0].res === 'no' && !lv3[0].voidWhy, '02c-4 읽은 뒤 쓰기 전에 처리된 줄도 덮지 않는다(동시 실행 — 트랜잭션이 다시 보고 포기)', lv3);
  DB.setAt('use_req_log/tally/류청호', null);
  //  02c-3 — 기록 열쇠 없는 옛 칸: 기록 저장이 «답만 시간 초과»(실제로는 들어감)여도 다시 적을 때 줄이 둘이 되지 않는다
  w.localStorage.removeItem('gm_usereq_logfix_v1');
  DB.setAt('use_req/tally/류청호', { kind: 'tally', id: '류청호', promise: true, memo: '옛 칸', at: 1765000000000, st: 'wait' });
  DB.setAt('use_req_log/tally/류청호', null);
  w.__u544WriteThenFail = /^use_req_log\/tally\/류청호\//;
  const rj = await A.fb.fbRejectUseReq(OWNER, 'tally', '류청호');
  w.__u544WriteThenFail = null;
  const lf1 = JSON.parse(w.localStorage.getItem('gm_usereq_logfix_v1') || '[]');
  const rt = await A.fb.fbRetryUseReqLogFix(OWNER);
  const lv4 = logOf('tally', '류청호');
  ok(rj.ok && rj.logLeft && lf1.length === 1 && rt.done === 1 && rt.left === 0 && lv4.length === 1 && lv4[0].res === 'no' && lv4[0].key === 'q1765000000000' && lv4[0].doneAt === getAt('use_req/tally/류청호').doneAt,
    '02c-3 기록 열쇠 없는 칸 — 줄 열쇠를 보낸 때로 정해 «답만 시간 초과 → 다시 적기»에도 줄은 하나(횟수가 맞게)', { rj, lf1, rt, lv4 });
  DB.setAt('use_req/tally/류청호', null); DB.setAt('use_req_log/tally/류청호', null);
  //  02c-3 — 다시 적기는 적은 줄만 목록에서 뺀다(하나 실패해도 다른 것은 지워지고 실패한 것은 남는다 · 먼저 통째로 비우지 않는다)
  w.localStorage.setItem('gm_usereq_logfix_v1', JSON.stringify([
    { kind: 'tally', id: '류청호', rec: { kind: 'tally', id: '류청호', promise: true, at: 1765000001000 }, res: 'no', by: OWNER, now: 1765000002000 },
    { kind: 'tally', id: '이현규', rec: { kind: 'tally', id: '이현규', promise: true, at: 1765000003000 }, res: 'ok', by: OWNER, now: 1765000004000 }]));
  w.__u544FailWrite = /^use_req_log\/tally\/이현규\//;
  const rt2 = await A.fb.fbRetryUseReqLogFix(OWNER);
  w.__u544FailWrite = null;
  const lf2 = JSON.parse(w.localStorage.getItem('gm_usereq_logfix_v1') || '[]');
  ok(rt2.done === 1 && rt2.left === 1 && lf2.length === 1 && lf2[0].id === '이현규' && (logOf('tally', '류청호')[0] || {}).res === 'no', '02c-3 다시 적기 — 적은 줄은 빼고 또 실패한 줄만 남긴다', { rt2, lf2 });
  const rt3 = await A.fb.fbRetryUseReqLogFix(OWNER);
  ok(rt3.done === 1 && rt3.left === 0 && !w.localStorage.getItem('gm_usereq_logfix_v1') && logOf('tally', '이현규').some((l) => l.key === 'q1765000003000' && l.res === 'ok'), '02c-3 다음 번에 남은 줄도 적고 목록이 빈다', rt3);
  DB.setAt('use_req_log/tally/류청호', null);
  for (const l of logOf('tally', '이현규')) if (l.key === 'q1765000003000') DB.setAt(`use_req_log/tally/이현규/${l.key}`, null);

  // ── 02d 업데이트 배너 — 5.44 APP_NOTE «[수석]» · 5.43 폰(배포 순간 판정)과 5.44 판 둘 다 · «[관리]» 표지 동작은 함수 단위
  console.log('[5-4] 02d 업데이트 배너 — 5.43 폰·5.44 판 모두 일반 검수원 없음 · 수석·소유자 있음 · 표지 글자 안 보임 · «[관리]» 표지는 소유자만(함수)');
  const UA = A.UA;
  ok(UA.canSeeUpdateNote(globalThis.__NOTE544, { isChief: false, isOwner: false }) === false && UA.canSeeUpdateNote(globalThis.__NOTE544, { isChief: true, isOwner: false }) === true && UA.canSeeUpdateNote(globalThis.__NOTE544, { isOwner: true }) === true
    && UA.splitNoteAudience(globalThis.__NOTE544).chiefOnly && !UA.splitNoteAudience(globalThis.__NOTE544).ownerOnly && !/\[수석\]/.test(UA.splitNoteAudience(globalThis.__NOTE544).text), '5.44 판정 — 5.44 글은 일반 아님 · 수석·소유자 · 화면 글에서 표지를 뗀다');
  ok(A.UA543.canSeeUpdateNote(globalThis.__NOTE544, {}) === false && A.UA543.canSeeUpdateNote(globalThis.__NOTE544, { isChief: true }) === true && A.UA543.canSeeUpdateNote(globalThis.__NOTE544, { isOwner: true }) === true, '번들 안 5.43 판 updateAudience 도 같은 판정');
  //  «[관리]» 표지 자체(5.44 가 깔린 다음 판부터 쓴다) — 소유자만 · 화면 글에서 떼어짐
  const NOTE_OWN2 = '[관리] 5.45 관리앱 출입 화면을 고쳤습니다.';
  ok(UA.canSeeUpdateNote(NOTE_OWN2, { isChief: false, isOwner: false }) === false && UA.canSeeUpdateNote(NOTE_OWN2, { isChief: true, isOwner: false }) === false && UA.canSeeUpdateNote(NOTE_OWN2, { isOwner: true }) === true
    && UA.splitNoteAudience(NOTE_OWN2).ownerOnly && !UA.splitNoteAudience(NOTE_OWN2).text.includes('[관리]') && UA.OWNER_ONLY_MARK === '[관리]', '«[관리]» 표지 — 일반·수석 아님 · 소유자만 · 화면 글에서 표지를 뗀다(다음 판부터)');
  const N509 = '[수석] 5.09 작업을 마친 배를 수석이 없거나 30분 쓰지 않으면 앱이 스스로 완료 저장합니다.';
  ok(UA.canSeeUpdateNote(N509, {}) === false && UA.canSeeUpdateNote(N509, { isChief: true }) === true && UA.canSeeUpdateNote(N509, { isOwner: true }) === true && UA.canSeeUpdateNote('5.41 일반 판', {}) === true && UA.splitNoteAudience(N509).chiefOnly, '«[수석]» 동작·표지 없는 판은 종전 그대로');
  const swSave = Object.getOwnPropertyDescriptor(w.navigator, 'serviceWorker');
  w.MessageChannel = class { constructor() { const p1 = { onmessage: null }; this.port1 = p1; this.port2 = { postMessage: (d) => setTimeout(() => p1.onmessage && p1.onmessage({ data: d }), 0) }; } };
  //  5.45: 새 판 흉내는 지금 판보다 늘 앞선 이름(9.99) — 종전 «5.45» 는 5.45 가 올라가면 같은 판이라 배너가 안 떴다
  const fakeSw = { state: 'installed', addEventListener() {}, postMessage(m, ports) { if (m && m.type === 'GET_VERSION' && ports && ports[0]) ports[0].postMessage({ type: 'VERSION', version: 'TallyOne 9.99', note: globalThis.__NOTE544 }); } };
  Object.defineProperty(w.navigator, 'serviceWorker', { configurable: true, value: { controller: {}, addEventListener() {}, removeEventListener() {}, getRegistration: async () => ({ active: {} }), register: async () => ({ waiting: fakeSw, installing: null, addEventListener() {}, update: async () => {} }) } });
  const bannerFor = async (who, old) => { if (old) A.mountUpdate543(who); else A.mountUpdate(who); await wait(300); const b = $('[data-update-banner]'); const t = b ? b.textContent : ''; if (old) A.unmountUpdate543(); else A.unmountUpdate(); await wait(30); return { shown: !!b, text: t }; };
  for (const old of [true, false]) {
    const tag = old ? '5.43 폰(배포 순간)' : '5.44 판';
    const bGen = await bannerFor('이형출', old), bChief = await bannerFor('전우수', old), bOwn = await bannerFor(OWNER, old);
    ok(!bGen.shown, `${tag} — 일반 검수원(이형출)에게 5.44 배너가 뜨지 않는다`, bGen);
    ok(bChief.shown && bOwn.shown && [bChief, bOwn].every((b) => /새 버전 출시/.test(b.text) && /5\.44 사용 요청을 보낼 때/.test(b.text) && !/\[수석\]|\[관리\]/.test(b.text)), `${tag} — 수석(전우수)·소유자에게는 뜨고 배너 글에 표지 글자가 보이지 않는다`, { bChief, bOwn });
  }
  if (swSave) Object.defineProperty(w.navigator, 'serviceWorker', swSave);

  console.log('[6] 콘앱 막힌 화면(cone.html 문지기 · jsdom) — 세 갈래 · 기록 · 약속 위반 안내');
  const cone = rd('public/cone.html');
  const gm = cone.match(/<script>\n\/\/ ── ★ ConeOne 3\.07[\s\S]*?<\/script>/);
  const gate = gm ? gm[0].replace(/^<script>/, '').replace(/<\/script>$/, '') : '';
  ok(!!gm && /ConeOne 3\.09/.test(gate) && /cone-push\.js/.test(gate) && /askNotifyPerm/.test(gate), '문지기 스크립트에 3.09 결과 알림 절이 있다');
  const libSrc = rd('public/cone-usereq.js');
  const fresh = esb.buildSync({ entryPoints: [path.join(root, 'src/coneUseReq.entry.js')], bundle: true, format: 'iife', globalName: 'TallyUseReq', write: false, logLevel: 'error', target: 'es2017', minify: true }).outputFiles[0].text;
  ok(libSrc.includes(fresh.slice(0, 2000)) || libSrc.replace(/^\/\/[^\n]*\n/, '').trim() === fresh.trim(), 'public/cone-usereq.js 는 지금의 src/useReq.js 를 묶은 것이다(알림·기록 판정도 한 벌)');
  const FBURL = 'https://greenmarinetally-default-rtdb.asia-southeast1.firebasedatabase.app/';
  let postSeq = 0;
  async function runCone({ dev, perm = 'default', ans = 'granted', tok = '', noN = false }) {
    const d = new JSDOM('<!doctype html><html><head></head><body><div id="app">본체</div></body></html>', { url: 'https://greenmarine26.github.io/greenmarinetally/cone.html', runScripts: 'outside-only', pretendToBeVisual: true });
    const cw = d.window;
    cw.localStorage.setItem('tallyAccessDev', dev);
    const calls = [];
    cw.fetch = (u, opt) => {
      const url = String(u); const method = (opt && opt.method) || 'GET';
      calls.push(method + ' ' + url.replace(FBURL, '').replace(/\.json(\?_ck=\d+)?$/, ''));
      if (!url.startsWith(FBURL)) return Promise.reject(new Error('연막 — 다른 주소'));
      const p = decodeURIComponent(url.slice(FBURL.length).replace(/\.json(\?.*)?$/, ''));
      if (method === 'PUT') { DB.setAt(p, JSON.parse(opt.body)); return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(JSON.parse(opt.body)) }); }
      if (method === 'POST') { const k = '-Cone' + String(++postSeq).padStart(4, '0'); DB.setAt(p + '/' + k, JSON.parse(opt.body)); return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ name: k }) }); }
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(getAt(p)) });
    };
    const cwarn = []; cw.console.warn = (...a) => cwarn.push(a.map(String).join(' '));
    let cAsked = 0;
    if (!noN) cw.Notification = { permission: perm, requestPermission: () => { cAsked++; cw.Notification.permission = ans; return Promise.resolve(ans); } };
    cw.ConePush = { token: async () => tok || 'unsupported' };   // cone-push.js 가 하는 일(서비스워커 등록·FCM)을 흉내 — 받은 토큰을 돌려준다
    cw.__CONEV = 'ConeOne 3.09';
    if (!cw.DbPass) cw.DbPass = { start: () => Promise.resolve({ state: 'error' }), recheck: () => Promise.resolve({ state: 'error' }), uid: () => '' };   // 5.56: 출입증 창구 «모름» — 종전 판정(자기 칸 읽기)을 잰다
    cw.eval(libSrc); cw.eval(gate);
    await wait(60);
    const q = (sel) => cw.document.querySelector(sel);
    return { d, cw, calls, cwarn, q, asked: () => cAsked, box: () => cw.document.getElementById('coneGate'), G: cw.__coneGate };
  }
  async function coneSend(c, memo) {
    await until(() => c.q('[data-usereq-form]'));
    c.q('[data-usereq-promise]').click(); c.q('[data-usereq-promise]').dispatchEvent(new c.cw.Event('change', { bubbles: true })); await wait(30);
    if (memo) { c.q('[data-usereq-memoopen]').click(); await wait(30); c.q('[data-usereq-memo]').value = memo; c.q('[data-usereq-memo]').dispatchEvent(new c.cw.Event('input', { bubbles: true })); }
    c.q('[data-usereq-send]').click(); await until(() => c.q('[data-usereq-sent]'), 6000);
  }
  const DA = 'k7q2m9xa55tw', DB2 = 'p3hd55twab12', DC = 'zq81mm02kd7x';
  ok(!FIX.cone_allow[DA] && !FIX.cone_allow[DB2] && !FIX.cone_allow[DC], '시험 기기 셋은 고정본 허가 목록에 없는 막힌 폰이다');
  let c = await runCone({ dev: DA, tok: TOK('coneA') });
  await coneSend(c, '2호기 콘 작업자입니다');
  const ca1 = getAt('use_req/cone/' + DA), cl1 = logOf('cone', DA);
  ok(c.asked() === 1 && ca1.st === 'wait' && ca1.tok === TOK('coneA') && ca1.lk === cl1[0].key && cl1[0].dev === DA && cl1[0].memo === '2호기 콘 작업자입니다' && cl1[0].ver === 'ConeOne 3.09' && !('tok' in cl1[0]), '(가) 콘앱 허락한 폰 — 같은 누름에서 묻고 토큰을 요청 칸에 · 보관 기록(POST) 한 줄 · 기록 열쇠', { ca1, cl1 });
  ok(c.q('[data-usereq-notify="on"]') && c.q('[data-usereq-notify]').textContent.includes(T.notifyOn), '콘앱도 같은 글 «결과를 이 폰으로 알려 드립니다.»');
  ok(c.calls.filter((x) => /^GET /.test(x)).every((x) => new RegExp(`^GET (cone_allow|use_req/cone)/${DA}$`).test(x)) && c.calls.some((x) => x === `POST use_req_log/cone/${DA}`), '콘앱은 자기 허가 칸·자기 요청 칸만 읽고 기록은 쌓기만 한다(남의 기록을 읽지 않음)', c.calls);
  c.d.window.close();
  c = await runCone({ dev: DB2, perm: 'denied' });
  await coneSend(c, '');
  ok(c.asked() === 0 && !('tok' in getAt('use_req/cone/' + DB2)) && c.q('[data-usereq-notify="off"]') && c.q('[data-usereq-notifywhy]').textContent === U.USE_REQ_NOTIFY_WHY.denied, '(나) 콘앱 막아 둔 폰 — 묻지 않고 요청은 그대로 · «받을 수 없습니다» + 까닭');
  c.d.window.close();
  c = await runCone({ dev: DC, noN: true });
  await coneSend(c, '');
  ok(!('tok' in getAt('use_req/cone/' + DC)) && c.q('[data-usereq-notifywhy]').textContent === U.USE_REQ_NOTIFY_WHY.unsupported && getAt('use_req/cone/' + DC).st === 'wait', '(다) 콘앱 알림이 없는 폰 — 요청은 그대로 · 까닭 «아이폰은 …»');
  c.d.window.close();
  //  관리앱 — 콘앱 쪽 승인(토큰) · 거부
  click($('[data-owner-segbtn="cone"]')); await until(() => $(`[data-gate-req="cone/${DA}"]`) && $(`[data-gate-req="cone/${DB2}"]`));
  click($(`[data-gate-ok="cone/${DA}"]`)); await until(() => getAt('cone_allow/' + DA) && (getAt('use_req/cone/' + DA) || {}).st === 'ok');
  ok(getAt('cone_allow/' + DA).how === 'req' && getAt('use_req/cone/' + DA).tok === TOK('coneA') && logOf('cone', DA)[0].res === 'ok', '콘앱 승인(토큰 있음) — 기기 열기 + 칸 st:ok(토큰 그대로) + 기록 «승인»');
  click($(`[data-gate-no="cone/${DB2}"]`)); await until(() => (getAt('use_req/cone/' + DB2) || {}).st === 'no');
  ok(logOf('cone', DB2)[0].res === 'no' && !getAt('cone_allow/' + DB2), '콘앱 거부 — 칸 st:no · 기록 «거부» · 기기는 막힌 채');
  //  약속 위반으로 다시 막기 — 콘앱 기기
  await until(() => $(`[data-gate-cone] [data-cone-chip="${DA}"]`));
  click($(`[data-gate-cone] [data-cone-chip="${DA}"]`)); await until(() => $(`[data-owner-sheet="cone:${DA}"]`));
  click($('[data-cone-toggle]')); await until(() => $(`[data-owner-sheet="cutask:cone:${DA}"]`));
  ok(/이 기기는 꾸준히 사용하기로 약속한 요청서로 열렸습니다/.test($(`[data-owner-sheet="cutask:cone:${DA}"]`).textContent) && /2호기 콘 작업자입니다/.test($(`[data-owner-sheet="cutask:cone:${DA}"]`).textContent), '콘앱 기기 [막기]도 그때의 요청서를 먼저 보인다');
  click($('[data-cutask-pick="promise"]')); await until(() => getAt('cone_allow/' + DA) === null && (getAt('use_req/cone/' + DA) || {}).st === 'cut');
  ok(logOf('cone', DA).find((l) => l.t === 'cut').why === 'promise', '콘앱 약속 위반으로 막기 — 기기 막음 · 기록 «막은 줄» · 요청 칸에 까닭');
  c = await runCone({ dev: DA, tok: TOK('coneA2') });
  await until(() => c.q('[data-usereq-cut]'));
  ok(c.G.state === 'blocked' && c.q('[data-usereq-cut]').textContent.includes('보내신 사용 요청서에서 꾸준히 사용하기로 약속하셨으나, 사용이 이어지지 않아 다시 막혔습니다.') && /💬 2호기 콘 작업자입니다/.test(c.q('[data-usereq-cutref]').textContent) && !!c.q('[data-usereq-send]') && !BAN.test(c.box().textContent.replace(/콘앱 이용 안내[\s\S]*$/, '')), '콘앱 막힌 화면도 위쪽에 같은 안내 + 그 요청서 + 아래 새 요청서');
  c.d.window.close();
  click($('[data-owner-segbtn="tally"]')); await wait(60);

  // ── 서비스워커 알림 그리기
  console.log('[7] 서비스워커 — 콘앱 cone-sw.js 가 알림을 그리고 누르면 콘앱 · 검수앱 sw.js 는 그대로 그린다');
  function runSw(file, scope) {
    const H = {}, shown = [], opened = [], navd = [];
    const self = { addEventListener: (t, f) => { H[t] = f; }, registration: { showNotification: (t, o) => { shown.push({ t, o }); return Promise.resolve(); } },
      clients: { matchAll: async () => [], openWindow: async (u) => { opened.push(u); }, claim: () => Promise.resolve() }, skipWaiting: () => {}, location: { href: scope + 'x-sw.js', origin: new URL(scope).origin } };
    new Function('self', 'caches', 'fetch', rd(file))(self, { open: async () => ({ put: async () => {}, keys: async () => [] }), match: async () => undefined, keys: async () => [], delete: async () => true }, () => Promise.reject(new Error('연막 — 네트워크 없음')));
    const fire = async (type, ev) => { let p = null; H[type]({ ...ev, waitUntil: (x) => { p = x; } }); await p; };
    return { H, shown, opened, navd, fire };
  }
  const sw1 = runSw('public/cone-sw.js', 'https://greenmarine26.github.io/greenmarinetally/');
  const payload = { data: { title: U.USE_REQ_PUSH.cone.title, body: U.USE_REQ_PUSH.ok, tag: 'cone-usereq-' + DA, url: U.USE_REQ_PUSH.cone.url } };
  await sw1.fire('push', { data: { json: () => payload, text: () => JSON.stringify(payload) } });
  ok(sw1.shown.length === 1 && sw1.shown[0].t === '콘앱 사용 요청 결과' && sw1.shown[0].o.body === U.USE_REQ_PUSH.ok && /cone-icon/.test(sw1.shown[0].o.icon), 'cone-sw.js — data-only 알림을 받아 «콘앱 사용 요청 결과»를 그린다', sw1.shown);
  await sw1.fire('push', { data: { json: () => { throw new Error('깨짐'); }, text: () => '' } });
  ok(sw1.shown.length === 2 && sw1.shown[1].t === '콘앱', '페이로드를 못 읽어도 기본 글로 띄운다(조용히 넘기지 않음)');
  await sw1.fire('notificationclick', { notification: { close: () => {}, data: sw1.shown[0].o.data } });
  ok(sw1.opened.length === 1 && /\/greenmarinetally\/cone\.html$/.test(sw1.opened[0]), '알림을 누르면 콘앱(cone.html)이 열린다', sw1.opened);
  const sw2 = runSw('public/sw.js', 'https://greenmarine26.github.io/greenmarinetally/');
  const pt2 = { data: { title: U.USE_REQ_PUSH.tally.title, body: U.USE_REQ_PUSH.no, tag: 'usereq', url: U.USE_REQ_PUSH.tally.url } };
  await sw2.fire('push', { data: { json: () => pt2, text: () => '' } });
  await sw2.fire('notificationclick', { notification: { close: () => {}, data: sw2.shown[0].o.data } });
  ok(sw2.shown[0].t === '검수앱 사용 요청 결과' && sw2.shown[0].o.body === U.USE_REQ_PUSH.no && sw2.opened[0] === './', '검수앱 sw.js — 같은 꼴을 «검수앱 사용 요청 결과»로 그리고 누르면 검수앱(./)');

  // ── 5.43 다음 판 후보
  console.log('[8] 5.43 검수 다음 판 후보 — ① 허가 목록 못 읽음 ③ 명단 밖 퇴사자 복구 ⑤ 복구 코드 ⑥ 자정 ⑦ 시간 제한·구독 풀기');
  A.unmountOwner(); await wait(60);
  const subsLeft = DB.state.subs.filter((s) => /^use_req/.test(s.path)).length;
  ok(subsLeft === 0, '⑦ 관리앱을 내리면 사용 요청 목록 구독이 실제로 풀린다', DB.state.subs.map((s) => s.path));
  w.__u544FailRead = /^cone_allow$/;
  A.mountOwner({ inspector: OWNER, inspectors: {}, extraStaff: FIX.staffList, deletedStaff: FIX.deletedStaff });
  await until(() => $('[data-gate-body]'));
  click($('[data-owner-segbtn="cone"]')); await until(() => $('[data-gate-coneurgent]'));
  ok($('[data-gate-coneurgent]').getAttribute('data-gate-coneurgent') === '' && /막힌 기기 …대/.test($('[data-gate-coneurgent]').textContent), '① 허가 목록을 못 읽으면 «급할 때» 막힌 기기 수를 세지 않는다(…)');
  click($('[data-gate-coneurgent]')); await until(() => $('[data-conedev-list]'));
  ok($('[data-conedev-locked]') && !$('[data-conedev-blocked]') && $('[data-coneallow-add]').disabled && /허가 목록을 아직 읽지 못해/.test($('[data-conedev-locked]').textContent), '① 막힌 기기 목록과 [열기]를 잠그고 그 사실을 보인다');
  w.__u544FailRead = null;
  click($('[data-conedev-reload]')); await until(() => !$('[data-conedev-locked]') && $('[data-conedev-blocked]'));
  ok(!$('[data-conedev-locked]') && !!$('[data-conedev-blocked]'), '① [다시 읽기]로 읽히면 목록이 돌아온다');
  click($('[data-conedev-close]')); await until(() => !$('[data-conedev-list]'));
  click($('[data-owner-segbtn="tally"]')); await wait(60);
  click($('[data-owner-tabbtn="etc"]')); await until(() => $('[data-etc-tile="ret"]')); click($('[data-etc-tile="ret"]')); await until(() => $('[data-owner-sheet="retired"]'));   // 5.63: 퇴사자는 «기타» 타일에서만
  const inList = A.staff.allStaffNames().includes('고현석');
  ok(!inList && !getAt('staffList/고현석'), '③ 고현석은 명단(코드·서버) 밖 퇴사자다');
  click($('[data-retired-restore="고현석"]')); await until(() => getAt('staffList/고현석') && getAt('deletedStaff/고현석') === null);
  ok(getAt('staffList/고현석').role === '검수' && getAt('deletedStaff/고현석') === null && /명단에 다시 넣었습니다/.test(notice()), '③ 명단 밖 퇴사자 [복구] — 퇴사 표시를 지우고 명단에 «검수»로 되살린다(사실대로 알림)', notice());
  A.unmountOwner();
  const etc = rd('src/components/OwnerEtc.jsx'), op = rd('src/pages/OwnerPage.jsx'), fb = rd('src/firebase.js');
  ok(/const close = \(\) => \{[^\n]*setRecoveryShown\(''\)/.test(etc) && /useEffect\(\(\) => \(\) => \{ if \(clearCode\) clearCode\(''\); \}/.test(etc), '⑤ 복구 코드는 판을 닫거나 판이 내려가면 지운다');
  ok(/ownerDayKeys\(OWNER_ACT_DAYS\)[^\n]*\[dayTick\]/.test(op) && /setDayTick\(\(x\) => x \+ 1\); loadActLog\(true\)/.test(op), '⑥ [새로 고침]마다 날 창을 다시 잡는다');
  const fnBody = (name) => { const i = fb.indexOf(`export async function ${name}`); return i < 0 ? '' : fb.slice(i, fb.indexOf('\n}\n', i)); };
  ok(/_withTimeout\(Promise\.all\(keys\.map/.test(fnBody('fbGetAccessLog')) && /_withTimeout\(Promise\.all\(dayKeys\.map/.test(fnBody('fbGetActivityDays')), '⑦ 접속 기록·활동 기록 읽기에 시간 제한');
  const subFn = (name) => { const i = fb.indexOf(`export function ${name}`); return fb.slice(i, fb.indexOf('\n}\n', i)); };
  ok(/return onValue\(/.test(subFn('fbSubscribeUseReqs')) && /return onValue\(/.test(subFn('fbSubscribeMyUseReq')) && !/off\(r, 'value', handler\)/.test(subFn('fbSubscribeUseReqs') + subFn('fbSubscribeMyUseReq')), '⑦ 사용 요청 구독은 onValue 가 준 풀기 함수를 그대로 돌려준다');

  // ── 연결 구조 · 판 번호
  console.log('[9] 연결 구조 · 판 번호');
  const ur = rd('src/useReq.js'), lock = rd('src/components/AccessLockScreen.jsx'), push = rd('src/push.js'), bs = rd('build.sh'), utils = rd('src/utils.js');
  ok(!/from ['"](react|firebase)/.test(ur) && /import\('\.\.\/push\.js'\)/.test(lock) && !/^import[^\n]*push\.js/m.test(lock), 'useReq.js 는 순수 함수 · 막힌 화면은 push.js 를 누를 때만 불러온다(첫 화면 번들 그대로)');
  const gp = push.slice(push.indexOf('export async function getReqPushToken'));
  ok(gp && !/fbSavePushToken|push_tokens/.test(gp.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '').replace(/^ \*[^\n]*$/gm, '')), 'getReqPushToken 은 push_tokens(검수사 폰 알림)를 건드리지 않는다');
  ok(/esbuild src\/conePush\.entry\.js/.test(bs) && /node tools\/smoke_usereq544\.cjs/.test(bs) && /cone-push\.js 가 120KB/.test(bs), 'build.sh — cone-push.js 를 묶고(120KB 상한) 이 연막을 돌린다');
  ok(/from '\.\/fbConfig\.js'/.test(rd('src/conePush.entry.js')) && /from '\.\/fbConfig\.js'/.test(fb) && /from '\.\/fbConfig\.js'/.test(push), 'Firebase 설정·공개 키는 fbConfig.js 한 벌(검수앱·콘앱 알림 부품)');
  //  5.44-01: 다음 판에서도 돌게 — 판은 5.44 이후(-NN 포함) · 5.44 가 지금 판이 아니면 앞 판 주석에 있다
  ok(verGe(curVer(utils), '5.44') && /\/\/ \(앞 판\) APP_VERSION = 'TallyOne 5\.43'/.test(utils) && (A.APP_VERSION === 'TallyOne 5.44' || /\/\/ \(앞 판\) APP_VERSION = 'TallyOne 5\.44'/.test(utils)), 'APP_VERSION TallyOne 5.44 이후 · 앞 판 주석');
  const note = globalThis.__NOTE544;
  ok(/^\[수석\] 5\.44 /.test(note) && (note.match(/[.!?]/g) || []).length <= 3 && !/['\/|&]/.test(note) && note.length < 120, '02d APP_NOTE «[수석] 5.44 …» — 5.43 폰이 아는 표지 · 두 문장 · sed 를 깨는 글자 없음', note);
  ok(note === '[수석] 5.44 사용 요청을 보낼 때 알림을 허락하면 승인·거부 결과를 알림으로 받습니다. 요청서와 처리 결과는 약속 근거로 보관합니다.', '02d APP_NOTE 글 — 작업지시서 그대로', note);
  ok(/APP_NOTE 를 5\.42 그대로 두면 배너가 안 뜬다»고 적었던 것은 틀렸다/.test(utils) && /02d — 5\.44 는 «\[수석\]» 표지로 올린다/.test(utils) && /5\.43 은 «\[수석\]» 만 알아서/.test(utils) && /OWNER_ONLY_MARK/.test(utils), '02d utils.js 주석이 까닭(5.43 폰이 판정 · «[수석]» 만 앎)과 «[관리]» 는 다음 판부터를 적는다');
  ok(/tokMs = 10000/.test(ur) && /permMs = 30000/.test(ur), '02b-5 토큰 받기 10초 · 허락 창 30초');
  ok(/useEffect\(\(\) => \{ setDayTick\(\(x\) => x \+ 1\); \}, \[tab\]\)/.test(op) && /if \(k === dayKeyRef\.current\) return;[\s\S]{0,200}loadAcc\(true\)[\s\S]{0,80}loadActLog\(true\)/.test(op), '02b-6 날 창 — 탭에 들어올 때 · 날이 바뀐 것을 알면 다시 잡고 읽어 둔 기록도 새 창으로');
  ok(/window\.__CONEV='ConeOne 3\.09'/.test(cone) && /\/\/ \(앞 판\) window\.__CONEV='ConeOne 3\.08'/.test(cone), 'ConeOne 3.09 · 앞 판 주석');
  ok(/결과를 알림으로 받기/.test(rd('src/data/helpData.js')), '매뉴얼(helpData) 검수원 «막혔을 때»에 알림 한 줄');
  ok(net.length === 0, '실 Firebase·실 FCM 으로 나간 요청 0건', net);
  ok(errs.filter((x) => !/act\(|not wrapped in act/.test(x)).length === 0, '화면 오류 없음', errs.slice(0, 5));

  console.log(bad ? `\n✗ 5.44 사용 요청 결과 알림 연막검사 — 통과 ${n - bad} · 실패 ${bad}` : `\n✓ 5.44 사용 요청 결과 알림 연막검사 — 통과 ${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✗ 5.44 연막검사 실행 실패', e); process.exit(1); });
