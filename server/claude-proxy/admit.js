// 대리 창구의 DB 출입증 길(/admit) — 출입증은 «소유자가 승인한 익명 uid» 에만 나온다(검수사 2026-12-15 08:26 «지금 사용자들과 제가 허락한 사용자만 접속할수 있게 막아주세요» · 08:28 «네» · 5.56 재검수 02c 설계 단순화).
//   기기 번호·처음 채우기·스스로 묶기·신뢰 기기 값으로는 출입증이 나오지 않는다(기기 번호는 공개 값 · 열린 규칙에서 만든 묶음은 믿을 수 없다).
//   op admit   — 앱이 보낸 Firebase 익명 로그인 ID 토큰을 창구가 직접 확인(RS256 · 앱이 말한 uid 를 믿지 않음) → db_allow/{uid} 한 칸만 읽어 그 앱 칸이 살아 있으면 허락.
//                5.57 — 그 ID 토큰이 «검수사 구글 계정»(OWNER_GOOGLE_EMAIL · email_verified · 구글 계정 로그인)이면 그 uid 를 소유자로 묶는다(만료 없음 · 모든 앱).
//                관리앱 비밀번호 표(/guard 이름 표)로는 묶지 않는다(검수사 2026-12-15 17:03 «관리앱을 독립시켜서 저혼자만 사용할려고»).
//   op reqList — 주인만(gid = 검수사 구글 계정 ID 토큰 필수 · 5.57). 사용 요청서(db_req/{앱}/{uid}) 목록에 «그 기기 번호의 30일 접속 기록 이름»을 붙여 준다(서버가 access_log 로 찾음) · 명단(SEED_NAMES)과 같은 요청 표시.
//                산 출입증·기다리는 줄은 늘, 끝난 줄은 앱마다 최근 200건. 두 앱 요청이 READ_ALL_MAX 줄을 넘으면 통째로 읽지 않고 답에 cut:true.
//   op waitN   — 주인만. 기다리는 요청 수와 가장 오래된 요청 시각만(접속 기록·출입증 칸을 읽지 않는다).
//   op approve — 주인만(gid). act ok(기다리는 요청에만) · no(기다리는 요청에만) · revoke(산 출입증에만) · renew:true(act ok · 산 콘앱 출입증에 새 18시간) · unowner(소유자 묶음째 거둔다).
//                앱이 본 at·st 가 오면 지금 요청 칸과 견준다. 지금 상태와 맞지 않으면 409. 같은 uid 의 처리는 한 줄로 세우고, 쓰기는 ETag 로 «읽은 그대로일 때만» 한다. 쓴 뒤에는 되읽어 바라던 모습인지 보고, 아니면 이어서 한다(동시에 두 번 눌러도 한 번 · 답을 잃어도 그 자리에서 끝낸다).
//                승인은 출입증 → 요청 칸, 거두기는 요청 칸 → 출입증, 그 뒤 처리 기록(db_req_log/{uid}/d{시각}). 어디서 끊겨도 출입증이 살아 있어(passed) 같은 단추를 다시 누를 수 있다. 기록 실패는 logLeft:true 로만 알린다.
//                콘앱(2.3) — ok 에 until · life(기간 제한 없이) · set(닫히는 때 바꾸기) · extno·whono(연장·신청 거부 — 출입증은 그대로).
//                set·life 에 extAt·whoAt(보고 누른 연장·신청의 at)이 오면 답을 기다리는 사이 시간이 지나 닫힌 폰도 연다. 지금 기다리는 것과 다르면 409.
//   op ask     — 콘앱 폰이 부른다(2.3). uid 는 idToken 에서만. kind req(새 요청 · who·want 를 함께) · who(열린 폰의 이름·연락처) · ext(열린 폰의 시간 연장).
//                전화번호는 요청 칸의 who.ph 에만 둔다(받아 준 것 위에 새 신청을 낸 동안은 앞의 것이 who.prev 에 있고, 새 신청을 거부하면 그것으로 되돌린다)
//                — 출입증·처리 기록·콘솔·오류 글·다른 답에 싣지 않고, 거부하거나 막으면 지운다.
//   op msg     — 주인만(2.4). 콘앱 폰 한 대의 요청 칸에 관리자 메시지 msg { at, text } 를 적는다(100자 · 앞 글을 대신한다). was = 화면이 본 앞 글의 때(없으면 0). 요청 칸이 없거나 그새 다른 글이면 409. 출입증·처리 기록은 만지지 않는다.
//   op ask note — 콘앱 폰(2.4). uid 는 idToken 에서만. read(읽은 글의 때 → msg.readAt) · tok(이 폰의 알림 번호 → push { tok, at } · 빈 글이면 지움). 알림 번호는 답·목록·기록에 싣지 않는다(목록은 alarm 참·거짓만).
//   op past    — 주인만. 창구가 남긴 처리 기록(d… 줄)을 한국 시각의 달로 묶어 준다.
//   반복 제한은 uid 기준(1분 RATE_PER_MIN 번). 서비스 계정 GET 은 op admit 에서 db_allow/{uid} 한 칸뿐 · admin_guard 는 읽지 않는다(주인 확인은 구글 토큰 하나).
//   실패 갈래 — 토큰 불량 401 · 잘못된 요청 400 · 권한 없음 403 · 요청 칸 없음 404 · 지금 상태와 안 맞음 409 · 너무 잦음 429 · DB 실패·시간 초과 503 · 되읽기 불일치 500. 오류를 «막힘»으로 바꾸지 않는다.
'use strict';
const crypto = require('crypto');
const { AsyncLocalStorage } = require('async_hooks');

const PROJECT = 'greenmarinetally';
const CERT_URL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
const APPS = ['tally', 'cone', 'somi'];
const REQ_APPS = ['tally', 'cone'];
const ALLOW_NODE = 'db_allow';
const REQ_NODE = 'db_req';
const LOG_NODE = 'db_req_log';   // 폰이 쓰는 칸은 l0~l4(규칙) · 창구의 처리 기록은 d{시각}
const OWNER = '김성일';
//  ★ 주인 구글 계정 — 주인 일(DB 출입 승인·거두기·소유자 묶기·관리자 지정·회수·퇴사·복구 코드)은 이 계정의 Firebase ID 토큰으로만(5.57 · 저장소 전체에서 이 상수 한 곳).
const OWNER_GOOGLE_EMAIL = 'yjkim1313@gmail.com';
const NEED_GOOGLE_WHY = '구글 로그인이 필요합니다 — 관리앱 입구의 «검수사 구글 계정으로 들어가기»로 들어오십시오.';
const NOT_OWNER_GOOGLE_WHY = '이 구글 계정은 관리앱 주인 계정이 아닙니다.';
//  ★ 검수사 명단 9명 — 자동으로 들어가지 않는다. 승인 화면에서 «명단 이름 + 30일 기록 이름이 같은 요청»을 눈에 띄게 표시만 한다(02c-4).
const SEED_NAMES = ['김성일', '최장욱', '클로드2', '류청호', '이강익', '이형출', '최관식', '최원형', '클로드'];
//  ★ 콘앱 승인 유효 시간(검수사 2026-12-15 11:28 «그리고 자동으로 18시간이 지나면 닫히게 해주세요») — 상수 하나. 앱 글(useReq.js CONE_TTL_HOURS)과 같은 값인지 연막이 본다.
const CONE_TTL_MS = 18 * 3600e3;
//  콘앱 사용 기간의 모드 셋(검수사 2026-12-31) — open: 검수사가 여는 위쪽 한도 · ask: 폰이 스스로 청하는 한도. 터미널 근무자만 그 위에 «기간 제한 없음»이 있다
const DAY_MS = 24 * 3600e3;
const MODES = {
  general: { who: '이름과 연락처가 없는 폰', open: 3 * DAY_MS, openTo: '3일', ask: 3 * DAY_MS, askTo: '3일' },
  contact: { who: '이름과 연락처가 있는 폰', open: 366 * DAY_MS, openTo: '1년', ask: 92 * DAY_MS, askTo: '석 달' },
  term: { who: '터미널 근무자 폰', open: 366 * DAY_MS, openTo: '1년', ask: 92 * DAY_MS, askTo: '석 달' },
};
const LIMIT_SLACK_MS = 600e3;   // 폰과 창구의 시계 차이·고르는 시간
const LOG_DAYS = 30;
const RATE_PER_MIN = 6;
const RATE_KEYS = 20000;        // 반복 제한 Map 의 uid 수 상한 — 넘으면 오래된 uid 부터 지운다(02d-4)
const SEEN_EVERY_MS = 5 * 60e3;   // 5.58 승인 기기 «들어옴» 기록 간격
const REQ_LIST_MAX = 200;       // 끝난 줄은 앱마다 최근 이만큼(at 순) · 지난 기록은 달마다 이만큼
const READ_ALL_MAX = 1000;      // 두 앱 요청(또는 기록 칸의 uid)이 이 수를 넘으면 칸을 통째로 읽지 않는다
const LOG_WAIT_MS = 3000;       // 처리 기록을 기다리는 시간 — 넘으면 logLeft:true 로 답한다(처리는 이미 끝났다)
const BUDGET_MS = 14000;        // 처리 부름 하나의 시간(주인 확인·앞 처리 기다리기·읽기·쓰기 모두) — 기록 3초를 더해도 관리앱의 20초 제한 안
const STEP_MS = 4000;           // 그 안의 읽기·쓰기 하나
const LOOKS = 12;               // 처리 하나에서 다시 읽고 판정하는 횟수
const BROKE_WRITE = 2, BROKE_ALL = 4;   // 고장이 두 번이면 더 쓰지 않고 지금 모습만 읽는다 · 네 번이면 그만둔다
const CALL = new AsyncLocalStorage();   // 처리 부름의 끝나는 시각 — rest 가 보고, 시간이 지난 부름은 더 읽지도 쓰지도 않는다
const TIME_WHY = '시간 안에 끝내지 못했습니다. 잠시 뒤 목록을 다시 읽고 눌러 주십시오.';
const STALE_WHY = '그새 바뀌었습니다. 다시 읽었습니다.';
const REQ_AT_PAST_MS = 600e3;   // 요청서 at — 규칙과 같은 범위(쓴 때 now-10분 < at ≤ now+1분 · 02e-5)
const REQ_AT_SKEW_MS = 60e3;
const NO_LOG_PER_UID = 5;       // 막힘 기록 — uid 하나 하루 5줄(02e-6)
const NO_LOG_TOTAL = 50000;     // 막힘 기록 — 하루 전체 상한(따로 크게)

