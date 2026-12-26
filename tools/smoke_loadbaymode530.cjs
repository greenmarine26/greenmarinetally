// 5.30 선적 베이모드 연막검사 — 실소스 항차 화면(VoyagePage → BayViewWork → SearchPanel → GuidedWorkPanel)을 jsdom 에서 그리고 검수원 손 그대로 누른다.
//   검수사 2026-11-29 09:58 «양하 베이모드에선 트윈시 다른곳을 찍으면 앞뒤둘다 보여주는데 선적에서 그기능이 안되는데 될수있게 해주세요» → 10:12 «네».
//   자료 = tools/fixtures/loadbaymode530_stmj.json(STMJ 2676W 선적 계획 347대 실측 GET — 선적 시작 때 상태, 베이사전 STMJ). Firebase 는 메모리 스텁(실제 쓰기 없음).
//   ① 판정(bayMode.js) ② 화면 — 선적 베이뷰 자동 가이드 → 🎯 베이모드 → 트윈 뒤 컨(3587 23-03-04)을 누르면 카드 두 장(앞 9850 21-03-04 · 뒤 3587) → 앞 컨을 눌러도 같은 두 장 → 싱글은 한 장.
'use strict';
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'); const path = require('path'); const os = require('os'); const { execSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0, bad = 0;
const ok = (name, cond, detail = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${detail ? ' — ' + String(detail).slice(0, 600) : ''}`); } };
(async () => {
  const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
  const TMP = fs.mkdtempSync(path.join(fs.existsSync('/dev/shm/hometmp') ? '/dev/shm/hometmp' : os.tmpdir(), 'lbm530_'));
  const FX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/loadbaymode530_stmj.json'), 'utf8'));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const vk = FX.key;
  const voyage = { key: vk, info: clone(FX.info), discharge: { ediContainers: {}, completed: {} }, loading: { ediContainers: clone(FX.loading.ediContainers), completed: {} } };
  const stub = './tools/stub_fbdb_mem.js';
  const aliasFb = `--alias:firebase/app=${stub} --alias:firebase/database=${stub} --alias:firebase/storage=${stub}`;
  //  ── ① 판정 ──
  const unitOut = path.join(TMP, 'u.cjs');
  execSync(`npx esbuild "${path.join(ROOT, 'tools/smoke_fix480_baymode_entry.js')}" --bundle --platform=node --format=cjs --outfile="${unitOut}" --loader:.js=jsx --jsx=automatic ${aliasFb} --log-level=error`, { cwd: ROOT, stdio: 'pipe' });
  const U = require(unitOut);
  ok('① 베이모드는 양하·선적 둘 다(그 밖은 아니다)', U.bayModeOkFor('discharge') && U.bayModeOkFor('loading') && !U.bayModeOkFor('xray') && !U.bayModeOkFor(''));
  ok('① 여는 단 — 선적은 홀드가 남았으면 홀드부터 · 홀드 0 이면 데크 · 데크 잠김(lock)은 보지 않는다 · 양하는 종전(데크부터)', U.bayModeTierOf({ deck: 3, hold: 5 }, 'loading') === 'hold' && U.bayModeTierOf({ deck: 3, hold: 0 }, 'loading') === 'deck' && U.bayModeTierOf({ deck: 0, hold: 2, lock: true }, 'loading') === 'hold' && U.bayModeTierOf({ deck: 3, hold: 5 }) === 'deck' && U.bayModeTierOf({ deck: 0, hold: 5, lock: true }) == null);
  {
    const rem = [{ cn: 'AAAA0000001', bay: '21', row: '03', tier: '02' }, { cn: 'AAAA0000002', bay: '21', row: '03', tier: '04' }];
    const held = new Set(['AAAA0000002']); const gc = () => 22;   // 위(04)가 보류 · 아래(02)를 누른다
    ok('① 보류 위 얹힘(under)은 양하만 — 선적은 아래 칸 보류가 있어도 ok', U.bayModeTargetOf(rem, held, 'AAAA0000001', gc, 'loading').state === 'ok' && U.bayModeTargetOf(rem, held, 'AAAA0000001', gc, 'discharge').state === 'under');
  }
  {
    const H = U.bayModeHatchesOf([{ center: '21', deck: 0, hold: 14 }, { center: '22', deck: 18, hold: 0 }], () => 22, 'loading');
    const D = U.bayModeHatchesOf([{ center: '21', deck: 0, hold: 14 }, { center: '22', deck: 18, hold: 0 }], () => 22);
    ok('① 감사 하3 — 한 해치에 장이 둘이면 선적은 홀드가 남은 장(21)으로 · 양하는 종전(데크 남은 22)', H[0].center === '21' && U.bayModeTierOf(H[0], 'loading') === 'hold' && D[0].center === '22', JSON.stringify({ H, D }));
  }
  {
    const bv = fs.readFileSync(path.join(ROOT, 'src/components/BayViewWork.jsx'), 'utf8');
    ok('① 감사 중2 — 선적 «📝 컨번호 대기» 칸(__SLOT_·예약·번호 대기)은 카드 요청이 아니라 종전 상세', /if \(\/\^__SLOT_\/\.test\(String\(c\.cn\)\) \|\| c\.isBooking \|\| c\.pendingCn\) \{ if \(onOpenContainer\) onOpenContainer\(c\); return; \}\n    setBayPick/.test(bv));
  }
  const src0 = fs.readFileSync(path.join(ROOT, 'src/components/GuidedWorkPanel.jsx'), 'utf8');
  ok('① 데크 먼저 막기(holdDeckGateOf)는 양하만 — 선적 자동 가이드와 같다', /const gate = \(mode === 'discharge' && tg\.tier === 'hold'\) \? holdDeckGateOf\(tg\.center\) : null;/.test(src0));
  //  ── ② 화면 ──
  const ent = path.join(TMP, 'ui.jsx'), out = path.join(TMP, 'ui.js');
  fs.writeFileSync(ent, [
    `import React from "${ROOT}/node_modules/react/index.js";`,
    `import { createRoot } from "${ROOT}/node_modules/react-dom/client.js";`,
    `import VoyagePage from "${ROOT}/src/pages/VoyagePage.jsx";`,
    `let root = null; const el = (v, key) => React.createElement(VoyagePage, { voyageKey: key, voyage: v, inspector: '연막', inspectors: [], portMisData: {}, pilotForecast: {}, onGoHome() {}, onModeChange() {}, initModeOverride: 'loading' });`,
    `window.__go = (json, key) => { root = createRoot(document.getElementById('root')); root.render(el(JSON.parse(json), key)); };`,
  ].join('\n'));
  execSync(`npx esbuild "${ent}" --bundle --loader:.jsx=jsx --loader:.js=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic --external:fs --external:path --external:url ${aliasFb} --outfile="${out}" --log-level=error`, { cwd: ROOT, stdio: 'pipe' });
  const src = fs.readFileSync(out, 'utf8');
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
  const W = dom.window, errs = [];
  W.addEventListener('error', (ev) => errs.push(ev.message)); W.console.warn = () => {}; W.console.log = () => {};
  W.matchMedia = W.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  W.scrollTo = () => {}; W.scrollBy = () => {}; W.HTMLElement.prototype.scrollIntoView = function () {};
  W.global = W; W.speechSynthesis = { speak() {}, cancel() {}, getVoices() { return []; } };
  W.alert = () => {};
  const notices = []; W.addEventListener('writeNotice', (ev) => notices.push(String((ev.detail && ev.detail.message) || '')));
  W.localStorage.setItem('gm_equip_no', '3호기'); W.localStorage.setItem('master_active_inspector_v1', '연막');
  W.__memdb = { voyages: { [vk]: clone(voyage) }, ship_bay_dict_v3: { STMJ: clone(FX.shipDict) } };
  W.__fbShipBayDict = { STMJ: clone(FX.shipDict) };
  try { W.eval(src); W.__go(JSON.stringify(voyage), vk); } catch (er) { errs.push('THROW ' + er.message); }
  await sleep(400);
  const d = W.document;
  const txt = (b) => b.textContent.replace(/\s+/g, ' ').trim();
  const click = async (b, ms = 350) => { if (b) { b.dispatchEvent(new W.MouseEvent('click', { bubbles: true })); await sleep(ms); } };
  const btn = (re) => [...d.querySelectorAll('button')].find((b) => re.test(txt(b)) && !b.disabled);
  const until = async (fn, ms = 4000) => { const end = Date.now() + ms; let v = fn(); while (!v && Date.now() < end) { await sleep(60); v = fn(); } return v; };
  const cards = () => [...d.querySelectorAll('[data-gw-card]')].map((c) => ({ label: c.getAttribute('data-gw-card'), cn: c.getAttribute('data-gw-cn'), pos: c.getAttribute('data-gw-pos') }));
  const bottom = () => d.querySelector('[data-bayview-bottom]');
  const cell = (cn) => [...(bottom() || d).querySelectorAll('button')].find((b) => txt(b).includes(cn.slice(-4)) && b.className.includes('relative'));
  await click([...d.querySelectorAll('button[role="tab"]')].find((b) => /작업 시작/.test(b.textContent)), 350);
  await click(await until(() => btn(/^베이뷰 작업/)), 400);
  await click(await until(() => btn(/자동 가이드$/)), 450);
  { const side = await until(() => btn(/좌현 접안/), 2500); if (side) { await click(side, 500); const okb = await until(() => btn(/^맞습니다$/), 2000); if (okb) await click(okb, 500); } }
  await until(() => /작업할 베이를 선택하세요/.test(d.body.textContent));
  const chip = await until(() => [...d.querySelectorAll('button')].find((b) => { const m = txt(b).match(/^B([\d·]+)/); return m && m[1].split('·').map(Number).some((x) => [21, 22, 23].includes(x)) && /남은 컨/.test(txt(b)); }));
  ok('② 선적 자동 가이드 — 21·23 장 칩이 있다', !!chip, [...d.querySelectorAll('button')].map(txt).slice(0, 40).join(' | '));
  await click(chip, 400);
  { const keep = btn(/그대로$/); if (keep) await click(keep, 300); }
  const on = await until(() => d.querySelector('[data-bayview-baymode-on]'), 3000);
  ok('② 선적 베이뷰에 🎯 베이모드 단추가 있다', !!on && /선적/.test(on.getAttribute('title') || ''), on && on.getAttribute('title'));
  await click(on, 700);
  ok('② 베이모드 켜짐 — 🎯 칩 «베이모드(선적)» · 해제 단추', !!d.querySelector('[data-bayview-baymode]') && /선적/.test(d.querySelector('[data-bayview-baymode]').getAttribute('title') || '') && !!d.querySelector('[data-bayview-baymode-off]'));
  const press = async (cn) => { notices.length = 0; const c = await until(() => cell(cn), 3000); await click(c, 1300); return { has: !!c, cards: cards(), notices: notices.slice() }; };
  const r1 = await press('BEAU2703587');
  const pair = (r) => r.cards.length === 2 && r.cards[0].label === '앞' && r.cards[1].label === '뒤' && /9850$/.test(r.cards[0].cn) && r.cards[0].pos === '21-03-04' && r.cards[1].cn === 'BEAU2703587' && r.cards[1].pos === '23-03-04';
  ok(`② 트윈 뒤 컨 3587(23-03-04)을 누르면 카드 두 장 — ${r1.cards.map((x) => `${x.label}:${String(x.cn).slice(-4)}@${x.pos}`).join(' / ')}`, r1.has && pair(r1), JSON.stringify({ r1, errs: errs.slice(0, 3) }));
  { const bl = d.querySelector('[data-gw-baypick-blocked]'); ok(`② 감사 중1 — 아래 칸(21-03-02·23-03-02)이 안 실린 트윈을 고르면 선적 문구 «아래…» — «${bl ? txt(bl) : '(없음)'}»`, !!bl && /아래/.test(txt(bl)) && !/위에 안 내린|내리지 않은/.test(txt(bl))); }
  ok('② 그림에 보라 테두리 두 칸', bottom() && bottom().querySelectorAll('.ring-violet-400').length === 2, bottom() && String(bottom().querySelectorAll('.ring-violet-400').length));
  ok('② 일괄 확인 단추(선적확인)가 카드에 있다', !!btn(/선적확인/));
  const front = r1.cards[0] && r1.cards[0].cn;
  const r2 = front ? await press(front) : { cards: [] };
  ok(`② 앞 컨(${String(front).slice(-4)})을 눌러도 같은 두 장`, pair(r2), JSON.stringify(r2));
  //  싱글 — 시뮬에서 짝 없는 20피트
  const ft = U.guideTwinOf((t, a, used) => U.findTwinCandidate(t, a, used, '', 'STMJ', Object.values(voyage.loading.ediContainers)));
  const all = Object.values(voyage.loading.ediContainers).map((c) => ({ ...c, _mode: 'loading', _ptk: true }));
  const gcx = (b) => { const k = parseInt(b, 10); return k % 2 ? (k % 4 === 1 ? k + 1 : k - 1) : k; };
  const single = all.filter((c) => /20/.test(c.tp) && gcx(c.bay) === 22).find((c) => { const tg = all.filter((x) => gcx(x.bay) === 22 && ((parseInt(x.tier, 10) >= 80) === (parseInt(c.tier, 10) >= 80))); const q = U.buildGuidedQueue({ containers: tg, mode: 'loading', evenRowsSeaSide: false, findTwin: ft, frontCns: [c.cn], planAll: all }); return q[0] && q[0].main.cn === c.cn && !q[0].twin; });
  if (single) { const r3 = await press(single.cn); ok(`② 짝 없는 20피트(${single.cn.slice(-4)} ${single.bay}-${single.row}-${single.tier})는 한 장`, r3.cards.length === 1 && r3.cards[0].cn === single.cn, JSON.stringify(r3)); }
  else ok('② 22 장에 짝 없는 20피트가 있어야 한다(실자료 STMJ 2676W — 없으면 자료가 바뀐 것)', false);
  //  5.31 — 선적 베이모드에서 선적 순서를 고른다. ★ 5.32 — 베이모드 한 줄은 양하와 같은 [육상부터][해상부터][⚙], 묶음은 ⚙ 로 연 순서 창 안.
  //    누르면 호기 칸(info.workOrder/3호기)에 loadOrder 를 적는다(메모리 스텁).
  {
    const mini = d.querySelector('[data-gw-mini-order="loading"]');
    ok('② 5.32 선적 베이모드 한 줄 = 양하와 같은 [육상부터][해상부터][🔊][속도][⚙] (5.35 소리·속도 단추)', !!mini && mini.querySelectorAll('button').length === 5 && !!mini.querySelector('[data-gw-rate="mini"]') && !!mini.querySelector('[data-gw-voice="mini"]') && /육상부터/.test(txt(mini)) && /해상부터/.test(txt(mini)) && !!mini.querySelector('[data-gw-mini-gear]'));
    await click(mini && mini.querySelector('[data-gw-mini-gear]'), 400);
    const rowB = d.querySelector('[data-gw-loadorder-pick="row"]');
    ok('② 5.32 ⚙ 로 연 선적 순서 창에 묶음 넷(도착항 묶음 · 로우 순서 · 포트 블록 · 5.53 크기 블록)', !!d.querySelector('[data-gw-order-sheet="loading"]') && d.querySelectorAll('[data-gw-loadorder-pick]').length === 4 && !!d.querySelector('[data-gw-loadorder-pick="block"]') && !!d.querySelector('[data-gw-loadorder-pick="size"]'));
    await click(rowB, 600);
    const wo = (((W.__memdb.voyages[vk] || {}).info || {}).workOrder || {});
    ok(`② 5.31 [로우 순서]를 누르면 3호기 칸에 loadOrder row — ${JSON.stringify(wo)}`, !!wo['3호기'] && wo['3호기'].loadOrder === 'row');
    await click(d.querySelector('[data-gw-mini-order="loading"] [data-gw-row-pick="land"]'), 600);
    const wo2 = (((W.__memdb.voyages[vk] || {}).info || {}).workOrder || {})['3호기'] || {};
    ok(`② 5.32 선적 [육상부터]를 누르면 loadRowFrom land · 양하 칸(rowFrom)과 묶음(loadOrder row)은 그대로 — ${JSON.stringify(wo2)}`, wo2.loadRowFrom === 'land' && wo2.rowFrom === 'land' && wo2.loadOrder === 'row');
  }
  ok('② 화면 오류 없음', !errs.length, errs.slice(0, 3).join(' | '));
  //  ③ 실제 기록은 하지 않았다(눌러 보기만)
  ok('③ 누르기만으로는 완료 기록이 생기지 않는다', !Object.keys(((W.__memdb.voyages[vk] || {}).loading || {}).completed || {}).length);
  try { W.close(); } catch (e) { /* 창 */ }
  console.log(`5.30 선적 베이모드 연막검사 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('  ✘ 실행 오류 — ' + (e && e.stack || e)); process.exit(1); });
