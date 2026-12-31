// 미르가 받은 작업보고(workReportParse) → 앱에 쓸 것(진행 중 표시·보고·해치 표시)과 되읽기 말 — 순수 계획 한 벌. 쓰기는 firebase.fbApplyMirWorkReport 만 한다.
//   검수사 2026-11-18 결정 — 받을 보고 «양하·선적 시작/완료/중단/재개 · 해치커버 열림/닫힘 · 콘박스» · 이름 «그 호기 검수원 이름» · «바로 적고 되읽기만»
//   · «호기별 이름이 등록되지 않은 상태에서는 검수원 1 2 3 4로 기록 바랍니다». 기록은 작업 보고 창(WorkReportModal)과 같은 모양이다.
//   5.68 — 호기 이동(철수·이동·복귀·장비교체)·배 전체 멈춤도 이 계획이 받는다(검수사 2026-12-24 «미르에게 알리는건 검수원 몇시 몇분 각종보고내용»). 시각은 spokenClock, 이름은 reportWords 한 벌.
import { crewShiftKey, crewNameAt, otherShipAsk, hatchPanelDetailOf, otherRunningWork, switchReasonOf, crewSegments, crewSegmentAt, crewNamesOf, crewPlacesOf, craneOfNameAt, craneMoveEventsOf, craneLeftSpansOf, pnctCraneEyeOf, isTermApplied, canEditReport, reportWhenOf, crewCraneNo, koJosa } from './utils.js';
import { craneMoveReportsOf, craneMoveMessageOf } from './craneMove.js';
import { sameReason, isBareMeal, isMealReason, mealNameAt, fixedReasonOf } from './pauseReasons.js';   // 작업 중단 사유 한 벌
import { serverOffset } from './workShift.js';
import { saidWhenOf, clockAskText, clockText, stampText } from './spokenClock.js';
import { readReportWords } from './reportWords.js';
import { allStaffNames } from './staffList.js';
import { bayGroupCenter } from './swapGrade.js';
import { getBayPairs } from './twin.js';
import { getShipBayDictData } from './shipStructure.js';
import { buildWorkStatusMessage, buildHatchMessage, buildConBoxMessage } from './kakaoShare.js';
import { equipHolderOf, curEquipOf, isShiftOver } from './equipHold.js';   // 감사 중3: 호기를 쥔 사람 판정 한 벌(작업 중 바꾼 호기·조·남은 어제 로그인·클로드 계정 제외)

const KO_MODE = { discharge: '양하', loading: '선적' };
const KO_VERB = { start: '시작', done: '완료', pause: '중단', resume: '재개' };
const hasEdi = (v, m) => !!(v && v[m] && Object.keys(v[m].ediContainers || {}).length);

/** 그 호기 검수원 — ① 지금 조 등록(info.craneCrew) ② 그 배·그 호기를 고르고 로그인한 작업자 ③ 없으면 «검수원N».
 *  5.68: voyage 를 주면 호기 이동 보고까지 따라간다(utils.crewPlacesOf 한 벌) — «04:21 1호기 철수 2호기로» 뒤의 2호기 보고는 1호기에서 온 사람 이름이다. back — 복귀 보고면 그 호기에서 떠났던 사람('free' — 다른 호기로 간 사람이면 빼고). */
export function crewNameForEquip(voyageKey, info, inspectors, equip, nowMs = Date.now(), voyage = null, back = false) {
  const n = (/([1-9])/.exec(String(equip || '')) || [])[1] || '';
  let P = null;
  try {
    P = voyage ? crewPlacesOf(voyage, nowMs) : null;
    if (P && P.moved) { const nm = P.cranes[n] || (back && (back !== 'free' || !Object.values(P.cranes).includes(P.last[n])) ? P.last[n] : ''); if (nm) return { name: nm, src: P.cranes[n] && nm === crewNameAt(info || {}, nowMs, equip) ? '조 등록' : '호기 이동 보고' }; }
    else {
    //  5.16: 공동 담당이 넘겨받았으면 바꾼 시각 기준 사람(구간 한 벌 — utils.crewNameAt). 조 등록 칸은 원래 등록자로 남아 있다.
    const _at = crewNameAt(info || {}, nowMs, equip);
    if (_at && info && info.crewPool && Array.isArray(info.crewPool.names) && info.crewPool.names.includes(_at)) return { name: _at, src: '공동 담당' };
    const sk = crewShiftKey(undefined, nowMs, 0).key;
    //  5.68: 그 조에서 시각 붙은 교대(5.22)로 바뀐 사람 — 조 등록 칸에는 처음 등록한 이름이 남아 있어 교대 뒤에도 옛 이름으로 적혔다.
    const seg = crewSegmentAt(crewSegments(info || {}), nowMs);
    if (seg && seg.pool && seg.key === sk && seg.cranes[n]) return { name: seg.cranes[n], src: '조 등록' };
    const cc = info && info.craneCrew && info.craneCrew[sk] && info.craneCrew[sk][equip];
    if (cc && String(cc.name || '').trim() && cc.leftAs !== 'admin' && !(P && Object.entries(P.cranes).some(([k, v]) => k !== n && v === String(cc.name).trim()))) return { name: String(cc.name).trim(), src: '조 등록' };   // 5.26 재감사 중C: 관리자로 돌아간 칸은 그 호기 검수원이 아니다
    }
  } catch (e) { console.warn('[미르 작업보고] 조 등록 읽기 실패 — 로그인 작업자로 찾습니다', e); }
  const hit = equipHolderOf(inspectors || {}, voyageKey, equip, '', nowMs);
  if (hit && !(P && P.moved && (Object.values(P.cranes).includes(String(hit)) || P.away[String(hit)]))) return { name: String(hit), src: '그 호기 작업자' };   // 폰 호기를 안 바꾼 채 다른 호기로 옮긴 사람은 아니다
  return { name: n ? `검수원${n}` : '검수원', src: '등록 없음' };
}

/** 이 호기의 작업(양하/선적) — 말에 없으면 진행 중인 것 → 그 배에 한쪽 자료만 있으면 그쪽. 못 정하면 ''. */
export function modeForEquip(voyage, activeWork, equip, said = '') {
  if (said) return said;
  const row = (activeWork && activeWork[equip]) || {};
  const live = Object.entries(row).filter(([, d]) => d && (d.status === 'running' || d.status === 'paused')).map(([m]) => m);
  if (live.length === 1) return live[0];
  const d = hasEdi(voyage, 'discharge'), l = hasEdi(voyage, 'loading');
  if (d && !l) return 'discharge';
  if (l && !d) return 'loading';
  return '';
}

export { saidAtMs } from './spokenClock.js';   // 5.29-04 말한 시각 — 5.68 부터 spokenClock 한 벌

/** 읽은 말(parseNaturalQuery) → 미르가 적을 보고 하나 | null. 떠 있는 미르와 통합검색이 같이 쓴다. ship(다른 배로 옮김 5.14)·roro·range 는 여기서 안 적는다. */
export function mirReportOf(parsed) {
  if (!parsed) return null;
  if (parsed.workRep) return { ...parsed.workRep, mir: true };
  const m = parsed.moveSet;
  if (m && /^(?:withdraw|move|return|cancel)$/.test(m.kind)) return { ...m, kind: 'move', move: m.kind, mir: true };
  if (parsed.pauseSet) return { ...parsed.pauseSet, kind: 'stop', mir: true };
  return null;
}

const NOT_YET = '아직 안 적었어요.';
const ALREADY = '🐱 다시 적지 않았어요.';
const TITLE_OF = (p) => (p.kind === 'move' && p.move === 'cancel' ? `${p.equip ? `${p.equip} ` : ''}${p.of === 'return' ? '복귀' : '철수'} 취소` : p.kind === 'move' ? `${p.equip ? `${p.equip} ` : ''}${p.move === 'return' ? '복귀' : p.reason === '장비교체' ? '장비교체' : p.move === 'withdraw' ? '철수' : `${p.to}로 이동`}`
  : p.kind === 'stop' ? `${p.known && p.reason ? `${p.reason} ` : ''}작업 중단` : p.kind === 'hatch' ? `${p.equip || ''} ${(p.bays || []).join('·')}번 베이 해치 ${p.action === 'open' ? '열었어' : '닫았어'}`.trim() : p.kind === 'conbox' ? `${p.equip || ''} 콘박스 ${p.type || 20}자 ${p.count || 1}개`.trim() : `${(p.equips && p.equips.length ? p.equips : [p.equip]).filter(Boolean).join('·')} ${KO_MODE[p.mode] || ''} ${KO_VERB[p.verb] || '종료'}`.replace(/\s+/g, ' ').trim());

