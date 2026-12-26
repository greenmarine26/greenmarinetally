// 창구 2.2 연막검사 — 클로드 길 문지기. 로그인 증표(x-api-key)가 맞고 출입증(db_allow/{uid})이 산 기기만 클로드를 부르는가.
//   가짜 공개키로 진짜 RS256 증표를 만들고, 가짜 DB·가짜 앤트로픽·가짜 제미나이로 본다. 바깥으로 나가지 않는다(모르는 주소는 던지고 적는다).
//   실행 — node tools/smoke_gate22.cjs <repoRoot> [--only 다른 index.js·묶음(옛 창구와 견줄 때)]
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os'), Module = require('module');
const ROOT = path.resolve(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.join(__dirname, '..'));
const only = process.argv.indexOf('--only') > 0 ? path.resolve(process.argv[process.argv.indexOf('--only') + 1]) : '';
const DIR = path.join(ROOT, 'server/claude-proxy');
const ORIGIN = 'https://greenmarine26.github.io', UID = 'uidSmoke22AbCdEfGh', KID = 'k1', H = 3600e3;
let bad = 0, good = 0;
const check = (n, ok, info) => { if (ok) good++; else bad++; console.log((ok ? '  ✓ ' : '  ✗ ') + n + (ok ? '' : ' — ' + (info === undefined ? '' : typeof info === 'string' ? info : JSON.stringify(info)))); };

// ── 증표 만들기 ──
const pair = () => crypto.generateKeyPairSync('rsa', { modulusLength: 2048, publicKeyEncoding: { type: 'spki', format: 'pem' }, privateKeyEncoding: { type: 'pkcs8', format: 'pem' } });
const K = pair(), OTHER = pair();
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const sec = () => Math.floor(Date.now() / 1000);
/** claims·head 로 한 칸씩 틀리게 만들 수 있는 증표 */
function token(claims = {}, head = {}, priv = K.privateKey) {
  const s = b64({ alg: 'RS256', kid: KID, typ: 'JWT', ...head }) + '.' + b64({ iss: 'https://securetoken.google.com/greenmarinetally', aud: 'greenmarinetally', auth_time: sec() - 60, user_id: UID, sub: UID, iat: sec() - 60, exp: sec() + 3000, firebase: { identities: {}, sign_in_provider: 'anonymous' }, ...claims });
  return s + '.' + crypto.sign('RSA-SHA256', Buffer.from(s), priv).toString('base64url');
}

