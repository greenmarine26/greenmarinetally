// 5.49-01 빈 FR 묶음 — 양하 «자료별 대조» 에서 묶음 나머지를 «EDI 없음» 어긋남으로 다시 세지 않고, 묶음 목록을 접지 않고 대표번호 먼저 열한 자 전체로 보이는지 잰다.
//   실자료 PCSZ 2637E — RTDB voyages/PCSZ_2637E 읽기 사본(2026-12-10 07:36 KST · discharge.raw·loading·catosPlan·reports 뺌 — tools/fixtures_bundleview548_01.json). 실 Firebase 쓰기 없음.
//   검수사 2026-12-10 07:30 «PCSZ 번들 FR건 문제인데 이렇게 까지 보여줄 일인지?» · 07:35 «간단 명하게 13묶음만 보여지면 됩니다. 대표번호랑 부속번호 3자리만 보이는게 아니고 전체 번호가 기록되어야 합니다 중복이 있으면 안되니까요».
//   실행 — node tools/smoke_bundleview548_01.mjs (화면은 esbuild 로 묶어 jsdom 에 그린다).
import fs from 'fs';
import path from 'path';
import os from 'os';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { bundleRepsOf, foldBundleDone, foldCnChange } from '../src/utils.js';
import { runDiagnostics } from '../src/diagnostics.js';
import { reconcileSources, reconBundleText } from '../src/sourceRecon.js';
import { frBundlesOf } from '../src/tallyReport.js';
const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let fail = 0, n = 0; const ok = (c, m, d) => { n++; console.log(`${c ? '✓' : '✗'} ${m}${!c && d !== undefined ? ' — ' + JSON.stringify(d).slice(0, 400) : ''}`); if (!c) fail++; };
const clone = (o) => JSON.parse(JSON.stringify(o));
const RAW = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures_bundleview548_01.json'), 'utf8'));
const prep = (v) => foldBundleDone(foldCnChange(v));   // 들어오는 자리(firebase._postVoyage)와 같은 순서
const V = prep(clone(RAW));
const NOW = Date.parse('2026-12-10T07:36:00+09:00');
const diag = (v) => runDiagnostics({ nowMs: NOW, ediContainers: v.discharge.ediContainers, listRecords: v.discharge.records, mode: 'discharge', carrier: '', voyage: v, voyageKey: v.key });
const CN11 = /^[A-Z]{4}\d{7}$/;
const reps = bundleRepsOf(V, 'discharge');
const repSet = new Set(reps.map((b) => b.rep)), otherSet = new Set(reps.flatMap((b) => b.others));

console.log('[0] 실자료 모양 — 묶음 13곳 · 대표번호 13 · 나머지 39 · 터미널 배정 437 · 세관 476');
ok(reps.length === 13 && otherSet.size === 39, '묶음 13곳 · 나머지 39대(bundleRepsOf 한 벌)', [reps.length, otherSet.size]);

console.log('[1] 자료별 대조 — 묶음 나머지는 어긋남이 아니다');
const R = reconcileSources(V, 'discharge', { nowMs: NOW, voyageKey: V.key });
const allItems = R.groups.flatMap((g) => g.items.map((x) => x.cn));
ok(!allItems.some((cn) => otherSet.has(cn)), '어떤 어긋남 묶음에도 묶음 나머지가 없다(종전 «세관(·선사) 목록에만 — EDI 없음 39대»)', allItems.filter((cn) => otherSet.has(cn)).slice(0, 5));
ok(R.total === 0, `어긋남 0대(종전 39)`, R.total);
ok((R.bundleRest || []).length === 39 && R.bundleRest.every((x) => otherSet.has(x.cn) && repSet.has(x.rep)), '묶음 나머지 39대는 bundleRest 로 따로(대표번호와 짝)', (R.bundleRest || []).length);
ok(R.app === 476 && R.term.n === 437 && R.bundleExplained === 39 && R.gapRest === 0 && R.unknown === 0, '앱 476 · 터미널 437 · 묶음 설명 39 · 남은 차이 0(대수 그대로)', [R.app, R.term.n, R.bundleExplained, R.gapRest, R.unknown]);