/** 5.68 — 말에 붙은 «몇 시 몇 분 · 누가» 를 이 배 자료로 정한다. { ask } 면 되묻는다. { at 말한 시각(ms, 안 말했으면 0), name 말한 검수원, unknown 명단에 없는 이름 꼴 } */
function saidOf(p, info, inspectors, nowMs) {
  let name = p.name || '', names = p.names || null, unknown = p.unknown || '';
  if (p.mir && p.raw && !name) {   // 접속 명단(inspectors)은 적기 직전에야 읽는다 — 직원 명단·조 등록에 없던 이름을 여기서 알아본다
    const more = [...new Set([...allStaffNames(), ...crewNamesOf(info), ...Object.entries(inspectors || {}).flatMap(([k, i]) => [k, String((i && i.name) || '')])])].filter((x) => /^[가-힣]{2,5}$/.test(x));
    const W = readReportWords(p.raw, more);
    if (W.names.length) { name = W.names[0].name; unknown = ''; const u = [...new Set(W.names.map((x) => x.name))]; if (u.length > 1) names = u; }
  }
  if (names && names.length > 1) return { ask: `이름을 둘 말해서(${names.join('·')}) 누구 보고인지 모르겠어요 🐱 한 사람만 말해 주세요. 사람이 바뀐 거면 «01:00 1호기 홍길동 김철수 교대» 처럼 말해 주세요. ${NOT_YET}` };
  const w = saidWhenOf(p.at, nowMs);
  if (w.why) return { ask: clockAskText(w.why, p.at, nowMs, TITLE_OF(p), `${clockText(nowMs - 30 * 60000)} ${TITLE_OF(p)}`) };
  return { at: w.ms, name, unknown };
}
/** 그 시각 그 사람의 호기 — 조 등록·교대·호기 이동 보고(utils.crewPlacesOf) → 지금 접속해서 쥔 호기. 없으면 ''. */
function craneOfPerson(name, at, voyage, inspectors, voyageKey) {
  const reg = craneOfNameAt(voyage, name, at);
  if (reg) return reg;
  if (crewPlacesOf(voyage, at).away[name]) return '';   // 이미 그 호기에서 떠났다고 알린 사람
  const i = Object.entries(inspectors || {}).find(([k, x]) => x && (x.name || k) === name);
  return i && i[1].loggedIn === true && i[1].workMode !== 'view' && (Number(i[1].assignAt) || 0) <= at && !isShiftOver(i[1], at) ? curEquipOf(i[1], voyageKey) || '' : '';
}
const digits = (x) => Number(String(x || '').replace(/\D/g, '')) || 0;
const editsOf = (r) => (r.edits ? (Array.isArray(r.edits) ? r.edits : Object.values(r.edits)) : []);
//  앞서 적은 보고의 시각(과 이름·간 호기·사유)을 그 자리에서 바로잡은 보고. 적은 시각(ts)은 그대로 두고 처음 값은 orig, 고친 내력은 edits 에 남는다(보고 고치기 4.46 과 같은 모양).
function fixedOf(prev, to, me, nowMs) {
  const from = {}, chg = {};
  for (const [k, v] of Object.entries(to)) { if (k === 'message' || k === 'relayBy' || v === undefined || String(prev[k] ?? '') === String(v)) continue; from[k] = k === 'saidAt' ? reportWhenOf(prev) : (prev[k] ?? ''); chg[k] = v; }
  const orig = prev.orig || Object.fromEntries(['equip', 'to', 'reason', 'by', 'saidAt', 'message'].filter((k) => prev[k] !== undefined).map((k) => [k, prev[k]]));
  const next = { ...prev, orig, edits: [...editsOf(prev), { at: nowMs, by: String(me || ''), from, to: chg }] };
  for (const [k, v] of Object.entries(to)) if (v !== undefined) next[k] = v;
  if (next.via === 'mir' && me && next.by !== me && !next.relayBy) next.relayBy = me;   // 이름이 그 호기 검수원으로 바뀌어도 전한 사람이 다시 고칠 수 있게
  return next;
}
const minOf = (ms) => Math.floor(Number(ms) / 60000);
//  ★ 5.68 — **앞서 적은 보고(prev)와 같은 일인가 — 판정 한 벌.** 같은 일일 때만 앞 보고를 바로잡고, 아니면 새 보고다(앞 것을 바꾸지 않는다).
//    'redo' 고치라고 말했다(«고쳐»·«바꿔») · 'min' 같은 분에 이미 적혀 있다(사유·이름을 보탤 수 있다) · 'time' 시각 없이 말해 둔 것에 이제 시각을 붙인다 · '' 다른 일.
//    01:00 우천과 04:05 우천, 04:25 유압 고장과 04:30 야간작업 종료, 04:20 과 04:30 의 다른 두 사람은 모두 다른 일이다. voyage·equip 을 주면 두 시각 사이에 일했는지도 본다.
const plainWhy = (x) => String(x || '').replace(/\s+|작업|대기|으로|로$/g, '');
//  «식사» 라고만 말한 끼니는 보고 시각(말한 시각, 없으면 서버 시각)으로 정한다.
const bareMeal = (p) => isMealReason(p.reason) && isBareMeal(p.raw);
const mealFixed = (p, at, nowMs) => (bareMeal(p) ? mealNameAt(at || nowMs + serverOffset()) : p.reason);
const saidMeal = (p) => (isMealReason(p.reason) && !isBareMeal(p.raw) ? { mealSaid: true } : {});   // 끼니를 직접 말했다 — 뒤에 시각을 고쳐도 그대로 둔다
//  끼니를 안 밝힌 «식사»(적힌 «식사시간» 도)는 중식·석식·야식과 같은 일이다.
const sameMeal = (a, b, bare) => isMealReason(a) && isMealReason(b) && (bare || a === '식사시간' || b === '식사시간');
//  적힌 보고의 시각을 서버 시각으로 — 말한 시각(saidAt)이 없으면 적은 때는 기기 시계라 어긋남을 더한다.
const srvAt = (r, t) => (r.saidAt ? t : t + serverOffset());
//  고친 보고의 끼니 표시 — 직접 말한 끼니면 달고, 사유가 끼니 아닌 것·안 밝힌 «식사» 로 바뀌면 뗀다.
const markMeal = (next, p, prevReason) => { if (saidMeal(p).mealSaid) next.mealSaid = true; else if (next.mealSaid && next.reason !== prevReason) delete next.mealSaid; return next; };
function sameJobOf([key, prev], { at, reason = '', redo = false, nowMs, voyage = null, equip = '', meal = false }) {
  const rec = Number(prev.ts) || Number(key) || 0, was = reportWhenOf(prev, key), exact = !!prev.saidAt || prev.via !== 'mir';
  if (nowMs - rec > 12 * 3600000) return '';
  if (redo) return 'redo';
  if (!at) return '';
  if (exact && minOf(was) === minOf(at)) return 'min';
  const a = plainWhy(reason), b = plainWhy(prev.reason), why = !a || !b || a.includes(b) || b.includes(a);
  return !exact && (why || sameReason(reason, prev.reason) || sameMeal(reason, prev.reason, meal)) && at <= rec + 59999 && (nowMs - rec < 30 * 60000 || !workedBetween(voyage, equip, at, was)) ? 'time' : '';   // 방금(30분 안) 말한 것에 시각을 붙이는 말이면 그 사이 실적과 상관없이 같은 일이다
}
//  고치라는 말(«고쳐»·«04:21이었어»)이 가리키는 보고 — ① 말한 사유와 같은 것 ② 없으면 말한 시각에 가장 가까운 것(시각을 안 말했으면 가장 늦은 것). «이었어»(was)는 그 사이 재개했거나 다시 일했으면 다른 일이라 고치지 않는다.
//    돌려주는 것 고칠 보고 | { two:[보고, 보고] } 똑같이 맞아 물어야 함 | null(고칠 것 없음)
function pickFix(list, x) {
  const all = list.map((e) => ({ key: e[0], r: e[1], at: reportWhenOf(e[1], e[0]), how: sameJobOf(e, { ...x, redo: true }) })).filter((h) => h.how), a = plainWhy(x.reason);
  const why = (h) => { const b = h.r.type === 'crane_move' && h.r.reason === KO_MOVE[h.r.kind] ? '' : plainWhy(h.r.reason); return !!a && !!b && (a.includes(b) || b.includes(a) || sameReason(x.reason, h.r.reason) || sameMeal(x.reason, h.r.reason, x.meal)); };
  const far = (h) => (x.at ? Math.abs(minOf(h.at) - minOf(x.at)) : -minOf(h.at)), told = (h) => !h.r.saidAt && h.r.via === 'mir' && x.nowMs - (Number(h.r.ts) || Number(h.key)) < 30 * 60000;   // 방금 시각 없이 말한 것에 시각을 붙이는 말이면 그 사이 실적은 안 본다(재개 보고는 본다)
  let c = all.some(why) ? all.filter(why) : all;
  if (x.was && x.at) c = c.filter((h) => !workedBetween(x.voyage, h.r.equip || x.equip || '', Math.min(h.at, x.at), Math.max(h.at, x.at), told(h)));
  c.sort((p, q) => far(p) - far(q));
  return !c.length ? null : c[1] && far(c[0]) === far(c[1]) ? { two: c.filter((h) => far(h) === far(c[0])) } : c[0];
}
const twoAsk = (two, nowMs) => ({ ask: `${two.map((h) => `${clockText(h.at, nowMs)} ${h.r.equip ? `${h.r.equip} ` : ''}${TITLE_KO(h.r)}${h.r.reason && h.r.reason !== TITLE_KO(h.r) ? `(사유 ${h.r.reason})` : ''}`).join(' · ')} 가운데 어느 보고를 고칠까요 🐱 사유나 호기를 붙여 «${two[0].r.equip || '2호기'} ${two[0].r.type === 'crane_move' ? '' : `${plainWhy(two[0].r.reason) || '강풍'} `}${TITLE_KO(two[0].r)} ${clockText(two[0].at)} 으로 고쳐» 처럼 말해 주세요. ${NOT_YET}` });
const TITLE_KO = (r) => (r.type === 'crane_move' ? KO_MOVE[r.kind] || '이동' : KO_VERB[String(r.action || '').split('_')[1]] || '중단');
const pickSame = (list, x) => { if (x.redo) { const f = pickFix(list, x); if (f || !x.was) return f; return pickSame(list, { ...x, redo: false, was: false }); } const hit = list.map((e) => ({ key: e[0], r: e[1], at: reportWhenOf(e[1], e[0]), how: sameJobOf(e, x) })).filter((h) => h.how); return hit.find((h) => h.how === 'min') || hit.sort((a, b) => b.at - a.at)[0] || null; };
//  그 사이에 (그 호기가) 일했나 — 시작·재개 보고나 완료 두 대. equip 이 비면 배 전체.
function workedBetween(voyage, equip, a, b, repOnly = false) {
  if (!voyage || !(b - a > 60000)) return false;
  const no = crewCraneNo(equip), eye = no ? pnctCraneEyeOf(voyage) : null; let n = 0;
  for (const [k, r] of Object.entries(voyage.reports || {})) if (r && r.type === 'work_status' && /_(start|resume)$/.test(String(r.action || '')) && (!no || crewCraneNo(r.equip) === no)) { const t = reportWhenOf(r, k); if (t > a + 59999 && t < b) return true; }
  if (no && craneMoveEventsOf(voyage).some((e) => e.no === no && e.state === 'back' && e.kind === 'return' && e.at > a + 59999 && e.at < b)) return true;
  if (repOnly) return false;
  for (const m of ['discharge', 'loading']) for (const c of Object.values((voyage[m] && voyage[m].completed) || {})) { const t = Number(c && c.at) || 0; if (!(t > a + 60000 && t < b - 60000)) continue; const n0 = crewCraneNo(c.equip); if (!no || (eye && isTermApplied(c) ? eye.of(n0, t) : n0) === no) n++; }
  return n >= 2;
}
const CANCEL_HINT = '틀렸으면 «보고 취소» 라고 하세요.';

