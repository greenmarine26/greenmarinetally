// 가르기 2단 끝까지 누르기(설계 5-3 ㉰) — 문을 비운 묶음(EMPTY=old|new)과 온전한 묶음에서 같은 차례로 자료 등록부터 마감 점검까지 눌러 메모리 DB 쓰기를 견준다. 실 DB 로 나가지 않는다.
//   쓰는 법: REF=<사본 폴더> NODE_PATH=/opt/npm-tools/node_modules node tools/sandbox/scenario_split2.cjs <온전한 묶음> <EMPTY=old 묶음> <EMPTY=new 묶음>
//   EMPTY=old 묶음은 새 화면 차례로, EMPTY=new 묶음은 옛 화면 차례로 누른다. KEY 기본 STSE_2699E. ONLY=old|new 로 한쪽만.
'use strict';
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const XLSX = require(path.resolve(__dirname, '../../node_modules/xlsx'));
const [FULL, EOLD, ENEW] = process.argv.slice(2).map((d) => path.resolve(d));
const REF = process.env.REF; if (!REF || !ENEW) throw new Error('REF 와 묶음 셋이 있어야 한다');
const KEY = process.env.KEY || 'STSE_2699E', NOW = Date.parse('2026-12-24T17:30:00+09:00'), SHOTS = process.env.SHOTS || '/tmp/split2_shots';
fs.mkdirSync(SHOTS, { recursive: true });
const tops = JSON.parse(fs.readFileSync(REF + '/tops.json', 'utf8'));
const V = JSON.parse(fs.readFileSync(`${REF}/voy/${KEY}.json`, 'utf8')), D = V.discharge;
const ck = (s) => { let t = 0; for (let i = 0; i < 10; i++) { const c = s[i]; let v = +c; if (i < 4) { v = 10; for (let k = 'A'; k < c; k = String.fromCharCode(k.charCodeAt(0) + 1)) { v++; if (v % 11 === 0) v++; } } t += v * 2 ** i; } return s + (t % 11 % 10); };
const NEWCN = ck('TSTU000001');
const cns = [...Object.values(D.ediContainers).slice(0, 2), { cn: NEWCN, iso: '22G1', bay: '26', row: '08', tier: '82', wt: 12000 }];
const edi = ["UNB+UNOA:2+TST+CASP+20261224:1700+0'", "UNH+1+BAPLIE:D:95B:UN:SMDG22'", "BGM++0+9'", "DTM+137:202612241700:203'", `TDT+20+${V.info.voy_d}+++:172:20+++XXXX:103::${V.info.vslFull || V.info.vsl}'`, "LOC+5+CNLYG:139:6'",
  ...cns.flatMap((c) => [`LOC+147+${String(+c.bay).padStart(3, '0')}${String(c.row).padStart(2, '0')}${String(c.tier).padStart(2, '0')}::5'`, `MEA+WT++KGM:${c.wt || 12000}'`, "LOC+9+CNLYG'", "LOC+11+KRPTK'", "RFF+BM:1'", `EQD+CN+${c.cn}+22G1++16+5'`, "NAD+CA+LYG:172:20'"]), "UNT+1+1'", "UNZ+1+0'"].join('\n');
const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['컨테이너번호', '선사SEAL NO', '화물구분', '규격', '도착 예정지', '부착 세관봉인번호'], ...[cns[0].cn, NEWCN].map((c, i) => [c, `TS${1000 + i}`, 'X-RAY', '22G1', '평택', ''])]), 'S');
const xls = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
const norm = (x) => { if (typeof x === 'number') return x > 1e12 ? 'T' : x; if (typeof x === 'string') return x.replace(/\d{4}-\d\d-\d\dT[\d:.]+Z?/g, 'T').replace(/\b1[6-9]\d{11}\b/g, 'T').replace(/-Sbx[0-9a-z]+/g, '-Sbx').replace(/(?<!\d)([01]?\d|2[0-3]):[0-5]\d(:[0-5]\d)?(?!\d)/g, 'T'); if (Array.isArray(x)) return x.map(norm); if (x && typeof x === 'object') return Object.fromEntries(Object.keys(x).sort().map((k) => [norm(k), norm(x[k])])); return x; };
const NOISE = /^(access_log|activity_log|presence|inspectors|push_tokens|usage|dbUsage|db_usage|diag|somi_requests)(\/|$)/;
let bad = 0; const ok = (c, m, extra) => { if (c) console.log('  ✓ ' + m); else { bad++; console.log('  ✗ ' + m + (extra === undefined ? '' : ' → ' + String(extra).slice(0, 500))); } };

