// 4.03 터미널 본선 현황 연막검사 — 수석 실시간 보드와 콘앱 실시간 화면이 같은 함수(src/termBoard.js)로 PCTC 본선작업현황·동방 본선 작업 현황을 보이는가.
//
//  왜 있는가 — 검수사 2026-10-04 16:20 «수석대쉬보드의 실시간 작업 현황과 콘앱의 실시간 작업 현황이 검수사가 찍지 않으면 안보일 경우 PCTC의 선박별 본선 작업 현황과 동방의 선박별 본선작업 현황을 보여줄수 있게 해주세요» → 16:40 «네 그대로 해주세요».
//  기대값은 코드가 낸 값이 아니라 검수사가 보내 준 터미널 화면(PCTC 본선작업현황 2026-10-04 16:21)의 숫자다.
//   MCSC 7B  작업량 277·230·507 / 완료량 268·36·304 / 잔여량 9·194·203 / GC 잔여 101 4·150 · 102 5·90 · 103 0·0 · 104 0·0
//   SWMM 6B  작업량 223·191·414 / 완료량 174·0·174 / 잔여량 49·191·240 / GC 잔여 103 39·70 · 104 10·121
//   동방 RZOR 10-03 보관본 — QC103 90(45·45·0·0) · QC105 268(119·135·0·14), 평택 계획 양하 164 · 적하 194
//  사용: node tools/smoke_termboard403.cjs <termBoard 번들.cjs> <저장소 루트>
const fs = require('fs');
const path = require('path');
const BUNDLE = process.argv[2];
const ROOT = process.argv[3] || path.resolve(__dirname, '..');
if (!BUNDLE) { console.error('사용법: node tools/smoke_termboard403.cjs <번들.cjs> [루트]'); process.exit(1); }
const TB = require(path.resolve(BUNDLE));
const fx = (f) => JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', f), 'utf8'));
const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0;
const ok = (c, m, extra) => { console.log((c ? '  ✓ ' : '  ✗ ') + m + (c || extra === undefined ? '' : '  → ' + extra)); if (!c) fail++; };
const J = (x) => JSON.stringify(x);
const kst = (s) => Date.parse(s + '+09:00');

console.log('① PCTC MCSC 638N 7B — 터미널 화면 그대로(작업량·완료량·잔여량 × 양하·적하·합계, GC별 잔여)');
const P = fx('termboard403_pctc_real.json');
const NOW = kst('2026-10-04T16:25:00');
const m = TB.termBoardOf(P.MCSC_638N, NOW);
ok(!!m && m.src === 'PCTC' && m.label === 'PCTC 7B', '꼬리표가 «PCTC 7B»', m && m.label);
ok(!!m && J(m.rows.map((r) => [r.dis, r.lod, r.sum])) === J([[277, 230, 507], [268, 36, 304], [9, 194, 203]]), '작업량·완료량·잔여량이 터미널 화면과 같다', m && J(m.rows));
ok(!!m && J(m.rows.map((r) => r.label)) === J(['작업량', '완료량', '잔여량']), '줄 이름 작업량·완료량·잔여량');
ok(!!m && m.total === 507 && m.done === 304 && m.rest === 203 && m.pct === 60, '진행 막대 완료 304 / 507 · 60%', m && `${m.done}/${m.total} ${m.pct}`);
ok(!!m && J(m.gc.map((g) => [g.gc, g.dis, g.lod, g.sum])) === J([['101', 4, 150, 154], ['102', 5, 90, 95], ['103', 0, 0, 0], ['104', 0, 0, 0]]), 'GC별 잔여량이 터미널 화면과 같다(103·104 는 0)', m && J(m.gc));
ok(!!m && m.atText === '16:22' && m.startText === '08:05' && m.etdText === '23:00', '받은 시각 16:22 · 작업시작 08:05 · 출항예정 23:00(오늘이라 날짜 없음)', m && J([m.atText, m.startText, m.etdText]));
ok(TB.termBoardOf(P.MCSC_638N, kst('2026-10-05T09:00:00')).atText === '10-04 16:22', '받은 시각이 어제면 «10-04 16:22» 처럼 날짜가 붙는다(오늘 자료로 보이지 않게)');
ok(!!m && m.stale === false && m.overPlan === false, '낡은 자료도 계획 초과도 아니다');
//  gc.*Tot 은 뜻이 확인되지 않아 칸으로 쓰지 않는다 — Tot 을 마구 바꿔도 보이는 숫자가 그대로여야 한다.
{
  const c = JSON.parse(JSON.stringify(P.MCSC_638N));
  for (const k of Object.keys(c.termStat.gc)) { c.termStat.gc[k].disTot = (c.termStat.gc[k].disTot ? 999 : 0); c.termStat.gc[k].lodTot = (c.termStat.gc[k].lodTot ? 777 : 0); }
  const m2 = TB.termBoardOf(c, NOW);
  ok(J(m2.gc) === J(m.gc), 'gc.*Tot 값이 바뀌어도 GC 칸 숫자는 그대로(Tot 을 칸으로 쓰지 않는다)');
}
ok(!!m && m.rows.every((r) => r.sum === r.dis + r.lod), '합계 칸 = 양하 + 적하');

