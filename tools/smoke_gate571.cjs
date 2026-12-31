// 관리앱 «출입» 새 장의 판정(src/ownerGate.js) 연막 — 진짜 창구 admit.js 를 메모리 DB 에 붙여 얻은 답으로 돌린다. 막힌 폰의 까닭(src/dbReqCut.js · DbReqScreen)과 퇴사 처리 때 폰·콘앱 막기와 요청 거부(ownerGate.retireTargets · src/retireCut.js · useStaffActions — 켜짐 · 끄면 종전)까지.
//   사람 이름·기기인식번호·출입 번호는 모두 지어낸 것이다(정해 둔 «내 기기» 번호는 소스의 상수에서 꺼내 쓴다). 바깥으로 나가지 않는다. 못 읽음·거절·답 없음을 먼저 본다.
//   실행 — TZ=Asia/Seoul node tools/smoke_gate571.cjs <repoRoot>
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const esb = require(path.join(ROOT, 'node_modules/esbuild')), { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
const A = require(path.join(ROOT, 'server/claude-proxy/admit.js'));
const RULES = JSON.parse(fs.readFileSync(path.join(ROOT, 'database.rules.json'), 'utf8')).rules;
let n = 0, bad = 0;
const ok = (c, m, d) => { n++; if (!c) bad++; console.log(`  ${c ? '✔' : '✘'} ${m}${!c && d !== undefined ? ' — ' + JSON.stringify(d).slice(0, 700) : ''}`); };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, { 나온것: a, 바란것: b });
const copy = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const cjs = (file) => { const b = esb.buildSync({ entryPoints: [path.join(ROOT, file)], bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'error' }); const m = { exports: {} }; new Function('module', 'exports', 'require', b.outputFiles[0].text)(m, m.exports, require); return m.exports; };
console.error = () => {};   // 창구가 적는 거절 줄은 이 연막이 일부러 만든 것이다

//  가짜 RTDB 는 창구 연막(smoke_admit_gate.cjs)의 것을 그대로 쓴다 — 두 벌 만들지 않는다
const gate = fs.readFileSync(path.join(ROOT, 'tools/smoke_admit_gate.cjs'), 'utf8'), from = gate.indexOf('function fakeDb('), to = gate.indexOf('// ── 시험 토큰');
if (from < 0 || to < from) { console.log('  ✘ smoke_admit_gate.cjs 에서 가짜 DB 를 찾지 못함'); process.exit(1); }
const fakeDb = new Function('copy', 'crypto', 'isObj', 'RULES', 'WHO', `${gate.slice(from, to)}; return fakeDb;`)(copy, crypto, (v) => v && typeof v === 'object', RULES, { getStore: () => null });

const H = 3600e3, DAY = 24 * H, T0 = Date.UTC(2027, 0, 20, 1, 0);   // 2027-01-20 10:00 한국 시각(창구 기록이 온전한 때)
let clk = T0;
const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }), PEM = publicKey.export({ type: 'spki', format: 'pem' }), b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const gid = () => { const s = Math.floor(clk / 1000), x = `${b64({ alg: 'RS256', kid: 'k1' })}.${b64({ iss: 'https://securetoken.google.com/greenmarinetally', aud: 'greenmarinetally', sub: 'GOWN', iat: s - 10, exp: s + 3600, email: A.OWNER_GOOGLE_EMAIL, email_verified: true, firebase: { identities: { 'google.com': ['1'] } } })}`; return `${x}.${crypto.sign('RSA-SHA256', Buffer.from(x), privateKey).toString('base64url')}`; };
function mk(tree) {
  const db = fakeDb(tree), api = A.makeAdmit({ access: async () => 'SA', fetch: db, getCerts: async () => ({ k1: PEM }), now: () => clk });
  const call = async (op, x = {}) => { const r = { code: 200 }; await api.handle({ body: { op, gid: gid(), ...x } }, { status(c) { r.code = c; return this; }, json(b) { r.b = b; } }); return r.code === 200 ? r.b : { ok: false, why: r.b.why, code: r.code }; };
  return { db, call };
}
const OWN = '소유자', OFF = { 막힌이: true };
const G = cjs('src/ownerGate.js'), { OWNER_NAME } = cjs('src/adminGuard.js');
const accOf = (tree) => Array.from({ length: 30 }, (_, i) => A.kstDay(clk - i * DAY)).flatMap((day) => Object.values((tree.access_log || {})[day] || {}).map((v) => ({ ...v, day })));
async function srcOf(m, more = {}) { return { list: await m.call('reqList'), past: await m.call('past'), useTree: {}, reqLog: {}, acc: accOf(m.db.tree()), now: clk, owner: OWN, hidden: ['숨김'], staffOff: {}, deleted: {}, ...more }; }
const logs = (rows) => { const t = {}; rows.forEach((r, k) => { const d = A.kstDay(r.at); (t[d] || (t[d] = {}))[`k${k}`] = r; }); return t; };
const use = (d, at, name) => ({ t: 'usage', k: 'tally', d, n: name, at, b: 1 });
const cone = (d, at, vsl) => (vsl ? { t: 'coneVoy', d, at, vsl, k: `${vsl}_1E` } : { t: 'cone', d, at });
const req = (app, name, dev, at, o = {}) => ({ app, at, st: 'wait', memo: '', dev, ...(name ? { name } : {}), ...o });
const pass = (app, open, o = {}) => ({ at: open, apps: { [app]: open }, ...(app === 'cone' ? { appExp: { cone: open + 18 * H }, exp: open + 18 * H } : {}), ...o });

