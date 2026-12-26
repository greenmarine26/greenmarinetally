// 5.44-02 연막검사 — 호기를 고르지 않은 수석검수는 «대기»가 아니라 «(수석)» 작업 중. 호기를 고른 수석·일반 검수원·부수석은 종전 규칙. 실자료 DJCF 0154N(2026-12-08).
//   검수사 2026-12-08 00:17 «DJCF 에 수석이 왜 검수대기가 되어있는지?» · 00:19 «수석은 화면 보는 자체가 작업입니다.» · 00:22 «장비를 고르지 않고 베이를 수정할때는 수석 본연의 업무입니다.»
const path = require('path');
const fs = require('fs');
const root = process.argv[2] || process.cwd();
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let n = 0, bad = 0;
const ok = (c, m, d) => { n++; console.log((c ? '  PASS ' : '  FAIL ') + m + (!c && d !== undefined ? ' — ' + JSON.stringify(d) : '')); if (!c) bad++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const esb = require(path.join(root, 'node_modules/esbuild'));
  const FX = JSON.parse(rd('tools/fixtures/chiefwatch54402_djcf.json'));
  const KEY = FX.voyageKey;
  const NOW = 1796656749160;   // 실자료 가장 늦은 활동 시각(2026-12-08 01:59 KST · 야간조 안)

  // ───────────────── [1] 판정 한 벌(equipHold.js + staffList.js)
  console.log('[1] 판정 — 수석 네 경우 · 일반 · 부수석 · 로그아웃 · 근무조 끝');
  const out = esb.buildSync({ stdin: { contents: "export * from './src/equipHold.js'; export { setServerRoles } from './src/staffList.js';", resolveDir: root, loader: 'js' }, bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'error' });
  const m = { exports: {} }; new Function('module', 'exports', 'require', out.outputFiles[0].text)(m, m.exports, require);
  const E = m.exports;
  ok(typeof E.chiefDeskNamesOf === 'function' && typeof E.chiefDeskOf === 'function' && typeof E.isChiefDuty === 'function' && typeof E.curEquipOf === 'function', 'equipHold 가 chiefDeskNamesOf·chiefDeskOf·isChiefDuty·curEquipOf 를 낸다');
  if (bad) { console.log(`${n - bad}/${n}`); process.exit(1); }
  E.setServerRoles(FX.staffList);
  const T = 1_800_000_000_000 - ((1_800_000_000_000 + 9 * 3600e3) % 86400000) + 13 * 3600e3;   // 어느 날 13:00 KST(주간조 안)
  const base = { loggedIn: true, workMode: 'work', loginAt: T - 3600e3, assignAt: T - 3000e3 };
  const P = (name, o) => ({ [name]: { name, ...base, ...o } });
  const sb = (ins, act = []) => E.standbyNamesOf(ins, 'V1', act, () => true, T);
  const cd = (ins) => E.chiefDeskNamesOf(ins, 'V1', () => true, T);
  //  ① 수석 + 호기 없음 + 입력 없음
  const c1 = P('이강익', { assignVoyage: 'V1', assignEquip: '', lastActive: T - 600e3 });
  ok(cd(c1).join() === '이강익' && sb(c1).length === 0, '① 수석·호기 없음·입력 없음 → «(수석)» · 대기 아님', { cd: cd(c1), sb: sb(c1) });
  //  ② 수석 + 호기 없음 + 입력 있음(베이 수정 — 90초 안 · lastVoyage)
  const c2 = P('이강익', { assignVoyage: 'V1', assignEquip: '', lastVoyage: 'V1', lastActive: T - 20e3, lastMode: 'discharge', workBay: '14' });
  ok(cd(c2).join() === '이강익' && E.chiefDeskOf(c2['이강익'], 'V1') === true && sb(c2, []).length === 0, '② 수석·호기 없음·입력 있음 → «(수석)» 한 번 · 작업 중 목록은 chiefDeskOf 로 뺀다(이름 두 번 금지)', { cd: cd(c2) });
  const c2b = P('이강익', { assignVoyage: '', assignEquip: '', lastVoyage: 'V1', lastActive: T - 20e3 });
  ok(cd(c2b).join() === '이강익', '②-2 지정 없이 그 배를 고치는 수석도 그 배(lastVoyage)에 «(수석)»');
  //  ③ 수석 + 호기 있음 + 입력 없음 → 일반과 같은 «대기»
  const c3 = P('이강익', { assignVoyage: 'V1', assignEquip: '2호기', lastActive: T - 600e3 });
  ok(cd(c3).length === 0 && sb(c3).join() === '이강익', '③ 수석·호기 있음·입력 없음 → 대기(일반 검수원 규칙)', { cd: cd(c3), sb: sb(c3) });
  const c3b = P('이강익', { assignVoyage: 'V1', assignEquip: '', lastVoyage: 'V1', workEquip: '3호기', workAt: T - 900e3, lastActive: T - 600e3 });
  ok(cd(c3b).length === 0 && sb(c3b).join() === '이강익' && E.curEquipOf(c3b['이강익'], 'V1') === '3호기', '③-2 작업 중 호기를 바꿔 고른 수석(workEquip)도 호기 있음 — 대기');
  const c3c = P('이강익', { assignVoyage: 'V1', assignEquip: '2호기', lastVoyage: 'V1', lastActive: T - 20e3 });
  ok(cd(c3c).length === 0 && E.chiefDeskOf(c3c['이강익'], 'V1') === false, '③-3 호기 고른 수석이 입력 중 → 일반 작업자(호기 칸 · «(수석)» 아님)');
  //  ④ 일반 + 호기 없음
  const c4 = P('최원형', { assignVoyage: 'V1', assignEquip: '', lastActive: T - 600e3 });
  ok(cd(c4).length === 0 && sb(c4).join() === '최원형', '④ 일반·호기 없음·입력 없음 → 종전 «대기»', { cd: cd(c4), sb: sb(c4) });
  const c4b = P('최원형', { assignVoyage: 'V1', assignEquip: '1호기', lastActive: T - 600e3 });
  ok(sb(c4b).join() === '최원형' && cd(c4b).length === 0, '④-2 일반·호기 있음 → 종전 «대기»');
  //  부수석·테스터는 건드리지 않는다
  const v1 = P('김성일', { assignVoyage: 'V1', assignEquip: '', lastActive: T - 600e3 });
  const v2 = P('클로드', { assignVoyage: 'V1', assignEquip: '', lastActive: T - 600e3 });
  ok(cd(v1).length === 0 && sb(v1).join() === '김성일' && cd(v2).length === 0 && sb(v2).join() === '클로드', '부수석(김성일)·테스터(클로드)는 수석 판정 밖 — 종전 «대기»');
  ok(E.isChiefDuty('이강익') && E.isChiefDuty('이현규') && !E.isChiefDuty('김성일') && !E.isChiefDuty('클로드') && !E.isChiefDuty('류청호') && !E.isChiefDuty(''), '직책 한 벌 — 수석검수만(부수석·테스터·서버 직급 «과장» 아님)');
  //  로그아웃 · 근무조 끝 · 조회만
  const lo = P('이강익', { assignVoyage: 'V1', assignEquip: '', lastActive: T - 600e3, loggedOutAt: T - 60e3 });
  const lo2 = P('이강익', { assignVoyage: 'V1', assignEquip: '', lastActive: T - 600e3, loggedIn: false });
  ok(cd(lo).length === 0 && sb(lo).length === 0 && cd(lo2).length === 0, '로그아웃(loggedOutAt > loginAt · loggedIn false) → 어디에도 없음');
  const late = { 이강익: { name: '이강익', ...base, assignVoyage: 'V1', assignEquip: '', lastActive: T - 600e3 } };
  const endAt = E.equipHoldUntil(T - 600e3);
  ok(E.chiefDeskNamesOf(late, 'V1', () => true, endAt - 1000).join() === '이강익' && E.chiefDeskNamesOf(late, 'V1', () => true, endAt + 1000).length === 0, '근무조 끝 + 30분(equipHoldUntil 한 벌) 지나면 빠진다');
  const vw = P('이강익', { assignVoyage: 'V1', assignEquip: '', lastActive: T - 600e3, workMode: 'view' });
  const vw2 = P('이강익', { assignVoyage: '', assignEquip: '', lastVoyage: 'V1', lastActive: T - 20e3, workMode: 'view' });
  ok(cd(vw).length === 0 && cd(vw2).join() === '이강익', '조회만 수석 — 입력 없으면 종전대로 없음 · 그 배를 지금 만지면(90초) «(수석)»');
  ok(E.chiefDeskNamesOf(c1, 'V1', () => false, T).length === 0 && cd(P('이강익', { assignVoyage: 'V2', assignEquip: '', lastActive: T - 600e3 })).length === 0, '안 보이는 계정·다른 항차 → 없음');

  // ───────────────── [2] 실자료 DJCF 0154N
  console.log('[2] 실자료 DJCF_0154N 2026-12-08 01:59 KST');
  const vis = (nm) => !['클로드', '클로드2'].includes(nm);
  const act = Object.values(FX.inspectors).filter((i) => i.lastVoyage === KEY && i.lastActive && NOW - i.lastActive <= 90000 && i.loggedIn !== false && !E.chiefDeskOf(i, i.lastVoyage)).map((i) => i.name);
  const S = E.standbyNamesOf(FX.inspectors, KEY, act, vis, NOW), C = E.chiefDeskNamesOf(FX.inspectors, KEY, vis, NOW);
  ok(C.join() === '이강익' && !S.includes('이강익'), '이강익(과장 · 수석검수 · 호기 없음 · 입력 없음) → «(수석)» · 대기 아님', { S, C });
  ok(S.slice().sort().join() === ['류청호', '최원형'].sort().join(), '류청호(1호기)·최원형(2호기) → 종전 «대기» 그대로', S);
  ok(!S.includes('김성일') && !C.includes('김성일'), '김성일(SWMM 4호기) 은 이 배에 없다');

  // ───────────────── [3] 소스 — 호출부 · 판 표시 · build.sh
  console.log('[3] 호출부·판 표시');
  const cdSrc = rd('src/pages/ChiefDashboard.jsx'), hp = require('./home_src.cjs').homeSrc(), ut = rd('src/utils.js'), bs = rd('build.sh');
  ok(/chiefDeskOf\(i, i\.lastVoyage\)/.test(cdSrc) && /chiefDeskOf\(i, i\.lastVoyage\)/.test(hp), '상황판 activeByVoyage·홈 activeInspectors 가 호기 없는 수석을 작업자 목록에서 뺀다(이름 두 번 금지)');
  ok((cdSrc.match(/chiefs=\{chiefOf\(/g) || []).length === 3, '상황판 카드 셋(보드·폰·시트)이 chiefs 를 받는다');
  ok((hp.match(/chiefNames=\{chiefDeskNamesOf\(/g) || []).length === 2, '홈 줄·상세가 chiefNames 를 받는다');
  ok(/here: [^,]*chiefDeskOf\(i, key\)/.test(cdSrc), '호기 칸 이름 명단(rosterOfVoyage)에 호기 없는 수석은 «여기 없음» — 호기 칸에 안 들어간다');
  ok(/export const APP_VERSION = 'TallyOne 5\.44-02'/.test(ut) || /\/\/ \(앞 판\) APP_VERSION = 'TallyOne 5\.44-02'/.test(ut), "APP_VERSION 'TallyOne 5.44-02'(다음 판이면 앞 판 주석 — 5.44-03)");
  const note = (ut.match(/export const APP_NOTE = '([^']*)'/) || [])[1] || '';
  ok(/^(?:\[(?:수석|관리)\] )?\d/.test(note) && (note.match(/[.!?](\s|$)/g) || []).length <= 2, 'APP_NOTE «[수석]»·«[관리]» 표지 · 두 문장 이내(5.46 은 아무도 몰라야 하는 판이라 [관리])', note);
  ok(/node tools\/smoke_chiefwatch54402\.cjs/.test(bs), 'build.sh 가 이 연막을 돌린다');

  // ───────────────── [4] 렌더 — 보드 카드·폰 카드·홈 줄·홈 상세(jsdom)
  console.log('[4] 렌더(jsdom · 실자료)');
  const stub = path.join(root, 'tools/fb_stub_search.js');
  const bun = await esb.build({ entryPoints: [path.join(root, 'tools/smoke_chiefwatch54402.jsx')], bundle: true, write: false, platform: 'browser', format: 'iife', jsx: 'automatic',
    loader: { '.jsx': 'jsx', '.png': 'dataurl', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"development"' }, external: ['fs', 'path', 'url'], logLevel: 'error',
    alias: { 'pdfjs-dist/build/pdf': path.join(root, 'tools/stub_pdfjs.js') },
    plugins: [{ name: 'fbstub', setup(b) { b.onResolve({ filter: /(^|\/)firebase\.js$/ }, (a) => (a.importer && a.importer.includes(path.join(root, 'src')) ? { path: stub } : undefined)); } }] });
  const { JSDOM } = require(path.join(root, 'node_modules/jsdom'));
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
  const errs = [];
  dom.window.addEventListener('error', (e) => errs.push(e.message));
  const ce = console.error; console.error = (...a) => { const s = a.map(String).join(' '); if (/Error/.test(s)) errs.push(s.split('\n')[0].slice(0, 200)); };
  dom.window.__FX = FX; dom.window.__NOW = NOW;
  try { dom.window.eval(bun.outputFiles[0].text); } catch (e) { errs.push('THROW: ' + e.message); }
  for (let k = 0; k < 40 && !dom.window.__done; k++) await wait(100);
  await wait(300);
  console.error = ce;
  const doc = dom.window.document;
  ok(errs.length === 0, '렌더 오류 없음', [...new Set(errs)].slice(0, 3));
  for (const id of ['board', 'phone', 'row', 'detail']) {
    const el = doc.getElementById(id); const t = el ? el.textContent : '';
    const nm = (t.match(/이강익/g) || []).length;
    ok(el && /이강익\s?\(수석\)/.test(t) && nm === 1 && !/이강익\s?\(대기\)/.test(t) && !el.querySelector('[data-standby="이강익"]') && !/◌[^·]*이강익/.test(t), `${id} — «이강익 (수석)» 한 번 · 대기 아님`, t.slice(0, 220));
  }
  const bt = (doc.getElementById('board') || {}).textContent || '';
  ok(/류청호\s?\(대기\)/.test(bt) && /최원형\s?\(대기\)/.test(bt), 'board — 류청호·최원형 은 종전 «(대기)»', bt.slice(0, 220));
  const dt = (doc.getElementById('detail') || {}).textContent || '';
  ok(/◌ [^·]*대기 중 \(입력 없음\)/.test(dt) && /류청호/.test(dt), 'detail — 일반 검수원 «◌ … 대기 중 (입력 없음)» 종전 그대로', dt.slice(0, 300));
  const b2 = doc.getElementById('board2'); const t2 = b2 ? b2.textContent : '';
  ok(b2 && (t2.match(/이강익/g) || []).length === 1 && /이강익\s?\(수석\)/.test(t2), 'board2 — 수석이 베이를 고치는 중(90초 안)에도 이름은 «(수석)» 한 번(작업자 칩·호기 칸 아님)', t2.slice(0, 220));

  console.log(`5.44-02 수석 «(수석)» 연막검사 — ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('  FAIL 예외 ' + (e && e.stack || e)); process.exit(1); });
