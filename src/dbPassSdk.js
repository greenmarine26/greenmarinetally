// 검수앱 DB 출입증 손 — Firebase SDK 익명 로그인(실시간 구독도 로그인된 채 돈다) → 대리 창구 /admit 에 출입증 청하기 → REST 요청에 토큰 붙이기. main.jsx 가 앱을 그리기 전에 한 번 부른다(5.56 · 검수사 2026-12-15 «네»).
//   1단계 — 로그인·출입증이 실패해도 앱은 그대로 돈다(규칙이 열려 있다). 실패는 접속 기록(access_log)에 admitFail 한 줄. 판정·글은 dbPass.js 한 벌.
import { initializeApp, deleteApp } from 'firebase/app';
import { signInAnonymously, onIdTokenChanged, initializeAuth, browserSessionPersistence, setPersistence, updateCurrentUser, signOut } from 'firebase/auth';
import { app, fbPushAccess } from './firebase.js';
import { tallyAuth, ownerGoogleIdToken } from './tallyAuth.js';   // 5.57 — auth 한 벌(구글 입구와 같이 쓴다)
import { setClaudeTokenSource, setDbPassRenewer } from './claudePass.js';
import { dbPassState, dbTokenNow, jwtBody, setDbToken, startDbPass, installDbFetchAuth, keepDbTokenFresh, setDbTokenSource, setDbReAdmit, onDbPass, dbPassReAdmitNow } from './dbPass.js';
import { FB_CONFIG } from './fbConfig.js';
import { tmoSignal } from './fetchTimeout.js';
import { accessDeviceId } from './accessLog.js';
import { guardAuthBits, setGoogleIdSource } from './guardApi.js';
import { GOOGLE_FLAG } from './googleOwnerCore.js';   // 5.57 관리앱 구글 입구 — redirect 표식
import { activityDayKey } from './activityLog.js';
import { isSharedPc } from './sharedPc.js';
import { startSharedLearn } from './sharedPcLearn.js';   // 5.58-02 공용 PC
import { keyNote, keepRead, keepSave, keepDrop, keepPin, keepDead, keepLeft, keepPrev, keepNoteChange, keepFlushChange, REVIVE_APP, REVIVE_KEY } from './authKeep.js';   // 5.58-01 출입 번호 지키기

function auth() { return tallyAuth(); }   // 5.57 — tallyAuth.js 한 벌(팝업·리다이렉트 손은 싣지 않는다 · 익명 로그인만)

const offline = (e) => !!(e && e.code === 'auth/network-request-failed');
const softErr = (e) => (keyNote.soft ? Object.assign(new Error('로그인 서버 잠깐 오류'), { code: `잠깐 오류 ${keyNote.soft}` }) : e);
/**
 * 5.58-01 — 보관해 둔 로그인을 지금 auth 에 되살린다(새로고침 없음). 돌려줌 = 못 되살린 까닭(되살렸으면 '').
 *   잠깐 쓰는 Firebase 앱에 보관분을 읽혀 사용자 하나를 얻고, 공개 함수 updateCurrentUser 로 본 auth 에 옮긴다.
 *   되살리기 전에 새 토큰을 꼭 받는다 — 그 몸통으로 익명인지 정한다(보관한 뒤 구글이 이어졌을 수 있다 · 계정 확인은 실패할 수 있어 믿지 않는다).
 *   신호 없음·서버 오류로 토큰을 못 받으면 던진다 — «모름»(되살리지도, 새 번호를 만들지도 않는다 · 다음에 다시).
 */
