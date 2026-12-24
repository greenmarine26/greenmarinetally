// TallyOne 1.3: 활동 로그 — "누가 언제 무엇을 봤는지" 기록의 단일 진입점
//   배경(사용자 확정 2026-08-03) — 검수원들이 로그인만 하고 작업량이 없다.
//   뭘 보려고 들어왔는지 알아야 앱 개선 방향이 나오므로, 쓰기 행위만이 아니라
//   화면 열람(view)·끝4 조회(lookup)·자연어 검색(nls)·로그인/로그아웃을 남긴다.
//   저장 구조 — activity_log/{YYMMDD}/{pushKey} = { who, at, type, ...detail }
//   원칙 — fire-and-forget. 실패해도 화면을 절대 막지 않는다(열람 로그는 유실 허용,
//   오프라인 큐 없음 — 단순함 우선). 실패는 console.warn 1줄(같은 사유 60초 1회).

// ── 현재 검수원 — App(로그인·로그아웃 지점)이 주입한다. 미로그인이면 기록하지 않는다 ──
let _user = '';
export function activityUserName() { return _user; }   // 3.0: 미르 학습 기록에 «누가»를 싣는다
export function setActivityUser(name) {
  _user = String(name || '').trim();
  if (_user) flushWork();   // 5.66: 지난번에 못 보낸 «한 일» 을 다시 보낸다
}

// ── 일 단위 버킷 키(YYMMDD, 로컬 시각) — firebase.js 조회·정리와 공용하는 단일 소스 ──
export function activityDayKey(ts) {
  const d = new Date(ts);
  const p2 = (n) => String(n).padStart(2, '0');
  return `${p2(d.getFullYear() % 100)}${p2(d.getMonth() + 1)}${p2(d.getDate())}`;
}

// ── 30일 정리 대상 버킷 고르기(순수 함수 — 노드 시뮬 검증 대상) ──
//   keepDays=30이면 오늘 포함 30개 버킷을 남기고, 그보다 오래된 키만 돌려준다.
//   YYMMDD 여섯 자리 고정이라 문자열 비교가 곧 날짜 비교다(2100년까지 안전).
export function pickExpiredActivityBuckets(keys, keepDays = 30, now = Date.now()) {
  const cutoff = activityDayKey(now - (keepDays - 1) * 86400000);
  return (keys || []).filter(k => /^\d{6}$/.test(k) && k < cutoff);
}

// ── 실패 경고 폭주 방지 — 같은 사유는 60초에 1회만 warn(조용한 실패 금지·화면 방해 금지의 절충) ──
const _warnAt = {};
function _warnOnce(e) {
  const reason = String((e && e.message) || e || 'unknown');
  const now = Date.now();
  if (_warnAt[reason] && now - _warnAt[reason] < 60000) return;
  _warnAt[reason] = now;
  console.warn('[활동로그] 기록 실패(무해) —', reason);
}

// ── firebase 지연 로드 — firebase.js가 이 파일의 activityDayKey를 정적 import하므로
//   이쪽은 동적 import로 순환 참조를 피한다. 로드 실패도 _warnOnce로 드러난다.
let _fbPushActivity = null;
async function _push(dayKey, payload) {
  if (!_fbPushActivity) {
    const m = await import('./firebase.js');
    _fbPushActivity = m.fbPushActivity;
  }
  return _fbPushActivity(dayKey, payload);
}

// ── 활동 1건 기록 — fire-and-forget. 렌더·이벤트 경로를 절대 막지 않는다 ──
//   돌려줌 = 서버가 받았으면 true, 못 받았으면 false 인 약속(기다리지 않아도 된다 — 폰 알림 까닭만 본다)
export function logActivity(type, detail = {}) {
  if (!_user || !type) return Promise.resolve(false);
  try {
    const at = Date.now();
    const payload = { who: _user, at, type };
    for (const [k, v] of Object.entries(detail || {})) {
      if (v === undefined || v === null || v === '') continue;   // Firebase는 undefined 거부 — 빈 값은 버킷만 키운다
      payload[k] = v;
    }
    return _push(activityDayKey(at), payload).then(() => true, (e) => { _warnOnce(e); return false; });
  } catch (e) {
    _warnOnce(e);
    return Promise.resolve(false);
  }
}

