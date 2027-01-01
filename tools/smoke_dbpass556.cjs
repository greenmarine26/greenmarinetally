// 5.56 연막검사 — DB 출입증 1단계(02e 판). 실행 — node tools/smoke_dbpass556.cjs <repoRoot>
//   가짜 DB 는 규칙 파일의 .indexOn 을 읽어 색인 없는 orderBy 에 400 을 준다(실 Firebase 와 같이) · [3c] 02e 색인·앱별 거두기·소유자 콘앱·at 범위·막힘 기록 상한
//   [1]~[4] 창구 admit.js 를 가짜 RTDB REST(ETag·412·몸통 없음 400·.sv·orderBy/limitToLast/equalTo)로 — 토큰 확인 · 승인된 uid 만 출입증 · 소유자 묶기 · 반복 제한 ·
//           요청 목록(30일 기록 이름 ✓ ★ · 받는 양 상한 · 소유자 묶음 목록) · 승인·거부·거두기(exp 다시 계산 · 요청 칸 다시 낼 수 있게) · 18시간 · 실패 갈래
//   [5]     비밀번호 창구 guard.js 를 메모리 DB 로 — 바꾼 비번 한 번(pwAt 없는 옛 칸은 종전 신뢰) · 같은 요청 등록 기기 신뢰 · 번호 다시 만들기(다른 이름 칸도 · 옛 칸 재입력 필요) · 소유자 칸은 소유자 표로만
//   [6]~[7] 앱 쪽 dbPass.js — 토큰 붙이기 · 창구 답 셋 · 요청서 · 보관 기록 고정 칸 · 앞 판(5.55) 그대로
//   [8]     콘앱 문지기 jsdom — 1단계 종전 판정 · 잠근 판만 창구 답 · 안내 글은 잠근 판에서만
//   [9]     연결 구조(정적)
const { verGe, curVer, yearNote } = require('./verGe.cjs');   // 판 번호 견주기 한 벌
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const root = path.resolve(process.argv[2] || process.cwd());
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let n = 0, bad = 0;
const ok = (c, m) => { n++; console.log((c ? '  PASS ' : '  FAIL ') + m); if (!c) bad++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function allSrc(d) { return fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? allSrc(path.join(d, e.name)) : /\.(js|jsx)$/.test(e.name) ? [path.join(d, e.name)] : [])); }

// ── 가짜 RTDB REST ──
// 규칙의 .indexOn → 색인 목록(경로 꼴 · $ 는 아무 칸) — 가짜 DB 가 색인 없는 orderBy 에 실 Firebase 처럼 400 을 준다(02e-1)
function indexesFrom(rules) {
  const out = [];
  const walk = (node, segs) => { if (!node || typeof node !== 'object') return; const io = node['.indexOn']; if (io) for (const c of [].concat(io)) out.push({ segs, c }); for (const [k, v] of Object.entries(node)) if (!k.startsWith('.')) walk(v, [...segs, k]); };
  walk((rules && rules.rules) || {}, []);
  return out;
}
//  이름 붙은 칸이 $ 칸보다 앞선다(실 규칙과 같이) — 경로 칸마다 같은 이름 칸이 있으면 그것만, 없으면 $ 칸
function ruleNodeAt(rules, ps) {
  let node = (rules && rules.rules) || {};
  for (const k of ps) { if (node[k]) node = node[k]; else { const w = Object.keys(node).find((x) => x.startsWith('$')); if (!w) return null; node = node[w]; } }
  return node;
}
function fakeDb(init, opts = {}) {
  let tree = JSON.parse(JSON.stringify(init || {}));
  const calls = [];
  const fault = { putFail: '', hang: '', lie: '' };
  const segs = (p) => p.split('/').filter(Boolean);
  const getAt = (p) => segs(p).reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), tree);
  const clean = (v) => { if (v === null || v === undefined) return undefined; if (typeof v !== 'object') return v; const o = {}; for (const [k, x] of Object.entries(v)) { const c = clean(x); if (c !== undefined) o[k] = c; } return Object.keys(o).length ? o : undefined; };
  const setAt = (p, v) => {
    const s = segs(p);
    if (!s.length) { tree = clean(v) || {}; return; }
    let o = tree;
    for (const k of s.slice(0, -1)) { if (!o[k] || typeof o[k] !== 'object') o[k] = {}; o = o[k]; }
    const c = clean(v);
    if (c === undefined) delete o[s[s.length - 1]]; else o[s[s.length - 1]] = c;
    tree = clean(tree) || {};
  };
  const etag = (v) => (v === undefined ? 'null_etag' : crypto.createHash('md5').update(JSON.stringify(v)).digest('hex'));
  const resp = (status, body, h = {}) => ({ ok: status >= 200 && status < 300, status, headers: { get: (k) => h[String(k).toLowerCase()] || null }, text: async () => (body === undefined ? 'null' : JSON.stringify(body)), json: async () => body });
  async function f(url, opt = {}) {
    const u = new URL(url);
    const p = decodeURIComponent(u.pathname.replace(/\.json$/, ''));
    const m = opt.method || 'GET';
    calls.push({ m, p, q: u.search, body: opt.body, h: opt.headers || {} });
    if (fault.hang && p.includes(fault.hang)) { const e = new Error('The operation was aborted due to timeout'); e.name = 'TimeoutError'; throw e; }
    if (!u.searchParams.get('access_token')) return resp(401, { error: 'Permission denied' });
    if (['PUT', 'PATCH', 'POST'].includes(m) && (opt.body === undefined || opt.body === null)) return resp(400, { error: 'No data supplied.' });
    if (m !== 'GET' && fault.putFail && p.includes(fault.putFail)) return resp(500, { error: 'boom' });
    if (m === 'GET') {
      let v = getAt(p);
      if (fault.lie && p.includes(fault.lie)) v = { d: 'zzzzzzzz00', app: 'x', at: 1 };
      if (u.searchParams.get('shallow') === 'true' && v && typeof v === 'object') { const o = {}; for (const k of Object.keys(v)) o[k] = true; v = o; }
      const ob = u.searchParams.get('orderBy');
      if (ob && ob !== '"$key"' && opts.rules) { const rn = ruleNodeAt(opts.rules, p.split('/').filter(Boolean)); if (!rn || ![].concat(rn['.indexOn'] || []).includes(JSON.parse(ob))) return resp(400, { error: `Index not defined, add ".indexOn": "${JSON.parse(ob)}", for path "${p}", to the rules` }); }
      if (ob && ob !== '"$key"' && v && typeof v === 'object') {   // orderBy child · equalTo · limitToLast/First
        const c = JSON.parse(ob); let ent = Object.entries(v).filter(([, x]) => x && typeof x === 'object' && x[c] !== undefined);
        if (u.searchParams.get('equalTo') !== null) { const eq = JSON.parse(u.searchParams.get('equalTo')); ent = ent.filter(([, x]) => x[c] === eq); }
        ent.sort((a2, b2) => (a2[1][c] > b2[1][c] ? 1 : a2[1][c] < b2[1][c] ? -1 : 0));
        if (u.searchParams.get('limitToLast')) ent = ent.slice(-Number(u.searchParams.get('limitToLast')));
        if (u.searchParams.get('limitToFirst')) ent = ent.slice(0, Number(u.searchParams.get('limitToFirst')));
        v = Object.fromEntries(ent);
      }
      if (u.searchParams.get('orderBy') === '"$key"' && v && typeof v === 'object') { const s0 = JSON.parse(u.searchParams.get('startAt') || '""'); const o = {}; for (const k of Object.keys(v).sort()) if (k >= s0) o[k] = v[k]; v = o; }
      return resp(200, v === undefined ? null : v, (opt.headers || {})['X-Firebase-ETag'] ? { etag: etag(getAt(p)) } : {});
    }
    const body = m === 'DELETE' ? null : JSON.parse(opt.body);
    const im = (opt.headers || {})['if-match'];
    if (im && im !== etag(getAt(p))) return resp(412, getAt(p) === undefined ? null : getAt(p), { etag: etag(getAt(p)) });
    const sv = (v, cur) => (v && typeof v === 'object' && v['.sv'] && v['.sv'].increment ? (Number(cur) || 0) + v['.sv'].increment
      : v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).map(([k2, v2]) => [k2, sv(v2, cur && typeof cur === 'object' ? cur[k2] : undefined)])) : v);
    if (m === 'PUT') setAt(p, sv(body, getAt(p)));
    else if (m === 'DELETE') setAt(p, null);
    else if (m === 'PATCH') for (const [k, v] of Object.entries(body)) setAt(`${p}/${k}`, sv(v, getAt(`${p}/${k}`)));
    return resp(200, body);
  }
  f.tree = () => tree; f.calls = calls; f.fault = fault;
  return f;
}

// ── 가짜 구글 인증서·토큰 ──
const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const PEM = publicKey.export({ type: 'spki', format: 'pem' });
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function idTok(uid, over = {}, kid = 'k1') {
  const now = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'RS256', kid, typ: 'JWT' });
  const p = b64({ iss: 'https://securetoken.google.com/greenmarinetally', aud: 'greenmarinetally', sub: uid, user_id: uid, iat: now - 10, exp: now + 3600, firebase: { sign_in_provider: 'anonymous' }, ...over });
  const sig = crypto.sign('RSA-SHA256', Buffer.from(h + '.' + p), privateKey).toString('base64url');
  return `${h}.${p}.${sig}`;
}
//  5.57 — 주인 구글 계정 토큰(관리앱 독립 · 주인 일은 이 토큰으로만). 이 연막의 «소유자 표» 시험은 5.57 부터 이 토큰을 같이 싣는다(거절 갈래는 smoke_owner557)
const gOwnTok = (uid = 'GOWN') => idTok(uid, { email: 'yjkim1313@gmail.com', email_verified: true, firebase: { sign_in_provider: 'google.com', identities: { 'google.com': ['1'] } } });
const fakeRes = () => { const r = { code: 200, body: null }; r.status = (c) => { r.code = c; return r; }; r.json = (b) => { r.body = b; return r; }; return r; };

