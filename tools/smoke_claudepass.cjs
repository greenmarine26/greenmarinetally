// 클로드 창구 부름에 로그인 증표를 싣는가 — 검수앱(SDK 로그인)·콘앱(window.DbPass)의 진짜 소스를 묶어 가짜 네트워크에서 부른다. 증표를 못 얻어도 보내는가 · 몸통이 창구가 받는 칸 안인가 · 증표가 다른 곳으로 새지 않는가 · 지금 창구 묶음이 그대로 받는가.
//   실행 — node tools/smoke_claudepass.cjs [repoRoot]. 바깥으로 나가지 않는다(firebase 는 스텁 · fetch 는 가짜).
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto'), Module = require('module');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const esbuild = require(path.join(ROOT, 'node_modules/esbuild'));
let bad = 0, good = 0;
const check = (n, ok, info) => { if (ok) good++; else bad++; console.log((ok ? '  ✓ ' : '  ✗ ') + n + (ok ? '' : ' — ' + (info === undefined ? '' : typeof info === 'string' ? info : JSON.stringify(info)))); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── 증표(진짜 RS256 서명) ──
const KEYS = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const PEM = KEYS.publicKey.export({ type: 'spki', format: 'pem' });
const b64u = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function token(uid, leftSec) {
  const now = Math.floor(Date.now() / 1000);
  const body = `${b64u({ alg: 'RS256', kid: 'k1' })}.${b64u({ aud: 'greenmarinetally', iss: 'https://securetoken.google.com/greenmarinetally', sub: uid, user_id: uid, iat: now - 60, exp: now + leftSec })}`;
  return `${body}.${crypto.sign('RSA-SHA256', Buffer.from(body), KEYS.privateKey).toString('base64url')}`;
}

// ── 가짜 화면·네트워크 ──
const PROXY = /^https:\/\/claude-proxy-[^/]+$/;
const reply = (status, body, headers = {}) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });
const W = {};
function reset() {
  Object.assign(W, { calls: [], logs: [], claude: () => reply(200, { type: 'message', content: [{ type: 'text', text: '{"canonical":"","window":""}' }], stop_reason: 'end_turn', usage: { input_tokens: 10, output_tokens: 5 } }), claudeMs: 0, storage: new Map(), loginTok: null, cfg: { claudeProxy: true, geminiProxy: true, enabled: true, webSearchUsd: 3 } });
  delete global.DbPass;
}
const net = async (url, o = {}) => {
  const u = String(url), headers = Object.fromEntries(Object.entries(o.headers || {}));
  W.calls.push({ u, method: o.method || 'GET', headers, body: o.body === undefined ? '' : String(o.body) });
  if (u.includes('/mir_config.json')) return reply(200, W.cfg);
  if (PROXY.test(u)) {
    if (W.claudeMs) await new Promise((ok, no) => { const t = setTimeout(ok, W.claudeMs); if (o.signal) o.signal.addEventListener('abort', () => { clearTimeout(t); no(Object.assign(new Error('aborted'), { name: 'AbortError' })); }); });
    if (o.signal && o.signal.aborted) throw Object.assign(new Error('aborted'), { name: 'AbortError' });
    return W.claude();
  }
  if (/\/gemini\/|generativelanguage/.test(u)) return reply(200, { candidates: [{ content: { parts: [{ text: '제미나이 답' }] } }] });
  if (u.includes('identitytoolkit') || u.includes('securetoken.googleapis')) return reply(200, { idToken: W.loginTok, id_token: W.loginTok, refreshToken: 'R', refresh_token: 'R', localId: 'CONE1', user_id: 'CONE1' });
  if (u.endsWith('/admit')) return reply(200, { ok: true });
  return reply(200, o.method === 'POST' ? { name: 'x' } : null);
};
global.window = global;
global.addEventListener = () => {}; global.dispatchEvent = () => true;
const store = { getItem: (k) => (W.storage.has(k) ? W.storage.get(k) : null), setItem: (k, v) => W.storage.set(k, String(v)), removeItem: (k) => W.storage.delete(k) };
Object.defineProperty(global, 'localStorage', { value: store, configurable: true });
Object.defineProperty(global, 'sessionStorage', { value: store, configurable: true });
global.document = { addEventListener() {}, removeEventListener() {}, dispatchEvent: () => true, querySelector: () => null, visibilityState: 'visible', documentElement: { style: {}, setAttribute() {} }, body: { style: {} } };
const console0 = { log: console.log, warn: console.warn, error: console.error, info: console.info, debug: console.debug };
const mute = () => { for (const k of ['warn', 'error', 'info', 'debug']) console[k] = (...a) => W.logs.push(a.map((x) => (x && x.stack) || (typeof x === 'string' ? x : JSON.stringify(x))).join(' ')); };

