// 5.36-02 로그인 현황판 검수원 수(crewHeadOf) 연막검사 — 실자료 ATPR 2647E·DXQD 2642E(동방 10-27 새벽 2호기 오감) · KKLC 2611N·STSE 2693E(12-03 21:30 GET)
import fs from 'fs';
import { crewHeadOf } from '../src/utils.js';
let fail = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) fail++; };
const F = JSON.parse(fs.readFileSync(new URL('./fixtures_crewhead53602.json', import.meta.url), 'utf8'));
const T = (s) => Date.parse(`${s}+09:00`);
//  그 시각에 앱이 보는 자료 = 그 시각까지 찍힌 완료만(보관 항차에는 뒤 실적도 있어 잘라 넣는다)
const cut = (v, at) => ({ ...v, discharge: { ediContainers: (v.discharge || {}).ediContainers, completed: Object.fromEntries(Object.entries((v.discharge || {}).completed || {}).filter(([, r]) => r.at <= at)) }, loading: { completed: Object.fromEntries(Object.entries((v.loading || {}).completed || {}).filter(([, r]) => r.at <= at)) } });
const h = (k, at, app = 0) => crewHeadOf({ key: k, ...cut(F[k], at) }, at, app);
// ① 지금(12-03 21:30) — 앱 접속 0 인데 두 배 모두 1·2호기가 찍고 있다 → 2명(종전 «검수원 0명»)
ok(h('KKLC_2611N', F._now).n === 2, `KKLC 2611N 검수원 2명(동방 · 1·2호기) — ${h('KKLC_2611N', F._now).n}`);
ok(h('STSE_2693E', F._now).n === 2, `STSE 2693E 검수원 2명(PCTC · 1·2호기) — ${h('STSE_2693E', F._now).n}`);
// ② 동방 — 2호기가 DXQD 에서 ATPR 로 옮겨 감(10-27 03:00) → ATPR 은 02:30 1명 · 04:00 2명
ok(h('ATPR_2647E', T('2026-10-27T02:30:00')).n === 1, `ATPR 02:30 1명(1호기만) — ${h('ATPR_2647E', T('2026-10-27T02:30:00')).n}`);
ok(h('ATPR_2647E', T('2026-10-27T04:00:00')).n === 2, `ATPR 04:00 2명(2호기가 넘어옴) — ${h('ATPR_2647E', T('2026-10-27T04:00:00')).n}`);
ok(h('DXQD_2642E', T('2026-10-27T05:35:00')).n === 1, `DXQD 05:35 1명(4호기 한 시간 넘게 없음 · 2호기만) — ${h('DXQD_2642E', T('2026-10-27T05:35:00')).n}`);
// ③ 쉬는 시간(실적이 끊긴 06:30) — 0 이 아니라 마지막에 찍힌 호기 수
const brk = h('ATPR_2647E', T('2026-10-27T06:45:00'));
ok(brk.n === 2 && brk.src === 'last', `ATPR 06:45 쉬는 시간 2명(마지막 호기) — ${brk.n} ${brk.src}`);
// ④ 연태·일조 — 3명(갱과 무관)
ok(crewHeadOf({ key: 'OBWH_2809E', info: { vsl: 'OBWH' } }, F._now).n === 3, '연태 OBWH 3명');
ok(crewHeadOf({ key: 'RZOR_R134E', info: { vsl: 'RZOR' } }, F._now).n === 3, '일조 RZOR 3명(그라운딩 포함)');
// 일조 실자료 RZOR R128E(11-21) — 양하 EDI lolo 45대 · 08:57~09:13 RORO 만 양하 · 09:14~ LOLO 양하 · 10:30~ 선적
const RZ = F.RZOR_R128E;
ok(h('RZOR_R128E', T('2026-11-21T09:10:00')).n === 2, `일조 09:10 RORO 만 양하(첫 LOLO 09:14) → 2명(LOLO 1명은 다른 갱) — ${h('RZOR_R128E', T('2026-11-21T09:10:00')).n}`);
ok(h('RZOR_R128E', T('2026-11-21T09:45:00')).n === 3, `일조 09:45 LOLO 컨 양하 중 → 3명 — ${h('RZOR_R128E', T('2026-11-21T09:45:00')).n}`);
ok(h('RZOR_R128E', T('2026-11-21T12:15:00')).n === 3, `일조 12:15 선적 중(LOLO 가를 수 없음) → 3명 — ${h('RZOR_R128E', T('2026-11-21T12:15:00')).n}`);
// ⑤ 실적도 갱 등록도 없는 작업 중 배 — 1명(0 이 아님) · 앱 접속이 더 많으면 그 수
ok(crewHeadOf({ key: 'X_1', info: { vsl: 'X' } }, F._now).n === 1, '실적 없는 배 1명');
ok(crewHeadOf({ key: 'X_1', info: { vsl: 'X' } }, F._now, 3).n === 3, '앱 접속 3명이면 3명');
ok(crewHeadOf({ key: 'X_1', info: { vsl: 'X', gangs: 3 } }, F._now).n === 3, '항차 기본 갱 3 → 3명');
// ⑥ 4갱 위로는 안 센다 · 5시간 전 실적은 안 본다
const many = { info: { vsl: 'Y' }, discharge: { completed: Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`C${n}`, { at: F._now - 60000, equip: `${n}호기` }])) } };
ok(crewHeadOf({ key: 'Y_1', ...many }, F._now).n === 4, '다섯 호기여도 4명까지');
const old = { info: { vsl: 'Z' }, discharge: { completed: { C1: { at: F._now - 5 * 3600000, equip: '1호기' }, C2: { at: F._now - 5 * 3600000, equip: '2호기' } } } };
ok(crewHeadOf({ key: 'Z_1', ...old }, F._now).n === 1, '5시간 전 실적만 있으면 1명');
if (fail) { console.log(`✗ ${fail}건 실패`); process.exit(1); }
console.log('✓ 검수원 수 연막검사 통과');
