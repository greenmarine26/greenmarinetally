// 콘앱·폰 솜이 DB 출입증 번들 입구 — build.sh 가 public/db-pass.js(window.DbPass)로 묶는다. 판정·글은 dbPass.js 한 벌, 소유자 재료는 guardApi.js 한 벌(5.56 · 검수사 2026-12-15 «네»).
//   SDK 없이 REST 로 익명 로그인 → 창구 /admit → 이 페이지의 DB REST 요청에 토큰. 1단계는 실패해도 페이지를 막지 않는다(콘앱 문지기는 창구 답이 «허락·막힘»일 때만 그 답을 쓴다).
import { startDbPass, restAnonSource, installDbFetchAuth, keepDbTokenFresh, dbPassUid, dbPassState, onDbPass, DB_GATE_ENFORCE, setDbTokenSource, sendDbReq, readMyDbReq, putDbReqTok, sendConeAsk } from './dbPass.js';
import { guardAuthBits } from './guardApi.js';
import { activityDayKey } from './activityLog.js';
import { FB_CONFIG } from './fbConfig.js';
import { tmoSignal } from './fetchTimeout.js';

let src = null, opts = null, fresh = null, seeded = null;
// 5.57-03 주인 기기(tallyAccessSkip=1)는 같은 주소의 검수앱 로그인(Firebase SDK · IndexedDB)을 이어 받는다 — 콘앱이 따로 만든 익명 uid 는
//   주인 묶음이 아니어서 잠근 뒤 401 이 났다(검수사 2026-12-16 09:06 폰 화면 «Firebase 응답 오류 (401)»). 검수앱에 로그인한 uid 의 열쇠를 출입증 열쇠 자리에 넣는다.
//   못 읽으면(검수앱 로그인 없음·다른 저장소) 종전 그대로 — 그때는 콘앱 문지기가 막힌 화면(요청서)을 보인다.
function sdkUser() {
  return new Promise((done) => {
    try {
      if (!window.indexedDB) return done(null);
      const rq = window.indexedDB.open('firebaseLocalStorageDb');
      rq.onerror = () => done(null);
      rq.onupgradeneeded = () => { try { rq.transaction.abort(); } catch (e) { /* 없던 저장소 — 만들지 않는다 */ } done(null); };
      rq.onsuccess = () => {
        const db = rq.result;
        try {
          const g = db.transaction('firebaseLocalStorage', 'readonly').objectStore('firebaseLocalStorage').get(`firebase:authUser:${FB_CONFIG.apiKey}:[DEFAULT]`);
          g.onsuccess = () => { const v = g.result && g.result.value; db.close(); done(v && v.uid && v.stsTokenManager && v.stsTokenManager.refreshToken ? { uid: v.uid, refresh: v.stsTokenManager.refreshToken } : null); };
          g.onerror = () => { db.close(); done(null); };
        } catch (e) { db.close(); done(null); }
      };
    } catch (e) { done(null); }
  });
}
function seedOwner() {
  if (seeded) return seeded;
  let skip = false;
  try { skip = window.localStorage.getItem('tallyAccessSkip') === '1'; } catch (e) { skip = false; }
  if (!skip) return (seeded = Promise.resolve(false));
  seeded = Promise.race([sdkUser(), new Promise((r) => setTimeout(() => r(null), 3000))]).then((u) => {
    if (!u) { console.warn('[출입증] 주인 기기인데 검수앱 로그인을 못 찾았습니다 — 콘앱 자체 열쇠로 갑니다'); return false; }
    try {
      const cur = JSON.parse(window.localStorage.getItem('gmDbPassAnon') || 'null') || {};
      if (cur.uid !== u.uid) window.localStorage.setItem('gmDbPassAnon', JSON.stringify({ refresh: u.refresh, uid: u.uid }));
    } catch (e) { console.warn('[출입증] 검수앱 로그인 열쇠를 옮기지 못함', e); return false; }
    return true;
  });
  return seeded;
}
function logRow(row) {
  return fetch(`${FB_CONFIG.databaseURL}/access_log/${activityDayKey(row.at)}.json`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(row), signal: tmoSignal(10000) })
    .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); });
}
window.DbPass = {
  /** o: { app:'cone'|'somi', dev, v } — 같은 약속을 돌려준다(두 번 불러도 한 번만 묻는다) */
  start(o) {
    return seedOwner().then(() => this._start(o));   // 5.57-03 주인 기기는 검수앱 로그인 열쇠를 먼저 넣고
  },
  _start(o) {
    installDbFetchAuth(window);
    if (!src) src = restAnonSource({ storage: window.localStorage });
    if (!fresh) fresh = keepDbTokenFresh(src);
    setDbTokenSource(src);   // P2
    const bits = guardAuthBits();
    opts = { app: o.app, dev: o.dev, v: o.v || '', tokens: bits.tokens, getToken: src, storage: window.localStorage, log: logRow };
    return startDbPass(opts);
  },
  /** 막힌 화면에서 [다시 확인]·대기 중 다시 보기 — 저장된 허락 없이 창구에 다시 묻는다 */
  recheck() { return opts ? startDbPass(opts, true) : Promise.resolve(null); },
  /** ConeOne 3.13: DB 가 401 일 때 토큰을 강제로 새로 받는다(폰 시계가 어긋나면 낡은 줄 모른다) — 판정·창구는 안 건드린다 */
  refresh() { return src ? src(true) : Promise.resolve(''); },
  /** ConeOne 3.13: 지금 쓸 토큰(없으면 새로 받는다 · 못 받으면 거절) — 콘앱이 토큰 없이 DB 에 보내지 않게 */
  token() { return src ? src(false) : Promise.resolve(''); },
  uid: dbPassUid, state: dbPassState, on: onDbPass, enforce: DB_GATE_ENFORCE,
  sendReq: (o) => sendDbReq(o), myReq: (app) => readMyDbReq(app), putTok: (app, tok) => putDbReqTok(app, tok),   // 02c — 잠근 뒤 막힌 화면의 사용 요청서(uid 칸)
  ask: (body, prev) => sendConeAsk(body, { getToken: (force) => src(force), prev }),   // 콘앱 사용 시간 부탁(창구 op ask)
};