console.log('② PCTC SWMM 2609N 6B — 적하가 아직 0 · GC101·102 는 이 배 일이 아니라 줄이 없다 · 출항이 내일이면 날짜가 붙는다');
const w = TB.termBoardOf(P.SWMM_2609N, NOW);
ok(!!w && w.label === 'PCTC 6B', '꼬리표 «PCTC 6B»', w && w.label);
ok(!!w && J(w.rows.map((r) => [r.dis, r.lod, r.sum])) === J([[223, 191, 414], [174, 0, 174], [49, 191, 240]]), '작업량·완료량·잔여량이 터미널 화면과 같다', w && J(w.rows));
ok(!!w && J(w.gc.map((g) => [g.gc, g.dis, g.lod, g.sum])) === J([['103', 39, 70, 109], ['104', 10, 121, 131]]), 'GC별 잔여는 103·104 만(모두 0 인 101·102 줄은 없다)', w && J(w.gc));
ok(!!w && w.etdText === '10-05 00:00' && w.startText === '13:00', '출항예정은 내일이라 «10-05 00:00» · 작업시작 13:00', w && J([w.etdText, w.startText]));
ok(!!w && w.pct === 42, '진행 막대 42%', w && w.pct);

console.log('③ 낡은 자료 — PCTC 는 받은 시각이 있고, 잔여가 남았는데 3시간 넘게 안 오면 «낡은 자료»');
{
  const at = P.MCSC_638N.termStat.at;
  ok(TB.termBoardOf(P.MCSC_638N, at + 2 * 3600 * 1000).stale === false, '2시간 지남 — 낡은 자료 아님');
  ok(TB.termBoardOf(P.MCSC_638N, at + 3 * 3600 * 1000 + 60000).stale === true, '3시간 1분 지남 — 낡은 자료');
  const done = JSON.parse(JSON.stringify(P.MCSC_638N)); done.termStat.dis.rest = 0; done.termStat.lod.rest = 0;
  ok(TB.termBoardOf(done, at + 9 * 3600 * 1000).stale === false, '잔여가 0(끝난 배)이면 오래돼도 낡았다고 하지 않는다');
  ok(/낡은 자료/.test(TB.termBoardHtml(P.MCSC_638N, at + 4 * 3600 * 1000)) && !/낡은 자료/.test(TB.termBoardHtml(P.MCSC_638N, NOW)), '꼬리표 «낡은 자료» 는 낡았을 때만 그려진다');
}

console.log('④ 동방 RZOR 10-03 보관본 — QC별 총작업량·완료·잔여(받은 시각 없음)');
const R = fx('termeta_rzor.json');
const NOW_R = kst('2026-10-03T12:00:00');
const r = TB.termBoardOf(R, NOW_R);
ok(!!r && r.src === 'PNCT' && r.label === '동방 14번선석', '꼬리표 «동방 14번선석»', r && r.label);
ok(!!r && J(r.qc.map((q) => [q.qc, q.total, q.disDone, q.lodDone, q.disRest, q.lodRest])) === J([['QC103', 90, 45, 45, 0, 0], ['QC105', 268, 119, 135, 0, 14]]), 'QC103·QC105 줄이 동방 화면 그대로', r && J(r.qc));
ok(!!r && J(r.qcSum) === J({ total: 358, disDone: 164, lodDone: 180, disRest: 0, lodRest: 14 }), '합계 줄', r && J(r.qcSum));
ok(!!r && r.atText === '' && r.at === 0 && r.stale === false, '받은 시각이 없다 — 낡았다고 말하지 않는다');
ok(!!r && r.startText === '07:15' && r.planDis === 164 && r.planLod === 194, '작업시작 07:15 · 평택 계획 양하 164 · 적하 194', r && J([r.startText, r.planDis, r.planLod]));
ok(!!r && r.overPlan === false, '합이 평택 계획과 같아 «계획보다 큼» 이 붙지 않는다');
{
  const big = JSON.parse(JSON.stringify(R)); big.planDis = 100;   // 양하 합 164 > 100 × 1.05
  ok(TB.termBoardOf(big, NOW_R).overPlan === true && /계획보다 큼, 타 항 하역분 포함 가능/.test(TB.termBoardHtml(big, NOW_R)), '평택 계획보다 5% 넘게 크면 «계획보다 큼, 타 항 하역분 포함 가능»');
  const edge = JSON.parse(JSON.stringify(R)); edge.planDis = 157;   // 164 ≤ 157 × 1.05 = 164.85 → 아직 아님
  ok(TB.termBoardOf(edge, NOW_R).overPlan === false, '5% 이내(164 ≤ 157×1.05)는 붙지 않는다');
  const none = JSON.parse(JSON.stringify(R)); delete none.planDis; delete none.planLod;
  ok(TB.termBoardOf(none, NOW_R).overPlan === false && !/평택 계획/.test(TB.termBoardHtml(none, NOW_R)), '평택 계획을 모르면 비교도 안내도 하지 않는다');
  ok(TB.termBoardOf(R, kst('2026-10-04T09:00:00')).startText === '10-03 07:15', '다른 날이면 작업시작에 날짜가 붙는다');
}

