// 수석 화면에서 보던 자리 한 칸 — 탭 · 상황판 [크게] 본 배 · 끝난 배의 펼친 항차·기간·찾던 글·스크롤. «돌아오기와 찾기»와 상황판이나 «끝난 배» 새 화면을 켠 기기에서만.
import { isScreenOn } from './screenPick.js';
import { ownSlot, isPlaceShut } from './lastPlace.js';

const TTL = 12 * 3600000;
const on = () => isScreenOn('find') && (isScreenOn('board') || isScreenOn('done'));

export function readChiefSpot(name, now = Date.now()) {
  if (!name || !on()) return null;
  const s = ownSlot('chief', name);
  if (!s) return null;
  try {
    const o = JSON.parse(localStorage.getItem(s.key) || 'null');
    return o && o.by === s.by && now - (Number(o.at) || 0) <= TTL ? o : null;
  } catch (e) { return null; }
}

export function writeChiefSpot(name, patch, now = Date.now()) {
  if (!name || !on() || isPlaceShut()) return;
  const s = ownSlot('chief', name);
  if (!s) return;
  try { localStorage.setItem(s.key, JSON.stringify({ ...readChiefSpot(name, now), ...patch, by: s.by, at: now })); }
  catch (e) { console.warn('[수석 자리] 이 기기에 남기지 못했습니다', e && e.name); }
}
