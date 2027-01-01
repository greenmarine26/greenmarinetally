// 관리앱 «출입» 새 장의 판정 한 벌(순수 함수) — 창구 답(reqList·past·waitN)·이름 요청 줄(use_req)·접속 기록 30일 줄·지금 시각을 받아 화면 줄로 바꾼다. 화면(GateBoard)·👑 숫자·인원 관리·퇴사 처리·연막이 같이 쓴다
//   ⚠ React·firebase 를 부르지 않는다. 있는 판정은 부르고 두 벌 만들지 않는다 — isAutoReq·beforeOf(dbReqAuto) · sharedReqOf(sharedPc) · coneDevBoard(ownerBoard) · pendingUseReqs·useReqHistory(useReq).
//   산 승인은 창구의 passed·openAt·exp 만 본다(요청 칸 st 로 가르지 않는다). 못 읽은 것은 null 이다 — 0·«없음»으로 바꾸지 않는다. 창구가 안 준 칸은 빈 값으로 둔다.
//   받는 묶음 src — { list: reqList 답 | null, past: past 답 | null, useTree: use_req, reqLog: use_req_log | null, acc: 접속 기록 30일 줄 | null(accAt 읽기 시작 때 · accErr · accReading), actRows(actAt · actErr · actReading), now, owner(소유자 이름), hidden(숨김 계정), staffOff, deleted, roleOf, cmp(이름 차례) }
import { isAutoReq, beforeOf } from './dbReqAuto.js';
import { sharedReqOf, SHARED_MEMO } from './sharedPc.js';
import { coneDevBoard, ownerDayKeys, skipDevices, OWNER_LOG_DAYS } from './ownerBoard.js';
import { pendingUseReqs, useReqCountsOf, useReqCountText, useReqHistory, useReqWasCutText, lastOkUseReq, retiredPeople, fmtUseReqAt, coneDevShort, CONE_TTL_HOURS, USE_REQ_REACHED } from './useReq.js';
import { fmtConeDev, normConeDevInput } from './coneAllow.js';

const H = 3600e3, DAY = 24 * H, MIN = 60e3;
export const WAIT_SHOW = 5;            // 기다리는 줄은 다섯까지, 넘으면 [더보기]
export const WAIT_OLD_MS = 24 * H;     // 하루 넘은 것은 아래로 접는다
export const CONE_TTL_MS = CONE_TTL_HOURS * H;
//  창구 2.0 이 라이브인 것을 저장소에서 확인한 때(2026-12-25 05:36 한국 시각 · aac8b2d8). 그 앞의 요청은 다시 요청하면 칸이 덮여 기록이 남지 않았다 — 그 앞부터 쓰던 폰의 횟수는 «이상»으로만 말한다.
export const GATE_LOG_FROM = Date.UTC(2026, 11, 24, 20, 36);
/**
 * 내 기기(요청 없이 늘 열어 두는 클로드·솜이폰) — 출입 번호(익명 uid) 앞 열두 자로 가른다.
 *   uid 만 창구가 서명을 확인한 값이고 폰이 고를 수 없다. 이름은 친 글자, 기기인식번호(dev)는 폰이 스스로 적는 값이라, 그것으로 가르면 남의 폰이 «내 기기»로 숨을 수 있다.
 *   이 파일은 누구나 받는 앱 묶음에 들어가므로 전체 번호를 싣지 않는다(스물여덟 자 가운데 열두 자면 겹치지 않는다). 번호가 바뀐 클로드 폰은 숨지 않고 사람 칩으로 나온다 — 그때 여기에 더한다.
 */
export const MY_UID_HEADS = { ralcWdP5Mmh2: '클로드', vF5BeuudTzao: '클로드', '2DHhfr2LzxYD': '솜이폰' };
/** 이름 확인을 누르면 나오는 경고(옛 «DB 출입 요청» 칸의 글 — 새 장에는 ✓ ★ 표시가 없어 그 말만 바꿨다) */
export const NAME_WARN = '기록 이름은 요청서가 스스로 적은 기기인식번호 기준입니다 — 위조할 수 있으니 본인에게 확인한 뒤 여십시오.';

const num = (v) => (Number(v) > 0 ? Number(v) : 0);
const rowsOf = (list) => (list && list.ok !== false && Array.isArray(list.rows) ? list.rows : null);
const linesOf = (past) => (past && past.ok !== false && Array.isArray(past.months) ? past.months.flatMap((m) => m.rows || []) : null);
const upDev = (d) => fmtConeDev(d).toUpperCase();
const sameKey = (a, b) => a.uid === b.uid && a.app === b.app;

// ── 때 글자(모두 한국 시각) ──
const md = (ms) => fmtUseReqAt(ms).slice(0, 5);
export const hmText = (ms) => fmtUseReqAt(ms).slice(6);
const kstDayNo = (ms) => Math.floor((ms + 9 * H) / (24 * H));
/** 닫히는 때 글 — 오늘 «23:33» · «내일 02:23» · 모레부터 «1월 5일 17:50»(300일 넘게 남으면 해까지). 0(없음·모름)은 '' */
export function closeText(ms, now) {
  if (!num(ms)) return '';
  const k = new Date(ms + 9 * H), ahead = kstDayNo(ms) - kstDayNo(now);
  if (ahead === 0) return hmText(ms);
  if (ahead === 1) return `내일 ${hmText(ms)}`;
  return `${ms - now > 300 * DAY ? `${k.getUTCFullYear()}년 ` : ''}${k.getUTCMonth() + 1}월 ${k.getUTCDate()}일 ${hmText(ms)}`;
}
/** «오늘 08:45» · «어제 14:39» · «12-21 16:36» · 0 이면 '' */
export function whenText(ms, now) {
  if (!num(ms)) return '';
  const day = md(ms);
  return day === md(now) ? `오늘 ${hmText(ms)}` : day === md(now - 24 * H) && now - ms < 48 * H ? `어제 ${hmText(ms)}` : fmtUseReqAt(ms);
}
/** «38분» · «12시간 41분» · «2일 3시간» */
export function waitedText(ms) {
  const m = Math.max(0, Math.floor(ms / 60e3)), h = Math.floor(m / 60), d = Math.floor(h / 24);
  return d ? `${d}일${h % 24 ? ` ${h % 24}시간` : ''}` : h ? `${h}시간${m % 60 ? ` ${m % 60}분` : ''}` : `${m}분`;
}

// ── 콘앱 사용 기간 — 모드 셋 · 고르기 상자(GateUntil)의 판정 ──
export const MODE_NAME = { general: '일반', contact: '이름·연락처 있음', term: '터미널 근무자' };
export const USE_GROUPS = [
  { k: 'general', note: '연락처 없어도 됩니다', picks: [['h18', '18시간'], ['d3', '3일']] },
  { k: 'contact', note: '', picks: [['w1', '1주일'], ['m1', '한 달'], ['m3', '석 달']] },
  { k: 'term', note: '이름·연락처·터미널', picks: [['life', '제한 없이']] },
];
const RANK = { general: 0, contact: 1, term: 2 };
/** 그 폰(mode)이 고를 수 없는 묶음(g)이면 까닭 */
export function lockedWhy(g, mode) {
  if (RANK[g] <= RANK[mode]) return '';
  return mode === 'contact' ? '터미널을 안 냈습니다' : g === 'contact' ? '이름·연락처를 안 냈습니다' : '이름·연락처·터미널을 안 냈습니다';
}
//  검수사가 여는 위쪽 한도와 10분 여유 — 창구(admit.js MODES.open · LIMIT_SLACK_MS)와 같다
const OPEN_MAX = { general: [3 * DAY, '이름과 연락처가 없는 폰은 3일까지입니다.'], contact: [366 * DAY, '이름과 연락처가 있는 폰은 1년까지입니다.'], term: [366 * DAY, '터미널 근무자 폰도 때를 정하면 1년까지입니다.'] };
const limitWhy = (until, mode, now) => (until <= now ? '이미 지난 때입니다. 다시 골라 주십시오.' : until > now + OPEN_MAX[mode][0] + 10 * MIN ? OPEN_MAX[mode][1] : '');
/** 달력의 n 달 뒤 같은 날짜·시각(한국 시각) — 그 달에 그 날이 없으면 그 달 마지막 날 */
export function addMonths(ms, n) {
  const k = new Date(ms + 9 * H), y = k.getUTCFullYear(), m = k.getUTCMonth() + n;
  return k.setUTCFullYear(y, m, Math.min(k.getUTCDate(), new Date(Date.UTC(y, m + 1, 0)).getUTCDate())) - 9 * H;
}
const pickAt = (k, from) => (k === 'h18' ? from + CONE_TTL_MS : k === 'd3' ? from + 3 * DAY : k === 'w1' ? from + 7 * DAY : addMonths(from, k === 'm1' ? 1 : 3));
/** 폰이 원한 때 — 연장 요청(what.kind 'ext')이나 «언제까지»를 적은 요청('req'). 없으면 0 */
export const wantOf = (what) => (what.kind === 'ext' ? num(what.row.ext && what.row.ext.until) : what.kind === 'req' ? num(what.row.want) : 0);
/** 미리 고를 것 — what { kind:'req'|'who'|'ext'|'change', row } → { k, why } */
export function untilInit(what, now) {
  const r = what.row, mode = r.mode || 'general', want = wantOf(what);
  if (what.kind === 'change') return { k: num(r.life) ? 'h18' : '' };
  if (!want) return { k: { general: 'h18', contact: 'w1', term: 'life' }[mode] };
  const why = limitWhy(want, mode, now);
  return why ? { k: '', why: `원하는 때 ${closeText(want, now)} — ${why}` } : { k: 'want' };
}
/**
 * 고른 것 sel({ k } · 직접 고쳤으면 { k:'at', at }) → { ok, life, until(0 = 없음), why(안 되는 까닭), twice(두 번 눌러야), send(창구에 보낼 act·until), label, outline }.
 *   두 번 — 제한 없이 열기 · 지금 열린 폰의 닫히는 때를 당기기(제한 없음·때를 모름에서 정하는 것도). 기다리는 요청의 18시간은 until 을 보내지 않는다(누른 때부터 18시간)
 */
