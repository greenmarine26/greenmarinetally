// 관리자가 등록 없이 «보기만» 하는 호기 — 화면 메모리 한 벌. 저장소·DB·기기 호기(gm_equip_no)에는 적지 않는다.
//   도우미 번들(작업 선택·서버 모듈을 싣는 것)에도 들어가므로 화면 라이브러리와 서버 모듈을 부르지 않는다.
let _v = null, _why = '';
const _subs = new Set();
const _tell = () => _subs.forEach((f) => f());
export const viewCraneNow = () => (_v ? _v.equip : '');
export const viewCraneShip = () => (_v ? _v.voyageKey : '');
export function setViewCrane(voyageKey, equip) {
  if (!voyageKey || !equip) return;
  if (_v && _v.voyageKey === voyageKey && _v.equip === equip) return;
  _v = { voyageKey, equip }; _why = ''; _tell();
}
/** why 'reg' = 등록·이름·조가 바뀌어 끝남(화면이 옛 자리로 되돌리지 않아도 되는 때를 가린다). */
export function clearViewCrane(why = '') { if (!_v) return; _v = null; _why = why; _tell(); }
export const viewCraneEndWhy = () => _why;
export function subscribeViewCrane(f) { _subs.add(f); return () => _subs.delete(f); }
