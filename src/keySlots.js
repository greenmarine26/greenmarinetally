// 키자리(홀드 싱글자리에 늘 실려 다니는 20피트 빈 컨 — 자료에 없는 컨) 한 벌 — 배별 칸 표 · 열린 키자리 · 바로 위 컨 · 자료에 없는 번호 · 키자리 의심 판정과 안내 글
//  ★ 5.64 (검수사 2026-12-22 «빈컨이 계속 실려 있습니다. 플랜을 보면 홀드에 빈자리가 있습니다. 싱글자리 키자리라고 불리는곳이죠 실제로는 그곳에 컨이 있습니다» ·
//    «다른컨이 내려 오면 바로 키자리에 있는컨이라 내려서는 안된다는 신호를 줘야 합니다» · «즉 리스트에 없는컨이 나온다고 해서 MFN대상이 아닐수 있다는 것입니다» ·
//    «선사의 지시없이는 아무도 못내립니다. 그곳에 선적이나 풀컨양하일때는 리스트에 포함되어 있을것입니다. 그게 아니면 다시 실어 놔야 합니다» ·
//    «그리고 저희도 같은 표기를 합니다. 빈곳으로 놓으면 선적시 잘못 기록할수도 있습니다. 양하EDI에 양하대상에 그곳이 없을때에는 선적플랜에 그곳을 막아 놓습니다.»).
//  규칙 — ① 키자리는 검수사가 배별로 알려 준 칸만(아래 표). 다른 배는 추정하지 않는다. ② 그 칸에 자료로 컨이 있으면 이번 항차에서는 보통 칸이다.
//    ③ 선적에서 그 칸은 막힌 칸이다 — 고를 수 없고 저장도 안 된다. 풀리는 길은 둘뿐 — 양하 EDI 에 그 칸 컨이 있음(평택분이면 내리고 빈다 · 통과화물이면 그 컨 자리) · 선적 자료가 그 칸에 컨을 계획함.
//       검수원·수석이 고른 자리(bay_actual·bay_assign·수석 플랜 확정·수동 시프팅 표기)는 푸는 근거가 아니다. 확정·예외 단추 없음. 화면·대수·저장·인쇄가 모두 이 파일만 부른다(판정 한 벌).
//  ⚠ utils 와 서로 부른다(순환) — 상대 값을 함수 안에서만 쓴다(모듈을 읽는 시점에 쓰지 않는다 · tallyReport 와 같은 방식).
import { effectivePos, normalizeBay, unitCnNorm, isListOriginRecord, rawEdiByCnOf, cnAliasOf, shiftManualOf } from './utils.js';
import { sizeLenKnown } from './tallyReport.js';

//  배별 키자리(베이-줄-단). 배가 늘면 여기 한 줄만 더한다. names·callsign·imo 는 배 코드가 없이 온 항차를 알아보는 이름표다.
export const KEY_SLOTS = {
  OBWH: {
    names: ['OCEAN BLUE WHALE'], callsign: 'D5MO4', imo: '9790139',
    slots: ['07-03-02', '07-04-02', '07-05-04', '07-06-04', '11-05-02', '11-06-02', '11-07-04', '11-08-04', '15-07-02', '15-08-02'],
  },
};

//  안내 글 한 벌(화면 글에 콜론을 쓰지 않는다)
export const KEY_BELOW_TEXT = '🔑 이 아래는 키자리 컨입니다. 내리지 마세요.';
export const KEY_BELOW_SAY = '아래는 키자리입니다. 내리지 마세요';
export const KEY_UNKNOWN_TEXT = '자료에 없는 번호입니다. 번호를 다시 보고, 맞으면 키자리 컨일 수 있습니다. 내리지 마세요. 이미 내렸으면 다시 실어 놓으세요.';
export const KEY_UNKNOWN_SAY = '자료에 없는 번호입니다. 키자리 컨일 수 있습니다. 내리지 마세요';
export const KEY_EXTRA_BLOCK_TEXT = '키자리 컨입니다. 다시 실어 놓으세요. 선사 지시로 내리는 컨이면 리스트에 들어옵니다.';
export const KEY_LOAD_BLOCK_TEXT = '키자리라 막아 놓은 칸입니다. 선사 지시로 싣는 컨이면 선적 자료에 들어옵니다.';
export const KEY_DOUBT_TAG = '키자리인지 확인';
export const keySuspectText = (n) => `키자리 의심 ${n}대 — 다시 실어야 합니다`;

