// 영상 자리(_index.entry.html 의 조종대)를 앱에서 부르는 곳 — 조종대가 없거나 고장이면 아무 일도 하지 않고 앱은 그대로 간다.
//  at — 마침 화면이 하늘을 그리는 시각(로그아웃한 때). 영상의 때도 같은 시각으로 정한다.
export function playOutro(onDone, at) {
  try { return (window.__portShow && window.__portShow.play('outro', { onDone, at })) || null; }
  catch (e) { console.warn('[27.01.006] 마침 영상을 못 띄움', e && e.message); return null; }
}
export function portShowReady() {
  try { if (window.__portShow) window.__portShow.ready(); }
  catch (e) { console.warn('[27.01.006] 자료 다 옴을 영상에 못 알림', e && e.message); }
}
