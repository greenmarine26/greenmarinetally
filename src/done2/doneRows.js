// «끝난 배» 표 셈 — ships(선박별 보관 기록)와 마감 색인(tally_pending)으로 줄을 만들고 묶음·기간·찾기·누적을 낸다. 순수 함수(React·firebase 없음).
const DAY = 24 * 3600000;
const KST = 9 * 3600000;
/** 색인(tally_pending)이 생기기 전 — 이 때보다 앞서 보관한 항차는 «만들기 전». */
export const TALLY_INDEX_SINCE = Date.parse('2026-08-05T00:00:00+09:00');
const ALIAS = { ATRP: 'ATPR', DONGJINCONTINENTAL: 'DJCT' };
const up = (s) => String(s || '').trim().toUpperCase();
export const squash = (s) => up(s).replace(/[\s\-_/]/g, '');
export const shipAbbrOf = (voyageKey) => { const a = up(String(voyageKey).split('_')[0]); return ALIAS[a] || a; };

function voyTextOf(key, v) {
  const kv = key.split('_').slice(1).join('_'), vd = up(v.voy_d), vl = up(v.voy_l);
  if (vd && vl && vd !== vl) return `${vd}/${vl}`;
  return kv || vd || vl || v.voy || key;
}

/** 같은 항차 두 줄 — 늦게 보관한 줄, 같으면 대수 합이 큰 줄, 그래도 같으면 열쇠 차례로 앞. */
const better = (a, b) => (a.at !== b.at ? a.at > b.at : a.sum !== b.sum ? a.sum > b.sum : a.shipKey < b.shipKey);

function stateOf(r, pend, pendRead, live, now) {
  const lv = live && live[r.key];
  if (lv) return { state: 'open', stateText: lv.info && lv.info.restoredAt ? '작업 중으로 돌림' : '지금 열려 있음' };
  if (pend && pend.tallyMadeAt) return { state: 'made', stateText: '' };
  //  색인이 생기기 전 줄은 색인을 못 읽었어도 단추를 두지 않는다 — 누르면 배·항차 없는 색인 줄이 생긴다.
  if (r.at < TALLY_INDEX_SINCE) return { state: 'before', stateText: '만들기 전' };
  if (pendRead && !pend) return { state: 'noindex', stateText: '색인에 없음' };
  return { state: 'todo', stateText: '' };
}

/** pending — fbListTallyPending 의 목록. 아직 못 읽었으면 null. cache(Map) 를 주면 값이 같은 줄은 앞의 객체를 돌려준다. */
export function buildDoneRows({ ships, pending = null, live = {}, now = Date.now(), cache = null }) {
  const pendRead = Array.isArray(pending);
  const pend = new Map((pending || []).map((p) => [p.voyageKey, p]));
  const best = new Map();
  for (const [shipKey, s] of Object.entries(ships || {})) {
    for (const [key, v] of Object.entries((s && s.voyages) || {})) {
      if (!v) continue;
      const dis = Number(v.discharge_ptk) || 0, lod = Number(v.loading_ptk) || 0;
      if (!(dis > 0 || lod > 0)) continue;
      //  보관한 적 없이(completed_at 없음) 지금 열려 있는 항차 — EDI 를 손으로 올린 배가 끝난 배로 뜨지 않게.
      if (!v.completed_at && live && live[key]) continue;
      const c = { key, shipKey, v, dis, lod, sum: dis + lod, at: Number(v.completed_at || v.analyzed_at) || 0 };
      const cur = best.get(key);
      if (!cur || better(c, cur)) best.set(key, c);
    }
  }
  for (const p of pend.values()) {
    if (best.has(p.voyageKey)) continue;
    best.set(p.voyageKey, { key: p.voyageKey, shipKey: '', v: { voy_d: p.voy_d, voy_l: p.voy_l, vsl: p.vsl }, dis: null, lod: null, at: Number(p.archivedAt) || 0 });
  }
  const rows = [];
  for (const c of best.values()) {
    const p = pend.get(c.key);
    const st = stateOf(c, p, pendRead, live, now);
    const madeAt = (p && p.tallyMadeAt) || 0;
    const fresh = st.state === 'todo' && pendRead && now - c.at <= 7 * DAY;
    const ship = shipAbbrOf(c.key), voy = voyTextOf(c.key, c.v);
    const sig = [c.shipKey, c.key, voy, c.dis, c.lod, c.at, madeAt, st.state, st.stateText, fresh].join('|');
    const old = cache && cache.get(c.key);
    if (old && old.sig === sig) { rows.push(old); continue; }
    const v = c.v;
    const row = {
      sig, key: c.key, shipKey: c.shipKey, ship, voy, dis: c.dis, lod: c.lod, at: c.at, madeAt, fresh, ...st,
      vsl: v.vsl || (p && p.vsl) || ship, voyD: v.voy_d || '', voyL: v.voy_l || '', imo: String(v.imo || ''), vslFull: v.vslFull || '', callsign: v.callsign || '',
      search: [ship, c.key.split('_')[0], c.key, voy, `${ship}${c.key.split('_').slice(1).join('_')}`, `${ship}${v.voy_d || ''}`, `${ship}${v.voy_l || ''}`, v.voy_d, v.voy_l, v.vslFull, v.imo, v.callsign, c.shipKey].map(squash).filter(Boolean).join('|'),
    };
    if (cache) cache.set(c.key, row);
    rows.push(row);
  }
  rows.sort((a, b) => b.at - a.at || a.key.localeCompare(b.key));
  return { rows, ships: groupByShip(rows), counts: { rows: rows.length, ships: new Set(rows.map((r) => r.ship)).size } };
}