const _up = (v) => String(v == null ? '' : v).trim().toUpperCase();
const _p2 = (v) => { const n = parseInt(v, 10); return Number.isFinite(n) ? String(n).padStart(2, '0') : ''; };
const _slotKey = (b, r, t) => `${_p2(b)}-${_p2(r)}-${_p2(t)}`;
const _EMPTY = Object.freeze([]);

//  항차 전부 — 양하 묶음만 받은 길(진행 숫자·미르)은 구독 손질(utils.attachCatosPlanToSec)이 묶음에 이어 둔 항차를 본다. 선적·시프팅 자료를 모른 채 «자료에 없다» 고 하지 않게.
function _voyOf(v) {
  if (!v || typeof v !== 'object') return null;
  return v._keyVoy || (!v.info && v.discharge && v.discharge._voyAll) || v;
}
/** 이 항차 배의 키자리 표 줄(없으면 null) — 배 코드(항차 키·info.vsl) 또는 이름·호출부호·IMO 가 표와 같을 때만. */
export function keyShipOf(voyage) {
  const v = _voyOf(voyage); if (!v) return null;
  const i = v.info || {};
  const code = [String(v.key || '').split('_')[0], i.vsl].map(_up).find((x) => x && Object.prototype.hasOwnProperty.call(KEY_SLOTS, x));
  if (code) return KEY_SLOTS[code];
  const names = [i.vsl, i.vslFull].map((x) => _up(x).replace(/\s+/g, ' ')).filter(Boolean);
  const cs = _up(i.callsign), imo = _up(i.imo).replace(/^IMO\s*/, '');
  return Object.values(KEY_SLOTS).find((s) => names.some((n) => s.names.includes(n)) || (cs && cs === s.callsign) || (imo && imo === s.imo)) || null;
}

//  검수원이 컨 상세에서 고친 칸만 든 행은 자료(리스트·EDI)가 아니다 — firebase.fbUpdateRecordField 는 EDI 에 없던 컨을 고치면 자리·_slotKey 없는 EDI 행까지 새로 만든다.
const _isListRow = (r) => {
  if (!r || typeof r !== 'object') return false;
  if (r._source || r._customs || r.iso_carrier !== undefined || r.iso_customs !== undefined) return true;
  const o = { ...r };
  for (const f of Object.keys(r.edits || {})) if (!r[`${f}_orig`]) delete o[f];
  if (r.sl_orig === '') delete o.sl;
  if (r.iso_pick && !r.iso_orig) delete o.iso;
  if (r.pod_pick && r.pod_pick !== 'mail' && !r.pod_orig) delete o.pod;
  return isListOriginRecord(o);
};
const _isEdiRow = (c) => !!(c && typeof c === 'object' && (c._slotKey || c.bay || c.iso_edi || c._virtualFromList || c._virtualFromPlan));

