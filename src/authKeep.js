// 검수앱 출입 번호(Firebase uid) 지키기 한 벌(5.58-01) — ① 계정 확인의 «잠깐 오류»를 «신호 없음»으로 바꿔 Firebase 가 사용자를 지우지 않게 하고 ② 익명 로그인(승인받은 폰)을 이 기기에 한 벌 더 보관한다 — 구글이 이어진 사용자는 보관하지 않는다. firebase 를 끌어들이지 않는 순수 손.
//   검수사 2026-12-16 «문제는 업데이트 할때마다 재신청해야 되엇는데» · 폰에 비밀 열쇠를 두어 번호가 바뀌지 않게 하자는 안에 «그렇게 하지요».
//   까닭 — Firebase 는 앱을 열 때 계정 확인(accounts:lookup)이 «신호 없음»이 아닌 오류(503·429 등)면 사용자를 저장소에서도 지운다(reloadAndSetCurrentUserOrClear). 그 뒤 익명 로그인이 새 uid 를 만들어 승인이 끊겼다.
//   판정 — 열쇠가 죽었는지는 «새 토큰 받기»(securetoken) 답 하나로만 정한다. 계정 확인의 실패는 죽은 증거로 보지 않고 새 토큰을 받아 확인한다.
//   ⚠ Firebase 안쪽 꼴(오류 코드 · user.toJSON() · 저장 칸 이름)은 firebase 11.10.0(@firebase/auth 1.10.8)에서 확인했다. 꼴이 달라지면 되살리기만 안 되고 앞 판처럼 새 번호로 열린다(까닭 한 줄은 남는다).
//   열쇠 값(토큰)은 콘솔·접속 기록에 찍지 않는다.
import { FB_CONFIG } from './fbConfig.js';

const KEEP = 'gmAuthKeep';   // 지금 익명 로그인 한 벌 { uid, user, why, pin } — user 는 Firebase user.toJSON() 그대로, 죽은 것으로 확인되면 user 없이 uid·why 만
const LEFT = 'gmAuthLeft';   // «구글에서 나가기»로 나간 uid 들 — 보관하지도 되살리지도 않고, 그 토큰은 DB 요청에 싣지 않는다
const CHG = 'gmAuthChg';     // 번호가 바뀐 까닭 줄 — 잠근 규칙은 승인 전 기기의 기록을 받지 않아 승인될 때까지 들고 있는다
export const REVIVE_APP = 'gmRevive';   // 되살릴 때 잠깐 쓰는 Firebase 앱 이름
export const REVIVE_KEY = `firebase:authUser:${FB_CONFIG.apiKey}:${REVIVE_APP}`;   // 그 앱이 사용자를 읽는 sessionStorage 칸(Firebase 안쪽 이름)

const get = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { console.warn('[출입 번호] 이 기기에 보관하지 못함(앱은 그대로)', k, e && e.name); return false; } };
const del = (k) => { try { localStorage.removeItem(k); } catch (e) { /* 저장소를 못 쓰면 남은 것도 없다 */ } };

/** 일부러 나간 계정인가 — 표식은 계정마다 { uid: 나간 때 } */
export function keepLeft(uid) { const l = get(LEFT); return !!(uid && l && l[uid]); }
/** 보관분 — 익명 로그인만 쓴다. 구글 계정이 들어 있으면 버린다(공용 PC 에서 되살아나지 않게) */
export function keepRead() {
  const k = get(KEEP);
  if (!k || typeof k.uid !== 'string' || keepLeft(k.uid)) return null;
  if (k.user && k.user.isAnonymous === false) { del(KEEP); return null; }
  return k;
}
/** 지금 사용자 보관 — 구글이 이어진 사용자는 보관하지 않고 앞에 있던 보관분도 버린다(같은 uid 의 익명 것 포함 · 주인은 구글로 다시 들어가면 된다) */
export function keepSave(u, approved) {
  if (!u || !u.uid || typeof u.toJSON !== 'function' || keepLeft(u.uid)) return;
  const k = keepRead();
  if (u.isAnonymous && k && k.pin && k.uid !== u.uid && !approved) return;   // 못 되살렸을 뿐 죽지 않은 앞 번호 — 새 번호가 승인될 때까지 덮어쓰지 않는다
  if (u.isAnonymous) put(KEEP, { uid: u.uid, user: u.toJSON() }); else keepDrop();
}
export function keepDrop() { del(KEEP); }
/** 죽음이 아닌 까닭으로 못 되살림 — 보관분을 그대로 붙들어 둔다 */
export function keepPin(uid) { const k = keepRead(); if (k && k.user && k.uid === uid) put(KEEP, { ...k, pin: true }); }
/** 그 uid 의 열쇠가 죽음 — 되살릴 것은 버리고 uid·까닭만 남긴다(그새 다른 탭이 새 번호를 보관했으면 손대지 않는다) */
export function keepDead(uid, why) { const k = keepRead(); if (k && k.uid === uid) put(KEEP, { uid, why }); }
/** «구글에서 나가기» — 로그아웃 바로 앞에서 부른다 */
export function keepLeave(uid) { del(KEEP); if (uid) put(LEFT, Object.fromEntries([...Object.entries(get(LEFT) || {}).filter(([k]) => k !== uid), [uid, Date.now()]].slice(-20))); }
/** 구글로 들어가기에 성공함 — 일부러 들어온 그 uid 의 표식만 지운다(실패·취소면 부르지 않는다) */
export function keepAllow(uid) { const l = get(LEFT); if (l && l[uid]) { delete l[uid]; put(LEFT, l); } }

