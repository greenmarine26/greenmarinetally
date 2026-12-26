// 2단 길 잇기(작업 쪽) 연막 — 새 작업 화면을 켠 채 옛 그림이 나오는 길(설계 1-B ⑩~⑮)을 하나씩 열어 옛 표지가 0개인지 본다.
//   함께 잰다 — ㉱ 하던 자리(카드·장·단·수동)가 화면을 바꿔도 그대로인가 · 해치 보고가 두 번 안 나가는가 · ㉲ 옛 수동과 새 수동의 쓰기가 같은가.
//   항차 화면 쪽 길(①~⑨)은 tools/smoke_facepath_voy.cjs 가 본다. Firebase 는 메모리 스텁(tools/stub_fbdb_mem.js — 실제 쓰기 없음).
'use strict';
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
process.env.TZ = 'Asia/Seoul';
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const ONLY = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0, bad = 0;
const ok = (name, cond, detail = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${detail ? ' — ' + String(detail).slice(0, 600) : ''}`); } };
const clone = (o) => JSON.parse(JSON.stringify(o));
const fx = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures', f), 'utf8'));
const TMP = fs.mkdtempSync(path.join(fs.existsSync('/dev/shm/hometmp') ? '/dev/shm/hometmp' : os.tmpdir(), 'face_'));
const STUB = path.join(ROOT, 'tools/stub_fbdb_mem.js');
const ALIAS = `--alias:firebase/app=${STUB} --alias:firebase/database=${STUB} --alias:firebase/storage=${STUB}`;

//  ── 화면 묶음 ──
function bundle() {
  const ent = path.join(TMP, 'e.jsx'), out = path.join(TMP, 'e.js');
  fs.writeFileSync(ent, [
    `import React from "${ROOT}/node_modules/react/index.js";`,
    `import { createRoot } from "${ROOT}/node_modules/react-dom/client.js";`,
    `import VoyagePage from "${ROOT}/src/pages/VoyagePage.jsx";`,
    `import SearchPanel from "${ROOT}/src/components/SearchPanel.jsx";`,
    `import * as pick from "${ROOT}/src/work2/workPick.js"; window.__pick = pick;`,
    `import * as screens from "${ROOT}/src/screenPick.js"; window.__screens = screens;`,
    `import * as goto from "${ROOT}/src/guideGoto.js"; window.__goto = goto;`,
    `let root = null; const el = (v, key, mode, inspector, more) => React.createElement(VoyagePage, { voyageKey: key, voyage: v, inspector, inspectors: [], portMisData: {}, pilotForecast: {}, onGoHome() {}, onModeChange() {}, initModeOverride: mode, ...more });`,
    `window.__go = (json, key, mode, who, more) => { root = createRoot(document.getElementById('root')); root.render(el(JSON.parse(json), key, mode, who, more)); };`,
    `window.__upd = (json, key, mode, who, more) => { root.render(el(JSON.parse(json), key, mode, who, more)); };`,
    `window.__panel = (props) => { root = createRoot(document.getElementById('root')); root.render(React.createElement(SearchPanel, props)); };`,
  ].join('\n'));
  execSync(`npx esbuild "${ent}" --bundle --loader:.jsx=jsx --loader:.js=jsx --loader:.png=dataurl --loader:.json=json --loader:.webp=dataurl --jsx=automatic --external:fs --external:path --external:url ${ALIAS} --alias:pdfjs-dist/build/pdf=${ROOT}/tools/stub_pdfjs.js --define:process.env.NODE_ENV='"development"' --log-level=error --outfile="${out}"`, { cwd: ROOT, stdio: 'pipe' });
  return fs.readFileSync(out, 'utf8');
}
//  시계·난수를 못 박는다 — 옛 수동과 새 수동의 쓰기를 글자까지 견준다
const FREEZE = `(() => { const R = Date; let T = 1767000000000; let s = 7;
  class F extends R { constructor(...a) { if (a.length) super(...a); else super(T); } static now() { return T; } }
  window.Date = F; window.__tick = (n) => { T += n; }; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })()`;

//  ── 옛 표지 ── 새 화면을 켠 채로는 작업 덮개([data-bayview]) 안에 한 순간도 나오면 안 된다(덮개 밑 항차 화면은 facepath_voy 가 본다)
const OLD_SEL = '[data-bayview="pick"], [data-workstyle], [data-gw-group], [data-gw-ex], [data-bayview-title]';
const OLD_TEXT = /자동 가이드 모드 —/;
const OLD_BTN = /^(🤖 자동 가이드|✋ 수동)$/;
const dataOf = (e) => [...e.attributes].map((a) => a.name).filter((a) => /^data-/.test(a)).join(',');
const oldMarks = (d) => {
  const out = [];
  for (const box of d.querySelectorAll('[data-bayview]')) {
    out.push(...[box, ...box.querySelectorAll('*')].filter((e) => e.matches(OLD_SEL)).map(dataOf));
    if (OLD_TEXT.test(box.textContent)) out.push('자동 가이드 모드 —');
    out.push(...[...box.querySelectorAll('button')].map((b) => b.textContent.replace(/\s+/g, ' ').trim()).filter((t) => OLD_BTN.test(t)));
  }
  return out;
};

const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
let SRC = '';
async function openApp(voy, { mode = 'discharge', who = '연막', dict = null, ls = {}, render = true, more = null, wide = false } = {}) {
  const vk = voy.key;
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
  const W = dom.window, errs = [], shares = [];
  W.addEventListener('error', (ev) => errs.push(ev.message));
  W.console.warn = () => {}; W.console.log = () => {};
  W.console.error = (...a) => { const s = a.map(String).join(' '); if (!/act\(/.test(s)) errs.push(s.split('\n')[0].slice(0, 200)); };
  W.matchMedia = () => ({ matches: wide, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  W.scrollTo = () => {}; W.scrollBy = () => {}; W.HTMLElement.prototype.scrollIntoView = function () {};
  W.global = W; W.speechSynthesis = { speak() {}, cancel() {}, getVoices() { return []; } };
  Object.defineProperty(W.navigator, 'share', { configurable: true, value: async (d) => { shares.push(String((d && d.text) || '')); } });
  W.alert = () => {}; W.confirm = () => true;
  W.localStorage.setItem('gm_equip_no', '1호기');
  W.localStorage.setItem('master_active_inspector_v1', who);
  for (const [k, v] of Object.entries(ls)) W.localStorage.setItem(k, v);
  W.__memdb = { voyages: { [vk]: clone(voy) }, ship_bay_dict_v3: dict ? clone(dict) : {} };
  W.__memlog = [];
  W.__fbShipBayDict = dict ? clone(dict) : {};
  W.eval(FREEZE);
  const d = W.document;
  //  ⑫ 처음 한 순간 — 덧붙었다 사라지는 것까지 잡는다(addedNodes)
  const flashed = new Set();
  let watching = false;
  new W.MutationObserver((list) => {
    if (!watching) return;
    for (const m of list) for (const node of m.addedNodes) {
      if (node.nodeType !== 1 || !(node.closest('[data-bayview]') || m.target.closest?.('[data-bayview]'))) continue;
      for (const e of [node, ...node.querySelectorAll('*')]) {
        if (e.matches(OLD_SEL)) flashed.add(dataOf(e));
        if (e.tagName === 'BUTTON' && OLD_BTN.test(e.textContent.trim())) flashed.add(e.textContent.trim());
      }
      if (OLD_TEXT.test(node.textContent || '')) flashed.add('자동 가이드 모드 —');
      if (/작업할 베이를 선택하세요/.test(node.textContent || '')) flashed.add('베이 고르기');
    }
  }).observe(d.body, { childList: true, subtree: true });
  try { W.eval(SRC); if (render) W.__go(JSON.stringify(voy), vk, mode, who, more || {}); } catch (er) { errs.push('THROW ' + er.message); }
  await sleep(350);
  const txt = (b) => (b ? b.textContent.replace(/\s+/g, ' ').trim() : '');
  const H = { W, d, errs, shares, txt, vk, flashed, watch: (on) => { if (on) flashed.clear(); watching = on; } };
  H.btn = (re, root = d) => [...root.querySelectorAll('button')].find((b) => re.test(txt(b)) && !b.disabled);
  H.click = async (b, ms = 250) => { if (!b) return false; W.__tick(1000); b.dispatchEvent(new W.MouseEvent('click', { bubbles: true })); await sleep(ms); return true; };
  H.press = async (re, ms) => H.click(H.btn(re), ms);
  H.sel = async (q, ms) => H.click(d.querySelector(q), ms);
  H.q = (q) => d.querySelector(q);
  H.until = async (fn, ms = 4000) => { const end = Math.ceil(ms / 60); let v = fn(); for (let i = 0; !v && i < end; i += 1) { await sleep(60); v = fn(); } return v; };
  H.sync = async () => { try { W.__upd(JSON.stringify(W.__memdb.voyages[vk]), vk, mode, who, more || {}); } catch (er) { errs.push('SYNC ' + er.message); } await sleep(250); };
  H.type = async (el, v) => { if (!el) return false; Object.getOwnPropertyDescriptor(W.HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new W.Event('input', { bubbles: true })); await sleep(350); return true; };
  H.close = () => { try { W.close(); } catch (e) { /* 창 닫기 */ } };
  return H;
}

//  ── 자료 ──
const KK = fx('kklc2610n_lastdeck.json');
const OB = fx('work42502_obwh.json');
const LAST = ['SEKU5844409', 'KMTU9483037', 'GCXU5888197', 'SEKU1370180', 'SEKU1384558', 'BEAU2297940', 'TEMU0398517'];
function kkVoy() {
  const completed = {}; for (const [cn, r] of Object.entries(KK.discharge.completed)) if (!LAST.includes(cn)) completed[cn] = clone(r);
  return { key: KK.key, info: clone(KK.info), discharge: { ediContainers: clone(KK.discharge.ediContainers), completed }, loading: { ediContainers: {}, completed: {} } };
}
//  두 장(20 은 40피트 둘, 10 은 40피트 둘)짜리 작은 항차
function twoBayVoy() {
  const base = kkVoy(); const one = clone(Object.values(KK.discharge.ediContainers).find((c) => c.bay));
  const mk = (cn, bay, row) => ({ ...clone(one), cn, bay, row, tier: '82', iso: '45G1', tp: '40HC', fe: 'F', dg: '', tmp: '', _shift: false, _keep: false });
  return { ...base, info: { ...base.info, vsl: 'ZZXX', imo: '' }, discharge: { ediContainers: {
    TESU0000201: mk('TESU0000201', '020', '02'), TESU0000202: mk('TESU0000202', '020', '04'), TESU0000101: mk('TESU0000101', '010', '01'), TESU0000102: mk('TESU0000102', '010', '02') },
    completed: {} }, loading: { ediContainers: {}, completed: {} } };
}
const centerOf = (bay) => { const b = parseInt(bay, 10); return b % 2 === 0 ? b : (b % 4 === 1 ? b + 1 : b - 1); };
//  해치를 세는 배 — 6번 장 데크만 끝난 상태(데크 끝 물음)
function deckDoneVoy() {
  const v = { key: OB.key, info: { ...clone(OB.info), vsl: 'OBXX', vslFull: 'OBXX', imo: '' }, discharge: { ...clone(OB.discharge), completed: {}, xraySeals: {} }, loading: { ...clone(OB.loading), completed: {} } };
  for (const [cn, c] of Object.entries(v.discharge.ediContainers)) if (centerOf(c.bay) === 6 && parseInt(c.tier, 10) >= 80) v.discharge.completed[cn] = { at: 1766990000000, by: '연막', equip: '1호기' };
  return v;
}
const HDICT = { ...OB.shipDict, OBXX: OB.shipDict.OBWH || Object.values(OB.shipDict)[0] };

//  ── 누르는 길 ──
const tabStart = async (H) => { await H.click(await H.until(() => [...H.d.querySelectorAll('button[role="tab"]')].find((b) => /작업 시작/.test(b.textContent))), 350); };
const sideOk = async (H) => { const s = H.btn(/우현 접안/); if (s && /접안 방향/.test(H.d.body.textContent)) { await H.click(s, 300); await H.press(/^맞습니다$/, 300); } };
const keep = async (H) => { const k = H.btn(/그대로$/); if (k && /그대로/.test(H.txt(k))) await H.click(k, 300); };
const cnOf = (H) => H.q('[data-w2-cn]')?.getAttribute('data-w2-cn') || '';
const oldCn = (H) => H.q('[data-gw-card]')?.getAttribute('data-gw-cn') || H.q('[data-gw-card]')?.textContent.replace(/\s+/g, ' ').slice(0, 40) || '';
const sheetOf = (H) => H.q('[data-w2-sheet]:not([hidden])')?.getAttribute('data-w2-sheet') || '';
const inSheet = (H, re) => H.btn(re, H.q('[data-w2-sheet]:not([hidden])') || H.d.createElement('div'));
const headText = (H) => H.txt(H.q('[data-w2-head] .w2-title'));
//  새 화면을 켠 채 작업 화면에 들어간다. 항차 쪽 길 잇기 앞이면 [베이뷰 작업] 단추가 남아 있다 — 있으면 누른다.
async function openNew(voy = kkVoy(), { dict = { KKLC: KK.shipDict }, center = 38, ...opt } = {}) {
  const H = await openApp(voy, { dict, ls: { t1_scr_work: '1', ...(opt.ls || {}) }, more: opt.more || null, mode: opt.mode, wide: !!opt.wide });
  H.watch(true);
  await tabStart(H);
  if (!H.q('[data-bayview]')) await H.click(await H.until(() => H.btn(/^베이뷰 작업/)), 500);
  await sleep(500); await sideOk(H); await keep(H);
  if (center && !H.q('[data-w2-cn]')) { if (sheetOf(H) !== 'bay') await H.sel('[data-w2-head] .w2-title', 400); await H.sel(`[data-w2-chip="${center}"]`, 800); await keep(H); }
  return H;
}
const toManual = async (H) => { await H.sel('[data-w2-head] .w2-title', 400); await H.click(inSheet(H, /^수동으로$/), 800); };

//  ── ⑩ ⑪ ⑭ 수동 ──
async function stage10() {
  console.log('⑩ 수동 — 새 화면의 수동 · ⑪ ◀ 는 나가기 · ⑭ 빈 칸 글');
  {
    const H = await openNew(twoBayVoy(), { dict: {}, center: 20 });
    H.watch(true);
    await toManual(H);
    ok('⑩-1 [수동으로] 는 새 화면의 수동(머리줄 «수동» · [자동으로])', /수동/.test(headText(H)) && !!H.q('[data-w2-auto]') && !H.q('[data-w2-card]'), headText(H));
    ok('⑩-2 옛 표지 0개(한 순간도)', oldMarks(H.d).length === 0 && ![...H.flashed].some((x) => x !== '베이 고르기'), [...oldMarks(H.d), ...H.flashed].join(' '));
    ok('⑩-3 아래 그림은 그대로 · 칸 손잡이가 있다(지금 수동과 같은 비율)', !!H.q('[data-bayview="view"] [data-bayview-bottom]') && H.q('[data-bayview-top]').style.flex !== '' && !/304px/.test(H.q('[data-bayview-top]').style.flex), H.q('[data-bayview-top]')?.getAttribute('style'));
    //  장 이름 → 베이 고르기
    await H.sel('[data-w2-head] .w2-title', 500);
    ok('⑩-4 수동에서 장 이름을 누르면 위 칸의 베이 고르기(판 없음)', sheetOf(H) === '' && /작업할 베이를 선택하세요/.test(H.d.body.textContent) && /베이 고르기/.test(headText(H)), `${sheetOf(H)} ${headText(H)}`);
    await H.press(/^B10/, 500); await keep(H);
    if (H.btn(/^🔵 데크/)) await H.press(/^🔵 데크/, 500);
    ok('⑩-5 베이·단을 고르면 조회창 · 머리줄도 그 장', /번 데크 작업 중/.test(H.d.body.textContent) && /10/.test(headText(H)) && !/베이 고르기/.test(headText(H)), headText(H));
    //  검수 3 — 단·베이 변경은 [자동으로]와 한 줄(360 폭에서 번호 칸이 첫 화면에). 높이는 실브라우저 사진으로 본다.
    const row = [...(H.q('[data-w2-auto]')?.parentElement?.querySelectorAll('button') || [])].map((b) => H.txt(b));
    const n단 = [...H.d.querySelectorAll('[data-bayview-top] button')].filter((b) => /^(단|베이) 변경$/.test(H.txt(b))).length;
    ok('⑩-21 [자동으로]·[단 변경]·[베이 변경] 이 한 줄(48px 단추)이고 두 번 그리지 않는다', row.join() === '자동으로,단 변경,베이 변경' && n단 === 2 && [...H.q('[data-w2-auto]').parentElement.children].every((b) => /w2-pb/.test(b.className)), `${row.join()} ${n단}`);
    //  [자동으로]
    H.watch(true);
    await H.sel('[data-w2-auto]', 1000); await keep(H);
    ok('⑩-6 [자동으로] 는 고른 장의 새 카드로 돌아온다', !H.q('[data-w2-auto]') && /^TESU000010/.test(cnOf(H)) && !/수동/.test(headText(H)), `${cnOf(H)} ${headText(H)}`);
    ok('⑩-7 돌아오는 동안 옛 표지 0개', H.flashed.size === 0 && oldMarks(H.d).length === 0, [...H.flashed].join(' '));
    //  미르 [이동] — 수동에서 오면 자동으로
    await toManual(H);
    H.W.__goto.mirGotoRequest({ voyageKey: H.vk, mode: 'discharge', bay: 20, quiet: true }); await sleep(1500); await keep(H);
    ok('⑩-8 수동에서 미르 [이동] 이 오면 새 화면의 자동 카드(그 베이)', !H.q('[data-w2-auto]') && /^TESU000020/.test(cnOf(H)) && oldMarks(H.d).length === 0, `${cnOf(H)} ${oldMarks(H.d).join(' ')}`);
    //  ⑪ 수동에서 ◀
    await toManual(H);
    H.watch(true);
    await H.sel('[data-w2-back]', 700);
    ok('⑪-1 새 수동에서 ◀ 는 나가기(고르기 화면 없음)', !H.q('[data-bayview]') && !H.flashed.has('data-bayview') && !H.q('[data-bayview="pick"]'), H.d.body.textContent.slice(0, 80));
    ok('⑩-9 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
    H.close();
  }
  {
    //  ⑩ [작업 이어서] 의 적어 둔 칸이 수동
    const voy = twoBayVoy();
    const H = await openApp(voy, { dict: {}, render: false, ls: { t1_scr_work: '1', t1_scr_find: '1' } });
    H.W.localStorage.setItem(`gm_bayview_last:${voy.key}:discharge`, JSON.stringify({ by: '연막', at: 1767000000000, bay: 20, tier: 'deck', guide: false, twin: false, follow: false }));
    H.watch(true);
    H.W.__go(JSON.stringify(voy), voy.key, 'discharge', '연막', { resumeSpot: { kind: 'go', screen: 'bayview', mode: 'discharge' } });
    await sleep(1200); await sideOk(H); await keep(H);
    ok('⑩-10 [작업 이어서](수동으로 적어 둔 칸)도 새 수동', !!H.q('[data-w2-head]') && !!H.q('[data-w2-auto]') && /수동/.test(headText(H)), `${headText(H)} ${H.d.body.textContent.slice(0, 80)}`);
    ok('⑩-11 옛 표지 0개(첫 순간 포함)', oldMarks(H.d).length === 0 && ![...H.flashed].some((x) => x !== '베이 고르기'), [...oldMarks(H.d), ...H.flashed].join(' '));
    ok('⑩-12 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
    H.close();
  }
}

//  ── 새 수동의 초과 컨 삭제 ──
async function stage11() {
  console.log('⑩ 새 수동 — 초과 컨 목록과 삭제');
  const voy = twoBayVoy();
  voy.discharge.extras = { XTRU7654321: { cn: 'XTRU7654321', size: '40', fe: 'F', ctype: 'DC', by: '연막', at: 1766990000000, equip: '1호기' } };
  const H = await openNew(voy, { dict: {}, center: 20 });
  await toManual(H);
  const del = () => H.q('[data-bayview-top] button[title="삭제"]');
  ok('⑩-14 새 수동에 초과분 목록과 ✕ 가 있다', !!del() && /초과분 1건/.test(H.d.body.textContent), H.d.body.textContent.slice(0, 160));
  await H.click(del(), 700);
  ok('⑩-15 ✕ 를 누르면 그 초과 기록이 지워진다', !(H.W.__memdb.voyages[H.vk].discharge.extras || {}).XTRU7654321, JSON.stringify(H.W.__memdb.voyages[H.vk].discharge.extras));
  ok('⑩-16 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
  H.close();
  //  미르 [이동]이 수동에서 왔을 때 베이모드까지 드는가 — 컴 폭은 그림 칸 머리에 «🎯 베이모드» 가 적힌다
  const W = await openNew(twoBayVoy(), { dict: {}, center: 20, wide: true });
  const inMode = () => /🎯 베이모드 —/.test(W.d.body.textContent);
  ok('⑩-17 컴 — 장을 고른 자동은 베이모드', inMode(), headText(W));
  await toManual(W);
  ok('⑩-18 수동은 베이모드가 아니다', !!W.q('[data-w2-auto]') && !inMode(), headText(W));
  W.W.__goto.mirGotoRequest({ voyageKey: W.vk, mode: 'discharge', bay: 10, quiet: true }); await sleep(1600); await keep(W);
  ok('⑩-19 수동에서 미르 [이동] — 자동 카드로 오고 베이모드까지 든다', !W.q('[data-w2-auto]') && /^TESU000010/.test(cnOf(W)) && inMode(), `${cnOf(W)} ${headText(W)} 베이모드 ${inMode()}`);
  ok('⑩-20 화면 오류 없음', !W.errs.length, W.errs.slice(0, 3).join(' / '));
  W.close();
}

//  ── ⑫ 처음 한 순간 ──
async function stage12() {
  console.log('⑫ 덮개가 뜨는 한 순간 — 옛 자동/수동 단추·베이 고르기가 번쩍이지 않는다');
  const H = await openNew(kkVoy(), { center: 0 });
  ok('⑫-1 새 화면이 떴다', !!H.q('[data-work2="1"] [data-w2-head]'), H.d.body.textContent.slice(0, 80));
  ok('⑫-2 뜨는 동안 덧붙은 것 가운데 옛 표지·베이 고르기 0개', H.flashed.size === 0, [...H.flashed].join(' '));
  ok('⑭-1 아래 칸에 옛 말(◀ 에서 따라가기)이 없다', !/◀ 에서 따라가기/.test(H.d.body.textContent));
  ok('⑫-3 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
  H.close();
}

//  ── ⑮ LOLO ──
async function stage15() {
  console.log('⑮ LOLO 조회 — 새 그림');
  for (const on of [true, false]) {
    const voy = kkVoy();
    const H = await openApp(voy, { render: false });
    H.watch(true);
    H.W.__panel({ voyage: voy, voyageKey: voy.key, inspector: '연막', mode: 'discharge', isLoloShip: true, workOn: on, onOpenContainer() {} });
    await sleep(600);
    if (on) {
      ok('⑮-1 LOLO — 베이 고르기 없이 조회 칸', !!H.q('input') && !/작업할 베이를 선택하세요/.test(H.d.body.textContent) && /RORO\/LOLO/.test(H.d.body.textContent), H.d.body.textContent.slice(0, 120));
      ok('⑮-2 옛 표지 0개', oldMarks(H.d).length === 0 && H.flashed.size === 0, [...oldMarks(H.d), ...H.flashed].join(' '));
      const add = H.btn(/초과 컨 추가/);
      ok('⑮-3 초과 컨 추가 단추는 새 화면 크기(48px)', !!add && /min-h-\[48px\]/.test(add.className), add && add.className);
    } else {
      const add = H.btn(/초과 컨 추가/);
      ok('⑮-4 끄면 지금 그림(초과 컨 추가 단추 종전 크기)', !!add && !/min-h-\[48px\]/.test(add.className), add && add.className);
    }
    ok(`⑮-5 화면 오류 없음(${on ? '켬' : '끔'})`, !H.errs.length, H.errs.slice(0, 3).join(' / '));
    H.close();
  }
}

//  ── ㉱ 자리 지키기 ──
async function stage20() {
  console.log('㉱ 화면을 바꿔도 하던 자리 그대로 · 해치 보고는 한 번');
  {
    const H = await openNew();
    const first = cnOf(H);
    await H.sel('[data-w2-small="other"]', 600);
    await H.click(inSheet(H, /^BEAU2297940/), 700);
    const goT = () => H.txt(H.q('[data-w2-go]'));
    const goOld = () => [...H.d.querySelectorAll('button')].map((x) => H.txt(x)).find((t) => /양하확인 — BEAU2297940/.test(t)) || '';
    const picked = cnOf(H), head = headText(H), go = goT();
    ok('㉱-1 «다른 컨» 에서 다른 컨을 골랐다', /고른 컨/.test(go), `${first} → ${picked} · ${go}`);
    H.W.__pick.setWorkNew(false); await sleep(700);
    ok('㉱-2 끄면 지금 화면에 고른 것이 그대로', !H.q('[data-w2-head]') && !!goOld(), `${oldCn(H)} / ${H.d.body.textContent.slice(0, 80)}`);
    H.W.__pick.setWorkNew(true); await sleep(700);
    ok('㉱-3 다시 켜면 같은 장·단·같은 고른 컨', cnOf(H) === picked && headText(H) === head && goT() === go, `${cnOf(H)} ${headText(H)} ${goT()} / ${head} ${go}`);
    ok('㉱-4 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
    H.close();
  }
  {
    const H = await openNew(twoBayVoy(), { dict: {}, center: 20 });
    await toManual(H);
    await H.sel('[data-w2-head] .w2-title', 500);
    await H.press(/^B10/, 500); if (H.btn(/^🔵 데크/)) await H.press(/^🔵 데크/, 500);
    H.W.__pick.setWorkNew(false); await sleep(700);
    ok('㉱-5 새 수동에서 끄면 지금 수동 · 같은 베이·단', !H.q('[data-w2-head]') && /10번 데크 작업 중/.test(H.d.body.textContent), H.d.body.textContent.slice(0, 120));
    H.W.__pick.setWorkNew(true); await sleep(700);
    ok('㉱-6 다시 켜면 새 수동 · 같은 베이·단', !!H.q('[data-w2-auto]') && /10번 데크 작업 중/.test(H.d.body.textContent) && oldMarks(H.d).length === 0, `${headText(H)} ${oldMarks(H.d).join(' ')}`);
    ok('㉱-7 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
    H.close();
  }
  {
    //  데크 끝 [해치커버 오픈] — 장수 확인 창이 떠 있는 동안 화면을 바꾸고 확인
    const H = await openNew(deckDoneVoy(), { dict: HDICT, center: 6 });
    const openBtn = () => H.btn(/해치커버 오픈/) || H.q('[data-w2-go]');
    if (!H.q('[data-hatch-confirm]')) await H.click(openBtn(), 700);
    if (!H.q('[data-hatch-confirm]')) await H.click(openBtn(), 700);
    const had = !!H.q('[data-hatch-confirm]');
    H.W.__pick.setWorkNew(false); await sleep(600);
    H.W.__pick.setWorkNew(true); await sleep(600);
    ok('㉱-8 장수 확인 창은 화면을 바꿔도 하나 남는다', had && H.d.querySelectorAll('[data-hatch-confirm]').length === 1, `${had} ${H.d.querySelectorAll('[data-hatch-confirm]').length}`);
    const m = H.q('[data-hatch-confirm]');
    if (m) { if (m.querySelector('[data-hatch-ok]').disabled) await H.click(m.querySelector('[data-hatch-count="1"]'), 200); await H.click(m.querySelector('[data-hatch-ok]'), 900); }
    const reports = () => Object.values(H.W.__memdb.voyages[H.vk].reports || {}).filter((r) => r.type === 'hatch' && r.action === 'open');
    H.W.__pick.setWorkNew(false); await sleep(600); H.W.__pick.setWorkNew(true); await sleep(600);
    ok('㉱-9 해치 오픈 보고는 정확히 한 번', reports().length === 1, `${reports().length}`);
    ok('㉱-10 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
    H.close();
  }
}

//  ── ㉲ 저장 같음 ── 옛 수동과 새 수동에서 같은 컨을 싱글·트윈으로 확인
async function stage30() {
  console.log('㉲ 옛 수동과 새 수동의 쓰기가 같다');
  const LASTDONE = Object.keys(kkVoy().discharge.completed).length;
  const done0 = (H) => Object.keys(H.W.__memdb.voyages[H.vk].discharge.completed || {}).length - LASTDONE;
  const run = async (on, twin) => {
    const voy = kkVoy();
    const H = await openApp(voy, { dict: { KKLC: KK.shipDict }, ls: on ? { t1_scr_work: '1' } : {} });
    await tabStart(H);
    if (!H.q('[data-bayview]')) await H.click(await H.until(() => H.btn(/^베이뷰 작업/)), 500);
    if (on) { await sleep(500); await sideOk(H); await keep(H); if (sheetOf(H) !== 'bay') await H.sel('[data-w2-head] .w2-title', 400); await H.click(inSheet(H, /^수동으로$/), 800); if (!H.q('[data-w2-auto]')) return { err: '새 수동이 안 떴다', H }; }
    else { await H.press(/수동 · 싱글$/, 600); await sideOk(H); }
    if (!/작업할 베이를 선택하세요/.test(H.d.body.textContent)) { const b = H.btn(/^베이 변경$/); if (b) await H.click(b, 500); }
    await H.press(/^B[\d·]*38/, 500); await keep(H); if (H.btn(/^🔵 데크/)) await H.press(/^🔵 데크/, 500);
    if (twin) await H.press(/트윈$/, 500);
    const n0 = H.W.__memlog.length;
    const input = [...H.d.querySelectorAll('input')].find((i) => i.type !== 'file' && i.type !== 'checkbox');
    await H.type(input, twin ? '4558' : '4409');
    for (let i = 0; i < 2; i += 1) {
      const go = [...H.d.querySelectorAll('button')].find((b) => /양하 ?확인|둘 다|모두 완료|✅ ?양하|양하 ?완료/.test(H.txt(b)) && !/보고|시작|취소|✓ 완료/.test(H.txt(b)) && !b.disabled);
      if (!go) break;
      await H.click(go, 900);
      if (done0(H)) break;
    }
    if (!done0(H)) console.log('    덮개: ' + H.txt(H.q('[data-bayview]')).slice(0, 400));
    //  쓰기 자리(op·path)와 끝난 뒤의 항차 자료(시각 숫자는 누름 수가 달라 지운다)를 함께 견준다. 작업 활동 알림(inspectors)은 화면 안 누름 차례마다 달라 뺀다.
    const writes = H.W.__memlog.slice(n0).filter((x) => !/^inspectors\//.test(x.path)).map((x) => `${x.op} ${x.path}`);
    writes.push(JSON.stringify(H.W.__memdb.voyages[H.vk]).replace(/17\d{11}/g, 'T').replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, 'T'));
    const done = Object.keys(H.W.__memdb.voyages[H.vk].discharge.completed || {}).sort();
    return { writes, done, H };
  };
  for (const twin of [false, true]) {
    const tag = twin ? '트윈' : '싱글';
    const a = await run(false, twin), b = await run(true, twin);
    ok(`㉲-${tag} 1 옛 수동에서 확인됐다(${(a.done || []).length - LASTDONE}대)`, !a.err && a.done.length - LASTDONE === (twin ? 2 : 1), a.err || `${a.done} ${a.H.d.body.textContent.slice(0, 200)}`);
    ok(`㉲-${tag} 2 새 수동의 쓰기·항차 자료가 같다(쓰기 ${(a.writes || []).length - 1}줄)`, !a.err && !b.err && a.writes.length > 1 && JSON.stringify(a.writes) === JSON.stringify(b.writes) && JSON.stringify(a.done) === JSON.stringify(b.done), b.err || `옛 ${JSON.stringify(a.writes.slice(0, -1))} ／ 새 ${JSON.stringify(b.writes.slice(0, -1))} 자료 ${a.writes.at(-1) === b.writes.at(-1)}`);
    ok(`㉲-${tag} 3 화면 오류 없음`, !a.H.errs.length && !b.H.errs.length, [...a.H.errs, ...b.H.errs].slice(0, 3).join(' / '));
    a.H.close(); b.H.close();
  }
}

//  ── 하던 자리 ── 덮개가 [작업 시작] 탭 대신 선 때 — 나갔다 오기 · 기존 방식에서 켜고 끄기
const offTab = async (H) => { await H.sel('[data-w2-back]', 800); };
const at10 = (H) => /10번 데크 작업 중/.test(H.d.body.textContent);
const dataWrites = (H) => H.W.__memlog.filter((x) => !/^inspectors\//.test(x.path)).length;
const pickB10 = async (H) => { await H.press(/^B10/, 600); await keep(H); if (H.btn(/^🔵 데크/)) await H.press(/^🔵 데크/, 500); };
async function stage40() {
  console.log('㉳ 작업 시작을 떠났다 와도 · 일하다 켜고 꺼도 하던 베이·단·자동/수동 그대로');
  {
    //  검수원 작업만 켠 폰 — 자동
    const H = await openNew(twoBayVoy(), { dict: {}, center: 20 });
    await H.sel('[data-w2-head] .w2-title', 400); await H.sel('[data-w2-chip="10"]', 900); await keep(H);
    ok('㉳-1 자동 — B10 으로 옮겼다', /^TESU000010/.test(cnOf(H)), cnOf(H));
    await offTab(H);
    ok('㉳-2 ◀ 로 나갔다', !H.q('[data-bayview]'));
    H.watch(true);
    await tabStart(H); await sleep(900); await keep(H);
    ok('㉳-3 [작업 시작] 으로 돌아오면 B10 자동 카드', !H.q('[data-w2-auto]') && /^TESU000010/.test(cnOf(H)) && /10/.test(headText(H)), `${cnOf(H)} ${headText(H)} ${H.d.body.textContent.slice(0, 80)}`);
    ok('㉳-4 옛 표지 0개', oldMarks(H.d).length === 0 && ![...H.flashed].some((x) => x !== '베이 고르기'), [...oldMarks(H.d), ...H.flashed].join(' '));
    //  수동
    await toManual(H);
    if (!at10(H)) { await H.sel('[data-w2-head] .w2-title', 500); await pickB10(H); }
    ok('㉳-5 수동 — 10번 데크', !!H.q('[data-w2-auto]') && at10(H), headText(H));
    await offTab(H); await tabStart(H); await sleep(900);
    ok('㉳-6 돌아오면 새 수동 · 10번 데크 그대로', !!H.q('[data-w2-auto]') && at10(H) && /수동/.test(headText(H)), `${headText(H)} ${H.d.body.textContent.slice(0, 120)}`);
    //  사람이 바뀌면 물려받지 않는다
    H.W.__upd(JSON.stringify(H.W.__memdb.voyages[H.vk]), H.vk, 'discharge', '다른사람', {}); await sleep(400);
    await offTab(H); await tabStart(H); await sleep(900);
    ok('㉳-7 사람이 바뀌면 그 사람의 기억이 아니다', !H.q('[data-w2-auto]'), headText(H));
    ok('㉳-8 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
    H.close();
  }
  for (const find of [false, true]) {
    const tag = find ? '둘 다 켬' : '작업만';
    //  기존 방식 수동으로 일하다 켠다
    const H = await openApp(twoBayVoy(), { dict: {}, ls: find ? { t1_scr_find: '1' } : {} });
    if (find) H.W.__upd(JSON.stringify(H.W.__memdb.voyages[H.vk]), H.vk, 'discharge', '연막', {});
    await (find ? (async () => { await H.click(await H.until(() => H.btn(/작업 시작/)), 500); })() : tabStart(H));
    await H.press(/수동 · 싱글$/, 600); await sideOk(H);
    if (!/작업할 베이를 선택하세요/.test(H.d.body.textContent)) { const b = H.btn(/^베이 변경$/); if (b) await H.click(b, 500); }
    await pickB10(H);
    ok(`㉳-9 기존 방식 수동 10번 데크(${tag})`, at10(H) && !H.q('[data-bayview]'), H.d.body.textContent.slice(0, 120));
    const w0 = dataWrites(H);
    H.W.__pick.setWorkNew(true); await sleep(1200);
    ok(`㉳-10 켜면 새 수동 · 같은 장·단(${tag})`, !!H.q('[data-w2-auto]') && at10(H), `${headText(H)} ${H.d.body.textContent.slice(0, 120)}`);
    H.W.__pick.setWorkNew(false); await sleep(900);
    ok(`㉳-11 끄면 기존 방식 수동 · 같은 장·단(${tag})`, !H.q('[data-bayview]') && at10(H), H.d.body.textContent.slice(0, 120));
    //  기존 방식 자동
    await H.press(/^🤖 자동 가이드$/, 900); await keep(H);
    H.W.__pick.setWorkNew(true); await sleep(1400); await keep(H);
    ok(`㉳-12 기존 방식 자동에서 켜면 새 자동 카드 · 같은 장(${tag})`, !H.q('[data-w2-auto]') && /^TESU000010/.test(cnOf(H)), `${cnOf(H)} ${headText(H)}`);
    H.W.__pick.setWorkNew(false); await sleep(1200); await keep(H);
    ok(`㉳-15 그 자동에서 끄면 기존 방식 자동 · 같은 장(${tag})`, !H.q('[data-bayview]') && /^TESU000010|TESU000010/.test(oldCn(H)), `${oldCn(H)} ${H.d.body.textContent.slice(0, 120)}`);
    ok(`㉳-13 켜고 끄는 동안 자료 쓰기 0(${tag})`, dataWrites(H) === w0, `${dataWrites(H) - w0}`);
    ok(`㉳-14 화면 오류 없음(${tag})`, !H.errs.length, H.errs.slice(0, 3).join(' / '));
    H.close();
  }
}

//  ── 재검수 04b ── 덮개의 첫 자리는 덮개 하나가 정한다(탭 기억은 덮개가 태어날 때만 읽고, 사는 동안은 적기만)
const wctxOf = (H) => JSON.parse(H.W.sessionStorage.getItem(`gm_wctx|${H.vk}|연막|discharge`) || 'null') || {};
const off = async (H) => { H.W.__pick.setWorkNew(false); await sleep(900); };
const on = async (H) => { H.W.__pick.setWorkNew(true); await sleep(1300); await keep(H); };
//  20번 장에 데크 2 · 홀드 2, 10번 장에 데크 2. 완료를 주면 터미널 자리(따라가기)가 그 장이 된다.
function holdVoy() {
  const v = twoBayVoy(), m = v.discharge.ediContainers;
  m.TESU0000203 = { ...clone(m.TESU0000201), cn: 'TESU0000203', tier: '02', row: '02' };
  m.TESU0000204 = { ...clone(m.TESU0000201), cn: 'TESU0000204', tier: '02', row: '01' };
  return v;
}
async function stage41() {
  console.log('㉴ 재검수 — 껐다 켜도 지금 자리 · 시작 보고 뒤는 자동 · 손으로 연 홀드 · 따라가기 자리는 안 적는다');
  {
    //  가 — 끈 동안 장을 옮겼다가 켠다
    const H = await openNew(twoBayVoy(), { dict: {}, center: 20 });
    await off(H);
    await H.press(/^장 ▶$|^◀ 장$/, 900); await keep(H);
    if (!/^TESU000010/.test(oldCn(H))) { await H.press(/^◀ 장$/, 900); await keep(H); }
    ok('㉴-1 끈 채(베이뷰) 10번 장으로 옮겼다', /TESU000010/.test(oldCn(H)), oldCn(H));
    await on(H);
    ok('㉴-2 켜면 지금 자리(10번) — 묵은 기억(20번)으로 튀지 않는다', /^TESU000010/.test(cnOf(H)) && !H.q('[data-w2-auto]'), `${cnOf(H)} ${headText(H)}`);
    //  나 — 끈 동안 수동
    await off(H);
    await H.press(/^🎯 해제$/, 900);   // 베이모드를 풀어야 옛 덮개에 [✋ 수동] 이 있다
    await H.press(/^✋ 수동$/, 900);
    ok('㉴-2b 끈 채 수동으로 바꿨다', !H.q('[data-gw-card]') && !!H.btn(/^✋ 수동$/), H.txt(H.q('[data-bayview]')).slice(0, 200));
    await on(H);
    ok('㉴-3 끈 동안 수동으로 바꿨으면 켜도 수동', !!H.q('[data-w2-auto]'), `${headText(H)} ${cnOf(H)}`);
    ok('㉴-4 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
    H.close();
  }
  {
    //  다 — 따라가기 중에 끄고 켠다 · 따라가기 자리는 기억에 안 적는다
    const voy = twoBayVoy();
    voy.discharge.ediContainers.TESU0000103 = { ...clone(voy.discharge.ediContainers.TESU0000101), cn: 'TESU0000103', row: '03' };
    voy.discharge.completed.TESU0000103 = { at: 1766999940000, by: '연막', equip: '1호기' };
    const H = await openNew(voy, { dict: {}, center: 20 });
    await H.sel('[data-w2-head] .w2-title', 500); await H.sel('[data-w2-follow="on"]', 1500); await keep(H);
    ok('㉴-5 따라가기 — 터미널 자리(10번)', /^TESU000010/.test(cnOf(H)), `${cnOf(H)} ${headText(H)}`);
    ok('㉴-6 따라가는 자리는 탭 기억에 적지 않는다(20번 그대로)', wctxOf(H).bay === 20, JSON.stringify(wctxOf(H)));
    await off(H); await on(H);
    ok('㉴-7 따라가기 중 껐다 켜도 따라가는 장 그대로(10번)', /^TESU000010/.test(cnOf(H)), `${cnOf(H)} ${headText(H)}`);
    await offTab(H); await tabStart(H); await sleep(900); await keep(H);
    ok('㉴-8 나갔다 오면 사람이 고른 자리(20번)', /^TESU000020/.test(cnOf(H)), `${cnOf(H)} ${headText(H)}`);
    ok('㉴-9 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
    H.close();
  }
  {
    //  6 — 기존 방식 수동의 기억이 있어도 시작 보고 뒤 저절로 열리는 화면은 자동
    const H = await openApp(twoBayVoy(), { dict: {} });
    await tabStart(H);
    await H.press(/수동 · 싱글$/, 600); await sideOk(H);
    if (!/작업할 베이를 선택하세요/.test(H.d.body.textContent)) { const b = H.btn(/^베이 변경$/); if (b) await H.click(b, 500); }
    await pickB10(H);
    await H.click([...H.d.querySelectorAll('button[role="tab"]')].find((b) => /^\W*양하/.test(H.txt(b))), 600);
    H.W.__pick.setWorkNew(true); await sleep(500);
    for (const re of [/작업 보고$/, /새 작업 시작$/, /^⬇ 양하$/, /시작 \+ 카톡 보고$/]) await H.click(await H.until(() => H.btn(re)), 700);
    await sleep(900); await sideOk(H); await keep(H);
    ok('㉴-10 시작 보고 뒤 새 화면이 저절로 열렸다', !!H.q('[data-work2="1"]'), H.d.body.textContent.slice(0, 120));
    ok('㉴-11 그 화면은 자동(수동 기억이 이기지 않는다)', !H.q('[data-w2-auto]') && !/수동/.test(headText(H)) && !/번 데크 작업 중/.test(H.d.body.textContent), `${headText(H)} ${H.d.body.textContent.slice(0, 120)}`);
    ok('㉴-12 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
    H.close();
  }
  {
    //  7 — 데크가 남은 채 손으로 연 홀드는 나갔다 와도 그림의 홀드 칸이 카드로 온다
    const H = await openNew(holdVoy(), { dict: {}, center: 20 });
    await H.click(H.btn(/^홀드/, H.q('[data-w2-head]')), 900); await keep(H);
    ok('㉴-13 데크를 남기고 홀드를 열었다', /^TESU000020[34]$/.test(cnOf(H)), `${cnOf(H)} ${headText(H)}`);
    await offTab(H); await tabStart(H); await sleep(1100); await keep(H);
    const other = cnOf(H) === 'TESU0000203' ? '0204' : '0203';
    const cell = [...H.q('[data-bayview-bottom]').querySelectorAll('*')].filter((e) => e.textContent.trim() === other).pop();

    await H.click(cell, 900);
    ok('㉴-14 돌아와서 홀드 칸을 누르면 그 컨이 카드로(데크로 튀지 않는다)', !!cell && cnOf(H) === `TESU000${other}`, `${!!cell} ${cnOf(H)} ${headText(H)}`);
    ok('㉴-15 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
    H.close();
  }
}

const STAGES = { 10: stage10, 11: stage11, 12: stage12, 15: stage15, 20: stage20, 30: stage30, 40: stage40, 41: stage41 };
(async () => {
  try { SRC = bundle(); } catch (e) { console.log('✘ 묶기 실패 ' + String(e.stderr || e.message).slice(0, 800)); process.exit(1); }
  for (const [k, f] of Object.entries(STAGES)) if (!ONLY.length || ONLY.includes(k)) { try { await f(); } catch (e) { ok(`묶음 ${k} 실행`, false, e.stack || e.message); } }
  console.log(`\n2단 길 잇기(작업 쪽) 연막 — ${n}개 중 실패 ${bad}개`);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { /* 임시 폴더 */ }
  process.exit(bad ? 1 : 0);
})();
