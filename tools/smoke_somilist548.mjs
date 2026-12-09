// 5.48 MFN·리스트 부족 세관리스트 다시 받기 판정 — 연막검사
//   검수사 2026-12-09 08:09 «mfn이 발생될때 중간 중간 리스트를 새로 받아 보는 기능이 필요함» · 08:12 «맞을때 까지 확인 해보고 맞으면 그만하고 틀리면1시간 마다 보다가 작업시간 2시간 전부터 30분마다»
//   실자료 고정본 fixtures_somilist548.json(2026-12-09 08:14 GET DJCT 0230E — 세관 146 = EDI 146 맞은 뒤). 6대를 뺀 판으로 «부족 6» 을 만든다. 실 Firebase 에 쓰지 않는다.
import fs from 'fs';
import { somiNeedOf, somiListGapOf, SOMI_LIST_RECHECK_MS, SOMI_LIST_RECHECK_NEAR_MS, SOMI_LIST_NEAR_BEFORE_MS } from '../src/utils.js';
let fail = 0; const ok = (c, m, d) => { console.log(`${c ? '✓' : '✗'} ${m}${!c && d !== undefined ? ' — ' + JSON.stringify(d) : ''}`); if (!c) fail++; };
const F = JSON.parse(fs.readFileSync(new URL('./fixtures_somilist548.json', import.meta.url), 'utf8'));
const V = F.DJCT_0230E;
const V6 = JSON.parse(JSON.stringify(V));
const drop = Object.keys(V6.discharge.records).filter((cn) => V6.discharge.records[cn]._customs).slice(0, 6);
for (const cn of drop) delete V6.discharge.records[cn];
const ps = Date.parse('2026-12-09T08:00:00+09:00');
const M = 60e3;
const n = (v, now, d) => JSON.stringify(somiNeedOf(v, now, d));
ok(SOMI_LIST_RECHECK_MS === 60 * M && SOMI_LIST_RECHECK_NEAR_MS === 30 * M && SOMI_LIST_NEAR_BEFORE_MS === 120 * M, '간격 — 1시간 · 작업 시작 2시간 전부터 30분');
ok(somiListGapOf(V) === 0, 'DJCT 0230E 실자료(146 맞은 뒤) — 부족 0', somiListGapOf(V));
ok(somiListGapOf(V6) === 6, '6대 뺀 판 — 부족 6', somiListGapOf(V6));
ok(somiNeedOf(V, ps + 60 * M, { at: ps, customsFinal: true }) === null, '맞으면 그만 — 부탁 없음');
const r = somiNeedOf(V6, ps - 180 * M, { at: ps - 250 * M, customsFinal: true });
ok(r && r.listRecheck && r.need.join() === 'customs' && r.mfn === 6, '부족 6 · 70분 전 받음(시작 3시간 전) → 세관리스트만 다시(listRecheck · mfn 6)', r);
ok(somiNeedOf(V6, ps - 180 * M, { at: ps - 220 * M, customsFinal: true }) === null, '시작 3시간 전 · 40분 전 받음 → 1시간 간격이라 아직', n(V6, ps - 180 * M, { at: ps - 220 * M, customsFinal: true }));
ok(somiNeedOf(V6, ps - 90 * M, { at: ps - 115 * M, customsFinal: true }) === null, '시작 1시간 30분 전 · 25분 전 받음 → 30분 간격이라 아직');
ok(!!somiNeedOf(V6, ps - 90 * M, { at: ps - 121 * M, customsFinal: true }), '시작 1시간 30분 전 · 31분 전 받음 → 다시');
ok(!!somiNeedOf(V6, ps + 60 * M, { at: ps + 29 * M, customsFinal: true }), '작업 중 · 31분 전 받음 → 다시');
ok(somiNeedOf(V6, ps + 60 * M, { listAt: ps + 45 * M, at: ps + 45 * M, customsFinal: true }) === null, '작업 중 · 15분 전 다시 받음(listAt) → 아직');
const fb = fs.readFileSync(new URL('../src/firebase.js', import.meta.url), 'utf8');
const sa = fs.readFileSync(new URL('../src/somiAsk.js', import.meta.url), 'utf8');
ok(/extra && extra\.listRecheck\) \{ body\.listRecheck = true; body\.mfn/.test(fb) && /a\.listRecheck \? \{ listRecheck: true, mfn: a\.mfn \}/.test(sa), '부탁에 listRecheck·mfn 을 싣는다(솜이가 앞 판과 견줌)');
console.log(fail ? `\n✗ ${fail}건 실패` : '\n✓ 모두 통과');
process.exit(fail ? 1 : 0);
