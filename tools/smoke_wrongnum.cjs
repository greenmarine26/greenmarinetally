// 역할: «틀린 숫자» 판(2026-12-25) 연막검사 — 호기 줄의 말과 수·AI 비용 만료·연 화면 수·자료 센터 차례·«선박들»·요청 실패 글·검수원 활동(보관한 배)·못 읽음(연락처·담당자·속도).
//   실패 갈래(읽기 실패·시간 초과·동시 읽기·다시 그리기 고리)를 가짜 Firebase 로 먼저 본다. 실 Firebase 로 나가는 통로는 없다. 실행 — node tools/smoke_wrongnum.cjs <repoRoot>.
'use strict';
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
const path = require('path');
const fs = require('fs');
const root = path.resolve(process.argv[2] || process.cwd());
const rd = (f) => { try { return fs.readFileSync(path.join(root, f), 'utf8'); } catch (e) { return ''; } };
const esb = require(path.join(root, 'node_modules/esbuild'));
const { JSDOM } = require(path.join(root, 'node_modules/jsdom'));
let n = 0, bad = 0;
const ok = (c, m, d) => { n++; console.log((c ? '  PASS ' : '  FAIL ') + m + (c || d === undefined ? '' : `\n        → ${String(typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 400)}`)); if (!c) bad++; };
const part = async (name, fn) => { console.log(name); try { await fn(); } catch (e) { ok(false, `${name} — 검사가 끝까지 돌지 못했다`, String((e && e.message) || e)); } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 4000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (fn()) return true; } catch (e) { /* 아직 */ } await wait(20); } return false; };

