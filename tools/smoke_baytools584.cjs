// 연막검사 — 컴의 새 작업 화면 그림 칸 도구 줄의 «고르는 자리» 글이 실제 자리와 같은가. 옛 화면 글은 그대로인가.
//   실행 — node tools/smoke_baytools584.cjs
const fs = require('fs'), path = require('path'), os = require('os');
const root = path.resolve(__dirname, '..');
const out = path.join(os.tmpdir(), `smoke_baytools584_${process.pid}.cjs`);
const entry = `
import React from 'react';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { BayToolsNew, BayEmptyNew } from './src/new/BayNew.jsx';
import { BayToolsOld } from './src/old/BayOld.jsx';
module.exports = { React, html, BayToolsNew, BayEmptyNew, BayToolsOld };
`;
require(path.join(root, 'node_modules', 'esbuild')).buildSync({ stdin: { contents: entry, resolveDir: root, loader: 'jsx' }, bundle: true, outfile: out, format: 'cjs', platform: 'node', jsx: 'automatic', loader: { '.js': 'jsx' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, logLevel: 'error' });
const T = require(out); fs.rmSync(out, { force: true });
let bad = 0;
const ok = (c, m, d = '') => { console.log((c ? '  PASS ' : '  FAIL ') + m + (c || !d ? '' : ' — ' + String(d).slice(0, 300))); if (!c) bad++; };
const hatches = [{ center: 1, deck: 3, hold: 2, show: { deck: 3, hold: 2, deckPlan: 0, holdPlan: 0 } }];   // 5.85-03: 보일 수(show)는 useBayView.shownHatches 가 늘 붙인다
const work2 = { bay: { hatches, go() {}, titleOf: (c) => String(c) } };
const base = { follow: false, live: { bay: null }, zoom: 1, setZoom() {}, bayMode: null, isWide: true, overlay: { termOnly: 0 }, fol: {}, gridBay: null, bmPhone: false,
  manualOn: false, bayViewProps: { work2 }, listPlace: null, pages: null, setPreset() {} };
const noBay = { bayViewProps: { work2: { bay: { ...work2.bay, hatches: [] } } } };
const listOnly = { ...noBay, listPlace: { n: 3 }, pages: [{ bayKey: '(02)01', even: 2, odd: 1 }] };
const first = (s) => (s.match(/<span>([^<]*)<\/span>/) || [])[1] || '';
const run = (p) => { const v = { ...base, ...p }; return { bar: first(T.html(T.React.createElement(T.BayToolsNew, v))), empty: T.html(T.React.createElement(T.BayEmptyNew, v)) }; };
let r = run({});
ok(r.bar === '아래에서 장을 고르세요' && /data-w2-hatchpick/.test(r.empty), '자동 — 장 고르기 판이 그림 칸 안(도구 줄 아래)에 있으면 «아래에서»', r.bar);
r = run(listOnly);
ok(r.bar === '아래에서 베이를 고르세요' && /data-bayview-listonly-page/.test(r.empty), '리스트만 선적 — 빈 베이 단추가 도구 줄 아래', r.bar);
r = run({ ...listOnly, manualOn: true });
ok(r.bar === '아래에서 베이를 고르세요' && /data-bayview-listonly-page/.test(r.empty), '리스트만 선적 · 새 수동 — 빈 베이 단추가 도구 줄 아래', r.bar);
r = run({ manualOn: true });
ok(r.bar === '왼쪽에서 베이를 고르세요' && !/data-w2-hatchpick/.test(r.empty), '새 수동 — 베이 고르기는 왼쪽 칸', r.bar);
r = run(noBay);
ok(r.bar === '왼쪽에서 베이를 고르세요', '그림 칸에 고를 것이 없으면 왼쪽 칸', r.bar);
r = run({ gridBay: 1 });
ok(r.bar === '터미널 기준 지금 자리 — 왼쪽에서 베이를 고르면 바뀝니다', '터미널 그림이 먼저 뜬 때 — 고르는 단추는 왼쪽 칸', r.bar);
r = run({ gridBay: 1, live: { bay: 1 } });
ok(r.bar === '고른 장', '장을 고른 뒤 — 어느 칸에서 골랐든 맞는 말', r.bar);
const old = (p) => first(T.html(T.React.createElement(T.BayToolsOld, { ...base, ...p })));
ok(old({}) === '위 칸에서 베이를 고르세요' && old({ live: { bay: 1 }, gridBay: 1 }) === '위 칸에서 고른 장' && old({ gridBay: 1 }) === '터미널 기준 지금 자리 — 위 칸에서 베이를 고르면 바뀝니다', '옛 화면 글은 그대로');
console.log(bad ? `✗ 실패 ${bad}` : '✓ 도구 줄 글 연막 통과');
process.exit(bad ? 1 : 0);
