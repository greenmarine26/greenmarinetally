// 5.39 검산 틀린 컨번호 문지기 연막 — OBWH 2810W 선적 실자료(CLL 1차2·2차1·EDI)로 두 입구(수집기 자동등록 buildAutoPayload · 앱 올리기 ediGateForSave/listGateForSave)가 같은 판정(ckGate)을 쓰는지 잰다.
//
//  왜 이 검사가 있는가 — 검수사 2026-12-05 06:11 «리스트나 EDI가 들어올 때 검산이 틀린 번호는 세는 컨으로 받지 않고, 바로 «검산 틀림» 표시와 함께 수석과 검수사에게 알리는 문입니다».
//  CLL 1차2·EDI 의 DYSU0061696 은 검산이 틀린 번호(계산 3 · 끝자리 6)다. 실물은 DSYU0061696(2차1 · 동방 적하목록).
//  두 경우 — (가) 2차 판이 오기 전(1차2 + EDI) · (나) 전 자료(1차2 + EDI + 2차1 — 번호 변경 잇기가 먼저 돌아 틀린 번호가 없어진다).
//  (다) 동방 적하목록(터미널 계획)이 있으면 어긋난 EDI 칸을 터미널 번호로 고친다(검수사 09:49 «두터미널 자료로 EDI를 다시 생성합니다»).
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
const path = require('path');
const fs = require('fs');
const BUNDLE = process.argv[2];
if (!BUNDLE) { console.error('사용법: node tools/smoke_ckgate.cjs <번들.cjs>'); process.exit(1); }
global.window = global.window || globalThis;
global.document = global.document || { createElement: () => ({}) };
const U = require(path.resolve(BUNDLE));
const FX = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'cnchange_obwh2810w.json'), 'utf8'));
const PLAN = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'ckgate_obwh2810w_pnctplan.json'), 'utf8'));
let fail = 0;
const ok = (cond, msg) => { console.log((cond ? '  ✓ ' : '  ✗ ') + msg); if (!cond) fail++; };
const J = (x) => JSON.stringify(x);
const BAD = 'DYSU0061696', GOOD = 'DSYU0061696';

