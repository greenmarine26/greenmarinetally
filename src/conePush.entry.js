// 콘앱 사용 요청 결과 알림 부품(cone-push.js 로 묶임) — 콘앱 서비스워커(cone-sw.js) 등록으로 이 폰의 FCM 토큰을 받는다(ConeOne 3.09 · TallyOne 5.44)
//   막힌 폰이 [사용 요청하기]를 누르고 알림을 허락했을 때만 cone.html 문지기가 이 파일을 받는다 — 콘앱 본체·첫 화면은 이 파일을 부르지 않는다.
//   검수앱 sw.js 와 섞이지 않게 cone.html 범위의 등록만 쓴다. Firebase 설정·공개 키는 fbConfig.js 한 벌. 토큰은 서버에 따로 적지 않는다(요청 칸에만 실린다).
import { initializeApp, getApps } from 'firebase/app';
import { getMessaging, getToken, isSupported } from 'firebase/messaging';
import { FB_CONFIG, FB_VAPID } from './fbConfig.js';

const APP_NAME = 'cone-usereq';
function coneApp() {
  const had = getApps().find((a) => a.name === APP_NAME);
  return had || initializeApp(FB_CONFIG, APP_NAME);
}
async function coneReg() {
  const scope = location.pathname;   // cone.html (cone.html 이 cone-sw.js 를 이 범위로 등록한다)
  let reg = await navigator.serviceWorker.getRegistration(scope);
  if (!reg || !/cone-sw\.js/.test(String((reg.active || reg.installing || reg.waiting || {}).scriptURL || ''))) reg = await navigator.serviceWorker.register('cone-sw.js', { scope });
  for (let i = 0; i < 40 && !reg.active; i++) await new Promise((r) => setTimeout(r, 250));   // 활성화를 많아야 10초 기다린다
  if (!reg.active) throw new Error('콘앱 서비스워커가 아직 준비되지 않았습니다');
  return reg;
}
/** 토큰 — 이 브라우저가 못 하면 'unsupported' */
async function token() {
  if (!('serviceWorker' in navigator) || !('Notification' in window)) return 'unsupported';
  if (!(await isSupported())) return 'unsupported';
  const reg = await coneReg();
  return getToken(getMessaging(coneApp()), { vapidKey: FB_VAPID, serviceWorkerRegistration: reg });
}
window.ConePush = { token };
