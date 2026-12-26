// 5.70 연막검사 — RZOR 선적 중 자동 덱플랜의 순번 재료: 터미널 실적(termWork)이 없어도 완료 기록 시각과 실제 자리로 덱을 짐작한다 · 크레인 베이 22/14 가르기 · 같은 판에 든 가3~가7 배선.
//   고정본 tools/fixtures/rzor_seq570.json — RTDB 보관본 RZOR R137E~R142E 선적(완료 시각·실제 자리·예보 LO LO·마감텔리 자리). 실소스를 esbuild 로 묶어 돌린다.
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const ROOT = process.argv[2] || process.cwd();
const TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'rzorseq570_'));
let n = 0, bad = 0;
const ok = (name, cond, detail = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${detail ? ' — ' + detail : ''}`); } };
const src = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
fs.writeFileSync(path.join(TMP, 'e.mjs'), `export { rzorSeqSourceOf, rzorCraneBayOf, rzorLoadSequence, buildRzorLoadingDeckPlan } from "${ROOT}/src/rzorDeckPredict.js";
export { craneCnSet, buildPrintModel } from "${ROOT}/src/rzorPrintModel.js";
export { _foreLoloOf } from "${ROOT}/src/utils.js";\n`);
execSync(`npx esbuild "${TMP}/e.mjs" --bundle --platform=node --format=cjs --log-level=error --outfile="${TMP}/e.cjs"`, { cwd: ROOT, stdio: 'pipe' });
const M = require(path.join(TMP, 'e.cjs'));
const FX = JSON.parse(src('tools/fixtures/rzor_seq570.json'));
const voyOf = (k) => ({ info: { voy_l: FX[k].voy_l, forecast: FX[k].forecast }, loading: { completed: FX[k].completed, records: FX[k].records, bayWork: FX[k].bayWork } });
//  그 시각까지만 실은 상태로 되감는다 — 아직 안 실은 컨은 완료도 실제 자리도 없다
const rewind = (v, at) => {
  const completed = {}, records = {};
  for (const [cn, r] of Object.entries(v.loading.records)) { const { bay_actual, row_actual, tier_actual, ...rest } = r; records[cn] = (v.loading.completed[cn] || {}).at <= at ? r : rest; }
  for (const [cn, w] of Object.entries(v.loading.completed)) if (w.at <= at) completed[cn] = w;
  return { ...v, loading: { ...v.loading, completed, records } };
};
const planOf = (v) => {
  const s = M.rzorSeqSourceOf(v.loading), fl = M._foreLoloOf(v), craneBay = M.rzorCraneBayOf(v.loading, fl);
  return { s, craneBay, plan: M.buildRzorLoadingDeckPlan({ containers: Object.values(v.loading.records), termWork: s.map, craneBay, bayWork: v.loading.bayWork, foreLolo: fl.n, foreLoloFull: fl.full, voy: v.info.voy_l }) };
};
const seats = (plan) => { const m = {}; for (const d of plan.decks) for (const s of d.slots) if (!s.empty) m[s.cn] = `${d.deck}-${s.line}-${s.col}`; return m; };

console.log('■ ① 순번 재료 rzorSeqSourceOf — 실패 갈래');
{
  const R = (b, r, t) => ({ bay_actual: b, row_actual: r, tier_actual: t });
  const sec = {
    termWork: { AAAU1: { at: 100, pos: '220186' }, BBBU2: { pos: '020186' } },
    completed: { AAAU1: { at: 999 }, BBBU2: { at: 200 }, CCCU3: { at: 300 }, DDDU4: { at: 400 }, EEEU5: { at: 500, flag: 'missing' }, FFFU6: { by: 'x' }, GGGU7: { at: 700 }, HHHU8: { at: 800 } },
    records: { AAAU1: R('2', '07', '92'), BBBU2: R('2', '7', '92'), CCCU3: R('22', '05', '86'), DDDU4: {}, EEEU5: R('2', '01', '82'), GGGU7: R('__TEMP', '01', '82'), HHHU8: R('14', '', '82'), ZZZU9: R('22', '01', '82') },
  };
  const { map, from } = M.rzorSeqSourceOf(sec);
  ok('termWork 에 시각이 있으면 그것(완료 기록·실제 자리보다 먼저)', map.AAAU1 && map.AAAU1.at === 100 && map.AAAU1.pos === '220186');
  ok('termWork 에 시각이 없는 예약 행은 쓰지 않고 완료 기록으로 간다 · 한 자리 베이·열은 두 자리로 «020792»', map.BBBU2 && map.BBBU2.at === 200 && map.BBBU2.pos === '020792', JSON.stringify(map.BBBU2));
  ok('완료 시각 + 실제 자리 «220586»', map.CCCU3 && map.CCCU3.at === 300 && map.CCCU3.pos === '220586');
  ok('실제 자리가 없으면 시각만 넣는다', map.DDDU4 && map.DDDU4.at === 400 && !map.DDDU4.pos);
  ok('누락 표식(flag missing)은 실은 컨이 아니다 · 시각 없는 완료 · 완료 안 된 컨은 뺀다', !map.EEEU5 && !map.FFFU6 && !map.ZZZU9);
  ok('임시 자리(__)·반쪽 자리는 자리로 읽지 않는다(시각만)', map.GGGU7 && !map.GGGU7.pos && map.HHHU8 && !map.HHHU8.pos);
  ok('재료 출처 from — 섞임 mixed · 터미널만 termWork · 완료만 completed · 없음 빈 글자', from === 'mixed' && M.rzorSeqSourceOf({ termWork: sec.termWork }).from === 'termWork' && M.rzorSeqSourceOf(voyOf('RZOR_R137E').loading).from === 'completed' && M.rzorSeqSourceOf({}).from === '');
  ok('구역이 없어도 안 깨진다', [undefined, null, {}, { completed: null }].every((x) => Object.keys(M.rzorSeqSourceOf(x).map).length === 0));
  ok('원본을 바꾸지 않는다', sec.termWork.BBBU2.at === undefined && Object.keys(sec.termWork).length === 2);
}

console.log('■ ② 크레인 베이 rzorCraneBayOf — 실패 갈래');
{
  const mk = (rows) => ({ completed: Object.fromEntries(rows.map(([cn], i) => [cn, { at: i + 1 }])), records: Object.fromEntries(rows.map(([cn, b, fe]) => [cn, { cn, fe, bay_actual: b, row_actual: '01', tier_actual: '82' }])) });
  const E = { n: 45, full: 0 }, F = { n: 45, full: 45 }, X = { n: 45, full: 10 };
  const C = M.rzorCraneBayOf;
  ok('실은 컨이 없으면 22', C({}, E) === '22' && C(null, null) === '22');
  ok('22번에 실은 컨이 있으면 22(14번이 모두 엠티여도)', C(mk([['A', '14', 'E'], ['B', '22', 'E']]), E) === '22');
  ok('14번이 모두 엠티 + 예보 풀 0대 → 14', C(mk([['A', '14', 'E'], ['B', '2', 'F']]), E) === '14');
  ok('14번에 풀이 한 대라도 있으면 22', C(mk([['A', '14', 'E'], ['B', '14', 'F']]), E) === '22');
  ok('예보가 전부 풀이면 14번이 모두 풀일 때 14 · 엠티면 22', C(mk([['A', '14', 'F']]), F) === '14' && C(mk([['A', '14', 'E']]), F) === '22');
  ok('예보에 풀·엠티가 섞였거나 예보가 없으면 가를 근거가 없어 22', C(mk([['A', '14', 'E']]), X) === '22' && C(mk([['A', '14', 'E']]), { n: 0, full: 0 }) === '22' && C(mk([['A', '14', 'E']]), undefined) === '22');
  ok('풀·엠티를 모르는 컨이 있으면 22', C(mk([['A', '14', '']]), E) === '22');
  ok('항차의 예보 통째(info.forecast)를 줘도 같은 답', C(mk([['A', '14', 'E']]), { mode: 'loading', lolo: { n: 45, full: 0, empty: 45 } }) === '14');
}

console.log('■ ③ 실데이터 여섯 항차 — 놓인 대수 · 크레인 베이 · 덱');
const WANT = { RZOR_R137E: ['22', 192, 47], RZOR_R138E: ['14', 194, 32], RZOR_R139E: ['22', 218, 67], RZOR_R140E: ['14', 188, 39], RZOR_R141E: ['22', 188, 39], RZOR_R142E: ['22', 219, 67] };
for (const [k, [bay, nAll, nCr]] of Object.entries(WANT)) {
  const v = voyOf(k); const { s, craneBay, plan } = planOf(v); const at = seats(plan);
  const crane = [...M.craneCnSet(s.map, craneBay)];
  //  크레인 67대 항차(R139·R142)는 D덱 넘침 길이 다 차서 마지막 1대가 C덱에 선다 — 칸 규칙(rzorDeckRules) 몫이라 이 판에서 고치지 않는다(지시서 4절). 그보다 많이 새면 잡는다.
  const outD = crane.filter((cn) => (at[cn] || '')[0] !== 'D').length;
  ok(`${k} — 완료 ${nAll}대가 모두 자리를 받는다(종전 0대) · 크레인 베이 ${bay} · 그 베이 ${nCr}대가 D덱(밖 ${outD}대)`, craneBay === bay && plan.seqN === nAll && plan.total === nAll && plan.unplaced.length === 0 && crane.length === nCr && outD <= (nCr > 60 ? 1 : 0), `${craneBay} ${plan.seqN}/${plan.total} 크레인 ${crane.length}`);
  const cns = Object.keys(at).filter((cn) => FX[k].real[cn]);
  const deck = cns.filter((cn) => at[cn][0] === FX[k].real[cn][0]).length, seat = cns.filter((cn) => at[cn] === FX[k].real[cn]).length;
  console.log(`    · ${k} ${FX[k].voy_l} 마감텔리와 견줌 — 덱 ${deck}/${cns.length}(${Math.round(deck / cns.length * 100)}%) · 칸 ${seat}/${cns.length}(${Math.round(seat / cns.length * 100)}%)`);
  const old = M.buildRzorLoadingDeckPlan({ containers: Object.values(v.loading.records), termWork: {}, bayWork: v.loading.bayWork, voy: '' });
  if (old.total !== 0) ok(`${k} — 재료가 없으면 0대`, false);
  //  싣는 중 되감기 — 크레인이 시작한 뒤로는 끝까지 같은 베이여야 한다(중간에 바뀌면 그림이 통째로 움직인다)
  const ts = [...new Set(Object.values(v.loading.completed).map((w) => w.at))].sort((a, b) => a - b);
  const firstCr = Math.min(...crane.map((cn) => s.map[cn].at));
  const wrong = ts.filter((t) => { const b = planOf(rewind(v, t)); return b.craneBay !== (t >= firstCr ? bay : '22') || b.plan.total !== Object.values(v.loading.completed).filter((w) => w.at <= t).length; });
  ok(`${k} — ${ts.length}걸음 되감기 내내 실은 만큼 놓이고 크레인 베이가 흔들리지 않는다`, wrong.length === 0, `어긋난 걸음 ${wrong.length}`);
}
{
  const v = voyOf('RZOR_R140E'); const { s, craneBay, plan } = planOf(v);
  const pm = M.buildPrintModel({ plan, containers: Object.values(v.loading.records), termWork: s.map, craneBay, mode: 'loading' });
  const d = pm.pages.find((p) => p.deck === 'D');
  ok('R140E — 그림의 LOLO 구역이 14번 크레인 39대를 센다(같은 재료·같은 베이)', d.zone && d.zone.count >= 39 && [...M.craneCnSet(s.map, craneBay)].every((cn) => d.cells.some((c) => c.cn === cn && c.lolo)), d.zone && String(d.zone.count));
  ok('craneCnSet — 베이를 안 주면 종전대로 22', M.craneCnSet({ a: { pos: '220101' }, b: { pos: '140101' } }).size === 1);
}

{
  //  예측 칸에서 [이 칸에 선적]을 누르면 완료 시각이 누른 때로 바뀐다(사람 기록이 터미널 기록을 덮는다 — 3.60-09). 순번까지 바뀌면 나머지 예측이 통째로 밀린다.
  const v = voyOf('RZOR_R142E'); const { plan } = planOf(v); const at = seats(plan);
  v.loading.termSeen = Object.fromEntries(Object.entries(v.loading.completed).map(([cn, w]) => [cn, { at: w.at }]));
  let moved = 0;
  for (const cn of Object.keys(at).filter((_, i) => i % 7 === 0)) {
    const w = { ...v, loading: { ...v.loading, completed: { ...v.loading.completed, [cn]: { by: '검수원A', at: 1798099999999, equip: '3호기' } } } };
    const fl = M._foreLoloOf(w), s = M.rzorSeqSourceOf(w.loading);
    const p2 = seats(M.buildRzorLoadingDeckPlan({ containers: Object.values(w.loading.records), termWork: s.map, craneBay: '22', bayWork: w.loading.bayWork, foreLolo: fl.n, assign: { [at[cn]]: { cn } } }));
    if (Object.keys(at).some((c) => p2[c] !== at[c])) moved += 1;
  }
  ok('사람이 예측 칸을 확정해 완료 시각이 바뀌어도 나머지 예측은 안 움직인다(터미널이 본 시각 termSeen 을 순번으로)', moved === 0, `움직인 경우 ${moved}`);
}

{
  //  글의 크레인 대수(craneSeqN)와 «갠트리 N van» 단추(그림의 LOLO 구역 대수)가 싣는 내내 같은가. D덱 길이 다 차 C덱에 선 크레인 컨만큼만 다를 수 있다.
  for (const k of Object.keys(WANT)) {
    const v0 = voyOf(k); const ts = [...new Set(Object.values(v0.loading.completed).map((w) => w.at))].sort((a, b) => a - b); let diff = 0, off = 0;
    for (const t of ts) {
      const v = rewind(v0, t); const { s, craneBay, plan } = planOf(v); const at = seats(plan);
      const pg = M.buildPrintModel({ plan, containers: Object.values(v.loading.records), termWork: s.map, craneBay, mode: 'loading', forScreen: true }).pages.find((p) => p.deck === 'D');
      const out = [...M.craneCnSet(s.map, craneBay)].filter((cn) => at[cn][0] !== 'D').length;
      if ((pg.zone ? pg.zone.count : 0) !== plan.craneSeqN - out) diff += 1; else if (out) off += 1;
    }
    ok(`${k} — 되감기 ${ts.length}걸음 내내 글의 크레인 대수 = 갠트리 단추 대수(C덱에 선 1대만 빼고 · 그런 걸음 ${off})`, diff === 0, `다른 걸음 ${diff}`);
  }
}

console.log('■ ④ 부르는 곳 — 한 벌');
{
  const vp = src('src/pages/VoyagePage.jsx'), ph = src('src/components/PrintHubModal.jsx'), dv = src('src/components/DeckPlanView.jsx'), pp = src('src/components/PrintableDeckPlan.jsx'), pd = src('src/rzorDeckPredict.js');
  ok('VoyagePage·PrintHubModal 이 선적에서 rzorSeqSourceOf·rzorCraneBayOf 를 쓴다', [vp, ph].every((t) => /rzorSeqSourceOf\(/.test(t) && /rzorCraneBayOf\(/.test(t)));
  ok('선적 그림에 터미널 실적을 바로 넘기는 자리가 없다(양하는 종전대로)', [vp, ph].every((t) => (t.match(/buildRzorLoadingDeckPlan\(\{[\s\S]{0,400}?\}\)/g) || []).every((x) => !/termWork: sec\.termWork/.test(x))) && [vp, ph].every((t) => /termWork=\{_rzorSrc\.map\} craneBay=\{_rzorSrc\.craneBay\}/.test(t)));
  ok('그림 두 곳(화면·출력)이 크레인 베이를 그대로 내린다', [dv, pp].every((t) => /buildPrintModel\(\{[^\n]*termWork, craneBay,/.test(t)));
  ok('예측 함수 안에 베이 22 를 바로 견주는 줄이 없다', !/s\.bay === RZOR_CRANE_BAY/.test(pd) && !/bayWork\[RZOR_CRANE_BAY\]/.test(pd));
  ok('수집기 쪽 잠금(TERM_FETCH)은 이 저장소 일이 아니다 — 앱에서 새로 쓰는 DB 자리 없음', !/fbSet|update\(|set\(ref/.test(pd));
}

console.log('■ ⑤ 글·모양');
{
  const dv = src('src/components/DeckPlanView.jsx'), pp = src('src/components/PrintableDeckPlan.jsx'), help = src('src/data/helpData.js');
  ok('안내 글 — 실은 순서 · 덱은 열에 여덟쯤 · 0대면 «아직 실은 기록이 없습니다»', /실은 순서로 덱을 짐작했습니다/.test(dv) && /덱은 열에 여덟쯤 맞고 칸은 맞지 않을 수 있습니다\. 마감 플랜이 오면 그 자리로 바뀝니다\./.test(dv) && /아직 실은 기록이 없습니다/.test(dv) && !/자리를 예측했습니다/.test(dv));
  const hex = (pp.match(/\.dp-pred text \{ fill: (#[0-9a-f]{6}); \}/i) || [])[1] || '#ffffff';
  const lum = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
  const cr = 1.05 / (lum + 0.05);
  ok(`예측 칸 글자 ${hex} — 흰 바탕 대비 ${cr.toFixed(2)}(4.5 이상)이고 검정보다 흐리다 · 점선 테두리 그대로`, cr >= 4.5 && cr < 7 && /\.dp-cell\.predscr \{ stroke: #b45309; stroke-dasharray: 3 2; \}/.test(pp));
  const L = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
  const dk = (pp.match(/\.dp-pred-fill text \{ fill: (#[0-9a-f]{6}); \}/i) || [])[1] || '#ffffff';
  const fills = [...src('src/components/PrintableCargoPlanV2.jsx').matchAll(/^  '(DG|RF|FR|OT|TK)': '(#[0-9a-f]{6})'/gm)].map((m) => [m[1], (L(m[2]) + 0.05) / (L(dk) + 0.05)]);
  ok(`색 칸 위 예측 글자 ${dk} — ${fills.map(([k, v]) => `${k} ${v.toFixed(2)}`).join(' · ')}(모두 4.5 이상) · 그 칸에만 건다`, fills.length === 5 && fills.every(([, v]) => v >= 4.5) && /c\.pred && c\.fill \? 'dp-pred-fill'/.test(pp));
  ok('안내 글의 크레인 대수는 실은 대수(craneSeqN) — 예보 대수(craneN)를 화면에 쓰지 않는다', /크레인 \$\{plan\.craneSeqN \|\| 0\}대/.test(dv) && !/plan\.craneN/.test(dv));
  ok('도움말 — «예측 칸을 누르면 그 자리에 선적된다» 옛 글이 없고 [이 칸에 선적] 을 적는다', !/예측 칸을 누르면 그 자리에 선적된다/.test(help) && /\[이 칸에 선적\]/.test(help));
}

console.log('■ ⑥ 같은 판의 가3~가7');
{
  const ask = src('src/components/CraneAskHost.jsx'), vp = src('src/pages/VoyagePage.jsx'), wc = src('src/components/WorkClosingChecklist.jsx'), cd = src('src/pages/ChiefDashboard.jsx'), ai = src('src/components/AiCostPanel.jsx');
  ok('가3 — 호기 물음 두 단추가 같은 크기', /data-crane-ask-yes="1" className="py-4 [^"]*text-base/.test(ask) && /data-crane-ask-no="1" className="py-4 [^"]*text-base/.test(ask));
  ok('가4 — 맞교환 뒤 앱 띠 알림', /setLastSwapFix\(\{ id, a: a\.cn, b: c2\.cn \}\);[\s\S]{0,400}new CustomEvent\('writeNotice'/.test(vp));
  ok('가5 — 기준온도 없음과 안 잰 것을 함께 적는 갈래가 한쪽 갈래보다 앞', wc.indexOf('rfSum.nNoBase && rfSum.nUnverified ?') > 0 && wc.indexOf('rfSum.nNoBase && rfSum.nUnverified ?') < wc.indexOf(': rfSum.nNoBase ? `'));
  ok('가6 — «시작 전» 은 평택분·시프팅 작업 완료(workDone)가 모두 0일 때만', /const _doneN = computeStats\(v\.discharge, 'discharge', _shiftSet, v\.keepOnboard\)\.workDone\s*\+ computeStats\(v\.loading, 'loading', _shiftSet\)\.workDone;/.test(cd));
  const f = new Function('return (' + cd.match(/export (function chiefProgressLabelOf[\s\S]*?\n\})/)[1] + ')')();
  ok('가6 — 0대 «시작 전» · 1대 «검수 진행 중» · 한 방향 완료 표시면 «검수 진행 중»', f({ doneN: 0 }) === '시작 전' && f({ doneN: 1 }) === '검수 진행 중' && f({ doneN: 0, dDone: true }) === '검수 진행 중');
  fs.writeFileSync(path.join(TMP, 'a.mjs'), `export { consoleCardsOf } from "${ROOT}/src/components/AiCostPanel.jsx";\n`);
  execSync(`npx esbuild "${TMP}/a.mjs" --bundle --platform=node --format=cjs --jsx=automatic --loader:.png=dataurl --log-level=error --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js --outfile="${TMP}/a.cjs"`, { cwd: ROOT, stdio: 'pipe' });
  global.window = global.window || { addEventListener() {}, dispatchEvent() {}, location: { href: '' } }; global.localStorage = global.localStorage || { getItem: () => null, setItem() {}, removeItem() {} };
  global.document = global.document || { addEventListener() {}, createElement: () => ({ style: {} }), documentElement: { style: {}, setAttribute() {} }, body: { style: {} } };
  const { consoleCardsOf } = require(path.join(TMP, 'a.cjs')); const K = (t) => Date.parse(`${t}+09:00`), con = (t) => ({ at: K(t), credit: 22.6, monthSpend: 1, monthLimit: 100 });
  const c1 = consoleCardsOf(con('2026-12-20T10:00:00'), K('2026-12-24T10:00:00'), -26, '2026-11-28');
  ok('가7 — 만료일 뒤에 새로 적은 값은 흐리지 않고 만료 안내도 없다', c1.expired === false && c1.creditDim === false && c1.expireNote === '' && c1.credit === 22.6);
  const c2 = consoleCardsOf(con('2026-11-28T23:59:00'), K('2026-11-29T10:00:00'), -1, '2026-11-28'), c3 = consoleCardsOf(con('2026-11-29T00:00:00'), K('2026-11-29T10:00:00'), -1, '2026-11-28');
  ok('가7 — 만료일 당일까지 적은 값은 흐리고 안내 · 다음 날 0시부터는 새 값', c2.creditDim && /만료일 11-28이 지났습니다/.test(c2.expireNote) && !c3.creditDim && !c3.expireNote);
  //  «틀린 숫자» 판(2026-12-25): 적은 값이 없을 때(읽는 중 포함) 만료라고 말하던 것을 고쳤다 — 기대값을 뒤집는다.
  ok('가7 — 적은 값이 없으면 만료 안내를 하지 않는다', consoleCardsOf(null, K('2026-12-24T10:00:00'), -26, '2026-11-28').expired === false);
  ok('가7 — 지난달 값은 이번 달 숫자로 보이지 않는다(consoleCardsOf 한 벌)', /export function consoleCardsOf\(/.test(ai) && /const cc = consoleCardsOf\(con\);/.test(ai) && !/5\.68 — 가/.test(ai + cd + wc + ask + vp));
}
console.log(`RZOR 순번 재료(5.70) 연막검사: ${n - bad}/${n} 통과`);
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { console.warn('임시 폴더 지우기 실패', e.message); }
process.exit(bad ? 1 : 0);
