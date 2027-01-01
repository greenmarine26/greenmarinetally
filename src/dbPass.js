// DB 출입증 한 벌(검수앱·콘앱·폰 솜이) — Firebase 익명 로그인 토큰으로 대리 창구 /admit 에 출입증을 청하고, DB 로 가는 REST 요청에 그 토큰(auth=)을 붙인다(검수사 2026-12-15 08:26 «지금 사용자들과 제가 허락한 사용자만 접속할수 있게 막아주세요» · 08:28 «네»).
//   1단계(이 판) — 규칙은 열려 있다. 출입증이 거부·실패해도 앱을 막지 않는다. 실패는 접속 기록(access_log)에 남겨 2단계 대조에 쓴다(막힘은 창구가 적는다).
//   2단계(잠금) — DB_GATE_ENFORCE 를 true 로 바꾼 판에서 막힌 기기는 자물쇠 화면(검수앱 AccessLockScreen · 콘앱 막힌 화면)으로 간다.
//   이 파일은 firebase·React 를 끌어들이지 않는다(콘앱·폰 솜이 번들 db-pass.js 가 그대로 묶는다). 토큰을 얻는 손은 둘 — 검수앱은 SDK(dbPassSdk.js), 콘앱·솜이는 REST(restAnonSource).
//   판정은 창구 한 벌(server/claude-proxy/admit.js) — 여기서는 창구 답을 «허락·막힘·모름» 셋으로만 읽는다. 창구가 아직 옛 판이거나(404·403 모델 오류) 응답이 없으면 «모름»(막힘으로 바꾸지 않는다).
import { CLAUDE_PROXY_URL } from './proxyUrl.js';
import { FB_CONFIG } from './fbConfig.js';
import { tmoSignal } from './fetchTimeout.js';   // 응답 없으면 끊는다(4.56-01 한 벌)
import { isPushTok, CONE_SEND_LATER } from './useReq.js';   // 5.70-03 결과 알림 주소(FCM 토큰) 꼴 한 벌 — useReq 는 순수 함수뿐이라 번들에는 쓰는 것만 실린다

export const DB_GATE_ENFORCE = true;   // ★ 5.56-01 잠근 판(검수사 2026-12-15 19:21 «지금 바로 잠그세요») — 승인 안 된 uid 는 사용 요청서 화면. 앞 판 줄 ↓
// (앞 판 5.56) export const DB_GATE_ENFORCE = false;   // ⛔ 2단계 잠금 판에서만 true(규칙 잠금과 같은 날). 1단계는 false — 막힌 기기도 앱을 그대로 쓴다
export const DB_PASS_ADMIT_URL = `${CLAUDE_PROXY_URL}/admit`;
const DB_HOST_RE = /(^|\.)firebasedatabase\.app$/;
const REFRESH_EARLY_MS = 5 * 60e3;    // 만료 5분 전이면 새 토큰
const USE_MIN_MS = 2 * 60e3;          // 만료 2분 안쪽 토큰은 붙이지 않는다(서버에 닿을 때 만료 — 규칙이 열려 있어도 401)
const ADMIT_TIMEOUT_MS = 8000;
const OK_KEEP_MS = 6 * 3600e3;        // 허락을 받은 같은 uid·기기·앱은 6시간 안에 다시 묻지 않는다

let _tok = { v: '', exp: 0, uid: '' };
let _st = { state: 'idle', uid: '', why: '', at: 0, how: '' };   // idle · login · asking · ok · blocked · error
const _subs = new Set();
const _stat = { added: 0, retried401: 0 };

