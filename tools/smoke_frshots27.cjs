// FR 사진 세 칸 연막검사 — 칸 셋·옛 한 장·옛 판 폰 덮어쓰기·두 폰·칸 바꾸기·BB 되돌리기·관리자·보관 복원·사진 0장에도 확인/BB 등록/작업 보고/마감이 되는 것을 실소스로 본다. 재료는 가짜 번호다
'use strict';
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'), path = require('path'), os = require('os');
const { execSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.cwd());
let bad = 0, n = 0;
const ok = (m, c, d = '') => { n++; console.log(`  ${c ? '✔' : '✘'} ${m}${c ? '' : ' — ' + String(d).slice(0, 500)}`); if (!c) bad++; };
const clone = (o) => JSON.parse(JSON.stringify(o));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const { JSDOM } = require('jsdom');
const dom = new JSDOM('<!doctype html><div id="r"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
for (const k of ['window', 'document', 'localStorage', 'sessionStorage', 'CustomEvent', 'Event', 'HTMLElement', 'Node', 'FileReader', 'MutationObserver', 'File', 'Blob']) { try { global[k] = k === 'window' ? dom.window : dom.window[k]; } catch (e) { /* 읽기 전용 */ } }
try { Object.defineProperty(global, 'navigator', { value: dom.window.navigator, configurable: true }); } catch (e) { /* 있는 그대로 */ }
global.IS_REACT_ACT_ENVIRONMENT = true; global.alert = dom.window.alert = () => {};
//  사진 줄이기 — jsdom 에는 그림이 없어 읽기·그리기만 흉내 낸다(파일 글이 그대로 저장 글의 꼬리가 된다)
let drawn = '';
global.Image = dom.window.Image = class { set src(v) { this.width = 100; this.height = 80; drawn = v; setTimeout(() => this.onload && this.onload(), 1); } };
dom.window.URL.createObjectURL = () => 'blob:x'; dom.window.URL.revokeObjectURL = () => {}; global.URL.createObjectURL = () => 'blob:x'; global.URL.revokeObjectURL = () => {};
dom.window.HTMLCanvasElement.prototype.getContext = () => ({ drawImage() {}, fillRect() {} });
dom.window.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/jpeg;base64,' + 'A'.repeat(8);
dom.window.HTMLCanvasElement.prototype.toBlob = function (cb) { cb(new dom.window.Blob(['x'], { type: 'image/jpeg' })); };

const FF = 'TSTU2000011', A = 'TSTU1000011', B = 'TSTU1000012';
const row = (cn, fe, bay) => ({ cn, fe, iso: '42P1', op: 'YTF', pol: 'KRPTK', pod: 'CNYNT', bay, row: '02', tier: '82', sl: fe === 'F' ? 'S11111' : '' });
const ROWS = [row(FF, 'F', '18'), row(A, 'E', '20'), row(B, 'E', '22')];
const VK = 'TSTV_9999E';
const base = () => ({ info: { vsl: 'TSTV', voy: '9999E', voy_d: '9999E', voy_l: '9998W' },
  loading: { records: Object.fromEntries(ROWS.map((c) => [c.cn, { ...c }])), ediContainers: Object.fromEntries(ROWS.map((c) => [c.cn, { ...c, _mode: 'loading' }])) } });
const JPG = (t) => `data:image/jpeg;base64,${t}`;

(async () => {
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'frshots_')), stub = './tools/stub_fbdb_mem.js';
  const alias = `--alias:firebase/app=${stub} --alias:firebase/database=${stub} --alias:firebase/storage=${stub}`;
  const e1 = path.join(TMP, 'p.jsx'), o1 = path.join(TMP, 'p.cjs');
  fs.writeFileSync(e1, `export * as BB from "${ROOT}/src/bbCargo.js"; export * as U from "${ROOT}/src/utils.js"; export * as F from "${ROOT}/src/firebase.js"; export * as M from "${ROOT}/src/mir.js";
export { saveWorkChoice, setActiveWorkChoice } from "${ROOT}/src/workChoice.js";
export { default as Box, FrPhotoHost } from "${ROOT}/src/components/BbFrBox.jsx"; export { default as Closing } from "${ROOT}/src/components/WorkClosingChecklist.jsx";
import React from "react"; import { createRoot } from "react-dom/client"; import { act } from "react-dom/test-utils"; export { React, createRoot, act };`);
  execSync(`npx esbuild "${e1}" --bundle --platform=node --format=cjs --main-fields=module,main --loader:.js=jsx --loader:.png=dataurl --loader:.webp=dataurl --jsx=automatic ${alias} --outfile="${o1}" --log-level=error`, { cwd: ROOT, stdio: 'pipe', env: { ...process.env, NODE_PATH: path.join(ROOT, 'node_modules') } });
  const { BB, U, F, M, saveWorkChoice, setActiveWorkChoice, Box, FrPhotoHost, Closing, React, createRoot, act } = require(o1);
  const choose = (mode, name = '홍길동') => { const c = { name, mode, voyageKey: VK }; saveWorkChoice(c); setActiveWorkChoice(c); };
  choose('work');
  const put = (v = base()) => { global.__memdb = { voyages: { [VK]: clone(v) } }; };
  const db = () => global.__memdb.voyages[VK].loading;
  const see = () => { let g = null; F.fbSubscribeVoyages((all) => { g = all[VK]; })(); return g; };
  const line = (cn) => BB.bbLive(BB.frRowOf(see().loading, cn), see().loading);
  const shots = (cn) => BB.frShotViewsOf(see().loading).get(cn) || { extra: [] };
  const save = (cn, slot, tag, kind = 'fr') => F.fbSaveFrPhoto(VK, 'loading', [].concat(cn), JPG(tag), '홍길동', kind, slot);
  const missing = (cn) => U.isFrPhotoMissing(line(cn));
  const data = (ts) => global.__memdb.photos[VK][ts].data;

  console.log('[1] 칸 셋');
  put();
  ok('사진 0장 — 필요 · «3장 중 0장»', missing(FF) && /^3장 중 0장/.test(BB.frCountText(line(FF).fr_shots)));
  const g = await save(FF, 'gang', 'G'), s = await save(FF, 'side', 'S');
  ok('두 장 — «3장 중 2장 · 후면 없음» · 아직 필요', BB.frCountText(line(FF).fr_shots) === '3장 중 2장 · 후면 없음' && missing(FF), BB.frCountText(line(FF).fr_shots));
  const r = await save(FF, 'rear', 'R');
  ok('세 장 — 알림이 사라지고 칸마다 제 사진', !missing(FF) && shots(FF).gang.ts === g && shots(FF).side.ts === s && shots(FF).rear.ts === r && data(g) === JPG('G') && data(r) === JPG('R') && !shots(FF).extra.length);
  const m = db().frPhoto[FF];
  ok('옛 판이 읽는 frPhoto 는 지금 꼴(ts·by·at·kind) 그대로 마지막 한 장', Object.keys(m).sort().join() === 'at,by,kind,ts' && m.ts === r && global.__memdb.photos[VK][r].type === 'fr', JSON.stringify(m));
  ok('미르 펼친 줄도 같은 판정', !U.isFrPhotoMissing(M.flattenVoyages({ [VK]: see() }).find((c) => c.cn === FF)));
  ok('보관으로 걷은 줄에는 얹은 칸이 없고 frShots 는 그대로', (() => { const o = U.restoreStaleRawEdi(see()).loading; return !('fr_shots' in o.records[FF]) && !('fr_photo_ts' in o.records[FF]) && Object.keys(o.frShots[FF]).length === 3; })());

  console.log('[2] 옛 판 폰이 함께 쓴다 · 옛 한 장');
  db().frPhoto = { [FF]: { ts: 111, at: 111, by: '옛폰', kind: 'fr' } };   // 옛 판은 frPhoto 를 통째로 덮는다
  ok('덮어써도 세 칸은 그대로 · 옛 판 한 장은 «칸 안 정함»으로 보인다', !!shots(FF).gang && !!shots(FF).rear && shots(FF).extra.map((x) => x.ts).join() === '111' && !missing(FF));
  delete db().frPhoto;
  ok('옛 판이 frPhoto 를 지워도 세 칸은 그대로', !!shots(FF).side && !missing(FF));
  put(); db().frPhoto = { [FF]: { ts: 222, at: 222, by: '옛폰', kind: 'fr' } };
  ok('전에 넣은 한 장(옛 표식만) 은 보이고, 칸은 0장', shots(FF).extra[0].ts === 222 && missing(FF) && line(FF).fr_photo_ts === 222);
  ok('칸 안 정한 사진만 있으면 «0장 · 없음» 이라고 하지 않는다', BB.frCountText(line(FF).fr_shots) === '칸 안 정한 사진 1장 · 갱 넘을 때 · 측면 · 후면 칸은 비어 있음', BB.frCountText(line(FF).fr_shots));
  const g2 = await save(FF, 'gang', 'G2');
  ok('새 칸을 넣어 frPhoto 가 바뀌어도 옛 한 장이 남는다', db().frPhoto[FF].ts === g2 && shots(FF).extra.map((x) => x.ts).join() === '222' && db().frShots[FF].x222.by === '옛폰', JSON.stringify(db().frShots));

  console.log('[3] 두 폰 · 칸 바꾸기');
  put();
  const [p1, p2, p3] = await Promise.all([save(FF, 'gang', '1'), save(FF, 'side', '2'), save(FF, 'rear', '3')]);
  ok('동시에 다른 칸 — 셋 다 남는다(ts 도 겹치지 않는다)', new Set([p1, p2, p3]).size === 3 && !missing(FF), JSON.stringify(db().frShots));
  const arrange = (ts, to) => F.fbArrangeFrPhoto(VK, 'loading', BB.frArrange(FF, shots(FF), ts, to));
  await arrange(p1, 'rear');
  ok('두 칸 서로 바꾸기', shots(FF).rear.ts === p1 && shots(FF).gang.ts === p3 && shots(FF).side.ts === p2 && !missing(FF));
  put(); const q = await save(FF, 'gang', 'q'); await arrange(q, 'side');
  ok('빈 칸으로 옮기기', shots(FF).side.ts === q && !shots(FF).gang && !shots(FF).extra.length);
  put(); db().frPhoto = { [FF]: { ts: 333, at: 333, by: '옛폰', kind: 'fr' } }; await arrange(333, 'rear');
  ok('옛 한 장을 칸으로 — 칸 안 정함에서 사라진다', shots(FF).rear.ts === 333 && !shots(FF).extra.length && db().frPhoto[FF].ts === 333);
  const q2 = await save(FF, '', 'q2'); await arrange(q2, 'rear');
  ok('찬 칸에 넣으면 앞 사진은 칸 안 정함으로(안 사라진다)', shots(FF).rear.ts === q2 && shots(FF).extra.map((x) => x.ts).join() === '333', JSON.stringify(shots(FF)));
  { put(); const t = await save(FF, 'gang', 't'); const w = see().loading, N = 'TSTU2000099';
    w.records[N] = { ...w.records[FF], cn: N, prevCn: FF }; delete w.records[FF]; w.ediContainers[N] = { ...w.ediContainers[FF], cn: N, prevCn: FF }; delete w.ediContainers[FF];
    ok('선사가 컨번호를 바꿔도 새 번호에 보인다', BB.foldBbCargo({ loading: w }).loading.records[N].fr_shots.gang.ts === t && BB.frArrange(N, BB.frShotViewsOf(w).get(N), t, 'side')[`${FF}/gang`] === null); }

  console.log('[4] BB 화물');
  put();
  const reg = await F.fbSetBbFull(VK, [A, B], '홍길동', JPG('bulk'));
  ok('사진과 함께 등록 — 두 대에 «칸 안 정함» 한 장', shots(A).extra[0].ts === reg.photoTs && shots(B).extra[0].ts === reg.photoTs && missing(A));
  for (const k of ['gang', 'side', 'rear']) await save([A, B], k, k, 'bb');
  ok('BB 도 세 칸 — 묶인 FR 에 함께 붙는다', !missing(A) && !missing(B) && shots(B).rear.kind === 'bb');
  await F.fbClearBbFull(VK, A, '홍길동');
  ok('되돌리면 벌크 사진 칸·표식을 걷고 원본은 남긴다', !shots(A).rear && !(db().frPhoto || {})[A] && !!data(reg.photoTs) && Object.keys(global.__memdb.photos[VK]).length === 4);
  await sleep(3); await F.fbSetBbFull(VK, [A, B], '홍길동');
  ok('다시 등록하면 사진이 다시 필요', missing(A) && !shots(A).gang);
  await save([A], 'gang', 'n', 'bb');
  for (const x of [A]) { db().bbFull[x].on = false; db().bbFull[x].off_at = Date.now(); delete db().frPhoto[x]; }   // 옛 판의 되돌리기(frShots 를 모른다)
  await sleep(3); await F.fbSetBbFull(VK, [A], '홍길동');
  ok('옛 판이 되돌리고 다시 등록해도 앞 벌크 사진은 안 센다', !shots(A).gang && missing(A), JSON.stringify(shots(A)));

  console.log('[5] 사진 0장 — 아무것도 막지 않는다');
  put();
  await F.fbSetBbFull(VK, [A], '홍길동'); ok('BB 등록', db().bbFull[A].on === true);
  await F.fbCompleteContainer(VK, 'loading', FF, '홍길동'); await F.fbCompleteContainer(VK, 'loading', A, '홍길동'); ok('확인', !!db().completed[FF] && !!db().completed[A]);
  await F.fbAddWorkReport(VK, { equip: '3호기', action: 'loading_end', mode: 'loading', by: '홍길동' }); ok('작업 보고', Object.keys(global.__memdb.voyages[VK].reports || {}).length === 1);
  const el = dom.window.document.getElementById('r'), root = createRoot(el);
  const draw = async (C, props) => { await act(async () => { root.render(React.createElement(C, props)); }); await act(async () => { await sleep(15); }); return el.textContent; };
  const click = async (x) => { await act(async () => { x.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true })); await sleep(30); }); };
  const txt = await draw(Closing, { open: true, voyage: see(), mode: 'loading', onClose() {}, onJump() {} });
  ok('마감 점검 — 알림에 «3장 중 0장 · … 없음»', /FR 사진이 필요합니다/.test(txt) && /3장 중 0장 · 갱 넘을 때 · 측면 · 후면 없음/.test(txt), txt.slice(0, 400));
  {
    const old = see(); old.loading.frPhoto = { [FF]: { ts: 333, at: 333, by: '옛폰', kind: 'fr' } }; delete old.loading.frShots;
    const t2 = await draw(Closing, { open: true, voyage: BB.foldBbCargo(old), mode: 'loading', onClose() {}, onJump() {} });
    ok('마감 점검 — 옛 한 장만 있으면 «칸 안 정한 사진 1장»', new RegExp(FF + '\\(칸 안 정한 사진 1장').test(t2) && !new RegExp(FF + '\\([^)]*0장').test(t2), t2.slice(0, 500));
  }
  {
    const done = { info: see().info, reports: { 1: { equip: '3호기', action: 'loading_start', mode: 'loading' } }, loading: { records: { [FF]: db().records[FF] }, ediContainers: { [FF]: db().ediContainers[FF] }, completed: { [FF]: { by: '홍길동', ts: 1, equip: '3호기' } } } };
    await draw(Closing, { open: true, voyage: done, mode: 'loading', onClose() {}, onJump() {} });
    ok('마감 — FR 사진만 남은 배는 «이상 없음»과 [카톡 보고]가 그대로', !!el.querySelector('[data-closing-clear]') && !!el.querySelector('[data-closing-share]'), el.textContent.slice(0, 300));
    global.__memdb.voyages[VK] = clone(done);
    ok('수석 완료 저장 — 사진 0장도 보관된다', (await F.fbArchiveVoyageBeforeDelete('', VK, see())) === true);
  }
  put(); const k1 = await save(FF, 'gang', 'k'); await F.fbArchiveVoyageBeforeDelete('', VK, see());
  delete global.__memdb.voyages[VK];
  ok('보관본에 칸이 따라간다', global.__memdb.archive[VK].loading.frShots[FF].gang.ts === k1 && !('fr_shots' in global.__memdb.archive[VK].loading.records[FF]));
  await F.fbRestoreVoyageFromArchive(VK); ok('복원하면 그대로', shots(FF).gang.ts === k1);

  console.log('[6] 관리자 · 조회만');
  put(); choose('admin', '김성일');
  let err = null; try { await save(FF, 'gang', 'adm'); await F.fbArrangeFrPhoto(VK, 'loading', BB.frArrange(FF, shots(FF), shots(FF).gang.ts, 'side')); } catch (e) { err = e; }
  ok('관리자는 호기 등록 없이 사진을 넣고 칸을 바꾼다', !err && !!shots(FF).side, err && err.message);
  choose('view'); err = null; const before = JSON.stringify(global.__memdb); try { await save(FF, 'rear', 'v'); } catch (e) { err = e; }
  ok('조회만은 넣지 못한다', !!err && err.viewOnly && JSON.stringify(global.__memdb) === before); choose('work');

  console.log('[7] 화면');
  put(); db().frPhoto = { [FF]: { ts: 444, at: 444, by: '옛폰', kind: 'fr' } }; global.__memdb.photos = { [VK]: { 444: { ts: 444, data: JPG('old') } } };
  const box = () => { const v = see(); return draw(Box, { c: line(FF), voyage: v, voyageKey: VK, mode: 'loading', inspector: '홍길동', askConfirm() {} }); };
  let h = await box();
  ok('상자 — «칸 안 정한 사진 1장», «0장» 없음', (h.match(/칸 안 정한 사진 1장/g) || []).length === 1 && !/0장/.test(h) && !!el.querySelector('[data-fr-photo-open]'), h);
  await click(el.querySelector('[data-fr-photo-open]'));
  ok('창 머리 — 같은 글', /칸 안 정한 사진 1장/.test(el.querySelector('[data-fr-shots-count]').textContent) && !/0장/.test(el.querySelector('[data-fr-shots-count]').textContent), el.querySelector('[data-fr-shots-count]').textContent);
  await act(async () => { root.render(React.createElement(FrPhotoHost, { voyages: { [VK]: see() } })); });
  await act(async () => { await F.fbCompleteContainer(VK, 'loading', FF, '홍길동'); });
  ok('확인 직후 띠 — 같은 글', /칸 안 정한 사진 1장/.test(el.textContent) && !/0장/.test(el.textContent), el.textContent);
  await act(async () => root.render(null)); await box(); await click(el.querySelector('[data-fr-photo-open]'));
  ok('창 — 칸 셋 · 칸마다 찍기와 앨범 · 한 번에 고르기 · 옛 사진', el.querySelectorAll('[data-fr-slot]').length === 3 && ['gang', 'side', 'rear'].every((k) => el.querySelector(`[data-fr-pick="cam-${k}"]`).getAttribute('capture') === 'environment' && !el.querySelector(`[data-fr-pick="album-${k}"]`).hasAttribute('capture')) && el.querySelector('[data-fr-pick="all"]').multiple && !!el.querySelector('[data-fr-loose="1"] img'), el.innerHTML.slice(0, 300));
  const pickFiles = async (sel, count) => {
    const input = el.querySelector(sel); const files = Array.from({ length: count }, (_, i) => new dom.window.File([`f${i}`], `f${i}.jpg`, { type: 'image/jpeg' }));
    Object.defineProperty(input, 'files', { value: files, configurable: true });
    await act(async () => { input.dispatchEvent(new dom.window.Event('change', { bubbles: true })); });
    for (let i = 0; i < 40; i++) await act(async () => { await sleep(15); });
    await box();
  };
  await pickFiles('[data-fr-pick="album-side"]', 1);
  ok('칸 하나에 앨범으로', !!shots(FF).side && !shots(FF).gang, el.textContent);
  await pickFiles('[data-fr-pick="all"]', 3);
  ok('석 장 고르면 빈 칸에 차례로, 남는 장은 말해 준다', !!shots(FF).gang && !!shots(FF).rear && /2장만 넣었습니다/.test(el.textContent) && !missing(FF), el.textContent);
  const before2 = [shots(FF).gang.ts, shots(FF).rear.ts];
  await click(el.querySelector('[data-fr-slot="gang"] [data-fr-move="rear"]')); await box();
  ok('칸 바꾸기 단추', shots(FF).rear.ts === before2[0] && shots(FF).gang.ts === before2[1]);
  put(); await save(FF, 'gang', 'a'); await save(FF, 'side', 'b');
  await act(async () => { root.render(React.createElement(FrPhotoHost, { voyages: { [VK]: see() } })); });
  await act(async () => { await F.fbCompleteContainer(VK, 'loading', FF, '홍길동'); });
  ok('확인 직후 알림 — «3장 중 2장 · 후면 없음», 완료는 된다', /3장 중 2장 · 후면 없음/.test(el.textContent) && !!db().completed[FF], el.textContent);
  await act(async () => root.unmount());

  console.log(bad ? `✗ 실패 ${bad}/${n}` : `✓ FR 사진 세 칸 연막 ${n}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
