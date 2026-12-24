// 5.70-03 연막검사 — 잠근 판의 출입 요청(db_req)은 지금까지와 같은 몸통으로 먼저 가고, 결과 알림 주소는 tok 한 칸으로 뒤에 붙는다. 가짜 RTDB REST(실 규격 — 몸통 없는 PUT 400 · 규칙 거절 401)·가짜 Notification·가짜 FCM 만 쓴다.
//   ① 요청서 보내기·주소 붙이기(dbPass.js) — 정상 · 거절(옛 규칙·칸 없음·승인·거부) · 시간 초과 · 되읽기 불일치
//   ② 검수앱 요청서 화면(DbReqScreen.jsx · jsdom) — 허락 창에 답이 없어도 요청이 바로 간다 · 늦은 허락 · 거부 · 미지원 · 토큰 실패 · 화면을 떠남 · 다시 보냄 · 저절로 보내는 요청
//   ③ 콘앱 막힌 화면(cone.html · jsdom) 같은 갈래 ④ 연결.
//   10초 이상 기다리는 시계는 1/200 로 당겨 돈다(토큰 10초 → 50ms · 확인 15초 → 75ms · 허락 10분 → 3초). 실 Firebase·실 FCM 으로 나가는 요청은 0건이다.
//   실행 — node tools/smoke_reqpush57003.cjs <repoRoot>
'use strict';
const path = require('path');
const fs = require('fs');
const root = path.resolve(process.argv[2] || process.cwd());
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let n = 0, bad = 0;
const ok = (c, m, d) => { n++; console.log((c ? '  PASS ' : '  FAIL ') + m + (c || d === undefined ? '' : `\n        → ${String(JSON.stringify(d)).slice(0, 500)}`)); if (!c) bad++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 4000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (fn()) return true; } catch (e) { /* 아직 안 그려짐 */ } await wait(10); } return false; };
const TOK = (c) => `fcmTok_${c}_` + 'x'.repeat(40);
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const idTok = (uid) => `${b64({ alg: 'none' })}.${b64({ user_id: uid, exp: Math.floor(Date.now() / 1000) + 3600 })}.s`;

//  tok 규칙은 저장소의 database.rules.json 글에서 읽는다
const RULE = String(((((JSON.parse(rd('database.rules.json')).rules.db_req || {}).$app || {}).$uid || {}).tok || {})['.validate'] || '');
const tokRuleOk = (t) => {
  const re = (RULE.match(/matches\(\/(.*)\/\)/) || [])[1];
  const min = Number((RULE.match(/length >= (\d+)/) || [])[1]), max = Number((RULE.match(/length <= (\d+)/) || [])[1]);
  return !!re && typeof t === 'string' && t.length >= min && t.length <= max && new RegExp(re).test(t);
};
const KNOWN = ['app', 'at', 'st', 'name', 'memo', 'dev', 'ver'];

