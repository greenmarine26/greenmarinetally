// 콘앱 허가 기기 — 소유자가 QR·기기 번호로 콘앱을 열어 준 기기 목록(cone_allow/{기기})을 다루는 순수 함수. 관리앱 «🚪 접속 기록»·연막검사가 같이 쓴다
//   검수사 2026-12-04 «하루만 사용한 기기는 막고 가장많이 사용한 20명에게만 열수있나요?» · «새로 추가는 제가 승인한 사람만 쓸수있게 제폰 큐알로만» ·
//   «만들고 사용자 제한 문구는 … 정중한 거부 문구로 해주세요».
//   저장 구조 — cone_allow/{기기 구분 값} = { at:허가 시각, by:허가한 이름, how:'seed'|'qr'|'code'|'req'(5.42 사용 요청 승인) }. 막기는 그 칸을 지운다.
//   기기 구분 값은 검수앱·콘앱이 같이 쓰는 tallyAccessDev(accessLog.accessDeviceId) — 사람 이름과 무관한 임의 문자열이다.
//   콘앱(cone.html)의 문지기는 이 칸이 있는지만 본다. 소유자·클로드 기기(tallyAccessSkip=1)는 칸이 없어도 늘 열린다.

//  콘앱 막힌 화면의 QR 이 여는 주소 — 검수앱 #/owner/cone/{기기}. 소유자 폰에서만 [허용] 창이 뜬다(관리앱 문지기).
export const CONE_ALLOW_ROUTE = '#/owner/cone/';

/** 기기 구분 값 꼴인가 — 영문 소문자·숫자 8~24자(검수앱·콘앱이 만드는 값은 12자 안팎) */
export function isConeDevId(s) {
  return /^[a-z0-9]{8,24}$/.test(String(s || ''));
}

/** 손으로 친 기기 번호 정리 — 띄어쓰기·하이픈을 빼고 소문자로 */
export function normConeDevInput(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

/** 주소 #/owner/cone/{기기} 에서 기기 값을 꺼낸다 — 꼴이 아니면 '' */
export function coneDevFromHash(h) {
  const m = String(h || '').match(/^#\/owner\/cone\/([^/?#]+)/);
  if (!m) return '';
  let v = m[1];
  try { v = decodeURIComponent(v); } catch (e) { /* 퍼센트가 잘린 주소 — 원문 그대로 본다 */ }
  v = normConeDevInput(v);
  return isConeDevId(v) ? v : '';
}

/** 화면용 — 네 글자씩 띄운다(tt98 jeqb 7ued) */
export function fmtConeDev(d) {
  return String(d || '').replace(/(.{4})(?=.)/g, '$1 ');
}

export function coneAllowHowLabel(how) {
  if (how === 'seed') return '처음부터 연 기기(많이 쓴 기기)';   // 5.42: 열림/막힘 말로
  if (how === 'qr') return 'QR';
  if (how === 'code') return '기기인식번호';
  if (how === 'req') return '사용 요청 승인';   // 5.42
  return '열림';
}

/**
 * 허가 목록과 접속 기록을 맞대 화면 두 묶음을 낸다.
 *   allowed — 허가된 기기마다 { dev, at, how, days:쓴 날 수, last:마지막 쓴 날 } (쓴 날 많은 순 → 허가 늦은 순)
 *   waiting — 기록에는 있는데 허가가 없는 기기(소유자·클로드 기기 제외) { dev, days, last } (마지막 쓴 날 늦은 순 → 쓴 날 많은 순), 최대 limit 대
 * rows 는 fbGetAccessLog 가 돌려준 {t,d,day,…} 배열.
 */
export function coneAllowRows(allowMap, rows, limit = 10) {
  const map = allowMap && typeof allowMap === 'object' ? allowMap : {};
  const list = Array.isArray(rows) ? rows : [];
  const skip = new Set(list.filter((r) => r && r.t === 'skip' && r.d).map((r) => r.d));
  const days = {};
  for (const r of list) {
    if (!r || r.t !== 'cone' || !r.d || !r.day || skip.has(r.d)) continue;
    (days[r.d] || (days[r.d] = new Set())).add(String(r.day));
  }
  const lastOf = (d) => (days[d] ? [...days[d]].sort().pop() : '');
  const allowed = Object.keys(map)
    .filter((dev) => map[dev] && typeof map[dev] === 'object')
    .map((dev) => ({ dev, at: Number(map[dev].at) || 0, how: String(map[dev].how || ''), days: days[dev] ? days[dev].size : 0, last: lastOf(dev) }))
    .sort((a, b) => b.days - a.days || b.at - a.at || (a.dev < b.dev ? -1 : 1));
  const waiting = Object.keys(days)
    .filter((dev) => !(map[dev] && typeof map[dev] === 'object'))
    .map((dev) => ({ dev, days: days[dev].size, last: lastOf(dev) }))
    .sort((a, b) => (a.last < b.last ? 1 : a.last > b.last ? -1 : 0) || b.days - a.days || (a.dev < b.dev ? -1 : 1))
    .slice(0, Math.max(0, limit));
  return { allowed, waiting };
}