export function untilPlan(what, sel, now) {
  const r = what.row, mode = r.mode || 'general', life = sel.k === 'life';
  const until = life || !sel.k ? 0 : sel.k === 'at' ? sel.at : sel.k === 'want' ? wantOf(what) : pickAt(sel.k, Math.floor(now / MIN) * MIN);
  const why = life ? lockedWhy('term', mode) : sel.k ? limitWhy(until, mode, now) : '';
  const open = what.kind !== 'req' && isLive(r, now);
  const short = open && !life && !!until && (num(r.life) > 0 || !num(r.exp) || until < r.exp);
  const act = life ? 'life' : what.kind === 'req' ? 'ok' : 'set', t = closeText(until, now);
  const label = !sel.k ? '언제까지인지 골라 주십시오' : why ? '이 때로는 안 됩니다' : life ? '제한 없이 열기 (두 번 누르기)'
    : short ? `${t}에 닫히게 바꾸기${num(r.life) ? '' : ' (두 번 누르기)'}` : what.kind === 'change' ? `${t}까지로 바꾸기` : `${t}까지 열기`;
  return { ok: !!sel.k && !why, life, until, why, twice: life || short, send: act === 'life' || (act === 'ok' && sel.k === 'h18') ? { act } : { act, until }, label, outline: short };
}
/** 콘앱에 답한 뒤의 글 — send { act, until } · dead 시간이 지나 닫힌 폰 · change 열린 폰의 때만 바꿈(요청에 답한 것이 아니다) */
export function doneText(title, send, { dead, change, now }) {
  const t = send.until ? closeText(send.until, now) : '', kept = dead ? '' : ' 열린 시간은 그대로입니다.';
  if (send.act === 'extno' || send.act === 'whono') return `${title} ${send.act === 'extno' ? '연장 요청을' : '신청을'} 거부했습니다.${kept}`;
  if (send.act === 'life') return `${title} 기간 제한 없이 열었습니다.`;
  return change ? `${title} ${t}에 닫히게 바꿨습니다.` : `${title} 열었습니다. ${t ? `${t}에 닫힙니다.` : '18시간 뒤 저절로 닫힙니다.'}`;
}
export const telText = (ph) => String(ph || '').replace(/^(\d{3})(\d{4})(\d{4})$/, '$1-$2-$3');
/** 콘앱 기기인식번호 전체 «TT98 JEQB 0001» */
export const devFull = (dev) => upDev(dev);

// ── 콘앱 관리자 메시지(창구 2.4) — 새 장과 지금 화면이 같이 쓴다 ──
export const MSG_MAX = 100;
/** 보낼 글의 손질 — 창구(admit.js cleanMsg)와 같다. 보낸 뒤 목록의 글과 이것으로 견준다 */
export const msgClean = (v) => String(v || '').normalize('NFC').replace(/[\s\u0000-\u001f\u007f\u200b\u200c\u200e\u200f\u2028-\u202e\u2066-\u2069\ufeff]+/g, ' ').trim();
/**
 * 콘앱 줄 하나의 메시지 칸 — 검수앱 줄·소유자·옛 창구(줄에 msg 칸이 없음)면 null.
 *   { can(보낼 수 있는가), why(못 보내는 까닭), device(알림을 받는 폰인가), text(마지막 글), state(«보냄 … · 읽음 …»), note(안 읽은 글의 한 마디) }
 */
export function msgView(row, now) {
  if (!row || row.app !== 'cone' || row.msg === undefined || row.owner) return null;
  const can = num(row.at) > 0, m = row.msg || null, at = (ms) => (md(ms) === md(now) ? hmText(ms) : whenText(ms, now));
  const sent = !!(m && m.text), read = sent && num(m.readAt);
  let note = '';
  if (sent && !read) {
    if (num(m.pushAt)) note = `알림 보냄 ${at(m.pushAt)}`;
    else if (row.alarm) note = '폰 알림은 아직 안 갔습니다. 콘앱을 열면 보입니다.';
    else if (num(row.seenAt) > num(m.at) + 6 * MIN) note = '그 뒤 콘앱에 들어왔지만 [확인]을 안 눌렀습니다. 옛 판이면 글이 안 보입니다.';
  }
  return { can, why: can ? '' : '요청 기록이 없는 폰이라 보낼 수 없습니다.', device: row.alarm ? '알림을 켠 폰' : '콘앱을 열어야 보임', text: sent ? m.text : '',
    state: sent ? `보냄 ${at(m.at)} · ${read ? `읽음 ${at(m.readAt)}` : '아직 안 읽음'}` : '', note };
}
/** 답을 못 받아 목록을 다시 읽은 뒤 — 그 글이 적혀 있는가. was = 누를 때 본 앞 글의 때(없으면 0) · 목록을 못 읽었으면 null */
export function msgDone(list, row, text, was) {
  if (!rowsOf(list)) return null;
  const r = list.rows.find((x) => sameKey(x, row));
  return !!(r && r.msg && r.msg.text === text && r.msg.at !== was);
}

// ── 줄 하나의 판정 ──
/** 지금 열려 있는가 — 창구가 passed 라 했고 그 뒤 닫히는 때가 지나지 않았다(화면을 켜 둔 사이 끝난 콘앱을 거른다) */
export const isLive = (r, now) => !!r && r.passed === true && !(num(r.exp) && r.exp <= now);
/** 내 기기 이름 — «클로드»·«솜이폰», 아니면 '' */
export const mineOf = (r) => MY_UID_HEADS[String((r && r.uid) || '').slice(0, 12)] || '';
/** 화면에 보일 터미널 이름 — 줄의 mode 가 term 이거나 기다리는 신청(who.st 'wait')일 때만. 거부한 신청의 터미널 이름은 열린 폰에 남기지 않는다 */
export const shownTm = (r) => (r && r.who && (r.mode === 'term' || r.who.st === 'wait') && r.who.tm) || '';
/** 이름·연락처를 낸 콘앱 폰의 이름, 아니면 '' */
export const coneName = (r) => (r.app === 'cone' && r.mode && r.mode !== 'general' && r.who && r.who.nm) || '';
/** 줄 이름 — 검수앱은 이름, 콘앱은 낸 이름이나 기기인식번호 앞 여덟 자 «TT98 JEQB» */
export const titleOf = (r) => (r.app === 'cone' ? coneName(r) || upDev(r.dev).slice(0, 9) || '(번호 없음)' : r.name || '(이름 없음)');
/** 이름 확인 한 마디 — k 'same'·'diff'·'none'(기록 없음)·'cone'·'pc'·''(창구가 안 줌) */
export function nameCheck(r) {
  if (r.app === 'cone') return { k: 'cone', text: '이름 없음(콘앱)', names: [] };
  if (sharedReqOf(r)) return { k: 'pc', text: '', names: [] };   // 공용 PC 이름은 사람 이름이 아니라 대조하지 않는다
  if (!Array.isArray(r.logNames)) return { k: '', text: '', names: [] };
  const k = r.same ? 'same' : r.logNames.length ? 'diff' : 'none';
  return { k, text: { same: '기록 이름 같음', diff: '기록 이름 다름', none: '기록 이름 없음' }[k], names: r.logNames };
}
/** 사람이 적은 말만 — 앱이 붙이는 표시([자동]·[공용 PC])는 뺀다 */
const sayOf = (r) => (isAutoReq(r) ? '' : sharedReqOf(r) ? String(r.memo).slice(SHARED_MEMO.length).trim() : String(r.memo || ''));
/**
 * [약속 위반으로 막기] 판에 보일 그때의 요청서 — { at, memo, auto } · 못 찾으면 { none: true } · 요청 기록을 못 읽었으면 { unread: true }. 모르는 것은 지어내지 않는다.
 *   요청 칸(열기 전에 낸 것)이 먼저다. 칸이 없거나 연 뒤에 새로 낸 것이면 옛 화면이 보던 요청 기록(lastOkUseReq)을 보고, 기록의 기기가 이 폰과 다르면 쓰지 않는다.
 */