(async () => {
  console.log('[1] 못 읽었으면 숫자·«없음»을 만들지 않는다');
  {
    const base = { past: null, useTree: { tally: { 막힌이: { kind: 'tally', id: '막힌이', promise: true, memo: '야간입니다', at: T0 - 3 * 60e3, st: 'wait', dev: 'devaaaa00001' } } }, reqLog: null, acc: null, now: T0, owner: OWN, hidden: [], staffOff: OFF, deleted: {} };
    for (const [why, list] of [['아직 안 물음', null], ['창구가 거절', { ok: false, why: '구글 로그인이 필요합니다' }], ['줄이 없는 답', { ok: true }]]) {
      const s = { ...base, list }, v = G.gateView(s);
      ok(!v.ok && v.wait.n === null && v.tally === null && v.cone === null && v.pcs === null && v.mine === null && v.ended.n === null && v.last === '' && v.nextClose === 0, `${why} — 기다리는 수·칩·끝난 기록이 모두 null`, v);
      eq([v.wait.show.map((w) => w.title), G.staffPhoneText('갑돌', s), G.qrAnswer('devaaaa00001', s).k, G.personCounts('tally/갑돌', s), G.actDone(list, { uid: 'U1', app: 'tally' }, 'ok', T0)], [['막힌이'], '', 'unread', null, null], `${why} — 이름 요청은 남고, 인원 관리 표시 없음 · QR «못 읽음» · 횟수 모름 · 됐는지 모름`);
    }
    eq([G.crownCount(null, '', base), G.crownCount({ ok: false, why: '창구 응답 없음' }, '', base), G.crownCount({ ok: true, n: 2 }, '구독 실패', base), G.crownCount({ ok: true }, '', base).n, G.crownCount({ ok: true, n: 2 }, '', base)],
      [{ n: null, err: '' }, { n: null, err: '창구 응답 없음' }, { n: null, err: '구독 실패' }, null, { n: 3, err: '' }], '👑 — 아직 모름은 빈 값 · 하나라도 못 읽으면 «!» · 다 읽으면 창구 2 + 이름 요청 1 = 3');
    const m = mk({}); m.db.fault = () => 'fail';
    const s = await srcOf(m); ok(!G.gateView(s).ok && /실패/.test(G.gateView(s).why), 'DB 가 고장 난 진짜 창구 답(503) — 못 읽음과 까닭', s.list);
    const m2 = mk({}), s2 = await srcOf(m2); eq([G.gateView(s2).ok, G.gateView(s2).wait.n, G.tallyChips(s2).n, G.coneChips(s2).n, G.endedRecords(s2).n], [true, 0, 0, 0, 0], '비어 있는 DB 는 진짜 0');
    ok(G.endedRecords({ ...s2, past: { ok: false, why: 'x' } }).n === null && G.endedRecords({ ...s2, reqLog: null }).miss.join() === 'reqLog', '지난 기록이나 옛 요청서만 못 읽어도 끝난 기록 수는 null');
  }

  console.log('[2] 기다리는 줄');
  {
    const wait = {}; for (let k = 0; k < 7; k++) wait[`UW${k}`] = req('cone', '', `devwait0000${k}`, T0 - (7 - k) * 60e3);
    const tree = {
      db_req: { cone: { ...wait, UOLD: req('cone', '', 'devold000001', T0 - 51 * H) }, tally: {
        UAUTO: req('tally', '갑돌', 'devauto00001', T0 - 5 * H, { memo: '[자동] 쓰던 기기가 막혀 앱이 보냄' }), UPREV: req('tally', '갑돌', 'devauto00001', T0 - 9 * DAY, { st: 'revoked', doneAt: T0 - 8 * DAY }),
        UPC: req('tally', '사무실9번PC', 'devpc0000001', T0 - 4 * H, { memo: '[공용 PC]' }), UDIFF: req('tally', '을순', 'devdiff00001', T0 - 3 * H, { memo: '새 폰입니다' }), UGONE: req('tally', '떠난이', 'devgone00001', T0 - 2 * H) } },
      access_log: logs([use('devauto00001', T0 - 9 * DAY, '갑돌'), use('devdiff00001', T0 - DAY, '병수'), ...[0, 1, 2].map((d) => cone('devwait00000', T0 - (d + 1) * DAY, 'AAAA'))]),
    };
    const m = mk(tree), useTree = { tally: { 막힌이: { kind: 'tally', id: '막힌이', promise: true, memo: '오늘 야간', at: T0 - 6 * H, st: 'wait', dev: 'devdiff00001' }, 열린이: { kind: 'tally', id: '열린이', promise: true, at: T0 - H, st: 'wait' } } };
    const s = await srcOf(m, { useTree, staffOff: OFF, deleted: { 떠난이: { name: '떠난이', deletedAt: 1 } } }), w = G.waitRows(s), all = [...w.show, ...w.more], by = (t) => all.find((x) => x.title === t);
    eq([w.n, w.show.length, w.more.length, w.old.map((x) => x.waited)], [13, 5, 7, ['2일 3시간']], '열셋 — 다섯 · 더보기 일곱 · 하루 넘은 것 하나는 접음(막히지 않은 이름의 묵은 칸은 안 셈)');
    eq(w.show.map((x) => `${x.title}|${x.line}|${x.hist}`), ['막힌이|이름 막힘 · 6시간 기다림|', '갑돌|전에 막은 폰 · 5시간 기다림|01-12 막음 · 앱이 보냄 · 기록 이름 같음', '사무실9번PC|공용 PC · 4시간 기다림|들어올 때마다 비밀번호', '을순|3시간 기다림|첫 요청 · 기록 이름 다름', '떠난이|2시간 기다림|첫 요청 · 기록 이름 없음'], '오래 기다린 차례 · 꼬리표 · 이름 확인 · 이름 막힘을 섞음');
    ok(by('갑돌').bad && by('갑돌').tags.some((t) => t.k === 'auto') && by('갑돌').say === '' && by('을순').say === '새 폰입니다' && by('떠난이').retired, '전에 막은 폰은 빨강 · 앱이 붙인 표시는 남긴 말이 아님 · 퇴사자 이름 표시');
    eq(all.find((x) => x.key === 'db/cone/UW0').hist, '첫 요청 · 30일 중 3일 씀', '콘앱 줄 — 몇 번째 요청 · 30일 중 며칠');
    eq(G.waitRows(s, 'db/cone/UOLD').show[0].key, 'db/cone/UOLD', 'QR 로 온 기기는 접힌 것이어도 맨 위');
    const n1 = await m.call('waitN'); eq(G.crownCount(n1, '', s).n, w.n, '👑 숫자 = 화면의 기다리는 수');
    ok(G.waitRows({ ...s, past: null }).show.find((x) => x.title === '을순').hist === '기록 이름 다름', '지난 기록을 못 읽었으면 «첫 요청»이라 하지 않는다');
  }

  console.log('[3] 막음·거부 뒤 같은 번호의 새 요청 — 창구 기록으로 안다');
  {
    const m = mk({ db_req: { cone: { U1: req('cone', '', 'devcone00001', T0 - H, { memo: '꾸준히 쓰겠습니다' }), U2: req('cone', '', 'devcone00002', T0 - H) } } });
    const at = async (uid) => (await m.call('reqList')).rows.find((r) => r.uid === uid), press = async (uid, act, o) => m.call('approve', G.actBody(await at(uid), act, o));
    await press('U1', 'ok'); clk += H; await press('U1', 'revoke', { why: 'promise' }); await press('U2', 'no');
    clk += H; m.db.set('db_req/cone/U1', req('cone', '', 'devcone00001', clk - 60e3)); m.db.set('db_req/cone/U2', req('cone', '', 'devcone00002', clk - 60e3));
    let s = await srcOf(m), w = G.waitRows(s).show;
    eq(w.map((x) => [x.tags[0].t, x.hist, x.count.n, x.count.text]), [['전에 막은 폰', '01-20 약속 위반으로 막음', 2, '2번째 요청'], ['전에 막은 폰', '01-20 거부함', 2, '2번째 요청']], '약속 위반·거부가 빨간 꼬리표와 날짜로');
    await press('U1', 'ok'); clk += 19 * H; m.db.set('db_req/cone/U1', req('cone', '', 'devcone00001', clk - 60e3)); s = await srcOf(m); w = G.waitRows(s).show.find((x) => x.key === 'db/cone/U1');
    ok(!w.bad && w.count.n === 3 && G.waitRows(s).show.length === 2, '막은 뒤 다시 열어 준 적이 있으면 «전에 막은 폰»이 아니다 · 세 번째 요청', w);
    const e = G.endedRecords(s); eq([e.n, e.months[0].pass.map((p) => [p.uid, p.end, p.span])], [3, [['U1', 'time', '01-20 12:00부터'], ['U1', 'promise', '01-20 11:00까지'], ['U2', 'no', '01-20 11:00']]], '끝난 기록 셋 — 막음·거부·시간 끝을 한 번씩(목록에 남은 지난 출입증과 겹치지 않음)');
    eq([G.personCounts('cone/devcone00001', s), G.personCounts('cone/devcone00002', s)], [{ req: 3, ok: 2, no: 0, cut: 1 }, { req: 2, ok: 0, no: 1, cut: 0 }], '사람별 횟수');
    clk = T0;
  }

  console.log('[4] 끝난 기록 — 창구 2.0 앞의 줄로 채우고 두 번 세지 않는다');
  {
    const O = T0 - 3 * DAY, tree = { db_allow: { UE: pass('cone', O), UX: pass('cone', T0 - H), UG: { ...pass('tally', O), owner: true } }, db_req: { cone: { UE: req('cone', '', 'devexp000001', O - H, { st: 'ok', doneAt: O, exp: O + 18 * H }), UX: req('cone', '', 'devlive00001', T0 - 2 * H, { st: 'ok', doneAt: T0 - H, exp: T0 + 17 * H }) },
      tally: { UR: req('tally', '갑돌', 'devrev000001', O - H, { st: 'revoked', doneAt: O }), UN: req('tally', '을순', 'devno0000001', O - H, { st: 'no', doneAt: O }), UG: req('tally', OWN, 'devown000001', O, { st: 'ok', doneAt: O }) } } };
    const reqLog = { cone: { devexp000001: { a1: { t: 'req', at: O - 20 * DAY, promise: true, memo: '', res: 'ok', doneAt: O - 20 * DAY + H } } } };
    const m = mk(tree); let s = await srcOf(m, { reqLog }), e = G.endedRecords(s);
    eq([e.n, e.passN, e.oldN, e.months.map((x) => `${x.label} ${x.n}`)], [4, 3, 1, ['1월 3', '12월 1']], '기록 줄이 하나도 없어도 목록의 끝난 셋 + 옛 요청서 하나 · 산 것과 소유자는 안 셈 · 달마다');
    eq(e.months[0].pass.map((p) => p.endText).sort(), ['거부', '막음', '시간 끝'], '끝난 까닭');
    m.db.fault = (x, p) => (/^db_req_log/.test(p) && x === 'PUT' ? 'fail' : ''); const j = await m.call('approve', G.actBody(s.list.rows.find((r) => r.uid === 'UX'), 'revoke')); m.db.fault = null;
    s = await srcOf(m, { reqLog }); eq([j.logLeft, G.endedRecords(s).n], [true, 5], '막은 기록을 못 남겼어도(logLeft) 목록의 «거둠»으로 하나 는다');
    m.db.set('db_req_log/UR/d5', { t: 'done', app: 'tally', act: 'revoke', at: O, reqAt: O - H, openAt: O - 2 * H }); eq(G.endedRecords(await srcOf(m, { reqLog })).n, 5, '같은 막음이 창구 기록과 목록에 다 있으면 하나');
    eq(G.personCounts('cone/devexp000001', s), { req: 2, ok: 2, no: 0, cut: 0 }, '옛 요청서와 새 출입증을 더한 횟수');
    const c = G.requestCount({ app: 'cone', uid: 'UE', dev: 'devexp000001' }, { ...s, reqLog: { cone: {} }, acc: [{ t: 'cone', d: 'devexp000001', at: G.GATE_LOG_FROM - DAY, day: '261223' }] });
    eq([c.n, c.sure, c.text, c.total], [1, false, '', '1번 이상'], '기록이 안 남던 때부터 쓰던 폰 — «첫 요청»이라 하지 않고 «N번 이상»');
    const more = copy(await srcOf(m, { reqLog })); more.past.months[0].n = 999; ok(G.endedRecords(more).cut, '달의 줄이 잘렸으면 cut');
  }

  console.log('[5] 칩 · 공용 PC · 내 기기 · QR · 인원 관리');
  {
    const O = T0 - 2 * DAY, [mineHead] = Object.keys(G.MY_UID_HEADS), MY = mineHead + 'x'.repeat(16);
    const T = (name, dev, o = {}) => req('tally', name, dev, O - H, { st: 'ok', doneAt: O, ...o });
    const tree = { db_req: { tally: { UA1: T('갑돌', 'devaaa000001'), UA2: T('갑돌', 'devaaa000002'), UA3: T('갑돌', 'devaaa000003'), UB: T('을순', 'devbbb000001'), UK: T('클로드', 'devkkk000001'), [MY]: T('아무개', 'devmmm000001'), UPC: T('사무실9번PC', 'devpcc000001', { memo: '[공용 PC]' }), UNO: T('병수', 'devnoo000001', { st: 'no' }), UGO: T(OWN, 'devown000001') },
      cone: { UC1: req('cone', '', 'devaaa000001', O, { st: 'ok' }), UC2: req('cone', '', 'devccc000002', T0 - 2 * H, { st: 'revoked' }), UC3: req('cone', '', 'devccc000003', T0 - 30 * H, { st: 'ok', doneAt: T0 - 29 * H }), UC4: req('cone', '', 'devccc000004', T0 - H, { st: 'no', doneAt: T0 - H }), UC5: req('cone', '', 'devccc000005', T0 - H) } },
    db_allow: { UA1: pass('tally', O), UA2: pass('tally', O), UA3: pass('tally', O), UB: pass('tally', O), UK: pass('tally', O), [MY]: pass('tally', O), UPC: pass('tally', O), UNO: pass('tally', O), UGO: { ...pass('tally', O), owner: true }, UC1: pass('cone', T0 - 9 * H), UC2: pass('cone', T0 - H), UC3: pass('cone', T0 - 29 * H) },
    access_log: logs([use('devaaa000001', T0 - H, '갑돌'), use('devaaa000002', T0 - 3 * DAY, '갑돌'), use('devaaa000003', T0 - H, '병수'), cone('devaaa000001', T0 - 2 * H, 'BBBB'), cone('devaaa000001', T0 - DAY, 'BBBB'), cone('devaaa000001', T0 - DAY, 'AAAA')]) };
    const m = mk(tree), s = await srcOf(m, { deleted: { 을순: { name: '을순', deletedAt: 1 } } }), t = G.tallyChips(s), chip = (l) => t.chips.find((c) => c.label === l);
    eq(t.chips.map((c) => `${c.label}|${c.tone}|${c.when}`), ['을순|bad|안 들어옴', '갑돌 · 2대|out|1대 안 들어옴', '갑돌|in|오늘 09:00', '병수|out|안 들어옴', '클로드|out|안 들어옴'], '같은 이름·같은 기록은 한 칩, 기록 이름이 다른 폰은 따로 · 퇴사자 빨강 맨 앞 · 이름만 «클로드»인 폰은 숨지 않음 · 요청 칸이 «거부»여도 열려 있으면 칩');
    ok(chip('갑돌 · 2대').phones[0].cone && chip('갑돌 · 2대').phones[0].cone.by === 'dev' && !chip('갑돌 · 2대').phones[1].cone, '같은 기기인식번호로 콘앱도 열려 있음');
    eq([G.sharedPcs(s).map((p) => [p.name, p.act]), G.myDevices(s).own.map((o) => [o.name, o.n]), G.myDevices(s).owners.length], [[['사무실9번PC', 'revoke']], [[G.MY_UID_HEADS[mineHead], 1]], 1], '공용 PC · 내 기기(정해 둔 번호) · 소유자 묶음');
    const c = G.coneChips(s); eq(c.chips.map((x) => [x.name, x.closes, x.left, x.tone, x.daysText, x.shipsText]), [['DEVA', '19:00', 50, 'in', '30일 중 2일 씀', 'BBBB 2일 · AAAA 1일'], ['DEVC', '내일 03:00', 94, 'out', '전에 쓴 기록 없음', '']], '콘앱 — 닫히는 때·남은 비율·쓴 날·배. 요청 칸이 «거둠»이어도 산 출입증은 칩, 끝난 것은 뺀다');
    eq([G.nextCloseAt(s), G.coneChips({ ...s, now: T0 + 10 * H }).n], [T0 + 9 * H, 1], '가장 가까운 닫히는 때 · 그때가 지나면 목록을 다시 안 읽어도 빠진다');
    eq(['1', '3', '4', '5', '9'].map((k) => G.qrAnswer(`devccc00000${k}`, s).k).concat(G.qrAnswer('DEVA AA00 0001', s).k), ['none', 'none', 'no', 'wait', 'none', 'open'], 'QR — 거부함 · 기다림 · 아직 안 보냄 · 이미 열림');
    ok(/시간이 끝나/.test(G.qrAnswer('devccc000003', s).text) && G.qrAnswer('devccc000005', s).key === G.waitRows(s).show[0].key, 'QR — 끝난 폰은 까닭을 말하고, 기다리면 그 줄 열쇠를 준다');
    await m.call('approve', G.actBody(s.list.rows.find((r) => r.uid === 'UC2'), 'revoke')); eq(G.qrAnswer('devccc000002', await srcOf(m)).k, 'cut', 'QR — 막음');
    eq(['갑돌', '을순', '정대', OWN].map((x) => G.staffPhoneText(x, s)), ['폰 3대', '폰 1대', '자기 폰 승인 없음', ''], '인원 관리 표시 — 소유자에게는 안 붙임');
    const noAcc = { ...s, acc: null }; eq([G.coneChips(noAcc).chips[0].days, G.coneChips(noAcc).chips[0].daysText, G.coneChips(noAcc).chips[0].count], [null, '', null], '접속 기록을 못 읽었으면 쓴 날·횟수는 빈 값');
  }

  console.log('[6] 누른 뒤 — 답의 줄을 합친 목록이 다시 읽은 목록과 같다');
  {
    const O = T0 - 2 * DAY, m = mk({ db_req: { cone: { U1: req('cone', '', 'devcone00001', T0 - H) }, tally: { U2: req('tally', '갑돌', 'devtal000001', T0 - H) } }, db_allow: { U1: { ...pass('cone', O), seen: { cone: O + H } } }, access_log: logs([use('devtal000001', T0 - DAY, '갑돌'), cone('devcone00001', O + H)]) });
    let list = await m.call('reqList'); const sort = (r) => Object.fromEntries(Object.entries(r).sort());
    for (const [uid, act, o] of [['U1', 'ok', {}], ['U1', 'ok', { renew: true }], ['U2', 'ok', {}], ['U1', 'revoke', {}], ['U2', 'revoke', { why: 'promise' }]]) {
      clk += 60e3; const row = list.rows.find((r) => r.uid === uid), j = await m.call('approve', G.actBody(row, act, o)), again = await m.call('reqList'); list = G.mergeRow(list, j.row);
      eq(sort(list.rows.find((r) => r.uid === uid)), sort(again.rows.find((r) => r.uid === uid)), `${uid} ${act}${o.renew ? '(새 18시간)' : ''} — 합친 줄 = 다시 읽은 줄`); ok(G.actDone(again, row, o.renew ? 'renew' : act, clk) === true && G.actDone({ ok: true, rows: [row] }, row, o.renew ? 'renew' : act, clk) === false, '  다시 읽어 «됐다»와 «안 됐다»를 가림');
    }
    const old = { ok: true, rows: [{ uid: 'U', app: 'tally', name: '갑돌', dev: 'd1', openAt: 5, seenAt: 9, logNames: ['갑돌'], same: true }] };
    eq([G.mergeRow(old, { uid: 'U', app: 'tally', name: '갑돌', dev: 'd1', openAt: 20 }).rows[0].seenAt, G.mergeRow(old, { uid: 'U', app: 'tally', name: '갑돌', dev: 'd1', openAt: 5 }).rows[0].seenAt, 'same' in G.mergeRow(old, { uid: 'U', app: 'tally', name: '을순', dev: 'd1', openAt: 5 }).rows[0], G.mergeRow(null, { uid: 'U' })], [0, 9, false, null], '다시 열린 줄의 옛 들어온 때는 지움 · 그대로면 둠 · 이름이 바뀌면 옛 대조를 버림');
    const stale = { ...list.rows[0], at: 1 }, j = await m.call('approve', G.actBody(stale, 'ok')); ok(!j.ok && j.code === 409, '화면이 본 at 이 다르면 창구가 409 로 거절', j);
    clk = T0;
  }

  {
    const b = { uid: 'U', app: 'cone', at: 5, openAt: 9 }, line = (o) => ({ uid: 'U', app: 'cone', act: 'revoke', at: 20, reqAt: 5, openAt: 9, why: '', ...o }), p = (...rows) => ({ ok: true, months: [{ rows }] });
    eq([G.cutLineOf({ ok: false }, b), G.cutLineOf(p(), b), G.cutLineOf(p(line({})), b), G.cutLineOf(p(line({ why: 'promise' })), b), G.cutLineOf(p(line({ why: 'promise', openAt: 1 })), b), G.cutLineOf(p(line({ why: 'promise', at: 15 }), line({})), b)], [null, 'none', 'plain', 'promise', 'none', 'plain'], '이번 막은 줄의 까닭 — 못 읽음 · 없음 · 그냥 · 약속 위반 · 앞 출입증의 줄은 안 봄 · 마지막 줄');
  }

  console.log('[7] 막힌 폰의 까닭 — 이번 막음의 줄만');
  const C = cjs('src/dbReqCut.js');
  {
    const m = mk({ db_req: { tally: { U1: req('tally', '갑돌', 'devtal000001', T0 - H, { memo: '열심히 하겠습니다' }) } } }), press = async (act, o) => { clk += 60e3; return m.call('approve', G.actBody((await m.call('reqList')).rows[0], act, o)); }, see = () => C.cutNoticeOf(m.db.at('db_req_log/U1'), 'tally', m.db.at('db_req/tally/U1')), again = (memo) => { clk += 60e3; m.db.set('db_req/tally/U1', req('tally', '갑돌', 'devtal000001', clk, { memo })); };
    ok(see() === null, '기록이 없으면 까닭 없음'); await press('ok'); ok(see() === null, '열려 있으면 까닭 없음');
    await press('revoke', { why: 'promise' }); eq(see(), { title: '약속 위반으로 막았습니다.', sent: '01-20 09:00', memo: '열심히 하겠습니다' }, '약속 위반 — 까닭과 그때 요청서'); ok(C.cutNoticeOf(m.db.at('db_req_log/U1'), 'cone', m.db.at('db_req/tally/U1')) === null, '다른 앱의 줄은 쓰지 않는다');
    again('다시요'); ok(see() === null, '새 요청을 보냈으면 옛 막음을 보이지 않는다'); await press('no'); ok(see() === null, '새 요청이 거부되면 약속 위반이 아니다');
    again('[자동] 쓰던 기기가 막혀 앱이 보냄'); await press('ok'); await press('revoke'); ok(see() === null, '그냥 막았으면 지금 글 그대로');
    again('[자동] 쓰던 기기가 막혀 앱이 보냄'); await press('ok'); m.db.fault = (x, p) => (/^db_req_log/.test(p) && x === 'PUT' ? 'fail' : ''); await press('revoke', { why: 'promise' }); m.db.fault = null; ok(see() === null, '이번 막음의 줄이 안 남았으면 앞 약속 위반을 대신 보이지 않는다');
    again('[자동] 쓰던 기기가 막혀 앱이 보냄'); await press('ok'); await press('revoke', { why: 'promise' }); eq(see().memo, '', '앱이 붙인 표시는 본인이 쓴 말로 보이지 않는다');
    const rd = new Function('auth', '$uid', `return ${RULES.db_req_log.$uid['.read']};`); ok(rd({ uid: 'U1' }, 'U1') === true && rd({ uid: 'U2' }, 'U1') === false && !rd(null, 'U1'), '규칙 — 자기 번호의 기록만 읽는다'); clk = T0;
  }
  const until = async (fn, ms = 4000) => { const t = Date.now(); while (Date.now() - t < ms) { if (fn()) return true; await new Promise((r) => setTimeout(r, 10)); } return false; };
  const bundle = async (contents, stubs, edit) => (await esb.build({ stdin: { resolveDir: path.join(ROOT, 'src'), loader: 'jsx', contents }, bundle: true, platform: 'browser', format: 'iife', write: false, logLevel: 'error', loader: { '.js': 'jsx' }, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' },
    plugins: [{ name: 'stub', setup(b) { b.onResolve({ filter: /^\.\.?\// }, (a) => (stubs[path.basename(a.path)] ? { path: path.basename(a.path), namespace: 'stub' } : null)); b.onLoad({ filter: /.*/, namespace: 'stub' }, (a) => ({ contents: stubs[a.path], loader: 'js' })); if (edit) b.onLoad({ filter: /retireCut\.js$/ }, (a) => ({ contents: edit(fs.readFileSync(a.path, 'utf8')), loader: 'js' })); } }] })).outputFiles[0].text;
  const page = (code) => { const w = new JSDOM('<!doctype html><html><body><div id="app"></div></body></html>', { url: 'http://localhost/', runScripts: 'outside-only', pretendToBeVisual: true }).window; const st = w.setTimeout.bind(w); w.setTimeout = (f, ms, ...a) => st(f, ms >= 10000 ? 40 : ms, ...a); w.atob = atob; w.TextDecoder = TextDecoder; w.console.warn = () => {}; w.eval(code); return w; };
  {
    const code = await bundle("import React from 'react'; import { createRoot } from 'react-dom/client'; import S from './components/DbReqScreen.jsx'; import { setDbToken } from './dbPass.js'; window.__go = (t) => { setDbToken(t); createRoot(document.getElementById('app')).render(<S />); };",
      { 'push.js': 'export const getReqPushToken = async () => "";', 'accessLog.js': "export const accessDeviceId = () => 'devtal000001'; export const ACCESS_SKIP_NAMES = []; export const isSkipDevice = () => false; export const skipDevices = () => new Set();", 'utils.js': "export const APP_VERSION = '연막';", 'sharedPcLearn.js': 'export const learnSharedPc = () => {};', 'GoogleOwnerBar.jsx': 'export default function G() { return null; }' });
    const run = async (rec, logAt) => { const w = page(code), urls = []; let k = 0; w.fetch = async (u) => { urls.push(String(u)); const isLog = /db_req_log\/UPHONE\.json/.test(u); if (isLog) { k++; const v = logAt(k); return { ok: v !== 'fail', status: v === 'fail' ? 500 : 200, json: async () => v }; } return { ok: true, status: 200, json: async () => rec }; }; w.__go(`x.${b64({ user_id: 'UPHONE', exp: Math.floor(Date.now() / 1000) + 3600 })}.x`); await until(() => w.document.querySelector('[data-dbreq-screen] [data-dbreq-send]')); return { w, urls, n: () => k, q: (s) => w.document.querySelector(s) }; };
    const at = T0 - H, rec = { app: 'tally', at, st: 'revoked', name: '갑돌', memo: '열심히', doneAt: T0 }, line = { [`d${T0}`]: { t: 'done', app: 'tally', act: 'revoke', at: T0, reqAt: at, why: 'promise', memo: '열심히' } };
    let s = await run(rec, (k) => (k === 1 ? 'fail' : k === 2 ? null : line)); ok(await until(() => s.q('[data-dbreq-cut]')) && /약속 위반으로 막았습니다/.test(s.q('[data-dbreq-cut]').textContent) && /열심히/.test(s.q('[data-dbreq-cutref]').textContent) && !!s.q('[data-dbreq-send]'), '막힌 화면 — 첫 읽기 실패·아직 안 적힌 기록이어도 다음에 까닭과 요청서가 뜬다 · 다시 요청할 수 있다'); s.w.close();
    s = await run(rec, () => null); await until(() => s.n() >= 4); await new Promise((r) => setTimeout(r, 200)); ok(s.n() === 4 && !s.q('[data-dbreq-cut]') && /승인이 거두어졌습니다/.test(s.q('[data-dbreq-revoked]').textContent), '줄이 없으면 네 번에서 그치고 지금 글 그대로', s.n()); s.w.close();
    s = await run({ ...rec, st: 'no' }, () => line); await new Promise((r) => setTimeout(r, 150)); ok(s.n() === 0 && !s.q('[data-dbreq-cut]'), '막은 칸이 아니면 기록을 읽지 않는다'); s.w.close();
  }

  console.log('[8] 퇴사 처리 — 무엇을 막고 거부할지(판정 한 벌 ownerGate.retireTargets) · 잘못 막기를 먼저');
  {
    const O = T0 - 2 * DAY, MY = Object.keys(G.MY_UID_HEADS)[0] + 'x'.repeat(16);
    const T = (name, dev, o = {}) => req('tally', name, dev, O - H, { st: 'ok', doneAt: O, ...o }), C = (dev, o = {}) => req('cone', '', dev, O - H, { st: 'ok', doneAt: O, ...o });
    const live = (app) => pass(app, T0 - H);
    const tally = { P1: T('갑돌', 'devuid000001'), P2: T('갑돌', 'devone000002'), P3: T('갑돌', 'devtwo000003'), P4: T('갑돌', 'devlog000004'), P5: T('갑돌', ''), P6: T('갑돌', 'devpcx000006'), P7: T('갑돌', 'devown000007'), P8: T('갑돌', 'devend000008'),
      X2: T('을순', 'devtwo000003', { st: 'revoked' }), PW: T('갑돌', 'devtyp000009', { st: 'wait', doneAt: 0 }), PC: T('사무실PC', 'devpcx000006', { memo: '[공용 PC]' }), OW: T(OWN, 'devown000007'), [MY]: T('갑돌', 'devmine00010'), Z: T('갑돌순', 'devzzz000011') };
    const cones = { P1: C(''), CONE: C('devone000002'), CTWO: C('devtwo000003'), CLOG: C('devlog000004'), CBLANK: C(''), CPC: C('devpcx000006'), COWN: C('devown000007'), CEND: C('devend000008', { st: 'revoked' }), CWAIT: C('devend000008', { st: 'wait', doneAt: 0 }), CSTR: C('devtyp000009'), CMINE: C('devmine00010'), COTHER: C('devother0012') };
    const allow = {}; for (const u of ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'PC', MY, 'Z']) allow[u] = live('tally'); allow.OW = { ...live('tally'), owner: true };
    for (const u of ['CONE', 'CTWO', 'CLOG', 'CBLANK', 'CPC', 'COWN', 'CSTR', 'CMINE', 'COTHER']) allow[u] = live('cone');
    allow.P1 = { at: T0 - H, apps: { tally: T0 - H, cone: T0 - H }, appExp: { cone: T0 + 17 * H } };
    const m = mk({ db_req: { tally, cone: cones }, db_allow: allow, access_log: logs([use('devlog000004', T0 - DAY, '갑돌'), use('devlog000004', T0 - 2 * DAY, '병수')]) });
    const list = await m.call('reqList'), useTree = { tally: { 갑돌: { kind: 'tally', id: '갑돌', promise: true, at: T0 - H, st: 'wait' }, 을순: { kind: 'tally', id: '을순', promise: true, at: T0 - H, st: 'wait' } } };
    const v = G.retireTargets(' 갑돌 ', list, useTree, T0), keys = (x) => x.items.map((i) => `${i.key}:${i.act}`).sort();
    eq(keys(v).filter((k) => k.startsWith('cone/')), ['cone/CONE:revoke', 'cone/CWAIT:no', 'cone/P1:revoke'], '콘앱 — 같은 출입 번호(번호가 비어도) · 그 사람 폰 하나와만 맞는 번호 · 기다리는 요청은 거부. 빈 번호·닫힌 것·남의 것·내 기기·친 이름뿐인 요청의 번호는 안 건드림');
    eq(v.unsure.map((r) => r.uid).sort(), ['CLOG', 'COWN', 'CPC', 'CTWO'], '확인 필요 — 끝난 줄의 다른 이름 · 접속 기록에만 있는 다른 이름 · 소유자 · 공용 PC 가 같은 번호');
    eq(keys(v).filter((k) => !k.startsWith('cone/')), ['tally/P1:revoke', 'tally/P2:revoke', 'tally/P3:revoke', 'tally/P4:revoke', 'tally/P5:revoke', 'tally/P6:revoke', 'tally/P7:revoke', 'tally/P8:revoke', 'tally/PW:no', 'use/갑돌:no'].sort(), '검수앱 — 열린 폰은 막고 기다리는 요청·이름 요청은 거부. 소유자 묶음·공용 PC·내 기기·다른 이름은 안 건드림(이름 앞뒤 빈칸은 같은 이름)');
    const cut = G.retireTargets('갑돌', { ...list, cut: true }, useTree, T0); eq([keys(cut).filter((k) => k.startsWith('cone/')), cut.unsure.some((r) => r.uid === 'CONE')], [['cone/P1:revoke'], true], '목록이 잘렸으면 번호 짝은 확인 필요 · 같은 출입 번호만 막는다');
    //  콘앱 줄의 출입 번호로 다른 이름의 검수앱이 열려 있으면 확인 필요 — 번호가 그 사람 것과 맞아도 · 앞서 읽은 내 줄의 번호여도
    const hand = { ok: true, rows: [{ uid: 'K1', app: 'tally', name: '갑돌', dev: 'devhand00001', openAt: O, passed: true }, { uid: 'K2', app: 'tally', name: '을순', dev: 'devhand00002', openAt: O, passed: true }, { uid: 'K2', app: 'cone', dev: 'devhand00001', openAt: O, passed: true }] };
    const h1 = G.retireTargets('갑돌', hand, null, T0), h2 = G.retireTargets('갑돌', hand, null, T0, [{ uid: 'K2', app: 'tally', name: '갑돌', dev: 'devhand00009', openAt: O }]);
    eq([keys(h1), h1.unsure.map((r) => r.uid), h2.items.some((i) => i.key === 'cone/K2'), h2.unsure.map((r) => r.uid)], [['tally/K1:revoke'], ['K2'], false, ['K2']], '콘앱 uid 가 다른 이름의 산 검수앱과 같으면 막지 않고 확인 필요');
    eq(G.retireTargets('없는이', list, useTree, T0), { items: [], unsure: [], own: [] }, '그 이름이 없으면 아무것도 없다');
    eq(G.retireTargets('갑돌', { ok: true, rows: [] }, null, T0, v.own).items, [], '줄이 없으면 막을 것도 없다');
  }

  console.log('[9] 퇴사 처리 누름 — 켬(폰부터) · 상수를 끄면 종전과 같다');
  {
    const src = fs.readFileSync(path.join(ROOT, 'src/retireCut.js'), 'utf8');
    ok(/export const RETIRE_CUT_PHONES = true;/.test(src) && /17번 켜세요/.test(src), '상수는 켜져 있고 검수사 말씀이 적혀 있다');
    const fb = fs.readFileSync(path.join(ROOT, 'src/useStaffActions.js'), 'utf8').match(/import \{([^}]+)\} from '\.\/firebase\.js'/)[1].split(',').map((x) => x.trim());
    const stub = `const L = (k, v) => async (...a) => { window.__log.push(k + (a.length && typeof a[0] === 'string' ? ':' + a[0] : '')); if (window.__fail === k) throw new Error('끊김'); return v; };\n` + fb.map((f) => (/^fbSubscribe/.test(f) ? `export const ${f} = () => () => {};` : f === 'fbGetUseReqs' ? `export const ${f} = async () => { if (window.__fail === '이름읽기') throw new Error('끊김'); return JSON.parse(JSON.stringify(window.__use)); };` : f === 'fbRejectUseReq' ? `export const ${f} = async (by, kind, id) => { window.__log.push('이름거부 ' + id); if (window.__fail === '이름거부') return { ok: false, reason: '저장 실패' }; window.__use[kind][id].st = 'no'; return { ok: true }; };` : f === 'fbGetAdminGuard' ? `export const ${f} = async () => ({ admins: { 갑돌: { hash: 'set' }, 정대: { hash: 'set' } } });` : f === 'fbUpdateAdminGuard' ? `export const ${f} = async () => { window.__log.push('권한'); return window.__fail !== '권한'; };` : `export const ${f} = L('${f}', true);`)).join('\n');
    const code = (edit) => bundle(`import React from 'react'; import { createRoot } from 'react-dom/client'; import useStaffActions from './useStaffActions.js'; function X() { window.__act = useStaffActions({ current: '${OWNER_NAME}', extraStaff: { 갑돌: { name: '갑돌' } }, inspectors: {}, notify: (m) => window.__said.push(m) }); return null; } window.__go = () => createRoot(document.getElementById('app')).render(<X />);`, { 'firebase.js': stub }, edit);
    const off = await code((s) => s.replace('RETIRE_CUT_PHONES = true', 'RETIRE_CUT_PHONES = false')), on = await code(null);
    let O = 0; const T = (name, dev, o = {}) => req('tally', name, dev, O - H, { st: 'ok', doneAt: O, ...o });
    const base = () => ({ db_req: { tally: { U1: T('갑돌', 'devtal000001'), U2: T('갑돌', 'devtal000002'), U3: T('을순', 'devtal000003') } }, db_allow: { U1: pass('tally', O), U2: pass('tally', O), U3: pass('tally', O) } });
    //  콘앱 한 대(U1 과 같은 번호) · 확인 필요 한 대(U2 번호에 다른 이름) · 기다리는 검수앱 요청 하나 · 이름 요청 하나
    const full = () => { const t = base(); t.db_req.tally.UW = T('갑돌', 'devtal000009', { st: 'wait', doneAt: 0, at: clk - 60e3 }); t.db_req.cone = { C1: req('cone', '', 'devtal000001', O - H, { st: 'ok' }), C2: req('cone', '', 'devtal000002', O - H, { st: 'ok' }) }; t.db_allow.C1 = pass('cone', clk - H); t.db_allow.C2 = pass('cone', clk - H); t.access_log = logs([use('devtal000002', clk - DAY, '병수')]); return t; };
    const useOne = () => ({ tally: { 갑돌: { kind: 'tally', id: '갑돌', promise: true, at: 1, st: 'wait' } } });
    const run = async (bun, { tree = base, use: u = () => ({}), fail = '', yes = true, call, name = '갑돌', twice = false } = {}) => {
      clk = Date.now(); O = clk - DAY; const m = mk(tree()), w = page(bun);
      Object.assign(w, { __log: [], __said: [], __fail: fail, __asked: [], __use: u() }); w.confirm = (x) => { w.__asked.push(x); return yes; }; w.fetch = async () => { throw new Error('연막 — 바깥으로 나가지 않는다'); };
      w.__GM_ADMIT_LOCAL__ = async (b) => { w.__log.push(`창구 ${b.op}${b.uid ? ' ' + b.uid : ''}${b.act ? ' ' + b.act : ''}`); const x = call && call(b, m, w); if (x) return x; const { op, gid: _g, ...r } = b; return m.call(op, r); };
      w.__go(); await until(() => w.__act); await new Promise((r) => setTimeout(r, 30)); const a = w.__act.handleDeleteStaff(name); if (twice) await w.__act.handleDeleteStaff(name); await a;
      return { w, m, log: w.__log, said: w.__said.join('|'), asked: w.__asked[0] || '', asks: w.__asked.length, live: Object.keys(m.db.at('db_allow') || {}).join() };
    };
    const after = (log) => log.some((x) => /권한|fbDelete|fbMark/.test(x));
    let r = await run(off, { tree: full, use: useOne }); eq([r.log, r.live, /폰|콘앱|요청|확인 필요/.test(r.asked + r.said)], [['권한', 'fbDeleteStaff:갑돌', 'fbMarkDeletedStaff:갑돌'], 'U1,U2,U3,C1,C2', false], '꺼짐 — 창구를 부르지 않고 글·차례가 종전 그대로'); r.w.close();
    r = await run(on, { call: () => ({ ok: false, why: '구글 로그인이 필요합니다' }) }); ok(r.log.join() === '창구 reqList' && !r.asked && /시작하지 않았습니다/.test(r.said), '목록을 못 읽음 — 묻지도 않고 멈춘다', [r.log, r.said]); r.w.close();
    r = await run(on, { fail: '이름읽기' }); ok(!r.asked && !after(r.log) && /시작하지 않았습니다/.test(r.said), '이름 요청 줄을 못 읽음 — 0건으로 치지 않고 멈춘다', r.said); r.w.close();
    r = await run(on, { yes: false, tree: full, use: useOne }); ok(r.live === 'U1,U2,U3,C1,C2' && r.log.join() === '창구 reqList' && /검수앱 폰 2대 · 콘앱 1대 · 요청 2건/.test(r.asked) && /확인 필요 1대\(DEVT\)/.test(r.asked), '확인에서 그만둠 — 아무것도 안 바뀐다 · 셋을 나눠 적고 확인 필요는 번호 앞 넉 자', r.asked); r.w.close();
    r = await run(on, { tree: full, use: useOne }); ok(/^열린 폰을 찾고 있습니다\.\|\|막고 있습니다\.\|✅/.test(r.said), '찾는 동안·막는 동안 한 줄 → 결과 글이 갈아 끼움', r.said); r.w.close();
    r = await run(on, { yes: false, tree: full }); eq(r.said, '열린 폰을 찾고 있습니다.|', '그만두면 찾는 줄을 지운다'); r.w.close();
    r = await run(on, { tree: full, use: useOne }); eq([r.live, after(r.log), r.log.filter((x) => / no$| revoke$|이름거부/.test(x))], ['U3,C2', true, ['창구 approve U1 revoke', '창구 approve U2 revoke', '창구 approve C1 revoke', '창구 approve UW no', '이름거부 갑돌']], '폰·콘앱을 막고 요청을 거부한 뒤 권한·명단 · 확인 필요는 남김');
    ok(/검수앱 폰 2대 · 콘앱 1대를 막았습니다\. 요청 2건을 거부했습니다\./.test(r.said) && /확인 필요 1대\(DEVT\)/.test(r.said) && r.m.db.at('db_req/tally/UW').st === 'no', '결과 글에도 셋과 확인 필요', r.said); r.w.close();
    r = await run(on, { name: '정대' }); ok(/이 이름으로 열려 있는 폰은 없습니다\./.test(r.asked) && !/검수앱 폰|콘앱|요청|확인 필요/.test(r.asked), '셋 다 0 — 지금 글', r.asked); r.w.close();
    r = await run(on, { call: (b) => (b.uid === 'U2' ? { ok: false, why: '창구 응답 없음.' } : null), tree: full, use: useOne }); ok(!after(r.log) && r.live === 'U2,U3,C2' && /끝나지 않았습니다\. 끝난 것 — 검수앱 폰 1대 · 콘앱 1대 · 요청 2건\. 남은 것 — 검수앱 폰 1대\(창구 응답 없음\)/.test(r.said) && /확인 필요/.test(r.said), '셋 중 둘째가 실패 — 나머지는 하고 명단·권한은 그대로 · 끝난 것과 남은 것을 말한다', [r.live, r.said]); r.w.close();
    r = await run(on, { fail: '이름거부', use: useOne }); ok(!after(r.log) && /남은 것 — 요청 1건\(저장 실패\)/.test(r.said), '이름 요청 거부가 실패 — 명단·권한 그대로', r.said); r.w.close();
    let lost = 0; r = await run(on, { call: (b, m) => (b.op === 'approve' && b.uid === 'U1' && !lost++ ? m.call('approve', { app: b.app, uid: b.uid, act: b.act }).then(() => ({ ok: false, why: '창구 응답 없음' })) : null) }); ok(r.live === 'U3' && r.log.includes('fbMarkDeletedStaff:갑돌') && /검수앱 폰 2대를 막았습니다/.test(r.said), '막았는데 답을 잃음 — 다시 읽어 닫힌 것을 보고 이어 간다', [r.log, r.said]); r.w.close();
    let added = 0; r = await run(on, { call: (b, m) => { if (b.op === 'approve' && !added++) m.db.set('db_req/tally/UN', T('갑돌', 'devnew000001', { st: 'wait', doneAt: 0, at: clk - 1000 })); return null; } }); ok(r.log.includes('창구 approve UN no') && r.log.includes('fbMarkDeletedStaff:갑돌') && /요청 1건을 거부했습니다/.test(r.said), '막는 사이 새로 온 요청 — 다시 읽어 거부한다', [r.log, r.said]); r.w.close();
    let moved = 0; r = await run(on, { tree: full, call: (b, m) => { if (b.uid === 'UW' && !moved++) m.db.set('db_req/tally/UW/at', clk - 1000); return null; } }); ok(r.log.filter((x) => x === '창구 approve UW no').length === 2 && r.log.includes('fbMarkDeletedStaff:갑돌'), '그새 바뀐 요청(409) — 새로 읽은 줄로 다시 거부', r.log); r.w.close();
    let bad = 0; r = await run(on, { call: (b) => (b.op === 'reqList' && bad++ ? { ok: false, why: '창구 응답 없음' } : null) }); ok(!after(r.log) && /다시 읽지 못해/.test(r.said) && /끝난 것 — 검수앱 폰 2대/.test(r.said), '막은 뒤 다시 읽기 실패 — 확인하지 못했다고 말하고 명단·권한 그대로', r.said); r.w.close();
    for (const f of ['권한', 'fbMarkDeletedStaff']) { r = await run(on, { fail: f, tree: full }); ok(r.live === 'U3,C2' && /막기·거부\(검수앱 폰 2대 · 콘앱 1대 · 요청 1건\)는 끝났지만 퇴사 처리는 끝나지 않았습니다/.test(r.said) && /확인 필요/.test(r.said) && !/✅/.test(r.said), `막은 뒤 ${f === '권한' ? '권한 회수' : '퇴사 표시'}가 실패 — 막은 것과 안 끝난 것을 함께 말한다`, r.said); r.w.close(); }
    r = await run(on, { twice: true }); ok(r.asks === 1 && r.log.filter((x) => x === '창구 approve U1 revoke').length === 1, '되풀이 누름 — 도는 동안의 두 번째 누름은 듣지 않는다', r.log); r.w.close();
    r = await run(on, { name: OWNER_NAME }); ok(!r.log.some((x) => /창구|이름거부/.test(x)), '소유자는 막지도 거부하지도 않는다', r.log); r.w.close();
  }
  console.log(`\n관리앱 «출입» 새 장 판정 연막 — ${n - bad}/${n} 통과`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('  ✘ 연막이 끝까지 돌지 못함 —', e && e.stack); process.exit(1); });
