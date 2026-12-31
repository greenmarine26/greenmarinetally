// 5.67 연막검사 — BB 화물(엠티 FR 위 벌크) 등록·되돌리기 · 어디서나 풀 · 자동등록 뒤 남기 · 빈 FR 묶음 · FR 사진 필요 알림(막지 않음) · 저장 실패 갈래를 실소스로 본다. 재료는 여기서 만든 가짜 번호다
'use strict';
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'), path = require('path'), os = require('os');
const { execSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.cwd());
let bad = 0;
const ok = (m, c, d = '') => { console.log(`  ${c ? '✔' : '✘'} ${m}${c ? '' : ' — ' + String(d).slice(0, 600)}`); if (!c) bad++; };
const clone = (o) => JSON.parse(JSON.stringify(o));
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const { JSDOM } = require('jsdom');
const dom = new JSDOM('<!doctype html><div id="r"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
for (const k of ['window', 'document', 'localStorage', 'sessionStorage', 'CustomEvent', 'Event', 'HTMLElement', 'Node', 'Image', 'FileReader', 'MutationObserver']) { try { global[k] = k === 'window' ? dom.window : dom.window[k]; } catch (e) { /* 읽기 전용 */ } }
try { Object.defineProperty(global, 'navigator', { value: dom.window.navigator, configurable: true }); } catch (e) { /* 있는 그대로 */ }
const notes = []; global.IS_REACT_ACT_ENVIRONMENT = true;
let alerted = ''; global.alert = dom.window.alert = (m) => { alerted = String(m); };

//  선적 — 엠티 FR 넷(BB 용) · 풀 FR 하나 · 엠티 FR 묶음 네 대(같은 칸) · 풀 넷 · 엠티 넷. EDI 원문은 없다(연태 가상 EDI 꼴)
const A = 'TSTU1000011', B = 'TSTU1000012', C = 'TSTU1000013', D = 'TSTU1000014', FF = 'TSTU2000011', BD = ['TSTU3000011', 'TSTU3000012', 'TSTU3000013', 'TSTU3000014'];
const row = (cn, fe, iso, bay, r, t, x = {}) => ({ cn, fe, iso, op: 'YTF', pol: 'KRPTK', pod: 'CNYNT', bay, row: r, tier: t, sl: '', ...x });
const ROWS = [row(A, 'E', '42P1', '18', '06', '02'), row(B, 'E', '42P1', '18', '04', '02'), row(C, 'E', '42P1', '18', '01', '02'), row(D, 'E', '42PE', '18', '03', '02', { fr: true }),
  row(FF, 'F', '42P1', '18', '02', '82', { sl: 'S11111' }), ...BD.map((cn) => row(cn, 'E', '42P1', '22', '02', '82')),
  ...[1, 2, 3, 4].map((i) => row(`TSTU400001${i}`, 'F', '45G1', '10', '02', `8${2 * i}`.slice(-2), { sl: `S2222${i}` })), ...[1, 2, 3, 4].map((i) => row(`TSTU500001${i}`, 'E', '45G1', '10', '04', `8${2 * i}`.slice(-2)))];
const VK = 'OBWH_9999E';
const base = () => ({ info: { vsl: 'OBWH', voy: '9999E', voy_d: '9999E', voy_l: '9998W' },
  loading: { records: Object.fromEntries(ROWS.map((c) => [c.cn, { cn: c.cn, fe: c.fe, iso: c.iso, op: c.op, pol: c.pol, pod: c.pod, sl: c.sl, _source: 'L.xlsx' }])), ediContainers: Object.fromEntries(ROWS.map((c) => [c.cn, { ...c, _mode: 'loading' }])) } });

(async () => {
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'bb567_')), stub = './tools/stub_fbdb_mem.js';
  const alias = `--alias:firebase/app=${stub} --alias:firebase/database=${stub} --alias:firebase/storage=${stub} --alias:firebase/auth=${stub}`;
  const e1 = path.join(TMP, 'p.jsx'), o1 = path.join(TMP, 'p.cjs');
  fs.writeFileSync(e1, `export * as BB from "${ROOT}/src/bbCargo.js"; export * as U from "${ROOT}/src/utils.js"; export * as T from "${ROOT}/src/tallyReport.js"; export * as F from "${ROOT}/src/firebase.js"; export * as M from "${ROOT}/src/mir.js"; export * as N from "${ROOT}/src/nlSearch.js";
export { collectActualLoading, buildActualBaplie } from "${ROOT}/src/loadingEdiExport.js"; export { saveWorkChoice, setActiveWorkChoice } from "${ROOT}/src/workChoice.js";
export { default as Box, FrPhotoHost } from "${ROOT}/src/components/BbFrBox.jsx"; export { default as Closing } from "${ROOT}/src/components/WorkClosingChecklist.jsx";
import React from "react"; import { createRoot } from "react-dom/client"; import { act } from "react-dom/test-utils"; export { React, createRoot, act };`);
  //  auth 이름은 메모리 스텁에 없을 수 있다 — 없는 이름은 경고로만 두고 묶는다
  execSync(`npx esbuild "${e1}" --bundle --platform=node --format=cjs --main-fields=module,main --loader:.js=jsx --loader:.png=dataurl --loader:.webp=dataurl --jsx=automatic ${alias.replace(/ --alias:firebase\/auth=\S+/, '')} --outfile="${o1}" --log-level=error`, { cwd: ROOT, stdio: 'pipe', env: { ...process.env, NODE_PATH: path.join(ROOT, 'node_modules') } });
  const { BB, U, T, F, M, N, collectActualLoading, buildActualBaplie, saveWorkChoice, setActiveWorkChoice, Box, FrPhotoHost, Closing, React, createRoot, act } = require(o1);
  const work = (mode) => { const c = { name: '홍길동', mode, voyageKey: VK }; saveWorkChoice(c); setActiveWorkChoice(c); };
  dom.window.addEventListener('writeNotice', (e) => notes.push(JSON.stringify(e.detail)));
  work('work');
  const put = (v) => { global.__memdb = { voyages: { [VK]: clone(v) } }; };
  const db = () => global.__memdb.voyages[VK];
  const see = () => { let g = null; F.fbSubscribeVoyages((all) => { g = all[VK]; })(); return g; };   // 화면이 받는 항차(_postVoyage 실물)
  //  풀·엠티 수를 자리마다 — 마감텔리 모집단·검색/미르 펼치기·선적 EDI 내보내기·갱별 작업 리포트
  const cnt = (v) => {
    const fe = (l) => { const o = { F: 0, E: 0 }; for (const c of l) o[c.fe === 'E' ? 'E' : 'F'] += 1; return `${o.F}/${o.E}`; };
    return { tally: fe(T.ptkContainers(v, 'loading')), mir: fe(M.flattenVoyages({ [VK]: v }).filter((c) => c._mode === 'loading' && c._ptk)), edi: fe(collectActualLoading(v).rows), brief: (() => { const b = N.briefCountsOf(M.flattenVoyages({ [VK]: v })); return `${b.F}/${b.E}`; })() };
  };
  const all = (v, s) => { const c = cnt(v); return Object.values(c).every((x) => x === s) || JSON.stringify(c); };

  console.log('[1] 등록 전 · 등록 · 되돌리기');
  put(base());
  ok('등록 전 — 풀 5 · 엠티 12', all(see(), '5/12') === true, all(see(), '5/12'));
  ok('등록·사진이 없는 항차는 같은 객체 그대로(종전 배 숫자·모양 불변)', (() => { const v = base(); return BB.foldBbCargo(v) === v && BB.unfoldBbCargo(v) === v; })());
  await F.fbUpdateRecordSeal(VK, 'loading', A, 'SEAL123', '홍길동');
  ok('씰을 넣어도 풀이 되지 않는다', all(see(), '5/12') === true, all(see(), '5/12'));
  const log0 = (global.__memlog || []).length;
  const r1 = await F.fbSetBbFull(VK, [A, B], '홍길동');
  ok('사진 없이도 등록된다 — 두 대를 update 한 번으로', r1.ok && global.__memlog.slice(log0).filter((x) => x.op === 'update').length === 1 && global.__memlog.length === log0 + 1, JSON.stringify([r1, global.__memlog.slice(log0)]));
  let v = see();
  ok('등록 뒤 — 어디서나 풀 7 · 엠티 10, 총계 17 그대로', all(v, '7/10') === true, all(v, '7/10'));
  ok('기록자·시각이 남는다', db().loading.bbFull[A].by === '홍길동' && db().loading.bbFull[A].at > 0 && Object.keys(db().loading.bbFull[A].hist).length === 1);
  ok('리스트·EDI 의 E 는 그대로', [A, B].every((c) => db().loading.records[c].fe === 'E' && db().loading.ediContainers[c].fe === 'E'));
  ok('보관으로 되돌려 쓸 모양에서도 E', (() => { const o = U.restoreStaleRawEdi(v); return o.loading.records[A].fe === 'E' && o.loading.ediContainers[A].fe === 'E' && !o.loading.records[A]._bbOn && !!o.loading.bbFull[A]; })());
  {
    //  Final Work 선적 40피트 풀·엠티(묶음은 풀 1대 — 종전 규칙): 등록 전 풀 5+묶음1 · 엠티 8 → 등록 뒤 풀 +2 · 엠티 −2
    const f = (x) => { const t = T.computeTallyData(x).totals.load, n = (o) => Object.values(o).reduce((p, z) => p + (Number(z) || 0), 0); return `${n(t.F)}/${n(t.E)}/${t.n}`; };
    ok('마감텔리 Final Work — 풀 +2 · 엠티 −2 · 총계 그대로', f(base()) === '6/8/14' && f(v) === '8/6/14', `${f(base())} → ${f(v)}`);
  }
  const again = await F.fbSetBbFull(VK, [A], '이순신');
  ok('겹침 — 이미 등록된 컨의 기록자는 덮지 않는다', again.already && db().loading.bbFull[A].by === '홍길동');
  await F.fbSetBbFull(VK, [B, C], '이순신');
  ok('먼저 등록된 짝에 더하면 한 묶음(기록자는 각자)', BB.bbCnsOf(db().loading.bbFull[A]).length === 3 && db().loading.bbFull[B].by === '홍길동' && db().loading.bbFull[C].by === '이순신');
  const u1 = await F.fbClearBbFull(VK, A, '이순신');
  v = see();
  ok('되돌리면 묶음 전부 엠티 · 되돌린 사람과 시각이 남는다', u1.done.length === 3 && all(v, '5/12') === true && db().loading.bbFull[A].off_by === '이순신' && db().loading.bbFull[A].off_at > 0, JSON.stringify([u1, cnt(v)]));
  const u2 = await F.fbClearBbFull(VK, A, '이순신');
  ok('이미 되돌린 것을 또 되돌리면 쓰지 않는다', u2.already === true && u2.ok === false);

  console.log('[2] 자동등록·재업로드·원문·번호 바뀜 뒤에도 남는다');
  put(base()); await F.fbSetBbFull(VK, [A, B], '홍길동');
  db().loading.records = clone(base().loading.records); db().loading.ediContainers = clone(base().loading.ediContainers);   // 수집기가 두 칸을 통째로 다시 쓴 꼴
  ok('수집기가 리스트·EDI 를 통째로 다시 써도 풀', all(see(), '7/10') === true, all(see(), '7/10'));
  const nl = clone(base().loading.records); delete nl[A];
  await F.fbSaveListRecords(VK, 'loading', nl);
  ok('앱에서 리스트를 다시 올려도 남고, 새 리스트에서 빠진 BB 컨도 지우지 않는다', !!db().loading.records[A] && see().loading.records[A].fe === 'F' && see().loading.records[B].fe === 'F' && db().loading.records[B].fe === 'E');
  {
    const pos = (c) => `LOC+147+0${c.bay}${c.row}${c.tier}::5'`;
    const text = `UNB+UNOA:2+A+B+261223:1200+1'UNH+1+BAPLIE:D:95B:UN:SMDG20'BGM++1+9'DTM+137:2612231200:201'TDT+20+9998W+++YTF:172:20+++OBWH:103::BLUE'LOC+5+KRPTK:139:6'LOC+61+CNYNT:139:6'` + ROWS.map((c) => `${pos(c)}LOC+9+KRPTK:139:6'LOC+11+CNYNT:139:6'EQD+CN+${c.cn.slice(0, 4)} ${c.cn.slice(4)}+${c.iso.replace('PE', 'P1')}+++${c.fe === 'E' ? 4 : 5}'NAD+CA+YTF:172:20'`).join('') + `UNT+1+1'UNZ+1+1'`;
    db().loading.raw = { edi: { text, uploadedAt: 1, sizeBytes: text.length } };
    const m = U.ediMapFromRaw(see().loading);
    ok('EDI 원문을 다시 읽는 화면(베이플랜·카고플랜·인쇄)에서도 풀', !!m && m[A].fe === 'F' && m[C].fe === 'E' && U.fullEdiMapOf(see().loading)[B].fe === 'F', m && JSON.stringify(m[A]).slice(0, 300));
  }
  {
    const w = base(); w.loading.bbFull = { [A]: { on: true, at: 1, by: '홍', cns: { 0: A } } };
    const N1 = 'TSTU1000099'; const r = w.loading.records; r[N1] = { ...r[A], cn: N1, prevCn: A }; delete r[A]; const e = w.loading.ediContainers; e[N1] = { ...e[A], cn: N1, prevCn: A }; delete e[A];
    ok('선사가 컨번호를 바꿔도(prevCn) 새 번호가 풀', BB.foldBbCargo(w).loading.records[N1].fe === 'F');
  }
  {
    const w = base(); w.loading.records[A].eseal = 'YT12345'; w.loading.records[B].eseal = 'W'; w.loading.bbFull = { [A]: { on: true, cns: [A, B] }, [B]: { on: true, cns: [A, B] } };
    const f = BB.foldBbCargo(w).loading.records;
    ok('엠티일 때 적은 씰은 풀이 된 뒤 실번호로 보인다(한 글자 표식은 아니다) · 걷으면 원래대로', f[A].sl === 'YT12345' && !f[B].sl && JSON.stringify(BB.unfoldBbCargo(BB.foldBbCargo(w))) === JSON.stringify(w));
  }

  console.log('[3] 빈 FR 묶음');
  {
    const w = base(); const p = (x) => T.ptkContainers(BB.foldBbCargo(x), 'loading');
    const b0 = T.emptyFrBundlesOf(p(w), 'loading');
    ok('종전 — 같은 칸 엠티 FR 네 대가 한 묶음', b0.length === 1 && b0[0].n === 4, JSON.stringify(b0));
    for (const c of [A, B]) { w.loading.ediContainers[c].bay = '30'; w.loading.ediContainers[c].row = '01'; w.loading.ediContainers[c].tier = '02'; }
    ok('같은 칸으로 적힌 두 FR 은 엠티일 때만 묶음', T.emptyFrBundlesOf(p(w), 'loading').length === 2);
    w.loading.bbFull = { [A]: { on: true, cns: [A, B] }, [B]: { on: true, cns: [A, B] } };
    const b1 = T.emptyFrBundlesOf(p(w), 'loading');
    ok('BB 로 등록하면 묶이지 않는다 · 다른 묶음은 그대로', b1.length === 1 && b1[0].cns.join() === b0[0].cns.join(), JSON.stringify(b1));
    w.bundleList = { groups: [{ no: 1, cns: [A, B, C] }, { no: 2, cns: BD }] };
    ok('묶음 서류에 있어도 BB 컨은 낱개', T.bundleKeyOf(p(w).find((c) => c.cn === A), 'loading', T.bundleDocFor(w, p(w))) === '');
    const w2 = base(); w2.bundleList = { groups: [{ no: 1, cns: [A, B, C] }] }; delete w2.loading.ediContainers[B]; delete w2.loading.ediContainers[C];
    ok('대표번호 따라 완료 — 종전 그대로', U.bundleRepsOf(w2, 'loading')[0].others.length === 2);
    w2.loading.bbFull = { [B]: { on: true, cns: [B] } };
    ok('대표번호 따라 완료 — BB 컨은 빠진다', U.bundleRepsOf(w2, 'loading')[0].others.join() === C);
  }

  console.log('[4] 사진');
  put(base());
  const JPG = 'data:image/jpeg;base64,AAAA';
  const need = (x) => T.ptkContainers(x, 'loading').filter(U.isFrPhotoMissing).map((c) => c.cn).sort().join();
  ok('사진 필요 — 풀 FR 만(엠티 FR·묶음은 아니다)', need(see()) === FF, need(see()));
  const discharge = { cn: FF, fe: 'F', iso: '42P1' };
  ok('양하 풀 FR 도 대상 · 엠티·자리표시·공컨 표식은 아니다', U.needsFrPhoto(discharge) && !U.needsFrPhoto({ ...discharge, fe: 'E' }) && !U.needsFrPhoto({ ...discharge, cn: '' }) && !U.needsFrPhoto({ cn: FF, iso: '42PE' }) && !U.needsFrPhoto({ cn: FF, fe: 'F', iso: '45G1' }));
  await F.fbSetBbFull(VK, [A, B], '홍길동');
  ok('BB 등록한 두 대도 사진 필요', need(see()) === [A, B, FF].sort().join(), need(see()));
  const three = async (cns, kind) => { let t = 0; for (const k of ['gang', 'side', 'rear']) t = await F.fbSaveFrPhoto(VK, 'loading', cns, JPG, '홍길동', kind, k); return t; };   // 사진 칸 셋
  const pts = await three([A, B], 'bb');
  ok('사진 세 칸이 두 대에 붙고 알림이 사라진다', need(see()) === FF && global.__memdb.photos[VK][pts].data === JPG && !('data' in db().photoIndex[pts]) && db().photoIndex[pts].hasData === true);
  await F.fbClearBbFull(VK, A, '홍길동');
  ok('되돌리면 벌크 사진 표식은 걷고 사진 원본은 남긴다', !Object.keys(db().loading.frPhoto || {}).length && !!global.__memdb.photos[VK][pts]);
  await sleep(3);
  const l1 = global.__memlog.length;
  const rp = await F.fbSetBbFull(VK, [C, D], '홍길동', JPG);
  ok('사진과 함께 등록 — 사진·표식·등록이 update 한 번', rp.photoTs > 0 && global.__memlog.length === l1 + 1 && db().loading.frPhoto[D].ts === rp.photoTs && see().loading.records[D].fe === 'F' && need(see()) === [C, D, FF].sort().join(), JSON.stringify(global.__memlog.slice(l1)));

  console.log('[5] 저장 실패 갈래');
  {
    put(base()); const before = JSON.stringify(global.__memdb);
    work('view'); let err = null; try { await F.fbSetBbFull(VK, [A], '홍길동'); } catch (e) { err = e; }
    ok('조회만은 등록하지 못한다(까닭을 던진다)', !!err && err.viewOnly && JSON.stringify(global.__memdb) === before); work('work');
    err = null; try { await F.fbSetBbFull(VK, [A], ''); } catch (e) { err = e; } ok('이름 없이는 등록하지 않는다', !!err && JSON.stringify(global.__memdb) === before);
    const RT = global.setTimeout; global.setTimeout = (fn, ms, ...a) => RT(fn, ms >= 1000 ? 5 : ms, ...a); global.__updhang = () => true;
    const t0 = Date.now(); const h = await F.fbSetBbFull(VK, [A, B], '홍길동', JPG);
    global.__updhang = null; global.setTimeout = RT;
    ok('응답 없음 — 기다림을 놓고 «신호가 약해요» 를 알린다', h.ok && Date.now() - t0 < 2000 && notes.some((x) => /BB 화물 등록 — 신호가 약해요/.test(x)), notes.slice(-2).join());
    ok('반쪽이 남지 않는다', JSON.stringify(global.__memdb) === before);
  }

  console.log('[6] 화면');
  {
    put(base()); const el = dom.window.document.getElementById('r'), root = createRoot(el);
    let asked = null; const ask = (o) => { asked = o; };
    const draw = async (cn, mode = 'loading') => { const g = see(); const c = BB.bbLive({ ...ROWS.find((x) => x.cn === cn) }, g.loading); await act(async () => { root.render(React.createElement(Box, { c, voyage: mode === 'loading' ? g : { discharge: g.loading }, voyageKey: VK, mode, inspector: '홍길동', askConfirm: ask })); }); return el.innerHTML; };
    const q = (s) => el.querySelector(s); const click = async (n) => { await act(async () => { n.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true })); await sleep(20); }); };
    let h = await draw(A);
    ok('선적 엠티 FR — 단추가 있고 사진은 묻지 않는다', !!q('[data-bb-open]') && /BB 화물 — 벌크 실림/.test(h) && !q('[data-fr-photo-need]'));
    ok('양하 엠티 FR · 일반 컨에는 아무것도 없다', !(await draw(A, 'discharge')) && !(await draw('TSTU5000011')));
    await draw(A); await click(q('[data-bb-open]'));
    ok('함께 쓴 FR 고르기 — 다른 엠티 FR 만', !q(`[data-bb-pick="${A}"]`) && !q(`[data-bb-pick="${FF}"]`) && !!q(`[data-bb-pick="${B}"]`) && el.querySelectorAll('[data-bb-pick]').length === 7);
    await click(q(`[data-bb-pick="${B}"]`));
    const save = [...el.querySelectorAll('button')].find((x) => /2대 풀로 등록 \(사진 없이\)/.test(x.textContent));
    ok('사진 없이 등록 단추가 눌러진다', !!save && !save.disabled); if (save) await click(save);
    h = await draw(A);
    ok('등록 뒤 — 풀·함께 쓴 번호·사진 필요·되돌리기', db().loading.bbFull[B].on === true && /BB 화물 실림/.test(h) && !!q('[data-fr-photo-need]') && /사진이 필요합니다/.test(h) && !!q('[data-bb-undo]'));
    await click(q('[data-bb-undo]')); ok('되돌리기는 확인을 한 번 거친다', !!asked && db().loading.bbFull[A].on === true);
    if (asked) await act(async () => { await asked.onConfirm(); }); await draw(A);
    ok('열어 둔 상세도 다시 엠티로 맞는다', db().loading.bbFull[A].on === false && !!q('[data-bb-open]') && BB.bbLive(BB.bbRow(ROWS[0], { on: true, cns: [] }), see().loading).fe === 'E');
    await act(async () => { root.render(React.createElement(FrPhotoHost, { voyages: { [VK]: see() } })); });
    const done = async (cn) => { await act(async () => { await F.fbCompleteContainer(VK, 'loading', cn, '홍길동'); }); };
    await done('TSTU5000011'); await done(A); ok('엠티 FR·일반 컨 확인에는 알림이 없다', !q('[data-fr-photo-band]'));
    await done(FF); ok('풀 FR 확인 — 완료는 그대로 되고 짧게 알린다', !!q(`[data-fr-photo-band="${FF}"]`) && !!db().loading.completed[FF]);
    const chk = async () => { await act(async () => { root.render(React.createElement(Closing, { open: true, voyage: see(), mode: 'loading', onClose() {}, onJump() {} })); }); return el.textContent; };
    ok('마감 점검 — 남은 대수', /FR 사진이 필요합니다/.test(await chk()));
    await three([FF]); ok('확인을 마친 뒤에 붙여도 사라진다', !/FR 사진이 필요합니다/.test(await chk()) && !!db().loading.completed[FF]);
    await act(async () => root.unmount());
  }

  console.log('[8] 진짜 자료 — OBWH 2826W 선적 247대(풀 40 · 엠티 207), 자료에 `_bb`(화물 번호)·`_bbMate`(짝)가 이미 있다');
  {
    const FX = JSON.parse(read('tools/fixtures/bb567_obwh2826w.json')), K = FX.key, [P1, P2, Q1, Q2] = ['AMZU4205640', 'AMZU4207622', 'SPRU1000458', 'SPRU1000463'], four = [P1, P2, Q1, Q2];
    const node = (rows) => ({ records: Object.fromEntries(rows.map((r) => [r.cn, clone(r)])), ediContainers: Object.fromEntries(rows.map((r) => [r.cn, { ...clone(r), _mode: 'loading', _slotKey: r.cn, _virtualEdi: true, _virtualFromList: true }])) });
    global.__memdb = { voyages: { [K]: { info: clone(FX.info), loading: node(FX.rows) } } };
    const L = () => global.__memdb.voyages[K].loading, look = () => { let g = null; F.fbSubscribeVoyages((x) => { g = x[K]; })(); return g; };
    const n = (v = look()) => { const c = (l) => `${l.filter((x) => x.fe !== 'E').length}/${l.filter((x) => x.fe === 'E').length}`; const t = T.computeTallyData(v).totals.load.n, r = [c(T.ptkContainers(v, 'loading')), c(M.flattenVoyages({ [K]: v }).filter((x) => x._mode === 'loading' && x._ptk)), c(collectActualLoading(v).rows)]; return r.every((x) => x === r[0]) ? `${r[0]}·${t}` : r.join(' ≠ '); };
    const saved = (o) => four.every((cn) => ['records', 'ediContainers'].every((p) => o[p][cn]._bb === FX.rows.find((r) => r.cn === cn)._bb && o[p][cn]._bbMate === FX.rows.find((r) => r.cn === cn)._bbMate && o[p][cn].fe === 'E'));
    const c2 = { name: '홍길동', mode: 'work', voyageKey: K }; saveWorkChoice(c2); setActiveWorkChoice(c2);
    ok('화물 번호가 적혀 있어도 등록 전에는 엠티 — 풀 40 · 엠티 207 · 총계 247', n() === '40/207·247', n());
    ok('등록 전 — 등록으로 보이지 않고 사진도 묻지 않는다', four.every((cn) => { const c = BB.bbLive(BB.frRowOf(look().loading, cn), look().loading); return !BB.isBbFull(c) && U.needsFrPhoto(c) === false && c.fe === 'E'; }));
    ok('짝 미리 고르기 — 적힌 짝만 · 짝이 없는 FR 은 빈 목록', BB.bbMatesOf(look().loading, P1).join() === P2 && BB.bbMatesOf(look().loading, Q2).join() === Q1 && BB.bbMatesOf(base().loading, A).length === 0);
    await F.fbSetBbFull(K, [P1, P2], '홍길동'); ok('두 대 등록 — 42 / 205', n() === '42/205·247', n());
    ok('등록 뒤 짝 고르기에는 등록한 컨이 안 나온다', BB.bbPartnersOf(look().loading, Q1).map((c) => c.cn).join() === Q2);
    await F.fbSetBbFull(K, [Q1, Q2], '홍길동'); ok('네 대 등록 — 44 / 203 · 총계 247', n() === '44/203·247', n());
    ok('저장된 _bb · _bbMate · E 는 그대로', saved(L()) && look().loading.records[P1]._bb === 1 && look().loading.records[P1]._bbMate === P2);
    ok('보관용으로 걷어도 그대로', (() => { const u = U.restoreStaleRawEdi(look()).loading; return saved(u) && JSON.stringify(u.records) === JSON.stringify(L().records) && JSON.stringify(u.ediContainers) === JSON.stringify(L().ediContainers); })());
    const gone = FX.rows.filter((r) => !four.includes(r.cn)), bare = FX.rows.map(({ _bb: _x, _bbMate: _y, ...r }) => r), put2 = (o) => Object.assign(L(), clone(o));
put2({ ediContainers: node(gone).ediContainers });
    //  EDI 칸이 있는 배의 마감텔리 모집단은 원래 EDI 줄이다 — 리스트에만 남은 컨은 BB 가 아니어도 그동안 빠진다(종전 규칙 그대로 · 돌아오면 다시 센다).
    const mirFe = (v) => M.flattenVoyages({ [K]: v }).filter((x) => x._mode === 'loading' && x._ptk && four.includes(x.cn)).map((x) => x.fe).join('');
    ok('EDI 칸만 다시 써 네 대가 사라진 동안 — 남은 리스트 줄은 풀로 읽는다', mirFe(look()) === 'FFFF' && collectActualLoading(look()).rows.filter((x) => x.fe !== 'E').length === 44, mirFe(look()));
    ok('그동안 마감텔리에서 빠지는 것은 보통 컨도 같다(종전 규칙)', (() => { const x = FX.rows.find((r) => r.fe === 'F' && !four.includes(r.cn)).cn, w = { info: FX.info, loading: node(FX.rows) }; delete w.loading.ediContainers[x]; return !T.ptkContainers(w, 'loading').some((c) => c.cn === x) && T.ptkContainers(look(), 'loading').length === 243; })());
    put2(node(FX.rows)); ok('EDI 칸에 다시 들어오면 44 / 203', n() === '44/203·247', n());
    put2(node(gone)); ok('두 칸에서 다 사라진 동안은 없는 컨을 만들지 않는다 — 40 / 203', n() === '40/203·243', n());
    put2(node(FX.rows)); ok('다시 들어오면 그대로 풀 — 44 / 203', n() === '44/203·247', n());
    put2(node(gone)); put2(node(bare)); ok('짝 칸 없이 다시 들어와도 풀 — 44 / 203', n() === '44/203·247' && BB.bbCnsOf(L().bbFull[P1]).join() === [P1, P2].join(), n());
    put2(node(FX.rows)); await F.fbSaveListRecords(K, 'loading', node(gone).records); ok('앱에서 네 대가 빠진 리스트를 올려도 지우지 않는다', n() === '44/203·247' && four.every((cn) => L().records[cn]), n());
    await F.fbClearBbFull(K, P2, '홍길동'); ok('한 화물만 되돌리기 — 42 / 205', n() === '42/205·247', n());
    await F.fbClearBbFull(K, Q1, '홍길동'); ok('모두 되돌리면 처음 숫자 — 40 / 207', n() === '40/207·247' && L().records[P1].fe === 'E', n());
    await F.fbSetBbFull(K, four, '홍길동'); ok('네 대를 한 번에 다시 등록 — 44 / 203', n() === '44/203·247', n());
    const same = (x, y) => JSON.stringify(x) === JSON.stringify(y), w = { loading: node(FX.rows) }, sw = (v) => U.applyAutoSwap(v);
    ok('등록이 없는 항차는 저장된 _bb 가 있어도 한 글자도 안 바뀐다', BB.foldBbCargo(w) === w && BB.unfoldBbCargo(w) === w && same(U.restoreStaleRawEdi(w), w) && !!sw(w));
    const el = dom.window.document.createElement('div'); dom.window.document.body.appendChild(el); const root = createRoot(el);
    await F.fbClearBbFull(K, P1, '홍길동'); put2(node(FX.rows)); const v = look();
    await act(async () => { root.render(React.createElement(Box, { c: BB.frRowOf(v.loading, P1), voyage: v, voyageKey: K, mode: 'loading', inspector: '홍길동', askConfirm() {} })); });
    await act(async () => { el.querySelector('[data-bb-open]').click(); });
    const on = () => [...el.querySelectorAll('[data-bb-pick][aria-pressed="true"]')].map((x) => x.dataset.bbPick).join();
    ok('상자를 열면 짝이 미리 골라져 있다', on() === P2 && /2대 풀로 등록/.test(el.textContent), on());
    await act(async () => { el.querySelector(`[data-bb-pick="${P2}"]`).click(); }); ok('미리 고른 짝을 뺄 수 있다', on() === '' && /1대 풀로 등록/.test(el.textContent));
    await act(async () => root.unmount());
  }

  console.log('[9] 얹은 표시가 DB 로 되쓰이지 않는다 · 점검은 알림만 · 42PE 는 풀로 나갈 때 42P1');
  {
    const FX = JSON.parse(read('tools/fixtures/bb567_obwh2826w.json')), K = FX.key, four = ['AMZU4205640', 'AMZU4207622', 'SPRU1000458', 'SPRU1000463'];
    const rows = FX.rows.map((r) => (four.includes(r.cn) ? { ...r, iso: '42PE', eseal: 'YT12345' } : r)), m = (x) => Object.fromEntries(rows.map((r) => [r.cn, { ...clone(r), ...x }]));
    global.__memdb = { voyages: { [K]: { info: clone(FX.info), loading: { records: m({}), ediContainers: m({ _mode: 'loading' }) } } } };
    const c2 = { name: '홍길동', mode: 'work', voyageKey: K }; saveWorkChoice(c2); setActiveWorkChoice(c2);
    const L = () => global.__memdb.voyages[K].loading, look = () => { let g = null; F.fbSubscribeVoyages((x) => { g = x[K]; })(); return g; };
    const n = () => { const l = T.ptkContainers(look(), 'loading'); return `${l.filter((x) => x.fe !== 'E').length}/${l.filter((x) => x.fe === 'E').length}`; };
    const raw = JSON.stringify([L().records, L().ediContainers]), clean = () => four.every((cn) => ['records', 'ediContainers'].every((p) => { const r = L()[p][cn]; return r.fe === 'E' && r.iso === '42PE' && !r.sl && !('_bbOn' in r) && !('_frp' in r) && !('fr_photo_ts' in r); }));
    await F.fbSetBbFull(K, four, '홍길동', JPG);
    let v = look(); const e = collectActualLoading(v).rows, edi = buildActualBaplie(e, {}).replace(/\r?\n/g, '');
    ok('등록한 42PE 는 화면·선적 EDI 에서 42P1 · 풀(5)', v.loading.ediContainers[four[0]].iso === '42P1' && U.isoShown(v.loading.ediContainers[four[0]].iso) === '42P1' && four.every((cn) => new RegExp(`EQD\\+CN\\+${cn.slice(0, 4)} ?${cn.slice(4)}\\+42P1\\+\\+\\+5`).test(edi)) && !/42PE\+\+\+5/.test(edi), (edi.match(/EQD\+CN\+AMZU[^']*/g) || []).join());
    await F.fbSaveEdiContainers(K, 'loading', { ...v.loading.ediContainers }); ok('EDI 추가 병합 뒤 — DB 는 E · 42PE 그대로', clean(), JSON.stringify(L().ediContainers[four[0]]));
    v = look(); await F.fbSaveEdiContainers(K, 'loading', { ...v.loading.ediContainers, NEWU1234567: { cn: 'NEWU1234567', fe: 'E', iso: '45G1', pol: 'KRPTK', pod: 'CNYNT' } }); delete L().ediContainers.NEWU1234567;
    await F.fbSaveListRecords(K, 'loading', { ...look().loading.records }); ok('구독본 줄로 리스트를 저장해도(캔슬 리스트 길) DB 는 E', clean() && n() === '44/203', JSON.stringify(L().records[four[0]]));
    await F.fbClearBbFull(K, four[0], '홍길동'); ok('등록 → 병합 저장 → 되돌리기 = 40/207 · 줄이 처음과 같다', n() === '40/207' && JSON.stringify([L().ediContainers]) === JSON.stringify([JSON.parse(raw)[1]]) && clean(), n());
    //  이미 얹힌 줄이 저장돼 버린 DB — 등록이 없으면 읽을 때 걷는다
    L().ediContainers[four[0]] = BB.bbRow(clone(L().ediContainers[four[0]]), { on: true, at: 1, by: 'x', cns: [four[0]] }, { ts: 5 }); delete L().bbFull;
    ok('박힌 표식은 읽을 때 걷힌다(등록 칸이 아예 없어도)', n() === '40/207' && look().loading.ediContainers[four[0]].iso === '42PE' && !look().loading.ediContainers[four[0]].fr_photo_ts, n());
    const kept = BB.bbUnrow({ ...BB.bbRow({ cn: 'A', fe: 'E', iso: '42PE', eseal: 'YT12345' }, { on: true, cns: [] }), sl: 'NEW9999', iso: '45P1' });
    ok('그 사이 고친 실·규격은 걷을 때 지키고 풀·엠티만 되돌린다', kept.fe === 'E' && kept.sl === 'NEW9999' && kept.iso === '45P1');
    //  마감 점검 — FR 사진만 남은 배
    const cn = 'TSTU2000011', done = { info: { vsl: 'OBWH', voy_l: '9998W' }, reports: { 1: { equip: '3호기', action: 'loading_start', mode: 'loading' } }, loading: { records: { [cn]: { cn, fe: 'F', iso: '42P1', pol: 'KRPTK', pod: 'CNYNT', sl: 'S11111' } }, ediContainers: { [cn]: { cn, fe: 'F', iso: '42P1', pol: 'KRPTK', pod: 'CNYNT', bay: '18', row: '02', tier: '82', sl: 'S11111' } }, completed: { [cn]: { by: '홍길동', at: 1, equip: '3호기' } } } };
    const el = dom.window.document.createElement('div'); dom.window.document.body.appendChild(el); const root = createRoot(el);
    await act(async () => { root.render(React.createElement(Closing, { open: true, voyage: done, mode: 'loading', onClose() {}, onJump() {} })); });
    ok('FR 사진만 남으면 «이상 없음»과 [카톡 보고]가 그대로 있고 사진 알림도 보인다', !!el.querySelector('[data-closing-clear]') && !!el.querySelector('[data-closing-share]') && /FR 사진이 필요합니다/.test(el.textContent), el.textContent.slice(0, 300));
    let shared = ''; const grab = async (x) => { shared = (x && x.text) || String(x); }; Object.defineProperty(dom.window.navigator, 'share', { value: grab, configurable: true }); Object.defineProperty(dom.window.navigator, 'clipboard', { value: { writeText: grab }, configurable: true });
    const b = el.querySelector('[data-closing-share]'); if (b) await act(async () => { b.click(); await sleep(50); });
    ok('카톡 글에는 «ℹ FR 사진이 필요합니다 — 번호» 로 남는다', new RegExp(`ℹ FR 사진이 필요합니다 — ${cn}`).test(shared), shared);
    await act(async () => root.unmount());
  }

  console.log('[7] 이어진 자리');
  ok('판정은 한 벌 — FR 사진 대상 식이 utils 밖에 없다', (read('src/utils.js').match(/function needsFrPhoto/g) || []).length === 1 && /isFrPhotoMissing/.test(read('src/mir.js')) && /isFrPhotoMissing/.test(read('src/components/WorkClosingChecklist.jsx')));
  ok('컨 상세·App 에 걸려 있다', /<BbFrBox /.test(read('src/components/ContainerDetailModal.jsx')) && /<FrPhotoHost /.test(read('src/App.jsx')));
  ok('현재·보관 항차 두 입구가 같은 함수를 부른다', ((read('src/voyageFold.js') + read('src/firebase.js')).match(/foldBbCargo\(/g) || []).length >= 2);   // 5.82: 손질이 voyageFold.js 로 옮김
  {
    const H = read('public/cone.html'), i = H.indexOf('const _bbOn = {}'), j = H.indexOf('async function fbFetchEdiContainers(');
    const g = new Function('fbFetch', H.slice(i, j) + '\nreturn { coneBbLoad, coneBbRows };')(async (p) => (/fail/.test(p) ? { ok: false, status: 500 } : { ok: true, json: async () => ({ [A]: { on: true }, [B]: { on: false } }) }));
    await g.coneBbLoad('V1', 'loading'); await g.coneBbLoad('fail', 'loading');
    const src = [{ cn: A, fe: 'E' }, { cn: B, fe: 'E' }];
    ok('콘앱도 등록된 FR 만 풀(되돌린 것·못 받은 때는 자료 그대로)', g.coneBbRows(src, 'V1').map((x) => x.fe).join('') === 'FE' && g.coneBbRows(src, 'fail') === src && src[0].fe === 'E');
  }
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { /* 청소 */ }
  console.log(bad ? `✗ ${bad}건 실패` : '✓ 전부 통과'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✗ 연막 실행 실패', e.stderr ? String(e.stderr) : e); process.exit(1); });
