// 5.57-01 연막 재현용 묶음 입구 — 실제 firebase/auth(브라우저판)로 «홈 화면 앱 구글 입구» 갈래마다 어느 호출이 auth/argument-error 를 내는지 본다(네트워크는 연막이 가짜 fetch 로 막는다 · 실 Firebase 에 닿지 않음)
import { initializeApp } from 'firebase/app';
import { initializeAuth, inMemoryPersistence, signInAnonymously, GoogleAuthProvider, linkWithRedirect, signInWithRedirect, getRedirectResult, signInWithCredential, browserPopupRedirectResolver } from 'firebase/auth';
export function make(name) {
  const app = initializeApp({ apiKey: 'AIzaFAKEKEY000', authDomain: 'greenmarinetally.firebaseapp.com', projectId: 'greenmarinetally' }, name);
  return initializeAuth(app, { persistence: [inMemoryPersistence] });   // 검수앱 tallyAuth.js 와 같이 resolver 를 싣지 않는다
}
export { signInAnonymously, GoogleAuthProvider, linkWithRedirect, signInWithRedirect, getRedirectResult, signInWithCredential, browserPopupRedirectResolver };