// ── 묶기 ──
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'claudepass_'));
process.on('exit', () => fs.rmSync(TMP, { recursive: true, force: true }));
const STUBS = {
  'firebase/app': "export const initializeApp=()=>({}), deleteApp=async()=>{};",
  'firebase/auth': "export const GoogleAuthProvider=class{}, linkWithPopup=async()=>{}, signInWithPopup=async()=>{}, signInWithRedirect=async()=>{}, signInWithCredential=async()=>{}, getRedirectResult=async()=>null, browserPopupRedirectResolver={}; export const signInAnonymously=async()=>{throw new Error('연막')}, onIdTokenChanged=()=>()=>{}, initializeAuth=()=>({}), browserSessionPersistence={}, setPersistence=async()=>{}, updateCurrentUser=async()=>{}, signOut=async()=>{};",
  firebase: "export const app={options:{}}, fbPushAccess=async()=>true;",
  tallyAuth: "export const tallyAuth=()=>globalThis.__AUTH, ownerGoogleIdToken=async()=>'';",
};
function plugin() {
  return { name: 'stub', setup(b) {
    b.onResolve({ filter: /^firebase\/(app|auth)$/ }, (a) => ({ path: a.path, namespace: 'stub' }));
    b.onResolve({ filter: /^\.\/(firebase|tallyAuth)\.js$/ }, (a) => ({ path: a.path.slice(2, -3), namespace: 'stub' }));
    //  고치기 전 소스에는 claudePass.js 가 없다 — 빈 것으로 묶어 아래 단언이 하나씩 걸리게 한다
    b.onResolve({ filter: /claudePass\.js$/ }, () => (fs.existsSync(path.join(ROOT, 'src/claudePass.js')) ? { path: path.join(ROOT, 'src/claudePass.js') } : { path: 'none', namespace: 'stub' }));
    b.onLoad({ filter: /.*/, namespace: 'stub' }, (a) => ({ contents: a.path === 'none' ? "export const setClaudeTokenSource=()=>{}; export const claudeHeaders=async()=>({'Content-Type':'application/json'});" : STUBS[a.path], loader: 'js' }));
  } };
}
const src = (f) => JSON.stringify(path.join(ROOT, 'src', f));
async function bundle(name, code, more = {}) {
  const out = path.join(TMP, name);
  await esbuild.build({ stdin: { contents: code, resolveDir: path.join(ROOT, 'src'), loader: 'js' }, bundle: true, platform: 'node', format: 'cjs', outfile: out, loader: { '.js': 'jsx', '.png': 'dataurl' }, jsx: 'automatic', nodePaths: [path.join(ROOT, 'node_modules')], plugins: [plugin()], logLevel: 'error', ...more });
  return out;
}
const fresh = (file) => { delete require.cache[file]; return require(file); };

// ── 앱의 진짜 부름 전부 ──
const PHOTO_KINDS = ['esealPhoto', 'sheetPhoto', 'listPhoto', 'reeferPhoto', 'portMisCapture'];
const part = (mt) => ({ contents: [{ parts: [{ text: '읽어라' }, { inline_data: { mime_type: mt, data: 'AAAA' } }] }] });
const CTX = { app: 'tally', containers: [] };
async function tallyCalls(M) {
  const cfg = await M.getMirConfig(true);
  await M.translateQuestion('이거 뭐라노', CTX, cfg);
  await M.chatAnswer('요즘 기분이 어때', CTX, cfg);
  await M.chatAnswer('요즘 기분이 어때', CTX, { ...cfg, claudeModel: 'claude-sonnet-5-5' });
  await M.chatAnswer('오늘 가요차트 1위 알려줘', CTX, cfg);
  await M.dataAnswer('리퍼 몇 대야', CTX, cfg);
  for (const k of PHOTO_KINDS) await M.aiCall(k, part('image/jpeg'), { timeoutMs: 20000 });
  await M.aiCall('stowagePdf', part('application/pdf'), { timeoutMs: 180000 });
}
const TALLY_N = 11;   // 번역 1(올려 부르면 2) · 대화 2 · 웹 검색 1 · 자료 답 1 · 사진 5 · PDF 1 — 아래는 «적어도» 로 본다
const toClaude = () => W.calls.filter((c) => PROXY.test(c.u));
const keyOf = (c) => c.headers['x-api-key'];

