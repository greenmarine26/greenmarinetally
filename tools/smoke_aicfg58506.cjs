// 5.85-06 연막 — AI 설정(mir_config)을 못 읽은 것과 키가 없는 것을 가른다. 실소스를 묶어 가짜 fetch 로만 돈다(실 주소로 안 나간다).
//   실행 — node tools/smoke_aicfg58506.cjs [repoRoot]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const esbuild = require(path.join(ROOT, 'node_modules/esbuild'));
let bad = 0, good = 0;
const check = (n, ok, info) => { if (ok) good++; else bad++; process.stdout.write((ok ? '  ✓ ' : '  ✗ ') + n + (ok || info === undefined ? '' : ' — ' + JSON.stringify(info)) + '\n'); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const W = {};
const reply = (status, body) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });
const OKCFG = { claudeProxy: true, geminiProxy: true, enabled: true };
//  modes — 설정 읽기마다 하나씩 꺼내 쓰고 마지막 것은 계속
function reset(modes = ['ok'], cfg = OKCFG) { Object.assign(W, { modes: [...modes], cfg, reads: 0, calls: [], renew: 0, personal: '', claude: 200, cfgMs: 0 }); delete global.DbPass; }
global.fetch = async (url, opts) => {
  const u = String(url);
  if (u.includes('/mir_config.json')) {
    W.reads++;
    const m = W.modes.length > 1 ? W.modes.shift() : W.modes[0];
    const sig = opts && opts.signal; const cfg = W.cfg;
    const wait = m === 'slowok' ? 200 : W.cfgMs;
    if (wait) await new Promise((ok, no) => { const t = setTimeout(ok, wait); if (sig) sig.addEventListener('abort', () => { clearTimeout(t); no(Object.assign(new Error('aborted'), { name: 'AbortError' })); }); });
    if (m === '401') return reply(401, { error: 'Permission denied' });
    if (m === '500') return reply(500, {});
    if (m === 'net') throw new TypeError('net down');
    if (m === 'null') return reply(200, null);
    if (m === 'str') return reply(200, '"x"');
    return reply(200, cfg);
  }
  if (u.includes('firebasedatabase')) return reply(200, null);
  W.calls.push(u);
  if (/claude-proxy-[^/]+$/.test(u)) return W.claude === 200 ? reply(200, { content: [{ type: 'text', text: '{"containers":[],"ships":[],"items":[]}' }] }) : reply(W.claude, { error: { message: 'authentication' } });
  return reply(200, { candidates: [{ content: { parts: [{ text: '답' }] }, finishReason: 'STOP' }] });
};
global.window = global; global.addEventListener = () => {}; global.dispatchEvent = () => true;
const store = { getItem: (k) => (k === 'master_gemini_api_key_v1' ? W.personal : null), setItem() {}, removeItem() {} };
Object.defineProperty(global, 'localStorage', { value: store, configurable: true });
Object.defineProperty(global, 'sessionStorage', { value: store, configurable: true });
global.document = { addEventListener() {}, removeEventListener() {}, dispatchEvent: () => true, querySelector: () => null, visibilityState: 'visible', documentElement: { style: {}, setAttribute() {} }, body: { style: {} } };
global.URL.createObjectURL = () => 'blob:x'; global.URL.revokeObjectURL = () => {};
global.Image = class { set src(v) { setTimeout(() => this.onerror && this.onerror(new Error('no canvas')), 0); } };
global.FileReader = class { readAsDataURL() { setTimeout(() => { this.result = 'data:image/jpeg;base64,QUJD'; this.onload && this.onload(); if (this.onloadend) this.onloadend(); }, 0); } };
for (const k of ['warn', 'error', 'info', 'debug', 'log']) console[k] = () => {};

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'aicfg_'));
process.on('exit', () => fs.rmSync(TMP, { recursive: true, force: true }));
const src = (f) => JSON.stringify(path.join(ROOT, 'src', f));
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
function bundle(name, code, more = {}) {
  const out = path.join(TMP, name);
  esbuild.buildSync({ stdin: { contents: code, resolveDir: path.join(ROOT, 'src'), loader: 'js' }, bundle: true, platform: 'node', format: 'cjs', outfile: out, loader: { '.js': 'jsx' }, jsx: 'automatic', nodePaths: [path.join(ROOT, 'node_modules')], logLevel: 'error', ...more });
  return out;
}

