// 회사 공용 PC 판정 한 벌(5.58-02) — 이 컴퓨터가 «공용 PC»로 승인되었는지, 공용이면 로그인 흔적을 어디에 두는지(브라우저를 닫으면 사라지는 곳)를 여기서만 정한다.
//   검수사 2026-12-17 «타기계(회사 공용)만 제 계정과 비번이 필요하게하고» · «공용피씨에선 제 검수앱 비번을 매번 묻습니다» · «회사컴이 한두대가 아니니 나중에 추가되면 공용피씨로 등록해놔야».
//   정본은 서버 요청 칸 db_req/tally/{uid} — 하고 싶은 말(memo)이 «[공용 PC]»로 시작하고 st 가 'ok'(검수사 승인). 규칙은 승인된 칸을 그 기기가 다시 쓰지 못하게 막는다. 서버·규칙은 새 칸 없이 그대로다.
//   이 기기에는 사본(gmSharedPc)을 두어 신호가 없어도 공용으로 남는다. 켜고 끄는 것은 서버에서 읽은 확실한 답일 때만 — 못 읽었거나 칸이 없으면 아무것도 바꾸지 않는다.
//   이 파일은 아무것도 끌어들이지 않는다(콘앱 묶음에 들어가는 파일들도 부른다). 서버를 읽어 여기에 알리는 손은 sharedPcLearn.js.
const KEY = 'gmSharedPc';   // { on:1 승인됨 | 0 신청만 함(공용으로 치지 않는다), name, uid }
export const SHARED_MEMO = '[공용 PC]';
const ACTIVE_KEY = 'master_active_inspector_v1';   // utils SK.activeInspector 와 같은 칸(연막이 대조)
const LOGIN_KEYS = [ACTIVE_KEY, 'gm_login_inspector', 'gm_login_time', 'tallyone_me_today', 'tallyone_work_choice', 'gm_equip_picks', 'gmCardSeen'];   // 로그인 이름이 들어가는 칸 — 공용 PC 에서는 sessionStorage 에만

let _mem = null;   // 마지막으로 안 것 — 쓰는 중에 저장소를 못 읽어도 공용이 개인으로 바뀌지 않게
const _subs = new Set();
function read() {
  let raw;
  try { raw = localStorage.getItem(KEY); } catch (e) { return _mem; }
  if (!raw) return _mem;
  try { _mem = JSON.parse(raw); } catch (e) { _mem = _mem || { on: 1, name: '', uid: '' }; }   // 칸은 있는데 깨짐 — 개인 기기에는 이 칸이 없다
  return _mem;
}
function write(v) {
  const was = isSharedPc();
  _mem = v;
  try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch (e) { console.warn('[공용 PC] 표식을 이 기기에 저장하지 못함 — 이번 실행 동안만 압니다', e && e.name); }
  //  바뀌는 순간 양쪽에 남은 앞 로그인 이름을 지운다(개인일 때 남은 이름으로 공용 PC 가 열리지 않게)
  if (was !== isSharedPc()) for (const s of ['localStorage', 'sessionStorage']) for (const k of LOGIN_KEYS) { try { globalThis[s].removeItem(k); } catch (e) { /* 저장소를 못 쓰면 남은 것도 없다 */ } }
  for (const cb of [..._subs]) cb();
}

/** 이 컴퓨터가 공용 PC 로 승인되었나 — 신뢰 기기·비밀번호·로그인 흔적을 가르는 곳은 모두 이 함수를 본다 */
export function isSharedPc() { const v = read(); return !!(v && v.on); }
export function sharedPcName() { const v = read(); return (v && v.name) || ''; }
export function onSharedPc(cb) {
  const h = (e) => { if (e.key === KEY) cb(); };   // 다른 탭이 바꾼 것
  _subs.add(cb); window.addEventListener('storage', h);
  return () => { _subs.delete(cb); window.removeEventListener('storage', h); };
}

