// 5.57 연막검사 — 관리앱 독립: 주인 일은 «검수사 구글 계정» ID 토큰으로만(창구가 서명·aud·iss·exp·email_verified·email 확인). 실행 — node tools/smoke_owner557.cjs <repoRoot>
//   [1] 창구 admit.js — 소유자 묶기는 주인 구글 토큰으로만(비밀번호 표·다른 계정·만료·aud·위조·email_verified false·구글 아닌 로그인 거절)
//   [2] 창구 admit.js — 요청 목록·승인·거두기·소유자 묶음 거두기는 gid(주인 구글 토큰)로만 · 비밀번호 표만이면 «구글 로그인이 필요합니다»
//   [3] 창구 guard.js — 관리자 지정·회수·소유자 칸·복구 코드는 주인 구글 토큰으로만 · 관리자·잠금 이름 비밀번호는 종전대로 · 클로드 표 거절
//   [4] 낮은 틈 넷 — 옛 꼴 옮기기 pwAt · 객체 아닌 기기 칸 okAt · guardPatch 첫 줄 _lastWhy 비움 · 옛 꼴 소유자 신뢰 기기 지우기
//   [5] 앱 googleOwnerCore — 설치한 앱도 팝업(막히면 까닭 글 + 크롬 보조 단추) · 브라우저 팝업 막힘이면 redirect · 이미 쓰인 계정은 그 계정으로 · 돌아온 결과 없음·주인 아님은 화면 글
//   [6] 연결 구조(정적) — 주인 이메일 상수 한 곳 · index.js 가 guard 에 구글 확인 손을 넘김 · 앱이 gid 를 싣는다 · 입구 두 곳 · 배포 묶음 · 판·APP_NOTE
const { verGe, curVer, yearNote } = require('./verGe.cjs');   // 판 번호 견주기 한 벌
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const root = path.resolve(process.argv[2] || process.cwd());
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let n = 0, bad = 0;
const ok = (c, m) => { n++; console.log((c ? '  PASS ' : '  FAIL ') + m); if (!c) bad++; };
function allSrc(d) { return fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? allSrc(path.join(d, e.name)) : /\.(js|jsx|cjs|mjs)$/.test(e.name) ? [path.join(d, e.name)] : [])); }

// ── 가짜 구글 인증서·토큰 ──
const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const other = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const PEM = publicKey.export({ type: 'spki', format: 'pem' });
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const OWNER_EMAIL = 'yjkim1313@gmail.com';
function idTok(uid, over = {}, key = privateKey, kid = 'k1') {
  const now = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'RS256', kid, typ: 'JWT' });
  const p = b64({ iss: 'https://securetoken.google.com/greenmarinetally', aud: 'greenmarinetally', sub: uid, user_id: uid, iat: now - 10, exp: now + 3600, firebase: { sign_in_provider: 'anonymous' }, ...over });
  return `${h}.${p}.${crypto.sign('RSA-SHA256', Buffer.from(h + '.' + p), key).toString('base64url')}`;
}
const gClaims = (email = OWNER_EMAIL, extra = {}) => ({ email, email_verified: true, firebase: { sign_in_provider: 'google.com', identities: { 'google.com': ['10893'], email: [email] } }, ...extra });
const gTok = (uid, email, extra, key) => idTok(uid, gClaims(email, extra), key);
//  5.57-b(B1) — 실 RTDB 다중 경로 PATCH 는 한 몸통 안에서 조상·자손 경로가 겹치면 거절한다. 모든 창구 PATCH 몸통을 여기서 본다
const overlaps = [];
function chkOverlap(body, where) { const ks = Object.keys(body || {}); for (const a of ks) for (const b of ks) if (a !== b && b.startsWith(a + '/')) overlaps.push(`${where}: ${a} ⊃ ${b}`); }
const fakeRes = () => { const r = { code: 200, body: null }; r.status = (c) => { r.code = c; return r; }; r.json = (b) => { r.body = b; return r; }; return r; };

// ── 아주 작은 가짜 RTDB REST(GET·PATCH·DELETE · 질의는 무시하고 그 칸 통째) ──
function fakeDb(tree0) {
  let tree = JSON.parse(JSON.stringify(tree0 || {}));
  const writes = [];
  const at = (p) => p.split('/').filter(Boolean);
  const getP = (p) => at(p).reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), tree);
  const setP = (p, v) => { const ks = at(p); if (!ks.length) { tree = v || {}; return; } let o = tree; for (const k of ks.slice(0, -1)) { if (!o[k] || typeof o[k] !== 'object') o[k] = {}; o = o[k]; } if (v === null || v === undefined) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = v; };
  const f = async (url, o = {}) => {
    const u = new URL(url); const p = decodeURIComponent(u.pathname.replace(/\.json$/, ''));
    const m = o.method || 'GET';
    if (m === 'GET') { const v = getP(p); return { ok: true, status: 200, text: async () => JSON.stringify(v === undefined ? null : v), json: async () => (v === undefined ? null : v) }; }
    writes.push({ m, p, body: o.body });
    if (m === 'DELETE') setP(p, null);
    if (m === 'PATCH') chkOverlap(JSON.parse(o.body), 'admit ' + p);
    if (m === 'PATCH') for (const [k, v] of Object.entries(JSON.parse(o.body))) setP(`${p}/${k}`, v && typeof v === 'object' && v['.sv'] ? 1 : v);
    return { ok: true, status: 200, text: async () => o.body || 'null', json: async () => JSON.parse(o.body || 'null') };
  };
  f.tree = () => tree; f.writes = writes;
  return f;
}

