// 5.58-02 연막검사 — 회사 공용 PC 등록(신청 → 관리앱 승인 → 공용 PC 로그인 → 거두기)과 «개인 기기는 앞 판 그대로».
//   검수사 2026-12-17 «타기계(회사 공용)만 제 계정과 비번이 필요하게하고» · «공용피씨에선 제 검수앱 비번을 매번 묻습니다».
//   실소스 앱을 크로뮴에 올리고 창구는 저장소의 실제 server/claude-proxy/admit.js(가짜 DB·시험 열쇠), 요청 칸은 database.rules.json 의 꼴 검사로 답한다. 바깥으로 나가지 않는다.
//   실행 — node tools/smoke_sharedpc55802.cjs <repoRoot> [--shots 폴더] [--old 앞판폴더(개인 기기 흐름을 앞 판과 나란히 견줌)]
'use strict';
const { verGe, yearNote } = require('./verGe.cjs');   // 판 번호 견주기 한 벌
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : ''; };
const SHOTS = arg('--shots'), OLD = arg('--old');
const CHROME = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium/chrome-linux/chrome'].find((p) => fs.existsSync(p));
const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let n = 0, bad = 0;
const ok = (c, m, d) => { n++; if (!c) bad++; console.log(`  ${c ? '✔' : '✘'} ${m}${!c && d !== undefined ? ' — ' + JSON.stringify(d).slice(0, 700) : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const OWNER = '김성일', HOST = 'https://tally.test/';

// ── 가짜 서버 — 실제 창구 admit.js + 메모리 DB ──
const A = require(path.join(ROOT, 'server/claude-proxy/admit.js'));
const guardLocal = require(path.join(ROOT, 'tools/guardLocal.cjs'));
const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const PEM = publicKey.export({ type: 'spki', format: 'pem' });
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const token = (uid, owner) => {
  const s = Math.floor(Date.now() / 1000), h = b64({ alg: 'RS256', kid: 'k1' });
  const who = owner ? { email: A.OWNER_GOOGLE_EMAIL, email_verified: true, firebase: { sign_in_provider: 'google.com', identities: { 'google.com': ['1'] } } } : { firebase: { sign_in_provider: 'anonymous', identities: {} } };
  const p = b64({ iss: 'https://securetoken.google.com/greenmarinetally', aud: 'greenmarinetally', sub: uid, user_id: uid, iat: s - 10, exp: s + 3600, ...who });
  return `${h}.${p}.${crypto.sign('RSA-SHA256', Buffer.from(h + '.' + p), privateKey).toString('base64url')}`;
};
const uidOf = (t) => { try { return JSON.parse(Buffer.from(String(t).split('.')[1], 'base64url')).user_id; } catch (e) { return ''; } };
const RULE = JSON.parse(rd('database.rules.json')).rules.db_req.$app.$uid;
const reOf = (k) => new RegExp(/matches\(\/(.+)\/\)/.exec(RULE[k]['.validate'])[1]);
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const pw = (p, devices) => ({ salt: 's', pwHash: sha('s::' + p), ...(devices ? { devices } : {}) });
function server() {
  const S = { tree: { db_req: { tally: {} }, db_allow: {}, admin_guard: { admins: {}, locks: {} } }, patches: [], admits: 0, down: {}, guardHits: 0 };
  const at = (p) => p.split('/').reduce((o, k) => (o == null ? undefined : o[k]), S.tree);
  const put = (p, v) => { const ks = p.split('/'), last = ks.pop(); let o = S.tree; for (const k of ks) o = o[k] = (o[k] && typeof o[k] === 'object') ? o[k] : {}; if (v === null) delete o[last]; else o[last] = v; };
  S.at = at; S.put = put;
  const res = (status, body) => new Response(body === undefined ? '' : JSON.stringify(body), { status });
  const db = async (url, o = {}) => {
    const p = decodeURIComponent(new URL(url).pathname).replace(/^\/|\.json$/g, '');
    if (o.method === 'PATCH') { for (const [k, v] of Object.entries(JSON.parse(o.body))) put(`${p}/${k}`, v); return res(200, {}); }
    if (o.method === 'DELETE') { put(p, null); return res(200, null); }
    return res(200, at(p) ?? null);
  };
  S.api = A.makeAdmit({ access: async () => 'SA', fetch: db, getCerts: async () => ({ k1: PEM }), now: () => Date.now() + (S.skew = (S.skew || 0) + 61e3) });   // 부를 때마다 1분 뒤 — 시험이 빨라 반복 제한(1분 6번)에 걸리지 않게
  const guard = guardLocal(() => S.tree.admin_guard, (pt) => { S.patches.push(pt); for (const [k, v] of Object.entries(pt)) put('admin_guard/' + k, v); });
  S.handle = async (q) => {
    const u = new URL(q.url()), body = q.postData() || '', J = (status, b) => ({ status, body: JSON.stringify(b) });
    if (/\/admit$/.test(u.pathname)) {
      if (S.down.admit) return 'abort';
      const b = JSON.parse(body); if ((b.op || 'admit') === 'admit') S.admits++;
      const r = { code: 200 }; await S.api.handle({ body: b }, { status(c) { r.code = c; return this; }, json(x) { r.b = x; } }); return J(r.code, r.b);
    }
    if (/\/guard$/.test(u.pathname)) { S.guardHits++; if (S.down.guard) return 'abort'; return J(200, await guard(JSON.parse(body))); }
    if (S.down.staff && /\/staffList\.json$/.test(u.pathname)) return new Promise(() => {});
    const m = /^\/db_req\/(\w+)\/(\w+)\.json$/.exec(u.pathname);
    if (m) {   // 잠근 규칙 — 자기 uid 칸만 · 승인된 칸은 다시 못 씀 · 정해진 칸 이름과 꼴만
      const uid = uidOf(u.searchParams.get('auth')), cur = at(`db_req/${m[1]}/${m[2]}`);
      if (S.down.req) return 'abort';
      if (uid !== m[2]) return J(401, { error: 'Permission denied' });
      if (q.method() === 'GET') return J(200, cur ?? null);
      const v = JSON.parse(body); if (v.at && v.at['.sv']) v.at = Date.now();
      const good = !(cur && cur.st === 'ok') && v.st === 'wait' && v.app === m[1] && v.at && Object.keys(v).every((k) => RULE[k]) && (!('name' in v) || reOf('name').test(v.name)) && (!('dev' in v) || reOf('dev').test(v.dev)) && String(v.memo || '').length <= 200 && String(v.ver || '').length <= 30;
      if (!good) return J(401, { error: 'Permission denied' });
      put(`db_req/${m[1]}/${m[2]}`, v); return J(200, v);
    }
    if (/firebasedatabase\.app$/.test(u.hostname) && q.method() === 'GET') return J(200, at(u.pathname.replace(/^\/|\.json$/g, '')) ?? null);
    return J(200, {});
  };
  return S;
}

async function bundle(root, out) {
  const esbuild = require(path.join(ROOT, 'node_modules/esbuild'));
  const M = path.join(root, 'src/sandbox/memfb.js');
  await esbuild.build({ entryPoints: [path.join(__dirname, 'smoke_sharedpc55802_entry.jsx')], bundle: true, format: 'iife', platform: 'browser', outfile: out, logLevel: 'error', jsx: 'automatic', loader: { '.js': 'jsx', '.png': 'dataurl', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl', '.css': 'empty' },
    define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, external: ['fs', 'path', 'url'], nodePaths: [path.join(ROOT, 'node_modules')],
    alias: { react: path.join(ROOT, 'node_modules/react'), 'react-dom': path.join(ROOT, 'node_modules/react-dom'), 'pdfjs-dist/build/pdf': path.join(root, 'tools/stub_pdfjs.js'), 'firebase/app': M, 'firebase/database': M, 'firebase/storage': M, 'firebase/messaging': M },
    plugins: [{ name: 'root', setup(b) {
      b.onResolve({ filter: /^@root\// }, (a) => { const p = path.join(root, a.path.slice(6)); return fs.existsSync(p) ? { path: p } : { path: a.path, namespace: 'none' }; });
      //  메모리 DB 에 «구독 거절» 하나를 더한다 — localStorage.__deny 에 적은 자리는 규칙이 막은 것처럼 답한다
      b.onLoad({ filter: /sandbox\/memfb\.js$/ }, (a) => ({ loader: 'js', contents: fs.readFileSync(a.path, 'utf8').replace('const once = ', "if (W.localStorage && W.localStorage.getItem('__deny') === r.path && typeof _errOrOpt === 'function') { Promise.resolve().then(() => _errOrOpt(Object.assign(new Error('permission_denied'), { code: 'PERMISSION_DENIED' }))); return () => {}; }\n  const once = ") }));
      b.onLoad({ filter: /.*/, namespace: 'none' }, () => ({ contents: 'module.exports = {};', loader: 'js' }));
    } }] });
  return fs.readFileSync(out, 'utf8');
}

(async () => {
  const TMP = fs.mkdtempSync(path.join(fs.existsSync('/dev/shm/hometmp') ? '/dev/shm/hometmp' : os.tmpdir(), 'sharedpc_'));
  const JS = await bundle(ROOT, path.join(TMP, 'b.js')), OLDJS = OLD ? await bundle(path.resolve(OLD), path.join(TMP, 'o.js')) : '';
  const cssF = SHOTS && fs.readdirSync(path.join(ROOT, 'assets')).find((f) => /^index-.*\.css$/.test(f)), CSS = cssF ? rd('assets/' + cssF) : '';
  const br = await require('playwright').chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND'] });
  const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'content-type': 'application/json' };
  const today = new Date().toISOString().slice(0, 10);

  async function device(S, { js = JS, uid = 'anon1', vp = { width: 420, height: 860 } } = {}) {
    const ctx = await br.newContext({ viewport: vp, locale: 'ko-KR', timezoneId: 'Asia/Seoul' });
    await ctx.exposeFunction('__token', token);
    await ctx.addInitScript(([u, t]) => { if (!localStorage.getItem('__uid')) { localStorage.setItem('__uid', u); localStorage.setItem('master_last_greeting_day_v1', t); } }, [uid, today]);
    await ctx.route('**/*', async (r) => {
      const q = r.request(), h = new URL(q.url()).hostname;
      if (h === 'tally.test') return /b\.js/.test(q.url()) ? r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: js }) : r.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>${CSS}</style><body style="margin:0;background:#0b1016"><div id="root"></div><script src="/b.js"></script>` });
      if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: CORS });
      const a = S.off ? 'abort' : await S.handle(q).catch((e) => ({ status: 500, body: String(e.stack) }));
      return (a === 'abort' ? r.abort('connectionfailed') : r.fulfill({ ...a, headers: CORS })).catch(() => {});
    });
    const P = { ctx, S, alerts: [], errs: [] };
    P.open = async (q = '') => {
      const pg = await ctx.newPage(); pg.on('dialog', (d) => { P.alerts.push(d.message()); d.accept(); }); pg.on('pageerror', (e) => P.errs.push(e.message));
      await pg.goto(HOST + q); await P.ready(pg); return pg;
    };
    P.ready = async (pg) => { await pg.waitForFunction(() => window.T && document.getElementById('root').childElementCount); await pg.evaluate(() => window.T.boot); await sleep(350); };
    P.reload = async (pg) => { await pg.reload(); await P.ready(pg); };
    //  이름을 쳐서 고르고 시작을 누른다 — 돌려줌 = 그 뒤 화면('in' 들어감 · 'pw' 비밀번호 창 · 'set' 처음 정하기 · 'choice' 선박 고르기 · 'login' 그대로)
    P.at = (pg) => pg.evaluate(() => { const t = document.body.innerText; return /선택 — 비밀번호/.test(t) ? 'pw' : /비밀번호 설정/.test(t) ? 'set' : /작업자 선택/.test(t) ? 'login' : /작업 선박|조회만 \/ 작업자|어떻게 들어갈/.test(t) && !location.hash.match(/^#\/(chief|owner|$)/) ? 'choice' : 'in'; });
    P.pick = async (pg, name) => { await pg.fill('input[placeholder="목록에 없으면 이름 입력"]', name); await pg.keyboard.press('Enter'); await pg.click(`text=${name} 님으로 시작`); await sleep(450); return P.at(pg); };
    P.pass = async (pg, p) => { await pg.fill('input[type=password]', p); await pg.keyboard.press('Enter'); await sleep(600); return P.at(pg); };
    P.who = (pg) => pg.evaluate(() => ({ at: location.hash, login: /작업자 선택/.test(document.body.innerText), sess: sessionStorage.getItem('master_active_inspector_v1'), loc: localStorage.getItem('master_active_inspector_v1') }));
    P.ls = (pg) => pg.evaluate(() => JSON.stringify({ ...localStorage }));
    P.req = () => S.at('db_req/tally/' + uid);
    return P;
  }
  const ownerGuard = (dev) => ({ admins: { [OWNER]: pw('1234', dev ? { [dev]: { label: 'PC' } } : undefined) }, locks: {} });
  const approve = (S, uid, act = 'ok', app = 'tally') => S.api.approve({ gid: token('OWNERPHONE', true), app, uid, act });
  const shot = async (pg, f) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, f) }); } };
  const LOGIN = ['master_active_inspector_v1', 'gm_login_inspector', 'gm_login_time', 'tallyone_me_today', 'tallyone_work_choice'];

  console.log('[1] 신청 — 체크하면 공용, 안 하면 지금 그대로');
  {
    const S = server(); const P = await device(S); let pg = await P.open();
    ok(await pg.isVisible('[data-dbreq-screen]') && await pg.isVisible('text=회사 공용 컴퓨터입니다') && await pg.isVisible('[data-dbreq-name]') && await pg.isVisible('[data-dbreq-memo]') && await pg.isVisible('text=사용 요청하기') && !(await pg.isVisible('[data-dbreq-pcname]')), '막힌 화면 — 체크 칸이 있고, 체크 전에는 이름·하고 싶은 말·[사용 요청하기] 그대로');
    await pg.check('[data-dbreq-shared]');
    ok(await pg.isVisible('[data-dbreq-pcname]') && await pg.isVisible('text=공용 PC로 신청하기') && !(await pg.isVisible('[data-dbreq-name]')) && !(await pg.isVisible('[data-dbreq-memo]')), '체크하면 «컴퓨터 이름»과 [공용 PC로 신청하기]만');
    await pg.click('[data-dbreq-send]'); await sleep(200);
    ok(!P.req() && /컴퓨터 이름/.test(await pg.innerText('[data-dbreq-err]')), '이름 없이는 보내지 않고 까닭을 보인다');
    await pg.fill('[data-dbreq-pcname]', '사무실 2번PC'); await shot(pg, 'shot_1_신청.png'); await pg.click('[data-dbreq-send]'); await pg.waitForSelector('[data-dbreq-sent]');
    const q = P.req(); ok(q && q.name === '사무실2번PC' && q.memo === '[공용 PC]' && q.st === 'wait' && q.dev, '요청 칸 — 지금 규칙의 꼴 그대로 저장된다(새 칸 없음 · 띄어쓰기는 뺀다)', q);
    ok(!(await pg.evaluate(() => window.T.S.isSharedPc())), '신청만으로는 공용 PC 가 아니다');
    const p2 = await P.open(); ok(await p2.isVisible('[data-dbreq-sent]'), '  다시 열어도 승인을 기다리는 화면'); await p2.close();
    await approve(S, 'anon1'); S.down.req = true;   // 요청 칸을 못 읽는 사이에 출입증만 나온 경우
    await pg.evaluate(() => window.T.D.dbPassReAdmitNow()); await sleep(400);
    ok(await pg.isVisible('[data-shared-pc]') && /공용 PC · 사무실2번PC/.test(await pg.innerText('[data-shared-pc]')), '승인되면 요청 칸을 다시 읽기 전에도 공용 PC 로 열린다(개인처럼 열리는 틈 없음)'); S.down.req = false;
    await P.ctx.close();
    //  개인 신청
    const S2 = server(); const Q = await device(S2); pg = await Q.open();
    await pg.fill('[data-dbreq-name]', '장문영'); await pg.fill('[data-dbreq-memo]', ' [공용  PC] 아니고 제 폰입니다'); await pg.click('[data-dbreq-send]'); await pg.waitForSelector('[data-dbreq-sent]');
    ok(Q.req().name === '장문영' && Q.req().memo === '공용 PC 아니고 제 폰입니다', '개인 신청 — 말이 우연히 표식과 같아도 공용으로 읽히지 않는다', Q.req());
    await approve(S2, 'anon1'); await pg.evaluate(() => window.T.D.dbPassReAdmitNow()); await sleep(400);
    ok(!(await pg.evaluate(() => window.T.S.isSharedPc())) && !(await pg.isVisible('[data-shared-pc]')) && !/gmSharedPc/.test(await Q.ls(pg)), '  승인돼도 개인 기기이고 이 기기에 공용 표식이 생기지 않는다'); await Q.ctx.close();
    //  거부 뒤 마음을 바꿔 개인으로
    const S3 = server(); const R = await device(S3); pg = await R.open(); await pg.check('[data-dbreq-shared]'); await pg.fill('[data-dbreq-pcname]', 'PC1'); await pg.click('[data-dbreq-send]'); await pg.waitForSelector('[data-dbreq-sent]'); await pg.close();
    await approve(S3, 'anon1', 'no'); pg = await R.open(); await pg.waitForSelector('[data-dbreq-no]'); await pg.fill('[data-dbreq-name]', '장문영'); await pg.click('[data-dbreq-send]'); await pg.waitForSelector('[data-dbreq-sent]');
    await approve(S3, 'anon1'); await pg.evaluate(() => window.T.D.dbPassReAdmitNow()); await sleep(400);
    ok(!(await pg.evaluate(() => window.T.S.isSharedPc())), '공용 신청이 거부된 뒤 개인으로 승인되면 개인 기기다'); await R.ctx.close();
  }

  console.log('[1-1] 5.58-04 쓰던 폰이 막히면 앱이 저절로 알린다');
  {
    const ME = (nm) => JSON.stringify({ name: nm, ymd: '2026-12-16' });   // 이틀 전 로그인한 흔적
    const blocked = async (S, uid, set) => { const P = await device(S, { uid }); await P.ctx.addInitScript((v) => { for (const [k, x] of Object.entries(v)) if (localStorage.getItem(k) === null) localStorage.setItem(k, x); }, set); const pg = await P.open(); await sleep(400); return { P, pg }; };
    const S = server(); let { P, pg } = await blocked(S, 'NEWUID', { tallyone_me_today: ME('이형출'), tallyAccessDev: 'uika75vosqcp' });
    let q = P.req();
    ok(q && q.st === 'wait' && q.name === '이형출' && q.dev === 'uika75vosqcp' && /^\[자동\]/.test(q.memo), '로그인한 적 있는 폰이 새 번호로 막힘 — 누른 것 없이 이름·기기 번호로 알린다', q);
    ok(/이형출 님이 쓰시던 폰/.test(await pg.innerText('[data-dbreq-sent]')) && !(await pg.isVisible('[data-dbreq-send]')) && await pg.isVisible('[data-dbreq-edit]'), '  폰 화면 — 저절로 알렸다는 글 · 요청서 칸 없음'); await shot(pg, 'shot_1a_저절로.png');
    ok(!S.at('db_allow/NEWUID'), '  저절로 열리지는 않는다(출입증 없음)');
    const at0 = q.at; await pg.close(); pg = await P.open(); await sleep(400); ok(P.req().at === at0, '  다시 열어도 또 보내지 않는다');
    await pg.click('[data-dbreq-edit]'); ok(await pg.inputValue('[data-dbreq-name]') === '이형출', '  [이름이 다르면 직접 쓰기] — 요청서 칸(이름이 채워져 있다)');
    await pg.fill('[data-dbreq-name]', '장문영'); await pg.click('[data-dbreq-send]'); await sleep(300); ok(P.req().name === '장문영' && !/자동/.test(P.req().memo) && !(await pg.isVisible('[data-dbreq-send]')), '  직접 쓴 이름으로 바뀐다', P.req());
    await approve(S, 'NEWUID'); await pg.evaluate(() => window.T.D.dbPassReAdmitNow()); await sleep(400); ok(!(await pg.isVisible('[data-dbreq-screen]')), '  검수사가 승인하면 열린다');
    await approve(S, 'NEWUID', 'revoke'); await pg.close(); pg = await P.open(); await sleep(400); await pg.evaluate(() => window.T.D.dbPassReAdmitNow()); await sleep(500); ok(P.req().st === 'revoked' && await pg.isVisible('[data-dbreq-revoked]') && await pg.isVisible('[data-dbreq-send]'), '  검수사가 거둔 폰은 저절로 다시 알리지 않는다(요청서로만)'); await P.ctx.close();
    for (const [what, set, prep] of [['로그인한 적 없는 폰', {}], ['공용 PC 였던 컴퓨터', { tallyone_me_today: ME('이형출'), gmSharedPc: JSON.stringify({ on: 1, name: 'PC1', uid: 'x' }) }], ['검수사 이름', { tallyone_me_today: ME(OWNER) }], ['클로드 이름', { tallyone_me_today: ME('클로드') }], ['깨진 로그인 흔적', { tallyone_me_today: '{깨짐' }], ['요청 칸을 못 읽음', { tallyone_me_today: ME('이형출') }, (x) => { x.down.req = true; }]]) {
      const S2 = server(); if (prep) prep(S2); const r = await blocked(S2, 'U2', set);
      ok(!r.P.req() && await r.pg.isVisible('[data-dbreq-send]') && !r.P.errs.length, `${what} — 저절로 보내지 않고 종전 요청서 화면`, [r.P.req(), r.P.errs]); await r.P.ctx.close();
    }
    {   // 검수사 기기 표식 — 마지막 로그인 이름이 남의 것이어도 보내지 않는다
      const r = await blocked(server(), 'U4', { tallyone_me_today: ME('이형출'), tallyAccessSkip: '1' }); ok(!r.P.req(), '검수사 기기(접속 집계에서 빼는 기기) — 보내지 않는다'); await r.P.ctx.close();
    }
    {   // 15초마다 다시 묻는 사이 — 쓰던 글과 칸이 그대로
      const S5 = server(); let r = await blocked(S5, 'U5', { tallyone_me_today: ME('이형출') }); await r.pg.click('[data-dbreq-edit]'); await r.pg.fill('[data-dbreq-name]', '장문영'); await r.pg.fill('[data-dbreq-memo]', '쓰는 중');
      const S6 = server(); const z = await blocked(S6, 'U6', {}); await z.pg.fill('[data-dbreq-name]', '새사람'); const n6 = S6.admits;
      const S7 = server(); S7.down.req = true; const y = await blocked(S7, 'U7', { tallyone_me_today: ME('이형출') }); await y.pg.check('[data-dbreq-shared]'); await y.pg.fill('[data-dbreq-pcname]', 'PC5'); S7.down.req = false;
      await sleep(17000);
      ok(await r.pg.isVisible('[data-dbreq-send]') && await r.pg.inputValue('[data-dbreq-name]') === '장문영' && await r.pg.inputValue('[data-dbreq-memo]') === '쓰는 중', '15초 뒤 다시 물어도 [직접 쓰기] 칸과 쓴 글이 남는다');
      ok(S6.admits > n6 && await z.pg.inputValue('[data-dbreq-name]') === '새사람', '  처음 온 폰이 쓰던 글도 남는다(앞 판까지 15초마다 지워졌음)');
      ok(!y.P.req() && await y.pg.isChecked('[data-dbreq-shared]') && await y.pg.inputValue('[data-dbreq-pcname]') === 'PC5', '  처음에 칸을 못 읽어 공용 PC 로 쓰는 중이면, 나중에 읽혀도 저절로 보내지 않는다', y.P.req());
      await r.pg.click('[data-dbreq-send]'); await sleep(300); await approve(S5, 'U5'); await sleep(16000); ok(!(await r.pg.isVisible('[data-dbreq-screen]')), '  승인하면 켜 둔 화면이 15초 안에 저절로 열린다');
      for (const x of [r, z, y]) await x.P.ctx.close();
    }
    {   // 거부된 폰
      const S3 = server(); S3.tree.db_req.tally.U3 = { app: 'tally', at: 5, st: 'no', name: '이형출', memo: '' }; const r = await blocked(S3, 'U3', { tallyone_me_today: ME('이형출') });
      ok(r.P.req().at === 5 && await r.pg.isVisible('[data-dbreq-no]'), '거부된 폰 — 저절로 다시 알리지 않는다'); await r.P.ctx.close();
    }
  }

  console.log('[2] 관리앱 «DB 출입 요청»');
  {
    const S = server(), t = Date.now(), J = S.tree.db_req, R = (app, uid, o) => { J[app] = J[app] || {}; J[app][uid] = { app, at: t - 60e3, st: 'wait', memo: '', dev: 'dev' + uid.toLowerCase().padEnd(8, '0'), ...o }; };
    const AL = (uid, o) => { S.tree.db_allow[uid] = { at: t, apps: { tally: t }, ...o }; };
    R('tally', 'PCWAIT', { name: '사무실2번PC', memo: '[공용 PC]' });
    R('tally', 'PCFAKE', { name: OWNER, memo: '[공용 PC]', dev: 'ownerdev0001' });
    R('tally', 'PC1', { name: '사무실1번PC', memo: '[공용 PC]', st: 'ok' }); AL('PC1', { seen: { tally: t } });
    R('tally', 'PC2', { name: '터미널PC', memo: '[공용 PC]', st: 'ok' }); AL('PC2', { apps: { tally: t - 5 * 86400e3 }, seen: { tally: t - 3 * 86400e3 } });   // 5.70 창구 — 들어온 때는 «이번에 연 뒤»의 것만 세므로 연 때를 그보다 앞에 둔다
    R('tally', 'PCOWN', { name: '구글들어간PC', memo: '[공용 PC]', st: 'ok' }); AL('PCOWN', { owner: true });
    R('tally', 'PCOFF', { name: '거둔PC', memo: '[공용 PC]', st: 'revoked' });
    R('tally', 'MINE1', { name: OWNER, st: 'ok' }); AL('MINE1', { owner: true });
    R('tally', 'MINE2', { name: OWNER, st: 'revoked' }); AL('MINE2', { owner: true });
    R('tally', 'MINE3', { name: OWNER, memo: '제 새 폰' }); AL('MINE3', { owner: true });
    R('tally', 'HAND', { name: '장문영', st: 'ok' }); AL('HAND', {});
    R('cone', 'CONE1', { name: '김판석', memo: '[공용 PC]' });
    S.tree.access_log = { [A.kstDay(t)]: { a: { t: 'usage', k: 'tally', d: 'ownerdev0001', n: OWNER } } };
    const P = await device(S, { uid: 'OWNERPHONE' }); const pg = await P.open('?panel'); await pg.click('[data-dbreq-toggle]'); await pg.waitForSelector('[data-dbreq-row]');
    const row = async (u) => (await pg.$(`[data-dbreq-row="${u}"]`)) ? pg.innerText(`[data-dbreq-row="${u}"]`) : '';
    const r1 = await row('PCWAIT'); ok(/🖥 공용 PC · 사무실2번PC/.test(r1) && /공용 PC로 승인/.test(r1) && /거부/.test(r1) && !/\[공용/.test(r1) && !/기록 이름/.test(r1), '공용 신청 줄 — «🖥 공용 PC · 이름» · [공용 PC로 승인][거부]', r1);
    ok(!/★/.test(await row('PCFAKE')) && /🖥/.test(await row('PCFAKE')) && await pg.getAttribute('[data-dbreq-row="PCFAKE"]', 'data-dbreq-listed') === '0', '사람 이름을 컴퓨터 이름으로 적어 낸 공용 신청에 ★(명단)이 붙지 않는다');
    ok(/공용 PC 3대/.test(await pg.innerText('[data-dbreq-pcs]')) && await pg.locator('[data-dbreq-pcrow]').count() === 3 && !(await row('PC1')), '승인된 공용 PC 는 «🖥 공용 PC N대» 묶음에만');
    const p1 = await pg.innerText('[data-dbreq-pcrow="PC1"]'), p2 = await pg.innerText('[data-dbreq-pcrow="PC2"]');
    ok(/사무실1번PC/.test(p1) && /마지막 사용 오늘 \d\d:\d\d/.test(p1) && /거두기/.test(p1) && /마지막 사용 \d\d-\d\d \d\d:\d\d/.test(p2), '  이름 · 마지막 사용(오늘 / 날짜) · [거두기]', { p1, p2 });
    ok(!(await row('MINE1')) && !(await row('MINE2')), '주인으로 묶인 기기의 처리 끝난 줄(승인·거둠)은 목록에 없다');
    ok(/제 새 폰/.test(await row('MINE3')), '대기 중 신청은 주인 것이어도 보인다');
    const list = await pg.innerText('[data-dbreq]'); ok((list.match(/아직 안 들어옴/g) || []).length === 1 && /아직 안 들어옴/.test(await row('HAND')), '«아직 안 들어옴»은 정말 안 들어온 남의 기기에만(주인·공용 PC 줄에 없음)');
    ok(/거둔PC/.test(await row('PCOFF')) && /거둠/.test(await row('PCOFF')), '거둔 공용 PC 는 보통 목록에 «거둠»으로 남는다');
    ok(!/🖥/.test(await row('CONE1')) && /까지 열기/.test(await pg.innerText('[data-dbreq-row="CONE1"] [data-gu-go]')), '콘앱 신청은 같은 글이 있어도 공용 PC 로 보지 않는다');   // 새 창구의 콘앱 줄은 «승인» 대신 기간 고르기 상자
    ok(/출입 요청 4건/.test(await pg.innerText('[data-dbreq-toggle]')), '대기 건수(공용 신청 포함)', await pg.innerText('[data-dbreq-toggle]'));
    if (SHOTS) { const keep = JSON.parse(JSON.stringify(S.tree)); for (const u of ['PCFAKE', 'PCOWN', 'PCOFF', 'MINE3', 'HAND']) { delete J.tally[u]; } delete J.cone; const g = await P.open('?panel'); await g.click('[data-dbreq-toggle]'); await g.waitForSelector('[data-dbreq-row]'); await g.setViewportSize({ width: 420, height: 420 }); await shot(g, 'shot_2_관리앱목록.png'); await g.close(); S.tree.db_req = keep.db_req; }
    {   // 이 폰의 앞일 — 승인 · 거둠 · 거부 · 없음
      const put = (u, o) => S.put('db_req/tally/' + u, { app: 'tally', st: 'wait', name: '앞일', memo: '[자동] x', at: t - 30e3, ...o });
      for (const [u, st] of [['BOK', 'ok'], ['BREV', 'revoked'], ['BNO', 'no']]) { put(u + '0', { st, memo: '', dev: 'phone' + u.toLowerCase(), at: t - 90e6 }); put(u, { dev: 'phone' + u.toLowerCase() }); } put('BNEW', { dev: 'phonebnew' });
      await pg.click('[data-dbreq-toggle]'); await pg.click('[data-dbreq-toggle]'); await sleep(400); const [a, b, c, d] = [await row('BOK'), await row('BREV'), await row('BNO'), await row('BNEW')];
      ok(/전에 승인된 기기/.test(a) && !/⚠/.test(a), '앞 번호를 승인해 둔 폰 — 🔁 전에 승인된 기기', a); ok(/⚠ 이 폰의 앞 번호는 검수사님이 거두신/.test(b) && !/전에 승인된/.test(b), '앞 번호를 거두신 폰 — ⚠ 로 알린다', b);
      ok(/⚠ 이 폰의 앞 번호는 검수사님이 거부하신/.test(c), '앞 번호를 거부하신 폰 — ⚠', c); ok(/승인한 기록이 없습니다/.test(d), '처음 보는 폰 — ⚠ 전에 승인한 기록 없음', d);
      for (const u of ['BOK', 'BOK0', 'BREV', 'BREV0', 'BNO', 'BNO0', 'BNEW']) S.put('db_req/tally/' + u, null);
    }
    {   // 5.58-04 저절로 알린 줄
      S.put('db_req/tally/AUTO1', { app: 'tally', st: 'wait', name: '이형출', memo: '[자동] 쓰던 기기가 막혀 앱이 보냄', dev: 'uika75vosqcp', at: t - 90e3 }); await pg.click('[data-dbreq-toggle]'); await pg.click('[data-dbreq-toggle]'); await sleep(400);
      ok(await pg.innerText('[data-dbreq-ok="AUTO1"]') === '긴급 승인' && await pg.isVisible('[data-dbreq-auto="AUTO1"]') && !/💬/.test(await row('AUTO1')), '저절로 알린 줄 — ⚡ 안내와 [긴급 승인]', await row('AUTO1'));
      const order = await pg.evaluate(() => [...document.querySelectorAll('[data-dbreq-row]')].map((e) => e.hasAttribute('data-dbreq-ask') || !!e.querySelector('[data-dbreq-ok]'))); ok(order.indexOf(false) < 0 || !order.slice(order.indexOf(false)).includes(true), '기다리는 줄이 모두 처리 끝난 줄보다 위', order); await shot(pg, 'shot_2a_긴급승인.png');
      await pg.click('[data-dbreq-ok="AUTO1"]'); await sleep(400); ok(S.at('db_req/tally/AUTO1').st === 'ok' && S.at('db_allow/AUTO1/apps/tally') && !(await pg.isVisible('[data-dbreq-auto="AUTO1"]')), '  누르면 출입증이 나온다(실제 창구)');
    }
    await pg.click('[data-dbreq-ok="PCWAIT"]'); await sleep(400); ok(S.at('db_req/tally/PCWAIT').st === 'ok' && S.at('db_allow/PCWAIT/apps/tally') && /공용 PC 4대/.test(await pg.innerText('[data-dbreq-pcs]')), '[공용 PC로 승인] — 실제 창구가 받고 묶음으로 옮겨 간다');
    await pg.click('[data-dbreq-pcrow="PC1"] button'); await sleep(400); ok(!S.at('db_allow/PC1') && S.at('db_req/tally/PC1').st === 'revoked', '[거두기] — 출입증이 사라지고 다시 신청할 수 있다');
    await pg.click('[data-dbreq-pcrow="PCOWN"] button'); await sleep(400); ok(!S.at('db_allow/PCOWN') && !(await pg.$('[data-dbreq-err]')), '검수사 구글 계정으로 들어간 채인 공용 PC 도 [거두기]가 된다'); await P.ctx.close();
  }

  const sharedReady = async (o = {}) => {   // 승인된 공용 PC 한 대
    const S = server(); S.tree.db_req.tally.anon1 = { app: 'tally', at: Date.now(), st: 'ok', name: '사무실2번PC', memo: '[공용 PC]' }; S.tree.db_allow.anon1 = { apps: { tally: 1 } };
    const P = await device(S, o); const pg = await P.open(); const dev = await pg.evaluate(() => window.T.A.getAdminDeviceId()); return { S, P, pg, dev };
  };
  console.log('[3] 공용 PC — 비밀번호를 매번 · 신뢰 기기 없음');
  {
    const { S, P, pg, dev } = await sharedReady();
    const names = await pg.evaluate(() => ({ plain: window.T.STAFF_LIST.filter((s) => s.role === '검수').map((s) => s.name).slice(0, 2), chief: window.T.STAFF_LIST.filter((s) => /수석검수/.test(s.role)).map((s) => s.name).slice(0, 2) }));
    const [a, b] = names.plain, [c1, c2] = names.chief, tr = { [dev]: { label: 'PC' } };
    S.tree.admin_guard = ownerGuard(dev); S.tree.admin_guard.locks = { [a]: pw('aaaa', tr), [c1]: pw('cccc', tr) };   // 전에 모두의 신뢰 기기였던 컴퓨터
    await P.reload(pg);
    ok(/공용 PC · 사무실2번PC/.test(await pg.innerText('[data-shared-pc]')) && !(await pg.innerText('body')).includes(OWNER), '로그인 화면에 «🖥 공용 PC · 이름» · 검수사 이름은 미리 보이지 않는다');
    ok(await P.pick(pg, OWNER) === 'pw' && !(await pg.isVisible('text=신뢰 기기로 등록')) && !/신뢰 기기가 아닙니다/.test(await pg.innerText('body')), '신뢰 기기로 등록돼 있던 컴퓨터여도 검수사 비밀번호를 묻고 «기기 등록» 칸이 없다');
    if (SHOTS) { const L2 = await device(S, { vp: { width: 1280, height: 760 } }); const g = await L2.open(); await g.evaluate(() => 0); await shot(g, 'shot_3_공용PC로그인.png'); await L2.pick(g, OWNER); await g.fill('input[type=password]', '1234'); await shot(g, 'shot_4_공용PC비밀번호.png'); await L2.ctx.close(); }
    ok(await P.pass(pg, '9999') === 'pw' && P.alerts.some((x) => /틀립니다/.test(x)), '틀린 비밀번호는 막힌다');
    const p0 = S.patches.length; ok(await P.pass(pg, '1234') === 'in' && S.patches.length === p0, '맞으면 들어가고 신뢰 기기 저장이 없다', S.patches);
    let w = await P.who(pg); const all = JSON.parse(await P.ls(pg)); ok(w.sess === OWNER && LOGIN.every((k) => !(k in all)) && !Object.values(all).some((v) => v.includes(OWNER)), '로그인 이름이 localStorage 어디에도 없다', Object.keys(all).filter((k) => all[k].includes(OWNER)));
    ok(await pg.evaluate(() => !Object.keys(sessionStorage).some((k) => /^gm_admin_session_ok/.test(k))), '비밀번호 통과 표식을 남기지 않는다');
    await pg.evaluate(() => { location.hash = '#/login'; }); await sleep(250); ok(await P.pick(pg, OWNER) === 'pw', '같은 탭에서 같은 이름을 다시 골라도 또 묻는다'); await pg.click('text=취소');
    ok(await P.pick(pg, a) === 'pw', '비밀번호가 있는 일반 검수원 — 검수사 신뢰 기기여도 무비번으로 안 열린다'); await pg.click('text=취소');
    ok(await P.pick(pg, c1) === 'pw', '수석도 묻는다'); await pg.click('text=취소');
    ok(await P.pick(pg, b) === 'choice', '비밀번호를 안 정한 일반 검수원은 이름만으로 선박 고르기로', await P.at(pg)); await pg.close();
    let p2 = await P.open(); S.patches.length = 0;
    S.tree.admin_guard.locks[b] = pw('bbbb'); ok(await P.pick(p2, b) === 'pw', '로그인 화면이 떠 있는 사이 비밀번호를 정했으면 그 자리에서 묻는다'); await p2.click('text=취소');
    ok(await P.pick(p2, c2) === 'set' && !/신뢰 기기 1호/.test(await p2.innerText('body')), '비밀번호 없는 수석은 처음 정하기 — 신뢰 기기 말이 없다');
    const ins = await p2.$$('input[type=password]'); await ins[0].fill('dddd'); await ins[1].fill('dddd'); await p2.keyboard.press('Enter'); await sleep(600);
    ok(S.patches.length === 1 && Object.keys(S.patches[0]).every((k) => /\/(pwHash|salt)$/.test(k)) && Object.keys(S.patches[0]).length === 2 && P.alerts.some((x) => /매번/.test(x)), '  저장은 비밀번호뿐 — 신뢰 기기 칸이 없다', S.patches); await p2.close();
    p2 = await P.open(); S.down.guard = true; const al = P.alerts.length; ok(await P.pick(p2, a) === 'login' && /읽지 못했습니다/.test(P.alerts[al] || ''), '비밀번호 정보를 못 읽으면 열지 않는다(이름만으로 열리지 않음)'); S.down.guard = false;
    ok(P.errs.length === 0, '화면 오류 없음', P.errs); await P.ctx.close();
  }

  console.log('[3-2] 공용 PC — 누가 이름만으로 들어가나(명단·창구 대조)');
  {
    const { S, P, pg } = await sharedReady(); S.tree.admin_guard = ownerGuard(); await pg.close();
    const X = '새검수원', E1 = '임원길동';   // 앱에서 추가한 사람 — 서버 명단이 와야 안다
    const staff = { [X]: { name: X, role: '검수', addedAt: 1 }, [E1]: { name: E1, role: '검수', addedAt: 2 }, 테스터길동: { name: '테스터길동', role: '대리(테스터)', addedAt: 3 }, 클로드: { name: '클로드', role: '테스터', addedAt: 4 }, 클로드2: { name: '클로드2', role: '검수', addedAt: 5 } };
    S.tree.staffList = staff; S.tree.exec_view = { [E1]: { name: E1 } };
    let p = await P.open(); await p.evaluate((e) => { window.T.sbx.setAt('exec_view', e); }, S.tree.exec_view); await sleep(200);
    for (const [who, why] of [['최관묵', '회장'], ['황창웅', '이사'], ['최장욱', '실장'], [E1, '임원진 자격'], ['이현규', '수석검수'], ['테스터길동', '테스터'], ['클로드', '시험·관리자 계정'], ['클로드2', '시험 계정']]) { const a = await P.pick(p, who); ok(a === 'set', `${why}(${who}) — 비밀번호가 없으면 정하게 한다(이름만으로 안 열림)`, a); if (a === 'set' || a === 'pw') await p.click('text=취소'); else { await p.close(); p = await P.open(); await p.evaluate((e) => { window.T.sbx.setAt('exec_view', e); }, S.tree.exec_view); await sleep(200); } }
    for (const who of ['장문영', '권수안', X]) { ok(await P.pick(p, who) === 'choice', `일반 검수원(${who}) — 이름만`, await P.at(p)); await p.close(); p = await P.open(); }
    await p.close();
    S.down.staff = true; p = await P.open(); let al = P.alerts.length;   // 직원 명단을 아직 못 받음
    ok(await P.pick(p, '장문영') === 'login' && /직원 명단/.test(P.alerts[al] || ''), '직책 명단을 받기 전에는 이름만으로 열지 않고 까닭을 알린다', P.alerts.slice(al));
    S.tree.admin_guard.locks = { 장문영: pw('aaaa'), 클로드2: pw('kkkk') }; ok(await P.pick(p, '장문영') === 'pw', '  그때도 비밀번호 칸이 있으면 비밀번호를 묻는다'); S.down.staff = false; await p.evaluate(() => localStorage.setItem('__deny', 'exec_view')); await p.close(); p = await P.open(); await sleep(200); al = P.alerts.length;
    ok(await P.pick(p, '최관식') === 'login' && /직원 명단/.test(P.alerts[al] || ''), '임원진 명단 읽기가 거절되면 «받음»으로 치지 않는다', P.alerts.slice(al));
    await p.evaluate(() => localStorage.removeItem('__deny')); await p.close(); p = await P.open(); await sleep(200); ok(await P.pick(p, '최관식') === 'choice', '  받으면 이름만으로 들어간다'); await p.close(); p = await P.open(); await sleep(200);
    ok(await P.pick(p, '클로드2') === 'pw', '명단이 잠그지 않는 이름도 창구에 비밀번호 칸이 있으면 묻는다'); await P.ctx.close();
  }

  console.log('[3-3] 공용 PC — 앞 사람이 남지 않는다(검수원 변경)');
  {
    const { S, P, pg } = await sharedReady(); S.tree.admin_guard = ownerGuard(); S.tree.admin_guard.locks = { 이현규: pw('cccc') };
    const left = () => pg.evaluate((o) => Object.keys(sessionStorage).filter((k) => sessionStorage[k].includes(o) || /^gm_(guard_tokens|admin_session_ok)/.test(k)), OWNER);
    const asOwner = async () => { await P.pick(pg, OWNER); await P.pass(pg, '1234'); await pg.evaluate(() => { location.hash = '#/login'; }); await sleep(250); };
    await asOwner(); ok(!(await left()).length && !(await pg.isVisible('text=그대로 돌아가기')), '비밀번호가 있는 사람은 검수원 변경에 들어서는 순간 나간다 — 흔적도 «그대로 돌아가기»도 없다', await left());
    await P.reload(pg); await sleep(300); let w = await P.who(pg); ok(w.login && !w.sess && !(await left()).length, '검수원 변경 화면에서 새로 고치면 앞 사람으로 되살아나지 않는다', w);
    await asOwner(); ok(await P.pick(pg, '장문영') === 'choice' && !(await left()).length, '다른 이름을 고르는 순간 앞 사람의 이름 칸·비밀번호 표가 비워진다', await left());
    await P.reload(pg); await sleep(300); ok((await P.who(pg)).login, '  거기서 새로 고쳐도 앞 사람으로 열리지 않는다');
    await asOwner(); await P.pick(pg, '이현규'); await pg.click('text=취소'); await pg.evaluate(() => { location.hash = '#/chief'; }); await sleep(300); w = await P.who(pg);
    ok(w.login && !w.sess && !(await left()).length, '고르다 [취소]해도 앞 사람은 이미 나갔다(주소를 옮겨도 로그인 화면)', w); await pg.evaluate(() => { location.hash = '#/login'; }); await P.reload(pg);
    //  들어서는 순간 나간다 — 어느 길로 오고 가도
    const enter = async () => { await P.pick(pg, OWNER); await P.pass(pg, '1234'); };
    await enter(); await pg.evaluate(() => { location.hash = '#/login'; }); await sleep(300); await pg.evaluate(() => history.back()); await sleep(400); w = await P.who(pg); ok(w.login && !w.sess && !(await left()).length, '검수원 변경 → 뒤로 — 로그인 화면', w);
    await P.reload(pg); await sleep(200); ok((await P.who(pg)).login, '  새로 고쳐도 로그인 화면');
    await enter(); await pg.evaluate(() => { location.hash = '#/login'; }); await sleep(300); await pg.evaluate(() => { location.hash = '#/owner'; }); await sleep(400); w = await P.who(pg); ok(w.login && !w.sess, '검수원 변경 → 주소 #/owner — 로그인 화면', w);
    await enter(); await pg.evaluate(() => { location.hash = '#/login'; }); await sleep(300); await pg.evaluate(() => history.back()); await sleep(300); await enter(); await pg.evaluate(() => { location.hash = '#/'; }); await sleep(200); await pg.evaluate(() => history.forward()); await sleep(300); ok(!(await P.who(pg)).login, '다시 로그인하면 그대로 쓴다(로그인하는 동안 스스로 나가지 않음)');
    await pg.evaluate(() => { location.hash = '#/login'; }); await sleep(300); await P.reload(pg);
    //  검수사 비밀번호로 남의 이름을 열어 줌 — 검수사 표가 그 사람 자리에 남지 않는다
    await P.pick(pg, '이현규'); await pg.click('text=비밀번호로 열기'); await P.pass(pg, '1234'); await pg.locator('button:has-text("조회만")').first().click(); await sleep(700);
    const tk = await pg.evaluate(() => Object.keys(JSON.parse(sessionStorage.getItem('gm_guard_tokens_v1') || '{}'))); w = await P.who(pg);
    ok(!w.login && w.sess === '이현규' && !tk.includes(OWNER), '검수사 비밀번호로 열어 준 뒤 들어가면 검수사 비밀번호 표는 버려진다', { w, tk }); await pg.close();
    //  비밀번호가 없는 일반 검수원 — 들어서도 그대로, 돌아갈 수 있다(오늘 고른 배가 있는 것으로 쳐서 선박 고르기를 건너뛴다)
    const p = await P.open(); await p.evaluate(() => { const g0 = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { return k === 'tallyone_work_choice' ? JSON.stringify({ name: '장문영', ymd: new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), mode: 'view' }) : g0.call(this, k); }; });
    await P.pick(p, '장문영'); await sleep(300); const in1 = !(await P.who(p)).login; await p.evaluate(() => { location.hash = '#/login'; }); await sleep(300);
    ok(in1 && await p.isVisible('text=장문영 그대로 돌아가기') && (await P.who(p)).sess === '장문영', '비밀번호가 없는 일반 검수원은 검수원 변경에 들어서도 그대로이고 «그대로 돌아가기»가 있다', await P.who(p)); await p.close();
    //  창구 부르는 수
    const g = await P.open(); await g.evaluate(() => { window.T.D.dbPassState().at = 0; }); let a0 = S.admits; await P.pick(g, OWNER); await P.pass(g, '1234'); await sleep(3500);
    ok(S.admits - a0 === 1, '비밀번호 로그인 — 창구에 한 번만 묻는다', S.admits - a0);
    await g.evaluate(() => { location.hash = '#/login'; }); await sleep(200); S.tree.admin_guard.locks = {}; await P.pick(g, '이현규'); const ins = await g.$$('input[type=password]'); await ins[0].fill('dddd'); await ins[1].fill('dddd'); await g.keyboard.press('Enter'); await sleep(500);
    await g.evaluate(() => { window.T.D.dbPassState().at = 0; }); a0 = S.admits; await g.locator('button:has-text("조회만")').first().click(); await sleep(3800);
    ok(S.admits - a0 === 1, '비밀번호를 안 치고 들어간 로그인도 «마지막 사용»을 한 번 남긴다', S.admits - a0); await P.ctx.close();
  }

  console.log('[4] 공용 PC — 브라우저를 닫으면 로그아웃, 새로 고침은 그대로');
  {
    const { S, P, pg } = await sharedReady(); S.tree.admin_guard = ownerGuard();
    await P.pick(pg, OWNER); await P.pass(pg, '1234'); const h = (await P.who(pg)).at;
    await P.reload(pg); await sleep(300); let w = await P.who(pg); ok(!w.login && w.sess === OWNER && w.at === h, '새로 고침 — 로그인·보던 화면 그대로', w);
    await P.reload(pg); await sleep(300); ok(!(await P.who(pg)).login, '두 번 새로 고쳐도 그대로');
    ok(await pg.evaluate(() => Object.keys(JSON.parse(sessionStorage.getItem('gm_guard_tokens_v1') || '{}')).length) === 1, '  비밀번호 표도 살아 있다(관리 일이 막히지 않게)');
    await pg.evaluate((o) => window.T.stashForUpdate(o), OWNER); await P.reload(pg); await sleep(300); ok(!(await P.who(pg)).login, '앱 업데이트 새로 고침 — 그대로');
    const t2 = await P.open(); ok((await P.who(t2)).login && !(await t2.innerText('body')).includes(OWNER), '새 창(브라우저를 닫았다 연 것과 같은 자리)은 로그인 화면 · 앞 사람 이름이 안 보인다'); await t2.close();
    await pg.evaluate((o) => window.T.stashForUpdate(o), OWNER); await pg.goto(HOST); await P.ready(pg); w = await P.who(pg);
    ok(w.login && !w.sess && await pg.evaluate(() => !sessionStorage.getItem('gm_guard_tokens_v1') && !sessionStorage.getItem('tallyone_me_today')), '브라우저가 닫힌 탭을 되살려도(sessionStorage 가 남아도) 로그인 화면 · 비밀번호 표도 지워진다', w);
    //  로그아웃 → 앞 사람 표가 남지 않는다
    await P.pick(pg, OWNER); await P.pass(pg, '1234'); S.tree.admin_guard.locks = {};
    await pg.evaluate(() => { location.hash = '#/'; }); await sleep(300); await pg.click('[aria-label="메뉴"]'); await pg.click('text="로그아웃"'); await sleep(200);
    await pg.locator('button:has-text("로그아웃")').last().click(); await sleep(900); if (!(await P.who(pg)).login) await pg.locator('.fixed button').last().click(); await sleep(500);
    w = await P.who(pg); ok(w.login && !w.sess && await pg.evaluate(() => !sessionStorage.getItem('gm_guard_tokens_v1')), '로그아웃 — 이름·비밀번호 표가 이 탭에도 안 남는다', w);
    await P.reload(pg); ok((await P.who(pg)).login, '  로그아웃한 뒤 새로 고쳐도 로그인 화면'); await P.ctx.close();
  }

  console.log('[5] 표식 — 신호가 없어도 바뀌지 않는다 · 거두면 막힌다');
  {
    const { S, P, pg } = await sharedReady(); await pg.close(); S.off = true;
    let p = await P.open(); ok(await p.isVisible('[data-shared-pc]'), '신호가 없어도 공용 PC 그대로'); await p.close(); S.off = false;
    S.down.req = true; p = await P.open(); ok(await p.isVisible('[data-shared-pc]'), '요청 칸을 못 읽어도 그대로'); await p.close(); S.down.req = false;
    const keep = S.tree.db_req.tally.anon1; delete S.tree.db_req.tally.anon1; p = await P.open(); ok(await p.isVisible('[data-shared-pc]'), '요청 칸이 없다고 개인으로 바뀌지 않는다'); S.tree.db_req.tally.anon1 = keep;
    await p.evaluate(() => localStorage.setItem('gmSharedPc', '{깨짐')); await p.close(); p = await P.open(); await sleep(200); ok(await p.isVisible('text=공용 PC · 사무실2번PC'), '표식이 깨져도 공용이고 서버 값으로 낫는다');
    await p.evaluate(() => localStorage.removeItem('gmSharedPc')); await p.close(); p = await P.open(); await sleep(200); ok(await p.isVisible('[data-shared-pc]'), '표식이 지워져도 서버 값으로 다시 공용 PC');
    const n0 = S.admits; await p.close(); p = await P.open(); ok(S.admits > n0, '열 때마다 창구에 묻는다 — «마지막 사용»이 맞는다');
    //  공용 PC 에서 검수사 구글 계정으로 들어간 경우
    S.tree.db_req.tally.GOOG = { app: 'tally', st: 'ok', name: OWNER, memo: '', dev: 'otherphone01', at: 1 }; await p.evaluate(() => { localStorage.__uid = 'GOOG'; }); S.tree.db_allow.GOOG = { owner: true, apps: { tally: 1 } }; await p.close(); p = await P.open(); await sleep(200);
    ok(await p.isVisible('[data-shared-pc]'), '검수사 구글 계정으로 들어가도 공용 PC 는 공용 PC'); await p.evaluate(() => { localStorage.__uid = 'anon1'; }); await p.close();
    await approve(S, 'anon1', 'revoke'); p = await P.open(); await sleep(200); ok(await p.isVisible('[data-dbreq-revoked]') && await p.isChecked('[data-dbreq-shared]'), '거두면 다음에 열 때 바로 막히고, 공용 체크가 켜진 채 다시 신청할 수 있다');
    await p.close(); p = await P.open(); await sleep(200); ok(await p.isChecked('[data-dbreq-shared]') && await p.inputValue('[data-dbreq-pcname]') === '사무실2번PC', '두 번째 열어도 체크와 컴퓨터 이름이 채워져 있다');
    await p.fill('[data-dbreq-pcname]', '사무실-2'); await p.click('[data-dbreq-send]'); await sleep(200); ok(/^컴퓨터 이름은/.test(await p.innerText('[data-dbreq-err]')), '못 쓰는 글자 — «컴퓨터 이름은 …»', await p.innerText('[data-dbreq-err]'));
    await p.uncheck('[data-dbreq-shared]'); await p.fill('[data-dbreq-name]', '장문영'); await p.click('[data-dbreq-send]'); await p.waitForSelector('[data-dbreq-sent]'); await approve(S, 'anon1'); await p.evaluate(() => window.T.D.dbPassReAdmitNow()); await sleep(400);
    ok(!(await p.isVisible('[data-shared-pc]')) && !(await p.isVisible('[data-dbreq-screen]')), '개인으로 다시 신청해 승인되면 개인 기기'); await P.ctx.close();
  }
  {   // 검수사 폰 — 같은 구글 계정 uid 로 공용 PC 가 낸 칸이 있어도 폰은 개인
    const S = server(); S.tree.db_req.tally.GOOG = { app: 'tally', st: 'ok', name: 'PC9', memo: '[공용 PC]', dev: 'otherpc00001', at: 1 }; S.tree.db_allow.GOOG = { apps: { tally: 1 } };
    const P = await device(S, { uid: 'GOOG' }); await P.ctx.close();
    const T = await br.newContext(); await T.exposeFunction('__token', () => token('GOOG', true)); await T.route('**/*', async (r) => { const q = r.request(); if (new URL(q.url()).hostname === 'tally.test') return r.fulfill(/b\.js/.test(q.url()) ? { contentType: 'text/javascript; charset=utf-8', body: JS } : { contentType: 'text/html; charset=utf-8', body: '<!doctype html><meta charset="utf-8"><div id="root"></div><script src="/b.js"></script>' }); if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: CORS }); const a = await S.handle(q); return r.fulfill({ ...a, headers: CORS }); });
    const pg = await T.newPage(); await pg.goto(HOST); await pg.waitForFunction(() => window.T); await pg.evaluate(() => window.T.boot); await sleep(500);
    ok(!(await pg.evaluate(() => window.T.S.isSharedPc())), '검수사 폰은 같은 구글 uid 에 공용 칸이 있어도 공용이 되지 않는다'); await T.close();
  }
  {   // 쓰던 개인 로그인 위에서 공용으로 바뀜
    const S = server(); S.tree.db_allow.anon1 = { apps: { tally: 1 } }; const P = await device(S); const pg = await P.open(); S.tree.admin_guard = ownerGuard(await pg.evaluate(() => window.T.A.getAdminDeviceId())); await P.reload(pg);
    await P.pick(pg, OWNER); await approve(S, 'anon1', 'revoke'); await pg.evaluate(() => window.T.D.dbPassReAdmitNow()); await pg.waitForSelector('[data-dbreq-screen]');
    await pg.check('[data-dbreq-shared]'); await pg.fill('[data-dbreq-pcname]', 'PC7'); await pg.click('[data-dbreq-send]'); await pg.waitForSelector('[data-dbreq-sent]'); await approve(S, 'anon1'); await pg.evaluate(() => window.T.D.dbPassReAdmitNow()); await sleep(500);
    const w = await P.who(pg); ok(w.login && !w.sess && !w.loc, '개인일 때 열어 둔 로그인은 공용 PC 가 되는 순간 닫힌다', w); await P.reload(pg); ok((await P.who(pg)).login, '  새로 고쳐도 앞 이름으로 열리지 않는다'); await P.ctx.close();
  }

  console.log('[6] 개인 기기 — 앞 판 그대로');
  async function personal(js) {   // 같은 순서를 밟으며 본 것을 적는다
    const S = server(), out = []; S.tree.db_req.tally.anon1 = { app: 'tally', at: 1, st: 'ok', name: '장문영', memo: '' }; S.tree.db_allow.anon1 = { apps: { tally: 1 } };
    const P = await device(S, { js }); let pg = await P.open(); const dev = await pg.evaluate(() => window.T.A.getAdminDeviceId());
    const { plain, chief } = await pg.evaluate(() => ({ plain: window.T.STAFF_LIST.filter((s) => s.role === '검수').map((s) => s.name).slice(0, 2), chief: window.T.STAFF_LIST.filter((s) => /수석검수/.test(s.role)).map((s) => s.name)[0] }));
    const keys = () => pg.evaluate(() => ({ l: Object.keys(localStorage).filter((k) => !/^__/.test(k)).sort(), s: Object.keys(sessionStorage).sort(), me: localStorage.tallyone_me_today, act: localStorage.master_active_inspector_v1, in: localStorage.gm_login_inspector, wc: (JSON.parse(localStorage.tallyone_work_choice || '{}')).name }));
    const text = async () => (await pg.innerText('body')).replace(/5\.58-0\d/g, 'N').replace(/\d\d:\d\d(:\d\d)?/g, 'T');
    S.tree.admin_guard = { ...ownerGuard(), locks: { [plain[0]]: pw('aaaa') } }; await P.reload(pg); out.push(['첫 화면', await text(), await keys()]);
    out.push(['검수사·남의 기기', await P.pick(pg, OWNER), await text()]); await pg.check('input[type=checkbox]'); out.push(['기기 등록하고 통과', await P.pass(pg, '1234'), S.patches.map((x) => Object.keys(x).map((k) => k.replace(dev, 'DEV'))), await keys()]);
    await P.reload(pg); await sleep(200); out.push(['새로 고침', await P.who(pg), await keys()]);
    await pg.evaluate((o) => window.T.stashForUpdate(o), OWNER); await P.reload(pg); await sleep(200); out.push(['업데이트 새로 고침', await P.who(pg)]);
    await pg.close(); pg = await P.open(); out.push(['닫았다 엶', await P.who(pg), await text()]);
    out.push(['신뢰 기기 검수사', await P.pick(pg, OWNER), await keys()]); await pg.evaluate(() => { location.hash = '#/login'; }); await sleep(250);
    out.push(['검수사 기기에서 일반 검수원', await P.pick(pg, plain[0])]); await pg.close(); S.tree.admin_guard.admins[OWNER].devices = {}; pg = await P.open();
    out.push(['남의 기기 · 비밀번호 없는 일반', await P.pick(pg, plain[1]), await text()]); await pg.close(); pg = await P.open();
    out.push(['비밀번호 없는 수석', await P.pick(pg, chief), await text()]); S.patches.length = 0; const ins = await pg.$$('input[type=password]'); await ins[0].fill('dddd'); await ins[1].fill('dddd'); await pg.keyboard.press('Enter'); await sleep(600);
    out.push(['  처음 정하기', S.patches.map((x) => Object.keys(x).map((k) => k.replace(dev, 'DEV'))), P.alerts.filter((x) => !/불러오는/.test(x)), await keys()]);
    const a0 = S.admits; await pg.close(); pg = await P.open(); out.push(['다시 열 때 창구에 안 묻는다(6시간 기억)', S.admits - a0]); out.push(['오류', P.errs]); await P.ctx.close(); return out;
  }
  const now = await personal(JS), get = (k) => now.find((x) => x[0].trim() === k);
  ok(!now.some((x) => /공용 PC/.test(JSON.stringify(x))), '화면·알림 어디에도 «공용 PC» 가 없다');
  ok(get('검수사·남의 기기')[1] === 'pw' && /신뢰 기기로 등록 \(0\/4\)/.test(get('검수사·남의 기기')[2]) && get('기기 등록하고 통과')[1] === 'in' && /devices\/DEV/.test(JSON.stringify(get('기기 등록하고 통과')[2])), '비밀번호 → «기기 등록» 칸 → 신뢰 기기 저장');
  ok(get('신뢰 기기 검수사')[1] === 'in' && ['choice', 'in'].includes(get('검수사 기기에서 일반 검수원')[1]), '신뢰 기기는 비밀번호 없이 · 검수사 기기에서 일반 검수원도 비밀번호 없이');
  ok(get('새로 고침')[1].login && get('새로 고침')[1].loc === OWNER && !get('업데이트 새로 고침')[1].login, '새로 고침은 로그인 화면 · 업데이트 새로 고침은 그대로 · 이름 칸은 localStorage');
  ok(get('남의 기기 · 비밀번호 없는 일반')[1] === 'set' && /devices\/DEV/.test(JSON.stringify(get('처음 정하기')[1])) && /신뢰 기기 1호/.test(get('처음 정하기')[2].join()), '처음 정하기 — 신뢰 기기 1호로 등록');
  ok(now.find((x) => /^다시 열 때/.test(x[0]))[1] === 0 && !get('오류')[1].length, '출입증 6시간 기억 그대로 · 화면 오류 없음', get('오류'));
  if (OLD) { const old = await personal(OLDJS); for (let i = 0; i < now.length; i++) ok(JSON.stringify(now[i]) === JSON.stringify(old[i]), `  앞 판과 글자까지 같음 — ${now[i][0].trim()}`, { 지금: now[i], 앞판: old[i] }); }

  console.log('[6-1] 교대 받음 «본 표시» — 공용 PC 는 이름 없는 꼬리표 칸, 개인 기기는 앞 판 그대로');
  const named = (pg) => pg.evaluate(() => Object.keys(localStorage).concat(Object.keys(sessionStorage)).filter((k) => k.startsWith('gm_relieved_seen_')));
  const tags = (pg) => pg.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith('t1_rs:')).map((k) => [k, localStorage.getItem(k)])));
  //  교대 표시가 도착한다. pick — 그 앞에 호기를 고른다(실제 setEquipNumber), 아니면 기기에 남아 있던 호기 그대로
  const push = async (p, me, at, pick = false, vk = 'V1') => {
    await p.evaluate(([n2, when, again, ship]) => {
      if (again) window.T.U.setEquipNumber('1호기', { voyageKey: 'V1', by: n2 }); else localStorage.setItem('gm_equip_no', '1호기');
      for (const [k, v] of Object.entries({ relievedBy: '다른사람', relievedEquip: '1호기', relievedVoyage: ship, relievedWhy: 'relieve', relievedAt: when })) window.T.sbx.setAt(`inspectors/${n2}/${k}`, v);
    }, [me, at, pick, vk]);
    await sleep(500);
    return p.evaluate(() => ({ said: document.body.innerText.includes('이어받았습니다'), eq: localStorage.getItem('gm_equip_no') }));
  };
  const quiet = (r) => !r.said && r.eq === '1호기', told = (r) => r.said && !r.eq;
  const logout = async (P, p) => {
    if (await p.isVisible('[data-gm-card] >> text=확인')) await p.click('[data-gm-card] >> text=확인'); await sleep(300);
    if (await p.isVisible('text=눌러서 닫기')) await p.click('text=눌러서 닫기');
    await p.evaluate(() => { location.hash = '#/'; }); await sleep(300); await p.click('[aria-label="메뉴"]'); await p.click('text="로그아웃"'); await sleep(200);
    await p.locator('button:has-text("로그아웃")').last().click(); await sleep(900); if (!(await P.who(p)).login) await p.locator('.fixed button').last().click(); await sleep(500);
  };
  {
    const me = OWNER, AT = Date.now() - 60000;
    const { S, P, pg } = await sharedReady(); S.tree.admin_guard = ownerGuard();
    const login = async (p) => { await P.pick(p, me); await P.pass(p, '1234'); };
    await login(pg); let r = await push(pg, me, AT); ok(told(r), '공용 PC — 새 교대는 한 번 알리고 비운다', r);
    let t = await tags(pg), k = Object.keys(t);
    ok(!(await named(pg)).length && k.length === 1 && t[k[0]].startsWith(AT + ':') && !JSON.stringify(t).includes(me), '⑥ 이름이 든 칸 0 · 이름 없는 꼬리표 칸 하나', [await named(pg), t]);
    await pg.close(); let p = await P.open(); await login(p); r = await push(p, me, AT); ok(quiet(r), '① 브라우저를 닫았다 다시 로그인 — 다시 알리지 않고 호기를 비우지 않는다', r);
    await logout(P, p); await P.reload(p); await login(p); r = await push(p, me, AT); ok(quiet(r), '② 로그아웃·새로 고침·로그인 — 다시 알리지 않는다', r);
    //  ③ 앞 판이 남긴 칸(꼬리표 없음) + 업데이트 새로 고침
    const at3 = Date.now() - 30000;
    await p.evaluate(([n2, at]) => { localStorage.setItem('gm_relieved_seen_' + n2, String(at)); localStorage.setItem('gm_relieved_seen_앞사람', '5'); localStorage.setItem('t1_rs:옛것', `1:${Date.now() - 25 * 3600000}`); window.T.stashForUpdate(n2); }, [me, at3]);
    await P.reload(p); await sleep(300); t = await tags(p);
    ok((await P.who(p)).sess === me && !(await named(p)).length && Object.values(t).some((v) => v.startsWith(at3 + ':')), '③ 업데이트 새로 고침 — 앞 판이 남긴 칸은 꼬리표 칸으로 옮기고 이름 칸은 0', [await named(p), t]);
    r = await push(p, me, at3); ok(quiet(r), '  이미 본 교대를 다시 알리지 않는다', r);
    ok(!('t1_rs:옛것' in t) && Object.keys(t).length === 2 && !JSON.stringify(t).includes('앞사람'), '  24시간 지난 꼬리표 칸은 지운다', t);
    r = await push(p, me, Date.now()); ok(told(r), '  그 뒤 새 교대는 알린다', r);
    await P.ctx.close();
  }
  {   // ④ 이름만으로 들어와 호기를 다시 고르지 않음
    const { S, P, pg } = await sharedReady(); S.tree.voyages = { TEST_0001: { info: { vsl: 'TEST', voy: '0001', dischargeVoy: '0001' } } }; await P.reload(pg);
    const me = await pg.evaluate(() => window.T.STAFF_LIST.filter((x) => x.role === '검수').map((x) => x.name)[0]);
    const AT = Date.now() - 60000;
    //  이름 고르고 선박만 고른다(호기는 안 고른다) — 비밀번호 창은 뜨지 않는다
    const login = async (p) => {
      await p.evaluate(() => window.T.sbx.setAt('voyages/TEST_0001', { info: { vsl: 'TEST', voy: '0001', dischargeVoy: '0001' } })); await sleep(300);   // 시험 항차 하나(메모리 DB 에만)
      const a = await P.pick(p, me); if (a !== 'choice') return a;
      await p.click('button:has-text("TEST")'); await sleep(200);
      if (await p.isVisible('text=주간조·야간조를 고르세요')) await p.click('button:has-text("주간")');
      await p.locator('button', { hasText: /작업 시작|조회만으로 들어가기/ }).last().click(); await sleep(900);
      if (await p.isVisible('[data-gm-card] >> text=확인')) await p.click('[data-gm-card] >> text=확인'); await sleep(300);
      return P.at(p);
    };
    const went = await login(pg);
    ok(went === 'in' && await pg.evaluate(() => !localStorage.getItem('gm_equip_no')), '④ 비밀번호 없는 검수원 — 이름과 선박만으로 들어온다(호기 안 고름)', went);
    let r = await push(pg, me, AT, false, 'TEST_0001'); ok(told(r), '  첫 교대는 알린다', r);
    await pg.close(); const p = await P.open(); await login(p); r = await push(p, me, AT, false, 'TEST_0001'); ok(quiet(r), '  닫았다 이름만으로 다시 들어와 호기를 안 골라도 다시 알리지 않는다', r);
    await P.ctx.close();
  }
  {   // ⑤ 호기를 고른 뒤 새 교대 — 이 PC 시계가 3분 빨라도(교대 때가 고른 때보다 3분 앞서 보인다)
    const me = OWNER; const { S, P, pg } = await sharedReady(); S.tree.admin_guard = ownerGuard();
    await P.pick(pg, me); await P.pass(pg, '1234');
    const AT = Date.now() - 180000;
    let r = await push(pg, me, AT, true); ok(told(r), '⑤ 호기를 고른 뒤 실제로 새 교대 — 알리고 비운다(PC 시계 3분 빠름)', r);
    if (await pg.isVisible('text=눌러서 닫기')) await pg.click('[data-gm-card] >> text=확인').catch(() => {});
    await P.reload(pg); await sleep(300); r = await push(pg, me, AT, true); ok(quiet(r), '  한 번만 — 새로 고친 뒤 다시 알리지 않는다', r);
    await P.ctx.close();
  }
  {   // 꼬리표를 만들 수 없는 때 — 이 화면 동안만
    const me = OWNER; const { S, P, pg } = await sharedReady(); S.tree.admin_guard = ownerGuard();
    await pg.evaluate(() => { const set = Storage.prototype.setItem; localStorage.removeItem('t1_lp_salt'); Storage.prototype.setItem = function (k, v) { if (k === 't1_lp_salt') throw new Error('가득'); return set.call(this, k, v); }; });
    await P.pick(pg, me); await P.pass(pg, '1234');
    const AT = Date.now() - 60000;
    let r = await push(pg, me, AT); ok(told(r), '꼬리표를 못 만들어도 알린다', r);
    if (await pg.isVisible('[data-gm-card] >> text=확인')) await pg.click('[data-gm-card] >> text=확인'); await sleep(300); await pg.click('text=눌러서 닫기'); await sleep(300);
    r = await push(pg, me, AT); ok(quiet(r) && !(await named(pg)).length && !Object.keys(await tags(pg)).length, '  이 화면 동안은 두 번 알리지 않고, 아무 칸도 남기지 않는다', [r, await tags(pg)]);
    await P.ctx.close();
  }
  {   // 개인 기기 — 앞 판 그대로 → 공용으로 바뀌는 순간
    const S = server(); S.tree.db_allow.anon1 = { apps: { tally: 1 } }; const P = await device(S); const pg = await P.open();
    S.tree.admin_guard = ownerGuard(await pg.evaluate(() => window.T.A.getAdminDeviceId())); await P.reload(pg);
    const me = OWNER, AT = Date.now() - 60000; await P.pick(pg, me);
    let r = await push(pg, me, AT);
    const v = await pg.evaluate((n2) => localStorage.getItem('gm_relieved_seen_' + n2), me);
    ok(told(r) && v === String(AT) && !Object.keys(await tags(pg)).length && (await named(pg)).length === 1, '개인 기기 — 앞 판과 같은 자리·이름·값, 꼬리표 칸 없음', [r, v]);
    r = await push(pg, me, AT + 1, true); ok(told(r), '개인 기기 — 다시 골라도 새 교대는 알린다', r);
    await logout(P, pg);
    ok((await P.who(pg)).login && await pg.evaluate((n2) => localStorage.getItem('gm_relieved_seen_' + n2), me) === String(AT + 1), '개인 기기 — 로그아웃해도 칸이 남는다');
    await pg.evaluate(() => window.T.S.sharedLearn({ app: 'tally', st: 'ok', name: 'PC8', memo: '[공용 PC]' }, { uid: 'anon1', state: 'ok', mine: true })); await sleep(500);
    const t = await tags(pg);
    ok(await pg.evaluate(() => window.T.S.isSharedPc()) && !(await named(pg)).length && Object.values(t).some((x) => x.startsWith((AT + 1) + ':')), '⑥ 공용으로 바뀌는 순간 — 꼬리표 칸으로 옮기고 이름 칸 0', [await named(pg), t]);
    await P.ctx.close();
  }

  console.log('[7] 연결 구조');
  const noCmt = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');
  const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(d + '/' + e.name) : /\.jsx?$/.test(e.name) ? [d + '/' + e.name] : []);
  const files = walk('src');
  ok(files.filter((f) => /gmSharedPc/.test(noCmt(rd(f)))).join() === 'src/sharedPc.js' && files.filter((f) => /'\[공용 PC\]'/.test(noCmt(rd(f)))).join() === 'src/sharedPc.js', '표식·판정은 sharedPc.js 한 벌');
  ok(!files.some((f) => f !== 'src/sharedPc.js' && /localStorage\.\w+\(\s*'(master_active_inspector_v1|gm_login_\w+|tallyone_me_today|tallyone_work_choice)/.test(noCmt(rd(f)))), '로그인 이름 칸을 localStorage 로 바로 읽고 쓰는 곳이 없다');
  ok(/신뢰 기기로 등록한 컴퓨터는 신뢰 기기에서도 지우십시오/.test(rd('src/data/helpData.js')), '도움말 — 전에 신뢰 기기였던 컴퓨터');
  const sdk = noCmt(rd('src/dbPassSdk.js')); ok(/startSharedLearn\(\);\s*return startDbPass\(opts\(\), isSharedPc\(\)\)/.test(sdk), '실제 앱도 출입증보다 먼저 공용 PC 손을 건다');
  const pgx = await br.newPage(); await pgx.route('**/*', (r) => r.fulfill({ contentType: 'text/html', body: '<div id="root"></div>' })); await pgx.goto(HOST); await pgx.evaluate(() => { window.__token = async () => ''; }); await pgx.addScriptTag({ content: JS });
  const v = await pgx.evaluate(() => ({ k: window.T.SK.activeInspector, w: window.T.WORK_CHOICE_KEY, ver: window.T.APP_VERSION, note: window.T.APP_NOTE, on: window.T.S.isSharedPc() }));
  ok(v.k === LOGIN[0] && v.w === LOGIN[4] && !v.on, '칸 이름이 utils·workChoice 와 같다'); ok(verGe(v.ver, '5.58-02') && (/^(?:(?:\[관리\]|5\.68|5\.69|5\.70|5\.71|5\.72|5\.74) |5\.84(?:-\d\d)? |5\.85(?:-\d\d)? )/.test(v.note) || yearNote(v.note)) && v.note.split(/[.](?:\s|$)/).filter(Boolean).length <= 2, '판 번호 · 안내 두 문장', v);
  await br.close();
  console.log(`\n${bad ? '⛔' : '✅'} 5.58-02 회사 공용 PC 연막검사 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('⛔ 연막검사 실행 실패', e); process.exit(1); });
