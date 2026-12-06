// 맛집 수첩 수정 칸 목록과 수정 저장 문지기 — foodSpots.js(화면 판정)와 firebase.js(저장 통로)가 같이 쓰는 한 벌(5.41).
//   firebase.js 는 본체 번들에 들어가므로 시드 자료가 든 foodSpots.js 를 끌어들이지 않게 이 작은 파일만 가져간다.

// 수정 창이 고치는 칸 — 이 밖의 칸(ratings·comments·addedBy·ts·checkedAt·status)은 수정 저장이 건드리지 않는다.
export const FOOD_EDIT_KEYS = ['name', 'cat', 'tel', 'area', 'hours', 'menu', 'tags', 'note'];

// 수정 저장 문지기 — 고칠 수 있는 칸(FOOD_EDIT_KEYS)과 editedBy·editedAt 만 남긴다. 다른 칸(별점·한줄평·등록자 …)이 섞여 오면 버린다.
export function foodPatchClean(patch) {
  const p = patch && typeof patch === 'object' && !Array.isArray(patch) ? patch : {};
  const out = {};
  for (const k of [...FOOD_EDIT_KEYS, 'editedBy', 'editedAt']) if (k in p && p[k] !== undefined) out[k] = p[k];
  return out;
}
