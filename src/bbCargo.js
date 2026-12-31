// BB 화물(5.67) 한 벌 — 엠티로 실은 FR 위에 벌크를 올리고 등록하면 그 FR 을 앱 전체에서 풀로 세고, 되돌리면 엠티로 돌아간다. FR 사진 표식 얹기도 여기서 한다
//   검수사 2026-12-23 «FR은 엠티로 실고 그위에 벌크를 올립니다» · «BB작업이 끝나기전까지는 엠티이고 선적후 벌크화물이 실리면 풀로 잡는게 맞습니다.»
//   저장 — voyages/{키}/{모드}/bbFull/{컨} = { on, at, by, cns:[같은 화물의 FR], hist:{ 시각:{ act:'on'|'off', at, by, photoTs? } } } · frPhoto/{컨} = { ts, by, at, kind }.
//     FR 사진 세 칸 — frShots/{컨}/{gang|side|rear|x{ts}} = { ts, by, at, kind, reg? }. 칸마다 따로 적어 두 폰이 다른 칸을 넣어도 서로 안 지운다. x{ts} 는 칸을 안 정한 사진.
//       frPhoto 는 «마지막 한 장» 그대로 함께 적는다(옛 판 폰이 읽고, 통째로 덮어써도 frShots 는 남는다). reg = 그 BB 등록의 at — 되돌리고 다시 등록하면 앞 벌크 사진은 안 센다.
//     리스트(records)·EDI(ediContainers) 밖의 칸이라 수집기 자동등록·리스트 재업로드가 그 둘을 통째로 다시 써도 남고, 자료의 원래 E 값은 한 글자도 안 바뀐다.
//   읽기 — 항차가 들어오는 자리(firebase._postVoyage · 보관 항차 읽기)와 EDI 원문을 다시 읽는 자리(utils.ediMapFromRaw)에서 컨 줄에 얹는다. 화면·통계·마감텔리·엑셀·인쇄·미르는 얹힌 fe 를 그대로 읽는다.
//   ⚠ 씰이 들어와도 풀이 되지 않는다(등록만이 풀로 바꾼다). 벌크 수는 컨 대수에 넣지 않는다.
//   ⚠ 줄에 얹는 표식 이름은 `_bbOn`(객체)이다. 자료에 저장된 `_bb`(화물 번호 1·2)·`_bbMate`(짝 번호)는 다른 값이다 — 덮지도 지우지도 않고, _bbMate 는 등록 상자가 짝을 미리 고르는 데만 읽는다.
//   ⚠ utils 와 서로 부른다(순환) — 상대 값은 함수 안에서만 쓴다(keySlots 와 같은 방식).
import { cnAliasOf, isFlatRackContainer, isValidCn } from './utils.js';

const _cn = (x) => String(x == null ? '' : x).trim().toUpperCase();
const _list = (x) => (Array.isArray(x) ? x : x && typeof x === 'object' ? Object.values(x) : []).map(_cn).filter(Boolean);
const _full = (v) => v !== undefined && v !== null && v !== '';
/** 저장된 묶음(같은 화물에 쓴 FR) 컨번호 — RTDB 가 배열을 객체로 줄 수 있어 여기서 편다. */
export const bbCnsOf = (m) => _list(m && m.cns);