/** JWT 몸통(exp·user_id) 꺼내기 — 서명 확인은 창구가 한다 */
export function jwtBody(t) {
  try {
    const p = String(t || '').split('.')[1];
    const b = p.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b + '==='.slice((b.length + 3) % 4));
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
  } catch (e) { return null; }
}
let _src = null;   // 토큰을 새로 받는 손(검수앱 SDK · 콘앱 REST) — REST 감싸기가 낡은 토큰을 붙이기 전에 부른다(P2)
export function setDbTokenSource(fn) { _src = typeof fn === 'function' ? fn : null; }
export function setDbToken(tok) {
  const j = jwtBody(tok);
  if (!tok || !j || !j.exp) { _tok = { v: '', exp: 0, uid: '' }; return; }
  _tok = { v: String(tok), exp: Number(j.exp) * 1000, uid: String(j.user_id || j.sub || '') };
}
export function dbTokenNow(now = Date.now()) { return _tok.v && _tok.exp - now > USE_MIN_MS ? _tok.v : ''; }
export function dbPassUid() { return _tok.uid || _st.uid || ''; }
export function dbPassState() { return _st; }
export function dbPassStats() { return { ..._stat }; }
export function onDbPass(cb) { _subs.add(cb); return () => _subs.delete(cb); }
function _set(p) { _st = { ..._st, ...p, at: Date.now() }; for (const cb of [..._subs]) { try { cb(_st); } catch (e) { console.warn('[출입증] 구독 손 오류', e); } } }

/** DB 주소인가 */
export function isDbUrl(u) {
  try { const x = new URL(String(u)); return x.protocol === 'https:' && DB_HOST_RE.test(x.hostname); } catch (e) { return false; }
}
/** DB 주소에 auth= 를 붙인 주소 — 토큰이 없거나 이미 auth·access_token 이 있으면 그대로 */
export function withDbAuth(u, tok = dbTokenNow()) {
  if (!tok || !isDbUrl(u)) return String(u);
  const x = new URL(String(u));
  if (x.searchParams.has('auth') || x.searchParams.has('access_token')) return String(u);
  x.searchParams.set('auth', tok);
  return x.toString();
}

/**
 * window.fetch 감싸기 — DB 로 가는 요청에만 토큰을 붙인다. 1단계(잠금 전)에는 토큰을 붙인 요청이 401 이면 토큰 없이 한 번 더 보낸다(규칙이 열려 있으니 종전처럼 닿는다).
 *   두 번 감싸지 않는다(__dbPassAuth 표식). 실패는 삼키지 않는다 — 원래 요청의 결과·예외가 그대로 간다.
 */
export function installDbFetchAuth(win) {
  const w = win || (typeof window !== 'undefined' ? window : null);
  if (!w || typeof w.fetch !== 'function' || w.fetch.__dbPassAuth) return false;
  const of = w.fetch.bind(w);
  const wrapped = function (input, init) {
    let url = '';
    try { url = typeof input === 'string' ? input : (input && input.url) || String(input || ''); } catch (e) { url = ''; }
    if (!isDbUrl(url)) return of(input, init);
    //  P2 — 토큰이 낡았거나(폰이 잠들었다 깬 경우) 곧 낡으면 붙이기 전에 새로 받는다(5초 한도 · 못 받으면 있는 대로)
    if (_src && _tok.v && _tok.exp - Date.now() < REFRESH_EARLY_MS) {   // 토큰이 있었는데 낡은 때만(처음 로그인 중에는 기다리지 않는다 — 1단계 무해)
      return Promise.race([_src(false).catch((e) => { console.warn('[출입증] 토큰 새로 받기 실패 — 있는 대로 보냅니다', e && e.message); return ''; }), new Promise((r) => setTimeout(() => r(''), 5000))])
        .then(() => send(input, init, url));
    }
    return send(input, init, url);
  };
  const send = function (input, init, url) {
    const tok = dbTokenNow();
    if (!tok) return of(input, init);
    const u2 = withDbAuth(url, tok);
    if (u2 === url) return of(input, init);
    let in2 = u2;
    if (typeof input !== 'string' && input && typeof w.Request === 'function' && input instanceof w.Request) {
      try { in2 = new w.Request(u2, input); } catch (e) { return of(input, init); }   // 몸통이 이미 읽힌 Request 등 — 손대지 않고 그대로
    }
    _stat.added++;
    return of(in2, init).then((r) => {
      if (r && r.status === 401 && !DB_GATE_ENFORCE && typeof input === 'string') {   // 문자열 주소만 다시 보낸다(Request 몸통은 한 번만 읽힌다)
        _stat.retried401++;
        if (_stat.retried401 === 1 || _stat.retried401 % 50 === 0) console.warn('[출입증] 토큰을 붙인 요청이 401 — 토큰 없이 다시 보냅니다(1단계)', _stat.retried401);
        return of(input, init);
      }
      return r;
    });
  };
  wrapped.__dbPassAuth = true;
  w.fetch = wrapped;
  return true;
}

