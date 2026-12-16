// 대리 창구의 DB 출입증 길(/admit) — 출입증은 «소유자가 승인한 익명 uid» 에만 나온다(검수사 2026-12-15 08:26 «지금 사용자들과 제가 허락한 사용자만 접속할수 있게 막아주세요» · 08:28 «네» · 5.56 재검수 02c 설계 단순화).
//   기기 번호·처음 채우기·스스로 묶기·신뢰 기기 값으로는 출입증이 나오지 않는다(기기 번호는 공개 값 · 열린 규칙에서 만든 묶음은 믿을 수 없다).
//   op admit   — 앱이 보낸 Firebase 익명 로그인 ID 토큰을 창구가 직접 확인(RS256 · 앱이 말한 uid 를 믿지 않음) → db_allow/{uid} 한 칸만 읽어 그 앱 칸이 살아 있으면 허락.
//                5.57 — 그 ID 토큰이 «검수사 구글 계정»(OWNER_GOOGLE_EMAIL · email_verified · 구글 계정 로그인)이면 그 uid 를 소유자로 묶는다(만료 없음 · 모든 앱).
//                관리앱 비밀번호 표(/guard 이름 표)로는 묶지 않는다(검수사 2026-12-15 17:03 «관리앱을 독립시켜서 저혼자만 사용할려고»).
//   op reqList — 주인만(gid = 검수사 구글 계정 ID 토큰 필수 · 5.57). 사용 요청서(db_req/{앱}/{uid}) 목록에 «그 기기 번호의 30일 접속 기록 이름»을 붙여 준다(서버가 access_log 로 찾음) · 명단(SEED_NAMES)과 같은 요청 표시.
//   op approve — 주인만(gid). 승인이면 db_allow/{uid} 에 그 앱 칸(콘앱은 승인+CONE_TTL_MS 만료 · 검수앱은 만료 없음) · 거부면 요청 칸 st:'no' · revoke 면 그 앱 칸을 거두고 전체 exp 를 남은 앱으로 다시 정하며 요청 칸은 'revoked'(다시 낼 수 있음) · unowner 면 소유자 묶음째 거둔다.
//   반복 제한은 uid 기준(1분 RATE_PER_MIN 번). 서비스 계정 GET 은 /admit 에서 db_allow/{uid} 한 칸뿐 · admin_guard 는 읽지 않는다(이름 표는 창구 HMAC 으로 확인).
//   실패 갈래 — 토큰 불량 401 · 잘못된 요청 400 · 권한 없음 403 · 요청 칸 없음 404 · 너무 잦음 429 · DB 실패·시간 초과 503 · 되읽기 불일치 500. 오류를 «막힘»으로 바꾸지 않는다.
'use strict';
const crypto = require('crypto');

const PROJECT = 'greenmarinetally';
const CERT_URL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
const APPS = ['tally', 'cone', 'somi'];
const REQ_APPS = ['tally', 'cone'];
const ALLOW_NODE = 'db_allow';
const REQ_NODE = 'db_req';
const OWNER = '김성일';
//  ★ 주인 구글 계정 — 주인 일(DB 출입 승인·거두기·소유자 묶기·관리자 지정·회수·퇴사·복구 코드)은 이 계정의 Firebase ID 토큰으로만(5.57 · 저장소 전체에서 이 상수 한 곳).
const OWNER_GOOGLE_EMAIL = 'yjkim1313@gmail.com';
const NEED_GOOGLE_WHY = '구글 로그인이 필요합니다 — 관리앱 입구의 «검수사 구글 계정으로 들어가기»로 들어오십시오.';
const NOT_OWNER_GOOGLE_WHY = '이 구글 계정은 관리앱 주인 계정이 아닙니다.';
//  ★ 검수사 명단 9명 — 자동으로 들어가지 않는다. 승인 화면에서 «명단 이름 + 30일 기록 이름이 같은 요청»을 눈에 띄게 표시만 한다(02c-4).
const SEED_NAMES = ['김성일', '최장욱', '클로드2', '류청호', '이강익', '이형출', '최관식', '최원형', '클로드'];
//  ★ 콘앱 승인 유효 시간(검수사 2026-12-15 11:28 «그리고 자동으로 18시간이 지나면 닫히게 해주세요») — 상수 하나. 앱 글(useReq.js CONE_TTL_HOURS)과 같은 값인지 연막이 본다.
const CONE_TTL_MS = 18 * 3600e3;
const LOG_DAYS = 30;
const RATE_PER_MIN = 6;
const RATE_KEYS = 20000;        // 반복 제한 Map 의 uid 수 상한 — 넘으면 오래된 uid 부터 지운다(02d-4)
const SEEN_EVERY_MS = 5 * 60e3;   // 5.58 승인 기기 «들어옴» 기록 간격
const REQ_LIST_MAX = 200;
const REQ_AT_PAST_MS = 600e3;   // 요청서 at — 규칙과 같은 범위(쓴 때 now-10분 < at ≤ now+1분 · 02e-5)
const REQ_AT_SKEW_MS = 60e3;
const NO_LOG_PER_UID = 5;       // 막힘 기록 — uid 하나 하루 5줄(02e-6)
const NO_LOG_TOTAL = 50000;     // 막힘 기록 — 하루 전체 상한(따로 크게)       // 목록이 앱마다 받는 요청서 수 상한(최근 at 순 · 02d-4)