/** 이번 항차 자료(양하·선적 EDI 와 원문 — 통과화물 포함 · 리스트 · 시프팅 목록 · 터미널 양하·선적 계획 · X-RAY 리스트 · 본선 잔류 지시 · 검산 틀려 뺀 리스트 번호 …)에 나오는 컨번호 집합(다듬은 번호). */
export function knownCnsOf(voyage) {
  const v = _voyOf(voyage) || {}, out = new Set();
  const add = (k) => { const c = unitCnNorm(k); if (c && !c.startsWith('_')) out.add(c); };
  const addKeys = (o) => { if (o && typeof o === 'object') for (const [k, x] of Object.entries(o)) { add(k); if (x && typeof x === 'object' && x.cn) add(x.cn); } };
  for (const m of ['discharge', 'loading']) {
    const s = v[m]; if (!s || typeof s !== 'object') continue;
    for (const [k, c] of Object.entries(s.ediContainers || {})) if (_isEdiRow(c)) { add(c.cn || k); add(c.prevCn); }
    for (const [k, r] of Object.entries(s.records || {})) if (_isListRow(r)) { add(r.cn || k); add(r.prevCn); }
    addKeys(rawEdiByCnOf(s)); addKeys(s._otherPortRows); addKeys(s._cnFoldRows); addKeys(s.ckBad); addKeys(s.xrayList);
    for (const o of Object.keys(cnAliasOf(s))) add(o);
  }
  addKeys(v.restowList); addKeys(v.keepOnboard); addKeys(shiftManualOf(v));
  if (v.catosPlan) { addKeys(v.catosPlan.dis); addKeys(v.catosPlan.load); addKeys(v.catosPlan.shift); }   // 터미널 양하 계획(번호 → 자리)도 자료다
  if (v.termPlan) addKeys(v.termPlan.load);
  const i = v.info || {}, fc = i.forecast || {};
  for (const a of [fc.luggageCns, fc.urgentCns]) if (Array.isArray(a)) a.forEach(add);
  const cr = i.amend && i.amend.cancelReq;
  if (cr && typeof cr === 'object') (Array.isArray(cr) ? cr : Object.entries(cr).map(([k, x]) => (typeof x === 'string' ? x : k))).forEach(add);
  return out;
}

//  자료가 말하는 자리 전부 — { cn, bay, row, tier, dis } (짝수 베이 40피트는 앞뒤 홀수 칸도 덮는다 — 아래 _covers).
const _covers = (bay, slotBay) => { const b = parseInt(bay, 10), s = parseInt(slotBay, 10); return b === s || (b % 2 === 0 && Math.abs(b - s) === 1); };
const _posDigits = (p) => { const m = /^0?(\d{2})(\d{2})(\d{2})$/.exec(String(p == null ? '' : p).trim()); return m ? { bay: m[1], row: m[2], tier: m[3] } : null; };
//    검수원·수석이 앱에서 고른 자리는 자료가 아니다 — 자리를 옮긴 기록은 처음 자리(bay_orig)를, 수석이 확정한 선적 플랜은 EDI 원래 자리(bay_edi0)를 본다. 실제 자리(bay_actual)·정한 자리(bay_assign)·수동 시프팅 표기는 보지 않는다.
const _has0 = (x) => x !== undefined && x !== null;
const _recPos = (r) => (_has0(r.bay_orig) ? { bay: r.bay_orig, row: r.row_orig, tier: r.tier_orig } : r);
const _ediPos = (c) => (_has0(c.bay_edi0) ? { bay: c.bay_edi0, row: c.row_edi0, tier: c.tier_edi0 } : c);
function _cellsOf(v) {
  const out = [];
  const put = (cn, p, dis) => { if (p && p.bay && p.row && p.tier && !String(p.bay).startsWith('__')) out.push({ cn: unitCnNorm(cn), bay: p.bay, row: _p2(p.row), tier: _p2(p.tier), dis }); };
  for (const m of ['discharge', 'loading']) {
    const s = v[m]; if (!s || typeof s !== 'object') continue; const dis = m === 'discharge';
    for (const [k, c] of Object.entries(s.ediContainers || {})) if (c) put(c.cn || k, _ediPos(c), dis);
    for (const [k, c] of Object.entries(rawEdiByCnOf(s))) if (c) put(c.cn || k, c, dis);
    for (const [k, r] of Object.entries(s.records || {})) if (r && typeof r === 'object') put(r.cn || k, _recPos(r), dis);
  }
  const cp = v.catosPlan || {};
  for (const src of [cp.load, v.termPlan && v.termPlan.load]) for (const [cn, x] of Object.entries(src || {})) put(cn, _posDigits(x && typeof x === 'object' ? x.to : x), false);
  for (const src of [cp.shift, v.restowList]) for (const [cn, x] of Object.entries(src || {})) if (x && typeof x === 'object') { put(cn, _posDigits(x.from), true); put(cn, _posDigits(x.to), false); }
  return out;
}

