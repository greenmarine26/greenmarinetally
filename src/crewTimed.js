// 시각이 붙은 호기 교대 말(«12:30 박진우 1호기 이형출과 교대» · «1호기 12:30부터 박진우»)을 읽고 맞춰 보는 판정 한 벌 — TallyOne 5.22
//   검수사 2026-11-23 14:21 «금일주간 연태 근무 1호기 이형출 2호기 김성일 냉동점검 박진우 12:30 박진우 1호기 이형출과 교대 13:30 이형출 2호기 김성일과 교대»
//   · 14:29 «15:00 김성일 1호기 박진우 교대 15:30 박진우 2호기 이형출 교대 … 이런식으로 19시 전후까지 갈듯»
//   실측 — 14:16 «1호 12:30부터 박진우» 를 다섯 번 넣었는데 앱이 시각을 못 읽어 «14:17 부터 박진우» 로만 적혀 1호기 11:00~12:30 36대가 박진우로 붙었다.
//   기록 자리는 5.16 공동 담당의 «바뀐 시각» 기록(info.crewPoolLog)과 같다 — 이름 구간은 utils.mergeCrewPoolLog 한 벌이 맡는다.
//   5.68 — 시각은 spokenClock 한 벌로 읽는다(«새벽 1시»·«01시 30분»·어제/오늘) · «1호기 김성일 최관식 교대»·«김성일에서 최관식으로 1호기 교대»·«1호기 최관식으로 교대» 도 받는다(누가 나갔는지는 그 시각 그 호기 등록으로 정한다).
import { matchStaffName, crewShiftKey, crewNameAt, crewPlacesOf } from './utils.js';
import { allStaffNames } from './staffList.js';
import { spokenClockOf, agoMs } from './spokenClock.js';
import { readReportWords, dropShip, spaceNames, notDoneOf, withoutNames } from './reportWords.js';

const TIME = '§(\\d+)§';   // 말한 시각이 있던 자리(몇 번째 시각)
const NAME = '([가-힣]{2,4}?)';
const AHEAD_MS = 14 * 3600000;

const nm = (w, list) => { const s = String(w || '').replace(/(?:님|씨|이가|이는|은|는|이|가)$/, ''); return matchStaffName(s, list) || matchStaffName(String(w || ''), list) || ''; };

/** 시각이 붙은 교대 말 → { base:[{no,name}], swaps:[{hh,mm,no,name,from}], unknown:[], loose:[] } · 아니면 null.
 *  ① «HH:MM 이름 N호기 (이름과) 교대» ② «N호기 HH:MM부터 이름». 첫 시각 앞의 «N호기 이름» 은 그 조 처음 등록(base).
 *  ⚠ «작업·양하·선적·들어갔·투입·시작» 이 있으면 시작 알림이다 — 교대로 읽지 않는다(5.22 감사 중3). */
