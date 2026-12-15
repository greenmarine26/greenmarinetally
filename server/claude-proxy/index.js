// 검수앱·콘앱 미르·솜이의 AI 대리 창구 — 클로드(CLAUDE_KEY)·제미나이(GEMINI_KEY) 키는 이 서버에만 두고, 앱은 키 없이 여기로 묻는다(검수사 2026-12-11 «키위치 바꾸기» «네» · «마저 하시죠»).
// POST /            → 클로드 messages
// POST /guard       → 관리앱·이름 잠금 비밀번호 확인·바꾸기(DB admin_guard 는 이 서버만)
// POST /gemini/<모델>:<동작> → 제미나이 generateContent·streamGenerateContent(동작은 그 둘만)
// POST /admit      → DB 출입증(익명 로그인 토큰 확인 → 소유자가 승인한 uid 인가 · db_allow/{uid}) · 사용 요청 목록·승인(5.57 — 검수사 구글 계정 ID 토큰 gid) — admit.js (TallyOne 5.56 · 02c · 5.57)
const functions = require('@google-cloud/functions-framework');
// 관리앱·이름 잠금 비밀번호 창구는 guard.js(5.56 에 꺼냄) — 해시·솔트·남의 기기 번호는 앱에 나가지 않는다.
const DB = 'https://greenmarinetally-default-rtdb.asia-southeast1.firebasedatabase.app';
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
const admitApi = require('./admit.js').makeAdmit({ access, fetch: (...a) => fetch(...a) });   // 5.56 DB 출입증 · 5.57 주인 확인은 검수사 구글 계정 ID 토큰(gid)으로만
const guard = require('./guard.js').makeGuard({ dbGet, dbPatch, verifyOwner: admitApi.verifyOwner });   // 5.57 — 주인 일(관리자 지정·회수·소유자 칸·복구 코드)은 같은 구글 확인 한 벌로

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
  if ((req.path || '') === '/admit') return admitApi.handle(req, res);   // 5.56 DB 출입증 — admit.js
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
