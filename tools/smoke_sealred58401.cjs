// 5.84-01 연막 — 신고 실에서 글자가 빠진 컨은 온전한 번호를 보이고 빠진 글자만 적색, 실오류로 한 번만 센다. 사용법: node tools/smoke_sealred58401.cjs
const path = require('path'), fs = require('fs'), os = require('os');
process.env.TZ = 'Asia/Seoul';
const ROOT = path.resolve(__dirname, '..');
const out = path.join(os.tmpdir(), 'smoke_sealred58401_' + process.pid + '.cjs');
require(path.join(ROOT, 'node_modules/esbuild')).buildSync({ entryPoints: [path.join(__dirname, 'smoke_sealred58401.jsx')], bundle: true, platform: 'node', format: 'cjs', outfile: out, jsx: 'automatic',
  loader: { '.js': 'jsx', '.png': 'dataurl', '.json': 'json', '.css': 'empty', '.webp': 'dataurl', '.svg': 'dataurl', '.jpg': 'dataurl' }, logLevel: 'error', define: { 'import.meta.env': '{}' } });
const mem = { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
global.window = global.window || { addEventListener() {}, removeEventListener() {}, localStorage: mem, location: { href: 'http://x/', search: '' }, matchMedia: () => ({ matches: false, addEventListener() {} }) };
global.localStorage = mem;
const _err = console.error; console.error = (...a) => { if (!/useLayoutEffect/.test(String(a[0]))) _err(...a); };
const T = require(out); fs.unlinkSync(out);
const U = T.U;
let pass = 0, fail = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); c ? pass++ : fail++; };
const CUS = 'Excel_20261220101010.xls', CAR = 'MCAT DISCHARGING LIST.xlsx';
const row = (cn, sl, extra = {}) => ({ cn, sl, sl_src: CUS, op: 'MSK', fe: 'F', _mode: 'discharge', ...extra });
const text = (s) => s.replace(/<[^>]+>/g, '');
const reds = (s) => [...s.matchAll(/<b[^>]*data-seal-miss[^>]*>([^<]*)<\/b>/g)].map((m) => m[1]);

