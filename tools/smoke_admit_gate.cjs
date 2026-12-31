// 창구 admit.js 연막검사 — 창구가 지금 상태를 보고 처리하는가(목록의 passed·openAt·exp·seenAt · 범위와 cut · waitN · approve 의 견주기·동시 누름·끊김 · 새 18시간 · 처리 기록 · past).
//   가짜 DB 는 실제 Firebase REST 규격으로 답한다 — PUT 몸통 없으면 400 · if-match 불일치 412(PATCH 에는 못 씀) · shallow 는 다른 질의와 함께 400 · 색인 없는 orderBy 400 · PATCH 한 몸통에 조상·자손 길 400.
//   폰이 요청 칸을 쓸 수 있는가는 저장소 database.rules.json 의 쓰기 조건 글을 그대로 돌려서 본다. [8] 은 5.70 의 실제 guardApi.js·DbReqPanel.jsx 를 크로뮴에 올려 누른다. 바깥으로 나가지 않는다.
//   실행 — node tools/smoke_admit_gate.cjs <repoRoot> [--admit 다른 admit.js(옛 창구와 견줄 때)]
//   콘앱 사용 기간 연막(smoke_admit_term.cjs)이 이 파일을 불러 가짜 DB·시험 토큰·무작위 시험을 함께 쓴다(불리면 아래 [1]~[8] 은 돌지 않는다).
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const ai = process.argv.indexOf('--admit');
const A = require(ai > 0 ? path.resolve(process.argv[ai + 1]) : path.join(ROOT, 'server/claude-proxy/admit.js'));
const RULES = JSON.parse(fs.readFileSync(path.join(ROOT, 'database.rules.json'), 'utf8')).rules;
console.error = () => {};   // 창구가 적는 거절·실패 줄은 이 연막이 일부러 만든 것이다
let n = 0, bad = 0;
const ok = (c, m, d) => { n++; if (!c) bad++; console.log(`  ${c ? '✔' : '✘'} ${m}${!c && d !== undefined ? ' — ' + JSON.stringify(d).slice(0, 500) : ''}`); };
const copy = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const isObj = (v) => v && typeof v === 'object';
const H = 3600e3, DAY = 24 * H, T0 = Date.UTC(2026, 11, 24, 8, 4);   // 2026-12-24 17:04 한국 시각

const WHO = new (require('async_hooks').AsyncLocalStorage)();   // 어느 부름이 만졌나

// ── 실제 규격의 가짜 RTDB REST ──
function fakeDb(init) {
  let tree = copy(init) || {};
  const calls = [], specErr = [];
  const note = () => { const c = WHO.getStore(); if (c && f.live) c.alive = f.live(); };   // 이 부름이 마지막으로 DB 를 만진 때 출입증이 살아 있었나(처리 기록 쓰기는 빼고)
  const seg = (p) => p.split('/').filter(Boolean);
  const at = (p) => seg(p).reduce((o, k) => (isObj(o) ? o[k] : undefined), tree);
  const clean = (v) => { if (v === null || v === undefined) return undefined; if (!isObj(v)) return v; const o = {}; for (const [k, x] of Object.entries(v)) { const c = clean(x); if (c !== undefined) o[k] = c; } return Object.keys(o).length ? o : undefined; };
  const set = (p, v) => { const s = seg(p), last = s.pop(); let o = tree; for (const k of s) { if (!isObj(o[k])) o[k] = {}; o = o[k]; } const c = clean(copy(v)); if (c === undefined) delete o[last]; else o[last] = c; tree = clean(tree) || {}; };
  const tag = (v) => (v === undefined ? 'null_etag' : crypto.createHash('md5').update(JSON.stringify(v)).digest('hex'));
  const indexed = (p, c) => { let r = RULES; for (const k of seg(p)) r = r && (r[k] || r[Object.keys(r).find((x) => x.startsWith('$'))]); return !!r && [].concat(r['.indexOn'] || []).includes(c); };
  const f = async (url, o = {}) => {
    const u = new URL(url), p = decodeURIComponent(u.pathname).replace(/^\/|\.json$/g, ''), m = o.method || 'GET', q = u.searchParams, h = o.headers || {};
    calls.push({ m, p, q: u.search, body: o.body });
    for (let i = f.slow ? f.slow() : 1; i > 0; i--) await new Promise((r) => setImmediate(r));   // 동시에 온 두 부름이 사이사이 끼어들게(무작위 시험은 부름마다 걸리는 시간도 다르게)
    const res = (status, body, tg) => { if (status === 400) specErr.push(`${m} ${p} ${JSON.stringify(body)}`); return { ok: status < 300, status, headers: { get: (k) => (String(k).toLowerCase() === 'etag' && tg) || null }, text: async () => JSON.stringify(body === undefined ? null : body), json: async () => (body === undefined ? null : body) }; };
    const how = f.fault && !o.late ? f.fault(m, p, o.body) : '';
    if (how === 'fail') return res(500, { error: 'boom' });
    if (how === 'echo') return res(500, { error: (/"who".*/.exec(o.body) || [o.body])[0] });   // 오류 글에 보낸 내용을 되돌려 주는 저장소
    if (how === 'drop') return res(200, JSON.parse(o.body));   // 됐다고 답하고 쓰지 않는다(되읽기 불일치)
    if (how === 'timeout') throw Object.assign(new Error('The operation was aborted due to timeout'), { name: 'TimeoutError' });
    if (how === 'hang') return new Promise(() => {});
    if (how === 'late') { const o2 = { ...o, late: 1 }; setTimeout(() => f(url, o2), 5 + (f.lateMs || 0)); throw new Error('시간 초과 — 쓰기는 조금 뒤에 된다'); }
    if (!/^db_req_log/.test(p)) note();
    if (how === 'before') { await f.hold(); return f(url, { ...o, late: 1 }); }   // 이 읽기가 DB 에 닿기 전에 다른 일이 끝난다
    if (how === 'wait') { const r = await f(url, { ...o, late: 1 }); await f.hold(); return r; }   // 이 읽기가 끝난 뒤, 답이 오기 전에 다른 일이 끝난다
    if (m === 'GET') {
      const keys = [...q.keys()].filter((k) => k !== 'access_token');
      let v = copy(at(p)); const tg = h['X-Firebase-ETag'] ? tag(at(p)) : '';
      if (how === 'lie') v = { apps: { tally: 1 } };
      if (q.get('shallow') === 'true') { if (keys.length > 1) return res(400, { error: 'shallow 는 다른 질의와 함께 쓸 수 없다' }); return res(200, isObj(v) ? Object.fromEntries(Object.keys(v).map((k) => [k, true])) : v); }
      if (keys.length && !q.get('orderBy')) return res(400, { error: 'orderBy must be defined' });
      if (q.get('orderBy')) {
        const c = JSON.parse(q.get('orderBy')), lo = q.get('startAt') && JSON.parse(q.get('startAt')), hi = q.get('endAt') && JSON.parse(q.get('endAt'));
        if (c !== '$key' && !indexed(p, c)) return res(400, { error: `Index not defined ${c} ${p}` });
        const val = ([k, x]) => (c === '$key' ? k : isObj(x) ? x[c] : undefined), rank = (x) => (typeof x === 'number' ? 1 : typeof x === 'string' ? 2 : 0);   // 실제 차례 — 없음 < 숫자 < 글자
        const cmp = (x, y) => rank(x) - rank(y) || (x > y ? 1 : x < y ? -1 : 0);
        let e = Object.entries(isObj(v) ? v : {}).sort((x, y) => cmp(val(x), val(y)));
        if (lo !== null) e = e.filter((x) => cmp(val(x), lo) >= 0); if (hi !== null) e = e.filter((x) => cmp(val(x), hi) <= 0);
        if (q.get('limitToLast')) e = e.slice(-Number(q.get('limitToLast')));
        v = e.length ? Object.fromEntries(e) : null;
      }
      return res(200, v, tg);
    }
    if (m !== 'DELETE' && (o.body === undefined || o.body === null)) return res(400, { error: 'No data supplied.' });
    const body = m === 'DELETE' ? null : JSON.parse(o.body);
    if (h['if-match']) { if (m === 'PATCH') return res(400, { error: 'if-match 는 PATCH 에 쓸 수 없다' }); if (h['if-match'] !== tag(at(p))) return res(412, at(p), tag(at(p))); }
    if (m === 'PATCH') {
      const ks = Object.keys(body); if (ks.some((a) => ks.some((c) => c.startsWith(a + '/')))) return res(400, { error: 'PATCH 몸통에 조상·자손 길이 함께 있다' });
      for (const [k, v] of Object.entries(body)) set(`${p}/${k}`, isObj(v) && v['.sv'] ? (Number(at(`${p}/${k}`)) || 0) + 1 : v);
    } else set(p, body);
    if (f.wrote) f.wrote(m, p);
    if (!/^db_req_log/.test(p)) note();
    if (how === 'lost') throw new Error('응답을 잃음');   // 쓰기는 됐는데 답이 안 옴
    return res(200, body);
  };
  return Object.assign(f, { at, set, calls, specErr, fault: null, tree: () => tree });
}

