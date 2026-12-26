// 옛 그림·새 그림 가르기 연막검사 — 옛 문(src/old)·새 문(src/new)·속이 서로를 부르지 않고, 그림에 저장이 없고, 한쪽 문을 비워도 묶이고 남은 그림이 뜨는지 본다. 화면을 바꿔도 남는 상태와 새 홈 예보 그림도 눌러 본다.
//   실행 — node tools/smoke_split.cjs [저장소]. SPLIT_SCREENS=xray,data 는 손으로 일부만 볼 때만 쓴다(build.sh 는 주지 않는다).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const R = (p) => path.join(ROOT, p);
const esbuild = require(R('node_modules/esbuild'));
const parser = require(R('node_modules/@babel/parser'));

//  가른 화면 목록 — 화면을 더 가르면 여기에 줄을 더한다. 적힌 파일이 하나라도 없으면 실패다.
const SCREENS = [
  { name: 'home', gate: 'src/pages/HomePage.jsx', core: ['src/home/newHomeSwitch.js', 'src/home/useHome.js', 'src/home/homeCore.js', 'src/home/useShipEffects.js'], old: 'src/old/HomeOld.jsx', neu: 'src/new/HomeNew.jsx', oldName: ['HomeOld'], newName: ['HomeNew'] },
  { name: 'xray', gate: 'src/components/XrayTab.jsx', core: ['src/xray/useXray.js', 'src/xray/xraySaves.js', 'src/xray/xrayPick.js'], old: 'src/old/XrayOld.jsx', neu: 'src/new/XrayNew.jsx', oldName: ['XrayOld'], newName: ['XrayNew'] },
  { name: 'data', gate: 'src/pages/VoyagePage.jsx', core: ['src/data-tab/useDataTab.js'], old: 'src/old/DataOld.jsx', neu: 'src/new/DataNew.jsx', oldName: ['DataOld', 'OneDropOld'], newName: ['DataNew', 'OneDropNew'] },
];
const only = process.env.SPLIT_SCREENS ? process.env.SPLIT_SCREENS.split(',') : null;
const screens = SCREENS.filter((s) => !only || only.includes(s.name));
const DOORS = { old: 'src/old/index.js', neu: 'src/new/index.js' };

let n = 0, bad = 0;
const ok = (c, m, extra) => { n++; if (c) console.log('  ✓ ' + m); else { bad++; console.log('  ✗ ' + m + (extra === undefined ? '' : ' → ' + String(extra).slice(0, 400))); } };

