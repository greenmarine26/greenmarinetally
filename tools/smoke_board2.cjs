// 수석 상황판 새 화면(5.76) 연막검사 — ① 지금 화면이 앞 판(git BASE)과 글자까지 같다(카드·폰 카드·상황판·폰 시트·그리는 횟수) ② 화면 고르기 «수석 상황판» 켜고 끄기.
//   실행 — node tools/smoke_board2.cjs [repoRoot]. 기본 자료는 tools/fixtures. BOARD2_VOY=<항차 json 폴더> 를 주면 그 항차 전부를 견준다. firebase 는 스텁 · 실 요청 없음.
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const { JSDOM, VirtualConsole } = require(path.join(ROOT, 'node_modules', 'jsdom'));
const esbuild = require(path.join(ROOT, 'node_modules', 'esbuild'));
//   견줄 앞 판을 옮기는 법 — 새 main 위에 가지를 얹으면 그 main 의 커밋을 BASE 에 적는다(smoke_board2.cjs · regress_board2head.cjs · regress_board2tiles.cjs 세 곳, git rev-parse --short origin/main).
const BASE = 'f6a3b2e7';   // 견줄 앞 판(5.76)

let n = 0, bad = 0;
const ok = (c, m, extra) => { n++; if (c) console.log('  ✓ ' + m); else { bad++; console.log('  ✗ ' + m + (extra === undefined ? '' : ' → ' + String(extra).slice(0, 600))); } };
const tick = (ms) => new Promise((r) => setTimeout(r, ms));

//  SDK 직접 구독(shipPolicies 등)까지 막는 빈 SDK.
const FBSDK = ['initializeApp', 'getApps', 'getApp', 'getDatabase', 'ref', 'set', 'get', 'update', 'push', 'remove', 'onValue', 'off', 'child', 'query', 'orderByChild', 'orderByKey', 'limitToLast', 'startAt', 'endAt', 'equalTo', 'runTransaction', 'serverTimestamp', 'onDisconnect', 'increment', 'goOnline', 'goOffline', 'getAuth', 'onAuthStateChanged', 'signInAnonymously', 'getStorage', 'getMessaging', 'getToken', 'onMessage', 'isSupported']
  .map((n) => `export const ${n} = (...a) => ${n === 'onValue' || n === 'onAuthStateChanged' ? '(() => {})' : n === 'get' || n === 'isSupported' ? 'Promise.resolve(null)' : '({})'};`).join('\n') + '\nexport class GoogleAuthProvider {}';
