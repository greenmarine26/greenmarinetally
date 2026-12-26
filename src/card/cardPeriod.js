// 연말 인사 카드의 기간 — 지금 뜰 카드가 있는가만 본다. 본체가 이것만 들고, 카드 부품(판정·화면)은 때가 맞는 로그인에서만 받는다.
const kst = (y, m, d) => Date.UTC(y, m - 1, d, -9);   // 한국 시각 그날 00:00 — 기기 시각대와 상관없다
export const PERIODS = {
  bye2026: { from: kst(2026, 12, 26), to: kst(2027, 1, 1) },    // 12/31 23:59:59 까지
  new2027: { from: kst(2027, 1, 1), to: kst(2027, 1, 16) },     // 1/15 23:59:59 까지
};

/** 지금 뜰 카드 — 없으면 '' */
export function cardIdAt(ms) {
  return Object.keys(PERIODS).find((id) => ms >= PERIODS[id].from && ms < PERIODS[id].to) || '';
}