/** 5.68 — 호기 이동(철수·이동·복귀·장비교체·철수 취소) 한 건. 이름을 안 말했으면 그 시각 그 호기 검수원 이름으로 적고 말한 사람은 relayBy 로 남는다(시각이 없어도 · 등록이 없으면 말한 사람). */
function planMove(p, { voyageKey, voyage, inspectors = {}, relayBy = '', nowMs = Date.now() }) {
  const info = (voyage && voyage.info) || {}, vsl = info.vsl || String(voyageKey || '').split('_')[0];
  const S = saidOf(p, info, inspectors, nowMs);
  if (S.ask) return { ask: S.ask };
  const when = S.at || nowMs, was = S.at ? minOf(S.at) * 60000 - 1 : nowMs, m = { kind: p.move, equip: p.equip || '', to: p.to || '', reason: p.reason || '' };   // was — 이 이동이 있기 바로 앞
  if (p.move === 'cancel') {
    const back = p.of === 'return', ko = back ? '복귀' : '철수', reps = craneMoveReportsOf({ ...m, of: p.of || '' }, voyage, relayBy, { cancelAt: S.at });
    if (reps.length) { const e = craneMoveEventsOf(voyage).find((x) => reps[0].cancelOf.split('|').includes(String(x.key))); return { writes: reps.map((report) => ({ report })), readback: `📝 ${vsl} ${reps[0].equip} ${ko} 취소 — ${e ? `${clockText(S.at || e.at, nowMs)} ` : '그 '}${koJosa(ko, '은')} 없던 것으로 했어요. ${CANCEL_HINT}` }; }
    return { ask: S.at || back ? `${S.at ? `${clockText(S.at, nowMs)} ` : ''}${m.equip ? `${m.equip} ` : ''}${ko}로 적힌 기록이 없어요 🐱 아무것도 안 바꿨어요.` : '' };   // 취소할 철수가 없다는 답은 엔진이 한다
  }
  if (!m.equip && S.name && p.redo) { const e = craneMoveEventsOf(voyage).filter((x) => { const r = (voyage.reports || {})[x.key]; return r && r.by === S.name && r.kind === m.kind && r.equip && nowMs - x.told < 12 * 3600000; }).sort((x, y) => (S.at ? Math.abs(y.at - S.at) - Math.abs(x.at - S.at) : x.at - y.at)).pop(); if (e) m.equip = voyage.reports[e.key].equip; }   // «홍길동 철수 04:25 로 고쳐» — 그 사람이 앞서 떠났다고 적힌 호기
  if (!m.equip && S.name && !(m.kind === 'move' && m.to && crewPlacesOf(voyage, was).away[S.name])) {
    const back = m.kind === 'return' ? crewPlacesOf(voyage, was) : null, last = back ? Object.keys(back.last).find((no) => back.last[no] === S.name && back.cranes[no] !== S.name) : '';
    const eq = last ? `${last}호기` : craneOfPerson(S.name, was, voyage, inspectors, voyageKey);
    if (eq && eq !== m.to) m.equip = eq;
    if (!eq && !m.to) return { ask: `${S.name} 검수원이 ${clockText(when, nowMs)} 에 몇 호기였는지 앱에 없어요 🐱 «1호기» 처럼 호기를 붙여 주세요. ${NOT_YET}` };
  }
  if (!m.equip && !m.to) return { ask: `몇 호기 ${KO_MOVE[p.move]}예요? 🐱 «${S.at ? `${clockText(S.at)} ` : ''}1호기 ${KO_MOVE[p.move]}» 처럼 호기를 붙여 주세요. ${NOT_YET}` };
  const no = crewCraneNo(m.equip || m.to), all = craneMoveEventsOf(voyage), mine = all.filter((e) => e.no === no);
  const repOf = (e) => (e && voyage.reports ? voyage.reports[e.key] : null), spans = craneLeftSpansOf(voyage);
  const left = m.kind !== 'return' && !!m.equip, want = left ? 'left' : 'back';
  const like = (e) => { const r = repOf(e); return !!r && e.state === want && (left ? /^(?:withdraw|move)$/.test(r.kind) && !!r.equip : m.equip ? r.kind === 'return' : r.kind === 'move' && !r.equip) && nowMs - e.told < 12 * 3600000; };
  //  앞서 적은 같은 이동(cand) — 그 사이에 다시 일한 증거가 없는 것. 22:40 철수 → 01:03 부터 다시 일함 → 04:21 철수는 새 철수다.
  //    앞 보고를 바꾸는 것은 같은 일 판정(sameJobOf — 다른 보고와 한 벌)이 그렇다고 할 때뿐이다. 이미 철수해 있는 호기를 다른 시각으로 또 말한 것은 적지도 바꾸지도 않는다.
  const later = (x) => craneLeftSpansOf({ ...voyage, reports: { ...(voyage.reports || {}), [nowMs + 7]: { type: 'crane_move', kind: 'withdraw', equip: m.equip, ts: nowMs + 7, saidAt: S.at } } }).find((q) => q.no === no && q.keys.includes(String(nowMs + 7)) && (!x || q.until > x.at));
  const before = S.at ? [...mine].reverse().find((e) => e.at <= S.at + 59999) : null, after = S.at ? mine.find((e) => e.at > S.at + 59999) : null;
  const okBefore = like(before) && (!left || spans.some((x) => x.no === no && x.keys.includes(before.key) && (x.until > S.at || minOf(before.at) === minOf(S.at)))), okAfter = like(after) && (!left || !!later(after));
  const out = !S.at && left ? spans.find((x) => x.no === no && nowMs > x.from && nowMs < x.until) : null;   // 시각 없이 또 말했다 — 지금 빠져 있는 그 철수
  const nameOk = (e) => m.equip || !S.name || !repOf(e).by || repOf(e).by === S.name;   // 도착만 말한 보고 — 다른 사람이 온 것은 다른 일이다
  const fix = p.redo ? pickFix(mine.filter(like).map((e) => [e.key, repOf(e)]), { at: S.at, reason: m.reason, was: p.was, nowMs, voyage, equip: m.equip }) : null;
  if (fix && fix.two) return twoAsk(fix.two, nowMs);
  const redo = fix && !(p.was && S.at && left && spans.some((x) => x.keys.includes(fix.key) && x.until <= S.at && x.until > fix.at)) ? mine.find((e) => e.key === fix.key && like(e)) : null, cand = redo || (okBefore && nameOk(before) ? before : okAfter && nameOk(after) ? after : out ? mine.find((e) => out.keys.includes(e.key) && e.key === out.key && like(e)) : null) || null;
  const how = !cand ? '' : redo ? 'redo' : !S.at ? 'min' : sameJobOf([cand.key, repOf(cand)], { at: S.at, nowMs, voyage, equip: m.equip }), hit = how ? cand : null;
  //  검수원 — 말한 이름 → 그 시각 그 호기 검수원 → (도착만 말함) 방금 떠난 사람 → 말한 사람
  //  이름 없이 말한 맞바꿈(«1호기에서 2호기로»·«2호기에서 1호기로» 를 잇달아) — 뒤엣것은 방금 온 사람이 아니라 그 호기에 있던 사람이다
  const swap = m.kind === 'move' && m.equip && m.to && !S.name && !hit ? all.filter((e) => e.kind === 'arrive' && e.no === no && e.at <= when + 999 && when - e.at <= 2 * 60000 && crewCraneNo(repOf(e).equip) === crewCraneNo(m.to)).pop() : null;
  const nameAt = swap ? minOf(swap.at) * 60000 - 1 : hit && !S.at ? minOf(hit.at) * 60000 - 1 : was, seen = hit ? { ...voyage, reports: Object.fromEntries(Object.entries(voyage.reports || {}).filter(([k]) => k !== String(hit.key))) } : voyage, places = crewPlacesOf(seen, nameAt), free = Object.keys(places.away).pop();
  const crew = S.name ? { name: S.name, src: '말한 이름' } : m.equip ? crewNameForEquip(voyageKey, info, inspectors, m.equip, nameAt, seen, m.kind === 'return') : free ? { name: free, src: '호기 이동 보고' } : { name: '', src: '등록 없음' };
  const by = crew.src === '등록 없음' ? relayBy || crew.name : crew.name;
  const label = (r, ms) => `${clockText(ms, nowMs)} ${r.by ? `${r.by} ` : ''}${r.equip || ''}${!r.equip ? `${r.to}로 이동` : r.kind === 'return' ? ' 복귀' : r.kind === 'move' ? ` → ${r.to} 이동` : ` 철수${r.to ? ` → ${r.to}` : ''}`}${r.reason && r.reason !== KO_MOVE[r.kind] ? `(사유 ${r.reason})` : ''}`;
  const tail = S.unknown ? ` «${S.unknown}» 은 명단에 없어 이름은 안 적었어요.` : '';
  if (!S.at && !cand) {
    //  같은 말 10분 안 되풀이는 다시 적지 않는다(4.76) — 시각을 붙인 말은 여기서 막지 않는다(아래에서 바로잡는다)
    const dup = Object.values((voyage && voyage.reports) || {}).find((r) => r && r.type === 'crane_move' && r.via === 'mir' && r.kind === m.kind && (r.equip || '') === m.equip && (r.to || '') === m.to && nowMs - Number(r.ts) < 10 * 60000 && all.some((e) => e.rec === Number(r.ts)) && !mine.some((e) => e.rec > Number(r.ts)));
    if (dup) return { ask: `${label(dup, reportWhenOf(dup))} — 방금 적었어요 ${ALREADY}`, already: true };
  }
  {
    if (!hit && want === 'back' && after && after.state === 'left' && !(before && before.state === 'left')) return { ask: `${m.equip || m.to} 철수가 ${clockText(after.at, nowMs)} 로 적혀 있어요 🐱 복귀가 그보다 앞이라 ${NOT_YET} 시각을 다시 말해 주세요.` };
    if (cand && !hit) {
      const prev = repOf(cand);
      if (m.kind === 'move' && m.to && m.equip && !prev.to) return planMove({ ...p, equip: '', reason: '' }, { voyageKey, voyage, inspectors, relayBy, nowMs });   // «04:21 1호기 철수» 뒤의 «04:30 1호기에서 2호기로 이동» — 떠난 것은 적혀 있고 04:30 은 2호기에 온 시각이다
      const say = (w) => `«${m.equip || m.to} ${KO_MOVE[m.kind]} ${clockText(S.at)} ${w} 고쳐»`;
      return { ask: `${label(prev, cand.at)} — 이미 적혀 있어요 ${ALREADY} 시각이 틀렸으면 ${say('으로')} 라고 말해 주세요.`, already: true, said: `${m.equip || m.to} ${koJosa(KO_MOVE[m.kind], '은')} ${clockText(cand.at, nowMs)} 로 이미 적혀 있어요(시각이 틀렸으면 ${say('으로')})` };
    }
    if (hit) {
      const prev = repOf(hit), toNew = m.to || prev.to || '', at = S.at || hit.at;
      const sameMin = minOf(hit.at) === minOf(at) && (prev.saidAt || prev.via !== 'mir'), news = (m.to && m.to !== (prev.to || '')) || (m.reason && m.reason !== prev.reason) || (S.name && S.name !== prev.by);
      const mineToo = canEditReport(prev, relayBy), toDiff = !!m.to && m.to !== (prev.to || '');
      if ((sameMin || !S.at) && (!news || (!mineToo && !toDiff))) return { ask: `${label(prev, hit.at)} — 이미 적혀 있어요 ${ALREADY}`, already: true, said: `${m.equip || m.to} ${koJosa(KO_MOVE[m.kind], '은')} ${clockText(hit.at, nowMs)} 로 이미 적혀 있어요` };
      const nm = S.name || prev.by || by;   // 시각·사유를 바로잡아도 이름은 앞 보고의 것 — 새 이름을 말했을 때만 바뀐다
      const keep = { ...m, kind: prev.kind === 'withdraw' || !toNew ? prev.kind : m.kind, to: toNew, reason: m.reason || (prev.reason && prev.reason !== KO_MOVE[prev.kind] ? prev.reason : '') };
      const [fresh] = craneMoveReportsOf(keep, voyage, relayBy, { saidAt: at, by: nm });
      if (mineToo) {
        const to = { saidAt: at, to: toNew, reason: fresh.reason, by: nm, message: '' };
        if (!S.at && !prev.saidAt) delete to.saidAt;   // 시각은 안 말했다 — 적은 때 그대로
        to.message = craneMoveMessageOf({ ...prev, ...to }, { vsl, teller: relayBy });
        const next = fixedOf({ to: '', ...prev }, to, relayBy, nowMs);
        return { writes: [{ fix: { key: hit.key, next, me: relayBy, was: editsOf(prev).length } }], by: next.by, readback: `📝 ${vsl} ${label(next, at)} — 앞서 ${clockText(hit.at, nowMs)} 로 적은 보고를 바로잡았어요. ${CANCEL_HINT}${tail}` };
      }
      return { writes: [{ report: { ...fresh, fixOf: String(hit.key) } }], by: nm, readback: `📝 ${vsl} ${label(fresh, at)} — 앞서 ${prev.by || '다른 분'} 이 ${clockText(hit.at, nowMs)} 로 적은 보고 대신 이 시각으로 적었어요. ${CANCEL_HINT}${tail}` };
    }
    if (p.redo && !S.at) return { ask: `고칠 ${KO_MOVE[p.move]} 보고를 못 찾았어요 🐱 «04:21 1호기 철수» 처럼 다시 말해 주세요. ${NOT_YET}` };
  }
  const reps = craneMoveReportsOf(m, voyage, relayBy, { saidAt: S.at, by });
  if (!reps.length) return { ask: `무슨 호기 이동인지 못 알아들었어요 🐱 «04:21 1호기 철수» 처럼 말해 주세요. ${NOT_YET}` };
  //  그 뒤에 그 호기로 다시 일한 기록이 있으면 그때부터는 일하는 호기로 본다 — 철수가 안 먹은 것처럼 보이지 않게 말해 준다
  let back = '';
  if (S.at && left) { const x = later(); if (x && x.until <= nowMs) back = ` 그 뒤 ${clockText(x.until, nowMs)} 에 ${m.equip}로 다시 일한 기록이 있어 그때부터는 일하는 호기로 봐요.`; }
  return { writes: reps.map((report) => ({ report })), by: reps[0].by, readback: `📝 ${vsl} ${label(reps[0], when)} — 적었어요. ${CANCEL_HINT}${tail}${back}` };
}
const KO_MOVE = { withdraw: '철수', move: '이동', return: '복귀' };