// 출입증 칸의 전체 exp — 소유자·만료 없는 앱이 하나라도 있으면 null · 모두 만료 앱이면 그 최댓값 · 앱이 없으면 null
function expOf(rec) {
  if (!rec || rec.owner === true) return null;
  const apps = Object.keys(rec.apps || {});
  if (!apps.length) return null;
  const ex = apps.map((a) => Number((rec.appExp || {})[a]) || 0);
  return ex.some((x) => !x) ? null : Math.max(...ex);
}
const obj = (v) => (v && typeof v === 'object' ? v : null);
const num = (v) => (Number(v) > 0 && Number.isFinite(Number(v)) ? Number(v) : 0);
const fail = (code, why) => Object.assign(new Error(why), { code });
/** 요청 칸을 요청으로 볼 수 있는가 — 객체이고 at 이 있으며 앞날(규칙 밖 값)이 아니다. 아니면 null */
const validReq = (q, t) => (obj(q) && num(q.at) && num(q.at) <= t + REQ_AT_SKEW_MS ? q : null);
/** 폰이 이 요청 칸을 다시 쓸 수 없는가 — database.rules.json 의 db_req 쓰기 조건과 같은 판정(st 'ok' 이고 만료가 없거나 남음) */
const reqLocked = (q, t) => !!obj(q) && q.st === 'ok' && !(num(q.exp) && num(q.exp) < t);
/** 고칠 칸(patch — 'apps/tally' 같은 한 단계 길 · null 은 지움)을 얹은 새 값 */
function applied(prev, patch) {
  const o = { ...(obj(prev) || {}) };
  for (const [k, v] of Object.entries(patch)) {
    const [a, c] = k.split('/');
    if (c !== undefined) { o[a] = { ...(obj(o[a]) || {}), [c]: v }; if (v === null) delete o[a][c]; } else if (v === null) delete o[a]; else o[a] = v;
  }
  return o;
}
const isUid = (s) => /^[A-Za-z0-9]{1,128}$/.test(String(s || ''));
const isDev = (s) => /^[a-z0-9]{8,24}$/.test(String(s || ''));
const cleanName = (s) => String(s || '').replace(/[.$#[\]/\u0000-\u001f]/g, '').trim().slice(0, 20);

//  ── 콘앱 사용 기간(2.3) ──
//  글 속의 전화번호 — 1 컨번호(ISO 6346 · 번호가 아니라 건너뛴다) · 앞머리 010(+82 10)이 온전한 휴대폰 · 앞머리가 나뉜 휴대폰(때·날짜에 쓰는 : / ~ 에서는 끊는다) · 0 을 뺀 10-네 자-네 자 · 지역 번호.
//    숫자는 묶음 끝에서 꼭 여덟 자로 끝나야 번호다. 011·016~019 는 이제 쓰이지 않고 1월 날짜(01.12 1800)와 섞여 보지 않는다.
const TEL_RE = (() => {
  const gap = '[^0-9A-Za-z가-힣]{0,8}', cut = '[^0-9A-Za-z가-힣:/~]{0,8}', head = '(?:010|(?:00)?820?10)', split = `(?:(?:00)?82${cut}(?:0${cut})?10|0${cut}1${cut}0)`, day = '(?<!\\d[-./ ]?)';   // day — 날짜에 붙은 숫자가 아니다
  return new RegExp(`([A-Za-z]{3}[UJZujz][ -]?\\d{6}[ -]?\\d(?!\\d))|(?<!\\d)[+＋]?(?:(?=\\d{7}|${head}(?!\\d))${head}(?:${gap}\\d){8}|${split}(?!\\d)(?:${cut}\\d){8})(?!\\d)|${day}10-\\d{4}-\\d{4}(?!\\d)|(?:${day}02|(?<!\\d)0(?:[3-6][1-5]|[578]0))(?:-|\\) ?-?)[1-9]\\d{2,3}-\\d{4}(?!\\d)`, 'g');
})();
/** 전화번호를 가린다. 전각 숫자도 같은 자리에서 찾고, 부르는 쪽이 모두 앞 200자까지만 쓰므로 긴 글은 앞만 본다 */
function hideTel(s) {
  const text = String(s || '').slice(0, 5000), plain = text.replace(/[\p{Nd}：／～]/gu, (c) => c.normalize('NFKC').padEnd(c.length, '\u200b'));
  let out = '', from = 0;
  for (const m of plain.matchAll(TEL_RE)) if (!m[1]) { out += `${text.slice(from, m.index)}(번호 가림)`; from = m.index + m[0].length; }
  return out + text.slice(from);
}
/** 요청 칸의 who 로 정하는 모드 한 벌 — 번호가 지워진 who 는 일반이다 */
const modeOf = (who) => (!obj(who) || !who.nm || !who.ph ? 'general' : who.mode === 'term' && who.tm ? 'term' : 'contact');
/** 폰이 낸 이름·연락처를 저장할 꼴로 — 틀리면 400 */
function cleanWho(v, t) {
  if (!obj(v) || !['contact', 'term'].includes(v.mode)) throw fail(400, '이름과 연락처를 적어 주십시오.');
  const text = (x) => (typeof x === 'string' ? x.normalize('NFC').trim() : ''), nm = text(v.nm), ph = text(v.ph).replace(/[-\s]/g, ''), tm = text(v.tm);
  if (nm.length < 2 || nm.length > 20 || !/^[가-힣a-zA-Z0-9 ]+$/.test(nm) || nm.replace(/\D/g, '').length > 7) throw fail(400, '이름은 한글·영문·숫자 2~20자로, 전화번호 없이 적어 주십시오.');
  if (!/^010\d{8}$/.test(ph)) throw fail(400, '휴대폰 번호는 010으로 시작하는 11자리로 적어 주십시오.');
  if (v.mode === 'term' && (tm.length > 20 || !/[가-힣a-zA-Z0-9]/.test(tm) || /[\u0000-\u001f]/.test(tm) || tm.replace(/\P{Nd}/gu, '').length > 7)) throw fail(400, '터미널 이름을 1~20자로 적어 주십시오.');
  return { mode: v.mode, nm, ph, ...(v.mode === 'term' ? { tm } : {}), at: t, st: 'wait' };
}
/** 때가 after 뒤이고 그 모드의 한도(k: 'open' 검수사가 여는 · 'ask' 폰이 청하는) 안인가 — 아니면 400 */
function checkUntil(v, after, mode, k, t) {
  if (!Number.isSafeInteger(v)) throw fail(400, '언제까지인지 올바르지 않습니다.');
  if (v <= after) throw fail(400, after > t ? '지금 닫히는 때보다 뒤로 골라 주십시오.' : '이미 지난 때입니다. 다시 골라 주십시오.');
  const m = MODES[mode];
  if (v > t + m[k] + LIMIT_SLACK_MS) throw fail(400, `${m.who}은 ${m[k + 'To']}까지 ${k === 'open' ? '열' : '청할'} 수 있습니다.`);
}
/** 기다리는 신청·연장 요청인가 — 이 처리보다 뒤에 온 것은 이번에 본 것이 아니라 그대로 둔다 */
const waiting = (x, t) => !!obj(x) && x.st === 'wait' && num(x.at) <= t;
/** 답을 기다리는 신청·연장(요청 칸이나 목록의 줄) — 승인된 칸의 것은 그 폰이 시간이 지나 닫혔어도 살아 있다 */
const pending = (q) => (q.st === 'ok' ? [q.who, q.ext].filter((x) => obj(x) && x.st === 'wait') : []);
/** 열어 준 때 요청 칸에 더할 것 — 기다리던 신청과 연장 요청을 끝낸다(exp 0 = 기간 제한 없음) */
const settled = (raw, t, exp) => ({ ...(waiting(raw && raw.who, t) ? { who: { ...raw.who, prev: null, st: 'ok', doneAt: t } } : {}), ...(waiting(raw && raw.ext, t) ? { ext: { ...raw.ext, st: 'ok', doneAt: t, exp: exp || null } } : {}) });
//  ── 관리자 메시지(2.4) — 글은 요청 칸의 msg { at, text, readAt } 하나(새로 보내면 앞 글을 대신한다) · 폰의 알림 번호는 push { tok, at }. 둘 다 창구만 쓴다 ──
const MSG_MAX = 100;
const isTok = (v) => typeof v === 'string' && /^[A-Za-z0-9:_-]{20,4096}$/.test(v);
/** 보낼 글 — 줄바꿈과 잇단 빈칸은 한 칸으로. 1~100자가 아니면 400 */
function cleanMsg(v) {
  const text = (typeof v === 'string' ? v : '').normalize('NFC').replace(/[\s\u0000-\u001f\u007f\u200b\u200c\u200e\u200f\u2028-\u202e\u2066-\u2069\ufeff]+/g, ' ').trim();   // 이모지를 잇는 글자(U+200D)는 둔다
  if (!text.replace(/\u200d/g, '').trim() || text.length > MSG_MAX) throw fail(400, `메시지를 1~${MSG_MAX}자로 적어 주십시오.`);
  return text;
}
/** 거부(no)·막기(cut) 때 요청 칸에 더할 것 — 번호를(prev 의 것까지) 지우고 이름은 남긴다 */
const cutWho = (who, st, t) => (obj(who) ? { who: { ...who, ph: null, prev: null, st, doneAt: t } } : {});
const cutOff = (raw, st, t) => ({ ...cutWho(raw && raw.who, st, t), ...(raw && obj(raw.ext) && raw.ext.st === 'wait' ? { ext: { ...raw.ext, st: 'no', doneAt: t } } : {}) });

/** 한국 시각 날짜 열쇠 YYMMDD — access_log 와 같은 꼴 */
function kstDay(ms) {
  const d = new Date(Number(ms) + 9 * 3600e3);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getUTCFullYear() % 100)}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}`;
}

// ── Firebase ID 토큰 확인(RS256 · 구글 공개 인증서) ──
function b64j(s) { return JSON.parse(Buffer.from(String(s), 'base64url').toString('utf8')); }
function makeCertCache(fetchImpl) {
  let c = { at: 0, ttl: 0, certs: null };
  return async function getCerts(now) {
    if (c.certs && now - c.at < c.ttl) return c.certs;
    //  5.57-b(B4) — 끊김·시간 초과·HTTP 오류는 모두 503 «구글 공개키를 받지 못했습니다»(토큰 불량 401 과 섞지 않는다)
    let r;
    try { r = await fetchImpl(CERT_URL, { signal: AbortSignal.timeout(8000) }); } catch (e) { throw Object.assign(new Error('구글 공개키를 받지 못했습니다 — ' + String((e && e.message) || e).slice(0, 80)), { code: 503 }); }
    if (!r.ok) throw Object.assign(new Error('구글 공개키를 받지 못했습니다 — HTTP ' + r.status), { code: 503 });
    const m = /max-age=(\d+)/.exec(r.headers.get('cache-control') || '');
    c = { at: now, ttl: Math.min(Number(m ? m[1] : 3600), 6 * 3600) * 1000, certs: await r.json().catch((e) => { throw Object.assign(new Error('구글 공개키를 받지 못했습니다 — 꼴이 틀림'), { code: 503 }); }) };
    return c.certs;
  };
}
async function verifyIdToken(tok, getCerts, now) {
  const bad = (why) => Object.assign(new Error('토큰 불량 — ' + why), { code: 401 });
  const parts = String(tok || '').split('.');
  if (parts.length !== 3) throw bad('꼴');
  let h, p;
  try { h = b64j(parts[0]); p = b64j(parts[1]); } catch (e) { throw bad('해독'); }
  if (h.alg !== 'RS256' || !h.kid) throw bad('서명 방식');
  const sec = Math.floor(now / 1000);
  if (p.aud !== PROJECT) throw bad('aud');
  if (p.iss !== `https://securetoken.google.com/${PROJECT}`) throw bad('iss');
  if (!(Number(p.exp) > sec)) throw bad('만료');
  if (!(Number(p.iat) <= sec + 300)) throw bad('iat');
  if (!isUid(p.sub)) throw bad('sub');
  const certs = await getCerts(now);
  const pem = certs && certs[h.kid];
  if (!pem) throw bad('kid');
  let key;
  try { key = new crypto.X509Certificate(pem).publicKey; } catch (e) { key = crypto.createPublicKey(pem); }   // 구글은 X.509 인증서 PEM — 시험은 공개 키 PEM
  const ok = crypto.verify('RSA-SHA256', Buffer.from(parts[0] + '.' + parts[1]), key, Buffer.from(parts[2], 'base64url'));
  if (!ok) throw bad('서명');
  return { uid: p.sub, claims: p };
}
/** 5.57 — 확인을 마친 토큰 몸통이 주인 구글 계정인가('' = 주인 · 아니면 까닭) — email_verified · email == OWNER_GOOGLE_EMAIL · 구글 계정으로 이어진 로그인 */
function ownerGoogleWhy(p) {
  if (!p || p.email_verified !== true) return 'email_verified';
  if (String(p.email || '').trim().toLowerCase() !== OWNER_GOOGLE_EMAIL) return 'email';
  const ids = p.firebase && p.firebase.identities && p.firebase.identities['google.com'];
  if (!Array.isArray(ids) || !ids.length) return 'google';
  return '';
}