/** 새 번호를 만들기 전에 — 이 기기가 알던 앞 번호 { uid, why }. 보관분이 없으면 출입증 기억 dbPassOk 의 uid 로 안다(나간 계정은 뺀다) */
export function keepPrev() {
  const k = keepRead(), p = get('dbPassOk'), m = p && /^([^|]+)\|[^|]*\|tally$/.exec(String(p.k || ''));
  return { uid: (k && k.uid) || (m && !keepLeft(m[1]) && m[1]) || '', why: (k && k.why) || '' };
}
/** 새 번호가 생겼다 — 앞 번호를 알고 있으면 까닭 한 줄을 들어 둔다 */
export function keepNoteChange(prev, uid, why, base) {
  const old = prev.uid;
  if (!old || old === uid) return;
  const c = get(CHG) || {}, olds = Array.isArray(c.olds) ? c.olds : [];
  if (olds.includes(old)) return;   // 다른 탭이 이미 적은 번호 — 한 번 잃은 번호는 한 줄
  const row = { t: 'admitFail', ...base, at: Date.now(), why: `uid 바뀜 ${String(why || prev.why || '보관분 없음').slice(0, 40)} ${old.slice(0, 8)}→${uid.slice(0, 8)}`.slice(0, 80) };
  put(CHG, { rows: [...(c.rows || []), { key: `uid_${base.d}_${old}`.replace(/[^A-Za-z0-9_-]/g, ''), row }].slice(-5), olds: [...olds, old].slice(-10) });
}
let _sending = false;
/** 들고 있던 까닭 줄을 접속 기록에 — 출입증이 «ok» 일 때 부른다. 못 남기면 다음에 다시. put1(key, row) 은 같은 칸(기기·잃은 번호)에 덮어쓴다 — 여러 탭이 함께 보내도 한 줄 */
export async function keepFlushChange(put1) {
  if (_sending) return;
  _sending = true;
  try {
    for (let i = 0; i < 5; i++) {
      const it = ((get(CHG) || {}).rows || [])[0];
      if (!it) break;
      await put1(it.key, it.row);
      const c = get(CHG) || {};
      if (!put(CHG, { ...c, rows: (c.rows || []).filter((r) => r.key !== it.key) })) { del(CHG); break; }
    }
  } catch (e) { console.warn('[출입 번호] 바뀐 까닭을 접속 기록에 못 남김(다음에 다시)', e && e.message); }
  finally { _sending = false; }
}

// ── 계정 확인·새 토큰 답 읽기 ──
//   dead = 새 토큰 창구가 «열쇠가 죽었다»고 답한 코드 · doubt = 계정 확인이 토큰을 안 받음(새 토큰으로 다시 확인할 것) · soft = 잠깐 오류
export const keyNote = { dead: '', doubt: '', soft: '' };
const DEAD = ['USER_NOT_FOUND', 'USER_DISABLED', 'TOKEN_EXPIRED', 'INVALID_REFRESH_TOKEN', 'MISSING_REFRESH_TOKEN', 'PROJECT_NUMBER_MISMATCH'];
const DOUBT = [...DEAD, 'INVALID_ID_TOKEN', 'CREDENTIAL_TOO_OLD_LOGIN_AGAIN'];
function kindOf(input) {
  try {
    const u = new URL(typeof input === 'string' ? input : String((input && input.url) || input));
    if (u.hostname === 'securetoken.googleapis.com' && u.pathname === '/v1/token') return 'token';
    if (u.hostname === 'identitytoolkit.googleapis.com' && /\/accounts:lookup$/.test(u.pathname)) return 'lookup';
  } catch (e) { /* 주소가 아니면 손대지 않는다 */ }
  return '';
}
/** window.fetch 감싸기 — 계정 확인·새 토큰 두 주소만 본다. 죽은 열쇠가 아닌 실패는 예외로 던져 Firebase 가 «신호 없음»(network-request-failed — 사용자를 지우지 않는 하나뿐인 오류)으로 읽게 한다 */
export function installKeyGuard(win) {
  const w = win || (typeof window !== 'undefined' ? window : null);
  if (!w || typeof w.fetch !== 'function' || w.fetch.__keyGuard) return;
  const of = w.fetch.bind(w), mark = w.fetch.__dbPassAuth;
  const guarded = function (input, init) {
    const kind = kindOf(input);
    return kind ? of(input, init).then((r) => judge(kind, r)) : of(input, init);
  };
  guarded.__keyGuard = true;
  if (mark) guarded.__dbPassAuth = mark;   // 출입증 감싸기가 두 번 걸리지 않게 그 표식을 잇는다
  w.fetch = guarded;
}
async function judge(kind, r) {
  let j = null;
  try { j = await r.clone().json(); } catch (e) { j = null; }
  const code = (/^[A-Z_]+/.exec(String((j && j.error && j.error.message) || '')) || [''])[0];
  const no = r.status >= 400 && r.status < 500;
  if (kind === 'token') {
    if (r.ok && j && j.access_token) { keyNote.soft = ''; keyNote.dead = ''; return r; }
    if (no && DEAD.includes(code)) { keyNote.dead = code; return r; }
  } else {
    if (r.ok && j && Array.isArray(j.users) && j.users.length) return r;
    if ((no && DOUBT.includes(code)) || (r.ok && j)) { keyNote.doubt = code || 'NO_USER'; throw new Error(`계정 확인 다시 볼 것 ${keyNote.doubt}`); }
  }
  keyNote.soft = `${r.status} ${code}`.trim();
  throw new Error(`로그인 서버 잠깐 오류 ${keyNote.soft}`);
}
