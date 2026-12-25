// [되돌리기] 가 가리키는 컨 — 따로 기억하지 않고 완료 기록에서 읽는다(설계 5절). 새로고침·화면 바꿈에도 이어진다.
import { isAutoDone } from '../utils.js';

export const UNDO_KEEP_MS = 10 * 60000;   // 그 뒤는 그림 칸을 눌러 취소한다

//  내가 가장 늦게 확인한 컨(같은 시각이면 같이 — 트윈 두 대). floorAt 은 마지막으로 취소한 것의 시각이고 그보다 앞으로는 넘어가지 않는다.
export function lastDoneOf(rows, inspector, now, floorAt = 0, mode) {
  if (!inspector) return [];
  let best = 0, out = [];
  for (const c of rows || []) {
    const r = c && c._comp;
    if (!r || (mode && c._mode !== mode) || r.by !== inspector || isAutoDone(r) || r._bundleOf || r.flag === 'missing' || c.flag === 'missing') continue;
    const at = Number(r.at) || 0;
    if (!at || at < floorAt || now - at > UNDO_KEEP_MS) continue;
    if (at > best) { best = at; out = [c]; } else if (at === best) out.push(c);
  }
  return out.sort((a, b) => (parseInt(a.bay, 10) || 0) - (parseInt(b.bay, 10) || 0));   // 트윈의 앞 = 번호가 작은 베이(배의 앞쪽)
}

//  취소한 시각은 화면을 바꿔도 남게 여기 둔다(배·모드·사람마다)
const floors = new Map();
export const floorOf = (key) => floors.get(key) || 0;
export const setFloor = (key, at) => { if (at > floorOf(key)) floors.set(key, at); };
