// 검수앱 DB 출입증 손 — Firebase SDK 익명 로그인(실시간 구독도 로그인된 채 돈다) → 대리 창구 /admit 에 출입증 청하기 → REST 요청에 토큰 붙이기. main.jsx 가 앱을 그리기 전에 한 번 부른다(5.56 · 검수사 2026-12-15 «네»).
//   1단계 — 로그인·출입증이 실패해도 앱은 그대로 돈다(규칙이 열려 있다). 실패는 접속 기록(access_log)에 admitFail 한 줄. 판정·글은 dbPass.js 한 벌.
import { signInAnonymously, onIdTokenChanged } from 'firebase/auth';
import { fbPushAccess } from './firebase.js';
import { tallyAuth, ownerGoogleIdToken } from './tallyAuth.js';   // 5.57 — auth 한 벌(구글 입구와 같이 쓴다)
import { setDbToken, startDbPass, installDbFetchAuth, keepDbTokenFresh, setDbTokenSource, setDbReAdmit } from './dbPass.js';
import { accessDeviceId } from './accessLog.js';
import { guardAuthBits, setGoogleIdSource } from './guardApi.js';
import { GOOGLE_FLAG } from './googleOwnerCore.js';   // 5.57 관리앱 구글 입구 — redirect 표식
import { activityDayKey } from './activityLog.js';

function auth() { return tallyAuth(); }   // 5.57 — tallyAuth.js 한 벌(팝업·리다이렉트 손은 싣지 않는다 · 익명 로그인만)

/** 지금 사용자의 ID 토큰 — 없으면 익명 로그인부터. force 면 새로 받는다 */
export async function sdkIdToken(force = false) {
  const a = auth();
  if (typeof a.authStateReady === 'function') await a.authStateReady();
  const u = a.currentUser || (await signInAnonymously(a)).user;
  const t = await u.getIdToken(!!force);
  setDbToken(t);
  return t;
}

export function startTallyDbPass(version) {
  installDbFetchAuth();
  let a;
  try { a = auth(); } catch (e) { console.warn('[출입증] 로그인 손을 못 만듦(1단계 — 앱은 그대로)', e); return Promise.resolve(null); }
  try { onIdTokenChanged(a, (u) => { if (!u) { setDbToken(''); return; } u.getIdToken().then(setDbToken, (e) => console.warn('[출입증] 토큰 읽기 실패', e && e.code)); }); }
  catch (e) { console.warn('[출입증] 토큰 귀를 못 붙임', e); }
  keepDbTokenFresh(sdkIdToken);
  setDbTokenSource(sdkIdToken);   // P2 — REST 가 낡은 토큰을 붙이기 전에 새로
  setGoogleIdSource(ownerGoogleIdToken);   // 5.57 — 관리앱 바꾸기·출입 승인에 구글 토큰(gid)
  //  5.57 — 홈 화면 앱에서 구글 redirect 로 떠났다 돌아왔으면 그때만 구글 손을 불러와 결과를 받는다(실패 까닭은 관리앱 구글 입구에 보인다)
  try {
    if (typeof localStorage !== 'undefined' && localStorage.getItem(GOOGLE_FLAG)) {
      import('./googleOwner.js').then((m) => m.googleOwner.resume()).catch((e) => console.warn('[구글 입구] redirect 결과 받기 실패', e && (e.code || e.message)));
    }
  } catch (e) { console.warn('[구글 입구] 표식을 읽지 못함', e); }
  const opts = () => {
    const bits = guardAuthBits();
    return {
      app: 'tally', dev: accessDeviceId(), tokens: bits.tokens, v: version,   // 02c — 소유자 이름 표만 싣는다(신뢰 기기 값 없음)
      getToken: sdkIdToken, storage: typeof localStorage !== 'undefined' ? localStorage : null,
      log: (row) => fbPushAccess(activityDayKey(row.at), row),
    };
  };
  setDbReAdmit(() => startDbPass(opts(), true));   // P1 — 구독이 거절되면 다시 받는다(받으면 firebase.js 가 구독을 다시 건다)
  return startDbPass(opts()).catch((e) => { console.warn('[출입증] 출입증 받기 실패(1단계 — 앱은 그대로)', e); return null; });
}
