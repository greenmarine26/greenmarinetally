// 콘앱 사용 기간(모드 셋) 관리앱 연막 — 새 출입 장과 지금 화면(DbReqPanel)을 실소스(jsdom) + 진짜 창구 admit.js + 메모리 DB 로 눌러 본다. 실패 갈래(옛 창구·답 잃음·두 번 누름·그새 바뀜 409·시간 지남)를 먼저 본다.
//   사람 이름·전화번호·기기인식번호·출입 번호는 모두 지어낸 것이다. 바깥으로 나가지 않는다.
//   실행 — TZ=Asia/Seoul node tools/smoke_conetermgate.cjs <repoRoot>
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const esb = require(path.join(ROOT, 'node_modules/esbuild')), { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
const A = require(path.join(ROOT, 'server/claude-proxy/admit.js'));
const RULES = JSON.parse(fs.readFileSync(path.join(ROOT, 'database.rules.json'), 'utf8')).rules;
const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let n = 0, bad = 0;
const ok = (c, m, d) => { n++; if (!c) bad++; console.log(`  ${c ? '✔' : '✘'} ${m}${!c && d !== undefined ? ' — ' + String(typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 700) : ''}`); };
const copy = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 4000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (fn()) return true; } catch (e) { /* 아직 안 그려짐 */ } await wait(20); } return false; };
const serverLog = [];
console.error = (...a) => serverLog.push(a.map(String).join(' '));   // 창구가 적는 줄 — 전화번호가 섞이지 않았는지 끝에 본다

const gate = rd('tools/smoke_admit_gate.cjs'), from = gate.indexOf('function fakeDb('), to = gate.indexOf('// ── 시험 토큰');
if (from < 0 || to < from) { console.log('  ✘ smoke_admit_gate.cjs 에서 가짜 DB 를 찾지 못함'); process.exit(1); }
const fakeDb = new Function('copy', 'crypto', 'isObj', 'RULES', 'WHO', `${gate.slice(from, to)}; return fakeDb;`)(copy, crypto, (v) => v && typeof v === 'object', RULES, { getStore: () => null });

const MIN = 60e3, H = 3600e3, DAY = 24 * H;
const kst = (y, mo, d, h = 0, m = 0) => Date.UTC(y, mo - 1, d, h - 9, m);
const T0 = kst(2026, 12, 29, 17, 50);   // 그림의 때
const WANT = kst(2026, 12, 30, 6, 30), EXT_CLOSE = kst(2026, 12, 30, 2, 23);
const OWNER = '김성일', MYUID = 'ownerthisdevice0000000000001';
const PH = { term: '01012345678', contact: '01034567890', life: '01023456789', stale: '01045678901', open: '01056789012', who: '01067890123' };
const WHY = '12/29 08시부터 12/30 06:30까지 연계근무라서 연장 신청합니다. 감사합니다!';
const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }), PEM = publicKey.export({ type: 'spki', format: 'pem' }), b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
let clk = T0;
const gid = () => { const s = Math.floor(clk / 1000), x = `${b64({ alg: 'RS256', kid: 'k1' })}.${b64({ iss: 'https://securetoken.google.com/greenmarinetally', aud: 'greenmarinetally', sub: 'GOWN', iat: s - 10, exp: s + 3600, email: A.OWNER_GOOGLE_EMAIL, email_verified: true, firebase: { identities: { 'google.com': ['1'] } } })}`; return `${x}.${crypto.sign('RSA-SHA256', Buffer.from(x), privateKey).toString('base64url')}`; };

const who = (mode, nm, ph, st, at, tm) => ({ mode, nm, ph, ...(tm ? { tm } : {}), at, st });
const reqCell = (dev, at, o = {}) => ({ app: 'cone', at, st: 'wait', memo: '', dev, ...(o.who ? { name: o.who.nm } : {}), ...o });
const openCell = (dev, open, close, o = {}) => reqCell(dev, open - MIN, { st: 'ok', doneAt: open, ...(close ? { exp: close } : {}), ...o });
const pass = (dev, open, close, o = {}) => ({ at: open, d: dev, apps: { cone: open }, ...(close ? { appExp: { cone: close }, exp: close } : {}), ...o });

function fixture() {
  const t = { db_req: { cone: {}, tally: {} }, db_allow: { [MYUID]: { owner: true, n: OWNER, at: T0 - 2 * DAY, apps: { tally: T0, cone: T0, somi: T0 } } }, access_log: {}, db_req_log: {} };
  const req = (uid, cell, rec) => { t.db_req.cone[uid] = cell; if (rec) t.db_allow[uid] = rec; };
  req('CG1', reqCell('k3pd90xa0005', T0 - 22 * MIN));
  req('CT1', reqCell('hn52w8rc0004', T0 - 5 * MIN, { who: who('term', '홍길동', PH.term, 'wait', T0 - 5 * MIN, 'PNCT') }));
  req('CC1', reqCell('b4wn77qx0007', T0 - 10 * MIN, { who: who('contact', '홍길북', PH.contact, 'wait', T0 - 10 * MIN) }));
  const eo = EXT_CLOSE - 18 * H;
  req('CE1', openCell('eqmc7t2k0001', eo, EXT_CLOSE, { ext: { st: 'wait', at: T0 - 12 * MIN, why: WHY, until: WANT } }), pass('eqmc7t2k0001', eo, EXT_CLOSE, { seen: { cone: T0 - 12 * MIN } }));
  req('CO1', openCell('b4wn77qx0006', T0, T0 + 7 * DAY, { who: who('contact', '홍길남', PH.open, 'ok', T0 - MIN) }), pass('b4wn77qx0006', T0, T0 + 7 * DAY, { seen: { cone: T0 + MIN } }));
  const lo = kst(2026, 12, 20, 9, 10), so = kst(2026, 11, 20, 8, 30);
  req('CL1', openCell('m2qv81rt0009', lo, 0, { who: who('term', '홍길순', PH.life, 'ok', lo - MIN, 'PCTC') }), pass('m2qv81rt0009', lo, 0, { life: { cone: lo }, seen: { cone: T0 - 12 * MIN } }));
  req('CL2', openCell('p9ln22aa0010', so, 0, { who: who('term', '고길자', PH.stale, 'ok', so - MIN, 'PNCT') }), pass('p9ln22aa0010', so, 0, { life: { cone: so }, seen: { cone: kst(2026, 11, 26, 19, 2) } }));
  req('CN1', openCell('zz11noex0011', T0 - 2 * DAY, 0), pass('zz11noex0011', T0 - 2 * DAY, 0));
  const xo = T0 - 18 * H - 30 * MIN;
  req('CX1', openCell('xpr1dead0012', xo, T0 - 30 * MIN, { ext: { st: 'wait', at: T0 - 40 * MIN, why: '늦어집니다', until: T0 + 5 * H } }), pass('xpr1dead0012', xo, T0 - 30 * MIN));
  req('CW1', openCell('whoa1234abcd', T0 - 8 * H, T0 + 10 * H, { who: who('contact', '남궁민', PH.who, 'wait', T0 - 3 * MIN) }), pass('whoa1234abcd', T0 - 8 * H, T0 + 10 * H));
  //  전에 기간 제한 없이 열었던 폰(출입 번호가 바뀜)
  t.db_req.cone.COLD = reqCell('hn52w8rc0004', T0 - 40 * DAY, { st: 'ok', doneAt: T0 - 39 * DAY, exp: T0 - 30 * DAY });
  t.db_req_log.COLD = { [`d${T0 - 39 * DAY}`]: { t: 'done', app: 'cone', act: 'life', at: T0 - 39 * DAY, reqAt: T0 - 40 * DAY, openAt: T0 - 39 * DAY, life: 1 } };
  return t;
}
const ASKS = ['db/cone/CG1', 'db/cone/CT1', 'db/cone/CC1', 'ext/cone/CE1', 'ext/cone/CX1', 'who/cone/CW1'];

