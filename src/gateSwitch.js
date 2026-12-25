// 관리앱 «출입» [지금 화면 | 새 출입 장] 고르기 — 기기마다 따로 기억한다(localStorage). 기본은 지금 화면. 새 장에서 일이 있었음을 헤더 👑 숫자에 알리는 이름도 여기 둔다
import { useEffect, useState } from 'react';

export const GATE_NEW_KEY = 't1_gateNew';
export const GATE_NEW_EVENT = 't1-gatenew';
export const GATE_CHANGED_EVENT = 't1-gate-changed';   // 새 장에서 열기·거부·막기가 됐다 — 👑 숫자를 바로 다시 묻는다

export function isGateNewOn() {
  try { return localStorage.getItem(GATE_NEW_KEY) === '1'; } catch (e) { return false; }
}

export function setGateNewOn(on) {
  try { if (on) localStorage.setItem(GATE_NEW_KEY, '1'); else localStorage.removeItem(GATE_NEW_KEY); }
  catch (e) { console.warn('[출입 새 장] 고른 것을 저장하지 못했습니다', e); }
  try { window.dispatchEvent(new CustomEvent(GATE_NEW_EVENT, { detail: !!on })); } catch (e) { console.warn('[출입 새 장] 알림 실패', e); }
}

/** 지금 고른 것 — 저장에 실패해도 이번 화면에서는 고른 대로(event detail) */
export function useGateNew() {
  const [on, setOn] = useState(isGateNewOn);
  useEffect(() => {
    const sync = (e) => setOn(e && typeof e.detail === 'boolean' ? e.detail : isGateNewOn());
    window.addEventListener(GATE_NEW_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener(GATE_NEW_EVENT, sync); window.removeEventListener('storage', sync); };
  }, []);
  return on;
}