console.log('⑤ 보일 것이 없으면 null — 종전 화면 그대로 둔다');
ok(TB.termBoardOf(null, NOW) === null && TB.termBoardOf({}, NOW) === null && TB.termBoardOf('x', NOW) === null, '자료 없음·빈 info·잘못된 값');
ok(TB.termBoardOf({ termStat: { dis: { tot: 0, done: 0, rest: 0 }, lod: { tot: 0, done: 0, rest: 0 }, at: NOW } }, NOW) === null, 'PCTC 작업량이 0 이면 표를 안 낸다');
ok(TB.termBoardOf({ qcWork: {} }, NOW) === null, '동방 QC 가 하나도 없으면 표를 안 낸다');
ok(TB.termBoardOf({ qcWork: { QC101: { qc: 'QC101', total: 0, disDone: 0, disRest: 0, lodDone: 0, lodRest: 0 } } }, NOW) === null, '동방 QC 숫자가 전부 0 이면 표를 안 낸다');
ok(TB.termBoardHtml({}, NOW) === '' && TB.termBoardHtml(null, NOW) === '', '표가 없으면 HTML 도 빈 문자열');
ok(TB.termBoardOf({ termStat: { dis: { tot: -5, done: 'x', rest: null }, lod: { tot: 10, done: 4, rest: 6 }, at: NOW } }, NOW).rows[0].dis === 0, '음수·글자 숫자는 0 으로 읽는다');

