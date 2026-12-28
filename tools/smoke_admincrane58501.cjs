// 5.85-01 연막검사 — 관리자(소유자)의 호기 받기·옮기기와 새 작업 화면 머리줄 👑. 실소스(머리띠·항차 화면·🛠 창)를 jsdom + 메모리 DB 에 띄운다(실 Firebase 쓰기 없음).
//   검수사 2026-12-28 «새화면 작업시에 관리자를 켤수가 없네요 승인할려면 작업에서 나가야됨» · «또하나는 장비를 변경하는데 애를 먹음».
//   실행 — node tools/smoke_admincrane58501.cjs   · W58501_BASE=<앞 판 사본> 을 주면 일반 검수원의 DB 쓰기를 앞 판과 글자까지 견준다.
'use strict';
require('./face_src.cjs');
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'), path = require('path'), os = require('os');
const { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const BASE = process.env.W58501_BASE ? path.resolve(process.env.W58501_BASE) : '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0, bad = 0, skipped = 0;
const ok = (name, cond, detail = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${detail ? ' — ' + String(detail).slice(0, 600) : ''}`); } };
const clone = (o) => JSON.parse(JSON.stringify(o));
const rd = (f) => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch (e) { return ''; } };
const TMP = fs.mkdtempSync(path.join(fs.existsSync('/dev/shm/hometmp') ? '/dev/shm/hometmp' : os.tmpdir(), 'ac585_'));
const STUB = path.join(ROOT, 'tools/stub_fbdb_mem.js');
const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
//  공용 흉내 SDK 에 없는 것만 덧댄다 — 트랜잭션 · 저장 실패 · 응답 없음 · patch 내용 남기기.
const DBSTUB = path.join(TMP, 'fbdb.js');
fs.writeFileSync(DBSTUB, [`export * from "${STUB}";`, `import { get as g0, set, update as u0 } from "${STUB}";`,
  'export async function get(r) { (global.__gets = global.__gets || []).push(r.path); if (global.__getfail && global.__getfail(r.path)) throw new Error("시간 초과 흉내"); if (global.__gethang && global.__gethang(r.path)) return new Promise(() => {}); return g0(r); }',
  'export async function update(r, p) { if (global.__updfail && global.__updfail(p)) throw new Error("PERMISSION_DENIED 흉내"); (global.__patches = global.__patches || []).push({ path: r.path, patch: JSON.parse(JSON.stringify(p)) }); return u0(r, p); }',
  'export async function runTransaction(r, fn) { if (global.__txfail && global.__txfail(r.path)) throw new Error("PERMISSION_DENIED 흉내"); const s = await g0(r); const next = fn(s.val()); if (next === undefined) return { committed: false, snapshot: s }; (global.__tx = global.__tx || []).push({ path: r.path, val: next }); await set(r, next); return { committed: true, snapshot: await g0(r) }; }',
].join('\n'));
const ALIAS = `--alias:firebase/app=${STUB} --alias:firebase/database=${DBSTUB} --alias:firebase/storage=${STUB}`;
const bundles = new Map();
function bundleOf(root, tag) {
  if (bundles.has(tag)) return bundles.get(tag);
  const ent = path.join(TMP, `${tag}.jsx`), out = path.join(TMP, `${tag}.js`);
  const has = (f) => fs.existsSync(path.join(root, f));
  fs.writeFileSync(ent, [
    `import React from "${root}/node_modules/react/index.js";`,
    `import { createRoot } from "${root}/node_modules/react-dom/client.js";`,
    `import VoyagePage from "${root}/src/pages/VoyagePage.jsx";`,
    `import Header from "${root}/src/components/Header.jsx";`,
    `import ModeSwitchSheet from "${root}/src/components/ModeSwitchSheet.jsx";`,
    `import { OwnerDoorCtx } from "${root}/src/components/OwnerOver.jsx";`,
    has('src/components/AdminCraneHost.jsx') ? `import AdminCraneHost from "${root}/src/components/AdminCraneHost.jsx"; import * as ac from "${root}/src/adminCrane.js"; window.__ac = ac;` : 'const AdminCraneHost = () => null;',
    `import * as wc from "${root}/src/workChoice.js"; window.__wc = wc;`,
    `import * as fb from "${root}/src/firebase.js"; window.__fb = fb;`,
    `import * as ut from "${root}/src/utils.js"; window.__ut = ut;`,
    `import * as ms from "${root}/src/modeSwitch.js"; window.__ms = ms;`,
    `import * as st from "${root}/src/staffList.js"; window.__st = st;`,
    `let root = null;`,
    `window.__go = (json, key, who, insp, choice, door) => { root = root || createRoot(document.getElementById('root')); const voys = JSON.parse(json), ins = JSON.parse(insp);`,
    `  root.render(React.createElement(OwnerDoorCtx.Provider, { value: door },`,
    `    React.createElement(Header, { version: 'x', inspector: who, online: true, route: { name: 'voyage', voyageKey: key, mode: 'discharge' }, voyages: voys, inspectors: ins, workChoice: choice, onChangeInspector() {}, onGoHome() {}, onLogout() {}, onOpenAux() {}, onChangeWork() {} }),`,
    `    React.createElement(VoyagePage, { key, voyageKey: key, voyage: voys[key], inspector: who, inspectors: ins, portMisData: {}, pilotForecast: {}, onGoHome() {}, onModeChange() {}, initModeOverride: 'discharge' }),`,
    `    React.createElement(ModeSwitchSheet, { voyages: voys, inspector: who, inspectors: ins }),`,
    `    React.createElement(AdminCraneHost, { voyages: voys, inspector: who, inspectors: ins }))); };`,
  ].join('\n'));
  execSync(`npx esbuild "${ent}" --bundle --loader:.jsx=jsx --loader:.js=jsx --loader:.png=dataurl --loader:.json=json --loader:.webp=dataurl --loader:.css=empty --jsx=automatic --external:fs --external:path --external:url ${ALIAS} --alias:pdfjs-dist/build/pdf=${ROOT}/tools/stub_pdfjs.js --define:process.env.NODE_ENV='"production"' --define:import.meta.env='{}' --log-level=error --outfile="${out}"`, { cwd: root, stdio: 'pipe' });
  const src = fs.readFileSync(out, 'utf8'); bundles.set(tag, src); return src;
}

const T0 = 1767000000000;
const FREEZE = `(() => { const R = Date; let T = ${T0}; class F extends R { constructor(...a) { if (a.length) super(...a); else super(T); } static now() { return T; } } window.Date = F; window.__tick = (n) => { T += n; }; })()`;
const YMD = new Date(T0 + 9 * 3600000).toISOString().slice(0, 10);
const OWNER = '김성일', OTHER = '최관식', THIRD = '박진우';
const KK = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/kklc2610n_lastdeck.json'), 'utf8'));
const KEY = KK.key;
let SK = '';
function voy(crew) {
  const info = { ...clone(KK.info), berthSide: 'starboard' };
  for (const k of Object.keys(info)) if (/Done|depart|workEnd|workOrder|craneCrew|termStat/i.test(k)) delete info[k];
  if (crew && SK) info.craneCrew = { [SK]: clone(crew) };
  const all = clone(KK.discharge.ediContainers);
  return { info, discharge: { ediContainers: all, completed: {}, termWork: {} }, loading: { ediContainers: {}, completed: {} } };
}
const person = (name, equip, x = {}) => ({ name, loggedIn: true, loginAt: T0 - 100000, assignAt: T0 - 100000, assignVoyage: KEY, assignEquip: equip, lastActive: T0 - 60000, workMode: 'work', ...x });
//  10:47 꼴 — 2호기 등록은 최관식, 최관식은 지금 1호기로 로그인. 검수사는 등록 없음.
const at1047 = () => ({ crew: { '2호기': { name: OTHER, at: T0 - 2000000 } }, insp: { [OWNER]: { name: OWNER, loggedIn: true, lastActive: T0 - 1000, workMode: 'view' }, [OTHER]: person(OTHER, '1호기') } });

async function open(src, { crew = {}, insp = {}, who = OWNER, role = 'admin', equip = '', ls = {}, door = null } = {}) {
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: `http://localhost/#/voyage/${KEY}/discharge` });
  const W = dom.window, errs = [], notices = [], alerts = [];
  W.addEventListener('error', (ev) => errs.push(ev.message));
  W.console.warn = () => {}; W.console.log = () => {}; W.console.info = () => {};
  W.console.error = (...a) => { const s = a.map(String).join(' '); if (!/act\(/.test(s)) errs.push(s.split('\n')[0].slice(0, 200)); };
  W.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  W.scrollTo = () => {}; W.scrollBy = () => {}; W.HTMLElement.prototype.scrollIntoView = function () {};
  W.global = W; W.speechSynthesis = { speak() {}, cancel() {}, getVoices() { return []; } };
  Object.defineProperty(W.navigator, 'share', { configurable: true, value: async () => {} });
  W.alert = (m) => alerts.push(String(m)); W.confirm = () => true;
  W.addEventListener('writeNotice', (e) => notices.push(String((e.detail && e.detail.message) || '')));
  if (equip) W.localStorage.setItem('gm_equip_no', equip);
  W.localStorage.setItem('master_active_inspector_v1', who);
  for (const [k, v] of Object.entries(ls)) W.localStorage.setItem(k, v);
  W.__memdb = { voyages: { [KEY]: voy(crew) }, inspectors: clone(insp), ship_bay_dict_v3: clone({ KKLC: KK.shipDict }) };
  W.__memlog = []; W.__patches = []; W.__tx = []; W.__fbShipBayDict = clone({ KKLC: KK.shipDict });
  W.eval(FREEZE);
  const H = { W, errs, notices, alerts, who };
  H.q = (s) => W.document.querySelector(s); H.all = (s) => [...W.document.querySelectorAll(s)];
  H.txt = (b) => (b ? b.textContent.replace(/\s+/g, ' ').trim() : '');
  H.cc = () => ((W.__memdb.voyages[KEY].info.craneCrew || {})[SK]) || {};
  H.me = (nm) => clone(W.__memdb.inspectors[nm] || null);
  H.writes = () => W.__memlog.filter((x) => !/activity_log|activeWork/.test(x.path)).length;
  H.shared = () => JSON.stringify([W.__memdb.voyages[KEY].info.craneCrew || null, Object.fromEntries(Object.entries(W.__memdb.inspectors).map(([k, v]) => { const o = { ...v }; delete o.lastActive; delete o.lastSeen; return [k, o]; }))]);
  H.choice = () => {
    if (role === 'worker') return { name: who, ymd: YMD, mode: 'work', voyageKey: KEY, equip: equip || '1호기', shift: '' };
    const base = { name: who, ymd: YMD, mode: 'admin', voyageKey: '', equip: '', shift: '' };
    const aw = W.__wc.adminWorkOf(who, W.__memdb.voyages);
    W.__wc.setAdminWorkReg(aw);
    return W.__wc.effectiveWorkChoice(base, aw, KEY);
  };
  H.render = () => { const c = H.choice(); W.__wc.setActiveWorkChoice(c); if (role === 'admin') W.__wc.setAdminWorkReg(W.__wc.adminWorkOf(who, W.__memdb.voyages)); W.__go(JSON.stringify(W.__memdb.voyages), KEY, who, JSON.stringify(W.__memdb.inspectors), c, door); };
  H.sync = async (ms = 300) => { H.render(); await sleep(ms); };
  H.click = async (b, ms = 350) => { if (!b) return false; W.__tick(1000); b.dispatchEvent(new W.MouseEvent('click', { bubbles: true })); await sleep(ms); return true; };
  H.sel = (s, ms) => H.click(H.q(s), ms);
  H.btn = (re) => H.all('button').find((b) => re.test(H.txt(b)) && !b.disabled);
  H.sheet = async () => { H.W.__ms.openModeSwitch('작업'); await sleep(250); };
  H.cell = (no) => H.q(`[data-admin-work-crane="${no}"]`);
  H.ask = () => H.q('[data-equip-dup]');
  H.why = (w, ms = 600) => H.sel(`[data-equip-dup-why="${w}"]`, ms);
  H.headerPick = async (no, ms = 600) => { await H.sel('[data-equip-btn]', 200); const b = H.all('button').find((x) => x.closest('.z-50') && new RegExp(`^${no}호기`).test(H.txt(x))); await H.click(b, ms); };
  H.close = () => { try { W.close(); } catch (e) { /* 창 닫기 */ } };
  try { W.eval(src); W.__wc.setActiveWorkChoice({ name: who, ymd: YMD, mode: role === 'worker' ? 'work' : 'admin', voyageKey: role === 'worker' ? KEY : '', equip: '', shift: '' }); H.render(); } catch (er) { errs.push('THROW ' + er.message); }
  await sleep(450);
  return H;
}

async function safe(name, fn) { try { await fn(); } catch (e) { ok(`${name} — 도중에 멈춤`, false, e && e.stack || e); } }

//  ── 일반 검수원 — 머리줄 호기 바꾸기 · 중복 물음 셋 · 교대 단추. 쓰는 것 전부를 그대로 돌려준다(앞 판과 견주는 재료).
async function workerScript(src) {
  const out = {};
  const run = async (label, st, fn) => {
    const H = await open(src, { who: THIRD, role: 'worker', equip: '3호기', ...st });
    H.W.__gets = [];
    await fn(H);
    const reads = clone(H.W.__gets || []).filter((p) => /^inspectors\/|craneCrew/.test(p)).sort();
    out[label] = { reads, patches: clone(H.W.__patches).filter((p) => !/activity_log|activeWork/.test(JSON.stringify(Object.keys(p.patch)) + p.path)), tx: clone(H.W.__tx), crew: clone(H.cc()), me: H.me(THIRD), other: H.me(OTHER), equip: H.W.localStorage.getItem('gm_equip_no'), errs: H.errs.slice(0, 2) };
    for (const k of ['me', 'other']) if (out[label][k]) delete out[label][k].lastActive;
    H.close();
  };
  const st = () => ({ crew: { '2호기': { name: OTHER, at: T0 - 2000000 }, '3호기': { name: THIRD, at: T0 - 1000000 } }, insp: { [THIRD]: person(THIRD, '3호기'), [OTHER]: person(OTHER, '2호기') } });
  await run('빈 호기', st(), async (H) => { await H.headerPick(4); });
  for (const why of ['relieve', 'swap', 'mistake', 'cancel']) await run(`중복-${why}`, st(), async (H) => { await H.headerPick(2); await H.why(why); });
  await run('교대 단추', st(), async (H) => { await H.sel('[data-equip-btn]', 200); await H.sel(`[data-relieve-btn="${OTHER}"]`, 300); await H.click(H.all('button').find((b) => H.txt(b) === '교대'), 600); });
  return out;
}

(async () => {
  const cur = bundleOf(ROOT, 'cur');
  { const H = await open(cur, {}); SK = H.W.__ut.crewShiftKey(undefined, T0, 0).key; H.close(); }

  console.log('[1] 🛠 창 — 남이 등록된 호기도 누르면 머리줄과 같은 물음이 뜬다');
  await safe('[1]', async () => {
    const H = await open(cur, at1047());
    await H.sheet();
    ok('1·2호기 칸이 눌린다', H.cell(1) && !H.cell(1).disabled && H.cell(2) && !H.cell(2).disabled, H.txt(H.q('[data-admin-work-start]')));
    ok('2호기 칸에 «최관식 · 지금 1호기»', /최관식/.test(H.txt(H.cell(2))) && /지금 1호기/.test(H.txt(H.cell(2))), H.txt(H.cell(2)));
    ok('1호기 칸(지금 거기 있음)에는 «지금» 을 안 붙인다', /최관식/.test(H.txt(H.cell(1))) && !/지금/.test(H.txt(H.cell(1))), H.txt(H.cell(1)));
    ok('3·4호기는 빈 칸', !/최관식/.test(H.txt(H.cell(3))) && !/최관식/.test(H.txt(H.cell(4))));
    const s0 = H.shared(), w0 = H.writes();
    await H.click(H.cell(2), 400);
    ok('누르면 물음 — 교대 · 장비 교체 · 상대가 잘못 누름 · 내가 잘못 누름(묻기 전 쓰기 0)', !!H.ask() && ['relieve', 'swap', 'mistake', 'cancel'].every((w) => H.q(`[data-equip-dup-why="${w}"]`)) && H.writes() === w0, H.txt(H.ask()));
    await H.why('cancel');
    ok('«내가 잘못 누름» — 아무것도 쓰지 않는다', !H.ask() && H.writes() === w0 && H.shared() === s0);

    //  실패 갈래 — 그새 다른 사람이 받음
    await H.click(H.cell(2), 400);
    H.W.__memdb.voyages[KEY].info.craneCrew[SK]['2호기'] = { name: THIRD, at: T0 };
    const s1 = H.shared(), w1 = H.writes();
    await H.why('relieve');
    ok('그새 다른 사람이 받음 — 쓰지 않고 까닭을 말한다', H.writes() === w1 && H.shared() === s1 && /박진우/.test(H.txt(H.q('[data-admin-work-err]'))), H.txt(H.q('[data-admin-work-start]')));
    H.W.__memdb.voyages[KEY].info.craneCrew[SK]['2호기'] = { name: OTHER, at: T0 - 2000000 };
    await H.sync();

    //  저장 실패
    H.W.__updfail = (p) => Object.keys(p).some((k) => /craneCrew/.test(k));
    const s2 = H.shared();
    await H.click(H.cell(2), 400); await H.why('relieve');
    ok('저장 실패 — 등록·명단·기기 호기 그대로, 빨간 안내', H.shared() === s2 && !H.W.localStorage.getItem('gm_equip_no') && /못/.test(H.txt(H.q('[data-admin-work-err]'))), H.txt(H.q('[data-admin-work-err]')));
    H.W.__updfail = null;

    //  되읽기 불일치 — 쓰기는 성공이라는데 서버에 없다
    H.W.__updDrop = () => true;
    await H.click(H.cell(2), 400); await H.why('relieve');
    ok('되읽기 불일치 — «확인되지 않» 안내, 성공 글 없음', H.shared() === s2 && /확인되지 않/.test(H.txt(H.q('[data-admin-work-err]'))) && !H.q('[data-admin-work-done]'), H.txt(H.q('[data-admin-work-start]')));
    H.W.__updDrop = null;
    ok('화면 오류 없음', H.errs.length === 0, H.errs.slice(0, 3).join(' | '));
    H.close();
  });

  console.log('[1-b] 시간 초과');
  await safe('[1-b]', async () => {
    const H = await open(cur, at1047());
    await H.sheet();
    const s0 = H.shared(), w0 = H.writes();
    await H.click(H.cell(2), 400);
    H.W.__gethang = (p) => /craneCrew|^inspectors\//.test(p);
    await H.why('relieve', 12800);
    ok('서버를 못 읽고 12초 — 쓰지 않고 알린다', H.writes() === w0 && H.shared() === s0 && /서버 확인을 못 받/.test(H.txt(H.q('[data-admin-work-err]'))), H.txt(H.q('[data-admin-work-start]')));
    H.close();
  });

  console.log('[2] 받으면 바로 작업자 — 앞사람이 지금 일하는 다른 자리는 그대로');
  for (const why of ['relieve', 'swap', 'mistake']) await safe(`[2 ${why}]`, async () => {
    const H = await open(cur, at1047());
    await H.sheet();
    const other0 = H.me(OTHER);
    await H.click(H.cell(2), 400); await H.why(why, 700);
    ok(`[${why}] 2호기 등록이 검수사`, (H.cc()['2호기'] || {}).name === OWNER, JSON.stringify(H.cc()));
    ok(`[${why}] 최관식 1호기 명단 줄은 글자 그대로`, JSON.stringify(H.me(OTHER)) === JSON.stringify(other0), JSON.stringify(H.me(OTHER)));
    ok(`[${why}] 검수사 명단 2호기 · 기기 호기 2호기 · 작업 선박 2호기`, (H.me(OWNER) || {}).assignEquip === '2호기' && H.W.localStorage.getItem('gm_equip_no') === '2호기' && (H.W.__wc.adminWorkOf(OWNER, H.W.__memdb.voyages) || {}).equip === '2호기', JSON.stringify(H.me(OWNER)));
    await H.sync(600);
    ok(`[${why}] 🛠 창이 닫히고 작업 기록 문이 열린다(하던 일 이음)`, !H.q('[data-mode-switch]') && H.W.__wc.canRecordWorkNow(), H.txt(H.q('[data-mode-switch]')));
    H.close();
  });
  await safe('[2 지금 거기 있는 사람]', async () => {
    const H = await open(cur, at1047());
    await H.sheet();
    await H.click(H.cell(1), 400); await H.why('relieve', 700);
    const o = H.me(OTHER);
    ok('지금 1호기에 있는 사람에게서 1호기를 받으면 머리줄 교대와 같다(호기 비움 · 알림 표시)', o.assignEquip === '' && o.relievedBy === OWNER && o.relievedEquip === '1호기' && (H.cc()['1호기'] || {}).name === OWNER, JSON.stringify(o));
    H.close();
  });

  console.log('[3] 작업자이면서 관리자가 호기를 바꾸면 조 등록도 옮긴다');
  const reg3 = () => ({ crew: { '2호기': { name: OTHER, at: T0 - 2000000 }, '3호기': { name: OWNER, at: T0 - 500000 } }, insp: { [OWNER]: person(OWNER, '3호기'), [OTHER]: person(OTHER, '1호기') }, equip: '3호기' });
  const live = (H) => Object.entries(H.cc()).filter(([, v]) => v.name === OWNER && !v.leftAt).map(([k]) => k).join(',');
  await safe('[3 머리줄]', async () => {
    const H = await open(cur, reg3());
    const s0 = H.shared();
    await H.headerPick(2, 400);
    ok('머리줄 — 남이 등록한 2호기는 묻는다(묻기 전 쓰기 0 · 기기 호기 그대로)', !!H.ask() && H.shared() === s0 && H.W.localStorage.getItem('gm_equip_no') === '3호기', H.txt(H.ask()));
    await H.why('cancel');
    ok('머리줄 — 그대로 둠이면 아무것도 안 바뀐다', H.shared() === s0 && H.W.localStorage.getItem('gm_equip_no') === '3호기');
    await H.headerPick(2, 400); await H.why('swap', 700);
    ok('머리줄 2호기 받음 — 3호기 헛등록 없음(떠남 표시)', live(H) === '2호기' && (H.cc()['3호기'] || {}).leftAs === 'admin', JSON.stringify(H.cc()));
    await H.sync();
    await H.headerPick(4, 700);
    ok('머리줄 빈 4호기 — 조 등록이 4호기로 옮겨 감', live(H) === '4호기' && H.W.localStorage.getItem('gm_equip_no') === '4호기', JSON.stringify(H.cc()));
    ok('화면 오류 없음', H.errs.length === 0, H.errs.slice(0, 3).join(' | '));
    H.close();
  });
  await safe('[3 실패·두 번]', async () => {
    const H = await open(cur, reg3());
    const s0 = H.shared();
    H.W.__txfail = () => true;
    await H.headerPick(4, 600);
    ok('옮기기 저장 실패 — 옛 등록·기기 호기 그대로, 띠로 알림', H.shared() === s0 && H.W.localStorage.getItem('gm_equip_no') === '3호기' && H.notices.some((m) => /못/.test(m)), H.notices.join(' | '));
    H.W.__txfail = null;
    const a = H.W.__ac && H.W.__ac.adminCranePick(KEY, '4호기'), b = H.W.__ac && H.W.__ac.adminCranePick(KEY, '1호기');
    const r = await Promise.all([a, b]);
    ok('두 번 누름 — 먼저 것 하나만 옮긴다', r[0] === true && r[1] === false && H.W.__tx.filter((x) => /craneCrew\/[^/]+\/(1|4)호기$/.test(x.path) && !x.val.leftAt).length === 1 && live(H) === '4호기', JSON.stringify([r, H.cc()]));
    H.W.__memdb.voyages[KEY].info.craneCrew[SK]['1호기'] = { name: THIRD, at: T0 };
    const s1 = H.shared();
    const got = await H.W.__fb.fbClaimCraneAsAdmin(KEY, SK, 1, OWNER, []).then(() => 'ok', (e) => e.message);
    ok('그새 다른 사람이 받은 빈 호기 — 트랜잭션이 거절(덮지 않음)', /박진우/.test(got) && H.shared() === s1, got);
    H.close();
  });
  await safe('[3 교대 단추]', async () => {
    const st = reg3(); st.insp[OTHER] = person(OTHER, '2호기');
    const H = await open(cur, st);
    await H.sel('[data-equip-btn]', 200); await H.sel(`[data-relieve-btn="${OTHER}"]`, 300); await H.click(H.all('button').find((b) => H.txt(b) === '교대'), 700);
    ok('머리줄 «교대» 단추로 받아도 3호기 헛등록 없음', live(H) === '2호기', JSON.stringify(H.cc()));
    H.close();
  });
  for (const w2 of [true, false]) await safe(`[3 ${w2 ? '새' : '옛'} 작업 화면]`, async () => {
    const tag = w2 ? '새' : '옛';
    const H = await open(cur, { ...reg3(), ls: w2 ? { t1_scr_work: '1' } : {} });
    await H.click(H.all('button[role="tab"]').find((b) => /작업 시작/.test(b.textContent)), 500);
    if (w2) await H.click(H.btn(/^베이뷰 작업/), 900);
    if (w2) {
      await H.sel('[data-w2-title]', 400);
      await H.click(H.btn(/^3호기 바꾸기|^호기 바꾸기/), 400);
      await H.sel('[data-w2-equip="4호기"]', 800);
    } else {
      //  옛 작업 화면(기존 방식) — 자동 가이드의 설정 줄 [N호기] → 호기 고르는 판
      await H.click(H.btn(/자동 가이드$/), 800);
      await H.click(H.all('button').find((b) => /^3호기$/.test(H.txt(b)) && !b.closest('header')), 500);
      await H.click(H.all('button').find((b) => /^🏗 4호기$/.test(H.txt(b))), 800);
    }
    ok(`[${tag} 작업 화면] 4호기를 고르면 조 등록이 옮겨 간다`, live(H) === '4호기', `${JSON.stringify(H.cc())} ${H.all('button').map((b) => H.txt(b)).filter(Boolean).slice(0, 60).join(' | ')}`);
    H.close();
  });
  await safe('[3 떠난 칸을 일반 검수원이 이어받음]', async () => {
    const H = await open(cur, { who: THIRD, role: 'worker', equip: '1호기', crew: { '3호기': { name: OWNER, at: T0 - 500000, leftAt: T0 - 100000, leftAs: 'admin' } }, insp: { [THIRD]: person(THIRD, '1호기'), [OTHER]: person(OTHER, '3호기') } });
    await H.headerPick(3, 400); await H.why('relieve', 700);
    ok('관리자가 떠난 칸은 빈 칸 — «방금 김성일 님이» 로 막히지 않는다', (H.cc()['3호기'] || {}).name === THIRD, JSON.stringify([H.cc(), H.notices]));
    H.close();
  });

  console.log('[3-b] 돌려보냄 1 — 보기만 중 받기 · 다른 배 · 임자 확인 · 되읽기 · 일반 검수원 읽기');
  await safe('[3-b 보기 중]', async () => {
    const H = await open(cur, at1047());
    H.W.__wc.lookCrane(KEY, '2호기'); await H.sync();
    await H.sheet();
    await H.click(H.cell(2), 400); await H.why('relieve', 700);
    ok('보기만 중 [작업 등록] → 2호기 → 교대가 된다', (H.cc()['2호기'] || {}).name === OWNER && (H.me(OWNER) || {}).assignEquip === '2호기', `${H.txt(H.q('[data-admin-work-err]'))} ${JSON.stringify(H.cc())}`);
    await H.sync(500);
    ok('받은 뒤 보기가 끝나고 작업 기록 문이 열린다 · 기기 호기 2호기', H.W.__wc.canRecordWorkNow() && H.W.localStorage.getItem('gm_equip_no') === '2호기', H.W.localStorage.getItem('gm_equip_no'));
    H.close();
  });
  for (const label of ['조회만', '임원진']) await safe(`[3-b ${label}]`, async () => {
    const H = await open(cur, at1047());
    const exec = label === '임원진', me = exec ? '임원흉내' : OWNER;
    if (exec) H.W.__st.setExecView({ [me]: true });
    const s0 = H.shared(), w0 = H.writes();
    H.W.__wc.setActiveWorkChoice({ name: me, ymd: YMD, mode: exec ? 'work' : 'view', voyageKey: exec ? KEY : '', equip: '', shift: '' });
    const got = await H.W.__fb.fbRelieveCrane(KEY, SK, '2호기', OTHER, me, 'relieve', { asAdmin: true, reg: OTHER }).then(() => 'ok', (e) => e.message);
    ok(`${label}은 받기가 막힌다(쓰기 0)`, got !== 'ok' && H.writes() === w0 && H.shared() === s0, got);
    H.close();
  });
  await safe('[3-b 다른 배]', async () => {
    const OV = 'OTHER_1N';
    for (const [label, act] of [['받기', async (H) => { await H.headerPick(2, 400); await H.why('relieve', 700); }], ['빈 호기', async (H) => { await H.headerPick(4, 700); }], ['교대 단추', async (H) => { await H.sel('[data-equip-btn]', 200); await H.sel(`[data-relieve-btn="${OTHER}"]`, 300); await H.click(H.all('button').find((b) => H.txt(b) === '교대'), 700); }]]) {
      const st = reg3(); if (label === '교대 단추') st.insp[OTHER] = person(OTHER, '2호기');
      const H = await open(cur, st);
      H.W.__memdb.voyages[OV] = { info: { vsl: 'OTHR', craneCrew: { [SK]: { '1호기': { name: OWNER, at: T0 - 900000 } } } } };
      await H.sync();
      await act(H);
      const o = H.W.__memdb.voyages[OV].info.craneCrew[SK]['1호기'];
      ok(`[${label}] 다른 배의 내 옛 등록에 떠난 표시`, o.leftAs === 'admin' && o.leftAt > 0, JSON.stringify([o, H.cc(), H.notices]));
      H.close();
    }
  });
  await safe('[3-b 임자 확인]', async () => {
    const H = await open(cur, at1047());
    const d = () => ({ voyages: H.W.__memdb.voyages, inspectors: H.W.__memdb.inspectors });
    H.W.__memdb.voyages[KEY].info.craneCrew[SK]['2호기'] = { name: THIRD, at: T0 };
    const w0 = H.writes();
    //  물을 때 임자는 최관식(reg 도 최관식) — 누르는 사이 박진우가 로그인으로 쥐었다
    H.W.__memdb.voyages[KEY].info.craneCrew[SK]['2호기'] = { name: OTHER, at: T0 - 2000000 };
    H.W.__memdb.inspectors[THIRD] = person(THIRD, '2호기');
    const got = await H.W.__ac.takeCraneAsAdmin({ voyageKey: KEY, shiftKey: SK, equip: '2호기', me: OWNER, holder: { name: OTHER, reg: OTHER, now: '1호기' }, why: 'relieve', ...d() }).then(() => 'ok', (e) => e.message);
    ok('물은 뒤 로그인 임자가 바뀌면 쓰지 않는다(takeCraneAsAdmin)', /그 사이/.test(got) && H.writes() === w0, got);
    H.close();
  });
  for (const [label, times] of [['한 번', 1], ['두 번', 2]]) await safe(`[3-b 되읽기 ${label}]`, async () => {
    const H = await open(cur, at1047());
    await H.sheet();
    await H.click(H.cell(2), 400);
    let left = times;
    H.W.__getfail = (p) => /craneCrew\/[^/]+\/2호기$/.test(p) && (H.W.__patches || []).some((x) => JSON.stringify(x.patch).includes('craneCrew')) && left-- > 0;
    await H.why('relieve', 900);
    const msg = H.txt(H.q('[data-admin-work-err]'));
    if (times === 1) ok('되읽기 한 번 실패 — 다시 읽고 성공', !msg && (H.me(OWNER) || {}).assignEquip === '2호기' && H.W.localStorage.getItem('gm_equip_no') === '2호기', msg);
    else ok('되읽기 두 번 실패 — «저장됐는지 확인하지 못했습니다», «못 했습니다» 라 하지 않는다', /저장됐는지 확인하지 못했습니다/.test(msg) && !/등록하지 못했습니다|바꾸지 못했습니다/.test(msg), msg);
    H.close();
  });
  await safe('[3-b 물음 제목]', async () => {
    const H = await open(cur, at1047());
    await H.sheet();
    await H.click(H.cell(2), 400);
    ok('상대가 다른 호기 — 제목 «2호기에는 최관식 님이 등록돼 있습니다»', H.txt(H.q('[data-equip-dup-title]')) === `2호기에는 ${OTHER} 님이 등록돼 있습니다.`, H.txt(H.q('[data-equip-dup-title]')));
    await H.why('cancel'); await H.click(H.cell(1), 400);
    ok('상대가 그 호기 — 제목은 종전 글자', H.txt(H.q('[data-equip-dup-title]')) === `1호기는 지금 ${OTHER} 님이 쓰고 있습니다.`, H.txt(H.q('[data-equip-dup-title]')));
    H.close();
  });
  await safe('[3-c 떠난 칸은 호기 교체가 아니다]', async () => {
    const H = await open(cur, {});
    const U = H.W.__ut, at = T0 - 3600000;
    const done = (eq, k, from) => Object.fromEntries(Array.from({ length: k }, (_, i) => [`ZZ${eq}${String(from + i).padStart(8, '0')}`, { at: T0 - 1000000 + i * 1000, by: `p${eq}`, equip: `${eq}호기` }]));
    const mk = (crew, completed) => ({ info: { vsl: 'KKLC', craneCrew: { [SK]: crew } }, discharge: { completed, ediContainers: {} }, loading: { completed: {}, ediContainers: {} } });
    const rows = (v, w = []) => U.craneBoardOf(v, w, null, T0).map((c) => `${c.no}:${c.done}`).join(',');
    const left = (t) => ({ name: OWNER, at, leftAt: t, leftAs: 'admin' });
    const v1 = mk({ '3호기': left(at + 1000), '2호기': { name: OWNER, at: at + 1000 } }, { ...done(1, 10, 0), ...done(2, 8, 100), ...done(3, 12, 200) });
    ok('3호기 등록 뒤 2호기 · 다른 사람이 3호기 12대 — 1·2·3호기 10·8·12대', rows(v1) === '1:10,2:8,3:12' && U.craneSwapsOf(v1.info).length === 0, `${rows(v1)} ${JSON.stringify(U.craneSwapsOf(v1.info))}`);
    const v2 = mk({ '2호기': left(at + 1000), '3호기': { name: OWNER, at: at + 1000 } }, { ...done(2, 5, 0), ...done(3, 7, 100) });
    const w = [{ name: THIRD, equip: '2호기' }];
    const f = U.bayViewFollowOf(v2, '2호기', null, '', T0);
    ok('2→3호기 뒤 다른 사람이 로그인만으로 2호기 — 줄이 안 합쳐지고 따라가기는 2호기', rows(v2, w) === '2:5,3:7' && U.craneNoAfterSwap(v2.info, 2, T0) === 2 && (!f || f.no !== 3), `${rows(v2, w)} ${U.craneNoAfterSwap(v2.info, 2, T0)} ${JSON.stringify(f && f.no)}`);
    const v3 = mk({ '3호기': { name: THIRD, at }, '1호기': { name: THIRD, at: at + 1000 } }, { ...done(3, 4, 0), ...done(1, 2, 100) });
    ok('진짜 장비 교체(떠난 표시 없음)는 종전대로 합친다', U.craneSwapsOf(v3.info).length === 1 && U.craneNoAfterSwap(v3.info, 3, T0) === 1 && rows(v3) === '1:6', `${rows(v3)} ${JSON.stringify(U.craneSwapsOf(v3.info))}`);
    H.close();
  });

  console.log('[4] 호기를 사람이 바꾸는 길은 모두 한 문을 지난다(소스)');
  for (const [f, k] of [['src/components/Header.jsx', 1], ['src/work/useBayView.js', 1], ['src/work/useGuide.js', 1], ['src/old/BayOld.jsx', 1], ['src/components/WorkReportModal.jsx', 2], ]) {
    const c = (rd(f).match(/adminCranePick\(/g) || []).length;
    ok(`${f} — adminCranePick ${k}곳`, c >= k, c);
  }
  ok('완료 직전 «호기 바꿀까요 — 예»(craneAsk)도 같은 문 — registerCranePick 으로 받는다', /_pick \? _pick\(voyageKey, n\)/.test(rd('src/craneAsk.js')) && /registerCranePick\(adminCranePick\)/.test(rd('src/adminCrane.js')));
  ok('App — AdminCraneHost 를 세운다', /<AdminCraneHost voyages=\{voyages\} inspector=\{inspector\} inspectors=\{inspectorsView\}/.test(rd('src/App.jsx')));
  ok('물음 글·단추는 한 벌(CraneDupAsk) — 머리줄과 🛠 창이 같이 쓴다', /<CraneDupAsk /.test(rd('src/components/Header.jsx')) && /<CraneDupAsk /.test(rd('src/components/AdminWorkStart.jsx')) && !/data-equip-dup-why/.test(rd('src/components/Header.jsx')));

  console.log('[5] 새 작업 화면 머리줄의 👑');
  await safe('[5]', async () => {
    const opened = [];
    for (const [label, door] of [['요청 0건', { n: 0, err: '' }], ['요청 3건', { n: 3, err: '' }], ['«!»', { n: 0, err: '읽기 실패' }]]) {
      const H = await open(cur, { ...reg3(), ls: { t1_scr_work: '1' }, door: { ...door, open: () => opened.push(label) } });
      await H.click(H.all('button[role="tab"]').find((b) => /작업 시작/.test(b.textContent)), 500);
      await H.click(H.btn(/^베이뷰 작업/), 900);
      const chip = () => H.all('[data-w2-head] [data-owner-door="w2head"]');
      ok(`[${label}] 머리줄에 👑 하나`, chip().length === 1, H.txt(H.q('[data-w2-head]')));
      if (label === '요청 3건') ok('숫자 3', !!H.q('[data-w2-head] [data-owner-door-n="3"]'));
      if (label === '«!»') ok('«!»', !!H.q('[data-w2-head] [data-owner-door-err]'));
      const before = H.txt(H.q('[data-w2-title]'));
      await H.click(chip()[0], 300);
      ok(`[${label}] 한 번 눌러 열고 작업 화면은 그대로`, opened.includes(label) && H.txt(H.q('[data-w2-title]')) === before && !!H.q('[data-bayview]'));
      H.close();
    }
    const H = await open(cur, { who: THIRD, role: 'worker', equip: '3호기', insp: { [THIRD]: person(THIRD, '3호기') }, ls: { t1_scr_work: '1' } });
    await H.click(H.all('button[role="tab"]').find((b) => /작업 시작/.test(b.textContent)), 500);
    await H.click(H.btn(/^베이뷰 작업/), 900);
    const head = H.q('[data-w2-head]');
    ok('소유자가 아니면 머리줄에 👑 없음 · class 그대로', !!head && !head.querySelector('[data-owner-door]') && head.className === 'w2-head' && head.children.length === 5, head && head.outerHTML.slice(0, 200));
    if (BASE) {
      const B = await open(bundleOf(BASE, 'base'), { who: THIRD, role: 'worker', equip: '3호기', insp: { [THIRD]: person(THIRD, '3호기') }, ls: { t1_scr_work: '1' } });
      await B.click(B.all('button[role="tab"]').find((b) => /작업 시작/.test(b.textContent)), 500);
      await B.click(B.btn(/^베이뷰 작업/), 900);
      ok('앞 판 머리줄과 글자까지 같다', !!head && head.outerHTML === (B.q('[data-w2-head]') || {}).outerHTML);
      B.close();
    }
    H.close();
  });

  console.log('[6] 일반 검수원의 DB 쓰기');
  await safe('[6]', async () => {
    const got = await workerScript(cur);
    const keys = (x) => (x.patches.flatMap((p) => Object.keys(p.patch).map((k) => (p.path ? p.path + '/' : '') + k)).map((k) => k.replace(SK, 'SK').replace(KEY, 'V').replace(/\d{13}/, 'MS')).sort());
    const rel = ['inspectors/박진우/assignAt', 'inspectors/박진우/assignEquip', 'inspectors/박진우/assignVoyage', 'inspectors/최관식/assignEquip', 'inspectors/최관식/relievedAt', 'inspectors/최관식/relievedBy', 'inspectors/최관식/relievedEquip', 'inspectors/최관식/relievedVoyage', 'inspectors/최관식/relievedWhy', 'inspectors/최관식/workEquip', 'voyages/V/info/craneCrew/SK/2호기'].sort();
    ok('빈 호기 고르기 — 조 등록·명단 쓰기 0', keys(got['빈 호기']).length === 0 && got['빈 호기'].tx.length === 0 && got['빈 호기'].equip === '4호기', JSON.stringify(got['빈 호기']));
    for (const k of ['중복-relieve', '중복-swap', '중복-mistake', '교대 단추']) ok(`${k} — 앞 판과 같은 열한 칸`, JSON.stringify(keys(got[k])) === JSON.stringify(rel) && got[k].tx.length === 0, JSON.stringify(keys(got[k])));
    ok('중복-cancel — 쓰기 0', keys(got['중복-cancel']).length === 0 && got['중복-cancel'].tx.length === 0);
    for (const k of Object.keys(got)) ok(`${k} — 일반 검수원은 앞사람 명단을 새로 읽지 않는다`, !got[k].reads.some((p) => p.startsWith('inspectors/')), JSON.stringify(got[k].reads));
    if (BASE) {
      const old = await workerScript(bundleOf(BASE, 'base'));
      for (const k of Object.keys(got)) ok(`앞 판과 값까지 같다 — ${k}`, JSON.stringify(got[k]) === JSON.stringify(old[k]), `${JSON.stringify(old[k]).slice(0, 250)}\n → ${JSON.stringify(got[k]).slice(0, 250)}`);
    } else { skipped += 1; console.log('  – 안 돌림: 앞 판과 견주기(W58501_BASE 없음)'); }
  });

  console.log(`\n5.85-01 관리자 호기·👑 연막검사 — ${n}개 중 실패 ${bad} · 안 돌림 ${skipped}`);
  process.exit(bad ? 1 : 0);
})();
