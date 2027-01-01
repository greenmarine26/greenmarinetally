// ConeOne 3.13 첫 화면 연막검사 — 크로뮴에 실제 public/cone.html 을 띄워 «보여야 할 모습»을 줄마다 본다. 바깥 요청은 모두 자료 사본으로 물린다(실 Firebase 에 닿지 않는다).
//   검수사 2026-12-24 «이번에 검수앱 전체검토에서 나온 화면들이 대부분 마음에 듭니다» · «그부분을 누르면 자료가 들어 옵니다» · «플랜이 폰화면보다 확대 되어 있는것입니다»
//   실행 — node tools/smoke_conehome313.cjs
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
let n = 0, bad = 0;
const ok = (m, c, d) => { n += 1; if (c) console.log(`  ✓ ${m}`); else { bad += 1; console.log(`  ✗ ${m}${d !== undefined ? ' — ' + JSON.stringify(d).slice(0, 500) : ''}`); } };
let pw; try { pw = require(path.join(ROOT, 'node_modules/playwright')); } catch (e) { try { pw = require('playwright'); } catch (e2) { console.log('  ✗ playwright 가 없다 — 화면을 못 재면 올리지 않는다'); process.exit(1); } }
const CHROME = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium/chrome-linux/chrome', '/opt/pw-browsers/chromium'].find((p) => { try { return fs.statSync(p).isFile(); } catch (e) { return false; } });
const FX = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/conehome313.json'), 'utf8'));
const KEY = FX.key;
//  «작업 중 어느 때» — 완료 실적의 가운데 시각까지만 남긴다
const AT = (() => { const ts = []; for (const m of ['discharge', 'loading']) for (const x of Object.values(FX.voyage[m].completed)) if (x.at) ts.push(Number(x.at)); ts.sort((a, b) => a - b); return ts[Math.floor(ts.length / 2)]; })();
function db() {
  const v = JSON.parse(JSON.stringify(FX.voyage));
  for (const m of ['discharge', 'loading']) for (const [k, x] of Object.entries(v[m].completed)) if (x.at > AT) delete v[m].completed[k];
  const w = { info: { vsl: 'BBBB', voy: '1E', pier: 'PNCT' }, discharge: { ediContainers: v.discharge.ediContainers } };
  const d = { voyages: { [KEY]: v, BBBB_1E: w }, ship_bay_dict_v3: FX.ship_bay_dict_v3 };
  return d;
}
//  03b 재현용 — 대수가 절반인 둘째 배 · 덱플랜과 LOLO 표시가 있는 RZOR 배(같은 자료 사본)
const half = (o) => Object.fromEntries(Object.entries(o || {}).filter((_, i) => i % 2 === 0));
const rows = (o) => (Array.isArray(o) ? o : Object.values(o || {}));
function db2() {
  const d = db();
  const c = JSON.parse(JSON.stringify(d.voyages[KEY])); c.info.vsl = 'CCCC';
  for (const m of ['discharge', 'loading']) { const x = c[m].ediContainers; c[m].ediContainers = Array.isArray(x) ? x.filter((_, i) => i % 2 === 0) : half(x); }
  d.voyages.CCCC_1E = c;
  const z = JSON.parse(JSON.stringify(d.voyages[KEY])); z.info.vsl = 'RZOR';
  for (const m of ['discharge', 'loading']) {
    let i = 0; for (const r of rows(z[m].ediContainers)) { r.lolo = i < 10; i += 1; }
    z[m].stowagePlan = { total: 2, decks: [{ deck: 'D', name: 'D덱', lolo: 2, dbl: 0, slots: [{ line: 1, col: 1, cn: 'TEST1234567', lolo: true, iso: '22G1', fe: 'F' }, { line: 1, col: 2, cn: 'TEST7654321', lolo: true, iso: '22G1', fe: 'F' }] }] };
  }
  d.voyages.RZOR_R1E = z;
  return d;
}
const get = (o, p) => { for (const s of p) { if (o == null || typeof o !== 'object') return null; o = o[s]; } return o === undefined ? null : o; };
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function open(browser, opt) {
  const S = Object.assign({ db: db(), loginDelay: 0, admit: 'ok', netDown: false, w: 390, h: 844, ls: { coneAllowOk: '1', cone_seen_intro: '1' }, log: [], n401: 0, bare: 0 }, opt);
  const ctx = await browser.newContext({ viewport: { width: S.w, height: S.h }, hasTouch: true, isMobile: true, timezoneId: 'Asia/Seoul', locale: 'ko-KR', serviceWorkers: 'block' });
  const json = (route, o, status = 200) => route.fulfill({ status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Expose-Headers': 'ETag', ETag: 'e1' }, body: JSON.stringify(o) });
  await ctx.route(/^https?:/, async (route) => {
    try {
      const req = route.request(), u = new URL(req.url());
      if (req.method() === 'OPTIONS') return await json(route, {});
      if (u.hostname === 'greenmarine26.github.io') {
        const f = path.join(ROOT, 'public', decodeURIComponent(u.pathname.replace('/greenmarinetally/', '')) || 'cone.html');
        if (!fs.existsSync(f)) return await route.fulfill({ status: 404, body: '' });
        const ct = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.png': 'image/png', '.json': 'application/json' }[path.extname(f)] || 'application/octet-stream';
        if (S.newVer && u.search.includes('_ck=')) return await route.fulfill({ status: 200, contentType: ct, body: "window.__CONEV='ConeOne 9.99';" });
        return await route.fulfill({ status: 200, contentType: ct, body: fs.readFileSync(f) });
      }
      if (u.hostname === 'identitytoolkit.googleapis.com' || u.hostname === 'securetoken.googleapis.com') {
        await sleep(S.loginDelay); if (S.netDown || S.authDown) return await route.abort();
        const t = 'x.' + b64({ exp: Math.floor(AT / 1000) + 86400 * 30, user_id: 'testuid01' }) + '.y';
        return await json(route, { idToken: t, id_token: t, refreshToken: 'r', refresh_token: 'r', localId: 'testuid01', user_id: 'testuid01' });
      }
      if (u.pathname.endsWith('/admit')) { if (S.netDown || S.admit === 'down') return await route.abort(); return await json(route, { ok: true, admitted: S.admit !== 'blocked', uid: 'testuid01' }); }
      if (u.hostname.endsWith('firebasedatabase.app')) {
        if (S.netDown) return await route.abort();
        const p = decodeURIComponent(u.pathname.replace(/\.json$/, '')).split('/').filter(Boolean);
        if (!u.searchParams.get('auth') && p[0] === 'voyages') S.bare += 1;
        if (S.delay && S.delay.re.test(p.join('/'))) await sleep(S.delay.ms);
        if (!u.searchParams.get('auth')) { S.n401 += 1; return await json(route, { error: 'Permission denied' }, 401); }
        if (req.method() !== 'GET') { S.log.push(p[0] + ' ' + (req.postData() || '')); return await json(route, { name: 'x' }); }
        let v = get(S.db, p);
        if (u.searchParams.get('shallow') === 'true' && v && typeof v === 'object') v = Object.fromEntries(Object.keys(v).map((k) => [k, true]));
        return await json(route, v);
      }
      return await route.abort();
    } catch (e) { try { await route.abort(); } catch (e2) { /* 닫힌 화면 */ } }
  });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e))); page.on('dialog', (d) => d.accept().catch(() => {}));
  await page.addInitScript((ls) => { try { if (!sessionStorage.getItem('__seed')) { for (const [k, v] of Object.entries(ls)) localStorage.setItem(k, v);
    localStorage.setItem('coneNotiLater', JSON.stringify({ n: 2, at: 1 }));   // 3.19: 알림 허용 안내에 이미 답한 폰 — 이 연막은 안내가 걷힌 첫 화면의 높이를 잰다(안내가 뜬 화면은 smoke_conemsg_cone 이 본다)
    sessionStorage.setItem('__seed', '1'); } } catch (e) { /* 막힌 저장 */ } }, S.ls);
  await page.clock.install({ time: AT + 100000 });
  await page.goto('https://greenmarine26.github.io/greenmarinetally/cone.html', { waitUntil: 'load' });
  return { S, ctx, page, errs };
}
const head = (p) => p.evaluate(() => document.getElementById('cxHead').innerText.replace(/\n/g, ' | '));
const cards = (p) => p.evaluate(() => [...document.querySelectorAll('.cx-card')].map((c) => { const r = c.getBoundingClientRect(); return { tag: c.tagName, cls: c.className, h: Math.round(r.height), bottom: r.bottom, l1: c.querySelector('.c1').textContent, big: c.querySelector('.c2').textContent, l3: c.querySelector('.c3').textContent, fs: parseFloat(getComputedStyle(c.querySelector('.c2')).fontSize), cut: c.querySelector('.c2').scrollWidth > c.querySelector('.c2').clientWidth + 1 }; }));
const closePlan = (p) => p.evaluate(() => { if (window.ConeCargoPlan && window.ConeCargoPlan.close) window.ConeCargoPlan.close(); });
const lum = (c) => { const m = c.match(/\d+(\.\d+)?/g).map(Number); const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };

