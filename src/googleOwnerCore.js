// 관리앱 «검수사 구글 계정으로 들어가기» 판정 한 벌(5.57) — firebase 를 끌어들이지 않는 순수 손. 실제 로그인 손(팝업·redirect)은 googleOwner.js 가 넣어 준다(연막은 가짜 손으로).
//   검수사 2026-12-15 17:03 «관리앱을 독립시켜서 저혼자만 사용할려고 했던건데» — 주인 일은 창구가 구글 ID 토큰(email)을 확인했을 때만. 여기서는 이 기기의 익명 uid 에 구글 계정을 이어 붙이고(link),
//   그 구글 계정이 이미 다른 기기 uid 에 이어져 있으면 그 계정으로 로그인한 뒤, 출입증을 다시 청해 창구 답(how === 'owner')으로 주인인지 본다.
//   홈 화면 앱(PWA)은 팝업이 막히거나 다른 창으로 빠지므로 redirect. 브라우저는 팝업 먼저, 막히면 redirect. 실패는 까닭 글로 화면에 보인다(조용히 넘기지 않는다).

export const GOOGLE_FLAG = 'gm_google_redirect_v1';   // redirect 로 떠날 때 남기는 표식 — 돌아와서 이 표식이 있을 때만 결과를 묻는다(그때만 구글 손을 불러온다)

