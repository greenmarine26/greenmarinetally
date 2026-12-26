// 5.47 빈 FR 묶음 — EDI 대표번호 완료 = 묶음 나머지 완료 연막검사(실자료 PCSZ 2637E 2026-12-08 23:34 GET 고정본 · 실 Firebase 에 쓰지 않는다)
//   검수사 2026-12-08 23:22 «대표번호 하나를 양하 완료하면 묶인 나머지도 완료 처리» · 23:27 «EDI에 등록된 대표번호» · 23:30 «일단 리스트건부터 수정하고 양하완료 처리»
import fs from 'fs';
import { foldBundleDone, bundleRepsOf, bundleGroupsOf, isBundleEcho, progressOf, ptkDischargeUnitsOf, crewWorkStats, doneOnShiftKeys, foldCnChange } from '../src/utils.js';
import { runDiagnostics } from '../src/diagnostics.js';
import { computeTallyData } from '../src/tallyReport.js';
let fail = 0; const ok = (c, m, d) => { console.log(`${c ? '✓' : '✗'} ${m}${!c && d !== undefined ? ' — ' + JSON.stringify(d).slice(0, 300) : ''}`); if (!c) fail++; };
const F = JSON.parse(fs.readFileSync(new URL('./fixtures_bundledone547.json', import.meta.url), 'utf8'));
const V0 = F;   // 작업 전(완료 0)
const reps = bundleRepsOf(V0, 'discharge');

console.log('[0] 묶음 목록 · 대표번호');
ok(bundleGroupsOf(V0).length === 13, '묶음 13곳(수집기 bundleList)', bundleGroupsOf(V0).length);
ok(reps.length === 13 && reps.every((b) => b.others.length === 3), '13곳 모두 EDI 에 한 대(대표번호) · 나머지 3대씩', reps.map((b) => [b.rep, b.others.length]));
ok(reps.find((b) => b.no === '1').rep === 'SKHU4602479', '1번 묶음 대표 SKHU4602479(엑셀 «대표번호» 표시와 같음)');
ok(foldBundleDone(V0) === V0, '완료가 없으면 아무것도 안 바뀐다(같은 객체)');

console.log('[1] 리스트 경고 — «EDI 평택과 매칭 안 되는 컨» 에서 묶음 나머지 39대를 뺀다');
const diag = (v) => runDiagnostics({ nowMs: Date.parse('2026-12-09T20:00:00+09:00'), ediContainers: v.discharge.ediContainers, listRecords: v.discharge.records, mode: 'discharge', carrier: '', voyage: v, voyageKey: v.key });
const a0 = diag(V0);
const ex = a0.find((a) => a.code === 'list_extra'), bm = a0.find((a) => a.code === 'bundle_member');
ok(!ex, '«리스트에 EDI 평택과 매칭 안되는 컨» 경고가 없다(종전 39개)', ex && ex.msg);
ok(bm && bm.count === 39 && bm.level === 'info', '안내 «빈 FR 묶음 13곳 — … 나머지 39대는 대표번호를 완료하면 함께 완료»', bm && bm.msg);

console.log('[2] 대표번호 완료 → 나머지 완료(사람·시각·호기 그대로 + 묶음 표시)');
const T = Date.parse('2026-12-09T19:40:00+09:00');
const comp = {};
reps.forEach((b, i) => { comp[b.rep] = i < 12 ? { by: '김성일', at: T + i * 60000, equip: 'QC02' } : { by: '', src: 'term', at: T + 99 * 60000 }; });   // 13번째는 터미널 반영
const V1 = foldBundleDone({ ...V0, discharge: { ...V0.discharge, completed: comp } });
const c1 = V1.discharge.completed;
ok(Object.keys(c1).length === 52, '완료 52대 = 대표 13 + 나머지 39', Object.keys(c1).length);
const m1 = c1.SKHU4602458;
ok(m1 && m1.by === '김성일' && m1.at === T && m1.equip === 'QC02' && m1._bundleOf === 'SKHU4602479' && isBundleEcho(m1), '1번 묶음 SKHU4602458 — 김성일 · 같은 시각 · QC02 · 묶음 SKHU4602479', m1);
const last = reps[12]; const mt = c1[last.others[0]];
ok(mt && mt.src === 'term' && mt._bundleOf === last.rep, '터미널 실적으로 완료된 대표번호도 따라간다(src term 그대로)', mt);
ok(!isBundleEcho(c1.SKHU4602479), '대표번호 기록은 묶음 표시 없음(사람 기록 그대로)');