/** 5.68 — 배 전체 멈춤(«03:00 강풍으로 작업 중단»). paused = 지금 앱에 적힌 멈춤(mir.workPauseOf). 같은 사유로 이미 멈춰 있으면 다시 적지 않는다(4.34-02). */
function planStop(p, { voyageKey, voyage, inspectors = {}, relayBy = '', nowMs = Date.now(), paused = null, ...rest }) {
  const info = (voyage && voyage.info) || {}, vsl = info.vsl || '';
  const S = saidOf(p, info, inspectors, nowMs);
  if (S.ask) return { ask: S.ask };
  const R = mealFixed(p, S.at, nowMs), by = S.name || relayBy, hd = `📝 ${vsl || String(voyageKey || '').split('_')[0]}`, tail = S.unknown ? ` «${S.unknown}» 은 명단에 없어 이름은 안 적었어요.` : '';
  const msg = (at, why) => `[작업 중단 보고]\n선박: ${vsl}${at ? `\n시각: ${stampText(at)}` : ''}\n사유: ${why}\n(미르에게 말로 알림${relayBy ? ` — ${relayBy}` : ''})`;
  const hit = pickSame(Object.entries((voyage && voyage.reports) || {}).filter(([, r]) => r && r.type === 'external_pause'), { at: S.at, reason: p.known ? R : '', meal: bareMeal(p), redo: p.redo, was: p.was, nowMs, voyage });
  if (hit && hit.two) return twoAsk(hit.two, nowMs);
  if (hit) {
    const r = hit.r, at = S.at || hit.at, want = fixedReasonOf(p.known ? R : '', { bare: p.known && bareMeal(p), rep: r, oldAt: srvAt(r, hit.at), newAt: hit.how !== 'min' && S.at ? S.at : srvAt(r, hit.at) }), why = want && !(!p.redo && r.reason && sameReason(r.reason, want)) ? want : String(r.reason || '') || R, news = why !== String(r.reason || '') || (S.name && S.name !== r.by);
    if (hit.how !== 'time' && minOf(at) === minOf(hit.at) && (!news || !canEditReport(r, relayBy))) return { ask: `${clockText(hit.at, nowMs)} 작업 중단(사유 ${r.reason || '없음'})${r.by ? ` · ${r.by}` : ''} — 이미 적혀 있어요 ${ALREADY}` };
    if (!canEditReport(r, relayBy)) return { ask: `${clockText(hit.at, nowMs)} 중단(사유 ${r.reason || '없음'})으로 이미 적혀 있어요 ${ALREADY} 시각이 다르면 그 보고를 보낸 분이 고칠 수 있어요.` };
    const next = markMeal(fixedOf(r, { saidAt: hit.how === 'min' ? Number(r.saidAt) || at : at, reason: why, by: S.name || r.by, message: msg(at, why) }, relayBy, nowMs), p, r.reason);
    return { writes: [{ fix: { key: hit.key, next, me: relayBy, was: editsOf(r).length } }], by: next.by, readback: `${hd} ${clockText(at, nowMs)} ${next.by ? `${next.by} ` : ''}작업 중단(사유 ${why}) — ${why !== String(r.reason || '') ? `앞서 «${r.reason || '사유 없음'}» 으로 적은 사유를 바로잡았어요` : `앞서 ${clockText(hit.at, nowMs)} 로 적은 보고를 바로잡았어요`}. ${CANCEL_HINT}${tail}` };
  }
  if (p.redo && !(p.was && p.known && Object.values((voyage && voyage.reports) || {}).some((r) => r && r.type === 'external_pause'))) {   // «중단 04:27이었어» — 배 전체 멈춤이 아니라 방금 알린 호기 중단의 시각이다. 두 번째 중단을 만들지 않는다
    const ps = Object.entries((voyage && voyage.reports) || {}).filter(([k, r]) => r && r.type === 'work_status' && /_pause$/.test(String(r.action || '')) && nowMs - (Number(r.ts) || Number(k)) < 12 * 3600000);
    const f = pickFix(ps, { at: S.at, reason: p.known ? R : '', was: p.was, nowMs, voyage }), same = !f ? [] : (f.two || [f]).map((h) => [h.key, h.r]), eqs = [...new Set(same.map(([, r]) => r.equip))];
    if (f && f.two && eqs.length === 1) return twoAsk(f.two, nowMs);
    if (eqs.length === 1) return planMirWorkReport({ ...p, kind: 'status', equip: eqs[0], equips: null, mode: String(same[0][1].action).split('_')[0], verb: 'pause', reason: p.known ? R : '' }, { voyageKey, voyage, inspectors, relayBy, nowMs, ...rest });
    if (!(p.was && p.known && !f)) return { ask: `${eqs.length ? `${eqs.sort().join('·')} 가운데 어느 호기 중단을 고칠까요` : '고칠 중단 보고를 못 찾았어요'} 🐱 «2호기 선적 중단 ${clockText(S.at || nowMs)} 으로 고쳐» 처럼 말해 주세요. ${NOT_YET}` };
  }
  if (paused && (sameReason(paused.reason, R) || !p.known)) {
    if (!S.at || minOf(paused.ts) === minOf(S.at)) return { ask: '' };   // 이미 적혀 있다는 답은 엔진이 한다
    //  같은 사유로 멈춘 뒤 일한 적이 없는데 뒤 시각으로 또 말했다 — 같은 멈춤이다. 그 사이 일했으면(01:00 우천 · 04:05 우천) 새 멈춤이다.
    if (paused.ts < S.at && !workedBetween(voyage, '', paused.ts, S.at)) return { ask: `${clockText(paused.ts, nowMs)} 부터 중단(사유 ${paused.reason})으로 이미 적혀 있어요 ${ALREADY} 시각이 틀렸으면 «${clockText(S.at)} 작업 중단으로 고쳐» 라고 말해 주세요.` };
  }
  const head = (nm) => `${hd} ${clockText(S.at || nowMs, nowMs)} ${nm ? `${nm} ` : ''}작업 중단(사유 ${R})`;
  return { writes: [{ report: { type: 'external_pause', reason: R, ...saidMeal(p), message: msg(S.at, R), by, via: 'mir', ...(S.at ? { saidAt: S.at } : {}), ...(relayBy && (S.at || by !== relayBy) ? { relayBy } : {}) } }], by, readback: `${head(by)} — 적었어요. ${CANCEL_HINT}${tail}` };
}