export function parseTimedCrew(text, names = null) {
  const S = dropShip(String(text || '').replace(/\s+/g, ' ')), raw = spaceNames(S.text, Array.isArray(names) ? names : null), sh = S.ship ? { ship: S.ship, voy: S.voy } : {};   // 5.68: 배 이름은 어디에 붙어도 걷어 낸다(말한 배는 적는 쪽이 열린 배와 맞춰 본다)
  if (!/\d\s*호/.test(raw)) return null;   // «1호 12:30부터 박진우» — «호기» 의 «기» 를 빼고 말해도 받는다
  if (/몇|누구|누가|어디|언제|맞아|맞나|맞지|아니|\?|교대\s*(?:표|순서|시간표)|취소|지워|삭제/.test(raw)) return null;
  if (/작업|양하|선적|들어갔|들어가|투입|시작|출근/.test(raw)) return null;
  const list = Array.isArray(names) ? names : allStaffNames();
  const nd = /교대/.test(raw) ? notDoneOf(withoutNames(raw, list)) : '';   // 5.68: 물음·부정·남의 말은 교대가 아니다. 예정은 앞으로의 시각을 댄 말만 받는다(5.22)
  if (nd && nd !== 'plan') return null;
  const ck = spokenClockOf(raw);
  if (!ck) { const one = nd ? null : oneSwapOf(raw, list, { at: NOW_AT, hits: [{ at: NOW_AT }] }, () => ({ hh: '', mm: '', at: NOW_AT })); return one && { ...one, ...sh }; }   // 5.68: 시각을 안 말한 교대는 지금의 교대다(«2호기 김철수 홍길동 교대»)
  let t = '', from0 = 0;
  ck.hits.forEach((h, i) => { t += `${raw.slice(from0, h.i)} §${i}§ `; from0 = h.end; });
  t = (t + raw.slice(from0)).replace(/\s+/g, ' ');
  const timeOf = (i) => { const h = ck.hits[+i], a = h.at, x = /(\d{1,2})\D+(\d{1,2})/.exec(a.label || ''); if (a.rel != null) return { hh: a.label, mm: '', at: a }; return { hh: String(a.bad ? (x ? x[1] : a.label) : a.hh).padStart(2, '0'), mm: String(a.bad ? (x ? x[2] : 0) : a.mm).padStart(2, '0'), at: a, since: /(?:부터|에)$/.test(raw.slice(h.i, h.end)) }; };
  const swaps = []; const unknown = []; const spans = [];
  const r1 = new RegExp(`${TIME}\\s*${NAME}\\s*(?:이|가|은|는|님)?\\s*(\\d)\\s*호기\\s*(?:에서\\s*)?(?:${NAME}\\s*(?:님)?\\s*(?:과|와|하고|랑)?)?\\s*교대`, 'g');
  let m;
  while ((m = r1.exec(t))) {
    const name = nm(m[2], list); const from = m[4] ? nm(m[4], list) : '';   // 앞사람 자리가 명단 밖 낱말(«점심»)이면 앞사람을 모르는 것으로 둔다(감사 하)
    spans.push([m.index, m.index + m[0].length]);
    if (!name) { unknown.push(m[2]); continue; }
    const { since, ...w } = timeOf(m[1]);
    swaps.push({ ...w, no: +m[3], name, from, pos: m.index });
  }
  const r2 = new RegExp(`(\\d)\\s*호기?\\s*${TIME}\\s*${NAME}(?![가-힣])`, 'g');
  while ((m = r2.exec(t))) {
    const { since, ...w } = timeOf(m[2]); if (!since) continue;   // «1호기 12:30부터 박진우» — «부터·에» 가 있어야 교대 말이다
    const a = m.index, b = m.index + m[0].length;
    if (spans.some(([x, y]) => a < y && b > x)) continue;   // ①과 겹치면 ①만(감사 하 — 한 사람이 같은 시각 두 호기)
    if (/^\s*(?:으로|로|과|와|하고|랑)?\s*교대/.test(t.slice(b))) continue;   // «1호기 01:00에 최관식으로 교대» 는 아래 ③
    spans.push([a, b]);
    const name = nm(m[3], list);
    if (!name) { unknown.push(m[3]); continue; }
    swaps.push({ ...w, no: +m[1], name, from: '', pos: a });
  }
  if (!swaps.length) { const one = nd ? null : oneSwapOf(raw, list, ck, timeOf); return one && { ...one, ...sh }; }
  const first = Math.min(...spans.map((x) => x[0]));
  const base = []; const loose = [];
  const r3 = /(\d)\s*호기?\s*([가-힣]{2,4})/g;
  while ((m = r3.exec(t))) {
    const a = m.index; if (spans.some(([x, y]) => a >= x && a < y)) continue;
    const name = nm(m[2], list); if (!name) continue;
    if (a < first) { if (!base.some((q) => q.no === +m[1])) base.push({ no: +m[1], name }); }
    else loose.push(`${m[1]}호기 ${name}`);   // 시각 뒤에 시각 없이 붙은 «2호기 이형출» — 적지 않고 답에서 알린다(감사 하)
  }
  swaps.sort((a, b) => a.pos - b.pos);
  return { base, swaps: swaps.map(({ pos, ...x }) => x), unknown: [...new Set(unknown)], loose, ...sh };
}

