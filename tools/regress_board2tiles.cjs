// 수석 상황판 새 화면 4단계(숫자판 · 경고 줄 · 다음 배 줄) 크로뮴 검사 — 12-12 14:00 되감기(craneCrew 도 그 시각까지)와 맞바꿈 배를 그려 장면·저장 몸통·잘리는 글 0 을 잰다.
//   실행 — node tools/regress_board2tiles.cjs [repoRoot]. SHOTS=<폴더> 면 사진을 남긴다. firebase 는 메모리 스텁, 바깥 요청은 막는다.
const fs = require('fs');
const os = require('os');
const path = require('path');
const ROOT = path.resolve(process.argv[2] || process.cwd());
let pw; try { pw = require(path.join(ROOT, 'node_modules/playwright')); } catch (e) { pw = require('playwright'); }
const CHROME = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium/chrome-linux/chrome'].find((p) => fs.existsSync(p));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'b2tile-'));
const SHOTS = process.env.SHOTS || '';
//   견줄 앞 판을 옮기는 법 — 새 main 위에 가지를 얹으면 BASE 를 git rev-parse --short origin/main 의 값으로(연막 셋 모두).
const { page, buildCss } = require('./board2_page.cjs')({ ROOT, TMP, BASE: 'f6a3b2e7' });
const { rewind } = require('./board2_rewind.cjs');
let n = 0, bad = 0;
const ok = (c, m, extra) => { n++; if (c) console.log('  ✓ ' + m); else { bad++; console.log('  ✗ ' + m + (extra === undefined ? '' : ' → ' + String(extra).slice(0, 600))); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fx = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures', f), 'utf8'));
const clone = (o) => JSON.parse(JSON.stringify(o));
const OWNER = fs.readFileSync(path.join(ROOT, 'src/adminGuard.js'), 'utf8').match(/OWNER_NAME\s*=\s*'([^']+)'/)[1];

const FX = fx('board2_voys.json');
const T = Date.parse('2026-12-12T14:00:00+09:00');
const [DPRT, RZOR, ATPR] = ['DPRT_2614N', 'RZOR_R137E', 'ATPR_2654E'].map((k) => { const v = rewind(FX[k], T); delete v.info.terminalStatus; return [k, v]; });   // 터미널 상태는 끝난 값만 남아 있어 뺀다(14:00 에는 일하는 중)
const F4 = fx('chief424_board.json').voyages;
const EXTRA = Object.keys(F4).filter((k) => (F4[k].discharge || F4[k].loading) && !/^(DPRT|RZOR|ATPR)/.test(k)).slice(0, 2).map((k) => { const v = clone(F4[k]); delete v.info.terminalStatus; return [k, v]; });
const MC = fx('mgnpick545_mcsn647n_1040.json');
const MC_NOW = (() => { let t = 0; for (const m of ['discharge', 'loading']) for (const r of Object.values(MC[m]?.completed || {})) t = Math.max(t, r.at || 0); return t + 60 * 60000; })();

(async () => {
  const css = buildCss();
  const H = { now: await page('now', { css }) };
  const browser = await pw.chromium.launch({ executablePath: CHROME });
  const perr = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
    await ctx.route(/^https?:/, (r) => r.abort());
    const pg = await ctx.newPage();
    pg.setDefaultTimeout(4000);
    pg.on('pageerror', (e) => perr.push(String(e).slice(0, 200)));
    pg.on('dialog', (d) => d.accept());
    const mount = async (list, { w = 1600, h = 900, now = T, board = true, inspector = '김성일', large = false, bright = null, hbAge = 60000, idle = list.map((x) => x[0]), wait = 900 } = {}) => {
      await pg.setViewportSize({ width: w, height: h });
      await pg.clock.setFixedTime(new Date(now));
      await pg.goto('file://' + H.now);
      const voyages = Object.fromEntries(list);
      const inspectors = Object.fromEntries(idle.map((k, i) => [`검수원${i + 1}`, { name: `검수원${i + 1}`, lastActive: now - 10000, lastVoyage: k, lastMode: 'loading', workMode: 'work', loggedIn: true }]));
      await pg.evaluate(({ board, large, bright, voyages }) => {
        localStorage.clear();
        if (board) localStorage.setItem('t1_scr_board', '1');
        if (large) document.documentElement.setAttribute('data-text', 'large');
        if (bright) document.documentElement.setAttribute('data-bright', bright);
        window.__calls = []; window.__memlog = []; window.__memdb = JSON.parse(JSON.stringify({ voyages }));
      }, { board, large, bright, voyages });
      await pg.evaluate((p) => window.__H.mount(p), { voyages, inspectors, inspector, hb: { at: now - hbAge, ts: now - hbAge, lastRun: now - hbAge, cycleMin: 1, version: 't' }, owner: false });
      await sleep(wait);
    };
    const tile = (k) => pg.locator(`[data-tile="${k}"]`);
    const text = async (k) => (await tile(k).innerText()).replace(/\s+/g, ' ');
    const count = (s) => pg.locator(s).count();
    const step = async (title, fn) => { if (process.env.ONLY && !title.includes(process.env.ONLY)) return; console.log('■ ' + title); try { await fn(); } catch (e) { ok(false, title + ' — 도중에 멈춤', e.message.split('\n')[0]); } };
    //  잘리는 글 — 칸 밖 · 넘침을 감추는 상자 밖 · 다른 글과 겹침.
    const measure = () => pg.evaluate(() => {
      const out = [];
      for (const box of document.querySelectorAll('[data-tile], [data-tile-departed], [data-next-line], [data-board2="head"]')) {
        const B = box.getBoundingClientRect(); const rs = [];
        const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
        for (let t = w.nextNode(); t; t = w.nextNode()) {
          if (!t.textContent.trim()) continue;
          const el = t.parentElement; if (!el.getClientRects().length || el.closest('[data-warn-panel], [data-hdr-menu], [data-tile-scroll], [data-head-next], [data-only-layout], .fs-keep')) continue;
          const r = document.createRange(); r.selectNodeContents(t);
          for (const q of r.getClientRects()) {
            if (q.width < 1) continue;
            const s = t.textContent.trim().slice(0, 16);
            if (q.left < B.left - 1 || q.right > B.right + 1 || q.top < B.top - 2 || q.bottom > B.bottom + 2) out.push(`밖 ${box.dataset.tile || ''} «${s}»`);
            for (let p = el; p && p !== box.parentElement; p = p.parentElement) {
              const c = getComputedStyle(p); if (c.overflow === 'visible') continue;
              const P = p.getBoundingClientRect(); if (q.left < P.left - 1 || q.right > P.right + 1 || q.top < P.top - 3 || q.bottom > P.bottom + 3) { out.push(`가림 ${box.dataset.tile || ''} «${s}»`); break; }
            }
            rs.push({ q, s, el });
          }
        }
        for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
          const a = rs[i].q, b = rs[j].q; if (rs[i].el === rs[j].el) continue;
          const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (x > 2 && y > Math.min(a.height, b.height) * 0.3) out.push(`겹침 ${box.dataset.tile || ''} «${rs[i].s}» «${rs[j].s}»`);
        }
      }
      const de = document.documentElement;
      if (de.scrollHeight > innerHeight || de.scrollWidth > innerWidth) out.push(`페이지 스크롤 ${de.scrollHeight - innerHeight}·${de.scrollWidth - innerWidth}`);
      //  남은 수가 그 칸에서 가장 큰 글자
      for (const box of document.querySelectorAll('[data-tile]')) {
        const nums = [...box.querySelectorAll('[data-tile-num]')]; if (!nums.length) continue;
        const min = Math.min(...nums.map((e) => parseFloat(getComputedStyle(e).fontSize)));
        const other = [...box.querySelectorAll('*')].filter((e) => !e.closest('[data-tile-num]') && [...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) >= min);
        if (other.length) out.push(`수보다 큰 글 ${box.dataset.tile} «${other[0].textContent.slice(0, 16)}» ${getComputedStyle(other[0]).fontSize} ≥ ${min}`);
      }
      return out;
    });

    const three = [DPRT, RZOR, ATPR], four = [...three, EXTRA[0]], five = [...four, EXTRA[1]];
    await step('척수별 모양', async () => {
      for (const k of [1, 2]) {
        await mount(three.slice(0, k));
        ok((await count('[data-tile][data-tile-kind="picture"]')) === k && (await count('[data-board-row]')) === 0 && (await count('[data-next-line]')) === 0 && (await count('[data-head-next]')) === 1 && (await count('[data-chief-zoom]')) === 1, `${k}척 — 그림판 · 아래 줄 없음 · 머리에 다음 배 · 확대`);
        ok((await pg.locator('[data-tile] [data-only-layout]').count()) >= 1 && (await count('[data-tile] [data-legend-oldtables]')) >= 1 && (await count('[data-tile-zoom]')) === (k === 2 ? 2 : 0) && (await count('[data-tile-bay]')) === 0, `${k}척 — 베이 그림 · 별첨 · ${k === 2 ? '[크게]' : '[크게] 없음'}`);
      }
      await mount(three.slice(0, 2));
      await tile('RZOR_R137E').locator('[data-tile-zoom]').click(); await sleep(500);
      ok((await count('[data-tile]')) === 1 && (await count('[data-tile-close]')) === 1 && (await tile('RZOR_R137E').evaluate((e) => e.getBoundingClientRect().height)) > 700, '[크게] — 그 배만 가득 · [닫기]');
      await pg.locator('[data-tile-close]').click(); await sleep(400); ok((await count('[data-tile]')) === 2, '[닫기] — 두 척으로');
      await mount(three); ok((await count('[data-tile]')) === 3 && (await count('[data-board-row]')) === 0 && (await count('[data-next-line]')) === 1 && (await count('[data-chief-zoom]')) === 0, '3척 — 숫자판 셋 · 다음 배 줄 · 확대 없음');
      const h = await tile('DPRT_2614N').evaluate((e) => e.getBoundingClientRect().height);
      ok(h >= 232, '1600×900 세 척 칸 높이 232 이상', h);
      ok((await pg.locator('[data-next-line]').evaluate((e) => Math.round(e.getBoundingClientRect().height))) === 48, '다음 배 줄 48');
      await mount(five);
      const m = await pg.evaluate(() => { const L = document.querySelector('[data-chief-board="tiles"] [data-tile-list]'); const R = L.getBoundingClientRect(); return { sc: L.scrollHeight > L.clientHeight + 4, vis: [...L.querySelectorAll('[data-tile]')].filter((e) => e.getBoundingClientRect().bottom <= R.bottom + 2).length }; });
      ok(m.sc && m.vis === 4, '5척 — 넷이 보이고 다섯째는 목록 안 스크롤', JSON.stringify(m));
      const dep = clone(EXTRA[0]); dep[1].info.terminalStatus = 'departed';
      await mount([...three, dep]);
      ok((await count('[data-tile]')) === 3 && (await count('[data-tile-departed]')) === 1 && /출항/.test(await pg.locator('[data-tile-departed]').innerText()) && (await pg.locator('[data-tile-departed]').evaluate((e) => Math.round(e.getBoundingClientRect().height))) === 48, '출항한 배는 척수에 안 세고 48 한 줄');
    });
    await step('장면 — 12-12 14:00', async () => {
      await mount(three);
      const d = await text('DPRT_2614N'), r = await text('RZOR_R137E'), a = await text('ATPR_2654E');
      ok(/368/.test(d) && /양하 181 끝 13:42/.test(d) && /선적 남음/.test(d) && /지난 1시간 84대/.test(d) && !/이 속도면/.test(d), '한 방향만 — DPRT 368 · 양하 181 끝 13:42 · 84대 · 시각 없음', d);
      ok(/18/.test(r) && /117/.test(r) && (await tile('RZOR_R137E').locator('[data-tile-num]').count()) === 2, '두 방향 — RZOR 18 · 117', r);
      ok(/55/.test(a) && /베이 6\b/.test(a) && /베이 20/.test(a) && /이 속도면 14시 반쯤/.test(a) && /양하 279 끝 어제 17:20/.test(a), 'ATPR 55 · 베이 6 · 20 · 시각 · 어제 끝', a);
      ok(/양하 남음/.test(r) && /선적 남음/.test(r) && /(남은|완료) —/.test(await text('DPRT_2614N')), '«남음» · 세 척은 완료·남은 베이 한 줄', r);
      ok(/베이 3\b/.test(d) && /베이 25/.test(d) && /베이 38/.test(d) && /선적 11대/.test(d) && /양하 99/.test(d), 'DPRT 호기 셋', d);
      ok(/호기는 안 옴/.test(r) && /베이 \d/.test(r), '묶음 베이 — RZOR', r);
      ok(!/전부 끝/.test(await pg.locator('[data-tile-list]').innerText()), '«전부 끝» 없음');
      const before = await pg.locator('#root').innerHTML(); await tile('DPRT_2614N').click({ position: { x: 300, y: 60 } }); await sleep(200);
      ok((await count('[data-tile]')) === 3 && (await count('[data-board-row]')) === 0 && !(await pg.evaluate(() => window.__calls.length)), '배 칸을 눌러도 아무것도 안 바뀐다', before.length);
      await tile('DPRT_2614N').locator('[data-tile-open]').click(); ok((await pg.evaluate(() => window.__calls.join())) === 'voyage', '[항차]');
      await tile('DPRT_2614N').locator('[data-tile-bay]').click(); await sleep(400);
      ok((await count('[data-tile="DPRT_2614N"][data-tile-kind="picture"]')) === 1 && (await count('[data-tile]')) === 1 && (await count('[data-tile] [data-only-layout]')) >= 3, '[베이 그림] — 그 배만 그림판');
      await pg.locator('[data-tile-close]').click(); await sleep(300); ok((await count('[data-tile]')) === 3, '[닫기] — 숫자판으로');
    });
    await step('장면 — 만든 것', async () => {
      const mk = (fn, src = DPRT) => { const v = clone(src[1]); fn(v); return [src[0], v]; };
      const run = async (scene, o = {}) => { await mount([scene, RZOR, ATPR], o); return text(scene[0]); };
      let s = await run(mk((v) => { for (const m of ['discharge', 'loading']) { delete v[m].completed; delete v[m].termWork; } delete v.info.termStat; delete v.info.qcWork; }));
      ok(/시작 전/.test(s) && /양하 181/.test(s) && /선적 413/.test(s) && /아직 완료가 없습니다/.test(s) && !/속도면/.test(s), '시작 전', s);
      s = await run(mk((v) => { delete v.loading.completed; delete v.loading.termWork; delete v.info.qcWork; }));
      ok(/413 ?대? ?아직|아직/.test(s) && (await tile('DPRT_2614N').locator('[data-tile-num][data-dim]').count()) === 1, '사이 — 남은 방향을 같은 크기로 흐리게 «아직»', s);
      s = await run(mk((v) => { for (const m of ['discharge', 'loading']) { const c = v[m].completed || {}; for (const [k, e] of Object.entries(v[m].records || {})) if (!c[k]) c[k] = { at: T - 60000, by: 'x' }; for (const [k, e] of Object.entries(v[m].ediContainers || {})) if (!c[e.cn || k]) c[e.cn || k] = { at: T - 60000, by: 'x' }; v[m].completed = c; } }));
      ok(/끝 (13:59|14:00)/.test(s) && !/전부 끝/.test(s), '끝 — «끝 14:00»', s);
      s = await run(mk((v) => { for (const m of ['discharge', 'loading']) for (const c of Object.values(v[m].completed || {})) c.at -= 3 * 3600000; v.info.termStat = { at: T - 60000, dis: { tot: 181, done: 181, rest: 0 }, lod: { tot: 413, done: 293, rest: 120 } }; v.info.pier = v.info.pier || 'PCTC'; delete v.info.craneCrew; v.info.terminalStatus = 'working'; v.info.workStartAt = '2026-12-12 08:00'; delete v.info.workEndAt; }), { idle: ['RZOR_R137E', 'ATPR_2654E'] });
      ok(/앱 입력 \d시간 전/.test(s) && /터미널 남은 양하 0 · 선적 120/.test(s) && /앱/.test(s) && (await tile('DPRT_2614N').locator('[data-tile-num][data-dim]').count()) > 0, '앱 입력 멈춤 — 노란 글 · 터미널 남은 수 · 앱 수는 흐리게', s);
      await mount(three, { hbAge: 14 * 60000 });
      ok(/수집기 끊김 14분/.test(await pg.locator('[data-board2="head"]').innerText()) && !/이 속도면/.test(await text('ATPR_2654E')), '수집기 끊김 — 칩 빨강 · 시각 없음');
    });
    await step('AI 글', async () => {
      const v = clone(DPRT[1]); delete v.info.craneCrew;
      for (const m of ['discharge', 'loading']) for (const c of Object.values(v[m].completed || {})) { c.by = ''; }
      await mount([[DPRT[0], v], RZOR, ATPR], { inspector: '이강익' });
      ok((await count('[data-tile-list] [data-tile-ai]')) === 0 && !/\bAI\b/.test(await pg.locator('[data-tile-list]').innerText()), '다른 수석에게는 «AI» 없음');
      await mount([[DPRT[0], v], RZOR, ATPR], { inspector: OWNER });
      ok((await count('[data-tile-list] [data-tile-ai]')) > 0, '검수사에게는 작게 있다', await pg.locator('[data-tile-list]').innerText().catch(() => '없음'));
    });
    await step('자료 볼 배 · 다음 배 · 옆 칸', async () => {
      await mount([...three, ['TNJP_1E', { info: { vsl: 'TNJP', voy_d: '26391E', pier: 'PCTC', planDate: '2026-12-12 20:00 ~ 2026-12-13 04:00' } }]], { idle: three.map((x) => x[0]) });
      await pg.waitForSelector('[data-head-issues]', { timeout: 4000 });
      const s = await pg.locator('[data-head-issues]').innerText();
      ok(/자료 볼 배 \d+척|자료 이상 없음/.test(s) && (await count('[data-chief-chip="health"], [data-chief-chip="missing"]')) === 0, '머리줄 [자료 볼 배] 하나', s);
      ok(/다음 배 TNJP 26391E.*12\/12 20:00 입항/.test(await pg.locator('[data-next-line]').innerText()), '다음 배 줄', await pg.locator('[data-next-line]').innerText());
      await pg.locator('[data-next-line] [data-chief-idle-toggle]').click(); await sleep(500);
      ok((await count('[data-chief-idle-side]')) === 1 && (await count('[data-tile]')) === 3, '[자료·브리핑] 옆 칸');
      const m = await measure(); ok(!m.length, '옆 칸을 연 채 잘리는 글 0', m.slice(0, 6).join(' | '));
    });
    await step('경고 줄 · 저장 몸통', async () => {
      const mc = ['MCSN_647N', MC]; const list = [mc, RZOR, ATPR];
      const wipe = (log) => JSON.stringify(log);
      for (const [label, act] of [['맞교환 확정', 'swap'], ['MGN 확정', 'mgn']]) {
        await mount(list, { now: MC_NOW, board: false });
        await pg.locator(`[data-board-row="MCSN_647N"] [data-mgn-act="${act}"]`).click(); await sleep(500);
        const oldLog = await pg.evaluate(() => window.__memlog);
        await mount(list, { now: MC_NOW });
        const line = tile('MCSN_647N').locator('[data-warn-line]');
        const blink = await line.evaluate((e) => getComputedStyle(e).animationName);
        const h0 = await tile('MCSN_647N').evaluate((e) => e.getBoundingClientRect().height);
        await line.click(); await sleep(200);
        const P = await pg.locator('[data-warn-panel]').evaluate((e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, W: innerWidth, H: innerHeight }; });
        const h1 = await tile('MCSN_647N').evaluate((e) => e.getBoundingClientRect().height);
        ok(blink !== 'none' && h0 === h1 && P.t >= 0 && P.b <= P.H + 1 && P.l >= 0 && P.r <= P.W + 1, `빨간 줄 깜박 · 펴도 칸 높이 그대로 · 화면 안(${label})`, JSON.stringify({ blink, h0, h1, P }));
        await pg.locator(`[data-warn-panel] [data-mgn-act="${act}"]`).click(); await sleep(500);
        const newLog = await pg.evaluate(() => window.__memlog);
        ok(oldLog.length > 0 && wipe(oldLog) === wipe(newLog), `[${label}] 저장 몸통이 지금 화면과 같다(${oldLog.length}번 쓰기)`, wipe(oldLog).slice(0, 200) + ' ≠ ' + wipe(newLog).slice(0, 200));
      }
      //  풀기 — 확정해 둔 상태에서 양쪽에서 누른다.
      const after = fx('mgnpick545_mcsn647n_1640_after.json');
      const v = clone(MC); const k = await (async () => { await mount(list, { now: MC_NOW }); await tile('MCSN_647N').locator('[data-warn-line]').click(); return pg.locator('[data-warn-panel] [data-chief-swap-pair]').first().getAttribute('data-chief-swap-pair'); })();
      Object.assign(v.discharge.records[k], { mgn_pick: 'chief', mgn_picked_by: '김성일', mgn_picked_at: MC_NOW - 1000 });
      const l2 = [['MCSN_647N', v], RZOR, ATPR];
      await mount(l2, { now: MC_NOW, board: false }); await pg.locator('[data-board-row="MCSN_647N"] [data-mgn-act="unmgn"]').click(); await sleep(500);
      const o = await pg.evaluate(() => window.__memlog);
      await mount(l2, { now: MC_NOW }); await tile('MCSN_647N').locator('[data-warn-line]').click(); await pg.locator('[data-warn-panel] [data-mgn-act="unmgn"]').click(); await sleep(500);
      const w = await pg.evaluate(() => window.__memlog);
      ok(o.length > 0 && wipe(o) === wipe(w), '[풀기] 저장 몸통이 같다', wipe(o).slice(0, 150) + ' ≠ ' + wipe(w).slice(0, 150));
    });
    await step('그림판 잘림', async () => {
      if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
      for (const [tag, list, focus] of [['1척', [DPRT]], ['2척', [DPRT, RZOR]], ['2척_ATPR', [ATPR, DPRT]], ['그배만', three, 'DPRT_2614N']]) for (const [w, h] of [[1600, 900], [1920, 1080], [1366, 768], [1600, 780]]) for (const [th, b, lg] of [['어두운', null], ['밝은', '4'], ['크게', null, true]]) {
        if (lg && !(w === 1366)) continue;
        await mount(list, { w, h, bright: b, large: !!lg });
        if (focus) { await tile(focus).locator('[data-tile-bay]').click(); await sleep(700); }
        const m = await measure(); ok(!m.length, `${tag} ${w}×${h} ${th}`, m.length + '곳 ' + m.slice(0, 5).join(' | '));
        if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, `${tag}_${w}x${h}_${th}.png`) });
      }
    });
    //  두 척 그림 칸 — 지금 배치보다 작아지는 배가 없어야 한다. 실자료 폴더(BOARD2_VOY)가 있을 때만.
    await step('두 척 크기 33', async () => {
      const dir = process.env.BOARD2_VOY; if (!dir) return;
      const scales = () => pg.evaluate(() => [...document.querySelectorAll('[data-board-row], [data-tile]')].map((row) => [...row.querySelectorAll('[data-only-layout]')].map((l) => { const p = l.firstElementChild; return p && p.offsetHeight ? p.getBoundingClientRect().height / p.offsetHeight : 0; }).filter(Boolean)).map((a) => (a.length ? Math.min(...a) : 0)));
      //  세 번 내리 같은 값이 나올 때까지 잰다(그림이 올라오고 배마다 하나의 배율로 모인 뒤).
      const settle = async () => { let prev = '', same = 0; for (let i = 0; i < 24 && same < 3; i++) { await sleep(150); const s = JSON.stringify(await scales()); same = s === prev ? same + 1 : 0; prev = s; } return JSON.parse(prev); };
      const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json') && !f.startsWith('_') && (!process.env.PICK || f.startsWith(process.env.PICK))).sort();
      for (const [w, h] of (process.env.SIZES ? process.env.SIZES.split(',').map((x) => x.split('x').map(Number)) : [[1600, 900], [1920, 1080], [1366, 768], [1600, 780]])) {
        let cmp = 0, small = [], bigger = 0, none = 0, rowUsed = 0, sum = 0;
        for (const f of files) {
          const raw = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), key = f.slice(0, -5);
          const at = []; for (const m of ['discharge', 'loading']) for (const r of Object.values(raw[m]?.completed || {})) if (r?.at) at.push(r.at);
          if (!at.length) { none++; continue; }
          at.sort((a, b) => a - b); const t = at[Math.floor(at.length / 2)];
          const v = rewind(raw, t); delete v.info.terminalStatus;
          const list = [[key, v], [key + '_b', clone(v)]];
          await mount(list, { w, h, now: t + 60000, board: false, wait: 250 }); const a = await settle();
          await mount(list, { w, h, now: t + 60000, wait: 250 }); const b = await settle();
          rowUsed += await count('[data-only-layout="row"]');
          if (!a[0]) { none++; continue; }
          cmp++; sum += b[0] / a[0]; if (b[0] < a[0] - 0.003 || b[1] < a[1] - 0.003) small.push(`${key} ${a[0].toFixed(3)}→${b[0].toFixed(3)}`); else if (b[0] > a[0] + 0.003) bigger++;
        }
        ok((cmp > 20 || !!process.env.PICK) && !small.length, `${w}×${h} 두 척 — ${cmp}항차 견줌 · 커짐 ${bigger} · 그림 없음 ${none} · 옆 배치 장 ${rowUsed} · 평균 ${(sum / cmp).toFixed(2)}배`, small.join(' | '));
      }
    });
    await step('검수 1차', async () => {
      //  자료가 어긋난 배(리스트가 EDI 보다 15% 넘게 많다)가 일하는 중 — 지금 화면의 «검증 필요»와 같은 판정.
      const bad1 = clone(ATPR[1]); const sec = bad1.discharge; const ne = Object.keys(sec.ediContainers || {}).length;
      sec.records = sec.records || {}; for (let i = Object.keys(sec.records).length; i < Math.ceil(ne * 1.4); i++) { const cn = `TSTU${String(1000000 + i)}`; sec.records[cn] = { cn, iso: '22G1', fe: 'F' }; }
      const list = [[ATPR[0], bad1], RZOR, DPRT];
      await mount(list, { board: false });
      const chip = await pg.locator('[data-chief-chip="health"]').innerText();
      await mount(list);
      await pg.waitForSelector('[data-head-issues]', { timeout: 4000 });
      const head = await pg.locator('[data-head-issues]').innerText();
      const wl = await tile(ATPR[0]).locator('[data-warn-line]').allInnerTexts();
      ok(/검증 필요 \d+항차/.test(chip) && /자료 볼 배 [1-9]/.test(head) && /검증 필요 — 양하 수량불일치 EDI \d+·리스트 \d+/.test(wl.join()), '어긋난 배 — 지금 «검증 필요» ↔ 머리 [자료 볼 배] · 배 칸 경고', `${chip} / ${head} / ${wl}`);
      //  «작업 중 N척» 은 출항한 배를 뺀다. 다르면 출항 척수를 말한다.
      const dep = clone(EXTRA[0]); dep[1].info.terminalStatus = 'departed';
      await mount([...three, dep]);
      const wk = await pg.locator('[data-head-item="working"]').innerText();
      ok(/작업 중 3척 · 출항 1척/.test(wk), '출항한 배는 «작업 중»에서 빼고 따로', wk);
      const d2 = [DPRT, RZOR].map((x) => { const v = clone(x[1]); v.info.terminalStatus = 'departed'; return [x[0], v]; });
      await mount(d2);
      ok(/작업 중 0척 · 출항 2척/.test(await pg.locator('[data-board2="head"]').innerText()), '모두 출항 — «작업 중 0척»', await pg.locator('[data-board2="head"]').innerText());
      //  «다음 배» 머리 글 — 잘라 적지 않는다(안 들어가면 뺀다). 배 이름과 때는 남긴다.
      const nx = ['TNJP_1E', { info: { vsl: 'TNJP', voy_d: '26391E', pier: 'PCTC', planDate: '2026-12-12 20:00 ~ 2026-12-13 04:00' } }];
      for (const [w, h, attr] of [[1600, 900, {}], [1366, 768, {}], [1920, 1080, {}], [1600, 900, { large: true }], [1366, 768, { large: true }]]) {
        await mount([DPRT, RZOR, nx], { w, h, idle: [DPRT[0], RZOR[0]], ...attr, wait: 1600 });
        const r = await pg.evaluate(() => { const e = document.querySelector('[data-head-next]'); return e ? { t: e.textContent, over: e.scrollWidth - e.clientWidth } : null; });
        ok(!r || !r.t || (r.over <= 0 && /TNJP/.test(r.t) && /\d\d:\d\d/.test(r.t)), `${w}×${h}${attr.large ? ' 크게' : ''} 머리 «다음 배» — 잘리지 않고 이름·때`, JSON.stringify(r));
      }
      await mount([DPRT, RZOR, nx], { w: 1920, h: 1080, idle: [DPRT[0], RZOR[0]], wait: 1600 });
      ok(/다음 배 TNJP 26391E.*12\/12 20:00 입항/.test(await pg.locator('#root [data-board2="head"]').innerText()), '1920 에서는 «다음 배»가 보인다', await pg.locator('[data-board2="head"]').innerText());
      //  세로 스크롤 0 — 글자 크게 · 3안, 3~5척.
      for (const [tag, list3] of [['3척', three], ['4척', four], ['5척', five]]) for (const [th, skin] of [['크게', null], ['3안', '3']]) for (const [w, h] of [[1600, 900], [1366, 768]]) {
        await mount(list3, { w, h, large: true });
        if (skin) { await pg.evaluate(() => document.documentElement.setAttribute('data-skin', '3')); await sleep(1300); }
        const r = await pg.evaluate(() => { const l = document.querySelector('[data-next-line]'); return { page: document.documentElement.scrollHeight - innerHeight, line: l ? l.scrollHeight - l.clientHeight : 0 }; });
        ok(r.page <= 0 && r.line <= 0, `${tag} ${w}×${h} ${th} — 세로 스크롤 0`, JSON.stringify(r));
      }
      //  경고 펼친 창 — 창 크기가 바뀌면 닫는다.
      await mount([['MCSN_647N', MC], RZOR, ATPR], { now: MC_NOW });
      await tile('MCSN_647N').locator('[data-warn-line]').click(); await sleep(200);
      await pg.setViewportSize({ width: 1400, height: 850 }); await sleep(400);
      ok((await count('[data-warn-panel]')) === 0, '창 크기가 바뀌면 펼친 경고를 닫는다');
      //  다른 탭에서 [자료 볼 배] — 옆 칸이 열려 있던 채면 닫지 말고 상황판에서 보인다.
      await mount(list); await pg.waitForSelector('[data-head-issues]');
      await pg.locator('[data-head-issues]').click(); await sleep(300);
      await pg.locator('[data-chief-tab="done"], [data-chief-tabs] [role="tab"]:nth-child(2)').first().click(); await sleep(300);
      await pg.locator('[data-head-issues]').click(); await sleep(400);
      ok((await count('[data-chief-idle-side]')) === 1, '다른 탭에서 [자료 볼 배] — 옆 칸이 열린 채 상황판');
    });
    await step('검수 2차 — 머리 수 = 옆 칸에서 볼 배', async () => {
      //  MCSN 647N(자료 대조·시프팅) · TMPZ 2044E(수량불일치, 라이브 사본에서 업체·이름 칸을 뺀 것) — 일하는 중.
      const tz = ['TMPZ_2044E', fx('board2_tmpz2044e.json')];
      for (const [tag, list, now] of [['MCSN 647N', [['MCSN_647N', MC], DPRT, RZOR, ATPR], MC_NOW], ['TMPZ 2044E', [tz, RZOR, DPRT], T]]) {
        await mount(list, { now, wait: 1500 });
        await pg.waitForSelector('[data-head-issues]', { timeout: 4000 });
        const shut = await pg.locator('[data-head-issues]').innerText();
        await pg.locator('[data-head-issues]').click(); await sleep(900);
        const panel = await pg.locator('[data-chief-idle-side]').innerText();
        const M = Number((panel.match(/특이사항 (\d+)척/) || [])[1]);
        const open = await pg.locator('[data-head-issues]').innerText();
        ok(M > 0 && shut === `자료 볼 배 ${M}척` && open === shut, `${tag} — 머리 [자료 볼 배] = 옆 칸 특이사항 ${M}척 · 초록 글 아님`, `닫힘 «${shut}» · 열림 «${open}» · 옆 칸 ${M}`);
      }
    });
    await step('돌려보냄 2 — 옆 칸 열림 · 닫힘', async () => {
      const lists = [['두척', [RZOR, DPRT], T], ['세척', three, T], ['네척', [['MCSN_647N', MC], DPRT, RZOR, ATPR], MC_NOW]];
      for (const w of (process.env.W ? process.env.W.split(',').map(Number) : [1000, 1100, 1280, 1366, 1600])) for (const [mode, large, skin] of [['보통', false, null], ['크게', true, null], ['3안', true, '3']]) for (const open of [true, false]) {
        const bads = [];
        for (const [tag, list, now] of lists) {
          await mount(list, { w, h: w >= 1600 ? 900 : 768, now, large, wait: 700 });
          if (skin) { await pg.evaluate(() => document.documentElement.setAttribute('data-skin', '3')); await sleep(500); }
          if (open) { const b = pg.locator('[data-head-issues], [data-chief-idle-toggle]').first(); await b.click(); }
          await sleep(900);
          const r = await pg.evaluate(() => ({
            small: [...document.querySelectorAll('[data-tile-num="discharge"], [data-tile-num="loading"]')].map((e) => Math.round(parseFloat(getComputedStyle(e).fontSize))).filter((v) => v < 28),
            chips: [...document.querySelectorAll('[data-crane-chip]')].map((e) => { const b = e.getBoundingClientRect(); const bay = e.querySelector('[data-crane-bay]'), lh = parseFloat(getComputedStyle(bay).fontSize) * 1.6;
              return b.width < 60 || e.scrollHeight > e.clientHeight + 1 || bay.getBoundingClientRect().height > Math.max(lh, 22) ? `${e.closest('[data-tile]').dataset.tile.slice(0, 4)}:${e.dataset.craneChip} ${Math.round(b.width)}×${e.clientHeight}/${e.scrollHeight} 베이${Math.round(bay.getBoundingClientRect().height)}` : null; }).filter(Boolean),
            panel: !!document.querySelector('[data-chief-idle-side]'), page: document.documentElement.scrollHeight - innerHeight }));
          const m = await measure();
          if (r.small.length || r.chips.length || m.length || r.page > 0 || r.panel !== open) bads.push(`${tag}${r.small.length ? ' 큰수 ' + r.small : ''}${r.chips.length ? ' 호기 ' + r.chips.slice(0, 3) : ''}${m.length ? ' 잘림' + m.length + ' ' + m.slice(0, 2) : ''}${r.page > 0 ? ' 스크롤' + r.page : ''}${r.panel !== open ? ' 옆칸?' : ''}`);
          if (SHOTS && open && mode === '3안' && (w === 1000 || w === 1366)) await pg.screenshot({ path: path.join(SHOTS, `side_${tag}_${w}.png`) });
        }
        ok(!bads.length, `${w} ${mode} 옆 칸 ${open ? '열림' : '닫힘'} — 큰 수 28 이상 · 호기 칸 · 잘림 0`, bads.join(' | '));
      }
    });
    await step('잘리는 글 0', async () => {
      if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
      for (const [tag, list] of [['3척', three], ['4척', four], ['5척', five]]) for (const [w, h] of [[1600, 900], [1920, 1080], [1366, 768]]) for (const [th, b] of [['어두운', null], ['밝은', '4']]) {
        await mount(list, { w, h, bright: b });
        const m = await measure();
        ok(!m.length, `${tag} ${w}×${h} ${th}`, m.length + '곳 ' + m.slice(0, 5).join(' | '));
        if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, `${tag}_${w}x${h}_${th}.png`) });
      }
      for (const [tag, list] of [['3척', three], ['5척', five], ['맞바꿈', [['MCSN_647N', MC], DPRT, RZOR, ATPR]]]) {
        await mount(list, { w: 1366, h: 768, large: true, now: tag === '맞바꿈' ? MC_NOW : T });
        const m = await measure(); ok(!m.length, `${tag} 1366×768 글자 크게`, m.length + '곳 ' + m.slice(0, 5).join(' | '));
        if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, `${tag}_1366x768_크게.png`) });
      }
    });
    //  글자가 실제로 칠해지는 자리로 잰다 — 호기 칸 밖으로 나간 글자 · 맨 밑 줄의 금을 넘은 글자. 줄 상자의 빈 여백은 잘림이 아니다.
    const inkCut = () => pg.evaluate(() => {
      const out = [], pen = document.createElement('canvas').getContext('2d');
      for (const tile of document.querySelectorAll('[data-tile]')) {
        const foot = tile.lastElementChild.getBoundingClientRect(), tw = document.createTreeWalker(tile, NodeFilter.SHOW_TEXT);
        for (let t = tw.nextNode(); t; t = tw.nextNode()) {
          const s = t.textContent.trim(), el = t.parentElement;
          if (!s || el.closest('[data-warn-panel], [data-warn-line], [data-only-layout], .fs-keep, [data-tile] > :last-child')) continue;
          const c = getComputedStyle(el); pen.font = `${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; const m = pen.measureText(s);
          const r = document.createRange(); r.selectNodeContents(t);
          for (const q of r.getClientRects()) {
            if (q.width < 1) continue;
            const base = q.top + m.fontBoundingBoxAscent * q.height / (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent), a = base - m.actualBoundingBoxAscent, b = base + m.actualBoundingBoxDescent;
            const chip = el.closest('[data-crane-chip]'), B = chip && chip.getBoundingClientRect();
            if (chip ? (a < B.top + 0.5 || b > B.bottom - 0.5) : !!el.closest('[data-fit="left"]') && b > foot.top + 2) out.push(`${tile.dataset.tile.slice(0, 4)}${chip ? `:${chip.dataset.craneChip}` : ''} «${s.slice(0, 8)}»`);
          }
        }
      }
      return out;
    });
    //  낮은 창(1280 이하 · 600~720) — 호기 칸의 윗줄(호기 번호)·아랫줄(대수)과 왼쪽 칸 글이 잘리거나 겹치지 않는다. 넉넉한 창에서는 좁히지 않는다.
    await step('낮은 창 — 네 척 · 큰 글자 · 옆 칸 · 경고 줄', async () => {
      const lists = [['네척경고', [['MCSN_647N', MC], DPRT, RZOR, ATPR], MC_NOW], ['네척', four, T]];
      for (const w of [1000, 1280]) for (const h of [600, 720]) for (const [mode, large, skin] of [['크게', true, null], ['3안', true, '3'], ['3안보통', false, '3']]) for (const open of [true, false]) {
        const bads = [];
        for (const [tag, list, now] of lists) {
          await mount(list, { w, h, now, large, wait: 500 });
          if (skin) { await pg.evaluate(() => document.documentElement.setAttribute('data-skin', '3')); await sleep(400); }
          if (open) await pg.locator('[data-head-issues], [data-chief-idle-toggle]').first().evaluate((e) => e.click());
          await sleep(700);
          const cut = await inkCut();
          const m = await measure();
          if (cut.length || m.length) bads.push(`${tag}${cut.length ? ' 글자 ' + cut.slice(0, 3) : ''}${m.length ? ' 잘림' + m.length + ' ' + m.slice(0, 2) : ''}`);
          if (SHOTS && open && mode === '3안' && h === 600) await pg.screenshot({ path: path.join(SHOTS, `low_${tag}_${w}x${h}.png`) });
        }
        ok(!bads.length, `낮은 창 ${w}×${h} ${mode} 옆 칸 ${open ? '열림' : '닫힘'} — 호기 칸 · 잘리는 글 0`, bads.join(' | '));
      }
      await mount(four, { w: 1600, h: 900 });
      ok((await count('[data-tile-list] [data-tight]')) === 0 && (await count('[data-tile-list] [data-fit]')) > 0, '넉넉한 창 — 좁히지 않는다');
      if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, 'wide_네척_1600x900.png') });
      //  글자가 잘리지 않는 때에는 좁히지 않는다 — 줄 상자만 넘친 네 조건(02b). 경고 배 왼쪽 선석 줄만은 맨 밑 금이 글자를 가로질러 줄 간격 1단을 둔다(글자 크기는 그대로).
      const W4 = [['MCSN_647N', MC], DPRT, RZOR, ATPR];
      for (const [tag, list, now, w, h, open] of [['네척경고 1366×600 닫힘', W4, MC_NOW, 1366, 600, false], ['네척경고 1000×600 닫힘', W4, MC_NOW, 1000, 600, false], ['네척경고 1366×600 열림', W4, MC_NOW, 1366, 600, true], ['네척 1366×768 닫힘', four, T, 1366, 768, false]]) {
        await mount(list, { w, h, now, large: true, wait: 500 });
        await pg.evaluate(() => document.documentElement.setAttribute('data-skin', '3')); await sleep(500);
        if (open) { await pg.locator('[data-head-issues], [data-chief-idle-toggle]').first().evaluate((e) => e.click()); await sleep(700); }
        const marks = await pg.evaluate(() => [...document.querySelectorAll('[data-tight]')].map((e) => `${e.closest('[data-tile]').dataset.tile.slice(0, 4)}:${e.dataset.craneChip || e.dataset.fit}=${e.dataset.tight}`));
        const m = await measure(), cut = await inkCut();
        const extra = marks.filter((x) => !(list === W4 && x === 'MCSN:left=1'));
        ok(!extra.length && !m.length && !cut.length, `3안 ${tag} — 글자가 안 잘리면 좁히지 않는다`, `표지 ${marks} · 잘림 ${m.slice(0, 3)} · ${cut.slice(0, 3)}`);
      }
    });
    ok(!perr.length, '페이지 오류 없음', perr.slice(0, 3).join(' | '));
  } finally { await browser.close(); fs.rmSync(TMP, { recursive: true, force: true }); }
  console.log(`\n${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log(e.stack || e); process.exit(1); });