async function revive(a, k) {
  let tmp = null;
  try {
    sessionStorage.setItem(REVIVE_KEY, JSON.stringify(k.user));
    tmp = initializeApp(app.options, REVIVE_APP);
    const b = initializeAuth(tmp, { persistence: browserSessionPersistence });
    keyNote.dead = '';
    await setPersistence(b, browserSessionPersistence);   // 시작이 끝나기를 기다린다 — authStateReady 는 보관분 꼴이 달라 시작이 실패하면 영영 안 끝난다
    const u = b.currentUser;
    if (!u || u.uid !== k.uid) return keyNote.dead || '보관분 못 읽음';
    const j = jwtBody(await u.getIdToken(true)), ids = j && j.firebase && j.firebase.identities;
    keyNote.doubt = '';
    if (!ids) return '보관분 못 읽음';
    if (Object.keys(ids).length || j.email) { keepDrop(); return '구글 계정이라 보관분 버림'; }
    if (a.currentUser) return '';   // 그새 다른 탭·구글 입구가 들어왔다
    const still = () => { const n = keepRead(); return !!(n && n.user && n.uid === k.uid); };   // 되살리는 사이 «구글에서 나가기»로 보관분이 치워졌으면 버린다
    if (!still()) return '보관분 치워짐';
    await updateCurrentUser(a, u);
    if (!still()) { await signOut(a); return '보관분 치워짐'; }
    return '';
  } catch (e) {
    if (offline(e)) throw softErr(e);
    if (keyNote.dead) return keyNote.dead;
    console.warn('[출입 번호] 되살리지 못함', e && (e.code || e.name)); return `되살리기 실패 ${String((e && (e.code || e.name)) || '')}`;
  } finally {
    try { sessionStorage.removeItem(REVIVE_KEY); } catch (e) { /* 저장소를 못 쓰면 남은 것도 없다 */ }
    if (tmp) await deleteApp(tmp).catch((e) => console.warn('[출입 번호] 임시 앱을 못 닫음', e && e.code));
  }
}
let _ver = '', _login = null;
/** 사용자가 없을 때 — 보관분을 되살리고, 열쇠가 죽었거나 보관분이 없을 때만 새 익명 로그인. 여러 곳이 한꺼번에 불러도 하나만 돈다 */
function loginUser(a) {
  if (!_login) {
    _login = (async () => {
      const prev = keepPrev();   // 잃은 번호는 맨 처음에 읽는다 — 도중에 다른 탭이 새 번호를 보관할 수 있다
      let why = '', tried = '';
      for (let i = 0; i < 3 && !a.currentUser; i++) {   // 되살리는 사이 다른 탭이 새 번호를 보관했으면 그 번호로 모인다
        const k = keepRead();
        if (!k || !k.user || k.uid === tried) break;
        tried = k.uid;
        why = await revive(a, k);
        if (why && why === keyNote.dead) keepDead(k.uid, why); else if (why) keepPin(k.uid);
      }
      if (a.currentUser) return a.currentUser;
      const u = (await signInAnonymously(a)).user;
      keepNoteChange(prev, u.uid, why, { d: accessDeviceId(), app: 'tally', v: String(_ver).slice(0, 30) });
      keepSave(u);
      keyNote.dead = ''; keyNote.doubt = '';
      return u;
    })().finally(() => { _login = null; });
  }
  return _login;
}
/** 이 토큰을 DB 요청에 실어도 되나 — 지금 사용자이고 나간 계정이 아닐 때만(나간 뒤 늦게 온 앞 계정 토큰을 버린다) */
function useToken(a, u, t) {
  if (!a.currentUser || a.currentUser.uid !== u.uid || keepLeft(u.uid)) return false;
  setDbToken(t);
  return true;
}
let _evict = null;
/** 나간 계정이 다시 보임(늦게 움직인 다른 탭이 저장소에 되돌려 놓음) — 잠깐 뒤에도 나간 표식이 있으면 내보낸다. 일부러 다시 들어온 것이면 그새 표식이 지워진다(googleOwner came) */
function evictLeft(a) {
  if (!_evict) {
    _evict = new Promise((r) => setTimeout(r, 1000)).then(() => (a.currentUser && keepLeft(a.currentUser.uid) ? signOut(a) : null))
      .catch((e) => console.warn('[출입 번호] 나간 계정을 못 내보냄', e && e.code)).finally(() => { _evict = null; });
  }
  return _evict;
}
/** 지금 사용자의 ID 토큰 — 없으면 보관해 둔 로그인부터, 그것도 없으면 익명 로그인. force 면 새로 받는다 */
export function sdkIdToken(force = false) { return idToken(force, 1); }
async function idToken(force, again) {
  const a = auth();
  if (typeof a.authStateReady === 'function') await a.authStateReady();
  if (a.currentUser && keepLeft(a.currentUser.uid)) { setDbToken(''); await evictLeft(a); }
  let u = a.currentUser || await loginUser(a);
  let t;
  try {
    t = await u.getIdToken(!!force || !!keyNote.doubt);   // 계정 확인이 토큰을 안 받았으면 새 토큰으로 열쇠를 확인한다
    keyNote.doubt = '';
  } catch (e) {
    if (!keyNote.dead || offline(e)) throw softErr(e);   // 새 번호를 만들지 않는다 — 다음에 다시 묻는다
    keepDead(u.uid, keyNote.dead);
    if (a.currentUser === u) await signOut(a);
    u = await loginUser(a);
    t = await u.getIdToken();
  }
  if (useToken(a, u, t)) return t;
  if (again) return idToken(false, 0);   // 기다리는 사이 사용자가 바뀌었다 — 지금 사용자로 한 번만 다시
  throw Object.assign(new Error('기다리는 사이 사용자가 바뀜'), { code: '사용자 바뀜' });
}

