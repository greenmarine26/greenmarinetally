// 수석 상황판 새 화면 — 낮은 창(1366×768 · 1366×657 · 1280×600)에서 배 네 척의 글이 가려지거나 겹치지 않는지 크로뮴으로 잰다(글자 줄이기 3단 없이).
//   실행 — node tools/smoke_board2short.cjs [repoRoot]. SHOTS=<폴더> 면 사진을 남긴다. 실자료 없이 저장소 고정본만 쓴다.
const fs = require('fs');
const os = require('os');
const path = require('path');
const ROOT = path.resolve(process.argv[2] || process.cwd());
let pw; try { pw = require(path.join(ROOT, 'node_modules/playwright')); } catch (e) { pw = require('playwright'); }
const CHROME = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium/chrome-linux/chrome'].find((p) => fs.existsSync(p));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'b2short-'));
const SHOTS = process.env.SHOTS || '';
const { page, buildCss } = require('./board2_page.cjs')({ ROOT, TMP, BASE: 'HEAD' });
const { rewind } = require('./board2_rewind.cjs');
let n = 0, bad = 0;
const ok = (c, m, extra) => { n++; if (c) console.log('  ✓ ' + m); else { bad++; console.log('  ✗ ' + m + (extra === undefined ? '' : ' → ' + String(extra).slice(0, 500))); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fx = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures', f), 'utf8'));

const FX = fx('board2_voys.json');
const MC = fx('mgnpick545_mcsn647n_1040.json');
const NOW = (() => { let t = 0; for (const m of ['discharge', 'loading']) for (const r of Object.values(MC[m]?.completed || {})) t = Math.max(t, r.at || 0); return t + 60 * 60000; })();
const T = Date.parse('2026-12-12T14:00:00+09:00');
//  12-12 14:00 되감기를 MCSN 의 시각으로 민다 — 네 척이 같은 때에 일하는 중이게.
const shift = (o, d) => { if (!o || typeof o !== 'object') return; for (const k of Object.keys(o)) { if ((k === 'at' || k === 'leftAt' || k === 'ts') && typeof o[k] === 'number') o[k] += d; else shift(o[k], d); } };
const SHIPS = ['DPRT_2614N', 'RZOR_R137E', 'ATPR_2654E'].map((k) => { const v = rewind(FX[k], T); delete v.info.terminalStatus; shift(v, NOW - T); return [k, v]; });
//  리스트를 EDI 보다 많게 만들어 «검증 필요» 경고를 세운다.
const warned = ([k, v0]) => { const v = JSON.parse(JSON.stringify(v0)); const sec = v.discharge; const ne = Object.keys(sec.ediContainers || {}).length; sec.records = sec.records || {};
  for (let i = Object.keys(sec.records).length; i < Math.ceil(ne * 1.4); i++) { const cn = `TSTU${1000000 + i}`; sec.records[cn] = { cn, iso: '22G1', fe: 'F' }; } return [k, v]; };
const LISTS = { '경고 하나': [['MCSN_647N', MC], ...SHIPS], '네 척 모두 경고': [['MCSN_647N', MC], ...SHIPS].map(warned) };

(async () => {
  const H = await page('now', { css: buildCss() });
  const browser = await pw.chromium.launch(CHROME ? { executablePath: CHROME } : {});
  const perr = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
    await ctx.route(/^https?:/, (r) => r.abort());
    const pg = await ctx.newPage();
    pg.on('pageerror', (e) => perr.push(String(e).slice(0, 200)));
    const mount = async (list, w, h, th) => {
      await pg.setViewportSize({ width: w, height: h });
      await pg.clock.setFixedTime(new Date(NOW));
      await pg.goto('file://' + H);
      const voyages = Object.fromEntries(list);
      const inspectors = Object.fromEntries(list.map(([k], i) => [`검수원${i + 1}`, { name: `검수원${i + 1}`, lastActive: NOW - 10000, lastVoyage: k, lastMode: 'loading', workMode: 'work', loggedIn: true }]));
      await pg.evaluate(({ th, voyages }) => { localStorage.clear(); localStorage.setItem('t1_scr_board', '1');
        if (th === '크게') document.documentElement.setAttribute('data-text', 'large');
        if (th === '밝은') document.documentElement.setAttribute('data-bright', '4');
        if (th === '3안') document.documentElement.setAttribute('data-skin', '3');
        window.__calls = []; window.__memlog = []; window.__memdb = JSON.parse(JSON.stringify({ voyages })); }, { th, voyages });
      await pg.evaluate((p) => window.__H.mount(p), { voyages, inspectors, inspector: '김성일', hb: { at: NOW - 60000, ts: NOW - 60000, lastRun: NOW - 60000, cycleMin: 1, version: 't' } });
      await sleep(1500);
    };
    const measure = () => pg.evaluate(() => {
      const out = [], tiles = [...document.querySelectorAll('[data-tile]')], list = document.querySelector('[data-tile-list]');
      for (const tile of tiles) {
        const k = tile.dataset.tile, B = tile.getBoundingClientRect(), foot = tile.lastElementChild, F = foot.getBoundingClientRect(), rs = [];
        const w = document.createTreeWalker(tile, NodeFilter.SHOW_TEXT);
        for (let t = w.nextNode(); t; t = w.nextNode()) {
          const s = t.textContent.trim(), el = t.parentElement; if (!s || el.closest('[data-warn-panel]')) continue;
          const r = document.createRange(); r.selectNodeContents(t);
          for (const q of r.getClientRects()) {
            if (q.width < 1) continue;
            if (q.left < B.left - 1 || q.right > B.right + 1 || q.top < B.top - 2 || q.bottom > B.bottom + 2) out.push(`${k} 칸밖 «${s}»`);
            if (!foot.contains(el) && !el.closest('[data-warn-line]') && q.bottom > F.top + 3) out.push(`${k} 밑금넘음 «${s}»`);
            for (let p = el; p && p !== tile; p = p.parentElement) { const c = getComputedStyle(p); if (c.overflow === 'visible' || c.display === 'inline') continue;
              const P = p.getBoundingClientRect(); if (q.left < P.left - 1 || q.right > P.right + 1 || q.top < P.top - 3 || q.bottom > P.bottom + 3) { out.push(`${k} 가림 «${s}»`); break; } }
            rs.push({ q, s, el });
          }
        }
        for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) { const a = rs[i].q, b = rs[j].q; if (rs[i].el === rs[j].el) continue;
          if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > Math.min(a.height, b.height) * 0.3) out.push(`${k} 겹침 «${rs[i].s}» «${rs[j].s}»`); }
      }
      const text = tiles.map((t) => t.textContent).join(' ');
      return { out, tiles: tiles.length, over: list.scrollHeight - list.clientHeight, hs: tiles.map((t) => `${t.dataset.tile} ${t.offsetHeight}[${[...t.querySelector("[data-fit=left]").parentElement.children].map((c) => `${Math.round(c.getBoundingClientRect().height)}`)}]`).join(" "), short: document.querySelectorAll('[data-tile][data-short]').length,
        small: document.querySelectorAll('[data-tile] [data-tight="3"]').length, bays: (text.match(/베이 \d+/g) || []).length, cranes: (text.match(/\d호기/g) || []).length };
    });
    if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
    for (const [label, list] of Object.entries(LISTS)) {
      console.log('■ ' + label);
      for (const [w, h] of [[1366, 768], [1366, 657], [1280, 600]]) for (const th of ['어두운', '밝은', '크게', '3안']) {
        await mount(list, w, h, th);
        const m = await measure(), tag = `${w}×${h} ${th}`;
        ok(m.tiles === 4 && m.short === 4 && m.bays >= 6 && m.cranes >= 6 && !m.out.length && !m.small, `${tag} — 가림·겹침 0 · 글자 줄이기 없음`, `칸 ${m.tiles} 낮은 ${m.short} 베이 ${m.bays} 줄임 ${m.small} · ${m.out.length}곳 ${m.out.slice(0, 6).join(' | ')}`);
        //  네 척이 스크롤 없이 한눈에 다 보인다.
        ok(m.over <= 1, `${tag} — 네 척이 목록에 다 보임`, `넘침 ${m.over}px ${m.hs}`);
        if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, `${label}_${w}x${h}_${th}.png`) });
      }
      for (const [w, h] of [[1440, 900], [1920, 1080]]) {
        await mount(list, w, h, '어두운');
        const m = await measure();
        ok(m.tiles === 4 && m.short === 0 && (await pg.locator('[data-foot-warn]').count()) === 0, `${w}×${h} — 넉넉한 창은 낮은 창 모양을 안 쓴다`, JSON.stringify(m).slice(0, 200));
      }
    }
    //  두 척 그림판 — 칸에서 더 크게 그려지는 쪽으로 놓는다. 칸 폭을 그림 폭으로 재면 옆 놓기가 죽는다. 저장소 고정본만 쓴다.
    console.log('■ 두 척 그림판 배치');
    for (const i of [1, 2]) {
      const [k] = SHIPS[i];
      await mount([['MCSN_647N', MC], SHIPS[i]], 1440, 900, '어두운'); await pg.waitForSelector('[data-tile-kind="picture"] [data-only-layout="row"]', { timeout: 8000 }).catch(() => {});
      const lays = await pg.locator(`[data-tile-kind="picture"] [data-only-layout]`).evaluateAll((a) => a.map((l) => l.getAttribute('data-only-layout')));
      ok(lays.includes('row'), `1440×900 두 척 MCSN+${k} — 옆으로 놓는 것이 더 큰 칸은 옆으로`, JSON.stringify(lays));
    }
    console.log('■ 경고 펴기(맨 밑 줄)');
    await mount(LISTS['경고 하나'], 1366, 657, '어두운');
    await pg.locator('[data-tile="MCSN_647N"] [data-foot-warn] [data-warn-line]').click({ timeout: 4000 }).catch(() => {}); await sleep(300);
    const P = await pg.evaluate(() => { const e = document.querySelector('[data-warn-panel]'); if (!e) return null; const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, H: innerHeight }; });
    ok(P && P.t >= 0 && P.b <= P.H + 1, '맨 밑 줄의 경고를 누르면 화면 안에 펴진다', JSON.stringify(P));
    ok(!perr.length, '페이지 오류 0', perr.join(' | '));
  } finally { await browser.close(); }
  console.log(`\n${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})();
