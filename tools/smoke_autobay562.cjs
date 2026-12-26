// 5.62 연막검사 — 시작 보고를 마치면 베이모드가 바로 열리는지, 단을 묻지 않는지 실제 항차 화면을 jsdom 에서 눌러 본다(자료 KKLC 2610N 보관본 · Firebase 는 메모리 스텁)
'use strict';
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'), path = require('path'), os = require('os');
const { execSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let bad = 0;
const ok = (m, c, d = '') => { console.log(`  ${c ? '✔' : '✘'} ${m}${c ? '' : ' — ' + String(d).slice(0, 600)}`); if (!c) bad++; };
const clone = (o) => JSON.parse(JSON.stringify(o));
(async () => {
  const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'ab562_'));
  const stub = './tools/stub_fbdb_mem.js';
  const alias = `--alias:firebase/app=${stub} --alias:firebase/database=${stub} --alias:firebase/storage=${stub}`;
  const uo = path.join(TMP, 'u.cjs');
  execSync(`npx esbuild src/bayMode.js --bundle --platform=node --format=cjs --outfile="${uo}" --log-level=error`, { cwd: ROOT, stdio: 'pipe' });
  const T = require(uo).bayModeAutoTierOf;
  ok('판정 양하 — 데크 남음=데크 · 홀드만=홀드 · 이웃 장 데크 잠김=묻는다 · 없음=null', T({ deck: 1, hold: 5 }) === 'deck' && T({ deck: 0, hold: 5 }) === 'hold' && T({ deck: 0, hold: 5, lock: true }) === null && T({ deck: 0, hold: 0 }) === null && T(null) === null);
  ok('판정 선적 — 한쪽 단만 남으면 그 단 · 둘 다 남으면 묻는다', T({ deck: 1, hold: 5 }, 'loading') === null && T({ deck: 0, hold: 5 }, 'loading') === 'hold' && T({ deck: 2, hold: 0 }, 'loading') === 'deck');

  const FX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/kklc2610n_lastdeck.json'), 'utf8'));
  const K = FX.key, all = Object.values(FX.discharge.ediContainers).filter((c) => c && c.cn);
  const deck = (c) => parseInt(c.tier, 10) >= 80, bay = (c) => parseInt(c.bay, 10);
  const LAST = ['SEKU5844409', 'KMTU9483037', 'GCXU5888197', 'SEKU1370180', 'SEKU1384558', 'BEAU2297940', 'TEMU0398517'];
  //  남길 컨만 빼고 전부 완료로 — 완료 기록 꼴은 보관본 것을 쓴다
  const voy = (keep, extra = {}) => { const done = {}; for (const [cn, r] of Object.entries(FX.discharge.completed)) if (!keep.includes(cn)) done[cn] = clone(r); return { key: K, info: { ...clone(FX.info), dischargeDone: null, dischargeDoneAt: null, atdActual: null, terminalStatus: 'working', ...(extra.info || {}) }, discharge: { ediContainers: clone(FX.discharge.ediContainers), completed: done }, loading: { ediContainers: {}, completed: {} }, ...(extra.reports ? { reports: extra.reports } : {}) }; };

  const ent = path.join(TMP, 'e.jsx'), out = path.join(TMP, 'e.js');
  fs.writeFileSync(ent, [
    `import React from "${ROOT}/node_modules/react/index.js";`, `import { createRoot } from "${ROOT}/node_modules/react-dom/client.js";`,
    `import VoyagePage from "${ROOT}/src/pages/VoyagePage.jsx";`, `import { setActiveWorkChoice } from "${ROOT}/src/workChoice.js";`,
    `let root = null; const el = (v, key) => React.createElement(VoyagePage, { voyageKey: key, voyage: v, inspector: '연막', inspectors: [], portMisData: {}, pilotForecast: {}, onGoHome() {}, onModeChange() {}, initModeOverride: 'discharge' });`,
    `window.__go = (j, k) => { root = createRoot(document.getElementById('root')); root.render(el(JSON.parse(j), k)); }; window.__upd = (j, k) => root.render(el(JSON.parse(j), k)); window.__setActive = (c) => setActiveWorkChoice(c);`,
  ].join('\n'));
  execSync(`npx esbuild "${ent}" --bundle --loader:.jsx=jsx --loader:.js=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic --external:fs --external:path --external:url ${alias} --outfile="${out}" --log-level=error`, { cwd: ROOT, stdio: 'pipe' });
  const src = fs.readFileSync(out, 'utf8');

  async function boot(V, { view = false, last = null, equip = '1호기' } = {}) {
    const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
    const W = dom.window, d = W.document, errs = [];
    W.addEventListener('error', (e) => errs.push(e.message)); W.console.warn = () => {}; W.console.log = () => {};
    W.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
    W.scrollTo = () => {}; W.scrollBy = () => {}; W.HTMLElement.prototype.scrollIntoView = function () {};
    W.global = W; W.speechSynthesis = { speak() {}, cancel() {}, getVoices() { return []; } }; W.alert = () => {};
    Object.defineProperty(W.navigator, 'share', { value: async () => {}, configurable: true });
    if (equip) W.localStorage.setItem('gm_equip_no', equip); W.localStorage.setItem('master_active_inspector_v1', '연막');
    if (last) W.localStorage.setItem(`gm_bayview_last:${K}:discharge`, JSON.stringify(last));
    W.__memdb = { voyages: { [K]: clone(V) }, ship_bay_dict_v3: { KKLC: clone(FX.shipDict) } }; W.__fbShipBayDict = { KKLC: clone(FX.shipDict) };
    W.eval(src);
    if (view) W.__setActive({ name: '연막', ymd: new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), mode: 'view', voyageKey: '', equip: '', at: Date.now() });
    W.__go(JSON.stringify(V), K); await sleep(400);
    const H = { W, d, errs, txt: (b) => b.textContent.replace(/\s+/g, ' ').trim() };
    H.click = async (b, ms = 350) => { if (b) { b.dispatchEvent(new W.MouseEvent('click', { bubbles: true })); await sleep(ms); } return !!b; };
    H.btn = (re) => [...d.querySelectorAll('button')].find((b) => re.test(H.txt(b)) && !b.disabled);
    H.until = async (fn, ms = 4000) => { const e = Date.now() + ms; let v = fn(); while (!v && Date.now() < e) { await sleep(60); v = fn(); } return v; };
    H.body = () => d.body.textContent.replace(/\s+/g, ' ');
    H.bm = () => d.querySelector('[data-bayview-baymode]');
    H.cards = () => [...d.querySelectorAll('[data-gw-card]')].map((c) => c.getAttribute('data-gw-pos'));
    H.sync = async () => { W.__upd(JSON.stringify(W.__memdb.voyages[K]), K); await sleep(500); };
    H.start = async (pickEq = true) => {   // 작업 보고 → 새 작업 시작 → 1호기 · 양하 → 시작
      const s = [];
      s.push(await H.click(await H.until(() => H.btn(/작업 보고$/)))); s.push(await H.click(await H.until(() => H.btn(/새 작업 시작$/))));
      if (pickEq) s.push(await H.click(await H.until(() => H.btn(/^🏗 1호기$/)))); s.push(await H.click(await H.until(() => H.btn(/^⬇ 양하$/)))); s.push(await H.click(await H.until(() => H.btn(/시작 \+ 카톡 보고$/)), 1200));
      return s.every(Boolean);
    };
    H.keep = async () => { const s = H.btn(/우현 접안/); if (s) { await H.click(s, 400); await H.click(H.btn(/^맞습니다$/), 400); } await H.click(H.btn(/그대로$/), 400); };
    H.bayBtn = (list) => [...d.querySelectorAll('button')].find((b) => { const m = H.txt(b).match(/^B([\d·]+)/); return m && m[1].split('·').map(Number).some((x) => list.includes(x)) && /남은 컨/.test(H.txt(b)); });
    H.end = () => { try { W.close(); } catch (e) { /* 끝 */ } };
    return H;
  }
  const askTier = (H) => /작업할 단을 선택하세요/.test(H.body());

  { // A — 남은 장 하나: 시작 보고만 하면 베이모드·데크 카드
    const H = await boot(voy(LAST));
    ok('A1 작업 보고 창에서 시작 보고까지 눌렀다', await H.start(), H.body().slice(-300));
    await H.keep(); await H.until(() => H.cards().length > 0, 6000);
    ok('A2 고르기 화면·베이·단을 묻지 않고 베이모드 카드(데크)가 뜬다', !!H.bm() && !H.d.querySelector('[data-bayview="pick"]') && !askTier(H) && H.cards().length >= 1 && H.cards().every((p) => /-8\d$/.test(p)), JSON.stringify({ c: H.cards(), e: H.errs.slice(0, 2), b: H.body().slice(-250) }));
    const V = H.W.__memdb.voyages[K];
    ok('A3 기록 꼴은 그대로 — 시작 보고 한 건(discharge_start · 1호기)', Object.values(V.reports || {}).filter((r) => r.action === 'discharge_start' && r.equip === '1호기').length === 1, JSON.stringify(V.reports));
    await H.click(H.d.querySelector('[data-bayview-baymode-off]'), 700);
    ok('A4 [해제]하면 풀리고 저절로 다시 켜지지 않는다', !H.bm(), '다시 켜짐');
    ok('A5 화면 오류 없음', !H.errs.length, H.errs.join()); H.end();
  }
  const other = (() => { const g = {}; for (const c of all) if (FX.discharge.completed[c.cn] && deck(c) && Math.abs(bay(c) - 38) > 6) (g[bay(c)] = g[bay(c)] || []).push(c.cn); const b = Object.keys(g)[0]; return { b: Number(b), cns: g[b].slice(0, 2) }; })();
  { // B — 남은 장 여럿: 장만 한 번 고른다
    const H = await boot(voy([...LAST, ...other.cns]));
    await H.start(); await H.keep(); await H.until(() => H.bayBtn([37, 38, 39]));
    ok(`B1 남은 장이 여럿(38 · ${other.b})이면 저절로 들어가지 않고 장을 묻는다`, !H.bm() && !!H.bayBtn([37, 38, 39]) && !!H.bayBtn([other.b - 1, other.b, other.b + 1]), H.body().slice(-300));
    await H.click(H.bayBtn([37, 38, 39]), 900); await H.keep(); await H.until(() => H.cards().length > 0, 5000);
    ok('B2 장을 한 번 누르면 단을 묻지 않고 베이모드', !!H.bm() && !askTier(H) && H.cards().length >= 1 && !H.errs.length, JSON.stringify({ c: H.cards(), e: H.errs.slice(0, 2) })); H.end();
  }
  { // C — 손으로 열면 종전 고르기 화면 · 지난번 따라가기를 고른 배도
    const H = await boot(voy(LAST));
    await H.click([...H.d.querySelectorAll('button[role="tab"]')].find((b) => /작업 시작/.test(b.textContent))); await H.click(await H.until(() => H.btn(/^베이뷰 작업/)));
    ok('C1 [베이뷰 작업]을 손으로 누르면 종전 고르기 화면', !!H.d.querySelector('[data-bayview="pick"]') && !H.bm());
    //  손으로 자동 가이드 → 장 → 데크만 남아 단을 안 묻는다 → [뒤로]는 단 화면, 거기서 베이 목록
    await H.click(await H.until(() => H.btn(/자동 가이드$/)), 500); await H.keep(); await H.click(await H.until(() => H.bayBtn([38])), 700); await H.keep();
    ok('C2 데크만 남은 장은 단을 묻지 않고 카드(베이모드는 저절로 안 켜진다)', !H.bm() && !askTier(H) && H.cards().length >= 1, JSON.stringify(H.cards())); H.end();
    const F = await boot(voy(LAST), { last: { follow: true, guide: true, twin: false } }); await F.start(); await sleep(500);
    ok('C3 지난번 따라가기를 고른 배는 시작 보고 뒤 종전 고르기 화면', !!F.d.querySelector('[data-bayview="pick"]') && !F.bm(), F.body().slice(-200)); F.end();
    const R = await boot(voy(LAST), { view: true }); await R.start(); await sleep(400);
    ok('C4 조회만이면 베이뷰가 저절로 열리지 않는다', !R.d.querySelector('[data-bayview]')); R.end();
  }
  { // D — 데크 0 · 홀드 남음 · 커버 열림
    const hold = all.filter((c) => FX.discharge.completed[c.cn] && !deck(c) && bay(c) === 14).map((c) => c.cn).slice(0, 3);
    const D1 = all.filter((c) => FX.discharge.completed[c.cn] && deck(c) && bay(c) === 14).map((c) => c.cn).slice(0, 1);
    ok('D0 시험 자료 — 14번 장 홀드 컨이 있다', hold.length > 0, hold.length);
    if (hold.length) {
      const V = voy([...D1, ...hold], { info: { hatchDone: { 14: 'open' } } });
      const H = await boot(V); await H.start(); await H.keep(); await H.until(() => H.cards().length > 0, 5000);
      ok('D1 커버가 열린 것으로 적혀 있어도 데크가 남았으면 데크부터', !!H.bm() && H.cards().every((p) => /-8\d$/.test(p)) && H.cards().length >= 1, JSON.stringify(H.cards()));
      H.W.__memdb.voyages[K].discharge.completed[D1[0]] = clone(FX.discharge.completed[Object.keys(FX.discharge.completed)[0]]); await H.sync(); await H.keep();
      await H.until(() => H.cards().some((p) => !/-8\d$/.test(p)), 5000);
      ok('D2 데크 마지막을 내리면 «할 컨이 없습니다»에 멈추지 않고 홀드 카드', H.cards().length >= 1 && H.cards().every((p) => !/-8\d$/.test(p)), JSON.stringify({ c: H.cards(), b: H.body().slice(-300) }));
      ok('D3 화면 오류 없음', !H.errs.length, H.errs.join()); H.end();
    }
  }
  { // E — [뒤로]가 막히지 않는가: 기존 방식 전체 화면 가이드
    const H = await boot(voy(LAST));
    await H.click([...H.d.querySelectorAll('button[role="tab"]')].find((b) => /작업 시작/.test(b.textContent))); await H.click(await H.until(() => H.btn(/자동 가이드/)), 500); await H.keep();
    await H.click(await H.until(() => H.bayBtn([38])), 800); await H.keep();
    ok('E1 기존 방식도 장을 고르면 바로 카드', H.cards().length >= 1, H.body().slice(-200));
    const back = await H.until(() => H.btn(/전 화면$/) || H.d.querySelector('[aria-label*="전 화면"]'), 1500);
    ok('E2 [◀ 전 화면]을 누르면 단 고르기 화면에 머문다(저절로 되돌아오지 않는다)', (await H.click(back, 900)) && askTier(H), back ? H.body().slice(-300) : [...H.d.querySelectorAll('button')].map((b) => H.txt(b)).slice(0, 30).join(' / '));
    await H.click(H.btn(/^베이$/), 600); ok('E3 거기서 베이 목록으로 간다', !!H.bayBtn([38]), H.body().slice(-200));
    H.end();
  }
  const tabTo = async (H, re) => H.click([...H.d.querySelectorAll('button[role="tab"]')].find((b) => re.test(b.textContent)), 500);
  { // F — 독립 검수가 찾은 길 넷
    let H = await boot(voy(LAST)); await H.start(); await H.keep(); await H.until(() => H.bm());
    await H.click(H.d.querySelector('[data-bayview-baymode-off]'), 500); await tabTo(H, /양하/); await tabTo(H, /작업 시작/); await sleep(500);
    ok('F1 해제한 뒤 다른 탭을 다녀와도 저절로 다시 켜지지 않는다', !H.bm() && !!H.d.querySelector('[data-bayview="pick"]')); H.end();
    H = await boot(voy([...LAST, ...other.cns])); await H.start(); await H.keep(); await H.until(() => H.bayBtn([38]));
    await H.click(H.btn(/✋ 수동/), 500); await H.click([...H.d.querySelectorAll('button')].find((b) => /B?37·38·39/.test(H.txt(b))), 900);
    ok('F2 시작 보고 뒤 [수동]으로 바꾸면 자동 베이모드로 끌고 가지 않는다', !H.bm() && !H.cards().length, JSON.stringify(H.cards())); H.end();
    H = await boot(voy(LAST), { equip: '' }); const st = await H.start(false); await H.keep(); await H.until(() => H.bm(), 5000);
    ok('F3 이 폰 호기가 비어 있어도 보고한 호기로 베이모드가 열린다', st && !!H.bm() && H.W.localStorage.getItem('gm_equip_no') === '1호기', JSON.stringify([st, H.W.localStorage.getItem('gm_equip_no'), H.body().slice(-200)])); H.end();
    H = await boot(voy([...LAST, ...other.cns])); await tabTo(H, /작업 시작/); await H.click(await H.until(() => H.btn(/자동 가이드/)), 500); await H.keep(); await H.click(await H.until(() => H.bayBtn([38])), 800); await H.keep();
    const chip = [...H.d.querySelectorAll('button')].find((b) => (/^B[\d·()]+ /.test(H.txt(b))) && H.txt(b).slice(1).split(' ')[0].split('·').includes(String(other.b)));
    await H.click(chip, 600); await H.click(H.btn(/그대로$/), 600); await H.until(() => H.cards().some((p) => !/^3[789]-/.test(p)), 2500);
    ok('F4 카드가 떠 있는 채 위 장 칩으로 옮겨도 단을 묻지 않는다', !!chip && !askTier(H) && H.cards().length >= 1 && H.cards().every((p) => !/^3[789]-/.test(p)), JSON.stringify([chip && H.txt(chip), H.cards()])); H.end();
  }
  console.log(bad ? `✘ 5.62 실패 ${bad}` : '✓ 5.62 시작 보고 뒤 베이모드 — 모두 통과'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✘ 5.62 연막 자체 오류', e); process.exit(1); });
