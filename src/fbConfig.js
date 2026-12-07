// Firebase 프로젝트 설정과 웹 푸시 공개 키 한 벌 — 검수앱(firebase.js·push.js)과 콘앱 알림 부품(cone-push.js, build.sh 가 묶음)이 같이 쓴다(5.44)
//   공개 값이다(번들에 실려도 된다 — 쓰기 권한은 RTDB 규칙이 정한다). 두 군데에 다시 적지 않으려고 이 파일 하나로 꺼냈다.
export const FB_CONFIG = {
  apiKey: "AIzaSyBE4lC78w6jl8uVELrj1Jjsl7AVkvVVQBY",
  authDomain: "greenmarinetally.firebaseapp.com",
  databaseURL: "https://greenmarinetally-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "greenmarinetally",
  storageBucket: "greenmarinetally.firebasestorage.app",
  messagingSenderId: "981192728666",
  appId: "1:981192728666:web:c74f0e1a26c1f91039b863"
};
// Firebase 콘솔 → 프로젝트 설정 → 클라우드 메시징 → 웹 푸시 인증서 (공개 키)
export const FB_VAPID = 'BIzvoa06xL90HYzpTaQ7huRVpxXra-Soxh6ja4xh5qL8BTUFHLycE9G42sXO90v6mM_2xpM8MEid6CmgPG_nKVA';
