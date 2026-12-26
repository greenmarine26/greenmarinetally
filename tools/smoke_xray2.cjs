// X-RAY 봉인 새 화면(src/xray2) 연막검사 — 실패 갈래(저장 거절·15초·뒤집힘·저장 중 구독 갱신·화면 사라짐·조회만)와 «지금 화면은 글자까지 그대로»를 잰다.
//   실행 — node tools/smoke_xray2.cjs [repoRoot]. 자료는 tools/fixtures/xray2_voys.json(실DB 사본 35항차에서 X-RAY 칸만 · 사람 이름은 검수원N). firebase 는 기록 스텁 · 실 요청 없음.
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const { JSDOM, VirtualConsole } = require(path.join(ROOT, 'node_modules', 'jsdom'));
const esbuild = require(path.join(ROOT, 'node_modules', 'esbuild'));
const BASE = 'adb002e0';

const tick = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0, bad = 0;
const ok = (c, m, extra) => { n++; if (c) console.log('  ✓ ' + m); else { bad++; console.log('  ✗ ' + m + (extra === undefined ? '' : ' → ' + String(extra).slice(0, 300))); } };

const plugin = {
  name: 'xray2-smoke',
  setup(b) {
    b.onResolve({ filter: /(^|\/)firebase\.js$/ }, () => ({ path: 'fb', namespace: 'fbstub' }));
    b.onLoad({ filter: /.*/, namespace: 'fbstub' }, () => ({
      contents: `export * from './tools/fb_stub_search.js';\nexport const fbSubscribeInspectCheck = (cb) => { cb({}); return () => {}; };\nexport const fbSubscribeShipBayDict = () => () => {};`,
      resolveDir: ROOT, loader: 'js',
    }));
    //  바탕(BASE) XrayTab 은 옛 자리를 부른다 — 옮긴 두 파일은 새 자리로 잇는다(저장 줄은 한 벌이어야 한다).
    b.onResolve({ filter: /xray2\/(xrayPick|xraySaves)\.js$/ }, (a) => ({ path: path.join(ROOT, 'src/xray', path.basename(a.path)) }));
    b.onResolve({ filter: /^base:XrayTab$/ }, () => ({ path: 'XrayTab', namespace: 'base' }));
    b.onLoad({ filter: /.*/, namespace: 'base' }, () => ({
      contents: cp.execFileSync('git', ['show', `${BASE}:src/components/XrayTab.jsx`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8 }),
      resolveDir: path.join(ROOT, 'src/components'), loader: 'jsx',
    }));
  },
};

