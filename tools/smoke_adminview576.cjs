// 5.76 연막검사 — 관리자가 등록 없이 호기를 골라 보고 바로 옮기기(설계 02e 6절의 단언 열셋) + 배 끝에 홀드 선적이 남으면 «양하 끝» 장면이 먼저.
//   실행 — node tools/smoke_adminview576.cjs   · 환경변수 W576_BASE=<손대기 전 사본>(없으면 8번의 글자 견주기는 «안 돌림»)
//   Firebase 는 메모리 스텁(tools/stub_fbdb_mem.js — 실제 쓰기 없음). 자료는 tools/fixtures 의 보관 사본. 사진(13번)은 시험장 scenario_adminview576.cjs.
'use strict';
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
process.env.TZ = 'Asia/Seoul';
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const BASE = process.env.W576_BASE ? path.resolve(process.env.W576_BASE) : '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0, bad = 0, skipped = 0;
const ok = (name, cond, detail = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${detail ? ' — ' + String(detail).slice(0, 500) : ''}`); } };
const skip = (name) => { skipped += 1; console.log(`  – 안 돌림: ${name}`); };
const clone = (o) => JSON.parse(JSON.stringify(o));
const rd = (f, root = ROOT) => { try { return fs.readFileSync(path.join(root, f), 'utf8'); } catch (e) { return ''; } };
const fx = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures', f), 'utf8'));
const TMP = fs.mkdtempSync(path.join(fs.existsSync('/dev/shm/hometmp') ? '/dev/shm/hometmp' : os.tmpdir(), 'av576_'));
const STUB = path.join(ROOT, 'tools/stub_fbdb_mem.js');
//  호기 등록(5.26)은 runTransaction 을 쓰는데 공용 흉내 SDK 에는 없다 — 이 연막에서만 덧붙인다.
const DBSTUB = path.join(TMP, 'fbdb_tx.js');
fs.writeFileSync(DBSTUB, [`export * from "${STUB}";`, `import { get, set } from "${STUB}";`,
  'export async function runTransaction(r, fn) { const s = await get(r); const next = fn(s.val()); if (next === undefined) return { committed: false, snapshot: s }; await set(r, next); return { committed: true, snapshot: await get(r) }; }'].join('\n'));
const ALIAS = `--alias:firebase/app=${STUB} --alias:firebase/database=${DBSTUB} --alias:firebase/storage=${STUB}`;
const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));

//  ── 화면 묶음 — 머리띠 + 항차 화면 ──
const bundles = new Map();
function bundleOf(root, tag) {
  if (bundles.has(tag)) return bundles.get(tag);
  const ent = path.join(TMP, `${tag}.jsx`), out = path.join(TMP, `${tag}.js`);
  const has = fs.existsSync(path.join(root, 'src/viewCrane.js'));
  fs.writeFileSync(ent, [
    `import React from "${root}/node_modules/react/index.js";`,
    `import { createRoot } from "${root}/node_modules/react-dom/client.js";`,
    `import VoyagePage from "${root}/src/pages/VoyagePage.jsx";`,
    `import Header from "${root}/src/components/Header.jsx";`,
    `import ModeSwitchSheet from "${root}/src/components/ModeSwitchSheet.jsx";`,
    `import * as wc from "${root}/src/workChoice.js"; window.__wc = wc;`,
    `import * as fb from "${root}/src/firebase.js"; window.__fb = fb;`,
    `import * as ut from "${root}/src/utils.js"; window.__ut = ut;`,
    `import * as ms from "${root}/src/modeSwitch.js"; window.__ms = ms;`,
    has ? `import * as vc from "${root}/src/viewCrane.js"; window.__vc = vc;` : '',
    `let root = null; const el = (voys, key, mode, who, insp) => React.createElement('div', null,`,
    `  React.createElement(Header, { version: 'x', inspector: who, online: true, route: { name: 'voyage', voyageKey: key, mode }, voyages: voys, onChangeInspector() {}, onGoHome() {}, onLogout() {}, onOpenAux() {}, workChoice: null, inspectors: insp }),`,
    `  React.createElement(VoyagePage, { key, voyageKey: key, voyage: voys[key], inspector: who, inspectors: insp, portMisData: {}, pilotForecast: {}, onGoHome() {}, onModeChange() {}, initModeOverride: mode }),`,
    `  React.createElement(ModeSwitchSheet, { voyages: voys, inspector: who, inspectors: insp }));`,
    `window.__go = (json, key, mode, who, insp) => { root = root || createRoot(document.getElementById('root')); root.render(el(JSON.parse(json), key, mode, who, JSON.parse(insp))); };`,
  ].join('\n'));
  execSync(`npx esbuild "${ent}" --bundle --loader:.jsx=jsx --loader:.js=jsx --loader:.png=dataurl --loader:.json=json --loader:.webp=dataurl --jsx=automatic --external:fs --external:path --external:url ${ALIAS} --alias:pdfjs-dist/build/pdf=${ROOT}/tools/stub_pdfjs.js --define:process.env.NODE_ENV='"development"' --log-level=error --outfile="${out}"`, { cwd: root, stdio: 'pipe' });
  const src = fs.readFileSync(out, 'utf8');
  bundles.set(tag, src);
  return src;
}
const T0 = 1767000000000;
const FREEZE = `(() => { const R = Date; let T = ${T0}; let s = 7;
  class F extends R { constructor(...a) { if (a.length) super(...a); else super(T); } static now() { return T; } }
  window.Date = F; window.__tick = (n) => { T += n; }; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })()`;
const YMD = (() => { const d = new Date(T0 + 9 * 3600000); return d.toISOString().slice(0, 10); })();

/** choice: 'admin'(등록 없음) | 'reg'(1호기 등록 — 작업자이면서 관리자) | 'worker' | 'chief' | 'view' */
async function openApp(src, voys, key, { mode = 'discharge', who = '클로드', choice = 'admin', equip = '1호기', ls = {}, insp = {}, dict = null } = {}) {
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: `http://localhost/#/voyage/${key}/${mode}` });
  const W = dom.window, errs = [], alerts = [], notices = [];
  W.addEventListener('error', (ev) => errs.push(ev.message));
  W.console.warn = () => {}; W.console.log = () => {}; W.console.info = () => {};
  W.console.error = (...a) => { const s = a.map(String).join(' '); if (!/act\(/.test(s)) errs.push(s.split('\n')[0].slice(0, 200)); };
  W.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  W.scrollTo = () => {}; W.scrollBy = () => {}; W.HTMLElement.prototype.scrollIntoView = function () {};
  W.global = W; W.speechSynthesis = { speak() {}, cancel() {}, getVoices() { return []; } };
  Object.defineProperty(W.navigator, 'share', { configurable: true, value: async () => {} });
  W.alert = (m) => alerts.push(String(m)); W.confirm = () => true;
  for (const ev of ['viewOnlyBlocked', 'writeNotice']) W.addEventListener(ev, (e) => notices.push(String((e.detail && e.detail.message) || '')));
  if (equip) W.localStorage.setItem('gm_equip_no', equip);
  W.localStorage.setItem('master_active_inspector_v1', who);
  for (const [k, v] of Object.entries(ls)) W.localStorage.setItem(k, v);
  W.__memdb = { voyages: clone(voys), inspectors: clone(insp), ship_bay_dict_v3: dict ? clone(dict) : {} };
  W.__memlog = [];
  W.__fbShipBayDict = dict ? clone(dict) : {};
  W.eval(FREEZE);
  const H = { W, d: W.document, errs, alerts, notices, key, mode, who };
  H.txt = (b) => (b ? b.textContent.replace(/\s+/g, ' ').trim() : '');
  H.q = (s) => H.d.querySelector(s);
  H.all = (s) => [...H.d.querySelectorAll(s)];
  H.render = () => W.__go(JSON.stringify(W.__memdb.voyages), H.key, H.mode, who, JSON.stringify(W.__memdb.inspectors || {}));
  H.sync = async () => { try { H.render(); } catch (er) { errs.push('SYNC ' + er.message); } await sleep(250); };
  H.click = async (b, ms = 300) => { if (!b) return false; W.__tick(1000); b.dispatchEvent(new W.MouseEvent('click', { bubbles: true })); await sleep(ms); return true; };
  H.sel = async (s, ms) => H.click(H.q(s), ms);
  H.btn = (re, root = H.d) => [...root.querySelectorAll('button')].find((b) => re.test(H.txt(b)) && !b.disabled);
  H.press = async (re, ms) => H.click(H.btn(re), ms);
  H.writes = () => W.__memlog.map((x) => `${x.op} ${x.path}`);
  H.shipWrites = () => H.writes().filter((x) => / (voyages|activeWork)(\/|$)/.test(x));
  H.setChoice = (kind) => {
    const c = kind === 'admin' ? { name: who, ymd: YMD, mode: 'admin', voyageKey: '', equip: '', shift: '' }
      : kind === 'reg' ? { name: who, ymd: YMD, mode: 'work', voyageKey: key, equip: '1호기', shift: '', adminWork: true }
        : kind === 'view' ? { name: who, ymd: YMD, mode: 'view', voyageKey: '', equip: '', shift: '' }
          : { name: who, ymd: YMD, mode: 'work', voyageKey: key, equip: '1호기', shift: '' };
    W.__wc.setActiveWorkChoice(c);
    W.localStorage.setItem('tallyone_work_choice', JSON.stringify(c));
  };
  H.tabStart = async () => { await H.click(H.all('button[role="tab"]').find((b) => /작업 시작/.test(b.textContent)), 400); };
  H.crane = async (n, ms = 700) => { await H.click(H.all(`[data-view-crane="${n}호기"]`).pop(), ms); W.__tick(2000); W.dispatchEvent(new W.Event("resize")); await sleep(600); };   // 베이뷰가 떠 있으면 그 덮개의 줄(뒤에 그려진 것)
  H.viewNow = () => (W.__vc ? W.__vc.viewCraneNow() : '(없음)');
  H.cardCns = () => { const c = H.q('[data-gw-card]'); return c ? [...c.textContent.matchAll(/[A-Z]{4}\d{7}/g)].map((m) => m[0]).join('+') : ''; };
  H.close = () => { try { W.close(); } catch (e) { /* 창 닫기 */ } };
  try { W.eval(src); H.setChoice(choice); H.render(); } catch (er) { errs.push('THROW ' + er.message); }
  await sleep(400);
  return H;
}

//  ── 자료 — KKLC 양하에 세 호기의 터미널 실적 ──
const KK = fx('kklc2610n_lastdeck.json');
const centerOf = (bay) => { const b = parseInt(bay, 10); return b % 2 === 0 ? b : (b % 4 === 1 ? b + 1 : b - 1); };
function kkVoy({ reg = false, key = KK.key } = {}) {
  const info = { ...clone(KK.info), berthSide: 'starboard' };
  for (const k of Object.keys(info)) if (/Done|depart|workEnd|workOrder|craneCrew|termStat/i.test(k)) delete info[k];
  //  같은 장을 2·3호기가 반대 로우 차례로 — 호기를 바꾸면 카드가 달라진다
  info.workOrder = { '2호기': { rowFrom: 'sea' }, '3호기': { rowFrom: 'land' } };
  if (reg) info.craneCrew = { [KKSK]: { '1호기': { name: '클로드', at: T0 - 3600000 } } };
  const all = clone(KK.discharge.ediContainers);
  const byBay = {};
  for (const [cn, c] of Object.entries(all)) { const b = centerOf(c.bay); if (parseInt(c.tier, 10) >= 80) (byBay[b] = byBay[b] || []).push(cn); }
  const bays = Object.entries(byBay).filter(([, l]) => l.length >= 6).sort((a, b) => b[1].length - a[1].length).map(([b]) => Number(b));
  const [bayA, bayB] = bays;
  const termWork = {};
  const mark = (cn, no, ago) => { const c = all[cn]; termWork[cn] = { at: T0 - ago, equip: `${no}호기`, pos: `${String(parseInt(c.bay, 10)).padStart(2, '0')}${c.row}${c.tier}` }; };
  mark(byBay[bayA][0], 1, 180000);
  mark(byBay[bayB][0], 2, 120000);
  mark(byBay[bayB][1], 3, 60000);
  return { key, info, discharge: { ediContainers: all, completed: {}, termWork }, loading: { ediContainers: {}, completed: {} }, _bays: { bayA, bayB } };
}
let KKSK = '';
const DICT = { KKLC: KK.shipDict };
const inspRows = () => ({
  '클로드': { name: '클로드', lastActive: T0 - 60000, workMode: 'view' },
  '김재홍': { name: '김재홍', lastActive: T0 - 1000, workMode: 'work', assignVoyage: KK.key, assignEquip: '2호기', lastVoyage: KK.key, workEquip: '2호기', assignAt: T0 - 3600000 },
});
const strip = (r) => { const o = { ...(r || {}) }; delete o.lastActive; return JSON.stringify(o); };
const storeSnap = (H) => {
  const keys = ['gm_equip_no', 'gm_equip_picks', 'tallyone_work_choice'];
  const out = keys.map((k) => `${k}=${H.W.localStorage.getItem(k)}`);
  for (const [sn, s] of [['l', H.W.localStorage], ['s', H.W.sessionStorage]]) for (let i = 0; i < s.length; i += 1) { const k = s.key(i); if (/^gm_(bayview|wctx)/.test(k) && !/ratio/.test(k)) out.push(`${sn}:${k}=${s.getItem(k)}`); }
  return out.sort().join('\n');
};

async function main() {
  const cur = bundleOf(ROOT, 'cur');
  {
    const H = await openApp(cur, { [KK.key]: kkVoy() }, KK.key, { dict: DICT, render: false });
    KKSK = H.W.__ut.crewShiftKey(undefined, T0, 0).key;
    H.close();
  }

  console.log('1·2·3·11 등록 없는 관리자 — 1→2→3→1 호기를 오가며 본다');
  for (const w2 of [false, true]) {
    const tag = w2 ? '새 화면' : '지금 화면';
    const v = kkVoy();
    const H = await openApp(cur, { [v.key]: v }, v.key, { dict: DICT, insp: inspRows(), ls: w2 ? { t1_scr_work: '1' } : {} });
    await H.tabStart();
    ok(`[${tag}] 작업 시작에 «보기만» 줄 — 호기 단추와 [작업 등록](관리자)`, !!H.q('[data-view-bar] [data-view-crane="1호기"]') && !!H.q('[data-view-bar] [data-view-crane="3호기"]'), H.txt(H.q('[data-view-bar]')));
    const store0 = storeSnap(H), insp0 = clone(H.W.__memdb.inspectors), w0 = H.shipWrites().length;
    const seen = {};
    for (const no of [1, 2, 3, 1, 2]) {
      await H.crane(no, 900);
      const fol = H.W.__ut.bayViewFollowOf(H.W.__memdb.voyages[v.key], `${no}호기`, null, 'discharge');
      if (!w2) {
        const chip = H.txt(H.q('[data-bayview-follow]')), title = H.txt(H.q('[data-bayview-title]'));
        const pad = (x) => String(x).padStart(2, '0');
        const near = [fol.bay - 1, fol.bay, fol.bay + 1].some((b) => title.includes(pad(b)));
        seen[no] = { chip, title, cns: H.cardCns() };
        ok(`3 [${tag}] ${no}호기 — 따라가기 띠 «${chip}» · 그림 «${title}»(따라갈 베이 ${fol.bay}) · 머리띠 호기`, chip.includes(`${no}호기`) && near && H.txt(H.q('[data-equip-btn]')).includes(`${no}호기`) && H.viewNow() === `${no}호기`, `${H.viewNow()} / ${H.txt(H.q('[data-equip-btn]'))}`);
        if (no === 2 || no === 3) {
          await H.sel('[data-gw-order-row="discharge"]', 300);
          const t = H.txt(H.q('[data-gw-order-sheet]'));
          ok(`3 [${tag}] ${no}호기 순서 창 제목`, t.includes(`${no}호기`), t);
          await H.sel('[data-gw-order-row="discharge"]', 200);
        }
      } else {
        const head = H.txt(H.q('[data-w2-head]'));
        seen[no] = { head };
        ok(`3 [${tag}] ${no}호기 — 머리줄 «${head.slice(0, 60)}» 에 호기와 «보기만»`, head.includes(`${no}호기`) && head.includes('보기만') && !head.includes('조회만'), head);
      }
    }
    if (!w2) ok('3 2호기와 3호기는 같은 장이라도 순서가 달라 카드가 다르다', !!seen[2].cns && !!seen[3].cns && seen[2].cns !== seen[3].cns, `${seen[2].cns} / ${seen[3].cns}`);
    ok(`1 [${tag}] 오간 동안 항차·작업 표 쓰기 0`, H.shipWrites().length === w0, H.shipWrites().slice(w0, w0 + 4).join(' | '));
    ok(`1 [${tag}] 명단은 접속 시각 말고 앞뒤가 같다`, Object.keys(H.W.__memdb.inspectors).length === Object.keys(insp0).length && Object.keys(insp0).every((k) => strip(insp0[k]) === strip(H.W.__memdb.inspectors[k])), JSON.stringify(H.W.__memdb.inspectors['클로드']));
    ok(`2 [${tag}] 기기 호기·고른 기록·작업 선택·마지막 자리가 앞뒤 글자까지 같다`, storeSnap(H) === store0, `${store0}\n→ ${storeSnap(H)}`);
    ok(`11 [${tag}] 남이 쥔 호기도 눌리고 교대 창이 없다 · 교대·넘겨받기 쓰기 0`, !H.q('[data-equip-dup]') && !H.all('[data-view-crane]').some((b) => b.disabled) && !/김재홍/.test(H.txt(H.q('[data-view-bar]'))) && !H.writes().some((x) => /craneCrew|crewPoolLog|inspectors\/김재홍/.test(x)));
    ok(`[${tag}] [보기 끝] 을 누르면 보기가 비고 호기가 제자리`, await (async () => { await H.sel('[data-view-end]', 900); return H.viewNow() === '' && H.W.localStorage.getItem('gm_equip_no') === '1호기'; })(), H.viewNow());
    ok(`9 [${tag}] 보기만 한 호기가 기록 어디에도 없다`, H.shipWrites().length === w0 && !/2호기|3호기/.test(JSON.stringify(H.W.__memdb.inspectors['클로드'])) && !H.W.localStorage.getItem('gm_equip_picks') && !H.writes().some((x) => /activity_log/.test(x)) && H.W.__wc.adminWorkOf('클로드', H.W.__memdb.voyages, T0) === null);
    ok(`[${tag}] 화면 오류 없음`, H.errs.length === 0, H.errs.slice(0, 3).join(' | '));
    H.close();
  }

  console.log('4·5·6 1호기로 등록한 채 3호기를 본다');
  for (const w2 of [false, true]) {
    const tag = w2 ? '새 화면' : '지금 화면';
    const v = kkVoy({ reg: true });
    const H = await openApp(cur, { [v.key]: v }, v.key, { dict: DICT, choice: 'reg', insp: { '클로드': { name: '클로드', lastActive: T0, workMode: 'work', assignVoyage: KK.key, assignEquip: '1호기' } }, ls: w2 ? { t1_scr_work: '1' } : {} });
    await H.tabStart();
    if (w2) await H.click(H.btn(/^베이뷰 작업/), 900);   // 새 화면도 작업 화면에 들어간 뒤에 본다(기존 방식에서 고르면 [보기 끝]은 기존 방식으로 돌아간다)
    if (!w2) {
      await H.click(H.btn(/^베이뷰 작업/), 500);
      await H.press(/자동 가이드$/, 600);
      const keepBtn = () => H.btn(/1호기 그대로$/);
      await H.click(H.all('button').find((b) => /^B[\d·]+/.test(H.txt(b)) && /남은 컨/.test(H.txt(b)) && H.txt(b).match(/^B([\d·]+)/)[1].split('·').map(Number).includes(v._bays.bayA)), 500);
      if (keepBtn()) await H.click(keepBtn(), 400);
      if (!H.q('[data-gw-card]')) await H.press(/^🔵 데크|데크 \d/, 500);
      await H.sel('[data-bayview-baymode-on]', 700);
    }
    ok(`[${tag}] 등록한 사람의 줄에는 «내 1호기»`, /내 1호기/.test(H.txt(H.all('[data-view-bar]').pop())), H.txt(H.q('[data-view-bar]')));
    const before = { title: H.txt(H.q(w2 ? '[data-w2-title]' : '[data-bayview-title]')), mode: !!H.q('[data-bayview-baymode]'), cns: H.cardCns() };
    await H.crane(3, 900);
    const w0 = H.shipWrites().length;
    const viewTitle = H.txt(H.q(w2 ? '[data-w2-title]' : '[data-bayview-title]'));
    ok(`4 [${tag}] 3호기를 보면 «작업» 문이 닫힌다(canRecordWorkNow·canWorkNow 거짓)`, H.viewNow() === '3호기' && !H.W.__wc.canRecordWorkNow() && !H.W.__wc.canWorkNow(), H.viewNow());
    const said = (from) => H.alerts.slice(from[0]).concat(H.notices.slice(from[1])).join(' ¶ ');
    const tryDo = async (what, fn) => {
      const from = [H.alerts.length, H.notices.length], w = H.shipWrites().length;
      try { await Promise.race([Promise.resolve().then(fn), sleep(4000).then(() => { throw new Error('(4초 넘게 안 끝남)'); })]); } catch (e) { H.notices.push(String(e.message)); }
      await sleep(250);
      const msg = said(from);
      ok(`4 [${tag}] ${what} — 쓰기 0 · «보기만 하고 있습니다 · 보기를 끝내면 고칠 수 있습니다»`, H.shipWrites().length === w && /보기만 하고 있습니다/.test(msg) && /보기를 끝내면 고칠 수 있습니다/.test(msg), `${H.shipWrites().slice(w).join()} / ${msg || '(글 없음)'}`);
    };
    const cn = Object.keys(v.discharge.ediContainers)[5];
    const click = (sel) => async () => { const b = typeof sel === 'string' ? H.q(sel) : sel(); if (!b) throw new Error('단추 없음'); await H.click(b, 400); };
    await tryDo('완료 누름(화면)', click(w2 ? '[data-w2-go]' : () => H.btn(/양하확인/)));
    await tryDo('완료 쓰기', () => H.W.__fb.fbCompleteContainer(v.key, 'discharge', cn, '클로드', 'normal', '', '3호기'));
    await tryDo('완료 취소', () => H.W.__fb.fbCancelComplete(v.key, 'discharge', cn, '클로드', ''));
    await tryDo('보류', () => H.W.__fb.fbHoldContainers(v.key, 'discharge', [cn], '콘 잠김', '클로드', '3호기'));
    await tryDo('해치 보고', () => H.W.__fb.fbAddWorkReport(v.key, { type: 'hatch', action: 'open', mode: 'discharge', bays: ['06'], equip: '3호기' }));
    await tryDo('작업 보고', () => H.W.__fb.fbAddWorkReport(v.key, { type: 'work_status', action: 'discharge_done', mode: 'discharge', equip: '3호기' }));
    await tryDo('순서 바꾸기', () => H.W.__fb.fbSetWorkOrder(v.key, '3호기', { rowFrom: 'sea' }, '클로드'));
    await tryDo('접안 방향', () => H.W.__fb.fbUpdateVoyageInfo(v.key, { berthSide: 'port' }));
    await tryDo('X-RAY 봉인', () => H.W.__fb.fbSetXraySeal(v.key, cn, '123456', '', '클로드'));
    await tryDo('실번호 고치기', () => H.W.__fb.fbUpdateRecordSeal(v.key, 'discharge', cn, 'AB123456', '클로드'));
    await H.W.__fb.fbSetInspectorActivity('클로드', v.key, 'discharge', { equip: '3호기', bayLabel: '99', tier: 'deck', remain: 3, auto: true });
    ok(`4 [${tag}] 보는 동안 «지금 자리»는 접속 시각만 — 호기·베이가 명단에 안 적힌다`, !/3호기|"99"/.test(JSON.stringify(H.W.__memdb.inspectors['클로드'])), JSON.stringify(H.W.__memdb.inspectors['클로드']));
    ok(`4 [${tag}] 보는 동안 항차·작업 표 쓰기 0`, H.shipWrites().length === w0, H.shipWrites().slice(w0).join(' | '));
    //  5·6 — 돌아온다
    const bayLog = new Set();
    await H.click(H.all('[data-view-crane="1호기"]').pop(), 100);
    for (let i = 0; i < 30; i += 1) { await sleep(100); bayLog.add(String((H.W.__memdb.inspectors['클로드'] || {}).workBay || '')); }
    const after = { title: H.txt(H.q(w2 ? '[data-w2-title]' : '[data-bayview-title]')), mode: !!H.q('[data-bayview-baymode]'), cns: H.cardCns() };
    ok(`6 [${tag}] 보기를 끝낸 뒤 3초 동안 해치 보고 쓰기 0 · 명단에 보던 장이 안 적힘`, !H.shipWrites().slice(w0).some((x) => /\/reports\//.test(x)), H.shipWrites().slice(w0).join(' | '));
    if (!w2) {
      ok(`5 [${tag}] 하던 장·베이모드·카드로 돌아온다(보던 «${viewTitle}» 가 아니라)`, H.viewNow() === '' && after.title === before.title && after.mode === before.mode && after.cns === before.cns && !H.q('[data-bayview-follow]'), `${JSON.stringify(before)} → ${JSON.stringify(after)}`);
      const n0 = Object.keys((H.W.__memdb.voyages[v.key].discharge || {}).completed || {}).length;
      await H.press(/양하확인/, 700); await H.sync();
      const comp = Object.values((H.W.__memdb.voyages[v.key].discharge || {}).completed || {});
      ok(`5 [${tag}] 완료 한 대가 1호기로 적힌다`, comp.length > n0 && comp.every((c) => c.equip === '1호기'), JSON.stringify(comp.slice(0, 2)));
    } else {
      ok(`5 [${tag}] 1호기로 돌아와 문이 열린다`, H.viewNow() === '' && H.W.__wc.canRecordWorkNow() && H.txt(H.q('[data-w2-head]')).includes('1호기') && !H.txt(H.q('[data-w2-head]')).includes('보기만'), H.txt(H.q('[data-w2-head]')));
    }
    ok(`[${tag}] 화면 오류 없음`, H.errs.length === 0, H.errs.slice(0, 3).join(' | '));
    H.close();
  }

  console.log('7·10 등록은 종전대로 · 저절로 끝나는 때');
  {
    const probe = await openApp(cur, { [KK.key]: kkVoy() }, KK.key, { dict: DICT, render: false });
    const OWNER = '김성일';
    probe.close();
    const v = kkVoy();
    const v2 = kkVoy({ key: 'KKLC_9999N' });
    const H = await openApp(cur, { [v.key]: v, [v2.key]: v2 }, v.key, { dict: DICT, who: OWNER });
    await H.tabStart();
    ok('7 검수사 — 선택 창의 [작업자]·[관리자] 는 그대로, 그 아래 «등록 없이 보기»', !!H.q('[data-owner-pick="work"]') && !!H.q('[data-owner-pick="admin"]') && /등록 없이 보기/.test(H.txt(H.q('[data-owner-work-pick]'))), H.txt(H.q('[data-owner-work-pick]')));
    const w0 = H.writes().length;
    await H.sel('[data-owner-work-pick] [data-view-crane="3호기"]', 900);
    ok('7 선택 창에서 3호기 보기 — 창이 닫히고 3호기 베이뷰 · 항차 쓰기 0', !H.q('[data-owner-work-pick]') && H.viewNow() === '3호기' && !!H.q('[data-bayview]') && !H.writes().slice(w0).some((x) => /craneCrew/.test(x)), `${H.viewNow()}`);
    ok('7 [작업 등록] 은 검수사·등록 없음일 때 줄에 있다', !!H.q('[data-view-reg]'));
    const asked = [];
    H.W.addEventListener('t1-mode-switch', (e) => asked.push(e.detail));
    //  등록 — [작업자] 창의 호기 단추(AdminWorkStart)
    H.W.sessionStorage.clear();
    await H.sel('[data-view-end]', 600);
    H.close();
    const H2 = await openApp(cur, { [v.key]: v }, v.key, { dict: DICT, who: OWNER });
    H2.W.location.hash = `#/voyage/${v.key}`;   // 등록 단추는 그 배 화면에서만 뜬다(5.20)
    await H2.tabStart();
    await H2.sel('[data-owner-pick="work"]', 400);
    H2.W.__vc && H2.W.__vc.setViewCrane(v.key, '3호기');
    const w1 = H2.shipWrites().length;
    await H2.sel('[data-admin-work-crane="2"]', 900);
    const cc = ((H2.W.__memdb.voyages[v.key].info.craneCrew || {})[KKSK] || {})['2호기'];
    ok('7 [작업자]→2호기 — 조 등록 한 칸을 적고 보기가 빈다', !!cc && cc.name === OWNER && H2.viewNow() === '' && H2.shipWrites().slice(w1).filter((x) => /craneCrew/.test(x)).length === 1, `${JSON.stringify(cc)} ${H2.viewNow()} ${H2.shipWrites().slice(w1).join()}`);
    H2.setChoice('reg'); await H2.sync();
    ok('7 등록한 뒤 작업 기록 문이 열린다', H2.W.__wc.canRecordWorkNow());
    H2.close();
    const H3 = await openApp(cur, { [v.key]: v, [v2.key]: v2 }, v.key, { dict: DICT });
    await H3.tabStart(); await H3.crane(2, 700);
    const had = H3.viewNow();
    H3.key = v2.key; await H3.sync();
    ok('10 배를 바꾸면 보기가 끝난다', had === '2호기' && H3.viewNow() === '', `${had} → ${H3.viewNow()}`);
    await H3.tabStart();
    ok('9 다음 배를 열어도 보기가 비어 있고 호기는 내 것', H3.viewNow() === '' && H3.W.localStorage.getItem('gm_equip_no') === '1호기' && H3.W.__ut.myCraneOf(H3.W.__memdb.voyages[v2.key].info, '클로드', null).equip === '');
    H3.close();
    const app = rd('src/App.jsx'), aw = rd('src/components/AdminWorkStart.jsx');
    ok('10 이름·등록·관리자로 돌아가기·조 바뀜 — App 이 보기를 끝낸다', /clearViewCrane\('reg'\);?\s*\}, \[inspector, adminRegSig\]\)/.test(app));
    ok('10 등록이 서면 AdminWorkStart 가 곧바로 끝낸다 · 새로 고침은 메모리라 저절로(저장소 없음)', /await fbClaimCraneAsAdmin[^\n]*\n\s*clearViewCrane\('reg'\)/.test(aw) && !!rd('src/viewCrane.js') && !/localStorage|sessionStorage/.test(rd('src/viewCrane.js')));
  }

  console.log('8 관리자가 아닌 사람은 한 글자도 안 바뀐다');
  {
    const people = [['일반 검수원', '홍길동', 'worker'], ['수석', '수석테스트', 'chief'], ['조회만', '홍길동', 'view']];
    for (const [label, who, choice] of people) {
      for (const w2 of [false, true]) {
        const shot = async (src) => {
          const v = kkVoy();
          const H = await openApp(src, { [v.key]: v }, v.key, { dict: DICT, who, choice, ls: w2 ? { t1_scr_work: '1' } : {} });
          const out = [];
          const snap = () => out.push(H.d.body.innerHTML);
          await H.tabStart(); snap();
          await H.click(H.btn(/^베이뷰 작업/), 500); snap();
          await H.press(/자동 가이드$/, 600); snap();
          await H.sel('[data-equip-btn]', 300); snap();
          const bars = H.all('[data-view-bar]').length;
          const looked = H.W.__wc.lookCrane ? H.W.__wc.lookCrane(v.key, '2호기') : null;
          const res = { out, bars, looked, view: H.viewNow(), rec: H.W.__wc.canRecordWorkNow(), errs: H.errs };
          H.close();
          return res;
        };
        const a = await shot(cur);
        ok(`8 ${label}${w2 ? ' · 새 화면' : ''} — 줄 0개 · lookCrane 거짓 · 문 그대로`, a.bars === 0 && a.looked === false && a.view === '' && a.rec === (choice !== 'view'), `${a.bars} ${a.looked} ${a.view} ${a.rec}`);
        if (!BASE) skip(`8 ${label} 바탕과 글자 견주기(W576_BASE 없음)`);
        else {
          const b = await shot(bundleOf(BASE, 'base'));
          const diff = a.out.map((h, i) => (h === b.out[i] ? null : i)).filter((i) => i != null);
          if (diff.length && process.env.DIFF) { const i = diff[0], x = a.out[i], y = b.out[i]; let k = 0; while (x[k] === y[k]) k += 1; console.log('DIFF', k, x.length, y.length, '\n new', x.slice(k - 150, k + 200), '\n old', y.slice(k - 150, k + 200)); }
          ok(`8 ${label}${w2 ? ' · 새 화면' : ''} — 작업 시작·베이뷰·자동 가이드·머리띠 창의 화면 글자가 바탕과 같다(${a.out.length}장면)`, a.out.length === b.out.length && diff.length === 0, `다른 장면 ${diff.join()}`);
        }
      }
    }
  }

  console.log('12 소스');
  {
    const wc = rd('src/workChoice.js'), fbs = rd('src/firebase.js'), vc = rd('src/viewCrane.js'), ut = rd('src/utils.js');
    ok('12 isViewOnlyNow 첫 줄에 보기 판정', /export function isViewOnlyNow\(\) \{\n(\s*\/\/[^\n]*\n)*\s*if \(viewCraneNow\(\)\) return true;/.test(wc));
    ok('12 fbSetInspectorActivity 첫 줄에 보기 판정(접속 시각 한 칸만)', /export async function fbSetInspectorActivity\([^\n]*\n\s*if \(viewCraneNow\(\)\) \{[^\n]*lastActive: Date\.now\(\) \}/.test(fbs));
    ok('12 viewCrane.js 에 저장소·DB 가 없다', !!vc && !/localStorage|sessionStorage|firebase|from 'react'/.test(vc));
    const body = (s) => (s.match(/export function getEquipNumber\(\) \{[\s\S]*?\n\}/) || [''])[0];
    ok('12 getEquipNumber 본문은 그대로(보는 호기를 섞지 않는다)', !!body(ut) && !/viewCrane/.test(body(ut)) && (!BASE || body(ut) === body(rd('src/utils.js', BASE))));
    ok('12 build.sh 검사에 이 연막이 있다', /smoke_adminview576\.cjs/.test(rd('build.sh')));
    ok('12 도움말은 관리자 쪽 권에만', /👁 보기만/.test(rd('src/data/helpDataChief.js')) && !/👁 보기만/.test(rd('src/data/helpData.js')));
  }

  console.log('나1 배 양하가 다 끝났으면 «이 홀드 바로 선적»보다 «양하 끝»이 먼저');
  {
    const ent = path.join(TMP, 'scene.mjs'), out = path.join(TMP, 'scene.cjs');
    fs.writeFileSync(ent, `export * from '${ROOT}/src/work2/scene.js';`);
    execSync(`npx esbuild "${ent}" --bundle --platform=node --format=cjs --log-level=error --outfile="${out}"`, { cwd: ROOT, stdio: 'pipe' });
    const S = require(out);
    const x = { mode: 'discharge', equip: '1호기', myEquip: '1호기', api: true, restN: 0, shipDone: 534, shipAll: 534, hasLoading: true, loadNext: true, loadN: 12, tier: 'hold', tierDone: 38, tierAll: 38, otherN: 0, groupLeftN: 0, lastCns: [] };
    const sc = S.sceneOf(x), p = S.primaryOf(x, sc.id), sm = S.smallsOf(x, sc.id);
    ok('나1-1 남은 0 — 장면은 shipEnd, 큰 단추는 두 번 누름 완료 보고', sc.id === 'shipEnd' && p.kind === 'twoTap', `${sc.id} ${p.kind} ${p.text}`);
    ok('나1-2 «이 홀드 바로 선적»은 작은 단추로', sm.some((b) => b && b.id === 'loadHere' && /바로 선적/.test(b.text)) && sm[3] && sm[3].id === 'undo' && sm.length === 4, JSON.stringify(sm.map((b) => b && b.text)));
    ok('나1-3 바로 선적이 없으면 작은 단추는 종전대로', !S.smallsOf({ ...x, loadNext: false }, 'shipEnd').some((b) => b && b.id === 'loadHere'));
    ok('나1-4 배에 남았으면 종전 차례(바로 선적 장면) · 내 호기만 끝난 장면도 그대로', S.sceneOf({ ...x, restN: 30 }).id === 'loadNext' && S.sceneOf({ ...x, restN: 30, loadNext: false, mineEnd: { mine: true, others: ['2호기'] } }).id === 'mineEnd');
    ok('나1-5 새 화면이 작은 단추를 goLoadHoldHere 에 잇는다', /loadHere: \(\) =>[^\n]*goLoadHoldHere/.test(rd('src/work2/Work2Body.jsx')));
  }

  console.log('02h 보는 중 [작업 등록] · 보기에서 나온 누름 · 보는 동안의 확인 단추');
  {
    const OWNER = '김성일';
    const cnsOf = (H, w2) => (w2 ? H.all('[data-w2-cn]').map((e) => e.getAttribute('data-w2-cn')).join('+') : H.cardCns());
    const doneOf = (H, v) => Object.values((H.W.__memdb.voyages[v.key].discharge || {}).completed || {});
    const goBtn = (H, w2) => (w2 ? H.q('[data-w2-go]') : H.btn(/양하확인/));
    //  App 이 등록 뒤에 하는 일(작업 선택 · 기기 호기 · equipChanged · 다시 그리기) — AdminWorkStart 가 «보기»를 끝낸 «뒤에» 온다
    const appReg = async (H, no) => {
      await sleep(400);
      const c = { name: OWNER, ymd: YMD, mode: 'work', voyageKey: H.key, equip: `${no}호기`, shift: '', adminWork: true };
      H.W.__wc.setActiveWorkChoice(c); H.W.localStorage.setItem('tallyone_work_choice', JSON.stringify(c));
      H.W.__ut.setEquipNumber(`${no}호기`); H.W.dispatchEvent(new H.W.CustomEvent('equipChanged', { detail: `${no}호기` }));
      await H.sync(); await sleep(2200); await H.sync();
    };
    const open = async (w2, from, voy) => {
      const v = voy || kkVoy();
      const H = await openApp(cur, { [v.key]: v }, v.key, { dict: DICT, who: OWNER, equip: '', ls: w2 ? { t1_scr_work: '1' } : {} });
      H.W.location.hash = `#/voyage/${v.key}`;
      await sleep(300);   // 주소 바꿈이 내는 popstate 가 먼저 지나가게(브라우저는 바로, jsdom 은 뒤늦게 — 2단에서 새 화면은 탭을 누르자마자 덮개가 떠서 그 소식을 뒤로가기로 받는다)
      await H.tabStart();
      if (H.q('[data-owner-pick="admin"]')) await H.sel('[data-owner-pick="admin"]', 500);
      if (from === 'bay') { await H.click(H.btn(/^베이뷰 작업/), 900); if (!w2) await H.press(/자동 가이드$/, 600); }
      return { H, v };
    };
    const regAt = async (H, no) => {
      await H.click(H.all('[data-view-reg]').pop(), 500);
      await H.click(H.q(`[data-mode-switch] [data-admin-work-crane="${no}"]`), 100);
      await appReg(H, no);
    };
    const goOn = (H, w2, no) => {
      const text = H.d.body.textContent;
      const noPick = !/작업 장비\(호기\)를 선택|볼 호기를 고르세요/.test(text) && H.q('[data-w2-body]')?.getAttribute('data-w2-body') !== 'equip' && H.q('[data-w2-sheet]:not([hidden])')?.getAttribute('data-w2-sheet') !== 'equip';
      const head = w2 ? H.txt(H.q('[data-w2-head]')) : H.txt(H.q('[data-equip-btn]'));
      return { ok: H.viewNow() === '' && noPick && head.includes(`${no}호기`) && !head.includes('보기만') && !!cnsOf(H, w2), why: `view=${H.viewNow()} 호기고르기없음=${noPick} «${head.slice(0, 60)}» 카드=${cnsOf(H, w2)} 장면=${H.q('[data-w2-body]')?.getAttribute('data-w2-body') || ''}` };
    };
    for (const w2 of [false, true]) {
      const tag = w2 ? '새 화면' : '지금 화면';
      for (const from of ['bay', 'classic']) for (const no of [2, 1]) {
        const { H, v } = await open(w2, from);
        await H.crane(2, 900);
        const seen = cnsOf(H, w2);
        await regAt(H, no);
        const r = goOn(H, w2, no);
        ok(`02h-1 [${tag}] ${from === 'bay' ? '베이뷰' : '기존 방식'}에서 2호기를 보다 ${no}호기로 등록 — 곧바로 작업이 이어진다`, r.ok && (no === 2 ? cnsOf(H, w2) === seen : cnsOf(H, w2) !== seen), `${r.why} · 보던 ${seen}`);
        ok(`02h-1 [${tag}] ${from} ${no}호기 — 등록만으로 완료 쓰기 0`, doneOf(H, v).length === 0, JSON.stringify(doneOf(H, v).slice(0, 2)));
        H.close();
      }
      for (const no of [2, 1]) {
        const { H, v } = await open(w2, 'bay');
        await H.crane(2, 900);
        await H.click(goBtn(H, w2), 600);
        const sheet = H.txt(H.q('[data-mode-switch]'));
        await H.click(H.q(`[data-mode-switch] [data-admin-work-crane="${no}"]`), 100);
        await appReg(H, no);
        ok(`02h-2 [${tag}] 2호기를 보다 누른 확인 → ${no}호기 등록 — 이어서 저장하지 않는다`, /한 번 더 누르세요/.test(sheet) && doneOf(H, v).length === 0 && !!cnsOf(H, w2), `창 «${sheet.slice(0, 90)}» · 완료 ${JSON.stringify(doneOf(H, v).slice(0, 2))}`);
        await H.click(goBtn(H, w2), 800); await H.sync();
        const c = doneOf(H, v);
        ok(`02h-2 [${tag}] 다시 누르면 ${no}호기로 적힌다`, c.length > 0 && c.every((x) => x.equip === `${no}호기`), JSON.stringify(c.slice(0, 2)));
        H.close();
      }
    }
    //  보기 없이 하던 «하던 일 잇기»(5.26)는 그대로
    {
      const asked = [];
      const { H } = await open(false, 'classic');
      H.W.addEventListener('modeSwitchAsk', (e) => asked.push(e.detail.again));
      const p = H.W.__ms.askRecordSwitch('완료');
      await sleep(300);
      await H.click(H.q('[data-mode-switch] [data-admin-work-crane="1"]'), 100);
      await appReg(H, 1);
      const got = await Promise.race([p, sleep(3000).then(() => 'timeout')]);
      ok('02h-2 보기 없이 누른 것은 종전대로 이어진다(askRecordSwitch 참 · again 아님)', got === true && asked[0] === false, `${got} ${asked}`);
      H.close();
    }
    //  3 — 보는 동안 새 화면의 해치 확인
    {
      const v = kkVoy();
      Object.values(v.discharge.ediContainers).filter((c) => centerOf(c.bay) === v._bays.bayB && parseInt(c.tier, 10) >= 80).slice(-3).forEach((c) => { c.tier = '04'; });   // 데크 끝 · 홀드 남음
      for (const [cn, c] of Object.entries(v.discharge.ediContainers)) if (centerOf(c.bay) === v._bays.bayB && parseInt(c.tier, 10) >= 80) v.discharge.completed[cn] = { at: T0 - 600000, by: '남', equip: '2호기' };
      const { H } = await open(true, 'bay', v);
      await H.crane(2, 900);
      const scene = H.q('[data-w2-body]')?.getAttribute('data-w2-body'), b = H.q('[data-w2-go]');
      ok('02h-3 보는 동안 해치 확인 단추는 회색 «보기만»이고 눌리지 않는다', scene === 'deckD' && !!b && b.disabled && /w2-go-gray/.test(b.className) && /보기만/.test(H.txt(b)), `${scene} «${H.txt(b)}» ${b?.className} 잠김=${b?.disabled}`);
      H.close();
    }
  }

  console.log(`\n5.76 관리자 호기 보기 — ${n}개 중 실패 ${bad}${skipped ? ` · 안 돌림 ${skipped}` : ''}`);
  fs.rmSync(TMP, { recursive: true, force: true });
  process.exit(bad ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
