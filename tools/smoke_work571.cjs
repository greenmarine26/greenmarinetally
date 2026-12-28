// 5.76(임시 판) 검수원 작업 새 화면 연막검사 — 설계 02a 11절의 단계마다 한 묶음.
//   ① 옮김만 — 지금 화면 그대로(손대기 전 사본과 #root 글자·쓰기가 같다) · 작업 보고 창의 «닫힌 채 보내기» 손잡이
//   ② 고르기 — workPick.js 와 설정 창 한 줄
//   ③ 순수 함수 — scene · craneEnd · lastDone · 두 번 누름 셈
//   ④ 틀 — 새 화면이 뜨는 자리 · 카드 · 확인 · 작은 단추 · 상태 줄(치수는 시험장 scenario_work571.cjs 가 브라우저로 잰다)
//   실행 — node tools/smoke_work571.cjs [묶음 번호 …]   · 환경변수 W571_BASE=<손대기 전 사본>(없으면 ① 견주기는 «안 돌림»)
//   Firebase 는 메모리 스텁(tools/stub_fbdb_mem.js — 실제 쓰기 없음). 자료는 tools/fixtures 의 보관 사본.
'use strict';
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
process.env.TZ = 'Asia/Seoul';
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const BASE = process.env.W571_BASE ? path.resolve(process.env.W571_BASE) : '';
const ONLY = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0, bad = 0, skipped = 0;
const ok = (name, cond, detail = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${detail ? ' — ' + String(detail).slice(0, 600) : ''}`); } };
const skip = (name) => { skipped += 1; console.log(`  – 안 돌림: ${name}`); };
const clone = (o) => JSON.parse(JSON.stringify(o));
const fx = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures', f), 'utf8'));
const TMP = fs.mkdtempSync(path.join(fs.existsSync('/dev/shm/hometmp') ? '/dev/shm/hometmp' : os.tmpdir(), 'w571_'));
const STUB = path.join(ROOT, 'tools/stub_fbdb_mem.js');
const ALIAS = `--alias:firebase/app=${STUB} --alias:firebase/database=${STUB} --alias:firebase/storage=${STUB}`;

//  ── 화면 묶음 ──
const bundles = new Map();
function bundleOf(root, tag) {
  if (bundles.has(tag)) return bundles.get(tag);
  const ent = path.join(TMP, `${tag}.jsx`), out = path.join(TMP, `${tag}.js`);
  const pick = fs.existsSync(path.join(root, 'src/work2/workPick.js'));
  fs.writeFileSync(ent, [
    `import React from "${root}/node_modules/react/index.js";`,
    `import { createRoot } from "${root}/node_modules/react-dom/client.js";`,
    `import VoyagePage from "${root}/src/pages/VoyagePage.jsx";`,
    `import WorkReportModal from "${root}/src/components/WorkReportModal.jsx";`,
    `import * as back from "${root}/src/backHandler.js"; window.__back = back;`,
    `import * as goto from "${root}/src/guideGoto.js"; window.__goto = goto;`,
    pick ? `import * as pick from "${root}/src/work2/workPick.js"; window.__pick = pick;` : '',
    `let root = null; const el = (v, key, mode, inspector) => React.createElement(VoyagePage, { voyageKey: key, voyage: v, inspector, inspectors: [], portMisData: {}, pilotForecast: {}, onGoHome() {}, onModeChange() {}, initModeOverride: mode });`,
    `window.__go = (json, key, mode, who) => { root = createRoot(document.getElementById('root')); root.render(el(JSON.parse(json), key, mode, who)); };`,
    `window.__upd = (json, key, mode, who) => { root.render(el(JSON.parse(json), key, mode, who)); };`,
    `import CD from "${root}/src/components/ContainerDetailModal.jsx";`,
    `window.__cd = (props) => { const el0 = document.createElement('div'); document.body.appendChild(el0); createRoot(el0).render(React.createElement(CD, props)); };`,
    `window.__wr = (props) => { const host = document.getElementById('root'); const r = root || (root = createRoot(host)); r.render(React.createElement(WorkReportModal, props)); };`,
  ].join('\n'));
  execSync(`npx esbuild "${ent}" --bundle --loader:.jsx=jsx --loader:.js=jsx --loader:.png=dataurl --loader:.json=json --loader:.webp=dataurl --jsx=automatic --external:fs --external:path --external:url ${ALIAS} --alias:pdfjs-dist/build/pdf=${ROOT}/tools/stub_pdfjs.js --define:process.env.NODE_ENV='"development"' --log-level=error --outfile="${out}"`, { cwd: root, stdio: 'pipe' });
  const src = fs.readFileSync(out, 'utf8');
  bundles.set(tag, src);
  return src;
}

//  시계·난수를 못 박는다 — 두 묶음을 글자까지 견주려면 시각과 push 열쇠가 같아야 한다. 누를 때마다 1초씩 간다.
const FREEZE = `(() => { const R = Date; let T = 1767000000000; let s = 7;
  class F extends R { constructor(...a) { if (a.length) super(...a); else super(T); } static now() { return T; } }
  window.Date = F; window.__tick = (n) => { T += n; }; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })()`;

const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
async function openApp(src, voy, { mode = 'discharge', equip = '1호기', who = '연막', dict = null, ls = {}, render = true, db = null } = {}) {
  const vk = voy.key;
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
  const W = dom.window, errs = [], alerts = [], shares = [];
  W.addEventListener('error', (ev) => errs.push(ev.message));
  W.console.warn = () => {}; W.console.log = () => {};
  W.console.error = (...a) => { const s = a.map(String).join(' '); if (!/act\(/.test(s)) errs.push(s.split('\n')[0].slice(0, 200)); };
  W.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  W.scrollTo = () => {}; W.scrollBy = () => {}; W.HTMLElement.prototype.scrollIntoView = function () {};
  W.global = W; W.speechSynthesis = { speak() {}, cancel() {}, getVoices() { return []; } };
  Object.defineProperty(W.navigator, 'share', { configurable: true, value: async (d) => { shares.push(String((d && d.text) || '')); } });
  W.alert = (m) => alerts.push(String(m)); W.confirm = () => true;
  if (equip) W.localStorage.setItem('gm_equip_no', equip);
  W.localStorage.setItem('master_active_inspector_v1', who);
  for (const [k, v] of Object.entries(ls)) W.localStorage.setItem(k, v);
  W.__memdb = { voyages: { [vk]: clone(voy) }, ship_bay_dict_v3: dict ? clone(dict) : {} };
  W.__memlog = [];
  if (db) Object.assign(W.__memdb, clone(db));
  W.__fbShipBayDict = dict ? clone(dict) : {};
  W.eval(FREEZE);
  try { W.eval(src); if (render) W.__go(JSON.stringify(voy), vk, mode, who); } catch (er) { errs.push('THROW ' + er.message); }
  await sleep(300);
  const d = W.document;
  const txt = (b) => (b ? b.textContent.replace(/\s+/g, ' ').trim() : '');
  const H = { W, d, errs, alerts, shares, txt, vk, mode, who };
  H.btn = (re, root = d) => [...root.querySelectorAll('button')].find((b) => re.test(txt(b)) && !b.disabled);
  H.sync = async () => { try { W.__upd(JSON.stringify(W.__memdb.voyages[vk]), vk, mode, who); } catch (er) { errs.push('SYNC ' + er.message); } await sleep(220); };
  H.click = async (b, ms = 200) => { if (!b) return false; W.__tick(1000); b.dispatchEvent(new W.MouseEvent('click', { bubbles: true })); await sleep(ms); return true; };
  H.press = async (re, ms) => H.click(H.btn(re), ms);
  H.sel = async (q, ms) => H.click(d.querySelector(q), ms);
  H.until = async (fn, ms = 3000) => { const end = Math.ceil(ms / 60); let v = fn(); for (let i = 0; !v && i < end; i += 1) { await sleep(60); v = fn(); } return v; };
  H.close = () => { try { W.close(); } catch (e) { /* 창 닫기 */ } };
  return H;
}

//  ── 자료 ──
const KK = fx('kklc2610n_lastdeck.json');
const OB = fx('work42502_obwh.json');
const TN = fx('esealinsp_tnjp26367.json');
const centerOf = (bay) => { const b = parseInt(bay, 10); return b % 2 === 0 ? b : (b % 4 === 1 ? b + 1 : b - 1); };
const LAST = ['SEKU5844409', 'KMTU9483037', 'GCXU5888197', 'SEKU1370180', 'SEKU1384558', 'BEAU2297940', 'TEMU0398517'];
function kkVoy() {
  const completed = {}; for (const [cn, r] of Object.entries(KK.discharge.completed)) if (!LAST.includes(cn)) completed[cn] = clone(r);
  //  터미널 실적 — 완료 몇 대를 2호기가 방금 내린 것으로(고르기 화면의 호기 단추가 뜨게)
  const termWork = {}; let i = 0;
  for (const cn of Object.keys(completed).slice(0, 6)) { const c = KK.discharge.ediContainers[cn]; if (c && c.bay) { termWork[cn] = { at: 1767000000000 - (++i) * 60000, equip: '2호기', pos: `${String(parseInt(c.bay, 10)).padStart(2, '0')}${c.row}${c.tier}` }; } }
  const extras = { ZZZU1234567: { by: '연막', at: 1766999000000, size: '20', fe: 'F', type: 'GP' } };
  return { key: KK.key, info: clone(KK.info), discharge: { ediContainers: clone(KK.discharge.ediContainers), completed, termWork, extras }, loading: { ediContainers: {}, completed: {} } };
}
const obBase = () => ({ key: OB.key, info: clone(OB.info), discharge: { ...clone(OB.discharge), completed: {}, xraySeals: {} }, loading: { ...clone(OB.loading), completed: {} } });
//  OBWH — 장(center)의 조건 맞는 컨만 완료로
function obDone(center, pred, loadingDone = false) {
  const v = obBase();
  for (const [cn, c] of Object.entries(v.discharge.ediContainers)) if (centerOf(c.bay) === center && pred(c)) v.discharge.completed[cn] = { at: 1766990000000, by: '연막', equip: '1호기' };
  if (loadingDone) v.loading = clone(OB.loading);
  return v;
}
const startedDb = (vk) => ({ activeWork: { [vk]: { '1호기': { discharge: { mode: 'discharge', status: 'running', startedAt: 1766980000000, equip: '1호기', by: '연막', inspector: '연막' } } } } });
function tnVoy() {
  const info = clone(TN.info);
  for (const k of Object.keys(info)) if (/Done|depart|workEnd/i.test(k)) delete info[k];
  return { key: TN.key, info, loading: { ...clone(TN.loading), completed: {} } };
}

const hatchShip = (v) => { v.info = { ...v.info, vsl: 'OBXX', vslFull: 'OBXX', imo: '' }; return v; };   // 해치 제외 배(OBWH) 자료를 해치를 세는 배로
const HDICT = { ...OB.shipDict, OBXX: OB.shipDict.OBWH || Object.values(OB.shipDict)[0] };
const hatchOk = async (H) => { const m = H.d.querySelector('[data-hatch-confirm]'); if (!m) return false; if (m.querySelector('[data-hatch-ok]').disabled) await H.click(m.querySelector('[data-hatch-count="1"]')); await H.click(m.querySelector('[data-hatch-ok]'), 600); return true; };

//  ── 표본 장면 ── 누르는 차례를 한 번 적고 두 묶음에 똑같이 돌린다.
const tabStart = async (H) => { await H.click(await H.until(() => [...H.d.querySelectorAll('button[role="tab"]')].find((b) => /작업 시작/.test(b.textContent))), 300); };
const groupChip = (H, center) => [...H.d.querySelectorAll('button')].find((b) => { const m = H.txt(b).match(/^B([\d·]+)/); return m && m[1].split('·').map(Number).includes(center) && /남은 컨/.test(H.txt(b)); });
const sideOk = async (H) => { const s = H.btn(/우현 접안/); if (s && /접안 방향/.test(H.d.body.textContent)) { await H.click(s, 300); await H.click(H.btn(/^맞습니다$/), 300); } };
const keep = async (H) => { const k = H.btn(/그대로$/); if (k && /그대로/.test(H.txt(k))) await H.click(k, 250); };

async function runScenes(src) {
  const shots = [];
  const writes = [];
  const errs = [];
  const snap = (H, name) => shots.push({ name, html: H.d.body.innerHTML, cards: H.d.querySelectorAll('[data-gw-card]').length });
  const end = (H, tag) => { writes.push({ tag, log: H.W.__memlog.map((x) => `${x.op} ${x.path}`), db: JSON.stringify(H.W.__memdb.voyages[H.vk]), shares: H.shares.slice(), alerts: H.alerts.slice() }); errs.push(...H.errs.map((e) => `${tag}: ${e}`)); H.close(); };

  //  A. 기존 방식 — 자동 가이드(KKLC 양하)
  {
    const H = await openApp(src, kkVoy(), { dict: { KKLC: KK.shipDict } });
    await tabStart(H); snap(H, '01 작업 시작 탭');
    await H.press(/자동 가이드$/, 350); await sideOk(H); snap(H, '02 장 고르기');
    await H.click(groupChip(H, 38), 350); await keep(H); snap(H, '03 단 고르기');
    await H.click([...H.d.querySelectorAll('button')].find((b) => /데크/.test(H.txt(b)) && /[1-9]/.test(H.txt(b)) && !/변경|◀|⇄/.test(H.txt(b))), 400); snap(H, '04 데크 카드');
    await H.press(/^다른 컨$/); snap(H, '05 다른 컨');
    await H.press(/^⏸ 보류$/); snap(H, '06 보류');
    await H.press(/^⏸ 보류$/);
    await H.sel('[data-gw-next-cn]', 300); snap(H, '07 다음 예정에서 올림');
    await H.press(/^원래 순서로$/); snap(H, '08 원래 순서로');
    await H.sel('[data-gw-bayfirst="front"]', 300); snap(H, '09 베이 먼저');
    await H.press(/^트윈으로 복귀$/); snap(H, '10 트윈으로 복귀');
    await H.press(/부터 \d+$/, 300); snap(H, '11 갈림 칩');
    await H.press(/^순서대로$/); snap(H, '12 순서대로');
    await H.sel('[data-gw-order-btn]'); snap(H, '13 순서 창');
    await H.press(/양하확인$/, 500); await H.sync(); snap(H, '14 확인 뒤');
    H.W.dispatchEvent(new H.W.CustomEvent('gm-handover-open', { detail: { voyageKey: H.vk } })); await sleep(350); snap(H, '15 질문 답 칸');
    end(H, 'A');
  }
  //  B. 베이뷰 — 고르기 · 자동 · 베이모드 · 장 옮기기 · 수동
  {
    const H = await openApp(src, kkVoy(), { dict: { KKLC: KK.shipDict }, equip: '' });
    await tabStart(H);
    await H.click(await H.until(() => H.btn(/^베이뷰 작업/)), 400); snap(H, '16 베이뷰 고르기');
    await H.sel('[data-bayview="pick"] button.w-full.text-left', 450); snap(H, '17 호기 단추로 들어감');
    await sideOk(H); await keep(H); snap(H, '18 베이뷰 자동');
    if (!H.d.querySelector('[data-gw-card]')) { await H.click(groupChip(H, 38), 350); await keep(H); }
    await H.press(/⇄$/, 300); snap(H, '19 데크 홀드 바꿈');
    await H.press(/⇄$/, 300);
    await H.sel('[data-bayview-baymode-on]', 500); snap(H, '20 베이모드');
    await H.sel('[data-bayview-bm-list]', 250); snap(H, '21 장 목록');
    await H.sel('[data-bayview-bm-next]', 400); await keep(H); snap(H, '22 뒷 장');
    await H.sel('[data-bayview-bm-prev]', 400); await keep(H); snap(H, '23 앞 장');
    await H.press(/양하확인$/, 600); await H.sync(); snap(H, '24 베이모드 확인 뒤');
    await H.sel('[data-bayview-baymode-off]', 400); snap(H, '25 해제');
    await H.press(/^◀$/, 300); await H.press(/수동 · 싱글$/, 400); snap(H, '26 수동 싱글');
    end(H, 'B');
  }
  //  C. 해치를 세는 배(OBWH 자료에 다른 배 이름 — OBWH 는 해치 물음이 없다) — 데크 끝 [해치커버 오픈](openThenHold)
  {
    const H = await openApp(src, hatchShip(obDone(6, (c) => parseInt(c.tier, 10) >= 80)), { dict: HDICT });
    await tabStart(H); await H.press(/자동 가이드$/, 350); await sideOk(H);
    await H.click(groupChip(H, 6), 350); await keep(H);
    if (!H.btn(/해치커버 오픈/)) await H.press(/^🔵 데크|데크 \d/, 400);
    snap(H, '27 데크 끝 물음');
    await H.press(/해치커버 오픈/, 500); snap(H, '28 장수 확인');
    await hatchOk(H);
    await H.sync(); snap(H, '29 연 뒤');
    end(H, 'C');
  }
  //  D. 홀드 마지막 컨 → 홀드 끝 [해치커버 클로즈](closeHoldD)
  {
    const v = hatchShip(obDone(6, () => true, true));
    const left = Object.entries(v.discharge.ediContainers).find(([, c]) => parseInt(c.bay, 10) === 6 && parseInt(c.tier, 10) < 80);
    delete v.discharge.completed[left[0]];
    for (const [cn, c] of Object.entries(v.loading.ediContainers)) if (Math.abs(parseInt(c.bay, 10) - 6) <= 1) { delete v.loading.ediContainers[cn]; delete v.loading.completed[cn]; }   // 이 해치에 실을 선적이 없어야 닫기를 묻는다
    v.reports = { 1: { ts: 1766990000000, by: '연막', type: 'hatch', action: 'open', mode: 'discharge', bays: ['06'], equip: '1호기' } };
    const H = await openApp(src, v, { dict: HDICT });
    await tabStart(H); await H.press(/자동 가이드$/, 350); await sideOk(H); snap(H, '30 마지막 한 대 장 고르기');
    await H.click(groupChip(H, 6), 350); await keep(H);
    if (!H.d.querySelector('[data-gw-card]')) await H.press(/^🟠 홀드|홀드 \d/, 400);
    snap(H, '31 홀드 마지막 카드');
    //  묶음 단추가 아니라 확인만 — 그러면 빈 카드의 «닫을까요» 가 뜬다
    await H.press(/양하확인( · 해치커버 닫기)?$/, 600);
    const m1 = H.d.querySelector('[data-hatch-confirm]'); if (m1) await H.click([...m1.querySelectorAll('button')].find((b) => /취소|닫기/.test(H.txt(b))), 400);
    await H.sync(); snap(H, '32 홀드 끝');
    await H.press(/^🔒 해치커버 클로즈$/, 500); snap(H, '33 닫기 장수 확인');
    await hatchOk(H);
    await H.sync(); snap(H, '33b 닫은 뒤');
    end(H, 'D');
  }
  //  E. TNJP 선적 — 카드 · 트윈 · 실번호 칸 · 접안 · 작업 보고 창
  {
    const H = await openApp(src, tnVoy(), { mode: 'loading', dict: null });
    await tabStart(H); await H.press(/자동 가이드$/, 350); await sideOk(H); snap(H, '34 선적 장 고르기');
    await H.click([...H.d.querySelectorAll('button')].find((b) => /^B[\d·]+/.test(H.txt(b)) && /남은 컨/.test(H.txt(b))), 350); await keep(H);
    if (!H.d.querySelector('[data-gw-card]')) await H.press(/^🟠 홀드|홀드 \d|데크 \d/, 400);
    snap(H, '35 선적 카드');
    await H.sel('[data-gw-seal]', 300); snap(H, '36 실번호 칸');
    await H.press(/선적확인/, 500); await H.sync(); snap(H, '37 선적 확인 뒤');
    await H.press(/작업 보고/, 400); snap(H, '38 작업 보고 창');
    end(H, 'E');
  }
  //  F. 작업 보고 [양하 완료하고 선적 시작] — 창 안 단추(지금 길)
  {
    const H = await openApp(src, obBase(), { dict: OB.shipDict, db: startedDb(OB.key) });
    await tabStart(H); await H.press(/작업 보고/, 450); snap(H, '39 보고 창(선적 있는 배)');
    await H.press(/양하 ?완료$/, 450); snap(H, '40 완료 물음');
    await H.press(/선적 시작$/, 700); await H.sync(); snap(H, '41 보낸 뒤');
    end(H, 'F');
  }
  return { shots, writes, errs };
}

//  ── ① ──
async function stage1() {
  console.log('① 옮김만 — 지금 화면 그대로');
  const cur = bundleOf(ROOT, 'cur');
  if (!BASE) skip('손대기 전 사본과 글자 견주기(W571_BASE 없음)');
  else {
    const base = bundleOf(BASE, 'base');
    const a = await runScenes(base), b = await runScenes(cur);
    ok(`①-1 표본 ${b.shots.length}장면을 두 묶음이 모두 그렸다(스물 이상)`, a.shots.length === b.shots.length && b.shots.length >= 20, `${a.shots.length}/${b.shots.length}`);
    const diff = b.shots.filter((s, i) => !a.shots[i] || a.shots[i].html !== s.html).map((s) => s.name);
    ok(`①-2 장면 ${b.shots.length}개의 화면 글자 어긋남 ${diff.length}`, diff.length === 0, diff.join(', '));
    const wd = b.writes.filter((w, i) => JSON.stringify(w) !== JSON.stringify(a.writes[i])).map((w) => w.tag);
    ok(`①-3 쓰기 차례·마지막 값·카톡 글·알림이 같다(묶음 ${b.writes.length})`, wd.length === 0, wd.join(', '));
    ok('①-4 새 묶음에만 있는 오류가 없다', b.errs.filter((e) => !a.errs.includes(e)).length === 0, b.errs.slice(0, 3).join(' | '));
    console.log('    장면별 카드 수 ' + b.shots.map((s) => `${s.name.slice(0, 2)}:${s.cards}`).join(' '));
    console.log('    쓰기 수 ' + b.writes.map((w) => `${w.tag}:${w.log.length}/카톡${w.shares.length}`).join(' '));
    if (process.env.W571_DUMP) fs.writeFileSync(process.env.W571_DUMP, JSON.stringify(b, null, 1));
  }
  //  ①-W 작업 보고 창 — 닫힌 채로 두 건 보내기(apiRef)
  {
    const share = async (useApi) => {
      const v = obBase();
      const H = await openApp(cur, v, { dict: OB.shipDict, render: false, db: startedDb(v.key) });
      const api = { current: null };
      let started = [];
      const props = { open: !useApi, onClose() {}, voyage: v, voyageKey: v.key, inspector: '연막', pageMode: 'discharge', onStarted: (m, e) => started.push(`${m}:${e}`), ...(useApi ? { apiRef: api } : {}) };
      H.W.__wr(props); await sleep(350);
      let ret;
      if (useApi) {
        const a = api.current;
        if (a && a.runDoneNext) { ret = await a.runDoneNext(true, { equip: a.myEquip }); await sleep(300); }
      } else {
        await H.press(/양하 ?완료$/, 450);
        await H.press(/선적 시작$/, 600);
      }
      const reports = Object.values(H.W.__memdb.voyages[v.key].reports || {}).map((r) => `${r.type}:${r.action}:${r.equip}`);
      const out = { api: api.current, ret, reports, shares: H.shares.slice(), started, H, props };
      return out;
    };
    const click = await share(false), closed = await share(true);
    ok('①-W1 창 단추 길 — 보고 두 건(양하 완료 · 선적 시작)', click.reports.join() === 'work_status:discharge_done:1호기,work_status:loading_start:1호기', click.reports.join());
    ok('①-W2 닫힌 창의 손잡이(apiRef)가 runDoneNext·myEquip·activeWork·hasLoadingWork 를 낸다', !!(closed.api && typeof closed.api.runDoneNext === 'function' && closed.api.myEquip === '1호기' && closed.api.hasLoadingWork === true && 'activeWork' in closed.api && 'myDone' in closed.api && 'busy' in closed.api), JSON.stringify(closed.api && Object.keys(closed.api)));
    ok('①-W3 손잡이로 부른 결과 {ok:true, started:true} · 보고·카톡 글이 창 단추와 같다', !!(closed.ret && closed.ret.ok === true && closed.ret.started === true) && closed.reports.join() === click.reports.join() && closed.shares.join('§') === click.shares.join('§') && closed.shares.length === 1, JSON.stringify({ r: closed.ret, a: closed.reports, s: closed.shares.length }));
    ok('①-W4 닫힌 창은 아무것도 그리지 않는다', closed.H.d.getElementById('root').innerHTML === '');
    closed.H.W.__wr({ ...closed.props, open: true }); await sleep(250);
    closed.H.W.__wr({ ...closed.props, open: false }); await sleep(250);
    ok('①-W5 닫힘→열림→닫힘에 오류 없음(훅 차례 그대로)', closed.H.errs.length === 0, closed.H.errs.join(' | '));
    click.H.close(); closed.H.close();
  }
}

//  실소스 모듈 하나를 묶어 node 에서 부른다(React 가 든 것도 된다)
function modOf(tag, lines) {
  const ent = path.join(TMP, `${tag}.jsx`), out = path.join(TMP, `${tag}.cjs`);
  fs.writeFileSync(ent, lines.join('\n'));
  execSync(`npx esbuild "${ent}" --bundle --platform=node --format=cjs --loader:.jsx=jsx --loader:.js=jsx --loader:.png=dataurl --loader:.json=json --loader:.webp=dataurl --jsx=automatic ${ALIAS} --alias:pdfjs-dist/build/pdf=${ROOT}/tools/stub_pdfjs.js --define:process.env.NODE_ENV='"development"' --log-level=error --outfile="${out}"`, { cwd: ROOT, stdio: 'pipe' });
  return require(out);
}
const needs = (f) => { const has = fs.existsSync(path.join(ROOT, f)); if (!has) ok(`${f} 가 있다`, false); return has; };

//  ── ② ──
async function stage2() {
  console.log('② 화면 고르기 — 처음은 지금 화면 · 기기마다 · 설정 창 한 줄');
  if (!needs('src/work2/workPick.js')) return;
  const src = bundleOf(ROOT, 'cur');
  const H = await openApp(src, kkVoy(), { dict: { KKLC: KK.shipDict }, render: false });
  const P = H.W.__pick;
  let fired = 0; H.W.addEventListener(P.WORK_PICK_EVENT, () => { fired += 1; });
  ok('②-1 처음은 지금 화면', P.isWorkNew() === false);
  P.setWorkNew(true);
  ok('②-2 켜면 기억하고(t1_scr_work) 바뀜 알림이 온다', P.isWorkNew() === true && H.W.localStorage.getItem('t1_scr_work') === '1' && fired === 1 && P.WORK_PICK_EVENT === 't1-screen', `${fired}`);
  P.setWorkNew(false);
  ok('②-3 끄면 열쇠를 지우고 알림이 온다', P.isWorkNew() === false && H.W.localStorage.getItem('t1_scr_work') === null && fired === 2);
  H.close();
  //  설정 창 — react-dom 은 읽힐 때 창이 있어야 한다(창을 먼저 세우고 묶음을 읽는다)
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keepG = { window: global.window, document: global.document, localStorage: global.localStorage, Event: global.Event };
  global.window = dom.window; global.document = dom.window.document; global.localStorage = dom.window.localStorage; global.Event = dom.window.Event;   // 알림(new Event)이 그 창의 것이어야 창이 받는다
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  const M = modOf('ds', [
    `import React from '${ROOT}/node_modules/react/index.js'; import { createRoot } from '${ROOT}/node_modules/react-dom/client.js';`,
    `import D from '${ROOT}/src/components/DisplaySettingsModal.jsx';`,
    `export function mount(el) { const r = createRoot(el); r.render(React.createElement(D, { open: true, onClose() {} })); return r; }`,
  ]);
  try {
    const root = M.mount(dom.window.document.getElementById('root')); await sleep(200);
    const rows = dom.window.document.querySelectorAll('[data-ds-screen="work"]');
    const bs = rows[0] ? [...rows[0].querySelectorAll('button')] : [];
    ok('②-4 설정 창에 작업 화면 고르는 줄이 하나 — «지금 화면 ✓ / 새 화면»', rows.length === 1 && bs.length === 2 && /^지금 화면 ✓$/.test(bs[0].textContent) && bs[1].textContent === '새 화면', `${rows.length} ${bs.map((b) => b.textContent)}`);
    if (bs[1]) { bs[1].dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true })); await sleep(150); }
    ok('②-5 [새 화면] 을 누르면 기억하고 ✓ 가 옮겨 간다', dom.window.localStorage.getItem('t1_scr_work') === '1' && bs[1] && /✓/.test(bs[1].textContent));
    root.unmount();
  } finally { Object.assign(global, keepG); }
  ok('②-6 work2.css 는 본 앱·시험장 진입점에서만 import(화면 파일에서는 안 한다)', /work2\/work2\.css/.test(fs.readFileSync(path.join(ROOT, 'src/main.jsx'), 'utf8')) && /work2\/work2\.css/.test(fs.readFileSync(path.join(ROOT, 'src/sandbox/boot.jsx'), 'utf8'))
    && !execSync(`grep -rln "work2\\.css" src --include=*.jsx --include=*.js || true`, { cwd: ROOT }).toString().split('\n').filter(Boolean).some((f) => !/(^src\/main\.jsx|^src\/sandbox\/boot\.jsx)$/.test(f)));
}

//  ── ③ ──
async function stage3() {
  console.log('③ 순수 함수 — 장면 · 경고 · 상태 줄 · 호기 몫 · 마지막 확인 · 두 번 누름');
  const files = ['src/work2/scene.js', 'src/work2/craneEnd.js', 'src/work2/lastDone.js', 'src/work2/useTwoTap.js'];
  if (!files.map(needs).every(Boolean)) return;
  const M = modOf('pure', [
    `export * from "${ROOT}/src/work2/scene.js";`,
    `export * from "${ROOT}/src/work2/craneEnd.js";`,
    `export * from "${ROOT}/src/work2/lastDone.js";`,
    `export { tapStep, sigOf } from "${ROOT}/src/work2/useTwoTap.js";`,
  ]);
  //  장면이 순수 파일이다 — React·firebase 를 들이지 않는다
  const sceneSrc = fs.readFileSync(path.join(ROOT, 'src/work2/scene.js'), 'utf8');
  ok('③-0 scene.js 는 React·firebase 를 import 하지 않는다', !/from ['"](react|[^'"]*firebase[^'"]*)['"]/.test(sceneSrc));

  //  경고 열 가지
  const all = { mode: 'discharge', deckLeft: 30, weight: { over: true, totalText: '56.2t' },
    cards: [{ side: '', keyBelow: true, above: true, shift: true, posUnknown: true, seal: { error: true, big: 'SITA186854' }, isoDiff: true, swapSlot: '25-03-82', picked: { planned: '1234', pos: '25-03-82' } }] };
  const w = M.warnsOf(all), wl = M.warnLineOf(w);
  ok('③-1 경고 열 가지 — 첫 글은 키자리, «외 9»', w.length === 10 && wl.text === '🔑 아래는 키자리 — 내리지 마세요' && wl.more === 9, JSON.stringify(w.map((x) => x.id)));
  ok('③-2 경고 차례 — 고른 컨이 있으면 그 글이 키자리 다음', w.map((x) => x.id).join() === 'key,picked,above,deckLeft,shift,posUnknown,weight,seal,iso,swap', w.map((x) => x.id).join());
  const picked = M.warnsOf({ mode: 'discharge', cards: [{ side: '', above: true, picked: { planned: '1234', pos: '25-03-82' } }] });
  ok('③-3 다른 컨을 고른 뒤에는 그 글이 앞(키자리 빼고)', picked[0].id === 'picked' && picked[0].text === '계획 1234 대신 · 원래 자리 25-03-82', JSON.stringify(picked));
  ok('③-4 다른 베이면 그 베이를 적는다', M.warnsOf({ mode: 'discharge', cards: [{ side: '', picked: { planned: '1234', pos: '26-01-82', otherBay: '26번 데크' } }] })[0].text === '26번 데크 화물입니다');
  //  5.76(02g 11·8)
  { const d = M.warnsOf({ mode: 'discharge', cards: [{ side: '', seal: { error: true, big: 'A1', dup: '1234' } }] });
    ok('③-4a 실오류와 실 중복이 겹치면 둘 다 센다(«외 1»)', d.length === 2 && d[0].text === '🚨 실오류 — 신고 실 A1' && d[1].text === '🔒 실번호가 1234 와 같음' && M.warnLineOf(d).more === 1, d.map((x) => x.text).join('|'));
    ok('③-4b 중복만이면 한 번', M.warnsOf({ mode: 'discharge', cards: [{ side: '', seal: { dup: '1234' } }] }).length === 1);
    const p = M.primaryOf({ mode: 'discharge', picked: 'single', pickXrayMissing: true, hasCard: true }, 'card');
    ok('③-4c 번호 없는 X-RAY 컨을 고르면 «X-RAY 번호 넣기»(계획 컨 확인이 아니다)', p.text === 'X-RAY 번호 넣기' && p.kind === 'applySingle', `${p.text} ${p.kind}`); }
  const tw = M.warnsOf({ mode: 'loading', cards: [{ side: '앞', above: true, shift: true }, { side: '뒤', above: true }] });
  ok('③-5 트윈 — 둘 다 같은 경고는 하나(이름표 없음), 한쪽 것은 «앞»', tw.length === 2 && tw[0].text === '⚠ 아래에 안 실은 칸이 있음' && tw[1].text === '앞 ◆ 시프팅 — 다시 실을 컨', JSON.stringify(tw));
  const texts = (c, extra = {}) => M.warnsOf({ mode: 'discharge', cards: [{ side: '', ...c }], ...extra }).map((x) => x.text).join('|');
  ok('③-6 실·무게·보관 글', texts({ seal: { trunc: true } }) === '실 끝자리 빠짐' && texts({ seal: { zero: true } }) === '실 앞자리 0 빠짐' && texts({ seal: { dup: '1234' } }) === '🔒 실번호가 1234 와 같음' && texts({ seal: { error: true, big: 'SITA186854' } }) === '🚨 실오류 — 신고 실 SITA186854'
    && texts({ keep: true }) === '🟡 평택에서 안 내립니다' && texts({}, { weight: { imbal: true, diffText: '15.1t' } }) === '⚠ 무게차 15.1t — 수평 주의' && texts({}, { weight: { heavy: true, totalText: '52.0t' } }) === '⚠ 합계 52.0t — 55t까지 트윈 가능' && texts({}, { weight: { over: true, totalText: '56.2t' } }) === '⚠ 합계 56.2t — 한 대씩 권합니다' && texts({}) === '');
  ok('③-7 커버 위 통과화물 — 알리기만(02b 5)', M.coverWarnOf({ kind: 'list', n: 28 }).text === '⚠ 커버 위 28대 — 치워야 열립니다' && M.coverWarnOf({ kind: 'approx', n: 28 }).text === '데크에 통과화물 28대 — 어느 장 위인지 모릅니다' && M.coverWarnOf({ kind: 'doubt', n: 28 }).text === '커버 영역 확인 28대' && M.coverWarnOf(null) === null);

  //  상태 줄 여섯
  const sx = { noPosN: 1, nConf: 2, nNoTerm: 3, ownPause: true, resumeMissing: false, heldMine: 2, heldOther: 0, hatchN: 1, extraN: 1, tier: 'deck', tierDone: 2, tierAll: 30, shipDone: 142, shipAll: 534 };
  const st = M.statusOf(sx);
  ok('③-8 상태 줄 여섯 — «자리 없음 1 · 불일치 2 · 외 4»', st.text === '자리 없음 1 · 불일치 2 · 외 4' && st.more === 4, JSON.stringify(st));
  ok('③-9 [더보기 6] — 알림 종류 수', M.alarmsOf(sx).join() === 'nopos,conflict,pause,held,hatch,extra' && M.moreTextOf(sx) === '더보기 6', JSON.stringify(M.alarmsOf(sx)));
  //  5.85-02 — 상태 줄은 «남음» 꼴 세 줄이다(수는 remainCount 한 벌이 준 left)
  const cnt = (n, done, o = {}) => ({ n, full: 0, empty: 0, unknown: 0, shift: 0, done, all: done + n, ...o });
  const left = (tier) => ({ mode: 'discharge', tierName: tier, tier: cnt(28, 2), ship: cnt(392, 142), planShift: 0 });
  const stv = (o) => M.statusOf({ tier: 'deck', left: left(o?.tier || 'deck'), ...o });
  const sv = (o) => stv(o).text;
  const shipOf = (o) => stv(o).ship.map((p) => p.node).join(' ');
  ok('③-10 알림이 없으면 수 · 홀드 · 따라가기', sv({}) === '이 데크 28 남음 (2/30 내림)' && sv({ tier: 'hold' }) === '이 홀드 28 남음 (2/30 내림)' && sv({ follow: '1호기' }) === '1호기 따라가는 중 · 이 데크 28 남음 (2/30 내림)' && shipOf({}) === '배 392 남음 (142/534 내림)' && shipOf({ follow: '1호기' }) === '배 392 남음 (142/534 내림)', [sv({}), sv({ follow: '1호기' }), shipOf({})].join(' / '));
  ok('③-11 글 — 터미널 미확인 · 재개 보고 없음 · 다른 베이 보류', sv({ nNoTerm: 3 }) === '터미널 미확인 3' && sv({ resumeMissing: true }) === '재개 보고 없음' && sv({ heldOther: 4 }) === '다른 베이 보류 4' && M.moreTextOf({}) === '더보기');

  //  장면 17 가지 — 표 줄마다 (장면 id · 큰 글 · 작은 글 · 확인 글 · 부르는 것 · 작은 단추 넷)
  const base = { mode: 'discharge', equip: '1호기', myEquip: '1호기', api: true, tier: 'deck', restN: 82, unassignedN: 0, shipDone: 142, shipAll: 534, tierDone: 2, tierAll: 30, alarmN: 0 };
  const run = (o) => { const x = { ...base, ...o }; const s = M.sceneOf(x); const p = M.primaryOf(x, s.id); const sm = M.smallsOf(x, s.id); return [s.id, s.big, s.small, p.text, p.kind, sm.map((b) => (b ? b.text : '-')).join(',')].join(' | '); };
  const T = [
    ['1 호기', { equipStep: true }, 'equip | 호기를 고르세요 | 고른 호기로 완료와 보고가 남습니다 | 호기 고르기 | openEquip | 다른 베이,더보기,-,되돌리기'],
    ['2 접안', { needBerth: true, berthGuess: 'starboard' }, 'berth | 접안 방향이 맞습니까 | 자료가 없어 우현 접안으로 정했습니다 | 우현 접안 맞습니다 | pickBerth | 좌현입니다,더보기,-,-'],
    ['3 리스트만', { listOnly: true, listOnlyBay: '6', noPosN: 12 }, 'listOnly | 베이 6 · 빈 베이 | 선적 자료가 아직 없습니다. 자리 모르는 컨 12대 | 그림에서 빈 칸을 누르세요 | none | 다른 베이,더보기,-,되돌리기'],
    ['4 베이 없음', { noGroup: true, groupsN: 3 }, 'noBay | 베이를 고르세요 | 남은 컨 82대 · 베이 3곳 | 베이 고르기 | openBay | 다른 베이,더보기,-,되돌리기'],
    ['5 자리 없음만', { restN: 2, unassignedN: 2 }, 'onlyNoPos | 자리 없는 컨 2대만 남았습니다 | 내린 자리를 넣어 주세요 | 자리 없음 보기 | openNoPos | 다른 베이,더보기,-,되돌리기'],
    ['6 데크 끝', { deckD: true, tierDone: 40, tierAll: 40, holdN: 44 }, 'deckD | 이 데크 40 / 40 끝 | 홀드에 44대 남았습니다. 커버를 열었다고 카톡으로 보고합니다. | 해치커버 열고 홀드로 | openThenHold | 다른 베이,더보기,-,되돌리기'],
    ['7 홀드 끝', { mode: 'loading', holdL: true, tier: 'hold', tierDone: 42, tierAll: 42, deckN: 18 }, 'holdL | 이 홀드 42 / 42 끝 | 데크에 18대 남았습니다. 커버를 닫았다고 카톡으로 보고합니다. | 해치커버 닫고 데크로 | closeThenDeck | 다른 베이,더보기,-,되돌리기'],
    ['7-0 홀드 끝·데크 0', { mode: 'loading', holdL: true, tier: 'hold', tierDone: 42, tierAll: 42, deckN: 0 }, 'holdL | 이 홀드 42 / 42 끝 | 커버를 닫았다고 카톡으로 보고합니다. | 해치커버 닫기 | closeThenDeck | 다른 베이,더보기,-,되돌리기'],
    ['8 카드', { hasCard: true, lastCns: ['TGHU1236580'] }, 'card |  |  | 양하 확인 | confirm | 다른 컨,보류,더보기,6580 되돌리기'],
    ['9 단 없음', { noTier: true, deckN: 0, holdN: 44 }, 'noTier | 데크와 홀드 가운데 고르세요 | 위 데크·홀드 단추를 누르세요 | 홀드 44대로 | setTier | 다른 베이,더보기,-,되돌리기'],
    ['9 잠김', { noTier: true, gate: { n: 3, label: '11 · (12)13' } }, 'noTier | 옆 베이 데크 3대가 남았습니다 |  | 11 · (12)13 데크로 | goBayGate | 다른 베이,더보기,-,되돌리기'],
    ['10 커버 닫기', { closeD: true, tier: 'hold', tierDone: 38, tierAll: 38 }, 'closeD | 이 홀드 38 / 38 끝 | 커버를 닫았다고 카톡으로 보고합니다. | 해치커버 닫기 | closeHoldD | 다른 베이,더보기,-,되돌리기'],
    ['11 바로 선적', { loadNext: true, tier: 'hold', tierDone: 38, tierAll: 38, loadN: 12 }, 'loadNext | 이 홀드 38 / 38 끝 | 이 홀드에 실을 컨 12대가 있어 커버를 닫지 않습니다. | 이 홀드 바로 선적 (12대) | goLoadHoldHere | 다른 베이,더보기,-,되돌리기'],
    ['12 다른 단', { otherN: 38, groupLeftN: 38, tierDone: 40, tierAll: 40 }, 'otherTier | 이 데크 40 / 40 끝 | 홀드에 38대 남았습니다. | 홀드 38대로 | setOtherTier | 다른 베이,더보기,-,되돌리기'],
    ['12 다른 단·보류', { otherN: 38, groupLeftN: 40, heldMineN: 2, tierDone: 38, tierAll: 40 }, 'otherTier | 이 데크 38 / 40 끝 | 보류 2대 · 홀드에 38대 남았습니다. | 홀드 38대로 | setOtherTier | 다른 베이,더보기,-,되돌리기'],
    ['13 보류만', { otherN: 0, groupLeftN: 3, heldMineN: 1, blockedN: 2 }, 'heldOnly | 보류 1대가 남았습니다 | 그 아래 2대는 보류를 풀어야 내립니다. | 보류 보기 | openHeld | 다른 베이,더보기,-,되돌리기'],
    ['14 배 끝', { restN: 0, shipDone: 534, shipAll: 534, hasLoading: true }, 'shipEnd | 양하 534 / 534 끝 | 카톡 두 건 — 1호기 양하 완료 · 1호기 선적 시작 | 양하 완료 보고하고 선적 시작 | twoTap | 다른 베이,더보기,-,되돌리기'],
    ['15 내 호기 끝', { restN: 37, mineEnd: { mine: true, others: ['2호기'] } }, 'mineEnd | 1호기 양하 끝 | 배에는 37대 남았습니다. 2호기가 내리는 중입니다. | 1호기 양하 완료 보고 | twoTap | 다른 베이,더보기,-,되돌리기'],
    ['16 베이 끝', { restN: 37, bayDone: 68, bayAll: 68, next: { center: '13', label: '11 · (12)13' }, mineEnd: { mine: null, others: [] } }, 'bayEnd | 이 베이 68 / 68 끝 | 배에는 37대 남았습니다. | 다음 베이 11 · (12)13 | goBayNext | 다른 베이,보고 창,더보기,되돌리기'],
    ['17 없음', { restN: 0, shipDone: 0, shipAll: 0 }, 'none | 남은 양하 작업이 없습니다 |  | 보고 창 열기 | openReport | 다른 베이,더보기,-,되돌리기'],
  ];
  for (const [name, x, want] of T) { const got = run(x); ok(`③-장면 ${name}`, got === want, got); }
  ok('③-12 «1호기 끝» 단추는 어디에도 없다(02b 3)', !T.some(([, x]) => JSON.stringify(M.smallsOf({ ...base, ...x }, M.sceneOf({ ...base, ...x }).id)).includes('호기 끝')) && !/mineByHand/.test(sceneSrc));
  ok('③-13 다음 베이가 없으면 베이 고르기', (() => { const x = { ...base, restN: 5, bayDone: 1, bayAll: 1, next: null }; const s = M.sceneOf(x); return s.id === 'bayEnd' && M.primaryOf(x, s.id).kind === 'openBay'; })());

  //  카드 상태(2-3)
  const card = (o) => { const x = { ...base, hasCard: true, ...o }; const p = M.primaryOf(x, 'card'); return [p.split ? p.split.map((b) => `${b.text}>${b.kind}`).join('+') : `${p.text}>${p.kind}`, M.smallsOf(x, 'card').map((b) => (b ? b.text + (b.disabled ? '!' : '') : '-')).join(',')].join(' | '); };
  const C = [
    ['트윈', { twin: true }, '트윈 양하 확인>confirm | 다른 컨,한 대씩,더보기,되돌리기'],
    ['선적 한 대', { mode: 'loading' }, '선적 확인>confirm | 다른 컨,보류,더보기,되돌리기'],
    ['해치 열기 묶음', { hatch: 'open' }, '양하 확인 · 해치 열기>confirmHatch | 다른 컨,보류,더보기,되돌리기'],
    ['트윈 해치 닫기', { mode: 'loading', twin: true, hatch: 'close' }, '트윈 선적 확인 · 해치 닫기>confirmHatch | 다른 컨,한 대씩,더보기,되돌리기'],
    ['X-RAY', { xrayMissing: true }, 'X-RAY 번호 넣기>openCardXray | 다른 컨,보류,더보기,되돌리기'],
    ['자리 미정', { mode: 'loading', posUnknownCn: 'TGHU1231234' }, '실린 칸 지정 1234>slotAssign | 다른 컨,보류,더보기,되돌리기'],
    ['고른 한 대 양하', { picked: 'single' }, '고른 컨으로 양하 확인>applySingle | 다른 컨,상세,더보기,고르기 취소'],
    ['고른 한 대 선적', { mode: 'loading', picked: 'single' }, '고른 컨으로 선적 확인>applySingle | 다른 컨,다른 칸에,더보기,고르기 취소'],
    ['고른 트윈 양하', { twin: true, picked: 'twin' }, '고른 컨으로 양하 확인>applyTwin | 다른 컨,-,더보기,고르기 취소'],
    ['고른 트윈 선적', { mode: 'loading', twin: true, picked: 'twin' }, '고른 컨으로 선적 확인>applyTwin | 다른 컨,다른 칸에,더보기,고르기 취소'],
    ['한 대씩', { twin: true, singleMode: true, splitCns: ['TGHU1239660', 'TGHU1239402'] }, '앞 9660 확인>confirmOne:main+뒤 9402 확인>confirmOne:twin | 다른 컨,트윈으로,더보기,되돌리기'],
    ['한 대씩·자리 미정', { twin: true, singleMode: true, mode: 'loading', splitCns: ['TGHU1239660', 'TGHU1239402'], splitUnknown: [false, true] }, '앞 9660 확인>confirmOne:main+뒤 9402 칸 지정>confirmOne:twin | 다른 컨,트윈으로,더보기,되돌리기'],
    ['조회만', { viewOnly: true }, '양하 확인>confirm | 다른 컨,보류!,더보기,되돌리기!'],
  ];
  for (const [name, x, want] of C) { const got = card(x); ok(`③-카드 ${name}`, got === want, got); }
  const bz = { ...base, hasCard: true, busy: true };
  ok('③-14 저장 중 — 확인·작은 단추가 모두 막힌다', M.primaryOf(bz, 'card').disabled === true && M.smallsOf(bz, 'card').every((b) => !b || b.disabled));
  ok('③-15 조회만 — 확인은 눌리되(막는 글을 지금 함수가 낸다) 회색·«조회만»', (() => { const p = M.primaryOf({ ...base, hasCard: true, viewOnly: true }, 'card'); return p.disabled !== true && p.tone === 'gray' && p.note === '조회만'; })());

  //  끝 장면(3-2)
  const end = (o) => { const x = { ...base, restN: 0, shipDone: 534, shipAll: 534, ...o }; const s = M.sceneOf(x); const p = M.primaryOf(x, s.id); return [s.small, p.text, p.kind, p.on === false ? 'off' : 'on', p.send ? `${p.send.withStart}/${p.send.mode}` : '-'].join(' | '); };
  const E = [
    ['선적 없음', {}, '카톡 한 건 — 1호기 양하 완료 | 양하 완료 보고 | twoTap | on | false/discharge'],
    ['선적 있음', { hasLoading: true }, '카톡 두 건 — 1호기 양하 완료 · 1호기 선적 시작 | 양하 완료 보고하고 선적 시작 | twoTap | on | true/discharge'],
    ['선적 이미 시작', { hasLoading: true, lwBusy: true }, '1호기 선적은 이미 시작했습니다. 카톡 한 건 — 1호기 양하 완료 | 양하 완료 보고 | twoTap | on | false/discharge'],
    ['선적 끝', { mode: 'loading', shipDone: 304, shipAll: 304 }, '카톡 한 건 — 1호기 선적 완료 | 선적 완료 보고 | twoTap | on | false/loading'],
    ['보고함', { rep: true }, '1호기 양하 완료 보고를 보냈습니다. | 보고 창 열기 | openReport | on | -'],
    ['보고함·선적 중', { rep: true, lwBusy: true }, '1호기 양하 완료 보고를 보냈습니다. | 선적으로 | goLoading | on | -'],
    ['조회만', { api: false }, '조회만입니다 | 양하 완료 보고 | none | off | -'],
    ['호기 모름', { myEquip: '' }, '내 호기를 모릅니다 | 보고 창 열기 | openReport | on | -'],
    ['한 번 누름', { hasLoading: true, armed: true }, '한 번 더 누르면 카톡이 나갑니다. 1호기 양하 완료 · 1호기 선적 시작 | 한 번 더 누르면 보냅니다 | twoTap | on | true/discharge'],
  ];
  for (const [name, x, want] of E) { const got = end(x); ok(`③-끝 ${name}`, got === want, got); }
  ok('③-16 선적 배 끝 큰 글', M.sceneOf({ ...base, mode: 'loading', restN: 0, shipDone: 304, shipAll: 304 }).big === '선적 304 / 304 끝');
  ok('③-17 실패 — 경고 줄', M.failWarnOf().text === '⚠ 보고를 저장하지 못했습니다. 다시 누르세요.');

  //  상태 줄 오른쪽(2-5)
  const rt = (o, id = 'card') => { const r = M.rightOf({ rowFrom: 'land', nCond: 0, ...o }, id); return r ? `${r.text}>${r.kind}` : ''; };
  ok('③-18 오른쪽 하나', rt({ pulledOn: true, bayFirstLab: '7번', streamPref: 'E' }) === '원래 순서로>unpull' && rt({ bayFirstLab: '7번', streamPref: 'E' }) === '7번 먼저 · 풀기>releaseBayFirst'
    && rt({ streamPref: 'E', prefLabel: '엠티' }) === '엠티부터 ▾>order' && rt({}) === '육상부터 바꾸기>order' && rt({ nCond: 2 }) === '육상부터 +2 바꾸기>order' && rt({ rowFrom: 'sea' }) === '해상부터 바꾸기>order', [rt({}), rt({ nCond: 2 })].join());
  ok('③-19 끝 장면·앞 단계는 오른쪽이 빈다', ['equip', 'berth', 'listOnly', 'noBay', 'onlyNoPos', 'deckD', 'holdL', 'closeD', 'loadNext', 'otherTier', 'heldOnly', 'shipEnd', 'mineEnd', 'bayEnd', 'none'].every((id) => rt({}, id) === '') && rt({}, 'noTier') !== '');

  //  검수 돌려보냄(02g) 1·2 — 끝 장면의 차례와 끝 카드의 수
  {
    const sc = (o) => { const x = { ...base, ...o }; const r = M.sceneOf(x); return { ...r, p: M.primaryOf(x, r.id).text, sm: M.smallsOf(x, r.id).map((b) => (b ? b.text : '-')).join(',') }; };
    const a = sc({ restN: 0, shipDone: 250, shipAll: 250, hasLoading: true, loadNext: true, loadN: 9 });
    ok('③-40 배 양하가 끝나면 «바로 선적»보다 «양하 완료 보고하고 선적 시작»', a.id === 'shipEnd' && a.p === '양하 완료 보고하고 선적 시작' && a.sm.includes('이 홀드 바로 선적'), `${a.id} ${a.p} ${a.sm}`);
    const b = sc({ restN: 280, loadNext: true, loadN: 9, mineEnd: { mine: true, others: ['2호기'] } });
    ok('③-41 내 호기 끝이 분명하면 «1호기 양하 끝 · 배에는 280대»가 먼저, 바로 선적은 작은 단추', b.id === 'mineEnd' && b.big === '1호기 양하 끝' && /배에는 280대 남았습니다/.test(b.small) && b.p === '1호기 양하 완료 보고' && b.sm.includes('이 홀드 바로 선적'), `${b.id} ${b.big} ${b.small} ${b.p} ${b.sm}`);
    const c = sc({ restN: 280, loadNext: true, loadN: 9, mineEnd: { mine: null, others: [] } });
    ok('③-42 모를 때는 «이 홀드 바로 선적»이 먼저이고 카드에 «배에는 N대 남았습니다»', c.id === 'loadNext' && c.p === '이 홀드 바로 선적 (9대)' && /배에는 280대 남았습니다/.test(c.small), `${c.id} ${c.p} ${c.small}`);
    const byTier = { deck: { done: 30, all: 30 }, hold: { done: 5, all: 5 } };
    const d = sc({ deckD: true, tier: 'hold', tierDone: 0, tierAll: 38, holdN: 38, byTier });
    ok('③-43 데크 끝 글에는 데크의 수(고른 단이 홀드여도)', d.big === '이 데크 30 / 30 끝', d.big);
    const e = [sc({ holdL: true, tier: 'deck', tierDone: 30, tierAll: 30, byTier }), sc({ closeD: true, tier: 'deck', tierDone: 30, tierAll: 30, byTier }), sc({ loadNext: true, tier: 'deck', tierDone: 19, tierAll: 19, loadN: 3, byTier })];
    ok('③-44 홀드 끝 글(holdL·closeD·loadNext)에는 홀드의 수', e.every((x) => x.big === '이 홀드 5 / 5 끝'), e.map((x) => x.big).join());
  }

  //  호기 몫(4절)
  const now = 1767000000000;
  const gc = (a, b) => ({ 101: a, 102: b });
  const info = (at, a = { disRest: 0, disTot: 254 }, b = { disRest: 37, disTot: 280 }) => ({ termStat: { at, src: 'PCTC', gc: gc(a, b) } });
  const me = (o) => M.mineEndOf({ mode: 'discharge', equipNo: 1, restN: 37, now, ...o });
  const r1 = me({ info: info(now - 10 * 60000) });
  ok('③-20 내 호기 남음 0 · 다른 호기 남음 → mine true', r1.mine === true && r1.others.join() === '2호기', JSON.stringify(r1));
  ok('③-21 낡은 표(31분) → null', me({ info: info(now - 31 * 60000) }).mine === null);
  ok('③-22 합이 안 맞는 표 → null', me({ info: info(now - 60000), restN: 60 }).mine === null && me({ info: info(now - 60000), restN: 40 }).mine === true);
  ok('③-23 표 없음 → null', me({ info: {} }).mine === null && me({ info: null }).mine === null);
  ok('③-24 내 남음 있으면 false · 한 대도 안 했거나 남은 호기가 없으면 null', me({ info: info(now - 1000, { disRest: 5, disTot: 200 }, { disRest: 32, disTot: 280 }) }).mine === false
    && me({ info: info(now - 1000, { disRest: 0, disTot: 0 }) }).mine === null && me({ info: info(now - 1000, { disRest: 0, disTot: 254 }, { disRest: 0, disTot: 280 }), restN: 3 }).mine === null);
  const q = { qcWork: { QC101: { qc: 'QC101', disDone: 100, disRest: 0, lodDone: 0, lodRest: 10 }, QC102: { qc: 'QC102', disDone: 50, disRest: 20, lodDone: 4, lodRest: 0 } } };
  ok('③-25 동방 호기 표(시각 없음) · 선적은 lodRest', me({ info: q, restN: 20 }).mine === true && me({ info: q, restN: 10, mode: 'loading', equipNo: 2 }).mine === true && me({ info: q, restN: 10, mode: 'loading' }).mine === false);

  //  마지막 확인(5절)
  const row = (cn, at, o = {}, c = {}) => ({ cn, _mode: 'discharge', _comp: { by: '나', at, ...o }, ...c });
  const rows = [row('A', now - 500000), row('B', now - 300000), row('C', now - 300000), row('D', now - 1000, { by: '남' }), row('E', now - 900, { src: 'term' }), row('F', now - 800, { src: 'edi' }),
    row('G', now - 700, { _bundleOf: 'B' }), row('H', now - 600, { flag: 'missing' }), { cn: 'I', _mode: 'loading', _comp: { by: '나', at: now - 500 } }, { cn: 'J', _mode: 'discharge' }];
  const ld = (o = {}) => M.lastDoneOf(o.rows || rows, o.who === undefined ? '나' : o.who, o.now || now, o.floorAt || 0, o.mode || 'discharge').map((c) => c.cn).join();
  ok('③-26 가장 늦은 내 확인 — 같은 시각 두 대 함께', ld() === 'B,C', ld());
  ok('③-27 모드 · 사람 · 10분 · 빈 이름', ld({ mode: 'loading' }) === 'I' && ld({ who: '남' }) === 'D' && ld({ now: now + 400000 }) === '' && ld({ who: '' }) === '');
  ok('③-28 취소한 때보다 앞으로 넘어가지 않는다(floorAt) · 같은 시각 짝은 남는다', ld({ rows: [row('A', now - 500000), row('B', now - 300000)].slice(0, 1), floorAt: now - 300000 }) === '' && ld({ floorAt: now - 300000 }) === 'B,C');

  //  두 번 누름(3-3)
  const sig = M.sigOf({ kind: 'twoTap', equip: '1호기', mode: 'discharge', voyageKey: 'V', restN: 0 });
  const t = (armed, at, o = {}) => M.tapStep(armed, { now: at, sig, ...o });
  const a1 = t(null, now);
  ok('③-29 첫 누름은 장전만', a1.act === 'arm' && a1.armed.at === now && a1.armed.sig === sig && sig === 'twoTap|1호기|discharge|V|0');
  ok('③-30 800ms 안 둘째는 버린다 · 1초 뒤는 보낸다', t(a1.armed, now + 300).act === 'ignore' && t(a1.armed, now + 300).armed === a1.armed && t(a1.armed, now + 1000).act === 'run' && t(a1.armed, now + 1000).armed === null);
  ok('③-31 5초 뒤는 새 첫 누름', t(a1.armed, now + 5001).act === 'arm' && t(a1.armed, now + 5001).armed.at === now + 5001);
  ok('③-32 호기·남은 수가 바뀌면 새 첫 누름', M.tapStep(a1.armed, { now: now + 1000, sig: sig.replace('1호기', '2호기') }).act === 'arm');
  ok('③-33 마지막 컨을 확인한 손가락(800ms)·저장 중·보내는 중은 버린다', t(null, now, { confirmedAt: now - 300 }).act === 'ignore' && t(null, now, { busy: true }).act === 'ignore' && t(a1.armed, now + 1000, { sending: true }).act === 'ignore' && t(null, now, { confirmedAt: now - 900 }).act === 'arm');
  //  5.76(02g 7) — 연달아 두드린 손가락: 누름마다 시계를 다시 센다. 5초는 첫 누름부터 그대로.
  { let st = a1.armed; const hit = (ms) => { const r = t(st, now + ms); st = r.act === 'ignore' ? (r.next || r.armed) : r.armed; return r.act; };
    const rapid = [200, 400, 600, 800, 1000, 1200, 3700].map(hit);
    ok('③-34 0.2초 간격으로 계속 두드리면 안 나가고 800ms 비운 뒤에 나간다', rapid.slice(0, 6).every((x) => x === 'ignore') && rapid[6] === 'run', rapid.join(' '));
    st = a1.armed; for (let ms = 200; ms <= 5000; ms += 200) hit(ms);
    ok('③-35 5초를 넘기면 새 첫 누름(두드리던 손가락도)', hit(5200) === 'arm'); }
}

//  ── ④ ── 틀 이음새. 자리(px)는 jsdom 이 못 잰다 — 시험장 tools/sandbox/scenario_work571.cjs 가 잰다.
async function stage4() {
  console.log('④ 틀 — w2 넘김 · 머리줄 · 카드 · 확인 · 작은 단추 · 상태 줄(자리 재기는 시험장)');
  const src = bundleOf(ROOT, 'cur');
  const enter = async (ls = {}) => {
    const H = await openApp(src, kkVoy(), { dict: { KKLC: KK.shipDict }, ls });
    await tabStart(H);
    await H.click(await H.until(() => H.btn(/^베이뷰 작업/)), 400);
    await H.press(/자동 가이드$/, 450); await sideOk(H); await keep(H);
    if (!H.d.querySelector('[data-gw-card], [data-w2-card="one"], [data-w2-card="twin"]')) { await H.click(groupChip(H, 38), 450); await keep(H); }
    //  이 표본은 남은 일곱 대가 모두 데크다 — 지금 화면이 빈 홀드를 가리키면 데크를 고른다
    if (!H.d.querySelector('[data-gw-card]')) { await H.press(/^🔵 데크 ?[1-9]/, 450); await keep(H); }
    return H;
  };
  const writesOf = (H, from) => H.W.__memlog.slice(from).filter((x) => /^voyages\//.test(x.path)).map((x) => `${x.op} ${x.path}`).sort();
  const q = (H, s) => H.d.querySelector(s);
  //  지금 화면에서 한 대 확인 — 견줄 기준
  const A = await enter();
  ok('④-1 고르지 않으면 새 화면 표시가 하나도 없다', !q(A, '[data-work2], [data-w2-head], [data-w2-body]') && !!q(A, '[data-gw-card]'));
  const a0 = A.W.__memlog.length;
  await A.press(/양하\s*확인$/, 600);
  const oldWrites = writesOf(A, a0);
  A.close();
  //  같은 자리에서 새 화면을 켠다
  const B = await enter();
  B.W.__pick.setWorkNew(true); await sleep(500);
  ok('④-2 켜면 머리줄 · 몸이 뜨고 data-work2 가 붙는다', !!q(B, '[data-work2="1"] [data-w2-head]') && !!q(B, '[data-w2-body="card"]'));
  const heads = [...B.d.querySelectorAll('[data-w2-head] > .w2-hb')].map((e) => e.className.match(/w2-(back|title|deck|hold|report)/)?.[1]);
  ok('④-3 머리줄은 다섯 — ◀ · 장 이름 · 데크 · 홀드 · 보고', heads.join(',') === 'back,title,deck,hold,report', heads.join(','));
  ok('④-4 확인 단추는 하나 «양하 확인»', B.d.querySelectorAll('[data-w2-go]').length === 1 && B.txt(q(B, '[data-w2-go]')) === '양하 확인', B.txt(q(B, '[data-w2-go]')));
  ok('④-5 작은 단추 칸은 넷이고 넷째가 되돌리기', q(B, '.w2-smalls').children.length === 4 && /w2-sm-undo/.test(q(B, '.w2-smalls').children[3].className));
  ok('④-6 옛 카드 · 옛 단추 줄은 안 그린다', !q(B, '[data-gw-card], [data-gw-next-cn], [data-gw-order-btn]') && !B.btn(/수동 모드로 전환/));
  const b0 = B.W.__memlog.length;
  const cnBefore = q(B, '[data-w2-cn]').getAttribute('data-w2-cn');
  await B.click(q(B, '[data-w2-go]'), 600); await B.sync();
  const newWrites = writesOf(B, b0);
  ok('④-7 새 확인의 voyages 쓰기가 지금 확인과 같다', newWrites.length > 0 && JSON.stringify(newWrites) === JSON.stringify(oldWrites), `지금 ${oldWrites.join(' , ')} ／ 새 ${newWrites.join(' , ')}`);
  ok('④-8 다음 카드로 넘어가고 되돌리기 단추에 방금 끝 4자리가 붙는다', q(B, '[data-w2-cn]')?.getAttribute('data-w2-cn') !== cnBefore && B.txt(q(B, '[data-w2-small="undo"]')) === `${cnBefore.slice(-4)} 되돌리기`, B.txt(q(B, '[data-w2-small="undo"]')));
  const cnNow = q(B, '[data-w2-cn]')?.getAttribute('data-w2-cn');
  await B.click(q(B, '[data-w2-tier="hold"]'), 500); await keep(B);
  ok('④-9 [홀드]를 누르면 홀드로 바뀐다(눌림 표시)', q(B, '[data-w2-tier="hold"]')?.getAttribute('aria-pressed') === 'true' && q(B, '[data-w2-tier="deck"]')?.getAttribute('aria-pressed') === 'false');
  await B.click(q(B, '[data-w2-tier="deck"]'), 500); await keep(B);
  ok('④-10 [데크]로 돌아오면 같은 카드', q(B, '[data-w2-cn]')?.getAttribute('data-w2-cn') === cnNow, `${cnNow} → ${q(B, '[data-w2-cn]')?.getAttribute('data-w2-cn')}`);
  const c0 = B.W.__memlog.length;
  await B.click(q(B, '[data-w2-back]'), 500);
  ok('④-11 ◀ 는 작업 화면을 닫는다(쓰기 없음)', !q(B, '[data-w2-head]') && writesOf(B, c0).length === 0);
  ok('④-12 화면 오류 없음', !A.errs.length && !B.errs.length, [...A.errs, ...B.errs].slice(0, 4).join(' / '));
  B.close();
  //  ★ 시험장 STSE 2699E 선적에서 걸린 갈래 — «다음 베이» 를 눌러도 그대로였다. 자동 가이드의 묶음(그 모드의 컨으로 짝을 셈)은 19 인데
  //    덮개 프리셋 길(양하·선적을 합쳐 짝을 셈)은 19 를 20 묶음으로 바꿔, 끝난 20 에 머물렀다. 지금 화면의 장 칩처럼 가이드의 묶음을 그대로 골라야 한다.
  {
    const base = kkVoy(); const one = clone(Object.values(KK.discharge.ediContainers).find((c) => String(c.pod || '').includes('PTK') || c.bay));
    const mk = (cn, bay, row, tier, size) => ({ ...clone(one), cn, bay, row, tier, iso: size === 20 ? '22G1' : '45G1', tp: size === 20 ? '20GP' : '40HC', fe: 'F', dg: '', tmp: '', _shift: false, _keep: false });
    const v = { ...base, info: { ...base.info, vsl: 'ZZXX', imo: '' }, discharge: { ediContainers: {
      TESU0000201: mk('TESU0000201', '020', '02', '82', 40), TESU0000191: mk('TESU0000191', '019', '01', '82', 20), TESU0000192: mk('TESU0000192', '019', '02', '82', 20),
      //  15·17 은 다 끝낸 앞 장 — 가이드가 15↔17 을 짝으로 세어 19 가 홀로 남는다
      TESU0000151: mk('TESU0000151', '015', '01', '82', 20), TESU0000171: mk('TESU0000171', '017', '01', '82', 20), TESU0000161: mk('TESU0000161', '016', '02', '82', 40) },
      completed: Object.fromEntries(['TESU0000151', 'TESU0000171', 'TESU0000161'].map((cn) => [cn, { at: 1767000000000, by: '연막' }])) },
    loading: { ediContainers: { TESU0000211: { ...mk('TESU0000211', '021', '01', '82', 20), pol: 'KRPTK', pod: 'CNTAO' } } } };
    const H = await openApp(src, v, {});
    await tabStart(H);
    await H.click(await H.until(() => H.btn(/^베이뷰 작업/)), 400);
    await H.press(/자동 가이드$/, 450); await sideOk(H); await keep(H);
    const chip = [...H.d.querySelectorAll('button')].find((b) => /^B[\d·]*20\D/.test(H.txt(b)) && /남은 컨/.test(H.txt(b)));
    if (chip) { await H.click(chip, 450); await keep(H); }
    H.W.__pick.setWorkNew(true); await sleep(500);
    await H.click(q(H, '[data-w2-go="confirm"]'), 600); await H.sync(); await keep(H);
    const before = H.txt(q(H, '[data-w2-go]'));
    ok('④-13 (갈래 세우기) 40피트 묶음을 끝내면 «다음 베이 19»', /^다음 베이 .*19/.test(before), `${q(H, '[data-w2-body]')?.getAttribute('data-w2-body')} ${before} · 칩 ${chip ? H.txt(chip) : '없음'}`);
    await H.click(q(H, '[data-w2-go="goBayNext"]'), 900); await keep(H);
    const cn = q(H, '[data-w2-cn]')?.getAttribute('data-w2-cn') || '';
    ok('④-14 «다음 베이 19» 를 누르면 19 의 카드가 뜬다', /^TESU000019/.test(cn), `${cn} · ${q(H, '[data-w2-body]')?.getAttribute('data-w2-body')} ${H.txt(q(H, '[data-w2-go]'))}`);
    H.close();
  }
  //  검수 돌려보냄(02g) 4 — 항구 세 글자는 나라 두 글자를 뗀 것(마감텔리 port3 한 벌)
  for (const [code, want] of [['CNTAO', 'TAO'], ['CNYNT', 'YNT'], ['CNYYY', 'YYY'], ['VNSGN', 'SGN'], ['KRPTK', 'PTK'], ['SGN', 'SGN']]) {
    const v = kkVoy();
    for (const c of Object.values(v.discharge.ediContainers)) c.pol = code;
    const H = await openWork(v);
    const t = H.txt(q(H, '.w2-row-b') || q(H, '.w2-twin-b'));
    ok(`④-15 항구 ${code} → ${want}`, new RegExp(`(^|· )${want}( ·|$)`).test(t), t);
    H.close();
  }
}

//  ── 새 화면에 들어선 상태 — kklc 마지막 데크 일곱 대(기본) 또는 주어진 항차 ──
async function openWork(voy = kkVoy(), { on = true, dict = { KKLC: KK.shipDict }, ls = {}, center = 38, ...opt } = {}) {
  const H = await openApp(bundleOf(ROOT, 'cur'), voy, { dict, ls, ...opt });
  await tabStart(H);
  await H.click(await H.until(() => H.btn(/^베이뷰 작업/)), 400);
  await H.press(/자동 가이드$/, 450); await sideOk(H); await keep(H);
  if (!H.d.querySelector('[data-gw-card], [data-w2-cn]') && center) { await H.click(groupChip(H, center), 450); await keep(H); }
  if (!H.d.querySelector('[data-gw-card], [data-w2-cn]')) { await H.press(/^🔵 데크 ?[1-9]/, 450); await keep(H); }
  if (on) { H.W.__pick.setWorkNew(true); await sleep(500); }
  return H;
}
//  두 장(20 은 40피트 하나, 19 는 20피트 둘)짜리 작은 항차 — 장을 옮기는 갈래용
function twoBayVoy() {
  const base = kkVoy(); const one = clone(Object.values(KK.discharge.ediContainers).find((c) => c.bay));
  const mk = (cn, bay, row, tier, size) => ({ ...clone(one), cn, bay, row, tier, iso: size === 20 ? '22G1' : '45G1', tp: size === 20 ? '20GP' : '40HC', fe: 'F', dg: '', tmp: '', _shift: false, _keep: false });
  return { ...base, info: { ...base.info, vsl: 'ZZXX', imo: '' }, discharge: { ediContainers: {
    TESU0000201: mk('TESU0000201', '020', '02', '82', 40), TESU0000202: mk('TESU0000202', '020', '04', '82', 40), TESU0000101: mk('TESU0000101', '010', '01', '82', 40), TESU0000102: mk('TESU0000102', '010', '02', '82', 40) },
    completed: {} }, loading: { ediContainers: {}, completed: {} } };
}
const q1 = (H, s) => H.d.querySelector(s);
const cnOf = (H) => q1(H, '[data-w2-cn]')?.getAttribute('data-w2-cn') || '';

//  ── ⑨ 가운데 설계 1-6 — 항차 화면 쪽 이음(미르 [이동] · 인계서)
async function stage9() {
  console.log('⑨ 설계 1-6 — 새 화면에서 부른 이동·인계서는 새 화면에 머문다');
  const go = async (H, bay) => { H.W.__goto.mirGotoRequest({ voyageKey: H.vk, mode: 'discharge', bay, quiet: true }); await sleep(900); await keep(H); };
  {
    const H = await openWork(twoBayVoy(), { dict: {}, center: 20 });
    const before = cnOf(H);
    await go(H, 10);
    ok('⑨-1 새 화면에서 베이 이동을 시켜도 새 화면에 머문다', !!q1(H, '[data-work2="1"] [data-w2-head]'), H.d.body.textContent.slice(0, 80));
    ok('⑨-2 그 베이의 카드가 뜬다', /^TESU000020/.test(before) && /^TESU000010/.test(cnOf(H)), `${before} → ${cnOf(H)}`);
    H.W.dispatchEvent(new H.W.CustomEvent('gm-handover-open', { detail: { voyageKey: H.vk } })); await sleep(700);
    ok('⑨-3 인계서를 열어도 새 화면에 머문다', !!q1(H, '[data-work2="1"] [data-w2-head]'));
    ok('⑨-4 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
    H.close();
  }
  {
    const H = await openWork(twoBayVoy(), { dict: {}, center: 20, on: false });
    await go(H, 10);
    ok('⑨-5 지금 화면은 종전대로 — 베이뷰에서 이동을 시키면 기존 방식으로 간다', !q1(H, '[data-bayview="view"]'));
    H.close();
  }
}


//  ── ⑤ 판 ──
const sheetOf = (H) => q1(H, '[data-w2-sheet]:not([hidden])')?.getAttribute('data-w2-sheet') || '';
const shut = async (H) => H.sel('[data-w2-close]', 350);
const setVal = async (H, el, v) => { if (!el) return false; Object.getOwnPropertyDescriptor(H.W.HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new H.W.Event('input', { bubbles: true })); await sleep(250); return true; };
const inSheet = (H, re) => H.btn(re, q1(H, '[data-w2-sheet]:not([hidden])') || H.d.createElement('div'));
const press5 = async (H, sel, name, label) => { await H.sel(sel, 400); ok(label, sheetOf(H) === name, `${sheetOf(H) || '판 없음'} (${name})`); };
async function stage5() {
  console.log('⑤ 판 — 이름은 지금 상태에서 · 뒤로가기 · 지금 화면으로');
  {
    const H = await openWork();
    const c0 = H.W.__memlog.filter((x) => /^voyages\//.test(x.path)).length;
    ok('⑤-1 처음은 판이 없다', sheetOf(H) === '');
    await press5(H, '[data-w2-head] .w2-title', 'bay', '⑤-2 장 이름을 누르면 장 판');
    ok('⑤-3 장 판에 [닫기]·앞/뒤 장·호기 바꾸기·수동·배 화면', !!q1(H, '[data-w2-close]') && [/앞 장/, /뒷 장/, /호기 바꾸기/, /^수동으로$/, /^배 화면으로$/].every((re) => [...H.d.querySelectorAll('[data-w2-sheet] button')].some((b) => re.test(H.txt(b)))), H.txt(q1(H, '[data-w2-sheet]')).slice(0, 120));
    ok('⑤-4 터미널 기준 호기 줄이 있다', !!q1(H, '[data-w2-crane="2"]'), H.txt(q1(H, '[data-w2-sheet]')).slice(0, 160));
    await shut(H); ok('⑤-5 [닫기]로 판만 닫힌다', sheetOf(H) === '' && !!q1(H, '[data-w2-head]'));
    await press5(H, '[data-w2-small="more"]', 'more', '⑤-6 더보기 판');
    ok('⑤-7 더보기에 컨 상세 · 마감 점검 · 출력 · 지금 화면으로 · 뜻 한 줄', !!inSheet(H, /^컨 상세$/) && !!inSheet(H, /^마감 점검$/) && !!inSheet(H, /^출력$/) && !!inSheet(H, /^지금 화면으로$/) && /보라 테두리/.test(H.txt(q1(H, '[data-w2-sheet]'))));
    await shut(H);
    await press5(H, '[data-w2-small="hold"]', 'hold', '⑤-8 [보류]는 사유 판');
    await shut(H); ok('⑤-9 닫으면 보류 칸도 닫힌다(쓰기 없음)', sheetOf(H) === '' && H.W.__memlog.filter((x) => /^voyages\//.test(x.path)).length === c0);
    await press5(H, '[data-w2-right="order"]', 'order', '⑤-10 상태 줄 오른쪽은 순서 판');
    await shut(H);
    await press5(H, '[data-w2-small="other"]', 'fix', '⑤-11 [다른 컨] 판');
    await shut(H);
    //  뒤로가기 — 판만 닫는다
    await H.sel('[data-w2-small="more"]', 400);
    const n0 = H.W.history.length;
    H.W.history.back(); await sleep(500);
    ok('⑤-12 뒤로가기 한 번에 판만 닫힌다', sheetOf(H) === '' && !!q1(H, '[data-w2-head]') && H.W.__back.peekLayers().open === 0, `${sheetOf(H)} ${JSON.stringify(H.W.__back.peekLayers())}`);
    for (let i = 0; i < 10; i += 1) { await H.sel('[data-w2-small="more"]', 120); await H.sel('[data-w2-close]', 120); }
    ok('⑤-13 열 번 열고 닫아도 history 가 안 쌓인다', H.W.history.length - n0 <= 1, `${n0} → ${H.W.history.length}`);
    //  지금 화면으로 — 두 번 안
    await H.sel('[data-w2-small="more"]', 400);
    await H.click(inSheet(H, /^지금 화면으로$/), 500);
    ok('⑤-14 [지금 화면으로] 로 돌아간다(고름도 지워진다)', !q1(H, '[data-w2-head]') && !!q1(H, '[data-gw-card]') && H.W.__pick.isWorkNew() === false);
    ok('⑤-15 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
    H.close();
  }
  //  판 안에서 누른 것이 지금 함수와 같은 쓰기를 낸다 — 보류
  {
    const held = (H) => JSON.stringify(Object.values(H.W.__memdb.voyages[H.vk].discharge?.held || {}).map((h) => [h.reason, h.equip]));
    const A = await openWork(kkVoy(), { on: false });
    await A.click(A.d.querySelector('[data-gw-ex="hold"]'), 300); await A.press(/콘 ?잠김|콘/, 600); await A.sync();
    const B = await openWork();
    await B.sel('[data-w2-small="hold"]', 300); await B.click(inSheet(B, /콘 ?잠김|콘/), 600); await B.sync();
    ok('⑤-16 판에서 건 보류가 지금 화면과 같고 판이 닫힌다', held(A) !== '[]' && held(A) === held(B) && sheetOf(B) === '', `${held(A)} ／ ${held(B)} ${sheetOf(B)}`);
    ok('⑤-17 보류를 걸면 상태 줄에 «보류 1»', /보류 1/.test(B.txt(q1(B, '[data-w2-status]'))), B.txt(q1(B, '[data-w2-status]')));
    await B.sel('[data-w2-status-left="alarm"]', 400);
    ok('⑤-18 알림 줄을 누르면 더보기 판에 보류 줄과 [해제]', sheetOf(B) === 'more' && !!inSheet(B, /^해제$/), sheetOf(B));
    A.close(); B.close();
  }
  //  다른 컨 고르기 — 판이 닫히고 큰 단추가 «고른 컨으로»
  {
    const H = await openWork();
    const first = cnOf(H);
    await H.sel('[data-w2-small="other"]', 400);
    const cand = [...(q1(H, '[data-w2-sheet]:not([hidden])')?.querySelectorAll('button') || [])].find((b) => /^[A-Z]{4}\d{7}/.test(H.txt(b)) && !H.txt(b).startsWith(first));
    await H.click(cand, 500);
    ok('⑤-19 컨을 고르면 판이 닫히고 «고른 컨으로 양하 확인»', sheetOf(H) === '' && H.txt(q1(H, '[data-w2-go]')) === '고른 컨으로 양하 확인' && cnOf(H) !== first, `${sheetOf(H)} ${H.txt(q1(H, '[data-w2-go]'))} ${cnOf(H)}`);
    await H.sel('[data-w2-small="cancelPick"]', 400);
    ok('⑤-20 [고르기 취소]로 원래 카드', cnOf(H) === first);
    H.close();
  }
  //  X-RAY 번호 · 실번호
  {
    const v = kkVoy(); v.discharge.xrayList = Object.fromEntries(Object.keys(v.discharge.ediContainers).map((cn) => [cn, { cn }]));
    const H = await openWork(v);
    ok('⑤-21 (갈래) X-RAY 번호가 없으면 «X-RAY 번호 넣기»', H.txt(q1(H, '[data-w2-go]')) === 'X-RAY 번호 넣기', H.txt(q1(H, '[data-w2-go]')));
    await press5(H, '[data-w2-go="openCardXray"]', 'xray', '⑤-22 X-RAY 판');
    const cn = cnOf(H);
    await setVal(H, q1(H, '[data-w2-sheet]:not([hidden]) input[placeholder="XRAY 실번호"]'), '123456');
    await H.click(inSheet(H, /^XRAY 저장$/), 700); await H.sync();
    ok('⑤-23 저장하면 xraySeals 에 적히고 판이 닫힌다', H.W.__memdb.voyages[H.vk].discharge.xraySeals?.[cn]?.seal === '123456' && sheetOf(H) === '', `${JSON.stringify(H.W.__memdb.voyages[H.vk].discharge.xraySeals?.[cn])} ${sheetOf(H)}`);
    H.close();
  }
  {
    const v = kkVoy(); for (const cn of ['SEKU5844409', 'KMTU9483037']) v.discharge.ediContainers[cn].sl = 'AB123456';   // 같은 실 둘 → 중복 경고
    const H = await openWork(v);
    await press5(H, 'button[data-w2-warn]', 'warn', '⑤-24 경고 줄을 누르면 경고 판'); if (sheetOf(H) !== 'warn') console.log('    카드:', H.txt(q1(H, '[data-w2-body] .w2-card')));
    await H.click(inSheet(H, /실번호 고치기/), 500);
    ok('⑤-25 [실번호 고치기] 는 실번호 판', sheetOf(H) === 'seal' && !!q1(H, '[data-w2-sheet]:not([hidden]) input'), sheetOf(H));
    await shut(H); ok('⑤-26 닫으면 판이 없다', sheetOf(H) === '');
    H.close();
  }
  //  장 옮기기 · 장을 안 골랐으면 저절로 열림 · 수동
  {
    const H = await openWork(twoBayVoy(), { dict: {}, center: 20 });
    await H.sel('[data-w2-head] .w2-title', 400);
    await H.sel('[data-w2-chip="10"]', 800); await keep(H);
    ok('⑤-27 장 판에서 고르면 그 장의 카드 · 판은 닫힌다', /^TESU000010/.test(cnOf(H)) && sheetOf(H) === '', `${cnOf(H)} ${sheetOf(H)}`);
    await H.sel('[data-w2-head] .w2-title', 400);
    await H.click(inSheet(H, /^수동으로$/), 700);
    //  2단 — 수동도 새 화면이다(옛 띠 줄·옛 자동/수동 단추 없음). 돌아오는 길은 새 수동의 [자동으로].
    ok('⑤-28 [수동으로] 는 새 화면의 수동', !!q1(H, '[data-w2-head]') && /수동/.test(H.txt(q1(H, '[data-w2-head] .w2-title'))) && !!q1(H, '[data-w2-auto]') && !q1(H, '[data-w2-card]') && ![...H.d.querySelectorAll('button')].some((b) => /^(🤖 자동 가이드|✋ 수동)$/.test(H.txt(b))), H.d.body.textContent.slice(0, 120));
    await H.sel('[data-w2-auto]', 900); await keep(H);
    ok('⑤-29 거기서 [자동으로] 를 누르면 새 화면의 자동 카드로 돌아온다', !!q1(H, '[data-w2-head]') && !q1(H, '[data-w2-auto]') && /^TESU000010/.test(cnOf(H)), `${cnOf(H)} ${H.d.body.textContent.slice(0, 80)}`);
    H.close();
  }
  {
    const H = await openWork(twoBayVoy(), { dict: {}, center: 0, on: false });
    H.W.__pick.setWorkNew(true); await sleep(700);
    ok('⑤-30 장이 안 정해졌고 둘 이상이면 장 판이 저절로 열린다', sheetOf(H) === 'bay', `${sheetOf(H)} ${q1(H, '[data-w2-body]')?.getAttribute('data-w2-body')}`);
    H.close();
  }
}


//  ── ⑥ 끝 장면 · 두 번 누름(설계 3절) ──
const ENDCN = 'SEKU5844409';
function endVoy(withLoading) {
  const v = kkVoy();
  for (const [cn, r] of Object.entries(KK.discharge.completed)) if (cn !== ENDCN) v.discharge.completed[cn] = { ...clone(r), at: 1766990000000 };   // 사본의 시각(2026-11)이 못 박은 시계보다 뒤라 당긴다
  for (const k of Object.keys(v.discharge.completed)) v.discharge.completed[k] = { ...v.discharge.completed[k], at: 1766990000000 };
  delete v.discharge.completed[ENDCN];
  for (const cn of Object.keys(v.discharge.ediContainers)) if (cn !== ENDCN && !v.discharge.completed[cn]) v.discharge.completed[cn] = { at: 1766990000000, by: '남', equip: '2호기' };
  v.discharge.extras = {};
  if (withLoading) {
    const one = clone(v.discharge.ediContainers[ENDCN]);
    v.loading = { ediContainers: { TESU0000381: { ...one, cn: 'TESU0000381', bay: '038', row: '01', tier: '82', pol: 'KRPTK', pod: 'CNTAO' }, TESU0000382: { ...one, cn: 'TESU0000382', bay: '038', row: '02', tier: '82', pol: 'KRPTK', pod: 'CNTAO' },
      TESU0000101: { ...one, cn: 'TESU0000101', bay: '010', row: '01', tier: '82', pol: 'KRPTK', pod: 'CNTAO' } }, completed: {} };
  }
  return v;
}
const AT = 1767100000000;
const at = (H, t = AT) => H.W.__tick(t - H.W.Date.now());
const allW = (H, from) => H.W.__memlog.slice(from).map((x) => `${x.op} ${x.path}`);
//  push 열쇠만 빼고 견준다
const bare = (o) => (o && typeof o === 'object' ? (Object.keys(o).every((k) => /^k\d|^-/.test(k)) ? Object.values(o).map(bare) : Object.fromEntries(Object.keys(o).sort().map((k) => [k, bare(o[k])]))) : o);
const sentState = (H) => JSON.stringify([bare(H.W.__memdb.activeWork?.[H.vk] || null), bare(H.W.__memdb.voyages[H.vk].reports || null)]);
async function toEnd(withLoading, { on = true } = {}) {
  const H = await openWork(endVoy(withLoading), { on, db: startedDb(KK.key) });
  if (on) await H.click(q1(H, '[data-w2-go="confirm"]'), 900);
  else await H.press(/양하\s*확인$/, 900);
  await H.sync(); await keep(H);
  return H;
}
const goBtn = (H) => q1(H, '[data-w2-go]');
const goText = (H) => H.txt(goBtn(H));
const tap = async (H, t, ms = 900) => { at(H, t - 1000); await H.click(goBtn(H), ms); };   // 누를 때 시계가 1초 간다 — 누른 시각이 t
const ORIG = '양하 완료 보고하고 선적 시작', ARMED = '한 번 더 누르면 보냅니다';
async function stage6() {
  console.log('⑥ 끝 장면 · 두 번 누름 — 한 번은 장전만, 두 번째에 지금 화면과 같은 쓰기·카톡');
  //  지금 화면의 길 — 보고 창 [양하 완료] → [양하 완료하고 1호기 선적 시작]
  let oldState, oldShares, oldOnlyState, oldOnlyShares;
  {
    const A = await toEnd(true, { on: false });
    await A.sel('[data-bayview-report]', 600);
    await A.press(/양하 완료$/, 500);
    at(A, AT - 1000); await A.sel('[data-done-next-start]', 900);
    oldState = sentState(A); oldShares = A.shares.slice(); A.close();
  }
  {
    const H = await toEnd(true);
    ok('⑥-1 다 내리면 «양하 완료 보고하고 선적 시작» · 카톡 두 건', goText(H) === ORIG && /카톡 두 건 — 1호기 양하 완료 · 1호기 선적 시작/.test(H.txt(q1(H, '[data-w2-body] .w2-card'))), `${q1(H, '[data-w2-body]')?.getAttribute('data-w2-body')} ${goText(H)} ${H.txt(q1(H, '.w2-card'))}`);
    const n0 = H.W.__memlog.length, s0 = H.shares.length;
    await tap(H, AT - 2000, 300);
    ok('⑥-2 한 번 누름 → 쓰기 0 · 공유 0 · 글이 바뀐다', allW(H, n0).length === 0 && H.shares.length === s0 && goText(H) === ARMED && /한 번 더 누르면 카톡이 나갑니다/.test(H.txt(q1(H, '.w2-card'))), `${allW(H, n0)} ${goText(H)}`);
    await tap(H, AT - 1700, 300);
    ok('⑥-3 300ms 뒤 둘째 → 쓰기 0', allW(H, n0).length === 0 && H.shares.length === s0 && goText(H) === ARMED, `${allW(H, n0)} ${goText(H)}`);
    //  5.76(02g 7): 버린 누름도 시계를 다시 센다 — 첫 누름에서 1초가 지나도 마지막 누름에서 700ms 면 안 나간다
    await tap(H, AT - 1000, 300);
    ok('⑥-3a 버린 누름 뒤 700ms → 쓰기 0', allW(H, n0).length === 0 && H.shares.length === s0 && goText(H) === ARMED, `${allW(H, n0)} ${goText(H)}`);
    await tap(H, AT, 1500);
    ok('⑥-4 1초 뒤 둘째 → 보고 두 건이 지금 화면과 같다', sentState(H) === oldState && oldState.includes('loading'), `지금 ${oldState.slice(0, 300)} ／ 새 ${sentState(H).slice(0, 300)}`);
    ok('⑥-5 카톡 글이 지금 화면과 글자까지 같다(한 번)', H.shares.length - s0 === 1 && JSON.stringify(H.shares.slice(s0)) === JSON.stringify(oldShares) && oldShares.length === 1, `${JSON.stringify(oldShares)} ／ ${JSON.stringify(H.shares.slice(s0))}`);
    await sleep(700);
    ok('⑥-6 선적 시작 뒤 새 화면에서 선적 카드까지 간다 · 장 판이 덮지 않는다', /^TESU000038/.test(cnOf(H)) && !!q1(H, '[data-work2="1"]') && sheetOf(H) === '', `${cnOf(H)} ${q1(H, '[data-w2-body]')?.getAttribute('data-w2-body')} 판=${sheetOf(H)}`);
    ok('⑥-7 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
    H.close();
  }
  {
    const H = await toEnd(true);
    const n0 = H.W.__memlog.length;
    await tap(H, AT, 200);
    await sleep(5300);
    ok('⑥-8 5초 뒤 처음 글', goText(H) === ORIG, goText(H));
    await tap(H, AT + 6000, 200);
    ok('⑥-9 그 뒤의 누름은 새 첫 누름(쓰기 0)', allW(H, n0).length === 0 && goText(H) === ARMED);
    H.W.dispatchEvent(new H.W.CustomEvent('equipChanged', { detail: '1호기' })); await sleep(200);
    ok('⑥-10 호기 바뀜 알림이 오면 풀린다', goText(H) === ORIG, goText(H));
    await tap(H, AT + 9000, 200);
    Object.defineProperty(H.d, 'visibilityState', { configurable: true, get: () => 'hidden' });
    H.d.dispatchEvent(new H.W.Event('visibilitychange')); await sleep(200);
    ok('⑥-11 앱이 가려지면 풀린다', goText(H) === ORIG, goText(H));
    Object.defineProperty(H.d, 'visibilityState', { configurable: true, get: () => 'visible' });
    await tap(H, AT + 12000, 200);
    await H.sel('[data-w2-small="more"]', 300); await H.sel('[data-w2-close]', 300);
    ok('⑥-12 판을 열면 풀린다', goText(H) === ORIG && allW(H, n0).length === 0 && H.shares.length === 0, `${goText(H)} ${allW(H, n0)}`);
    H.close();
  }
  for (const [tag, fail, wantShares] of [['첫', /^activeWork\/.*\/discharge$/, 0], ['둘째', /^activeWork\/.*\/loading$/, 1]]) {
    const H = await toEnd(true);
    H.W.__setfail = (p) => fail.test(p);
    await tap(H, AT - 1000, 200); await tap(H, AT, 1500);
    if (!wantShares) ok('⑥-13 첫 저장 실패 → 공유 0 · 경고 줄 · 처음 글', H.shares.length === 0 && /보고를 저장하지 못했습니다/.test(H.txt(q1(H, '.w2-card'))) && goText(H) === ORIG, `${H.shares.length} ${H.txt(q1(H, '.w2-card'))} ${goText(H)}`);
    else ok('⑥-14 둘째 저장 실패 → 공유 글에 첫 건만', H.shares.length === 1 && /양하 완료/.test(H.shares[0]) && !/선적 시작/.test(H.shares[0]), JSON.stringify(H.shares));
    H.close();
  }
  //  선적이 없는 배 — 한 건
  {
    const A = await toEnd(false, { on: false });
    await A.sel('[data-bayview-report]', 600);
    await A.press(/양하 완료$/, 500); at(A, AT - 1000); await A.press(/^완료 보고$/, 900);
    oldOnlyState = sentState(A); oldOnlyShares = A.shares.slice(); A.close();
    const H = await toEnd(false);
    ok('⑥-15 선적이 없으면 «양하 완료 보고» · 카톡 한 건', goText(H) === '양하 완료 보고' && /카톡 한 건 — 1호기 양하 완료/.test(H.txt(q1(H, '.w2-card'))), `${goText(H)} ${H.txt(q1(H, '.w2-card'))}`);
    await tap(H, AT - 1000, 200); await tap(H, AT, 1500); await H.sync();
    ok('⑥-16 둘째 누름의 쓰기·카톡이 지금 화면과 같다', sentState(H) === oldOnlyState && JSON.stringify(H.shares) === JSON.stringify(oldOnlyShares) && oldOnlyShares.length === 1, `${JSON.stringify(oldOnlyShares)} ／ ${JSON.stringify(H.shares)} · ${oldOnlyState.slice(0, 200)} ／ ${sentState(H).slice(0, 200)}`);
    await sleep(400);
    ok('⑥-17 보낸 뒤 «완료 보고를 보냈습니다» · [보고 창 열기]', /1호기 양하 완료 보고를 보냈습니다/.test(H.txt(q1(H, '.w2-card'))) && goText(H) === '보고 창 열기', `${H.txt(q1(H, '.w2-card'))} ${goText(H)}`);
    H.close();
  }
}


//  ── ⑦ 되돌리기(설계 5절) ──
const doneOf = (H, mode = 'discharge') => Object.keys(H.W.__memdb.voyages[H.vk][mode]?.completed || {});
const askBtn = (H, re) => [...H.d.querySelectorAll('button')].find((b) => re.test(H.txt(b)));
const stateOf = (H) => JSON.stringify([bare(H.W.__memdb.voyages[H.vk].discharge), bare(H.W.__memdb.voyages[H.vk].loading || null)]);
const undoText = (H) => H.txt(q1(H, '[data-w2-small="undo"]'));
//  20피트 둘이 한 장(19·21)에 앉은 트윈 항차
function twinVoy() {
  const base = twoBayVoy(); const one = base.discharge.ediContainers.TESU0000201;
  const mk = (cn, bay) => ({ ...clone(one), cn, bay, row: '01', tier: '82', iso: '22G1', tp: '20GP' });
  base.info = { ...base.info, vsl: 'KKLC' };   // 사전이 있어야 37·39 가 한 쌍
  base.discharge.ediContainers = { TESU0000211: mk('TESU0000211', '039'), TESU0000191: mk('TESU0000191', '037'), TESU0000101: base.discharge.ediContainers.TESU0000101 };
  return base;
}
const openTwin = async () => {
  const H = await openWork(twinVoy(), { center: 0 });
  if (sheetOf(H) === 'bay') await H.sel('[data-w2-chip="38"]', 700);
  await keep(H);
  return H;
};
async function stage7() {
  console.log('⑦ 되돌리기 — 한 대 두 번 · 트윈 두 대 세 번 · 취소 쓰기는 상세 창과 같다');
  let oldState = '', first = '';
  {
    //  지금 화면: 한 대 확인 → 그 컨의 상세 → [양하확인 취소] → «안 내렸다»
    const A = await openWork(kkVoy(), { on: false });
    first = A.d.querySelector('[data-gw-card]')?.getAttribute('data-gw-cn');
    await A.press(/양하\s*확인$/, 800); await A.sync();
    const W1 = await openWork(kkVoy());
    W1.close(); A.close();
  }
  {
    const H = await openWork();
    ok('⑦-1 확인한 것이 없으면 회색 «되돌리기»', undoText(H) === '되돌리기' && q1(H, '[data-w2-small="undo"]').disabled, undoText(H));
    const cn = cnOf(H), n0 = doneOf(H).length;
    await H.click(q1(H, '[data-w2-go="confirm"]'), 900); await H.sync();
    await H.click(q1(H, '[data-w2-go="confirm"]'), 900); await H.sync();
    const cn2 = doneOf(H).find((k) => k !== cn && !Object.keys(kkVoy().discharge.completed).includes(k));
    ok('⑦-2 (갈래) 두 대를 확인하면 단추는 뒤의 것', doneOf(H).length === n0 + 2 && undoText(H) === `${cn2.slice(-4)} 되돌리기`, undoText(H));
    await H.sel('[data-w2-small="undo"]', 700);
    ok('⑦-3 한 번 누르면 취소 물음만 뜬다(상세 창이 아니다)', !!askBtn(H, /안 내렸다/) && !askBtn(H, /양하확인 취소$/) && H.d.body.textContent.includes(cn2), H.d.body.textContent.slice(-200));
    await H.click(askBtn(H, /안 내렸다/), 900); await H.sync();
    ok('⑦-4 두 번째 누름으로 취소된다', !doneOf(H).includes(cn2) && doneOf(H).includes(cn) && !askBtn(H, /안 내렸다/), doneOf(H).slice(-3).join());
    ok('⑦-5 취소 뒤 앞 컨으로 넘어가지 않는다', undoText(H) === '되돌리기' && q1(H, '[data-w2-small="undo"]').disabled, undoText(H));
    ok('⑦-6 취소한 컨이 다시 카드로 온다', cnOf(H) === cn2, `${cnOf(H)} ${cn2}`);
    ok('⑦-7 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
    H.close();
  }
  //  취소 쓰기 = 상세 창에서 한 것 — 같은 자료에서 한 쪽은 리스트 탭의 상세 창, 한 쪽은 [되돌리기]
  {
    const base = kkVoy(); const cn = 'SEKU5844409';
    base.discharge.completed[cn] = { at: AT - 1000, by: '연막', equip: '1호기' };
    const A = await openApp(bundleOf(ROOT, 'cur'), clone(base), { dict: { KKLC: KK.shipDict } });
    const sec = A.W.__memdb.voyages[A.vk].discharge;
    A.W.__cd({ variant: 'modal', c: { ...sec.ediContainers[cn], cn, _comp: sec.completed[cn], _mode: 'discharge' }, comp: sec.completed[cn], mode: 'discharge', voyageKey: A.vk, voyageInfo: A.W.__memdb.voyages[A.vk].info, inspector: '연막', onClose: () => {}, records: {}, allContainers: [] });
    await sleep(400);
    at(A, AT + 9000); await A.click(askBtn(A, /확인 취소/), 600); at(A, AT + 20000); await A.click(askBtn(A, /안 내렸다/), 900);
    const H = await openWork(clone(base));
    at(H, AT + 9000); await H.sel('[data-w2-small="undo"]', 700); at(H, AT + 20000); await H.click(askBtn(H, /안 내렸다/), 900);
    const pick = (X) => JSON.stringify([bare(X.W.__memdb.voyages[X.vk].discharge.completed[cn] || null), bare(X.W.__memdb.voyages[X.vk].discharge.records || null)]);
    ok('⑦-8 취소 쓰기가 상세 창에서 한 것과 같다', !doneOf(A).includes(cn) && !doneOf(H).includes(cn) && pick(A) === pick(H), `${doneOf(A).includes(cn)} ${doneOf(H).includes(cn)} ／ ${pick(A).slice(0, 300)} ／ ${pick(H).slice(0, 300)}`);
    A.close(); H.close();
  }
  //  트윈 — 두 대 모두 세 번
  {
    const H = await openTwin();
    const two = q1(H, '[data-w2-card="twin"]');
    ok('⑦-9 (갈래) 트윈 카드', !!two, q1(H, '[data-w2-body]')?.getAttribute('data-w2-body'));
    await H.click(q1(H, '[data-w2-go="confirm"]'), 900); await H.sync(); await keep(H);
    ok('⑦-10 «2대 되돌리기»', undoText(H) === '2대 되돌리기', undoText(H));
    await H.sel('[data-w2-small="undo"]', 500);
    ok('⑦-11 되돌리기 판에 [앞][뒤][두 대 모두] — 앞은 앞 베이 컨', sheetOf(H) === 'undo' && H.txt(q1(H, '[data-w2-undo="front"]')) === '앞 0191' && H.txt(q1(H, '[data-w2-undo="back"]')) === '뒤 0211' && !!q1(H, '[data-w2-undo="front"]') && !!q1(H, '[data-w2-undo="back"]') && !!q1(H, '[data-w2-undo="both"]'), sheetOf(H));
    await H.sel('[data-w2-undo="both"]', 800);
    ok('⑦-12 물음은 한 번 · 두 번호를 적는다', !!askBtn(H, /안 내렸다/) && /TESU0000191 · TESU0000211/.test(H.d.body.textContent));
    await H.click(askBtn(H, /안 내렸다/), 1500); await H.sync(); await sleep(400);
    ok('⑦-13 세 번째 누름으로 두 대가 다 취소되고 물음이 더 안 뜬다', !doneOf(H).includes('TESU0000191') && !doneOf(H).includes('TESU0000211') && !askBtn(H, /안 내렸다/), doneOf(H).join());
    ok('⑦-14 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
    H.close();
  }
  //  한 대만
  {
    const H = await openTwin();
    await H.click(q1(H, '[data-w2-go="confirm"]'), 900); await H.sync(); await keep(H);
    await H.sel('[data-w2-small="undo"]', 500); await H.sel('[data-w2-undo="back"]', 800);
    await H.click(askBtn(H, /안 내렸다/), 900); await H.sync();
    ok('⑦-15 [뒤]만 취소하면 앞은 남는다', doneOf(H).includes('TESU0000191') && !doneOf(H).includes('TESU0000211') && undoText(H) === '0191 되돌리기', `${doneOf(H)} ${undoText(H)}`);
    H.close();
  }
}


//  ── ⑧ 이어짐(설계 1-9) — 화면을 바꿔도 카드·장·단·순서·보류·치던 글자가 같다. 앞 판의 [작업 이어서]·순서 기억도 새 화면에서 이어진다.
async function stage8() {
  console.log('⑧ 이어짐 — 새 → 지금 → 새 · [작업 이어서] · 순서 기억');
  const flip = async (H, on) => { H.W.__pick.setWorkNew(on); await sleep(600); };
  {
    const H = await openWork();
    await H.sel('[data-w2-right="order"]', 400);
    await H.click(q1(H, '[data-w2-sheet] [data-gw-row-pick="sea"]'), 600); await H.sync(); await shut(H);
    const orderTxt = H.txt(q1(H, '[data-w2-right]'));
    await H.sel('[data-w2-small="other"]', 400);
    const first = cnOf(H);
    await H.click([...H.d.querySelectorAll('[data-w2-sheet] button')].find((b) => /^[A-Z]{4}\d{7}/.test(H.txt(b)) && !H.txt(b).startsWith(first)), 500);
    const picked = cnOf(H), tierP = q1(H, '[data-w2-tier="deck"]')?.getAttribute('aria-pressed'), title = H.txt(q1(H, '[data-w2-head] .w2-t2'));
    await flip(H, false);
    ok('⑧-1 지금 화면으로 — 고른 컨 · 순서가 그대로', !!q1(H, '[data-gw-pick="single"]') && H.txt(q1(H, '[data-gw-pick="single"]')).includes(picked.slice(-4)) && /해상부터/.test(H.d.body.textContent), `${picked} ${!!q1(H, '[data-gw-pick]')}`);
    await flip(H, true);
    ok('⑧-2 다시 새 화면 — 카드 · 단 · 장 · 순서가 같다', cnOf(H) === picked && q1(H, '[data-w2-tier="deck"]')?.getAttribute('aria-pressed') === tierP && H.txt(q1(H, '[data-w2-head] .w2-t2')) === title && H.txt(q1(H, '[data-w2-right]')) === orderTxt && /해상/.test(orderTxt), `${cnOf(H)} ${picked} · ${title} ／ ${H.txt(q1(H, '[data-w2-head] .w2-t2'))} · ${orderTxt}`);
    await H.sel('[data-w2-small="cancelPick"]', 400);
    await H.sel('[data-w2-small="hold"]', 400);
    await setVal(H, q1(H, '[data-w2-sheet] input[placeholder="직접 적기"]'), '치던 글');
    await flip(H, false);
    ok('⑧-3 치던 글이 지금 화면에 그대로(가이드가 다시 태어나지 않는다)', q1(H, '[data-gw-hold] input')?.value === '치던 글', q1(H, '[data-gw-hold] input')?.value);
    await flip(H, true);
    ok('⑧-4 다시 새 화면 — 보류 판에 그대로', sheetOf(H) === 'hold' && q1(H, '[data-w2-sheet] input[placeholder="직접 적기"]')?.value === '치던 글', `${sheetOf(H)} ${q1(H, '[data-w2-sheet] input')?.value}`);
    await H.click([...H.d.querySelectorAll('[data-w2-sheet] button')].find((b) => H.txt(b) === '보류'), 700); await H.sync();
    const held = () => H.txt(q1(H, '[data-w2-status]'));
    ok('⑧-5 보류를 건다', /보류 1/.test(held()), held());
    await flip(H, false); const oldHeld = !!q1(H, '[data-held-strip]'); await flip(H, true);
    ok('⑧-6 바꿔도 보류가 그대로 · 화면 오류 없음', oldHeld && /보류 1/.test(held()) && !H.errs.length, `${oldHeld} ${held()} ${H.errs.slice(0, 2).join(' / ')}`);
    H.close();
  }
  //  [작업 이어서] — «돌아오기와 찾기»와 새 화면을 함께 켠 폰
  {
    const v = await (async () => { const t = twinVoy(); return t; })();
    const last = { by: '연막', follow: false, guide: true, twin: false, bay: 38, tier: 'deck', label: '38', bayMode: true, bayFirst: 37, at: 1767000000000 - 60000 };
    const H = await openApp(bundleOf(ROOT, 'cur'), v, { dict: { KKLC: KK.shipDict }, ls: { t1_scr_work: '1', t1_scr_find: '1', [`gm_bayview_last:${v.key}:discharge`]: JSON.stringify(last) } });
    const b = await H.until(() => H.btn(/작업 이어서/));
    ok('⑧-7 (갈래) [작업 이어서] 단추가 있다', !!b, H.d.body.textContent.slice(0, 160));
    await H.click(b, 1200); await sideOk(H); await keep(H); await sleep(500);
    ok('⑧-8 [작업 이어서] → 새 화면에서 하던 베이의 카드(장 판이 안 열린다)', !!q1(H, '[data-work2="1"] [data-w2-head]') && /^TESU0000(19|21)1/.test(cnOf(H)) && sheetOf(H) !== 'bay', `${cnOf(H)} ${sheetOf(H)} ${q1(H, '[data-w2-body]')?.getAttribute('data-w2-body')}`);
    ok('⑧-9 고른 순서(«37번 먼저»)가 이어진다', /37.*먼저/.test(H.txt(q1(H, '[data-w2-right]'))) && H.txt(q1(H, '[data-w2-go="confirm"]')) !== '트윈 양하 확인', `${H.txt(q1(H, '[data-w2-right]'))} · ${H.txt(q1(H, '[data-w2-go]'))}`);
    ok('⑧-10 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
    H.close();
  }
}

//  ── ⑩ 새 화면의 베이 그림 — 지금 카드 칸의 보라 테두리(가120) · 칸을 누르면 그 카드
const ringOf = (H) => [...H.d.querySelectorAll('[data-bayview] [class*="ring-violet-400"]')].map((e) => H.txt(e).replace(/\D/g, '').slice(0, 4)).sort().join(',');
const last4 = (H) => [...H.d.querySelectorAll('[data-w2-cn]')].map((e) => e.getAttribute('data-w2-cn').slice(-4)).sort().join(',');
async function stage10() {
  console.log('⑩ 새 화면의 베이 그림 — 지금 카드 칸의 보라 테두리 · 칸 누름');
  {
    const H = await openWork(twoBayVoy(), { dict: {}, center: 20 });
    await sleep(400); await keep(H);
    ok('⑩-1 장을 고른 뒤 켜면 지금 카드 칸에 보라 테두리', !!last4(H) && ringOf(H) === last4(H), `카드 ${last4(H)} · 테두리 ${ringOf(H) || '없음'}`);
  H.close();
  }
  {
    //  장을 안 고른 채(자동 가이드의 베이 목록에서) 켠다 → 장 판에서 고른다
    const H = await openWork(kkVoy(), { center: null, on: false });
    H.W.__pick.setWorkNew(true); await sleep(600);
    ok('⑩-2 (갈래) 장이 안 정해졌으면 장 판', sheetOf(H) === 'bay', sheetOf(H) || '판 없음');
    await H.sel('[data-w2-chip]', 900); await keep(H); await sleep(400);
    const first = last4(H);
    ok('⑩-3 장 판에서 고른 카드 칸에도 보라 테두리', !!first && first.split(',').every((x) => ringOf(H).includes(x)), `카드 ${first || '없음'} · 테두리 ${ringOf(H) || '없음'}`);
    const cells = [...H.d.querySelectorAll('[data-bayview] button')].filter((b) => !b.closest('[data-w2-body]') && !b.closest('[data-w2-head]'));
    const want = Object.keys(kkVoy().discharge.ediContainers).map((c) => c.slice(-4)).filter((x) => !first.includes(x));
    let cell = null; let other = '';
    for (const x of want.slice().reverse()) { cell = cells.find((b) => H.txt(b).includes(x)); if (cell) { other = x; break; } }
    if (cell) await H.click(cell, 900);
    await keep(H);
    ok('⑩-4 그림의 다른 칸을 누르면 그 컨이 카드가 된다', !!cell && last4(H).includes(other), `${first} → ${last4(H)} (바라는 ${other || '없음'}) · 테두리 ${ringOf(H)}`);
    ok('⑩-5 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
    H.close();
  }
}

async function stage10b() {
  {
    //  없는 색 변수를 쓰면 그 줄 전체가 버려진다(테두리가 통째로 사라진다) — work2.css 가 쓰는 변수는 모두 어딘가에 정의돼 있어야 한다
    const w2css = fs.readFileSync(path.join(ROOT, 'src/work2/work2.css'), 'utf8');
    const defs = new Set([...(fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8') + w2css).matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
    const lost = [...new Set([...w2css.matchAll(/var\((--[\w-]+)\)/g)].map((m) => m[1]))].filter((v) => !defs.has(v));
    ok('⑩-10 work2.css 가 쓰는 색 변수는 모두 정의돼 있다', !lost.length, lost.join(', '));
  }
  //  장 이름 · 두 쪽 단추 · 판의 «닫기»
  {
    const H = await openTwin();
    const head = () => H.txt(q1(H, '[data-w2-head] .w2-t2'));
    await H.sel('[data-w2-head] .w2-title', 500);
    const chip = q1(H, '[data-w2-sheet] .w2-chip.on b');
    ok('⑩-6 장 판의 이름이 머리줄과 같다', !!chip && H.txt(chip) === head() && /\(\d\d\)/.test(H.txt(chip)), `칩 ${chip ? H.txt(chip) : '없음'} · 머리줄 ${head()}`);
    const sp = [...H.d.querySelectorAll('[data-w2-split]')].map((b) => H.txt(b));
    ok('⑩-7 한 장에 20피트 두 쪽이면 두 단추', sp.length === 2 && sp.some((t) => /37번/.test(t)) && sp.some((t) => /39번/.test(t)), sp.join(' / ') || '없음');
    H.close();
  }
  {
    const H = await openWork();
    const closers = () => [...H.d.querySelectorAll('[data-w2-sheet] button')].filter((b) => H.txt(b) === '닫기' && !b.closest('[hidden]')).length;
    await H.sel('[data-w2-right="order"]', 500);
    ok('⑩-8 순서 판의 «닫기»는 하나', sheetOf(H) === 'order' && closers() === 1, `${sheetOf(H)} ${closers()}`);
    await shut(H);
    await H.sel('[data-w2-small="other"]', 500);
    ok('⑩-9 «다른 컨» 판의 «닫기»는 하나', sheetOf(H) === 'fix' && closers() === 1, `${sheetOf(H)} ${closers()}`);
    H.close();
  }
}
//  ── ⑪ 10번(02b 2) — 사람이 [홀드]를 누른 장만 데크가 남은 채 홀드 칸을 고를 수 있다
async function stage11() {
  console.log('⑪ 데크가 남은 채 홀드 — 누른 때만 · 그 장만');
  const H = await openWork(obBase(), { center: 10, dict: {} });
  await sleep(400); await keep(H);
  const ec = obBase().discharge.ediContainers;
  const tierOf = (n4) => { const c = Object.values(ec).find((x) => x.cn.endsWith(n4) && [9, 10, 11].includes(parseInt(x.bay, 10))); return !c ? '?' : parseInt(c.tier, 10) >= 80 ? 'deck' : 'hold'; };
  const at = () => tierOf(last4(H).split(',')[0]);
  const bay = () => H.txt(q1(H, '[data-w2-head] .w2-t2'));
  const cells = () => [...H.d.querySelectorAll('[data-bayview] button')].filter((b) => !b.closest('[data-w2-body]') && !b.closest('[data-w2-head]'));
  const cellOf = (tier) => {
    const mine = last4(H);
    const c = Object.values(ec).filter((x) => [9, 10, 11].includes(parseInt(x.bay, 10)) && (tier === 'deck' ? parseInt(x.tier, 10) >= 80 : parseInt(x.tier, 10) < 80) && !mine.includes(x.cn.slice(-4)))
      .sort((p, r) => parseInt(r.tier, 10) - parseInt(p.tier, 10)).find((x) => cells().some((b) => H.txt(b).includes(x.cn.slice(-4))));
    return c ? { n4: c.cn.slice(-4), el: cells().find((b) => H.txt(b).includes(c.cn.slice(-4))) } : null;
  };
  const writes = () => H.W.__memlog.filter((x) => /^voyages\//.test(x.path)).length;
  const w0 = writes();
  ok('⑪-1 누르기 전에는 데크 카드 — 저절로 홀드로 가지 않는다', at() === 'deck', `${last4(H)} ${at()} ${bay()}`);
  {
    const h = cellOf('hold'); if (h) await H.click(h.el, 800); await keep(H);
    ok('⑪-2 누르기 전 홀드 칸 누름은 지금처럼 데크에 머문다', !!h && at() === 'deck', `${h && h.n4} → ${last4(H)} ${at()}`);
  }
  await H.sel('[data-w2-tier="hold"]', 900); await keep(H);
  ok('⑪-3 [홀드]를 누르면 홀드 카드 · 경고 줄 «데크 N대 남음 — 홀드를 먼저 하는 중»', at() === 'hold' && /데크 \d+대 남음 — 홀드를 먼저 하는 중/.test(H.txt(q1(H, '[data-w2-card]'))), `${last4(H)} ${at()} · ${H.txt(q1(H, '[data-w2-card]'))}`);
  {
    const h = cellOf('hold'); if (h) await H.click(h.el, 900); await keep(H);
    ok('⑪-4 연 뒤에는 그림의 다른 홀드 칸을 눌러 고른다(데크로 안 튕긴다)', !!h && last4(H).includes(h.n4) && at() === 'hold', `${h && h.n4} → ${last4(H)} ${at()}`);
  }
  await H.sel('[data-w2-tier="deck"]', 900); await keep(H);
  {
    const h = cellOf('hold'); if (h) await H.click(h.el, 900); await keep(H);
    ok('⑪-5 [데크]를 누르면 풀린다', !!h && at() === 'deck', `${h && h.n4} → ${last4(H)} ${at()}`);
  }
  await H.sel('[data-w2-tier="hold"]', 900); await keep(H);
  await H.sel('[data-w2-head] .w2-title', 500); await H.sel('[data-w2-chip="6"]', 900); await keep(H);
  await H.sel('[data-w2-head] .w2-title', 500); await H.sel('[data-w2-chip="10"]', 900); await keep(H); await sleep(400);
  {
    const before = at(); const h = cellOf('hold'); if (h) await H.click(h.el, 900); await keep(H);
    ok('⑪-6 다른 장에 다녀오면 풀린다', before === 'deck' && !!h && at() === 'deck', `${before} · ${h && h.n4} → ${last4(H)} ${at()} ${bay()}`);
  }
  ok('⑪-7 여닫는 동안 저절로 적는 것(해치 보고)이 없다', writes() === w0, `${w0} → ${writes()}`);
  ok('⑪-8 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
  H.close();
}
//  ── ⑫ 알림 자리(설계 7-4) — 새 화면이 떠 있을 때만 · 넓은 화면
async function stage12() {
  console.log('⑫ 알림 자리 — 새 화면이 떠 있을 때만 <html> 에 표시 · CSS');
  const root = (H) => H.d.documentElement;
  {
    const H = await openWork(kkVoy(), { on: false });
    ok('⑫-1 지금 화면에는 표시가 없다', !root(H).hasAttribute('data-work2') && !root(H).hasAttribute('data-work2-sheet'));
    H.W.__pick.setWorkNew(true); await sleep(500);
    ok('⑫-2 새 화면이 뜨면 <html data-work2>', root(H).getAttribute('data-work2') === '1');
    await H.sel('[data-w2-small="more"]', 400);
    ok('⑫-3 판이 열리면 data-work2-sheet', root(H).getAttribute('data-work2-sheet') === '1');
    await shut(H);
    ok('⑫-4 닫으면 뗀다', !root(H).hasAttribute('data-work2-sheet'));
    await H.sel('[data-w2-small="more"]', 400);
    await H.click(inSheet(H, /^지금 화면으로$/), 700);
    ok('⑫-5 지금 화면으로 가면 둘 다 뗀다', !root(H).hasAttribute('data-work2') && !root(H).hasAttribute('data-work2-sheet'), `${root(H).getAttribute('data-work2')} ${root(H).getAttribute('data-work2-sheet')}`);
    H.close();
  }
  const css = fs.readFileSync(path.join(ROOT, 'src/work2/work2.css'), 'utf8');
  const lines = css.split('\n').filter((l) => /data-(toast-root|view-only-toast|fr-photo-band|update-banner|broadcast-bar)/.test(l));
  ok('⑫-6 알림 자리 규칙은 모두 :root[data-work2] 아래에만 있다', lines.length >= 5 && lines.every((l) => l.split('{')[0].split(',').every((x) => /^\s*:root\[data-work2/.test(x))), `${lines.length}줄`);
}
//  ── ⑬ 카드의 표시가 지금 화면 카드와 빠짐없이 같다(가37·가38·가44~가50)
async function stage13() {
  console.log('⑬ 카드 표시 — 선사 · 긴급 · 수화물 · 제작컨 · DG · FR · O/T · OOG · 추가분 · 27톤 깜박임');
  const flagged = () => { const v = kkVoy(); for (const cn of LAST) Object.assign(v.discharge.ediContainers[cn], { op: 'ZZZ', urgent: true, lugg: true, mkcon: true, dg: '3', fr: true, ot: true, oog: true, _extraOfList: true }); return v; };
  const words = ['ZZZ', '긴급', '수화물', '제작컨', 'DG', 'FR', 'O/T', 'OOG', '추가분'];
  const H = await openWork(flagged(), { on: false });
  const oldCard = H.txt(q1(H, '[data-gw-card]'));
  H.W.__pick.setWorkNew(true); await sleep(500);
  const newCard = H.txt(q1(H, '[data-w2-card]'));
  const oldHas = words.filter((w) => oldCard.includes(w));
  const lost = oldHas.filter((w) => !newCard.includes(w));
  ok(`⑬-1 지금 카드에 있는 표시 ${oldHas.length}가지가 새 카드에도 있다`, oldHas.length >= 7 && !lost.length, `빠진 것 ${lost.join(', ')} · 지금 ${oldHas.join(', ')} · 새 ${newCard}`);
  H.close();
  const heavy = () => { const v = twinVoy(); for (const c of Object.values(v.discharge.ediContainers)) { c.wt = 28000; c.wtEdi = 28000; } return v; };
  const G = await openWork(heavy(), { center: 0 });
  if (sheetOf(G) === 'bay') await G.sel('[data-w2-chip="38"]', 700);
  await keep(G);
  const newN = G.d.querySelectorAll('[data-w2-card] [data-heavy27]').length;
  G.W.__pick.setWorkNew(false); await sleep(600);
  const oldN = G.d.querySelectorAll('[data-heavy27]').length;
  ok('⑬-2 트윈에서 27톤 이상은 무게가 깜박인다(지금 화면과 같은 수)', oldN === 2 && newN === 2, `지금 ${oldN} · 새 ${newN}`);
  ok('⑬-3 화면 오류 없음', !G.errs.length, G.errs.slice(0, 3).join(' / '));
  G.close();
}
//  ── ⑭ ⑩ 표를 만들며 찾은 빈자리 — 가41·가53(셋째 줄 누름) · 가73(트윈 보류) · 가80(«N번 먼저»)
async function stage14() {
  console.log('⑭ 실·X-RAY 줄 누름 · 트윈 보류 · «앞/뒤 N번 먼저»');
  {
    const sealed = () => { const v = kkVoy(); for (const cn of LAST) Object.assign(v.discharge.ediContainers[cn], { sl: 'ABC123456' }); return v; };
    const H = await openWork(sealed());
    await H.sel('[data-w2-seal]', 500);
    ok('⑭-1 실 줄을 누르면 실번호 판', sheetOf(H) === 'seal', sheetOf(H) || '판 없음');
    await shut(H);
    H.close();
  }
  {
    const x = () => { const v = kkVoy(); v.discharge.xraySeals = {}; return v; };
    const first = await openWork(x()); const cn = cnOf(first); first.close();
    const v = x(); v.discharge.xrayList = { [cn]: true }; v.discharge.xraySeals = { [cn]: { seal: '123456' } };
    const H = await openWork(v);
    ok('⑭-2 (갈래) X-RAY 번호가 있는 카드', !!q1(H, '[data-w2-xray]') && /123456/.test(H.txt(q1(H, '[data-w2-xray]'))), H.txt(q1(H, '[data-w2-card]')));
    await H.sel('[data-w2-xray]', 500);
    ok('⑭-3 X-RAY 번호를 누르면 고치는 판', sheetOf(H) === 'xray', sheetOf(H) || '판 없음');
    H.close();
  }
  {
    const H = await openTwin();
    await H.sel('[data-w2-small="more"]', 500);
    const b = inSheet(H, /^보류$/);
    ok('⑭-4 트윈은 [더보기] «이 컨» 에 [보류]', !!b);
    if (b) await H.click(b, 500);
    ok('⑭-5 누르면 보류 사유 판', sheetOf(H) === 'hold', sheetOf(H) || '판 없음');
    await shut(H);
    await H.sel('[data-w2-right="order"]', 500);
    const bf = [...H.d.querySelectorAll('[data-w2-bayfirst]')];
    ok('⑭-6 순서 판 «이 베이에서» — 앞·뒤 N번 먼저', bf.length === 2 && /앞 \d+번 먼저/.test(H.txt(bf[0])) && /뒤 \d+번 먼저/.test(H.txt(bf[1])), bf.map((e) => H.txt(e)).join(' / ') || '없음');
    const bay = bf[0] ? H.txt(bf[0]).replace(/\D/g, '') : '';
    if (bf[0]) await H.click(bf[0], 700);
    ok('⑭-7 누르면 그 베이를 먼저(상태 줄 «N번 먼저 · 풀기») · 판은 닫힌다', sheetOf(H) === '' && new RegExp(`${bay}.*먼저`).test(H.txt(q1(H, '[data-w2-right]'))), `${sheetOf(H)} ${H.txt(q1(H, '[data-w2-right]'))} · ${cnOf(H)}`);
    ok('⑭-8 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
    H.close();
  }
}
//  ── ⑮ 리스트만 선적(선적 EDI 전 · OBWH 2801E 실자료) — 새 화면에서 빈 베이를 고르고 그림의 ＋ 칸을 본다
async function stage15() {
  console.log('⑮ 리스트만 선적 — 새 화면의 빈 베이 고르기');
  const L = fx('listonly_obwh2801.json');
  const virt = {}; for (const [cn, r] of Object.entries(L.records)) virt[cn] = { ...r, cn, pol: 'KRPTK', _slotKey: cn, _mode: 'loading', _virtualEdi: true, _virtualFromList: true };
  const voy = { key: 'OBWH_2801E', info: clone(L.info), discharge: {}, loading: { records: clone(L.records), ediContainers: virt, completed: {} } };
  const H = await openWork(voy, { mode: 'loading', dict: { OBWH: L.dict }, center: null });
  const sheetName = () => sheetOf(H);
  if (sheetName() !== 'bay') { const t = q1(H, '[data-w2-head] .w2-title'); if (t) await H.click(t, 600); }
  const chips = [...H.d.querySelectorAll('[data-w2-chip]')];
  ok('⑮-1 장 판에 사전의 빈 베이 칩(자리 모름 279대)', sheetName() === 'bay' && chips.length > 0 && /자리 모름 279대/.test(H.txt(q1(H, '[data-w2-sheet]:not([hidden])'))), `${sheetName()} 칩 ${chips.length} · ${H.txt(q1(H, '[data-w2-body]'))}`);
  if (chips[0]) await H.click(chips[0], 900);
  const b = q1(H, '[data-w2-body]');
  ok('⑮-2 빈 베이를 고르면 «빈 베이» 장면 · 판은 닫힌다', !!b && b.getAttribute('data-w2-body') === 'listOnly' && sheetName() === '' && /빈 베이/.test(H.txt(b)), `${b && b.getAttribute('data-w2-body')} ${sheetName()} ${H.txt(b)}`);
  ok('⑮-3 확인 단추는 회색(누름 없음)', !!q1(H, '[data-w2-go]') && (q1(H, '[data-w2-go]').disabled || q1(H, '[data-w2-go]').getAttribute('data-w2-go') === 'none'), H.txt(q1(H, '[data-w2-go]')));
  ok('⑮-4 아래 그림에 빈 칸 ＋', H.d.querySelectorAll('[data-list-place]').length > 0, `${H.d.querySelectorAll('[data-list-place]').length}`);
  ok('⑮-5 화면 오류 없음', !H.errs.length, H.errs.slice(0, 3).join(' / '));
  H.close();
}
const STAGES = { 1: stage1, 2: stage2, 3: stage3, 4: stage4, 5: stage5, 6: stage6, 7: stage7, 8: stage8, 9: stage9, 10: async () => { await stage10(); await stage10b(); }, 11: stage11, 12: stage12, 13: stage13, 14: stage14, 15: stage15 };
(async () => {
  for (const [k, f] of Object.entries(STAGES)) if (!ONLY.length || ONLY.includes(k)) { try { await f(); } catch (e) { ok(`묶음 ${k} 실행`, false, e.stack || e.message); } }
  console.log(`\n5.76 새 작업 화면 연막 — ${n}개 중 실패 ${bad}개${skipped ? ` · 안 돌린 것 ${skipped}` : ''}`);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { /* 임시 폴더 */ }
  process.exit(bad ? 1 : 0);
})();
