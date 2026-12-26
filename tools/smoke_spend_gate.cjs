// 창구 돈 셈 연막검사(2.1 에 생김 · 지금 창구 2.2) — 클로드 하루·한 달 셈을 DB 한 칸(db_req/ai_spend)에 적고, 셈이 안 되면 클로드를 부르지 않는가.
//   가짜 DB 는 실제 Firebase REST 규격으로 답한다 — ETag 는 값의 해시이고 머리글(X-Firebase-ETag)을 보낸 읽기에만 온다 · 빈 칸은 null_etag · 조건부 PUT(if-match) 불일치 412 · PATCH 에 if-match 는 400.
//   여러 인스턴스는 창구 모듈을 따로 여러 번 불러 흉내 낸다. 바깥으로 나가지 않는다(모르는 주소는 던진다).
//   2.2 부터 클로드 길 앞에 문지기가 있다 — 부름마다 가짜 공개키로 서명한 증표와 산 출입증을 싣는다(문지기 자체는 smoke_gate22.cjs 가 본다).
//   실행 — node tools/smoke_spend_gate.cjs <repoRoot> [--only 다른 index.js·묶음(옛 창구와 견줄 때)]
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib'), os = require('os'), Module = require('module');
const ROOT = path.resolve(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.join(__dirname, '..'));
const only = process.argv.indexOf('--only') > 0 ? path.resolve(process.argv[process.argv.indexOf('--only') + 1]) : '';
const DIR = path.join(ROOT, 'server/claude-proxy');
const CELL = 'db_req/ai_spend';
const ORIGIN = 'https://greenmarine26.github.io';
const OPUS = 'claude-opus-5-5', SONNET = 'claude-sonnet-5-5', HAIKU = 'claude-haiku-5-5';   // [4,20] · [2,10] · [0.1,0.5]
let bad = 0, good = 0;
const check = (n, ok, info) => { if (ok) good++; else bad++; console.log((ok ? '  ✓ ' : '  ✗ ') + n + (ok ? '' : ' — ' + (info === undefined ? '' : typeof info === 'string' ? info : JSON.stringify(info)))); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const near = (a, b, e = 1e-5) => Math.abs(Number(a) - b) <= e;

// ── 시계(한국 시각을 옮겨 본다) ──
const realNow = Date.now.bind(Date);
let shift = 0;
Date.now = () => realNow() + shift;
const setKst = (s) => { shift = Date.parse(s + '+09:00') - realNow(); };

// ── 문지기를 지나는 증표 — 가짜 공개키로 서명한 익명 로그인 증표(지금 시계 기준) ──
const KEYS = crypto.generateKeyPairSync('rsa', { modulusLength: 2048, publicKeyEncoding: { type: 'spki', format: 'pem' }, privateKeyEncoding: { type: 'pkcs8', format: 'pem' } }), UID = 'uidSpendSmoke';
function goodToken() {
  const j = (o) => Buffer.from(JSON.stringify(o)).toString('base64url'), sec = Math.floor(Date.now() / 1000);
  const t = j({ alg: 'RS256', kid: 'k' }) + '.' + j({ iss: 'https://securetoken.google.com/greenmarinetally', aud: 'greenmarinetally', sub: UID, iat: sec - 60, exp: sec + 3000 });
  return t + '.' + crypto.sign('RSA-SHA256', Buffer.from(t), KEYS.privateKey).toString('base64url');
}

// ── 가짜 바깥 — 메타데이터 토큰 · RTDB REST · 앤트로픽 · 제미나이 ──
const W = {};
function reset() {
  Object.assign(W, { cell: null, reads: 0, puts: 0, dbHits: 0, ai: 0, count: 0, countBody: null, countReply: () => ({ status: 200, json: { input_tokens: 3000 } }), gem: 0, lat: 0, aiLat: 0, onDb: null, onToken: null, afterGet: null, log: [], badUrl: [],
    aiReply: () => ({ status: 200, json: { type: 'message', content: [{ type: 'text', text: '네' }], usage: { input_tokens: 1000, output_tokens: 100 } } }) });
}
const etagOf = (v) => (v === null || v === undefined ? 'null_etag' : crypto.createHash('sha1').update(JSON.stringify(v)).digest('base64'));
const reply = (status, body, headers = {}) => new Response(status === 204 ? null : typeof body === 'string' ? body : JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });
const hang = (signal, deaf) => new Promise((_, no) => { if (!deaf && signal) signal.addEventListener('abort', () => no(signal.reason || new Error('aborted'))); });
global.fetch = async (url, opt = {}) => {
  const u = new URL(String(url)), method = opt.method || 'GET', h = new Headers(opt.headers || {});
  if (u.hostname === 'metadata.google.internal') { if (W.onToken) return W.onToken(); return reply(200, { access_token: 'T', expires_in: 3600 }); }
  if (u.hostname === 'www.googleapis.com' && u.pathname.includes('securetoken@system')) return reply(200, { k: KEYS.publicKey }, { 'cache-control': 'max-age=20000' });
  if (u.hostname.endsWith('firebasedatabase.app')) {
    W.dbHits++;
    const p = decodeURIComponent(u.pathname).replace(/^\//, '').replace(/\.json$/, '');
    if (u.searchParams.get('access_token') !== 'T' && h.get('authorization') !== 'Bearer T') return reply(401, { error: 'Unauthorized' });
    if (p === 'db_allow/' + UID && method === 'GET') return reply(200, { apps: { tally: 1 } });   // 문지기가 읽는 산 출입증
    if (p !== CELL) return p === 'admin_guard' && method === 'GET' ? reply(200, null) : p === '' ? reply(200, { admin_guard: true, voyages: true }) : reply(400, { error: '연막이 모르는 칸 ' + p });
    if (W.lat) await sleep(W.lat);
    const tag = h.get('x-firebase-etag') === 'true';
    if (method === 'GET') {
      W.reads++;
      const over = W.onDb && await W.onDb('GET', W.reads, opt); if (over) return over;
      const v = W.cell, r = reply(200, v, tag ? { etag: etagOf(v) } : {});
      if (W.afterGet) W.afterGet(W.reads);
      return r;
    }
    if (method === 'PATCH' && h.get('if-match')) return reply(400, { error: 'if-match not supported for PATCH' });
    if (method !== 'PUT' && method !== 'PATCH') return reply(405, { error: 'method' });
    if (opt.body === undefined) return reply(400, { error: 'no body' });
    W.puts++;
    const over = W.onDb && await W.onDb('PUT', W.puts, opt); if (over && over !== 'lost') return over;
    if (method === 'PUT') {
      const m = h.get('if-match');
      if (m && m !== etagOf(W.cell)) return reply(412, W.cell, { etag: etagOf(W.cell) });
      W.cell = JSON.parse(opt.body);
    } else W.cell = { ...(W.cell || {}), ...JSON.parse(opt.body) };
    W.log.push('put');
    if (over === 'lost') throw new TypeError('fetch failed');   // 적혔는데 답을 잃음
    return reply(200, W.cell, tag ? { etag: etagOf(W.cell) } : {});
  }
  if (u.hostname === 'api.anthropic.com' && u.pathname === '/v1/messages/count_tokens') {   // 문서 — model·messages 필수 · url·file 원천과 서버 도구는 400 · max_tokens 는 받는 칸에 없다
    W.count++; W.log.push('count'); W.countBody = JSON.parse(opt.body);
    if (!h.get('x-api-key') || h.get('anthropic-version') !== '2023-06-01' || W.countBody.tools || 'max_tokens' in W.countBody) return reply(400, { type: 'error', error: { type: 'invalid_request_error' } });
    const a = await W.countReply(W.countBody, opt);
    return a.hang ? hang(opt.signal) : a.text !== undefined ? reply(a.status, a.text) : reply(a.status, a.json);
  }
  if (u.hostname === 'api.anthropic.com') {
    W.ai++; W.log.push('ai');
    if (W.aiLat) await sleep(W.aiLat);
    const a = await W.aiReply(JSON.parse(opt.body), W.ai, opt);
    if (a.hang) return hang(opt.signal);
    return a.text !== undefined ? reply(a.status, a.text) : reply(a.status, a.json);
  }
  if (u.hostname === 'generativelanguage.googleapis.com') { W.gem++; return reply(200, { candidates: [] }); }
  W.badUrl.push(u.hostname); throw new Error('연막 — 모르는 주소 ' + u.hostname);
};

// ── 앱의 실제 부름 모으기 — 앱 소스의 함수를 그대로 돌려 창구로 보내는 몸통을 받아 둔다(가짜 화면·가짜 네트워크) ──
let APP = [];
const APPDIR = fs.mkdtempSync(path.join(os.tmpdir(), 'spend21_')), src = (f) => JSON.stringify(path.join(ROOT, 'src', f)), APPJS = path.join(APPDIR, 'app.cjs');
process.on('exit', () => fs.rmSync(APPDIR, { recursive: true, force: true }));
function buildApp() {
  fs.writeFileSync(path.join(APPDIR, 'in.js'), `export { aiCall, ocrStowagePdf } from ${src('gemini.js')};\nexport { ocrReeferTemps, ocrImageContainers, ocrPortMisCapture } from ${src('mixerUpload.js')};\nexport { sheetRequestBody } from ${src('sheetPhoto.js')};\nexport { esealRequestBody } from ${src('esealPhoto.js')};\nexport { translateQuestion, chatAnswer, dataAnswer, getMirConfig } from ${src('mir.js')};\n`);
  require(path.join(ROOT, 'node_modules/esbuild')).buildSync({ entryPoints: [path.join(APPDIR, 'in.js')], bundle: true, platform: 'node', format: 'cjs', outfile: APPJS, loader: { '.js': 'jsx', '.png': 'dataurl' }, jsx: 'automatic', external: ['firebase', 'firebase/*'], nodePaths: [path.join(ROOT, 'node_modules')], logLevel: 'error' });
}
/** 가짜 화면을 깔고 fn 을 돌린 뒤 걷는다 */
async function inApp(fetchFn, fn) {
  const G = global, old = { fetch: G.fetch, warn: console.warn, now: Date.now };
  G.window = G; G.addEventListener = () => {}; G.dispatchEvent = () => true;
  G.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  G.document = { addEventListener() {}, dispatchEvent: () => true, querySelector: () => null, documentElement: { style: {}, setAttribute() {} }, body: { style: {} } };
  G.Image = class { set src(_) { setTimeout(() => this.onerror && this.onerror(), 0); } };   // 줄이기 실패 → 앱은 원본을 그대로 보낸다
  G.FileReader = class { readAsDataURL(b) { this.result = 'data:x;base64,' + Buffer.from(b.bytes).toString('base64'); setTimeout(() => this.onload(), 0); } };
  const mkUrl = URL.createObjectURL, rvUrl = URL.revokeObjectURL; URL.createObjectURL = () => 'blob:x'; URL.revokeObjectURL = () => {};
  console.warn = () => {}; G.fetch = (u, o = {}) => fetchFn(String(u), o, old.fetch);
  try { return await fn(); } finally { G.fetch = old.fetch; console.warn = old.warn; Date.now = old.now; URL.createObjectURL = mkUrl; URL.revokeObjectURL = rvUrl; delete G.window; delete G.document; delete G.localStorage; }
}
const freshApp = () => { delete require.cache[APPJS]; return require(APPJS); };
const PROXY = /^https:\/\/claude-proxy-[^/]+\/?$/;
/** 앱의 진짜 aiCall 로 PDF 한 통 뒤 사진 한 장 — 창구는 h, 지나간 길을 돌려준다. 머리글은 앱이 만든 그대로 넘긴다(증표를 싣는 것은 앱의 src/claudePass.js — 없으면 401 로 걸린다) */
async function pdfThenPhoto(h) {
  const way = [], part = (mt) => ({ contents: [{ parts: [{ text: '읽어라' }, { inline_data: { mime_type: mt, data: 'AAAA' } }] }] });
  global.DbPass = { token: async () => goodToken() };   // 앱이 증표를 얻는 손(window.DbPass)
  try { await inApp(async (u, o, out) => {
    if (u.includes('/mir_config.json')) return reply(200, { claudeProxy: true, geminiProxy: true, enabled: true });
    if (PROXY.test(u)) { const q = await call(h, JSON.parse(o.body), { headers: o.headers || {} }); way.push('클로드 ' + q.status); return reply(q.status, q.body); }
    if (/^https:\/\/claude-proxy-[^/]+\/gemini\//.test(u)) { way.push('제미나이'); return reply(200, { candidates: [] }); }
    return u.includes('ai_spend') || u.includes('db_allow') || !u.includes('firebasedatabase') ? out(u, o) : reply(200, null);
  }, async () => { const M = freshApp(); way.push('PDF'); await M.aiCall('stowagePdf', part('application/pdf'), { timeoutMs: 180000 }); way.push('사진'); await M.aiCall('sheetPhoto', part('image/jpeg'), { timeoutMs: 90000 }); }); } finally { delete global.DbPass; }
  return way;
}
async function appBodies() {
  buildApp();
  const got = []; let label = '';
  const net = async (u, o) => {
    if (u.includes('/mir_config.json')) return reply(200, { claudeProxy: true, geminiProxy: true, enabled: true, webSearchUsd: 3 });
    if (PROXY.test(u)) { got.push([label, JSON.parse(o.body)]); return reply(200, { type: 'message', content: [{ type: 'text', text: '{"canonical":"","window":""}' }], stop_reason: 'end_turn', usage: { input_tokens: 10, output_tokens: 5 } }); }
    return reply(200, o.method === 'POST' ? { name: 'x' } : null);
  };
  const file = { bytes: Buffer.from('%PDF-1.4 smoke'), size: 14, type: 'image/jpeg', name: 'a.jpg' }, b64 = file.bytes.toString('base64');
  const run = async (who, M) => {
    const cfg = await M.getMirConfig(true), ctx = { app: who === '콘앱' ? 'cone' : 'tally', containers: [] };
    const go = async (n, f) => { label = who + ' ' + n; const k = got.length; try { await f(); } catch (e) { /* 답 풀이 실패는 보지 않는다 — 보낸 몸통만 */ } if (got.length === k) got.push([label + '(보낸 것이 없음)', null]); };
    if (M.askMirModel) { await go('미르', () => M.askMirModel('요즘 기분이 어때', ctx, () => null, {})); await go('미르 웹 검색', () => M.askMirModel('오늘 가요차트 1위 알려줘', ctx, () => null, {})); return; }
    await go('번역(하이쿠→오퍼스)', () => M.translateQuestion('이거 뭐라노', ctx, cfg));
    await go('대화(오퍼스)', () => M.chatAnswer('요즘 기분이 어때', ctx, cfg));
    await go('대화(소네트 · thinking)', () => M.chatAnswer('요즘 기분이 어때', ctx, { ...cfg, claudeModel: SONNET }));
    await go('웹 검색', () => M.chatAnswer('오늘 가요차트 1위 알려줘', ctx, cfg));
    await go('자료 답', () => M.dataAnswer('리퍼 몇 대야', ctx, cfg));
    await go('엠티실 사진', () => M.aiCall('esealPhoto', M.esealRequestBody(b64)));
    await go('베이 수기 사진', () => M.aiCall('sheetPhoto', M.sheetRequestBody(b64)));
    await go('리퍼 사진', () => M.ocrReeferTemps(file)); await go('리스트 사진', () => M.ocrImageContainers(file)); await go('PORT-MIS 캡처', () => M.ocrPortMisCapture(file)); await go('PDF 베이', () => M.ocrStowagePdf(file));
  };
  await inApp(net, async () => {
    await run('검수앱', freshApp());
    await run('콘앱', new Function(fs.readFileSync(path.join(ROOT, 'public/mir-core.js'), 'utf8') + '\nreturn ConeMir;')());
  });
  return got;
}

// ── 창구를 새 인스턴스로 부르기 ──
const load0 = Module._load;
let caught = null;
Module._load = function (id, ...a) { return id === '@google-cloud/functions-framework' ? { http: (_, f) => { caught = f; } } : load0.call(this, id, ...a); };
function fresh(file) {
  const dir = path.dirname(file);
  for (const k of Object.keys(require.cache)) if (path.dirname(k) === dir) delete require.cache[k];
  caught = null; require(file); return caught;
}
/** 부름 하나 → { status, body, ms } · 증표는 늘 싣는다. headers 를 주면 그 머리글만 그대로 넘긴다 */
function call(h, body, { method = 'POST', p = '/', origin = ORIGIN, headers = { 'x-api-key': goodToken() } } = {}) {
  const hd = Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]));
  return new Promise((done, no) => {
    const t0 = realNow(); let st = 200;
    const end = (b) => { W.log.push('answer'); done({ status: st, body: b, ms: realNow() - t0 }); };
    const res = { set() { return res; }, status(s) { st = s; return res; }, json(b) { end(JSON.parse(JSON.stringify(b))); return res; }, send(b) { end(b); return res; }, write() {}, end() { end(''); } };
    Promise.resolve(h({ method, path: p, body: body === undefined ? undefined : JSON.parse(JSON.stringify(body)), get: (k) => (k.toLowerCase() === 'origin' ? origin : hd[k.toLowerCase()]) }, res)).catch(no);
  });
}
const ask = (model = OPUS, max = 1000, more = {}) => ({ model, max_tokens: max, messages: [{ role: 'user', content: '안녕' }], ...more });
const usage = (i, o, more = {}) => () => ({ status: 200, json: { type: 'message', content: [{ type: 'text', text: '네' }], usage: { input_tokens: i, output_tokens: o, ...more } } });
const err = (status, type) => () => ({ status, json: { type: 'error', error: { type, message: type } } });
// 셈 칸의 꼴 — { day, month, dayU, monthU, dayN, monthN, at } · U 는 100만분의 1달러(정수)
const seed = (dayUsd, monthUsd, day = '2026-12-26', month = day.slice(0, 7)) => ({ day, month, dayU: Math.round(dayUsd * 1e6), monthU: Math.round(monthUsd * 1e6), dayN: 1, monthN: 1, at: 1 });
const dU = () => (W.cell ? W.cell.dayU / 1e6 : NaN), mU = () => (W.cell ? W.cell.monthU / 1e6 : NaN);

