// 5.46 미르 → 솜이 세관 자료 부탁 판정 — 연막검사
//   검수사 2026-12-08 16:17 «미르와 솜이가 하는일은 아무도 몰라야 합니다» · «일단 작업 대상에 들면 자료는 찾아 봐야 합니다»
//   실자료 고정본 fixtures_somiask546.json(2026-12-08 16:18 GET · 항차 9개 info·records 세관표시·xrayList 키 · somi_requests_done) 위에서 돈다. 실 Firebase 에 쓰지 않는다.
import fs from 'fs';
import { somiBaseDataOf, customsNeedOf, somiNeedOf, somiAsksOf, SOMI_RETRY_MS, SOMI_AHEAD_DAYS, SOMI_REQ_NODE, SOMI_DONE_NODE, voyageHasLeft } from '../src/utils.js';
let fail = 0; const ok = (c, m, d) => { console.log(`${c ? '✓' : '✗'} ${m}${!c && d !== undefined ? ' — ' + JSON.stringify(d) : ''}`); if (!c) fail++; };
const F = JSON.parse(fs.readFileSync(new URL('./fixtures_somiask546.json', import.meta.url), 'utf8'));
const V0 = F.voyages;
//  5.49-01 — 선사 자료(EDI·리스트·PDF)가 들어온 뒤에만 부탁한다. 16:18 고정본은 EDI 를 담지 않았으므로(세관 표시·xrayList 키만),
//    아래 시간 창 검사는 «EDI 가 왔다» 표시 한 줄(ediContainers)을 얹은 V 로 하고, 자료 없는 원본(V0)은 [0-b]에서 부탁 없음을 본다.
const V = Object.fromEntries(Object.entries(V0).map(([k, v]) => [k, k === 'SMYA_637W' ? v : { ...v, discharge: { ...(v.discharge || {}), ediContainers: { EDI_ARRIVED: { cn: 'EDI_ARRIVED' } } } }]));   // SMYA 는 선적만인 배 — 양하 EDI 를 얹지 않는다
const NOW = Date.parse('2026-12-08T16:30:00+09:00');
const need = (k, now = NOW, done) => customsNeedOf(V[k], now, done).join(',');