export function requestRef(r, reqLog) {
  if (num(r.at) && !(num(r.openAt) && r.at > r.openAt)) return { at: r.at, memo: sayOf(r), auto: isAutoReq(r) };
  if (!reqLog) return { unread: true };
  const line = lastOkUseReq(reqLog, r.app, r.app === 'cone' ? r.dev : r.name);
  if (!line || (line.dev && r.dev && normConeDevInput(line.dev) !== r.dev)) return { none: true };
  return { at: num(line.at), memo: String(line.memo || ''), auto: false };
}
const retiredSet = (src) => new Set(retiredPeople(src.deleted, [], { owner: src.owner, hidden: src.hidden }).map((p) => p.name));

/**
 * 요청 한 건마다 한 줄 — { uid, app, dev, name, id, res:'ok'|'no'|'', cut, at }. 창구 기록(d 줄)과 남은 요청 칸에 같은 요청이 있으면 하나다(열쇠 = uid·앱·요청한 때).
 *   요청 칸이 새 요청으로 덮였어도 끝난 출입증이 남아 있으면(openAt 이 요청보다 앞) 앞 승인 하나를 안다.
 */
function requestsOf(rows, lines) {
  const out = new Map(), byOpen = new Map();
  const put = (o, id) => { const k = `${o.uid}|${o.app}|${id}`; const e = out.get(k) || { uid: o.uid, app: o.app, dev: '', name: '', res: '', cut: false, at: 0 }; out.set(k, e); e.dev = e.dev || o.dev || ''; e.name = e.name || o.name || ''; return e; };
  for (const l of lines || []) {
    if (!['ok', 'no', 'revoke', 'renew', 'life', 'set'].includes(l.act)) continue;
    const id = num(l.reqAt) || byOpen.get(`${l.uid}|${l.app}|${l.openAt}`) || `o${num(l.openAt) || l.at}`;
    if (num(l.openAt)) byOpen.set(`${l.uid}|${l.app}|${l.openAt}`, id);
    const e = put(l, id);
    e.res = l.act === 'no' ? 'no' : 'ok'; if (l.act === 'revoke') e.cut = true; e.at = Math.max(e.at, l.at);
  }
  for (const r of rows || []) {
    if (r.owner) continue;
    if (num(r.openAt)) { const e = put(r, byOpen.get(`${r.uid}|${r.app}|${r.openAt}`) || (r.at && r.at <= r.openAt ? r.at : `o${r.openAt}`)); e.res = 'ok'; e.at = Math.max(e.at, r.openAt); }
    if (!num(r.at)) continue;
    const e = put(r, r.at);
    if (!e.res && ['ok', 'no', 'revoked'].includes(r.st)) { e.res = r.st === 'no' ? 'no' : 'ok'; e.cut = r.st === 'revoked'; }
    e.at = Math.max(e.at, num(r.doneAt), r.at);
  }
  return [...out.values()];
}

/**
 * 이 폰이 보낸 요청 수(기다리는 줄이면 이번 것까지) — { n, sure, text(기다리는 줄 «두 번째»), total(판 «2번») }. 못 읽은 것이 있으면 null.
 *   sure 가 아니면(기록이 안 남던 때부터 쓰던 폰) «N번째 이상»·«N번 이상». 이번 것밖에 모르면 기다리는 줄에는 적지 않는다.
 */
export function requestCount(r, src) {
  const rows = rowsOf(src.list), lines = linesOf(src.past), log = src.reqLog;
  if (!rows || !lines || !log || !src.acc) return null;
  const mine = (o) => o.app === r.app && (o.uid === r.uid || (!!r.dev && o.dev === r.dev));
  let n = requestsOf(rows.filter(mine), lines.filter(mine)).length, first = Math.min(...rows.filter(mine).map((o) => num(o.at) || Infinity));
  if (r.dev) {
    n += r.app === 'cone' ? useReqCountsOf(log, 'cone', r.dev).nth - 1
      : Object.values(log.tally || {}).flatMap((x) => Object.values(x || {})).filter((l) => l && l.t === 'req' && l.dev === r.dev && USE_REQ_REACHED.includes(l.res)).length;
    for (const a of src.acc) if (a && a.d === r.dev && num(a.at) < first) first = num(a.at);
  }
  const sure = first >= GATE_LOG_FROM;
  return { n, sure, text: sure ? (n > 1 ? `${n}번째 요청` : '첫 요청') : n > 1 ? `${n}번째 이상` : '', total: sure ? `${n}번` : `${n}번 이상` };
}

/** 이 폰의 앞일 가운데 마지막 것 — { act:'ok'|'no'|'revoke', at, why, bad, text } 또는 null(모름·없음). 같은 번호의 지난 막음은 창구 기록으로, 번호가 바뀐 폰은 beforeOf 로 */
export function priorOf(r, src) {
  const rows = rowsOf(src.list) || [], all = [];
  for (const l of linesOf(src.past) || []) {
    if (l.app !== r.app || !['ok', 'no', 'revoke', 'renew', 'life', 'set'].includes(l.act)) continue;
    if (l.uid === r.uid ? num(l.reqAt) !== r.at || l.act === 'revoke' : r.dev && l.dev === r.dev && l.at < r.at) all.push({ act: ['renew', 'life', 'set'].includes(l.act) ? 'ok' : l.act, at: l.at, why: l.why || '' });
  }
  if (num(r.openAt)) all.push({ act: 'ok', at: r.openAt, why: '' });
  const b = beforeOf(r, rows);
  if (b) { const o = rows.find((x) => x.app === r.app && x.dev === r.dev && x.uid !== r.uid && x.at === b.at); all.push({ act: b.st === 'revoked' ? 'revoke' : b.st, at: num(o && o.doneAt) || b.at, why: '' }); }
  const last = all.sort((x, y) => y.at - x.at || Number(!!y.why) - Number(!!x.why))[0];
  if (!last) return null;
  const bad = last.act !== 'ok';
  return { ...last, bad, text: `${md(last.at)} ${last.act === 'ok' ? '엶' : last.act === 'no' ? '거부함' : last.why === 'promise' ? '약속 위반으로 막음' : '막음'}` };
}

/** 콘앱 기기인식번호마다 30일 쓴 날·자주 연 배(coneDevBoard 셈 그대로) — 접속 기록을 못 읽었으면 null. 집계에서 빼는 기기(내 기기 표시)는 days null */
function coneUse(src) {
  if (!src.acc) return null;
  const map = {}; for (const r of rowsOf(src.list) || []) if (r.app === 'cone' && r.dev) map[r.dev] = { at: r.openAt };
  const skip = skipDevices(src.acc);
  return new Map(coneDevBoard(map, src.acc, { days: ownerDayKeys(OWNER_LOG_DAYS, src.now) }).allowed.map((o) => [o.dev, { days: skip.has(o.dev) ? null : o.days, ships: o.ships }]));
}
const daysText = (u) => (!u || u.days == null ? '' : u.days ? `${OWNER_LOG_DAYS}일 중 ${u.days}일 씀` : '전에 쓴 기록 없음');

// ── 1. 기다리는 요청 ──
/** 이름만 막힌 사람의 요청 줄(use_req · 검수앱만 — 콘앱은 새 칸으로만 보낸다). 화면과 👑 숫자가 같은 이 목록을 센다 */
export function nameWaits(src) {
  return pendingUseReqs(src.useTree, { staffOff: src.staffOff, skip: [src.owner, ...(src.hidden || [])], roleOf: src.roleOf, deleted: src.deleted }).filter((q) => q.kind === 'tally');
}
/** 전에 기간 제한 없이 열었던 콘앱 폰인가(같은 기기인식번호 — 창구 기록의 life 줄 · 목록의 다른 줄). 알리기만 하고 저절로 열지 않는다 */
export const wasLife = (r, src) => !!r.dev && ((linesOf(src.past) || []).some((l) => l.app === 'cone' && l.dev === r.dev && l.life)
  || (rowsOf(src.list) || []).some((o) => o.app === 'cone' && o.dev === r.dev && o.uid !== r.uid && num(o.life)));