async function suite(name, file) {
  console.log(`\n■ ${name}`);
  const NOON = '2026-12-26T12:00:00';
  const one = async (setup, body = ask(), n = 1) => { reset(); setKst(NOON); if (setup) setup(); const h = fresh(file); let r; for (let i = 0; i < n; i++) r = await call(h, body); return r; };

  console.log('[1] GET — ok 와 창구 번호만');
  reset(); setKst(NOON);
  let h = fresh(file), r = await call(h, undefined, { method: 'GET', origin: '' });
  check('GET 답은 {ok:true, ver:"2.2"} 뿐이고 DB 를 건드리지 않는다', JSON.stringify(r.body) === '{"ok":true,"ver":"2.2"}' && W.dbHits === 0, r.body);

  console.log('[2] 다시 떠도 셈이 이어진다');
  reset(); setKst(NOON); W.aiReply = usage(250000, 0);   // 1달러
  const seen = [];
  for (let i = 0; i < 5; i++) seen.push((await call(fresh(file), ask())).status);   // 부를 때마다 새 인스턴스
  check('부를 때마다 새로 떠도 하루 3달러에서 끊긴다(1달러씩 셋 뒤 403)', seen.join() === '200,200,200,403,403' && W.ai === 3, seen);
  check('DB 셈이 실제 값(3달러)과 같다', near(dU(), 3) && near(mU(), 3), W.cell);
  r = await one(() => { W.cell = seed(0, 29.999, '2026-12-25'); });
  check('한 달 30달러에 닿으면 날이 새것이어도 403 · 부르지 않는다', r.status === 403 && W.ai === 0 && r.body.type === 'error', r);
  r = await one(() => { W.cell = seed(3, 3); });
  check('하루 3달러에 닿은 칸이면 403 · 칸을 고치지 않는다', r.status === 403 && W.ai === 0 && W.puts === 0, r);
  check('403 글이 앱이 읽는 꼴(error.message)', typeof (r.body.error || {}).message === 'string' && r.body.error.type === 'proxy_error', r.body);

  console.log('[3] 동시 부름');
  reset(); setKst(NOON); W.lat = 15; W.aiLat = 80; W.aiReply = usage(10, 8000);   // 한 번 0.16004
  let hs = [fresh(file), fresh(file), fresh(file)];
  let rs = await Promise.all(Array.from({ length: 30 }, (_, i) => call(hs[i % 3], ask(OPUS, 8000))));
  let ok = rs.filter((x) => x.status === 200).length;
  check('세 인스턴스 서른 번(한 번 0.16달러) — 3달러를 넘지 않고 나머지는 403', ok * 0.16004 <= 3.0001 && ok >= 15 && W.ai === ok && rs.every((x) => x.status === 200 || x.status === 403), { ok, ai: W.ai });
  check('셈이 하나도 사라지지 않는다(부른 수 × 실제 값)', near(dU(), ok * 0.16004, 1e-4) && W.cell.dayN === ok, { cell: W.cell, ok });
  reset(); setKst(NOON); W.lat = 60; W.aiLat = 50;
  hs = [fresh(file), fresh(file)];
  rs = await Promise.all(Array.from({ length: 20 }, (_, i) => call(hs[i % 2], ask(HAIKU))));
  check('작은 물음 스무 번을 동시에 — DB 가 느려도(60ms) 모두 답한다', rs.every((x) => x.status === 200) && W.ai === 20, rs.map((x) => x.status + '/' + x.ms).join(' '));
  check('스무 번의 실제 값이 모두 셈에 있다', near(dU(), 20 * (1000 * 0.1 + 100 * 0.5) / 1e6, 2e-5), W.cell);
  r = await one(() => { W.cell = seed(1, 5); let n = 0; W.afterGet = () => { if (n++ === 0) W.cell = seed(2, 6); }; });
  check('읽은 뒤 남이 고치면(412) 다시 읽어 그 위에 더한다', r.status === 200 && near(dU(), 2 + 0.006) && near(mU(), 6.006), W.cell);

  console.log('[4] 셈을 못 읽거나 못 적으면 부르지 않는다');
  const closed = async (n, setup, maxMs = 7000) => { const x = await one(setup); check(`${n} → 403 · 부름 0`, x.status === 403 && x.body.error.message.startsWith('창구가 쓴 돈을 셀 수 없어') && W.ai === 0 && x.ms < maxMs, { st: x.status, ai: W.ai, ms: x.ms }); return x; };
  await closed('읽기 500', () => { W.onDb = (m) => (m === 'GET' ? reply(500, { error: 'x' }) : null); });
  await closed('읽기 401', () => { W.onDb = (m) => (m === 'GET' ? reply(401, { error: 'x' }) : null); });
  await closed('읽기 끊김', () => { W.onDb = (m) => { if (m === 'GET') throw new TypeError('fetch failed'); }; });
  await closed('읽은 몸통이 JSON 이 아님', () => { W.onDb = (m) => (m === 'GET' ? reply(200, '<html>', { etag: 'x' }) : null); });
  await closed('쓰기 500', () => { W.onDb = (m) => (m === 'PUT' ? reply(500, { error: 'x' }) : null); });
  await closed('쓰기 끊김', () => { W.onDb = (m) => { if (m === 'PUT') throw new TypeError('fetch failed'); }; });
  await closed('ETag 가 안 옴(조건부 쓰기를 못 함)', () => { W.onDb = (m) => (m === 'GET' ? reply(200, seed(0, 0)) : null); });
  await closed('늘 412', () => { W.onDb = (m) => (m === 'PUT' ? reply(412, null, { etag: 'z' }) : null); });
  await closed('읽기가 답이 없음', () => { W.onDb = (m, _, o) => (m === 'GET' ? hang(o.signal) : null); });
  await closed('쓰기가 답이 없음(끊기 신호도 안 들음)', () => { W.onDb = (m) => (m === 'PUT' ? hang(null, true) : null); });
  for (const [n, c] of [['글자', 'x'], ['숫자', 3], ['true', true], ['목록', [1]], ['빈 객체에 가까움', { at: 1 }], ['돈이 글자', { ...seed(0, 0), dayU: '0' }], ['돈이 음수', { ...seed(0, 0), dayU: -5 }], ['달 셈 없음', { ...seed(1, 1), monthU: undefined }], ['하루가 달보다 큼', seed(2, 1)], ['날 꼴이 틀림', { ...seed(0, 0), day: '261226' }], ['날과 달이 다름', { ...seed(0, 0), month: '2026-11' }], ['앞날', seed(0, 0, '2099-01-01')]]) await closed(`깨진 칸 — ${n}`, () => { W.cell = JSON.parse(JSON.stringify(c)); });
  r = await one(() => { W.onDb = (m, n) => (m === 'GET' && n === 1 ? reply(503, {}) : null); });
  check('읽기가 한 번 끊겼다 되면 이어서 답한다', r.status === 200 && W.ai === 1, r.status);

  console.log('[5] 자정·달 넘김(한국 시각)');
  r = await one(() => { setKst('2026-12-27T00:00:05'); W.cell = seed(3, 10); });
  check('자정을 넘기면 하루 셈은 새로 · 달 셈은 이어진다', r.status === 200 && W.cell.day === '2026-12-27' && near(dU(), 0.006) && near(mU(), 10.006), W.cell);
  r = await one(() => { setKst('2026-12-26T08:59:00'); W.cell = seed(3, 10); });
  check('한국 아침 9시 전(UTC 로는 어제)에도 같은 날로 본다', r.status === 403 && W.ai === 0, r.status);
  r = await one(() => { setKst('2027-01-01T00:00:05'); W.cell = seed(3, 30, '2026-12-31'); });
  check('달을 넘기면 둘 다 새로', r.status === 200 && W.cell.month === '2027-01' && near(dU(), 0.006) && near(mU(), 0.006), W.cell);
  r = await one(() => { setKst('2026-12-26T23:59:58'); W.cell = seed(1, 5); W.aiReply = (b, n) => { setKst('2026-12-27T00:00:03'); W.cell = { ...seed(0.5, 5.5, '2026-12-27'), monthU: W.cell.monthU + 500000 }; return usage(1000, 100)(); }; });
  check('자정에 걸친 부름은 새 날 셈을 깎지 않고 달 셈만 고친다', r.status === 200 && near(dU(), 0.5) && near(mU(), 5 + 0.5 + 0.006), W.cell);
  r = await one(() => { setKst('2026-12-31T23:59:58'); W.cell = seed(1, 5, '2026-12-31'); W.aiReply = () => { setKst('2027-01-01T00:00:03'); W.cell = seed(0.5, 0.5, '2027-01-01'); return usage(1000, 100)(); }; });
  check('달에 걸친 부름은 새 달 셈을 건드리지 않는다', r.status === 200 && near(dU(), 0.5) && near(mU(), 0.5), W.cell);
  r = await one(() => { setKst('2026-12-26T23:59:59'); W.cell = seed(1, 5, '2026-12-27'); });
  check('시계가 조금 늦은 인스턴스가 새 날 셈을 어제로 되돌리지 않는다', r.status === 200 && W.cell.day === '2026-12-27' && near(dU(), 1.006), W.cell);

  console.log('[6] 실제 값으로 고치기 · 돌려주기');
  r = await one(() => { W.aiReply = usage(1000, 100, { cache_creation_input_tokens: 1000, cache_read_input_tokens: 1000, server_tool_use: { web_search_requests: 2 } }); });
  check('캐시·검색까지 실제 값(앞 판과 같은 셈)', near(dU(), (1000 + 1250 + 100) * 4 / 1e6 + 100 * 20 / 1e6 + 0.02), W.cell);
  check('부르기 전에 잡고 · 답을 보내기 전에 고친다', W.log.join() === 'put,ai,put,answer', W.log.join());
  r = await one(() => { W.cell = seed(0, 0); W.aiReply = usage(500000, 0); });
  check('실제가 예상보다 크면 큰 값으로(2달러)', near(dU(), 2), W.cell);
  for (const [st, t] of [[400, 'invalid_request_error'], [401, 'authentication_error'], [403, 'permission_error'], [404, 'not_found_error'], [413, 'request_too_large'], [429, 'rate_limit_error'], [500, 'api_error'], [504, 'timeout_error'], [529, 'overloaded_error']]) {
    r = await one(() => { W.cell = seed(1, 5); W.aiReply = err(st, t); });
    check(`거절 ${st} — 잡은 것을 돌려주고 답은 그대로`, r.status === st && near(dU(), 1) && near(mU(), 5) && W.puts === 2, { st: r.status, cell: W.cell });
  }
  const kept = async (n, reply2, status) => { const x = await one(() => { W.cell = seed(1, 5); W.aiReply = reply2; }); check(`${n} — 잡은 것을 돌려주지 않는다`, x.status === status && dU() > 1.02 && near(dU() - 1, mU() - 5) && W.puts >= 1, { st: x.status, cell: W.cell }); };
  await kept('연결 끊김', () => { throw new TypeError('fetch failed'); }, 504);
  await kept('시간 초과', () => { throw new DOMException('The operation was aborted due to timeout', 'TimeoutError'); }, 504);
  await kept('깨진 답(200)', () => ({ status: 200, text: '{"usage":{"inp' }), 200);
  await kept('깨진 거절(400 인데 JSON 이 아님)', () => ({ status: 400, text: '<html>' }), 400);
  await kept('usage 없는 200', () => ({ status: 200, json: { type: 'message', content: [] } }), 200);
  await kept('usage 가 숫자가 아님', () => ({ status: 200, json: { usage: { input_tokens: '1', output_tokens: null } } }), 200);
  await kept('usage 가 음수', () => ({ status: 200, json: { usage: { input_tokens: -9e6, output_tokens: 1 } } }), 200);
  await kept('JSON 아닌 502', () => ({ status: 502, text: '<html>bad gateway' }), 502);
  await kept('JSON 이지만 오류 꼴이 아닌 503', () => ({ status: 503, json: { message: 'x' } }), 503);
  r = await one(() => { W.aiReply = err(500, 'api_error'); }, ask(OPUS, 8000), 40);
  check('앤트로픽 장애(500)가 마흔 번 이어져도 하루가 닫히지 않는다', r.status === 500 && W.ai === 40 && dU() === 0, { st: r.status, ai: W.ai, cell: W.cell });

  console.log('[7] 뒷정리가 실패해도 답은 나간다');
  const tidy = async (n, onPut2, info) => { const x = await one(() => { W.cell = seed(1, 5); W.onDb = (m, k, o) => (m === 'PUT' && k >= 2 ? onPut2(k, o) : null); }); check(`${n} — 200 이 제때 나가고 셈은 줄지 않는다`, x.status === 200 && x.body.content[0].text === '네' && x.ms < 4500 && W.puts >= 2 && dU() >= 1.006 - 1e-9, { st: x.status, ms: x.ms, puts: W.puts, cell: W.cell }); if (info) info(); };
  await tidy('고치기 쓰기 500', () => reply(500, {}));
  await tidy('고치기 쓰기 끊김', () => { throw new TypeError('fetch failed'); });
  await tidy('고치기가 답이 없음', () => hang(null, true));
  await tidy('고치기가 적혔는데 답을 잃음', (k) => (k === 2 ? 'lost' : null), () => check('  두 번 돌려주지 않는다(정확히 실제 값)', near(dU(), 1.006), W.cell));
  r = await one(() => { W.cell = seed(1, 5); W.onDb = (m, k) => { if (m === 'GET' && k >= 2) W.cell = 'x'; return null; }; });
  check('고칠 때 칸이 깨져 있으면 덮지 않고 답은 나간다', r.status === 200 && W.cell === 'x', W.cell);

  console.log('[8] 넉넉한 예상 — 잡은 값이 실제보다 작지 않다(부르는 동안의 칸을 본다)');
  const heldOf = async (body) => { let held = 0; await one(() => { W.cell = seed(0, 0); W.aiReply = () => { held = dU(); return usage(1, 1)(); }; }, body); return { held, ai: W.ai }; };
  const ko = '컨테이너 검수 '.repeat(500);
  let x = await heldOf(ask(OPUS, 1000, { messages: [{ role: 'user', content: ko }] }));
  check('한글 4천 자 · 출력 1000 — 글자마다 한 토큰 넘게 잡는다', x.held >= (ko.length * 4 + 1000 * 20) / 1e6 && x.held < 0.2, x);
  x = await heldOf(ask(OPUS, 32000)); check('max_tokens 32000 은 8000 으로 깎은 값으로 잡는다', x.held >= 0.16 && x.held < 0.2, x);
  x = await heldOf(ask(OPUS, -1e9)); check('max_tokens 가 음수여도 셈을 깎지 않는다', x.held > 0, x);
  x = await heldOf(ask(SONNET, 1000, { tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 1 }] }));
  check('웹 검색 한 번 — 실측 0.0465달러(입력 16,505)보다 넉넉하고 0.1 안쪽', x.held >= 0.0465 && x.held < 0.1, x);
  let y = await heldOf(ask(SONNET, 1000, { tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 5 }] }));
  check('검색 다섯 번(가장 많음)은 통과하고 훨씬 크게 잡는다', y.ai === 1 && y.held > x.held * 5, y);
  //  하이쿠 5.5 긴 글 — 입력 전체가 10만 토큰을 넘으면 0.50·2.50달러(문서 about-claude/pricing)
  for (const [n, u, usd] of [['100000', usage(100000, 1000), 0.0105], ['100001', usage(100001, 1000), 0.0525005], ['캐시까지 더해 100000', usage(90000, 1000, { cache_creation_input_tokens: 5000, cache_read_input_tokens: 5000 }), (90000 + 6250 + 500) * 0.1 / 1e6 + 0.0005], ['캐시까지 더해 100001', usage(90000, 1000, { cache_creation_input_tokens: 5000, cache_read_input_tokens: 5001 }), (90000 + 6250 + 500.1) * 0.5 / 1e6 + 0.0025]]) {
    r = await one(() => { W.aiReply = u; }, ask(HAIKU)); check(`하이쿠 실제 값 — 입력 ${n}`, r.status === 200 && near(dU(), usd, 2e-6), W.cell);
  }
  r = await one(() => { W.aiReply = usage(100001, 1000); }, ask(SONNET)); check('소네트·오퍼스는 긴 글도 같은 값', near(dU(), 0.210002, 2e-6), W.cell);
  const len0 = Buffer.byteLength(JSON.stringify(ask(HAIKU, 1000, { messages: [{ role: 'user', content: '' }] }))) + 2000, long = (n) => ask(HAIKU, 1000, { messages: [{ role: 'user', content: 'a'.repeat(n - len0) }] });   // 2000 = 늘 더하는 입력
  x = await heldOf(long(100000)); y = await heldOf(long(100001));
  check('하이쿠 예상 — 잡는 입력 100000 은 싼 값 · 100001 은 비싼 값', near(x.held, 0.0105, 1e-6) && near(y.held, 0.0525005, 1e-6), [x, y]);
  r = await one(() => { W.aiReply = usage(900000, 1); }, ask(HAIKU, 1, { messages: [{ role: 'user', content: 'a'.repeat(900000) }] }), 30);
  check('하이쿠 90만 토큰을 이어 불러도 가격표 값으로 3달러에서 막힌다', r.status === 403 && W.ai === 6 && near(dU(), 6 * 0.4500025, 1e-4), { ai: W.ai, cell: W.cell });
  const pic = (data, mt = 'image/jpeg', type = 'image') => ({ type, source: { type: 'base64', media_type: mt, data } });
  const img = (n) => ({ messages: [{ role: 'user', content: Array.from({ length: n }, () => pic('A'.repeat(5e4))) }] });
  x = await heldOf(ask(OPUS, 8000, img(1))); check('사진 한 장 — 글자 수가 아니라 장수로 잡는다', x.held > 0.16 && x.held < 0.25 && x.ai === 1, x);
  let short = [];   // 한 장 상한 4,784(고해상도 모델 · 문서 vision) — 장수가 많아도 예상이 작지 않다
  for (const n of [1, 5, 20, 50, 100]) { x = await heldOf(ask(HAIKU, 1, img(n))); if (!(x.ai === 1 && x.held >= n * 4784 * 0.1 / 1e6)) short.push([n, x.held]); }
  check('사진 1·5·20·50·100장 — 장수 × 4,784 토큰보다 늘 크게 잡는다', !short.length, short);

  console.log('[8-2] 문서(PDF)는 앤트로픽이 센 값으로 — 창구는 풀지 않는다');
  const doc = (data = 'JVBERi0xLjQK') => pic(data, 'application/pdf', 'document');
  const withDoc = (more = {}, model = SONNET, max = 8000) => ask(model, max, { messages: [{ role: 'user', content: [{ type: 'text', text: '읽어라' }, doc()] }], ...more });
  const counts = (n) => () => ({ status: 200, json: { input_tokens: n } });
  let held = 0;
  r = await one(() => { W.countReply = counts(100000); W.aiReply = () => { held = dU(); return usage(100000, 10)(); }; }, withDoc({ system: '규칙' }));
  check('센 뒤에 잡고 부른다(세기 → 잡기 → 부름 → 고치기 → 답)', r.status === 200 && W.log.join() === 'count,put,ai,put,answer', W.log.join());
  check('센 값에 1할을 더해 잡고 끝나면 실제 값으로', held >= (110000 * 2 + 8000 * 10) / 1e6 && held < 0.32 && near(dU(), 0.2001), { held, cell: W.cell });
  check('세기에 model·messages·system 을 그대로 보낸다', !!W.countBody && Object.keys(W.countBody).sort().join() === 'messages,model,system' && W.countBody.messages[0].content[1].source.data === 'JVBERi0xLjQK', W.countBody && Object.keys(W.countBody));
  const noCount = async (n, fn, maxMs = 1000) => { const q = await one(() => { W.countReply = fn; }, withDoc()); check(`세지 못하면 400 — ${n} · messages 부름 0 · 잡은 것 0`, q.status === 400 && !/credit|balance|billing|api key|authentic|permission|usage|limit/i.test(q.body.error.message) && W.ai === 0 && W.count === 1 && W.puts === 0 && q.ms < maxMs, { st: q.status, ai: W.ai, count: W.count, ms: q.ms }); };
  await noCount('400', err(400, 'invalid_request_error'));
  await noCount('429', err(429, 'rate_limit_error'));
  await noCount('500', err(500, 'api_error'));
  await noCount('깨진 답', () => ({ status: 200, text: '{"input' }));
  await noCount('수가 없음', () => ({ status: 200, json: {} }));
  await noCount('수가 글자', () => ({ status: 200, json: { input_tokens: '5' } }));
  await noCount('수가 0', counts(0));
  await noCount('음수', counts(-5));
  await noCount('끊김', () => { throw new TypeError('fetch failed'); });
  await noCount('답이 없음(5초 끝)', () => ({ hang: true }), 6000);
  r = await one(() => { W.countReply = counts(100001); W.aiReply = () => { held = dU(); return usage(1, 1)(); }; }, withDoc({}, HAIKU, 1000));
  check('하이쿠 문서도 10만을 넘으면 비싼 값으로 잡는다', held >= 100001 * 1.1 * 0.5 / 1e6, held);
  const early = async (n, setup) => { const q = await one(setup, withDoc()); check(`${n} — 세기 부름도 하지 않는다`, q.status === 403 && W.count === 0 && W.ai === 0 && W.puts === 0, { st: q.status, count: W.count }); };
  await early('하루 한도에 닿음', () => { W.cell = seed(3, 3); });
  await early('한 달 한도에 닿음', () => { W.cell = seed(0, 30, '2026-12-25'); });
  await early('셈 칸이 깨짐', () => { W.cell = 'x'; });
  await early('DB 가 안 됨', () => { W.onDb = () => reply(500, {}); });
  reset(); setKst(NOON); W.aiLat = 60; W.lat = 5; W.countReply = counts(537500); W.aiReply = usage(537500, 1);   // 검수 rev/t3 — 글자 215만 자 PDF 를 두 벌에 예순 번
  hs = [fresh(file), fresh(file)];
  rs = await Promise.all(Array.from({ length: 60 }, (_, i) => call(hs[i % 2], withDoc({}, OPUS, 1))));
  check('글이 아주 많은 PDF 를 동시에 예순 번 — 실제 쓴 돈이 3달러를 넘지 않는다', W.ai === 1 && W.ai * 537500 * 4 / 1e6 <= 3 && near(dU(), 2.15002), { ai: W.ai, cell: W.cell });
  //  검수 rev/t4·t5 — 같은 압축 칸을 표시 500개가 가리키는 PDF 셋. 이 창구의 다른 길(로그인·출입)이 멈추면 안 된다
  const bomb = Buffer.concat([Buffer.from('/Type/ObjStm '.repeat(500) + 'stream\n', 'latin1'), zlib.deflateSync(Buffer.alloc(4 * 1024 * 1024 - 10, ' '), { level: 9 })]).toString('base64');
  for (const [n, setup] of [['셈이 될 때', null], ['셈이 막혔을 때', () => { W.cell = { day: '2099-01-01' }; }]]) {
    reset(); setKst(NOON); if (setup) setup(); h = fresh(file);
    const t = realNow(), big = call(h, ask(HAIKU, 1, { messages: [{ role: 'user', content: [doc(bomb), doc(bomb), doc(bomb)] }] })), g = await call(h, { op: 'keys' }, { p: '/guard' });
    const ms = realNow() - t; await big;
    check(`눌러 담은 PDF 가 와도 /guard 가 바로 답한다(${n})`, g.status === 200 && ms < 500, ms);
  }

  console.log('[8-3] 본문 — 앱이 쓰는 꼴만');
  const shut = async (n, body) => { const q = await one(null, body); check(`막음 403 — ${n}`, q.status === 403 && W.ai === 0 && W.count === 0 && W.reads === 0, { st: q.status, ai: W.ai, count: W.count }); };
  const fake = { source: { type: 'base64', media_type: 'image/png', data: 'word '.repeat(6e5) } };
  for (const [k, v] of [['output_config', { format: { type: 'json_schema', schema: { default: fake } } }], ['metadata', fake], ['inference_geo', 'us'], ['service_tier', 'auto'], ['speed', 'fast'], ['mcp_servers', []], ['container', 'c'], ['tool_choice', { type: 'auto' }], ['cache_control', { type: 'ephemeral' }], ['stream', false]]) await shut('모르는 맨 위 칸 ' + k, ask(OPUS, 1, { [k]: v }));
  const msg = (...c) => ask(OPUS, 1, { messages: [{ role: 'user', content: c }] });
  await shut('주소로 보낸 사진', msg({ type: 'image', source: { type: 'url', url: 'https://a/b.png' } }));
  await shut('주소로 보낸 문서', msg({ type: 'document', source: { type: 'url', url: 'https://a/b.pdf' } }));
  await shut('파일 문서', msg({ type: 'document', source: { type: 'file', file_id: 'f' } }));
  await shut('글 문서', msg({ type: 'document', source: { type: 'text', media_type: 'text/plain', data: 'x' } }));
  await shut('덩이를 담은 문서', msg({ type: 'document', source: { type: 'content', content: [doc()] } }));
  await shut('source 없는 사진', msg({ type: 'image' }));
  await shut('사진이라 적은 PDF', msg(pic('AAAA', 'application/pdf')));
  await shut('도구 답 속 문서', msg({ type: 'tool_result', tool_use_id: 't', content: [doc()] }));
  await shut('도구 부름 속 사진 꼴 글', msg({ type: 'tool_use', id: 't', name: 'web_search', input: fake }));
  await shut('messages 가 목록이 아님', ask(OPUS, 1, { messages: { 0: 'a' } }));
  const ws = { type: 'web_search_20250305', name: 'web_search', max_uses: 1 };
  for (const [n, t] of [['새 검색 도구', { ...ws, type: 'web_search_20260318' }], ['type 없음', { name: 'web_search', max_uses: 1 }], ['횟수 없음', { ...ws, max_uses: undefined }], ['횟수 0', { ...ws, max_uses: 0 }], ['횟수 6', { ...ws, max_uses: 6 }], ['횟수 1000', { ...ws, max_uses: 1000 }], ['횟수 1.5', { ...ws, max_uses: 1.5 }], ['횟수가 글자', { ...ws, max_uses: '1' }], ['둘째만 틀림', null]]) await shut('검색 도구 ' + n, ask(SONNET, 1, { tools: t ? [t] : [ws, { ...ws, max_uses: 9 }] }));
  await shut('문서와 검색을 함께', { ...msg(doc()), tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 1 }] });
  for (const [n, body] of [['글 덩이 안', msg({ type: 'text', text: 'a', ...fake })], ['사진 source 의 다른 칸', msg({ type: 'image', source: { ...fake.source, data: 'A', note: fake.source.data } })], ['system 안', ask(OPUS, 1, { system: [{ type: 'text', text: 'a', ...fake }] })], ['검색 도구 안', ask(OPUS, 1, { tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 1, ...fake }] })]]) {
    r = await one(null, body); check(`사진 꼴로 숨긴 3MB 글 — ${n} · 글로 세어 막는다`, r.status === 403 && W.ai === 0, r.status);
  }

  console.log('[8-4] 앱이 실제로 보내는 부름이 하나도 막히지 않는다');
  for (const [n, body] of APP) { r = await one(null, body); check(`${n} → 200`, r.status === 200 && W.ai === 1 && dU() > 0 && W.count === (/"document"/.test(JSON.stringify(body)) ? 1 : 0), { st: r.status, body: r.body, count: W.count }); }

  console.log('[8-5] PDF 를 못 셌을 때 앱(진짜 aiCall)은 이번 PDF 만 제미나이로 읽는다');
  for (const [n, fn] of [['깨진 PDF(세기 400)', err(400, 'invalid_request_error')], ['세기 429', err(429, 'rate_limit_error')], ['세기 끊김', () => { throw new TypeError('fetch failed'); }]]) {
    reset(); setKst(NOON); W.countReply = fn; const way = await pdfThenPhoto(fresh(file));
    check(`${n} — PDF 는 제미나이 · 바로 다음 사진은 클로드`, way.join() === 'PDF,클로드 400,제미나이,사진,클로드 200', way);
  }
  reset(); setKst(NOON); W.cell = seed(3, 3); let way = await pdfThenPhoto(fresh(file));
  check('한도에 닿은 403 은 그대로 — 다음 사진도 제미나이(클로드를 쉰다)', way.join() === 'PDF,클로드 403,제미나이,사진,제미나이', way);
  r = await one(null, ask(OPUS, 1000, { messages: [{ role: 'user', content: 'a'.repeat(3e6) }] }));
  check('물음 하나가 하루 몫보다 크면 부르지 않는다', r.status === 403 && W.ai === 0, r.status);

  console.log('[9] 다른 길은 그대로');
  reset(); setKst(NOON); W.onDb = () => reply(500, {}); W.onToken = () => reply(500, {});
  h = fresh(file); const gem = { p: '/gemini/gemini-3.5-flash:generateContent' };
  r = await call(h, { contents: [] }, gem);
  check('제미나이는 DB 가 죽어도 답하고 DB 를 건드리지 않는다', r.status === 200 && W.gem === 1 && W.dbHits === 0, r.status);
  process.env.GEM_PER_DAY = '2'; reset(); h = fresh(file); delete process.env.GEM_PER_DAY;
  rs = [await call(h, {}, gem), await call(h, {}, gem), await call(h, {}, gem)];
  check('제미나이 하루 상한은 메모리 셈 그대로(429)', rs.map((q) => q.status).join() === '200,200,429' && W.gem === 2, rs.map((q) => q.status));
  setKst('2026-12-27T12:00:00'); check('제미나이 셈은 다음 날 새로', (await call(h, {}, gem)).status === 200);
  reset(); setKst(NOON); h = fresh(file);
  r = await call(h, { op: 'keys' }, { p: '/guard' }); check('/guard 가 그대로 답한다', r.status === 200 && JSON.stringify(r.body) === '{"ok":true,"keys":["voyages"]}', r);
  r = await call(h, { op: 'waitN' }, { p: '/admit' }); check('/admit 이 그대로 답한다(주인 아님 403)', r.status === 403 && r.body.ok === false, r);
  reset(); const no = [];
  for (const [b, o] of [[ask(), { origin: 'https://x.example' }], [undefined, {}], [{ ...ask(), model: 'gpt' }, {}], [{ ...ask(), stream: true }, {}], [{ ...ask(), tools: [{ name: 'bash' }] }, {}]]) no.push((await call(h, b, o)).status);
  check('안 되는 부름은 셈 전에 앞 판과 같은 번호로 거절', no.join() === '403,400,403,400,403' && W.reads === 0 && W.ai === 0, no);
  process.env.DAY_USD = '엉터리'; r = await one(); delete process.env.DAY_USD;
  check('상한 설정이 숫자가 아니면 열리지 않는다', r.status === 403 && W.ai === 0, r.status);
  check('모르는 바깥 주소를 부르지 않았다', W.badUrl.length === 0, W.badUrl);
}

