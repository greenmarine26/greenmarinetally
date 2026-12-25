// X-RAY 봉인 화면 고르기 — «설정 → 화면 → X-RAY 봉인». 기기마다 따로(localStorage), 기본은 꺼짐(지금 화면). 부르는 곳은 모두 이 파일 하나를 거친다.
export const NEW_XRAY_KEY = 't1_newXray';
export const NEW_XRAY_EVENT = 't1-newxray';

export function isNewXrayOn() {
  try { return localStorage.getItem(NEW_XRAY_KEY) === '1'; } catch (e) { return false; }
}

export function setNewXrayOn(on) {
  try { if (on) localStorage.setItem(NEW_XRAY_KEY, '1'); else localStorage.removeItem(NEW_XRAY_KEY); }
  catch (e) { console.warn('[X-RAY 새 화면] 저장 실패', e); }
  try { window.dispatchEvent(new Event(NEW_XRAY_EVENT)); } catch (e) { /* 창 없음 */ }
  return isNewXrayOn();
}
