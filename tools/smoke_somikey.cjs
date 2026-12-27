// 폰 솜이 열쇠 바꿔 끼우기 연막 — 열려 있는 화면에 새 #k= 주소가 오면(hashchange) 새 열쇠를 쓰는지 크로뮴에서 본다. 요청은 모두 가로채 가짜로 답하고 바깥으로 나가지 않는다.
//   실행 — node tools/smoke_somikey.cjs <repoRoot>
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const CHROME = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium/chrome-linux/chrome'].find((p) => fs.existsSync(p));
const HTML = fs.readFileSync(path.join(ROOT, 'public/somi.html'), 'utf8');
const URL0 = 'https://tally.test/somi.html';
const A = 'AAAAbbbb1111', B = 'CCCCdddd2222';
let n = 0, bad = 0;
const ok = (c, m, d) => { n++; if (!c) bad++; console.log(`  ${c ? '✔' : '✘'} ${m}${!c && d !== undefined ? ' — ' + JSON.stringify(d).slice(0, 500) : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const br = await require('playwright').chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND'] });
  //  storage — 'ok' 보통 · 'block' localStorage 에 손대면 던짐 · 'ro' 읽기는 되고 쓰기만 던짐
  async function open(tail, { storage = 'ok', saved = '' } = {}) {
    const ctx = await br.newContext();
    await ctx.addInitScript(([mode, k]) => {
      if (k && !sessionStorage.getItem('__seeded')) { sessionStorage.setItem('__seeded', '1'); localStorage.setItem('somiKey', k); }
      if (mode === 'block') Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('막힘', 'SecurityError'); } });
      if (mode === 'ro') Storage.prototype.setItem = function (x) { if (this === window.localStorage) throw new DOMException('가득', 'QuotaExceededError'); };
    }, [storage, saved]);
    const P = { ctx, keys: [], errs: [], loads: 0 };
    await ctx.route('**/*', (r) => {
      const u = new URL(r.request().url());
      const m = /^\/somi_phone\/([^/]+)\//.exec(u.pathname);
      if (m) { P.keys.push(m[1]); return r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: 'null' }); }
      if (u.pathname === '/somi.html') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: HTML });
      if (/db-pass\.js$/.test(u.pathname)) return r.fulfill({ contentType: 'text/javascript', body: '' });
      return r.fulfill({ status: 404, body: '' });
    });
    const pg = await ctx.newPage(); P.pg = pg;
    //  뒤로 가기 기록 전부(브라우저가 가진 항목 그대로)
    const cdp = await ctx.newCDPSession(pg);
    P.history = async () => (await cdp.send('Page.getNavigationHistory')).entries.map((e) => e.url);
    pg.on('pageerror', (e) => P.errs.push(e.message)); pg.on('load', () => P.loads++);
    await pg.goto(URL0 + tail); await sleep(500);
    //  주소 꼬리만 바꾼다(같은 화면 — hashchange). 화면이 다시 열리면 __mark 가 사라진다
    P.hash = async (h) => { await pg.evaluate((x) => { window.__mark = 1; location.hash = x; }, h).catch(() => {}); await sleep(900); };
    P.same = () => pg.evaluate(() => window.__mark === 1);
    P.now = async () => { P.keys.length = 0; await sleep(2900); return [...new Set(P.keys)]; };
    P.url = () => pg.url();
    P.none = () => pg.locator('.none').count();
    P.stored = () => pg.evaluate(() => localStorage.getItem('somiKey'));
    return P;
  }
  const only = (a, k) => a.length === 1 && a[0] === k;

  console.log('[1] 보통 폰');
  {
    const P = await open('#k=' + A);
    ok(only(await P.now(), A) && !P.url().includes(A), '처음 열기 — 앞 열쇠로 주고받고 주소창에 열쇠가 없다', P.url());
    await P.hash('#k=' + B);
    const k = await P.now();
    ok(only(k, B), '열려 있는 화면에 새 열쇠 주소 — 새 열쇠로 바뀐다', k);
    ok(!P.url().includes(B) && !P.url().includes('#k='), '  주소창에 열쇠가 남지 않는다', P.url());
    ok(await P.stored() === B, '  기기에 새 열쇠를 기억한다', await P.stored());
    let h = await P.history(); ok(h.length >= 2 && !h.some((u) => u.includes('#k=')), '  뒤로 가기 기록에 열쇠가 남지 않는다', h);
    await P.pg.goBack(); await sleep(500); ok(!P.url().includes('#k='), '  뒤로 가도 주소에 열쇠가 없다', P.url()); await P.pg.goForward(); await sleep(500);
    let n0 = P.loads; await P.hash('#k=' + B);
    ok(await P.same() && P.loads === n0 && !P.url().includes('#k='), '같은 열쇠 — 다시 열지 않고 주소에서만 뺀다', [P.loads - n0, P.url()]);
    h = await P.history(); ok(!h.some((u) => u.includes('#k=')), '  같은 열쇠 주소가 또 온 뒤의 기록에도 열쇠가 없다', h);
    n0 = P.loads; await P.hash('#k=short'); const s1 = await P.same(); await P.hash('#/chief'); const s2 = await P.same(); await P.hash('#k=한글열쇠한글열쇠');
    ok(s1 && s2 && await P.same() && P.loads === n0 && only(await P.now(), B), '열쇠 꼴이 아닌 해시 — 다시 열지 않고 쓰던 열쇠 그대로', P.loads - n0);
    ok(!P.errs.length, '  화면 오류 없음', P.errs); await P.ctx.close();
  }
  console.log('[2] 열쇠 없이 안내만 뜬 화면');
  {
    const P = await open('');
    ok(await P.none() === 1 && !(await P.now()).length, '안내만 뜨고 아무것도 주고받지 않는다');
    await P.hash('#k=' + B);
    const k = await P.now();
    ok(await P.none() === 0 && only(k, B) && !P.url().includes('#k='), '새 열쇠 주소가 오면 솜이 화면이 열린다', [k, P.url()]);
    const h = await P.history(); ok(!h.some((u) => u.includes('#k=')), '  뒤로 가기 기록에 열쇠가 남지 않는다', h);
    ok(!P.errs.length, '  화면 오류 없음', P.errs); await P.ctx.close();
  }
  for (const [mode, what] of [['block', '저장소를 아예 못 쓰는 기기'], ['ro', '저장소에 못 적는 기기(앞 열쇠가 남아 있음)']]) {
    console.log('[3] ' + what);
    const P = await open('#k=' + A, { storage: mode, saved: mode === 'ro' ? 'OLDkey000000' : '' });
    ok(only(await P.now(), A) && !P.url().includes('#k='), '처음 열기 — 주소의 열쇠를 쓰고 주소창에 남기지 않는다', [P.url(), P.errs]);
    await P.hash('#k=' + B);
    const k = await P.now();
    ok(only(k, B) && !P.url().includes('#k='), '새 열쇠 주소 — 새 열쇠를 쓰고 주소창에 남기지 않는다', [k, P.url()]);
    ok(!P.errs.length, '  화면 오류 없음', P.errs); await P.ctx.close();
  }
  await br.close();
  console.log(`\n${bad ? '⛔' : '✅'} 폰 솜이 열쇠 연막검사 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('⛔ 연막검사 실행 실패', e); process.exit(1); });
