// 콘앱 사용 시간 모드 연막 — 크로뮴에 실제 cone.html 을 띄우고 진짜 창구 admit.js + 메모리 DB 에 붙여 눌러 본다. 실패 갈래(끊김·답 잃음·시간 초과·두 번 누름·옛 창구·시계 어긋남·잠들었다 깸)를 먼저 본다.
//   사람 이름·번호·기기인식번호는 모두 지어낸 것이다. 바깥으로 나가지 않는다.
//   실행 — NODE_PATH="$PWD/node_modules:$(npm root -g)" TZ=Asia/Seoul node tools/smoke_coneterm.cjs [repoRoot]
//   SHOTS=<폴더> 면 화면을 찍는다. ADMIT_JS=<길> 이면 다른 창구로 본다. 앞 판 콘앱(da31aeff)을 git 에서 꺼낼 수 있으면 보통 폰의 적는 칸을 견준다.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.cwd());
let pw; try { pw = require(path.join(ROOT, 'node_modules/playwright')); } catch (e) { pw = require('playwright'); }
const CHROME = [process.env.CHROME, '/usr/bin/google-chrome', '/opt/pw-browsers/chromium'].find((f) => f && fs.existsSync(f));
const SHOTS = process.env.SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const A = require(process.env.ADMIT_JS ? path.resolve(process.env.ADMIT_JS) : path.join(ROOT, 'server/claude-proxy/admit.js'));
const RULES = JSON.parse(fs.readFileSync(path.join(ROOT, 'database.rules.json'), 'utf8')).rules;
console.error = () => {};
let n = 0, bad = 0;
const ok = (c, m, d) => { n++; if (!c) bad++; console.log(`  ${c ? '✔' : '✘'} ${m}${!c && d !== undefined ? ' — ' + String(typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 600) : ''}`); };
const copy = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const gateSrc = fs.readFileSync(path.join(ROOT, 'tools/smoke_admit_gate.cjs'), 'utf8');
const fakeDb = new Function('copy', 'crypto', 'isObj', 'RULES', 'WHO', `${gateSrc.slice(gateSrc.indexOf('function fakeDb('), gateSrc.indexOf('// ── 시험 토큰'))}; return fakeDb;`)(copy, crypto, (v) => v && typeof v === 'object', RULES, { getStore: () => null });

const H = 3600e3, DAY = 24 * H, NOW = Date.UTC(2026, 11, 29, 8, 50);   // 2026-12-29 17:50 한국 시각
const UID = 'testuid01', DEV = 'eqmc7t2k0001', NM = '홍길동', PH = '01055512349', PH_SHOW = '010-5551-2349';
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }), PEM = publicKey.export({ type: 'spki', format: 'pem' });
const sign = (t, o) => { const s = Math.floor(t / 1000), x = `${b64({ alg: 'RS256', kid: 'k1' })}.${b64({ iss: 'https://securetoken.google.com/greenmarinetally', aud: 'greenmarinetally', iat: s - 10, exp: s + 3600, ...o })}`; return `${x}.${crypto.sign('RSA-SHA256', Buffer.from(x), privateKey).toString('base64url')}`; };

const pass = (open, exp, o = {}) => ({ at: open, apps: { cone: open }, ...(exp ? { appExp: { cone: exp }, exp } : { life: { cone: open } }), ...o });
const cell = (o = {}) => ({ app: 'cone', at: NOW - 9 * H, st: 'ok', dev: DEV, ...o });
const opened = (exp, extra = {}) => ({ db_allow: { [UID]: pass(NOW - H, exp) }, db_req: { cone: { [UID]: cell({ exp: exp || null, ...extra }) } } });
const closedTree = (exp, extra = {}) => opened(exp, extra);
const EXP = NOW + 8 * H + 33 * 60e3 + 50e3;   // 내일 02:23 (50초는 시험이 도는 시간)
const WHO = { mode: 'contact', nm: NM, ph: PH, at: NOW - DAY, st: 'ok' };

//  앞 판 콘앱 — 보통 폰이 같은 칸을 쓰는가 견준다
let OLD = '';
try {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'coneold-'));
  for (const f of ['cone.html', 'db-pass.js', 'cone-usereq.js']) fs.writeFileSync(path.join(d, f), cp.execFileSync('git', ['-C', ROOT, 'show', `da31aeff:public/${f}`], { maxBuffer: 32 << 20 }));
  OLD = d;
} catch (e) { console.log('  (앞 판 콘앱을 git 에서 꺼내지 못해 견주기는 건너뜀)'); }

