// 주간조·야간조 한 벌(4.79) — 서버 시각 기준 근무조 판정, 주야 구분 없는 배(OBWH·RZOR), 호기 보유 키(항차+호기+조)가 쓰는 조 비교를 여기서만 한다(순수 모듈 — 선박 성질표 shipPolicyCore.js 말고는 다른 파일을 부르지 않는다).
//
//  검수사 2026-11-08 —
//   «방법은 로그인 하고 선박을 선택하면 야간조 입니까 주간조 입니까를 물어 선택하게 해야 겠습니다.»
//   «만약 야간조인데 지금 접속해 있다면 그인원은 보기만 하러 온것입니다» · «반대로 주간조인데 야간에 접속해있어도 조회만 하는 인원입니다»
//   «연태obwh 일조 rzor» (연태 OBWH · 일조 RZOR 는 주야간이 따로 없다 — 조를 묻지 않고 시간 제한도 두지 않는다)
//  근무 시각(검수사 2026-11-11 «근무시간은 이미 몇번씩 이야기 했습니다» — 주간 08:00~17:30 · 야간 19:00~익일 06:30, utils.currentShift 와 같은 경계 한 벌). 교대 사이(06:30~08:00 · 17:30~19:00)는 다가오는 조로 본다. 한국 시각, 서버 시각 기준(기기 시계는 믿지 않는다).

//  주야 구분 없는 배 코드 한 곳 — 연태(OBWH)·일조(RZOR) + 일조 대체 카페리 SMYA(앞 판 utils.NO_SHIFT_SHIPS 3.0-01 그대로 옮김, 브리핑·갱 배분의 shipHasShifts 와 같은 목록).
//  항차 키는 OBWH_2690W 꼴이라 앞 코드로 읽는다(utils.isFerry1700Ship 과 같은 읽기).
import { shipCodesWith, shipFlag } from './shipPolicyCore.js';   // ★ 일괄수리(2026-11-10): 목록은 선박 성질표(SHIP_FLAGS.noShift)에서 만든다 — shipPolicyCore 는 import 가 없는 순수 모듈이다
export const NO_SHIFT_SHIPS = shipCodesWith('noShift');   // OBWH · RZOR · SMYA
export const DAY_FROM_MIN = 390;   // 06:30 — 야간조 끝(이때부터 다가오는 주간조)
export const DAY_TO_MIN = 1050;    // 17:30 — 주간조 끝(이때부터 다가오는 야간조)

/** 항차 키(OBWH_2690W) 또는 info.vsl 로 읽은 배 코드(대문자). */
export function shipCodeOfKey(key, info) {
  return String((info && info.vsl) || String(key || '').split('_')[0] || '').trim().toUpperCase();
}
/** 주간·야간 구분이 없는 배인가 — 조를 묻지 않고 시간 제한도 두지 않는다. */
export function isNoShiftShip(info, key = '') {
  return NO_SHIFT_SHIPS.includes(shipCodeOfKey(key, info));
}

let _offset = 0;   // 서버 시각 − 기기 시각(ms). Firebase .info/serverTimeOffset 이 도착하면 firebase.js 가 세운다. 못 받았으면 0(기기 시계).
export function setServerOffset(ms) { _offset = Number.isFinite(Number(ms)) ? Number(ms) : 0; }
export function serverOffset() { return _offset; }
/** 서버 기준 지금(ms). */
export function serverNow() { return Date.now() + _offset; }

/** 그 시각(ms)의 근무조 — 'day'(주간 08:00~17:30, 교대 사이 06:30~08:00 포함) | 'night'(야간 19:00~익일 06:30, 교대 사이 17:30~19:00 포함). */
export function shiftAt(ms) {
  const d = new Date((Number(ms) || 0) + 9 * 3600 * 1000);
  const mm = d.getUTCHours() * 60 + d.getUTCMinutes();
  return (mm >= DAY_FROM_MIN && mm < DAY_TO_MIN) ? 'day' : 'night';
}
export function nowShift() { return shiftAt(serverNow()); }   // utils.currentShift(08:00~17:30·19:00~06:30 객체)와 이름·뜻이 다르다 — 이쪽은 로그인 조 선택용 두 갈래 문자열
export function shiftLabel(s) { return s === 'day' ? '주간조' : s === 'night' ? '야간조' : ''; }
export function shiftWindowText(s) { return s === 'day' ? '08:00~17:30' : s === 'night' ? '19:00~익일 06:30' : ''; }