/** 셈 한 벌(spend.js)만 — 창구로 부르면 문지기가 앞에 끼어 틈과 토큰 실패를 맞히지 못하는 것들 */
async function spendAlone(file) {
  console.log('\n■ 셈 한 벌 spend.js 를 바로 부르기'); setKst('2026-12-26T12:00:00');
  const { makeSpend } = require(file);
  const mk = (access = async () => 'T') => makeSpend({ access, fetch: (...a) => fetch(...a), db: 'https://x.firebasedatabase.app', dayUsd: 3, monthUsd: 30 });
  const U = 6000, use = async (sp) => { const t0 = realNow(), g = await sp.reserve(U); if (g.ok) await sp.settle(g.hold, U - 1000); return g.ok && realNow() - t0 < 1000; };
  const slow = [], lost = [];   // 앞 부름의 고치기가 막 끝난 틈(마이크로태스크 0~40칸 뒤)에 들어온 부름이 줄에 갇히지 않는가
  for (const when of ['고치는 중', '끝난 뒤']) for (let gap = 0; gap <= 40; gap++) {
    reset(); const sp = mk(); let next = null; const later = async () => { for (let i = 0; i < gap; i++) await null; return use(sp); };
    if (when === '고치는 중') W.onDb = (m, n) => { if (m === 'PUT' && n === 2) next = later(); return null; };
    const a = await use(sp); if (when === '끝난 뒤') next = later();
    if (!a || !next || !(await next)) slow.push(when + gap);
    if (!W.cell || W.cell.dayU !== 2 * (U - 1000) || W.cell.dayN !== 2) lost.push([when + gap, W.cell]);
  }
  check('줄이 비는 틈(0~40칸 · 두 자리)에 온 부름도 갇히지 않는다', !slow.length, slow);
  check('그 여든두 번 모두 두 부름의 셈이 남는다', !lost.length, lost.slice(0, 3));
  for (const [n, f] of [['실패', async () => { throw new Error('서비스 계정 토큰 실패 500'); }], ['답 없음', () => hang(null, true)]]) {
    reset(); const t0 = realNow(), g = await mk(f).reserve(U); check(`서비스 계정 토큰 ${n} — 잡지 못한 것으로 닫힌다`, g.ok === false && g.why === 'db' && W.puts === 0 && realNow() - t0 < 7000, g);
  }
}