console.log('① 끝자리 빠짐 — 세관 MLPH046475 ↔ 선사 PH0464757 (ML 떼고 견줌)');
const a = row('MCAU6083244', 'MLPH046475', { sl_conflict: [{ sl: 'MLPH046475', src: CUS }, { sl: 'PH0464757', src: CAR }] });
let k = U.sealCheckOf(a);
ok(k.error && k.trunc && k.mark && k.mark.full === 'MLPH0464757' && k.mark.full.slice(k.mark.s, k.mark.e) === '7', `실오류 · 온전한 번호 ${k.mark && k.mark.full} · 적색 끝 7`);
for (const [n, s] of [['실번호 아래 줄', T.line(a)], ['실번호 한 칸', T.no(a)]]) {
  ok(text(s).includes('MLPH0464757') && reds(s).includes('7') && /신고에 빠짐/.test(text(s)), `${n} — 온전한 번호 · 적색 7 · «신고에 빠짐»`);
  ok(/seal-miss/.test(s), `${n} — 굵게·밑줄 모양(seal-miss)`);
}
console.log('② 앞자리 0 빠짐 — 세관 21816 ↔ 선사 021816');
const z = row('TEST1234567', '21816', { sl_conflict: [{ sl: '021816', src: CAR }] });
k = U.sealCheckOf(z);
ok(k.error && k.mark && k.mark.full === '021816' && k.mark.s === 0 && k.mark.e === 1, '앞의 0 이 적색');
ok(reds(T.no(z)).join() === '0', '화면에 적색 0');
console.log('③ 선사 실 없음 — 여섯 자리 신고');
const s6 = row('MRKU0498840', 'MLPH049884');
k = U.sealCheckOf(s6);
ok(k.error && k.short && k.unknown && k.actual === '' && k.from === 'MLPH049884', '실오류 · 실물 칸 빈칸 · 숫자를 짓지 않음');
ok(/끝자리 확인/.test(text(T.line(s6))) && /끝자리 확인/.test(text(T.no(s6))) && !reds(T.no(s6)).join(''), '«끝자리 확인» · 적색 숫자 없음');
ok(U.isSealError(row('A', 'PH046475')) && U.isSealError(row('A', 'ID103107', { op: 'MAE' })) && U.isSealError(row('A', 'MLPH049884', { op: '' })), '머스크 PH6·ID6 · 선사 칸 없는 MLPH6');
ok(!U.isSealError(row('A', 'PH046475', { op: 'SKR' })) && !U.isSealError(row('A', 'ID103107', { op: '' })), '머스크 아닌 PH6·ID6 은 판정 안 함');
ok(!U.isSealError({ cn: 'A', sl: '046475', sl_src: CUS, op: 'MSK' }), '숫자만 여섯 자리는 판정 안 함');
for (const v of ['PH0464757', 'ID1031071', 'MLPH0498840', 'MLKR1234567', 'MLVN1234567']) ok(!U.isSealError(row('A', v)), `${v} 정상`);
ok(!U.isSealError(row('A', 'MLPH0464757', { sl_conflict: [{ sl: 'PH046475', src: CAR }] })), '세관이 일곱 자리면 선사 여섯 자리는 다른 자료 실일 뿐');
console.log('④ 검수원 기록');
const ed = (to, extra = {}) => row('MRKU0498840', to, { sl_orig: 'MLPH049884', sl_history: [{ from: 'MLPH049884', to, at: 1 }], ...extra });
k = U.sealCheckOf(ed('MLPH0498840'));
ok(k.error && k.from === 'MLPH049884' && k.actual === 'MLPH0498840' && k.mark && reds(T.no(ed('MLPH0498840'))).join() === '0', '일곱 자리를 적으면 실오류(신고 → 실물) · 적색 0');
ok(!U.isSealError(ed('MLPH049884')) && !U.isSealError(ed('PH049884')), '여섯 자리가 맞다고 확인하면 실오류 아님');
const fixed = ed('MLPH0498840', { sl_conflict: [{ sl: 'MLPH049884', src: CUS }, { sl: 'MLPH0498840', src: 'Excel_20261222101010.xls' }] });
ok(!U.isSealError(fixed), '신고가 일곱 자리로 고쳐져 오면 풀림');
console.log('⑤ ML 만 다른 값은 같은 실 · 완전히 다른 번호');
ok(U.sealSameLoose('MLPH0464668', 'PH0464668') && !U.sealSameLoose('MLPH0464668', 'PH0464669') && !U.sealSameLoose('MLKR1234567', 'MLPH1234567') && !U.sealSameLoose('MLVN1234567', 'PH1234567'), 'sealSameLoose');
ok(!U.isSealError(row('A', 'MLPH0464668', { sl_orig: 'MLPH0464668', sl_history: [{ to: 'PH0464668' }] })) && !U.isSealError({ ...row('A', 'PH0464668'), sl_orig: 'MLPH0464668', sl_history: [{}] }), '검수원이 PH 로 적어도 실오류 아님');
ok(U.sealConflictOf(row('A', 'MLPH0464668', { sl_conflict: [{ sl: 'MLPH0464668', src: CUS }, { sl: 'PH0464668', src: CAR }] })).length === 1, '불일치 배지 없음');
ok(T.sealIssuesOf([row('A', 'MLPH0464668', { sl_conflict: [{ sl: 'MLPH0464668', src: CUS }, { sl: 'PH0464668', src: CAR }] })]).confs.length === 0, '미르 점검도 불일치 아님');
const d = row('MRSU4888010', 'ID1031071', { sl_conflict: [{ sl: 'ID1031071', src: CUS }, { sl: 'ID1031042', src: CAR }] });
ok(!U.isSealError(d) && !U.sealCheckOf(d).mark && /ID1031042/.test(text(T.line(d))) && /ID1031071/.test(text(T.line(d)) + T.no(d)), '실오류 아님 · 둘 다 보임');
console.log('⑥ 두 번 안 셈 — 예상 실오류에서 빠지고 실오류 한 번');
const recs = {};
for (let i = 0; i < 30; i++) { const cn = 'GOOD' + String(1000000 + i * 37); recs[cn] = row(cn, 'MLPH09' + String(10000 + i * 7)); }
recs.MRKU0498840 = s6; recs.MCAU6083244 = a;
const cs = Object.values(recs);
ok(!U.sealFormatAnomalies(recs).some((x) => x.cn === 'MRKU0498840' || x.cn === 'MCAU6083244'), '예상 실오류에 없음');
const al = T.runDiagnostics({ ediContainers: {}, listRecords: recs, xrayList: {}, mode: 'discharge', carrier: 'MSK' });
const se = al.find((x) => x.code === 'seal_error'), sf = al.find((x) => x.code === 'seal_format');
ok(se && se.count === 2 && !sf, `주의 박스 — 실오류 ${se && se.count}건 · 예상 ${sf ? sf.count : 0}건`);
const is = T.sealIssuesOf(cs);
ok(is.errs.length === 2, '미르 실오류 2');
const ans = T.generateSealAuditAnswer(cs, '양하', recs);
ok((ans.match(/MRKU0498840/g) || []).length === 1 && (ans.match(/MCAU6083244/g) || []).length === 1 && !/예상 실오류/.test(ans), '점검 답에 한 번씩');
ok(/MLPH0464757/.test(ans) && /빠진 숫자 7/.test(ans) && /끝자리 확인/.test(ans), '미르 글 — 온전한 번호 · 빠진 숫자 · 끝자리 확인');
console.log('⑦ 새 작업 화면');
const w = T.card({ c: a, side: '', cn: a.cn, pos: '01-02-82', marks: [], sealText: '실 MLPH046475', sealMark: a });
ok(reds(w).includes('7') && text(w).includes('MLPH0464757'), '카드에 적색 7');
const wl = (c) => { const q = U.sealCheckOf(c); return (T.warnsOf({ cards: [{ seal: { error: q.error, trunc: q.trunc, zero: q.zero, short: q.short, unknown: q.unknown, big: q.big } }], mode: 'discharge' }) || []); };
ok(/끝자리 확인/.test(JSON.stringify(wl(s6))) && /빠짐/.test(JSON.stringify(wl(a))), '경고 줄');
console.log('⑧ 돌려보냄 1 — 미르 양하신고·인수인계·작업 분석·브리핑·지금 차례');
const vrecs = { MRKU0498840: { ...s6 }, MCAU6083244: { ...a } };
const edi = {}; Object.keys(vrecs).forEach((cn, i) => { edi[cn] = { cn, bay: '02', row: '0' + (i + 1), tier: '82', iso: '45G1', fe: 'F', pol: 'CNSHA', pod: 'KRPTK' }; });
const V = { info: { vsl: 'MCAT', voy: '650N' }, discharge: { records: vrecs, ediContainers: edi }, loading: {} };
const askOf = (v) => (q) => { const flat = Object.keys(v.discharge.records).map((cn) => ({ ...edi[cn], ...v.discharge.records[cn], cn, _mode: 'discharge', _src: 'both', voyageKey: 'MCAT_650N' }));
  T._mirThreadReset(); return String(T.answerOneRaw(q, { app: 'tally', voyageKey: 'MCAT_650N', voyage: v, info: v.info, mode: 'discharge', containers: flat, flat, voyages: { MCAT_650N: v }, inspector: '연막', smallTalkLast: true, modeChoice: 'both', accepted: true, _now: Date.now() }) || ''); };