// ── 시험 토큰(주인 메일은 창구 상수에서) ──
const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const PEM = publicKey.export({ type: 'spki', format: 'pem' }), b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
let clk = T0;
const token = (uid, owner) => {
  const s = Math.floor(clk / 1000), who = owner ? { email: A.OWNER_GOOGLE_EMAIL, email_verified: true, firebase: { identities: { 'google.com': ['1'] } } } : {};
  const x = `${b64({ alg: 'RS256', kid: 'k1' })}.${b64({ iss: 'https://securetoken.google.com/greenmarinetally', aud: 'greenmarinetally', sub: uid, iat: s - 10, exp: s + 3600, ...who })}`;
  return `${x}.${crypto.sign('RSA-SHA256', Buffer.from(x), privateKey).toString('base64url')}`;
};
function mk(tree, opt = {}) {
  const db = opt.db || fakeDb(tree), said = [], api = (opt.A || A).makeAdmit({ budgetMs: opt.budgetMs, access: async () => 'SA', fetch: db, getCerts: async () => ({ k1: PEM }), now: () => clk });
  const gid = {};   // 같은 때의 주인 표는 한 번만 서명한다
  const raw = async (body) => { const r = { code: 200 }; await api.handle({ body }, { status(c) { r.code = c; return this; }, json(b) { r.b = b; } }); said.push({ op: body.op, b: r.b }); return { code: r.code, ...r.b }; };
  const call = (op, x = {}) => raw({ op, gid: gid[clk] || (gid[clk] = token('GOWN', true)), ...x });
  const act = (uid, a, app = 'tally', x = {}) => call('approve', { app, uid, act: a, ...x });
  const rows = async () => (await call('reqList')).rows || [];
  const log = (uid) => Object.entries(db.at(`db_req_log/${uid}`) || {}).filter(([k]) => k[0] === 'd').map(([k, v]) => ({ key: k, ...v }));
  const ask = (uid, kind, x = {}) => raw({ op: 'ask', app: 'cone', kind, idToken: token(uid), ...x });   // 폰이 창구에 부탁한다(창구 2.3)
  return { db, raw, call, act, ask, said, rows, log, row: async (uid, app = 'tally') => (await rows()).find((r) => r.uid === uid && r.app === app) };
}
//  폰이 요청 칸을 다시 쓸 수 있는가 — 규칙의 .write 글 그대로
const WRITE = new Function('auth', '$uid', 'newData', 'data', 'now', `return ${RULES.db_req.$app.$uid['.write']};`);
const snap = (v) => ({ exists: () => v !== undefined && v !== null, val: () => (v === undefined ? null : v), child: (k) => snap(isObj(v) ? v[k] : undefined) });
const phoneCan = (db, app, uid) => WRITE({ uid }, uid, snap({ st: 'wait' }), snap(db.at(`db_req/${app}/${uid}`)), clk);
const R = (o = {}) => ({ app: 'tally', at: T0 - H, st: 'wait', name: '이형출', dev: 'tallydev0001', memo: '', ...o });
const C = (o = {}) => { const r = R({ app: 'cone', dev: 'conedev00001', ...o }); delete r.name; return r; };
const pass = (app, open, o = {}) => ({ at: open, apps: { [app]: open }, ...(app === 'cone' ? { appExp: { cone: open + 18 * H }, exp: open + 18 * H } : {}), ...o });
const use = (d, at, o = {}) => ({ t: 'usage', k: 'tally', d, n: '이형출', at, b: 1, ...o });
const part = async (name, fn) => { console.log(name); clk = T0; try { await fn(); } catch (e) { ok(false, '이 묶음이 끝까지 돌지 못함', String(e && e.stack).slice(0, 300)); } };