const NOW_AT = { rel: 0, exact: true, day: null, label: '지금' };
//  ③ 5.68 — 교대 하나를 다른 차례로 말한 것. 누가 나가고 누가 들어왔는지는 여기서 정하지 않고 cand 로 넘긴다(그 시각 그 호기에 등록된 사람이 나간 사람 — timedCrewPlanOf).
//    조사가 가리키면(«…에서 …으로»·«…과 교대») 함께 넘겨 등록과 어긋날 때 묻는다.
function oneSwapOf(raw, list, ck, timeOf) {
  if (ck.hits.length !== 1 || !/교대/.test(raw) || /철수|이동|복귀|중단|완료|재개|주간|야간|다음\s*조|교대\s*(?:시간|조(?![가-힣])|근무|때|자(?![가-힣]))/.test(withoutNames(raw, list))) return null;
  const W = readReportWords(raw, list), nos = [...W.core.matchAll(/(?<!\d)(\d{1,3})\s*호기?/g)].map((x) => x[1]);
  if (nos.length !== 1 || !/^[1-9]$/.test(nos[0]) || W.names.length > 2) return null;
  const left = W.core.replace(/\d\s*호기?(?:에서|은|는|이|가|를|을|도)?/g, ' ').replace(/(?:사람|인원|검수원)?\s*교대(?:로|를)?(?:\s*(?:했어요|했어|했음|했습니다|했다|하였음|함|됨|됐어요|됐어|완료|끝|입니다|이야|요|지금|방금))*/, ' ').replace(/[→➡>\-~/,·]+/g, ' ').replace(/\s+/g, ' ').trim();
  const words = left.split(' ').filter((w) => w && !/^(?:점심|식사|야식|저녁|검수원|사람|서로|지금|방금|으로|로|및)$/.test(w));
  if (words.length > 2 - W.names.length || words.some((w) => !/^[가-힣]{2,5}$/.test(w))) return null;
  const unknown = words.map((w) => w.replace(/(?:에서|으로|로|과|와|하고|랑|이|가|은|는|님|씨)$/, ''));
  if (!W.names.length && unknown.length) return null;   // 아는 이름이 하나도 없으면 교대 말로 보지 않는다
  const { since, ...w } = timeOf(0);
  return { base: [], swaps: [{ ...w, no: +nos[0], name: W.names.map((x) => x.name).join('·'), from: '', cand: W.names.map((x) => ({ name: x.name, dir: x.josa === '에서' || /^(?:과|와|하고|랑|이랑)$/.test(x.josa) ? 'from' : /^(?:으로|로)$/.test(x.josa) ? 'to' : '' })) }], unknown, loose: [] };
}
//  나간 사람·들어온 사람 — 그 시각 그 호기에 등록된 사람이 나간 사람이다. 말한 방향이 등록과 어긋나거나 둘 다 등록이 아니면 묻는다.
function whoSwapped(x, reg) {
  const [a, b] = x.cand;
  if (!a) return { why: 'noName' };
  if (!b) return a.dir === 'from' && a.name === reg ? { why: 'noTo' } : a.name === reg ? { why: 'same' } : { name: a.name, from: reg };
  const out = a.name === reg ? a : b.name === reg ? b : null, inn = out === a ? b : a;
  if (!out) return { why: 'notReg' };
  return out.dir === 'to' || (inn.dir === 'from' && out.dir !== 'from') ? { why: 'clash' } : { name: inn.name, from: out.name };
}

