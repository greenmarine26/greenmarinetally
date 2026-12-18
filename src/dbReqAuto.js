// 쓰던 폰이 막혔을 때 앱이 요청을 저절로 보내는 판정 한 벌(5.58-04) — 출입 번호(익명 uid)가 바뀐 폰은 검수사가 새 번호를 알 길이 없어 요청서를 다시 받아야 했다. 앱이 새 번호로 대신 알리고, 여는 것은 검수사가 관리앱에서 누를 때뿐이다.
//   검수사 2026-12-18 «이형출은 요청서를 냈고 승인 절차를 받아 사용도중 업데이트후 막힌거라» · «요청서 없이 긴급 승인하는 방법». 서버 창구·DB 규칙은 그대로(요청 칸 memo 의 표식으로만 가린다).
import { DB_REQ_NAME_RE } from './dbPass.js';
import { ACCESS_SKIP_NAMES, isSkipDevice } from './accessLog.js';
import { isSharedPc, loginStorage } from './sharedPc.js';

export const AUTO_MEMO = '[자동] 쓰던 기기가 막혀 앱이 보냄';
/** 요청 칸이 앱이 저절로 보낸 것인가(폰 화면·관리앱 목록이 같이 쓴다) */
export function isAutoReq(q) { return !!q && q.app === 'tally' && String(q.memo || '').startsWith('[자동]'); }

/** 저절로 알린 줄 옆에 보일 이 폰의 앞일 — 같은 기기 번호로 낸 다른 줄 가운데 가장 최근 것. { st, at } 또는 null(기록 없음). 기기 번호는 폰이 스스로 적는 값이라 참고일 뿐이다 */
export function beforeOf(q, rows) {
  if (!q || !q.dev) return null;
  const a = (rows || []).filter((o) => o.app === q.app && o.dev === q.dev && o.uid !== q.uid && o.at < q.at && ['ok', 'no', 'revoked'].includes(o.st)).sort((x, y) => y.at - x.at)[0];
  return a ? { st: a.st, at: a.at } : null;
}
/** 이 폰에서 마지막으로 로그인한 이름 — 지금 로그인 이름 → 이 기기의 로그인 기억(날이 지났어도). 없으면 '' */
export function lastNameHere(now = '') {
  if (now) return String(now).trim();
  try {
    const a = loginStorage().getItem('gm_login_inspector'); if (a) return a.trim();
    const v = JSON.parse(loginStorage().getItem('tallyone_me_today') || 'null');   // meToday.js 의 칸 — 거기서는 오늘 것만 쓰지만 여기서는 날이 지난 이름도 «쓰던 폰»의 증거다
    return v && v.name ? String(v.name).trim() : '';
  } catch (e) { return ''; }
}
/** 저절로 보낼 이름 — 로그인한 적 있는 개인 기기만. 공용 PC · 검수사 기기 · 클로드 · 이름을 모르는 폰은 '' (종전처럼 요청서를 쓴다) */
export function autoReqName(now = '') {
  const n = lastNameHere(now);
  return n && !isSharedPc() && !isSkipDevice() && DB_REQ_NAME_RE.test(n) && !ACCESS_SKIP_NAMES.includes(n) ? n : '';
}