// ── 무작위 겹침·고장(씨앗 고정) — 승인·거부·거두기·새 18시간을 섞어 누르고, 폰이 틈틈이 새로 요청하고, 쓰기·읽기가 한두 번 고장 난다 ──
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
//    term — 콘앱 사용 기간의 처리(기간 제한 없이·닫히는 때 바꾸기·연장 거부·신청 거부)와 폰의 부탁(ask)까지 섞는다
const SIM_PH = '01055557777', SIM_WHO = { mode: 'term', nm: '박터미널', ph: SIM_PH, tm: 'PCTC' };
async function sim(seed, { two, faults, term }) {
  const r = rng(seed), pick = (a) => a[Math.floor(r() * a.length)], app = 'cone', open = pass(app, T0 - H), kind = pick(['wait', 'open', 'cut', 'fresh']);
  const req = { wait: C(), open: C({ st: 'ok', at: T0 - 2 * H, exp: T0 + 17 * H }), cut: C({ st: 'revoked', at: T0 - 2 * H }), fresh: C({ at: T0 - 1000 }) }[kind];
  if (term) { if (r() < 0.7) req.who = { ...SIM_WHO, at: T0 - 3 * H, st: 'wait', ...(kind === 'open' && r() < 0.5 ? { prev: { mode: 'contact', nm: '앞이름', ph: SIM_PH.replace('7777', '6666'), at: T0 - 9 * H, doneAt: T0 - 8 * H } } : {}) }; if (kind === 'open' && r() < 0.7) req.ext = { st: 'wait', at: T0 - 60e3, why: '작업이 길어집니다', until: T0 + 30 * H }; }
  const m = mk({ db_req: { cone: { U: req } }, ...(kind === 'wait' ? {} : { db_allow: { U: open } }) }), api = [m, two ? mk(null, { db: m.db }) : m], db = m.db;
  const live = () => A.passOk(db.at('db_allow/U'), app, clk).ok, ticks = async (k) => { for (let i = 0; i < k; i++) await new Promise((s) => setImmediate(s)); };
  db.live = live; db.slow = () => 1 + Math.floor(r() * (r() < 0.2 ? 25 : 4));
  const hist = []; let was = live(), wasNo = false; db.wrote = () => { const x = live(), no = db.at('db_req/cone/U/st') === 'no'; if (x !== was) hist.push(x ? 'open' : 'close'); if (no && !wasNo) hist.push('no'); was = x; wasNo = no; };
  let left = faults; db.fault = (x, p) => { if (left <= 0 || r() > 0.12 || /_log/.test(p) && x === 'GET') return ''; left--; const how = x === 'GET' ? pick(['fail', 'timeout']) : pick(['fail', 'lost', 'late']), c = WHO.getStore(); if (c && how !== 'fail' && /^db_req\//.test(p)) c.unsure = true; return how; };
  let seq = 0; const calls = Array.from({ length: 2 + Math.floor(r() * 3) }, () => ({ a: pick(['ok', 'ok', 'revoke', 'revoke', 'no', 'renew']), at: Math.floor(r() * 25), via: pick(api), send: r() < 0.3 }));
  if (term) for (const c of calls) if (r() < 0.6) c.a = pick(['life', 'set', 'setx', 'extno', 'whono', 'ask req', 'ask who', 'ask ext']);
  const EXTRA = { set: { until: T0 + 40 * H }, setx: { until: T0 + 30 * H, extAt: T0 - 60e3 }, extno: { extAt: T0 - 60e3 }, whono: { whoAt: T0 - 3 * H }, 'ask req': { promise: true, keep: true, memo: '다시' }, 'ask who': { promise: true, who: SIM_WHO }, 'ask ext': { why: '더 씁니다', until: T0 + 50 * H } };
  const go = (c) => (c.a.startsWith('ask ') ? c.via.ask('U', c.a.slice(4), EXTRA[c.a]) : c.via.act('U', { renew: 'ok', setx: 'set' }[c.a] || c.a, app, { ...(c.a === 'renew' ? { renew: true } : c.send ? { at: req.at, st: req.st } : {}), ...(EXTRA[c.a] || {}) }));
  const phone = (async () => { for (let i = 0; i < 2; i++) { await ticks(Math.floor(r() * 30)); if (phoneCan(db, app, 'U')) { db.set('db_req/cone/U', C({ at: (term ? T0 + 1 : T0 - 500) + i })); wasNo = false; } } })();
  await Promise.all([phone, ...calls.map((c) => WHO.run(c, async () => { await ticks(c.at); c.start = ++seq; c.j = await go(c); c.end = ++seq; }))]);
  await new Promise((s) => setTimeout(s, 12));
  const errs = [], good = (c) => c.j.ok, say = calls.map((c) => `${c.a}:${c.j.code}`).join(' ');
  if (!live() && !phoneCan(db, app, 'U')) errs.push('폰이 막힘');
  if (term) {
    const q = db.at('db_req/cone/U') || {}, rec = db.at('db_allow/U') || {}, L = m.log('U');
    if (['no', 'revoked'].includes(q.st) && /0105555/.test(JSON.stringify(q))) errs.push('거부·막음 뒤 번호가 남음');
    if (q.who && q.who.prev && q.who.st !== 'wait') errs.push('끝난 신청에 앞의 것이 남음');
    if (/0105555/.test(JSON.stringify([rec, L]))) errs.push('출입증이나 기록에 번호');
    if (rec.life && (rec.appExp || {}).cone) errs.push('기간 제한 없음과 닫히는 때가 함께 있음');
    if (calls.every((c) => c.j.code === 200 || c.j.code === 409) && live() && q.st === 'ok' && (q.exp || 0) !== ((rec.appExp || {}).cone || 0)) errs.push('출입증과 요청 칸의 닫히는 때가 다름');
    for (const a of ['extno', 'whono']) if (L.filter((x) => x.act === a).length > 1) errs.push(`${a} 하나에 기록이 둘`);
    if (!faults && L.length > calls.filter((c) => !c.a.startsWith('ask ') && c.j.code !== 409).length) errs.push('된 처리보다 기록이 많음');
    if (calls.some((c) => ![200, 409, 503, 404, ...(two ? [500] : [])].includes(c.j.code))) errs.push('뜻밖의 번호');
  }
  for (const c of calls) {
    if (c.a === 'revoke' && good(c) && (c.alive || c.j.row.passed)) errs.push('거두기 200인데 열려 있음');
    if (c.a === 'ok' && good(c) && !c.alive) errs.push('승인 200인데 닫혀 있음');
    if (['ok', 'life', 'set', 'setx'].includes(c.a) && good(c) && !live() && !calls.some((d) => d.a === 'revoke' && (good(d) || d.j.code === 503) && d.end > c.start)) errs.push('승인 200 뒤 거두기 없이 닫힘');   // 503 거두기는 «확인하지 못했다»고 알린 것이라 닫혔을 수 있다
  }
  //  거부는 답을 잃은 사이 폰이 새로 요청해 칸을 덮으면 적혔는지 알 길이 없다(409 · 03 에 적음)
  if (!two && calls.every((c) => c.j.code !== 503) && ['wait', 'open', 'cut'].includes(kind)) {   // 바뀐 만큼 기록(또는 logLeft)
    const L = m.log('U'); for (const [a, h] of [['revoke', 'close'], ['no', 'no'], ['ok', 'open']]) { const got = L.filter((x) => x.act === a || (a === 'ok' && x.act === 'life')).length, left2 = calls.filter((c) => (c.a === a || (a === 'ok' && c.a === 'life')) && (c.j.logLeft || (a === 'no' && c.unsure && c.j.code === 409))).length, need = hist.filter((x) => x === h).length; if (got + left2 < need || (a !== 'ok' && got > need)) errs.push(`기록 ${a} ${got}줄 · 바뀐 것 ${need}번`); }
  }
  return errs.length ? { seed, kind, say, errs } : null;
}
async function chaos(more) {
  for (const [name, o0, count] of [['창구 하나 · 고장 없음', { two: false, faults: 0 }, 300], ['창구 하나 · 고장 두 번까지', { two: false, faults: 2 }, 900], ['창구 둘(배포 때) · 고장 없음', { two: true, faults: 0 }, 1500], ['창구 둘 · 고장 한 번', { two: true, faults: 1 }, 1500]]) {
    const o = { ...o0, ...more }, out = []; for (let i = 0; i < count; i += 300) out.push(...await Promise.all(Array.from({ length: Math.min(300, count - i) }, (_, k) => sim(1000 + i + k, o))));
    const worse = out.filter(Boolean), sum = {}; for (const w of worse) for (const e of w.errs) { const k = e.replace(/ \d+줄.*/, ''); sum[k] = (sum[k] || 0) + 1; }
    ok(!worse.length, `무작위 겹침 ${count}번(${name}) — 막힌 폰 0 · 거두기 200이면 닫힘 · 승인 200이면 열림 · 바뀐 만큼 기록${more ? ' · 번호가 남지 않음 · 두 칸의 닫히는 때가 같음' : ''}`, [sum, worse.slice(0, 2)]);
  }
}

if (require.main !== module) module.exports = { A, RULES, ok, part, mk, fakeDb, token, phoneCan, snap, C, R, pass, copy, chaos, H, DAY, T0, get clk() { return clk; }, set clk(v) { clk = v; }, get score() { return { n, bad }; } };
else (async () => {
  await part('[1] 목록의 줄 — passed · openAt · exp · doneAt', async () => {
    const m = mk({ db_req: { tally: { T1: R({ st: 'ok', doneAt: T0 - 5 * DAY }) }, cone: { LIVE: C({ st: 'ok', doneAt: T0 - H }), DEAD: C({ st: 'ok', dev: 'conedev00002' }) } },
      db_allow: { T1: pass('tally', T0 - 5 * DAY), LIVE: pass('cone', T0 - H), DEAD: pass('cone', T0 - 19 * H) } });
    const t = await m.row('T1'), l = await m.row('LIVE', 'cone'), d = await m.row('DEAD', 'cone');
    ok(t.passed === true && t.openAt === T0 - 5 * DAY && t.exp === 0 && t.doneAt === T0 - 5 * DAY, '검수앱 — 연 때 · 닫히는 때 없음(0) · 처리한 때', t);
    ok(l.passed === true && l.openAt === T0 - H && l.exp === T0 + 17 * H, '콘앱 — 닫히는 때는 연 때부터 18시간', l);
    ok(d.passed === false && d.exp === T0 - H, '18시간이 지난 콘앱 — passed 거짓', d);
  });

  await part('[2] 들어온 때(seenAt)', async () => {
    const o = T0 - 3 * H, req = { S1: R({ st: 'ok' }) };
    const seen = async (rec, log, more = {}) => (await mk({ db_req: { tally: { ...req, ...(more.req || {}) } }, db_allow: { S1: pass('tally', o, rec), ...(more.allow || {}) }, access_log: { [A.kstDay(T0)]: log } }).row('S1')).seenAt;
    ok(await seen({ seen: { tally: o - H } }, {}) === 0, '앞 승인 때 들어온 때는 세지 않는다(아직 안 들어옴)');
    ok(await seen({ seen: { tally: o + 60e3 } }, { a: use('tallydev0001', T0 - H) }) === T0 - H, '접속 기록이 더 늦으면 그것');
    ok(await seen({ seen: { tally: T0 - 60e3 } }, { a: use('tallydev0001', T0 - H) }) === T0 - 60e3, '출입증의 seen 이 더 늦으면 그것');
    ok(await seen({}, { a: { t: 'admitNo', app: 'tally', u: 'S1', d: 'tallydev0001', at: T0 - H }, b: { t: 'denied', d: 'tallydev0001', n: '이형출', at: T0 - H }, c: { t: 'skip', d: 'tallydev0001', n: '이형출', at: T0 - H } }) === 0, '막힘·이름 막힘은 들어온 것이 아니다');
    ok(await seen({}, { a: { t: 'cone', d: 'tallydev0001', at: T0 - H }, b: { t: 'coneVoy', k: 'tally', d: 'tallydev0001', at: T0 - H }, c: use('tallydev0001', T0 - H, { k: 'cone' }) }) === 0, '콘앱 기록은 검수앱 것으로 세지 않는다');
    ok(await seen({}, { a: '글자', b: null, c: use('tallydev0001', 'x'), d: use('tallydev0001', T0 + 5 * H) }) === 0, '낯선 꼴·앞날 기록은 세지 않는다');
    const cone = await mk({ db_req: { cone: { K: C({ st: 'ok' }) } }, db_allow: { K: pass('cone', o) }, access_log: { [A.kstDay(T0)]: { a: { t: 'coneVoy', k: 'ATPR_2657W', d: 'conedev00001', at: T0 - H }, b: use('conedev00001', T0 - 60e3) } } }).row('K', 'cone');
    ok(cone.seenAt === T0 - H, '콘앱 — 선박을 연 기록으로 알고, 검수앱 사용 기록은 세지 않는다', cone.seenAt);
    const twin = { req: { S2: R({ st: 'ok', at: T0 - 2 * H }) }, allow: { S2: pass('tally', T0 - 2 * H) } };
    ok(await seen({ seen: { tally: o + 60e3 } }, { a: use('tallydev0001', T0 - H) }, twin) === o + 60e3, '같은 폰의 뒤 번호를 연 뒤 기록은 앞 번호 것이 아니다');
    ok(await seen({}, { a: use('tallydev0001', T0 - H) }, { req: { S2: R({ st: 'revoked', at: T0 - 2 * H }) } }) === 0, '  뒤 번호를 이미 거두었어도 그렇다');
  });

  const many = (k, o) => Object.fromEntries(Array.from({ length: k }, (_, i) => [`E${i}`, R({ st: 'no', at: T0 - 2 * DAY - i * 1000, dev: 'manydev' + String(i).padStart(5, '0'), ...o })]));
  await part('[3] 목록의 범위 · cut · waitN', async () => {
    let m = mk({ db_req: { tally: { ...many(300), OLDW: R({ at: T0 - 90 * DAY }), OLDP: R({ st: 'ok', at: T0 - 91 * DAY }), STR: '글자', FUT: R({ at: T0 + DAY }), NOAT: R({ at: null }) } },
      db_allow: { OLDP: pass('tally', T0 - 91 * DAY), NOREQ: pass('tally', T0 - DAY, { n: '최장욱', d: 'noreqdev0001' }), OWN: { owner: true, apps: { tally: 1, cone: 1, somi: 1 } }, DEADNO: pass('cone', T0 - 3 * DAY), BADP: '글자' } });
    let j = await m.call('reqList'), ids = j.rows.map((r) => r.uid);
    ok(ids.includes('OLDW') && ids.includes('OLDP'), '오래된 기다리는 줄과 산 출입증 줄이 끝난 줄 300건에 밀리지 않는다');
    ok(j.rows.filter((r) => r.st === 'no').length === 200 && ids.includes('E199') && !ids.includes('E200') && !j.cut, '끝난 줄은 최근 200건', j.rows.length);
    const nr = j.rows.find((r) => r.uid === 'NOREQ');
    ok(nr && nr.passed && nr.name === '최장욱' && nr.dev === 'noreqdev0001' && nr.app === 'tally', '산 출입증인데 요청 칸이 없으면 출입증의 이름·기기 번호로', nr);
    ok(!ids.includes('OWN') && !ids.includes('DEADNO') && !ids.includes('STR') && !ids.includes('FUT') && !ids.includes('NOAT') && j.owners.length === 1, '소유자 묶음·죽은 출입증·낯선 꼴의 칸으로는 줄을 만들지 않는다');
    m.db.calls.length = 0; j = await m.call('waitN');
    ok(j.ok && j.n === 1 && j.oldest === T0 - 90 * DAY && !j.cut, 'waitN — 기다리는 수와 가장 오래된 때', j);
    ok(m.db.calls.length && m.db.calls.every((c) => /^db_req\//.test(c.p)), '  접속 기록과 출입증 칸을 읽지 않는다', m.db.calls.map((c) => c.p));
    j = await mk({}).call('waitN'); ok(j.ok && j.n === 0 && j.oldest === 0, '  요청이 없으면 0 · 0', j);
    j = await m.raw({ op: 'waitN' }); ok(j.code === 403, '  주인이 아니면 403', j);
    //  1,000줄 — 딱 1,000은 통째로, 넘으면 나눠 읽는다
    m = mk({ db_req: { tally: many(999), cone: { K: C() } } }); j = await m.call('reqList'); ok(j.ok && !j.cut, '합쳐 1,000줄까지는 자르지 않는다');
    m = mk({ db_req: { tally: { ...many(1000), OLDP: R({ st: 'ok', at: T0 - 91 * DAY }), OLDW: R({ at: T0 - 90 * DAY }), NEWW: R({ at: T0 - 60e3 }), STR2: R({ at: '글자' }) }, cone: { K: C() } }, db_allow: { OLDP: pass('tally', T0 - 91 * DAY) } });
    m.db.calls.length = 0; j = await m.call('reqList'); ids = j.rows.map((r) => r.uid);
    const whole = m.db.calls.filter((c) => /^db_req\/(tally|cone)$/.test(c.p) && !/shallow=true|limitToLast=200/.test(c.q));
    ok(j.ok && j.cut === true && ids.includes('OLDP') && ids.includes('NEWW') && ids.includes('K') && !whole.length, '1,000줄을 넘으면 통째로 읽지 않고 cut · 산 출입증의 칸은 따로 읽어 남는다', { cut: j.cut, whole, why: j.why });
    m.db.calls.length = 0; j = await m.call('waitN'); ok(j.cut === true && j.n === 2 && j.oldest === T0 - H, '  waitN 도 최근 200건에서 세고 cut', j);
    ok(!m.db.specErr.length, '실제 규격이 거절할 읽기가 없다', m.db.specErr);
  });

  await part('[4] approve — 지금 상태를 본다', async () => {
    let m = mk({ db_req: { tally: { U: R() } } }), j = await m.act('U', 'ok', 'tally', { at: T0 - 9 * H, st: 'wait' });
    ok(j.code === 409 && /그새 바뀌었습니다\. 다시 읽었습니다/.test(j.why) && !m.db.at('db_allow/U'), '앱이 본 at 이 다르면 409 · 열리지 않는다', j);
    m = mk({ db_req: { tally: { U: R({ st: 'no' }) } } }); j = await m.act('U', 'ok', 'tally', { at: T0 - H, st: 'wait' }); ok(j.code === 409 && /그새 바뀌었습니다/.test(j.why), '앱이 본 st 가 다르면 409', j);
    for (const st of ['no', 'revoked', 'ok']) { m = mk({ db_req: { tally: { U: R({ st }) } } }); j = await m.act('U', 'ok'); ok(j.code === 409 && j.why && !m.db.at('db_allow/U'), `값을 안 보내도 — ${st} 인 요청에 승인은 409`, j); }
    m = mk({ db_req: { tally: { U: R({ st: 'revoked' }) } } }); j = await m.act('U', 'no'); ok(j.code === 409 && m.db.at('db_req/tally/U/st') === 'revoked', '  거둔 요청에 거부도 409', j);
    m = mk({ db_req: { tally: { U: R({ st: 'revoked' }) }, cone: { K: C({ st: 'ok', exp: T0 - H }) } }, db_allow: { K: pass('cone', T0 - 19 * H) } });
    ok((await m.act('U', 'revoke')).code === 409 && (await m.act('K', 'revoke', 'cone')).code === 409, '산 출입증이 없으면 거두기 409(이미 거둠 · 시간이 지나 닫힘)');
    m = mk({ db_req: { tally: { U: R({ st: 'ok' }), W: R() } }, db_allow: { U: pass('tally', T0 - H), W: pass('tally', T0 - H) } });
    ok((await m.act('U', 'no')).code === 409 && (await m.act('W', 'no')).code === 409 && m.db.at('db_allow/U/apps/tally') && m.db.at('db_req/tally/W/st') === 'wait', '이미 산 출입증에 거부는 409');
    for (const v of ['글자', undefined]) { m = mk({ db_req: { tally: { U: v, X: R() } } }); j = await m.act('U', 'ok'); ok(j.code === 404 && !m.db.at('db_allow/U'), `요청 칸이 ${v ? '글자' : '없음'} — 승인 404`, j); }
    //  다시 승인
    m = mk({ db_req: { cone: { K: C() } } }); await m.act('K', 'ok', 'cone'); const e1 = m.db.at('db_allow/K/exp'); clk += 5 * H;
    j = await m.act('K', 'ok', 'cone'); ok(j.ok && m.db.at('db_allow/K/exp') === e1 && j.exp === e1 && m.log('K').length === 1, '이미 열린 것에 다시 승인 — 잘된 것으로 답하고 닫히는 때를 새로 주지 않고 기록도 안 늘린다', j);
    j = await m.act('K', 'ok', 'cone', { at: T0 - H, st: 'wait' }); ok(j.ok && m.db.at('db_allow/K/exp') === e1, '  앱이 본 것이 누르기 전(wait)이어도 같은 요청이면 잘된 것');
    //  다시 열면 앞 들어온 때가 남지 않는다
    m = mk({ db_req: { cone: { K: C() } }, db_allow: { K: pass('cone', T0 - 20 * H, { seen: { cone: T0 - 60e3 } }) } }); await m.act('K', 'ok', 'cone');
    ok((await m.row('K', 'cone')).seenAt === 0, '다시 승인 — 앞 승인 때 들어온 때가 남지 않는다'); clk += 60e3; await m.raw({ op: 'admit', app: 'cone', idToken: token('K') });
    ok((await m.row('K', 'cone')).seenAt === clk, '  1분 뒤 들어오면 곧바로 들어온 때가 보인다', await m.row('K', 'cone'));
    //  소유자 묶음
    m = mk({ db_req: { tally: { O: R({ st: 'ok' }) } }, db_allow: { O: { owner: true, at: T0, apps: { tally: T0, cone: T0, somi: T0 } }, P: pass('tally', T0) } });
    ok((await m.act('O', 'revoke')).code === 409 && (await m.act('P', 'unowner')).code === 404, '소유자 묶음 — 보통 거두기 409 · 소유자 아닌 uid 404(그대로)');
    j = await m.act('O', 'unowner'); ok(j.ok && !m.db.at('db_allow/O') && phoneCan(m.db, 'tally', 'O') && (m.log('O')[0] || {}).act === 'unowner', '  묶음 거두기 — 출입증째 · 폰이 다시 요청할 수 있다 · 기록', j);
  });

  await part('[5] 새 18시간(renew)', async () => {
    const tree = { db_req: { tally: { T: R({ st: 'ok' }) }, cone: { K: C({ st: 'ok', exp: T0 + H }), D: C({ st: 'ok' }) } }, db_allow: { K: pass('cone', T0 - 17 * H, { seen: { cone: T0 - 2 * H } }), D: pass('cone', T0 - 19 * H), T: pass('tally', T0 - H), O: { owner: true, apps: { tally: 1, cone: 1, somi: 1 } } } };
    const m = mk(tree); let j = await m.act('K', 'ok', 'cone', { renew: true }); const p = m.db.at('db_allow/K');
    ok(j.ok && p.appExp.cone === T0 + 18 * H && p.exp === T0 + 18 * H && m.db.at('db_req/cone/K/exp') === T0 + 18 * H, '지금부터 18시간 — 출입증과 요청 칸 모두', p);
    ok(p.apps.cone === T0 - 17 * H && p.seen && p.seen.cone === T0 - 2 * H, '  연 때와 들어온 때는 그대로', p);
    ok(j.row && j.row.exp === T0 + 18 * H && !('seenAt' in j.row) && m.log('K').length === 1 && m.log('K')[0].act === 'renew' && m.log('K')[0].openAt === T0 - 17 * H, '  답의 줄 · 기록 act renew', [j.row, m.log('K')]);
    for (const [u, app, what] of [['D', 'cone', '닫힌 콘앱'], ['T', 'tally', '검수앱'], ['O', 'cone', '소유자 묶음'], ['X', 'cone', '없는 폰']]) { j = await m.act(u, 'ok', app, { renew: true }); ok(j.code === 409 && j.why, `${what} — 409`, j); }
    ok(!m.db.specErr.length, '실제 규격이 거절할 쓰기가 없다', m.db.specErr);
  });

  await part('[6] 답의 row · 처리 기록 · 약속 위반 · 지난 기록', async () => {
    const REQ = R({ memo: '꾸준히 쓰겠습니다' }), m = mk({ db_req: { tally: { U: REQ, N: R({ dev: 'tallydev0002' }) } } });
    m.db.calls.length = 0; let j = await m.act('U', 'ok', 'tally', { at: REQ.at, st: 'wait' });
    ok(j.row && j.row.uid === 'U' && j.row.st === 'ok' && j.row.passed && j.row.openAt === T0 && j.row.seenAt === 0 && j.row.name === '이형출' && !['logNames', 'same', 'listed', 'prevApproved'].some((k) => k in j.row), '승인의 row — 바뀐 줄 하나 · 모르는 칸은 없다', j.row);
    ok(!m.db.calls.some((c) => /access_log/.test(c.p)), '  접속 기록을 읽지 않는다');
    const full = await m.row('U'); ok(j.row && Object.entries(j.row).every(([k, v]) => JSON.stringify(full[k]) === JSON.stringify(v)), '  목록을 다시 읽은 줄과 값이 같다', [j.row, full]);
    const L = m.log('U'); ok(L.length === 1 && L[0].key === 'd' + T0 && L[0].t === 'done' && L[0].app === 'tally' && L[0].act === 'ok' && L[0].at === T0 && L[0].reqAt === REQ.at && L[0].openAt === T0 && !('why' in L[0]), '승인 기록 한 줄', L);
    j = await m.act('N', 'no'); ok(j.row && j.row.st === 'no' && !j.row.passed && m.log('N').length === 1 && m.log('N')[0].act === 'no' && !('openAt' in m.log('N')[0]), '거부의 row 와 기록 · 모르는 openAt 은 안 적는다', m.log('N'));
    j = await m.act('U', 'revoke', 'tally', { why: 'promise' }); const D = m.log('U');   // 같은 1/1000초
    ok(D.length === 2 && D.some((x) => x.act === 'ok') && D.some((x) => x.act === 'revoke' && x.at === T0), '같은 1/1000초에 두 번 처리해도 줄이 덮이지 않는다', D);
    const rv = D.find((x) => x.act === 'revoke') || {}; ok(rv.why === 'promise' && rv.memo === '꾸준히 쓰겠습니다' && rv.reqAt === REQ.at, '약속 위반 — 까닭·그때 요청의 글·요청 시각', rv);
    ok(j.row && j.row.st === 'revoked' && !j.row.passed && j.row.openAt === 0, '  거두기의 row', j.row);
    const mm = mk({ db_allow: { Q: pass('tally', T0 - H, { n: '최장욱' }) } }); j = await mm.act('Q', 'revoke', 'tally', { why: 'promise', at: 0, st: '' }); const q = mm.log('Q')[0] || {};
    ok(j.ok && !mm.db.at('db_allow/Q') && q.why === 'promise' && !('memo' in q) && !('reqAt' in q) && j.row.name === '최장욱', '  요청 칸이 없으면 모르는 값은 안 적는다', [q, j]);
    const mw = mk({ db_req: { tally: { U: R({ st: 'ok' }) } }, db_allow: { U: pass('tally', T0) } }); await mw.act('U', 'revoke', 'tally', { why: '아무 글' }); ok(mw.log('U').length === 1 && !('why' in mw.log('U')[0]), '  약속 위반이 아니면 까닭을 적지 않는다', mw.log('U'));
    //  past
    const line = (at, o) => ({ t: 'done', app: 'tally', act: 'ok', at, ...o }), KST = (mo, d, h) => Date.UTC(2026, mo - 1, d, h - 9);
    const bulk = Object.fromEntries(Array.from({ length: 230 }, (_, i) => ['d' + (KST(11, 10, 9) + i), line(KST(11, 10, 9) + i)]));
    const tr = { db_req_log: { P1: { ['d' + KST(12, 1, 0)]: line(KST(12, 1, 0), { act: 'no' }), ['d' + (KST(12, 1, 0) - 1)]: line(KST(12, 1, 0) - 1), l0: { t: 'req', app: 'tally', at: T0 }, dx: line(T0), d5: '글자', d6: line(T0 + 9 * DAY) }, P2: bulk, P3: '글자' }, db_allow: { P2: pass('tally', T0, { n: '류청호', d: 'pastdev00002' }) }, db_req: { tally: { P1: R({ name: '한성호' }) } } };
    const mp = mk(tr); j = await mp.call('past'); const [a, b] = j.months || [];
    ok(j.ok && j.months.length === 2 && a.ym === '2026-12' && a.n === 1 && b.ym === '2026-11' && b.n === 231 && b.rows.length === 200 && !j.cut, 'past — 한국 시각의 달 · 새 달 먼저 · n 은 전부 · rows 는 200건 · 폰이 쓴 줄은 뺀다', j.months && j.months.map((x) => [x.ym, x.n, x.rows.length]));
    ok(a && a.rows[0].uid === 'P1' && a.rows[0].name === '한성호' && a.rows[0].act === 'no' && b.rows.every((x, i) => !i || b.rows[i - 1].at >= x.at) && b.rows[1].name === '류청호' && b.rows[1].dev === 'pastdev00002', '  줄마다 uid·이름·기기 · 새 줄 먼저', a && [a.rows[0], b.rows[1]]);
    ok((await mp.raw({ op: 'past' })).code === 403, '  주인이 아니면 403');
    for (let i = 0; i < 1000; i++) tr.db_req_log['Z' + i] = { l0: { t: 'req', app: 'tally', at: T0 } }; const mc = mk(tr); j = await mc.call('past');
    ok(j.ok && j.cut === true && j.months.length === 2 && !mc.db.calls.some((c) => c.p === 'db_req_log' && !/shallow=true/.test(c.q)) && !mc.db.calls.some((c) => /db_req_log\/Z/.test(c.p)), '  uid 가 1,000을 넘으면 통째로 읽지 않고 출입증·최근 요청의 uid 만 · cut', [j.cut, j.why]);
  });

  await part('[7] 실패 갈래 — 저장 실패 · 시간 초과 · 되읽기 불일치 · 동시에 두 번 · 끊긴 뒤 다시', async () => {
    const start = (a) => (a === 'ok' || a === 'no' ? { db_req: { tally: { U: R() } } } : { db_req: { tally: { U: R({ st: 'ok' }) } }, db_allow: { U: pass('tally', T0 - H) } });
    for (const how of ['fail', 'timeout']) { const m = mk(start('ok')); m.db.fault = (x, p) => (x !== 'GET' && /^db_allow/.test(p) ? how : ''); const j = await m.act('U', 'ok'); ok(j.code === 503 && !m.db.at('db_allow/U') && m.db.at('db_req/tally/U/st') === 'wait' && !m.log('U').length, `출입증 쓰기 ${how === 'fail' ? '실패' : '시간 초과'} — 503 · 아무것도 안 바뀌고 기록도 없다`, j); }
    { const m = mk(start('ok')); let wrote = false; m.db.fault = (x, p) => { if (x !== 'GET' && /^db_allow/.test(p)) wrote = true; return wrote && x === 'GET' && /^db_allow/.test(p) ? 'lie' : ''; }; const j = await m.act('U', 'ok'); ok(j.code === 500 && /되읽기/.test(j.why) && !m.log('U').length, '되읽기 불일치 — 500 · 잘된 것으로 답하지 않는다', j); }
    //  승인 — 요청 칸 쓰기만 실패 → 다시 누름
    { const m = mk(start('ok')); m.db.fault = (x, p) => (x !== 'GET' && /^db_req\//.test(p) ? 'fail' : ''); let j = await m.act('U', 'ok'); const p0 = copy(m.db.at('db_allow/U'));
      ok(j.code === 503 && /다시 눌러/.test(j.why) && !m.log('U').length, '승인 — 요청 칸만 못 적으면 503 · 다시 누르라고 알린다', j);
      m.db.fault = null; clk += 60e3; j = await m.act('U', 'ok', 'tally', { at: T0 - H, st: 'wait' });
      ok(j.ok && m.db.at('db_req/tally/U/st') === 'ok' && JSON.stringify(m.db.at('db_allow/U')) === JSON.stringify(p0) && m.log('U').length === 1, '  같은 단추를 다시 누르면 끝난다(출입증은 새로 주지 않음 · 기록 한 줄)', [j, m.log('U')]); clk = T0; }
    //  거두기 — 어느 자리에서 실패해도 목록에 [거두기]가 남고(passed 참) 다시 누르면 끝난다
    const PROM = { db_req: { tally: { U: R({ st: 'ok', memo: '꾸준히 쓰겠습니다' }) } }, db_allow: { U: pass('tally', T0 - H / 2) } };
    const over = (m) => !m.db.at('db_allow/U') && phoneCan(m.db, 'tally', 'U') && m.log('U').length === 1 && m.log('U')[0].why === 'promise' && m.log('U')[0].memo === '꾸준히 쓰겠습니다' && m.log('U')[0].reqAt === T0 - H && m.log('U')[0].openAt === T0 - H / 2;
    for (const [spot, re] of [['요청 칸', /^db_req\//], ['출입증', /^db_allow\//]]) for (const how of ['fail', 'timeout', 'lost']) for (const send of [{}, { at: T0 - H, st: 'ok' }]) {
      const m = mk(PROM); m.db.fault = (x, p) => (x !== 'GET' && re.test(p) ? how : ''); const j = await m.act('U', 'revoke', 'tally', { why: 'promise', ...send }); m.db.fault = null; const name = `거두기 — ${spot} 쓰기 ${{ fail: '실패', timeout: '시간 초과', lost: '뒤 답을 잃음' }[how]}${send.at ? '(본 값을 보냄)' : ''}`;
      if (j.ok) { ok(how === 'lost' && over(m), `${name} — 되읽어 거둔 것을 알고 끝낸다`, [j, m.log('U')]); continue; }
      const row = await m.row('U'), k = await m.act('U', 'revoke', 'tally', { why: 'promise', ...send });
      ok(j.code === 503 && !m.log('U').slice(1).length && row.passed && k.ok && over(m), `${name} — 줄에 [거두기]가 남고 다시 누르면 끝난다(그때 요청서의 글·시각이 기록에)`, [j, row.passed, k, m.log('U')]);
    }
    //  거두는 사이 폰이 새 요청을 넣음 — 새 요청은 기다리는 채로 남고, 기록은 그때 요청서 것
    const NEW = () => R({ at: T0 - 1000, memo: '새 요청' });
    { const m = mk(PROM); let once = true; m.db.fault = (x, p) => { if (once && x === 'DELETE' && p === 'db_allow/U') { once = false; m.db.set('db_req/tally/U', NEW()); m.db.set('db_allow/U/seen/tally', T0); } return ''; }; const j = await m.act('U', 'revoke', 'tally', { why: 'promise', at: T0 - H, st: 'ok' });
      ok(j.ok && over(m) && m.db.at('db_req/tally/U/st') === 'wait' && m.db.at('db_req/tally/U/memo') === '새 요청' && j.row.st === 'wait' && !j.row.passed, '한 번 누르는 사이 폰이 새로 요청 — 새 요청은 남고 기록은 그때 요청서 것', [j, m.log('U'), m.db.at('db_req/tally/U')]); }
    { const m = mk(PROM); m.db.fault = (x) => (x === 'DELETE' ? 'fail' : ''); await m.act('U', 'revoke'); m.db.fault = null; m.db.set('db_req/tally/U', NEW()); const row = await m.row('U'), j = await m.act('U', 'revoke', 'tally', { why: 'promise' }), L = m.log('U');
      ok(row.passed && j.ok && !m.db.at('db_allow/U') && m.db.at('db_req/tally/U/st') === 'wait' && L.length === 1 && L[0].why === 'promise' && !('memo' in L[0]) && !('reqAt' in L[0]), '거두기가 끊긴 뒤 폰이 새로 요청하고 다시 거둠 — 새 요청은 남고, 새 요청의 글을 그때 것처럼 적지 않는다', [j, L]); }
    //  새 요청을 승인하는 것과 거두기가 겹침 — 출입증 없이 «승인됨»만 남아 폰을 막는 칸이 없다
    { let good = 0, tot = 0; for (const renew of [false, true]) for (let d = 0; d < 14; d++) for (let e = 0; e < 14; e += 13) { const m = mk({ db_req: { cone: { U: C({ at: T0 - 1000 }) } }, db_allow: { U: pass('cone', T0 - H) } }); const later = async (k, a, x) => { for (let i = 0; i < k; i++) await new Promise((r) => setImmediate(r)); return m.act('U', a, 'cone', x); }; await Promise.all([later(d, 'ok', renew ? { renew } : {}), later(e, 'revoke')]); const open = !!m.db.at('db_allow/U/apps/cone'); tot++; if (open || phoneCan(m.db, 'cone', 'U')) good++; } ok(good === tot, `새 요청 승인·새 18시간과 거두기가 어느 차례로 겹쳐도 폰을 막는 칸이 남지 않는다(${good}/${tot})`); }
    { const m = mk({ db_req: { tally: { U: R({ st: 'ok' }) } } }); const before = phoneCan(m.db, 'tally', 'U'), j = await m.act('U', 'revoke'); ok(!before && j.ok && phoneCan(m.db, 'tally', 'U'), '출입증 없이 요청 칸만 ok 로 남은 폰 — 거두기로 풀린다', j); }
    { const m = mk({ db_req: { tally: { U: R({ st: 'ok' }) }, cone: { U: C({ st: 'ok' }) } }, db_allow: { U: { owner: true, apps: { tally: 1, cone: 1, somi: 1 } } } }); m.db.fault = (x, p) => (x !== 'GET' && /^db_req\/cone/.test(p) ? 'fail' : ''); const j = await m.act('U', 'unowner'); m.db.fault = null; const k = await m.act('U', 'unowner'); ok(!j.ok && k.ok && !m.db.at('db_allow/U') && phoneCan(m.db, 'tally', 'U') && phoneCan(m.db, 'cone', 'U'), '소유자 묶음 거두기도 끊긴 뒤 다시 누르면 끝난다', [j, k]); }
    //  쓰기는 됐는데 답을 잃음 · 늦게 됨 — 같은 부름 안에서 되읽어 끝내고 기록을 남긴다
    for (const [a, spots] of [['ok', ['db_allow', 'db_req/']], ['no', ['db_req/']], ['revoke', ['db_req/', 'db_allow']], ['unowner', ['db_req/', 'db_allow']]]) for (const spot of spots) for (const how of ['lost', 'late', 'fail']) {
      const m = mk(a === 'unowner' ? { db_req: { tally: { U: R({ st: 'ok' }) } }, db_allow: { U: { owner: true, at: T0, apps: { tally: T0, cone: T0, somi: T0 } } } } : start(a)); let once = true; m.db.fault = (x, p) => (once && x !== 'GET' && p.startsWith(spot) ? ((once = false), how) : '');
      const j = await m.act('U', a), open = !!m.db.at('db_allow/U/apps/tally'); await new Promise((r) => setTimeout(r, 15));
      ok(j.ok && m.log('U').length === 1 && m.log('U')[0].act === a && open === (a === 'ok') && (a === 'ok' || phoneCan(m.db, 'tally', 'U')), `${a} — ${spot === 'db_allow' ? '출입증' : '요청 칸'} 쓰기가 한 번 ${{ lost: '되고 답을 잃어도', late: '늦게 되어도', fail: '실패해도' }[how]} 그 자리에서 끝나고 기록 한 줄`, [j, m.log('U')]);
    }
    //  승인의 되읽기가 한 번 실패 · 끝내 확인 못 함
    { const m = mk(start('ok')); let w = 0; m.db.fault = (x, p) => { if (!/^db_allow/.test(p)) return ''; if (x !== 'GET') { w = 1; return ''; } if (w === 1) { w = 2; return 'fail'; } return ''; }; const j = await m.act('U', 'ok'); ok(j.ok && m.log('U').length === 1 && m.db.at('db_req/tally/U/st') === 'ok', '승인 — 되읽기가 한 번 실패해도 이어서 끝낸다', j); }
    { const m = mk(start('ok')); let w = 0; m.db.fault = (x, p) => { if (!/^db_allow/.test(p)) return ''; if (x !== 'GET') { w = 1; return 'lost'; } return w ? 'fail' : ''; }; const j = await m.act('U', 'ok'); ok(j.code === 503 && /열렸는지 확인하지 못했습니다/.test(j.why) && /\[승인\]/.test(j.why), '  끝내 확인하지 못하면 — 열렸는지 모른다고 알리고 [승인]을 다시 누르라 한다', j); m.db.fault = null; const k = await m.act('U', 'ok'); ok(k.ok && m.log('U').length === 1, '  다시 누르면 끝난다', k); }
    //  거두기가 두 칸을 다른 때에 읽음 — 그 사이 다른 창구(배포 때 잠깐 둘)가 승인을 끝냄
    {
      for (const which of [0, 1]) for (const mode of ['before', 'wait']) { const m2 = mk(start('ok')), t2 = mk(null, { db: m2.db }); let k = -1; m2.db.fault = (x, p) => (WHO.getStore() && x === 'GET' && !/_log/.test(p) && ++k === which ? mode : ''); m2.db.hold = () => WHO.exit(() => t2.act('U', 'ok')); const j = await WHO.run({}, () => m2.act('U', 'revoke')); ok(j.ok ? !m2.db.at('db_allow/U') && phoneCan(m2.db, 'tally', 'U') : j.code === 409, `거두기의 ${which + 1}번째 읽기 ${mode === 'wait' ? '뒤' : '앞'}에 다른 창구의 승인이 끝남 — 200이면 닫혀 있다`, [j, m2.db.tree()]); } }
    //  시간 초과된 승인 쓰기가 거두기 뒤에 늦게 닿음
    for (const renew of [false, true]) { const m = mk({ db_req: { cone: { U: C({ at: T0 - 1000 }) } }, db_allow: { U: pass('cone', T0 - H) } }), two = mk(null, { db: m.db }); let once = true; m.db.lateMs = 90; m.db.fault = (x, p) => (once && x === 'PUT' && /^db_req\//.test(p) ? ((once = false), 'late') : ''); const a = m.act('U', 'ok', 'cone', renew ? { renew } : {}); await new Promise((r) => setTimeout(r, 15)); const k = await two.act('U', 'revoke', 'cone'), j = await a; await new Promise((r) => setTimeout(r, 120));
      ok(!once && k.ok && j.code === 409 && !m.db.at('db_allow/U') && phoneCan(m.db, 'cone', 'U') && m.db.at('db_req/cone/U/st') === 'wait', `${renew ? '새 18시간' : '승인'}의 요청 칸 쓰기가 거두기 뒤에 늦게 닿아도 폰을 막지 않는다 · 새 요청은 남는다`, [j, k, m.db.at('db_req/cone/U')]); }
    { const m = mk({ db_req: { cone: { U: C({ at: T0 - 1000 }) } }, db_allow: { U: pass('cone', T0 - H) } }); let k = 0; m.db.lateMs = 900; m.db.fault = (x, p) => (x === 'PUT' && /^db_req\//.test(p) && !k ? ((k = 1), 'late') : k ? 'fail' : ''); const s0 = Date.now(), j = await m.act('U', 'ok', 'cone'); m.db.fault = null; const v = await m.act('U', 'revoke', 'cone'), t1 = Date.now() - s0; await new Promise((r) => setTimeout(r, 1000)); ok(j.code === 503 && v.ok && t1 < 900 && !m.db.at('db_allow/U') && phoneCan(m.db, 'cone', 'U'), '  503로 끝난 승인의 쓰기가 다음 거두기 뒤에 닿아도 막지 않는다', [j.code, v.code, t1, m.db.at('db_req/cone/U')]); }
    //  멈춘 처리 — 부름 하나가 제 시간 안에 답하고, 뒤 부름이 영영 기다리지 않는다
    ok(A.BUDGET_MS + A.LOG_WAIT_MS <= 18000, '부름 하나의 전체 시간이 관리앱의 20초 제한 안이다', [A.BUDGET_MS, A.LOG_WAIT_MS]);
    for (const [x0, re, what] of [['GET', /^db_req\//, '요청 칸 읽기'], ['PUT', /^db_allow/, '출입증 쓰기'], ['PUT', /^db_req\//, '요청 칸 쓰기']]) { const m = mk(start('ok'), { budgetMs: 400 }); let once = true; m.db.fault = (x, p) => (once && x === x0 && re.test(p) ? ((once = false), 'hang') : ''); const s0 = Date.now(), a = Promise.race([m.act('U', 'ok'), new Promise((r) => setTimeout(() => r({ code: 'none' }), 1500))]), b = Promise.race([m.act('U', 'ok'), new Promise((r) => setTimeout(() => r({ code: 'none' }), 1500))]); const [j, k] = await Promise.all([a, b]), ms = Date.now() - s0, z = await Promise.race([m.act('U', 'ok'), new Promise((r) => setTimeout(() => r({ code: 'none' }), 1500))]);
      ok(j.code === 503 && k.code !== 'none' && z.ok && ms < 1200 && m.db.at('db_req/tally/U/st') === 'ok', `${what}에서 멈춤 — 제 시간에 503 · 뒤 부름도 답을 받고 · 다시 누르면 된다`, [j, k, z, ms]); }
    await chaos();
    //  동시에 두 번
    const tick = () => { const base = T0; let k = 0; return () => { clk = base + (k++); }; };
    for (const [a, app] of [['ok', 'cone'], ['ok', 'tally'], ['revoke', 'tally'], ['no', 'tally']]) {
      const s = start(a); if (app === 'cone') { s.db_req.cone = { U: C() }; } const m = mk(s), t = tick(); m.db.fault = () => { t(); return ''; };
      const js = await Promise.all([m.act('U', a, app), m.act('U', a, app), m.act('U', a, app)]); const p = m.db.at('db_allow/U');
      ok(js.some((j) => j.ok) && (a !== 'ok' || js.every((j) => j.ok)) && js.every((j) => j.ok || j.code === 409) && m.log('U').length === 1 && m.db.at(`db_req/${app}/U/st`) === { ok: 'ok', no: 'no', revoke: 'revoked' }[a], `동시에 세 번 ${a}(${app}) — 한 번만 처리되고 기록도 한 줄`, [js, m.log('U')]);
      if (app === 'cone') ok(js.every((j) => j.exp === js[0].exp) && p.appExp.cone === js[0].exp && m.db.at('db_req/cone/U/exp') === js[0].exp, '  닫히는 때는 하나다', js.map((j) => j.exp)); clk = T0;
    }
    { let good = 0, tot = 0; for (const pair of [['ok', 'no'], ['ok', 'revoke'], ['revoke', 'ok'], ['revoke', 'no']]) for (const s of ['ok', 'revoke']) { const m = mk(start(s)); await Promise.all(pair.map((a) => m.act('U', a))); const open = !!m.db.at('db_allow/U/apps/tally'), st = m.db.at('db_req/tally/U/st'); tot++; if (open ? st === 'ok' : (st !== 'ok' && phoneCan(m.db, 'tally', 'U'))) good++; else console.log('    어긋남', pair, s, open, st); } ok(good === tot, `승인·거부·거두기가 겹쳐도 출입증과 요청 칸이 어긋나지 않는다(${good}/${tot})`); }
    { const m = mk({ db_req: { tally: { U: R({ st: 'ok' }) } }, db_allow: { U: pass('tally', T0 - H) } }); let once = true; m.db.fault = (x, p) => { if (once && x === 'DELETE' && p === 'db_allow/U') { once = false; m.db.set('db_allow/U/seen/tally', T0); } return ''; }; const j = await m.act('U', 'revoke'); ok(j.ok && !m.db.at('db_allow/U'), '거두는 사이 폰이 들어온 때를 적어도 다시 읽고 거둔다', j); }
    //  기록만 실패
    for (const how of ['fail', 'timeout', 'hang']) { const m = mk(start('ok')); m.db.fault = (x, p) => (x !== 'GET' && /^db_req_log/.test(p) ? how : ''); const s = Date.now(), j = await m.act('U', 'ok'); ok(j.ok && j.logLeft === true && m.db.at('db_allow/U/apps/tally') && m.db.at('db_req/tally/U/st') === 'ok' && Date.now() - s < 5000, `기록만 ${{ fail: '실패', timeout: '시간 초과', hang: '답이 없음' }[how]} — 처리는 끝난 것 · logLeft`, j); }
    { const m = mk(start('ok')), j = await m.act('U', 'ok'); ok(j.ok && !('logLeft' in j), '잘 적혔으면 logLeft 가 없다'); const k = m.db.calls.map((c) => c.m + ' ' + c.p.split('/')[0]).filter((x) => !/^GET/.test(x)); ok(k.join() === 'PUT db_allow,PUT db_req,PUT db_req_log', '순서 — 출입증 · 요청 칸 · 기록', k); ok(!m.db.specErr.length, '실제 규격이 거절할 쓰기가 없다', m.db.specErr); }
  });

  await part('[8] 5.70 관리앱(실제 guardApi.js · DbReqPanel.jsx)과 함께', async () => {
    const t = Date.now(); clk = t;
    const m = mk({ db_req: { tally: { YES: R({ at: t - H, name: '장문영', dev: 'paneldev0001' }), NAY: R({ at: t - 2 * H, name: '한성호', dev: 'paneldev0002' }), OPEN: R({ at: t - 3 * H, name: '류청호', dev: 'paneldev0003', st: 'ok' }), CUTA: R({ at: t - 4 * H, name: '최장욱', dev: 'paneldev0004', st: 'ok' }), CUTR: R({ at: t - 5 * H, name: '최원형', dev: 'paneldev0005', st: 'ok' }) }, cone: { GONE: C({ at: t - DAY, st: 'ok' }) } },
      db_allow: { OPEN: pass('tally', t - 3 * H), CUTA: pass('tally', t - 3 * H), CUTR: pass('tally', t - 3 * H), GONE: pass('cone', t - 20 * H), OWN: { owner: true, at: t, apps: { tally: t, cone: t, somi: t } } } });
    const js = require(path.join(ROOT, 'node_modules/esbuild')).buildSync({ stdin: { resolveDir: ROOT, loader: 'jsx', contents: `import React from 'react'; import { createRoot } from 'react-dom/client'; import P from './src/components/DbReqPanel.jsx'; import { setGoogleIdSource } from './src/guardApi.js'; setGoogleIdSource(() => window.__gid()); createRoot(document.getElementById('root')).render(<P />);` },
      bundle: true, write: false, format: 'iife', jsx: 'automatic', loader: { '.js': 'jsx' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, logLevel: 'error' }).outputFiles[0].text;
    const CHROME = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium/chrome-linux/chrome'].find((p) => fs.existsSync(p));
    const br = await require('playwright').chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND'] });
    try {
      const pg = await br.newPage(), sent = [], errs = []; pg.on('pageerror', (e) => errs.push(e.message));
      await pg.exposeFunction('__gid', () => token('GOWN', true));
      const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'content-type': 'application/json' };
      await pg.route('**/*', async (r) => {
        const q = r.request(), u = new URL(q.url());
        if (u.hostname === 'tally.test') return u.pathname === '/b.js' ? r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: js }) : r.fulfill({ contentType: 'text/html; charset=utf-8', body: '<!doctype html><meta charset="utf-8"><div id="root"></div><script src="/b.js"></script>' });
        if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: CORS });
        if (!/\/admit$/.test(u.pathname)) return r.abort();
        const b = JSON.parse(q.postData()); sent.push(b); clk += 1000; const { code, ...j } = await m.raw(b); return r.fulfill({ status: code, headers: CORS, body: JSON.stringify(j) });
      });
      await pg.goto('https://tally.test/'); await pg.click('[data-dbreq-toggle]'); await pg.waitForSelector('[data-dbreq-row="YES"]');
      const text = (u) => pg.innerText(`[data-dbreq-row="${u}"]`), press = async (sel, more = 2) => { const k = sent.length; await pg.click(sel); for (let i = 0; i < 100 && sent.length < k + more; i++) await new Promise((r) => setTimeout(r, 30)); await pg.waitForTimeout(200); };
      ok(!(await pg.$('[data-dbreq-revoke="GONE"]')) && !!(await pg.$('[data-dbreq-row="GONE"]')), '시간이 지나 닫힌 콘앱 줄에는 [거두기]가 없다');
      await press('[data-dbreq-ok="YES"]'); ok(m.db.at('db_allow/YES/apps/tally') && m.db.at('db_req/tally/YES/st') === 'ok' && /승인됨/.test(await text('YES')) && /아직 안 들어옴/.test(await text('YES')) && m.log('YES').length === 1, '[승인] — 화면·출입증·요청 칸·기록', await text('YES'));
      await press('[data-dbreq-no="NAY"]'); ok(!m.db.at('db_allow/NAY') && m.db.at('db_req/tally/NAY/st') === 'no' && /거부됨/.test(await text('NAY')) && m.log('NAY').length === 1, '[거부]', await text('NAY'));
      await press('[data-dbreq-revoke="OPEN"]'); ok(!m.db.at('db_allow/OPEN') && phoneCan(m.db, 'tally', 'OPEN') && /거둠/.test(await text('OPEN')) && !(await pg.$('[data-dbreq-revoke="OPEN"]')) && m.log('OPEN').length === 1, '[거두기]', await text('OPEN'));
      //  거두기가 끊긴 뒤 목록을 다시 읽어도(접었다 펼치기) [거두기]가 남는다
      for (const [u, re, what] of [['CUTA', /^db_allow\//, '출입증'], ['CUTR', /^db_req\//, '요청 칸']]) {
        m.db.fault = (x, p) => (x !== 'GET' && re.test(p) ? 'fail' : ''); await pg.click(`[data-dbreq-revoke="${u}"]`); await pg.waitForSelector('[data-dbreq-err]'); m.db.fault = null; const err = await pg.innerText('[data-dbreq-err]');
        await pg.click('[data-dbreq-toggle]'); await press('[data-dbreq-toggle]', 1); const still = !!(await pg.$(`[data-dbreq-revoke="${u}"]`)), stillOpen = !!m.db.at(`db_allow/${u}`); if (still) await press(`[data-dbreq-revoke="${u}"]`);
        ok(/거두기를 하지 못했습니다/.test(err) && still && stillOpen && !m.db.at(`db_allow/${u}`) && phoneCan(m.db, 'tally', u) && /거둠/.test(await text(u)) && !(await pg.$('[data-dbreq-err]')) && m.log(u).length === 1, `[거두기]가 ${what}에서 끊김 — 목록을 다시 읽어도 단추가 있고 다시 누르면 끝난다`, [err, still, await text(u)]);
      }
      await press('[data-dbreq-unowner="OWN"]'); ok(!m.db.at('db_allow/OWN') && !(await pg.$('[data-dbreq-owner]')) && m.log('OWN').length === 1, '소유자 묶음 [거두기]');
      ok(!(await pg.$('[data-dbreq-err]')) && !errs.length && sent.every((b) => !('at' in b) && !('st' in b) && !('renew' in b)), '  오류 글이 없고, 5.70 은 새 값을 하나도 보내지 않는다', [errs, sent.map((b) => Object.keys(b))]);
    } finally { await br.close(); }
  });

  console.log(`\n${bad ? '⛔' : '✅'} 창구 지금 상태 보기 연막검사 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})();