(async () => {
  const APP = bundle('app.cjs', `export * from ${src('gemini.js')};\nexport { getMirConfig, askMirModel } from ${src('mir.js')};\nexport { ocrImageContainers, ocrPortMisCapture, ocrReeferTemps } from ${src('mixerUpload.js')};\nexport * as CP from ${src('claudePass.js')};\n`);
  const boot = (renew) => { delete require.cache[APP]; const M = require(APP); if (M.CP.setDbPassRenewer) M.CP.setDbPassRenewer(renew === undefined ? async () => { W.renew++; } : renew); return M; };
  const CFG = /AI 설정을 못 읽었습니다/;
  const body = { contents: [{ parts: [{ text: 'q' }, { inline_data: { mime_type: 'image/jpeg', data: 'AAAA' } }] }] };
  const err = async (p) => { try { await p; return ''; } catch (e) { return String(e && e.message); } };
  const VISION = ['esealPhoto', 'sheetPhoto', 'listPhoto', 'reeferPhoto', 'portMisCapture', 'stowagePdf'];

  console.log('[1] 한 번 못 읽고 되살아남');
  for (const m of ['401', 'net', 'null', 'str', '500']) {
    reset([m, 'ok']); const M = boot();
    const c = await M.getMirConfig();
    check(`${m} 뒤 다시 읽어 클로드를 켠다`, c.claudeKey === 'proxy' && W.reads === 2, { k: c.claudeKey, reads: W.reads });
    check(`${m} — 출입증 다시 받기는 401 에서만`, W.renew === (m === '401' ? 1 : 0), W.renew);
  }

  console.log('[2] 계속 못 읽음');
  for (const m of ['401', 'net', 'null']) {
    reset([m]); W.personal = 'PERSONAL'; const M = boot();
    const t0 = Date.now(); const msg = await err(M.aiCall('esealPhoto', body)); const ms = Date.now() - t0;
    check(`${m} — 개인 키가 있어도 사진 창구는 «설정 못 읽음»`, CFG.test(msg), msg);
    check(`${m} — 제미나이·클로드를 부르지 않는다`, W.calls.length === 0, W.calls);
    check(`${m} — 두세 번 읽고 12초 안에 끝난다`, W.reads >= 2 && W.reads <= 3 && ms < 12500, { reads: W.reads, ms });
  }
  reset(['net']); let M = boot();
  for (const k of VISION) check(`${k} — 설정 못 읽음 글`, CFG.test(await err(M.aiCall(k, body))));
  reset(['net']); M = boot(); W.personal = 'PERSONAL';
  await M.aiCall('search', body);
  check('검색 — 못 읽어도 개인 키가 있으면 구글로', W.calls.length === 1 && /generativelanguage/.test(W.calls[0]), W.calls);
  W.personal = ''; W.calls = [];
  check('검색 — 개인 키도 없으면 «설정 못 읽음»', CFG.test(await err(M.aiCall('search', body))));
  const ag = await M.askGemini('몇 대', { info: {} }, [], {});
  check('검색패널 글에 «네트워크 오류» 가 붙지 않는다', ag.ok === false && CFG.test(ag.error) && !/네트워크/.test(ag.error), ag);
  const si = await M.askShipIntro({ name: 'KMTC OSAKA' });
  check('선박 소개도 같은 글', si.ok === false && CFG.test(si.error), si);

  console.log('[3] 못 읽은 것은 기억하지 않는다');
  reset(['net', 'net', 'net', 'ok']); M = boot();
  const u = await M.getMirConfig();
  check('세 번 다 실패하면 unread 표시', u.unread === true && u.enabled === false && !u.claudeKey, u);
  const again = await M.getMirConfig();
  check('다시 부르면 다시 읽어 살아난다', again.claudeKey === 'proxy' && !again.unread && W.reads === 4, { reads: W.reads, again });
  reset(['ok'], { enabled: true }); M = boot();
  await M.getMirConfig(); await M.getMirConfig();
  check('읽었는데 키도 표시도 없으면 그대로 기억(unread 아님)', W.reads === 1 && !(await M.getMirConfig()).unread, W.reads);

  console.log('[4] 앞 설정이 있으면 10분이 지나도 쓴다');
  for (const m of ['401', 'net', 'null']) {
    reset(['ok', m]); M = boot(); await M.getMirConfig();
    const real = Date.now; Date.now = () => real() + 11 * 60e3;
    const c = await M.getMirConfig(); const msg = await err(M.aiCall('sheetPhoto', body));
    Date.now = real;
    check(`${m} — 앞 설정으로 클로드`, c.claudeKey === 'proxy' && !c.unread && msg === '' && W.reads > 1, { c: c.claudeKey, msg, reads: W.reads });
  }

  console.log('[5] 정말 키가 없음');
  reset(['ok'], { enabled: true }); M = boot();
  for (const k of ['esealPhoto', 'search']) check(`${k} — 종전 NO_KEY_MSG`, (await err(M.aiCall(k, body))) === M.NO_KEY_MSG);
  for (const f of ['ocrImageContainers', 'ocrPortMisCapture', 'ocrReeferTemps', 'ocrStowagePdf']) check(`${f} — 종전 NO_KEY_MSG`, (await err(M[f](new Blob(['x'], { type: f === 'ocrStowagePdf' ? 'application/pdf' : 'image/jpeg' })))) === M.NO_KEY_MSG);

  console.log('[6] 클로드 있음 · 제미나이 없음 — 제미나이 키 이야기가 안 뜬다');
  const noGem = (msg) => msg !== '' && !/Gemini|제미나이|키/.test(msg);
  reset(['ok'], { claudeProxy: true, enabled: true }); M = boot();
  for (const f of ['ocrImageContainers', 'ocrPortMisCapture', 'ocrReeferTemps', 'ocrStowagePdf']) {
    W.calls = []; const msg = await err(M[f](new Blob(['x'], { type: f === 'ocrStowagePdf' ? 'application/pdf' : 'image/jpeg' })));
    check(`${f} — 앞에서 거르지 않고 클로드로 간다`, W.calls.length >= 1 && /claude-proxy/.test(W.calls[0]) && !/Gemini API 키/.test(msg), { msg, c: W.calls });
  }
  check('검색 — 제미나이 창구인데 제미나이 키 말을 하지 않는다', noGem(await err(M.aiCall('search', body))));
  W.claude = 401;
  check('사진 — 클로드가 거절해도 제미나이 키 말을 하지 않는다', noGem(await err(M.aiCall('listPhoto', body))));
  check('사진 — 클로드 쉬는 동안에도', noGem(await err(M.aiCall('listPhoto', body))));
  reset(['ok'], { claudeProxy: true, visionProvider: 'gemini', enabled: true }); M = boot();
  check('visionProvider=gemini 인데 제미나이 없음', noGem(await err(M.aiCall('esealPhoto', body))));

  console.log('[7] 개인 키');
  reset(['ok'], { enabled: true }); M = boot(); W.personal = 'PERSONAL';
  await M.aiCall('esealPhoto', body);
  check('읽었고 공용이 없으면 개인 키로(종전)', W.calls.length === 1 && /generativelanguage/.test(W.calls[0]), W.calls);

  console.log('[8] 동시 부름 · force');
  reset(['ok']); W.cfgMs = 30; M = boot();
  await Promise.all(Array.from({ length: 8 }, () => M.getMirConfig()));
  check('여덟이 불러도 한 번 읽는다', W.reads === 1, W.reads);
  reset(['401']); M = boot();
  const all = await Promise.all(Array.from({ length: 8 }, () => M.getMirConfig()));
  check('실패해도 한 벌만 돈다', W.reads <= 3 && W.renew <= 2 && all.every((c) => c.unread), { reads: W.reads, renew: W.renew });
  reset(['ok']); W.cfgMs = 30; M = boot();
  await Promise.all([M.getMirConfig(), M.getMirConfig(true)]);
  check('force 는 진행 중 읽기를 기다리지 않고 새로 읽는다', W.reads === 2, W.reads);
  reset(['401']); M = boot(() => new Promise(() => {}));
  const t1 = Date.now(); await M.getMirConfig();
  check('출입증 다시 받기가 매달려도 12초 안', Date.now() - t1 < 12500, Date.now() - t1);

  console.log('[8-2] 읽는 횟수와 시간');
  const real = Date.now; const later = (ms) => { Date.now = () => real() + ms; };
  reset(['ok', 'net']); M = boot(); await M.getMirConfig(); later(11 * 60e3);
  await M.aiCall('sheetPhoto', body);
  check('aiCall 한 번은 설정을 한 번만 읽는다(세 번 시도 한 벌)', W.reads === 4, W.reads);
  let before = W.reads; await M.aiCall('sheetPhoto', body);
  check('방금 실패했으면 다음은 한 번만', W.reads - before === 1, W.reads - before);
  W.cfgMs = 30000; before = W.reads; const t2 = real(); await M.getMirConfig();
  check('짧게 읽기는 4초 안쪽', W.reads - before === 1 && real() - t2 < 4500, real() - t2);
  await sleep(4300); W.cfgMs = 0; later(13 * 60e3);   // 뒤에서 도는 읽기(8초)가 끝난 뒤
  before = W.reads; await M.getMirConfig();
  check('60초가 지나면 다시 세 번', W.reads - before === 3, W.reads - before);
  Date.now = real;
  reset(['net']); M = boot(); await M.getMirConfig(); W.modes = ['ok'];
  check('되살아났으면 짧은 읽기로 바로 쓴다', (await M.getMirConfig()).claudeKey === 'proxy');
  reset(['401']); M = boot(); await M.getMirConfig();
  check('401 다시 받기는 읽기 한 번에 한 번', W.renew === 1, W.renew);
  await M.getMirConfig(); check('20초 안에는 더 받지 않는다', W.renew === 1, W.renew);
  later(21e3); await M.getMirConfig(); Date.now = real;
  check('20초가 지나면 다시 받는다', W.renew === 2, W.renew);
  reset(['ok', 'net']); M = boot(); await M.getMirConfig();
  const fc = await M.getMirConfig(true); before = W.reads; const nx = await M.getMirConfig();
  check('강제 읽기가 실패해도 앞 설정을 버리지 않는다', fc.claudeKey === 'proxy' && nx.claudeKey === 'proxy' && W.reads === before, { fc, reads: W.reads - before });
  reset(['slowok', 'net']); M = boot();
  const [first] = await Promise.all([M.getMirConfig(), M.getMirConfig(true)]); before = W.reads;
  const kept = await M.getMirConfig();
  check('강제 읽기가 실패해도 그새 성공한 읽기를 남긴다', first.claudeKey === 'proxy' && kept.claudeKey === 'proxy' && W.reads === before, { kept, n: W.reads - before });

  console.log('[8-4] 느린 신호 (가짜 시계)');
  {
    const R = { st: global.setTimeout, ct: global.clearTimeout, now: Date.now };
    let now = R.now(); const q = [];
    global.setTimeout = (fn, ms) => { const t = { at: now + (ms || 0), fn }; q.push(t); return t; };
    global.clearTimeout = (t) => { const i = q.indexOf(t); if (i >= 0) q.splice(i, 1); };
    Date.now = () => now;
    const flush = async () => { for (let i = 0; i < 6; i++) await new Promise((r) => setImmediate(r)); };
    const run = async (ms) => { const end = now + ms; for (;;) { await flush(); q.sort((a, b) => a.at - b.at); if (!q.length || q[0].at > end) break; const t = q.shift(); now = t.at; t.fn(); } now = end; await flush(); };
    const press = async (M, force) => { const t0 = now; let got; M.getMirConfig(force).then((v) => { got = { v, ms: now - t0 }; }); for (let i = 0; i < 400 && !got; i++) await run(100); return got || { v: {}, ms: Infinity }; };
    reset(['ok']); W.cfgMs = 6000; let M = boot();
    let a = await press(M);
    check('6초 걸리는 답도 처음 부름에서 읽는다', a.v.claudeKey === 'proxy' && W.reads === 1, { ms: a.ms, reads: W.reads });
    for (const lat of [4500, 7000]) {
      reset(['net']); M = boot(); await press(M); W.modes = ['ok']; W.cfgMs = lat; let before = W.reads;
      a = await press(M);
      check(`실패 뒤 ${lat}ms — 화면은 4초쯤만 기다린다`, a.ms <= 4100, a.ms);
      await run(1000); const b = await press(M);
      check(`실패 뒤 ${lat}ms — 다음 누름에 바른 설정 · 요청은 하나`, b.v.claudeKey === 'proxy' && b.ms <= 4100 && W.reads - before === 1, { b: b.ms, reads: W.reads - before });
    }
    reset(['net']); M = boot(); await press(M); W.modes = ['ok']; W.cfgMs = 7000; let before = W.reads;
    M.getMirConfig(); await run(4100); M.getMirConfig(); await run(1000);
    check('나간 읽기가 있으면 겹쳐 띄우지 않는다', W.reads - before === 1, W.reads - before);
    reset(['ok']); W.cfgMs = 100000; M = boot(); a = await press(M);
    check('답이 없어도 처음 부름은 12초 안', a.v.unread === true && a.ms <= 12000, a.ms);
    reset(['ok'], { claudeProxy: true, enabled: true, model: 'old' }); W.cfgMs = 7000; M = boot();
    M.getMirConfig(); await run(100); W.cfg = { claudeProxy: true, enabled: true, model: 'new' }; W.cfgMs = 100;
    await press(M, true); await run(8000); before = W.reads; a = await press(M);
    check('늦게 온 답이 더 새로 읽은 답을 덮지 않는다', a.v.model === 'new' && W.reads === before, { m: a.v.model, n: W.reads - before });
    reset(['401']); W.cfgMs = 5000; M = boot(); await press(M);
    check('느린 401 에도 다시 받기를 건다', W.renew === 1, W.renew);
    global.setTimeout = R.st; global.clearTimeout = R.ct; Date.now = R.now;
  }

  console.log('[8-3] 글');
  reset(['ok'], { claudeProxy: true, enabled: true }); M = boot(); W.claude = 401;
  for (const k of ['search', 'shipIntro']) { const m = await err(M.aiCall(k, body)); check(`${k} — 기다려도 안 풀리니 관리자에게`, /관리자에게 알려 주세요/.test(m) && !/잠시 뒤/.test(m) && noGem(m), m); }
  check('사진 창구는 다시 눌러 달라고', /잠시 뒤 다시/.test(await err(M.aiCall('listPhoto', body))));
  check('적재 PDF 는 자체 파서가 실패한 까닭도 함께', /catch \(aiErr\)[^\n]*parserErr/.test(read('src/components/StowageReviewModal.jsx')));
  check('GeminiKeyModal 은 못 읽었다고 적는다', /unread \? 'AI 설정을 못 읽었습니다'/.test(read('src/components/GeminiKeyModal.jsx')));
  check('매뉴얼의 자동 체크 때가 지금 규칙', /빈 줄이 하나도 없는 50줄 단/.test(read('src/data/helpData.js')));

  console.log('[9] 미르는 규칙 답으로');
  reset(['net']); W.personal = 'PERSONAL'; M = boot();
  const r = await M.askMirModel('이거 뭐라노', { app: 'tally', containers: [] }, () => null);
  check('모델 답 없음 · 모델을 부르지 않는다', r.text === null && W.calls.length === 0, { r, c: W.calls });

  console.log('[9-2] 미르 대화는 다시 읽기를 기다리지 않는다');
  {
    const q = () => M.askMirModel('이거 뭐라노', { app: 'tally', containers: [], voyageKey: 'k' + Math.random() }, () => null);
    const timed = async () => { const t = Date.now(); const v = await q(); return { v, ms: Date.now() - t }; };
    reset(['net', 'ok']); W.cfgMs = 0; M = boot();
    let a = await timed();
    check('첫 실패 뒤 더 기다리지 않는다', a.ms < 300 && W.reads === 1 && a.v.text === null, { ms: a.ms, reads: W.reads });
    W.cfgMs = 1000; a = await timed();
    check('60초 안 실패 뒤에는 곧바로 · 읽기는 뒤에서 한 번', a.ms < 300 && W.reads === 2 && W.calls.length === 0, { ms: a.ms, reads: W.reads, c: W.calls });
    await sleep(1200); W.cfgMs = 0; await q();
    check('뒤에서 되살아나면 다음 물음은 모델로', W.calls.length >= 1 && /claude-proxy/.test(W.calls[0]) && W.reads === 2, { c: W.calls, reads: W.reads });
    reset(['401', 'ok']); M = boot(() => sleep(500).then(() => { W.renew++; }));
    a = await timed();
    check('401 — 다시 받기를 기다리지 않는다', a.ms < 300 && W.reads === 1, { ms: a.ms, reads: W.reads });
    await sleep(900);
    check('401 — 다시 받기와 다시 읽기는 뒤에서', W.renew === 1 && W.reads === 2, { renew: W.renew, reads: W.reads });
    reset(['ok', 'net']); M = boot(); await M.getMirConfig(); const real = Date.now; Date.now = () => real() + 11 * 60e3; W.cfgMs = 1000;
    const t = real(); await q(); const ms = real() - t; Date.now = real;
    check('앞 바른 설정이 있으면 바로 그것', ms < 300 && W.calls.length >= 1, { ms, c: W.calls.length });
    await sleep(1200); W.cfgMs = 0;
  }

  console.log('[10] 콘앱 묶음');
  const CONE = bundle('cone.js', `export * from ${src('mirCore.entry.js')};`, { format: 'iife', globalName: 'ConeMir', platform: 'browser' });
  const code = fs.readFileSync(CONE, 'utf8');
  check('출입증 코드가 딸려 오지 않는다', !/accounts:signUp|securetoken\.googleapis|installDbFetchAuth|\/admit/.test(code));
  reset(['401', 'ok']); let refreshed = 0, rechecked = 0;
  global.DbPass = { refresh: async () => { refreshed++; return 't'; }, token: async () => 't', state: () => ({ state: 'ok' }), recheck: async () => { rechecked++; } };
  const C = new Function(code + '\nreturn ConeMir;')();
  const cc = await C.getMirConfig();
  check('콘앱은 window.DbPass 로 다시 받고 되살아난다', cc.claudeKey === 'proxy' && refreshed === 1 && rechecked === 0, { refreshed, rechecked });

  console.log('[11] 배선');
  check('검수앱은 dbPassSdk 가 다시 받는 손을 건다', /setDbPassRenewer\(/.test(read('src/dbPassSdk.js')));
  const callers = ['src/components/StowageReviewModal.jsx', 'src/components/PortMisCaptureModal.jsx', 'src/components/ReeferMemoModal.jsx', 'src/data-tab/useDataTab.js', 'src/mixerUpload.js'];
  check('부르기 전에 따로 거르는 자리가 없다(판정은 aiCall 한 곳)', callers.every((f) => !/resolveAiKey|NO_KEY_MSG|Gemini API 키/.test(read(f))), callers.filter((f) => /resolveAiKey|NO_KEY_MSG|Gemini API 키/.test(read(f))));
  check('설정 못 읽음 글은 gemini.js 한 벌', (read('src/gemini.js').match(/'AI 설정을 못 읽었습니다/g) || []).length === 1);
  check('GeminiKeyModal 은 못 읽었으면 «없음» 으로 단정하지 않는다', /unread/.test(read('src/components/GeminiKeyModal.jsx')));
  check('매뉴얼에 새 글이 떴을 때 할 일', /AI 설정을 못 읽었습니다/.test(read('src/data/helpData.js')));

  process.stdout.write(`${bad ? '✗' : '✔'} 5.85-06 AI 설정 연막 ${good}/${good + bad}\n`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { process.stdout.write('✗ 연막이 죽었다 ' + (e && e.stack) + '\n'); process.exit(1); });
