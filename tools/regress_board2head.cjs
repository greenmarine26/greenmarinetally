// 수석 상황판 새 화면 3단계(머리 한 줄) 크로뮴 검사 — 자리 빌려주기 · 이름 판의 단추 실제 누르기 · 죽거나 끄면 지금 머리 · 폰과 지금 화면은 앞 판(git)과 글자까지 같다.
//   실행 — node tools/regress_board2head.cjs [repoRoot]. SHOTS=<폴더> 면 사진을 남긴다. 실 요청 없음(firebase 는 메모리 스텁, 바깥 요청은 막는다).
const fs = require('fs');
const os = require('os');
const path = require('path');
const cp = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.cwd());
let pw; try { pw = require(path.join(ROOT, 'node_modules/playwright')); } catch (e) { pw = require('playwright'); }
const CHROME = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium/chrome-linux/chrome'].find((p) => fs.existsSync(p));
//   견줄 앞 판을 옮기는 법 — 새 main 위에 가지를 얹으면 BASE 를 git rev-parse --short origin/main 의 값으로(연막 셋 모두).
const BASE = 'f6a3b2e7';
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'b2head-'));
const SHOTS = process.env.SHOTS || '';
let n = 0, bad = 0;
const ok = (c, m, extra) => { n++; if (c) console.log('  ✓ ' + m); else { bad++; console.log('  ✗ ' + m + (extra === undefined ? '' : ' → ' + String(extra).slice(0, 500))); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const git = (f) => cp.execFileSync('git', ['show', `${BASE}:${f}`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8 });

const { page, buildCss } = require('./board2_page.cjs')({ ROOT, TMP, BASE });
(async () => {
  const F = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/chief424_board.json'), 'utf8'));
  const NOW = F.now;
  const keys = Object.keys(F.voyages).filter((k) => F.voyages[k].discharge || F.voyages[k].loading).slice(0, 3);
  const voyages = Object.fromEntries(keys.map((k) => [k, F.voyages[k]]));
  const inspectors = Object.fromEntries(keys.map((k, i) => [`검수원${i + 1}`, { name: `검수원${i + 1}`, lastActive: NOW - 10000, lastVoyage: k, lastMode: 'discharge', workMode: 'work', loggedIn: true }]));
  const base = { voyages, inspectors, inspector: '김성일', hb: F.collector_heartbeat, owner: true };
  const css = buildCss();
  const H = { now: await page('now', { css }), old: await page('old', { css, old: true }), crash: await page('crash', { css, crash: true }) };
  const browser = await pw.chromium.launch({ executablePath: CHROME });
  try {
    const perr = [];
    const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
    await ctx.route(/^https?:/, (r) => r.abort());
    const pg = await ctx.newPage();
    pg.on('pageerror', (e) => perr.push(String(e).slice(0, 200)));
    await pg.clock.setFixedTime(new Date(NOW));
    let cur = '';
    const mount = async ({ html = 'now', w = 1600, h = 900, board = true, props = {}, large = false, skin = null, bright = null } = {}) => {
      await pg.setViewportSize({ width: w, height: h });
      cur = html; await pg.goto('file://' + H[html]);
      await pg.evaluate(({ board, large, bright }) => {
        localStorage.clear();
        if (board) localStorage.setItem('t1_scr_board', '1');
        if (large) document.documentElement.setAttribute('data-text', 'large');
        if (bright) document.documentElement.setAttribute('data-bright', bright);
        window.__calls = []; window.__memlog = [];
      }, { board, large, bright });
      await pg.evaluate((p) => window.__H.mount(p), { ...base, ...props });
      //  Header 는 자리가 놓인 다음 차례에 옮겨 그린다 — 기계가 바쁘면 늦다.
      if (board && w >= 1000) await pg.waitForFunction(() => { const r = document.querySelector('[data-hdr-row]'); return !r || getComputedStyle(r).display === 'none'; }, null, { timeout: 4000 }).catch(() => {});
      await sleep(700);
    };
    const calls = () => pg.evaluate(() => window.__calls.slice());
    const vis = (s) => pg.locator(s).first().isVisible().catch(() => false);
    const click = async (s) => { await pg.locator(s).first().click({ timeout: 2500 }); await sleep(200); };
    const openName = () => click('[data-hdr-me]');
    const item = async (id) => { await openName(); await click(`[data-hdr-menu] [data-me="${id}"]`); };
    const state = () => pg.evaluate(() => {
      const row = document.querySelector('[data-hdr-row]'), bar = document.querySelector('[data-board2="head"]');
      return { row: !!row && getComputedStyle(row).display !== 'none', bar: !!bar, strip: !!document.querySelector('[data-chief-strip]'), board: !!document.querySelector('[data-chief-board="pc"], [data-chief-board="tiles"], [data-board-empty]') };
    });
    const step = async (title, fn) => { if (process.env.ONLY && !title.includes(process.env.ONLY)) return; console.log('■ ' + title); try { await fn(); } catch (e) { ok(false, title + ' — 도중에 멈춤', e.message.split('\n')[0]); } };
    const shot = async (name) => { if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, name + '.png') }); };

    await step('폭 — 1000 이상 모든 갈래 · 1000 아래는 지금 화면', async () => {
      const all = Object.keys(F.voyages).filter((k) => F.voyages[k].discharge || F.voyages[k].loading);
      const own = fs.readFileSync(path.join(ROOT, 'src/adminGuard.js'), 'utf8').match(/OWNER_NAME\s*=\s*'([^']+)'/)[1];
      const list = (n) => { const ks = all.slice(0, n); return { voyages: Object.fromEntries(ks.map((k) => [k, F.voyages[k]])), inspectors: Object.fromEntries(ks.map((k, i) => [`검수원${i + 1}`, { name: `검수원${i + 1}`, lastActive: NOW - 10000, lastVoyage: k, lastMode: 'discharge', workMode: 'work', loggedIn: true }])) }; };
      const look = () => pg.evaluate(() => {
        const bar = document.querySelector('[data-board2="head"]'), me = document.querySelector('[data-hdr-me]');
        const r = me && me.getBoundingClientRect();
        const tabs = [...document.querySelectorAll('[data-chief-tabs] [role="tab"]')].map((e) => e.getBoundingClientRect()).filter((b) => b.width > 0 && b.right <= innerWidth + 0.5);
        return { bar: !!bar, me: r ? { l: Math.round(r.left), r: Math.round(r.right) } : null, meIn: !!r && r.width > 0 && r.left >= 0 && r.right <= innerWidth + 0.5, tabs: tabs.length, over: bar ? bar.scrollWidth - bar.clientWidth : 0,
          pageW: document.documentElement.scrollWidth - innerWidth, pageH: document.documentElement.scrollHeight - innerHeight, level: bar && bar.dataset.level };
      });
      const variants = [['소유자', { owner: true }, {}], ['조회만', { inspector: own, view: true, offShift: true, owner: true }, {}], ['조회만 크게', { inspector: own, view: true, offShift: true, owner: true }, { large: true }], ['크게', {}, { large: true }], ['3안', {}, { large: true, skin: '3' }]];
      for (const w of [1000, 1024, 1093, 1130, 1280, 1366, 1600, 1920]) for (const [tag, props, attr] of variants) {
        const bads = [];
        for (let k = 1; k <= 5; k++) {
          await mount({ w, h: w >= 1600 ? 900 : 768, large: !!attr.large, props: { ...list(k), ...props } });
          if (attr.skin) { await pg.evaluate(() => document.documentElement.setAttribute('data-skin', '3')); await sleep(1200); }
          const r = await look();
          if (!(r.bar && r.meIn && r.tabs >= 3 && r.over <= 0 && r.pageW <= 0 && r.pageH <= 0)) bads.push(`${k}척 ${JSON.stringify(r)}`);
        }
        ok(!bads.length, `${w} ${tag} — 1~5척 [이름] 화면 안 · 탭 · 넘침 0`, bads.join(' | '));
      }
      for (const w of [700, 960, 999]) { await mount({ w, h: 768 }); const s = await state(); ok(!s.bar && s.strip && s.row, `${w} — 새 화면을 골라도 지금 화면`, JSON.stringify(s)); }
      await mount({ w: 1600, h: 900 });
      const before = perr.length; const seen = [];
      for (const w of [999, 1000, 1366, 800, 1024, 650, 1920, 960, 1600]) { await pg.setViewportSize({ width: w, height: 800 }); await sleep(900); const s = await state(); seen.push(`${w}:${s.bar ? '새' : '지금'}${s.bar && s.strip ? '+섞임' : ''}${s.board ? '' : '/판없음'}`); }
      ok(perr.length === before && !seen.some((x) => /섞임/.test(x)) && seen.every((x) => (parseInt(x, 10) >= 1000) === /:새/.test(x)), '폭이 오가도 죽지 않는다', seen.join(' ') + ' ' + perr.slice(before).join(' | '));
    });
    await step('머리 한 줄', async () => {
      for (const [w, h] of [[1920, 1080], [1600, 900], [1366, 768], [1280, 720]]) for (const large of [false, true]) {
        await mount({ w, h, large });
        const s = await state();
        const m = await pg.evaluate(() => {
          const bar = document.querySelector('[data-board2="head"]'); if (!bar) return null;
          const kids = [...bar.querySelectorAll('button, [data-head-item]')].filter((e) => e.getClientRects().length);
          const B = bar.getBoundingClientRect();
          return { h: Math.round(B.height), over: bar.scrollWidth - bar.clientWidth, out: kids.filter((e) => { const r = e.getBoundingClientRect(); return r.top < B.top - 1 || r.bottom > B.bottom + 1 || r.right > window.innerWidth + 1; }).map((e) => e.textContent.slice(0, 12)),
            wrap: [...bar.querySelectorAll('button, .hud-dock')].filter((e) => e.getClientRects().length && e.getBoundingClientRect().height > B.height).map((e) => e.textContent.slice(0, 12)), level: bar.dataset.level,
            page: document.documentElement.scrollHeight - window.innerHeight, pageW: document.documentElement.scrollWidth - window.innerWidth };
        });
        ok(s.bar && !s.row && !s.strip && m && m.over <= 0 && !m.out.length && !m.wrap.length && m.h === (h >= 860 ? 72 : 60) && m.page <= 0 && m.pageW <= 0,
          `${w}×${h}${large ? ' 크게' : ''} — 한 줄 · 높이 · 페이지 스크롤 0`, JSON.stringify({ s, m }));
      }
      for (const [w, h] of [[1600, 900], [1366, 768]]) for (const [t, b] of [['어두운', null], ['밝은', '4']]) { await mount({ w, h, bright: b }); await shot(`${w}x${h}_${t}`); await openName().catch(() => {}); await shot(`${w}x${h}_${t}_이름판`); }
    });
    await step('이름 판 — 화면 밖으로 나가지 않는다', async () => {
      for (const [w, h, large, online] of [[1600, 900, false, true], [1366, 768, true, true], [1366, 600, true, false], [1000, 500, true, true]]) {
        await mount({ w, h, large, props: { online } }); await openName();
        const r = await pg.evaluate(() => { const m = document.querySelector('[data-hdr-menu]'); if (!m) return null; const b = m.getBoundingClientRect(); m.scrollTop = 9999; const last = m.querySelector('[data-me="exit"]').getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, lb: last.bottom, W: innerWidth, H: innerHeight }; });
        ok(r && r.l >= 0 && r.t >= 0 && r.r <= r.W + 0.5 && r.b <= r.H + 0.5 && r.lb <= r.H + 0.5, `${w}×${h}${large ? ' 크게' : ''}${online ? '' : ' 오프라인'} — 판과 마지막 칸이 화면 안`, JSON.stringify(r));
      }
    });
    await step('이름 판의 차례와 누르기', async () => {
      await mount(); await openName();
      const ids = await pg.evaluate(() => [...document.querySelectorAll('[data-hdr-menu] [data-me]')].map((e) => e.dataset.me));
      ok(ids.join() === 'home,name,equip,oldscreen,change,help,display,memo,damage,aux,logout,exit', '홈 · 이름 바꾸기 · 호기 · 선박·호기 변경 · ⋮ 일곱', ids.join());
      await mount(); await item('home'); ok((await calls()).join() === 'home', '홈', await calls());
      await mount(); await item('name'); ok((await calls()).join() === 'changeName', '이름 바꾸기', await calls());
      await mount(); await item('change'); ok((await calls()).join() === 'changeWork', '선박·호기 변경', await calls());
      await mount(); await pg.evaluate(() => localStorage.setItem('t1_scr_find', '1')); await item('oldscreen'); await sleep(500);
      const back = await state(), kept = await pg.evaluate(() => [localStorage.getItem('t1_scr_board'), localStorage.getItem('t1_scr_find')]);
      ok(back.row && !back.bar && back.strip && kept[0] === null && kept[1] === '1', '[지금 화면으로] — 상황판만 끄고 그 자리에서 지금 화면', JSON.stringify({ back, kept }));
      await mount(); await item('aux'); ok((await calls()).join() === 'aux', '보조기능', await calls());
      await mount(); await item('equip'); ok(await vis('text=장비 번호 선택'), '호기 고르기 창');
      await pg.getByRole('button', { name: '3호기', exact: true }).click(); await sleep(200);
      ok(/김성일 · 3호기/.test(await pg.locator('[data-hdr-me]').innerText()), '고른 호기가 이름 옆에', await pg.locator('[data-hdr-me]').innerText());
      await mount(); await item('help'); ok(await vis('text=사용 매뉴얼'), '사용 매뉴얼');
      await mount(); await item('memo'); ok(await vis('textarea'), '개발 요청');
      await mount(); await item('damage'); ok(await vis('text=데미지 예약'), '데미지 예약');
      await mount(); await item('exit'); ok(await vis('text=검수앱을 종료하시겠습니까'), '앱 종료 확인창');
      await mount(); await item('logout');
      ok(await vis('text=로그아웃할까요') && !(await calls()).length, '로그아웃 — 확인창이 먼저');
      await pg.getByRole('button', { name: '로그아웃', exact: true }).last().click(); await sleep(200);
      ok((await calls()).join() === 'logout', '[로그아웃] 이 onLogout 한 번', await calls());
    });
    await step('관리앱 · 조회만 · 임원진', async () => {
      await mount(); await click('[data-board2="head"] [data-hdr-owner]'); ok((await calls()).join() === 'owner' && !(await vis('[data-work-mode="view"]')), '[관리앱] 누름 · 작업자에게 [조회만] 없음', await calls());
      await mount({ props: { owner: false, view: true, offShift: true } });
      ok(!(await vis('[data-hdr-owner]')), '소유자 아니면 [관리앱] 없음');
      await click('[data-board2="head"] [data-work-mode="view"]'); ok((await calls()).join() === 'changeWork', '[조회만] 누름', await calls());
      await click('[data-board2="head"] [data-shift-switch]'); await pg.locator('[data-app-header] button', { hasText: /^작업자로 전환$/ }).last().click({ timeout: 3000 }); await sleep(200);
      ok((await calls()).join() === 'changeWork,switchWorker', '[작업자로 전환] 확인창 거쳐', await calls());
      ok((await pg.locator('[data-hdr-owner], [data-work-mode="view"]').count()) <= 2, '단추가 두 벌로 그려지지 않는다');
      //  임원 표는 그리기 전에 넣는다(앱도 이름표가 온 뒤에 수석 화면을 연다).
      await mount({ board: true, props: { inspector: '김성일' } });
      await pg.evaluate((p) => { window.__H.unmount(); window.__H.S.setExecView({ 임원시험: true }); window.__H.mount(p); }, { ...base, inspector: '임원시험', owner: false }); await sleep(600);
      if (await vis('[data-hdr-me]')) { await openName(); ok((await pg.locator('[data-me="damage"]').count()) === 0, '임원진에게 데미지 예약 없음'); }
      else ok(false, '임원진 이름으로 새 화면이 안 떴다', await pg.locator('#root').innerText());
    });
    await step('탭 · 칩 · 미르 자리', async () => {
      await mount();
      await click('[data-board2="head"] [data-chief-tab="manage"]'); let s = await state();
      ok(s.bar && !s.row, '도구 탭에서도 한 줄 머리');
      ok(await vis('[data-chief-health-door]'), '[도구] 에 항차 건강 점검 문');
      await click('[data-board2="head"] [data-chief-tab="progress"]'); ok((await state()).bar, '진행·마감 탭');
      await click('[data-board2="head"] [data-chief-tab="board"]');
      await click('[data-chief-idle-toggle]'); ok(await vis('text=예정 선박'), '[자료·브리핑] 옆 칸');
      await mount(); await click('[data-board2="head"] [data-chief-mir]'); ok((await calls()).join() === 'mir', '[미르] 누름', await calls());
      await click('[data-board2="head"] [data-chief-chip="collector"]'); ok(/health/.test(await pg.evaluate(() => location.hash)), '수집기 칩 → 건강 점검');
    });
    await step('화면·소리·글자 — 크게 · 지금 화면으로', async () => {
      await mount(); await item('display');
      await click('[data-text-step="2"]');
      ok((await pg.evaluate(() => document.documentElement.getAttribute('data-text'))) === 'large' && await vis('[data-ds-screen="board"]'), '[크게] 뒤에도 창이 안 닫힌다');
      await click('[data-ds-screen="board"] [data-ds-screen-pick="0"]');
      const s = await state();
      ok(s.row && !s.bar && s.strip && await vis('[data-ds-screen="board"]'), '«지금 화면» — 지금 머리와 상태 줄, 창은 그대로', JSON.stringify(s));
      await click('[data-ds-screen="board"] [data-ds-screen-pick="1"]');
      const t = await state(); ok(!t.row && t.bar, '다시 «새 화면» — 한 줄', JSON.stringify(t));
    });
    await step('새 화면이 죽으면', async () => {
      await mount({ html: 'crash' }); ok((await state()).bar, '죽이기 전에는 한 줄');
      await pg.evaluate(() => window.__crash()); await sleep(600);
      const s = await state();
      ok(s.row && !s.bar && s.strip && s.board && await vis('text=새 화면을 그리지 못해 지금 화면으로 보입니다'), '지금 머리 · 지금 상태 줄 · 지금 보드 · 한 줄 안내', JSON.stringify(s));
      ok(await vis('[data-hdr-namebtn]') && !(await vis('text=크래시')), '로그아웃 길(⋮)이 있고 크래시 창이 아니다');
    });
    await step('폰과 지금 화면 — 앞 판과 글자까지', async () => {
      const html = async (o) => { await mount(o); await sleep(900); return pg.evaluate(() => document.getElementById('root').innerHTML.replace(/:r[0-9a-z]+:/g, '')); };
      for (const [tag, o] of [['폰 390(켬)', { w: 390, h: 780, board: true }], ['폰 699(켬)', { w: 699, h: 780, board: true }], ['폰 390(끔)', { w: 390, h: 780, board: false }], ['컴 1600(끔)', { board: false }], ['컴 1366(끔·조회만)', { w: 1366, h: 768, board: false, props: { view: true } }], ['컴 1600(끔·오프라인)', { board: false, props: { online: false } }]]) {
        const a = await html({ ...o, html: 'old' }), b = await html({ ...o, html: 'now' });
        let i = 0; while (i < a.length && a[i] === b[i]) i++;
        ok(a.length > 500 && a === b, tag + ' — 같다', `@${i} 옛 «${a.slice(i - 80, i + 100)}» 새 «${b.slice(i - 80, i + 100)}»`);
      }
    });
    await step('App.jsx 는 그대로', async () => {
      const a = fs.readFileSync(path.join(ROOT, 'src/App.jsx'), 'utf8');
//  이 검사가 지키는 것은 30분 무조작 자동 로그아웃이다. 그 토막만 앞 판과 견준다 — 이름을 바꾼 함수(noIdleLogout = isChief)와 끝난 배 판의 자리 닫기(setPlaceWho)는 같은 것으로 본다.
      const cut = (t) => { const i = t.indexOf('30분 무조작 자동 로그아웃 (사용자 요청)'); const j = t.indexOf('}, [inspector, forceLoginScreen]);', i); return i < 0 || j < 0 ? '' : t.slice(i, j).replace(/noIdleLogout\(/g, 'isChief(').replace(/ setPlaceWho\(''\);/g, '').replace(/^.*loggingOutRef.*$/gm, '').replace(/^ *loginSeqRef\.current \+= 1;   \/\/ 27\.01\.006: 기다리던 로그인 답은 버린다$/m, '').replace(/\s+/g, ' '); };   // 27.01.006: 늦게 온 로그인 답을 버리는 그 한 줄만 뺀다(로그아웃 동작은 그대로)
      const staff = fs.readFileSync(path.join(ROOT, 'src/staffList.js'), 'utf8');
      ok(cut(a) && cut(a) === cut(git('src/App.jsx')), 'App.jsx 의 30분 자동 로그아웃은 앞 판 그대로다');
      ok(!/noIdleLogout\(/.test(a) || /export const noIdleLogout = \(name\) => isChief\(name\);/.test(staff), '자동 로그아웃에서 빠지는 사람은 isChief 그대로다');
    });
    ok(!perr.filter((e) => !/일부러 죽임/.test(e)).length, '페이지 오류 없음', perr.slice(0, 3).join(' | '));
  } finally { await browser.close(); fs.rmSync(TMP, { recursive: true, force: true }); }
  console.log(`\n${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log(e.stack || e); process.exit(1); });