console.log('[2] 알림 한 줄 — 정보 · 소리 없음 · 묶음 자리 나열 없음');
const A = diag(V); const sr = A.find((a) => a.code === 'source_recon');
ok(sr && sr.level === 'info', '수준 정보(종전 경고)', sr && sr.level);
ok(sr && sr.voice === '' && sr.count === 0, '음성 없음 · 주의 수 0', sr && [sr.voice, sr.count]);
ok(sr && /빈 FR 4대 한 묶음 13곳/.test(sr.msg) && !/외 3/.test(sr.msg) && !/06\/01\/86/.test(sr.msg) && !/SKHU\d{7}/.test(sr.msg), '«빈 FR 4대 한 묶음 13곳 — …» 만 · «06/01/86 SKHU4600537 외 3 · …» 없음', sr && sr.msg);
ok(sr && sr.msg.startsWith('터미널 배정 437(+39) = 앱 476 · 빈 FR 4대 한 묶음 13곳 — 터미널은 한 묶음을 1대로 세어 39대 적게 셈'), '한 줄 «터미널 배정 437(+39) = 앱 476 · 빈 FR 4대 한 묶음 13곳 — …»', sr && sr.msg);
ok(!A.some((a) => a.code === 'list_extra') && A.some((a) => a.code === 'bundle_member' && a.count === 39 && a.level === 'info'), '5.47 안내 «빈 FR 묶음 13곳 — … 나머지 39대» 그대로 · EDI 밖 경고 없음');
ok(!reconBundleText(R).includes('('+'06'), 'reconBundleText 에 자리 괄호 없음', reconBundleText(R));

console.log('[3] 묶음 줄 모양(bundleView) — 13줄 · 대표 맨 앞 · 열한 자 · 중복 없음 · 캐시 묶음 객체 그대로');
const BV = R.bundleView || [];
ok(BV.length === 13, '13줄', BV.length);
ok(BV.every((b) => b.rep && repSet.has(b.rep) && b.cns[0] === b.rep && b.cns.length === 4), '줄마다 대표번호가 맨 앞 · 4대', BV.map((b) => [b.rep, b.cns[0]]).slice(0, 3));
const allCn = BV.flatMap((b) => b.cns);
ok(allCn.length === 52 && new Set(allCn).size === 52 && allCn.every((cn) => CN11.test(cn)), '번호 52개 모두 열한 자 · 중복 없음', [allCn.length, new Set(allCn).size]);
const FB = frBundlesOf(V, 'discharge');
ok(FB === R.bundles && FB.every((b) => !('rep' in b)), 'frBundlesOf 캐시 묶음 객체에 손대지 않음(rep 키 없음)');
ok(reps.find((b) => b.no === '1') && BV.some((b) => b.rep === 'SKHU4602479'), '1번 묶음 대표 SKHU4602479(엑셀 «대표번호»)');

