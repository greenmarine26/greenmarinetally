// 검수앱·콘앱 미르·솜이의 AI 대리 창구 — 클로드(CLAUDE_KEY)·제미나이(GEMINI_KEY) 키는 이 서버에만 두고, 앱은 키 없이 여기로 묻는다(검수사 2026-12-11 «키위치 바꾸기» «네» · «마저 하시죠»).
// POST /            → 클로드 messages
// POST /guard       → 관리앱·이름 잠금 비밀번호 확인·바꾸기(DB admin_guard 는 이 서버만)
// POST /gemini/<모델>:<동작> → 제미나이 generateContent·streamGenerateContent(동작은 그 둘만)
const functions = require('@google-cloud/functions-framework');

// ── 관리앱·이름 잠금 비밀번호 창구(admin_guard 는 DB 규칙으로 닫고 이 서버만 서비스 계정으로 읽고 쓴다 · 검수사 2026-12-11 23:38 «서버부터 하시죠») ──
// 앱은 해시·솔트·남의 기기 번호를 받지 못한다. 비밀번호·복구 코드 확인은 여기서 하고, 통과하면 이름 표(토큰)를 준다. 바꾸기는 표나 신뢰 기기가 있어야 한다.
const crypto = require('crypto');

const DB = 'https://greenmarinetally-default-rtdb.asia-southeast1.firebasedatabase.app';
const OWNER = '김성일';
const TOKEN_MS = 12 * 3600e3;
const fails = new Map();   // 이름 → [시각…] 틀린 횟수(10분 10번이면 잠시 막음)