/** 가짜 RTDB REST — o.old = 옛 규칙(tok 칸이 없음) · o.put/o.tok/o.get 은 끼워 넣는 고장. tok 한 칸 쓰기는 «자기 칸이 대기» 일 때만(에뮬레이터 rules_dbgate556 [4b] 와 같다) */
function fakeDb(o = {}) {
  const db = { cells: {}, puts: [], toks: [], gets: [], logs: [], o };
  const res = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
  const deny = () => res(401, { error: 'Permission denied' });
  db.fetch = async (u, opt = {}) => {
    const url = new URL(String(u));
    if (!/firebasedatabase\.app$/.test(url.hostname)) throw new Error('연막 — 다른 주소 ' + url.hostname);
    const p = decodeURIComponent(url.pathname.slice(1).replace(/\.json$/, ''));
    const method = opt.method || 'GET';
    if (p.startsWith('db_req_log/')) { db.logs.push(JSON.parse(opt.body)); return res(200, {}); }
    const one = p.endsWith('/tok'), cellPath = one ? p.slice(0, -4) : p;
    if (method === 'GET') {
      db.gets.push(p);
      if (db.o.get) { const r = db.o.get(p, db.cells[cellPath]); if (r) return res(r.status || 200, r.body); }
      const c = db.cells[cellPath];
      return res(200, !c ? null : one ? (c.tok === undefined ? null : c.tok) : JSON.parse(JSON.stringify(c)));
    }
    if (method !== 'PUT') return res(405, null);
    if (!opt.body) return res(400, { error: 'No data supplied.' });
    const v = JSON.parse(opt.body);
    if (one) {
      db.toks.push(v);
      if (db.o.tok) { const r = await db.o.tok(db.toks.length, v); if (r) return res(r.status, r.body); }
      const c = db.cells[cellPath];
      if (db.o.old || !c || c.st !== 'wait' || !tokRuleOk(v)) return deny();
      c.tok = v;
      return res(200, v);
    }
    db.puts.push(v);
    if (db.o.put) { const r = await db.o.put(db.puts.length, v); if (r) return res(r.status, r.body); }
    const cur = db.cells[p];
    if (Object.keys(v).some((k) => !KNOWN.includes(k)) || (cur && cur.st === 'ok')) return deny();
    db.cells[p] = { ...v, at: v.at && v.at['.sv'] ? Date.now() : v.at };
    return res(200, db.cells[p]);
  };
  return db;
}