/** 이번 항차에 «비어 있는»(자료에 컨이 없는) 키자리와 그 바로 위 컨.
 *  반환 { slots:[{key,bay,row,tier}], byKey:Map(key→slot), above:Map(컨번호→[키자리]) } — 키자리가 없는 배·모두 보통 칸이면 slots 가 빈 배열.
 *  바로 위 — 그 줄 홀드에서 키자리 위로 가장 낮은 단에 있는 양하 쪽 컨(통과화물 포함 · 실제 자리가 있으면 실제 자리). */
export function keySlotInfoOf(voyage) {
  const ship = keyShipOf(voyage);
  const res = { slots: _EMPTY, byKey: new Map(), above: new Map() };
  if (!ship) return res;
  const v = _voyOf(voyage), cells = _cellsOf(v);
  const slots = ship.slots.map((k) => { const [bay, row, tier] = k.split('-'); return { key: k, bay, row, tier }; })
    .filter((s) => !cells.some((c) => c.row === s.row && c.tier === s.tier && _covers(c.bay, s.bay)));
  if (!slots.length) return res;
  res.slots = slots; for (const s of slots) res.byKey.set(s.key, s);
  const d = v.discharge || {}, recs = d.records || {}, raw = rawEdiByCnOf(d), edi = d.ediContainers || {};
  const by = new Map();
  for (const [src, noRec] of [[raw, false], [edi, false], [recs, true]]) for (const [k, c] of Object.entries(src || {})) {
    if (!c || typeof c !== 'object') continue;
    const cn = unitCnNorm(c.cn || k); if (!cn || cn.startsWith('_')) continue;
    const base = by.get(cn) || {};
    by.set(cn, noRec ? { ...c, ...(base.bay ? { bay: base.bay, row: base.row, tier: base.tier } : {}) } : { ...base, bay: c.bay || base.bay, row: c.row || base.row, tier: c.tier || base.tier });
  }
  for (const s of slots) {
    let low = 99, on = [];
    for (const [cn, c] of by) {
      const p = effectivePos(c); if (p.inStorage || !p.bay || _p2(p.row) !== s.row || !_covers(p.bay, s.bay)) continue;
      const t = parseInt(p.tier, 10); if (!(t > parseInt(s.tier, 10) && t < 80)) continue;
      if (t < low) { low = t; on = [cn]; } else if (t === low) on.push(cn);
    }
    for (const cn of on) res.above.set(cn, [...(res.above.get(cn) || []), s]);
  }
  return res;
}
/** 이 컨(들 — 트윈이면 둘 다) 바로 아래의 키자리 목록. info 는 keySlotInfoOf 결과(화면이 한 번만 센다) 또는 항차. */
export function keyBelowOf(infoOrVoyage, cns) {
  const info = infoOrVoyage && infoOrVoyage.above instanceof Map ? infoOrVoyage : keySlotInfoOf(infoOrVoyage);
  const seen = new Map();
  for (const c of [].concat(cns || [])) for (const s of info.above.get(unitCnNorm(c && c.cn ? c.cn : c)) || []) seen.set(s.key, s);
  return [...seen.values()];
}
/** 이 칸이 막힌 키자리인가(짝수 베이면 앞뒤 홀수 칸을 덮는지까지). 맞으면 그 칸, 아니면 null. 선적에서 맞으면 고르지도 저장하지도 못한다. */
export function keySlotAt(info, bay, row, tier) {
  if (!info || !info.slots || !info.slots.length || !bay) return null;
  return info.slots.find((s) => s.row === _p2(row) && s.tier === _p2(tier) && _covers(normalizeBay(bay), s.bay)) || null;
}

