// 관리앱 «검수사 구글 계정으로 들어가기» 실제 손(5.57) — firebase/auth 의 팝업·redirect·결과 받기를 googleOwnerCore.js 판정 한 벌에 넣어 준다. 관리앱·잠근 판 요청서 화면이 처음 쓸 때 불러온다(앱 첫 화면 번들에 싣지 않는다).
import { GoogleAuthProvider, signOut, linkWithPopup, signInWithPopup, signInWithRedirect, signInWithCredential, getRedirectResult, browserPopupRedirectResolver } from 'firebase/auth';
import { tallyAuth } from './tallyAuth.js';   // dbPassSdk.js 를 끌어들이지 않는다(관리앱 화면 연막 스텁과 맞게)
import { dbPassReAdmitNow, dbPassState } from './dbPass.js';
import { dbReqCall } from './guardApi.js';   // B2 — 나갈 때 창구 unowner(구글 토큰이 살아 있을 때)
import { makeGoogleOwner, isStandalone, hasGoogle, isAndroid, chromeIntentUrl, ownerChromeUrl } from './googleOwnerCore.js';

const R = browserPopupRedirectResolver;   // initializeAuth 에는 싣지 않았다(익명 로그인만) — 쓰는 곳에서 넘긴다
const store = (() => { try { return window.localStorage; } catch (e) { return { getItem: () => null, setItem: () => { throw new Error('저장소 없음'); }, removeItem: () => {} }; } })();

export const googleOwner = makeGoogleOwner({
  getAuth: async () => { const a = tallyAuth(); if (typeof a.authStateReady === 'function') await a.authStateReady(); return a; },
  provider: () => { const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return p; },
  standalone: () => isStandalone(window),
  //  5.57-02 — 홈 화면 앱: 안드로이드는 intent 로 크롬을 바로 연다(사용자 누름 안에서 · 팝업 아님) · 그 밖은 새 창
  openChrome: () => {
    if (isAndroid(window)) { window.location.href = chromeIntentUrl(); return 'android'; }
    window.open(ownerChromeUrl(), '_blank', 'noopener');
    return 'other';
  },
  storage: store,
  linkWithPopup: (u, p) => linkWithPopup(u, p, R),
  signInWithPopup: (a, p) => signInWithPopup(a, p, R),
  signInWithRedirect: (a, p) => signInWithRedirect(a, p, R),
  signInWithCredential: (a, c) => signInWithCredential(a, c),
  getRedirectResult: (a) => getRedirectResult(a, R),
  credentialFromError: (e) => GoogleAuthProvider.credentialFromError(e),
  reAdmit: () => dbPassReAdmitNow(),
  unowner: (uid) => dbReqCall('approve', { act: 'unowner', uid }),
  signOut: (a) => signOut(a),   // 출입증을 다시 청한다 — 창구가 구글 토큰의 email 을 보고 소유자로 묶으면 how 'owner'
});

/** 지금 이 기기 — 구글 계정으로 들어와 있나 · 출입증이 소유자인가(화면 첫 모습) */
export async function googleNow() {
  try {
    const a = tallyAuth();
    if (typeof a.authStateReady === 'function') await a.authStateReady();
    const u = a.currentUser;
    const st = dbPassState();
    return { google: hasGoogle(u), email: hasGoogle(u) ? String(u.email || '') : '', owner: st.state === 'ok' && st.how === 'owner' };
  } catch (e) { return { google: false, email: '', owner: false, why: String((e && e.message) || e) }; }
}
