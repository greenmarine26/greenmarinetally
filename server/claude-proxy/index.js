// 검수앱·콘앱 미르·솜이의 AI 대리 창구 — 클로드(CLAUDE_KEY)·제미나이(GEMINI_KEY) 키는 이 서버에만 두고, 앱은 키 없이 여기로 묻는다(검수사 2026-12-11 «키위치 바꾸기» «네» · «마저 하시죠»).
// GET /             → { ok, ver } 만(2.1 — 쓴 돈과 부른 수는 보이지 않는다)
// POST /            → 클로드 messages · 문지기(2.2) — x-api-key 의 로그인 증표(401)와 출입증 db_allow/{uid}(403)를 부를 때마다 본다 · 부르기 전에 DB 셈 칸에 예상 비용을 잡는다(하루 DAY_USD · 한 달 MONTH_USD · 셈이 안 되면 부르지 않고 403) — spend.js (2.1)
// POST /guard       → 관리앱·이름 잠금 비밀번호 확인·바꾸기(DB admin_guard 는 이 서버만)
// POST /gemini/<모델>:<동작> → 제미나이 generateContent·streamGenerateContent(동작은 그 둘만)
// POST /admit      → DB 출입증(익명 로그인 토큰 확인 → 소유자가 승인한 uid 인가 · db_allow/{uid}) · 사용 요청 목록·승인(5.57 — 검수사 구글 계정 ID 토큰 gid) — admit.js (TallyOne 5.56 · 02c · 5.57)
const functions = require('@google-cloud/functions-framework');
const { makeSpend, readBody, estimateU, actualU } = require('./spend.js');
const { makeAdmit, makeCertCache, verifyIdToken, passOk, ALLOW_NODE } = require('./admit.js');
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
const out = (...a) => fetch(...a), getCerts = makeCertCache(out);   // 구글 공개키 기억은 /admit 과 문지기가 한 벌
const admitApi = makeAdmit({ access, fetch: out, getCerts });   // 5.56 DB 출입증 · 5.57 주인 확인은 검수사 구글 계정 ID 토큰(gid)으로만
const guard = require('./guard.js').makeGuard({ dbGet, dbPatch, verifyOwner: admitApi.verifyOwner });   // 5.57 — 주인 일(관리자 지정·회수·소유자 칸·복구 코드)은 같은 구글 확인 한 벌로

// ── 여기까지 비밀번호 창구 ──

const VER = '2.2';                                                   // 창구 번호
const ORIGINS = ['https://greenmarine26.github.io'];                 // 검수앱·콘앱 주소
const MODELS = { 'claude-opus-5-5': [4, 20], 'claude-sonnet-5-5': [2, 10], 'claude-haiku-5-5': [0.1, 0.5, [0.5, 2.5]] };   // 앱이 쓰는 모델만 · 100만 토큰당 [입력, 출력] 달러 · 셋째는 입력이 10만 토큰을 넘은 부름의 값(하이쿠만 — 문서 about-claude/pricing 2026-12-26)
const DAY_USD = Number(process.env.DAY_USD || 3);                    // 이 창구 하루 상한(DB 셈 칸 — 모든 인스턴스가 같이 지킨다)
const MONTH_USD = Number(process.env.MONTH_USD || 30);               // 한 달 상한(한국 시각 1일부터)
const spend = makeSpend({ access, fetch: out, db: DB, dayUsd: DAY_USD, monthUsd: MONTH_USD });
const MAX_TOKENS = 8000;
const GATE_MS = 4000;                                                // 문지기가 증표와 출입증을 확인하는 끝(넘으면 닫는다)
const COUNT_MS = 5000;                                               // 문서 토큰 세기를 기다리는 끝
const GEM_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3.1-pro-preview', 'gemini-3.8-flash-lite-tts'];   // 앱·솜이가 쓰는 제미나이만
const GEM_PER_DAY = Number(process.env.GEM_PER_DAY || 2000);   // 제미나이 하루 호출 상한(무료 키 몫을 남이 다 쓰지 않게)
let gemCalls = 0;
const MAX_BODY = 12 * 1024 * 1024;
let day = '';   // 제미나이 셈의 날(메모리)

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

/** 클로드 길 문지기(2.2) → null(열림) · [번호, 까닭]. 출입증은 기억하지 않는다 — 거두면 다음 부름부터 막힌다. 503 을 쓰지 않는다(앱이 세 번 되풀이한 뒤 오류로 끝난다. 401·403 이면 제미나이로 답한다) */
async function gate(req) {
  const t = Date.now(); let timer;
  const look = async () => {
    const { uid } = await verifyIdToken(req.get('x-api-key'), getCerts, t);
    const read = () => admitApi.rest('GET', `${ALLOW_NODE}/${uid}`, { timeoutMs: 1800 });
    const rec = (await read().catch(read)).json;   // 잠깐 끊김은 한 번 더 읽어 넘긴다
    return ['tally', 'cone', 'somi'].some((a) => passOk(rec, a, t).ok) ? null : [403, '출입증이 없는 기기'];
  };
  try { return await Promise.race([look(), new Promise((_, no) => { timer = setTimeout(() => no(new Error('시간 초과')), GATE_MS); })]); } catch (e) {
    if (e && e.code === 401) return [401, '로그인 증표가 없거나 맞지 않음'];
    console.error('[gate] 출입증 확인 실패', (e && (e.status || e.code || e.name)) || '');   // 오류 글에는 uid 가 든 주소가 있어 번호만 적는다
    return [403, '출입증을 확인할 수 없어 클로드를 부르지 않음'];
  } finally { clearTimeout(timer); }
}

