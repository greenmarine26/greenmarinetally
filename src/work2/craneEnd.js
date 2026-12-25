// 남은 컨이 어느 호기 것인가 — 터미널(또는 동방) 호기별 남은 수 한 벌만 믿는다(설계 4절). 모르면 null 이고 지어내지 않는다.
import { crewCraneNo, isCraneNo, qcRowsOf } from '../utils.js';

const FRESH_MS = 30 * 60000;   // termFinishedCranesOf 와 같은 문턱

//  info 의 호기 표 → {src:'term'|'qc', at, rows:[{no, disDone, disRest, lodDone, lodRest}]} · 없으면 null
export function craneRestOf(info) {
  const ts = info && info.termStat;
  const num = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.round(n) : 0; };
  if (ts && ts.gc && typeof ts.gc === 'object') {
    const rows = [];
    for (const [k, g] of Object.entries(ts.gc)) {
      const no = crewCraneNo(k);
      if (!g || typeof g !== 'object' || !isCraneNo(no)) continue;
      const r = { no, disRest: num(g.disRest), lodRest: num(g.lodRest), disDone: Math.max(0, num(g.disTot) - num(g.disRest)), lodDone: Math.max(0, num(g.lodTot) - num(g.lodRest)) };
      if (r.disRest + r.lodRest + r.disDone + r.lodDone > 0) rows.push(r);
    }
    if (rows.length) return { src: 'term', at: Number(ts.at) || 0, rows };
  }
  const rows = qcRowsOf(info && info.qcWork).filter((q) => isCraneNo(q.no));
  return rows.length ? { src: 'qc', at: 0, rows } : null;
}

//  내 호기 몫이 끝났는가 — {mine:true|false|null, others:['2호기']}. 표가 낡았거나(터미널 30분) 앱의 남은 수와 안 맞으면 모른다.
export function mineEndOf({ info, mode, equipNo, restN, now }) {
  const unknown = { mine: null, others: [] };
  const t = craneRestOf(info);
  if (!t || !equipNo || !(restN > 0)) return unknown;
  if (t.src === 'term' && !(t.at > 0 && now - t.at <= FRESH_MS)) return unknown;
  const restOf = (r) => (mode === 'loading' ? r.lodRest : r.disRest);
  const doneOf = (r) => (mode === 'loading' ? r.lodDone : r.disDone);
  const sum = t.rows.reduce((a, r) => a + restOf(r), 0);
  if (Math.abs(sum - restN) > Math.max(5, restN * 0.1)) return unknown;
  const me = t.rows.find((r) => r.no === equipNo);
  if (!me) return unknown;
  const others = t.rows.filter((r) => r.no !== equipNo && restOf(r) > 0).map((r) => `${r.no}호기`);
  if (restOf(me) > 0) return { mine: false, others };
  return doneOf(me) > 0 && others.length ? { mine: true, others } : unknown;
}
