// 두 앱 같은 일정·대수 연막검사 — 등록된 17척(2026-12-26 12:35 자료 사본을 줄인 tools/fixtures/sameapp.json.gz)의 작업 시각 글·도선 글·양하/선적 대수를
//   실제 public/cone.html 과 검수앱 홈(옛 화면·새 화면)에서 뽑아 글자까지 견준다. 가상번호 문(ckBadCns)·자리 없는 컨 표시·«세는 중»/«대수 확인 못 함»도 잰다.
//   바깥 요청은 모두 사본으로 물린다(실 Firebase 에 닿지 않는다). 콘앱이 받는 mir-core 는 이 검사가 임시 폴더에 새로 묶는다.
//   실행 — node tools/smoke_sameapp.cjs [저장소 뿌리]  ·  CONE_HTML=<다른 cone.html> (한쪽만 바꾼 사본이 떨어지는지 볼 때)  ·  SHOTS=<폴더>
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), zlib = require('zlib');
const { execSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'sameapp_'));
process.on('exit', () => { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { console.warn('임시 폴더를 못 지움', e.message); } });
const SHOTS = process.env.SHOTS || '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0, bad = 0;
const ok = (m, c, d) => { n += 1; if (c) console.log(`  ✔ ${m}`); else { bad += 1; console.log(`  ✘ ${m}${d !== undefined ? ' — ' + String(typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 700) : ''}`); } };
const clone = (o) => JSON.parse(JSON.stringify(o));
const FX = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT, 'tools/fixtures/sameapp.json.gz'))));
const NOW = FX.at;
//  사본에 없는 갈래를 사본에서 만든다 — ⓐ 작업 중인 배(완료 기록 · 남은 선적 10 → PORT-MIS 출항) ⓑ 빈 FR 묶음(대표번호만 완료 — 검수앱 손질이 나머지를 완료로 센다)
const ptkKeys = (v, m) => Object.entries((v[m] && v[m].ediContainers) || {}).filter(([, c]) => /PTK|PYT/.test(String((m === 'loading' ? c.pol : c.pod) || ''))).map(([k]) => k);
{
  const d = JSON.parse(JSON.stringify(FX.voyages.NSDC_2612N)); d.info.voy = 'DONE';
  const L = ptkKeys(d, 'loading');
  for (const [m, keys] of [['discharge', ptkKeys(d, 'discharge')], ['loading', L.slice(10)]]) d[m].completed = Object.fromEntries(keys.map((c, i) => [c, { at: NOW - 3600000 + i * 1000, by: '연막' }]));
  FX.voyages.NSDC_DONE = d;
  const b = JSON.parse(JSON.stringify(FX.voyages.PCSZ_2639E)); b.info.voy = 'BND';
  const keys = ptkKeys(b, 'discharge').filter((c) => !c.startsWith('__')), groups = [];
  b.discharge.completed = {};
  for (let g = 0; g < 4; g += 1) {
    const cns = keys.slice(g * 5, g * 5 + 5); groups.push({ no: g + 1, cns });
    for (const c of cns.slice(1)) delete b.discharge.ediContainers[c];
    b.discharge.completed[cns[0]] = { at: NOW - 600000 + g, by: '연막' };
  }
  b.bundleList = { groups };
  FX.voyages.PCSZ_BND = b;
}
const KEYS = Object.keys(FX.voyages).sort();
//  손으로 확인한 기대값(사본 그대로 — MCAT 은 재처리 전이라 선적 자리가 모자란다)
const WANT_CNT = { MCAT_650N: [221, 266], NSDC_2612N: [201, 181], PCSZ_2639E: [591, 108], TMPZ_2044E: [95, 304], XTPG_555E: [98, 143], DXQD_2649W: [0, 49], DJCT_0231E: [234, 289] };
const WANT_NOPOS = { MCAT_650N: [0, 83], TMPZ_2044E: [95, 304], XTPG_555E: [16, 143], DXQD_2649W: [0, 49], NSDC_2612N: [0, 0] };
const WANT_PILOT = { PCSZ_2639E: '⚓ 도선 입항 내일 08:30', OBWH_2829E: '', TNJP_26384E: '' };