(async () => {
  const built = await esbuild.build({
    entryPoints: [path.join(ROOT, 'tools/smoke_xray2.jsx')], bundle: true, write: false, format: 'iife', platform: 'browser', jsx: 'automatic',
    loader: { '.jsx': 'jsx', '.json': 'json', '.png': 'dataurl' }, external: ['fs', 'path', 'url'], plugins: [plugin], logLevel: 'error', absWorkingDir: ROOT,
    define: { 'process.env.NODE_ENV': '"development"' },
  });
  const code = built.outputFiles[0].text;

  //  3차 — 저장 줄 세우기(xraySaves)를 씨앗 고정으로 마구 섞어 돌린다. 흉내 DB 는 진짜처럼 «먼저 비치고, 거절되면 되돌아간다».
  {
    console.log('■ 3차 1·2 — 저장 섞어 돌리기');
    const lib = await esbuild.build({ entryPoints: [path.join(ROOT, 'src/xray/xraySaves.js')], bundle: true, write: false, format: 'cjs', logLevel: 'error' });
    let timers = new Map(), tid = 0;
    const m = { exports: {} };
    new Function('module', 'exports', 'setTimeout', 'clearTimeout', 'console', lib.outputFiles[0].text)(m, m.exports, (f) => { timers.set(++tid, f); return tid; }, (i) => timers.delete(i), { warn() {} });
    const S = m.exports;
    const flushP = () => new Promise((r) => setImmediate(r));
    const GAMES = 6000;
    let lost = 0, lostLive = 0, noNum = 0, ran = 0; const first = [];
    for (let g = 0; g < GAMES; g++) {
      let seed = g + 1;
      const rnd = (k) => { seed = (seed * 48271) % 2147483647; return seed % k; };
      S.resetXraySaves(); timers = new Map();
      const server = { seal: rnd(2) ? '515000' : '', sealer: '' };
      const pend = [];   // 보냈고 답이 안 온 저장(보낸 차례)
      const apply = (base, w) => ({ seal: w.seal, sealer: w.opt === undefined ? base.sealer : w.opt.sealer !== undefined ? w.opt.sealer : w.opt.register ? w.by : '' });
      const seen = () => pend.reduce(apply, server);
      const row = () => { const v = seen(); return { cn: 'C', cSeal: v.seal, sealer: v.sealer }; };
      let typed = null, me = '갑', log = [];
      const press = (part) => {
        const r = row();
        const by = me;
        S.queueXraySave({ vk: 'v', cn: 'C', eseal: '', cur: r.cSeal, curSealer: r.sealer, by, ...part }, (seal, eseal, opt) => {
          if (!seal && opt && opt.register !== false) noNum++;
          return new Promise((res, rej) => pend.push({ seal, opt, by, res, rej }));
        }, row);
      };
      //  친 번호가 «서버에도 없고 · 표시에도 없고 · 답을 기다리는 저장에도 없는» 일.
      const gone = () => typed !== null && server.seal !== typed && !((S.xraySaveOf('v', 'C') || {}).num || {}).val?.includes(typed) && !(typed === '' && ((S.xraySaveOf('v', 'C') || {}).num || {}).val === '');
      for (let step = 0; step < 18; step++) {
        const a = rnd(10);
        const view = S.xrayShownNum(S.xraySaveOf('v', 'C'), row().cSeal);
        if (a === 0 || a === 1) { const v = rnd(5) === 0 ? '' : '51500' + (1 + rnd(4)); if (v !== view) { typed = v; log.push('t' + v); press({ num: v }); } }
        else if (a === 2) { if (view) { log.push('봉'); press({ sealerOpt: rnd(3) ? { register: true } : { sealer: '병' } }); } }
        else if (a === 3) { if (S.xraySaveOf('v', 'C')) { log.push('다'); press({ retry: true }); } }
        else if (a === 4 || a === 5) { if (pend.length) { const w = pend[0]; const ok1 = rnd(2); if (ok1) Object.assign(server, apply(server, w)); pend.shift(); log.push(ok1 ? 'O' : 'X'); ok1 ? w.res() : w.rej(new Error('PERMISSION_DENIED')); await flushP(); } }
        else if (a === 6) { const k = [...timers.keys()]; if (k.length) { const f = timers.get(k[0]); timers.delete(k[0]); log.push('15'); f(); } }
        else if (a === 7) { if (rnd(3) === 0) { if (rnd(2)) { server.seal = rnd(3) ? '999' + rnd(1000) : ''; typed = null; log.push('남번' + server.seal); } else if (server.seal) { server.sealer = '박'; log.push('남봉'); } } }
        else if (a === 8) me = me === '갑' ? '을' : '갑';
        S.reconcileXraySaves('v', [row()]);
        await flushP();
      }
      let guard = 0;
      while (pend.length && guard++ < 50) { const w = pend.shift(); const ok1 = rnd(2); if (ok1) Object.assign(server, apply(server, w)); ok1 ? w.res() : w.rej(new Error('x')); await flushP(); S.reconcileXraySaves('v', [row()]); }
      await flushP(); S.reconcileXraySaves('v', [row()]);
      ran++;
      if (gone()) { lost++; if (first.length < 3) first.push(`#${g + 1} ${log.join(' ')} → 서버 ${server.seal}, 친 ${typed}`); }
    }
    S.resetXraySaves();
    ok(ran === GAMES && lost === 0, `${GAMES}판 — 친 번호가 표시 없이 사라지는 일 0`, `${lost}판 · ${first.join(' / ')}`);
    ok(noNum === 0, `${GAMES}판 — 번호 없는 컨에 봉인자만 저장하는 일 0`, noNum);
  }

  const errs = [];
  const vc = new VirtualConsole();
  vc.on('error', (...a) => { errs.push(a.map(String).join(' ').slice(0, 300)); });
  vc.on('jsdomError', (e) => errs.push(String((e && e.message) || e)));
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/', virtualConsole: vc });
  const W = dom.window;
  //  15초 상한은 시계를 기다리지 않는다 — 걸린 타이머를 모아 두었다가 시험이 fire15() 로 터뜨린다(느린 기계에서 먼저 터지지 않게).
  const _st = W.setTimeout.bind(W), _ct = W.clearTimeout.bind(W);
  const long = new Map();
  W.setTimeout = (f, ms, ...a) => { if (ms !== 15000) return _st(f, ms, ...a); const id = _st(() => {}, 1e8); long.set(id, () => f(...a)); return id; };
  W.clearTimeout = (id) => { long.delete(id); return _ct(id); };
  const fire15 = async () => { const fs15 = [...long.values()]; long.clear(); for (const f of fs15) f(); await wait(); };
  const docs = [];
  W.open = () => { const d = { html: '', write(h) { this.html += String(h); }, open() {}, close() {}, createElement: () => ({ click() {}, style: {}, setAttribute() {}, appendChild() {} }), body: { appendChild() {}, removeChild() {}, insertAdjacentHTML() {} }, head: { appendChild() {} } }; docs.push(d); return { document: d, focus() {}, close() {}, print() {} }; };
  const alerts = [];
  W.alert = (m) => alerts.push(String(m));
  W.Element.prototype.scrollIntoView = function () { W.__scrolled = this; };
  W.eval(code);
  const X = W.__x2;
  const D = W.document;
  const ME = '검수원3';

  //  그 일이 될 때까지(상한 10초). wait 는 «화면과 저장 기록이 더 안 바뀔 때까지» — 저장하지 않는다는 단언도 이것 뒤에 잰다.
  const wait = async () => {
    let last = '', same = 0;
    for (let i = 0; i < 2000 && same < 6; i++) {
      await tick(5);
      const now = D.body.innerHTML + '|' + (W.__calls || []).length + '|' + docs.length + '|' + qa('input').map((e) => e.value).join(',');
      if (now === last) same++; else { same = 0; last = now; }
    }
  };
  const until = async (c) => { const t0 = Date.now(); while (!c() && Date.now() - t0 < 10000) await tick(5); await wait(); };
  const q = (s, r = D) => r.querySelector(s);
  const qa = (s, r = D) => [...r.querySelectorAll(s)];
  const txt = (s, r = D) => (q(s, r) || {}).textContent || '';
  const rowEl = (cn) => q(`#root [data-x2-row="${cn}"]`);
  const tail = (cn) => q('[data-x2-tail]', rowEl(cn));
  const full = (cn) => q('[data-x2-full]', rowEl(cn));
  const note = (cn) => txt('[data-x2-note]', rowEl(cn));
  const setv = (el, v) => { Object.getOwnPropertyDescriptor(W.HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new W.Event('input', { bubbles: true })); };
  const click = async (el) => { if (!el) throw new Error('누를 것이 없다'); el.click(); await wait(); };
  const key = async (el, k) => { el.dispatchEvent(new W.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); await wait(); };
  const calls = () => (W.__calls || []).filter((c) => c.fn === 'xseal');
  const sheet = () => q('#root [data-x2-sheet]');
  const sheetBtn = (re) => qa('button', sheet()).find((b) => re.test(b.textContent));

  //  자료 — 실 항차 OBWH 2825E 다섯 대(번호를 비운 것)
  const fx = X.voys.OBWH_2825E;
  let st;
  const fresh = (over = {}, opts = {}) => {
    X.unmount('root');
    if (X.reset) X.reset();
    W.localStorage.clear(); W.__calls = []; W.__failSeal = []; alerts.length = 0; docs.length = 0;
    X.setNewXrayOn(true);
    const d = fx.discharge;
    st = {
      voyage: { info: fx.info, discharge: d }, voyageKey: opts.key || 'OBWH_2825E', mode: 'discharge', inspector: ME,
      containers: Object.values(d.edi), xrayMap: d.xrayList, xraySeals: {}, compMap: {}, portMisData: {},
      ...over,
    };
    W.__onXseal = echo;
    X.tab(st);
  };
  //  실 RTDB 처럼 — 쓰면 응답보다 먼저 구독에 비친다(실패시킬 컨은 비치지 않는다).
  const echo = async (cn) => {
    const c = calls().filter((x) => x.cn === cn).pop();
    if (!st) return;
    const prev = st.xraySeals[cn];
    const o = c.opt || {};
    const who = o.sealer !== undefined ? { sealer: o.sealer, sealerAt: 9 } : o.register !== undefined ? { sealer: o.register ? c.by : '', sealerAt: 9 } : {};
    const put = (v) => { const xs = { ...st.xraySeals }; if (v) xs[cn] = v; else delete xs[cn]; st = { ...st, xraySeals: xs }; X.tab(st); };
    put({ ...(prev || {}), seal: c.seal, eseal: c.eseal, ...who });
    await tick(0);
    if ((W.__failSeal || []).includes(cn)) { put(prev); await tick(0); }
  };
  const upd = async (patch) => { st = { ...st, ...patch }; X.tab(st); await wait(); };
  const seal = (cn, v) => ({ ...st.xraySeals, [cn]: { ...(st.xraySeals[cn] || {}), ...v } });
  const order = () => qa('#root [data-x2-row]').map((e) => e.getAttribute('data-x2-row'));
  const type3 = async (cn, v) => { const el = tail(cn); el.focus(); await wait(); setv(el, v); await wait(); };
  const blur = async () => { if (D.activeElement && D.activeElement.blur) D.activeElement.blur(); await wait(); };

  console.log('■ 화면 고르기');
  W.localStorage.clear();
  ok(X.isNewXrayOn() === false, '처음에는 지금 화면(기본 꺼짐)');
  fresh(); X.setNewXrayOn(false); await wait();
  ok(!q('#root [data-x2-root]') && !!q('#root table'), '꺼지면 열린 탭이 바로 지금 화면(표)');
  X.setNewXrayOn(true); await wait();
  ok(!!q('#root [data-x2-root]') && !q('#root table'), '켜면 열린 탭이 바로 새 화면');
  X.settings(); await wait();
  const set = q('#set [data-ds-newxray]');
  ok(!!set && /X-RAY 봉인/.test(set.textContent) && /지금 화면/.test(set.textContent) && /새 화면/.test(set.textContent), '설정 → 화면에 «X-RAY 봉인 — 지금 화면 / 새 화면» 줄');
  await click(q('#set [data-ds-newxray-pick="0"]'));
  ok(!X.isNewXrayOn() && !!q('#root table'), '설정에서 지금 화면을 누르면 열린 탭이 바뀐다');
  await click(q('#set [data-ds-newxray-pick="1"]'));
  ok(X.isNewXrayOn() && !!q('#root [data-x2-root]'), '설정에서 새 화면을 누르면 열린 탭이 바뀐다');
  X.unmount('set');

  console.log('■ 정답지 — OBWH 2825E 다섯 대를 열다섯 자로');
  fresh();
  const cns = order();
  ok(cns.length === 5, '다섯 줄', cns.length);
  ok(cns.every((c) => q('[data-x2-prefix]', rowEl(c)).textContent === '515' && tail(c).getAttribute('inputmode') === 'numeric'), '빈 줄마다 «515» 와 숫자 자판 세 자 칸');
  const five = ['784', '707', '737', '706', '709'];
  tail(cns[0]).focus(); await wait();
  for (let i = 0; i < 5; i++) {
    const el = D.activeElement;
    ok(el === tail(cns[i]), `${i + 1}번째 칸에 저절로 초점`);
    setv(el, five[i]); await wait();
  }
  ok(calls().length === 5 && calls().every((c, i) => c.cn === cns[i] && c.seal === '515' + five[i] && c.by === ME && c.eseal === '' && c.opt === null), '저장 값 515784·515707·515737·515706·515709', JSON.stringify(calls().map((c) => c.seal)));
  ok(D.activeElement === D.body, '마지막 빈칸 다음에는 초점을 놓는다(자판이 내려간다)');
  ok(W.__scrolled && W.__scrolled.matches && W.__scrolled.matches('input'), '치는 줄을 scrollIntoView 로 맞춘다');
  await upd({ xraySeals: Object.fromEntries(cns.map((c, i) => [c, { seal: '515' + five[i] }])) });
  ok(/다 넣었습니다/.test(txt('#root [data-x2-guide]')), '다 넣으면 «다 넣었습니다»', txt('#root [data-x2-guide]'));
  ok(/5 \/ 5/.test(txt('#root [data-x2-step="num"]')) && /0 \/ 5/.test(txt('#root [data-x2-step="seal"]')), '단추의 5 / 5 · 0 / 5');

  console.log('■ 중복 · 통째로 · 덜 친 칸 · 빈 칸 옮겨 다니기');
  fresh();
  await type3(cns[1], '707'); await type3(cns[2], '707');
  ok(/앞에서 쓴 번호입니다/.test(note(cns[2])), '같은 번호를 치면 «앞에서 쓴 번호입니다»', note(cns[2]));
  ok(calls().length === 2 && calls()[1].seal === '515707', '중복이어도 지금 규칙대로 저장');
  ok(/실 확인/.test(txt('#root [data-x2-guide]')), '안내 줄에 빨간 실 확인');
  await blur(); W.__calls = [];
  for (const c of [cns[0], cns[3], cns[4], cns[0]]) { tail(c).focus(); await wait(); }
  await blur();
  ok(calls().length === 0, '빈 채로 옮겨 다니면 저장하지 않는다');
  await type3(cns[3], '70'); await blur();
  ok(calls().length === 0 && /세 자리를 다 치십시오/.test(note(cns[3])) && tail(cns[3]).value === '70', '두 자만 치고 나가면 저장 안 함·빨간 글');
  await click(q('[data-x2-prefix]', rowEl(cns[0])));
  ok(!!full(cns[0]) && !tail(cns[0]) && D.activeElement === full(cns[0]), '«515» 를 누르면 그 줄만 통째로 치는 칸');
  setv(full(cns[0]), '515'); await key(full(cns[0]), 'Enter');
  ok(calls().length === 0, '«515» 만은 저장하지 않는다');
  full(cns[0]).focus(); await wait(); setv(full(cns[0]), '00'); await blur();
  ok(calls().length === 0, '통째 칸도 두 자만 치면 저장 안 함');
  full(cns[0]).focus(); await wait(); setv(full(cns[0]), '0000');
  full(cns[0]).dispatchEvent(new W.KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await blur();
  ok(calls().length === 1 && calls()[0].seal === '0000', '0000 → 0000 으로 저장 · Enter 와 blur 가 겹쳐도 한 번', calls().length);
  ok(/자릿수가 다릅니다/.test(note(cns[0])), '«자릿수가 다릅니다»', note(cns[0]));
  await upd({ xraySeals: seal(cns[0], { seal: '0000' }) });
  ok(!tail(cns[0]) && !!q('[data-x2-whole]', rowEl(cns[0])), '여섯 자리가 아닌 번호는 통째로 보인다');
  W.__calls = [];
  await click(q('[data-x2-whole]', rowEl(cns[0]))); await key(full(cns[0]), 'Escape'); await blur();
  await click(q('[data-x2-whole]', rowEl(cns[0]))); setv(full(cns[0]), 'ab12345'); await key(full(cns[0]), 'Enter');
  ok(calls().length === 1 && calls()[0].seal === 'AB12345', 'Esc 는 저장 안 함 · 글자 섞인 일곱 자리는 대문자로 저장', JSON.stringify(calls()));

  console.log('■ 저장 거절');
  fresh();
  W.__failSeal = [cns[0]];
  await type3(cns[0], '784');
  ok(D.activeElement === tail(cns[1]), '실패해도 다음 칸으로 넘어가 있다');
  setv(tail(cns[1]), '70'); await wait();
  ok(/저장 안 됨/.test(note(cns[0])) && !!q('[data-x2-retry]', rowEl(cns[0])), '그 줄에 «저장 안 됨 · 다시»', note(cns[0]));
  ok(alerts.length === 0, 'alert 를 띄우지 않는다');
  ok(D.activeElement === tail(cns[1]) && tail(cns[1]).value === '70', '다른 줄의 실패에도 초점과 치던 글자가 남는다');
  ok(tail(cns[0]).value === '784', '실패한 줄은 친 번호를 보인다');
  ok(/저장 안 된 1대/.test(txt('#root [data-x2-unsaved]')), '[출력] 옆 «저장 안 된 1대»', txt('#root [data-x2-unsaved]'));
  W.__failSeal = []; await blur(); W.__calls = [];
  await click(q('[data-x2-retry]', rowEl(cns[0])));
  ok(calls().length === 1 && calls()[0].seal === '515784' && !/저장 안 됨/.test(note(cns[0])) && !q('#root [data-x2-unsaved]'), '[다시] 로 저장되면 표시가 사라진다', note(cns[0]));

  console.log('■ 응답 없음 15초 · 뒤늦은 도착');
  fresh();
  W.__onXseal = () => new Promise(() => {});
  await type3(cns[0], '784'); await blur();
  ok(!/저장 안 됨/.test(note(cns[0])) && /저장 안 된 1대/.test(txt('#root [data-x2-unsaved]')), '응답 전에는 저장 중', note(cns[0]));
  await fire15();
  ok(/저장 안 됨/.test(note(cns[0])), '15초가 지나면 실패로 보인다', note(cns[0]));
  await upd({ xraySeals: seal(cns[0], { seal: '515784' }) });
  ok(/저장 안 됨/.test(note(cns[0])) && !!q('#root [data-x2-unsaved]'), '서버 답 전에는 구독에 비친 것만 보고 지우지 않는다', note(cns[0]));

  console.log('■ 응답 차례 — 같은 컨은 차례로');
  fresh();
  const gates = [];
  W.__onXseal = () => new Promise((res, rej) => gates.push({ res, rej }));
  await type3(cns[0], '784'); await blur();
  await type3(cns[0], '785'); await blur();
  ok(calls().length === 1, '앞 저장이 끝나기 전에는 다음 저장이 나가지 않는다', calls().length);
  ok(tail(cns[0]).value === '785', '화면은 마지막에 친 번호');
  await fire15();
  ok(calls().length === 1 && /저장 안 됨/.test(note(cns[0])), '앞이 멈춰 있으면 뒤도 15초 뒤 실패로 보인다');
  gates[0].res(); await until(() => calls().length === 2);
  ok(calls().length === 2 && calls()[1].seal === '515785', '앞이 끝나면 뒤가 나간다', JSON.stringify(calls().map((c) => c.seal)));
  gates[1].res(); await wait();
  ok(!/저장 안 됨/.test(note(cns[0])) && !q('#root [data-x2-unsaved]'), '뒤늦게 성공하면 표시를 지운다');

  console.log('■ 저장 도중 구독 갱신 · 다른 폰');
  fresh();
  let gate = null;
  W.__onXseal = () => new Promise((res) => { gate = res; });
  await type3(cns[0], '784');
  setv(tail(cns[1]), '7'); await wait();
  await upd({ xraySeals: { [cns[1]]: { seal: '515111' }, [cns[2]]: { seal: '515222' } } });
  ok(D.activeElement === tail(cns[1]) && tail(cns[1]).value === '7', '치는 줄은 다른 폰이 바꿔도 그대로');
  ok(tail(cns[2]).value === '222', '치는 중이 아닌 줄은 새 값', tail(cns[2]).value);
  ok(tail(cns[0]).value === '784', '저장 중인 줄은 친 번호');
  gate(); await blur(); W.__onXseal = null; W.__calls = [];
  tail(cns[2]).focus(); await wait();
  await upd({ xraySeals: { ...st.xraySeals, [cns[2]]: { seal: '515333' } } });
  await blur();
  ok(calls().length === 0, '손대지 않은 칸에서 나갈 때 옛 값을 다시 쓰지 않는다', JSON.stringify(calls()));
  ok(tail(cns[2]).value === '333', '나가면 새 값');

  console.log('■ 지우기 — 봉인한 사람이 있으면 한 번 묻는다');
  fresh({ xraySeals: { [cns[0]]: { seal: '515784', sealer: '검수원5', sealerAt: 1, eseal: 'E9' }, [cns[1]]: { seal: '515707' } } });
  await type3(cns[0], ''); await blur();
  ok(!!sheet() && calls().length === 0, '봉인한 사람이 있으면 화면 안 판으로 묻는다');
  await click(sheetBtn(/취소/));
  ok(!sheet() && calls().length === 0 && tail(cns[0]).value === '784', '취소하면 저장 없이 원래 번호', tail(cns[0]).value);
  await type3(cns[0], ''); await blur(); await click(sheetBtn(/번호 지우기/));
  ok(calls().length === 1 && calls()[0].seal === '' && calls()[0].eseal === 'E9' && calls()[0].opt === null, '확인하면 빈칸으로 저장 · 전자봉인 그대로', JSON.stringify(calls()));
  W.__calls = [];
  await type3(cns[1], ''); await blur();
  ok(!sheet() && calls().length === 1 && calls()[0].seal === '', '봉인한 사람이 없으면 바로 빈칸 저장', JSON.stringify(calls()));

  console.log('■ 화면이 사라진 뒤 응답');
  fresh();
  let g2 = null;
  W.__onXseal = () => new Promise((res, rej) => { g2 = rej; });
  errs.length = 0;
  await type3(cns[0], '784'); await blur();
  X.unmount('root'); await wait();
  g2(new Error('늦은 거절')); await wait();
  ok(!errs.length, '사라진 화면에 늦은 응답이 와도 오류가 없다', errs.join(' | '));
  W.__onXseal = null; X.tab(st); await wait();
  ok(/저장 안 됨/.test(note(cns[0])), '돌아오면 «저장 안 됨» 이 남아 있다', note(cns[0]));

  console.log('■ 앞자리 모두 바꾸기 — 빈 줄에만');
  fresh({ xraySeals: { [cns[0]]: { seal: '515784' } } });
  await click(q('#root [data-x2-prefix-all]'));
  ok(!!sheet() && sheetBtn(/바꾸기/).disabled && /세 자리/.test(sheet().textContent), '세 자리를 치기 전에는 못 누르고 까닭이 있다');
  setv(q('input', sheet()), '520'); await wait(); await click(sheetBtn(/바꾸기/));
  ok(calls().length === 0, '바꾸는 것만으로는 저장하지 않는다');
  ok(q('[data-x2-prefix]', rowEl(cns[0])).textContent === '515' && q('[data-x2-prefix]', rowEl(cns[1])).textContent === '520', '넣은 줄은 515 그대로 · 빈 줄은 520');
  await type3(cns[1], '001');
  ok(calls()[0].seal === '520001', '빈 줄에 520001 저장');
  await type3(cns[0], '999');
  ok(calls().some((c) => c.seal === '515999'), '이미 넣은 줄은 자기 앞자리로 고친다');
  fresh({ xraySeals: { [cns[0]]: { seal: '520001' }, [cns[1]]: { seal: '520002' } } });
  ok(q('[data-x2-prefix]', rowEl(cns[2])).textContent === '520' && /520 모두 바꾸기/.test(txt('#root [data-x2-prefix-all]')), '이 배에서 넣은 번호의 앞자리(520)를 채운다');

  console.log('■ 현장에서 봉인');
  const five5 = Object.fromEntries(cns.map((c, i) => [c, { seal: '515' + five[i], eseal: i === 0 ? 'E1' : '' }]));
  fresh({ xraySeals: { ...five5, [cns[4]]: { seal: '' } } });
  await click(q('#root [data-x2-step="seal"]'));
  ok(/봉인할 때마다 누릅니다/.test(txt('#root [data-x2-guide]')), '봉인 단계 안내');
  const sb = (c) => q('[data-x2-seal-btn]', rowEl(c));
  ok(sb(cns[4]).disabled && /번호/.test(sb(cns[4]).textContent) && /번호 없음/.test(rowEl(cns[4]).textContent), '번호 없는 줄의 봉인함은 회색 + 까닭');
  await click(sb(cns[0]));
  ok(calls().length === 1 && calls()[0].opt.register === true && calls()[0].seal === '515784' && calls()[0].eseal === 'E1', '[봉인함] → register:true · 번호·전자봉인 그대로', JSON.stringify(calls()));
  await upd({ xraySeals: seal(cns[0], { sealer: ME, sealerAt: 2 }) });
  W.__calls = [];
  await click(q('[data-x2-name-btn]', rowEl(cns[0])));
  ok(!!sheet() && calls().length === 0, '이름을 누르면 판만 뜨고 지워지지 않는다');
  ok(!!q('input', sheet()) && !!sheetBtn(/봉인 안 함으로/), '판에 이름 고르기 · 이름 치기 · 봉인 안 함으로');
  await click(sheetBtn(/봉인 안 함으로/));
  ok(calls().length === 1 && calls()[0].opt.register === false, '봉인 안 함 → register:false');
  await upd({ xraySeals: seal(cns[0], { sealer: ME, sealerAt: 3 }) });
  W.__calls = [];
  await click(q('[data-x2-name-btn]', rowEl(cns[0]))); setv(q('input', sheet()), '홍길동'); await wait(); await click(sheetBtn(/이 이름으로/));
  ok(calls().length === 1 && calls()[0].opt.sealer === '홍길동', '이름 치기 → {sealer}');
  W.__calls = [];
  await click(q('#root [data-x2-person]')); setv(q('input', sheet()), '김철수'); await wait(); await click(sheetBtn(/이 이름으로/));
  ok(/봉인한 사람 김철수/.test(txt('#root [data-x2-person]')), '[봉인한 사람] 이 바뀐다');
  await click(sb(cns[1]));
  ok(calls().length === 1 && calls()[0].opt.sealer === '김철수', '내가 아니면 {sealer: 그 이름}', JSON.stringify(calls()));
  X.unmount('root'); X.tab(st); await wait(); await click(q('#root [data-x2-step="seal"]'));
  ok(txt('#root [data-x2-person]').includes(ME), '화면을 나갔다 오면 로그인한 사람으로');
  ok(!!q('#root [data-x2-step="seal"]'), '봉인 단계가 그대로 있다');
  //  번호 없음 → 번호 넣기의 그 칸
  await click(q('[data-x2-goto]', rowEl(cns[4])));
  ok(D.activeElement === tail(cns[4]), '«번호 없음» 을 누르면 번호 넣기의 그 칸');

  console.log('■ 파트너 몫 — 한 벌(registerRest)');
  fresh({ xraySeals: five5 });
  await click(q('#root [data-x2-step="seal"]'));
  await click(q('#root [data-x2-rest]'));
  ok(!!sheet() && calls().length === 0, '처음이면 이름부터');
  setv(qa('input', sheet())[0], '홍길동'); setv(qa('input', sheet())[1], '김철수'); await wait(); await click(sheetBtn(/저장/));
  ok(/남은 5대는 홍길동 몫/.test(txt('#root [data-x2-rest]')) && /김철수/.test(txt('#root [data-x2-rest2]')), '단추에 누구 몫인지 · 셋째 단추', txt('#root [data-x2-rest]'));
  await click(q('#root [data-x2-rest]'));
  ok(!!sheet() && /그래도 등록/.test(sheet().textContent) && calls().length === 0, '내 몫 0대면 한 번 묻는다');
  await click(sheetBtn(/취소/));
  ok(!sheet() && calls().length === 0, '취소하면 저장하지 않는다');
  await click(q('#root [data-x2-rest]')); await click(sheetBtn(/그래도 등록/)); await until(() => /몫으로 등록했습니다/.test(txt('#root [data-x2-guide]')));
  ok(calls().length === 5 && calls().every((c) => c.opt.sealer === '홍길동') && /5대를 홍길동 몫으로 등록했습니다/.test(txt('#root [data-x2-guide]')), '남은 5대 등록 · 결과 글', txt('#root [data-x2-guide]'));
  fresh({ xraySeals: five5 });
  W.localStorage.setItem('tally_partner_name', ME);
  X.unmount('root'); X.tab(st); await wait(); await click(q('#root [data-x2-step="seal"]')); await click(q('#root [data-x2-rest]'));
  ok(calls().length === 0 && /내 이름과 같습니다/.test(txt('#root [data-x2-guide]')) || /그래도 등록/.test((sheet() || {}).textContent || ''), '내 이름과 같은 파트너는 저장하지 않는다');
  if (sheet()) { await click(sheetBtn(/그래도 등록/)); ok(calls().length === 0 && /내 이름과 같습니다/.test(txt('#root [data-x2-guide]')), '그래도 등록해도 막는 글', txt('#root [data-x2-guide]')); }
  //  저장 중인 칸이 있으면 일괄을 시작하지 않는다
  fresh({ xraySeals: { ...five5, [cns[4]]: {} } });
  W.localStorage.setItem('tally_partner_name', '홍길동'); X.unmount('root'); X.tab(st); await wait();
  W.__onXseal = () => new Promise(() => {});
  await type3(cns[4], '709'); await blur(); await click(q('#root [data-x2-step="seal"]')); await click(q('#root [data-x2-rest]')); await click(sheetBtn(/그래도 등록/));
  ok(calls().length === 1 && /저장 중인 칸이 있습니다/.test(txt('#root [data-x2-guide]')), '저장 중인 칸이 있으면 일괄을 시작하지 않는다', txt('#root [data-x2-guide]'));

  console.log('■ 조회만 · 임원진 · 선적 · 0대');
  const ymd = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
  fresh({ xraySeals: five5 });
  W.localStorage.setItem('tallyone_me_today', JSON.stringify({ name: ME, ymd }));
  W.localStorage.setItem('tallyone_work_choice', JSON.stringify({ name: ME, ymd, mode: 'view', voyageKey: '', equip: '', at: Date.now() }));
  X.unmount('root'); X.tab(st); await wait();
  ok(/조회만/.test(txt('#root [data-x2-guide]')) && cns.every((c) => tail(c).disabled && q('[data-x2-prefix]', rowEl(c)).disabled) && q('#root [data-x2-prefix-all]').disabled, '조회만 — 잠그고 까닭', txt('#root [data-x2-guide]'));
  await click(q('#root [data-x2-step="seal"]'));
  ok(cns.every((c) => q('[data-x2-seal-btn]', rowEl(c)).disabled) && q('#root [data-x2-rest]').disabled, '조회만 — 봉인함·몫 잠김');
  ok(!q('#root [data-x2-print]').disabled, '조회만도 출력은 된다');
  ok(calls().length === 0, '조회만은 저장 0');
  const execName = '임원시험';
  X.setExecView({ [execName]: true });
  fresh({ inspector: execName, xraySeals: five5 });
  ok(/임원진/.test(txt('#root [data-x2-guide]')) && cns.every((c) => tail(c).disabled), '임원진 — 잠그고 까닭', txt('#root [data-x2-guide]'));
  X.setExecView({});
  fresh({ mode: 'loading', voyage: { info: fx.info, loading: {} }, xrayMap: {}, containers: [] }, {});
  ok(/X-RAY 목록은 양하에서 봅니다/.test(txt('#root [data-x2-root]')), '선적 — «X-RAY 목록은 양하에서 봅니다»');
  fresh({ xrayMap: {}, containers: [] });
  ok(/세관 X-RAY 목록이 없습니다/.test(txt('#root [data-x2-root]')) && /검수업체컨테이너목록조회/.test(txt('#root [data-x2-root]')) && q('#root [data-x2-print]').disabled, '0대 — 올릴 파일 이름까지 안내 · 출력 잠김');

  console.log('■ 접힌 칸 · 구분 거르기 · 찾기 · 컨 상세');
  const opened = [];
  fresh({ xraySeals: five5, onOpenContainer: (c) => opened.push(c), onBack: () => opened.push('back'), voyage: { info: { ...fx.info, mrnIn: '' }, discharge: fx.discharge } });
  ok(/서류 머리/.test(txt('#root [data-x2-fold]')) && /MRN 없음/.test(txt('#root [data-x2-fold]')), '접힌 칸에 빨간 «MRN 없음»', txt('#root [data-x2-fold]'));
  await click(q('#root [data-x2-fold]'));
  ok(/X-RAY 대상/.test(txt('#root [data-x2-foldbody]')) && /검수예정 목록 올리기/.test(txt('#root [data-x2-foldbody]')) && /MRN 을 못 찾았습니다/.test(txt('#root [data-x2-foldbody]')), '펼치면 구분 칩·MRN 까닭·올리기');
  ok(!q('#root [data-x2-search]'), '8대 미만은 찾기 칸 없음');
  await click(q('[data-x2-cn]', rowEl(cns[0])));
  ok(opened.length === 1 && opened[0].cn === cns[0], '컨번호를 누르면 컨 상세');
  await click(q('#root [data-x2-back]'));
  ok(opened[1] === 'back', '뒤로');

  console.log('■ 출력 — 두 화면 같은 종이');
  const big = X.voys.OBWH_2823E;
  const bigP = { voyage: { info: big.info, discharge: big.discharge }, voyageKey: 'OBWH_2823E', mode: 'discharge', inspector: ME, containers: Object.values(big.discharge.edi), xrayMap: big.discharge.xrayList, xraySeals: big.discharge.xraySeals, compMap: big.discharge.completed, portMisData: {} };
  fresh(bigP, { key: 'OBWH_2823E' });
  ok(order().length === 20 && !!q('#root [data-x2-search]'), '20대 — 찾기 칸');
  await click(q('#root [data-x2-print]'));
  const newHtml = docs.map((d) => d.html).join('');
  docs.length = 0; X.setNewXrayOn(false); await wait();
  await click(qa('#root button').find((b) => /^출력/.test(b.textContent.trim())));
  ok(!!newHtml && newHtml === docs.map((d) => d.html).join(''), '새 화면 [출력] 종이 = 지금 화면 종이(글자까지)', newHtml.length);
  X.setNewXrayOn(true); await wait(); docs.length = 0;
  setv(q('#root [data-x2-search]'), order()[0]); await wait();
  ok(order().length === 1 && /찾은 1대만/.test(txt('#root [data-x2-print]')), '찾기 — 끝 네 자리 · 단추에 «찾은 1대만»', txt('#root [data-x2-print]'));
  await click(q('#root [data-x2-search-clear]'));
  ok(q('#root [data-x2-search]').value === '' && order().length === 20, '찾기 지우기 ✕ — 20대가 다시 보임', order().length);
  await click(q('#root [data-x2-fold]'));
  await click(qa('#root [data-x2-kind]').find((b) => /^X-RAY[0-9]/.test(b.textContent)));
  ok(/X-RAY만 \d+대/.test(txt('#root [data-x2-print]')), '거른 채면 «X-RAY만 N대»', txt('#root [data-x2-print]'));
  for (const on of [false, true]) {
    X.unmount('root'); docs.length = 0; alerts.length = 0; X.setNewXrayOn(on);
    let printed = 0;
    X.tab({ ...bigP, autoPrint: true, onPrinted: () => { printed++; } }); await until(() => docs.length >= 1);
    ok(docs.length === 1 && printed === 1 && !alerts.length, `출력센터 자동 출력 — ${on ? '새' : '지금'} 화면에서 종이 한 번`, `${docs.length}/${printed}`);
  }

  console.log('■ 2차 1 — 붙여넣기 여섯 자리');
  const saved = () => calls().map((c) => c.seal);
  for (const [raw, label] of [['515784', '여섯 자리'], ['515-784', '줄표 섞임'], ['５１５７８４', '전각']]) {
    fresh(); tail(cns[0]).focus(); await wait(); setv(tail(cns[0]), raw); await wait(); await blur();
    ok(saved().join() === '515784' && tail(cns[0]).value === '784', `붙여넣기(${label}) → 515784 한 번`, saved().join());
  }
  fresh(); tail(cns[0]).focus(); await wait(); setv(tail(cns[0]), '515784'); await wait();
  ok(D.activeElement === tail(cns[1]), '붙여넣기 뒤 다음 칸');

  console.log('■ 2차 2 — 네 자');
  const s784 = { [cns[0]]: { seal: '515784' } };
  for (const raw of ['7849', '9784', '784515784']) {
    fresh({ xraySeals: s784 }); tail(cns[0]).focus(); await wait(); setv(tail(cns[0]), raw); await wait(); await blur();
    ok(calls().length === 0 && /세 자리만 치십시오/.test(note(cns[0])) && tail(cns[0]).value === raw, `${raw} — 저장 안 함 · «세 자리만 치십시오» · 글자 남음`, saved().join() + ' / ' + note(cns[0]));
  }
  tail(cns[0]).focus(); await wait(); setv(tail(cns[0]), '978'); await wait();
  ok(calls().length === 0 && D.activeElement === tail(cns[0]), '넘친 글자를 지워 세 자가 돼도 저절로 저장하지 않는다', saved().join());
  await blur();
  ok(saved().join() === '515978', '나가면 보이는 세 자를 저장', saved().join());
  fresh({ xraySeals: s784 }); tail(cns[0]).focus(); await wait();
  tail(cns[0]).setSelectionRange(1, 1); await click(tail(cns[0]));
  ok(tail(cns[0]).selectionStart === 0 && tail(cns[0]).selectionEnd === 3, '칸을 한 번 더 누르면 전부 골라진다', `${tail(cns[0]).selectionStart}-${tail(cns[0]).selectionEnd}`);

  fresh(); tail(cns[0]).focus(); setv(tail(cns[0]), '7'); await wait();
  ok(tail(cns[0]).selectionStart === 1 && tail(cns[0]).selectionEnd === 1, '초점 직후 바로 친 첫 글자를 뒤늦은 «전부 고르기» 가 덮지 않는다', `${tail(cns[0]).selectionStart}-${tail(cns[0]).selectionEnd}`);

  console.log('■ 2차 3·12 — 거절 → 거절 → [다시]');
  const sbtn = (c) => q('[data-x2-seal-btn]', rowEl(c));
  const stage = async (k) => click(q(`#root [data-x2-step="${k}"]`));
  const retryBtn = (c) => q('[data-x2-retry]', rowEl(c));
  const bothFail = async () => { fresh(); W.__failSeal = [cns[0]]; await type3(cns[0], '784'); await blur(); await stage('seal'); await click(sbtn(cns[0])); W.__failSeal = []; };
  await bothFail();
  ok(calls().length === 2 && calls()[1].seal === '515784' && calls()[1].opt.register === true, '저장 안 된 번호 위의 [봉인함] 은 번호를 함께 보낸다');
  ok(/저장 안 됨 · 515784 · 봉인자/.test(note(cns[0])), '«저장 안 됨 · 번호 · 봉인자»', note(cns[0]));
  W.__calls = []; await click(retryBtn(cns[0]));
  ok(calls().length === 1 && calls()[0].seal === '515784' && calls()[0].opt && calls()[0].opt.register === true && !/저장 안 됨/.test(note(cns[0])), '[다시] 는 번호와 봉인자를 다 보낸다', JSON.stringify(calls()) + note(cns[0]));
  await bothFail(); await upd({ xraySeals: seal(cns[0], { seal: '515999' }) });
  ok(/515999/.test(rowEl(cns[0]).textContent) && !/515784/.test(rowEl(cns[0]).textContent) && /저장 안 됨 · 봉인자/.test(note(cns[0])), '다른 폰이 번호를 바꾸면 새 값이 이긴다(봉인자 표시는 남음)', rowEl(cns[0]).textContent);
  W.__calls = []; await click(retryBtn(cns[0]));
  ok(calls().length === 1 && calls()[0].seal === '515999' && calls()[0].opt.register === true, '그 뒤 [다시] 는 새 번호에 봉인자', JSON.stringify(calls()));
  fresh(); W.__failSeal = [cns[0]]; await type3(cns[0], '784'); await blur(); await upd({ xraySeals: seal(cns[0], { seal: '515999' }) });
  ok(tail(cns[0]).value === '999' && !/저장 안 됨/.test(note(cns[0])) && !q('#root [data-x2-unsaved]'), '번호만 실패했으면 다른 폰 값이 오면 표시도 없다', note(cns[0]));

  console.log('■ 2차 4 — 봉인 거절 뒤 번호 고침');
  fresh({ xraySeals: s784 }); W.__failSeal = [cns[0]]; await stage('seal'); await click(sbtn(cns[0])); W.__failSeal = []; await stage('num'); W.__calls = [];
  await type3(cns[0], '785'); await blur();
  ok(calls().length === 1 && calls()[0].seal === '515785' && calls()[0].opt === null, '번호를 고친 저장에는 봉인자를 싣지 않는다', JSON.stringify(calls()));
  ok(/저장 안 됨 · 봉인자/.test(note(cns[0])) && !!retryBtn(cns[0]), '«저장 안 됨 · 봉인자» 가 남는다', note(cns[0]));
  W.__calls = []; await click(retryBtn(cns[0]));
  ok(calls().length === 1 && calls()[0].seal === '515785' && calls()[0].opt.register === true && !/저장 안 됨/.test(note(cns[0])), '[다시] 로 봉인자를 보낸다', JSON.stringify(calls()));

  console.log('■ 2차 12 — 저장 중 봉인자 이음');
  let gs = [];
  const gated = () => { gs = []; W.__onXseal = () => new Promise((res, rej) => gs.push({ res, rej })); };
  fresh(); gated(); await type3(cns[0], '784'); await blur(); await stage('seal'); await click(sbtn(cns[0]));
  ok(!!q('[data-x2-name-btn]', rowEl(cns[0])) && /515784/.test(rowEl(cns[0]).textContent), '저장 중에는 친 번호와 이름이 보인다', rowEl(cns[0]).textContent);
  gs[0].rej(new Error('거절1')); await until(() => calls().length === 2);
  ok(calls()[1].seal === '515784' && calls()[1].opt.register === true, '뒤 저장이 번호와 봉인자를 둘 다 싣는다');
  gs[1].res(); await wait();
  ok(!/저장 안 됨/.test(note(cns[0])) && !q('#root [data-x2-unsaved]'), '뒤 저장이 성공하면 앞 거절 표시도 없다', note(cns[0]));
  fresh({ xraySeals: s784 }); gated(); await stage('seal'); await click(sbtn(cns[0])); await stage('num'); await type3(cns[0], '785'); await blur();
  gs[0].rej(new Error('거절')); await until(() => calls().length === 2);
  ok(calls()[1].opt === null, '저장 중 번호를 바꿔도 봉인자를 몰래 싣지 않는다', JSON.stringify(calls()[1]));
  gs[1].res(); await wait();
  ok(/저장 안 됨 · 봉인자/.test(note(cns[0])), '앞의 봉인 거절은 남는다', note(cns[0]));

  console.log('■ 2차 5 — 두 자 치고 «515» → Enter');
  fresh(); await type3(cns[0], '70'); await click(q('[data-x2-prefix]', rowEl(cns[0]))); await key(full(cns[0]), 'Enter'); await blur();
  ok(calls().length === 0 && /세 자리를 다 치십시오/.test(note(cns[0])) && tail(cns[0]) && tail(cns[0]).value === '70', '버리지 않고 까닭 글과 친 두 자가 남는다', note(cns[0]));

  console.log('■ 2차 6·12 — 파트너 몫에서 실패한 컨');
  const allFive = Object.fromEntries(cns.map((c, i) => [c, { seal: '515' + five[i] }]));
  fresh({ xraySeals: allFive });
  W.__failSeal = [cns[4]]; await type3(cns[4], '999'); await blur(); W.__failSeal = [];
  W.localStorage.setItem('tally_partner_name', '홍길동'); X.unmount('root'); X.tab(st); await wait(); await stage('seal');
  ok(/남은 4대는 홍길동 몫/.test(txt('#root [data-x2-rest]')), '단추 대수 = 실제로 등록할 대수', txt('#root [data-x2-rest]'));
  W.__calls = []; await click(q('#root [data-x2-rest]'));
  ok(/남은 4대를/.test((sheet() || {}).textContent || ''), '묻는 판의 대수도 같다', (sheet() || {}).textContent);
  await click(sheetBtn(/그래도 등록/)); await until(() => /몫으로 등록했습니다/.test(txt('#root [data-x2-guide]')));
  ok(calls().length === 4 && calls().every((c) => c.cn !== cns[4]), '일괄이 실패한 컨을 안 건드린다', saved().join());
  ok(txt('#root [data-x2-guide]').includes(cns[4].slice(-4)) && /저장이 안 된 1대는 뺐습니다/.test(txt('#root [data-x2-guide]')), '결과 글에 빠진 컨', txt('#root [data-x2-guide]'));
  ok(/저장 안 됨 · 515999/.test(note(cns[4])), '실패 표시는 그대로', note(cns[4]));
  W.localStorage.setItem('tally_partner_name', '홍길동');

  console.log('■ 2차 12 — 일괄 도중 잠금');
  fresh({ xraySeals: allFive }); W.localStorage.setItem('tally_partner_name', '홍길동'); X.unmount('root'); X.tab(st); await wait(); await stage('seal');
  gated(); await click(q('#root [data-x2-rest]')); await click(sheetBtn(/그래도 등록/));
  ok(/등록 중 0\/5/.test(txt('#root [data-x2-guide]')) && cns.every((c) => sbtn(c).disabled) && q('#root [data-x2-rest]').disabled, '일괄 도중 봉인함·몫 잠김', txt('#root [data-x2-guide]'));
  await stage('num');
  ok(cns.every((c) => tail(c).disabled && q('[data-x2-prefix]', rowEl(c)).disabled) && q('#root [data-x2-prefix-all]').disabled, '일괄 도중 번호 칸 잠김');
  X.unmount('root'); W.__onXseal = null;

  console.log('■ 2차 7 — 번호 빠진 채 모두 봉인');
  fresh({ xraySeals: Object.fromEntries(cns.map((c, i) => [c, { seal: i === 4 ? '' : '515' + five[i], sealer: ME, sealerAt: 5 }])) });
  await stage('seal');
  ok(/번호 없는 1대가 있습니다/.test(txt('#root [data-x2-guide]')) && !/제출용/.test(txt('#root [data-x2-guide]')), '«번호 없는 1대가 있습니다» · 제출용이라 하지 않는다', txt('#root [data-x2-guide]'));
  fresh({ xraySeals: Object.fromEntries(cns.map((c, i) => [c, { seal: '515' + five[i], sealer: ME, sealerAt: 5 }])) });
  await stage('seal');
  ok(/모두 봉인했습니다/.test(txt('#root [data-x2-guide]')), '번호도 봉인도 다 되면 제출용 안내');

  console.log('■ 2차 8 — 비쳤다가 되돌려짐');
  for (const late of [false, true]) {
    fresh(); W.__failSeal = [cns[0]];
    const back = () => upd({ xraySeals: {} });
    W.__onXseal = async () => { await tick(0); await upd({ xraySeals: { [cns[0]]: { seal: '515784' } } }); if (!late) await back(); };
    await type3(cns[0], '784'); await until(() => /저장 안 됨/.test(note(cns[0])));
    if (late) await back();
    await blur();
    ok(tail(cns[0]).value === '784' && /저장 안 됨 · 515784/.test(note(cns[0])), `되돌림이 거절 ${late ? '뒤' : '앞'}에 와도 친 번호가 보인다`, tail(cns[0]).value + ' ' + note(cns[0]));
  }

  console.log('■ 2차 9 — 통째 칸 글자');
  const fullType = async (v) => { fresh(); await click(q('[data-x2-prefix]', rowEl(cns[0]))); setv(full(cns[0]), v); await key(full(cns[0]), 'Enter'); await blur(); };
  for (const [raw, want] of [['００００', '0000'], ['ab 12-34', 'AB1234'], ['ａｂ１２', 'AB12'], ['515－784', '515784'], ['1234567', '1234567']]) {
    await fullType(raw);
    ok(saved().join() === want, `«${raw}» → ${want}`, saved().join());
  }
  for (const raw of ['AB12#', '515가84', '- -']) {
    fresh({ xraySeals: s784 }); await click(q('[data-x2-prefix]', rowEl(cns[0]))); setv(full(cns[0]), raw); await key(full(cns[0]), 'Enter'); await blur();
    ok(calls().length === 0 && /영문과 숫자만 칩니다/.test(note(cns[0])), `«${raw}» 는 저장하지 않고 까닭`, saved().join() + ' / ' + note(cns[0]));
  }
  fresh(); await type3(cns[0], '７８４'); await blur();
  ok(saved().join() === '515784', '뒤 세 자리 칸의 전각 숫자', saved().join());
  fresh({ xraySeals: s784 }); await type3(cns[0], '7a'); await blur();
  ok(calls().length === 0 && /숫자만 칩니다/.test(note(cns[0])), '뒤 세 자리 칸의 글자는 말없이 버리지 않는다', note(cns[0]));

  console.log('■ 2차 10 — 앞자리 바꿀 때 덜 친 칸');
  fresh(); await type3(cns[1], '70'); await blur();
  await click(q('#root [data-x2-prefix-all]')); setv(q('input', sheet()), '520'); await wait(); await click(sheetBtn(/바꾸기/));
  ok(tail(cns[1]).value === '70' && q('[data-x2-prefix]', rowEl(cns[1])).textContent === '520' && /세 자리를 다/.test(note(cns[1])), '친 글자는 남고 앞자리만 520', tail(cns[1]).value);
  await type3(cns[1], '700'); await blur();
  ok(saved().join() === '520700', '마저 치면 520700', saved().join());

  console.log('■ 2차 12 — 줄 글 · 찾기 경계 · MRN 다름 · 뒤로');
  const dis = fx.discharge;
  const p2 = (x) => String(x).padStart(2, '0');
  const posWant = (c) => { const e = dis.edi[c]; return e && e.bay && e.row && e.tier ? `${p2(e.bay)}-${p2(e.row)}-${p2(e.tier)}` : '위치 미상'; };
  fresh();
  ok(cns.some((c) => posWant(c) !== '위치 미상') && cns.every((c) => note(c) === `${posWant(c)} · ${dis.xrayList[c].kind}`), '번호 단계 둘째 줄 = 자리 · 구분(사본 값)', cns.map(note).join(' / '));
  await stage('seal');
  ok(cns.every((c) => note(c) === `${posWant(c)} · ${dis.xrayList[c].seal}`), '봉인 단계 둘째 줄 = 자리 · 선사 실(사본 값)', cns.map(note).join(' / '));
  const bd = X.voys.OBWH_2823E.discharge;
  for (const k of [7, 8]) {
    const keys = Object.keys(bd.xrayList).slice(0, k);
    fresh({ xrayMap: Object.fromEntries(keys.map((c) => [c, bd.xrayList[c]])), containers: Object.values(bd.edi) });
    ok(order().length === k && !!q('#root [data-x2-search]') === (k === 8), `${k}대 — 찾기 칸 ${k === 8 ? '있음' : '없음'}`);
  }
  fresh({ voyage: { info: { ...fx.info, callsign: 'TEST1', mrnIn: '26HAND0001I' }, discharge: fx.discharge }, portMisData: { a: { callsign: 'TEST1', eta: '2026-12-23 11:30', etd: '2026-12-23 22:30', mrnIn: '26PMIS0002I' } } });
  ok(/MRN 다름/.test(txt('#root [data-x2-fold]')), '접힌 칸에 «MRN 다름»', txt('#root [data-x2-fold]'));
  const backs = [];
  fresh({ onBack: () => backs.push(1) });
  await click(q('[data-x2-prefix]', rowEl(cns[0]))); setv(full(cns[0]), 'AB12'); await wait(); await click(q('#root [data-x2-back]'));
  ok(backs.length === 1 && saved().join() === 'AB12', '[뒤로] — 다 친 것은 저장', saved().join());
  fresh({ onBack: () => backs.push(1) });
  await type3(cns[0], '70'); await click(q('#root [data-x2-back]'));
  ok(backs.length === 2 && calls().length === 0, '[뒤로] — 덜 친 것은 저장 안 함', saved().join());

  console.log('■ 3차 1·2 — 먼저 비치고 거절');
  const pendingDb = () => { const g = []; W.__onXseal = (cn) => new Promise((res, rej) => { const c = calls().filter((x) => x.cn === cn).pop(); const prev = st.xraySeals[cn]; const put = (v) => { const xs = { ...st.xraySeals }; if (v) xs[cn] = v; else delete xs[cn]; st = { ...st, xraySeals: xs }; X.tab(st); }; put({ ...(prev || {}), seal: c.seal, eseal: c.eseal }); g.push({ no: () => { put(prev); rej(new Error('PERMISSION_DENIED: Permission denied')); }, yes: () => res() }); }); return g; };
  {
    fresh(); const g = pendingDb(); await type3(cns[0], '784'); await blur(); await type3(cns[0], '785'); await blur(); await fire15();
    g[0].no(); await until(() => g.length === 2); g[1].no(); await wait();
    ok(/저장 안 됨 · 515785/.test(note(cns[0])) && tail(cns[0]).value === '785' && !!q('#root [data-x2-unsaved]'), '784→785 둘 다 거절 — 친 번호와 표시가 남는다', note(cns[0]));
    ok(/저장 권한이 막혔습니다/.test(note(cns[0])) && !/PERMISSION|denied/i.test(note(cns[0])), '거절 까닭은 우리말', note(cns[0]));
    ok(/0 \/ 5/.test(txt('#root [data-x2-step="num"]')), '저장 안 된 줄은 «넣은 수» 에 안 센다', txt('#root [data-x2-step="num"]'));
    fresh(); const g2 = pendingDb(); await type3(cns[0], '784'); await blur(); await stage('seal'); await click(sbtn(cns[0]));
    g2[0].no(); await until(() => g2.length === 2); g2[1].no(); await wait();
    ok(new RegExp(`저장 안 됨 · 515784 · 봉인자 ${ME}`).test(note(cns[0])), '번호와 봉인자(이름)가 함께 남는다', note(cns[0]));
    W.__onXseal = echo; W.__calls = []; await click(retryBtn(cns[0]));
    ok(calls().length === 1 && calls()[0].seal === '515784' && calls()[0].opt.register === true, '[다시] 로 함께 저장', JSON.stringify(calls()));
  }

  console.log('■ 3차 3 — 로그인이 바뀐 [다시]');
  fresh({ xraySeals: s784 }); W.__failSeal = [cns[0]]; await stage('seal'); await click(sbtn(cns[0])); W.__failSeal = [];
  st = { ...st, inspector: '검수원9' }; X.unmount('root'); X.tab(st); await wait(); await stage('seal'); W.__calls = [];
  ok(note(cns[0]).includes(`봉인자 ${ME}`), '빨간 글에 누른 사람 이름', note(cns[0]));
  await click(retryBtn(cns[0]));
  ok(calls().length === 0 && !!sheet() && sheet().textContent.includes(`${ME} 이름으로 다시 저장할까요`), '[다시] 는 먼저 묻는다', (sheet() || {}).textContent);
  await click(sheetBtn(/취소/)); ok(calls().length === 0 && /저장 안 됨/.test(note(cns[0])), '취소하면 저장 없음');
  await click(retryBtn(cns[0])); await click(sheetBtn(/이름으로 저장/));
  ok(calls().length === 1 && calls()[0].opt.sealer === ME && calls()[0].seal === '515784', '누른 사람 이름({sealer})으로 저장', JSON.stringify(calls()));

  console.log('■ 3차 6 — 다른 폰이 먼저 봉인');
  fresh({ xraySeals: s784 }); W.__failSeal = [cns[0]]; await stage('seal'); await click(sbtn(cns[0])); W.__failSeal = [];
  await upd({ xraySeals: seal(cns[0], { sealer: '박', sealerAt: 20 }) });
  ok(!/저장 안 됨/.test(note(cns[0])) && !retryBtn(cns[0]) && !q('#root [data-x2-unsaved]') && /박/.test(rowEl(cns[0]).textContent), '내 봉인 실패 표시를 지운다', note(cns[0]));
  fresh({ xraySeals: s784 }); gated(); await stage('seal'); await click(sbtn(cns[0]));
  await upd({ xraySeals: seal(cns[0], { sealer: '박', sealerAt: 20 }) }); gs[0].rej(new Error('거절')); await wait();
  ok(!/저장 안 됨/.test(note(cns[0])), '답보다 먼저 온 다른 폰 봉인도 이긴다', note(cns[0]));

  console.log('■ 3차 5·9 — 누르는 자리 · 둘째 줄');
  fresh(); W.__failSeal = [cns[0]]; await type3(cns[0], '784'); await blur(); W.__failSeal = [];
  ok(/(^| )h-11( |$)/.test(retryBtn(cns[0]).className) && /(^| )h-11( |$)/.test(q('[data-x2-cn]', rowEl(cns[0])).className), '[다시] · 컨번호 단추 높이 44');
  await stage('seal');
  ok(!/truncate/.test(q('[data-x2-note]', rowEl(cns[1])).className), '봉인 단계 둘째 줄은 자르지 않는다');

  console.log('■ 3차 — 종이 머리를 바탕 화면과 견줌');
  {
    const p = { ...bigP, xraySeals: Object.fromEntries(Object.entries(big.discharge.xraySeals).map(([c, v], i) => [c, i < 3 ? { seal: '' } : v])), compMap: {} };
    fresh(p, { key: 'OBWH_2823E' }); st = null; await click(q('#root [data-x2-print]'));
    const mine = docs.map((d) => d.html).join(''); docs.length = 0;
    X.base(p, 'b'); await wait(); await click(qa('#b button').find((b) => /^출력/.test(b.textContent.trim())));
    ok(/\(인계용\)/.test(mine) && mine === docs.map((d) => d.html).join(''), '새 화면 종이 «(인계용)» = 바탕(' + BASE + ') 종이', mine.length);
    X.unmount('b'); docs.length = 0;
  }

  console.log('■ 3차 4 — 치는 중 아래 접기 · 누르는 동안 고정');
  {
    W.visualViewport = { height: 440, offsetTop: 0, addEventListener() {}, removeEventListener() {} };
    fresh();
    const bottom = () => q('#root [data-x2-bottom]').className;
    ok(!/hidden/.test(bottom()), '안 칠 때는 아래 단추가 보인다');
    tail(cns[0]).focus(); await wait();
    ok(/hidden/.test(bottom()), '자판이 올라온 채 치는 중에는 접는다');
    const pe = (el, t) => el.dispatchEvent(new W.Event(t, { bubbles: true }));
    pe(q('[data-x2-prefix]', rowEl(cns[3])), 'pointerdown'); tail(cns[0]).blur(); await tick(30);
    ok(/hidden/.test(bottom()), '누르는 동안(pointerdown 뒤 칸에서 나가도) 자리가 안 움직인다');
    q('[data-x2-scroll]').dispatchEvent(new W.Event('pointercancel', { bubbles: true })); await wait();
    ok(!/hidden/.test(bottom()), '누름이 끝나면 되돌아온다');
    delete W.visualViewport;
  }

  console.log('■ 지금 화면은 바탕(' + BASE + ')과 글자까지 같다 — 사본 35항차 양하·선적');
  X.unmount('root'); X.setNewXrayOn(false); W.localStorage.clear(); if (X.reset) X.reset();
  let same = 0, total = 0, withRows = 0; const diffs = [];
  for (const [k, v] of Object.entries(X.voys)) {
    for (const mode of ['discharge', 'loading']) {
      const s = v[mode] || {};
      const p = { voyage: { info: v.info, [mode]: s }, voyageKey: k, mode, inspector: ME, containers: Object.values(s.edi || {}), xrayMap: s.xrayList || {}, xraySeals: s.xraySeals || {}, compMap: s.completed || {}, portMisData: {} };
      X.tab(p, 'a'); X.base(p, 'b'); await wait(1);
      const a = D.getElementById('a').innerHTML, b = D.getElementById('b').innerHTML;
      total++; if (a === b && a.length > 0) same++; else diffs.push(k + ' ' + mode);
      if (Object.keys(s.xrayList || {}).length) withRows++;
      X.unmount('a'); X.unmount('b');
    }
  }
  ok(same === total && total === 70 && withRows >= 30, `그려진 HTML 이 같다 (${same}/${total} · 줄 있는 것 ${withRows})`, diffs.slice(0, 5).join(', '));
  //  같은 손놀림 → 같은 저장 부름 · 같은 저장소 칸
  const run = async (which) => {
    W.localStorage.clear(); W.__calls = []; if (X.reset) X.reset();
    const p = { ...bigP, xraySeals: Object.fromEntries(Object.entries(big.discharge.xraySeals).map(([c, s], i) => [c, i < 3 ? { seal: '' } : { seal: s.seal }])), compMap: {} };
    X[which](p, 'r'); await wait();
    const r = D.getElementById('r');
    const rows = () => qa('tbody tr', r);
    await click(q('button', rows()[0].querySelectorAll('td')[6]));
    let inp = q('input', rows()[0]); setv(inp, 'kc001'); await key(inp, 'Enter');
    await click(q('input[type=checkbox]', rows()[4]));
    const pin = q('input[aria-label="파트너 이름"]', r); setv(pin, '홍길동'); await wait();
    pin.dispatchEvent(new W.FocusEvent('focusout', { bubbles: true })); await wait();
    await click(q('[data-testid="xray-rest-btn"]', r)); await wait();
    const ask = qa('[data-testid="xray-rest-ask"] button', r).find((x) => /그래도/.test(x.textContent)); if (ask) { await click(ask); await wait(); }
    const out = { calls: JSON.stringify(W.__calls), ls: JSON.stringify(Object.keys(W.localStorage).sort().map((kk) => [kk, W.localStorage.getItem(kk).replace(/\d{10,}/g, 'T')])), html: r.innerHTML };
    X.unmount('r'); return out;
  };
  const A = await run('tab'), B = await run('base');
  ok(A.calls === B.calls && JSON.parse(A.calls).length > 3, `같은 손놀림의 저장 부름이 같다 (${JSON.parse(A.calls).length}번)`);
  ok(A.ls === B.ls, '폰 저장소 칸이 같다', A.ls + ' / ' + B.ls);
  ok(A.html === B.html, '손놀림 뒤 HTML 도 같다');

  console.log(bad ? `\n✗ X-RAY 새 화면 연막 ${bad}건 실패 (${n}항목)` : `\n✓ X-RAY 새 화면 연막 통과 (${n}항목)`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('✗ 연막이 죽었다 — ' + (e && e.stack || e)); process.exit(1); });