// ── 돌려보냄 1차(02b) 재현 — 하나씩 눌러 본다
const LS = { coneAllowOk: '1', cone_seen_intro: '1' };
const last = (k) => JSON.stringify({ k, at: AT, n: 4 });
const st = (p) => p.evaluate(() => ({ key: state.voyageKey, ct: CT.key, opening: state.opening || null }));
const pick = async (p, k) => { if (!(await p.isVisible('#cx-pick'))) await p.click('#voyPickOpen'); await p.click(`.voy-item[data-vk="${k}"]`); };
const gone = (p) => p.evaluate(() => !document.querySelector('.cpv2-overlay, .cpv2-duo-empty'));
const vis = (p) => p.evaluate(() => (document.getElementById('resultArea') || {}).innerText || '');
async function ready(p) { await p.waitForFunction(() => state.voyageKey && !state.opening && CT.key === state.voyageKey && CT.at, null, { timeout: 30000 }); await sleep(600); }
async function again(browser) {
  let t, p;
  const run = async (name, f) => { try { await f(); } catch (e) { ok(name + ' — 재현이 끝까지 돈다', false, String(e && e.message || e).slice(0, 300)); } if (t) { await t.ctx.close().catch(() => {}); t = null; } };
  const go = async (opt) => { t = await open(browser, Object.assign({ db: db2(), ls: LS }, opt)); p = t.page; return p; };

  await run('① 다시 그려도 그대로', async () => {
    await go({ h: 600 }); await p.waitForSelector('.voy-item'); await pick(p, KEY); await ready(p); await closePlan(p);
    await p.click('#tCont'); await p.click('#cxNav [data-tab=cnt]'); await sleep(1500);
    await p.click('#cx-cnt .cx-detail > summary');
    await p.evaluate(() => { document.getElementById('resultArea').__mark = 1; window.scrollTo(0, 300); });
    const b = await p.evaluate(() => ({ y: scrollY, len: document.getElementById('resultArea').innerText.length, open: document.querySelector('#cx-cnt .cx-detail').open }));
    await p.evaluate(() => loadVoyageList()); await sleep(600);
    const a = await p.evaluate(() => ({ y: scrollY, mark: document.getElementById('resultArea').__mark === 1, len: document.getElementById('resultArea').innerText.length, open: document.querySelector('#cx-cnt .cx-detail').open }));
    ok('① 목록이 늦게 와도 [콘 개수] 결과·스크롤·펼침이 그대로', a.mark && a.len === b.len && b.len > 20 && a.open === b.open && b.open && b.y > 0 && Math.abs(a.y - b.y) <= 2, { b, a });
    await p.click('#cxNav [data-tab=sig]'); await p.click('#cxNav [data-tab=more]'); await p.click('#changeType'); await p.click('#cxNav [data-tab=sig]'); await p.click('#tMulti'); await p.click('#cxNav [data-tab=cnt]'); await sleep(1500);
    ok('① 선종을 바꾸면 앞 선종의 결과를 남기지 않고 다시 계산한다', await p.evaluate(() => !document.getElementById('resultArea').__mark && document.getElementById('resultArea').innerText.length > 20));
    await pick2(p, 'RZOR_R1E');
    await p.click('#cxNav [data-tab=plan]'); await p.waitForFunction(() => /덱플랜/.test((document.getElementById('resultArea') || {}).innerText || ''), null, { timeout: 15000 });
    await p.evaluate(() => loadVoyageList()); await sleep(800);
    ok('① 목록이 늦게 와도 RZOR 덱플랜이 플랜 탭에 그대로', /D덱/.test(await vis(p)) && await p.evaluate(() => !!document.getElementById('resultArea').closest('#cx-plan')), (await vis(p)).slice(0, 80));
  });

  await run('⑧ RZOR 한 줄', async () => {
    await go(); await p.waitForSelector('.voy-item'); await pick(p, 'RZOR_R1E'); await ready(p); await closePlan(p);
    const r = await p.evaluate(() => ({ line: (document.querySelector('.cx-rzor') || {}).innerText || '', ediL: state.voyages.find((v) => v.key === 'RZOR_R1E').ediL, kept: state._loloFilter.stow.kept, pickTxt: [...document.querySelectorAll('.voy-item[data-vk="RZOR_R1E"] .vi-sub')].map((e) => e.innerText).join(' / ') }));
    ok('⑧ RZOR 한 줄의 선적은 배 전체(배 고르는 판과 같은 수)', r.ediL > r.kept && r.line.includes(`선적은 전체 ${r.ediL}대`) && r.pickTxt.includes(`선적 ${r.ediL} (배 전체)`), r);
    ok('⑪ 선적·양하 자료가 다 있으면 «없습니다» 안내가 없다', !/EDI가 없습니다/.test(await p.evaluate(() => document.getElementById('cx-cnt').textContent)));
    await pick2(p, 'BBBB_1E'); await p.click('#cxNav [data-tab=cnt]'); await sleep(800);
    ok('⑪ 한쪽 자료만 있으면 안내 뒤에 «있는 자료만으로 콘 계산합니다»', /이 작업엔 선적 EDI가 없습니다\. 있는 자료만으로 콘 계산합니다\./.test(await p.evaluate(() => document.getElementById('cx-cnt').textContent)));
  });

  await run('② 여는 중에 누름', async () => {
    await go({ ls: Object.assign({ master_skin_v1: '1' }, LS), db: db2() }); await p.waitForSelector('.voy-item');
    await p.evaluate(() => { const k = 'coneShips'; localStorage.setItem(k, JSON.stringify({ XTPG: { shipType: 'container' } })); });
    t.S.delay = { re: new RegExp(KEY + '/discharge/ediContainers'), ms: 3000 };
    await pick(p, KEY); await sleep(500); await p.click('#cxNav [data-tab=cnt]'); await sleep(300);
    ok('② 여는 중에 [콘 개수] — «불러오는 중»', /불러오는 중/.test(await p.evaluate(() => document.getElementById('cx-cnt').innerText)) && !(await p.isVisible('#calcBtn')));
    await sleep(7000);
    ok('② 자료가 서면 누르지 않아도 계산한다', (await vis(p)).length > 20 && await p.evaluate(() => !document.querySelector('.cx-busy') && !!document.getElementById('resultArea').closest('#cx-cnt')) && await gone(p), (await vis(p)).slice(0, 80));
    await pick2(p, 'BBBB_1E');
    await p.click('#cxNav [data-tab=sig]'); await pick(p, KEY); await sleep(500); await p.click('#cxNav [data-tab=plan]'); await sleep(300);
    ok('② 여는 중에 [플랜] — «불러오는 중»', /불러오는 중/.test(await p.evaluate(() => document.getElementById('cx-plan').innerText)) && await gone(p));
    await p.waitForSelector('.cpv2-page', { timeout: 20000 }).catch(() => {});
    ok('② 자료가 서면 누르지 않아도 플랜을 연다', !!(await p.$('.cpv2-overlay .cpv2-page')));
    await closePlan(p); await sleep(400);
    await pick2(p, 'BBBB_1E'); await p.click('#cxNav [data-tab=sig]'); await pick(p, KEY); await sleep(500);
    await p.click('#cxNav [data-tab=plan]'); await p.click('#cxNav [data-tab=more]'); await sleep(9000);
    ok('② 다른 탭으로 갔으면 저절로 덮지 않는다', await gone(p) && await p.evaluate(() => state.tab === 'more'));
  });

  await run('③ 빨리 두 번 바꾸기', async () => {
    await go(); await p.waitForSelector('.voy-item');
    t.S.delay = { re: new RegExp(KEY + '/(discharge|loading)/ediContainers|' + KEY + '/restowList'), ms: 2500 };
    await pick(p, KEY); await sleep(400); await pick(p, 'CCCC_1E'); await sleep(12000);
    const s = await st(p), h = await head(p);
    const n = await p.evaluate(() => ({ d: state.disch.ediRows.length, want: state.voyages.find((v) => v.key === 'CCCC_1E').ediD, last: cxLast().k, cards: document.getElementById('cx-cards').innerText, vsl: CT.vsl }));
    ok('③ 마지막에 고른 배만 남는다(이름·숫자·콘 타이밍·기억)', s.key === 'CCCC_1E' && s.ct === 'CCCC_1E' && !s.opening && /^CCCC/.test(h) && n.d === n.want && n.last === 'CCCC_1E' && n.vsl === 'CCCC' && !/불러오는 중/.test(n.cards), { s, h, n: [n.d, n.want, n.last, n.vsl] });
  });

  await run('④ 이어봄', async () => {
    await go({ ls: Object.assign({ coneLastVoy: last(KEY) }, LS) }); await ready(p);
    const logs = () => t.S.log.filter((l) => /coneVoy/.test(l));
    ok('④ 저절로 연 그 한 번은 « · 이어봄»', logs().length === 1 && /· 이어봄/.test(logs()[0]) && await gone(p), logs());
    await p.evaluate(() => { window.__plan = []; window.openCargoPlanDuo = (k) => { window.__plan.push(k); return Promise.resolve(false); }; });
    await p.evaluate(() => twSwitchTo('CCCC_1E')); await ready(p);
    ok('④ 호기 화면에서 바꾼 배에는 «이어봄» 이 없다', logs().length === 2 && !/이어봄/.test(logs()[1]), logs().slice(1));
    await p.evaluate(async () => { await ensureMir(9000); await mirShipFirst('BBBB 양하 몇 대'); }); await ready(p); await sleep(1500);
    const pl = await p.evaluate(() => ({ key: state.voyageKey, plan: window.__plan }));
    ok('④ 미르로 바꾼 배 — «이어봄» 없음 · PLAN 은 앞 판처럼 뜬다', pl.key === 'BBBB_1E' && logs().length === 3 && !/이어봄/.test(logs()[2]) && pl.plan.includes('BBBB_1E'), { pl, l: logs().slice(2) });
  });

  await run('⑤ 3안 밝기', async () => {
    await go({ ls: Object.assign({ master_skin_v1: '3', master_brightness_v1: '2' }, LS) }); await p.waitForSelector('.voy-item');
    await p.click('#cxNav [data-tab=more]');
    for (const n of ['4', '1']) { await p.click(`#cxBright [data-b="${n}"]`); await sleep(2000); }
    const r = await p.evaluate(() => ({ k: localStorage.getItem('master_skin_v1'), b: localStorage.getItem('master_brightness_v1'), a: document.documentElement.getAttribute('data-skin'), note: (document.getElementById('cxBrightNote') || {}).innerText || '' }));
    ok('⑤ 3안에서 밝기를 눌러도 화면 고르기·밝기 값이 그대로이고 안내가 뜬다', r.k === '3' && r.a === '3' && r.b === '2' && /3안 큰 글자 현장/.test(r.note), r);
  });

  await run('⑥ 로그인 서버 답 없음', async () => {
    await go({ authDown: true, ls: LS }); await sleep(14000);
    let txt = await p.evaluate(() => document.body.innerText);
    ok('⑥ 토큰이 없으면 자료 요청을 보내지 않고 신호 오류로 말한다', t.S.bare === 0 && !/401/.test(txt) && await p.isVisible('#reloadVoy'), { bare: t.S.bare, txt: txt.slice(0, 160) });
    const before = t.S.bare; t.S.authDown = false;
    await p.evaluate(() => window.dispatchEvent(new Event('online'))); await p.waitForSelector('.voy-item', { timeout: 20000 }).catch(() => {});
    ok('⑥ 신호가 돌아오면 누르지 않아도 다시 받는다', (await p.$$('.voy-item')).length > 0 && t.S.bare === before);
  });

  for (const how of ['online', 'button', 'visible']) {
    await run('⑨ 신호 없이 켠 폰 ' + how, async () => {
      //  «다시 불러오기» 는 쓰던 폰(허가를 기억) — 끊김 화면이 덮지 않는다. 나머지 둘은 처음 확인하는 폰(끊김 화면 → 열림)
      await go({ netDown: true, ls: Object.assign({ coneLastVoy: last(KEY) }, LS, how === 'button' ? { tallyAccessDev: 'devtest0001', coneAllowOk: 'devtest0001' } : {}) }); await sleep(12000);
      t.S.netDown = false;
      if (how === 'online') await p.evaluate(() => window.dispatchEvent(new Event('online')));
      else if (how === 'visible') await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
      else await p.click('#reloadVoy');
      await p.waitForFunction((k) => state.voyageKey === k && !state.opening, KEY, { timeout: 30000 }).catch(() => {}); await sleep(1500);
      const h = await head(p);
      ok(`⑨ ${how === 'button' ? '[다시 불러오기]' : how === 'online' ? '신호가 돌아옴' : '화면 복귀'} — 기억한 배가 이어 열린다`, /^XTPG/.test(h) && !(await p.isVisible('#cx-pick')) && await gone(p), h);
    });
  }

  await run('⑩ 막힌 화면 → 끊김 → 신호', async () => {
    await go({ admit: 'blocked', ls: {} }); await p.waitForSelector('#coneGate[data-gate=blocked]', { timeout: 20000 });
    t.S.netDown = true; await p.evaluate(() => { document.getElementById('coneGate').remove(); }); await p.reload({ waitUntil: 'load' }); await p.waitForSelector('#coneGate[data-gate=neterr]', { timeout: 30000 });
    t.S.netDown = false; await p.evaluate(() => window.dispatchEvent(new Event('online')));
    await p.waitForSelector('#coneGate[data-gate=blocked]', { timeout: 20000 }).catch(() => {});
    ok('⑩ 신호가 돌아오면 승인 묻기가 이어진다(막힘 판정 그대로)', await p.evaluate(() => window.__coneGate.state === 'blocked'), await p.evaluate(() => window.__coneGate.state));
  });

  await run('⑭·카드 3안', async () => {
    for (const [w, h] of [[360, 740], [390, 844], [412, 915]]) {
      await go({ w, h, ls: Object.assign({ master_skin_v1: '3' }, LS) }); await p.waitForSelector('.voy-item'); await pick(p, KEY); await ready(p); await closePlan(p); await sleep(400);
      const r = await p.evaluate(() => { const r = ctCompute(), c = r.cranes[0], out = [];
        for (const n of [2, 5]) { cxDraw({ ...r, cranes: [1, 2, 3, 4, 5].slice(0, n).map((i) => ({ ...c, eq: i + '호기', stale: false })) }); const sig = document.getElementById('cx-sig');
          out.push({ n, cut: [...document.querySelectorAll('.cx-card')].flatMap((b) => [...b.querySelectorAll('span')].filter((e) => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().bottom > b.getBoundingClientRect().bottom + 1).map((e) => e.innerText)), over: sig.scrollHeight - sig.clientHeight }); }
        return out; });
      ok(`3안 ${w}×${h} — 카드 둘·다섯의 글이 안 잘린다`, r.every((x) => x.cut.length === 0), r);
      if (w === 360) ok('⑭ 360×740 3안 호기 다섯 — 굴리지 않는다', r[1].over <= 1, r[1].over);
      await t.ctx.close(); t = null;
    }
  });

  // ── 플랜 맞춤 — 1·2·3안 × 세 폭 × 세로/가로 × 양하/선적 × 돌리기, 네 모서리
  const bad4 = []; let seen = 0;
  await run('플랜 맞춤', async () => {
    for (const skin of ['1', '2', '3']) for (const [w, h] of [[390, 844], [360, 740], [412, 915]]) {
      await go({ w, h, ls: Object.assign({ master_skin_v1: skin }, LS) }); await p.waitForSelector('.voy-item'); await pick(p, KEY); await p.waitForSelector('.cpv2-page', { timeout: 30000 }); await sleep(900);
      for (const [vw, vh, tag] of [[w, h, '세로'], [h, w, '가로'], [w, h, '다시 세로']]) {
        await p.setViewportSize({ width: vw, height: vh }); await sleep(900);
        for (const mode of ['양하', '선적']) {
          await p.evaluate((m) => { const b = [...document.querySelectorAll('.cpv2-overlay button, .cpv2-duo-empty button')].find((x) => x.textContent.trim().startsWith(m)); if (b) b.click(); }, mode); await sleep(900);
          const r = await p.evaluate(() => { const g = document.querySelector('.cpv2-overlay .cpv2-page'); if (!g) return null; const q = g.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom, W: innerWidth, H: innerHeight, on: [...document.querySelectorAll('.cpv2-overlay button')].filter((x) => /양하|선적/.test(x.textContent)).map((x) => x.textContent.trim()) }; });
          seen += 1;
          if (!r || r.l < -1 || r.t < -1 || r.r > r.W + 1 || r.b > r.H + 1) bad4.push({ skin, w, h, tag, mode, r });
        }
      }
      await t.ctx.close(); t = null;
    }
  });
  ok(`플랜 맞춤 ${seen}장면 — 네 모서리가 화면 안`, seen === 54 && bad4.length === 0, bad4.slice(0, 4));
}
// ── 돌려보냄 2차(02c) 재현 — 화면만 고친 열한 가지
//  ctCompute 가 내는 (큰 글자 · 뒷말) 갈래 전부 — 소스에서 뒷말 글을 꺼내 빠진 갈래가 없는지도 본다
const BR = [['홀드콘 꽂기', '곳당 4개', 8, 'act'], ['홀드콘 확인', '받침 모름', 8, 'warn'], ['콘 없음', '20ft 는 위부터 홀드콘 꽂기', 2, 'ok'], ['콘 없음', '20ft 가 오면 홀드콘 꽂기', 8, 'ok'],
  ['데크콘 꽂기', '', 86, 'act'], ['데크콘 준비', '곧 2단 · 남은 18칸', 82, 'warn'], ['콘 없음', '윗단은 데크콘 꽂기', 82, 'ok'], ['홀드콘 빼기', '곳당 4개', 8, 'act'], ['콘 없음', '바닥 받침 없음', 2, 'ok'],
  ['콘 없음', '20ft 가 오면 홀드콘 빼기', 8, 'ok'], ['데크콘 빼기', '', 86, 'act'], ['콘 없음', '', 82, 'ok']];