//  말한 «HH:MM» 을 실제 시각으로 — 지금 조(조 시작 2시간 안이거나 조 사이 빈 시간이면 앞 조부터) 시작 뒤 · 지금+14시간 안에서 지금에 가장 가까운 날.
//    카페리는 17:30 뒤에도 주간 사람이 이어서 한다(검수사 «19시 전후까지») — 17:45 의 «17:00» 은 오늘 17:00 이다(감사 중4).
function windowOf(nowMs) {
  const sk = crewShiftKey(undefined, nowMs, 0);
  const early = nowMs < sk.startMs || nowMs - sk.startMs < 2 * 3600000;
  const L = early ? crewShiftKey(undefined, sk.startMs - 6 * 3600000, 0).startMs : sk.startMs;
  return { L, U: nowMs + AHEAD_MS };
}
function resolveMs(x, nowMs) {
  const at = x.at || { hh: Number(x.hh), mm: Number(x.mm) || 0, exact: true, day: null };
  if (at.rel != null) { const t = agoMs(at, nowMs); return t >= windowOf(nowMs).L ? t : -1; }   // «30분 전에»
  if (at.bad || !Number.isFinite(at.hh) || at.hh < 0 || at.hh > 23 || at.mm < 0 || at.mm > 59) return 0;
  const { L, U } = windowOf(nowMs);
  const c = [];
  for (const h of (at.exact || at.hh > 12 ? [at.hh] : [at.hh, (at.hh + 12) % 24])) for (const off of (at.day == null ? [-1, 0, 1] : [at.day])) {
    const d = new Date(nowMs); d.setDate(d.getDate() + off); d.setHours(h, at.mm, 0, 0); const t = d.getTime();
    if (at.md && (d.getDate() !== at.md[1] || (at.md[0] && d.getMonth() + 1 !== at.md[0]))) continue;
    if (t >= L && t <= U) c.push(t);
  }
  return c.length ? c.reduce((a, b) => (Math.abs(b - nowMs) < Math.abs(a - nowMs) ? b : a)) : -1;
}

//  그 시각의 조 — 조 사이 빈 시간(17:30~19:00 · 06:30~08:00)은 앞 조다(카페리는 주간 사람이 19시 전후까지 이어 한다 · 재감사 상2).
export function keyFor(ms) {
  const sk = crewShiftKey(undefined, ms, 0);
  return ms < sk.startMs ? crewShiftKey(undefined, sk.startMs - 6 * 3600000, 0) : sk;
}
const regOf = (info, sk, no) => { const e = info && info.craneCrew && info.craneCrew[sk] && info.craneCrew[sk][`${no}호기`]; if (!e) return null; if (typeof e === 'object' && e.leftAs === 'admin') return null;   /* 5.26 재감사 중C: 관리자로 돌아간 칸은 등록 없음(교대 말이 칸을 다시 써 김성일을 되살리던 것) */ const name = typeof e === 'string' ? e.trim() : String(e.name || '').trim(); return name ? { name, at: Number(e.at) || 0, pool: !!(e && e.pool) } : null; };

/** 시각을 풀고 앞사람을 채운다. info(그 배 info)가 있으면 그 조 등록을 함께 본다.
 *  반환 { ok, why?, shiftKey, shiftStart, start:{no:name}, keep:[no], items:[{ms,no,name,from,plan}], drop:[logKey] }
 *  ⚠ 앞사람을 모르면(처음 등록·말한 앞사람·그 시각 전에 적힌 등록 어느 것도 없음) 묻고 안 적는다(감사 상1 — 14:17 등록이 12:30 앞까지 덮던 것). */