// ── view 전용 — 같은 대상(route+voyageKey+mode+tab) 연속 중복은 30초 스로틀 ──
const VIEW_THROTTLE_MS = 30000;
let _lastViewSig = '';
let _lastViewAt = 0;
export function logView(detail = {}) {
  _ctx = detail.voyageKey ? { voyageKey: detail.voyageKey, mode: detail.mode || '' } : null;   // 5.66: 지금 연 배 — logWork 가 배를 못 받았을 때 쓴다
  const sig = [detail.route || '', detail.voyageKey || '', detail.mode || '', detail.tab || ''].join('|');
  const now = Date.now();
  if (sig === _lastViewSig && now - _lastViewAt < VIEW_THROTTLE_MS) return;
  _lastViewSig = sig;
  _lastViewAt = now;
  logActivity('view', detail);
}

// ── 조회(lookup)·자연어(nls) 확정 판정 — 검색창이 라이브 필터라 확정 버튼이 없다 ──
//   타이핑이 멈춘 시점(settleMs)을 조회 확정 1회로 본다. 같은 질의가 30초 안에
//   다시 확정되면 생략(지웠다 되친 중복 방지). 질의는 80자로 자른다(버킷 절약).
const QUERY_DEDUPE_MS = 30000;
const _qTimers = {};
const _qLast = {};
export function logQuerySettled(type, q, detail = {}, settleMs = 1200) {
  const key = `${type}|${detail.voyageKey || ''}`;
  const s = String(q || '').trim();
  clearTimeout(_qTimers[key]);
  if (s.length < 2) return;
  _qTimers[key] = setTimeout(() => {
    const prev = _qLast[key];
    const now = Date.now();
    if (prev && prev.q === s && now - prev.at < QUERY_DEDUPE_MS) return;
    _qLast[key] = { q: s, at: now };
    logActivity(type, { ...detail, q: s.slice(0, 80) });
  }, settleMs);
}

// ── 5.66 사람이 한 일(출력·입력) — 관리앱 «활동 › 한 일» 이 읽는다 ──
//   검수사 2026-12-23 «아까 관리앱에서 활동을 수정 했는데 출력 작업은 표기가 안되나요?» · «예를 xray만 들었더니 xray 기록만 보였습니다».
//   저장 — activity_log/{YYMMDD}/w{시각}{난수} = { type:'work', who, at(처음), last(마지막), voyageKey, mode, what, out?, n? }.
//   같은 사람·배·모드·한 일을 10분 안에 이어 하면 **같은 줄을 통째로 다시 쓴다**(대수 n 은 이 화면이 센 값) — 줄이 늘지 않고, 같은 것을 두 번 보내도 두 번 세지 않는다.
//   부르는 규칙 — 사람이 누른 일이 **저장된 뒤** 한 줄 부른다. 자동 마감·자동 기록·수집기·구독 자리에서는 부르지 않는다.
//   컨번호는 대수를 세는 데만 쓰고(메모리) 저장하지 않는다. 기다리지 않고 던지지 않는다 — 본 작업(완료 저장·출력 창)을 막지 않는다.
//   못 보낸 줄은 기기 보관함(localStorage)에 남아 다음 기록·다음 로그인·다시 연결될 때 같은 자리에 다시 간다.
export const WORK_GAP_MS = 10 * 60000;   // 이어서 한 것으로 보는 사이 — 10분까지(ownerBoard 의 줄 묶기와 한 값)
const OUTBOX_KEY = 'gm_work_outbox';
const OUTBOX_MAX = 100, OUTBOX_KEEP_MS = 7 * 86400000, RESEND_MS = 60000;
let _ctx = null;        // logView 가 적은 «지금 연 배» { voyageKey, mode }
const _runs = {};       // 묶음 열쇠 → { path, row, cns:Set, add }
let _box = null;        // 보관함(경로 → 줄)의 메모리 사본
let _memOnly = false;   // 기기 보관함에 못 적었다(가득 참·막힘) — 기기 것은 옛것이라 이 화면이 켜져 있는 동안은 메모리 사본을 읽는다
let _doneSeq = 0;
const _doneAt = new Map();   // 컨 → 이 화면에서 «완료» 를 남긴 차례(moveThenDone 이 본다)
const _sending = new Set();
let _flushAt = 0;

