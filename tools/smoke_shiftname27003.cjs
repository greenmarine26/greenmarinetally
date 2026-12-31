// 근무자 이름 연막 — 조를 고른 검수원은 그 조가 끝나고 30분이 지나면 근무자로 안 보인다 · 관리자는 호기 등록 없이 사진을 넣는다.
//   검수사 2026-10-17 «아침에 퇴근했으면 클리어가 되어 있어야 하는데 남아 있다는건 잘못된것입니다» · 2026-11-08 «야간조인데 지금 접속해 있다면 그인원은 보기만 하러 온것입니다»
//   실근거 DJCF 0155N(2026-12-31) — 최원형이 06:28 에 야간조를 고르고 06:38 까지 만진 뒤 하루 종일 작업자로 남았다.
//   시각은 전부 넣어 준다(지금 시각에 기대지 않는다). 실 Firebase 접속 없음.
'use strict';
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'), path = require('path');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const esb = require(path.join(root, 'node_modules/esbuild'));
const { JSDOM } = require(path.join(root, 'node_modules/jsdom'));
let n = 0, bad = 0, quiet = false;
const ok = (c, m, d) => { n++; if (!c) bad++; if (!quiet) console.log((c ? '  PASS ' : '  FAIL ') + m + (!c && d !== undefined ? ' — ' + String(JSON.stringify(d)).slice(0, 300) : '')); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const clone = (o) => JSON.parse(JSON.stringify(o));
const K = (mo, d, h, m = 0) => Date.UTC(2026, mo - 1, d, h - 9, m);   // 한국 시각 → ms
const STUB = path.join(root, 'tools/stub_fbdb_mem.js');
const ALIAS = { 'firebase/app': STUB, 'firebase/database': STUB, 'firebase/storage': STUB, 'pdfjs-dist/build/pdf': path.join(root, 'tools/stub_pdfjs.js') };
const LOADER = { '.js': 'jsx', '.jsx': 'jsx', '.png': 'dataurl', '.webp': 'dataurl', '.json': 'json', '.css': 'empty' };

let NOW = K(12, 31, 11, 41);
const RealNow = Date.now;
Date.now = () => NOW;

async function lib(plugins = []) {
  const out = await esb.build({ entryPoints: [path.join(root, 'tools/smoke_shiftname27003_entry.js')], bundle: true, write: false, platform: 'node', format: 'cjs', jsx: 'automatic', loader: LOADER, alias: ALIAS, external: ['fs', 'path', 'url'], define: { 'import.meta.env': '{}' }, logLevel: 'error', plugins });
  const m = { exports: {} }; new Function('module', 'exports', 'require', out.outputFiles[0].text)(m, m.exports, require);
  return m.exports;
}

const VK = 'DJCF_0155N';
//  실기록 최원형 줄(필요한 칸만)
const CHOI = { name: '최원형', loggedIn: true, loggedOutAt: 1798665863797, loginAt: 1798666098770, assignAt: 1798666098763, assignVoyage: VK, assignEquip: '1호기', workShift: 'night', offShift: false, workMode: 'work', lastVoyage: VK, lastMode: 'discharge', lastActive: 1798666728447 };
const row = (at, shift, x = {}) => ({ name: '최원형', loggedIn: true, loginAt: at, assignAt: at, assignVoyage: VK, assignEquip: '1호기', workShift: shift, offShift: false, workMode: 'work', ...x });
const vy = (info = {}) => ({ info: { vsl: 'DJCF', voy: '0155N', pier: 'PCTC', ...info }, discharge: { ediContainers: {}, completed: {} }, loading: { ediContainers: {}, completed: {} } });

/** 그 시각에 그 줄이 근무자로 보이는가 — 판정 자리마다의 답. touching = 지금도 만지는 중(lastActive = 지금) */
function seenAt(L, rec, at, touching = true) {
  NOW = at;
  const key = rec.assignVoyage || VK;
  const r = { ...rec, ...(touching ? { lastActive: at, lastVoyage: key } : {}) };
  const ins = { [r.name]: r };
  const plan = L.planMirWorkReport({ kind: 'status', verb: 'start', mode: 'discharge', self: true, mir: true }, { voyageKey: key, voyage: vy(), inspectors: ins, relayBy: r.name, nowMs: at });
  return {
    holders: L.equipHoldersOf(ins, key, '', at, L.holderShiftOf(r)).length === 1,
    holder: L.equipHolderOf(ins, key, '1호기', '', at, L.holderShiftOf(r)) === r.name,
    block: L.blockingHolderOf(ins, {}, key, '1호기', '김철수', at, L.holderShiftOf(r)) === r.name,
    ask: L.craneAskHolderOf(ins, {}, key, '1호기', '김철수', 'x').name === r.name,
    standby: L.standbyNamesOf(ins, key, [], () => true, at).includes(r.name),
    working: L.inspectorStatus(r, at) === 'working',
    crew: L.crewNameForEquip(key, {}, ins, '1호기', at).name === r.name,
    mir: JSON.stringify(plan || {}).includes(r.name + '"'),
  };
}
const WHERE = ['holders', 'holder', 'block', 'ask', 'standby', 'working', 'crew', 'mir'];
/** expect — true 면 모든 자리에 보인다, false 면 어느 자리에도 없다. 호기 보유는 지금 조의 것만 보므로 조를 넘겨 준다. */
function check(L, rec, at, expect, label, only = WHERE) {
  const s = seenAt(L, rec, at);
  //  ask·crew 는 종전부터 «지금 조» 의 임자만 본다 — 조가 넘어간 시각의 «보인다» 에서는 재지 않는다
  const other = expect && L.shiftAt(at) !== L.holderShiftOf(rec);
  const wrong = only.filter((k) => !(other && (k === 'ask' || k === 'crew')) && s[k] !== expect);
  ok(wrong.length === 0, `${label} → ${expect ? '보인다' : '안 보인다'}`, wrong);
}

function judge(L) {
  console.log('[1] 야간조 — 고른 조 끝(06:30)+30분');
  const night = row(K(12, 30, 19, 5), 'night');
  check(L, night, K(12, 30, 23, 59), true, '야간 19:05 선택 · 23:59');
  check(L, night, K(12, 31, 0, 1), true, '자정 넘김 00:01');
  check(L, night, K(12, 31, 6, 29), true, '06:29');
  check(L, night, K(12, 31, 6, 59), true, '06:59');
  check(L, night, K(12, 31, 7, 1), false, '07:01 · 지금 만지는 중');
  check(L, night, K(12, 31, 11, 41), false, '11:41 · 지금 만지는 중');
  check(L, night, K(12, 31, 19, 30), false, '그날 저녁(다시 고르지 않음)');
  check(L, row(K(12, 31, 0, 30), 'night'), K(12, 31, 7, 1), false, '자정 뒤 00:30 선택 · 07:01');
  console.log('[2] 실기록 DJCF 0155N 최원형 — 06:28 야간조 선택 · 06:38 마지막 입력');
  check(L, CHOI, K(12, 31, 6, 59), true, '06:59');
  check(L, CHOI, K(12, 31, 7, 1), false, '07:01');
  NOW = K(12, 31, 11, 41);
  ok(L.standbyNamesOf({ 최원형: CHOI }, VK, [], () => true, NOW).length === 0 && L.equipHoldersOf({ 최원형: CHOI }, VK, '', NOW, 'night').length === 0, '11:41 안 만진 줄 그대로 — 대기·호기 임자에 없다');
  console.log('[3] 주간조 — 17:30+30분');
  const day = row(K(12, 31, 7, 50), 'day');
  check(L, day, K(12, 31, 11, 41), true, '11:41');
  check(L, day, K(12, 31, 17, 29), true, '17:29');
  check(L, day, K(12, 31, 17, 59), true, '17:59');
  check(L, day, K(12, 31, 18, 1), false, '18:01 · 지금 만지는 중');
  check(L, day, K(13, 1, 6, 29), false, '다음 날 06:29');
  console.log('[4] 다시 들어와 새 조를 고르면 바로 보인다');
  check(L, row(K(12, 31, 7, 5), 'day'), K(12, 31, 7, 6), true, '야간 끝난 뒤 07:05 주간조 선택');
  check(L, row(K(12, 31, 18, 5), 'night'), K(12, 31, 18, 6), true, '주간 끝난 뒤 18:05 야간조 선택');
  console.log('[5] 종전 그대로 — 조 없는 옛 줄 · 조 없는 배 · 자동으로 조가 적히는 사람');
  check(L, row(K(12, 30, 19, 5), undefined), K(12, 31, 7, 1), true, '조를 안 고른 옛 줄 · 07:01 만지는 중(옛 판정)', ['standby', 'working', 'holder']);
  for (const ship of ['OBWH_2831E', 'RZOR_100E', 'SMYA_100E']) check(L, row(K(12, 30, 19, 5), 'night', { assignVoyage: ship }), K(12, 31, 11, 41), true, `조 없는 배 ${ship}`, ['standby', 'working']);
  for (const who of ['김성일', '이강익', '클로드2']) check(L, row(K(12, 30, 19, 5), 'night', { name: who }), K(12, 31, 11, 41), true, `자동 기록 ${who}`, ['working']);
  const names = ['최원형', '류청호', '김성일', '이강익', '이현규', '클로드', '클로드2', ' 김성일 ', ''];
  ok(typeof L.isShiftExempt === 'function' && names.every((nm) => L.isShiftExempt(nm) === (L.isFreeRoamer(nm) || L.isAdminUser(nm)) && L.choiceExempt(nm) === L.isShiftExempt(nm)), '면제 범위 = 자유 열람 ∪ 관리자(workChoice 와 한 벌)');
  console.log('[6] 근무시간 밖에 «작업자로 전환» · 끝난 뒤 다시 적힌 줄 · 시계 어긋남');
  const sw = (at, shift) => row(at, shift, { offShift: true });
  check(L, sw(K(12, 31, 6, 0), 'day'), K(12, 31, 11, 41), true, '06:00 에 주간조로 일찍 전환 · 11:41', ['working', 'standby']);
  check(L, sw(K(12, 31, 6, 0), 'day'), K(12, 31, 18, 1), false, '〃 · 18:01');
  check(L, sw(K(12, 31, 16, 0), 'night'), K(13, 1, 6, 59), true, '16:00 에 야간조로 일찍 전환 · 다음 날 06:59', ['working']);
  check(L, sw(K(12, 31, 16, 0), 'night'), K(13, 1, 7, 1), false, '〃 · 07:01');
  check(L, sw(K(12, 31, 17, 40), 'day'), K(12, 31, 19, 0), true, '17:40 에 주간조 연장 전환 · 19:00', ['working']);
  check(L, sw(K(12, 31, 17, 40), 'day'), K(13, 1, 7, 1), false, '〃 · 다음 날 07:01');
  //  조 끝 바로 뒤(10분 안)의 연장 전환 — 10분 시계 여유보다 «전환» 표지를 먼저 본다
  check(L, sw(K(12, 31, 17, 35), 'day'), K(12, 31, 18, 1), true, '17:35 에 주간조 연장 전환 · 18:01', ['working', 'standby']);
  check(L, sw(K(12, 31, 17, 35), 'day'), K(13, 1, 7, 1), false, '〃 · 다음 날 07:01');
  check(L, sw(K(12, 31, 6, 35), 'night'), K(12, 31, 7, 1), true, '06:35 에 야간조 연장 전환 · 07:01', ['working', 'standby']);
  check(L, sw(K(12, 31, 6, 35), 'night'), K(12, 31, 18, 1), false, '〃 · 18:01');
  check(L, sw(K(12, 31, 15, 0), 'day'), K(12, 31, 18, 1), false, '전환 표지가 남은 주간 줄이 15:00 에 다시 적힘 — 18:01 에 내려간다');
  check(L, row(K(12, 31, 8, 30), 'night'), K(12, 31, 8, 31), false, '야간 줄이 08:30 에 다시 적힘(호기 맞춤) — 되살아나지 않는다');
  check(L, row(K(12, 31, 18, 30), 'day'), K(12, 31, 18, 31), false, '주간 줄이 18:30 에 다시 적힘 — 되살아나지 않는다');
  check(L, row(K(12, 31, 6, 28), 'day'), K(12, 31, 11, 41), true, '기기 시계가 2분 느린 주간조 선택(06:28 로 적힘)', ['working', 'standby']);
}

async function board(L) {
  console.log('[7] 호기 판의 이름 — 카톡·미르 등록이 옛 이름을 되살리지 않는다');
  const at = K(12, 31, 11, 41);
  NOW = at;
  const done = { CAIU0000001: { at: K(12, 31, 11, 30), by: '', equip: '1호기' } };
  const run = (regAt, offEnd) => {
    const v = vy({ craneCrew: { '12-31 주간': { '1호기': { name: '최원형', at: regAt, src: 'mir' } } } });
    v.discharge.completed = clone(done);
    const roster = { 최원형: { loggedIn: true, at: CHOI.assignAt, here: true, no: 1, off: offEnd } };
    return (L.craneBoardOf(v, [], null, at, { roster }).find((c) => c.no === 1) || {});
  };
  const off = L.shiftUntilOf ? L.shiftUntilOf(CHOI) : 0;
  ok(off === K(12, 31, 7, 0), '최원형 줄의 근무 끝 = 07:00', off);
  ok(run(K(12, 31, 6, 40), off).name === '최원형', '교대 사이(06:40)에 다음 조(12-31 주간) 칸으로 들어온 미르 등록 — 올린다', run(K(12, 31, 6, 40), off).name);
  ok(run(K(12, 31, 8, 0), off).name === '최원형', '끝난 뒤(08:00) 새로 한 미르 등록 — 올린다', run(K(12, 31, 8, 0), off).name);
  ok(run(K(12, 31, 6, 40), 0).name === '최원형', '근무 중인 줄(off 0)은 종전 그대로', run(K(12, 31, 6, 40), 0).name);

  //  조 칸으로 가른다 — 언제 적었는지는 보지 않는다
  const pick = (slot, regAt, offEnd, view, x = {}) => {
    NOW = view;
    const info = slot ? { craneCrew: { [slot]: { '1호기': { name: '최원형', at: regAt, src: x.src || 'mir' } } } } : { craneCrew: x.base || {}, crewPoolLog: { a: { at: regAt, equip: '1호기', name: '최원형', src: 'mir' } } };
    const v = vy(info);
    v.discharge.completed = { CAIU0000001: { at: view - 600000, by: '', equip: '1호기' } };
    const roster = { 최원형: { loggedIn: !!x.loggedIn, at: 0, here: !!x.loggedIn, no: x.loggedIn ? 1 : 0, off: offEnd } };
    return (L.craneBoardOf(v, [], null, view, { roster }).find((c) => c.no === 1) || {}).name || '';
  };
  const dayOff = K(12, 30, 18, 0), nightOff = K(12, 31, 7, 0);
  for (const src of ['mir', 'kakao']) ok(pick('12-31 주간', K(12, 30, 16, 0), dayOff, K(12, 31, 9, 0), { src }) === '최원형', `전날 주간 로그아웃 · 12-30 16:00 에 내일 주간 ${src} 등록 — 다음 날 09:00 에 보인다`);
  ok(pick('12-31 야간', K(12, 31, 16, 30), dayOff + 86400000, K(12, 31, 20, 0), { loggedIn: true }) === '최원형', '주간 도중(16:30)에 한 야간 등록 — 20:00 에 보인다');
  ok(pick('12-31 야간', K(12, 31, 5, 0), nightOff, K(12, 31, 20, 0)) === '최원형', '야간 뒤 05:00 에 한 «오늘 야간» 등록 — 20:00 에 보인다');
  ok(pick('12-30 야간', K(12, 31, 5, 0), nightOff, K(12, 31, 7, 30)) === '', '끝난 조(12-30 야간)의 칸 — 07:30 에 되살리지 않는다');
  ok(pick('12-30 야간', K(12, 31, 7, 10), nightOff, K(12, 31, 7, 30)) === '', '〃 · 끝난 뒤(07:10) 그 칸에 적어도 되살리지 않는다');
  ok(pick('12-31 주간', K(12, 31, 8, 0), K(12, 31, 18, 0), K(12, 31, 18, 30)) === '', '끝난 주간 칸 — 18:30 에 되살리지 않는다');
  ok(pick('', K(12, 31, 6, 40), nightOff, K(12, 31, 9, 0), { base: { '12-30 야간': { '2호기': { name: '류청호', at: K(12, 30, 19, 0) } } } }) === '최원형', '교대 기록(조 칸 없음) 06:40 — 그 시각의 조(주간)라 보인다');
  ok(pick('', K(12, 31, 5, 0), nightOff, K(12, 31, 7, 30), { base: { '12-30 야간': { '2호기': { name: '류청호', at: K(12, 30, 19, 0) } } } }) === '', '교대 기록 05:00 — 끝난 야간이라 되살리지 않는다');
}

function adminMarks(L) {
  console.log('[7-2] 등록 없는 관리자의 사진 보고 — 표시는 나오고 이름·호기 셈에는 안 들어간다');
  const T = (h, m = 0) => K(12, 31, h, m);
  const A = 'CAIU1111111', B = 'CAIU2222222', C = 'CAIU3333333';
  const rep = (type, cn, equip, x = {}) => ({ type, cn, equip, by: '김성일', ts: T(11), reg: false, ...x });
  const v = vy();
  v.discharge.completed = { [A]: { at: T(9), by: '류청호', equip: '2호기' }, [B]: { at: T(9, 5), by: '류청호', equip: '2호기' } };
  v.reports = { 1: rep('damage', A, '2호기'), 2: rep('seal_error', C, '') };
  v.photoIndex = { 1: rep('damage', A, '2호기'), 2: rep('damage', B, '3호기') };
  const m = L.inspectionMarksOf(v, 'discharge');
  ok(JSON.stringify(m.byCn[A]) === JSON.stringify({ no: 2, name: '류청호', flags: ['데미지'] }) && m.byCn[B].name === '류청호' && m.byCn[B].flags.join() === '데미지', '검수원이 찍은 컨 — 호기·이름은 그대로, 데미지 표시만 붙는다', m.byCn);
  ok(m.byCn[C] && m.byCn[C].flags.join() === '실오류' && !m.byCn[C].name, '검수 입력이 없는 컨 — 실오류 표시는 나온다', m.byCn[C]);
  ok(JSON.stringify(m.teams) === JSON.stringify([{ no: 2, name: '류청호', count: 2 }]), '팀 줄 — 류청호 2대 하나', m.teams);
  const conts = [A, B, C].map((cn) => ({ cn, iso: '22G1', fe: 'F', sl: 'S' + cn.slice(-3), pod: 'KRPTK', op: 'SNK' }));
  const html = L.buildInspectionListDoc(clone(conts), 'discharge', v.info, [], { appendix: false, submit: true, marks: m }).html;
  const rowOf = (cn) => (html.match(new RegExp('<tr[^>]*>(?:(?!</tr>)[\\s\\S])*' + cn.slice(-4) + '[\\s\\S]*?</tr>')) || [''])[0];
  ok(!html.includes('김성일') && /2호기 류청호 2대/.test(html) && !/호기 미상/.test(html), '제출용 리스트 — 관리자 이름·호기 미상 줄이 없다', (html.match(/검수 표기[^<]*/) || [])[0]);
  ok(/실오류/.test(rowOf(C)) && !/✔/.test(rowOf(C)) && /✔2/.test(rowOf(A)) && /데미지/.test(rowOf(A)), '제출용 리스트 — 입력 없는 컨은 ✔ 없이 «실오류», 입력한 컨은 ✔2 «데미지»', [rowOf(C), rowOf(A)]);
  const later = vy(); later.reports = { 1: rep('damage', C, ''), 2: { type: 'seal_error', cn: C, equip: '2호기', by: '류청호', ts: T(12) } };
  later.discharge.completed = { [A]: v.discharge.completed[A] };
  const e = L.inspectionMarksOf(later, 'discharge').byCn[C];
  ok(e && e.name === '류청호' && e.no === 2 && !e.flagOnly && e.flags.length === 2, '관리자 보고 뒤에 검수원 보고 — 검수원 것으로 센다', e);
  const reps = [rep('damage', A, '3호기', { voyageKey: VK }), { type: 'damage', cn: B, equip: '2호기', by: '류청호', ts: T(11), voyageKey: VK }];
  const cells = L.equipReportBoard(reps, { [VK]: v }, T(0)).rows.find((r) => r.pier === 'PCTC').cells;
  const cell = (eq) => (cells.find((c) => c.eq === eq) || {}).s;
  ok(!cell('3호기') && cell('2호기').damage === 1 && cell('미지정').damage === 1, '호기별 보고 판 — 관리자가 고른 3호기에 안 세고 «미지정»', cells);
}

async function adminPhotos(L) {
  console.log('[8] 관리자(등록 없음) 사진 — 함수마다 앞뒤 기록을 견준다');
  NOW = K(12, 31, 11, 41);
  const listeners = [];
  global.window = { dispatchEvent: (e) => { listeners.push(e); return true; }, addEventListener() {}, removeEventListener() {} };
  global.CustomEvent = class { constructor(t, o) { this.type = t; this.detail = o && o.detail; } };
  const store = {}; global.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  global.sessionStorage = global.localStorage;
  const seed = () => ({
    inspectors: { 김성일: { name: '김성일', workMode: 'view', assignVoyage: '', assignEquip: '' }, 최원형: clone(CHOI) },
    voyages: { [VK]: { ...vy({ craneCrew: { '12-31 주간': { '2호기': { name: '최원형', at: 1 } } } }), loading: { ediContainers: {}, completed: {} } } },
  });
  const keep = () => JSON.stringify([global.__memdb.inspectors, global.__memdb.voyages[VK].info.craneCrew]);
  const JPG = 'data:image/jpeg;base64,AAAA', CN = 'CAIU5270649';
  const photos = () => Object.values((global.__memdb.photos || {})[VK] || {});
  const reports = () => Object.values(global.__memdb.voyages[VK].reports || {});
  const jobs = [
    ['FR 사진', () => L.fbSaveFrPhoto(VK, 'loading', [CN], JPG, '김성일'), () => photos().some((p) => p.type === 'fr' && p.by === '김성일')],
    ['BB 사진 붙이기', () => L.fbSaveFrPhoto(VK, 'loading', [CN], JPG, '김성일', 'bb'), () => photos().some((p) => p.type === 'bb' && p.by === '김성일')],
    ['데미지 사진', () => L.fbAddPhotoReport(VK, JPG, { type: 'damage', cn: CN, by: '김성일', equip: '' }), () => photos().some((p) => p.type === 'damage' && p.by === '김성일') && !!(global.__memdb.damageIndex || {})[CN]],
    ['실오류 사진', () => L.fbAddPhotoReport(VK, JPG, { type: 'seal_error', cn: CN, by: '김성일' }), () => photos().some((p) => p.type === 'seal_error')],
    ['데미지 사진 보고 글', () => L.fbAddWorkReport(VK, { type: 'damage', cn: CN, hasPhoto: true, by: '김성일' }), () => reports().some((r) => r.type === 'damage' && r.by === '김성일')],
    ['실오류 사진 보고 글', () => L.fbAddWorkReport(VK, { type: 'seal_error', cn: CN, hasPhoto: true, by: '김성일' }), () => reports().some((r) => r.type === 'seal_error')],
    ['규격(리퍼) 사진', () => L.fbSaveISO403Photo(VK, 'loading', CN, JPG, '김성일'), () => photos().some((p) => p.type === 'iso403' && p.by === '김성일')],
  ];
  const blocked = [
    ['BB 를 풀로 세는 등록', () => L.fbSetBbFull(VK, [CN], '김성일', JPG)],
    ['작업 보고', () => L.fbAddWorkReport(VK, { type: 'work_status', action: 'discharge_start', by: '김성일' })],
    ['사진 없는 데미지 보고 글', () => L.fbAddWorkReport(VK, { type: 'damage', cn: CN, by: '김성일' })],
    ['양하 확인', () => L.fbCompleteContainer(VK, 'discharge', CN, '김성일')],
  ];
  const throwsWith = async (fn) => { try { await fn(); return null; } catch (e) { return e; } };
  L.setActiveWorkChoice({ name: '김성일', mode: 'admin' }); L.clearViewCrane();
  for (const [label, fn, wrote] of jobs) {
    global.__memdb = seed(); const before = keep();
    const e = await throwsWith(fn);
    ok(!e && wrote() && keep() === before, `관리자 ${label} — 저장되고 사람 이름만 남는다 · 호기 등록·명단 그대로`, e ? e.message : [wrote(), keep() === before]);
  }
  for (const [label, fn] of blocked) {
    global.__memdb = seed(); const before = JSON.stringify(global.__memdb);
    const e = await throwsWith(fn);
    ok(!!e && JSON.stringify(global.__memdb) === before, `관리자 ${label} — 종전대로 막힌다`, e && e.message);
  }
  for (const [mode, setup] of [['조회만', () => { L.setActiveWorkChoice({ name: '최원형', mode: 'view' }); L.clearViewCrane(); }], ['«보기만»', () => { L.setActiveWorkChoice({ name: '김성일', mode: 'admin' }); L.setViewCrane(VK, '2호기'); }]]) {
    setup();
    const through = [];
    for (const [label, fn] of jobs) { global.__memdb = seed(); const before = JSON.stringify(global.__memdb); const e = await throwsWith(fn); if (!e || JSON.stringify(global.__memdb) !== before) through.push(label); }
    ok(through.length === 0, `${mode} — 사진 일곱 가지 전부 막힌다`, through);
  }
  L.clearViewCrane();
  L.setActiveWorkChoice({ name: '최원형', mode: 'work', voyageKey: VK });
  const failed = [];
  for (const [label, fn] of jobs) { global.__memdb = seed(); const e = await throwsWith(fn); if (e) failed.push(label + ' ' + e.message); }
  ok(failed.length === 0, '일반 검수원 작업자 — 종전대로 된다', failed);
  delete global.window; delete global.CustomEvent; delete global.localStorage; delete global.sessionStorage;
}

async function screens() {
  console.log('[9] 화면 — 상황판·홈·로그인·사진 창·FR 상자를 그린다');
  const kakao = path.join(root, 'src/kakaoShare.js');
  const out = await esb.build({ entryPoints: [path.join(root, 'tools/smoke_shiftname27003.jsx')], bundle: true, write: false, platform: 'browser', format: 'iife', jsx: 'automatic', loader: LOADER, alias: ALIAS, external: ['fs', 'path', 'url'], define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, logLevel: 'error',
    plugins: [{ name: 'share', setup(b) {
      b.onResolve({ filter: /kakaoShare\.js$/ }, (a) => (a.importer.endsWith('PhotoReportModal.jsx') ? { path: 'share', namespace: 'share' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'share' }, () => ({ resolveDir: path.dirname(kakao), loader: 'js', contents: `export * from ${JSON.stringify(kakao)};\nexport const normalizeReportPhoto = async (f) => f;\nexport const shareWithPhoto = async (m) => { window.__shared = m; return { method: 'share' }; };` }));
      b.onResolve({ filter: /mixerUpload\.js$/ }, (a) => (a.importer.endsWith('PhotoReportModal.jsx') ? { path: 'mixer', namespace: 'mixer' } : undefined));   // jsdom 은 그림을 못 읽는다
      b.onLoad({ filter: /.*/, namespace: 'mixer' }, () => ({ loader: 'js', contents: 'export const compressForReport = async (b) => b;' }));
    } }] });
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
  const W = dom.window, errs = [], ticks = [];
  W.addEventListener('error', (e) => errs.push(e.message));
  W.console.log = W.console.info = () => {}; W.__warns = []; W.console.warn = (...a) => W.__warns.push(a.map(String).join(' '));
  W.console.error = (...a) => { const s = a.map(String).join(' '); W.__warns.push(s); if (/TypeError|ReferenceError/.test(s)) errs.push(s.split('\n')[0].slice(0, 200)); };
  W.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  W.scrollTo = () => {}; W.HTMLElement.prototype.scrollIntoView = function () {};
  W.URL.createObjectURL = () => 'blob:x'; W.URL.revokeObjectURL = () => {};
  W.alert = (m) => errs.push('alert ' + m); W.confirm = () => true;
  W.fetch = async () => ({ ok: false, status: 0, json: async () => null, text: async () => '' });
  W.global = W;
  W.eval(`(() => { const R = Date; window.__T = ${K(12, 31, 6, 59)}; class F extends R { constructor(...a) { if (a.length) super(...a); else super(window.__T); } static now() { return window.__T; } } window.Date = F; })()`);
  W.setInterval = (fn, ms) => { ticks.push({ fn, ms }); return ticks.length; };
  W.clearInterval = (id) => { if (ticks[id - 1]) ticks[id - 1].fn = null; };
  const tick30 = () => { for (const t of [...ticks]) if (t.fn && t.ms === 30000) t.fn(); };
  W.__memdb = {}; W.__memlog = [];
  W.eval(out.outputFiles[0].text);
  const info = { vsl: 'DJCF', voy: '0155N', voy_d: '0155N', pier: 'PCTC', terminalStatus: 'working', atbActual: '2026-12-30 21:00' };
  const completed = { CAIU0000001: { at: K(12, 31, 6, 50), by: '', equip: '1호기' }, CAIU0000002: { at: K(12, 31, 6, 55), by: '', equip: '2호기' } };
  const voyages = { [VK]: { info, discharge: { ediContainers: {}, completed }, loading: { ediContainers: {}, completed: {} } } };
  const touching = (at) => ({ 최원형: { ...CHOI, lastActive: at } });
  const idle = { 최원형: CHOI };
  const text = () => W.document.body.textContent.replace(/\s+/g, ' ');
  const has = () => text().includes('최원형');
  const show = async (kind, props, at) => { W.__T = at; W.__choice({ name: props.inspector || '이강익', mode: 'view' }); W.__show(kind, props); await wait(250); };
  const redraw = async (at) => { W.__T = at; tick30(); await wait(250); };

  for (const [label, kind, props] of [['수석 상황판', 'chief', { inspector: '이강익', voyages }], ['홈', 'home', { inspector: '이강익', voyages }]]) {
    for (const [who, ins] of [['안 만진 줄', idle], ['만지던 줄', touching(K(12, 31, 6, 59))]]) {
      await show(kind, { ...props, inspectors: ins }, K(12, 31, 6, 59));
      const before = has();
      await redraw(K(12, 31, 7, 1));
      ok(before && !has(), `${label} · ${who} — 06:59 이름이 있고, 켜 둔 채 07:01 자동 갱신에서 내려간다`, { before, after: has(), t: text().slice(0, 120) });
    }
    await show(kind, { ...props, inspectors: { 최원형: row(K(12, 31, 7, 5), 'day', { lastActive: K(12, 31, 7, 6), lastVoyage: VK }) } }, K(12, 31, 7, 6));
    ok(has(), `${label} — 주간조를 새로 고르면 바로 보인다`, text().slice(0, 160));
  }
  const other = { 류청호: { name: '류청호' } };
  await show('login', { inspectors: { ...other, ...touching(K(12, 31, 6, 59)) }, voyages, voyagesLoaded: true }, K(12, 31, 6, 59));
  const mine = () => /앱으로 작업 \d+명: [^○]*최원형/.test(text());
  const b4 = mine();
  await redraw(K(12, 31, 7, 1));
  ok(b4 && !mine(), '로그인 화면 — 06:59 «앱으로 작업»에 있고, 켜 둔 채 07:01 자동 갱신에서 내려간다', text().slice(0, 300));
  ok(!/최원형\s?작업중/.test(text()), '로그인 화면 — 07:01 에 «작업중» 배지가 없다', text().slice(0, 200));

  //  사진 창
  const c = { cn: 'CAIU5270649', sl: 'PH1234567' };
  const voyage = { info, mode: 'discharge' };
  const blob = () => new W.File([new W.Uint8Array([1, 2, 3])], 'a.jpg', { type: 'image/jpeg' });
  const pickFiles = async () => {
    const inputs = [...W.document.querySelectorAll('input[type="file"][capture]')];
    for (const i of inputs) {
      Object.defineProperty(i, 'files', { configurable: true, value: [blob()] });
      const key = Object.keys(i).find((k) => k.startsWith('__reactProps'));
      await i[key].onChange({ target: i });
    }
    await wait(100);
  };
  const click = async (el) => { el.dispatchEvent(new W.MouseEvent('click', { bubbles: true })); await wait(200); };
  const send = () => [...W.document.querySelectorAll('button')].find((b) => /카톡으로 전송/.test(b.textContent));
  const openPhoto = async (choice, equipNo) => {
    W.__memdb = { voyages: { [VK]: clone(voyages[VK]) }, inspectors: { 최원형: clone(CHOI) } };
    W.localStorage.setItem('gm_equip_no', '2호기'); W.__shared = '';
    W.__T = K(12, 31, 11, 41); W.__choice(choice);
    W.__show('photo', { open: true, type: 'damage', c, voyageKey: VK, voyage, equipNo, inspector: choice.name }); await wait(150);
  };
  const sendDamage = async () => {
    await pickFiles();
    await click([...W.document.querySelectorAll('input[type="checkbox"]')][0]);
    await click(send()); await wait(500);
    return Object.values(W.__memdb.voyages[VK].reports || {})[0] || null;
  };
  const admin = { name: '김성일', mode: 'admin' };
  await openPhoto(admin, '2호기');
  ok(!!send() && W.document.querySelectorAll('[data-photo-equip]').length === 4 && !W.document.querySelector('[data-photo-equip][aria-pressed="true"]'), '관리자 사진 창 — 막지 않고, 호기 칸 4개가 비어 있다', text().slice(0, 160));
  let keepBefore = JSON.stringify(W.__memdb.inspectors);
  let rep = await sendDamage();
  ok(!!W.__shared && !/🏗/.test(W.__shared) && !!rep && !rep.equip && rep.by === '김성일', '관리자 · 호기를 안 고름 — 글과 보고에 호기가 없다(기기에 남은 2호기가 안 들어간다)', { s: W.__shared, rep });
  ok(JSON.stringify(W.__memdb.inspectors) === keepBefore && !W.__memdb.voyages[VK].info.craneCrew, '〃 — 명단·조 등록 그대로');
  const metas = () => Object.values(W.__memdb.voyages[VK].photoIndex || {});
  ok(rep && rep.reg === false && metas().length === 1 && metas()[0].reg === false, '〃 — 보고 글과 사진 색인에 «등록 없음» 표지', { rep, m: metas() });
  await openPhoto(admin, '2호기');
  const chip = W.document.querySelector('[data-photo-equip="3호기"]'); if (chip) await click(chip);
  rep = await sendDamage();
  ok(/🏗 3호기/.test(W.__shared) && rep && rep.equip === '3호기' && W.localStorage.getItem('gm_equip_no') === '2호기', '관리자 · 3호기를 고름 — 그 글과 그 보고에만 들어간다', { s: W.__shared, rep });
  await openPhoto({ name: '최원형', mode: 'work', voyageKey: VK }, '1호기');
  ok(!W.document.querySelector('[data-photo-equip]'), '일반 검수원 — 호기 고르는 칸이 없다(종전 창)');
  rep = await sendDamage();
  ok(/🏗 1호기/.test(W.__shared) && rep && rep.equip === '1호기' && !('reg' in rep), '〃 — 종전대로 제 호기 · 표지 없음');
  await openPhoto({ name: '최원형', mode: 'view' }, '1호기');
  ok(!send() && !!W.document.querySelector('[data-view-only-report]'), '조회만 — 종전대로 막힌 창');

  //  관리자 «보기만» — 사진 창 안내
  W.__view(VK, '2호기');
  await openPhoto(admin, '2호기');
  const box = W.document.querySelector('[data-view-only-report]');
  ok(!!box && !send() && /보기를 끝내면 넣을 수 있습니다/.test(box.textContent) && !box.querySelector('[data-admin-work-start]') && box.querySelectorAll('button').length === 1, '관리자 «보기만» — «보기를 끝내면 넣을 수 있다», 호기 등록 단추 없음', box && box.textContent);
  W.__view('');

  //  마감 점검 — 관리자가 고른 호기는 갱 근거가 아니다
  const closing = async (extra) => {
    W.__T = K(12, 31, 11, 41); W.__choice(admin);
    W.__show('closing', { open: true, mode: 'discharge', onJump() {}, voyage: { info, reports: { 1: { type: 'damage', cn: 'CAIU0000001', equip: '3호기', ts: 1, ...extra } }, discharge: { ediContainers: {}, records: {}, completed: { CAIU0000001: { at: 1, by: '류청호' } } }, loading: {} } }); await wait(150);
    return /3호기 작업 보고 있음/.test(text());
  };
  ok(await closing({}) && !(await closing({ reg: false })), '마감 점검 — 관리자가 고른 3호기는 «작업 보고 있음»에 안 든다', text().slice(0, 300));

  //  FR 상자 — 관리자가 [사진 붙이기]로 저장
  const fr = { cn: 'CAIU5270649', iso: '45P3', fe: 'F', sl: '' };
  W.__memdb = { voyages: { [VK]: clone(voyages[VK]) }, inspectors: { 최원형: clone(CHOI) } };
  W.__T = K(12, 31, 11, 41); W.__choice(admin);
  W.__show('bbfr', { c: fr, voyage: { discharge: { ediContainers: { [fr.cn]: fr }, records: {} }, info }, voyageKey: VK, mode: 'discharge', inspector: '김성일' }); await wait(150);
  const openBtn = W.document.querySelector('[data-fr-photo-open]');
  ok(!!openBtn, 'FR 상자에 [사진 붙이기]가 있다', text().slice(0, 160));
  ok(errs.length === 0, '그리는 동안 오류 없음', [...new Set(errs)].slice(0, 3));
  W.close();
}

(async () => {
  const L = await lib();
  judge(L);
  await board(L);
  adminMarks(L);
  await adminPhotos(L);
  await screens();

  console.log('[10] 변이 — 판정을 되돌리면 이 검사가 떨어져야 한다');
  const mutant = await lib([{ name: 'mut', setup(b) { b.onLoad({ filter: /src[\\/]equipHold\.js$/ }, (a) => {
    const src = fs.readFileSync(a.path, 'utf8');
    return { loader: 'js', contents: src.replace(/export function isShiftOver\(/, 'export function isShiftOver() { return false; }\nfunction _off(') };
  }); } }]);
  const keep = [n, bad]; quiet = true; judge(mutant); const fails = bad - keep[1]; [n, bad] = keep; quiet = false;
  ok(fails >= 10, `판정을 끈 변이는 ${fails}건에서 떨어진다`);

  console.log('[11] 한 벌 — 자리마다 시각 셈을 따로 넣지 않는다 · build.sh');
  const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
  for (const f of ['src/home/useHome.js', 'src/pages/ChiefDashboard.jsx', 'src/pages/LoginPage.jsx', 'src/inspectorStatus.js', 'src/workReportPlan.js']) ok(/isShiftOver\(|shiftUntilOf\(/.test(rd(f)), `${f} 는 equipHold 의 판정을 부른다`);
  ok(!/function isShiftExempt/.test(rd('src/workChoice.js')), '면제 판정은 한 곳');
  ok(/node tools\/smoke_shiftname27003\.cjs/.test(rd('build.sh')), 'build.sh 가 이 연막을 돌린다');
  Date.now = RealNow;
  console.log(`근무자 이름 연막 — ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('  FAIL 예외 ' + ((e && e.stack) || e)); process.exit(1); });