console.log('[0] 노드 이름 · 한 벌');
ok(SOMI_REQ_NODE === 'somi_requests' && SOMI_DONE_NODE === 'somi_requests_done', '솜이가 읽는 노드 이름과 같다');
const fb = fs.readFileSync(new URL('../src/firebase.js', import.meta.url), 'utf8');
const sa = fs.readFileSync(new URL('../src/somiAsk.js', import.meta.url), 'utf8');
const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
ok(/import \{[^}]*somiAsksOf[^}]*\} from '\.\/utils\.js'/.test(sa) && !/_customs|planDate|xrayList/.test(sa.replace(/\/\/[^\n]*/g, '')), 'somiAsk 는 utils.somiAsksOf 만 부른다(판정 두 벌 금지)');
ok(/runTransaction\(ref\(db, `\$\{SOMI_REQ_NODE\}\/\$\{k\}`\)/.test(fb) && /if \(cur\) return undefined/.test(fb), 'fbAskSomi — 이미 부탁이 있으면 쓰지 않는 트랜잭션');
ok(/const somiOn = !!inspector && isFreeRoamer\(inspector\) && !isExecOnly\(inspector\) && !onLoginRoute && voyScope === 'all' && voyagesLoaded;/.test(app) && /import\('\.\/somiAsk\.js'\)/.test(app), 'App — 자유 열람 이름으로 로그인한 기기만(로그인 화면·일반 검수원 제외) · 모듈은 나중에');
const ut = fs.readFileSync(new URL('../src/utils.js', import.meta.url), 'utf8');
const body = ut.slice(ut.indexOf('export function somiNeedOf'), ut.indexOf('export function customsNeedOf'));
ok(/voyageHasLeft\(voyage, nowMs\)/.test(body) && !/departed|'done'/.test(body), '출항 판정은 voyageHasLeft 한 벌');
ok(!/somi|솜이/i.test(fs.readFileSync(new URL('../src/data/helpData.js', import.meta.url), 'utf8') + fs.readFileSync(new URL('../src/data/helpDataChief.js', import.meta.url), 'utf8')), '도움말에 솜이가 없다(아무도 몰라야 함)');

console.log('[0-b] 5.49-01 선사 자료 전에는 부탁 없음');
ok(['ATPR_2654E', 'DPRT_2614N', 'OBWH_2813E'].every((k) => !somiBaseDataOf(V0[k]) && customsNeedOf(V0[k], Date.parse('2026-12-09T09:00:00+09:00'), null).length === 0), 'ATPR·DPRT·OBWH 항차 등록만(EDI·리스트·PDF 없음) → 부탁 없음');
ok(somiBaseDataOf(V0.PCSZ_2637E) && somiBaseDataOf(V0.KKAK_2612N) && !somiBaseDataOf(V0.TMPZ_2042E), '리스트 줄 있으면 자료 있음 · 세관 줄만이면 자료 아님');
ok(JSON.stringify(somiAsksOf(V0, NOW, F.done)) === '[]', '16:30 원본(EDI 없음) 묶음 → 부탁 없음');
ok(/if \(!somiBaseDataOf\(voyage\)\) return null;/.test(body), 'somiNeedOf 가 somiBaseDataOf 한 벌로 거른다');

console.log('[1] 실자료 16:30 판정');
ok(SOMI_AHEAD_DAYS === 3, '5.46-01 — 작업 일정 첫날 3일 뒤까지만(검수사 21:17)');
ok(need('DPRT_2614N') === '', 'DPRT 2614N 12-12 · 16:30 엔 4일 뒤 → 아직 안 찾음(5.46-01)', need('DPRT_2614N'));
ok(need('DPRT_2614N', Date.parse('2026-12-09T09:00:00+09:00')) === 'customs,xray', 'DPRT 2614N 12-12 · 12-09 엔 3일 뒤 → 세관·XRAY (양하 계획 300 임시라도 찾는다)');
ok(need('ATPR_2654E') === 'customs,xray', 'ATPR 2654E 12-10 · 양하 계획 0 이라도 작업 대상이면 찾는다', need('ATPR_2654E'));
ok(need('OBWH_2813E') === 'customs,xray', 'OBWH 2813E 12-09 → 세관·XRAY');
ok(customsNeedOf(V0.TMPZ_2042E, NOW).length === 0 && need('KKAK_2612N') === '', 'TMPZ·KKAK 세관·XRAY 있음 → 부탁 없음');
ok(need('NSFR_2623N') === '', 'NSFR 2623N 12-14 — 3일 뒤(12-11) 밖 → 아직 안 찾음');
ok(need('SMYA_637W') === '', 'SMYA 637W 선적만 → 부탁 없음');
ok(need('DXQD_2642E') === '', 'DXQD 일정 모름 → 부탁 없음');
const pd = F.done.PCSZ_2637E;
ok(need('PCSZ_2637E', NOW, pd) === '', 'PCSZ 2637E 솜이 완료 15:50 → 1시간 안이라 다시 안 부탁(40분 뒤)', need('PCSZ_2637E', NOW, pd));
ok(need('PCSZ_2637E', pd.at + SOMI_RETRY_MS + 1000, pd) === 'customs,xray', 'PCSZ 1시간 뒤 — 세관 줄 아직 0(등록 안 됨) → 다시 부탁', need('PCSZ_2637E', pd.at + SOMI_RETRY_MS + 1000, pd));
ok(need('PCSZ_2637E', pd.at + SOMI_RETRY_MS + 1000, { ...pd, xrayZero: true }) === 'customs', 'PCSZ — 선별마감 XRAY 0건 확인(xrayZero)이면 XRAY 는 다시 안 찾음(작업 1시간 전까지)');
ok(need('PCSZ_2637E', pd.at + SOMI_RETRY_MS + 1000, { ...pd, xrayZero: true, customsFinal: true }) === '', 'PCSZ — 선별마감본을 넣었으면(customsFinal) 등록 전이라도 다시 받으러 가지 않음');

console.log('[1-b] XRAY 0건 다시 보기 — 작업 시작 1시간 전후에 한 번만(PCSZ 12-09 19:00 시작)');
const zd = { at: pd.at, ok: true, customsFinal: true, xrayZero: true, xrayZeroAt: pd.at };
const P = (t, d = zd) => somiNeedOf(V.PCSZ_2637E, Date.parse(t), d);
ok(P('2026-12-09T17:59:00+09:00') === null, '12-09 17:59(시작 1시간 1분 전) → 아직');
ok(JSON.stringify(P('2026-12-09T18:00:00+09:00')) === JSON.stringify({ need: ['xray'], xrayRecheck: true }), '12-09 18:00(시작 1시간 전) → XRAY 다시 · 세관은 안 함', P('2026-12-09T18:00:00+09:00'));
ok(P('2026-12-09T19:55:00+09:00')?.xrayRecheck === true, '그 창에서 아직 못 봤으면 19:55(시작 55분 뒤)까지는 다시');
ok(P('2026-12-09T20:01:00+09:00') === null, '20:01(시작 1시간 뒤 지남) → 작업 시작 뒤에는 관여 안 함(검수사 16:33)');
const zd2 = { ...zd, at: Date.parse('2026-12-09T18:05:00+09:00'), xrayZeroAt: Date.parse('2026-12-09T18:05:00+09:00') };
ok(P('2026-12-09T18:15:00+09:00', zd2) === null && P('2026-12-09T19:30:00+09:00', zd2) === null, '18:05 다시 0건 → 한 번으로 끝(18:15·19:30 다시 안 함)');
const zf = { ...zd, ok: false, at: Date.parse('2026-12-09T18:05:00+09:00') };   // 다시 보기 실패 — xrayZeroAt 은 옛 값 그대로
ok(P('2026-12-09T18:15:00+09:00', zf) === null && P('2026-12-09T19:50:00+09:00', zf) === null, '다시 보기 실패(ok:false · 옛 xrayZeroAt)도 그 창에서 한 번으로 끝');
ok(customsNeedOf(V.ATPR_2654E, NOW, { at: 1, ok: true, customsFinal: true, xrayFinal: true }).length === 0, 'XRAY 파일을 넣었으면(xrayFinal) 등록 전이라도 다시 안 부탁');
ok(customsNeedOf(V.PCSZ_2637E, Date.parse('2026-12-09T20:30:00+09:00'), { at: 1, ok: true }).join() === 'customs', '작업 시작 1시간 뒤 — XRAY 는 0건 확인 없어도 안 찾음 · 세관만');
ok(somiNeedOf({ ...V.PCSZ_2637E, info: { ...V.PCSZ_2637E.info, terminalStatus: 'departed ' } }, Date.parse('2026-12-09T18:30:00+09:00'), zd) === null, '출항(공백 붙은 departed 포함) → 부탁 없음');

console.log('[1-c] 묶음');
const asks = somiAsksOf(V, NOW, F.done);
ok(JSON.stringify(asks.map((a) => a.key)) === JSON.stringify(['ATPR_2654E', 'OBWH_2813E']), '16:30 실자료 부탁 = ATPR·OBWH(DPRT 는 4일 뒤 · PCSZ 는 1시간 쉼)', asks);

console.log('[2] 경계');
const day = (d) => Date.parse(`2026-12-${d}T23:59:00+09:00`);
ok(customsNeedOf(V.DPRT_2614N, day('08'), null).length === 0 && customsNeedOf(V.DPRT_2614N, Date.parse('2026-12-09T00:10:00+09:00'), null).length === 2, 'DPRT 12-12 — 12-08 23:59 엔 4일 뒤라 아직 · 12-09 0시 10분부터 찾음(오늘+3 까지)');
ok(customsNeedOf(V.DPRT_2614N, Date.parse('2026-12-13T23:00:00+09:00'), null).join() === 'customs', 'DPRT 12-12 — 다음날(어제)까지 세관은 찾음(XRAY 는 작업 시작 1시간 뒤부터 안 찾음)');
ok(customsNeedOf(V.DPRT_2614N, Date.parse('2026-12-14T00:30:00+09:00'), null).length === 0, 'DPRT 12-12 — 이틀 뒤면 안 찾음(한국 시각 자정 기준)');
ok(customsNeedOf({ ...V.PCSZ_2637E, info: { ...V.PCSZ_2637E.info, terminalStatus: 'departed' } }, NOW, null).length === 0, '출항한 배 → 부탁 없음');
ok(customsNeedOf(null, NOW, null).length === 0 && customsNeedOf({}, NOW, null).length === 0, '빈 항차 → 부탁 없음(오류 없음)');

console.log(fail ? `\n✗ ${fail}건 실패` : '\n✓ 모두 통과');
process.exit(fail ? 1 : 0);
