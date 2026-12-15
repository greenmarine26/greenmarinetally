// 콘앱·폰 솜이 DB 출입증 번들 입구 — build.sh 가 public/db-pass.js(window.DbPass)로 묶는다. 판정·글은 dbPass.js 한 벌, 소유자 재료는 guardApi.js 한 벌(5.56 · 검수사 2026-12-15 «네»).
//   SDK 없이 REST 로 익명 로그인 → 창구 /admit → 이 페이지의 DB REST 요청에 토큰. 1단계는 실패해도 페이지를 막지 않는다(콘앱 문지기는 창구 답이 «허락·막힘»일 때만 그 답을 쓴다).
import { startDbPass, restAnonSource, installDbFetchAuth, keepDbTokenFresh, dbPassUid, dbPassState, onDbPass, DB_GATE_ENFORCE, setDbTokenSource, sendDbReq, readMyDbReq } from './dbPass.js';
import { guardAuthBits } from './guardApi.js';
import { activityDayKey } from './activityLog.js';
import { FB_CONFIG } from './fbConfig.js';
import { tmoSignal } from './fetchTimeout.js';

let src = null, opts = null, fresh = null;
function logRow(row) {
  return fetch(`${FB_CONFIG.databaseURL}/access_log/${activityDayKey(row.at)}.json`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(row), signal: tmoSignal(10000) })
    .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); });
}
window.DbPass = {
  /** o: { app:'cone'|'somi', dev, v } — 같은 약속을 돌려준다(두 번 불러도 한 번만 묻는다) */
  start(o) {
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
  uid: dbPassUid, state: dbPassState, on: onDbPass, enforce: DB_GATE_ENFORCE,
  sendReq: (o) => sendDbReq(o), myReq: (app) => readMyDbReq(app),   // 02c — 잠근 뒤 막힌 화면의 사용 요청서(uid 칸)
};