const WHY = {
  'auth/popup-closed-by-user': '구글 창을 닫았습니다. 다시 눌러 주십시오.',
  'auth/cancelled-popup-request': '구글 창이 이미 열려 있습니다. 그 창에서 계정을 골라 주십시오.',
  'auth/user-cancelled': '구글 로그인을 취소했습니다.',
  'auth/network-request-failed': '인터넷 연결이 끊겨 구글에 닿지 못했습니다.',
  'auth/unauthorized-domain': '이 앱 주소(도메인)가 Firebase 승인 도메인에 없습니다. 관리자가 콘솔에서 넣어야 합니다.',
  'auth/operation-not-allowed': 'Firebase 에서 구글 로그인이 꺼져 있습니다. 콘솔에서 켜야 합니다.',
  'auth/web-storage-unsupported': '이 브라우저가 로그인 저장소를 막고 있습니다(비공개 모드 등). 보통 창에서 열어 주십시오.',
  'auth/too-many-requests': '시도가 너무 많아 구글이 잠시 막았습니다. 조금 뒤 다시 해 주십시오.',
  'auth/user-disabled': '이 구글 계정은 Firebase 에서 사용 중지되어 있습니다.',
  'auth/internal-error': '구글 로그인 중 내부 오류가 났습니다. 다시 해 주십시오.',
  'redirect-no-result': '구글 로그인 결과를 받지 못했습니다 — 홈 화면 앱에서 브라우저가 다른 사이트 저장을 막으면 생깁니다.',
  //  5.57-01 — 5.57 은 홈 화면 앱에서 linkWithRedirect 를 불렀고, Firebase 가 그 안에서 resolver 없이 redirect 사용자를 저장하려다(_setRedirectUser) 이 오류를 냈다(initializeAuth 에 resolver 를 싣지 않았기 때문)
  'auth/argument-error': '구글 로그인 준비 중 오류가 났습니다(argument-error).',
};
/** 실패 코드 → 화면 글(모르는 코드는 코드 그대로 붙인다) */
export function googleWhy(code, msg) {
  const c = String(code || '');
  return WHY[c] || `구글 로그인에 실패했습니다 (${c || String(msg || '알 수 없음').slice(0, 80)}).`;
}
/** 5.57-01 — 홈 화면 앱에서 실패하면 덧붙이는 안내(폰 크롬 탭과 홈 화면 앱은 같은 저장소라 크롬에서 들어가면 앱도 들어와 있다) */
export const CHROME_HINT = '폰 크롬에서 앱 주소(greenmarine26.github.io/greenmarinetally)를 열어 관리앱 «검수사 구글 계정으로 들어가기»로 들어간 뒤, 홈 화면 앱을 닫았다 다시 여십시오.';
/** 홈 화면 앱으로 열렸나 — display-mode standalone(안드로이드·데스크톱) · navigator.standalone(iOS) */
export function isStandalone(win) {
  const w = win || (typeof window !== 'undefined' ? window : null);
  if (!w) return false;
  try { if (w.matchMedia && w.matchMedia('(display-mode: standalone)').matches) return true; } catch (e) { /* 판정 못 하면 아래 */ }
  return !!(w.navigator && w.navigator.standalone === true);
}
//  5.57-02 — 홈 화면 앱에서는 구글 로그인을 하지 않고 곧바로 폰 크롬에서 앱 주소를 연다(검수사 2026-12-16 05:50 실기기 «결과를 받지 못했습니다» · 05:54 «바로 할수 있는걸로하세요»).
//    크롬 탭과 홈 화면 앱은 같은 저장소를 쓴다 — 크롬에서 구글로 들어가면 홈 화면 앱을 다시 열 때 구글 사용자로 열린다. 표식 ?owner=google 로 크롬 탭임을 안다.
export const OWNER_APP_HOSTPATH = 'greenmarine26.github.io/greenmarinetally/';
export const OWNER_MARK = 'owner=google';
export function ownerChromeUrl() { return `https://${OWNER_APP_HOSTPATH}?${OWNER_MARK}`; }
/** 안드로이드 — 크롬으로 바로 여는 intent 주소(크롬이 없으면 fallback 주소를 기본 브라우저로) */
export function chromeIntentUrl() { return `intent://${OWNER_APP_HOSTPATH}?${OWNER_MARK}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(ownerChromeUrl())};end`; }
export function isAndroid(win) { const w = win || (typeof window !== 'undefined' ? window : null); return /Android/i.test(String((w && w.navigator && w.navigator.userAgent) || '')); }
export function hasOwnerMark(win) { const w = win || (typeof window !== 'undefined' ? window : null); try { return new URLSearchParams(String((w && w.location && w.location.search) || '')).get('owner') === 'google'; } catch (e) { return false; } }
/** 단추 글 — 홈 화면 앱이면 «크롬에서 구글 계정으로 들어가기» */
export function googleButtonLabel(standalone) { return standalone ? '크롬에서 구글 계정으로 들어가기' : '검수사 구글 계정으로 들어가기'; }
/** 표식을 달고 열린 크롬 탭(홈 화면 앱 아님)에서만 보이는 한 줄 */
export function markNotice(win) { return hasOwnerMark(win) && !isStandalone(win) ? '여기서 눌러 들어간 뒤 홈 화면 앱을 닫았다 다시 여세요.' : ''; }
const CHROME_NOTE = {
  android: '폰 크롬에서 앱을 열었습니다. 크롬 화면 맨 위 «검수사 구글 계정으로 들어가기»를 눌러 들어간 뒤, 이 홈 화면 앱을 닫았다 다시 여십시오.',
  other: '새 창에서 앱 주소를 열었습니다. 그 창(사파리·크롬)에서 «검수사 구글 계정으로 들어가기»를 눌러 들어간 뒤, 홈 화면 앱을 닫았다 다시 여십시오. 새 창이 안 열리면 브라우저에 greenmarine26.github.io/greenmarinetally 를 직접 쳐서 여십시오.',
};

export const hasGoogle = (u) => !!(u && !u.isAnonymous && (u.providerData || []).some((p) => p && p.providerId === 'google.com'));

/**
 * d: { getAuth, provider(), standalone(), openChrome() → 'android'|'other', storage, unowner(uid), signOut(auth), linkWithPopup, signInWithPopup, signInWithRedirect, signInWithCredential, getRedirectResult, credentialFromError, reAdmit() → 출입증 상태 }
 * 돌려줌 { signIn, resume, state, on }
 */
