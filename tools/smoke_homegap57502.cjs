// 역할: 새 항차 홈의 빈틈(총괄 지시 #19, 2026-12-25) 연막검사 — 폰 폭 360·390·412 × 보통·크게에서 단추 줄·배 상세 단추·베이 표 바닥 줄의 오른쪽 끝이 칸 끝과 1px 안인지 크로뮴으로 잰다.
//   자료는 newhome559 와 같은 사본 17척(HOMEGAP_DATA=폴더 를 주면 그 항차 자료). 실서비스 통로 없음. 단독 — node tools/smoke_homegap57502.cjs <저장소> [빌드 CSS] [캡처 폴더]
//   CSS 를 안 주면 지금 소스로 Tailwind 를 한 번 돌려 만든다.
'use strict';
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
process.env.TZ = 'Asia/Seoul';
const ROOT = path.resolve(process.argv[2] || process.cwd());
const SHOTS = process.argv[4] ? path.resolve(process.argv[4]) : '';
const TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'hg_'));
const CHROME = ['/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium/chrome-linux/chrome'].find((p) => fs.existsSync(p));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0, bad = 0;
const ok = (name, cond, detail = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${detail ? ' — ' + detail : ''}`); } };
const fx = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures', f), 'utf8'));

(async () => {
  let CSS = process.argv[3] ? path.resolve(process.argv[3]) : '';
  if (!CSS) { CSS = path.join(TMP, 'x.css'); execSync(`npx tailwindcss -c tailwind.config.js -i src/index.css -o "${CSS}"`, { cwd: ROOT, stdio: 'pipe' }); }
  let pw; try { pw = require(path.join(ROOT, 'node_modules/playwright')); } catch (e) { pw = require('playwright'); }
  const F = fx('chief424_board.json'), H = fx('home425.json');
  let VOY = {}, NOW = F.now;
  for (const [k, v] of Object.entries(F.voyages)) { const c = JSON.parse(JSON.stringify(v)); const rm = (H.raw_meta || {})[k]; if (rm) for (const m of Object.keys(rm)) if (c[m]) c[m].raw = rm[m]; VOY[k] = c; }
  Object.assign(VOY, JSON.parse(JSON.stringify(H.add_voyages)));
  const DATA = process.env.HOMEGAP_DATA;
  if (DATA) {
    VOY = {}; NOW = 0;
    for (const f of fs.readdirSync(DATA).filter((x) => /^[A-Z]{4}_\w+\.json$/.test(x))) {
      const v = JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8')); VOY[f.slice(0, -5)] = v;
      for (const m of ['discharge', 'loading']) for (const c of Object.values((v[m] && v[m].completed) || {})) if (c && c.at > NOW) NOW = c.at;
    }
  }
  const e = path.join(TMP, 'h.jsx'), o = path.join(TMP, 'h.js');
  fs.writeFileSync(e, [
    `import React from "${ROOT}/node_modules/react/index.js";`,
    `import { createRoot } from "${ROOT}/node_modules/react-dom/client.js";`,
    `import HomePage from "${ROOT}/src/pages/HomePage.jsx";`,
    `import { setActiveWorkChoice } from "${ROOT}/src/workChoice.js";`,
    `let root = null; const noop = () => {};`,
    `window.__HG = { unmount() { if (root) { root.unmount(); root = null; } }, mount(p) {`,
    `  setActiveWorkChoice({ mode: 'work', voyageKey: '' });`,
    `  const el = React.createElement('div', { className: 'min-h-screen bg-ink-950 text-dim-100' }, React.createElement('main', { 'data-app-main': '1' }, React.createElement(HomePage, { voyages: JSON.parse(p.voyagesJson), inspectors: p.inspectors, inspector: p.inspector,`,
    `    onRefreshData: noop, refreshing: false, refreshedAt: 0, onOpenVoyage: noop, onOpenChiefDashboard: noop, onOpenAux: noop })));`,
    `  if (!root) root = createRoot(document.getElementById('root')); root.render(el); } };`,
  ].join('\n'));
  const stub = './tools/stub_fbdb_mem.js';
  execSync(`npx esbuild "${e}" --bundle --format=iife --loader:.jsx=jsx --loader:.js=jsx --loader:.png=dataurl --loader:.json=json --loader:.css=empty --jsx=automatic --external:fs --external:path --external:url --alias:firebase/app=${stub} --alias:firebase/database=${stub} --alias:firebase/storage=${stub} --alias:firebase/messaging=${stub} --alias:pdfjs-dist/build/pdf=./tools/stub_pdfjs.js --define:process.env.NODE_ENV='"production"' --define:global=window --log-level=error --outfile="${o}"`, { cwd: ROOT, stdio: 'pipe' });
  const html = path.join(TMP, 'h.html');
  fs.writeFileSync(html, `<!doctype html><html class="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="file://${CSS}"></head><body><div id="root"></div><script src="file://${o}"></script></body></html>`);
  const SEED = JSON.stringify({ voyages: VOY, lane_info: H.lane_info, shipPolicies: H.shipPolicies, feedback: {}, pier_coords: H.pier_coords });
  const browser = await pw.chromium.launch(CHROME ? { executablePath: CHROME } : {});
  const perr = [];
  //  ships — 상세를 열 배 셋: 양하·선적 둘 다(단추 넷) · 한쪽만(셋) · 첫 배
  const keys = Object.keys(VOY).filter((k) => VOY[k].info);
  const has = (k, m) => !!(VOY[k][m] && (Object.keys(VOY[k][m].records || {}).length || Object.keys(VOY[k][m].ediContainers || {}).length));
  let both = '', one = '';
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
    await ctx.route(/firebasedatabase\.app|firebaseio\.com|googleapis\.com|google\.com|gstatic\.com/, (rt) => rt.abort());
    const pg = await ctx.newPage();
    pg.on('pageerror', (er) => perr.push(String(er).slice(0, 200)));
    await pg.clock.setFixedTime(new Date(NOW));
    await pg.goto('file://' + html); await sleep(300);
    const mount = async ({ w, h = 844, large = false, skin = 1, key = '', who = '김성일', voy = VOY, fb = {} }) => {
      await pg.setViewportSize({ width: w, height: h });
      await pg.evaluate(({ seed, large, skin }) => {
        window.__HG.unmount();
        const de = document.documentElement; de.setAttribute('data-skin', String(skin));
        if (large) de.setAttribute('data-text', 'large'); else de.removeAttribute('data-text');
        //  «크게» = 새 화면 글자 값(--t1-fs-*)도 1.3배 — data-text 만으로는 새 화면 글자가 안 커진다
        let st = document.getElementById('hg-big'); if (st) st.remove();
        if (large) { st = document.createElement('style'); st.id = 'hg-big'; st.textContent = ':root, .t1-root, [data-skin] .t1-root { ' + Object.entries({ xs: 12, sm: 14, md: 16, lg: 18, xl: 21, '2xl': 26, '3xl': 32 }).map(([k, v]) => `--t1-fs-${k}: ${v * 1.3}px !important;`).join(' ') + ' }'; document.head.appendChild(st); }
        localStorage.setItem('tally_text_size', large ? '2' : '1'); localStorage.setItem('t1_newHome', '1'); localStorage.setItem('master_skin_v1', String(skin));
        window.__memdb = JSON.parse(seed); window.__memlog = [];
      }, { seed: JSON.stringify({ ...JSON.parse(SEED), voyages: voy, feedback: fb }), large, skin });
      await pg.evaluate(({ v, who }) => window.__HG.mount({ voyagesJson: v, inspectors: {}, inspector: who }), { v: JSON.stringify(voy), who });
      await sleep(500);
      if (key && w < 1024) { await pg.evaluate((k) => { const el = document.querySelector(`[data-ship-row="${k}"]`); if (el) el.click(); }, key); await sleep(400); }
    };
    //  줄마다(위 끝이 같은 것끼리) 맨 오른쪽 자식의 오른쪽 끝과 칸 오른쪽 끝의 사이
    const measure = () => pg.evaluate(() => {
      const R = (el) => el.getBoundingClientRect();
      const rows = {};
      const row = (name, el) => {
        if (!el) return;
        const st = getComputedStyle(el), edge = R(el).right - parseFloat(st.paddingRight);
        const kids = [...el.children].map((c) => ({ b: c.tagName === 'BUTTON', q: R(c), t: (c.textContent || '').trim().slice(0, 14) })).filter((k) => k.q.width > 0).sort((a, b) => a.q.top - b.q.top);
        const lines = [];
        for (const k of kids) { const l = lines.find((x) => k.q.top < x.bottom - 4); if (l) { l.kids.push(k); l.bottom = Math.max(l.bottom, k.q.bottom); } else lines.push({ bottom: k.q.bottom, kids: [k] }); }
        rows[name] = { width: R(el).width, lines: lines.map((l) => ({ gap: Math.round((edge - Math.max(...l.kids.map((k) => k.q.right))) * 10) / 10, items: l.kids.map((k) => ({ b: k.b, t: k.t, w: Math.round(k.q.width * 10) / 10, h: Math.round(k.q.height) })) })) };
      };
      const up = (s) => { const x = document.querySelector(s); return x && x.parentElement; };
      //  [양하 열기]·[선적 열기]·[항차 열기] — 묶음이 카드 폭을 다 쓰고 단추가 끝까지
      const ob = [...document.querySelectorAll('button')].find((b) => /^(양하 열기|선적 열기|항차 열기)$/.test(b.textContent.trim()));
      if (ob) { row('open', ob.parentElement); const g = ob.parentElement, p = g.parentElement, ps = getComputedStyle(p); rows.open.short = Math.round(R(p).width - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight) - R(g).width); }
      row('status', up('button[title*="보조기능"]'));
      row('control', up('button[title^="부두 거르기"]'));
      row('actions', up('button[title^="수집기에 이 항차를"]'));
      row('policy', up('button[title="눌러서 이 배의 실 정책 고치기"]'));
      const cap = [...document.querySelectorAll('span')].find((x) => /^베이별 진행 \(/.test(x.textContent));
      if (cap && cap.parentElement.children.length > 2) row('baymode', cap.parentElement);
      const foot = [...document.querySelectorAll('div')].find((x) => !x.children.length && x.textContent.startsWith('끝난 베이'));
      let footer = null;
      if (foot) { const box = foot.parentElement, table = box.querySelector('table'); footer = { foot: R(foot).right, box: R(box).right - 1, table: R(table).right, scroll: box.scrollWidth - box.clientWidth }; }
      return { rows, footer, over: document.documentElement.scrollWidth - window.innerWidth };
    });
    const shot = async (name) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: true }); };
    //  목록에 실제로 보이는 배 가운데서 고른다
    await mount({ w: 390 });
    const shown = await pg.evaluate(() => [...document.querySelectorAll('[data-ship-row]')].map((x) => x.getAttribute('data-ship-row')));
    both = shown.find((k) => keys.includes(k) && has(k, 'discharge') && has(k, 'loading'));
    one = shown.find((k) => keys.includes(k) && has(k, 'discharge') !== has(k, 'loading'));
    ok('단추 넷·셋이 나오는 배가 목록에 있다', !!both && !!one, `${both} ${one}`);
    for (const w of [360, 390, 412]) for (const large of [false, true]) for (const [kn, key] of [['both', both], ['one', one]]) {
      if (!key) continue;
      const tag = `${w}px ${large ? '크게' : '보통'} ${kn}`;
      perr.length = 0;
      await mount({ w, large, key });
      const m = await measure();
      ok(`${tag} — 오류 0 · 옆 넘침 0 · 상세가 열렸다`, !perr.length && m.over <= 1 && !!m.rows.actions, `${perr.join(' | ')} over ${m.over}`);
      for (const [name, r] of Object.entries(m.rows)) ok(`${tag} ${name} — 줄마다 오른쪽 끝이 칸 끝과 1px 안`, (name === 'policy' || name === 'baymode' ? r.lines.slice(-1) : r.lines).every((l) => Math.abs(l.gap) <= 1), JSON.stringify(r.lines.map((l) => [l.gap, l.items.map((i) => i.t)])));
      const op = m.rows.open;
      ok(`${tag} — 열기 단추 줄이 카드 폭을 다 쓰고 같은 폭`, op && Math.abs(op.short) <= 1 && op.lines.length === 1 && op.lines[0].items.every((i) => i.h >= 48 && Math.abs(i.w - op.lines[0].items[0].w) <= 1), JSON.stringify(op));
      const st = m.rows.status, c = m.rows.control, a = m.rows.actions;
      ok(`${tag} — 수집기 칸이 한 줄을 다 채운다`, st && st.lines[0].items.length === 1 && Math.abs(st.lines[0].items[0].w - st.width) <= 1, JSON.stringify(st && st.lines[0]));
      const ci = c && c.lines[0].items;
      ok(`${tag} — 거르기·새 항차·새로 고침 한 줄, 앞 둘 같은 폭, 새로 고침은 아이콘 폭`, c && c.lines.length === 1 && ci.length === 3 && Math.abs(ci[0].w - ci[1].w) <= 1 && ci[2].w <= 64 && ci.every((i) => i.h >= 48), JSON.stringify(c && c.lines));
      ok(`${tag} — 그 줄의 글이 세로로 쌓이지 않는다(두 줄까지 · 높이 84px 이하)`, c && ci.every((i) => i.h <= 84), JSON.stringify(c && c.lines));
      //  «검수 완료 · 수석 대기» 표시는 단추가 아니다 — 제 줄을 통째로 쓰고 단추끼리만 센다
      const al = a ? a.lines.filter((l) => l.items.some((i) => i.b)) : [];
      const btns = al.flatMap((l) => l.items);
      const want = btns.length === 4 ? [2, 2] : btns.length === 3 ? [2, 1] : [btns.length];
      ok(`${tag} — 배 상세 단추 ${btns.length}개는 두 칸씩`, a && JSON.stringify(al.map((l) => l.items.length)) === JSON.stringify(want) && btns.every((i) => i.b && i.h >= 48) && al.filter((l) => l.items.length === 2).every((l) => Math.abs(l.items[0].w - l.items[1].w) <= 1), JSON.stringify(a && a.lines));
      if (m.footer) ok(`${tag} — 베이 표 바닥 줄 오른쪽 끝 = 표 테두리`, Math.abs(m.footer.foot - m.footer.box) <= 1 && Math.abs(m.footer.foot - m.footer.table) <= 1, JSON.stringify(m.footer));
      if (kn === 'both') { await shot(`home_${w}_${large ? 'large' : 'normal'}_dark`); await mount({ w, large, key, skin: 2 }); await shot(`home_${w}_${large ? 'large' : 'normal'}_light`); }
    }
    //  맨 위 두 줄(돌려보냄 2) — 부두 글 갈래 전부 · 상태 띠 갈래(수석 · 나 오늘 · 오답 · 수석 아님)
    const mine = JSON.parse(JSON.stringify(VOY));
    const mk = mine[both || keys[0]].discharge; mk.completed = { ...(mk.completed || {}) };
    Object.keys(mk.records || mk.ediContainers || {}).slice(0, 134).forEach((cn, i) => { mk.completed[cn] = { at: NOW - i * 20000, by: '김성일' }; });
    const LABELS = ['자동·위치꺼짐', '자동·외부', '자동·PCTC', '자동·PNCT', '자동…', '자동', 'PCTC', 'PNCT', '전체'];
    const tops = () => pg.evaluate((labels) => {
      const R = (el) => el.getBoundingClientRect(), H1 = (el) => Math.round(R(el).height);
      const pier = document.querySelector('button[title^="부두 거르기"]'), span = pier.querySelector('span'), was = span.textContent;
      const control = labels.map((t) => { span.textContent = t; return { t, hs: [...pier.parentElement.children].map(H1), one: R(span).height < parseFloat(getComputedStyle(span).lineHeight) * 1.5 }; });
      span.textContent = was;
      const row = document.querySelector('button[title*="보조기능"]').parentElement, ps = R(row);
      const kids = [...row.children].slice(1).map((c) => ({ t: c.textContent.trim(), q: R(c), mid: (() => { const g = document.createRange(); g.selectNodeContents(c); const q = g.getBoundingClientRect(); return Math.round((q.top + q.bottom) / 2 - (R(c).top + R(c).bottom) / 2); })() }));
      const lines = []; for (const k of kids) { const l = lines.find((x) => Math.abs(x[0].q.top - k.q.top) < 24); if (l) l.push(k); else lines.push([k]); }
      return { control, status: lines.map((l) => ({ gap: Math.round(ps.right - Math.max(...l.map((k) => k.q.right))), items: l.map((k) => ({ t: k.t.slice(0, 14), h: Math.round(k.q.height), mid: k.mid })) })), over: document.documentElement.scrollWidth - window.innerWidth };
    }, LABELS);
    const KINDS = [['수석', {}], ['나 오늘', { voy: mine }], ['오답', { voy: mine, fb: { a: { query: '틀림', at: NOW } } }], ['수석 아님', { who: '홍길동' }]];
    //  부두 글은 자료와 상관없어 픽스처에서만 잰다(실자료는 메모리가 모자란다)
    for (const w of DATA ? [] : [360, 375, 390, 412, 430, 431]) for (const large of [false, true]) for (const [kn, o] of KINDS) {
      const tag = `${w}px ${large ? '크게' : '보통'} 맨 위(${kn})`;
      await mount({ w, large, ...o });
      //  실자료는 그리기가 늦어 구독 칩이 뒤늦게 뜬다
      if (kn === '오답') await pg.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => b.title.startsWith('오답 ')), null, { timeout: 5000 }).catch(() => {});
      const m = await tops();
      const badC = m.control.filter((c) => !(c.hs.every((h) => Math.abs(h - c.hs[0]) <= 1) && (large || (c.one && c.hs[0] >= 48 && c.hs[0] <= 52))));
      ok(`${tag} — 거르기 줄 셋의 높이가 같다${large ? '' : ' · 48~52 · 부두 글 한 줄'}`, !badC.length, JSON.stringify(badC));
      ok(`${tag} — 상태 띠 줄마다 높이가 같고 끝까지 차며 글이 세로 가운데 · 옆 넘침 0`, m.over <= 1 && m.status.every((l) => Math.abs(l.gap) <= 1 && l.items.every((i) => Math.abs(i.h - l.items[0].h) <= 1 && Math.abs(i.mid) <= 2)), JSON.stringify(m.status));
      const all = m.status.flatMap((l) => l.items.map((i) => i.t)).join('|');
      if (kn === '나 오늘') ok(`${tag} — «나 오늘» 갈래가 실제로 떴다`, /나 오늘/.test(all), all);
      if (kn === '오답') ok(`${tag} — «오답» 갈래가 실제로 떴다`, /오답/.test(all), all);
      if (kn === '수석 아님') ok(`${tag} — 수석 단추가 없다`, !/수석 상황판/.test(all), all);
      if (SHOTS && !large && (kn === '수석' || kn === '오답' || kn === '수석 아님')) for (const skin of [1, 2]) { await mount({ w, ...o, skin }); fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, `top_${w}_${kn.replace(/ /g, '')}_${skin === 1 ? 'dark' : 'light'}.png`), clip: { x: 0, y: 0, width: w, height: 330 } }); }
    }
    for (const skin of [1, 2]) for (const large of [false, true]) {
      await mount({ w: 1280, h: 900, large, skin });
      await shot(`home_1280_${large ? 'large' : 'normal'}_${skin === 1 ? 'dark' : 'light'}`);
      const m = await measure(), c = m.rows.control;
      ok(`1280px ${large ? '크게' : '보통'} 안${skin} — 넓은 화면은 단추가 늘지 않는다(제 폭)`, c && c.lines.length === 1 && c.lines[0].items[0].w < 260 && c.lines[0].items[1].w < 260, JSON.stringify(c && c.lines));
    }
  } finally { await browser.close(); }
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (er) { /* 임시 폴더 — 남아도 무해 */ }
  console.log(bad ? `\n✗ 새 홈 빈틈 연막검사 실패 ${bad}건 / ${n}` : `\n✓ 새 홈 빈틈 연막검사 통과 ${n}건`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('✗ 연막이 죽었다', String((e && e.stack) || e).slice(0, 1500)); process.exit(1); });
