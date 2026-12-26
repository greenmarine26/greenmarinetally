// «끝난 배» 연막검사의 화면 부분(smoke_done2.cjs 가 부른다) — 끈 화면이 앞 판과 같은가 · 두 판의 쓰기와 파일이 같은가 · 새 화면의 잠금·줄 수·되돌아오기.
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

module.exports = async ({ ROOT, BASE, ok }) => {
  const { JSDOM, VirtualConsole } = require(path.join(ROOT, 'node_modules', 'jsdom'));
  const esbuild = require(path.join(ROOT, 'node_modules', 'esbuild'));
  const tick = (ms = 5) => new Promise((r) => setTimeout(r, ms));
  const bundle = async ({ old = false, broken = false, spy = false } = {}) => (await esbuild.build({
    entryPoints: [path.join(ROOT, 'tools/smoke_done2.jsx')], bundle: true, write: false, format: 'iife', platform: 'browser', jsx: 'automatic',
    loader: { '.jsx': 'jsx', '.json': 'json', '.png': 'dataurl' }, external: ['fs', 'path', 'url'], logLevel: 'silent', absWorkingDir: ROOT,
    define: { 'process.env.NODE_ENV': '"development"', 'import.meta.url': '"file:///x"' },
    plugins: [{ name: 'done2', setup(b) {
      //  memfb 를 한 겹 싸서 시험이 읽기·쓰기 한 번을 실패·지연·끼워넣기 할 수 있게 한다(window.__hook).
      b.onResolve({ filter: /^firebase\// }, () => ({ path: 'hook', namespace: 'hook' }));
      b.onLoad({ filter: /.*/, namespace: 'hook' }, () => ({ resolveDir: path.join(ROOT, 'src/sandbox'), loader: 'js', contents: "import * as M from './memfb.js'; export * from './memfb.js';\n" + ['set', 'get', 'remove', 'runTransaction'].map((n) => `export function ${n}(r, ...a) { const h = window.__hook; const x = h && h('${n}', r.path); return x || M.${n}(r, ...a); }`).join('\n') }));
      b.onResolve({ filter: /^pdfjs-dist/ }, () => ({ path: 'pdf', namespace: 'empty' }));
      b.onLoad({ filter: /.*/, namespace: 'empty' }, () => ({ contents: 'export const GlobalWorkerOptions = {}; export const getDocument = () => null; export default "";', loader: 'js' }));
      if (old) b.onLoad({ filter: /src\/pages\/ChiefDashboard\.jsx$/ }, () => ({ contents: cp.execFileSync('git', ['show', `${BASE}:src/pages/ChiefDashboard.jsx`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8 }), loader: 'jsx', resolveDir: path.join(ROOT, 'src/pages') }));
      //  마감 줄의 셈 함수를 부른 항차를 적는다(함수 모양은 늘 같은 하나).
      if (spy) b.onLoad({ filter: /src\/pages\/ChiefDashboard\.jsx$/ }, (a) => { const s = fs.readFileSync(a.path, 'utf8'), from = 'countOf={progressCountsOf}'; if (!s.includes(from)) throw new Error('셈을 넘기는 자리가 없다'); return { contents: s.replace(from, 'countOf={window.__spy || (window.__spy = (k, v) => { (window.__counted || (window.__counted = [])).push(k); return progressCountsOf(k, v); })}'), loader: 'jsx', resolveDir: path.join(ROOT, 'src/pages') }; });
      if (broken) b.onLoad({ filter: /src\/done2\/DoneTable\.jsx$/ }, () => ({ contents: 'export default function X() { if (!window.__healed) throw new Error("일부러"); return null; }', loader: 'jsx' }));
    } }],
  })).outputFiles[0].text;

  const NOW = Date.parse('2026-12-23T22:05:00+09:00');
  const cn = (i, extra) => [`AAAU00000${10 + i}`, { cn: `AAAU00000${10 + i}`, pod: 'KRPTK', pol: 'CNDLC', iso: '22G1', fe: 'F', op: 'DWS', wt: 20000, bay: '02', row: '01', tier: '82', ...extra }];
  const side = (at, pod) => { const list = [0, 1, 2].map((i) => cn(i, pod ? { pod, pol: 'KRPTK' } : {})); return { ediContainers: Object.fromEntries(list), completed: Object.fromEntries(list.map(([k]) => [k, { at, by: '가' }])) }; };
  const voyage = (more = {}) => ({ info: { vsl: 'ATPR', voy_d: '2657E', voy_l: '2657W', imo: '9000001', dischargeDone: true, dischargeDoneAt: NOW - 600000, loadingDone: true, loadingDoneAt: NOW - 360000, ...more }, discharge: side(NOW - 600000), loading: side(NOW - 360000, 'CNDLC') });
  const VOY = { ATPR_2657E: voyage() };
  const meta = (d, l, at) => ({ discharge_ptk: d, loading_ptk: l, completed_at: at, vsl: 'ATPR' });
  const many = Object.fromEntries(Array.from({ length: 542 }, (_, i) => [`S${i % 40}_${1000 + i}E`, meta(10, 5, NOW - i * 8 * 3600000)]));
  const DB = () => ({ ships: { X: { voyages: { ATPR_2650E: meta(3, 3, NOW - 86400000) } } }, archive: { ATPR_2650E: { ...voyage(), _archivedAt: NOW - 86400000 } }, tally_pending: { ATPR_2650E: { vsl: 'ATPR', voy_d: '2657E', voy_l: '2657W', archivedAt: NOW - 86400000, tallyMadeAt: 0 } } });

  const net = { rest: 0, outside: [] };
  function open(code, { on = false, width = 1600, db = DB(), large = false } = {}) {
    const errs = [], vc = new VirtualConsole();
    vc.on('error', (...a) => errs.push(a.map(String).join(' ').slice(0, 300)));
    vc.on('jsdomError', (e) => errs.push(String((e && e.message) || e)));
    const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/', virtualConsole: vc });
    const W = dom.window;
    W.innerWidth = width; W.Element.prototype.scrollIntoView = () => {};
    W.matchMedia = (q) => ({ matches: /reduce/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
    W.confirm = () => true; W.alert = () => {}; W.prompt = (_m, d) => d;
    //  REST 는 전부 가로채 메모리 값으로 답한다. 그 밖의 통로(XHR·웹소켓·다른 주소)는 세고 막는다 — 실 DB 로 나가는 길이 없다.
    const rest = [];
    W.fetch = async (url) => {
      const m = String(url).match(/^https:\/\/[^/]*firebasedatabase\.app\/(.*)\.json(\?shallow=true)?$/);
      if (!m) { if (/^(https?|wss?):/.test(String(url))) net.outside.push(String(url)); throw new Error('연막검사 — 실 요청 금지'); }
      const p = m[1].split('/').map(decodeURIComponent).join('/');
      rest.push(p); net.rest++;
      if (W.__rest) { const r = await W.__rest(p); if (r) return r; }
      let v = W.__sbx.db; for (const k of p.split('/')) v = v == null ? undefined : v[k];
      const j = v == null ? null : !m[2] ? JSON.parse(JSON.stringify(v)) : Object.fromEntries(Object.keys(v).map((k) => [k, true]));
      return { ok: true, status: 200, json: async () => j };
    };
    W.XMLHttpRequest = class { constructor() { net.outside.push('XHR'); throw new Error('금지'); } };
    W.WebSocket = class { constructor() { net.outside.push('WS'); throw new Error('금지'); } };
    const files = [], blobs = [];
    W.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:' + (blobs.length - 1); };
    W.URL.revokeObjectURL = () => {};
    W.HTMLAnchorElement.prototype.click = function () { if (this.download) files.push({ name: this.download, blob: blobs[Number(String(this.href).split(':')[1])] }); };
    W.eval(`const R = Date; const T = ${NOW}; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } };`);
    const tops = Object.keys(db).concat(['inspectors', 'config', 'ship_bay_dict', 'reports', 'shipPolicies', 'ship_policies', 'staffList', 'portMis', 'collector_heartbeat']);
    W.__sbx = { db: JSON.parse(JSON.stringify(db)), top: Object.fromEntries(tops.map((t) => [t, 'ok'])), subs: [], log: [], seq: 0 };
    if (on) W.localStorage.setItem('t1_scr_done', '1');
    if (large) { W.localStorage.setItem('master_text_size_v1', '2'); W.document.documentElement.setAttribute('data-text', 'large'); }
    W.eval(code);
    return { W, errs, files, rest, d: W.__d };
  }
  const settle = async (s) => { let last = '', same = 0; for (let i = 0; i < 600 && same < 6; i++) { await tick(); const h = s.W.document.body.innerHTML; if (h === last) same++; else { same = 0; last = h; } } return last; };
  const q = (s, sel) => s.W.document.querySelector(sel);
  const qa = (s, sel) => [...s.W.document.querySelectorAll(sel)];
  const click = async (s, el) => { if (!el) return false; el.click(); await settle(s); return true; };
  const btn = (s, re) => qa(s, '#root button').find((x) => re.test(x.textContent));
  const tab = async (s, id) => click(s, q(s, `[data-chief-tab="${id}"]`));
  const draw = async (s, who, v = VOY) => { s.d.dev({ 홍길동: { name: '홍길동' } }); s.d.roles({ 가수석: '수석검수' }); s.d.draw(JSON.parse(JSON.stringify(v)), who); await settle(s); };
  const writes = (s) => JSON.stringify(s.d.sbx.state.log.map((x) => [x.op, x.path, x.val]));
  const text = (s, f) => new Promise((res) => { const r = new s.W.FileReader(); r.onload = () => res(Buffer.from(r.result)); r.readAsArrayBuffer(f.blob); });
  const CHIEF = '가수석';   // 지어낸 이름 — draw() 가 서버 명단에 수석검수로 넣는다

  const oldCode = await bundle({ old: true }), newCode = await bundle(), brokenCode = await bundle({ broken: true });

  console.log('■ 끈 화면이 앞 판과 글자까지 같다');
  let cmp = 0; const diffs = [];
  for (const width of [1600, 1280, 390]) for (const who of [CHIEF, '홍길동']) {
    const sides = [open(oldCode, { width }), open(newCode, { width })];
    for (const s of sides) await draw(s, who);
    for (const id of ['board', 'progress', 'manage']) {
      const h = [];
      for (const s of sides) {
        await tab(s, id);
        for (const b of qa(s, '[data-fold] > button[aria-expanded="false"]')) await click(s, b);
        h.push(await settle(s));
      }
      cmp++; if (h[0] !== h[1]) { let i = 0; while (h[0][i] === h[1][i]) i++; diffs.push(`${width} ${who} ${id} @${i} 옛 «${h[0].slice(i - 60, i + 80)}» 새 «${h[1].slice(i - 60, i + 80)}»`); }
    }
  }
  ok(!diffs.length, `탭 셋 × 폭 셋 × 이름 둘 — ${cmp}번 같다`, diffs.slice(0, 2).join(' | '));

  console.log('■ 두 판의 [완료 저장] 쓰기');
  {
    const out = [];
    for (const [code, on] of [[oldCode, false], [newCode, false], [newCode, true]]) {
      const s = open(code, { on }); await draw(s, CHIEF); await tab(s, 'progress'); s.d.sbx.state.log.length = 0;
      if (on) { await click(s, q(s, '[data-done-save="ATPR_2657E"]')); await click(s, q(s, '[data-done-save-yes="ATPR_2657E"]')); }
      else { await click(s, btn(s, /수석 완료 저장/)); await click(s, btn(s, /^예$/)); }
      out.push({ w: writes(s), s });
    }
    ok(out[0].w.includes('archive/ATPR_2657E') && out[0].w === out[1].w, '지금 화면 — 옮긴 뒤에도 쓰기가 같다', out[1].w.slice(0, 200));
    ok(out[2].w === out[0].w, '새 화면 [완료 저장] — 지금 화면과 쓰기가 같다', out[2].w.slice(0, 200));
    ok(!!q(out[2].s, '[data-done-result="ok"]'), '새 화면 결과 줄');
  }
  console.log('■ [마감텔리] 파일과 쓰기');
  {
    const out = [];
    for (const [code, on] of [[oldCode, false], [newCode, false], [newCode, true]]) {
      const s = open(code, { on }); await draw(s, CHIEF); await tab(s, 'progress'); s.d.sbx.state.log.length = 0;
      if (on) await click(s, q(s, '[data-done-make="ATPR_2650E"]'));
      else { await click(s, q(s, '[data-fold="tally"] > button')); await click(s, btn(s, /^엑셀 생성$/)); }
      for (let i = 0; i < 400 && !s.d.sbx.state.log.some((x) => /tally_pending/.test(x.path)); i++) await tick(20);
      await settle(s);
      const f = [];
      for (const x of s.files) f.push([x.name, await text(s, x)]);
      out.push({ f, w: writes(s), s });
    }
    //  xlsx(zip)는 만든 시각이 들어가지만 시계를 묶었으므로 바이트까지 같아야 한다.
    const same = (a, b) => a.f.length === b.f.length && a.f.every((x, i) => x[0] === b.f[i][0] && x[1].equals(b.f[i][1]));
    ok(out[0].f.length >= 4 && same(out[0], out[1]) && out[0].w === out[1].w, `지금 화면 — 파일 ${out[0].f.length}개의 이름·바이트와 쓰기가 같다`, out.map((o) => o.f.map((x) => x[0] + ':' + x[1].length).join()).join(' / '));
    ok(same(out[0], out[2]) && out[0].w === out[2].w, '새 화면 [마감텔리] — 지금 화면과 바이트까지 같다', out.map((o) => o.f.map((x) => x[0] + ':' + x[1].length).join()).join(' / ') + ' ' + (q(out[2].s, '[data-done-result]') || {}).textContent);
  }
  console.log('■ 새 화면');
  {
    const s = open(newCode, { on: true }); await draw(s, CHIEF); await tab(s, 'progress');
    ok(q(s, '[data-chief-tab="progress"]').textContent.includes('끝난 배') && !!q(s, '[data-done2]') && !!q(s, '[data-done-closing="ATPR_2657E"] [data-done-save]'), '탭 글 · 새 화면 · «지금 마감할 배» 와 그 단추');
    await tab(s, 'manage');
    ok(!!q(s, '[data-done-cleanup]') && /작업 보고/.test(q(s, '[data-chief-root]').textContent), '[도구] 에 «작업 보고» 묶음과 정리 단추');
    await tab(s, 'progress'); await click(s, q(s, '[data-done-old]'));
    ok(!q(s, '[data-done2]') && !!q(s, '[data-chief-pane="progress"]') && s.W.localStorage.getItem('t1_scr_done') === null, '[지금 화면으로]');
    const db = DB(); db.ships = { X: { voyages: many } }; db.tally_pending = {};
    const m = open(newCode, { on: true, db }); await draw(m, CHIEF, {}); await tab(m, 'progress');
    { const el = q(m, '[data-done-search]'); Object.getOwnPropertyDescriptor(m.W.HTMLInputElement.prototype, 'value').set.call(el, 'E'); el.dispatchEvent(new m.W.Event('input', { bubbles: true })); await settle(m); }
    ok(qa(m, '[data-done-row]').length === 100 && !!q(m, '[data-done-more]') && /542항차/.test(q(m, '[data-done-counts]').textContent), '542줄에서 처음 그리는 줄 100', qa(m, '[data-done-row]').length);
    const g = open(newCode, { on: true }); await draw(g, '홍길동'); await tab(g, 'progress'); g.d.sbx.state.log.length = 0;
    const mk = q(g, '[data-done-make]'), sv = q(g, '[data-done-save]');
    if (mk) await click(g, mk); if (sv) await click(g, sv);
    ok(mk && sv && (mk.disabled && !q(g, '[data-done-save-yes]') && !g.d.sbx.state.log.some((x) => /archive|tally|voyages/.test(x.path))), '수석이 아니면 잠기고 눌러도 쓰기 0', writes(g).slice(0, 200));
    const k = open(brokenCode, { on: true }); await draw(k, CHIEF); await tab(k, 'progress');
    ok(!!q(k, '[data-done2-failed]') && !!q(k, '[data-chief-pane="progress"]'), '부품이 죽으면 지금 화면');
    ok(!s.errs.length && !m.errs.length, '새 화면에서 난 오류 없음', s.errs.concat(m.errs).slice(0, 2).join(' | '));
  }
  await require('./smoke_done2s3.cjs')({ ok, open, settle, q, qa, click, btn, tab, draw, writes, text, tick, DB, VOY, voyage, meta, NOW, CHIEF, oldCode, newCode });
  await require('./smoke_done2s5.cjs')({ ok, open, settle, q, qa, click, btn, tab, draw, writes, text, tick, DB, VOY, voyage, NOW, CHIEF, oldCode, newCode, brokenCode, spyCode: await bundle({ spy: true }), ROOT, VOYDIR: process.env.DONE2_VOY || '' });
  ok(net.outside.length === 0, `실 DB 로 나간 요청 0 — 가로챈 REST ${net.rest}건은 모두 메모리가 답했다`, net.outside.slice(0, 3).join(' '));
};
