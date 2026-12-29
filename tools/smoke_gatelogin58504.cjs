// 역할: 관리앱 «출입»의 «로그인 안 함» 표시(5.85-04)와 두 제목의 색 풀이 연막검사 — 판정 ownerGate.noLoginAt 의 조건을 하나씩 깨 보고 실소스 화면을 본다.
//   화면 틀(가짜 DB·진짜 창구 admit.js·jsdom)은 smoke_gateact57502 와 같다. 이름·번호는 모두 지어낸 것이고 바깥으로 나가지 않는다. 실행 — TZ=Asia/Seoul node tools/smoke_gatelogin58504.cjs <repoRoot>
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
  const M1 = 60e3, NL = '로그인 안 함';
  const act = (who, at, type = 'view', o = {}) => ({ who, at, type, ...o });
  const usage = (d, at, name, o = {}) => ({ t: 'usage', k: 'tally', d, n: name, at, b: 1, ...o });
  //  한국 시각 — T0 는 2027-01-20 10:00
  const KST = (day, h, m = 0) => Date.UTC(2027, 0, day, h - 9, m);

  await part('[1] 판정', async () => {
    const out = await esb.build({ entryPoints: [path.join(ROOT, 'src/ownerGate.js')], bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'error', loader: LD });
    const m = { exports: {} }; new Function('module', 'exports', 'require', out.outputFiles[0].text)(m, m.exports, require);
    const G = m.exports, now = T0, seen = KST(20, 7, 31), O = now - 9 * DAY;
    const ph = (uid, name, o = {}) => ({ uid, app: 'tally', name, dev: `d${uid}`, st: 'ok', at: O - H, openAt: O, seenAt: seen, passed: true, exp: 0, logNames: [name], same: true, ...o });
    const blank = (d = 'dA', at = seen) => usage(d, at, '');
    const src = (o = {}) => ({ list: { ok: true, rows: [ph('A', '갑돌')] }, past: { ok: true, months: [] }, acc: [blank()], accAt: now, accErr: '', accReading: false, actRows: [], actAt: now, actErr: '', actReading: false, now, owner: OWNER, hidden: [], deleted: {}, staffOff: {}, cmp: null, ...o });
    const phones = (s) => G.tallyChips(s).chips.flatMap((c) => c.phones);
    const yes = (s) => phones(s)[0].noLogin === true && G.tallyChips(s).chips[0].when === `오늘 07:31 ${NL}`;
    const no = (s, label) => { const c = G.tallyChips(s).chips[0]; ok(c.phones.every((p) => !p.noLogin) && !c.when.includes(NL), `안 붙임 — ${label}`, c.when); };
    ok(yes(src()), '조건이 모두 맞으면 «오늘 07:31 로그인 안 함»', G.tallyChips(src()).chips[0].when);
    //  두 기록을 둘 다 이번에 읽었다
    no(src({ acc: null }), '접속 기록을 아직 못 읽음');
    no(src({ actRows: null }), '활동을 아직 못 읽음');
    no(src({ accErr: '시간 초과' }), '접속 기록 다시 읽다 실패(앞서 것이 남음)');
    no(src({ actErr: '시간 초과' }), '활동 다시 읽다 실패(앞서 것이 남음)');
    no(src({ accReading: true }), '접속 기록을 읽는 중');
    no(src({ actReading: true }), '활동을 읽는 중');
    //  읽기 시작이 들어온 때보다 5분 넘게 뒤
    for (const k of ['accAt', 'actAt']) {
      no(src({ [k]: undefined }), `${k} — 읽기 시작 때를 모름`);
      no(src({ [k]: seen + 5 * M1 }), `${k} — 들어온 때 5분 뒤(넘지 않음)`);
      no(src({ [k]: seen - M1 }), `${k} — 들어온 때보다 먼저 읽기 시작`);
      ok(yes(src({ [k]: seen + 5 * M1 + 1 })), `${k} — 5분을 넘으면 붙임`);
    }
    //  활동을 읽은 이레 안
    const old = (s) => src({ list: { ok: true, rows: [ph('A', '갑돌', { seenAt: s })] }, acc: [blank('dA', s)] });
    const has = (s) => phones(old(s))[0].noLogin === true;
    ok(has(KST(14, 12, 0)), '보는 구간이 이레의 가장 오래된 날(01-14)부터면 안');
    ok(!has(KST(14, 11, 59)), '구간의 처음(12시간 앞)이 이레 밖이면 모름');
    ok(!has(KST(13, 23, 0)), '이레 밖(01-13)은 모름');
    ok(!phones({ ...old(KST(14, 8)), actAt: KST(19, 23), accAt: KST(21, 8), now: KST(21, 8) }).some((p) => !p.noLogin), '이레는 읽기 시작 날에서 센다');
    //  이름 빈 usage 줄
    no(src({ acc: [] }), '이름 빈 줄이 없음');
    no(src({ acc: [blank('dA', seen - 1)] }), '이름 빈 줄이 들어온 때보다 앞에만');
    no(src({ acc: [blank('dB')] }), '이름 빈 줄이 다른 기기');
    no(src({ acc: [{ ...blank(), k: 'cone' }] }), '이름 빈 줄이 콘앱 것');
    no(src({ acc: [{ ...blank(), t: 'denied' }] }), 'usage 가 아닌 줄');
    ok(yes(src({ acc: [blank('dA', seen + H)] })), '이름 빈 줄이 들어온 때 뒤에 있으면 붙임');
    //  이름 든 usage 줄
    for (const [at, label] of [[KST(20, 0, 1), '그 날 0시 뒤(들어오기 전)'], [seen + H, '들어온 뒤'], [now, '지금']]) no(src({ acc: [blank(), usage('dA', at, '병수')] }), `이름 든 줄 — ${label}`);
    ok(yes(src({ acc: [blank(), usage('dA', KST(19, 19, 30), '갑돌'), usage('dB', seen, '갑돌')] })), '12시간보다 앞의 이름 든 줄·다른 기기의 이름 든 줄은 상관없다');
    no(src({ acc: [blank(), usage('dA', KST(19, 19, 31), '갑돌')] }), '전날이어도 12시간 안의 이름 든 줄');
    const night = (at) => src({ list: { ok: true, rows: [ph('A', '갑돌', { seenAt: KST(19, 23, 50) })] }, acc: [blank('dA', KST(19, 23, 50)), usage('dA', at, '갑돌')] });
    ok(!phones(night(KST(20, 0, 3)))[0].noLogin, '자정을 넘겨 올라온 이름 든 줄도 본다');
    ok(phones(night(KST(18, 23, 59)))[0].noLogin === true, '들어온 날 앞의 줄은 안 본다');
    //  활동
    for (const [type, o] of [['login', {}], ['view', {}], ['push', {}], ['logout', { via: 'idle' }], ['아무거나', {}]]) no(src({ actRows: [act('갑돌', seen + M1, type, o)] }), `활동 ${type}`);
    no(src({ actRows: [act('갑돌', seen - 10 * M1)] }), '들어온 때 10분 전의 활동');
    no(src({ actRows: [act('갑돌', now)] }), '훨씬 뒤의 활동');
    no(src({ actRows: [act('갑돌', seen - 3 * H, 'work', { last: seen })] }), '한 일의 마지막 때(last)');
    ok(yes(src({ actRows: [act('갑돌', KST(19, 19, 30)), act('병수', seen)] })), '12시간보다 앞이거나 남의 (로그인 아닌) 활동은 상관없다');
    no(src({ actRows: [act('갑돌', KST(19, 19, 31))] }), '12시간 안의 활동');
    //  돌려보냄 — 들어온 때는 사용량 줄 때문에 로그인보다 한참 뒤로 밀린다
    const at = (s, o = {}) => { const x = src({ list: { ok: true, rows: [ph('A', '갑돌', { seenAt: s }), ...(o.rows || [])] }, acc: [blank('dA', s), ...(o.acc || [])], actRows: o.acts || [] }); return phones(x).find((p) => p.row.uid === 'A').noLogin; };
    ok(at(KST(20, 8, 20), { acts: [act('갑돌', KST(20, 7, 32), 'login'), act('갑돌', KST(20, 7, 33))] }) === false, '07:32 로그인 · 07:33 끝 · 08:20 빈 줄 → 안 붙음');
    ok(at(KST(20, 7, 30), { acts: [act('갑돌', KST(20, 6, 49), 'login'), act('갑돌', KST(20, 6, 55), 'logout')] }) === false, '06:49 로그인 · 06:55 로그아웃 · 07:30 빈 줄 → 안 붙음');
    ok(at(KST(20, 0, 4), { acts: [act('갑돌', KST(19, 23, 40), 'login')], acc: [usage('dA', KST(19, 23, 55), '갑돌')] }) === false, '23:40 로그인 · 23:55 이름 줄 · 00:04 빈 줄 → 안 붙음');
    const eve = (acts) => { const x = src({ list: { ok: true, rows: [ph('A', '갑돌', { seenAt: KST(20, 18) })] }, acc: [blank('dA', KST(20, 18))], actRows: acts, accAt: KST(20, 21), actAt: KST(20, 21), now: KST(20, 21) }); return phones(x)[0].noLogin; };
    ok(eve([]) === true && eve([act('갑돌', KST(20, 5))]) === false, '저녁에 들어옴 — 12시간보다 앞이어도 그 날 0시부터 본다');
    ok(at(seen, { acts: [act('갑돌', KST(18, 19))] }) === true, '그제 저녁 활동만 · 오늘 07:31 열기만 → 붙음');
    const came = KST(20, 7, 31) + 19e3, other = (who, t = came + 21e3) => [act(who, t, 'login')];
    ok(at(came, { acts: other('병수') }) === false, '들어온 때 곁의 폰 없는 다른 이름 login → 안 붙음');
    ok(at(came, { acts: other('병수', came - 10 * M1) }) === false && at(came, { acts: other('병수', came + 10 * M1) }) === false, '앞뒤 10분까지');
    ok(at(came, { acts: other('병수', came - 10 * M1 - 1) }) === true && at(came, { acts: other('병수', came + 10 * M1 + 1) }) === true, '10분 밖의 다른 이름 login 은 상관없다');
    ok(at(came, { acts: other('병수'), rows: [ph('B', '병수', { seenAt: came })] }) === true, '그 이름이 자기 폰으로 방금 들어왔으면 붙음');
    ok(at(came, { acts: other('병수'), rows: [ph('B', '병수', { seenAt: came + 21e3 - 10 * M1 })] }) === false, '그 이름의 폰이 로그인 10분 전보다 뒤에 들어오지 않았으면 모름');
    ok(at(came, { acts: other('갑순'), rows: [ph('A2', '갑순', { uid: 'A', seenAt: came })] }) === false, '같은 uid 의 줄은 다른 폰이 아니다');
    for (const who of [OWNER, '클로드', '솜이폰']) ok(at(came, { acts: other(who) }) === true, `내 쪽 이름(${who}) login 은 안 센다`);
    ok(phones({ ...src({ actRows: other('숨은이', seen) }), hidden: ['숨은이'] })[0].noLogin === true, '숨김 계정 login 은 안 센다');
    const named = (rows, o = {}) => src({ list: { ok: true, rows: [ph('A', '갑돌', { same: false, logNames: ['병수', '정대'], ...o })] }, actRows: rows });
    ok(phones(named([]))[0].noLogin === true, '이름 다름 폰도 활동이 없으면 붙임');
    ok(!phones(named([act('갑돌', seen)]))[0].noLogin, '이름 다름 — 요청 이름의 활동');
    ok(!phones(named([act(' 정대 ', seen)]))[0].noLogin, '이름 다름 — 창구 기록 이름의 활동');
    no(src({ list: { ok: true, rows: [ph('A', '갑돌', { logNames: undefined })] } }), '창구가 기록 이름을 안 줌');
    //  기기 번호
    no(src({ list: { ok: true, rows: [ph('A', '갑돌', { dev: '' })] }, acc: [blank('')] }), '기기 번호가 비어 있음');
    no(src({ list: { ok: true, rows: [ph('A', '갑돌', { seenAt: 0 })] } }), '들어온 적 없음');
    //  폰 둘 — 따로 판정
    const two = (accRows) => G.tallyChips(src({ list: { ok: true, rows: [ph('A', '갑돌'), ph('B', '갑돌', { seenAt: KST(20, 6, 0) })] }, acc: accRows })).chips[0];
    let c = two([blank()]);
    ok(c.phones[0].noLogin === true && c.phones[1].noLogin === false && c.when === `오늘 07:31 ${NL}`, '폰 둘 — 마지막 폰만', c);
    c = two([blank('dB', KST(20, 6, 0))]);
    ok(c.phones[0].noLogin === false && c.phones[1].noLogin === true && c.when === '오늘 07:31', '폰 둘 — 앞 폰만이면 칩 글은 종전', c.when);
    c = G.tallyChips(src({ list: { ok: true, rows: [ph('A', '갑돌'), ph('B', '갑돌', { seenAt: 0 })] } })).chips[0];
    ok(c.when === '1대 안 들어옴' && c.phones[0].noLogin === true, '폰 둘 — 칩 글이 «안 들어옴»이면 그대로 · 판의 줄은 그 폰에', c.when);
    //  색·수·차례·이름은 그대로
    const rows = [ph('A', '갑돌'), ph('B', '병수', { seenAt: 0 }), ph('C', '퇴사이'), ph('D', '을순')];
    const s = src({ list: { ok: true, rows }, acc: [blank('dA'), blank('dC'), blank('dD')], deleted: { 퇴사이: { name: '퇴사이', deletedAt: O } }, actRows: [act('을순', now)] });
    const pick = (x) => G.tallyChips(x).chips.map((k) => [k.key, k.name, k.label, k.tone]);
    ok(G.tallyChips(s).n === 4 && JSON.stringify(pick(s)) === JSON.stringify(pick({ ...s, acc: null })), '색·수·차례·이름 불변', pick(s));
    ok(G.tallyChips(s).chips.map((k) => k.when).join('|') === `오늘 07:31 ${NL}|오늘 07:31 ${NL}|안 들어옴|오늘 10:00`, '«안 들어옴»·쓴 때 글은 그대로', G.tallyChips(s).chips.map((k) => k.when));
    ok(G.personUse('갑돌', s).text === G.personUse('갑돌', { ...s, acc: null }).text, '«사람» 칸 글 불변');
  });

  //  화면 — 을순의 폰(eeee88880008)이 07:30 에 열고 이름을 고르지 않았다. 갑돌은 고른 폰
  const loginTree = () => { const t = fixture(); t.db_allow.TL2.seen = { tally: T0 - 150 * M1 }; t.access_log = logs([use('tttt77770007', T0 - H, '갑돌'), use('eeee88880008', T0 - 150 * M1, ''), coneUse('dddd44440004', T0 - 2 * DAY, 'BBBB')]); return t; };
  const open = async (o = {}, fail = null) => {
    const e = await world({ mountIt: false, tree: loginTree(), ...o });
    if (fail) e.w.__u544FailRead = fail;
    e.seed('activity_log', {});
    await e.mount(); await e.ready(); await wait(250);
    return e;
  };
  const chipOf = (e, nm) => e.$$('[data-gb-tally]').find((x) => x.textContent.startsWith(nm));
  await part('[2] 화면', async () => {
    const e = await open();
    await until(() => chipOf(e, '을순').textContent.includes(NL));
    ok(chipOf(e, '을순').textContent === `을순오늘 07:30 ${NL}` && chipOf(e, '을순').getAttribute('data-gb-tone') === 'in', '을순 칩 — «오늘 07:30 로그인 안 함» · 녹색 그대로', chipOf(e, '을순').textContent);
    ok(!chipOf(e, '갑돌').textContent.includes(NL), '갑돌 칩에는 없다', chipOf(e, '갑돌').textContent);
    const h = e.text('[data-gb-tallyn]'), k = e.text('[data-gb-conen]'), legend = '녹색 들어옴 · 황색 아직 안 들어옴';
    ok(h === `검수앱 2명 마지막으로 들어오거나 쓴 때 ${legend}`, '검수앱 제목', h);
    ok(k === `콘앱 ${e.$('[data-gb-conen]').getAttribute('data-gb-conen')}대 저절로 닫히는 때 · 줄은 남은 시간 ${legend}`, '콘앱 제목', k);
    ok(!e.text('[data-gb]').replace(h, '').replace(k, '').includes(legend), '색 풀이는 두 제목에만');
    e.click(chipOf(e, '을순')); await wait(60);
    const rows = e.$$('[data-gb-row]').map((x) => x.getAttribute('data-gb-row'));
    ok(rows[rows.indexOf('들어온 때') + 1] === '로그인' && e.text('[data-gb-row="로그인"]') === `로그인${NL}`, '판 — «들어온 때» 다음 줄 [로그인 — 로그인 안 함]', rows);
    ok(e.errs.length === 0, '화면 오류 없음', e.errs.slice(0, 3));
    e.end();
    const g = await open();
    g.click(chipOf(g, '갑돌')); await wait(60);
    ok(g.$('[data-gb-row="들어온 때"]') && !g.$('[data-gb-row="로그인"]'), '확실하지 않으면 그 줄이 없다');
    g.end();
  });
  await part('[3] 못 읽으면 화면에도 안 붙는다', async () => {
    for (const [fail, label] of [[/^\/?activity_log/, '활동'], [/^\/?access_log/, '접속 기록']]) {
      const e = await open({}, fail);
      ok(chipOf(e, '을순') && !e.text('[data-gb]').includes(NL), `${label} 못 읽음 — 붙이지 않는다`, chipOf(e, '을순') && chipOf(e, '을순').textContent);
      e.end();
    }
  });
  console.log(bad ? `\n✗ 출입 로그인 안 함 연막검사 실패 ${bad}건 / ${n}` : `\n✓ 출입 로그인 안 함 연막검사 통과 ${n}건`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('✗ 연막이 죽었다', e); process.exit(1); });
