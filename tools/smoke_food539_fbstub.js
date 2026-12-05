// 5.40 맛집 렌더 연막검사용 firebase 대역 — 읽기는 window.__FOOD(고정본), 쓰기는 부른 횟수만 센다(실 Firebase 에 닿지 않는다).
const w = (name) => async (...a) => { window.__fbWrites = window.__fbWrites || []; window.__fbWrites.push([name, ...a]); return true; };
export function fbFoodListen(cb) {
  const v = window.__FOOD || {};
  cb(Object.fromEntries(Object.entries(v).filter(([k]) => !k.startsWith('_'))));
  return () => {};
}
export const fbAddFoodSpot = w('add');
export const fbDeleteFoodSpot = w('delete');
export const fbRateFoodSpot = w('rate');
export const fbCommentFoodSpot = w('comment');
export const fbSeedFoodSpotsOnce = async () => true;   // 시드 주입은 고정본에 이미 표식(_seeded)이 있는 것으로 본다