(async () => {
  const XLSX = await U.loadSheetJS();
  const MT = { '2810W CLL Data_vgm 1차2.xls': Date.parse('2026-12-04T16:49:00+09:00') / 1000, '2810W CLL Data_vgm 2차1.xls': Date.parse('2026-12-04T17:42:00+09:00') / 1000 };
  const xls = (f) => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(f.aoa), f.sheet); return { name: f.name, mtime: MT[f.name] || 0, buffer: new Uint8Array(XLSX.write(wb, { bookType: 'xlsx', type: 'array' })) }; };
  const ediF = { name: FX.edi.name, mtime: 0, buffer: new Uint8Array(Buffer.from(FX.edi.text, 'utf8')) };
  const reg = async (files, opts) => {
    const m = await window.GMmerge(files, { loadPort: 'KRPTK', ...(opts && opts.planLoad ? { planLoad: opts.planLoad } : {}) });
    const ll = { name: '2810WLOADLIST.xlsx', mtime: 0, buffer: new Uint8Array(Buffer.from(m.xlsxBase64, 'base64')) };
    const p = await U.buildAutoPayload([ll, ediF], { vslCode: 'OBWH', voy: '2810W', mode: 'loading', phase: 'confirm', ...(opts || {}) });
    return { m, p, ptk: Object.values(p.ediContainers).filter((c) => c._mode === 'loading').length, nR: Object.keys(p.records).length };
  };

  console.log('① 판정 한 벌(ckBadCns·ckGate) — 형식 밖·검산 맞음은 그대로');
  ok(U.isoCheckDigit(BAD) === false && U.isoCheckDigit(GOOD) === true, `검산 — ${BAD} 틀림 · ${GOOD} 맞음`);
  const mm = { [BAD]: { cn: BAD }, [GOOD]: { cn: GOOD }, __SLOT_1_00_02: {}, ABCD12: { cn: 'ABCD12' } };
  ok(J(U.ckBadCns(mm)) === J([BAD]), '틀린 번호만 — 가상 자리·형식 밖은 손대지 않음');
  ok(U.ckBadCns(mm, new Set([BAD])).length === 0, '완료 기록(keep)에 든 번호는 빼지 않음');
  const g0 = U.ckGate({ [GOOD]: { cn: GOOD } }); ok(g0.dropped.length === 0 && Object.keys(g0.map).length === 1, '틀린 번호가 없으면 지도 그대로');
  const rec = U.ckBadRecord([BAD], [BAD], { ediFile: 'E.EDI', listFile: { [BAD]: 'L.xls' }, at: 5 });
  ok(rec[BAD].src === 'EDI·리스트' && /E\.EDI/.test(rec[BAD].file) && /L\.xls/.test(rec[BAD].file), `기록 한 줄 — 출처 둘·파일 (${J(rec)})`);
  ok(!J(rec).includes(U.isoFixLastDigit(BAD)), '끝자리를 고친 번호를 정답처럼 적지 않는다');

  console.log('② (가) 2차 판이 오기 전 — 1차2 + EDI');
  const a = await reg([xls(FX.files[0]), ediF]);
  ok(a.m.report.listTotal === 280 && J(a.m.report.ckBad) === J([BAD]), `합본 280 · 대조 리포트 검산 틀림 ${J(a.m.report.ckBad)}`);
  ok(a.ptk === 279 && a.nR === 279 && !a.p.ediContainers[BAD] && !a.p.records[BAD], `등록 EDI 평택 ${a.ptk} · 리스트 ${a.nR} — 틀린 번호는 세지 않음`);
  ok(a.p.ckBad && a.p.ckBad[BAD] && a.p.ckBad[BAD].src === 'EDI·리스트', `payload.ckBad ${J(Object.keys(a.p.ckBad))}`);
  const ak = await reg([xls(FX.files[0]), ediF], { keepCns: [BAD] });
  ok(ak.ptk === 280 && ak.p.ediContainers[BAD] && !ak.p.ckBad[BAD], '완료 기록이 있는 번호는 빼지 않는다(280)');
  const au = await reg([xls(FX.files[0]), ediF], { ckKeepUnknown: true });
  ok(au.ptk === 280 && au.p.ckBad[BAD], '완료 기록을 못 읽었으면 빼지 않고 알리기만(280 · ckBad 있음)');

  console.log('③ (나) 전 자료 — 1차2 + EDI + 2차1 · 번호 변경 잇기가 먼저');
  const b = await reg([xls(FX.files[0]), ediF, xls(FX.files[1])]);
  ok(J(b.m.report.ckBad) === '[]', `대조 리포트 — 새 판 번호로 이어진 옛 번호는 검산 틀림에 안 적힘 (${J(b.m.report.ckBad)})`);
  ok(b.ptk === 280 && b.nR === 280 && b.p.ediContainers[GOOD] && b.p.ediContainers[GOOD].prevCn === BAD && !Object.keys(b.p.ckBad).length, `EDI 평택 ${b.ptk} · 리스트 ${b.nR} · ${GOOD} 가 EDI 칸을 이어받음 · 검산 틀림 0`);

  console.log('③-2 (라) EDI 만 검산 틀림 · 리스트는 바른 번호 · 터미널 계획 없음 — 2차1 + EDI 만(클로드3 결함 1)');
  const t = await reg([xls(FX.files[1]), ediF]);
  ok(t.ptk === 280 && t.nR === 280 && t.p.ediContainers[GOOD] && t.p.ediContainers[GOOD].prevCn === BAD && !t.p.ediContainers[BAD] && !Object.keys(t.p.ckBad).length,
     `EDI 평택 ${t.ptk} · 리스트 ${t.nR} · ${GOOD} 가 EDI 칸을 이어받음 · 검산 틀림 ${Object.keys(t.p.ckBad).length} (앞 판 279/279)`);
  ok((t.m.report.cnChanges || []).some((p) => p.from === BAD && p.to === GOOD && p.kind === 'typo') && !t.m.report.extraTotal && !t.m.report.missingCns.length, `합본 — 짝(검산 틀림) · EDI 밖 0 · 부족 0`);
  {  // 앱 EDI 올리기 — 저장된 리스트가 2차1(DSYU · prevCn 없음)일 때
    const recB = {}; for (const [k, v] of Object.entries(b.p.records)) { const { prevCn, ...rest } = v; recB[k] = rest; }
    const eA = {}; for (const [k, v] of Object.entries(b.p.ediContainers)) eA[k === GOOD ? BAD : k] = k === GOOD ? { ...v, cn: BAD, _slotKey: BAD, prevCn: undefined } : v;
    const g = U.ediGateForSave(eA, { records: recB, completed: {}, mode: 'loading' });
    ok(g.map[GOOD] && !g.map[BAD] && !Object.keys(g.ckBad).length && Object.keys(g.map).length === 280, '앱 EDI 올리기도 같은 답 — 280 · 검산 틀림 0');
  }
  { const ALT = U.isoFixLastDigit(BAD);   // 끝자리만 다른 검산 맞는 번호 — 두 번째 후보
    const two = U.cnChangePairs({ extra: { [GOOD]: { cn: GOOD }, [ALT]: { cn: ALT } }, missing: [BAD], rows: [], edi: { [BAD]: { cn: BAD } }, order: {} });
    const one = U.cnChangePairs({ extra: { [GOOD]: { cn: GOOD } }, missing: [BAD], rows: [], edi: { [BAD]: { cn: BAD } }, order: {} });
    ok(U.isoCheckDigit(ALT) === true && !two.length && one.length === 1, `후보가 둘(${GOOD}·${ALT})이면 잇지 않는다 · 하나면 잇는다`);
    ok(!U.cnChangePairs({ extra: { [GOOD]: { cn: GOOD, iso: '22G1' } }, missing: [BAD], rows: [], edi: { [BAD]: { cn: BAD, iso: '4500' } }, order: {} }).length, '크기가 다르면 잇지 않는다'); }

  console.log('④ (다) 동방 적하목록(터미널 계획) — 어긋난 칸만 터미널 번호로');
  const c = await reg([xls(FX.files[0]), ediF], { planLoad: PLAN });
  ok(c.ptk === 280 && c.p.ediContainers[GOOD] && c.p.ediContainers[GOOD].planCn === BAD && c.p.ediContainers[GOOD].termFix === '검산 틀림', `(가)+계획 — EDI ${c.ptk} · ${GOOD} planCn ${c.p.ediContainers[GOOD] && c.p.ediContainers[GOOD].planCn}`);
  ok(c.nR === 279 && c.p.ckBad[BAD] && c.p.ckBad[BAD].src === '리스트', `리스트의 틀린 번호는 세지 않음(${c.nR}) · 기록 출처 리스트`);
  ok((c.p.termFixes || []).length === 1 && (c.p.perFile || []).some((x) => x.kind === 'termFix'), '등록 기록에 «터미널 자료로 EDI 고침» 한 줄');
  const d = await reg([xls(FX.files[0]), ediF, xls(FX.files[1])], { planLoad: PLAN });
  ok(d.ptk === 280 && d.nR === 280 && d.p.ediContainers[GOOD] && !Object.keys(d.p.ckBad).length, '(나)+계획 — 280 · 280 · 검산 틀림 0');
  const sameOld = {}; for (const [k, v] of Object.entries(b.p.ediContainers)) if (k !== GOOD) sameOld[k] = v;
  ok(Object.keys(sameOld).every((k) => !d.p.ediContainers[k] || !d.p.ediContainers[k].termFix), '고친 칸 밖의 EDI 칸은 그대로(전체를 덮지 않음)');

  console.log('⑤ 앱 입구 — ediGateForSave · listGateForSave 가 같은 답');
  const edi0 = {}; for (const [k, v] of Object.entries(a.p.ediContainers)) edi0[k] = v; edi0[BAD] = { ...b.p.ediContainers[GOOD], cn: BAD, _slotKey: BAD, prevCn: undefined };
  const e1 = U.ediGateForSave(edi0, { records: {}, completed: {}, mode: 'loading', file: 'OBWH 2810W.EDI' });
  ok(Object.keys(e1.map).filter((k) => e1.map[k]._mode === 'loading').length === 279 && e1.ckBad[BAD], `앱 EDI 올리기 — 279 · 검산 틀림 ${J(Object.keys(e1.ckBad))}`);
  const e2 = U.ediGateForSave(edi0, { records: { [BAD]: {} }, completed: { [BAD]: { at: 1 } }, mode: 'loading' });
  ok(e2.map[BAD] && !Object.keys(e2.ckBad).length, '앱 EDI 올리기 — 완료 기록이 있으면 남김');
  const e3 = U.ediGateForSave(edi0, { records: b.p.records, completed: {}, mode: 'loading' });
  ok(e3.map[GOOD] && !e3.map[BAD] && !Object.keys(e3.ckBad).length && e3.linked.length === 1, '앱 EDI 올리기 — 리스트에 새 번호(prevCn)가 있으면 잇기가 먼저(검산 틀림 0)');
  const e4 = U.ediGateForSave(edi0, { records: {}, completed: {}, plan: PLAN, mode: 'loading' });
  ok(e4.map[GOOD] && e4.map[GOOD].planCn === BAD && e4.termFixes.length === 1, '앱 EDI 올리기 — 동방 계획이 있으면 터미널 번호로 고침');
  const recA = {}; for (const [k, v] of Object.entries(a.p.records)) recA[k] = v; recA[BAD] = { cn: BAD, sl: 'BHGJ2025005259', op: 'YTF', iso: '45G1', fe: 'F' };
  const l1 = U.listGateForSave(recA, { savedRecords: {}, edi: edi0, completed: {}, mode: 'loading' });
  ok(Object.keys(l1.map).length === 279 && l1.ckBad[BAD] && !l1.ediAfter, `앱 리스트 올리기 — 279 · 검산 틀림 ${J(Object.keys(l1.ckBad))}`);
  const up = {}; for (const [k, v] of Object.entries(recA)) if (k !== BAD) up[k] = { ...v, _source: '2810W CLL Data_vgm 2차1.xls' }; up[GOOD] = { cn: GOOD, sl: 'BHGJ2025005259', op: 'YTF', iso: '45G1', fe: 'F', _source: '2810W CLL Data_vgm 2차1.xls' };
  const l2 = U.listGateForSave(up, { savedRecords: recA, edi: edi0, completed: {}, mode: 'loading', uploaded: new Set(Object.keys(up)) });
  ok(Object.keys(l2.map).length === 280 && l2.map[GOOD] && l2.map[GOOD].prevCn === BAD && !l2.map[BAD] && l2.ediAfter && l2.ediAfter[GOOD] && !l2.ediAfter[BAD] && !Object.keys(l2.ckBad).length,
     `앱 리스트 올리기(2차 판) — 옛 번호 버림 · EDI 칸 이음 · 280 · 검산 틀림 0 (짝 ${J(l2.pairs.map((p) => [p.from, p.to]))})`);

  console.log('⑥ 검산 맞는 번호는 아무것도 안 바뀐다 — 틀린 번호 한 대 말고 279 칸은 (나)와 같은 칸');
  const same = Object.keys(a.p.ediContainers).every((k) => b.p.ediContainers[k] && b.p.ediContainers[k].bay === a.p.ediContainers[k].bay && b.p.ediContainers[k].row === a.p.ediContainers[k].row);
  ok(same && Object.keys(a.p.ediContainers).length === 279, '(가) 279 칸 = (나) 의 같은 번호 칸(자리 그대로)');

  console.log('⑦ 화면 한 벌 — ckBadOf · termFixOf');
  const V = { loading: { ckBad: a.p.ckBad, completed: {}, ediContainers: c.p.ediContainers } };
  const cb = U.ckBadOf(V, 'loading'), tf = U.termFixOf(V, 'loading');
  ok(cb && cb.n === 1 && cb.cns[0] === BAD, `«검산 틀림 ${cb && cb.n}대 — ${cb && cb.cns.join(' ')}»`);
  ok(tf && tf.n === 1 && tf.rows[0].from === BAD && tf.rows[0].cn === GOOD, `«터미널 자료로 EDI 고침 ${tf && tf.n}대»`);
  ok(!U.ckBadOf({ loading: { ckBad: a.p.ckBad, completed: { [BAD]: { at: 1 } } } }, 'loading'), '그 번호로 완료가 찍혔으면 표시하지 않는다');
  const SRC = fs.readFileSync(path.join(__dirname, '..', 'src', 'data-tab', 'useDataTab.js'), 'utf8') + '\n' + fs.readFileSync(path.join(__dirname, '..', 'src', 'pages', 'VoyagePage.jsx'), 'utf8');   // 업로드 입구는 속(useDataTab) · 띠는 항차 화면
  ok((SRC.match(/ediGateForSave\(/g) || []).length >= 2 && /listGateForSave\(/.test(SRC) && /data-ck-bad/.test(SRC) && /data-term-fix/.test(SRC), '앱 입구 셋(EDI 올리기·자료 재처리·리스트 올리기)이 한 벌을 부르고 항차 화면 띠가 있다');
  const HP = require('./home_src.cjs').homeSrc();
  ok(/ckBadOf\(voyage, 'loading'\)/.test(HP) && /data-ck-bad/.test(HP), '홈 카드 «검산 틀림 N대»');

  console.log('⑧ 제작컨만 남음(madeOnlyLeftOf) — RZOR R134E 양하 실자료(SAWTBP004 · 140/141) · 앱이 스스로 적지 않는다');
  const R134 = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'madeleft_rzor_r134e.json'), 'utf8'));
  const mo = U.madeOnlyLeftOf({ discharge: R134 }, 'discharge');
  const pg = U.progressOf(R134, 'discharge').ptk;
  ok(pg.total === 141 && pg.done === 140 && mo && mo.n === 1 && mo.cns[0] === 'SAWTBP004', `R134E ${pg.done}/${pg.total} · «제작컨 ${mo && mo.n}대 — ${mo && mo.cns.join(' ')}»`);
  ok(mo && mo.lastAt === Math.max(...Object.values(R134.completed).map((v) => v.at)), `시각 = 양하 마지막 완료 (${mo && new Date(mo.lastAt).toISOString()})`);
  const R2 = JSON.parse(JSON.stringify(R134)); delete R2.completed[Object.keys(R2.completed).find((k) => !/SAW/.test(k))];
  ok(!U.madeOnlyLeftOf({ discharge: R2 }, 'discharge'), '제작컨 아닌 컨이 하나라도 남으면 띄우지 않는다');
  const R3 = JSON.parse(JSON.stringify(R134)); R3.completed.SAWTBP004 = { at: mo.lastAt, src: 'tally', note: '수기 확인' };
  ok(!U.madeOnlyLeftOf({ discharge: R3 }, 'discharge') && U.progressOf(R3, 'discharge').ptk.done === 141, '수기 확인을 누른 뒤 141/141 · 표시 없음');
  ok(!U.madeOnlyLeftOf({ discharge: { records: { ABCU1234560: { cn: 'ABCU1234560' } }, completed: {} } }, 'discharge'), '제작컨이 없는 배는 아무것도 안 띄운다');
  const FB = fs.readFileSync(path.join(__dirname, '..', 'src', 'firebase.js'), 'utf8');
  ok(/export async function fbMarkMadeDone/.test(FB) && /src: 'tally', note: '수기 확인'/.test(FB), '쓰기는 부수석 이상이 누를 때만(fbMarkMadeDone — src tally · note 수기 확인 · 되읽기)');
  ok(/data-made-mark/.test(SRC) && /isChief\(inspector\) \|\| isOwnerName\(inspector\)/.test(SRC) && /data-made-left/.test(HP), '항차 화면 단추는 부수석 이상만 · 홈 카드 «제작컨 N대»');

  console.log(fail ? `✗ 검산 문지기 연막 ${fail}건 실패` : '✓ 검산 문지기 연막 전부 통과');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('✗ 연막 실행 오류', e); process.exit(1); });