console.log('[4] 손대지 않을 곳 — 묶음 서류 없는 배 · 묶음 나머지가 아닌 어긋남 · 대표를 못 가리는 묶음');
{ const v = clone(RAW); delete v.bundleList; const r = reconcileSources(prep(v), 'discharge', { nowMs: NOW, voyageKey: v.key });
  const g1 = r.groups.find((g) => g.key === 'g1');
  ok(g1 && g1.items.length === 39 && r.total === 39 && !(r.bundleRest || []).length, '묶음 서류 없으면 종전대로 «세관(·선사) 목록에만 — EDI 없음 39대»', [g1 && g1.items.length, r.total]); }
{ const v = clone(RAW); const cn = 'TEST1234565'; v.discharge.records[cn] = { ...v.discharge.records[[...otherSet][0]], cn }; delete v.discharge.records[cn]._bundleOf;
  const r = reconcileSources(prep(v), 'discharge', { nowMs: NOW, voyageKey: v.key });
  const all = r.groups.flatMap((g) => g.items.map((x) => x.cn));
  ok(all.length === 1 && all[0] === cn && r.total === 1, '묶음 밖 컨이 세관에만 있으면 그 1대는 종전대로 어긋남', all);
  const s = diag(prep(v)).find((a) => a.code === 'source_recon'); ok(s && s.level === 'warning', '그때 알림은 경고', s && s.level); }
{ const v = clone(RAW); const g0 = (v.bundleList.groups[0] || Object.values(v.bundleList.groups)[0]); const two = g0.cns.filter((cn) => !repSet.has(String(cn).toUpperCase()))[0];
  const base = Object.values(v.discharge.ediContainers).find((c) => c && repSet.has(String(c.cn).toUpperCase()));
  v.discharge.ediContainers[two] = { ...base, cn: two };   // 이 묶음은 EDI 에 두 대 — 대표를 못 가림
  const vv = prep(v); const r = reconcileSources(vv, 'discharge', { nowMs: NOW, voyageKey: v.key });
  const row = (r.bundleView || []).find((b) => b.cns.includes(two));
  ok(row && row.rep === '', 'EDI 에 두 대 든 묶음은 대표 표시 없음(번호만)', row);
  ok((r.bundleView || []).filter((b) => b.rep).length === 12, '나머지 12곳은 대표 표시', (r.bundleView || []).filter((b) => b.rep).length); }
{ const v = clone(RAW); const g0 = (v.bundleList.groups[0] || Object.values(v.bundleList.groups)[0]); const oth = g0.cns.find((cn) => otherSet.has(String(cn).toUpperCase()));
  delete v.discharge.records[oth]._customs; v.discharge.records[oth].iso_carrier = v.discharge.records[oth].iso_carrier || 'X';
  const r = reconcileSources(prep(v), 'discharge', { nowMs: NOW, voyageKey: v.key }); const all = r.groups.flatMap((g) => g.items.map((x) => x.cn));
  ok(all.includes(oth), '묶음 나머지라도 세관 밖이면(EDI 없음 말고 다른 어긋남) 종전대로 어긋남', all); }