(async () => {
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
  const pure = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'conetermgate-')), 'ownerGate.cjs');
  await esb.build({ entryPoints: [path.join(ROOT, 'src/ownerGate.js')], bundle: true, platform: 'node', format: 'cjs', outfile: pure, logLevel: 'error' });
  const G = require(pure);

  const worlds = [];   // 끝에 전화번호가 새지 않았는지 본다
  /** 화면 한 벌 — 새 jsdom · 새 메모리 DB · 새 창구. on=false 면 지금 화면 */
  async function world({ on = true, tree = fixture(), hook = null, hash = '#/owner' } = {}) {
    clk = T0;
    const db = fakeDb(tree), api = A.makeAdmit({ access: async () => 'SA', fetch: db, getCerts: async () => ({ k1: PEM }), now: () => clk });
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' + hash });
    const w = dom.window, doc = w.document, calls = [], errs = [], said = [], urls = [], ivs = new Map(); let ivN = 0;
    w.__off = 0;
    w.eval(`(function(){ var RD = Date, T0 = ${T0}, R0 = RD.now(); function now(){ return T0 + (window.__off || 0) + (RD.now() - R0); } class FD extends RD { constructor(...a){ if (a.length === 0) super(now()); else super(...a); } static now(){ return now(); } } window.Date = FD; })();`);
    const si = w.setInterval.bind(w), ci = w.clearInterval.bind(w);
    w.setInterval = (f, ms, ...a) => { if (ms >= 10000) { const id = 900000 + (++ivN); ivs.set(id, { f, ms }); return id; } return si(f, ms, ...a); };
    w.clearInterval = (id) => { if (!ivs.delete(id)) ci(id); };
    w.fetch = (u) => { urls.push(String(u)); return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(null) }); };
    w.__sbxRawFetch = w.fetch;
    w.addEventListener('error', (e) => errs.push(String(e.message)));
    const keep = (a) => said.push(a.map((x) => { try { return typeof x === 'string' ? x : JSON.stringify(x); } catch (e) { return String(x); } }).join(' '));
    w.console.error = (...a) => { keep(a); errs.push(a.map(String).join(' ').split('\n')[0].slice(0, 200)); };
    w.console.warn = (...a) => keep(a); w.console.log = (...a) => keep(a); w.console.info = (...a) => keep(a);
    w.confirm = () => true; w.alert = (m) => errs.push('alert: ' + m); w.scrollTo = () => {};
    w.__SMOKE_UID = MYUID;
    const raw = async (body) => { const r = { code: 200 }; await api.handle({ body: { ...body, gid: gid() } }, { status(c) { r.code = c; return this; }, json(b) { r.b = b; } }); return r.code === 200 ? r.b : { ok: false, why: r.b.why }; };
    const env = { w, doc, db, api, raw, calls, errs, said, urls, hook };
    w.__GM_ADMIT_LOCAL__ = async (body) => { calls.push({ ...body, gid: undefined }); const h = env.hook && env.hook(body, (b) => raw(b || body)); return copy(h ? await h : await raw(body)); };
    w.eval(res.outputFiles[0].text);
    const P = w.__G571; env.P = P;
    w.__GM_GUARD_LOCAL__ = require(path.join(ROOT, 'tools/guardLocal.cjs'))(() => null, () => {});
    const S = P.sbx, seed = (k, v) => { S.setAt(k, copy(v)); S.markLoaded(k); };
    seed('use_req', {}); seed('staffOff', {}); seed('access_log', {}); seed('cone_allow', {});
    for (const k of ['use_req_log', 'staffList', 'deletedStaff', 'dev_access', 'matrix_editors', 'exec_view', 'inspectors', 'activity_log', 'mir_config', 'term_snapshot', 'ai_call_log', 'mir_model_log', 'mir_websearch', 'ai_console', 'admin_guard']) S.markLoaded(k);
    w.localStorage.clear(); if (on) w.localStorage.setItem(P.GATE_NEW_KEY, '1');
    env.$ = (s, el) => (el || doc).querySelector(s);
    env.$$ = (s, el) => [...(el || doc).querySelectorAll(s)];
    env.click = (el) => { if (typeof el === 'string') { const s = el; el = env.$(s); if (!el) throw new Error('누를 것이 없다 ' + s); } el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true })); };
    env.text = (s) => { const e = env.$(s); return e ? e.textContent : ''; };
    env.sheet = () => env.text('[data-owner-sheet]');
    env.approves = () => calls.filter((c) => c.op === 'approve');
    env.last = () => env.approves().slice(-1)[0] || {};
    env.press2 = async (sel) => { env.click(sel); await wait(450); env.click(sel); await wait(150); };
    env.tick = async (ms) => { for (const v of [...ivs.values()]) if (v.ms === ms) v.f(); await wait(120); };
    env.type = async (sel, v) => { const el = env.$(sel); if (!el) throw new Error('칠 곳이 없다 ' + sel); Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new w.Event('input', { bubbles: true })); el.dispatchEvent(new w.Event('change', { bubbles: true })); await wait(60); };
    env.pressed = () => env.$$('[data-gu-pick][aria-pressed="true"]').map((x) => x.getAttribute('data-gu-pick')).join();
    env.go = () => env.text('[data-gu-go]');
    env.more = async () => { const b = env.$('[data-gb-fold="more"][aria-expanded="false"]'); if (b) { env.click(b); await wait(60); } };   // 다섯 줄을 넘는 것까지 편다
    env.ready = async () => { await until(() => env.$('[data-gb]') && !env.$('[data-gb-loading]') && calls.some((c) => c.op === 'past')); await env.more(); };
    env.open = async (key) => { env.click(`[data-gb-waitopen="${key}"]`); await until(() => env.$('[data-owner-sheet]')); };
    env.shut = async () => { env.click('[data-owner-sheet-close]'); await wait(80); };
    env.end = () => { env.storage = JSON.stringify(Object.entries(w.localStorage)); P.unmount(); setTimeout(() => w.close(), 1500); };
    P.mount({ inspector: OWNER, inspectors: {}, extraStaff: {}, deletedStaff: {} }); await wait(60);
    worlds.push(env);
    return env;
  }
  const part = async (name, fn) => { console.log(name); try { await fn(); } catch (e) { ok(false, '이 묶음이 끝까지 돌지 못함', String(e && e.stack).slice(0, 600)); } };
  const near = (a, b) => Math.abs(a - b) < 2 * MIN;
  const rowSel = (key) => `[data-gb-wait="${key}"]`;
  const close = (e, uid) => e.db.at(`db_allow/${uid}/appExp/cone`);

  await part('[1] 판정 — 달 단위 · 때 글 · 고른 것 · 잠금 · 두 번 누르기', async () => {
    ok(G.addMonths(T0, 1) === kst(2027, 1, 29, 17, 50) && G.addMonths(kst(2027, 1, 31, 9, 0), 1) === kst(2027, 2, 28, 9, 0) && G.addMonths(kst(2026, 11, 30, 23, 59), 3) === kst(2027, 2, 28, 23, 59) && G.addMonths(kst(2027, 11, 30, 0, 0), 3) === kst(2028, 2, 29, 0, 0), '달 단위 — 같은 날짜 · 없는 날은 그 달 마지막 날(윤년)');
    ok(G.closeText(kst(2026, 12, 29, 23, 33), T0) === '23:33' && G.closeText(EXT_CLOSE, T0) === '내일 02:23' && G.closeText(kst(2027, 1, 5, 17, 50), T0) === '1월 5일 17:50' && G.closeText(0, T0) === '', '때 글 — 오늘 · 내일 · 모레부터 · 0 은 빈 글');
    ok(G.closeText(kst(2027, 12, 29, 9, 0), T0) === '2027년 12월 29일 09:00', '한 해 가까이 남으면 해까지');
    const row = (o) => ({ app: 'cone', uid: 'A', mode: 'general', passed: true, exp: 0, life: 0, want: 0, ...o });
    const init = (what) => G.untilInit(what, T0);
    ok(init({ kind: 'req', row: row() }).k === 'h18' && init({ kind: 'req', row: row({ mode: 'contact' }) }).k === 'w1' && init({ kind: 'req', row: row({ mode: 'term' }) }).k === 'life', '요청 — 일반 18시간 · 이름·연락처 1주일 · 터미널 제한 없이');
    ok(init({ kind: 'req', row: row({ want: WANT }) }).k === 'want' && init({ kind: 'ext', row: row({ exp: EXT_CLOSE, ext: { until: WANT } }) }).k === 'want', '연장 요청과 «언제까지»를 적은 요청 — 원하는 때');
    const past = init({ kind: 'ext', row: row({ exp: T0 - H, ext: { until: T0 - MIN } }) }), over = init({ kind: 'req', row: row({ want: T0 + 5 * DAY }) });
    ok(past.k === '' && /이미 지난 때/.test(past.why) && over.k === '' && /3일까지/.test(over.why), '원하는 때가 지났거나 한도를 넘으면 고르지 않고 까닭', { past, over });
    ok(init({ kind: 'who', row: row({ mode: 'contact', exp: T0 + H }) }).k === 'w1' && init({ kind: 'who', row: row({ mode: 'term', exp: T0 + H }) }).k === 'life' && init({ kind: 'change', row: row({ exp: T0 + H }) }).k === '' && init({ kind: 'change', row: row({ mode: 'term', life: T0 - H }) }).k === 'h18', '열린 폰 — 신청은 모드대로 · 바꾸기는 고르지 않음 · 제한 없는 폰은 18시간');
    ok(G.lockedWhy('contact', 'general') === '이름·연락처를 안 냈습니다' && G.lockedWhy('term', 'general') === '이름·연락처·터미널을 안 냈습니다' && G.lockedWhy('term', 'contact') === '터미널을 안 냈습니다' && !G.lockedWhy('general', 'term') && !G.lockedWhy('contact', 'contact'), '안 낸 모드는 까닭과 함께 잠금');
    const plan = (what, sel) => G.untilPlan(what, sel, T0);
    ok(plan({ kind: 'req', row: row({ mode: 'term' }) }, { k: 'life' }).twice && !plan({ kind: 'req', row: row() }, { k: 'd3' }).twice, '제한 없이 열기는 두 번 · 그 밖의 열기는 한 번');
    ok(plan({ kind: 'change', row: row({ mode: 'contact', exp: T0 + 7 * DAY }) }, { k: 'h18' }).twice && !plan({ kind: 'change', row: row({ mode: 'contact', exp: T0 + 7 * DAY }) }, { k: 'm1' }).twice && plan({ kind: 'change', row: row({ mode: 'term', life: T0 }) }, { k: 'm3' }).twice && plan({ kind: 'change', row: row() }, { k: 'd3' }).twice, '닫히는 때를 당기면 두 번(제한 없음·모르는 때에서 정하는 것도) · 늘리면 한 번');
    ok(!!plan({ kind: 'req', row: row() }, { k: 'w1' }).why && !!plan({ kind: 'req', row: row() }, { k: 'at', at: T0 - MIN }).why && !!plan({ kind: 'req', row: row({ mode: 'contact' }) }, { k: 'at', at: T0 + 400 * DAY }).why && !!plan({ kind: 'req', row: row({ mode: 'contact' }) }, { k: 'life' }).why, '한도·지난 때·안 낸 모드는 열 수 없다');
    ok(G.telText('01034567890') === '010-3456-7890', '전화번호 글');
  });

  await part('[2] 기다리는 줄 — 창구 waitN 과 같은 수 · 열린 폰의 연장·신청 · 시간이 지나 닫힌 폰', async () => {
    const e = await world(); await e.ready(); await wait(100);
    const all = () => e.$$('[data-gb-wait]').map((x) => x.getAttribute('data-gb-wait'));
    const wn = await e.raw({ op: 'waitN' });
    ok(all().length === ASKS.length && ASKS.every((k) => all().includes(k)) && wn.n === ASKS.length && e.text('[data-gb-waitn]') === `기다리는 요청 ${wn.n}`, '요청 셋 · 연장 둘 · 신청 하나 = waitN', { rows: all(), wn: wn.n, h: e.text('[data-gb-waitn]') });
    ok(/홍길동/.test(e.text(rowSel('db/cone/CT1'))) && /터미널 근무자 · 전에 승인된 폰 · 5분 기다림/.test(e.text(rowSel('db/cone/CT1'))) && /PNCT · 기기인식번호 HN52 W8RC/.test(e.text(rowSel('db/cone/CT1'))) && e.text('[data-gb-view="db/cone/CT1"]') === '보기' && !e.$('[data-gb-ok="db/cone/CT1"]'), '터미널 신청 줄 — [보기]', e.text(rowSel('db/cone/CT1')));
    ok(e.text('[data-gb-view="db/cone/CC1"]') === '보기' && /일반 · 22분 기다림/.test(e.text(rowSel('db/cone/CG1'))) && e.text('[data-gb-ok="db/cone/CG1"]') === '열기', '연락처 줄은 [보기] · 일반 줄은 [열기]', e.text(rowSel('db/cone/CG1')));
    const x = e.text(rowSel('ext/cone/CE1'));
    ok(/EQMC 7T2K/.test(x) && /일반 · 시간 연장 요청 · 12분 기다림/.test(x) && /내일 06:30까지 · 지금은 내일 02:23에 닫힘/.test(x) && /«12\/29 08시부터/.test(x) && e.text('[data-gb-extok="ext/cone/CE1"]') === '그때까지열기', '연장 줄 — 원하는 때 · 지금 닫히는 때 · 사유 · [그때까지 열기]', x);
    ok(/시간이 지나 닫혔습니다/.test(e.text(rowSel('ext/cone/CX1'))), '기다리다 시간이 지나 닫힌 폰도 줄에 남는다', e.text(rowSel('ext/cone/CX1')));
    ok(!/0시|00:00에 닫/.test(e.text('[data-gb]')), '0 을 0시로 그리지 않는다');
    e.end();
  });

  await part('[3] 옛 창구 — 새 칸이 없으면 고르기 상자를 두지 않고, 고른 때가 안 먹으면 그렇게 말한다', async () => {
    const strip = (j) => ({ ...j, rows: (j.rows || []).map(({ mode, life, noExp, want, who: w0, ext, ...r }) => r) });
    const e = await world({ hook: (b, go) => (b.op === 'reqList' ? go().then(strip) : null) }); await e.ready(); await wait(100);
    await e.open('db/cone/CG1');
    ok(!e.$('[data-gu]') && !!e.$('[data-gb-row="기기인식번호"]'), '옛 창구 요청 판 — 앞 모양 그대로', e.sheet()); await e.shut();
    e.click('[data-gb-cone="CO1"]'); await until(() => e.$('[data-owner-sheet]'));
    ok(!e.$('[data-gu]') && !!e.$('[data-gb-renew]'), '옛 창구 열린 폰 — [지금부터 18시간 새로]'); e.end();
    //  목록은 새것인데 처리하는 창구가 until 을 모른다 — 18시간만 열린다
    const f = await world({ hook: (b, go) => (b.op === 'approve' ? go({ ...b, until: undefined }) : null) }); await f.ready(); await wait(100);
    await f.open('db/cone/CC1'); f.click('[data-gu-go]'); await until(() => f.$('[data-gb-said]'));
    ok(near(close(f, 'CC1'), T0 + 18 * H) && f.$('[data-gb-said]').getAttribute('data-gb-said') === 'err' && /고른 때로 바뀌지 않았습니다/.test(f.text('[data-gb-said]')) && /내일 11:50/.test(f.text('[data-gb-said]')), '1주일을 골랐는데 18시간만 열림 — 됐다고 하지 않는다', f.text('[data-gb-said]')); f.end();
  });

  await part('[4] 고르기 상자 — 미리 고른 것 · 잠금 · 단추의 때 · 직접 고치면 표시가 풀린다', async () => {
    const e = await world(); await e.ready(); await wait(100);
    await e.open('db/cone/CG1');
    ok(e.pressed() === 'h18' && e.go() === '내일 11:50까지 열기' && /일반 요청/.test(e.sheet()) && /K3PD 90XA 0005/.test(e.sheet()), '일반 — 18시간 · «내일 11:50까지 열기»', e.sheet());
    ok(!e.$('[data-gu-pick="w1"]') && !e.$('[data-gu-pick="life"]') && /이름·연락처를 안 냈습니다/.test(e.sheet()) && /이름·연락처·터미널을 안 냈습니다/.test(e.sheet()) && /연락처가 없는 폰은 3일까지입니다\./.test(e.sheet()) && !e.$('[data-gu-pick="want"]'), '일반 — 안 낸 모드는 단추 없이 까닭');
    ok(e.text('[data-gu-pick="h18"]') === '18시간 (기본)' && e.$('[data-gu-date]').value === '2026-12-30' && e.$('[data-gu-time]').value === '11:50' && /12월 30일 \(수\)/.test(e.sheet()), '날짜·시각 칸', e.$('[data-gu-date]') && e.$('[data-gu-date]').value);
    await e.type('[data-gu-time]', '13:05');
    ok(e.pressed() === '' && e.go() === '내일 13:05까지 열기', '시각을 고치면 고른 기간 표시가 풀리고 단추의 때가 바뀐다', e.go());
    await e.type('[data-gu-date]', '2027-01-09');
    ok(e.$('[data-gu-go]').disabled && /3일까지/.test(e.text('[data-gu-why]')), '한도를 넘긴 날짜 — 단추 잠금 · 까닭', e.sheet()); await e.shut();
    await e.open('db/cone/CC1');
    ok(e.pressed() === 'w1' && e.go() === '1월 5일 17:50까지 열기' && /이름·연락처 있는 요청/.test(e.sheet()) && /터미널을 안 냈습니다/.test(e.sheet()) && /번호가 본인 것인지 앱은 확인하지 못합니다\. 한 번 전화해 보고 여십시오\./.test(e.sheet()), '이름·연락처 — 1주일 · 전화 확인 글', e.sheet());
    ok(e.$('[data-gu-tel]').getAttribute('href') === `tel:${PH.contact}` && /010-3456-7890/.test(e.text('[data-gu-tel]')), '번호를 누르면 전화');
    e.click('[data-gu-pick="m1"]'); await wait(60); ok(e.go() === '1월 29일 17:50까지 열기', '한 달은 달력의 한 달', e.go());
    e.click('[data-gu-pick="m3"]'); await wait(60); ok(e.go() === '3월 29일 17:50까지 열기', '석 달', e.go()); await e.shut();
    await e.open('db/cone/CT1');
    ok(e.pressed() === 'life' && e.go() === '제한 없이 열기 (두 번 누르기)' && /터미널 근무자 신청/.test(e.sheet()) && /PNCT/.test(e.sheet()) && /닫히는 때 없음/.test(e.sheet()) && /전에 기간 제한 없이 연 폰입니다/.test(e.sheet()) && !e.db.at('db_allow/CT1'), '터미널 — 제한 없이 · 전에 제한 없이 연 폰 · 저절로 열지 않음', e.sheet()); await e.shut();
    await e.open('ext/cone/CE1');
    ok(e.pressed() === 'want' && /원하는 때 · 내일 06:30/.test(e.sheet()) && e.go() === '내일 06:30까지 열기' && e.sheet().includes(WHY) && /지금 닫히는 때내일 02:23/.test(e.sheet()) && /거부해도 이미 열린 시간은 줄지 않습니다\./.test(e.sheet()), '연장 — 원하는 때 · 사유 · 지금 닫히는 때', e.sheet());
    ok(!e.errs.length, '화면 오류 없음', e.errs); e.end();
  });

  await part('[5] 두 번 누름 — 제한 없이·당기기는 두 번 · 늘리기는 빠른 두 번도 부름 하나', async () => {
    const e = await world(); await e.ready(); await wait(100);
    await e.open('db/cone/CT1'); e.click('[data-gu-go]'); e.click('[data-gu-go]'); await wait(200);
    ok(e.approves().length === 0 && /한 번 더 누르기/.test(e.go()), '제한 없이 — 손가락 두 번은 한 번', e.approves());
    await wait(300); e.click('[data-gu-go]'); await until(() => !e.$(rowSel('db/cone/CT1')));
    ok(e.approves().length === 1 && e.last().act === 'life' && e.last().st === 'wait' && e.last().at === T0 - 5 * MIN && !!e.db.at('db_allow/CT1/life/cone') && !close(e, 'CT1') && !e.$('[data-owner-sheet]') && /기간 제한 없이 열었습니다/.test(e.text('[data-gb-said]')), '두 번 눌러 제한 없이 — act life', e.last());
    ok(!!e.$('[data-gb-life="CT1"]') && /홍길동/.test(e.text('[data-gb-life="CT1"]')), '열린 뒤 «기간 제한 없음» 묶음으로');
    await e.open('db/cone/CC1'); e.click('[data-gu-go]'); e.click('[data-gu-go]'); await until(() => !e.$(rowSel('db/cone/CC1')));
    ok(e.approves().length === 2 && e.last().act === 'ok' && near(e.last().until, T0 + 7 * DAY) && close(e, 'CC1') === e.last().until, '1주일 — 빠르게 두 번 눌러도 부름 하나', e.last());
    e.click('[data-gb-ok="db/cone/CG1"]'); await until(() => !e.$(rowSel('db/cone/CG1')));
    ok(e.last().act === 'ok' && e.last().until === undefined && near(close(e, 'CG1'), T0 + 18 * H), '줄의 [열기]는 지금처럼 18시간(until 안 보냄)', e.last());
    //  당기기
    e.click('[data-gb-cone="CO1"]'); await until(() => e.$('[data-gu]'));
    ok(e.pressed() === '' && e.$('[data-gu-go]').disabled && /닫히는 때 바꾸기/.test(e.sheet()) && /닫히는 때1월 5일 17:50/.test(e.sheet()) && !e.$('[data-gb-renew]'), '열린 폰 — 고르기 전에는 바꾸기 잠금', e.sheet());
    const k = e.approves().length; e.click('[data-gu-pick="h18"]'); await wait(60);
    ok(e.go() === '내일 11:50에 닫히게 바꾸기 (두 번 누르기)', '당기는 단추 글', e.go());
    e.click('[data-gu-go]'); e.click('[data-gu-go]'); await wait(150); ok(e.approves().length === k, '당기기 — 한 번으로는 안 바뀜');
    await wait(350); e.click('[data-gu-go]'); await until(() => e.approves().length > k); await wait(200);
    ok(e.last().act === 'set' && near(close(e, 'CO1'), T0 + 18 * H), '당김 — act set', e.last());
    ok(!!e.$('[data-owner-sheet]') && /닫히는 때내일 11:50/.test(e.sheet()), '판에 새 때', e.sheet());
    e.click('[data-gu-pick="m1"]'); await wait(60); ok(e.go() === '1월 29일 17:50까지로 바꾸기', '늘리는 단추 글', e.go());
    e.click('[data-gu-go]'); await until(() => near(close(e, 'CO1'), kst(2027, 1, 29, 17, 50)));
    ok(near(close(e, 'CO1'), kst(2027, 1, 29, 17, 50)), '늘리기 — 한 번'); await e.shut();
    ok(!e.errs.length, '화면 오류 없음', e.errs); e.end();
  });

  await part('[6] 연장·신청 — 열기·거부 · extAt·whoAt · 시간이 지나 닫힌 폰', async () => {
    const e = await world(); await e.ready(); await wait(100);
    e.click('[data-gb-extok="ext/cone/CE1"]'); await until(() => !e.$(rowSel('ext/cone/CE1')));
    ok(e.last().act === 'set' && e.last().until === WANT && e.last().extAt === T0 - 12 * MIN && close(e, 'CE1') === WANT && e.db.at('db_req/cone/CE1/ext/st') === 'ok', '[그때까지 열기] — set · extAt', e.last());
    e.click('[data-gb-no="who/cone/CW1"]'); await until(() => !e.$(rowSel('who/cone/CW1')));
    ok(e.last().act === 'whono' && e.last().whoAt === T0 - 3 * MIN && !e.db.at('db_req/cone/CW1/who/ph') && e.db.at('db_req/cone/CW1/who/st') === 'no' && near(close(e, 'CW1'), T0 + 10 * H), '신청 거부 — whono · 번호 지움 · 출입증 그대로', e.last());
    e.click('[data-gb-extok="ext/cone/CX1"]'); await until(() => !e.$(rowSel('ext/cone/CX1')));
    ok(e.last().extAt === T0 - 40 * MIN && close(e, 'CX1') === T0 + 5 * H, '시간이 지나 닫힌 폰 — 같은 단추로 다시 연다', { l: e.last(), c: close(e, 'CX1'), s: e.text('[data-gb-said]') });
    ok(!e.errs.length, '화면 오류 없음', e.errs); e.end();
    const f = await world(); await f.ready(); await wait(100);
    f.click('[data-gb-no="ext/cone/CE1"]'); await until(() => !f.$(rowSel('ext/cone/CE1')));
    ok(f.last().act === 'extno' && f.last().extAt === T0 - 12 * MIN && f.db.at('db_req/cone/CE1/ext/st') === 'no' && close(f, 'CE1') === EXT_CLOSE && /열린 시간은 그대로/.test(f.text('[data-gb-said]')), '연장 거부 — extno · 시간 그대로', f.text('[data-gb-said]'));
    await f.open('who/cone/CW1');
    ok(f.pressed() === 'w1' && /남궁민/.test(f.sheet()) && f.$('[data-gu-tel]').getAttribute('href') === `tel:${PH.who}` && /번호가 본인 것인지/.test(f.sheet()) && f.go() === '1월 5일 17:50까지 열기', '신청 판 — 1주일 · 전화', f.sheet());
    f.click('[data-gu-go]'); await until(() => !f.$(rowSel('who/cone/CW1')));
    ok(f.last().act === 'set' && f.last().whoAt === T0 - 3 * MIN && near(close(f, 'CW1'), T0 + 7 * DAY) && f.db.at('db_req/cone/CW1/who/st') === 'ok', '신청 열기 — set · whoAt', f.last()); f.end();
  });

  await part('[7] 409 — 그새 바뀌면 다시 읽고 창구 까닭', async () => {
    const e = await world(); await e.ready(); await wait(100);
    e.db.set('db_req/cone/CE1/ext', { st: 'wait', at: T0 - MIN, why: '다시 보냄', until: WANT + H });
    e.click('[data-gb-extok="ext/cone/CE1"]'); await until(() => e.$('[data-gb-said]')); await e.more();
    ok(/못했습니다/.test(e.text('[data-gb-said]')) && /바뀌었습니다/.test(e.text('[data-gb-said]')) && close(e, 'CE1') === EXT_CLOSE && !!e.$(rowSel('ext/cone/CE1')) && /내일 07:30까지/.test(e.text(rowSel('ext/cone/CE1'))), '연장 요청이 새로 옴 — 안 바뀌고 새 줄', e.text('[data-gb-said]'));
    await e.open('db/cone/CG1'); e.db.set('db_req/cone/CG1/at', T0 - MIN); e.click('[data-gu-go]'); await until(() => e.$('[data-gb-said="err"]')); await wait(150);
    ok(!e.db.at('db_allow/CG1') && /바뀌었습니다/.test(e.doc.body.textContent), '새 요청으로 바뀜 — 열리지 않음'); e.end();
  });

  await part('[8] 답을 잃음·시간 초과 — 다시 읽어 실제대로 말한다', async () => {
    const lost = (b, go) => (b.op === 'approve' ? go().then(() => ({ ok: false, noAnswer: true, why: '창구 응답 없음' })) : null);
    const none = (b) => (b.op === 'approve' ? Promise.resolve({ ok: false, noAnswer: true, why: '창구 응답 없음' }) : null);
    const said = (e) => e.text('[data-gb-said]'), done = /창구 답은 없었지만 다시 읽어 보니 됐습니다\./;
    const cases = [
      ['연장', 'ext/cone/CE1', (e) => e.click('[data-gb-extok="ext/cone/CE1"]')],
      ['연장 거부', 'ext/cone/CE1', (e) => e.click('[data-gb-no="ext/cone/CE1"]')],
      ['신청 거부', 'who/cone/CW1', (e) => e.click('[data-gb-no="who/cone/CW1"]')],
      ['제한 없이', 'db/cone/CT1', async (e) => { await e.open('db/cone/CT1'); await e.press2('[data-gu-go]'); }],
      ['1주일', 'db/cone/CC1', async (e) => { await e.open('db/cone/CC1'); e.click('[data-gu-go]'); }],
    ];
    for (const [name, key, act] of cases) {
      const e = await world({ hook: lost }); await e.ready(); await wait(80);
      await act(e); await until(() => e.$('[data-gb-said]')); await wait(150);
      ok(done.test(said(e)) && !e.$(rowSel(key)), `${name} — 됐는데 답을 잃음`, said(e)); e.end();
      const f = await world({ hook: none }); await f.ready(); await wait(80);
      await act(f); await until(() => f.$('[data-gb-said="err"]') || /못했습니다/.test(f.sheet())); await wait(150);
      const t = said(f) || f.sheet();
      ok(/못했습니다 — 창구 응답 없음/.test(t) && !done.test(t) && !!f.$(rowSel(key)), `${name} — 안 됐고 답 없음`, t); f.end();
    }
    let down = false;
    const g = await world({ hook: (b) => (b.op === 'approve' || (b.op === 'reqList' && down) ? Promise.resolve({ ok: false, noAnswer: true, why: '창구 응답 없음' }) : null) });
    await g.ready(); await wait(80); down = true; g.click('[data-gb-extok="ext/cone/CE1"]'); await until(() => g.$('[data-gb-said]'));
    ok(/확인하지 못했습니다/.test(g.text('[data-gb-said]')), '다시 읽기도 안 되면 «확인하지 못했습니다»', g.text('[data-gb-said]')); g.end();
  });

  await part('[9] 콘앱 칩 · 기간 제한 없음 묶음 · 닫히는 때를 모름 · 막기', async () => {
    const e = await world(); await e.ready(); await wait(100);
    const chips = e.$$('[data-gb-cone]').map((x) => x.getAttribute('data-gb-cone'));
    ok(!chips.includes('CL1') && !chips.includes('CL2') && chips.includes('CO1') && chips.includes('CN1') && !chips.includes('CX1'), '칩에는 때가 있는 폰과 때를 모르는 폰', chips);
    ok(/홍길남1월 5일 17:50/.test(e.text('[data-gb-cone="CO1"]')) && /EQMC내일 02:23/.test(e.text('[data-gb-cone="CE1"]')) && /닫히는 때를 모름/.test(e.text('[data-gb-cone="CN1"]')), '칩 글', [e.text('[data-gb-cone="CO1"]'), e.text('[data-gb-cone="CN1"]')]);
    ok(e.$('[data-gb-cone="CO1"] [data-gb-left]').getAttribute('data-gb-left') === '100' && e.$('[data-gb-cone="CW1"] [data-gb-left]').getAttribute('data-gb-left') === '56', '남은 시간 줄 — 그 폰의 연 때부터 닫히는 때까지로 나눔', [e.$('[data-gb-cone="CO1"] [data-gb-left]').getAttribute('data-gb-left'), e.$('[data-gb-cone="CW1"] [data-gb-left]').getAttribute('data-gb-left')]);
    ok(/기간 제한 없음 2대/.test(e.text('[data-gb]')) && /저절로 닫히지 않습니다/.test(e.text('[data-gb]')) && /홍길순 PCTC · 010-2345-6789연 때 12-20 09:10 · 마지막 들어온 때 오늘 17:38/.test(e.text('[data-gb-life="CL1"]')) && /마지막 들어온 때 11-26 19:02 \(33일 전\)/.test(e.text('[data-gb-life="CL2"]')), '묶음 — 이름·터미널·번호·연 때·마지막', [e.text('[data-gb-life="CL1"]'), e.text('[data-gb-life="CL2"]')]);
    ok(e.$('[data-gb-life="CL2"]').getAttribute('data-gb-tone') === 'out' && e.$('[data-gb-life="CL1"]').getAttribute('data-gb-tone') === 'in', '30일 넘게 안 들어오면 노란 글');
    e.w.__off = 40 * DAY; await e.tick(60000); ok(!!e.$('[data-gb-life="CL1"]') && !!e.$('[data-gb-life="CL2"]'), '저절로 닫지 않는다'); e.w.__off = 0; await e.tick(60000);
    e.click('[data-gb-life="CL1"]'); await until(() => e.$('[data-gu]'));
    ok(/터미널 근무자 · M2QV 81RT 0009/.test(e.sheet()) && /닫히는 때없음/.test(e.sheet()) && e.pressed() === 'h18' && e.go() === '내일 11:50에 닫히게 바꾸기' && /지금은 저절로 닫히지 않는 폰입니다\./.test(e.sheet()) && /둘 다 두 번 눌러야 됩니다\./.test(e.sheet()) && !e.$('[data-gb-cutrule]'), '제한 없는 폰 판', e.sheet());
    e.click('[data-gu-go]'); await wait(150); ok(e.approves().length === 0, '당기기 — 한 번으로는 안 됨');
    e.click('[data-gb-cut]'); await wait(100); ok(e.approves().length === 0, '막기 — 한 번으로는 안 됨');
    await wait(400); e.click('[data-gb-cut]'); await until(() => !e.$('[data-gb-life="CL1"]'));
    ok(e.last().act === 'revoke' && !e.db.at('db_allow/CL1') && !e.db.at('db_req/cone/CL1/who/ph'), '두 번 눌러 막기 — 번호 지움', e.last()); await wait(100);
    e.click('[data-gb-cone="CN1"]'); await until(() => e.$('[data-gu]'));
    ok(/닫히는 때닫히는 때를 모름/.test(e.sheet()) && e.pressed() === '', '때를 모르는 폰 판', e.sheet()); e.end();
  });

  await part('[10] 끝난 기록 · 횟수 — 새 처리를 알아듣고 끝난 때는 기록의 닫히는 때', async () => {
    const O = T0 - 5 * DAY, C = O + 3 * DAY;
    const line = (act, at, o) => ({ uid: 'E1', app: 'cone', act, at, reqAt: O - MIN, openAt: O, dev: 'aaaa11112222', ...o });
    const past = { ok: true, months: [{ ym: '2026-12', n: 3, rows: [line('ok', O, { exp: O + 18 * H }), line('set', O + H, { exp: C, ask: C, reason: '근무' }), line('extno', O + 2 * H, {})] }] };
    const src = { list: { ok: true, rows: [] }, past, reqLog: {}, useTree: {}, acc: [], now: T0 };
    const ended = G.endedRecords(src), p = ended.months.flatMap((m) => m.pass)[0] || {};
    ok(ended.passN === 1 && p.endAt === C && p.end === 'time' && /닫히는 때를/.test(JSON.stringify(p.did)) && /연장 요청 거부/.test(JSON.stringify(p.did)), '끝난 때 = 마지막 기록의 닫히는 때 · 한 일 줄', p);
    const lp = { ok: true, months: [{ ym: '2026-12', n: 1, rows: [line('life', O, { life: 1 })] }] };
    const c = G.personCounts('cone/aaaa11112222', { ...src, past: lp });
    ok(c && c.req === 1 && c.ok === 1, '«제한 없이»도 요청·승인 횟수에 든다', c);
    const pr = G.priorOf({ app: 'cone', uid: 'E2', dev: 'aaaa11112222', at: T0, openAt: 0 }, { ...src, past: lp });
    ok(pr && pr.act === 'ok' && !pr.bad, '앞일 — «제한 없이»는 연 것', pr);
    const le = G.endedRecords({ ...src, past: lp }).months.flatMap((m) => m.pass)[0] || {};
    ok(le.end === 'gone' && /기간 제한 없이/.test(JSON.stringify(le.did)), '제한 없는 출입증은 18시간 뒤 «시간 끝»으로 적지 않는다', le);
    const old = G.endedRecords({ ...src, past: { ok: true, months: [{ ym: '2026-12', n: 1, rows: [line('ok', O, {})] }] } }).months.flatMap((m) => m.pass)[0] || {};
    ok(old.endAt === O + 18 * H && old.end === 'time', '옛 기록(닫히는 때 없음)은 지금처럼 연 때 + 18시간', old);
    const e = await world(); await e.ready(); await wait(100);
    e.click('[data-gb-ended]'); await until(() => e.$('[data-gb-endedpanel]'));
    ok(/끝난 기록/.test(e.text('[data-gb-endedpanel]')), '끝난 기록 판'); e.end();
  });

  await part('[11] QR · 퇴사 · 인원 — 제한 없는 폰도 열린 폰', async () => {
    const e = await world({ hash: '#/owner/cone/m2qv81rt0009' }); await e.ready(); await wait(150);
    ok(/이미 열려 있습니다\. 기간 제한이 없습니다\./.test(e.text('[data-gb-qr]')), 'QR — 제한 없는 폰', e.text('[data-gb-qr]'));
    e.w.location.hash = '#/owner/cone/zz11noex0011'; await until(() => /모릅니다/.test(e.text('[data-gb-qr]')));
    ok(/닫히는 때를 모릅니다/.test(e.text('[data-gb-qr]')), 'QR — 때를 모르는 폰', e.text('[data-gb-qr]'));
    e.w.location.hash = '#/owner/cone/eqmc7t2k0001'; await until(() => e.$$('[data-gb-wait]')[0].getAttribute('data-gb-wait') === 'ext/cone/CE1');
    ok(e.$$('[data-gb-wait]')[0].getAttribute('data-gb-wait') === 'ext/cone/CE1', 'QR — 연장을 기다리는 폰은 그 줄이 맨 위'); e.end();
    const list = { ok: true, rows: [{ app: 'tally', uid: 'U1', name: '갑돌', dev: 'tttt0001', st: 'ok', passed: true, openAt: T0 - DAY, exp: 0, at: T0 - DAY }, { app: 'cone', uid: 'U1', name: '갑돌', dev: 'tttt0001', st: 'ok', passed: true, openAt: T0 - DAY, exp: 0, life: T0 - DAY, mode: 'term', at: T0 - DAY }] };
    const r = G.retireTargets('갑돌', list, {}, T0);
    ok(r.items.some((i) => i.k === 'cone' && i.act === 'revoke'), '퇴사 — 제한 없는 콘앱 폰도 막을 것', r.items.map((i) => `${i.key}:${i.act}`));
  });

  await part('[12] 지금 화면(DB 출입 요청) — 같은 세 모드·같은 처리', async () => {
    const e = await world({ on: false }); await until(() => e.$('[data-dbreq-toggle]'));
    e.click('[data-dbreq-toggle]'); await until(() => e.$('[data-dbreq-ask]')); await wait(100);
    const panel = () => e.text('[data-dbreq]'), asks = () => e.$$('[data-dbreq-ask]').map((x) => x.getAttribute('data-dbreq-ask'));
    const card = (k) => e.$(`[data-dbreq-ask="${k}"]`), T = (k) => (card(k) ? card(k).textContent : '');
    ok(asks().length === ASKS.length && ASKS.every((k) => asks().includes(k)) && /DB 출입 요청 6건/.test(panel()), '기다리는 것 여섯 = 건수', { a: asks(), p: panel().slice(0, 60) });
    ok(/터미널 근무자 신청 · PNCT/.test(T('db/cone/CT1')) && /번호가 본인 것인지 앱은 모릅니다\. 한 번 전화해 보고 여십시오\./.test(T('db/cone/CT1')) && e.$('[data-gu-tel]', card('db/cone/CT1')).getAttribute('href') === `tel:${PH.term}`, '터미널 카드', T('db/cone/CT1'));
    ok(/시간 연장 요청 · 내일 06:30까지/.test(T('ext/cone/CE1')) && /지금은 내일 02:23에 닫힘/.test(T('ext/cone/CE1')) && T('ext/cone/CE1').includes(WHY) && /안 냈습니다/.test(T('ext/cone/CE1')) && /내일 06:30까지 열기/.test(T('ext/cone/CE1')), '연장 카드', T('ext/cone/CE1'));
    ok(/이름·연락처 없음/.test(T('db/cone/CG1')) && /내일 11:50까지 열기/.test(T('db/cone/CG1')) && /시간이 지나 닫혔습니다/.test(T('ext/cone/CX1')), '일반 카드 · 시간이 지난 카드', T('db/cone/CG1'));
    ok(/기간 제한 없음 2대/.test(panel()) && /홍길순 콘앱 · PCTC · 닫히는 때 없음/.test(panel()) && !!e.$('[data-dbreq-change="CL1"]') && !!e.$('[data-dbreq-revoke="CL1"]'), '제한 없음 묶음');
    e.click('[data-dbreq-revoke="CL1"]'); await wait(120); ok(e.approves().length === 0 && /한 번 더 누르기/.test(e.text('[data-dbreq-revoke="CL1"]')), '제한 없는 폰 막기는 두 번', e.approves());
    await wait(400); e.click('[data-dbreq-revoke="CL1"]'); await until(() => !e.db.at('db_allow/CL1')); await wait(150);
    ok(e.last().act === 'revoke' && e.last().st === 'ok' && !e.db.at('db_allow/CL1') && /홍길순 막았습니다/.test(panel()), '막음 — at·st 함께', e.last());
    e.click('[data-dbreq-change="CL2"]'); await wait(80);
    ok(!!e.$('[data-gu-go]', e.$('[data-dbreq-life="CL2"]')) && e.$('[data-gu-pick="h18"]', e.$('[data-dbreq-life="CL2"]')).getAttribute('aria-pressed') === 'true', '[기간 정하기] — 고르기');
    const go = (k) => e.$('[data-gu-go]', card(k));
    ok(go('db/cone/CT1').textContent === '제한 없이 열기', '지금 화면 단추 글은 그림대로', go('db/cone/CT1').textContent);
    e.click(go('db/cone/CT1')); await wait(120); ok(!e.db.at('db_allow/CT1'), '제한 없이 — 한 번으로는 안 열림');
    await wait(400); e.click(go('db/cone/CT1')); await until(() => !card('db/cone/CT1'));
    ok(e.last().act === 'life' && !!e.db.at('db_allow/CT1/life/cone') && !card('db/cone/CT1'), '지금 화면 — 제한 없이', e.last());
    e.click(go('ext/cone/CE1')); await until(() => !card('ext/cone/CE1'));
    ok(e.last().act === 'set' && e.last().extAt === T0 - 12 * MIN && close(e, 'CE1') === WANT, '지금 화면 — 연장', e.last());
    e.hook = (b, g2) => (b.op === 'approve' ? g2().then(() => ({ ok: false, noAnswer: true, why: '창구 응답 없음' })) : null);
    e.click(e.$('[data-gu-pick="m1"]', card('db/cone/CC1'))); await wait(60); e.click(go('db/cone/CC1')); await until(() => !card('db/cone/CC1')); await wait(100);
    ok(/창구 답은 없었지만 다시 읽어 보니 됐습니다/.test(panel()) && near(close(e, 'CC1'), kst(2027, 1, 29, 17, 50)), '답을 잃어도 결과를 바르게', panel().slice(0, 200));
    e.click(e.$('[data-dbreq-no="CW1"]', card('who/cone/CW1'))); await until(() => !card('who/cone/CW1'));
    ok(e.db.at('db_req/cone/CW1/who/st') === 'no', '지금 화면 — 신청 거부(whono)');
    ok(!e.errs.length, '화면 오류 없음', e.errs); e.end();
    const strip = (j) => ({ ...j, rows: (j.rows || []).map(({ mode, life, noExp, want, who: w0, ext, ...r }) => r) });
    const f = await world({ on: false, hook: (b, g2) => (b.op === 'reqList' ? g2().then(strip) : null) }); await until(() => f.$('[data-dbreq-toggle]'));
    f.click('[data-dbreq-toggle]'); await until(() => f.$('[data-dbreq-row]'));
    ok(!f.$('[data-gu]') && !!f.$('[data-dbreq-ok="CG1"]') && !!f.$('[data-dbreq-revoke="CO1"]'), '옛 창구 — 지금 화면은 앞 모양'); f.end();
  });

  await part('[15] 고침 1 — 지금 화면 글의 자리 · 거두기 두 번 · «원하는 때» · 들어온 날짜 · 이름 낸 폰', async () => {
    const tree = fixture();
    Object.assign(tree.db_req.cone.CG1, { want: WANT });
    tree.db_req.cone.CG2 = reqCell('far1want0021', T0 - 8 * MIN, { want: T0 + 9 * DAY });
    tree.db_req.tally.TW = { app: 'tally', name: '갑돌', at: T0 - H, st: 'wait', dev: 'devaaa000009', memo: '' };
    tree.db_req.tally.TS = { app: 'tally', name: '을순', at: T0 - 5 * DAY, st: 'ok', doneAt: T0 - 5 * DAY + MIN, dev: 'devbbb000009', memo: '' };
    tree.db_allow.TS = { at: T0 - 5 * DAY, d: 'devbbb000009', n: '을순', apps: { tally: T0 - 5 * DAY }, seen: { tally: T0 - DAY } };
    const W = '원하는 때 내일 06:30까지';

    const a = await world({ tree: copy(tree) }); await a.ready();
    ok(a.text(rowSel('db/cone/CG1')).includes(W) && !!a.$('[data-gb-extok="db/cone/CG1"]'), '새 장 — 원하는 때 줄 · [그때까지 열기]', a.text(rowSel('db/cone/CG1')));
    ok(!!a.$('[data-gb-view="db/cone/CG2"]') && /원하는 때 .*까지/.test(a.text(rowSel('db/cone/CG2'))), '새 장 — 한도 넘으면 [보기]', a.text(rowSel('db/cone/CG2')));
    a.click('[data-gb-extok="db/cone/CG1"]'); await until(() => close(a, 'CG1')); await wait(150);
    ok(a.last().act === 'ok' && a.last().until === WANT && close(a, 'CG1') === WANT, '새 장 — 원하는 때로 열림', a.last()); a.end();

    const e = await world({ on: false, tree: copy(tree) }); await until(() => e.$('[data-dbreq-toggle]'));
    e.click('[data-dbreq-toggle]'); await until(() => e.$('[data-dbreq-ask]')); await wait(100);
    const card = (k) => e.$(`[data-dbreq-ask="${k}"]`), row = (u) => e.$(`[data-dbreq-row="${u}"]`), q = (s, el) => (el ? e.$(s, el) : null);
    const c1 = () => card('db/cone/CG1');
    ok(c1().textContent.includes(W) && q('[data-gu-pick="want"]', c1())?.getAttribute('aria-pressed') === 'true' && q('[data-gu-go]', c1()).textContent === '내일 06:30까지 열기', '지금 화면 — 원하는 때 글·단추', c1().textContent);
    ok(/✅ 승인 뒤 들어옴 12-28 17:50/.test(row('TS').textContent), '오늘이 아니면 날짜도', row('TS').textContent);
    const fail = (why) => (b) => (b.op === 'approve' ? Promise.resolve({ ok: false, why }) : null);
    e.hook = fail('그새 바뀌었습니다'); e.click(q('[data-gu-go]', c1())); await until(() => /그새 바뀌었습니다/.test(e.text('[data-dbreq]'))); await wait(100);
    ok(!!q('[data-dbreq-said="err"], [data-dbreq-said="why"], [data-dbreq-said]', c1()) && /그새 바뀌었습니다/.test(c1().textContent) && e.$$('[data-dbreq-said]').length === 1, '콘앱 실패 글은 누른 카드 안', c1().textContent);
    e.click('[data-dbreq-ok="TW"]'); await until(() => e.$('[data-dbreq-err]')); await wait(60);
    ok(!!q('[data-dbreq-err]', row('TW')) && !e.$('[data-dbreq-said]'), '검수앱 실패 글도 누른 줄 안 · 앞 알림은 지움', e.text('[data-dbreq]').slice(0, 120));
    e.hook = null;
    const n0 = e.approves().length, rv = () => q('[data-dbreq-revoke="CO1"]', row('CO1'));
    e.click(rv()); await wait(120);
    ok(e.approves().length === n0 && rv().textContent === '한 번 더 누르기' && !e.$('[data-dbreq-err]'), '열린 콘앱 폰 거두기는 한 번으로는 안 됨 · 앞 알림 지움', rv() && rv().textContent);
    await wait(400); e.click(rv()); await until(() => !e.db.at('db_allow/CO1')); await wait(200);
    ok(e.last().act === 'revoke' && /홍길남 거뒀습니다\./.test(e.text('[data-dbreq-said="ok"]')), '두 번에 거둠 · 성공 글', e.text('[data-dbreq]').slice(0, 120));
    const m = e.approves().length; e.click('[data-dbreq-revoke="TS"]'); await until(() => e.approves().length > m); await wait(150);
    ok(e.last().act === 'revoke' && !e.$('[data-dbreq-said="ok"]'), '검수앱 거두기는 한 번 · 앞 알림 지움', e.last());
    e.click(q('[data-gu-go]', c1())); await until(() => !c1()); await wait(150);
    const f = e.$('[data-dbreq-float] [data-dbreq-said="ok"]');
    ok(!!f && /닫힙니다/.test(f.textContent) && f.closest('[data-dbreq-float]').style.position === 'fixed', '줄이 사라진 성공 글은 화면에 붙여 둔다', e.text('[data-dbreq]').slice(0, 120));
    ok(!e.errs.length, '화면 오류 없음', e.errs); e.end();

    const O = T0 - 2 * DAY, named = who('contact', '홍길남', '', 'cut', O, ''), t2 = base2();
    function base2() { return { db_req: { cone: {}, tally: {} }, db_allow: { [MYUID]: fixture().db_allow[MYUID] }, access_log: {}, db_req_log: {} }; }
    t2.db_req.cone.N1 = reqCell('hn52w8rc0004', O, { st: 'revoked', doneAt: O + H, who: named });
    t2.db_req.cone.N2 = reqCell('k3pd90xa0005', O - H, { st: 'no', doneAt: O });
    const b = await world({ tree: t2 }); await until(() => b.$('[data-gb-endedopen], [data-gb-ended]')); await wait(200);
    ok(/마지막 .*홍길남 HN52/.test(b.text('[data-gb]')) && !!b.$('[data-gb-lastdev]'), '마지막 줄 — 이름과 작은 번호', b.text('[data-gb]').slice(0, 200));
    b.click('[data-gb-ended]'); await until(() => b.$('[data-gb-endrow]')); await wait(100);
    const titles = b.$$('[data-gb-endrow]').map((x) => x.textContent);
    ok(titles.some((t) => /홍길남/.test(t) && /HN52 W8RC/.test(t)) && titles.some((t) => /K3PD 90XA/.test(t)) && b.$$('[data-gb-enddev]').length === 1, '끝난 기록 — 이름 낸 폰은 이름, 없는 폰은 번호', titles);
    b.end();
  });

  await part('[16] 고침 2 — 거부한 터미널 이름은 열린 폰에 남지 않는다 · «승인을» 받침', async () => {
    const mk = () => { const t = fixture(); t.db_req.cone.CW1.who = who('term', '남궁민', PH.who, 'wait', T0 - 3 * MIN, 'PCTC'); t.db_req.tally.TW1 = { app: 'tally', name: '병수', at: T0 - H, st: 'wait', memo: '', dev: 'wwww00000001' }; return t; };
    const e = await world({ tree: mk() }); await e.ready(); await wait(100);
    await e.open('who/cone/CW1');
    ok(/PCTC/.test(e.sheet()), '기다리는 신청 판에는 터미널 줄이 있다', e.sheet()); await e.shut();
    e.click('[data-gb-no="who/cone/CW1"]'); await until(() => !e.$(rowSel('who/cone/CW1')));
    ok(!/번호/.test(e.text('[data-gb-said]')) && /신청을 거부했습니다/.test(e.text('[data-gb-said]')), '신청 거부 글에 번호 이야기가 없다', e.text('[data-gb-said]'));
    e.click('[data-gb-cone="CW1"]'); await until(() => e.$('[data-owner-sheet]'));
    ok(!/PCTC|터미널/.test(e.sheet().split('닫히는 때 바꾸기')[0]) && !/PCTC/.test(e.sheet()), '거부 뒤 열린 폰 판 — 터미널 줄 없음', e.sheet()); e.end();
    const f = await world({ on: false, tree: mk(), hook: (b) => (b.op === 'approve' && b.act === 'ok' ? Promise.resolve({ ok: false, why: '그새 바뀌었습니다' }) : null) });
    await until(() => f.$('[data-dbreq-toggle]')); f.click('[data-dbreq-toggle]'); await until(() => f.$('[data-dbreq-ok="TW1"]'));
    f.click('[data-dbreq-ok="TW1"]'); await until(() => f.$('[data-dbreq-said], [data-dbreq-err]'));
    ok(/승인을 하지 못했습니다/.test(f.doc.body.textContent) && !/승인를/.test(f.doc.body.textContent), '«승인을 하지 못했습니다»', f.text('[data-dbreq-said], [data-dbreq-err]')); f.end();
  });

  await part('[17] 고침 3 — 받아 둔 연락처 위의 신청 거부: 답 잃음 · 두 창 · 그새 받아 줌 · 그새 새 신청', async () => {
    const mk = () => { const t = fixture(); t.db_req.cone.CW1.who = { ...who('term', '남궁민', PH.who, 'wait', T0 - 3 * MIN, 'PCTC'), prev: { mode: 'contact', nm: '남궁민', ph: PH.who, at: T0 - 9 * H, doneAt: T0 - 8 * H } }; return t; };
    const cases = [
      ['답 잃음', true, (e, b, go) => go().then(() => ({ ok: false, noAnswer: true, why: '창구 응답 없음' }))],
      ['두 창에서 이어 거부', true, (e, b, go) => go().then(() => go())],
      ['그새 받아 줌', false, (e, b, go) => go({ ...b, act: 'set', until: T0 + 6 * DAY }).then(() => go())],
      ['그새 새 신청', false, (e, b, go) => { e.db.set('db_req/cone/CW1/who/at', T0 - MIN); return go(); }],
    ];
    for (const on of [true, false]) for (const [name, done, how] of cases) {
      let e = null; const tag = `${on ? '새 장' : '지금 화면'} · ${name}`;
      e = await world({ on, tree: mk(), hook: (b, go) => (b.op === 'approve' ? how(e, b, go) : null) });
      let changed = 0; e.w.addEventListener('t1-gate-changed', () => { changed++; });
      if (on) { await e.ready(); await wait(100); e.click('[data-gb-no="who/cone/CW1"]'); }
      else { await until(() => e.$('[data-dbreq-toggle]')); e.click('[data-dbreq-toggle]'); await until(() => e.$('[data-dbreq-ask="who/cone/CW1"]')); e.click(e.$('[data-dbreq-no="CW1"]', e.$('[data-dbreq-ask="who/cone/CW1"]'))); }
      const sel = on ? '[data-gb-said]' : '[data-dbreq-said], [data-dbreq-err]';
      await until(() => e.$(sel)); await wait(150);
      const t = e.text(sel), row = e.$(on ? rowSel('who/cone/CW1') : '[data-dbreq-ask="who/cone/CW1"]');
      if (done) {
        ok(/다시 읽어 보니 됐습니다/.test(t) && !/못했습니다/.test(t) && (name !== '답 잃음' || /창구 답은 없었지만 다시 읽어 보니 됐습니다/.test(t)), `${tag} — 됐다고 말한다`, t);
        ok(!row && e.db.at('db_req/cone/CW1/who/st') === 'ok' && (!on || changed > 0), `${tag} — 줄이 사라지고 👑 에 알린다`, [!!row, changed]);
      } else ok(/거부하지 못했습니다/.test(t) && !/됐습니다/.test(t), `${tag} — 거부됐다고 하지 않는다`, t);
      e.end();
    }
  });

  await part('[13] 전화번호는 화면과 요청 칸 who.ph·who.prev.ph(계약 8절) 밖 어디에도 없다', async () => {
    const hits = [];
    const has = (s) => Object.values(PH).filter((p) => String(s).includes(p) || String(s).includes(G.telText(p)));
    for (const e of worlds) {
      const t = copy(e.db.tree());
      for (const app of Object.values(t.db_req || {})) for (const q of Object.values(app)) if (q && q.who) { delete q.who.ph; if (q.who.prev) delete q.who.prev.ph; }
      const places = { db: JSON.stringify(t), storage: e.storage || '', console: e.said.join('\n'), urls: e.urls.join('\n') + e.db.calls.map((c) => c.p + c.q).join('\n'), sent: JSON.stringify(e.calls) };
      for (const [k, v] of Object.entries(places)) if (has(v).length) hits.push(`${k}: ${has(v).join()}`);
    }
    if (has(serverLog.join('\n')).length) hits.push('창구 콘솔');
    ok(worlds.length > 10 && hits.length === 0, `화면 ${worlds.length}벌 — 새는 번호 0건`, hits);
  });

  await part('[14] 연결', async () => {
    ok(/smoke_conetermgate\.cjs/.test(rd('build.sh')), 'build.sh 에 이 연막');
    ok(/GateUntil/.test(rd('src/components/GateBoard.jsx')) && /GateUntil/.test(rd('src/components/DbReqPanel.jsx')), '두 화면이 같은 고르기 상자');
  });

  console.log(`\n${bad ? '⛔' : '✅'} 콘앱 사용 기간 관리앱 연막 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('⛔ 연막검사 실행 실패', e); process.exit(1); });
