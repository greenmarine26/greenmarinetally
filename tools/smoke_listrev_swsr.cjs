// 5.39 선사 리스트 개정 · 터미널 계획 묶음 잇기 연막 — SWSR 2613S 선적 실자료(리스트 세 판 · 플랜 EDI · 카토스 선적 계획 815 · 마감텔리 EDI)로 잰다.
//
//  왜 이 검사가 있는가 — 장금상선 12-03 17:08 «컨테이너번호 일부 변경되어 CLL파일 재송부»((Excel)2.xls)가 엠티 17대 번호를 바꿨는데 뒤에 온 플랜 EDI 는 옛 번호였다.
//  합본은 새 번호 17대를 «EDI 밖»으로 자르고 옛 번호 17대를 «부족»으로 남겨 앱 798 + 완료 밖 17 이 됐다.
//  검수사 2026-12-05 09:38 «변경된 컨은 버립니다. 그리고 빈자리에 임의로 새로운컨을 넣습니다 … 엠티일경우죠» · 09:49 «두터미널 자료로 EDI를 다시 생성합니다».
const path = require('path');
const fs = require('fs');
const zlib = require('zlib');
const BUNDLE = process.argv[2];
if (!BUNDLE) { console.error('사용법: node tools/smoke_listrev_swsr.cjs <번들.cjs>'); process.exit(1); }
global.window = global.window || globalThis;
global.document = global.document || { createElement: () => ({}) };
const U = require(path.resolve(BUNDLE));
const FX = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname, 'fixtures', 'listrev_swsr2613s.json.gz'))).toString('utf8'));
let fail = 0;
const ok = (cond, msg) => { console.log((cond ? '  ✓ ' : '  ✗ ') + msg); if (!cond) fail++; };
const J = (x) => JSON.stringify(x);