//  firebase.js 를 가짜로 — 부른 것은 globalThis.__fb[이름] 이 있으면 그것, 없으면 무해한 값
const stubNames = () => {
  const s = new Set([...rd('tools/fb_stub_search.js').matchAll(/^export (?:const|async function|function) (\w+)/gm)].map((m) => m[1]));
  for (const m of rd('src/firebase.js').matchAll(/^export (?:const|async function|function) (\w+)/gm)) s.add(m[1]);
  return [...s];
};
const fbStub = {
  name: 'fbstub',
  setup(b) {
    b.onResolve({ filter: /(^|\/)firebase\.js$/ }, () => ({ path: 'fb', namespace: 'fbstub' }));
    b.onLoad({ filter: /.*/, namespace: 'fbstub' }, () => ({ loader: 'js', contents: stubNames().map((k) => {
      if (k === 'STORAGE_BAY') return "export const STORAGE_BAY = '__STG__';";
      if (k === 'db' || k === 'app') return `export const ${k} = {};`;
      return `export const ${k} = (...a) => { const f = globalThis.__fb && globalThis.__fb['${k}']; if (f) return f(...a); return /^fbSubscribe|^fbListen|^fbWatch/.test('${k}') ? () => {} : Promise.resolve(null); };`;
    }).join('\n') }));
  },
};
//  firebase/* (SDK)도 가짜로 — 부른 것은 globalThis.__sdk[이름]
const sdkNames = () => {
  const names = {};
  const walk = (dir) => { for (const f of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const p = `${dir}/${f.name}`;
    if (f.isDirectory()) walk(p); else if (/\.jsx?$/.test(p)) for (const m of rd(p).matchAll(/import\s*\{([^}]*)\}\s*from\s*['"](firebase\/[\w-]+)['"]/g)) {
      const set = names[m[2]] || (names[m[2]] = new Set());
      for (const x of m[1].replace(/\/\/[^\n]*/g, '').split(',')) { const k = x.trim().split(/\s+as\s+/)[0]; if (k) set.add(k); }
    }
  } };
  walk('src');
  return names;
};
const sdkStub = { name: 'sdk', setup(b) {
  const names = sdkNames();
  b.onResolve({ filter: /^firebase\// }, (a) => ({ path: a.path, namespace: 'sdk' }));
  b.onLoad({ filter: /.*/, namespace: 'sdk' }, (a) => ({ loader: 'js', contents: [...(names[a.path] || [])].map((k) => `export const ${k} = function (...a) { const f = globalThis.__sdk && globalThis.__sdk['${k}']; if (f) return f(...a); return /^on[A-Z]/.test('${k}') ? () => {} : {}; };`).join('\n') }));
} };
const loaders = { '.js': 'jsx', '.jsx': 'jsx', '.png': 'dataurl', '.json': 'json', '.css': 'empty', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl' };
const bundle = async (contents, opt = {}) => {
  const r = await esb.build({ stdin: { contents, resolveDir: path.join(root, 'src'), loader: 'jsx' }, bundle: true, write: false, logLevel: 'silent', jsx: 'automatic', loader: loaders,
    platform: opt.browser ? 'browser' : 'node', format: opt.browser ? 'iife' : 'cjs', external: ['pdfjs-dist*'], plugins: opt.plugins || [fbStub, sdkStub],
    define: { 'process.env.NODE_ENV': '"development"' }, nodePaths: [path.join(root, 'node_modules')] });
  return r.outputFiles[0].text;
};
const load = async (contents, opt) => { const code = await bundle(contents, opt); const m = { exports: {} }; new Function('module', 'exports', 'require', code)(m, m.exports, require); return m.exports; };
const dbStub = { name: 'dbstub', setup(b) {
  b.onResolve({ filter: /(^|\/)dbPass\.js$/ }, () => ({ path: 'dbPass', namespace: 'dbstub' }));
  b.onLoad({ filter: /.*/, namespace: 'dbstub' }, () => ({ loader: 'js', contents: [...rd('src/dbPass.js').matchAll(/^export (?:const|let|async function|function) (\w+)/gm)].map((m) => m[1]).map((k) => (k === 'DB_REQ_NAME_RE'
    ? 'export const DB_REQ_NAME_RE = /^[가-힣A-Za-z0-9]{1,20}$/;' : `export const ${k} = (...a) => { const f = globalThis.__db && globalThis.__db['${k}']; return f ? f(...a) : Promise.resolve(null); };`)).join('\n') }));
} };
const page = async (contents, fb, opt = {}) => {
  const code = await bundle(contents, { browser: true, plugins: opt.dbPass ? [fbStub, sdkStub, dbStub] : undefined });
  const dom = new JSDOM('<!doctype html><body><div id="r"></div></body>', { url: 'https://example.test/', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  w.__fb = fb; w.__calls = []; w.__db = opt.dbPass;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  w.ResizeObserver = class { observe() {} disconnect() {} unobserve() {} };
  w.IntersectionObserver = class { observe() {} disconnect() {} unobserve() {} };
  w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = function () {};
  w.console.warn = (...a) => { (w.__warns = w.__warns || []).push(a.map(String).join(' ')); };
  w.console.error = (...a) => { (w.__errs = w.__errs || []).push(a.map(String).join(' ')); };
  w.eval(code);
  return w;
};
const H = 3600000, KST = 9 * H;

(async () => {
  await part('[1] 호기 줄 — 지금 방향의 수와 말', async () => {
    const U = await load("export * from './utils.js';");
    const f = U.craneCountOf;
    ok(typeof f === 'function' && f({ mode: 'loading', lod: 3, dis: 40, done: 43 }).text === '선적 3대', '선적 호기 — 선적한 수만(양하까지 더한 43 이 아니다)');
    ok(typeof f === 'function' && f({ mode: 'discharge', lod: 3, dis: 40, done: 43 }).text === '양하 40대', '양하 호기 — 양하한 수만');
    ok(typeof f === 'function' && f({ mode: 'discharge', lod: 0, dis: 0, done: 7 }).text === '작업 7대', '어느 방향인지 모르는 수는 «작업 N대»');
    ok(typeof f === 'function' && f({ mode: '', lod: 147, dis: 110, done: 257 }).text === '작업 257대', '지금 방향이 없고 두 방향이 다 있으면(동방 QC 합계) «작업 N대» 로 모두');
    const cd = rd('src/pages/ChiefDashboard.jsx');
    ok(!/'선적' : '양하'\} \{c\.done\}대/.test(cd) && !/`\$\{c\.no\}호기 \$\{c\.done\}대`\)\.join/.test(cd) && ((cd + rd('src/components/BoardParts.jsx') + rd('src/boardCore.js')).match(/craneCountOf\(c\)/g) || []).length >= 3, '호기 상자·베이 묶음 머리줄이 이 한 벌을 부른다(철수·램프 줄은 방향 말 없이 그 호기 모두)');
  });

  await part('[2] AI 비용 — 적은 값이 없으면 만료라고 말하지 않는다', async () => {
    const A = await load("export { consoleCardsOf } from './components/AiCostPanel.jsx';");
    const K = (t) => Date.parse(`${t}+09:00`);
    ok(A.consoleCardsOf(null, K('2026-12-24T10:00:00'), -26, '2026-11-28').expired === false, '읽는 중·적은 값 없음 → 만료 안내 없음');
    ok(A.consoleCardsOf({ at: K('2026-11-20T10:00:00'), credit: 5 }, K('2026-12-24T10:00:00'), -26, '2026-11-28').expired === true, '만료 전에 적은 값이 있으면 만료 안내는 그대로');
  });

  await part('[3] 그날 연 화면 수', async () => {
    const O = await load("export { activityBoard } from './ownerBoard.js';");
    const at = Date.parse('2026-12-24T10:10:00+09:00');
    const rows = [{ type: 'login', who: '갑', at, day: '2026-12-24' }, { type: 'view', who: '을', at, day: '2026-12-24' }, { type: 'lookup', who: '을', at, day: '2026-12-24' }];
    const b = O.activityBoard('tally', rows, { days: ['2026-12-24'] });
    const p = (k) => (b.people || []).find((x) => x.id === k) || {};
    ok(p('갑').total === 0 && p('갑').seen && p('갑').seen['2026-12-24'], '로그인만 한 사람 — 줄은 남고 연 화면 0', p('갑'));
    ok(p('을').total === 1, '화면 열기만 센다', p('을'));
    ok((b.hours || []).reduce((a, c) => a + c, 0) === 3, '몇 시에 쓰나는 전부 센다', b.hours);
    ok(/dot|«·»|'·'/.test(rd('src/components/OwnerActivity.jsx')) && /seen/.test(rd('src/components/OwnerActivity.jsx')), '칸표는 0 대신 점');
  });

  await part('[4] 자료 센터 — 작업 중 → 다가오는 순 → 예정 없음 → 지난 배', async () => {
    const U = await load("export * from './utils.js';");
    const now = new Date(2026, 11, 25, 10, 0).getTime();
    const v = (key, info) => ({ key, v: { info } });
    const list = [v('past', { planDate: '2026-12-20 08:00 ~ 2026-12-20 20:00' }), v('far', { planDate: '2026-12-28 08:00 ~ 2026-12-28 20:00' }), v('none', {}),
      v('left', { planDate: '2026-12-26 08:00 ~ 2026-12-26 20:00', terminalStatus: 'departed' }), v('near', { planDate: '2026-12-25 19:00 ~ 2026-12-26 03:00' }),
      v('work', { planDate: '2026-12-24 19:00 ~ 2026-12-25 03:00', terminalStatus: 'working' }), v('todayNoEnd', { planDate: '2026-12-25 07:00' })];
    const got = U.dataCenterOrder(list, now).map((x) => x.key);
    ok(got.join() === 'work,todayNoEnd,near,far,none,left,past', '차례', got);
    ok(U.dataCenterOrder([], now).length === 0 && list[0].key === 'past', '빈 목록 · 받은 배열은 바꾸지 않는다');
    ok(/dataCenterOrder\(/.test(rd('src/pages/DataCenterPage.jsx')), '자료 센터가 이 한 벌을 부른다');
  });

  await part('[5] «선박들» 도 같은 물음', async () => {
    const line = rd('src/mir.js').match(/^(?:export )?const WORKING_SHIP_RE = (\/.*\/[a-z]*);/m);
    const re = line && new Function(`return ${line[1]}`)();
    //  미르는 잡은 말을 지우고 남은 말로 답한다 — «들» 이 남으면 다른 물음이 된다
    const left = (q) => q.replace(re, ' ').replace(/\s+/g, ' ').trim();
    ok(!!re && left('작업 중인 선박들 브리핑') === '브리핑' && left('작업중인 선박들은 브리핑') === '브리핑' && left('우리 선박들 브리핑') === '브리핑', '«선박들» 을 지우면 «들» 이 남지 않는다', re && left('작업 중인 선박들 브리핑'));
    ok(!!re && left('지금 작업하는 배들은 브리핑') === '브리핑' && left('작업 중인 배 브리핑') === '브리핑', '배들·배도 같다');
    ok(!!re && !re.test('선박들 연락처 알려줘') && !re.test('컨테이너 작업 중이야'), '다른 물음은 잡지 않는다');
  });

  await part('[5-2] «배들어…» 는 자르지 않는다', async () => {
    const line = rd('src/mir.js').match(/^(?:export )?const WORKING_SHIP_RE = (\/.*\/[a-z]*);/m);
    const re = line && new Function(`return ${line[1]}`)();
    const left = (q) => q.replace(re, ' ').replace(/\s+/g, ' ').trim();
    ok(!!re && left('지금 배들어왔어') === '들어왔어' && left('이 배들어온 시간') === '들어온 시간' && left('이 선박들어있는 엑스레이') === '들어있는 엑스레이' && left('지금 배들도착했어') === '들도착했어'.replace(/^들도/, '들도'), '«들» 뒤에 글자가 이어지면 그대로', re && [left('지금 배들어왔어'), left('이 선박들어있는 엑스레이')]);
    ok(!!re && left('작업중인 배들은 언제 끝나') === '언제 끝나' && left('작업중인 배들도 언제 끝나') === '언제 끝나' && left('작업중인 선박들의 현황') === '현황' && left('지금 작업하는 배들') === '', '«들» 뒤가 빈칸·끝·토씨면 뗀다', re && left('작업중인 배들은 언제 끝나'));
  });

  await part('[6-2] 잠근 판의 요청 화면도 같은 실패 글', async () => {
    let mode = 'english';
    const w = await page(`import React from 'react'; import { createRoot } from 'react-dom/client'; import S from './components/DbReqScreen.jsx';
      createRoot(document.getElementById('r')).render(<S name="홍길동" />);`,
    {}, { dbPass: { readMyDbReq: async () => null, sendDbReq: async () => (mode === 'english' ? { ok: false, reason: '보내지 못했습니다 — Failed to fetch' } : { ok: false, reason: '저장 뒤 되읽은 값이 다릅니다. 다시 보내 주십시오.' }) } });
    const d = w.document, txt = () => d.body.textContent;
    const btn = () => [...d.querySelectorAll('button')].find((b) => /요청서 보내기|사용 요청|보내기/.test(b.textContent));
    ok(await until(() => btn()), '요청 화면이 그려진다', txt().slice(0, 300) + (w.__errs || []).join(' ').slice(0, 300));
    await until(() => /저절로 알리지 못했습니다/.test(txt()), 1500);
    ok(!/Failed to fetch/.test(txt()), '저절로 알리기 실패 글에도 영어 까닭을 내지 않는다', txt().slice(0, 400));
    btn().dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    ok(await until(() => /요청을 보내지 못했습니다\. 인터넷을 확인하고 다시 눌러 주세요\./.test(txt())) && !/Failed to fetch|보내지 못했습니다 — 보내지/.test(txt()), '보내기 실패 — 다시 눌러 달라는 한 줄', txt().slice(0, 400));
    mode = 'ko'; btn().dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    ok(await until(() => /요청을 보내지 못했습니다 — 저장 뒤 되읽은 값이 다릅니다/.test(txt())), '한글 까닭은 그대로', txt().slice(0, 400));
    w.close();
  });

  await part('[6] 요청 실패 글', async () => {
    const R = await load("export * from './useReq.js';");
    const f = R.useReqSendFailText, T = R.USE_REQ_TEXT;
    const retry = '요청을 보내지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요.';
    ok(typeof f === 'function' && f('보내지 못했습니다 — Failed to fetch') === retry && f(new Error('Failed to fetch')) === retry && f('') === retry && f(undefined) === retry && f('요청을 보내지 못했습니다.') === retry, '영어·같은 말 되풀이·까닭 없음 → 다시 눌러 달라는 한 줄');
    ok(typeof f === 'function' && f('이미 요청을 보냈습니다.') === `${T.sendFail} — 이미 요청을 보냈습니다.`, '쓸모 있는 한글 까닭은 그대로');
    const al = rd('src/components/AccessLockScreen.jsx');
    ok((al.match(/useReqSendFailText\(/g) || []).length >= 2 && /console\.warn/.test(al) && !/sendFail\} — /.test(al), '검수앱 막힌 화면이 이 한 벌을 쓰고 원래 까닭은 console 에 남긴다');
  });

  await part('[7] 검수원 활동 — 셈', async () => {
    const I = await load("export * from './inspectorBoard.js';");
    const now = Date.UTC(2026, 11, 25, 1, 0);   // 한국 12-25 10:00
    const day0 = Date.UTC(2026, 11, 24, 15, 0);
    ok(I.kstDayStart(now) === day0 && I.kstDayStart(day0) === day0 && I.kstDayStart(day0 - 1) === day0 - 24 * H, '«오늘» 은 한국 0시부터');
    const c = (by, at, x) => ({ by, at, ...x });
    const live = { A: { info: {}, discharge: { completed: { 1: c('갑', day0 + H), 2: c('갑', day0 - H), 3: c('갑', day0 + H, { _bundleOf: '1' }), 4: c('', day0 + H) } } } };
    const arch = { B: { info: {}, loading: { completed: { 5: c('갑', day0 + 2 * H), 6: c('갑', day0 - 2 * H), 7: c('을', day0 - H) } } }, A: live.A };
    const r = I.inspectorWorkOf({ live, archived: arch, now });
    ok(r.people['갑'].today === 2 && r.people['갑'].total === 2 && r.people['갑'].loa === 0, '오늘 = 지금 + 오늘 보관 · «지금 있는 배» = 지금만 · 겹친 항차는 한 번', r.people['갑']);
    ok(!r.people['을'], '어제 보관분만 있는 사람은 줄에 없다');
    ok(r.noName.total === 1 && r.noName.today === 1, '이름 없는 완료는 따로', r.noName);
    //  동시: 펼친 사이에 보관되어 사라짐 → 읽기 전이라도 오늘 수가 줄지 않는다
    const g = I.keepGoneVoyages(live, {}, {});
    ok(I.inspectorWorkOf({ live: {}, gone: g, archived: {}, now }).people['갑'].today === 1, '방금 보관된 항차의 오늘 수는 남는다');
    ok(I.inspectorWorkOf({ live: {}, gone: g, archived: { A: live.A }, now }).people['갑'].today === 1, '보관소 읽기가 뒤에 와도 두 번 세지 않는다');
    ok(Object.keys(I.keepGoneVoyages({}, live, g)).length === 0 && I.keepGoneVoyages(live, live, g) !== null, '다시 나타난 항차(복원)는 놓는다');
  });

  await part('[7-화면] 검수원 활동 — 펼칠 때 한 번 읽고, 못 읽으면 말한다', async () => {
    const now = Date.now(), day0 = Math.floor((now + KST) / 86400000) * 86400000 - KST;
    const at = Math.max(day0 + 1000, now - 60000);
    const vA = { info: { vsl: 'AAA', vn: '1' }, discharge: { completed: { 1: { by: '김갑동', at } } } };
    let reads = 0, mode = 'ok';
    const w = await page(`import React from 'react'; import { createRoot } from 'react-dom/client'; import C from './pages/ChiefDashboard.jsx';
      const r = createRoot(document.getElementById('r'));
      window.__show = (voyages) => r.render(<C voyages={voyages} inspectors={{}} inspector="김성일" onOpenVoyage={()=>{}} onGoHome={()=>{}} onOpenGlobalSearch={()=>{}} />);`,
    { fbGetMyArchivedToday: async () => { reads++; if (mode === 'ok') return { voyages: { B: { info: { vsl: 'BBB' }, loading: { completed: { 9: { by: '김갑동', at } } } } }, failed: [] }; if (mode === 'throw') throw new Error('permission_denied'); return { voyages: {}, failed: ['C_1', 'D_2'] }; } });
    const d = w.document;
    const click = (el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    w.__show({ A: vA });
    ok(await until(() => d.querySelector('[data-chief-tab="manage"]')), '상황판이 그려진다', (w.__errs || []).join('\n'));
    click(d.querySelector('[data-chief-tab="manage"]'));
    await until(() => [...d.querySelectorAll('button')].some((b) => /사람·알림/.test(b.textContent)));
    if (!d.querySelector('[data-fold="inspectors"]')) click([...d.querySelectorAll('button')].find((b) => /사람·알림/.test(b.textContent)));
    ok(await until(() => d.querySelector('[data-fold="inspectors"]')) && reads === 0, '접혀 있으면 보관소를 읽지 않는다', reads);
    const fold = () => d.querySelector('[data-fold="inspectors"]');
    ok(!/\(\d+명\)/.test(fold().textContent), '접혀 있을 때는 사람 수를 적지 않는다(펼친 뒤의 수와 다를 수 있다)', fold().textContent);
    click(fold().querySelector('button'));
    ok(await until(() => /2 오늘/.test(fold().textContent)), '펼치면 보관한 배의 오늘 대수가 더해진다', fold().textContent);
    ok(/1 지금 있는 배/.test(fold().textContent) && !/누적/.test(fold().textContent), '«지금 있는 배» 는 지금 항차만 · «누적» 말은 없다', fold().textContent);
    w.__show({ A: { ...vA } }); await wait(150);
    ok(reads === 1, '다시 그려져도 한 번만 읽는다', reads);
    w.__show({}); await wait(150);
    ok(/2 오늘/.test(fold().textContent), '지금 항차가 보관되어 사라져도 오늘 수가 줄지 않는다', fold().textContent);
    //  자정 — 항차 신호 없이 시계만 넘어가고 다른 신호(접속)로 다시 그려질 때
    const RealDate = w.Date, shift = day0 + 24 * H + 60000 - Date.now(), before = reads;
    w.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [RealDate.now() + shift])); } static now() { return RealDate.now() + shift; } };
    w.__show({ A: { ...vA } });
    ok(await until(() => reads === before + 1), '날이 바뀌면 보관소를 다시 읽는다', { reads, before });
    w.__show({ A: vA }); await wait(100);
    ok(!/[1-9]\d* 오늘/.test(fold().textContent) && /1 지금 있는 배/.test(fold().textContent) && reads === before + 1, '자정이 지나면 «오늘» 은 0 부터(어제 읽은 보관분도 세지 않는다)', fold().textContent);
    w.Date = RealDate; w.__show({ A: { ...vA } }); await wait(100);
    mode = 'partial'; click(fold().querySelector('button')); await wait(50); click(fold().querySelector('button'));
    ok(await until(() => /2항차 못 읽음/.test(fold().textContent)) && /2 오늘/.test(fold().textContent), '일부 실패 — «N항차 못 읽음» · 앞서 읽은 것은 지우지 않는다', fold().textContent);
    mode = 'throw'; click(fold().querySelector('button')); await wait(50); click(fold().querySelector('button'));
    ok(await until(() => /보관소 목록을 읽지 못했습니다/.test(fold().textContent)), '목록 읽기 실패를 말한다', fold().textContent);
    w.close();
  });

  await part('[8-1] fbGetSimple — 실패·시간 초과는 던진다', async () => {
    const warns = [], realWarn = console.warn, realST = global.setTimeout;
    let kind = 'reject';
    global.__sdk = { get: () => (kind === 'reject' ? Promise.reject(new Error('permission_denied')) : kind === 'hang' ? new Promise(() => {}) : Promise.resolve({ exists: () => true, val: () => ({ a: 1 }) })), ref: () => ({}) };
    const F = await load("export { fbGetSimple } from './firebase.js';", { plugins: [sdkStub] });
    console.warn = (...a) => warns.push(a.join(' '));
    global.setTimeout = (fn, ms, ...a) => realST(fn, ms >= 5000 ? 30 : ms, ...a);
    try {
      const run = () => Promise.race([F.fbGetSimple('x').then((v) => ({ v }), (e) => ({ e })), new Promise((r) => realST(() => r({ hung: true }), 1500))]);
      const a = await run(); kind = 'hang'; const b = await run(); kind = 'ok'; const c = await run();
      ok(!!a.e && warns.length >= 1, '읽기 실패 — console.warn 뒤 던진다(«없음» 이 아니다)', a);
      ok(!!b.e, '답이 없으면 시간 초과로 던진다', b);
      ok(c.v && c.v.a === 1, '성공은 그대로', c);
    } finally { console.warn = realWarn; global.setTimeout = realST; }
  });

  await part('[9] 담당자·속도·EDI 도착 표 — 못 읽은 것은 기억하지 않는다', async () => {
    let calls = 0, fail = true;
    const w = await page(`import React from 'react'; import { createRoot } from 'react-dom/client'; import { useCarrierContacts } from './useCarrierContacts.js';
      function P({ id, k }) { const v = useCarrierContacts(k); window['__v' + id] = v; return <i>{JSON.stringify(v)}</i>; }
      const r = createRoot(document.getElementById('r'));
      window.__show = (k) => r.render(<><P id="1" k={k} /><P id="2" k={k} /></>);`,
    { fbGetSimple: () => { calls++; return new Promise((res, rej) => setTimeout(() => (fail ? rej(new Error('offline')) : res({ ABC: 1 })), 30)); } });
    w.__show('q1');
    ok(await until(() => w.__v1 && w.__v1.__error && w.__v2 && w.__v2.__error) && calls === 1, '같이 읽는 두 칸은 읽기 한 번 · 둘 다 «못 읽음»', { calls, v: w.__v1 });
    w.__show('q1'); await wait(150);
    ok(calls === 1, '같은 물음이면 다시 읽지 않는다(고리 없음)', calls);
    fail = false; w.__show('q2');
    ok(await until(() => w.__v1 && w.__v1.ABC === 1) && calls === 2, '다음에 물으면 다시 읽는다', { calls, v: w.__v1 });
    w.__show('q3'); await wait(100);
    ok(calls === 2, '잘 읽은 것은 기억한다', calls);
    w.close();
  });

  await part('[8-2] 통합 검색 — 연락처를 못 읽으면 «없음» 이라 하지 않고 다시 물으면 읽는다', async () => {
    let calls = 0, fail = true;
    const w = await page(`import React from 'react'; import { createRoot } from 'react-dom/client'; import G from './pages/GlobalSearchPage.jsx';
      createRoot(document.getElementById('r')).render(<G voyages={{}} onOpenContainer={()=>{}} portMisData={{}} initialQuery="TNZ 1호 선박 이메일 알려줘" />);`,
    { fbGetSimple: async (p) => { if (p === 'shipContacts') { calls++; if (fail) throw new Error('offline'); return {}; } return null; } });
    const d = w.document;
    ok(await until(() => /연락처를 읽지 못했(?:습니다|어요)/.test(d.body.textContent)), '못 읽었다고 말한다', d.body.textContent.slice(0, 300) + (w.__errs || []).join('\n').slice(0, 300));
    await wait(300);
    ok(calls === 1 && !/등록된 연락처 없음/.test(d.body.textContent), '한 번만 읽고 «등록된 연락처 없음» 이라 하지 않는다', calls);
    fail = false;
    const inp = d.querySelector('input[type="text"]');
    inp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    ok(await until(() => calls === 2 && !/연락처를 읽지 못했/.test(d.body.textContent)), '다시 물으면 다시 읽는다', { calls, t: d.body.textContent.slice(0, 200) });
    w.close();
  });

  await part('[9-2] 떠 있는 미르 — 끊김이 풀린 뒤 첫 물음에 맞게 답한다', async () => {
    let fail = true, calls = 0;
    const w = await page(`import React from 'react'; import { createRoot } from 'react-dom/client'; import M from './components/MirFab.jsx';
      createRoot(document.getElementById('r')).render(<M voyages={{ A_1: { info: { vsl: 'AAA', vn: '1' }, discharge: { ediContainers: { ABCU0000001: { cn: 'ABCU0000001', op: 'ABC', bay: '01', pod: 'KRPTK', iso: '22G1', fe: 'F' } } }, loading: {} } }} inspector="김성일" />);`,
    { fbGetSimple: (p) => { if (p !== 'carrierContacts') return Promise.resolve(null); calls++; return new Promise((res, rej) => setTimeout(() => (fail ? rej(new Error('offline')) : res({ ABC: { label: 'ABC해운', contacts: [{ name: '홍담당' }] } })), 40)); } });
    const d = w.document, txt = () => d.body.textContent;
    const click = (el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    ok(await until(() => d.querySelector('button')), '미르가 그려진다', (w.__errs || []).join(' ').slice(0, 300));
    await until(() => calls >= 1); await wait(120);
    click(d.querySelector('button'));
    ok(await until(() => d.querySelector('input')), '미르 칸이 열린다', txt().slice(0, 200));
    await wait(150);
    fail = false;   // 연결이 돌아왔다 — 앞서 읽기는 실패한 채다
    const inp = d.querySelector('input');
    Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(inp, 'AAA 관련 선사 담당자 알려줘');
    inp.dispatchEvent(new w.Event('input', { bubbles: true })); await wait(50);
    inp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    ok(await until(() => /홍담당/.test(txt())) && !/담당자 명부를 읽지 못했/.test(txt()), '첫 물음에 담당자를 답한다', txt().slice(0, 400));
    w.close();
  });

  await part('[9-4] 떠 있는 미르 — 끊긴 채(읽기가 안 끝남) 상관없는 물음은 바로, 담당자와 무관하게 답한다', async () => {
    let hang = true;
    const w = await page(`import React from 'react'; import { createRoot } from 'react-dom/client'; import M from './components/MirFab.jsx';
      createRoot(document.getElementById('r')).render(<M voyages={{ A_1: { info: { vsl: 'AAA', vn: '1' }, discharge: { ediContainers: { ABCU0000001: { cn: 'ABCU0000001', op: 'ABC', bay: '01', pod: 'KRPTK', iso: '22G1', fe: 'F' } } }, loading: {} } }} inspector="김성일" />);`,
    { fbGetSimple: (p) => (['carrierContacts', 'shipSpeed', 'ediPattern'].includes(p) && hang ? new Promise(() => {}) : Promise.resolve(p === 'carrierContacts' ? { ABC: { label: 'ABC해운', contacts: [{ name: '홍담당' }] } } : null)) });
    const d = w.document, txt = () => d.body.textContent;
    await until(() => d.querySelector('button')); await wait(100);
    d.querySelector('button').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await until(() => d.querySelector('input')); await wait(100);
    const ask = async (q) => { const inp = d.querySelector('input');
      Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(inp, q);
      inp.dispatchEvent(new w.Event('input', { bubbles: true })); await wait(50);
      inp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); };
    const t0 = Date.now(); await ask('AAA 0001');
    ok(await until(() => /ABCU ?000 ?000 ?1|ABCU0000001/.test(txt()), 1500), '읽기가 안 끝나도 상관없는 물음은 바로 답한다', { ms: Date.now() - t0, t: txt().slice(0, 300) });
    for (const q of ['AAA 접안 현측', 'AAA 브리핑', 'AAA 온도 알려줘', '지금 몇 시야']) {
      const t1 = Date.now(); await ask(q);
      ok(await until(() => txt().includes(q) && !/…$/.test(d.querySelector('.text-base').textContent), 1500) && Date.now() - t1 < 1500, `«${q}» — 안 기다린다`, { ms: Date.now() - t1, t: (d.querySelector('.text-base') || {}).textContent });
    }
    const t2 = Date.now(); await ask('AAA 선사별 담당자');
    ok(await until(() => /담당자 명부를 읽지 못했/.test(txt()), 5000) && Date.now() - t2 >= 2400 && !/아직 안 올라왔/.test(txt()), '담당자 물음은 2.5초까지 — 넘기면 «못 읽음»(«안 올라옴» 이 아니다)', { ms: Date.now() - t2, t: txt().slice(-300) });
    w.close();
  });

  await part('[9-5] readWithin — 안 기다림·넘김·제때', async () => {
    const R = await load("export { readWithin, MIR_WAIT_MS } from './useCarrierContacts.js';");
    let started = 0;
    ok(await R.readWithin(() => { started++; return new Promise(() => {}); }, false, 'held') === 'held' && started === 1 && R.MIR_WAIT_MS === 2500, '안 기다려도 다시 읽기는 시작한다');
    const late = await R.readWithin(() => new Promise(() => {}), true, null);
    ok(late && late.__error === true && (await R.readWithin(() => new Promise(() => {}), true, { a: 1 })).a === 1 && await R.readWithin(async () => 'new', true, null) === 'new', '넘기면 쥔 값(없으면 «못 읽음») · 제때 오면 새 값', late);
  });

  await part('[10] 느린 읽기 사이 다른 물음 — 마지막 물음의 답이 남는다', async () => {
    const boot = async (fb) => {
      const w = await page(`import React from 'react'; import { createRoot } from 'react-dom/client'; import M from './components/MirFab.jsx';
        createRoot(document.getElementById('r')).render(<M voyages={{ A_1: { info: { vsl: 'AAA', vn: '1' }, discharge: { ediContainers: { ABCU0000001: { cn: 'ABCU0000001', op: 'ABC', bay: '01', pod: 'KRPTK', iso: '22G1', fe: 'F' } } }, loading: {} } }} inspector="김성일" />);`, fb);
      const d = w.document;
      await until(() => d.querySelector('button')); await wait(100);
      d.querySelector('button').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
      await until(() => d.querySelector('input')); await wait(100);
      const ask = async (q) => { const inp = d.querySelector('input');
        Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(inp, q);
        inp.dispatchEvent(new w.Event('input', { bubbles: true })); await wait(40);
        inp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); };
      return { w, ask, out: () => (d.querySelector('.text-base') || {}).textContent || '' };
    };
    for (const [label, slow, first, bad] of [['담당자 명부', 'carrierContacts', 'AAA 선사별 담당자', /관련 선사/], ['연락처', 'shipContacts', 'AAA 선박 이메일 알려줘', /연락처/], ['속도 표', 'shipSpeed', 'AAA 작업 속도', /속도/]]) {
      const { w, ask, out } = await boot({ fbGetSimple: (p) => (p === slow ? new Promise((res) => setTimeout(() => res({}), 900)) : Promise.resolve(null)) });
      await ask(first); await wait(150); await ask('AAA 접안 현측');
      await wait(400); const now = out();
      await wait(1200);
      ok(out() === now && !bad.test(out()), `${label} 읽기가 늦게 와도 뒤 물음의 답이 남는다`, { now, later: out() });
      await ask(first);
      ok(await until(() => bad.test(out()), 5000), `${label} — 다시 물으면 답한다(단추·바쁨이 풀려 있다)`, out());
      w.close();
    }
  });

  await part('[12] 말로 적은 일의 결과 줄 — 기다리는 사이 붙어도 다음 답에 덮이지 않는다', async () => {
    for (const [label, write, line] of [['성공 글', () => new Promise((res) => setTimeout(() => res('공동 담당'), 10)), null], ['실패 글', () => new Promise((res, rej) => setTimeout(() => rej(new Error('offline')), 500)), /⚠ 호기 검수원 저장이 안 됐어요/]]) {
      const ok1 = label === '성공 글';
      const w = await page(`import React from 'react'; import { createRoot } from 'react-dom/client'; import M from './components/MirFab.jsx';
        createRoot(document.getElementById('r')).render(<M voyages={{ A_1: { info: { vsl: 'AAA', vn: '1' }, discharge: { ediContainers: { ABCU0000001: { cn: 'ABCU0000001', op: 'ABC', bay: '01', pod: 'KRPTK', iso: '22G1', fe: 'F' } } }, loading: {} } }} inspector="김성일" />);`,
      { fbGetSimple: (p) => (p === 'carrierContacts' ? new Promise((res) => setTimeout(() => res({}), 1200)) : Promise.resolve(null)),
        fbSetVoyageCraneCrew: () => (ok1 ? new Promise((res) => res('1호기 김판석')) : write()),
        fbPeekMirWorkCtx: async () => ({ activeWork: {}, inspectors: {}, reports: {} }),
        fbApplyMirWorkWrites: () => new Promise((res) => setTimeout(() => res({ at: Date.now() }), 500)) });
      const d = w.document, out = () => (d.querySelector('.text-base') || {}).textContent || '';
      await until(() => d.querySelector('button')); await wait(100);
      d.querySelector('button').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
      await until(() => d.querySelector('input')); await wait(100);
      const ask = async (q) => { const inp = d.querySelector('input');
        Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set.call(inp, q);
        inp.dispatchEvent(new w.Event('input', { bubbles: true })); await wait(40);
        inp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); };
      const re = ok1 ? /📝/ : line;
      await ask(ok1 ? 'AAA 2호기 양하 완료' : 'AAA 주간 1호기 김판석');
      await wait(150); await ask('AAA 선사별 담당자');
      const seen = await until(() => re.test(out()), 1000);
      await until(() => /관련 선사/.test(out()), 4000);
      ok(seen && /관련 선사/.test(out()) && re.test(out()) && out().indexOf('관련 선사') < out().search(re) && (out().match(new RegExp(re.source, 'g')) || []).length === 1, `${label} — 새 답 뒤에 한 번 이어진다`, { seen, t: out() });
      await ask('AAA 접안 현측'); await wait(300);
      ok(!re.test(out()), `${label} — 그다음 물음에는 따라오지 않는다`, out());
      w.close();
    }
  });

  await part('[11] 상태 읽기 실패 글 · «사람·알림» 배지', async () => {
    const w = await page(`import React from 'react'; import { createRoot } from 'react-dom/client'; import S from './components/DbReqScreen.jsx';
      createRoot(document.getElementById('r')).render(<S name="홍길동" />);`, {}, { dbPass: { readMyDbReq: async () => { throw new TypeError('Failed to fetch'); } } });
    ok(await until(() => /내 요청 상태를 읽지 못했습니다\. 인터넷을 확인해 주십시오\./.test(w.document.body.textContent)) && !/Failed to fetch/.test(w.document.body.textContent), '상태 읽기 실패에도 영어를 내지 않는다', w.document.body.textContent.slice(0, 300));
    w.close();
    ok(!/badge: `\$\{inspectorStats\.length\}명`/.test(rd('src/pages/ChiefDashboard.jsx')), '«사람·알림» 묶음에 사람 수 배지가 없다');
  });

  await part('[9-3] 양하·선적 탭 답 카드 — 말로 같은 물음을 다시 해도 다시 읽는다', async () => {
    const vp = rd('src/pages/VoyagePage.jsx');
    ok(/useCarrierContacts\(`\$\{ask\?\.at \|\| 0\}\|/.test(vp) && /useShipSpeed\(`\$\{ask\?\.at \|\| 0\}\|/.test(vp) && !/use(CarrierContacts|ShipSpeed)\(ask\?\.q\)/.test(vp), '열쇠에 물은 때(ask.at)가 들어간다');
  });

  await part('[8-3] 미르·검색창의 배선', async () => {
    const mf = rd('src/components/MirFab.jsx'), sp = rd('src/components/SearchPanel.jsx');
    ok(/return \{ \.\.\.chiefRef\.current, \.\.\.failed \}/.test(mf) && !/chiefRef\.current\[k\] = \{ __error: true \}/.test(mf), '미르 — 못 읽은 수석 노드는 기억하지 않는다');
    ok(/readWithin\(reading, true, contactsRef\.current\)/.test(mf) && /return \{ __error: true \}/.test(mf) && /needRead\(shipContacts, contactKey\)/.test(sp), '연락처 — 미르·검색창 모두 «못 읽음» 을 «없음» 과 가른다');
    ok(/LIST_READ_FAIL/.test(rd('src/mir.js')) && /CONTACT_READ_FAIL/.test(rd('src/mir.js')), '미르 답 글');
    const C = await load("export * from './chiefAnswers.js';");
    ok(C.LIST_READ_FAIL === '목록을 읽지 못했습니다. 잠시 뒤 다시 물어 주세요.', '목록 실패 글');
    const s = C.answerShipSpeed({ info: { vsl: 'AAA' } }, { __error: true }, 'AAA');
    ok(typeof s === 'string' && /읽지 못했습니다/.test(s), '속도 자료를 못 읽으면 «없음» 이라 하지 않는다', s);
    const N = await load("export * from './nlSearch.js';");
    const t = N.formatCarriers([{ op: 'ABC', _mode: 'loading' }], { carrierContacts: { __error: true } });
    ok(/담당자 명부를 읽지 못했습니다/.test(t) && !/미등록/.test(t), '담당자를 못 읽으면 «미등록» 이라 하지 않는다', t);
  });

  console.log(`\n틀린 숫자 연막 ${n - bad}/${n} 통과${bad ? ` · 실패 ${bad}` : ''}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