const stub = './tools/stub_fbdb_mem.js';
const alias = `--alias:firebase/app=${stub} --alias:firebase/database=${stub} --alias:firebase/storage=${stub} --alias:pdfjs-dist/build/pdf=./tools/stub_pdfjs.js`;
const LD = '--loader:.jsx=jsx --loader:.js=jsx --loader:.png=dataurl --loader:.json=json --loader:.css=empty --jsx=automatic';
const bundle = (code, out, extra) => { const e = path.join(TMP, path.basename(out) + '.src.jsx'); fs.writeFileSync(e, code); execSync(`npx esbuild "${e}" --bundle ${LD} ${alias} ${extra} --outfile="${out}" --log-level=silent`, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] }); };

function unit() {
  console.log('■ ① 가상번호 — 검산 문');
  const out = path.join(TMP, 'u.cjs');
  bundle(`export { ckBadCns, ckGate, isVirtualCn } from "${ROOT}/src/utils.js";`, out, '--platform=node --format=cjs --external:fs --external:path');
  const M = require(out);
  const map = { DUME0200001: {}, CASP0000001: {}, DYSU0061696: {}, MSKU1234565: {}, __SLOT_1: {} };
  ok('가상번호(DUME·CASP)는 버리지 않는다 · 실번호 검산 틀림은 종전대로', JSON.stringify(M.ckBadCns(map)) === '["DYSU0061696"]', M.ckBadCns(map));
}