/** 요청 칸이 공용 PC 신청인가 — 아니면 null, 맞으면 { name }(관리앱 목록과 이 기기가 같이 쓴다) */
export function sharedReqOf(q) {
  return q && q.app === 'tally' && String(q.memo || '').startsWith(SHARED_MEMO) ? { name: String(q.name || '') } : null;
}
/** 개인 기기 신청의 «하고 싶은 말» — 우연히 공용 표식과 같은 글로 시작하면 괄호를 벗긴다 */
export function plainMemo(memo) {
  const t = String(memo || '').replace(/\s+/g, ' ').trim();   // buildDbReq 가 저장하는 꼴로 먼저 맞춰 본다
  return t.startsWith(SHARED_MEMO) ? t.replace(/^\[([^\]]*)\]/, '$1') : String(memo || '');
}

/**
 * 서버에서 읽은 이 기기의 요청 칸으로 공용 여부를 맞춘다 — o: { uid, state('ok'|'blocked'), mine(이 기기가 낸 칸인가) }.
 *   승인된 공용 칸 → 켬 · 승인된 개인 칸 → 끔 · 막힌 채 거둔 칸 → 끔(다시 신청) · 대기 칸 → 신청만 적어 둠. 그 밖(없음·거부·남의 기기 칸)은 그대로.
 */
export function sharedLearn(rec, { uid = '', state = '', mine = false } = {}) {
  if (!rec || !mine) return;
  const sh = sharedReqOf(rec), v = read();
  if (rec.st === 'ok') {
    if (sh) { if (!v || !v.on || v.name !== sh.name || v.uid !== uid) write({ on: 1, name: sh.name, uid }); } else if (v) write(null);
  } else if (rec.st === 'revoked') {
    if (v && state === 'blocked') write(null);
  } else if (rec.st === 'wait' && !(v && v.on)) {
    if (sh) write({ on: 0, name: sh.name, uid }); else if (v) write(null);
  }
}
/** 출입증이 나왔다 — 이 uid 가 낸 신청이 공용이었으면 그것이 승인된 것이다(요청 칸을 다시 읽기 전에도 개인처럼 열리지 않게) */
export function sharedPassOk(uid) { const v = read(); if (v && !v.on && uid && v.uid === uid) write({ ...v, on: 1 }); }

/** 로그인 이름이 들어가는 칸을 두는 곳 — 개인 기기 localStorage(앞 판 그대로) · 공용 PC sessionStorage(브라우저를 닫으면 사라짐) */
export function loginStorage() { return isSharedPc() ? sessionStorage : localStorage; }
/** 칸 이름으로 고르는 손(utils._storage) */
export function storageFor(key) { return LOGIN_KEYS.includes(key) ? loginStorage() : localStorage; }

/** 앞 사람의 로그인 이름 칸·비밀번호 표·비밀번호 통과를 이 탭에서 비운다 */
export function dropSharedLogin() {
  try { for (const k of Object.keys(sessionStorage)) if (LOGIN_KEYS.includes(k) || /^gm_(guard_tokens|admin_session_ok|update_resume)/.test(k)) sessionStorage.removeItem(k); }
  catch (e) { console.warn('[공용 PC] 로그인 흔적을 지우지 못함', e && e.name); }
}
/**
 * 공용 PC 에서 앱이 열릴 때 — 새로 고침(앱 업데이트 포함)이면 로그인해 있던 이름, 아니면 ''.
 *   검수원을 바꾸는 화면(#/login)에서 새로 고친 것이면 되살리지 않는다(다음 사람이 앞 사람으로 들어가지 않게).
 *   새로 고침이 아니면(새 창 · 브라우저가 닫힌 탭을 되살려 sessionStorage 까지 되돌려 놓은 경우) 남은 로그인 흔적과 비밀번호 표를 지운다.
 */
export function sharedResumeName() {
  try {
    const nav = performance.getEntriesByType('navigation')[0];
    if (nav && nav.type === 'reload' && !/^#\/login/.test(window.location.hash)) return sessionStorage.getItem(ACTIVE_KEY) || '';
  } catch (e) { console.warn('[공용 PC] 로그인 이름을 읽지 못함 — 로그인 화면으로', e && e.name); }
  dropSharedLogin();
  return '';
}