/** 기다리는 것 — 요청 칸이 기다리면 한 줄, 승인된 콘앱 폰의 신청(who)·연장(ext)도 하나씩(기다리다 시간이 지나 닫혔어도 남는다). 창구 waitN 과 같은 셈 · 새 장과 지금 화면이 같이 쓴다 */
export function askRows(rows) {
  return (rows || []).flatMap((r) => {
    if (r.st === 'wait') return [{ kind: 'req', key: `db/${r.app}/${r.uid}`, at: num(r.at), row: r }];
    if (r.app !== 'cone' || r.st !== 'ok') return [];
    return ['who', 'ext'].filter((k) => r[k] && r[k].st === 'wait').map((kind) => ({ kind, key: `${kind}/cone/${r.uid}`, at: num(r[kind].at), row: r }));
  });
}
const clip = (t) => (t.length > 34 ? `${t.slice(0, 32)}…` : t);
/**
 * 기다리는 줄 — { n(창구를 못 읽었으면 null), show(다섯까지), more, old(하루 넘은 것) }. 오래 기다린 차례. topKey 가 있으면 그 줄이 맨 위(QR).
 *   줄 = { key, from:'db'|'name', kind:'req'|'who'|'ext', btn:'ok'|'view'|'ext', app, title, at, waited, tags:[{k,t,bad}], line, bad, hist, who, say, devText, count, days, prior, notes:[글], live, retired, row | q }
 *   연장 줄(kind 'ext')은 want(«…까지») · close(«지금은 …에 닫힘») · say(«사유»), 열린 폰이 시간이 지나 닫혔으면 dead
 *   «언제까지»를 적은 새 요청은 wantText. 때를 원한 줄(연장 포함)의 단추 — 한도 안이면 'ext'(send 를 그대로 보낸다), 넘었거나 지났으면 'view'
 */
export function waitRows(src, topKey = '') {
  const rows = rowsOf(src.list), use = coneUse(src), gone = retiredSet(src), now = src.now;
  const fin = (o) => { const waited = waitedText(now - o.at), t = o.tags[0]; return { ...o, waited, bad: o.bad || o.tags.some((x) => x.bad), line: [...(o.head || [t && t.t]), `${waited} 기다림`].filter(Boolean).join(' · ') }; };
  const db = askRows(rows).map(({ kind, key, at, row: r }) => {   // passed 여도 기다리는 줄에 남긴다 — 창구 waitN 과 같은 수이고 [열기]를 누르면 요청 칸이 마저 적힌다
    const asked = kind === 'req', pc = !!sharedReqOf(r), auto = isAutoReq(r), who = nameCheck(r), prior = asked ? priorOf(r, src) : null, count = asked ? requestCount(r, src) : null, u = use && use.get(r.dev), live = isLive(r, now);
    const mode = r.app === 'cone' ? r.mode : undefined, named = !!mode && mode !== 'general';
    const bad = !!(prior && prior.bad), was = !bad && !!((r.prevApproved && r.prevApproved.length) || (prior && prior.act === 'ok' && r.app === 'tally'));
    const tags = asked ? [bad && { k: 'cut', t: '전에 막은 폰', bad: true }, pc && { k: 'pc', t: '공용 PC' }, auto && { k: 'auto', t: '쓰던 폰' }, was && { k: 'prev', t: '전에 승인된 폰' }].filter(Boolean) : [];
    const dev = `기기인식번호 ${upDev(r.dev).slice(0, 9)}`;
    const hist = [bad ? prior.text : '', ...(pc ? ['들어올 때마다 비밀번호'] : auto ? ['앱이 보냄', who.text]
      : kind === 'ext' ? [] : named ? [shownTm(r), dev] : r.app === 'cone' ? (bad ? [] : [count && count.text, daysText(u)]) : [bad ? '' : count && count.text, who.text])].filter(Boolean).join(' · ');
    const notes = asked ? [live && '이미 열려 있습니다. [열기]를 누르면 요청이 정리됩니다.', auto && '앱이 저절로 알린 것입니다(요청서 아님). 본인에게 확인하고 여십시오.', auto && !prior && linesOf(src.past) && '이 폰을 전에 승인한 기록이 없습니다.', gone.has(r.name) && r.app === 'tally' && '퇴사자 이름입니다.'].filter(Boolean) : [];
    const ext = kind === 'ext' ? { want: `${closeText(r.ext.until, now)}까지`, close: live && num(r.exp) ? `지금은 ${closeText(r.exp, now)}에 닫힘` : '', say: r.ext.why ? `«${clip(r.ext.why)}»` : '' } : {};
    const want = asked ? num(r.want) : 0;
    const now2 = kind === 'ext' || (want && !live) ? untilPlan({ kind, row: r }, { k: 'want' }, now) : null;
    const btn = now2 ? (now2.ok && !now2.twice ? 'ext' : 'view') : kind === 'who' || (named && !live) ? 'view' : 'ok';
    return fin({ key, from: 'db', kind, btn, app: r.app, title: titleOf(r), at, tags, head: mode ? [MODE_NAME[mode], tags[0] && tags[0].t, kind === 'ext' ? '시간 연장 요청' : kind === 'who' ? '열린 폰의 신청' : ''] : null,
      dead: !asked && !live, ...ext, wantText: want ? `원하는 때 ${closeText(want, now)}까지` : '', send: btn === 'ext' ? now2.send : null, hist, who, say: kind === 'ext' ? ext.say : sayOf(r), devText: upDev(r.dev), count, days: u ? u.days : null, prior, notes, live, retired: r.app === 'tally' && gone.has(r.name), row: r });
  });
  const named = nameWaits(src).map((q) => {
    const cut = useReqWasCutText(src.reqLog || {}, 'tally', q.id, q.rec), ct = src.reqLog ? useReqCountText(useReqCountsOf(src.reqLog, 'tally', q.id)) : '', dev = normConeDevInput(q.rec.dev);
    const phone = rows && dev ? rows.some((r) => r.app === 'tally' && r.dev === dev && isLive(r, now)) : null;
    return fin({ key: `name/${q.id}`, from: 'name', app: 'tally', title: q.title, at: q.at, tags: [{ k: 'name', t: '이름 막힘' }], bad: !!cut, hist: [cut, phone ? '이 폰은 열려 있음' : '', ct].filter(Boolean).join(' · '),
      who: { k: '', text: '', names: [] }, say: q.memo, devText: upDev(dev), count: null, days: null, prior: null, notes: [], live: false, retired: false, q });
  });
  const all = [...db, ...named].sort((a, b) => a.at - b.at || (a.key < b.key ? -1 : 1)), top = all.filter((w) => w.key === topKey), rest = all.filter((w) => w.key !== topKey);
  const fresh = [...top, ...rest.filter((w) => now - w.at <= WAIT_OLD_MS)];
  return { n: rows ? all.length : null, show: fresh.slice(0, WAIT_SHOW), more: fresh.slice(WAIT_SHOW), old: rest.filter((w) => now - w.at > WAIT_OLD_MS) };
}
/** 콘앱 폰이 낸 이름 — 거부·막은 뒤 번호가 지워져 일반이 된 폰도 이름은 남는다. 안 냈으면 '' */
const givenName = (r) => (r.who && r.who.nm) || r.name || '';
/** «마지막 11:24 MILZ · 16:41에 엶» — 기다리는 줄이 없을 때. [앞, 이름 낸 콘앱 폰의 번호(화면은 작게) 또는 '', 뒤] · 처리한 요청이 없으면 null */
export function lastRequestParts(src) {
  const r = (rowsOf(src.list) || []).filter((x) => x.st !== 'wait' && num(x.at) && !x.owner && !mineOf(x)).sort((a, b) => b.at - a.at)[0];
  if (!r) return null;
  const nm = r.app === 'cone' ? givenName(r) : '';
  const t = (ms) => whenText(ms, src.now).replace('오늘 ', ''), did = { ok: '엶', no: '거부함', revoked: '막음' }[r.st];
  return [`마지막 ${t(r.at)} ${r.app === 'cone' ? nm || coneDevShort(r.dev) : titleOf(r)}`, nm ? coneDevShort(r.dev) : '', num(r.doneAt) && did ? ` · ${t(r.doneAt)}에 ${did}` : ''];
}

