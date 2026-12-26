// 앞 항구(인천) 출항 한 줄 연막검사 — 판정 갈래·실자료 표본·항로표 KMV·미르 물음·홈(옛·새)과 항차 화면 렌더.
//   표본은 2026-12-25 실자료(PSA 선석표 NSDC-0063 · 인천 도선 DONGJIN CONTINENTAL · 항차 NSDC_2612N·DJCT_0231E·SWSR_2613N)를 줄인 것이고 기대 글은 손으로 적었다.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const { execSync, execFileSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'prevport_'));
process.on('exit', () => { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { /* 임시 폴더 */ } });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0, bad = 0;
const ok = (m, c, d = '') => { n += 1; if (c) console.log(`  ✔ ${m}`); else { bad += 1; console.log(`  ✘ ${m}${d ? ' — ' + String(d).slice(0, 500) : ''}`); } };
const eq = (m, got, want) => ok(m, got === want, `나온 것 «${got}» · 바란 것 «${want}»`);
const clone = (o) => JSON.parse(JSON.stringify(o));
const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

//  한국 시각 글자 → 그 순간(ms). 검사 기계의 시간대에 기대지 않는다.
const K = (s) => Date.parse(s.replace(' ', 'T') + ':00+09:00');
const NOW = K('2026-12-25 12:00');

const INFO = {
  NSDC: { vsl: 'NSDC', vslFull: 'STARSHIP DRACO', voy: '2612N', voy_d: '2612N', voy_l: '2613S', lane: 'KMV', pier: 'PNCT', mode: 'discharge', planDate: '2026-12-26 00:00 ~ 2026-12-26 17:00', terminalStatus: 'planned', workStartAt: '', workEndAt: '' },
  DJCT: { vsl: 'DJCT', vslFull: 'DONGJIN CONTINENTAL', voy: '0231E', voy_d: '0231E', voy_l: '0232W', lane: 'IHP', pier: 'PCTC', mode: 'discharge', planDate: '2026-12-26 19:00 ~ 2026-12-27 10:00', terminalStatus: 'planned', workStartAt: '', workEndAt: '' },
  SWSR: { vsl: 'SWSR', vslFull: 'SAWASDEE SUNRISE', voy: '2613N', voy_d: '2613N', lane: 'BTS', pier: 'PCTC', mode: 'discharge', planDate: '2026-12-28 19:00 ~ 2026-12-29 06:00', terminalStatus: 'working', workStartAt: '', workEndAt: '' },
};
const PP = {
  NSDC: { port: 'KRINC', name: '인천', berth: 'ICT 1B', arr: '2026-12-25 09:00', arrDone: true, etd: '2026-12-26 00:00', etdSrc: '터미널', atd: '', pct: 40, disDone: 120, disTot: 200, lodDone: 0, lodTot: 100, sailMin: 330, sailN: 6, src: 'psa', readAt: NOW - 600000 },
  DJCT: { port: 'KRINC', name: '인천', berth: 'HJIT1', arr: '2026-12-25 15:00', arrDone: false, etd: '2026-12-26 10:00', etdSrc: '도선', atd: '', pct: null, sailMin: null, sailN: 0, src: 'pilot', readAt: NOW - 600000 },
};
const voy = (code, pp, more, extra) => ({ key: `${code}_X`, info: { ...INFO[code], createdAt: NOW - 86400e3, ...(more || {}), ...(pp === undefined ? {} : { prevPort: pp }) }, discharge: { records: {}, ediContainers: {}, completed: {} }, loading: {}, ...(extra || {}) });

const stub = './tools/stub_fbdb_mem.js';
const alias = `--alias:firebase/app=${stub} --alias:firebase/database=${stub} --alias:firebase/storage=${stub} --alias:pdfjs-dist/build/pdf=./tools/stub_pdfjs.js`;
const LD = '--loader:.jsx=jsx --loader:.js=jsx --loader:.png=dataurl --loader:.json=json --loader:.css=empty --jsx=automatic';
const bundle = (code, out, extra) => { const e = path.join(TMP, path.basename(out) + '.src.jsx'); fs.writeFileSync(e, code); execSync(`npx esbuild "${e}" --bundle ${LD} ${alias} ${extra} --outfile="${out}" --log-level=error`, { cwd: ROOT, stdio: ['ignore', 'pipe', 'inherit'] }); };

