// 5.71 관리앱 «출입» 새 장 화면 연막 — 실소스 화면(jsdom)을 진짜 창구 admit.js + 메모리 DB 에 붙여 눌러 본다. 실패 갈래(못 읽음·거절 409·답 없음·늦게 온 목록·동시 누름·시간 끝)를 먼저 본다.
//   사람 이름·기기인식번호·출입 번호는 모두 지어낸 것이다. 바깥으로 나가지 않는다. 판정 자체는 smoke_gate571.cjs 가 본다.
//   실행 — TZ=Asia/Seoul node tools/smoke_gateboard571.cjs <repoRoot>
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const esb = require(path.join(ROOT, 'node_modules/esbuild')), { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
const A = require(path.join(ROOT, 'server/claude-proxy/admit.js'));
const RULES = JSON.parse(fs.readFileSync(path.join(ROOT, 'database.rules.json'), 'utf8')).rules;
const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let n = 0, bad = 0;
const ok = (c, m, d) => { n++; if (!c) bad++; console.log(`  ${c ? '✔' : '✘'} ${m}${!c && d !== undefined ? ' — ' + String(typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 600) : ''}`); };
const copy = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 4000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (fn()) return true; } catch (e) { /* 아직 안 그려짐 */ } await wait(20); } return false; };
console.error = () => {};   // 창구가 적는 거절 줄은 이 연막이 일부러 만든 것이다

const gate = rd('tools/smoke_admit_gate.cjs'), from = gate.indexOf('function fakeDb('), to = gate.indexOf('// ── 시험 토큰');
if (from < 0 || to < from) { console.log('  ✘ smoke_admit_gate.cjs 에서 가짜 DB 를 찾지 못함'); process.exit(1); }
const fakeDb = new Function('copy', 'crypto', 'isObj', 'RULES', 'WHO', `${gate.slice(from, to)}; return fakeDb;`)(copy, crypto, (v) => v && typeof v === 'object', RULES, { getStore: () => null });

const H = 3600e3, DAY = 24 * H, T0 = Date.UTC(2027, 0, 20, 1, 0);   // 2027-01-20 10:00 한국 시각
const OWNER = '김성일';   // 소유자 상수(src/adminGuard.js)
const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }), PEM = publicKey.export({ type: 'spki', format: 'pem' }), b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
let clk = T0;
const gid = () => { const s = Math.floor(clk / 1000), x = `${b64({ alg: 'RS256', kid: 'k1' })}.${b64({ iss: 'https://securetoken.google.com/greenmarinetally', aud: 'greenmarinetally', sub: 'GOWN', iat: s - 10, exp: s + 3600, email: A.OWNER_GOOGLE_EMAIL, email_verified: true, firebase: { identities: { 'google.com': ['1'] } } })}`; return `${x}.${crypto.sign('RSA-SHA256', Buffer.from(x), privateKey).toString('base64url')}`; };

const req = (app, name, dev, at, o = {}) => ({ app, at, st: 'wait', memo: '', dev, ...(name ? { name } : {}), ...o });
const pass = (app, open, o = {}) => ({ at: open, apps: { [app]: open }, ...(app === 'cone' ? { appExp: { cone: open + 18 * H }, exp: open + 18 * H } : {}), ...o });
const logs = (rows) => { const t = {}; rows.forEach((r, k) => { const d = A.kstDay(r.at); (t[d] || (t[d] = {}))[`k${k}`] = r; }); return t; };
const use = (d, at, name) => ({ t: 'usage', k: 'tally', d, n: name, at, b: 1 });
const coneUse = (d, at, vsl) => ({ t: 'coneVoy', d, at, vsl, k: `${vsl}_1E` });
const MYUID = 'ownerthisdevice0000000000001', OTHERUID = 'ownerotherdevice000000000002';
function fixture() {
  const O = T0 - 2 * DAY;
  return {
    db_req: {
      cone: { CW1: req('cone', '', 'aaaa11110001', T0 - 9 * H), CW2: req('cone', '', 'bbbb22220002', T0 - 6 * H), CW3: req('cone', '', 'cccc33330003', T0 - 3 * H),
        CL1: req('cone', '', 'dddd44440004', T0 - 10 * H, { st: 'ok', doneAt: T0 - 9 * H }), CNO: req('cone', '', 'nnnn55550005', T0 - 5 * H, { st: 'no', doneAt: T0 - 4 * H }),
        CCUT: req('cone', '', 'xxxx66660006', T0 - 5 * H, { st: 'revoked', doneAt: T0 - 4 * H }), CDUO: req('cone', '', 'tttt77770007', T0 - 5 * H, { st: 'ok', doneAt: T0 - 4 * H }) },
      tally: { TW1: req('tally', '병수', 'wwww00000001', T0 - 2 * H, { memo: '새 폰입니다' }), TL1: req('tally', '갑돌', 'tttt77770007', O - H, { st: 'ok', doneAt: O }),
        TL2: req('tally', '을순', 'eeee88880008', O - H, { st: 'ok', doneAt: O }), TPC: req('tally', '사무실9번PC', 'pppp99990009', O - H, { st: 'ok', doneAt: O, memo: '[공용 PC]' }) },
    },
    db_allow: { CL1: pass('cone', T0 - 9 * H), CDUO: pass('cone', T0 - 4 * H), TL1: { ...pass('tally', O), seen: { tally: T0 - H } }, TL2: pass('tally', O), TPC: pass('tally', O),
      [MYUID]: { owner: true, n: OWNER, at: O, apps: { tally: O, cone: O, somi: O } }, [OTHERUID]: { owner: true, n: OWNER, at: O - DAY, apps: { tally: O, cone: O, somi: O } } },
    access_log: logs([use('tttt77770007', T0 - H, '갑돌'), use('wwww00000001', T0 - DAY, '병수'), coneUse('aaaa11110001', T0 - DAY, 'AAAA'), coneUse('dddd44440004', T0 - 2 * DAY, 'BBBB')]),
  };
}
const fixtureAuto = () => { const t = fixture(); delete t.db_req.tally.TL2; t.db_allow.TL2.n = '을순'; return t; };
const USE_REQ = () => ({ tally: { 막힌이: { kind: 'tally', id: '막힌이', promise: true, memo: '야간입니다', at: T0 - 12 * H, st: 'wait', dev: 'kkkk00000011' }, 막둘: { kind: 'tally', id: '막둘', promise: true, memo: '', at: T0 - 11 * H, st: 'wait' } } });