// ── 2. 검수앱 칩 · 공용 PC · 내 기기 ──
//  ★ 총괄 지시 #16~#18 — 칩은 «그 폰이 들어온 때»만 알고 «활동»은 사람이 쓴 때를 안다(공용 PC 에서 자기 이름으로 쓴 사람이 «안 들어옴»으로 보였다).
//    src.actRows = activity_log 최근 7일 줄(못 읽었거나 읽는 중이면 null) · src.actErr = 못 읽은 까닭. 활동 기록에는 기기 번호가 없어 때로만 가른다.
export const USE_NEAR_MS = 10 * 60e3;   // 창구가 들어온 때를 5분에 한 번만 적는다(admit.js SEEN_EVERY_MS) — 그 두 배까지를 «맞는다»로
const USE_TYPES = ['login', 'logout', 'view', 'lookup', 'nls', 'work'];   // 'push'(알림 까닭)는 앱이 저절로 적는다
const USE_DAYS_MS = 7 * 24 * H;
const useState_ = (src) => (src.actRows ? 'ok' : src.actErr ? 'fail' : 'loading');
/** 사람마다 마지막 쓴 때 — 소유자·숨김 계정·내 기기 이름과 저절로 나간 것(idle)은 뺀다 */
const skipNames = (src) => new Set([src.owner, ...(src.hidden || []), ...Object.values(MY_UID_HEADS)]);   // 사람으로 세지 않는 이름 — 소유자·숨김 계정·내 기기
function lastUses(src) {
  const out = new Map(), skip = skipNames(src);
  for (const a of src.actRows || []) {
    if (!a || !USE_TYPES.includes(a.type) || (a.type === 'logout' && a.via === 'idle')) continue;
    const who = String(a.who || '').trim(), at = Math.max(num(a.at), num(a.last));
    if (!who || skip.has(who) || !at || at < src.now - USE_DAYS_MS) continue;
    if (at > (out.get(who) || 0)) out.set(who, at);
  }
  return out;
}
/** 그때 열려 있었을 수 있는 «지금은 막혔거나 끝난» 출입증이 있는가 — 요청 목록의 끝난 줄과 창구 기록(past) */
function otherPass(name, at, src) {
  const rows = rowsOf(src.list) || [], mine = rows.filter((r) => r.app === 'tally' && r.name === name && !r.owner && !sharedReqOf(r));
  if (mine.some((r) => !isLive(r, src.now) && ((num(r.openAt) && r.openAt <= at && !(num(r.exp) && r.exp < at)) || (r.st === 'revoked' && num(r.doneAt) >= at)))) return true;
  const lines = (linesOf(src.past) || []).filter((l) => l.app === 'tally' && l.name === name);
  const pass = (a, b) => a.uid === b.uid && num(a.openAt) === num(b.openAt);
  return lines.some((l) => (l.act === 'revoke' ? l.at >= at && !(num(l.openAt) > at)
    : (l.act === 'ok' || l.act === 'renew') && num(l.openAt) && l.openAt <= at && !mine.some((r) => isLive(r, src.now) && pass(r, l)) && !lines.some((x) => x.act === 'revoke' && pass(x, l))));
}
/** 그 사용이 어디서였나 — 'phone'(열린 폰이 들어온 때와 맞음) · 'pc'(공용 PC — 열린 폰이 모두 들어온 적 없거나 열기 전) · ''(가를 수 없음) */
function useKind(name, at, src) {
  const phones = livePhonesOf(name, src.list, src.now).filter((r) => !mineOf(r));
  if (phones.some((p) => num(p.seenAt) && Math.abs(at - p.seenAt) <= USE_NEAR_MS)) return 'phone';
  if (!phones.every((p) => !num(p.seenAt) || at < p.openAt)) return '';
  return !linesOf(src.past) || otherPass(name, at, src) ? '' : 'pc';
}
/** 사람 하나 — { state:'ok'|'loading'|'fail', at, kind, text } · text 는 «마지막 쓴 때» 칸 글 */
export function personUse(name, src, uses = lastUses(src)) {
  const state = useState_(src), at = state === 'ok' ? uses.get(name) || 0 : 0;
  const text = state === 'loading' ? '읽는 중…' : state === 'fail' ? '활동을 못 읽었습니다' : at ? whenText(at, src.now) : '최근 7일 기록 없음';
  return { state, at, kind: at ? useKind(name, at, src) : '', text };
}
/** 열린 폰이 없는데 최근 7일에 쓴 사람 — { state, stale(다시 못 읽어 앞서 것), list:[{ name, at, when, kind, retired }] 늦게 쓴 차례 }. 칩 수에는 섞지 않는다 */
export function pcUsers(src) {
  const state = useState_(src), gone = retiredSet(src), uses = lastUses(src);
  const list = !rowsOf(src.list) ? [] : [...uses].filter(([name]) => !livePhonesOf(name, src.list, src.now).length).sort((a, b) => b[1] - a[1])
    .map(([name, at]) => ({ name, at, when: whenText(at, src.now), kind: useKind(name, at, src), retired: gone.has(name) }));
  return { state, stale: state === 'ok' && !!src.actErr, list };
}
// ── 로그인 안 함 ──
export const NO_LOGIN = '로그인 안 함';
export const USAGE_FLUSH_MS = 5 * 60e3;   // 사용량을 올리는 간격(usageMeter.js FLUSH_MS)
/**
 * 그 폰이 마지막으로 들어온 때에 이름을 고르지 않은 것이 확실한가 — 앱을 열기만 해도 창구는 들어온 때를 적고, 활동은 로그인해야 적힌다.
 *   두 기록(접속·활동)을 이번에 읽었고 빈 이름 사용량 줄이 있으며 이름 든 흔적이 하나도 없을 때만 true. 하나라도 모르면 false.
 *   들어온 때는 사용량 줄 때문에 로그인보다 한참 뒤일 수 있다 — 흔적은 그 날 0시와 12시간 전 가운데 이른 때부터 본다.
 */
export function noLoginAt(r, src) {
  const seen = num(r.seenAt), names = new Set([r.name, ...(r.logNames || [])].map((x) => String(x || '').trim()).filter(Boolean));
  if (!seen || !r.dev || !Array.isArray(r.logNames) || !names.size) return false;
  if (!src.acc || !src.actRows || src.accErr || src.actErr || src.accReading || src.actReading) return false;
  if (!(num(src.accAt) - seen > USAGE_FLUSH_MS && num(src.actAt) - seen > USAGE_FLUSH_MS)) return false;
  const from = Math.min(kstDayNo(seen) * 24 * H - 9 * H, seen - 12 * H);
  if (kstDayNo(from) < kstDayNo(src.actAt - USE_DAYS_MS) + 1) return false;   // 활동은 읽은 날까지 이레의 날짜 칸만 읽는다
  let blank = false;
  for (const a of src.acc) {
    if (!a || a.t !== 'usage' || a.k !== 'tally' || a.d !== r.dev || !(num(a.at) >= from)) continue;
    if (String(a.n || '').trim()) return false;
    if (a.at >= seen) blank = true;
  }
  const skip = skipNames(src);
  //  활동에는 기기 번호가 없다 — 곁에서 난 다른 이름의 로그인은 그 이름의 다른 폰이 그때 들어온 것이 아니면 이 폰일 수 있다
  const maybeHere = (a, who) => a.type === 'login' && who && !skip.has(who) && Math.abs(num(a.at) - seen) <= USE_NEAR_MS
    && !livePhonesOf(who, src.list, src.now).some((p) => p.uid !== r.uid && num(p.seenAt) > a.at - USE_NEAR_MS);
  return blank && !src.actRows.some((a) => {
    const who = String((a && a.who) || '').trim();
    return !!a && ((names.has(who) && Math.max(num(a.at), num(a.last)) >= from) || maybeHere(a, who));
  });
}
/** 검수앱 폰과 콘앱 기기가 같은가 — 'uid'(같은 출입 번호) · 'dev'(같은 기기인식번호 · 폰이 스스로 적는 값) · '' */
const pairBy = (c, p) => (c.uid === p.uid ? 'uid' : p.dev && c.dev === p.dev ? 'dev' : '');
/** 이 폰에서 콘앱도 열려 있는가 — 같은 출입 번호(by 'uid') 또는 같은 기기인식번호(by 'dev' — 폰이 스스로 적는 값). 없으면 null */
function coneAlso(r, rows, now) {
  const c = rows.filter((x) => x.app === 'cone' && !x.owner && isLive(x, now) && pairBy(x, r)).sort((a, b) => Number(b.uid === r.uid) - Number(a.uid === r.uid))[0];
  return c ? { row: c, by: c.uid === r.uid ? 'uid' : 'dev', closes: num(c.life) ? '기간 제한 없음' : num(c.exp) ? `${closeText(c.exp, now)} 닫힘` : '닫히는 때를 모름' } : null;
}
/**
 * 검수앱 칩 — { n, chips:[{ key, name, label(«갑돌 · 2대»), tone:'in'|'out'|'bad', when, who, retired, phones:[{ row, devText, openAt, seenAt, open, seen, who, cone }] }] } · 창구를 못 읽었으면 null.
 *   기기는 uid 마다 하나다. 이름이 같고 둘 다 «기록 이름 같음»일 때만 한 칩으로 묶는다(다름·기록 없음은 남의 폰일 수 있어 가른다). 소유자 묶음·공용 PC·내 기기는 뺀다.
 */
