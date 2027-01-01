// 콘앱(ConeOne 3.19) 관리자 메시지 표시·[확인]과 알림 허용 안내 연막 — 크로뮴에 실제 cone.html 을 띄우고 진짜 창구 admit.js + 메모리 DB 에 붙여 눌러 본다. 알림 허락·번호·서비스워커는 가짜다.
//   사람 이름·번호·기기 번호·알림 번호는 모두 지어낸 것이다. 바깥으로 나가지 않는다.
//   실행 — NODE_PATH="$PWD/node_modules:$(npm root -g)" TZ=Asia/Seoul node tools/smoke_conemsg_cone.cjs [repoRoot]
//   SHOTS=<폴더> 면 360·390 폭 화면을 찍는다.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(process.argv[2] || process.cwd());
let pw; try { pw = require(path.join(ROOT, 'node_modules/playwright')); } catch (e) { pw = require('playwright'); }
const CHROME = [process.env.CHROME, '/usr/bin/google-chrome', '/opt/pw-browsers/chromium'].find((f) => f && fs.existsSync(f));
const SHOTS = process.env.SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const A = require(path.join(ROOT, 'server/claude-proxy/admit.js'));
const RULES = JSON.parse(fs.readFileSync(path.join(ROOT, 'database.rules.json'), 'utf8')).rules;
console.error = () => {};
let n = 0, bad = 0;
const ok = (c, m, d) => { n++; if (!c) bad++; console.log(`  ${c ? '✔' : '✘'} ${m}${!c && d !== undefined ? ' — ' + String(typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 700) : ''}`); };
const copy = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const gateSrc = rd('tools/smoke_admit_gate.cjs');
const fakeDb = new Function('copy', 'crypto', 'isObj', 'RULES', 'WHO', `${gateSrc.slice(gateSrc.indexOf('function fakeDb('), gateSrc.indexOf('// ── 시험 토큰'))}; return fakeDb;`)(copy, crypto, (v) => v && typeof v === 'object', RULES, { getStore: () => null });

const MIN = 60e3, H = 3600e3, DAY = 24 * H;
const FX = JSON.parse(rd('tools/fixtures/lateship.json')), CF = JSON.parse(rd('tools/fixtures/conehome313.json'));
const NOW = FX.at;   // 2026-12-26 09:51 한국 시각 — 늦는 배 표본의 때
const UID = 'testuid01', DEV = 'eqmc7t2k0001';
const TOK = 'T'.repeat(60), OLDTOK = 'O'.repeat(60);   // 지어낸 알림 번호
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }), PEM = publicKey.export({ type: 'spki', format: 'pem' });
const sign = (t, o) => { const s = Math.floor(t / 1000), x = `${b64({ alg: 'RS256', kid: 'k1' })}.${b64({ iss: 'https://securetoken.google.com/greenmarinetally', aud: 'greenmarinetally', iat: s - 10, exp: s + 3600, ...o })}`; return `${x}.${crypto.sign('RSA-SHA256', Buffer.from(x), privateKey).toString('base64url')}`; };
const ADMIN = 'ownerthisdevice0000000000001';

const pass = (open, exp, o = {}) => ({ at: open, apps: { cone: open }, ...(exp ? { appExp: { cone: exp }, exp } : {}), ...o });
const cell = (o = {}) => ({ app: 'cone', at: NOW - 9 * H, st: 'ok', dev: DEV, ...o });
const EXP = NOW + 8 * H;
const msg = (text, at = NOW - 20 * MIN, o = {}) => ({ msg: { at, text, ...o } });
//  폰의 다섯 모습
const T = {
  open: (x = {}, exp = EXP) => ({ db_allow: { [UID]: pass(NOW - H, exp) }, db_req: { cone: { [UID]: cell({ exp, ...x }) } } }),
  life: (x = {}) => ({ db_allow: { [UID]: pass(NOW - DAY, 0, { life: { cone: NOW - DAY } }) }, db_req: { cone: { [UID]: cell(x) } } }),
  noexp: (x = {}) => ({ db_allow: { [UID]: pass(NOW - DAY, 0) }, db_req: { cone: { [UID]: cell(x) } } }),
  blocked: (x = {}) => ({ db_req: { cone: { [UID]: cell({ st: 'revoked', ...x }) } } }),
  waiting: (x = {}) => ({ db_req: { cone: { [UID]: cell({ st: 'wait', at: NOW - 5 * MIN, memo: '', ...x }) } } }),
  closed: (x = {}) => ({ db_allow: { [UID]: pass(NOW - DAY, NOW - H) }, db_req: { cone: { [UID]: cell({ exp: NOW - H, ...x }) } } }),
};
const ships = () => {
  const mk = (info) => { const v = copy(CF.voyage); for (const m of ['discharge', 'loading']) { delete v[m].completed; delete v[m].termWork; delete v[m].bayWork; } delete v.qc; v.info = copy(info); return v; };
  const i = (k) => FX.voyages[k].info;
  return { voyages: { NSDC_2612N: mk(i('NSDC_2612N')), DJCT_0231E: mk(i('DJCT_0231E')), PCSZ_2639E: mk(i('PCSZ_2639E')) }, ship_bay_dict_v3: CF.ship_bay_dict_v3 };
};

//  작업 중인 배(호기 카드가 뜬다) — 실적의 가운데 시각까지만 남긴 사본. 폰의 시계도 그 시각으로 돌린다
const WORKAT = (() => { const ts = []; for (const m of ['discharge', 'loading']) for (const x of Object.values(CF.voyage[m].completed)) if (x.at) ts.push(Number(x.at)); ts.sort((a, b) => a - b); return ts[Math.floor(ts.length / 2)]; })();
const working = () => { const v = copy(CF.voyage); for (const m of ['discharge', 'loading']) for (const [k, x] of Object.entries(v[m].completed)) if (x.at > WORKAT) delete v[m].completed[k]; return { voyages: { [CF.key]: v }, ship_bay_dict_v3: CF.ship_bay_dict_v3 }; };

const ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-S911N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