(async () => {
  const esb = require(path.join(root, 'node_modules/esbuild'));
  const { JSDOM } = require(path.join(root, 'node_modules/jsdom'));
  const cjs = (file) => {
    const b = esb.buildSync({ entryPoints: [path.join(root, file)], bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'error' });
    const m = { exports: {} }; new Function('module', 'exports', 'require', b.outputFiles[0].text)(m, m.exports, require); return m.exports;
  };
  const P = cjs('src/dbPass.js'), U = cjs('src/useReq.js'), T = U.USE_REQ_TEXT;
  const warns = []; const realWarn = console.warn; console.warn = (...a) => warns.push(a.map(String).join(' '));

  console.log('[1] 요청서 보내기 · 주소 붙이기 — dbPass.js');
  ok(!!RULE, 'database.rules.json 에 db_req/{앱}/{uid}/tok 규칙이 있다');
  const b0 = { app: 'tally', name: '홍길동', memo: '', dev: 'tt98jeqb7ued', ver: 'v' };
  ok(!('tok' in P.buildDbReq({ ...b0, tok: TOK('a') }).rec), '요청서 몸통은 지금까지와 같다(주소를 싣지 않는다)');
  P.setDbToken(idTok('UIDAAAA1'));
  const CELL = 'db_req/tally/UIDAAAA1';
  let db = fakeDb(), r = await P.sendDbReq(b0, db.fetch);
  ok(r.ok && db.puts.length === 1 && !('tok' in db.puts[0]) && db.cells[CELL].st === 'wait', '요청서를 주소 없이 한 번 쓴다', r);
  const at0 = db.cells[CELL].at;
  r = await P.putDbReqTok('tally', TOK('a'), db.fetch);
  ok(r.ok && db.puts.length === 1 && db.toks.length === 1 && db.cells[CELL].tok === TOK('a') && db.cells[CELL].at === at0, '주소는 tok 한 칸만 쓴다 · at 은 그대로', [r, db.cells[CELL]]);
  ok(db.logs.length === 1 && !('tok' in db.logs[0]), '보관 기록(db_req_log)에는 주소를 남기지 않는다');
  for (const bad of ['', undefined, 'a'.repeat(19), 'a'.repeat(4097), 'a'.repeat(30) + '.', '가'.repeat(30), 'unsupported']) { db = fakeDb(); r = await P.putDbReqTok('tally', bad, db.fetch); if (r.ok || db.toks.length) { ok(false, '꼴이 틀린 주소는 보내지 않는다', bad); break; } }
  ok(!(await P.putDbReqTok('xx', TOK('a'), fakeDb().fetch)).ok, '꼴이 틀린 주소·모르는 앱은 보내지 않는다');
  for (const [o, cell, label] of [[{ old: true }, { st: 'wait' }, '옛 규칙'], [{}, null, '요청 칸 없음'], [{}, { st: 'ok' }, '이미 승인'], [{}, { st: 'no' }, '이미 거부']]) {
    db = fakeDb(o); if (cell) db.cells[CELL] = { app: 'tally', at: 1, ...cell };
    r = await P.putDbReqTok('tally', TOK('a'), db.fetch);
    ok(!r.ok && /401/.test(r.reason) && db.toks.length === 1 && !(db.cells[CELL] || {}).tok, `${label} — 401 · 한 번만 · 까닭을 돌려준다`, r);
  }
  db = fakeDb({ tok: () => Promise.reject(new Error('연막 — 시간 초과')) }); db.cells[CELL] = { st: 'wait' };
  r = await P.putDbReqTok('tally', TOK('a'), db.fetch);
  ok(!r.ok && /시간 초과/.test(r.reason), '끊김 — 까닭을 돌려준다(던지지 않는다)');
  db = fakeDb({ get: (p) => (p.endsWith('/tok') ? { body: TOK('other') } : null) }); db.cells[CELL] = { st: 'wait' };
  ok(!(await P.putDbReqTok('tally', TOK('a'), db.fetch)).ok, '되읽기 불일치 — 실패');
  for (const st of [400, 500]) { db = fakeDb({ put: () => ({ status: st, body: null }) }); r = await P.sendDbReq(b0, db.fetch); ok(!r.ok && db.puts.length === 1 && r.reason.includes(String(st)), `요청서 HTTP ${st} — 실패를 알린다`, r); }
  db = fakeDb({ put: () => Promise.reject(new Error('연막 — 시간 초과')) }); r = await P.sendDbReq(b0, db.fetch);
  ok(!r.ok && db.puts.length === 1, '요청서 시간 초과 — 실패를 알린다');
  db = fakeDb({ get: () => ({ body: { at: 1, st: 'wait', memo: '' } }) }); r = await P.sendDbReq(b0, db.fetch);
  ok(!r.ok && /되읽은/.test(r.reason), '요청서 되읽기 불일치 — 실패');

  //  긴 시계를 당긴다(허락 30초 · 토큰 10초 · 확인 15·60초)
  const fast = (w) => { const st = w.setTimeout.bind(w); w.setTimeout = (f, ms, ...a) => st(f, ms >= 10000 ? ms / 200 : ms, ...a); };
  const setN = (w, asked, perm, ans) => {
    if (perm === null) { delete w.Notification; return; }
    const answer = (a) => { w.Notification.permission = a; return a; };
    w.Notification = { permission: perm, requestPermission: () => {
      asked.push(1);
      if (ans === 'never') return new Promise(() => {});
      if (ans === 'later') return new Promise((res) => { asked.answer = (a) => res(answer(a)); });   // 사람이 나중에 답한다
      return Promise.resolve(answer(ans));
    } };
  };
  const tokFn = (fcm) => () => (fcm === 'never' ? new Promise(() => {}) : fcm === 'fail' ? Promise.reject(new Error('연막 — FCM')) : fcm === 'slow' ? wait(30).then(() => TOK('slow')) : Promise.resolve(fcm));

  console.log('[2] 검수앱 요청서 화면 — DbReqScreen.jsx');
  const stubs = {
    '../push.js': 'export const getReqPushToken = () => window.__getTok();',
    '../accessLog.js': "export const accessDeviceId = () => 'tt98jeqb7ued';",
    '../utils.js': "export const APP_VERSION = 'TallyOne 5.70-03';",
    '../sharedPcLearn.js': 'export const learnSharedPc = () => {};',
    '../dbReqAuto.js': "export const AUTO_MEMO = '[자동] 연막'; export const isAutoReq = (q) => String((q && q.memo) || '').startsWith('[자동]'); export const autoReqName = () => window.__auto || ''; export const lastNameHere = () => '홍길동';",
    './GoogleOwnerBar.jsx': 'export default function G() { return null; }',
  };
  const built = await esb.build({
    stdin: { resolveDir: path.join(root, 'src'), loader: 'jsx', contents: "import React from 'react'; import { createRoot } from 'react-dom/client'; import DbReqScreen from './components/DbReqScreen.jsx'; import { setDbToken } from './dbPass.js'; window.__mount = (tok) => { setDbToken(tok); const r = createRoot(document.getElementById('app')); r.render(<DbReqScreen />); window.__unmount = () => r.unmount(); };" },
    bundle: true, platform: 'browser', format: 'iife', write: false, logLevel: 'error', loader: { '.js': 'jsx' }, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' },
    plugins: [{ name: 'stub', setup(b) {
      b.onResolve({ filter: /^\.\.?\// }, (a) => (stubs[a.path] && /DbReqScreen\.jsx$/.test(a.importer) ? { path: a.path, namespace: 'stub' } : null));
      b.onLoad({ filter: /.*/, namespace: 'stub' }, (a) => ({ contents: stubs[a.path], loader: 'js' }));
    } }],
  });
  async function screen({ perm = 'default', ans = 'granted', fcm = TOK('s'), auto = '', old = false, cell = null, put = null }) {
    const dom = new JSDOM('<!doctype html><html><body><div id="app"></div></body></html>', { url: 'http://localhost/', runScripts: 'outside-only', pretendToBeVisual: true });
    const w = dom.window, db = fakeDb({ old, put }), asked = [], tokCalls = [];
    if (cell) db.cells['db_req/tally/UIDSCREEN'] = cell;
    fast(w); w.fetch = db.fetch; w.atob = atob; w.TextDecoder = TextDecoder; w.console.warn = (...a) => warns.push(a.map(String).join(' '));
    setN(w, asked, perm, ans);
    w.__auto = auto; const g = tokFn(fcm); w.__getTok = () => { tokCalls.push(db.gets.length); return g(); };
    w.eval(built.outputFiles[0].text);
    w.__mount(idTok('UIDSCREEN'));
    const q = (s) => w.document.querySelector(s);
    const note = () => { const e = q('[data-dbreq-notify]'); return e ? { on: e.getAttribute('data-dbreq-notify'), text: e.textContent } : null; };
    return { dom, w, db, asked, tokCalls, q, note, cell: () => db.cells['db_req/tally/UIDSCREEN'] };
  }
  async function press(s) { await until(() => s.q('[data-dbreq-send]')); s.q('[data-dbreq-send]').click(); }
  const DONE = (s) => !!s.note();
  let s = await screen({});
  await until(() => s.q('[data-dbreq-send]'));
  s.q('[data-dbreq-send]').click();
  ok(s.asked.length === 1, '[사용 요청하기] 누름 안에서 기다리지 않고 먼저 알림 허락을 묻는다');
  await until(() => s.cell() && s.cell().tok && DONE(s));
  ok(s.db.puts.length === 1 && !('tok' in s.db.puts[0]) && s.cell().tok === TOK('s') && s.note()?.on === 'on' && s.note()?.text.includes(T.notifyOn), '허락 — 요청서 먼저, 주소는 뒤에 · «결과를 이 폰으로 알려 드립니다.»', s.note());
  s.dom.window.close();
  //  허락 창에 답이 없어도 요청이 바로 나간다
  s = await screen({ ans: 'later' }); await press(s);
  await until(() => s.q('[data-dbreq-sent]'), 600);
  ok(!!s.cell() && s.cell().st === 'wait' && !('tok' in s.cell()) && !!s.q('[data-dbreq-sent]'), '허락 창에 답이 없어도 요청이 바로 나간다', s.cell());
  ok(s.note() === null, '답이 정해지기 전에는 알림 줄이 없다(«받을 수 없습니다»를 먼저 보이지 않는다)', s.note());
  const g1 = s.db.gets.length; await until(() => s.db.gets.length > g1 + 1);
  ok(s.note() === null && s.db.toks.length === 0, '15초 확인이 칸을 다시 읽어도 그대로다');
  await wait(200);   // 앞 판의 30초 상한을 지난 뒤의 답
  s.asked.answer('granted'); await until(() => DONE(s));
  ok(s.cell().tok === TOK('s') && s.note()?.on === 'on' && s.db.puts.length === 1, '30초 넘어 허락해도 주소가 붙는다', [s.cell(), s.note()]);
  const g2 = s.db.gets.length; await until(() => s.db.gets.length > g2 + 1);
  ok(s.note()?.on === 'on', '붙인 뒤 확인이 돌아도 «알려 드립니다» 그대로');
  s.dom.window.close();
  //  사람이 화면을 떠나도 붙는다
  s = await screen({ ans: 'later' }); await press(s); await until(() => s.q('[data-dbreq-sent]'));
  s.w.__unmount(); s.asked.answer('granted'); await until(() => (s.cell() || {}).tok, 1000);
  ok(s.cell().tok === TOK('s'), '화면을 떠나도 주소는 붙는다', s.cell());
  s.dom.window.close();
  //  두 번 눌러도 · 저절로 보낸 뒤 다시 보내도 새 칸에 붙는다
  s = await screen({ fcm: 'slow' }); await press(s); s.q('[data-dbreq-send]')?.click(); await until(() => (s.cell() || {}).tok && DONE(s));
  await wait(60);
  ok(s.cell().tok === TOK('slow') && s.note()?.on === 'on', '두 번 눌러도 탈이 없다', [s.db.puts.length, s.cell()]);
  s.dom.window.close();
  s = await screen({ perm: 'granted', fcm: 'slow', auto: '홍길동' }); await until(() => s.q('[data-dbreq-edit]'));
  s.q('[data-dbreq-edit]').click(); await press(s); await until(() => s.db.puts.length === 2 && (s.cell() || {}).tok && DONE(s));
  ok(s.db.puts.length === 2 && s.cell().tok === TOK('slow') && s.note()?.on === 'on', '그 사이 새 요청서를 또 보내면 새 칸에도 주소가 붙는다', [s.db.puts.length, s.cell()]);
  s.dom.window.close();
  //  주소가 오기 전에 승인·거부됨
  s = await screen({ ans: 'later' }); await press(s); await until(() => s.q('[data-dbreq-sent]'));
  s.db.cells['db_req/tally/UIDSCREEN'].st = 'no'; s.asked.answer('granted'); await until(() => s.db.toks.length === 1);
  await wait(30);
  ok(!('tok' in s.cell()) && s.cell().st === 'no', '주소가 오기 전에 거부되면 칸은 그대로(거절)', s.cell());
  s.dom.window.close();
  for (const [o, why, label] of [
    [{ perm: 'denied' }, 'denied', '막아 둔 폰'], [{ ans: 'denied' }, 'denied', '지금 거부'], [{ perm: null }, 'unsupported', '알림이 없는 폰'],
    [{ ans: 'never' }, 'timeout', '허락 창에 끝내 답이 없음(10분)'], [{ fcm: 'fail' }, 'fail', '토큰 받기 실패'], [{ fcm: 'never' }, 'fail', '토큰 무응답'], [{ old: true }, 'fail', '옛 규칙(tok 칸 거절)'],
  ]) {
    s = await screen(o); await press(s); await until(() => DONE(s), 5000);
    ok(!!s.cell() && s.cell().st === 'wait' && !('tok' in s.cell()) && s.db.puts.length === 1 && s.note()?.on === 'off' && s.note()?.text.includes(T.notifyOff) && s.note()?.text.includes(U.USE_REQ_NOTIFY_WHY[why]), `${label} — 요청은 그대로 가고 «받을 수 없습니다» + 까닭`, [s.cell(), s.note()]);
    s.dom.window.close();
  }
  for (const [o, want, line, label] of [[{ perm: 'granted' }, true, 'on', '이미 허락한 폰 — 주소를 붙인다'], [{ perm: 'default' }, false, null, '아직 안 정한 폰(알림 줄 없음)'], [{ perm: 'denied' }, false, 'off', '막아 둔 폰'], [{ perm: null }, false, 'off', '알림이 없는 폰']]) {
    s = await screen({ ...o, auto: '홍길동' }); await until(() => s.q('[data-dbreq-sent]')); if (line) await until(() => DONE(s)); await wait(250);
    ok(s.asked.length === 0 && !!s.cell() && s.cell().memo.startsWith('[자동]') && !('tok' in s.db.puts[0]) && ('tok' in s.cell()) === want && (s.note()?.on || null) === line, `저절로 보냄 · ${label} — 허락 창 0번`, [s.asked.length, s.cell()]);
    s.dom.window.close();
  }
  s = await screen({ perm: 'granted', fcm: 'never', auto: '홍길동' });
  await until(() => s.q('[data-dbreq-sent]'), 600);
  ok(!!s.cell() && s.note() === null, '저절로 보냄 · 토큰 무응답 — 요청은 바로 간다', s.cell());
  s.dom.window.close();
  //  저절로 보낸 이름이 틀려 직접 다시 쓰는 길
  for (const [o, label] of [[{}, '아직 안 정한 폰'], [{ perm: 'denied' }, '막아 둔 폰'], [{ ans: 'never' }, '허락 창에 답 없음']]) {
    s = await screen({ ...o, auto: '홍길동' }); await until(() => s.q('[data-dbreq-edit]'));
    s.q('[data-dbreq-edit]').click(); await until(() => s.q('[data-dbreq-name]'));
    const inp = s.q('[data-dbreq-name]'); Object.getOwnPropertyDescriptor(s.w.HTMLInputElement.prototype, 'value').set.call(inp, '김다른'); inp.dispatchEvent(new s.w.Event('input', { bubbles: true })); await wait(10);
    s.q('[data-dbreq-send]').click(); await until(() => s.cell().name === '김다른', 600);
    ok(s.cell().name === '김다른' && !s.cell().memo.startsWith('[자동]'), `직접 다시 쓰기 · ${label} — 바로 새 이름으로 바뀐다`, s.cell());
    s.dom.window.close();
  }
  s = await screen({ cell: { app: 'tally', at: Date.now(), st: 'wait', name: '홍길동', memo: '' } });
  await until(() => s.q('[data-dbreq-sent]')); await wait(100);
  ok(s.note() === null && s.asked.length === 0, '앱을 다시 연 대기 칸에 주소도 까닭도 없으면 알림 줄이 없다', s.note());
  s.dom.window.close();
  s = await screen({ put: () => ({ status: 500, body: null }) }); await press(s); await until(() => s.q('[data-dbreq-err]')); await wait(100);
  ok(s.db.puts.length === 1 && s.db.toks.length === 0, '요청이 실패하면 주소를 붙이지 않는다', [s.db.puts.length, s.db.toks.length]);
  s.dom.window.close();
  s = await screen({ perm: 'granted', cell: { app: 'tally', at: Date.now(), st: 'wait', name: '홍길동', memo: '', tok: TOK('old') } });
  await until(() => DONE(s));
  ok(s.note()?.on === 'on', '앱을 다시 열어도 칸에 주소가 있으면 «알려 드립니다»');
  s.dom.window.close();

  console.log('[3] 콘앱 막힌 화면 — cone.html(잠근 판)');
  const cone = rd('public/cone.html');
  const gm = cone.match(/<script>\n\/\/ ── ★ ConeOne 3\.07[\s\S]*?<\/script>/);
  const gate = gm ? gm[0].replace(/^<script>/, '').replace(/<\/script>$/, '') : '';
  const lib = rd('public/cone-usereq.js');
  ok(/^window\.__CONEV='ConeOne (3\.12-(0[4-9]|[1-9]\d)|3\.1[3-9]|[4-9]\.)/m.test(cone), '콘앱 판 3.12-04 이후');
  async function coneRun({ perm = 'default', ans = 'granted', fcm = TOK('c'), old = false, cell = null, put = null }) {
    const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', { url: 'https://greenmarine26.github.io/greenmarinetally/cone.html', runScripts: 'outside-only', pretendToBeVisual: true });
    const w = dom.window, db = fakeDb({ old, put }), asked = [];
    if (cell) db.cells['db_req/cone/UIDCONE'] = cell;
    P.setDbToken(idTok('UIDCONE'));
    fast(w); w.localStorage.setItem('tallyAccessDev', 'tt98jeqb7ued'); w.fetch = db.fetch; w.console.warn = (...a) => warns.push(a.map(String).join(' '));
    setN(w, asked, perm, ans);
    w.ConePush = { token: tokFn(fcm) };
    w.DbPass = { enforce: true, start: async () => ({ state: 'blocked' }), recheck: async () => ({ state: 'blocked' }), state: () => ({ state: 'blocked' }), uid: () => 'UIDCONE', myReq: (app) => P.readMyDbReq(app, db.fetch), sendReq: (o) => P.sendDbReq(o, db.fetch), putTok: (app, t) => P.putDbReqTok(app, t, db.fetch) };
    w.eval(lib); w.eval(gate);
    const q = (sel) => w.document.querySelector(sel);
    const note = () => { const e = q('[data-usereq-notify]'); return e ? { on: e.getAttribute('data-usereq-notify'), text: e.textContent } : null; };
    return { dom, w, db, asked, q, note, cell: () => db.cells['db_req/cone/UIDCONE'] };
  }
  async function coneSend(c) {
    await until(() => c.q('[data-usereq-form]'));
    c.q('[data-usereq-promise]').click(); c.q('[data-usereq-promise]').dispatchEvent(new c.w.Event('change', { bubbles: true })); await wait(10);
    c.q('[data-usereq-send]').click();
  }
  let c = await coneRun({});
  await coneSend(c);
  ok(c.asked.length === 1, '콘앱도 누름 안에서 먼저 허락을 묻는다');
  if (c.q('[data-usereq-send]')) c.q('[data-usereq-send]').click();
  await until(() => c.note());
  ok(c.db.puts.length === 1 && !('tok' in c.db.puts[0]) && c.cell().tok === TOK('c') && c.note()?.on === 'on', '허락 — 요청서 먼저, 주소는 뒤에 · «알려 드립니다» · 다시 눌러도 요청서 한 번', [c.db.puts.length, c.note()]);
  c.dom.window.close();
  c = await coneRun({ ans: 'later' }); await coneSend(c); await until(() => c.q('[data-usereq-sent]'), 600);
  ok(!!c.cell() && c.cell().st === 'wait' && !('tok' in c.cell()) && !!c.q('[data-usereq-sent]'), '콘앱 — 허락 창에 답이 없어도 요청이 바로 나간다', c.cell());
  ok(c.note() === null, '콘앱 — 정해지기 전에는 알림 줄이 없다', c.note());
  const h1 = c.db.gets.length; await until(() => c.db.gets.length > h1 + 1);
  ok(c.note() === null, '콘앱 — 15초 확인이 다시 읽어도 그대로');
  await wait(200); c.asked.answer('granted'); await until(() => c.note());
  ok(c.cell().tok === TOK('c') && c.note()?.on === 'on', '콘앱 — 30초 넘어 허락해도 붙는다', [c.cell(), c.note()]);
  c.dom.window.close();
  for (const [o, why, label] of [
    [{ perm: 'denied' }, 'denied', '막아 둔 폰'], [{ perm: null }, 'unsupported', '알림이 없는 폰'], [{ ans: 'never' }, 'timeout', '허락 창에 끝내 답이 없음'],
    [{ fcm: 'never' }, 'fail', '토큰 무응답'], [{ old: true }, 'fail', '옛 규칙(tok 칸 거절)'],
  ]) {
    c = await coneRun(o); await coneSend(c); await until(() => c.note(), 5000);
    ok(!!c.cell() && !('tok' in c.cell()) && c.db.puts.length === 1 && !!c.note() && c.note().on === 'off' && c.note().text.includes(U.USE_REQ_NOTIFY_WHY[why]), `콘앱 ${label} — 요청은 가고 «받을 수 없습니다» + 까닭`, [c.cell(), c.note()]);
    c.dom.window.close();
  }
  c = await coneRun({ cell: { app: 'cone', at: Date.now(), st: 'wait', memo: '' } });
  await until(() => c.q('[data-usereq-sent]')); await wait(100);
  ok(c.note() === null && c.asked.length === 0, '콘앱을 다시 연 대기 칸에 주소도 까닭도 없으면 알림 줄이 없다', c.note());
  c.dom.window.close();
  c = await coneRun({ put: () => ({ status: 500, body: null }) }); await coneSend(c); await until(() => c.q('[data-usereq-err]')); await wait(100);
  ok(c.db.puts.length === 1 && c.db.toks.length === 0, '콘앱 요청이 실패하면 주소를 붙이지 않는다', [c.db.puts.length, c.db.toks.length]);
  c.dom.window.close();
  //  늦은 앞 요청의 답 — 첫 허락 창에 답하기 전에 거부되고, 다시 보낸 뒤에 앞 창의 «거부»가 온다
  c = await coneRun({ ans: 'later' }); await coneSend(c); await until(() => c.q('[data-usereq-sent]'), 600);
  const first = c.asked.answer;
  c.db.cells['db_req/cone/UIDCONE'].st = 'no'; await until(() => c.q('[data-usereq-again]'));
  c.q('[data-usereq-again]').click(); await until(() => c.q('[data-usereq-form]'));
  c.w.DbPass.myReq = () => new Promise(() => {});   // 15초 확인이 칸의 주소로 줄을 바로잡지 못하게 세운다
  await wait(100);
  c.w.Notification.permission = 'granted'; await coneSend(c); await until(() => c.note()?.on === 'on');
  first('denied'); await wait(100);
  ok(c.db.puts.length === 2 && c.note()?.on === 'on', '콘앱 — 늦게 온 앞 요청의 답이 새 요청의 줄을 덮지 않는다', [c.db.puts.length, c.note()]);
  c.dom.window.close();
  c = await coneRun({ cell: { app: 'cone', at: Date.now(), st: 'wait', memo: '', tok: TOK('old') } });
  await until(() => c.note());
  ok(!!c.note() && c.note().on === 'on', '콘앱을 다시 열어도 칸에 주소가 있으면 «알려 드립니다»', c.note());
  c.dom.window.close();
  c = await coneRun({}); c.w.DbPass.sendReq = () => Promise.reject(new Error('연막 — 보내기 예외')); await coneSend(c);
  await until(() => c.q('[data-usereq-err]'));
  ok(!!c.q('[data-usereq-err]') && !c.q('[data-usereq-send]').textContent.includes(T.sending) && c.db.toks.length === 0, '콘앱 보내기 예외 — 까닭을 보이고 단추가 풀린다 · 주소를 붙이지 않는다');
  c.dom.window.close();

  console.log('[4] 연결');
  const dp = rd('src/dbPass.js');
  ok(!/from ['"](firebase|react|\.\/utils)/.test(dp) && !/from ['"](firebase|react|\.\/utils)/.test(rd('src/useReq.js')), 'dbPass.js 가 끌어들이는 것에 firebase·React·utils 가 없다');
  const fresh = esb.buildSync({ entryPoints: [path.join(root, 'src/dbPass.entry.js')], bundle: true, format: 'iife', minify: true, target: 'es2017', write: false, logLevel: 'error' }).outputFiles[0].text;
  ok(rd('public/db-pass.js').replace(/^\/\/[^\n]*\n/, '').trim() === fresh.trim() && fresh.length <= 20 * 1024, `public/db-pass.js 는 지금 소스를 묶은 것 · 20KB 안(${fresh.length}B)`);
  ok(/node tools\/smoke_reqpush57003\.cjs/.test(rd('build.sh')) && /node tools\/smoke_admit_gate\.cjs/.test(rd('build.sh')), 'build.sh 가 이 연막과 창구 연막을 돌린다');
  ok(!warns.some((x) => x.includes('fcmTok_')), '콘솔에 주소를 찍지 않는다');

  console.warn = realWarn;
  console.log(`\n${bad ? '✗' : '✓'} 5.70-03 출입 결과 알림 연막검사 — 통과 ${n - bad}${bad ? ` · 실패 ${bad}` : ''}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { process.stdout.write('✗ 실행 실패 ' + (e && e.stack || e) + '\n'); process.exit(1); });
