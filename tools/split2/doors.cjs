// 두 문(src/old/index.js · src/new/index.js)을 표 하나로 다시 쓴다 — 있는 파일의 줄만 넣는다. 사람이 index.js 를 손대지 않는다(설계 3-4 의 5).
//   쓰는 법: node tools/split2/doors.cjs [저장소]
//   표에 없는 *Old.jsx·*New.jsx(2차에 가른 딸린 조각)는 «파일 이름 = 문 이름»(export default)과 그 파일의 이름 있는 내보내기를 그대로 뒤에 붙인다.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '../..'));
const { parse } = require(path.resolve(__dirname, '../../node_modules/@babel/parser'));
const die = (m) => { console.error('✘ 문 — ' + m); process.exit(1); };

//  [파일, [문이 내보내는 이름 …]] — '원래이름 as 문이름' 도 쓴다. 파일 안에 이름이 없고 문 이름이 파일 이름과 같으면 export default 다.
const TABLE = {
  old: [
    ['HomeOld', ['HomeOld', 'ShipRow', 'ShipDetail', 'ShipOpenButtons']],
    ['XrayOld', ['XrayOld']],
    ['DataOld', ['DataOld', 'OneDropBox as OneDropOld']],
    ['VoyageOld', ['VoyageOld', 'VoyageBodyOld']],
    ['BayOld', ['BayPickOld', 'BayHeadOld', 'BayUnderOld', 'BayToolsOld', 'BayEmptyOld', 'layOld']],
    ['GuideOld', ['GuideOld']],
    ['SearchOld', ['SearchTopOld', 'ManualOld']],
  ],
  new: [
    ['HomeNew', ['HomeNew']],
    ['XrayNew', ['XrayNew']],
    ['DataNew', ['DataNew', 'OneDropBox as OneDropNew']],
    ['VoyageNew', ['VoyageNew', 'VoyageBodyNew', 'VoyageEndNew']],
    ['BayNew', ['BayHeadNew', 'BayToolsNew', 'BayEmptyNew', 'layNew']],
    ['GuideNew', ['GuideNew']],
    ['SearchNew', ['SearchTopNew', 'ManualNew', 'work2Extra']],
  ],
};
const HEAD = {
  old: '// 옛 화면의 문 — 문패(pages·components)는 옛 그림을 여기서만 가져간다. 화면마다 한 줄.',
  new: '// 새 화면의 문 — 문패(pages·components)는 새 그림을 여기서만 가져간다. 화면마다 한 줄.',
};

function exportsIn(file) {
  const names = []; let def = false;
  for (const n of parse(fs.readFileSync(file, 'utf8'), { sourceType: 'module', plugins: ['jsx'] }).program.body) {
    if (n.type === 'ExportDefaultDeclaration') def = true;
    if (n.type !== 'ExportNamedDeclaration') continue;
    if (n.declaration) { if (n.declaration.id) names.push(n.declaration.id.name); else for (const d of n.declaration.declarations || []) names.push(d.id.name); }
    for (const s of n.specifiers) { const nm = s.exported.name || s.exported.value; if (nm === 'default') def = true; else names.push(nm); }
  }
  return { names, def };
}

for (const side of ['old', 'new']) {
  const dir = path.join(ROOT, 'src', side);
  const Side = side === 'old' ? 'Old' : 'New';
  const listed = new Set(TABLE[side].map(([f]) => f));
  const extra = fs.readdirSync(dir).filter((f) => f.endsWith(Side + '.jsx') && !listed.has(f.slice(0, -4))).map((f) => f.slice(0, -4)).sort();
  const lines = []; const taken = new Map();
  for (const [base, want] of [...TABLE[side], ...extra.map((b) => [b, null])]) {
    const file = path.join(dir, base + '.jsx');
    if (!fs.existsSync(file)) continue;
    const e = exportsIn(file);
    const list = want || [...(e.def ? [base] : []), ...e.names];
    const specs = list.map((w) => {
      const [src, out = src] = w.split(' as ');
      let from = null;
      if (e.names.includes(src)) from = src;
      else if (e.def && src === base) from = 'default';
      if (!from) die(`src/${side}/${base}.jsx 에 ${src} 내보내기가 없다`);
      if (taken.has(out)) die(`${out} 이 두 파일에 있다 — ${taken.get(out)}, ${base}`);
      taken.set(out, base);
      return from === out ? out : `${from} as ${out}`;
    });
    if (specs.length) lines.push(`export { ${specs.join(', ')} } from './${base}.jsx';`);
  }
  fs.writeFileSync(path.join(dir, 'index.js'), [HEAD[side], ...lines, ''].join('\n'));
  console.log(`src/${side}/index.js — ${lines.length}줄 · ${[...taken.keys()].join(' ')}`);
}