//  5.68 — 보고 여러 건을 차례로 계획한다(뒤 것은 앞 것이 적힌 배를 보고 정한다). 하나라도 되물으면 아무것도 안 적는다.
function planEach(list, opts) {
  const now = opts.nowMs || Date.now(), v = { ...(opts.voyage || {}), reports: { ...((opts.voyage || {}).reports || {}) } }, aw = JSON.parse(JSON.stringify(opts.activeWork || {})), vsl = ((opts.voyage && opts.voyage.info) || {}).vsl || String(opts.voyageKey || '').split('_')[0];
  const writes = [], said = [], extra = new Set(), tmp = new Set(), kept = []; let by = '', i = 0;
  for (const q of list) {
    const r = planMirWorkReport(q, { ...opts, voyage: v, activeWork: aw, reports: null });
    if (!r.writes && r.already) { kept.push(r); continue; }   // 이미 철수해 있는 호기만 빼고 나머지는 적는다 — 답에는 둘 다 말한다
    if (!r.writes) return { ask: `${list.length}건 모두 아직 안 적었어요 — ${r.ask || '이미 적혀 있어요.'}` };
    if (r.writes.some((w) => w.fix && tmp.has(String(w.fix.key)))) return { ask: `같은 보고가 두 번 들려요 🐱 한 건씩 말해 주세요. ${NOT_YET}` };
    for (const w of r.writes) {
      if (w.report) { const k = String(now + 11 + i++); v.reports[k] = { ...w.report, ts: Number(k) }; tmp.add(k); }
      if (w.fix) v.reports[w.fix.key] = w.fix.next;
      if (w.aw) aw[w.aw.equip] = { ...(aw[w.aw.equip] || {}), [w.aw.mode]: w.aw.val };
    }
    writes.push(...r.writes); by = by || r.by;
    const [head, rest = ''] = String(r.readback || '').split(' — ');
    said.push(head.replace(`📝 ${vsl} `, '') + (/바로잡았|대신/.test(rest) ? '(앞 보고를 바로잡음)' : ''));
    for (const x of rest.match(/«[^»]+» 은 명단에 없어[^.]*\./g) || []) extra.add(x);
  }
  const was = kept.map((r) => r.said || r.ask.split(' 🐱')[0]);
  if (!writes.length) return { ask: kept.length === 1 ? kept[0].ask : `${was.join(' · ')} ${ALREADY}`, already: true };
  return { writes, by, readback: `📝 ${vsl} ${said.join(' · ')} — ${said.length}건 적었어요. ${was.length ? `${was.join(' · ')}. ` : ''}${CANCEL_HINT}${extra.size ? ` ${[...extra].join(' ')}` : ''}` };
}

