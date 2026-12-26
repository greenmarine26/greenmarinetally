// 연막검사 — 5.35-01 수화물·벌크는 수석 마감텔리대로(실자료 OBWH 2807E · RZOR R131E 에서 뽑은 컨으로 돈다).
//   ① OBWH 수화물(양하 EDI F · 리스트 E)은 «풀·엠티 불일치» 가 아니다 ② RZOR 수화물(EDI 밖)·전기버스(XNX — 벌크)는 «자료별 대수 불일치» 가 아니다
//   ③ 터미널 배정이 수화물을 안 센 차이는 «번호 없음» 이 아니다 ④ 마감텔리 Lug 줄은 방향 무관 ⑤ 벌크는 알림을 만들지 않는다 ⑥ 수석 상황판과 항차 화면이 같은 수화물 판정.
import './face_src.cjs';   // 가른 화면은 이어 붙여 읽는다
import fs from 'fs';
import { idleIssuesOf } from '../src/chiefIdle.js';
import { runDiagnostics } from '../src/diagnostics.js';
import { reconcileSources } from '../src/sourceRecon.js';
import { computeTallyData, tallyFeOf } from '../src/tallyReport.js';
import { canSeeKakaoRoom } from '../src/kakaoLive.js';
import { diagLuggageCnsOf, isBulkCargoUnit, shipLuggageCount, ptkDischargeUnitsOf } from '../src/utils.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('  ✗', m); } };
const _w = console.warn; console.warn = () => {};
const F = JSON.parse(fs.readFileSync(new URL('./fixtures_lugbulk53501.json', import.meta.url), 'utf8'));
const O = F.OBWH_2807E, R = F.RZOR_R131E;
// ① 수석 상황판(5.33) — 두 배 모두 특이사항 없음
const io = idleIssuesOf('OBWH_2807E', O), ir = idleIssuesOf('RZOR_R131E', R);
ok(!io.some((x) => x.id === 'fe_conflict'), 'OBWH 수화물은 풀·엠티 불일치가 아니다 — ' + JSON.stringify(io));
ok(!ir.some((x) => x.id === 'source_recon'), 'RZOR 수화물·전기버스는 자료별 대수 불일치가 아니다 — ' + JSON.stringify(ir));
// ② 진단 한 벌 — 수화물 번호를 넘기면 fe_conflict 0, 안 넘기면(옛 동작) 1 — 판정이 수화물 번호 하나에 달려 있음을 확인
const d = O.discharge;
const run = (lug) => runDiagnostics({ ediContainers: d.ediContainers, listRecords: d.records, xrayList: {}, mode: 'discharge', voyage: O, voyageKey: 'OBWH_2807E', lugCns: lug });
ok(!run(diagLuggageCnsOf(O, 'OBWH_2807E')).some((a) => a.code === 'fe_conflict'), '수화물 번호를 넘기면 풀·엠티 불일치 없음');
ok(run([]).some((a) => a.code === 'fe_conflict'), '수화물이 아닌 컨이면 풀·엠티 불일치는 그대로 잡힌다(일반 대조 살아 있음)');
ok(diagLuggageCnsOf(O, 'OBWH_2807E').join() === 'SPSU2042317', '수화물 번호 한 벌 — ' + diagLuggageCnsOf(O, 'OBWH_2807E'));
// ③ 벌크 판정 — 전기버스·잡화는 벌크, 제작컨(SAWTBP 空箱)·정상 컨은 아님
ok(isBulkCargoUnit('XNX26330006', { desc: '新能源大巴 / ELECTRIC BUS NJL6116BEV' }), '전기버스는 벌크');
ok(isBulkCargoUnit('XNX26306001', { desc: '件杂货 / MACHINERY COMPONENTS PARTS' }), '잡화는 벌크');
ok(isBulkCargoUnit('XNX26306002', { desc: '纸箱 / CARTON GOODS' }), '카톤 포장 잡화도 벌크(낱글자 箱 로 컨테이너라 하지 않음)');
ok(!isBulkCargoUnit('SAWTBP010', { desc: '空柜 / SOC' }), '空柜·SOC 제작컨은 벌크가 아니다');
ok(!isBulkCargoUnit('SAWTBP008', { desc: '空箱 / 1GT OF CONTAINER' }), '제작컨은 벌크가 아니다');
ok(!isBulkCargoUnit('CAAU4287135', { desc: 'BUS' }), '정상 컨번호는 벌크가 아니다');
ok(!isBulkCargoUnit('XNX26330006', {}), '품명이 없으면 벌크로 단정하지 않는다');
// ④ 터미널 배정 — 수화물·벌크를 안 센 수(앱 − 2)여도 «번호 없음» 0 · 어긋남 0
const Rec = reconcileSources(R, 'discharge', { voyageKey: 'RZOR_R131E', lug: (cn) => cn === 'UETU3271836', skip: (cn) => cn === 'UETU3271836' });
const R2 = JSON.parse(JSON.stringify(R)); R2.info.planDis = Rec.app - 1;   // R131E 실물 — 터미널 배정 152 · 앱 153(수화물 포함 · 전기버스는 앱 대수 밖)
const Rec2 = reconcileSources(R2, 'discharge', { voyageKey: 'RZOR_R131E', lug: (cn) => cn === 'UETU3271836', skip: (cn) => cn === 'UETU3271836' });
ok(Rec.total === 0 && Rec.bulk.length === 1 && Rec.bulk[0].cn === 'XNX26330006', '전기버스는 어긋남이 아니라 벌크 — ' + JSON.stringify({ t: Rec.total, b: Rec.bulk }));
ok(Rec2.gapRest === 0 && Rec2.unknown === 0 && Rec2.sideExplained === 1, '터미널이 수화물을 안 센 차이는 설명됨 — ' + JSON.stringify({ g: Rec2.gap, r: Rec2.gapRest, u: Rec2.unknown, s: Rec2.sideExplained }));
const R3 = JSON.parse(JSON.stringify(R)); R3.info.planDis = Rec.app - 2;
const Rec3 = reconcileSources(R3, 'discharge', { voyageKey: 'RZOR_R131E', lug: (cn) => cn === 'UETU3271836', skip: (cn) => cn === 'UETU3271836' });
ok(Rec3.gapRest === 1 && Rec3.unknown === 1, '그보다 큰 차이는 그대로 «번호 없음» — ' + JSON.stringify({ r: Rec3.gapRest, u: Rec3.unknown }));
ok(!runDiagnostics({ ediContainers: R.discharge.ediContainers, listRecords: R.discharge.records, xrayList: {}, mode: 'discharge', voyage: R, voyageKey: 'RZOR_R131E', lugCns: diagLuggageCnsOf(R, 'RZOR_R131E'), lugCount: shipLuggageCount('RZOR_R131E') }).some((a) => /XNX26330006/.test(JSON.stringify(a.msg || ''))), '벌크는 알림을 만들지 않는다(이상없음 줄·음성을 가리지 않게)');
// ⑤ 마감텔리 — 수화물 Lug 줄은 방향 무관(예보 딱지가 선적이어도 양하 Lug)
const T = computeTallyData(R).ferry;
ok(T.inb.e20lug.total === 1, 'RZOR 양하 — 20ft Empty (Lug) 1(예보 딱지 선적) — ' + T.inb.e20lug.total);
//    제작컨(SAWTBP008 — 리스트 F)은 마감텔리에서만 40 Empty(수석 R122E·R123E·R126E·R128E·R131E) · EDI·리스트 자료는 그대로
ok(T.inb.e40.total === 1 && R.discharge.records.SAWTBP008.fe === 'F', '양하 제작컨은 마감텔리 40 Empty, 자료는 손대지 않음 — ' + JSON.stringify({ e40: T.inb.e40.total, fe: R.discharge.records.SAWTBP008.fe }));
const TT = computeTallyData(R).totals;
ok(TT.dis.E['45'] === 1 && TT.dis.F['45'] === 0, '종이에 나가는 Final Work 합계(totals) — 제작컨 L5G1 이 45 Empty 칸 — ' + JSON.stringify(TT.dis));
ok(tallyFeOf(R, 'discharge', { cn: 'SAWTBP008', fe: 'F' }) === 'E' && tallyFeOf(R, 'loading', { cn: 'SAWTBP008', fe: 'F' }) === 'F' && tallyFeOf(R, 'discharge', { cn: 'XNX26330006', fe: 'F' }) === 'F', '마감텔리 F/E 한 벌 — 양하 제작컨만 E, 선적·벌크는 자료대로');
const O2 = JSON.parse(JSON.stringify(O)); O2.info.forecast.mode = 'loading';
const TO = computeTallyData(O2).ferry;
ok(TO.inb.f20lug.total === 1, 'OBWH 예보 딱지가 선적이어도 양하 수화물은 20ft Full (Lug) — ' + TO.inb.f20lug.total);
// ⑥ 같은 판정 한 벌 — 항차 화면도 utils.diagLuggageCnsOf 를 부른다
const vp = fs.readFileSync(new URL('../src/pages/VoyagePage.jsx', import.meta.url), 'utf8');
ok(/lugCns: diagLuggageCnsOf\(voyage, voyageKey\)/.test(vp), '항차 화면이 수화물 판정 한 벌을 부른다');
const ci = fs.readFileSync(new URL('../src/chiefIdle.js', import.meta.url), 'utf8');
ok(/lugCns: diagLuggageCnsOf\(v, key\)/.test(ci), '수석 상황판도 같은 한 벌');
// ⑦ 카톡 방 글 — 소유자(검수사)·클로드만 본다(검수사 2026-12-02 06:17 «절대 노출이 되면 안됩니다 … 클로드와 저만 보면 됩니다»)
ok(canSeeKakaoRoom('김성일') && canSeeKakaoRoom('클로드') && canSeeKakaoRoom('클로드2'), '검수사·클로드는 카톡 글을 본다');
ok(!canSeeKakaoRoom('홍길동') && !canSeeKakaoRoom('') && !canSeeKakaoRoom(null), '그 밖의 검수원·이름 없음은 못 본다');
const kb = fs.readFileSync(new URL('../src/components/KakaoLiveBox.jsx', import.meta.url), 'utf8');
ok(/const can = canSeeKakaoRoom\(inspector\)/.test(kb) && /can \? kakaoLinesOf/.test(kb), '카톡 상자가 판정 한 벌을 거친다');
ok(/<KakaoLiveBox voyage=\{voyage\} inspector=\{inspector\}/.test(vp), '항차 화면이 로그인 이름을 넘긴다');
const kakaoUsers = fs.readdirSync(new URL('../src/components/', import.meta.url)).filter((f) => /\.jsx$/.test(f) && /kakaoLinesOf/.test(fs.readFileSync(new URL('../src/components/' + f, import.meta.url), 'utf8')));
ok(kakaoUsers.join() === 'KakaoLiveBox.jsx', '카톡 글을 그리는 화면은 한 곳뿐 — ' + kakaoUsers.join());
ok(/f\.raw && canSeeKakaoRoom\(inspector\)/.test(vp) && /<ForecastCard voyage=\{voyage\} mode=\{mode\} inspector=\{inspector\}/.test(vp), '예보 카드의 카톡 원문도 판정 한 벌');
const km = fs.readFileSync(new URL('../src/components/KakaoLogImportModal.jsx', import.meta.url), 'utf8');
ok(!/message: r\.raw/.test(km) && /buildWorkStatusMessage\(/.test(km), '카톡 기록 가져오기는 원문을 보고 글로 남기지 않는다');
// ⑧ RZOR 마감텔리는 수석과 같은 바우처 양식(OBWH 서식) · 벌크는 «Bulk (20/40/Grd)» 줄과 OS «BULK CARGO»(검수사 2026-12-02 08:15 «텔리도 수석이 한것처럼 수정바람»)
{
  const TD = computeTallyData(R);
  ok(TD.ferry.inb.bulk.total === 1 && TD.bulk.dis[0].cn === 'XNX26330006' && TD.ferry.inb.total.total === TD.ferry.inb.f20.total + TD.ferry.inb.e20.total + TD.ferry.inb.f20lug.total + TD.ferry.inb.e20lug.total + TD.ferry.inb.f40.total + TD.ferry.inb.e40.total + TD.ferry.inb.f40lug.total + TD.ferry.inb.e40lug.total + 1, '벌크는 Bulk 줄 · 총계에 든다 — ' + JSON.stringify(TD.ferry.inb.bulk));
  const { generateTallyExcel } = await import('../src/tallyExcel.js');
  const ExcelJS = (await import('exceljs')).default;
  const res = await generateTallyExcel(TD, { download: false });
  const wb = new ExcelJS.Workbook(); await wb.xlsx.load(res.buf);
  const fw = wb.getWorksheet('Final work rpt-voucher'), os = wb.getWorksheet('OS-IN');
  ok(!!fw && !/표준 GM 서식/.test(res.note || ''), 'RZOR 는 바우처 서식(표준 GM 서식 아님) — ' + res.note);
  ok(fw && fw.getCell('E25').value === 1 && fw.getCell('E20').value === 1, 'Final Work — Bulk 25행 1 · 20ft Empty (Lug) 20행 1');
  const osTxt = []; for (let r = 12; r <= 24; r++) osTxt.push([4, 5, 7, 8, 13].map((c) => os.getCell(r, c).value ?? '').join('|'));
  ok(osTxt.some((x) => /^BULK CARGO\|.*PKG\|1\|BUS/.test(x)) && osTxt.some((x) => /20'\(LUG\)\| EMPTY/.test(x)) && !osTxt.some((x) => /20'\(LUG\)\| FULL/.test(x)), 'OS-IN — 20\'(LUG) EMPTY · BULK CARGO BUS · OBWH 옛 줄 이름 없음 — ' + osTxt.filter(Boolean).join(' / '));
}
ok(!/r\.via !== 'kakao' \|\| canSeeKakaoRoom\(inspector\)/.test(vp) && /\{r\.by && <div/.test(vp), '5.35-03 작업자 이름은 공개 — 카톡 보고도 보낸 사람 이름을 모두에게');
// ⑨ 5.35-02 — 벌크는 평택 양하 유닛(컨테이너)에 안 든다 — 홈 카드·미르·브리핑·실번호 점검이 같은 수(RZOR R133E 187 → 186 · 검수사 08:36)
{
  const R4 = JSON.parse(JSON.stringify(R)); for (const k of Object.keys(R4.discharge.records)) if (R4.discharge.records[k]) delete R4.discharge.records[k]._customs;   // 세관 없는 배(리스트 기준 — R133E 꼴)
  const U4 = ptkDischargeUnitsOf(R4);
  ok(U4.basis === 'list' && !U4.set.has('XNX26330006') && U4.bulk.has('XNX26330006'), '리스트 기준 배에서도 벌크는 유닛 밖 · bulk 로 돌려줌 — ' + JSON.stringify({ b: U4.basis, n: U4.set.size, bulk: [...U4.bulk] }));
  const R5 = JSON.parse(JSON.stringify(R4)); R5.discharge.completed = { ...(R5.discharge.completed || {}), XNX26330006: { at: 1, by: '홍길동' } }; R5.discharge.termWork = { XNX26330006: { pos: '' } };
  const U5 = ptkDischargeUnitsOf(R5);
  ok(!U5.set.has('XNX26330006') && !U5.extra.has('XNX26330006') && U5.set.size === U4.set.size, '완료·실적이 생긴 벌크도 유닛·추가분 밖(감사 상-1)');
  const TB = computeTallyData(R5);
  ok(TB.bulk.dis.filter((x) => x.cn === 'XNX26330006').length === 1 && !Object.values(TB.ferry.inb).some((z) => z && z.items === undefined && false), '마감텔리 Bulk 줄에 한 번만');
  const vb = fs.readFileSync(new URL('../src/components/ValidationBox.jsx', import.meta.url), 'utf8');
  ok(/isBulkCargoUnit\(r\.cn, r\)/.test(vb) && /data-bulk-cargo/.test(vb) && /!_bulkSet\.has\(r\.cn\)/.test(vb), '검증 상자 — 벌크는 «EDI 에 없음» 이 아니라 따로 한 줄');
}
console.warn = _w;
if (fail) { console.log(`✗ 5.35-01 수화물·벌크 연막검사 실패 ${fail}건`); process.exit(1); }
console.log('✓ 5.35-01 수화물·벌크 연막검사 통과');