async function run(br, dir, side, label) {
  const srv = http.createServer((q, s) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'page.html'); fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html; charset=utf-8' }); s.end(b); }); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR', reducedMotion: 'reduce' });
  await ctx.route((u) => u.hostname !== '127.0.0.1', async (route) => {
    const r = route.request(), u = new URL(r.url());
    if (!/firebasedatabase\.app$/.test(u.hostname) || r.method() !== 'GET') { if (r.method() !== 'GET') console.log('  (막음) 바깥', r.method(), u.hostname); return route.abort(); }
    const p = decodeURIComponent(u.pathname).replace(/^\//, '').replace(/\.json$/, '');
    const m = p.match(/^(?:archive|voyages)\/([\w-]+)$/); const f = m ? `${REF}/voy/${m[1]}.json` : /^\w+$/.test(p) ? `${REF}/${p}.json` : null;
    return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: f && fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : JSON.stringify(tops[p] === undefined ? null : tops[p]) });
  });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 300))); p.on('dialog', (d) => d.accept().catch(() => {}));
  await p.clock.setSystemTime(NOW);
  await p.addInitScript((ks) => { localStorage.setItem('gm_equip_no', '1호기'); for (const k of ks) localStorage.setItem(k, '1'); let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }, side === 'new' ? ['t1_newHome', 't1_scr_find', 't1_newXray', 't1_scr_work'] : []);
  const wait = (n) => p.waitForTimeout(n); const vis = (re) => p.locator('button:visible:enabled').filter({ hasText: re });
  const steps = []; const misses = []; let seen = 0;
  const log = async (name) => {   // 이 걸음까지의 쓰기
    const got = await p.evaluate((k) => ({ n: window.__sbx.log.length, list: window.__sbx.log.slice(k).map((x) => ({ op: x.op, path: x.path, val: x.val })) }), seen);
    seen = got.n; if (process.env.DEBUG) { await p.screenshot({ path: `${SHOTS}/${label}_${side}_${steps.length}.png` }); console.log('  [dbg]', label, side, name, (await p.locator('button:visible:enabled').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' ‖ ').slice(0, 900)); }
    seen = got.n; steps.push([name, got.list.filter((x) => !NOISE.test(x.path)).map(norm)]);
  };
  const press = async (loc, what, ms = 900) => { if (!(await loc.count())) { misses.push(what); return false; } await loc.first().evaluate((e) => e.click()); await wait(ms); return true; };
  const btn = (re, ms) => press(vis(re), String(re), ms);
  const css = (sel, ms) => press(p.locator(`${sel}:visible`), sel, ms);
  const dismiss = async () => { for (let i = 0; i < 3; i++) { const b = vis(/^\s*(시작하기|나중에|저장하기|저장|닫기)\s*$/); if (!(await p.locator('.fixed.inset-0:visible').count()) || !(await b.count())) break; await b.last().evaluate((e) => e.click()); await wait(400); } };
  const closeTop = async () => { if (await p.locator('[data-w2-close]:visible').count()) await css('[data-w2-close]'); else if (await vis(/^\s*(✕|닫기)\s*$/).count()) await btn(/^\s*(✕|닫기)\s*$/); else { await p.goBack().catch(() => {}); await wait(700); } };
  const hatch = async () => { if (await p.locator('[data-hatch-ok]:visible').count()) { const okB = p.locator('[data-hatch-ok]:visible').first(); if (await okB.isDisabled()) await css('[data-hatch-count="1"]', 300); await okB.evaluate((e) => e.click()); await wait(900); return true; } return false; };
  const tab = async (re) => { let t = p.getByRole('tab', { name: re }).filter({ visible: true }); if (!(await t.count())) t = vis(re); return press(t, '탭 ' + re, 1200); };
  const goHash = async (h) => { await p.evaluate((x) => { location.hash = x; }, h); await wait(1500); await dismiss(); };
  try {
    await p.goto(`http://127.0.0.1:${srv.address().port}/page.html?v=${KEY}&as=클로드`, { waitUntil: 'load' });
    await p.locator('input').first().waitFor({ timeout: 60000 }); await wait(1500);
    if (await vis(/클로드/).count()) await btn(/클로드/); else { await p.locator('input').first().fill('클로드'); await wait(300); await p.getByText('선택', { exact: true }).first().click().catch(() => {}); }
    await wait(600); const go = vis(/님으로 시작/); if (await go.count()) await go.last().click(); await wait(2500);
    await goHash(`#/voyage/${KEY}/discharge`);
    seen = await p.evaluate(() => window.__sbx.log.length);

    // 1) 자료 등록
    if (side === 'new') { await tab(/더보기/); await btn(/업로드/); } else await tab(/업로드/);
    await p.locator('label.drop-zone').filter({ hasText: 'EDI 파일 고르기' }).locator('input[type=file]').setInputFiles({ name: 'split.edi', mimeType: 'text/plain', buffer: Buffer.from(edi) }); await wait(2500);
    if (await vis(/추가 병합/).count()) await btn(/추가 병합/, 2500);
    await p.locator('label.drop-zone').filter({ hasText: 'X-RAY 파일 고르기' }).locator('input[type=file]').setInputFiles({ name: 'split_xray.xlsx', mimeType: 'application/vnd.ms-excel', buffer: xls }); await wait(2500);
    await log('자료 등록'); await dismiss();
    // 2) 호기 등록(작업 보고 창) — 앱이 정한 길
    if (side === 'new') await tab(/찾기/); else await tab(/양하/);
    await btn(/작업 보고/); await press(vis(/^1호기$/).last(), '1호기 등록', 1500); if (await p.locator('text=새 작업 시작').count()) await closeTop();
    await log('호기 등록'); await dismiss();
    await btn(/작업 보고/); await btn(/새 작업 시작/); await press(vis(/1호기$/).last(), '장비 1호기'); await btn(/⬇ 양하/); await btn(/시작 \+ 카톡 보고/, 2500); await log('양하 시작 보고'); await dismiss();
    await goHash('#/home'); await goHash(`#/voyage/${KEY}/discharge`); seen = await p.evaluate(() => window.__sbx.log.length);
    // 3) 장 고르기 → 확인 → 해치 → 홀드
    const chip = side === 'new' ? /^\d\d · [\s\S]*데크 [1-9]\d* · 홀드/ : /^B\d[\s\S]*남은 컨 [1-9]/, tier = /(데크|홀드) \d+개/, conf = /^(양하|선적)확인$/;
    const confirm = async () => { if (side === 'new') await css('[data-w2-go]', 1100); else await btn(conf, 1100); await p.clock.runFor(1000).catch(() => {}); await hatch(); };
    if (side === 'new') { await tab(/찾기/); await btn(/작업 (시작|이어서)/, 1500); } else { await tab(/작업 시작/); await btn(/자동 가이드/); }
    if (await vis(chip).count()) await btn(chip); if (side === 'old' && await vis(tier).count()) await btn(tier);
    await confirm(); await confirm(); await log('장 고르기·확인 두 번'); await hatch();
    if (side === 'new') await css('[data-w2-tier="hold"]'); else if (await vis(/홀드 \d+개/).count()) await btn(/홀드 \d+개/);
    await confirm(); await log('홀드 확인');
    // 4) 보류
    if (side === 'new') { if (await p.locator('[data-w2-small="hold"]:visible').count()) await css('[data-w2-small="hold"]'); else { await css('[data-w2-small="more"]'); await btn(/^보류$/); } } else await btn(/⏸ 보류/);
    await btn(/콘 잠김/); await log('보류'); await dismiss();
    // 5) 되돌리기
    if (side === 'new') { await css('[data-w2-small="undo"]'); await btn(/안 내렸다|완료 취소/, 1500); }
    else { await goHash('#/home'); await goHash(`#/voyage/${KEY}/discharge`); await tab(/양하/); await btn(/^완료 \d+$/); await css('div.cursor-pointer:has(.cn-row) button', 1500); if (await vis(/^\s*(예|확인|취소합니다|확인 취소)\s*$/).count()) await btn(/^\s*(예|확인|취소합니다|확인 취소)\s*$/); }   // 옛 가이드에는 되돌리기 단추가 없다 — 완료 목록의 ✓ 를 다시 누른다
    await log('되돌리기'); await dismiss();
    // 6) 수동 한 대
    if (side === 'new') { await css('[data-w2-title]'); await btn(/^수동으로$/); if (!(await vis(chip).count()) && await p.locator('[data-w2-small="bay"]:visible').count()) await css('[data-w2-small="bay"]'); } else { await tab(/작업 시작/); await btn(/수동 모드로 전환|✋ 수동/); }
    if (await vis(chip).count()) await btn(chip); if (await vis(tier).count()) await btn(tier);
    const inp = p.locator('input[placeholder*="4777"]:visible');
    if (await inp.count()) { const list = Object.values(D.ediContainers); for (const c of list.slice(5, 60)) { await inp.first().fill(c.cn.slice(-4)); await wait(400); if (await vis(conf).count()) break; } await btn(conf, 1100); await hatch(); } else misses.push('수동 번호 칸');
    await log('수동 한 대'); await dismiss();
    // 7) 양하 완료 보고와 선적 시작
    if (side === 'new') { await goHash('#/home'); await goHash(`#/voyage/${KEY}/discharge`); await tab(/찾기/); } else await tab(/양하/);
    await btn(/작업 보고/); if (process.env.DEBUG) console.log('  [dbg] 보고창', (await p.locator('button:visible:enabled').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' ‖ ').slice(-900)); await btn(/작업 완료|양하 완료|완료 보고/); if (await p.locator('[data-done-next-start]:visible').count()) await css('[data-done-next-start]', 2500); else await btn(/^\s*완료 보고\s*$/, 2000);
    await log('양하 완료 보고·선적 시작'); await dismiss();
    // 8) 마감 점검
    await goHash('#/home'); await goHash(`#/voyage/${KEY}/loading`); if (side === 'new') await tab(/찾기/); else await tab(/선적/);
    await btn(/마감 점검/, 1500); await log('마감 점검 열기'); await p.screenshot({ path: `${SHOTS}/${label}_${side}_close.png` }); await closeTop();
  } catch (e) { errs.push('중단 — ' + e.message.split('\n')[0]); }
  await p.screenshot({ path: `${SHOTS}/${label}_${side}_end.png` }).catch(() => {});
  await ctx.close(); srv.close();
  return { steps, misses, errs };
}