/** 저장 문지기가 항차를 읽기 전에 거르는 빠른 물음 — 배와 칸만 보아 키자리 표에 있는가(자료는 안 본다). */
export function keyCellMaybe(voyageKey, bay, row, tier) {
  const ship = keyShipOf({ key: voyageKey }); if (!ship || !bay) return false;
  const r = _p2(row), t = _p2(tier), b = normalizeBay(bay);
  return ship.slots.some((k) => { const [kb, kr, kt] = k.split('-'); return kr === r && kt === t && _covers(b, kb); });
}
/** 자리 창의 칸 목록(utils.buildSlotUniverse 결과)에 막힌 키자리를 표시한다(key:true). addAll 이면 목록에 없던 키자리도 넣어 «키» 로 보인다(20피트 칸 목록). 키자리가 없으면 받은 목록 그대로. */
export function markKeyCells(uni, info, addAll = false) {
  if (!info || !info.slots || !info.slots.length) return uni;
  const out = {};
  for (const [b, list] of Object.entries(uni || {})) out[b] = list.map((s) => (keySlotAt(info, s.bay, s.row, s.tier) ? { ...s, key: true } : s));
  if (addAll) for (const k of info.slots) {
    const b = String(parseInt(k.bay, 10));
    if (!(out[b] || []).some((s) => s.row === k.row && s.tier === k.tier)) out[b] = [...(out[b] || []), { bay: b, row: k.row, tier: k.tier, key: true }];
  }
  return out;
}
/** 앱에서 키자리로 고른 자리만 걷어 낸 기록(실제 자리·정한 자리·옮긴 기록 자리). 걷을 것이 없으면 받은 기록 그대로. */
export function stripKeyPos(rec, info) {
  if (!rec || typeof rec !== 'object' || !info || !info.slots || !info.slots.length) return rec;
  const at = (b, r, t) => !!(b && !String(b).startsWith('__') && keySlotAt(info, b, r, t));
  let out = rec;
  const drop = (fs) => { out = { ...out }; for (const f of fs) delete out[f]; };
  if (at(rec.bay_actual, rec.row_actual, rec.tier_actual)) drop(['bay_actual', 'row_actual', 'tier_actual', 'actual_at', 'actual_by', '_pos_src']);
  if (at(rec.bay_assign, rec.row_assign, rec.tier_assign)) drop(['bay_assign', 'row_assign', 'tier_assign', 'assign_at', 'assign_by']);
  if (_has0(rec.bay_orig) && at(rec.bay, rec.row, rec.tier)) out = { ...out, bay: rec.bay_orig, row: rec.row_orig, tier: rec.tier_orig };
  return out;
}
/** 들어오는 자리 문지기(선적) — 아직 안 실은 컨에 키자리가 적혀 있으면 그 자리만 가린다. 자동 가이드·트윈 짝·남은 수·베이 그림이 그 컨을 막힌 칸으로 보내지 않게.
 *  원래 기록은 _keyPosHeld 에 들고 있다가 보관 때 되돌린다(DB 는 안 바꾼다). 이미 실은 컨의 기록은 그대로 보인다(사람이 자리를 다시 고른다). */