/** 명단 한 줄(inspectors/이름)의 근무조 — 적힌 workShift, 없으면(4.79 이전 로그인) 지정한 시각의 조로 본다. */
export function holderShiftOf(i) {
  if (i && (i.workShift === 'day' || i.workShift === 'night')) return i.workShift;
  return shiftAt(Number(i && (i.assignAt || i.lastActive || i.loginAt)) || 0);
}
/** 호기 보유 키 한 벌 — 같은 항차·같은 호기라도 조가 다르면 서로 다른 보유다. 주야 구분 없는 배는 조를 보지 않는다. */
export function holdKeyShiftOf(voyageKey, shift) {
  return isNoShiftShip(null, voyageKey) ? '' : (shift === 'day' || shift === 'night' ? shift : '');
}
export function sameHoldShift(voyageKey, a, b) {
  return holdKeyShiftOf(voyageKey, a) === holdKeyShiftOf(voyageKey, b);
}

// ── 5.43-01 02d: nlSearch.js 에서 옮겨 온 근무표 한 벌(본문 그대로 — nlSearch 는 다시 내보낸다) ──
//  ★ 일괄수리(2026-11-10): 휴게 없는 배인가 — 선박 성질표(shipPolicyCore.SHIP_FLAGS.noRest) 한 곳에서 읽는다. info 는 항차 info(vsl = 선박 코드).
export function isNoRestShip(info) {
  return !!shipFlag(info && info.vsl).noRest;
}
export const WORK_SHIFTS = {
  PCTC: [[60, 210], [240, 390], [480, 720], [780, 1050], [1140, 1440]],
  PNCT: [[60, 330], [480, 690], [780, 1050], [1140, 1410]],
};
// ── ★ 2.54 — **두 시각 사이의 «실제 일한 분».** `addWorkMinutes` 의 역이다.
//  왜 없었나 — 지금까지는 «지금부터 N분 뒤» 만 필요했다. 그런데 검수사 메모(2026-08-26)가
//  *«시작시간과 멈춤시간 재시작시간과 현재까지의 시간»* 으로 **지나간 시간**을 재라고 한다.
//  그것이 없어서 `chiefAnswers.js:243` 이 «addWorkMinutes 역산 대신 … 근사» 로 때우고 있었다.
//  ⚠ 쉬는 시간은 지어내지 않는다 — 바로 위 `WORK_SHIFTS`(검수사 확정 2026-08-13, 학습서 2-F′)를 그대로 쓴다.
//    검수사 메모의 «04시부터 06시30 08시부터» 가 바로 PCTC 의 `[240,390]`·`[480,720]` 이다.
//  ★ 일괄수리(2026-11-10): opts.noRest 가 참이면 쉬는 창을 빼지 않는다(벽시계 분) — 카페리 OBWH·RZOR 는 휴게 없이 작업한다(검수사 확정 2026-09-07, 콘앱 CT_NO_REST 와 같은 두 척 · isNoRestShip). 안 넘기면 종전 그대로.
export function workMinutesBetween(aMs, bMs, pier, opts) {
  const a = Number(aMs), b = Number(bMs);
  if (!(b > a)) return 0;
  if (opts && opts.noRest) return Math.round((b - a) / 60000);
  const wins = WORK_SHIFTS[String(pier || '').toUpperCase()] || WORK_SHIFTS.PCTC;
  let total = 0;
  const day = new Date(a); day.setHours(0, 0, 0, 0);
  //  ⚠ 하루씩 전진하며 그날의 근무 창과 [a,b] 의 교집합만 더한다.
  //    guard 는 무한 루프 방지 — 400일이면 어떤 기항보다 길다(조용히 도는 것보다 멈추는 게 낫다).
  for (let guard = 0; day.getTime() < b && guard < 400; guard++) {
    const base = day.getTime();
    for (let i = 0; i < wins.length; i++) {
      const lo = Math.max(base + wins[i][0] * 60000, a);
      const hi = Math.min(base + wins[i][1] * 60000, b);
      if (hi > lo) total += (hi - lo) / 60000;
    }
    day.setDate(day.getDate() + 1);
  }
  return Math.round(total);
}

