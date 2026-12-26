// 5.38-01 선사 컨번호 변경 연막 — 새 판 리스트의 번호가 이기는지 실자료(OBWH 2810W 선적)로 잰다(MailPilot 2.57-02 헬퍼와 같은 소스).
//
//  왜 이 검사가 있는가 — 검수사 2026-12-04 22:04 «틀린번호도 갖고 있었고 그리고 맞는 컨번호를 버렸다는게 문제죠».
//  CLL 1차2·EDI 는 DYSU0061696, CLL 2차1 은 DSYU0061696(같은 실 BHGJ2025005259 · YTF · 40피트). 종전 합본은 279·부족 DYSU·EDI 밖 DSYU 였다.
//  02b(돌려보냄 1) — 개정 서열 차수 먼저 · 진행 숫자 같은 칸(prevCn·termCn) · 두 번 변경 · Tp/Sz 전체 · 실 여섯 자 이상 · 메일 근거 뺌.
//  같은 판정(utils.cnChangePairs)을 쓰는 세 입구 — 합본(merge_entry GMmerge) · 자동 등록(autoRegApi.buildAutoPayload) · 앱 EDI 다시 읽기(ediMapFromRaw·fullEdiMapOf) — 를 실소스로 돌린다.
const path = require('path');
const fs = require('fs');
const BUNDLE = process.argv[2];
if (!BUNDLE) { console.error('사용법: node tools/smoke_cnchange.cjs <번들.cjs>'); process.exit(1); }
global.window = global.window || globalThis;
global.document = global.document || { createElement: () => ({}) };
const U = require(path.resolve(BUNDLE));
const FX = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'cnchange_obwh2810w.json'), 'utf8'));
let fail = 0;
const ok = (cond, msg) => { console.log((cond ? '  ✓ ' : '  ✗ ') + msg); if (!cond) fail++; };
const J = (x) => JSON.stringify(x);
//  5.39-01 — 검산 틀림 짝(kind 'typo')은 실번호 짝 규칙과 따로 잇는다(OLD 는 검산이 틀린 번호다). 아래 «짝 없음» 시험은 실번호 짝(SEAL)만 본다.
const SEALP = (x) => (x || []).filter((p) => p.kind !== 'typo');
const TYPO_NEW = (r) => (r.cnChanges || []).some((p) => p.kind === 'typo' && p.to === 'DSYU0061696');
const OLD = 'DYSU0061696', NEW = 'DSYU0061696', SEAL = 'BHGJ2025005259', MIDX = 'TEMU1234565';