console.log('[4b] 묶음 서류가 깨졌거나 묶음으로 차이가 안 맞으면 — 묶음 칸에 안 그려지는 컨은 어긋남 목록에 남는다(번호가 사라지지 않는다 · 5.49-01 돌려보냄)');
const seen = (r) => { const s = new Set(r.groups.flatMap((g) => g.items.map((x) => x.cn))); if (r.bundleExplained > 0) for (const b of (r.bundleView || [])) for (const cn of b.cns) s.add(String(cn).toUpperCase()); return s; };
const grpArr = (v) => (Array.isArray(v.bundleList.groups) ? v.bundleList.groups : Object.values(v.bundleList.groups));
{ const v = clone(RAW); const gs = grpArr(v); gs[0].cns = [...gs[0].cns, gs[1].cns.find((cn) => otherSet.has(String(cn).toUpperCase()))];   // 같은 컨이 두 묶음에
  const r = reconcileSources(prep(v), 'discharge', { nowMs: NOW, voyageKey: v.key }); const sn = seen(r);
  ok([...otherSet].every((cn) => sn.has(cn)), `같은 컨 두 묶음 — 나머지 39대가 묶음 칸이나 어긋남 목록에 다 보인다(묶음 칸 ${r.bundleExplained > 0 ? (r.bundleView || []).length : 0}줄 · 어긋남 ${r.total})`, [...otherSet].filter((cn) => !sn.has(cn)).slice(0, 5));
  ok((r.bundleRest || []).every((x) => (r.bundleView || []).some((b) => b.cns.includes(x.cn))) && (r.bundleRest.length === 0 || r.bundleExplained > 0), '빼낸 컨(bundleRest)은 모두 그려지는 묶음 줄 안에 있다', (r.bundleRest || []).length); }
{ const v = clone(RAW); const gs = grpArr(v); const dup = { ...gs[gs.length - 1], no: '99' }; if (Array.isArray(v.bundleList.groups)) v.bundleList.groups.push(dup); else v.bundleList.groups['_dup'] = dup;   // 한 묶음 두 번
  const r = reconcileSources(prep(v), 'discharge', { nowMs: NOW, voyageKey: v.key }); const sn = seen(r);
  ok([...otherSet].every((cn) => sn.has(cn)), `한 묶음 두 번 — 나머지 39대가 다 보인다(묶음 칸 ${r.bundleExplained > 0 ? (r.bundleView || []).length : 0}줄 · 어긋남 ${r.total})`, [...otherSet].filter((cn) => !sn.has(cn)).slice(0, 5));
  ok((r.bundleRest || []).every((x) => (r.bundleView || []).some((b) => b.cns.includes(x.cn))) && (r.bundleRest.length === 0 || r.bundleExplained > 0), '빼낸 컨은 모두 그려지는 묶음 줄 안에 있다', (r.bundleRest || []).length); }
{ const v = clone(RAW); const gs = grpArr(v); const two = gs[0].cns.find((cn) => otherSet.has(String(cn).toUpperCase()));
  const base = Object.values(v.discharge.ediContainers).find((c) => c && repSet.has(String(c.cn).toUpperCase())); v.discharge.ediContainers[two] = { ...base, cn: two }; v.info.planDis = 438;   // EDI 2대 + 배정 438
  const r = reconcileSources(prep(v), 'discharge', { nowMs: NOW, voyageKey: v.key }); const sn = seen(r);
  const exp = [...otherSet].filter((cn) => cn !== String(two).toUpperCase());   // EDI 에 넣은 한 대는 어긋남이 아니다
  ok(exp.every((cn) => sn.has(cn)), `EDI 2대 + 배정 438(묶음으로 차이 안 맞음) — 나머지가 다 보인다(묶음 설명 ${r.bundleExplained} · 어긋남 ${r.total} · 묶음 나머지로 뺀 것 ${(r.bundleRest || []).length})`, exp.filter((cn) => !sn.has(cn)).slice(0, 5));
  ok(r.bundleExplained > 0 || (r.bundleRest || []).length === 0, '묶음 칸이 안 그려지면 빼낸 컨 0', [r.bundleExplained, (r.bundleRest || []).length]); }