process.exitCode = 1;                 // 끝줄까지 못 가고 끝나면 걸린 것으로 본다
setInterval(() => {}, 1000);          // AbortSignal.timeout 만 남으면 노드가 먼저 끝난다
(async () => {
  process.env.CLAUDE_KEY = 'smoke'; process.env.GEMINI_KEY = 'smoke'; delete process.env.DAY_USD; delete process.env.MONTH_USD;
  const err0 = console.error; console.error = () => {};
  APP = await appBodies();
  console.log('■ 앱이 보내는 부름 ' + APP.length + '가지'); const keys = [...new Set(APP.flatMap(([, b]) => Object.keys(b || {})))].sort();
  for (const [n, b] of APP) console.log(`  · ${n} — ${b ? b.model + ' · ' + Object.keys(b).join() : '없음'}`);
  check('앱 함수마다 보낸 몸통을 받았다(대화·번역·자료 답·웹 검색·사진 다섯·PDF·콘앱)', APP.length >= 13 && APP.every(([, b]) => b) && ['web_search', '"image"', '"document"', '"thinking"'].every((w) => JSON.stringify(APP).includes(w)) && APP.some(([n]) => n.startsWith('콘앱')), APP.filter(([, b]) => !b).map(([n]) => n));
  check('앱이 쓰는 맨 위 칸은 창구가 여는 여섯 안에 있다', keys.every((k) => ['model', 'max_tokens', 'messages', 'system', 'thinking', 'tools'].includes(k)), keys);
  if (only) await suite(path.relative(ROOT, only), only);
  else {
    await suite('소스 index.js', path.join(DIR, 'index.js'));
    await suite('묶음 deploy_bundle.js', path.join(DIR, 'deploy_bundle.js'));
    await spendAlone(path.join(DIR, 'spend.js'));
    console.log('\n■ 규칙과 묶음');
    const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'database.rules.json'), 'utf8')).rules;
    check('규칙 맨 위에 열림이 없고 db_req 는 읽기·쓰기 닫힘', R['.read'] === undefined && R['.write'] === undefined && R.db_req['.read'] === false && R.db_req['.write'] === false);
    const kid = R.db_req.$app;
    check('db_req/ai_spend 칸을 여는 규칙이 없다(앱 이름은 tally·cone 만 · 아래 칸은 그 이름의 uid 만)', Object.keys(R.db_req).every((k) => ['.read', '.write', '$app'].includes(k)) && kid['.read'] === undefined && kid['.write'] === undefined && kid['.validate'] === "$app === 'tally' || $app === 'cone'" && kid.$uid['.read'] === 'auth != null && auth.uid === $uid' && /^auth != null && auth\.uid === \$uid && newData\.exists\(\)/.test(kid.$uid['.write']));
    const out = require(path.join(ROOT, 'node_modules/esbuild')).buildSync({ entryPoints: [path.join(DIR, 'index.js')], absWorkingDir: DIR, bundle: true, platform: 'node', format: 'cjs', charset: 'utf8', external: ['@google-cloud/functions-framework'], write: false, logLevel: 'error' }).outputFiles[0].text;
    const b = fs.readFileSync(path.join(DIR, 'deploy_bundle.js'), 'utf8'), nl = b.indexOf('\n');
    check('묶음은 지금 소스를 묶은 그대로이고 머리 줄에 2.2 가 있다', b.slice(nl + 1) === out && /^\/\/ .*창구 2\.2/.test(b.slice(0, nl)));
  }
  console.error = err0;
  console.log(`\n${bad ? '✗' : '✓'} 창구 셈 연막 — 통과 ${good} · 걸림 ${bad}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('✗ 연막 오류', e && e.stack); process.exit(1); });