export function groupByShip(rows) {
  const m = new Map();
  for (const r of rows) { if (!m.has(r.ship)) m.set(r.ship, []); m.get(r.ship).push(r); }
  return m;
}

const kst = (ts) => new Date(ts + KST);
const monthOf = (ts) => `${kst(ts).getUTCFullYear()}-${String(kst(ts).getUTCMonth() + 1).padStart(2, '0')}`;

/** 기간 단추 — 지난 7일 · 달 여섯까지 · 그 앞(한 달뿐이면 그 달 이름). */
export function periodsOf(rows, now = Date.now()) {
  const thisYear = kst(now).getUTCFullYear();
  const label = (m) => { const [y, mm] = m.split('-').map(Number); return y === thisYear ? `${mm}월` : `${y % 100}년 ${mm}월`; };
  const n = new Map();
  for (const r of rows) if (r.at) n.set(monthOf(r.at), (n.get(monthOf(r.at)) || 0) + 1);
  const months = [...n.keys()].sort().reverse();
  const out = [{ id: '7d', label: '지난 7일', n: rows.filter((r) => r.at >= now - 7 * DAY).length }];
  for (const m of months.slice(0, 6)) out.push({ id: m, label: label(m), n: n.get(m) });
  const rest = months.slice(6);
  const older = rows.filter((r) => !r.at || rest.includes(monthOf(r.at))).length;
  if (older) out.push({ id: 'older', label: rest.length === 1 ? label(rest[0]) : '더 앞', n: older, months: months.slice(0, 6) });
  return out;
}

export function inPeriod(rows, periods, id, now = Date.now()) {
  if (id === '7d') return rows.filter((r) => r.at >= now - 7 * DAY);
  if (id === 'older') { const shown = (periods.find((p) => p.id === 'older') || {}).months || []; return rows.filter((r) => !r.at || !shown.includes(monthOf(r.at))); }
  return rows.filter((r) => r.at && monthOf(r.at) === id);
}

/** 낱말이 둘이면 둘 다 맞는 줄만. */
export function findRows(rows, query) {
  const words = String(query || '').split(/\s+/).map(squash).filter(Boolean);
  return words.length ? rows.filter((r) => words.every((w) => r.search.includes(w))) : rows;
}

/** 누적 한 줄 — 찾은 줄이 모두 한 배이고 친 글이 그 배의 약자·IMO·이름일 때만. */
export function shipTotalOf(found, query) {
  const q = squash(query);
  if (!q || !found.length || found.some((r) => r.ship !== found[0].ship)) return null;
  const named = q === found[0].ship || found.some((r) => q === squash(r.imo) || q === squash(r.vslFull) || q === squash(r.key.split('_')[0]));
  return named ? { ship: found[0].ship, n: found.length, dis: found.reduce((s, r) => s + (r.dis || 0), 0), lod: found.reduce((s, r) => s + (r.lod || 0), 0) } : null;
}

/** 목록의 상태 글 — 못 읽음과 없음을 같은 글로 적지 않는다. */
export function loadText(status) {
  return status === 'loading' ? '끝난 배 목록을 받는 중입니다.'
    : status === 'slow' ? '아직 못 받았습니다. 신호를 확인하세요.'
    : status === 'fail' ? '목록을 읽지 못했습니다.'
    : status === 'empty' ? '끝난 배가 없습니다.' : '';
}