(async () => {
  const ENTRY = `export { startTallyDbPass } from ${src('dbPassSdk.js')};\nexport { claudeHeaders, setClaudeTokenSource } from './claudePass.js';\nexport { translateQuestion, chatAnswer, dataAnswer, getMirConfig } from ${src('mir.js')};\nexport { aiCall } from ${src('gemini.js')};\n`;
  const NEW = await bundle('new.cjs', ENTRY);
  const CONE = await bundle('cone.js', `export * from ${src('mirCore.entry.js')};`, { format: 'iife', globalName: 'ConeMir', platform: 'browser' });
  const DBPASS = await bundle('dbpass.js', `import ${src('dbPass.entry.js')};`, { format: 'iife', platform: 'browser' });
  const coneMir = () => new Function(fs.readFileSync(CONE, 'utf8') + '\nreturn ConeMir;')();
  const boot = async (file = NEW, src0 = undefined) => { const M = fresh(file); if (src0 !== undefined) M.setClaudeTokenSource(src0); await M.getMirConfig(true); return M; };
  global.fetch = net; mute();

  console.log('[1] 검수앱 — SDK 로그인 손(startTallyDbPass)으로 대화·번역·자료 답·검색·사진·PDF 전부에 증표');
  reset(); W.storage.clear();
  let cur = token('TALLY1', 3600), forced = 0, plain = 0, onForce = null;
  global.__AUTH = { authStateReady: async () => {}, currentUser: { uid: 'TALLY1', getIdToken: async (f) => { if (!f) { plain++; return cur; } forced++; return onForce ? onForce() : cur; } } };
  let M = fresh(NEW); global.fetch = net;
  M.startTallyDbPass('TallyOne 연막'); await sleep(100);
  await tallyCalls(M);
  let cl = toClaude();
  check('클로드 부름이 다 나갔다', cl.length >= TALLY_N, cl.length);
  check('모든 부름의 x-api-key 가 이 기기의 로그인 증표다', cl.length > 0 && cl.every((c) => keyOf(c) === cur), cl.filter((c) => keyOf(c) !== cur).length + '건 빠짐');
  check('오래 남은 증표는 새로 받지 않는다', forced === 0, forced);

  console.log('[4] 5분 안쪽이면 새로 받고, 못 받으면 있는 것을 쓴다');
  const head = async () => { const t = Date.now(); const h = await M.claudeHeaders(); return { h, ms: Date.now() - t }; };
  const oldTok = token('TALLY1', 4 * 60), newTok = token('TALLY1', 3600);
  cur = oldTok; forced = 0; onForce = () => newTok;
  let r = await head();
  check('4분 남은 증표 → 새로 받아 싣는다', forced === 1 && r.h['x-api-key'] === newTok, { forced, has: !!r.h['x-api-key'] });
  cur = token('TALLY1', 6 * 60); forced = 0; r = await head();
  check('6분 남은 증표 → 그대로', forced === 0 && r.h['x-api-key'] === cur, forced);
  cur = oldTok; onForce = () => Promise.reject(Object.assign(new Error('끊김 ' + oldTok), { code: 'auth/network-request-failed' }));
  W.logs = []; r = await head();
  check('새로 받기가 실패하면 받아 둔 것을 쓴다', r.h['x-api-key'] === oldTok, r.h['x-api-key'] ? '다른 값' : '없음');
  check('실패 경고에 증표가 없다(코드만)', W.logs.length > 0 && !W.logs.join('\n').includes(oldTok), W.logs.length + '줄');
  onForce = () => new Promise(() => {}); r = await head();
  check('새로 받기가 3초를 넘으면 받아 둔 것을 쓴다', r.h['x-api-key'] === oldTok && r.ms >= 2500 && r.ms < 4800, r.ms);
  onForce = null;

  console.log('[2] 몸통 — 창구(spend.js)가 받는 칸 안이고 증표가 들어가지 않는다');
  const SPEND = path.join(ROOT, 'server/claude-proxy/spend.js');
  const { readBody } = require(SPEND);
  const open = [...((/const BODY_KEYS = \[([^\]]*)\]/.exec(fs.readFileSync(SPEND, 'utf8')) || [])[1] || '').matchAll(/'([^']+)'/g)].map((m) => m[1]);
  reset(); const inBody = token('TALLY1', 3600);
  const Y = await boot(NEW, async () => inBody); await tallyCalls(Y);
  const bodies = toClaude().map((c) => c.body), parsed = bodies.map((x) => JSON.parse(x));
  const keys = [...new Set(parsed.flatMap((x) => Object.keys(x)))];
  check('맨 위 칸이 모두 창구가 받는 칸 안이다', bodies.length >= TALLY_N && open.length > 0 && keys.every((k) => open.includes(k)), { n: bodies.length, keys, open });
  const whys = parsed.map((x) => readBody(x).why).filter(Boolean);
  check('모든 몸통이 창구의 본문 검사(readBody)를 통과한다', parsed.length >= TALLY_N && whys.length === 0, whys);
  check('증표가 몸통에 없다', bodies.length >= TALLY_N && !bodies.some((x) => x.includes(inBody) || /eyJ[\w-]+\.[\w-]+\.[\w-]+/.test(x)));

  console.log('[1-2] 콘앱 — mir-core 가 window.DbPass(db-pass.js 진짜 손)로 싣는다');
  reset(); W.loginTok = token('CONE1', 3600); global.fetch = net;
  new Function(fs.readFileSync(DBPASS, 'utf8'))();
  await global.DbPass.start({ app: 'cone', dev: 'd1', v: '연막' });
  let C = coneMir(); await C.getMirConfig(true);
  await C.askMirModel('요즘 기분이 어때', { app: 'cone', containers: [] }, () => null, {});
  await C.askMirModel('오늘 가요차트 1위 알려줘', { app: 'cone', containers: [] }, () => null, {});
  cl = toClaude();
  check('콘앱의 번역·대화·검색 부름 전부에 콘앱 증표', cl.length >= 3 && cl.every((c) => keyOf(c) === W.loginTok), { n: cl.length, with: cl.filter(keyOf).length });

  console.log('[3] 증표를 못 얻어도 그대로 보내고 클로드 답을 받는다');
  const good1 = token('TALLY1', 3600);
  const CASES = [['손이 없음', undefined], ['던짐', () => { throw new Error('x'); }], ['거절', () => Promise.reject(new Error('x'))], ['빈 값', async () => ''], ['undefined', async () => undefined], ['두 토막', async () => 'aa.bb'], ['네 토막', async () => good1 + '.x'], ['줄바꿈 섞임', async () => 'a\n.b.c']];
  for (const [n, s] of CASES) {
    reset(); W.claude = () => reply(200, { content: [{ type: 'text', text: '클로드 답' }], usage: {} });
    const X = await boot(NEW, s), a = await X.chatAnswer('요즘 기분이 어때', CTX, await X.getMirConfig());
    cl = toClaude();
    check(`${n} → x-api-key 없이 보내고 클로드 답`, cl.length === 1 && !('x-api-key' in cl[0].headers) && cl[0].headers['Content-Type'] === 'application/json' && a.text === '클로드 답', { n: cl.length, h: cl[0] && Object.keys(cl[0].headers), a: a.text });
  }
  reset(); global.DbPass = { token: () => Promise.reject(new Error('x')) };
  let X = await boot(); await X.chatAnswer('요즘 기분이 어때', CTX, await X.getMirConfig());
  check('콘앱 손이 거절해도 x-api-key 없이 보낸다', toClaude().length === 1 && !('x-api-key' in toClaude()[0].headers), toClaude().length);
  reset(); W.claude = () => reply(200, { content: [{ type: 'text', text: '클로드 답' }], usage: {} });
  X = await boot(NEW, () => new Promise(() => {}));
  let t0 = Date.now(); const a5 = await X.chatAnswer('요즘 기분이 어때', CTX, await X.getMirConfig()); const took = Date.now() - t0;
  check('손이 답이 없으면 5초 뒤 x-api-key 없이 보낸다', took >= 4500 && took < 7000 && toClaude().length === 1 && !('x-api-key' in toClaude()[0].headers) && a5.text === '클로드 답', { took, a: a5.text });

  console.log('[5] 증표를 기다린 시간은 부름 한도를 깎지 않는다');
  reset(); W.claudeMs = 800; W.claude = () => reply(200, { content: [{ type: 'text', text: '클로드 답' }], usage: {} });
  X = await boot(NEW, async () => { await sleep(1800); return good1; });
  let out = null;
  try { out = await (await X.aiCall('sheetPhoto', part('image/jpeg'), { timeoutMs: 2000 })).json(); } catch (e) { out = { err: e.message }; }   // 클로드 몫 1.4초 · 증표 1.8초
  check('사진 — 증표 1.8초 뒤에도 클로드 한도 1.4초가 온전하다', out && out.candidates && out.candidates[0].content.parts[0].text === '클로드 답' && toClaude().length === 1 && keyOf(toClaude()[0]) === good1, { n: toClaude().length, out });
  for (const [n, q, ms] of [['대화 25초', '요즘 기분이 어때', 25000], ['검색 60초', '오늘 가요차트 1위 알려줘', 60000]]) {
    reset(); const st = global.setTimeout; const seen = []; let asked = false, early = false;
    X = await boot(NEW, async () => { asked = true; early = seen.includes(ms); return good1; });
    const cfg = await X.getMirConfig();
    global.setTimeout = (f, d, ...rest) => { seen.push(d); return st(f, d, ...rest); };
    try { await X.chatAnswer(q, CTX, cfg); } finally { global.setTimeout = st; }
    check(`${n} 한도는 증표를 받은 뒤에 시작한다`, asked && !early && seen.includes(ms), { asked, early, seen: seen.filter((d) => d > 1000) });
  }

  console.log('[6] 증표는 클로드 창구의 x-api-key 밖으로 나가지 않는다');
  const secret = token('SECRET', 3600);
  const leaks = () => {
    const where = [];
    for (const c of W.calls) {
      const h = { ...c.headers }; if (PROXY.test(c.u)) delete h['x-api-key'];
      if ((c.u + c.body + JSON.stringify(h)).includes(secret)) where.push(c.u.slice(0, 80));
    }
    if (W.logs.join('\n').includes(secret)) where.push('콘솔');
    return where;
  };
  reset(); W.claude = () => reply(401, { type: 'error', error: { message: '로그인 증표가 없거나 맞지 않음' } });   // 2.2 의 401 → 제미나이 창구로
  X = await boot(NEW, async () => secret); await tallyCalls(X);
  check('401 을 받으면 제미나이 창구로 간다(그 길에도 증표 없음)', toClaude().length > 0 && W.calls.some((c) => /\/gemini\//.test(c.u)), toClaude().length);
  check('제미나이 창구·기록·DB·콘솔 어디에도 없다', toClaude().some((c) => keyOf(c) === secret) && W.calls.some((c) => c.u.includes('ai_call_log')) && leaks().length === 0, leaks());
  reset(); W.cfg = { claudeProxy: true, enabled: true }; W.storage.set('master_gemini_api_key_v1', 'PERSONAL'); W.claude = () => reply(403, { error: { message: '출입증이 없는 기기' } });
  X = await boot(NEW, async () => secret); await tallyCalls(X);
  check('개인 키로 구글에 바로 갈 때도 없다', W.calls.some((c) => /generativelanguage/.test(c.u)) && W.calls.some((c) => keyOf(c) === secret) && leaks().length === 0, leaks());
  reset(); X = await boot(NEW, () => { throw new Error(secret); }); await X.chatAnswer('요즘 기분이 어때', CTX, await X.getMirConfig());
  check('손이 증표가 든 오류를 던져도 콘솔에 적지 않는다', W.logs.length > 0 && leaks().length === 0, leaks());

  console.log('[7] 지금 창구 묶음이 그대로 받는다');
  reset(); X = await boot(NEW, async () => token('TALLY1', 3600)); await X.chatAnswer('요즘 기분이 어때', CTX, await X.getMirConfig());
  const sent = toClaude()[0];
  const bpath = path.join(ROOT, 'server/claude-proxy/deploy_bundle.js');
  const allow = ((/Access-Control-Allow-Headers", "([^"]+)"/.exec(fs.readFileSync(bpath, 'utf8')) || [])[1] || '').toLowerCase().split(/,\s*/);
  const names = Object.keys(sent.headers).map((k) => k.toLowerCase());
  check('머리글 이름이 모두 창구의 허락 목록 안이다', allow.length > 1 && names.includes('x-api-key') && names.every((k) => allow.includes(k)), { names, allow });
  let cell = null, aiKey = '', asked0 = 0;
  const etag = () => (cell === null ? 'null_etag' : crypto.createHash('sha1').update(JSON.stringify(cell)).digest('base64'));
  global.fetch = async (url, o = {}) => {
    const u = new URL(String(url)), h = new Headers(o.headers || {});
    if (u.hostname === 'metadata.google.internal') return reply(200, { access_token: 'T', expires_in: 3600 });
    if (u.hostname === 'www.googleapis.com') return reply(200, { k1: PEM });
    if (u.hostname.endsWith('firebasedatabase.app')) {
      const p = decodeURIComponent(u.pathname).slice(1).replace(/\.json$/, '');
      if (p.startsWith('db_allow/')) return reply(200, p === 'db_allow/TALLY1' ? { apps: { tally: 1 } } : null);
      if (p !== 'db_req/ai_spend') return reply(400, { error: '모르는 칸 ' + p });
      if ((o.method || 'GET') === 'GET') return reply(200, cell, { etag: etag() });
      cell = JSON.parse(o.body); return reply(200, cell, { etag: etag() });
    }
    if (u.hostname === 'api.anthropic.com') { asked0++; aiKey = h.get('x-api-key'); return reply(200, { type: 'message', content: [{ type: 'text', text: '네' }], usage: { input_tokens: 10, output_tokens: 5 } }); }
    throw new Error('연막 — 모르는 주소 ' + u.hostname);
  };
  let handler = null;
  const load0 = Module._load;
  Module._load = function (id, ...a) { return id === '@google-cloud/functions-framework' ? { http: (_, f) => { handler = f; } } : load0.call(this, id, ...a); };
  process.env.CLAUDE_KEY = 'SERVER-KEY'; delete process.env.DAY_USD; delete process.env.MONTH_USD;
  require(bpath); Module._load = load0;
  const lower = Object.fromEntries(Object.entries(sent.headers).map(([k, v]) => [k.toLowerCase(), v]));
  let status = 200;
  await new Promise((done, no) => {
    const res = { set() { return res; }, status(s) { status = s; return res; }, json() { done(); return res; }, send() { done(); return res; }, write() {}, end() { done(); } };
    Promise.resolve(handler({ method: 'POST', path: '/', body: JSON.parse(sent.body), get: (k) => (k.toLowerCase() === 'origin' ? 'https://greenmarine26.github.io' : lower[k.toLowerCase()] || '') }, res)).catch(no);
  });
  check('앱이 만든 머리글·몸통으로 200 — 앤트로픽에 간 열쇠는 창구 것', status === 200 && asked0 === 1 && aiKey === 'SERVER-KEY' && !!lower['x-api-key'], { status, asked0, own: aiKey === 'SERVER-KEY' });

  console.log('[8] 콘앱·폰 솜이의 출입증 부품에는 클로드 코드가 딸려 가지 않는다');
  const dp = ['src/dbPass.js', 'src/dbPass.entry.js', 'public/db-pass.js', 'db-pass.js'].filter((f) => /x-api-key|claudePass|claudeHeaders/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
  check('dbPass.js·db-pass.js 에 없다(폰 솜이는 ?v=5.56 으로 박혀 있다)', dp.length === 0, dp);
  const cpSrc = fs.existsSync(path.join(ROOT, 'src/claudePass.js')) ? fs.readFileSync(path.join(ROOT, 'src/claudePass.js'), 'utf8') : '';
  check('claudePass.js 는 아무것도 import 하지 않고 첫 줄이 한글 주석이다', /^\/\/ .*[가-힣]/.test(cpSrc) && !/^\s*import\s|\brequire\(|\bimport\(/m.test(cpSrc));

  console.log(`\n${bad ? '✗' : '✓'} 클로드 증표 연막 — 통과 ${good} · 걸림 ${bad}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console0.log('✗ 연막 오류', e && e.stack); process.exit(1); });
