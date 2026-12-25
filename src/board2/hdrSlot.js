// 새 머리줄이 앱 머리(Header)에게 «여기에 그려라» 하고 빈 자리를 알려 주는 통로 — 놓기·거두기·구독 셋뿐이다. 자리가 없으면 Header 는 지금 머리를 그대로 그린다.
let slot = null;
const subs = new Set();

export const getHdrSlot = () => slot;

/** ref 로 바로 쓴다. 붙으면 그 요소, 떨어지면 null. */
export function setHdrSlot(el) {
  if (slot === (el || null)) return;
  slot = el || null;
  for (const fn of [...subs]) fn();
}

export function subscribeHdrSlot(fn) {
  subs.add(fn);
  return () => { subs.delete(fn); };
}