function secret() { return crypto.createHash('sha256').update('guard:' + (process.env.CLAUDE_KEY || process.env.GEMINI_KEY || 'x')).digest(); }
function sha(s) { return crypto.createHash('sha256').update(s).digest('hex'); }
function hk(devId) { return 'h_' + sha('dev:' + devId).slice(0, 16); }
function makeToken(name) {
  const exp = Date.now() + TOKEN_MS;
  const body = Buffer.from(JSON.stringify({ n: name, e: exp })).toString('base64url');
  return body + '.' + crypto.createHmac('sha256', secret()).update(body).digest('base64url');
}
function readToken(t) {
  try {
    const [body, sig] = String(t || '').split('.');
    const want = crypto.createHmac('sha256', secret()).update(body).digest('base64url');
    if (!sig || sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null;
    const j = JSON.parse(Buffer.from(body, 'base64url').toString());
    return j.e > Date.now() ? String(j.n || '') : null;
  } catch (e) { return null; }
}

let tok = { v: '', exp: 0 };
async function access() {
  if (tok.v && tok.exp > Date.now() + 60e3) return tok.v;
  const r = await fetch('http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token?scopes=https://www.googleapis.com/auth/firebase.database,https://www.googleapis.com/auth/userinfo.email', { headers: { 'Metadata-Flavor': 'Google' } });
  if (!r.ok) throw new Error('서비스 계정 토큰 실패 ' + r.status);
  const j = await r.json();
  tok = { v: j.access_token, exp: Date.now() + (j.expires_in || 600) * 1000 };
  return tok.v;
}
async function dbGet(path, q = '') {
  const r = await fetch(`${DB}/${path}.json?access_token=${await access()}${q}`);
  if (!r.ok) throw new Error('DB 읽기 실패 ' + r.status);
  return r.json();
}
async function dbPatch(path, body) {
  const r = await fetch(`${DB}/${path}.json?access_token=${await access()}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error('DB 쓰기 실패 ' + r.status + ' ' + (await r.text()).slice(0, 200));
  return true;
}

function adminNames(g) {
  const m = (g && g.admins) || {};
  return [OWNER, ...Object.keys(m).filter((n) => m[n] && m[n].revoked !== true && n !== OWNER)];
}
function entryOf(g, name) {
  if (g && g.admins && g.admins[name]) return { e: g.admins[name], base: `admins/${name}` };
  if (name === OWNER && g && g.pwHash) return { e: { pwHash: g.pwHash, salt: g.salt, devices: g.devices || {} }, base: '' };
  if (g && g.locks && g.locks[name]) return { e: g.locks[name], base: `locks/${name}` };
  return { e: null, base: adminNames(g).includes(name) ? `admins/${name}` : `locks/${name}` };
}
function cleanEntry(e, devId) {
  if (!e || typeof e !== 'object') return e;
  const o = { ...e };
  if (o.pwHash) { o.pwHash = 'set'; o.salt = 'x'; } else { delete o.pwHash; delete o.salt; }
  if (o.devices && typeof o.devices === 'object') {
    const d = {};
    for (const [k, v] of Object.entries(o.devices)) d[devId && k === devId ? k : hk(k)] = v;
    o.devices = d;
  }
  return o;
}
function clean(g, devId) {
  if (!g) return null;
  const o = cleanEntry(g, devId);
  for (const sec of ['admins', 'locks']) {
    if (g[sec]) { o[sec] = {}; for (const [n, e] of Object.entries(g[sec])) o[sec][n] = cleanEntry(e, devId); }
  }
  if (g.recovery) {
    o.recovery = {};
    for (const [n, r] of Object.entries(g.recovery)) o.recovery[n] = r && typeof r === 'object' ? { hash: r.hash ? 'set' : '', salt: 'x', madeAt: r.madeAt || 0, usedAt: r.usedAt || 0 } : r;
  }
  return o;
}
function tooMany(name) {
  const now = Date.now();
  const a = (fails.get(name) || []).filter((t) => now - t < 600e3);
  fails.set(name, a);
  return a.length >= 10;
}
function failed(name) { const a = fails.get(name) || []; a.push(Date.now()); fails.set(name, a); }
const madeText = (ms) => { const t = Number(ms) || 0; if (!t) return ''; const d = new Date(t + 9 * 3600e3); return d.toISOString().slice(0, 16).replace('T', ' '); };

// 바꿀 줄 하나가 이 사람(actor)에게 허락되는가
function pathOk(p, actors, g) {
  if (actors.some((a) => adminNames(g).includes(a))) return true;
  return actors.some((a) => p === `locks/${a}` || p.startsWith(`locks/${a}/`) || p === `recovery/${a}` || p.startsWith(`recovery/${a}/`)
    || ((p === `admins/${a}` || p.startsWith(`admins/${a}/`)) && !/\/(grantedBy|grantedAt|revoked)$/.test(p)));
}
// 비밀번호를 아직 안 정한 이름의 첫 설정(표 없이) — pwHash·salt·devices/<기기> 만
function firstSetupOk(paths, g) {
  const bases = new Set();
  for (const p of paths) {
    const m = /^((?:admins|locks)\/[^/]+)\/(pwHash|salt|devices\/[^/]+)$/.exec(p);
    if (!m) return false;
    bases.add(m[1]);
  }
  if (bases.size !== 1) return false;
  const base = [...bases][0];
  const name = base.split('/')[1];
  const { e } = entryOf(g, name);
  if (base.startsWith('admins/') && !adminNames(g).includes(name)) return false;
  return !(e && e.pwHash);
}

async function handle(req, res) {
  const b = req.body || {};
  const op = String(b.op || '');
  const devId = String(b.devId || '').slice(0, 80);
  try {
    if (op === 'keys') {
      const j = await dbGet('', '&shallow=true');
      return res.json({ ok: true, keys: Object.keys(j || {}).filter((k) => k !== 'admin_guard') });
    }
    const g = await dbGet('admin_guard');
    if (op === 'get') return res.json({ ok: true, guard: clean(g, devId) });
    if (op === 'verify') {
      const name = String(b.name || '').trim();
      if (tooMany(name)) return res.json({ ok: false, why: '틀린 횟수가 많아 10분 동안 막았습니다.' });
      const { e } = entryOf(g, name);
      if (!e || !e.pwHash || !e.salt) return res.json({ ok: false, why: '비밀번호가 정해져 있지 않습니다.' });
      const okPw = sha(`${e.salt}::${String(b.pw || '')}`) === e.pwHash;
      if (!okPw) { failed(name); return res.json({ ok: false }); }
      return res.json({ ok: true, token: makeToken(name) });
    }
    if (op === 'devtoken') {
      const name = String(b.name || '').trim();
      const { e } = entryOf(g, name);
      if (devId && e && e.devices && e.devices[devId]) return res.json({ ok: true, token: makeToken(name) });
      return res.json({ ok: false });
    }
    if (op === 'recover') {
      const name = String(b.name || '').trim();
      if (tooMany('rc:' + name)) return res.json({ ok: false, why: '틀린 횟수가 많아 10분 동안 막았습니다.' });
      const r = g && g.recovery && g.recovery[name];
      if (!r || !r.hash || !r.salt) return res.json({ ok: false, why: '복구 코드를 만든 적이 없습니다.' });
      const made = madeText(r.madeAt);
      if (r.usedAt) return res.json({ ok: false, why: `이미 사용한 코드입니다. 새 코드를 만들어야 합니다.${made ? ` (${made} 에 만든 코드)` : ''}` });
      const code = String(b.code || '').trim().toUpperCase().replace(/-/g, '');
      if (sha(`${r.salt}::${code}`) !== r.hash) { failed('rc:' + name); return res.json({ ok: false, why: `코드가 맞지 않습니다.${made ? ` 지금 등록된 코드는 ${made} 에 만든 것입니다 — 그때 받은 파일을 보십시오.` : ''}` }); }
      await dbPatch('admin_guard', { [`recovery/${name}/usedAt`]: Date.now() });
      return res.json({ ok: true, token: makeToken(name) });
    }
    if (op === 'patch') {
      const patch = b.patch && typeof b.patch === 'object' ? b.patch : null;
      if (!patch || !Object.keys(patch).length) return res.json({ ok: false, why: '바꿀 것이 없음' });
      const actors = [];
      for (const t of Array.isArray(b.tokens) ? b.tokens.slice(0, 8) : []) { const n = readToken(t); if (n) actors.push(n); }
      const who = String(b.who || '').trim();
      if (who && devId) { const { e } = entryOf(g, who); if (e && e.devices && e.devices[devId]) actors.push(who); }
      const out = {};
      for (const [p0, v] of Object.entries(patch)) {
        const p = String(p0).replace(/^\/+|\/+$/g, '');
        if (!p || p.includes('..') || /[.#$\[\]]/.test(p)) return res.json({ ok: false, why: '잘못된 자리' });
        // 남의 기기 번호는 가려서 보냈으니(h_…) 실제 번호로 되돌린다
        const dm = /^(.*\/)?devices\/(h_[0-9a-f]{16})$/.exec(p);
        let real = p;
        if (dm) {
          const baseName = (dm[1] || '').replace(/\/$/, '');
          const sec = baseName ? baseName.split('/') : [];
          const ent = sec.length === 2 ? (g[sec[0]] || {})[sec[1]] : g;
          const hit = Object.keys((ent && ent.devices) || {}).find((k) => hk(k) === dm[2]);
          if (!hit) return res.json({ ok: false, why: '그 기기가 없음' });
          real = (dm[1] || '') + 'devices/' + hit;
        }
        out[real] = v;
      }
      const paths = Object.keys(out);
      const allowed = actors.length ? paths.every((p) => pathOk(p, actors, g)) : firstSetupOk(paths, g);
      if (!allowed) return res.status(403).json({ ok: false, why: '권한 없음 — 다시 로그인해 주세요.' });
      await dbPatch('admin_guard', out);
      return res.json({ ok: true });
    }
    return res.status(400).json({ ok: false, why: '모르는 요청' });
  } catch (e) {
    console.error('[guard]', e && e.message);
    return res.status(500).json({ ok: false, why: '창구 오류 — ' + (e && e.message) });
  }
}
const guard = { handle };

// ── 여기까지 비밀번호 창구 ──

const ORIGINS = ['https://greenmarine26.github.io'];                 // 검수앱·콘앱 주소
const MODELS = { 'claude-opus-5-5': [4, 20], 'claude-sonnet-5-5': [2, 10], 'claude-haiku-5-5': [0.1, 0.5] };   // 앱이 쓰는 모델만 · 100만 토큰당 [입력, 출력] 달러
const DAY_USD = Number(process.env.DAY_USD || 3);                    // 이 창구 하루 상한(서버가 지킨다 · 한 인스턴스)
const MAX_TOKENS = 8000;
const GEM_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3.1-pro-preview', 'gemini-3.8-flash-lite-tts'];   // 앱·솜이가 쓰는 제미나이만
const GEM_PER_DAY = Number(process.env.GEM_PER_DAY || 2000);   // 제미나이 하루 호출 상한(무료 키 몫을 남이 다 쓰지 않게)
let gemCalls = 0;
const MAX_BODY = 12 * 1024 * 1024;
let day = '', spent = 0, calls = 0;

function kstDay() { return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); }
function cors(req, res) {
  const o = req.get('origin') || '';
  if (ORIGINS.includes(o)) res.set('Access-Control-Allow-Origin', o);
  res.set('Vary', 'Origin');
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, x-api-key, x-goog-api-key, anthropic-version, anthropic-dangerous-direct-browser-access');
  res.set('Access-Control-Max-Age', '3600');
  return ORIGINS.includes(o);
}
function fail(res, status, msg) { res.status(status).json({ type: 'error', error: { type: 'proxy_error', message: msg } }); }

functions.http('claude', async (req, res) => {
  const okOrigin = cors(req, res);
  if (req.method === 'OPTIONS') return res.status(okOrigin ? 204 : 403).send('');
  if (req.method === 'GET') return res.json({ ok: true, day, spent: Math.round(spent * 1e4) / 1e4, cap: DAY_USD, calls, gemCalls });
  if (!okOrigin) return fail(res, 403, '허용되지 않은 출처');
  if (req.method !== 'POST') return fail(res, 405, 'POST 만');
  if ((req.path || '') === '/guard') return guard.handle(req, res);   // 관리앱·이름 잠금 비밀번호(admin_guard) — guard.js
  const gm = /^\/gemini\/([a-z0-9.\-]+):(generateContent|streamGenerateContent)$/.exec(req.path || '');
  if (gm) return gemini(req, res, gm[1], gm[2]);
  const key = (process.env.CLAUDE_KEY || '').trim();
  if (!key) return fail(res, 403, '창구에 키가 없음');
  const b = req.body;
  if (!b || typeof b !== 'object') return fail(res, 400, '본문 없음');
  if (JSON.stringify(b).length > MAX_BODY) return fail(res, 400, '본문이 너무 큼');
  if (!MODELS[b.model]) return fail(res, 403, '허용되지 않은 모델 ' + b.model);
  if (b.stream) return fail(res, 400, '흘려 받기 안 됨');
  if (b.tools && !(Array.isArray(b.tools) && b.tools.every((t) => t && t.name === 'web_search'))) return fail(res, 403, '허용되지 않은 도구');
  b.max_tokens = Math.min(Number(b.max_tokens) || 1024, MAX_TOKENS);
  const d = kstDay(); if (d !== day) { day = d; spent = 0; calls = 0; }
  if (spent >= DAY_USD) return fail(res, 403, `오늘 창구 한도 ${DAY_USD}달러에 닿음 — 내일 다시`);
  let r, j;
  try {
    r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify(b),
      signal: AbortSignal.timeout(110000),
    });
    j = await r.json().catch(() => null);
  } catch (e) { return fail(res, 504, '클로드 응답 없음: ' + (e && e.message)); }
  calls++;
  const u = (j && j.usage) || {};
  const p = MODELS[b.model];
  const searches = (u.server_tool_use && u.server_tool_use.web_search_requests) || 0;
  spent += ((u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) * 1.25 + (u.cache_read_input_tokens || 0) * 0.1) * p[0] / 1e6 + (u.output_tokens || 0) * p[1] / 1e6 + searches * 0.01;
  res.status(r.status).json(j || { type: 'error', error: { type: 'proxy_error', message: 'HTTP ' + r.status } });
});

async function gemini(req, res, model, act) {
  if (!GEM_MODELS.includes(model)) return fail(res, 403, '허용되지 않은 제미나이 모델 ' + model);
  const key = (process.env.GEMINI_KEY || '').trim();
  if (!key) return fail(res, 403, '창구에 제미나이 키가 없음');
  const d = kstDay(); if (d !== day) { day = d; spent = 0; calls = 0; gemCalls = 0; }
  if (gemCalls >= GEM_PER_DAY) return fail(res, 429, `오늘 제미나이 창구 상한 ${GEM_PER_DAY}회에 닿음`);
  if (JSON.stringify(req.body || {}).length > MAX_BODY) return fail(res, 400, '본문이 너무 큼');
  gemCalls++;
  const qs = act === 'streamGenerateContent' ? '?alt=sse' : '';
  let r;
  try {
    r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:${act}${qs}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(req.body || {}), signal: AbortSignal.timeout(170000),
    });
  } catch (e) { return fail(res, 504, '제미나이 응답 없음: ' + (e && e.message)); }
  res.status(r.status);
  res.set('Content-Type', r.headers.get('content-type') || 'application/json');
  if (act === 'streamGenerateContent' && r.body) {
    for await (const chunk of r.body) res.write(chunk);
    return res.end();
  }
  res.send(Buffer.from(await r.arrayBuffer()));
}