(async () => {
  const XLSX = await U.loadSheetJS();
  const xls = (f) => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(f.aoa), f.sheet); return { name: f.name, mtime: f.mtime, buffer: new Uint8Array(XLSX.write(wb, { bookType: 'xlsx', type: 'array' })) }; };
  const ediF = { name: FX.edi.name, mtime: FX.edi.mtime, buffer: new Uint8Array(Buffer.from(FX.edi.text, 'utf8')) };
  const [L0, L1, L2] = FX.files;
  const PLAN = FX.catosPlanLoad;
  const run = async (files, planLoad) => {
    const m = await window.GMmerge(files, { loadPort: 'KRPTK', ...(planLoad ? { planLoad } : {}) });
    const ll = { name: '2613SLOADLIST.xlsx', mtime: 0, buffer: new Uint8Array(Buffer.from(m.xlsxBase64, 'base64')) };
    const p = await U.buildAutoPayload([ll, ediF], { vslCode: 'SWSR', voy: '2613S', mode: 'loading', phase: 'confirm', ...(planLoad ? { planLoad } : {}) });
    const ptkKeys = Object.keys(p.ediContainers).filter((k) => p.ediContainers[k]._mode === 'loading');
    return { r: m.report, p, ptkKeys };
  };
  const cnsOf = async (f) => new Set(((await U.parseListExcel(xls(f).buffer)).records || []).map((r) => String(r.cn || '').toUpperCase()));
  const S1 = await cnsOf(L1), S2 = await cnsOf(L2);
  const gone = [...S1].filter((c) => !S2.has(c)).sort(), added = [...S2].filter((c) => !S1.has(c)).sort();
  ok(gone.length === 17 && added.length === 17, `리스트 1판→2판 번호 변경 ${gone.length}↔${added.length}`);
  if (gone.length !== 17) { console.log('  (리스트 첫 칸이 컨번호가 아니면 이 검사가 셀 수 없다)'); }

  console.log('① 리스트 개정만(터미널 계획 없음) — 세 판 + 플랜 EDI');
  const a = await run([xls(L0), xls(L1), xls(L2), ediF]);
  ok(a.r.listTotal === 815 && !a.r.missingCns.length && !a.r.extraTotal, `합본 ${a.r.listTotal} · 부족 ${a.r.missingCns.length} · EDI 밖 ${a.r.extraTotal}`);
  ok(a.r.cnChanges.length === 17 && a.r.cnChanges.every((p) => p.kind === 'group' && p.why === '리스트 개정'), `번호 변경 ${a.r.cnChanges.length}건(엠티 묶음 · 리스트 개정)`);
  ok(a.ptkKeys.length === 815 && Object.keys(a.p.records).length === 815 && added.every((c) => a.p.ediContainers[c]) && gone.every((c) => !a.p.ediContainers[c] && !a.p.records[c]), `등록 EDI 평택 ${a.ptkKeys.length} · 리스트 ${Object.keys(a.p.records).length} · 새 번호 17 칸 · 옛 번호 0`);
  ok(!Object.keys(a.p.ckBad).length, '검산 틀림 0 — 검산 맞는 번호는 아무것도 안 바뀐다');

  console.log('② 터미널 계획만(1판 없음 — 리스트 개정 근거 없음) + 카토스 선적 계획 815');
  const b0 = await run([xls(L0), xls(L2), ediF]);
  ok(b0.r.listTotal === 798 && b0.r.missingCns.length === 17 && b0.r.extraTotal === 17, `계획 없으면 종전대로 798 · 부족 17 · EDI 밖 17 (2.25 규칙 그대로)`);
  const b = await run([xls(L0), xls(L2), ediF], PLAN);
  ok(b.r.listTotal === 815 && b.r.cnChanges.length === 17 && b.r.cnChanges.every((p) => p.why === '터미널 계획'), `계획 있으면 815 · 짝 ${b.r.cnChanges.length}(터미널 계획)`);
  ok(b.ptkKeys.length === 815 && added.every((c) => b.p.ediContainers[c] && b.p.ediContainers[c].prevCn), '등록 EDI 815 · 새 번호 17 칸(prevCn)');

  console.log('③ 터미널 자료로 EDI 다시 생성 — 번호는 어긋난 칸만 · 자리는 터미널 계획대로(13:28 정본대로)');
  const c = await run([xls(L0), xls(L1), xls(L2), ediF], PLAN);
  const tf = c.p.termFixes || [];
  ok(tf.length === 17 && tf.every((f) => added.includes(f.to) && f.moved), `번호 고친 칸 ${tf.length} · 그중 터미널 자리로 옮긴 칸 ${tf.filter((f) => f.moved).length}`);
  const fixedKeys = new Set(tf.map((f) => f.to));
  ok(Object.keys(c.p.ediContainers).filter((k) => !fixedKeys.has(k)).every((k) => !c.p.ediContainers[k].termFix), '번호를 고친 것은 17 칸뿐');
  //  13:28 정본대로 — 터미널 계획에 든 컨은 전부 터미널 자리로 · 겹침 0 · 마감텔리 EDI(실제 선적) 자리와 같음
  const fin0 = {}; for (const x of U.parseBAPLIE(FX.finalEdi.text).containers) fin0[x.cn] = `${Number(x.bay)}|${x.row}|${x.tier}`;
  const pos = (r) => `${Number(r.bay)}|${r.row}|${r.tier}`;
  ok(added.every((x) => [26, 30].includes(Number(c.p.ediContainers[x].bay)) && pos(c.p.ediContainers[x]) === fin0[x]), `새 번호 17대 — 터미널 자리(${[...new Set(added.map((x) => c.p.ediContainers[x].bay))].join('·')}번 홀드) = 실제 선적 자리`);
  const cells = {}; for (const [k, r] of Object.entries(c.p.ediContainers)) if (r.bay) (cells[pos(r)] = cells[pos(r)] || []).push(k);
  ok(Object.values(cells).every((a) => a.length === 1) && !(c.p.termClash || []).length, `겹친 칸 ${Object.values(cells).filter((a) => a.length > 1).length} · EDI ${Object.keys(c.p.ediContainers).length}칸`);
  ok(c.ptkKeys.every((k) => fin0[k] === pos(c.p.ediContainers[k])), `평택 선적 ${c.ptkKeys.length}대 모두 실제 선적 자리와 같음 · 터미널 자리로 옮긴 칸 ${c.p.termMoved}`);
  ok(a.ptkKeys.every((k) => !a.p.ediContainers[k].planPosFrom), '터미널 계획이 없으면 자리는 플랜 EDI 그대로');
  //  겹침 단위 — 계획에 없는 칸(통과)이 터미널 자리와 겹치면 지어내지 않고 planPosClash
  const tE = { OLDU1234567: { cn: 'OLDU1234567', fe: 'E', iso: '4500', pod: 'CNSHA', op: 'SKR', bay: '10', row: '01', tier: '82', _mode: 'loading' },
    TRNU0000016: { cn: 'TRNU0000016', bay: '26', row: '06', tier: '08', _mode: 'transit' } };
  const tP = { NEWU1234565: { fe: 'E', iso: '4510', pod: 'CNSHA', op: 'SKR', to: '260608' } };
  const tr = U.termEdiFix(tE, { plan: tP, records: { NEWU1234565: { cn: 'NEWU1234565', fe: 'E', iso: '45G1', pod: 'CNSHA' } }, mode: 'loading' });
  ok(tr.map.NEWU1234565 && tr.map.NEWU1234565.bay === '26' && tr.map.TRNU0000016.planPosClash && tr.clash.length === 1, '계획에 없는 통과 칸과 겹치면 겹침으로 알림(옮기지 않음)');
  ok(added.every((x) => c.p.ediContainers[x].planCn && gone.includes(c.p.ediContainers[x].planCn)), '고친 칸마다 원래 EDI 번호(planCn)');

  console.log('④ 정정 전 앱 자료(보관 백업 loading_before) — 완료 815 중 EDI 밖 17 → 새 등록으로 0');
  const comp = new Set(FX.before.compKeys), ediB = new Set(FX.before.ediKeys);
  const outB = [...comp].filter((k) => !ediB.has(k)).length;
  const outA = [...comp].filter((k) => !c.ptkKeys.includes(k)).length;
  const remA = c.ptkKeys.filter((k) => !comp.has(k)).length;
  ok(outB === 17, `정정 전 — 완료 ${comp.size} 가운데 EDI 칸 밖 ${outB} · EDI ${ediB.size}`);
  ok(outA === 0 && remA === 0, `새 등록 뒤 — 완료 밖 ${outA} · 남음 ${remA} (815/815)`);

  console.log('⑤ 마감텔리 EDI(실제 선적) 와 대조');
  const fin = U.parseBAPLIE(FX.finalEdi.text);
  const finSet = new Set(fin.containers.map((x) => x.cn));
  ok(added.every((x) => finSet.has(x)) && gone.every((x) => !finSet.has(x)), '실제 선적은 새 번호 17 · 옛 번호 0 — 앱 등록과 같다');

  console.log('⑥ 묶음 잇기 판정 단위 — 다른 묶음(크기·POD·풀엠티)은 잇지 않는다');
  //  옛 판·새 판이 반 넘게 겹친다(개정) — AAAU… 석 대가 두 판에 같이 있다
  const one = (o) => U.cnChangePairs({ extra: { NEWU1234565: { cn: 'NEWU1234565', fe: 'E', iso: '45G1', pod: 'CNSHA', _source: 'n', ...(o.x || {}) } }, missing: ['OLDU1234567'],
    rows: [{ cn: 'OLDU1234567', _file: 'o' }, { cn: 'NEWU1234565', _file: 'n' }, ...['AAAU0000010', 'AAAU0000020', 'AAAU0000030'].flatMap((c) => [{ cn: c, _file: 'o' }, { cn: c, _file: 'n' }])], edi: { OLDU1234567: { cn: 'OLDU1234567', fe: 'E', iso: '4500', pod: 'CNSHA', op: 'SKR', ...(o.e || {}) } }, order: { o: ['s', 0], n: ['s', 1] }, plan: o.plan || null });
  ok(one({}).length === 1, '기준 — 엠티 같은 묶음 · 옛 판에 옛 번호 → 짝');
  ok(U.cnChangePairs({ extra: { NEWU1234565: { cn: 'NEWU1234565', fe: 'E', iso: '45G1', pod: 'CNSHA', _source: 'n' } }, missing: ['OLDU1234567'], rows: [{ cn: 'OLDU1234567', _file: 'o' }, { cn: 'NEWU1234565', _file: 'n' }],
    edi: { OLDU1234567: { cn: 'OLDU1234567', fe: 'E', iso: '4500', pod: 'CNSHA' } }, order: { o: ['s', 0], n: ['s', 1] } }).length === 0, '이름만 같고 겹치지 않는 두 리스트(다른 선사)는 개정이 아니다 — 짝 없음');
  ok(one({ e: { iso: '2200' } }).length === 0, '크기가 다르면 짝 없음');
  ok(one({ e: { pod: 'CNTAO' } }).length === 0, 'POD 가 다르면 짝 없음');
  ok(one({ x: { fe: 'F' }, e: { fe: 'F' } }).length === 0, '풀은 리스트 개정만으로 잇지 않는다(실번호 짝 규칙 몫)');
  ok(one({ x: { fe: 'F' }, e: { fe: 'F' }, plan: { NEWU1234565: { fe: 'F' } } }).length === 1, '풀도 터미널 계획에 새 번호가 있으면 잇는다');
  ok(one({ plan: { NEWU1234565: {}, OLDU1234567: {} } }).length === 0, '터미널 계획에 옛 번호가 있으면 버린 컨이 아니다 — 짝 없음');
  ok(one({ x: { op: 'HAS' } }).length === 0, '선사가 다르면 짝 없음');

  console.log('⑦ 앱 리스트 올리기(listGateForSave) — 같은 한 벌 · 다른 선사 리스트를 따로 올리면 잇지 않는다');
  const recOf = async (f) => { const o = {}; for (const r of ((await U.parseListExcel(xls(f).buffer)).records || [])) o[String(r.cn).toUpperCase()] = { ...r, _source: f.name }; return o; };
  const R0 = await recOf(L0), R1 = await recOf(L1), R2 = await recOf(L2);
  const E0 = {}; for (const c of U.parseBAPLIE(FX.edi.text).containers) if (c.cn) E0[c.cn] = { ...c, _mode: U.isPyeongtaekPort(c.pol) ? 'loading' : 'transit' };
  const g1 = U.listGateForSave({ ...R0, ...R2 }, { savedRecords: { ...R0, ...R1 }, edi: E0, completed: {}, mode: 'loading', uploaded: new Set(Object.keys(R2)) });
  ok(g1.pairs.length === 17 && Object.keys(g1.map).length === 815 && g1.ediAfter && added.every((c) => g1.ediAfter[c]) && gone.every((c) => !g1.map[c] && !g1.ediAfter[c]), `2판 올리기 — 짝 ${g1.pairs.length} · 리스트 ${Object.keys(g1.map).length} · EDI 칸 이음`);
  const g2 = U.listGateForSave({ ...R1, ...R0 }, { savedRecords: R1, edi: E0, completed: {}, mode: 'loading', uploaded: new Set(Object.keys(R0)) });
  ok(g2.pairs.length === 0, `다른 선사(HAS) 리스트를 따로 올리면 짝 0 (${g2.pairs.length})`);
  const LL = {}; for (const [k, v] of Object.entries({ ...R0, ...R1 })) LL[k] = { ...v, _source: '2613SLOADLIST.xlsx' };   // 정정 전 앱 저장본은 전부 수집기 합본 출처
  const g3 = U.listGateForSave({ ...LL, ...R2 }, { savedRecords: LL, edi: E0, completed: {}, mode: 'loading', uploaded: new Set(Object.keys(R2)) });
  ok(g3.pairs.length === 17 && Object.keys(g3.map).length === 815, `저장본이 합본(2613SLOADLIST.xlsx) 출처여도 2판을 올리면 짝 ${g3.pairs.length} · ${Object.keys(g3.map).length}`);
  const LL0 = {}; for (const [k, v] of Object.entries(R1)) LL0[k] = { ...v, _source: '2613SLOADLIST.xlsx' };
  const g4 = U.listGateForSave({ ...LL0, ...R0 }, { savedRecords: LL0, edi: E0, completed: {}, mode: 'loading', uploaded: new Set(Object.keys(R0)) });
  ok(g4.pairs.length === 0, `합본 저장본 위에 다른 선사 리스트를 올리면(겹침 0) 짝 0 (${g4.pairs.length})`);

  console.log('⑧ 리스트에만 있는 검산 틀린 번호 — 수집기 입구·앱 입구가 같은 «검산 틀림»(클로드3 결함 2)');
  const BADL = 'SKHU9902905';
  ok(U.isoCheckDigit(BADL) === false, `${BADL} 검산 틀림`);
  const L2b = { ...L2, aoa: L2.aoa.map((r) => r.slice()) };
  { const i0 = L2b.aoa.findIndex((r) => r.some((c) => String(c).toUpperCase() === 'SKHU9902904')); const row = L2b.aoa[i0].map((c) => (String(c).toUpperCase() === 'SKHU9902904' ? BADL : c)); L2b.aoa.push(row); }
  const h = await run([xls(L0), xls(L1), xls(L2b), ediF]);
  ok(h.r.listTotal === 815 && (h.r.ckBad || []).includes(BADL) && !h.r.extraCns.includes(BADL), `합본 ${h.r.listTotal}(세지 않음) · 리포트 검산 틀림 ${J(h.r.ckBad)} · EDI 밖에 없음`);
  ok(h.p.ckBad && h.p.ckBad[BADL] && h.p.ckBad[BADL].src === '리스트' && !h.p.records[BADL] && Object.keys(h.p.records).length === 815, `자동등록 — 검산 틀림 기록(${J(Object.keys(h.p.ckBad))}) · 리스트 815`);
  const R2b = await recOf(L2b);
  const g5 = U.listGateForSave({ ...R0, ...R2b }, { savedRecords: { ...R0, ...R1 }, edi: E0, completed: {}, mode: 'loading', uploaded: new Set(Object.keys(R2b)) });
  ok(g5.ckBad[BADL] && g5.ckBad[BADL].src === '리스트' && !g5.map[BADL], `앱 리스트 올리기 — 같은 «검산 틀림»(${J(Object.keys(g5.ckBad))})`);

  console.log('⑨ 캔슬 의심(검수사 17:53) — 터미널 계획·최신 리스트 어디에도 없는 옛 EDI 번호는 대수에서 빼고 따로 · 겹침 0');
  {
    const cellAt = (E, ck) => Object.keys(E).find((k) => E[k].bay && `${Number(E[k].bay)}-${E[k].row}-${E[k].tier}` === ck);
    const E0p = U.parseBAPLIE(FX.edi.text).containers;
    //  캔슬 잔존 — EDI 칸이 터미널 계획에서는 다른 컨의 자리인 번호를 계획·리스트에서 빼 본다(빼지 않으면 그 칸이 겹친다 — 클로드3 결함 3)
    const pos6 = (x) => String(x.bay).padStart(2, '0') + x.row + x.tier;
    const tcell = {}; for (const [cn, v] of Object.entries(PLAN)) if (v && v.to) tcell[v.to] = cn;
    const Yuse = (E0p.find((x) => S2.has(x.cn) && !gone.includes(x.cn) && PLAN[x.cn] && tcell[pos6(x)] && tcell[pos6(x)] !== x.cn) || {}).cn;
    const L2c = { ...L2, aoa: L2.aoa.filter((r) => !r.some((c) => String(c).toUpperCase() === Yuse)) };
    const P2 = { ...PLAN }; delete P2[Yuse];
    const k1 = await run([xls(L0), xls(L1), xls(L2c), ediF], P2);
    const cells = {}; for (const [kk, r] of Object.entries(k1.p.ediContainers)) if (r.bay) (cells[`${Number(r.bay)}|${r.row}|${r.tier}`] = cells[`${Number(r.bay)}|${r.row}|${r.tier}`] || []).push(kk);
    ok(Yuse && k1.p.cancelSusp && k1.p.cancelSusp[Yuse] && !k1.p.ediContainers[Yuse] && k1.ptkKeys.length === 814 && Object.keys(k1.p.records).length === 814,
       `캔슬 ${Yuse}(${E0p.find((x) => x.cn === Yuse) && [E0p.find((x) => x.cn === Yuse).bay, E0p.find((x) => x.cn === Yuse).row, E0p.find((x) => x.cn === Yuse).tier].join('-')}) — 캔슬 의심 ${J(Object.keys(k1.p.cancelSusp || {}))} · EDI 평택 ${k1.ptkKeys.length} · 리스트 ${Object.keys(k1.p.records).length}`);
    ok(Object.values(cells).every((a) => a.length === 1) && !(k1.p.termClash || []).length, `겹친 칸 ${Object.values(cells).filter((a) => a.length > 1).length}`);
    const ll = await window.GMmerge([xls(L0), xls(L1), xls(L2c), ediF], { loadPort: 'KRPTK', planLoad: P2 });
    const pk = await U.buildAutoPayload([{ name: '2613SLOADLIST.xlsx', mtime: 0, buffer: new Uint8Array(Buffer.from(ll.xlsxBase64, 'base64')) }, ediF], { vslCode: 'SWSR', voy: '2613S', mode: 'loading', phase: 'confirm', planLoad: P2, keepCns: [Yuse] });
    ok(pk.ediContainers[Yuse] && !Object.keys(pk.cancelSusp || {}).length, '완료 기록이 있는 번호는 빼지 않는다');
    const pu = await U.buildAutoPayload([{ name: '2613SLOADLIST.xlsx', mtime: 0, buffer: new Uint8Array(Buffer.from(ll.xlsxBase64, 'base64')) }, ediF], { vslCode: 'SWSR', voy: '2613S', mode: 'loading', phase: 'confirm', planLoad: P2, ckKeepUnknown: true });
    ok(pu.ediContainers[Yuse] && !Object.keys(pu.cancelSusp || {}).length, '완료 기록을 못 읽었으면 빼지 않는다');
    const half = {}; Object.keys(P2).slice(0, 300).forEach((c) => { half[c] = P2[c]; });
    const ph = await U.buildAutoPayload([{ name: '2613SLOADLIST.xlsx', mtime: 0, buffer: new Uint8Array(Buffer.from(ll.xlsxBase64, 'base64')) }, ediF], { vslCode: 'SWSR', voy: '2613S', mode: 'loading', phase: 'confirm', planLoad: half });
    ok(!Object.keys(ph.cancelSusp || {}).length, '터미널 계획이 덜 들어왔으면(평택 EDI 의 80% 미만) 빼지 않는다');
    const pn = await U.buildAutoPayload([{ name: '2613SLOADLIST.xlsx', mtime: 0, buffer: new Uint8Array(Buffer.from(ll.xlsxBase64, 'base64')) }, ediF], { vslCode: 'SWSR', voy: '2613S', mode: 'loading', phase: 'confirm' });
    ok(!Object.keys(pn.cancelSusp || {}).length && pn.ediContainers[Yuse], '터미널 계획이 없으면 손대지 않는다');
    ok(!Object.keys(c.p.cancelSusp || {}).length, '캔슬이 없는 실자료(세 판 + 계획 815)는 캔슬 의심 0');
    const V = { loading: { cancelSusp: k1.p.cancelSusp, completed: {} } };
    ok(U.cancelSuspOf(V, 'loading') && U.cancelSuspOf(V, 'loading').n === 1 && !U.cancelSuspOf({ loading: { cancelSusp: k1.p.cancelSusp, completed: { [Yuse]: { at: 1 } } } }, 'loading'), '화면 한 벌 — «계획·리스트에 없음(캔슬 의심) 1대» · 그 번호로 완료가 찍히면 안 보임');
    const g6 = U.listGateForSave({ ...R0, ...(await recOf(L2c)) }, { savedRecords: { ...R0, ...R1 }, edi: E0, completed: {}, plan: P2, mode: 'loading', uploaded: new Set(Object.keys(await recOf(L2c))) });
    ok(g6.cancelSusp && g6.cancelSusp[Yuse] && g6.ediAfter && !g6.ediAfter[Yuse], '앱 리스트 올리기도 같은 캔슬 의심');
  }

  console.log(fail ? `✗ 리스트 개정 연막 ${fail}건 실패` : '✓ 리스트 개정 연막 전부 통과');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('✗ 연막 실행 오류', e); process.exit(1); });
