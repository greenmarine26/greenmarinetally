// 폰 알림 스스로 되살리기 연막검사 — 죽은 등록을 수집기가 지우면 앱이 열릴 때·다시 볼 때 새 번호로 다시 등록하는가 · 보조기능 칸이 실제 상태를 말하는가
//   검수사 2026-12-24 20:09 «폰도 이미 알림으로 켜져 있습니다. 다만 앱이 작동을 안하는것이니 제가 만질게 아니고 클로드가 고쳐야 될 지점입니다.»
//   진짜 Firebase 메시징 SDK(@firebase/messaging)를 그대로 묶고 바깥(번호 발급 서버·푸시 구독·IndexedDB·RTDB)만 이 파일의 흉내로 바꾼다 — «7일까지 넣어 둔 번호를 그대로 준다» 는 SDK 규격을 짐작하지 않고 돌려서 본다.
//   실 서버로 나가는 요청은 없다(모르는 주소를 부르면 실패로 센다).   node tools/smoke_pushrevive.cjs [저장소 루트]
const path = require('path');
const fs = require('fs');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const esbuild = require(path.join(ROOT, 'node_modules/esbuild'));
const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
let n = 0, bad = 0, done = false;
process.on('exit', (c) => { if (!done && !c) { console.error('✗ 연막검사가 끝까지 돌지 못했다(답이 없는 자리에서 멈춤)'); process.exitCode = 1; } });
const ok = (c, name, d) => { n += 1; if (c) console.log(`  ✓ ${name}`); else { bad += 1; console.log(`  ✗ ${name}${d === undefined ? '' : ' — ' + JSON.stringify(d).slice(0, 600)}`); } };
const sec = async (name, f) => { console.log(name); try { await f(); } catch (e) { ok(false, '이 묶음이 중간에 멈췄다', String((e && e.stack) || e).split('\n').slice(0, 2).join(' ')); } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, ms = 3000) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return true; await wait(10); } return !!f(); };

const IDB = `
const DBS = (window.__idb = window.__idb || {});
export async function openDB(name, ver, { upgrade } = {}) {
  const d = DBS[name] || (DBS[name] = { v: 0, stores: {} });
  const st = (s) => ({ get: async (k) => d.stores[s][k], put: async (v, k) => { d.stores[s][k] = v; return k; }, add: async (v, k) => { d.stores[s][k] = v; return k; }, delete: async (k) => { delete d.stores[s][k]; } });
  const db = { createObjectStore(s) { d.stores[s] = d.stores[s] || {}; return {}; }, close() {}, transaction(s) { return { objectStore: () => st(Array.isArray(s) ? s[0] : s), done: Promise.resolve() }; } };
  if (d.v < ver) { if (upgrade) upgrade(db, d.v); d.v = ver; }
  return db;
}
export async function deleteDB(name) { delete DBS[name]; }`;
const DBHOOK = `
export * from './src/sandbox/memfb.js';
import * as M from './src/sandbox/memfb.js';
const f = (op, r, go) => { window.__ops.push(op + ' ' + r.path); const x = window.__fault ? window.__fault(op, r.path) : undefined; return x === undefined ? go() : x; };
export const get = (r) => f('get', r, () => M.get(r));
export const set = (r, v) => f('set', r, () => M.set(r, v));
export const remove = (r) => f('remove', r, () => M.remove(r));`;
const ENTRY = `
import React from 'react'; import { createRoot } from 'react-dom/client'; import { act } from 'react';
import * as P from './src/push.js'; import * as R from './src/pushRefresh.js';
import * as D from './src/dbPass.js';
import { getMessaging, getToken, deleteToken } from 'firebase/messaging'; import { app } from './src/firebase.js'; import { FB_VAPID } from './src/fbConfig.js';
import { setActivityUser } from './src/activityLog.js'; import AuxPage from './src/pages/AuxPage.jsx';
import { formatActivityLine } from './src/components/OwnerActivity.jsx'; import { activityBoard } from './src/ownerBoard.js';
import { sbx } from './src/sandbox/memfb.js';
window.__T = { P, R, D, setActivityUser, formatActivityLine, activityBoard, sbx,
  rawToken: async () => getToken(getMessaging(app), { vapidKey: FB_VAPID, serviceWorkerRegistration: await navigator.serviceWorker.ready }),
  rawDelete: async () => { try { await getToken(getMessaging(app), { vapidKey: FB_VAPID, serviceWorkerRegistration: await navigator.serviceWorker.ready }); } catch (e) { /* 등록 손만 세운다 */ } return deleteToken(getMessaging(app)); },
  mount(name) { const el = document.createElement('div'); document.body.appendChild(el); const r = createRoot(el); r.render(React.createElement(AuxPage, { inspector: name, voyages: {} })); return { el, off: () => { r.unmount(); el.remove(); } }; } };`;

