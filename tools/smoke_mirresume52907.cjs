// 5.29-07 연막검사 — 미르 «언제 다시 작업이 시작되었지?» 를 STMJ 2675E 실자료(2026-11-28~29 양하 완료 278건 · 중단·재개 보고 없음)로 잰다.
//   실측 — 2026-11-29 05:17 검수사 질문에 미르가 빈 답·인사·도선 예보로 빠졌다. 검수사 05:25 «중단 보고 시작보고가 없었다 하더라도 작업한 내용은 알고 있을것입니다».
const fs = require('fs'); const path = require('path'); const { execSync } = require('child_process');
const ROOT = process.argv[2] || process.cwd();
const TMP = fs.mkdtempSync(path.join(fs.existsSync('/dev/shm/hometmp') ? '/dev/shm/hometmp' : require('os').tmpdir(), 'resume52907_'));
let n = 0, bad = 0;
const ok = (name, cond, detail = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${detail ? ' — ' + detail : ''}`); } };
global.window = global.window || { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, location: { href: '' }, __fbShipBayDict: {} };
global.localStorage = global.localStorage || { _m: {}, getItem(k) { return this._m[k] ?? null; }, setItem(k, v) { this._m[k] = String(v); }, removeItem(k) { delete this._m[k]; } };
global.document = global.document || { createElement: () => ({ style: {} }), addEventListener() {}, dispatchEvent() { return true; }, querySelector() { return null; }, documentElement: { style: {}, setAttribute() {} }, body: { style: {} } };
global.CustomEvent = global.CustomEvent || class { constructor(t, i) { this.type = t; this.detail = i && i.detail; } };
try { Object.defineProperty(global, 'navigator', { value: { userAgent: 'node', language: 'ko-KR' }, configurable: true }); } catch (e) { /* 있음 */ }
global.fetch = () => Promise.reject(new Error('연막: 네트워크 없음'));
const _cw = console.warn; console.warn = (...a) => { if (/베이사전|미르 학습/.test(String(a[0]))) return; _cw(...a); };
(async () => {
  try {
    const e = path.join(TMP, 'e.mjs'), o = path.join(TMP, 'b.cjs');
    fs.writeFileSync(e, `export { answerOneRaw, isWeakAnswer, resumeAskOf, workResumesOf } from "${ROOT}/src/mir.js";`);
    execSync(`npx esbuild "${e}" --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --loader:.png=dataurl --log-level=error --outfile="${o}"`, { cwd: ROOT, stdio: 'pipe' });
    const B = require(o);
    const V = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/resume52907_stmj.json'), 'utf8'));
    const NOW = Date.parse('2026-11-29T05:17:30+09:00');
    const hm = (ms) => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
    const ctx = (v) => ({ app: 'tally', smallTalkLast: true, modeChoice: 'both', inspector: '김성일', isChief: true, voyages: { STMJ_2675E: v }, voyageKey: 'STMJ_2675E', voyage: v, info: v.info, vsl: v.info.vsl, mode: 'discharge', containers: [], diagAlerts: [], _now: NOW, _trace: {} });
    for (const q of ['언제 다시 작업이 시작되었지?', '미르야 언제 다시 작업이 시작되었지?', '작업 재개 언제 했어', '언제 작업이 중단되었다가 다시 시작했어?', '몇 시에 다시 작업했어']) {
      const c = ctx(V); const a = String(B.answerOneRaw(q, c) || '');
      ok(`① «${q}» → 마지막 재개 4호기 04:01 · 3호기 04:02 · 멈춤 03:21·03:20`, /4호기 04:01/.test(a) && /3호기 04:02/.test(a) && /03:20/.test(a) && c._trace.via === 'resumeWhen', a);
      ok(`① «${q}» 강한 답(모델로 넘기지 않음)`, !B.isWeakAnswer(q, a, c._trace));
    }
    const a2 = String(B.answerOneRaw('언제 다시 작업이 시작되었지?', ctx(V)) || '');
    ok('② 그 앞 멈춤·재개 — 어제 15:39 → 02:06 · 어제 11:52 → 어제 13:00', /어제 15:39 멈춤 → 02:06 재개/.test(a2) && /어제 11:52 멈춤 → 어제 13:00 재개/.test(a2), a2);
    ok('② 보고 없음을 밝힌다', /중단·재개 보고는 없어 호기별 완료 기록으로/.test(a2), a2);
    // ③ 재개 보고가 있으면 그 시각
    const V3 = JSON.parse(JSON.stringify(V)); V3.reports = { 1795885200000: { type: 'work_status', action: 'discharge_resume', equip: '3호기', saidAt: Date.parse('2026-11-29T04:00:00+09:00'), ts: 1795885200000 } };
    const r3 = B.workResumesOf(V3, NOW);
    const g3 = r3.gaps.find((g) => g.equip === '3호기' && g.stopAt === Math.max(...Object.values(V.discharge.completed).filter((x) => x.equip === '3호기' && x.at < Date.parse('2026-11-29T03:30:00+09:00')).map((x) => x.at)));
    ok('③ 재개 보고(3호기 04:00)가 끊김 안에 있으면 그 시각을 재개로', g3 && g3.resumeAt === Date.parse('2026-11-29T04:00:00+09:00') && r3.fromReport, JSON.stringify(g3));
    // ④ 가로채지 않는 말
    for (const q of ['언제 재개해?', '작업 시작 언제 해', '미르야 언제부터 멈췄어', '얼마나 남았어', '다시 시작하면 몇 시에 끝나']) ok(`④ «${q}» 는 재개 물음 아님`, !B.resumeAskOf(q));
    // ⑤ 끊김 없는 배
    const V5 = { info: V.info, discharge: { completed: { A: { at: NOW - 30 * 60000, equip: '3호기' }, B: { at: NOW - 20 * 60000, equip: '3호기' } } } };
    const a5 = String(B.answerOneRaw('언제 다시 작업이 시작되었지?', ctx(V5)) || '');
    ok('⑤ 끊김 없음 → «끊긴 데 없이 이어서 일했어요»', /끊긴 데 없이/.test(a5), a5);
    // ⑥ 감사 상 — 호기 칸 빈 완료끼리 떨어져 있어도 가짜 끊김을 만들지 않는다
    const V6 = { info: V.info, discharge: { completed: {} } };
    for (let k = 0; k < 13; k++) V6.discharge.completed['E' + k] = { at: NOW - (60 - k * 5) * 60000, equip: '3호기' };
    V6.discharge.completed.X1 = { at: NOW - 50 * 60000, equip: '' }; V6.discharge.completed.X2 = { at: NOW - 10 * 60000, equip: '' };
    const a6 = String(B.answerOneRaw('언제 다시 작업이 시작되었지?', ctx(V6)) || '');
    ok('⑥ 빈 호기 완료 두 건(40분 떨어짐) → 가짜 재개 없음', /끊긴 데 없이/.test(a6), a6);
    // ⑦ 감사 중 2 — 앞날 물음은 받지 않는다
    for (const q of ['언제 재개되나요', '언제 다시 시작해요?', '몇 시에 재개해요', '언제 다시 작업하지?', '언제 재개할 수 있어', '2호기 언제 다시 돌아와?', '다시 일러줘', '다시 하나 물어볼게']) ok(`⑦ «${q}» 는 지난 재개 물음 아님`, !B.resumeAskOf(q));
    for (const q of ['다시 작업 시작한 시간', '야식 끝나고 언제 다시 시작했어', '3호기 언제 다시 시작했어?']) ok(`⑦ «${q}» 는 재개 물음`, B.resumeAskOf(q));
    // ⑧ 감사 중 3 — 질문에 호기가 있으면 그 호기만
    const V8 = { info: V.info, discharge: { completed: {} } }; const T0 = NOW - 120 * 60000;
    [0, 5, 10, 50, 55, 60, 65, 70, 75].forEach((m, k) => { V8.discharge.completed['A' + k] = { at: T0 + m * 60000, equip: '3호기' }; });
    [0, 5, 10, 15, 20, 25, 30, 60, 65].forEach((m, k) => { V8.discharge.completed['B' + k] = { at: T0 + (m + 40) * 60000, equip: '4호기' }; });
    const a8 = String(B.answerOneRaw('3호기 언제 다시 시작했어?', ctx(V8)) || '');
    ok('⑧ «3호기 언제 다시 시작했어?» → 3호기 재개만(4호기 없음)', /3호기/.test(a8) && !/4호기/.test(a8) && new RegExp(hm(T0 + 50 * 60000)).test(a8), a8);
  } catch (e) { bad += 1; console.log('  ✘ 실행 오류 — ' + (e && e.stack || e)); }
  console.log(`5.29-07 미르 재개 시각 연막검사 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})();