const stubPlugin = (old) => ({
  name: 'board2',
  setup(b) {
    //  스텁 구독이 함수가 아닌 것을 돌려주면 화면을 내릴 때 죽는다 — 구독 이름만 감싸 빈 해제 함수를 돌려준다.
    b.onResolve({ filter: /(^|\/)firebase\.js$/ }, () => ({ path: 'fb', namespace: 'fbwrap' }));
    b.onLoad({ filter: /.*/, namespace: 'fbwrap' }, () => {
      const names = [...fs.readFileSync(path.join(ROOT, 'tools/fb_stub_search.js'), 'utf8').matchAll(/export (?:const|function) (fbSubscribe\w+)/g)].map((x) => x[1]);
      return { contents: `import * as S from './tools/fb_stub_search.js';\nexport * from './tools/fb_stub_search.js';\n` + names.map((x) => `export const ${x} = (...a) => { const r = S.${x}(...a); return typeof r === 'function' ? r : () => {}; };`).join('\n'), resolveDir: ROOT, loader: 'js' };
    });
    b.onResolve({ filter: /^pdfjs-dist/ }, () => ({ path: 'pdf', namespace: 'empty' }));
    b.onLoad({ filter: /.*/, namespace: 'empty' }, () => ({ contents: 'export const GlobalWorkerOptions = {}; export const getDocument = () => null; export default "";', loader: 'js' }));
    b.onResolve({ filter: /^firebase\// }, (a) => ({ path: a.path, namespace: 'fbsdk' }));
    b.onLoad({ filter: /.*/, namespace: 'fbsdk' }, () => ({ contents: FBSDK, loader: 'js' }));
    if (old) {
      b.onResolve({ filter: /pages\/ChiefDashboard\.jsx$/ }, () => ({ path: 'CD', namespace: 'base' }));
      b.onLoad({ filter: /.*/, namespace: 'base' }, () => ({
        contents: cp.execFileSync('git', ['show', `${BASE}:src/pages/ChiefDashboard.jsx`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8 }),
        resolveDir: path.join(ROOT, 'src/pages'), loader: 'jsx',
      }));
    }
  },
});
const bundle = async (old) => (await esbuild.build({
  entryPoints: [path.join(ROOT, 'tools/smoke_board2.jsx')], bundle: true, write: false, format: 'iife', platform: 'browser', jsx: 'automatic',
  loader: { '.jsx': 'jsx', '.json': 'json', '.png': 'dataurl' }, external: ['fs', 'path', 'url'], plugins: [stubPlugin(old)], logLevel: 'error', absWorkingDir: ROOT,
  define: { 'process.env.NODE_ENV': '"development"' },
})).outputFiles[0].text;

function open(code) {
  const errs = [];
  const vc = new VirtualConsole();
  vc.on('error', (...a) => { errs.push(a.map(String).join(' ').slice(0, 300)); });
  vc.on('jsdomError', (e) => errs.push(String((e && e.message) || e)));
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/', virtualConsole: vc });
  const W = dom.window;
  W.Element.prototype.scrollIntoView = () => {};
  W.__calls = [];
  //  «움직임 줄이기» — 숫자 올라가기가 중간 값에서 찍히면 견줄 수 없다.
  W.matchMedia = (q) => ({ matches: /reduce/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  W.eval('window.__now = 0; const R = Date.now.bind(Date); Date.now = () => window.__now || R();');
  W.eval(code);
  return { W, errs };
}
//  (상황판 통째 그리기의 횟수는 1초 시계·비동기 준비 때문에 실행마다 ±1 흔들려 견주지 않는다.)
//  화면이 네 번 잇달아안 바뀔 때까지.
async function settle(side) {
  let last = '', same = 0;
  for (let i = 0; i < 1000 && same < 4; i++) { await tick(2); const h = side.W.document.body.innerHTML; if (h === last) same++; else { same = 0; last = h; } }
  return last;
}

const sources = () => {
  const dir = process.env.BOARD2_VOY;
  if (dir) return fs.readdirSync(dir).filter((f) => f.endsWith('.json') && !f.startsWith('_')).sort().map((f) => [f.slice(0, -5), JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]);
  const F = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/chief424_board.json'), 'utf8'));
  return Object.entries(F.voyages);
};
const timesOf = (v) => {
  const a = [];
  for (const m of ['discharge', 'loading']) for (const r of Object.values(v?.[m]?.completed || {})) if (r && r.at) a.push(r.at);
  a.sort((x, y) => x - y);
  if (!a.length) return [Number(v?._archivedAt) || 1796000000000];
  return [a[Math.floor(a.length * 0.15)] + 60000, a[Math.floor(a.length * 0.5)] + 60000, a[Math.floor(a.length * 0.8)] + 40 * 60000, a[a.length - 1] + 5 * 60000];
};
//  그 시각까지의 완료·터미널 실적만 남긴다.
const cutAt = (v, t) => {
  const out = { ...v };
  for (const m of ['discharge', 'loading']) {
    if (!v[m]) continue;
    const s = { ...v[m] };
    for (const k of ['completed', 'termWork']) if (s[k]) s[k] = Object.fromEntries(Object.entries(s[k]).filter(([, r]) => !(r && r.at > t)));
    out[m] = s;
  }
  return out;
};
const firstDiff = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return `@${i} 옛 «${a.slice(Math.max(0, i - 80), i + 120)}» 새 «${b.slice(Math.max(0, i - 80), i + 120)}»`; };

//  ── 2단계 셈 ── 미르 답 앞뒤 같기(검수앱 mir.js · 콘앱 mir-core 둘 다) · 끝나는 시각 · 12-12 14:00 되감기 · 배치 셈 · 치수.
async function calc() {
  const R = require('./board2_rewind.cjs');
  R.stubGlobals();
  const clock = R.freeze();
  const warn = console.warn; console.warn = () => {};
  const build = async (entry, old) => {
    const out = (await esbuild.build({
      entryPoints: [path.join(ROOT, entry)], bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', loader: { '.js': 'jsx', '.json': 'json', '.png': 'dataurl' },
      external: ['fs', 'path', 'url', 'firebase', 'firebase/*', 'pdfjs-dist/*'], logLevel: 'error', absWorkingDir: ROOT,
      plugins: old ? [{ name: 'oldmir', setup(b) {
        for (const f of ['mir.js', 'nlSearch.js', 'chiefAnswers.js', 'mirCore.entry.js']) b.onLoad({ filter: new RegExp(`/src/${f.replace('.', '\\.')}$`) }, () => ({ contents: cp.execFileSync('git', ['show', `${BASE}:src/${f}`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8 }), loader: 'jsx', resolveDir: path.join(ROOT, 'src') }));
      } }] : [],
    })).outputFiles[0].text;
    const m = { exports: {} }; new Function('module', 'exports', 'require', out)(m, m.exports, require); return m.exports;
  };
  const M = await build('tools/smoke_board2calc.jsx');
  const FX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/board2_voys.json'), 'utf8'));
  console.log('■ 미르 «몇 시에 끝나» — 앞 판과 글자까지');
  {
    //  5.77-01: 배정과 앱 대수가 5% 안쪽으로 다르면 배정으로 센다(RZOR R137E 선적 배정 191 · 앱 192) — 앞 판과 견주려고 그 배만 배정을 앱 대수에 맞춘다.
    const list = (process.env.BOARD2_VOY ? sources() : Object.entries(FX)).map(([k, v]) => (k === 'RZOR_R137E' ? [k, { ...v, info: { ...v.info, planLod: 192 } }] : [k, v]));
    for (const [name, entry] of [['검수앱 mir.js', 'src/mir.js'], ['콘앱 mir-core', 'src/mirCore.entry.js']]) {
      const a = R.askAll(await build(entry, true), list, clock, M.flattenVoyages), b = R.askAll(await build(entry), list, clock, M.flattenVoyages);
      //  5.77-01: 남은 대수를 말하는 문장·줄만 일부러 바뀌었다(선석배정 기준 · 선적만). 끝의 격려 한 마디도 그 방향 대수로 정해져 같이 바뀐다. 그것만 덜어 내고 나머지(시각 · 무브 · 되묻는 문장 · 시각을 말하지 않은 답)는 글자까지 견준다.
      const SIDE = '(?:양하|선적) \\d+대(?:\\(시프팅 \\d+대 포함\\))?';
      const HEAD = new RegExp(`^(?:양하 \\d+대 남았고 선적(?:은 \\d+대(?:\\(시프팅 \\d+대 포함\\))? 중 \\d+대 남았어요| \\d+대(?:\\(시프팅 \\d+대 포함\\))?가 있어요)\\. 모두 \\d+대예요\\.|(?:${SIDE}(?: 중 \\d+대|가)?|\\d+대) 남았어요\\.)`);
      const keyOf = (s) => String(s).split('\n').filter((l) => !/^(남은 작업: |📡 |선적은 아직 자료가 없어)/.test(l)).map((l) => l.replace(HEAD, '«남은 대수»').replace(/ (?:막바지네요, 조금만 더|차근차근 가요)\.$/, '')).join('\n');
      const d = a.map((x, i) => [x, b[i]]).filter(([x, y]) => keyOf(x[1]) !== keyOf(y[1]));
      if (process.env.BOARD2_DUMP) fs.writeFileSync(path.join(process.env.BOARD2_DUMP, name.slice(0, 2) + '.json'), JSON.stringify([a, b]));
      const eta = a.filter((x) => /예상 완료/.test(x[1])).length;
      ok(a.length === b.length && !d.length && eta > 0, `${name} — ${a.length}번 물음(시각을 말한 ${eta}) 남은 대수를 말하는 곳만 빼고 모두 같다`, d.length + '건 ' + (d[0] ? d[0][0][0] + ' 앞 «' + d[0][0][1].slice(0, 200) + '» 새 «' + d[0][1][1].slice(0, 200) + '»' : ''));
    }
  }
  console.log('■ voyageEtaOf 와 미르 답의 «예상 완료»');
  {
    let cnt = 0; const bads = [];
    for (const [key, v0] of Object.entries(FX)) for (const t of R.pointsOf(v0)) {
      const v = R.rewind(v0, t); clock.now = t; M._gangPlanReset(); M._mirThreadReset();
      const text = String(M.answerOneRaw('몇 시에 끝나', { voyage: v, voyageKey: key, vsl: key.split('_')[0], info: v.info, containers: M.flattenVoyages({ [key]: v }), voyages: { [key]: v }, _now: t }));
      const m = text.match(/예상 완료: (오전|오후) (\d+)시 (\d+)분/);
      const e = M.voyageEtaOf(v, key, { now: t });
      const got = e && e.kind === 'eta' ? (() => { const d = new Date(e.etaMs); return `${d.getHours() < 12 ? '오전' : '오후'} ${d.getHours() % 12 || 12} ${d.getMinutes()}`; })() : '';
      const want = m ? `${m[1]} ${Number(m[2])} ${Number(m[3])}` : '';
      cnt++; if (got !== want) bads.push(`${key} ${new Date(t).toISOString()} 답 «${want}» 함수 «${got}» ${e && e.kind}`);
    }
    ok(!bads.length && cnt > 0, `${cnt}점에서 분까지 같다`, bads.length + '건 ' + bads.slice(0, 2).join(' | '));
  }
  console.log('■ 12-12 14:00 되감기');
  {
    const T = Date.parse('2026-12-12T14:00:00+09:00'); clock.now = T; M._gangPlanReset();
    const vm = {};
    for (const [key, v0] of Object.entries(FX)) {
      const v = R.rewind(v0, T);
      const sp = M.shiftSplitOf(key, v);
      const dis = M.computeStats(v.discharge, 'discharge', sp.set, v.keepOnboard), loa = M.computeStats(v.loading, 'loading', sp.set);
      const row = { key, info: v.info, dis, loa, totalDone: dis.workDone + loa.workDone, totalAll: dis.workTotal + loa.workTotal };
      const cs = M.craneBoardSplit(M.craneBoardOf(v, [], null, T, { roster: {} }), undefined, undefined, M.termFinishedCranesOf(v.info), M.craneMoveStateOf(v));
      const view = M.craneViewOf({ voyage: v, cranes: cs.active, workers: [] });
      const eta = M.voyageEtaOf(v, key, { now: T });
      vm[key] = { ...M.shipVmOf({ key, voyage: v, row, view, stopped: cs.stopped, ramp: cs.ramp, eta, now: T }), raw: eta };
    }
    const side = (k, m) => vm[k].sides.find((x) => x.mode === m) || {};
    const d = vm.DPRT_2614N, dd = side('DPRT_2614N', 'discharge'), dl = side('DPRT_2614N', 'loading');
    ok(dl.left === 368 && dl.done === 45 && dl.total === 413 && M.endTextOf(dd) === '양하 181 끝 13:42', 'DPRT 선적 남은 368(45/413) · «양하 181 끝 13:42»', JSON.stringify(d.sides) + M.endTextOf(dd));
    ok(side('RZOR_R137E', 'discharge').left === 18 && side('RZOR_R137E', 'loading').left === 117, 'RZOR 양하 18 · 선적 117', JSON.stringify(vm.RZOR_R137E.sides));
    ok(side('ATPR_2654E', 'loading').left === 55 && side('ATPR_2654E', 'loading').done === 364, 'ATPR 선적 55(364/419)', JSON.stringify(vm.ATPR_2654E.sides));
    const bays = (k) => vm[k].view.cranes.map((c) => `${c.no}:${Number(c.bay)}`).join(' ');
    ok(bays('DPRT_2614N') === '2:3 3:25 4:38', 'DPRT 2·3·4호기 베이 3·25·38', vm.DPRT_2614N.view.kind + ' ' + bays('DPRT_2614N'));
    ok(bays('ATPR_2654E') === '2:6 4:20', 'ATPR 2·4호기 베이 6·20', vm.ATPR_2654E.view.kind + ' ' + bays('ATPR_2654E'));
    const c4 = d.view.cranes.find((c) => c.no === 4) || {};
    ok(c4.text === '선적 11대' && c4.sub === '양하 99', 'DPRT 4호기 «선적 11대» + «양하 99»', JSON.stringify(c4));
    const at = d.raw.etaMs ? new Date(d.raw.etaMs) : null;
    ok(at && at.getHours() === 17 && at.getMinutes() === 8, 'DPRT 미르 셈은 17:08', d.raw.kind + ' ' + at);
    ok(d.pace.eta === '' && d.pace.last60 === 84, '화면 글에는 시각이 없고 지난 1시간 84대', JSON.stringify(d.pace));
    console.log('  ✓ (참고) 세 척 글 ' + Object.keys(vm).map((k) => `${k} «${vm[k].pace.eta}» ${vm[k].pace.last60}대`).join(' · '));
  }
  console.log('■ 끝나는 시각을 말하지 않는 조건');
  {
    const now = Date.parse('2026-12-10T10:00:00+09:00');
    const e = { kind: 'eta', etaMs: now + 100 * 60000, workMin: 100, doneCount: 50, collecting: '' };
    const o = { sides: [{ mode: 'loading', total: 100, state: 'run' }], voyage: { info: {} }, lastAt: now - 5 * 60000, now, pier: 'PCTC' };
    const t = (a, b) => M.etaTextOf({ ...e, ...a }, { ...o, ...b });
    ok(t() === '이 속도면 11시 반쯤', '모두 지키면 30분 단위', t());
    ok(![t({ workMin: 121 }), t({}, { sides: [...o.sides, { mode: 'discharge', total: 5, state: 'wait' }] }), t({}, { lastAt: now - 16 * 60000 }), t({ kind: 'ask' }), t({ doneCount: 9 }), t({ collecting: 'loading' }), t({}, { termView: true }), t({}, { departed: true }), t({}, { collectorDown: true })].some(Boolean), '하나라도 걸리면 빈 글(아홉 갈래)');
  }
  console.log('■ 검수 1차 — 지난 시각 · 경고 글 · 평택분 끝 · 예보 · 초과');
  {
    const at = (hm) => Date.parse(`2026-12-10T${hm}:00+09:00`);
    const t = (nowS, etaS) => M.etaTextOf({ kind: 'eta', etaMs: at(etaS), workMin: 5, doneCount: 50, collecting: '' }, { sides: [{ mode: 'loading', total: 100, state: 'run' }], voyage: { info: {} }, lastAt: at(nowS) - 60000, now: at(nowS), pier: 'PCTC' });
    ok(t('10:37', '10:42') === '곧 끝남' && t('10:30', '10:40') === '곧 끝남' && t('10:20', '10:40') === '이 속도면 10시 반쯤', '반올림한 시각이 지금보다 앞이거나 같으면 «곧 끝남»', [t('10:37', '10:42'), t('10:30', '10:40'), t('10:20', '10:40')].join(' / '));
    const w = (pairs) => M.shipVmOf({ key: 'X_1', voyage: {}, row: { info: {} }, swap: { pairs } }).warns.filter((x) => x.kind === 'swap').map((x) => x.text).join();
    const cand = { mgn: 'A' }, sw = { mgn: 'B', mfn: 'C' }, conf = { mgn: 'D', confirmed: true };
    ok(w([cand, { mgn: 'E' }]) === 'MGN 후보 2', '후보만 — «MGN 후보 2»', w([cand, { mgn: 'E' }]));
    ok(w([sw, cand]) === '맞바꿈 의심 1건 · MGN 후보 2', '맞바꿈 의심과 후보를 갈라', w([sw, cand]));
    ok(w([conf, cand, sw]) === 'MGN 1대 확정 · 맞바꿈 1건 · MGN 후보 2', '하나 확정해도 남은 것이 보인다', w([conf, cand, sw]));
    const h = M.shipVmOf({ key: 'X_1', voyage: {}, row: { info: {} }, health: ['양하 수량불일치 EDI 67·리스트 95'] }).warns;
    ok(h.some((x) => x.kind === 'health' && x.text === '검증 필요 — 양하 수량불일치 EDI 67·리스트 95'), '검증 필요 깃발이 배 칸 경고 줄에', JSON.stringify(h));
    const vm = (inn) => ({ shift: { n: 15, out: 15, in: inn, fc: 2 } });
    ok(M.endWordOf?.(vm(0)) === '평택분 끝' && M.endWordOf?.(vm(15)) === '끝' && M.endWordOf?.({ shift: null }) === '끝', '시프팅 실음이 남으면 «평택분 끝»');
    ok(M.shiftTextOf?.(vm(0)) === '◆ 시프팅 15 — 내림 15/15 · 실음 0/15', '시프팅 줄 글');
    ok(M.endTextOf({ mode: 'loading', state: 'end', total: 100, endAt: 0, extra: 3 }) === '선적 100 끝 +3 초과', '끝난 방향의 «+N 초과»', M.endTextOf({ mode: 'loading', state: 'end', total: 100, endAt: 0, extra: 3 }));
  }
  console.log('■ 장 배치 셈 — 베이뷰 옛 셈과');
  {
    const old = cp.execFileSync('git', ['show', `${BASE}:src/components/BayViewWork.jsx`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8 });
    const a = old.indexOf('      const gapRow = 48'), end = "setLayoutPick(sRow > sCol * 1.02 ? 'row' : 'col');", b = old.indexOf(end, a);
    const f = new Function('ws', 'hs', 'W', 'H', 'nowRow', 'kids', `const lay = { getAttribute: () => (nowRow ? 'row' : 'col') }; const box = { clientWidth: W }; const pane = { scrollTop: 0, getBoundingClientRect: () => ({ bottom: H + 6 }) }; box.getBoundingClientRect = () => ({ top: 0 }); let out = null; const setLayoutPick = (x) => { out = x; };\n${old.slice(a, b + end.length)}\nreturn out;`);
    let seed = 7; const rnd = (k) => { seed = (seed * 48271) % 2147483647; return seed % k; };
    let diff = 0, rows = 0;
    for (let i = 0; i < 1000; i++) {
      const k = 1 + rnd(4), ws = Array.from({ length: k }, () => 100 + rnd(900)), hs = Array.from({ length: k }, () => 80 + rnd(700)), bw = 1 + rnd(1800), bh = 1 + rnd(1000), nr = !!rnd(2);
      const x = f(ws, hs, bw, bh, nr, ws), y = M.pickLayout(M.layoutScales({ ws, hs, bw, bh, nowRow: nr }));
      if (x !== y) diff++; if (y === 'row') rows++;
    }
    ok(diff === 0 && rows > 0 && rows < 1000, `천 벌 같은 답(옆 ${rows})`, diff);
  }
  console.log('■ 치수');
  {
    const T = [[900, [812, 402, 246, 183]], [1080, [992, 492, 306, 228]], [768, [692, 342, 206, 153]], [780, [704, 348, 210, 156]], [960, [872, 432, 266, 198]], [650, [574, 283, 167, 123]]];
    const miss = [], over = [];
    for (const [h, want] of T) want.forEach((w, i) => {
      const got = M.rowHeightOf({ innerH: h, ships: i + 1 }); if (got !== w) miss.push(`${h}/${i + 1} ${got}≠${w}`);
      for (const warnLine of [false, true]) for (const large of [false, true]) for (const sides of [1, 2]) {
        const r = M.boardFit({ innerH: h, boxW: 1584, ships: i + 1, warn: warnLine, large, sides });
        if (r.used > r.rowH) over.push(`${h}/${i + 1} 경고${+warnLine} 크게${+large} 방향${sides} ${r.used}>${r.rowH}`);
      }
    });
    ok(!miss.length, '3-1의 스물네 칸', miss.join(', '));
    ok(!over.length, '어느 칸에서도 쓰는 높이가 배 칸을 넘지 않는다', over.length + '건 ' + over.slice(0, 4).join(', '));
    const c = [1904, 1584, 1350, 1008].map((w) => [3, 4, 5].map((n) => M.colsOf(w).craneW(n)).join('·')).join(' ');
    ok(c === '366·273·217 279·208·165 244·182·144 167·124·98', '3-2의 호기 칸 폭', c);
  }
  console.warn = warn;
  clock.now = 0;
}

(async () => {
  if (process.env.BOARD2_ONLY !== 'screen') await calc();
  if (process.env.BOARD2_ONLY === 'calc') { console.log(`\n${n - bad}/${n}`); process.exit(bad ? 1 : 0); }
  const oldCode = await bundle(true), newCode = await bundle(false);
  const A = open(oldCode), B = open(newCode);
  const sides = [A, B];
  const both = async (now, fn, width = 1600) => {
    const out = [];
    for (const s of sides) { s.W.__now = now; s.W.innerWidth = width; await fn(s.W, s); out.push({ h: await settle(s), c: s.W.__b2.commits() }); }
    return out;
  };
  let cmp = 0; const diffs = [], cdiff = [];
  const kinds = { bays: 0, term: 0, crane: 0, open: 0, legend: 0, diagram: 0 };
  const same = (tag, [o, nw]) => {
    cmp++;
    if (o.h !== nw.h) diffs.push(tag + ' ' + firstDiff(o.h, nw.h));
    if (!/상황판|폰 시트/.test(tag) && o.c !== nw.c) cdiff.push(`${tag} 옛 ${o.c}회 새 ${nw.c}회`);
  };
  const press = async (W, re) => { const b = [...W.document.querySelectorAll('#root button')].find((x) => re.test(x.textContent)); if (b) { b.click(); await settle({ W }); } return !!b; };

  const all = sources();
  const [pi, pn] = String(process.env.BOARD2_PART || '1/1').split('/').map(Number);   // 나눠 돌리기(몫/전체)
  const list = all.filter((_, i) => i % pn === pi - 1);
  console.log(`■ 카드 — ${list.length}항차 × 네 시각`);
  for (const [key, v0] of list) {
    let i = 0;
    for (const t of timesOf(v0)) {
      const v = cutAt(v0, t);
      const workers = i === 1 ? [{ name: '검수원1', mode: 'loading', equip: '2호기' }] : [];
      sides.forEach((s) => s.W.__b2.reset());
      const r = await both(t, (W) => W.__b2.card(key, v, { workers, rows: 1 + (i % 4), focused: i === 3, departed: false }));
      same(`${key} 시각${i}`, r);
      const h = r[1].h;
      if (h.includes('호기별 자리가 안 와')) kinds.bays++; else if (h.includes('터미널 본선 현황')) kinds.term++; else if (h.includes('호기별 작업 베이')) kinds.crane++;
      if (h.includes('data-legend-oldtables')) kinds.legend++;
      if (h.includes('mono font-black text-amber-300')) kinds.diagram++;
      if (/칸 더 ▾/.test(h)) { kinds.open++; same(`${key} 시각${i} 펴기`, await both(t, (W) => press(W, /칸 더 ▾/))); }
      //  다시 그리는 때 — 내용이 같은 새 항차 객체 · 완료 한 건 · 1분 뒤.
      same(`${key} 시각${i} 같은 내용 다시`, await both(t, (W) => W.__b2.card(key, { ...v }, { workers, rows: 1 + (i % 4), focused: i === 3 })));
      same(`${key} 시각${i} 1분 뒤 완료 전부`, await both(t + 60000, (W) => W.__b2.card(key, v0, { workers, rows: 1 + (i % 4), focused: i === 3 })));
      sides.forEach((s) => s.W.__b2.reset());
      same(`${key} 시각${i} 폰 카드`, await both(t, (W) => W.__b2.phone(key, v), 390));
      i++;
    }
  }
  const last = Object.fromEntries(list.map(([k, v]) => [k, timesOf(v)]));
  console.log('■ 상황판 · 폰 시트');
  for (let g = 0; g < list.length; g += 3) {
    const grp = list.slice(g, g + 3);
    const vs = Object.fromEntries(grp);
    const now = last[grp[0][0]].slice(-1)[0];
    const ins = Object.fromEntries(grp.map(([k], j) => [`검수원${j + 1}`, { name: `검수원${j + 1}`, lastActive: now - 5000, lastVoyage: k, lastMode: 'discharge', workMode: 'work', loggedIn: true }]));
    for (const [w, tag] of [[1600, '컴'], [699, '폰']]) {
      sides.forEach((s) => s.W.__b2.reset());
      same(`${tag} 상황판 ${grp.map((x) => x[0]).join(',')}`, await both(now, (W) => W.__b2.board(vs, ins, '김성일'), w));
      if (w < 700) same(`폰 시트 ${grp[0][0]}`, await both(now, async (W) => { const c = W.document.querySelector('[data-chief-board="phone"] [role="button"], [data-chief-board="phone"] button'); if (c) c.click(); await settle({ W }); }, w));
    }
  }
  ok(diffs.length === 0, `글자까지 같다 — ${cmp}번 견줌`, diffs.length + '건 · ' + diffs.slice(0, 3).join(' | '));
  ok(cdiff.length === 0, '카드·폰 카드의 그리는 횟수(React commit)가 같다', cdiff.length + '건 · ' + cdiff.slice(0, 3).join(' | '));
  ok(kinds.bays > 0 && kinds.crane > 0 && kinds.legend > 0, '갈래를 밟았다(호기별 · 베이 묶음 · 별첨)', JSON.stringify(kinds));
  console.log('    갈래 ' + JSON.stringify(kinds));

  console.log('■ 화면 고르기 «수석 상황판»');
  {
    const ins = {}; const vs = Object.fromEntries(list.slice(0, 2)); const now = last[list[0][0]].slice(-1)[0];
    const show = async (width) => { sides.forEach((s) => s.W.__b2.reset()); return both(now, (W) => W.__b2.board(vs, ins, '김성일'), width); };
    const S = await esbuild.build({ entryPoints: [path.join(ROOT, 'src/screenPick.js')], bundle: true, write: false, format: 'cjs', logLevel: 'error' });
    const m = { exports: {} }; new Function('module', 'exports', S.outputFiles[0].text)(m, m.exports);
    ok(m.exports.SCREENS.some((x) => x.name === 'board' && x.key === 't1_scr_board') && !m.exports.isScreenOn('board'), '표에 board 가 있고 칸이 비면 꺼짐');
    B.W.localStorage.setItem('t1_scr_board', '1');
    const on = await show(1600);
    ok(/data-board2=/.test(on[1].h) && !/data-chief-strip/.test(on[1].h), '켜고 1600 — 새 화면 그릇');
    const narrow = await show(699);
    ok(narrow[0].h === narrow[1].h, '켜도 699 에서는 앞 판과 글자까지 같다', firstDiff(narrow[0].h, narrow[1].h));
    B.W.localStorage.removeItem('t1_scr_board');
    const off = await show(1600);
    ok(off[0].h === off[1].h, '끄면 다시 글자까지 같다', firstDiff(off[0].h, off[1].h));
  }
  const errs = [...B.errs].filter((e) => !A.errs.includes(e));
  ok(errs.length === 0, '새 판에만 난 오류 없음', errs.slice(0, 3).join(' | '));
  console.log(`\n${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log(e.stack || e); process.exit(1); });
