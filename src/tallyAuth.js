// 검수앱 Firebase 로그인 손 한 벌(5.57) — 익명 로그인(출입증 dbPassSdk.js)과 관리앱 «검수사 구글 계정» 입구(googleOwner.js)가 같은 auth 를 쓴다. firebase.js 에서는 app 하나만 받는다(연막 스텁과 맞게).
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence } from 'firebase/auth';
import { app } from './firebase.js';
import { hasGoogle } from './googleOwnerCore.js';
import { installKeyGuard, keepLeft } from './authKeep.js';   // 5.58-01 — 계정 확인 잠깐 오류에 사용자를 지우지 않게(로그인 손을 만들기 전에 건다)

let _auth = null;
/** 검수앱의 auth — 팝업·리다이렉트 손은 싣지 않는다(익명 로그인만 · 구글 입구는 쓸 때 resolver 를 넘긴다) */
export function tallyAuth() {
  if (!_auth) installKeyGuard();
  if (!_auth) _auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
  return _auth;
}

/** 5.57 — 주인 일에 실을 «검수사 구글 계정» ID 토큰. 이 기기가 구글 계정으로 들어와 있지 않으면 '' (창구가 «구글 로그인이 필요합니다»로 거절) */
export async function ownerGoogleIdToken() {
  const a = tallyAuth();
  if (typeof a.authStateReady === 'function') await a.authStateReady();
  const u = a.currentUser;
  return hasGoogle(u) && !keepLeft(u.uid) ? u.getIdToken() : '';   // 5.58-01 나간 계정을 다른 탭이 되돌려 놓았으면 쓰지 않는다
}
