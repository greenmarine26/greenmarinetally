// 옛·새 가르기 시험 — X-RAY 번호·봉인자, 업로드(EDI·X-RAY 엑셀), 다른 쪽 항차 추가를 옛·새 화면에서 눌러 메모리 DB 의 쓰기를 견준다. 실 DB 로 나가지 않는다.
//   쓰는 법: REF=<사본 폴더> NODE_PATH=/opt/npm-tools/node_modules node tools/sandbox/scenario_splitdata.cjs <시험장 번들> [바탕 번들]   (KEY 기본 TNJP_26383E)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const XLSX = require(path.resolve(__dirname, '../../node_modules/xlsx'));
const DIRS = [['고친', path.resolve(process.argv[2])]]; if (process.argv[3]) DIRS.push(['바탕', path.resolve(process.argv[3])]);
const REF = process.env.REF; if (!REF) throw new Error('REF(항차 사본 폴더)가 없다');
const KEY = process.env.KEY || 'TNJP_26383E', NOW = Date.parse('2026-12-24T17:30:00+09:00'), SHOTS = process.env.SHOTS || '/tmp/split_shots';
fs.mkdirSync(SHOTS, { recursive: true });
const tops = JSON.parse(fs.readFileSync(REF + '/tops.json', 'utf8'));
const voys = JSON.parse(fs.readFileSync(REF + '/voy/_live.json', 'utf8'));
const V = voys[KEY], D = V.discharge;

//  넣을 파일 — 그 배 EDI 의 컨 두 대 + 새 컨 한 대짜리 BAPLIE, X-RAY 엑셀 두 줄
const ck = (s) => { let t = 0; for (let i = 0; i < 10; i++) { const c = s[i]; let v = +c; if (i < 4) { v = 10; for (let k = 'A'; k < c; k = String.fromCharCode(k.charCodeAt(0) + 1)) { v++; if (v % 11 === 0) v++; } } t += v * 2 ** i; } return s + (t % 11 % 10); };
const NEWCN = ck('TSTU000001');
const cns = [...Object.values(D.ediContainers).filter((c) => !D.xrayList[c.cn]).slice(0, 2), { cn: NEWCN, iso: '22G1', bay: '26', row: '08', tier: '82', wt: 12000 }];
const edi = ["UNB+UNOA:2+TST+CASP+20261224:1700+0'", "UNH+1+BAPLIE:D:95B:UN:SMDG22'", "BGM++0+9'", "DTM+137:202612241700:203'", `TDT+20+${V.info.voy_d}+++:172:20+++XXXX:103::${V.info.vslFull}'`, "LOC+5+CNLYG:139:6'",
  ...cns.flatMap((c) => [`LOC+147+${String(+c.bay).padStart(3, '0')}${String(c.row).padStart(2, '0')}${String(c.tier).padStart(2, '0')}::5'`, `MEA+WT++KGM:${c.wt}'`, "LOC+9+CNLYG'", "LOC+11+KRPTK'", "RFF+BM:1'", `EQD+CN+${c.cn}+${/^(20|40|45|22|42|L5)/.test(c.iso) && c.iso.length === 4 ? c.iso : '22G1'}++16+5'`, "NAD+CA+LYG:172:20'"]),
  "UNT+1+1'", "UNZ+1+0'"].join('\n');
const xrayCns = [cns[0].cn, NEWCN];
const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['컨테이너번호', '선사SEAL NO', '화물구분', '규격', '도착 예정지', '부착 세관봉인번호'], ...xrayCns.map((c, i) => [c, `TS${1000 + i}`, 'X-RAY', '22G1', '평택', ''])]), 'S');
const xls = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

//  시각 값은 빼고 견준다
const norm = (x) => { if (typeof x === 'number') return x > 1e12 ? 'T' : x; if (typeof x === 'string') return x.replace(/\d{4}-\d\d-\d\dT[\d:.]+Z?/g, 'T').replace(/\b1[6-9]\d{11}\b/g, 'T').replace(/-Sbx[0-9a-z]+/g, '-Sbx'); if (Array.isArray(x)) return x.map(norm); if (x && typeof x === 'object') return Object.fromEntries(Object.keys(x).sort().map((k) => [norm(k), norm(x[k])])); return x; };
//  somi_requests 는 «자료가 비었다»를 알리는 뒤쪽 자동 요청이라 누른 것과 상관없이 때가 달라진다 — 뺀다.
const NOISE = /^(access_log|activity_log|presence|activeWork|inspectors|push_tokens|usage|dbUsage|db_usage|diag|somi_requests)/;