/** 이 방향에서 지금 BB 로 등록된 컨 → 기록. 컨번호가 바뀐 컨(5.38-01)은 새 번호로도 찾는다. */
export function bbMarksOf(sec) { return _marks(sec, 'bbFull', (m) => m.on === true); }
export function frPhotosOf(sec) { return _marks(sec, 'frPhoto', (m) => !!m.ts); }
function _marks(sec, node, live) {
  const src = sec && sec[node], out = new Map();
  if (!src || typeof src !== 'object') return out;
  for (const [k, m] of Object.entries(src)) if (m && typeof m === 'object' && live(m)) out.set(_cn(k), m);
  if (out.size) {
    const al = cnAliasOf(sec);
    for (const [k, m] of [...out]) if (al[k] && !out.has(_cn(al[k]))) out.set(_cn(al[k]), m);
  }
  return out;
}
/** FR 사진 칸 셋 — [저장 열쇠, 화면 이름, 짧은 이름]. */
export const FR_SLOTS = [['gang', '① 갱 넘을 때', '갱 넘을 때'], ['side', '② 차 위 측면', '측면'], ['rear', '③ 차 위 후면', '후면']];
const _isSlot = (k) => FR_SLOTS.some(([s]) => s === k);
/** 덜 찍은 칸의 짧은 이름들. shots 는 줄에 얹힌 fr_shots. */
export const frMissingOf = (shots) => FR_SLOTS.filter(([k]) => !(shots && shots[k])).map(([, , n]) => n);
//  칸 안 정한 사진(옛 한 장 포함)도 함께 말한다 — 사진이 있는데 «0장 · 없음» 이라고 하지 않는다. 띠·마감 점검·사진 창 머리·컨 상세 상자가 모두 이 글을 쓴다.
export const frCountText = (shots) => {
  const m = frMissingOf(shots), n = (shots && shots.extra && shots.extra.length) || 0, loose = n ? `칸 안 정한 사진 ${n}장` : '';
  if (!m.length) return loose ? `3장 · ${loose}` : '3장';
  if (loose && m.length === 3) return `${loose} · ${m.join(' · ')} 칸은 비어 있음`;
  return `3장 중 ${3 - m.length}장 · ${m.join(' · ')} 없음${loose ? ` · ${loose}` : ''}`;
};
/** 컨 → { gang?, side?, rear?, extra:[칸 안 정한 사진] }. 사진마다 { ts, by, at, kind, reg?, id(저장 열쇠), k(저장된 컨번호) }. */
export function frShotViewsOf(sec) {
  const out = new Map();
  if (!sec || (!sec.frShots && !sec.frPhoto)) return out;
  const al = cnAliasOf(sec), now = (k) => _cn(al[_cn(k)] || k), regs = _marks(sec, 'bbFull', () => true);
  const raw = new Map(), at = (cn) => { if (!raw.has(cn)) raw.set(cn, new Map()); return raw.get(cn); };
  const nodes = Object.entries(sec.frShots || {}).sort(([a], [b]) => (now(a) === _cn(a) ? 1 : 0) - (now(b) === _cn(b) ? 1 : 0));   // 새 번호 칸이 옛 번호 칸을 덮는다
  for (const [k, node] of nodes) {
    for (const [id, m] of Object.entries(node || {})) {
      if (!m || !m.ts) continue;
      const cn = now(k), reg = m.kind === 'bb' && m.reg && regs.get(cn);
      if (reg && reg.at && reg.at !== m.reg) continue;
      at(cn).set(id, { ...m, id, k: _cn(k) });
    }
  }
  //  옛 판이 적은 한 장(frPhoto 만 있는 것)은 칸 안 정한 사진으로 보인다.
  for (const [cn, m] of frPhotosOf(sec)) {
    const have = at(cn);
    if (![...have.values()].some((x) => x.ts === m.ts)) have.set(`x${m.ts}`, { ...m, id: `x${m.ts}`, k: cn });
  }
  for (const [cn, have] of raw) {
    const v = { extra: [] }, seen = new Set();
    for (const [s] of FR_SLOTS) if (have.has(s)) { v[s] = have.get(s); seen.add(v[s].ts); }
    for (const [id, x] of have) if (!_isSlot(id) && !seen.has(x.ts)) { seen.add(x.ts); v.extra.push(x); }
    v.extra.sort((a, b) => a.ts - b.ts);
    if (seen.size) out.set(cn, v);
  }
  return out;
}
/** 사진 ts 를 칸 to 로 옮길 때 적을 것 — { 저장컨/열쇠: 값|null }. 그 칸에 사진이 있으면 서로 바꾼다. 옮길 것이 없으면 null. */
export function frArrange(cn0, view, ts, to) {
  const cn = _cn(cn0);
  if (!view || !_isSlot(to)) return null;
  const src = FR_SLOTS.map(([s]) => view[s]).concat(view.extra || []).find((x) => x && x.ts === ts);
  if (!src || src.id === to) return null;
  const strip = ({ id, k, ...m }) => m, target = view[to], out = {};
  for (const x of [src, target]) if (x && x.k !== cn) out[`${x.k}/${x.id}`] = null;
  out[`${cn}/${to}`] = strip(src);
  if (_isSlot(src.id)) out[`${cn}/${src.id}`] = target ? strip(target) : null;
  else { out[`${cn}/${src.id}`] = null; if (target) out[`${cn}/x${target.ts}`] = strip(target); }
  return out;
}
export const isBbFull = (c) => !!(c && c._bbOn);