export function tallyChips(src) {
  const rows = rowsOf(src.list), now = src.now; if (!rows) return null;
  const gone = retiredSet(src), groups = new Map(), uses = lastUses(src);
  for (const r of rows) {
    if (r.app !== 'tally' || !isLive(r, now) || r.owner || sharedReqOf(r) || mineOf(r)) continue;
    const k = nameCheck(r).k === 'same' ? `n/${r.name}` : `u/${r.uid}`;
    groups.set(k, [...(groups.get(k) || []), r]);
  }
  const chips = [...groups].map(([key, list]) => {
    const phones = list.sort((a, b) => num(b.seenAt) - num(a.seenAt) || b.openAt - a.openAt).map((r) => ({ row: r, devText: upDev(r.dev), openAt: r.openAt, seenAt: num(r.seenAt), open: whenText(r.openAt, now), seen: whenText(r.seenAt, now), who: nameCheck(r), cone: coneAlso(r, rows, now), noLogin: noLoginAt(r, src) }));
    const r = list[0], out = phones.filter((p) => !p.seenAt).length, retired = gone.has(r.name), name = titleOf(r);
    //  폰은 안 들어왔는데 사람은 썼거나, 들어온 때보다 한참 뒤에도 썼으면 쓴 때를 본다(공용 PC 로 가려지면 그 말도). 이름 다름 폰은 남의 폰일 수 있어 붙이지 않는다
    const u = personUse(r.name, src, uses), seen = Math.max(...phones.map((p) => p.seenAt));
    const used = !!u.at && u.kind !== 'phone' && phones[0].who.k !== 'diff' && (out > 0 || u.at > seen + USE_NEAR_MS);
    //  안 들어온 폰이 있으면 들어온 때와 쓴 때 가운데 늦은 쪽
    const none = list.length > 1 ? `${out}대 안 들어옴` : u.state === 'fail' ? '폰 안 들어옴' : '안 들어옴';
    const when = used ? (seen > u.at ? phones[0].seen : `${u.text}${u.kind === 'pc' ? ' 공용 PC' : ''}`) : out ? none : phones[0].seen;
    const noLogin = phones[0].noLogin && when === phones[0].seen;   // 칩의 때 글이 마지막으로 들어온 때일 때만 붙인다
    return { key, name, label: list.length > 1 ? `${name} · ${list.length}대` : name, tone: retired ? 'bad' : out ? 'out' : 'in', when: noLogin ? `${when} ${NO_LOGIN}` : when, noLogin, use: u, person: r.name, who: phones[0].who, retired, phones };
  });
  const cmp = src.cmp || ((a, b) => a.localeCompare(b, 'ko'));
  chips.sort((a, b) => Number(b.retired) - Number(a.retired) || cmp(a.name, b.name) || (a.key < b.key ? -1 : 1));
  return { n: chips.length, chips };
}
/** 승인된 공용 PC — [{ row, name, seen, act }] · 검수사 구글 계정으로 들어간 채면 act 'unowner'(보통 거두기는 창구가 받지 않는다). 못 읽었으면 null */
export function sharedPcs(src) {
  const rows = rowsOf(src.list);
  return rows && rows.filter((r) => sharedReqOf(r) && isLive(r, src.now)).map((r) => ({ row: r, name: r.name || '(이름 없음)', seen: r.owner ? '검수사 구글 계정으로 들어가 있습니다' : whenText(r.seenAt, src.now) || '아직 안 들어옴', act: r.owner ? 'unowner' : 'revoke' }));
}
/** [내 기기] — { owners:[{uid, at}], own:[{ name, n, rows }] } · 못 읽었으면 null. 들어온 때는 적지 않는다(소유자·솜이폰은 창구가 남기지 않는다) */
export function myDevices(src) {
  const rows = rowsOf(src.list); if (!rows) return null;
  const by = {}; for (const r of rows) { const m = !r.owner && isLive(r, src.now) && mineOf(r); if (m) (by[m] || (by[m] = [])).push(r); }
  return { owners: src.list.owners || [], own: Object.entries(by).map(([name, x]) => ({ name, n: x.length, rows: x })) };
}

// ── 3. 콘앱 칩 ──
/** 콘앱 칩(때가 있는 폰과 때를 모르는 폰) — { n, chips:[{ key, row, name(낸 이름 · 앞 넉 자), full, tone, closes, left(0~100 · 그 폰의 연 때~닫히는 때), openAt, seenAt, exp, open, seen, count, days, daysText, ships, shipsText }] } 먼저 닫히는 차례 · 못 읽었으면 null */
export function coneChips(src) {
  const rows = rowsOf(src.list), now = src.now; if (!rows) return null;
  const use = coneUse(src);
  const chips = rows.filter((r) => r.app === 'cone' && isLive(r, now) && !r.owner && !num(r.life)).sort((a, b) => (num(a.exp) || Infinity) - (num(b.exp) || Infinity) || b.openAt - a.openAt).map((r) => {
    const u = use && use.get(r.dev), ships = u ? u.ships : [];
    return { key: `cone/${r.uid}`, row: r, name: coneName(r) || coneDevShort(r.dev) || '(번호 없음)', full: upDev(r.dev), tone: num(r.seenAt) ? 'in' : 'out', closes: closeText(r.exp, now) || '닫히는 때를 모름', left: num(r.exp) > r.openAt ? Math.max(0, Math.min(100, Math.round((r.exp - now) / (r.exp - r.openAt) * 100))) : 0,
      openAt: r.openAt, seenAt: num(r.seenAt), exp: num(r.exp), open: whenText(r.openAt, now), seen: whenText(r.seenAt, now), count: requestCount(r, src), days: u ? u.days : null, daysText: daysText(u), ships, shipsText: ships.map((s) => `${s.vsl} ${s.days}일`).join(' · ') };
  });
  return { n: chips.length, chips };
}
const LIFE_OLD_DAYS = 30;
/** 기간 제한 없는 폰 — [{ key, row, name, tm, ph, tone(30일 넘게 안 들어오면 'out'), line }] 늦게 연 차례. 저절로 닫지 않는다 */
export function lifeRows(src) {
  const now = src.now;
  return (rowsOf(src.list) || []).filter((r) => r.app === 'cone' && isLive(r, now) && !r.owner && num(r.life)).sort((a, b) => b.openAt - a.openAt).map((r) => {
    const seen = num(r.seenAt), days = kstDayNo(now) - kstDayNo(seen || r.openAt), old = days >= LIFE_OLD_DAYS;
    return { key: `cone/${r.uid}`, row: r, name: titleOf(r), tm: shownTm(r), ph: (r.who && r.who.ph) || '', tone: old ? 'out' : 'in',
      line: `연 때 ${fmtUseReqAt(r.openAt)} · 마지막 들어온 때 ${seen ? whenText(seen, now) : '아직 안 들어옴'}${old ? ` (${days}일 전)` : ''}` };
  });
}
/** 가장 가까운 닫히는 때(없으면 0) — 화면은 이때 다시 그린다 */
export const nextCloseAt = (src) => (rowsOf(src.list) || []).reduce((m, r) => (isLive(r, src.now) && num(r.exp) && (!m || r.exp < m) ? r.exp : m), 0);

// ── 4. 끝난 기록 ──
const END = { time: '시간 끝', cut: '막음', promise: '약속 위반', no: '거부', gone: '닫힘' };
/** 콘앱 처리 기록 한 줄이 한 일 */
function didText(l) {
  const to = l.exp ? ` · ${fmtUseReqAt(l.exp)}까지` : '';
  return { ok: l.life ? '기간 제한 없이 열려 있었습니다' : `열었습니다${to}`, renew: `새 시간을 주었습니다${to}`, life: '기간 제한 없이 열었습니다', set: `닫히는 때를 바꿨습니다${to}${l.reason ? ` · 연장 사유 «${l.reason}»` : ''}`,
    extno: '시간 연장 요청 거부', whono: '이름·연락처 신청 거부', revoke: l.why === 'promise' ? '약속 위반으로 막았습니다' : '막았습니다', unowner: '소유자 묶음을 거두었습니다' }[l.act];
}
const ymOf = (ms) => new Date(ms + 9 * H).toISOString().slice(0, 7);
/**
 * 끝난 기록 — { n, months:[{ ym, label:'12월', n, pass:[…], old:[…] }], cut } · 창구 목록·지난 기록·옛 요청서 가운데 못 읽은 것이 있으면 n 은 null 이고 miss 에 이름이 남는다.
 *   pass(출입증) = { key, app, uid, dev, title, person, openAt, endAt, end:'time'|'cut'|'promise'|'no'|'gone', endText, span, say, did:[{ at, text }] }. 콘앱의 닫히는 때는 기록의 exp(옛 줄은 연 때 + 18시간). 창구 기록이 먼저, 그 앞의 일은 목록의 끝난 줄로 채운다 — 같은 출입증(연 때)·같은 요청(요청한 때)은 하나.
 *   old(잠그기 전 요청서와 이름 요청) = useReqHistory 의 줄 + { person, endAt }.
 */