export function makeGoogleOwner(d) {
  let st = { busy: false, ok: false, email: '', why: '', note: '' };
  const subs = new Set();
  const set = (p) => { st = { ...st, ...p }; for (const f of [...subs]) { try { f(st); } catch (e) { console.warn('[구글 입구] 구독 손 오류', e); } } return st; };
  const fail = (why0) => { const why = d.standalone() ? `${why0} ${CHROME_HINT}` : why0; set({ busy: false, ok: false, why }); return { ok: false, why }; };   // 5.57-01 — 홈 화면 앱이면 크롬 안내를 붙인다
  const codeOf = (e) => String((e && e.code) || '');

  async function finish(user) {
    if (!hasGoogle(user)) return fail('구글 계정으로 들어가지 못했습니다.');
    const email = String(user.email || ((user.providerData || []).find((p) => p.providerId === 'google.com') || {}).email || '');
    try { await user.getIdToken(true); } catch (e) { return fail(googleWhy(codeOf(e), e && e.message)); }
    let a;
    try { a = await d.reAdmit(); } catch (e) { a = { state: 'error', why: String((e && e.message) || e) }; }
    if (a && a.state === 'ok' && a.how === 'owner') { set({ busy: false, ok: true, email, why: '', note: '' }); return { ok: true, email }; }
    if (!a || a.state === 'error') return fail(`구글 계정(${email})으로 들어왔지만 출입증 창구에 묻지 못했습니다 — ${(a && a.why) || '응답 없음'}. 잠시 뒤 다시 눌러 주십시오.`);
    set({ email });
    return fail(`이 구글 계정(${email})은 관리앱 주인 계정이 아닙니다. 검수사 구글 계정으로 다시 들어가 주십시오.`);
  }
  async function viaCredential(a, e) {
    const cred = d.credentialFromError(e);
    if (!cred) return fail(googleWhy(codeOf(e), e && e.message));
    try { const r = await d.signInWithCredential(a, cred); return finish(r.user); } catch (e2) { return fail(googleWhy(codeOf(e2), e2 && e2.message)); }
  }
  //  5.57-01 — redirect 는 늘 signInWithRedirect(이어 붙이기 linkWithRedirect 를 쓰지 않는다). link 는 Firebase 안에서 resolver 없이 redirect 사용자를 저장해 argument-error 를 낸다.
  //    signIn 은 그 구글 계정의 uid 로 바로 들어간다 — 이미 다른 기기(컴)에 이어진 주인 구글 계정이면 그 uid 그대로(«이미 쓰인 계정» 갈래가 생기지 않는다). 이 기기의 익명 uid 는 버린다.
  async function redirect(a, u, prov) {
    try { d.storage.setItem(GOOGLE_FLAG, JSON.stringify({ at: Date.now(), link: false })); } catch (e) { return fail(googleWhy('auth/web-storage-unsupported')); }
    try {
      await d.signInWithRedirect(a, prov);
      set({ busy: true, why: '' });
      return { ok: false, redirecting: true };
    } catch (e) {
      try { d.storage.removeItem(GOOGLE_FLAG); } catch (e2) { console.warn('[구글 입구] 표식 지우기 실패', e2); }
      if (codeOf(e) === 'auth/provider-already-linked') return finish(u);
      return fail(googleWhy(codeOf(e), e && e.message));
    }
  }

  async function signIn() {
    if (st.busy) return { ok: false, why: '이미 진행 중입니다.' };
    set({ busy: true, why: '' });
    let a;
    try { a = await d.getAuth(); } catch (e) { return fail(googleWhy(codeOf(e), e && e.message)); }
    const u = a.currentUser || null;
    if (hasGoogle(u)) return finish(u);
    if (d.standalone()) {   // 5.57-02 — 홈 화면 앱: 구글 손(팝업·redirect·link)을 부르지 않고 크롬에서 연다
      let kind = 'other';
      try { kind = d.openChrome() === 'android' ? 'android' : 'other'; } catch (e) { return fail(`크롬을 열지 못했습니다 — ${String((e && e.message) || e)}`); }
      set({ busy: false, why: '', note: CHROME_NOTE[kind] });
      return { ok: false, chrome: true, kind };
    }
    const prov = d.provider();
    try {
      const r = u ? await d.linkWithPopup(u, prov) : await d.signInWithPopup(a, prov);
      return finish(r.user);
    } catch (e) {
      const c = codeOf(e);
      if (c === 'auth/credential-already-in-use' || c === 'auth/email-already-in-use') return viaCredential(a, e);
      if (c === 'auth/provider-already-linked') return finish(u);
      if (c === 'auth/popup-blocked' || c === 'auth/operation-not-supported-in-this-environment') return redirect(a, u, prov);
      return fail(googleWhy(c, e && e.message));
    }
  }

  /** 앱을 열 때 — redirect 표식이 있으면 결과를 받는다(없으면 null · 아무것도 묻지 않는다) */
  async function resume() {
    let flag = null;
    try { flag = d.storage.getItem(GOOGLE_FLAG); } catch (e) { flag = null; }
    if (!flag) return null;
    try { d.storage.removeItem(GOOGLE_FLAG); } catch (e) { console.warn('[구글 입구] 표식 지우기 실패', e); }
    if (d.standalone()) return null;   // 5.57-02 — 홈 화면 앱에서는 redirect 결과를 묻지 않는다(앞 판 표식만 지운다)
    set({ busy: true, why: '' });
    let a;
    try { a = await d.getAuth(); } catch (e) { return fail(googleWhy(codeOf(e), e && e.message)); }
    let r = null;
    try { r = await d.getRedirectResult(a); } catch (e) {
      const c = codeOf(e);
      if (c === 'auth/credential-already-in-use' || c === 'auth/email-already-in-use') return viaCredential(a, e);
      return fail(googleWhy(c, e && e.message));
    }
    if (r && r.user) return finish(r.user);
    if (hasGoogle(a.currentUser)) return finish(a.currentUser);
    return fail(googleWhy('redirect-no-result'));
  }
  /**
   * 5.57-b(B2) 구글에서 나가기 — 공용 PC 에서 쓰고 떠날 때. 순서: ① 아직 구글로 들어와 있을 때 창구에 그 uid 의 소유자 묶음 거두기(unowner)
   *   ② 로그아웃 ③ 출입증 다시 청하기(새 익명 uid — 잠근 판이면 승인 전 기기가 된다). 거두기가 실패해도 로그아웃은 하고 까닭을 글로 남긴다.
   *   검수사 다른 기기는 같은 구글 uid 라 묶음이 거둬져도 다음 출입증 청할 때 구글 토큰으로 다시 묶인다(창구 admit).
   */
  async function signOut() {
    if (st.busy) return { ok: false, why: '이미 진행 중입니다.' };
    set({ busy: true, why: '' });
    let a;
    try { a = await d.getAuth(); } catch (e) { return fail(googleWhy(codeOf(e), e && e.message)); }
    const u = a.currentUser || null;
    let why = '';
    if (hasGoogle(u)) {
      try { const r = await d.unowner(u.uid); if (!r || !r.ok) why = `이 기기의 소유자 출입증을 거두지 못했습니다 — ${(r && r.why) || '창구 응답 없음'}. 관리앱 «DB 출입 요청»의 «소유자로 묶인 기기»에서 거두어 주십시오.`; }
      catch (e) { why = `이 기기의 소유자 출입증을 거두지 못했습니다 — ${String((e && e.message) || e)}`; }
    }
    try { await d.signOut(a); } catch (e) { return fail(googleWhy(codeOf(e), e && e.message)); }
    set({ busy: false, ok: false, email: '', why });
    try { await d.reAdmit(); } catch (e) { console.warn('[구글 입구] 나간 뒤 출입증 다시 청하기 실패', e && e.message); }
    return { ok: true, why };
  }
  return { signIn, resume, signOut, state: () => st, on: (f) => { subs.add(f); return () => subs.delete(f); }, _set: set };
}