(async () => {
  const LD = { '.js': 'jsx', '.jsx': 'jsx', '.png': 'dataurl', '.json': 'json', '.css': 'empty', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl' };
  let patched = 0;
  const stub = { name: 'smoke-stubs', setup(b) {
    b.onLoad({ filter: /src[\\/]dbPass\.js$/ }, (a) => { const s = fs.readFileSync(a.path, 'utf8'), x = s.replace(/export function dbPassUid\(\) \{[^\n]*\}/, "export function dbPassUid() { return window.__SMOKE_UID || ''; }"); if (x !== s) patched++; return { contents: x, loader: 'js' }; });
    b.onLoad({ filter: /src[\\/]googleOwner\.js$/ }, () => ({ loader: 'js', contents: `
      const subs = new Set(); const G = () => window.__SMOKE_GOOGLE === true;
      export const googleOwner = { state: () => ({ busy: false, ok: false, email: '', why: '' }), on: (f) => { subs.add(f); window.__googleSubs = subs; return () => subs.delete(f); }, signIn: () => {}, signOut: () => Promise.resolve({ ok: true }), viaChrome: () => {} };
      export async function googleNow() { return { google: G(), email: '', owner: G() }; }` }));
  } };
  const M = path.join(ROOT, 'tools/smoke_usereq544_memfb.js');
  const res = await esb.build({ entryPoints: [path.join(ROOT, 'tools/smoke_gateboard571_entry.jsx')], bundle: true, platform: 'browser', format: 'iife', write: false, logLevel: 'error', loader: LD, jsx: 'automatic', plugins: [stub],
    define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, external: ['fs', 'path', 'url'],
    alias: { 'pdfjs-dist/build/pdf': path.join(ROOT, 'tools/stub_pdfjs.js'), 'firebase/app': M, 'firebase/database': M, 'firebase/storage': M, 'firebase/messaging': M } });
  ok(patched === 1, '시험 번들 — 이 기기 출입 번호를 시험이 정한다', patched);

  /** 화면 한 벌 — 새 jsdom · 새 메모리 DB · 새 창구 */
  async function world({ on = true, tree = fixture(), useReq = USE_REQ(), hash = '#/owner', hook = null, google = true, mountIt = true } = {}) {
    clk = T0;
    const db = fakeDb(tree), api = A.makeAdmit({ access: async () => 'SA', fetch: db, getCerts: async () => ({ k1: PEM }), now: () => clk });
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' + hash });
    const w = dom.window, doc = w.document;
    const calls = [], errs = [], ivs = new Map(); let ivN = 0;
    w.__off = 0;
    w.eval(`(function(){ var RD = Date, T0 = ${T0}, R0 = RD.now(); function now(){ return T0 + (window.__off || 0) + (RD.now() - R0); } class FD extends RD { constructor(...a){ if (a.length === 0) super(now()); else super(...a); } static now(){ return now(); } } window.Date = FD; })();`);
    const si = w.setInterval.bind(w), ci = w.clearInterval.bind(w);
    w.setInterval = (f, ms, ...a) => { if (ms >= 10000) { const id = 900000 + (++ivN); ivs.set(id, { f, ms }); return id; } return si(f, ms, ...a); };
    w.clearInterval = (id) => { if (!ivs.delete(id)) ci(id); };
    w.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(null) });
    w.__sbxRawFetch = w.fetch;
    w.addEventListener('error', (e) => errs.push(String(e.message)));
    w.console.error = (...a) => errs.push(a.map(String).join(' ').split('\n')[0].slice(0, 200));
    w.console.warn = () => {};
    w.confirm = () => true; w.alert = (m) => errs.push('alert: ' + m); w.scrollTo = () => {};
    w.__SMOKE_UID = MYUID; w.__SMOKE_GOOGLE = google;
    const raw = async (body) => { const r = { code: 200 }; await api.handle({ body: { ...body, gid: gid() } }, { status(c) { r.code = c; return this; }, json(b) { r.b = b; } }); return r.code === 200 ? r.b : { ok: false, why: r.b.why }; };
    const env = { w, doc, db, api, calls, errs, ivs, hook };
    w.__GM_ADMIT_LOCAL__ = async (body) => { calls.push({ ...body, gid: undefined }); const h = env.hook && env.hook(body, () => raw(body)); return copy(h ? await h : await raw(body)); };
    w.eval(res.outputFiles[0].text);
    const P = w.__G571; env.P = P;
    w.__GM_GUARD_LOCAL__ = require(path.join(ROOT, 'tools/guardLocal.cjs'))(() => null, () => {});
    const S = P.sbx, seed = (k, v) => { S.setAt(k, copy(v)); S.markLoaded(k); };
    env.seed = seed;
    env.at = (p) => { const v = S.getAt(p); return v === undefined ? null : copy(v); };
    seed('use_req', useReq); seed('staffOff', { 막힌이: true, 막둘: true }); seed('access_log', tree.access_log || {}); seed('cone_allow', {});
    for (const k of ['use_req_log', 'staffList', 'deletedStaff', 'dev_access', 'matrix_editors', 'exec_view', 'inspectors', 'activity_log', 'mir_config', 'term_snapshot', 'ai_call_log', 'mir_model_log', 'mir_websearch', 'ai_console', 'admin_guard']) S.markLoaded(k);
    P.staff.setServerRoles({ 갑돌: '검수', 을순: '검수', 병수: '검수', 정대: '검수', 막힌이: '검수', 막둘: '검수' }); P.staff.setStaffOff({ 막힌이: true, 막둘: true });
    w.localStorage.clear(); if (on) w.localStorage.setItem(P.GATE_NEW_KEY, '1');
    env.$ = (s, el) => (el || doc).querySelector(s);
    env.$$ = (s, el) => [...(el || doc).querySelectorAll(s)];
    env.click = (el) => { if (typeof el === 'string') el = env.$(el); if (!el) throw new Error('누를 것이 없다'); el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true })); };
    env.text = (s) => { const e = env.$(s); return e ? e.textContent : ''; };
    env.n = (op, act) => calls.filter((c) => c.op === op && (!act || c.act === act)).length;
    //  주기 손은 화면을 그린 다음(React 뒤 효과)에야 걸린다 — 줄이 사라진 것만 보고 곧바로 돌리면 아직 없어 헛돌았다(가끔 95/96). 걸릴 때까지 기다렸다 돌린다(멈춘 뒤처럼 없는 것이 맞으면 1초 뒤 그냥 지나간다)
    env.tick = async (ms) => { await until(() => [...ivs.values()].some((v) => v.ms === ms), 1000); for (const v of [...ivs.values()]) if (v.ms === ms) v.f(); await wait(120); };
    env.press2 = async (sel) => { env.click(sel); await wait(450); env.click(sel); await wait(200); };
    env.mount = async () => { P.mount({ inspector: OWNER, inspectors: {}, extraStaff: {}, deletedStaff: {} }); await wait(60); };
    env.ready = () => until(() => env.$('[data-gb]') && !env.$('[data-gb-loading]') && env.n('past') > 0);
    env.end = () => { P.unmount(); setTimeout(() => w.close(), 1500); };
    if (mountIt) await env.mount();
    return env;
  }
  const NONE = /기다리는 요청 없음|0명|0대|끝난 기록 0건/;
  const part = async (name, fn) => { console.log(name); try { await fn(); } catch (e) { ok(false, '이 묶음이 끝까지 돌지 못함', String(e && e.stack).slice(0, 500)); } };
  const row = (uid, app = 'cone') => `[data-gb-wait="db/${app}/${uid}"]`;
  const okBtn = (uid, app = 'cone') => `[data-gb-ok="db/${app}/${uid}"]`;

  await part('[1] 못 읽음 — «없음»·«0»을 쓰지 않는다', async () => {
    let release; const held = new Promise((r) => { release = r; });
    const e = await world({ hook: (b, go) => (b.op === 'reqList' ? held.then(go) : null) });
    await until(() => e.$('[data-gb]'));
    ok(!!e.$('[data-gb-loading]') && !e.$('[data-gb-fail]') && !NONE.test(e.text('[data-gb]')), '읽는 동안 — 읽는 중 · «없음»«0»없음', e.text('[data-gb]'));
    release(); await e.ready(); e.end();
    for (const [why, ans] of [['창구가 거절', { ok: false, why: '구글 로그인이 필요합니다' }], ['답 없음', { ok: false, why: '창구 응답 없음' }]]) {
      let fail = true;
      const f = await world({ hook: (b) => (b.op === 'reqList' && fail ? Promise.resolve(ans) : null) });
      await until(() => f.$('[data-gb-fail]'));
      const t = f.text('[data-gb]');
      ok(/출입 목록을 못 읽었습니다/.test(t) && t.includes(ans.why) && !NONE.test(t) && !f.$('[data-gb-tallyn]') && !f.$('[data-gb-conen]') && /끝난 기록 — 못 읽음/.test(f.text('[data-gb-ended]')), `${why} — 못 읽음 판 · 까닭 · 칩 없음`, t);
      ok(f.$$('[data-gb-wait]').map((x) => x.getAttribute('data-gb-wait')).join() === 'name/막힌이,name/막둘', `${why} — 이름만 막힌 요청 줄은 남는다`);
      fail = false; f.click('[data-gb-retry]'); await until(() => f.$('[data-gb-tallyn]'));
      ok(!f.$('[data-gb-fail]') && f.$$('[data-gb-cone]').length === 2, `${why} — [다시 읽기]로 목록`);
      f.end();
    }
    const t = await world({ hook: (b) => (b.op === 'reqList' ? Promise.reject(new Error('터짐')) : null) });
    await until(() => t.$('[data-gb-fail]')); ok(!!t.$('[data-gb-fail]') && !NONE.test(t.text('[data-gb]')), '창구 부름이 예외를 던져도 못 읽음 판'); t.end();
  });

  await part('[2] 스위치 — 꺼짐이면 옛 화면과 읽기 그대로', async () => {
    const e = await world({ on: false });
    await wait(250);
    ok(!e.$('[data-gb]') && !!e.$('[data-gate-body]') && !!e.$('[data-dbreq]') && e.calls.length === 0, '기본은 지금 화면 · 창구 새 부름 0', e.calls);
    ok(e.w.__u544Reads.filter((p) => p === 'cone_allow').length === 1 && !e.w.__u544Reads.some((p) => /^access_log/.test(p)), '읽기 — cone_allow 한 번 · 접속 기록 안 읽음', e.w.__u544Reads);
    e.click('[data-owner-tabbtn="staff"]'); await until(() => e.$('[data-staff-row]')); await wait(150);
    ok(!e.$('[data-staff-phone]') && e.calls.length === 0, '인원 관리 — 폰 표시 없음 · 창구 부름 0');
    e.click('[data-staff-row="갑돌"]'); await until(() => e.$('[data-gate-sheet]'));
    ok(e.text('[data-gate-toggle]') === '막기', '사람 판 단추는 지금 글 [막기]'); e.click('[data-gate-sheet-close]');
    e.click('[data-owner-tabbtn="gate"]'); await until(() => e.$('[data-gate-new]'));
    ok(!e.$('[data-owner-seg="gatemode"]') && /관리앱/.test(e.$('[data-gate-new]').parentElement.textContent) && e.$('[data-gate-new]').style.minHeight === '44px', '고르기는 관리앱 머리 줄에(본문 높이를 쓰지 않음) · 44px');
    e.click('[data-gate-new]'); await e.ready();
    ok(!!e.$('[data-gb]') && !e.$('[data-gate-body]') && !e.$('[data-dbreq]') && e.w.localStorage.getItem('t1_gateNew') === '1' && !!e.$('[data-gate-back]'), '[새 출입 장] — 옛 칸은 안 그림 · 이 기기에 기억 · 되돌아가기 단추');
    e.click('[data-gate-back]'); await until(() => e.$('[data-gate-body]'));
    ok(!e.$('[data-gb]') && e.w.localStorage.getItem('t1_gateNew') === null, '[지금 화면]으로 되돌아감');
    const before = e.calls.length; await e.tick(30000); await e.tick(60000); await wait(100);
    ok(e.calls.length === before, '되돌아간 뒤 새 장의 되읽기는 멈춘다'); e.end();
  });

  await part('[3] 열기·거부 — 본 at·st 를 함께 · 누른 줄만 잠금 · 두 번 눌림', async () => {
    let release; const held = new Promise((r) => { release = r; });
    let hold = true;
    const e = await world({ hook: (b, go) => (b.op === 'approve' && b.uid === 'CW1' && hold ? held.then(go) : null) });
    await e.ready(); await wait(100);
    ok(!e.w.__u544Reads.includes('cone_allow') && e.n('reqList') === 1 && e.n('past') === 1, '새 장 — reqList·past 한 번 · cone_allow 안 읽음', { reads: e.w.__u544Reads, c: e.calls });
    ok(/기다리는 요청 6/.test(e.text('[data-gb-waitn]')) && e.$$('[data-gb-wait]').length === 5 && !!e.$('[data-gb-more]'), '여섯 — 다섯 줄과 [더보기]', e.text('[data-gb-waitn]'));
    e.click(okBtn('CW1')); e.click(okBtn('CW1')); e.click('[data-gb-no="db/cone/CW1"]'); await wait(80);
    ok(e.n('approve') === 1, '빠르게 두 번·거부까지 눌러도 부름은 하나', e.calls);
    ok(e.$(okBtn('CW1')).disabled && !e.$(okBtn('CW2')).disabled, '누른 줄만 잠근다');
    const sent = e.calls.find((c) => c.op === 'approve');
    ok(sent.act === 'ok' && sent.at === T0 - 9 * H && sent.st === 'wait' && sent.app === 'cone', '화면이 본 at·st 를 함께', sent);
    hold = false; release(); await until(() => !e.$(row('CW1')));
    ok(!e.$(row('CW1')) && !!e.$('[data-gb-cone="CW1"]') && /18시간/.test(e.text('[data-gb-said]')) && e.n('past') === 2, '열면 줄이 빠지고 콘앱 칩 · 알림 · 지난 기록 다시', e.text('[data-gb-said]'));
    e.click('[data-gb-no="db/cone/CW2"]'); await until(() => !e.$(row('CW2')));
    ok(e.db.at('db_req/cone/CW2/st') === 'no' && /거부/.test(e.text('[data-gb-said]')), '거부');
    const k = e.n('reqList'); await e.tick(30000); ok(e.n('reqList') === k + 1, '[열기] 뒤 30초 다시 보기');
    e.w.__off = 11 * 60e3; await e.tick(30000); await e.tick(30000); ok(e.n('reqList') === k + 1, '10분이 지나면 멈춘다', e.n('reqList') - k);
    ok(!e.errs.length, '화면 오류 없음', e.errs); e.end();
  });

  await part('[4] 409·답 없음 — 다시 읽어 실제 상태를 보인다', async () => {
    const e = await world(); await e.ready();
    e.db.set('db_req/cone/CW1', req('cone', '', 'aaaa11110001', T0 - 60e3));   // 그새 폰이 다시 요청
    let k = e.n('reqList'); e.click(okBtn('CW1')); await until(() => e.$('[data-gb-said]'));
    if (!e.$(row('CW1')) && e.$('[data-gb-fold="more"]')) { e.click('[data-gb-fold="more"]'); await wait(50); }   // 새 요청은 가장 늦은 것이라 [더보기] 안에 있다
    ok(e.n('reqList') === k + 1 && /바뀌었습니다/.test(e.text('[data-gb-said]')) && !!e.$(row('CW1')) && !e.db.at('db_allow/CW1'), '409 — 다시 읽고 창구가 준 까닭 · 열리지 않음', e.text('[data-gb-said]'));
    e.hook = (b, go) => (b.op === 'approve' ? go().then(() => ({ ok: false, noAnswer: true, why: '창구 응답 없음' })) : null);
    e.click(okBtn('CW2')); await until(() => !e.$(row('CW2')));
    ok(/창구 답은 없었지만 다시 읽어 보니 됐습니다/.test(e.text('[data-gb-said]')) && !!e.$('[data-gb-cone="CW2"]'), '답은 없었지만 열린 것 — «됐습니다»', e.text('[data-gb-said]'));
    e.hook = (b) => (b.op === 'approve' ? Promise.resolve({ ok: false, why: '창구 응답 없음' }) : null);
    e.click(okBtn('CW3')); await until(() => /응답 없음/.test(e.text('[data-gb-said]')));
    ok(/응답 없음/.test(e.text('[data-gb-said]')) && !!e.$(row('CW3')) && !/됐습니다/.test(e.text('[data-gb-said]')), '답도 없고 안 열렸으면 까닭 · 줄은 남음');
    e.hook = (b) => (b.op === 'approve' || b.op === 'reqList' ? Promise.resolve({ ok: false, why: '창구 응답 없음' }) : null);
    e.click(okBtn('CW3')); await until(() => e.$('[data-gb-fail]'));
    ok(!!e.$('[data-gb-fail]') && !e.$('[data-gb-tallyn]') && !NONE.test(e.text('[data-gb]')), '다시 읽기도 안 되면 못 읽음 판'); e.end();
  });

  await part('[5] 저절로 다시 읽기 실패 · 늦게 온 목록', async () => {
    const e = await world(); await e.ready(); e.click(okBtn('CW1')); await until(() => !e.$(row('CW1')));
    e.hook = (b) => (b.op === 'reqList' ? Promise.resolve({ ok: false, why: '창구 응답 없음' }) : null);
    await e.tick(30000); await until(() => e.$('[data-gb-stale]'));
    ok(!e.$('[data-gb-fail]') && !!e.$(row('CW2')) && /다시 읽지 못했습니다/.test(e.text('[data-gb-stale]')), '앞 목록을 두고 «다시 읽지 못했습니다» 한 줄', e.text('[data-gb]').slice(0, 200));
    e.hook = null; await e.tick(30000); await until(() => !e.$('[data-gb-stale]')); ok(!e.$('[data-gb-stale]'), '다음 읽기가 되면 그 줄이 사라짐');
    //  늦은 목록 — 30초 읽기의 답을 붙잡아 두고 그 사이에 CW2 를 연다
    let release; const held = new Promise((r) => { release = r; }); let once = true;
    e.hook = (b, go) => { if (b.op === 'reqList' && once) { once = false; const old = go(); return held.then(() => old); } return null; };
    await e.tick(30000);
    e.click(okBtn('CW2')); await until(() => !e.$(row('CW2')));
    const k = e.n('reqList'); release(); await wait(400);
    ok(!e.$(row('CW2')) && !!e.$('[data-gb-cone="CW2"]'), '늦게 온 옛 목록이 연 줄을 되살리지 않는다');
    ok(e.n('reqList') === k + 1, '버린 뒤 다시 읽는다', e.n('reqList') - k); e.end();
  });

  await part('[6] 콘앱 칩 판 — 두 번 눌러야 막기 · 약속 위반 · 새 18시간 · 시간 끝', async () => {
    const e = await world(); await e.ready();
    e.click('[data-gb-cone="CL1"]'); await until(() => e.$('[data-gb-cut]'));
    ok(/dddd 4444 0004/i.test(e.text('[data-owner-sheet]')) && /BBBB/.test(e.text('[data-owner-sheet]')) && /닫히는 때/.test(e.text('[data-owner-sheet]')), '판 — 기기인식번호 전체 · 자주 연 배 · 닫히는 때', e.text('[data-owner-sheet]'));
    e.click('[data-gb-cut]'); e.click('[data-gb-cut]'); await wait(200);
    ok(e.n('approve') === 0 && /한 번 더 누르기/.test(e.text('[data-gb-cut]')), '한 번(빠른 두 번 손가락)으로는 안 막힘', e.calls);
    // 새 창구 줄에서는 [지금부터 18시간 새로] 대신 «닫히는 때 바꾸기» 상자의 18시간을 고른다(옛 창구의 단추는 smoke_conetermgate 가 본다)
    const before = e.db.at('db_allow/CL1/appExp/cone'); e.click('[data-gu-pick="h18"]'); await wait(50); e.click('[data-gu-go]'); await until(() => e.db.at('db_allow/CL1/appExp/cone') > before);
    const rn = e.calls.find((c) => c.op === 'approve'), after = e.db.at('db_allow/CL1/appExp/cone');
    ok(!e.$('[data-gb-renew]') && rn.act === 'set' && rn.until === after && after > before && /18시간/.test(e.text('[data-owner-sheet]')), '새 18시간 — 닫히는 때를 지금 + 18시간으로', [rn, before, after]);
    await wait(200); await e.press2('[data-gb-cutrule]'); await until(() => !e.$('[data-gb-cone="CL1"]'));
    const cut = e.calls.filter((c) => c.op === 'approve').pop();
    ok(cut.act === 'revoke' && cut.why === 'promise' && !e.db.at('db_allow/CL1') && !e.$('[data-owner-sheet]') && /약속 위반으로 막았습니다/.test(e.text('[data-gb-said]')), '두 번 눌러 약속 위반으로 막기 — why promise · 판 닫힘', cut);
    e.click('[data-gb-cone="CDUO"]'); await until(() => e.$('[data-gb-cut]'));
    e.w.__off = 19 * H; await e.tick(60000);
    ok(!!e.$('[data-gb-dead]') && /시간이 끝났습니다/.test(e.text('[data-gb-dead]')) && !e.$('[data-gb-cut]') && !e.$('[data-gb-renew]'), '판을 보는 동안 끝나면 단추 대신 «시간이 끝났습니다»', e.text('[data-owner-sheet]'));
    ok(!e.$('[data-gb-cone="CDUO"]'), '끝난 칩은 다시 읽지 않아도 빠짐'); e.end();
  });

  await part('[6b] 약속 위반으로 막기 — 한 번 눌렀을 때 그때의 요청서(02a 87번) · 모르는 것은 지어내지 않는다', async () => {
    const tree = fixture(); tree.db_req.cone.CL1.memo = '야간 근무입니다'; delete tree.db_req.tally.TL2; tree.db_allow.TL2.n = '을순';
    const e = await world({ tree }); await e.ready();
    const ref = () => e.text('[data-gb-reqref]');
    e.click('[data-gb-cone="CL1"]'); await until(() => e.$('[data-gb-cutrule]'));
    ok(!e.$('[data-gb-reqref]'), '누르기 전에는 안 보임');
    e.click('[data-gb-cutrule]'); await until(() => e.$('[data-gb-reqref]'));
    ok(/그때의 사용 요청서/.test(ref()) && /보낸 때 01-20 00:00/.test(ref()) && /야간 근무입니다/.test(ref()) && e.n('approve') === 0, '콘앱 — 보낸 때 · 남긴 말, 아직 안 막힘', ref());
    e.click('[data-gb-cut]'); await wait(80); ok(!e.$('[data-gb-reqref]'), '다른 단추를 누르면 사라짐'); e.click('[data-owner-sheet-close]'); await wait(100);
    e.click('[data-gb-cone="CDUO"]'); await until(() => e.$('[data-gb-cutrule]')); e.click('[data-gb-cutrule]'); await until(() => e.$('[data-gb-reqref]'));
    ok(/남긴 말 없음/.test(ref()), '남긴 말이 없으면 «남긴 말 없음»', ref()); e.click('[data-owner-sheet-close]'); await wait(100);
    e.click('[data-gb-tally="u/TL2"]'); await until(() => e.$('[data-gb-cutrule]')); e.click('[data-gb-cutrule]'); await until(() => e.$('[data-gb-reqref]'));
    ok(/요청서를 찾지 못했습니다/.test(ref()) && !/보낸 때|남긴 말/.test(ref()), '요청서가 없는 폰 — 때·말을 지어내지 않음', ref()); e.end();
    const f = await world({ tree: fixtureAuto(), mountIt: false });
    f.seed('use_req_log', { tally: { 을순: { d1: { t: 'req', res: 'ok', at: T0 - 70 * H, doneAt: T0 - 69 * H, memo: '옛 요청서', promise: true } } } });
    await f.mount(); await f.ready();
    f.click('[data-gb-tally="u/TL2"]'); await until(() => f.$('[data-gb-cutrule]')); f.click('[data-gb-cutrule]'); await until(() => f.$('[data-gb-reqref]'));
    ok(/옛 요청서/.test(f.text('[data-gb-reqref]')), '요청 칸이 없으면 옛 화면이 보던 요청 기록에서', f.text('[data-gb-reqref]')); f.end();
  });

  await part('[6c] 약속 위반으로 못 막았으면 그렇게 말한다 — 창구 기록의 막은 줄이 promise 일 때만 됐다', async () => {
    const other = (e, uid, app = 'cone', why) => { const r = e.db.at(`db_req/${app}/${uid}`) || {}; return e.w.__GM_ADMIT_LOCAL__({ op: 'approve', app, uid, act: 'revoke', at: r.at || 0, st: r.st || '', ...(why ? { why } : {}) }); };
    const said = (e) => e.text('[data-gb-said]');
    const run = async (name, { first, hook, want, not }) => {
      const e = await world(); await e.ready();
      e.click('[data-gb-cone="CL1"]'); await until(() => e.$('[data-gb-cutrule]'));
      if (first) await first(e);
      if (hook) e.hook = hook;
      await e.press2('[data-gb-cutrule]'); await until(() => e.$('[data-gb-said]')); await wait(150);
      ok(want.test(said(e)) && !(not && not.test(said(e))), name, said(e)); e.end();
    };
    const no = /약속 위반으로 막았습니다|창구 답은 없었지만/;
    await run('다른 화면이 먼저 그냥 막음(409)', { first: (e) => other(e, 'CL1'), want: /이미 막혀 있었습니다\. 약속 위반으로는 적히지 않았습니다/, not: no });
    await run('다른 화면이 먼저 약속 위반으로 막음', { first: (e) => other(e, 'CL1', 'cone', 'promise'), want: /다시 읽어 보니 됐습니다\. .*약속 위반으로 막았습니다/, not: /창구 답은 없었지만/ });
    await run('그새 시간이 끝남(막은 줄 없음)', { first: (e) => { e.db.set('db_allow/CL1/appExp/cone', T0 - 1000); e.db.set('db_allow/CL1/exp', T0 - 1000); }, want: /이미 닫혀 있습니다\. 약속 위반으로는 적히지 않았습니다/, not: no });
    await run('막혔는데 기록을 못 읽음', { first: (e) => other(e, 'CL1'), hook: (b) => (b.op === 'past' ? Promise.resolve({ ok: false, why: '창구 응답 없음' }) : null), want: /못 읽어 약속 위반으로 적혔는지 모릅니다/, not: no });
    await run('답은 없었지만 약속 위반으로 막힘', { hook: (b, go) => (b.op === 'approve' ? go().then(() => ({ ok: false, noAnswer: true, why: '창구 응답 없음' })) : null), want: /창구 답은 없었지만 다시 읽어 보니 됐습니다\. .*약속 위반으로 막았습니다/ });
    //  [둘 다 막기] — 한쪽을 다른 화면이 먼저 막았으면 «둘 다 막았습니다»라고 하지 않는다
    const e = await world(); await e.ready(); e.click('[data-gb-tally="n/갑돌"]'); await until(() => e.$('[data-gb-cutboth]'));
    await other(e, 'CDUO'); await e.press2('[data-gb-cutboth]'); await until(() => e.$('[data-gb-said]')); await wait(200);
    ok(/콘앱 이미 닫혀 있습니다/.test(said(e)) && /검수앱 막았습니다|검수앱 됐습니다/.test(said(e)) && !/둘 다 막았습니다/.test(said(e)), '[둘 다 막기] — 먼저 막힌 쪽은 사실대로', said(e)); e.end();
  });

  await part('[7] 검수앱 칩 판 — 이 폰 막기 · 둘 다 막기 · 안 들어옴 · 인원 관리', async () => {
    const e = await world(); await e.ready();
    const chips = e.$$('[data-gb-tally]').map((x) => `${x.getAttribute('data-gb-tone')}:${x.textContent}`);
    ok(chips.length === 2 && chips.some((c) => /^in:갑돌오늘 09:00/.test(c)) && chips.some((c) => /^out:을순안 들어옴/.test(c)), '칩 — 들어온 초록 · 안 들어온 노랑', chips);
    e.click('[data-gb-tally="u/TL2"]'); await until(() => e.$('[data-gb-cut]'));
    ok(/앱을 다시 열어 달라고 본인에게 알려 주십시오/.test(e.text('[data-owner-sheet]')) && !e.$('[data-gb-cutboth]'), '안 들어옴 안내 · 콘앱 없으면 [둘 다] 없음');
    e.click('[data-gb-tostaff]'); await until(() => e.$('[data-gate-sheet="을순"]'));
    ok(e.$('[data-owner-root]').getAttribute('data-owner-tab') === 'staff' && e.text('[data-gate-toggle]') === '이름 막기' && /폰 1대/.test(e.text('[data-gate-sheet]')), '[인원 관리에서 보기] — 사람 판 [이름 막기] · 폰 1대', e.text('[data-gate-sheet]'));
    e.click('[data-gate-sheet-close]'); await until(() => e.$('[data-staff-phone]'));
    const ph = Object.fromEntries(e.$$('[data-staff-row]').map((r) => [r.getAttribute('data-staff-row'), r.querySelector('[data-staff-phone]') ? r.querySelector('[data-staff-phone]').textContent : '']));
    ok(ph.갑돌 === '폰 1대' && ph.정대 === '자기 폰 승인 없음' && ph[OWNER] === '', '인원 관리 줄 — 폰 N대 · 자기 폰 승인 없음 · 소유자 빈 값', ph);
    e.click('[data-owner-tabbtn="gate"]'); await e.ready(); await wait(150);
    e.click('[data-gb-tally="n/갑돌"]'); await until(() => e.$('[data-gb-cutboth]'));
    ok(/콘앱도 열려 있습니다/.test(e.text('[data-owner-sheet]')), '콘앱도 열려 있음');
    e.click('[data-gb-cutboth]'); await wait(100); ok(e.n('approve') === 0, '[둘 다 막기]도 한 번으로는 안 됨');
    await wait(400); e.click('[data-gb-cutboth]'); await until(() => !e.db.at('db_allow/TL1') && !e.db.at('db_allow/CDUO'));
    await wait(200);
    ok(e.n('approve', 'revoke') === 2 && !e.db.at('db_allow/TL1') && !e.db.at('db_allow/CDUO') && !e.$('[data-gb-tally="n/갑돌"]') && !e.$('[data-gb-cone="CDUO"]'), '두 앱 모두 막힘', e.calls.filter((c) => c.op === 'approve'));
    e.end();
    const f = await world({ hook: (b) => (b.op === 'reqList' ? Promise.resolve({ ok: false, why: 'x' }) : null) });
    await until(() => f.$('[data-gb-fail]')); f.click('[data-owner-tabbtn="staff"]'); await until(() => f.$('[data-staff-row]')); await wait(150);
    ok(!f.$('[data-staff-phone]'), '창구를 못 읽었으면 인원 관리에 표시를 안 붙인다'); f.end();
  });

  await part('[8] 이름만 막힌 사람 — 옛 함수로 열기·거부', async () => {
    const e = await world(); await e.ready();
    ok(/이름 막힘 · 12시간 기다림/.test(e.text('[data-gb-wait="name/막힌이"]')), '이름 막힘 줄이 섞여 오래 기다린 차례', e.text('[data-gb-wait="name/막힌이"]'));
    e.click('[data-gb-waitopen="name/막힌이"]'); await until(() => e.$('[data-gb-row="직책"]'));
    ok(/직책검수$/.test(e.text('[data-gb-row="직책"]')) && /약속꾸준히 사용 약속함$/.test(e.text('[data-gb-row="약속"]')), '판 — 직책 · 약속함(02a 49번)', e.text('[data-owner-sheet]'));
    e.click('[data-owner-sheet-close]'); await wait(100);
    e.click('[data-gb-ok="name/막힌이"]'); await until(() => !e.$('[data-gb-wait="name/막힌이"]'));
    ok(e.at('staffOff/막힌이') === null && e.n('approve') === 0 && /승인했습니다/.test(e.text('[data-gb-said]')), '[열기] — 이름을 열고 창구 approve 는 안 부름', e.text('[data-gb-said]'));
    e.click('[data-gb-no="name/막둘"]'); await until(() => (e.at('use_req/tally/막둘') || {}).st === 'no'); await wait(100);
    ok(e.at('use_req/tally/막둘').st === 'no' && /거부했습니다/.test(e.text('[data-gb-said]')) && !e.$('[data-gb-wait="name/막둘"]') && e.n('approve') === 0, '[거부] — use_req 거부'); e.end();
  });

  await part('[9] 공용 PC · 내 기기', async () => {
    const e = await world(); await e.ready();
    ok(/공용 PC 1대/.test(e.text('[data-gb]')) && !!e.$('[data-gb-pc="TPC"]') && !e.$('[data-google-owner]'), '공용 PC 칸 · 구글에 들어와 있으면 초록 줄은 접음');
    e.click('[data-gb-pc="TPC"]'); await until(() => e.$('[data-gb-cut]')); await e.press2('[data-gb-cut]'); await until(() => !e.$('[data-gb-pc]'));
    ok(!e.db.at('db_allow/TPC') && !/공용 PC \d대/.test(e.text('[data-gb]')), '공용 PC 막기 · 없으면 칸을 안 그림');
    e.click('[data-gb-mine]'); await until(() => e.$(`[data-gb-owner="${OTHERUID}"]`)); await until(() => e.$('[data-google-out]'));
    ok(!e.$(`[data-gb-unowner="${MYUID}"]`) && !!e.$(`[data-gb-unowner="${OTHERUID}"]`) && /지금 쓰는 기기/.test(e.text(`[data-gb-owner="${MYUID}"]`)) && !!e.$('[data-google-out]'), '지금 쓰는 기기에는 거두기 없음 · [구글에서 나가기]는 여기');
    const k = e.n('reqList'); await e.press2(`[data-gb-unowner="${OTHERUID}"]`); await until(() => !e.db.at(`db_allow/${OTHERUID}`)); await wait(150);
    const u = e.calls.find((c) => c.act === 'unowner');
    ok(u && u.uid === OTHERUID && !e.db.at(`db_allow/${OTHERUID}`) && e.n('reqList') > k && !e.$(`[data-gb-owner="${OTHERUID}"]`), '소유자 묶음 거두기 — unowner · 목록 다시', u); e.end();
    const f = await world({ google: false }); await f.ready(); await wait(100);
    ok(!!f.$('[data-google-in]'), '구글에 안 들어왔으면 들어가기를 보인다'); f.end();
    const g = await world({ mountIt: false }); g.w.__SMOKE_UID = ''; await g.mount(); await g.ready();
    g.click('[data-gb-mine]'); await until(() => g.$(`[data-gb-owner="${OTHERUID}"]`));
    ok(!g.$('[data-gb-unowner]'), '지금 기기를 알 수 없으면 거두기를 두지 않는다'); g.end();
  });

  await part('[10] QR — 다섯 답과 못 읽음', async () => {
    const h = (d) => `#/owner/cone/${d}`;
    const e = await world({ hash: h('cccc33330003') }); await e.ready(); await wait(100);
    ok(e.$$('[data-gb-wait]')[0].getAttribute('data-gb-wait') === 'db/cone/CW3', '기다림 — 그 줄이 맨 위');
    e.click(okBtn('CW3')); await until(() => !e.$(row('CW3'))); await wait(50);
    ok(e.w.location.hash === '#/owner', '처리한 뒤 주소 정리', e.w.location.hash);
    const answers = [['dddd44440004', /이미 열려 있습니다\. .*닫힙니다/], ['nnnn55550005', /거부한 폰입니다/], ['xxxx66660006', /막은 폰입니다/], ['zzzz12345678', /아직 요청을 보내지 않았습니다/]];
    for (const [d, re] of answers) { e.w.location.hash = h(d); await until(() => re.test(e.text('[data-gb-qr]'))); await wait(60); ok(re.test(e.text('[data-gb-qr]')) && e.w.location.hash === '#/owner', `${d.slice(0, 4)} — ${e.text('[data-gb-qr]')}`); }
    e.end();
    const f = await world({ hash: h('cccc33330003'), hook: (b) => (b.op === 'reqList' ? Promise.resolve({ ok: false, why: 'x' }) : null) });
    await until(() => f.$('[data-gb-qr]'));
    ok(/목록을 못 읽어/.test(f.text('[data-gb-qr]')) && f.w.location.hash === h('cccc33330003'), '못 읽음 — 까닭 · 주소는 두어 다시 읽기 때 답한다');
    f.hook = null; f.click('[data-gb-retry]'); await until(() => f.$('[data-gb-tallyn]')); await wait(100);
    ok(f.$$('[data-gb-wait]')[0].getAttribute('data-gb-wait') === 'db/cone/CW3' && !f.$('[data-gb-qr]'), '다시 읽으면 그 줄이 맨 위'); f.end();
  });

  await part('[11] 끝난 기록', async () => {
    const e = await world(); await e.ready(); await wait(150);
    ok(/끝난 기록 2건/.test(e.text('[data-gb-ended]')), '단추의 건수', e.text('[data-gb-ended]'));
    e.click('[data-gb-ended]'); await until(() => e.$('[data-gb-endedpanel]'));
    ok(e.$$('[data-gb-endrow]').length === 2 && /1월 · 출입증 2건/.test(e.text('[data-gb-endedpanel]')) && /지우지 않습니다/.test(e.text('[data-gb-endedpanel]')), '달마다 · 출입증 줄');
    e.click(e.$$('[data-gb-endrow]')[0]); await until(() => e.$('[data-gb-counts]'));
    ok(/요청 1 · 승인 \d · 거부 \d · 막음 \d/.test(e.text('[data-gb-counts]')), '이름을 누르면 횟수', e.text('[data-gb-counts]'));
    ok(!/200건만/.test(e.text('[data-gb-endedpanel]'))); e.end();
    const f = await world({ hook: (b, go) => (b.op === 'past' ? go().then((j) => ({ ...j, cut: true })) : null) }); await f.ready(); await wait(100); f.click('[data-gb-ended]'); await until(() => f.$('[data-gb-endedpanel]'));
    ok(/끝난 기록은 최근 200건만 보입니다/.test(f.text('[data-gb-endedpanel]')), 'cut — 200건 안내'); f.end();
    const g = await world({ hook: (b) => (b.op === 'past' ? Promise.resolve({ ok: false, why: '창구 응답 없음' }) : null) }); await g.ready(); await wait(150);
    ok(/끝난 기록 — 못 읽음/.test(g.text('[data-gb-ended]')), '지난 기록만 못 읽어도 «못 읽음»(0건이라 하지 않음)'); g.end();
  });

  await part('[12] 👑 — 3분 · 돌아올 때 · 누른 뒤', async () => {
    const e = await world({ mountIt: false });
    const props = { on: false, useTree: USE_REQ(), useErr: '', staffOff: { 막힌이: true, 막둘: true }, owner: OWNER, deleted: {} };
    const val = () => JSON.parse(e.text('#crown'));
    e.P.mountCrown(props); await wait(150); await e.tick(180000);
    ok(e.calls.length === 0 && val().n === null && !val().err, '꺼진 기기는 창구를 부르지 않는다');
    e.P.mountCrown({ ...props, on: true }); await until(() => val().n !== null);
    ok(val().n === 6 && e.n('waitN') === 1, '창구 4 + 이름 2 = 6', val());
    await e.tick(180000); ok(e.n('waitN') === 2, '3분마다');
    await wait(1100); e.w.document.dispatchEvent(new e.w.Event('visibilitychange')); e.w.dispatchEvent(new e.w.Event('focus')); await wait(100);
    ok(e.n('waitN') === 3, '돌아오면 바로(겹친 소식은 한 번)', e.n('waitN'));
    Object.defineProperty(e.w.document, 'visibilityState', { value: 'hidden', configurable: true }); await e.tick(180000);
    ok(e.n('waitN') === 3, '안 보이면 묻지 않는다');
    delete e.w.document.visibilityState;
    e.w.dispatchEvent(new e.w.Event('t1-gate-changed')); await wait(100); ok(e.n('waitN') === 4, '열기·막기 뒤 바로');
    e.hook = (b) => (b.op === 'waitN' ? Promise.resolve({ ok: false, why: '창구 응답 없음' }) : null);
    await e.tick(180000); ok(val().n === null && /응답 없음/.test(val().err), '못 읽으면 «!»', val());
    e.P.mountCrown({ ...props, on: true, useErr: '구독 실패' }); await wait(80); ok(val().err === '구독 실패', '이름 요청 구독 실패도 «!»');
    e.P.unmountCrown(); e.end();
  });

  await part('[13] 연결 구조', async () => {
    const app = rd('src/App.jsx'), op = rd('src/pages/OwnerPage.jsx'), bs = rd('build.sh');
    ok(/useGateNew\(\)/.test(app) && /useGateCrown\(\{ on: gateNew && isOwnerName\(inspector\)/.test(app) && /gateNew \? (?:\(gateCrown\.n|gateCrown)/.test(app), 'App — 👑 는 소유자이고 새 장을 고른 기기에서만 새 방식');
    ok(/smoke_gate571\.cjs/.test(bs) && /smoke_gateboard571\.cjs/.test(bs), 'build.sh 에 연막 둘');
    ok(/GateBoard/.test(op) && /useGateNew/.test(op), '관리앱 «출입»에 이음');
  });

  console.log(`\n${bad ? '⛔' : '✅'} 5.71 «출입» 새 장 화면 연막 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('⛔ 연막검사 실행 실패', e); process.exit(1); });