functions.http('claude', async (req, res) => {
  const okOrigin = cors(req, res);
  if (req.method === 'OPTIONS') return res.status(okOrigin ? 204 : 403).send('');
  if (req.method === 'GET') return res.json({ ok: true, ver: VER });
  if (!okOrigin) return fail(res, 403, '허용되지 않은 출처');
  if (req.method !== 'POST') return fail(res, 405, 'POST 만');
  if ((req.path || '') === '/guard') return guard.handle(req, res);   // 관리앱·이름 잠금 비밀번호(admin_guard) — guard.js
  if ((req.path || '') === '/admit') return admitApi.handle(req, res);   // 5.56 DB 출입증 — admit.js
  const gm = /^\/gemini\/([a-z0-9.\-]+):(generateContent|streamGenerateContent)$/.exec(req.path || '');
  if (gm) return gemini(req, res, gm[1], gm[2]);
  const no = await gate(req); if (no) return fail(res, ...no);   // 여기부터 아래는 모두 클로드 길이다
  const key = (process.env.CLAUDE_KEY || '').trim();
  if (!key) return fail(res, 403, '창구에 키가 없음');
  const b = req.body;
  if (!b || typeof b !== 'object') return fail(res, 400, '본문 없음');
  if (JSON.stringify(b).length > MAX_BODY) return fail(res, 400, '본문이 너무 큼');
  if (!Object.hasOwn(MODELS, b.model)) return fail(res, 403, '허용되지 않은 모델 ' + b.model);
  if (b.stream) return fail(res, 400, '흘려 받기 안 됨');
  if (b.tools && !(Array.isArray(b.tools) && b.tools.every((t) => t && t.name === 'web_search' && t.type === 'web_search_20250305' && Number.isInteger(t.max_uses) && t.max_uses >= 1 && t.max_uses <= 5))) return fail(res, 403, '허용되지 않은 도구');   // 앱은 이 도구 하나를 한 번만 쓴다 — 횟수를 모르면 값을 잡을 수 없다
  b.max_tokens = Math.min(Number(b.max_tokens) || 1024, MAX_TOKENS);
  const p = MODELS[b.model], shape = readBody(b);
  if (shape.why) return fail(res, 403, shape.why);
  const noRoom = (why) => fail(res, 403, why === 'day' ? `오늘 창구 한도 ${DAY_USD}달러에 닿음 — 내일 다시` : why === 'month' ? `이번 달 창구 한도 ${MONTH_USD}달러에 닿음 — 다음 달 다시` : '창구가 쓴 돈을 셀 수 없어 클로드를 부르지 않음');
  let counted;
  if (shape.docs) {   // 문서는 풀어 보지 않고 앤트로픽이 센 값으로 잡는다. 셈 칸을 한 번 먼저 읽어, 한도에 닿았거나 셈이 안 될 때 몇 MB 짜리 문서를 보내지 않는다(문서 부름은 드물고 읽기 한 번은 짧다)
    const room = await spend.look(estimateU(p, b, shape, 0));
    if (!room.ok) return noRoom(room.why);
    counted = await countInput(b, key);
    //  400 — 앱은 이번 PDF 만 제미나이로 읽는다(403 이면 그 폰의 사진 읽기가 30분 제미나이로 간다). 글에 credit·usage·limit 같은 낱말을 넣지 않는다(gemini.js 가 그 낱말로도 쉰다)
    if (counted === null) return fail(res, 400, '문서의 양을 셀 수 없어 클로드를 부르지 않음');
  }
  const held = await spend.reserve(estimateU(p, b, shape, counted));
  if (!held.ok) return noRoom(held.why);
  let r, j;
  try {
    r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify(b),
      signal: AbortSignal.timeout(110000),
    });
    j = await r.json().catch(() => null);
  } catch (e) { return fail(res, 504, '클로드 응답 없음: ' + (e && e.message)); }   // 청구됐을 수 있다 — 잡은 것을 그대로 둔다
  //  고치기는 답을 보내기 전에(Cloud Run 은 답한 뒤 멈출 수 있다 · 3초 끝). 오류 답(4xx·5xx 이고 type 이 error 인 JSON)은 답을 만들지 못한 부름이라 돌려주고, 비용을 모르면(깨진 답·JSON 아닌 오류) 잡은 것을 그대로 둔다
  const refused = r.status >= 400 && !!j && j.type === 'error';
  const used = refused ? 0 : r.ok ? actualU(p, j && j.usage) : null;
  if (used !== null) await spend.settle(held.hold, used);
  res.status(r.status).json(j || { type: 'error', error: { type: 'proxy_error', message: 'HTTP ' + r.status } });
});

/** 문서가 든 본문의 입력 토큰을 앤트로픽이 세게 한다(무료 · 한도 따로) → 수 · 못 세면 null. max_tokens·thinking 은 입력 양을 바꾸지 않아 보내지 않는다 */
async function countInput(b, key) {
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages/count_tokens', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: b.model, messages: b.messages, ...(b.system === undefined ? {} : { system: b.system }) }),
      signal: AbortSignal.timeout(COUNT_MS),
    });
    const n = r.ok ? (await r.json()).input_tokens : null;
    if (Number.isSafeInteger(n) && n > 0) return n;
    console.error('[spend] 문서 토큰 세기 실패', r.status);
  } catch (e) { console.error('[spend] 문서 토큰 세기 실패', e && e.message); }
  return null;
}

async function gemini(req, res, model, act) {
  if (!GEM_MODELS.includes(model)) return fail(res, 403, '허용되지 않은 제미나이 모델 ' + model);
  const key = (process.env.GEMINI_KEY || '').trim();
  if (!key) return fail(res, 403, '창구에 제미나이 키가 없음');
  const d = kstDay(); if (d !== day) { day = d; gemCalls = 0; }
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
