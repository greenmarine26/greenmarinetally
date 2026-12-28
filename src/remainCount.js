// 작업 화면의 «남은 대수» 나눔 한 벌 — 남은 합계(자동 가이드의 remaining + unassigned)를 풀·엠티·모름·시프팅으로 나누기만 하고 글자를 짓는다(새 화면·지금 화면 공용).
import { planShiftOf } from './utils.js';

const up = (x) => String(x || '').trim().toUpperCase();
const isDeck = (c) => parseInt(c.tier, 10) >= 80;

//  한 컨은 한 칸에만 — 확정 시프팅(_shift)이면 시프팅, 아니면 F 풀 · E 엠티 · 그 밖 모름. 풀·엠티·모름은 양하만. 네 칸의 합 = n(선적은 시프팅 밖은 나누지 않는다).
export function remainSplit(list, mode) {
  const out = { n: 0, full: 0, empty: 0, unknown: 0, shift: 0 };
  for (const c of list || []) {
    out.n += 1;
    if (c._shift) { out.shift += 1; continue; }
    if (mode !== 'discharge') continue;
    const fe = up(c.fe);
    if (fe === 'F') out.full += 1; else if (fe === 'E') out.empty += 1; else out.unknown += 1;
  }
  return out;
}

//  터미널 예정 시프팅인데 확정 지도에도 그 모드 완료에도 없는 컨 — 끝났는지 앱이 모른다. 합계에 섞지 않고 배 줄에만 따로 말한다.
export function planShiftLeftOf(voyage, mode, shiftSet, rest) {
  const known = new Set([...(shiftSet || [])].map(up));
  for (const cn of Object.keys(voyage?.[mode]?.completed || {})) known.add(up(cn));
  for (const c of rest || []) known.add(up(c.cn));   // 이미 남은 합계에 든 컨은 두 번 세지 않는다
  return Object.keys(planShiftOf(voyage)).filter((cn) => !known.has(up(cn))).length;
}

//  묶음 하나의 셈 — 남은 것 rest · 완료(평택분) done · 전체 = 완료 + 남은 평택분 · worked 는 시프팅까지 든 완료(«끝/없음» 판정만)
function countOf(rest, completed, mode) {
  const done = completed.filter((c) => c._ptk).length;
  return { ...remainSplit(rest, mode), done, all: done + rest.filter((c) => c._ptk).length, worked: completed.length };
}

//  tier = 지금 단(데크·홀드), ship = 배 전체. inPlace 가 없으면(장을 안 골랐으면) tier 는 null.
export function remainInfoOf({ remaining = [], unassigned = [], all = [], mode, voyage, shiftSet, inPlace = null, tier = null }) {
  const doneList = all.filter((c) => c._mode === mode && (c._ptk || c._shift) && c._comp);
  const inTier = (c) => inPlace(c) && (tier === 'deck' ? isDeck(c) : !isDeck(c));
  const rest = [...remaining, ...unassigned];
  const ship = countOf(rest, doneList, mode);
  return {
    mode, tierName: tier,
    tier: inPlace && tier ? countOf(remaining.filter(inTier), doneList.filter(inTier), mode) : null,
    ship, planShift: ship.n > 0 ? planShiftLeftOf(voyage, mode, shiftSet, rest) : 0,
  };
}

const tierKo = (t) => (t === 'hold' ? '홀드' : '데크');

//  «(15/55 내림)» — 평택분 전체가 0 이면 빈 글
export const doneTextOf = (x, mode) => (x && x.all > 0 ? `(${x.done}/${x.all} ${mode === 'loading' ? '실음' : '내림'})` : '');

//  «풀 11 · 엠티 29 · 시프팅 8» — 0 인 칸은 글자를 안 쓴다
export function splitTextOf(x, planShift = 0) {
  if (!x) return '';
  return [['풀', x.full], ['엠티', x.empty], ['모름', x.unknown], ['시프팅', x.shift], ['시프팅 예정', planShift]]
    .filter(([, n]) => n > 0).map(([k, n]) => `${k} ${n}`).join(' · ');
}

//  «이 홀드 40 남음» · «이 데크 끝» · «이 데크 없음»
export function headTextOf(label, x) {
  if (x.n > 0) return `${label} ${x.n} 남음`;
  return `${label} ${x.worked > 0 ? '끝' : '없음'}`;
}

export const tierHeadOf = (info, lead = '이 ') => (info && info.tier ? headTextOf(`${lead}${tierKo(info.tierName)}`, info.tier) : '');
export const shipHeadOf = (info) => headTextOf('배', info.ship);
