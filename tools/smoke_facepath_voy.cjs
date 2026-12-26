// 신구 화면 2단 «길 잇기» 연막 — 'work'(작업 새 화면)를 켠 폰에서 옛 «기존 방식»으로 가던 길 ①~⑨ 를 하나씩 열고, 옛 화면 표식이 하나도 없는지 잰다(설계 02a 1-A · 5-3 ㉯).
//   'find'(돌아오기와 찾기)를 켠 조합과 끈 조합을 둘 다 돈다. 실행 — node tools/smoke_facepath_voy.cjs [f|o]   · f = 켠 조합만, o = 끈 조합만
//   Firebase 는 메모리 스텁(tools/stub_fbdb_mem.js — 실제 쓰기 없음). 자료는 tools/fixtures 의 보관 사본.
'use strict';
process.env.TZ = 'Asia/Seoul';
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const ONLY = process.argv[2] || '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0, bad = 0;
const ok = (name, cond, detail = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${detail ? ' — ' + String(detail).slice(0, 400) : ''}`); } };
const clone = (o) => JSON.parse(JSON.stringify(o));
const fx = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures', f), 'utf8'));
const TMP = fs.mkdtempSync(path.join(fs.existsSync('/dev/shm/hometmp') ? '/dev/shm/hometmp' : os.tmpdir(), 'fpv_'));
process.on('exit', () => { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { console.warn('임시 폴더를 못 지움', e.message); } });
const STUB = path.join(ROOT, 'tools/stub_fbdb_mem.js');
const ALIAS = `--alias:firebase/app=${STUB} --alias:firebase/database=${STUB} --alias:firebase/storage=${STUB}`;

function bundle() {
  const ent = path.join(TMP, 'ent.jsx'), out = path.join(TMP, 'out.js');
  fs.writeFileSync(ent, [
    `import React from "${ROOT}/node_modules/react/index.js";`,
    `import { createRoot } from "${ROOT}/node_modules/react-dom/client.js";`,
    `import VoyagePage from "${ROOT}/src/pages/VoyagePage.jsx";`,
    `import * as back from "${ROOT}/src/backHandler.js"; window.__back = back;`,
    `import * as goto from "${ROOT}/src/guideGoto.js"; window.__goto = goto;`,
    `import * as vc from "${ROOT}/src/viewCrane.js"; window.__vc = vc;`,
    `import * as screens from "${ROOT}/src/screenPick.js"; window.__screens = screens;`,
    `window.__spots = [];`,
    `import * as staff from "${ROOT}/src/staffList.js"; window.__staff = staff;`,
    `window.__go = (json, key, mode, who, spot) => { createRoot(document.getElementById('root')).render(React.createElement(VoyagePage, { voyageKey: key, voyage: JSON.parse(json), inspector: who, inspectors: [], portMisData: {}, pilotForecast: {}, onGoHome() {}, onModeChange() {}, initModeOverride: mode, onSpot: (s) => window.__spots.push(s.screen), resumeSpot: spot ? JSON.parse(spot) : null, onResumed() {} })); };`,
  ].join('\n'));
  execSync(`npx esbuild "${ent}" --bundle --loader:.jsx=jsx --loader:.js=jsx --loader:.png=dataurl --loader:.json=json --loader:.webp=dataurl --jsx=automatic --external:fs --external:path --external:url ${ALIAS} --alias:pdfjs-dist/build/pdf=${ROOT}/tools/stub_pdfjs.js '--define:process.env.NODE_ENV="production"' --define:import.meta.url='""' --define:import.meta.env.DEV=false --define:import.meta.env.PROD=true --define:import.meta.env.BASE_URL='"/"' --define:__APP_VERSION__='"smoke"' --log-level=error --outfile="${out}"`, { cwd: ROOT, stdio: ['ignore', 'ignore', 'pipe'] });
  return fs.readFileSync(out, 'utf8');
}

const FREEZE = `(() => { const R = Date; let T = 1767000000000; let s = 7;
  class F extends R { constructor(...a) { if (a.length) super(...a); else super(T); } static now() { return T; } }
  window.Date = F; window.__tick = (n) => { T += n; }; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })()`;
const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));

const KK = fx('kklc2610n_lastdeck.json');
//  새 항차 — 작업을 시작한 적이 없다(완료·터미널 실적·적어 둔 베이 없음). 첫 [작업 시작]이 옛 화면으로 가던 자리.
const freshVoy = () => ({ key: KK.key, info: clone(KK.info), discharge: { ediContainers: clone(KK.discharge.ediContainers), completed: {} }, loading: { ediContainers: {}, completed: {} } });
//  하던 항차 — 몇 대만 남았다(완료 목록이 있다)
const LAST = ['SEKU5844409', 'KMTU9483037', 'GCXU5888197', 'SEKU1370180', 'SEKU1384558', 'BEAU2297940', 'TEMU0398517'];
const busyVoy = () => { const v = freshVoy(); for (const [cn, r] of Object.entries(KK.discharge.completed)) if (!LAST.includes(cn)) v.discharge.completed[cn] = clone(r); return v; };
const centerOf = (bay) => { const b = parseInt(bay, 10); return b % 2 === 0 ? b : (b % 4 === 1 ? b + 1 : b - 1); };

const SRC = bundle();
async function open(findOn, voy, { who = '연막', ls = {}, spot = null, exec = null } = {}) {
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
  W.localStorage.setItem('t1_scr_work', '1');
  if (findOn) W.localStorage.setItem('t1_scr_find', '1');
  for (const [k, v] of Object.entries(ls)) W.localStorage.setItem(k, v);
  W.__memdb = { voyages: { [voy.key]: clone(voy) }, ship_bay_dict_v3: { KKLC: clone(KK.shipDict) }, activeWork: { [voy.key]: { '1호기': { discharge: { mode: 'discharge', status: 'running', startedAt: 1766980000000, equip: '1호기', by: who, inspector: who } } } } };
  W.__memlog = [];
  W.__fbShipBayDict = { KKLC: clone(KK.shipDict) };
  W.eval(FREEZE);
  try { W.eval(SRC); if (exec) W.__staff.setExecView(exec); W.__go(JSON.stringify(voy), voy.key, 'discharge', who, spot ? JSON.stringify(spot) : ''); } catch (er) { errs.push('THROW ' + er.message); }
  const d = W.document;
  const txt = (b) => (b ? b.textContent.replace(/\s+/g, ' ').trim() : '');
  const H = { W, d, errs, txt, vk: voy.key };
  H.q = (s) => d.querySelector(s);
  H.btn = (re, root = d) => [...root.querySelectorAll('button')].find((b) => re.test(txt(b)) && !b.disabled);
  H.click = async (b, ms = 450) => { if (!b) return false; W.__tick(1000); b.dispatchEvent(new W.MouseEvent('click', { bubbles: true })); await sleep(ms); return true; };
  H.until = async (fn, ms = 3000) => { const end = Math.ceil(ms / 60); let v = fn(); for (let i = 0; !v && i < end; i += 1) { await sleep(60); v = fn(); } return v; };
  H.close = () => { try { W.close(); } catch (e) { console.warn('창 닫기 실패', e.message); } };
  await sleep(500);
  return H;
}

//  ── 재는 것 ──
//  옛 «기존 방식» 화면의 표식 — 하나라도 있으면 옛 화면이 열린 것이다
const OLD = ['[data-bayview="pick"]', '[data-workstyle]', '[data-gw-group]', '[data-gw-ex]', '[data-bayview-title]', '[data-gw-card]'];
const oldMarks = (H) => [...OLD.filter((s) => H.q(s)), ...(/자동 가이드 모드 —/.test(H.d.body.textContent) ? ['자동 가이드 모드 —'] : [])];
const onNew = (H) => !!H.q('[data-bayview="view"][data-work2="1"]');
const newWork = (H, name) => ok(name, onNew(H) && oldMarks(H).length === 0, `새 화면 ${onNew(H)} · 옛 표식 ${oldMarks(H).join(' ')} · ${H.d.body.textContent.slice(0, 120)}`);
const outside = (H, name) => ok(name, !H.q('[data-bayview="view"]') && oldMarks(H).length === 0, `덮개 ${!!H.q('[data-bayview="view"]')} · 옛 표식 ${oldMarks(H).join(' ')}`);
//  [작업 시작] — 'find' 를 켠 화면은 [찾기]의 큰 단추, 끈 화면은 위 독의 탭
const startBtn = (H, findOn) => (findOn ? H.q('[data-find-start="start"], [data-find-start="resume"]') : [...H.d.querySelectorAll('button[role="tab"]')].find((b) => /작업 시작/.test(b.textContent)));
const pressStart = async (H, findOn) => { const b = await H.until(() => startBtn(H, findOn)); await H.click(b, 700); return !!b; };
const back = async (H) => { H.W.history.back(); await sleep(600); };
//  뒤로가기로 덮개를 나간다 — 저절로 열린 판(장 판)이 있으면 한 번은 판만 닫힌다
const leave = async (H) => { for (let i = 0; i < 3 && H.q('[data-bayview="view"]'); i += 1) await back(H); };
//  덮개를 나간 자리 — 'find' 를 켠 화면은 [찾기], 끈 화면은 양하·선적 목록
const home = (H, findOn) => (findOn ? !!H.q('[data-find-start]') : !!H.q('[data-voyage-tab="list"], input[placeholder]') && !H.q('[data-find-start]'));
const type = async (H, el, v) => { Object.getOwnPropertyDescriptor(H.W.HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new H.W.Event('input', { bubbles: true })); await sleep(250); };
const goto = async (H, bay) => { H.W.__goto.mirGotoRequest({ voyageKey: H.vk, mode: 'discharge', bay, quiet: true }); await sleep(1100); };
const cnOf = (H) => H.q('[data-w2-cn]')?.getAttribute('data-w2-cn') || '';
const bayOfCn = (cn) => (KK.discharge.ediContainers[cn] ? centerOf(KK.discharge.ediContainers[cn].bay) : null);
const listBtn = (H) => H.btn(/^(📋 ?)?(양하|선적)$/) || H.btn(/^미완/);
const noErr = (H, name) => ok(name, !H.errs.length, H.errs.slice(0, 3).join(' / '));

async function run(findOn) {
  const tag = findOn ? '[찾기 켬]' : '[찾기 끔]';
  console.log(`${tag} 'work' 켬 — 옛 «기존 방식»으로 가던 길`);

  //  ① 새 항차의 [작업 시작] 첫 누름
  {
    const H = await open(findOn, freshVoy());
    ok(`${tag} ① [작업 시작] 단추가 있다`, await pressStart(H, findOn));
    newWork(H, `${tag} ① 새 항차 첫 [작업 시작]이 새 화면이다(옛 표식 0)`);
    ok(`${tag} ① 덮개 뒤에도 방식 단추·예상 시간 줄을 그리지 않는다`, !H.q('[data-workstyle]') && !H.btn(/^기존 방식$/));
    //  ② 뒤로가기 뒤
    await leave(H);
    outside(H, `${tag} ② 뒤로가기 — 덮개가 닫히고 옛 화면이 아니다`);
    ok(`${tag} ② 닫힌 자리는 ${findOn ? '[찾기]' : '목록'}`, home(H, findOn), H.d.body.textContent.slice(0, 160));
    await pressStart(H, findOn);
    newWork(H, `${tag} ② 다시 [작업 시작] — 새 화면`);
    //  ② ◀ 와 장 판의 [기존 방식으로]
    await H.click(H.q('[data-w2-back]'), 900);
    outside(H, `${tag} ② ◀ — 덮개 밖`);
    await pressStart(H, findOn);
    if (!H.q('[data-w2-sheet="bay"]:not([hidden])')) await H.click(H.q('[data-w2-title]'), 600);
    const classic = H.btn(/^(배 화면으로|기존 방식으로)$/);   // 작업 쪽이 글을 [배 화면으로]로 바꿨다(설계 6-3 ㄹ)
    ok(`${tag} ② 장 판에 [배 화면으로](옛 [기존 방식으로])가 있다`, !!classic);
    await H.click(classic, 900);
    if (H.q('[data-bayview="view"]')) newWork(H, `${tag} ② [배 화면으로] — 덮개가 남으면 새 화면이어야 한다`); else outside(H, `${tag} ② [배 화면으로] — 덮개 밖, 옛 화면 아님`);
    await leave(H);
    await pressStart(H, findOn);
    //  ⑥ 「지금 여기」 화면 이름
    ok(`${tag} ⑥ 새 화면의 자리 이름은 'bayview' 다('search' 로 적지 않는다)`, H.W.__spots.at(-1) === 'bayview' && !H.W.__spots.includes('search'), H.W.__spots.join(','));
    noErr(H, `${tag} ①②⑥ 화면 오류 없음`);
    H.close();
  }
  //  ⑥ 예전에 'search' 로 적힌 자리로 돌아와도 새 화면(자리 되돌리기는 'find' 를 켠 화면에만 있다)
  if (findOn) {
    const H = await open(findOn, busyVoy(), { spot: { kind: 'go', voyageKey: KK.key, mode: 'discharge', screen: 'search' } });
    await sleep(400);
    newWork(H, `${tag} ⑥ 'search' 로 적힌 하던 자리로 돌아와도 새 화면`);
    noErr(H, `${tag} ⑥ 화면 오류 없음`);
    H.close();
  }
  //  ③ 문장 질문 — 목록의 조회창에서 «작업 시작 탭에서 답 보기»
  {
    const H = await open(findOn, busyVoy());
    if (findOn) await H.click(H.btn(/^미완/), 600);
    const box = await H.until(() => [...H.d.querySelectorAll('input[placeholder]')].find((i) => i.type !== 'file' && i.type !== 'checkbox'));
    ok(`${tag} ③ 목록에 조회창이 있다`, !!box);
    let relay = null;
    if (box) {
      await type(H, box, '오늘 날씨 어때');
      box.dispatchEvent(new H.W.KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await sleep(900);
      relay = H.btn(/작업 시작 탭에서 답 보기/);
    }
    ok(`${tag} ③ 여기서 못 내는 질문은 «작업 시작 탭에서 답 보기»가 뜬다`, !!relay, H.d.body.textContent.slice(0, 200));
    await H.click(relay, 900);
    newWork(H, `${tag} ③ 문장 질문을 넘겨도 새 화면이다`);
    await leave(H);
    outside(H, `${tag} ③ 뒤로가기 — 덮개 밖(옛 화면 아님)`);
    await pressStart(H, findOn);
    newWork(H, `${tag} ③ 다시 열어도 새 화면`);
    ok(`${tag} ③ 다시 열면 지난 질문의 답 판이 다시 뜨지 않는다`, !H.d.body.textContent.includes('오늘 날씨 어때'), H.d.body.textContent.slice(0, 200));
    noErr(H, `${tag} ③ 화면 오류 없음`);
    H.close();
  }
  //  ④ 작업 화면 밖에서 미르 [이동] — 새 화면이 «열리면서» 받는다 · ⑨ 완료한 컨
  {
    const H = await open(findOn, busyVoy());
    const bays = [...new Set(LAST.map(bayOfCn))];
    const bay = bays.at(-1);
    await goto(H, bay);
    newWork(H, `${tag} ④ 작업 화면 밖에서 [이동] — 새 화면이 열린다`);
    await H.until(() => bayOfCn(cnOf(H)) === bay);
    ok(`${tag} ④ 그 베이(${bay})의 카드가 뜬다`, bayOfCn(cnOf(H)) === bay, `${cnOf(H)} 베이 ${bayOfCn(cnOf(H))} (후보 ${bays.join(',')})`);
    await H.click(H.q('[data-w2-small="more"]'), 600);
    const done = H.q('[data-w2-done]');
    ok(`${tag} ⑨ 더보기에 [완료한 컨]`, !!done);
    await H.click(done, 900);
    outside(H, `${tag} ⑨ [완료한 컨] — 덮개가 닫히고 옛 완료 화면이 아니다`);
    ok(`${tag} ⑨ 검수 목록의 «완료» 칩이 열린다`, !!H.btn(/^완료 ?\d/) && /완료/.test(H.d.body.textContent) && !H.q('[data-find-start]'), H.d.body.textContent.slice(0, 200));
    if (findOn) { await back(H); ok(`${tag} ⑨ 목록에서 뒤로가기는 [찾기]로`, !!H.q('[data-find-start]') && !H.q('[data-bayview="view"]')); }
    await pressStart(H, findOn);
    newWork(H, `${tag} ④ 다시 [작업 시작] — 새 화면`);
    await leave(H);
    outside(H, `${tag} ④ 나가기 — 덮개 밖`);
    ok(`${tag} ④ 나간 자리는 ${findOn ? '[찾기]' : '목록'}`, home(H, findOn), H.d.body.textContent.slice(0, 160));
    noErr(H, `${tag} ④⑨ 화면 오류 없음`);
    H.close();
  }
  //  ⑤ 작업 화면 밖에서 [📖 교대 인계]
  {
    const H = await open(findOn, busyVoy());
    H.W.dispatchEvent(new H.W.CustomEvent('gm-handover-open', { detail: { voyageKey: H.vk } })); await sleep(1200);
    newWork(H, `${tag} ⑤ [교대 인계]를 밖에서 눌러도 새 화면`);
    noErr(H, `${tag} ⑤ 화면 오류 없음`);
    H.close();
  }
  //  ⑦ 관리자 호기 보기를 끝냄
  {
    const H = await open(findOn, busyVoy());
    await pressStart(H, findOn);
    H.W.__vc.setViewCrane(H.vk, '2호기'); await sleep(700);
    newWork(H, `${tag} ⑦ 호기 보기 중에도 새 화면`);
    H.W.__vc.clearViewCrane('end'); await sleep(900);
    newWork(H, `${tag} ⑦ 호기 보기를 끝내도 옛 화면으로 가지 않는다`);
    noErr(H, `${tag} ⑦ 화면 오류 없음`);
    H.close();
  }
  //  ⑧ 다른 탭을 다녀옴
  {
    const H = await open(findOn, busyVoy());
    await pressStart(H, findOn);
    await leave(H);
    const other = findOn ? H.btn(/^🚢 ?베이$/) : [...H.d.querySelectorAll('button[role="tab"]')].find((b) => /베이/.test(b.textContent));
    ok(`${tag} ⑧ 다른 탭(베이) 단추가 있다`, !!other, [...H.d.querySelectorAll('button')].slice(0, 30).map(H.txt).join('|'));
    await H.click(other, 800);
    outside(H, `${tag} ⑧ 베이 탭`);
    if (findOn) { await H.click(H.btn(/^🔎 ?찾기$/), 600); }
    await pressStart(H, findOn);
    newWork(H, `${tag} ⑧ 다녀온 뒤 [작업 시작] — 새 화면`);
    noErr(H, `${tag} ⑧ 화면 오류 없음`);
    H.close();
  }
  //  'work' 를 끄는 순간 — 열려 있던 덮개가 그대로 남는다(다시 태어나지 않는다)
  {
    const H = await open(findOn, busyVoy());
    await pressStart(H, findOn);
    const node = H.q('[data-bayview="view"]');
    H.W.__screens.setScreenOn('work', false); await sleep(900);
    ok(`${tag} 'work' 를 꺼도 하던 덮개가 남고 지금 화면이 된다`, !!node && H.q('[data-bayview="view"]') === node && !onNew(H), `같은 덮개 ${H.q('[data-bayview="view"]') === node} · 새 화면 ${onNew(H)}`);
    noErr(H, `${tag} 끄기 화면 오류 없음`);
    H.close();
  }
}

//  새 더보기 [업로드] — 임원진(조회·출력)에게는 없다
async function execUpload() {
  console.log('[임원진] 새 더보기의 [업로드]');
  for (const exec of [false, true]) {
    const H = await open(true, busyVoy(), { who: '임원연막', exec: exec ? { 임원연막: true } : null });
    await H.click(await H.until(() => H.btn(/^➕ ?더보기$/)), 700);
    const rows = [...H.d.querySelectorAll('[data-find-more]')].map((b) => b.getAttribute('data-find-more'));
    ok(exec ? '임원진 — 새 더보기에 [업로드]가 없다(다른 줄은 있다)' : '여느 검수원 — 새 더보기에 [업로드]가 있다', rows.includes('list') && rows.includes('data') === !exec, rows.join(',') || H.d.body.textContent.slice(0, 160));
    noErr(H, `[임원진] 화면 오류 없음(${exec ? '임원진' : '검수원'})`);
    H.close();
  }
}

(async () => {
  if (ONLY !== 'o') await execUpload();
  if (ONLY !== 'o') await run(true);
  if (ONLY !== 'f') await run(false);
  console.log(`\n신구 화면 길 잇기(항차 쪽) 연막 — ${n}개 중 실패 ${bad}개`);
  process.exit(bad ? 1 : 0);
})();