// 출입증 칸의 전체 exp — 소유자·만료 없는 앱이 하나라도 있으면 null · 모두 만료 앱이면 그 최댓값 · 앱이 없으면 null
function expOf(rec) {
  if (!rec || rec.owner === true) return null;
  const apps = Object.keys(rec.apps || {});
  if (!apps.length) return null;
  const ex = apps.map((a) => Number((rec.appExp || {})[a]) || 0);
  return ex.some((x) => !x) ? null : Math.max(...ex);
}
const isUid = (s) => /^[A-Za-z0-9]{1,128}$/.test(String(s || ''));
const isDev = (s) => /^[a-z0-9]{8,24}$/.test(String(s || ''));
const cleanName = (s) => String(s || '').replace(/[.$#[\]/\u0000-\u001f]/g, '').trim().slice(0, 20);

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

/** 요청 한 줄에 대조 표시 — same: 요청서 이름이 그 기기의 기록 이름에 있다 · listed: 거기에 명단 이름이기도 하다 */
function reqRow(app, uid, q, names) {
  const name = cleanName(q && q.name);
  const dev = q && isDev(q.dev) ? q.dev : '';
  const logNames = dev ? (names[dev] || []) : [];
  const same = !!name && logNames.includes(name);
  return { app, uid, name, memo: String((q && q.memo) || '').slice(0, 200), dev, at: Number(q && q.at) || 0, ver: String((q && q.ver) || '').slice(0, 30), st: String((q && q.st) || ''),
    logNames, same, listed: same && SEED_NAMES.includes(name) };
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
  let noLogDay = '', noLogN = 0;
  const noLogUid = new Map();   // 오늘 uid → 줄 수(날이 바뀌면 비움)

  async function rest(method, path, opt = {}) {
    if (['PUT', 'PATCH', 'POST'].includes(method) && opt.body === undefined) throw Object.assign(new Error(`${method} 몸통 없음 — 보내지 않음(${path})`), { code: 500 });
    const q = new URLSearchParams(opt.query || {});
    q.set('access_token', await dep.access());
    const headers = { ...(opt.headers || {}) };
    if (opt.body !== undefined) headers['Content-Type'] = 'application/json';
    let r;
    try {
      r = await dep.fetch(`${DB}/${path}.json?${q}`, { method, headers, body: opt.body === undefined ? undefined : JSON.stringify(opt.body), signal: AbortSignal.timeout(opt.timeoutMs || 8000) });
    } catch (e) { throw Object.assign(new Error(`DB ${method} 응답 없음(${path}) — ${e && e.message}`), { code: 503 }); }
    const text = await r.text();
    let json = null;
    try { json = text ? JSON.parse(text) : null; } catch (e) { json = null; }
    if (!r.ok) throw Object.assign(new Error(`DB ${method} 실패 ${r.status}(${path}) ${text.slice(0, 120)}`), { code: 503 });
    return { status: r.status, json };
  }
  const get = async (path, query) => (await rest('GET', path, { query })).json;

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
  // 승인 칸 쓰기 — 만료: 콘앱이면 appExp. 전체 exp 는 칸을 쓴 뒤의 앱들로 expOf 가 정한다(잠금 규칙이 now 와 견준다)
  async function grant(uid, app, info, t, ttl) {
    const prev = await get(`${ALLOW_NODE}/${uid}`);
    const ae = ttl && !(prev && prev.owner === true) ? t + ttl : null;   // 소유자로 묶인 uid 는 만료를 두지 않는다(02e-10)
    const next = { ...(prev || {}), apps: { ...((prev && prev.apps) || {}), [app]: t }, appExp: { ...((prev && prev.appExp) || {}), [app]: ae } };
    const exp = expOf(next);
    const body = { ...info, at: t, [`apps/${app}`]: t, [`appExp/${app}`]: ae, exp };
    await rest('PATCH', `${ALLOW_NODE}/${uid}`, { body });
    const back = await get(`${ALLOW_NODE}/${uid}`);
    if (!back || !back.apps || Number(back.apps[app]) !== t || Number(back.exp || 0) !== Number(exp || 0)) throw Object.assign(new Error('출입증 되읽기 불일치'), { code: 500 });
    return { exp: ae || 0 };
  }

  //  거둔 uid 의 요청 칸 — 있으면 st 'revoked'(규칙이 다시 쓰기를 허락하는 값)
  async function reopenReq(app, uid, t) {
    const q = await get(`${REQ_NODE}/${app}/${uid}`);
    if (q && typeof q === 'object') await rest('PATCH', `${REQ_NODE}/${app}/${uid}`, { body: { st: 'revoked', doneAt: t, doneBy: OWNER, exp: null } });
  }

  async function handle(req, res) {
    const b = req.body || {};
    const op = String(b.op || 'admit');
    try {
      if (op === 'admit') return res.json(await admit(b));
      if (op === 'reqList') return res.json(await reqList(b));
      if (op === 'approve') return res.json(await approve(b));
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
      return { ok: true, admitted: true, uid, how: d.owner ? 'owner' : 'approved', exp: d.exp };
    }
    await logNo(uid, app, b.v, d.why);
    return { ok: true, admitted: false, uid, code: d.why, why: d.why === 'expired' ? `사용 승인 시간(${CONE_TTL_MS / 3600e3}시간)이 지났습니다. 신청서를 다시 보내 주십시오.` : '아직 승인되지 않은 기기입니다. 사용 요청서를 보내 주십시오.' };
  }

  async function reqList(b) {
    await ownerOf(b);   // 5.57 — 주인 구글 토큰이 아니면 403(까닭 글)
    const tree = {};
    for (const app of REQ_APPS) tree[app] = (await get(`${REQ_NODE}/${app}`, { orderBy: '"at"', limitToLast: String(REQ_LIST_MAX) })) || {};
    const log = await get('access_log', { orderBy: '"$key"', startAt: JSON.stringify(kstDay(now() - LOG_DAYS * 86400e3)) });
    const names = logNamesByDev(log, now());
    const allow = (await get(ALLOW_NODE)) || {};   // 출입증 칸은 창구만 쓴다(승인 수만큼 · 작다) — 앱별 출입증·소유자 묶음을 같이 본다
    const rows = [];
    const t = now();
    for (const app of REQ_APPS) {
      for (const [uid, q] of Object.entries(tree[app] || {}).slice(-REQ_LIST_MAX)) {
        if (!isUid(uid) || !q || typeof q !== 'object') continue;
        if (!(Number(q.at) > 0) || Number(q.at) > t + REQ_AT_SKEW_MS) continue;   // 앞날 at(규칙 밖 값) 은 버린다
        const rec = allow[uid];
        rows.push({ ...reqRow(app, uid, q, names), passed: !!(rec && rec.apps && rec.apps[app]), owner: !!(rec && rec.owner === true),
          seenAt: Number((rec && rec.seen && rec.seen[app]) || 0) });   // 5.58 승인 뒤 실제로 들어온 때(0 = 아직)
      }
    }
    //  5.58 — 같은 기기 번호로 전에 승인받은 다른 uid 의 이름(번호가 바뀐 같은 폰 · 이형출 2026-12-16 15:03)
    for (const r of rows) {
      if (!r.dev) continue;
      const prev = rows.filter((o) => o !== r && o.app === r.app && o.dev === r.dev && o.uid !== r.uid && (o.st === 'ok' || o.st === 'revoked') && o.at < r.at).map((o) => o.name || '(이름 없음)');
      r.prevApproved = [...new Set(prev)];
    }
    rows.sort((x, y) => Number(y.listed) - Number(x.listed) || Number(y.same) - Number(x.same) || y.at - x.at);
    //  소유자로 묶인 uid(관리앱 비밀번호로 묶임) — 승인 화면에서 보고 거둘 수 있게(02d-6)
    const owners = Object.entries(allow).filter(([u, v]) => isUid(u) && v && v.owner === true).map(([u, v]) => ({ uid: u, at: Number(v.at) || 0 })).sort((x, y) => y.at - x.at).slice(0, 50);
    return { ok: true, rows, owners };
  }

  async function approve(b) {
    await ownerOf(b);   // 5.57 — 주인 구글 토큰이 아니면 403(까닭 글)
    const app = String(b.app || ''), uid = String(b.uid || ''), act = String(b.act || 'ok');
    const t = now();
    if (act === 'unowner') {   // 소유자 묶음 거두기 — 그 uid 의 출입증째(02d-6) · 요청서 칸은 다시 낼 수 있게
      if (!isUid(uid)) throw Object.assign(new Error('요청 자리가 올바르지 않습니다.'), { code: 400 });
      const had = await get(`${ALLOW_NODE}/${uid}`);
      if (!had || had.owner !== true) throw Object.assign(new Error('소유자로 묶인 기기가 아닙니다.'), { code: 404 });
      await rest('DELETE', `${ALLOW_NODE}/${uid}`);
      for (const a of REQ_APPS) await reopenReq(a, uid, t);
      return { ok: true, act };
    }
    if (!REQ_APPS.includes(app) || !isUid(uid) || !['ok', 'no', 'revoke'].includes(act)) throw Object.assign(new Error('요청 자리가 올바르지 않습니다.'), { code: 400 });
    if (act === 'revoke') {
      //  거두기 — 남은 앱으로 전체 exp 를 다시 정한다(만료 없는 앱이 있으면 없음 · 모두 만료 앱이면 그 최댓값 · 남은 앱 없으면 칸 삭제 · 02d-2)
      const had = await get(`${ALLOW_NODE}/${uid}`);
      if (had && had.owner === true) throw Object.assign(new Error('소유자로 묶인 기기입니다 — 아래 «소유자로 묶인 기기»의 [거두기](소유자 묶음 거두기)로 거두십시오.'), { code: 409 });   // 02f-3
      if (had && had.apps) {
        const left = { ...had, apps: { ...had.apps }, appExp: { ...(had.appExp || {}) } };
        delete left.apps[app]; delete left.appExp[app];
        if (Object.keys(left.apps).length) await rest('PATCH', `${ALLOW_NODE}/${uid}`, { body: { [`apps/${app}`]: null, [`appExp/${app}`]: null, exp: expOf(left) } });
        else await rest('DELETE', `${ALLOW_NODE}/${uid}`);
      }
      await reopenReq(app, uid, t);   // 그 uid 가 요청서를 다시 낼 수 있게(규칙은 st 'ok' 이고 만료 안 된 칸만 막는다 · 02d-8)
      return { ok: true, act };
    }
    const q = await get(`${REQ_NODE}/${app}/${uid}`);
    if (!q || typeof q !== 'object') throw Object.assign(new Error('요청서가 없습니다(이미 지워졌습니다).'), { code: 404 });
    if (act === 'no') {
      await rest('PATCH', `${REQ_NODE}/${app}/${uid}`, { body: { st: 'no', doneAt: t, doneBy: OWNER } });
      return { ok: true, act };
    }
    const info = {};   // 빈 이름·기기 번호로 옛 값을 덮지 않는다(02d-2)
    if (cleanName(q.name)) info.n = cleanName(q.name);
    if (isDev(q.dev)) info.d = q.dev;
    const g = await grant(uid, app, info, t, app === 'cone' ? CONE_TTL_MS : 0);
    await rest('PATCH', `${REQ_NODE}/${app}/${uid}`, { body: { st: 'ok', doneAt: t, doneBy: OWNER, exp: g.exp || null } });
    return { ok: true, act, exp: g.exp };
  }

  return { handle, admit, reqList, approve, rest, verifyOwner };
}

module.exports = { SEEN_EVERY_MS, OWNER_GOOGLE_EMAIL, NEED_GOOGLE_WHY, NOT_OWNER_GOOGLE_WHY, ownerGoogleWhy, NO_LOG_PER_UID, NO_LOG_TOTAL, REQ_AT_PAST_MS, REQ_AT_SKEW_MS, expOf, RATE_KEYS, REQ_LIST_MAX, makeAdmit, verifyIdToken, passOk, logNamesByDev, reqRow, kstDay, makeCertCache, PROJECT, ALLOW_NODE, REQ_NODE, SEED_NAMES, CONE_TTL_MS, RATE_PER_MIN };