(async () => {
  const A = require(path.join(root, 'server/claude-proxy/admit.js'));
  const G = require(path.join(root, 'server/claude-proxy/guard.js'));
  const now0 = Date.now();
  const mk = (tree) => {
    const f = fakeDb(tree);
    const api = A.makeAdmit({ access: async () => 'SA', fetch: f, readToken: (t) => (t === 'OWNERTOKEN' ? '김성일' : t === 'CTOKEN' ? '클로드' : null), getCerts: async () => ({ k1: PEM }), now: () => now0 });
    return { f, api };
  };
  const call = async (api, body) => { const r = fakeRes(); await api.handle({ body }, r); return r; };
  const NEED = '구글 로그인이 필요합니다';

  console.log('[1] 창구 admit — 소유자 묶기는 주인 구글 토큰으로만');
  ok(A.OWNER_GOOGLE_EMAIL === OWNER_EMAIL, `주인 구글 이메일 상수 — ${A.OWNER_GOOGLE_EMAIL}`);
  let { f, api } = mk({});
  let r = await call(api, { op: 'admit', idToken: idTok('ANON1'), app: 'tally', tokens: ['OWNERTOKEN'] });
  ok(r.body.admitted === false && !(f.tree().db_allow || {}).ANON1, '익명 토큰 + 관리앱 비밀번호 표 — 소유자로 묶지 않는다(막힘)');
  r = await call(api, { op: 'admit', idToken: gTok('GOWN1'), app: 'tally' });
  ok(r.body.admitted === true && r.body.how === 'owner' && f.tree().db_allow.GOWN1.owner === true && f.tree().db_allow.GOWN1.apps.cone && !f.tree().db_allow.GOWN1.exp, '주인 구글 토큰 — 그 uid 를 소유자 출입증으로(모든 앱 · 만료 없음)');
  r = await call(api, { op: 'admit', idToken: gTok('GOTH1', 'someone@gmail.com'), app: 'tally', tokens: ['OWNERTOKEN'] });
  ok(r.body.admitted === false && !(f.tree().db_allow || {}).GOTH1, '다른 구글 계정(+비밀번호 표) — 묶지 않는다');
  r = await call(api, { op: 'admit', idToken: gTok('GNV1', OWNER_EMAIL, { email_verified: false }), app: 'tally' });
  ok(r.body.admitted === false && !(f.tree().db_allow || {}).GNV1, 'email_verified false — 묶지 않는다');
  r = await call(api, { op: 'admit', idToken: idTok('GPW1', { email: OWNER_EMAIL, email_verified: true, firebase: { sign_in_provider: 'password', identities: { email: [OWNER_EMAIL] } } }), app: 'tally' });
  ok(r.body.admitted === false && !(f.tree().db_allow || {}).GPW1, '같은 이메일이라도 구글 계정 로그인이 아니면(이메일·비밀번호) — 묶지 않는다');
  r = await call(api, { op: 'admit', idToken: gTok('GEXP', OWNER_EMAIL, { exp: Math.floor(now0 / 1000) - 5 }), app: 'tally' });
  ok(r.code === 401 && !(f.tree().db_allow || {}).GEXP, '주인 구글 토큰이라도 만료 — 401');
  r = await call(api, { op: 'admit', idToken: gTok('GAUD', OWNER_EMAIL, { aud: 'other-project' }), app: 'tally' });
  ok(r.code === 401, 'aud 틀림 — 401');
  r = await call(api, { op: 'admit', idToken: gTok('GISS', OWNER_EMAIL, { iss: 'https://securetoken.google.com/other' }), app: 'tally' });
  ok(r.code === 401, 'iss 틀림 — 401');
  const forged = gTok('GFAKE', 'someone@gmail.com').split('.'); forged[1] = b64({ ...JSON.parse(Buffer.from(forged[1], 'base64url')), email: OWNER_EMAIL });
  r = await call(api, { op: 'admit', idToken: forged.join('.'), app: 'tally' });
  ok(r.code === 401 && !(f.tree().db_allow || {}).GFAKE, '몸통의 email 을 주인으로 바꾼 위조 토큰 — 401');
  r = await call(api, { op: 'admit', idToken: gTok('GKEY', OWNER_EMAIL, {}, other.privateKey), app: 'tally' });
  ok(r.code === 401, '다른 열쇠로 서명한 주인 토큰 — 401');

  console.log('[2] 창구 admit — 요청 목록·승인·거두기는 gid(주인 구글)로만');
  ({ f, api } = mk({ db_req: { tally: { UREQ1: { app: 'tally', name: '이형출', at: now0 - 5000, st: 'wait' } } }, db_allow: { OWNA: { owner: true, at: 1, apps: { tally: 1, cone: 1, somi: 1 } } } }));
  r = await call(api, { op: 'reqList', tokens: ['OWNERTOKEN'] });
  ok(r.code === 403 && r.body.why.includes(NEED), `목록 — 비밀번호 표만이면 403 «${r.body.why}»`);
  r = await call(api, { op: 'reqList', tokens: ['CTOKEN'] });
  ok(r.code === 403, '목록 — 클로드 표 403');
  r = await call(api, { op: 'reqList', tokens: ['OWNERTOKEN'], gid: gTok('GX', 'someone@gmail.com') });
  ok(r.code === 403 && /주인 계정이 아닙니다/.test(r.body.why), `목록 — 다른 구글 계정 403 «${r.body.why}»`);
  r = await call(api, { op: 'reqList', gid: gTok('GOWN1', OWNER_EMAIL, { exp: Math.floor(now0 / 1000) - 5 }) });
  ok(r.code === 403 && r.body.why.includes(NEED), '목록 — 만료된 주인 구글 토큰 403(다시 구글 로그인)');
  r = await call(api, { op: 'reqList', gid: gTok('GOWN1', OWNER_EMAIL, { email_verified: false }) });
  ok(r.code === 403, '목록 — email_verified false 403');
  r = await call(api, { op: 'reqList', gid: gTok('GOWN1') });
  ok(r.code === 200 && r.body.ok && r.body.rows.length === 1 && r.body.owners.length === 1, '목록 — 주인 구글 토큰이면 된다(비밀번호 표 없이도)');
  r = await call(api, { op: 'approve', app: 'tally', uid: 'UREQ1', act: 'ok', tokens: ['OWNERTOKEN'] });
  ok(r.code === 403 && !(f.tree().db_allow || {}).UREQ1, '승인 — 비밀번호 표만이면 403 · 출입증 안 생김');
  r = await call(api, { op: 'approve', app: 'tally', uid: 'UREQ1', act: 'ok', gid: gTok('GOWN1') });
  ok(r.code === 200 && f.tree().db_allow.UREQ1 && f.tree().db_allow.UREQ1.apps.tally, '승인 — 주인 구글 토큰으로 된다');
  r = await call(api, { op: 'approve', app: 'tally', uid: 'UREQ1', act: 'revoke', tokens: ['OWNERTOKEN'] });
  ok(r.code === 403 && f.tree().db_allow.UREQ1, '거두기 — 비밀번호 표만이면 403');
  r = await call(api, { op: 'approve', uid: 'OWNA', act: 'unowner', tokens: ['OWNERTOKEN'] });
  ok(r.code === 403 && f.tree().db_allow.OWNA, '소유자 묶음 거두기(unowner) — 비밀번호 표만이면 403');
  r = await call(api, { op: 'approve', uid: 'OWNA', act: 'unowner', gid: gTok('GOWN1') });
  ok(r.code === 200 && !f.tree().db_allow.OWNA, '소유자 묶음 거두기 — 주인 구글 토큰으로 된다');
  r = await call(api, { op: 'approve', app: 'tally', uid: 'UREQ1', act: 'revoke', gid: gTok('GOWN1') });
  ok(r.code === 200 && !f.tree().db_allow.UREQ1, '거두기 — 주인 구글 토큰으로 된다');
  const vo = await api.verifyOwner(gTok('GOWN1'));
  const vx = await api.verifyOwner('a.b.c');
  ok(vo.ok === true && vx.ok === false && typeof vx.why === 'string', '창구가 guard 에 넘기는 구글 확인 손(verifyOwner) — 주인만 ok');

  console.log('[3] 창구 guard — 주인 일은 주인 구글 토큰으로만');
  {
    const salt = 's1'; const sha = (x) => crypto.createHash('sha256').update(x).digest('hex');
    let gtree = {};
    const setPath = (obj, p, v) => { const ks = p.split('/'); let o = obj; for (const k of ks.slice(0, -1)) { o[k] = o[k] && typeof o[k] === 'object' ? o[k] : {}; o = o[k]; } if (v === null) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = v; };
    let gnow = now0;
    const gd = G.makeGuard({ dbGet: async (p) => (p === 'admin_guard' ? JSON.parse(JSON.stringify(gtree)) : null), dbPatch: async (p, body) => { chkOverlap(body, 'guard'); for (const [k, v] of Object.entries(body)) setPath(gtree, k, v); return true; },
      now: () => gnow, verifyOwner: api.verifyOwner });
    const gcall = async (body) => { const rr = fakeRes(); await gd.handle({ body }, rr); return rr.body; };
    const base = () => ({ admins: { 김성일: { pwHash: sha(`${salt}::own`), salt, devices: { OWNDEV0001: { label: '폰', okAt: 1 } } }, 최장욱: { pwHash: sha(`${salt}::b`), salt, grantedBy: '김성일' }, 송제욱: { pwHash: sha(`${salt}::d`), salt, grantedBy: '김성일' } },
      locks: { 이형출: { pwHash: sha(`${salt}::a`), salt }, 클로드: { pwHash: sha(`${salt}::c`), salt } }, recovery: {} });
    gtree = base();
    let g1 = await gcall({ op: 'verify', name: '김성일', pw: 'own' });
    ok(g1.ok && g1.token, '관리앱 비밀번호(소유자 이름) 확인은 그대로 된다(남겨 둠)');
    const otk = g1.token;
    const atk = (await gcall({ op: 'verify', name: '최장욱', pw: 'b' })).token;
    const ctk = (await gcall({ op: 'verify', name: '클로드', pw: 'c' })).token;
    const ltk = (await gcall({ op: 'verify', name: '이형출', pw: 'a' })).token;
    const GOK = gTok('GOWN1');
    const cases = [
      ['관리자 지정', { 'admins/류청호/grantedBy': '김성일', 'admins/류청호/grantedAt': 1 }],
      ['관리자 회수', { 'admins/최장욱/revoked': true }],
      ['퇴사(관리자 칸 지우기)', { 'admins/송제욱': null }],
      ['소유자 복구 코드', { 'recovery/김성일/hash': sha('x'), 'recovery/김성일/salt': 's' }],
      ['소유자 칸 부여 기록 고치기', { 'admins/김성일/grantedBy': 'x' }],
      ['옛 꼴 맨 위 비밀번호 칸', { pwHash: sha('zz'), salt: 's' }],
    ];
    for (const [what, patch] of cases) {
      gtree = base(); let before = JSON.stringify(gtree);
      g1 = await gcall({ op: 'patch', tokens: [otk], patch });
      ok(g1.ok === false && g1.why.includes(NEED) && JSON.stringify(gtree) === before, `${what} — 관리앱 비밀번호 표만이면 거절 «${g1.why}»`);
      g1 = await gcall({ op: 'patch', who: '김성일', devId: 'OWNDEV0001', patch });
      ok(g1.ok === false && JSON.stringify(gtree) === before, `${what} — 소유자 신뢰 기기만으로도 거절`);
      g1 = await gcall({ op: 'patch', tokens: [atk], patch });
      ok(g1.ok === false && JSON.stringify(gtree) === before, `${what} — 관리자 표 거절`);
      g1 = await gcall({ op: 'patch', tokens: [ctk], patch });
      ok(g1.ok === false && JSON.stringify(gtree) === before, `${what} — 클로드 표 거절`);
      g1 = await gcall({ op: 'patch', tokens: [otk], gid: gTok('GX', 'someone@gmail.com'), patch });
      ok(g1.ok === false && JSON.stringify(gtree) === before, `${what} — 다른 구글 계정 거절`);
      g1 = await gcall({ op: 'patch', tokens: [otk], gid: gTok('GOWN1', OWNER_EMAIL, { exp: Math.floor(now0 / 1000) - 5 }), patch });
      ok(g1.ok === false && JSON.stringify(gtree) === before, `${what} — 만료된 주인 구글 토큰 거절`);
      g1 = await gcall({ op: 'patch', tokens: [otk], gid: gTok('GOWN1', OWNER_EMAIL, { aud: 'x' }), patch });
      ok(g1.ok === false && JSON.stringify(gtree) === before, `${what} — aud 틀린 구글 토큰 거절`);
      g1 = await gcall({ op: 'patch', gid: GOK, patch });
      ok(g1.ok === true && JSON.stringify(gtree) !== before, `${what} — 주인 구글 토큰이면 된다`);
    }
    gtree = base();
    g1 = await gcall({ op: 'patch', tokens: [atk], patch: { 'admins/류청호/grantedBy': '최장욱' } });
    ok(g1.ok === false && g1.why === '이 일은 관리앱 주인(검수사)만 할 수 있습니다.', '관리자가 주인 일 — 종전 글 그대로');
    g1 = await gcall({ op: 'patch', tokens: [atk], patch: { 'admins/최장욱/pwHash': sha(`${salt}::b2`), 'admins/최장욱/salt': salt } });
    ok(g1.ok === true, '관리자 이름 비밀번호 — 자기 비밀번호 바꾸기 종전대로');
    g1 = await gcall({ op: 'patch', tokens: [ltk], patch: { 'locks/이형출/pwHash': sha(`${salt}::a2`), 'locks/이형출/salt': salt } });
    ok(g1.ok === true, '잠금 이름 비밀번호 — 자기 칸 종전대로');
    g1 = await gcall({ op: 'patch', tokens: [atk], patch: { 'locks/이형출/pwHash': null } });
    ok(g1.ok === true, '관리자 표로 다른 사람 잠금 풀기 — 종전대로(관리자 일)');
    g1 = await gcall({ op: 'patch', tokens: [otk], patch: { 'locks/클로드/pwHash': null } });
    ok(g1.ok === true, '관리앱 비밀번호 표는 관리자 일(잠금 풀기)만 — 주인 일은 아님');
    gtree = base();
    g1 = await gcall({ op: 'patch', tokens: [otk], devId: 'OWNDEV0001', patch: { 'admins/김성일/pwHash': sha(`${salt}::new`), 'admins/김성일/salt': salt } });
    ok(g1.ok === true && gtree.admins.김성일.pwHash === sha(`${salt}::new`), '소유자 이름 열기 — 자기 비밀번호 바꾸기는 이름 비밀번호로(각자 이름 열기 그대로)');
    g1 = await gcall({ op: 'patch', tokens: [otk], patch: { 'recovery/김성일/usedAt': now0 } });
    ok(g1.ok === true, '복구 코드로 들어온 소유자 — 쓴 코드 표시(usedAt · 지금 시각)는 된다(새 비밀번호를 정하는 길)');
    for (const [v, why] of [['5', '글자'], [now0 - 11 * 60e3, '11분 전'], [now0 + 11 * 60e3, '11분 뒤'], [{ x: 1 }, '객체']]) {   // B3
      g1 = await gcall({ op: 'patch', tokens: [otk], patch: { 'recovery/김성일/usedAt': v } });
      ok(g1.ok === false, `B3 쓴 코드 표시 usedAt 이 ${why}면 — 소유자 이름 표로는 거절(숫자 · 지금 ±10분만)`);
    }
    g1 = await gcall({ op: 'patch', tokens: [atk], patch: { 'admins/김성일/pwHash': sha('h') } });
    ok(g1.ok === false, '관리자 표로 소유자 비밀번호 — 거절');
  }

  console.log('[4] 낮은 틈 넷');
  {
    const salt = 's1'; const sha = (x) => crypto.createHash('sha256').update(x).digest('hex');
    let gtree = {};
    const setPath = (obj, p, v) => { const ks = p.split('/'); let o = obj; for (const k of ks.slice(0, -1)) { o[k] = o[k] && typeof o[k] === 'object' ? o[k] : {}; o = o[k]; } if (v === null) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = v; };
    let gnow = now0;
    const gd = G.makeGuard({ dbGet: async (p) => (p === 'admin_guard' ? JSON.parse(JSON.stringify(gtree)) : null), dbPatch: async (p, body) => { chkOverlap(body, 'guard'); for (const [k, v] of Object.entries(body)) setPath(gtree, k, v); return true; },
      now: () => gnow, verifyOwner: api.verifyOwner });
    const gcall = async (body) => { const rr = fakeRes(); await gd.handle({ body }, rr); return rr.body; };
    const GOK = gTok('GOWN1');
    const OLDH = sha(`${salt}::own`);
    gtree = { pwHash: OLDH, salt, pwAt: now0 - 500, devices: { OWNDEV0001: { label: '사무실', okAt: now0 - 100 } } };
    let g1 = await gcall({ op: 'patch', gid: GOK, patch: { 'admins/최원형/grantedBy': '김성일', 'admins/최원형/grantedAt': 1 } });
    ok(g1.ok && g1.migrated && gtree.admins.김성일.pwAt === now0 - 500 && gtree.admins.김성일.pwHash === OLDH, '① 옛 꼴 옮기기 — 맨 위 pwAt 도 admins/소유자로 옮긴다(바꾼 비번 신뢰 규칙이 이어짐)');
    gnow = now0 + 10;
    g1 = await gcall({ op: 'devtoken', name: '김성일', devId: 'OWNDEV0001' });
    ok(g1.ok === true, '  옮긴 뒤에도 그 신뢰 기기는 그대로 신뢰(okAt ≥ pwAt)');
    gtree = { admins: { 최장욱: { pwHash: sha(`${salt}::b`), salt, grantedBy: '김성일', devices: { PRIMDEV001: true } } } };
    const atk = (await gcall({ op: 'verify', name: '최장욱', pw: 'b' })).token;
    gnow = now0 + 20;
    g1 = await gcall({ op: 'patch', tokens: [atk], devId: 'PRIMDEV001', patch: { 'admins/최장욱/pwHash': sha(`${salt}::b2`), 'admins/최장욱/salt': salt } });
    const dv = gtree.admins.최장욱.devices.PRIMDEV001;
    ok(g1.ok && dv && typeof dv === 'object' && dv.okAt === gnow && gtree.admins.최장욱.pwAt === gnow, `② 비번 바꾼 기기 칸이 객체가 아니어도(true) okAt — ${JSON.stringify(dv)}`);
    g1 = await gcall({ op: 'devtoken', name: '최장욱', devId: 'PRIMDEV001' });
    ok(g1.ok === true, '  바꾼 그 기기는 곧바로 신뢰');
    const ga = rd('src/guardApi.js');
    const body = ga.slice(ga.indexOf('export async function guardPatch'));
    ok(/^export async function guardPatch\([^)]*\) \{\s*\n\s*_lastWhy = '';/.test(body), '③ guardPatch 첫 줄에서 _lastWhy 를 비운다(예외로 끝나도 옛 까닭이 남지 않게)');
    gtree = { pwHash: OLDH, salt, devices: { OWNDEV0001: { label: '사무실' }, OWNDEV0002: { label: '폰' } } };
    const masked = Object.keys((await gcall({ op: 'get', devId: 'ZZ' })).guard.devices).find((k) => k !== 'OWNDEV0002' && k.startsWith('h_'));
    const h1 = 'h_' + sha('dev:OWNDEV0001').slice(0, 16);
    g1 = await gcall({ op: 'patch', gid: GOK, patch: { [`admins/김성일/devices/${h1}`]: null } });
    ok(g1.ok && gtree.devices && !gtree.devices.OWNDEV0001 && gtree.devices.OWNDEV0002 && !!masked, `④ 옛 꼴에서 소유자 신뢰 기기 지우기(앱은 admins/소유자 꼴로 보냄) — 맨 위 칸에서 지운다 · 다른 기기는 그대로 — ${g1.why || ''}`);
  }

  console.log('[4b] B1 — 한 PATCH 안 경로 겹침 0(옛 꼴·새 꼴 · 비번 바꾸기·권한 주기·기기 지우기·기기 더하기)');
  {
    const salt = 's1'; const sha = (x) => crypto.createHash('sha256').update(x).digest('hex');
    let gtree = {};
    const setPath = (obj, p, v) => { const ks = p.split('/'); let o = obj; for (const k of ks.slice(0, -1)) { o[k] = o[k] && typeof o[k] === 'object' ? o[k] : {}; o = o[k]; } if (v === null) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = v; };
    const bodies = [];
    const gd = G.makeGuard({ dbGet: async (p) => (p === 'admin_guard' ? JSON.parse(JSON.stringify(gtree)) : null), dbPatch: async (p, body) => { bodies.push(body); chkOverlap(body, 'guard4b'); for (const [k, v] of Object.entries(body)) setPath(gtree, k, v); return true; },
      now: () => now0, verifyOwner: api.verifyOwner });
    const gcall = async (body) => { const rr = fakeRes(); await gd.handle({ body }, rr); return rr.body; };
    const GOK = gTok('GOWN1');
    const OLDH = sha(`${salt}::own`);
    const old = () => ({ pwHash: OLDH, salt, pwAt: now0 - 900, devices: { OWNDEV0001: { label: '사무실', okAt: now0 - 800 }, OWNDEV0002: true } });
    const nb = () => bodies.length;
    let k0;
    gtree = old(); k0 = nb();
    let g1 = await gcall({ op: 'patch', gid: GOK, devId: 'OWNDEV0001', patch: { 'admins/김성일/pwHash': sha(`${salt}::n1`), 'admins/김성일/salt': salt } });
    let d = (gtree.admins || {}).김성일 || {};
    ok(g1.ok && d.devices && d.devices.OWNDEV0001.okAt === now0 && d.devices.OWNDEV0001.label === '사무실' && d.devices.OWNDEV0002 === true && d.pwAt === now0 && bodies.slice(k0).every((b) => !Object.keys(b).some((a) => Object.keys(b).some((c) => c !== a && c.startsWith(a + '/')))), '옛 꼴·주인 구글로 비번 바꾸기 — 기기를 하나씩 펼쳐 옮기고 okAt 은 그 값 안에(겹침 없음)');
    gtree = old(); k0 = nb();
    const otk = (await gcall({ op: 'verify', name: '김성일', pw: 'own' })).token;
    g1 = await gcall({ op: 'patch', tokens: [otk], devId: 'OWNDEV0002', patch: { 'admins/김성일/pwHash': sha(`${salt}::n2`), 'admins/김성일/salt': salt } });
    d = (gtree.admins || {}).김성일 || {};
    ok(g1.ok && d.devices && typeof d.devices.OWNDEV0002 === 'object' && d.devices.OWNDEV0002.okAt === now0 && d.devices.OWNDEV0002.was === true && d.devices.OWNDEV0001.label === '사무실', '옛 꼴·소유자 이름 표로 비번 바꾸기(객체 아닌 기기 칸) — 옮기면서 {okAt, was}');
    gtree = old();
    g1 = await gcall({ op: 'patch', gid: GOK, patch: { 'admins/최원형/grantedBy': '김성일', 'admins/최원형/grantedAt': 1 } });
    ok(g1.ok && gtree.admins.김성일.devices.OWNDEV0001 && gtree.admins.최원형, '옛 꼴·권한 주기 — 옮기기와 함께(겹침 없음)');
    gtree = old();
    g1 = await gcall({ op: 'patch', gid: GOK, devId: 'OWNDEV0001', patch: { 'admins/김성일/pwHash': sha(`${salt}::n3`), 'admins/김성일/salt': salt, 'admins/김성일/devices/NEWDEV0009': { label: '새 폰' } } });
    d = gtree.admins.김성일;
    ok(g1.ok && d.devices.NEWDEV0009.okAt === now0 && d.devices.OWNDEV0001.okAt === now0 && d.devices.OWNDEV0002 === true, '옛 꼴·비번 바꾸며 새 기기 더하기 — 새 기기·바꾼 기기 모두 okAt');
    gtree = old();
    g1 = await gcall({ op: 'patch', gid: GOK, patch: { [`admins/김성일/devices/h_${sha('dev:OWNDEV0002').slice(0, 16)}`]: null } });
    ok(g1.ok && !gtree.devices.OWNDEV0002 && gtree.devices.OWNDEV0001, '옛 꼴·기기 지우기');
    gtree = { admins: { 김성일: { pwHash: OLDH, salt, devices: { A0000001: { label: 'a' } } }, 최장욱: { pwHash: sha(`${salt}::b`), salt, grantedBy: '김성일', devices: { B0000001: true } } } };
    const atk = (await gcall({ op: 'verify', name: '최장욱', pw: 'b' })).token;
    g1 = await gcall({ op: 'patch', tokens: [atk], devId: 'B0000001', patch: { 'admins/최장욱/pwHash': sha(`${salt}::b2`), 'admins/최장욱/salt': salt, 'admins/최장욱/devices/B0000002': { label: 'b2' } } });
    ok(g1.ok && gtree.admins.최장욱.devices.B0000001.okAt === now0 && gtree.admins.최장욱.devices.B0000002.okAt === now0, '새 꼴·관리자 비번 바꾸기 + 기기 더하기');
    g1 = await gcall({ op: 'patch', gid: GOK, patch: { 'admins/김성일/devices/A0000002': { label: 'x' }, 'admins/류청호/grantedBy': '김성일' } });
    ok(g1.ok, '새 꼴·기기 더하기 + 권한 주기');
    ok(G.flatNoOverlap && (() => { const f = G.flatNoOverlap({ 'a/b': { x: 1 }, 'a/b/okAt': 5, 'a/c': null, 'a/c/d': 1, e: 1 }); return Object.keys(f).sort().join() === 'a/b,a/c,e' && f['a/b'].x === 1 && f['a/b'].okAt === 5 && f['a/c'] === null && f.e === 1; })(), '겹침 펴기 손(flatNoOverlap) — 자손은 조상 값 안으로 · 지우는 조상 아래 자손은 버림');
  }

  console.log('[4c] B4 — 구글 공개키를 못 받으면 503 «구글 공개키를 받지 못했습니다»');
  {
    const fx = mk({});
    const api2 = A.makeAdmit({ access: async () => 'SA', fetch: async (u, o) => { if (/googleapis\.com\/robot/.test(String(u))) throw new Error('ENOTFOUND'); return fx.f(u, o); }, now: () => now0 });
    let r2 = await call(api2, { op: 'admit', idToken: gTok('GOWN1'), app: 'tally' });
    ok(r2.code === 503 && /구글 공개키를 받지 못했습니다/.test(r2.body.why), `admit — 인증서 받기 예외 503 «${r2.body.why}»`);
    r2 = await call(api2, { op: 'reqList', gid: gTok('GOWN1') });
    ok(r2.code === 503 && /구글 공개키를 받지 못했습니다/.test(r2.body.why), `목록 — 인증서 못 받음은 «구글 로그인이 필요합니다»가 아니라 503 «${r2.body.why}»`);
    const api3 = A.makeAdmit({ access: async () => 'SA', fetch: async () => ({ ok: false, status: 500, headers: { get: () => '' }, json: async () => ({}) }), now: () => now0 });
    r2 = await call(api3, { op: 'admit', idToken: idTok('U1'), app: 'tally' });
    ok(r2.code === 503 && /구글 공개키를 받지 못했습니다/.test(r2.body.why), '인증서 HTTP 500 도 503 같은 글');
  }

  console.log('[5] 앱 googleOwnerCore — 설치한 앱 팝업 · 팝업 막힘 · 실패 글');
  {
    const esb = require(path.join(root, 'node_modules/esbuild'));
    const out = esb.buildSync({ entryPoints: [path.join(root, 'src/googleOwnerCore.js')], bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'error' });
    const mod = { exports: {} }; new Function('module', 'exports', 'require', out.outputFiles[0].text)(mod, mod.exports, require);
    const C = mod.exports;
    const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m }; };
    const gUser = (email = OWNER_EMAIL) => ({ email, isAnonymous: false, providerData: [{ providerId: 'google.com', email }], getIdToken: async () => 'tok' });
    const anon = { isAnonymous: true, providerData: [], getIdToken: async () => 'atok' };
    const mkC = (o = {}) => {
      const log = [];
      const auth = { currentUser: o.cur === undefined ? anon : o.cur };
      const d = {
        getAuth: async () => auth, provider: () => ({ id: 'google' }), storage: o.storage || mem(), standalone: () => !!o.standalone, ios: () => !!o.ios,
        linkWithPopup: async () => { log.push('linkPopup'); if (o.hang) await o.hang; if (o.popupErr) throw Object.assign(new Error('x'), { code: o.popupErr }); auth.currentUser = gUser(o.email); return { user: auth.currentUser }; },
        signInWithPopup: async () => { log.push('signPopup'); auth.currentUser = gUser(o.email); return { user: auth.currentUser }; },
        linkWithRedirect: async () => { log.push('linkRedirect'); if (o.redirErr) throw Object.assign(new Error('x'), { code: o.redirErr }); },
        signInWithRedirect: async () => { log.push('signRedirect'); if (o.redirErr) throw Object.assign(new Error('x'), { code: o.redirErr }); },
        signInWithCredential: async (a, cred) => { log.push('cred:' + cred); auth.currentUser = gUser(o.email); return { user: auth.currentUser }; },
        getRedirectResult: async () => { log.push('result'); if (o.resultErr) throw Object.assign(new Error('x'), { code: o.resultErr }); return o.result === undefined ? null : o.result; },
        credentialFromError: (e) => (e && e.code === 'auth/credential-already-in-use' ? 'GCRED' : null),
        reAdmit: async () => { log.push('readmit'); return o.admit || { state: 'ok', how: 'owner' }; },
        openChrome: () => { log.push('chrome'); return o.chromeKind || 'android'; },
      };
      return { c: C.makeGoogleOwner(d), log, d, auth };
    };
    let x = mkC();
    let res = await x.c.signIn();
    ok(res.ok && x.log.join() === 'linkPopup,readmit' && res.email === OWNER_EMAIL, '브라우저 — 익명 uid 에 구글을 이어 붙인다(팝업) → 출입증 다시 청함 → 소유자');
    //  5.58-03 — 설치한 앱(안드로이드·컴퓨터)도 브라우저처럼 그 자리에서 구글 창(검수사 2026-12-18 «피씨처럼 링크타고 들어 가면 됩니다») · redirect 는 설치한 앱에서 절대 부르지 않는다
    const AUTHCALLS = /linkPopup|signPopup|linkRedirect|signRedirect|result|cred:/;
    x = mkC({ standalone: true });
    res = await x.c.signIn();
    ok(res.ok && x.log.join() === 'linkPopup,readmit' && res.email === OWNER_EMAIL && !x.c.state().chrome && !x.c.state().why, `5.58-03 설치한 앱 — 구글 창(팝업) 하나로 들어간다 · 크롬을 열지 않는다 — ${x.log.join()}`);
    x = mkC({ standalone: true, cur: null });
    res = await x.c.signIn();
    ok(res.ok && x.log.join() === 'signPopup,readmit', '5.58-03 설치한 앱 · 익명 로그인 전 — signInWithPopup');
    x = mkC({ standalone: true, popupErr: 'auth/credential-already-in-use' });
    res = await x.c.signIn();
    ok(res.ok && x.log.join() === 'linkPopup,cred:GCRED,readmit', '5.58-03 설치한 앱 · 컴퓨터에 이미 이어진 주인 계정 — 그 계정으로');
    for (const code of ['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/popup-closed-by-user', 'auth/network-request-failed']) {
      x = mkC({ standalone: true, popupErr: code });
      res = await x.c.signIn();
      const s1 = x.c.state();
      ok(!res.ok && !res.redirecting && x.log.join() === 'linkPopup' && !x.d.storage.getItem(C.GOOGLE_FLAG) && s1.chrome === true && !s1.busy && s1.why === `${C.googleWhy(code)} ${C.CHROME_HINT}` && !/로그인에 실패했습니다 \(/.test(s1.why), `5.58-03 설치한 앱 · ${code} — redirect·저절로 크롬 열기 없이 까닭 글 + 보조 단추 — «${s1.why}»`);
    }
    res = x.c.viaChrome();
    ok(res.chrome === true && x.log.join() === 'linkPopup,chrome' && /크롬/.test(x.c.state().note) && !x.c.state().why && !x.c.state().busy, `5.58-03 보조 단추 — 크롬 열기 하나 · 안내 글 — «${x.c.state().note}»`);
    {   // 결과가 안 돌아오는 창 — 기다리는 동안에도 보조 단추가 있고, 늦은 실패는 화면을 덮지 않고 늦은 성공은 받는다
      let go1; const hang = new Promise((q) => { go1 = q; });
      const o1 = { standalone: true, hang, popupErr: 'auth/cancelled-popup-request' };
      x = mkC(o1);
      const p1 = x.c.signIn(); await new Promise((q) => setTimeout(q, 5));
      ok(x.c.state().busy && x.c.state().chrome === true && x.c.state().note === C.WAIT_NOTE, '5.58-03 구글 창이 열린 채 — 기다리는 동안에도 보조 단추와 안내');
      x.c.viaChrome(); const n1 = x.c.state().note;
      ok(!x.c.state().busy && /크롬/.test(n1), '  보조 단추를 누르면 기다림이 풀린다');
      go1(); const r1 = await p1;
      ok(r1.stale === true && !x.c.state().why && x.c.state().note === n1, '  밀려난 시도의 늦은 실패는 화면을 덮지 않는다');
      let go2; const x2 = mkC({ standalone: true, hang: new Promise((q) => { go2 = q; }) });
      const p2 = x2.c.signIn(); await new Promise((q) => setTimeout(q, 5)); x2.c.viaChrome(); go2(); const r2 = await p2;
      ok(r2.ok && x2.c.state().ok === true && !x2.c.state().chrome && !x2.c.state().note, '  밀려난 시도의 늦은 성공은 받는다');
      const b3 = mkC({ hang: new Promise(() => {}) }); b3.c.signIn(); await new Promise((q) => setTimeout(q, 5));
      ok(b3.c.state().busy && !b3.c.state().chrome && !b3.c.state().note, '  브라우저 탭 — 기다리는 동안 보조 단추 없음');
    }
    for (const sa of [false, true]) {   // 주인 아닌 계정을 고른 뒤 — 다시 누르면 계정 고르는 창이 다시 뜬다
      const o3 = { standalone: sa, admit: { state: 'ok', how: 'approved' }, email: 'someone@gmail.com' };
      x = mkC(o3); await x.c.signIn();
      const s3 = x.c.state();
      o3.admit = { state: 'ok', how: 'owner' }; o3.email = OWNER_EMAIL;
      res = await x.c.signIn();
      ok(/주인 계정이 아닙니다/.test(s3.why) && !s3.chrome && res.ok && x.log.join() === 'linkPopup,readmit,signPopup,readmit', `주인 아닌 계정 뒤 다시 누름 — 계정 창이 다시 떠 주인 계정으로(${sa ? '설치한 앱' : '브라우저'}) — ${x.log.join()}`);
    }
    x = mkC({ standalone: true, ios: true, chromeKind: 'other' });
    res = await x.c.signIn();
    ok(res.chrome === true && !AUTHCALLS.test(x.log.join()) && x.log.join() === 'chrome' && /새 창/.test(x.c.state().note || ''), `아이폰 홈 화면 앱 — 종전대로 새 창 + 안내 — «${x.c.state().note}»`);
    x = mkC({ ios: true });
    res = await x.c.signIn();
    ok(res.ok && x.log.join() === 'linkPopup,readmit', '아이폰 브라우저 탭 — 종전대로 팝업');
    x = mkC({ popupErr: 'auth/popup-closed-by-user' });
    res = await x.c.signIn();
    ok(!res.ok && !x.c.state().chrome && res.why === C.googleWhy('auth/popup-closed-by-user'), '브라우저 탭 — 실패해도 크롬 보조 단추·안내 없음');
    x = mkC({ standalone: true, cur: gUser() });
    res = await x.c.signIn();
    ok(res.ok && x.log.join() === 'readmit', '5.57-02 홈 화면 앱이 이미 구글 사용자(크롬에서 들어간 뒤 다시 연 앱) — 창 없이 출입증만 다시');
    x = mkC({ popupErr: 'auth/popup-blocked' });
    res = await x.c.signIn();
    ok(res.redirecting && x.log.join() === 'linkPopup,signRedirect', '팝업이 막히면 redirect 로(signInWithRedirect)');
    x = mkC({ popupErr: 'auth/credential-already-in-use' });
    res = await x.c.signIn();
    ok(res.ok && x.log.join() === 'linkPopup,cred:GCRED,readmit', '이미 다른 기기에 이어진 구글 계정 — 그 계정으로 로그인(같은 소유자 uid)');
    x = mkC({ popupErr: 'auth/unauthorized-domain' });
    res = await x.c.signIn();
    ok(!res.ok && /도메인/.test(res.why) && x.c.state().why === res.why, `실패 까닭을 화면 글로 — «${res.why}»`);
    x = mkC({ admit: { state: 'ok', how: 'approved' }, email: 'someone@gmail.com' });
    res = await x.c.signIn();
    ok(!res.ok && /someone@gmail\.com/.test(res.why) && /주인 계정이 아닙니다/.test(res.why), `주인이 아닌 구글 계정 — «${res.why}»`);
    x = mkC({ admit: { state: 'error', why: 'timeout' } });
    res = await x.c.signIn();
    ok(!res.ok && /timeout/.test(res.why), '출입증 창구 응답 없음 — 까닭 글');
    const st = mem(); st.setItem(C.GOOGLE_FLAG, JSON.stringify({ at: Date.now() }));
    x = mkC({ storage: st, result: { user: gUser() } });
    res = await x.c.resume();
    ok(res && res.ok && x.log.join() === 'result,readmit' && !st.getItem(C.GOOGLE_FLAG), 'redirect 에서 돌아오면 결과를 받아 출입증 다시 청함 · 표식 지움');
    const st2 = mem(); st2.setItem(C.GOOGLE_FLAG, JSON.stringify({ at: Date.now() }));
    x = mkC({ storage: st2, result: null });
    res = await x.c.resume();
    ok(res && !res.ok && /결과를 받지 못했습니다/.test(res.why) && x.c.state().why, `redirect 결과가 없으면(홈 화면 앱 저장소 막힘 등) 화면 글 — «${res && res.why}»`);
    const st4 = mem(); st4.setItem(C.GOOGLE_FLAG, JSON.stringify({ at: Date.now() }));
    x = mkC({ storage: st4, result: null, standalone: true });
    res = await x.c.resume();
    ok(!x.log.some((l) => AUTHCALLS.test(l)) && !st4.getItem(C.GOOGLE_FLAG), `5.57-02 홈 화면 앱에서 앞 판 redirect 표식이 남아 있어도 getRedirectResult 를 부르지 않고 표식만 지운다 — ${x.log.join()}`);
    const iu = C.chromeIntentUrl();
    ok(iu === 'intent://greenmarine26.github.io/greenmarinetally/?owner=google#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent('https://greenmarine26.github.io/greenmarinetally/?owner=google') + ';end', `안드로이드 크롬 intent 주소 꼴 — ${iu}`);
    ok(C.ownerChromeUrl() === 'https://greenmarine26.github.io/greenmarinetally/?owner=google', '아이폰·그 밖 — 같은 주소 https(표식 ?owner=google)');
    ok(C.isAndroid({ navigator: { userAgent: 'Mozilla/5.0 (Linux; Android 14; SM-S918N) Chrome/131' } }) && !C.isAndroid({ navigator: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)' } }), '안드로이드 판정(userAgent)');
    ok(C.hasOwnerMark({ location: { search: '?owner=google' } }) && C.hasOwnerMark({ location: { search: '?a=1&owner=google' } }) && !C.hasOwnerMark({ location: { search: '' } }), '표식 ?owner=google 판정');
    ok(C.googleButtonLabel(true) === '새 창에서 구글 계정으로 들어가기' && C.googleButtonLabel(false) === '검수사 구글 계정으로 들어가기', '단추 글 — 아이폰 홈 화면 앱만 «새 창에서 …»');
    ok(C.isIos({ navigator: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)' } }) && C.isIos({ navigator: { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)', maxTouchPoints: 5 } }) && !C.isIos({ navigator: { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)', maxTouchPoints: 0 } }) && !C.isIos({ navigator: { userAgent: 'Mozilla/5.0 (Linux; Android 14; SM-S918N) Chrome/131', maxTouchPoints: 5 } }) && !C.isIos({ navigator: { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', maxTouchPoints: 10 } }), '아이폰·아이패드 판정');
    ok(C.markNotice({ location: { search: '?owner=google' }, matchMedia: () => ({ matches: false }), navigator: {} }) === '여기서 눌러 들어간 뒤 홈 화면 앱을 닫았다 다시 여세요.' && C.markNotice({ location: { search: '' }, matchMedia: () => ({ matches: false }), navigator: {} }) === '' && C.markNotice({ location: { search: '?owner=google' }, matchMedia: () => ({ matches: true }), navigator: {} }) === '', '표식 있는 크롬 탭에서만 안내 한 줄(홈 화면 앱·표식 없음은 없음)');
    const st3 = mem(); st3.setItem(C.GOOGLE_FLAG, JSON.stringify({ at: Date.now() }));
    x = mkC({ storage: st3, resultErr: 'auth/credential-already-in-use' });
    res = await x.c.resume();
    ok(res && res.ok && /cred:GCRED/.test(x.log.join()), 'redirect 결과가 «이미 쓰인 계정»이면 그 계정으로');
    x = mkC({});
    ok((await x.c.resume()) === null && x.log.length === 0, '표식이 없으면 redirect 결과를 묻지 않는다(팝업·redirect 코드를 싣지 않음)');
    x = mkC({ cur: gUser() });
    res = await x.c.signIn();
    ok(res.ok && x.log.join() === 'readmit', '이미 구글로 들어와 있으면 창을 띄우지 않고 출입증만 다시');
    {   // B2 — 구글에서 나가기
      const log = [];
      const auth = { currentUser: gUser() };
      const c2 = C.makeGoogleOwner({ getAuth: async () => auth, provider: () => ({}), storage: mem(), standalone: () => false,
        unowner: async (uid) => { log.push('unowner:' + uid); return { ok: true }; }, signOut: async () => { log.push('signOut'); auth.currentUser = null; },
        reAdmit: async () => { log.push('readmit'); return { state: 'blocked' }; } });
      auth.currentUser.uid = 'GUID1';
      res = await c2.signOut();
      ok(res.ok && log.join() === 'unowner:GUID1,signOut,readmit' && c2.state().ok === false && c2.state().email === '', '구글에서 나가기 — 그 uid 의 소유자 묶음을 창구로 거두고(unowner) → 로그아웃 → 새 익명 uid 로 출입증 다시');
      const log2 = [];
      const auth2 = { currentUser: Object.assign(gUser(), { uid: 'GUID2' }) };
      const c3 = C.makeGoogleOwner({ getAuth: async () => auth2, provider: () => ({}), storage: mem(), standalone: () => false,
        unowner: async () => { log2.push('unowner'); return { ok: false, why: '창구 응답 없음' }; }, signOut: async () => { log2.push('signOut'); auth2.currentUser = null; }, reAdmit: async () => ({ state: 'blocked' }) });
      res = await c3.signOut();
      ok(res.ok && log2.join() === 'unowner,signOut' && /창구 응답 없음/.test(c3.state().why), '묶음 거두기가 실패해도 로그아웃은 하고 까닭을 화면 글로');
    }
    ok(C.isStandalone({ matchMedia: () => ({ matches: true }), navigator: {} }) && C.isStandalone({ matchMedia: () => ({ matches: false }), navigator: { standalone: true } }) && !C.isStandalone({ matchMedia: () => ({ matches: false }), navigator: {} }), '홈 화면 앱 판정 — display-mode standalone · iOS navigator.standalone');
  }

  console.log('[7] 5.57-01 재현 — 실제 firebase/auth(브라우저판 · 가짜 fetch · 실 Firebase 에 닿지 않음)로 갈래마다 argument-error');
  {
    const esb = require(path.join(root, 'node_modules/esbuild'));
    const code = esb.buildSync({ entryPoints: [path.join(root, 'tools/smoke_owner557_fb_entry.js')], bundle: true, platform: 'browser', format: 'iife', globalName: 'FBX', write: false, logLevel: 'error' }).outputFiles[0].text;
    const { JSDOM, VirtualConsole } = require(path.join(root, 'node_modules/jsdom'));
    const vc = new VirtualConsole(); const navs = []; vc.on('jsdomError', (e) => navs.push(String(e && e.message)));
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://greenmarine26.github.io/greenmarinetally/', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc });
    const w = dom.window;
    w.Response = Response; w.Headers = Headers; w.Request = Request;
    const nowS = Math.floor(Date.now() / 1000);
    const ajwt = `${b64({ alg: 'RS256', kid: 'k' })}.${b64({ iss: 'https://securetoken.google.com/greenmarinetally', aud: 'greenmarinetally', sub: 'ANON1', user_id: 'ANON1', iat: nowS, exp: nowS + 3600, auth_time: nowS, firebase: { sign_in_provider: 'anonymous', identities: {} } })}.sig`;
    const hosts = [];
    w.fetch = async (u) => { hosts.push(new URL(String(u)).host); const body = /signUp/.test(u) ? { idToken: ajwt, refreshToken: 'R', expiresIn: '3600', localId: 'ANON1' } : /lookup/.test(u) ? { users: [{ localId: 'ANON1', providerUserInfo: [] }] } : /v1\/projects/.test(u) ? { authorizedDomains: ['greenmarine26.github.io'] } : {}; return new w.Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } }); };
    w.eval(code);
    const F = w.FBX;
    const a1 = F.make('r1');
    const u1 = (await F.signInAnonymously(a1)).user;
    let e1 = 'ok';
    try { await F.linkWithRedirect(u1, new F.GoogleAuthProvider(), F.browserPopupRedirectResolver); } catch (e) { e1 = e.code; }
    ok(e1 === 'auth/argument-error', `재현 ① 5.57 홈 화면 앱 길 — 익명 uid 에 linkWithRedirect(resolver 를 넘겨도) → ${e1}(Firebase 가 redirect 사용자를 resolver 없이 저장하려다 — initializeAuth 에 resolver 없음)`);
    const a3 = F.make('r3');
    let e3 = 'ok';
    try { const r3 = await F.getRedirectResult(a3, F.browserPopupRedirectResolver); e3 = r3 === null ? 'null' : 'result'; } catch (e) { e3 = e.code || e.message; }
    ok(e3 === 'null', `재현 ② 떠난 적 없는 getRedirectResult(resolver 넘김) → ${e3}(argument-error 아님)`);
    const a2 = F.make('r2');
    const p2 = F.signInWithRedirect(a2, new F.GoogleAuthProvider(), F.browserPopupRedirectResolver).then(() => 'ok', (e) => e.code || 'nocode:' + e.message);
    const r2 = await Promise.race([p2, new Promise((r) => setTimeout(() => r('떠나는 중'), 3000))]);
    ok(r2 === '떠나는 중' && navs.some((m) => /navigation/.test(m)), `재현 ③ 5.57-01 길 — signInWithRedirect(resolver 넘김)는 argument-error 없이 구글 쪽으로 떠난다 — ${r2}`);
    ok(hosts.every((h) => h === 'identitytoolkit.googleapis.com'), `재현은 가짜 fetch 로만(실 Firebase 에 안 닿음) — ${[...new Set(hosts)].join(',')}`);
    const go = rd('src/googleOwner.js'), core = rd('src/googleOwnerCore.js');
    ok(!/linkWithRedirect/.test(go.replace(/^\s*\/\/.*$/gm, '')) && !/d\.linkWithRedirect/.test(core), '앱 — linkWithRedirect 를 부르는 곳이 없다');
    ok(/getRedirectResult\(a, R\)/.test(go) && /signInWithRedirect\(a, p, R\)/.test(go) && /signInWithCredential\(a, c\)/.test(go), '앱 — getRedirectResult·signInWithRedirect 는 resolver 를 넘기고, signInWithCredential 은 resolver 가 필요 없다');
    dom.window.close();
  }

  console.log('[6] 연결 구조');
  const hits = allSrc('src').concat(allSrc('server/claude-proxy').filter((p) => !/deploy_bundle/.test(p))).filter((p) => rd(p).includes(OWNER_EMAIL));
  ok(hits.length === 1 && /server\/claude-proxy\/admit\.js$/.test(hits[0]) && /const OWNER_GOOGLE_EMAIL = 'yjkim1313@gmail\.com';/.test(rd('server/claude-proxy/admit.js')), `주인 구글 이메일은 상수 한 곳(OWNER_GOOGLE_EMAIL · 창구) — ${hits.join(', ')}`);
  const idx = rd('server/claude-proxy/index.js');
  ok(/verifyOwner: admitApi\.verifyOwner/.test(idx) && idx.indexOf('makeAdmit(') < idx.indexOf('makeGuard('), 'index.js — 출입증 창구의 구글 확인 손을 비밀번호 창구에 넘긴다(한 벌)');
  const gsrc = rd('server/claude-proxy/guard.js');
  ok(!/actors\.includes\(OWNER\)\) return true/.test(gsrc) && /gOwner/.test(gsrc), 'guard.js — 소유자 이름 표가 주인 일을 통과시키던 지름길이 없다');
  const asrc = rd('server/claude-proxy/admit.js');
  ok(!/readToken\(t\) === OWNER/.test(asrc), 'admit.js — 소유자 이름 표로 묶기·승인하던 길이 없다');
  const ga = rd('src/guardApi.js');
  ok(/gid: await gidNow\(\)/.test(ga.slice(ga.indexOf('export async function guardPatch'))) && /gid: await gidNow\(\)/.test(ga.slice(ga.indexOf('export async function dbReqCall'))), '앱 — 바꾸기·요청 목록·승인에 gid(구글 토큰)를 싣는다');
  const sdk = rd('src/dbPassSdk.js');
  ok(/setGoogleIdSource\(ownerGoogleIdToken\)/.test(sdk) && /GOOGLE_FLAG/.test(sdk) && /import\('\.\/googleOwner\.js'\)/.test(sdk), '검수앱 — 구글 토큰 손을 등록 · redirect 로 돌아왔을 때만 구글 손을 불러온다');
  const go = rd('src/googleOwner.js');
  ok(/browserPopupRedirectResolver/.test(go) && /signInWithRedirect/.test(go) && /getRedirectResult/.test(go) && /signInWithCredential/.test(go), 'googleOwner.js — 팝업·redirect(signInWithRedirect)·결과 받기·이미 쓰인 계정');
  const op = rd('src/pages/OwnerPage.jsx'), sc = rd('src/components/DbReqScreen.jsx'), bar = rd('src/components/GoogleOwnerBar.jsx');
  ok(/<GoogleOwnerBar/.test(op) && /검수사 구글 계정으로 들어가기/.test(bar) && /data-google-why/.test(bar), '관리앱 입구 — «검수사 구글 계정으로 들어가기» · 실패 까닭 칸');
  ok(/GoogleOwnerBar/.test(sc) && !/guardVerify\(OWNER_NAME/.test(sc), '잠근 판 요청서 화면 — 구글 계정 입구(비밀번호로 소유자 묶기 없음)');
  ok(!/firebase\/auth/.test(rd('src/dbPass.js')) && !/firebase\/auth/.test(rd('src/dbPass.entry.js')) && !/googleOwner/.test(rd('src/dbPass.entry.js')), '콘앱·솜이 번들(db-pass.js)은 구글 로그인 코드를 싣지 않는다');
  ok(/구글에서 나가기/.test(bar) && /googleOwner\.signOut\(\)/.test(bar) && /signOut\(a\)/.test(go) && /act: 'unowner'/.test(go), 'B2 관리앱 구글 줄 — «구글에서 나가기»(창구 unowner → signOut)');
  {
    const bar2 = rd('src/components/GoogleOwnerBar.jsx'), sc2 = rd('src/components/DbReqScreen.jsx'), go2 = rd('src/googleOwner.js');
    ok(/googleButtonLabel\(/.test(bar2) && /markNotice\(/.test(bar2) && /data-google-note/.test(bar2) && !/'G  검수사 구글 계정으로 들어가기'/.test(bar2), '5.57-02 구글 줄 — 단추 글·표식 안내·안내 칸은 판정 한 벌(googleOwnerCore)');
    ok(/hasOwnerMark\(/.test(sc2) && /data-dbreq-gtop/.test(sc2), '5.57-02 잠근 판 요청서 화면 — 표식이 있으면 구글 입구를 맨 위에');
    ok(/openChrome:/.test(go2) && /chromeIntentUrl\(\)/.test(go2) && /ownerChromeUrl\(\)/.test(go2) && !/setTimeout\([^)]*signIn/.test(go2 + bar2 + sc2), '5.57-02 크롬 열기 손 — 안드로이드 intent · 그 밖 새 창 · 팝업 자동 띄우기 없음');
  }
  ok(/isStandalone\(\) && isIos\(\)/.test(bar) && /\{st\.chrome \? \(/.test(bar) && /data-google-chrome/.test(bar) && /onClick=\{\(\) => googleOwner\.viaChrome\(\)\}/.test(bar) && /ios: \(\) => isIos\(window\)/.test(go), '5.58-03 구글 줄 — 보조 단추는 판정 한 벌의 chrome 표시를 따른다 · 단추 글은 아이폰 홈 화면 앱만 다르다');
  const lp = rd('src/pages/LoginPage.jsx');
  const ou = lp.slice(lp.indexOf('const handleOwnerUnlock'), lp.indexOf('const handleRecovery'));
  ok(/guardLastWhy\(\)/.test(ou) && /import \{[^}]*guardLastWhy[^}]*\} from '\.\.\/guardApi\.js'/.test(lp), 'B5 LoginPage handleOwnerUnlock 실패 글에 창구 까닭(guardLastWhy)');
  const bun = rd('server/claude-proxy/deploy_bundle.js');
  ok(/^\/\/ .*[가-힣]/.test(bun.split('\n')[0]) && /OWNER_GOOGLE_EMAIL = ["']yjkim1313@gmail\.com["']/.test(bun) && bun.includes(NEED) && bun.includes('verifyOwner: admitApi.verifyOwner'), '배포 묶음 deploy_bundle.js — 이 판 소스로 다시 묶음(머리 한 줄 한글)');
  {
    const esb = require(path.join(root, 'node_modules/esbuild'));
    const cwd = path.join(root, 'server/claude-proxy');
    const fresh = esb.buildSync({ entryPoints: ['index.js'], absWorkingDir: cwd, bundle: true, platform: 'node', format: 'cjs', charset: 'utf8', external: ['@google-cloud/functions-framework'], write: false, logLevel: 'error' }).outputFiles[0].text;
    ok(bun.slice(bun.indexOf('\n') + 1) === fresh, '배포 묶음 = 지금 소스(index·guard·admit)를 esbuild 로 묶은 것과 글자까지 같다(콘솔에 올릴 한 파일)');
  }
  ok(verGe(curVer(rd('src/utils.js')), '5.57-02') && (/^export const APP_NOTE = '(?:\[관리\] (5\.57-0[23]|5\.(5[89]|[6-9]\d))|5\.68 |5\.69 |5\.70 |5\.71 |5\.72 |5\.74 |5\.84(?:-\d\d)? |5\.85(?:-\d\d)? )/m.test(rd('src/utils.js')) || yearNote((rd('src/utils.js').match(/^export const APP_NOTE = '([^']*)'/m) || [])[1])), '판 TallyOne 5.57-02 이후 · APP_NOTE «[관리]»');   // 5.59: 검수사 2026-12-21 승인으로 판 범위만 넓힘

  ok(overlaps.length === 0, `B1 이 연막의 모든 창구 PATCH 몸통 — 조상·자손 경로 겹침 0 ${overlaps.slice(0, 3).join(' | ')}`);
  console.log(`\n${bad ? '⛔' : '✅'} 5.57 관리앱 독립(주인 구글 계정) 연막검사 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('⛔ 연막검사 실행 실패', e); process.exit(1); });
