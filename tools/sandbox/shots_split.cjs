// 신·구 화면 나란히 찍기 — 항차 사본(REF 폴더)만으로 홈·항차·업로드·X-RAY 를 구/신, 폰(360·390)·컴(1366·1600)에서 찍고 화면 글자를 뽑는다. 실 DB 로 나가지 않는다.
//   쓰는 법: REF=<사본 폴더> KEY=<항차> NODE_PATH=/opt/npm-tools/node_modules node tools/sandbox/shots_split.cjs <시험장 번들 폴더> <사진 폴더>
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const DIR = path.resolve(process.argv[2]), OUT = path.resolve(process.argv[3]), REF = process.env.REF; if (!REF) throw new Error('REF(항차 사본 폴더)가 없다');
const KEY = process.env.KEY || 'STSE_2699E', NOW = Date.parse(process.env.NOW || '2026-12-24T17:30:00+09:00');
const SIZES = (process.env.SIZES || '360x740,390x844,1366x768,1600x900').split(',').map((s) => s.split('x').map(Number));
const SCENES = (process.env.SCENES || 'home,find,data,xray').split(','); const SIDES = (process.env.SIDES || 'old,new').split(',');
fs.mkdirSync(OUT, { recursive: true });
const tops = JSON.parse(fs.readFileSync(REF + '/tops.json', 'utf8'));
const voys = {}; for (const f of fs.readdirSync(REF + '/voy')) if (/^[A-Z]+_\w+\.json$/.test(f)) { const v = JSON.parse(fs.readFileSync(`${REF}/voy/${f}`, 'utf8')); if (v && v.info) voys[f.slice(0, -5)] = v; }
//  _live.json 이 있으면 «그때 떠 있던 항차 전부»를 홈에 올린다. 없으면 보관 항차를 쓴다.
const live = fs.existsSync(REF + '/voy/_live.json') ? JSON.parse(fs.readFileSync(REF + '/voy/_live.json', 'utf8')) : null; if (live) { for (const k of Object.keys(voys)) if (k !== KEY) delete voys[k]; Object.assign(voys, live); }
const only = process.env.VOYS ? process.env.VOYS.split(',') : null; const vmap = Object.fromEntries(Object.entries(voys).filter(([k]) => !only || only.includes(k)));
const srv = http.createServer((q, s) => { const f = path.join(DIR, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'page.html'); fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html; charset=utf-8' }); s.end(b); }); });
(async () => {
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port;
  const br = await chromium.launch(); let bad = 0;
  for (const side of SIDES) for (const [w, h] of SIZES) {
    const ctx = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
    await ctx.route((u) => u.hostname !== '127.0.0.1', async (route) => {
      const r = route.request(), u = new URL(r.url());
      if (!/firebasedatabase\.app$/.test(u.hostname) || r.method() !== 'GET') { if (r.method() !== 'GET') { bad++; console.log('✘ 바깥 쓰기', r.method(), r.url().slice(0, 100)); } return route.abort(); }
      const p = decodeURIComponent(u.pathname).replace(/^\//, '').replace(/\.json$/, '');
      const m = p.match(/^(?:archive|voyages)\/(.+)$/); const j = p === 'voyages' ? vmap : m ? voys[m[1]] || null : tops[p] === undefined ? null : tops[p];
      return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(j) });
    });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 300)));
    await p.clock.setSystemTime(NOW);
    if (side === 'new') await p.addInitScript(() => { for (const k of ['t1_newHome', 't1_scr_find', 't1_newXray', 't1_scr_work']) localStorage.setItem(k, '1'); });
    await p.goto(`http://127.0.0.1:${port}/page.html?all=1&as=클로드`, { waitUntil: 'load' });
    if (side === 'new') await p.evaluate(() => { for (const k of ['t1_newHome', 't1_scr_find', 't1_newXray', 't1_scr_work']) localStorage.setItem(k, '1'); window.dispatchEvent(new Event('t1-screen')); window.dispatchEvent(new Event('t1-newhome')); });
    const wait = (n) => p.waitForTimeout(n); const vis = (re) => p.locator('button:visible:enabled').filter({ hasText: re });
    await p.locator('input').first().waitFor({ timeout: 60000 }); await wait(1500);
    if (await vis(/클로드/).count()) await vis(/클로드/).first().click(); else { await p.locator('input').first().fill('클로드'); await wait(300); await p.getByText('선택', { exact: true }).first().click().catch(() => {}); }
    await wait(600); const go = vis(/님으로 시작/); if (await go.count()) await go.last().click(); await wait(2500);
    const close = async () => { for (let i = 0; i < 3; i++) { const b = vis(/^\s*(시작하기|닫기|나중에|확인|저장하기|저장)\s*$/); if (!(await b.count()) || !(await p.locator('.fixed.inset-0:visible').count())) break; await b.last().click().catch(() => {}); await wait(400); } };
    const out = async (n) => { const f = `${n}_${side}_${w}`; await p.screenshot({ path: `${OUT}/${f}.png` }); fs.writeFileSync(`${OUT}/${f}.txt`, await p.evaluate(() => document.body.innerText)); console.log('찍음', f, errs.length ? '오류 ' + errs.splice(0).join(' | ') : ''); };
    if (SCENES.includes('home')) { await p.evaluate(() => { location.hash = '#/home'; }); await wait(1500); await close(); await out('home'); }
    await p.evaluate(([k]) => { location.hash = `#/voyage/${k}/discharge`; }, [KEY]); await wait(2500); await close();
    if (SCENES.includes('find')) await out('find');
    const openTab = async (re, more) => { let t = p.getByRole('tab', { name: re }).filter({ visible: true }); if (!(await t.count())) t = vis(re); if (!(await t.count()) && more) { await p.locator('button:visible').filter({ hasText: /더보기/ }).last().click().catch(() => {}); await wait(500); t = vis(re); } if (await t.count()) { await t.first().click().catch((e) => console.log('못 누름', e.message.split('\n')[0])); await wait(1200); return true; } console.log('탭 없음', re); return false; };
    if (SCENES.includes('data')) { await openTab(/업로드/, true); await out('data'); }
    if (SCENES.includes('xray')) { await openTab(/X-RAY$/, true); await out('xray'); }
    await ctx.close();
  }
  await br.close(); srv.close(); console.log('바깥 쓰기', bad); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✘', e.message); process.exit(1); });
