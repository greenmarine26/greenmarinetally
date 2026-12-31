// ASC 규격 칸을 못 읽은 컨 — 남은 E·F 는 읽고, 규격이 있는 줄은 그대로이며, 올리기 결과에 «규격 없음 N대» 를 알리는지 본다(utils.parseAscFile·ascNoSpecNote).
const fs = require('fs'), path = require('path'), os = require('os');
const root = path.join(__dirname, '..');
const o = path.join(os.tmpdir(), 'ascnospec_u.cjs');
require('esbuild').buildSync({ entryPoints: [path.join(root, 'src/utils.js')], bundle: true, platform: 'node', format: 'cjs', external: ['firebase', 'firebase/*'], outfile: o, logLevel: 'error' });
global.window = global.window || {}; global.document = global.document || { createElement: () => ({}) };
const U = require(o);
let fail = 0; const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fail++; };
const text = fs.readFileSync(path.join(__dirname, 'fixtures', 'asc_djct0219e_shk.asc'), 'latin1');
const lines = text.split(/\r?\n/);
const base = lines.find((l) => /^\d{6} /.test(l));
const read = (block) => U.parseAscFile(lines[0] + '\n' + base.slice(0, 44) + block.padEnd(10).slice(0, 10) + base.slice(54)).containers[0];
for (const b of ['        E', '    038E', '     038E', 'L5G1038E', '45G1038E', '22G1022E', '4500038E', 'DC40 38E', 'E']) {
  const c = read(b); ok(c.fe === 'E' && c.iso === '', `«${b}» → 엠티 · 규격 빈칸 (${c.fe}/${c.iso})`);
}
for (const b of ['        F', 'L5G1038F']) { const c = read(b); ok(c.fe === 'F' && c.iso === '', `«${b}» → 풀`); }
//  정말 모르면 지금대로(풀) — 글자 속의 E·F 는 풀/엠티 표시가 아니다
for (const b of ['', '      038', 'DC40', 'OPEN 038', 'FREE', 'TE']) { const c = read(b); ok(c.fe === 'F' && c.iso === '', `«${b}» → 종전대로 풀 (${c.fe})`); }
//  홀로 선 E 가 앞에 있어도 뒤의 진짜 F 를 읽는다. 'E171F' 는 3칸 밀려 «45RE171F» 가 잘린 꼴.
for (const b of ['45E1211F', '40E 211F', 'E171F']) { const c = read(b); ok(c.fe === 'F' && c.iso === '', `«${b}» → 풀 (${c.fe}/${c.iso})`); }
const cut = U.parseAscFile(lines[0] + '\n' + base.slice(0, 41) + '45RE171F'.padEnd(10) + base.slice(51)).containers[0];
ok(cut.fe === 'F', `3칸 밀려 잘린 45RE171F → 풀 (${cut.fe}/${cut.iso})`);
const full = U.parseAscFile(text).containers;
ok(full.length === 8 && U.ascNoSpecNote(full) === '', '규격이 있는 플랜은 알리지 않는다');
ok(U.ascNoSpecNote([...full, read(''), read('     038E')]) === '규격 없음 2대 — 확인 필요', '«규격 없음 N대 — 확인 필요»');
const tab = fs.readFileSync(path.join(root, 'src/data-tab/useDataTab.js'), 'utf8'), auto = fs.readFileSync(path.join(root, 'src/autoRegApi.js'), 'utf8');
ok((tab.match(/ascNoSpecNote\(r\.containers\)/g) || []).length === 2, '올리기·다시 읽기 두 문이 알린다');
ok(/ascNoSpecNote\(cs\)/.test(auto), '자동 등록 perFile 에도 남긴다');
process.exit(fail ? 1 : 0);
