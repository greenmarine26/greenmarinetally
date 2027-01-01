// 콘앱 폰 한 대에 관리자 메시지 보내기(창구 2.4 op msg · op ask note)와 관리앱 «출입» 두 화면의 메시지 칸 연막 — 진짜 창구 admit.js + 메모리 DB, 화면은 실소스(jsdom).
//   사람 이름·전화번호·기기 번호·출입 번호·알림 번호는 모두 지어낸 것이다. 바깥으로 나가지 않는다.
//   실행 — TZ=Asia/Seoul node tools/smoke_conemsg.cjs <repoRoot>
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
const said = [];   // 창구가 적는 줄 — 알림 번호가 섞이지 않았는지 끝에 본다
for (const k of ['error', 'warn']) console[k] = (...a) => said.push(a.map(String).join(' '));

const gateSrc = rd('tools/smoke_admit_gate.cjs'), from = gateSrc.indexOf('function fakeDb('), to = gateSrc.indexOf('// ── 시험 토큰');
if (from < 0 || to < from) { console.log('  ✘ smoke_admit_gate.cjs 에서 가짜 DB 를 찾지 못함'); process.exit(1); }
const fakeDb = new Function('copy', 'crypto', 'isObj', 'RULES', 'WHO', `${gateSrc.slice(from, to)}; return fakeDb;`)(copy, crypto, (v) => v && typeof v === 'object', RULES, { getStore: () => null });

const MIN = 60e3, H = 3600e3, DAY = 24 * H;
const kst = (y, mo, d, h = 0, m = 0) => Date.UTC(y, mo - 1, d, h - 9, m);
const T0 = kst(2027, 1, 2, 14, 30);
const OWNER = '김성일', MYUID = 'ownerthisdevice0000000000001';
const TOK = (c) => c.repeat(60);   // 지어낸 알림 번호
const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }), PEM = publicKey.export({ type: 'spki', format: 'pem' }), b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
let clk = T0;
const token = (p) => { const s = Math.floor(clk / 1000), x = `${b64({ alg: 'RS256', kid: 'k1' })}.${b64({ iss: 'https://securetoken.google.com/greenmarinetally', aud: 'greenmarinetally', iat: s - 10, exp: s + 3600, ...p })}`; return `${x}.${crypto.sign('RSA-SHA256', Buffer.from(x), privateKey).toString('base64url')}`; };
const gid = (email = A.OWNER_GOOGLE_EMAIL) => token({ sub: 'GOWN', email, email_verified: true, firebase: { identities: { 'google.com': ['1'] } } });
const phone = (uid) => token({ sub: uid });

const cell = (dev, at, o = {}) => ({ app: 'cone', at, st: 'wait', memo: '', dev, ...o });
const openCell = (dev, open, close, o = {}) => cell(dev, open - MIN, { st: 'ok', doneAt: open, ...(close ? { exp: close } : {}), ...o });
const pass = (dev, open, close, o = {}) => ({ at: open, d: dev, apps: { cone: open }, ...(close ? { appExp: { cone: close }, exp: close } : {}), ...o });
const who = (mode, nm, st, at, tm) => ({ mode, nm, ph: '01000000000', ...(tm ? { tm } : {}), at, st });
function fixture() {
  const t = { db_req: { cone: {}, tally: {} }, db_allow: { [MYUID]: { owner: true, n: OWNER, at: T0 - 2 * DAY, apps: { tally: T0, cone: T0 } } }, access_log: {}, db_req_log: {} };
  const put = (uid, c, rec) => { t.db_req.cone[uid] = c; if (rec) t.db_allow[uid] = rec; };
  put('CG1', cell('k3pd90xa0005', T0 - 22 * MIN));                                                                            // 기다리는 일반 요청
  put('CC1', cell('b4wn77qx0007', T0 - 10 * MIN, { name: '홍길북', who: who('contact', '홍길북', 'wait', T0 - 10 * MIN) }));   // 기다리는 연락처 요청
  put('CT1', cell('hn52w8rc0004', T0 - 5 * MIN, { name: '홍길동', who: who('term', '홍길동', 'wait', T0 - 5 * MIN, 'PNCT') }));                  // 기다리는 터미널 신청
  put('CE1', openCell('eqmc7t2k0001', T0 - 10 * H, T0 + 8 * H, { ext: { st: 'wait', at: T0 - 12 * MIN, why: '야간 근무', until: T0 + 20 * H } }), pass('eqmc7t2k0001', T0 - 10 * H, T0 + 8 * H));
  put('CW1', openCell('whoa1234abcd', T0 - 8 * H, T0 + 10 * H, { who: who('contact', '남궁민', 'wait', T0 - 3 * MIN) }), pass('whoa1234abcd', T0 - 8 * H, T0 + 10 * H));
  put('CO1', openCell('b4wn77qx0006', T0 - 2 * H, T0 + 16 * H), pass('b4wn77qx0006', T0 - 2 * H, T0 + 16 * H, { seen: { cone: T0 - H } }));   // 열린 폰
  put('CL1', openCell('m2qv81rt0009', T0 - 9 * DAY, 0, { name: '홍길순', who: who('term', '홍길순', 'ok', T0 - 9 * DAY, 'PCTC') }), pass('m2qv81rt0009', T0 - 9 * DAY, 0, { life: { cone: T0 - 9 * DAY } }));   // 기간 제한 없음
  put('CN1', openCell('zz11noex0011', T0 - 2 * DAY, 0), pass('zz11noex0011', T0 - 2 * DAY, 0));                              // 닫히는 때를 모름
  put('CB1', openCell('blck0000cone', T0 - 5 * H, T0 + 13 * H), pass('blck0000cone', T0 - 5 * H, T0 + 13 * H));              // 시험 안에서 막는다
  put('CX1', openCell('xpr1dead0012', T0 - 19 * H, T0 - H), pass('xpr1dead0012', T0 - 19 * H, T0 - H));                      // 닫힌 폰
  put(MYUID, openCell('ownr00000001', T0 - DAY, 0));
  t.db_req.tally.TG1 = { app: 'tally', at: T0 - 5 * MIN, st: 'wait', memo: '', dev: 'tally0000001', name: '홍길서' };
  return t;
}

