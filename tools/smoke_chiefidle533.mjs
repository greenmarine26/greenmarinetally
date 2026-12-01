// 연막검사 — 수석 상황판 대기 화면(5.33). 재료(chiefIdle.js)를 실소스로 돌리고, 화면·붙임 자리는 소스 글자로 확인한다.
import fs from 'fs';
import { buildIdleRows, idleModeState, idleBriefOf } from '../src/chiefIdle.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('  ✗', m); } };
const now = Date.parse('2026-12-01T01:30:00Z');
const cn = (n, x = {}) => ({ cn: 'TEST' + String(1000000 + n), iso: '22G1', pod: 'KRPTK', pol: 'CNTAO', fe: 'F', wt: 12000, bay: '02', row: '02', tier: '82', ...x });
const sec = (n, x = {}, list = true) => { const e = {}, r = {}; for (let i = 0; i < n; i++) { const c = cn(i, i === 0 ? x : {}); e[c.cn] = c; if (list) r[c.cn] = { cn: c.cn, sl: 'S' + i, iso: c.iso, fe: 'F' }; } return { ediContainers: e, records: r }; };
const V = {
  AAAA_1E: { info: { vsl: 'AAAA', voy: '1E', voy_d: '1E', pier: 'PNCT', planDis: 5, planLod: 0, _eta: now + 3 * 3600000 }, discharge: sec(5, { rf: true, tmp: '-18' }) },
  BBBB_2E: { info: { vsl: 'BBBB', voy: '2E', pier: 'PCTC', planDis: 300, planLod: 200, _eta: now + 30 * 3600000 } },
  CCCC_3E: { info: { vsl: 'CCCC', voy: '3E', pier: 'PCTC', planDis: 0, planLod: 0, _eta: now + 20 * 3600000 }, discharge: { records: { X1: { cn: 'X1' } } } },
  DDDD_4E: { info: { vsl: 'DDDD', voy: '4E', terminalStatus: 'departed', _eta: now - 30 * 3600000 } },
  EEEE_5E: { info: {} },
  FFFF_6E: { info: { vsl: 'FFFF', voy: '6E', _eta: now - 3600000 }, discharge: sec(3) },
};
const schedOf = (i) => ({ etaMs: i._eta || null, etdMs: i._eta ? i._eta + 10 * 3600000 : null });
const rows = buildIdleRows(V, { schedOf, workingKeys: ['FFFF_6E'], now });
const keys = rows.map((r) => r.key).join(',');
ok(keys === 'FFFF_6E,AAAA_1E,CCCC_3E,BBBB_2E', '작업 중인 배가 맨 위, 나머지는 일정 순 · 출항한 배와 빈 껍데기는 뺀다 — ' + keys);
ok(rows[0].working === true && rows[1].working === false, '작업 중 표식');
const A = rows.find((r) => r.key === 'AAAA_1E');
ok(A.modes.discharge.state === 'ready' && A.modes.discharge.edi === 5, '준비완료 판정 — ' + JSON.stringify(A.modes.discharge));
ok(A.modes.loading.state === 'none' && A.modes.loading.label === '자료 없음', '배정 0 · 자료 0 은 «자료 없음»');
const B = rows.find((r) => r.key === 'BBBB_2E');
ok(B.modes.discharge.label === '자료 미도착' && B.modes.discharge.plan === 300 && !B.special && !B.issues.length, '배정만 있고 자료가 없는 배는 «자료 미도착», 특이사항 없음');
ok(idleModeState(V.CCCC_3E, 'discharge').label === 'EDI 없음', '리스트만 있으면 «EDI 없음»');
ok(rows.every((r) => Array.isArray(r.issues) && r.issues.every((x) => x.n > 0)), '특이사항은 수가 0 인 것을 내지 않는다');
ok(rows.every((r) => r.special === (r.issues.length > 0)), '번갈아 고를 배 = 특이사항이 있는 배');
const tB = idleBriefOf('BBBB_2E', V.BBBB_2E, V);
ok(/개요 브리핑/.test(tB) && /자료 미도착/.test(tB), '자료 없는 배의 브리핑은 개요 글 — ' + String(tB).slice(0, 60));
{ const g = sec(4); const k0 = Object.keys(g.records)[0]; g.records[k0].fe = 'E';
  const W = { GGGG_7E: { info: { vsl: 'GGGG', voy: '7E', _eta: now + 5 * 3600000 }, discharge: g } };
  const G = buildIdleRows(W, { schedOf, now })[0];   const x2 = (G.issues || []).find((i) => i.id === 'fe_conflict');
  ok(x2 && x2.n >= 1 && x2.lines.length >= 1 && G.special, 'EDI 는 풀·리스트는 엠티인 컨 한 대 → 풀·엠티 불일치로 잡히고 설명 줄이 붙는다 — ' + JSON.stringify(G.issues));
  ok(/⚠ 특이사항/.test(idleBriefOf('GGGG_7E', W.GGGG_7E, W, G._flat, G.issues)), '특이사항 배의 브리핑은 특이사항 설명으로 시작한다'); }
{ const g = sec(3, { iso: '22P1' }); const W = { HHHH_8E: { info: { vsl: 'HHHH', voy: '8E', _eta: now + 5 * 3600000 }, discharge: g } };
  const Hh = buildIdleRows(W, { schedOf, now })[0]; const nd = (Hh.issues || []).find((i) => i.id === 'nodim');
  ok(nd && nd.n === 1 && /치수 자료가 없습니다/.test(nd.lines[0]), 'FR 인데 치수 자료가 없는 컨 → «FR·OT 치수 없음» — ' + JSON.stringify(Hh.issues)); }