(async () => {
  const br = await chromium.launch(); const J = JSON.stringify;
  for (const [side, empty, dir] of [['new', 'old', EOLD], ['old', 'new', ENEW]]) {
    if (process.env.ONLY && process.env.ONLY !== side) continue;
    console.log(`■ ${side === 'new' ? '새' : '옛'} 화면 차례 — 온전한 묶음과 EMPTY=${empty}`);
    const a = await run(br, FULL, side, 'full'), b = await run(br, dir, side, 'empty_' + empty);
    for (const [n, w] of a.steps) console.log(`    ${n} — 쓰기 ${w.length}건 ${[...new Set(w.map((x) => x.op + ' ' + x.path.replace(KEY, '·').split('/').slice(0, 4).join('/')))].join(', ').slice(0, 200)}`);
    console.log('    못 누른 자리:', a.misses.join(' · ') || '없음');
    ok(!a.errs.length && !b.errs.length, '화면 오류·중단 없음', [...a.errs, ...b.errs].join(' | '));
    ok(J(a.misses) === J(b.misses), '못 누른 자리가 같다', `${a.misses} / ${b.misses}`);
    ok(a.steps.length === b.steps.length, '걸음 수가 같다', `${a.steps.length}/${b.steps.length}`);
    for (let i = 0; i < a.steps.length; i++) { const x = J(a.steps[i][1]), y = J((b.steps[i] || [])[1]); let k = 0; while (k < x.length && x[k] === y[k]) k++; ok(x === y, `${a.steps[i][0]} 쓰기 같음`, `${x.slice(Math.max(0, k - 120), k + 120)} ≠ ${String(y).slice(Math.max(0, k - 120), k + 120)}`); }
  }
  await br.close();
  console.log(bad ? `✗ ${bad}건` : '✓ 모두 같음'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✘', e.message); process.exit(1); });
