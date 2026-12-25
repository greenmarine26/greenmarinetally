// 카톡이 나가는 두 번 누름(설계 3-3) — 첫 누름은 장전만, 둘째 누름에 보낸다. 셈은 tapStep 하나이고 훅은 시계와 풀림만 맡는다.
import { useCallback, useEffect, useRef, useState } from 'react';
import { CONFIRM_TAP_LOCK_MS, confirmTapLocked } from '../utils.js';

export const TAP_KEEP_MS = 5000;
export const sigOf = ({ kind, equip, mode, voyageKey, restN }) => [kind, equip, mode, voyageKey, restN].join('|');

//  next = 버린 누름까지 적은 장전(800ms 시계). armed = null | {sig, at, last}. at = 첫 누름(5초를 재는 자리) · last = 마지막 누름(800ms 를 재는 자리). 돌려주는 act — 'ignore'(버림) · 'arm'(첫 누름) · 'run'(보냄)
export function tapStep(armed, { now, sig, busy = false, confirmedAt = 0, sending = false }) {
  if (sending) return { act: 'ignore', armed };
  if (armed) {
    //  5.76(02g 7): 연달아 두드린 손가락은 둘째 누름이 아니다 — 마지막 누름 뒤 800ms 가 비어야 한다. 버린 누름도 다시 센다.
    if (now - armed.at <= TAP_KEEP_MS && now - (armed.last ?? armed.at) < CONFIRM_TAP_LOCK_MS) return { act: 'ignore', armed, next: { ...armed, last: now } };
    if (now - armed.at <= TAP_KEEP_MS && armed.sig === sig) return { act: 'run', armed: null };
  }
  if (confirmTapLocked(busy, confirmedAt, now)) return { act: 'ignore', armed };
  return { act: 'arm', armed: { sig, at: now } };
}

//  press(sig, run, {busy, confirmedAt}) — run 은 누른 그 자리에서 바로 부른다(공유창은 사람이 누른 뒤 잠깐만 열린다).
//    resetKey 가 바뀌면(장면·판·남은 수) 장전을 푼다. 호기가 바뀌거나 앱이 가려져도 푼다(보내는 중은 빼고 — 카톡 창이 앱을 가린다).
export function useTwoTap(resetKey) {
  const [armed, setArmed] = useState(null);
  const ref = useRef(null);
  const sending = useRef(false);
  const [busySend, setBusySend] = useState(false);   // 5.76(02g 6): 보내는 동안 단추에 «보내는 중»
  const timer = useRef(null);
  const put = useCallback((a) => {
    ref.current = a;
    setArmed(a);
    clearTimeout(timer.current);
    if (a) timer.current = setTimeout(() => { ref.current = null; setArmed(null); }, TAP_KEEP_MS);
  }, []);
  const disarm = useCallback(() => { if (!sending.current) put(null); }, [put]);
  useEffect(() => {
    const onHide = () => { if (document.visibilityState === 'hidden') disarm(); };
    window.addEventListener('equipChanged', disarm);
    window.addEventListener('pagehide', disarm);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('equipChanged', disarm);
      window.removeEventListener('pagehide', disarm);
      document.removeEventListener('visibilitychange', onHide);
      clearTimeout(timer.current);
    };
  }, [disarm]);
  useEffect(() => { disarm(); }, [resetKey, disarm]);
  const press = (sig, run, opt = {}) => {
    const s = tapStep(ref.current, { now: Date.now(), sig, sending: sending.current, ...opt });
    if (s.act === 'ignore') { ref.current = s.next || s.armed; return null; }   // 시계(5초 풀림)는 그대로 둔다
    put(s.armed);
    if (s.act !== 'run') return null;
    sending.current = true;
    setBusySend(true);
    return Promise.resolve(run()).finally(() => { sending.current = false; setBusySend(false); });
  };
  return { armed: !!armed, sending: busySend, press, disarm };
}