const worlds = [];
function gateway(tree) {
  const db = fakeDb(tree), api = A.makeAdmit({ access: async () => 'SA', fetch: db, getCerts: async () => ({ k1: PEM }), now: () => clk });
  const call = async (body) => { const r = { code: 200 }; await api.handle({ body }, { status(c) { r.code = c; return this; }, json(b) { r.b = b; } }); return { code: r.code, ...r.b }; };
  const g = {
    db, call,
    own: (b) => call({ ...b, gid: gid() }),
    msg: (uid, text, was = 0, o = {}) => call({ op: 'msg', app: 'cone', uid, text, was, gid: gid(), ...o }),
    note: (uid, o) => call({ op: 'ask', app: 'cone', kind: 'note', idToken: phone(uid), ...o }),
    ask: (uid, o) => call({ op: 'ask', app: 'cone', idToken: phone(uid), ...o }),
    cell: (uid) => copy(db.at(`db_req/cone/${uid}`)),
    tree: () => copy(db.tree()),
  };
  worlds.push(g);
  return g;
}
//  가짜 DB 는 쓴 뒤 빈 묶음({})을 지운다(실 DB 와 같다) — 견줄 때는 양쪽 다 뺀다
const strip = (tree, uid) => { const t = copy(tree); delete t.db_req.cone[uid].msg; for (const k of Object.keys(t)) if (t[k] && typeof t[k] === 'object' && !Object.keys(t[k]).length) delete t[k]; return t; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const part = async (name, fn) => { console.log(name); try { await fn(); } catch (e) { ok(false, name + ' — 끝까지 돈다', String((e && e.stack) || e).slice(0, 600)); } };

(async () => {
  console.log('콘앱 메시지 — 창구와 관리앱');

  await part('[1] 주인이 보냄 — 요청 칸의 msg 만 바뀐다', async () => {
    const g = gateway(fixture());
    for (const uid of ['CG1', 'CC1', 'CE1', 'CO1', 'CL1', 'CN1', 'CX1']) {
      clk = T0;
      const before = g.tree(), r = await g.msg(uid, '  내일은\n 06시에   오십시오.  '), after = g.tree();
      ok(r.code === 200 && r.ok && same(after.db_req.cone[uid].msg, { at: T0, text: '내일은 06시에 오십시오.' }) && same(strip(after, uid), strip(before, uid)), `${uid} — msg 만 적힘(때·열림·출입증·처리 기록 그대로 · 줄바꿈은 한 칸)`, [r, after.db_req.cone[uid]]);
      ok(r.row && r.row.uid === uid && same(r.row.msg, { at: T0, text: '내일은 06시에 오십시오.', readAt: 0, pushAt: 0 }) && r.row.alarm === false, `${uid} — 답의 줄에 msg 와 alarm`, r.row);
    }
    const j = await g.msg('CG1', '👨\u200d👩\u200d👧 수고', T0);
    ok(j.code === 200 && g.cell('CG1').msg.text === '👨\u200d👩\u200d👧 수고', '이모지를 잇는 글자는 남는다', g.cell('CG1').msg);
  });

  await part('[2] 거절 — 칸 변화 0', async () => {
    const g = gateway(fixture()); clk = T0;
    const before = g.tree();
    const cases = [
      ['주인 아님', { op: 'msg', app: 'cone', uid: 'CO1', text: '글', was: 0, gid: gid('someone@example.com') }, 403],
      ['증표 없음', { op: 'msg', app: 'cone', uid: 'CO1', text: '글', was: 0 }, 403],
      ['빈 글', { op: 'msg', app: 'cone', uid: 'CO1', text: ' \n\u200b ', was: 0, gid: gid() }, 400],
      ['이음 글자만', { op: 'msg', app: 'cone', uid: 'CO1', text: '\u200d\u200d', was: 0, gid: gid() }, 400],
      ['101자', { op: 'msg', app: 'cone', uid: 'CO1', text: '가'.repeat(101), was: 0, gid: gid() }, 400],
      ['검수앱', { op: 'msg', app: 'tally', uid: 'TG1', text: '글', was: 0, gid: gid() }, 400],
      ['was 없음', { op: 'msg', app: 'cone', uid: 'CO1', text: '글', gid: gid() }, 400],
      ['칸 없는 폰', { op: 'msg', app: 'cone', uid: 'NOCELL', text: '글', was: 0, gid: gid() }, 409],
      ['소유자 기기', { op: 'msg', app: 'cone', uid: MYUID, text: '글', was: 0, gid: gid() }, 409],
    ];
    for (const [name, body, code] of cases) { const r = await g.call(body); ok(r.code === code && !r.ok, `${name} → ${code}`, r); }
    ok(same(g.tree(), before), '거절은 아무것도 바꾸지 않는다');
    const r = await g.msg('CO1', '가'.repeat(100));
    ok(r.code === 200 && g.cell('CO1').msg.text.length === 100, '100자는 보낸다', r);
  });

  await part('[3] 같은 was 로 두 번 · 동시에 두 번 — 글 하나', async () => {
    const g = gateway(fixture()); clk = T0;
    const a = await g.msg('CO1', '첫 글'), b = await g.msg('CO1', '둘째 글');
    ok(a.code === 200 && b.code === 409 && g.cell('CO1').msg.text === '첫 글', '같은 was 두 번 — 뒤의 것은 409', [a.code, b.code, g.cell('CO1').msg]);
    const [x, y] = await Promise.all([g.msg('CE1', '갑'), g.msg('CE1', '을')]);
    ok([x.code, y.code].sort().join() === '200,409' && g.cell('CE1').msg.text === (x.code === 200 ? '갑' : '을'), '동시에 두 번 — 하나만', [x.code, y.code, g.cell('CE1').msg]);
  });

  await part('[4] 폰의 읽음과 알림 번호', async () => {
    const g = gateway(fixture()); clk = T0;
    await g.msg('CO1', '글'); await g.msg('CE1', '남의 글');
    const at = g.cell('CO1').msg.at, other = g.cell('CE1');
    clk = T0 + MIN;
    const r = await g.note('CO1', { read: at });
    ok(r.code === 200 && r.kind === 'note' && g.cell('CO1').msg.readAt === T0 + MIN, '내 글 — readAt 이 적힘', [r, g.cell('CO1').msg]);
    clk = T0 + 2 * MIN;
    const again = await g.note('CO1', { read: at });
    ok(again.code === 200 && g.cell('CO1').msg.readAt === T0 + MIN, '다시 한 번 — 200 · 처음 읽은 때 그대로', [again.code, g.cell('CO1').msg]);
    const diff = await g.note('CO1', { read: at - 1 });
    ok(diff.code === 409 && g.cell('CO1').msg.readAt === T0 + MIN, '다른 때의 글 — 409', diff);
    await g.note('CO1', { read: at, uid: 'CE1' });
    ok(same(g.cell('CE1'), other), '몸통의 남의 uid 는 보지 않는다 — 남의 칸 변화 0', g.cell('CE1'));
    const closed = await g.note('CX1', { tok: TOK('x') });
    ok(closed.code === 200 && g.cell('CX1').push.tok === TOK('x') && g.cell('CX1').st === 'ok' && !JSON.stringify(closed).includes(TOK('x')), '닫힌 폰도 번호를 남긴다 · 답에 번호가 없다', [closed, g.cell('CX1')]);
    clk = T0 + 3 * MIN;
    await g.note('CO1', { tok: TOK('a') });
    const first = g.cell('CO1').push;
    clk = T0 + 4 * MIN;
    await g.note('CO1', { tok: TOK('a') });
    ok(same(g.cell('CO1').push, first) && same(first, { tok: TOK('a'), at: T0 + 3 * MIN }), '같은 번호는 다시 적지 않는다', g.cell('CO1').push);
    await g.note('CO1', { tok: '' });
    ok(!g.cell('CO1').push && g.cell('CO1').msg.readAt, '빈 글이면 번호만 지운다', g.cell('CO1'));
    clk = T0 + 10 * MIN;
    const before = g.tree();
    for (const [name, uid, o, code] of [['남길 것 없음', 'CO1', {}, 400], ['이상한 번호', 'CO1', { tok: 'a b' }, 400], ['읽은 때가 글자', 'CO1', { read: '1' }, 400], ['검수앱', 'CO1', { read: at, app: 'tally' }, 400], ['칸 없는 폰', 'NOCELL', { tok: TOK('n') }, 409], ['소유자 기기', MYUID, { tok: TOK('n') }, 409]]) {
      const x = await g.note(uid, o); ok(x.code === code && !x.ok, `${name} → ${code}`, x);
    }
    const noTok = await g.call({ op: 'ask', app: 'cone', kind: 'note', read: at });
    ok(noTok.code === 401 && same(g.tree(), before), '증표 없으면 401 · 거절은 아무것도 바꾸지 않는다', noTok);
    clk = T0 + 30 * MIN;
    const codes = [];
    for (let i = 0; i < 8; i++) codes.push((await g.note('CN1', { tok: TOK('r') })).code);
    ok(codes.slice(0, 6).every((c) => c === 200) && codes.includes(429), '1분에 여섯 번까지', codes);
    clk = T0 + 50 * MIN;
    for (let i = 0; i < 6; i++) await g.note('CX1', { tok: TOK('s') });
    const req = await g.ask('CX1', { kind: 'req', promise: true, memo: '', dev: 'xpr1dead0012', ver: 'ConeOne 3.19' });
    ok(req.code === 200 && g.cell('CX1').st === 'wait', 'note 한도와 사용 요청 한도는 따로 센다 — note 여섯 번 뒤 같은 1분의 새 요청', req);
  });

  await part('[5] 새 글 — 앞 글과 읽음이 사라지고 알림 번호는 남는다', async () => {
    const g = gateway(fixture()); clk = T0;
    await g.msg('CO1', '앞 글'); await g.note('CO1', { tok: TOK('a'), read: T0 });
    clk = T0 + 5 * MIN;
    const r = await g.msg('CO1', '새 글', T0), c = g.cell('CO1');
    ok(r.code === 200 && same(c.msg, { at: T0 + 5 * MIN, text: '새 글' }) && c.push.tok === TOK('a') && r.row.alarm === true, '새 글만 · push 남음 · alarm 참', [c, r.row]);
    const old = await g.note('CO1', { read: T0 });
    ok(old.code === 409 && !g.cell('CO1').msg.readAt, '그새 새 글이 왔으면 앞 글의 읽음은 409 — 새 글을 읽음으로 적지 않는다', old);
  });

  await part('[6] 승인·때·막기·연장·새 요청 — 글·읽음·알림 번호가 남는다', async () => {
    const seed = async (g, uid) => { clk = T0; await g.msg(uid, '남아야 하는 글'); const r = await g.note(uid, { read: T0, tok: TOK('k') }); ok(r.code === 200, `${uid} 준비`, r); return { msg: g.cell(uid).msg, push: g.cell(uid).push }; };
    const ops = [
      ['승인 18시간', 'CG1', (g) => g.own({ op: 'approve', app: 'cone', uid: 'CG1', act: 'ok' })],
      ['때를 골라 승인', 'CC1', (g) => g.own({ op: 'approve', app: 'cone', uid: 'CC1', act: 'ok', until: T0 + 7 * DAY })],
      ['제한 없이', 'CT1', (g) => g.own({ op: 'approve', app: 'cone', uid: 'CT1', act: 'life' })],
      ['거부', 'CG1', (g) => g.own({ op: 'approve', app: 'cone', uid: 'CG1', act: 'no' })],
      ['막기', 'CO1', (g) => g.own({ op: 'approve', app: 'cone', uid: 'CO1', act: 'revoke' })],
      ['약속 위반으로 막기', 'CO1', (g) => g.own({ op: 'approve', app: 'cone', uid: 'CO1', act: 'revoke', why: 'promise' })],
      ['닫히는 때 바꾸기', 'CO1', (g) => g.own({ op: 'approve', app: 'cone', uid: 'CO1', act: 'set', until: T0 + 2 * DAY })],
      ['18시간 새로', 'CO1', (g) => g.own({ op: 'approve', app: 'cone', uid: 'CO1', act: 'ok', renew: true })],
      ['연장 거부', 'CE1', (g) => g.own({ op: 'approve', app: 'cone', uid: 'CE1', act: 'extno', extAt: T0 - 12 * MIN })],
      ['신청 거부', 'CW1', (g) => g.own({ op: 'approve', app: 'cone', uid: 'CW1', act: 'whono', whoAt: T0 - 3 * MIN })],
      ['폰의 연장', 'CO1', (g) => g.ask('CO1', { kind: 'ext', why: '더 씁니다', until: T0 + 2 * DAY })],
      ['폰의 이름 내기', 'CO1', (g) => g.ask('CO1', { kind: 'who', promise: true, who: { mode: 'contact', nm: '홍길동', ph: '01000000000' } })],
      ['창구 길 새 요청(닫힌 폰)', 'CX1', (g) => g.ask('CX1', { kind: 'req', promise: true, memo: '', dev: 'xpr1dead0012', ver: 'ConeOne 3.19' })],
    ];
    for (const [name, uid, run] of ops) {
      const g = gateway(fixture()), had = await seed(g, uid);
      clk = T0 + MIN;
      const r = await run(g), c = g.cell(uid);
      ok(r.code === 200 && same(c.msg, had.msg) && same(c.push, had.push), `${name} — 글·읽음·번호 그대로`, [r.code, r.why, c]);
    }
  });

  await part('[7] 겹침 — 승인과 보내기를 동시에 · 쓰기 답을 잃음 · 그 사이 다른 손이 칸을 바꿈', async () => {
    let g = gateway(fixture()); clk = T0;
    const [a, b] = await Promise.all([g.own({ op: 'approve', app: 'cone', uid: 'CG1', act: 'ok' }), g.msg('CG1', '열어 드렸습니다')]);
    let c = g.cell('CG1');
    ok(a.code === 200 && b.code === 200 && c.st === 'ok' && c.msg && c.msg.text === '열어 드렸습니다', '승인과 보내기 동시 — 둘 다 남는다', [a.code, b.code, b.why, c]);
    const hookDb = (tree, onPut) => {
      const db = fakeDb(tree); let k = 0;
      const f = async (url, o = {}) => {
        const p = decodeURIComponent(new URL(url).pathname).replace(/^\/|\.json$/g, '');
        if ((o.method || 'GET') !== 'GET' && p === 'db_req/cone/CO1') return onPut(++k, () => db(url, o), db);
        return db(url, o);
      };
      Object.assign(f, db); return f;
    };
    const via = (f) => { const api = A.makeAdmit({ access: async () => 'SA', fetch: f, getCerts: async () => ({ k1: PEM }), now: () => clk }); return async () => { const r = { code: 200 }; await api.handle({ body: { op: 'msg', app: 'cone', uid: 'CO1', text: '답을 잃어도', was: 0, gid: gid() } }, { status(x) { r.code = x; return this; }, json(x) { r.b = x; } }); return { code: r.code, ...r.b }; }; };
    const lost = hookDb(fixture(), async (k, go) => { await go(); throw new Error('연결 끊김'); });
    const r1 = await via(lost)();
    ok(r1.code === 200 && r1.ok && lost.at('db_req/cone/CO1/msg').text === '답을 잃어도', '쓰기 답을 잃어도 되읽어 보냈다고 함', r1);
    const moved = hookDb(fixture(), async (k, go, db) => { if (k === 1) { db.set('db_req/cone/CO1', { ...db.at('db_req/cone/CO1'), tokAt: 7, exp: T0 + 99 * H }); } return go(); });
    const r2 = await via(moved)(), c2 = moved.at('db_req/cone/CO1');
    ok(r2.code === 200 && c2.msg.text === '답을 잃어도' && c2.tokAt === 7 && c2.exp === T0 + 99 * H, '그 사이 바뀐 칸(412) — 다시 읽어 적고 남이 적은 것도 남는다', [r2, c2]);
    const down = hookDb(fixture(), async () => new Response('{"error":"시험"}', { status: 500 }));
    const r3 = await via(down)();
    ok(r3.code === 503 && !r3.ok && !down.at('db_req/cone/CO1/msg') && /보냈는지 확인하지 못했습니다/.test(r3.why) && !/거두/.test(r3.why), '쓰기가 계속 500 — 보내기의 실패 글(«거두기» 말 없음)', r3);
  });

  await part('[8] 알림 번호는 목록·처리 기록·console 어디에도 없다', async () => {
    const g = gateway(fixture()); clk = T0;
    await g.note('CO1', { tok: TOK('Q') }); await g.note('CG1', { tok: TOK('Q') });
    const sentR = await g.msg('CO1', '글'), okR = await g.own({ op: 'approve', app: 'cone', uid: 'CG1', act: 'ok' });
    ok(sentR.code === 200 && okR.code === 200 && sentR.row.alarm === true && okR.row.alarm === true && !JSON.stringify([sentR, okR]).includes(TOK('Q')), '보내기·승인 답의 줄에도 번호 없음', [sentR, okR]);
    const list = await g.own({ op: 'reqList' }), past = await g.own({ op: 'past' }), t = g.tree();
    ok(list.code === 200 && !JSON.stringify(list).includes(TOK('Q')) && !JSON.stringify(past).includes(TOK('Q')), '목록·끝난 기록 답에 번호 없음', list.why);
    ok(!JSON.stringify([t.db_req_log, t.access_log, t.db_allow]).includes(TOK('Q')) && !said.join('\n').includes(TOK('Q')), '처리 기록·접속 기록·출입증·console 에 번호 없음');
    const cone = list.rows.filter((r) => r.app === 'cone' && r.uid !== MYUID), tally = list.rows.filter((r) => r.app === 'tally');
    ok(cone.length && cone.every((r) => 'msg' in r && 'alarm' in r) && tally.length && tally.every((r) => !('msg' in r) && !('alarm' in r)), '콘앱 줄에만 msg·alarm', [cone.length, tally]);
    ok(cone.find((r) => r.uid === 'CO1').alarm === true && cone.find((r) => r.uid === 'CE1').alarm === false, 'alarm 은 참·거짓만');
  });

  // ── 관리앱 화면 ──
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
  const pure = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'conemsg-')), 'ownerGate.cjs');
  await esb.build({ entryPoints: [path.join(ROOT, 'src/ownerGate.js')], bundle: true, platform: 'node', format: 'cjs', outfile: pure, logLevel: 'error' });
  const G = require(pure);

  /** 화면 한 벌 — on=false 면 지금 화면. prep 은 화면을 띄우기 전에 창구로 준비하는 손 */
  async function screen({ on = true, tree = fixture(), hook = null, prep = null } = {}) {
    clk = T0;
    const g = gateway(tree);
    if (prep) await prep(g);
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/#/owner' });
    const w = dom.window, doc = w.document, calls = [], errs = [], logs = [], ivs = new Map(); let ivN = 0;
    w.eval(`(function(){ var RD = Date, T0 = ${T0}, R0 = RD.now(); function now(){ return T0 + (RD.now() - R0); } class FD extends RD { constructor(...a){ if (a.length === 0) super(now()); else super(...a); } static now(){ return now(); } } window.Date = FD; })();`);
    const si = w.setInterval.bind(w), ci = w.clearInterval.bind(w);
    w.setInterval = (f, ms, ...a) => { if (ms >= 10000) { const id = 900000 + (++ivN); ivs.set(id, { f, ms }); return id; } return si(f, ms, ...a); };
    w.clearInterval = (id) => { if (!ivs.delete(id)) ci(id); };
    w.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(null) });
    w.__sbxRawFetch = w.fetch;
    w.addEventListener('error', (e) => errs.push(String(e.message)));
    const keep = (a) => logs.push(a.map((x) => { try { return typeof x === 'string' ? x : JSON.stringify(x); } catch (e) { return String(x); } }).join(' '));
    w.console.error = (...a) => { keep(a); errs.push(a.map(String).join(' ').split('\n')[0].slice(0, 200)); };
    for (const k of ['warn', 'log', 'info']) w.console[k] = (...a) => keep(a);
    w.confirm = () => true; w.alert = (m) => errs.push('alert: ' + m); w.scrollTo = () => {};
    w.__SMOKE_UID = MYUID;
    const raw = async (body) => { const r = await g.call({ ...body, gid: gid() }); const { code, ...b } = r; return code === 200 ? b : { ok: false, why: b.why }; };
    const e = { w, doc, g, calls, errs, logs, hook };
    w.__GM_ADMIT_LOCAL__ = async (body) => { calls.push({ ...body, gid: undefined }); const h = e.hook && e.hook(body, (b) => raw(b || body)); return copy(h ? await h : await raw(body)); };
    w.eval(res.outputFiles[0].text);
    const P = w.__G571;
    w.__GM_GUARD_LOCAL__ = require(path.join(ROOT, 'tools/guardLocal.cjs'))(() => null, () => {});
    const S = P.sbx, put = (k, v) => { S.setAt(k, copy(v)); S.markLoaded(k); };
    put('use_req', {}); put('staffOff', {}); put('access_log', {}); put('cone_allow', {});
    for (const k of ['use_req_log', 'staffList', 'deletedStaff', 'dev_access', 'matrix_editors', 'exec_view', 'inspectors', 'activity_log', 'mir_config', 'term_snapshot', 'ai_call_log', 'mir_model_log', 'mir_websearch', 'ai_console', 'admin_guard']) S.markLoaded(k);
    w.localStorage.clear(); if (on) w.localStorage.setItem(P.GATE_NEW_KEY, '1');
    e.$ = (s, el) => (el || doc).querySelector(s);
    e.$$ = (s, el) => [...(el || doc).querySelectorAll(s)];
    e.click = async (s) => { const el = typeof s === 'string' ? e.$(s) : s; if (!el) throw new Error('누를 것이 없다 ' + s); el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true })); await wait(90); };
    e.text = (s) => { const el = e.$(s); return el ? el.textContent : ''; };
    e.type = async (v) => { const el = e.$('[data-gm-text]'); if (!el) throw new Error('글 칸이 없다'); Object.getOwnPropertyDescriptor(w.HTMLTextAreaElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new w.Event('input', { bubbles: true })); await wait(60); };
    e.tick = async (ms) => { for (const v of [...ivs.values()]) if (v.ms === ms) v.f(); await wait(150); };
    e.sent = () => calls.filter((c) => c.op === 'msg');
    e.end = () => { P.unmount(); setTimeout(() => w.close(), 1500); };
    P.mount({ inspector: OWNER, inspectors: {}, extraStaff: {}, deletedStaff: {} }); await wait(60);
    if (on) { await until(() => e.$('[data-gb]') && !e.$('[data-gb-loading]') && calls.some((c) => c.op === 'past')); const m = e.$('[data-gb-fold="more"][aria-expanded="false"]'); if (m) await e.click(m); }
    else { await until(() => e.$('[data-dbreq-toggle]')); if (!e.$('[data-dbreq-row]')) await e.click('[data-dbreq-toggle]'); await until(() => e.$('[data-dbreq-row]')); }
    return e;
  }

  /** 열린 메시지 칸 하나로 보내 보고 DB 와 상태 글을 본다 */
  async function sendIn(e, uid, name) {
    ok(!!e.$('[data-gm]') && e.$$('[data-gm]').length === 1, `${name} — 메시지 칸`, e.text('[data-owner-sheet]').slice(0, 200));
    ok(e.$('[data-gm-send]').disabled, `${name} — 빈 글이면 [보내기] 잠금`);
    await e.type(`${name} 시험 글`);
    ok(e.text('[data-gm-count]') === `${(name + ' 시험 글').length} / 100` && !e.$('[data-gm-send]').disabled && e.$('[data-gm-text]').maxLength === 100, `${name} — 글자 수와 100자 한도`, e.text('[data-gm-count]'));
    const before = e.sent().length;
    await e.click('[data-gm-send]');
    await until(() => /보냄/.test(e.text('[data-gm-state]')));
    ok(e.sent().length === before + 1 && e.g.cell(uid).msg.text === `${name} 시험 글`, `${name} — 한 번 보내고 칸에 적힘`, [e.sent().length, e.g.cell(uid).msg]);
    ok(/^보냄 \d\d:\d\d · 아직 안 읽음$/.test(e.text('[data-gm-state]')) && e.text('[data-gm-prev]') === `${name} 시험 글` && e.$('[data-gm-text]').value === '', `${name} — 상태 글과 보낸 글 · 글 칸 비움`, [e.text('[data-gm-state]'), e.$('[data-gm-text]').value]);
  }

  await part('[9] 새 출입 장 — 기다리는 요청 판 · 열린 폰 · 제한 없는 폰 · 닫힌·막힌 폰(끝난 기록)', async () => {
    const prep = async (g) => { await g.own({ op: 'approve', app: 'cone', uid: 'CB1', act: 'revoke' }); await g.own({ op: 'approve', app: 'cone', uid: 'CO1', act: 'set', until: T0 + 20 * H }); await g.note('CO1', { tok: TOK('a') }); };
    let e = await screen({ prep });
    ok(!e.$('[data-gm]'), '판을 열기 전에는 메시지 칸이 없다');
    for (const [key, uid, name] of [['db/cone/CG1', 'CG1', '일반 요청'], ['db/cone/CC1', 'CC1', '연락처 요청'], ['ext/cone/CE1', 'CE1', '연장 요청'], ['who/cone/CW1', 'CW1', '이름 신청']]) {
      await e.click(`[data-gb-waitopen="${key}"]`); await until(() => e.$('[data-owner-sheet]'));
      await sendIn(e, uid, name);
      ok(e.g.cell(uid).st === (uid === 'CG1' || uid === 'CC1' ? 'wait' : 'ok'), `${name} — 처리 상태는 그대로`, e.g.cell(uid).st);
      await e.click('[data-owner-sheet-close]');
    }
    await e.click('[data-gb-cone="CO1"]'); await until(() => e.$('[data-owner-sheet]'));
    ok(e.text('[data-gm-device]') === '알림을 켠 폰', '알림을 켠 폰 — 표시', e.text('[data-gm-device]'));
    await sendIn(e, 'CO1', '열린 폰');
    ok(/폰 알림은 아직 안 갔습니다/.test(e.text('[data-gm-note]')), '알림 번호가 있어도 «폰 알림은 아직 안 갔습니다»', e.text('[data-gm-note]'));
    await e.type('쓰던 글');
    await e.tick(30000); await wait(200);
    ok(e.$('[data-gm-text]') && e.$('[data-gm-text]').value === '쓰던 글', '[11] 30초 새로 읽기 뒤에도 쓰던 글이 남는다', e.$('[data-gm-text]') && e.$('[data-gm-text]').value);
    await e.g.note('CO1', { read: e.g.cell('CO1').msg.at });
    await e.tick(30000); await until(() => /읽음 \d\d:\d\d/.test(e.text('[data-gm-state]')));
    ok(/^보냄 \d\d:\d\d · 읽음 \d\d:\d\d$/.test(e.text('[data-gm-state]')) && !e.$('[data-gm-note]'), '폰이 읽으면 새로 읽기에서 «읽음»', e.text('[data-gm-state]'));
    await e.click('[data-owner-sheet-close]');
    const life = e.$('[data-gb-life="CL1"]') || e.$('[data-gb-cone="CL1"]');
    await e.click(life); await until(() => e.$('[data-owner-sheet]'));
    await sendIn(e, 'CL1', '제한 없는 폰');
    ok(e.text('[data-gm-device]') === '콘앱을 열어야 보임', '알림을 안 켠 폰 — 표시', e.text('[data-gm-device]'));
    await e.click('[data-owner-sheet-close]');
    const noexp = e.$('[data-gb-cone="CN1"]') || e.$('[data-gb-life="CN1"]');
    ok(!!noexp, '닫히는 때를 모르는 폰이 목록에 있다');
    if (noexp) { await e.click(noexp); await until(() => e.$('[data-owner-sheet]')); await sendIn(e, 'CN1', '때 모르는 폰'); await e.click('[data-owner-sheet-close]'); }
    //  끝난 기록 — 막힌 폰
    await e.click('[data-gb-ended]'); await until(() => e.$('[data-gb-endedpanel]'));
    for (const m of e.$$('[data-gb-month][aria-expanded="false"]')) await e.click(m);
    let found = null;
    for (const row of e.$$('[data-gb-endrow]')) {
      await e.click(row);
      const b = e.$('[data-gb-endmsg]');
      if (b && /blck|BLCK/.test(row.textContent)) { found = b; break; }
    }
    ok(!!found, '끝난 기록의 막힌 폰 줄을 펼치면 [메시지 보내기]', e.$$('[data-gb-endrow]').map((x) => x.textContent).slice(0, 4));
    if (found) {
      await e.click(found); await until(() => e.$('[data-gm]'));
      await sendIn(e, 'CB1', '막힌 폰');
      ok(e.g.cell('CB1').st === 'revoked', '막힌 폰은 막힌 채', e.g.cell('CB1'));
    }
    ok(!e.errs.length, '화면 오류 없음', e.errs); e.end();

    e = await screen();
    const tally = e.$('[data-gb-waitopen="db/tally/TG1"]');
    ok(!!tally, '검수앱 요청 줄');
    if (tally) { await e.click(tally); await until(() => e.$('[data-owner-sheet]')); ok(!e.$('[data-gm]'), '검수앱 줄에는 메시지 칸이 없다'); }
    e.end();
  });

  await part('[9-2] 지금 화면(DbReqPanel) — 기다리는 카드 · 줄 · 제한 없는 폰', async () => {
    const e = await screen({ on: false });
    const btns = e.$$('[data-dbreq-msg]').map((x) => x.getAttribute('data-dbreq-msg'));
    ok(['CG1', 'CC1', 'CE1', 'CW1', 'CO1', 'CL1'].every((u) => btns.includes(u)) && !btns.includes('TG1') && !btns.includes(MYUID), '콘앱 줄에만 [메시지]', btns);
    for (const [uid, name] of [['CG1', '옛 화면 요청'], ['CO1', '옛 화면 열린 폰'], ['CL1', '옛 화면 제한 없는 폰']]) {
      await e.click(`[data-dbreq-msg="${uid}"]`); await until(() => e.$('[data-gm]'));
      await sendIn(e, uid, name);
      const close = e.$$(`[data-dbreq-msg="${uid}"]`).find((x) => x.getAttribute('aria-expanded') === 'true');
      ok(!!close && close.textContent === '접기', `${name} — [접기]`);
      if (close) await e.click(close);
    }
    ok(!e.errs.length, '화면 오류 없음', e.errs); e.end();
  });

  await part('[9-3] 태그가 든 앞 글 — 관리앱 두 화면에서 글자로만', async () => {
    const evil = '<img src=x onerror="window.__x=1"><b>굵게</b> &amp; "따옴표"';
    for (const on of [true, false]) {
      const name = on ? '새 출입 장' : '지금 화면';
      const e = await screen({ on, prep: async (g) => { await g.msg('CO1', evil); } });
      if (on) await e.click('[data-gb-cone="CO1"]'); else await e.click('[data-dbreq-msg="CO1"]');
      await until(() => e.$('[data-gm-prev]'));
      const p = e.$('[data-gm-prev]');
      ok(!!p && p.textContent === evil && p.children.length === 0 && !e.$('[data-gm] img, [data-gm] b'), `${name} — 글자 그대로, 새 요소 0`, p && p.innerHTML);
      e.end();
    }
  });

  await part('[10] 옛 창구(줄에 msg 가 없음) — 칸이 안 보이고 나머지는 같다', async () => {
    const old = (body, go) => (body.op === 'reqList' ? go().then((j) => ({ ...j, rows: (j.rows || []).map(({ msg, alarm, ...r }) => r) })) : null);
    let e = await screen({ hook: old });
    await e.click('[data-gb-waitopen="db/cone/CG1"]'); await until(() => e.$('[data-owner-sheet]'));
    ok(!e.$('[data-gm]') && !!e.$('[data-gu-go]') && !!e.$('[data-gb-reject]'), '요청 판 — 칸 없음 · 열기·거부는 그대로');
    await e.click('[data-owner-sheet-close]');
    await e.click('[data-gb-cone="CO1"]'); await until(() => e.$('[data-owner-sheet]'));
    ok(!e.$('[data-gm]') && !!e.$('[data-gb-cut]'), '열린 폰 판 — 칸 없음 · 막기는 그대로');
    ok(!e.errs.length, '화면 오류 없음', e.errs); e.end();
    e = await screen({ on: false, hook: old });
    ok(!e.$('[data-dbreq-msg]') && !!e.$('[data-dbreq-row]'), '지금 화면 — [메시지] 없음'); e.end();
  });

  await part('[10-2] 보내기 실패와 답 잃음 — 됐다고 하지 않는다 · 쓰던 글은 남긴다', async () => {
    let e = await screen({ hook: (b) => (b.op === 'msg' ? Promise.resolve({ ok: false, why: '시험용 거절' }) : null) });
    await e.click('[data-gb-cone="CO1"]'); await until(() => e.$('[data-owner-sheet]'));
    await e.type('안 가는 글'); await e.click('[data-gm-send]'); await until(() => e.$('[data-gate-notice]'));
    ok(e.$('[data-gate-notice]') && e.$('[data-gate-notice]').getAttribute('data-gate-notice') === 'err' && /메시지를 보내지 못했습니다 — 시험용 거절/.test(e.text('[data-gate-notice]')) && e.$('[data-gm-text]').value === '안 가는 글' && !e.g.cell('CO1').msg, '거절 — 까닭 · 글 남음', e.text('[data-gate-notice]'));
    e.end();
    e = await screen({ hook: (b, go) => (b.op === 'msg' ? go().then(() => ({ ok: false, why: '답 없음', noAnswer: true })) : null) });
    await e.click('[data-gb-cone="CO1"]'); await until(() => e.$('[data-owner-sheet]'));
    await e.type('답을 잃은 글'); await e.click('[data-gm-send]'); await until(() => e.$('[data-gate-notice]'));
    ok(e.$('[data-gate-notice]') && e.$('[data-gate-notice]').getAttribute('data-gate-notice') === 'ok' && /다시 읽어 보니 됐습니다/.test(e.text('[data-gate-notice]')) && e.$('[data-gm-text]').value === '', '답은 없었지만 적힘 — 다시 읽어 확인', e.text('[data-gate-notice]'));
    e.end();
  });

  await part('[판정] 상태 글', async () => {
    const row = (o) => ({ app: 'cone', uid: 'A', at: T0 - H, msg: null, alarm: false, seenAt: 0, ...o });
    ok(G.msgView(row({ app: 'tally' }), T0) === null && G.msgView(row({ owner: true }), T0) === null && G.msgView({ app: 'cone', uid: 'A', at: 1 }, T0) === null, '검수앱·소유자·옛 창구 줄은 없음');
    ok(G.msgView(row({ at: 0 }), T0).can === false && /요청 기록이 없는 폰/.test(G.msgView(row({ at: 0 }), T0).why), '요청 기록이 없으면 못 보냄과 까닭');
    const m = { at: T0 - 30 * MIN, text: '글', readAt: 0, pushAt: 0 };
    ok(/\[확인\]을 안 눌렀습니다/.test(G.msgView(row({ msg: m, seenAt: T0 - 10 * MIN }), T0).note) && G.msgView(row({ msg: m, seenAt: T0 - 29 * MIN }), T0).note === '', '들어왔는데 안 누른 것 — 6분이 지난 뒤에만');
    ok(/알림 보냄 14:01/.test(G.msgView(row({ msg: { ...m, pushAt: T0 - 29 * MIN }, alarm: true }), T0).note), '알림을 보낸 때가 있으면(2판) 그 때');
    ok(G.msgView(row({ msg: { ...m, at: T0 - 2 * DAY } }), T0).state.includes('12-31 14:30'), '지난 날 글은 날짜와 함께', G.msgView(row({ msg: { ...m, at: T0 - 2 * DAY } }), T0).state);
  });

  await part('[연결]', async () => {
    ok(/smoke_conemsg\.cjs/.test(rd('build.sh')) && /smoke_conemsg_cone\.cjs/.test(rd('build.sh')), 'build.sh 에 두 연막');
    ok(!JSON.stringify(said).includes(TOK('Q')), '창구 console 에 알림 번호 없음');
  });

  console.log(`\n${bad ? '⛔' : '✅'} 콘앱 메시지 창구·관리앱 연막 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('⛔ 연막검사 실행 실패', e); process.exit(1); });
