// 역할: 관리앱 «출입» 칩과 «활동»이 서로 다른 말을 하던 것(총괄 지시 #16~#18, 2026-12-25) 연막검사 — 판정 ownerGate(사람의 마지막 사용·공용 PC 가르기)와 실소스 화면.
//   화면 틀(가짜 DB·진짜 창구 admit.js·jsdom)은 smoke_gateboard571 과 같다. 이름·번호는 모두 지어낸 것이고 바깥으로 나가지 않는다. 실행 — TZ=Asia/Seoul node tools/smoke_gateact57502.cjs <repoRoot>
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
    env.tick = async (ms) => { for (const v of [...ivs.values()]) if (v.ms === ms) v.f(); await wait(120); };
    env.press2 = async (sel) => { env.click(sel); await wait(450); env.click(sel); await wait(200); };
    env.mount = async () => { P.mount({ inspector: OWNER, inspectors: {}, extraStaff: {}, deletedStaff: {} }); await wait(60); };
    env.ready = () => until(() => env.$('[data-gb]') && !env.$('[data-gb-loading]') && env.n('past') > 0);
    env.end = () => { P.unmount(); setTimeout(() => w.close(), 1500); };
    if (mountIt) await env.mount();
    return env;
  }
  const part = async (name, fn) => { console.log(name); try { await fn(); } catch (e) { ok(false, '이 묶음이 끝까지 돌지 못함', String(e && e.stack).slice(0, 500)); } };
  const M1 = 60e3;
  const act = (who, at, type = 'view', o = {}) => ({ who, at, type, ...o });

  await part('[1] 판정', async () => {
    const out = await esb.build({ entryPoints: [path.join(ROOT, 'src/ownerGate.js')], bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'error', loader: LD });
    const m = { exports: {} }; new Function('module', 'exports', 'require', out.outputFiles[0].text)(m, m.exports, require);
    const G = m.exports, now = T0, O = now - 2 * DAY;
    const ph = (uid, name, o = {}) => ({ uid, app: 'tally', name, dev: `d${uid}`, st: 'ok', at: O - H, openAt: O, seenAt: 0, passed: true, exp: 0, logNames: [name], same: true, ...o });
    const src = (rows, acts, o = {}) => ({ list: { ok: true, rows }, past: { ok: true, months: [] }, actRows: acts, actErr: '', now, owner: OWNER, hidden: ['클로드'], deleted: { 퇴사이: { name: '퇴사이', deletedAt: O } }, staffOff: {}, ...o });
    const chip = (s, name) => G.tallyChips(s).chips.find((c) => c.name === name);
    const users = (s) => G.pcUsers(s);
    const one = (p, at, o) => chip(src([p], [act(p.name, at)], o), p.name);
    ok(typeof G.pcUsers === 'function' && typeof G.personUse === 'function', '판정 함수 pcUsers·personUse 가 있다');
    let c = one(ph('A', '갑돌'), now - 30 * M1);
    ok(c.when === '오늘 09:30 공용 PC' && c.use.kind === 'pc', '폰이 들어온 적 없음 → «오늘 09:30 공용 PC»', c.when);
    c = one(ph('A', '갑돌', { seenAt: now - 30 * M1 }), O - 3 * H);
    ok(c.use.kind === 'pc' && c.when !== '안 들어옴', '폰을 열기 전의 사용 → 공용 PC', c.use);
    ok(c.when === '오늘 09:30', '폰이 그 뒤에 들어왔으면 칩은 들어온 때', c.when);
    c = one(ph('A', '갑돌', { seenAt: now - 60 * M1 }), now - 57 * M1);
    ok(c.use.kind === 'phone', '들어온 때와 맞으면 폰', c.use);
    c = one(ph('A', '갑돌', { seenAt: now - 5 * H }), now - 30 * M1);
    ok(c.use.kind === '' && c.when === '오늘 09:30', '들어온 때보다 한참 늦으면 시각만', c);
    c = one(ph('A', '갑돌', { seenAt: now - H }), now - 9 * H);
    ok(c.use.kind === '', '연 뒤·들어온 때보다 훨씬 앞 → 가를 수 없음', c.use);
    const gone = { uid: 'Z', app: 'tally', name: '갑돌', dev: 'dz', st: 'revoked', at: O - H, doneAt: now - 10 * M1, openAt: 0, passed: false };
    c = chip(src([ph('A', '갑돌'), gone], [act('갑돌', now - 30 * M1)]), '갑돌');
    ok(c.use.kind === '' && c.when === '오늘 09:30', '그때 열려 있었을 수 있는 막힌 출입증(목록)이 있으면 단정하지 않는다', c.use);
    c = one(ph('A', '갑돌'), now - 30 * M1, { past: { ok: true, months: [{ rows: [{ uid: 'Y', app: 'tally', name: '갑돌', act: 'revoke', openAt: O, at: now - 10 * M1 }] }] } });
    ok(c.use.kind === '', '창구 기록(past)의 끝난 출입증도 같다', c.use);
    c = one(ph('A', '갑돌'), now - 30 * M1, { past: null });
    ok(c.use.kind === '', '지난 기록을 못 읽었으면 공용 PC 라 하지 않는다', c.use);
    const s = src([], [act('정대', now - 3 * H, 'login'), act('정대', now - H, 'push'), act('정대', now - 2 * H, 'logout', { via: 'idle' }), act('병수', now - 9 * H, 'work', { last: now - 4 * H }),
      act(OWNER, now - M1), act('클로드', now - M1), act('솜이폰', now - M1), act('오래', now - 8 * DAY), act('퇴사이', now - 5 * H, 'lookup'), { at: now, type: 'view' }, null]);
    const u = users(s);
    ok(u.state === 'ok' && JSON.stringify(u.list.map((x) => x.name)) === '["정대","병수","퇴사이"]', '열린 폰 없는 사람 — 늦게 쓴 차례 · 소유자·클로드·솜이·8일 전은 뺀다', u.list.map((x) => x.name));
    ok(u.list[0] && u.list[0].when === '오늘 07:00', '알림 기록(push)·저절로 나감(idle)은 «쓴 때»가 아니다', u.list[0]);
    ok(u.list[1] && u.list[1].when === '오늘 06:00', '한 일은 마지막 때(last)', u.list[1]);
    ok(u.list[2] && u.list[2].retired === true, '퇴사자가 썼으면 표시해 보인다', u.list[2]);
    ok(!users(src([ph('A', '정대')], [act('정대', now - H)])).list.length, '열린 폰이 있는 사람은 그 줄에 없다');
    ok(G.tallyChips(src([], [act('정대', now)])).n === 0, '칩 수에 섞지 않는다');
    for (const [rows, err, st, text] of [[null, '', 'loading', '읽는 중…'], [null, '시간 초과', 'fail', '활동을 못 읽었습니다']]) {
      const x = src([ph('A', '갑돌')], rows, { actErr: err }), p = G.personUse('갑돌', x);
      ok(users(x).state === st && p.state === st && p.text === text && chip(x, '갑돌').when === (st === 'fail' ? '폰 안 들어옴' : '안 들어옴'), `${st} — «${text}», 칩은 폰 이야기(못 읽었으면 «폰 안 들어옴»)`, p);
    }
    ok(G.personUse('갑돌', src([], [])).text === '최근 7일 기록 없음', '읽었는데 없음은 따로 말한다');
    const keep = src([ph('A', '갑돌')], [act('갑돌', now - H)], { actErr: '다시 못 읽음' });
    ok(users(keep).state === 'ok' && users(keep).stale === true, '앞서 읽은 것이 있고 다시 못 읽으면 앞 것을 쓰고 알린다');
    const inp = JSON.stringify(keep); G.tallyChips(keep); G.pcUsers(keep);
    ok(JSON.stringify(keep) === inp, '자료를 바꾸지 않는다');
  });

  await part('[1-2] 돌려보냄 1 — 검수가 잡은 것', async () => {
    const out = await esb.build({ entryPoints: [path.join(ROOT, 'src/ownerGate.js')], bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'error', loader: LD });
    const m = { exports: {} }; new Function('module', 'exports', 'require', out.outputFiles[0].text)(m, m.exports, require);
    const G = m.exports, now = T0, O = now - 2 * DAY;
    const ph = (uid, name, o = {}) => ({ uid, app: 'tally', name, dev: `d${uid}`, st: 'ok', at: O - H, openAt: O, seenAt: 0, passed: true, exp: 0, logNames: [name], same: true, ...o });
    const src = (rows, acts, past = []) => ({ list: { ok: true, rows }, past: { ok: true, months: [{ rows: past }] }, actRows: acts, actErr: '', now, owner: OWNER, hidden: [], deleted: {}, staffOff: {} });
    //  폰으로 쓰던 사람의 폰을 막은 직후
    const cutRow = { uid: 'A', app: 'tally', name: '갑돌', dev: 'dA', st: 'revoked', at: O - H, doneAt: now - M1, openAt: 0, passed: false };
    const cutLine = { uid: 'A', app: 'tally', name: '갑돌', act: 'revoke', openAt: O, at: now - M1 };
    for (const [label, rows, past] of [['목록·창구 기록 둘 다', [cutRow], [cutLine]], ['창구 기록이 아직 옛것', [cutRow], []], ['목록에 줄이 없음', [], [cutLine]]]) {
      const u = G.pcUsers(src(rows, [act('갑돌', now - 17 * M1)], past)).list;
      ok(u.length === 1 && u[0].kind !== 'pc', `막은 직후(${label}) — 공용 PC 로 가르지 않는다`, u);
    }
    //  폰 두 대 · 하나만 들어옴 — 칩의 때는 늦은 쪽
    const two = (seen, used) => G.tallyChips(src([ph('A', '을순', { seenAt: seen }), ph('B', '을순')], [act('을순', used)])).chips[0].when;
    ok(two(now - 52 * M1, now - 173 * M1) === '오늘 09:08', '들어온 때(09:08)가 쓴 때(07:07)보다 늦으면 들어온 때', two(now - 52 * M1, now - 173 * M1));
    ok(two(now - 173 * M1, now - 52 * M1) === '오늘 09:08', '쓴 때가 더 늦으면 쓴 때', two(now - 173 * M1, now - 52 * M1));
    //  이름 다름 폰
    const diff = src([ph('A', '갑돌', { same: false, logNames: ['병수'] })], [act('갑돌', now - 30 * M1)]);
    const c = G.tallyChips(diff).chips[0];
    ok(c.when === '안 들어옴' && !/공용 PC/.test(c.when), '이름 다름 폰의 칩 — 그 이름 사람의 공용 PC 사용을 붙이지 않는다', c.when);
    ok(c.use.at > 0, '판의 «사람» 칸에는 그 이름의 쓴 때가 그대로 있다', c.use);
  });

  const tree = () => logs([act(OWNER, T0 - M1), act('갑돌', T0 - H + 3 * M1), act('을순', T0 - 30 * M1, 'login'), act('정대', T0 - 3 * H, 'login'), act('퇴사이', T0 - 26 * H), act('무명', T0 - 4 * H)]);
  //  «무명» 은 막힌 지난 출입증이 있어 가를 수 없는 사람
  const fixtureGone = () => { const t = fixture(); t.db_req.tally.TGONE = req('tally', '무명', 'gggg00000009', T0 - 3 * DAY, { st: 'revoked', doneAt: T0 - H }); return t; };
  const open = async (o = {}) => {
    const e = await world({ mountIt: false, tree: fixtureGone(), ...o });
    e.seed('activity_log', tree());
    e.P.mount({ inspector: OWNER, inspectors: {}, extraStaff: {}, deletedStaff: { 퇴사이: { name: '퇴사이', deletedAt: T0 - 9 * DAY } } });
    await e.ready(); await wait(150);
    return e;
  };
  await part('[2] 화면', async () => {
    const e = await open();
    await until(() => e.$('[data-gb-pcusers]'));
    const chipText = (nm) => e.text(`[data-gb-tally="n/${nm}"]`) || e.$$('[data-gb-tally]').map((x) => x.textContent).find((t) => t.startsWith(nm)) || '';
    ok(chipText('을순').includes('오늘 09:30 공용 PC') && !chipText('을순').includes('안 들어옴'), '을순 칩 — «오늘 09:30 공용 PC»', chipText('을순'));
    const line = e.text('[data-gb-pcusers]');
    ok(/공용 PC로 쓴 사람/.test(line) && /정대 오늘 07:00/.test(line) && /퇴사이\(퇴사\) 어제 08:00/.test(line) && !line.includes(OWNER) && !line.includes('을순'), '«공용 PC로 쓴 사람» 줄', line);
    e.click(e.$$('[data-gb-tally]').find((x) => x.textContent.startsWith('을순'))); await wait(60);
    ok(/이 폰/.test(e.text('[data-sheet-body],body')) && /09:30/.test(e.text('[data-gb-row="마지막 쓴 때"]')) && /공용 PC/.test(e.text('[data-gb-row="기기"]')) && e.$('[data-gb-row="들어온 때"]'), '판 — «이 폰»과 «사람»을 나눠 적는다', e.text('body'));
    const other = e.text('[data-gb-nophone]');
    ok(/열린 폰 없이 쓴 사람/.test(other) && /무명 오늘 06:00/.test(other) && !/무명/.test(line), '가를 수 없는 사람은 «열린 폰 없이 쓴 사람» 에 따로', [other, line]);
    if (process.env.GA_SHOTS) fs.writeFileSync(path.join(process.env.GA_SHOTS, 'sheet.html'), e.doc.body.innerHTML);
    e.click(e.$$('button').find((x) => /닫기|✕/.test(x.textContent + (x.getAttribute('aria-label') || '')))); await wait(60);
    if (process.env.GA_SHOTS) fs.writeFileSync(path.join(process.env.GA_SHOTS, 'board.html'), e.$('[data-gb]').outerHTML);
    ok(e.errs.length === 0, '화면 오류 없음', e.errs.slice(0, 3));
    e.end();
  });
  await part('[3] 활동 못 읽음 — 칩·요청은 지금처럼', async () => {
    const e = await world({ mountIt: false });
    e.w.__u544FailRead = /^\/?activity_log/;
    await e.mount(); await e.ready(); await until(() => e.$('[data-gb-actstate="fail"]'));
    const t = e.text('[data-gb]');
    ok(/활동을 못 읽었습니다/.test(t) && !/안 썼|최근 7일 기록 없음|공용 PC로 쓴 사람/.test(t), '«활동을 못 읽었습니다» · «안 썼다»는 말 없음', t);
    ok(e.$$('[data-gb-tally]').length === 2 && e.$('[data-gb-ok]'), '칩과 [열기]는 그대로');
    e.w.__u544FailRead = null; e.seed('activity_log', tree());
    e.click('[data-gb-actretry]'); await until(() => e.$('[data-gb-pcusers]'));
    ok(!!e.$('[data-gb-pcusers]') && !e.$('[data-gb-actstate]'), '[다시 읽기] 뒤에 보인다');
    e.end();
  });
  await part('[4] 지금 화면(옛 장)은 활동을 읽지 않는다', async () => {
    const e = await world({ on: false, mountIt: false });
    e.w.__u544Reads = []; await e.mount(); await wait(300);
    ok(!(e.w.__u544Reads || []).some((p) => /activity_log/.test(String(p))), '옛 장 — activity_log 안 읽음', e.w.__u544Reads);
    e.end();
  });
  console.log(bad ? `\n✗ 출입·활동 맞춤 연막검사 실패 ${bad}건 / ${n}` : `\n✓ 출입·활동 맞춤 연막검사 통과 ${n}건`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('✗ 연막이 죽었다', e); process.exit(1); });