const q = askOf(V);
for (const w2 of ['양하신고', '인수인계']) { const t = q(w2); ok(!/리씰/.test(t) && /실오류 2건/.test(t) && /MLPH0464757/.test(t) && /끝자리 확인/.test(t), `${w2} — 리씰 아님 · 실오류 2건`); if (fail) console.log(t); }
const an = q('작업 분석해줘'); ok(/실오류 2건\(/.test(an), '작업 분석이 실오류 2건을 말함');
const br = q('브리핑'); ok(/신고에서 빠짐\) 2건/.test(br) && !/현장 수정/.test(br), '브리핑 — 현장 수정이라 하지 않음');
const ev = { ...ed('ID1031071'), sl_conflict: undefined }; ok(U.sealErrKind(U.sealCheckOf(ev)) === 'field' && U.sealErrKind(U.sealCheckOf(ed('MLPH0498840'))) === 'decl', '다른 번호로 바꾼 것만 리씰(현장 수정)');
const sc = T.sayCard({ main: a }, 0, ''); ok(/MLPH0464757/.test(sc) && /실오류/.test(sc), '지금 차례 읽기 — 온전한 번호와 실오류');
console.log('⑨ 작은 지적');
const w7 = ed('MLPH0498840'), q7 = U.sealCheckOf(w7);
ok(!/끝자리/.test(JSON.stringify(T.warnsOf({ cards: [{ seal: { error: q7.error, short: q7.short, unknown: q7.unknown, big: q7.big } }], mode: 'discharge' }))) && !/data-seal-short/.test(T.line(ed('ID1031071'))), '일곱 자리를 적은 뒤에는 «끝자리 확인» 이라 하지 않음');
const ph = ed('PH0498840'); ok(U.sealCheckOf(ph).mark.full === 'PH0498840' && reds(T.no(ph)).join() === '0', '검수원이 PH 로 적으면 적은 그대로');
ok(U.isSealError(row('A', 'PH046475', { op: 'MAEU' })), '선사 MAEU 도 머스크');
ok(T.hasSealMark(a) && !T.hasSealMark(d), '줄 자름은 표시 있는 컨만 품');
const two = U.sealOthersOf(d); ok(two && two.customs === 'ID1031071' && two.others.length === 1 && two.others[0].v === 'ID1031042', '완전히 다른 실 — 둘 다');
ok(!U.sealOthersOf(row('A', 'MLPH0464668', { sl_conflict: [{ sl: 'PH0464668', src: CAR }, { sl: '0464668', src: CAR }] })), 'ML·알파벳만 다르면 한 번만');
const tw = T.card({ c: d, side: '', cn: d.cn, pos: '01-02-82', marks: [], sealText: '실 ID1031071', sealTwo: two });
ok(/ID1031071 세관/.test(text(tw)) && /ID1031042 선사/.test(text(tw)), '새 작업 카드에 둘 다 · 출처');
console.log('⑩ 돌려보냄 2 — 알파벳만 빠진 짝 · 해결 방법 · 두 줄 높이');
const al2 = row('TMPZ1234567', '02273964', { sl_conflict: [{ sl: '02273964', src: CUS }, { sl: 'ES02273964', src: CAR }] });
ok(/ES02273964/.test(text(T.line(al2, true))) && !/ES02273964/.test(text(T.line(al2))) && !U.sealOthersOf(al2), '목록·상세는 ES 짝을 보이고 작은 카드는 안 보임');
const rem = (c) => T.generateSealRemedyAnswer(T.sealProblemListOf([c]), '양하');
let rm1; try { const tx = rem(ed('ID1031071')); rm1 = tx; } catch (e) { rm1 = String(e); }
ok(/신고 정정만 남/.test(rm1) && !/맞는 번호를 넣고/.test(rm1), '검수원이 고친 컨 — «신고 정정만 남음»');
(async () => {
  let pw = null;
  for (const p of [path.join(ROOT, 'node_modules/playwright'), 'playwright', '/opt/node-tools/node_modules/playwright', '/opt/npm-tools/node_modules/playwright']) { try { pw = require(p); break; } catch (e) { /* 다음 자리 */ } }
  const dirs = fs.existsSync('/opt/pw-browsers') ? fs.readdirSync('/opt/pw-browsers').filter((n) => /^chromium-\d+$/.test(n)) : [];
  const CHROME = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome', ...dirs.flatMap((n) => ['chrome-linux/chrome', 'chrome-linux64/chrome'].map((s) => `/opt/pw-browsers/${n}/${s}`))].find((p) => fs.existsSync(p));
  if (!pw || !CHROME) ok(false, `playwright·크로뮴이 있다 — 높이를 못 재면 올리지 않는다 · ${!!pw} · ${CHROME || '없음'}`);
  else {
    const css = fs.readFileSync(path.join(ROOT, 'src/work2/work2.css'), 'utf8');
    const html = T.card({ c: d, side: '', cn: d.cn, pos: '01-02-82', marks: [], sealText: '실 ID1031071', sealTwo: two });
    const b = await pw.chromium.launch({ executablePath: CHROME });
    for (const w of [360, 390, 1280]) for (const attr of ['', 'data-text="large"', 'data-skin="3"']) {
      const p = await b.newPage({ viewport: { width: w, height: 300 } });
      await p.setContent(`<!doctype html><html ${attr}><head><meta charset="utf-8"><style>*{box-sizing:border-box;margin:0}button{font:inherit;border:0;background:none;padding:0}${css}</style></head><body><div data-work2="1">${html}</div></body></html>`);
      const g = await p.evaluate(() => { const box = document.querySelector('.w2-sealtwo').closest('.w2-line').getBoundingClientRect(); return [...document.querySelectorAll('.w2-sealtwo > span')].map((e) => { const r = e.getBoundingClientRect(); return [r.top - box.top, r.bottom - box.top, box.height]; }); });
      ok(g.length === 2 && g.every(([t0, t1, hh]) => t0 >= -0.5 && t1 <= hh + 0.5), `두 줄이 칸 안 ${w} ${attr || '보통'} · ${JSON.stringify(g.map((x) => x.map(Math.round)))}`);
      await p.close();
    }
    await b.close();
  }
  console.log(`\n${pass} 통과 · ${fail} 실패`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('✗ 연막 중단', e); process.exit(1); });