// ── 가짜 바깥 ──
const W = {};
function reset() {
  Object.assign(W, { allow: { [UID]: { apps: { tally: 1 } } }, spend: null, certHits: 0, allowHits: 0, spendHits: 0, dbHits: 0, ai: 0, gem: 0, onCert: null, onAllow: null, onToken: null, sent: [], bad: [], said: [], answers: [] });
}
const reply = (status, body, headers = {}) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });
const hang = (signal) => new Promise((_, no) => { if (signal) signal.addEventListener('abort', () => no(signal.reason || new Error('aborted'))); });
const cut = () => { throw new TypeError('fetch failed'); };
const etagOf = (v) => (v == null ? 'null_etag' : crypto.createHash('sha1').update(JSON.stringify(v)).digest('base64'));
global.fetch = async (url, opt = {}) => {
  const u = new URL(String(url)), method = opt.method || 'GET', h = new Headers(opt.headers || {});
  W.sent.push({ host: u.hostname, url: String(url), headers: Object.fromEntries(h), body: opt.body === undefined ? '' : String(opt.body) });
  if (u.hostname === 'metadata.google.internal') return W.onToken ? W.onToken(opt) : reply(200, { access_token: 'T', expires_in: 3600 });
  if (u.hostname === 'www.googleapis.com' && u.pathname.includes('securetoken@system')) { W.certHits++; const o = W.onCert && await W.onCert(W.certHits, opt); return o || reply(200, { [KID]: K.publicKey }, { 'cache-control': 'public, max-age=20000' }); }
  if (u.hostname.endsWith('firebasedatabase.app')) {
    W.dbHits++;
    const p = decodeURIComponent(u.pathname).replace(/^\//, '').replace(/\.json$/, '');
    if (u.searchParams.get('access_token') !== 'T' && h.get('authorization') !== 'Bearer T') return reply(401, { error: 'Unauthorized' });
    if (p === 'db_req/ai_spend') {
      W.spendHits++;
      if (method === 'PUT') { if (h.get('if-match') !== etagOf(W.spend)) return reply(412, W.spend, { etag: etagOf(W.spend) }); W.spend = JSON.parse(opt.body); }
      return reply(200, W.spend, { etag: etagOf(W.spend) });
    }
    const m = /^db_allow\/([A-Za-z0-9]+)$/.exec(p);
    if (m && method === 'GET') { W.allowHits++; const o = W.onAllow && await W.onAllow(W.allowHits, opt); return o || reply(200, W.allow[m[1]] === undefined ? null : W.allow[m[1]]); }
    if (/^db_allow\/[^/]+\/seen$/.test(p) || p.startsWith('access_log/')) return reply(200, {});
    if (p === 'admin_guard') return reply(200, null);
    if (p === '') return reply(200, { admin_guard: true, voyages: true });
    W.bad.push(method + ' ' + p); return reply(400, { error: '연막이 모르는 칸' });
  }
  if (u.hostname === 'api.anthropic.com') { W.ai++; return reply(200, u.pathname.endsWith('count_tokens') ? { input_tokens: 100 } : { type: 'message', content: [{ type: 'text', text: '클로드 답' }], usage: { input_tokens: 10, output_tokens: 5 } }); }
  if (u.hostname === 'generativelanguage.googleapis.com') { W.gem++; return reply(200, { candidates: [{ content: { parts: [{ text: '제미나이 답' }] } }] }); }
  W.bad.push(u.hostname); throw new Error('연막 — 모르는 주소 ' + u.hostname);
};

// ── 창구를 새 인스턴스로 부르기 ──
const load0 = Module._load;
let caught = null;
Module._load = function (id, ...a) { return id === '@google-cloud/functions-framework' ? { http: (_, f) => { caught = f; } } : load0.call(this, id, ...a); };
function fresh(file) {
  const dir = path.dirname(file);
  for (const k of Object.keys(require.cache)) if (path.dirname(k) === dir) delete require.cache[k];
  caught = null; require(file); return caught;
}
const ask = (more = {}) => ({ model: 'claude-opus-5-5', max_tokens: 100, messages: [{ role: 'user', content: '안녕' }], ...more });
/** 부름 하나 → { status, body, ms, head } · tok 이 없으면 증표 머리글이 아예 없다 */
function call(h, { tok, body = ask(), method = 'POST', p = '/', origin = ORIGIN, headers } = {}) {
  return new Promise((done) => {
    const t0 = performance.now(), head = {}; let st = 200;
    const hd = Object.fromEntries(Object.entries(headers || {}).map(([k, v]) => [k.toLowerCase(), v])); if (origin) hd.origin = origin; if (tok !== undefined) hd['x-api-key'] = tok;
    const end = (b) => { W.answers.push(JSON.stringify([head, b])); done({ status: st, body: b, ms: performance.now() - t0, head }); };
    const res = { set(k, v) { head[k] = v; return res; }, status(s) { st = s; return res; }, json(b) { end(JSON.parse(JSON.stringify(b))); return res; }, send(b) { end(Buffer.isBuffer(b) ? JSON.parse(b.toString()) : b); return res; }, write() {}, end() { end(''); } };
    Promise.resolve(h({ method, path: p, body: body === undefined ? undefined : JSON.parse(JSON.stringify(body)), get: (k) => hd[k.toLowerCase()] }, res)).catch((e) => done({ status: 0, body: { error: { message: '창구가 던짐 ' + (e && e.message) } }, ms: 0, head }));
  });
}

// ── 앱 소스의 진짜 aiCall·chatAnswer(증표 손이 없는 옛 앱처럼) ──
const APPDIR = fs.mkdtempSync(path.join(os.tmpdir(), 'gate22_')), APPJS = path.join(APPDIR, 'app.cjs');
process.on('exit', () => fs.rmSync(APPDIR, { recursive: true, force: true }));
function buildApp() {
  const src = (f) => JSON.stringify(path.join(ROOT, 'src', f));
  fs.writeFileSync(path.join(APPDIR, 'in.js'), `export { aiCall } from ${src('gemini.js')};\nexport { chatAnswer, getMirConfig } from ${src('mir.js')};\n`);
  require(path.join(ROOT, 'node_modules/esbuild')).buildSync({ entryPoints: [path.join(APPDIR, 'in.js')], bundle: true, platform: 'node', format: 'cjs', outfile: APPJS, loader: { '.js': 'jsx', '.png': 'dataurl' }, jsx: 'automatic', external: ['firebase', 'firebase/*'], nodePaths: [path.join(ROOT, 'node_modules')], logLevel: 'error' });
}
async function oldApp(h) {
  const G = global, old = { fetch: G.fetch, warn: console.warn }, way = [];
  G.window = G; G.addEventListener = () => {}; G.dispatchEvent = () => true; G.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  G.document = { addEventListener() {}, dispatchEvent: () => true, querySelector: () => null, documentElement: { style: {}, setAttribute() {} }, body: { style: {} } };
  console.warn = () => {};
  G.fetch = async (u, o = {}) => {
    u = String(u);
    if (u.includes('/mir_config.json')) return reply(200, { claudeProxy: true, geminiProxy: true, enabled: true });
    const m = /^https:\/\/claude-proxy-[^/]+(\/.*)?$/.exec(u);
    if (!m) return u.includes('db_allow') || u.includes('ai_spend') || !u.includes('firebasedatabase') ? old.fetch(u, o) : reply(200, o.method === 'POST' ? { name: 'x' } : null);
    //  창구 안에서 나가는 부름은 위 줄이 가짜 바깥으로 넘긴다. 앱이 만든 머리글은 있는 그대로 넣되 증표만 뺀다(옛 앱은 증표를 싣지 않는다)
    const headers = Object.fromEntries(Object.entries(o.headers || {}).filter(([k]) => k.toLowerCase() !== 'x-api-key'));
    const q = await call(h, { p: m[1] || '/', headers, body: JSON.parse(o.body) }); way.push(((m[1] || '/').startsWith('/gemini') ? '제미나이 ' : '클로드 ') + q.status);
    return reply(q.status, q.body);
  };
  try {
    delete require.cache[APPJS]; const A = require(APPJS), cfg = await A.getMirConfig(true), out = {};
    const chat = await A.chatAnswer('요즘 기분이 어때', { app: 'tally', containers: [] }, cfg).catch((e) => '던짐 ' + e.message); out.chat = JSON.stringify(chat); out.chatWay = way.splice(0).join();
    const pic = await A.aiCall('sheetPhoto', { contents: [{ parts: [{ text: '읽어라' }, { inline_data: { mime_type: 'image/jpeg', data: 'AAAA' } }] }] }, { timeoutMs: 90000 }).then((r) => r.text(), (e) => '던짐 ' + e.message);
    out.pic = pic; out.picWay = way.splice(0).join();
    return out;
  } finally { G.fetch = old.fetch; console.warn = old.warn; delete G.window; delete G.document; delete G.localStorage; }
}

async function suite(name, file) {
  console.log(`\n■ ${name}`);
  const one = async (setup, o = {}) => { reset(); if (setup) setup(); return call(fresh(file), { tok: token(), ...o }); };
  let r, h;

  console.log('[1] 증표가 없거나 맞지 않으면 401 — 출입증도 돈 칸도 읽지 않는다');
  const cutSig = () => { const t = token().split('.'); return t[0] + '.' + t[1] + '.' + Buffer.from(Buffer.from(t[2], 'base64url').map((b, i) => (i === 5 ? b ^ 1 : b))).toString('base64url'); };
  for (const [n, tok] of [['없음', undefined], ['빈 글', ''], ['두 토막', token().split('.').slice(0, 2).join('.')], ['열쇠 꼴 글', 'x'.repeat(60)], ['해독 안 되는 세 토막', 'a.b.c'], ['서명 한 자 바꿈', cutSig()], ['남의 열쇠로 서명', token({}, {}, OTHER.privateKey)],
    ['몸통만 바꿔 끼움', (() => { const a = token().split('.'), b = token({ sub: 'uidOther' }).split('.'); return [a[0], b[1], a[2]].join('.'); })()],
    ['alg none', b64({ alg: 'none', kid: KID }) + '.' + token().split('.')[1] + '.'], ['모르는 kid', token({}, { kid: 'k9' })], ['만료', token({ exp: sec() - 1 })], ['aud 틀림', token({ aud: 'other' })], ['iss 틀림', token({ iss: 'https://securetoken.google.com/other' })], ['sub 없음', token({ sub: '' })], ['sub 에 빗금', token({ sub: 'a/b' })]]) {
    r = await one(null, { tok }); check(`${n} → 401`, r.status === 401 && r.body.type === 'error' && typeof r.body.error.message === 'string' && W.dbHits === 0 && W.ai === 0, { st: r.status, db: W.dbHits, ai: W.ai });
  }
  r = await one(null, { tok: undefined, p: '/v1/messages' }); check('다른 주소 꼴(/v1/messages)로 와도 문지기를 지난다', r.status === 401 && W.ai === 0, r.status);

  console.log('[2] 출입증이 없거나 닫혔으면 403 — 돈 칸을 읽지도 쓰지도 않는다');
  const past = Date.now() - 1000, soon = Date.now() + H;
  for (const [n, rec] of [['칸이 없음', undefined], ['앱이 없음', { n: '가' }], ['앱 칸이 빔', { apps: {} }], ['모르는 앱만', { apps: { bulk: 1 } }], ['콘앱 시간이 지남', { apps: { cone: 1 }, appExp: { cone: past }, exp: past }], ['전체 시간이 지남', { apps: { tally: 1 }, exp: past }], ['소유자 표시만 있고 앱이 없음', { owner: true }], ['칸이 글자', 'x'], ['칸이 true', true]]) {
    r = await one(() => { W.allow = rec === undefined ? {} : { [UID]: rec }; }); check(`${n} → 403`, r.status === 403 && r.body.error.message === '출입증이 없는 기기' && W.allowHits === 1 && W.spendHits === 0 && W.ai === 0, { st: r.status, b: r.body, ai: W.ai, spend: W.spendHits });
  }
  r = await one(() => { W.allow = { uidOther: { apps: { tally: 1 } } }; }); check('남의 출입증으로 열리지 않는다', r.status === 403 && W.ai === 0, r.status);

  console.log('[3] 산 출입증 하나면 200');
  for (const [n, rec] of [['검수앱만', { apps: { tally: 1 } }], ['콘앱만(시간 남음)', { apps: { cone: 1 }, appExp: { cone: soon }, exp: soon }], ['솜이만', { apps: { somi: 1 } }], ['소유자', { owner: true, apps: { tally: 1, cone: 1, somi: 1 } }], ['콘앱은 지났고 검수앱은 삶', { apps: { tally: 1, cone: 1 }, appExp: { cone: past } }]]) {
    r = await one(() => { W.allow = { [UID]: rec }; }); check(`${n} → 200`, r.status === 200 && r.body.content[0].text === '클로드 답' && W.ai === 1 && W.allowHits === 1, { st: r.status, b: r.body, hits: W.allowHits });
  }

  console.log('[4] 확인할 수 없으면 닫는다 — 403 · 5초 안 · 클로드 부름 0');
  const shut = async (n, setup) => { r = await one(setup); check(`${n} → 403`, r.status === 403 && r.body.error.message.startsWith('출입증') && r.ms < 5000 && W.ai === 0 && W.spendHits === 0, { st: r.status, b: r.body, ms: Math.round(r.ms), ai: W.ai }); };
  await shut('공개키 끊김', () => { W.onCert = cut; });
  await shut('공개키 500', () => { W.onCert = () => reply(500, {}); });
  await shut('공개키가 JSON 이 아님', () => { W.onCert = () => reply(200, '<html>'); });
  await shut('공개키 답 없음', () => { W.onCert = (_, o) => hang(o.signal); });
  await shut('DB 500', () => { W.onAllow = () => reply(500, { error: 'x' }); });
  await shut('DB 401', () => { W.onAllow = () => reply(401, { error: 'x' }); });
  await shut('DB 끊김', () => { W.onAllow = cut; });
  await shut('DB 답 없음', () => { W.onAllow = (_, o) => hang(o.signal); });
  await shut('DB 답 없음(끊기 신호도 안 들음)', () => { W.onAllow = () => hang(null); });
  await shut('DB 답이 JSON 이 아님', () => { W.onAllow = () => reply(200, '<html>'); });
  await shut('서비스 계정 실패', () => { W.onToken = () => reply(500, {}); });
  await shut('서비스 계정 답 없음', () => { W.onToken = () => hang(null); });
  for (const [n, f] of [['끊김', cut], ['500', () => reply(500, {})], ['답 없음(1.8초)', (o) => hang(o.signal)]]) {
    r = await one(() => { W.onAllow = (k, o) => (k === 1 ? f(o) : null); }); check(`DB 가 한 번만 ${n} — 한 번 더 읽어 200`, r.status === 200 && W.ai === 1 && W.allowHits === 2 && r.ms < 3000, { st: r.status, hits: W.allowHits, ms: Math.round(r.ms) });
  }
  reset(); W.onCert = (k) => (k === 1 ? cut() : null); h = fresh(file); const two = [(await call(h, { tok: token() })).status, (await call(h, { tok: token() })).status];
  check('공개키를 못 받은 것을 기억하지 않는다 — 다음 부름은 200', two.join() === '403,200', two);

  console.log('[5] 거두면 바로 다음 부름부터');
  reset(); h = fresh(file); const tok = token(), seen = [];
  for (const rec of [{ apps: { tally: 1 } }, null, { apps: { tally: 1 } }, { apps: { tally: 1, cone: 1 } }, { apps: { cone: 1 } }, null]) { W.allow = { [UID]: rec }; seen.push((await call(h, { tok })).status); }
  check('열림 200 · 거둠 403 · 다시 열림 200 · 둘 다 200 · 하나 거둠 200 · 둘 다 거둠 403', seen.join() === '200,403,200,200,200,403' && W.ai === 4, seen);
  reset(); W.allow = { [UID]: { apps: { tally: 1 } } }; h = fresh(file);
  const mix = await Promise.all(Array.from({ length: 12 }, (_, i) => call(h, { tok: i % 2 ? token({ sub: 'uidStranger' }) : tok })));
  check('동시에 섞여 와도 산 기기만 200', mix.every((x, i) => x.status === (i % 2 ? 403 : 200)) && W.ai === 6, mix.map((x) => x.status));

  console.log('[6] 다른 길은 증표 없이 2.1 과 같다 · 공개키 기억은 한 벌');
  reset(); h = fresh(file);
  r = await call(h, { method: 'GET', origin: '', body: undefined }); check('GET → ok 와 번호 2.2 만', r.status === 200 && JSON.stringify(r.body) === '{"ok":true,"ver":"2.2"}', r.body);
  r = await call(h, { method: 'OPTIONS', body: undefined }); check('OPTIONS → 204 · 허락 머리글에 x-api-key', r.status === 204 && r.head['Access-Control-Allow-Headers'] === 'Content-Type, x-api-key, x-goog-api-key, anthropic-version, anthropic-dangerous-direct-browser-access', r.head);
  r = await call(h, { method: 'OPTIONS', body: undefined, origin: 'https://x.example' }); check('남의 출처 OPTIONS → 403', r.status === 403, r.status);
  r = await call(h, { origin: 'https://x.example', tok }); check('증표가 맞아도 남의 출처는 403', r.status === 403 && r.body.error.message === '허용되지 않은 출처' && W.ai === 0, r);
  r = await call(h, { method: 'PUT' }); check('POST 아님 → 405', r.status === 405, r.status);
  check('여기까지 바깥 부름 0', W.sent.length === 0, W.sent.map((x) => x.host));
  r = await call(h, { p: '/guard', body: { op: 'keys' } }); check('/guard 그대로', r.status === 200 && JSON.stringify(r.body) === '{"ok":true,"keys":["voyages"]}', r);
  r = await call(h, { p: '/admit', body: { op: 'waitN' } }); check('/admit 주인 일 그대로(403 «구글 로그인이 필요합니다»)', r.status === 403 && r.body.ok === false && /^구글 로그인이 필요합니다/.test(r.body.why), r);
  r = await call(h, { p: '/gemini/gemini-3.5-flash:generateContent', body: { contents: [] } }); check('/gemini 그대로', r.status === 200 && W.gem === 1 && W.allowHits === 0 && W.certHits === 0, r.status);
  r = await call(h, { p: '/admit', body: { op: 'admit', app: 'tally', idToken: tok } }); const r2 = await call(h, { tok }), r3 = await call(h, { p: '/admit', body: { op: 'admit', app: 'tally', idToken: tok } });
  check('/admit 뒤 클로드 부름 — 공개키는 합쳐 한 번만 받는다', r.body.admitted === true && r2.status === 200 && r3.body.admitted === true && W.certHits === 1, { a: r.body, st: r2.status, cert: W.certHits });

  console.log('[7] 증표와 uid 가 새지 않는다');
  const leak = (s) => s.includes(tok) || s.includes(tok.split('.')[1]) || s.includes(tok.split('.')[2]);
  const told = ['log', 'info', 'warn', 'error', 'debug'], old = told.map((k) => console[k]); reset();
  told.forEach((k) => { console[k] = (...a) => W.said.push(a.map((x) => (x instanceof Error ? x.stack : typeof x === 'string' ? x : JSON.stringify(x))).join(' ')); });
  const said = [], sent = [], answers = [], claude = [];
  try {
    for (const f of [null, () => { W.allow = {}; }, () => { W.onAllow = () => reply(500, { error: UID }); }, () => { W.onAllow = cut; }, () => { W.onCert = cut; }, () => { W.onToken = () => reply(500, {}); }]) {
      const keep = W.said; await one(() => { W.said = keep; if (f) f(); }, { tok }); sent.push(...W.sent); answers.push(...W.answers); claude.push(...W.sent.filter((x) => x.host === 'api.anthropic.com')); said.push(...W.said.splice(0));
    }
  } finally { told.forEach((k, i) => { console[k] = old[i]; }); }
  check('클로드로 나간 머리글은 셋뿐이고 열쇠는 창구 것이다', claude.length === 1 && Object.keys(claude[0].headers).sort().join() === 'anthropic-version,content-type,x-api-key' && claude[0].headers['x-api-key'] === 'smoke-gate-key', claude.map((x) => Object.keys(x.headers)));
  check('바깥으로 나간 어떤 부름에도 증표가 없고, uid 는 출입증 칸 주소에만 있다', !sent.some((x) => leak(JSON.stringify(x))) && !sent.some((x) => JSON.stringify(x).includes(UID) && !(x.host.endsWith('firebasedatabase.app') && x.url.includes('/db_allow/' + UID + '.json'))));
  check('창구의 답에 증표도 uid 도 없다', answers.length === 6 && !answers.some((x) => leak(x) || x.includes(UID)), answers);
  check('로그에 까닭 줄([gate])은 있고 증표도 uid 도 없다', said.filter((x) => x.startsWith('[gate]')).length === 4 && !said.some((x) => leak(x) || x.includes(UID)), said);

  console.log('[8] 모델 이름');
  for (const m of ['constructor', '__proto__', 'toString', 'hasOwnProperty', 'gpt', '', undefined]) { r = await one(null, { body: ask({ model: m }) }); check(`모델 ${m === undefined ? '없음' : `«${m}»`} → 403 «허용되지 않은 모델»`, r.status === 403 && r.body.error.message.startsWith('허용되지 않은 모델') && W.ai === 0 && W.spendHits === 0, r); }

  console.log('[9] 증표를 싣지 않는 옛 앱(진짜 chatAnswer·aiCall)은 제미나이 답을 낸다');
  reset(); const a = await oldApp(fresh(file));
  check('대화 — 401 뒤 제미나이 답', a.chatWay === '클로드 401,제미나이 200' && a.chat.includes('제미나이 답'), a);
  check('사진 — 401 뒤 제미나이 답', a.picWay === '클로드 401,제미나이 200' && a.pic.includes('제미나이 답'), a);
  check('그동안 클로드 부름 0', W.ai === 0, W.ai);
  check('모르는 바깥을 부르지 않았다', W.bad.length === 0, W.bad);
}

process.exitCode = 1;                 // 끝줄까지 못 가고 끝나면 걸린 것으로 본다
setInterval(() => {}, 1000);
(async () => {
  process.env.CLAUDE_KEY = 'smoke-gate-key'; process.env.GEMINI_KEY = 'smoke-gem-key'; delete process.env.DAY_USD; delete process.env.MONTH_USD;
  const err0 = console.error; console.error = () => {};
  buildApp();
  if (only) await suite(path.relative(ROOT, only), only);
  else {
    await suite('소스 index.js', path.join(DIR, 'index.js'));
    await suite('묶음 deploy_bundle.js', path.join(DIR, 'deploy_bundle.js'));
  }
  console.error = err0;
  console.log(`\n${bad ? '✗' : '✓'} 창구 문지기 연막 — 통과 ${good} · 걸림 ${bad}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('✗ 연막 오류', e && e.stack); process.exit(1); });