export function endedRecords(src) {
  const rows = rowsOf(src.list), lines = linesOf(src.past), now = src.now, eps = new Map(), miss = [!rows && 'list', !lines && 'past', !src.reqLog && 'reqLog'].filter(Boolean);
  const ep = (o, id) => { const k = `${o.uid}|${o.app}|${id}`; if (!eps.has(k)) eps.set(k, { key: k, app: o.app, uid: o.uid, dev: o.dev || '', name: o.app === 'cone' ? givenName(o) : o.name || '', openAt: 0, endAt: 0, end: '', say: '', reqAt: 0, close: 0, live: false, did: [] }); return eps.get(k); };
  const close = (e, end, at, o) => Object.assign(e, { end, endAt: num(at), say: o ? sayOf(o) : e.say });
  for (const l of [...(lines || [])].sort((a, b) => a.at - b.at)) {
    if (l.act === 'no') { const e = ep(l, `q${num(l.reqAt) || l.at}`); e.reqAt = num(l.reqAt); close(e, 'no', l.at, l); continue; }
    if (!['ok', 'renew', 'life', 'set', 'extno', 'whono', 'revoke', 'unowner'].includes(l.act)) continue;
    const e = ep(l, num(l.openAt) || `r${l.at}`); e.openAt = num(l.openAt); e.reqAt = num(l.reqAt) || e.reqAt;
    if (l.app === 'cone') e.did.push({ at: l.at, text: didText(l) });
    if (l.act === 'revoke' || l.act === 'unowner') close(e, l.why === 'promise' ? 'promise' : 'cut', l.at, l);
    else if (l.app === 'cone' && l.act !== 'extno' && l.act !== 'whono') e.close = l.life ? 0 : num(l.exp) || (l.act === 'renew' ? l.at : e.openAt) + CONE_TTL_MS;   // 0 = 기간 제한 없음
  }
  const has = (r, f) => [...eps.values()].some((e) => sameKey(e, r) && f(e));
  for (const r of rows || []) {
    if (r.owner) continue;
    if (num(r.openAt)) { const e = ep(r, r.openAt); e.openAt = r.openAt; if (isLive(r, now)) e.live = true; else if (!e.end) close(e, 'time', r.exp, r.at <= r.openAt ? r : null); }
    if (isLive(r, now) || r.st === 'wait') continue;
    if (r.st === 'revoked' && !has(r, (e) => ['cut', 'promise'].includes(e.end) && e.reqAt === r.at)) close(ep(r, `r${r.doneAt || r.at}`), 'cut', r.doneAt || r.at, r);
    if (r.st === 'no' && !has(r, (e) => e.end === 'no' && e.reqAt === r.at)) close(ep(r, `q${r.at}`), 'no', r.doneAt || r.at, r);
    if (r.st === 'ok' && !num(r.openAt) && !has(r, (e) => e.reqAt === r.at)) close(ep(r, `q${r.at}`), 'gone', r.doneAt || r.at, r);   // 승인됐던 요청인데 출입증이 없다 — 언제 닫혔는지 모른다
  }
  const pass = [...eps.values()].filter((e) => {
    if (e.live) return false;
    if (!e.end && e.close && e.close <= now) close(e, 'time', e.close);
    if (!e.end && rows) e.end = 'gone';   // 목록에 산 출입증이 없는데 막은 기록도 없다
    return !!e.end;
  }).map(({ close: _c, live: _l, name, ...e }) => {
    const o = { app: e.app, name, dev: e.dev }, t = (ms) => fmtUseReqAt(ms), nm = e.app === 'cone' ? name : '';
    return { ...e, title: nm || titleOf(o), devSmall: nm ? titleOf(o) : '', person: personOf(o), endText: END[e.end], span: e.end === 'no' ? t(e.endAt) : e.end === 'cut' || e.end === 'promise' ? `${t(e.endAt)}까지` : `${t(e.openAt || e.endAt)}부터` };
  });
  const old = ['tally', 'cone'].flatMap((kind) => (src.reqLog ? useReqHistory(src.reqLog, kind, { skip: [src.owner, ...(src.hidden || [])] }).rows : [])).map((r) => ({ ...r, person: `${r.kind}/${r.id}`, endAt: r.last }));
  const months = new Map();
  for (const [k, list] of [['pass', pass], ['old', old]]) for (const e of list) {
    const ym = ymOf(e.endAt || e.openAt); if (!months.has(ym)) months.set(ym, { ym, label: `${Number(ym.slice(5))}월`, n: 0, pass: [], old: [] });
    const m = months.get(ym); m.n++; m[k].push(e);
  }
  const late = (a, b) => (b.endAt || b.openAt) - (a.endAt || a.openAt);
  for (const m of months.values()) { m.pass.sort(late); m.old.sort(late); }
  return { n: miss.length ? null : pass.length + old.length, passN: pass.length, oldN: old.length, months: [...months.values()].sort((a, b) => (a.ym < b.ym ? 1 : -1)), miss,
    cut: !!((src.list && src.list.cut) || (src.past && (src.past.cut || (src.past.months || []).some((m) => m.n > (m.rows || []).length)))) };
}
/** 사람 열쇠 — 검수앱은 이름, 콘앱은 기기인식번호 */
const personOf = (o) => (o.app === 'cone' ? `cone/${o.dev}` : `tally/${o.name}`);
/** 사람(기기) 하나의 요청·승인·거부·막음 횟수 — { req, ok, no, cut } · 못 읽은 것이 있으면 null. 옛 요청서와 창구의 일을 더한다 */
export function personCounts(person, src) {
  const rows = rowsOf(src.list), lines = linesOf(src.past); if (!rows || !lines || !src.reqLog) return null;
  const kind = person.split('/')[0], id = person.slice(kind.length + 1), a = requestsOf(rows, lines).filter((e) => personOf(e) === person);
  const p = useReqHistory(src.reqLog, kind, {}).people.find((x) => x.id === id) || { req: 0, ok: 0, no: 0, cut: 0 };
  return { req: p.req + a.length, ok: p.ok + a.filter((e) => e.res === 'ok').length, no: p.no + a.filter((e) => e.res === 'no').length, cut: p.cut + a.filter((e) => e.cut).length };
}

// ── 5. QR 주소로 온 기기 ──
/** QR(#/owner/cone/{기기}) 답 — { k:'wait'(key 줄을 맨 위로)|'open'|'no'|'cut'|'none'|'unread', text, key? }. 콘앱 줄만, 같은 기기인식번호가 여럿이면 가장 늦은 요청 */
export function qrAnswer(dev, src) {
  const rows = rowsOf(src.list), d = normConeDevInput(dev);
  if (!rows) return { k: 'unread', text: '출입 목록을 못 읽어 이 폰이 요청했는지 알 수 없습니다.' };
  const mine = rows.filter((x) => x.app === 'cone' && x.dev === d).sort((a, b) => Math.max(b.at, b.openAt) - Math.max(a.at, a.openAt)), r = mine[0], t = (ms) => whenText(ms, src.now);
  const ask = r && (r.st === 'wait' || isLive(r, src.now)) ? askRows([r])[0] : null;
  if (ask) return { k: 'wait', key: ask.key, text: '' };
  if (r && isLive(r, src.now)) return { k: 'open', key: `cone/${r.uid}`, text: `이미 열려 있습니다.${num(r.life) ? ' 기간 제한이 없습니다.' : num(r.exp) ? ` ${closeText(r.exp, src.now)}에 닫힙니다.` : ' 닫히는 때를 모릅니다.'}` };
  if (r && r.st === 'no') return { k: 'no', text: `${t(r.doneAt)} 거부한 폰입니다. 폰에서 요청을 다시 보내야 열 수 있습니다.` };
  if (r && r.st === 'revoked') return { k: 'cut', text: `${t(r.doneAt)} 막은 폰입니다. 폰에서 요청을 다시 보내야 열 수 있습니다.` };
  return { k: 'none', text: r && num(r.exp) ? `${t(r.exp)} 시간이 끝나 닫혔습니다. 새 요청을 아직 보내지 않았습니다.` : '아직 요청을 보내지 않았습니다. 폰에서 [사용 요청하기]를 먼저 눌러 주십시오.' };
}