(async () => {
  const res = await esbuild.build({
    stdin: { contents: ENTRY, resolveDir: ROOT, loader: 'jsx' }, bundle: true, write: false, platform: 'browser', format: 'iife', jsx: 'automatic', logLevel: 'error',
    loader: { '.js': 'jsx', '.png': 'dataurl', '.webp': 'dataurl', '.svg': 'text', '.css': 'empty' }, define: { 'import.meta.env.BASE_URL': '"./"', 'process.env.NODE_ENV': '"production"' },
    alias: { 'pdfjs-dist/build/pdf': path.join(ROOT, 'tools/stub_pdfjs.js'), 'firebase/storage': path.join(ROOT, 'src/sandbox/memfb.js') },
    plugins: [{ name: 'hook', setup(b) {
      b.onResolve({ filter: /^firebase\/database$/ }, () => ({ path: 'dbhook', namespace: 'pr' }));
      b.onResolve({ filter: /^idb$/ }, () => ({ path: 'idb', namespace: 'pr' }));
      b.onLoad({ filter: /.*/, namespace: 'pr' }, (a) => ({ contents: a.path === 'idb' ? IDB : DBHOOK, loader: 'js', resolveDir: ROOT }));
    } }],
  });
  const code = res.outputFiles[0].text;

  // ── 흉내 한 벌 — 폰 한 대(구독·허락·저장소)와 발급 서버 ───────────────────────
  const NAME = '김성일';
  function device({ perm = 'granted', ua = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36', locks = true } = {}) {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/#/aux' });
    const w = dom.window; const X = { w, regs: {}, seq: 0, calls: [], asked: 0, answer: 'granted', strange: [], warns: [], net: null };
    w.__ops = [];
    w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder; w.Headers = Headers; w.fetch = async (u, o = {}) => {
      const url = String(u), m = o.method || 'GET';
      const J = (j, s = 200) => ({ ok: s < 400, status: s, json: async () => j, text: async () => JSON.stringify(j) });
      if (/firebaseinstallations\.googleapis\.com/.test(url)) return J({ name: 'x', fid: 'cAAAAAAAAAAAAAAAAAAAAA', refreshToken: 'r', authToken: { token: 'a', expiresIn: '604800s' } });
      if (/fcmregistrations\.googleapis\.com/.test(url)) {
        X.calls.push(m);
        if (m === 'PATCH' && X.patch) return X.patch();
        if (X.net) return X.net(m, url);
        const tok = decodeURIComponent(url.split('/registrations/')[1] || '');
        if (m === 'POST') { const b = JSON.parse(o.body); const t = `fid:APA91b_${String(++X.seq).padStart(24, 'x')}`; X.regs[t] = { ep: b.web.endpoint, live: true }; return J({ token: t }); }
        const r = X.regs[tok];
        if (!r || !r.live) return J({ error: { code: 404, message: 'Requested entity was not found.', status: 'NOT_FOUND' } }, 404);
        if (m === 'DELETE') { r.live = false; return J({}); }
        return J({ token: tok });
      }
      X.strange.push(m + ' ' + url.slice(0, 120)); throw new TypeError('Failed to fetch');
    };
    w.console.warn = (...a) => X.warns.push(a.map((x) => String((x && x.message) || x)).join(' ')); w.console.error = w.console.warn; w.console.info = () => {};
    Object.defineProperty(w.navigator, 'userAgent', { value: ua, configurable: true });
    const subs = { cur: null, n: 0 }; X.subs = subs;
    class PushSubscription { constructor() { subs.n += 1; this.endpoint = `https://fcm.googleapis.com/fcm/send/ep${subs.n}`; this.k = subs.n; this.live = true; } getKey(k) { return new w.Uint8Array([this.k, k.length, 7]).buffer; } async unsubscribe() { this.live = false; if (subs.cur === this) subs.cur = null; return true; } }
    class ServiceWorkerRegistration { constructor() { this.active = { scriptURL: 'http://localhost/sw.js' }; this.scope = 'http://localhost/'; this.pushManager = { getSubscription: async () => subs.cur, subscribe: async () => { if (X.subFail) throw new Error('push service error'); subs.cur = new PushSubscription(); return subs.cur; } }; } showNotification() {} }
    w.PushManager = class {}; w.PushSubscription = PushSubscription; w.ServiceWorkerRegistration = ServiceWorkerRegistration;
    const reg = new ServiceWorkerRegistration();
    Object.defineProperty(w.navigator, 'serviceWorker', { configurable: true, value: { ready: Promise.resolve(reg), addEventListener() {}, getRegistration: async () => reg, register: async () => { throw new Error('404'); } } });
    w.Notification = { permission: perm, requestPermission: async () => { X.asked += 1; w.Notification.permission = X.answer; return X.answer; } };
    w.indexedDB = { open() { const r = { result: { close() {} } }; setTimeout(() => r.onsuccess && r.onsuccess(), 0); return r; }, deleteDatabase() {}, databases: async () => [] };
    if (locks) {   // 브라우저 자물쇠 — 창 여럿이 나눠 쓴다
      let held = null; const q = [];
      const next = () => { if (held || !q.length) return; const j = q.shift(); held = j; Promise.resolve().then(() => j.fn({ name: 'gm_push' })).then(j.ok, j.no).finally(() => { held = null; next(); }); };
      Object.defineProperty(w.navigator, 'locks', { configurable: true, value: { request(_n, o, f) { const fn = f || o; if (o && o.ifAvailable && (held || q.length)) return Promise.resolve(fn(null)); return new Promise((yes, no) => { q.push({ fn, ok: yes, no }); next(); }); } } });
    }
    X.open = (name) => { w.eval(code); const T = w.__T; if (name) T.setActivityUser(name); return T; };   // 앱을 새로 연다 — 화면 기억만 새것이고 폰 저장소·구독·서버는 그대로
    X.rows = (who = NAME) => { const v = w.__T.sbx.getAt(`push_tokens/${who}`) || {}; return Object.values(v).map((r) => r.token); };
    X.logs = () => Object.values(w.__T.sbx.getAt('activity_log') || {}).flatMap((o) => Object.values(o));
    X.alive = (t) => !!(X.regs[t] && X.regs[t].live && subs.cur && subs.cur.endpoint === X.regs[t].ep);
    X.pcSend = (who = NAME) => {   // 수집기 — 보내 보고 죽은 등록을 지운다(고친 pushnotify)
      const v = w.__T.sbx.getAt(`push_tokens/${who}`) || {}; let sent = 0;
      for (const [k, r] of Object.entries(v)) { if (X.alive(r.token)) sent += 1; else w.__T.sbx.setAt(`push_tokens/${who}/${k}`, null); }
      return sent;
    };
    X.kill = () => { Object.values(X.regs).forEach((r) => { r.live = false; }); };   // 발급 서버가 등록을 없앴다(구독은 폰에 남아 있다)
    X.ls = () => w.localStorage.getItem('gm_push_token_v1');
    X.age = (days) => { const s = w.__idb['firebase-messaging-database'].stores['firebase-messaging-store']; for (const k of Object.keys(s)) s[k].createTime -= days * 86400e3; };
    return X;
  }
  const on = async (X, name = NAME) => { const T = X.open(name); const r = await T.P.enablePush(name); if (!r.ok) throw new Error('켜기 실패 ' + JSON.stringify(r)); return X.ls(); };
  const H = 3600e3;

  await sec('[1] 규격 — SDK 는 죽은 번호를 그대로 돌려준다 · 앱은 명단에서 지워진 것을 보고 새 번호를 받는다', async () => {
  {
    const X = device(); const t1 = await on(X);
    ok(X.rows().length === 1 && X.rows()[0] === t1 && X.pcSend() === 1, '켜면 서버 명단에 한 줄 · 보내면 닿는다', X.rows());
    X.kill(); X.calls = [];
    X.open(NAME);
    ok((await X.w.__T.rawToken()) === t1 && !X.calls.length, '(SDK 규격) 등록이 죽은 뒤에도 getToken 은 서버에 묻지 않고 같은 번호를 준다', X.calls);
    ok(X.pcSend() === 0 && X.rows().length === 0, '수집기가 보내 보고 죽은 등록을 지운다', X.rows());
    X.open(NAME);
    const r = await X.w.__T.P.refreshPushIfOn(NAME);
    ok(r.action === 'renewed' && X.ls() !== t1 && X.rows().length === 1 && X.rows()[0] === X.ls(), '앱을 열면 손대지 않아도 새 번호로 다시 등록', { r, rows: X.rows(), t1 });
    ok(X.pcSend() === 1 && X.asked === 0, '다시 닿는다 · 허락 창은 안 뜬다', X.asked);
    ok(!X.logs().length, '되살렸으면 까닭 줄은 없다', X.logs());
    const t2 = X.ls(); X.calls = []; X.w.__ops.length = 0; X.open(NAME);
    const r2 = await X.w.__T.P.refreshPushIfOn(NAME);
    ok(r2.action === 'same' && X.ls() === t2 && !X.calls.includes('POST') && X.rows().length === 1 && X.alive(t2), '산 기기는 번호를 바꾸지 않는다(등록 시각만 새로)', { r2, calls: X.calls });
    ok(!X.strange.length, '모르는 곳으로 나간 요청 없음', X.strange);
  }
  });

  await sec('[2] 켠 적 없는 기기 — 서버도 기록도 건드리지 않는다', async () => {
  for (const perm of ['granted', 'default', 'denied']) {
    const X = device({ perm }); const T = X.open(NAME); X.w.__ops.length = 0;
    const r = await T.P.refreshPushIfOn(NAME); const r2 = await T.P.recheckPush(NAME, Date.now() + 100 * H);
    const st = await T.P.pushState(NAME);
    ok(r.action === 'skip' && r2.action === 'wait' && !X.w.__ops.length && !X.calls.length && !X.asked && st === (perm === 'denied' ? 'denied' : 'off'), `허락 ${perm} — 읽기·쓰기·발급 0 · 상태 ${st}`, { r, r2, ops: X.w.__ops });
  }
  });

  await sec('[3] 허락이 거둬졌다 — «켜짐» 이라 하지 않는다 · 한 번 눌러 산다 · 까닭 한 줄', async () => {
  {
    const X = device(); const t1 = await on(X);
    X.w.Notification.permission = 'default'; X.subs.cur = null;   // 크롬은 허락을 거두면 구독을 버린다
    const T = X.open(NAME); const r = await T.P.refreshPushIfOn(NAME);
    ok(r.action === 'skip' && r.lost && X.asked === 0, '열 때는 허락 창을 띄우지 않는다', r);
    await until(() => X.logs().length);
    const L = X.logs();
    ok(L.length === 1 && L[0].type === 'push' && L[0].who === NAME && L[0].why === '알림 허락이 풀렸어요' && L[0].dev === '폰', '활동 기록에 까닭 한 줄(누가·기기·까닭)', L);
    ok(await T.P.pushState(NAME) === 'lost', '상태는 «끊김»');
    X.open(NAME); await X.w.__T.P.refreshPushIfOn(NAME); await wait(40);
    ok(X.logs().length === 1, '같은 까닭은 하루 한 번', X.logs());
    const m = X.w.__T.mount(NAME); const btn = () => [...m.el.querySelectorAll('button')].find((b) => /폰 알림|처리 중/.test(b.textContent)); const card = () => btn() || { textContent: '' };
    await until(() => /끊김/.test(card().textContent));
    ok(/폰 알림 끊김/.test(card().textContent) && /누르면 다시 이어집니다/.test(card().textContent) && !/[A-Za-z]/.test(card().textContent), '보조기능 칸 «폰 알림 끊김 · 누르면 다시 이어집니다»', card().textContent);
    btn().click(); await until(() => /켜짐/.test(card().textContent));
    ok(/폰 알림 켜짐/.test(card().textContent) && X.asked === 1 && X.ls() !== t1 && X.alive(X.ls()) && X.rows().includes(X.ls()), '한 번 눌러 살아난다', { c: card().textContent, rows: X.rows() });
    m.off();
    X.w.Notification.permission = 'denied'; X.open(NAME);
    ok(await X.w.__T.P.pushState(NAME) === 'blocked' && X.w.__T.R.pushCard('blocked').title === '폰 알림 끊김', '막아 둔 것도 «켜짐» 이 아니다');
    X.w.Notification.permission = 'granted'; X.subs.cur = null;
    const r3 = await X.w.__T.P.recheckPush(NAME);
    ok(r3.action === 'renewed' && X.alive(X.ls()), '폰 설정에서 다시 허락하고 돌아오면 누르지 않아도 산다', r3);
  }
  });

  await sec('[4] 화면 칸이 실제를 말한다 — 끊김 · 되살린 뒤 저절로 켜짐 · 서버를 못 읽음 · 글에 영어 없음', async () => {
  {
    const X = device(); await on(X); X.kill(); X.pcSend(); const T = X.open(NAME);
    const m = T.mount(NAME); const btn = () => [...m.el.querySelectorAll('button')].find((b) => /폰 알림|처리 중/.test(b.textContent)); const card = () => btn() || { textContent: '' };
    await until(() => btn());
    ok(!/켜짐/.test(card().textContent), '확인하기 전에 «켜짐» 이라 하지 않는다', card().textContent);
    await until(() => /끊김/.test(card().textContent)); ok(/끊김/.test(card().textContent), '명단에서 지워졌으면 «끊김»', card().textContent);
    await T.P.refreshPushIfOn(NAME); await until(() => /켜짐/.test(card().textContent));
    ok(/켜짐/.test(card().textContent), '뒤에서 되살리면 칸도 «켜짐» 으로', card().textContent);
    X.subs.cur = null; ok(await T.P.pushState(NAME) === 'lost', '구독이 사라진 것도 «끊김»'); m.off();
    X.w.__fault = (op, p) => (op === 'get' && /^push_tokens/.test(p) ? Promise.reject(new Error('permission_denied')) : undefined);
    const Y = device(); await on(Y); Y.w.__fault = X.w.__fault;
    ok(await Y.w.__T.P.pushState(NAME) === 'unknown', '서버를 못 읽으면 «확인 못 함» — 켜짐이라고 우기지 않는다');
    const all = ['on', 'off', 'check', 'lost', 'unknown', 'blocked', 'denied', 'unsupported'].map((s) => T.R.pushCard(s)).map((c) => c.title + c.sub).join('');
    ok(!/[A-Za-z]/.test(all), '칸의 글에 영어가 없다', all);
    const oldTxt = [T.R.pushCard('off'), T.R.pushCard('denied'), T.R.pushCard('unsupported')].map((c) => c.title + '|' + c.sub).join(' / ');
    ok(oldTxt === '폰 알림 켜기|오답·긴급 알림을 폰으로 / 폰 알림 켜기|차단됨 — 사이트 설정에서 허용 / 폰 알림 켜기|이 브라우저는 지원 안 함', '켠 적 없는 기기의 글은 종전 그대로', oldTxt);
  }
  });

  await sec('[5] 실패 갈래 — 읽기 실패 · 저장 실패 · 시간 초과 · 되읽기 불일치 · 발급 실패', async () => {
  {
    const X = device(); const t1 = await on(X); X.kill(); X.pcSend(); let T = X.open(NAME); X.calls = [];
    X.w.__fault = (op, p) => (op === 'get' && /^push_tokens/.test(p) ? Promise.reject(new Error('permission_denied')) : undefined);
    let r = await T.P.refreshPushIfOn(NAME);
    ok(r.action === 'fail' && !X.rows().length && X.subs.cur && X.ls() === t1, '명단을 못 읽으면 죽은 번호를 다시 적지도, 구독을 끊지도 않는다', { r, rows: X.rows() });
    await until(() => X.logs().length); ok(X.logs().length === 1 && X.logs()[0].why === '서버 명단을 읽지 못했어요' && /permission_denied/.test(X.logs()[0].err), '까닭 한 줄이 남는다', X.logs());
    ok((await T.P.recheckPush(NAME, Date.now() + 10 * 60e3)).action === 'wait', '실패 뒤 10분 — 아직 다시 하지 않는다');
    X.w.__fault = (op, p) => (op === 'set' && /^push_tokens/.test(p) ? Promise.reject(new Error('PERMISSION_DENIED')) : undefined);
    r = await T.P.recheckPush(NAME, Date.now() + 31 * 60e3);
    ok(r.action === 'fail' && r.ko === '서버에 적지 못했어요' && X.ls() === t1, '저장 실패 — 이 기기 번호는 그대로 두어 다음에 다시 한다', r);
    const posts = X.calls.filter((c) => c === 'POST').length;
    T = X.open(NAME); T.R.PUSH_LIMIT.save = 60;
    X.w.__fault = (op, p) => (op === 'set' && /^push_tokens/.test(p) ? new Promise(() => {}) : undefined);
    r = await T.P.refreshPushIfOn(NAME);
    ok(r.action === 'fail' && /답이 없음/.test(r.why), '저장이 답이 없으면 시간 초과로 끝난다', r);
    X.w.__fault = null;
    r = await T.P.recheckPush(NAME, Date.now() + 31 * 60e3);
    ok(r.action === 'renewed' && X.alive(X.ls()) && X.rows().length === 1 && X.calls.filter((c) => c === 'POST').length === posts, '다음 확인이 막히지 않고, 받아 둔 새 번호로 이어진다(번호를 또 받지 않는다)', { r, calls: X.calls });
  }
  {
    const X = device(); const t1 = await on(X); X.kill(); X.pcSend(); const T = X.open(NAME);
    X.w.__fault = (op, p) => (op === 'set' && /^push_tokens/.test(p) ? Promise.resolve() : undefined);   // 받았다고 답하고 안 적힘
    const r = await T.P.refreshPushIfOn(NAME);
    ok(r.action === 'fail' && r.why === '되읽기 불일치' && X.ls() === t1, '되읽어 안 보이면 성공이라 하지 않는다', r);
  }
  {
    const X = device(); const t1 = await on(X); X.kill(); X.pcSend(); const T = X.open(NAME); X.subFail = true;
    const r = await T.P.refreshPushIfOn(NAME); await until(() => X.logs().length);
    ok(r.action === 'fail' && X.ls() === t1 && X.logs()[0].why === '새 알림 번호를 받지 못했어요', '새 번호를 못 받으면 까닭을 남기고 켜 둔 표시는 지킨다', { r, L: X.logs() });
    X.subFail = false; const r2 = await T.P.recheckPush(NAME, Date.now() + H);
    ok(r2.action === 'renewed' && X.alive(X.ls()), '다음 확인에서 살아난다', r2);
    X.w.__fault = (op, p) => (/^activity_log/.test(p) ? new Promise(() => {}) : undefined); X.kill(); X.pcSend(); X.subFail = true;
    await T.P.refreshPushIfOn(NAME); X.subFail = false;
    const r3 = await Promise.race([T.P.refreshPushIfOn(NAME), wait(1500).then(() => 'stuck')]);
    ok(r3 !== 'stuck' && r3.action === 'renewed', '까닭 보내기가 끝나지 않아도 다음 확인이 막히지 않는다', r3);
  }
  {
    const X = device(); const t1 = await on(X); const T = X.open(NAME); T.R.PUSH_LIMIT.read = 60;
    X.w.__fault = (op, p) => (op === 'get' && /^push_tokens/.test(p) ? new Promise(() => {}) : undefined);
    const r = await T.P.refreshPushIfOn(NAME); ok(r.action === 'fail' && X.alive(t1), '읽기가 답이 없어도 산 등록을 끊지 않는다', r);
  }
  });

  await sec('[5-2] 검수사 폰 그대로(2026-12-24 20:18 «켜기 끄기 반응이 없음 색만 바뀔뿐») — 허락은 내내 있음 · 번호는 죽었고 7일이 넘음', async () => {
  {
    const X = device(); const t1 = await on(X); X.kill(); X.age(8); X.open(NAME);
    let threw = ''; for (let i = 0; i < 2; i++) { X.open(NAME); try { await X.w.__T.rawToken(); threw += '받음 '; } catch (e) { threw += e.code + ' '; } }
    ok(threw === 'messaging/token-update-failed messaging/token-update-failed ' && X.subs.cur, '(SDK 규격) 7일 넘은 죽은 번호는 열 때마다 갱신이 던지고 저장분·구독이 그대로 남는다', threw);
    const T = X.open(NAME); let thr = ''; try { await T.rawDelete(); } catch (e) { thr = e.code; }
    ok(thr === 'messaging/token-unsubscribe-failed' && X.subs.cur, '(SDK 규격) 토큰 폐기도 던지고 저장분·구독이 남는다', thr);
    X.open(NAME); const r = await X.w.__T.P.refreshPushIfOn(NAME);
    ok(X.rows().length === 1 && X.rows()[0] !== t1 && X.alive(X.rows()[0]) && X.pcSend() === 1 && X.asked === 0, '① 앱을 열기만 하면 새 번호로 등록되고 알림이 닿는다', { r, rows: X.rows() });
  }
  for (const [days, nm] of [[0, '7일 안'], [8, '7일 넘음']]) {
    const X = device(); const t1 = await on(X); X.kill(); X.age(days); X.open(NAME);   // 열 때 되살리기가 돌기 전에 바로 누른 경우
    await X.w.__T.P.disablePush(NAME); const r = await X.w.__T.P.enablePush(NAME);
    ok(r.ok && X.ls() !== t1 && X.alive(X.ls()) && X.rows().length === 1 && X.rows()[0] === X.ls() && X.pcSend() === 1, `② 껐다 켜면 새 번호로 등록되고 닿는다(${nm})`, { r, ls: X.ls(), rows: X.rows() });
  }
  for (const how of ['구독이 안 됨', '발급이 안 됨']) {
    const X = device(); await on(X); X.kill(); X.age(8); const T = X.open(NAME);
    const m = T.mount(NAME); const btn = () => [...m.el.querySelectorAll('button')].find((b) => /폰 알림|처리 중/.test(b.textContent)); const txt = () => (btn() || {}).textContent || '';
    await until(() => /켜짐|끊김/.test(txt()));
    if (/켜짐/.test(txt())) { btn().click(); await until(() => /켜기/.test(txt())); }
    if (how === '구독이 안 됨') X.subFail = true; else X.net = async () => ({ json: async () => ({ error: { code: 503, message: 'The service is currently unavailable.' } }) });
    btn().click(); await until(() => /⚠/.test(txt()) || /켜짐/.test(txt()));
    ok(!/켜짐/.test(txt()) && /⚠/.test(txt()) && !X.ls(), `② 새 번호를 못 받으면(${how}) «켜짐» 이 아니고 안 됐다고 말한다`, txt());
    m.off();
  }
  });

  await sec('[6] 7일 지난 번호 — SDK 갱신이 거절되면 새 번호 · 신호 문제면 산 등록을 끊지 않는다', async () => {
  {
    const X = device(); const t1 = await on(X); X.kill(); X.age(8); const T = X.open(NAME);   // 수집기가 아직 안 지웠다
    const r = await T.P.refreshPushIfOn(NAME);
    ok(r.action === 'renewed' && X.ls() !== t1 && X.alive(X.ls()) && X.rows().length === 1 && X.rows()[0] === X.ls(), '없는 번호로 거절 → 새 번호 · 옛 줄 지움', { r, rows: X.rows() });
    const t2 = X.ls(); X.age(8); X.open(NAME); X.net = () => { throw new TypeError('Failed to fetch'); };
    const r2 = await X.w.__T.P.refreshPushIfOn(NAME);
    ok(r2.action === 'fail' && X.alive(t2) && X.rows()[0] === t2, '신호 문제 → 그대로 두고 다음에', r2);
    X.net = async () => ({ json: async () => ({ error: { code: 503, message: 'The service is currently unavailable.', status: 'UNAVAILABLE' } }) }); X.open(NAME);
    const r3 = await X.w.__T.P.refreshPushIfOn(NAME); ok(r3.action === 'fail' && X.alive(t2), '발급 서버 잠깐 오류 → 그대로 두고 다음에', r3);
  }
  });

  await sec('[7] 6시간에 한 번 · 겹쳐 돌지 않는다', async () => {
  {
    const X = device(); await on(X); const T = X.open(NAME); await T.P.refreshPushIfOn(NAME);
    const ops = () => X.w.__ops.filter((o) => /push_tokens/.test(o)).length; X.w.__ops.length = 0; const t0 = Date.now();
    X.calls = []; for (const h of [0.01, 1, 3, 5.9]) await T.P.recheckPush(NAME, t0 + h * H);
    ok(!X.w.__ops.some((o) => /^(set|remove)/.test(o)) && !X.calls.includes('PATCH') && ops() <= 4, '6시간 안에는 가벼운 읽기뿐 — 쓰기도 번호 갱신도 없다', X.w.__ops);
    X.kill(); X.pcSend(); X.calls = [];
    const rs = await Promise.all([1, 2, 3, 4, 5].map(() => T.P.recheckPush(NAME, t0 + 6.1 * H)));
    ok(rs.filter((r) => r.action === 'renewed').length >= 1 && X.calls.filter((c) => c === 'POST').length === 1 && X.rows().length === 1, '6시간 뒤 다섯 번 겹쳐 불러도 한 번만', { rs, calls: X.calls });
    X.w.__ops.length = 0; await T.P.recheckPush(NAME, Date.now() + H); ok(!X.w.__ops.some((o) => /^set/.test(o)), '되살린 뒤 다시 6시간을 센다', X.w.__ops);
    X.subs.cur = null; const r = await T.P.recheckPush(NAME, Date.now() + 60e3);
    ok(r.action === 'renewed' && X.alive(X.ls()), '폰에서 알림을 껐다 켜 구독이 사라졌으면 6시간을 기다리지 않는다', r);
  }
  for (const locks of [true, false]) {
    const X = device({ locks }); await on(X); X.kill(); X.pcSend(); X.calls = [];
    const A = X.open(NAME), B = X.open(NAME);   // 창 둘
    const rs = await Promise.all([A.P.refreshPushIfOn(NAME), B.P.refreshPushIfOn(NAME)]);
    if (locks) ok(rs.some((r) => r.action === 'renewed') && X.calls.filter((c) => c === 'POST').length === 1 && X.alive(X.ls()) && X.rows().length === 1, '창 둘이 같이 열려도 번호는 한 번만 새로 받는다', { rs, calls: X.calls });
    else { X.pcSend(); const C = X.open(NAME); await C.P.refreshPushIfOn(NAME); ok(X.alive(X.ls()) && X.rows().includes(X.ls()), '자물쇠가 없는 옛 브라우저 — 엇갈려도 다음에 열 때 산다', { rs, rows: X.rows() }); }
  }
  {
    const X = device(); await on(X); X.kill(); X.pcSend(); const T = X.open(NAME); X.calls = [];
    const [a, b] = await Promise.all([T.P.refreshPushIfOn(NAME), T.P.enablePush(NAME)]);
    ok(b.ok && X.alive(X.ls()) && X.rows().includes(X.ls()) && X.pcSend() === 1, '되살리는 중에 눌러도 줄을 서서 마지막 것이 산다', { a, b, rows: X.rows() });
  }
  });

  await sec('[8] 껐다 켜기 · 여러 이름 · 출입증 기다리기', async () => {
  {
    const X = device(); const t1 = await on(X); X.kill(); const T = X.open(NAME);   // 번호가 이미 죽어 SDK 의 토큰 폐기가 거절된다 — 종전엔 껐다 켜도 같은 죽은 번호였다
    await T.P.disablePush(NAME);
    ok(!X.ls() && !X.rows().length && !X.subs.cur, '끄면 서버 줄·구독·기기 표시가 다 없다', { ls: X.ls(), rows: X.rows() });
    ok(await T.P.pushState(NAME) === 'off', '상태는 «켜기»');
    const r = await T.P.enablePush(NAME); ok(r.ok && X.ls() !== t1 && X.alive(X.ls()), '죽은 번호로 껐다 켜도 새 번호로 산다', { r, now: X.ls(), t1 });
    X.subFail = true; X.subs.cur = null; const e = await T.P.enablePush(NAME);
    ok(!e.ok && /[가-힣]/.test(e.reason) && !/[A-Za-z]/.test(e.reason), '켜기가 안 되면 우리말로 말한다', e);
  }
  {
    const X = device(); const t1 = await on(X); let T = X.open('송제욱'); X.calls = [];
    const r = await T.P.refreshPushIfOn('송제욱');
    ok(r.action === 'same' && X.ls() === t1 && X.rows().length === 1 && X.rows('송제욱').length === 1 && !X.calls.includes('POST'), '다른 이름으로 처음 들어온 것을 끊김으로 읽지 않는다(번호 그대로)', r);
    X.kill(); X.pcSend(NAME); T = X.open(NAME);   // 김성일 것만 지워지고 송제욱 줄에는 같은 죽은 번호가 남았다
    const r2 = await T.P.refreshPushIfOn(NAME); ok(r2.action === 'renewed' && X.alive(X.rows()[0]), '한 이름 줄만 지워져도 끊김을 안다', r2);
    const Y = device(); await on(Y); Y.w.localStorage.removeItem('gm_push_who_v1'); Y.kill(); Y.pcSend(); Y.open(NAME);   // 앞 판에서 켜 둔 기기 — 이름 기억이 없다
    const r3 = await Y.w.__T.P.refreshPushIfOn(NAME); ok(r3.action === 'renewed' && Y.alive(Y.ls()), '앞 판에서 켜 둔 기기(이름 기억 없음)도 산다', r3);
  }
  {
    const X = device(); await on(X); const T = X.open(NAME); let go = null; const tokP = new Promise((r) => { go = r; });
    const p = T.D.startDbPass({ app: 'tally', dev: 'd', getToken: () => tokP, fetchImpl: async () => ({ ok: true, json: async () => ({ ok: true, admitted: true, uid: 'u' }) }) });
    X.w.__ops.length = 0; const q = T.P.refreshPushIfOn(NAME); await wait(80);
    const early = X.w.__ops.filter((o) => /push_tokens/.test(o)).length; go('x.eyJ1c2VyX2lkIjoidSJ9.x'); await p; const r = await q;
    ok(early === 0 && r.action === 'same', '출입증을 받는 중이면 기다렸다가 읽는다(거절을 끊김으로 읽지 않는다)', { early, r });
  }
  });

  await sec('[9] 배선 — App 이 열 때·다시 볼 때 부른다 · 기록 자리·규칙 · 관리앱 활동', async () => {
  {
    const app = fs.readFileSync(path.join(ROOT, 'src/App.jsx'), 'utf8');
    const m = /useEffect\(\(\) => \{\n(\s+if \(!inspector\) return undefined;\n[\s\S]*?refreshPushIfOn[\s\S]*?)\n\s+\}, \[inspector\]\);/.exec(app);
    ok(!!m, 'App.jsx 에 폰 알림 자리가 있다');
    if (m) {
      const calls = [], evs = {}; const doc = { visibilityState: 'visible', addEventListener: (k, f) => { evs[k] = f; }, removeEventListener: (k, f) => { if (evs[k] === f) delete evs[k]; } };
      const imp = async () => ({ refreshPushIfOn: async (x) => calls.push('open ' + x), recheckPush: async (x) => calls.push('see ' + x) });
      const win = { addEventListener: (k, f) => { evs[k] = f; }, removeEventListener: (k, f) => { if (evs[k] === f) delete evs[k]; } };
      const run = new Function('inspector', 'document', '__imp', 'console', 'window', m[1].replace(/import\('\.\/push\.js'\)/g, '__imp()'));
      const off = run(NAME, doc, imp, console, win); await wait(5); evs.visibilitychange(); await wait(5); doc.visibilityState = 'hidden'; evs.visibilitychange(); await wait(5);
      ok(calls.join() === `open ${NAME},see ${NAME}`, '열 때 한 번 · 다시 보일 때 한 번 · 가려질 때는 안 부른다', calls);
      doc.visibilityState = 'visible'; if (evs.online) evs.online(); await wait(5); ok(calls.length === 3 && calls[2] === `see ${NAME}`, '켜 둔 채 신호가 돌아와도 본다', calls);
      off(); ok(!evs.online && !evs.visibilitychange && run('', doc, imp, console, win) === undefined && !evs.visibilitychange, '로그아웃하면 귀를 뗀다 · 이름이 없으면 안 건다');
    }
    const rules = JSON.parse(fs.readFileSync(path.join(ROOT, 'database.rules.json'), 'utf8')).rules;
    ok(!rules.activity_log && !rules.push_tokens && /db_allow/.test(rules.$other['.write']), '활동 기록·명단은 허락된 기기가 쓰는 자리($other) — 규칙을 바꾸지 않았다');
    const X = device(); const T = X.open(NAME);
    const row = { who: '송제욱', at: Date.now(), type: 'push', why: '알림 허락이 풀렸어요', cut: true, dev: '폰', err: 'permission default', day: '261224' };
    ok(T.formatActivityLine(row, {}) === '폰 알림 끊김 — 알림 허락이 풀렸어요', '관리앱 활동 한 줄은 우리말(원래 오류 글은 안 보인다)', T.formatActivityLine(row, {}));
    ok(T.activityBoard('tally', [row], { days: ['261224'], skip: [], voyages: {} }).people.length === 0 && T.activityBoard('tally', [row], { days: ['261224'], skip: [], voyages: {} }).hourMax === 0, '사람 활동 수·시각에 세지 않는다');
  }
  });

  await sec('[10] 02c B1 — 켜 둔 앱을 다시 볼 때 내 번호 한 칸만 가볍게 본다', async () => {
    const X = device(); await on(X); const T = X.open(NAME); await T.P.refreshPushIfOn(NAME); const t0 = Date.now(), M = 60e3;
    X.w.__ops.length = 0; X.calls = [];
    for (const m of [1, 2, 4]) await T.P.recheckPush(NAME, t0 + m * M);
    ok(!X.w.__ops.length, '몇 분 안에 다시 본 것은 읽지 않는다', X.w.__ops);
    await Promise.all([1, 2, 3].map(() => T.P.recheckPush(NAME, t0 + 6 * M))); await T.P.recheckPush(NAME, t0 + 12 * M);
    ok(X.w.__ops.length === 2 && X.w.__ops.every((o) => o.startsWith(`get push_tokens/${NAME}/`)) && !X.calls.length, '산 기기 — 6분·12분에 내 칸 읽기 하나씩뿐(겹쳐도 하나)', { ops: X.w.__ops, calls: X.calls });
    X.kill(); X.pcSend();
    const r = await T.P.recheckPush(NAME, t0 + 18 * M);
    ok(r.action === 'renewed' && X.alive(X.ls()) && X.pcSend() === 1, '그사이 명단에서 지워졌으면 6시간을 기다리지 않고 바로 산다', r);
    const t2 = X.ls(); X.w.__fault = (op) => (op === 'get' ? Promise.reject(new Error('offline')) : undefined);
    const r2 = await T.P.recheckPush(NAME, Date.now() + 10 * M);
    ok(r2.action === 'wait' && X.alive(t2) && X.ls() === t2 && !X.logs().length, '가벼운 읽기가 안 되면 손대지 않는다', r2);
  });

  const HTML = async () => ({ ok: false, status: 502, json: async () => { throw new SyntaxError('Unexpected token < in JSON at position 0'); } });
  const ERR = (code, message) => async () => ({ ok: false, status: code, json: async () => ({ error: { code, message } }) });
  const VAGUE = [['network error', () => { throw new TypeError('network error'); }], ['The network connection was lost.', () => { throw new TypeError('The network connection was lost.'); }],
    ['502 HTML', HTML], ['빈 응답', async () => ({ ok: true, status: 200, json: async () => ({}) })], ['504', ERR(504, 'Deadline expired before operation could complete.')],
    ['401', ERR(401, 'Request had invalid authentication credentials. Expected OAuth 2 access token.')]];
  await sec('[11] 02c B2 — 7일 갱신이 애매하게 실패하면 산 등록을 끊지 않는다 · 그래도 영영 못 사는 길은 없다', async () => {
    for (const [nm, f] of VAGUE) {
      const X = device(); const t1 = await on(X); const sub = X.subs.cur; X.age(8); const T = X.open(NAME); X.patch = f;
      const r = await T.P.refreshPushIfOn(NAME); await until(() => X.logs().length);
      ok(r.action === 'fail' && X.alive(t1) && X.subs.cur === sub && X.pcSend() === 1 && X.logs().length === 1 && !X.logs()[0].cut, `${nm} — 등록 그대로 · 알림이 닿는다 · 까닭 한 줄(끊김 아님)`, { r, L: X.logs() });
    }
    for (const [nm, f] of VAGUE) {
      const X = device(); const t1 = await on(X); X.kill(); X.age(8); X.patch = f; let T, r;
      for (let day = 0; day < 5; day++) { X.age(1); T = X.open(NAME); r = await T.P.refreshPushIfOn(NAME); }   // 닷새 내내 애매한 실패 — 번호는 사실 죽어 있다
      const stuck = r.action === 'fail' && X.ls() === t1;
      X.pcSend();                                                       // 수집기가 보내 보고 명단에서 지운다
      const r2 = await T.P.recheckPush(NAME, Date.now() + 6 * 60e3);     // 앱은 켜 둔 채 다시 본다
      ok(stuck && r2.action === 'renewed' && X.alive(X.ls()) && X.pcSend() === 1, `${nm} 이 닷새 이어져도 명단에서 지워지면 산다`, { r, r2 });
    }
  });

  await sec('[12] 02c B3 — [켜기]를 눌러도 멀쩡한 등록은 끊지 않는다 · 실패 뒤 신호가 돌아오면 바로', async () => {
    const down = async () => ({ ok: false, status: 503, json: async () => ({ error: { code: 503, message: 'The service is currently unavailable.' } }) });
    const noRead = (op, p) => (op === 'get' && /^push_tokens/.test(p) ? Promise.reject(new Error('offline')) : undefined);
    {
      const X = device(); const t1 = await on(X); const T = X.open(NAME); X.w.__fault = noRead; X.net = down;
      const st = await T.P.pushState(NAME); const r = await T.P.enablePush(NAME);
      ok(st === 'unknown' && !r.ok && /[가-힣]/.test(r.reason) && !/[A-Za-z]/.test(r.reason) && X.alive(t1) && X.pcSend() === 1, '«확인 못 함» 에서 눌렀는데 서버를 여전히 못 읽음 — 등록은 그대로 산다', { st, r });
      X.w.__fault = null; const r2 = await T.P.enablePush(NAME);
      ok(r2.ok && X.ls() === t1 && X.alive(t1) && X.pcSend() === 1, '산 번호가 확인되면 발급 서버가 멎어 있어도 그대로 «켜짐»', r2);
    }
    {
      const X = device(); await on(X); const T = X.open(NAME); await T.P.refreshPushIfOn(NAME); X.kill(); X.pcSend(); X.subFail = true;
      const r = await T.P.enablePush(NAME); X.subFail = false;
      const r2 = await T.P.recheckPush(NAME, Date.now() + 1000);
      ok(!r.ok && r2.action === 'renewed' && X.alive(X.ls()), '켜기가 실패한 뒤 신호가 돌아오면 다시 볼 때 바로 산다', { r, r2 });
    }
    for (const how of ['되살리기', '껐다 켜기']) {
      const X = device(); await on(X); const T = X.open(NAME); X.kill(); X.pcSend();
      const noSave = (op, p) => (op === 'set' && /^push_tokens/.test(p) ? Promise.reject(new Error('offline')) : undefined);
      let r;
      if (how === '되살리기') { X.w.__fault = noSave; r = await T.P.refreshPushIfOn(NAME); r = { ok: r.action !== 'fail' }; } else { await T.P.disablePush(NAME); X.w.__fault = noSave; r = await T.P.enablePush(NAME); }
      const st = await T.P.pushState(NAME); X.w.__fault = null;
      const r2 = await T.P.recheckPush(NAME, Date.now() + 1000);
      ok(!r.ok && st !== 'on' && r2.action === 'renewed' && X.alive(X.ls()) && X.rows().length === 1 && X.pcSend() === 1, `${how} — 적기만 실패했으면 «켜짐» 이 아니고, 신호가 돌아오면 바로 산다`, { r, st, r2, rows: X.rows() });
    }
  });

  await sec('[13] 02c B4 — 한 기기를 여럿이 쓸 때 앞사람 알림을 끊지 않는다', async () => {
    const X = device(); const t1 = await on(X); X.w.localStorage.removeItem('gm_push_who_v1'); X.calls = [];   // 앞 판에서 켠 산 기기
    let T = X.open('송제욱'); const st = await T.P.pushState('송제욱'); const r = await T.P.refreshPushIfOn('송제욱');
    ok(r.action === 'same' && st !== 'lost' && X.ls() === t1 && X.alive(t1) && !X.calls.includes('POST') && X.pcSend(NAME) === 1 && X.pcSend('송제욱') === 1, '새 판 첫 로그인이 다른 이름이어도 산 번호를 끊지 않는다 — 두 사람 다 닿는다', { st, r, a: X.rows(), b: X.rows('송제욱') });
    X.kill(); X.pcSend(NAME); X.pcSend('송제욱'); T = X.open('송제욱');
    const r2 = await T.P.refreshPushIfOn('송제욱');
    ok(r2.action === 'renewed' && X.pcSend(NAME) === 1 && X.pcSend('송제욱') === 1, '되살리면 그 기기에 적어 둔 이름 모두에게 새 번호를 적는다', { r2, a: X.rows(), b: X.rows('송제욱') });
    X.kill(); X.pcSend(NAME); T = X.open('송제욱'); await T.P.refreshPushIfOn('송제욱');
    ok(X.rows().length === 1 && X.rows('송제욱').length === 1 && X.pcSend(NAME) === 1 && X.pcSend('송제욱') === 1, '한 사람 줄만 지워졌어도 모두 새 번호로 · 옛 줄은 남지 않는다', { a: X.rows(), b: X.rows('송제욱') });
    const Y = device(); await on(Y); Y.w.localStorage.removeItem('gm_push_who_v1'); Y.kill(); Y.pcSend(); T = Y.open(NAME);
    const r3 = await T.P.refreshPushIfOn(NAME); ok(r3.action === 'renewed' && Y.alive(Y.ls()), '이름 기억이 없어도 명단 어디에도 없으면(아무도 받지 못한다) 산다', r3);
    const V = device(); await on(V, '송제욱'); T = V.open(NAME); await T.P.refreshPushIfOn(NAME); V.w.localStorage.removeItem('gm_push_who_v1'); V.kill(); V.pcSend(NAME); T = V.open(NAME);   // 앞 판 · 내 줄만 지워졌고 남의 줄에 죽은 번호가 남았다
    await T.P.refreshPushIfOn(NAME); V.pcSend(NAME); const r5 = await T.P.recheckPush(NAME, Date.now() + 6 * 60e3);
    ok(r5.action === 'renewed' && V.pcSend(NAME) === 1 && V.pcSend('송제욱') === 1, '앞 판 기기의 남의 줄에 죽은 번호가 남아 있어도 다음 발송 뒤 산다(영영 막히지 않는다)', r5);
    const Z = device(); await on(Z); Z.w.localStorage.removeItem('gm_push_who_v1'); Z.w.__fault = (op, p) => (op === 'get' && p === 'push_tokens' ? Promise.reject(new Error('offline')) : undefined);
    const z1 = Z.ls(); T = Z.open('송제욱'); const r4 = await T.P.refreshPushIfOn('송제욱'); ok(r4.action === 'fail' && Z.alive(z1), '누구 것인지 못 읽었으면 끊지 않는다', r4);
  });

  await sec('[14] 02c B5 — 못 읽은 것과 끊긴 것을 다른 말로', async () => {
    const X = device(); await on(X); let T = X.open(NAME);
    X.w.__fault = (op, p) => (op === 'get' && /^push_tokens/.test(p) ? Promise.reject(new Error('offline')) : undefined);
    await T.P.refreshPushIfOn(NAME); await until(() => X.logs().length === 1);
    ok(T.formatActivityLine(X.logs()[0], {}) === '폰 알림 확인 못 함 — 서버 명단을 읽지 못했어요', '못 읽었을 뿐이면 «확인 못 함»', T.formatActivityLine(X.logs()[0], {}));
    X.w.__fault = null; X.kill(); X.pcSend(); X.subFail = true; T = X.open(NAME); await T.P.refreshPushIfOn(NAME); await until(() => X.logs().length === 2);
    ok(X.logs().length === 2 && T.formatActivityLine(X.logs()[1], {}) === '폰 알림 끊김 — 새 알림 번호를 받지 못했어요', '정말 끊겼으면 «끊김»', X.logs().map((l) => T.formatActivityLine(l, {})));
    for (let i = 0; i < 4; i++) { X.w.__fault = i % 2 ? null : (op, p) => (op === 'get' && /^push_tokens/.test(p) ? Promise.reject(new Error('offline')) : undefined); T = X.open(NAME); await T.P.refreshPushIfOn(NAME); await wait(20); }
    ok(X.logs().length === 2, '까닭이 번갈아 와도 까닭마다 하루 한 번', X.logs());
  });

  done = true;
  console.log(`\n${bad ? '✗' : '✔'} 폰 알림 되살리기 ${n - bad}/${n} 통과`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✗ 연막검사가 멈췄다', e); process.exit(1); });