/**
 * 창구에 출입증을 청한다 — 돌려줌 { state:'ok'|'blocked'|'error', why, how, uid }.
 *   o: { app:'tally'|'cone'|'somi', dev(기록·요청서 참고용), tokens(소유자 이름 표), v, getToken(force), fetchImpl, url, timeoutMs }
 */
export async function askAdmit(o) {
  const f = o.fetchImpl || (typeof fetch === 'function' ? fetch : null);
  let idToken = '';
  try { idToken = await o.getToken(false); } catch (e) { return { state: 'error', why: 'login:' + String((e && (e.code || e.message)) || e).slice(0, 60) }; }
  if (!idToken) return { state: 'error', why: 'login:no-token' };
  if (!f) return { state: 'error', why: 'no-fetch' };
  const ac = typeof AbortController === 'function' ? new AbortController() : null;
  const tm = ac ? setTimeout(() => ac.abort(), o.timeoutMs || ADMIT_TIMEOUT_MS) : null;
  let r, j = null;
  try {
    r = await f(o.url || DB_PASS_ADMIT_URL, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ac ? ac.signal : undefined,
      body: JSON.stringify({ op: 'admit', idToken, app: o.app, tokens: o.tokens || [], v: o.v || '' }),   // 02c — 기기 번호·열쇠·신뢰 기기 값은 보내지 않는다(출입증은 승인된 uid 에만)
    });
    try { j = await r.json(); } catch (e) { j = null; }
  } catch (e) {
    return { state: 'error', why: (e && e.name === 'AbortError') ? 'timeout' : 'net:' + String((e && e.message) || e).slice(0, 60) };
  } finally { if (tm) clearTimeout(tm); }
  if (r && r.ok && j && j.ok === true && typeof j.admitted === 'boolean') {
    return j.admitted ? { state: 'ok', how: String(j.how || ''), uid: String(j.uid || ''), exp: Number(j.exp) > 0 ? Number(j.exp) : 0, ...(j.life === true ? { life: true } : {}) } : { state: 'blocked', why: String(j.why || '허락 목록에 없는 기기'), code: String(j.code || ''), uid: String(j.uid || '') };
  }
  return { state: 'error', why: `http:${r ? r.status : '?'}:${String((j && (j.why || (j.error && j.error.message))) || '').slice(0, 60)}` };
}

/**
 * 출입증 받기 한 번(앱을 열 때) — 같은 결과를 여러 곳이 기다릴 수 있게 약속 하나를 돌려준다. force 면 저장된 허락을 무시하고 다시 묻는다.
 *   o: askAdmit 의 것 + { storage, log(row) }. log 는 실패(«모름»)만 적는다 — 막힘은 창구가 접속 기록에 적는다.
 */
let _run = null;
export function startDbPass(o, force = false) {
  if (_run && !force) return _run;
  _run = (async () => {
    _set({ state: 'login', why: '' });
    let tok = '';
    try { tok = await o.getToken(false); } catch (e) { tok = ''; }
    const uid = (jwtBody(tok) || {}).user_id || '';
    const keyNow = `${uid}|${o.dev}|${o.app}`;
    if (!force && uid) {
      try {
        const s = JSON.parse((o.storage && o.storage.getItem('dbPassOk')) || 'null');
        //  콘앱 18시간 허락이 지났으면 기억을 쓰지 않는다
        if (s && s.k === keyNow && Date.now() - Number(s.at) < OK_KEEP_MS && !(Number(s.exp) > 0 && Date.now() >= Number(s.exp))) { _set({ state: 'ok', uid, how: s.how || '', why: 'kept', exp: Number(s.exp) || 0, life: !!s.life }); return _st; }
      } catch (e) { console.warn('[출입증] 저장된 허락을 못 읽음 — 창구에 다시 묻습니다', e); }
    }
    _set({ state: 'asking', uid });
    const res = await askAdmit(o);
    _set({ state: res.state, why: res.why || '', code: res.code || '', how: res.how || '', uid: res.uid || uid, exp: res.exp || 0, life: !!res.life });
    try {
      if (o.storage) {
        if (res.state === 'ok') o.storage.setItem('dbPassOk', JSON.stringify({ k: `${res.uid || uid}|${o.dev}|${o.app}`, at: Date.now(), how: res.how || '', exp: res.exp || 0, ...(res.life ? { life: true } : {}) }));
        else if (res.state === 'blocked') o.storage.removeItem('dbPassOk');
      }
    } catch (e) { console.warn('[출입증] 허락 결과를 저장하지 못함', e); }
    if (res.state === 'error') {
      console.warn('[출입증] 출입증을 받지 못했습니다(1단계 — 앱은 그대로 씁니다)', res.why);
      if (typeof o.log === 'function' && failOncePerDay(o.storage, o.dev, o.app)) { try { await o.log({ t: 'admitFail', d: o.dev, app: o.app, at: Date.now(), v: String(o.v || '').slice(0, 30), why: String(res.why || '').slice(0, 80) }); } catch (e) { console.warn('[출입증] 실패 기록도 못 남김', e); } }
    }
    return _st;
  })();
  return _run;
}