async function tally() {
  console.log('■ ② 검수앱 홈 — 옛 화면·새 화면');
  const out = path.join(TMP, 'ui.js');
  bundle([
    `import React from "${ROOT}/node_modules/react/index.js";`, `import { createRoot } from "${ROOT}/node_modules/react-dom/client.js";`,
    `import HomePage from "${ROOT}/src/pages/HomePage.jsx";`, `import { setActiveWorkChoice } from "${ROOT}/src/workChoice.js";`, `import { foldVoyage } from "${ROOT}/src/voyageFold.js";`,
    `const nop = () => {}; window.__home = (v, pf, pm) => { for (const k in v) v[k] = foldVoyage(k, { ...v[k], key: k }); setActiveWorkChoice({ mode: 'work', voyageKey: '' }); createRoot(document.getElementById('root')).render(React.createElement(HomePage, { voyages: v, inspectors: {}, inspector: '연막', portMisData: pm, pilotForecast: pf, heartbeat: null, collectorHb: null, onRefreshData: nop, refreshing: false, onOpenVoyage: nop, onCreateVoyage: nop, onDeleteVoyage: nop })); };`,
  ].join('\n'), out, '--external:fs --external:path --external:url');
  const code = fs.readFileSync(out, 'utf8');
  const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
  const res = {};
  for (const [nm, nw] of [['옛', false], ['새', true]]) {
    const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
    const W = dom.window, errs = [];
    W.addEventListener('error', (e) => errs.push(e.message)); W.console.warn = () => {}; W.console.log = () => {}; W.console.error = () => {};
    W.eval(`(function(){var R=Date;window.Date=class extends R{constructor(...a){if(a.length)super(...a);else super(${NOW});}static now(){return ${NOW};}};})()`);
    W.matchMedia = (q) => ({ matches: /min-width/.test(q), addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
    W.scrollTo = () => {}; W.scrollBy = () => {}; W.HTMLElement.prototype.scrollIntoView = function () {}; W.alert = () => {};
    W.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }; W.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
    W.localStorage.setItem('master_active_inspector_v1', '연막'); if (nw) W.localStorage.setItem('t1_newHome', '1');
    W.__memdb = { voyages: clone(FX.voyages) };
    W.eval(code); W.__home(clone(FX.voyages), clone(FX.pilot_forecast), clone(FX.port_mis_data)); await sleep(1500);
    const D = W.document;
    for (const b of [...D.querySelectorAll('button')].filter((x) => /(자료 대기|그 밖의 배) *\d+/.test(x.textContent))) { b.click(); await sleep(300); }
    const rows = {};
    for (const k of KEYS) {
      const r = [...D.querySelectorAll(`[data-ship-row="${k}"]`)].find((x) => !nw || !x.classList.contains('home-row'));
      if (!r) continue;
      const done = (m) => { const e = r.querySelector(`[data-row-bar="${m}"]`); return e && e.dataset.done !== undefined ? Number(e.dataset.done) : null; };
      const cnt = (m) => { const e = nw ? r.querySelector(`[data-row-mode="${m}"][data-total], [data-row-bar="${m}"]`) : r.querySelector(`[data-row-bar="${m}"]`); return e ? Number(e.dataset.total) || 0 : 0; };
      const t = (s) => { const e = r.querySelector(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; };
      rows[k] = { sched: t('[data-sched]'), pilot: t('[data-pilot]'), d: cnt('discharge'), l: cnt('loading'), dd: done('discharge'), dl: done('loading') };
    }
    const det = {};
    for (const k of ['PCSZ_2639E', 'OBWH_2829E', 'TNJP_26384E']) {
      const c = D.querySelector('[data-home-sheet-close]'); if (c) { c.click(); await sleep(100); }
      const r = [...D.querySelectorAll(`[data-ship-row="${k}"]`)].find((x) => !nw || !x.classList.contains('home-row')); if (!r) continue;
      (r.matches('button') ? r : r.querySelector('button') || r).click(); await sleep(300);
      const d = D.querySelector(nw ? `[data-home2-detail="${k}"]` : `[data-ship-detail="${k}"]`);
      det[k] = d ? [...d.querySelectorAll('[data-pilot]')].map((e) => e.textContent.trim()).join('|') : '(상세 없음)';
    }
    ok(`${nm} 홈 — 17척 줄이 다 있다`, Object.keys(rows).length === KEYS.length, KEYS.filter((k) => !rows[k]));
    ok(`${nm} 홈 — 작업 시각 글이 다 있다`, Object.values(rows).every((r) => r.sched), Object.keys(rows).filter((k) => !rows[k].sched));
    for (const [k, w] of Object.entries(WANT_CNT)) ok(`${nm} 홈 ${k} 대수 ${w}`, !!rows[k] && rows[k].d === w[0] && rows[k].l === w[1], rows[k]);
    for (const [k, w] of Object.entries(WANT_PILOT)) {
      ok(`${nm} 홈 줄 ${k} 도선 글 «${w}»`, !!rows[k] && rows[k].pilot === w, rows[k] && rows[k].pilot);
      ok(`${nm} 홈 상세 ${k} 도선 글 «${w}»`, det[k] === w, det[k]);
    }
    ok(`${nm} 홈 — 오류 0`, !errs.length, errs.join(' | '));
    W.close();
    res[nm] = rows;
  }
  return res;
}

async function cone(home) {
  console.log('■ ③ 콘앱 — 실제 cone.html');
  let pw; try { pw = require(path.join(ROOT, 'node_modules/playwright')); } catch (e) { pw = require('playwright'); }
  const CHROME = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium/chrome-linux/chrome', '/opt/pw-browsers/chromium'].find((p) => { try { return fs.statSync(p).isFile(); } catch (e) { return false; } });
  const core = path.join(TMP, 'mir-core.js');
  const lines = fs.readFileSync(path.join(ROOT, 'build.sh'), 'utf8').split('\n');
  const at = lines.findIndex((l) => l.includes('esbuild src/mirCore.entry.js --bundle --outfile=public/mir-core.js'));
  let cmd = lines[at]; for (let i = at; /\\\s*$/.test(lines[i]); i += 1) cmd = cmd.replace(/\\\s*$/, ' ') + lines[i + 1];
  const meta = path.join(TMP, 'mir-core.meta.json');
  execSync(cmd.replace('public/mir-core.js', core) + ` --metafile=${meta}`, { cwd: ROOT, shell: '/bin/bash', stdio: ['ignore', 'pipe', 'pipe'] });
  const fbIn = Object.entries(JSON.parse(fs.readFileSync(meta, 'utf8')).outputs).flatMap(([, o]) => Object.entries(o.inputs)).filter(([k, v]) => /node_modules\/(@firebase|firebase)\//.test(k) && v.bytesInOutput > 0).map(([k]) => k);
  ok('콘앱 판정 번들에 Firebase SDK 가 들어 있지 않다', !fbIn.length, `${fbIn.length}개 ${fbIn.slice(0, 3)}`);
  const dictFx = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/conehome313.json'), 'utf8')).ship_bay_dict_v3;
  const get = (o, p) => { for (const s of p) { if (o == null || typeof o !== 'object') return null; o = o[s]; } return o === undefined ? null : o; };
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const browser = await pw.chromium.launch(CHROME ? { executablePath: CHROME } : {});
  const open = async (opt) => {
    const S = Object.assign({ db: null, w: 390, h: 844, fail: false, delay: 0, writes: [], pm: 0, bytes: 0, ls: { coneAllowOk: '1', cone_seen_intro: '1' } }, opt);
    const db = { voyages: clone(FX.voyages), pilot_forecast: clone(FX.pilot_forecast), ship_bay_dict_v3: dictFx, port_mis_data: clone(FX.port_mis_data) };
    S.db = db;
    const ctx = await browser.newContext({ viewport: { width: S.w, height: S.h }, hasTouch: S.w < 900, isMobile: S.w < 900, timezoneId: 'Asia/Seoul', locale: 'ko-KR', serviceWorkers: 'block' });
    const json = (route, o, status = 200) => route.fulfill({ status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Expose-Headers': 'ETag', ETag: 'e1' }, body: JSON.stringify(o) });
    await ctx.route(/^https?:/, async (route) => {
      try {
        const req = route.request(), u = new URL(req.url());
        if (req.method() === 'OPTIONS') return await json(route, {});
        if (u.hostname === 'greenmarine26.github.io') {
          const name = decodeURIComponent(u.pathname.replace('/greenmarinetally/', '')) || 'cone.html';
          const f = name === 'mir-core.js' ? core : name === 'cone.html' && process.env.CONE_HTML ? process.env.CONE_HTML : path.join(ROOT, 'public', name);
          if (!fs.existsSync(f)) return await route.fulfill({ status: 404, body: '' });
          const ct = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json' }[path.extname(f)] || 'application/octet-stream';
          return await route.fulfill({ status: 200, contentType: ct, body: fs.readFileSync(f) });
        }
        if (u.hostname === 'identitytoolkit.googleapis.com' || u.hostname === 'securetoken.googleapis.com') {
          const t = 'x.' + b64({ exp: Math.floor(NOW / 1000) + 86400 * 30, user_id: 'testuid01' }) + '.y';
          return await json(route, { idToken: t, id_token: t, refreshToken: 'r', refresh_token: 'r', localId: 'testuid01', user_id: 'testuid01' });
        }
        if (u.pathname.endsWith('/admit')) return await json(route, { ok: true, admitted: true, uid: 'testuid01' });
        if (u.hostname.endsWith('firebasedatabase.app')) {
          const p = decodeURIComponent(u.pathname.replace(/\.json$/, '')).split('/').filter(Boolean);
          if (req.method() !== 'GET') { S.writes.push(p.join('/')); return await json(route, { name: 'x' }); }
          if (p[0] === 'port_mis_data') S.pm += 1;
          if (p[0] === 'voyages' && p[3] === 'records') { if (S.delay) await sleep(S.delay); if (S.fail) return await json(route, null, 500); }
          let v = get(db, p);
          if (u.searchParams.get('shallow') === 'true' && v && typeof v === 'object') v = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x && typeof x === 'object' ? true : x]));
          return await json(route, v);
        }
        return await route.abort();
      } catch (e) { try { await route.abort(); } catch (e2) { console.warn('닫힌 화면', e2.message); } }
    });
    const page = await ctx.newPage();
    const errs = []; page.on('pageerror', (e) => errs.push(String(e))); page.on('dialog', (d) => d.accept().catch(() => {}));
    await page.addInitScript((ls) => { if (!sessionStorage.getItem('__seed')) { for (const [k, v] of Object.entries(ls)) localStorage.setItem(k, v);
      localStorage.setItem('gmCardSeen', JSON.stringify({ bye2026: { cone: 1 }, new2027: { cone: 1 } }));   // 5.84: 이 기기는 연말 인사 카드를 이미 확인했다 — 진짜 날짜로 열어도 카드가 화면을 덮지 않는다
      sessionStorage.setItem('__seed', '1'); } }, S.ls);
    await page.clock.install({ time: NOW });
    await page.goto('https://greenmarine26.github.io/greenmarinetally/cone.html', { waitUntil: 'load' });
    return { S, ctx, page, errs };
  };
  const list = (p) => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#cx-pick .voy-item')].map((b) => {
    const t = (s) => { const e = b.querySelector(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; };
    const m = t('[data-app]').match(/콘앱 (\d+)\/(\d+)/);   // 화면에 보이는 글자를 읽는다(속성 값이 아니라)
    return [b.dataset.vk, { sched: t('[data-sched]'), pilot: t('[data-pilot]'), cnt: m ? `${m[1]},${m[2]}` : '', line: t('[data-app]') }];
  })));
  const settled = (p) => p.waitForFunction(() => { const a = [...document.querySelectorAll('#cx-pick [data-app]')]; return a.length && a.every((e) => !/세는 중/.test(e.textContent)); }, null, { timeout: 40000 }).catch(() => {});
  const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, name + '.png') }); };
  const pick = async (p, k) => {
    //  앞 배의 카고플랜이 늦게 떠서 배 고르기 단추를 덮는 때가 있다(기계가 바쁠 때) — 먼저 닫는다
    await p.evaluate(() => { if (window.ConeCargoPlan && window.ConeCargoPlan.close) window.ConeCargoPlan.close(); document.querySelectorAll('.cpv2-overlay-fallback').forEach((e) => e.remove()); });
    if (!(await p.isVisible('#cx-pick'))) await p.click('#voyPickOpen');
    await p.evaluate(() => document.querySelectorAll('#cx-pick details').forEach((d) => { d.open = true; }));
    await p.click(`.voy-item[data-vk="${k}"]`);
    await p.waitForFunction((key) => state.voyageKey === key && !state.opening, k, { timeout: 30000 });
    await sleep(1500); await p.evaluate(() => { if (window.ConeCargoPlan && window.ConeCargoPlan.close) window.ConeCargoPlan.close(); }); await sleep(300);
  };
  try {
    const t = await open({ delay: 700 });
    const p = t.page;
    await p.waitForSelector('.voy-item');
    const early = await list(p);
    ok('목록이 먼저 뜨고 대수는 «세는 중» — 틀린 수를 먼저 보이지 않는다', Object.values(early).every((r) => !r.cnt), Object.entries(early).filter(([, r]) => r.cnt));
    await settled(p); await sleep(500);
    const L = await list(p);
    ok('처음 열 때 PORT-MIS 신고는 한 번만 묻는다', t.S.pm === 1, t.S.pm);
    for (const nm of ['옛', '새']) {
      const H = home[nm];
      const diff = (f) => KEYS.filter((k) => !L[k] || !H[k] || f(L[k], H[k])).map((k) => [k, L[k], H[k]]);
      const a = diff((c, h) => c.sched !== h.sched), b = diff((c, h) => c.pilot !== h.pilot), c = diff((c, h) => (c.cnt || '0,0') !== `${h.d},${h.l}`);
      ok(`콘 ↔ ${nm} 홈 — 작업 시각 글이 다른 배 0척`, !a.length, `${a.length}척 ${JSON.stringify(a.slice(0, 2))}`);
      ok(`콘 ↔ ${nm} 홈 — 도선 글이 다른 배 0척`, !b.length, `${b.length}척 ${JSON.stringify(b.slice(0, 2))}`);
      ok(`콘 ↔ ${nm} 홈 — 양하·선적 대수가 다른 배 0척`, !c.length, `${c.length}척 ${JSON.stringify(c.slice(0, 3))}`);
    }
    for (const [k, w] of Object.entries(WANT_NOPOS)) {
      const line = (L[k] || {}).line || '';
      const has = (label, v) => (v ? new RegExp(`${label} \\d+대 · 자리 아직 ${v}대`).test(line) : !new RegExp(`${label} \\d+대 · 자리 아직`).test(line));
      ok(`콘 목록 ${k} — 자리 아직 ${w}`, has('양하', w[0]) && has('선적', w[1]), line);
    }
    await shot(p, 'cone-list-390');
    for (const k of ['MCAT_650N', 'NSDC_2612N', 'TMPZ_2044E']) {
      await pick(p, k);
      const head = await p.evaluate(() => { const e = document.querySelector('#cxHead .cx-cnt'); return e ? e.innerText.replace(/\s+/g, ' ') : ''; });
      const h = home['옛'][k];
      const num = (label) => { const m = head.match(new RegExp(`${label} (?:\\d+\\/)?(\\d+)`)); return m ? Number(m[1]) : 0; };
      ok(`콘 고른 배 머리 ${k} — 홈 대수 ${h.d}/${h.l}`, num('양하') === h.d && num('선적') === h.l, head);
      if (await p.evaluate(() => !!document.querySelector('#cx-sig [data-t]'))) { await p.click('#tCont'); await sleep(300); }
      await p.click('#cxNav [data-tab=cnt]'); await sleep(2000);
      const top = await p.evaluate(() => { const ra = document.getElementById('resultArea'); const e = ra && ra.querySelector('[data-nopos]'); return { n: e ? e.textContent.trim() : '', first: !!e && ra.firstElementChild.contains(e), table: !!(ra && ra.querySelector('table')) }; });
      const nopos = (L[k].line.match(/자리 아직 \d+대/g) || []).length;
      if (nopos) ok(`콘 계산 ${k} — 맨 위에 «자리 없는 N대는 콘 계산에 없음»`, top.first && /자리 없는 .*대는 콘 계산에 없음/.test(top.n), top);
      else ok(`콘 계산 ${k} — 자리가 다 있으면 알림 없음`, !top.n, top);
      await shot(p, `cone-cnt-${k}`);
      await p.click('#cxNav [data-tab=sig]');
    }
    //  작업 중인 배·묶음 배 — 머리의 «완료/전체» 가 옛 홈 줄과 같다
    for (const k of ['NSDC_DONE', 'PCSZ_BND']) {
      await pick(p, k);
      const head = await p.evaluate(() => { const e = document.querySelector('#cxHead .cx-cnt'); return e ? e.innerText.replace(/\s+/g, ' ') : ''; });
      const h = home['옛'][k];
      const m = [...head.matchAll(/(양하|선적) (\d+)\/(\d+)/g)].reduce((o, x) => { o[x[1]] = [Number(x[2]), Number(x[3])]; return o; }, {});
      ok(`콘 머리 ${k} — 완료/전체가 홈과 같다 ${h.dd}/${h.d} · ${h.dl}/${h.l}`, h.dd > 0 && m['양하'] && m['양하'][0] === h.dd && m['양하'][1] === h.d && m['선적'] && m['선적'][0] === h.dl && m['선적'][1] === h.l, head);
    }
    ok('작업 중인 배는 출항 글(PORT-MIS)이 두 앱에 선다', /출항/.test(home['옛'].NSDC_DONE.sched) && L.NSDC_DONE.sched === home['옛'].NSDC_DONE.sched, [home['옛'].NSDC_DONE.sched, L.NSDC_DONE.sched]);
    //  미르 «몇 대» = 머리
    for (const k of ['MCAT_650N', 'TMPZ_2044E']) {
      await pick(p, k);
      const a = await p.evaluate(() => mirAsk('선적 몇 대야', { workOnly: true }));
      const h = home['옛'][k];
      ok(`미르 ${k} «선적 몇 대» = ${h.l}대`, new RegExp(`선적 ${h.l}대`).test(a) && /자리를 아직 모르는 컨이 \d+대/.test(a), a);
    }
    //  켜 둔 화면 — 리스트가 24대 늘고 dataAt 이 바뀌면 머리와 «자리 없는» 상자가 따라온다
    {
      const sec = t.S.db.voyages.TMPZ_2044E.loading;
      for (let i = 0; i < 24; i += 1) { const cn = `TSTU${String(1000000 + i)}`; sec.records[cn] = { cn, pol: 'KRPTK', fe: 'F' }; }
      sec.dataAt = NOW + 1;
      for (let i = 0; i < 4; i += 1) { await p.clock.runFor(31000); await sleep(1200); }
      const r = await p.evaluate(() => ({ head: document.querySelector('#cxHead .cx-cnt').innerText.replace(/\s+/g, ' '), box: (document.querySelector('#resultArea [data-nopos]') || {}).textContent || '' }));
      const n = home['옛'].TMPZ_2044E.l + 24;
      ok(`켜 둔 콘앱 — 새 리스트 뒤 선적 ${n} · 상자도 따라온다`, new RegExp(`선적 0\\/${n}`).test(r.head) && r.box.includes(`선적 ${n}대`), r);
    }
    //  미르 — «(이 배) 양하/선적 (모두) 몇 대야» 만 가로챈다. 날짜·사람·선사·통과화물 물음은 종전 길(빈 답)
    {
      await pick(p, 'NSDC_2612N');
      const ask = (qs) => p.evaluate(async (a) => { const o = []; for (const q of a) o.push([q, await cxMirCount(q)]); return o; }, qs);
      const mine = await ask(['선적 몇 대야', '양하 몇 대야?', '이 배 선적 모두 몇 대야', '양하 선적 몇 대야', '몇 대 남았어', '선적 몇 대 남았어?', '전체 몇 대야']);
      ok('미르 — 양하/선적 몇 대·남은 대수 물음은 머리 수로 답한다', mine.every((a) => a[1]), mine.filter((a) => !a[1]));
      const other = await ask(['오늘 몇 대 했어', '어제 몇 대 했어', '내가 몇 대 했어', '오늘 선적 몇 대 했어', '선적 몇 대 했어', '한 시간에 몇 대 했어', '아침부터 몇 대 했어', '주간에 몇 대 했어', '선적 MSK 몇 대야', '통과화물 몇 대야', 'DG 몇 대야', 'X-RAY 몇 대야', '선적 풀 몇 대야', '40피트 몇 대 남았어', '배에 몇 대 있어', '어제 선적 몇 대야', '김씨 몇 대야', '머스크 몇 대야', '5번 베이 선적 몇 대야', '선적 청도 몇 대야', '내일 몇 대야']);
      ok('미르 — 날짜·사람·선사·통과화물·조건 물음은 가로채지 않는다', other.every((a) => !a[1]), other.filter((a) => a[1]).map((a) => a[0]));
    }
    //  켜 둔 화면 — 30초 갱신으로 완료가 늘면 전체 대수·남은 대수·출항 배지도 같은 최신 셈에서 나온다
    {
      const wait = async () => { for (let i = 0; i < 3; i += 1) { await p.clock.runFor(31000); await sleep(1000); } };
      const v = t.S.db.voyages.NSDC_2612N, done = FX.voyages.NSDC_DONE;
      const before = (await list(p)).NSDC_2612N.sched;
      v.discharge.completed = clone(done.discharge.completed);
      v.loading.completed = Object.fromEntries(ptkKeys(v, 'loading').slice(6).map((c, i) => [c, { at: NOW - 60000 + i, by: '연막' }]));
      await wait();
      const a = (await list(p)).NSDC_2612N;
      ok('켜 둔 콘앱 — 완료가 늘면 목록의 출항 글이 따라온다(175/181)', !/출항/.test(before) && /출항/.test(a.sched), [before, a.sched]);
      v.discharge.completed.TSTU9999999 = { at: NOW, by: '연막' };
      await wait();
      const r = await p.evaluate(() => ({ head: document.querySelector('#cxHead .cx-cnt').innerText.replace(/\s+/g, ' ') }));
      const q = await p.evaluate(() => cxMirCount('양하 몇 대야'));
      const line = (await list(p)).NSDC_2612N.cnt;
      ok('켜 둔 콘앱 — 목록 밖 한 대를 더 내리면 머리·목록·미르가 202 로 같다', /양하 202\/202/.test(r.head) && line === '202,181' && /양하 202대/.test(q), [r.head, line, q]);
    }
    //  묶음 배가 다 끝나면 완료 판정도 참 — 대표번호만 완료 기록이 있어도
    {
      const v = t.S.db.voyages.PCSZ_BND, grouped = new Set(v.bundleList.groups.flatMap((g) => g.cns.slice(1)));
      for (const m of ['discharge', 'loading']) v[m].completed = Object.assign({}, v[m].completed, Object.fromEntries(ptkKeys(v, m).filter((c) => !grouped.has(c)).map((c, i) => [c, { at: NOW - 60000 + i, by: '연막' }])));
      await pick(p, 'PCSZ_BND');
      for (let i = 0; i < 3; i += 1) { await p.clock.runFor(31000); await sleep(1000); }
      const r = await p.evaluate(() => { const c = ctCompute(); return { finished: c.finished, done: c.done, total: c.total }; });
      ok('콘 — 빈 FR 묶음 배가 다 끝나면 완료 판정이 참', r.finished === true && r.done.discharge === r.total.discharge && r.done.loading === r.total.loading, r);
    }
    //  배 이름(코드·항차 번호)이 붙은 대수 물음 — 고른 배는 그대로 받고, 다른 배는 그 배 셈이 있으면 이름을 붙여 답한다
    {
      const ask = (qs) => p.evaluate(async (a) => { const o = []; for (const q of a) o.push([q, await cxMirCount(q)]); return o; }, qs);
      const tl = home['옛'].TMPZ_2044E.l + 24, ml = home['옛'].MCAT_650N.l;
      await pick(p, 'TMPZ_2044E');
      const t1 = await p.evaluate(() => mirAsk('TMPZ 선적 몇 대야', { workOnly: true }));
      ok(`미르 — 고른 배 이름이 붙어도 머리 수(«TMPZ 선적 몇 대야» ${tl})`, t1.startsWith(`선적 ${tl}대`), t1);
      await pick(p, 'MCAT_650N');
      const own = await ask(['MCAT 653S 선적 몇 대 남았어', 'MCAT 선적 몇 대야', 'mcat선적 몇 대야', '653S 선적 몇 대야', 'MCAT 650N 양하 몇 대야']);
      ok('미르 — 고른 배의 코드·양하/선적 항차 번호는 떼고 받는다', own.every((a) => a[1] && /^(양하|선적) /.test(a[1])) && own.slice(0, 4).every((a) => a[1].startsWith(`선적 ${ml}대`)), own);
      const o1 = await p.evaluate(async () => [await mirAsk('TMPZ 2044W 선적 몇 대야', { workOnly: true }), state.voyageKey]);
      ok(`미르 — 다른 배는 이름을 붙여 같은 셈으로(«TMPZ 선적 ${tl}대») · 고른 배는 그대로`, o1[0].startsWith(`TMPZ 선적 ${tl}대`) && o1[1] === 'MCAT_650N', o1);
      const no = await ask(['MCAT MSK 선적 몇 대야', 'MCAT 어제 선적 몇 대야', 'TMPZ 40피트 선적 몇 대야', 'MCAT 999S 선적 몇 대야', 'TMPZ 653S 선적 몇 대야', 'MCAT TMPZ 선적 몇 대야', 'MSK 선적 몇 대야', 'ZZZZ 선적 몇 대야', '선적 MSK 몇 대야']);
      ok('미르 — 날짜·선사·규격·틀린 항차·두 배 이름이 섞이면 받지 않는다', no.every((a) => !a[1]), no.filter((a) => a[1]));
    }
    //  자료가 아직 없는 쪽은 «0대» 라 하지 않는다 — 물은 쪽이 다 없으면 받지 않고(종전 길), 한쪽만 없으면 «자료 아직»
    {
      const ask = (qs) => p.evaluate(async (a) => { const o = []; for (const q of a) o.push([q, await cxMirCount(q)]); return o; }, qs);
      const other = await ask(['RZOR 양하 몇 대 남았어', 'PSGT 몇 대야', 'SWSR 선적 몇 대야', 'DXQD 양하 몇 대야']);
      ok('미르 — 다른 배의 자료 없는 쪽만 물으면 받지 않는다', other.every((a) => !a[1]), other.filter((a) => a[1]));
      const half = await ask(['SWSR 몇 대야']);
      await pick(p, 'SWSR_2613N');
      const none = await ask(['선적 몇 대야', '선적 몇 대 남았어']);
      ok('미르 — 고른 배의 자료 없는 쪽만 물으면 받지 않는다', none.every((a) => !a[1]), none);
      const both = half.concat(await ask(['몇 대 남았어', '양하 선적 몇 대야']));
      ok('미르 — 양하·선적을 함께 물으면 없는 쪽은 «선적 자료 아직»', both.every((a) => /양하 \d+대/.test(a[1]) && /선적 자료 아직/.test(a[1]) && !/선적 0대|전체 0대/.test(a[1])), both);
    }
    ok('콘 — 오류 0 · 쓰기(접속 기록 말고) 0', !t.errs.length && !t.S.writes.filter((w) => w.startsWith('voyages')).length, [t.errs, t.S.writes]);
    await t.ctx.close();
    const f = await open({ fail: true });
    await f.page.waitForSelector('.voy-item'); await settled(f.page); await sleep(800);
    const F = await list(f.page);
    ok('리스트를 못 읽으면 «대수 확인 못 함» — 수를 보이지 않는다', ['MCAT_650N', 'PCSZ_2639E'].every((k) => !F[k].cnt && /대수 확인 못 함/.test(F[k].line)), [F.MCAT_650N, F.PCSZ_2639E]);
    await f.ctx.close();
    if (SHOTS) for (const w of [360, 390, 1280]) for (const [bn, b] of [['어두움', '1'], ['밝음', '4']]) {
      if (w === 1280 && b === '4') continue;
      const s = await open({ w, h: w > 900 ? 900 : 780, ls: { coneAllowOk: '1', cone_seen_intro: '1', master_brightness_v1: b } });
      await s.page.waitForSelector('.voy-item'); await settled(s.page); await sleep(500);
      await shot(s.page, `cone-list-${w}-${bn}`);
      await pick(s.page, 'MCAT_650N'); await shot(s.page, `cone-head-${w}-${bn}`);
      if (await s.page.evaluate(() => !!document.querySelector('#cx-sig [data-t]'))) { await s.page.click('#tCont'); await sleep(300); }
      await s.page.click('#cxNav [data-tab=cnt]'); await sleep(2000); await s.page.evaluate(() => window.scrollTo(0, 0)); await shot(s.page, `cone-cnt-${w}-${bn}`);
      await s.ctx.close();
    }
  } finally { await browser.close(); }
}

(async () => {
  process.env.TZ = 'Asia/Seoul';
  unit();
  const home = await tally();
  await cone(home);
  console.log(`\n두 앱 같은 일정·대수 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