let browser = null, T = null;
async function world(o = {}) {
  const S = Object.assign({ w: 390, h: 844, skew: 0, ls: {}, tree: {}, old: false, hook: null, light: true, ready: true, dbDown: false }, o);
  let adv = 0; const real0 = Date.now(), clk = () => NOW + adv + (Date.now() - real0);
  const db = fakeDb(copy(S.tree)), api = A.makeAdmit({ access: async () => 'SA', fetch: db, getCerts: async () => ({ k1: PEM }), now: clk });
  const calls = [], outs = [], logs = [], errs = [];
  const run = async (body) => { const r = { code: 200 }; await api.handle({ body }, { status(c) { r.code = c; return this; }, json(b) { r.b = b; } }); return r; };
  const ctx = await browser.newContext({ viewport: { width: S.w, height: S.h }, hasTouch: true, isMobile: S.w < 700, timezoneId: 'Asia/Seoul', locale: 'ko-KR', serviceWorkers: 'block' });
  const json = (route, b, status = 200) => route.fulfill({ status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' }, body: JSON.stringify(b === undefined ? null : b) });
  await ctx.route(/^https?:/, async (route) => {
    try {
      const req = route.request(), u = new URL(req.url()), m = req.method();
      outs.push(req.url());
      if (m === 'OPTIONS') return await json(route, {});
      if (u.hostname === 'greenmarine26.github.io') {
        const name = decodeURIComponent(u.pathname.replace('/greenmarinetally/', '')) || 'cone.html';
        if (name === 'cone-card.js') return await route.fulfill({ status: 200, contentType: 'application/javascript', body: '' });   // 연말 인사 카드는 화면을 덮으므로 뺀다
        const old = S.old && OLD && fs.existsSync(path.join(OLD, name));
        const f = old ? path.join(OLD, name) : path.join(ROOT, 'public', name);
        if (!fs.existsSync(f)) return await route.fulfill({ status: 404, body: '' });
        const ct = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.png': 'image/png', '.json': 'application/json' }[path.extname(f)] || 'application/octet-stream';
        return await route.fulfill({ status: 200, contentType: ct, body: fs.readFileSync(f) });
      }
      if (u.hostname === 'identitytoolkit.googleapis.com' || u.hostname === 'securetoken.googleapis.com') {
        if (S.dbDown) return await route.abort();
        const t = sign(clk(), { sub: UID, user_id: UID });
        return await json(route, { idToken: t, id_token: t, refreshToken: 'r', refresh_token: 'r', localId: UID, user_id: UID });
      }
      if (u.pathname.endsWith('/admit')) {
        const body = JSON.parse(req.postData() || '{}');
        calls.push({ admit: body.op, kind: body.kind, body: { ...body, idToken: undefined }, at: clk() });
        const how = S.hook ? S.hook(body) : '';
        if (S.dbDown || how === 'abort') return await route.abort();
        if (how === 'hang') return;
        if (how === 'old' && body.op === 'ask') return await json(route, { ok: false, why: '모르는 요청' }, 400);
        if (how && how.json) return await json(route, how.json, how.status);
        const r = await run(body);
        if (how === 'lost') return await route.abort();
        if (how === 'slow') await sleep(1500);
        return await json(route, r.b, r.code);
      }
      if (u.hostname.endsWith('firebasedatabase.app')) {
        const p = decodeURIComponent(u.pathname).replace(/^\/|\.json$/g, '');
        if (S.dbDown) return await route.abort();
        if (m !== 'GET' && /^db_(req|req_log)\//.test(p)) calls.push({ db: m, p, body: req.postData(), at: clk() });
        u.searchParams.delete('auth'); u.searchParams.delete('_ck');
        const stamp = (v) => (v && typeof v === 'object' ? (v['.sv'] ? clk() : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, stamp(x)]))) : v);
        const r = await db(u.toString(), { method: m, headers: {}, body: m === 'GET' || m === 'DELETE' ? undefined : JSON.stringify(stamp(JSON.parse(req.postData()))) });
        return await json(route, await r.json(), r.status);
      }
      return await route.abort();
    } catch (e) { try { await route.abort(); } catch (e2) { /* 닫힌 화면 */ } }
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('console', (c) => logs.push(c.text()));
  await page.addInitScript(({ ls }) => {
    try { if (!sessionStorage.getItem('__seed')) { localStorage.clear(); for (const [k, v] of Object.entries(ls)) localStorage.setItem(k, v); sessionStorage.setItem('__seed', '1'); } } catch (e) { /* 막힌 저장 */ }
    window.Notification = { permission: 'granted', requestPermission: () => Promise.resolve('granted') };
    window.ConePush = { token: () => Promise.resolve('t'.repeat(60)) };
    window.__gates = [];
    new MutationObserver(() => { const b = document.getElementById('coneGate'); if (b) { const g = b.getAttribute('data-gate'); if (window.__gates[window.__gates.length - 1] !== g) window.__gates.push(g); } }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-gate'] });
  }, { ls: Object.assign({ tallyAccessDev: DEV }, S.light ? { master_skin_v1: '2' } : {}, S.ls) });
  await page.clock.install({ time: NOW + S.skew });
  await page.goto('https://greenmarine26.github.io/greenmarinetally/cone.html', { waitUntil: 'load' });
  const env = {
    S, ctx, p: page, db, calls, outs, logs, errs, clk,
    at: (k) => copy(db.at(k)),
    cellNow: () => copy(db.at(`db_req/cone/${UID}`)),
    allow: () => copy(db.at(`db_allow/${UID}`)),
    own: async (act, x = {}) => { const r = await run({ op: 'approve', app: 'cone', uid: UID, act, ...x, gid: sign(clk(), { sub: 'GOWN', email: A.OWNER_GOOGLE_EMAIL, email_verified: true, firebase: { identities: { 'google.com': ['1'] } } }) }); if (r.code !== 200) ok(false, `관리자 처리 ${act}`, r.b); return r.b; },
    //  3.19: 알림을 허락한 폰은 콘앱이 번호를 조용히 맞춘다(kind 'note') — 사용 요청·연장 부탁을 세는 검사에는 넣지 않는다. note 는 smoke_conemsg_cone 이 본다
    asks: (kind) => calls.filter((c) => c.admit === 'ask' && (kind ? c.kind === kind : c.kind !== 'note')),
    admits: () => calls.filter((c) => c.admit === 'admit').length,
    writes: () => calls.filter((c) => c.db),
    forward: async (ms) => { for (let left = ms; left > 0; left -= DAY) { const d = Math.min(left, DAY); adv += d; await page.clock.fastForward(d); if (left > DAY) await sleep(60); } await sleep(450); },
    run: async (ms, step = 1000) => { for (let t = 0; t < ms; t += step) { adv += Math.min(step, ms - t); await page.clock.runFor(Math.min(step, ms - t)); await sleep(20); } await sleep(300); },
  };
  env.q = (sel) => page.evaluate((s) => { const e = document.querySelector(s); return e && e.getClientRects().length ? (e.innerText || e.textContent).trim() : ''; }, sel);
  env.has = (sel) => page.evaluate((s) => { const e = document.querySelector(s); return !!(e && e.getClientRects().length); }, sel);
  env.val = (sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? e.value : null; }, sel);
  env.wait = (sel, ms = 8000) => page.waitForSelector(sel, { timeout: ms }).then(() => true, () => false);
  env.gate = () => page.evaluate(() => { const b = document.getElementById('coneGate'); return b ? b.getAttribute('data-gate') : ''; });
  env.gates = () => page.evaluate(() => window.__gates);
  env.until = async (fn, ms = 6000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await fn()) return true; await sleep(60); } return false; };
  env.click = (sel) => page.click(sel, { timeout: 5000 });
  env.fill = (sel, v) => page.fill(sel, v, { timeout: 5000 });
  env.more = async () => { await page.click('#cxNav button[data-tab="more"], #cxNav [data-cxtab="more"], #cxNav button:nth-child(5)', { timeout: 5000 }); return env.wait('[data-use-state]'); };
  env.visible = () => page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
  //  화면 폭을 넘지 않고, 보이는 단추·고르는 칸의 높이가 44 이상
  env.fits = async (root) => page.evaluate((s) => {
    const el = document.querySelector(s); if (!el) return { miss: s };
    const low = [...el.querySelectorAll('button, textarea, input:not([type=checkbox]):not([type=radio]), label[data-cone-mode], label[for$="Ok"]')].filter((b) => b.getClientRects().length).map((b) => ({ t: (b.innerText || b.id || b.type).slice(0, 20), h: Math.round(b.getBoundingClientRect().height * 10) / 10 })).filter((x) => x.h < 43.9);
    const out = [...el.querySelectorAll('*')].filter((b) => b.getClientRects().length && (b.getBoundingClientRect().right > window.innerWidth + 0.6 || b.getBoundingClientRect().left < -0.6)).map((b) => (b.id || b.tagName) + ':' + (b.innerText || '').slice(0, 20));
    return { low, out: out.slice(0, 5), sw: el.scrollWidth <= el.clientWidth + 1 };
  }, root);
  env.good = async (root, name) => { const f = await env.fits(root); ok(!f.miss && !f.low.length && !f.out.length && f.sw, `${name} — 가로로 안 넘치고 단추 44 이상 (${S.w})`, f); };
  env.shot = async (name, sel) => { if (!SHOTS) return; if (sel) await page.evaluate((s) => { const e = document.querySelector(s); if (e) e.scrollTop = 0; }, sel); await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
  if (S.ready) await page.waitForFunction(() => { const b = document.getElementById('coneGate'); if (b) return b.hasAttribute('data-req-view'); return !!window.__coneGate && window.__coneGate.state === 'ok'; }, null, { timeout: 15000 }).catch(() => {});
  T = env;
  return env;
}

const part = async (name, f) => {
  console.log(name);
  const open = [];
  const go = async (o) => { const e = await world(o); open.push(e); return e; };
  try { await f(go); } catch (e) { ok(false, name + ' — 끝까지 돈다', String((e && e.stack) || e).slice(0, 500)); }
  for (const e of open) {
    ok(e.errs.length === 0, `${name} — 화면 오류 없음`, e.errs);
    //  번호는 화면과 창구만 쓰는 두 자리(who.ph · who.prev.ph — 계약 8절) 밖 어디에도 없다
    const tree = copy(e.db.tree()); if (tree.db_req && tree.db_req.cone && tree.db_req.cone[UID] && tree.db_req.cone[UID].who) { const w = tree.db_req.cone[UID].who; delete w.ph; if (w.prev) delete w.prev.ph; }
    const ls = await e.p.evaluate(() => JSON.stringify(localStorage) + JSON.stringify(sessionStorage)).catch(() => '');
    const hay = [JSON.stringify(tree), ls, e.logs.join('\n'), e.outs.join('\n')].map((s) => s.replace(/[-\s]/g, ''));
    ok(hay.every((s) => !s.includes(PH.slice(3))), `${name} — 전화번호가 DB(who.ph·prev.ph 밖)·저장소·콘솔·주소에 없다`, hay.map((s) => s.includes(PH.slice(3))));
    await e.ctx.close().catch(() => {});
  }
};

async function fillWho(e, pre, { mode, nm = NM, ph = PH, tm } = {}) {
  if (mode) await e.click(`[data-cone-mode="${mode}"]`);
  await e.fill(`#${pre}Name`, nm);
  await e.fill(`#${pre}Phone`, ph);
  if (tm) await e.click(`[data-cone-tm="${tm}"]`);
}
const sent = (e) => e.wait('[data-usereq-sent]');
const writesOf = (e) => e.writes().map((c) => { const b = JSON.parse(c.body || 'null'); if (b && typeof b === 'object') { if (b.at) b.at = 'AT'; delete b.ver; } return `${c.db} ${c.p.replace(/l[0-4]$/, 'lN')} ${JSON.stringify(b && typeof b === 'object' ? Object.fromEntries(Object.entries(b).sort()) : b)}`; });

(async () => {
  console.log('콘앱 사용 시간 모드');
  browser = await pw.chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), args: ['--no-sandbox'] });

  await part('[0] 판정 한 벌 — 앱의 거절 글·한도가 창구와 같다', async () => {
    const esb = require(path.join(ROOT, 'node_modules/esbuild'));
    const m = { exports: {} }; new Function('module', 'exports', esb.buildSync({ entryPoints: [path.join(ROOT, 'src/useReq.js')], bundle: true, format: 'cjs', write: false, logLevel: 'error' }).outputFiles[0].text)(m, m.exports);
    const U = m.exports;
    const db = fakeDb({}), api = A.makeAdmit({ access: async () => 'SA', fetch: db, getCerts: async () => ({ k1: PEM }), now: () => NOW });
    let k = 0;
    const ask = async (body) => { const r = { code: 200 }; await api.handle({ body: { op: 'ask', app: 'cone', kind: 'req', promise: true, idToken: sign(NOW, { sub: `u${k++}`, user_id: 'x' }), ...body } }, { status(c) { r.code = c; return this; }, json(b) { r.b = b; } }); return r.b; };
    const whos = [['contact', '', PH, ''], ['contact', '가', PH, ''], ['contact', '홍!동', PH, ''], ['contact', NM, '0105551', ''], ['contact', NM, '01155512349', ''], ['term', NM, PH, ''], ['term', NM, PH, '가'.repeat(21)], ['contact', '12345678', PH, ''], ['contact', '홍 1234 5678', PH, ''], ['term', NM, PH, '---'], ['term', NM, PH, '부두 1234-5678'], ['term', NM, PH, '１２３４５６７８']];
    const diff = [];
    for (const [mode, nm, ph, tm] of whos) { const mine = U.coneWho({ mode, nm, ph, tm }), theirs = await ask({ who: { mode, nm, ph, tm } }); if (mine.ok || theirs.ok || mine.why !== theirs.why) diff.push([mode, nm, tm, mine.why, theirs.why]); }
    ok(diff.length === 0, '이름·연락처·터미널 거절 글이 창구와 같다', diff);
    const lim = [];
    for (const [mode, days, who] of [['general', 3, null], ['contact', 92, { mode: 'contact', nm: NM, ph: PH }], ['term', 92, { mode: 'term', nm: NM, ph: PH, tm: 'PNCT' }]]) {
      for (const [v, pass_] of [[NOW + days * DAY, true], [NOW + days * DAY + H, false], [NOW - H, false]]) {
        const mine = U.coneUntilWhy(v, NOW, mode, NOW), theirs = await ask({ want: v, ...(who ? { who } : {}) });
        if (!!theirs.ok !== pass_ || (mine === '') !== pass_ || (!pass_ && mine !== theirs.why)) lim.push([mode, v - NOW, mine, theirs.why]);
      }
      if (U.coneLimit(mode, NOW).until !== NOW + days * DAY) lim.push(['limit', mode]);
    }
    ok(lim.length === 0, '«언제까지» 한도와 거절 글이 창구와 같다(3일 · 석 달)', lim);
    ok(U.coneWhen(EXP, NOW) === '내일 02:23' && U.coneWhen(NOW + H, NOW) === '18:50' && U.coneWhen(NOW + 7 * DAY, NOW) === '1월 5일 17:50' && U.coneLeft(EXP - NOW) === '8시간 33분 남았습니다' && U.coneLeft(55 * 60e3) === '55분 남았습니다' && U.coneLeft(15 * DAY + 60e3) === '15일 남았습니다', '때와 남은 시간 글', [U.coneWhen(EXP, NOW), U.coneLeft(EXP - NOW), U.coneLeft(15 * DAY + 60e3)]);
    ok(U.coneFromInput(U.coneToInput(NOW)) === NOW && U.coneInputText(Date.UTC(2026, 11, 30, 21, 30)).full === '12월 31일 (목) 오전 06:30', '날짜·시각 칸은 한국 시각', U.coneInputText(Date.UTC(2026, 11, 30, 21, 30)));
    ok(U.conePhone('010 5551-2349 ') === PH_SHOW && U.conePhone('0105551') === '010-5551' && U.conePhone('a1b') === '1', '연락처는 숫자만 받고 줄표는 앱이 넣는다');
    ok(U.coneNoticeLines(Date.UTC(2026, 11, 29, 21, 30))[0] === '12월 30일 06:30에 닫혔습니다.' && U.coneNoticeLines(true)[0] === '사용 승인 시간이 지났습니다.' && U.coneNoticeLines(false)[0] === '콘앱 사용 방식이 바뀌었습니다.', '안내 첫 줄은 실제 때');
  });

  await part('[1] 보통 폰 — 앞 판과 같은 길 · 같은 칸', async (go) => {
    const one = async (old) => {
      const e = await go({ old });
      await e.click('#coneReqSend').catch(() => {}); await sleep(300);
      const blocked = e.writes().length;
      await e.click('[data-usereq-promise]'); await e.click('[data-usereq-send]');
      await sent(e); await e.until(() => (e.cellNow() || {}).tok);
      return { e, blocked };
    };
    const a = await one(false);
    ok(a.blocked === 0, '약속 표시 전에는 보내지 않는다', a.blocked);
    ok(a.e.asks().length === 0, '아무것도 안 적은 일반 요청은 창구 op ask 를 부르지 않는다', a.e.asks());
    const c = a.e.cellNow();
    ok(c.st === 'wait' && c.app === 'cone' && c.dev === DEV && c.memo === '' && !c.who && !c.name && !c.want, '요청 칸 꼴이 지금 그대로', c);
    if (OLD) {
      const b = await one(true);
      ok(JSON.stringify(writesOf(a.e)) === JSON.stringify(writesOf(b.e)), '앞 판 콘앱과 같은 순서로 같은 칸을 쓴다', [writesOf(a.e), writesOf(b.e)]);
    }
  });

  await part('[2] 처음 폰 화면 — 모드 셋', async (go) => {
    for (const [w, h] of [[390, 844], [360, 640], [1280, 800]]) {
      const e = await go({ w, h });
      ok(await e.q('[data-cone-title]') === '콘앱 사용 요청' && await e.q('[data-cone-lead]') === '어떻게 쓰실지 고르고 요청을 보내 주세요.', '머리와 첫 글', [await e.q('[data-cone-title]'), await e.q('[data-cone-lead]')]);
      const modes = await e.p.$$eval('[data-cone-mode]', (l) => l.map((x) => [x.innerText.replace(/\n+/g, ' / '), x.querySelector('input').checked]));
      ok(JSON.stringify(modes) === JSON.stringify([['일반 / 적을 것이 없습니다. 18시간, 길면 3일', true], ['이름·연락처 적기 / 1주일 이상 쓰실 때', false], ['터미널 근무자 / 이름, 연락처, 터미널을 적습니다', false]]), '네모칸 셋 · 일반이 먼저 골라져 있다', modes);
      ok(!(await e.has('#coneReq [data-cone-notice]')) && await e.q('[data-usereq-memoopen]') === '하고 싶은 말, 언제까지 쓸지 적기' && !(await e.p.isChecked('#coneReqOk')), '노란 18시간 상자 없음 · 적는 칸은 눌러야 · 약속은 비어 있다');
      await e.good('#coneGate', '일반');
      if (w === 390) { await e.click('#coneReqOk'); await e.shot('ConeBlockedNew', '#coneGate'); await e.click('#coneReqOk'); }
      await e.click('[data-cone-mode="term"]');
      ok(await e.has('#coneReqName') && await e.has('#coneReqPhone') && await e.has('[data-cone-tm="PNCT"]') && !(await e.has('[data-cone-lead]')) && !(await e.has('#coneGateDev')), '터미널 근무자 칸', await e.q('#coneReq'));
      ok((await e.q('#coneReq')).includes('본인 확인과 연락에만 씁니다. 관리자만 봅니다.'), '연락처 밑의 글');
      await fillWho(e, 'coneReq', { tm: 'PNCT' });
      ok(await e.val('#coneReqPhone') === PH_SHOW, '줄표는 앱이 넣는다', await e.val('#coneReqPhone'));
      await e.click('#coneReqOk');
      await e.good('#coneGate', '터미널 근무자');
      if (w === 390) await e.shot('ConeTermForm', '#coneGate');
      await e.click('[data-cone-tm="etc"]');
      ok(await e.has('#coneReqTmEtc') && await e.val('#coneReqName') === NM && await e.val('#coneReqPhone') === PH_SHOW, '«그 밖»은 적는 칸 · 다시 그려도 쓰던 글이 남는다');
      await e.click('[data-usereq-memoopen]');
      ok((await e.q('#coneReq')).includes('언제까지 (안 적어도 됩니다)') && await e.has('#coneReqMemo'), '하고 싶은 말 · 언제까지');
      await e.good('#coneGate', '터미널 · 그 밖 · 언제까지');
    }
  });

  await part('[3] 보내기 전 확인 — 비었거나 틀리면 안 보낸다', async (go) => {
    const e = await go({});
    await e.click('[data-cone-mode="term"]'); await e.click('#coneReqOk');
    const tryIt = async (want, why) => { await e.click('#coneReqSend'); await sleep(250); ok(await e.q('[data-usereq-err]') === want && e.asks().length === 0 && e.writes().length === 0, why, [await e.q('[data-usereq-err]'), e.asks().length, e.writes().length]); };
    await tryIt('이름은 한글·영문·숫자 2~20자로, 전화번호 없이 적어 주십시오.', '빈 이름');
    await e.fill('#coneReqName', NM); await e.fill('#coneReqPhone', '0105551');
    await tryIt('휴대폰 번호는 010으로 시작하는 11자리로 적어 주십시오.', '짧은 번호');
    await e.fill('#coneReqPhone', PH);
    await tryIt('터미널 이름을 1~20자로 적어 주십시오.', '터미널 안 고름');
    await e.click('[data-cone-mode="general"]');
    await e.click('[data-usereq-memoopen]');
    await e.fill('#coneReqWant', '2027-01-05T09:00');
    ok((await e.q('#coneReqWantShow')).startsWith('1월 5일 (화) 오전 09:00'), '고른 때를 한국 말로', await e.q('#coneReqWantShow'));
    await tryIt('이름과 연락처가 없는 폰은 3일까지 청할 수 있습니다.', '일반이 3일을 넘김');
    await e.fill('#coneReqWant', '2026-12-29T01:00');
    await tryIt('이미 지난 때입니다. 다시 골라 주십시오.', '지난 때');
  });

  await part('[4] 이름·연락처 · 터미널 · 언제까지 → 창구', async (go) => {
    const e = await go({});
    await e.click('[data-cone-mode="term"]'); await fillWho(e, 'coneReq', { tm: 'etc' }); await e.fill('#coneReqTmEtc', '동부 5번');
    await e.click('[data-usereq-memoopen]'); await e.fill('#coneReqMemo', '야간 근무입니다'); await e.click('#coneReqOk');
    await e.click('#coneReqSend');
    ok(await sent(e), '보낸 화면', await e.q('#coneReq'));
    const c = e.cellNow();
    ok(e.asks('req').length === 1 && c.st === 'wait' && c.name === NM && c.who.mode === 'term' && c.who.ph === PH && c.who.tm === '동부 5번' && c.memo === '야간 근무입니다', '창구로 한 번 · 칸에 who', [e.asks().length, c]);
    const logs = Object.values(e.at(`db_req_log/${UID}`) || {});
    ok(logs.length === 1 && logs[0].t === 'req' && logs[0].name === NM && logs[0].memo === '야간 근무입니다' && /^[가-힣a-zA-Z0-9]{0,20}$/.test(logs[0].name), '보관 기록 한 줄(번호 없음)', logs);
    ok(!(await e.p.evaluate(() => document.body.innerText)).includes('5551'), '보낸 뒤 화면에 번호가 없다');
    ok(await e.until(() => (e.cellNow() || {}).tok), '결과 알림 주소도 붙는다');
    await e.own('ok');
    await e.visible();
    ok(await e.until(async () => (await e.gate()) === ''), '관리자가 열면 콘앱으로', await e.gate());

    const g = await go({});
    await g.click('[data-usereq-memoopen]'); await g.fill('#coneReqWant', '2026-12-31T06:30'); await g.click('#coneReqOk'); await g.click('#coneReqSend');
    ok(await sent(g) && g.asks('req').length === 1 && g.cellNow().want === Date.UTC(2026, 11, 30, 21, 30) && !g.cellNow().who, '일반 + 언제까지 → 창구로 · want 만', [g.asks(), g.cellNow()]);
  });

  await part('[5] 실패 갈래 — 두 번 누름 · 끊김 · 답 잃음 · 시간 초과 · 옛 창구 · 창구 거절', async (go) => {
    const start = async (hook) => { const e = await go({ hook }); await e.click('[data-cone-mode="contact"]'); await fillWho(e, 'coneReq'); await e.click('#coneReqOk'); return e; };
    const kept = async (e) => await e.val('#coneReqName') === NM && await e.val('#coneReqPhone') === PH_SHOW;
    let e = await start((b) => (b.op === 'ask' ? 'slow' : ''));
    await e.click('#coneReqSend'); await e.p.evaluate(() => { const b = document.getElementById('coneReqSend'); if (b) { b.click(); b.click(); } });
    ok(await sent(e) && e.asks().length === 1, '두 번 눌러도 한 번', e.asks().length);

    let how = 'abort';
    e = await start((b) => (b.op === 'ask' ? how : ''));
    await e.click('#coneReqSend'); await e.wait('[data-usereq-err]');
    ok(await e.q('[data-usereq-err]') === '답을 받지 못했습니다. 신호를 확인하고 다시 눌러 주세요.' && !e.cellNow() && await kept(e), '신호 끊김 — 까닭 · 칸 없음 · 쓰던 글 그대로', [await e.q('[data-usereq-err]'), e.cellNow()]);
    how = ''; await e.click('#coneReqSend');
    ok(await sent(e) && e.cellNow().name === NM, '다시 누르면 간다');

    e = await start((b) => (b.op === 'ask' ? 'lost' : ''));
    await e.click('#coneReqSend');
    ok(await sent(e) && e.asks().length === 1 && Object.keys(e.at(`db_req_log/${UID}`) || {}).length === 1, '답을 잃어도 칸을 다시 읽어 «보냄» · 한 번만', [await e.q('#coneReq'), e.asks().length]);

    e = await start((b) => (b.op === 'ask' ? 'hang' : ''));
    await e.click('#coneReqSend'); await e.run(21000, 3000);
    ok(await e.wait('[data-usereq-err]') && await e.q('[data-usereq-err]') === '답을 받지 못했습니다. 신호를 확인하고 다시 눌러 주세요.' && (await e.q('#coneReqSend')) === '사용 요청하기', '답이 없으면 20초 뒤 까닭 · 다시 누를 수 있다', await e.q('#coneReq'));

    e = await start((b) => (b.op === 'ask' ? 'old' : ''));
    await e.click('#coneReqSend'); await e.wait('[data-usereq-err]');
    ok(await e.q('[data-usereq-err]') === '지금은 보낼 수 없습니다. 잠시 뒤 다시 보내 주세요.' && await kept(e) && await e.gate() === 'blocked', '옛 창구(2.2) — 한국말 까닭 · 화면 그대로', await e.q('[data-usereq-err]'));

    e = await start((b) => (b.op === 'ask' ? { status: 429, json: { ok: false, why: '너무 잦은 요청 — 잠시 뒤 다시' } } : ''));
    await e.click('#coneReqSend'); await e.wait('[data-usereq-err]');
    ok(await e.q('[data-usereq-err]') === '너무 잦은 요청 — 잠시 뒤 다시', '창구의 거절 까닭은 그대로', await e.q('[data-usereq-err]'));

    //  그새 열린 폰이 보내면 창구가 409 — 바로 연다
    e = await start(null);
    e.db.set(`db_allow/${UID}`, pass(NOW, EXP));
    await e.click('#coneReqSend');
    ok(await e.until(async () => (await e.gate()) === ''), '그새 열렸으면 콘앱이 바로 열린다', [await e.gate(), await e.q('#coneReq')]);
  });

  await part('[6] 시간이 지난 폰 — 한 번에 다시 요청', async (go) => {
    const gone = Date.UTC(2026, 11, 28, 21, 30);   // 12월 29일 06:30
    let e = await go({ tree: closedTree(gone) });
    ok(await e.q('[data-cone-title]') === '시간이 지나 닫혔습니다' && await e.q('[data-cone-lead]') === '12월 29일 06:30에 닫혔습니다. 한 번 누르면 다시 요청합니다.', '실제 닫힌 때', [await e.q('[data-cone-title]'), await e.q('[data-cone-lead]')]);
    ok(!(await e.has('#coneReqOk')) && !(await e.has('[data-cone-mode]')) && await e.has('#coneReqMemo') && await e.has('#coneReqWant') && (await e.q('#coneReqOther')).startsWith('다르게 요청하기'), '약속·모드 없이 다시 요청 · 하고 싶은 말 · 언제까지 · 다르게');
    ok((await e.q('#coneReqSend')) === '다시 요청하기' && !(await e.p.evaluate(() => document.getElementById('coneGate').innerText)).includes('18시간이 지'), '단추 글 · «18시간이 지나» 없음');
    await e.good('#coneGate', '시간 지난 폰');
    await e.fill('#coneReqMemo', '야간까지 이어서 근무합니다'); await e.fill('#coneReqWant', '2026-12-31T06:30');
    await e.shot('ConeExpiredNew', '#coneGate');
    await e.fill('#coneReqWant', ''); await e.fill('#coneReqMemo', '');
    await e.click('#coneReqSend');
    ok(await sent(e) && e.asks().length === 0 && e.cellNow().st === 'wait', '한 번에 · 지금 길 그대로', [e.asks(), e.cellNow()]);

    e = await go({ tree: closedTree(gone, { who: WHO, name: NM }) });
    await e.click('#coneReqSend');
    const c0 = (await sent(e), e.cellNow());
    ok(e.asks('req').length === 1 && e.asks('req')[0].body.keep === true && !e.asks('req')[0].body.who && c0.who.ph === PH && c0.name === NM, '칸에 남은 이름·연락처는 다시 묻지 않고 지킨다', [e.asks(), c0]);

    e = await go({ tree: closedTree(gone) });
    await e.click('#coneReqOther');
    ok(await e.has('[data-cone-mode="term"]') && await e.has('#coneReqOk') && await e.q('[data-cone-title]') === '콘앱 사용 요청', '[다르게 요청하기] → 고르는 화면', await e.q('#coneReq'));

    e = await go({ tree: { db_req: { cone: { [UID]: cell({ st: 'no', at: NOW - H, doneAt: NOW - 60000 }) } } } });
    await e.click('#coneReqAgain');
    await e.click('[data-cone-mode="contact"]');
    ok(await e.val('#coneReqName') === '' && await e.val('#coneReqPhone') === '' && !(await e.p.isChecked('#coneReqOk')), '거부된 폰은 처음부터 적는다');
  });

  await part('[7] 열린 폰 — 더보기 «사용 시간» · 연장 요청', async (go) => {
    for (const [w, h] of [[390, 844], [360, 640], [1280, 800]]) {
      const e = await go({ w, h, tree: opened(EXP) });
      ok(await e.more(), '더보기에 «사용 시간»');
      const t = await e.q('#cxUseBox');
      ok(t.includes('사용 시간') && t.includes('내일 02:23까지 열려 있습니다') && t.includes('8시간 33분 남았습니다') && t.includes('시간 연장 요청') && t.includes('이름·연락처 내기') && t.includes('1주일 이상 쓰시거나 터미널 근무자이시면 내 주세요. 그동안 쓰던 시간은 끊기지 않습니다.'), '닫히는 때 · 남은 시간 · 두 단추', t);
      await e.good('#cxUseBox', '더보기 칸');
      if (w === 390) await e.shot('ConeMoreNew');
      await e.click('[data-use-ext]');
      ok(await e.q('#cxUseForm h1') === '시간 연장 요청' && (await e.q('#cxUseForm')).includes('지금은 내일 02:23까지 열려 있습니다.') && (await e.q('[data-ext-limit]')) === '3일, 1월 1일 17:50까지 적을 수 있습니다. 더 길게 쓰시려면 더보기에서 이름과 연락처를 내 주세요.', '연장 양식', await e.q('#cxUseForm'));
      await e.good('#cxUseForm', '연장 양식');
      await e.click('#cxUseSend');
      ok(await e.q('[data-use-err]') === '사유를 1~200자로 적어 주십시오.' && e.asks().length === 0, '사유 없이는 안 보낸다', await e.q('[data-use-err]'));
      await e.fill('#cxExtWhy', '12/29 08시부터 12/30 06:30까지 연계근무라서 연장 신청합니다. 감사합니다!');
      await e.click('#cxUseSend');
      ok(await e.q('[data-use-err]') === '언제까지인지 골라 주십시오.' && e.asks().length === 0, '때 없이는 안 보낸다', await e.q('[data-use-err]'));
      await e.fill('#cxExtTime', '01:00');
      await e.click('#cxUseSend');
      ok(await e.q('[data-use-err]') === '지금 닫히는 때보다 뒤로 골라 주십시오.' && e.asks().length === 0, '지금보다 앞이면 안 보낸다', await e.q('[data-use-err]'));
      await e.fill('#cxExtDate', '2026-12-30'); await e.fill('#cxExtTime', '06:30');
      ok(await e.q('#cxExtDateShow') === '12월 30일 (수)' && await e.q('#cxExtTimeShow') === '06:30' && (await e.q('[data-ext-count]')) === `${(await e.val('#cxExtWhy')).length} / 200`, '고른 때와 글자 수', [await e.q('#cxExtDateShow'), await e.q('[data-ext-count]')]);
      if (w === 390) { await e.p.evaluate(() => { const x = document.querySelector('[data-use-err]'); if (x) x.remove(); }); await e.shot('ConeExtForm', '#cxUseForm'); }
      await e.click('#cxUseSend');
      ok(await e.wait('[data-use-state="wait"]'), '보낸 뒤 «기다립니다»', await e.q('#cxUseBox'));
      ok((await e.q('#cxUseBox')).includes('내일 06:30까지 연장을 요청했습니다. 관리자 답을 기다립니다.') && !(await e.has('#cxUseForm')) && e.asks('ext').length === 1 && e.cellNow().ext.st === 'wait' && e.cellNow().exp === EXP, '창구로 한 번 · 지금 시간은 그대로', [e.asks(), e.cellNow()]);
      ok(await e.gate() === '', '콘앱은 그대로 쓴다');
      await e.good('#cxUseBox', '기다리는 칸');
      const extAt = e.cellNow().ext.at;
      if (w === 390) {
        await e.shot('ConeResults_wait');
        await e.own('extno', { extAt });
        await e.run(61000, 5000);
        ok(await e.wait('[data-use-state="no"]') && (await e.q('#cxUseBox')).includes('이번에는 연장해 드리지 못했습니다. 열려 있는 시간은 그대로입니다. 다시 요청할 수 있습니다.') && (await e.q('#cxUseBox')).includes('내일 02:23까지') && await e.has('[data-use-ext]'), '거부 — 시간 그대로 · 다시 요청할 수 있다', await e.q('#cxUseBox'));
        await e.shot('ConeResults_no');
      } else {
        await e.own('set', { until: Date.UTC(2026, 11, 29, 21, 30), extAt });
        await e.run(61000, 5000);
        ok(await e.wait('[data-use-state="ok"]') && (await e.q('#cxUseBox')).includes('내일 06:30까지 열려 있습니다') && (await e.q('#cxUseBox')).includes('연장되었습니다.'), '열어 드리면 새 시간 · «연장되었습니다.»', await e.q('#cxUseBox'));
        if (w === 360) await e.shot('ConeResults_ok');
      }
    }
  });

  await part('[8] 열린 폰 — 이름·연락처 내기', async (go) => {
    const e = await go({ tree: opened(EXP) });
    await e.more(); await e.click('[data-use-who]');
    ok(await e.has('[data-cone-mode="contact"]') && await e.has('[data-cone-mode="term"]') && !(await e.has('[data-cone-mode="general"]')), '고르는 칸 둘');
    await e.click('#cxUseSend');
    ok(await e.q('[data-use-err]') === '이름은 한글·영문·숫자 2~20자로, 전화번호 없이 적어 주십시오.' && e.asks().length === 0, '빈 이름은 안 보낸다');
    await fillWho(e, 'cxWho', { mode: 'term', tm: 'PCTC' });
    await e.click('#cxUseSend');
    ok(await e.q('[data-use-err]') === '약속에 표시해야 요청할 수 있습니다.' && e.asks().length === 0, '약속 표시');
    await e.click('#cxWhoOk');
    await e.good('#cxUseForm', '이름·연락처 양식');
    await e.shot('ConeWhoForm', '#cxUseForm');
    await e.click('#cxUseSend');
    ok(await e.wait('[data-use-state="who"]') && (await e.q('#cxUseBox')).includes('이름과 연락처를 보냈습니다. 관리자가 전화로 확인할 수 있습니다.'), '보낸 뒤', await e.q('#cxUseBox'));
    ok(e.cellNow().who.tm === 'PCTC' && e.cellNow().who.st === 'wait' && e.cellNow().exp === EXP && e.asks('who').length === 1, '칸에 who · 시간 그대로', e.cellNow());
    ok(!(await e.p.evaluate(() => document.body.innerText)).includes('5551'), '보낸 뒤 화면에 번호가 없다');
    await e.shot('ConeResults_who');
    await e.own('set', { until: NOW + 6 * DAY });
    await e.run(61000, 5000);
    ok(await e.wait('[data-use-given]') && !(await e.has('[data-use-who]')) && (await e.q('[data-use-given]')) === '이름 · 연락처 냄', '받아 주면 «이름 · 연락처 냄»', await e.q('#cxUseBox'));
    await e.click('[data-use-ext]');
    ok((await e.q('[data-ext-limit]')).startsWith('석 달, ') && !(await e.q('[data-ext-limit]')).includes('더 길게'), '낸 폰은 석 달', await e.q('[data-ext-limit]'));
    await e.click('#cxUseBack');
    //  거부
    const r = await go({ tree: opened(EXP, { who: { ...WHO, st: 'wait', at: NOW - 60000 } }) });
    await r.more();
    await r.own('whono', { whoAt: NOW - 60000 });
    await r.run(61000, 5000);
    ok(await r.wait('[data-use-state="no"]') && (await r.q('#cxUseBox')).includes('보내신 이름과 연락처는 받지 못했습니다.') && (await r.q('#cxUseBox')).includes('내일 02:23까지') && await r.has('[data-use-who]'), '이름·연락처를 받지 않음 — 시간 그대로', await r.q('#cxUseBox'));
  });

  await part('[9] 열린 폰의 실패 갈래 — 두 번 누름 · 답 잃음 · 끊김 · 옛 창구', async (go) => {
    let how = 'slow';
    const form = async () => { const e = await go({ tree: opened(EXP), hook: (b) => (b.op === 'ask' ? how : '') }); await e.more(); await e.click('[data-use-ext]'); await e.fill('#cxExtWhy', '연계 근무'); await e.fill('#cxExtDate', '2026-12-30'); await e.fill('#cxExtTime', '06:30'); return e; };
    let e = await form();
    await e.click('#cxUseSend'); await e.p.evaluate(() => { const b = document.getElementById('cxUseSend'); b.click(); b.click(); });
    ok(await e.wait('[data-use-state="wait"]') && e.asks().length === 1, '두 번 눌러도 한 번', e.asks().length);
    how = 'lost'; e = await form(); await e.click('#cxUseSend');
    ok(await e.wait('[data-use-state="wait"]') && !(await e.has('#cxUseForm')), '답을 잃어도 칸을 읽어 «기다립니다»', await e.q('#cxUseForm'));
    how = 'abort'; e = await form(); await e.click('#cxUseSend'); await e.wait('[data-use-err]');
    ok(await e.q('[data-use-err]') === '답을 받지 못했습니다. 신호를 확인하고 다시 눌러 주세요.' && await e.val('#cxExtWhy') === '연계 근무' && !e.cellNow().ext, '끊김 — 까닭 · 쓰던 글 그대로', await e.q('[data-use-err]'));
    how = 'old'; await e.click('#cxUseSend'); await e.until(async () => (await e.q('[data-use-err]')).startsWith('지금은'));
    ok(await e.q('[data-use-err]') === '지금은 보낼 수 없습니다. 잠시 뒤 다시 보내 주세요.' && await e.gate() === '' && await e.val('#cxExtWhy') === '연계 근무', '옛 창구 — 한국말 까닭 · 쓰던 화면 그대로', await e.q('[data-use-err]'));
  });

  await part('[10] 닫히기 1시간 전 한 줄', async (go) => {
    const soon = NOW + 55 * 60e3 + 50e3;
    for (const [w, h] of [[390, 844], [360, 640], [1280, 800]]) {
      const e = await go({ w, h, tree: opened(soon) });
      ok(await e.wait('[data-cone-soon]'), '한 줄이 뜬다');
      ok(await e.q('[data-cone-soon] span') === '18:45에 닫힙니다. 55분 남았습니다.', '글', await e.q('[data-cone-soon] span'));
      const cover = await e.p.evaluate(() => {
        const a = document.querySelector('[data-cone-soon]').getBoundingClientRect(), pick = document.getElementById('cx-pick'), sig = document.getElementById('cx-sig');
        const under = pick && !pick.hidden && getComputedStyle(pick).display !== 'none' ? [...pick.querySelectorAll('*')].find((x) => x.getClientRects().length) : sig;
        const hit = document.elementFromPoint(a.left + 20, a.top + a.height / 2);
        return { bottom: a.bottom, under: under && under.getBoundingClientRect().top, onTop: !!(hit && hit.closest('[data-cone-soon]')) };
      });
      ok(cover.onTop && (!cover.under || cover.under >= cover.bottom - 0.5), '보이고, 밑의 화면을 덮지 않고 밀어 내린다', cover);
      await e.good('#cxLate', '한 줄');
      await e.click('[data-soon-ext]');
      ok(await e.q('#cxUseForm h1') === '시간 연장 요청', '[연장 요청] → 양식');
      await e.click('#cxUseBack');
      await e.p.click('#cxNav button:nth-child(1)');
      await e.click('[data-soon-x]');
      ok(!(await e.has('[data-cone-soon]')), '닫을 수 있다');
    }
    //  배를 고른 작업 화면(자료 사본) — 한 줄이 머리 아래에 서고 작업 화면은 밀린다
    const FX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/conehome313.json'), 'utf8'));
    for (const [w, h] of [[390, 844], [360, 640]]) {
      const s = await go({ w, h, tree: { ...opened(soon), voyages: { [FX.key]: FX.voyage }, ship_bay_dict_v3: FX.ship_bay_dict_v3 }, ls: { coneLastVoy: JSON.stringify({ k: FX.key, at: NOW - H, n: 4 }), cone_seen_intro: '1' } });
      ok(await s.wait('[data-cone-soon]') && await s.until(() => s.p.evaluate(() => !!state.voyageKey && !state.opening && document.getElementById('cx-pick').hidden), 15000), '배를 고른 화면');
      await sleep(1500);
      const at = await s.p.evaluate(() => ({ head: document.querySelector('.cx-head').getBoundingClientRect().bottom, line: document.querySelector('[data-cone-soon]').getBoundingClientRect(), sig: document.getElementById('cx-sig').getBoundingClientRect().top }));
      ok(at.line.top >= at.head - 0.5 && at.sig >= at.line.bottom - 0.5, '머리 아래에 서고 작업 화면을 덮지 않는다', at);
      if (w === 390) await s.shot('ConeSoon');
    }
    const e = await go({ tree: opened(soon) });
    await e.wait('[data-cone-soon]');
    await e.own('set', { until: NOW + 5 * H });
    await e.more(); await e.p.click('#cxNav button:nth-child(1)');
    ok(await e.until(async () => !(await e.has('[data-cone-soon]'))), '늘려 주면 사라진다');
  });

  await part('[11] 닫히는 때 — 늘어난 폰은 덮지 않고, 줄거나 막힌 폰은 닫는다', async (go) => {
    let e = await go({ tree: opened(NOW + 2 * H) });
    await sleep(500);
    e.db.set(`db_allow/${UID}`, pass(NOW - H, NOW + 30 * H));
    await e.forward(2 * H + 5000); await e.run(5000);
    ok(JSON.stringify(await e.gates()).indexOf('blocked') < 0 && await e.gate() === '', '앞 때에 다시 물어 열려 있으면 닫힘 화면이 한 번도 안 뜬다', await e.gates());
    await e.more();
    ok((await e.q('#cxUseBox')).includes('내일 23:50까지'), '새 닫히는 때', await e.q('#cxUseBox'));

    //  기억(dbPassOk)에 옛 때가 남은 폰을 다시 열어도 덮지 않는다
    e = await go({ tree: opened(NOW + 3 * DAY), ls: { coneAllowOk: DEV, dbPassOk: JSON.stringify({ k: `${UID}|${DEV}|cone`, at: NOW - 60000, how: 'approved', exp: NOW - 1000 }) } });
    await sleep(800);
    ok(JSON.stringify(await e.gates()).indexOf('blocked') < 0, '옛 기억이 지난 때여도 늘어난 폰은 안 덮는다', await e.gates());

    e = await go({ tree: opened(NOW + 30 * 60e3) });
    await sleep(500);
    await e.forward(31 * 60e3); await e.run(3000);
    ok(await e.until(async () => (await e.gate()) === 'blocked'), '때가 되면 닫힌다', await e.gate());
    await e.wait('[data-cone-lead]');
    ok((await e.q('[data-cone-lead]')).startsWith('12월 29일 18:20에 닫혔습니다.'), '닫힌 때를 적는다', await e.q('[data-cone-lead]'));

    e = await go({ tree: opened(EXP) });
    await e.more(); await e.click('[data-use-ext]');
    e.db.set(`db_allow/${UID}`, null);
    e.db.set(`db_req/cone/${UID}/st`, 'revoked');
    await e.forward(6 * 60e3); await e.visible();
    ok(await e.until(async () => (await e.gate()) === 'blocked') && !(await e.has('#cxUseForm')), '막은 폰은 알게 되는 대로 닫고 양식도 걷는다', await e.gate());
  });

  await part('[12] 잠들었다 깸 · 신호 끊김 · 폰 시계 어긋남 · 긴 기간', async (go) => {
    let e = await go({ tree: opened(NOW + H * 2) });
    await sleep(500);
    e.db.set(`db_allow/${UID}`, pass(NOW - H, NOW + 40 * H));
    await e.p.evaluate(() => Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }));
    await e.forward(9 * H); await e.visible(); await e.run(3000);
    ok(JSON.stringify(await e.gates()).indexOf('blocked') < 0, '잠들었다 깬 폰 — 늘어나 있으면 덮지 않는다', await e.gates());

    let down = false;
    e = await go({ tree: opened(NOW + 2 * H), hook: () => (down ? 'abort' : '') });
    await sleep(500); down = true;
    const a0 = e.admits();
    await e.forward(2 * H + 5000); await e.run(5 * 60e3, 10000);
    ok(e.admits() - a0 >= 2 && e.admits() - a0 <= 8, '때가 지났는데 신호가 없으면 1분에 한 번만 다시 묻는다', e.admits() - a0);

    //  폰 시계가 2시간 앞선 폰 — 서버로는 아직 1시간 남았다
    e = await go({ skew: 2 * H, tree: opened(NOW + H) });
    await sleep(800);
    const b0 = e.admits();
    await e.run(5 * 60e3, 10000);
    ok(await e.gate() === '' && e.admits() - b0 <= 7, '시계가 앞선 폰 — 닫지 않고 줄지어 묻지도 않는다', [await e.gate(), e.admits() - b0]);
    //  폰 시계가 2시간 늦은 폰 — 더보기를 열면 창구 판정대로 닫힌다
    e = await go({ skew: -2 * H, tree: opened(NOW + H) });
    await sleep(500);
    await e.forward(H + 60000); await e.p.click('#cxNav button:nth-child(5)').catch(() => {});
    ok(await e.until(async () => (await e.gate()) === 'blocked'), '시계가 늦은 폰 — 더보기를 열면 창구 답대로 닫힌다', await e.gate());

    e = await go({ tree: opened(NOW + 40 * DAY, { who: WHO }) });
    await sleep(1500);
    const c0 = e.admits();
    await e.run(20000, 2000);
    ok(e.admits() === c0 && c0 <= 2, '24.8일이 넘는 기간 — 곧바로 되묻기를 되풀이하지 않는다', [c0, e.admits()]);
    await e.forward(25 * DAY);
    ok(await e.gate() === '' && e.admits() <= c0 + 2, '25일 뒤에도 그대로', [await e.gate(), e.admits()]);
    await e.more();
    ok((await e.q('#cxUseBox')).includes('14일 23시간 남았습니다'), '남은 날', await e.q('#cxUseBox'));
    await e.forward(15 * DAY + H); await e.run(3000);
    ok(await e.until(async () => (await e.gate()) === 'blocked'), '끝나는 날에는 닫힌다', await e.gate());
  });

  await part('[15] 검수 고침 — 5xx 글 · 1시간 전 다시 묻기 · 번호가 든 말 · 터미널 신청 · 남은 시간 0 · +82', async (go) => {
    const esb = require(path.join(ROOT, 'node_modules/esbuild'));
    const m = { exports: {} }; new Function('module', 'exports', esb.buildSync({ entryPoints: [path.join(ROOT, 'src/useReq.js')], bundle: true, format: 'cjs', write: false, logLevel: 'error' }).outputFiles[0].text)(m, m.exports);
    const U = m.exports;
    ok(['+82 10-5551-2349', '821055512349', '+82 010 5551 2349'].every((v) => U.conePhone(v) === PH_SHOW) && U.conePhone('010-8210-2349') === '010-8210-2349', '+82 10 으로 붙여넣으면 010', ['+82 10-5551-2349', '+82 010 5551 2349'].map(U.conePhone));
    ok(U.coneLeft(0) === '닫히는 때를 확인하고 있습니다' && U.coneLeft(-DAY) === '닫히는 때를 확인하고 있습니다' && U.coneLeft(30e3) === '1분 남았습니다', '남은 시간이 0 이하이면 «N분 남았습니다»가 아니다', [U.coneLeft(0), U.coneLeft(-DAY)]);

    const lost = '답을 받지 못했습니다. 신호를 확인하고 다시 눌러 주세요.';
    for (const [status, why] of [[503, 'DB GET 응답 없음(db_req/cone/NQ1) — fetch failed'], [503, 'DB GET 실패 500(db_req/cone/E1) {"error":"Internal server error."}'], [503, '시간 안에 끝내지 못했습니다. 잠시 뒤 목록을 다시 읽고 눌러 주십시오.'], [500, '요청 칸 되읽기 불일치'], [503, '구글 공개키를 받지 못했습니다 — HTTP 500']]) {
      const e = await go({ hook: (b) => (b.op === 'ask' ? { status, json: { ok: false, why } } : '') });
      await e.click('[data-cone-mode="contact"]'); await fillWho(e, 'coneReq'); await e.click('#coneReqOk'); await e.click('#coneReqSend'); await e.wait('[data-usereq-err]');
      const g = await go({ tree: opened(EXP), hook: (b) => (b.op === 'ask' ? { status, json: { ok: false, why } } : '') });
      await g.more(); await g.click('[data-use-ext]'); await g.fill('#cxExtWhy', '연계 근무'); await g.fill('#cxExtDate', '2026-12-30'); await g.fill('#cxExtTime', '06:30'); await g.click('#cxUseSend'); await g.wait('[data-use-err]');
      ok(await e.q('[data-usereq-err]') === lost && await g.q('[data-use-err]') === lost, `${status} «${why.slice(0, 14)}…» 는 정해 둔 한글 글로`, [await e.q('[data-usereq-err]'), await g.q('[data-use-err]')]);
    }

    //  1시간 전 물음을 놓친 폰 — 몇 분마다 다시 묻고, 늘어난 것을 알면 거둔다
    let down = false;
    let e = await go({ tree: opened(NOW + 70 * 60e3), hook: () => (down ? 'abort' : '') });
    await sleep(800);
    e.db.set(`db_allow/${UID}`, pass(NOW - H, NOW + 20 * H)); down = true;
    await e.forward(11 * 60e3); await e.run(2000);
    ok(await e.wait('[data-cone-soon]'), '못 받았으면 줄은 보인다');
    const a0 = e.admits();
    await e.run(7 * 60e3, 10000);
    ok(e.admits() - a0 >= 1 && e.admits() - a0 <= 4, '몇 분마다 다시 묻는다', e.admits() - a0);
    down = false;
    await e.run(4 * 60e3, 10000);
    ok(await e.until(async () => !(await e.has('[data-cone-soon]'))), '늘어난 것을 알면 바로 거둔다', await e.q('[data-cone-soon]'));
    const q = await go({ tree: opened(NOW + 50 * 60e3) });
    await sleep(1500);
    const b0 = q.admits();
    await q.run(10 * 60e3, 30000);
    ok(q.admits() === b0, '답을 받은 뒤에는 다시 묻지 않는다', [b0, q.admits()]);

    //  일반 요청의 «하고 싶은 말»에 숫자가 일곱 자를 넘으면 창구가 가린다
    e = await go({});
    await e.click('[data-usereq-memoopen]'); await e.fill('#coneReqMemo', '연락 주세요 010-7777-8888'); await e.click('#coneReqOk'); await e.click('#coneReqSend');
    ok(await sent(e) && e.asks('req').length === 1 && !e.asks('req')[0].body.who, '창구 op ask(kind req)로', [e.asks(), await e.q('#coneReq')]);
    ok(await e.until(() => (e.cellNow() || {}).tok), '알림 주소도 붙는다');
    const rest = JSON.stringify(e.db.tree()).replace(/[-\s]/g, '');
    ok(!rest.includes('77778888') && e.cellNow().memo.includes('(번호 가림)') && Object.values(e.at(`db_req_log/${UID}`) || {})[0].memo === e.cellNow().memo, '칸과 보관 기록에 가린 글', [e.cellNow(), e.at(`db_req_log/${UID}`)]);
    for (const [memo, asks] of [['3호기 12번, 29일 7시', 0], ['1234567', 0], ['12345678', 1]]) {
      const g = await go({});
      await g.click('[data-usereq-memoopen]'); await g.fill('#coneReqMemo', memo); await g.click('#coneReqOk'); await g.click('#coneReqSend');
      ok(await sent(g) && g.asks().length === asks, `숫자 ${memo.replace(/\D/g, '').length}자 — ${asks ? '창구로' : '지금 길 그대로'}`, g.asks());
    }

    //  이름·연락처로 열린 폰은 터미널 근무자 신청을 할 수 있다
    e = await go({ tree: opened(NOW + 6 * DAY, { who: WHO, name: NM }) });
    await e.more();
    ok(await e.q('[data-use-term]') === '터미널 근무자 신청' && !(await e.has('[data-use-who]')), '[터미널 근무자 신청]', await e.q('#cxUseBox'));
    await e.good('#cxUseBox', '연락처 폰 칸');
    await e.shot('ConeMoreContact');
    await e.click('[data-use-term]');
    ok(await e.p.isChecked('[data-cone-mode="term"] input') && await e.has('[data-cone-mode="contact"]') && await e.has('[data-cone-tm="PNCT"]'), '같은 양식 · 터미널 근무자가 먼저', await e.q('#cxUseForm'));
    await fillWho(e, 'cxWho', { tm: 'PNCT' }); await e.click('#cxWhoOk'); await e.click('#cxUseSend');
    ok(await e.wait('[data-use-state="who"]') && !(await e.has('[data-use-term]')) && e.cellNow().who.mode === 'term' && e.cellNow().who.st === 'wait', '보낸 뒤는 신청 폰과 같게', await e.q('#cxUseBox'));
    const t = await go({ tree: opened(NOW + 6 * DAY, { who: { ...WHO, mode: 'term', tm: 'PNCT' }, name: NM }) });
    await t.more();
    ok(!(await t.has('[data-use-term]')) && !(await t.has('[data-use-who]')), '터미널 근무자 폰에는 없다', await t.q('#cxUseBox'));

    //  폰 시계가 하루 빠른 폰
    const f = await go({ skew: DAY, tree: opened(EXP) });
    await f.more();
    ok((await f.q('#cxUseBox')).includes('닫히는 때를 확인하고 있습니다') && !(await f.q('#cxUseBox')).includes('남았습니다') && !(await f.has('[data-cone-soon]')), '하루 빠른 폰', await f.q('#cxUseBox'));
  });

  await part('[16] 받은 연락처 위의 터미널 신청이 거부된 폰 (계약 8절)', async (go) => {
    const TEXT = '새로 낸 신청은 받지 못했습니다. 쓰시던 시간과 이름·연락처는 그대로입니다.';
    const noAt = NOW - 30 * 60e3, back = { ...WHO, noAt, doneAt: NOW - DAY };
    const card = async (extra) => { const e = await go({ tree: opened(NOW + 6 * DAY, { name: NM, doneAt: NOW - DAY, ...extra }) }); await e.more(); await sleep(300); return e; };
    let e = await card({ who: back });
    let t = await e.q('#cxUseBox');
    ok(t.includes(TEXT) && await e.q('[data-use-term]') === '터미널 근무자 신청' && await e.has('[data-use-ext]') && await e.has('[data-use-given]') && !(await e.has('[data-use-who]')), '거부 글 · 단추는 연락처 폰 그대로', t);
    await e.good('#cxUseBox', '거부 뒤 칸');
    await e.shot('ConeResults_termno');
    e = await card({ who: back, ext: { st: 'ok', at: NOW - 3 * H, doneAt: NOW - 2 * H, exp: NOW + 6 * DAY, why: '연계 근무', until: NOW + 6 * DAY } });
    ok((await e.q('#cxUseBox')).includes(TEXT) && !(await e.q('#cxUseBox')).includes('연장되었습니다'), '앞서 연장받은 일이 있어도 거부 글', await e.q('#cxUseBox'));
    for (const [ago, shown] of [[23 * H, true], [24 * H + 60e3, false], [30 * DAY, false]]) {
      e = await card({ who: { ...WHO, noAt: NOW - ago, doneAt: NOW - 40 * DAY }, doneAt: NOW - 40 * DAY });
      ok((await e.q('#cxUseBox')).includes(TEXT) === shown && await e.has('[data-use-term]') && await e.has('[data-use-ext]'), `거부한 지 ${Math.round(ago / H)}시간 — 거부 글은 ${shown ? '보인다' : '안 보인다'}`, await e.q('#cxUseBox'));
    }
    e = await card({ who: back, doneAt: NOW - 60e3 });
    ok(!(await e.q('#cxUseBox')).includes(TEXT), '그 뒤 시간이 바뀌면 사라진다', await e.q('#cxUseBox'));
    e = await card({ who: back, ext: { st: 'wait', at: NOW - 60e3, why: '연계 근무', until: NOW + 7 * DAY } });
    ok((await e.q('#cxUseBox')).includes('연장을 요청했습니다') && !(await e.q('#cxUseBox')).includes(TEXT), '연장을 새로 청하면 사라진다', await e.q('#cxUseBox'));
    e = await card({ who: { mode: 'term', nm: NM, ph: PH, tm: 'PNCT', at: NOW - 60e3, st: 'wait', prev: { ...WHO } } });
    ok(!(await e.q('#cxUseBox')).includes(TEXT) && (await e.q('#cxUseBox')).includes('이름과 연락처를 보냈습니다'), '새 신청을 내면 신청 글', await e.q('#cxUseBox'));
    const r = await e.p.evaluate(async () => JSON.stringify(await window.DbPass.myReq('cone')));
    ok(!r.includes('5551') && JSON.parse(r).who.hasPh === true && JSON.parse(r).who.prev.hasPh === true && JSON.parse(r).who.prev.nm === NM, '내 칸 읽기는 prev 의 번호도 뗀다', r);
  });

  await part('[17] 진짜 창구 — 연락처 폰 → 터미널 신청 → 거부 → 연장 요청 (계약 8절)', async (go) => {
    const TEXT = '새로 낸 신청은 받지 못했습니다. 쓰시던 시간과 이름·연락처는 그대로입니다.';
    const UNTIL = NOW + 6 * DAY;
    const e = await go({ tree: opened(EXP) });
    await e.more(); await e.click('[data-use-who]');
    await fillWho(e, 'cxWho', { mode: 'contact' }); await e.click('#cxWhoOk'); await e.click('#cxUseSend');
    await e.wait('[data-use-state="who"]');
    await e.own('set', { until: UNTIL, whoAt: e.cellNow().who.at });
    await e.run(61000, 5000);
    ok(await e.wait('[data-use-term]') && e.cellNow().who.st === 'ok', '연락처 폰', await e.q('#cxUseBox'));
    await e.click('[data-use-term]');
    await fillWho(e, 'cxWho', { tm: 'PNCT' }); await e.click('#cxWhoOk'); await e.click('#cxUseSend');
    await e.wait('[data-use-state="who"]');
    ok(e.cellNow().who.st === 'wait' && e.cellNow().who.prev && e.cellNow().who.prev.st !== 'wait' && e.cellNow().who.prev.mode === 'contact', '창구가 앞의 것을 prev 에 둔다', e.cellNow().who && e.cellNow().who.st);
    const r = await e.p.evaluate(async () => JSON.stringify(await window.DbPass.myReq('cone')));
    ok(!r.includes('5551'), '기다리는 동안 내 칸 읽기에 번호가 없다', r);
    await e.own('whono', { whoAt: e.cellNow().who.at });
    await e.run(61000, 5000);
    ok(await e.until(async () => (await e.q('#cxUseBox')).includes(TEXT)), '거부 글', await e.q('#cxUseBox'));
    const c = e.cellNow();
    ok(c.who.st === 'ok' && c.who.mode === 'contact' && c.who.noAt && !c.who.prev && c.exp === UNTIL && c.name === NM, '칸 — 앞 것으로 되돌고 시간 그대로', [c.who.st, c.who.mode, c.exp, c.name]);
    ok(await e.has('[data-use-given]') && await e.has('[data-use-term]') && await e.has('[data-use-ext]') && !(await e.has('[data-use-who]')), '단추는 연락처 폰 그대로', await e.q('#cxUseBox'));
    await e.click('[data-use-ext]');
    await e.fill('#cxExtWhy', '연계 근무'); await e.fill('#cxExtDate', '2027-01-05'); await e.fill('#cxExtTime', '18:00'); await e.click('#cxUseSend');
    ok(await e.wait('[data-use-state="wait"]') && !(await e.q('#cxUseBox')).includes(TEXT), '연장 요청 — 거부 글이 사라진다', await e.q('#cxUseBox'));
    ok(e.cellNow().ext.st === 'wait' && e.cellNow().who.st === 'ok', '연장 요청이 칸에 선다', e.cellNow().ext);
    await e.own('extno', { extAt: e.cellNow().ext.at });
    await e.run(61000, 5000);
    ok(await e.until(async () => (await e.q('#cxUseBox')).includes('이번에는 연장해 드리지 못했습니다')) && !(await e.q('#cxUseBox')).includes(TEXT), '연장도 거부되면 연장 글', await e.q('#cxUseBox'));
  });

  await part('[14] 답을 기다리다 시간이 지나 닫힌 폰 — 열어 주면 저절로 열린다', async (go) => {
    const gone = NOW - 10 * 60e3, extAt = NOW - 30 * 60e3;
    const waits = { ext: { st: 'wait', at: extAt, why: '연계 근무', until: NOW + 5 * H } };
    let e = await go({ tree: closedTree(gone, waits) });
    ok(await e.q('[data-cone-late]') === '연장 요청을 기다리고 있습니다.' && await e.q('#coneReqSend') === '다시 요청하기' && await e.q('[data-cone-title]') === '시간이 지나 닫혔습니다', '닫힌 화면 그대로에 «기다리고 있습니다» 한 줄', await e.q('#coneReq'));
    await e.good('#coneGate', '기다리다 닫힌 폰');
    await e.own('set', { until: NOW + 5 * H, extAt });
    await e.run(16000, 2000);
    ok(await e.until(async () => (await e.gate()) === ''), '뒤늦게 열어 주면 저절로 열린다', await e.gate());

    e = await go({ tree: closedTree(gone, waits) });
    await e.run(80 * 60e3, 60000);
    const a0 = e.admits();
    await e.run(11 * 60e3, 30000);
    ok(e.admits() - a0 >= 2 && e.admits() - a0 <= 4, '70번 뒤에도 멈추지 않고 5분마다', e.admits() - a0);
    await e.own('extno', { extAt });
    await e.run(6 * 60e3, 30000);
    ok(await e.until(async () => (await e.q('[data-cone-late]')) === '이번에는 연장해 드리지 못했습니다.') && await e.has('#coneReqSend'), '거부도 알린다', await e.q('#coneReq'));

    //  열린 폰에서 보내고 기다리다 닫히는 흐름 그대로
    e = await go({ tree: opened(NOW + 20 * 60e3) });
    await e.wait('[data-cone-soon]'); await e.click('[data-soon-ext]');
    await e.fill('#cxExtWhy', '연계 근무'); await e.fill('#cxExtDate', '2026-12-29'); await e.fill('#cxExtTime', '23:00'); await e.click('#cxUseSend');
    await e.wait('[data-use-state="wait"]');
    await e.forward(21 * 60e3); await e.run(3000);
    ok(await e.until(async () => (await e.gate()) === 'blocked') && await e.wait('[data-cone-late]'), '때가 되면 닫히고 기다림이 보인다', [await e.gate(), await e.q('#coneReq')]);
    await e.own('set', { until: Date.UTC(2026, 11, 29, 14, 0), extAt: e.cellNow().ext.at });
    await e.run(16000, 2000);
    ok(await e.until(async () => (await e.gate()) === ''), '열어 주면 저절로', await e.gate());

    e = await go({ tree: closedTree(gone, { who: { ...WHO, st: 'wait', at: extAt }, name: NM }) });
    ok(await e.q('[data-cone-late]') === '이름·연락처 신청을 기다리고 있습니다.', '신청을 기다리는 폰도', await e.q('#coneReq'));
    await e.own('set', { until: NOW + 6 * DAY, whoAt: extAt });
    await e.run(16000, 2000);
    ok(await e.until(async () => (await e.gate()) === ''), '열어 주면 저절로', await e.gate());
  });

  await part('[13] 기간 제한 없는 폰 · 주인 기기', async (go) => {
    const e = await go({ tree: opened(0, { who: { ...WHO, mode: 'term', tm: 'PNCT' } }) });
    await e.more();
    ok((await e.q('#cxUseBox')).replace(/\s+/g, ' ') === '사용 시간 기간 제한 없이 열려 있습니다' && !(await e.has('[data-use-ext]')) && !(await e.has('[data-use-who]')) && !(await e.has('[data-cone-soon]')), '«기간 제한 없이 열려 있습니다» 만', await e.q('#cxUseBox'));
    await e.good('#cxUseBox', '제한 없음');
    await e.shot('ConeResults_life');

    for (const [name, o] of [['주인 기기(tallyAccessSkip)', { ls: { tallyAccessSkip: '1' }, tree: opened(NOW + 30 * 60e3) }], ['소유자 묶음', { tree: { db_allow: { [UID]: { owner: true, at: NOW, apps: { cone: NOW } } } } }]]) {
      const x = await go(o);
      await sleep(1200); await x.p.click('#cxNav button:nth-child(5)'); await sleep(600);
      ok(await x.gate() === '' && !(await x.has('#cxUseBox')) && !(await x.has('[data-cone-soon]')), `${name} — 사용 시간 칸도 한 줄도 없다`, [await x.gate(), await x.q('#cxUseBox')]);
    }
  });

  await browser.close();
  console.log(`\n콘앱 사용 시간 모드 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})();