let browser = null, cur = null;
const opened = [];
/** 콘앱 한 벌. perm: 'default'|'granted'|'denied'|'none'(Notification 없음) · answer: 물었을 때의 답 · sub: 구독이 있는가 · tok: 가짜 번호('' 이면 실패) */
async function world(o = {}) {
  const S = Object.assign({ w: 390, h: 844, ls: {}, tree: T.open(), perm: 'granted', answer: 'granted', sub: true, tok: TOK, hook: null, ua: ANDROID, standalone: false, voyages: false, how: '', ready: true, now: NOW, statics: null }, o);
  let adv = 0; const real0 = Date.now(), clk = () => S.now + adv + (Date.now() - real0);
  const db = fakeDb(copy(S.tree)), api = A.makeAdmit({ access: async () => 'SA', fetch: db, getCerts: async () => ({ k1: PEM }), now: clk });
  const statics = S.statics || (S.voyages ? ships() : {});
  const calls = [], outs = [], logs = [], errs = [];
  const run = async (body) => { const r = { code: 200 }; await api.handle({ body }, { status(c) { r.code = c; return this; }, json(b) { r.b = b; } }); return r; };
  const ctx = await browser.newContext({ viewport: { width: S.w, height: S.h }, hasTouch: true, isMobile: true, userAgent: S.ua, timezoneId: 'Asia/Seoul', locale: 'ko-KR', serviceWorkers: 'block' });
  const json = (route, b, status = 200) => route.fulfill({ status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Expose-Headers': 'ETag', ETag: 'e' + Math.random() }, body: JSON.stringify(b === undefined ? null : b) });
  await ctx.route(/^https?:/, async (route) => {
    try {
      const req = route.request(), u = new URL(req.url()), m = req.method();
      outs.push(req.url());
      if (m === 'OPTIONS') return await json(route, {});
      if (u.hostname === 'greenmarine26.github.io') {
        const name = decodeURIComponent(u.pathname.replace('/greenmarinetally/', '')) || 'cone.html';
        if (name === 'cone-card.js' || name === 'cone-sw.js') return await route.fulfill({ status: 200, contentType: 'application/javascript', body: '' });
        const f = path.join(ROOT, 'public', name);
        if (!fs.existsSync(f)) return await route.fulfill({ status: 404, body: '' });
        const ct = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json' }[path.extname(f)] || 'application/octet-stream';
        return await route.fulfill({ status: 200, contentType: ct, body: fs.readFileSync(f) });
      }
      if (u.hostname === 'identitytoolkit.googleapis.com' || u.hostname === 'securetoken.googleapis.com') {
        const t = sign(clk(), { sub: UID, user_id: UID });
        return await json(route, { idToken: t, id_token: t, refreshToken: 'r', refresh_token: 'r', localId: UID, user_id: UID });
      }
      if (u.pathname.endsWith('/admit')) {
        const body = JSON.parse(req.postData() || '{}');
        calls.push({ admit: body.op, kind: body.kind, body: { ...body, idToken: undefined }, at: clk() });
        const how = S.hook ? S.hook(body) : '';
        if (how === 'abort') return await route.abort();
        if (how && how.json) return await json(route, how.json, how.status);
        const r = await run(body);
        return await json(route, r.b, r.code);
      }
      if (u.hostname.endsWith('firebasedatabase.app')) {
        const p = decodeURIComponent(u.pathname).replace(/^\/|\.json$/g, ''), seg = p.split('/');
        if (seg[0] === 'voyages' || seg[0] === 'ship_bay_dict_v3') {
          if (m !== 'GET') return await json(route, { name: 'x' });
          let v = statics; for (const s of seg) v = v && typeof v === 'object' ? v[s] : null;
          if (u.searchParams.get('shallow') === 'true' && v && typeof v === 'object') v = Object.fromEntries(Object.keys(v).map((k) => [k, true]));
          return await json(route, v === undefined ? null : v);
        }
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
  page.on('dialog', (d) => d.accept().catch(() => {}));
  await page.addInitScript(({ ls, perm, answer, sub, tok, standalone }) => {
    try {
      if (!sessionStorage.getItem('__seed')) {
        localStorage.clear(); for (const [k, v] of Object.entries(ls)) localStorage.setItem(k, v);
        localStorage.setItem('gmCardSeen', JSON.stringify({ bye2026: { cone: 1 }, new2027: { cone: 1 } }));
        sessionStorage.setItem('__seed', '1');
      }
    } catch (e) { /* 막힌 저장 */ }
    window.__asks = 0; window.__toks = 0;
    if (perm === 'none') delete window.Notification;
    else {
      window.Notification = { permission: sessionStorage.getItem('__perm') || perm, requestPermission: () => { window.__asks += 1; window.Notification.permission = answer === 'dismiss' ? 'default' : answer; sessionStorage.setItem('__perm', window.Notification.permission); return Promise.resolve(window.Notification.permission); } };
    }
    window.ConePush = { token: () => { window.__toks += 1; return tok ? Promise.resolve(tok) : Promise.reject(new Error('가짜 번호 실패')); } };
    if (navigator.serviceWorker) Object.defineProperty(navigator.serviceWorker, 'getRegistration', { configurable: true, value: () => Promise.resolve(sub ? { pushManager: { getSubscription: () => Promise.resolve({ endpoint: 'x' }) } } : undefined) });
    if (standalone) Object.defineProperty(window.navigator, 'standalone', { configurable: true, get: () => true });
  }, { ls: Object.assign({ tallyAccessDev: DEV, master_skin_v1: '2', coneAllowOk: '1', cone_seen_intro: '1' }, S.ls), perm: S.perm, answer: S.answer, sub: S.sub, tok: S.tok, standalone: S.standalone });
  await page.clock.install({ time: S.now });
  const env = { S, ctx, p: page, db, calls, outs, logs, errs, clk };
  env.ready = async () => { await page.waitForFunction(() => { const b = document.getElementById('coneGate'); if (b) return b.hasAttribute('data-req-view'); return !!window.__coneGate && window.__coneGate.state === 'ok'; }, null, { timeout: 15000 }).catch(() => {}); await sleep(600); };
  env.load = async () => { await page.goto('https://greenmarine26.github.io/greenmarinetally/cone.html', { waitUntil: 'load' }); if (S.ready) await env.ready(); };
  env.reload = async () => { await page.reload({ waitUntil: 'load' }); await env.ready(); };
  env.cell = () => copy(db.at(`db_req/cone/${UID}`));
  env.asks = (kind) => calls.filter((c) => c.admit === 'ask' && (!kind || c.kind === kind));
  env.notes = () => env.asks('note');
  env.writes = () => calls.filter((c) => c.db);
  env.own = async (b) => (await run({ ...b, gid: sign(clk(), { sub: 'GOWN', email: A.OWNER_GOOGLE_EMAIL, email_verified: true, firebase: { identities: { 'google.com': ['1'] } } }) })).b;
  env.seen = (sel) => page.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((x) => x.getClientRects().length); return e ? (e.innerText || e.textContent).trim() : ''; }, sel);
  env.has = (sel) => page.evaluate((s) => [...document.querySelectorAll(s)].some((x) => x.getClientRects().length), sel);
  env.count = (sel) => page.evaluate((s) => [...document.querySelectorAll(s)].filter((x) => x.getClientRects().length).length, sel);
  env.wait = (sel, ms = 6000) => page.waitForSelector(sel, { timeout: ms }).then(() => true, () => false);
  env.gone = (sel, ms = 6000) => page.waitForSelector(sel, { timeout: ms, state: 'detached' }).then(() => true, () => false);
  env.until = async (fn, ms = 6000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await fn()) return true; await sleep(60); } return false; };
  env.click = async (sel) => { await page.click(sel, { timeout: 5000 }); await sleep(250); };
  env.ask = () => page.evaluate(() => window.__asks);
  env.toks = () => page.evaluate(() => window.__toks);
  env.ls = (k) => page.evaluate((x) => localStorage.getItem(x), k);
  env.forward = async (ms) => { adv += ms; await page.clock.fastForward(ms); await sleep(700); };
  env.more = async () => { await page.click('#cxNav button[data-tab="more"], #cxNav [data-cxtab="more"], #cxNav button:nth-child(5)', { timeout: 5000 }); await sleep(500); };
  env.shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${name}_${S.w}.png`) }); };
  //  화면 폭을 넘지 않고, 보이는 단추 높이가 44 이상
  env.good = async (root, name) => {
    const f = await page.evaluate((s) => {
      const el = [...document.querySelectorAll(s)].find((x) => x.getClientRects().length); if (!el) return { miss: s };
      const low = [...el.querySelectorAll('button, textarea')].filter((b) => b.getClientRects().length).map((b) => ({ t: (b.innerText || b.id || '').slice(0, 20), h: Math.round(b.getBoundingClientRect().height * 10) / 10 })).filter((x) => x.h < 43.9);
      const out = [el, ...el.querySelectorAll('*')].filter((b) => b.getClientRects().length && (b.getBoundingClientRect().right > window.innerWidth + 0.6 || b.getBoundingClientRect().left < -0.6)).map((b) => (b.id || b.tagName) + ':' + (b.innerText || '').slice(0, 20));
      return { low, out: out.slice(0, 5), sw: el.scrollWidth <= el.clientWidth + 1 };
    }, root);
    ok(!f.miss && !f.low.length && !f.out.length && f.sw, `${name} — 가로로 안 넘치고 단추 44 이상 (${S.w})`, f);
  };
  if (S.ready !== 'later') await env.load();
  cur = env; opened.push(env);
  return env;
}

const part = async (name, f) => {
  console.log(name);
  const start = opened.length;
  try { await f(); } catch (e) { ok(false, name + ' — 끝까지 돈다', String((e && e.stack) || e).slice(0, 500)); }
  for (const e of opened.slice(start)) { ok(e.errs.length === 0, `${name} — 화면 오류 없음`, e.errs); await e.ctx.close().catch(() => {}); }
};

(async () => {
  console.log('콘앱 메시지·알림 안내 (ConeOne 3.19)');
  browser = await pw.chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), args: ['--no-sandbox'] });

  //  배를 처음 고르면 덱플랜이 전체 화면으로 열린다(앱 본래 동작) — 닫고 작업 화면을 본다
  const closePlan = async (e) => { await e.p.waitForFunction(() => document.body.classList.contains('bv-fs-on'), null, { timeout: 8000 }).catch(() => {}); await e.p.evaluate(() => { if (window.ConeCargoPlan && window.ConeCargoPlan.close) window.ConeCargoPlan.close(); }); await sleep(900); };

  await part('[12] 열린 · 제한 없는 · 때 모르는 · 막힌 · 기다리는 폰 — 글이 맨 위에 뜬다', async () => {
    for (const [name, mk, where] of [['열린', T.open, '#cxLate'], ['제한 없는', T.life, '#cxLate'], ['때 모르는', T.noexp, '#cxLate'], ['막힌', T.blocked, '#coneMsg'], ['기다리는', T.waiting, '#coneMsg']]) {
      const e = await world({ tree: mk(msg('내일은 06시에 오십시오.')) });
      ok(await e.wait(`${where} [data-cone-msg]`), `${name} 폰 — 글이 뜬다`);
      const t = await e.seen('[data-cone-msg]');
      ok(/^관리자 메시지 · 09:31/.test(t) && t.includes('내일은 06시에 오십시오.') && await e.count('[data-cone-msg]') === 1 && await e.count('[data-msg-ok]') === 1, `${name} 폰 — 때·글·[확인]`, t);
      const top = await e.p.evaluate((w) => { const m = document.querySelector(w + ' [data-cone-msg]'); const first = m.parentElement.querySelector('.cx-soon') || m; return { first: first === m, y: Math.round(m.getBoundingClientRect().top), h: window.innerHeight }; }, where);
      ok(top.first && top.y >= 0 && top.y < top.h / 2, `${name} 폰 — 맨 위`, top);
      ok(!e.cell().msg.readAt && e.notes().filter((c) => c.body.read).length === 0, `${name} 폰 — 누르기 전에는 읽음을 남기지 않는다`, e.notes());
    }
    const d = await world({ tree: T.open(msg('지난 글', NOW - 2 * DAY)) });
    ok(/관리자 메시지 · 12월 24일 09:51/.test(await d.seen('[data-cone-msg]')), '지난 날 글은 날짜와 함께', await d.seen('[data-cone-msg]'));
    const r = await world({ tree: T.open(msg('읽은 글', NOW - H, { readAt: NOW - MIN })) });
    ok(!await r.has('[data-cone-msg]'), '이미 읽은 글은 안 뜬다');
    //  켜 둔 화면 — 나중에 온 글은 30분 넘기 전에 닫힌 폰의 새로 읽기로 보인다
    const l = await world({ tree: T.blocked() });
    ok(!await l.has('[data-cone-msg]'), '글이 없으면 아무것도 없다');
  });

  await part('[13] [확인] — 사라지고 읽은 때가 남는다 · 신호 없이 누른 것은 다음에 남는다', async () => {
    for (const [name, mk] of [['열린', T.open], ['막힌', T.blocked]]) {
      const e = await world({ tree: mk(msg('확인해 주십시오')) });
      await e.click('[data-msg-ok]');
      ok(!await e.has('[data-cone-msg]') && await e.until(() => !!e.cell().msg.readAt), `${name} 폰 — 사라지고 readAt`, e.cell());
      ok(await e.ls('coneMsgRead') === `${UID}|${NOW - 20 * MIN}` && e.notes().filter((c) => c.body.read).length === 1 && e.notes().filter((c) => c.body.read)[0].body.tok === undefined, `${name} 폰 — 읽음만 한 번 보낸다`, e.notes());
      await e.reload(); ok(!await e.has('[data-cone-msg]'), `${name} 폰 — 다시 열어도 안 뜬다`);
    }
    let off = true;
    const e = await world({ tree: T.open(msg('신호 없이')), hook: (b) => (off && b.kind === 'note' && b.read ? 'abort' : '') });
    await e.click('[data-msg-ok]');
    ok(!await e.has('[data-cone-msg]') && !e.cell().msg.readAt, '신호 없이 [확인] — 바로 사라짐 · 아직 안 적힘', e.cell());
    off = false; await e.reload();
    ok(!await e.has('[data-cone-msg]') && await e.until(() => !!e.cell().msg.readAt), '다시 열면 안 뜨고 읽음이 나중에 적힘', [e.cell(), e.notes().length]);
    //  그새 새 글
    const f = await world({ tree: T.open(msg('앞 글')) });
    f.db.set(`db_req/cone/${UID}`, { ...f.cell(), ...msg('새 글', NOW - MIN) });
    await f.click('[data-msg-ok]');
    ok(await f.until(async () => (await f.seen('[data-cone-msg]')).includes('새 글')) && !f.cell().msg.readAt, '그새 새 글이 왔으면 새 글이 뜨고 읽음으로 적지 않는다', [await f.seen('[data-cone-msg]'), f.cell()]);
  });

  const HOSTILE = '<img src=x onerror="window.__x=1"> "따옴표" & <b>굵게</b> 👨\u200d👩\u200d👧';
  await part('[14] 이상한 글 — 글자로만 · 넘침 없음', async () => {
    for (const [name, text] of [['태그·따옴표·이모지', HOSTILE], ['붙은 100자', '가'.repeat(100)], ['붙은 영문 100자', 'A'.repeat(100)]]) {
      for (const mk of [T.open, T.blocked]) {
        const e = await world({ w: 360, h: 780, tree: mk(msg(text)) });
        await e.wait('[data-cone-msg]');
        const x = await e.p.evaluate(() => { const m = [...document.querySelectorAll('[data-cone-msg]')].find((v) => v.getClientRects().length), t = m.querySelector('.mt'); return { text: t.textContent, kids: t.children.length, imgs: m.querySelectorAll('img, b').length, x: !!window.__x }; });
        ok(x.text === text && x.kids === 0 && x.imgs === 0 && !x.x, `${name} — 글자 그대로, 새 요소 0`, x);
        await e.good('[data-cone-msg]', name);
      }
    }
  });

  await part('[15] 닫힌 폰의 새 요청 — 글이 있으면 창구 길, 없으면 앞 판과 같은 PUT', async () => {
    const a = await world({ tree: T.closed(msg('남아야 하는 글')) });
    await a.click('#coneReqSend');
    ok(await a.wait('[data-usereq-sent]') && a.asks('req').length === 1 && a.writes().filter((c) => c.db === 'PUT' && c.p === `db_req/cone/${UID}`).length === 0, '글 있는 폰 — 창구 길', [a.asks(), a.writes()]);
    ok(a.cell().st === 'wait' && a.cell().msg && a.cell().msg.text === '남아야 하는 글', '글이 남는다', a.cell());
    ok(await a.has('#coneMsg [data-cone-msg]'), '보낸 뒤에도 글은 맨 위에 남는다');
    const b = await world({ tree: T.closed() });
    await b.click('#coneReqSend');
    ok(await b.wait('[data-usereq-sent]') && b.asks('req').length === 0 && b.writes().filter((c) => c.db === 'PUT' && c.p === `db_req/cone/${UID}`).length === 1, '글 없는 폰 — 폰이 칸에 바로 PUT', [b.asks(), b.writes()]);
  });

  await part('[16] 알림 안내의 되풀이 — 뜸 · 나중에 · 7일 뒤 한 번 · 그 뒤 안 뜸', async () => {
    const e = await world({ perm: 'default', answer: 'granted' });
    ok(await e.wait('#cxLate [data-cone-noti="ask"]') && await e.ask() === 0, '처음 — 안내가 뜨고 허락 창은 안 부른다', await e.ask());
    const t = await e.seen('[data-cone-noti]');
    ok(/알림을 허용해 주세요/.test(t) && /관리자 메시지를 폰 알림으로 받으려면 허용이 필요합니다\./.test(t) && /알림 허용/.test(t) && /나중에/.test(t) && !/아이폰/.test(t), '안내 글', t);
    await e.click('[data-noti-later]');
    ok(!await e.has('[data-cone-noti]') && JSON.parse(await e.ls('coneNotiLater')).n === 1, '[나중에] — 걷힘');
    await e.reload(); ok(!await e.has('[data-cone-noti]'), '다시 열어도 안 뜬다(7일 안)');
    await e.p.evaluate((at) => localStorage.setItem('coneNotiLater', JSON.stringify({ n: 1, at })), NOW - 7 * DAY - MIN);
    await e.reload(); ok(await e.wait('[data-cone-noti="ask"]'), '7일 뒤 한 번 더');
    await e.click('[data-noti-later]');
    ok(JSON.parse(await e.ls('coneNotiLater')).n === 2, '두 번째 [나중에]');
    await e.p.evaluate((at) => localStorage.setItem('coneNotiLater', JSON.stringify({ n: 2, at })), NOW - 30 * DAY);
    await e.reload(); ok(!await e.has('[data-cone-noti]') && await e.ask() === 0 && await e.toks() === 0, '그 뒤에는 안 뜬다 · 허락 창 0번');
    await e.more();
    ok(await e.wait('#cxNotiBox [data-noti-state="ask"]') && /알림 켜기/.test(await e.seen('#cxNotiBox')), '더보기의 알림 칸에서는 켤 수 있다', await e.seen('#cxNotiBox'));
    await e.click('#cxNotiBox [data-noti-on]');
    ok(await e.until(() => !!e.cell().push) && await e.ask() === 1 && await e.wait('[data-noti-state="on"]'), '[알림 켜기] — 누른 때에만 한 번 묻고 번호를 남긴다', [e.cell(), await e.ask()]);

    const f = await world({ perm: 'default', answer: 'granted' });
    await f.click('#cxLate [data-noti-on]');
    ok(await f.until(() => !!f.cell().push) && f.cell().push.tok === TOK && await f.ask() === 1 && await f.toks() === 1, '[알림 허용] — 허락 창 한 번 · 번호 남김', [f.cell(), await f.ask(), await f.toks()]);
    ok(await f.until(async () => /알림을 켰습니다\./.test(await f.seen('[data-cone-notisaid]'))), '«알림을 켰습니다.»', await f.seen('#cxLate'));
    ok(JSON.parse(await f.ls('conePush')).tok === TOK, '이 폰이 남긴 번호를 기억한다');
    await f.click('[data-noti-close]'); ok(!await f.has('[data-cone-notisaid]') && !await f.has('[data-cone-noti]'), '닫으면 걷힌다');
    const k = await world({ perm: 'default', answer: 'granted' });
    await k.click('#cxLate [data-noti-on]');
    ok(await k.wait('[data-cone-notisaid]'), '결과 한 줄이 뜬다');
    await k.forward(5000); ok(await k.has('[data-cone-notisaid]'), '5초 뒤에는 남아 있다');
    await k.forward(6000); ok(!await k.has('[data-cone-notisaid]') && !await k.has('[data-cone-noti]'), '10초 뒤 저절로 걷힌다', await k.seen('#cxLate'));
    const g = await world({ perm: 'default', answer: 'denied' });
    await g.click('#cxLate [data-noti-on]');
    ok(await g.until(async () => /알림이 막혀 있습니다\. 켜는 길은 \[더보기\]에 있습니다\./.test(await g.seen('[data-cone-notisaid]'))) && !g.cell().push, '거절 — 막혀 있다고 알림', await g.seen('#cxLate'));
    const h = await world({ perm: 'default', answer: 'dismiss' });
    await h.click('#cxLate [data-noti-on]');
    ok(await h.until(async () => !await h.has('[data-cone-noti]') && !!await h.ls('coneNotiLater')) && JSON.parse(await h.ls('coneNotiLater')).n === 1 && !h.cell().push, '답 없이 닫음 — [나중에]와 같게');
    //  글이 있으면 안내는 글을 확인한 뒤에
    const i = await world({ perm: 'default', tree: T.open(msg('글 먼저')) });
    ok(await i.has('[data-cone-msg]') && !await i.has('[data-cone-noti]'), '관리자 글이 있으면 안내는 뒤로');
    await i.click('[data-msg-ok]'); ok(await i.wait('[data-cone-noti="ask"]'), '[확인]한 뒤 안내');
  });

  await part('[17] 안내가 안 뜨는 폰 — 이미 허용 · 거부 · 검수앱 알림 · 소유자 · Notification 없음', async () => {
    const owner = () => ({ db_allow: { [UID]: { owner: true, n: '김성일', at: NOW - DAY, apps: { cone: NOW, tally: NOW } } } });
    for (const [name, o, state] of [['이미 허용', { perm: 'granted' }, 'on'], ['거부', { perm: 'denied' }, 'deny'], ['검수앱 알림', { perm: 'default', ls: { gm_push_token_v1: 'G'.repeat(60) } }, 'tally'], ['Notification 없음', { perm: 'none' }, 'none'], ['소유자', { perm: 'default', tree: owner() }, '']]) {
      const e = await world(o);
      ok(!await e.has('[data-cone-noti]') && await e.ask() === 0, `${name} — 맨 위 안내 없음 · 허락 창 0`, await e.seen('#cxLate'));
      await e.more();
      if (state) ok(await e.wait(`#cxNotiBox [data-noti-state="${state}"]`), `${name} — 더보기 알림 칸`, await e.seen('#cxNotiBox'));
      else ok(!await e.has('#cxNotiBox'), `${name} — 더보기 알림 칸 없음`, await e.seen('#cxNotiBox'));
      if (state === 'on') ok(await e.until(async () => /알림이 켜져 있습니다/.test(await e.seen('#cxNotiBox'))) && e.cell().push.tok === TOK, `${name} — 번호를 남긴 뒤에는 «켜져 있습니다»`, await e.seen('#cxNotiBox'));
      if (name === '검수앱 알림') ok(await e.toks() === 0 && e.notes().length === 0 && /검수앱 알림을 쓰고 있어 콘앱 알림은 켜지 않습니다\./.test(await e.seen('#cxNotiBox')) && !await e.has('#cxNotiBox button'), '검수앱 알림 폰 — ConePush.token 0 · 남기는 것 0', [await e.toks(), e.notes()]);
      if (name === '거부') ok(/폰 설정의 앱 › 콘앱\(없으면 크롬\) › 알림/.test(await e.seen('#cxNotiBox')), '거부 — 켜는 길', await e.seen('#cxNotiBox'));
    }
    //  예전에 남긴 번호가 있는데 검수앱 알림을 쓰게 됐거나 허락을 거둔 폰 — 칸의 번호를 지운다
    for (const [name, o] of [['검수앱 알림 폰', { perm: 'granted', ls: { gm_push_token_v1: 'G'.repeat(60) } }], ['허락을 거둔 폰', { perm: 'denied' }]]) {
      const e = await world({ ...o, tree: T.open({ push: { tok: OLDTOK, at: NOW - DAY } }) });
      ok(await e.until(() => !e.cell().push) && await e.toks() === 0 && await e.ask() === 0, `${name} — 남은 번호를 지운다`, e.cell());
    }
  });

  await part('[18] 아이폰 사파리 · 아이폰 홈 화면 앱 · 안드로이드', async () => {
    const a = await world({ ua: IPHONE, perm: 'none' });
    const t = await a.seen('[data-cone-noti="ios"]');
    ok(/아이폰은 홈 화면에 추가한 콘앱에서만 알림을 받습니다\./.test(t) && /사용 요청을 한 번 더 보내야 할 수 있습니다/.test(t) && /추가하는 법/.test(t) && !/알림 허용/.test(t), '아이폰 사파리 — 추가 안내', t);
    await a.good('[data-cone-noti]', '아이폰 안내');
    await a.click('[data-noti-guide]');
    ok(await a.until(() => a.p.evaluate(() => /아이폰은 이렇게 설치합니다/.test(document.body.innerText))), '[추가하는 법] — 설치 안내 창');
    const b = await world({ ua: IPHONE, standalone: true, perm: 'default' });
    const tb = await b.seen('[data-cone-noti="ask"]');
    ok(/알림을 허용해 주세요/.test(tb) && /알림 허용/.test(tb), '아이폰 홈 화면 앱 — 허용 안내', tb);
    const c = await world({ perm: 'default' });
    const tc = await c.seen('[data-cone-noti="ask"]');
    ok(/알림을 허용해 주세요/.test(tc) && !/아이폰/.test(tc), '안드로이드 — 허용 안내(아이폰 말 없음)', tc);
  });

  await part('[19] 허용한 폰의 조용한 맞춤 — 허락 창 0번', async () => {
    const saved = (o = {}) => ({ conePush: JSON.stringify({ uid: UID, tok: TOK, at: NOW - DAY, ...o }) });
    const has = (tok = TOK) => T.open({ push: { tok, at: NOW - DAY } });
    for (const [name, o, send] of [
      ['모두 맞음', { ls: saved(), tree: has() }, false],
      ['구독 없음', { ls: saved(), tree: has(), sub: false }, true],
      ['번호 바뀜', { ls: saved(), tree: has(OLDTOK) }, true],
      ['칸에 번호 없음', { ls: saved(), tree: T.open() }, true],
      ['8일 지남', { ls: saved({ at: NOW - 8 * DAY }), tree: has() }, true],
      ['다른 출입 번호', { ls: saved({ uid: 'otheruid' }), tree: has() }, true],
      ['막힌 폰', { tree: T.blocked() }, true],
    ]) {
      const e = await world({ perm: 'granted', ...o });
      await e.until(() => !send || e.notes().length > 0, 4000); await sleep(400);
      ok(send ? e.notes().length === 1 && e.notes()[0].body.tok === TOK && e.cell().push.tok === TOK : e.notes().length === 0 && await e.toks() === 0, `${name} — ${send ? '번호를 다시 남긴다' : '보내지 않는다'}`, [e.notes().map((c) => c.body), await e.toks()]);
      ok(await e.ask() === 0 && !await e.has('[data-cone-noti], [data-cone-notisaid]'), `${name} — 허락 창 0번 · 화면 글 없음`, await e.ask());
    }
  });

  await part('[20] 허용했는데 창구가 옛 판(2.3)이거나 번호 받기 실패 — «켰습니다»라고 하지 않는다', async () => {
    const oldGate = (b) => (b.kind === 'note' ? { status: 400, json: { ok: false, why: '모르는 요청' } } : '');
    for (const [name, o] of [['옛 창구', { hook: oldGate }], ['번호 실패', { tok: '' }]]) {
      const e = await world({ perm: 'default', answer: 'granted', ...o });
      await e.click('#cxLate [data-noti-on]');
      ok(await e.until(async () => /허용은 되었습니다\. 다음에 콘앱을 열 때 마저 켭니다\./.test(await e.seen('[data-cone-notisaid]'))), `${name} — 마저 켠다는 글`, await e.seen('#cxLate'));
      ok(!/켰습니다/.test(await e.p.evaluate(() => document.body.innerText)) && !await e.ls('conePush') && !e.cell().push, `${name} — «켰습니다» 없음 · 기억하지 않는다`);
      await e.more();
      const card = await e.seen('#cxNotiBox');
      ok(/허용은 되었습니다\. 콘앱을 열 때 마저 켭니다\./.test(card) && !/켜져 있습니다/.test(card), `${name} — 번호가 없으면 더보기도 «켜져 있습니다»라고 하지 않는다`, card);
    }
    const s = await world({ perm: 'granted', hook: oldGate });
    for (let i = 0; i < 6; i++) { await s.p.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); }); await s.forward(31000); }
    ok(s.notes().length >= 1 && s.notes().length <= 3 && !await s.has('[data-cone-notisaid]'), '조용한 맞춤은 화면 한 번에 세 번까지 · 글 없음', s.notes().length);
  });

  await part('[보탬1-2] 검수앱 알림 폰의 [사용 요청하기] — 콘앱 번호를 받지 않고, 알림이 간다고 하지 않는다', async () => {
    const tally = { gm_push_token_v1: 'G'.repeat(60) };
    for (const [name, o, gateway] of [
      ['처음 폰(폰이 바로 쓰는 길)', { tree: {} }, false],
      ['글 있는 닫힌 폰(창구 길)', { tree: T.closed(msg('글')) }, true],
    ]) {
      const e = await world({ perm: 'default', ls: tally, ...o });
      if (await e.has('#coneReqOk')) await e.click('#coneReqOk');
      await e.click('#coneReqSend');
      ok(await e.wait('[data-usereq-sent]'), `${name} — 요청은 간다`, await e.seen('#coneReq'));
      await sleep(900);
      ok(await e.toks() === 0 && await e.ask() === 0, `${name} — ConePush.token 0 · 허락 창 0`, [await e.toks(), await e.ask()]);
      ok(!e.cell().tok && e.asks('req').length === (gateway ? 1 : 0) && !(gateway && e.asks('req')[0].body.tok), `${name} — 요청에 번호 없음`, e.cell());
      const note = await e.seen('[data-usereq-notify]'), all = await e.p.evaluate(() => document.getElementById('coneGate').innerText);
      ok(/검수앱 알림을 쓰고 있어 콘앱 알림은 켜지 않습니다\./.test(note) && !/알려 드립니다/.test(all) && await e.has('[data-usereq-notify="off"]'), `${name} — 알림이 간다고 하지 않는다`, note);
    }
  });

  await part('[21] 360·390 화면 — 글 100자 + 늦는 배 + 1시간 전 줄 · 더보기 알림 칸 · 막힌 화면', async () => {
    const LONG = '오늘 야간 작업은 22시부터 5번 선석 DJCT 입니다. 안전모와 조끼를 꼭 챙기시고 30분 전에 사무실에 들러 무전기를 받아 가십시오. 늦으면 바로 전화 주세요. 감사합니다.'.slice(0, 100);
    for (const [w, h] of [[360, 740], [390, 844]]) {
      const e = await world({ w, h, voyages: true, tree: T.open(msg(LONG), NOW + 40 * MIN) });
      ok(await e.wait('#cx-pick .voy-item[data-vk="DJCT_0231E"]', 12000), `(${w}) 배 목록`);
      ok(await e.has('[data-cone-msg]') && await e.has('[data-cone-soon]'), `(${w}) 배 고르는 화면에 글과 1시간 전 줄`);
      await e.good('#cxLate', `(${w}) 배 고르는 화면의 맨 위`);
      const pick = await e.p.evaluate(() => { const bar = document.getElementById('cxLate').getBoundingClientRect(), first = document.querySelector('#cx-pick .voy-item') && document.querySelector('#cx-pick').firstElementChild.getBoundingClientRect(); return { bar: Math.round(bar.bottom), first: first && Math.round(first.top) }; });
      ok(pick.first >= pick.bar - 1, `(${w}) 배 고르는 목록이 글에 가려지지 않는다`, pick);
      await e.shot('conemsg_pick');
      await e.click('#cx-pick .voy-item[data-vk="DJCT_0231E"]');
      await closePlan(e);
      ok(await e.wait('#cxLate [data-late="1"], #cxLate [data-prevport]', 12000), `(${w}) 늦는 배 상자`, await e.seen('#cxLate'));
      await sleep(900);
      const a = await e.p.evaluate(() => {
        const bar = document.getElementById('cxLate'), br = bar.getBoundingClientRect(), okb = bar.querySelector('[data-msg-ok]').getBoundingClientRect(), late = bar.querySelector('[data-prevport]');
        window.scrollTo(0, 0); const sig = document.getElementById('cx-sig'); if (sig) sig.scrollTop = 0;
        const card = sig && [...sig.children].find((x) => x.getClientRects().length);
        const cr = card && card.getBoundingClientRect();
        return { top: Math.round(br.top), bottom: Math.round(br.bottom), h: window.innerHeight, okBottom: Math.round(okb.bottom), okTop: Math.round(okb.top), cardTop: cr && Math.round(cr.top), cardBottom: cr && Math.round(cr.bottom), first: bar.firstElementChild && bar.firstElementChild.getAttribute('data-cone-msg') !== null, late: !!late };
      });
      ok(a.first && a.late, `(${w}) 차례 — 관리자 글이 맨 위, 늦는 배는 그 아래`, a);
      ok(a.okTop >= a.top && a.okBottom <= a.bottom + 0.5 && a.okBottom <= a.h, `(${w}) [확인]이 굴리지 않고 보인다`, a);
      ok(a.cardTop >= a.bottom - 1 && a.cardTop < a.h - 150, `(${w}) 호기 카드가 가려지지 않는다`, a);
      await e.good('#cxLate', `(${w}) 작업 화면의 맨 위`);
      await e.shot('conemsg_sig_msg_late_soon');
      await e.click('[data-msg-ok]'); await e.shot('conemsg_sig_after_ok');

      const m = await world({ w, h, perm: 'default' });
      await m.shot('conemsg_noti_top');
      await m.good('[data-cone-noti]', `(${w}) 알림 안내`);
      await m.more(); await m.wait('#cxNotiBox [data-noti-state]');
      await m.p.evaluate(() => document.getElementById('cxNotiBox').scrollIntoView({ block: 'center' }));
      await m.good('#cxNotiBox', `(${w}) 더보기의 알림 칸`);
      await m.shot('conemsg_more_noti');
      const d = await world({ w, h, perm: 'denied' });
      await d.more(); await d.wait('#cxNotiBox [data-noti-state]');
      await d.p.evaluate(() => document.getElementById('cxNotiBox').scrollIntoView({ block: 'center' }));
      await d.good('#cxNotiBox', `(${w}) 더보기 — 막아 둔 폰`);
      await d.shot('conemsg_more_deny');
      const b = await world({ w, h, tree: T.blocked(msg(LONG)) });
      await b.good('#coneGate', `(${w}) 막힌 화면`);
      await b.shot('conemsg_blocked');
    }
    //  작업 중인 배 — 호기 카드가 있는 화면
    for (const [w, h] of [[360, 740], [390, 844]]) {
      const exp = WORKAT + 40 * MIN, tree = { db_allow: { [UID]: pass(WORKAT - H, exp) }, db_req: { cone: { [UID]: cell({ at: WORKAT - 9 * H, exp, ...msg(LONG, WORKAT - 20 * MIN) }) } } };
      const e = await world({ w, h, now: WORKAT, statics: working(), tree });
      await e.wait(`#cx-pick .voy-item[data-vk="${CF.key}"]`, 12000); await e.click(`#cx-pick .voy-item[data-vk="${CF.key}"]`); await closePlan(e);
      ok(await e.wait('#cx-cards .cx-card', 12000), `(${w}) 작업 중인 배 — 호기 카드`);
      await sleep(900);
      const a = await e.p.evaluate(() => { const bar = document.getElementById('cxLate').getBoundingClientRect(), sig = document.getElementById('cx-sig'); sig.scrollTop = 0; const c = document.querySelector('#cx-cards .cx-card').getBoundingClientRect(), nav = document.getElementById('cxNav').getBoundingClientRect(); return { bar: Math.round(bar.bottom), top: Math.round(c.top), bottom: Math.round(c.bottom), nav: Math.round(nav.top) }; });
      ok(a.top >= a.bar - 1 && a.top < a.nav - 60, `(${w}) 호기 카드가 글 밑으로 들어가지 않는다`, a);
      await e.shot('conemsg_cards_msg_soon');
      await e.click('[data-msg-ok]'); await sleep(600); await e.shot('conemsg_cards_after_ok');
    }
    //  알림 안내가 떠 있는 첫 화면 — 카드는 안내 아래에서 시작하고(가려지지 않고) 굴려서 끝까지 본다. [나중에]를 누르면 안내가 없던 자리로
    for (const [w, h] of [[360, 740], [390, 844]]) {
      const tree = { db_allow: { [UID]: pass(WORKAT - H, WORKAT + 8 * H) }, db_req: { cone: { [UID]: cell({ at: WORKAT - 9 * H, exp: WORKAT + 8 * H }) } } };
      const e = await world({ w, h, now: WORKAT, statics: working(), tree, perm: 'default' });
      await e.wait(`#cx-pick .voy-item[data-vk="${CF.key}"]`, 12000); await e.click(`#cx-pick .voy-item[data-vk="${CF.key}"]`); await closePlan(e);
      await e.wait('#cx-cards .cx-card', 12000); await sleep(900);
      const look = () => e.p.evaluate(() => { const bar = document.getElementById('cxLate'), sig = document.getElementById('cx-sig'); sig.scrollTop = 0; const cs = [...document.querySelectorAll('#cx-cards .cx-card')], top = cs[0].getBoundingClientRect().top; sig.scrollTop = 99999; const last = cs[cs.length - 1].getBoundingClientRect().bottom, nav = document.getElementById('cxNav').getBoundingClientRect().top; sig.scrollTop = 0; return { bar: bar.hidden ? 0 : Math.round(bar.getBoundingClientRect().bottom), top: Math.round(top), last: Math.round(last), nav: Math.round(nav) }; });
      const a = await look();
      ok(await e.has('[data-cone-noti="ask"]') && a.top >= a.bar - 1 && a.last <= a.nav + 1, `(${w}) 알림 안내가 떠 있어도 호기 카드가 가려지지 않고 끝까지 굴려 본다`, a);
      await e.shot('conemsg_cards_noti');
      await e.click('[data-noti-later]'); await sleep(900);
      const b = await look();
      ok(!await e.has('[data-cone-noti]') && b.bar === 0 && b.top < a.top, `(${w}) [나중에] 뒤에는 카드가 제자리로`, [a, b]);
    }
    //  글씨 큰 밝기(3번)에서도
    const s = await world({ w: 360, h: 740, voyages: true, ls: { master_skin_v1: '3' }, tree: T.open(msg(LONG), NOW + 40 * MIN) });
    await s.wait('#cx-pick .voy-item[data-vk="DJCT_0231E"]', 12000); await s.click('#cx-pick .voy-item[data-vk="DJCT_0231E"]'); await closePlan(s); await sleep(900);
    const z = await s.p.evaluate(() => { const bar = document.getElementById('cxLate'), br = bar.getBoundingClientRect(), okb = bar.querySelector('[data-msg-ok]').getBoundingClientRect(); return { bottom: Math.round(br.bottom), okBottom: Math.round(okb.bottom), h: window.innerHeight }; });
    ok(z.okBottom <= z.bottom + 0.5, '큰 글씨에서도 [확인]이 상자 안에 보인다', z);
    await s.good('#cxLate', '(360 큰 글씨) 맨 위');
    await s.shot('conemsg_sig_skin3');
  });

  //  ── 관리앱 두 화면(크롬 · 실소스 + 지어낸 자료)
  await part('[21-2] 관리앱 두 화면 360·390', async () => {
    const esb = require(path.join(ROOT, 'node_modules/esbuild'));
    const LD = { '.js': 'jsx', '.jsx': 'jsx', '.png': 'dataurl', '.json': 'json', '.css': 'empty', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl' };
    const stub = { name: 'smoke-stubs', setup(b) {
      b.onLoad({ filter: /src[\\/]dbPass\.js$/ }, (a) => ({ loader: 'js', contents: fs.readFileSync(a.path, 'utf8').replace(/export function dbPassUid\(\) \{[^\n]*\}/, "export function dbPassUid() { return window.__SMOKE_UID || ''; }") }));
      b.onLoad({ filter: /src[\\/]googleOwner\.js$/ }, () => ({ loader: 'js', contents: `
        export const googleOwner = { state: () => ({ busy: false, ok: false, email: '', why: '' }), on: () => () => {}, signIn: () => {}, signOut: () => Promise.resolve({ ok: true }), viaChrome: () => {} };
        export async function googleNow() { return { google: true, email: '', owner: true }; }` }));
    } };
    const M = path.join(ROOT, 'tools/smoke_usereq544_memfb.js');
    const res = await esb.build({ entryPoints: [path.join(ROOT, 'tools/smoke_gateboard571_entry.jsx')], bundle: true, platform: 'browser', format: 'iife', write: false, logLevel: 'error', loader: LD, jsx: 'automatic', plugins: [stub],
      define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, external: ['fs', 'path', 'url'],
      alias: { 'pdfjs-dist/build/pdf': path.join(ROOT, 'tools/stub_pdfjs.js'), 'firebase/app': M, 'firebase/database': M, 'firebase/storage': M, 'firebase/messaging': M } });
    const cssDir = path.join(ROOT, 'assets'), css = fs.readdirSync(cssDir).filter((f) => /^index-.*\.css$/.test(f)).map((f) => fs.readFileSync(path.join(cssDir, f), 'utf8')).join('\n');
    for (const [w, h] of [[360, 740], [390, 844]]) for (const on of [true, false]) {
      const name = on ? '새 출입 장' : '지금 화면';
      const tree = { db_req: { cone: { CO1: cell({ st: 'ok', doneAt: NOW - H, exp: EXP, dev: 'b4wn77qx0006', ...msg('오늘 야간 작업은 22시부터입니다. 30분 전에 사무실에 들러 무전기를 받아 가십시오.') }), CG1: cell({ st: 'wait', at: NOW - 22 * MIN, dev: 'k3pd90xa0005' }) } }, db_allow: { [ADMIN]: { owner: true, n: '김성일', at: NOW - DAY, apps: { tally: NOW, cone: NOW } }, CO1: pass(NOW - H, EXP) } };
      const db = fakeDb(tree), api = A.makeAdmit({ access: async () => 'SA', fetch: db, getCerts: async () => ({ k1: PEM }), now: () => NOW });
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, timezoneId: 'Asia/Seoul', locale: 'ko-KR', serviceWorkers: 'block' });
      const errs = [];
      try {
        await ctx.route(/^https?:/, (route) => (new URL(route.request().url()).hostname === 'admin.test' ? route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body></body></html>` }) : route.abort()));
        const page = await ctx.newPage();
        page.on('pageerror', (e) => errs.push(String(e)));
        await page.exposeFunction('__admit', async (body) => { const r = { code: 200 }; await api.handle({ body: { ...body, gid: sign(NOW, { sub: 'GOWN', email: A.OWNER_GOOGLE_EMAIL, email_verified: true, firebase: { identities: { 'google.com': ['1'] } } }) } }, { status(c) { r.code = c; return this; }, json(b) { r.b = b; } }); return r.code === 200 ? r.b : { ok: false, why: r.b.why }; });
        await page.clock.install({ time: NOW });
        await page.goto('https://admin.test/#/owner');
        await page.evaluate((u) => { window.__SMOKE_UID = u; window.__GM_ADMIT_LOCAL__ = (b) => window.__admit(b); window.__GM_GUARD_LOCAL__ = async () => ({ ok: true, guard: null, keys: [] }); }, ADMIN);
        await page.addScriptTag({ content: res.outputFiles[0].text });
        await page.evaluate(({ on }) => {
          const P = window.__G571, S = P.sbx, put = (k, v) => { S.setAt(k, v); S.markLoaded(k); };
          put('use_req', {}); put('staffOff', {}); put('access_log', {}); put('cone_allow', {});
          for (const k of ['use_req_log', 'staffList', 'deletedStaff', 'dev_access', 'matrix_editors', 'exec_view', 'inspectors', 'activity_log', 'mir_config', 'term_snapshot', 'ai_call_log', 'mir_model_log', 'mir_websearch', 'ai_console', 'admin_guard']) S.markLoaded(k);
          localStorage.clear(); if (on) localStorage.setItem(P.GATE_NEW_KEY, '1');
          P.mount({ inspector: '김성일', inspectors: {}, extraStaff: {}, deletedStaff: {} });
        }, { on });
        if (on) { await page.waitForSelector('[data-gb-cone="CO1"]', { timeout: 10000 }); await page.click('[data-gb-cone="CO1"]'); }
        else { await page.waitForSelector('[data-dbreq-toggle]', { timeout: 10000 }); if (!await page.$('[data-dbreq-msg="CO1"]')) await page.click('[data-dbreq-toggle]'); await page.click('[data-dbreq-msg="CO1"]', { timeout: 8000 }); }
        await page.waitForSelector('[data-gm]', { timeout: 8000 });
        await page.fill('[data-gm-text]', '가'.repeat(100));
        await page.evaluate(() => document.querySelector('[data-gm]').scrollIntoView({ block: 'center' }));
        const f = await page.evaluate(() => {
          const el = document.querySelector('[data-gm]');
          const low = [...el.querySelectorAll('button, textarea')].map((b) => Math.round(b.getBoundingClientRect().height)).filter((x) => x < 44);
          const out = [el, ...el.querySelectorAll('*')].filter((b) => b.getClientRects().length && (b.getBoundingClientRect().right > window.innerWidth + 0.6 || b.getBoundingClientRect().left < -0.6)).length;
          const s = el.querySelector('[data-gm-send]').getBoundingClientRect();
          return { low, out, sw: el.scrollWidth <= el.clientWidth + 1, seen: s.top >= 0 && s.bottom <= window.innerHeight };
        });
        ok(!f.low.length && !f.out && f.sw && f.seen, `${name} (${w}) — 가로 넘침 0 · 단추 44 이상 · [보내기] 보임`, f);
        if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `conemsg_admin_${on ? 'board' : 'now'}_${w}.png`) });
        ok(!errs.length, `${name} (${w}) — 화면 오류 없음`, errs);
      } finally { await ctx.close().catch(() => {}); }
    }
  });

  await browser.close();
  console.log(`\n${bad ? '⛔' : '✅'} 콘앱 메시지·알림 안내 연막 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('⛔ 연막검사 실행 실패', e); process.exit(1); });
