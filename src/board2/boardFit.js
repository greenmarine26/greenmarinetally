// 수석 상황판 새 화면의 치수 — 창 안쪽 높이·배 목록 폭·척수로 배 칸 높이, 글자 크기, 넘칠 때 뺄 것을 정한다. 순수 함수(설계 3-1 · 3-2 · 3-3).
const GAP = 8;
//  배 칸 높이의 바닥. 네 척부터는 낮춘다 — 낮은 창(1280×600)에서도 네 척이 스크롤 없이 다 보이게.
export const rowFloorOf = (ships) => (ships >= 4 ? 104 : 120);
//  네 척 · 낮은 칸(창 높이 800 안팎 아래) — 경고 줄을 따로 두지 않고 맨 밑 줄에 붙여 그 높이를 가운데 글에 돌려준다.
export const isShortFour = (rowH, ships) => ships >= 4 && rowH < 160;
export function headHeightOf(innerH) { return innerH >= 860 ? 72 : 60; }
//  banner = 오프라인·공지 띠 높이. 5척부터는 4척 높이로 두고 목록 안에서 스크롤한다.
export function rowHeightOf({ innerH, ships, banner = 0 }) {
  const k = Math.max(1, Math.min(ships, 4));
  const next = ships >= 3 ? 48 + GAP : 0;
  return Math.max(rowFloorOf(k), Math.floor((innerH - headHeightOf(innerH) - 2 * GAP - banner - next - GAP * (k - 1)) / k));
}
//  폭 — craneW(n, stopped): 일하는 호기 n 칸이 나눠 갖는 한 칸 폭. 멈춘 칸은 84.
export function colsOf(boxW) {
  //  900 아래(옆 칸을 연 좁은 창)는 가운데를 폭에 맞춰 줄여 호기 칸 자리를 남긴다.
  const [left, mid] = boxW < 900 ? [128, Math.max(168, Math.min(230, Math.round(boxW * 0.27)))] : boxW >= 1800 ? [210, 560] : boxW >= 1500 ? [210, 500] : boxW >= 1200 ? [180, 400] : [150, 320];
  return { left, mid, craneW: (n, stopped = 0) => Math.floor((boxW - left - mid - 18 - 6 * (n + stopped) - 84 * stopped) / Math.max(1, n)) };
}
export function typeOf(rowH, tile) {
  const t = tile === 'picture' ? (rowH >= 600 ? [64, 64, 12, 30, 26] : [48, 48, 10, 26, 22])
    : rowH >= 230 ? [92, 72, 12, 40, 24] : rowH >= 180 ? [64, 56, 10, 36, 22] : rowH >= 150 ? [56, 48, 8, 30, 20] : [44, 38, 6, 28, 18];
  return { num1: t[0], num2: t[1], bar: t[2], name: t[3], foot: t[4] };
}
const SMALLER = { 92: 64, 72: 56, 64: 56, 56: 48, 48: 44, 44: 38, 38: 34 };
//  배 칸 하나가 쓰는 높이와 뺄 것. o = { rowH, ships, tile, sides(남은 수 1|2), warn, large }.
//    빼는 차례: extra(시프팅·완료 베이 줄) → eta → last60 → num(남은 수 한 단계) → names(두 명 + 외 N명) → crew(검수원 줄은 «N명»만 항차 줄에) .
export function fitOf({ rowH, ships = 1, tile = 'number', sides = 2, warn = false, large = false }) {
  const type = typeOf(rowH, tile);
  const small = large ? 16 : 13;
  const line = Math.ceil(small * 1.3);
  const warnH = warn ? (large ? 30 : 26) : 0;
  const drop = [];
  let num = sides > 1 ? type.num2 : type.num1;
  const has = { extra: ships < 4, eta: true, last60: true, crew: true };
  if (ships >= 4) drop.push('extra');
  const used = () => {
    const nameH = Math.ceil(type.name * 1.1);
    const subH = line + (has.crew ? line : 0);
    const numH = num + 4 + type.bar;
    const tail = (has.last60 ? line : 0) + (has.extra ? line : 0);
    const footH = Math.ceil(type.foot * 1.2);
    const body = tile === 'picture' ? nameH + subH + sides * numH + tail : Math.max(nameH + subH, numH + tail);
    return 6 + warnH + body + footH;
  };
  const steps = [
    ['extra', () => { has.extra = false; }],
    ['eta', () => {}],   // 같은 줄의 뒤쪽이라 높이는 그대로
    ['last60', () => { has.last60 = false; }],
    ['num', () => { if (warn) num = SMALLER[num] || num; }],
    ['names', () => {}],
    ['crew', () => { has.crew = false; }],
  ];
  for (const [name, f] of steps) {
    if (used() <= rowH) break;
    if (name === 'num' && !warn) continue;
    f();
    if (!drop.includes(name)) drop.push(name);
  }
  return { type, num, drop, used: used() };
}
export function boardFit({ innerH, boxW, ships, banner = 0, warn = false, large = false, sides = 2, focused = false }) {
  const n = focused ? 1 : ships;
  const rowH = rowHeightOf({ innerH, ships: n, banner });
  const tile = n <= 2 ? 'picture' : 'number';
  return { headH: headHeightOf(innerH), rowH, visible: Math.min(n, 4), scroll: n > 4, nextLine: n >= 3, tile, cols: colsOf(boxW), ...fitOf({ rowH, ships: n, tile, sides, warn, large }) };
}
