// 5.59 새 화면 스위치 — «설정 → 화면 → 새 화면». 기기마다 따로(localStorage), 기본은 꺼짐(옛 화면 그대로).
export const NEW_HOME_KEY = 't1_newHome';
export const NEW_HOME_EVENT = 't1-newhome';

export function isNewHomeOn() {
  try { return localStorage.getItem(NEW_HOME_KEY) === '1'; } catch (e) { return false; }
}

export function setNewHomeOn(on) {
  try { if (on) localStorage.setItem(NEW_HOME_KEY, '1'); else localStorage.removeItem(NEW_HOME_KEY); }
  catch (e) { console.warn('[5.59 새 화면] 저장 실패', e); }
  try { window.dispatchEvent(new Event(NEW_HOME_EVENT)); } catch (e) { /* 창 없음 */ }
  return isNewHomeOn();
}