let bad = 0; const ok = (c, m, extra) => { if (c) console.log('  ✓ ' + m); else { bad++; console.log('  ✗ ' + m + (extra === undefined ? '' : ' → ' + String(extra).slice(0, 500))); } };

async function run(br, port, side, label) {
  const ctx = await br.newContext({ viewport: { width: 1366, height: 768 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  await ctx.route((u) => u.hostname !== '127.0.0.1', async (route) => {
    const r = route.request(), u = new URL(r.url());
    if (!/firebasedatabase\.app$/.test(u.hostname) || r.method() !== 'GET') { if (r.method() !== 'GET') { console.log('  (막음) 바깥', r.method(), u.hostname); } return route.abort(); }
    const p = decodeURIComponent(u.pathname).replace(/^\//, '').replace(/\.json$/, '');
    const m = p.match(/^(?:archive|voyages)\/(.+)$/); const j = p === 'voyages' ? voys : m ? voys[m[1]] || null : tops[p] === undefined ? null : tops[p];
    return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(j) });
  });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 300))); p.on('dialog', (d) => { console.log('  (창)', d.message().split('\n')[0]); d.accept(); });
  await p.clock.setSystemTime(NOW);
  const KEYS = ['t1_newHome', 't1_scr_find', 't1_newXray', 't1_scr_work'];
  if (side === 'new') await p.addInitScript((ks) => { for (const k of ks) localStorage.setItem(k, '1'); }, KEYS);
  await p.goto(`http://127.0.0.1:${port}/page.html?all=1&as=클로드`, { waitUntil: 'load' });
  const wait = (n) => p.waitForTimeout(n); const vis = (re) => p.locator('button:visible:enabled').filter({ hasText: re });
  await p.locator('input').first().waitFor({ timeout: 60000 }); await wait(1500);
  if (await vis(/클로드/).count()) await vis(/클로드/).first().click(); else { await p.locator('input').first().fill('클로드'); await wait(300); await p.getByText('선택', { exact: true }).first().click().catch(() => {}); }
  await wait(600); const go = vis(/님으로 시작/); if (await go.count()) await go.last().click(); await wait(2500);
  const close = async () => { for (let i = 0; i < 3; i++) { const b = vis(/^\s*(시작하기|닫기|나중에|확인|저장하기|저장)\s*$/); if (!(await b.count()) || !(await p.locator('.fixed.inset-0:visible').count())) break; await b.last().click().catch(() => {}); await wait(400); } };
  await p.evaluate(([k]) => { location.hash = `#/voyage/${k}/discharge`; }, [KEY]); await wait(2500); await close();
  const openTab = async (re) => { let t = p.getByRole('tab', { name: re }).filter({ visible: true }); if (!(await t.count())) t = vis(re); if (!(await t.count())) { await p.locator('button:visible').filter({ hasText: /더보기/ }).last().click().catch(() => {}); await wait(500); t = vis(re); } await t.first().click(); await wait(1200); };
  const mark = () => p.evaluate(() => window.__sbx.log.length);
  const since = async (n) => (await p.evaluate((k) => window.__sbx.log.slice(k).map((x) => ({ op: x.op, path: x.path, val: x.val })), n)).filter((x) => !NOISE.test(x.path)).map((x) => norm(x));
  const out = {};

  await openTab(/X-RAY$/);
  let n = await mark();
  if (side === 'old') {
    await p.locator('tbody button').filter({ hasText: /입력 ✏/ }).first().click(); await wait(300);
    await p.locator('input[placeholder="세관봉인번호"]').fill('515123'); await p.keyboard.press('Enter'); await wait(1000);
    //  봉인자 — 관리자 이름은 [체크]로 못 올린다(5.12). 손으로 이름을 넣는 길로 등록한다.
    await p.locator('[data-testid=xray-sealer-blank]').first().click(); await wait(300);
    await p.locator('[data-testid=xray-sealer-input]').fill('홍길동'); await p.keyboard.press('Enter'); await wait(1200);
  } else {
    await p.locator('[data-x2-tail]').first().click(); await wait(300); await p.keyboard.type('123'); await wait(1000);
    await p.evaluate(() => document.activeElement && document.activeElement.blur()); await wait(400);
    await p.locator('[data-x2-step="seal"]').click(); await wait(500);
    await p.locator('[data-x2-person]').click(); await wait(400);   // «봉인한 사람» 을 손으로 — 옛 화면과 같은 {sealer} 저장
    await p.locator('[data-x2-sheet=person] input[aria-label="이름 치기"]').fill('홍길동'); await p.locator('[data-x2-sheet=person]').getByText('이 이름으로').click(); await wait(400);
    await p.locator('[data-x2-seal-btn]:enabled').first().click(); await wait(1200);
  }
  out.xray = await since(n);
  if (process.env.DUMP) console.log('  X-RAY', JSON.stringify(out.xray));
  await p.screenshot({ path: `${SHOTS}/${label}_${side}_xray.png` });
  if (side === 'new') { await p.locator('[data-x2-back]').click(); await wait(800); }

  await openTab(/업로드/);
  n = await mark();
  await p.locator('label.drop-zone').filter({ hasText: 'EDI 파일 고르기' }).locator('input[type=file]').setInputFiles({ name: 'split.edi', mimeType: 'text/plain', buffer: Buffer.from(edi) }); await wait(2500);
  const merge = vis(/추가 병합/); if (await merge.count()) { await merge.first().click(); await wait(2500); }
  await p.locator('label.drop-zone').filter({ hasText: 'X-RAY 파일 고르기' }).locator('input[type=file]').setInputFiles({ name: 'split_xray.xlsx', mimeType: 'application/vnd.ms-excel', buffer: xls }); await wait(2500);
  out.upload = await since(n);
  out.status = (await p.locator('pre:visible').allInnerTexts()).join('\n');
  await p.screenshot({ path: `${SHOTS}/${label}_${side}_data.png`, fullPage: true });

  n = await mark();
  await p.locator('input[placeholder^="선적 항차 번호"]').fill(V.info.voy_l); await wait(300);
  await vis(/\+ 선적 섹션 추가/).first().click(); await wait(2000);
  out.add = await since(n);
  out.errs = errs;
  await ctx.close();
  return out;
}