/** 출입증 판정 한 벌 — 그 앱 칸이 있고, 앱 만료·전체 만료가 지나지 않았으면 허락 */
function passOk(rec, app, now) {
  if (!rec || typeof rec !== 'object' || !rec.apps || !rec.apps[app]) return { ok: false, why: 'not_approved' };
  if (rec.owner === true) return { ok: true, exp: 0, owner: true };   // 소유자 묶음은 만료 없음이 이긴다(콘앱 승인 칸이 있어도 · 02e-10)
  const ae = rec.appExp && Number(rec.appExp[app]);
  if (ae && ae <= now) return { ok: false, why: 'expired' };
  if (Number(rec.exp) > 0 && Number(rec.exp) <= now) return { ok: false, why: 'expired' };
  return { ok: true, exp: ae || 0, owner: rec.owner === true };
}

/** 그 기기 번호가 30일 접속 기록에 어떤 이름으로 나왔나(순수 함수) — 검수앱 사용량·막힌 이름 시도·소유자 skip 줄의 이름 */
function logNamesByDev(logTree, now, days = LOG_DAYS) {
  const from = kstDay(now - days * 86400e3);
  const out = {};
  for (const [day, rows] of Object.entries(logTree || {})) {
    if (!/^\d{6}$/.test(day) || day < from || !rows || typeof rows !== 'object') continue;
    for (const r of Object.values(rows)) {
      if (!r || typeof r !== 'object' || !isDev(r.d)) continue;
      const n = String(r.n || '').trim();
      if (!n || !['usage', 'denied', 'skip'].includes(r.t)) continue;
      (out[r.d] || (out[r.d] = new Set())).add(n);
    }
  }
  return Object.fromEntries(Object.entries(out).map(([d, s]) => [d, [...s]]));
}

/** 그 앱을 연 때(출입증 칸에 없으면 0) */
const openAtOf = (rec, app) => num(rec && obj(rec.apps) && rec.apps[app]);
/** 그 앱이 닫히는 때(없으면 0) — 앱 만료와 전체 만료 가운데 이른 것 · 소유자 묶음은 만료 없음(passOk 와 같은 뜻) */
function closeAtOf(rec, app) {
  if (!openAtOf(rec, app) || rec.owner === true) return 0;
  const ex = [num(obj(rec.appExp) && rec.appExp[app]), num(rec.exp)].filter(Boolean);
  return ex.length ? Math.min(...ex) : 0;
}

/** 콘앱을 기간 제한 없이 연 때(아니면 0) — 닫히는 때가 있으면 남은 life 칸은 보지 않는다 */
const lifeOf = (rec, app) => (app === 'cone' && openAtOf(rec, app) && rec.owner !== true && !closeAtOf(rec, app) ? num(obj(rec.life) && rec.life.cone) : 0);

/** 접속 기록 줄이 «그 앱에 실제로 들어온» 것이면 앱 이름, 아니면 '' — 막힘(admitNo)·이름 막힘(denied)·그 밖은 들어온 것이 아니다. coneVoy 의 k 는 항차라 앱 이름이 아니다 */
function enteredApp(r) {
  if (r.t === 'cone' || r.t === 'coneVoy') return 'cone';
  return r.t === 'usage' && REQ_APPS.includes(r.k) ? r.k : '';
}
/** 기기 번호·앱마다 들어온 때 모음(순수 함수) — { '기기|앱': [시각…] } */
function entersByDev(logTree, t) {
  const out = {};
  for (const [day, rows] of Object.entries(obj(logTree) || {})) {
    if (!/^\d{6}$/.test(day)) continue;
    for (const r of Object.values(obj(rows) || {})) {
      if (!obj(r) || !isDev(r.d) || !num(r.at) || num(r.at) > t + REQ_AT_SKEW_MS) continue;
      const app = enteredApp(r);
      if (app) (out[`${r.d}|${app}`] || (out[`${r.d}|${app}`] = [])).push(num(r.at));
    }
  }
  return out;
}

/** 목록과 approve 답이 같이 쓰는 한 줄의 바탕 — 접속 기록이 있어야 아는 칸(logNames·same·listed·prevApproved·seenAt)은 여기 없다. 요청 칸이 없으면 출입증의 이름·기기 번호로 */
function baseRow(app, uid, q, rec, t) {
  const v = q || { name: rec && rec.n, dev: rec && rec.d };
  const row = { app, uid, name: cleanName(v.name), memo: String(v.memo || '').slice(0, 200), dev: isDev(v.dev) ? v.dev : '', at: num(v.at), ver: String(v.ver || '').slice(0, 30), st: String(v.st || ''),
    passed: passOk(rec, app, t).ok, owner: !!(rec && rec.owner === true), openAt: openAtOf(rec, app), exp: closeAtOf(rec, app), doneAt: num(v.doneAt) };
  if (app !== 'cone') return row;
  const w = obj(v.who), e = obj(v.ext), g = obj(v.msg), life = lifeOf(rec, app);
  return { ...row, mode: modeOf(w), life, noExp: row.passed && !row.owner && !row.exp && !life, want: num(v.want),
    who: w && { mode: String(w.mode || ''), nm: cleanName(w.nm), ph: String(w.ph || ''), tm: String(w.tm || ''), at: num(w.at), st: String(w.st || '') },
    ext: e && { st: String(e.st || ''), at: num(e.at), why: String(e.why || ''), until: num(e.until), exp: num(e.exp), doneAt: num(e.doneAt) },
    msg: g && { at: num(g.at), text: String(g.text || '').slice(0, MSG_MAX), readAt: num(g.readAt), pushAt: num(g.pushAt) }, alarm: isTok(obj(v.push) && v.push.tok) };
}
/** 접속 기록 이름 대조 — same: 요청서 이름이 그 기기의 기록 이름에 있다 · listed: 거기에 명단 이름이기도 하다 */
function nameMarks(row, names) {
  const logNames = row.dev ? (names[row.dev] || []) : [];
  const same = !!row.name && logNames.includes(row.name);
  return { logNames, same, listed: same && SEED_NAMES.includes(row.name) };
}

/**
 * 창구 손 만들기 — dep: { access, fetch, now?, getCerts? }(readToken 은 5.57 부터 쓰지 않는다 — 넘겨도 무시)
 * rest(method, path, opt) — 서비스 계정 토큰으로 RTDB REST. PUT·PATCH·POST 는 몸통이 꼭 있어야 한다(없으면 보내지 않는다 — Firebase 는 400).
 */
