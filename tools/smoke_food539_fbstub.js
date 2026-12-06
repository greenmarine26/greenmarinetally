// 5.40 맛집 렌더 연막검사용 firebase 대역 — 읽기는 window.__FOOD(고정본), 쓰기는 부른 횟수만 센다(실 Firebase 에 닿지 않는다).
import { foodPatchClean } from '../src/foodEditKeys.js';
const w = (name) => async (...a) => { window.__fbWrites = window.__fbWrites || []; window.__fbWrites.push([name, ...a]); return true; };
export function fbFoodListen(cb) {
  const v = window.__FOOD || {};
  window.__foodCb = cb;   // 5.41: 수정 저장 뒤 구독자를 다시 깨운다(실 DB 의 onValue 처럼)
  cb(Object.fromEntries(Object.entries(v).filter(([k]) => !k.startsWith('_'))));
  return () => {};
}
export const fbAddFoodSpot = w('add');
export const fbDeleteFoodSpot = w('delete');
// 5.41 수정 저장 대역 — 부른 것을 남기고, 실 firebase.js 처럼 문지기(foodPatchClean)를 거쳐 window.__FOOD 의 그 식당에 칸만 덮어쓴다(update 와 같은 꼴) · 없는 식당이면 false.
export async function fbEditFoodSpot(id, patch) {
  window.__fbWrites = window.__fbWrites || []; window.__fbWrites.push(['edit', id, patch]);
  const v = window.__FOOD || {};
  if (!v[id] || typeof v[id] !== 'object') return false;
  window.__FOOD = { ...v, [id]: { ...v[id], ...JSON.parse(JSON.stringify(foodPatchClean(patch))) } };
  if (window.__foodCb) window.__foodCb(Object.fromEntries(Object.entries(window.__FOOD).filter(([k]) => !k.startsWith('_'))));
  return true;
}
export const fbRateFoodSpot = w('rate');
export const fbCommentFoodSpot = w('comment');
export const fbSeedFoodSpotsOnce = async () => true;   // 시드 주입은 고정본에 이미 표식(_seeded)이 있는 것으로 본다