function _readBox() {
  if (_memOnly && _box) return _box;
  try { const o = JSON.parse(localStorage.getItem(OUTBOX_KEY) || '{}'); if (o && typeof o === 'object') return o; } catch (e) { /* 보관함을 못 읽는 기기 — 메모리로만 */ }
  return _box || {};
}
function _writeBox(o) {
  _box = o;
  try { localStorage.setItem(OUTBOX_KEY, JSON.stringify(o)); _memOnly = false; } catch (e) { _memOnly = true; _warnOnce(e); }
}
let _fbSetActivityRow = null;
async function _sendWork(path, row) {
  _sending.add(path);
  try {
    if (!_fbSetActivityRow) _fbSetActivityRow = (await import('./firebase.js')).fbSetActivityRow;
    const [day, id] = path.split('/');
    await _fbSetActivityRow(day, id, row);
    const o = _readBox();
    if (o[path] && o[path].last === row.last && o[path].n === row.n) { delete o[path]; _writeBox(o); }   // 그 사이 더 쌓였으면 남긴다 — 뒤 보내기가 지운다
  } catch (e) { _warnOnce(e); } finally { _sending.delete(path); }
}
/** 보관함에 남은 줄 다시 보내기 — 1분에 한 번까지 · 1분 안에 쓴 줄은 지금 보내는 중일 수 있어 건너뛴다 */
export function flushWork(now = Date.now()) {
  try {
    if (now - _flushAt < RESEND_MS) return;
    const o = _readBox(); const keys = Object.keys(o);
    if (!keys.length) return;
    _flushAt = now;
    let cut = false;
    for (const k of keys) {
      const r = o[k];
      if (!r || now - (Number(r.last) || 0) > OUTBOX_KEEP_MS) { delete o[k]; cut = true; continue; }
      if (!_sending.has(k) && now - r.last >= RESEND_MS) _sendWork(k, r);
    }
    if (cut) _writeBox(o);
  } catch (e) { _warnOnce(e); }
}
let _onlineOn = false;
function _listenOnline() {   // 처음 남길 때 한 번 건다
  if (_onlineOn || typeof window === 'undefined' || !window.addEventListener) return;
  _onlineOn = true;
  window.addEventListener('online', () => { _flushAt = 0; flushWork(); });
}

/**
 * 한 일 하나 — logWork('완료', { voyageKey, mode, cns }). 배를 안 주면 지금 연 배(없으면 배 없는 일). voyageKey:'' 는 «배 없는 일» 이다.
 *   cn·cns = 컨(대수를 센다 — 같은 컨은 한 번) · n = 컨번호 없이 대수만 · out = 출력·내려받기 · at = 한 시각(이력과 같은 시각을 쓸 때).
 */
