// 관리앱·이름 잠금 비밀번호 창구 손잡이 — DB admin_guard 는 닫혀 있고(5.52) 구글 클라우드 창구(/guard)만 읽고 쓴다. 해시·남의 기기 번호는 앱에 오지 않는다.
//   비밀번호·복구 코드가 맞으면 창구가 이름 표(토큰, 12시간)를 주고, 바꾸기는 그 표나 이 기기가 그 사람의 신뢰 기기여야 한다(검수사 2026-12-11 23:38 «서버부터 하시죠»).
import { loginStorage } from './sharedPc.js';   // 5.58-02: 로그인 이름 칸(공용 PC 는 sessionStorage)
import { CLAUDE_PROXY_URL } from './proxyUrl.js';   // 5.56: 주소 한 벌(mir.js 를 끌어들이지 않는다)

const TOKEN_KEY = 'gm_guard_tokens_v1';
const DEVICE_KEY = 'gm_admin_device_id_v1';   // adminGuard.getAdminDeviceId 와 같은 칸

function devId() { try { return localStorage.getItem(DEVICE_KEY) || ''; } catch (e) { return ''; } }
function readTokens() { try { return JSON.parse(sessionStorage.getItem(TOKEN_KEY) || '{}') || {}; } catch (e) { return {}; } }
export function keepGuardToken(name, token) {
  if (!name || !token) return;
  try { const t = readTokens(); t[name] = token; sessionStorage.setItem(TOKEN_KEY, JSON.stringify(t)); } catch (e) { console.warn('[비밀번호 창구] 표를 못 남겼어요:', e && e.message); }
}
/** 5.58-02 — 공용 PC 에서 나가거나 다른 사람이 들어올 때, 그 이름 것만 남기고 비밀번호 표를 버린다 */
export function dropGuardTokens(keepName = '') {
  try { const t = readTokens()[keepName]; if (t) sessionStorage.setItem(TOKEN_KEY, JSON.stringify({ [keepName]: t })); else sessionStorage.removeItem(TOKEN_KEY); } catch (e) { console.warn('[비밀번호 창구] 표를 못 버렸어요:', e && e.message); }
}

export async function guardCall(body, timeoutMs = 20000) {
  //  연막검사만 — 창구 대신 메모리 DB 로 같은 일을 하는 손(tools/guardLocal.cjs). 실제 앱에는 이 칸이 없다.
  const hook = (typeof window !== 'undefined' && window.__GM_GUARD_LOCAL__) || globalThis.__GM_GUARD_LOCAL__;
  if (typeof hook === 'function') return hook({ devId: devId(), ...body });
  const ac = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = ac ? setTimeout(() => ac.abort(), timeoutMs) : null;
  try {
    const r = await fetch(`${CLAUDE_PROXY_URL}/guard`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ devId: devId(), ...body }), signal: ac ? ac.signal : undefined,
    });
    let j = null;
    try { j = await r.json(); } catch (e) { console.warn('[비밀번호 창구] 응답이 JSON 아님:', r.status); }
    if (!j) throw new Error('창구 응답 없음 HTTP ' + r.status);
    return j;
  } finally { if (timer) clearTimeout(timer); }
}

/** 가린 admin_guard(해시·솔트 없음 · 이 기기 번호만 그대로) */
export async function guardGet() {
  const j = await guardCall({ op: 'get' });
  if (!j.ok) throw new Error(j.why || '창구 읽기 실패');
  return j.guard || null;
}

/** 비밀번호 확인 — 맞으면 표를 받아 둔다 */
export async function guardVerify(name, pw) {
  const j = await guardCall({ op: 'verify', name, pw, cv: 556 });
  if (j.ok && j.token) {
    keepGuardToken(name, j.token);
    //  5.56(검수사 13:54) — 바꾼 비밀번호로 이 신뢰 기기에서 처음 맞히면 창구가 기기 번호를 새로 준다 — 이 기기 칸을 새 번호로(옛 번호 칸은 창구가 «재입력 필요»로 두었다가 새 번호로 오면 지운다)
    if (typeof j.newDevId === 'string' && /^[A-Za-z0-9-]{8,80}$/.test(j.newDevId)) {
      try { localStorage.setItem(DEVICE_KEY, j.newDevId); } catch (e) { console.warn('[비밀번호 창구] 새 기기 번호를 저장하지 못했습니다 — 다음에 비밀번호를 다시 묻습니다', e); }
    }
    //  5.56(02c-5) — 비밀번호로 표를 받으면 출입증을 다시 청한다(5.57 부터 창구는 비밀번호 표로 소유자를 묶지 않는다 — 소유자 묶기는 구글 계정 · 다시 청하기는 무해해서 둔다)
    import('./dbPass.js').then((m) => m.dbPassReAdmitNow()).catch((e) => console.warn('[출입증] 비밀번호 뒤 다시 청하기 실패', e && e.message));
  }
  return { ok: !!j.ok, why: j.why || '' };
}