console.log('[5] 화면 — 주의 박스(DiagnosticsPanel)를 jsdom 에 그려 잰다');
const esbuild = require(path.join(ROOT, 'node_modules/esbuild'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bv548-'));
const entry = path.join(ROOT, 'tools', `_bv548_entry_${process.pid}.jsx`);
fs.writeFileSync(entry, `import React from 'react'; import { createRoot } from 'react-dom/client'; import { act } from 'react'; import DiagnosticsPanel from '../src/components/DiagnosticsPanel.jsx';\nwindow.__T = { React, createRoot, act, DiagnosticsPanel };\n`);
const out = path.join(tmp, 'b.js');
try {
  esbuild.buildSync({ entryPoints: [entry], bundle: true, outfile: out, format: 'iife', platform: 'browser', jsx: 'automatic', loader: { '.jsx': 'jsx', '.png': 'dataurl', '.json': 'json' }, logLevel: 'error', define: { 'process.env.NODE_ENV': '"development"' }, external: ['fs', 'path', 'url'],
    alias: { 'firebase/app': path.join(ROOT, 'tools/stub_fbdb_mem.js'), 'firebase/database': path.join(ROOT, 'tools/stub_fbdb_mem.js'), 'firebase/storage': path.join(ROOT, 'tools/stub_fbdb_mem.js'), 'pdfjs-dist/build/pdf': path.join(ROOT, 'tools/stub_pdfjs.js') } });
} finally { fs.rmSync(entry, { force: true }); }
const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
const W = dom.window; W.speechSynthesis = { speak() {}, cancel() {}, getVoices() { return []; } }; W.IS_REACT_ACT_ENVIRONMENT = true; W.MessageChannel = MessageChannel;
const _warn = console.warn, _err = console.error; console.warn = () => {}; console.error = () => {};
W.eval(fs.readFileSync(out, 'utf8'));
fs.rmSync(tmp, { recursive: true, force: true });
const T = W.__T;
const opened = [];
const draw = async (alerts) => { const el = W.document.createElement('div'); W.document.body.appendChild(el); const root = T.createRoot(el);
  await T.act(async () => { root.render(T.React.createElement(T.DiagnosticsPanel, { alerts, autoSpeak: false, onToggleSpeak() {}, onOpenContainer: (cn) => opened.push(cn) })); });
  const btn = [...el.querySelectorAll('button')].find((b) => b.querySelector('svg') && !b.title); await T.act(async () => { btn.dispatchEvent(new W.MouseEvent('click', { bubbles: true })); });   // 펼치기(접기 ▾)
  return el; };
const el = await draw(A);
const grp = el.querySelector('[data-recon-group="bundle"]');
ok(!!grp, '빈 FR 묶음 묶음이 보인다');
const rows = grp ? [...grp.querySelectorAll('[data-recon-bundle]')] : [];
ok(rows.length === 13, '13줄 전부(«나머지 보기» 로 접지 않음)', rows.length);
ok(grp && !grp.querySelector('[data-trunc-toggle]'), '«… 외 3곳 — 나머지 보기» 단추 없음');
ok(rows.every((r) => { const b = [...r.querySelectorAll('[data-recon-bundle-cn]')]; return b.length === 4 && b[0].hasAttribute('data-recon-rep') && /^대표/.test(b[0].textContent) && b.slice(1).every((x) => !x.hasAttribute('data-recon-rep')); }), '줄마다 첫 번호에 «대표» · 나머지 셋은 표시 없음');
const shown = rows.flatMap((r) => [...r.querySelectorAll('[data-recon-bundle-cn]')].map((b) => (b.querySelector('[aria-label]') || {}).getAttribute?.('aria-label') || ''));
ok(shown.length === 52 && shown.every((s) => CN11.test(s)) && new Set(shown).size === 52, '번호 52개 열한 자 전체 · 중복 없음', shown.slice(0, 5));
ok(rows.every((r) => { const t = r.textContent.replace(/\s/g, ''); return [...r.querySelectorAll('[data-recon-bundle-cn]')].every((b) => t.includes(b.getAttribute('data-recon-bundle-cn'))); }), '글자로도 열한 자 전체가 찍힌다');
const firstCn = rows[0].querySelector('[data-recon-bundle-cn]');
await T.act(async () => { firstCn.dispatchEvent(new W.MouseEvent('click', { bubbles: true })); });
ok(opened[0] === firstCn.getAttribute('data-recon-bundle-cn'), '번호를 누르면 컨 상세(onOpenContainer)', opened);
ok(!el.querySelector('[data-recon-group="g1"]'), '«세관(·선사) 목록에만 — EDI 없음» 목록 없음(종전 39줄)');
{ const v = clone(RAW); const g0 = (v.bundleList.groups[0] || Object.values(v.bundleList.groups)[0]); const two = g0.cns.filter((cn) => !repSet.has(String(cn).toUpperCase()))[0];
  const base = Object.values(v.discharge.ediContainers).find((c) => c && repSet.has(String(c.cn).toUpperCase())); v.discharge.ediContainers[two] = { ...base, cn: two };
  const e2 = await draw(diag(prep(v)));
  const rr = [...e2.querySelectorAll('[data-recon-group="bundle"] [data-recon-bundle]')];
  const noRep = rr.filter((r) => !r.querySelector('[data-recon-rep]'));
  ok(rr.length === 13 && noRep.length === 1 && noRep[0].querySelectorAll('[data-recon-bundle-cn]').length === 4, '대표를 못 가리는 묶음 한 줄은 «대표» 없이 번호 넷만', [rr.length, noRep.length]); }
console.warn = _warn; console.error = _err;

console.log(fail ? `\n✗ ${fail}/${n}건 실패` : `\n✓ 5.49-01 빈 FR 묶음 표기 연막 ${n}/${n} 통과`);
process.exit(fail ? 1 : 0);
