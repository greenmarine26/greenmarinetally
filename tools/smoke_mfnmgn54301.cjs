// 5.43-01 연막검사 — 터미널이 내린 목록 밖 컨은 MFN(추가분 아님) · 같은 베이의 남은 목록 컨은 «MGN 후보 — 맞바꿈 의심». 실자료 고정본 MCSN 647N(2026-12-07 02:09 GET) + 다른 배 셋(02:25 GET).
//   검수사 2026-12-07 02:08 «1 34/35 -1 +1 35/35 아닌가요?» · 02:21 «MFN 1 MGN 1이 맞을것 같습니다» · 02:23 «이안에 표기 … 수석 상황판 깜박이면서».
//   ① 양하 유닛 한 벌(총계·MFN·추가분) ② 표식·대수 글 ③ 터미널 계획 자리 ④ 맞바꿈 의심 판정 ⑤ 홈 베이 카드 수 ⑥ 자료별 대조·진단 ⑦ MFN 목록·마감텔리 ⑧ 콘앱 길(applyDischargeUnits)
//   ⑨ 시프팅 컨은 MFN 아님 ⑩ 세관 목록 없는 배·EDI 평택분·누락 표식은 종전 그대로 ⑪ 작업 중(남은 목록 컨이 MFN 보다 많음)은 말하지 않음 ⑫ 다른 배 전후 같음 ⑬ 수석 상황판 알림 렌더 ⑭ 화면 소스 자리.
//   실행 — node tools/smoke_mfnmgn54301.cjs [저장소 루트]. 번들이 안 묶이면 실패다(건너뜀 없음).
'use strict';
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'), path = require('path'), os = require('os');
const { execSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.cwd());
let n = 0, bad = 0;
const _pending = [];   // 02f-1: 엑셀 읽기(비동기) 검사를 끝에서 기다린다
const ok = (name, cond, d = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${d ? ' — ' + String(typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 400) : ''}`); } };
global.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, __fbShipBayDict: {}, __mirLexicon: {}, __mirLexiconWrite() {}, innerWidth: 1400, innerHeight: 900, location: { search: '', href: '', hostname: 'localhost' }, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };
global.CustomEvent = class { constructor(t, i) { this.type = t; this.detail = i && i.detail; } };
global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
global.sessionStorage = global.localStorage;
global.document = { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, querySelector() { return null; }, getElementById() { return null; }, createElement() { return { style: {}, setAttribute() {}, appendChild() {} }; }, documentElement: { style: {}, setAttribute() {}, classList: { add() {}, remove() {}, contains() { return false; } } }, body: { style: {}, appendChild() {} }, head: { appendChild() {} } };
try { Object.defineProperty(global, 'navigator', { value: { userAgent: 'node', language: 'ko-KR' }, configurable: true }); } catch (e) { /* 이미 있음 */ }
global.fetch = () => Promise.reject(new Error('no net'));
const _warn = console.warn; console.warn = () => {};
const TMP = fs.mkdtempSync(path.join(fs.existsSync('/dev/shm/hometmp') ? '/dev/shm/hometmp' : os.tmpdir(), 'fx54301_'));
const out = path.join(TMP, 'u.cjs');
execSync(`npx esbuild "${path.join(ROOT, 'tools/smoke_mfnmgn54301_entry.js')}" --bundle --platform=node --format=cjs --outfile="${out}" --loader:.js=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic --log-level=error --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js --alias:firebase/auth=./tools/stub_fbdb_mem.js --alias:pdfjs-dist/build/pdf=./tools/stub_pdfjs.js`, { cwd: ROOT, stdio: 'inherit' });
const U = require(out);
const clone = (o) => JSON.parse(JSON.stringify(o));
const fx = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/mfnmgn54301_mcsn647n.json'), 'utf8'));
const others = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/mfnmgn54301_others.json'), 'utf8'));

//  고정본에서 사건 컨을 찾는다(코드에 박지 않는 판정을 자료로 확인한다) — 세관 목록에 없고 완료 기록만 있는 컨 · 그 컨의 터미널 계획 베이에 남은 세관 컨
const sec = fx.discharge;
const ss = U.shiftCnSetOf('MCSN_647N', fx);
const termOnly = Object.keys(sec.completed).filter((cn) => !(sec.records[cn] && sec.records[cn]._customs) && !ss.has(cn));
const MFN = termOnly[0];
const pos = U.catosDisPosOf(fx, MFN);
const left = Object.values(sec.ediContainers).filter((c) => c && c.bay === (pos && pos.bay) && !sec.completed[c.cn]).map((c) => c.cn);
const MGN = left[0];
console.log(`[0] 고정본 — 완료 기록만 있는 세관 밖 컨 ${termOnly.length}대(${termOnly.join()}) · 터미널 계획 ${pos && pos.pos} · 그 베이 남은 세관 컨 ${left.join()}`);
ok('고정본 — 시프팅 빼고 세관 밖 완료 컨 1대 · 터미널 계획 베이 44 · 그 베이에 남은 세관 컨 1대', termOnly.length === 1 && pos && pos.bay === '44' && pos.pos === '44-09-94' && left.length === 1, { termOnly, pos, left });

console.log('[1] 양하 유닛 한 벌');
const D = U.ptkDischargeUnitsOf(fx);
ok('세관 393 + MFN 1 = 394 · 추가분 0 (종전 394 = 세관 393 + 추가분 1)', D.basis === 'customs' && D.set.size === 394 && D.listSet.size === 393 && D.mfn.size === 1 && D.mfn.has(MFN) && D.extra.size === 0, { set: D.set.size, list: D.listSet.size, mfn: [...D.mfn], extra: [...D.extra] });
ok('MFN 항목 — 터미널이 내림(fromTerm) · 자리 터미널 계획 44-09-94 · 입항 원래 자리 44-09-86(양하 EDI 원문) · 원래 도착항 톈진', (() => { const it = D.mfnItems.get(MFN); return it && it.fromTerm && it.pos === '44-09-94' && it.bay === '44' && it.row === '09' && it.tier === '94' && it.posSrc === 'term' && it.pod === 'KRPTK' && it.orig && it.orig.pos === '44-09-86' && it.dest === 'CNTXG' && /^45/.test(it.iso); })(), D.mfnItems.get(MFN));

console.log('[2] 표식·대수 글');
const mk = U.markDischargeUnit({ cn: MFN }, D);
ok('표식 — _mfn 이 붙고 «추가분» 표식은 없다', mk._mfn === true && !mk._extraOfList, mk);
ok('총계 글 «(리스트 393 + MFN 1)» · 추가분 글 없음', U.mfnNote(D.mfn.size, D.set.size, D.extra.size) === '(리스트 393 + MFN 1)' && U.extraOfListNote(D.extra.size, D.basis) === '', U.mfnNote(D.mfn.size, D.set.size, D.extra.size));
const P = U.progressOf(sec, 'discharge', ss, null, fx.keepOnboard);
ok('진행 숫자(홈 카드·수석 통계) — 평택분 394 · MFN 1 · 추가분 0', P.ptk.total === 394 && P.mfnN === 1 && P.mfnExtraN === 0, { ptk: P.ptk, mfnN: P.mfnN, ex: P.mfnExtraN });

console.log('[3] 터미널 계획 자리');
const bare = U.dischargeUnitBareRow(fx, MFN);
ok('행이 없는 MFN 유닛의 맨 행 — 베이 44 · 줄 09 · 단 94', bare.bay === '44' && bare.row === '09' && bare.tier === '94', bare);
ok('계획에 없는 컨은 자리 없음(null)', U.catosDisPosOf(fx, 'ZZZZ0000000') === null && U.catosDisPosOf({}, MFN) === null);

console.log('[4] 맞바꿈 의심 판정 한 벌');
const LAST = Math.max(...Object.values(sec.completed).map((w) => Number(w && w.at) || 0));
const NOW = LAST + 60 * 60000;   // 고정본 마지막 완료 한 시간 뒤(베이 44 작업은 멈춰 있다)
const S = U.mfnSwapSuspectsOf(fx, null, NOW);
ok('짝 하나 — MGN 후보 = 베이 44 에 남은 세관 컨(계획 44-01-86) · MFN = 터미널이 내린 컨(입항 44-09-86) · 묶음 (44)', S.pairs.length === 1 && S.pairs[0].mgn === MGN && S.pairs[0].mfn === MFN && S.pairs[0].label === '(44)' && S.pairs[0].mfnPos === '44-09-94' && S.pairs[0].mfnOrigPos === '44-09-86' && S.pairs[0].mgnPos === '44-01-86', S.pairs);
ok('그 베이 묶음을 일하는 중이면(마지막 완료 15분 안) 말하지 않는다', U.mfnSwapSuspectsOf(fx, null, Number(sec.completed[MFN].at) + 5 * 60000).pairs.length === 0);
ok('글 — «MGN 후보 — 목록엔 있으나 화물 없음 · 맞바꿈 의심 <MFN>»', U.mgnSwapText(S.pairs[0]) === `MGN 후보 — 목록엔 있으나 화물 없음 · 맞바꿈 의심 ${MFN}`, U.mgnSwapText(S.pairs[0]));
ok('판정은 대수를 바꾸지 않는다 — MGN 후보도 평택분에 그대로', D.set.has(MGN) && D.listSet.has(MGN));

console.log('[5] 홈 베이 카드 수');
const comp = sec.completed;
const cellsOf = (fb) => { const bayOf = U.planBayIndexOf(sec, fb); const m = new Map(); for (const cn of P.set) { const b = bayOf(cn); const e = m.get(b) || { bay: b, n: 0, done: 0 }; e.n += 1; if (comp[cn]) e.done += 1; m.set(b, e); } return [...m.values()]; };
const g0 = U.bayGroupsOf(cellsOf(null)).find((g) => g.key === 44);
const noPos0 = cellsOf(null).find((c) => c.bay < 0);
const g1 = U.bayGroupsOf(cellsOf(S.mfnPos)).find((g) => g.key === 44);
const w = U.bayCardSwapOf(g1, S, comp, P.set);
ok('종전 카드 (44) 34/35 · 1대 남음 · MFN 은 «자리 없음» 칸', g0 && g0.done === 34 && g0.n === 35 && noPos0 && noPos0.n === 1, { g0, noPos0 });
ok('고친 카드 (44) 35/35 · 0대 남음 · 표식 MFN +1 · MGN 후보 −1', g1.n === 36 && g1.done === 35 && w.n === 35 && w.done === 35 && w.mfn.join() === MFN && w.mgn.join() === MGN && w.pairs.length === 1, { g1: { n: g1.n, done: g1.done }, w: { n: w.n, done: w.done, mfn: w.mfn, mgn: w.mgn } });
const gOther = U.bayGroupsOf(cellsOf(S.mfnPos)).filter((g) => g.key !== 44);
const gOther0 = U.bayGroupsOf(cellsOf(null)).filter((g) => g.key !== 44);
ok('다른 베이 카드는 종전과 같다(묶음·수·표식 없음)', JSON.stringify(gOther.map((g) => [g.label, g.n, g.done])) === JSON.stringify(gOther0.map((g) => [g.label, g.n, g.done])) && gOther.every((g) => { const x = U.bayCardSwapOf(g, S, comp, P.set); return !x.mfn.length && !x.mgn.length && x.n === g.n && x.done === g.done; }));
ok('workBays 의 베이 묶음은 utils 한 벌을 다시 내보낸 것', U.workBayGroupsOf === U.bayGroupsOf);

console.log('[6] 자료별 대조 · 진단');
const R = U.reconcileSources(fx, 'discharge', { voyageKey: 'MCSN_647N' });   // 지금 시각 — 고정본보다 늦다(작업 멈춤)
ok('자료별 대조 — 앱 394 · MFN 1(터미널 계획 자리 · 중국행 주의 1) · 맞바꿈 의심 1건', R.app === 394 && R.mfn && R.mfn.n === 1 && R.mfn.china === 1 && R.mfn.items[0].bay === '44' && R.swap.length === 1 && R.swap[0].mgn === MGN, { app: R.app, mfn: R.mfn, swap: R.swap });
const ediPtk = {}; for (const [k, e] of Object.entries(sec.ediContainers)) if (e && /KRPTK/.test(e.pod || '')) ediPtk[e.cn || k] = e;
const dg = U.runDiagnostics({ ediContainers: ediPtk, listRecords: sec.records, xrayList: {}, mode: 'discharge', carrier: '', voyage: fx, voyageKey: 'MCSN_647N' });
const sr = dg.find((a) => a.code === 'source_recon');
ok('진단 — 자료별 대조 경고에 «맞바꿈 의심 1건(MGN 후보 … ↔ MFN … · 베이 (44))» · 음성에도', sr && sr.level === 'warning' && sr.msg.includes(`맞바꿈 의심 1건(MGN 후보 ${MGN} ↔ MFN ${MFN} · 베이 (44))`) && /맞바꿈 의심 1건/.test(sr.voice), sr && { level: sr.level, msg: sr.msg, voice: sr.voice });

console.log('[7] MFN 목록 · 마감텔리');
const pack = U.mfnPackOf(null, 'MCSN_647N', fx.info, fx);
ok('MFN 목록 1줄 · 선내위치 44-09-94 · 머리 «터미널 394 = 리스트 393 + MFN 1»', pack.rows.length === 1 && pack.rows[0].cn === MFN && pack.rows[0].pos === '44-09-94' && U.mfnSumLine(pack.head, 1) === '터미널 394 = 리스트 393 + MFN 1', { rows: pack.rows, head: pack.head });
const tc = U.ptkContainers(fx, 'discharge');
const tcM = tc.find((c) => c.cn === MFN);
ok('마감텔리 평택 양하분 394 · 그 컨은 MFN 표식(추가분 아님)', tc.length === 394 && tcM && tcM._mfn === true && !tcM._extraOfList, { n: tc.length, row: tcM });

console.log('[8] 콘앱 길(applyDischargeUnits — 콘앱은 records·completed·termWork 만 받는다)');
const coneV = { keepOnboard: fx.keepOnboard || null, discharge: { records: sec.records, completed: sec.completed, termWork: sec.termWork || {}, mfnList: null } };
const coneRows = Object.values(sec.ediContainers).map((e) => ({ ...e, _mode: 'discharge' }));
const AU = U.applyDischargeUnits(coneRows, coneV, ss);
const coneM = AU.rows.find((r) => r.cn === MFN);
ok('콘앱도 같은 한 벌 — 394 · MFN 1(같은 컨) · 추가분 0', AU.U.set.size === 394 && AU.U.mfn.size === 1 && AU.U.mfn.has(MFN) && AU.U.extra.size === 0 && coneM && coneM._mfn === true, { set: AU.U.set.size, mfn: [...AU.U.mfn], extra: [...AU.U.extra] });

console.log('[9] 시프팅 컨은 MFN 이 아니다');
const shiftDone = Object.keys(sec.completed).filter((cn) => !(sec.records[cn] && sec.records[cn]._customs) && ss.has(cn));
ok(`고정본 시프팅 완료 ${shiftDone.length}대 — MFN·추가분 어디에도 없다`, shiftDone.length >= 10 && shiftDone.every((cn) => !D.mfn.has(cn) && !D.extra.has(cn) && !D.set.has(cn)), shiftDone);
{
  const cn = shiftDone[0];
  const bare1 = { discharge: clone(sec), restowList: { [cn]: fx.restowList[cn] } };   // 항차 키 없이 — 선사 시프팅 목록만 보고도 뺀다
  const bare2 = { discharge: clone(sec), catosPlan: { shift: { [cn]: { from: '440888' } } } };   // 터미널 시프팅 예정만
  const bare3 = { discharge: clone(sec) };   // 시프팅을 알 수 없는 반쪽 항차 — 판정 목록에는 들지만 유닛 한 벌은 넘겨받은 시프팅 집합으로 뺀다
  ok('선사 시프팅 목록(restowList)에 있으면 MFN 항목이 아니다', !U.mfnTermItemsOf(bare1, {})[cn]);
  ok('터미널 시프팅 예정(catosPlan.shift)에 있으면 MFN 항목이 아니다', !U.mfnTermItemsOf(bare2, {})[cn]);
  const D3 = U.ptkDischargeUnitsOf(bare3, ss);
  ok('넘겨받은 시프팅 집합으로 유닛 한 벌이 뺀다(MFN·추가분 아님)', !D3.mfn.has(cn) && !D3.extra.has(cn));
}

console.log('[10] 종전 그대로인 갈래');
{
  const v = clone(fx); for (const r of Object.values(v.discharge.records)) if (r) delete r._customs;
  const Dl = U.ptkDischargeUnitsOf(v);
  ok('세관 목록이 없는 배(basis list) — 종전대로 추가분 1 · MFN 0 · 맞바꿈 의심 없음', Dl.basis === 'list' && Dl.extra.has(MFN) && Dl.mfn.size === 0 && U.mfnSwapSuspectsOf(v).pairs.length === 0, { basis: Dl.basis, extra: [...Dl.extra], mfn: [...Dl.mfn] });
}
{
  const v = clone(fx); v.discharge.ediContainers[MFN] = { cn: MFN, pod: 'KRPTK', pol: 'PHDVO', bay: '44', row: '09', tier: '94', iso: '45G1', fe: 'E' };
  const De = U.ptkDischargeUnitsOf(v);
  ok('EDI 평택분인데 세관 밖이면 종전대로 추가분(4.20)', De.extra.has(MFN) && !De.mfn.has(MFN), { extra: [...De.extra], mfn: [...De.mfn] });
}
{
  const v = clone(fx); v.discharge.completed[MFN] = { flag: 'missing', at: 1 };
  const Dm = U.ptkDischargeUnitsOf(v);
  ok('완료 기록의 누락 표식(flag missing)은 내린 컨이 아니다 — 추가분 아님 · 터미널 양하 계획에 있으니 양하 예정 MFN(5.44-01 덧붙임 7) · 남은 컨 · 짝 없음', !Dm.extra.has(MFN) && Dm.mfn.has(MFN) && Dm.mfnItems.get(MFN).termPlanOnly === true && Dm.set.size === 394 && U.mfnSwapSuspectsOf(v).pairs.every((p) => p.mfn !== MFN));
  { const v2 = clone(v); delete v2.catosPlan.dis[MFN]; const Dm2 = U.ptkDischargeUnitsOf(v2); ok('누락 표식 + 터미널 계획에도 없으면 MFN·추가분 아님 · 393(종전)', !Dm2.mfn.has(MFN) && !Dm2.extra.has(MFN) && Dm2.set.size === 393); }
}
{
  const v = clone(fx); v.discharge.ediContainers[MFN] = { cn: MFN, pod: 'CNTXG', pol: 'PHDVO', bay: '18', row: '05', tier: '90', iso: '45G1', fe: 'E' };
  const it = U.mfnTermItemsOf(v, {})[MFN];
  ok('EDI 에 평택 아닌 POD 로 있던 컨 — MFN · 원래 도착항(dest) 톈진 · 자리는 터미널 계획', it && it.fromTerm && it.dest === 'CNTXG' && it.pos === '44-09-94' && it.iso === '45G1', it);
}

console.log('[11] 작업 중이면 말하지 않는다');
{
  const v = clone(fx);
  const other = Object.values(v.discharge.ediContainers).find((c) => c && c.bay === '44' && v.discharge.completed[c.cn] && c.cn !== MFN);
  delete v.discharge.completed[other.cn];
  const S2 = U.mfnSwapSuspectsOf(v, null, NOW);
  ok('같은 베이에 목록 컨이 MFN 보다 많이 남으면(2 > 1 — 내린 수가 계획 수에 못 미침) 맞바꿈 의심 없음', S2.pairs.length === 0, S2.pairs);
}
{
  //  여러 대 — 같은 베이의 다른 완료 세관 컨 하나를 «목록 밖 · 터미널이 내린 컨»으로(세관 행·EDI 칸을 뺀다 — 입항 원래 자리는 원문에 남는다), 또 하나를 «안 내림»으로
  const v = clone(fx);
  const b44 = Object.values(v.discharge.ediContainers).filter((c) => c && c.bay === '44' && v.discharge.completed[c.cn] && c.cn !== MFN).map((c) => c.cn).sort();
  const Y = b44[0], Z = b44[1];
  delete v.discharge.records[Y]; delete v.discharge.ediContainers[Y]; delete v.discharge.completed[Z];
  v.catosPlan = { ...v.catosPlan, dis: { ...v.catosPlan.dis, [Y]: '440596' } };   // 02d: 짝 근거 — 터미널 계획 자리가 입항 자리와 어긋난 MFN(실사건처럼 허공 칸)
  const S3 = U.mfnSwapSuspectsOf(v, null, NOW);
  const D3 = U.ptkDischargeUnitsOf(v);
  ok(`여러 대 — MFN 2(${MFN}·${Y}) · 남은 목록 컨 2(${MGN}·${Z}) → 짝 둘 · 한 컨에 한 짝`, D3.mfn.size === 2 && S3.pairs.length === 2 && new Set(S3.pairs.map((p) => p.mfn)).size === 2 && S3.pairs.map((p) => p.mgn).sort().join() === [MGN, Z].sort().join() && S3.pairs.every((p) => p.mfnOrigPos), S3.pairs);
}

console.log('[11-2] 양하 베이 그림 — 계획 자리는 양하된 칸 «MFN» · 입항 원래 자리에 남은 목록 컨 «MGN»');
{
  const rows = Object.values(U.fullEdiMapOf(sec));
  const r2 = U.swapSuspectRowsOf(rows, S);
  const a0 = rows.find((r) => r.cn === MFN), b0 = rows.find((r) => r.cn === MGN), a1 = r2.find((r) => r.cn === MFN), b1 = r2.find((r) => r.cn === MGN);
  const at = (r) => `${r.bay}-${r.row}-${r.tier}`;
  ok('종전 그림 — MFN 은 입항 자리 44-09-86(톈진행) · 목록 컨은 계획 44-01-86', at(a0) === '44-09-86' && at(b0) === '44-01-86', [at(a0), at(b0)]);
  ok('고친 그림 — MFN 은 44-01-86(완료 → 양하된 칸) «MFN» · 목록 컨은 44-09-86 «MGN»', at(a1) === '44-01-86' && a1._swapMark === 'MFN' && !!sec.completed[MFN] && at(b1) === '44-09-86' && b1._swapMark === 'MGN' && !sec.completed[MGN] && b1._swapPlan === '44-01-86', [at(a1), a1._swapMark, at(b1), b1._swapMark]);
  const cellN = new Map(); for (const r of r2) if (r && r.bay) { const k = at(r); cellN.set(k, (cellN.get(k) || 0) + 1); }
  ok('겹치는 칸이 생기지 않는다 · 다른 컨 자리는 그대로 · 원본 배열은 안 바뀜', [...cellN.values()].every((x) => x === 1) === [...(() => { const m = new Map(); for (const r of rows) if (r && r.bay) { const k = at(r); m.set(k, (m.get(k) || 0) + 1); } return m.values(); })()].every((x) => x === 1)
    && r2.length === rows.length && r2.filter((r) => r.cn !== MFN && r.cn !== MGN).every((r, i) => r === rows.filter((x) => x.cn !== MFN && x.cn !== MGN)[i]) && at(rows.find((r) => r.cn === MGN)) === '44-01-86');
  ok('짝이 없으면 받은 배열 그대로', U.swapSuspectRowsOf(rows, { pairs: [] }) === rows);
  //  실제 그림(BayPlan) — 두 칸에 표식이 그려진다
  let html = '';
  try { html = U.renderToStaticMarkup(U.React.createElement(U.BayPlan, { containers: r2.filter((r) => r && String(r.bay) === '44'), compMap: sec.completed, xrayMap: {}, restowMap: {}, mode: 'discharge', shipImo: fx.info.imo, shipName: fx.info.vsl, voyageInfo: fx.info, onOpenContainer() {} })); } catch (e) { html = 'ERR ' + e.message; }
  const marks = (html.match(/data-swap-mark="(MFN|MGN)"/g) || []);
  ok('베이 그림 렌더 — «MFN»·«MGN» 표식 두 칸', marks.length === 2 && marks.some((m) => /MFN/.test(m)) && marks.some((m) => /MGN/.test(m)), html.slice(0, 300));
}

console.log('[11-3] 02b — 터미널 출처만 · 시각 없는 기록 · 트윈 엇갈림 짝 · 분 시계');
{
  const v = clone(fx); v.discharge.completed[MFN] = { ...v.discharge.completed[MFN], src: '' }; delete v.discharge.termSeen[MFN];
  const Dh = U.ptkDischargeUnitsOf(v);
  ok('검수원이 손으로 넣은 완료(src 가 term 아님 · 터미널 기록 없음)는 MFN 이 아니다 — 종전대로 추가분 1 · 맞바꿈 의심 없음', Dh.extra.has(MFN) && !Dh.mfn.has(MFN) && Dh.set.size === 394 && U.mfnSwapSuspectsOf(v, null, NOW).pairs.length === 0, { extra: [...Dh.extra], mfn: [...Dh.mfn] });
  const v2 = clone(fx); v2.discharge.completed[MFN] = { ...v2.discharge.completed[MFN], src: '' };
  ok('손 완료라도 터미널이 본 기록(termSeen)이 있으면 터미널 출처 — MFN', !!fx.discharge.termSeen[MFN] && U.ptkDischargeUnitsOf(v2).mfn.has(MFN));
  const v3 = clone(fx); v3.discharge.completed = Object.assign({}, v3.discharge.completed, { ABCU1234560: { at: 1, by: '검수' } });
  ok('오타 번호 손 완료(목록·EDI·터미널 기록 없음)는 추가분', U.ptkDischargeUnitsOf(v3).extra.has('ABCU1234560') && !U.ptkDischargeUnitsOf(v3).mfn.has('ABCU1234560'));
  const v4 = clone(fx); const o44 = Object.values(v4.discharge.ediContainers).find((c) => c && c.bay === '44' && v4.discharge.completed[c.cn] && c.cn !== MFN); v4.discharge.completed[o44.cn] = { ...v4.discharge.completed[o44.cn] }; delete v4.discharge.completed[o44.cn].at;
  ok('그 베이 내린 컨 하나라도 시각(at)이 없으면 멈췄는지 모른다 — 판정하지 않는다', U.mfnSwapSuspectsOf(v4, null, NOW).pairs.length === 0);
  const v5 = clone(fx); v5.discharge.completed[MFN] = true;
  ok('MFN 완료 기록에 시각이 없어도(값 true) 판정하지 않는다', U.mfnSwapSuspectsOf(v5, null, NOW).pairs.length === 0);
}
{
  //  트윈 엇갈림 — 20피트 목록 A 37-01-82 · B 39-01-82 남음, MFN X 입항 39-03-82 · 터미널 계획 39-01-82, MFN Y 입항 37-03-82 · 터미널 계획 37-01-82(합성 — 실 배는 아니다)
  const T0 = 1796500000000;
  const cust = (cn) => ({ cn, _customs: true, _source: 'c.xls', iso: '22G1', fe: 'E', pod: 'KRPTK', pol: 'PHDVO', op: 'MAE' });
  const edi = (cn, bay, row, tier, pod) => ({ cn, bay, row, tier, iso: '22G1', fe: 'E', pod, pol: 'PHDVO', op: 'MAE' });
  const mk = (bDone) => ({
    key: 'TEST_001N', info: { vsl: 'TEST', voy: '001N' },
    catosPlan: { dis: {} },   // 자리는 아래 fixDis 가 채운다
    discharge: {
      records: { AAAU0000001: cust('AAAU0000001'), BBBU0000002: cust('BBBU0000002'), CCCU0000003: cust('CCCU0000003') },
      ediContainers: { AAAU0000001: edi('AAAU0000001', '37', '01', '82', 'KRPTK'), BBBU0000002: edi('BBBU0000002', '39', '01', '82', 'KRPTK'), CCCU0000003: edi('CCCU0000003', '37', '05', '82', 'KRPTK'),
        XXXU0000001: edi('XXXU0000001', '39', '03', '82', 'CNTXG'), YYYU0000002: edi('YYYU0000002', '37', '03', '82', 'CNTXG') },
      completed: { CCCU0000003: { at: T0, src: 'term' }, XXXU0000001: { at: T0 + 60000, src: 'term' }, YYYU0000002: { at: T0 + 120000, src: 'term' }, ...(bDone ? { BBBU0000002: { at: T0 + 180000, src: 'term' } } : {}) },
    },
  });
  const fixDis = (v) => { v.catosPlan.dis = { AAAU0000001: '370182', BBBU0000002: '390182', XXXU0000001: '390182', YYYU0000002: '370182', CCCU0000003: '370582' }; return v; };
  const t1 = fixDis(mk(false)), t2 = fixDis(mk(true));
  const P1 = U.mfnSwapSuspectsOf(t1, null, T0 + 3600000), P2 = U.mfnSwapSuspectsOf(t2, null, T0 + 3600000);
  const pm = (P) => P.pairs.map((p) => `${p.mgn}>${p.mfn}`).sort().join(',');
  ok('트윈 엇갈림 — A↔Y(Y 의 터미널 계획 = A 자리) · B↔X(X 의 터미널 계획 = B 자리)', pm(P1) === 'AAAU0000001>YYYU0000002,BBBU0000002>XXXU0000001', pm(P1));
  ok('B 만 끝난 경우 — 남은 A 하나 ↔ Y', pm(P2) === 'AAAU0000001>YYYU0000002', pm(P2));
  const r1 = U.swapSuspectRowsOf(Object.values(t1.discharge.ediContainers), P1);
  const at = (cn) => { const r = r1.find((x) => x.cn === cn); return `${r.bay}-${r.row}-${r.tier}:${r._swapMark}`; };
  ok('트윈 그림 — A 는 Y 의 입항 자리 37-03-82 «MGN» · Y 는 A 자리 37-01-82 «MFN» · B 는 39-03-82 «MGN» · X 는 39-01-82 «MFN»', at('AAAU0000001') === '37-03-82:MGN' && at('YYYU0000002') === '37-01-82:MFN' && at('BBBU0000002') === '39-03-82:MGN' && at('XXXU0000001') === '39-01-82:MFN', ['AAAU0000001', 'BBBU0000002', 'XXXU0000001', 'YYYU0000002'].map(at));
  ok('트윈 — 작업 중(마지막 완료 15분 안)이면 말하지 않는다 · 15분 지나면 같은 자료로 다시 세어 나온다', U.mfnSwapSuspectsOf(t1, null, T0 + 120000 + 5 * 60000).pairs.length === 0 && U.mfnSwapSuspectsOf(t1, null, T0 + 120000 + 16 * 60000).pairs.length === 2);
}

console.log('[11-4] 02d — 쉬는 시간 · 짝 근거 · 본선 잔류·캔슬 · 키 다듬기 · 한 번만 판정 · 총계 옆 글');
const KST = (hm) => Date.parse(`2026-12-07T${hm}:00+09:00`);
{
  const cust = (cn) => ({ cn, _customs: true, _source: 'c.xls', iso: '22G1', fe: 'E', pod: 'KRPTK', pol: 'PHDVO', op: 'MAE' });
  const edi = (cn, bay, row, tier, pod) => ({ cn, bay, row, tier, iso: '22G1', fe: 'E', pod, pol: 'PHDVO', op: 'MAE' });
  const twin = (vsl, lastHm) => ({
    key: `${vsl}_001N`, info: { vsl, voy: '001N' },
    catosPlan: { dis: { AAAU0000001: '370182', BBBU0000002: '390182', XXXU0000001: '390182', YYYU0000002: '370182', CCCU0000003: '370582' } },
    discharge: {
      records: { AAAU0000001: cust('AAAU0000001'), BBBU0000002: cust('BBBU0000002'), CCCU0000003: cust('CCCU0000003') },
      ediContainers: { AAAU0000001: edi('AAAU0000001', '37', '01', '82', 'KRPTK'), BBBU0000002: edi('BBBU0000002', '39', '01', '82', 'KRPTK'), CCCU0000003: edi('CCCU0000003', '37', '05', '82', 'KRPTK'),
        XXXU0000001: edi('XXXU0000001', '39', '03', '82', 'CNTXG'), YYYU0000002: edi('YYYU0000002', '37', '03', '82', 'CNTXG') },
      completed: { CCCU0000003: { at: KST(lastHm) - 600000, src: 'term' }, XXXU0000001: { at: KST(lastHm) - 300000, src: 'term' }, YYYU0000002: { at: KST(lastHm), src: 'term' } },
    },
  });
  //  ① 쉬는 시간 — 마지막 완료 11:55, 지금 12:11(중식 12:00~13:00) → 일한 분 5 · 13:11 이면 16
  ok('쉬는 시간 — 11:55 마지막 완료 · 12:11 (벽시계 16분, 근무표 5분) 에는 안 뜬다', U.mfnSwapSuspectsOf(twin('TEST', '11:55'), null, KST('12:11')).pairs.length === 0);
  ok('쉬는 시간이 끝나고 일한 분이 16분이 되면(13:11) 뜬다', U.mfnSwapSuspectsOf(twin('TEST', '11:55'), null, KST('13:11')).pairs.length === 2);
  ok('휴게 없는 배(OBWH — 근무표 noRest)는 벽시계 분 — 12:11 에 뜬다', U.mfnSwapSuspectsOf(twin('OBWH', '11:55'), null, KST('12:11')).pairs.length === 2);
  ok('야식(00:00~01:00) — 23:55 마지막 완료 · 00:11 에는 안 뜬다', U.mfnSwapSuspectsOf(twin('TEST', '23:55'), null, Date.parse('2026-12-08T00:11:00+09:00')).pairs.length === 0);
}
{
  //  ② 짝 근거 — MCSN 완료 18대(베이 44 밖 · 남은 목록 컨이 있는 베이 묶음)를 목록 밖 MFN 으로 바꾸고 5분 간격 · 마지막 뒤 16분(쉬는 시간 아님)
  const v = clone(fx);
  const ed = v.discharge.ediContainers, cp = v.discharge.completed;
  const leftBays = new Set(Object.values(ed).filter((c) => c && !cp[c.cn] && c.bay !== '44').map((c) => c.bay));
  const pick = Object.values(ed).filter((c) => c && cp[c.cn] && cp[c.cn].src === 'term' && c.bay !== '44' && leftBays.has(c.bay)).map((c) => c.cn).sort().slice(0, 18);
  const t1 = KST('10:00');
  pick.forEach((cn, i) => { delete v.discharge.records[cn]; delete ed[cn]; cp[cn] = { ...cp[cn], at: t1 + i * 300000, src: 'term' }; });
  //  같은 베이 묶음의 다른 완료도 그 시각 안으로(마지막 완료 = 10:85 → 11:25)
  for (const c of Object.values(ed)) if (c && cp[c.cn] && pick.some((p) => fx.discharge.ediContainers[p].bay === c.bay)) cp[c.cn] = { ...cp[c.cn], at: t1 };
  const last = t1 + 17 * 300000, now = last + 16 * 60000;
  const Dv = U.ptkDischargeUnitsOf(v);
  const Sv = U.mfnSwapSuspectsOf(v, null, now);
  //  근거 없이 «남은 수 ≤ MFN 수» 만 보면 뜰 묶음이 실제로 있는지(이 시험이 무언가를 막는지) 센다
  const remBy = {}; for (const c of Object.values(ed)) if (c && !cp[c.cn] && Dv.listSet.has(c.cn)) remBy[c.bay] = (remBy[c.bay] || 0) + 1;
  const mfBy = {}; for (const cn of pick) { const b = fx.discharge.ediContainers[cn].bay; mfBy[b] = (mfBy[b] || 0) + 1; }
  const wouldFire = Object.keys(mfBy).filter((b) => remBy[b] > 0 && remBy[b] <= mfBy[b]);
  ok(`완료 18대를 목록 밖 MFN 으로 — MFN 19(18 + 실사건 1) · 총계 394 그대로`, pick.length === 18 && Dv.mfn.size === 19 && Dv.set.size === 394, [pick.length, Dv.mfn.size, Dv.set.size]);
  ok(`짝 근거(터미널 계획 자리 = 목록 컨 자리 · 자리가 어긋난 MFN) 없는 묶음은 안 뜬다 — 근거 없이 뜰 뻔한 베이 ${wouldFire.join('·') || '없음'} · 실사건 (44) 만 뜬다`, wouldFire.length > 0 && Sv.pairs.length === 1 && Sv.pairs[0].mgn === MGN && Sv.pairs[0].mfn === MFN, { wouldFire, pairs: Sv.pairs.map((p) => p.mgn + '>' + p.mfn) });
}
{
  //  ③ 본선 잔류 지시 · 선사 취소 요청 대상 목록 컨은 MGN 후보로 짝짓지 않는다
  const vk = clone(fx); vk.keepOnboard = { [MGN]: { cn: MGN, pod: 'CNDLC', mailAt: '12-07 02:00' } };
  ok('본선 잔류 지시 컨 — MGN 후보 아님', U.mfnSwapSuspectsOf(vk, null, NOW).pairs.length === 0);
  const vc = clone(fx); vc.info = { ...vc.info, amend: { ...(vc.info.amend || {}), cancelReq: [MGN.toLowerCase().replace(/(\d{3})/, ' $1')] } };
  ok('선사 취소 요청(캔슬 리스트) 컨 — MGN 후보 아님(번호 띄어쓰기·소문자도)', U.mfnSwapSuspectsOf(vc, null, NOW).pairs.length === 0);
  ok('취소 요청 집합 한 벌 — 배열·{키: 번호}·빈 값', [...U.cancelReqSetOf(['abcu 123-4567'])].join() === 'ABCU1234567' && [...U.cancelReqSetOf({ k: 'mrku1234567' })].join() === 'MRKU1234567' && U.cancelReqSetOf(undefined).size === 0);
}
{
  //  ④ 키 다듬기 — 완료 키가 « mrku…» 꼴이어도 MFN 과 추가분이 같은 컨을 두 번 세지 않는다(총계 394 — 옛 판보다 늘지 않음)
  const v = clone(fx); const w = v.discharge.completed[MFN]; delete v.discharge.completed[MFN];
  const odd = ' ' + MFN.toLowerCase(); v.discharge.completed[odd] = w;
  const Dk = U.ptkDischargeUnitsOf(v);
  ok('완료 키 « mrku…» — 총계 394 · MFN 1(다듬은 번호) · 추가분 0', Dk.set.size === 394 && Dk.mfn.size === 1 && Dk.mfn.has(MFN) && Dk.extra.size === 0, { set: Dk.set.size, mfn: [...Dk.mfn], extra: [...Dk.extra] });
  ok('다듬은 키로도 맞바꿈 의심은 그대로', U.mfnSwapSuspectsOf(v, null, NOW).pairs.length === 1);
}
{
  //  ⑤ 한 번만 판정 — 같은 항차 객체는 같은 결과 객체, 자료 묶음이 바뀌면 다시
  const v = clone(fx);
  const a = U.mfnItemsCachedOf(v), b = U.mfnItemsCachedOf(v);
  v.discharge = { ...v.discharge, completed: { ...v.discharge.completed } };
  const c2 = U.mfnItemsCachedOf(v);
  ok('dischargeUnitBareRow 재료 — 같은 항차는 한 번(같은 객체) · 완료 묶음이 바뀌면 다시 셈', a === b && c2 !== a && !!c2[MFN]);
  const t0 = Date.now(); for (const cn of U.ptkDischargeUnitsOf(v).set) U.dischargeUnitBareRow(v, cn); const ms = Date.now() - t0;
  ok(`유닛 394대 맨 행 만들기 ${ms}ms(항차 한 번 판정)`, ms < 1500, ms);
}
{
  //  ⑥ 총계 옆 글 — MGN 후보가 있으면 «· MGN 후보 N»
  ok('총계 글 «(리스트 393 + MFN 1 · MGN 후보 1)» · 없으면 종전 글', U.mfnNote(1, 394, 0, 1) === '(리스트 393 + MFN 1 · MGN 후보 1)' && U.mfnNote(1, 394, 0) === '(리스트 393 + MFN 1)' && U.mfnNote(44, 279, 1, 2) === '(리스트 234 + 추가분 1 + MFN 44 · MGN 후보 2)', U.mfnNote(1, 394, 0, 1));
  const home = require('./home_src.cjs').homeSrc(), vp = fs.readFileSync(path.join(ROOT, 'src/pages/VoyagePage.jsx'), 'utf8'), dp = fs.readFileSync(path.join(ROOT, 'src/components/DiagnosticsPanel.jsx'), 'utf8');
  ok('총계 옆 글 세 곳이 mfnNote 한 벌에 MGN 후보 수를 넘긴다(홈 양하 상자 · 목록 탭 «전체» · 자료 점검)', /mfnNote\(stats\.mfn, stats\.total, stats\.mfnExtra, mgnC \|\| mgnN\)/.test(home) && /mgnN=\{_swAll \? mgnCountsOf\(_swAll\.pairs\)\.cand : 0\} mgnC=\{_swAll \? mgnCountsOf\(_swAll\.pairs\) : null\}/.test(home) && /mgnCandN=\{swapS \? mgnCountsOf\(swapS\.pairs\) : 0\}/.test(vp) && /mfnNote\(d\.mfn\.n, d\.app, d\.mfn\.extraN, mgnCountsOf\(d\.swap \|\| \[\]\)\)/.test(dp));
  ok('자료 점검도 분 시계로 다시 센다 — 진단 메모가 _swDiagMin 을 의존·nowMs 로 넘김', /nowMs: _swDiagMin \?/.test(vp) && /shiftingList, _swDiagMin, voyage, shipPolicy, rfSkipShip\]/.test(vp));
}

console.log('[12] 다른 배 — 고치기 전(d7c883e)과 같음');
//  고치기 전 값은 d7c883e 사본으로 잰 것(03_dev.md 표) — 총계 · 추가분 · MFN · 맞바꿈 의심
const BEFORE = { OBWH_2811E: [275, 'customs', 0, 0], TMPZ_2042E: [74, 'list', 0, 0], TNJP_26381E: [168, 'customs', 0, 0] };
for (const [k, b] of Object.entries(BEFORE)) {
  const Dx = U.ptkDischargeUnitsOf(others[k]);
  const Sx = U.mfnSwapSuspectsOf(others[k]);
  ok(`${k} — ${b[0]} (${b[1]}) 추가분 ${b[2]} · MFN ${b[3]} · 맞바꿈 의심 0`, Dx.set.size === b[0] && Dx.basis === b[1] && Dx.extra.size === b[2] && Dx.mfn.size === b[3] && Sx.pairs.length === 0, { set: Dx.set.size, basis: Dx.basis, extra: Dx.extra.size, mfn: Dx.mfn.size, pairs: Sx.pairs.length });
}

console.log('[13] 수석 상황판 알림');
const h1 = U.renderToStaticMarkup(U.React.createElement(U.SwapSuspectAlert, { voyage: fx }));
ok('맞바꿈 의심 배 — 깜박이는 알림(animate-pulse) · 베이 (44) · 두 컨번호 · 내린 자리 44-01-86 · 입항 원래 자리 44-09-86 · 계획 자리 44-01-86(5.44-01 이름 한 벌)', /animate-pulse/.test(h1) && h1.includes('맞바꿈 의심 1건') && h1.includes('베이 (44)') && h1.includes(MFN) && h1.includes(MGN) && h1.includes('입항 원래 자리 44-09-86') && h1.includes('내린 자리 44-01-86') && h1.includes('계획 자리 44-01-86') && /role="alert"/.test(h1), h1.slice(0, 500));
const h2 = U.renderToStaticMarkup(U.React.createElement(U.SwapSuspectAlert, { voyage: others.TNJP_26381E }));
const h3 = U.renderToStaticMarkup(U.React.createElement(U.SwapSuspectAlert, { voyage: null }));
ok('없는 배 · 자료 없음 — 아무것도 안 그린다', h2 === '' && h3 === '', h2 + '|' + h3);

console.log('[14] 화면 소스 자리 — 판정은 utils 한 벌, 화면은 결과만');
const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const home = require('./home_src.cjs').homeSrc(), cdm = src('src/components/ContainerDetailModal.jsx'), dp = src('src/components/DiagnosticsPanel.jsx'), chief = src('src/pages/ChiefDashboard.jsx') + src('src/components/BoardParts.jsx'), wb = src('src/workBays.js');
ok('홈 베이 카드 — mfnSwapSuspectsOf · bayCardSwapOf · planBayIndexOf · 카드 안 data-bay-swap 표식', /mfnSwapSuspectsOf\(voyage, null, nowMin/.test(home) && /nowMin=\{Math\.floor\(hbNow \/ 60000\)\}/.test(home) && /bayCardSwapOf\(g, _sw/.test(home) && /planBayIndexOf\(section, fb\)/.test(home) && /data-bay-swap=/.test(home) && /\{g\.sw\.pairs\.every\(\(p\) => p\.confirmed\) \? 'MGN' : 'MGN 후보'\} −/.test(home) && /MFN \+/.test(home));
ok('컨 상세 — MGN 후보 상자(data-mgn-box) · MFN 짝 줄(data-mfn-swap) · 터미널 계획 자리', /data-mgn-box=/.test(cdm) && /data-mfn-swap=/.test(cdm) && /data-mfn-termpos=/.test(cdm) && /mfnSwapSuspectsOf\(mfnVoyage, _mfnU, _swMin/.test(cdm) && /useMinuteNow\(\)/.test(cdm));
ok('자료 점검 상자 — 맞바꿈 의심 묶음(data-recon-group="swap")', /data-recon-group="swap"/.test(dp) && /mgnSwapText\(p\)/.test(dp));
ok('수석 상황판 — 컴 카드·폰 카드 둘 다 SwapSuspectAlert · 새 숫자판 경고 판까지 상황판 시계(hbNow)를 분으로 넘김', (chief.match(/<SwapSuspectAlert voyage=\{voyage\} nowMin=\{nowMin\}/g) || []).length === 2 && (chief.match(/nowMin=\{Math\.floor\(hbNow \/ 60000\)\}/g) || []).length === 4);
const mc = src('src/minuteClock.js');
ok('새 분 시계는 한 곳(src/minuteClock.js)에 setInterval 하나', (mc.match(/setInterval\(/g) || []).length === 1 && ['src/pages/VoyagePage.jsx', 'src/components/ContainerDetailModal.jsx'].every((f) => /from '\.\.\/minuteClock\.js'/.test(src(f))));
const vp = src('src/pages/VoyagePage.jsx'), bp = src('src/components/BayPlan.jsx');
ok('베이 그림 — 항차 화면 베이 탭 둘·베이뷰 작업이 bayDrawContainers(swapSuspectRowsOf) · BayPlan 표식 · 상황판 호기 그림도 같은 한 벌', (vp.match(/containers=\{bayDrawContainers\}/g) || []).length === 2 && /allEdiContainers=\{bayDrawContainers\}/.test(vp) && /mfnSwapSuspectsOf\(voyage, null, _swMin \* 60000/.test(vp) && /swapSuspectRowsOf\(allEdiContainers, swapS\)/.test(vp) && /useMinuteNow\(\)/.test(vp) && /data-swap-mark=\{c\._swapMark\}/.test(bp) && /swapSuspectRowsOf\(out\.discharge, swapBoard\)/.test(chief) && /const swapBoard = useMemo\(\(\) => \{ try \{ return voyage \? mfnSwapSuspectsOf\(voyage, null, nowMin/.test(chief));
ok('workBays 에 베이 묶음 본문이 두 벌로 남지 않았다', !/export function bayGroupsOf/.test(wb) && /export \{ bayGroupsOf \} from '\.\/utils\.js'/.test(wb));
const srcAll = ['src/utils.js', ...require('./home_src.cjs').HOME_FILES, 'src/components/ContainerDetailModal.jsx', 'src/components/DiagnosticsPanel.jsx', 'src/pages/ChiefDashboard.jsx', 'src/sourceRecon.js', 'src/mfnList.js', 'src/pages/VoyagePage.jsx', 'src/components/BayPlan.jsx'].map(src).join('\n');
ok('사건 컨번호를 소스에 박지 않았다', !srcAll.includes(MFN) && !srcAll.includes(MGN));
//  5.44: 다음 판이 올라가면 5.43-01 은 앞 판 주석이 된다 — 판은 5.43-01 이후 · 5.43-01 알림 글(지금 또는 앞 판 주석)이 두 문장
{
  const utilsSrc = fs.readFileSync(path.join(ROOT, 'src', 'utils.js'), 'utf8');
  const n4301 = U.APP_VERSION === 'TallyOne 5.43-01' ? U.APP_NOTE : ((utilsSrc.match(/^\/\/ \(앞 판\) APP_NOTE = '(5\.43-01 [^']*)'/m) || [])[1] || '');
  ok('판 표시 5.43-01 이후 · 5.43-01 알림 글 두 문장(지금 판 또는 앞 판 주석)', /^TallyOne (?:5\.43-01|5\.(?:4[4-9]|[5-9]\d)(?:-\d\d)?|[6-9]\.\d\d(?:-\d\d)?)$/.test(U.APP_VERSION) && /^5\.43-01 /.test(n4301) && (n4301.match(/[.!?](\s|$)/g) || []).length === 2, U.APP_VERSION + ' / ' + n4301);
}
{   // 5.44-02: 다음 판에서도 돈다 — 지금 판이 5.44-01 이 아니면 앞 판 주석의 5.44-01 알림 글을 본다
  const _us = fs.readFileSync(path.join(ROOT, 'src', 'utils.js'), 'utf8');
  const n4401 = U.APP_VERSION === 'TallyOne 5.44-01' ? U.APP_NOTE : ((_us.match(/^\/\/ \(앞 판\) APP_NOTE = '(5\.44-01 [^']*)'/m) || [])[1] || '');
  ok('판 표시 5.44-01 이후 · 5.44-01 알림 글 두 문장(검수원 모두에게 — 표지 없음 · 지금 판 또는 앞 판 주석)', /^TallyOne (?:5\.44-(?:0[1-9]|[1-9]\d)|5\.(?:4[5-9]|[5-9]\d)(?:-\d\d)?|[6-9]\.\d\d(?:-\d\d)?)$/.test(U.APP_VERSION) && /^5\.44-01 /.test(n4401) && (n4401.match(/[.!?](\s|$)/g) || []).length === 2, U.APP_VERSION + ' / ' + n4401);
}

console.log('[15] 5.44-01 — 라이브 확인(09:25) 결함 손질 · 덧붙임 09:57 — 실자료 0930(터미널이 MFN 계획 자리를 44-01-86 으로 고침)·0955(SUDU… 터미널 계획에만)');
{
  const f30 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/mfnmgn54302_mcsn647n_0930.json'), 'utf8'));
  const f55 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/mfnmgn54302_mcsn647n_0955.json'), 'utf8'));
  const sub = (x) => U.attachCatosPlanToSec(U.applyAutoSwap(U.inferDischargePos(U.applyCatosPos(clone(x)))));   // firebase._postVoyage 와 같은 차례
  const v = sub(f30), s30 = v.discharge;
  const T930 = Date.parse('2026-12-07T09:30:00+09:00');
  const S = U.mfnSwapSuspectsOf(v, null, T930);
  const p = S.pairs[0] || {};
  const pos = (r) => r ? `${String(r.bay).padStart(2, '0')}-${r.row}-${r.tier}` : '';
  //  ① 구독 손질이 44-01 데크를 흔들지 않는다(원인 — 내린 순서 추정이 MGN 후보의 빈 계획 칸을 «열린 위 칸»으로 읽었다)
  const col = Object.values(s30.ediContainers).filter((c) => c && c.bay === '44' && c.row === p.mgnPlan?.row && +c.tier >= 80).map((c) => c.cn);
  const moved = col.filter((cn) => { const r = s30.records[cn] || {}; return r._pos_src === 'infer' || r._assign_src === 'autoswap'; });
  ok(`구독 손질 — MGN 후보 열(44-${p.mgnPlan && p.mgnPlan.row} 데크 ${col.length}대)의 추정 칸·자동 맞교환 0(고치기 전 4대가 한 칸씩 올라가고 MGN 후보가 80 단으로)`, col.length === 5 && moved.length === 0, moved);
  //  ② 자리 한 벌
  ok('짝 — 내린 자리 44-01-86(터미널 양하 계획) · 입항 원래 자리 44-09-86 · 목록 컨 계획 자리 44-01-86', S.pairs.length === 1 && p.dropPos === '44-01-86' && p.mfnOrigPos === '44-09-86' && p.mgnPos === '44-01-86', S.pairs);
  ok('자리 글 한 벌 «내린 자리 44-01-86 · 입항 원래 자리 44-09-86»', U.swapPlacesText(p) === '내린 자리 44-01-86 · 입항 원래 자리 44-09-86', U.swapPlacesText(p));
  const S09 = U.mfnSwapSuspectsOf(sub(fx), null, NOW);
  ok('0209 자료(터미널 계획 44-09-94 허공 칸) — 내린 자리는 짝의 계획 자리 44-01-86 · 터미널 계획 칸은 mfnPos 로 남김', S09.pairs.length === 1 && S09.pairs[0].dropPos === '44-01-86' && S09.pairs[0].mfnPos === '44-09-94', S09.pairs);
  const full = Object.values(U.fullEdiMapOf(s30));
  const rows = U.swapSuspectRowsOf(full, S);
  const A = rows.find((r) => r.cn === p.mfn), B = rows.find((r) => r.cn === p.mgn);
  const cells = new Map(); for (const r of rows) if (r && r.bay && r.row && r.tier) { const k = pos(r); cells.set(k, [...(cells.get(k) || []), r.cn]); }
  const doneMoved = rows.filter((r) => r && s30.completed[r.cn] && r.cn !== p.mfn && s30.ediContainers[r.cn] && pos(r) !== pos(s30.ediContainers[r.cn]));
  ok('그림 — MFN 은 내린 자리 44-01-86 «MFN»(양하 유닛 표식 · POD 평택 · 원래 도착항 톈진) · MGN 후보는 44-09-86 «MGN»', pos(A) === '44-01-86' && A._swapMark === 'MFN' && A._mfn === true && A.pod === 'KRPTK' && A._mfnDest === 'CNTXG' && pos(B) === '44-09-86' && B._swapMark === 'MGN', [pos(A), A._swapMark, A.pod, pos(B)]);
  ok('그림 — 완료 컨은 한 대도 자리를 안 바꾸고(계획 칸 그대로) 겹치는 칸이 없다', doneMoved.length === 0 && [...cells.values()].every((x) => x.length === 1), { doneMoved: doneMoved.map((r) => r.cn + '@' + pos(r)), dup: [...cells.entries()].filter(([, x]) => x.length > 1) });
  //  ③ 이력 문구는 양하 말
  const hA = U.describeMovePath(A, true, 'discharge'), hB = U.describeMovePath(B, false, 'discharge');
  ok('MFN 이력 — 입항 원래 자리 → 내린 자리 · «양하확인» · «선적확인» 없음', /입항 원래 자리 44-09-86/.test(hA) && /내린 자리 44-01-86/.test(hA) && /최종 44-01-86에서 양하확인했습니다/.test(hA) && !/선적/.test(hA), hA);
  ok('MGN 후보 이력 — 계획 자리 44-01-86 → 지금 있을 자리 44-09-86', /계획 자리 44-01-86/.test(hB) && /지금 있을 자리 44-09-86/.test(hB) && !/선적/.test(hB), hB);
  ok('선적 이력은 종전 그대로 «선적확인»', /최종 01-02-82에 선적확인했습니다/.test(U.describeMovePath({ cn: 'ABCU1234567', bay: '1', row: '02', tier: '82' }, true, 'loading')));
  //  ① 상세 카드 실렌더 — 그림 칸으로 열든(표식 있음) 검색이 입항 원문의 타항 행으로 열든(표식 없음 · POD 톈진) 같은 MFN 상자
  const det = (c) => { try { return U.renderToStaticMarkup(U.React.createElement(U.ContainerDetailModal, { c, comp: s30.completed[c.cn], mode: 'discharge', voyageKey: 'MCSN_647N', voyageInfo: v.info, onClose() {}, mfnList: null, mfnVoyage: v, allContainers: rows, records: s30.records })); } catch (e) { return 'ERR ' + e.message; } };
  const raw = full.find((r) => r.cn === p.mfn);
  for (const [nm, c] of [['그림 칸', A], ['검색(입항 원문 타항 행)', raw]]) {
    const h = det(c);
    ok(`상세 카드(${nm}) — MFN 상자 · 내린 자리 44-01-86 · 입항 원래 자리 44-09-86 · 맞바꿈 짝 줄`, /data-mfn-box="1"/.test(h) && /data-mfn-termpos="44-01-86"/.test(h) && h.includes('내린 자리 44-01-86 · 입항 원래 자리 44-09-86') && /data-mfn-swap="/.test(h) && !/선적확인했습니다/.test(h), h.slice(0, 200));
  }
  const hm = det(B);
  ok('상세 카드(MGN 후보) — MGN 상자에 같은 자리 글', /data-mgn-box="/.test(hm) && hm.includes('내린 자리 44-01-86 · 입항 원래 자리 44-09-86'), hm.slice(0, 200));
  //  ④ 남은 수 설명 · ⑤ 상황판 숫자 한 벌
  const cs = U.chiefComputeStats(s30, 'discharge', U.shiftCnSetOf('MCSN_647N', v), v.keepOnboard);
  const Lb = U.legendLiveOf(U.swapSuspectRowsOf(full, S), 'discharge', s30.completed), L0 = U.legendLiveOf(full, 'discharge', s30.completed);
  //  02f-4 — 0930 은 터미널 본선현황 양하 남음 0 이지만 작업 중(출항 실적 ATD 없음) — 확정하지 않는다. 총계 394 = 리스트 393 + MFN 1(후보는 빼지 않음). 라이브 확인 때(고치기 전)는 머리줄 393/394 · 별첨 392/393 으로 갈렸다.
  ok(`0930 작업 중 — 양하 닫힘 아님(ATD 없음 · 터미널 양하 남음 ${v.info.termStat.dis.rest}) · MGN 후보 1 · 수석 상황판 머리줄 ${cs.done}/${cs.total} = 게이지·별첨1 ${Lb.done}/${Lb.n}(그림 행에 MFN 표식 없이 세면 ${L0.done}/${L0.n})`, !U.dischargeClosedOf(v) && v.info.termStat.dis.rest === 0 && U.ptkDischargeUnitsOf(v).mgn.size === 0 && U.mgnCountsOf(S.pairs).cand === 1 && cs.total === 394 && cs.done === 393 && Lb.n === cs.total && Lb.done === cs.done && L0.n === 393 && L0.done === 392, { cs, Lb: [Lb.done, Lb.n], L0: [L0.done, L0.n] });
  const n30 = U.mfnNote(1, cs.total, 0, U.mgnCountsOf(S.pairs));
  ok(`0930 총계 글 «${cs.total} ${n30}» — 리스트 393 + MFN 1 · MGN 후보 1(후보는 빼지 않음)`, n30 === '(리스트 393 + MFN 1 · MGN 후보 1)', n30);
  ok('남은 수 옆 글 «MGN 후보 1» 한 벌 · 0 이면 빈 글', U.mgnLeftNote(S.pairs.length) === 'MGN 후보 1' && U.mgnLeftNote(0) === '');
  const home = require('./home_src.cjs').homeSrc(), chief = fs.readFileSync(path.join(ROOT, 'src/pages/ChiefDashboard.jsx'), 'utf8') + fs.readFileSync(path.join(ROOT, 'src/components/BoardParts.jsx'), 'utf8');
  ok('홈 «남음» 옆 · 수석 «양하 남은» 줄 옆이 mgnLeftNote 한 벌(판정 mfnSwapSuspectsOf)', /data-side-rem-mgn=\{mgnN\}/.test(home) && /mgnLeftNote\(mgnN\)/.test(home) && /mgnLeftNote\(mgnCountsOf\(swapBoard\.pairs\)\.cand\)/.test(chief) && /bayDoneTextOf\(S\) \+ \(_mg/.test(chief));
  //  ⑥ 메모 의존 — 제자리 수정(dis 값만 바뀜)도 다시 센다
  const vm = clone(f30); vm.key = 'MCSN_647N';
  const m1 = U.mfnItemsCachedOf(vm)[p.mfn]; vm.catosPlan.dis[p.mfn] = '440994'; const m2 = U.mfnItemsCachedOf(vm)[p.mfn];
  vm.discharge.completed[p.mfn].src = ''; delete vm.discharge.termSeen[p.mfn]; const m3 = U.mfnItemsCachedOf(vm)[p.mfn];
  ok('메모 — catosPlan.dis 제자리 수정 · 완료 행 제자리 수정(src)·termSeen 지움을 잡는다', m1 && m1.pos === '44-01-86' && m2 && m2.pos === '44-09-94' && !m3, [m1 && m1.pos, m2 && m2.pos, !!m3]);
  //  ⑦ 덧붙임 7 — 터미널 양하 계획에만 있는 목록 밖 컨(내리기 전) = 양하 예정 MFN
  const w = sub(f55), D55 = U.ptkDischargeUnitsOf(w);
  const plan = Object.keys(w.catosPlan.dis).filter((cn) => !(w.discharge.records[cn] && w.discharge.records[cn]._customs) && !w.discharge.completed[cn]);
  const PL = plan[0], it = D55.mfnItems.get(PL) || {};
  ok(`0955 — 터미널 계획에만 있는 목록 밖 컨 ${plan.length}대(${plan.join()}) · 양하 예정 MFN · 자리 18-07-90 · 395 = 393 + MFN 2`, plan.length === 1 && D55.mfn.has(PL) && it.termPlanOnly === true && it.pos === '18-07-90' && D55.set.size === 395 && D55.mfn.size === 2 && D55.extra.size === 0, { plan, it, set: D55.set.size });
  const P55 = U.progressOf(w.discharge, 'discharge', U.shiftCnSetOf('MCSN_647N', w), null, w.keepOnboard);
  const P55raw = U.progressOf(clone(f55).discharge, 'discharge', U.shiftCnSetOf('MCSN_647N', f55), null, f55.keepOnboard);
  ok(`진행 숫자(양하 묶음만 받음)도 구독이 이은 터미널 계획으로 — ${P55.ptk.done}/${P55.ptk.total} (잇지 않은 묶음은 ${P55raw.ptk.total})`, P55.ptk.total === 395 && P55.ptk.done === 393 && P55raw.ptk.total === 394 && !Object.keys(w.discharge).includes('_catosPlan') && !JSON.stringify(w.discharge).includes('"_catosPlan"'), [P55.ptk, P55raw.ptk.total]);
  ok('양하 예정 MFN 은 칸을 비우지 않았다 — 그 열 추정 없음 · 손 완료 제외 규칙 그대로', Object.values(w.discharge.records).every((r) => !(r && r._pos_src === 'infer' && r.bay_actual === '18' && r.row_actual === '07')) && (() => { const x = clone(f55); x.discharge.completed[PL] = { at: 1, by: '검수', src: '' }; const Dx = U.ptkDischargeUnitsOf(x); return Dx.extra.has(PL) && !Dx.mfn.has(PL); })());
  const pk = U.mfnPackOf(null, 'MCSN_647N', w.info, w);
  ok('MFN 목록 출력 — 양하 예정 MFN 도 선내위치 18-07-90 으로', pk.rows.some((r) => r.cn === PL && r.pos === '18-07-90') && pk.rows.length === 2, pk.rows.map((r) => r.cn + '@' + r.pos));
  //  ⑧ 덧붙임 8 — 목록 컨이 터미널 양하 계획에서 빠지고 완료 없음 → 짝 없이도 MGN 후보
  const S55 = U.mfnSwapSuspectsOf(w, null, T930);
  ok('0955 — 짝은 그대로 하나(MRKU…↔MRKU… · 계획에서 빠진 목록 컨이 짝으로 이미 섬 — 두 번 안 셈)', S55.pairs.length === 1 && S55.pairs[0].mfn === p.mfn && S55.pairs[0].mgn === p.mgn, S55.pairs.map((q) => q.mgn + '>' + q.mfn));
  const n1 = clone(f55); delete n1.discharge.completed[p.mfn]; delete n1.discharge.termSeen[p.mfn]; delete n1.catosPlan.dis[p.mfn];
  const Sn = U.mfnSwapSuspectsOf(sub(n1), null, T930);
  ok(`짝이 없어도 — 목록 컨 ${p.mgn} 은 «${U.MGN_NO_TERM_PLAN}» MGN 후보 · 글 한 벌`, Sn.pairs.length === 1 && Sn.pairs[0].mgn === p.mgn && Sn.pairs[0].mfn === '' && U.mgnSwapText(Sn.pairs[0]) === `MGN 후보 — 목록엔 있으나 화물 없음 · ${U.MGN_NO_TERM_PLAN}` && U.swapPlacesText(Sn.pairs[0]) === `계획 자리 44-01-86 · ${U.MGN_NO_TERM_PLAN}` && !Sn.byMfn.has(''), Sn.pairs);
  const hAl = U.renderToStaticMarkup(U.React.createElement(U.SwapSuspectAlert, { voyage: sub(n1), nowMin: Math.floor(T930 / 60000) }));
  ok('수석 알림 — 짝 없는 MGN 후보도 깜박이는 알림(MFN 칸 없이)', /animate-pulse/.test(hAl) && hAl.includes(p.mgn) && hAl.includes(U.MGN_NO_TERM_PLAN) && !/맞바꿈 의심 1건/.test(hAl), hAl.slice(0, 300));
  const n2 = clone(n1); n2.discharge.completed = {}; n2.discharge.termSeen = {};
  ok('양하 시작 전에는 말하지 않는다(5.28-04)', U.mfnSwapSuspectsOf(sub(n2), null, T930).pairs.length === 0);
  const n3 = clone(n1); const ks = Object.keys(n3.catosPlan.dis); ks.slice(0, Math.ceil(ks.length / 2)).forEach((k) => delete n3.catosPlan.dis[k]);
  ok('터미널 계획이 목록의 90% 미만을 덮으면(계획이 덜 온 배) 말하지 않는다', U.mfnSwapSuspectsOf(sub(n3), null, T930).pairs.every((q) => q.mfn));
  const okeep = Object.entries(others).every(([k, o]) => U.mfnSwapSuspectsOf(o, null, T930).pairs.length === 0 && U.ptkDischargeUnitsOf(o).set.size === BEFORE[k][0]);
  ok('다른 배 셋 — 덧붙임 7·8 뒤에도 총계 그대로 · MGN 후보 없음', okeep);
}

console.log('[16] 5.44-01 덧붙임 10:33 — 출항 실적(ATD) 뒤(02f-4 — 터미널 양하 남음 0·작업 끝 시각은 확정 조건 아님) 안 내린 MGN 후보는 MGN 확정 · 총계에서 뺌 · 마감텔리·MFN 목록 같은 총계');
{
  const f55 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/mfnmgn54302_mcsn647n_0955.json'), 'utf8'));
  const sub = (x) => U.attachCatosPlanToSec(U.applyAutoSwap(U.inferDischargePos(U.applyCatosPos(clone(x)))));
  //  검수사 10:31 — SUDU… 10:14 양하 · 10:24 출항(실자료는 곧 온다 — 지금은 0955 자료에 그 두 사실만 얹는다)
  //  ★ 주 사례 — 실자료 1040(수집기 2.59-01 재가동 뒤 · SUDU… 터미널 완료 10:14 · 터미널 양하 남음 0 · 출항 10:24). 정답 검수사 10:31 «MFN 2 MGN 1» — 394 = 393 + 2 − 1 · 맞바꿈 1건.
  {
    const f40 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/mfnmgn54302_mcsn647n_1040.json'), 'utf8'));
    //  02f-4 — 1040 GET 에는 출항 실적(info.atdActual)이 아직 없다(수집기가 배가 떠난 뒤에 채운다 · 터미널 조회 화면 ATD 10:24:05). 받은 그대로는 출항 전 — 후보로 남고 395.
    {
      const v0 = sub(f40), D0 = U.ptkDischargeUnitsOf(v0), c0 = U.mgnCountsOf(U.mfnSwapSuspectsOf(v0, null, Date.parse('2026-12-07T10:40:00+09:00')).pairs);
      ok(`1040 받은 그대로(ATD 없음 · 터미널 양하 남음 0) — 출항 전: ${D0.set.size} = 리스트 393 + MFN 2 · MGN 후보 ${c0.cand}(빼지 않음)`, !f40.info.atdActual && !U.dischargeClosedOf(v0) && D0.set.size === 395 && D0.mgn.size === 0 && c0.cand === 1 && c0.conf === 0, { set: D0.set.size, c0 });
    }
    f40.info.atdActual = '2026-12-07 10:24:05';   // 터미널 조회 화면 ATD(02e 덧붙임 10:33) — 수집기가 채울 칸에 그대로 얹는다
    const v = sub(f40), D = U.ptkDischargeUnitsOf(v), S = U.mfnSwapSuspectsOf(v, null, Date.now()), c = U.mgnCountsOf(S.pairs);
    const P = U.progressOf(v.discharge, 'discharge', U.shiftCnSetOf('MCSN_647N', v), null, v.keepOnboard);
    const cs = U.chiefComputeStats(v.discharge, 'discharge', U.shiftCnSetOf('MCSN_647N', v), v.keepOnboard);
    const note = U.mfnNote(P.mfnN, P.ptk.total, P.mfnExtraN, c);
    ok(`1040 실자료 + ATD 10:24:05 — 양하 닫힘(출항 실적) · ${D.set.size} = 리스트 ${D.listSet.size} + MFN ${D.mfn.size}(${[...D.mfn].sort().join('·')}) − MGN ${D.mgn.size}(${[...D.mgn].join()}) · 맞바꿈 ${c.swap}건 · 글 «${P.ptk.total} ${note}»`,
      U.dischargeClosedOf(v) && D.set.size === 394 && D.listSet.size === 393 && D.mfn.size === 2 && D.mgn.size === 1 && c.conf === 1 && c.swap === 1 && c.cand === 0 && note === '(리스트 393 + MFN 2 − MGN 1)' && P.ptk.total === 394 && P.ptk.done === 394 && cs.total === 394 && cs.done === 394,
      { set: D.set.size, mfn: [...D.mfn], mgn: [...D.mgn], c, P: P.ptk, cs: [cs.done, cs.total] });
    const pk = U.mfnPackOf(null, 'MCSN_647N', v.info, v), tc = U.ptkContainers(v, 'discharge');
    const OS = U.buildOS(tc, v.discharge.completed, 'discharge', { ports: [], ops: [] }, U.mgnShortRowsOf(v)), sm = (k) => OS.rows.reduce((a, r) => a + (r[k] || 0), 0);
    ok(`1040 — MFN 목록 «${U.mfnSumLine(pk.head, pk.rows.length)}» · MGN 줄 · 마감텔리 ${tc.length}대 · OS-IN MANIFESTED ${sm('manifested')} OVER ${sm('over')} SHORT ${sm('short')}`,
      pk.rows.length === 2 && U.mfnSumLine(pk.head, 2) === '터미널 394 = 리스트 393 + MFN 2 − MGN 1' && U.mfnMgnLine(pk.head).includes([...D.mgn][0]) && tc.length === 394 && sm('manifested') === 393 && sm('over') === 2 && sm('short') === 1, pk.head);
    const full = Object.values(U.fullEdiMapOf(v.discharge)), rows = U.swapSuspectRowsOf(full, S), L = U.legendLiveOf(rows, 'discharge', v.discharge.completed);
    ok(`1040 — 수석 상황판 별첨·게이지 ${L.done}/${L.n} = 머리줄 ${cs.done}/${cs.total}(확정 MGN 은 그림 행에서 평택분 아님)`, L.n === 394 && L.done === 394, [L.done, L.n]);
  }
  const PL = Object.keys(f55.catosPlan.dis).find((cn) => !(f55.discharge.records[cn] && f55.discharge.records[cn]._customs) && !f55.discharge.completed[cn]);
  const T = Date.parse('2026-12-07T10:14:00+09:00');
  const base = clone(f55); base.discharge.completed[PL] = { at: T, by: '', equip: '4호기', src: 'term' }; base.discharge.termSeen[PL] = { at: T, equip: '4호기' };
  const open0 = sub(base), D0 = U.ptkDischargeUnitsOf(open0);
  ok(`출항 전 — 395 = 리스트 393 + MFN 2 · MGN 확정 없음(후보만) · 양하 닫힘 아님`, D0.set.size === 395 && D0.mgn.size === 0 && !U.dischargeClosedOf(open0), [D0.set.size, D0.mgn.size]);
  //  02f-4 — 확정은 출항 실적(ATD) 하나. 터미널 양하 남음 0 · 계획 작업 끝 시각 지남 · 터미널 상태는 확정 조건이 아니다(후보로 남고 395).
  const notClose = [
    ['터미널 양하 남음 0(작업 중)', (x) => { x.info.termStat = { ...x.info.termStat, dis: { done: 409, rest: 0, tot: 409 } }; }],
    ['계획 작업 끝 시각 지남(작업 지연)', (x) => { x.info.workEndAt = '2026-12-07 10:00'; }],
    ['터미널 상태 떠남·완료', (x) => { x.info.terminalStatus = 'departed'; }],
    ['ATD 가 아직 미래', (x) => { x.info.atdActual = '2099-12-07 10:24'; }],
  ];
  for (const [nm, f] of notClose) {
    const x = clone(base); f(x); const v = sub(x), D = U.ptkDischargeUnitsOf(v), c = U.mgnCountsOf(U.mfnSwapSuspectsOf(v, null, Date.parse('2026-12-07T10:40:00+09:00')).pairs);
    ok(`${nm} — 확정 안 함 · 395 = 리스트 393 + MFN 2 · MGN 후보 ${c.cand}`, !U.dischargeClosedOf(v) && D.set.size === 395 && D.mgn.size === 0 && c.conf === 0, { set: D.set.size, c });
  }
  const cases = [
    ['실출항 ATD 10:24(동방 꼴 «2026/12/07 10:24»)', (x) => { x.info.atdActual = '2026/12/07 10:24'; }],
    ['실출항 ATD 10:24:05(초까지)', (x) => { x.info.atdActual = '2026-12-07 10:24:05'; }],
  ];
  for (const [nm, f] of cases) {
    const x = clone(base); f(x); const v = sub(x), D = U.ptkDischargeUnitsOf(v), S = U.mfnSwapSuspectsOf(v, null, Date.parse('2026-12-07T10:40:00+09:00'));
    const c = U.mgnCountsOf(S.pairs), P = U.progressOf(v.discharge, 'discharge', U.shiftCnSetOf('MCSN_647N', v), null, v.keepOnboard);
    ok(`${nm} — 394 = 리스트 393 + MFN 2 − MGN 1 · MGN 확정 1(맞바꿈 짝 1건) · 진행 ${P.ptk.done}/${P.ptk.total} · 글 «${U.mfnNote(D.mfn.size, D.set.size, D.extra.size, c)}»`,
      D.set.size === 394 && D.mgn.size === 1 && D.mfn.size === 2 && [...D.mgn][0] === S.pairs[0].mgn && c.conf === 1 && c.swap === 1 && c.cand === 0 && P.ptk.total === 394 && P.ptk.done === 394 && P.mgnConfN === 1
      && U.mfnNote(D.mfn.size, D.set.size, D.extra.size, c) === '(리스트 393 + MFN 2 − MGN 1)', { set: D.set.size, mgn: [...D.mgn], c, P: P.ptk });
  }
  const x = clone(base); x.info.atdActual = '2026-12-07 10:24:05'; const v = sub(x);
  const S = U.mfnSwapSuspectsOf(v, null, Date.now()), p0 = S.pairs[0];
  ok('확정 글 — «MGN — 목록엔 있으나 화물 없음(양하 끝 · 총계에서 뺌) · 맞바꿈 <MFN>» · 짝 없는 MFN(터미널 계획에만 있던 컨)은 맞바꿈 건수에 안 든다', p0.confirmed === true && U.mgnSwapText(p0) === `MGN — 목록엔 있으나 화물 없음(양하 끝 · 총계에서 뺌) · 맞바꿈 ${p0.mfn}` && S.pairs.filter((q) => q.mfn).length === 1 && !S.pairs.some((q) => q.mfn === PL), S.pairs);
  const pk = U.mfnPackOf(null, 'MCSN_647N', v.info, v);
  ok(`MFN 목록 출력 — 머리 «${U.mfnSumLine(pk.head, pk.rows.length)}» · MGN 한 줄 · OS 말 SHORT 1`, pk.rows.length === 2 && U.mfnSumLine(pk.head, 2) === '터미널 394 = 리스트 393 + MFN 2 − MGN 1' && /^MGN 1대/.test(U.mfnMgnLine(pk.head)) && U.mfnMgnLine(pk.head).includes(p0.mgn) && U.mfnOsLine(pk.head, 2) === 'MANIFESTED 393 · DISCHARGED 394 · OVER 2 · SHORT 1', { head: pk.head, l: U.mfnMgnLine(pk.head) });
  const html = U.generateMfnListHTML(pk.rows, pk.head);
  ok('MFN 목록 종이(수석 양식)에 MGN 줄', /data-mgn-line="1"/.test(html) && html.includes(p0.mgn));
  const tc = U.ptkContainers(v, 'discharge'), os = U.buildTallyReport ? null : null;
  const OS = U.buildOS(tc, v.discharge.completed, 'discharge', { ports: [], ops: [] }, U.mgnShortRowsOf(v));
  const sum = (k) => OS.rows ? OS.rows.reduce((a, r) => a + (r[k] || 0), 0) : -1;
  ok(`마감텔리 — 평택 양하 ${tc.length}대(MGN 빠짐) · OS-IN MANIFESTED ${sum('manifested')} · OVER ${sum('over')} · SHORT ${sum('short')}`, tc.length === 394 && !tc.some((c) => c.cn === p0.mgn) && sum('manifested') === 393 && sum('over') === 2 && sum('short') === 1, { n: tc.length });
  //  홈 베이 카드 — 확정 MGN 을 두 번 빼지 않는다
  const P = U.progressOf(v.discharge, 'discharge', U.shiftCnSetOf('MCSN_647N', v), null, v.keepOnboard);
  const bayOf = U.planBayIndexOf(v.discharge, S.mfnPos); const cm = new Map();
  for (const cn of P.set) { const b = bayOf(cn); const e = cm.get(b) || { bay: b, n: 0, done: 0 }; e.n += 1; if (v.discharge.completed[cn]) e.done += 1; cm.set(b, e); }
  const g44 = U.bayGroupsOf([...cm.values()]).find((g) => g.key === 44), w44 = U.bayCardSwapOf(g44, S, v.discharge.completed, P.set);
  ok(`홈 베이 카드 (44) ${w44.done}/${w44.n} · 남음 0(확정 MGN 은 유닛에서 이미 빠짐 — 두 번 안 뺌)`, w44.n === 35 && w44.done === 35, [g44.n, g44.done, w44.n, w44.done]);
  const hAl = U.renderToStaticMarkup(U.React.createElement(U.SwapSuspectAlert, { voyage: v }));
  ok('수석 알림 — «MGN 1대 확정(양하 끝 · 총계에서 뺌) · 맞바꿈 1건»', hAl.includes('MGN 1대 확정(양하 끝 · 총계에서 뺌) · 맞바꿈 1건'), hAl.slice(0, 300));
  const ok8 = Object.entries(others).every(([k, o]) => { const y = clone(o); y.info = { ...(y.info || {}), atdActual: '2026-12-07 10:24' }; const Dy = U.ptkDischargeUnitsOf(y); return Dy.set.size === BEFORE[k][0] && Dy.mgn.size === 0; });
  ok('다른 배 셋 — 출항 실적을 얹어도 총계 그대로 · MGN 확정 0', ok8);
  //  ★ 02f-3 — 확정 뒤에는 «후보» 글을 쓰지 않는다(판정 한 벌 p.confirmed 에서 낱말을 고른다)
  {
    const t1 = U.mfnSwapText(p0), tA = hAl;
    const rows = U.swapSuspectRowsOf(Object.values(U.fullEdiMapOf(v.discharge)), S);
    const A = rows.find((r) => r.cn === p0.mfn), B = rows.find((r) => r.cn === p0.mgn);
    const hA = U.describeMovePath(A, true, 'discharge'), hB = U.describeMovePath(B, false, 'discharge');
    ok(`확정 글 — MFN 짝 줄 «${t1}» · 수석 알림 짝 줄 · 그림 이력 · 그림 칸 표지에 «후보»·«의심» 없음`, U.mgnWord(p0) === 'MGN' && U.swapWord(p0) === '맞바꿈' && !/후보|의심/.test(t1) && t1.includes('MGN — 목록엔 있으나 화물 없음(양하 끝') && !/MGN 후보|맞바꿈 의심/.test(tA) && /↔ MGN <span/.test(tA) && !/후보|의심/.test(hA) && !/후보|의심/.test(hB) && A._swapConf === true && B._swapConf === true, { t1, hA, hB, tA: tA.slice(0, 400) });
    const vc = sub(clone(base)), Sc = U.mfnSwapSuspectsOf(vc, null, Date.parse('2026-12-07T10:40:00+09:00')), pc = Sc.pairs.find((q) => q.mfn);
    ok('출항 전(후보)은 종전 글 «맞바꿈 의심 … MGN 후보»', pc && !pc.confirmed && U.mgnWord(pc) === 'MGN 후보' && /^맞바꿈 의심 — /.test(U.mfnSwapText(pc)) && U.mfnSwapText(pc).includes('MGN 후보'), pc);
    const det = (c, vv, rws) => U.renderToStaticMarkup(U.React.createElement(U.ContainerDetailModal, { c, comp: vv.discharge.completed[c.cn], mode: 'discharge', voyageKey: 'MCSN_647N', voyageInfo: vv.info, onClose() {}, mfnList: null, mfnVoyage: vv, allContainers: rws, records: vv.discharge.records }));
    const hd = det(A, v, rows);
    ok('상세 카드(확정 · 그림 칸) — MFN 짝 줄에 «후보»·«의심» 없음', /data-mfn-swap="/.test(hd) && !/MGN 후보|맞바꿈 의심/.test(hd), hd.slice(0, 200));
    const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
    ok('화면 소스 — 수석 알림 짝 줄·자료 점검 글·그림 칸 표지·홈 카드가 확정 여부(p.confirmed · _swapConf)로 낱말을 고른다', /\{mgnWord\(p\)\} <span className="text-sky-200">\{p\.mgn\}/.test(src('src/pages/ChiefDashboard.jsx')) && /mgnWord\(p\)\} \$\{p\.mgn\}/.test(src('src/diagnostics.js')) && /c\._swapConf \? 'MGN' : 'MGN 후보'/.test(src('src/components/BayPlan.jsx')) && /swapWord\(g\.sw\.pairs\.find/.test(require('./home_src.cjs').homeSrc()));
  }
  //  ★ 02f-2 — 목록·검색(입항 원문 행 · 표식 없음 · POD 톈진)으로 연 MFN·MGN 컨도 그림 칸으로 연 것과 같은 자리(내린 자리) · 입항 원래 자리는 따로 적힌 줄에만
  {
    const full = Object.values(U.fullEdiMapOf(v.discharge)), rows = U.swapSuspectRowsOf(full, S);
    const det = (c, rws) => U.renderToStaticMarkup(U.React.createElement(U.ContainerDetailModal, { c, comp: v.discharge.completed[c.cn], mode: 'discharge', voyageKey: 'MCSN_647N', voyageInfo: v.info, onClose() {}, mfnList: null, mfnVoyage: v, allContainers: rws, records: v.discharge.records }));
    const posOf = (h) => ((h.match(/data-detail-pos="([^"]*)"/) || [])[1] || '');
    const pathOf = (h) => ((h.match(/지나온 자리[\s\S]*?<div class="px-2 pb-2[^>]*>([\s\S]*?)<\/div>/) || [])[1] || '');
    for (const cn of [p0.mfn, p0.mgn]) {
      const raw = full.find((r) => r.cn === cn), grid = rows.find((r) => r.cn === cn);
      const hs = det(raw, full), hg = det(grid, rows);
      const ps = posOf(hs), pg = posOf(hg), ts = pathOf(hs), tg = pathOf(hg);
      ok(`상세 카드 ${cn === p0.mfn ? 'MFN' : 'MGN'} — 검색 길(입항 원문 ${raw.bay}-${raw.row}-${raw.tier}) 자리 ${ps} = 그림 칸 ${pg} · 지나온 자리 같음`, ps && ps === pg && ts === tg && (cn === p0.mfn ? ps === '44-01-86' && /입항 원래 자리 44-09-86/.test(ts) && /내린 자리 44-01-86/.test(ts) : ps === '44-09-86'), { ps, pg, ts, tg });
    }
    //  0930(후보) 검색 길도 같은 자리
    const f30 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/mfnmgn54302_mcsn647n_0930.json'), 'utf8'));
    const w = sub(f30), Sw = U.mfnSwapSuspectsOf(w, null, Date.parse('2026-12-07T09:30:00+09:00')), q = Sw.pairs[0];
    const fw = Object.values(U.fullEdiMapOf(w.discharge)), rw = U.swapSuspectRowsOf(fw, Sw);
    const dw = (c, rws) => U.renderToStaticMarkup(U.React.createElement(U.ContainerDetailModal, { c, comp: w.discharge.completed[c.cn], mode: 'discharge', voyageKey: 'MCSN_647N', voyageInfo: w.info, onClose() {}, mfnList: null, mfnVoyage: w, allContainers: rws, records: w.discharge.records }));
    const rawA = fw.find((r) => r.cn === q.mfn), hs = dw(rawA, fw), hg = dw(rw.find((r) => r.cn === q.mfn), rw);
    ok(`0930 검색 길 MFN — 자리 ${posOf(hs)} = 그림 칸 ${posOf(hg)} · «내린 자리 · 입항 원래 자리 44-09-86» 딱지`, posOf(hs) === '44-01-86' && posOf(hg) === '44-01-86' && /data-swap-pos-label="MFN"/.test(hs) && hs.includes('내린 자리 · 입항 원래 자리 44-09-86') && pathOf(hs) === pathOf(hg), { s: posOf(hs), g: posOf(hg) });
  }
  //  ★ 02f-1 — MFN 목록 엑셀(수석 양식): MGN 줄과 «40FT 는 HC·45 포함» 안내 글이 다른 칸에 나란히(덮어쓰지 않음)
  {
    const pkx = U.mfnPackOf(null, 'MCSN_647N', v.info, v);
    const ExcelJS = require(path.join(ROOT, 'node_modules', 'exceljs'));
    const done = (async () => {
      const r = await U.generateMfnExcel(pkx.rows, pkx.head, { download: false });
      const wb = new ExcelJS.Workbook(); await wb.xlsx.load(r.buf);
      const ws = wb.getWorksheet('MFN LIST');
      const txt = []; ws.eachRow((row, ri) => row.eachCell((c, ci) => { const t = c.value && c.value.richText ? c.value.richText.map((x) => x.text).join('') : String(c.value == null ? '' : c.value); if (t) txt.push([ri, ci, t]); }));
      const mg = txt.find((x) => /^MGN 1대/.test(x[2]) && x[2].includes(p0.mgn)), hc = txt.find((x) => /^40FT 는 HC·45 포함/.test(x[2])), sm = txt.find((x) => x[2].includes('터미널 394 = 리스트 393 + MFN 2 − MGN 1'));
      ok(`MFN 목록 엑셀 — MGN 줄 ${mg ? `(${mg[0]}행 ${mg[1]}열)` : '없음'} · 안내 글 ${hc ? `(${hc[0]}행 ${hc[1]}열)` : '없음'} · 합계 말 394 — 서로 다른 칸`, !!mg && !!hc && !!sm && !(mg[0] === hc[0] && mg[1] === hc[1]) && !(sm[0] === mg[0] && sm[1] === mg[1]), txt.filter((x) => x[0] > 9));
      const vc = sub(clone(base));
      const r0 = await U.generateMfnExcel(U.mfnPackOf(null, 'MCSN_647N', vc.info, vc).rows, U.mfnPackOf(null, 'MCSN_647N', vc.info, vc).head, { download: false });
      const wb0 = new ExcelJS.Workbook(); await wb0.xlsx.load(r0.buf); const t0 = []; wb0.getWorksheet('MFN LIST').eachRow((row) => row.eachCell((c) => t0.push(String(c.value == null ? '' : c.value))));
      ok('MFN 목록 엑셀(출항 전) — MGN 줄 없음 · 안내 글은 종전 자리', !t0.some((t) => /^MGN \d+대/.test(t)) && t0.some((t) => /^40FT 는 HC·45 포함/.test(t)));
    })();
    _pending.push(done);
  }
}

(async () => {
for (const d of _pending) { try { await d; } catch (e) { ok('비동기 검사(엑셀) 오류 없이 끝남', false, e && e.stack); } }
console.warn = _warn;
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { console.log('  (임시 폴더 지우기 실패 — 무시하지 않고 적어 둔다)', e.message); }
console.log(`\n5.44-01 MFN·MGN 연막검사 ${n - bad}/${n} 통과${bad ? ` — ✘ ${bad}건` : ''}`);
process.exit(bad ? 1 : 0);
})();
