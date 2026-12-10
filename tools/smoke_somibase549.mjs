// 5.49-01 미르 → 솜이 부탁은 선사 자료(EDI·리스트·PDF)가 들어온 배만 — 연막검사
//   검수사 2026-12-10 12:48 «항차등록만 보고 시키는것 같습니다. 헛일을 시키는 거죠 일조나 연태나 …» · 12:51 «선사로 부터 기본 자료를 받은후 (EDI나 리스트나 PDF)에 솜이에게 일을 시키게»
//   실자료 고정본 fixtures_somibase549.json(2026-12-10 12:55 GET · 그때 솜이 부탁 8건의 info·양하 자료 표시 · somi_requests_done). 실 Firebase 에 쓰지 않는다.
import fs from 'fs';
import { somiBaseDataOf, somiNeedOf, somiAsksOf } from '../src/utils.js';
let fail = 0; const ok = (c, m, d) => { console.log(`${c ? '✓' : '✗'} ${m}${!c && d !== undefined ? ' — ' + JSON.stringify(d) : ''}`); if (!c) fail++; };
const F = JSON.parse(fs.readFileSync(new URL('./fixtures_somibase549.json', import.meta.url), 'utf8'));
const V = F.voyages;
const NOW = Date.parse('2026-12-10T12:55:00+09:00');
const LATER = NOW + 2 * 3600 * 1000;           // 솜이 쉼(1시간)이 지난 뒤

console.log('[1] 선사 자료 판정');
ok(somiBaseDataOf(V.ATPR_2654E), 'ATPR 2654E — EDI·리스트 있음');
ok(somiBaseDataOf(V.DPRT_2614N), 'DPRT 2614N — 선사 리스트(EP LIST) 있음');
for (const k of ['OBWH_2815E', 'RZOR_R137E', 'TNJP_26382E', 'TNJP_26383E', 'MCSC_648N', 'STMJ_2679E']) {
  ok(!somiBaseDataOf(V[k]) && somiNeedOf(V[k], LATER, null) === null, `${k.replace('_', ' ')} — 항차 등록만(EDI·리스트·PDF 없음) → 부탁 없음`);
}
ok(somiBaseDataOf({ discharge: { stowagePlan: { '01': {} } } }), 'PDF 적부도(stowagePlan)만 있어도 자료 있음');
ok(!somiBaseDataOf({ discharge: { records: { A: { _customs: true } } } }), '세관 줄만 있으면 선사 자료 아님');

console.log('[2] 묶음 — 솜이 쉼이 지난 뒤');
const asks = somiAsksOf(V, LATER, {}).map((a) => a.key);
ok(JSON.stringify(asks) === JSON.stringify(['ATPR_2654E', 'DPRT_2614N']), '부탁은 ATPR·DPRT 두 척뿐(연태·일조·TNJP·MCSC·STMJ 빠짐)', asks);

console.log(fail ? `\n✗ ${fail}건 실패` : '\n✓ 모두 통과');
process.exit(fail ? 1 : 0);