export function foldKeyPos(voyage) {
  const v = _restoreKeyPos(voyage), sec = v && v.loading;
  if (!sec || typeof sec !== 'object' || !keyShipOf(v)) return v;
  const ship = keyShipOf(v), done = sec.completed || {};
  const maybe = (b, r, t) => b && ship.slots.some((k) => { const [kb, kr, kt] = k.split('-'); return kr === _p2(r) && kt === _p2(t) && _covers(b, kb); });
  const plan = Object.entries(sec.ediContainers || {}).filter(([, c]) => c && typeof c === 'object' && _has0(c.bay_edi0) && maybe(c.bay, c.row, c.tier));   // 수석이 확정 플랜으로 키자리에 놓은 것
  const cand = Object.entries(sec.records || {}).filter(([cn, r]) => r && typeof r === 'object' && !_isDone(done[cn])
    && (maybe(r.bay_actual, r.row_actual, r.tier_actual) || maybe(r.bay_assign, r.row_assign, r.tier_assign) || (_has0(r.bay_orig) && maybe(r.bay, r.row, r.tier))));
  if (!cand.length && !plan.length) return v;
  const info = keySlotInfoOf(v), held = {}, recs = { ...(sec.records || {}) }, heldE = {}, edi = { ...(sec.ediContainers || {}) };
  for (const [cn, r] of cand) { const s = stripKeyPos(r, info); if (s !== r) { held[cn] = r; recs[cn] = s; } }
  for (const [cn, c] of plan) if (keySlotAt(info, c.bay, c.row, c.tier)) { heldE[cn] = c; edi[cn] = { ...c, bay: c.bay_edi0, row: c.row_edi0, tier: c.tier_edi0 }; }
  const nR = Object.keys(held).length, nE = Object.keys(heldE).length;
  return nR || nE ? { ...v, loading: { ...sec, ...(nR ? { records: recs, _keyPosHeld: held } : {}), ...(nE ? { ediContainers: edi, _keyPlanHeld: heldE } : {}) } } : v;
}
function _restoreKeyPos(voyage) {
  const l = voyage && voyage.loading;
  if (!l || (!l._keyPosHeld && !l._keyPlanHeld)) return voyage;
  const { _keyPosHeld, _keyPlanHeld, ...sec } = l;
  return { ...voyage, loading: { ...sec, ...(_keyPosHeld ? { records: { ...(sec.records || {}), ..._keyPosHeld } } : {}), ...(_keyPlanHeld ? { ediContainers: { ...(sec.ediContainers || {}), ..._keyPlanHeld } } : {}) } };
}

const _has = (v) => v !== undefined && v !== null && String(v).trim() !== '';
const _feOf = (v) => { const s = _up(v); return /^(E|MT|M|EMPTY|공)$/.test(s) ? 'E' : /^(F|FULL|L|적)$/.test(s) ? 'F' : ''; };
//  규격·풀/공 — 터미널·앱이 준 칸을 모두 본다. 서로 다르면 모르는 것으로 둔다(추측 금지).
//    실자료(2026-12 보관본) 완료 기록(src term)·termSeen 은 시각·호기뿐이고, 규격은 mfnList(iso·fe)·앱 초과 기록(size·fe)에만 있다. termWork 는 fe·op(규격 칸 없음 — 오면 읽는다).
function _specOf(cn, rows) {
  const L = new Set(), F = new Set(); let iso = '';
  for (const r of rows) {
    if (!r || typeof r !== 'object') continue;
    const sz = String(r.size || '').match(/^(20|40|45)/);
    const len = sz ? sz[1] : _has(r.iso) || _has(r.tp) ? sizeLenKnown({ iso: r.iso, tp: r.tp, cn }) : '';
    if (len) L.add(len);
    if (_has(r.iso) && !iso) iso = String(r.iso);
    const f = _feOf(r.fe); if (f) F.add(f);
  }
  return { len: L.size === 1 ? [...L][0] : '', fe: F.size === 1 ? [...F][0] : '', iso };
}
const _isDone = (w) => !!w && !(typeof w === 'object' && w.flag === 'missing');
/** 자료에 없는데 내린 것으로 온 컨을 가른다 — { suspects: Map(컨번호→{cn,iso,fe,at,equip}), doubts: Set(컨번호) }.
 *  suspects 20피트·공으로 확인 — 키자리 의심(대수·MFN·추가분·신고·마감텔리 어디에도 안 든다). doubts 규격·풀/공을 모름 — 종전대로 세고 꼬리표만.
 *  내렸다는 근거 — 완료 기록(누락 아님) · 터미널 실적(시각 있는 것) · 터미널이 본 기록 · 앱 초과 기록 · 수집기가 완료에 쓰지 않고 보류한 컨(liveHold — 이 배 자료에 없는 컨이 오는 자리). */
