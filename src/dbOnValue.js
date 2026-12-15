// 실시간 구독 한 벌(onValue 감싸기) — 잠긴 규칙에서 구독이 거절(permission_denied)로 취소되면 DB 출입증을 다시 받고, 받으면 같은 구독을 다시 건다(5.56 · 2단계 준비 P1 · 1단계에서는 거절이 없어 종전과 같다).
//   firebase.js · shipPolicies.js · WorkReportModal.jsx 가 SDK onValue 대신 이것을 부른다. 값 손(cb)은 그대로 넘기므로 off(r,'value',cb) 해제도 종전처럼 먹는다.
import { onValue as _sdkOnValue } from 'firebase/database';
import { isDeniedErr, afterDbPassOk } from './dbPass.js';

export function onValue(q, cb, a3, a4) {
  const errCb = typeof a3 === 'function' ? a3 : null;
  const opts = typeof a3 === 'function' ? a4 : a3;
  let un = null, stop = false, wait = null;
  const onErr = (e) => {
    if (!stop && isDeniedErr(e)) {
      if (wait) wait();
      wait = afterDbPassOk(() => { wait = null; if (!stop) go(); });   // 출입증을 받으면 다시 건다(빈 화면으로 남지 않게)
    }
    if (errCb) errCb(e); else console.warn('[DB 구독] 취소됨', e && (e.code || e.message));
  };
  function go() { un = opts !== undefined ? _sdkOnValue(q, cb, onErr, opts) : _sdkOnValue(q, cb, onErr); }
  go();
  return () => { stop = true; if (wait) wait(); if (typeof un === 'function') un(); };
}