console.log('[3] 남은 대수 — 세관 476 기준, 대표만 완료면 39대가 «부족» 으로 남던 것이 0');
const sh = new Set();
const p0 = progressOf({ ...V0.discharge, completed: comp }, 'discharge', sh, ptkDischargeUnitsOf({ ...V0, discharge: { ...V0.discharge, completed: comp } }, sh), {});
const p1 = progressOf(V1.discharge, 'discharge', sh, ptkDischargeUnitsOf(V1, sh), {});
ok(p0 && p1 && p1.total === p0.total, `분모 같음(${p1 && p1.total})`, [p0, p1]);
ok(p1.done - p0.done === 39, `완료 ${p0.done} → ${p1.done} (+39 · 묶음 나머지)`, [p0.done, p1.done]);

console.log('[4] 작업량은 묶음 1대 — 사람·호기·교대');
const cw = crewWorkStats(V1); const n = (cw.rows || []).reduce((s, r) => s + (r.dis || 0), 0);
ok(n === 12, `호기·사람별 양하 12대(김성일 대표 12 · 터미널 1은 사람 없음 · 나머지 39 안 셈)`, { n, rows: cw.rows });
const sk = doneOnShiftKeys(V1);
ok(sk.discharge === 13, `교대 작업량 13대(대표번호만)`, sk);

console.log('[5] 마감텔리 Final Work — 묶음은 1대(종전 bundleFold 그대로)');
let td = null; try { td = computeTallyData(V1, 'discharge', { voyageKey: 'PCSZ_2637E' }); } catch (e) { td = { err: String(e && e.message || e) }; }
ok(td && !td.err, '마감텔리 계산 오류 없음', td && td.err);

console.log('[6] 대표번호 취소 → 나머지도 풀림 · 사람이 따로 완료한 나머지는 그대로');
const comp2 = { ...comp }; delete comp2.SKHU4602479; comp2.SKHU4602463 = { by: '박진우', at: T + 5000 };
const V2 = foldBundleDone({ ...V0, discharge: { ...V0.discharge, completed: comp2 } });
ok(!V2.discharge.completed.SKHU4602458 && !V2.discharge.completed.SKHU4602484, '대표 취소 → SKHU4602458·4484 완료 아님');
ok(V2.discharge.completed.SKHU4602463.by === '박진우' && !V2.discharge.completed.SKHU4602463._bundleOf, '사람이 따로 완료한 SKHU4602463 은 그 기록 그대로');
ok(!foldBundleDone({ ...V0, discharge: { ...V0.discharge, completed: { SKHU4602479: { by: 'x', at: T, flag: 'missing' } } } }).discharge.completed.SKHU4602458, '대표가 누락(flag missing)이면 따라가지 않는다');

console.log('[7] 네 대 모두 EDI 에 있는 묶음(ATPR 2647E·2648E 모양)은 손대지 않는다');
const g1 = bundleGroupsOf(V0)[0].cns; const edi4 = { ...V0.discharge.ediContainers }; for (const cn of g1) edi4[cn] = { cn, fe: 'E' };
const V4 = { ...V0, discharge: { ...V0.discharge, ediContainers: edi4, completed: { [g1[0]]: { by: 'x', at: T } } } };
ok(!bundleRepsOf(V4, 'discharge').some((b) => g1.includes(b.rep)) && Object.keys(foldBundleDone(V4).discharge.completed).length === 1, '그 묶음은 대표번호 판정 없음 · 각자 완료');
ok(foldBundleDone({ ...V1, bundleList: { _meta: { error: '서류 후보가 여럿' } } }).discharge.completed === V1.discharge.completed, '묶음 목록이 «못 읽음» 이면 그대로');

console.log('[8] 들어오는 자리 한 벌');
//  5.82: 항차 손질(_postVoyage)이 src/voyageFold.js(foldVoyage)로 옮겼다 — 콘앱과 한 벌.
const fb = fs.readFileSync(new URL('../src/voyageFold.js', import.meta.url), 'utf8') + fs.readFileSync(new URL('../src/firebase.js', import.meta.url), 'utf8');
ok(/v = foldCnChange\(v\);[^\n]*\n  try \{ v = foldBundleDone\(v\);/.test(fb), '_postVoyage — foldCnChange 바로 다음 foldBundleDone');
ok(/return foldBundleDone\(foldCnChange\(/.test(fb), '보관 항차 읽기도 같은 한 벌');
ok(!/foldBundleDone[^\n]*\b(set|update)\(/.test(fb), 'DB 에 쓰지 않는다(보이기만)');
ok(typeof foldCnChange === 'function', 'foldCnChange 그대로');

console.log(fail ? `\n✗ ${fail}건 실패` : '\n✓ 모두 통과');
process.exit(fail ? 1 : 0);