ok(!A.special && !A.issues.some((i) => /리퍼|X-RAY|위험물/.test(i.label)), '리퍼가 있는 것만으로는 특이사항이 아니다 — ' + JSON.stringify(A.issues));
const tA = idleBriefOf('AAAA_1E', V.AAAA_1E, V, A._flat);
ok(/【양하】/.test(tA) && !/몇 갱인지 알려주세요/.test(tA) && !/상세 확인\s*$/.test(tA), '컨 자료가 있는 배는 양하 브리핑 — 되묻는 줄·화면 유도 줄은 뺀다 — ' + tA.slice(0, 80));
const C = fs.readFileSync(new URL('../src/components/ChiefIdleBoard.jsx', import.meta.url), 'utf8');
ok(/IDLE_ROTATE_MS = 20000/.test(C) && /IDLE_HOLD_MS = 60000/.test(C), '번갈아 20초 · 붙잡기 1분');
ok(/data-idle-voice=/.test(C) && /gm_chief_idle_voice/.test(C) && /speakLong\(/.test(C) && (C.match(/stopSpeak\(\)/g) || []).length >= 2, '스피커 켬·끔 — 끄거나 떠나면 멈춘다');
ok(/data-idle-close/.test(C) && /if \(t < hold\.current\) return/.test(C) && /special\[0\] \|\| \(rows \|\| \[\]\)\.find\(\(r\) => r\.working\) \|\| null/.test(C) && /data-idle-nospecial/.test(C), '닫기 단추 · 손으로 고른 배는 붙잡는다 · 특이사항 배가 없으면 작업 중인 배만 저절로 고른다');
ok(/scrollRef\.current/.test(C) && /scrollTo\(\{ top: 0/.test(C) && /data-idle-scroll/.test(C), '옆 칸에서 아래 줄을 누르면 브리핑이 보이게 맨 위로 올린다(5.33-01)');
const D = fs.readFileSync(new URL('../src/pages/ChiefDashboard.jsx', import.meta.url), 'utf8');
ok(/const idleShown = tab === 'board' && wideUI && \(boardRows\.length === 0 \|\| idleOpen\)/.test(D), '대기 화면은 컴 상황판에서만');
ok(/data-chief-idle-toggle="1"/.test(D) && /tab === 'board' && wideUI && boardRows\.length > 0 && \(\s*<button type="button" onClick=\{\(\) => setIdleOpen/.test(D), '[자료·브리핑] 단추는 작업 중인 배가 있을 때만(컴)');
ok(/지금 작업 중인 배가 없습니다 — 예정 항차는 홈 카드·일정에서 봅니다/.test(D), '폰 빈 화면은 종전 문구 그대로');
const H = fs.readFileSync(new URL('../src/data/helpDataChief.js', import.meta.url), 'utf8');
ok(/자료·브리핑/.test(H) && /소리 켬/.test(H) && /20초마다/.test(H), '매뉴얼에 대기 화면 설명');
{ //  5.33-01 — 일반 선박이 리스트만 있고 EDI 가 없으면 LOLO 라 적지 않는다 · 빈 괄호 없음
  const r = {}; for (let i = 0; i < 4; i++) r['LIST' + (1000000 + i)] = { cn: 'LIST' + (1000000 + i), iso: i ? '22G1' : '22P1', fe: 'F', pol: 'KRPTK', pod: 'CNTAO', sl: 'S' + i, wt: 9000 };
  const W = { JJJJ_9W: { info: { vsl: 'JJJJ', voy: '9W', voy_l: '9W', planLod: 4, _eta: now + 5 * 3600000 }, loading: { records: r } } };
  const J = buildIdleRows(W, { schedOf, now })[0]; const t = idleBriefOf('JJJJ_9W', W.JJJJ_9W, W, J._flat, J.issues);
  ok(!/LOLO/.test(t) && !/\(\)/.test(t), '리스트만 온 일반 선박 브리핑에 LOLO·빈 괄호가 없다 — ' + t.replace(/\n/g, ' / ').slice(0, 260)); }
// 5.35 — 작업이 시작된 쪽은 지금 상황으로(끝난 쪽은 한 줄, 하는 중인 쪽은 남은 컨 기준)
{ const d = sec(4), l = sec(6); Object.values(l.ediContainers).forEach((c) => { c.pol = 'KRPTK'; c.pod = 'CNTAO'; }); const dk = Object.keys(d.ediContainers), lk = Object.keys(l.ediContainers);
  d.completed = Object.fromEntries(dk.map((k) => [k, { at: now, by: '검사' }])); l.completed = Object.fromEntries(lk.slice(0, 4).map((k) => [k, { at: now, by: '검사' }]));
  const P = { PPPP_1W: { info: { vsl: 'PPPP', voy: '1W', pier: 'PNCT', planDis: 4, planLod: 6, _eta: now - 3600000 }, discharge: d, loading: l } };
  const t = idleBriefOf('PPPP_1W', P.PPPP_1W, P);
  ok(/【양하】 완료 — 평택분 4대를 모두 마쳤습니다/.test(t), '양하가 끝난 배는 양하 브리핑 대신 완료 한 줄(5.35) — ' + t.slice(0, 120));
  ok(/【선적 — 남은 2대 · 완료 4 \/ 6대】/.test(t), '선적 중인 배는 남은 컨 기준 브리핑(5.35) — ' + t.slice(0, 200));
  const u = idleBriefOf('AAAA_1E', V.AAAA_1E, V); ok(/【양하】\n/.test(u) && !/남은/.test(u.split('\n')[0]), '시작 전인 배는 종전 브리핑 그대로(5.35)'); }
console.log(fail ? `✗ 수석 상황판 대기 화면 연막검사 ${fail}건 실패` : '✓ 수석 상황판 대기 화면(5.33) 연막검사 통과');
process.exit(fail ? 1 : 0);