export function logWork(what, d = {}) {
  if (!_user || !what) return;
  try {
    const at = Number(d.at) || Date.now();
    const useCtx = d.voyageKey === undefined && _ctx;
    const voyageKey = String((useCtx ? _ctx.voyageKey : d.voyageKey) || '');
    const mode = String((d.mode === undefined ? (useCtx ? _ctx.mode : '') : d.mode) || '');
    const k = JSON.stringify([_user, voyageKey, mode, what]);
    let r = _runs[k];
    if (!r || at - r.row.last > WORK_GAP_MS || r.row.at - at > WORK_GAP_MS) {
      const row = { type: 'work', who: _user, at, last: at, what };
      if (voyageKey) row.voyageKey = voyageKey;
      if (mode) row.mode = mode;
      if (d.out) row.out = true;
      r = _runs[k] = { path: `${activityDayKey(at)}/w${at.toString(36)}${Math.random().toString(36).slice(2, 8)}`, row, cns: new Set(), add: 0 };
    }
    for (const c of (d.cns || (d.cn ? [d.cn] : []))) if (c) r.cns.add(String(c));
    r.add += Number(d.n) || 0;
    if (what === '완료') for (const c of (d.cns || (d.cn ? [d.cn] : []))) if (c) _doneAt.set(`${voyageKey}|${c}`, ++_doneSeq);
    const n = r.cns.size + r.add;
    r.row = { ...r.row, at: Math.min(r.row.at, at), last: Math.max(r.row.last, at), ...(n ? { n } : {}) };
    const o = _readBox();
    o[r.path] = r.row;
    const ks = Object.keys(o);
    if (ks.length > OUTBOX_MAX) ks.sort((a, b) => (o[a].last || 0) - (o[b].last || 0)).slice(0, ks.length - OUTBOX_MAX).forEach((x) => delete o[x]);
    _writeBox(o);
    _sendWork(r.path, r.row);
    _listenOnline();
    flushWork();
  } catch (e) { _warnOnce(e); }
}
/**
 * 자리를 옮기고 이어 완료하는 한 번의 누름 — 한 번 누르면 한 줄이다. 자리 쓰기는 opts.quiet 로 조용히 하고 이것으로 완료를 감싼다.
 *   완료가 남았으면 «완료» 한 줄로 끝 · 완료가 안 됐으면(취소·실패·이미 완료) 실제로 옮긴 자리를 남긴다. moved.cns 는 옮길 때마다 채워 넘긴다.
 *   moved.hold — 여기서 남기지 않고 완료 안 된 컨만 moved.cns 에 두어 돌려준다(뒤에 자리를 되돌리는 화면이 끝난 결과로 남기게).
 */
export async function moveThenDone(moved, doneFn) {
  const s0 = _doneSeq;
  try { return await doneFn(); } finally {
    const left = (moved.cns || []).filter((c) => !((_doneAt.get(`${moved.voyageKey || ''}|${c}`) || 0) > s0));
    if (moved.hold) moved.cns = left;
    else if (left.length) logWork(moved.what || '자리 바꿈', { voyageKey: moved.voyageKey, mode: moved.mode, cns: left });
  }
}
/** 출력·내려받기 한 번 — 이름은 화면의 단추 이름 그대로(«검수 리스트» · «엑셀»은 how 로) */
export function logOutput(name, d = {}, how = '출력') { logWork(`${name} ${how}`, { ...d, out: true }); }

//  번호 이력 한 줄(from·to)이 무엇을 한 것인가 — '입력' · '지움' · '봉인자 바꿈' · ''(셀 것 없음). 저장하는 쪽(firebase)과 이력을 읽는 쪽(ownerBoard.inputBoard)이 같이 쓴다.
//    꼴은 firebase.js 가 남기는 그대로 — 실번호 from·to 글자 · 엠티실 { eseal, wrong, reseal } · XRAY { seal, eseal, sealer }.
//    바뀐 번호 칸에 새 값이 하나라도 있으면 입력, 바뀐 칸이 모두 비면 지움. XRAY 는 번호가 그대로면 봉인자만 바뀐 것이다(그것도 같으면 뺀다 — 봉인자 등록 해제를 다시 누른 것).
const NUM_KEYS = { XRAY: ['seal', 'eseal'], 엠티실: ['eseal', 'wrong', 'reseal'] };
const txtOf = (x) => String(x == null ? '' : x).trim();
export function actOfHist(kind, h) {
  const nums = (x) => (x && typeof x === 'object' ? (NUM_KEYS[kind] || []).map((k) => txtOf(x[k])) : [txtOf(x)]);
  const a = nums(h.from), b = nums(h.to);
  const chg = b.filter((x, i) => x !== (a[i] || ''));
  if (chg.length) return chg.some(Boolean) ? '입력' : '지움';
  if (kind !== 'XRAY') return b.some(Boolean) ? '입력' : '지움';
  return txtOf(h.from && h.from.sealer) !== txtOf(h.to && h.to.sealer) ? '봉인자 바꿈' : '';
}
/** 번호 입력(XRAY·실번호·엠티실) — 이력 한 줄과 같은 이름·같은 시각으로 남겨 관리앱이 한 줄로 합친다 */
export function logSeal(kind, voyageKey, mode, cn, h) {
  const act = h ? actOfHist(kind, h) : '';
  if (act) logWork(`${kind} ${act}`, { voyageKey, mode, cn, at: h.at });
}