//  02b-5 — 실패(모름) 기록은 기기·앱마다 하루 한 번
function failOncePerDay(storage, dev, app) {
  const d = new Date(); const day = `${d.getFullYear()}${d.getMonth() + 1}${d.getDate()}|${dev}|${app}`;
  try { if (storage && storage.getItem('dbPassFailDay') === day) return false; if (storage) storage.setItem('dbPassFailDay', day); } catch (e) { /* 저장소를 못 쓰면 그 실행에서 한 번 — 아래 _failMem */ }
  if (_failMem.has(day)) return false;
  _failMem.add(day);
  return true;
}
const _failMem = new Set();

//  P1 — 잠긴 규칙에서 구독이 거절(permission_denied)되면 출입증을 다시 받고, 받으면 다시 건다. 다시 받는 손은 앱이 정한다(setDbReAdmit).
let _reAdmit = null, _reBusy = null;
export function setDbReAdmit(fn) { _reAdmit = typeof fn === 'function' ? fn : null; }
/** 02c-5 — 지금 다시 청한다(관리앱 비밀번호로 소유자 표를 받은 직후 등) */
export function dbPassReAdmitNow() { return _reAdmit ? Promise.resolve().then(() => _reAdmit()) : Promise.resolve(null); }
export function isDeniedErr(e) { return /permission[_ ]denied|PERMISSION_DENIED/i.test(String((e && (e.code || e.message)) || e || '')); }
/** 거절된 구독 하나 — cb 는 출입증이 «ok» 가 되면 한 번 불린다. 돌려줌 = 취소 */
export function afterDbPassOk(cb) {
  let done = false;
  const off = onDbPass((st) => { if (!done && st.state === 'ok') { done = true; off(); cb(); } });
  if (!_reBusy && _reAdmit) _reBusy = Promise.resolve().then(() => _reAdmit()).catch((e) => console.warn('[출입증] 다시 받기 실패', e && e.message)).finally(() => { setTimeout(() => { _reBusy = null; }, 20000); });   // 20초에 한 번만 다시 묻는다
  return () => { done = true; off(); };
}

/**
 * 콘앱·폰 솜이 — SDK 없이 REST 로 익명 로그인(Identity Toolkit signUp · securetoken 새 토큰). 새로 고침 열쇠는 저장소에 두어 같은 uid 를 이어 쓴다.
 *   돌려줌 getToken(force) — 토큰을 얻을 때마다 setDbToken 으로 REST 요청 손에도 알린다.
 */
