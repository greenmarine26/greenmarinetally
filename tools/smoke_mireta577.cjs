// 미르 «몇 시에 끝나» 남은 대수(5.77-01) 연막검사 — 전체는 선석배정(없으면 앱 평택분)이고 야드에서 준비된 몫은 전체로 쓰지 않는다.
//  검수사 2026-12-25 «야드에서 준비된 수를 갖고 계산 합니다» · «양하는 끝나고 선적중이었으니 선적만 이야기 하면 됩니다. 양하시에는 양하 남은것과 선적량을 계산해서 답해야 하고요».
//  실자료 고정본(OBWH 2827E · KSKM 2623N · ATPR 2656E · RZOR R106E · TMPZ 2041E · PCSZ 2637E · MCSN 647N). 실 Firebase 에 쓰지 않는다.
//  검수앱 두 길(떠 있는 미르 · 검색창)과 콘앱 묶음이 글자까지 같은지도 본다.
//  실행 — node tools/smoke_mireta577.cjs [저장소]   (MIRETA_SHOW=1 이면 답 글을 찍는다)
'use strict';
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'), path = require('path');
const ROOT = process.argv[2] || path.resolve(__dirname, '..');
const esbuild = require(path.join(ROOT, 'node_modules/esbuild'));
global.window = { addEventListener() {}, dispatchEvent() { return true; }, __fbShipBayDict: {} };
global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
global.document = { addEventListener() {}, dispatchEvent() { return true; }, querySelector() { return null; }, documentElement: { style: {}, setAttribute() {} }, body: { style: {} } };
try { Object.defineProperty(global, 'navigator', { value: { userAgent: 'node', language: 'ko-KR' }, configurable: true }); } catch (e) { /* */ }
global.speechSynthesis = { speak() {}, cancel() {}, getVoices() { return []; } };
global.fetch = () => Promise.reject(new Error('연막: 네트워크 없음'));
const RD = Date; let NOW = RD.parse('2026-12-25T19:08:28+09:00');
global.Date = class extends RD { constructor(...a) { if (a.length === 0) super(NOW); else super(...a); } static now() { return NOW; } };

