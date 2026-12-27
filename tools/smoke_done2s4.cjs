// «끝난 배» 연막검사 4단계(smoke_done2.cjs 가 부른다) — 공용 PC 의 이름별 자리(비밀번호 뒤에만) · 수석 화면 자리 · 미르 «지난 7일» · 로그인 화면.
const path = require('path');
const fs = require('fs');
const cp = require('child_process');

module.exports = async ({ ROOT, BASE, ok }) => {
  const { JSDOM } = require(path.join(ROOT, 'node_modules', 'jsdom'));
  const esbuild = require(path.join(ROOT, 'node_modules', 'esbuild'));
  const tick = (ms = 10) => new Promise((r) => setTimeout(r, ms));
  const NOW = Date.parse('2026-12-25T21:00:00+09:00');
  const mem = () => { const m = new Map(); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
  const load = async (contents, old = false) => {
    const out = (await esbuild.build({ stdin: { contents, resolveDir: ROOT, loader: 'js' }, bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'error', absWorkingDir: ROOT,
      plugins: old ? [{ name: 'old', setup(b) { b.onLoad({ filter: /src\/(lastPlace|chiefAnswers)\.js$/ }, (a) => ({ contents: cp.execFileSync('git', ['show', `${BASE}:src/${path.basename(a.path)}`], { cwd: ROOT, encoding: 'utf8' }), loader: 'js', resolveDir: path.join(ROOT, 'src') })); } }] : [] })).outputFiles[0].text;
    const m = { exports: {} }; new Function('module', 'exports', 'require', out)(m, m.exports, require); return m.exports;
  };
  const SRC = `export * from './src/lastPlace.js'; export * from './src/chiefSpot.js'; export { setScreenOn } from './src/screenPick.js';`;
  const place = { voyageKey: 'SWAL_2612N', mode: 'loading', screen: 'bayview', vsl: 'SWAL', choice: { mode: 'work', voyageKey: 'SWAL_2612N', equip: '1호기', shift: 'night' } };
  const bay = { bay: 15, tier: 'deck', label: '(14)15' };
  const use = () => { global.localStorage = mem(); global.sessionStorage = mem(); global.window = { dispatchEvent() {}, addEventListener() {}, removeEventListener() {} }; };
  const dump = () => JSON.stringify([...localStorage.m, ...sessionStorage.m]);

  console.log('■ 개인 폰 — 칸 이름과 값이 앞 판과 같다');
  {
    const out = [];
    for (const old of [true, false]) {
      use();
      const L = await load(old ? `export * from './src/lastPlace.js'; export { setScreenOn } from './src/screenPick.js';` : SRC, old);
      L.setScreenOn('find', true);
      L.writeLastPlace({ ...place, name: '김검수' }, NOW);
      if (!old) L.writeBaySpot('SWAL_2612N', 'loading', { by: '김검수', ...bay });
      else localStorage.setItem(L.bayLastKey('SWAL_2612N', 'loading'), JSON.stringify({ by: '김검수', ...bay }));
      out.push(dump());
    }
    ok(out[0] === out[1], '칸 이름·값이 글자까지 같다', out.join(' / '));
  }
  console.log('■ 공용 PC — 이름별 자리');
  {
    use(); localStorage.setItem('gmSharedPc', '{"on":1}');
    const L = await load(SRC);
    L.setScreenOn('find', true);
    const save = (name, key) => { L.setPlaceWho(name); L.openLastPlace(name); const w = L.writeLastPlace({ ...place, name, voyageKey: key }, NOW); L.writeBaySpot(key, 'loading', { by: name, ...bay }, NOW); return w; };
    ok(!L.writeLastPlace({ ...place, name: '김검수' }, NOW), '비밀번호를 안 거치면 적지 않는다');
    save('김검수', 'SWAL_2612N'); save('박검수', 'ATPR_2657W');
    ok(!/김검수|박검수/.test(dump()), '저장소 전체에 이름이 없다', dump());
    L.setPlaceWho('');
    ok(L.readLastPlace() === null && L.readBayLast('SWAL_2612N', 'loading', '김검수') === null, '비밀번호 앞에서는 읽히지 않는다');
    L.setPlaceWho('김검수');
    ok(L.readLastPlace().voyageKey === 'SWAL_2612N' && L.readLastPlace().name === '김검수' && L.readBayLast('SWAL_2612N', 'loading', '김검수').bay === 15 && L.readBayLast('ATPR_2657W', 'loading', '김검수') === null, '자기 자리만 보인다');
    L.setPlaceWho('');
    ok(!L.restorePlaceWho('김검수'), '비운 뒤에는 새 판 새로 고침도 되살리지 않는다');
    L.setPlaceWho('박검수');
    ok(L.restorePlaceWho('박검수') && L.readLastPlace().voyageKey === 'ATPR_2657W', '로그인이 살아 있는 탭의 새로 고침은 이어 읽는다');
    L.shutLastPlace('박검수');
    L.setPlaceWho('박검수'); const gone = L.readLastPlace() === null && L.readBayLast('ATPR_2657W', 'loading', '박검수') === null; L.setPlaceWho('김검수');
    ok(gone && !!L.readLastPlace(), '손 로그아웃은 그 사람 칸만 지운다');
    L.openLastPlace('김검수'); L.writeLastPlace({ ...place, name: '김검수' }, NOW + 37 * 3600000);
    ok([...localStorage.m.keys()].filter((k) => /^t1_lp:|#/.test(k)).length === 1, '36시간 지난 칸은 적을 때 지운다', [...localStorage.m.keys()].join());
    const V = (x) => L.resumeVerdict({ ...place, name: '김검수', at: NOW }, { on: true, shared: true, now: NOW, rolesReady: true, voyagesLoaded: true, inspectorsLoaded: true, hasVoyage: () => true, exempt: false, choice: place.choice, holderOf: () => '', ...x }).kind;
    ok(V({}) === 'none' && V({ pwOk: true }) === 'go', '판정 — 공용이면 비밀번호를 거쳤을 때만');
  }
  console.log('■ 수석 화면 자리');
  {
    use(); const L = await load(SRC);
    L.writeChiefSpot('수석', { tab: 'progress' }, NOW);
    ok(!localStorage.m.has('t1_chiefSpot'), '끈 기기는 적지 않는다');
    L.setScreenOn('find', true); L.setScreenOn('done', true);
    L.writeChiefSpot('수석', { tab: 'progress' }, NOW); L.writeChiefSpot('수석', { open: 'A_1E' }, NOW);
    ok(L.readChiefSpot('수석', NOW).tab === 'progress' && L.readChiefSpot('수석', NOW).open === 'A_1E' && L.readChiefSpot('딴이', NOW) === null && L.readChiefSpot('수석', NOW + 13 * 3600000) === null, '자기 것만 · 12시간');
    localStorage.setItem('gmSharedPc', '{"on":1}'); const S = await load(SRC); S.setPlaceWho('수석'); S.writeChiefSpot('수석', { tab: 'progress' }, NOW);
    ok(!dump().includes('"by":"수석"') && S.readChiefSpot('수석', NOW).tab === 'progress', '공용 PC 는 이름 대신 표');
    S.setPlaceWho(''); ok(S.readChiefSpot('수석', NOW) === null, '비밀번호 앞에서는 읽히지 않는다');
  }
  console.log('■ 미르 «마감텔리 미생성»');
  {
    const q = `export { answerTallyPending } from './src/chiefAnswers.js';`;
    const [A, B] = [await load(q, true), await load(q)];
    const tp = { OLD_1E: { vsl: 'OLD', archivedAt: NOW - 30 * 86400000, tallyMadeAt: 0 }, NEW_1E: { vsl: 'NEW', archivedAt: NOW - 86400000, tallyMadeAt: 0 } };
    ok(B.answerTallyPending(tp) === A.answerTallyPending(tp), '인자가 없으면 앞 판과 같은 답');
    const t = B.answerTallyPending(tp, { recentDays: 7, now: NOW });
    ok(/지난 7일.*1건/.test(t) && t.includes('NEW') && !t.includes('OLD') && /끝난 배/.test(t), '켠 기기 — 지난 7일 것만', t);
    ok(['src/components/MirFab.jsx', 'src/pages/GlobalSearchPage.jsx'].every((f) => /tallyRecentDays:\s*isScreenOn\('done'\)/.test(fs.readFileSync(path.join(ROOT, f), 'utf8'))), '재료를 넘기는 두 곳이 화면 고르기를 함께 넘긴다');
  }
  console.log('■ 로그인 화면(공용 PC)');
  {
    const code = (await esbuild.build({ stdin: { contents: `import React from 'react'; import { createRoot } from 'react-dom/client'; import { flushSync } from 'react-dom'; import LoginPage from './src/pages/LoginPage.jsx'; import { setServerRoles, setExecView } from './src/staffList.js';
      setServerRoles({ 가부수: '부수석' }); setExecView({});      window.__go = (p) => { const r = createRoot(document.getElementById('root')); flushSync(() => r.render(<LoginPage {...p} />)); };`, resolveDir: ROOT, loader: 'jsx' }, bundle: true, write: false, format: 'iife', platform: 'browser', jsx: 'automatic', logLevel: 'silent', absWorkingDir: ROOT, external: ['fs', 'path', 'url'],
      loader: { '.json': 'json', '.png': 'dataurl' }, define: { 'process.env.NODE_ENV': '"development"', 'import.meta.url': '"file:///x"' },
      plugins: [{ name: 'login', setup(b) {
        b.onResolve({ filter: /^firebase\// }, () => ({ path: path.join(ROOT, 'src/sandbox/memfb.js') }));
        b.onResolve({ filter: /^pdfjs-dist/ }, () => ({ path: 'pdf', namespace: 'empty' }));
        b.onLoad({ filter: /.*/, namespace: 'empty' }, () => ({ contents: 'export const GlobalWorkerOptions = {}; export const getDocument = () => null; export default "";', loader: 'js' }));
        //  비밀번호 창구는 시험용 — 비밀번호 1234 만 맞는다.
        b.onResolve({ filter: /guardApi\.js$/ }, (a) => (a.namespace === 'guard' ? { path: path.join(ROOT, 'src/guardApi.js') } : { path: 'g', namespace: 'guard' }));
        b.onLoad({ filter: /.*/, namespace: 'guard' }, () => ({ resolveDir: ROOT, loader: 'js', contents: "export * from './src/guardApi.js'; export const guardGet = async () => ({ locks: { 가부수: { pwHash: 'x' } } }); export const guardVerify = async (n, pw) => ({ ok: pw === '1234' });" }));
      } }] })).outputFiles[0].text;
    const outside = [];
    const run = async (pw) => {
      const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
      const W = dom.window; const picked = [];
      W.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
      W.alert = () => {}; W.Element.prototype.scrollIntoView = () => {};
      W.fetch = async (u) => { if (!/^https?:/.test(String(u))) throw new Error('없음'); outside.push(String(u).split('?')[0]); throw new Error('연막검사 — 실 요청 금지'); };
      W.eval(`const R = Date; const T = ${NOW}; window.Date = class extends R { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } };`);
      W.__sbx = { db: {}, top: Object.fromEntries(['ships', 'inspectors', 'config', 'ship_bay_dict', 'staffList', 'portMis'].map((t) => [t, 'ok'])), subs: [], log: [], seq: 0 };
      W.localStorage.setItem('gmSharedPc', '{"on":1}'); W.localStorage.setItem('t1_scr_find', '1');
      W.eval(code);
      //  이 사람이 앞서 남긴 자리
      const L = await load(SRC); global.localStorage = W.localStorage; global.sessionStorage = W.sessionStorage; global.window = W;
      L.setPlaceWho('가부수'); L.openLastPlace('가부수'); L.writeLastPlace({ ...place, name: '가부수' }, NOW - 600000); L.writeBaySpot('SWAL_2612N', 'loading', { by: '가부수', ...bay }, NOW); L.setPlaceWho(''); W.sessionStorage.clear();
      W.__go({ extraStaff: { 가부수: { name: '가부수' } }, inspectors: { 가부수: { name: '가부수' } }, voyages: { SWAL_2612N: { info: { vsl: 'SWAL', voy_l: '2612N' } } }, voyagesLoaded: true, onSelect: (...a) => picked.push(a) });
      await tick(60);
      const before = W.document.body.textContent;
      const btn = (re) => [...W.document.querySelectorAll('button')].find((b) => re.test(b.textContent));
      //  공용 PC 첫 화면 — «이름 직접 입력» 칸에 적고 Enter
      const type = (el, v) => { Object.getOwnPropertyDescriptor(W.HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new W.Event('input', { bubbles: true })); };
      const nameBox = [...W.document.querySelectorAll('input')].find((e) => e.type !== 'password');
      if (nameBox) { type(nameBox, '가부수'); await tick(20); nameBox.dispatchEvent(new W.KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await tick(60); }
      (btn(/가부수 님으로 시작/) || { click() {} }).click(); await tick(60);
      const input = W.document.querySelector('input[type="password"]');
      if (input) { Object.getOwnPropertyDescriptor(W.HTMLInputElement.prototype, 'value').set.call(input, pw); input.dispatchEvent(new W.Event('input', { bubbles: true })); await tick(20); input.dispatchEvent(new W.KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await tick(80); }
      return { W, before, input, picked, btn };
    };
    const bad = await run('0000');
    ok(!!bad.input && !/SWAL|하던 자리|\(14\)15/.test(bad.before), '비밀번호 앞 화면 글에 앞사람의 배·베이가 없다');
    ok(!bad.W.document.querySelector('[data-login-shared-go]') && !bad.picked.length, '틀린 비밀번호면 읽지 않는다');
    const good = await run('1234');
    const go = good.W.document.querySelector('[data-login-shared-go]');
    ok(!!go && /하던 자리로 — SWAL 선적, \(14\)15 데크/.test(go.textContent) && !good.picked.length, '맞으면 고르기 화면 맨 위에 초록 단추 — 저절로 열지 않는다', go ? go.textContent : good.W.document.body.textContent.slice(0, 200));
    if (go) { go.click(); await tick(20); }
    ok(good.picked.length === 1 && good.picked[0][2].resume.voyageKey === 'SWAL_2612N', '누르면 그 자리로', JSON.stringify(good.picked));
    ok(true, `(참고) 로그인 화면이 부른 주소 ${outside.length}건은 모두 막았다`);
  }
};
