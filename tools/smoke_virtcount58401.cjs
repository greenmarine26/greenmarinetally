// 5.84-01 연막 — 가상번호(DUME)는 터미널 계획의 «캔슬 의심»과 80% 셈, 실번호 대수 셈에 넣지 않는다. 사용법: node tools/smoke_virtcount58401.cjs
const path = require('path'), fs = require('fs'), os = require('os');
process.env.TZ = 'Asia/Seoul';
const ROOT = path.resolve(__dirname, '..');
const out = path.join(os.tmpdir(), 'smoke_virtcount58401_' + process.pid + '.cjs');
require(path.join(ROOT, 'node_modules/esbuild')).buildSync({ entryPoints: [path.join(__dirname, 'smoke_virtcount58401.jsx')], bundle: true, platform: 'node', format: 'cjs', outfile: out,
  loader: { '.js': 'jsx' }, logLevel: 'error', define: { 'import.meta.env': '{}' } });
const mem = { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
global.window = global.window || { addEventListener() {}, removeEventListener() {}, localStorage: mem, location: { href: 'http://x/', search: '' } };
global.localStorage = mem;
const T = require(out); fs.unlinkSync(out);
let pass = 0, fail = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); c ? pass++ : fail++; };
const mkCn = (pre, i) => { const b = pre + String(100000 + i); for (let d = 0; d < 10; d++) if (T.isoCheckDigit(b + d) === true) return b + d; return b + '0'; };
const F = Array.from({ length: 175 }, (_, i) => mkCn('MSKU', i)), E = Array.from({ length: 91 }, (_, i) => mkCn('MRKU', 500 + i));
const DUM = E.map((_, i) => 'DUME' + String(9000001 + i));
const rec = (cn, fe) => ({ cn, fe, iso: '45G1' });
const records = Object.fromEntries([...F.map((c) => [c, rec(c, 'F')]), ...E.map((c) => [c, rec(c, 'E')])]);
const plan = Object.fromEntries([...F, ...E].map((c) => [c, { cn: c }]));
const cell = (i) => ({ bay: String(1 + 2 * Math.floor(i / 100)), row: String(i % 10).padStart(2, '0'), tier: String(82 + 2 * (Math.floor(i / 10) % 10)) });
const ediOf = (cns) => Object.fromEntries(cns.map((cn, i) => [cn, { cn, ...cell(i), _mode: 'loading', pol: 'KRPTK' }]));
console.log('① 캔슬 의심 — 가상번호가 조금 남은 배(실번호 235 + 가상 31)');
let r = T.termEdiFix(ediOf([...F, ...E.slice(0, 60), ...DUM.slice(60)]), { plan, records, mode: 'loading' });
ok((r.cancelSusp || []).length === 0, `캔슬 의심 ${(r.cancelSusp || []).length}대(가상 31)`);
ok(DUM.slice(60).every((c) => r.map[c]), '가상 자리 31칸이 남음');
console.log('② 80% 셈 — 가상 53·91 대에서도 같음, 진짜 옛 번호는 그대로 캔슬 의심');
for (const n of [53, 54, 91]) { r = T.termEdiFix(ediOf([...F, ...E.slice(0, 91 - n), ...DUM.slice(91 - n)]), { plan, records, mode: 'loading' }); ok((r.cancelSusp || []).length === 0, `가상 ${n} — 캔슬 의심 0`); }
const OLD = mkCn('OOLU', 7);
r = T.termEdiFix(ediOf([...F, OLD, ...DUM]), { plan, records, mode: 'loading' });
ok(JSON.stringify((r.cancelSusp || []).map((x) => x.cn)) === JSON.stringify([OLD]), '계획·리스트에 없는 옛 실번호 하나만 의심');
r = T.termEdiFix(ediOf([...F.slice(0, 10), ...Array.from({ length: 8 }, (_, i) => mkCn('OOLU', 20 + i)), ...DUM]), { plan, records, mode: 'loading' });
ok((r.cancelSusp || []).length === 0, '실번호의 80% 가 계획에 없으면(10/18) 가상이 많아도 빼지 않음');

console.log('③ 실번호 대수 — 실번호 EDI 뒤에 풀만 든 자료가 와도 가상 BAPLIE 로 안 돌아감');
const baplie = (rows) => ["UNB+UNOA:2+X+Y+261129:1320+1'", "UNH+1+BAPLIE:D:95B:UN:SMDG22'", "BGM++1+9'", "TDT+20+649S+++MSK:172:20+++V7AA:103::MAMP'", "LOC+5+KRPTK:139:6'",
  ...rows.map(({ cn, fe }, i) => { const c = cell(i); return `LOC+147+${c.bay.padStart(3, '0')}${c.row}${c.tier}::5'\nMEA+WT++KGM:${fe === 'E' ? 3800 : 20000}'\nLOC+9+KRPTK:139:6'\nLOC+11+CNSHA:139:6'\nRFF+BM:1'\nEQD+CN+${cn}+45G1+++${fe === 'E' ? 4 : 5}'`; }), "UNT+9+1'", "UNZ+1+1'"].join('\n');
const file = (name, rows, mtime) => ({ name, mtime, buffer: new TextEncoder().encode(baplie(rows)).buffer });
const full = F.slice(0, 92).map((cn) => ({ cn, fe: 'F' }));
const virt = [...full, ...Array.from({ length: 200 }, (_, i) => ({ cn: 'DUME' + String(9000001 + i), fe: 'E' }))];
const real = [...full, ...Array.from({ length: 198 }, (_, i) => ({ cn: mkCn('TCLU', 900 + i), fe: 'E' }))];
(async () => {
  const files = [file('BAPLIE_649S_virtual.edi', virt, 1000), file('649S real numbers.edi', real, 2000), file('649S COPRAR.edi', full, 3000)];
  for (const [nm, list] of [['받은 차례', files], ['거꾸로', [...files].reverse()]]) {
    const p = await T.buildAutoPayload(list, { vslCode: 'MAMP', voy: '649S', mode: 'loading' });
    const n = Object.keys(p.ediContainers || {}), dum = n.filter((c) => c.startsWith('DUME')).length;
    ok(n.length === 290 && dum === 0, `${nm} — 실번호 EDI(290대)가 대표 · ${n.length}대 · 가상 ${dum}`);
  }
  const only = await T.buildAutoPayload([files[0]], { vslCode: 'MAMP', voy: '649S', mode: 'loading' });
  ok(Object.keys(only.ediContainers || {}).length === 292, '가상 BAPLIE 하나뿐이면 292칸 그대로');
  //  통과 화물 없는 배 — COPRAR(자리 0) 풀이 가상 BAPLIE 의 실번호보다 한 대 많아도 자리를 잃지 않는다.
  const cop = (rows) => ({ name: '649S COPRAR2.edi', mtime: 5000, buffer: new TextEncoder().encode(baplie(rows).replace(/LOC\+147\+[^\n]*\n/g, '')).buffer });
  const more = [...full, { cn: mkCn('TCLU', 5000), fe: 'F' }];
  for (const [nm, list] of [['받은 차례', [files[0], cop(more)]], ['거꾸로', [cop(more), files[0]]]]) {
    const p = await T.buildAutoPayload(list, { vslCode: 'MAMP', voy: '649S', mode: 'loading' });
    const withPos = Object.values(p.ediContainers || {}).filter((c) => Number(c.bay) > 0).length;
    ok(withPos === 292, `${nm} — 자리 없는 COPRAR 가 못 이김 · 자리 ${withPos}`);
  }
  console.log(`\n${pass} 통과 · ${fail} 실패`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('✗ 연막 중단', e); process.exit(1); });
