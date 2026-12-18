// 실시간 구독 한 벌(onValue 감싸기) — 잠긴 규칙에서 구독이 거절(permission_denied)로 취소되면 DB 출입증을 다시 받고, 받으면 같은 구독을 다시 건다(5.56 · 2단계 준비 P1 · 1단계에서는 거절이 없어 종전과 같다).
//   firebase.js · shipPolicies.js · WorkReportModal.jsx 가 SDK onValue 대신 이것을 부른다. 풀기는 돌려준 함수로 한다(off(r,'value',cb)는 거절 뒤 다시 건 구독을 못 푼다).
//   5.58-05 — 거절된 구독이 «허락됨» 신호만 기다리다 영영 멈추던 구멍을 막는다(검수사 2026-12-18 18:36 폰 «항차 불러오는 중» 멈춤 · 폰을 껐다 켜니 됨).
//     출입증을 다시 받은 직후(20초 안) 같은 구독이 또 거절되면 다시 받기가 막혀 «허락됨» 이 다시 오지 않았다.
//     이제 거절된 구독은 ① 허락됨 신호가 오면 ② 아니어도 시간이 차면(5·10·20·40·60초, 그 뒤 60초마다) ③ 화면이 다시 보이거나 망이 돌아오거나
//     «데이터 새로고침»(retryDeniedSubs)을 누르면 다시 건다. 다시 걸어도 거절이면 다음 차례를 기다린다(시간으로는 1분에 한 번까지 · 화면·망 복귀와 새로고침은 그 자리에서).
import { onValue as _sdkOnValue } from 'firebase/database';
import { isDeniedErr, afterDbPassOk } from './dbPass.js';

export const DENIED_RETRY_MS = [5000, 10000, 20000, 40000, 60000];   // 거절된 구독을 다시 거는 간격 — 마지막 값으로 계속
const DENIED_FRESH_MS = 10 * 60 * 1000;   // 마지막 거절에서 10분이 지나 다시 거절되면 간격을 처음(5초)부터
const _denied = new Set();   // 지금 거절되어 기다리는 구독의 «지금 다시 걸기» 손

/** 거절되어 기다리는 구독을 지금 모두 다시 건다 — 돌려줌 = 다시 건 수 */
export function retryDeniedSubs() {
  const fns = [..._denied];
  for (const fn of fns) { try { fn(); } catch (e) { console.warn('[DB 구독] 다시 걸기 실패', e && (e.code || e.message)); } }
  return fns.length;
}
/** 거절되어 기다리는 구독 수(연막·화면 표시용) */
export function deniedSubCount() { return _denied.size; }

let _wake = false;
function hookWake() {
  if (_wake) return;
  _wake = true;
  try {
    if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') retryDeniedSubs(); });
    if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('online', () => retryDeniedSubs());
  } catch (e) { console.warn('[DB 구독] 화면·망 복귀 귀를 못 붙임 — 시간으로만 다시 겁니다', e); }
}

export function onValue(q, cb, a3, a4) {
  const errCb = typeof a3 === 'function' ? a3 : null;
  const opts = typeof a3 === 'function' ? a4 : a3;
  let un = null, stop = false, wait = null, timer = 0, tries = 0, lastDenyAt = 0;
  const clearWait = () => {
    if (wait) { wait(); wait = null; }
    if (timer) { clearTimeout(timer); timer = 0; }
    _denied.delete(again);
  };
  function again() {   // 기다림을 거두고 지금 다시 건다
    clearWait();
    if (!stop) go();
  }
  const onErr = (e) => {
    if (!stop && isDeniedErr(e)) {
      clearWait();
      hookWake();
      const now = Date.now();
      if (now - lastDenyAt > DENIED_FRESH_MS) tries = 0;
      lastDenyAt = now;
      _denied.add(again);
      wait = afterDbPassOk(() => { wait = null; again(); });   // 출입증을 받으면 다시 건다(빈 화면으로 남지 않게)
      const ms = DENIED_RETRY_MS[Math.min(tries, DENIED_RETRY_MS.length - 1)];
      tries++;
      timer = setTimeout(() => { timer = 0; again(); }, ms);   // 5.58-05 — 허락됨 신호가 안 와도 시간이 차면 다시 건다
    }
    if (errCb) errCb(e); else console.warn('[DB 구독] 취소됨', e && (e.code || e.message));
  };
  function go() { un = opts !== undefined ? _sdkOnValue(q, cb, onErr, opts) : _sdkOnValue(q, cb, onErr); }
  go();
  return () => { stop = true; clearWait(); if (typeof un === 'function') un(); };
}