export function timedCrewPlanOf(tc, nowMs = Date.now(), info = null, voyage = null) {
  //  5.68: 앞사람은 호기 이동 보고까지 따라간다(utils.crewPlacesOf 한 벌 — «1호기 철수 2호기로» 뒤 2호기 교대의 앞사람은 1호기에서 온 사람). voyage 를 안 주면 조 등록·교대만.
  const nameAt = (ms, no) => { const P = voyage ? crewPlacesOf({ ...voyage, info: info || voyage.info }, ms) : null; return P && P.moved ? P.cranes[no] || '' : info ? crewNameAt(info, ms, `${no}호기`) : ''; };
  if (!tc || !Array.isArray(tc.swaps) || !tc.swaps.length) return { ok: false, why: 'none' };
  const items = tc.swaps.map((x) => ({ ...x, ms: resolveMs(x, nowMs) }));
  const badT = items.find((x) => x.ms === 0);
  if (badT) return { ok: false, why: 'badTime', at: badT };
  const early = items.find((x) => x.ms < 0);
  if (early) return { ok: false, why: 'otherShift', at: early, shiftKey: crewShiftKey(undefined, nowMs, 0).key };
  //  5.22-01 (라이브 확인 16:41 «06:00 박진우 1호기 이형출과 교대» 가 내일 06:00 예정으로 적힘 — 되돌림): 앞으로의 교대는 지금 조(조 사이 빈 시간은 앞 조)
  //    안에서만 받는다. 다음 조 교대는 그 조가 되면 말한다.
  const nowKey = keyFor(nowMs).key;
  const far = items.find((x) => x.ms > nowMs && keyFor(x.ms).key !== nowKey);
  if (far) return { ok: false, why: 'nextShift', at: far, shiftKey: nowKey };
  for (const x of items) if (x.cand) {   // 5.68: 누가 나갔는지 등록으로 정한다
    //  «2호기 김철수 홍길동 교대» 를 지금의 교대로 적은 뒤 같은 말을 또 하거나 답을 다시 그리면, 이제 등록이 홍길동이라 거꾸로 읽힌다 — 방금(30분 안) 적은 그 두 사람의 교대면 이미 적은 것이다(나간 사람 → 들어온 사람 차례로 말했으면 그 조 내내).
    if (x.at && x.at.rel === 0 && x.cand.length === 2 && info) {
      const l = Object.values(info.crewPoolLog || {}).filter((e) => e && crewNo(e.equip) === x.no && Number(e.at) <= nowMs && keyFor(Number(e.at)).key === nowKey).sort((p, q) => Number(q.at) - Number(p.at))[0], [c1, c2] = x.cand.map((c) => c.name);
      if (l && ((l.from === c1 && l.name === c2) || (l.from === c2 && l.name === c1 && nowMs - Number(l.at) < 30 * 60000))) return { ok: false, why: 'already', at: { ...x, ms: Number(l.at), name: l.name, from: l.from }, shiftKey: nowKey };
    }
    const r = whoSwapped(x, nameAt(x.ms - 1, x.no));
    if (r.why) return { ok: false, why: r.why, at: { ...x, reg: nameAt(x.ms - 1, x.no) }, shiftKey: nowKey };
    x.name = r.name; x.from = r.from || '';
  }
  items.sort((a, b) => a.ms - b.ms);   // 호기별로 따로 말해 순서가 섞여도 시각 순으로(감사 하)
  const sk = keyFor(items[0].ms);
  //  그 조 처음 상태 — ① 말한 처음 등록(base)은 조 시작부터로 적는다.
  //    ② 그 호기가 이 교대 시각 «전에» 적힌 등록이 있으면 그 등록·교대 기록이 이미 앞사람을 안다 — 등록은 건드리지 않고 앞사람은 그 시각 직전 이름(crewNameAt).
  //    ③ 등록이 없거나 이 교대 «뒤에» 적힌 것(14:17 에 적은 1호기 박진우 — 그 앞은 모른다)이면 말한 앞사람을 조 시작부터로 적는다. 앞사람을 말하지 않았으면 묻는다(감사 상1).
  const start = {}; const prior = {};
  for (const b of tc.base || []) start[b.no] = b.name;
  const firstOf = {}; for (const x of items) if (!firstOf[x.no]) firstOf[x.no] = x;
  for (const [no, x] of Object.entries(firstOf)) {
    if (start[no]) continue;
    const xk = keyFor(x.ms).key;
    const r = regOf(info, xk, +no);
    if (r && !r.pool && r.at && r.at <= x.ms) { prior[no] = nameAt(x.ms - 1, no) || r.name; continue; }
    if (xk !== sk.key) { start[no] = ''; continue; }   // 다른 조의 처음 상태는 여기서 적지 않는다 — 앞사람을 묻는다
    start[no] = x.from || '';
  }
  const state = {}; for (const no of new Set([...Object.keys(start), ...Object.keys(prior)])) state[no] = start[no] || prior[no] || '';
  const out = [];
  for (const x of items) {
    const from = x.from || state[x.no] || '';
    if (!from) return { ok: false, why: 'noFrom', at: x, shiftKey: sk.key };
    if (from === x.name) return { ok: false, why: 'same', at: x, shiftKey: sk.key };
    for (const k of Object.keys(state)) if (state[k] === x.name) state[k] = '';   // 한 사람은 한 호기에만(mergeCrewPoolLog 와 같은 규칙)
    state[x.no] = x.name;
    out.push({ ms: x.ms, no: x.no, name: x.name, from, plan: x.ms > nowMs });
  }
  //  그 조의 다른 호기 등록 시각도 조 시작으로 맞춘다 — 늦게 적힌 등록 시각에서 교대가 처음 상태로 되돌아가지 않게(감사 상2 · utils.craneCrewOf regAt)
  const keep = [];
  const cc = (info && info.craneCrew && info.craneCrew[sk.key]) || {};
  const wroteStart = Object.values(start).some(Boolean);   // 처음 상태를 조 시작으로 적을 때만 — 안 적으면 등록 시각을 건드리지 않는다
  if (wroteStart) for (const k of Object.keys(cc)) { const mm = /^(\d)\s*호기$/.exec(k); if (!mm || start[+mm[1]]) continue; const r = regOf(info, sk.key, +mm[1]); if (r && !r.pool) { const raw = cc[k]; keep.push({ no: +mm[1], name: r.name, src: raw && typeof raw === 'object' ? String(raw.src || '') : '', wat: Number(raw && raw.wat) || 0, inAt: Number(raw && (raw.inAt || (Number(raw.at) !== sk.startMs && raw.at))) || 0 }); } }
  //  다시 말하면 그 호기의 옛 예정(plan)은 지운다 — 첫 새 시각 뒤 것만(감사 중5)
  const drop = [];
  const lg = (info && info.crewPoolLog) || {};
  //    재감사 중1 — 지울 것은 «지금보다 뒤» 이고 «이번 말에 그 호기의 새 예정이 있을 때» 그 새 예정 첫 시각 뒤의 것만. 확인·정정(지난 교대)만 말하면 예정은 그대로 둔다.
  const firstPlan = {}; for (const x of out) if (x.plan && !firstPlan[x.no]) firstPlan[x.no] = x.ms;
  for (const [k, e] of Object.entries(lg)) { const no = crewNo(e && e.equip); if (e && e.plan && Number(e.at) > nowMs && firstPlan[no] && Number(e.at) >= firstPlan[no] && !out.some((x) => `${x.ms}_${x.no}` === k)) drop.push(k); }
  return { ok: true, shiftKey: sk.key, shiftStart: sk.startMs, start, keep, items: out, drop };
}
const crewNo = (e) => { const m = /(\d)\s*(?:호기)?$/.exec(String(e || '').trim()); return m ? +m[1] : 0; };