// ── 6. 👑 숫자 · 인원 관리 ──
/** 👑 — { n, err }. ans = 창구 waitN 답(아직 안 물었으면 null) · useErr = use_req 구독이 못 읽은 까닭. 하나라도 못 읽으면 숫자가 아니라 err(«!»), 아직 모르면 n null */
export function crownCount(ans, useErr, src) {
  if (useErr) return { n: null, err: String(useErr) };
  if (!ans) return { n: null, err: '' };
  return ans.ok && Number.isFinite(ans.n) ? { n: ans.n + nameWaits(src).length, err: '' } : { n: null, err: String(ans.why || '창구가 답하지 않았습니다') };
}
/** 이 이름의 검수앱 줄(공용 PC·소유자 묶음 빼고) · 그 가운데 지금 열려 있는 폰 — 인원 관리 표시와 퇴사 처리가 같이 쓴다 */
const tallyOf = (name, list) => (rowsOf(list) || []).filter((r) => r.app === 'tally' && r.name === String(name || '').trim() && !r.owner && !sharedReqOf(r));
export const livePhonesOf = (name, list, now) => tallyOf(name, list).filter((r) => isLive(r, now));
/** 인원 관리 줄 — «폰 N대» · «자기 폰 승인 없음» · ''(창구를 못 읽었거나 소유자 — 표시를 붙이지 않는다) */
export function staffPhoneText(name, src) {
  if (!rowsOf(src.list) || name === src.owner) return '';
  const n = livePhonesOf(name, src.list, src.now).length;
  return n ? `폰 ${n}대` : '자기 폰 승인 없음';
}

// ── 6-2. 퇴사 처리 때 함께 막고 거부할 것 ──
/**
 * { items:[{ key, k:'tally'|'cone'|'req', act:'revoke'|'no', row | q }], unsure:[콘앱 줄], own:[그 사람이 승인받았던 검수앱 줄] } — before = 앞서 읽은 own(막은 뒤에도 짝을 잃지 않게)
 *   열린 것은 막고(revoke) 기다리는 것은 거부(no)한다. 소유자·공용 PC·내 기기는 넣지 않는다.
 *   콘앱은 확실한 짝만 — 승인받았던 검수앱 폰과 같은 uid, 또는 같은 기기인식번호인데 그 번호가 어느 줄·접속 기록에서도 다른 이름에 걸리지 않을 때. 걸리면 unsure(막지 않는다).
 *   콘앱 줄의 uid 로 다른 이름의 검수앱이 열려 있어도 unsure.
 *   목록이 잘렸으면(cut) 다른 이름이 빠졌을 수 있어 번호 짝은 확실하지 않다. 번호가 비었으면 짝짓지 않는다.
 */
export function retireTargets(name, list, useTree, now, before = []) {
  const who = String(name || '').trim(), rows = rowsOf(list) || [], seen = [...before, ...rows];
  const todo = (r) => (isLive(r, now) ? 'revoke' : r.st === 'wait' ? 'no' : '');
  const named = tallyOf(who, list).filter((r) => !mineOf(r));
  const own = [...before, ...named.filter((r) => isLive(r, now) || num(r.openAt) || r.st === 'ok' || r.st === 'revoked')];   // 기다리기만 한 요청은 친 이름뿐이라 짝의 근거가 아니다
  const alone = (dev) => !(list && list.cut) && seen.every((o) => o.dev !== dev || (!o.owner && !mineOf(o) && !sharedReqOf(o) && (!o.name || o.name === who) && (o.logNames || []).every((n) => n === who)));
  const item = (row) => { const act = todo(row); return { key: `${row.app}/${row.uid}`, k: act === 'no' ? 'req' : row.app, act, row }; };
  const items = named.filter(todo).map(item), unsure = [];
  //  같은 출입 번호로 다른 이름의 검수앱이 열려 있으면 지금 누가 쓰는 폰인지 모른다
  const taken = (uid) => rows.some((o) => o.app === 'tally' && o.uid === uid && o.name && o.name !== who && isLive(o, now));
  for (const c of rows) {
    if (c.app !== 'cone' || c.owner || mineOf(c) || sharedReqOf(c) || !todo(c)) continue;
    const by = own.map((p) => pairBy(c, p));
    if (!by.some(Boolean)) continue;
    if (!taken(c.uid) && (by.includes('uid') || alone(c.dev))) items.push(item(c));
    else unsure.push(c);
  }
  for (const q of pendingUseReqs(useTree)) if (q.kind === 'tally' && q.id === who) items.push({ key: `use/${q.id}`, k: 'req', act: 'no', q });
  const turn = (i) => (i.k === 'tally' ? 0 : i.k === 'cone' ? 1 : 2);   // 폰 → 콘앱 → 요청 차례(창구 목록의 차례와 상관없이)
  items.sort((a, b) => turn(a) - turn(b));
  return { items, unsure, own };
}

// ── 7. 누름(approve) ──
/** 창구에 보낼 것 — 화면이 본 at·st 를 함께(그새 바뀌었으면 창구가 409). opt { renew, why:'promise', until, extAt, whoAt(답하는 연장·신청의 때 — st 'ok' 줄에만 싣는다. 새 요청 줄에 실으면 창구가 409) } */
export const actBody = (r, act, opt = {}) => ({ app: r.app, uid: r.uid, act, at: num(r.at), st: String(r.st || ''), ...(opt.renew ? { renew: true } : {}), ...(opt.why ? { why: opt.why } : {}),
  ...(opt.until ? { until: opt.until } : {}), ...(opt.extAt && r.st === 'ok' ? { extAt: opt.extAt } : {}), ...(opt.whoAt && r.st === 'ok' ? { whoAt: opt.whoAt } : {}) });
/** approve 답의 줄을 목록에 — 창구가 뺀 칸은 앞 값을 둔다. 새로 열린 줄의 옛 들어온 때는 지우고, 이름·기기인식번호가 바뀌었으면 옛 이름 대조도 버린다 */
export function mergeRow(list, row) {
  if (!row || !rowsOf(list)) return list;
  const old = list.rows.find((r) => sameKey(r, row)), next = { ...(old || {}), ...row };
  if (row.seenAt === undefined && num(next.seenAt) < num(row.openAt)) next.seenAt = 0;
  if (old && (old.dev !== row.dev || old.name !== row.name)) for (const k of ['logNames', 'same', 'listed', 'prevApproved']) delete next[k];
  return { ...list, rows: old ? list.rows.map((r) => (r === old ? next : r)) : [next, ...list.rows] };
}
/** 답을 못 받아 목록을 다시 읽은 뒤 — 누른 일이 되어 있는가. before = 누를 때 본 줄 · opt = 누를 때 보낸 것 */
export function actDone(list, before, act, now, opt = {}) {
  const r = (rowsOf(list) || []).find((x) => sameKey(x, before));
  if (!rowsOf(list)) return null;
  if (act === 'renew') return isLive(r, now) && num(r.exp) > num(before.exp);
  if (act === 'ok') return isLive(r, now) && r.st !== 'wait';
  if (act === 'set') return isLive(r, now) && !num(r.life) && num(r.exp) === opt.until;
  if (act === 'life') return isLive(r, now) && num(r.life) > 0;
  if (act === 'extno') { const x = r && r.ext; return !!x && x.st === 'no' && x.at === opt.extAt; }
  //  받아 둔 이름·연락처 위의 신청은 거부되면 who 가 앞에 받은 것(st 'ok' · 누른 신청보다 앞선 at)으로 돌아간다 — 받아 준 것(at 이 같음)·그새 낸 새 신청('wait')은 거부가 아니다
  if (act === 'whono') { const x = r && r.who; return !!x && (x.st === 'no' ? x.at === opt.whoAt : x.st === 'ok' && num(x.at) > 0 && num(x.at) < opt.whoAt); }
  return act === 'no' ? !!r && r.st === 'no' && r.at === before.at : !isLive(r, now);
}

/**
 * 이 출입증을 막은 창구 기록 줄의 까닭 — 'promise' · 'plain'(그냥 막음) · 'none'(막은 줄 없음) · 기록을 못 읽었으면 null. before = 누를 때 본 줄.
 *   [약속 위반으로 막기]는 'promise' 일 때만 됐다고 한다 — 닫혀 있다는 것만으로는 약속 위반으로 적혔는지 모른다.
 */
export function cutLineOf(past, before) {
  const lines = linesOf(past); if (!lines) return null;
  const last = lines.filter((l) => l.act === 'revoke' && sameKey(l, before) && (num(before.openAt) ? num(l.openAt) === num(before.openAt) : num(l.reqAt) === num(before.at))).sort((a, b) => b.at - a.at)[0];
  return !last ? 'none' : last.why === 'promise' ? 'promise' : 'plain';
}

/** 화면이 한 번에 받는 묶음 — ok 가 false 면 «못 읽었습니다» 판(why). 기다리는 이름 요청은 그때도 wait.show 에 남는다 */
export function gateView(src, topKey = '') {
  const ok = !!rowsOf(src.list);
  return { ok, why: ok ? '' : String((src.list && src.list.why) || ''), wait: waitRows(src, topKey), last: lastRequestParts(src) || '', tally: tallyChips(src), users: pcUsers(src), pcs: sharedPcs(src), cone: coneChips(src), life: lifeRows(src), mine: myDevices(src), ended: endedRecords(src), nextClose: nextCloseAt(src) };
}
