// 5.76 두 화면의 쓰기 견주기 — scenario_work571cmp 가 남긴 두 파일(old · new)을 차례·값까지 견준다. voyages·activeWork 는 차례대로, activity_log 는 글의 모음, inspectors 는 마지막 값만.
//   쓰는 법: node tools/sandbox/cmp_work571.cjs old.json new.json
const fs = require('fs');
const [a, b] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
const stable = (v) => (Array.isArray(v) ? v.map(stable) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k.replace(/-Sbx[0-9a-z]+/g, '-K'), stable(v[k])])) : v);
const J = (v) => JSON.stringify(stable(v));
const norm = (x) => `${x.op} ${x.path.replace(/-Sbx[0-9a-z]+/g, '-K')} ${J(x.val)}`;
const pick = (g, re) => g.log.filter((x) => re.test(x.path)).map(norm);
let bad = 0;
const show = (name, x, y) => {
  if (J(x) === J(y)) { console.log('  같음', name, Array.isArray(x) ? x.length + '줄' : ''); return; }
  bad += 1; console.log('  다름', name);
  if (Array.isArray(x)) {
    console.log('    줄 수', x.length, y.length);
    let i = 0; while (i < x.length && i < y.length && x[i] === y[i]) i += 1;
    console.log('    처음 갈라진 줄', i + 1);
    for (let k = Math.max(0, i - 2); k < i + 4; k += 1) console.log(`    [${k + 1}] old ${String(x[k]).slice(0, 260)}\n    [${k + 1}] new ${String(y[k]).slice(0, 260)}`);
    const cnt = (l) => l.reduce((m, s) => m.set(s, (m.get(s) || 0) + 1), new Map()); const cx = cnt(x), cy = cnt(y);
    const only = (p, q) => [...p].flatMap(([s, n]) => Array(Math.max(0, n - (q.get(s) || 0))).fill(s));
    const ox = only(cx, cy), oy = only(cy, cx);
    console.log('    old 에만', ox.length, 'new 에만', oy.length);
    ox.slice(0, 15).forEach((s) => console.log('      - ' + s.slice(0, 300))); oy.slice(0, 15).forEach((s) => console.log('      + ' + s.slice(0, 300)));
  } else console.log('    old', J(x).slice(0, 600), '\n    new', J(y).slice(0, 600));
};
const real = (l) => l.filter((x) => !x.startsWith('새 화면만'));
console.log('새 화면만의 장면을 지나간 횟수', b.acts.length - real(b.acts).length);
show('누름 뜻의 차례', a.acts, real(b.acts));
show('voyages·activeWork 쓰기(차례·값)', pick(a, /^(voyages|activeWork)(\/|$)/), pick(b, /^(voyages|activeWork)(\/|$)/));
show('activity_log 글 모음', pick(a, /^activity_log/).sort(), pick(b, /^activity_log/).sort());
const lastI = (g) => Object.fromEntries(g.log.filter((x) => /^inspectors/.test(x.path)).map((x) => [x.path, x.val]));
show('inspectors 마지막 값', lastI(a), lastI(b));
const rest = (g) => pick(g, /^(?!voyages|activeWork|activity_log|inspectors)/);
show('그 밖 경로', rest(a), rest(b));
for (const k of ['discharge', 'loading', 'reports', 'hatchDone']) show('마지막 상태 ' + k, a.final[k], b.final[k]);
show('카톡 글', a.shared, b.shared);
show('물음 창', a.questions, b.questions);
console.log('완료', a.done, b.done, '| 다른 항목', bad);
process.exit(bad ? 1 : 0);
