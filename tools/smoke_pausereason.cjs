// 작업 중단 사유 연막검사 — 끼니 경계 · 저장 이름 · 날씨 판정 · 미르 말(되는 말·안 되는 말) · 세 자리 기록·카톡 글·재개 · 끝나는 시각(두 번 빼지 않음) (TallyOne 5.78 임시)
//   검수사 «작업 중단 사유에 주야간 교대시간 , 중식 석식 야식 티타임 입니다» · «우천대기를 지우고 식사시간 이라고» · «악천후로».
//   node tools/smoke_pausereason.cjs  (실 Firebase 에는 아무것도 안 쓴다)
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'), path = require('path'), os = require('os');
const esbuild = require('esbuild');
const ROOT = path.join(__dirname, '..');
global.window = { addEventListener() {}, dispatchEvent() { return true; }, __fbShipBayDict: {} };
global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
global.document = { addEventListener() {}, createElement: () => ({}), dispatchEvent() { return true; }, querySelector() { return null; }, documentElement: { style: {}, setAttribute() {} }, body: { style: {} } };
try { Object.defineProperty(global, 'navigator', { value: { userAgent: 'node', language: 'ko-KR' }, configurable: true }); } catch (e) { /* */ }
global.speechSynthesis = { speak() {}, cancel() {}, getVoices() { return []; } };
global.fetch = () => Promise.reject(new Error('연막: 네트워크 없음'));
let n = 0, bad = 0;
const ok = (c, m, d = '') => { n++; if (!c) { bad++; console.log('  ✗ ' + m + (d ? ' — ' + String(d).slice(0, 300) : '')); } else console.log('  ✓ ' + m); };
const K = (hm, day = '2026-12-26') => Date.parse(`${day}T${hm}:00+09:00`);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pausereason-'));