const sideOf = (f) => (/^src\/old\//.test(f) ? 'old' : /^src\/(new|home2|xray2)\//.test(f) ? 'neu' : /^src\/(home|xray|data-tab)\//.test(f) ? 'core' : '');
const walk = (d) => (fs.existsSync(R(d)) ? fs.readdirSync(R(d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(d + '/' + e.name) : /\.(jsx?|mjs)$/.test(e.name) ? [d + '/' + e.name] : [])) : []);

//  한 파일이 부르는 것 — import · export from · import()
function importsOf(f) {
  const ast = parser.parse(fs.readFileSync(R(f), 'utf8'), { sourceType: 'module', plugins: ['jsx'] });
  const out = [];
  const to = (s) => (s.startsWith('.') ? path.posix.normalize(path.posix.join(path.posix.dirname(f), s)) : s);
  const visit = (x) => {
    if (!x || typeof x.type !== 'string') return;
    if (x.type === 'ImportDeclaration' || ((x.type === 'ExportNamedDeclaration' || x.type === 'ExportAllDeclaration') && x.source)) {
      out.push({ to: to(x.source.value), names: x.type === 'ImportDeclaration' ? x.specifiers.map((s) => (s.type === 'ImportSpecifier' ? s.imported.name : s.type === 'ImportNamespaceSpecifier' ? '*' : 'default')) : ['*'] });
    }
    if ((x.type === 'CallExpression' && x.callee.type === 'Import') || x.type === 'ImportExpression') {
      const a = x.type === 'ImportExpression' ? x.source : x.arguments[0];
      out.push({ to: a && a.type === 'StringLiteral' ? to(a.value) : '?', names: ['*'] });
    }
    for (const k of Object.keys(x)) { const v = x[k]; if (Array.isArray(v)) v.forEach(visit); else if (v && typeof v === 'object') visit(v); }
  };
  visit(ast.program);
  return out;
}

console.log('① 파일이 있고 · 옛 문·새 문·속이 서로를 부르지 않는다');
for (const s of screens) {
  const need = [s.gate, ...s.core, s.old, s.neu];
  const miss = need.filter((f) => !fs.existsSync(R(f)));
  ok(!miss.length, `${s.name} — 문패·속·옛 그림·새 그림 파일이 있다`, miss.join(' '));
}
for (const d of Object.values(DOORS)) ok(fs.existsSync(R(d)), `${d} 가 있다`);
const files = ['src/old', 'src/new', 'src/home2', 'src/xray2', 'src/home', 'src/xray', 'src/data-tab'].flatMap(walk);
const crossed = [];
for (const f of files) {
  const me = sideOf(f);
  for (const i of importsOf(f)) {
    const you = sideOf(i.to);
    if ((me === 'old' && you === 'neu') || (me === 'neu' && you === 'old') || (me === 'core' && (you === 'old' || you === 'neu'))) crossed.push(`${f} → ${i.to}`);
  }
}
ok(!crossed.length, '옛 그림·새 그림·속 사이에 건너 부르는 줄이 없다', crossed.join(' | '));
for (const s of screens) {
  if (!fs.existsSync(R(s.gate))) continue;
  const direct = importsOf(s.gate).filter((i) => (sideOf(i.to) === 'old' || sideOf(i.to) === 'neu') && i.to !== DOORS.old && i.to !== DOORS.neu).map((i) => i.to);
  ok(!direct.length, `${s.name} — 문패는 두 문만 부른다`, direct.join(' '));
}

console.log('② 그림 파일에 저장 함수가 없다');
const pics = ['src/old', 'src/new', 'src/home2', 'src/xray2'].flatMap(walk);
const saves = [], others = [];
const SAVER = /^(fb(?!Subscribe|Get)|save[A-Z]|write[A-Z]|delete[A-Z]|remove[A-Z])/;   // 이름으로 보는 저장 함수 — shipPolicies.js 처럼 firebase.js 밖에 있는 것
for (const f of pics) {
  for (const i of importsOf(f)) {
    if (/^firebase\//.test(i.to)) saves.push(`${f}: ${i.to}`);
    if (i.to.startsWith('src/') && !['old', 'neu'].includes(sideOf(i.to))) { const w = i.names.filter((x) => x === '*' || SAVER.test(x)); if (w.length) others.push(`${f}: ${i.to} 의 ${w.join(', ')}`); }
    if (!/(^|\/)firebase\.js$/.test(i.to)) continue;
    const w = i.names.filter((x) => !/^(fbSubscribe|fbGet)/.test(x));
    if (w.length) saves.push(`${f}: ${w.join(', ')}`);
  }
}
ok(!saves.length, `그림 ${pics.length}파일 — firebase.js 의 저장 함수를 부르지 않는다(읽기 fbSubscribe·fbGet 만)`, saves.join(' | '));
ok(!others.length, '그림은 shipPolicies.js 같은 다른 파일의 저장 함수도 부르지 않는다(fb 저장·save·write·delete·remove 로 시작하는 이름 · 통째 가져오기)', others.join(' | '));

console.log('③ 한쪽 문을 빈 것으로 바꿔도 묶인다');
const exportsOf = (door) => [...fs.readFileSync(R(door), 'utf8').matchAll(/^export\s*\{([^}]*)\}\s*from/gm)].flatMap((m) => m[1].split(',').map((x) => x.trim().split(/\s+as\s+/).pop()).filter(Boolean));
async function bundle(emptyDoor) {
  const swap = { name: 'empty-door', setup(b) {
    if (!emptyDoor) return;
    b.onLoad({ filter: /[\\/]src[\\/](old|new)[\\/]index\.js$/ }, (a) => (path.relative(ROOT, a.path).split(path.sep).join('/') === emptyDoor
      ? { contents: exportsOf(emptyDoor).map((x) => `export const ${x} = null;`).join('\n'), loader: 'js' } : null));
  } };
  const r = await esbuild.build({ absWorkingDir: ROOT, entryPoints: ['src/App.jsx'], bundle: true, write: false, metafile: true, format: 'esm', platform: 'browser', jsx: 'automatic', outdir: 'out',
    loader: { '.js': 'jsx', '.png': 'dataurl', '.json': 'json', '.css': 'empty', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' },
    alias: { 'pdfjs-dist/build/pdf': R('tools/stub_pdfjs.js') }, external: ['fs', 'path', 'url'], plugins: [swap], logLevel: 'silent' });
  return Object.keys(r.metafile.inputs);
}
//  문패 함수 하나를 소스에서 떼어 온다(export default 또는 이름).
function fnSource(file, name) {
  const code = fs.readFileSync(R(file), 'utf8');
  for (const x of parser.parse(code, { sourceType: 'module', plugins: ['jsx'] }).program.body) {
    const d = x.declaration || x;
    if (d.type === 'FunctionDeclaration' && d.id && d.id.name === name) return code.slice(d.start, d.end);
  }
  throw new Error(`${file} 에 function ${name} 이 없다`);
}

function fallbacks() {
  const React = require(R('node_modules/react'));
  const { renderToStaticMarkup } = require(R('node_modules/react-dom/server'));
  const pic = (t) => () => React.createElement('i', null, t);
  const GATES = [
    { label: '홈', file: 'src/pages/HomePage.jsx', fn: 'HomePage', on: (v) => ({ isNewHomeOn: () => v }), props: () => ({}), doors: (o, n) => ({ Old: { HomeOld: o }, New: { HomeNew: n } }) },
    { label: 'X-RAY', file: 'src/components/XrayTab.jsx', fn: 'XrayTab', on: (v) => ({ isNewXrayOn: () => v }), props: () => ({}), doors: (o, n) => ({ XrayOld: o, XrayNew: n }) },
    { label: '업로드', file: 'src/pages/VoyagePage.jsx', fn: 'DataTab', on: () => ({}), props: (v) => ({ findUi: v }), doors: (o, n) => ({ DataOld: o, DataNew: n }) },
    { label: '한꺼번에 놓는 칸', file: 'src/pages/VoyagePage.jsx', fn: 'OneDropBox', on: () => ({}), props: (v) => ({ findUi: v }), doors: (o, n) => ({ OneDropOld: o, OneDropNew: n }) },
  ];
  for (const g of GATES) {
    const js = esbuild.transformSync(fnSource(g.file, g.fn), { loader: 'jsx', jsx: 'transform' }).code;
    const wrong = [];
    for (const chosen of [false, true]) {
      for (const [door, o, n2, want] of [['둘 다', pic('옛'), pic('새'), chosen ? '새' : '옛'], ['옛 문 null', null, pic('새'), '새'], ['새 문 null', pic('옛'), null, '옛']]) {
        const env = { React, useState: React.useState, useEffect: React.useEffect, useHome: () => ({ list: [], waitList: [] }), useXray: () => ({}), useDataTab: () => ({}), useOneDrop: () => ({}),
          ShipEffects: () => null, NEW_HOME_EVENT: 'a', NEW_XRAY_EVENT: 'b', NO_PORTMIS: {}, ...g.on(chosen), ...g.doors(o, n2) };
        let got;
        try { got = renderToStaticMarkup(React.createElement(new Function(...Object.keys(env), `${js}\nreturn ${g.fn};`)(...Object.values(env)), g.props(chosen))); }
        catch (e) { got = e.message; }
        if (got !== `<i>${want}</i>`) wrong.push(`${chosen ? '새' : '옛'} 고르기 · ${door} → ${got}`);
      }
    }
    ok(!wrong.length, `${g.label} — 고른 그림이 뜨고, 한쪽 문이 null 이면 남은 그림이 뜬다`, wrong.join(' | '));
  }
}

//  실제 소스를 묶어 눌러 본다 — firebase 는 메모리 흉내(밖으로 나가지 않는다).
async function pressed() {
  const { JSDOM } = require(R('node_modules/jsdom'));
  const M = R('tools/smoke_usereq542_memfb.js');
  const r = await esbuild.build({ stdin: { resolveDir: ROOT, loader: 'jsx', contents: `import React from 'react'; import { createRoot } from 'react-dom/client';
      import { useDataTab } from './src/data-tab/useDataTab.js'; import { DataOld } from './src/old/index.js'; import { DataNew } from './src/new/index.js';
      import HomeForecastModal from './src/home2/HomeForecastModal.jsx';
      ${fnSource('src/pages/VoyagePage.jsx', 'DataTab')}
      const roots = {}; const mount = (id, C) => (p) => { if (!roots[id]) { const h = document.createElement('div'); h.id = id; document.body.appendChild(h); roots[id] = createRoot(h); } roots[id].render(React.createElement(C, p)); };
      window.__T = { data: mount('data', DataTab), fc: mount('fc', HomeForecastModal) };` },
    absWorkingDir: ROOT, bundle: true, write: false, format: 'iife', platform: 'browser', jsx: 'automatic', logLevel: 'silent',
    loader: { '.js': 'jsx', '.png': 'dataurl', '.json': 'json', '.css': 'empty', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' },
    alias: { 'pdfjs-dist/build/pdf': R('tools/stub_pdfjs.js'), 'firebase/app': M, 'firebase/database': M, 'firebase/storage': M, 'firebase/messaging': M }, external: ['fs', 'path', 'url'] });
  const w = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' }).window, doc = w.document;
  w.fetch = () => Promise.reject(new Error('연막 — 밖으로 나가지 않는다'));
  w.scrollTo = () => {}; w.alert = () => {}; w.console.warn = () => {}; w.console.error = () => {};
  w.URL.createObjectURL = () => 'blob:smoke'; w.URL.revokeObjectURL = () => {};
  w.eval(r.outputFiles[0].text);
  const tick = () => new Promise((res) => setTimeout(res, 30));
  const $ = (q) => doc.querySelector(q), text = (q) => ($(q) ? $(q).textContent : '');

  //  한꺼번에 놓는 칸 — 읽기가 끝나지 않는 파일을 놓아 둔 채 화면 고르기를 바꾼다.
  const never = () => new Promise(() => {});
  const slow = (name) => ({ name, size: 10, type: '', text: never, arrayBuffer: never, slice: () => ({ text: never, arrayBuffer: never }) });
  const drop = async (name) => { const e = new w.Event('drop', { bubbles: true, cancelable: true }); Object.defineProperty(e, 'dataTransfer', { value: { files: [slow(name)] } }); $('#data [data-onedrop] label').dispatchEvent(e); await tick(); };
  const props = { voyageKey: 'TEST_1', mode: 'discharge', voyage: { info: { vsl: 'TEST', voy_d: '1' }, discharge: {} }, setMode: () => {}, inspector: '시험' };
  for (const [from, to, label] of [[false, true, '옛 → 새'], [true, false, '새 → 옛']]) {
    const p = { ...props, voyageKey: `TEST_${label}` };
    w.__T.data({ ...p, findUi: from, key: label }); await tick();
    await drop('first.txt');
    const busy = text('#data [data-onedrop] label').includes('올리는 중');
    w.__T.data({ ...p, findUi: to, key: label }); await tick();
    const kept = text('#data [data-onedrop] label').includes('올리는 중');
    await drop('second.txt');
    ok(busy && kept && text('#data [data-onedrop-note]').includes('받지 않았습니다'), `올리는 중에 화면을 바꿔도(${label}) «올리는 중»이 남고 둘째 파일은 받지 않는다`, `놓은 뒤 ${busy} · 바꾼 뒤 ${kept} · 안내 «${text('#data [data-onedrop-note]')}»`);
    w.__T.data({ ...p, findUi: to, key: label + '끝' }); await tick();
  }

  //  새 홈 예보 창 — 그림 읽기를 손으로 끝낸다.
  const reads = [], saved = [];
  let open = true;
  const fcv = { vsl: 'TEST', voy: '1', mode: 'loading', key: 'TEST_1', matchOk: true, matchText: '', vans: { full: 1, empty: 0, luggage: 0 }, full: {}, empty: {}, luggage: {} };
  const paint = () => w.__T.fc({ open, initialText: '예보', parseForecast: () => fcv, readImage: () => new Promise((res) => reads.push(res)), onSave: (x) => { saved.push(x); return false; }, onClose: () => {} });
  const btn = (t) => [...doc.querySelectorAll('button')].find((b) => b.textContent.trim() === t);
  const press = async (t) => { const b = btn(t); if (b) b.click(); await tick(); };
  const pick = async (name) => { const i = $('input.sr-only[accept="image/*"]'); Object.defineProperty(i, 'files', { value: [{ name, type: 'image/png' }], configurable: true }); i.dispatchEvent(new w.Event('change', { bubbles: true })); await tick(); };
  const done = async (i, v) => { reads[i](v); await tick(); };
  const reopen = async () => { open = false; paint(); await tick(); open = true; paint(); await tick(); };
  const shown = () => !!$('img[alt="예보 그림"]') || !!btn('그림 빼기');
  const save = async () => { const n0 = saved.length; await press('예보 저장'); return saved.length > n0 ? saved[saved.length - 1] : null; };
  paint(); await tick();
  await pick('a.png');
  ok(btn('예보 저장') && btn('예보 저장').disabled && !(await save()), '그림을 읽는 중에는 [예보 저장]이 잠긴다(그림이 말없이 빠지지 않는다)');
  await press('그림 빼기'); await done(0, 'AAA');
  let x = await save();
  ok(x && x.image === '' && !shown(), '읽는 중에 빼면 늦게 온 그림은 저장되지 않는다', x && x.image);
  await pick('b.png'); await reopen(); await done(1, 'BBB');
  x = await save();
  ok(x && x.image === '' && !shown(), '읽는 중에 닫고 다시 열면 앞 창의 그림은 저장되지 않는다', x && x.image);
  await pick('c.png'); await pick('d.png'); await done(3, 'DDD'); await done(2, 'CCC');
  x = await save();
  ok(x && x.image === 'DDD' && x.imageName === 'd.png', '다른 그림을 고르면 나중 것만 남는다(늦게 온 앞 그림은 버린다)', x && x.image);
  await pick('e.png'); await done(4, '');
  x = await save();
  ok(x && x.image === '' && x.imageName === '' && !shown(), '못 읽은 그림은 미리보기와 파일 이름도 지운다', JSON.stringify(x));
}

(async () => {
  for (const [k, d] of Object.entries(DOORS)) {
    const names = fs.existsSync(R(d)) ? exportsOf(d) : [];
    const want = screens.flatMap((s) => (k === 'old' ? s.oldName : s.newName));
    const miss = want.filter((x) => !names.includes(x));
    ok(!miss.length, `${d} 가 그림을 모두 내보낸다`, miss.join(' '));
  }
  const full = await bundle(null);
  const lost = screens.flatMap((s) => [s.old, s.neu]).filter((f) => !full.includes(f));
  ok(!lost.length, '온전한 묶음에는 두 그림이 다 든다', lost.join(' '));
  for (const [k, d, label] of [['old', DOORS.old, '옛'], ['neu', DOORS.neu, '새']]) {
    try {
      const inputs = await bundle(d);
      const left = inputs.filter((f) => f !== d && sideOf(f) === k);
      ok(!left.length, `${label} 문을 비우면 ${label} 그림은 한 파일도 묶이지 않는다`, left.join(' '));
    } catch (e) { ok(false, `${label} 문을 비운 사본이 묶인다`, e.message); }
  }
  console.log('④ 한쪽 문이 null 이면 그 고르기로도 남은 그림이 뜬다');
  try { fallbacks(); } catch (e) { ok(false, '문패를 돌려 본다', e && e.stack || e); }
  console.log('⑤ 화면을 바꿔도 남는 것 · 새 홈 예보 그림');
  try { await pressed(); } catch (e) { ok(false, '눌러 보기', e && e.stack || e); }
  console.log(bad ? `✗ 옛·새 가르기 연막검사 — ${n}건 중 ${bad}건 실패` : `✓ 옛·새 가르기 연막검사 통과 (${n}건)`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✗ 옛·새 가르기 연막검사 오류', e); process.exit(1); });
