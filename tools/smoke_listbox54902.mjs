// 5.49-04 연막 — 양하 리스트 탭 자료 점검 상자(ValidationBox)가 빈 FR 묶음 나머지를 «리스트에 있는데 EDI에 없음 · 선사 EDI 추가 필요» 로 세지 않는지 잰다.
//   실자료 PCSZ 2637E(tools/fixtures_bundleview548_01.json — RTDB 07:36 읽기 사본 · 5.49-01 과 같은 고정본). 실 Firebase 쓰기 없음.
//   검수사 2026-12-10 13:34 «📋 리스트에 있는데 EDI에 없음: 39대 · • SKR: 39대 (해당 선사 EDI 추가 필요)».
//   실행 — node tools/smoke_listbox54902.mjs (화면은 esbuild 로 묶어 jsdom 에 그린다).
import './face_src.cjs';   // 가른 화면은 이어 붙여 읽는다
import fs from 'fs';
import path from 'path';
import os from 'os';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { foldBundleDone, foldCnChange, bundleRepsOf, isListOriginRecord, isOppositeDirRecord } from '../src/utils.js';
import { reconcileSources } from '../src/sourceRecon.js';
const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let fail = 0, n = 0; const ok = (c, m, d) => { n++; console.log(`${c ? '✓' : '✗'} ${m}${!c && d !== undefined ? ' — ' + JSON.stringify(d).slice(0, 300) : ''}`); if (!c) fail++; };
const clone = (o) => JSON.parse(JSON.stringify(o));
const RAW = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures_bundleview548_01.json'), 'utf8'));
const prep = (v) => foldBundleDone(foldCnChange(v));
const NOW = Date.parse('2026-12-10T13:34:00+09:00');
const others = new Set(bundleRepsOf(prep(clone(RAW)), 'discharge').flatMap((b) => b.others));

