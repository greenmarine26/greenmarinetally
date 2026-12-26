// 역할: «한 호기 완료 보고가 다른 호기 폰을 끝난 모드로 만든다»(총괄 지시 #15, 2026-12-25) 연막검사 — 판정 utils.craneModeDoneOf 와 자동 가이드 화면(해치 물음).
//   실자료는 OBWH 2819E·2817E · MCAP 649N · ATPR 2657W 의 보고·완료 시각·호기만(사람 이름·컨번호는 지움). firebase 는 가짜라 실 DB 통로가 없다. 실행 — node tools/smoke_craneend57302.cjs <repoRoot>.
'use strict';
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
const path = require('path');
const fs = require('fs');
const root = path.resolve(process.argv[2] || process.cwd());
const rd = (f) => { try { return fs.readFileSync(path.join(root, f), 'utf8'); } catch (e) { return ''; } };
const esb = require(path.join(root, 'node_modules/esbuild'));
const { JSDOM } = require(path.join(root, 'node_modules/jsdom'));
const FX = JSON.parse(rd('tools/fixtures/craneend57302.json'));
let n = 0, bad = 0;
const ok = (c, m, d) => { n++; console.log((c ? '  PASS ' : '  FAIL ') + m + (c || d === undefined ? '' : `\n        → ${JSON.stringify(d)}`)); if (!c) bad++; };
const part = async (name, fn) => { console.log(name); try { await fn(); } catch (e) { ok(false, `${name} — 검사가 끝까지 돌지 못했다`, String((e && e.message) || e)); } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const KST = (s) => new Date(s.replace(' ', 'T') + ':00+09:00').getTime();
const MIN = 60000;

const stubNames = () => {
  const s = new Set();
  for (const f of ['tools/fb_stub_search.js', 'src/firebase.js']) for (const m of rd(f).matchAll(/^export (?:const|async function|function) (\w+)/gm)) s.add(m[1]);
  return [...s];
};
const fbStub = { name: 'fbstub', setup(b) {
  b.onResolve({ filter: /(^|\/)firebase\.js$/ }, () => ({ path: 'fb', namespace: 'fbstub' }));
  b.onLoad({ filter: /.*/, namespace: 'fbstub' }, () => ({ loader: 'js', contents: stubNames().map((k) => {
    if (k === 'STORAGE_BAY') return "export const STORAGE_BAY = '__STG__';";
    if (k === 'db' || k === 'app') return `export const ${k} = {};`;
    return `export const ${k} = () => /^fbSubscribe|^fbListen|^fbWatch/.test('${k}') ? () => {} : Promise.resolve(null);`;
  }).join('\n') }));
} };
const sdkStub = { name: 'sdk', setup(b) {
  const names = {};
  const walk = (dir) => { for (const f of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const p = `${dir}/${f.name}`;
    if (f.isDirectory()) walk(p); else if (/\.jsx?$/.test(p)) for (const m of rd(p).matchAll(/import\s*\{([^}]*)\}\s*from\s*['"](firebase\/[\w-]+)['"]/g)) {
      const set = names[m[2]] || (names[m[2]] = new Set());
      for (const x of m[1].replace(/\/\/[^\n]*/g, '').split(',')) { const k = x.trim().split(/\s+as\s+/)[0]; if (k) set.add(k); }
    }
  } };
  walk('src');
  b.onResolve({ filter: /^firebase\// }, (a) => ({ path: a.path, namespace: 'sdk' }));
  b.onLoad({ filter: /.*/, namespace: 'sdk' }, (a) => ({ loader: 'js', contents: [...(names[a.path] || [])].map((k) => `export const ${k} = () => /^on[A-Z]/.test('${k}') ? () => {} : {};`).join('\n') }));
} };
const bundle = async (contents, browser) => (await esb.build({ stdin: { contents, resolveDir: path.join(root, 'src'), loader: 'jsx' }, bundle: true, write: false, logLevel: 'silent', jsx: 'automatic',
  loader: { '.js': 'jsx', '.jsx': 'jsx', '.png': 'dataurl', '.json': 'json', '.css': 'empty', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl' },
  platform: browser ? 'browser' : 'node', format: browser ? 'iife' : 'cjs', external: ['pdfjs-dist*'], plugins: [fbStub, sdkStub],
  define: { 'process.env.NODE_ENV': '"development"' }, nodePaths: [path.join(root, 'node_modules')] })).outputFiles[0].text;

//  자료 만들기
const rep = (at, equip, mode = 'discharge', extra = {}) => ({ type: 'work_status', action: `${mode}_done`, mode, equip, ts: at, ...extra });
const comp = (rows) => Object.fromEntries(rows.map((r, i) => [`C${i}`, r]));
const voy = (rows, reports, info = {}, mode = 'discharge') => ({ info, [mode]: { completed: comp(rows) }, reports: Object.fromEntries(reports.map((r, i) => [String(r.ts + i), r])) });
//  실자료를 그 시각까지만
const asOf = (key, T, extra = []) => {
  const S = FX[key];
  const cut = (m) => ({ completed: Object.fromEntries(Object.entries(S[m].completed).filter(([, c]) => Number(c.at) <= T)) });
  const reports = Object.fromEntries(Object.entries(S.reports).filter(([, r]) => Number(r.ts) <= T));
  for (const r of extra) reports[String(r.ts)] = r;
  return { info: S.info, discharge: cut('discharge'), loading: cut('loading'), reports };
};

(async () => {
  const m = { exports: {} };
  new Function('module', 'exports', 'require', await bundle("export * from './utils.js';", false))(m, m.exports, require);
  const f = m.exports.craneModeDoneOf;
  const T = KST('2026-12-25 10:00');
  const two = [{ at: T - 5 * MIN, equip: '1호기' }, { at: T - 2 * MIN, equip: '2호기' }];
  const done = (v, mode, eq, now = T) => f(v, mode, eq, now).done;

  await part('[0] 실패 갈래 — 깨진 자료·시각·되풀이', () => {
    ok(typeof f === 'function', '판정 함수 utils.craneModeDoneOf 가 있다');
    for (const v of [null, undefined, {}, { info: null, reports: null }, { reports: 'x' }, { reports: { a: null, b: 1 } }]) ok(done(v, 'discharge', '2호기') === false, `깨진 자료 ${JSON.stringify(v)} — 끝난 모드 아님, 던지지 않음`);
    const broken = voy([], [rep(T - MIN, '1호기')]); broken.discharge.completed = { a: null, b: 'x', c: { at: 'NaN', equip: {} } };
    ok(done(broken, 'discharge', '2호기') === false, '깨진 완료 기록 — 던지지 않고 2호기 그대로');
    const badCrew = voy(two, [rep(T - MIN, '1호기'), { type: 'crane_move', kind: 'withdraw', equip: '3호기', ts: T - MIN }], { berth: '동부두 15번선석', craneCrew: { x: null, '12-25 주간': 5 } });
    ok(done(badCrew, 'discharge', '2호기') === false, '깨진 조 등록 + 호기 이동 보고 — 던지지 않음');
    const v = voy(two, [rep(T - MIN, '1호기')]), before = JSON.stringify(v);
    const a = f(v, 'discharge', '2호기', T), b = f(v, 'discharge', '2호기', T);
    ok(JSON.stringify(a) === JSON.stringify(b) && JSON.stringify(v) === before, '두 번 불러도 같은 답 · 자료를 바꾸지 않는다');
  });

  await part('[1·2] 내 호기 보고 · 다른 호기 보고', () => {
    const v = voy(two, [rep(T - MIN, '1호기')]);
    ok(done(v, 'discharge', '1호기') === true, '내 호기(1호기)가 보고 — 끝난 모드');
    ok(done(v, 'discharge', '2호기') === false, '1호기만 보고 — 2호기는 하던 그대로');
    ok(f(v, 'discharge', '2호기', T).until === T - MIN + 60 * MIN, '그때 «저절로 끝나는 시각» 은 마지막 보고 + 60분');
    ok(done(v, 'loading', '1호기') === false, '다른 모드 보고는 세지 않는다');
    ok(done(voy(two, []), 'discharge', '1호기') === false, '보고가 없으면 끝난 모드 아님');
  });

  await part('[3] 정말 끝난 배', () => {
    ok(done(voy(two, [rep(T - 2 * MIN, '1호기'), rep(T - MIN, '2호기')]), 'discharge', '3호기') === true, '완료 기록이 있는 호기가 모두 보고 — 끝');
    const v = voy(two, [rep(T, '1호기')]);
    ok(done(v, 'discharge', '2호기', T + 59 * MIN) === false, '59분 — 아직');
    ok(done(v, 'discharge', '2호기', T + 60 * MIN) === true, '60분 — 끝');
    const later = voy([{ at: T + 30 * MIN, equip: '2호기' }], [rep(T, '1호기')]);
    ok(done(later, 'discharge', '2호기', T + 70 * MIN) === false && done(later, 'discharge', '2호기', T + 90 * MIN) === true, '마지막 완료가 보고보다 늦으면 그 완료부터 60분');
    ok(done(voy([], [rep(T - 61 * MIN, '1호기')]), 'discharge', '2호기') === true && done(voy([], [rep(T - MIN, '1호기')]), 'discharge', '2호기') === false, '완료 기록이 없으면 60분만 본다(빈 «모두» 로 끝내지 않는다)');
    ok(done(voy([{ at: T - MIN, src: 'term' }], [rep(T - MIN, '1호기')]), 'discharge', '2호기') === false, '호기 없는 터미널 기록만 — 모두 보고로 보지 않는다');
    ok(done(voy([{ at: T - MIN, src: 'term' }], [rep(T - 90 * MIN, '1호기')]), 'discharge', '2호기') === false, '호기 없는 터미널 기록도 «마지막 완료» 다');
    ok(done(voy([...two, { at: T - MIN, equip: '3호기', src: 'term' }], [rep(T - 2 * MIN, '1호기'), rep(T - MIN, '2호기')]), 'discharge', '4호기') === false, '터미널 반영 기록의 호기(3호기)도 보고해야 «모두»');
    ok(done(voy([...two, { at: T + MIN, equip: '3호기', src: 'edi' }], [rep(T - 2 * MIN, '1호기'), rep(T - MIN, '2호기')]), 'discharge', '4호기') === true, '마감 EDI 적용 기록은 호기·시각에 세지 않는다');
  });

  await part('[4] 배 전체 표식 · 호기 없는 보고 · 내 호기 모름', () => {
    for (const [mode, key] of [['discharge', 'inspectorDone'], ['loading', 'inspectorDone'], ['discharge', 'dischargeDone'], ['loading', 'loadingDone']]) ok(done(voy(two, [], { [key]: true }, mode), mode, '2호기') === true, `${key} → ${mode} 끝`);
    ok(done(voy(two, [], { dischargeDone: true }), 'loading', '2호기') === false, 'dischargeDone 은 선적을 끝내지 않는다(지금과 같다)');
    ok(done(voy(two, [rep(T - MIN, '')]), 'discharge', '2호기') === true, '호기가 안 적힌 완료 보고 — 배 전체 끝');
    for (const eq of ['', null, undefined]) ok(done(voy(two, [rep(T - MIN, '1호기')]), 'discharge', eq) === true, `내 호기 모름(${eq}) — 지금과 같다(끝)`);
  });

  await part('[5] 호기를 옮긴 사람 · 말한 때 · 거꾸로 · 취소', () => {
    ok(done(voy([{ at: T - 9 * MIN, equip: '1호기' }, { at: T - MIN, equip: '2호기' }], [rep(T - 5 * MIN, '1호기')]), 'discharge', '2호기') === false, '1호기 보고 뒤 2호기로 간 사람 — 지금 호기(2호기)로 본다');
    const said = voy([], [rep(T, '1호기', 'discharge', { saidAt: T - 120 * MIN })]);
    ok(done(said, 'discharge', '2호기') === true, '늦게 적은 보고 — 말한 때(saidAt)부터 60분');
    const rev = voy([], [rep(T - 90 * MIN, '1호기', 'discharge', { saidAt: T + 300 * MIN })]);
    ok(done(rev, 'discharge', '2호기') === true, '말한 때가 적은 때보다 늦으면(거꾸로) 적은 때로');
    const fut = voy([{ at: T + 500 * MIN, equip: '2호기' }], [rep(T - 90 * MIN, '1호기')]);
    ok(done(fut, 'discharge', '2호기') === false, '앞선 시각의 완료 — 던지지 않고 아직으로');
    const r1 = rep(T - 2 * MIN, '1호기'), r2 = rep(T - MIN, '2호기');
    ok(done(voy(two, [r1, { ...r2, cancelOf: 'x' }]), 'discharge', '3호기') === false, '취소를 알리는 보고(cancelOf)는 완료 보고로 세지 않는다');
    const c = voy(two, [r1, r2]); c.reports.z = { type: 'work_status', action: 'x', mode: 'discharge', cancelOf: String(T - MIN + 1), ts: T };
    ok(done(c, 'discharge', '3호기') === false && done(c, 'discharge', '2호기') === false, '취소된 보고(열쇠 지목)는 세지 않는다');
  });

  await part('[6] 실자료', () => {
    const k = (s) => KST('2026-' + s);
    let v = asOf('OBWH_2819E', k('12-16 15:33'));
    ok(done(v, 'discharge', '2호기', k('12-16 15:33')) === false, 'OBWH 2819E 15:33 — 1호기만 보고(15:21), 2호기는 그대로');
    ok(done(v, 'discharge', '1호기', k('12-16 15:33')) === true, 'OBWH 2819E — 1호기 폰은 끝');
    ok(done(asOf('OBWH_2819E', k('12-16 15:36')), 'discharge', '3호기', k('12-16 15:36')) === true, 'OBWH 2819E 15:36 — 두 호기 모두 보고');
    v = asOf('OBWH_2817E', k('12-14 15:05'));
    ok(done(v, 'discharge', '3호기', k('12-14 15:05')) === false && done(v, 'discharge', '3호기', k('12-14 16:30')) === true, 'OBWH 2817E — 1호기 15:04 보고 직후 3호기는 그대로, 한참 뒤엔 끝');
    v = asOf('MCAP_649N', k('12-20 21:40'));
    ok(done(v, 'discharge', '1호기', k('12-20 21:40')) === false, 'MCAP 649N 21:40 — 2호기만 보고(21:33), 1호기는 그대로');
    ok(done(asOf('MCAP_649N', k('12-21 08:00')), 'discharge', '1호기', k('12-21 08:00')) === true, 'MCAP 649N 다음 날 아침 뒤늦게 — 끝');
    //  ATPR — 04:21 1호기 철수(2호기로). 2호기가 마지막 완료 때 보고했다고 두면(원자료에는 완료 보고가 없어 이 한 줄만 지어 넣음) 철수한 1호기는 보고 안 해도 된다
    const t = k('12-24 10:01'), one = [rep(k('12-24 10:00'), '2호기', 'loading')];
    ok(done(asOf('ATPR_2657W', t, one), 'loading', '3호기', t) === true, 'ATPR 2657W — 철수한 1호기(동방 짐작 호기 실적 포함)는 «모두» 에서 뺀다');
    const noMove = asOf('ATPR_2657W', t, one); noMove.reports = { x: one[0] };
    ok(done(noMove, 'loading', '3호기', t) === false, 'ATPR 2657W — 철수 보고가 없으면 1호기가 보고해야 «모두»');
  });

  await part('[7] 화면 — XTPG 545W 선적 홀드 끝 «해치커버 클로즈» 물음(내 호기 2호기)', async () => {
    const code = await bundle(`
      import React from 'react';
      import { createRoot } from 'react-dom/client';
      import GuidedWorkPanel from './components/GuidedWorkPanel.jsx';
      import { isPyeongtaekPort } from './utils.js';
      import FX from '../tools/fixtures/hatchequip44501.json';
      window.__fbShipBayDict = { XTPG: FX.xtpg.dict };
      const root = createRoot(document.getElementById('root')); let seq = 0;
      window.__render = (T, extra, same) => {
        const S = FX.xtpg, L = S.loading, out = new Map();
        for (const e of Object.values(L.ediContainers || {})) if (e && e.cn) out.set(e.cn, { ...e });
        for (const [cn, r] of Object.entries(L.records || {})) { const c = out.get(cn) || { cn }; for (const [k, v] of Object.entries(r || {})) if (v !== '' && v != null && typeof v !== 'object') c[k] = v; if (r && r.bay_actual) { c.bay = r.bay_actual; c.row = r.row_actual || c.row; c.tier = r.tier_actual || c.tier; } out.set(cn, c); }
        const completed = Object.fromEntries(Object.entries(L.completed || {}).filter(([, v]) => v && Number(v.at) <= T));
        const all = [...out.values()].map((c) => ({ ...c, l4: String(c.cn).slice(-4), _mode: 'loading', _ptk: !!(L.records || {})[c.cn] || isPyeongtaekPort(c.pol), _comp: completed[c.cn] || null }));
        const reports = {};
        for (const [k, r] of Object.entries(S.reports || {})) if (Number(r.ts) <= T && !(r.type === 'hatch' && r.action === 'close' && Math.abs(Number(r.ts) - Date.parse('2026-10-22T23:01:20+09:00')) < 60000)) reports[k] = r;
        for (const r of extra) reports[String(r.ts)] = r;
        if (!same) seq++;
        root.render(<GuidedWorkPanel key={seq} voyage={{ info: { ...S.info }, loading: { ediContainers: L.ediContainers, completed, records: L.records }, reports }} voyageKey="XTPG_545E" inspector="검수원2" allContainers={all} workFilter="loading" onSwitchManual={() => {}} />);
      };`, true);
    const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
    const w = dom.window, errs = [];
    w.addEventListener('error', (e) => errs.push(e.message));
    w.localStorage.setItem('gm_equip_no', '2호기');
    w.alert = () => {};
    const at = Date.parse('2026-10-22T23:02:00+09:00');
    w.eval(`window.__now = ${at}; Date.now = () => window.__now;`);
    w.eval(code);
    const doc = w.document, txt = () => doc.body.textContent || '';
    const click = (el) => el && el.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    const btn = (re) => [...doc.querySelectorAll('button')].find((b) => re.test((b.textContent || '').trim()) && !b.disabled);
    const BANNER = /이 베이 홀드 선적 완료!/;
    const enter = async (extra) => {
      w.__render(at, extra); await wait(300);
      click([...doc.querySelectorAll('button')].find((x) => { const d = x.querySelector('div.font-bold'); const mm = d && /^B([\d·]+)$/.exec((d.textContent || '').trim()); return mm && mm[1].split('·').includes('1'); })); await wait(300);
      if (/작업할 단을 선택하세요/.test(txt())) click(btn(/^🔵 데크/));
      await wait(400);
      return BANNER.test(txt());
    };
    const d = (eq, ago = MIN) => ({ type: 'work_status', action: 'loading_done', mode: 'loading', equip: eq, ts: at - ago });
    ok(await enter([]) === true, '보고 없음 — 물음이 뜬다');
    ok(await enter([d('2호기')]) === false, '내 호기 완료 보고 — 물음이 안 뜬다');
    ok(await enter([d('3호기')]) === true, '다른 호기(3호기)만 보고 — 물음이 그대로 뜬다');
    click(btn(/해치커버 클로즈 → 데크 계속/)); await wait(400);
    ok(!/이미 완료된 작업입니다/.test(txt()) && !!doc.querySelector('[data-hatch-ok], [data-hatch-count]'), '다른 호기만 보고 — 누르면 «이미 완료» 없이 장수 확인 창');
    //  화면을 켜 둔 채 60분 — 새 자료가 안 와도 끝난 모드로 넘어간다
    const last = Math.max(...Object.values(JSON.parse(rd('tools/fixtures/hatchequip44501.json')).xtpg.loading.completed).map((c) => Number(c.at)).filter((t) => t <= at));
    const t59 = Math.max(last, at - MIN) + 60 * MIN - 700;   // 마지막 완료와 마지막 보고 가운데 늦은 쪽
    w.__now = t59;
    ok(await enter([d('3호기')]) === true, '마지막 완료·보고 뒤 59분 59초 — 아직 뜬다');
    w.__now = t59 + 2000; await wait(2000);
    ok(!BANNER.test(txt()), '켜 둔 화면도 60분이 지나면 물음이 사라진다');
    w.__now = at;
    ok(errs.length === 0, '렌더 오류 없음', errs.slice(0, 2));
  });

  console.log(bad ? `\n✗ 호기별 끝난 모드 연막검사 실패 ${bad}건 / ${n}` : `\n✓ 호기별 끝난 모드 연막검사 통과 ${n}건`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('✗ 연막이 죽었다', e); process.exit(1); });
