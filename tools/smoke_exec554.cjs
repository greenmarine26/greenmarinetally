// 5.54 연막검사 — 임원진 자격(검수사 2026-12-14 «실장이상 임원진에게 조회 또는 출력만» · «기능을 관리하는 화면은 보이지 않게»). ① 판정·② 조회만 문지기·③ 저장 규칙(관리자만)은 실소스를 메모리 DB 로 실제로 돌린다. ④ 관리 화면 숨김 자리는 소스 문자열 확인뿐(배선이 들어 있다만 증명 — 화면은 사람이 눌러 본다)
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
const path = require('path'); const fs = require('fs'); const esbuild = require('esbuild'); const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
let fail = 0; const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fail++; };
const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/' });
global.window = dom.window; global.document = dom.window.document; global.localStorage = dom.window.localStorage; global.sessionStorage = dom.window.sessionStorage;
Object.defineProperty(global, 'navigator', { value: dom.window.navigator, configurable: true });
// 메모리 DB — firebase/database 의 쓰는 함수만 흉내 낸다(실 Firebase 에는 어떤 쓰기도 가지 않는다)
const DB = {};
global.__DB = DB;
const stub = `
  const DB = globalThis.__DB;
  const seg = (p) => String(p).split('/').filter(Boolean);
  export const initializeApp = () => ({});
  export const getDatabase = () => ({});
  export const getStorage = () => ({});
  export const ref = (_d, p) => ({ p: p || '' });
  export const storageRef = ref;
  export const child = (r, p) => ({ p: r.p + '/' + p });
  export const get = async (r) => { const v = DB[r.p]; return { exists: () => v !== undefined, val: () => v }; };
  export const set = async (r, v) => { if (v === null) delete DB[r.p]; else DB[r.p] = v; };
  export const update = async () => {}; export const remove = async (r) => { delete DB[r.p]; };
  export const push = () => ({}); export const onValue = () => () => {}; export const off = () => {};
  export const goOffline = () => {}; export const goOnline = () => {};
  export const uploadBytes = async () => ({}); export const getDownloadURL = async () => ''; export const deleteObject = async () => {}; export const listAll = async () => ({ items: [] });
  // 5.44: 막힌 화면이 [사용 요청하기] 때 push.js(firebase/messaging)를 늦게 불러온다 — 번들이 묶이게 이름만 둔다(이 검사는 알림을 보지 않는다 · 알림은 smoke_usereq544)
  export const getMessaging = () => ({}); export const getToken = async () => ''; export const deleteToken = async () => true; export const isSupported = async () => false;
`;
(async () => {
const out = path.join(require('os').tmpdir(), '_smoke_exec554_' + process.pid + '.cjs');
await esbuild.build({
  entryPoints: [path.join(__dirname, 'smoke_exec554_entry.js')], jsx: 'automatic', bundle: true, platform: 'node', format: 'cjs', outfile: out, logLevel: 'silent',
  define: { 'process.env.NODE_ENV': '"development"' },
  plugins: [{ name: 'fbstub', setup(b) {
    b.onResolve({ filter: /^firebase\// }, a => ({ path: a.path, namespace: 'fbstub' }));
    b.onLoad({ filter: /.*/, namespace: 'fbstub' }, () => ({ contents: stub, loader: 'js' }));
  } }],
});
const M = require(out); fs.unlinkSync(out);
const OWNER = '김성일';
// ① 판정 한 벌
M.setExecView({ '최장욱': { name: '최장욱', grantedBy: OWNER }, ' 표인수 ': true, '': true });
ok(M.isExecViewer('최장욱') && M.isExecViewer('표인수') && M.isExecViewer(' 최장욱 '), '임원진 명단 이름(공백 보정)을 임원진으로 읽는다');
ok(!M.isExecViewer('김판석') && !M.isExecViewer('') && !M.isExecViewer(null), '명단 밖·빈 값은 임원진이 아니다');
ok(M.canOpenChief('최장욱', false) && M.isFreeRoamer('최장욱'), '임원진은 수석 화면을 열고 모든 선박을 본다(canOpenChief·isFreeRoamer)');
ok(!M.isChief('최장욱') && M.isExecOnly('최장욱'), '임원진은 수석(isChief)이 아니다 — 수석 쓰기·비밀번호 잠금이 딸려 열리지 않는다');
M.setServerRoles({ '이현규': '부장(수석검수)' });
M.setExecView({ '이현규': true, '최장욱': true });
ok(M.isChief('이현규') && !M.isExecOnly('이현규'), '수석에게 임원진을 켜도 isExecOnly 는 거짓(수석 기능 그대로)');
ok(!M.isExecOnly(OWNER), '소유자는 임원진 판정에 걸리지 않는다');
const V = { A_1: { info: {} }, B_2: { info: {} }, C_3: { info: {} } };
ok(Object.keys(M.visibleVoyagesOf({ name: '최장욱', mode: 'view' }, '최장욱', V)).length === 3, '임원진은 항차 셋을 전부 본다');
ok(Object.keys(M.visibleVoyagesOf({ name: '김판석', mode: 'work', voyageKey: 'A_1' }, '김판석', V)).length === 1, '일반 검수원은 고른 항차 하나(비교)');

// ② 조회만 문지기 — 임원진은 무엇을 골랐든 쓰기가 막힌다
M.setActiveWorkChoice({ name: '최장욱', mode: 'work', voyageKey: 'A_1', equip: '1호기' });
ok(M.isViewOnlyNow() && !M.canWorkNow() && !M.canRecordWorkNow() && M.isNotWorkerNow(), '임원진이 작업자 기억을 들고 와도 조회만(쓰기·작업 기록 막힘)');
M.setActiveWorkChoice({ name: '최장욱', mode: 'view' });
ok(M.isViewOnlyNow() && !M.canWorkNow(), '임원진 조회만 — 쓰기 막힘');
M.setActiveWorkChoice({ name: '김판석', mode: 'work', voyageKey: 'A_1', equip: '1호기' });
ok(!M.isViewOnlyNow() && M.canWorkNow(), '일반 작업자는 그대로 쓸 수 있다(회귀 없음)');
M.setActiveWorkChoice({ name: '이현규', mode: 'work', voyageKey: 'A_1', equip: '2호기' });
ok(!M.isViewOnlyNow(), '임원진이 켜진 수석도 작업자면 그대로 쓴다');
M.setExecView({});
M.setActiveWorkChoice({ name: '최장욱', mode: 'work', voyageKey: 'A_1', equip: '1호기' });
ok(!M.isViewOnlyNow() && !M.isExecOnly('최장욱') && !M.canOpenChief('최장욱', false), '자격을 거두면 원래대로(수석 화면 닫힘·작업 가능)');
M.setActiveWorkChoice(undefined);

// ③ 저장 규칙 — 관리자만(서버 admin_guard 를 다시 읽는다)
DB['admin_guard'] = { admins: { [OWNER]: { pwHash: 'x' }, '이현규': { pwHash: 'y' } } };
globalThis.__GM_GUARD_LOCAL__ = require(path.join(__dirname, 'guardLocal.cjs'))(() => DB['admin_guard'] || null, () => {});
let r = await M.fbSetExecView('최원형', '최장욱', true);
ok(!r.ok && r.reason === 'not_admin' && !DB['exec_view/최장욱'], '관리자가 아니면 못 준다');
r = await M.fbSetExecView(OWNER, '최장욱', true);
ok(r.ok && DB['exec_view/최장욱'] && DB['exec_view/최장욱'].grantedBy === OWNER && DB['exec_view/최장욱'].name === '최장욱', '소유자(관리자)가 주면 exec_view/{이름} 에 적힌다');
r = await M.fbSetExecView('이현규', '최장욱', false);
ok(r.ok && !DB['exec_view/최장욱'], '다른 관리자가 거두면 지워진다');
r = await M.fbSetExecView(OWNER, OWNER, true);
ok(!r.ok && r.reason === 'owner' && !DB['exec_view/' + OWNER], '소유자는 임원진으로 묶지 않는다');
// ③-B 임원진 기기의 쓰기 옆길(미르·검색창 호기 등록·갱 수·항차 정보·데미지 예약·fbSetSimple)도 닫힌다 — 수석·검수원은 그대로
M.setExecView({ '최장욱': true });
M.setActiveWorkChoice({ name: '최장욱', mode: 'view' });
let thrown = null; try { await M.fbSetVoyageGangs('A_1', 3, '최장욱'); } catch (e) { thrown = e; }
ok(thrown && thrown.viewOnly && /임원진/.test(thrown.message) && DB['voyages/A_1/info/gangs'] === undefined, '임원진 — 갱 수 등록이 막힌다(던지고 띠 문구)');
thrown = null; try { await M.fbAddPendingDamage('ABCU1234567', { by: '최장욱' }); } catch (e) { thrown = e; }
ok(thrown && thrown.viewOnly, '임원진 — 데미지 예약이 막힌다');
const before = JSON.stringify(DB);
await M.fbUpdateVoyageInfo('A_1', { dataFixedAt: 1 });
ok(JSON.stringify(DB) === before, '임원진 — 항차 정보 쓰기는 조용히 건너뛴다(자동 정비 쓰기에 띠를 띄우지 않는다)');
ok((await M.fbSetSimple('policyAsked/최장욱/X', '2026-12-14')) === false && DB['policyAsked/최장욱/X'] === undefined, '임원진 — fbSetSimple 은 쓰지 않고 false');
M.setActiveWorkChoice({ name: '김판석', mode: 'work', voyageKey: 'A_1', equip: '1호기' });
ok((await M.fbSetSimple('policyAsked/김판석/X', '2026-12-14')) === true && DB['policyAsked/김판석/X'] === '2026-12-14', '일반 작업자 — fbSetSimple 은 그대로 쓴다(회귀 없음)');
M.setActiveWorkChoice(undefined); M.setExecView({});
r = await M.fbSetExecView('', '최장욱', true);
ok(!r.ok && r.reason === 'no_name', '이름 없는 요청은 거절');

// ④ 배선(소스 문자열) — 관리 화면 숨김·로그인·솜이·자격부여란
const rd = (f) => fs.readFileSync(path.join(root, 'src', f), 'utf8');
const cd = rd('pages/ChiefDashboard.jsx');
ok(cd.includes('const execOnly = isExecOnly(inspector);') && cd.includes("].filter((g) => !(execOnly && g.id === 'edit'))"), '수석 상황판 — execOnly 는 isExecOnly(inspector) 한 벌 · 편집 묶음 숨김');
for (const id of ['baymatrix', 'portmis', 'pier']) ok(cd.includes(`{!execOnly && <DoorBtn id="${id}"`), `수석 상황판 «${id}» 문은 임원진에게 숨김`);
ok(/\{!execOnly && \(\s*<Fold id="notice"/.test(cd) && /\{!execOnly && \(\s*<Fold id="feedback"/.test(cd), '공지 작성·오답 리포트 처리 칸은 임원진에게 숨김');
ok(cd.includes("{!execOnly && (<button type=\"button\" onClick={() => goTo('manage', 'people', 'feedback')}"), '상태 줄 «❌ 오답» 칩도 숨김');
ok(/\{!execOnly && \(<button onClick=\{\(\) => \{\s*askConfirm\(\{\s*title: '보고 삭제'/.test(cd), '작업 보고 🗑 삭제 단추 숨김');
const lp = rd('pages/LoginPage.jsx');
ok(lp.includes("if (isExecOnly(name) && !isAdminUser(name)) { onSelect(name, { mode: 'view' }); return; }") && lp.indexOf('isExecOnly(name)') < lp.indexOf('if (prev) { onSelect'), '로그인 — 임원진은 고르지 않고 조회만(어제 기억보다 먼저)');
ok(lp.includes("{!(isExecOnly(choiceName) && !isAdminUser(choiceName)) && ("), '역할 화면에 «작업자» 단추가 임원진에게는 없다');
ok(rd('App.jsx').includes('isFreeRoamer(inspector) && !isExecOnly(inspector)'), '솜이 부탁 쓰기는 임원진 기기에서 돌지 않는다');
const hOld = rd('old/HomeOld.jsx'), hNew = rd('new/HomeNew.jsx'); const vp = rd('pages/VoyagePage.jsx');   // 홈: 옛 그림·새 그림을 따로 잰다(이어 붙이면 한쪽에만 있어도 통과한다)
const dtHook = rd('data-tab/useDataTab.js'), dtPics = [rd('old/DataOld.jsx'), rd('new/DataNew.jsx')];   // 업로드 탭: 판정은 속, 가리는 자리는 옛·새 그림
ok(hOld.includes('{polEdit && !isExecOnly(inspector) && (') && hOld.includes('onEditPolicy={isExecOnly(inspector) ? null :'), '옛 홈 — 선박 실 정책 수정 창과 상세의 [수정]은 임원진에게 닫힘');
ok(hNew.includes('{polEdit && !isExecOnly(inspector) && (') && hNew.includes('if (isExecOnly(inspector)) return;') && hNew.includes('policyReadOnly={isExecOnly(inspector)}') && hNew.includes('policy: _pol && !isExecOnly(inspector) ?'), '새 홈 — 선박 실 정책 수정 창·누름·정책 판·상세 정책 줄은 임원진에게 닫힘');
ok(dtHook.includes('const execOnly = isExecOnly(inspector);') && dtPics.every((t) => t.includes('{!execOnly && <VoyFixWidget')) && vp.includes('if (isExecOnly(inspector)) return;') && vp.includes('&& !isExecOnly(inspector)) || isAdminUser(inspector)'), '항차 번호 정정·실 정책 묻기·RZOR 선적 입력은 임원진에게 닫힘');
ok(vp.includes("{!_sideCanc && tab === 'data' && !isExecOnly(inspector) && (") && rd('components/Ferry1700Alert.jsx').includes('&& !isExecOnly(activeChoiceName())') && rd('components/Header.jsx').includes('{!isExecOnly(inspector) && ('), '업로드 탭·카페리 보고 수정·데미지 예약은 임원진에게 닫힘');
ok(rd('pages/OwnerPage.jsx').includes('<PermRow label="임원진"') && rd('components/OwnerStaff.jsx').includes('<Tag>임원진</Tag>') && /<OwnerStaff [^\n]*onPick=\{pickPerson\}/.test(rd('pages/OwnerPage.jsx')), '자격부여란(관리앱 «출입»·«인원 관리»가 같이 여는 사람 판)에 «임원진» · 인원 관리 줄에 표시');
console.log(fail ? `✗ 5.54 임원진 연막검사 실패 ${fail}건` : '✓ 5.54 임원진 연막검사 통과');
process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('✗ 연막검사 오류', e); process.exit(1); });
