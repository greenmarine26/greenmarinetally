// 5.44 사용 요청 결과 알림 연막검사용 메모리 DB — 시험장 memfb.js 에 가짜 FCM(window.__fcm)과 «일부러 읽기 실패»(window.__u544FailRead 정규식)·읽은 자리 기록(window.__u544Reads)을 얹는다. 실 Firebase·실 FCM 으로 나가는 통로는 없다
import * as M from '../src/sandbox/memfb.js';
export * from '../src/sandbox/memfb.js';
const W = typeof window !== 'undefined' ? window : globalThis;
const reads = (W.__u544Reads = W.__u544Reads || []);
export const get = (r) => {
  const p = String(r && r.path);
  reads.push(p);
  if (W.__u544FailRead && W.__u544FailRead.test(p)) return Promise.reject(new Error('연막 — 읽기 실패(일부러 낸 오류)'));
  return M.get(r);
};
export const onValue = (r, ...a) => { reads.push('sub:' + String(r && r.path)); return M.onValue(r, ...a); };
//  가짜 FCM — window.__fcm = { tok, supported, fail } · 부른 기록 window.__fcmCalls
export async function isSupported() { return !!W.__fcm && W.__fcm.supported !== false; }
export function getMessaging() { return { fake: true }; }
export async function getToken(_m, opt) {
  (W.__fcmCalls = W.__fcmCalls || []).push({ vapid: !!(opt && opt.vapidKey), reg: !!(opt && opt.serviceWorkerRegistration) });
  if (!W.__fcm || W.__fcm.fail) throw new Error('연막 — 토큰 받기 실패(일부러 낸 오류)');
  return W.__fcm.tok;
}
//  02b — 쓰기 일부러 실패(window.__u544FailWrite 정규식 · set·update) — «칸 저장 실패 때 기록 줄을 닫는가»를 재려고
//   W.__u544BeforeFail(path) 를 주면 실패를 내기 직전에 한 번 부른다(«그 사이 다른 쪽이 처리함»을 흉내)
const failW = (r) => { const hit = W.__u544FailWrite && W.__u544FailWrite.test(String(r && r.path)); if (hit && typeof W.__u544BeforeFail === 'function') { const f = W.__u544BeforeFail; W.__u544BeforeFail = null; f(String(r.path)); } return hit; };
export const set = (r, v) => (failW(r) ? Promise.reject(new Error('연막 — 저장 실패(일부러 낸 오류)')) : (_setWTF(r, v) || M.set(r, v)));
export const update = (r, v) => (failW(r) ? Promise.reject(new Error('연막 — 저장 실패(일부러 낸 오류)')) : (wtf(r) ? M.update(r, v).then(() => { throw new Error('연막 — 답 시간 초과(쓰기는 들어감)'); }) : M.update(r, v)));
//  02c — 실 SDK 와 같은 트랜잭션 꼴. 캐시가 없으면 처음에 null 로 부르고(포기 undefined 면 서버를 안 본다), 돌려준 값이 서버 값과 다르면 서버 값으로 다시 부른다.
//   시험장 memfb 의 runTransaction 은 처음부터 서버 값으로 부르므로 «null 이면 바로 포기» 같은 실수를 못 잡는다 — 그래서 여기서 실 꼴을 흉내 낸다.
//   W.__u544TxCalls 에 부른 값(첫 null 포함)을 남긴다.
export async function runTransaction(r, fn) {
  const calls = (W.__u544TxCalls = W.__u544TxCalls || []);
  const p = String(r && r.path);
  calls.push({ path: p, cur: null });
  const first = fn(null);
  if (first === undefined) return { committed: false, snapshot: { exists: () => false, val: () => null } };
  if (typeof W.__u544BeforeTx === 'function') { const f = W.__u544BeforeTx; W.__u544BeforeTx = null; f(p); }   // 읽고 고치기 사이에 다른 쪽이 처리함을 흉내
  const real = M.sbx.getAt(p);
  if (real === undefined || real === null) {   // 서버에도 없다 — null 로 부른 값을 그대로 쓴다
    if (first !== null) await M.set(r, first);
    return { committed: true, snapshot: { exists: () => first != null, val: () => first } };
  }
  calls.push({ path: p, cur: JSON.parse(JSON.stringify(real)) });
  return M.runTransaction(r, fn);
}
//  02c-3 — 쓰기는 들어갔는데 답만 실패(시간 초과)한 것을 흉내(window.__u544WriteThenFail 정규식 · set·update) — 다시 적어도 줄이 둘이 되지 않는가
const wtf = (r) => W.__u544WriteThenFail && W.__u544WriteThenFail.test(String(r && r.path));
export const _setWTF = (r, v) => (wtf(r) ? M.set(r, v).then(() => { throw new Error('연막 — 답 시간 초과(쓰기는 들어감)'); }) : null);