//  씰은 FR 마다 하나 — 엠티일 때 엠티실 칸에 적은 씰이 풀로 바뀐 뒤 «실 미입력» 으로 보이지 않게 실번호 자리에도 보인다(네 자 이상 — 리스트가 자동으로 채운 한 글자 표식은 아니다).
const _sealOf = (c) => { const e = String((c && c.eseal) || '').trim(); return e.length >= 4 && !_full(c.sl) ? e : ''; };

//  파서가 엠티 FR 에 찍는 «42PE» 는 엠티 표식이라 풀이 된 줄에는 42P1 로 얹는다 — 화면 글자·선적 EDI·ASC·엑셀이 같은 값을 본다.
const _fullIso = (iso) => String(iso || '').trim().toUpperCase().replace(/^(\d{2})PE$/, '$1P1');

/** 얹은 것을 걷어 낸 원래 줄. 규격·씰은 얹은 값이 그대로일 때만 되돌린다(그 사이 새 자료·사람이 고친 값은 지킨다). */
export function bbUnrow(c) {
  if (!c || (!c._bbOn && !c._frp)) return c;
  const { _bbOn: b, _frp, ...o } = c;
  if (b) {
    if (b.had) o.fe = b.fe0; else delete o.fe;
    if (b.iso0 !== undefined && o.iso === _fullIso(b.iso0)) o.iso = b.iso0;
    if (b.seal && o.sl === b.seal) { if (b.sl0 === undefined) delete o.sl; else o.sl = b.sl0; }
  }
  if (_frp) { delete o.fr_photo_ts; delete o.fr_photo_by; delete o.fr_shots; }
  return o;
}
/** 줄 지도에서 얹은 것을 걷는다 — DB 에 줄을 통째로 쓰는 함수가 입구에서 부른다. 얹힌 줄이 없으면 받은 지도 그대로. */
export function bbPlainRows(map) {
  if (!map || typeof map !== 'object') return map;
  let out = null;
  for (const k of Object.keys(map)) { const c = map[k]; if (c && (c._bbOn || c._frp)) (out = out || { ...map })[k] = bbUnrow(c); }
  return out || map;
}
/** 컨 줄 하나에 등록·사진 표식을 얹는다(이미 얹힌 줄이면 걷고 다시 — 되돌린 등록도 바로 따라간다). */
export function bbRow(c0, mark, photo, shots) {
  const c = bbUnrow(c0);
  if (!c || (!mark && !photo && !shots)) return c;
  const o = { ...c };
  if (mark) {
    const seal = _sealOf(c);
    o._bbOn = { at: mark.at || 0, by: mark.by || '', cns: bbCnsOf(mark), had: c.fe !== undefined, fe0: c.fe === undefined ? '' : c.fe, ...(_fullIso(c.iso) !== String(c.iso || '').trim().toUpperCase() ? { iso0: c.iso } : {}), ...(seal ? { seal, ...(c.sl !== undefined ? { sl0: c.sl } : {}) } : {}) };
    o.fe = 'F';
    if (o._bbOn.iso0 !== undefined) o.iso = _fullIso(c.iso);
    if (seal) o.sl = seal;
  }
  if (photo) { o._frp = 1; o.fr_photo_ts = photo.ts; o.fr_photo_by = photo.by || ''; }
  if (shots) { o._frp = 1; o.fr_shots = shots; }
  return o;
}
/** 컨 지도(번호 → 줄)에 얹는다. 표식이 없으면 받은 지도 그대로. */
export function bbRows(map, sec) {
  const M = bbMarksOf(sec), P = frPhotosOf(sec), S = frShotViewsOf(sec);
  if (!map || typeof map !== 'object') return map;
  if (!M.size && !P.size && !S.size) return bbPlainRows(map);   // 등록이 없는데 줄에 표식이 박혀 있으면(얹힌 줄이 저장된 적이 있으면) 걷는다
  let out = null;
  for (const [k, c] of Object.entries(map)) {
    if (!c || typeof c !== 'object') continue;
    const cn = _cn(c.cn || k), m = M.get(cn), p = P.get(cn), s = S.get(cn);
    if (m || p || s || c._bbOn || c._frp) (out = out || { ...map })[k] = bbRow(c, m, p, s);
  }
  return out || map;
}
/** 컨 상세처럼 줄을 쥐고 있는 화면용 — 지금 항차의 등록 상태로 그 줄을 다시 맞춘다. */
export function bbLive(c, sec) {
  if (!c || !c.cn || !sec) return c;
  const m = bbMarksOf(sec).get(_cn(c.cn)), p = frPhotosOf(sec).get(_cn(c.cn)), s = frShotViewsOf(sec).get(_cn(c.cn));
  return m || p || s || c._bbOn || c._frp ? bbRow(c, m, p, s) : c;
}
const _mapSecs = (voyage, fn) => {
  if (!voyage || typeof voyage !== 'object') return voyage;
  let out = voyage;
  for (const mode of ['discharge', 'loading']) {
    const sec = out[mode]; if (!sec || typeof sec !== 'object') continue;
    const n = fn(sec); if (n !== sec) out = { ...out, [mode]: n };
  }
  return out;
};
/** 항차 한 벌에 얹는다(메모리만 — DB 는 그대로). 등록도 사진도 없는 항차는 같은 객체 그대로. */
export function foldBbCargo(voyage) {
  return _mapSecs(voyage, (sec) => {
    const e = bbRows(sec.ediContainers, sec), r = bbRows(sec.records, sec);
    return e === sec.ediContainers && r === sec.records ? sec : { ...sec, ...(e ? { ediContainers: e } : {}), ...(r ? { records: r } : {}) };
  });
}
/** 보관(archive)처럼 DB 에 다시 쓰기 전에 걷어 낸다(utils.restoreStaleRawEdi 가 부른다). */
export function unfoldBbCargo(voyage) {
  return _mapSecs(voyage, (sec) => {
    let n = sec;
    for (const part of ['ediContainers', 'records']) {
      const out = bbPlainRows(sec[part]);
      if (out !== sec[part]) n = { ...n, [part]: out };
    }
    return n;
  });
}