/** 복구 코드 확인 — 맞으면 창구가 코드를 «사용함»으로 적고 표를 준다 */
export async function guardRecover(name, code) {
  const j = await guardCall({ op: 'recover', name, code });
  if (j.ok && j.token) keepGuardToken(name, j.token);
  return { ok: !!j.ok, why: j.why || (j.ok ? '' : '확인하지 못했습니다.') };
}

let _lastWhy = '';
//  5.57 — 주인 일은 «검수사 구글 계정» ID 토큰(gid)으로만(창구가 서명·email 확인). 토큰을 얻는 손은 검수앱이 등록한다(dbPassSdk.js) — 이 파일은 firebase 를 끌어들이지 않는다(콘앱 번들)
let _gidSrc = null;
export function setGoogleIdSource(fn) { _gidSrc = typeof fn === 'function' ? fn : null; }
async function gidNow() {
  if (!_gidSrc) return '';
  try { return String((await _gidSrc()) || ''); } catch (e) { console.warn('[관리앱] 구글 토큰을 읽지 못함 — 주인 일은 거절됩니다', e && (e.code || e.message)); return ''; }
}
/** 5.56(02f-4) — 마지막 바꾸기가 거절된 까닭(창구 글 그대로 · 예 «이 일은 관리앱 주인(검수사)만 할 수 있습니다.») */
export function guardLastWhy() { return _lastWhy; }
/** 부분 바꾸기 — 가진 표 전부 + 지금 이름(이 기기가 그 사람 신뢰 기기면 창구가 인정) */
export async function guardPatch(patch) {
  _lastWhy = '';   // 5.57(틈 ③) — 첫 줄에서 비운다(창구 오류로 예외가 나도 지난 까닭이 남지 않게)
  let who = '';
  try { who = loginStorage().getItem('master_active_inspector_v1') || ''; } catch (e) { who = ''; }
  const j = await guardCall({ op: 'patch', patch, tokens: Object.values(readTokens()), who, gid: await gidNow() });
  _lastWhy = j.ok ? '' : String(j.why || '');
  if (!j.ok) console.error('[비밀번호 창구] 저장 거절:', j.why);
  return !!j.ok;
}

/** 백업용 — admin_guard 를 뺀 맨 위 칸 이름들(DB 맨 위는 이제 통째로 못 읽는다) */
export async function guardRootKeys() {
  const j = await guardCall({ op: 'keys' });
  if (!j.ok) throw new Error(j.why || '칸 목록 실패');
  return j.keys || [];
}

/** 5.56 DB 출입증 — 창구에 실어 보낼 이름 표들(비밀번호로 받은 것 · 소유자 표면 창구가 이 기기 로그인을 소유자로 묶는다) */
export function guardAuthBits() {
  let who = '';
  try { who = loginStorage().getItem('master_active_inspector_v1') || ''; } catch (e) { who = ''; }
  return { tokens: Object.values(readTokens()), who };
}

/**
 * 5.56(02c) — 출입증 사용 요청 목록·승인을 창구로(5.57 — 검수사 구글 계정 토큰 필수 · 관리앱 «출입»). op 'reqList' | 'approve'{app,uid,act:'ok'|'no'|'revoke'|'unowner'}
 *   돌려줌 창구 답 그대로 { ok, rows?, owners?, why? } · 창구에 길이 없거나 응답이 없으면 { ok:false, why }
 */
export async function dbReqCall(op, extra = {}, timeoutMs = 20000) {
  const hook = (typeof window !== 'undefined' && window.__GM_ADMIT_LOCAL__) || globalThis.__GM_ADMIT_LOCAL__;
  const body = { op, gid: await gidNow(), ...extra };   // 5.57 — 주인 확인은 구글 토큰 하나(비밀번호 이름 표는 싣지 않는다)
  if (typeof hook === 'function') return hook(body);
  const ac = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = ac ? setTimeout(() => ac.abort(), timeoutMs) : null;
  try {
    const r = await fetch(`${CLAUDE_PROXY_URL}/admit`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ac ? ac.signal : undefined });
    let j = null;
    try { j = await r.json(); } catch (e) { j = null; }
    if (j && typeof j.ok === 'boolean' && !j.type) return r.ok ? j : { ok: false, why: j.why || `HTTP ${r.status}` };
    return { ok: false, noAnswer: true, why: `창구에 출입증 길이 아직 없습니다(HTTP ${r.status})` };
  } catch (e) {
    return { ok: false, noAnswer: true, why: '창구 응답 없음 — ' + String((e && e.message) || e) };
  } finally { if (timer) clearTimeout(timer); }
}
