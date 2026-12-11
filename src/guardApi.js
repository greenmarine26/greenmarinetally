// 관리앱·이름 잠금 비밀번호 창구 손잡이 — DB admin_guard 는 닫혀 있고(5.52) 구글 클라우드 창구(/guard)만 읽고 쓴다. 해시·남의 기기 번호는 앱에 오지 않는다.
//   비밀번호·복구 코드가 맞으면 창구가 이름 표(토큰, 12시간)를 주고, 바꾸기는 그 표나 이 기기가 그 사람의 신뢰 기기여야 한다(검수사 2026-12-11 23:38 «서버부터 하시죠»).
import { CLAUDE_PROXY_URL } from './mir.js';

const TOKEN_KEY = 'gm_guard_tokens_v1';
const DEVICE_KEY = 'gm_admin_device_id_v1';   // adminGuard.getAdminDeviceId 와 같은 칸

function devId() { try { return localStorage.getItem(DEVICE_KEY) || ''; } catch (e) { return ''; } }
function readTokens() { try { return JSON.parse(sessionStorage.getItem(TOKEN_KEY) || '{}') || {}; } catch (e) { return {}; } }
export function keepGuardToken(name, token) {
  if (!name || !token) return;
  try { const t = readTokens(); t[name] = token; sessionStorage.setItem(TOKEN_KEY, JSON.stringify(t)); } catch (e) { console.warn('[비밀번호 창구] 표를 못 남겼어요:', e && e.message); }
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
  const j = await guardCall({ op: 'verify', name, pw });
  if (j.ok && j.token) keepGuardToken(name, j.token);
  return { ok: !!j.ok, why: j.why || '' };
}

/** 복구 코드 확인 — 맞으면 창구가 코드를 «사용함»으로 적고 표를 준다 */
export async function guardRecover(name, code) {
  const j = await guardCall({ op: 'recover', name, code });
  if (j.ok && j.token) keepGuardToken(name, j.token);
  return { ok: !!j.ok, why: j.why || (j.ok ? '' : '확인하지 못했습니다.') };
}

/** 부분 바꾸기 — 가진 표 전부 + 지금 이름(이 기기가 그 사람 신뢰 기기면 창구가 인정) */
export async function guardPatch(patch) {
  let who = '';
  try { who = localStorage.getItem('master_active_inspector_v1') || ''; } catch (e) { who = ''; }
  const j = await guardCall({ op: 'patch', patch, tokens: Object.values(readTokens()), who });
  if (!j.ok) console.error('[비밀번호 창구] 저장 거절:', j.why);
  return !!j.ok;
}

/** 백업용 — admin_guard 를 뺀 맨 위 칸 이름들(DB 맨 위는 이제 통째로 못 읽는다) */
export async function guardRootKeys() {
  const j = await guardCall({ op: 'keys' });
  if (!j.ok) throw new Error(j.why || '칸 목록 실패');
  return j.keys || [];
}