//  화면 글의 대비 — 바탕은 조상에서 처음 만나는 칠(반투명은 겹쳐 셈)
const CONTRAST = `(sel) => {
  const rgb = (s) => { const m = (s.match(/[\\d.]+/g) || []).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
  const L = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const mix = (top, under) => ({ r: top.r * top.a + under.r * (1 - top.a), g: top.g * top.a + under.g * (1 - top.a), b: top.b * top.a + under.b * (1 - top.a), a: 1 });
  const bgOf = (e) => { const st = []; for (let x = e; x; x = x.parentElement) { const c = rgb(getComputedStyle(x).backgroundColor); if (c.a > 0) { st.push(c); if (c.a >= 1) break; } }
    let base = st.length && st[st.length - 1].a >= 1 ? st.pop() : rgb(getComputedStyle(document.body).backgroundColor); while (st.length) base = mix(st.pop(), base); return base; };
  const out = [];
  for (const e of document.querySelectorAll(sel)) {
    const own = [...e.childNodes].filter((c) => c.nodeType === 3 && c.textContent.trim()).map((c) => c.textContent.trim()).join(' ');
    if (!own || !e.getClientRects().length || e.closest('[hidden]') || e.disabled) continue;
    const bg = bgOf(e), fg = mix(rgb(getComputedStyle(e).color), bg), a = L(fg), z = L(bg);
    out.push({ t: own.slice(0, 24), k: String(e.className || e.tagName), r: +(((Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05)).toFixed(2)) });
  }
  return out;
}`;
const NEWTEXT = ['.cx-head, .cx-head *', '.cx-card *', '.cx-line, .cx-line *', '.cx-note, .cx-note *', '.cx-nav, .cx-nav *', '.cx-detail > summary', '.cx-route > summary', '.ct-orderbox > summary', '.cx-cap', '.cx-btnrow button', '#cxBrightNote', '.cx-busy *'].join(', ');