export function keySuspectsOf(voyage) {
  const res = { suspects: new Map(), doubts: new Set() };
  if (!keyShipOf(voyage)) return res;
  const v = _voyOf(voyage), d = voyage.discharge || v.discharge || {};
  const held = d._keyHeld || {}, hc = held.completed || {}, ht = held.termWork || {}, hx = held.extras || {};
  const comp = { ...(d.completed || {}), ...hc }, tw = { ...(d.termWork || {}), ...ht }, ex = { ...(d.extras || {}), ...hx }, seen = d.termSeen || {};
  const lh = d.liveHold && typeof d.liveHold === 'object' && !d.liveHold.whole && d.liveHold.cns && typeof d.liveHold.cns === 'object' ? d.liveHold.cns : {};
  const edi = d.ediContainers || {}, recs = d.records || {};
  const cand = new Map();
  const put = (k, w) => {
    const cn = unitCnNorm(k);
    if (!/^[A-Z]{4}\d{7}$/.test(cn) || (_isEdiRow(edi[cn]) || _isListRow(recs[cn]))) return;   // 흔한 길 — 자료에 있으면 바로 끝
    if (!cand.has(cn)) cand.set(cn, []);
    if (w && typeof w === 'object') cand.get(cn).push(w);
  };
  for (const [k, w] of Object.entries(comp)) if (_isDone(w)) put(k, w);
  for (const [k, w] of Object.entries(tw)) if (w && (typeof w !== 'object' || w.at)) put(k, w);
  for (const [k, w] of Object.entries(ex)) if (_isDone(w)) put(k, w);
  for (const [k, w] of Object.entries(seen)) if (w && _isDone(comp[k] === undefined ? true : comp[k])) put(k, w);
  for (const [k, w] of Object.entries(lh)) if (w) put(k, w);
  if (!cand.size) return res;
  if (!keySlotInfoOf(voyage).slots.length) return res;   // 이번 항차 키자리가 모두 보통 칸이면 키자리 컨일 수 없다
  const known = knownCnsOf(voyage);
  const mf = (d.mfnList && d.mfnList.items) || {};
  for (const [cn, ws] of cand) {
    if (known.has(cn)) continue;
    const sp = _specOf(cn, [...ws, tw[cn], mf[cn], recs[cn]]);
    if (sp.len === '20' && sp.fe === 'E') {
      const w = ws.find((x) => x.at) || {};
      res.suspects.set(cn, { cn, iso: sp.iso || '', fe: 'E', at: Number(w.at) || 0, equip: String((ws.find((x) => x.equip) || {}).equip || '') });
    } else if (!((sp.len && sp.len !== '20') || sp.fe === 'F')) res.doubts.add(cn);
  }
  return res;
}
/** 들어오는 자리 문지기 — 키자리 의심 컨의 완료·실적·초과 기록을 대수에서 가린다(_keyHeld 에 들고 있다가 보관 때 restoreKeySuspects 가 되돌린다 · DB 는 안 바꾼다).
 *  completed 를 바로 세는 화면(완료 목록·마감 점검·갱별 보고·미르)이 모두 같은 답을 보게 한다. 의심이 없으면 받은 항차 그대로(같은 객체). */