(async () => {
  if (!fs.existsSync(path.join(ROOT, 'src/prevPort.js'))) { ok('src/prevPort.js 가 있다', false); process.exit(1); }
  const core = path.join(TMP, 'core.cjs');
  bundle([`export * from "${ROOT}/src/prevPort.js";`, `export { portsBeforePtk, computeShiftingMap, laneRouteOf, LANE_ROUTES, setLaneRoutes } from "${ROOT}/src/utils.js";`,
    `export { answerOne, buildDataPack, isWeakAnswer } from "${ROOT}/src/mir.js";`].join('\n'), core, '--platform=node --format=cjs');
  global.window = { addEventListener() {}, removeEventListener() {} };
  const M = require(core);
  const L = (v, now = NOW) => M.prevPortLine(v, now);

  console.log('■ ① 보여야 할 모습');
  eq('작업 중 — 진행·출항 예정·평택 어림', L(voy('NSDC', PP.NSDC)), '인천 작업 중 40% · 26일 00:00 출항 예정 · 평택 05:30쯤(어림) · 평택에 작업 예정보다 늦게 닿을 듯합니다');
  //  어림의 날짜(26일)가 출항 날짜(26일)와 같아 날짜를 빼었다.
  eq('진행을 모르면 «접안 중»(걸리는 시간 모름)', L(voy('NSDC', { ...PP.NSDC, pct: null, sailMin: null, etd: '2026-12-26 10:00' }, { planDate: '2026-12-26 19:00 ~ 2026-12-27 10:00' })), '인천 접안 중 · 26일 10:00 출항 예정');
  eq('진행 0% 도 «접안 중»', L(voy('NSDC', { ...PP.NSDC, pct: 0, sailMin: null })), '인천 접안 중 · 26일 00:00 출항 예정');
  eq('아직 인천에 안 들어감', L(voy('DJCT', PP.DJCT)), '인천 25일 15:00 입항 예정 · 26일 10:00 출항 예정', NOW);
  eq('입항 예정 시각이 지났는데 안 들어갔으면 «예정이었음»', L(voy('DJCT', { ...PP.DJCT, readAt: K('2026-12-25 15:50') }), K('2026-12-25 16:00')), '인천 25일 15:00 입항 예정이었음 · 26일 10:00 출항 예정');
  const dep = { ...PP.NSDC, atd: '2026-12-26 00:20', pct: 100, sailMin: 330 };
  eq('떠남(오늘) — 날짜 없이 · 작업 예정보다 늦게 떠남', L(voy('NSDC', dep), K('2026-12-26 01:00')), '인천 00:20 출항 · 평택 05:50쯤(어림) · 작업 예정보다 늦게 떠났습니다');
  eq('떠남(어제) — 날짜를 적고 평택 날짜가 다르면 그것도', L(voy('NSDC', { ...dep, atd: '2026-12-25 23:00' }), K('2026-12-26 01:00')), '인천 25일 23:00 출항 · 평택 26일 04:30쯤(어림) · 평택에 작업 예정보다 늦게 닿을 듯합니다');
  eq('예정 시각이 지났는데 실제 출항이 없으면 단정하지 않는다(도선)', L(voy('DJCT', { ...PP.DJCT, arrDone: true, sailMin: 300, readAt: K('2026-12-26 10:50') }), K('2026-12-26 11:00')), '인천 26일 10:00 출항 예정이었음(도선 예보)');
  eq('같은 것 — 터미널 자료', L(voy('NSDC', { ...PP.NSDC, pct: null, etdSrc: '터미널', readAt: K('2026-12-25 17:00') }, { planDate: '2026-12-26 08:00' }), K('2026-12-26 01:00')), '인천 26일 00:00 출항 예정이었음(터미널 예정) · 8시간 전 자료');
  eq('작업 예정보다 늦게 떠남(예정 값은 그대로)', L(voy('DJCT', PP.DJCT, { planDate: '2026-12-26 09:00 ~ 2026-12-26 20:00' })), '인천 25일 15:00 입항 예정 · 26일 10:00 출항 예정 · 작업 예정보다 늦게 떠납니다');
  eq('자료가 두 시간 넘게 오래됨', L(voy('DJCT', { ...PP.DJCT, readAt: NOW - 3 * 3600000 - 60000 })), '인천 25일 15:00 입항 예정 · 26일 10:00 출항 예정 · 3시간 전 자료');
  eq('두 시간까지는 안 붙인다', L(voy('DJCT', { ...PP.DJCT, readAt: NOW - 2 * 3600000 })), '인천 25일 15:00 입항 예정 · 26일 10:00 출항 예정');
  eq('떠난 뒤에는 오래된 자료라고 안 한다', L(voy('NSDC', { ...dep, readAt: NOW - 9 * 3600000 }, { planDate: '2026-12-26 08:00' }), K('2026-12-26 01:00')), '인천 00:20 출항 · 평택 05:50쯤(어림)');

  console.log('■ ①-1 평택에 늦게 닿음 — 평택 도착 어림(인천 출항 + sailMin)을 작업 예정 앞자리와 견준다');
  {
    const base = '인천 작업 중 40% · 26일 00:00 출항 예정 · 평택 05:30쯤(어림)';
    const LATE = '평택에 작업 예정보다 늦게 닿을 듯합니다';
    const at = (plan, o, now = NOW) => L(voy('NSDC', { ...PP.NSDC, ...(o || {}) }, { planDate: plan }), now);
    eq('도착 어림이 예정보다 앞', at('2026-12-26 08:00 ~ 2026-12-26 17:00'), base);
    eq('도착 어림과 예정이 같은 시각이면 안 붙인다', at('2026-12-26 05:30 ~ 2026-12-26 17:00'), base);
    eq('1분 늦음', at('2026-12-26 05:29 ~ 2026-12-26 17:00'), `${base} · ${LATE}`);
    eq('출항이 예정과 같고 도착만 늦음', at('2026-12-26 00:00'), `${base} · ${LATE}`);
    eq('출항부터 늦으면 «늦게 떠납니다» 하나만', at('2026-12-25 23:00 ~ 2026-12-26 17:00'), `${base} · 작업 예정보다 늦게 떠납니다`);
    eq('걸리는 시간을 모르면 안 붙인다', at('2026-12-26 00:00', { sailMin: null }), '인천 작업 중 40% · 26일 00:00 출항 예정');
    eq('걸리는 시간 0 이면 안 붙인다', at('2026-12-26 00:00', { sailMin: 0 }), '인천 작업 중 40% · 26일 00:00 출항 예정');
    eq('작업 예정이 없으면 안 붙인다', at(''), base);
    const gone = { ...PP.NSDC, atd: '2026-12-26 00:20', pct: 100 };
    eq('떠난 뒤 도착만 늦음', at('2026-12-26 05:00', gone, K('2026-12-26 01:00')), `인천 00:20 출항 · 평택 05:50쯤(어림) · ${LATE}`);
    eq('떠난 뒤 출항부터 늦음 — 하나만', at('2026-12-26 00:00', gone, K('2026-12-26 01:00')), '인천 00:20 출항 · 평택 05:50쯤(어림) · 작업 예정보다 늦게 떠났습니다');
    eq('떠난 뒤 같은 시각', at('2026-12-26 05:50', gone, K('2026-12-26 01:00')), '인천 00:20 출항 · 평택 05:50쯤(어림)');
    eq('출항 예정이 지났는데 실제 출항 없음 — 도착 어림이 없으니 안 붙인다', at('2026-12-26 05:00', { readAt: K('2026-12-26 00:50') }, K('2026-12-26 01:00')), '인천 작업 중 40% · 26일 00:00 출항 예정이었음(터미널 예정)');
    eq('아직 인천에 안 들어감 — 출항 예정 + 걸리는 시간으로 견준다', L(voy('DJCT', { ...PP.DJCT, sailMin: 600 }, { planDate: '2026-12-26 19:00 ~ 2026-12-27 10:00' })), '인천 25일 15:00 입항 예정 · 26일 10:00 출항 예정 · 평택에 작업 예정보다 늦게 닿을 듯합니다');
    eq('오래된 자료 표시는 맨 뒤', at('2026-12-26 05:00', { readAt: NOW - 3 * 3600000 }), `${base} · ${LATE} · 3시간 전 자료`);
    const v = voy('NSDC', PP.NSDC, { planDate: '2026-12-26 05:00 ~ 2026-12-26 17:00' }), was = JSON.stringify(v);
    L(v);
    eq('예정 값도 자료도 고치지 않는다', JSON.stringify(v), was);
  }

  console.log('■ ② 평택에 왔거나 일을 시작한 항차 · 낡은 자료는 빈 글');
  const gone = K('2026-12-26 01:00');
  eq('터미널이 작업 중(작업시작 지남)', L(voy('NSDC', dep, { terminalStatus: 'working', workStartAt: '2026-12-26 00:30' }), gone), '');
  eq('작업시작이 적힘(상태는 planned)', L(voy('NSDC', dep, { workStartAt: '2026-12-26 00:30' }), gone), '');
  eq('완료 기록이 있음', L(voy('NSDC', dep, {}, { discharge: { completed: { TEMU0398517: { at: gone } } } }), gone), '');
  eq('터미널이 떠났다고 함', L(voy('NSDC', dep, { terminalStatus: 'departed' }), gone), '');
  eq('작업 끝 시각이 지남', L(voy('NSDC', dep, { workEndAt: '2026-12-26 00:40' }), gone), '');
  eq('검수 완료한 양하', L(voy('NSDC', dep, { dischargeDone: true }), gone), '');
  eq('떠난 지 오래(어림 도착 + 6시간 넘음)', L(voy('NSDC', dep), K('2026-12-26 12:00')), '');
  eq('실제 출항 없이 예정이 하루 넘게 지남', L(voy('DJCT', PP.DJCT), K('2026-12-27 10:30')), '');
  eq('SWSR 2613N — 상태만 working(28일 예정)이면 그대로 보인다', L(voy('SWSR', PP.DJCT)), '인천 25일 15:00 입항 예정 · 26일 10:00 출항 예정');

  console.log('■ ②-1 새 자료(두 시간 안)면 예정이 하루 넘게 지나도 지우지 않는다 · 오래됐을 때만 접는다');
  {
    const late = K('2026-12-27 00:01'), p = { ...PP.NSDC, pct: 80, sailMin: 420 };
    const nsdcLate = (o) => voy('NSDC', { ...p, ...o }, { planDate: '2026-12-27 08:00 ~ 2026-12-27 20:00' });
    eq('방금 읽은 자료', L(nsdcLate({ readAt: late - 60000 }), late), '인천 작업 중 80% · 26일 00:00 출항 예정이었음(터미널 예정)');
    eq('딱 두 시간 된 자료', L(nsdcLate({ readAt: late - 2 * 3600000 }), late), '인천 작업 중 80% · 26일 00:00 출항 예정이었음(터미널 예정)');
    eq('두 시간 1분 된 자료', L(nsdcLate({ readAt: late - 2 * 3600000 - 60000 }), late), '');
    eq('읽은 때를 모르는 자료', L(nsdcLate({ readAt: undefined }), late), '');
    eq('출항 예정 칸이 빈 접안 · 새 자료', L(nsdcLate({ etd: '', readAt: late }), late), '인천 작업 중 80%');
  }

  console.log('■ ③ 없거나 이상한 모양 — 던지지 않고 빈 글');
  for (const [nm, p] of [['없음', undefined], ['null', null], ['빈 것', {}], ['글자', '인천'], ['배열', [1]], ['시각이 깨짐', { port: 'KRINC', name: '인천', etd: '내일', atd: 'x', arr: 5 }], ['항구 이름 없음', { etd: '2026-12-26 10:00' }]]) {
    let got; try { got = L(voy('DJCT', p)); } catch (e) { got = '던짐 ' + e.message; }
    eq(nm, got, '');
  }
  for (const v of [null, undefined, {}, { info: null }]) { let got; try { got = L(v); } catch (e) { got = '던짐 ' + e.message; } eq(`항차 ${JSON.stringify(v)}`, got, ''); }
  eq('진행 값이 글자면 «접안 중»', L(voy('NSDC', { ...PP.NSDC, pct: '40', sailMin: '330' })), '인천 접안 중 · 26일 00:00 출항 예정');

  for (const t of ['2026-13-45 99:99', '2026-12-26 24:00', '2026-02-30 10:00', '2026-12-26 10:60']) eq(`있을 수 없는 날짜 ${t}`, L(voy('DJCT', { ...PP.DJCT, arr: '', etd: t })), '');
  for (const [nm, v] of [['객체', {}], ['숫자', 123], ['배열', ['x']]]) eq(`name 이 ${nm}면 port 로 정한 이름`, L(voy('DJCT', { ...PP.DJCT, name: v })), '인천 25일 15:00 입항 예정 · 26일 10:00 출항 예정');
  eq('name 도 port 도 글자가 아니면 빈 글', L(voy('DJCT', { ...PP.DJCT, name: {}, port: 5 })), '');

  console.log('■ ④ 기기 시간대에 흔들리지 않는다');
  for (const tz of ['UTC', 'America/Los_Angeles', 'Pacific/Auckland']) {
    const got = execFileSync(process.execPath, ['-e', `global.window={addEventListener(){}};const M=require(${JSON.stringify(core)});process.stdout.write(M.prevPortLine(${JSON.stringify(voy('NSDC', dep))},${K('2026-12-26 01:00')}))`], { env: { ...process.env, TZ: tz }, encoding: 'utf8' });
    eq(`TZ=${tz}`, got, '인천 00:20 출항 · 평택 05:50쯤(어림) · 작업 예정보다 늦게 떠났습니다');
  }

  console.log('■ ④-1 알아듣기 — 잡을 말과 남의 말');
  for (const q of ['컨티넨탈 인천에서 언제 떠나', '컨피던트 인천에서 언제 떠나', 'NSDC 인천에서 언제 떠나', 'NSDC 언제 인천에서 출항해', 'DJCT 인천 출항 예정', 'NSDC 인천에서 언제 평택으로 출항예정인지 알수 있어?', '인천에서 언제 평택으로 출발해',
    'NSDC 2612N 인천에서 언제 떠나', 'NSDC 2612N 인천 출항 언제야', 'DJCT 0231E 인천 출항 예정', 'RZOR R143E 인천 출항 언제', '2612N항차 인천에서 언제 나가', 'STARSHIP DRACO 인천에서 언제 떠나', '인천항 출항 시간']) ok(`잡는다 «${q}»`, M.isPrevPortAsk(q) === true);
  for (const q of ['인천에서 나온 컨 몇 대', '인천에서 나온 화물 몇 대야', '인천 화물 나왔어', '인천 컨 나왔어', '인천 리스트 나왔어', '인천 출항 EDI 왔어', '인천 출항본 EDI 있어', '인천 출항본 몇 대', '인천 화물 빠진 거 있어', '인천 컨 빠졌어', '인천 컨 빠진거 몇 대',
    '인천 선적분 다 나갔어', '인천에서 출발한 컨 몇 대', '인천 갈 컨 언제 나가', '평택 출항하고 인천 언제 가', '평택 출항 언제야 다음이 인천이지', '출항 언제 다음 항 인천', '인천 가려면 언제 출항해', '인천 가는 배 언제 떠나', '인천에 언제 가 몇 시에 출항해',
    'KSKM 다음 항 인천 언제 출항', 'KSKM 인천 향해 언제 떠나', 'KSKM 평택 떠나서 인천 언제 도착', '우리 배 언제 인천 가 출항 시간', '인천 출항 리퍼 몇 대', '인천 화물 반출 언제 나가', 'TEMU0398517 인천에서 나온거야', '인천 8517 언제 나가', '언제 출항해', '인천행 몇 대']) ok(`안 잡는다 «${q}»`, M.isPrevPortAsk(q) === false);

  console.log('■ ⑤ 항로표 KMV — 시프팅 판정이 더하기 전과 같다');
  {
    const r = M.LANE_ROUTES.KMV;
    ok('KMV 순서는 인천 → 평택 → 광양 → 부산', !!r && r.rotation.join() === 'KRINC,KRPTK,KRKAN,KRPUS', r && r.rotation.join());
    //  사전이 생기면 광양이 다음일 때 «광양·부산·인천» 을 평택 전 항으로 본다(고리 한 바퀴). 실자료에서 대수가 같은지는 보고의 여섯 항차 표로 쟀다.
    for (const [o, nx, w] of [['KRINC', 'KRKAN', '["KRKAN","KRPUS","KRINC"]'], ['KRINC', 'KRPTK', '[]'], ['KRINC', '', '[]'], ['', '', 'null']]) eq(`출항지 «${o}» 다음 «${nx}»`, JSON.stringify(M.portsBeforePtk('KMV', o, nx)), w);
  }

  console.log('■ ⑥ 미르');
  {
    const VS = { NSDC_2612N: voy('NSDC', PP.NSDC), DJCT_0231E: voy('DJCT', PP.DJCT) };
    const ctxOf = (k, more) => ({ app: 'tally', voyageKey: k, voyage: VS[k], info: VS[k] && VS[k].info, containers: [], voyages: VS, flat: [], pilotForecast: {}, portMisData: {}, mode: 'discharge', _now: NOW, _trace: {}, ...(more || {}) });
    const home = () => ({ app: 'tally', voyages: VS, flat: [], pilotForecast: {}, portMisData: {}, _now: NOW, _trace: {} });
    const nsdc = '인천 작업 중 40% · 26일 00:00 출항 예정 · 평택 05:30쯤(어림)';
    const realNow = Date.now; Date.now = () => NOW;
    for (const q of ['NSDC 인천에서 언제 떠나', 'NSDC 언제 인천에서 출항해', 'NSDC 2612N 인천에서 언제 떠나', 'NSDC 2612N 인천 출항 언제야', 'NSDC 인천에서 언제 평택으로 출항예정인지 알수 있어?']) {
      for (const [nm, c] of [['홈', home()], ['항차 화면', ctxOf('NSDC_2612N')]]) {
        const a = String(M.answerOne(q, c) || '');
        ok(`${nm} «${q}»`, a.includes('NSDC') && a.includes(nsdc), a);
        ok(`${nm} «${q}» — 약한 답이 아니다(모델이 덮지 않는다)`, !M.isWeakAnswer(q, a, c._trace), JSON.stringify(c._trace));
      }
    }
    const d = String(M.answerOne('DJCT 인천 출항 예정', home()) || '');
    ok('홈 «DJCT 인천 출항 예정»', d.includes('DJCT') && d.includes('인천 25일 15:00 입항 예정 · 26일 10:00 출항 예정'), d);
    const all = String(M.answerOne('인천에서 언제 떠나', home()) || '');
    ok('배를 안 대면 인천 자료가 있는 배를 모두', all.includes('NSDC') && all.includes('DJCT'), all);
    const lt = String(M.answerOne('NSDC 인천에서 언제 떠나', home()) || '');
    ok('미르 답에도 «늦게 닿을 듯» 이 같이 온다', /평택에 작업 예정보다 늦게 닿을 듯(합니다|해요)/.test(lt), lt);
    VS.SWSR_2613N = voy('SWSR', undefined);
    const no = String(M.answerOne('SWSR 인천 출항 언제', ctxOf('SWSR_2613N')) || '');
    ok('자료가 없으면 정직하게', /SWSR/.test(no) && /인천 출항 시각은 아직 없(습니다|어요)/.test(no), no);
    VS.NSDC_2613N = voy('NSDC', dep, { terminalStatus: 'departed' });
    const past = String(M.answerOne('NSDC 인천에서 언제 떠났어', ctxOf('NSDC_2613N', { voyages: undefined })) || '');
    ok('일을 시작한(지난) 항차는 옛 시각을 말하지 않는다', !/00:20|05:50/.test(past) && /보이지 않/.test(past), past);
    delete VS.NSDC_2613N; delete VS.SWSR_2613N;
    for (const q of ['NSDC 언제 출항', 'NSDC 평택에서 언제 출항해', 'NSDC 평택 출항하고 인천으로 언제 가', 'NSDC 리퍼 몇 대']) {
      const a = String(M.answerOne(q, ctxOf('NSDC_2612N')) || '');
      ok(`«${q}» — 인천 답이 빼앗지 않는다`, !a.includes('인천 작업 중'), a);
    }
    const pack = JSON.stringify(M.buildDataPack('언제 와', ctxOf('NSDC_2612N')));
    ok('모델에 넘기는 자료에 같은 한 줄', pack.includes(nsdc), pack.slice(0, 300));
    ok('자료가 없으면 자료 묶음에 칸을 만들지 않는다', !JSON.stringify(M.buildDataPack('언제 와', { info: INFO.SWSR, containers: [] })).includes('앞항구'));
    Date.now = realNow;
  }

  console.log('■ ⑦ 화면 — 홈(옛·새) · 항차 (jsdom · Firebase 는 메모리 스텁)');
  const out = path.join(TMP, 'ui.js');
  bundle([
    `import React from "${ROOT}/node_modules/react/index.js";`, `import { createRoot } from "${ROOT}/node_modules/react-dom/client.js";`,
    `import HomePage from "${ROOT}/src/pages/HomePage.jsx";`, `import VoyagePage from "${ROOT}/src/pages/VoyagePage.jsx";`, `import { setActiveWorkChoice } from "${ROOT}/src/workChoice.js";`,
    `const nop = () => {}; const E = React.createElement; const go = (el) => { createRoot(document.getElementById('root')).render(el); };`,
    `window.__home = (v) => { setActiveWorkChoice({ mode: 'work', voyageKey: '' }); go(E(HomePage, { voyages: v, inspectors: {}, inspector: '연막', portMisData: {}, pilotForecast: {}, heartbeat: null, collectorHb: null, onRefreshData: nop, refreshing: false, onOpenVoyage: nop, onCreateVoyage: nop, onDeleteVoyage: nop })); };`,
    `window.__voy = (k, v) => go(E(VoyagePage, { voyageKey: k, voyage: v, inspector: '연막', inspectors: [], portMisData: {}, pilotForecast: {}, onGoHome: nop, onModeChange: nop, initModeOverride: 'discharge' }));`,
  ].join('\n'), out, '--external:fs --external:path --external:url');
  const code = fs.readFileSync(out, 'utf8');
  const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
  const boot = async (fn, voyages, newHome, narrow) => {
    const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
    const W = dom.window, errs = [];
    W.addEventListener('error', (e) => errs.push(e.message)); W.console.warn = () => {}; W.console.log = () => {}; W.console.error = () => {};
    W.eval(`(function(){var R=Date,T=${NOW};window.Date=class extends R{constructor(...a){if(a.length)super(...a);else super(T);}static now(){return T;}};})()`);
    W.matchMedia = (q) => ({ matches: !narrow && /min-width/.test(q), addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
    W.scrollTo = () => {}; W.scrollBy = () => {}; W.HTMLElement.prototype.scrollIntoView = function () {}; W.alert = () => {};
    W.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }; W.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
    W.localStorage.setItem('master_active_inspector_v1', '연막'); if (newHome) W.localStorage.setItem('t1_newHome', '1');
    W.__memdb = { voyages: clone(voyages) };
    W.eval(code); fn(W); await sleep(900);
    return { W, errs, lines: () => [...W.document.querySelectorAll('[data-prevport]')].map((e) => e.textContent.trim()), row: (k) => W.document.querySelector(`[data-ship-row="${k}"]`), log: () => (W.__memlog || []), end: () => { try { W.close(); } catch (e) { /* 끝 */ } } };
  };
  const VOY = { NSDC_2612N: { ...voy('NSDC', PP.NSDC), key: 'NSDC_2612N' }, DJCT_0231E: { ...voy('DJCT', PP.DJCT), key: 'DJCT_0231E' }, SWSR_2613N: { ...voy('SWSR', undefined), key: 'SWSR_2613N' } };
  for (const [nm, nw] of [['옛 홈', false], ['새 화면 홈', true]]) {
    const H = await boot((W) => W.__home(clone(VOY)), VOY, nw);
    //  새 화면에서 자료 없는 배는 «자료 대기» 접힘 안에 있다 — 펴고 본다(5.77 부터 숨겨 그리던 옛 줄이 없다).
    if (nw) { const f = [...H.W.document.querySelectorAll('button')].find((b) => /자료 대기 \d+척/.test(b.textContent)); if (f) { f.click(); await sleep(250); } }
    const inRow = (k) => { const r = H.row(k); if (!r) return '(줄 없음)'; const e = [...H.W.document.querySelectorAll(`[data-ship-row="${k}"] [data-prevport]`)].pop(); return e ? e.textContent.trim() : ''; };
    const rowsOf = (k) => [...H.W.document.querySelectorAll(`[data-ship-row="${k}"]`)];
    ok(`${nm} NSDC 줄`, /인천 작업 중 40% · 26일 00:00 출항 예정 · 평택 05:30쯤\(어림\)/.test(inRow('NSDC_2612N')) && rowsOf('NSDC_2612N').every((r) => r.querySelector('[data-prevport]')), inRow('NSDC_2612N') + ` · 줄 ${rowsOf('NSDC_2612N').length}`);
    ok(`${nm} DJCT 줄`, /인천 25일 15:00 입항 예정/.test(inRow('DJCT_0231E')), inRow('DJCT_0231E'));
    ok(`${nm} 자료 없는 배는 줄이 없다`, rowsOf('SWSR_2613N').length > 0 && !rowsOf('SWSR_2613N').some((r) => r.querySelector('[data-prevport]')));
    ok(`${nm} 새로 누를 것이 없고 오류 0 · prevPort 쓰기 0`, !H.W.document.querySelector('[data-prevport] button, [data-prevport] a') && !H.errs.length && !H.log().some((l) => /prevPort/.test(JSON.stringify(l))), H.errs.join(' | '));
    H.end();
  }
  //  홈에서 배를 누른 «배 상세» — 일정 줄 바로 아래 같은 한 줄(옛·새 · 컴 오른쪽 칸·폰)
  const FULL = '🚢 인천 작업 중 40% · 26일 00:00 출항 예정 · 평택 05:30쯤(어림) · 평택에 작업 예정보다 늦게 닿을 듯합니다';
  for (const [nm, nw] of [['옛', false], ['새', true]]) for (const [dev, narrow] of [['컴', false], ['폰', true]]) {
    const H = await boot((W) => W.__home(clone(VOY)), VOY, nw, narrow);
    const sel = nw ? '[data-home2-detail="%"]' : '[data-ship-detail="%"]';
    const open = async (k) => {
      const c = H.W.document.querySelector('[data-home-sheet-close]');
      if (c) { c.click(); await sleep(100); }
      const all = () => [...H.W.document.querySelectorAll(`[data-ship-row="${k}"]`)];
      //  새 화면에서 자료 없는 배는 «자료 대기» 접힘 안에 있다 — 옛 줄(숨김)만 보이면 접힘을 편다.
      const shown = () => all().find((x) => !x.classList.contains('home-row'));   // home-row 는 숨겨 둔 옛 줄
      if (nw && !shown()) {
        const f = [...H.W.document.querySelectorAll('button')].find((b) => /자료 대기 \d+척/.test(b.textContent));
        if (f) { f.click(); await sleep(200); }
      }
      const r = nw ? shown() : all()[0];
      if (!r) return null;
      (r.matches('button') ? r : r.querySelector('button') || r).click();
      await sleep(250);
      return H.W.document.querySelector(sel.replace('%', k));
    };
    const d = await open('NSDC_2612N');
    const e = d ? [...d.querySelectorAll('[data-prevport]')] : [];
    ok(`${nm} 홈 ${dev} 배 상세 — 한 줄이 하나, 같은 글`, e.length === 1 && e[0].textContent.trim() === FULL, d ? e.map((x) => x.textContent).join(' | ') || '상세에 줄 없음' : '상세를 못 열었다');
    ok(`${nm} 홈 ${dev} 배 상세 — 일정 줄 바로 아래`, e.length === 1 && !!e[0].previousElementSibling && e[0].previousElementSibling.matches('[data-ship-tags]') && /일정|작업|출항|📅/.test(e[0].previousElementSibling.textContent), e[0] && e[0].previousElementSibling && e[0].previousElementSibling.outerHTML.slice(0, 200));
    const s = await open('SWSR_2613N');
    ok(`${nm} 홈 ${dev} 배 상세 — 자료 없는 배는 줄이 없다`, !!s && !s.querySelector('[data-prevport]'), s ? s.textContent.slice(0, 80) : '상세를 못 열었다');
    ok(`${nm} 홈 ${dev} 배 상세 — 오류 0 · prevPort 쓰기 0`, !H.errs.length && !H.log().some((l) => /prevPort/.test(JSON.stringify(l))), H.errs.join(' | '));
    H.end();
  }
  for (const [k, want] of [['NSDC_2612N', /인천 작업 중 40%/], ['DJCT_0231E', /26일 10:00 출항 예정/], ['SWSR_2613N', null]]) {
    const H = await boot((W) => W.__voy(k, clone(VOY[k])), VOY);
    const l = H.lines();
    ok(`항차 화면 ${k}`, !H.errs.length && H.W.document.body.textContent.length > 100 && (want ? l.length === 1 && want.test(l[0]) : l.length === 0), JSON.stringify(l) + H.errs.join(' | '));
    H.end();
  }

  console.log(`\n${bad ? '✘' : '✔'} 앞 항구 출항 연막검사 — ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✘ 앞 항구 출항 연막검사가 죽었다 —', e && e.stack || e); process.exit(1); });
