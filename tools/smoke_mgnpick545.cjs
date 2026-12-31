// 5.45 연막검사 — 수석 상황판 맞바꿈 알림에서 «MGN 확정»·«맞교환 확정»(검수사 2026-12-07 16:31 «어차피 수석의 결정이 필요 합니다» · 17:00 «세관 신고자료에 MGN1 MFN2 남아야 합니다»).
//   실자료 고정본 MCSN 647N 10:40(출항 전 · 남음 1) · 16:40(POD 확정 CNTSN 뒤) + 다른 배 셋. 판정은 utils 한 벌(ptkDischargeUnitsOf·mfnSwapSuspectsOf) — 홈·항차·상황판·세관 출력·콘앱이 같은 답.
//   ① 단추 전 ② MGN 확정 ③ 풀기 ④ 맞교환 확정(그림 실물대로) ⑤ 맞교환 풀기 ⑥ 출항 실적과 겹침(두 번 안 뺌) ⑦ 거름(완료 컨·목록 밖·POD 확정) ⑧ 다른 묶음 판정 그대로
//   ⑨ 콘앱 길 ⑩ 다른 배 ⑪ 쓰기(권한·보관소 배·목록 밖·이미 확정·되읽기 불일치·응답 없음·동시 누름) ⑫ 알림 렌더 ⑬ 판·안내·소스 자리.
//   실행 — node tools/smoke_mgnpick545.cjs [저장소 루트]. 번들이 안 묶이면 실패다(건너뜀 없음).
'use strict';
const { verGe } = require('./verGe.cjs');   // 판 번호 견주기 한 벌
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'), path = require('path'), os = require('os');
const { execSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.cwd());
let n = 0, bad = 0;
const ok = (name, cond, d = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${d ? ' — ' + String(typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 500) : ''}`); } };
global.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, __fbShipBayDict: {}, __mirLexicon: {}, __mirLexiconWrite() {}, innerWidth: 1400, innerHeight: 900, location: { search: '', href: '', hostname: 'localhost' }, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };
global.CustomEvent = class { constructor(t, i) { this.type = t; this.detail = i && i.detail; } };
global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
global.sessionStorage = global.localStorage;
global.document = { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, querySelector() { return null; }, getElementById() { return null; }, createElement() { return { style: {}, setAttribute() {}, appendChild() {} }; }, documentElement: { style: {}, setAttribute() {}, classList: { add() {}, remove() {}, contains() { return false; } } }, body: { style: {}, appendChild() {} }, head: { appendChild() {} } };
try { Object.defineProperty(global, 'navigator', { value: { userAgent: 'node', language: 'ko-KR' }, configurable: true }); } catch (e) { /* 이미 있음 */ }
global.fetch = () => Promise.reject(new Error('no net'));
console.warn = () => {};
const TMP = fs.mkdtempSync(path.join(fs.existsSync('/dev/shm/hometmp') ? '/dev/shm/hometmp' : os.tmpdir(), 'fx545_'));
const out = path.join(TMP, 'u.cjs');
execSync(`npx esbuild "${path.join(ROOT, 'tools/smoke_mgnpick545_entry.js')}" --bundle --platform=node --format=cjs --outfile="${out}" --loader:.js=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic --log-level=error --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js --alias:firebase/auth=./tools/stub_fbdb_mem.js --alias:pdfjs-dist/build/pdf=./tools/stub_pdfjs.js`, { cwd: ROOT, stdio: 'inherit' });
const U = require(out);
const clone = (o) => JSON.parse(JSON.stringify(o));
const rd = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const F40 = rd('tools/fixtures/mgnpick545_mcsn647n_1040.json');
const F164 = rd('tools/fixtures/mgnpick545_mcsn647n_1640_after.json');
const others = rd('tools/fixtures/mfnmgn54301_others.json');
const VK = 'MCSN_647N';
//  앱 구독 손질과 같은 길(firebase._postVoyage) — 터미널 계획 자리·내린 순서·자동 맞교환·양하 묶음에 잇기
const sub = (x) => U.attachCatosPlanToSec(U.applyAutoSwap(U.inferDischargePos(U.applyCatosPos(Object.assign(clone(x), { key: VK })))));
const LAST = Math.max(...Object.values(F40.discharge.completed).map((w) => Number(w && w.at) || 0));
const NOW = LAST + 60 * 60000;   // 마지막 완료 한 시간 뒤(베이 44 는 멈춰 있다 — 알림이 뜬 상태)
const RealNow = Date.now; Date.now = () => NOW;   // 판정 안의 Date.now(출항 실적 비교)도 이 시각
//  사건 컨 — 자료에서 찾는다(코드에 박지 않는다)
const S0 = U.mfnSwapSuspectsOf(sub(F40), null, NOW);
const P0 = S0.pairs[0] || {};
const MGN = P0.mgn, MFN = P0.mfn;
console.log(`[0] 고정본 1040 — 맞바꿈 짝 ${S0.pairs.length}건 MFN ${MFN} ↔ MGN 후보 ${MGN} · 계획 ${P0.mgnPos} · 입항 원래 자리 ${P0.mfnOrigPos}`);
ok('고정본 — 짝 1건(MGN 후보는 세관 목록 컨 · 아직 안 내림 · MFN 은 터미널이 내림)', S0.pairs.length === 1 && !!MGN && !!MFN && F40.discharge.records[MGN] && F40.discharge.records[MGN]._customs && !F40.discharge.completed[MGN] && !!F40.discharge.completed[MFN], S0.pairs);
//  한 판의 수 — 홈 진행·수석 머리줄·세관 MFN 출력·마감텔리 OS-IN 을 한 번에
function numbers(v) {
  const D = U.ptkDischargeUnitsOf(v);
  const ss = U.shiftCnSetOf(VK, v);
  const P = U.progressOf(v.discharge, 'discharge', ss, null, v.keepOnboard);
  const cs = U.chiefComputeStats(v.discharge, 'discharge', ss, v.keepOnboard);
  const S = U.mfnSwapSuspectsOf(v, null, NOW);
  const c = U.mgnCountsOf(S.pairs);
  const pk = U.mfnPackOf(v.discharge.mfnList || null, VK, v.info, v);
  const tc = U.ptkContainers(v, 'discharge');
  const OS = U.buildOS(tc, v.discharge.completed, 'discharge', { ports: [], ops: [] }, U.mgnShortRowsOf(v));
  const sm = (k) => OS.rows.reduce((a, r) => a + (r[k] || 0), 0);
  return { set: D.set.size, list: D.listSet.size, mfn: [...D.mfn].sort(), mgn: [...D.mgn].sort(), how: D.mgnWhy ? [...D.mgnWhy.values()].map((w) => w.how) : [],
    home: [P.ptk.done, P.ptk.total], chief: [cs.done, cs.total], pairs: S.pairs.map((p) => ({ mfn: p.mfn, mgn: p.mgn, conf: !!p.confirmed, how: p.how || '', id: p.swapId || '' })), c,
    os: U.mfnOsLine(pk.head, pk.rows.length), mgnLine: U.mfnMgnLine(pk.head), sum: U.mfnSumLine(pk.head, pk.rows.length), rows: pk.rows.map((r) => r.cn).sort(),
    tally: tc.length, osIn: [sm('manifested'), sm('over'), sm('short')], S, D };
}
const strip = (x) => { const { S, D, ...r } = x; return r; };

console.log('[1] 단추 전(출항 전 · 남음 1)');
const B = numbers(sub(F40));
ok(`단추 전 — 총계 ${B.set} = 리스트 ${B.list} + MFN ${B.mfn.length} · 홈 ${B.home.join('/')} · 수석 ${B.chief.join('/')} · MGN 후보 ${B.c.cand} · 세관 «${B.os}»`,
  B.set === 395 && B.list === 393 && B.mfn.length === 2 && B.mgn.length === 0 && B.home[1] - B.home[0] === 1 && B.chief[1] - B.chief[0] === 1 && B.c.cand === 1 && B.c.conf === 0 && B.os === 'MANIFESTED 393 · DISCHARGED 395 · OVER 2' && B.mgnLine === '', strip(B));
ok('단추 전 — 단추는 «MGN 확정»·«맞교환 확정» 둘(짝 있는 후보)', JSON.stringify(U.mgnActionsOf(B.S.pairs[0]).map((a) => a.k)) === '["mgn","swap"]', U.mgnActionsOf(B.S.pairs[0]));

console.log('[2] «MGN 확정»(records 표식 mgn_pick chief)');
const vPick = clone(F40); Object.assign(vPick.discharge.records[MGN], { mgn_pick: 'chief', mgn_picked_by: '김성일', mgn_picked_at: NOW, mgn_pick_mfn: MFN });
const A = numbers(sub(vPick));
ok(`MGN 확정 — 총계 ${A.set} = 리스트 393 + MFN 2 − MGN 1 · 홈 ${A.home.join('/')} · 수석 ${A.chief.join('/')} (남은 것 0)`,
  A.set === 394 && JSON.stringify(A.mgn) === JSON.stringify([MGN]) && A.how[0] === 'chief' && A.home[0] === A.home[1] && A.home[1] === 394 && A.chief[0] === A.chief[1] && A.chief[1] === 394, strip(A));
ok(`MGN 확정 — 세관 출력 «${A.os}» · «${A.sum}» · MFN 행 ${A.rows.length}대 · MGN 줄`, A.os === 'MANIFESTED 393 · DISCHARGED 394 · OVER 2 · SHORT 1' && A.sum === '터미널 394 = 리스트 393 + MFN 2 − MGN 1' && A.rows.length === 2 && A.rows.includes(MFN) && A.mgnLine.includes(MGN) && /^MGN 1대/.test(A.mgnLine), { os: A.os, sum: A.sum, rows: A.rows, mgnLine: A.mgnLine });
ok(`MGN 확정 — 마감텔리 ${A.tally}대 · OS-IN MANIFESTED ${A.osIn[0]} OVER ${A.osIn[1]} SHORT ${A.osIn[2]}`, A.tally === 394 && A.osIn[0] === 393 && A.osIn[1] === 2 && A.osIn[2] === 1, A.osIn);
ok('MGN 확정 — 짝 줄 확정(how chief) · 단추는 «MGN 확정 풀기» 하나', A.pairs.length === 1 && A.pairs[0].conf && A.pairs[0].how === 'chief' && A.pairs[0].mfn === MFN && JSON.stringify(U.mgnActionsOf(A.S.pairs[0]).map((a) => a.k)) === '["unmgn"]', A.pairs);
ok('MGN 확정 — 세관 MFN 목록 종이에 MGN 줄(data-mgn-line) · SHORT 1', (() => { const pk = U.mfnPackOf(null, VK, vPick.info, sub(vPick)); const h = U.generateMfnListHTML(pk.rows, pk.head); return h.includes('data-mgn-line') && h.includes(MGN) && h.includes('SHORT 1'); })());

console.log('[3] «MGN 확정 풀기» — 단추 전과 같은 수');
const vUn = clone(vPick); Object.assign(vUn.discharge.records[MGN], { mgn_pick: null, mgn_picked_by: null, mgn_picked_at: null, mgn_pick_mfn: null });
for (const k of ['mgn_pick', 'mgn_picked_by', 'mgn_picked_at', 'mgn_pick_mfn']) delete vUn.discharge.records[MGN][k];
const R3 = numbers(sub(vUn));
ok('풀기 — 총계·홈·수석·짝·세관 출력이 단추 전과 같다', JSON.stringify(strip(R3)) === JSON.stringify(strip(B)), { R3: strip(R3), B: strip(B) });

console.log('[4] «맞교환 확정»(swapFix 한 줄 + records 표식 mgn_pick swap)');
const ID = `mgn_${MGN}`;
const vSw = clone(F40);
vSw.swapFix = { [ID]: { a: MGN, b: MFN, at: NOW, by: '김성일', why: 'mgnSwap' } };
Object.assign(vSw.discharge.records[MGN], { mgn_pick: 'swap', mgn_picked_by: '김성일', mgn_picked_at: NOW, mgn_pick_mfn: MFN, mgn_swap_id: ID });
const W = numbers(sub(vSw));
ok(`맞교환 확정 — 총계 ${W.set} · 홈 ${W.home.join('/')} · 수석 ${W.chief.join('/')} · 세관 «${W.os}» · 짝 how swap · 단추 «맞교환 풀기»`,
  W.set === 394 && W.home[0] === 394 && W.home[1] === 394 && W.chief[0] === 394 && W.chief[1] === 394 && W.os === A.os && W.mgnLine === A.mgnLine && W.tally === 394 && W.osIn.join() === '393,2,1'
  && W.pairs.length === 1 && W.pairs[0].how === 'swap' && W.pairs[0].id === ID && JSON.stringify(U.mgnActionsOf(W.S.pairs[0]).map((a) => a.k)) === '["unswap"]', strip(W));
//  그림 — 화면들이 쓰는 길(applySwapFix(fullEdiMapOf) → swapSuspectRowsOf)
const drawOf = (v, S) => { const rows = Object.values(U.applySwapFix(U.fullEdiMapOf(v.discharge) || {}, U.swapFixList(v)) || {}); return U.swapSuspectRowsOf(rows, S); };
const posOf = (rows, cn) => { const r = rows.find((x) => x && x.cn === cn); return r ? `${String(r.bay).padStart(2, '0')}-${r.row}-${r.tier}` : ''; };
{
  const v = sub(vSw), rows = drawOf(v, W.S);
  ok(`맞교환 확정 — 베이 그림 실물대로: ${MFN} ${posOf(rows, MFN)}(내림 · 완료) · ${MGN} ${posOf(rows, MGN)}(남음)`, posOf(rows, MFN) === '44-01-86' && posOf(rows, MGN) === '44-09-86' && !!v.discharge.completed[MFN], [posOf(rows, MFN), posOf(rows, MGN)]);
  const vA = sub(vPick), rowsA = drawOf(vA, A.S);
  ok(`MGN 확정도 그림은 같은 자리 — ${MFN} ${posOf(rowsA, MFN)} · ${MGN} ${posOf(rowsA, MGN)}`, posOf(rowsA, MFN) === '44-01-86' && posOf(rowsA, MGN) === '44-09-86', [posOf(rowsA, MFN), posOf(rowsA, MGN)]);
}
//  수집기 2.60 이 넣는 swapFix 한 줄(표식 없음)도 같은 답 — 앱이 넣은 것과 수집기가 넣은 것을 가르지 않는다
const vSw2 = clone(F40); vSw2.swapFix = { '-Pxyz': { a: MGN, b: MFN, at: NOW, by: '수집기' } };
const W2 = numbers(sub(vSw2));
ok('swapFix 한 줄만(records 표식 없음) — 같은 총계·세관 출력 · 짝 how swap · id 그 줄', W2.set === 394 && W2.os === A.os && W2.pairs[0] && W2.pairs[0].how === 'swap' && W2.pairs[0].id === '-Pxyz', strip(W2));
ok('swapFix 한 줄(뒤집은 순서 a=MFN b=MGN)도 같은 답', (() => { const x = clone(F40); x.swapFix = { q: { a: MFN, b: MGN, at: NOW, by: 't' } }; return numbers(sub(x)).set === 394; })());
//  양하 묶음만 받는 진행 숫자(홈·수석 머리줄) — 구독 손질이 묶음에 swapFix 를 잇는다
ok('양하 묶음만 받는 길(progressOf) — swapFix 한 줄을 묶음에서 읽음', (() => { const v = sub(vSw2); const P = U.progressOf(v.discharge, 'discharge', U.shiftCnSetOf(VK, v), null, v.keepOnboard); return P.ptk.total === 394 && P.ptk.done === 394; })());

console.log('[5] «맞교환 풀기» — 단추 전과 같은 수');
const vSwUn = clone(vSw); delete vSwUn.swapFix; for (const k of ['mgn_pick', 'mgn_picked_by', 'mgn_picked_at', 'mgn_pick_mfn', 'mgn_swap_id']) delete vSwUn.discharge.records[MGN][k];
ok('맞교환 풀기 — 단추 전과 같다', JSON.stringify(strip(numbers(sub(vSwUn)))) === JSON.stringify(strip(B)));

console.log('[6] 출항 실적(ATD)과 겹침 — 두 번 빼지 않는다');
for (const [nm, base] of [['MGN 확정', vPick], ['맞교환 확정', vSw]]) {
  const x = clone(base); x.info.atdActual = '2026-12-07 10:24'; const R = numbers(sub(x));
  ok(`${nm} + ATD — 총계 ${R.set} · MGN ${R.mgn.length} · 세관 «${R.os}» · 단추 그대로(풀기)`, R.set === 394 && R.mgn.length === 1 && R.os === A.os && R.pairs.length === 1 && R.pairs[0].conf, strip(R));
}
{
  const x = clone(F40); x.info.atdActual = '2026-12-07 10:24'; const R = numbers(sub(x));
  ok('ATD 만(단추 없음) — 종전 5.44-01 그대로 확정 · how atd · 풀 단추 없음', R.set === 394 && R.pairs[0].how === 'atd' && U.mgnActionsOf(R.S.pairs[0]).length === 0, strip(R));
}

console.log('[7] 거름 — 완료된 컨·목록 밖 컨·POD 확정 컨의 표식은 세지 않는다');
{
  const x = clone(vPick); x.discharge.completed[MGN] = { at: NOW, by: 't', src: 'term' };
  const R = numbers(sub(x));
  ok(`표식이 있어도 완료 기록이 생기면 MGN 아님(내린 컨) — MGN ${R.mgn.length}`, R.mgn.length === 0, strip(R));
  const y = clone(F40); y.discharge.records.ZZZU0000001 = { cn: 'ZZZU0000001', mgn_pick: 'chief' };
  ok('세관 목록 밖 행의 표식 — MGN 아님', !U.ptkDischargeUnitsOf(sub(y)).mgn.has('ZZZU0000001'));
}
{
  const R = numbers(sub(F164));
  ok(`16:40 POD 확정(CNTSN) 자료 — POD 확정 동작 그대로: 총계 ${R.set} · 리스트 ${R.list} · MGN ${R.mgn.length} · 세관 «${R.os}»`, R.set === 394 && R.list === 392 && R.mgn.length === 0 && R.os === 'MANIFESTED 392 · DISCHARGED 394 · OVER 2', strip(R));
  const x = clone(F164); Object.assign(x.discharge.records[MGN], { mgn_pick: 'chief', mgn_picked_by: 't', mgn_picked_at: NOW });
  const R2 = numbers(sub(x));
  ok('16:40 POD 확정 컨에 MGN 표식을 더해도 — POD 확정이 이긴다(평택분 아님 · MGN 0)', R2.set === 394 && R2.mgn.length === 0, strip(R2));
}

console.log('[8] 다른 묶음 판정은 그대로 — 손 확정이 배 전체를 «닫힘»으로 만들지 않는다');
{
  //  한 대만 확정하고, 다른 베이(맞바꿈 근거 없음)는 판정이 바뀌지 않아야 한다 — 짝 수는 확정된 1건뿐
  ok(`확정 뒤 짝은 확정한 그 1건뿐(${A.pairs.length})`, A.pairs.length === 1 && A.pairs[0].mgn === MGN);
  const early = LAST + 60000;   // 마지막 완료 1분 뒤(멈춤 판정 전)
  const x = clone(vPick), v = sub(x);
  const S = U.mfnSwapSuspectsOf(v, null, early);
  ok('확정한 묶음은 멈춤 판정을 기다리지 않고 확정 짝으로 보인다', S.pairs.length === 1 && S.pairs[0].confirmed && S.pairs[0].mgn === MGN, S.pairs);
}

console.log('[9] 콘앱 길(applyDischargeUnits — 양하 records·completed·termWork·mfnList 와 swapFix)');
{
  const cone = (v, sw) => U.applyDischargeUnits([], { keepOnboard: v.keepOnboard || null, swapFix: sw || null, discharge: { records: v.discharge.records, completed: v.discharge.completed, termWork: v.discharge.termWork || {}, mfnList: v.discharge.mfnList || null } }).U;
  const c0 = cone(F40), c1 = cone(vPick), c2 = cone(vSw2, vSw2.swapFix);
  ok(`콘앱 — 단추 전 ${c0.set.size} · MGN 확정 ${c1.set.size}(MGN ${[...c1.mgn].join()}) · swapFix 한 줄 ${c2.set.size}(MGN ${[...c2.mgn].join()}) — 검수앱과 같이 한 대 빠짐`, c0.set.size - c1.set.size === 1 && c1.mgn.has(MGN) && c0.set.size - c2.set.size === 1 && c2.mgn.has(MGN), [c0.set.size, c1.set.size, c2.set.size]);
  const cone_html = fs.readFileSync(path.join(ROOT, 'public/cone.html'), 'utf8');   // 원본(루트 cone.html 은 build.sh 가 dist 에서 복사한 결과)
  ok('콘앱 cone.html — 평택 양하분 입히기·미르 재료에 swapFix 를 같이 넘긴다', (cone_html.match(/swapFix: state\.swapFix \|\| null/g) || []).length >= 2);
}

console.log('[10] 다른 배 셋 — 표식·swapFix 없으면 종전 그대로 · 2.89 통과분 맞교환(목록 밖 두 대)은 MGN 아님');
for (const k of Object.keys(others)) {
  const v = Object.assign(clone(others[k]), { key: k });
  const D = U.ptkDischargeUnitsOf(v), S = U.mfnSwapSuspectsOf(v, null, NOW);
  ok(`${k} — 총계 ${D.set.size} · MGN 0 · 짝 0`, D.mgn.size === 0 && S.pairs.length === 0, { set: D.set.size, mgn: [...D.mgn] });
  //  2.89 맞교환(목록 컨끼리 · 목록 컨 ↔ 안 내린 목록 밖 컨)은 MGN 이 아니다 — 한쪽이 «내린 목록 밖 컨»일 때만
  const recs = Object.keys((v.discharge && v.discharge.records) || {}).filter((cn) => D.listSet.has(cn));
  const comp = (v.discharge && v.discharge.completed) || {};
  const two = recs.filter((cn) => !comp[cn]).slice(0, 2), oneDone = recs.find((cn) => comp[cn]);
  const swTry = (a, b) => { const x = clone(v); x.swapFix = { t: { a, b, at: 1, by: 't' } }; const E = U.ptkDischargeUnitsOf(x); return E.mgn.size === 0 && E.set.size === D.set.size; };
  ok(`${k} — 목록 컨끼리 맞교환(2.89)${oneDone ? '·내린 목록 컨과 맞교환' : ''} — MGN 0 · 총계 그대로`, (two.length < 2 || swTry(two[0], two[1])) && (!oneDone || !two.length || swTry(two[0], oneDone)), { two, oneDone });
}

(async () => {
  console.log('[11] 쓰기 — 메모리 DB(권한·보관소 배·목록 밖·이미 확정·되읽기 불일치·응답 없음·동시 누름)');
  const CHIEF = '김성일', NOBODY = '홍길동';
  const fresh = () => { global.__memdb = { voyages: { [VK]: clone(F40) } }; global.__memlog = []; global.__updDrop = null; global.__updhang = null; global.__setfail = null; };
  const rec = () => global.__memdb.voyages[VK].discharge.records[MGN];
  const tryErr = async (f) => { try { await f(); return null; } catch (e) { return e; } };
  fresh();
  let e = await tryErr(() => U.fbSetMgnPick(VK, MGN, { mfn: MFN }, NOBODY));
  ok('수석·검수사가 아니면 막힘 — 쓰기 0', e && e.chiefOnly && global.__memlog.length === 0, e && e.message);
  e = await tryErr(() => U.fbSetMgnPick('MCSN_647X', MGN, { mfn: MFN }, CHIEF));
  ok('작업 중 목록에 없는 배(보관소로 옮겨짐) — 저장 안 함 · 빈 항차를 만들지 않음', e && /보관소/.test(e.message) && !global.__memdb.voyages.MCSN_647X && !global.__memlog.some((x) => x.op !== 'get'), e && e.message);
  e = await tryErr(() => U.fbSetMgnPick(VK, 'ZZZU0000001', {}, CHIEF));
  ok('세관 목록에 없는 컨 — 저장 안 함(행을 만들지 않음)', e && !global.__memdb.voyages[VK].discharge.records.ZZZU0000001 && global.__memlog.length === 0, e && e.message);
  e = await tryErr(() => U.fbSetMgnPick(VK, MFN, {}, CHIEF));
  ok('이미 내린 컨(완료 기록) — 저장 안 함', e && global.__memlog.length === 0, e && e.message);
  const r1 = await U.fbSetMgnPick(VK, MGN, { mfn: MFN }, CHIEF);
  ok('MGN 확정 저장 — records 의 그 컨에만 표식 넷 · EDI 노드는 손대지 않음', r1 && r1.ok && rec().mgn_pick === 'chief' && rec().mgn_picked_by === CHIEF && rec().mgn_pick_mfn === MFN && !global.__memdb.voyages[VK].discharge.ediContainers[MGN].mgn_pick && global.__memlog.every((x) => x.path.includes(`/records/${MGN}`)), { r1, log: global.__memlog });
  ok('저장 뒤 판정 — 총계 394 · 세관 SHORT 1', (() => { const R = numbers(sub(global.__memdb.voyages[VK])); return R.set === 394 && R.os === A.os; })());
  global.__memlog = [];
  const r2 = await U.fbSetMgnPick(VK, MGN, { mfn: MFN }, CHIEF);
  ok('동시 누름(이미 확정) — 다시 쓰지 않고 누가 했는지 돌려줌', r2 && r2.already && r2.by === CHIEF && global.__memlog.every((x) => x.op === 'get') && rec().mgn_picked_by === CHIEF, r2);
  e = await tryErr(() => U.fbConfirmSwapPair(VK, MGN, MFN, CHIEF));
  ok('MGN 확정된 컨에 맞교환 — 먼저 풀라고 막음', e && /풀/.test(e.message) && !global.__memdb.voyages[VK].swapFix, e && e.message);
  e = await tryErr(() => U.fbClearMgnPick(VK, MGN, NOBODY));
  ok('풀기도 수석·검수사만', e && e.chiefOnly && rec().mgn_pick === 'chief');
  await U.fbClearMgnPick(VK, MGN, CHIEF);
  ok('MGN 확정 풀기 — 표식 넷이 지워지고 단추 전 수', !rec().mgn_pick && !rec().mgn_picked_by && !rec().mgn_picked_at && !rec().mgn_pick_mfn && numbers(sub(global.__memdb.voyages[VK])).set === 395);
  //  되읽기 불일치(서버에 안 닿은 쓰기)
  fresh(); global.__updDrop = () => true;
  e = await tryErr(() => U.fbSetMgnPick(VK, MGN, { mfn: MFN }, CHIEF));
  ok('되읽기 불일치(쓰기가 서버에 안 닿음) — «저장 확인 못 함»으로 던짐', e && e.unverified && !rec().mgn_pick, e && e.message);
  //  응답 없음(시간 초과)
  fresh(); global.__updhang = () => true;
  const t0 = RealNow();
  e = await tryErr(() => U.fbSetMgnPick(VK, MGN, { mfn: MFN }, CHIEF));
  ok(`응답 없음 — 시간 초과로 던짐(${Math.round((RealNow() - t0) / 1000)}초)`, e && e.timeout, e && e.message);
  //  맞교환 확정 — swapFix 한 줄 + 표식을 한 번에(여러 경로 한 update)
  fresh();
  e = await tryErr(() => U.fbConfirmSwapPair(VK, MGN, MFN, NOBODY));
  ok('맞교환 확정 — 수석·검수사만', e && e.chiefOnly && !global.__memdb.voyages[VK].swapFix);
  const s1 = await U.fbConfirmSwapPair(VK, MGN, MFN, CHIEF);
  const sf = (global.__memdb.voyages[VK].swapFix || {})[s1 && s1.id];
  ok(`맞교환 확정 저장 — swapFix/${s1 && s1.id} {a ${sf && sf.a}, b ${sf && sf.b}} + 표식 swap · 쓰기 한 번(한 update)`, s1 && s1.ok && sf && sf.a === MGN && sf.b === MFN && rec().mgn_pick === 'swap' && rec().mgn_swap_id === s1.id && global.__memlog.filter((x) => x.op !== 'get').length === 1, { s1, sf, log: global.__memlog });
  ok('저장 뒤 판정 — 총계 394 · 짝 how swap', (() => { const R = numbers(sub(global.__memdb.voyages[VK])); return R.set === 394 && R.pairs[0].how === 'swap'; })());
  global.__memlog = [];
  const s2 = await U.fbConfirmSwapPair(VK, MGN, MFN, CHIEF);
  ok('맞교환 동시 누름 — 두 줄을 만들지 않음(두 줄이면 다시 맞바뀐다)', s2 && s2.already && Object.keys(global.__memdb.voyages[VK].swapFix).length === 1 && global.__memlog.every((x) => x.op === 'get'), s2);
  e = await tryErr(() => U.fbClearMgnPick(VK, MGN, CHIEF));
  ok('맞교환으로 확정된 컨은 «MGN 확정 풀기»로 못 품(맞교환 풀기로)', e && /맞교환/.test(e.message) && rec().mgn_pick === 'swap');
  await U.fbUndoSwapPair(VK, MGN, s1.id, CHIEF);
  ok('맞교환 풀기 — swapFix 줄과 표식이 함께 지워지고 단추 전 수', !(global.__memdb.voyages[VK].swapFix || {})[s1.id] && !rec().mgn_pick && !rec().mgn_swap_id && numbers(sub(global.__memdb.voyages[VK])).set === 395);
  //  다른 맞교환에 이미 든 컨
  fresh(); global.__memdb.voyages[VK].swapFix = { old: { a: MFN, b: 'ABCU1234567', at: 1, by: 't' } };
  e = await tryErr(() => U.fbConfirmSwapPair(VK, MGN, MFN, CHIEF));
  ok('이미 다른 맞교환에 든 컨 — 저장 안 함', e && Object.keys(global.__memdb.voyages[VK].swapFix).length === 1 && !rec().mgn_pick, e && e.message);
  //  맞교환 되읽기 불일치
  fresh(); global.__updDrop = () => true;
  e = await tryErr(() => U.fbConfirmSwapPair(VK, MGN, MFN, CHIEF));
  ok('맞교환 되읽기 불일치 — 던짐', e && e.unverified, e && e.message);
  //  수집기가 넣은 swapFix 한 줄(표식 없음) 풀기
  fresh(); global.__memdb.voyages[VK].swapFix = { '-Pc': { a: MGN, b: MFN, at: 1, by: '수집기' } };
  await U.fbUndoSwapPair(VK, MGN, '-Pc', CHIEF);
  ok('표식 없는 swapFix 줄도 풀기로 지움', !(global.__memdb.voyages[VK].swapFix || {})['-Pc']);
  fresh();
  e = await tryErr(() => U.fbUndoSwapPair(VK, MGN, 'nope', CHIEF));
  ok('없는 줄 풀기 — 던짐(조용히 넘어가지 않음)', !!e, e && e.message);
  //  02b-2 — 길이 다른 짝은 쓰기 함수도 막는다(화면 단추와 같은 판정 한 벌 — mfnSwapSuspectsOf 의 p.lenDiff · swapLenDiff)
  ok('02b 길이 판정 한 벌 — 45↔22 다름 · 45↔45 같음 · 모르면 막지 않음', U.swapLenDiff('45G1', '22G1') && !U.swapLenDiff('45GE', '45G1') && !U.swapLenDiff('', '22G1'));
  //  02c — 규격 길이 한 벌(sizeLenKnown)로 — 첫 글자만 보던 판정이 틀린 쌍들
  { const allow = [['DCHC', '45G1'], ['RF40', '45R1'], ['FR20', '22P1'], ['M5G1', 'L5G1'], ['l5g1', 'L5G1'], ['45GE', '45G1']];
    const block = [['L5G1', 'L2G1'], ['45G1', '22G1'], ['22G1', '22G1', 'SKHU6001234', 'MRKU1234567']];
    const badA = allow.filter(([a, b]) => U.swapLenDiff(a, b)), badB = block.filter(([a, b, x, y]) => !U.swapLenDiff(a, b, x, y));
    ok('02c 길이 판정 — DCHC↔45G1 · RF40↔45R1 · FR20↔22P1 · M5G1↔L5G1 · l5g1↔L5G1 허용 / L5G1↔L2G1 · 45G1↔22G1 · SKHU 600번대 22G1(40HC)↔22G1 막음 · 모름(빈 값·XXXX) 허용',
      !badA.length && !badB.length && !U.swapLenDiff('XXXX', '22G1') && !U.swapLenDiff('', '45G1'), { badA, badB }); }
  fresh();
  { const d = global.__memdb.voyages[VK].discharge; d.records[MGN].iso = '22G1'; if (d.ediContainers[MGN]) { d.ediContainers[MGN].iso = '22G1'; d.ediContainers[MGN].iso_edi = '22G1'; } }
  { const Sx = U.mfnSwapSuspectsOf(sub(global.__memdb.voyages[VK]), null, NOW); const px = Sx.pairs.find((p) => p.mgn === MGN);
    ok('02b 길이 다른 사본 — 판정 짝에 lenDiff · 화면 단추 «맞교환 확정» 꺼짐(off 글 한 벌)', px && px.lenDiff && U.mgnActionsOf(px).find((a) => a.k === 'swap').off === U.SWAP_LEN_DIFF_TEXT, px); }
  e = await tryErr(() => U.fbConfirmSwapPair(VK, MGN, MFN, CHIEF));
  ok('02b 길이 다른 짝 — fbConfirmSwapPair 도 막음 · 쓰기 0', e && e.message.includes(U.SWAP_LEN_DIFF_TEXT) && global.__memlog.length === 0 && !global.__memdb.voyages[VK].swapFix && !rec().mgn_pick, e && e.message);
  fresh(); global.__memdb.voyages[VK].discharge.completed[MFN].at = NOW - 60000;   // 방금 내림 — 멈춤 판정 전이라 짝이 아직 없다
  e = await tryErr(() => U.fbConfirmSwapPair(VK, MGN, MFN, CHIEF));
  ok('02b 판정에 없는 짝 — 쓰지 않음(화면과 같은 판정)', e && /짝 판정에 없/.test(e.message) && global.__memlog.length === 0, e && e.message);
  //  02b-1 — 저장 실패 알림 글 한 벌. 권한(chiefOnly)은 듣는 곳이 없으니 글이 있어야 한다 · 조회만은 App 띠
  { const eC = await tryErr(() => U.fbSetMgnPick(VK, MGN, {}, NOBODY));
    ok('02b 권한 막힘(chiefOnly)도 알림 글이 있다(조용히 끝나지 않음) · 조회만(viewOnly)은 빈 글(App 띠)', eC && eC.chiefOnly && /수석·검수사만/.test(U.mgnSaveErrText(eC)) && U.mgnSaveErrText({ viewOnly: true, message: 'x' }) === '' && /시간/.test(U.mgnSaveErrText({ timeout: true, message: '12초 안에 서버 확인을 못 받았습니다' }) + '시간'), U.mgnSaveErrText(eC)); }
  { const chiefSrc = fs.readFileSync(path.join(ROOT, 'src/pages/ChiefDashboard.jsx'), 'utf8');
    ok('02b 알림 단추 catch — mgnSaveErrText 한 벌로 alert(chiefOnly 를 건너뛰는 조건 없음)', /const _t = mgnSaveErrText\(err\); if \(_t\) alert\(_t\);/.test(chiefSrc) && !/!err\.chiefOnly/.test(chiefSrc)); }

  console.log('[12] 수석 상황판 알림 렌더 — 단추는 수석·검수사에게만');
  const R = (props) => U.renderToStaticMarkup(U.React.createElement(U.SwapSuspectAlert, { nowMin: Math.floor(NOW / 60000), ...props }));
  const h0 = R({ voyage: sub(F40) });
  const h1 = R({ voyage: sub(F40), voyageKey: VK, actor: CHIEF, canAct: true });
  const h2 = R({ voyage: sub(vPick), voyageKey: VK, actor: CHIEF, canAct: true });
  const h3 = R({ voyage: sub(vSw), voyageKey: VK, actor: CHIEF, canAct: true });
  const h4 = R({ voyage: (() => { const x = clone(F40); x.info.atdActual = '2026-12-07 10:24'; return sub(x); })(), voyageKey: VK, actor: CHIEF, canAct: true });
  ok('단추 권한 없음 — 알림만(단추 없음 · 종전 글)', /animate-pulse/.test(h0) && h0.includes('맞바꿈 의심 1건') && !/data-mgn-act=/.test(h0), h0.slice(0, 300));
  ok('수석 — «MGN 확정»·«맞교환 확정» 단추', /data-mgn-act="mgn"/.test(h1) && /data-mgn-act="swap"/.test(h1) && h1.includes('MGN 확정') && h1.includes('맞교환 확정'), h1.slice(0, 900));
  ok('MGN 확정 뒤 — «MGN 1대 확정» · «MGN 확정 풀기» 단추 · 누가 했는지', h2.includes('MGN 1대 확정') && /data-mgn-act="unmgn"/.test(h2) && !/data-mgn-act="mgn"/.test(h2) && h2.includes(CHIEF), h2.slice(0, 900));
  ok('맞교환 확정 뒤 — «맞교환 풀기» 단추', /data-mgn-act="unswap"/.test(h3) && !/data-mgn-act="swap"/.test(h3), h3.slice(0, 900));
  ok('출항 실적으로 확정 — 풀 단추 없음 · «출항 실적으로 확정» 글', !/data-mgn-act=/.test(h4) && h4.includes('출항 실적으로 확정'), h4.slice(0, 900));

  console.log('[13] 판·안내·소스 자리');
  const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const ut = src('src/utils.js'), chief = src('src/pages/ChiefDashboard.jsx'), fb = src('src/firebase.js');
  const note = U.APP_NOTE.replace(/^\[수석\]\s*/, '');
  ok(`버전 ${U.APP_VERSION} · APP_NOTE(5.45 면 «[수석]» 표지 · 다음 판은 그 판 표지) · 두 문장 이내 · 120자 미만`, (U.APP_VERSION === 'TallyOne 5.45' ? /^\[수석\] 5\.45 /.test(U.APP_NOTE) : verGe(U.APP_VERSION, '5.46')) && (note.match(/[.?!](\s|$)/g) || []).length <= 2 && U.APP_NOTE.length < 120 && !/[\\/']/.test(U.APP_NOTE), U.APP_NOTE);
  const help = src('src/data/helpData.js') + src('src/data/helpDataChief.js');
  ok('안내(helpData·helpDataChief) — 5.45 MGN 확정·맞교환 확정·풀기', /5\.45/.test(help) && help.includes('MGN 확정') && help.includes('맞교환 확정') && help.includes('풀기'));
  ok('수석 상황판 — 컴 카드·폰 시트(LiveShipCard)만 단추(폰 카드 안은 단추 없음 — 카드 자체가 단추)', /<SwapSuspectAlert voyage=\{voyage\} nowMin=\{nowMin\} voyageKey=\{v\.key\} actor=\{actor\} canAct=\{canAct\}/.test(chief) && /<SwapSuspectAlert voyage=\{voyage\} nowMin=\{nowMin\} className="text-xs mt-1\.5" \/>/.test(chief));
  ok('리스트 다시 올리기가 표식을 지키는 칸(_FIELD_WORK_KEYS·_FIELD_WORK_SIGNS)에 mgn_pick', /'mgn_pick', 'mgn_picked_by', 'mgn_picked_at', 'mgn_pick_mfn', 'mgn_swap_id'/.test(fb) && /_FIELD_WORK_SIGNS = \[[^\]]*'mgn_pick'/.test(fb));
  ok('POD 확정(fbPickPod·fbClearPickPod) 몸통은 이 판에서 손대지 않음', /export async function fbPickPod\(voyageKey, mode, cn, srcKey, podValue, by\) \{\n  assertCanWork\('POD 확정'\);/.test(fb));
  Date.now = RealNow;
  console.log(`\n5.45 MGN 확정·맞교환 확정 연막검사 ${n - bad}/${n} 통과`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('✘ 연막검사 실행 실패 — ' + (e && e.stack || e)); process.exit(1); });