/** 계획 — { ask } 이면 되묻는다(아무것도 안 쓴다 · 빈 글이면 엔진 답으로 충분) · { writes:[{aw:{equip,mode,val}} | {report} | {fix:{key,next,me,was}} | {hatchDone:{center:action}}], readback, by }. */
export function planMirWorkReport(p, opts = {}) {
  if (opts.reports) return planMirWorkReport(p, { ...opts, voyage: { ...(opts.voyage || {}), reports: opts.reports }, reports: null });   // 5.68: 앞서 적은 보고를 새로 읽어 왔으면 그것으로
  const other = otherShipAsk(p, opts.voyageKey, opts.voyage); if (other) return { ask: other };
  if (p && p.ship && p.at && digits(p.at.label) && [((opts.voyage || {}).info || {}).voy, ((opts.voyage || {}).info || {}).voy_d, ((opts.voyage || {}).info || {}).voy_l, String(opts.voyageKey || '').split('_')[1]].some((x) => digits(x) === digits(p.at.label)) && !/[:시]/.test(p.at.label)) return planMirWorkReport({ ...p, at: null }, opts);   // «DJCT 0226 1호기 철수» — 항차 번호지 시각이 아니다
  if (p && p.kind === 'many') return p.list && p.list.length > 1 ? planEach(p.list, opts) : { ask: `보고가 두 건으로 들려요 🐱 한 건씩 말해 주세요(예: «04:15 1호기 선적 완료»). ${NOT_YET}` };
  if (p && p.all) {   // «전 호기 철수» — 그때 일하던 호기 모두
    const w = saidWhenOf(p.at, opts.nowMs || Date.now()), at = w.ms || opts.nowMs || Date.now(), gone = craneLeftSpansOf(opts.voyage).filter((x) => at > x.from && at < x.until).map((x) => x.no);
    const nos = [...new Set([...Object.keys(crewPlacesOf(opts.voyage, at).cranes), ...Object.entries(opts.activeWork || {}).filter(([, ms]) => ms && Object.values(ms).some((d) => d && /^(?:running|paused)$/.test(d.status))).map(([e]) => crewCraneNo(e))].map(Number))].filter((x) => x > 0 && (p.move === 'return' ? gone.includes(x) : !gone.includes(x))).sort();
    if (/(?:두|양)\s*호기/.test(p.raw || '') && nos.length !== 2) return { ask: `앱에는 그때 일하던 호기가 ${nos.length ? nos.map((x) => `${x}호기`).join('·') : '없음'}으로 돼 있어요 🐱 «1호기 2호기 …» 처럼 호기를 붙여 주세요. ${NOT_YET}` };
    if (!nos.length) return { ask: `지금 일하는 호기를 앱에서 못 찾았어요 🐱 «1호기 2호기 …» 처럼 호기를 붙여 주세요. ${NOT_YET}` };
    return planMirWorkReport({ ...p, all: false, equip: `${nos[0]}호기`, equips: nos.map((x) => `${x}호기`) }, opts);
  }
  if (p && p.kind === 'move') return p.equips && p.equips.length > 1 ? planEach(p.equips.map((e) => ({ ...p, equip: e, equips: null })), opts) : planMove(p, opts);
  if (p && p.kind === 'stop') return planStop(p, opts);
  //  ★ 5.29-04 — 호기를 여럿 말한 작업 상태 보고(«3호기 4호기 작업중단 강풍대기»)는 호기마다 같은 보고를 적는다. 하나라도 되물으면 아무것도 안 적는다.
  if (p && p.kind === 'status' && Array.isArray(p.equips) && p.equips.length > 1) {
    const all = [], said = [];
    let by = '', who = null;
    for (const e of p.equips) {
      const r = planMirWorkReport({ ...p, equip: e, equips: null }, opts);
      if (r.ask) return { ask: `${p.equips.join('·')} 어느 호기도 아직 안 적었어요 — ${r.ask}` };   // 감사 중 2
      all.push(...r.writes); said.push((r.said || '') + (r.by ? `(${r.by})` : '')); by = by || r.by; who = who || r.who;
    }
    const vsl = ((opts.voyage && opts.voyage.info) || {}).vsl || String(opts.voyageKey || '').split('_')[0];
    return { writes: all, by, who, readback: `📝 ${vsl} ${said.filter(Boolean).join(' · ')} — 호기마다 적었어요. 틀렸으면 «보고 취소» 라고 하세요.` };
  }
  return _planOne(p, opts);
}