(async () => {
  const eng = path.join(tmp, 'eng.cjs');
  esbuild.buildSync({ stdin: { contents: `export * from './src/mirCore.entry.js'; export * from './src/pauseReasons.js'; export { planMirWorkReport, mirReportOf } from './src/workReportPlan.js'; export { setServerOffset } from './src/workShift.js'; export { workPauseOf, angryReasons } from './src/mir.js'; export { recentPaceOf, speedFromRecords, addWorkMinutes } from './src/nlSearch.js';`, resolveDir: ROOT, loader: 'js' }, bundle: true, platform: 'node', format: 'cjs', outfile: eng, logLevel: 'silent', loader: { '.js': 'jsx' }, jsx: 'automatic', external: ['firebase', 'firebase/*'] });
  const M = require(eng);
  const at = (ms) => M.setServerOffset(ms - Date.now());

  console.log('① 끼니 경계 · 저장 이름');
  for (const [hm, want] of [['09:59', '식사시간'], ['10:00', '중식'], ['14:59', '중식'], ['15:00', '석식'], ['20:59', '석식'], ['21:00', '야식'], ['23:59', '야식'], ['00:00', '야식'], ['03:59', '야식'], ['04:00', '식사시간']]) {
    ok(M.mealNameAt(K(hm)) === want && M.saveReasonOf('식사시간', K(hm)) === want, `${hm} → ${want}`, M.mealNameAt(K(hm)));
  }
  for (const [pier, list] of [['PCTC', ['12:00', '12:59', '17:30', '18:59', '00:00', '00:59']], ['PNCT', ['11:30', '12:59', '17:30', '18:59', '23:30', '00:59']]]) {
    const got = list.map((h) => M.mealNameAt(K(h)));
    ok(got.join() === '중식,중식,석식,석식,야식,야식', `${pier} 근무표 식사 시간이 모두 제 끼니`, got.join());
  }
  for (const r of ['장비 고장', '티타임', '주야간 교대', '항만 사정', '악천후', '선적 시작']) ok(M.saveReasonOf(r, K('12:00')) === r, `«${r}» 는 시각과 무관하게 그대로`);
  ok(M.reasonButtonText('식사시간', K('23:10')) === '식사시간 · 야식' && M.reasonButtonText('식사시간', K('05:00')) === '식사시간' && M.reasonButtonText('티타임', K('12:00')) === '티타임', '단추 글 — «식사시간 · 야식»');
  ok(M.STOP_OUTSIDE.join() === '장비 고장,악천후,항만 사정,기타' && M.STOP_BREAK.join() === '식사시간,티타임,주야간 교대' && M.STOP_CRANE.join() === '장비 고장,악천후,화물 이상', '사유 목록 한 벌');

  console.log('② 날씨 사유 · 같은 사유 (옛 이름과 새 이름)');
  for (const r of ['강풍 대기', '안개 대기', '우천 대기', '악천후', '악천후(강풍)', '악천후(폭우)']) ok(M.isWeatherReason(r), `날씨 «${r}»`);
  for (const r of ['장비 고장', '중식', '점심 식사', '주야간 교대', '야드 혼잡', '']) ok(!M.isWeatherReason(r), `날씨 아님 «${r}»`);
  for (const [a, b, w] of [['강풍 대기', '악천후(강풍)', true], ['강풍 대기', '악천후', true], ['우천 대기', '악천후(우천)', true], ['우천 대기', '악천후(폭우)', true], ['안개 대기', '악천후(안개)', true], ['강풍 대기', '안개 대기', false], ['악천후(강풍)', '악천후(안개)', false], ['점심 식사', '중식', true], ['중식', '석식', false], ['장비 고장', '악천후', false]]) ok(M.sameReason(a, b) === w && M.sameReason(b, a) === w, `${a} ${w ? '=' : '≠'} ${b}`);

  console.log('③ 미르 말 — 되는 말');
  at(K('12:10'));
  const heard = [['중식이야 쉬고 있어', '중식'], ['석식이라 작업 중단', '석식'], ['야식으로 작업 중단', '야식'], ['식사시간이라 쉬고 있어', '중식'], ['점심 먹느라 작업 중단', '중식'], ['저녁 식사로 작업 중단', '석식'], ['교대 시간이라 멈췄어', '주야간 교대'], ['주야간 교대라 작업 중단', '주야간 교대'], ['티타임이라 중단', '티타임'], ['티 타임이라 쉬고 있어', '티타임'], ['강풍이라 쉬고 있어', '악천후(강풍)'], ['바람 불어서 작업 중단', '악천후(강풍)'], ['폭우 때문에 작업 중단', '악천후(폭우)'], ['호우로 작업 중단', '악천후(호우)'], ['비 와서 작업 중단됐어', '악천후(우천)'], ['우천으로 작업 중단', '악천후(우천)'], ['안개 때문에 대기중이야', '악천후(안개)'], ['태풍이라 작업 중단', '악천후(태풍)'], ['악천후로 작업 중단', '악천후'], ['장비 고장으로 멈췄어', '장비 고장'], ['강풍대기 상태야 쉬고 있어', '악천후(강풍)']];
  for (const [q, want] of heard) { const p = M.parseNaturalQuery('미르야 ' + q); ok(p.pauseSet && p.pauseSet.reason === want && !p.workRep, `«${q}» → ${want}`, JSON.stringify(p.pauseSet || p.workRep)); }
  for (const [q, want] of [['3호기 중식으로 쉬는 중', '중식'], ['1호기 교대 시간이라 작업 중단', '주야간 교대'], ['2호기 강풍으로 선적 중단', '악천후(강풍)'], ['4호기 식사시간이라 양하 중단', '중식'], ['2호기 티타임이라 중단', '티타임']]) { const p = M.parseNaturalQuery('미르야 ' + q); ok(p.workRep && p.workRep.verb === 'pause' && p.workRep.reason === want && !p.pauseSet, `«${q}» → 그 호기 ${want}`, JSON.stringify(p.workRep || p.pauseSet)); }
  at(K('23:30'));
  ok((M.parseNaturalQuery('미르야 식사시간이라 쉬고 있어').pauseSet || {}).reason === '야식', '서버 시각 23:30 «식사시간» → 야식');

  console.log('④ 미르 말 — 안 되는 말');
  for (const q of ['점심 먹었어', '밥 먹었어', '저녁 먹었어', '박진우 1호기 교대', '1호기 12:30부터 박진우', '12:30 박진우 1호기 이형출과 교대', '티타임이야 넌?', '중식 뭐야?', '야식 뭐 먹지', '교대 언제야', '교대 시간 알려줘', '강풍 불어?', '비 와?', '오늘 비 온대', '바람 쐬고 올게', '식사 맛있게 하세요', '점심 맛있게 드셨어요?', '강풍 풀렸어 다시 시작', '중식 끝나고 13시 작업 시작', '교대표 보여줘', 'OBWH 공동 교대 언제야', '안개 걷혔어', '야식 시간 몇 시야', '티타임 끝났어', '작업 중단 하지 마']) {
    const p = M.parseNaturalQuery('미르야 ' + q);
    ok(!p.pauseSet && !(p.workRep && p.workRep.verb === 'pause'), `«${q}» 는 멈춤이 아니다`, JSON.stringify(p.pauseSet || p.workRep));
  }

  console.log('⑤ 미르가 적는 이름 — 고친 시각 · 옛 기록과 같은 사유');
  const INFO = { vsl: 'KKLC', voy: '100E', pier: 'PCTC' };
  const plan = (q, now, reports = {}, paused = null) => { at(now); const p = M.parseNaturalQuery(q); const wr = M.mirReportOf(p); return M.planMirWorkReport(wr, { voyageKey: 'KKLC_100E', voyage: { info: INFO, reports }, activeWork: {}, inspectors: {}, relayBy: '박영수', nowMs: now, paused }); };
  const R = (x) => ((x.writes || []).map((w) => (w.report || (w.fix && w.fix.next) || {}).reason).filter(Boolean)[0]);
  { const r = plan('미르야 12:10 식사시간이라 작업 중단', K('21:30')); ok(R(r) === '중식', '21:30 에 «12:10 식사시간» → 중식', JSON.stringify(r)); }
  { const r = plan('미르야 17:40 1호기 식사시간이라 선적 중단', K('22:00')); ok(R(r) === '석식', '22:00 에 «17:40 1호기 식사» → 석식', JSON.stringify(r)); }
  { const old = { [K('12:00')]: { type: 'external_pause', reason: '점심 식사', by: '박영수', via: 'mir', ts: K('12:00'), message: 'x' } };
    const r = plan('미르야 중식이야 쉬고 있어', K('12:05'), old, M.workPauseOf({ info: INFO, reports: old }, K('12:05')));
    ok(!(r.writes || []).length, '옛 «점심 식사» 중에 «중식» — 새로 적지 않고 옛 기록도 안 고친다', JSON.stringify(r)); }
  { const old = { [K('01:00')]: { type: 'external_pause', reason: '강풍 대기', by: '박영수', via: 'mir', ts: K('01:00'), message: 'x' } };
    const r = plan('미르야 강풍이라 쉬고 있어', K('01:05'), old, M.workPauseOf({ info: INFO, reports: old }, K('01:05')));
    ok(!(r.writes || []).length, '옛 «강풍 대기» 중에 «강풍» — 새로 적지 않는다', JSON.stringify(r)); }
  {
    const mk = (reason) => ({ app: 'tally', inspector: '연막', voyageKey: 'KKLC_100E', voyage: { info: INFO, reports: { [K('12:00')]: { type: 'external_pause', reason, ts: K('12:00') } } }, info: INFO, vsl: 'KKLC', pier: 'PCTC', containers: [], compMap: {}, diagAlerts: [], mirBox: true, _trace: {}, _now: K('12:10'), _utterAt: K('12:10') });
    at(K('12:10'));
    for (const [old, q] of [['점심 식사', '미르야 중식이야 쉬고 있어'], ['강풍 대기', '미르야 강풍이라 쉬고 있어'], ['중식', '미르야 식사시간이라 쉬고 있어']]) { const a = String(M.answerOneRaw(q, mk(old))); ok(/앱에도/.test(a), `옛·같은 사유 «${old}» — «${q}» → 이미 적혀 있다는 답`, a); }
    const a = String(M.answerOneRaw('미르야 왜 작업 안 해?', mk('중식'))); ok(/중단 중/.test(a) && /중식/.test(a) && !/화/.test(a.replace(/화물/g, '')), '«왜 작업 안 해» → 중식 중단을 알려 준다', a);
  }

  console.log('⑤-2 사람 교대는 배 멈춤이 아니다 (앞 판과 같은 답)');
  {
    at(K('11:40'));
    const person = ['박진우랑 교대라 나 쉬고 있어', '나 교대라 쉬고 있어', '교대 시간까지 쉬고 있어', '교대 시간인데 교대자가 안 와서 대기', '주야간 교대 근무라 오늘 쉬고 있어', '박진우랑 교대 시간이라 쉬고 있어', '저 교대 시간이라 쉬는 중', '제가 교대라 대기', '김철수하고 교대라 쉬고 있어', '박진우 교대라 쉬고 있어'];
    const done = {}; for (let i = 0; i < 40; i++) done['TEST' + (2000000 + i)] = { at: K('08:05') + i * 150000, equip: i % 2 ? '1호기' : '2호기', by: 'x' };
    const home = () => ({ app: 'tally', inspector: '연막', voyages: { KKLC_100E: { info: { ...INFO, terminalStatus: 'working', workStartAt: '2026-12-26 08:00', workEndAt: '2026-12-26 23:00', planDis: 400, atw: '2026-12-26 08:00' }, discharge: { completed: done }, loading: {}, reports: {} } }, containers: [], compMap: {}, diagAlerts: [], mirBox: true, _trace: {}, _now: K('11:40'), _utterAt: K('11:40') });
    ok(M.angryReasons(home().voyages, null, K('11:40')).length === 1, '시험 자료 — 화난 배가 한 척(이 비교가 헛돌지 않게)');
    for (const q of person) for (const head of ['', '미르야 ']) {
      const p = M.parseNaturalQuery(head + q), x = home(); M.answerOneRaw(head + q, x);
      const s = p.pauseSet;
      ok((!s || (!s.sure && !s.known && s.reason === '쉬는 중')) && !p.workRep && !(x._trace.pauseTargets || []).length, `«${head}${q}» — 교대를 사유로 보지 않고 적을 배 없음`, JSON.stringify([s || p.workRep, x._trace.pauseTargets]));
    }
    for (const q of ['교대 시간이라 멈췄어', '주야간 교대라 작업 중단', '교대라 멈췄어', '작업조 교대라 쉬고 있어', '주야간 교대로 작업 중단', '19:00 교대 시간이라 쉬고 있어']) { const s = M.parseNaturalQuery('미르야 ' + q).pauseSet; ok(s && s.reason === '주야간 교대' && s.known, `«${q}» → 주야간 교대`, JSON.stringify(s)); }
    for (const q of ['1호기 박진우랑 교대라 양하 중단', '나 교대라 1호기 양하 중단']) { const p = M.parseNaturalQuery('미르야 ' + q); ok(p.workRep && p.workRep.verb === 'pause' && p.workRep.reason !== '주야간 교대', `«${q}» — 직접 말한 멈춤은 그대로 그 호기 중단`, JSON.stringify(p.workRep || p.pauseSet)); }
    { const s = M.parseNaturalQuery('미르야 박진우랑 교대라 작업 중단').pauseSet; ok(s && s.sure, '«박진우랑 교대라 작업 중단» — 멈춤은 그대로', JSON.stringify(s)); }
  }

  console.log('⑤-3 고치는 말 — 끼니는 고칠 보고의 시각으로');
  {
    //  차례로 말한다. 배 화면(그 배에 계획)과 홈 미르(같은 계획, 화난 배에 적음)가 함께 쓰는 planMirWorkReport. 홈 길은 pauseSet 만 넘겨받는다(MirFab).
    const seq = (steps, home = false) => {
      const reports = {}, aw = {}; let n = 0;
      const real = Date.now; M.setServerOffset(0);
      for (const [hm, q] of steps) {
        const now = K(hm) + (n++); Date.now = () => now;
        let p = M.parseNaturalQuery('미르야 ' + q); if (home && p.pauseSet && !p.workRep) p = { pauseSet: p.pauseSet };
        const wr = M.mirReportOf(p); if (!wr) continue;
        const voyage = { info: INFO, reports };
        const x = M.planMirWorkReport(wr, { voyageKey: 'KKLC_100E', voyage, activeWork: aw, inspectors: {}, relayBy: '박영수', nowMs: now, paused: wr.kind === 'stop' ? M.workPauseOf(voyage, now) : null });
        for (const w of x.writes || []) { if (w.report) reports[now] = { ...w.report, ts: now }; if (w.fix) reports[w.fix.key] = w.fix.next; if (w.aw) aw[w.aw.equip] = { ...(aw[w.aw.equip] || {}), [w.aw.mode]: w.aw.val }; }
      }
      Date.now = real;
      return Object.values(reports).map((r) => `${new Date(Number(r.saidAt || r.ts) + 9 * 3600000).toISOString().slice(11, 16)} ${r.reason}`).join(' / ');
    };
    const T4 = [
      [[['12:10', '1호기 장비 고장으로 양하 중단'], ['15:20', '1호기 중단 사유 식사로 고쳐']], '12:10 중식'],
      [[['15:03', '식사시간이라 작업 중단'], ['15:06', '작업 중단 14:40으로 고쳐']], '14:40 중식'],
      [[['04:05', '1호기 식사시간이라 양하 중단'], ['04:06', '1호기 양하 중단 00:05로 고쳐']], '00:05 야식'],
      [[['21:02', '1호기 식사시간이라 양하 중단'], ['21:05', '20:50 1호기 식사시간이라 양하 중단']], '20:50 석식'],
      //  배 전체 멈춤으로 같은 넷
      [[['12:10', '장비 고장으로 작업 중단'], ['15:20', '중단 사유 식사로 고쳐']], '12:10 중식'],
      [[['04:05', '식사시간이라 작업 중단'], ['04:06', '작업 중단 00:05로 고쳐']], '00:05 야식'],
      [[['21:02', '식사시간이라 작업 중단'], ['21:05', '20:50 식사시간이라 작업 중단']], '20:50 석식'],
      //  직접 말한 끼니는 그대로
      [[['22:00', '야식 중단'], ['22:03', '작업 중단 14:40으로 고쳐']], '14:40 야식'],
      [[['22:00', '1호기 야식으로 양하 중단'], ['22:03', '1호기 양하 중단 14:40으로 고쳐']], '14:40 야식'],
      [[['15:03', '석식이라 작업 중단'], ['15:06', '작업 중단 14:40으로 고쳐']], '14:40 석식'],
      [[['12:10', '장비 고장으로 작업 중단'], ['15:20', '중단 사유 야식으로 고쳐']], '12:10 야식'],
    ];
    for (const home of [false, true]) for (const [steps, want] of T4) { const got = seq(steps, home); ok(got === want, `${home ? '홈' : '배 화면'} «${steps.map((x) => x.join(' ')).join('» → «')}» → ${want}`, got); }
    //  기기 시계가 틀린 폰(9시간 8분 느림) — 적은 때(ts)는 기기 시각이어도 끼니는 서버 시각으로
    {
      const real = Date.now, off = 9 * 3600000 + 8 * 60000, dev = K('03:02'), reports = { [dev]: { type: 'external_pause', reason: '장비 고장', by: '박영수', via: 'mir', ts: dev, message: 'x' } };
      Date.now = () => dev + 1000; M.setServerOffset(off);
      const x = M.planMirWorkReport(M.mirReportOf(M.parseNaturalQuery('미르야 중단 사유 식사로 고쳐')), { voyageKey: 'KKLC_100E', voyage: { info: INFO, reports }, activeWork: {}, inspectors: {}, relayBy: '박영수', nowMs: dev + 1000 });
      Date.now = real;
      const got = x.writes && x.writes[0].fix && x.writes[0].fix.next.reason; ok(got === '중식', '기기 03:02 · 서버 12:10 에 적은 보고의 «식사» → 중식', JSON.stringify(x));
    }
  }

  console.log('⑤-4 비·바람·눈 — 까닭으로 멈춤을 말하면 악천후');
  {
    at(K('12:10'));
    const W4 = [['비가 많이 와서 중단', '악천후(우천)'], ['비 너무 많이 와서 작업 중단', '악천후(우천)'], ['비바람으로 작업 중단', '악천후(비바람)'], ['돌풍 때문에 작업 중단', '악천후(돌풍)'], ['폭설로 작업 중단', '악천후(폭설)'], ['비가 많이 와서 쉬고 있어', '악천후(우천)']];
    for (const [q, want] of W4) { const s = M.parseNaturalQuery('미르야 ' + q).pauseSet; ok(s && s.reason === want && s.sure, `«${q}» → ${want}`, JSON.stringify(s)); }
    for (const [q, want] of [['1호기 비바람으로 중단', '악천후(비바람)'], ['2호기 돌풍으로 선적 중단', '악천후(돌풍)'], ['1호기 비가 많이 와서 양하 중단', '악천후(우천)']]) { const p = M.parseNaturalQuery('미르야 ' + q); ok(p.workRep && p.workRep.reason === want, `«${q}» → 그 호기 ${want}`, JSON.stringify(p.workRep || p.pauseSet)); }
    for (const r of ['악천후(비바람)', '악천후(돌풍)', '악천후(폭설)']) ok(M.isWeatherReason(r), `날씨 «${r}»`);
    for (const q of ['비가 많이 와', '비바람이 심하네', '돌풍 주의보래', '폭설 온대', '비가 많이 와서 큰일이야', '돌풍 불어?', '오늘 폭설이래']) { const p = M.parseNaturalQuery('미르야 ' + q); ok(!p.pauseSet && !(p.workRep && p.workRep.verb === 'pause'), `«${q}» — 날씨 이야기는 멈춤이 아니다`, JSON.stringify(p.pauseSet || p.workRep)); }
  }

  console.log('⑥ 끝나는 시각 — 중식 중단 기록이 있어도 같은 시간을 또 빼지 않는다');
  {
    const comp = {}; let i = 0;
    for (let t = K('09:00'); t < K('11:58'); t += 150000) comp['TEST' + String(1000000 + i++)] = { at: t, equip: i % 2 ? '1호기' : '2호기', by: 'x' };
    for (let t = K('13:00'); t < K('14:30'); t += 150000) comp['TEST' + String(1000000 + i++)] = { at: t, equip: i % 2 ? '1호기' : '2호기', by: 'x' };
    const info = { ...INFO, workStartAt: '2026-12-26 09:00' };
    const v = (withPause) => ({ info, discharge: { completed: comp }, reports: withPause ? { [K('12:00')]: { type: 'external_pause', reason: '중식', ts: K('12:00') } } : {} });
    const now = K('14:30');
    const a = M.recentPaceOf(v(false), now), b = M.recentPaceOf(v(true), now);
    ok(a && b && a.perGangHour === b.perGangHour && a.gangs === b.gangs && a.windowMin === b.windowMin, '최근 속도 — 중식 기록 전후가 같다', JSON.stringify([a, b]));
    const at2 = (p) => { const x = v(p); x.info = { ...x.info, terminalStatus: 'working', workStartAt: '2026-12-26 09:00', workEndAt: '2026-12-26 23:00', planDis: 400 }; return { KKLC_100E: x }; };
    //  화 안 냄 — 중식 중단 중 14:50(실작업 110분째 완료 없음). 기록이 없으면 화낸다(이 비교가 헛돌지 않게).
    const late = K('15:10'), early = { ...comp }; const cut = (p) => { const o = at2(p); o.KKLC_100E.discharge.completed = Object.fromEntries(Object.entries(early).filter(([, c]) => c.at < K('11:58'))); o.KKLC_100E.info.atw = '2026-12-26 09:00'; return o; };
    ok(M.angryReasons(cut(false), null, late).length === 1 && M.angryReasons(cut(true), null, late).length === 0, '중식 중단 기록이 있으면 미르가 화내지 않는다(없으면 화낸다)', JSON.stringify([M.angryReasons(cut(false), null, late), M.angryReasons(cut(true), null, late)]));
    const s0 = M.speedFromRecords(v(false), { total: 400, done: i }), s1 = M.speedFromRecords(v(true), { total: 400, done: i });
    ok(JSON.stringify(s0) === JSON.stringify(s1), '그날 속도(실작업 분) — 전후가 같다', JSON.stringify([s0 && s0.workedMin, s1 && s1.workedMin]));
  }

  console.log('⑦ 작업 보고 창 — 세 자리 × 다섯 사유 · 카톡 글 · 재개');
  const bun = path.join(tmp, 'ui.js');
  esbuild.buildSync({ stdin: { contents: `import './smoke_switch447.jsx'; import { setServerOffset } from '../src/workShift.js'; import { workPauseOf } from '../src/mir.js'; window.__P = { setServerOffset, workPauseOf };`, resolveDir: path.join(ROOT, 'tools'), loader: 'js' }, bundle: true, platform: 'browser', format: 'iife', outfile: bun, logLevel: 'silent', loader: { '.js': 'jsx', '.png': 'dataurl', '.json': 'json' }, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"development"' }, alias: { 'firebase/app': './tools/stub_fbdb_mem.js', 'firebase/database': './tools/stub_fbdb_mem.js', 'firebase/storage': './tools/stub_fbdb_mem.js', 'pdfjs-dist/build/pdf': path.join(ROOT, 'tools/stub_pdfjs.js') }, absWorkingDir: ROOT });
  const { JSDOM } = require('jsdom');
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
  const W = dom.window; W.global = W;
  const errs = [];
  W.addEventListener('error', (e) => errs.push(e.message));
  console.error = (...a) => { const s = a.map(String).join(' '); if (/Error/.test(s) && !/act\(/.test(s)) errs.push(s.split('\n')[0].slice(0, 200)); };
  W.speechSynthesis = { speak() {}, cancel() {}, getVoices() { return []; } };
  const shares = [];
  Object.defineProperty(W.navigator, 'share', { configurable: true, value: async (d) => { shares.push(d); } });
  W.alert = (m) => errs.push('alert: ' + String(m).slice(0, 160));
  W.eval(fs.readFileSync(bun, 'utf8'));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  await wait(300);
  const T = W.__T, P = W.__P, doc = W.document;
  const X = T.FX.xtpg, VK = 'XTPG_545E', ME = '김성일';
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const txt = (b) => (b.textContent || '').trim();
  const btn = (re) => [...doc.querySelectorAll('button')].find((b) => re.test(txt(b)));
  const click = async (el) => { if (el) el.dispatchEvent(new W.MouseEvent('click', { bubbles: true })); await wait(120); };
  const reps = () => Object.values((W.__memdb.voyages[VK] || {}).reports || {}).sort((a, b) => a.ts - b.ts);
  //  서버 시각만 바꾼다(기기 시계는 그대로) — 기기 시계가 틀린 폰과 같다
  const server = (hm) => { const d = new Date(); const [h, m] = hm.split(':').map(Number); const kst = new Date(Date.now() + 9 * 3600000); const want = Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate(), h, m) - 9 * 3600000; P.setServerOffset(want - d.getTime()); };
  const setup = async (aw, voyReports = {}) => {
    W.__memdb = { voyages: { [VK]: { info: clone(X.info), reports: clone(voyReports) } }, activeWork: { [VK]: clone(aw) } };
    shares.length = 0;
    W.__renderModal({ voyageKey: VK, voyage: { info: clone(X.info), loading: clone(X.loading), reports: clone(voyReports) }, inspector: ME, lastEquip: '2호기', pageMode: 'discharge' });
    await wait(250);
  };
  const RUN = { '2호기': { discharge: { mode: 'discharge', status: 'running', startedAt: Date.now() - 3600000 } } };
  const CASES = [['23:10', /^주야간 교대$/, '주야간 교대'], ['12:10', /^식사시간/, '중식'], ['17:40', /^식사시간/, '석식'], ['23:10', /^식사시간/, '야식'], ['12:10', /^티타임$/, '티타임']];
  for (const place of ['호기 중단 칩', '외부 요인 창', '수동 보고']) {
    for (const [hm, re, want] of CASES) {
      await setup(RUN); server(hm);
      if (place === '호기 중단 칩') { await click(btn(/양하 중단$/)); await click(btn(re)); }
      else if (place === '외부 요인 창') { await click(btn(/^작업 중단 \(/)); server(hm); await click(btn(re)); await click(btn(/작업 중단 보고$/)); }
      else { await click(btn(/수동 보고 \(/)); await click(btn(/^중단$/)); server(hm); await click(btn(re)); await click(btn(/^중단 보고$/)); }
      await wait(150);
      const r = reps()[0] || {};
      const share = shares.map((s) => s.text).join(' ‖ ');
      ok(reps().length === 1 && r.reason === want && new RegExp(`사유: ${want}(\\n|$)`).test(share) && String(r.message).includes(`사유: ${want}`), `${place} · ${want} — 기록과 카톡 글`, JSON.stringify([r.reason, share]));
      //  재개 — 첫 화면에 «중단 중 (사유)» 단추, 누르면 재개 보고
      const v = { info: clone(X.info), loading: clone(X.loading), reports: clone(W.__memdb.voyages[VK].reports) };
      const paused = P.workPauseOf(v, Date.now() + 1000);
      W.__renderModal({ voyageKey: VK, voyage: v, inspector: ME, lastEquip: '2호기', pageMode: 'discharge' });
      await wait(250);
      const rb = doc.querySelector('[data-work-resume]');
      const label = rb ? txt(rb) : '';
      shares.length = 0;
      await click(rb); await click(btn(/^재개 보고$/)); await wait(150);
      ok(paused && paused.reason === want && label.includes(`(${want})`) && reps().some((x) => /_resume$/.test(x.action || '')), `${place} · ${want} — 재개 단추와 재개 보고`, JSON.stringify([label, reps().map((x) => x.action || x.type)]));
    }
  }
  server('12:10');
  await setup(RUN);
  await click(btn(/^작업 중단 \(/));
  const labels = [...doc.querySelectorAll('[data-stop-reason]')].map(txt);
  ok(labels.join('|') === '장비 고장|악천후|항만 사정|기타|식사시간 · 중식|티타임|주야간 교대' && /외부 요인/.test(doc.body.textContent) && /쉬는 시간/.test(doc.body.textContent), '외부 요인 창 — 단추 일곱 · 작은 제목 둘', labels.join('|'));
  ok([...doc.querySelectorAll('[data-stop-reason]')].every((b) => /min-h-\[48px\]/.test(b.className)), '단추 48px 이상');
  await click(btn(/^악천후$/)); await click(btn(/작업 중단 보고$/)); await wait(150);
  ok((reps()[0] || {}).reason === '악천후', '«악천후» 단추 → 악천후', (reps()[0] || {}).reason);
  await setup(RUN);
  await click(btn(/양하 중단$/));
  const l2 = [...doc.querySelectorAll('[data-stop-reason]')].map(txt);
  ok(l2.join('|') === '선적 시작|선적 재개|장비 고장|악천후|화물 이상|식사시간 · 중식|티타임|주야간 교대', '호기 중단 칩 — 전환 사유·화물 이상 그대로', l2.join('|'));
  await setup(RUN);
  await click(btn(/수동 보고 \(/)); await click(btn(/^중단$/));
  const sec = [...doc.querySelectorAll('[data-stop-reason]')].map((x) => [x.parentElement.previousElementSibling.textContent, txt(x), x.className]);
  ok(sec.filter((x) => /^선적 (시작|재개)$/.test(x[1])).length === 2 && sec.every((x) => (/^선적 (시작|재개)$/.test(x[1])) === (x[0] === '작업 전환')), '수동 보고 — 선적 시작·재개는 «외부 요인» 밖 «작업 전환» 자리', JSON.stringify(sec.map((x) => x.slice(0, 2))));
  ok(sec.every((x) => /(^| )border( |$)/.test(x[2]) && /border-(line|amber-500)/.test(x[2])), '수동 보고 — 사유 단추에 테두리', sec[0] && sec[0][2]);
  ok(errs.length === 0, '화면 오류 없음', errs.join(' | '));
  console.log(`\n${bad ? '✗' : '✓'} 작업 중단 사유 연막 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✗ 작업 중단 사유 연막 멈춤', e); process.exit(1); });