console.log('⑥ 그려진 HTML — 두 앱이 같은 문자열을 쓴다(꼬리표 «검수원 입력 아님» · 표 머리글 · 글자 막기)');
const hp = TB.termBoardHtml(P.MCSC_638N, NOW), hn = TB.termBoardHtml(R, NOW_R);
ok(/터미널 본선 현황/.test(hp) && /검수원 입력 아님/.test(hp) && /PCTC 7B/.test(hp), 'PCTC 표 머리 — 터미널 본선 현황 · PCTC 7B · 검수원 입력 아님');
ok(/16:22 기준 · 작업시작 08:05 · 출항예정 23:00/.test(hp) && /완료 304 \/ 507/.test(hp) && /60%/.test(hp), 'PCTC 메타 줄과 진행 막대');
ok(/<th><\/th><th>양하<\/th><th>적하<\/th><th>합계<\/th>/.test(hp) && /<td>작업량<\/td><td>277<\/td><td>230<\/td><td>507<\/td>/.test(hp) && /<td>잔여량<\/td><td>9<\/td><td>194<\/td><td>203<\/td>/.test(hp), '작업량·잔여량 줄이 그대로 표에 들어간다');
ok(/GC별 잔여/.test(hp) && /<td>GC101<\/td><td>4<\/td><td>150<\/td><td>154<\/td>/.test(hp), 'GC별 잔여 표');
ok(/터미널 본선 현황/.test(hn) && /동방 14번선석/.test(hn) && /받은 시각 표시 없음/.test(hn) && /작업시작 07:15/.test(hn), '동방 표 머리와 메타 줄');
ok(/<th>QC<\/th><th>총작업량<\/th><th>완료 양하<\/th><th>완료 적하<\/th><th>잔여 양하<\/th><th>잔여 적하<\/th>/.test(hn) && /<td>QC105<\/td><td>268<\/td><td>119<\/td><td>135<\/td>/.test(hn) && /<td>합계<\/td><td>358<\/td><td>164<\/td>/.test(hn), '동방 QC 표와 합계 줄');
ok(/평택 계획 양하 164 · 적하 194/.test(hn), '동방 평택 계획 안내');
ok(!/Tot/.test(hp + hn), '표에 «Tot» 칸이 없다');
{
  const evil = JSON.parse(JSON.stringify(P.MCSC_638N)); evil.termStat.berth = '<img src=x onerror=alert(1)>';
  const he = TB.termBoardHtml(evil, NOW);
  ok(!/<img/.test(he) && /&lt;img/.test(he), '꼬리표 글자는 HTML 로 해석되지 않게 막는다');
}
ok(/\.tbx\{/.test(TB.TERM_BOARD_CSS) && typeof TB.ensureTermBoardCss === 'function', '표 CSS 와 한 번만 넣는 함수가 있다');
{
  const els = {}; const d = { head: { appendChild: (e) => { els[e.id] = e; } }, getElementById: (i) => els[i] || null, createElement: () => ({}) };
  TB.ensureTermBoardCss(d); TB.ensureTermBoardCss(d);
  ok(Object.keys(els).length === 1 && els.tbxCss && /tbx/.test(els.tbxCss.textContent), '<style id=tbxCss> 는 두 번 불러도 한 번만 들어간다');
}

console.log('⑦ 배선 — 수석 보드·콘앱·미르 번들·매뉴얼·버전');
const CD = rd('src/pages/ChiefDashboard.jsx'), CONE = rd('public/cone.html'), ENTRY = rd('src/mirCore.entry.js'), U = rd('src/utils.js');
ok(/import TermBoardPanel, \{ hasTermBoard \} from '\.\.\/components\/TermBoardPanel\.jsx'/.test(CD), '수석 보드가 TermBoardPanel 을 쓴다');
ok(/const _canDraw = \(c\) => !!\(c\.bay && \/\\d\/\.test\(String\(c\.bay\)\) && voyage\)/.test(CD) && /const _termOnly = \(!cranes\.some\(_canDraw\) \|\| _appStale\) && hasTermBoard\(voyage\?\.info\)/.test(CD), '수석: 호기 그림을 하나도 못 그릴 때(또는 4.05 앱 입력이 30분 넘게 멈췄을 때)만 표를 낸다(접혀 안 보이는 호기까지 본다 — 그려지는 배는 종전 그대로)');
ok(/openBtn\(_termOnly && boxes\.length === 0 \? 0 : more\)/.test(CD), '수석: 표가 호기 칸을 대신하면 «+N칸 더» 단추가 서지 않는다(펼칠 것이 없다)');
ok(/termBlock \? null : <div className="text-2xs text-dim-500">호기별 실적이 아직 없습니다/.test(CD), '수석: 표가 없을 때만 종전 안내 한 줄이 남는다');
ok(/boxes = _appStale \? \[\] : _termOnly \? shown\.filter\(\(c\) => !\(c\.qc && !_canDraw\(c\)\)\) : shown/.test(CD), '수석: 표가 뜰 때 동방 «완료 기록이 와야 그림이 뜹니다» 칸(같은 숫자)만 걷고 나머지는 그대로');
ok(/termBoardHtml/.test(rd('src/components/TermBoardPanel.jsx')) && /termBoardHtml\(CT\.tb, Date\.now\(\)\)|M\.termBoardHtml\(CT\.tb/.test(CONE), '수석과 콘앱이 같은 termBoardHtml 을 부른다');
ok(/export \{ termBoardOf, termBoardHtml, ensureTermBoardCss \} from '\.\/termBoard\.js'/.test(ENTRY), '미르 번들(mir-core)이 표 함수를 내보낸다 — 콘앱은 이것을 쓴다');
ok(/const _tb = TW\.wait \? '' : ctTermBoardHtml\(\);/.test(CONE) && /\$\{_tb\}<\/div>`;/.test(CONE), '콘앱 실시간 화면: 안내 아래에 표가 붙는다(자료 받는 중에는 안 붙는다)');
ok(/\$\{ctTermBoardHtml\(\)\}`;/.test(CONE), '콘앱 콘 타이밍 카드 빈 칸에도 같은 표가 붙는다');
ok(/ctGet\(`\$\{base\}\/info\.json`, true\)/.test(CONE) && /CT\.tb = \(_infAll && typeof _infAll==='object'\) \? ctInfoFixQc\(_infAll, CT\.qc\) : null;/.test(CONE), '콘앱: info 읽기 1건 — 항차 info 통째를 CT.tb 로(4.77: 3호기 LOLO 몫 보정한 호기 표를 얹어)');
ok(/CT\.tb = null; CT\.tbAt = 0; CT\._tbWait = false;/.test(CONE), '콘앱: 배를 바꾸면 앞 배의 터미널 현황을 지운다');
{
  const i = CONE.indexOf('async function ctFetch()'), j = CONE.indexOf('function ctVirtualApply', i);
  const body = CONE.slice(i, j);
  ok(i > 0 && j > i && !/method\s*:\s*['"](PUT|PATCH|POST|DELETE)/i.test(body) && !/ctPut|fbPut|fbPatch/.test(body), '콘앱 ctFetch 에는 쓰기가 없다(읽기만)');
}
ok(/if\(!M\.termBoardHtml\) return '';/.test(CONE), '콘앱: 옛 번들이 남아 함수가 없으면 조용히 빈 칸(무한 다시 그리기 없음)');
ok(/\.tw-empty\.tw-has-tb\{[^}]*touch-action:pan-y/.test(CONE) && /\.tw-empty \.tbx\{/.test(CONE), '콘앱 CSS: 표가 붙으면 위에서부터 쌓고 넘치면 민다(세로 밀기를 허용)');
ok(/e\.target\.closest && e\.target\.closest\('\.tbx'\)\)\{ x0=null; return; \}/.test(CONE), '콘앱: 표 위의 손짓은 호기·배 넘기기로 읽지 않는다');
ok(/\.tbx-tw\{[^}]*touch-action:pan-x pan-y/.test(TB.TERM_BOARD_CSS), '표 CSS: 가로로 넘치는 표를 밀어 볼 수 있다');
ok(!/catch\(e\)\{\s*\}/.test(CONE.slice(CONE.indexOf('function ctTermBoardHtml'), CONE.indexOf('function twDraw'))), '콘앱 ctTermBoardHtml 안에 조용한 빈 catch 가 없다');
ok(/CT\.err = '자료를 못 받았습니다[^\n]*\n\s*if\(CT\.tb && \(!CT\.tbAt \|\| Date\.now\(\)-CT\.tbAt > 300000\)\) CT\.tb = null;/.test(CONE), '콘앱: 전부 못 받는 사이클에도 오래된 표를 5분 넘게 두지 않는다');
ok(/if\(_infAll === undefined\)\{ if\(!CT\.tbAt \|\| Date\.now\(\)-CT\.tbAt > 300000\) CT\.tb = null; \}/.test(CONE), '콘앱: info 를 못 읽은 사이클은 앞 표를 5분까지만 둔다');
ok(/window\.__CONEV='ConeOne (?:2\.(6[123456789]|70|71|72|73|74|75|76|77|78|79)|3\.\d\d)(-\d\d)?'/.test(CONE) && /APP_VERSION = 'TallyOne (?:4\.(0[3456789]|1[0123456789]|[2345678][0123456789])|5\.\d\d)(-\d\d)?'/.test(U), '버전 ConeOne 2.61~2.65(-NN) · TallyOne 4.03~4.13(-NN)');   // 4.04-01: 버그 수리판은 -NN 이 붙는다
{
  const note = ((U.match(/APP_NOTE = '([^']*)'/) || [])[1] || '').replace(/^\[(수석|관리)\] /, '');   // 5.44: «[관리]» 표지도 뗀다(updateAudience 한 벌)
  ok(/^(?:4\.(0[3456789]|1[0123456789]|[2345678][0123456789])|5\.\d\d)(-\d\d)? (관리앱 활동의 콘앱 누가 썼나에|선적 때 데크에 실을 화물이 없는|새 화면을 미리 써 볼 수|폰을 다시 켰을 때 «항차 불러오는 중»|쓰던 폰이 막히면 DB 출입|설치한 앱에서도 구글 계정 창|회사 컴퓨터를 공용 PC로 승인할|승인받은 폰이 업데이트 뒤|사용 요청을 보낸 폰은 승인되면 15초|사용 요청을 보낸 폰은 승인되면 15초|주인 기기의 콘앱이 같은 폰 검수앱의|주인 기기의 콘앱이 같은 폰 검수앱의|홈 화면 앱에서는 «크롬에서 구글 계정으로|홈 화면 앱에서 구글 계정으로 들어가기가|출입 승인·관리자 지정·회수·퇴사|이제 승인받은 기기만 앱을 쓸 수|앱이 열릴 때 기기마다 DB 출입증을|검수 작업 화면 맨 위 줄의|인원 관리 자격부여란에|양하 가이드가 육상 로우부터|다른 컨을 여러 번|다른 컨을 몇 번 바꿔도|선적 순서 묶음에|양하 리스트 탭 자료 점검 상자에서|양하 주의 박스의 빈 FR 묶음을|미르에게 언제 끝나냐고 물으면|양하에 MFN 이 남으면 미르가 세관리스트를|검수사 개인 비서 솜이의 폰 화면을|빈 FR 묶음은 EDI 에 있는 대표번호를|작업 대상 배에 세관리스트나 XRAY 리스트가 없으면|수석 상황판 맞바꿈 알림에서 MGN 확정|카톡에 수석이 올린 작업 보고로는|호기를 고르지 않은 수석은|사용 요청을 보낼 때 알림을 허락하면|터미널이 내린 목록 밖 컨은|접근이 막힌 화면에서 관리자에게 사용 요청을|맛집 수첩에서 누구나|맛집 수첩을 지역별|치명적 결점 보완|검산이 틀린 컨번호는|선사가 컨번호를 바꾸면|콘앱은 허가된 기기만 열리고|RZOR 선적 LOLO 대수는|수석 상황판도 작업 중인 배에|RZOR 선적은 LOLO 탭|로그인 화면 작업 중인 배에|미르 근거 줄에서 파일 이름을|미르가 못 알아들은 말은|컨번호를 알파벳·세 자리·네 자리로 또렷이|엠티실 엑셀이 규격별 소계|연태 카톡 작업자는|사용 매뉴얼을 앱 사용법|연태 검수사방 카톡에 앞서|연태 검수사방 카톡에|수석 상황판 호기 칸에|카톡 새 글이 없어도|카톡 작업 보고를 보낸 사람이|RZOR 마감텔리가 수석과 같은|여객선 수화물 컨과 벌크 화물을|베이모드에서도 \[속도\] 단추로|컨번호를 부를 때 글자마다 끊어서|컨번호를 열한 자 전체로 적고|일반 선박의 EDI 가 아직 안 왔을 때|수석 상황판\(컴\)에 작업이 없으면|싱글로 «N번 베이 먼저»를 건 동안에는|밝은 화면에서 베이 그림의 시프팅 칸이|실린 컨 둘이 한 칸에 겹쳐 적히면|같은 베이에서 «그래도 넣는다»를 두 번|접안 방향을 앱이 먼저 정해서|선적도 양하처럼 순서 조건|배 전체 리스트를 올려도 앱이|앱을 다시 켤 때 지금 없는 항차|앱에 확인 안 한 컨이 남아 있으면|신호가 약할 때 작업 보고 창이|선적 순서를 도착항 묶음과|선적 베이뷰에도 베이모드|선적 베이뷰에도 베이모드|미르에게 언제 다시 작업이|미르에게 왜 작업 안 해|미르에게 작업 중단을 시각과 호기를|통계 시간대가 시간 순서로|X-RAY 탭에서 봉인번호가 있으면|선사 시프팅 목록에 있어도|선적 EDI가 오기 전에도 빈 베이를|카톡 방을 수집기가 읽어|리스트에만 있고 화물이 없는 컨을|카톡 물량 예보 첫 줄에 배·항차가 붙어 와도|미르가 지난 항차와 견주기|미르가 현장 질문|관리자로 막힌 자리에서 호기를 누르면|다른 컨을 고르면 큰 확인 단추|작업 보고가 그 조에 등록한|양하에서 다른 컨을 확인해도|야간조를 미리 등록해도|베이매트릭스에 없는 칸|미르가 X-RAY 대수와 일반 물음|터미널 완료를 앱에 못 쓰면|시프팅은 대수만|남이 쓰는 호기를 고르면|작업 시작 화면을 바로잡았습니다|완료 칸 진한 초록|시프팅 예정|로그인 화면 이름 목록|미르에게 다음 조 시각의 교대|미르에게 시각이 붙은 교대|여객선 작업보고|관리자 작업|머스크 리퍼|MFN — 터미널 양하 계획|확정전 플랜|출항 임박 경고가 작업 시작 전|베이모드에서 장 옮기기|호기 공동 담당|선적 PLAN 이 한눈에 들어오게 바뀌었습니다|호기 이동을 말할 때 시각이 지금 조가 아니거나 너무 이르면 미르가 묻고 적지 않습니다|호기가 다른 배로 옮기면 그 호기 검수원을 새 배에 따라 적습니다|미르 작업보고 되묻기 문구와 취소 한 마디 답을 바로잡았습니다|관리앱 접속 기록에 콘앱 선박별 사용 기기 수가 동방과 PCTC로 나뉘고 기존과 신규도 따로 셉니다|관리앱 접속 기록에서 수집기, 클로드, 검수원별로 데이터를 얼마나 받았는지 볼 수 있습니다|미르에게 작업보고를 말하면|매뉴얼과 미르 안내의 예시 이름을|예보를 플랜 별첨처럼|트윈 무게 경보 문구를|자동 가이드가 보류 해제를 묻지 않고|작업을 마친 배를 수석이 없거나 30분 쓰지 않으면 앱이 스스로 완료 저장합니다|사용 매뉴얼에 PLAN 읽는 법 설명서가 붙었습니다|완료는 앱이 스스로 기록합니다|콘앱 아래 줄 오른쪽 끝에 미르 단추가 생겼습니다|수석 상황판 별첨3 규격별과 별첨4 목적지별도 막대 그림이 됐습니다|«미르야» 없이 말하면 작업 검색|메뉴의 화면 고르기에서 세 가지 화면 중 하나를 고릅니다|수석 상황판 별첨이 움직이는 그림으로 바뀌었습니다|베이뷰와 베이모드 위 띠에 미르 단추를 넣었습니다|홈의 나 오늘 대수가 오늘 끝낸 배까지 모두 합쳐집니다|수석 상황판 탭 줄 끝에 미르 칸을 넣었습니다|카고플랜을 공통 이름으로|X-RAY 실번호는 중복과 앞 세 자리가 다른 것만 알려 드립니다|새 판으로 바꿀 때 기다림 없이 바로 열립니다|미르야\? 처럼 물음표를 붙여 불러도 미르가 인사로 답합니다|미르가 스테이지를 플랜과 같은 말로 알아듣습니다|ATPR 같은 선적 엠티는 짝 칸이 비어 남아도|상황판 호기 줄이 갱을 바꾼 뒤에도 터미널 베이를 보고 맞춰집니다|검수 리스트는 세관 규격을 따릅니다|검수 리스트에서 위험물은 일반 컨번호 순서에 들어가고|트윈 완료가 이미 완료된 컨을 덮지 않습니다|검수 리스트 장 나누기에 선사별이 생겼습니다|주간조 야간조 시간을 근무시간표에 맞췄습니다|같은 계열 실 가운데 한두 대만 자릿수가 다르거나 앞자리 0 이 없으면 예상 실오류로 알립니다|미르가 실번호 점검 뒤에 그 컨을 보여 달라고 하면 한 대씩 보여줍니다|신호가 약한 곳에서도 앱이 저장된 화면으로 바로 열립니다|사진 보고에서 카톡 공유 창이 안 열렸을 때 한 번 더 누르면 바로 열립니다|수석 상황판 호기 이름은 지금 로그인한 검수원만 보입니다|검수 리스트의 묶음이 20 20HC 40 40HC 45HC 다섯 단계로 나뉩니다|검수 리스트의 묶음은 수석 마감텔리의 규격 칸을 따릅니다|항차가 다른 덱플랜은 그 쪽 화면에 올리지 않습니다|호기가 터미널 기록과 다르면 완료 때 한 번 묻습니다|선적 화면에 시프팅 추가 단추를|폰에서 시작 화면 뒤가 흰 바탕으로 멈추면|위에 보류한 컨이 얹혀 있으면 그 아래 컨은|리스트에 없는 시프팅 컨을 컨 상세에서 시프팅 표기로|자동 가이드에서도 같은 해치에 데크가 남았으면 홀드를 막고|미르에게 몇 번 베이 정리해줘 하면|베이모드에서 같은 해치의 데크가 남았으면 어느 베이의 홀드든 같이 막고|베이모드의 카드를 작게 줄여 양하확인 단추까지 보이고|베이뷰 작업의 양하에 베이모드가 생겨|로그인 뒤 선박을 고르면 주간조인지 야간조인지 묻습니다|자동 가이드에 트윈부터와 싱글부터 단추가|미르 말투 오타를 고치고 배 코드가 든 질문과|작업 보고에 호기 이동 단추가|미르 몇 시에 끝나는 지금 일하는 호기 수와|베이뷰 작업 화면 위 줄에|폰 알림을 켜 둔 기기는|작업 중단 보고를 한 호기는|미르 대화와 사진 읽기를 오퍼스로|미르가 시간 초과나 과부하로 막히면|미르가 말귀를 번역할 때 형식이 어긋나면|발바닥 같은 생활 말을 컨테이너 바닥 조회로|제출용 검수 리스트는 앱으로 직접 입력한 호기의 컨에만|검수 리스트 제출용이 생겨|근무가 끝난 검수원 이름은 교대 뒤 상황판 호기 칸에서 빠집니다|호기를 쥔 검수원은 입력이 없어도 근무조가 끝날 때까지 쥔 것으로 보입니다|베이뷰에서도 다른 검수원이 쥔 호기는|로그인해 있지만 입력이 없는 작업자는|다른 검수원이 로그아웃 없이 쥔 호기는|로그인해 호기를 지정받은 검수원은|미르가 야드 사정으로 멈춘 것을 알아듣고|관리앱에 접속 기록이 생겨|크레딧이 있는 동안은 제미나이를 쓰지 않고|컴 화면에서 항차 목록의 시각이 잘리지 않고|작업 중인 배도 항차 목록에 시작 예정 시각이|폰 항차 목록 오른쪽 칸을 넓혀|폰 항차 목록에서 종료 예정 시각이|항차 목록 줄마다 시작과 종료 예정|다른 베이에서 계획된 컨이 실렸을 때|다른 자리에 실린 컨의 계획 칸이|카고플랜 인쇄 질문의 셋째 이름|카고플랜 인쇄 질문에 셋째 분|베이뷰 따라가기에서도 데크 양하가 끝난 베이는|XTPG는 18번 베이 홀드를 열면 22번 커버도 함께 열립니다|수석 상황판의 누락과 매칭 수가|작업을 중단했다면 작업 보고 첫 화면에|터미널이 일을 다 마쳤다고 한 호기는|폰 사진을 고를 때 사진을 읽지|선박명이 NIKEN으로 바뀌었|도선 시각과 터미널 배정 작업예정이|홈 카드 누락 칩과 자료 점검 상자|리스트 부족 경고가 MFN|상황판에서 한 시간 넘게 작업이 없는 호기는|배정표에 시프팅이 잡혔는데 컨을 아직 못 찾는 배는|데미지와 실오류 보고에 찍히는 항차가|양하 대수 옆 문구가 리스트와 추가분과 MFN을 나눠 적|터미널이 센 양하 대수 중 양하 리스트에 없는 MFN|앨범에서 고른 사진도 카톡 보고에|수석 리퍼 온도 리스트를|리퍼 온도 사진을 읽을 때 줄이 밀리던 것을|선적 칸이 서로 어긋나도|미르로 호기 검수원을 등록하면|미르로 호기를 바꿔 등록하면|오류가 나도 말없이|느린 망에서도 화면이|미르에게 양하 정확도를 물으면|양하에서 아래 단 컨이 먼저 나오면|선박명에 오타가 있어도 콜사인이 같으면|미르가 일 아닌 이야기도|지난 항차 EDI 자료가 이번 선적 합계에|미르가 어느 화면에서 물어도|미르에게 25번 베이부터 해야 돼 하면|콘앱 실시간 화면에 실시간 수집으로|미르가 화났을 때 강풍대기 같은 사유를|동방에서 갱이 다른 배에 가 있어|양하에서 다른 컨이 그 칸에 내리면|모든 검수원이 처음 로그인할 때 본인 비밀번호|수석 상황판 배 카드에 완료된 베이|자동 가이드에서 23번 베이와|미르가 실오류 있어 하면|미르가 이름을 바르게 부르고|미르가 클로드로 답하기 시작합니다|시프팅 대상이 섞인 양하 리스트는|시프팅 대상이 양하 리스트에 섞여도|미르에게 강풍대기라고 알리면|미르가 강풍대기 같은|자료 센터가 생겼습니다|수동 보고에 양하완료|데크만 있는 베이 셀 높이|출력센터에 X-RAY 리스트|카고플랜 머리줄에 작업자 이름|VGM 리스트와 작업 보고서|호기 이름은 지금 조 근무자만|로그인하면 바로 관리자라서|보조기능에 설치 QR|실사 미르가|터미널 본선 현황|RZOR 카고플랜|RZOR X-RAY 선내위치|RZOR 선내위치|RZOR 선적 덱플랜|마감적용에서 폰으로|항차 목록|미르가 작업은|미르가 작업 중 앱 입력이|PORT-MIS 를 수집기가|선적 리스트에 공컨 개정판이|해치커버 장수|실시간 수집 스위치를 켜면|선적 베이플랜 칸에서 수정을|다른 컨이 오면 후보에 실번호가|실시간 수집 스위치를 만들었습니다|작업 선박 자료만|폰 선박 선택 화면|트윈 무게를 총중량으로|양하 순서를 호기별로|해치커버 보고 직전|수석 화면에 아침 6시30분|수석 소유자 메뉴에 마감적용|수석 소유자 메뉴에 마감적용이|화면을 밝게 해도|미르가 어제 그제|콘앱 미르에게 24번 홀드 콘|시프팅 근거|출력 센터 카고플랜이 콘앱처럼|미르가 «파손됐고|리퍼 몇 대는 풀 리퍼만|리퍼 수는 풀 리퍼만|45피트 공컨 규격|베이사전에 없는 배|엠티 실 작업 현황의 규격 글자|시프팅은 양하 리스트와 분리|지난 날 완료 기록|콘앱 미르도 질문에 다른 배|양하 대수는 세관 목록이|마감적용에 RZOR|주의 박스가 EDI|양하 데이터 검증이|출력 센터 탭의|베이뷰 따라가기가|작업 시작 탭의 조회창이|글자를 크게|선적 자동 가이드가 이미 다른 컨이|수석 상황판을|홈 화면을|규격이 자료마다|트윈 카드에서|작업 카드를|미르가 호기별|순서가 세 번 연속|선적 시작 때|선적 자동 가이드에서|주의 박스의 «예상 실오류»는|내가 보낸 작업 보고를|같은 호기에서 양하와 선적을 바꿀 때|선사 지시로 본선에 남는 컨|실번호가 자료마다 다르면|작업 화면이|오픈탑|수석이 미르에게 RZOR 학습 현황을|본선 잔류 지시 컨이 선적 EDI 에 다른 자리로 실려 오면|터미널이 한 묶음으로 세는 빈 FR 묶음|터미널이 보낸 빈 FR 묶음 목록 서류|오픈탑 컨은 20OT와 40OT 한 가지로 보이고|작업자 선택 화면에서 같은 시작이면 먼저 끝나는 배가 위로|X-RAY 탭 맨 위에 내 몫과 파트너 몫 두 단계 카드|미르 실번호 점검은|선적 EDI 를 기다리는 배가 그 밖의 배로|미르가 실번호 문제를 알린 뒤)/.test(note) && !/[\/']/.test(note) && (note.match(/[.]/g) || []).length <= 3, 'APP_NOTE 는 4.03~4.12 · 작은따옴표와 슬래시가 없다 · 짧은 문장', note);
}
ok(/터미널 본선 현황/.test(rd('src/data/helpDataChief.js')) && /터미널 본선 현황/.test(rd('src/data/helpData.js')) && /터미널 본선 현황/.test(rd('src/data/featureIndex.js')), '매뉴얼(수석·검수원)과 기능 색인이 이 화면을 말한다');
ok(/export function termProgressOf/.test(rd('src/nlSearch.js')) && !/termBoard/.test(rd('src/nlSearch.js')), '미르 «언제 끝나» 계산(termProgressOf)은 건드리지 않았다');

console.log(fail ? `\n✗ ${fail}건 실패` : '\n✓ 4.03 터미널 본선 현황 연막검사 전부 통과');
process.exit(fail ? 1 : 0);