function _planOne(p, { voyageKey, voyage, activeWork = {}, inspectors = {}, relayBy = '', nowMs: nowReal = Date.now() }) {
  if (!p || p.kind === 'cancel') return { ask: '무슨 보고인지 못 알아들었어요 — «2호기 양하 완료» 처럼 말해 주세요.' };
  //  말한 시각이 있으면 그 시각으로 적는다(«15:45 4호기 작업중단» 을 17:27 에 알려도 중단은 15:45 — 실측 2026-11-28 STMJ 2675E). 5.68: 해치·콘박스도 · 못 쓰는 시각은 지금으로 적지 않고 묻는다.
  const S = saidOf(p, (voyage && voyage.info) || {}, inspectors, nowReal);
  if (S.ask) return { ask: S.ask };
  const _said = S.at, nowMs = _said || nowReal;
  const bare = p.verb === 'pause' && bareMeal(p), meal = p.verb === 'pause' ? saidMeal(p) : {};
  if (p.verb === 'pause') p = { ...p, reason: mealFixed(p, _said, nowReal) };
  const info = (voyage && voyage.info) || {};
  const vsl = info.vsl || String(voyageKey || '').split('_')[0];
  const voyOf = (m) => (m === 'loading' ? (info.voy_l || info.voy) : m === 'discharge' ? (info.voy_d || info.voy) : (info.voy_d || info.voy_l || info.voy)) || '';
  let equip = p.equip || '';
  if (!equip && p.kind !== 'status') {
    const live = Object.entries(activeWork || {}).filter(([, ms]) => ms && Object.values(ms).some((d) => d && d.status === 'running')).map(([e]) => e);
    if (live.length === 1) equip = live[0];
  }
  if (!p.equip && S.name) {   // 5.68: 호기 대신 이름을 말했으면 그 시각 그 사람의 호기다
    equip = craneOfPerson(S.name, nowMs, voyage, inspectors, voyageKey);
    if (!equip) return { ask: `${S.name} 검수원이 ${clockText(nowMs, nowReal)} 에 몇 호기였는지 앱에 없어요 🐱 «1호기» 처럼 호기를 붙여 주세요. ${NOT_YET}` };
  }
  const self = !equip && p.self && relayBy && !S.unknown ? craneOfPerson(relayBy, nowMs, voyage, inspectors, voyageKey) : '';   // 5.68: 호기도 이름도 안 말했으면 말한 사람이 그 시각 쥔 호기
  if (self) equip = self;
  if (!equip && p.self) return { ask: `몇 호기 ${KO_MODE[p.mode] || ''} ${KO_VERB[p.verb]}예요? 🐱 «${_said ? `${clockText(_said)} ` : ''}1호기 ${KO_MODE[p.mode] || '선적'} ${KO_VERB[p.verb]}» 처럼 호기를 붙여 주세요. ${NOT_YET}` };
  if (!equip) return { ask: '몇 호기 보고예요? 🐱 «2호기 …» 처럼 호기를 붙여 주세요.' };
  const who = S.name ? { name: S.name, src: '말한 이름' } : self ? { name: relayBy, src: '말한 사람' } : crewNameForEquip(voyageKey, info, inspectors, equip, nowMs, voyage, /^(?:start|resume)$/.test(p.verb || '') ? 'free' : false);
  const tag = { via: 'mir', relayBy: String(relayBy || '') };
  const by = who.name;
  const writes = [], said = [];
  let fixed = '', wroteBy = by, fixAt = 0;   // wroteBy — 실제로 저장되는 이름. 되읽기는 늘 이 이름으로 말한다(앞서 적은 보고를 바로잡으면 그 보고의 이름이 남는다)
  //  5.68: 해치·콘박스는 같은 내용을 여러 번 알리는 일이 실제로 있다(커버 두 장을 따로 닫음) — 방금(10분 안) 시각 없이 적은 같은 보고만 시각을 바로잡은 것으로 본다.
  const againOf = (same) => {
    const hit = Object.entries((voyage && voyage.reports) || {}).filter(([, r]) => r && r.via === 'mir' && nowReal - Number(r.ts) < 10 * 60000 && canEditReport(r, relayBy) && same(r) && (!r.saidAt || minOf(r.saidAt) === minOf(_said))).sort((a, b) => Number(b[1].ts) - Number(a[1].ts))[0];
    if (!hit) return null;
    const [key, r] = hit;
    if (r.saidAt) return { ask: `${clockText(r.saidAt, nowReal)} 같은 보고가 이미 적혀 있어요 ${ALREADY}` };
    return { r, said: `앞서 ${clockText(Number(r.ts), nowReal)} 로 적은 보고를 바로잡았어요`, fix: (x) => ({ fix: { key, next: fixedOf(r, { saidAt: _said, by, ...x }, relayBy, nowReal), me: relayBy, was: editsOf(r).length } }) };
  };
  if (p.kind === 'status') {
    if (p.verb === 'end') { const k = KO_MODE[modeForEquip(voyage, activeWork, equip, p.mode)] || '선적', t = _said ? `${clockText(_said)} ` : ''; return { ask: `${equip} 종료 — ${k}을 다 끝냈는지, 오늘 작업만 끝난 건지 모르겠어요 🐱 다 끝냈으면 «${t}${equip} ${k} 완료», 작업만 멈춘 거면 «${t}${equip} ${k} 중단 야간작업 종료» 라고 말해 주세요. ${NOT_YET}` }; }
    const mode = modeForEquip(voyage, activeWork, equip, p.mode);
    if (!mode) return { ask: `${equip} 양하예요, 선적이에요? 🐱 «${equip} 양하 ${KO_VERB[p.verb]}» 처럼 말해 주세요.` };
    if (p.verb === 'pause' && !p.reason && !p.redo) return { ask: `${equip} ${KO_MODE[mode]} 중단 사유를 붙여 주세요 🐱 (악천후·장비 고장·식사시간 등) — 아직 안 적었어요.` };
    const cur = ((activeWork || {})[equip] || {})[mode] || null;
    //  감사 중4 — 작업 보고 창에 그 단추가 없는 상태는 적지 않는다(이미 진행 중인 시작·재개, 이미 중단된 중단).
    const st = cur && cur.status;
    const act = `${mode}_${p.verb}`;
    //  5.68: 앞서 적은 보고와 같은 일이면(판정 sameJobOf 한 벌) 그 보고를 바로잡고, 다른 일이면 새 보고다. 그 뒤에 다른 상태 보고가 이미 있으면 보고만 남긴다(지금 진행 표시는 안 건드린다).
    const line = Object.entries((voyage && voyage.reports) || {}).filter(([, r]) => r && r.type === 'work_status' && r.equip === equip && String(r.action || '').startsWith(`${mode}_`));
    const hit = _said || p.redo ? pickSame(line.filter(([, r]) => r.action === act), { at: _said, reason: p.verb === 'pause' ? p.reason : '', meal: bare, redo: p.redo, was: p.was, nowMs: nowReal, voyage, equip }) : null;
    if (hit && hit.two) return twoAsk(hit.two, nowReal);
    if (p.verb === 'pause' && !p.reason && !hit) return { ask: `${equip} ${KO_MODE[mode]} 중단 사유를 붙여 주세요 🐱 (악천후·장비 고장·식사시간 등) — 아직 안 적었어요.` };
    if (p.redo && !hit && !_said) return { ask: `고칠 ${equip} ${KO_MODE[mode]} ${KO_VERB[p.verb]} 보고를 못 찾았어요 🐱 시각을 붙여 다시 말해 주세요. ${NOT_YET}` };
    const at = _said || (hit ? hit.at : 0);
    let past = false;
    if (hit) {
      const want = p.verb === 'pause' ? fixedReasonOf(p.reason, { bare, rep: hit.r, oldAt: srvAt(hit.r, hit.at), newAt: _said && hit.how !== 'min' ? _said : srvAt(hit.r, hit.at) }) : '';
      const why = want && want !== String(hit.r.reason || '') && !(!p.redo && sameReason(want, hit.r.reason)) ? want : '', mineToo = canEditReport(hit.r, relayBy), sameMin = hit.how !== 'time' && minOf(hit.at) === minOf(at);
      if (sameMin && !(mineToo && (why || (S.name && S.name !== hit.r.by)))) return { ask: `${clockText(hit.at, nowReal)} ${equip} ${KO_MODE[mode]} ${KO_VERB[p.verb]}${hit.r.reason ? `(사유 ${hit.r.reason})` : ''}${hit.r.by ? ` · ${hit.r.by}` : ''} — 이미 적혀 있어요 ${ALREADY}` };
      if (!mineToo) return { ask: `${equip} ${KO_MODE[mode]} ${koJosa(KO_VERB[p.verb], '은')} ${clockText(hit.at, nowReal)} 에 이미 적혀 있어요(${hit.r.by || '보낸 사람 모름'}) ${ALREADY} 시각이 다르면 그 보고를 보낸 분이 고칠 수 있어요.` };
      const msg = buildWorkStatusMessage({ vsl, voy: voyOf(mode), action: p.verb === 'resume' ? `${mode}_start` : act, time: at, reason: why || hit.r.reason || undefined, equip }) + (p.verb === 'resume' ? '\n(재개)' : '');
      const next = fixedOf(hit.r, { saidAt: at, by: S.name || hit.r.by || by, ...(why ? { reason: why } : {}), message: msg }, relayBy, nowReal);
      if (meal.mealSaid) next.mealSaid = true; else if (why) delete next.mealSaid;
      wroteBy = next.by || by; fixAt = at;
      writes.push({ fix: { key: hit.key, next, me: relayBy, was: editsOf(hit.r).length } });
      const f = { start: 'startedAt', resume: 'resumedAt', pause: 'pausedAt' }[p.verb];
      if (f && cur && Math.abs((Number(cur[f]) || 0) - hit.at) < 5 * 60000) writes.push({ aw: { equip, mode, val: { ...cur, [f]: at, ...(why ? { pauseReason: why } : {}) } } });
      fixed = `앞서 ${clockText(hit.at, nowReal)} 로 적은 보고를 바로잡았어요`;
      said.push(`${equip} ${KO_MODE[mode]} ${KO_VERB[p.verb]}${why || hit.r.reason ? `(사유 ${why || hit.r.reason})` : ''}`);
    } else if (_said) past = line.some(([k, r]) => reportWhenOf(r, k) > _said + 59999) || !!(cur && Math.max(Number(cur.startedAt) || 0, Number(cur.resumedAt) || 0, Number(cur.pausedAt) || 0) > _said + 59999);
    if (!fixed) {
    //  5.68: 철수한 호기의 시작·재개는 «돌아왔다» 는 보고다 — 진행 표시가 그대로 남아 있어도 적는다(utils.craneLeftSpansOf 가 그때부터 일하는 호기로 읽는다).
    const gone = craneLeftSpansOf(voyage).some((x) => x.no === crewCraneNo(equip) && nowMs > x.from && nowMs < x.until), redoHint = (v) => (_said ? ` 시각이 틀렸으면 «${clockText(_said)} ${equip} ${KO_MODE[mode]} ${v}로 고쳐» 라고 말해 주세요.` : '');
    const last = _said && p.verb === 'done' ? line.filter(([k, r]) => reportWhenOf(r, k) <= _said + 59999).sort((x, y) => reportWhenOf(y[1], y[0]) - reportWhenOf(x[1], x[0]))[0] : null;
    if (last && last[1].action === act && !workedBetween(voyage, equip, reportWhenOf(last[1], last[0]), _said)) return { ask: `${equip} ${koJosa(KO_MODE[mode], '은')} ${clockText(reportWhenOf(last[1], last[0]), nowReal)} 에 이미 완료로 적혀 있어요 ${ALREADY}${redoHint('완료')}` };
    //  같은 사유·같은 사람의 중단이 이미 적혀 있고 그 뒤로 일한 적이 없으면 같은 중단이다 — 사유나 사람이 다르거나(시각을 붙여 말함) 그 사이 일했으면(01:00 우천 · 04:05 우천) 새 중단이다.
    if (p.verb === 'pause' && !gone) {
      const p0 = line.filter(([k, r]) => reportWhenOf(r, k) <= nowMs + 59999).sort((x, y) => reportWhenOf(y[1], y[0]) - reportWhenOf(x[1], x[0]))[0], r0 = p0 && p0[1].action === act ? p0[1] : null;
      const t0 = !past && st === 'paused' ? Number(cur.pausedAt) || 0 : _said && r0 ? reportWhenOf(r0, p0[0]) : 0, why0 = !past && st === 'paused' ? cur.pauseReason : r0 && r0.reason;
      if ((t0 || (!past && st === 'paused')) && !(t0 && workedBetween(voyage, equip, t0, nowMs)) && !(_said && ((p.reason && plainWhy(p.reason) !== plainWhy(why0) && !sameReason(p.reason, why0)) || (r0 && r0.by && by && r0.by !== by)))) return { ask: `${equip} ${koJosa(KO_MODE[mode], '은')} 이미 중단 중이에요(사유 ${why0 || '없음'}) 🐱 다시 적지 않았어요.${redoHint('중단으')}` };
    }
    if (!past && !gone) {
    if (p.verb === 'start' && st === 'running') return { ask: `${equip} ${koJosa(KO_MODE[mode], '은')} 이미 진행 중이에요 🐱 다시 적지 않았어요.` };
    if (p.verb === 'resume' && st === 'running') return { ask: `${equip} ${koJosa(KO_MODE[mode], '은')} 이미 진행 중이에요 🐱 재개로 적지 않았어요.` };
    if (p.verb === 'start' && st === 'paused') return { ask: `${equip} ${koJosa(KO_MODE[mode], '은')} 중단 중이에요 🐱 «${equip} ${KO_MODE[mode]} 재개» 라고 말해 주세요. 아직 안 적었어요.` };
    }
    const base = { mode, vsl, voy: voyOf(mode) };
    if (!past && (p.verb === 'start' || p.verb === 'resume')) {
      const o = otherRunningWork(activeWork, equip, mode);
      if (o) {
        const reason = switchReasonOf(mode, p.verb === 'resume' ? 'resume' : 'start');
        const oRow = o.row || { mode: o.mode, vsl, voy: voyOf(o.mode) };
        writes.push({ aw: { equip, mode: o.mode, val: { ...oRow, status: 'paused', pausedAt: nowMs, pauseReason: reason } } });
        writes.push({ report: { type: 'work_status', action: `${o.mode}_pause`, mode: o.mode, equip, reason, by, ...tag,
          message: buildWorkStatusMessage({ vsl, voy: voyOf(o.mode), action: `${o.mode}_pause`, time: nowMs, reason, equip }) } });
        said.push(`${equip} ${KO_MODE[o.mode]} 중단(사유 ${reason})`);
      }
    }
    if (!past && p.verb === 'start') writes.push({ aw: { equip, mode, val: { ...base, status: 'running', startedAt: nowMs } } });
    if (!past && p.verb === 'resume') writes.push({ aw: { equip, mode, val: { ...(cur || base), status: 'running', resumedAt: nowMs, pauseReason: null } } });
    if (!past && p.verb === 'pause') writes.push({ aw: { equip, mode, val: { ...(cur || base), status: 'paused', pausedAt: nowMs, pauseReason: p.reason } } });
    if (!past && p.verb === 'done') writes.push({ aw: { equip, mode, val: null } });
    const action = p.verb === 'resume' ? `${mode}_resume` : `${mode}_${p.verb}`;
    const msg = buildWorkStatusMessage({ vsl, voy: voyOf(mode), action: p.verb === 'resume' ? `${mode}_start` : action, time: nowMs, reason: p.reason || undefined, equip }) + (p.verb === 'resume' ? '\n(재개)' : '');
    writes.push({ report: { type: 'work_status', action, mode, equip, ...(p.reason ? { reason: p.reason, ...meal } : {}), ...(p.verb === 'done' && !cur ? { manual: true } : {}), by, ...tag, message: msg } });
    said.push(`${equip} ${KO_MODE[mode]} ${KO_VERB[p.verb]}${p.reason ? `(사유 ${p.reason})` : ''}`);
    }
  } else if (p.kind === 'hatch') {
    const again = _said && p.action && p.bays.length ? againOf((r) => r.type === 'hatch' && r.action === p.action && r.equip === equip && (r.bays || []).map((b) => String(+b)).join() === p.bays.join()) : null;
    if (again && again.ask) return again;
    if (again) {
      const n0 = p.panelCount || again.r.panelCount;
      fixed = again.said;
      writes.push(again.fix({ panelCount: n0, message: buildHatchMessage({ vsl, voy: voyOf(again.r.mode), bays: again.r.bays, action: p.action, time: _said, equip, panelCount: n0 }) }));
      said.push(`${p.bays.join('·')}번 베이 해치커버 ${p.action === 'open' ? '열림' : '닫힘'} ${n0}장 · ${equip}`);
    } else {
    if (!p.action) return { ask: '해치커버를 열었어요, 닫았어요? 🐱 아직 안 적었어요.' };
    if (!p.bays.length) return { ask: '몇 번 베이 해치커버예요? 🐱 «14번 베이 해치 열었어» 처럼 말해 주세요.' };
    const mode = modeForEquip(voyage, activeWork, equip, '') || 'discharge';
    //  감사 상2 — 그 배 자료에 없는 베이는 적지 않고 되묻는다(20피트 베이 앞뒤까지 본다).
    const have = new Set();
    for (const m of ['discharge', 'loading']) for (const c of Object.values(((voyage || {})[m] || {}).ediContainers || {})) { const b = parseInt(c && c.bay, 10); if (b > 0) have.add(b); }
    const miss = have.size ? p.bays.filter((b) => ![+b - 1, +b, +b + 1].some((x) => have.has(x))) : [];
    if (miss.length) return { ask: `${miss.join('·')}번 베이는 이 배 자료에 없어요 🐱 베이 번호를 다시 말해 주세요. 아직 안 적었어요.` };
    const all = [];
    for (const m of ['discharge', 'loading']) for (const c of Object.values(((voyage || {})[m] || {}).ediContainers || {})) if (c) all.push(c);
    let pairs = {};
    try { pairs = getBayPairs(all, info.imo || '', info.vsl || '') || {}; } catch (e) { console.warn('[미르 작업보고] 베이 짝 계산 실패 — 짝 없이 셉니다', e); }
    let n = p.panelCount || 0, how = '말한 장수';
    if (!(n > 0)) {
      try {
        const d = hatchPanelDetailOf(voyage, mode, p.bays, getShipBayDictData(info.imo || '', info.vsl || ''), (b) => bayGroupCenter(b, pairs), p.action, { withLoad: true });
        if (d && d.count > 0) { n = d.count; how = '앱이 센 장수'; }
      } catch (e) { console.warn('[미르 작업보고] 해치 장수 계산 실패', e); }
    }
    if (!(n > 0)) return { ask: `${p.bays.join('·')}번 베이 커버 장수를 앱이 못 셌어요 🐱 «${p.bays.join(' ')}번 베이 해치 ${p.action === 'open' ? '열었어' : '닫았어'} 2장» 처럼 장수를 붙여 주세요. 아직 안 적었어요.` };
    const msg = buildHatchMessage({ vsl, voy: voyOf(mode), bays: p.bays, action: p.action, time: nowMs, equip, panelCount: n });
    writes.push({ report: { type: 'hatch', action: p.action, mode, bays: p.bays, equip, panelCount: n, by, ...tag, message: msg } });
    const hd = {};
    for (const b of p.bays) { const c = bayGroupCenter(b, pairs); if (c != null) hd[String(c)] = p.action; }
    if (_said) for (const r of Object.values((voyage && voyage.reports) || {})) if (r && r.type === 'hatch' && reportWhenOf(r) > _said) for (const b of r.bays || []) { const c = bayGroupCenter(b, pairs); if (c != null) delete hd[String(c)]; }   // 5.68: 그 뒤에 다른 해치 보고가 이미 있으면 지금 해치 표시는 안 건드린다
    if (Object.keys(hd).length) writes.push({ hatchDone: hd });
    said.push(`${p.bays.join('·')}번 베이 해치커버 ${p.action === 'open' ? '열림' : '닫힘'} ${n}장(${how}) · ${equip}`);
    }
  } else if (p.kind === 'conbox') {
    if (!p.type || !(p.count > 0)) return { ask: '콘박스 몇 자(20·40) 몇 개예요? 🐱 «1호기 콘박스 20자 3개» 처럼 말해 주세요.' };
    const again = _said ? againOf((r) => r.type === 'conbox' && r.equip === equip && String(r.conBoxType) === String(p.type) && Number(r.conBoxCount) === p.count) : null;
    if (again && again.ask) return again;
    const mode = modeForEquip(voyage, activeWork, equip, '');
    if (again) { fixed = again.said; writes.push(again.fix({ message: buildConBoxMessage({ vsl, voy: voyOf(mode), type: p.type, count: p.count, time: _said, equip }) })); }
    else writes.push({ report: { type: 'conbox', conBoxType: p.type, conBoxCount: p.count, equip, by, ...tag,
      message: buildConBoxMessage({ vsl, voy: voyOf(mode), type: p.type, count: p.count, time: nowMs, equip }) } });
    said.push(`${equip} 콘박스 ${p.type}자 ${p.count}개`);
  } else return { ask: '무슨 보고인지 못 알아들었어요.' };
  if (_said) for (const w of writes) if (w.report) w.report.saidAt = _said;   // 보고 키(ts)는 적은 때, 일어난 때는 saidAt
  const _hm = _said || fixAt ? ` ${clockText(_said || fixAt)}부터` : '';
  const tail = S.unknown ? ` «${S.unknown}» 은 명단에 없어 이름은 안 적었어요.` : '';
  return { writes, by: wroteBy, who, said: said.join(' · ') + _hm, readback: `📝 ${vsl} ${clockText(fixAt || nowMs, nowReal)} ${wroteBy} ${said.join(' · ')} — ${fixed || `${by} 이름으로 적었어요(${who.src})`}. ${CANCEL_HINT}${tail}` };
}