let n = 0, bad = 0;
const ok = (name, cond, detail = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${detail ? ' — ' + detail : ''}`); } };
const J = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures', f), 'utf8'));
const clone = (x) => JSON.parse(JSON.stringify(x));
const kst = (s) => RD.parse(s + '+09:00');

async function build(entry) {
  const out = (await esbuild.build({
    entryPoints: [path.join(ROOT, entry)], bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', loader: { '.js': 'jsx', '.json': 'json', '.png': 'dataurl' },
    external: ['fs', 'path', 'url', 'firebase', 'firebase/*', 'pdfjs-dist/*'], logLevel: 'error', absWorkingDir: ROOT,
  })).outputFiles[0].text;
  const m = { exports: {} }; new Function('module', 'exports', 'require', out)(m, m.exports, require); return m.exports;
}

(async () => {
  const warn = console.warn; console.warn = () => {};
  const T = await build('tools/smoke_mireta577_entry.js');   // 검수앱
  const C = await build('src/mirCore.entry.js');             // 콘앱
  console.warn = warn;

  const rowsOf = (v, key) => T.flattenVoyages({ [key]: v });
  const compOf = (v) => ({ ...((v.discharge || {}).completed || {}), ...((v.loading || {}).completed || {}) });
  const reset = (M) => { if (M._gangPlanReset) M._gangPlanReset(); if (M._mirThreadReset) M._mirThreadReset(); };
  const base = (v, key) => ({ voyageKey: key, vsl: v.info.vsl || key.split('_')[0], info: v.info, pier: v.info.pier, shipSpeed: {}, pilotForecast: {}, _trace: {} });
  //  세 자리 — 떠 있는 미르 · 검색창(열린 탭) · 콘앱(EDI 없는 voyage + 넘겨받은 행)
  const askThree = (q, v, key) => {
    const cs = rowsOf(v, key);
    const fab = () => { reset(T); return T.answerOneRaw(q, { ...base(v, key), app: 'tally', smallTalkLast: true, execDevice: true, modeChoice: 'both', countFallback: true, isChief: true, portMisData: {}, voyage: v, voyages: { [key]: v }, flat: cs, containers: cs }); };
    const find = () => { reset(T); return T.answerOneRaw(q, { ...base(v, key), app: 'tally', mode: 'discharge', voyage: v, containers: cs, compMap: compOf(v) }); };
    const cone = () => {
      reset(C);
      const cv = { info: v.info, reports: v.reports || {}, discharge: { completed: {}, records: {}, ...(v.discharge || {}), ediContainers: undefined }, loading: { completed: {}, records: {}, ...(v.loading || {}), ediContainers: undefined } };
      //  콘앱 행은 EDI 평택 행(cone.html 과 같은 재료)에 완료를 입힌 것 — 리스트만 있는 컨은 검수앱이 편 행을 그대로 붙인다.
      const ptk = new Set(cs.filter((x) => x._ptk !== false).map((x) => `${x._mode}|${x.cn}`));
      const rows = ['discharge', 'loading'].flatMap((m) => {
        const edi = Object.values((v[m] || {}).ediContainers || {});
        if (!edi.length) return cs.filter((x) => x._mode === m);
        return C.toMirContainers(edi.filter((e) => ptk.has(`${m}|${e.cn}`)), m).map((e) => ({ ...e, _ptk: true, _comp: ((v[m] || {}).completed || {})[e.cn] || null }));
      });
      return C.answerOneRaw(q, { ...base(v, key), app: 'cone', containers: rows, cone: { rows: [], dischRows: [], stowRows: [] }, execDevice: true, shiftN: 0, mode: 'discharge', modeLabel: '양하', voyage: cv, compMap: compOf(v), records: { discharge: {}, loading: {} } });
    };
    return [fab(), find(), cone()].map((x) => String(x == null ? '(null)' : x));
  };
  //  그 시각까지만 남긴 OBWH — yard: {lodRest} 남은 야드 몫(없으면 배 전체가 다 찬 모양), 양하 야드 잔여는 늘 «배 전체 − 완료».
  const OB = J('mireta577_obwh2827e.json');
  const obwh = (at, { plan = [219, 284], lodRest = null, noQc = false, onlyLodDone = false, dropLod = false } = {}) => {
    NOW = kst('2026-12-25T' + at);
    const v = clone(OB);
    for (const m of ['discharge', 'loading']) v[m].completed = Object.fromEntries(Object.entries(v[m].completed).filter(([, r]) => r.at <= NOW && !(dropLod && m === 'loading')));
    v.reports = Object.fromEntries(Object.entries(v.reports || {}).filter(([, r]) => (r.ts || 0) <= NOW));
    const qc = {};
    for (const [no, q] of [['1호기', 'QC101'], ['2호기', 'QC102']]) {
      const cnt = (s, m) => Object.values(s[m].completed).filter((r) => String(r.equip) === no).length;
      const d = cnt(v, 'discharge'), l = cnt(v, 'loading'), D = cnt(OB, 'discharge'), L = cnt(OB, 'loading');
      qc[q] = { qc: q, disDone: d, disRest: D - d, lodDone: l, lodRest: lodRest == null ? L - l : Math.floor(lodRest / 2) };
    }
    if (noQc) delete v.info.qcWork; else v.info.qcWork = qc;
    v.info.planDis = plan[0]; v.info.planLod = plan[1]; v.info.terminalStatus = 'working';
    if (onlyLodDone) v.loading = { completed: v.loading.completed };
    return v;
  };
  const KO = 'OBWH_2827E';
  const show = (label, a) => { if (process.env.MIRETA_SHOW) console.log(`\n── ${label}\n${a}\n`); };
  //  첫 줄이 want 로 시작 · 세 자리가 글자까지 같음
  const line1 = (label, v, key, want, more = null, q = '몇 시에 끝나') => {
    const [a, b, c] = askThree(q, v, key);
    show(`${label} «${q}»`, a);
    const first = a.split('\n')[0];
    ok(`${label} — «${want.slice(0, 70)}»`, first.startsWith(want) && (!more || more(a)), `받은 «${first}»`);
    ok(`${label} — 검수앱 두 길·콘앱 같은 글`, a === b && a === c, a !== b ? `검색창 «${b.split('\n')[0]}»` : `콘앱 «${c.split('\n')[0]}»`);
    return a;
  };
  const E16 = '양하 36대 남았고 선적 284대가 있어요. 모두 320대예요. 지금 페이스면 약 4시간 26분, 9시 10분쯤 끝나겠네요.';
  const E19 = '선적 284대 중 170대 남았어요. 지금 페이스면 약 2시간 29분, 9시 37분쯤 끝나겠네요.';
  const E20 = '선적 284대 중 86대 남았어요. 지금 페이스면 약 1시간 38분, 10시쯤 끝나겠네요.';
  const E2025 = '선적 284대 중 85대 남았어요. 지금 페이스면 약 1시간 37분, 10시 02분쯤 끝나겠네요.';
  const noDone = (a) => !/작업 다 끝났어요/.test(a);
  //  선적만 말할 때는 아랫줄에도 끝난 양하가 없다
  const onlyLod = (left, done) => (a) => a.includes(`남은 작업: ${left}대 (선적 ${left}) · 완료 ${done} / 전체 284`) && !/양하/.test(a) && noDone(a);

  console.log('■ 1~7 OBWH 네 때 — 배정이 있음 · 배정이 비고 야드 몫만 · 야드 잔여 0');
  line1('1  16:44 배정 219·284', obwh('16:44:45'), KO, E16, (a) => a.includes('남은 작업: 320대 (양하 36 · 선적 284) · 완료 183 / 전체 503') && /총 대수는 선석배정목록 · 완료는 PNCT 본선현황/.test(a));
  line1('2  16:44 배정 219·0 · 야드 선적 0/40', obwh('16:44:45', { plan: [219, 0], lodRest: 40 }), KO, E16, (a) => /선적 앱 평택분/.test(a));
  line1('3  19:08 배정 219·284', obwh('19:08:28'), KO, E19, onlyLod(170, 114));
  line1('4  19:08 배정 219·0 · 야드 114/154', obwh('19:08:28', { plan: [219, 0], lodRest: 40 }), KO, E19, onlyLod(170, 114));
  line1('5  19:08 배정 219·0 · 야드 잔여 0', obwh('19:08:28', { plan: [219, 0], lodRest: 0 }), KO, E19, onlyLod(170, 114));
  line1('6  20:22 배정 219·0 · 야드 198/238', obwh('20:22:39', { plan: [219, 0], lodRest: 40 }), KO, E20, onlyLod(86, 198));
  line1('7  20:25 배정 219·0 · 야드 199/239', obwh('20:25:04', { plan: [219, 0], lodRest: 40 }), KO, E2025, onlyLod(85, 199));
  console.log('■ 8 본선현황 없음');
  for (const [at, want] of [['16:44:45', E16], ['19:08:28', E19], ['20:22:39', E20], ['20:25:04', E2025]]) line1(`8  ${at} qcWork 없음`, obwh(at, { noQc: true }), KO, want);
  console.log('■ 9~12 총 대수를 모름 · 함께 하는 중 · 선적 시작 전');
  const noTime = (a) => !/시쯤|예상 완료/.test(a) && a.includes('배정목록과 앱에 선적 대수가 아직 없어서 끝나는 시각은 말씀드리지 못해요.') && noDone(a);
  line1('9  19:08 선적은 야드 몫만', obwh('19:08:28', { plan: [219, 0], lodRest: 40, onlyLodDone: true }), KO, '선적 총 대수를 아직 몰라요. 지금까지 선적 114대 했어요.', noTime);
  line1('10 16:44 선적은 야드 몫만', obwh('16:44:45', { plan: [219, 0], lodRest: 40, onlyLodDone: true }), KO, '선적 총 대수를 아직 몰라요. 양하는 36대 남았어요.', noTime);
  line1('11 17:20 양하·선적 함께', obwh('17:20:00', { plan: [219, 0], lodRest: 40 }), KO, '양하 10대 남았고 선적은 284대 중 277대 남았어요. 모두 287대예요. 지금 페이스면 약 3시간 55분, 9시 15분쯤 끝나겠네요.');
  line1('12 17:41 양하 끝 · 선적 시작 전', obwh('17:41:00', { plan: [219, 0], lodRest: 40, dropLod: true }), KO, '선적 284대가 남았어요. 지금 페이스면 약 3시간 50분, 9시 31분쯤 끝나겠네요.');

  const lastAt = (v) => Math.max(...['discharge', 'loading'].flatMap((m) => Object.values((v[m] || {}).completed || {}).map((r) => r.at || 0)));
  const cut = (v, t) => { for (const m of ['discharge', 'loading']) if (v[m] && v[m].completed) v[m].completed = Object.fromEntries(Object.entries(v[m].completed).filter(([, r]) => r.at <= t)); return v; };
  console.log('■ 13~15 동방 — 선적 없음 · RZOR R106E · TMPZ 2041E');
  {
    const v = J('mireta577_atpr2656e.json'); const t = lastAt(v) - 2 * 3600000; cut(v, t); NOW = t;
    v.info.planDis = 233; v.info.planLod = 0; v.info.terminalStatus = 'working'; delete v.info.qcWork;
    line1('13 ATPR 2656E 선적 자료 없음', v, 'ATPR_2656E', '양하 233대 중 105대 남았어요. 지금 페이스면 약 1시간 29분, 2시 29분쯤 끝나겠네요.', (a) => a.includes('선적은 아직 자료가 없어 빼고 셌어요.'));
    const v2 = clone(v); v2.info.cancelLod = true;
    const [a] = askThree('몇 시에 끝나', v2, 'ATPR_2656E');
    ok('13 선적 전량 캔슬이면 «자료가 없어» 줄이 없다', !/자료가 없어/.test(a), a);
  }
  {
    const v = clone(J('daynight_gang_real.json').RZOR_R106E); NOW = lastAt(v) + 60000;
    line1('14 RZOR R106E(배정 189 · 리스트 190 — 5% 안쪽은 배정)', v, 'RZOR_R106E', '양하 88대 남았고 선적 168대가 있어요. 모두 256대예요. 지금 페이스면 약 5시간 4분, 5시 38분쯤 끝나겠네요.');
  }
  {
    const F = J('field526_tmpz.json'); const v = clone(F.voyage); NOW = lastAt(v) + 3600000;
    line1('15 TMPZ 2041E', v, F.voyageKey, '양하 272대 남았고 선적 297대가 있어요. 모두 569대예요. 트윈 147쌍을 빼면 422무브예요. 지금은 2갱인데 야간도 2갱인가요?');
  }
  console.log('■ 16~18 PCTC — 캔슬 확정 · 야드 몫 · 시프팅');
  {
    const v = J('mireta577_kskm2623n.json'); NOW = v.info.termStat.at + 60000;
    line1('16 KSKM 2623N 캔슬 2대', v, 'KSKM_2623N', '양하 16대 남았고 선적 143대가 있어요. 모두 159대예요. 지금 페이스면 약 2시간 23분, 3시 01분쯤 끝나겠네요.');
  }
  {
    const F = J('etamoves54903_pcsz.json'); const v = clone(F.voyage); NOW = kst('2026-12-10T14:22:00'); v.info.termStat.at = NOW - 60000;
    line1('17 PCSZ 2637E 야드 몫 243 · 배정 889', v, 'PCSZ_2637E', '선적 889대 중 818대 남았어요. 트윈 387쌍을 빼면 431무브예요. 지금은 3갱인데 야간도 3갱인가요?');
  }
  {
    const v = J('mfnmgn54302_mcsn647n_0930.json'); delete v.catosPlan; delete v.restowList; NOW = kst('2026-12-07T09:30:00');
    line1('18 MCSN 647N 시프팅 15대', v, 'MCSN_647N', '선적 226대(시프팅 15대 포함) 중 56대 남았어요. 지금 페이스면 약 1시간 7분, 10시 37분쯤 끝나겠네요.');
  }

  console.log('■ 19 같은 자료의 다른 물음 — 남은 170 · 선적 전체 284');
  {
    const v = obwh('19:08:28', { plan: [219, 0], lodRest: 40 });
    for (const q of ['얼마나 남았어', '몇 대 남았어', '작업 속도', '진행률']) {
      line1(`19 ${q}`, v, KO, '선적 284대 중 170대 남았어요.', (a) => !/(?<![\d.])(154|373)(?![\d.])/.test(a) && noDone(a), q);
    }
    const [p] = askThree('진행률', v, KO);
    ok('19 진행률에는 끝난 양하가 남는다', /양하 219\/219/.test(p), p);
    line1('19 선적 몇 대 남았어', v, KO, '선적 284대 중 170대 남았어요.', null, '선적 몇 대 남았어');
    for (const q of ['1호기 몇 시에 끝나', '1호기 몇 대 남았어']) {
      line1(`19 ${q}`, v, KO, '선적 284대 중 170대 남았어요.', (a) => a.includes('호기별 총 대수는 몰라서 배 전체로 답해요.'), q);
    }
    const u = obwh('19:08:28', { plan: [219, 0], lodRest: 40, onlyLodDone: true });
    for (const q of ['얼마나 남았어', '작업 속도', '진행률']) {
      const [a] = askThree(q, u, KO); show(`모름 «${q}»`, a);
      ok(`19 총 대수를 모를 때 «${q}» — 모른다고 말하고 끝났다고 하지 않는다`, /^선적 총 대수를 아직 몰라요\./.test(a) && !/작업 (다 )?(끝|완료)|114\/114|0대 남/.test(a), a);
    }
  }
  {
    const v = J('mireta577_atpr2656e.json'); NOW = lastAt(v) - 2 * 3600000; cut(v, NOW); v.info.planDis = 233; v.info.planLod = 0; delete v.info.qcWork;
    const [a] = askThree('선적 몇 대 남았어', v, 'ATPR_2656E');
    ok('선적 자료가 없는 방향을 물으면 «선적 0대가 남았어요» 라 하지 않는다', !/선적 0대/.test(a), a);
  }
  console.log('■ 20~21 수석 상황판');
  for (const [no, at, lodRest, remain, work, text] of [['20', '19:08:28', 40, 170, 149, ''], ['21', '20:22:39', 40, 86, 98, '이 속도면 22시쯤']]) {
    const v = obwh(at, { plan: [219, 0], lodRest }); reset(T);
    const e = T.voyageEtaOf(v, KO, { now: NOW });
    const t = T.etaTextOf(e, { sides: [{ mode: 'loading', total: 284, started: true, left: remain }], voyage: v, lastAt: lastAt(v), now: NOW, pier: 'PNCT' });
    ok(`${no} 상황판 remain ${remain} · ${work}분 · «${text}»`, e && e.remain === remain && e.workMin === work && t === text, `remain ${e && e.remain} · ${e && e.workMin}분 · «${t}»`);
  }
  console.log('■ 22~25 독립 검수 지적 — 리스트 밖 완료 · 배정 덜 참 · 선적 자료 없음 · 사람 이름');
  {
    const K = 'OBWH_2821E';
    const load = () => J('mireta577_obwh2821e.json');
    const end = lastAt(load());
    NOW = end + 60000;
    const v = load();
    const [a] = askThree('몇 시에 끝나', v, K); show('22 OBWH 2821E 다 끝남', a);
    ok('22 배정 260 · 리스트 248 · 완료 260 — 다 끝났다고 답한다', /^작업 다 끝났어요/.test(a) && a.includes('평택분 518대') && !/12대 남/.test(a), a);
    for (const q of ['얼마나 남았어', '진행률']) { const [x] = askThree(q, v, K); ok(`22 «${q}» 에도 12대가 남지 않는다`, !/12대|남았어요/.test(x), x); }
    reset(T); const e = T.voyageEtaOf(v, K, { now: NOW });
    ok('22 상황판도 남은 것이 없다', e && e.kind === 'done' && !e.remain, `${e && e.kind} ${e && e.remain}`);
    const t = end - 3600000, m = cut(load(), t); NOW = t;
    const left = 260 - Object.keys(m.loading.completed).length;
    const [y] = askThree('얼마나 남았어', m, K);
    ok(`23 작업 중에도 리스트 밖 완료를 센다 — 선적 ${left}대`, y.split('\n')[0] === `선적 260대 중 ${left}대 남았어요.`, y);
  }
  for (const [label, o, want] of [
    ['24 20:22 선적 배정 198 · 표 없음', { plan: [219, 198], noQc: true }, E20],
    ['24 20:22 선적 배정 198 · 표 있음', { plan: [219, 198] }, E20],
    ['24 20:22 선적 배정 198 · 야드 198/238', { plan: [219, 198], lodRest: 40 }, E20],
    ['24 16:44 양하 배정 150 · 선적 배정 198 · 표 없음', { plan: [150, 198], noQc: true }, E16],
  ]) line1(label, obwh(label.includes('16:44') ? '16:44:45' : '20:22:39', o), KO, want);
  {
    const v = J('mireta577_atpr2656e.json'); NOW = lastAt(v) + 60000;
    for (const q of ['몇 시에 끝나', '얼마나 남았어', '몇 대 남았어', '작업 속도', '진행률']) {
      const [a] = askThree(q, v, 'ATPR_2656E'); show(`25 ${q}`, a);
      const head = a.split('\n')[0];
      ok(`25 양하 끝 · 선적 자료 없음 «${q}» — 첫 줄이 «선적 자료가 아직 없어요» 를 말한다`, head.includes('선적 자료가 아직 없어요') && !/^작업 다 끝|^다 끝났|전부 완료/.test(a), a);
      ok(`25 «${q}» 같은 말을 두 번 하지 않는다`, !a.includes('선적은 아직 자료가 없어 빼고 셌어요.'), a);
    }
  }
  {
    const hit = [];
    const walk = (o, f) => { if (Array.isArray(o)) o.forEach((x) => walk(x, f)); else if (o && typeof o === 'object') for (const [k, x] of Object.entries(o)) { if (['by', 'actual_by', 'completedBy', 'userName', 'reporter', 'worker'].includes(k)) hit.push(`${f}:${k}`); walk(x, f); } };
    for (const f of fs.readdirSync(path.join(ROOT, 'tools/fixtures')).filter((x) => x.startsWith('mireta577_'))) walk(J(f), f);
    ok('26 새 고정본에 사람 이름 열이 없다', !hit.length, [...new Set(hit)].join(' '));
  }
  console.log('■ 27~28 배정과 리스트가 5% 안쪽으로 다르면 배정');
  for (const [label, edit] of [['저장된 그대로', (v) => v], ['터미널 표 없음', (v) => { delete v.info.qcWork; delete v.info.termStat; return v; }]]) {
    const v = edit(J('mireta577_rzorr141e.json')); NOW = lastAt(v) + 60000;
    for (const q of ['몇 시에 끝나', '얼마나 남았어']) {
      const [a] = askThree(q, v, 'RZOR_R141E'); show(`27 ${label} ${q}`, a);
      ok(`27 RZOR R141E 배정 209 · 리스트 210 · 완료 209 (${label}) «${q}» — 다 끝났다`, !/1대 남|대 남았/.test(a) && /다 끝났어요|다 했어요/.test(a), a);
    }
  }
  {
    //  경계 — 선적 배정 271 은 리스트 284 가 5% 안(284 ≤ 284.55), 270 은 밖(284 > 283.5).
    const [a] = askThree('선적 몇 대 남았어', obwh('20:22:39', { plan: [219, 271], noQc: true }), KO);
    const [b] = askThree('선적 몇 대 남았어', obwh('20:22:39', { plan: [219, 270], noQc: true }), KO);
    ok('28 5% 안쪽이면 배정(271)', a.startsWith('선적 271대 중 73대 남았어요.'), a.split('\n')[0]);
    ok('28 5% 넘게 배정이 적으면 앱(284)', b.startsWith('선적 284대 중 86대 남았어요.'), b.split('\n')[0]);
  }
  console.log(`\n미르 남은 대수 연막검사(5.77-01) — ${n}항 중 ${bad}건 실패`);
  if (bad) process.exit(1);
  console.log('✓ 통과');
})().catch((e) => { console.error(e); process.exit(1); });
