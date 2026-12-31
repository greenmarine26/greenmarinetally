// 5.58-01 연막검사 — 승인받은 폰의 출입 번호(Firebase 익명 uid)가 잠깐 오류·저장소 비움에 바뀌지 않는다. 실행 — node tools/smoke_uidkeep55801.cjs <repoRoot> [--repro 이면 고치기 전 재연만]
//   실소스 dbPassSdk·tallyAuth·googleOwner + 실제 firebase/auth 를 크로뮴에 올리고 네트워크는 전부 가짜로 답한다(실 Firebase·창구에 닿지 않는다).
const { verParts, curVer } = require('./verGe.cjs');   // 판 번호 견주기 한 벌
const fs = require('fs'), os = require('os'), path = require('path');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const REPRO = process.argv.includes('--repro');
const CHROME = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium/chrome-linux/chrome'].find((p) => { try { return fs.existsSync(p); } catch (e) { return false; } });
let n = 0, bad = 0;
const ok = (c, m, d) => { n++; if (!c) bad++; console.log(`  ${c ? '✔' : '✘'} ${m}${!c && d !== undefined ? ' — ' + (typeof d === 'string' ? d : JSON.stringify(d)) : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── 가짜 서버 — 계정·열쇠·창구·접속 기록 ──
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function server() {
  const S = { acc: {}, seq: 0, tk: 0, approved: new Set(), rows: [], puts: 0, denied: 0, hits: [], lookup: 'ok', token: 'ok', signup: 'ok', idp: 'ok', admit: 'ok', ttl: 3600, hold: null, secrets: new Set(), approveAll: false };
  //  실제 토큰 꼴 — 익명은 identities 가 비고 구글이 이어지면 google.com·email 이 든다
  const claim = (uid) => { const a = S.acc[uid] || {}; return a.google ? { email: a.email, email_verified: true, firebase: { identities: { 'google.com': [a.google], email: [a.email] }, sign_in_provider: 'google.com' } } : { provider_id: 'anonymous', firebase: { identities: {}, sign_in_provider: 'anonymous' } }; };
  const idTok = (uid) => { const t = `${b64({ alg: 'none' })}.${b64({ user_id: uid, sub: uid, exp: Math.floor(Date.now() / 1000) + 3600, iat: Math.floor(Date.now() / 1000), j: ++S.tk, ...claim(uid) })}.SIGSECRET${S.tk}x`; S.secrets.add(t); return t; };
  const uidOf = (t) => { try { return JSON.parse(Buffer.from(String(t).split('.')[1], 'base64url')).user_id; } catch (e) { return ''; } };
  const mk = (uid, extra) => { S.acc[uid] = { uid, refresh: `REFRESHSECRET-${uid}-${Math.random().toString(36).slice(2)}`, ...extra }; S.secrets.add(S.acc[uid].refresh); return S.acc[uid]; };
  const err = (status, message) => ({ status, body: JSON.stringify({ error: { code: status, message } }) });
  const J = (o) => ({ status: 200, body: JSON.stringify(o) });
  //  잠깐 오류 꼴 — 'net' 은 끊김, 'html' 은 200 인데 JSON 아님, '503:UNAVAILABLE' 은 그 상태·코드
  const broken = (m) => m === 'net' ? 'abort' : m === 'html' ? { status: 200, body: '<html>와이파이 로그인</html>' } : m === 'html503' ? { status: 503, body: '<html>503</html>' } : m === 'empty' ? J({ kind: 'x' }) : err(Number(m.split(':')[0]), m.split(':')[1]);
  S.handle = async (req) => {
    const u = new URL(req.url()), post = req.postData() || '';
    if (/firebasedatabase\.app$/.test(u.hostname)) {   // 잠근 규칙처럼 승인된 uid 의 토큰일 때만 받는다 · 같은 칸은 덮어쓴다
      const m = /^\/access_log\/(\d{6})\/([\w-]+)\.json$/.exec(u.pathname), uid = uidOf(u.searchParams.get('auth'));
      if (!m || req.method() !== 'PUT' || !(S.approved.has(uid) || (S.acc[uid] || {}).google)) { S.denied++; return { status: 401, body: '{"error":"Permission denied"}' }; }
      S.puts++; S.rows = S.rows.filter((r) => r.key !== m[2]); S.rows.push({ day: m[1], key: m[2], ...JSON.parse(post) }); return { status: 204, body: '' };
    }
    const kind = /accounts:lookup/.test(u.pathname) ? 'lookup' : /accounts:signUp/.test(u.pathname) ? 'signup' : /signInWithIdp/.test(u.pathname) ? 'idp' : /\/v1\/token/.test(u.pathname) ? 'token' : /\/admit$/.test(u.pathname) ? 'admit' : /claude-proxy/.test(u.hostname) ? 'guard' : 'etc';
    S.hits.push(kind);
    if (kind === 'token' && S.hold) await S.hold;
    if (kind === 'lookup') {
      if (S.lookup !== 'ok') return broken(S.lookup);
      const a = S.acc[uidOf(JSON.parse(post).idToken)];
      if (!a || a.gone) return err(400, 'USER_NOT_FOUND');
      if (a.off) return err(400, 'USER_DISABLED');
      return J({ users: [{ localId: a.uid, createdAt: '1', lastLoginAt: '1', ...(a.google ? { email: a.email, emailVerified: true, providerUserInfo: [{ providerId: 'google.com', rawId: a.google, email: a.email }] } : {}) }] });
    }
    if (kind === 'token') {
      if (S.token !== 'ok') return broken(S.token);
      const rt = new URLSearchParams(post).get('refresh_token');
      const a = Object.values(S.acc).find((x) => x.refresh === rt);
      if (!a) return err(400, 'INVALID_REFRESH_TOKEN');
      if (a.gone) return err(400, a.gone === true ? 'USER_NOT_FOUND' : a.gone);
      if (a.off) return err(400, 'USER_DISABLED');
      const t = idTok(a.uid);
      return J({ access_token: t, id_token: t, refresh_token: a.refresh, expires_in: String(S.ttl), user_id: a.uid });
    }
    if (kind === 'signup') {
      if (S.signup !== 'ok') return broken(S.signup);
      const a = mk(`anon${String(++S.seq).padStart(3, '0')}ZZZZ`, {});
      if (S.approveAll) S.approved.add(a.uid);
      return J({ localId: a.uid, idToken: idTok(a.uid), refreshToken: a.refresh, expiresIn: String(S.ttl) });
    }
    if (kind === 'idp') {
      if (S.idp !== 'ok') return broken(S.idp);
      const sub = decodeURIComponent(JSON.parse(post).postBody).match(/GIDTOKEN-(\w+)/)[1];
      const uid = `goog${sub}ZZZZ`, a = S.acc[uid] || mk(uid, { google: sub, email: `${sub}@example.test` });
      return J({ localId: uid, idToken: idTok(uid), refreshToken: a.refresh, expiresIn: String(S.ttl), providerId: 'google.com', email: a.email, federatedId: 'https://accounts.google.com/' + sub, rawUserInfo: '{}' });
    }
    if (kind === 'admit') { if (S.admit !== 'ok') return broken(S.admit); const uid = uidOf(JSON.parse(post).idToken); const a = S.acc[uid] || {}; const yes = S.approved.has(uid) || !!a.google; return J({ ok: true, admitted: yes, how: a.google ? 'owner' : 'allow', uid, why: yes ? '' : '허락 목록에 없는 기기' }); }
    if (kind === 'guard') return J({ ok: true });
    return { status: 404, body: '{}' };
  };
  return S;
}

(async () => {
  const pw = require('playwright');
  const esbuild = require(path.join(ROOT, 'node_modules/esbuild'));
  const TMP = fs.mkdtempSync(path.join(fs.existsSync('/dev/shm/hometmp') ? '/dev/shm/hometmp' : os.tmpdir(), 'uidkeep_'));
  const stub = path.join(TMP, 'firebase_stub.js');
  //  접속 기록 손 — 잠근 규칙처럼 승인된 uid 일 때만 받는다(그 밖은 permission_denied)
  fs.writeFileSync(stub, `import { initializeApp } from 'firebase/app';\nimport { FB_CONFIG } from '@root/src/fbConfig.js';\nexport const app = initializeApp(FB_CONFIG);\nexport const fbPushAccess = async (day, row) => { const r = await window.__push(day, row, window.T ? window.T.uid() : ''); if (!r) throw new Error('PERMISSION_DENIED: Permission denied'); return 'k'; };\n`);
  const out = path.join(TMP, 'b.js');
  await esbuild.build({
    entryPoints: [path.join(__dirname, 'smoke_uidkeep55801_entry.js')], bundle: true, format: 'iife', platform: 'browser', outfile: out, logLevel: 'error', loader: { '.js': 'jsx', '.png': 'dataurl' }, jsx: 'automatic', nodePaths: [path.join(ROOT, 'node_modules')],
    plugins: [{ name: 'root', setup(b) {
      b.onResolve({ filter: /^@root\// }, (a) => ({ path: path.join(ROOT, a.path.slice(6)) }));
      b.onResolve({ filter: /^\.\/firebase\.js$/ }, () => ({ path: stub }));
      b.onResolve({ filter: /^firebase\// }, (a) => a.pluginData ? null : b.resolve(a.path, { kind: a.kind, resolveDir: ROOT, pluginData: 1 }));
    } }],
  });
  const JS = fs.readFileSync(out, 'utf8');
  const br = await pw.chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND'] });   // 가로채지 못한 요청도 밖으로 나가지 못하게
  const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'content-type': 'application/json' };

  async function phone(init) {
    const S = server(), ctx = await br.newContext(), logs = [];
    await ctx.exposeBinding('__push', (_s, day, row, uid) => { if (!S.approved.has(uid) && !(S.acc[uid] || {}).google) { S.denied++; return false; } S.rows.push({ day, ...row }); return true; });
    if (init) await ctx.addInitScript(init);
    await ctx.route('**/*', async (r) => {
      const q = r.request(), h = new URL(q.url()).hostname;
      if (h === 'tally.test') return /b\.js/.test(q.url()) ? r.fulfill({ status: 200, contentType: 'text/javascript; charset=utf-8', body: JS }) : r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: '<!doctype html><meta charset="utf-8"><script src="/b.js"></script>' });
      if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: CORS });
      let a; try { a = await S.handle(q); } catch (e) { logs.push('가짜 서버 오류 ' + e.stack); a = 'abort'; }
      return a === 'abort' ? r.abort('connectionfailed') : r.fulfill({ ...a, headers: CORS }).catch(() => {});
    });
    const P = { S, ctx, logs, navs: 0 };
    //  앱 열기 — 출입증 답(ok·blocked·error)이 나올 때까지 기다린다
    P.open = async (o = {}) => {
      const pg = await ctx.newPage(); pg.on('console', (m) => logs.push(m.text())); pg.on('pageerror', (e) => logs.push('pageerror ' + e.message)); pg.on('framenavigated', () => { P.navs++; }); if (o.clock) await pg.clock.install();
      S.hits.length = 0; P.navs = 0;
      await pg.goto('https://tally.test/');
      if (!o.nowait) await Promise.race([pg.evaluate(() => window.T.boot), sleep(20000).then(() => { throw new Error('앱이 20초 안에 안 열림'); })]);
      return pg;
    };
    P.look = (pg) => pg.evaluate(() => ({ uid: window.T.uid(), st: window.T.st().state, how: window.T.st().how, why: window.T.st().why }));
    P.signups = () => S.hits.filter((x) => x === 'signup').length;
    //  IndexedDB 만 비우기(앱이 닫힌 사이)
    P.wipeIdb = async () => { const pg = await ctx.newPage(); await ctx.route('https://tally.test/blank', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: 'x' })); await pg.goto('https://tally.test/blank'); await pg.evaluate(() => new Promise((res, rej) => { const q = indexedDB.deleteDatabase('firebaseLocalStorageDb'); q.onsuccess = res; q.onerror = rej; q.onblocked = () => rej(new Error('막힘')); })); await pg.close(); };
    P.ls = async (fn, arg) => { const pg = await ctx.newPage(); await ctx.route('https://tally.test/blank', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: 'x' })); await pg.goto('https://tally.test/blank'); const v = await pg.evaluate(fn, arg); await pg.close(); return v; };
    //  승인받은 폰 — 처음 열고 승인하고 닫는다
    P.approved = async () => { const pg = await P.open(); const u = (await P.look(pg)).uid; S.approved.add(u); await pg.evaluate(() => window.T.re()); await sleep(150); await pg.close(); return u; };
    P.forgetOk = () => P.ls(() => localStorage.removeItem('dbPassOk'));
    P.close = () => ctx.close();
    return P;
  }
  const uidRows = (S) => S.rows.filter((r) => /^uid/.test(String(r.why || '')));

  if (REPRO) {
    console.log(`[재연] ${ROOT} — 승인받은 폰을 다시 열 때`);
    for (const [name, set] of [['계정 확인 503', (S) => { S.lookup = '503:UNAVAILABLE'; }], ['계정 확인 429', (S) => { S.lookup = '429:RESOURCE_EXHAUSTED'; }], ['계정 확인 끊김(신호 없음)', (S) => { S.lookup = 'net'; }], ['IndexedDB 만 비움', async (S, P) => { await P.wipeIdb(); }]]) {
      const P = await phone(); const u = await P.approved(); await set(P.S, P);
      const pg = await P.open(); let v = await P.look(pg);
      if (!v.uid) { P.S.lookup = 'ok'; await pg.evaluate(() => window.T.re()); v = await P.look(pg); v.st += '(서버가 나은 뒤 다시 물음)'; }
      console.log(`  ${name}: ${u} → ${v.uid || '(없음)'} · ${v.uid === u ? '같은 번호' : '새 번호'} · 출입증 ${v.st} ${v.why || ''}`); await P.close();
    }
    await br.close(); process.exit(0);
  }

  console.log('[1] 잠깐 오류·저장소 비움 — 같은 uid');
  for (const m of ['503:UNAVAILABLE', '429:RESOURCE_EXHAUSTED', '500:INTERNAL_ERROR', '403:PERMISSION_DENIED', '400:TOO_MANY_ATTEMPTS_TRY_LATER', 'html', 'html503', 'empty', 'net', '400:TOKEN_EXPIRED', '400:INVALID_ID_TOKEN']) {
    const P = await phone(); const u = await P.approved(); P.S.lookup = m; await P.forgetOk();
    const pg = await P.open(); const v = await P.look(pg);
    ok(v.uid === u && v.st === 'ok' && P.signups() === 0, `계정 확인 ${m} — 같은 번호로 들어온다`, { u, v, hits: P.S.hits }); await pg.close();
    P.S.lookup = 'ok'; const p2 = await P.open(); ok((await P.look(p2)).uid === u, `  나은 뒤 다시 열어도 같은 번호`); await P.close();
  }
  {
    const P = await phone(); const u = await P.approved(); await P.wipeIdb(); await P.forgetOk();
    let pg = await P.open(); let v = await P.look(pg);
    ok(v.uid === u && v.st === 'ok' && P.signups() === 0, 'IndexedDB 만 비어도 같은 번호', { u, v, hits: P.S.hits }); await pg.close();
    await P.wipeIdb(); await P.forgetOk(); P.S.lookup = '503:UNAVAILABLE';
    pg = await P.open(); v = await P.look(pg);
    ok(v.uid === u && v.st === 'ok' && P.signups() === 0, 'IndexedDB 비움 + 계정 확인 503 — 같은 번호', { u, v }); P.S.lookup = 'ok';
    //  쓰는 중에 다른 탭(앞 판)이 저장소에서 사용자를 지운 경우 — SDK 가 저장소를 보고 사용자를 놓는다
    await pg.evaluate(() => new Promise((res) => { const q = indexedDB.open('firebaseLocalStorageDb'); q.onsuccess = () => { const t = q.result.transaction('firebaseLocalStorage', 'readwrite'); t.objectStore('firebaseLocalStorage').clear(); t.oncomplete = () => { q.result.close(); res(); }; }; }));
    await sleep(1800); const gone = await pg.evaluate(() => window.T.uid()); P.S.hits.length = 0;
    await pg.evaluate(() => window.T.tok()); const back = await pg.evaluate(() => window.T.uid());
    ok(gone === '' && back === u && P.signups() === 0, '쓰는 중 저장소에서 사용자가 지워져도(앞 판 탭) 다음 토큰 청할 때 같은 번호로', { gone, back });
    ok((await P.ls(() => Object.keys(sessionStorage).length + Object.keys(localStorage).filter((k) => /^firebase:/.test(k)).length)) === 0, '되살릴 때 쓴 임시 칸이 남지 않는다'); await P.close();
  }

  console.log('[2] 열쇠가 정말 죽었을 때만 새 uid — 한 번 · 새로고침 없음');
  for (const [name, kill] of [['없는 계정', (a) => { a.gone = true; }], ['만료', (a) => { a.gone = 'TOKEN_EXPIRED'; }], ['사용 중지', (a) => { a.off = true; }], ['못 쓰는 열쇠', (a) => { a.gone = 'INVALID_REFRESH_TOKEN'; }]]) {
    for (const wipe of [false, true]) {
      const P = await phone(); const u = await P.approved(); kill(P.S.acc[u]); if (wipe) await P.wipeIdb(); await P.forgetOk();
      const pg = await P.open(); await pg.evaluate(() => window.T.tok()); const v = await P.look(pg); await sleep(600);
      ok(v.uid && v.uid !== u && v.st === 'blocked' && P.signups() === 1 && P.navs <= 1 && P.S.hits.length <= 14, `${name}${wipe ? ' + IndexedDB 비움' : ''} — 새 번호 하나(요청 ${P.S.hits.length}번 · 새로고침 0)`, { u, v, hits: P.S.hits, navs: P.navs }); await pg.close();
      const p2 = await P.open(); ok((await P.look(p2)).uid === v.uid && P.signups() === 0, '  다시 열면 그 새 번호 그대로'); await P.close();
    }
  }
  {
    const P = await phone(); const u = await P.approved(); P.S.acc[u].gone = true;   // 아직 토큰이 산 채 쓰는 중에 죽음
    P.S.ttl = 3600; const pg = await P.open({ nowait: true }); await pg.evaluate(() => window.T.boot);
    const all = await pg.evaluate(() => Promise.all([1, 2, 3, 4].map(() => window.T.tok(true).then(() => window.T.uid(), (e) => '실패 ' + e.code))));
    ok(P.signups() === 1 && new Set(all).size === 1 && all[0] !== u, '여러 곳이 한꺼번에 청해도 새 번호는 하나', { all, hits: P.S.hits }); await P.close();
  }

  {   // 죽은 열쇠 다음에 들어온 구글 계정 — 새 계정의 잠깐 오류를 «죽음»으로 읽지 않는다
    const P = await phone(); const u = await P.approved(); const pg = await P.open(); P.S.acc[u].gone = true;
    await pg.evaluate(() => window.T.auth().currentUser.getIdToken(true).catch(() => '')); const g = await pg.evaluate(() => window.T.gin('boss')); P.S.token = '503:UNAVAILABLE'; P.S.hits.length = 0;
    const why = await pg.evaluate(() => window.T.tok(true).then(() => 'ok', (e) => e.code)); ok(/503/.test(why) && (await P.look(pg)).uid === g && P.signups() === 0, '앞 계정의 죽음이 새 계정의 잠깐 오류에 옮지 않는다', { why, g }); await P.close();
  }

  console.log('[3] 되살리는 중 신호 없음·서버 오류 — 새 uid 없이 «모름», 다음에 다시');
  for (const wipe of [false, true]) for (const m of ['503:UNAVAILABLE', '429:RESOURCE_EXHAUSTED', 'net', 'html', '400:SOMETHING_NEW']) {
    const P = await phone(); P.S.ttl = 10; const u = await P.approved(); if (wipe) await P.wipeIdb(); await P.forgetOk(); P.S.token = m; P.S.lookup = m;
    const pg = await P.open(); const v = await P.look(pg);
    ok(v.st === 'error' && /^login:/.test(v.why) && P.signups() === 0 && (!v.uid || v.uid === u), `새 토큰 ${m}${wipe ? ' + IndexedDB 비움' : ''} — 모름(${v.why})`, { v, hits: P.S.hits });
    P.S.hits.length = 0; await sleep(700); const quiet = P.S.hits.length;
    P.S.token = P.S.lookup = 'ok'; P.S.ttl = 3600; await pg.evaluate(() => window.T.re()); const w = await P.look(pg);
    ok(w.uid === u && w.st === 'ok' && P.signups() === 0 && quiet <= 3, `  나으면 같은 번호로(그새 헛청 ${quiet}번)`, { u, w }); await P.close();
  }
  {
    const P = await phone(); const u = await P.approved(); P.S.acc[u].gone = true; P.S.signup = '503:UNAVAILABLE'; await P.forgetOk();
    let pg = await P.open(); let v = await P.look(pg); ok(v.st === 'error' && !v.uid, '죽은 열쇠 + 새 로그인 503 — 모름', v); await pg.close();
    P.S.signup = 'ok'; pg = await P.open(); v = await P.look(pg); P.S.approved.add(v.uid); await pg.evaluate(() => window.T.re()); await sleep(300);
    ok(P.signups() === 1 && uidRows(P.S).length === 1 && /USER_NOT_FOUND/.test(uidRows(P.S)[0].why), '  다음에 열 때 새 번호 · 까닭은 잊지 않는다', P.S.rows); await P.close();
  }

  console.log('[4] 구글에서 나가기 — 앞 계정이 되살아나지 않는다 · 거둔 폰은 그대로 막힌다');
  {
    const P = await phone(); const u = await P.approved(); let pg = await P.open(); const g = await pg.evaluate(() => window.T.gin('boss'));
    ok(g !== u && (await P.look(pg)).how === 'owner', '구글로 들어감'); await pg.close();
    ok(!(await P.ls(() => localStorage.getItem('gmAuthKeep'))), '구글로 들어가면 보관분이 없다(앞 익명 것도 버린다)');
    await P.wipeIdb(); pg = await P.open(); const w = (await P.look(pg)).uid; ok(w && w !== g && w !== u, '구글 계정은 IndexedDB 가 비면 되살리지 않는다(다시 들어가면 된다)', { w, g, u });
    await pg.evaluate(() => localStorage.removeItem('gmAuthChg')); await pg.evaluate(() => window.T.gin('boss'));
    const tabB = await P.open(); P.S.hits.length = 0;
    const r = await pg.evaluate(() => window.T.google.signOut()); let v = await P.look(pg);
    ok(r.ok && v.uid && v.uid !== g && v.uid !== u && v.st === 'blocked', '나가면 새 익명 번호 · 막힘', { r, v });
    const dump = await pg.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }));
    ok(!dump.includes(P.S.acc[g].refresh) && !dump.includes(P.S.acc[u].refresh), '저장소에 앞 계정 열쇠가 남지 않는다');
    //  나간 직후 다른 탭이 아직 구글 사용자인 채 토큰을 새로 받는다
    await tabB.evaluate(() => window.T.tok(true).catch(() => '')); await sleep(2000);
    const ub = await tabB.evaluate(() => window.T.uid()), ua = await pg.evaluate(() => window.T.uid());
    ok(ub !== g && ua !== g && ub !== u && ua !== u, '다른 탭이 늦게 움직여도 되살아나지 않는다', { ua, ub, g }); await tabB.close(); await pg.close();
    for (const [name, f] of [['다시 열기', async () => {}], ['IndexedDB 비우고 다시 열기', () => P.wipeIdb()], ['계정 확인 503 으로 다시 열기', async () => { P.S.lookup = '503:UNAVAILABLE'; }], ['새 익명 번호까지 죽은 뒤', async () => { P.S.lookup = 'ok'; Object.values(P.S.acc).forEach((a) => { if (!a.google && a.uid !== u) a.gone = true; }); }]]) {
      await f(); const p = await P.open(); v = await P.look(p); ok(v.uid !== g && v.uid !== u && v.st !== 'ok', `  ${name} — 앞 계정 아님`, { v, g, u }); await p.close();
    }
    ok(!P.S.rows.some((x) => String(x.why || '').includes(g.slice(0, 6))), '일부러 나간 것은 «번호 바뀜»으로 적지 않는다', P.S.rows); await P.close();
  }
  {   // 다른 탭이 되살리는 도중에 이 탭이 나간다
    const P = await phone(); await P.approved(); const A = await P.open(); const g = await A.evaluate(() => window.T.gin('boss')); P.S.ttl = 10;
    await A.evaluate(() => window.T.tok(true)); let go; P.S.hold = new Promise((r) => { go = r; });
    const B = await P.open({ nowait: true });
    await B.evaluate(() => { window.__p = window.T.tok().then(() => 1, () => 0); }); await sleep(300);
    const out1 = A.evaluate(() => window.T.google.signOut()); await sleep(500); go(); P.S.hold = null; await out1; await B.evaluate(() => window.__p); await sleep(2200);
    const a = await A.evaluate(() => window.T.uid()), b = await B.evaluate(() => window.T.uid());
    ok(a !== g && b !== g, '다른 탭이 열리는 도중에 나가도 되살아나지 않는다', { a, b, g }); await A.close(); await B.close();
    const C = await P.open(); ok((await P.look(C)).uid !== g, '  그 뒤 다시 열어도'); await P.close();
  }
  {   // 되살리는 바로 그 순간(IndexedDB 빈 채 새 토큰을 기다리는 중)에 보관분이 치워짐
    const P = await phone(); P.S.ttl = 10; const u = await P.approved(); await P.wipeIdb();
    let go; P.S.hold = new Promise((r) => { go = r; }); const pg = await P.open({ nowait: true }); await sleep(500);
    const keep = await P.ls(() => { const k = !!localStorage.getItem('gmAuthKeep'); localStorage.removeItem('gmAuthKeep'); return k; });
    go(); P.S.hold = null; await pg.evaluate(() => window.T.boot); const v = await P.look(pg);
    ok(keep && v.uid !== u, '되살리는 도중 보관분이 치워지면(다른 탭에서 구글로 들어감·나감) 되살리기를 버린다', { keep, v, u }); await P.close();
  }
  {   // 본 auth 로 옮기는 바로 그 순간에 나감 — 옮긴 뒤 다시 본다
    const P = await phone(() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (o) { if (window.__trap && /authUser/.test(String(o && o.fbase_key))) { const uid = o.value.uid; window.__trap = false; localStorage.removeItem('gmAuthKeep'); localStorage.setItem('gmAuthLeft', JSON.stringify({ [uid]: Date.now() })); window.__at = Date.now(); window.__iv = setInterval(() => { if (window.T && window.T.uid() === uid) window.__held = Date.now() - window.__at; }, 20); } return put.apply(this, arguments); };
      window.__trap = sessionStorage.getItem('trap') !== null || localStorage.getItem('trap') === '1';
    });
    const u = await P.approved(); await P.wipeIdb(); await P.ls(() => localStorage.setItem('trap', '1'));
    const pg = await P.open(); await sleep(600); const v = await P.look(pg), held = await pg.evaluate(() => [window.__trap, window.__held || 0]);
    ok(held[0] === false && v.uid && v.uid !== u && held[1] < 500, `본 auth 로 옮기는 순간 나가면 곧바로 비운다(${held[1]}밀리초)`, { v, u, held }); await P.close();
  }
  {
    const P = await phone(); await P.approved(); let pg = await P.open(); const g = await pg.evaluate(() => window.T.gin('boss')); await pg.evaluate(() => window.T.google.signOut());
    const g9 = await pg.evaluate(() => window.T.gin('other')); await pg.evaluate(() => window.T.google.signOut());
    const left = () => pg.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('gmAuthLeft') || '{}')));
    ok((await left()).includes(g) && (await left()).includes(g9), '나간 계정 표식이 계정마다 남는다', await left());
    //  들어가기를 눌렀다 실패 — 실제 구글 단추 손(구글 창 부품을 못 받아 실패) 과 구글 답 503
    const r = await pg.evaluate(() => Promise.race([window.T.google.signIn(), new Promise((z) => setTimeout(() => z({ ok: false, why: '시간 초과' }), 15000))]));
    P.S.idp = '503:UNAVAILABLE'; const e = await pg.evaluate(() => window.T.gin('boss').then(() => '들어감', (x) => x.code)); P.S.idp = 'ok';
    ok(!r.ok && e !== '들어감' && (await left()).includes(g), '들어가기를 눌렀다 실패·취소하면 나간 표식은 그대로', { r, e, left: await left() });
    await pg.evaluate(() => window.T.gin('boss').then(() => window.T.auth().currentUser.getIdToken())).then(() => {}); await sleep(1500); const now = await P.look(pg);
    ok(now.uid === g && now.how === 'owner' && !(await left()).includes(g) && (await left()).includes(g9), '  일부러 다시 들어오면 그 계정 표식만 지우고 그 계정으로 쓴다', { now, left: await left() }); await pg.close();
    pg = await P.open(); ok((await P.look(pg)).uid === g, '  다시 열어도 그 계정'); await P.close();
    const src = fs.readFileSync(path.join(ROOT, 'src/googleOwner.js'), 'utf8');
    ok(['linkWithPopup', 'signInWithPopup', 'signInWithCredential', 'getRedirectResult'].every((f) => new RegExp(`${f}: [^\\n]*\\.then\\(came\\),`).test(src)) && (src.match(/keepAllow\(/g) || []).length === 1, '구글로 들어온 네 길은 성공한 뒤 그 uid 표식만 지운다');
  }
  {   // 앞 검수 2 — 구글 계정이 든 보관분(옛 자료)·옛 판 탭에서 나감
    const P = await phone(); await P.approved(); let pg = await P.open(); const g = await pg.evaluate(() => window.T.gin('boss')); const js = await pg.evaluate(() => JSON.stringify({ uid: window.T.uid(), user: window.T.auth().currentUser.toJSON() })); await pg.close();
    await P.wipeIdb(); await P.ls((x) => localStorage.setItem('gmAuthKeep', x), js); P.S.signup = '503:UNAVAILABLE';
    pg = await P.open(); let v = await P.look(pg); const k = await pg.evaluate(() => localStorage.getItem('gmAuthKeep')); ok(v.uid !== g && !k, '보관분이 구글 계정이면 되살리지 않고 버린다', { v, k }); await P.close();
  }
  for (const lk of ['ok', '503:UNAVAILABLE', 'net']) {   // 2차 검수 1 — 익명 때 보관한 uid 에 앞 판 탭에서 구글이 이어졌다가 나감
    const P = await phone(); const u = await P.approved(); Object.assign(P.S.acc[u], { google: 'boss', email: 'boss@example.test' }); await P.wipeIdb(); await P.forgetOk(); P.S.lookup = lk; P.S.token = '503:UNAVAILABLE';
    const pg = await P.open(); let v = await P.look(pg); ok(v.st === 'error' && !v.uid && P.signups() === 0, `보관한 익명에 그 뒤 구글이 이어짐(계정 확인 ${lk}) — 새 토큰을 못 받으면 되살리지도 새로 만들지도 않고 모름`, v);
    P.S.token = 'ok'; await pg.evaluate(() => window.T.re()); v = await P.look(pg); const k = await pg.evaluate(() => localStorage.getItem('gmAuthKeep') || '');
    ok(v.uid !== u && v.how !== 'owner' && !k.includes(P.S.acc[u].refresh), '  새 토큰 몸통이 구글이면 버리고 주인으로 들이지 않는다', { v, u }); await P.close();
  }
  {   // 2차 검수 2 — 보관분이 구글이면 물어보지도 않고 버린다(새 토큰 창구가 죽어 있어도 새 번호로 열린다)
    const P = await phone(); await P.approved(); let pg = await P.open(); const g = await pg.evaluate(() => window.T.gin('boss')); const js = await pg.evaluate(() => JSON.stringify({ uid: window.T.uid(), user: window.T.auth().currentUser.toJSON() })); await pg.close();
    await P.wipeIdb(); await P.ls((x) => localStorage.setItem('gmAuthKeep', x), js); P.S.token = '503:UNAVAILABLE'; pg = await P.open(); const v = await P.look(pg);
    ok(v.uid && v.uid !== g && !P.S.hits.includes('token'), '보관분이 구글 계정이면 창구에 묻지 않고 버린다', { v, hits: P.S.hits }); await P.close();
  }
  {   // 2차 검수 3 — 죽음이 아닌 되살리기 실패(되살리기용 임시 저장만 막힘)
    const P = await phone(() => { const f = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (/gmRevive/.test(k) && localStorage.getItem('막음') === '1') throw new DOMException('가득', 'QuotaExceededError'); return f.call(this, k, v); }; });
    const u = await P.approved(); await P.wipeIdb(); await P.ls(() => localStorage.setItem('막음', '1'));
    let pg = await P.open(); let v = await P.look(pg); await pg.evaluate(() => window.T.tok(true)); const kp = () => P.ls(() => JSON.parse(localStorage.getItem('gmAuthKeep')).uid);
    ok(v.uid && v.uid !== u && v.st === 'blocked' && (await kp()) === u, '되살리기 실패가 죽음이 아니면 앞 판처럼 열되 앞 보관분은 덮어쓰지 않는다', { v, u, k: await kp() }); await pg.close();
    await P.wipeIdb(); await P.ls(() => localStorage.removeItem('막음')); pg = await P.open(); v = await P.look(pg); ok(v.uid === u && v.st === 'ok', '  다음에 되살릴 수 있게 되면 승인받은 그 번호', { v, u }); await pg.close();
    await P.wipeIdb(); await P.ls(() => localStorage.setItem('막음', '1')); pg = await P.open(); v = await P.look(pg); P.S.approved.add(v.uid); await pg.evaluate(() => window.T.re()); await sleep(200);
    ok((await kp()) === v.uid, '  새 번호가 승인되면 그때부터는 새 번호를 보관한다', { v, k: await kp() }); await P.close();
  }
  {   // 앞 검수 3 — 나간 뒤 늦게 온 앞 계정 토큰
    const P = await phone(); await P.approved(); const pg = await P.open(); const g = await pg.evaluate(() => window.T.gin('boss')); let go; P.S.hold = new Promise((r) => { go = r; });
    await pg.evaluate(() => { window.__a = window.T.tok(true).catch(() => ''); window.__b = window.T.auth().currentUser.getIdToken(true).catch(() => ''); }); await sleep(200);
    const o = pg.evaluate(() => window.T.google.signOut()); await sleep(400); go(); P.S.hold = null; await o; await pg.evaluate(() => Promise.all([window.__a, window.__b])); await sleep(300);
    const t = await pg.evaluate(() => [window.T.tokUid(), window.T.uid()]); ok(t[0] !== g && t[1] !== g && t[0] === t[1], '나간 뒤 늦게 온 앞 계정 토큰은 DB 요청에 싣지 않는다', { t, g });
    //  다른 탭이 되돌려 놓은 앞 계정 — 저장소에 바로 적어 흉내(귀가 먼저 듣는다)
    const js = await pg.evaluate(() => { window.__seen = []; window.__iv = setInterval(() => { const x = window.T.tokUid(); if (!window.__seen.includes(x)) window.__seen.push(x); }, 5); return 1; });
    const a = P.S.acc[g]; await pg.evaluate(([g, rt, apiKey]) => new Promise((res) => { const q = indexedDB.open('firebaseLocalStorageDb'); q.onsuccess = () => { const tx = q.result.transaction('firebaseLocalStorage', 'readwrite'), st = tx.objectStore('firebaseLocalStorage'); const all = st.getAll(); all.onsuccess = () => { const row = all.result.find((x) => /authUser/.test(x.fbase_key)); const tok = `e30.${btoa(JSON.stringify({ user_id: g, exp: Math.floor(Date.now() / 1000) + 3600 }))}.x`; row.value = { ...row.value, uid: g, isAnonymous: false, stsTokenManager: { refreshToken: rt, accessToken: tok, expirationTime: Date.now() + 3600e3 } }; st.put(row); }; tx.oncomplete = () => { q.result.close(); res(); }; }; }), [g, a.refresh]);
    await sleep(3200); const seen = await pg.evaluate(() => window.__seen), end = await pg.evaluate(() => window.T.tok().then(() => window.T.uid())); ok(js && !seen.includes(g) && end !== g, '  다른 탭이 되돌려 놓은 앞 계정 토큰도 싣지 않고 곧 내보낸다', { seen, end, g }); await P.close();
  }
  {
    const P = await phone(); const u = await P.approved(); P.S.approved.delete(u); await P.forgetOk();
    let pg = await P.open(); let v = await P.look(pg); ok(v.uid === u && v.st === 'blocked', '거둔 폰 — 같은 번호 · 막힘', v); await pg.close(); await P.wipeIdb();
    pg = await P.open(); v = await P.look(pg); ok(v.uid === u && v.st === 'blocked', '  IndexedDB 를 비워도 막힘', v); await P.close();
  }

  console.log('[5] 처음 여는 폰 · 저장소를 못 쓰는 브라우저 · 두 탭');
  {
    const P = await phone(); P.S.approveAll = true; const pg = await P.open(); const v = await P.look(pg); await sleep(300);
    ok(v.uid && v.st === 'ok' && P.signups() === 1 && uidRows(P.S).length === 0, '처음 여는 폰 — 번호 하나 · 기록 없음', { v, rows: P.S.rows }); await P.close();
  }
  for (const [name, init] of [
    ['localStorage 읽기·쓰기 모두 실패', () => { for (const f of ['getItem', 'setItem', 'removeItem']) Storage.prototype[f] = () => { throw new DOMException('막힘', 'SecurityError'); }; }],
    ['IndexedDB 못 씀', () => { Object.defineProperty(window, 'indexedDB', { get() { return undefined; } }); }],
    ['둘 다 못 씀', () => { for (const f of ['getItem', 'setItem', 'removeItem']) Storage.prototype[f] = () => { throw new DOMException('막힘', 'SecurityError'); }; Object.defineProperty(window, 'indexedDB', { get() { return undefined; } }); }],
    ['저장 공간 가득(쓰기만 실패)', () => { Storage.prototype.setItem = () => { throw new DOMException('가득', 'QuotaExceededError'); }; }],
  ]) {
    const P = await phone(init); P.S.approveAll = true; const pg = await P.open().catch((e) => null); const v = pg ? await P.look(pg) : {}; await sleep(300);
    ok(v.uid && v.st === 'ok' && P.signups() === 1 && P.navs <= 1, `${name} — 열린다`, { v, logs: P.logs.slice(-4), navs: P.navs }); await P.close();
  }
  {
    const P = await phone(() => { Object.defineProperty(window, 'indexedDB', { get() { return undefined; } }); }); const u = await P.approved(); P.S.lookup = '503:UNAVAILABLE';
    const pg = await P.open(); ok((await P.look(pg)).uid === u, 'IndexedDB 못 쓰는 브라우저도 계정 확인 503 에 같은 번호'); await P.close();
  }
  {
    const P = await phone(); P.S.approveAll = true; const [a, b] = await Promise.all([P.open(), P.open()]); await sleep(2500);
    const x = await P.look(a), y = await P.look(b); ok(x.uid && x.uid === y.uid && x.st === 'ok' && y.st === 'ok', '처음 여는 폰 두 탭 동시 — 한 번호로 모인다', { x, y });
    const k = await a.evaluate(() => localStorage.getItem('gmAuthKeep')); ok(JSON.parse(k).uid === x.uid, '  보관분도 그 번호'); await a.close(); await b.close();
    await P.wipeIdb(); const [c, d] = await Promise.all([P.open(), P.open()]); const z = [await P.look(c), await P.look(d)];
    ok(z.every((q) => q.uid === x.uid && q.st === 'ok') && P.signups() === 0, '  IndexedDB 비운 뒤 두 탭 동시 — 같은 번호', z); await P.close();
  }
  {
    const P = await phone(); const u = await P.approved(); P.S.acc[u].gone = true; await P.forgetOk(); const [a, b] = await Promise.all([P.open(), P.open()]); await sleep(2500);
    const x = await a.evaluate(() => window.T.uid()), y = await b.evaluate(() => window.T.uid()); ok(x && x === y && x !== u, '죽은 열쇠로 두 탭 동시 — 한 새 번호로 모인다', { x, y, u }); await P.close();
  }

  console.log('[6] 그래도 바뀌면 까닭 한 줄 · 열쇠 값은 찍지 않는다 · 꼴이 달라지면 앞 판처럼');
  {
    const P = await phone(); const u = await P.approved(); P.S.acc[u].gone = true; await P.forgetOk();
    let pg = await P.open(); const v = await P.look(pg); await sleep(300);
    ok(uidRows(P.S).length === 0, '승인 전에는 규칙이 안 받는다 — 이 기기에 들고 있는다');
    P.S.approved.add(v.uid); await pg.evaluate(() => window.T.re()); await sleep(400); await pg.close();
    pg = await P.open(); await pg.evaluate(() => window.T.re()); await sleep(400);
    const rows = uidRows(P.S), r = rows[0] || {};
    ok(rows.length === 1 && r.t === 'admitFail' && r.app === 'tally' && r.d && r.at > 0 && r.v === 'TallyOne 시험' && r.why.length <= 80 && /USER_NOT_FOUND/.test(r.why) && r.why.includes(u.slice(0, 7)) && r.why.includes(v.uid.slice(0, 7)), `승인 뒤 한 번만 남는다 — ${r.why}`, P.S.rows);
    const said = JSON.stringify(P.S.rows) + P.logs.join('\n'); ok(![...P.S.secrets].some((s) => said.includes(s)) && !/REFRESHSECRET|SIGSECRET/.test(said), '접속 기록·콘솔에 열쇠 값 없음'); await P.close();
  }
  {
    const P = await phone(); const u = await P.approved(); P.S.acc[u].gone = true; await P.forgetOk(); const tabs = await Promise.all([P.open(), P.open(), P.open()]); await sleep(2500);
    Object.keys(P.S.acc).forEach((x) => { if (x !== u) P.S.approved.add(x); });
    await Promise.all(tabs.map((t) => t.evaluate(() => window.T.re()))); await Promise.all(tabs.map((t) => t.evaluate(() => window.T.re()))); await sleep(600);
    ok(uidRows(P.S).length === 1, '세 탭이 한꺼번에 열려도 바뀐 까닭은 한 줄', P.S.rows); await P.close();
  }
  {   // 되살리기가 «죽음»으로 끝나기 직전에 다른 탭이 새 번호를 보관 — 그 번호로 모이고 또 만들지 않는다
    const P = await phone(); const u = await P.approved(); P.S.acc[u].gone = true; await P.forgetOk(); const u2 = await (async () => { const pg = await P.open(); const x = (await P.look(pg)).uid; await pg.close(); return x; })();
    const js = await P.ls(() => localStorage.getItem('gmAuthKeep')); await P.wipeIdb(); const dead = JSON.parse(js); dead.uid = u; dead.user.uid = u; dead.user.stsTokenManager = { refreshToken: P.S.acc[u].refresh, accessToken: null, expirationTime: 1 };
    await P.ls((x) => localStorage.setItem('gmAuthKeep', x), JSON.stringify(dead)); let go; P.S.hold = new Promise((r) => { go = r; }); const pg = await P.open({ nowait: true }); await sleep(500);
    await P.ls((x) => localStorage.setItem('gmAuthKeep', x), js); go(); P.S.hold = null; await pg.evaluate(() => window.T.boot); const v = await P.look(pg);
    ok(v.uid === u2 && P.signups() === 0, '되살리는 사이 다른 탭이 새 번호를 보관했으면 그 번호로 모인다', { v, u, u2, hits: P.S.hits }); await P.close();
  }
  for (const [name, put] of [['보관분 꼴이 달라짐', '{"uid":"anon001ZZZZ","user":{"v2":"x"}}'], ['보관분이 깨짐', '{깨진']]) {
    const P = await phone(); const u = await P.approved(); await P.wipeIdb(); await P.ls((x) => localStorage.setItem('gmAuthKeep', x), put);
    const pg = await P.open(); const v = await P.look(pg); P.S.approved.add(v.uid); await pg.evaluate(() => window.T.re()); await sleep(300);
    ok(v.uid && v.uid !== u && P.signups() === 1 && P.navs <= 1 && uidRows(P.S).length === 1, `${name} — 앞 판처럼 새 번호로 열리고 한 줄 남는다 — ${(uidRows(P.S)[0] || {}).why}`, { v, rows: P.S.rows }); await P.close();
  }

  console.log('[7] «모름»이면 스스로 다시 — 횟수 제한 · 막힘은 건드리지 않음 · 감싸기 한 겹');
  {
    const P = await phone(); P.S.ttl = 10; const u = await P.approved(); await P.forgetOk(); P.S.token = P.S.lookup = '503:UNAVAILABLE';
    const pg = await P.open({ clock: true }); const a = await P.look(pg); P.S.token = P.S.lookup = 'ok'; P.S.ttl = 3600; await pg.clock.runFor(45000); await sleep(400); const b = await P.look(pg);
    ok(a.st === 'error' && b.st === 'ok' && b.uid === u, '로그인 서버가 나으면 손대지 않아도 들어온다', { a, b }); await P.close();
  }
  {
    const P = await phone(); const u = await P.approved(); await P.forgetOk(); P.S.admit = '503:UNAVAILABLE'; const pg = await P.open({ clock: true }); const per = [];
    for (let i = 0; i < 20; i++) { const h = P.S.hits.filter((x) => x === 'admit').length; await pg.clock.runFor(60000); await sleep(60); per.push(P.S.hits.filter((x) => x === 'admit').length - h); }
    const tot = P.S.hits.filter((x) => x === 'admit').length; ok(tot >= 4 && tot <= 6 && Math.max(...per) <= 3 && per.slice(10).every((x) => x === 0), `창구 오류가 이어지면 ${tot}번까지만 묻고 멈춘다(1분에 많아야 ${Math.max(...per)}번)`, per);
    P.S.admit = 'ok'; await pg.evaluate(() => window.T.re()); ok((await P.look(pg)).st === 'ok' && (await P.look(pg)).uid === u, '  멈춘 뒤에도 물으면 들어온다'); await P.close();
  }
  {   // 2차 검수 4 — 탭 셋이 함께 «모름»이어도 창구 제한(1분 6번) 안
    const P = await phone(() => { const f = window.fetch; window.__ad = []; window.fetch = function (u, i) { if (/\/admit$/.test(String(u))) window.__ad.push(Date.now()); return f.call(window, u, i); }; });
    await P.approved(); await P.forgetOk(); P.S.admit = '503:UNAVAILABLE'; await P.ctx.clock.install(); const tabs = await Promise.all([1, 2, 3].map(() => P.open())); const at = [];
    for (let i = 0; i < 40; i++) { await P.ctx.clock.runFor(15000); await sleep(30); }
    for (const t of tabs) { const x = await t.evaluate(() => window.__ad); at.push(x.map((y) => y - x[0])); }
    ok(at.every((x) => x.length === 6 && x.every((y, i) => i < 2 || y - x[i - 2] > 61000)), '탭 하나가 어느 1분에도 두 번까지만 — 탭 셋이면 6번 안', at);
    ok(new Set(at.map((x) => Math.round(x[1] / 50))).size === 3, '탭마다 다시 묻는 때가 조금씩 다르다', at); await P.close();
  }
  {
    const P = await phone(); const u = await P.approved(); P.S.approved.delete(u); await P.forgetOk(); const pg = await P.open({ clock: true }); await pg.clock.runFor(300000); await sleep(200);
    ok((await P.look(pg)).st === 'blocked' && P.S.hits.filter((x) => x === 'admit').length === 1, '막힘이면 스스로 다시 묻지 않는다(요청서 화면이 묻는다)', P.S.hits);
    ok((await pg.evaluate(() => window.fetch.__dbPassAuth === true && window.T.wrapAgain() === false)), '출입증 감싸기 표식이 이어져 두 번 감싸지 않는다'); await P.close();
  }
  {
    const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
    const ver = (f) => JSON.parse(rd(f)).version;
    ok(ver('node_modules/firebase/package.json') === '11.10.0' && ver('node_modules/firebase/node_modules/@firebase/auth/package.json') === '1.10.8' && /11\.10\.0/.test(rd('src/authKeep.js')), 'Firebase 판이 확인한 판과 같다 — 판을 올리면 이 연막을 다시 보고 authKeep.js 주석을 고친다');
    ok(!/location\.reload|location\.replace|location\.href/.test(rd('src/authKeep.js') + rd('src/dbPassSdk.js') + rd('src/tallyAuth.js')), '새로고침으로 되살리지 않는다(무한 새로고침 길 없음)');
    ok(!!verParts(curVer(rd('src/utils.js'))) && /smoke_uidkeep55801\.cjs/.test(rd('build.sh')), '빌드에 걸려 있다');
  }
  await br.close(); fs.rmSync(TMP, { recursive: true, force: true });
  console.log(`\n${bad ? '⛔' : '✅'} 5.58-01 출입 번호 유지 연막검사 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('⛔ 연막검사 실행 실패', e); process.exit(1); });