/** 5.68 — 저장한 뒤의 말. 서버 확인을 아직 못 받고 줄 서 있으면(undo.queued) «적었어요» 라고 하지 않는다. */
export const mirDoneText = (plan, undo) => (undo && undo.queued ? `${plan.readback.split(' — ')[0]} — 신호가 약해 아직 저장 확인을 못 받았어요. 연결되면 저장돼요(그때까지 앱을 닫지 마세요) 🐱` : plan.readback);
/** «보고 취소» 뒤의 말 — 지운 건수와 되돌린(5.68 시각 바로잡기 전으로) 건수. */
export const mirUndoText = (r) => `↩ 방금 적은 작업보고 ${[r.n ? `${r.n}건을 지웠어요` : '', r.back ? `${r.back}건을 바로잡기 전으로 되돌렸어요` : ''].filter(Boolean).join(' · ') || '0건을 지웠어요'} 🐱` + (r.kept.length ? ` (${r.kept.join('·')} 진행 중 표시는 그 사이 바뀌어서 그대로 뒀어요)` : '');
/** 5.68 — 저장 실패의 말. 되읽기를 못 한 것(unverified)은 «아무것도 바뀌지 않았다» 고 하지 않는다. */
export const mirFailText = (e) => {
  const why = e && e.message ? String(e.message).split('\n')[0] : '연결을 확인하고 다시 말해 주세요';
  return e && e.unverified ? `⚠ 작업보고가 제대로 적혔는지 확인하지 못했어요 — ${why} 🐱` : `⚠ 작업보고를 적지 못했어요(아무것도 바뀌지 않았어요) — ${why} 🐱`;
};
//  5.68 — 보고는 한 건씩 차례로 적는다. «1호기 철수» 바로 뒤의 «04:21 1호기 철수» 가 앞 보고를 못 보고 두 건이 되지 않게.
let _turn = Promise.resolve();
export const mirReportTurn = (job) => { const r = _turn.then(job, job); _turn = r.catch((e) => { console.warn('[5.68] 앞 보고가 끝나지 못함 — 다음 보고는 이어 간다', e); }); return r; };