/** 한 컨의 합친 줄(FR 판정·고르기용) — EDI 가 먼저, 빈 칸은 리스트, 사람이 고른 규격(iso_pick)은 리스트. */
export function frRowOf(sec, cn0) {
  const cn = _cn(cn0), e = (sec && sec.ediContainers && sec.ediContainers[cn]) || null, r = (sec && sec.records && sec.records[cn]) || null;
  if (!e && !r) return null;
  const o = { ...(r || {}) };
  for (const [k, v] of Object.entries(e || {})) if (_full(v) && !(v === false && o[k] === true)) o[k] = v;
  if (r && r.iso_pick && r.iso) { o.iso = r.iso; o.fr = r.fr === true; o.iso_pick = r.iso_pick; }
  return { ...o, cn };
}
/** 자료에 적힌 짝(_bbMate) 중 지금 고를 수 있는 컨 — 등록 상자가 미리 골라 둔다(뺄 수 있다). 없으면 빈 목록. */
export function bbMatesOf(sec, cn0) {
  const r = frRowOf(sec, cn0), want = new Set(String((r && r._bbMate) || '').split(/[\s,;·]+/).map(_cn).filter(Boolean));
  return want.size ? bbPartnersOf(sec, cn0).map((c) => c.cn).filter((cn) => want.has(cn)) : [];
}
/** 같은 화물에 함께 쓴 FR 로 고를 수 있는 컨 — 그 방향의 다른 엠티 FR(번호 있는 것). */
export function bbPartnersOf(sec, cn0) {
  const me = _cn(cn0), out = [];
  for (const k of new Set([...Object.keys((sec && sec.ediContainers) || {}), ...Object.keys((sec && sec.records) || {})])) {
    if (_cn(k) === me || !isValidCn(k)) continue;
    const c = bbLive(frRowOf(sec, k), sec);
    if (c && !c._bbOn && String(c.fe || '').toUpperCase() === 'E' && isFlatRackContainer(c)) out.push(c);
  }
  return out.sort((a, b) => a.cn.localeCompare(b.cn));
}
