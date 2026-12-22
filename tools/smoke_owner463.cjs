// 4.63 연막검사 — 관리앱(#/owner) 분리. 소유자 메뉴가 수석 대시보드에 없고, 헤더 단추·화면·주소가 소유자 문지기를 지나는가
const fs = require('fs'), path = require('path');
const root = process.argv[2] || process.cwd();
const read = (f) => fs.readFileSync(path.resolve(root, f), 'utf8');
let bad = 0, n = 0;
const ok = (c, m) => { n++; if (!c) bad++; console.log(`  ${c ? 'PASS' : 'FAIL'} ${m}`); };
const CD = read('src/pages/ChiefDashboard.jsx'), OP = read('src/pages/OwnerPage.jsx'), APP = read('src/App.jsx'), HD = read('src/components/Header.jsx'), BH = read('src/backHandler.js'), OV = read('src/components/OwnerOver.jsx');
ok(!/data-owner-menu|data-danger-zone|askClearAllDanger|ShiftSnapPanel|AiCostPanel|ActivityLogSection|id: 'owner'/.test(CD), '수석 대시보드에는 소유자 메뉴(교대 시각·활동 로그·AI 비용·위험 구역·묶음)가 없다');
const ET = read('src/components/OwnerEtc.jsx'), AC = read('src/components/OwnerActivity.jsx');   // 5.43: «활동»·«기타»는 제 파일로 나눴다
ok(/data-owner-menu="1"/.test(ET) && /<OwnerEtc /.test(OP) && /<ShiftSnapPanel/.test(ET) && /<OwnerActivity /.test(OP) && /formatActivityLine/.test(AC) && /<AiCostPanel/.test(OP) && /handleAddStaff/.test(ET) && /downloadBackup/.test(ET) && /handleRemoveDevice/.test(ET) && /handleMakeRecovery/.test(ET), '관리앱 화면에 소유자 메뉴 전부(교대 시각·활동·AI 비용·인원 추가·비밀번호·복구 코드·신뢰 기기·백업)가 있다');
ok(!/data-danger-zone|askClearAllDanger|fbClearAllReportsAllVoyages|onOpenStaffManager/.test(OP + ET) && !/onOpenStaffManager=/.test(read('src/App.jsx').slice(read('src/App.jsx').indexOf('<OwnerPage'), read('src/App.jsx').indexOf('<OwnerPage') + 600)), '5.43 위험 구역(모든 작업 보고 삭제)은 없다(검수사 2026-12-07 00:10 «기타는 위험구역은 없애 주세요»)');
ok(/\['staff', '인원 관리'\]/.test(OP) && /\{tab === 'staff' && <OwnerStaff /.test(OP) && !/StaffManagerModal|showStaff|setShowStaff/.test(OP.replace(/\/\/[^\n]*/g, '')) && !fs.existsSync(path.resolve(root, 'src/components/StaffManagerModal.jsx')) && !/StaffManagerModal|showStaffManager/.test(read('src/App.jsx')) && !/onOpenStaffManager|인원 관리<|GeminiKeyModal/.test(HD.replace(/\/\*[\s\S]*?\*\//g, '')) && /\['출입'|\['gate', '출입'\]/.test(OP) && /<GeminiKeyModal /.test(ET), '5.55 인원 관리·AI 검색 키는 관리앱 안에만 있다 · 5.63 인원 관리는 팝업 창이 아니라 탭 화면(OwnerStaff)이다(헤더 ⋮ 메뉴·App 에는 없다 — 검수사 2026-12-14 «인원관리를 그곳에서 빼서 관리앱안에»)');
ok(/isOwnerName\(inspector\)/.test(OP) && /data-owner-denied/.test(OP) && OP.indexOf('if (!owner)') < OP.indexOf('return <OwnerBody'), '소유자가 아니면 «소유자 전용» 안내만 그리고 본문(읽기·저장)까지 가지 않는다');
ok(/\{ name: 'owner' \}/.test(BH) && /route\.name === 'owner'/.test(APP) && /= useOwnerOver\(\{ inspector, route, navigate,/.test(APP) && /onOpenOwner=\{openOwner\}/.test(APP) && /const ownerHere = isOwnerName\(inspector\);/.test(OV) && /openOwner: ownerHere \? open : null/.test(OV) && /setOn\(true\); else navigate\('owner'\);/.test(OV), '주소 #/owner · 라우트 · 헤더 입구가 App 에 연결되어 있고 입구는 소유자일 때만 넘어간다');
ok(/onOpenOwner = null/.test(HD) && /\{onOpenOwner && \(/.test(HD) && /data-hdr-owner="1"/.test(HD), '헤더 👑 단추는 onOpenOwner 가 있을 때만 그려진다(검수원·수석은 안 보임)');
ok(/OwnerPage inspector=\{inspector\}/.test(APP) && /OwnerPage/.test(APP), '관리앱은 소유자 판정 뒤 화면을 그린다');
ok(/data-owner-go="inspect"/.test(OP) && /data-owner-go="chief"/.test(OP) && /onGoChief && </.test(OP) && /onGoChief=\{canOpenChief\(inspector, isOwnerName\(inspector\)\)/.test(APP), '4.63-01 관리앱 상단에 [검수앱]·[수석앱] 이동 단추가 있고 수석앱은 수석 자격일 때만 넘어간다');
ok(/\['manage', '🧰', '도구'\]/.test(CD) && !/\['manage', '🧰', '관리'\]/.test(CD), '4.63-01 수석 상황판 탭 이름이 «도구» 다(헤더 «관리앱» 과 겹치지 않음)');
console.log(bad ? `✗ 4.63 관리앱 분리 연막검사 — 통과 ${n - bad} · 실패 ${bad}` : `✓ 4.63 관리앱 분리 연막검사 — 통과 ${n}`);
process.exit(bad ? 1 : 0);
