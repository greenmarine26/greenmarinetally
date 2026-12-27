// «끝난 배» 새 화면 크로뮴 검사 — 컴의 달 단추 줄에 세로 스크롤이 없는가 · 넘치면 가로로 밀리는가 · 단추 테두리가 잘리지 않는가.
//   실행 — node tools/regress_done2chips584.cjs [repoRoot]. SHOTS=<폴더> 면 사진을 남긴다. firebase 는 메모리 스텁, 바깥 요청은 막는다.
const fs = require('fs'), os = require('os'), path = require('path');
const ROOT = path.resolve(process.argv[2] || process.cwd());
let pw; try { pw = require(path.join(ROOT, 'node_modules/playwright')); } catch (e) { pw = require('playwright'); }
const CHROME = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium/chrome-linux/chrome'].find((p) => fs.existsSync(p));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'done2chips-'));
const SHOTS = process.env.SHOTS || '';
const { page, buildCss } = require('./board2_page.cjs')({ ROOT, TMP, BASE: 'HEAD' });
let n = 0, bad = 0;
const ok = (c, m, extra) => { n++; if (c) console.log('  ✓ ' + m); else { bad++; console.log('  ✗ ' + m + (extra === undefined ? '' : ' → ' + String(extra).slice(0, 400))); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NOW = Date.parse('2026-12-23T22:05:00+09:00');
//  여러 달에 걸친 색인 — 달 단추가 다 선다(지난 7일 · 달 여섯 · 더 앞).
const ships = Object.fromEntries(Array.from({ length: 300 }, (_, i) => [`S${i % 40}_${1000 + i}E`, { discharge_ptk: 10, loading_ptk: 5, completed_at: NOW - i * 20 * 3600000, vsl: 'ATPR' }]));

(async () => {
  const html = await page('now', { css: buildCss() });
  const browser = await pw.chromium.launch({ executablePath: CHROME });
  try {
    for (const [w, skin, large] of [[1600, '1', false], [1366, '1', false], [1366, '1', true], [1366, '3', true], [1024, '2', false], [1024, '3', true], [760, '3', true], [720, '1', false], [520, '1', false], [520, '3', true], [1366, null, false]]) {
      const tag = `${w} ${skin ? skin + '안' : '안 없음'}${large ? ' 크게' : ''}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
      await ctx.route(/^https?:/, (r) => r.abort());
      const pg = await ctx.newPage();
      await pg.clock.setFixedTime(new Date(NOW));
      await pg.goto('file://' + html);
      await pg.evaluate(({ skin, large, ships }) => {
        localStorage.clear(); localStorage.setItem('t1_scr_done', '1');
        if (skin) document.documentElement.setAttribute('data-skin', skin);
        if (large) document.documentElement.setAttribute('data-text', 'large');
        window.__calls = []; window.__memlog = []; window.__memdb = { ships: { X: { voyages: ships } } };
        window.__H.mount({ voyages: {}, inspectors: {}, inspector: '김성일', hb: { at: Date.now(), ts: Date.now(), lastRun: Date.now(), cycleMin: 1, version: 't' } });
      }, { skin, large, ships });
      await pg.locator('[data-chief-tab="progress"]').first().evaluate((e) => e.click());
      await pg.waitForSelector('[data-done-period="7d"]', { timeout: 20000 }); await sleep(600);
      const r = await pg.evaluate(() => {
        const first = document.querySelector('[data-done-period="7d"]'), row = first.parentElement, R = row.getBoundingClientRect();
        const chips = [...row.querySelectorAll('[data-done-period]')];
        const cut = chips.filter((b) => { const q = b.getBoundingClientRect(); return q.top < R.top - 0.5 || q.bottom > R.bottom + 0.5; }).length;
        const over = row.scrollWidth - row.clientWidth;
        row.scrollTop = 50; const moved = row.scrollTop; row.scrollTop = 0;
        row.scrollLeft = 10000; const last = chips[chips.length - 1].getBoundingClientRect(); const slid = row.scrollLeft, lastIn = last.right <= R.right + 0.5; row.scrollLeft = 0;
        const s = document.querySelector('[data-done-search]').getBoundingClientRect();
        return { n: chips.length, up: row.scrollHeight - row.clientHeight, moved, cut, over, slid, lastIn, chipH: Math.round(first.getBoundingClientRect().height), mid: Math.abs((s.top + s.bottom) / 2 - (first.getBoundingClientRect().top + first.getBoundingClientRect().bottom) / 2), sameLine: first.getBoundingClientRect().top < s.bottom };
      });
      ok(r.n >= 7 && r.up <= 0 && r.moved === 0, `${tag} — 달 단추 줄에 세로 스크롤 없음`, JSON.stringify(r));
      ok(r.cut === 0 && (!r.sameLine || r.mid <= 1.5) && r.chipH === 40, `${tag} — 단추 테두리가 안 잘리고 자리·높이 그대로`, JSON.stringify(r));
      ok(r.over <= 0 || (r.slid > 0 && r.lastIn), `${tag} — 넘치면 가로로 밀려 끝 단추가 보인다(넘침 ${r.over})`, JSON.stringify(r));
      if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, `done2_${w}_${skin || 'none'}${large ? '_large' : ''}.png`), clip: { x: 0, y: 0, width: w, height: 320 } }); }
      await ctx.close();
    }
  } finally { await browser.close(); fs.rmSync(TMP, { recursive: true, force: true }); }
  console.log(`\n${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log(e.stack || e); process.exit(1); });