export function foldKeySuspects(voyage) {
  const v = foldKeyPos(restoreKeySuspects(voyage));   // 선적의 막힌 칸 자리 가리기도 같은 문지기에서
  if (!v || typeof v !== 'object' || !v.discharge) return v;
  const S = keySuspectsOf(v).suspects; if (!S.size) return v;
  const sec = { ...v.discharge }, held = {};
  for (const f of ['completed', 'termWork', 'extras']) {
    if (!sec[f] || typeof sec[f] !== 'object') continue;
    const keep = {}, hid = {};
    for (const [k, w] of Object.entries(sec[f])) (S.has(unitCnNorm(k)) && w && !(w.flag === 'missing') ? hid : keep)[k] = w;
    if (Object.keys(hid).length) { sec[f] = keep; held[f] = hid; }
  }
  return Object.keys(held).length ? { ...v, discharge: { ...sec, _keyHeld: held } } : v;
}
/** 보관 때 가린 것을 모두 되돌린다(완료·실적·초과 기록과 선적 자리 기록). */
export function restoreKeySuspects(voyage0) {
  const voyage = _restoreKeyPos(voyage0);
  const d = voyage && voyage.discharge, h = d && d._keyHeld;
  if (!h) return voyage;
  const { _keyHeld, ...sec } = d;
  for (const f of Object.keys(h)) sec[f] = { ...(sec[f] || {}), ...h[f] };
  return { ...voyage, discharge: sec };
}

/** 조회에 친 말이 «이번 항차 어느 자료에도 없는 번호» 인가 — 끝 4자리 · 숫자부 7자리 · 전체 번호를 다 쳤을 때만(치는 도중 5~6자리는 조용히).
 *  키자리가 열린 배에서만. q 는 친 글, digits 는 말에서 뽑은 끝 4자리(있으면). */
export function keyUnknownOf(voyage, q, digits = '') { return keyUnknownKind(voyage, q, digits) === 'unknown'; }
/** 같은 물음의 답 — 'unknown'(빨간 안내) · 'doubt'(자료엔 없고 내린 것으로 왔는데 규격·풀/공을 몰라 «키자리인지 확인» 까지만) · ''(조용히).
 *  앱이 이미 세고 있는 컨(완료·초과 기록·MFN 목록 — 키자리 의심만 뺀다)도 조용하다. 의심·초과 막기가 보는 «자료에 있음»(knownCnsOf)은 넓히지 않는다. */
export function keyUnknownKind(voyage, q, digits = '') {
  if (!keyShipOf(voyage)) return '';
  const s = _up(q).replace(/[\s-]/g, '');
  const full = /^[A-Z]{4}\d{7}$/.test(s) ? s : '', num = /^(\d{4}|\d{7})$/.test(s) ? s : (!full && !/^\d+$/.test(s) && /^\d{4}$/.test(String(digits || '')) ? String(digits) : '');
  if (!full && !num) return '';
  if (!keySlotInfoOf(voyage).slots.length) return '';
  const known = knownCnsOf(voyage);
  const hit = (set) => { if (full) return set.has(full); for (const cn of set) if (cn.endsWith(num)) return true; return false; };
  if (hit(known)) return '';
  const { suspects, doubts } = keySuspectsOf(voyage), d = voyage.discharge || (_voyOf(voyage) || {}).discharge || {}, counted = new Set();
  const add = (o) => { for (const [k, w] of Object.entries(o || {})) { const c = unitCnNorm(k); if (_isDone(w) && !suspects.has(c) && !doubts.has(c)) counted.add(c); } };
  add(d.completed); add(d.extras); add(d.mfnList && d.mfnList.items);
  if (hit(counted)) return '';
  return hit(doubts) ? 'doubt' : 'unknown';
}
/** 초과 컨 추가 문지기 — 자료에 없는 번호 + 20피트 + 공(E) 이면 true(저장하지 않는다). 풀컨·40피트·다른 배는 종전대로. */
export function keyExtraBlocked(voyage, mode, cn, info) {
  if (mode === 'loading' || !keyShipOf(voyage)) return false;
  const sp = _specOf(unitCnNorm(cn), [info]);
  if (sp.len !== '20' || sp.fe !== 'E') return false;
  if (!keySlotInfoOf(voyage).slots.length) return false;
  const c = unitCnNorm(cn), known = knownCnsOf(voyage);
  if (/^[A-Z]{4}\d{7}$/.test(c)) return !known.has(c);
  return ![...known].some((x) => x.endsWith(c));   // 끝자리만 적은 것(4자리부터 저장된다)
}