(async () => {
  const A = require(path.join(root, 'server/claude-proxy/admit.js'));
  const now0 = Date.now();   // 창구 시계 = 실제 지금(토큰 iat·exp 와 같은 시계 — 고정 시각이면 몇 분 뒤 시험이 깨진다)
  const day = (dd) => A.kstDay(now0 - dd * 86400e3);
  const LOG = {
    [day(40)]: { a: { t: 'usage', k: 'tally', d: 'old0000000aa', n: '최장욱', b: 9 } },                 // 30일 밖
    [day(10)]: { a: { t: 'usage', k: 'tally', d: 'tallyaaaa001', n: '이형출', b: 9 }, b: { t: 'usage', k: 'cone', d: 'coneonly0001', b: 3 } },
    [day(2)]: { a: { t: 'usage', k: 'tally', d: 'tallybbbb002', n: '고종웅', b: 5 }, s: { t: 'skip', d: 'ownerdev0001', n: '김성일' }, x: { t: 'denied', d: 'denied000001', n: '누구' } },
  };
  const DRAFT_RULES = JSON.parse(rd('database.rules.json'));
  const mk = (tree, extra = {}, rules = DRAFT_RULES) => {
    const f = fakeDb(tree, { rules });
    const api = A.makeAdmit({ access: async () => 'SA_TOKEN', fetch: f, readToken: (t) => (t === 'OWNERTOKEN' ? '김성일' : t === 'CTOKEN' ? '클로드' : null),
      getCerts: async () => ({ k1: PEM }), now: () => now0 + 1000, ...extra });
    return { f, api };
  };
  const call = async (api, body) => { const r = fakeRes(); const b2 = Array.isArray(body.tokens) && body.tokens.includes('OWNERTOKEN') && body.op !== 'admit' ? { ...body, gid: gOwnTok() } : body; await api.handle({ body: b2 }, r); return r; };   // 5.57: 소유자 표 시험 = 주인 구글 토큰

  console.log('[1] 창구 — 토큰 확인');
  let { f, api } = mk({ access_log: LOG });
  let r = await call(api, { op: 'admit', idToken: 'x.y.z', app: 'tally' });
  ok(r.code === 401 && r.body.ok === false, `꼴이 틀린 토큰 401 — ${JSON.stringify(r.body)}`);
  r = await call(api, { op: 'admit', idToken: idTok('U1', { exp: Math.floor(now0 / 1000) - 5 }), app: 'tally' });
  ok(r.code === 401, '만료 토큰 401');
  r = await call(api, { op: 'admit', idToken: idTok('U1', { aud: 'other' }), app: 'tally' });
  ok(r.code === 401, '다른 프로젝트 토큰 401');
  const forged = idTok('U1').split('.'); forged[1] = b64({ ...JSON.parse(Buffer.from(forged[1], 'base64url')), sub: 'EVIL' });
  r = await call(api, { op: 'admit', idToken: forged.join('.'), app: 'tally' });
  ok(r.code === 401, '몸통을 바꾼 토큰(uid 위조) 401 — 앱이 말한 uid 를 믿지 않는다');
  ok(!f.tree().db_allow && f.calls.length === 0, '토큰 불량은 DB 를 읽지도 쓰지도 않는다');
  r = await call(api, { op: 'admit', idToken: idTok('U1'), app: 'xx' });
  ok(r.code === 400, '앱 종류 틀림 400');

  console.log('[2] 창구 — 출입증은 승인된 uid 에만(기기 번호·명단·신뢰 기기로는 안 나옴)');
  ({ f, api } = mk({ access_log: LOG, cone_allow: { tt98jeqb7ued: { at: 1, how: 'seed' } }, admin_guard: { devices: { ADMINDEV1: {} } } }));
  r = await call(api, { op: 'admit', idToken: idTok('NEW1'), app: 'cone', dev: 'tt98jeqb7ued', adminDev: 'ADMINDEV1', key: 'x' });
  ok(r.body.admitted === false && r.body.code === 'not_approved' && !(f.tree().db_allow || {}).NEW1, 'cone_allow 칸이 있는 기기 번호·신뢰 기기 값을 실어도 — 막힘(출입증 없음)');
  ok(f.calls.filter((c) => c.m === 'GET').map((c) => c.p).join() === '/db_allow/NEW1', '/admit 의 서비스 계정 GET 은 db_allow/{uid} 한 칸뿐(admin_guard·목록·기록 안 읽음)');
  const an = ((f.tree().access_log || {})[A.kstDay(now0 + 1000)] || {})['an_NEW1_cone'];
  ok(an && an.t === 'admitNo' && an.c === 1, '막힘은 창구가 접속 기록에(uid 로)');
  r = await call(api, { op: 'admit', idToken: idTok('NEW2'), app: 'tally', dev: 'tallyaaaa001' });
  ok(r.body.admitted === false && !f.tree().db_gate && !f.tree().tally_allow, '명단 이름 기기라도 자동으로 들어가지 않는다(채우기 없음)');
  ok(A.SEED_NAMES.join() === '김성일,최장욱,클로드2,류청호,이강익,이형출,최관식,최원형,클로드', '명단 상수 한 벌(9명 · 표시용)');
  r = await call(api, { op: 'admit', idToken: idTok('OWN0'), app: 'tally', tokens: ['OWNERTOKEN'] });
  ok(r.body.admitted === false && !(f.tree().db_allow || {}).OWN0, '5.57 — 소유자 이름 표(비밀번호)로는 묶지 않는다');
  r = await call(api, { op: 'admit', idToken: gOwnTok('OWN1'), app: 'tally' });
  ok(r.body.admitted === true && r.body.how === 'owner' && f.tree().db_allow.OWN1.owner === true && f.tree().db_allow.OWN1.apps.cone && !f.tree().db_allow.OWN1.exp, '5.57 — 검수사 구글 계정 토큰 — 그 uid 를 소유자로 묶는다(모든 앱 · 만료 없음)');
  r = await call(api, { op: 'admit', idToken: idTok('CL1'), app: 'tally', tokens: ['CTOKEN'] });
  ok(r.body.admitted === false, '클로드 이름 표로는 안 묶인다(클로드는 서비스 계정)');
  for (let k = 0; k < 6; k++) await call(api, { op: 'admit', idToken: idTok('RATE1'), app: 'tally' });
  r = await call(api, { op: 'admit', idToken: idTok('RATE1'), app: 'tally' });
  ok(r.code === 429 && A.RATE_PER_MIN === 6, '같은 uid 1분 6번 넘으면 429(uid 기준 반복 제한)');
  {   // 02d-4 — 반복 제한 Map 은 통째로 비우지 않고 오래된 uid 부터
    const rk = mk({}, { rateKeys: 3 });
    for (let k = 0; k < 6; k++) await call(rk.api, { op: 'admit', idToken: idTok('HOT1'), app: 'tally' });
    for (const u of ['C1', 'C2', 'C3']) await call(rk.api, { op: 'admit', idToken: idTok(u), app: 'tally' });
    let rr = await call(rk.api, { op: 'admit', idToken: idTok('HOT1'), app: 'tally' });
    ok(rr.code !== 429 && A.RATE_KEYS === 20000, `상한(시험 3)을 넘으면 가장 오래된 uid(HOT1)부터 지운다 — ${rr.code}`);
    const rk2 = mk({}, { rateKeys: 3 });
    for (const u of ['D1', 'D2']) await call(rk2.api, { op: 'admit', idToken: idTok(u), app: 'tally' });
    for (let k = 0; k < 6; k++) await call(rk2.api, { op: 'admit', idToken: idTok('HOT2'), app: 'tally' });
    await call(rk2.api, { op: 'admit', idToken: idTok('D3'), app: 'tally' });
    rr = await call(rk2.api, { op: 'admit', idToken: idTok('HOT2'), app: 'tally' });
    ok(rr.code === 429, '최근에 쓴 uid 는 남는다(오래된 D1 이 지워짐 · HOT2 는 계속 429)');
  }

  console.log('[3] 창구 — 사용 요청 목록(30일 기록 이름 붙이기)·승인·거부·거두기(소유자 이름 표만)');
  ({ f, api } = mk({ access_log: LOG, db_req: {
    tally: { UREQ1: { app: 'tally', name: '이형출', dev: 'tallyaaaa001', at: 5, st: 'wait', memo: '꾸준히' }, UREQ2: { app: 'tally', name: '이형출', dev: 'tallybbbb002', at: 6, st: 'wait' }, UREQ3: { app: 'tally', name: '고종웅', dev: 'tallybbbb002', at: 7, st: 'wait' } },
    cone: { UCONE1: { app: 'cone', dev: 'coneonly0001', at: 8, st: 'wait' } } } }));
  r = await call(api, { op: 'reqList', tokens: ['CTOKEN'] });
  ok(r.code === 403, '목록 — 소유자 이름 표가 없으면 403');
  {   // 5.57-b(B6) — 자동 gid 포장 없이 «이름 표만» 보낸 갈래(따로 남김)
    const callRaw = async (a2, body) => { const rr = fakeRes(); await a2.handle({ body }, rr); return rr; };
    let rr = await callRaw(api, { op: 'reqList', tokens: ['OWNERTOKEN'] });
    ok(rr.code === 403 && /구글 로그인이 필요합니다/.test(rr.body.why), `이름 표만(포장 없이) — 목록 403 «구글 로그인이 필요합니다»`);
    rr = await callRaw(api, { op: 'approve', app: 'tally', uid: 'UREQ1', act: 'ok', tokens: ['OWNERTOKEN'] });
    ok(rr.code === 403 && !(f.tree().db_allow || {}).UREQ1, '이름 표만(포장 없이) — 승인 403 · 출입증 안 생김');
  }
  r = await call(api, { op: 'reqList', tokens: ['OWNERTOKEN'] });
  const rows = (r.body.rows || []);
  const R1 = rows.find((x) => x.uid === 'UREQ1'), R2 = rows.find((x) => x.uid === 'UREQ2'), R3 = rows.find((x) => x.uid === 'UREQ3');
  ok(R1 && R1.logNames.join() === '이형출' && R1.same && R1.listed, `명단 이름 + 그 기기 30일 기록 이름이 같다 — ★ — ${JSON.stringify(R1)}`);
  ok(R2 && R2.logNames.join() === '고종웅' && !R2.same && !R2.listed, '요청서 이름과 기록 이름이 다르면 표시 없음(다른 사람 기기)');
  ok(R3 && R3.same && !R3.listed, '기록 이름과 같지만 명단 밖 — 같음 표시만');
  ok(rows[0].uid === 'UREQ1', '★ 요청이 맨 위');
  r = await call(api, { op: 'approve', app: 'tally', uid: 'UREQ1', act: 'ok', tokens: ['CTOKEN'] });
  ok(r.code === 403 && !(f.tree().db_allow || {}).UREQ1, '승인 — 소유자 이름 표 없으면 403');
  r = await call(api, { op: 'approve', app: 'tally', uid: 'UREQ1', act: 'ok', tokens: ['OWNERTOKEN'] });
  ok(r.body.ok && f.tree().db_allow.UREQ1.apps.tally && !f.tree().db_allow.UREQ1.exp && f.tree().db_req.tally.UREQ1.st === 'ok', '검수앱 승인 — db_allow/{uid} 검수앱 칸(만료 없음) · 요청 칸 st ok');
  r = await call(api, { op: 'admit', idToken: idTok('UREQ1'), app: 'tally' });
  ok(r.body.admitted === true && r.body.how === 'approved', '승인된 uid — 출입증');
  r = await call(api, { op: 'admit', idToken: idTok('UREQ1'), app: 'cone' });
  ok(r.body.admitted === false, '검수앱 승인은 콘앱 출입증이 아니다(앱별 칸)');
  r = await call(api, { op: 'approve', app: 'cone', uid: 'UCONE1', act: 'ok', tokens: ['OWNERTOKEN'] });
  ok(r.body.exp === now0 + 1000 + A.CONE_TTL_MS && f.tree().db_allow.UCONE1.appExp.cone === r.body.exp && f.tree().db_allow.UCONE1.exp === r.body.exp && f.tree().db_req.cone.UCONE1.exp === r.body.exp, '콘앱 승인 — 승인+18시간 만료(출입증·요청 칸에 만료 시각)');
  r = await call(api, { op: 'approve', app: 'tally', uid: 'UREQ3', act: 'no', tokens: ['OWNERTOKEN'] });
  ok(r.body.ok && f.tree().db_req.tally.UREQ3.st === 'no' && !(f.tree().db_allow || {}).UREQ3, '거부 — 요청 칸 st no · 출입증 없음');
  r = await call(api, { op: 'approve', app: 'tally', uid: 'NOSUCH', act: 'ok', tokens: ['OWNERTOKEN'] });
  ok(r.code === 404, '요청서 없는 uid 승인 — 404');
  r = await call(api, { op: 'approve', app: 'tally', uid: 'UREQ1', act: 'revoke', tokens: ['OWNERTOKEN'] });
  ok(r.body.ok && !(f.tree().db_allow || {}).UREQ1, '거두기 — 그 앱 칸(마지막 칸이면 출입증째)');
  ok(f.tree().db_req.tally.UREQ1.st === 'revoked', '거두기 — 그 uid 의 요청 칸은 st revoked(규칙상 다시 낼 수 있음 · 02d-8)');
  {   // 5.70 창구 — 산 출입증·기다리는 줄은 오래돼도 나와야 해서 1,000줄까지는 통째로 읽는다. 줄 수는 몸통보다 먼저(shallow) 안다. 최근 200장만 받는 것은 1,000줄을 넘을 때다(smoke_admit_gate)
    const qs = f.calls.filter((c) => c.p === '/db_req/tally' && c.m === 'GET').map((c) => c.q);
    ok(r.body.ok && /shallow=true/.test(qs[0]) && !/orderBy|limitToLast/.test(qs[1]) && A.REQ_LIST_MAX === 200 && A.READ_ALL_MAX === 1000, '목록 — 줄 수부터 알고(shallow) 1,000줄까지는 통째로 읽는다');
  }
  console.log('[3a] 02d — 거두기 뒤 전체 exp 다시 계산 · 승인 때 빈 이름으로 덮지 않음 · 소유자 묶음 목록·거두기');
  {
    const T0 = now0 + 1000, CE = T0 + 5e6;
    ok(A.expOf({ apps: { tally: 1, cone: 1 }, appExp: { cone: CE } }) === null && A.expOf({ apps: { cone: 1, somi: 1 }, appExp: { cone: 5, somi: 9 } }) === 9 && A.expOf({ apps: {} }) === null && A.expOf({ owner: true, apps: { cone: 1 }, appExp: { cone: 5 } }) === null, 'expOf — 만료 없는 앱 있으면 없음 · 모두 만료 앱이면 최댓값 · 소유자 없음');
    ({ f, api } = mk({ db_allow: { MIX: { n: '이형출', d: 'tallyaaaa001', apps: { tally: 1, cone: 2 }, appExp: { cone: CE } } }, db_req: { tally: { MIX: { app: 'tally', at: 1, st: 'ok' } } } }));
    r = await call(api, { op: 'approve', app: 'tally', uid: 'MIX', act: 'revoke', tokens: ['OWNERTOKEN'] });
    ok(r.body.ok && f.tree().db_allow.MIX.exp === CE && !f.tree().db_allow.MIX.apps.tally, `검수앱(만료 없음)을 거두면 남은 콘앱 만료가 전체 exp — ${JSON.stringify(f.tree().db_allow.MIX)}`);
    ({ f, api } = mk({ db_allow: { MIX2: { apps: { tally: 1, cone: 2 }, appExp: { cone: CE } } } }));
    await call(api, { op: 'approve', app: 'cone', uid: 'MIX2', act: 'revoke', tokens: ['OWNERTOKEN'] });
    ok(f.tree().db_allow.MIX2.apps.tally && f.tree().db_allow.MIX2.exp === undefined, '콘앱을 거두고 검수앱이 남으면 전체 exp 없음');
    ({ f, api } = mk({ db_allow: { NM: { n: '이형출', d: 'tallyaaaa001', apps: { tally: 1 } } }, db_req: { cone: { NM: { app: 'cone', at: 3, st: 'wait' } } } }));
    await call(api, { op: 'approve', app: 'cone', uid: 'NM', act: 'ok', tokens: ['OWNERTOKEN'] });
    ok(f.tree().db_allow.NM.n === '이형출' && f.tree().db_allow.NM.d === 'tallyaaaa001' && f.tree().db_allow.NM.exp === undefined, '이름 없는 요청서를 승인해도 옛 이름·기기 번호를 지우지 않는다 · 검수앱 칸이 있으니 전체 exp 없음');
    ({ f, api } = mk({ db_allow: { OWNA: { owner: true, n: '김성일', at: 7, apps: { tally: 1, cone: 1, somi: 1 } }, PLAIN: { apps: { tally: 1 }, at: 3 } }, db_req: { tally: {} } }));
    r = await call(api, { op: 'reqList', tokens: ['OWNERTOKEN'] });
    ok(r.body.owners && r.body.owners.length === 1 && r.body.owners[0].uid === 'OWNA', `목록이 소유자로 묶인 uid 를 같이 준다 — ${JSON.stringify(r.body.owners)}`);
    r = await call(api, { op: 'approve', app: 'tally', uid: 'OWNA', act: 'revoke', tokens: ['OWNERTOKEN'] });
    ok(r.code === 409 && /unowner|소유자 묶음 거두기/.test(r.body.why) && f.tree().db_allow.OWNA.owner === true && f.tree().db_allow.OWNA.apps.tally, `소유자 묶음 칸은 앱 거두기(revoke)로 못 건드린다 — 소유자 묶음 거두기로 안내(02f-3) — ${r.body.why}`);
    r = await call(api, { op: 'approve', uid: 'PLAIN', act: 'unowner', tokens: ['OWNERTOKEN'] });
    ok(r.code === 404 && f.tree().db_allow.PLAIN, '소유자 아닌 uid 는 «소유자 묶음 거두기» 로 지우지 않는다');
    r = await call(api, { op: 'approve', uid: 'OWNA', act: 'unowner', tokens: ['CTOKEN'] });
    ok(r.code === 403 && f.tree().db_allow.OWNA, '소유자 묶음 거두기 — 소유자 표 없으면 403');
    r = await call(api, { op: 'approve', uid: 'OWNA', act: 'unowner', tokens: ['OWNERTOKEN'] });
    ok(r.body.ok && !f.tree().db_allow.OWNA, '소유자 묶음 거두기 — 그 uid 출입증째');
  }
  console.log('[3c] 02e — 색인 · 앱별 거두기 · 소유자 콘앱 · at 범위 · 막힘 기록 uid 상한');
  {
    const REQT = { db_req: { tally: { UT1: { app: 'tally', at: now0 - 5000, st: 'wait', name: '이형출' } }, cone: { UC9: { app: 'cone', at: now0 - 4000, st: 'wait' } } } };
    const STAGE1 = JSON.parse(rd('rules_indexon_stage1.json'));
    const NOW_RULES = JSON.parse(JSON.stringify(STAGE1)); delete NOW_RULES.rules.db_req;   // 지금 실 규칙(색인 없음 · _claude\xcheck\…\data\rules_now.json 과 같은 꼴)
    const MANY = JSON.parse(JSON.stringify(REQT)); for (let k = 0; k < 1000; k++) MANY.db_req.tally['M' + k] = { app: 'tally', at: now0 - 9e6 - k, st: 'no' };   // 5.70 창구 — 색인은 1,000줄을 넘을 때만 쓴다
    let x = mk(MANY, {}, NOW_RULES);
    r = await call(x.api, { op: 'reqList', tokens: ['OWNERTOKEN'] });
    ok(r.code === 503 && /Index not defined/.test(r.body.why), `가짜 DB 도 색인 없는 orderBy 는 400 — 1,000줄을 넘으면 색인 없는 규칙으로는 목록이 안 열린다(${r.code})`);
    x = mk(JSON.parse(JSON.stringify(REQT)), {}, STAGE1);
    r = await call(x.api, { op: 'reqList', tokens: ['OWNERTOKEN'] });
    ok(r.body.ok && r.body.rows.length === 2, '1단계 배포용 rules_indexon_stage1.json(지금 규칙 + db_req/$app at 색인) — 목록이 열린다');
    x = mk(JSON.parse(JSON.stringify(REQT)));
    r = await call(x.api, { op: 'reqList', tokens: ['OWNERTOKEN'] });
    ok(r.body.ok && r.body.rows.length === 2, '잠금 규칙 초안(database.rules.json) — 목록이 열린다');
    const st1 = STAGE1.rules, nowR = NOW_RULES.rules;
    ok(JSON.stringify(Object.keys(st1).filter((k) => k !== 'db_req')) === JSON.stringify(Object.keys(nowR)) && st1.$other['.read'] === true && st1.db_req['.read'] === true && st1.db_req['.write'] === true && JSON.stringify(st1.db_req.$app) === '{".indexOn":["at"]}', '1단계 규칙 파일 — 지금 규칙에 db_req(지금과 같은 열림 + at 색인)만 더함');
    x = mk({ db_allow: { UT1: { apps: { cone: 1 }, appExp: { cone: now0 + 9e6 } } }, db_req: { tally: { UT1: { app: 'tally', at: now0 - 5000, st: 'wait' } }, cone: { UT1: { app: 'cone', at: now0 - 5000, st: 'ok' } } } });
    r = await call(x.api, { op: 'reqList', tokens: ['OWNERTOKEN'] });
    const rt = r.body.rows.find((q) => q.app === 'tally'), rc = r.body.rows.find((q) => q.app === 'cone');
    ok(rt && rt.passed === false && rc && rc.passed === true, `passed 는 앱별 — 콘앱 출입증만 있는 uid 의 검수앱 줄에는 [거두기] 없음(02e-9) — ${JSON.stringify([rt && rt.passed, rc && rc.passed])}`);
    ok(/\{q\.passed && <button type="button" data-dbreq-revoke/.test(rd('src/components/DbReqPanel.jsx')), '승인 화면 [거두기] 는 q.passed(그 앱 출입증) 일 때만');
    x = mk({ db_req: { tally: { UF: { app: 'tally', at: now0 + 3600e3, st: 'wait' }, UG: { app: 'tally', at: now0, st: 'wait' } } } });
    r = await call(x.api, { op: 'reqList', tokens: ['OWNERTOKEN'] });
    ok(r.body.rows.length === 1 && r.body.rows[0].uid === 'UG' && A.REQ_AT_SKEW_MS === 60e3 && A.REQ_AT_PAST_MS === 600e3, '창구도 규칙 범위 밖(앞날 at) 요청서는 버린다(02e-5)');
    const rr = JSON.parse(rd('database.rules.json')).rules.db_req.$app.$uid.at['.validate'];
    ok(rr === 'newData.isNumber() && newData.val() > now - 600000 && newData.val() <= now + 60000', '규칙 at — now-10분 < at ≤ now+1분');
    x = mk({ db_allow: { OW: { owner: true, apps: { tally: 1, cone: 1, somi: 1 } } }, db_req: { cone: { OW: { app: 'cone', at: now0, st: 'wait' } } } });
    r = await call(x.api, { op: 'approve', app: 'cone', uid: 'OW', act: 'ok', tokens: ['OWNERTOKEN'] });
    ok(r.body.ok && !(x.f.tree().db_allow.OW.appExp || {}).cone && !x.f.tree().db_allow.OW.exp, '소유자로 묶인 uid 에 콘앱 승인 — 앱 만료를 두지 않는다(02e-10)');
    ok(A.passOk({ owner: true, apps: { cone: 1 }, appExp: { cone: now0 - 1 } }, 'cone', now0).ok === true, '옛 칸에 콘앱 만료가 남아 있어도 소유자 묶음이면 허락(18시간 뒤 안 막힘)');
    let clk = now0 + 1000;
    x = mk({}, { now: () => clk });
    for (let k = 0; k < 8; k++) { await call(x.api, { op: 'admit', idToken: idTok('SPAM1'), app: 'cone' }); clk += 61e3; }
    await call(x.api, { op: 'admit', idToken: idTok('OTHER1'), app: 'cone' });
    const dlog = (x.f.tree().access_log || {})[A.kstDay(clk)] || {};
    ok(dlog.an_SPAM1_cone && dlog.an_SPAM1_cone.c === 5 && dlog.an_OTHER1_cone && dlog.an_OTHER1_cone.c === 1 && A.NO_LOG_PER_UID === 5 && A.NO_LOG_TOTAL === 50000, `막힘 기록 — uid 하나 하루 5줄 · 다른 uid 는 따로(02e-6) — ${JSON.stringify(dlog.an_SPAM1_cone)}`);
  }

  console.log('[3b] 콘앱 18시간');
  ok(A.CONE_TTL_MS === 18 * 3600e3, '18시간 상수 하나');
  ok(A.passOk({ apps: { cone: 1 }, appExp: { cone: now0 + 10 } }, 'cone', now0).ok === true && A.passOk({ apps: { cone: 1 }, appExp: { cone: now0 - 10 } }, 'cone', now0).why === 'expired' && A.passOk({ apps: { tally: 1 }, exp: now0 - 1 }, 'tally', now0).ok === false, '만료 전 허락 · 만료 뒤 막힘(앱 만료·전체 만료)');
  ({ f, api } = mk({ db_allow: { OLDC: { apps: { cone: 1 }, appExp: { cone: now0 - 1 }, exp: now0 - 1 } } }));
  r = await call(api, { op: 'admit', idToken: idTok('OLDC'), app: 'cone' });
  ok(r.body.admitted === false && r.body.code === 'expired' && /사용 승인 시간이 지났습니다/.test(r.body.why) && !/18시간/.test(r.body.why), '만료 뒤 /admit — 막힘(신청서로 · 때가 저마다 달라 «18시간» 은 적지 않는다 · 창구 2.3)');
  ({ f, api } = mk({ db_allow: { OWNX: { owner: true, apps: { tally: 1, cone: 1, somi: 1 } } }, db_req: { cone: { OWNX: { app: 'cone', at: 1, st: 'wait' } } } }));
  await call(api, { op: 'approve', app: 'cone', uid: 'OWNX', act: 'ok', tokens: ['OWNERTOKEN'] });
  ok(!f.tree().db_allow.OWNX.exp, '만료 없는 칸이 있는 uid(소유자)에는 전체 만료를 두지 않는다');

  console.log('[4] 창구 — 실패 갈래(저장 실패 · 시간 초과 · 되읽기 불일치)');
  ({ f, api } = mk({ db_req: { tally: { U9: { app: 'tally', at: 1, st: 'wait' }, U11: { app: 'tally', at: 1, st: 'wait' } } } }));
  f.fault.putFail = 'db_allow/U9';
  r = await call(api, { op: 'approve', app: 'tally', uid: 'U9', act: 'ok', tokens: ['OWNERTOKEN'] });
  ok(r.code === 503 && r.body.ok === false, `저장 실패 503 — ${r.body.why}`);
  f.fault.putFail = ''; f.fault.hang = 'db_allow/U10';
  r = await call(api, { op: 'admit', idToken: idTok('U10'), app: 'tally' });
  ok(r.code === 503 && r.body.admitted === undefined, '시간 초과 503 — 막힘으로 바꾸지 않는다');
  f.fault.hang = ''; f.fault.lie = 'db_allow/U11';
  r = await call(api, { op: 'approve', app: 'tally', uid: 'U11', act: 'ok', tokens: ['OWNERTOKEN'] });
  ok(r.code === 500 && /되읽기/.test(r.body.why), '되읽기 불일치 500');
  f.fault.lie = '';
  const raw = mk({});
  let threw = '';
  try { await raw.api.rest('PUT', 'x'); } catch (e) { threw = e.message; }
  ok(/몸통 없음/.test(threw) && raw.f.calls.length === 0, 'PUT 몸통 없으면 보내지 않는다(Firebase 는 400)');
  ok(f.calls.every((c) => c.m === 'GET' || c.m === 'DELETE' || c.body !== undefined), 'PUT·PATCH 는 늘 몸통을 싣는다');

  console.log('[5] 비밀번호 창구 — 신뢰 기기는 바꾼 비번으로 한 번(검수사 13:54)');
  {
    const G2 = require(path.join(root, 'server/claude-proxy/guard.js'));
    const salt = 's1'; const sha = (x) => crypto.createHash('sha256').update(x).digest('hex');
    let gtree = { admins: { 김성일: { pwHash: sha(`${salt}::new-pw`), salt, pwAt: now0 - 1000, devices: { OLDDEV0001: { label: '폰', addedAt: 1 } } } } };
    const patches = [];
    let nid = 0, gnow = now0;
    const setPath = (obj, p, v) => { const ks = p.split('/'); let o = obj; for (const k of ks.slice(0, -1)) { o[k] = o[k] && typeof o[k] === 'object' ? o[k] : {}; o = o[k]; } if (v === null) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = v; };
    const gd = G2.makeGuard({ dbGet: async (p) => (p === 'admin_guard' ? JSON.parse(JSON.stringify(gtree)) : null), dbPatch: async (p, body) => { patches.push(body); for (const [k, v] of Object.entries(body)) setPath(gtree, k, v); return true; },
      now: () => gnow, newDevId: () => `NEWDEV000${++nid}`, verifyOwner: async (g) => (g === 'GOOGLE_OWNER' ? { ok: true } : { ok: false, why: '구글 로그인이 필요합니다' }) });
    //  5.57 — 소유자 이름 표를 싣는 시험은 주인 구글 토큰도 같이(주인 일은 구글로만 · 거절 갈래는 smoke_owner557)
    const gcall = async (body) => { const rr = fakeRes(); const b2 = (body.tokens || []).some((t) => gd.readToken(t) === '김성일') ? { ...body, gid: 'GOOGLE_OWNER' } : body; await gd.handle({ body: b2 }, rr); return rr.body; };
    let g1 = await gcall({ op: 'devtoken', name: '김성일', devId: 'OLDDEV0001' });
    ok(g1.ok === false, '비번 바꾼 뒤 옛 신뢰 기기 번호로 devtoken → 거부(맞힌 시각 없음)');
    g1 = await gcall({ op: 'get', devId: 'OLDDEV0001' });
    ok(!JSON.stringify(g1.guard).includes('OLDDEV0001'), '창구 읽기에도 옛 번호가 «이 기기»로 보이지 않는다(앱이 비밀번호를 묻는다)');
    g1 = await gcall({ op: 'patch', who: '김성일', devId: 'OLDDEV0001', patch: { 'admins/김성일/devices/X': { label: 'x' } } });
    ok(g1.ok === false, '옛 신뢰 기기 번호만으로는 바꾸기도 안 된다');
    g1 = await gcall({ op: 'verify', name: '김성일', pw: 'new-pw', devId: 'OLDDEV0001', cv: 556 });
    ok(g1.ok && g1.newDevId === 'NEWDEV0001' && gtree.admins.김성일.devices.OLDDEV0001.needPw === true && gtree.admins.김성일.devices.NEWDEV0001.okAt === now0, '바꾼 비번을 한 번 맞히면 — 새 기기 번호로 다시 적고 옛 번호 칸은 «재입력 필요»로 둔다(02d-10)');
    g1 = await gcall({ op: 'devtoken', name: '김성일', devId: 'NEWDEV0001' });
    ok(g1.ok === true && !!g1.token, '한 번 맞힌 뒤 새 번호로 devtoken → 허용');
    g1 = await gcall({ op: 'devtoken', name: '김성일', devId: 'OLDDEV0001' });
    ok(g1.ok === false, '옛 번호는 다시 쓰이지 않는다');
    const tk = (await gcall({ op: 'verify', name: '김성일', pw: 'new-pw' })).token;
    await gcall({ op: 'patch', tokens: [tk], patch: { 'admins/김성일/pwHash': sha(`${salt}::newer`) } });
    ok(gtree.admins.김성일.pwAt === now0, '비밀번호를 바꾸면 바꾼 시각(pwAt)을 적는다');
    gnow = now0 + 5000;
    await gcall({ op: 'patch', tokens: [tk], patch: { 'admins/김성일/pwHash': sha(`${salt}::newer`) } });
    g1 = await gcall({ op: 'devtoken', name: '김성일', devId: 'NEWDEV0001' });
    ok(g1.ok === false, '또 바꾸면(뒤 시각) 그 신뢰 기기도 다시 한 번 비밀번호');
    // 02d-1 — pwAt 이 없는 옛 칸은 종전처럼 신뢰
    gtree = { locks: { 이형출: { pwHash: sha(`${salt}::a`), salt, devices: { LEGACY0001: { label: '폰' } } } }, admins: { 최장욱: { pwHash: sha(`${salt}::b`), salt, devices: { LEGACY0001: { label: '폰' } } } } };
    g1 = await gcall({ op: 'devtoken', name: '이형출', devId: 'LEGACY0001' });
    ok(g1.ok === true, 'pwAt 없는 옛 신뢰 기기 — 종전처럼 devtoken 허용(비번을 바꾼 이름만 다시 묻는다)');
    g1 = await gcall({ op: 'get', devId: 'LEGACY0001' });
    ok(JSON.stringify(g1.guard.locks.이형출.devices).includes('LEGACY0001'), 'pwAt 없는 옛 칸 — 창구 읽기에서도 «이 기기»');
    // 02d-3 — 비번 첫 설정과 같은 요청에서 적은 기기는 곧바로 신뢰
    gtree = { admins: { 류청호: { grantedBy: '김성일' } } };
    g1 = await gcall({ op: 'patch', patch: { 'admins/류청호/pwHash': sha(`${salt}::c`), 'admins/류청호/salt': salt, 'admins/류청호/devices/FIRST00001': { label: '폰' } } });
    ok(g1.ok && gtree.admins.류청호.pwAt === gnow && gtree.admins.류청호.devices.FIRST00001.okAt === gnow, '첫 설정 — pwAt 과 그 기기 okAt 이 같은 시각');
    g1 = await gcall({ op: 'devtoken', name: '류청호', devId: 'FIRST00001' });
    ok(g1.ok === true, '비번 첫 설정·바꾸기와 같은 요청에서 등록한 기기 — 곧바로 신뢰(okAt ≥ pwAt)');
    // 02d-10 — 번호 다시 만들기: 같은 번호가 걸린 다른 이름 칸도 옮기고 옛 칸은 «재입력 필요»
    gtree = { pwHash: sha(`${salt}::own`), salt, pwAt: gnow - 10, devices: { SHARED0001: { label: '사무실', okAt: 1 } },
      admins: { 최장욱: { pwHash: sha(`${salt}::b`), salt, devices: { SHARED0001: { label: '사무실' } } } }, locks: { 이형출: { pwHash: sha(`${salt}::a`), salt, devices: { SHARED0001: { label: '사무실' } } } } };
    nid = 10;
    g1 = await gcall({ op: 'verify', name: '김성일', pw: 'own', devId: 'SHARED0001', cv: 556 });
    ok(g1.ok && g1.newDevId === 'NEWDEV00011' && gtree.devices.NEWDEV00011.okAt === gnow && gtree.admins.최장욱.devices.NEWDEV00011 && gtree.locks.이형출.devices.NEWDEV00011, '소유자가 바꾼 비번으로 맞히면 — 같은 옛 번호가 걸린 다른 이름 칸(관리자·잠금)도 새 번호로');
    ok(gtree.devices.SHARED0001.needPw === true && gtree.devices.SHARED0001.movedTo === 'NEWDEV00011', '맞힌 이름의 옛 칸은 지우지 않고 «재입력 필요»(needPw · movedTo)');
    ok(!gtree.admins.최장욱.devices.SHARED0001.needPw && !gtree.locks.이형출.devices.SHARED0001.needPw, '공용 기기 — 다른 이름 칸의 옛 번호는 «재입력 필요»로 바꾸지 않는다(02e-2)');
    g1 = await gcall({ op: 'devtoken', name: '최장욱', devId: 'SHARED0001' });
    ok(g1.ok === true, '공용 기기 — 다른 이름은 옛 번호로도 종전대로(옛 앱이 계속 씀)');
    g1 = await gcall({ op: 'devtoken', name: '김성일', devId: 'SHARED0001' });
    ok(g1.ok === false, '맞힌 이름은 옛 번호로 무비번 안 됨');
    g1 = await gcall({ op: 'verify', name: '김성일', pw: 'own', devId: 'SHARED0001' });
    ok(g1.ok && g1.newDevId === 'NEWDEV00011' && nid === 11, '옛 앱이 옛 번호로 비번을 다시 쳐도 번호를 또 만들지 않는다(옮긴 번호를 다시 알려 줌)');
    g1 = await gcall({ op: 'devtoken', name: '최장욱', devId: 'NEWDEV00011' });
    ok(g1.ok === true, '옮긴 다른 이름 칸 — 새 번호로는 종전대로(그 이름은 pwAt 없음)');
    g1 = await gcall({ op: 'get', devId: 'NEWDEV00011' });
    ok(!gtree.devices.SHARED0001 && gtree.admins.최장욱.devices.SHARED0001 && gtree.locks.이형출.devices.SHARED0001 && gtree.devices.NEWDEV00011, '새 앱이 새 번호로 오면 «재입력 필요» 옛 칸만 정리한다(다른 이름 옛 번호는 둠)');
    gtree = { admins: { 김성일: { pwHash: sha(`${salt}::own`), salt, pwAt: gnow - 10, devices: { OLDAPP0001: { label: '폰' } } } } };
    g1 = await gcall({ op: 'verify', name: '김성일', pw: 'own', devId: 'OLDAPP0001' });
    ok(g1.ok && !g1.newDevId && gtree.admins.김성일.devices.OLDAPP0001.okAt === gnow && nid === 11, '5.56 표식(cv) 없는 앱 — 번호를 다시 만들지 않고 맞힌 시각만(그 뒤 신뢰 · 02e-2)');
    ok(/op: 'verify', name, pw, cv: 556/.test(rd('src/guardApi.js')), '5.56 앱은 verify 에 cv:556 을 싣는다');
    gtree = { admins: { 김성일: { pwHash: sha(`${salt}::own`), salt, pwAt: gnow - 100, devices: { CHG0000001: { label: '폰', okAt: gnow - 50 } } } } };
    const ctk = (await gcall({ op: 'verify', name: '김성일', pw: 'own', devId: 'CHG0000001', cv: 556 })).token;
    gnow += 1000;
    g1 = await gcall({ op: 'patch', tokens: [ctk], devId: 'CHG0000001', patch: { 'admins/김성일/pwHash': sha(`${salt}::own2`), 'admins/김성일/salt': salt } });
    ok(g1.ok && gtree.admins.김성일.pwAt === gnow && gtree.admins.김성일.devices.CHG0000001.okAt === gnow, '비번 바꾸기(handleChangePw 꼴 — pwHash·salt 만) — 그 기기 okAt 도 같은 시각(02e-3)');
    g1 = await gcall({ op: 'devtoken', name: '김성일', devId: 'CHG0000001' });
    ok(g1.ok === true, '바꾼 그 기기는 곧바로 신뢰');
    // 02d-7 — 소유자 칸은 소유자 표로만
    gtree = { pwHash: sha(`${salt}::own`), salt, admins: { 최장욱: { pwHash: sha(`${salt}::b`), salt, grantedBy: '김성일' } }, locks: { 김성일: { pwHash: 'x', salt: 'y' }, 고종웅: { pwHash: 'x', salt: 'y' } } };
    const atk = (await gcall({ op: 'verify', name: '최장욱', pw: 'b' })).token;
    {   // 5.57-b(B6) — 자동 gid 포장 없이 소유자 이름 표만
      const otkRaw = (await gcall({ op: 'verify', name: '김성일', pw: 'own' })).token;
      const before = JSON.stringify(gtree);
      const rr = fakeRes(); await gd.handle({ body: { op: 'patch', tokens: [otkRaw], patch: { 'admins/류청호/grantedBy': '김성일' } } }, rr);
      ok(rr.body.ok === false && /구글 로그인이 필요합니다/.test(rr.body.why) && JSON.stringify(gtree) === before, '이름 표만(포장 없이) — 관리자 지정 거절 «구글 로그인이 필요합니다»');
    }
    for (const pp of ['pwHash', 'salt', 'devices/EVIL000001', 'admins/김성일/pwHash', 'admins/김성일', 'locks/김성일/pwHash', 'locks/김성일', 'recovery/김성일/hash', 'admins']) {
      const before = JSON.stringify(gtree);
      g1 = await gcall({ op: 'patch', tokens: [atk], patch: { [pp]: pp.includes('devices') ? { label: 'x' } : 'zz' } });
      ok(g1.ok === false && JSON.stringify(gtree) === before, `관리자 표로 소유자 칸 «${pp}» 바꾸기 — 거부`);
    }
    g1 = await gcall({ op: 'patch', tokens: [atk], patch: { 'locks/고종웅/pwHash': null } });
    ok(g1.ok === true, '관리자 표로 다른 사람 잠금은 종전대로');
    const otk = (await gcall({ op: 'verify', name: '김성일', pw: 'own' })).token;
    g1 = await gcall({ op: 'patch', tokens: [otk], patch: { 'locks/김성일/pwHash': null } });
    ok(g1.ok === true, '소유자 표로는 소유자 칸도 바뀐다');
    gtree = { pwHash: sha(`${salt}::own`), salt, admins: { 최장욱: { pwHash: sha(`${salt}::b`), salt, grantedBy: '김성일' } }, locks: { 이형출: { pwHash: sha(`${salt}::a`), salt } } };
    const ltk = (await gcall({ op: 'verify', name: '이형출', pw: 'a' })).token;
    const atk2 = (await gcall({ op: 'verify', name: '최장욱', pw: 'b' })).token;
    const otk2 = (await gcall({ op: 'verify', name: '김성일', pw: 'own' })).token;
    for (const [tkn, pp, v, want, why] of [
      [ltk, 'admins/이형출/pwHash', sha('x'), false, '관리자 아닌 이름 표로 admins/자기 칸 만들기(스스로 승격) — 거부(02e-4)'],
      [ltk, 'admins/이형출/grantedBy', '이형출', false, '관리자 아닌 이름 표로 grantedBy — 거부'],
      [ltk, 'locks/이형출/salt', 's2', true, '관리자 아닌 이름 표로 자기 잠금 칸 — 종전대로'],
      [atk2, 'admins/류청호/grantedBy', '최장욱', false, '관리자 표로 다른 관리자 칸 만들기(승격) — 거부'],
      [atk2, 'admins/최장욱/grantedBy', 'x', false, '관리자 표로 자기 부여 기록 고치기 — 거부'],
      [atk2, 'admins/최장욱/pwHash', sha('h2'), true, '관리자 표로 자기 비밀번호 — 종전대로'],
      [atk2, 'locks/이형출/pwHash', null, true, '관리자 표로 다른 사람 잠금 풀기 — 종전대로'],
      [otk2, 'admins/류청호/grantedBy', '김성일', true, '소유자 표로 관리자 승격 — 허용'],
      [atk2, 'admins/최장욱', null, true, '관리자 표로 자기 권한 내려놓기(통째 null) — 허용'],
    ]) {
      g1 = await gcall({ op: 'patch', tokens: [tkn], patch: { [pp]: v } });
      ok(!!g1.ok === want, why);
    }
    for (const bad of [' 이형출', '이형출 ', '이형\u200b출', '김성일\u200b', '김 성일', '\u0007x']) {
      g1 = await gcall({ op: 'patch', tokens: [otk2], patch: { [`locks/${bad}/pwHash`]: 'x' } });
      ok(g1.ok === false && !(gtree.locks || {})[bad], `이름 키 ${JSON.stringify(bad)} — 거부(02e-8)`);
    }
    g1 = await gcall({ op: 'patch', tokens: [otk2], patch: { 'locks/고종웅/pwHash': sha('x') } });
    ok(g1.ok === true, '보통 이름 키는 그대로');
    // 02f-1 — 이름 키는 허용 목록(한글 완성형·영문·숫자 1~20자)
    for (const bad of ['ㄱㄴ', '이형출!', 'a'.repeat(21), '김성일\u0301', 'Ａ', '이형.출']) {
      g1 = await gcall({ op: 'patch', tokens: [otk2], patch: { [`locks/${bad}/salt`]: 's9' } });
      ok(g1.ok === false, `허용 목록 밖 이름 키 ${JSON.stringify(bad)} — 거부(02f-1)`);
    }
    for (const good of ['클로드2', 'Kim', '가'.repeat(20)]) {
      g1 = await gcall({ op: 'patch', tokens: [otk2], patch: { [`locks/${good}/salt`]: 's9' } });
      ok(g1.ok === true, `허용 이름 키 ${good.length > 10 ? '가×20' : good}`);
    }
    ok(JSON.parse(rd('database.rules.json')).rules.db_req.$app.$uid.name['.validate'].includes('[가-힣a-zA-Z0-9]{1,20}') && /\[가-힣a-zA-Z0-9\]\{1,20\}/.test(rd('src/dbPass.js')), '규칙 초안·앱 요청서 이름도 같은 꼴(1~20자)');
    // 02f-2 — 가린 값 쓰기 거부 · 옛 꼴은 창구가 실제 값으로 옮김
    for (const [pp, v] of [['admins/김성일/pwHash', 'set'], ['admins/김성일/salt', 'x'], ['locks/고종웅/pwHash', 'zz'], ['pwHash', 'set']]) {
      g1 = await gcall({ op: 'patch', tokens: [otk2], patch: { [pp]: v } });
      ok(g1.ok === false && /가린 값/.test(g1.why), `가린 값 «${v}» 를 ${pp} 에 쓰기 — 거부`);
    }
    const OLDH = sha(`${salt}::own`);
    gtree = { pwHash: OLDH, salt, devices: { OWNDEV0001: { label: '사무실', okAt: 5 } } };
    const otk3 = (await gcall({ op: 'verify', name: '김성일', pw: 'own' })).token;
    g1 = await gcall({ op: 'patch', tokens: [otk3], patch: { 'admins/최원형/grantedBy': '김성일', 'admins/최원형/grantedAt': 1, 'admins/최원형/revoked': null } });
    const mo = (gtree.admins || {}).김성일 || {};
    ok(g1.ok && g1.migrated && mo.pwHash === OLDH && mo.salt === salt && mo.devices && mo.devices.OWNDEV0001 && mo.grantedBy === '(초기)' && mo.pwAt === undefined && gtree.admins.최원형, '옛 꼴에서 관리자 부여(handleGrantAdmin) — 창구가 실제 해시·솔트·신뢰 기기를 admins/소유자로 옮긴다(pwAt 안 찍음)');
    g1 = await gcall({ op: 'verify', name: '김성일', pw: 'own' });
    ok(g1.ok === true, '옮긴 뒤에도 소유자 비밀번호 그대로');
    gtree = { pwHash: OLDH, salt, devices: { OWNDEV0002: { label: '폰', okAt: 5 } } };
    const otk4 = (await gcall({ op: 'verify', name: '김성일', pw: 'own' })).token;
    const NEWH = sha(`s7::own9`);
    g1 = await gcall({ op: 'patch', tokens: [otk4], devId: 'OWNDEV0002', patch: { 'admins/김성일/pwHash': NEWH, 'admins/김성일/salt': 's7' } });
    const mo2 = gtree.admins.김성일;
    ok(g1.ok && mo2.pwHash === NEWH && mo2.salt === 's7' && mo2.devices.OWNDEV0002 && mo2.pwAt === gnow && mo2.devices.OWNDEV0002.okAt === gnow, '옛 꼴에서 소유자 비번 바꾸기(handleChangePw) — 새 해시는 그대로, 신뢰 기기는 옮기고 바꾼 그 기기는 곧바로 신뢰');
    const usa = rd('src/useStaffActions.js');
    ok(!/guardInfo\.pwHash,|guardInfo\.salt,/.test(usa) && !/\[`admins\/\$\{ADMIN_NAME\}\/pwHash`\]/.test(usa), '앱은 옛 꼴 옮기기에 가린 값(guardInfo.pwHash)을 보내지 않는다');
    // 02f-4 — 관리자가 소유자 몫을 누르면 화면 글
    gtree = { pwHash: OLDH, salt, admins: { 김성일: { pwHash: OLDH, salt }, 최장욱: { pwHash: sha(`${salt}::b`), salt, grantedBy: '김성일' } } };
    const atk3 = (await gcall({ op: 'verify', name: '최장욱', pw: 'b' })).token;
    g1 = await gcall({ op: 'patch', tokens: [atk3], patch: { 'admins/류청호/grantedBy': '최장욱' } });
    ok(g1.ok === false && g1.why === '이 일은 관리앱 주인(검수사)만 할 수 있습니다.', `관리자가 소유자 몫(관리자 부여) — «${g1.why}»`);
    ok(/tell\(guardLastWhy\(\) \|\| SAVE_FAIL\)/.test(usa) && /export function guardLastWhy\(\)/.test(rd('src/guardApi.js')), '관리앱 — 거절 까닭을 화면 글로(부여·회수·퇴사)');
    ok(/newDevId/.test(rd('src/guardApi.js')) && /localStorage\.setItem\(DEVICE_KEY, j\.newDevId\)/.test(rd('src/guardApi.js')), '앱 — 창구가 준 새 기기 번호로 gm_admin_device_id_v1 을 바꾼다');
  }

  console.log('[6] 앱 쪽 dbPass.js');
  const esb = require(path.join(root, 'node_modules/esbuild'));
  const out = esb.buildSync({ entryPoints: [path.join(root, 'src/dbPass.js')], bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'error' });
  const mod = { exports: {} }; new Function('module', 'exports', 'require', out.outputFiles[0].text)(mod, mod.exports, require);
  const P = mod.exports;
  ok(P.DB_GATE_ENFORCE === true, '잠근 판(5.56-01) — DB_GATE_ENFORCE=true');
  const tok = idTok('APPU1');
  P.setDbToken(tok);
  const DBU = 'https://greenmarinetally-default-rtdb.asia-southeast1.firebasedatabase.app';
  ok(P.withDbAuth(`${DBU}/voyages/X.json?shallow=true`).includes('auth=' + tok) && P.withDbAuth('https://example.com/a.json') === 'https://example.com/a.json', 'DB 주소에만 auth= 를 붙인다');
  ok(P.withDbAuth(`${DBU}/a.json?access_token=Z`) === `${DBU}/a.json?access_token=Z`, '이미 토큰이 있는 주소는 그대로');
  P.setDbToken(idTok('APPU1', { exp: Math.floor(Date.now() / 1000) + 60 }));
  ok(P.dbTokenNow() === '', '만료 2분 안쪽 토큰은 붙이지 않는다');
  P.setDbToken(tok);
  const seen = [];
  const win = { fetch: async (u) => { seen.push(String(u)); return /auth=/.test(String(u)) ? { status: 401, ok: false } : { status: 200, ok: true }; } };
  P.installDbFetchAuth(win);
  ok(P.installDbFetchAuth(win) === false, '두 번 감싸지 않는다');
  const r401 = await win.fetch(`${DBU}/x.json`);
  ok(r401.status === 401 && seen.length === 1 && /auth=/.test(seen[0]), '잠근 판 — 토큰 붙인 요청이 401 이면 토큰 없이 다시 보내지 않는다(그대로 401)');
  seen.length = 0;
  await win.fetch('https://claude-proxy-981192728666.asia-northeast3.run.app/admit', { method: 'POST' });
  ok(seen.length === 1 && !/auth=/.test(seen[0]), '창구·다른 주소에는 토큰을 안 붙인다');
  // 창구 답 셋
  const ask = (resp) => P.askAdmit({ app: 'tally', dev: 'tallyaaaa001', getToken: async () => tok, fetchImpl: async () => resp });
  const J = (status, body) => ({ ok: status < 300, status, json: async () => body });
  ok((await ask(J(200, { ok: true, admitted: true, how: 'seed', uid: 'APPU1' }))).state === 'ok', '창구 허락 → ok');
  ok((await ask(J(200, { ok: true, admitted: false, why: 'x' }))).state === 'blocked', '창구 막힘 → blocked');
  ok((await ask(J(403, { type: 'error', error: { message: '허용되지 않은 모델 undefined' } }))).state === 'error', '옛 창구(/admit 을 클로드 길로 받아 403) → 모름(막지 않음)');
  ok((await ask(J(404, null))).state === 'error' && (await ask(J(503, { ok: false, why: 'DB' }))).state === 'error', '404·503 → 모름');
  ok((await P.askAdmit({ app: 'tally', dev: 'x', getToken: async () => tok, fetchImpl: async () => { throw new Error('Failed to fetch'); } })).state === 'error', '끊김 → 모름');
  ok((await P.askAdmit({ app: 'tally', dev: 'x', getToken: async () => { throw Object.assign(new Error('x'), { code: 'auth/admin-restricted-operation' }); } })).why.startsWith('login:'), '익명 로그인 실패 → 모름(login)');
  const tmo = await P.askAdmit({ app: 'tally', dev: 'x', timeoutMs: 30, getToken: async () => tok, fetchImpl: (u, o) => new Promise((_, rej) => o.signal.addEventListener('abort', () => rej(Object.assign(new Error('abort'), { name: 'AbortError' })))) });
  ok(tmo.state === 'error' && tmo.why === 'timeout', '창구 무응답 — 시간 초과로 끊고 모름');
  // startDbPass — 실패만 기록 · 6시간 기억
  const mem = {}; const storage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
  const logs = []; let asks = 0;
  P._resetDbPassForTest(); P.setDbToken(tok);
  const base = { app: 'tally', dev: 'tallyaaaa001', v: 'TallyOne 5.56', getToken: async () => tok, storage, log: async (row) => { logs.push(row); } };
  let st = await P.startDbPass({ ...base, fetchImpl: async () => { asks++; return J(403, { type: 'error' }); } });
  ok(st.state === 'error' && logs.length === 1 && logs[0].t === 'admitFail' && logs[0].d === 'tallyaaaa001' && logs[0].app === 'tally', `모름은 접속 기록에 admitFail 한 줄 — ${JSON.stringify(logs[0])}`);
  P._resetDbPassForTest(); P.setDbToken(tok); logs.length = 0;
  st = await P.startDbPass({ ...base, fetchImpl: async () => { asks++; return J(200, { ok: true, admitted: false }); } });
  ok(st.state === 'blocked' && logs.length === 0, '막힘은 앱이 적지 않는다(창구가 적는다)');
  P._resetDbPassForTest(); P.setDbToken(tok);
  st = await P.startDbPass({ ...base, fetchImpl: async () => { asks++; return J(200, { ok: true, admitted: true, uid: 'APPU1', how: 'seed' }); } });
  const a0 = asks;
  P._resetDbPassForTest(); P.setDbToken(tok);
  st = await P.startDbPass({ ...base, fetchImpl: async () => { asks++; return J(200, { ok: true, admitted: false }); } });
  ok(st.state === 'ok' && asks === a0, '허락받은 같은 uid·기기·앱은 6시간 안에 다시 묻지 않는다');
  P._resetDbPassForTest(); P.setDbToken(tok);
  st = await P.startDbPass({ ...base, fetchImpl: async () => { asks++; return J(200, { ok: true, admitted: false }); } }, true);
  ok(st.state === 'blocked' && asks === a0 + 1 && !mem.dbPassOk, '다시 묻기(force)는 창구에 묻고, 막히면 저장된 허락을 지운다');
  // REST 익명 로그인 — 새로 고침 열쇠로 같은 uid
  P._resetDbPassForTest();
  const am = {}; const ast = { getItem: (k) => am[k] || null, setItem: (k, v) => { am[k] = v; } };
  const rc = [];
  const src = P.restAnonSource({ apiKey: 'K', storage: ast, fetchImpl: async (u, o) => { rc.push(u); if (/signUp/.test(u)) return J(200, { idToken: idTok('ANON1'), refreshToken: 'R1', localId: 'ANON1' }); return J(200, { id_token: idTok('ANON1'), refresh_token: 'R2', user_id: 'ANON1' }); } });
  await src(false);
  ok(/accounts:signUp\?key=K/.test(rc[0]) && JSON.parse(am.gmDbPassAnon).refresh === 'R1' && P.dbPassUid() === 'ANON1', '처음 — signUp · 열쇠 저장');
  P._resetDbPassForTest();
  await src(false);
  ok(/securetoken\.googleapis\.com\/v1\/token\?key=K/.test(rc[1]) && rc.length === 2 && P.dbPassUid() === 'ANON1', '다음 — 저장된 열쇠로 새 토큰(같은 uid · 새 계정 안 만듦)');
  const src2 = P.restAnonSource({ apiKey: 'K', storage: ast, fetchImpl: async () => { throw new Error('Failed to fetch'); } });
  P._resetDbPassForTest();
  let e2 = ''; try { await src2(false); } catch (e) { e2 = e.message; }
  ok(/Failed to fetch/.test(e2) && JSON.parse(am.gmDbPassAnon).refresh === 'R2', '신호 없음 — 새 계정을 만들지 않고 실패를 올린다(열쇠 지킴)');

  console.log('[6b] 앱 쪽 — 보내는 것 · 사용 요청서 · 실패 기록 하루 한 번 · P1 다시 걸기 · P2 낡은 토큰');
  {
    const m2 = {}; const st2 = { getItem: (k) => (k in m2 ? m2[k] : null), setItem: (k, v) => { m2[k] = String(v); }, removeItem: (k) => { delete m2[k]; } };
    P._resetDbPassForTest(); P.setDbToken(tok);
    let sentBody = null;
    await P.startDbPass({ app: 'cone', dev: 'keydev000001', tokens: ['OWNERTOKEN'], getToken: async () => tok, storage: st2, fetchImpl: async (u, o) => { sentBody = JSON.parse(o.body); return J(200, { ok: true, admitted: true, uid: 'APPU1' }); } }, true);
    ok(sentBody && sentBody.op === 'admit' && sentBody.app === 'cone' && sentBody.tokens[0] === 'OWNERTOKEN' && !('dev' in sentBody) && !('key' in sentBody) && !('adminDev' in sentBody), '창구에는 토큰·앱·이름 표만 — 기기 번호·열쇠·신뢰 기기 값은 보내지 않는다');
    const rq = P.buildDbReq({ app: 'tally', name: '박새사람', memo: ' 꾸준히  씁니다 ', dev: 'tt98jeqb7ued', ver: 'TallyOne 5.56' }, 77);
    ok(rq.ok && rq.rec.st === 'wait' && rq.rec.memo === '꾸준히 씁니다' && rq.rec.dev === 'tt98jeqb7ued' && rq.rec.at === 77, '사용 요청서 모양 — 이름·말·기기 번호(참고)·앱');
    ok(!P.buildDbReq({ app: 'tally', name: '' }).ok && !P.buildDbReq({ app: 'xx' }).ok && P.buildDbReq({ app: 'cone' }).ok, '검수앱은 이름 필수 · 콘앱은 없어도 됨 · 앱 종류');
    P._resetDbPassForTest(); P.setDbToken(tok);
    const put = []; const dbm = {};
    const rf = async (u, o = {}) => { const k = String(u).split('?')[0]; put.push([o.method || 'GET', k]); if (o.method === 'PUT') { const bd = JSON.parse(o.body); if (bd.at && bd.at['.sv'] === 'timestamp') bd.at = Date.now(); dbm[k] = bd; return J(200, dbm[k]); } if (o.method === 'POST') return J(200, { name: 'x' }); return J(200, dbm[k] || null); };
    const sr = await P.sendDbReq({ app: 'cone', memo: 'm', dev: 'tt98jeqb7ued' }, rf);
    ok(sr.ok && put[0][0] === 'PUT' && /\/db_req\/cone\/APPU1\.json$/.test(put[0][1]) && put[1][0] === 'GET' && put[2][0] === 'PUT' && /\/db_req_log\/APPU1\/l[0-4]\.json$/.test(put[2][1]) && P.DB_REQ_LOG_SLOTS === 5 && /'\.sv': 'timestamp'/.test(rd('src/dbPass.js')), `요청서 — 자기 uid 칸에 PUT · 되읽기 · 자기 uid 아래 기록 줄 — ${JSON.stringify(put)}`);
    const sr2 = await P.sendDbReq({ app: 'cone' }, async (u, o = {}) => (o.method === 'PUT' ? J(200, {}) : J(200, { at: 1, st: 'wait' })));
    ok(!sr2.ok && /되읽은 값/.test(sr2.reason), '되읽기가 다르면 실패를 알린다');
    const lg = [];
    for (let k = 0; k < 3; k++) { P._resetDbPassForTest(); P.setDbToken(tok); await P.startDbPass({ app: 'cone', dev: 'keydev000001', getToken: async () => tok, storage: st2, log: async (x) => lg.push(x), fetchImpl: async () => J(503, { ok: false }) }, true); }
    ok(lg.length === 1, `모름(admitFail) 기록은 기기·앱마다 하루 한 번 — ${lg.length}`);
    // P1
    P._resetDbPassForTest();
    let reAsk = 0; P.setDbReAdmit(() => { reAsk++; return P.startDbPass({ app: 'tally', dev: 'x1234567', getToken: async () => tok, fetchImpl: async () => J(200, { ok: true, admitted: true }) }, true); });
    let called = 0; const off1 = P.afterDbPassOk(() => { called++; });
    await wait(30);
    ok(reAsk === 1 && called === 1, 'P1 — 거절된 구독은 출입증을 다시 받고, 받으면 다시 건다(한 번)');
    off1();
    ok(P.isDeniedErr({ code: 'PERMISSION_DENIED' }) && P.isDeniedErr(new Error('permission_denied at /x')) && !P.isDeniedErr(new Error('network')), 'P1 — 거절 판정');
    const stubF = path.join(require('os').tmpdir(), `_dbpass556_fbdb_${process.pid}.js`);
    fs.writeFileSync(stubF, 'export const onValue = (q, cb, err) => { globalThis.__subs.push({ q, cb, err }); return () => { globalThis.__unsubs++; }; };');
    const onv = esb.buildSync({ entryPoints: [path.join(root, 'src/dbOnValue.js')], bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'error', alias: { 'firebase/database': stubF } });
    fs.unlinkSync(stubF);
    globalThis.__subs = []; globalThis.__unsubs = 0;
    const om = { exports: {} }; new Function('module', 'exports', 'require', onv.outputFiles[0].text)(om, om.exports, require);
    const got = [];
    const un = om.exports.onValue('Q', (v) => got.push(v), () => got.push('err'));
    globalThis.__subs[0].err({ code: 'PERMISSION_DENIED' });
    await wait(30);
    ok(globalThis.__subs.length === 1, 'P1 — 출입증이 아직이면 다시 걸지 않는다(기다림)');
    un();
    ok(globalThis.__unsubs === 1, 'P1 — 풀기는 그대로 먹는다');
    // 5.58-05 — 거절된 구독이 «허락됨» 신호만 기다리다 멈추지 않게(검수사 2026-12-18 18:36 «항차 불러오는 중»)
    globalThis.__subs = []; globalThis.__unsubs = 0;
    ok(JSON.stringify(om.exports.DENIED_RETRY_MS) === '[5000,10000,20000,40000,60000]', '5.58-05 — 다시 거는 간격 5·10·20·40·60초');
    const un2 = om.exports.onValue('Q2', () => {});
    globalThis.__subs[0].err({ code: 'PERMISSION_DENIED' });
    ok(om.exports.deniedSubCount() === 1, '5.58-05 — 거절된 구독은 기다림 목록에 오른다');
    ok(om.exports.retryDeniedSubs() === 1 && globalThis.__subs.length === 2 && om.exports.deniedSubCount() === 0, '5.58-05 — «데이터 새로고침»(retryDeniedSubs)은 거절된 구독을 지금 다시 건다');
    globalThis.__subs[1].err({ code: 'PERMISSION_DENIED' });   // 다시 걸어도 또 거절 — 출입증은 이미 «ok» 라 신호가 다시 오지 않는 자리(옛 판은 여기서 영영 멈춤)
    await wait(5300);
    ok(globalThis.__subs.length === 2, '5.58-05 — 두 번째 거절은 10초를 기다린다(5초에는 아직)');
    await wait(5000);
    ok(globalThis.__subs.length === 3, `5.58-05 — 허락됨 신호가 안 와도 시간이 차면 다시 건다(${globalThis.__subs.length - 2}번)`);
    globalThis.__subs[2].err({ code: 'PERMISSION_DENIED' });
    un2();
    ok(om.exports.deniedSubCount() === 0, '5.58-05 — 풀면 기다림도 거둔다');
    await wait(10300);
    ok(globalThis.__subs.length === 3, '5.58-05 — 푼 구독은 시간이 차도 다시 걸지 않는다');
    const un3 = om.exports.onValue('Q3', () => {}, () => {});
    globalThis.__subs[3].err(new Error('network'));
    ok(om.exports.deniedSubCount() === 0, '5.58-05 — 거절이 아닌 오류는 종전대로(기다림 목록에 안 오름)');
    un3();
    // P2
    P._resetDbPassForTest();
    P.setDbToken(idTok('OLDT', { exp: Math.floor(Date.now() / 1000) + 120 }));
    const fresh = idTok('NEWT');
    P.setDbTokenSource(async () => { P.setDbToken(fresh); return fresh; });
    const seen2 = []; const w2 = { fetch: async (u) => { seen2.push(String(u)); return { status: 200, ok: true }; } };
    P.installDbFetchAuth(w2);
    await w2.fetch(`${DBU}/a.json`);
    ok(seen2[0] && seen2[0].includes('auth=' + fresh), 'P2 — 낡은 토큰은 붙이기 전에 새로 받는다');
    P._resetDbPassForTest();
    let srcCalls = 0; P.setDbTokenSource(async () => { srcCalls++; return ''; });
    const w3 = { fetch: async () => ({ status: 200, ok: true }) }; P.installDbFetchAuth(w3); await w3.fetch(`${DBU}/b.json`);
    ok(srcCalls === 0, 'P2 — 처음 로그인 전(토큰 없음)에는 기다리지 않는다(1단계 무해)');
    P._resetDbPassForTest();
  }

  console.log('[7] 배포 순간 — 앞 판 코드');
  const { execSync } = require('child_process');
  const gshow = (f) => { try { return execSync(`git show HEAD:${f}`, { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { return ''; } };
  const prevUtils = gshow('src/utils.js');
  const prevVer = (prevUtils.match(/^export const APP_VERSION = '([^']+)'/m) || [])[1] || '';
  if (prevVer && !verGe(prevVer, '5.56')) {   // 5.57-01: 앞 판이 이미 출입증 판(5.56 이후)이면 비교하지 않는다
    const prevMain = gshow('src/main.jsx'), prevFb = gshow('src/firebase.js'), prevCone = gshow('public/cone.html');
    ok(!/admit|signInAnonymously|dbPass/.test(prevMain) && !/firebase\/auth/.test(prevFb) && !/DbPass|db-pass/.test(prevCone), `앞 판(${prevVer}) 앱·콘앱은 /admit·익명 로그인·토큰이 없다 — 규칙이 열려 있으니 배포 순간에도 그대로 돈다`);
  } else ok(true, '앞 판 비교 생략(HEAD 가 이미 5.56 이후 출입증 판이거나 git 없음)');
  ok(/if \(\(req\.path \|\| ''\) === '\/guard'\)[\s\S]{0,200}'\/admit'\) return admitApi\.handle/.test(rd('server/claude-proxy/index.js')), '창구 — /admit 길이 /guard 옆에(클로드 길보다 먼저)');
  ok((await ask(J(403, { type: 'error', error: { type: 'proxy_error', message: '허용되지 않은 모델 undefined' } }))).state === 'error', '새 앱 + 아직 안 올린 창구(옛 판) — 모름 · 앱은 그대로');

  console.log('[8] 콘앱 문지기(jsdom) — 1단계는 종전 판정(창구 답으로 막지 않음) · 잠근 판만 창구 답');
  const { JSDOM } = require(path.join(root, 'node_modules/jsdom'));
  const cone = rd('public/cone.html');
  const gm = cone.match(/<script>\n\/\/ ── ★ ConeOne 3\.07[\s\S]*?<\/script>/);
  const gate = gm ? gm[0].replace(/^<script>/, '').replace(/<\/script>$/, '') : '';
  async function runGate({ pass, resp, skip = false, enforce = false, passDelay = 0, myReq = null, lib = null }) {
    const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', { url: 'https://greenmarine26.github.io/greenmarinetally/cone.html', runScripts: 'outside-only' });
    const w = dom.window;
    w.localStorage.setItem('tallyAccessDev', 'tt98jeqb7ued');
    if (skip) w.localStorage.setItem('tallyAccessSkip', '1');
    const started = []; const fc = [];
    if (lib) w.TallyUseReq = lib;
    w.DbPass = { enforce, start: (o) => { started.push(o); return new Promise((res) => setTimeout(() => res(pass), passDelay)); }, recheck: () => Promise.resolve(pass), uid: () => 'CONEUID1', state: () => pass || {}, myReq: () => Promise.resolve(myReq), sendReq: () => Promise.resolve({ ok: true, rec: { at: 1, st: 'wait' } }) };
    w.fetch = (u) => { fc.push(String(u)); return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(resp) }); };
    w.console.warn = () => {};
    w.eval(gate);
    await wait(40 + passDelay);
    return { w, started, fc, state: w.__coneGate && w.__coneGate.state };
  }
  let g = await runGate({ pass: { state: 'blocked' }, resp: { at: 1 } });
  ok(g.state === 'ok' && g.started[0] && g.started[0].app === 'cone', '1단계 — 창구가 막힘이라 해도 cone_allow 칸이 있으면 연다(종전 판정 · 출입증은 받는다)');
  g = await runGate({ pass: { state: 'ok' }, resp: null });
  ok(g.state === 'blocked', '1단계 — 창구가 허락이라 해도 cone_allow 칸이 없으면 종전대로 막힌 화면');
  g = await runGate({ pass: { state: 'ok' }, resp: null, enforce: true });
  ok(g.state === 'ok' && !g.fc.some((u) => /cone_allow/.test(u)), '잠근 판 — 창구 허락이면 연다(cone_allow 를 읽지 않음)');
  g = await runGate({ pass: { state: 'blocked' }, resp: { at: 1 }, enforce: true });
  ok(g.state === 'blocked', '잠근 판 — 창구 막힘이면 cone_allow 칸이 있어도 막힌 화면(사용 요청서)');
  g = await runGate({ pass: { state: 'ok', exp: Date.now() + 50 }, resp: null, enforce: true });
  g.w.DbPass.recheck = () => Promise.resolve({ state: 'blocked' });
  await wait(2200);
  ok(g.w.__coneGate.state === 'blocked', '잠근 판 — 18시간 만료 시각에 다시 묻고 막힌 화면으로');
  g = await runGate({ pass: { state: 'ok' }, resp: null, skip: true });
  ok(g.state === 'owner' && g.started.length === 1, '소유자 기기 — 문지기는 종전대로 열고, 출입증은 받는다');
  {   // 02e-7 — 잠근 판: 만료된 승인(st ok · exp 지남 · 창구 expired)·거둔 칸은 요청서 없음 → 요청서 칸·보내기 단추
    const ur8 = esb.buildSync({ entryPoints: [path.join(root, 'src/useReq.js')], bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'error' });
    const um8 = { exports: {} }; new Function('module', 'exports', 'require', ur8.outputFiles[0].text)(um8, um8.exports, require);
    for (const [q, pass8, why] of [
      [{ app: 'cone', at: 1, st: 'ok', exp: Date.now() - 1000 }, { state: 'blocked', code: 'expired' }, 'st ok · exp 지남'],
      [{ app: 'cone', at: 1, st: 'ok' }, { state: 'blocked', code: 'expired' }, 'st ok · 창구 code expired'],
      [{ app: 'cone', at: 1, st: 'revoked' }, { state: 'blocked', code: 'not_approved' }, 'st revoked(거둠)'],
    ]) {
      g = await runGate({ pass: pass8, resp: null, enforce: true, myReq: q, lib: um8.exports });
      await wait(60);
      const R8 = g.w.__coneGate.req();
      ok(g.w.__coneGate.state === 'blocked' && R8.rec === null && !!g.w.document.querySelector('[data-usereq-form]') && !!g.w.document.querySelector('[data-usereq-send]'), `잠근 판 ${why} — 요청서 없음으로 보고 요청서 칸·보내기 단추`);
    }
    g = await runGate({ pass: { state: 'blocked', code: 'not_approved' }, resp: null, enforce: true, myReq: { app: 'cone', at: 1, st: 'wait' }, lib: um8.exports });
    await wait(60);
    ok(!!g.w.document.querySelector('[data-usereq-sent]') && !!g.w.document.querySelector('[data-usereq-recheck]'), '대기 중 — 보낸 화면에 [다시 확인]이 늘 있다(3.14 G16)');
    ok(/if\(\+\+pollN>70 && !lateWait\(\)\)\{ RQ\.stalled=true; renderReq\(\); return; \}/.test(cone) && /data-usereq-recheck="1"/.test(cone) && /rc\.onclick=function\(\)\{ if\(RQ\.stalled\)\{ RQ\.stalled=false; startPoll\(\); \}[^\n]*\n?[^\n]*pollOnce\(\)/.test(cone), '대기 확인이 멈춘 뒤 [다시 확인] — 다시 묻고 묻기를 다시 시작');
    const sc = rd('src/components/DbReqScreen.jsx');
    ok(/data-dbreq-recheck="1"/.test(sc) && /rec\.st === 'revoked' \|\| \(rec\.st === 'ok' && Number\(rec\.exp\) > 0 && Number\(rec\.exp\) <= Date\.now\(\)\)/.test(sc), '검수앱 잠근 판 요청서 화면도 같은 판정 · [다시 확인]');
  }
  ok(/window\.DbPass\.sendReq\(\{app:'cone',memo:RQ\.memo,dev:dev/.test(gate) && /window\.DbPass\.myReq\('cone'\)/.test(gate), '잠근 판 막힌 화면 — 요청서는 uid 칸(DbPass.sendReq) · 기기 번호는 참고로');

  console.log('[9] 연결 구조');
  const noCmt = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');
  const fb = noCmt(rd('src/firebase.js'));
  ok(!/guardAllow|_writeAllowList|fbSetTallyAllow|tally_allow/.test(fb), '자동 묶기·허락 목록 창구 길은 없앴다(firebase.js 는 onValue 한 줄 말고 앞 판 그대로)');
  ok(/import DbReqPanel from '\.\.\/components\/DbReqPanel\.jsx'/.test(rd('src/pages/OwnerPage.jsx')) && /<ConeAllowAsk by=\{inspector\} \/>\n\s*<DbReqPanel \/>/.test(rd('src/pages/OwnerPage.jsx')), '관리앱 «출입» — 접힌 한 줄(DB 출입 요청) 추가만(화면 구조 그대로)');
  ok(/dbReqCall\('reqList'\)/.test(rd('src/components/DbReqPanel.jsx')) && /dbReqCall\('approve', \{ app: q\.app, uid: q\.uid, act: a \}\)/.test(rd('src/components/DbReqPanel.jsx')) && /기록 이름/.test(rd('src/components/DbReqPanel.jsx')), '승인 화면 — 창구로 목록·승인 · 기록 이름을 나란히');
  ok(/import \{ onValue(, retryDeniedSubs)? \} from '\.\/dbOnValue\.js'/.test(rd('src/firebase.js')) && /import \{ onValue \} from '\.\/dbOnValue\.js'/.test(rd('src/shipPolicies.js')) && /import \{ onValue \} from '\.\.\/dbOnValue\.js'/.test(rd('src/components/WorkReportModal.jsx')) && allSrc('src').filter((p) => /import \{[^}]*\bonValue\b[^}]*\} from 'firebase\/database'/.test(rd(p))).join() === path.join('src', 'dbOnValue.js'), 'P1 — 실시간 구독은 전부 dbOnValue 한 벌(거절되면 출입증 뒤 다시)');
  {
    const ur = esb.buildSync({ entryPoints: [path.join(root, 'src/useReq.js')], bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'error' });
    const um = { exports: {} }; new Function('module', 'exports', 'require', ur.outputFiles[0].text)(um, um.exports, require);
    const L0 = um.exports.coneNoticeLines(false), L1 = um.exports.coneNoticeLines(true);
    ok(L0.length === 4 && L0[0] === '콘앱 사용 방식이 바뀌었습니다.' && /12월 14일 밤/.test(L0[1]) && L0[2] === '승인은 18시간이 기본입니다. 더 길게 쓰시려면 이름과 연락처를 함께 보내 주세요. 시간이 지나면 신청서를 다시 보내 주세요.' && /확인 후 열어 드리겠습니다\.$/.test(L0[3]), '콘앱 막힌 화면 맨 위 안내 — 검수사 글 그대로 네 줄(useReq.js 한 벌)');
    ok(L1[0] === '사용 승인 시간이 지났습니다.' && um.exports.coneNoticeLines(Date.UTC(2026, 11, 29, 3, 0))[0].endsWith('에 닫혔습니다.') && L1.slice(1).join() === L0.slice(1).join(), '만료로 다시 막힌 기기 — 첫 줄만 바뀐다(시간은 저마다 달라 «18시간» 대신 닫힌 때)');
    ok(um.exports.CONE_TTL_HOURS * 3600e3 === A.CONE_TTL_MS, '18시간 — 앱 글(CONE_TTL_HOURS)과 창구 판정(CONE_TTL_MS)이 같은 값');
    ok(/coneNoticeLines\(expired\)/.test(cone) && /DbPass\.state\(\)\.code==='expired'/.test(cone), '콘앱 막힌 화면이 안내를 그린다(만료 판정은 창구 답)');
    ok(/locked=enforced\(\)/.test(cone) && /var NL=\(locked&&U\.coneNoticeLines\)\?U\.coneNoticeLines\(expired\):\[\];/.test(cone), '안내 글은 잠근 판(enforced)에서만(02d-9)');
  }
  {
    const pn = rd('src/components/DbReqPanel.jsx'), sc = rd('src/components/DbReqScreen.jsx');
    ok(/요청서가 스스로 적은 기기인식번호 기준입니다 — 위조할 수 있으니 본인에게 확인한 뒤 승인하십시오\./.test(pn), '승인 화면 ✓ ★ 옆 — 위조 가능 안내 한 줄(02d-5)');
    ok(/setOwners\(Array\.isArray\(j\.owners\)/.test(pn) && /act\(\{ app: 'tally', uid: o\.uid \}, 'unowner'\)/.test(pn), '승인 화면 — 소유자로 묶인 uid 목록과 거두기(02d-6)');
    ok(/GoogleOwnerBar/.test(sc) && !/guardVerify\(OWNER_NAME, pw\)/.test(sc), '잠근 판 요청서 화면 — 5.57 «구글 계정으로 들어가기» 입구(비밀번호 소유자 묶기는 없앰 · 02d-6 대체)');
  }
  const writers = allSrc('src').filter((p) => /db_allow/.test(rd(p)) && /(set|update|remove|PUT|PATCH)\b[\s\S]{0,80}db_allow/.test(rd(p)));
  ok(writers.length === 0, `앱이 db_allow 를 쓰는 곳 없음(창구만) — ${writers}`);
  const main = rd('src/main.jsx');
  ok(main.indexOf('installUsageMeter(APP_VERSION)') < main.indexOf('startTallyDbPass(APP_VERSION)') && main.indexOf('startTallyDbPass(APP_VERSION)') < main.indexOf('createRoot'), '검수앱 — 사용량 측정 다음, 화면 전에 출입증');
  const sdk = rd('src/dbPassSdk.js') + '\n' + rd('src/tallyAuth.js');   // 5.57: auth 한 벌은 tallyAuth.js 로 꺼냈다(관리앱 구글 입구와 같이)
  ok(/initializeAuth\(app, \{ persistence: \[indexedDBLocalPersistence, browserLocalPersistence\] \}\)/.test(sdk) && /signInAnonymously/.test(sdk) && /installDbFetchAuth\(\)/.test(sdk), '검수앱 — SDK 익명 로그인(실시간 구독도 로그인된 채) · REST 토큰');
  const app = rd('src/App.jsx');
  ok(/DB_GATE_ENFORCE && dbPassSt === 'blocked'\) return <DbReqScreen/.test(app), '잠근 판에서만 — 승인 안 된 uid 는 사용 요청서 화면(1단계는 안 탄다)');
  ok(/sendDbReq\(\{ app: 'tally', name: nm, memo, dev: accessDeviceId\(\)/.test(rd('src/components/DbReqScreen.jsx')), '검수앱 사용 요청서 — 이름·말·기기 번호(참고) → uid 칸');
  ok(/keyOf\(e\.request\)/.test(rd('public/cone-sw.js')) && /searchParams\.delete\('auth'\)/.test(rd('public/cone-sw.js')), '콘앱 워커 — 저장 열쇠에서 토큰을 뺀다(캐시가 토큰마다 쌓이지 않게)');
  ok(/db-pass\.js/.test(rd('public/somi.html')) && /DbPass\.start\(\{ app: 'somi'/.test(rd('public/somi.html')), '폰 솜이 — 출입증(앱 somi)');
  ok(/src\/dbPass\.entry\.js --bundle --outfile=public\/db-pass\.js/.test(rd('build.sh')), 'build.sh 가 db-pass.js 를 묶는다');
  const rules = JSON.parse(rd('database.rules.json'));
  ok(rules.rules.haedongpaint && rules.rules.haedongpaint['.read'] === true && rules.rules.admin_guard['.read'] === false && rules.rules.db_allow['.write'] === false && rules.rules.db_req.$app.$uid['.write'].startsWith('auth != null && auth.uid === $uid') && rules.rules.db_req_log.$uid.$line['.write'].startsWith('auth != null && auth.uid === $uid'), '잠금 초안 — 해동페인트 그대로 · admin_guard 닫힘 · 출입증은 창구만 · 요청 칸·기록 줄은 자기 uid 아래만');
  ok(/^window\.__CONEV='ConeOne (3\.11-0[12]|3\.1[23456789](-\d\d)?)'/m.test(cone) && verGe(curVer(rd('src/utils.js')), '5.57'), '판 — TallyOne 5.57(-NN) · ConeOne 3.11-01(잠근 판 위)');
  ok((/^export const APP_NOTE = '(\[관리\] |5\.58-05 |5\.59 |5\.68 |5\.69 |5\.70 |5\.71 |5\.72 |5\.74 |5\.84(?:-\d\d)? |5\.85(?:-\d\d)? )/m.test(rd('src/utils.js')) || yearNote((rd('src/utils.js').match(/^export const APP_NOTE = '([^']*)'/m) || [])[1])), 'APP_NOTE — 출입증 판은 «[관리]»(소유자만 배너) · 5.58-05 멈춤 수리는 모두에게(검수원도 겪는다)');

  console.log(`\n${bad ? '⛔' : '✅'} DB 출입증 1단계 연막검사 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('⛔ 연막검사 실행 실패', e); process.exit(1); });
