// 5.73 «돌아오기와 찾기» 시험장 둘째 — 앞 판에서 화면으로 못 누른 것(야간조 · 보관 · 자정 · 베이모드 · 조회만 · 새 판 재로그인 · 여러 배 · 자료 대기 · 전량 캔슬 · 출항 임박 · 컴 · 좁은 폰 · 맞교환 줄)을 누른다.
//   CASE=<이름> V=<항차키> 로 하나씩 돈다. 고정본 응답 파일(FIX)이 없으면 돌지 않는다(실 DB 를 읽지 않으려고).
const fs = require('fs');
const lib = require('./lib.cjs');
const FIX = process.env.FIX || '/home/claude/w/sbx/fix.cjs';
const KEY = process.env.V || 'STSE_2699E', PORT = process.env.PORT || 8765, CASE = process.env.CASE || 'shift';
const WHO = '장문영';
const VSL = KEY.split('_')[0];

module.exports = async (p, shot) => {
  const edit = (v) => {
    const i = v.info;
    if (CASE === 'nodata') {   // 자료 오기 전 — 양하는 있고 선적은 예보만
      v.loading = {}; i.planLod = 397;
      i.forecast = { mode: 'loading', voy: 'R142W', at: 1798008439332, by: '수집기(카톡)', full: { '20D': 11, '40H': 69, '40R': 3, '45H': 1 }, empty: { '20D': 26, '20R': 2, '40H': 53, '40R': 48, '45H': 5 } };
    }
    if (CASE === 'nodata0') { v.discharge = {}; v.loading = {}; i.planDis = 100; i.planLod = 100; delete i.forecast; }
    if (CASE === 'cancel') { i.cancelLod = true; }
    if (CASE === 'depart') { i.planDate = '2026-12-25 05:00 ~ 2026-12-25 11:00'; delete i.atdActual; delete i.atbActual; }
    return v;
  };
  await require(FIX)(p, { keys: [KEY], edit });
  //  출항 시각은 도선 예보·PORT-MIS 만 센다 — 도선 예보 한 줄을 답한다(나중에 건 길이 먼저 잡힌다).
  if (CASE === 'depart') await p.context().route((u) => /firebasedatabase\.app\/pilot_forecast/.test(u.toString()), (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ [VSL]: { nextArr: '2026-12-25 05:00', nextDep: '2026-12-25 11:00' } }) }));
  const night = CASE === 'midnight';
  await p.clock.install({ time: new Date(night ? '2026-12-25T23:40:00+09:00' : '2026-12-25T10:00:00+09:00') });
  if (process.env.W) await p.setViewportSize({ width: Number(process.env.W), height: 740 });
  if (CASE === 'wide') await p.setViewportSize({ width: 1280, height: 800 });
  if (CASE === 'narrow') await p.setViewportSize({ width: 360, height: 740 });
  const wait = (ms) => p.waitForTimeout(ms);
  const btn = (re) => p.locator('button:visible:enabled').filter({ hasText: re }).first();
  const tap = async (re, ms = 700) => { const b = btn(re); if (!(await b.count())) { if (process.env.LOG) console.log('  (단추 없음)', String(re)); return false; } await b.click(); await wait(ms); return true; };
  const txt = async () => (await p.locator('body').innerText()).replace(/\s+/g, ' ');
  const say = async (l) => { if (process.env.LOG) console.log('  «' + l + '» ' + (await lib.btns(p, 900))); };
  const snap = async (n) => { await p.evaluate(() => { for (const e of document.querySelectorAll('body > div')) if (/^시험장 —/.test(e.textContent || '')) e.style.visibility = 'hidden'; }); await shot(`${CASE}_${VSL}_${n}`); };
  const ok = (name, c, extra = '') => console.log(c ? '  ✔' : '  ✘', `[${CASE} ${VSL}]`, name, c ? extra && `· ${extra}` : extra);
  const inner = (sel) => p.locator(sel).first().innerText({ timeout: 1500 }).then((t) => t.replace(/\s+/g, ' ')).catch(() => '');

  await p.addInitScript(() => {
    const G = {};
    window.__GM_GUARD_LOCAL__ = async (b) => {
      if (b.op === 'get') return { ok: true, guard: JSON.parse(JSON.stringify(G)) };
      if (b.op === 'verify') return { ok: b.pw === '1234', token: 'T', why: '비밀번호가 다릅니다.' };
      if (b.patch) for (const [k, v] of Object.entries(b.patch)) { const ps = k.split('/'); let c = G; for (const x of ps.slice(0, -1)) c = c[x] = c[x] || {}; if (v === null) delete c[ps[ps.length - 1]]; else c[ps[ps.length - 1]] = v; }
      return { ok: true };
    };
  });
  const url = `http://127.0.0.1:${PORT}/page.html?v=${KEY}`;
  if (process.env.DBG) p.on('console', (m) => { if (/DBG/.test(m.text())) console.log(m.text().slice(0, 600)); });
  const prep = async () => {
    await p.evaluate((w) => { window.__sbxGateOk = w; localStorage.setItem('t1_scr_find', '1'); localStorage.setItem('master_skin_v1', '1'); window.dispatchEvent(new CustomEvent('t1-screen')); }, WHO);
    await wait(1200);
  };
  await p.goto(url, { waitUntil: 'load' }); await wait(3500); await prep();
  const pickName = async (name) => {
    const row = btn(new RegExp(name));
    if (await row.count()) { await row.click(); await wait(400); } else { await p.locator('input').first().fill(name); await tap(/^선택$/, 500); }
    await tap(/님으로 시작/, 1200);
    const pw = p.locator('input[type=password]');
    if (await pw.count()) { for (let i = 0; i < await pw.count(); i += 1) await pw.nth(i).fill('1234'); await tap(/^확인$/, 1500); }
  };
  const enter = async (role) => {
    await pickName(WHO); await wait(2500);
    await say('이름 뒤');
    if (!/#\/voyage\//.test(p.url())) {   // 조회만 — 일반 검수원이 낮에 야간조를 고르면 근무시간 밖 = 조회만(수석은 자동 로그아웃이 없어 이 길을 쓴다)
      await tap(new RegExp(VSL), 900); await tap(night || role === 'view' ? /야간조/ : /주간조/, 900); await tap(/1호기/, 700); await tap(/작업 시작|조회만으로 들어가기/, 3000);
    }
    await say('고른 뒤');
    await tap(/^시작하기$/, 900);
    if (!/#\/voyage\//.test(p.url())) { await tap(new RegExp(VSL), 2000); }
  };
  const store = () => p.evaluate((k) => ({ bv: localStorage.getItem(`gm_bayview_last:${k}:discharge`), lp: localStorage.getItem('t1_lastPlace') }), KEY);
  const idle = async (t = '31:00') => { await p.clock.fastForward(t); await wait(2500); };
  const goBtn = () => p.locator('[data-login-resume-go]');
  const goText = () => inner('[data-login-resume-go]');
  const card = () => p.evaluate(() => { const e = [...document.querySelectorAll('[data-gw-card]')].find((x) => x.offsetParent); return e ? e.getAttribute('data-gw-cn') : ''; });
  const toBayview = async () => { await p.locator('[data-find-start]').click(); await wait(1500); await tap(/베이뷰/, 1500); await tap(/자동 가이드/, 2000); };
  const role = CASE === 'view' ? 'view' : 'work';
  await enter(role);
  await wait(1000);
  await snap('01_home'); await say('장');
  if (VSL === 'RZOR') ok('LOLO 배도 [찾기] 장부터 · [작업 시작]', (await p.locator('[data-find-home]').count()) === 1 && /작업 시작/.test(await inner('[data-find-start]')), await inner('[data-find-start]'));
  console.log('  주소', p.url().split('#')[1], '· 시작 단추', await inner('[data-find-start]'), '· 알릴 것', await inner('[data-find-notice]'));
  if (process.env.UPTO === 'home') return;

  if (CASE === 'shift') {
    await idle(); await p.clock.fastForward('09:00:00'); await wait(2500);   // 19:30 — 야간조
    await snap('02_login'); await say('야간');
    ok('조가 바뀌면 초록 단추 없음', (await goBtn().count()) === 0, await goText());
    ok('«조가 바뀌었습니다» 안내', /조가 바뀌었습니다/.test(await txt()), await inner('[data-login-resume-note]'));
    await pickName(WHO); await wait(2500); await snap('03_choice'); await say('이름 뒤');
    ok('배를 골라 둔 채 조부터 묻는다', !/#\/voyage\//.test(p.url()) && (await btn(/야간조/).count()) > 0, p.url().split('#')[1]);
    await tap(/야간조/, 900); await tap(/1호기/, 700); await snap('04_picked'); await tap(/작업 시작/, 3000); await tap(/^시작하기$/, 900); await snap('05_in');
    ok('야간조로 들어간다', /#\/voyage\//.test(p.url()), p.url().split('#')[1]);
    return;
  }
  if (CASE === 'stored') {
    await p.evaluate((k) => { delete window.__sbx.db.voyages[k]; }, KEY);
    await idle(); await snap('02_login'); await say('보관');
    ok('보관된 배 — 초록 단추 없음', (await goBtn().count()) === 0, await goText());
    console.log('  안내', await inner('[data-login-resume-note]'), '·', (await txt()).slice(0, 200));
    return;
  }
  if (CASE === 'midnight') {
    await toBayview(); await tap(/B7·8·9/, 2000); await snap('02_bay');
    const before = await card();
    await idle(); await snap('03_login'); await say('자정 뒤');
    ok('자정을 넘긴 야간조 — 초록 단추', (await goBtn().count()) === 1, await goText());
    await goBtn().click(); await wait(3500); await snap('04_resumed');
    ok('같은 컨으로 돌아온다', !!before && (await card()) === before, `${before} / ${await card()}`);
    return;
  }
  if (CASE === 'baymode') {
    await toBayview(); await tap(/B7·8·9/, 2000);
    await tap(/베이모드/, 2000); await snap('02_baymode'); await say('베이모드');
    const openOrder = async () => { const b = p.locator('[data-gw-order-btn]:visible,[data-gw-order-row]:visible').first(); if (await b.count()) { await b.click(); await wait(800); return true; } return false; };
    await tap(/해제/, 1500); await openOrder(); await snap('03_order'); await say('순서 창');
    await tap(/^해상부터$/, 1200); await p.locator('button:visible').filter({ hasText: /^닫기$/ }).first().click().catch(() => {}); await wait(900);
    await tap(/베이모드/, 2000); await wait(800);
    const wo = () => p.evaluate((k) => JSON.stringify(Object.values(window.__sbx.db.voyages[k].info.workOrder || {}).map((o) => [o.rowFrom, o.prefs])), KEY);
    const orderBtn = () => p.evaluate(() => [...document.querySelectorAll('button')].filter((e) => e.offsetParent && /^(육상|해상)부터/.test(e.innerText.trim())).map((e) => `${e.innerText.trim()}:${e.getAttribute('aria-pressed') || ''}`).join(' '));
    const before = { card: await card(), s: (await store()).bv, wo: await wo(), btn: await orderBtn() };
    await snap('04_before'); console.log('  저장', before.s);
    await idle(); ok('초록 단추', (await goBtn().count()) === 1, await goText());
    await goBtn().click(); await wait(4500); await snap('05_resumed'); await say('이어서');
    const after = { card: await card(), s: (await store()).bv, wo: await wo(), btn: await orderBtn() };
    ok('순서(해상부터)가 그대로', /sea/.test(before.wo) && before.wo === after.wo && before.btn === after.btn, `${before.wo} ${before.btn} / ${after.wo} ${after.btn}`);
    console.log('  저장', after.s);
    const pick = (s) => { try { const o = JSON.parse(s); delete o.at; for (const k of Object.keys(o)) if (o[k] === null) delete o[k]; return JSON.stringify(o); } catch (e) { return s; } };
    ok('베이·단·베이모드·순서가 같다', pick(before.s) === pick(after.s), pick(after.s));
    ok('같은 컨 · 베이모드', !!before.card && before.card === after.card && (await p.locator('[data-bayview-baymode="1"]:visible').count()) > 0, `${before.card} / ${after.card}`);
    return;
  }
  if (CASE === 'view') {
    console.log('  저장', (await store()).lp);
    await idle(); await snap('02_login');
    ok('조회만 — «보던 배로 … 조회만»', /조회만/.test(await goText()), await goText());
    if (await goBtn().count()) { await goBtn().click(); await wait(3500); await snap('03_in'); }
    const lp = JSON.parse((await store()).lp || 'null');
    ok('조회만으로 들어간다', /#\/voyage\//.test(p.url()) && lp && lp.choice.mode === 'view', JSON.stringify(lp && lp.choice));
    return;
  }
  if (CASE === 'update') {
    await toBayview(); await tap(/B7·8·9/, 2000);
    const before = await card();
    //  새 판 새로 고침 — 문지기가 저장소를 메모리 사본으로 바꾸므로, 앱이 맡기는 값과 저장소를 진짜 칸에 옮겨 놓고 새로 연다.
    const dump = await p.evaluate((w) => { const o = (s) => { const r = {}; for (let i = 0; i < s.length; i += 1) r[s.key(i)] = s.getItem(s.key(i)); return r; }; sessionStorage.setItem('gm_update_resume', JSON.stringify({ inspector: w, hash: location.hash, at: Date.now() })); return { l: o(localStorage), s: o(sessionStorage), h: location.hash }; }, WHO);
    await p.addInitScript((d) => { if (window.__gmOnce || sessionStorage.getItem('__once')) return; window.__gmOnce = 1; for (const [k, v] of Object.entries(d.l)) localStorage.setItem(k, v); for (const [k, v] of Object.entries(d.s)) sessionStorage.setItem(k, v); sessionStorage.setItem('__once', '1'); }, dump);
    await p.reload({ waitUntil: 'load' }); await p.evaluate((w) => { window.__sbxGateOk = w; }, WHO); await wait(6000);
    await snap('02_reloaded'); await say('새 판 뒤');
    ok('로그인 화면 없이 같은 컨', !!before && (await card()) === before && !/#\/login/.test(p.url()), `${before} / ${await card()} ${p.url().split('#')[1]}`);
    return;
  }
  if (CASE === 'nodata' || CASE === 'nodata0') {
    const seg = p.locator('.seg-btn').filter({ hasText: /선적/ }).first();
    ok('선적 칸 «자료 대기»', /자료 대기/.test(await seg.innerText().catch(() => '')), await seg.innerText().catch(() => '(칸 없음)'));
    await seg.click(); await wait(1500); await snap('02_loading'); await say('선적 칸');
    const sheet = await p.locator('[data-find-sheet="notice"]').count(), fc = await p.locator('[data-forecast-card]:visible').count();
    if (CASE === 'nodata') ok('누르면 선적으로 가며 예보가 보인다', sheet === 1 && fc >= 1 && (await seg.getAttribute('aria-pressed')) === 'true', `판 ${sheet} 카드 ${fc}`);
    else ok('예보가 없으면 판을 안 연다', sheet === 0 && fc === 0, `판 ${sheet} 카드 ${fc}`);
    if (sheet) { await p.locator('[data-find-sheet-close]').click(); await wait(900); }
    await snap('03_closed');
    console.log('  선적 장 · 시작', await inner('[data-find-start]'), '· 알릴 것', await inner('[data-find-notice]'));
    await p.locator('.seg-btn').filter({ hasText: /양하/ }).first().click(); await wait(900);
    ok('양하 칸을 눌러도 판은 안 뜬다', (await p.locator('[data-find-sheet]').count()) === 0);
    if (CASE === 'nodata0') {
      await seg.click(); await wait(900); const nb = p.locator('[data-find-notice]');
      if (/자료 대조/.test(await nb.innerText().catch(() => ''))) { await nb.click(); await wait(1200); await snap('04_notice'); ok('줄에 센 자료 대조가 판에 있다', (await p.locator('[data-find-sheet="notice"] [data-find-valid]').innerText().catch(() => '')).length > 0, await inner('[data-find-valid]')); }
    }
    return;
  }
  if (CASE === 'cancel') {
    await p.locator('.seg-btn').filter({ hasText: /선적/ }).first().click(); await wait(1500);
    if (/실 정책/.test(await txt())) await tap(/^나중에$/, 900);
    await snap('02_cancel');
    const t = await txt(), n = (t.match(/이번 항차 선적 전량 캔슬/g) || []).length;
    ok('전량 캔슬 글 한 번 · 시작 단추·찾기 칸 없음', n === 1 && (await p.locator('[data-find-start]').count()) === 0 && (await p.locator('[data-find-input]').count()) === 0, `${n}번`);
    return;
  }
  if (CASE === 'depart') {
    const nb = p.locator('[data-find-notice]');
    ok('출항 2시간 안쪽 — 빨강 맨 앞', (await nb.getAttribute('data-find-notice')) === 'red' && /출항 \d/.test(await nb.innerText()), await inner('[data-find-notice]'));
    const more = p.locator('[data-find-notice-more]');
    const box = (await more.count()) ? await more.boundingBox() : null;
    ok('다른 알림이 있으면 줄 오른쪽 «▾»(44px)', !!box && box.width >= 44 && box.height >= 44, JSON.stringify(box));
    await nb.click(); await wait(1500); await snap('02_closing');
    ok('줄을 누르면 마감 점검(판이 아니다)', (await p.locator('[data-find-sheet="notice"]').count()) === 0 && /마감 점검|마감 체크/.test(await txt()));
    await p.reload({ waitUntil: 'load' }); await wait(3500); await prep(); await enter(role); await wait(1500);
    await more.click(); await wait(1200); await snap('03_sheet'); await say('판');
    ok('«▾» 는 «알릴 것» 판', (await p.locator('[data-find-sheet="notice"]').count()) === 1, (await inner('[data-find-sheet="notice"]')).slice(0, 120));
    return;
  }
  if (CASE === 'swap') {
    await p.locator('[data-find-tab="bay"]').click(); await wait(2500); await snap('02_bay'); await say('베이 탭');
    //  같은 출발지·도착지·규격·풀엠티인 두 컨 — 그림에서 앞 것을 눌러 상세 → 맞교환 → 뒤 것
    const pair = await p.evaluate((k) => { const m = window.__sbx.db.voyages[k].discharge.ediContainers; const by = {}; for (const c of Object.values(m)) { if (!c.bay || !c.cn || parseInt(c.tier, 10) < 80) continue; const g = [c.bay, c.pol, c.pod, c.iso, c.fe].join('|'); (by[g] = by[g] || []).push(c.cn); } const list = Object.entries(by).filter(([, v]) => v.length >= 2).sort((a, b) => parseInt(b[0], 10) - parseInt(a[0], 10)); return list.length ? { g: list[0][0], a: list[0][1][0], b: list[0][1][1] } : null; }, KEY);
    console.log('  짝', JSON.stringify(pair));
    const cell = async (cn) => { const l4 = cn.slice(-4); const loc = p.locator('[id^=bay-page-] :text-is("' + l4 + '")').first(); await loc.scrollIntoViewIfNeeded(); await loc.click({ force: true }); await wait(1200); };
    await cell(pair.a); await snap('03_detail'); await say('상세');
    await tap(/컨 맞교환/, 1200);
    p.on('dialog', (d) => d.accept());
    await p.evaluate(() => { window.confirm = () => true; });
    await cell(pair.b); await wait(1500);
    const bar = p.locator('[data-swap-undo]');
    const pos = async () => bar.evaluate((e) => { const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.x + r.width / 2, r.y + 8); return { y: Math.round(r.y), h: Math.round(r.height), top: e.contains(t), sy: Math.round(window.scrollY) }; });
    ok('맞교환 줄이 뜬다', (await bar.count()) === 1);
    await snap('04_swapped'); console.log('  맞교환 직후', JSON.stringify(await pos()));
    await wait(6500);   // 앱 알림 띠(6초)가 닫힌 뒤
    await p.mouse.move(180, 500); await p.mouse.wheel(0, 2500); await wait(1500);
    const a = await pos(); await snap('05_scrolled');
    ok('아래로 내려도 위쪽에 붙어 보인다', a.sy > 300 && a.top && a.y >= 0 && a.y < 140, JSON.stringify(a));
    await p.locator('[data-swap-undo] button').filter({ hasText: '되돌리기' }).click(); await wait(1500);
    const left = await p.evaluate((k) => Object.keys(window.__sbx.db.voyages[k].swapFix || {}).length, KEY);
    ok('[되돌리기]가 눌린다', (await bar.count()) === 0 && left === 0, `남은 기록 ${left}`);
    await p.mouse.wheel(0, -200); await wait(800); await p.mouse.wheel(0, 200); await wait(800);
    await snap('06_undone');
    const tb = await p.evaluate(() => { const e = [...document.querySelectorAll('select')].find((x) => x.offsetParent); const d = e && e.closest('div.sticky'); return d ? Math.round(d.getBoundingClientRect().y) : null; });
    ok('줄이 없으면 그림 도구줄이 머리띠 바로 밑', tb !== null && tb >= 50 && tb <= 66, `y ${tb}`);
    return;
  }
  //  여러 배 · 컴 · 좁은 폰 — 찾기 · 작업 시작 · 알릴 것 · 더보기 · 목록
  const sample = await p.evaluate((k) => { const v = window.__sbx.db.voyages[k]; const m = (v.discharge && v.discharge.ediContainers) || {}; const c = Object.values(m).find((x) => x.cn && x.bay); return c ? c.cn.slice(-4) : ''; }, KEY);
  const input = p.locator('[data-find-input]');
  if (await input.count()) {
    await input.fill(sample); await wait(1500); await snap('02_find');
    ok('찾기 결과', ['one', 'many', 'done'].includes(await p.locator('[data-find-result]').getAttribute('data-find-result')), `${sample} ${await p.locator('[data-find-result]').getAttribute('data-find-result')}`);
    await input.fill(''); await wait(500);
  }
  const over = () => p.evaluate(() => ({ w: document.documentElement.scrollWidth, vw: window.innerWidth }));
  const o1 = await over(); ok('가로로 안 넘친다', o1.w <= o1.vw, JSON.stringify(o1));
  if (await p.locator('[data-find-notice]').count() && await p.locator('[data-find-notice]').isEnabled()) { await p.locator('[data-find-notice]').click(); await wait(1200); await snap('03_notice'); if (await p.locator('[data-find-sheet-close]').count()) { await p.locator('[data-find-sheet-close]').click(); await wait(800); } else { await p.goBack(); await wait(900); } }
  await p.locator('[data-find-tab="more"]').click(); await wait(1000); await snap('04_more');
  await p.locator('[data-find-more="list"]').click(); await wait(1500); await snap('05_list');
  if (CASE === 'wide') { await tap(/^미완 \d/, 1500); const row = p.locator('[data-cn]:visible, [data-container-cn]:visible').first(); if (await row.count()) await row.click(); else await p.locator('.mono:visible').filter({ hasText: /\d{4}/ }).first().click().catch(() => {}); await wait(1500); await snap('05b_list_detail'); }
  await p.locator('[data-find-tab="find"]').click(); await wait(900);
  await p.locator('[data-find-start]').click(); await wait(2500); await snap('06_start'); await say('작업 시작 뒤');
  if (VSL === 'RZOR') ok('[작업 시작] → LOLO', (await p.locator('[data-find-tab="lolo"]').getAttribute('aria-selected')) === 'true' && /덱 플랜/.test(await txt()));
  console.log('  시작 뒤 주소', p.url().split('#')[1], '· 첫 글', (await txt()).slice(0, 160));
  await idle(); await snap('07_login');
  console.log('  단추 글', await goText());
  if (await goBtn().count()) { await goBtn().click(); await wait(4000); await snap('08_resumed'); ok('이어서 들어온다', /#\/voyage\//.test(p.url()), (await txt()).slice(0, 120)); }
};