function makeAdmit(dep) {
  const DB = dep.db || 'https://greenmarinetally-default-rtdb.asia-southeast1.firebasedatabase.app';
  const now = dep.now || (() => Date.now());
  const getCerts = dep.getCerts || makeCertCache(dep.fetch);
  const hits = new Map();   // uid → [시각…] 최근 1분 · 넣은 순서 = 오래된 순(다시 쓰면 맨 뒤로)
  const rateKeys = dep.rateKeys || RATE_KEYS;
  const budgetMs = dep.budgetMs || BUDGET_MS;
  let noLogDay = '', noLogN = 0;
  const noLogUid = new Map();   // 오늘 uid → 줄 수(날이 바뀌면 비움)

  async function rest(method, path, opt = {}) {
    if (['PUT', 'PATCH', 'POST'].includes(method) && opt.body === undefined) throw Object.assign(new Error(`${method} 몸통 없음 — 보내지 않음(${path})`), { code: 500 });
    const q = new URLSearchParams(opt.query || {});
    q.set('access_token', await dep.access());
    const call = CALL.getStore(), left = call ? call.until - Date.now() : Infinity;
    if (left <= 0) throw fail(503, TIME_WHY);
    const headers = { ...(opt.headers || {}) };
    if (opt.body !== undefined) headers['Content-Type'] = 'application/json';
    let r;
    try {
      r = await dep.fetch(`${DB}/${path}.json?${q}`, { method, headers, body: opt.body === undefined ? undefined : JSON.stringify(opt.body), signal: AbortSignal.timeout(Math.min(opt.timeoutMs || (call ? STEP_MS : 8000), left)) });
    } catch (e) { throw Object.assign(new Error(`DB ${method} 응답 없음(${path}) — ${e && e.message}`), { code: 503 }); }
    const text = await r.text();
    let json = null;
    try { json = text ? JSON.parse(text) : null; } catch (e) { json = null; }
    if (!r.ok) throw Object.assign(new Error(`DB ${method} 실패 ${r.status}(${path}) ${hideTel(text).slice(0, 120)}`), { code: 503, status: r.status });   // status 412 = 조건부 쓰기의 판이 어긋남(그 답에는 지금 칸의 내용이 실려 온다)
    return { status: r.status, json, etag: (r.headers && r.headers.get && r.headers.get('etag')) || '' };
  }
  const get = async (path, query) => (await rest('GET', path, { query })).json;
  const getTag = (path) => rest('GET', path, { headers: { 'X-Firebase-ETag': 'true' } });
  const ifTag = (etag) => (etag ? { 'if-match': etag } : {});
  //  조건부 쓰기 — 읽은 판(ETag) 그대로일 때만 칸을 통째로 바꾼다(PATCH 는 if-match 를 쓸 수 없다). ETag 를 못 받았으면 지금까지처럼 고칠 칸만 PATCH 한다(승인이 막히지 않게)
  const change = (path, cell, patch) => (cell.etag ? rest('PUT', path, { body: applied(cell.json, patch), headers: ifTag(cell.etag) }) : rest('PATCH', path, { body: patch }));
  //  칸 이름만(몸통을 받기 전에 줄 수부터 안다) — shallow 는 다른 질의와 함께 쓸 수 없다
  const keysOf = async (path) => Object.keys(obj(await get(path, { shallow: 'true' })) || {});
  /** 여러 칸을 스무 칸씩 읽는다 */
  async function getMany(paths) {
    const out = [];
    for (let k = 0; k < paths.length; k += 20) out.push(...await Promise.all(paths.slice(k, k + 20).map((p) => get(p))));
    return out;
  }
  const newest = (ent) => ent.sort((x, y) => num(y[1].at) - num(x[1].at)).slice(0, REQ_LIST_MAX);
  /** 두 앱의 요청 칸 — { cut, tree:{ 앱: { uid: 칸 } } }(요청으로 볼 수 있는 칸만). READ_ALL_MAX 줄을 넘으면 앱마다 최근 REQ_LIST_MAX 건만(색인 at) */
  async function readReqs(t) {
    const keys = await Promise.all(REQ_APPS.map((app) => keysOf(`${REQ_NODE}/${app}`)));
    const cut = keys.reduce((s, a) => s + a.length, 0) > READ_ALL_MAX;
    const query = cut ? { orderBy: '"at"', endAt: String(t + REQ_AT_SKEW_MS), limitToLast: String(REQ_LIST_MAX) } : undefined;
    const got = await Promise.all(REQ_APPS.map((app) => get(`${REQ_NODE}/${app}`, query)));
    const tree = {};
    REQ_APPS.forEach((app, k) => {
      const ent = Object.entries(obj(got[k]) || {}).filter(([uid, q]) => isUid(uid) && validReq(q, t));
      tree[app] = Object.fromEntries(cut ? newest(ent) : ent);
    });
    return { cut, tree };
  }

  function rate(uid, t) {
    const a = (hits.get(uid) || []).filter((x) => t - x < 60e3);
    if (a.length >= RATE_PER_MIN) { hits.set(uid, a); return false; }
    a.push(t); hits.delete(uid); hits.set(uid, a);
    while (hits.size > rateKeys) hits.delete(hits.keys().next().value);
    return true;
  }
  //  5.57 — 주인 확인은 gid(검수사 구글 계정 ID 토큰) 하나로. 비밀번호 이름 표(tokens)는 보지 않는다. 돌려줌 { ok, why }
  async function verifyOwner(gid) {
    if (!gid) return { ok: false, why: NEED_GOOGLE_WHY };
    let v;
    try { v = await verifyIdToken(gid, getCerts, now()); } catch (e) { return { ok: false, why: e && e.code === 503 ? String(e.message) : NEED_GOOGLE_WHY, code: e && e.code === 503 ? 503 : 403 }; }
    const w = ownerGoogleWhy(v.claims);
    return w ? { ok: false, why: w === 'email' || w === 'google' ? NOT_OWNER_GOOGLE_WHY : NEED_GOOGLE_WHY } : { ok: true, uid: v.uid };
  }
  async function ownerOf(b) {
    const r = await verifyOwner(String(b.gid || ''));
    if (!r.ok) throw Object.assign(new Error(r.why), { code: r.code === 503 ? 503 : 403 });   // B4 — 공개키를 못 받은 것은 503
    return OWNER;
  }
  async function logNo(uid, app, v, why) {
    const day = kstDay(now());
    if (day !== noLogDay) { noLogDay = day; noLogN = 0; noLogUid.clear(); }
    const un = (noLogUid.get(uid) || 0) + 1;
    if (un > NO_LOG_PER_UID) return false;
    if (noLogN + 1 > NO_LOG_TOTAL) return false;
    noLogUid.set(uid, un); noLogN++;
    try {
      await rest('PATCH', `access_log/${day}/an_${uid.slice(0, 40)}_${app}`, { body: { t: 'admitNo', u: uid, app, at: now(), v: String(v || '').slice(0, 30), why: String(why || '').slice(0, 40), c: { '.sv': { increment: 1 } } } });
      return true;
    } catch (e) { console.error('[admit] 막힘 기록 실패', e && e.message); return false; }
  }
  //  출입증 칸 고치기 — 전체 exp 는 고친 뒤의 앱들로 expOf 가 정한다(잠금 규칙이 now 와 견준다). 남은 앱이 없으면 칸째 지운다. 돌려줌 = 고친 뒤의 출입증(지웠으면 null)
  async function changePass(uid, pass, patch0) {
    const path = `${ALLOW_NODE}/${uid}`, next = applied(pass.json, patch0);
    if (!Object.keys(obj(next.apps) || {}).length) { await rest('DELETE', path, { headers: ifTag(pass.etag) }); return null; }
    const patch = { ...patch0, exp: expOf(next) };
    await change(path, pass, patch);
    return applied(next, { exp: patch.exp });
  }
  const okBody = (t, exp, raw) => ({ st: 'ok', doneAt: t, doneBy: OWNER, exp: exp || null, ...settled(raw, t, exp) });
  const reopenBody = (t, raw) => ({ st: 'revoked', doneAt: t, doneBy: OWNER, exp: null, ...cutOff(raw, 'cut', t) });   // 규칙이 다시 쓰기를 허락하는 값(02d-8)
  /** 처리 기록 한 줄 — 모르는 값(빈 값)은 적지 않는다. 그 시각의 줄이 이미 있으면 다음 1/1000초 칸에. 실패하거나 LOG_WAIT_MS 를 넘으면 false(처리는 이미 끝났다) */
  async function writeDone(uid, line) {
    const body = Object.fromEntries(Object.entries({ t: 'done', ...line }).filter(([, v]) => v));
    const put = async () => {
      for (let k = 0; k < 50; k++) {
        try { await rest('PUT', `${LOG_NODE}/${uid}/d${line.at + k}`, { body, headers: ifTag('null_etag'), timeoutMs: LOG_WAIT_MS }); return true; } catch (e) { if (e.status !== 412) throw e; }
      }
      throw new Error('빈 줄을 찾지 못함');
    };
    let timer;
    try {
      return await Promise.race([put(), new Promise((_, no) => { timer = setTimeout(() => no(new Error('시간 초과')), LOG_WAIT_MS); })]);
    } catch (e) { console.error('[admit] 처리 기록 실패', e && e.message); return false; } finally { clearTimeout(timer); }
  }

  async function handle(req, res) {
    const b = req.body || {};
    const op = String(b.op || 'admit');
    try {
      if (op === 'admit') return res.json(await admit(b));
      if (op === 'reqList') return res.json(await reqList(b));
      if (op === 'waitN') return res.json(await waitN(b));
      if (op === 'approve') return res.json(await approve(b));
      if (op === 'ask') return res.json(await ask(b));
      if (op === 'msg') return res.json(await msg(b));
      if (op === 'past') return res.json(await past(b));
      return res.status(400).json({ ok: false, why: '모르는 요청' });
    } catch (e) {
      const code = (e && e.code) || 500;
      console.error('[admit]', op, e && e.message);
      return res.status(code).json({ ok: false, why: String((e && e.message) || e).slice(0, 200) });
    }
  }

  async function admit(b) {
    const t = now();
    const { uid, claims } = await verifyIdToken(b.idToken, getCerts, t);
    const app = String(b.app || '');
    if (!APPS.includes(app)) throw Object.assign(new Error('앱 종류가 올바르지 않음'), { code: 400 });
    if (!rate(uid, t)) throw Object.assign(new Error('너무 잦은 요청 — 잠시 뒤 다시'), { code: 429 });
    if (!ownerGoogleWhy(claims)) {   // 5.57 — 이 토큰이 검수사 구글 계정이면 이 uid 를 소유자로 묶는다(모든 앱 · 만료 없음). 비밀번호 이름 표로는 묶지 않는다
      const body = { owner: true, n: OWNER, at: t, 'apps/tally': t, 'apps/cone': t, 'apps/somi': t, appExp: null, exp: null };
      await rest('PATCH', `${ALLOW_NODE}/${uid}`, { body });
      const back = await get(`${ALLOW_NODE}/${uid}`);
      if (!back || back.owner !== true || !back.apps || !back.apps[app]) throw Object.assign(new Error('출입증 되읽기 불일치'), { code: 500 });
      return { ok: true, admitted: true, uid, how: 'owner', exp: 0 };
    }
    const rec = await get(`${ALLOW_NODE}/${uid}`);
    const d = passOk(rec, app, t);
    if (d.ok) {
      //  5.58 — 승인된 기기가 실제로 들어온 때를 남긴다(관리앱 «출입» 목록 «✅ 승인 뒤 들어옴 HH:MM» · 검수사 2026-12-16 15:54 «열어줘도 사용이 바로 되는지 안되는지 모름»).
      //    5분에 한 번만 쓴다 · 실패해도 출입은 막지 않는다(로그만).
      if (!d.owner) {
        const last = Number((rec && rec.seen && rec.seen[app]) || 0);
        if (t - last > SEEN_EVERY_MS) { try { await rest('PATCH', `${ALLOW_NODE}/${uid}/seen`, { body: { [app]: t } }); } catch (e) { console.warn('[admit] seen 쓰기 실패', e && e.message); } }
      }
      return { ok: true, admitted: true, uid, how: d.owner ? 'owner' : 'approved', exp: d.exp, ...(lifeOf(rec, app) ? { life: true } : {}) };
    }
    await logNo(uid, app, b.v, d.why);
    return { ok: true, admitted: false, uid, code: d.why, why: d.why === 'expired' ? '사용 승인 시간이 지났습니다. 신청서를 다시 보내 주십시오.' : '아직 승인되지 않은 기기입니다. 사용 요청서를 보내 주십시오.' };
  }

  async function reqList(b) {
    await ownerOf(b);   // 5.57 — 주인 구글 토큰이 아니면 403(까닭 글)
    const t = now();
    const [{ cut, tree }, allow0, log] = await Promise.all([readReqs(t), get(ALLOW_NODE),   // 출입증 칸은 창구만 쓴다(승인 수만큼 · 작다)
      get('access_log', { orderBy: '"$key"', startAt: JSON.stringify(kstDay(t - LOG_DAYS * 86400e3)) })]);
    const allow = Object.fromEntries(Object.entries(obj(allow0) || {}).filter(([uid, rec]) => isUid(uid) && obj(rec)));
    //  산 출입증의 칸은 오래돼도 있어야 한다 — 최근 것만 읽었으면 빠진 칸을 하나씩 더 읽는다
    const alive = REQ_APPS.flatMap((app) => Object.keys(allow).filter((uid) => passOk(allow[uid], app, t).ok).map((uid) => ({ app, uid })));
    if (cut) {
      const miss = alive.filter(({ app, uid }) => !tree[app][uid]);
      const got = await getMany(miss.map(({ app, uid }) => `${REQ_NODE}/${app}/${uid}`));
      miss.forEach(({ app, uid }, k) => { if (validReq(got[k], t)) tree[app][uid] = got[k]; });
    }
    let rows = REQ_APPS.flatMap((app) => Object.entries(tree[app]).map(([uid, q]) => baseRow(app, uid, q, allow[uid], t)));
    //  산 출입증인데 요청 칸이 없으면 출입증으로 줄을 만든다(소유자 묶음은 owners 에 있다)
    for (const { app, uid } of alive) if (!tree[app][uid] && allow[uid].owner !== true) rows.push(baseRow(app, uid, null, allow[uid], t));

    const names = logNamesByDev(log, t), enters = entersByDev(log, t);
    const byDev = new Map();   // '기기|앱' → 줄들(같은 폰의 앞뒤 출입 번호)
    for (const r of rows) if (r.dev) byDev.set(`${r.dev}|${r.app}`, [...(byDev.get(`${r.dev}|${r.app}`) || []), r]);
    for (const r of rows) {
      const twins = (byDev.get(`${r.dev}|${r.app}`) || []).filter((o) => o.uid !== r.uid);
      Object.assign(r, nameMarks(r, names), { seenAt: seenAtOf(r, allow[r.uid], enters, twins) });
      //  5.58 — 같은 기기 번호로 전에 승인받은 다른 uid 의 이름(번호가 바뀐 같은 폰 · 이형출 2026-12-16 15:03)
      if (r.dev) r.prevApproved = [...new Set(twins.filter((o) => (o.st === 'ok' || o.st === 'revoked') && o.at < r.at).map((o) => o.name || '(이름 없음)'))];
    }
    //  끝난 줄만 앱마다 최근 것으로 줄인다 — 산 출입증과 기다리는 줄은 늘 남는다
    const ended = (r) => !r.passed && r.st !== 'wait' && !pending(r).length;
    const keep = new Set(REQ_APPS.flatMap((app) => rows.filter((r) => r.app === app && ended(r)).sort((x, y) => y.at - x.at).slice(0, REQ_LIST_MAX)));
    rows = rows.filter((r) => !ended(r) || keep.has(r));
    rows.sort((x, y) => Number(y.listed) - Number(x.listed) || Number(y.same) - Number(x.same) || y.at - x.at);
    //  소유자로 묶인 uid(검수사 구글 계정) — 승인 화면에서 보고 거둘 수 있게(02d-6)
    const owners = Object.entries(allow).filter(([, v]) => v.owner === true).map(([u, v]) => ({ uid: u, at: Number(v.at) || 0 })).sort((x, y) => y.at - x.at).slice(0, 50);
    return { ok: true, rows, owners, ...(cut ? { cut: true } : {}) };
  }
  /** 이번에 연 뒤 실제로 들어온 마지막 때(0 = 아직) — 출입증의 seen 과 30일 접속 기록 가운데 늦은 것. 같은 폰의 뒤 번호를 연 때부터는 뒤 번호의 기록이다(거둔 뒤 번호는 연 때가 안 남아 요청한 때로 본다) */
  function seenAtOf(r, rec, enters, twins) {
    if (!r.openAt) return 0;
    const next = Math.min(...twins.map((o) => o.openAt || (o.st === 'revoked' ? o.at : 0)).filter((x) => x > r.openAt));   // 없으면 Infinity
    const seen = num(rec && obj(rec.seen) && rec.seen[r.app]);
    return (enters[`${r.dev}|${r.app}`] || []).filter((x) => x < next).concat(seen).reduce((m, x) => (x >= r.openAt && x > m ? x : m), 0);
  }

  async function waitN(b) {
    await ownerOf(b);
    const { cut, tree } = await readReqs(now());
    const ats = REQ_APPS.flatMap((app) => Object.values(tree[app])).filter((q) => q.st === 'wait').map((q) => num(q.at));
    for (const q of Object.values(tree.cone)) ats.push(...pending(q).map((x) => num(x.at)));
    return { ok: true, n: ats.length, oldest: ats.reduce((m, x) => (m && m < x ? m : x), 0), ...(cut ? { cut: true } : {}) };
  }

  // ── 처리(approve) — «바라는 모습이 될 때까지 읽고, 모자란 한 걸음을 쓰고, 다시 읽는다» ──
  const lines = new Map();   // uid → 앞 처리가 끝나는 약속
  /** 같은 uid 의 처리는 이 창구 안에서 한 줄로 — 앞 처리는 제 시간(BUDGET_MS) 안에 반드시 끝나므로 뒤가 영영 기다리지 않는다. 배포 때 잠깐 창구가 둘이어도 ETag 가 지킨다 */
  async function inLine(uid, over, fn) {
    const before = lines.get(uid) || Promise.resolve();
    let free; const mine = new Promise((r) => { free = r; }), tail = before.then(() => mine);
    lines.set(uid, tail);
    tail.then(() => { if (lines.get(uid) === tail) lines.delete(uid); });
    try { await Promise.race([before, over]); return await fn(); } finally { free(); }
  }

  /** 부름 하나의 시간 — fn(over, until) 이 BUDGET_MS 를 넘으면 503 */
  async function inTime(fn) {
    const until = Date.now() + budgetMs; let timer;
    const over = new Promise((_, no) => { timer = setTimeout(() => no(Object.assign(fail(503, TIME_WHY), { over: true })), budgetMs); });
    over.catch(() => {});
    try { return await fn(over, until); } finally { clearTimeout(timer); }
  }

  async function approve(b) {
    const app = String(b.app || ''), uid = String(b.uid || ''), act = String(b.act || 'ok'), renew = b.renew === true;
    const out = await inTime(async (over, until) => {
      await Promise.race([ownerOf(b), over]);   // 5.57 — 주인 구글 토큰이 아니면 403(까닭 글)
      if (!isUid(uid) || (renew && act !== 'ok') || !(act === 'unowner' || (REQ_APPS.includes(app) && ['ok', 'no', 'revoke'].includes(act)) || (app === 'cone' && ['life', 'set', 'extno', 'whono'].includes(act)))) throw fail(400, '요청 자리가 올바르지 않습니다.');
      if ((act === 'extno' && !num(b.extAt)) || (act === 'whono' && !num(b.whoAt))) throw fail(400, '어느 요청인지 올바르지 않습니다.');
      //  w — 이 부름이 한 일. pass·req·fix 는 출입증·요청 칸·막힌 칸 풀기를 «보냄(sent)·됨(done)» · open 은 마지막에 안 출입증 모습(null 모름) · known 은 되읽기를 끝내 못 해도 줄 수 있는 답
      const w = { app, uid, act, renew, t: now(), at: b.at, st: b.st, why: act === 'revoke' && b.why === 'promise' ? 'promise' : '', pass: '', req: '', fix: '', open: false, known: null, broke: 0,
        until: app === 'cone' && !renew && (act === 'set' || (act === 'ok' && b.until != null)) ? { v: b.until } : null, extAt: b.extAt == null ? null : Number(b.extAt), whoAt: b.whoAt == null ? null : Number(b.whoAt) };
      return inLine(uid, over, () => untilDone(w, act === 'unowner' ? stepUnowner : stepOne, over, until));
    });
    const logged = !out.line || await writeDone(uid, out.line);
    return { ...out.answer, ...(logged ? {} : { logLeft: true }) };
  }

  /** 폰의 부탁(콘앱만) — 바꾸는 것은 증표의 uid 의 요청 칸 하나뿐이고 출입증은 만지지 않는다 */
  async function ask(b) {
    if (String(b.kind || '') === 'note') return note(b);
    return inTime(async (over, until) => {
      const t = now(), { uid } = await Promise.race([verifyIdToken(b.idToken, getCerts, t), over]), kind = String(b.kind || '');
      if (b.app !== 'cone') throw fail(400, '콘앱만 보낼 수 있습니다.');
      if (!['req', 'who', 'ext'].includes(kind)) throw fail(400, '모르는 요청');
      if (kind !== 'ext' && b.promise !== true) throw fail(400, '약속에 표시해 주십시오.');
      const text = (v) => (typeof v === 'string' ? v : '').replace(/\s+/g, ' ').trim(), w = { uid, app: 'cone', act: 'ask', kind, t, req: '', tag: '', known: null, broke: 0, b };
      if (kind === 'ext') {
        const why = text(b.why);
        if (!why || why.length > 200) throw fail(400, '사유를 1~200자로 적어 주십시오.');
        w.why = hideTel(why);
      } else if (kind === 'who' || b.who != null) w.given = cleanWho(b.who, t);
      if (kind === 'req') {
        const dev = text(b.dev), ver = hideTel(text(b.ver)).slice(0, 30), tok = text(b.tok);
        w.base = { app: 'cone', at: t, st: 'wait', memo: hideTel(text(b.memo)).slice(0, 200), ...(isDev(dev) ? { dev } : {}), ...(ver ? { ver } : {}), ...(/^[A-Za-z0-9:_-]{20,4096}$/.test(tok) ? { tok } : {}) };
      }
      if (!rate(`ask ${uid}`, t)) throw fail(429, '너무 잦은 요청 — 잠시 뒤 다시');   // admit 과 따로 센다
      return inLine(uid, over, () => untilDone(w, stepAsk, over, until));
    });
  }
  async function stepAsk(w) {
    const { uid, kind, t, b } = w, { cell, rec, raw, st, live } = await look(w, 'cone');
    const seenAt = num(kind === 'req' ? raw && raw.at : raw && obj(raw[kind]) && raw[kind].at), same = cell.etag === w.tag;   // same — 우리가 쓰기 전 모습 그대로
    if (w.req && (seenAt === t || (w.req === 'done' && !same && seenAt > t))) return w.done;   // 되읽어 적힌 것을 봤다(적은 뒤 폰이 다시 보낸 것이 덮었다)
    if (w.req === 'done' || (w.req && !same && seenAt > t)) throw same ? fail(500, '요청 칸 되읽기 불일치') : fail(409, STALE_WHY);
    if (rec && rec.owner === true) throw fail(409, '소유자로 묶인 기기라 보낼 것이 없습니다.');
    let body;
    if (kind === 'req') {
      if (live.ok) throw fail(409, '이미 열려 있습니다. 앱을 닫았다 다시 열어 주십시오.');
      const who = w.given || (b.keep === true && raw && modeOf(raw.who) !== 'general' ? { ...raw.who, prev: null, noAt: null } : null);
      if (b.want != null) checkUntil(b.want, t, modeOf(who), 'ask', t);
      body = { ...w.base, ...(b.want != null ? { want: b.want } : {}), ...(who ? { who, name: who.nm } : {}), ...(raw && obj(raw.msg) ? { msg: raw.msg } : {}), ...(raw && obj(raw.push) ? { push: raw.push } : {}) };   // 새 요청이 관리자 메시지와 알림 번호를 지우지 않게
    } else {
      const close = closeAtOf(rec, 'cone');
      if (!live.ok) throw fail(409, '시간이 지나 닫혔습니다. 신청서를 다시 보내 주십시오.');
      if (!st) throw fail(409, '요청 기록이 없어 보낼 수 없습니다.');
      if (st !== 'ok') throw fail(409, '지금은 보낼 수 없습니다. 앱을 닫았다 다시 열어 주십시오.');   // 막는 중이거나 승인이 끊긴 칸 — 여기에 적은 번호는 지워지지 않는다
      if (kind === 'ext' ? !close : lifeOf(rec, 'cone')) throw fail(409, '기간 제한 없이 열려 있어 보낼 것이 없습니다.');
      if (kind === 'ext') checkUntil(b.until, close, modeOf(raw.who), 'ask', t);
      const had = obj(raw.who) || {}, prev = had.st === 'ok' && had.ph ? { ...had, st: null, noAt: null } : had.st === 'wait' ? had.prev : null;   // 받아 준 이름·연락처 — 새 신청이 거부되면 되돌린다
      body = { ...raw, ...(kind === 'who' ? { who: { ...w.given, prev }, name: w.given.nm } : { ext: { st: 'wait', at: t, why: w.why, until: b.until } }) };
    }
    w.tag = cell.etag;
    w.done = { ok: true, kind, at: t, ...(kind === 'req' && b.memo != null ? { memo: w.base.memo } : {}), ...(kind === 'ext' ? { why: w.why } : {}) };
    await put(w, 'req', () => rest('PUT', `${REQ_NODE}/cone/${uid}`, { body, headers: ifTag(cell.etag) }));
    w.known = w.done;
    return null;
  }

  const NO_CELL = '요청 기록이 없는 폰이라 보낼 수 없습니다. 그 폰에서 사용 요청을 한 번 보내야 합니다.';
  /** 관리자 메시지 보내기 — 주인만. was = 화면이 본 앞 글의 때(없으면 0) */
  async function msg(b) {
    return inTime(async (over, until) => {
      await Promise.race([ownerOf(b), over]);
      const uid = String(b.uid || '');
      if (b.app !== 'cone' || !isUid(uid) || !Number.isSafeInteger(b.was) || b.was < 0) throw fail(400, '요청 자리가 올바르지 않습니다.');
      const w = { app: 'cone', uid, act: 'msg', t: now(), text: cleanMsg(b.text), was: b.was, req: '', tag: '', known: null, broke: 0 };
      return inLine(uid, over, () => untilDone(w, stepMsg, over, until));
    });
  }
  async function stepMsg(w) {
    const { cell, rec, raw, q } = await look(w, 'cone'), at = num(raw && obj(raw.msg) && raw.msg.at);
    if (w.req && at === w.t) return result(w, rec, raw).answer;
    if (w.req === 'done') throw cell.etag === w.tag ? fail(500, '요청 칸 되읽기 불일치') : fail(409, STALE_WHY);
    if (rec && rec.owner === true) throw fail(409, '소유자로 묶인 기기에는 보내지 않습니다.');
    if (!q) throw fail(409, NO_CELL);
    if (at !== w.was) throw fail(409, STALE_WHY);
    w.tag = cell.etag;
    const next = await putReq(w, 'req', 'cone', cell, { msg: { at: w.t, text: w.text } });
    w.known = result(w, rec, next).answer;
    return null;
  }
  /** 폰이 자기 칸에 남기는 것 둘 — 글을 읽음(read = 읽은 글의 때) · 알림 번호(tok, 빈 글이면 지움). 열림·닫힘·막힘을 가리지 않는다. uid 는 증표에서만 */
  async function note(b) {
    return inTime(async (over, until) => {
      const t = now(), { uid } = await Promise.race([verifyIdToken(b.idToken, getCerts, t), over]);
      if (b.app !== 'cone') throw fail(400, '콘앱만 보낼 수 있습니다.');
      const read = b.read === undefined ? 0 : b.read, tok = b.tok;
      if ((!read && tok === undefined) || (read && !(Number.isSafeInteger(read) && read > 0)) || (tok !== undefined && tok !== '' && !isTok(tok))) throw fail(400, '남길 것이 올바르지 않습니다.');
      if (!rate(`note ${uid}`, t)) throw fail(429, '너무 잦은 요청 — 잠시 뒤 다시');
      const w = { app: 'cone', uid, act: 'ask', kind: 'note', t, read, tok, req: '', known: null, broke: 0 };
      return inLine(uid, over, () => untilDone(w, stepNote, over, until));
    });
  }
  async function stepNote(w) {
    const { cell, rec, raw, q } = await look(w, 'cone'), { t, read, tok } = w, body = {};
    if (rec && rec.owner === true) throw fail(409, '소유자로 묶인 기기라 보낼 것이 없습니다.');
    if (!q) throw fail(409, '요청 기록이 없어 보낼 수 없습니다.');
    const g = obj(raw.msg), p = obj(raw.push);
    if (read && !w.req && (!g || num(g.at) !== read)) throw fail(409, STALE_WHY);   // 그새 새 글이 왔다 — 안 읽은 글을 읽음으로 적지 않는다
    if (read && g && num(g.at) === read && !num(g.readAt)) body.msg = { ...g, readAt: t };
    if (tok === '' ? p : tok && !(p && p.tok === tok)) body.push = tok === '' ? null : { tok, at: t };
    const done = { ok: true, kind: 'note', at: t };
    if (!Object.keys(body).length) return done;
    if (w.req === 'done') throw fail(409, STALE_WHY);
    await putReq(w, 'req', 'cone', cell, body);
    w.known = done;
    return null;
  }

  /** 걸음을 되풀이한다 — 걸음이 답을 주면 끝, null 이면 다시 읽는다. 그새 바뀌었거나(412) 읽기·쓰기가 고장 나도 다시 읽어 이어 간다 */
  async function untilDone(w, step, over, until) {
    let last = fail(409, STALE_WHY);
    for (let k = 0; k < LOOKS && w.broke < BROKE_ALL; k++) {
      try {
        const out = await Promise.race([CALL.run({ until }, () => step(w)), over]);
        if (out) return out;
      } catch (e) {
        if (e.status === 412) continue;
        if (e.code && e.code !== 503) throw e;   // 판정(400·404·409·500)
        if (e !== w.stop) last = e;
        if (e.over || e === w.stop) break;
        w.broke++;
        await new Promise((r) => { setTimeout(r, 50 * w.broke); });
      }
    }
    if (w.known) return w.known;   // 쓰기는 모두 됐고 되읽기만 못 했다
    const gate = w.act === 'ok' ? '[승인]을' : '[거두기]를', half = w.act === 'msg' ? (w.req && '보냈는지 확인하지 못했습니다. 목록을 다시 읽어 주십시오') : w.act === 'ask' ? (w.req && '적혔는지 확인하지 못했습니다. 다시 보내 주십시오')
      : ['life', 'set', 'extno', 'whono'].includes(w.act) ? ((w.pass || w.req) && '다 적었는지 확인하지 못했습니다. 목록을 다시 읽고 눌러 주십시오') : w.renew ? (w.pass && '새 시간을 다 적었는지 확인하지 못했습니다. 같은 단추를 다시 눌러 주십시오')
      : w.act === 'no' ? (w.req && '거부가 적혔는지 확인하지 못했습니다. 목록을 다시 읽어 주십시오')
        : w.act === 'ok' ? (w.open ? `출입증은 열렸지만 요청 칸을 적지 못했습니다. ${gate} 다시 눌러 주십시오` : w.open === null && `출입증이 열렸는지 확인하지 못했습니다. ${gate} 다시 눌러 주십시오`)
          : (w.open === null ? `거두었는지 확인하지 못했습니다. ${gate} 다시 눌러 주십시오` : w.open && `출입증이 아직 열려 있습니다. ${gate} 다시 눌러 주십시오`);
    throw fail(last.code || 503, half ? `${half} — ${last.message}` : last.message);
  }
  /** 쓰기 한 번 — 답을 잃어도 «보냈다»는 남는다(다시 읽은 모습이 바라던 것이면 이 부름이 한 일이다). must: 폰을 막는 칸 풀기는 고장이 잦아도 해 본다 */
  async function put(w, key, send, must) {
    if (w.broke >= BROKE_WRITE && !must) throw (w.stop = fail(503, '저장소에 쓰지 못했습니다.'));
    const was = w[key]; w[key] = 'sent'; if (key === 'pass') w.open = null;
    try { const r = await send(); w[key] = 'done'; return r; } catch (e) { if (e.status === 412) w[key] = was; throw e; }
  }
  const putReq = (w, key, app, cell, body, must) => put(w, key, () => change(`${REQ_NODE}/${app}/${w.uid}`, cell, body), must).then(() => applied(cell.json, body));
  const putPass = (w, pass, patch) => put(w, 'pass', () => changePass(w.uid, pass, patch));

  /** 답과 기록 한 줄 — row 는 바뀐 줄 하나(접속 기록을 안 읽어 모르는 칸은 뺀다. 들어온 때도 열려 있던 줄이면 접속 기록을 봐야 알아서 뺀다). line 이 없으면 바뀐 것이 없다 */
  function result(w, rec, raw, line) {
    const row = baseRow(w.app, w.uid, validReq(raw, w.t) || w.who, rec, w.t);
    if (!row.openAt || row.openAt === w.t) row.seenAt = 0;
    if (line && w.more) line = { ...line, ...w.more, ...(['ok', 'life', 'set'].includes(w.act) ? { exp: row.exp, life: row.life && 1 } : {}) };
    return { answer: { ok: true, act: w.act, ...(w.act === 'ok' ? { exp: row.exp } : {}), row }, line: line && { app: w.app, act: w.renew ? 'renew' : w.act, at: w.t, ...line } };
  }
  /** 두 칸 읽기 — 요청 칸을 먼저, 출입증을 나중에. 승인은 출입증을 먼저 열고 요청 칸을 적으므로, 이 차례면 «승인됨인데 출입증이 없다»가 읽는 사이의 어긋남일 수 없다 */
  async function look(w, app) {
    const cell = await getTag(`${REQ_NODE}/${app}/${w.uid}`), pass = await getTag(`${ALLOW_NODE}/${w.uid}`);
    const rec = obj(pass.json), raw = obj(cell.json), q = validReq(raw, w.t), live = passOk(rec, app, w.t);
    w.known = null; w.open = live.ok;
    if (rec && (rec.n || rec.d)) w.who = { name: rec.n, dev: rec.d };
    return { cell, pass, rec, raw, q, live, at: q ? num(q.at) : 0, st: q ? String(q.st || '') : '', openAt: openAtOf(rec, app) };
  }

  async function stepOne(w) {
    const { app, act, t } = w, x = await look(w, app), { cell, pass, rec, raw, q, live, at, st, openAt } = x;
    if (app === 'cone' && !w.more) {   // 콘앱 처리 기록에 더 적을 것 — 앞의 닫히는 때(출입증만 먼저 바뀌고 끊겼어도 요청 칸에는 앞의 것이 남아 있다) · 폰이 원한 때 · 사유(가린 글)
      const e = act !== 'whono' && raw && obj(raw.ext) && raw.ext.st === 'wait' ? raw.ext : null;
      w.more = { was: st === 'ok' ? num(raw.exp) : closeAtOf(rec, app), ask: num(e ? e.until : st === 'wait' && act !== 'revoke' && q.want), reason: e ? e.why : '' };
    }
    if (act === 'revoke' && rec && rec.owner === true) throw fail(409, '소유자로 묶인 기기입니다 — 아래 «소유자로 묶인 기기»의 [거두기](소유자 묶음 거두기)로 거두십시오.');   // 02f-3
    //  앱이 본 것과 견준다(이 부름이 이미 바꾼 뒤에는 견주지 않는다). 같은 요청이 이미 열려 있으면 승인은 잘된 것이고, 앞 거두기가 요청 칸만 풀고 끊긴 것이면 이어서 거둔다
    if (!w.req && !(w.pass && (act === 'revoke' || live.ok))) {
      const same = live.ok && ((act === 'ok' && !w.renew && (st === 'ok' || !raw)) || (act === 'revoke' && st === 'revoked') || (act === 'life' && st === 'ok' && !!lifeOf(rec, app)));
      if ((w.at != null && Number(w.at) !== at) || (w.st != null && String(w.st) !== st && !same)) throw fail(409, STALE_WHY);
    }
    if (act === 'revoke') return stepRevoke(w, x);
    if (act === 'extno' || act === 'whono') return stepRefuse(w, x);
    if (['ok', 'life', 'set'].includes(act) && w.req && !live.ok) {   // 승인됨으로 적는 사이 다른 쪽이 거두었다 — 폰을 막지 않게 다시 연다. 보낸 쓰기가 아직 안 닿았으면 칸을 조금 바꿔(hold) 늦게 닿아도 412 로 떨어지게 한다
      const locked = reqLocked(raw, t);
      if (raw && (locked || w.req === 'sent')) await putReq(w, 'fix', app, cell, locked ? reopenBody(t, raw) : { hold: t }, true);
      throw fail(409, STALE_WHY);
    }
    if (w.renew || act === 'set' || (w.until && live.ok && !live.owner) || (act === 'life' && (live.ok || w.extAt !== null || w.whoAt !== null))) return stepTime(w, x);
    if (act === 'no') {
      if (live.ok) throw fail(409, '이미 열려 있는 기기라 거부할 수 없습니다. 닫으시려면 [거두기]를 누르십시오.');
      if (w.req && st === 'no') return result(w, rec, raw, { reqAt: at });
      if (w.req && at !== w.askedAt) {   // 거부를 적은 뒤 폰이 새로 요청했다 — 새 요청은 건드리지 않는다
        if (w.req === 'done') return result(w, rec, raw, { reqAt: w.askedAt });
        throw fail(409, STALE_WHY);
      }
    } else {
      if (w.check) {   // 방금 연 것의 되읽기
        const c = w.check; w.check = null;
        if (live.ok ? openAt !== t || closeAtOf(rec, app) !== closeAtOf(c.rec, app) : st === 'wait' && at === c.at) throw fail(500, '출입증 되읽기 불일치');
      }
      if (live.ok && (st === 'ok' || !raw)) return result(w, rec, raw, w.req && { reqAt: at, openAt });   // 이미 열린 것에 다시 온 승인도 여기 — 닫히는 때를 새로 주지 않는다
    }
    if (!q) throw fail(404, '요청서가 없습니다(이미 지워졌습니다).');
    if (st !== 'wait' && !(w.pass && live.ok && st !== 'revoked')) throw fail(409, `${{ ok: '이미 승인했던', no: '이미 거부한', revoked: '이미 거둔' }[st] || '기다리는 것이 아닌'} 요청입니다. 폰에서 요청서를 다시 보내야 처리할 수 있습니다.`);
    if (act === 'no') { w.askedAt = at; const req2 = await putReq(w, 'req', app, cell, { st: 'no', doneAt: t, doneBy: OWNER, ...cutOff(raw, 'no', t) }); w.known = result(w, rec, req2, { reqAt: at }); return null; }
    if (!live.ok) {
      const info = {};   // 빈 이름·기기 번호로 옛 값을 덮지 않는다(02d-2)
      if (cleanName(q.name)) info.n = cleanName(q.name);
      if (isDev(q.dev)) info.d = q.dev;
      if (act === 'life') needTerm(q);
      if (w.until) checkUntil(w.until.v, t, modeOf(q.who), 'open', t);
      const time = app === 'cone' && !(rec && rec.owner === true) ? coneTime(act === 'life' ? 0 : w.until ? w.until.v : t + CONE_TTL_MS, t) : { [`appExp/${app}`]: null };   // 소유자로 묶인 uid 는 만료를 두지 않는다(02e-10)
      const next = await putPass(w, pass, { ...info, at: t, [`apps/${app}`]: t, ...time, [`seen/${app}`]: null });   // 앞 승인 때 들어온 때는 지운다(남아 있으면 admit 이 5분 동안 새로 적지 않는다)
      w.open = true; w.check = { rec: next, at };
      return null;
    }
    const req2 = await putReq(w, 'req', app, cell, okBody(t, closeAtOf(rec, app), raw));   // 이미 열려 있으면(앞 승인이 끊김) 출입증은 그대로 두고 요청 칸만
    w.known = result(w, rec, req2, { reqAt: at, openAt });
    return null;
  }

  /** 콘앱 출입증의 닫히는 때(0 = 기간 제한 없음) — 닫히는 때와 life 칸은 함께 있지 않다 */
  const coneTime = (exp, t) => ({ 'appExp/cone': exp || null, 'life/cone': exp ? null : t });
  const needTerm = (raw) => { if (modeOf(raw && raw.who) !== 'term') throw fail(409, '이름·연락처·터미널을 낸 터미널 근무자 폰만 기간 제한 없이 열 수 있습니다.'); };

  /** 열려 있는 콘앱의 때만 바꾼다 — 새 18시간(renew) · 기간 제한 없이(life) · 닫히는 때 바꾸기(set) · 끊긴 승인을 고른 때로 마저 열기(ok + until). 연 때와 들어온 때는 그대로 */
  async function stepTime(w, { cell, pass, rec, raw, live, at, st, openAt }) {
    const { app, act, t } = w, seen = act === 'ok' ? [] : [['ext', w.extAt], ['who', w.whoAt]].filter(([, v]) => v !== null);   // 관리앱이 보고 누른 연장·신청
    //  답을 기다리는 사이 시간이 지나 닫힌 폰은 다시 연다(막힌 폰·새 요청을 낸 폰은 요청 칸의 st 가 ok 가 아니다)
    const late = seen.length > 0 && live.why === 'expired' && st === 'ok';
    if (app !== 'cone' || !(live.ok || late) || live.owner || st === 'revoked' || (act === 'set' && st === 'wait' && at > openAt)) throw fail(409, `지금 열려 있는 콘앱 출입증이 아니어서 ${w.renew ? '새 시간을 줄' : '시간을 바꿀'} 수 없습니다.`);
    const life = lifeOf(rec, app), close = closeAtOf(rec, app);
    if (w.renew && life) throw fail(409, '기간 제한 없이 열려 있는 폰입니다. 시간을 줄이려면 닫히는 때를 골라 주십시오.');
    const there = live.ok && (w.renew ? close >= t + CONE_TTL_MS : act === 'life' ? life : close === w.until.v);
    //  기간을 골라 누른 승인 — 앞 승인이 끊긴 것이면 고른 때로 마저 열고, 이미 다른 때로 열렸으면 고른 때를 말없이 버리지 않는다
    if (act === 'ok' && !w.renew && st !== 'wait' && !(st === 'ok' && there)) throw fail(409, STALE_WHY);
    if (!w.pass) {
      if (seen.some(([k, v]) => { const x = obj(raw && raw[k]); return !x || num(x.at) !== v || !(x.st === 'wait' || (x.st === 'ok' && there)); })) throw fail(409, STALE_WHY);
      if (act === 'life') needTerm(raw);
      if (w.until) checkUntil(w.until.v, t, modeOf(raw && raw.who), 'open', t);
    }
    if (!there) {
      if (w.pass === 'done') throw fail(500, '출입증 되읽기 불일치');
      await putPass(w, pass, coneTime(w.renew ? t + CONE_TTL_MS : act === 'life' ? 0 : w.until.v, t));
      return null;
    }
    //  renew·ok 가 때를 바꾸지 않았으면 기다리는 신청·연장도 그대로 기다린다
    if (raw && (raw.st !== 'ok' || num(raw.exp) !== close || ((w.pass || act !== 'ok') && Object.keys(settled(raw, t, close)).length))) {
      if (w.req === 'done') throw fail(500, '요청 칸 되읽기 불일치');
      const req2 = await putReq(w, 'req', app, cell, okBody(t, close, raw));
      w.known = result(w, rec, req2, { reqAt: at, openAt });
      return null;
    }
    return result(w, rec, raw, (raw ? w.req : w.pass) && { reqAt: at, openAt });   // 요청 칸을 적은 부름만 기록한다(창구 둘이 겹쳐도 하나)
  }

  /** 연장 거부·신청 거부 — 요청 칸만 고친다(출입증은 그대로). 받아 준 이름·연락처 위에 낸 신청이면 그것으로 되돌리고 거부한 때(noAt)를 적는다 */
  async function stepRefuse(w, { cell, rec, raw, live, at, st, openAt }) {
    const { app, act, t } = w, key = act === 'extno' ? 'ext' : 'who', x = obj(raw && raw[key]) || {}, line = { reqAt: at, openAt };
    const asked = x.st === 'wait' && num(x.at) === (key === 'ext' ? w.extAt : w.whoAt);   // 보고 누른 것이 아직 기다린다
    if (w.req && !asked && (w.req === 'done' || (x.st === 'no' ? x.doneAt : x.noAt) === t)) return result(w, rec, raw, line);
    if (w.req === 'done') throw fail(500, '요청 칸 되읽기 불일치');
    if (!asked || (st === 'wait' && !live.ok)) throw fail(409, STALE_WHY);
    const req2 = await putReq(w, 'req', app, cell, key === 'ext' ? { ext: { ...x, st: 'no', doneAt: t } } : x.prev ? { who: { ...x.prev, st: 'ok', noAt: t }, name: x.prev.nm } : cutWho(x, 'no', t));
    w.known = result(w, rec, req2, line);
    return null;
  }

  //  거두기 — 바라는 모습은 «출입증이 닫혔고 요청 칸이 폰을 막지 않음». 요청 칸을 먼저 풀고 출입증을 거둔다(끊겨도 passed 가 참이라 [거두기]가 남는다). 남은 앱으로 전체 exp 를 다시 정한다(02d-2)
  async function stepRevoke(w, { cell, pass, rec, raw, q, live, at, st, openAt }) {
    const { app, t } = w, locked = !live.ok && reqLocked(raw, t);
    if (!live.ok && !locked && !w.pass && !w.req && !w.fix) throw fail(409, '지금 열려 있는 출입증이 아닙니다. 이미 거두었거나 시간이 지나 닫혔습니다.');
    const fresh = live.ok && st === 'wait' && at > openAt;   // 거두기가 끊긴 사이 폰이 새로 낸 요청 — 기다리는 채로 두고, 그때 요청서로 적지 않는다
    if (!w.line) w.line = { reqAt: fresh ? 0 : at, openAt, why: w.why, memo: w.why && !fresh && q ? (app === 'cone' ? hideTel : String)(q.memo || '').slice(0, 200) : '' };
    if (locked) { await putReq(w, 'fix', app, cell, reopenBody(t, raw), true); return null; }   // 출입증 없이 요청 칸만 폰을 막는다(앞 판에서 끊긴 칸 · 그새 다른 쪽이 승인으로 적음)
    if (!live.ok) return result(w, rec, raw, (w.pass || !w.saw) && w.line);   // 열린 것을 봤는데 다른 쪽이 거두었으면 기록도 그쪽
    w.saw = true;
    const req2 = raw && raw.st !== 'revoked' ? await putReq(w, 'req', app, cell, fresh ? { hold: t } : reopenBody(t, raw)) : raw;   // hold — 새 요청은 그대로 두되 칸의 판을 바꿔, 앞서 보낸 승인 쓰기가 늦게 닿아도 412 로 떨어지게
    const left = await putPass(w, pass, { [`apps/${app}`]: null, [`appExp/${app}`]: null, [`seen/${app}`]: null, ...(app === 'cone' ? { 'life/cone': null } : {}) });
    w.open = false; w.known = result(w, left, req2, w.line);
    return null;
  }

  //  소유자 묶음 거두기 — 그 uid 의 출입증째(02d-6) · 두 앱 요청 칸은 다시 낼 수 있게. 요청 칸을 먼저 연다(끊겨도 소유자 묶음이 남아 있어 같은 단추를 다시 누를 수 있다)
  async function stepUnowner(w) {
    const cells = {};
    for (const a of REQ_APPS) cells[a] = await getTag(`${REQ_NODE}/${a}/${w.uid}`);
    const pass = await getTag(`${ALLOW_NODE}/${w.uid}`), rec = obj(pass.json), owner = !!rec && rec.owner === true;
    w.known = null; w.open = owner;
    if (!owner && !w.pass) throw fail(404, '소유자로 묶인 기기가 아닙니다.');
    const now2 = {};
    for (const a of REQ_APPS) {
      const raw = now2[a] = obj(cells[a].json), stuck = !owner && reqLocked(raw, w.t) && !passOk(rec, a, w.t).ok;
      if (raw && ((owner && raw.st !== 'revoked') || stuck)) now2[a] = await putReq(w, stuck ? 'fix' : 'req', a, cells[a], reopenBody(w.t, raw), stuck);
    }
    const q = validReq(now2[w.app], w.t);
    if (owner) w.line = { app: REQ_APPS.includes(w.app) ? w.app : '', reqAt: q ? num(q.at) : 0, openAt: openAtOf(rec, w.app) };
    const out = result(w, null, q, w.line);
    if (!q) delete out.answer.row;
    if (!owner) return w.fix && Object.values(cells).some((c) => reqLocked(obj(c.json), w.t)) ? null : out;
    await put(w, 'pass', () => rest('DELETE', `${ALLOW_NODE}/${w.uid}`, { headers: ifTag(pass.etag) }));
    w.open = false; w.known = out;
    return null;
  }

  /** 지난 처리 기록 — 창구 줄(d…)만 한국 시각의 달로. 기록 칸은 폰도 자기 칸에 쓰므로 uid 가 READ_ALL_MAX 를 넘으면 출입증이 있는 uid 와 최근 요청 uid 만 읽는다 */
  async function past(b) {
    await ownerOf(b);
    const t = now();
    const [ids, reqs, allow0] = await Promise.all([keysOf(LOG_NODE), readReqs(t), get(ALLOW_NODE)]);
    const allow = obj(allow0) || {}, cut = ids.length > READ_ALL_MAX;
    let tree;
    if (!cut) tree = obj(await get(LOG_NODE)) || {};
    else {
      const near = new Set([...Object.keys(allow), ...REQ_APPS.flatMap((app) => newest(Object.entries(reqs.tree[app])).map(([uid]) => uid))]);
      const pick = ids.filter((uid) => near.has(uid)), got = await getMany(pick.map((uid) => `${LOG_NODE}/${uid}`));
      tree = Object.fromEntries(pick.map((uid, k) => [uid, got[k]]));
    }
    const rows = [];
    for (const [uid, lines] of Object.entries(tree)) {
      if (!isUid(uid) || !obj(lines)) continue;
      for (const [key, v] of Object.entries(lines)) {
        if (!/^d\d+$/.test(key) || !obj(v) || v.t !== 'done' || !num(v.at) || num(v.at) > t + REQ_AT_SKEW_MS) continue;
        const { t: _t, ...line } = v;
        const who = [reqs.tree[v.app], ...REQ_APPS.map((a) => reqs.tree[a])].map((x) => x && x[uid]), rec = obj(allow[uid]) || {};   // 그 앱의 요청서 → 출입증 → 다른 앱의 요청서
        const name = [who[0] && who[0].name, rec.n, ...who.slice(1).map((q) => q && q.name)].map(cleanName).find(Boolean);
        const dev = [who[0] && who[0].dev, rec.d, ...who.slice(1).map((q) => q && q.dev)].find((d) => d && isDev(d));
        rows.push({ ...line, uid, ...(name ? { name } : {}), ...(dev ? { dev } : {}) });
      }
    }
    rows.sort((x, y) => y.at - x.at);
    const months = new Map();
    for (const r of rows) {
      const ym = new Date(num(r.at) + 9 * 3600e3).toISOString().slice(0, 7);
      if (!months.has(ym)) months.set(ym, { ym, n: 0, rows: [] });
      const m = months.get(ym); m.n++; if (m.rows.length < REQ_LIST_MAX) m.rows.push(r);
    }
    return { ok: true, months: [...months.values()], ...(cut ? { cut: true } : {}) };
  }

  return { handle, admit, ask, msg, reqList, waitN, approve, past, rest, verifyOwner };
}

module.exports = { hideTel, SEEN_EVERY_MS, OWNER_GOOGLE_EMAIL, NEED_GOOGLE_WHY, NOT_OWNER_GOOGLE_WHY, ownerGoogleWhy, NO_LOG_PER_UID, NO_LOG_TOTAL, REQ_AT_PAST_MS, REQ_AT_SKEW_MS, expOf, RATE_KEYS, REQ_LIST_MAX, READ_ALL_MAX, LOG_WAIT_MS, BUDGET_MS, makeAdmit, verifyIdToken, passOk, logNamesByDev, kstDay, makeCertCache, PROJECT, ALLOW_NODE, REQ_NODE, SEED_NAMES, CONE_TTL_MS, RATE_PER_MIN };
