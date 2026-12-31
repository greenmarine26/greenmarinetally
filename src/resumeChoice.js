// 이어서 열 때의 역할·배·호기·조(5.73) — 오늘 기억이 같은 배면 그것을 그대로, 없으면(자정을 넘김) 이 폰의 마지막 자리 사본으로 만든다. 로그인 화면의 큰 단추와 새 판 뒤 자동 재로그인이 같이 쓴다.
import { readWorkChoice, reshiftChoice, isAdminUser, isShiftExempt } from './workChoice.js';
import { isExecOnly } from './staffList.js';
import { isNoShiftShip, shiftAt, serverNow } from './workShift.js';
import { equipPickOf, laterEquip } from './utils.js';

export function choiceForResume(p, now = serverNow()) {
  if (!p || !p.name || !p.choice) return null;
  const n = p.name, c = p.choice;
  if (isExecOnly(n) && !isAdminUser(n)) return { name: n, mode: 'view' };
  if (c.mode === 'admin') return isAdminUser(n) ? { name: n, mode: 'admin' } : null;
  if (c.mode === 'view' && !c.offShift) return { name: n, mode: 'view' };
  //  이어 열기는 역할을 올리지 않는다 — 오늘 고른 기억이 있으면 배가 달라도 그 역할을 따른다(조회만이면 조회만).
  const r = readWorkChoice(n);
  if (r && r.mode === 'view' && !r.offShift) return { name: n, mode: 'view' };
  if (r && r.mode === 'admin') return isAdminUser(n) ? { name: n, mode: 'admin' } : null;
  if (r && r.voyageKey === c.voyageKey) {
    const q = reshiftChoice(r, now);
    return q.mode === 'work' && q.shift && isShiftExempt(n) ? { ...q, shift: shiftAt(now) } : q;   // 조를 안 묻는 사람은 잇는 때의 조
  }
  const shift = isNoShiftShip(null, c.voyageKey) ? '' : isShiftExempt(n) ? shiftAt(now) : (c.shift || '');
  return reshiftChoice({ name: n, mode: c.mode, voyageKey: c.voyageKey, offShift: !!c.offShift, shift,
    equip: c.mode === 'work' ? laterEquip(equipPickOf(c.voyageKey, n), c.equip, p.at) : '' }, now);
}
