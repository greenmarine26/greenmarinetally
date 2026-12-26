// 화면 고르기 한 벌(5.73) — 화면 이름마다 «지금 화면 / 새 화면»을 이 기기에 저장·판정·알림. 뒤에 나오는 화면은 SCREENS 에 한 줄 더하면 붙는다. 로그인 전에도 읽힌다.
//   검수사 2026-12-25 «화면 선택에 4개를 다 넣고 선택하게 하면?» — 기본은 모두 지금 화면.
export const SCREENS = [
  { name: 'home', key: 't1_newHome', label: '항차 홈' },          // 5.59 의 칸 이름 그대로 — 이미 켠 폰은 켜진 채다
  { name: 'find', key: 't1_scr_find', label: '돌아오기와 찾기' },
  { name: 'xray', key: 't1_newXray', label: 'X-RAY 봉인' },       // 5.72 의 칸 이름 그대로 — 이미 켠 폰은 켜진 채다
  { name: 'work', key: 't1_scr_work', label: '검수원 작업' },   // 5.76
  { name: 'board', key: 't1_scr_board', label: '수석 상황판(컴)' },
  { name: 'done', key: 't1_scr_done', label: '끝난 배' },   // 수석 화면의 «진행·마감» 자리
];
export const SCREEN_EVENT = 't1-screen';
const HOME_EVENT = 't1-newhome';   // 5.59 홈 화면이 듣는 알림
const XRAY_EVENT = 't1-newxray';   // 5.72 X-RAY 봉인 화면이 듣는 알림

const defOf = (name) => SCREENS.find((s) => s.name === name) || null;

export function isScreenOn(name) {
  const d = defOf(name);
  if (!d) return false;
  try { return localStorage.getItem(d.key) === '1'; } catch (e) { return false; }
}

/** 켜면 '1', 끄면 칸을 지운다. 돌려주는 값은 저장 뒤 실제 상태다. */
export function setScreenOn(name, on) {
  const d = defOf(name);
  if (!d) return false;
  try { if (on) localStorage.setItem(d.key, '1'); else localStorage.removeItem(d.key); }
  catch (e) { console.warn('[화면 고르기] 저장 실패', name, e); }
  try {
    window.dispatchEvent(new Event(SCREEN_EVENT));
    if (name === 'home') window.dispatchEvent(new Event(HOME_EVENT));
    if (name === 'xray') window.dispatchEvent(new Event(XRAY_EVENT));
  } catch (e) { /* 창 없음 */ }
  return isScreenOn(name);
}

/** React 의 useSyncExternalStore 에 넣는 구독. */
export function subscribeScreens(cb) {
  window.addEventListener(SCREEN_EVENT, cb);
  window.addEventListener('storage', cb);
  return () => { window.removeEventListener(SCREEN_EVENT, cb); window.removeEventListener('storage', cb); };
}