//  화면 — ValidationBox 를 묶어 jsdom 에 그린다
const esbuild = require(path.join(ROOT, 'node_modules/esbuild'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lb54902-'));
const entry = path.join(ROOT, 'tools', `_lb54902_entry_${process.pid}.jsx`);
fs.writeFileSync(entry, `import React from 'react'; import { createRoot } from 'react-dom/client'; import { act } from 'react'; import ValidationBox from '../src/components/ValidationBox.jsx';\nwindow.__T = { React, createRoot, act, ValidationBox };\n`);
const out = path.join(tmp, 'b.js');
try {
  esbuild.buildSync({ entryPoints: [entry], bundle: true, outfile: out, format: 'iife', platform: 'browser', jsx: 'automatic', loader: { '.jsx': 'jsx', '.png': 'dataurl', '.json': 'json' }, logLevel: 'error', define: { 'process.env.NODE_ENV': '"development"' }, external: ['fs', 'path', 'url'],
    alias: { 'firebase/app': path.join(ROOT, 'tools/stub_fbdb_mem.js'), 'firebase/database': path.join(ROOT, 'tools/stub_fbdb_mem.js'), 'firebase/storage': path.join(ROOT, 'tools/stub_fbdb_mem.js'), 'pdfjs-dist/build/pdf': path.join(ROOT, 'tools/stub_pdfjs.js') } });
} finally { fs.rmSync(entry, { force: true }); }
const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
const W = dom.window; W.IS_REACT_ACT_ENVIRONMENT = true; W.MessageChannel = MessageChannel;
const _w = console.warn, _e = console.error; console.warn = () => {}; console.error = () => {};
W.eval(fs.readFileSync(out, 'utf8')); fs.rmSync(tmp, { recursive: true, force: true });
const T = W.__T;
//  VoyagePage 와 같은 재료 — ediMap·recMap 값(컨번호 붙임) · 리스트는 리스트 출신 행 · 반대 방향 아님
const propsOf = (v, mode, withRest) => {
  const sec = v[mode] || {};
  const edi = Object.entries(sec.ediContainers || {}).map(([k, c]) => ({ ...c, cn: (c && c.cn) || k }));
  const recs = Object.entries(sec.records || {}).filter(([cn, r]) => cn && !cn.startsWith('_') && isListOriginRecord(r) && !isOppositeDirRecord(r, mode)).map(([cn, r]) => ({ ...r, cn }));
  const R = mode === 'discharge' && v.bundleList ? reconcileSources(v, 'discharge', { nowMs: NOW, voyageKey: v.key }) : null;
  return { ediContainers: edi, records: recs, mode, voyageKey: v.key, bundleRestCns: withRest && R ? R.bundleRest.map((x) => x.cn) : null };
};
const draw = async (props) => { const el = W.document.createElement('div'); W.document.body.appendChild(el); const root = T.createRoot(el);
  await T.act(async () => { root.render(T.React.createElement(T.ValidationBox, props)); }); return el; };
const txt = (el) => el.textContent.replace(/\s+/g, ' ');
const extraN = (el) => { const m = txt(el).match(/리스트에 있는데 EDI에 없음: (\d+)대/); return m ? Number(m[1]) : 0; };
const nums = (el) => { const m = txt(el).match(/EDI 평택\s*(\d+)\s*리스트\s*(\d+)\s*매칭\s*(\d+)/) || []; return { ptk: m[1], list: m[2], match: m[3] }; };

const V = prep(clone(RAW));
console.log('[0] 종전(묶음 나머지를 안 넘긴 상자) — 검수사가 본 화면 그대로');
const e0 = await draw(propsOf(V, 'discharge', false));
ok(extraN(e0) === 39 && /SKR: 39대 \(해당 선사 EDI 추가 필요\)/.test(txt(e0)), '«리스트에 있는데 EDI에 없음: 39대 · SKR: 39대 (해당 선사 EDI 추가 필요)»', txt(e0).slice(0, 400));

console.log('상자 글(종전):', txt(e0).slice(0, 300));
console.log('[1] 5.49-04 — 묶음 나머지는 «EDI 추가 필요» 가 아니다');
const p1 = propsOf(V, 'discharge', true);
ok(p1.bundleRestCns.length === 39 && p1.bundleRestCns.every((cn) => others.has(cn)), '자료별 대조 bundleRest 39대(bundleRepsOf 나머지)', p1.bundleRestCns.length);
const e1 = await draw(p1);
ok(extraN(e1) === 0 && !/EDI 추가 필요/.test(txt(e1)), '«리스트에 있는데 EDI에 없음» · «EDI 추가 필요» 없음', txt(e1).slice(0, 400));
const br = e1.querySelector('[data-bundle-rest]');
ok(!!br && br.getAttribute('data-bundle-rest') === '39' && /빈 FR 묶음 나머지 39대/.test(br.textContent) && !/[A-Z]{4}\d{7}/.test(br.textContent), '한 줄 «🔗 빈 FR 묶음 나머지 39대 — …» · 번호 나열 없음', br && br.textContent);
ok(br && !/orange|amber|red/.test(br.className), '경고색 아님', br && br.className);
ok(nums(e1).ptk === '437' && nums(e1).list === '476' && nums(e1).match === '437' && JSON.stringify(nums(e0)) === JSON.stringify(nums(e1)), `EDI 평택·리스트·매칭 숫자 그대로 ${JSON.stringify(nums(e1))}`, [nums(e0), nums(e1)]);

console.log('상자 글(5.49-04):', txt(e1).slice(0, 300));
console.log('[2] 손대지 않을 곳');
{ const v = clone(RAW); delete v.bundleList; const vv = prep(v); const e = await draw(propsOf(vv, 'discharge', true));
  ok(extraN(e) === 39 && !e.querySelector('[data-bundle-rest]'), '묶음 목록 없는 배 — 종전대로 39대 «EDI 추가 필요»', extraN(e)); }
{ const v = clone(RAW); const gs = Array.isArray(v.bundleList.groups) ? v.bundleList.groups : Object.values(v.bundleList.groups);
  const two = gs[0].cns.find((cn) => others.has(String(cn).toUpperCase())); const base = Object.values(v.discharge.ediContainers).find((c) => c && !others.has(String(c.cn || '').toUpperCase()) && c.fe === 'E') || Object.values(v.discharge.ediContainers)[0];
  v.discharge.ediContainers[two] = { ...base, cn: two };   // 그 묶음은 EDI 두 대 — 대표를 못 가림
  const vv = prep(v); const p = propsOf(vv, 'discharge', true); const e = await draw(p);
  const rest = gs[0].cns.filter((cn) => cn !== two && others.has(String(cn).toUpperCase()));
  ok(!p.bundleRestCns.some((cn) => rest.includes(cn)), '대표를 못 가리는 묶음의 나머지는 bundleRest 에 없다', p.bundleRestCns.filter((cn) => rest.includes(cn)));
  ok(extraN(e) >= rest.length, `대표를 못 가리는 묶음의 나머지는 종전대로 «EDI에 없음» 에 남는다(${extraN(e)}대)`, extraN(e)); }
{ const p = propsOf(V, 'discharge', true); const e = await draw({ ...p, mode: 'loading', ediContainers: p.ediContainers, records: p.records });
  ok(!e.querySelector('[data-bundle-rest]'), '선적 탭에는 묶음 나머지를 적용하지 않는다(종전 그대로)'); }
{ const src = fs.readFileSync(path.join(ROOT, 'src/pages/VoyagePage.jsx'), 'utf8');
  ok(/bundleRestCns=\{bundleRestCns\}/.test(src) && /reconcileSources\(voyage, 'discharge'/.test(src) && /code === 'source_recon'/.test(src), 'VoyagePage 가 자료별 대조 bundleRest(주의 박스 알림, 닫혔으면 같은 함수)를 넘긴다 — 새 판정 없음');
  ok(!/bundleRepsOf\(/.test(fs.readFileSync(path.join(ROOT, 'src/components/ValidationBox.jsx'), 'utf8')), 'ValidationBox 는 묶음 판정을 따로 하지 않는다'); }
console.warn = _w; console.error = _e;
console.log(fail ? `\n✗ ${fail}/${n}건 실패` : `\n✓ 5.49-04 리스트 탭 자료 점검 상자 연막 ${n}/${n} 통과`);
process.exit(fail ? 1 : 0);