/** 클로드 부름에 실을 증표 — SDK 는 30초 남을 때까지 옛 증표를 주므로, 큰 사진이 올라가는 사이 낡지 않게 5분 안쪽이면 새로 받는다(3초까지 · 안 되면 먼저 받은 것) */
async function claudeTok() {
  const t = await sdkIdToken(), j = jwtBody(t);
  if (j && Number(j.exp) * 1000 - Date.now() > 5 * 60e3) return t;
  let timer;
  try { return await Promise.race([sdkIdToken(true), new Promise((r) => { timer = setTimeout(() => r(t), 3000); })]); }
  catch (e) { console.warn('[클로드 증표] 새로 받기 실패 — 받아 둔 것으로 보냅니다', e && (e.code || e.name)); return t; }
  finally { clearTimeout(timer); }
}

const RETRY_S = [30, 45, 60, 120, 180];   // «모름»이면 스스로 다시 묻는 간격(초 · 여기에 0~10초 흔들림) — 다섯 번(약 7분)에서 멈춘다. 이웃한 두 간격이 60초를 넘어 탭 하나가 1분에 많아야 두 번 — 탭 셋이어도 창구 제한(1분 6번) 안
let _retryN = 0, _retryT = 0;
function retryWhenUnknown(st) {
  if (_retryT) { clearTimeout(_retryT); _retryT = 0; }   // 다른 길이 다시 묻는 중이면 겹쳐 묻지 않는다
  if (st.state === 'ok' || st.state === 'blocked') _retryN = 0;   // 막힘은 요청서 화면이 묻는다
  else if (st.state === 'error' && _retryN < RETRY_S.length) _retryT = setTimeout(() => { _retryT = 0; dbPassReAdmitNow(); }, (RETRY_S[_retryN++] + Math.random() * 10) * 1000);
}

//  까닭 줄은 정해진 칸에 PUT — push 는 여러 탭이 같은 줄을 여러 번 쌓는다(탭마다 저장소가 조금 늦게 보인다). 토큰은 출입증 감싸기가 붙인다
async function putChange(key, row) {
  const r = await fetch(`${FB_CONFIG.databaseURL}/access_log/${activityDayKey(row.at)}/${key}.json?print=silent`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(row), signal: tmoSignal(10000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
}

export function startTallyDbPass(version) {
  _ver = version;
  installDbFetchAuth();
  let a;
  try { a = auth(); } catch (e) { console.warn('[출입증] 로그인 손을 못 만듦(1단계 — 앱은 그대로)', e); return Promise.resolve(null); }
  try { onIdTokenChanged(a, (u) => { if (!u) { setDbToken(''); return; } if (keepLeft(u.uid)) { setDbToken(''); evictLeft(a); return; } keepSave(u); u.getIdToken().then((t) => useToken(a, u, t), (e) => console.warn('[출입증] 토큰 읽기 실패', e && e.code)); }); }
  catch (e) { console.warn('[출입증] 토큰 귀를 못 붙임', e); }
  keepDbTokenFresh(sdkIdToken);
  setDbTokenSource(sdkIdToken);   // P2 — REST 가 낡은 토큰을 붙이기 전에 새로
  setClaudeTokenSource(claudeTok);   // 클로드 창구 부름의 머리글에 싣는 로그인 증표(claudePass.js)
  //  설정 읽기가 401 — 토큰이 있었으면 새로 받고, 창구 답이 끝나 있으면 다시 청한다
  setDbPassRenewer(async () => { await sdkIdToken(!!dbTokenNow()); if (['ok', 'error'].includes(dbPassState().state)) await dbPassReAdmitNow(); });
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
  onDbPass(retryWhenUnknown);   // 5.58-01 로그인·창구 잠깐 오류 — 서버가 나으면 스스로 들어온다
  onDbPass((st) => { if (st.state === 'ok') { keepSave(a.currentUser, true); keepFlushChange(putChange); } });   // 5.58-01 번호가 바뀐 까닭 — 승인된 뒤에야 규칙이 받는다
  setDbReAdmit(() => startDbPass(opts(), true));   // P1 — 구독이 거절되면 다시 받는다(받으면 firebase.js 가 구독을 다시 건다)
  startSharedLearn();   // 5.58-02 이 기기가 공용 PC 로 승인되었는지
  //  공용 PC 는 6시간 기억을 쓰지 않고 열 때마다 창구에 묻는다 — 관리앱 «마지막 사용»이 맞고 거두면 다음에 열 때 바로 막힌다
  return startDbPass(opts(), isSharedPc()).catch((e) => { console.warn('[출입증] 출입증 받기 실패(1단계 — 앱은 그대로)', e); return null; });
}