const hm = (ms) => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

/** 미르 답 한 벌 — 엔진과 화면이 같은 글을 쓴다. */
//    saved — 이미 저장한 계획(fbSaveTimedCrew 가 돌려준 것). 주면 다시 계산하지 않고 적은 그대로 말한다.
export function timedCrewText(tc, shipLabel = '', nowMs = Date.now(), info = null, voyage = null, saved = null) {
  const pl = saved || timedCrewPlanOf(tc, nowMs, info, voyage);
  const sl = shipLabel ? shipLabel + ' ' : '';
  const unk = (tc && tc.unknown && tc.unknown.length) ? `\n⚠ «${tc.unknown.join('» · «')}» 은 검수원 명단에 없어 뺐어요.` : '';
  const loose = (tc && tc.loose && tc.loose.length) ? `\n⚠ «${tc.loose.join('» · «')}» 은 시각이 없어 적지 않았어요 — «HH:MM 이름 N호기 교대» 로 말씀해 주세요.` : '';
  if (!pl.ok) {
    const a = pl.at || {};
    const said = a.at && a.at.rel === 0 ? '지금' : a.hh != null ? `${a.hh}:${String(a.mm || '00').padStart(2, '0')}` : '';
    if (pl.why === 'nextShift') return `🤔 ${sl}${said} 교대는 지금 조(${pl.shiftKey}) 가 아니라 다음 조 시각이에요. 아직 적지 않았어요 — 지난 시각이면 날짜가 헷갈린 것이니 지금 조 시각으로, 다음 조 교대면 그 조가 되면 말씀해 주세요.${unk}`;
    if (pl.why === 'already') return `📝 ${sl}${hm(a.ms)} ${a.no}호기 ${a.name}(←${a.from}) 교대는 이미 적혀 있어요 🐱 다시 적지 않았어요.`;
    if (pl.why === 'badTime') return `🤔 ${sl}«${said}» 은 시각으로 못 읽었어요. 아직 적지 않았어요.${unk}`;
    if (pl.why === 'otherShift') return `🤔 ${sl}${said} 교대는 지금 조(${pl.shiftKey}) 시작 전이거나 너무 먼 시각이에요. 아직 적지 않았어요 — 지금 조 이야기로 다시 말씀해 주세요.${unk}`;
    if (/^(?:noName|noTo|notReg|clash)$/.test(pl.why)) {
      const both = (a.cand || []).map((c) => c.name).join('·');
      const why = pl.why === 'noName' ? '누가 누구와 바꿨는지 못 들었어요' : pl.why === 'noTo' ? `${both} 다음에 누가 왔는지 못 들었어요` : pl.why === 'clash' ? `앱에는 그때 ${a.no}호기가 ${a.reg}인데 말씀하신 차례와 달라요` : `${both} 둘 다 그때 ${a.no}호기에 등록돼 있지 않아요(앱에는 ${a.reg || '아무도 없음'})`;
      return `🤔 ${sl}${hm(a.ms)} ${a.no}호기 교대 — ${why}. 아직 적지 않았어요 — «${hm(a.ms)} 김철수 ${a.no}호기 홍길동과 교대»(들어온 사람 · 나간 사람) 처럼 말씀해 주세요.${unk}`;
    }
    if (pl.why === 'noFrom') return `🤔 ${sl}${hm(a.ms)} 전에 ${a.no}호기는 누구였습니까? 앞사람을 몰라 아직 적지 않았어요 — «${hm(a.ms)} ${a.name} ${a.no}호기 홍길동과 교대» 처럼 앞사람까지 말씀해 주세요.${unk}${loose}`;
    if (pl.why === 'same') return `🤔 ${sl}${hm(a.ms)} 전에 ${a.no}호기는 누구였습니까? 앱에는 그 전에도 ${a.name}으로 적혀 있어 아직 적지 않았어요 — 그 전에 누구였는지 함께 말씀해 주세요.${unk}${loose}`;
    return '';
  }
  const L = [];
  const st = Object.keys(pl.start).filter((k) => pl.start[k]).sort().map((k) => `${k}호기 ${pl.start[k]}`);
  if (st.length) L.push(`처음 ${st.join(' · ')}`);
  for (const x of pl.items) L.push(`${hm(x.ms)} ${x.no}호기 ${x.name}(←${x.from})${x.plan ? ' 예정' : ''}`);
  const nPlan = pl.items.filter((x) => x.plan).length;
  return `📝 ${sl}교대를 ${saved ? '적었어요' : '적을게요'} 🐱\n${L.join('\n')}\n그 시각 앞 완료는 앞사람, 뒤 완료는 바꾼 사람 이름으로 붙습니다.`
    + (nPlan ? `\n예정 ${nPlan}건은 그 시각이 되면 그대로 적용돼요. 실제로 다르게 바뀌면 바꾼 사람이 그 호기를 누르거나 바뀐 시각으로 다시 말씀해 주세요(그 호기의 뒤 예정은 새 말로 바뀝니다).` : '')
    + (pl.drop.length ? `\n앞서 적은 예정 ${pl.drop.length}건은 이번 말로 바꿨어요.` : '') + unk + loose;
}