(async () => {
  const XLSX = await U.loadSheetJS();
  //  받은 순서(_수집기록 — 1차2 16:49 · 2차1 17:41). «1차2»·«2차1» 은 이름 서열이 같아(listRevRank 2·2) 받은 시각이 가른다 — 03_dev.md 참고.
  let MT = { '2810W CLL Data_vgm 1차2.xls': Date.parse('2026-12-04T16:49:00+09:00') / 1000, '2810W CLL Data_vgm 2차1.xls': Date.parse('2026-12-04T17:42:00+09:00') / 1000, '2810W CLL Data_vgm 2차.xls': Date.parse('2026-12-04T17:41:00+09:00') / 1000 };
  const xls = (f, edit) => {
    const aoa = f.aoa.map((r) => r.slice());
    if (edit) edit(aoa);
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), f.sheet);
    return { name: f.name, mtime: MT[f.name] || 0, buffer: new Uint8Array(XLSX.write(wb, { bookType: 'xlsx', type: 'array' })) };
  };
  const ediF = { name: FX.edi.name, mtime: 0, buffer: new Uint8Array(Buffer.from(FX.edi.text, 'utf8')) };
  const rowOf = (aoa, cn) => aoa.findIndex((r) => String(r[0]).toUpperCase() === cn);
  const merge = async (edit2, opts, edit0, extraFiles) => window.GMmerge([xls(FX.files[0], edit0), ediF, xls(FX.files[1], edit2), ...(extraFiles || [])], { loadPort: 'KRPTK', ...(opts || {}) });

  console.log('① 합본(GMmerge) — 실자료 두 판 + EDI');
  const m = await merge();
  const rep = m.report;
  ok(rep.listTotal === 280, `합본 280 (${rep.listTotal})`);
  ok(J(rep.missingCns) === '[]', `부족 없음 (${J(rep.missingCns)})`);
  ok(J(rep.extraCns) === '[]' && rep.extraTotal === 0, `EDI 밖 없음 (${J(rep.extraCns)})`);
  ok(J((rep.cnChanges || []).map((p) => [p.from, p.to, p.seal])) === J([[OLD, NEW, SEAL]]), `번호 변경 ${OLD} → ${NEW} 한 건 (${J(rep.cnChanges)})`);
  ok((rep.perFile || []).some((p) => /1차2/.test(p.name) && /구판 제외/.test(p.kind)), '개정판 순서는 그대로 — 1차2 는 구판 제외');
  const wb = XLSX.read(Buffer.from(m.xlsxBase64, 'base64'), { type: 'buffer' });
  const rows = XLSX.utils.sheet_to_json(wb.Sheets.LOADING_LIST);
  ok(rows.length === 280 && rows.some((r) => r['Cntr No'] === NEW && r.PrevCn === OLD) && !rows.some((r) => r['Cntr No'] === OLD), '합본 엑셀 — 새 번호 행에 PrevCn 옛 번호, 옛 번호 행 없음');
  ok(!wb.SheetNames.some((s) => /EDI밖/.test(s)), '«제외분(EDI밖)» 시트 없음');

  console.log('② 자동 등록(buildAutoPayload) — 합본 + EDI');
  const ll = { name: '2810WLOADLIST.xlsx', mtime: 0, buffer: new Uint8Array(Buffer.from(m.xlsxBase64, 'base64')) };
  const pay = await U.buildAutoPayload([ll, ediF], { vslCode: 'OBWH', voy: '2810W', mode: 'loading', phase: 'confirm' });
  const E = pay.ediContainers, R = pay.records;
  ok(!E[OLD] && E[NEW] && E[NEW].prevCn === OLD && E[NEW]._slotKey === NEW && E[NEW].bay, `EDI 칸 ${OLD} → ${NEW}(자리 ${E[NEW] && [E[NEW].bay, E[NEW].row, E[NEW].tier].join('-')} 그대로 · prevCn)`);
  ok(Object.keys(E).length === 280 && Object.keys(R).length === 280, `EDI 280 · 리스트 280 (${Object.keys(E).length} · ${Object.keys(R).length})`);
  ok(R[NEW] && R[NEW].sl === SEAL && !R[OLD], '리스트 — 새 번호에 실번호, 옛 번호 없음');
  ok((pay.perFile || []).some((p) => p.kind === 'cnChange' && p.count === 1), '등록 기록에 «컨번호 변경» 한 줄');
  {  // 합본 밖에서 옛 번호 행이 같이 들어와도(다른 입력) 등록 재료에 옛 번호를 남기지 않는다
    const wbx = XLSX.read(Buffer.from(m.xlsxBase64, 'base64'), { type: 'buffer' });
    const rs = XLSX.utils.sheet_to_json(wbx.Sheets.LOADING_LIST);
    rs.push({ ...rs.find((r) => r['Cntr No'] === NEW), 'Cntr No': OLD, PrevCn: '', Seal: '' });   // 실이 비어 번호 오타 짝(listTypoTwins)으로는 안 빠진다 — 이 판의 삭제가 뺀다
    const wb2 = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb2, XLSX.utils.json_to_sheet(rs), 'LOADING_LIST');
    const p2 = await U.buildAutoPayload([{ name: '2810WLOADLIST.xlsx', mtime: 0, buffer: new Uint8Array(XLSX.write(wb2, { bookType: 'xlsx', type: 'array' })) }, ediF], { vslCode: 'OBWH', voy: '2810W', mode: 'loading', phase: 'confirm' });
    ok(!p2.records[OLD] && p2.records[NEW] && !p2.ediContainers[OLD] && Object.keys(p2.records).length === 280, '옛 번호 행이 같이 와도 등록 리스트 280 · 옛 번호 없음');
  }

  console.log('③ 앱 EDI 다시 읽기(ediMapFromRaw · fullEdiMapOf) — 원문은 옛 번호를 들고 있다');
  const sec = { raw: { edi: { text: FX.edi.text } }, ediContainers: E, records: R };
  const raw = U.ediMapFromRaw(sec);
  ok(raw && !raw[OLD] && raw[NEW] && Object.keys(raw).length === 280, `원문 다시 읽기 280 · 새 번호 (${raw && Object.keys(raw).length})`);
  const full = U.fullEdiMapOf({ ...sec, records: { ...R, [OLD]: { cn: OLD, sl: SEAL } }, completed: { [OLD]: { at: 1 } } });
  ok(!full[OLD] && full[NEW] && Object.keys(full).length === 280, `옛 리스트 행·옛 완료 기록이 남아도 281 이 아니다 (${Object.keys(full).length})`);
  const oldStore = { [OLD]: { ...E[NEW], cn: OLD, prevCn: undefined, _slotKey: OLD } };
  for (const k of Object.keys(E)) if (k !== NEW) oldStore[k] = E[k];
  const full2 = U.fullEdiMapOf({ raw: sec.raw, ediContainers: oldStore, records: R });
  ok(!full2[OLD] && full2[NEW] && Object.keys(full2).length === 280, `저장본 EDI 가 옛 번호여도(옛 등록) 리스트 PrevCn 으로 이어 280 (${Object.keys(full2).length})`);
  ok(U.ediMapFromRaw({ raw: sec.raw }) && U.ediMapFromRaw({ raw: sec.raw })[OLD], '짝 근거가 없으면 원문 그대로(옛 번호) — 지어내지 않는다');
  const full3 = U.fullEdiMapOf({ raw: sec.raw, ediContainers: oldStore, records: { ...R, [OLD]: { cn: OLD, sl: SEAL } }, completed: { [OLD]: { at: 1 } } });
  ok(!full3[OLD] && Object.keys(full3).length === 280, `옛 등록 EDI 칸 + 옛 리스트 행 + 옛 완료 기록이 다 남아도 280 (${Object.keys(full3).length})`);

  console.log('④ 짝이 아닌 것 — 하나라도 안 맞으면 잇지 않는다');
  const set = (cn, col, v) => (aoa) => { const i = rowOf(aoa, cn), c = aoa[0].indexOf(col); aoa[i][c] = v; };
  let r;
  r = (await merge(set(NEW, 'Seal No.', 'BHGJ2025009999'))).report;
  ok(!SEALP(r.cnChanges).length && (J(r.extraCns) === J([NEW]) || TYPO_NEW(r)), `실번호가 다르면 짝 없음 — 종전대로 EDI 밖 (${J(r.cnChanges)})`);
  r = (await merge(set(NEW, 'Operator', 'SNK'))).report;
  ok(!SEALP(r.cnChanges).length, '선사가 다르면 짝 없음');
  r = (await merge(set(NEW, 'Tp/Sz', 'DC20'))).report;
  ok(!SEALP(r.cnChanges).length, '규격(20·40)이 다르면 짝 없음');
  r = (await merge((aoa) => { const i = rowOf(aoa, 'SPSU2040525'); aoa[i][aoa[0].indexOf('Seal No.')] = SEAL; })).report;
  ok(!SEALP(r.cnChanges).length, '같은 실번호를 셋이 나누면 짝 없음(여러 컨에 같이 쓰는 표시는 근거가 아니다)');
  r = (await merge((aoa) => { const i = rowOf(aoa, NEW); const add = aoa[i].slice(); add[0] = 'TEMU1234565'; aoa.push(add); })).report;
  ok(!SEALP(r.cnChanges).length, '같은 실번호의 새 번호가 둘이면 짝 없음(서로 하나뿐일 때만)');
  r = (await merge((aoa) => { set(NEW, 'Seal No.', 'W')(aoa); })).report;
  ok(!SEALP(r.cnChanges).length, '실번호 칸이 «W» 같은 표기면 짝 없음');

  console.log('⑥ 02b-1 개정 서열 — 차수가 먼저, 같은 차수 안에서 끝 숫자 · 파일 시각이 뒤집혀도 같다');
  const names = ['2810W CLL Data_vgm 1차.xls', '2810W CLL Data_vgm 1차1.xls', '2810W CLL Data_vgm 1차2.xls', '2810W CLL Data_vgm 2차.xls', '2810W CLL Data_vgm 2차1.xls'];
  const rk = names.map((n) => U.listRevRank(n));
  ok(rk.every((r, i) => i === 0 || r > rk[i - 1]), `1차 < 1차1 < 1차2 < 2차 < 2차1 (${J(rk)})`);
  const allCn = new Set(['A', 'B']);
  const drops = (mts) => [...U.listRevisionDrops(names.map((n, i) => ({ name: n, mtime: mts[i] })), () => allCn)].sort();
  ok(J(drops([1, 2, 3, 4, 5])) === J(names.slice(0, 4).sort()) && J(drops([5, 4, 3, 2, 1])) === J(names.slice(0, 4).sort()), '받은 시각이 거꾸로여도 2차1 하나만 남는다');
  ok(U.listRevRank('X 1차3.xls') < U.listRevRank('X 2차1.xls') && U.listRevRank('LIST (3).xls') === 3 && U.listRevRank('REVISED LIST.xls') === 50, '«1차3» 은 «2차1» 보다 옛 판 · 차수 없는 이름은 종전 그대로');
  { const save = MT; MT = { ...MT, '2810W CLL Data_vgm 1차2.xls': save['2810W CLL Data_vgm 2차1.xls'] + 99, '2810W CLL Data_vgm 2차1.xls': save['2810W CLL Data_vgm 1차2.xls'] };
    const r6 = (await merge()).report; MT = save;
    ok(r6.listTotal === 280 && (r6.cnChanges || []).length === 1 && (r6.perFile || []).some((p) => /1차2/.test(p.name) && /구판 제외/.test(p.kind)), `합본 — 1차2 의 파일 시각이 2차1 보다 늦어도 2차1 이 이긴다 · 280 · 번호 변경 1 (${r6.listTotal})`); }

  console.log('⑦ 02b-2 진행 숫자 — 옛 번호로 완료가 먼저 찍히고 새 판이 나중에 와도 280/280 · 남음 0 (prevCn·termCn 같은 칸)');
  const doneAll = {}; for (const k of Object.keys(E)) doneAll[k === NEW ? OLD : k] = { at: 1, equip: '3호기' };
  const staleR = { ...R, [OLD]: { cn: OLD, sl: SEAL, op: 'YTF', iso: '45G1', _source: '2810W CLL Data_vgm 1차2.xls' } };   // 보관소에 남은 옛 리스트 행(완료 기록이 있어 잔재 정리가 안 지운 것)
  const V = { info: { voy_l: '2810W' }, loading: { ediContainers: E, records: staleR, completed: doneAll } };
  const p0 = U.progressOf(V.loading, 'loading');
  const F = U.foldCnChange(V);
  const p1 = U.progressOf(F.loading, 'loading');
  ok(!(p0.ptk.total === 280 && p0.ptk.done === 280), `고치기 전(맞추기 없이)은 ${p0.ptk.done}/${p0.ptk.total} — 시험이 증상을 재현한다`);
  ok(p1.ptk.total === 280 && p1.ptk.done === 280 && p1.extra === 0, `같은 칸으로 맞춘 뒤 ${p1.ptk.done}/${p1.ptk.total} · 남음 ${p1.ptk.total - p1.ptk.done} · 밖 완료 ${p1.extra}`);
  ok(F.loading.completed[NEW] && F.loading.completed[NEW]._cnFrom === OLD && !F.loading.completed[OLD] && !F.loading.records[OLD], '옛 번호 완료 → 새 번호 칸 · 옛 리스트 행은 가림');
  const back = U.restoreStaleRawEdi(F);
  ok(J(back.loading.completed) === J(doneAll) && J(Object.keys(back.loading.records).sort()) === J(Object.keys(staleR).sort()) && !back.loading._cnFoldDone, '보관할 때는 DB 자료 그대로 되돌린다(옮긴 완료·가린 행)');
  //  termCn — 수집기 2.57-01 이 터미널 번호를 옛 EDI 칸에 붙인 완료(termCn) + 나중에 새 판으로 EDI 칸이 새 번호가 된 경우
  const doneT = { ...doneAll, [OLD]: { at: 1, equip: '3호기', termCn: NEW } };
  const Ft = U.foldCnChange({ info: {}, loading: { ediContainers: E, records: R, completed: doneT } });
  ok(U.progressOf(Ft.loading, 'loading').ptk.done === 280, 'termCn 완료(옛 칸)도 새 칸으로 — 280/280');
  const Eold = {}; for (const [k, v] of Object.entries(E)) if (k !== NEW) Eold[k] = v; Eold[OLD] = { ...E[NEW], cn: OLD, prevCn: undefined, _slotKey: OLD };
  const Rold = {}; for (const [k, v] of Object.entries(R)) if (k !== NEW) Rold[k] = v; Rold[OLD] = { ...R[NEW], cn: OLD, prevCn: undefined };
  const Ft2 = U.foldCnChange({ info: {}, loading: { ediContainers: { ...Eold, [NEW]: undefined }, records: Rold, completed: { ...doneAll, [OLD]: { at: 1, termCn: NEW } } } });
  ok(U.progressOf(Ft2.loading, 'loading').ptk.done === 280 && Ft2.loading.completed[OLD], 'EDI 가 아직 옛 번호면 termCn 완료는 그 칸 그대로(2.57-01 종전) — 280/280');
  { const strip = (m) => { const o = {}; for (const [k, v] of Object.entries(m)) { const { prevCn, ...rest } = v; o[k] = rest; } return o; };   // 번호 변경 표식 없이 termCn 만 있는 경우
    const Fx = U.foldCnChange({ info: {}, loading: { ediContainers: strip(E), records: strip(R), completed: { ...doneAll, [OLD]: { at: 1, termCn: NEW } } } });
    ok(U.progressOf(Fx.loading, 'loading').ptk.done === 280 && Fx.loading.completed[NEW] && !Fx.loading.completed[OLD], 'termCn 만 있어도(EDI 칸이 터미널 번호) 같은 칸 — 280/280'); }
  { const FBSRC = fs.readFileSync(path.join(__dirname, '..', 'src', 'firebase.js'), 'utf8');
  //  5.82: 항차 손질(_postVoyage)이 src/voyageFold.js(foldVoyage)로 옮겼다 — 콘앱과 한 벌.
    const VF = fs.readFileSync(path.join(__dirname, '..', 'src', 'voyageFold.js'), 'utf8');
    const pv = /const _postVoyage = foldVoyage;/.test(FBSRC) ? VF.slice(VF.indexOf('export function foldVoyage(')) : '';
    const ga = FBSRC.slice(FBSRC.indexOf('export async function fbGetArchiveVoyage('), FBSRC.indexOf('export async function fbGetArchiveVoyage(') + 800);
    ok(/v = foldCnChange\(v\)/.test(pv) && /foldCnChange\(/.test(ga), '항차를 받는 두 자리(_postVoyage · fbGetArchiveVoyage)가 foldCnChange 한 벌을 부른다'); }
  const Fb = U.foldCnChange({ info: {}, loading: { ediContainers: E, records: R, completed: { ...doneAll, [NEW]: { at: 2 } } } });
  ok(U.progressOf(Fb.loading, 'loading').ptk.done === 280 && U.progressOf(Fb.loading, 'loading').extra === 0, '옛·새 번호 둘 다 완료가 있어도 한 대 — 280/280 · 밖 완료 0');

  console.log('⑦-2 02d-1 대표 한 벌 — 같은 칸에 사람 기록(옛 열쇠)과 터미널 기록(새 열쇠)이 같이 있으면 사람 기록을 보인다');
  { const HUM = { by: '검수원A', at: 1796383326954, equip: '3호기' }, TERM = { by: '', src: 'term', at: 1796383999999, equip: '1호기' };
    const secM = { ediContainers: E, records: R, completed: { ...doneAll, [OLD]: HUM, [NEW]: TERM } };
    const Fm = U.foldCnChange({ info: {}, loading: secM });
    const shownN = Fm.loading.completed[NEW] || {};
    ok(shownN.by === '검수원A' && shownN.equip === '3호기' && shownN.at === HUM.at && shownN._cnFrom === OLD, `화면 대표 = 사람 기록(누가·호기·시각) (${J(shownN)})`);
    const sl = U.cnSlotOf(secM, NEW);
    ok(sl.prevKey === OLD && shownN._cnFrom === sl.prevKey, `쓰기 대표(cnSlotOf.prevKey ${sl.prevKey}) = 화면 대표(${shownN._cnFrom})`);
    const pm = U.progressOf(Fm.loading, 'loading');
    ok(pm.ptk.done === 280 && pm.ptk.total === 280 && pm.extra === 0, `진행 숫자는 그대로 280/280 (${pm.ptk.done}/${pm.ptk.total})`);
    const bk = U.restoreStaleRawEdi(Fm);
    ok(J(bk.loading.completed[OLD]) === J(HUM) && J(bk.loading.completed[NEW]) === J(TERM) && !bk.loading._cnFoldNew, '보관할 때는 두 기록 다 DB 모양 그대로');
    const Fa = U.foldCnChange({ info: {}, loading: { ediContainers: E, records: R, completed: { ...doneAll, [OLD]: { ...TERM, at: 1 }, [NEW]: TERM } } });
    ok(Fa.loading.completed[NEW].at === TERM.at && !Fa.loading.completed[NEW]._cnFrom && U.cnSlotOf({ ediContainers: E, records: R, completed: { [OLD]: { ...TERM, at: 1 }, [NEW]: TERM } }, NEW).prevKey === NEW, '둘 다 터미널 기록이면 새 열쇠가 대표(화면·쓰기 같음)');
    const Fh = U.foldCnChange({ info: {}, loading: { ediContainers: E, records: R, completed: { ...doneAll, [OLD]: HUM, [NEW]: { ...HUM, by: '검수원B', at: 7 } } } });
    ok(Fh.loading.completed[NEW].by === '검수원B' && U.cnSlotOf({ ediContainers: E, records: R, completed: { [OLD]: HUM, [NEW]: { ...HUM, by: '검수원B' } } }, NEW).prevKey === NEW, '둘 다 사람 기록이면 새 열쇠가 대표');
    ok(U.cnSlotPickKey({ [OLD]: HUM, [MIDX]: TERM, [NEW]: TERM }, NEW, [OLD, MIDX]) === OLD && U.cnSlotPickKey({ [OLD]: TERM, [MIDX]: TERM }, NEW, [OLD, MIDX]) === OLD, '사슬 — 사람 먼저, 없으면 새 열쇠, 없으면 옛 열쇠 사슬 순서');
    const n1 = U.cancelFailNotice(NEW, { ok: false, notCompleted: true }), n2 = U.cancelFailNotice(NEW, { ok: false, error: 'x' });
    ok(/이미 취소되었거나 완료 기록이 없습니다/.test(n1.body) && !/신호/.test(n1.body + n1.title) && /신호를 확인/.test(n2.body), '02d-3 기록이 없어 못 한 취소는 사실대로 · 그 밖은 종전 문구'); }

  console.log('⑧ 02b-3 두 번 변경(A→B→C, 같은 실, 판 순서대로) — 마지막 번호 하나');
  const MID = 'TEMU1234565';
  const f2 = { ...FX.files[1], name: '2810W CLL Data_vgm 2차.xls' };
  const setCn = (from, to) => (aoa) => { aoa[rowOf(aoa, from)][0] = to; };
  const r8 = (await merge(undefined, undefined, undefined, [xls(f2, setCn(NEW, MID))])).report;
  ok(r8.listTotal === 280 && J((r8.cnChanges || []).map((p) => [p.from, p.to, p.chain])) === J([[OLD, NEW, [OLD, MID, NEW]]]) && J(r8.missingCns) === '[]' && J(r8.extraCns) === '[]',
     `1차2 ${OLD} → 2차 ${MID} → 2차1 ${NEW} = 번호 변경 한 건(사슬) · 280 (${J(r8.cnChanges)})`);
  { const m8 = await merge(undefined, undefined, undefined, [xls(f2, setCn(NEW, MID))]);
    const rs8 = XLSX.utils.sheet_to_json(XLSX.read(Buffer.from(m8.xlsxBase64, 'base64'), { type: 'buffer' }).Sheets.LOADING_LIST);
    const p8 = await U.buildAutoPayload([{ name: '2810WLOADLIST.xlsx', mtime: 0, buffer: new Uint8Array(Buffer.from(m8.xlsxBase64, 'base64')) }, ediF], { vslCode: 'OBWH', voy: '2810W', mode: 'loading', phase: 'confirm' });
    ok(rs8.find((r) => r['Cntr No'] === NEW).PrevCn === `${OLD},${MID}` && p8.ediContainers[NEW] && !p8.ediContainers[OLD] && !p8.records[MID] && Object.keys(p8.ediContainers).length === 280, '합본 PrevCn 에 사슬 · 등록 EDI 칸은 마지막 번호');
    const F8 = U.foldCnChange({ info: {}, loading: { ediContainers: p8.ediContainers, records: { ...p8.records, [MID]: { cn: MID, sl: SEAL, _source: 'x' } }, completed: { ...doneAll, [MID]: { at: 3 } } } });
    ok(U.progressOf(F8.loading, 'loading').ptk.done === 280 && U.progressOf(F8.loading, 'loading').ptk.total === 280, '가운데 번호로 찍힌 완료·리스트 행도 마지막 번호 칸으로 — 280/280'); }
  { const rowsU = [{ cn: OLD, sl: SEAL, _file: 'a1' }, { cn: MID, sl: SEAL, _file: 'a2' }, { cn: NEW, sl: SEAL, _file: 'a3' }];
    const ordU = { a1: ['g', 0], a2: ['g', 1], a3: ['g', 2] };
    const one = U.cnChangePairs({ extra: { [NEW]: { cn: NEW, sl: SEAL, _source: 'a3' } }, missing: [OLD], rows: rowsU, edi: { [OLD]: { cn: OLD } }, order: ordU });
    const none = U.cnChangePairs({ extra: { [NEW]: { cn: NEW, sl: SEAL, _source: 'a3' } }, missing: [OLD], rows: rowsU, edi: { [OLD]: { cn: OLD }, [MID]: { cn: MID } }, order: ordU });
    ok(one.length === 1 && SEALP(none).length === 0, '가운데 번호가 EDI 에 따로 있는 컨이면 짝 없음(실번호 짝)');
    const P = (o) => U.cnChangePairs({ extra: { [NEW]: { cn: NEW, sl: SEAL, op: 'YTF', iso: '45G1', _source: 'a3', ...(o.x || {}) } }, missing: [OLD],
      rows: (o.rows || rowsU).map((r) => ({ op: 'YTF', iso: '45G1', ...r })), edi: { [OLD]: { cn: OLD, iso: '4500', ...(o.e || {}) } }, order: o.order || ordU });
    ok(P({}).length === 1, '단위 — 기준 짝 하나');
    ok(SEALP(P({ rows: [{ cn: OLD, sl: SEAL, _file: 'a1', op: 'SNK' }, { cn: MID, sl: SEAL, _file: 'a2' }, { cn: NEW, sl: SEAL, _file: 'a3' }] })).length === 0, '단위 — 앞 판 선사가 다르면 짝 없음(EDI 에 선사가 없어도)');
    ok(P({ e: { iso: '2200' } }).length === 0, '단위 — EDI 옛 칸 크기(20)가 리스트(40)와 다르면 짝 없음');
    ok(SEALP(P({ rows: [...rowsU, { cn: 'ABCU1234560', sl: SEAL, _file: 'b1' }], order: { ...ordU, b1: ['h', 0] } })).length === 0, '단위 — 다른 계열 리스트에 같은 실이 다른 컨으로 있으면 짝 없음');
    ok(P({ rows: [...rowsU, { cn: OLD, sl: SEAL, _file: 'b1' }], order: { ...ordU, b1: ['h', 0] } }).length === 1, '단위 — 다른 계열 리스트가 사슬 안의 번호면 짝 그대로'); }
  const r8c = (await merge(undefined, undefined, setCn(OLD, NEW), [xls(f2, setCn(NEW, OLD))])).report;
  ok(!SEALP(r8c.cnChanges).length, `되돌아가는 사슬(1차2 ${NEW} → 2차 ${OLD} → 2차1 ${NEW})은 짝 없음`);
  const r8d = (await merge(undefined, undefined, undefined, [xls(f2, (aoa) => { const i = rowOf(aoa, NEW); const add = aoa[i].slice(); add[0] = MID; aoa.push(add); })])).report;
  ok(!SEALP(r8d.cnChanges).length, '같은 판 안에 같은 실 번호가 둘이면 짝 없음(종전대로)');

  console.log('⑨ 02b-4 규격은 Tp/Sz 전체 — DC43 ↔ RF43 은 다른 컨');
  r = (await merge(set(NEW, 'Tp/Sz', 'RF43'))).report;
  ok(!SEALP(r.cnChanges).length && (J(r.extraCns) === J([NEW]) || TYPO_NEW(r)), `DC43 → RF43 은 짝 없음 (${J(r.cnChanges)})`);

  console.log('⑩ 02b-5 실번호 길이 — 여섯 자 이상(CHG_SEAL_MIN)');
  ok(U.CHG_SEAL_MIN === 6, `CHG_SEAL_MIN ${U.CHG_SEAL_MIN}`);
  r = (await merge(set(NEW, 'Seal No.', '12345'), undefined, set(OLD, 'Seal No.', '12345'))).report;
  ok(!SEALP(r.cnChanges).length, '다섯 자 실(12345)은 근거가 아니다');
  r = (await merge(set(NEW, 'Seal No.', '123456'), undefined, set(OLD, 'Seal No.', '123456'))).report;
  ok((r.cnChanges || []).length === 1, '여섯 자 실(123456)은 근거 — 이 사례 BHGJ2025005259(14자)도 통과');

  console.log('⑤ 변경 없는 항차는 종전과 같다');
  const m0 = await window.GMmerge([xls(FX.files[1]), ediF], { loadPort: 'KRPTK' });
  const wb0 = XLSX.read(Buffer.from(m0.xlsxBase64, 'base64'), { type: 'buffer' });
  const hdr0 = XLSX.utils.sheet_to_json(wb0.Sheets.LOADING_LIST, { header: 1 })[0];
  ok(!SEALP(m0.report.cnChanges).length && TYPO_NEW(m0.report) && J(m0.report.extraCns) === '[]', '앞 판이 없으면 실번호 짝은 없다 — 5.39-01 검산 틀린 EDI 번호면 «검산 틀림» 짝으로 잇는다(클로드3 결함 1)');
  ok(J(U.applyCnChange({ A: 1 }, {})) === J({ A: 1 }) && U.applyCnChange({ [OLD]: { cn: OLD }, [NEW]: { cn: NEW } }, { [OLD]: NEW })[OLD], '새 칸이 이미 있으면 옛 칸을 덮지 않는다');

  if (fail) { console.error(`✗ 컨번호 변경 연막 실패 ${fail}건`); process.exit(1); }
  console.log('✓ 컨번호 변경 연막 통과');
})().catch((e) => { console.error('✗ 연막 예외', e); process.exit(1); });
