// 큰 화면 넷을 이름으로 읽는 연막에 require('./face_src.cjs') 한 줄을 넣고, 손으로 고칠 자리(새 화면 연막 둘 · 끼워 넣기 연막)를 고친다. 이미 있으면 건너뛰므로 새 바탕에서 다시 돌리면 된다.
//   쓰는 법: node tools/split2/smokes.cjs [저장소]
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '../..'));
const TOOLS = path.join(ROOT, 'tools');
const die = (m) => { console.error('✘ 연막 넣기 — ' + m); process.exit(1); };
const NAMES = 'VoyagePage|SearchPanel|GuidedWorkPanel|BayViewWork';
const NAMED = new RegExp(`(${NAMES})\\.jsx|['"\`](${NAMES})['"\`]`);
//  src 를 통째로 훑으며 파일마다 문법을 해석하는 것 — 이어 붙인 글을 받으면 import 가 겹쳐 깨진다. 새 파일은 훑기로 저절로 잡힌다.
const NEVER = new Set(['face_src.cjs', 'smoke_split.cjs', 'smoke_tdz.cjs', 'smoke_scope.cjs', 'smoke_hooks.cjs', 'smoke_silentfail456.cjs', 'split_list.cjs']);
//  «--external:firebase/*» 같은 글 속의 /* 를 주석으로 읽으면 뒤 글이 통째로 빠진다 — 앞이 빈칸·줄머리·괄호류인 것만 주석으로 본다.
const noComments = (s) => s.replace(/(^|[\s{(;,=])\/\*[\s\S]*?\*\//g, (m) => (m.includes('\n') ? '\n' : ' ')).split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');

//  머리 주석(과 '#!' · 'use strict') 다음 줄에 넣는다
function addHook(src, mjs) {
  if (/face_src\.cjs/.test(src)) return src;
  const line = mjs ? "import './face_src.cjs';   // 가른 화면은 이어 붙여 읽는다" : "require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다";
  const L = src.split('\n'); let i = 0, block = false;
  for (; i < L.length; i++) {
    const t = L[i].trim();
    if (block) { if (t.includes('*/')) block = false; continue; }
    if (t.startsWith('#!') || t.startsWith('//') || /^['"]use strict['"];?$/.test(t)) continue;
    if (t.startsWith('/*')) { if (!t.includes('*/')) block = true; continue; }
    break;
  }
  L.splice(i, 0, line);
  return L.join('\n');
}
//  정해진 글을 바꾼다 — done 이 이미 있으면 건너뛰고, 바꿀 글이 없으면 멈춘다
function edit(file, done, from, to) {
  const p = path.join(TOOLS, file); const s = fs.readFileSync(p, 'utf8');
  if (s.includes(done)) return false;
  if (!s.includes(from)) die(`${file} 에서 바꿀 글을 못 찾음: ${from.slice(0, 80)}`);
  fs.writeFileSync(p, s.split(from).join(to)); return true;
}

// ① 새 화면의 그림 글을 읽는 연막(find571)은 새 그림까지 이어 읽는다. work571 은 큰 화면의 글을 읽지 않고 묶어서만 재므로 ③의 한 줄이면 된다.
const NEU = "require('./face_src.cjs').faceSrc(";
edit('smoke_find571.cjs', `const read = (rel) => ${NEU}`, "const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');", `const read = (rel) => ${NEU}path.join(ROOT, rel), { neu: true });`);
edit('smoke_find571.cjs', `${NEU}path.join(ROOT, 'src/pages/VoyagePage.jsx'), { neu: true }))`, "fs.readFileSync(path.join(ROOT, 'src/pages/VoyagePage.jsx'), 'utf8'))", `${NEU}path.join(ROOT, 'src/pages/VoyagePage.jsx'), { neu: true }))`);
edit('smoke_find571.cjs', `const src = ${NEU}path.join(__dirname`, "const src = fs.readFileSync(path.join(__dirname, '..', 'src/pages/VoyagePage.jsx'), 'utf8');", `const src = ${NEU}path.join(__dirname, '..', 'src/pages/VoyagePage.jsx'), { neu: true });`);
//  1단이 newHomeSwitch 를 src/home2 → src/home 으로 옮겼는데 find571 은 옛 자리를 읽다가 거기서 멈춘다(바탕 base2 에서도 실패) — 읽는 자리만 바꾼다.
if (!fs.existsSync(path.join(ROOT, 'src/home2/newHomeSwitch.js')) && fs.existsSync(path.join(ROOT, 'src/home/newHomeSwitch.js'))
  && fs.readFileSync(path.join(TOOLS, 'smoke_find571.cjs'), 'utf8').includes("read('src/home2/newHomeSwitch.js')")) edit('smoke_find571.cjs', '!!안 바꿈!!', "read('src/home2/newHomeSwitch.js')", "read('src/home/newHomeSwitch.js')");
// ② 끼워 넣기 연막 — 표지를 문패든 속이든 있는 곳에서 찾고, 두 자리를 다 끼웠는지 잰다
edit('smoke_swapfix571.cjs', 'const spliced = ',
  `    b.onLoad({ filter: /(SearchPanel|VoyagePage)\\.jsx$/ }, (a) => {
      let s = fs.readFileSync(a.path, 'utf8');
      const [anchor, line] = /SearchPanel/.test(a.path) ? ['  //  ★ 4.48-03 — «작업 시작» 패널의 작업 화면', 'globalThis.__cards = allContainersData;'] : ['  // V9.03: 베이플랜/카고플랜용 목록에 긴급/수화물 마커 주입', 'globalThis.__draw = allEdiContainersBase;'];
      if (!s.includes(anchor)) throw new Error('꺼낼 자리를 못 찾음 ' + a.path);
      return { contents: s.replace(anchor, \`  \${line}\\n\${anchor}\`), loader: 'jsx' };
    });`,
  `    //  화면을 가르면 표지는 속(useSearchPane·useVoyage)에 있다 — 표지가 든 파일에 끼운다
    b.onLoad({ filter: /[\\\\/](SearchPanel|VoyagePage|useSearchPane|useVoyage)\\.jsx?$/ }, (a) => {
      let s = (fs.readFileSync.real || fs.readFileSync)(a.path, 'utf8');
      for (const [anchor, line, name] of [['  //  ★ 4.48-03 — «작업 시작» 패널의 작업 화면', 'globalThis.__cards = allContainersData;', 'cards'], ['  // V9.03: 베이플랜/카고플랜용 목록에 긴급/수화물 마커 주입', 'globalThis.__draw = allEdiContainersBase;', 'draw']]) {
        if (s.includes(anchor)) { s = s.replace(anchor, \`  \${line}\\n\${anchor}\`); spliced[name] = (spliced[name] || 0) + 1; }
      }
      return { contents: s, loader: 'jsx' };
    });`);
edit('smoke_swapfix571.cjs', 'const spliced = {};', '  const tap = { name: \'tap\', setup(b) {', "  const spliced = {};\n  const tap = { name: 'tap', setup(b) {");
edit('smoke_swapfix571.cjs', "if (spliced.cards !== 1", '  const cw = console.warn, ci = console.info', "  if (spliced.cards !== 1 || spliced.draw !== 1) throw new Error('꺼낼 자리를 못 찾음 ' + JSON.stringify(spliced));\n  const cw = console.warn, ci = console.info");

// ③ 나머지 — 큰 화면 넷을 이름으로 적은 연막에 한 줄
const added = [], had = [];
for (const f of fs.readdirSync(TOOLS).filter((x) => /^(smoke|regress)_.*\.(cjs|mjs)$/.test(x)).sort()) {
  if (NEVER.has(f) || f === 'smoke_swapfix571.cjs') continue;
  const p = path.join(TOOLS, f); const s = fs.readFileSync(p, 'utf8');
  if (!NAMED.test(noComments(s))) continue;
  const t = addHook(s, f.endsWith('.mjs'));
  if (t === s) { had.push(f); continue; }
  fs.writeFileSync(p, t); added.push(f);
}
console.log(`한 줄 넣음 ${added.length} · 이미 있음 ${had.length}`);
console.log(added.join(' '));