async function third(browser) {
  let t, p;
  const run = async (name, f) => { if (process.env.CXCASE && !name.startsWith(process.env.CXCASE)) return; try { await f(); } catch (e) { ok(name + ' — 재현이 끝까지 돈다', false, String(e && e.message || e).slice(0, 300)); } if (t) { await t.ctx.close().catch(() => {}); t = null; } };
  const go = async (opt) => { t = await open(browser, Object.assign({ db: db2(), ls: LS }, opt)); p = t.page; return p; };
  const openShip = async (opt) => { await go(Object.assign({ ls: Object.assign({ coneLastVoy: last(KEY) }, LS, (opt && opt.more) || {}) }, opt)); await ready(p); };
  const html = fs.readFileSync(path.join(ROOT, 'public/cone.html'), 'utf8');

  //  3차 검수: 줄임표는 0.1px 만 넘어도 나온다 — 글의 실제 소수점 폭과 안쪽 폭을 견준다(1px 봐주기 없음)
  await run('2c① 소수점 폭', async () => {
    for (const skin of ['1', '2', '3']) {
      await openShip({ w: 390, h: 844, more: { master_skin_v1: skin } });
      await p.click('#tCont').catch(() => {}); await sleep(300);
      for (const [w, h] of [[360, 740], [384, 832], [390, 844], [393, 852], [412, 915]]) {
        await p.setViewportSize({ width: w, height: h }); await sleep(400);
        const r = await p.evaluate(() => {
          const over = (el, node) => {
            const z = parseFloat(getComputedStyle(document.body).zoom) || 1, cs = getComputedStyle(el), o = el.style.textOverflow;
            el.style.textOverflow = 'clip';
            const g = document.createRange(); g.selectNodeContents(node || el);
            const tw = g.getBoundingClientRect().width; el.style.textOverflow = o;
            return tw - (el.getBoundingClientRect().width - (parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight)) * z);
          };
          const big = [];
          for (let i = 1; i <= 120; i += 1) big.push(i + '시간째 기록 없음');
          for (let i = 1; i <= 60; i += 1) big.push(i + '분째 기록 없음', i + '분 전 자료');
          const base = ctCompute(), c0 = base.cranes[0], bad = { c2: [], c1: [], c3: [] };
          let seen = 0;
          for (const n of [2, 5]) {
            cxDraw({ ...base, finished: false, cranes: Array.from({ length: n }, (_, k) => ({ ...c0, eq: (k + 1) + '호기', bay: 39, bays: [39, 41], at: Date.now() - 45 * 60000, stale: false })) });
            const cc = document.getElementById('cx-cards'), cards = [...cc.querySelectorAll('.cx-card')];
            for (let i = 0; i < big.length; i += n) {
              cards.forEach((b, k) => { b.querySelector('.c2').textContent = big[(i + k) % big.length]; });
              cxFit(cc);
              cards.forEach((b) => {
                const c1 = b.querySelector('.c1'), c2 = b.querySelector('.c2'), c3 = b.querySelector('.c3'), C = c3.getBoundingClientRect(); seen += 1;
                if (over(c2) > 0.01) bad.c2.push([n, c2.textContent, +over(c2).toFixed(2)]);
                if (over(c1) > 0.01) bad.c1.push([n, c1.textContent, +over(c1).toFixed(2)]);
                for (const e of c3.children) { const q = e.getBoundingClientRect(); if (q.right > C.right + 0.01 || q.left < C.left - 0.01) bad.c3.push([n, e.textContent]); }
              });
            }
          }
          //  머리의 배 이름(가장 넓은 네 글자까지)
          const nm = document.querySelector('#cxHead .cx-ship b'), was = nm.textContent, head = [];
          for (const t of [was, 'MMMM', 'WWWW', '배 고르기']) { nm.textContent = t; if (over(nm) > 0.01) head.push([t, +over(nm).toFixed(2)]); }
          nm.textContent = was;
          return { seen, c2: bad.c2.length, c2x: bad.c2.slice(0, 4), c1: bad.c1.length, c1x: bad.c1.slice(0, 3), c3: bad.c3.length, c3x: bad.c3.slice(0, 3), head };
        });
        ok(`2c① 소수점 폭 ${skin}안 ${w} — 큰 글자 240가지 · 첫 줄 · 셋째 줄 · 배 이름이 조금도 안 넘친다`, r.seen >= 480 && !r.c2 && !r.c1 && !r.c3 && !r.head.length, r);
      }
      //  호기 화면 큰 글자 — 같은 글을 넣어 잰다
      await p.setViewportSize({ width: 360, height: 740 }); await sleep(400);
      await p.click('#cx-cards .cx-card'); await p.waitForSelector('#ctTwin .tw-big', { timeout: 8000 }); await sleep(600);
      const tw = await p.evaluate(() => {
        const el = document.querySelector('#ctTwin .tw-big'), bad = [];
        const big = ['홀드콘 확인', '데크콘 준비', '홀드콘 꽂기', '쉬는 시간 13:00'];
        for (let i = 1; i <= 120; i += 1) big.push(i + '시간째 기록 없음');
        for (const t of big) {
          el.textContent = t;
          const z = parseFloat(getComputedStyle(document.body).zoom) || 1, g = document.createRange(); g.selectNodeContents(el.firstChild);
          const d = g.getBoundingClientRect().width - (el.getBoundingClientRect().width - 16 * z); if (d > 0.01) bad.push([t, +d.toFixed(2)]);
        }
        return { n: big.length, bad: bad.length, x: bad.slice(0, 3) };
      });
      ok(`2c① 소수점 폭 ${skin}안 호기 화면 큰 글자가 안 넘친다`, !tw.bad, tw);
      await t.ctx.close();
    }
  });

  await run('2c① 셋째 줄', async () => {
    const seg = html.slice(html.indexOf("let big='', tail='';"), html.indexOf("let big='', tail='';") + 6000);
    const lits = [...new Set([...seg.matchAll(/tail=(?:multi\?`|\(s&&s\.up\)\?'|'|`)([^'`;]+)/g)].map((m) => m[1].replace(/\$\{[^}]+\}/g, '')))];
    const have = BR.map((b) => b[1].replace(/\d+/g, ''));
    ok('2c① 소스의 뒷말 갈래를 빠짐없이 잰다', lits.length >= 8 && lits.every((s) => have.some((h) => h.includes(s.replace(/\d+/g, '')))), { lits });
    for (const skin of ['1', '2', '3']) for (const [w, h] of [[390, 844], [360, 740]]) {
      await openShip({ w, h, more: { master_skin_v1: skin } });
      await p.click('#tCont').catch(() => {}); await sleep(300);
      const r = await p.evaluate((BR) => {
        const base = ctCompute(), c0 = base.cranes[0], now = Date.now(), realRest = ctRestNow;
        const V = [];
        for (const [big, tail, tier, cls] of BR) for (const mode of ['discharge', 'loading']) for (const [age, rest] of [[14, false], [20, false], [45, false], [20, true]])
          V.push({ c: { ...c0, big, tail, tier, t1: 82, cls, mode, bay: 17, bays: [17, 19], at: now - age * 60000, stale: false }, age, rest });
        const bad = []; let seen = 0, over = 0;
        for (const n of [1, 2, 3, 4, 5, 6]) {
          for (const restOn of [false, true]) {
            window.ctRestNow = restOn ? () => ({ rest: true, until: '01:00' }) : () => ({ rest: false });
            const list = V.filter((v) => v.rest === restOn);
            for (let i = 0; i < list.length; i += n) {
              const part = list.slice(i, i + n); while (part.length < n) part.push(list[part.length % list.length]);
              cxDraw({ ...base, finished: false, cranes: part.map((v, k) => ({ ...v.c, eq: (k + 1) + '호기' })) });
              const sig = document.getElementById('cx-sig'); if (n === 5) over = Math.max(over, sig.scrollHeight - sig.clientHeight);
              [...document.querySelectorAll('.cx-card')].forEach((b, k) => {
                const v = part[k], x = cxCard(v.c, Date.now(), state.shipType), c3 = b.querySelector('.c3'), c2 = b.querySelector('.c2'), B = b.getBoundingClientRect(); seen += 1;
                const vis = c3.innerText.replace(/\s+/g, ' ');
                const need = v.age === 14 ? ['분 전', x.tail] : v.age === 20 && !restOn ? ['그때 ' + v.c.big, '눈으로 확인'] : [x.third.split(' · ').pop()];
                const cutLine = c3.scrollWidth > c3.clientWidth + 1 || c3.scrollHeight > c3.clientHeight + 1 || c2.scrollWidth > c2.clientWidth + 1;
                const out = [...b.children].some((e) => { const q = e.getBoundingClientRect(); return q.top < B.top - 0.5 || q.bottom > B.bottom + 0.5; });
                const lost = need.filter((s) => s && !vis.includes(s));
                //  줄이 눌리거나 겹치지 않는다(글 상자 높이 = 줄 높이 이상 · 위 줄 아래끝 ≤ 아래 줄 위끝)
                const kids = [...b.children].map((e) => ({ q: e.getBoundingClientRect(), h: e.offsetHeight, lh: parseFloat(getComputedStyle(e).lineHeight) }));
                const squeezed = kids.some((e, i) => e.h < Math.floor(e.lh) || (i && e.q.top < kids[i - 1].q.bottom - 0.5));
                if (cutLine || out || squeezed || lost.length) bad.push({ n, vis, lost, cutLine, out, squeezed, third: x.third });
              });
            }
          }
        }
        window.ctRestNow = realRest;
        return { seen, over, nbad: bad.length, bad: bad.slice(0, 3) };
      }, BR);
      ok(`2c① ${skin}안 ${w}×${h} — 셋째 줄이 낼 수 있는 모든 글(카드 1~6장)에 잘림 0`, r.seen > 500 && r.nbad === 0, r);
      ok(`2c① ${skin}안 ${w}×${h} — 호기 다섯은 굴리지 않는다`, r.over <= 1, r.over);
      await t.ctx.close(); t = null;
    }
  });

  await run('2c② 옛말', async () => {
    const vis = html.split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l) && !/__CONEV=/.test(l)).join('\n');
    const old = ['띠에 새로고침', '위 «콘 타이밍»', '가상 EDI(리스트', '아래에서 고르세요'].filter((s) => vis.includes(s));
    ok('2c② 화면에 나오는 글에 없어진 띠·콘 타이밍 카드·아래에서 고르기가 없다', old.length === 0, old);
  });

  await run('2c③ 콘 개수 맨 위', async () => {
    await openShip({ h: 740, more: {} }); await p.click('#tCont'); await sleep(300);
    await p.click('#cxNav [data-tab=cnt]'); await sleep(2500);
    const a = await p.evaluate(() => ({ y: scrollY, top: document.querySelector('.kpi-row').getBoundingClientRect().top, len: document.getElementById('resultArea').innerText.length }));
    ok('2c③ [콘 개수] 를 누르면 맨 위(대수·작업량)가 보인다', a.len > 20 && a.y === 0 && a.top >= 64, a);
    await p.click('#calcBtn'); await sleep(1500);
    ok('2c③ 사람이 다시 계산시키면 종전대로 결과로 내려간다', await p.evaluate(() => scrollY > 100), await p.evaluate(() => scrollY));
  });

  await run('2c④ 대비', async () => {
    const worst = []; let cnt = 0;
    //  실제로 걸리는 짝만 — 1안 밝기 1~4 · 2안(밝기 4) · 3안(밝기 정해짐)
    for (const [skin, brs] of [['1', ['1', '2', '3', '4']], ['2', ['4']], ['3', ['1']]]) {
      await openShip({ more: { master_skin_v1: skin } });
      for (const br of brs) {
        const measure = async (tag) => { await sleep(350); const r = await p.evaluate(`(${CONTRAST})(${JSON.stringify(NEWTEXT)})`); cnt += r.length; for (const x of r) if (x.r < 4.5) worst.push({ skin, br, tag, ...x }); };
        await p.evaluate((b) => { if (b === '1') document.documentElement.removeAttribute('data-bright'); else document.documentElement.setAttribute('data-bright', b); }, br);
        await p.click('#cxNav [data-tab=sig]'); await measure('신호');
        await p.evaluate(() => { const r = ctCompute(), c = r.cranes[0]; cxDraw({ ...r, cranes: ['act', 'warn', 'ok', 'keep'].map((cls, i) => ({ ...c, eq: (i + 1) + '호기', cls, at: Date.now() - (i === 3 ? 40 : 3) * 60000, stale: false })) }); });
        await measure('카드');
        await p.evaluate(() => { state.voyErr = '자료를 불러오지 못했습니다'; CT.err = '받기 실패'; render(); }); await measure('받기 실패');
        await p.evaluate(() => { state.voyErr = ''; CT.err = ''; render(); });
        await p.click('#cxNav [data-tab=cnt]'); await measure('콘 개수');
        await p.click('#cxNav [data-tab=more]'); await measure('더보기');
      }
      await t.ctx.close(); t = null;
    }
    worst.sort((a, b) => a.r - b.r);
    ok(`2c④ 새로 만든 글 ${cnt}곳 — 네 밝기 모두 대비 4.5 이상`, cnt > 200 && worst.length === 0, worst.filter((x, i) => worst.findIndex((y) => y.k === x.k && y.br === x.br) === i).map((x) => [x.br, x.skin, x.k, x.t, x.r]));
  });

  await run('2c⑤ 새 판 배너', async () => {
    for (const [w, h, skin] of [[360, 740, '3'], [360, 740, '1'], [390, 844, '1']]) {
      await go({ w, h, newVer: true, ls: Object.assign({ coneLastVoy: last(KEY), master_skin_v1: skin }, LS) }); await ready(p); await sleep(2500);
      const r = await p.evaluate(async () => {
        const base = ctCompute(), c = base.cranes[0];
        cxDraw({ ...base, cranes: [1, 2, 3, 4, 5].map((i) => ({ ...c, eq: i + '호기', stale: false })) });
        await new Promise((z) => setTimeout(z, 100));
        const bar = [...document.body.children].find((e) => /새 버전\(/.test(e.textContent) && e.style.position === 'fixed'), sig = document.getElementById('cx-sig');
        if (!bar) return { bar: false };
        const B = bar.getBoundingClientRect(), S = sig.getBoundingClientRect();
        sig.scrollTop = 99999; const cs = [...document.querySelectorAll('.cx-card')], lc = cs[cs.length - 1].getBoundingClientRect(), big = cs[cs.length - 1].querySelector('.c2').getBoundingClientRect(), c3 = cs[cs.length - 1].querySelector('.c3').getBoundingClientRect();
        const hit = document.elementFromPoint(c3.left + 5, c3.bottom - 3);
        const squeezed = cs.filter((card) => { const R = card.getBoundingClientRect(); const ks = [...card.children].map((e) => ({ q: e.getBoundingClientRect(), h: e.offsetHeight, lh: parseFloat(getComputedStyle(e).lineHeight) }));
          return ks.some((e, i) => e.h < Math.floor(e.lh) || e.q.top < R.top - 0.5 || e.q.bottom > R.bottom + 0.5 || (i && e.q.top < ks[i - 1].q.bottom - 0.5)); }).length;
        return { squeezed, bar: true, barTop: B.top, barBottom: B.bottom, navTop: document.getElementById('cxNav').getBoundingClientRect().top, sigBottom: S.bottom, last: lc.bottom, big: big.bottom, c3: c3.bottom, seen: !!(hit && hit.closest('.cx-card')) };
      });
      ok(`2c⑤ ${skin}안 ${w}×${h} — 배너가 떠 있어도 마지막 호기의 할 일이 다 보인다`, r.bar && r.sigBottom <= r.barTop + 1 && r.last <= r.barTop + 1 && r.seen && r.squeezed === 0, r);
      ok(`2c⑤ ${skin}안 ${w}×${h} — 배너는 탭 바로 위 그대로`, r.bar && Math.abs(r.barBottom - r.navTop) <= 1.5, r);
      await t.ctx.close(); t = null;
    }
  });

  await run('2c⑥ 이어 여는 동안 고르는 판', async () => {
    await go({ ls: Object.assign({ coneLastVoy: last(KEY) }, LS), delay: { re: new RegExp('^voyages$|' + KEY + '/(discharge|loading)/ediContainers'), ms: 6000 } });
    await sleep(1500); await p.click('#voyPickOpen'); await sleep(400);
    const a = await p.evaluate(() => ({ busy: /불러오는 중/.test(document.getElementById('cx-pick').innerText), n: document.querySelectorAll('#cx-pick .voy-item').length }));
    ok('2c⑥ 목록을 아직 안 받았으면 «불러오는 중» 이 함께 보인다', a.busy, a);
    await p.waitForFunction(() => document.querySelectorAll('#cx-pick .voy-item').length >= 3, null, { timeout: 25000 }).catch(() => {});
    const b = await p.evaluate(() => ({ busy: /불러오는 중/.test(document.getElementById('cx-pick').innerText), n: document.querySelectorAll('#cx-pick .voy-item').length }));
    ok('2c⑥ 판을 열면 목록 받기를 바로 시작한다(다른 배가 나온다)', b.n >= 3 && !b.busy, b);
  });

  await run('2c⑥ 판에서 받은 목록에 기억한 배가 없음', async () => {
    await go({ ls: Object.assign({ coneLastVoy: last(KEY) }, LS), delay: { re: new RegExp('voyages/' + KEY + '/info'), ms: 4000 } });
    await sleep(1200);
    //  고르는 판에서 목록을 먼저 받는다 — 그 목록에는 기억한 배가 없다(그 사이 내려감)
    await p.evaluate(() => { state.listGot = true; state.voyages = []; }); await sleep(9000);
    const r = await p.evaluate(() => ({ opening: state.opening || null, key: state.voyageKey, busy: /불러오는 중/.test(document.getElementById('cxHead').innerText), n: document.querySelectorAll('#cx-pick .voy-item').length }));
    ok('2c⑥ 받은 목록에 기억한 배가 없으면 «불러오는 중» 에 서지 않고 고르는 판', !r.opening && !r.busy && r.n >= 1, r);
  });

  await run('2c⑦ 시간 표기', async () => {
    await openShip({ w: 360, h: 740, more: {} });
    const r = await p.evaluate(() => [31, 60, 61, 119, 120, 1019, 6000].map((m) => { const base = ctCompute(), c = base.cranes[0], at = Date.now() - m * 60000; const real = ctRestNow; window.ctRestNow = () => ({ rest: false });
      cxDraw({ ...base, finished: false, cranes: [{ ...c, at, stale: true }] }); window.ctRestNow = real; const e = document.querySelector('.cx-card .c2'); return { m, t: e.textContent, cut: e.scrollWidth > e.clientWidth + 1, sig: c.sig }; }));
    const want = ['31분째', '60분째', '1시간째', '1시간째', '2시간째', '16시간째', '100시간째'];
    ok('2c⑦ 60분까지는 분, 넘으면 시간 — 큰 글자가 안 잘린다', r.every((x, i) => x.t === want[i] + ' 기록 없음' && !x.cut), r);
  });

  await run('2c⑧ 첫 순간 머리', async () => {
    await go({ ls: Object.assign({ coneLastVoy: last(KEY) }, LS), delay: { re: new RegExp('voyages/' + KEY + '/info'), ms: 4000 } });
    await sleep(1200); const h = await head(p);
    ok('2c⑧ 이어 여는 첫 순간 — 기억한 배 이름과 «불러오는 중»', /^XTPG /.test(h) && /불러오는 중/.test(h) && !/배 고르기/.test(h), h);
  });

  await run('2c⑨ 목록에서 빠짐', async () => {
    await go({ ls: Object.assign({ coneLastVoy: last(KEY) }, LS), delay: { re: /^voyages$/, ms: 5000 } });
    await ready(p); await p.click('#cxNav [data-tab=cnt]'); await sleep(300);
    t.S.db.voyages[KEY].info.departBadgeAt = AT; await sleep(7000);
    const r = await p.evaluate(() => ({ key: state.voyageKey, tab: state.tab, pick: !document.getElementById('cx-pick').hidden && !!document.getElementById('cx-pick').offsetParent || document.getElementById('cx-pick').getBoundingClientRect().height > 100, body: document.body.dataset.tab, on: (document.querySelector('#cxNav button.on') || {}).textContent }));
    ok('2c⑨ 다른 탭을 보다 배가 빠지면 [신호] 탭의 고르는 판으로', !r.key && r.tab === 'sig' && r.body === 'sig' && r.pick, r);
  });

  await run('2c⑩ 베이플랜 칩', async () => {
    for (const skin of ['1', '3']) {
      await openShip({ more: { master_skin_v1: skin } }); await p.click('#tCont'); await sleep(300);
      await p.click('#cxNav [data-tab=plan]'); await p.waitForSelector('.cpv2-page', { timeout: 20000 }).catch(() => {}); await closePlan(p); await sleep(500);
      await p.click('#bayViewBtn'); await p.waitForSelector('#bvChips button', { timeout: 20000 }); await sleep(900);
      await p.evaluate(() => { const b = document.querySelectorAll('#bvChips button'); b[Math.min(3, b.length - 1)].click(); }); await sleep(1500);
      const r = await p.evaluate(() => ({ head: document.getElementById('cxHead').getBoundingClientRect().bottom, chip: document.getElementById('bvChips').getBoundingClientRect().top, y: scrollY }));
      ok(`2c⑩ ${skin}안 — 베이 칩이 머리 바로 밑에 붙는다(틈·가림 없음)`, r.y > 100 && Math.abs(r.chip - r.head) <= 1.5, r);
      await t.ctx.close(); t = null;
    }
  });

  await run('2c⑪ 확대 뒤 돌리기', async () => {
    for (const [w, h] of [[390, 844], [844, 390]]) {
      await go({ w, h }); await p.waitForSelector('.voy-item'); await pick(p, KEY); await p.waitForSelector('.cpv2-page', { timeout: 30000 }); await sleep(1500);
      const rect = () => p.evaluate(() => { const g = document.querySelector('.cpv2-overlay .cpv2-page'), o = document.querySelector('.cpv2-overlay'); const r = g.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), W: innerWidth, H: innerHeight, sx: o.scrollLeft, sy: o.scrollTop }; });
      const inside = (q) => q.l >= -1 && q.t >= -1 && q.r <= q.W + 1 && q.b <= q.H + 1;
      await p.evaluate(() => { const o = document.querySelector('.cpv2-overlay'); for (let i = 0; i < 6; i += 1) o.dispatchEvent(new WheelEvent('wheel', { ctrlKey: true, deltaY: -150, bubbles: true, cancelable: true })); }); await sleep(600);
      await p.evaluate(() => { const o = document.querySelector('.cpv2-overlay'); o.scrollLeft = 9999; o.scrollTop = 9999; }); await sleep(400);
      const z = await rect();
      await p.setViewportSize({ width: h, height: w }); await sleep(1800); const a = await rect();
      ok(`2c⑪ ${w}×${h} 에서 확대하고 끈 뒤 돌리면 다시 맞는다`, (z.sx > 0 || z.sy > 0) && inside(a), { z, a });
      await p.evaluate(() => { const o = document.querySelector('.cpv2-overlay'); for (let i = 0; i < 6; i += 1) o.dispatchEvent(new WheelEvent('wheel', { ctrlKey: true, deltaY: -150, bubbles: true, cancelable: true })); }); await sleep(600);
      await p.evaluate(() => { const o = document.querySelector('.cpv2-overlay'); o.scrollLeft = 9999; o.scrollTop = 9999; }); await sleep(400);
      await p.setViewportSize({ width: w, height: h }); await sleep(1800); const b = await rect();
      ok(`2c⑪ 다시 돌려도 맞는다(${w}×${h})`, inside(b), b);
      await t.ctx.close(); t = null;
    }
  });
}
async function pick2(p, k) { await p.click('#cxNav [data-tab=sig]'); await pick(p, k); await ready(p); await closePlan(p); await sleep(500); }

(async () => {
  console.log('ConeOne 3.13 첫 화면');
  const browser = await pw.chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), args: ['--no-sandbox'] });
  try {
    if (process.env.CXONLY === '3c') { await third(browser); await browser.close(); console.log(`\n2c 만 — ${n - bad}/${n}`); process.exit(bad ? 1 : 0); }
    // ── 처음 여는 폰 → 배 고르기 (로그인이 늦어도 401 이 안 뜬다)
    let t = await open(browser, { loginDelay: 2500 });
    let p = t.page;
    await sleep(1200);
    let txt = await p.evaluate(() => document.body.innerText);
    ok('로그인이 늦으면 «불러오는 중» 이고 401 오류를 내지 않는다', /불러오는 중/.test(txt) && !/401/.test(txt), txt.slice(0, 200));
    await p.waitForSelector('.voy-item', { timeout: 20000 });
    ok('토큰 없이 나간 자료 요청이 없다', t.S.n401 <= 1, t.S.n401);
    const nav = await p.evaluate(() => [...document.querySelectorAll('#cxNav > *')].map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent.trim(), w: r.width, h: r.height }; }));
    ok('아래 탭 다섯 — 신호 · 콘 개수 · 플랜 · 미르 · 더보기 (68)', nav.length === 5 && ['신호', '콘 개수', '플랜', '미르', '더보기'].every((s, i) => nav[i].t.includes(s)) && nav.every((x) => x.h >= 44 && x.w >= 44), nav);
    ok('새 폰은 배 고르는 판이 첫 화면', await p.isVisible('#cx-pick'));
    // ── 사람이 고른 배 — PLAN 이 한 번 뜨고 화면 안에 들어온다
    await p.click(`.voy-item[data-vk="${KEY}"]`);
    await p.waitForSelector('.cpv2-page', { timeout: 30000 }).catch(() => {});
    await sleep(800);
    const fit = await p.evaluate(() => { const g = document.querySelector('.cpv2-overlay .cpv2-page'); if (!g) return null; const r = g.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, innerWidth, innerHeight]; });
    ok('고른 배는 PLAN 이 저절로 뜨고 한 장이 화면 안에 다 들어온다', !!fit && fit[0] >= -1 && fit[1] >= -1 && fit[2] <= fit[4] + 1 && fit[3] <= fit[5] + 1, fit);
    await closePlan(p); await sleep(600);
    let h = await head(p);
    ok('머리 — 배 이름 · 판 이름 · 양하/선적 완료/전체 · 자료 이름과 시각', /^XTPG \| ConeOne 3\.\d+/.test(h) && /양하 \d+\/\d+/.test(h) && /선적 \d+\/\d+/.test(h) && /(터미널 실적|검수앱 기록) \| \d\d:\d\d · \d+분 전/.test(h), h);
    ok('머리 높이 64', await p.evaluate(() => Math.round(document.getElementById('cxHead').getBoundingClientRect().height) === 64));
    let cs = await cards(p);
    ok('호기 카드 — 단추 · 첫 줄 «N호기 · 베이 NN» · 탭 위에 다 들어온다', cs.length >= 2 && cs.every((c) => c.tag === 'BUTTON' && /^\d+호기 · 베이 \d\d/.test(c.l1) && c.big && c.l3 && c.bottom <= 844 - 68 + 1 && c.h <= (cs.length <= 2 ? 230 : cs.length === 3 ? 225 : 167)), cs);
    ok('큰 글자 44px(넷까지) · 잘리지 않는다', cs.every((c) => c.fs >= 43 && !c.cut), cs.map((c) => [c.fs, c.cut]));
    ok('선종을 안 골랐으면 카드 위에 물음 한 줄', await p.isVisible('#tCont') && await p.isVisible('#tMulti'));
    ok('홀드 신호를 단정하지 않는다(선종 모름)', cs.every((c) => !/홀드콘 (꽂기|빼기)/.test(c.big)), cs.map((c) => c.big));
    await p.click('#tCont'); await sleep(400); cs = await cards(p);
    // ── 카드 → 호기 화면
    await p.click('.cx-card'); await p.waitForSelector('#ctTwin', { timeout: 8000 });
    const tw = await p.evaluate(() => ({ big: document.querySelector('.tw-big').childNodes[0].textContent, small: (document.querySelector('.tw-big small') || {}).textContent, gang: document.querySelector('.tw-gang').textContent, cnt: [...document.querySelectorAll('.tw-n')].map((x) => x.textContent).filter((x) => /^\d+\/\d+$/.test(x)).length }));
    ok('카드를 누르면 그 호기 화면 — 맨 위에 카드의 큰 글자 · 이 호기 대수·마지막 컨 · 단마다 대수', tw.big === cs[0].big && cs[0].l1.startsWith(tw.gang.replace('호기', '') + '호기') && /이 호기 \d+대 · 마지막 /.test(tw.small) && tw.cnt > 0, { tw, c: cs[0] });
    await p.click('#twX');
    // ── 탭
    await p.click('#cxNav [data-tab=cnt]'); await sleep(1500);
    ok('[콘 개수] 를 누르면 바로 계산', await p.evaluate(() => (document.getElementById('resultArea').innerText || '').length > 20 && document.getElementById('resultArea').closest('#cx-cnt') !== null));
    ok('다른 탭에서는 [신호] 에 할 일 호기 수 배지가 있거나 숨는다', await p.evaluate(() => { const b = document.getElementById('cxBadge'); const act = document.querySelectorAll('.cx-card.act:not(.gray)').length; return act ? (!b.hidden && b.textContent === String(act)) : b.hidden; }));
    await p.click('#cxNav [data-tab=plan]'); await p.waitForSelector('.cpv2-page', { timeout: 20000 }).catch(() => {});
    ok('[플랜] 을 누르면 도면', !!(await p.$('.cpv2-overlay .cpv2-page')));
    await closePlan(p); await sleep(500);
    ok('도면을 닫으면 [PLAN 보기] · [베이플랜 보기]', await p.isVisible('#cargoViewBtn') && await p.isVisible('#bayViewBtn'));
    await p.click('#cxNav [data-tab=more]'); await sleep(400);
    const more = await p.evaluate(() => ({ ver: parseFloat(getComputedStyle(document.querySelector('.ver-big') || document.body).fontSize), verT: (document.querySelector('.ver-big') || {}).textContent, br: document.querySelectorAll('#cxBright button').length, h: [...document.querySelectorAll('#cxMoreBox button, #changeType')].map((b) => b.getBoundingClientRect().height), ids: ['cxReload', 'cxFeedback', 'changeType'].every((i) => { const e = document.getElementById(i); return e && e.offsetParent !== null; }) }));
    ok('[더보기] — 판 이름 크게(19px 이상) · 새로고침 · 불편신고 · 선종 [변경] · 밝기 넷', more.ver >= 19 && /ConeOne 3\./.test(more.verT) && more.br === 4 && more.ids, more);
    ok('[더보기] 누르는 자리 44px 이상', more.h.filter((x) => x > 0).every((x) => x >= 44), more.h);
    await p.click('#cxBright [data-b="4"]'); await sleep(2500);
    const bright = await p.evaluate(() => document.documentElement.getAttribute('data-bright'));
    ok('밝기 «사무실» 이 걸린다', bright === '4', bright);
    await p.click('#cxNav [data-tab=sig]'); await sleep(500);
    const col = await p.evaluate(() => [...document.querySelectorAll('.cx-card')].flatMap((c) => [...c.querySelectorAll('span')].map((s) => [getComputedStyle(s).color, getComputedStyle(c).backgroundColor])));
    const ratio = col.map(([f, b]) => { const a = lum(f), z = lum(b); return (Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05); });
    ok('밝은 4단계 — 카드 글 대비 4.5 이상', ratio.length > 0 && ratio.every((r) => r >= 4.5), Math.min(...ratio));
    await p.click('#cxBright [data-b="1"]').catch(() => {});
    await p.click('#cxNav #mirCall'); await sleep(2500);
    ok('[미르] 를 누르면 미르 창', await p.evaluate(() => [...document.querySelectorAll('body > div')].some((d) => /미르에게/.test(d.innerText) && d.getBoundingClientRect().height > 50)));
    ok('화면 오류 없음', t.errs.length === 0, t.errs);
    // ── 껐다 켜기 — 배를 이어 연다, PLAN 은 안 뜬다, 기록은 «이어봄»
    const human = t.S.log.filter((l) => /coneVoy/.test(l));
    ok('사람이 고른 기록에는 «이어봄» 이 없다', human.length === 1 && !/이어봄/.test(human[0]), human);
    await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (/coneVoy|cone_log|coneLog/i.test(k)) localStorage.removeItem(k); });
    t.S.log.length = 0;
    await p.reload({ waitUntil: 'load' }); await p.waitForSelector('.cx-card', { timeout: 20000 }); await sleep(1500);
    h = await head(p);
    ok('다시 켜면 보던 배의 신호가 바로 뜬다(판·PLAN 안 뜸)', /^XTPG/.test(h) && !(await p.isVisible('#cx-pick')) && !(await p.$('.cpv2-overlay')), h);
    const auto = t.S.log.filter((l) => /coneVoy/.test(l));
    ok('저절로 이어 연 기록은 v 에 « · 이어봄»(같은 날 한 줄)', auto.every((l) => / · 이어봄/.test(l)) && auto.length <= 1, auto);
    // ── 시간이 흐르기만 해도 · 신호 끊김
    t.S.netDown = true;
    await p.clock.fastForward('16:00'); await sleep(1500); cs = await cards(p); h = await head(p);
    ok('15분 넘음 — «N분 전 자료»', cs.some((c) => /^\d+분 전 자료$/.test(c.big) && /gray/.test(c.cls)), cs.map((c) => c.big));
    ok('받기 실패 — 머리 오른쪽 «신호 없음 · N분 전 자료»', /신호 없음 · \d+분 전 자료/.test(h), h);
    await p.clock.fastForward('16:00'); await sleep(1500); cs = await cards(p);
    ok('30분 넘음 — «N분째 기록 없음» 회색(접지 않는다)', cs.length >= 2 && cs.every((c) => /gray/.test(c.cls)) && cs.some((c) => /^\d+분째 기록 없음$/.test(c.big)), cs.map((c) => c.big));
    t.S.netDown = false;
    // ── 끝난 배 · 깨진 저장 · 없는 배 → 고르는 판
    t.S.db.voyages[KEY].info.departBadgeAt = AT;
    await p.reload({ waitUntil: 'load' }); await sleep(3500);
    ok('끝난 배면 고르는 판', await p.isVisible('#cx-pick') && /배 고르기/.test(await head(p)));
    await p.evaluate(() => localStorage.setItem('coneLastVoy', '{x'));
    await p.reload({ waitUntil: 'load' }); await sleep(3000);
    ok('저장이 깨져도 앱이 돈다', await p.isVisible('#cx-pick') && (await p.$$('.voy-item')).length === 2 && t.errs.length === 0, t.errs);
    await t.ctx.close();
    // ── RZOR 한 줄 · 곳당 — 판정은 소스 함수로
    const src = fs.readFileSync(path.join(ROOT, 'public/cone.html'), 'utf8');
    //  5.82: «전체» 는 머리와 같은 수(검수앱 홈 대수 cxApp)다 — 종전 옛 셈 d.total 은 머리와 달랐다.
    ok('RZOR 한 줄은 state._loloFilter.disch 를 쓰고 선적은 전체', /양하는 LOLO만 \$\{d\.kept\}대\(전체 \$\{cxApp\('discharge'\)/.test(src) && /선적은 전체/.test(src));
    ok('PLAN 저절로 열기는 상수 하나로 끈다', /const CX_AUTO_PLAN = true;/.test(src));
    // ── 360×740 · 3안(글씨 큰 안) 도면 맞춤
    t = await open(browser, { w: 360, h: 740, ls: { coneAllowOk: '1', cone_seen_intro: '1', master_skin_v1: '3' } }); p = t.page;
    await p.waitForSelector('.voy-item', { timeout: 20000 });
    await p.click(`.voy-item[data-vk="${KEY}"]`); await p.waitForSelector('.cpv2-page', { timeout: 30000 }).catch(() => {}); await sleep(1000);
    const fit3 = await p.evaluate(() => { const g = document.querySelector('.cpv2-overlay .cpv2-page'); if (!g) return null; const r = g.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, innerWidth, innerHeight, document.documentElement.getAttribute('data-skin')]; });
    ok('3안 360 폭 — 도면 한 장이 화면 안에', !!fit3 && fit3[6] === '3' && fit3[0] >= -1 && fit3[2] <= fit3[4] + 1 && fit3[3] <= fit3[5] + 1, fit3);
    await p.setViewportSize({ width: 740, height: 360 }); await sleep(1500);
    const fitL = await p.evaluate(() => { const r = document.querySelector('.cpv2-overlay .cpv2-page').getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, innerWidth, innerHeight]; });
    ok('폰을 돌려도 다시 맞는다', fitL[0] >= -1 && fitL[2] <= fitL[4] + 1 && fitL[3] <= fitL[5] + 1, fitL);
    await p.setViewportSize({ width: 360, height: 740 }); await closePlan(p); await sleep(800);
    cs = await cards(p);
    ok('360×740 3안 — 카드가 탭 위에 다 들어오고 큰 글자가 안 잘린다', cs.length >= 2 && cs.every((c) => !c.cut && c.bottom <= 740 - 68 + 1), cs.map((c) => [c.bottom, c.cut]));
    ok('옆 넘침 없음', await p.evaluate(() => document.getElementById('cxHead').scrollWidth <= document.getElementById('cxHead').clientWidth + 1 && document.getElementById('cx-sig').scrollWidth <= document.getElementById('cx-sig').clientWidth + 1));
    await t.ctx.close();
    // ── 390 폭 3안 — 큰 글자가 안 잘린다(30분 지난 긴 글까지)
    t = await open(browser, { ls: { coneAllowOk: '1', cone_seen_intro: '1', master_skin_v1: '3' } }); p = t.page;
    await p.waitForSelector('.voy-item', { timeout: 20000 });
    await p.click(`.voy-item[data-vk="${KEY}"]`); await p.waitForSelector('.cpv2-page', { timeout: 30000 }).catch(() => {}); await closePlan(p);
    await p.clock.fastForward('40:00'); await sleep(1500); cs = await cards(p);
    ok('390 3안 — «N분째 기록 없음» 이 안 잘린다', cs.length >= 2 && cs.every((c) => !c.cut), cs.map((c) => [c.big, c.cut]));
    await t.ctx.close();
    // ── 호기 다섯 — 390×744 에서 굴리지 않고 다 들어온다(큰 글자 36)
    t = await open(browser, { h: 744 }); p = t.page;
    await p.waitForSelector('.voy-item', { timeout: 20000 });
    await p.click(`.voy-item[data-vk="${KEY}"]`); await p.waitForSelector('.cpv2-page', { timeout: 30000 }).catch(() => {}); await closePlan(p); await p.waitForSelector('.cx-card', { timeout: 15000 });
    const five = await p.evaluate(() => { const r = ctCompute(), c = r.cranes[0]; cxDraw({ ...r, cranes: [1, 2, 3, 4, 5].map((i) => ({ ...c, eq: i + '호기', stale: false })) }); const sig = document.getElementById('cx-sig'), cs2 = [...document.querySelectorAll('.cx-card')]; return { n: cs2.length, sh: sig.scrollHeight, ch: sig.clientHeight, fs: parseFloat(getComputedStyle(cs2[0].querySelector('.c2')).fontSize), cut: cs2.some((x) => x.scrollHeight > x.clientHeight + 1) }; });
    ok('호기 다섯 — 390×744 에서 굴리지 않고 다 들어온다(큰 글자 36)', five.n === 5 && five.sh <= five.ch + 1 && five.fs === 36 && !five.cut, five);
    await t.ctx.close();
    // ── 막힌 화면 — 창구에 못 물어봤으면 [다시 확인]
    t = await open(browser, { admit: 'down', ls: {} }); p = t.page; await sleep(6000);
    ok('창구를 못 물어보면 끊김 화면과 [다시 확인]', await p.isVisible('#coneGateRetry'));
    t.S.admit = 'ok'; await p.click('#coneGateRetry'); await p.waitForSelector('.voy-item', { timeout: 20000 }).catch(() => {});
    ok('다시 확인이 되면 열리고 목록이 온다', (await p.$$('.voy-item')).length === 2 && !(await p.isVisible('#coneGateRetry')));
    await t.ctx.close();

    await again(browser);
    await third(browser);
  } catch (e) { bad += 1; console.log('  ✗ 연막검사가 죽었다 — ' + (e && e.stack || e)); }
  await browser.close();
  console.log(`\n${bad ? '✗' : '✓'} ConeOne 3.13 첫 화면 연막검사 — ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})();