(async () => {
  const br = await chromium.launch(); const R = {};
  for (const [label, DIR] of DIRS) {
    const srv = http.createServer((q, s) => { const f = path.join(DIR, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'page.html'); fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html; charset=utf-8' }); s.end(b); }); });
    await new Promise((r) => srv.listen(0, '127.0.0.1', r));
    for (const side of ['old', 'new']) { console.log(`■ ${label} ${side === 'old' ? '옛' : '새'} 화면`); R[label + side] = await run(br, srv.address().port, side, label); }
    srv.close();
  }
  await br.close();
  console.log('\n■ 견주기');
  const J = JSON.stringify;
  for (const [k, o] of Object.entries(R)) {
    ok(!o.errs.length, `${k} 화면 오류 없음`, o.errs.join(' | '));
    for (const s of ['xray', 'upload', 'add']) ok(o[s].length > 0, `${k} ${s} 쓰기 ${o[s].length}건 — ${[...new Set(o[s].map((x) => x.op + ' ' + x.path.replace(KEY, '·').split('/').slice(0, 4).join('/')))].join(', ').slice(0, 260)}`);
  }
  const pairs = [['고친old', '고친new']]; if (R['바탕old']) pairs.push(['고친old', '바탕old'], ['고친new', '바탕new']);
  for (const [a, b] of pairs) for (const s of ['xray', 'upload', 'add', 'status']) {
    const x = J(R[a][s]), y = J(R[b][s]); let i = 0; while (i < x.length && x[i] === y[i]) i++;
    ok(x === y, `${a} = ${b} · ${s}`, `${x.slice(Math.max(0, i - 150), i + 150)} ≠ ${y.slice(Math.max(0, i - 150), i + 150)}`);
  }
  console.log('업로드 상태 글:\n' + R['고친old'].status);
  console.log(bad ? `✗ ${bad}건` : '✓ 모두 같음'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✘', e.message); process.exit(1); });
