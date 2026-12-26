// 함께 쓰는 화면 열림 연막검사 — 새 화면 넷(홈·돌아오기와 찾기·X-RAY·작업)을 모두 끈 때와 켠 때, 화면을 띄워 눌러서 업로드·출력 센터·베이·통계·결과와 보낸 보고·작업 보고 창·마감 점검·컨 상세가 열리는지 본다.
//   실행 — node tools/smoke_sharedopen.cjs [저장소 자리]   · 하나라도 안 열리면 종료 코드 1.
//   Firebase 는 메모리 스텁(tools/stub_fbdb_mem.js — 실제 쓰기 없음). 자료는 tools/fixtures 의 보관 사본.
'use strict';
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
process.env.TZ = 'Asia/Seoul';
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0, bad = 0;
const ok = (name, cond, detail = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${detail ? ' — ' + String(detail).slice(0, 400) : ''}`); } };
const clone = (o) => JSON.parse(JSON.stringify(o));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'sopen_'));
const STUB = path.join(ROOT, 'tools/stub_fbdb_mem.js');
const ALIAS = `--alias:firebase/app=${STUB} --alias:firebase/database=${STUB} --alias:firebase/storage=${STUB} --alias:pdfjs-dist/build/pdf=${ROOT}/tools/stub_pdfjs.js`;

function bundle() {
  const ent = path.join(TMP, 'app.jsx'), out = path.join(TMP, 'app.js');
  fs.writeFileSync(ent, [
    `import React from "${ROOT}/node_modules/react/index.js";`,
    `import { createRoot } from "${ROOT}/node_modules/react-dom/client.js";`,
    `import VoyagePage from "${ROOT}/src/pages/VoyagePage.jsx";`,
    `import * as staff from "${ROOT}/src/staffList.js"; window.__staff = staff;`,
    `window.__go = (json, key, mode, who) => { createRoot(document.getElementById('root')).render(React.createElement(VoyagePage, { voyageKey: key, voyage: JSON.parse(json), inspector: who, inspectors: [], portMisData: {}, pilotForecast: {}, onGoHome() {}, onModeChange() {}, initModeOverride: mode })); };`,
  ].join('\n'));
  execSync(`npx esbuild "${ent}" --bundle --loader:.jsx=jsx --loader:.js=jsx --loader:.png=dataurl --loader:.json=json --loader:.webp=dataurl --jsx=automatic --external:fs --external:path --external:url ${ALIAS} --define:process.env.NODE_ENV='"development"' --log-level=error --outfile="${out}"`, { cwd: ROOT, stdio: 'pipe' });
  return fs.readFileSync(out, 'utf8');
}

const KK = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/kklc2610n_lastdeck.json'), 'utf8'));
//  마지막 일곱 대를 남긴 양하 항차 — 작업 화면에 카드가 뜬다
const LAST = ['SEKU5844409', 'KMTU9483037', 'GCXU5888197', 'SEKU1370180', 'SEKU1384558', 'BEAU2297940', 'TEMU0398517'];
function kkVoy() {
  const completed = {}; for (const [cn, r] of Object.entries(KK.discharge.completed)) if (!LAST.includes(cn)) completed[cn] = clone(r);
  return { key: KK.key, info: clone(KK.info), discharge: { ediContainers: clone(KK.discharge.ediContainers), completed }, loading: { ediContainers: {}, completed: {} } };
}
const emptyVoy = () => ({ key: KK.key, info: clone(KK.info), discharge: { ediContainers: {}, completed: {} }, loading: { ediContainers: {}, completed: {} } });

async function openApp(src, voy, { on = false, who = '연막', exec = false } = {}) {
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
  const W = dom.window, errs = [];
  W.addEventListener('error', (ev) => errs.push(ev.message));
  W.console.warn = () => {}; W.console.log = () => {};
  W.console.error = (...a) => { const s = a.map(String).join(' '); if (!/act\(/.test(s)) errs.push(s.split('\n')[0].slice(0, 200)); };
  W.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  W.scrollTo = () => {}; W.scrollBy = () => {}; W.HTMLElement.prototype.scrollIntoView = function () {};
  W.global = W; W.speechSynthesis = { speak() {}, cancel() {}, getVoices() { return []; } };
  W.alert = () => {}; W.confirm = () => true;
  W.localStorage.setItem('gm_equip_no', '1호기');
  W.localStorage.setItem('master_active_inspector_v1', who);
  if (on) for (const k of ['t1_newHome', 't1_scr_find', 't1_newXray', 't1_scr_work']) W.localStorage.setItem(k, '1');
  W.__memdb = { voyages: { [voy.key]: clone(voy) }, ship_bay_dict_v3: { KKLC: clone(KK.shipDict) } };
  W.__memlog = [];
  W.__fbShipBayDict = { KKLC: clone(KK.shipDict) };
  W.eval('(() => { const R = Date; const T = 1767000000000; class F extends R { constructor(...a) { if (a.length) super(...a); else super(T); } static now() { return T; } } window.Date = F; })();');
  try { W.eval(src); if (exec) W.__staff.setExecView({ [who]: true }); W.__go(JSON.stringify(voy), voy.key, 'discharge', who); } catch (er) { errs.push('THROW ' + er.message); }
  await sleep(350);
  const d = W.document;
  const txt = (b) => (b ? b.textContent.replace(/\s+/g, ' ').trim() : '');
  const H = { W, d, errs, txt };
  H.body = () => txt(d.body);
  H.all = (q) => [...d.querySelectorAll(q)];
  H.btn = (re) => H.all('button').find((b) => re.test(txt(b)) && !b.disabled);
  H.click = async (b, ms = 500) => { if (!b) return false; b.dispatchEvent(new W.MouseEvent('click', { bubbles: true })); await sleep(ms); return true; };
  H.press = (re, ms) => H.click(H.btn(re), ms);
  H.sel = (q, ms) => H.click(d.querySelector(q), ms);
  //  컨 상세 창(ContainerDetailModal) 만의 틀 안에 그 번호가 있는가
  H.detail = (cn) => H.all('.fixed.inset-0.z-50 > div.overflow-y-auto.max-w-md').some((x) => x.textContent.includes(cn));
  H.fixed = (re) => H.all('.fixed').some((x) => re.test(txt(x)));
  H.close = () => { try { W.close(); } catch (e) { /* 창 닫기 */ } };
  return H;
}

//  «무엇이 열렸는가» 판정 — 누른 단추 이름이 아니라 열린 화면에만 있는 것으로 본다
const inputsUnder = (H, q) => H.all(`${q} input[type="file"]`).length;
const uploadOpen = (H) => {
  const t = H.body();
  const zone = (label) => H.all('label.drop-zone').some((l) => label.test(H.txt(l)) && l.querySelector('input[type="file"]'));
  return { one: inputsUnder(H, '[data-onedrop]') === 1, edi: zone(/EDI 파일 고르기/), list: zone(/리스트 파일 고르기/), xray: zone(/X-RAY 파일 고르기/), head: /자료 올리기/.test(t) };
};
const goMore = async (H, on, key, re) => { await H.press(/더보기$/); return on ? H.sel(`[data-find-more="${key}"]`) : H.press(re); };

async function opens(src, on) {
  const tag = on ? '새 화면 넷 켬' : '새 화면 넷 끔';
  console.log(tag);
  const one = async (name, fn) => {
    const H = await openApp(src, kkVoy(), { on });
    try {
      const [cond, detail] = await fn(H);
      ok(`${tag} · ${name}`, cond && H.errs.length === 0, H.errs[0] || detail || H.body().slice(0, 200));
    } catch (e) { ok(`${tag} · ${name}`, false, e.message); }
    H.close();
  };
  await one('업로드(EDI·리스트·X-RAY 칸·한꺼번에 놓기)', async (H) => {
    if (on) await goMore(H, on, 'data'); else await H.press(/업로드$/);
    const u = uploadOpen(H);
    const where = on ? /아래 탭의 🖨️ 출력/ : /위 메뉴의 🖨️ 출력/;
    return [Object.values(u).every(Boolean) && where.test(H.body()), JSON.stringify(u)];
  });
  await one('출력 센터', async (H) => { await H.press(/출력$/, 900); return [H.fixed(/검수 자료 출력/) && H.all('.print-tile').length >= 3, `타일 ${H.all('.print-tile').length}`]; });
  await one('베이', async (H) => { await H.press(/베이$/, 900); return [/BAY 01/.test(H.body()) && /DECK/.test(H.body())]; });
  await one('통계', async (H) => { await goMore(H, on, 'stats', /📊 통계/); return [/시간대별 처리량/.test(H.body()) && /선적항\(POL\)별/.test(H.body())]; });
  await one('결과와 보낸 보고', async (H) => { await goMore(H, on, 'report', /📋 결과/); return [/검수 보고서/.test(H.body()) && /전체 CSV/.test(H.body())]; });
  await one('작업 보고 창', async (H) => { await H.press(/작업 보고$/, 900); return [H.fixed(/수동 보고/) && H.fixed(/작업 중단/)]; });
  await one('마감 점검', async (H) => { await H.press(/마감 점검$/, 900); return [H.fixed(/작업 마감 점검/)]; });
  await one('컨 상세', async (H) => {
    if (on) await goMore(H, on, 'list');
    await H.press(/^미완 ?\d+$/, 700);   // 목록은 칩을 눌러야 줄이 나온다
    //  목록 줄의 컨 번호는 조각으로 나뉘어 있을 수 있다 — 번호를 통째로 담은 가장 안쪽 것을 누른다. 자료 점검 상자의 «• 컨번호» 줄은 누르는 줄이 아니라 뺀다
    const inner = (cn) => H.all('#root *').filter((x) => !x.closest('.fixed') && x.textContent.includes(cn) && !x.textContent.includes('•') && ![...x.children].some((y) => y.textContent.includes(cn))).pop();
    const cn = Object.keys(KK.discharge.ediContainers).find(inner);
    if (!cn) return [false, '목록에 컨 번호가 없다'];
    if (H.detail(cn)) return [false, '누르기 전부터 상세가 떠 있다'];
    await H.click(inner(cn), 900);
    return [H.detail(cn), cn];
  });
}

//  작업 새 화면 안에서 여는 문 — 보고 · 더보기의 컨 상세·마감 점검·출력
async function fromWork(src) {
  console.log('작업 새 화면 안에서');
  const enter = async () => {
    const H = await openApp(src, kkVoy(), { on: true });
    await H.press(/^작업 시작$|^작업 이어서/, 700);
    await H.press(/^베이뷰 작업/, 700);
    await H.sel('[data-bayview="pick"] button.w-full.text-left', 700);
    const s = H.btn(/우현 접안/); if (s && /접안 방향/.test(H.body())) { await H.click(s); await H.press(/^맞습니다$/); }
    const keep = H.btn(/그대로$/); if (keep) await H.click(keep);
    if (!H.d.querySelector('[data-w2-body]')) { await H.click(H.all('button').find((b) => /^B[\d·]+/.test(H.txt(b)) && /남은 컨/.test(H.txt(b))), 700); const k2 = H.btn(/그대로$/); if (k2) await H.click(k2); }
    return H;
  };
  const more = async (H) => { await H.sel('[data-w2-small="more"]'); if (!H.btn(/^마감 점검$/)) await H.sel('[data-w2-status-left="alarm"]'); };
  const one = async (name, fn) => {
    const H = await enter();
    try {
      if (!H.d.querySelector('[data-w2-body]')) ok(`작업 새 화면 · ${name}`, false, '새 작업 화면에 못 들어갔다 — ' + H.body().slice(0, 200));
      else { const cond = await fn(H); ok(`작업 새 화면 · ${name}`, cond && H.errs.length === 0, H.errs[0] || H.body().slice(0, 300)); }
    } catch (e) { ok(`작업 새 화면 · ${name}`, false, e.message); }
    H.close();
  };
  await one('보고 → 작업 보고 창', async (H) => { await H.sel('[data-w2-report]', 900); return H.fixed(/수동 보고/); });
  await one('더보기 → 컨 상세', async (H) => { await more(H); const cns = Object.keys(KK.discharge.ediContainers).filter((c) => LAST.includes(c)); const before = cns.filter((c) => H.detail(c)).length; await H.press(/^컨 상세$/, 900); return before === 0 && cns.some((c) => H.detail(c)); });
  await one('더보기 → 마감 점검', async (H) => { await more(H); await H.press(/^마감 점검$/, 900); return H.fixed(/작업 마감 점검/); });
  await one('더보기 → 출력', async (H) => { await more(H); await H.press(/^출력$/, 900); return H.fixed(/검수 자료 출력/); });
}

//  지시 #29 — 자료가 없는 배의 «자료를 기다립니다» · 새 베이사전(bays 없음) 올리기
async function order29(src) {
  console.log('자료 없는 배 · 새 베이사전');
  const wait = (H) => H.all('button').find((b) => /자료를 기다립니다/.test(H.txt(b)));
  let H = await openApp(src, emptyVoy(), { on: true });
  const b = wait(H);
  await H.click(b);
  ok('«자료를 기다립니다»를 누르면 업로드 화면이 열린다', !!b && !b.disabled && Object.values(uploadOpen(H)).every(Boolean), `${b ? b.disabled : '단추 없음'} ${JSON.stringify(uploadOpen(H))}`);
  H.close();
  H = await openApp(src, emptyVoy(), { on: true, who: '연막임원', exec: true });
  const c = wait(H);
  ok('임원진은 «자료를 기다립니다»가 눌리지 않는다', !!c && c.disabled === true, c ? String(c.disabled) : '단추 없음');
  H.close();
  const ent = path.join(TMP, 'ss.js'), out = path.join(TMP, 'ss.cjs');
  fs.writeFileSync(ent, `export * from '${ROOT}/src/shipStructure.js';`);
  execSync(`npx esbuild "${ent}" --bundle --platform=node --format=cjs --loader:.js=jsx --loader:.json=json ${ALIAS} --log-level=error --outfile="${out}"`, { cwd: ROOT, stdio: 'pipe' });
  const hadWindow = 'window' in global, keep = global.window;
  global.window = { __fbShipBayDict: { KKLC: { code: 'KKLC', name: 'KKLC', bayDef: { baysSummary: [] } } } };
  try {
    const M = require(out);
    let err = '', got = null;
    try { got = M.augmentStructureWithBayDict({ bays: {}, bayKeys: [] }, '', 'KKLC'); } catch (e) { err = e.message; }
    ok('bays 없는 베이사전으로 선박 구조를 합쳐도 죽지 않는다', err === '' && !!got && got.bayDictApplied === true, err || JSON.stringify(got && got.bayDictReason));
  } finally { if (hadWindow) global.window = keep; else delete global.window; }
}

(async () => {
  const src = bundle();
  await opens(src, false);
  await opens(src, true);
  await fromWork(src);
  await order29(src);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { /* 임시 자리 */ }
  console.log(`\n함께 쓰는 화면 열림 연막 — ${n - bad}/${n} 통과`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✘ 연막이 끝까지 돌지 못했다 —', e && e.stack || e); process.exit(1); });
