// 작업 화면 아래 베이 칸 쏠림 연막검사 — 실제 화면(VoyagePage 묶음)을 크로미움에 띄워 배율·장·모드·칸 크기를 바꾼 뒤 그림 가운데와 칸 가운데의 차이를 잰다.
//   실행 — node tools/smoke_baycenter.cjs [저장소 루트]. 실패하면 빌드를 세운다. 자료 = tools/fixtures/kklc2610n_lastdeck.json(실항차 보관본), Firebase 는 메모리 스텁.
//   검수사 2026-12-31 «베이 화면이 우측으로 쏠림 현상이 있씁니다. 중심에 맞추어도 우측으로 갑니다» · 2026-11-09 «화면을 키우든 축소하든 베이는 중앙에서 항상 보여야 합니다».
const path = require('path'), fs = require('fs'), os = require('os'); const { execSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..')); const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'baycenter-'));
let n = 0, bad = 0; const ok = (t, c, x = '') => { n += 1; if (!c) bad += 1; console.log(`${c ? '✓' : '✗'} ${t}${c || !x ? '' : ' — ' + x}`); };
(async () => {
  const { chromium } = require('playwright');
  const FX = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/kklc2610n_lastdeck.json'), 'utf8'));
  const css = fs.readFileSync(path.join(ROOT, 'assets', fs.readdirSync(path.join(ROOT, 'assets')).find((f) => /^index-.*\.css$/.test(f))), 'utf8');
  const ent = path.join(TMP, 'e.jsx'), out = path.join(TMP, 'e.js'); const stub = './tools/stub_fbdb_mem.js';
  fs.writeFileSync(ent, [`import React from "${ROOT}/node_modules/react/index.js";`, `import { createRoot } from "${ROOT}/node_modules/react-dom/client.js";`, `import VoyagePage from "${ROOT}/src/pages/VoyagePage.jsx";`, `import { FitBox } from "${ROOT}/src/components/FitBox.jsx";`,
    `let root = null; const R = () => (root = root || createRoot(document.getElementById('root')));`,
    `window.__go = (v, key) => R().render(React.createElement(VoyagePage, { voyageKey: key, voyage: v, inspector: '연막', inspectors: [], portMisData: {}, pilotForecast: {}, onGoHome() {}, onModeChange() {}, initModeOverride: 'discharge' }));`,
    `window.__fit = (w, h, maxH, boost) => R().render(React.createElement('div', { style: { width: 375 } }, React.createElement(FitBox, { maxH, boost, className: 'fitonly' }, React.createElement('div', { style: { width: w, height: h } }))));`].join('\n'));
  execSync(`npx esbuild "${ent}" --bundle --loader:.jsx=jsx --loader:.js=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic --external:fs --external:path --external:url --alias:firebase/app=${stub} --alias:firebase/database=${stub} --alias:firebase/storage=${stub} --outfile="${out}" --log-level=error`, { cwd: ROOT, stdio: 'pipe' });
  const src = fs.readFileSync(out, 'utf8');
  //  세 장(13~15 · 29~31 · 33~35)에 남은 컨을 둔다 — 장을 오갈 수 있게
  const comp = {}; for (const [cn, r] of Object.entries(FX.discharge.completed)) if (![13, 14, 15, 29, 30, 31, 33, 34, 35].includes(parseInt((FX.discharge.ediContainers[cn] || {}).bay, 10))) comp[cn] = r;
  const voy = { key: FX.key, info: FX.info, discharge: { ediContainers: FX.discharge.ediContainers, completed: comp }, loading: { ediContainers: {}, completed: {} } };
  const br = await chromium.launch(); const errs = []; const wait = (p, ms = 450) => p.waitForTimeout(ms);
  const open = async (w, h, nu) => {
    const ctx = await br.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1024, isMobile: w < 1024 }); const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(String(e).slice(0, 200))); p.on('dialog', (d) => d.dismiss().catch(() => {}));
    await ctx.route('**/*', (r) => (r.request().url() === 'http://bay.local/' ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><html lang="ko" class="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="root"></div></body></html>` }) : r.abort()));
    await p.goto('http://bay.local/');
    await p.evaluate(([k, v, d, nu]) => {
      localStorage.setItem('gm_equip_no', '1호기'); localStorage.setItem('master_active_inspector_v1', '연막'); if (nu) localStorage.setItem('t1_scr_work', '1');
      window.global = window; window.__memdb = { voyages: { [k]: v }, ship_bay_dict_v3: { KKLC: d } }; window.__fbShipBayDict = { KKLC: d }; window.__V = v; window.__K = k;
      const T = (b) => b.textContent.replace(/\s+/g, ' ').trim();
      window.__hit = (re, sel = 'button') => { const b = [...document.querySelectorAll(sel)].find((x) => new RegExp(re).test(T(x)) && !x.disabled && x.offsetParent); if (b) b.click(); return !!b; };
      window.__hat = () => [...document.querySelectorAll('button')].filter((b) => !b.disabled && /^\(?\d\d\)?.*데크 \d+ · 홀드/.test(T(b)));
      //  두 손가락 — 실제 화면의 손짓 리스너로 넣는다(배율 0.7~2.2)
      window.__pinch = async (z) => { const el = document.querySelector('[data-bayview-bottom]'); const f = (t, g) => { const e = new Event(t, { bubbles: true, cancelable: true }); e.touches = g == null ? [] : [{ clientX: 0, clientY: 0 }, { clientX: g, clientY: 0 }]; el.dispatchEvent(e); };
        const [a, b] = z > 1 ? [40, 40 + 260 * (z - 1)] : [300, 30]; f('touchstart', a); for (let i = 1; i <= 24; i += 1) { f('touchmove', a + (b - a) * i / 24); await new Promise((r) => requestAnimationFrame(r)); } f('touchend', null); };
      window.__box = () => { const i = document.querySelector('[data-bayview-bottom] .fs-keep, .fitonly .fs-keep'); if (!i) return null; let b = i.parentElement; if (b.hasAttribute('data-fit-center')) b = b.parentElement; return b; };
      window.__met = () => { const box = window.__box(); if (!box) return null; const i = box.querySelector('.fs-keep'), r = i.getBoundingClientRect(), s = r.width / i.offsetWidth, c = (document.querySelector('[data-bayview-bottom]') || box).getBoundingClientRect(); const l = i.querySelector('[data-only-layout]');
        return { d: Math.round((r.left + i.scrollWidth * s / 2 - c.left - c.width / 2) * 10) / 10, s: Math.round(s * 1000) / 1000, w: Math.round(i.scrollWidth * s), bw: box.clientWidth, sl: Math.round(box.scrollLeft), room: box.scrollWidth - box.clientWidth, lay: l ? l.getAttribute('data-only-layout') : '', n: l ? l.children.length : 0 }; };
    }, [FX.key, voy, FX.shipDict, nu]);
    await p.addScriptTag({ content: src }); return p;
  };
  const met = (p) => p.evaluate(() => window.__met()); const J = JSON.stringify;
  const start = async (p, nu) => {
    await p.evaluate(() => window.__go(window.__V, window.__K)); await wait(p, 600); await p.evaluate(() => window.__hit('작업 시작', 'button[role=tab]')); await wait(p, 600);
    if (!nu) { await p.evaluate(() => window.__hit('^베이뷰 작업')); await wait(p); await p.evaluate(() => window.__hit('자동 가이드$')); await wait(p); await p.evaluate(() => { const b = [...document.querySelectorAll('[data-bayview-top] button')].find((x) => /^B13/.test(x.textContent.trim())); if (b) b.click(); }); await wait(p); }
    else { await p.evaluate(() => { const b = window.__hat(); if (b.length) b[0].click(); }); await wait(p, 700); }
  };
  const goBay = async (p, nu, k) => { if (nu) { if (!(await p.evaluate(() => window.__hat().length))) { await p.evaluate(() => document.querySelector('[data-bayview="view"] button:nth-child(2)').click()); await wait(p, 300); } await p.evaluate((k) => window.__hat()[k].click(), k); } else await p.evaluate((k) => document.querySelector(k ? '[data-bayview-bm-next]' : '[data-bayview-bm-prev]').click(), k); await wait(p, 700); };
  const mid = (m) => m && Math.abs(m.d) <= 3;
  for (const [w, h] of [[360, 780], [412, 915], [1366, 768]]) for (const nu of [false, true]) {
    const tag = `${w}px ${nu ? '새 화면' : '지금 화면'}`; const p = await open(w, h, nu); await start(p, nu);
    if (!nu) { await p.evaluate(() => window.__hit('^🎯 베이모드$')); await wait(p); }
    const a0 = await met(p); ok(`${tag} 처음 — 두 장 그림이 가운데(차이 ${a0 && a0.d}px)`, a0 && a0.n === 2 && mid(a0), J(a0));
    if (w >= 1024) ok(`${tag} 처음 — 1배에서는 위아래(종전 배치)`, a0.lay === 'col', J(a0));
    await p.evaluate(() => window.__pinch(2.2)); await p.evaluate(() => window.__pinch(2.2)); await wait(p); const a1 = await met(p);
    ok(`${tag} 벌림 — 가운데(${a1.d}px) · 그림 ${a1.w} > 칸 ${a1.bw}`, mid(a1) && a1.w > a1.bw * 1.2, J(a1));
    await goBay(p, nu, 1); const a2 = await met(p);
    if (w < 1024) ok(`${tag} 벌린 채 장을 바꿔도 두 장이 위아래로(옆으로 누우면 일하는 장이 오른쪽으로 밀린다)`, a2.n === 2 && a2.lay === 'col' && mid(a2), J(a2));
    else { await p.evaluate(() => window.__pinch(0.7)); await wait(p); await goBay(p, nu, 0); await goBay(p, nu, 1); const b2 = await met(p); ok(`${tag} 장 배치가 확대와 상관없이 위아래다(벌렸을 때 ${a2.lay} · 줄였을 때 ${b2.lay})`, a2.lay === 'col' && b2.lay === 'col' && mid(a2) && mid(b2), J([a2, b2])); await p.evaluate(() => window.__pinch(2.2)); await p.evaluate(() => window.__pinch(2.2)); await wait(p); }
    //  손으로 옮긴 자리 — 실적이 들어와 다시 그려져도 그대로, 배율을 바꿔도 보던 자리, 다른 장이면 가운데부터
    const h0 = await met(p); await p.evaluate(() => { window.__box().scrollLeft -= 60; }); await wait(p, 200); const h1 = await met(p);
    await p.evaluate(() => { const v = JSON.parse(JSON.stringify(window.__V)); const cn = Object.keys(v.discharge.ediContainers).find((k) => v.discharge.ediContainers[k].bay === '34' && !v.discharge.completed[k]); v.discharge.completed[cn] = { at: Date.now(), by: '다른 사람', equip: '2호기' }; window.__V = v; window.__go(v, window.__K); }); await wait(p); const h2 = await met(p);
    ok(`${tag} 확대한 채 손으로 옮긴 자리(${h1.sl})를 다른 호기 실적이 들어와도 지킨다(${h2.sl})`, h0.sl - h1.sl > 8 && Math.abs(h1.sl - Math.max(0, h0.sl - 60)) <= 2 && Math.abs(h2.sl - h1.sl) <= 2, J([h0, h1, h2]));   // 컴 1366 의 위아래 두 장은 2.2배에서도 넘침이 수십 px 라 «옮긴 만큼» 으로 본다
    await goBay(p, nu, 0); const h3 = await met(p); ok(`${tag} 다른 장으로 가면 가운데부터(${h3.d}px)`, mid(h3), J(h3));
    await p.evaluate(() => { window.__box().scrollLeft += 50; }); await wait(p, 200); await p.evaluate(() => window.__pinch(0.7)); await wait(p); const a3 = await met(p);
    ok(`${tag} 옮긴 뒤 오므리면 가운데(${a3.d}px) · 빈 쪽으로 굴러가지 않는다(${a3.room}px)`, mid(a3) && a3.sl === 0 && a3.room <= 1 && a3.w <= a3.bw + 1, J(a3));
    //  베이모드를 푼 화면(지금 화면 [해제] · 새 화면 [수동으로])
    if (nu) { await p.evaluate(() => document.querySelector('[data-bayview="view"] button:nth-child(2)').click()); await wait(p, 300); await p.evaluate(() => window.__hit('^수동으로')); } else await p.evaluate(() => window.__hit('해제$'));
    await wait(p, 700); if (nu) { await p.evaluate(() => window.__hit('^B13')); await wait(p, 700); }
    const man = await p.evaluate((nu) => (nu ? [...document.querySelectorAll('button')].some((b) => /^자동으로/.test(b.textContent.trim())) : !!document.querySelector('[data-bayview-baymode-on]')), nu);
    const c0 = await met(p); await p.evaluate(() => window.__pinch(2.2)); await p.evaluate(() => window.__pinch(2.2)); await wait(p); const c1 = await met(p);
    await p.evaluate(() => { window.__box().scrollLeft += 40; }); await wait(p, 200); await p.evaluate(() => window.__pinch(0.7)); await wait(p); const c2 = await met(p);
    ok(`${tag} 베이모드 아님 — 벌림 ${c1 && c1.d}px · 옮기고 오므림 ${c2 && c2.d}px · 빈 쪽 ${c2 && c2.room}px`, man && c0 && mid(c1) && c1.w > c1.bw && mid(c2) && c2.sl === 0 && c2.room <= 1, J([man, c0, c1, c2]));
    if (w < 1024) { await p.setViewportSize({ width: w, height: h - 260 }); await wait(p); const c3 = await met(p); await p.setViewportSize({ width: w, height: h }); await wait(p); const c4 = await met(p); ok(`${tag} 칸이 낮아졌다 돌아와도 가운데(${c3.d} · ${c4.d}px)`, mid(c3) && mid(c4), J([c3, c4])); }
    await p.context().close();
  }
  //  상자만 — 높이에 맞춰진 채 폭이 넓은 그림으로 바뀌면(칸 높이는 그대로) 새 폭의 가운데로. 수석 보드처럼 keepKey 가 없는 자리의 배율 되돌림도 본다.
  { const p = await open(375, 700, false); const F = async (...a) => { await p.evaluate((a) => window.__fit(...a), a); await wait(p, 300); return met(p); };
    await F(300, 500, 400, 2); const f1 = await F(900, 500, 400, 2); ok(`상자만 — 좁은 그림에서 넓은 그림으로(${f1.d}px)`, mid(f1) && f1.w > f1.bw, J(f1));
    await F(900, 500, 900, 1.6); const f2 = await F(900, 500, 900, 1); ok(`상자만 — 배율 1.6 → 1(${f2.d}px · 빈 쪽 ${f2.room}px)`, mid(f2) && f2.sl === 0 && f2.room <= 1, J(f2)); await p.context().close(); }
  ok('화면 오류 없음', !errs.length, errs.slice(0, 3).join(' | ')); await br.close(); try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { /* 임시 폴더 */ }
  console.log(`\n${bad ? '✗' : '✓'} 베이 칸 쏠림 연막검사 ${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✗ 베이 칸 쏠림 연막검사가 끝까지 못 돌았다 —', e.stack || e); process.exit(1); });
