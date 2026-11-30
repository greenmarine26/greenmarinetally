// 시험장 구동 — 번들 폴더를 로컬 서버로 띄우고 시나리오 파일을 돌린다. 끝에 «실 DB 로 나간 쓰기 요청» 건수를 찍는다(0 이 아니면 실패).
//   쓰는 법: NODE_PATH=/opt/npm-tools/node_modules node tools/sandbox/run.cjs <번들 폴더> <시나리오.cjs>   · 환경변수 V=항차키 M=discharge|loading
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const DIR = path.resolve(process.argv[2] || '/tmp/gm_sandbox'); const OUT = process.env.SHOTS || (DIR + '/shots'); fs.mkdirSync(OUT, { recursive: true });
const srv = http.createServer((q, s) => { const f = path.join(DIR, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'page.html'); fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html; charset=utf-8' }); s.end(b); }); });
(async () => {
  await new Promise((r) => srv.listen(Number(process.env.PORT)||8765, '127.0.0.1', r));
  const px = process.env.HTTPS_PROXY ? new URL(process.env.HTTPS_PROXY) : null;
  const br = await chromium.launch({ proxy: px ? { server: px.origin, username: decodeURIComponent(px.username), password: decodeURIComponent(px.password), bypass: '127.0.0.1,localhost' } : undefined });
  const ctx = await br.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, ignoreHTTPSErrors: true });
  const p = await ctx.newPage(); const errs = []; const reqs = [];
  p.on('pageerror', (e) => errs.push(String(e).slice(0, 300))); p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 200)); });
  p.on('request', (r) => { if (r.method() !== 'GET') reqs.push(r.method() + ' ' + r.url().slice(0, 120)); });
  global.P = p; global.shot = async (n) => { await p.screenshot({ path: `${OUT}/${n}.png` }); console.log('찍음', n); };
  try { await require(path.resolve(process.argv[3]))(p, global.shot); } catch (e) { console.log('단계 실패 —', e.message.slice(0, 400)); await global.shot('실패').catch(() => {}); }
  const st = await p.evaluate(() => ({ log: window.__sbx ? window.__sbx.log.length : -1, logTop: window.__sbx ? [...new Set(window.__sbx.log.map((x) => x.path.split('/').slice(0, 2).join('/')))].slice(0, 20) : [], blocked: (window.__sbxGuard || {}).blocked, fail: window.__sbx && window.__sbx.fail, tops: window.__sbx ? Object.keys(window.__sbx.top) : [] })).catch((e) => ({ err: e.message }));
  console.log('상태', JSON.stringify(st, null, 0).slice(0, 1500)); console.log('GET 아닌 요청', reqs.length, reqs.slice(0, 5)); console.log('오류', errs.length, errs.slice(0, 8));
  await br.close(); srv.close();
  if (reqs.length) { console.log('✗ 실 DB·바깥으로 나간 쓰기 요청이 있다 — 시험장 실패'); process.exit(1); }
})();