export function restAnonSource({ apiKey = FB_CONFIG.apiKey, fetchImpl, storage, key = 'gmDbPassAnon' } = {}) {
  const f = fetchImpl || ((u, o) => fetch(u, { signal: tmoSignal(15000), ...o }));   // 로그인 요청 15초 제한(부른 쪽 신호가 있으면 그것)
  let busy = null;
  const read = () => { try { return JSON.parse((storage && storage.getItem(key)) || 'null') || {}; } catch (e) { return {}; } };
  const keep = (o) => { try { if (storage) storage.setItem(key, JSON.stringify(o)); } catch (e) { console.warn('[출입증] 로그인 열쇠를 저장하지 못함 — 다음에 새 uid', e); } };
  const post = async (url, body, form) => {
    const r = await f(url, { method: 'POST', headers: { 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json' }, body, signal: tmoSignal(15000) });
    let j = null; try { j = await r.json(); } catch (e) { j = null; }
    if (!r.ok) { const er = new Error(`로그인 ${r.status} ${(j && j.error && j.error.message) || ''}`); er.status = r.status; throw er; }
    return j || {};
  };
  async function fresh() {
    const s = read();
    if (s.refresh) {
      try {
        const j = await post(`https://securetoken.googleapis.com/v1/token?key=${apiKey}`, `grant_type=refresh_token&refresh_token=${encodeURIComponent(s.refresh)}`, true);
        keep({ refresh: j.refresh_token || s.refresh, uid: j.user_id || s.uid });
        return j.id_token;
      } catch (e) {
        if (!(e.status >= 400 && e.status < 500)) throw e;   // 신호 문제 — 새 계정을 만들지 않는다(같은 uid 를 지킨다)
        console.warn('[출입증] 로그인 열쇠가 죽었습니다 — 새로 받습니다', e.message);
      }
    }
    const j = await post(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`, JSON.stringify({ returnSecureToken: true }), false);
    keep({ refresh: j.refreshToken, uid: j.localId });
    return j.idToken;
  }
  return async function getToken(force) {
    if (!force && _tok.v && _tok.exp - Date.now() > REFRESH_EARLY_MS) return _tok.v;
    if (!busy) busy = fresh().then((t) => { setDbToken(t); return t; }).finally(() => { busy = null; });
    return busy;
  };
}

/** 토큰이 만료 전에 늘 새로 있게 — n분마다 getToken 을 부른다(실패는 경고 한 줄 · 다음에 다시) */
export function keepDbTokenFresh(getToken, everyMs = 10 * 60e3) {
  if (typeof setInterval !== 'function') return null;
  return setInterval(() => { getToken(false).catch((e) => console.warn('[출입증] 토큰 새로 받기 실패(다음에 다시)', e && e.message)); }, everyMs);
}

/** 연막검사 전용 — 상태를 처음으로 */
export function _resetDbPassForTest() { _src = null; _reAdmit = null; _reBusy = null; _failMem.clear(); _tok = { v: '', exp: 0, uid: '' }; _st = { state: 'idle', uid: '', why: '', at: 0, how: '' }; _run = null; _stat.added = 0; _stat.retried401 = 0; _subs.clear(); }

//  ── 5.56(02c-2) 출입증 사용 요청서 — 칸 열쇠는 이 기기의 익명 uid(db_req/{앱}/{uid}). 이름·하고 싶은 말·앱·기기 번호(참고용)를 적는다.
//     잠근 뒤 규칙이 «자기 uid 칸만» 쓰게 한다. 승인은 소유자가 관리앱 «출입»에서(창구 op approve). 글 꼴·크기는 규칙 .validate 와 같은 한도.
export const DB_REQ_NAME_RE = /^[가-힣a-zA-Z0-9]{1,20}$/;   // 02f-1: 창구 이름 키·규칙과 같은 글자(1~20자)
export function buildDbReq({ app, name, memo, dev, ver }, now = Date.now()) {
  if (app !== 'tally' && app !== 'cone') return { ok: false, reason: '앱 종류가 올바르지 않습니다.' };
  const n = String(name || '').trim();
  if (app === 'tally' && !DB_REQ_NAME_RE.test(n)) return { ok: false, reason: '이름을 한글·영문·숫자 1~20자로 적어 주십시오.' };
  if (n && !DB_REQ_NAME_RE.test(n)) return { ok: false, reason: '이름은 한글·영문·숫자 1~20자입니다.' };
  const rec = { app, at: Number(now) || Date.now(), st: 'wait', memo: String(memo || '').replace(/\s+/g, ' ').trim().slice(0, 200) };
  if (n) rec.name = n;
  if (/^[a-z0-9]{8,24}$/.test(String(dev || ''))) rec.dev = String(dev);
  if (ver) rec.ver = String(ver).slice(0, 30);
  return { ok: true, rec };
}
//  보관 기록은 uid 마다 고정 칸 다섯(l0~l4)을 돌려 덮어쓴다 — 규칙도 이 다섯 칸만 받는다(줄 수 상한 · 02d-4)
export const DB_REQ_LOG_SLOTS = 5;
/** 요청서 보내기 — PUT 뒤 되읽어 같은지 본다. 실패는 사유와 함께 돌려준다(조용히 넘기지 않는다) */
export async function sendDbReq(input, fetchImpl) {
  const f = fetchImpl || ((u, o) => fetch(u, { signal: tmoSignal(10000), ...o }));   // 10초 제한(부른 쪽 신호가 있으면 그것)
  const uid = dbPassUid();
  if (!/^[A-Za-z0-9]{1,128}$/.test(uid)) return { ok: false, reason: '로그인이 아직 안 되었습니다. 잠시 뒤 다시 보내 주십시오.' };
  const b = buildDbReq(input);
  if (!b.ok) return b;
  const url = `${FB_CONFIG.databaseURL}/db_req/${b.rec.app}/${uid}.json`;
  try {
    const r = await f(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...b.rec, at: { '.sv': 'timestamp' } }), signal: tmoSignal(10000) });   // at 은 서버 시각(규칙이 now-10분 < at ≤ now 로 본다 · 기기 시계가 틀려도 · 02e-5)
    if (!r.ok) return { ok: false, reason: `저장 실패 HTTP ${r.status}` };
    const back = await f(`${url}?_ck=${Date.now()}`, { cache: 'no-store', signal: tmoSignal(10000) });
    const v = back.ok ? await back.json() : null;
    if (!v || !(Math.abs(Number(v.at) - b.rec.at) < 600e3) || v.st !== 'wait' || String(v.memo || '') !== b.rec.memo) return { ok: false, reason: '저장 뒤 되읽은 값이 다릅니다. 다시 보내 주십시오.' };
    await putDbReqLog(f, uid, b.rec);
    return { ok: true, rec: v };
  } catch (e) { return { ok: false, reason: '보내지 못했습니다 — ' + String((e && e.message) || e) }; }
}
async function putDbReqLog(f, uid, rec) {
  try { await f(`${FB_CONFIG.databaseURL}/db_req_log/${uid}/l${Math.floor(rec.at / 1000) % DB_REQ_LOG_SLOTS}.json`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: 'req', app: rec.app, at: rec.at, name: rec.name || '', memo: rec.memo }), signal: tmoSignal(10000) }); }
  catch (e) { console.warn('[출입증 요청] 보관 기록을 남기지 못함(요청은 보냄)', e && e.message); }
}
//  콘앱 폰의 부탁(창구 op ask — 새 요청 req · 이름과 연락처 who · 시간 연장 ext · 메시지 읽음과 알림 번호 note). 답을 잃으면 내 칸을 다시 읽어 적혔는지 본다. 보낸 번호는 어디에도 남기지 않는다.
//    prev = 보내기 전에 읽어 둔 칸의 때 { at, whoAt, extAt, name }
export async function sendConeAsk(o, { getToken, fetchImpl, url, prev = {} } = {}) {
  const f = fetchImpl || ((u, i) => fetch(u, { signal: tmoSignal(20000), ...i }));   // 부른 쪽 신호가 있으면 그것
  const post = async (force) => {
    const idToken = await getToken(force);
    const r = await f(url || DB_PASS_ADMIT_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...o, op: 'ask', app: 'cone', idToken }), signal: tmoSignal(20000) });
    let j = null; try { j = await r.json(); } catch (e) { j = null; }
    return { s: r.status, j: j || {} };
  };
  let a;
  try { a = await post(false); if (a.s === 401) a = await post(true); }
  catch (e) { console.warn('[콘앱 부탁] 답을 받지 못함', e && e.message); a = { s: 0, j: {} }; }
  const { s, j } = a;
  let done = j.ok === true && j.kind === o.kind ? { at: Number(j.at), memo: String(j.memo || '') } : null;
  if (!done) {
    //  옛 창구(2.2)는 «모르는 요청» — 쓰던 화면은 그대로 두고 잠시 뒤 다시
    if (s === 401 || s === 404 || j.why === '모르는 요청' || (s >= 400 && s < 500 && !j.why)) return { ok: false, reason: CONE_SEND_LATER, status: s };
    if (s >= 400 && s < 500) return { ok: false, reason: String(j.why), status: s };
    const c = await readMyDbReq('cone', fetchImpl).catch((e) => { console.warn('[콘앱 부탁] 적혔는지 읽지 못함', e && e.message); return null; });
    //  note — read 는 그 글에 읽은 때가 있는가 · tok 은 칸의 번호가 같은가(빈 글이면 번호가 없는가)
    const noted = (v) => (!o.read || (v.msg && v.msg.at === o.read && v.msg.readAt)) && (o.tok === undefined || (o.tok ? v.push && v.push.tok === o.tok : !v.push));
    const x = c && (o.kind === 'note' ? noted(c) && { at: (o.read && c.msg.readAt) || (c.push && c.push.at) || c.at } : o.kind === 'req' ? c.st === 'wait' && c.at !== prev.at && c : o.kind === 'who' ? c.who && c.who.at !== prev.whoAt && c.who.nm === o.who.nm && c.who : c.ext && c.ext.at !== prev.extAt && c.ext.until === o.until && c.ext);
    if (!x) return { ok: false, reason: '답을 받지 못했습니다. 신호를 확인하고 다시 눌러 주세요.', status: s };   // 5xx·시간 초과의 창구 글에는 영어·저장 자리·관리앱 말이 섞여 있어 싣지 않는다
    done = { at: Number(x.at), memo: String(x.memo || '') };
  }
  if (o.kind !== 'req') return { ok: true, at: done.at };
  const rec = { app: 'cone', at: done.at, st: 'wait', memo: done.memo };
  await putDbReqLog(f, dbPassUid(), { ...rec, name: String((o.who && o.who.nm) || (o.keep && prev.name) || '').replace(/[^가-힣a-zA-Z0-9]/g, '').slice(0, 20) });
  return { ok: true, rec };
}
/** 5.70-03 보낸 요청서에 결과 알림 주소(tok) 한 칸만 붙인다 — 요청서는 주소를 기다리지 않고 먼저 간다. at 은 바뀌지 않는다.
 *  거절(옛 규칙 · 이미 승인·거부됨) · 끊김이어도 요청서는 이미 가 있으니 까닭만 돌려준다. 수집기가 알린 뒤 지운다. */
export async function putDbReqTok(app, tok, fetchImpl) {
  const f = fetchImpl || ((u, o) => fetch(u, { signal: tmoSignal(10000), ...o }));
  const uid = dbPassUid();
  if ((app !== 'tally' && app !== 'cone') || !/^[A-Za-z0-9]{1,128}$/.test(uid) || !isPushTok(tok)) return { ok: false, reason: '알림 주소를 붙일 수 없습니다.' };
  const url = `${FB_CONFIG.databaseURL}/db_req/${app}/${uid}/tok.json`;
  try {
    const r = await f(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(tok), signal: tmoSignal(10000) });
    if (!r.ok) return { ok: false, reason: `저장 실패 HTTP ${r.status}` };
    const back = await f(`${url}?_ck=${Date.now()}`, { cache: 'no-store', signal: tmoSignal(10000) });
    if (back.ok && (await back.json()) !== tok) return { ok: false, reason: '저장 뒤 되읽은 값이 다릅니다.' };
    return { ok: true };
  } catch (e) { return { ok: false, reason: '보내지 못했습니다 — ' + String((e && e.message) || e) }; }
}
/** 내 요청서 읽기 — 없으면 null */
function noPh({ ph, prev, ...w }) { return { ...w, ...(ph ? { hasPh: true } : {}), ...(prev && typeof prev === 'object' ? { prev: noPh(prev) } : {}) }; }
export async function readMyDbReq(app, fetchImpl) {
  const f = fetchImpl || ((u, o) => fetch(u, { signal: tmoSignal(10000), ...o }));   // 10초 제한(부른 쪽 신호가 있으면 그것)
  const uid = dbPassUid();
  if (!uid) return null;
  const r = await f(`${FB_CONFIG.databaseURL}/db_req/${app}/${uid}.json?_ck=${Date.now()}`, { cache: 'no-store', signal: tmoSignal(10000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const v = await r.json();
  if (v && v.who && typeof v.who === 'object') v.who = noPh(v.who);   // 번호는 폰에 들고 있지 않는다(앞서 받은 who.prev 의 것도)
  return v;
}
