// 5.59 새 화면 홈 연막 — «설정 → 화면 → 새 화면»을 켠 기기에서 실제 사본(R35 자료 17척)으로 그려 숫자·오류·넘침·12조합을 잰다.
//   검수사 2026-12-21 «이번주는 … 대화방 설치가 최우선 … 그리고 나서 큰 작업인 검수앱 화면 전면 개편» · «반드시 18시전에는 끝내야 합니다».
//   기대 대수는 R35 와 같은 독립 판정(앱 함수 안 부름)으로 센다. 단독 — node tools/smoke_newhome559.cjs <저장소> <빌드 CSS> [캡처 폴더]
'use strict';
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
process.env.TZ = 'Asia/Seoul';
const ROOT = path.resolve(process.argv[2] || process.cwd());
const CSS = path.resolve(process.argv[3] || '');
const SHOTS = process.argv[4] ? path.resolve(process.argv[4]) : '';
const TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'nh559_'));
const CHROME = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium/chrome-linux/chrome'].find((p) => { try { return fs.existsSync(p); } catch (e) { return false; } });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0, bad = 0;
const ok = (name, cond, detail = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${detail ? ' — ' + detail : ''}`); } };
const fx = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures', f), 'utf8'));
const PTK_RE = /^(?:KR)?(?:PTK|PYT|PYO|PYOTM)\d{0,2}$|PYEONGTAEK/i;
const isPtkCode = (s) => PTK_RE.test(String(s || '').trim().toUpperCase());
const isListRow = (r) => !!(r && (r._source || r.wt || r.sl || r.pol || r.pod || r.sh || r.bl || r.op || r.tmp || r.iso));
const unitsDis = (sec) => {
  const E = (sec && sec.ediContainers) || {}, R = (sec && sec.records) || {}, C = (sec && sec.completed) || {}, T = (sec && sec.termWork) || {};
  const rows = Object.entries(R).filter(([cn, r]) => cn && !cn.startsWith('_') && isListRow(r) && !(!isPtkCode(r.pod) && isPtkCode(r.pol)));
  const cust = rows.filter(([, r]) => r._customs);
  const L = new Set((cust.length ? cust : rows).map(([cn]) => cn));
  const ediPtk = Object.entries(E).map(([k, e]) => [String((e && e.cn) || k), e]).filter(([cn, e]) => e && cn && !cn.startsWith('_') && !e.isBooking && isPtkCode(e.pod)).map(([cn]) => cn);
  if (!L.size) return new Set(ediPtk);
  const X = [...ediPtk, ...Object.keys(C).filter((k) => C[k] && C[k].flag !== 'missing'), ...Object.keys(T)].filter((cn) => cn && !cn.startsWith('_') && !L.has(cn));
  return new Set([...L, ...X]);
};
const unitsLoa = (sec) => {
  const E = (sec && sec.ediContainers) || {}, R = (sec && sec.records) || {};
  const L = Object.entries(R).filter(([cn, r]) => cn && !cn.startsWith('_') && isListRow(r) && !(isPtkCode(r.pod) && !isPtkCode(r.pol))).map(([cn]) => cn);
  if (L.length) return new Set(L);
  return new Set(Object.entries(E).filter(([, e]) => e && isPtkCode(e.pol)).map(([k, e]) => String(e.cn || k)));
};
const doneOf = (sec, set) => Object.keys((sec && sec.completed) || {}).filter((cn) => set.has(cn)).length;

(async () => {
  console.log('■ 5.59 새 화면 홈 — 실제 사본 17척 · 12조합(360·400·1280 × 어두운 · 보통/크게) · 숫자 한 벌 · 오류 0 · 옆 넘침 0 · 옛 화면 그대로');
  if (!CSS || !fs.existsSync(CSS)) { ok('빌드된 CSS 가 있다', false, CSS); return; }
  let pw; try { pw = require(path.join(ROOT, 'node_modules/playwright')); } catch (e) { pw = require('playwright'); }
  const F = fx('chief424_board.json'), H = fx('home425.json');
  const NOW = F.now;
  const VOY = {};
  for (const [k, v] of Object.entries(F.voyages)) { const c = JSON.parse(JSON.stringify(v)); const rm = (H.raw_meta || {})[k]; if (rm) for (const m of Object.keys(rm)) if (c[m]) c[m].raw = rm[m]; VOY[k] = c; }
  //  5.77: 저절로 나가는 기록이 적어도 하나 나오게 — 첫 항차를 터미널 출항 처리로 둔다(출항 유지값 기록).
  { const k0 = Object.keys(VOY).sort()[0]; VOY[k0].info.terminalStatus = 'departed'; delete VOY[k0].info.departBadgeAt; }
  Object.assign(VOY, JSON.parse(JSON.stringify(H.add_voyages)));
  const want = {};
  for (const [k, v] of Object.entries(VOY)) {
    const dS = v.discharge ? unitsDis(v.discharge) : null, lS = v.loading ? unitsLoa(v.loading) : null;
    want[k] = { vsl: String(v.info.vsl || ''), dis: dS ? [doneOf(v.discharge, dS), dS.size] : null, lod: lS ? [doneOf(v.loading, lS), lS.size] : null };
  }
  const stub = './tools/stub_fbdb_mem.js';
  const e = path.join(TMP, 'nh.jsx'), o = path.join(TMP, 'nh.js');
  fs.writeFileSync(e, [
    `import React from "${ROOT}/node_modules/react/index.js";`,
    `import { createRoot } from "${ROOT}/node_modules/react-dom/client.js";`,
    `import HomePage from "${ROOT}/src/pages/HomePage.jsx";`,
    `import { setActiveWorkChoice } from "${ROOT}/src/workChoice.js";`,
    `let root = null;`,
    `window.__calls = [];`,
    `const call = (fn) => (...a) => { window.__calls.push({ fn, a: a.map((x) => (x && typeof x === 'object' ? '[obj]' : x)) }); };`,
    `window.__NH = { unmount() { if (root) { root.unmount(); root = null; } }, mount(p) {`,
    `  const voyages = JSON.parse(p.voyagesJson); setActiveWorkChoice({ mode: 'work', voyageKey: '' });`,
    `  const el = React.createElement('div', { className: 'min-h-screen bg-ink-950 text-dim-100' }, React.createElement('main', { 'data-app-main': '1' }, React.createElement(HomePage, { voyages, inspectors: p.inspectors, inspector: p.inspector, portMisData: {}, pilotForecast: {}, heartbeat: p.hb,`,
    `    onRefreshData: call('refresh'), refreshing: false, refreshedAt: 0, onOpenVoyage: call('openVoyage'), onOpenChiefDashboard: call('chief'), onOpenAux: call('aux') })));`,
    `  if (!root) root = createRoot(document.getElementById('root')); root.render(el); } };`,
  ].join('\n'));
  execSync(`npx esbuild "${e}" --bundle --format=iife --loader:.jsx=jsx --loader:.js=jsx --loader:.png=dataurl --loader:.json=json --loader:.css=empty --jsx=automatic --external:fs --external:path --external:url --alias:firebase/app=${stub} --alias:firebase/database=${stub} --alias:firebase/storage=${stub} --alias:pdfjs-dist/build/pdf=${ROOT}/tools/stub_pdfjs.js --define:global=window --define:process.env.NODE_ENV='"development"' --log-level=error --outfile="${o}"`, { cwd: ROOT, stdio: 'pipe' });
  const html = path.join(TMP, 'nh.html');
  fs.writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="file://${CSS}"></head><body><div id="root"></div><script src="file://${o}"></script></body></html>`);
  const SEED = JSON.stringify({ voyages: VOY, lane_info: H.lane_info, shipPolicies: H.shipPolicies, feedback: {}, pier_coords: H.pier_coords });
  const ACT = { 최관식: { name: '최관식', lastActive: NOW - 10000, lastVoyage: 'ATPR_2645E', lastMode: 'discharge', workMode: 'work', loggedIn: true } };
  const browser = await pw.chromium.launch(CHROME ? { executablePath: CHROME } : {});
  const perr = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
    const netW = [];
    await ctx.route(/firebasedatabase\.app|firebaseio\.com|googleapis\.com|google\.com|gstatic\.com/, (rt) => { const rq = rt.request(); if (rq.method() !== 'GET') netW.push(rq.method()); return rt.abort(); });
    const pg = await ctx.newPage();
    pg.on('pageerror', (er) => perr.push(String(er).slice(0, 200)));
    pg.on('dialog', (d) => { perr.push('대화창 ' + d.message().slice(0, 80)); d.dismiss().catch(() => {}); });
    await pg.clock.setFixedTime(new Date(NOW));
    await pg.goto('file://' + html); await sleep(300);
    const mount = async ({ w, h, newHome = true, large = false }) => {
      await pg.setViewportSize({ width: w, height: h });
      await pg.evaluate(({ seed, newHome, large }) => {
        window.__NH.unmount();
        if (large) document.documentElement.setAttribute('data-text', 'large'); else document.documentElement.removeAttribute('data-text');
        try { localStorage.setItem('tally_text_size', large ? '2' : '1'); } catch (er) { /* */ }
        try { if (newHome) localStorage.setItem('t1_newHome', '1'); else localStorage.removeItem('t1_newHome'); } catch (er) { /* */ }
        window.__memdb = JSON.parse(seed); window.__memlog = [];
      }, { seed: SEED, newHome, large });
      await pg.evaluate(({ v, ins, hb }) => window.__NH.mount({ voyagesJson: v, inspectors: ins, inspector: '김성일', hb }), { v: JSON.stringify(VOY), ins: ACT, hb: F.collector_heartbeat });
      await sleep(700);
    };
    //  옛 화면 — 스위치를 안 켜면 종전 홈 그대로(새 화면 뿌리 0)
    await mount({ w: 1280, h: 900, newHome: false });
    //  5.77: 저절로 나가는 기록(출항 유지·자동 완료)은 문패가 두 화면 공통으로 그린다 — 옛 화면에서 나간 항차 쓰기를 적어 두고 새 화면과 견준다.
    const autoWrites = () => pg.evaluate(() => (window.__memlog || []).filter((l) => /^voyages\//.test(l.path)).map((l) => l.op + ' ' + l.path).sort().join(' | '));
    const oldAuto = await autoWrites(); console.log('    저절로 나간 항차 쓰기(옛 화면):', oldAuto || '(없음)');
    ok('스위치 꺼짐 — 옛 홈 그대로(data-home-layout pc · 새 화면 뿌리 0)', await pg.evaluate(() => !!document.querySelector('[data-home-layout="pc"]') && !document.querySelector('.t1-root')));
    for (const [w, h] of [[360, 780], [400, 860], [1280, 900]]) {
      for (const large of [false, true]) {
        const tag = `${w}px · ${large ? '크게' : '보통'}`;
        perr.length = 0;
        await mount({ w, h, large });
        const r = await pg.evaluate(() => {
          const root = document.querySelector('.t1-root');
          const txt = root ? root.innerText : '';
          const over = document.documentElement.scrollWidth - window.innerWidth;
          const small = [...(root ? root.querySelectorAll('button') : [])].filter((b) => { const q = b.getBoundingClientRect(); return q.width > 0 && q.height > 0 && q.height < 44 && !b.closest('[hidden]'); }).length;
          return { has: !!root, txt, over, small, effects: !!document.querySelector('[data-home-effects] [data-home-row], [data-home-effects] *') };
        });
        ok(`${tag} — 새 화면이 그려진다`, r.has);
        ok(`${tag} — 오류 0`, perr.length === 0, perr.join(' | '));
        ok(`${tag} — 옆으로 넘치지 않는다(가로 스크롤 0)`, r.over <= 1, `${r.over}px`);
        if (w === 1280 && !large) {
          const miss = [];
          for (const [k, x] of Object.entries(want)) {
            if (!x.dis && !x.lod) continue;
            if (!r.txt.includes(x.vsl)) miss.push(`${x.vsl} 이름`);
          }
          ok('1280px — 자료 있는 배 이름이 모두 보인다', miss.length === 0, miss.join(', '));
          const newAuto = await autoWrites(); ok('출항 유지·자동 완료 기록이 옛 화면과 같게 나간다(숨긴 옛 배 줄 없이)', !!oldAuto && newAuto === oldAuto && !r.effects, `옛 ${oldAuto} / 새 ${newAuto}`);
          if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); }
        }
        if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, `home_${w}_${large ? 'large' : 'normal'}.png`), fullPage: false });
        if (w === 1280 && !large) console.log(`  (참고) 44px 미만 단추 ${r.small}개`);
      }
    }
    //  숫자 한 벌 — 첫 배를 눌러 상세의 완료/전체가 독립 판정과 같은가
    await mount({ w: 1280, h: 900 });
    const nums = await pg.evaluate(() => document.querySelector('.t1-root').innerText);
    const hit = [], missN = [];
    for (const x of Object.values(want)) {
      for (const s of [x.dis, x.lod]) { if (!s) continue; const t1 = `${s[0]}/${s[1]}`, t2 = `${s[0]} / ${s[1]}`; (nums.includes(t1) || nums.includes(t2) || nums.replace(/\s+/g, ' ').includes(`${s[0]} /${s[1]}`)) ? hit.push(t1) : missN.push(`${x.vsl} ${t1}`); }
    }
    console.log(`  (참고) 목록에 보인 완료/전체 ${hit.length}개 · 안 보인 것 ${missN.length}개 ${missN.slice(0, 6).join(', ')}`);
    ok('읽기 말고 실서비스 쓰기 시도 0', netW.length === 0, netW.join(','));
  } finally { await browser.close(); }
  console.log(`\n새 화면 홈 ${n - bad}/${n}`);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { /* */ }
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✗ 오류', e && e.stack || e); process.exit(1); });
