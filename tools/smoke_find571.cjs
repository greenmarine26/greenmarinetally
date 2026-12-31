// 5.73 «돌아오기와 찾기» 연막 — 화면 고르기 한 벌 · 마지막 자리 · 이어 열지 않는 경우 여섯 · 찾은 결과 넷 · «알릴 것» 한 줄 · 지금 화면은 그대로.
//   검수사 2026-12-25 «화면 선택에 4개를 다 넣고 선택하게 하면?». 단독 — TZ=Asia/Seoul node tools/smoke_find571.cjs <저장소>
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
process.env.TZ = 'Asia/Seoul';
const ROOT = path.resolve(process.argv[2] || process.cwd());
const esb = require(path.join(ROOT, 'node_modules/esbuild'));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'find571_'));
let n = 0, bad = 0;
const ok = (name, cond, detail = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${detail ? ' — ' + detail : ''}`); } };
const mem = () => { const m = new Map(); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
global.localStorage = mem(); global.sessionStorage = mem();
const events = [];
global.window = { dispatchEvent: (e) => events.push(e.type), addEventListener() {}, removeEventListener() {} };
const load = (rel, tag = '') => {
  const out = path.join(TMP, rel.replace(/\W/g, '_') + tag + '.cjs');   // tag — 모듈을 따로 한 벌(공용 표식을 외운 것이 다음 시험에 남지 않게)
  esb.buildSync({ entryPoints: [path.join(ROOT, rel)], bundle: true, platform: 'node', format: 'cjs', outfile: out, logLevel: 'error' });
  return require(out);
};
const read = (rel) => require('./face_src.cjs').faceSrc(path.join(ROOT, rel), { neu: true });

console.log('■ 5.73 돌아오기와 찾기');
const S = load('src/screenPick.js');
ok('화면 표에 home · find 가 있다', ['home', 'find'].every((x) => S.SCREENS.some((s) => s.name === x)));
ok('기본은 모두 지금 화면', S.SCREENS.every((s) => !S.isScreenOn(s.name)));
ok('5.59 홈 칸 이름을 그대로 쓴다(t1_newHome)', S.SCREENS.find((s) => s.name === 'home').key === 't1_newHome');
localStorage.setItem('t1_newHome', '1');
ok('이미 켠 폰은 그대로 켜져 있다', S.isScreenOn('home') && !S.isScreenOn('find'));
S.setScreenOn('home', false);
ok('끄면 칸을 지운다', !localStorage.m.has('t1_newHome'));
ok('바뀜을 알린다(홈 화면이 듣는 t1-newhome 포함)', events.includes('t1-screen') && events.includes('t1-newhome'));
ok('표에 없는 이름은 늘 꺼짐', !S.setScreenOn('nosuch', true) && !S.isScreenOn('nosuch'));   // 5.73: 'work' 가 표에 들어와 본보기 이름만 바꿈

const L = load('src/lastPlace.js');
const K = (h, m = 0, d = 25) => Date.parse(`2026-12-${String(d).padStart(2, '0')}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00+09:00`);
const place = { name: '김검수', voyageKey: 'STSE_2699E', mode: 'discharge', screen: 'bayview', choice: { mode: 'work', voyageKey: 'STSE_2699E', equip: '1호기', shift: 'night', offShift: false } };
ok('새 화면을 끈 폰에는 아무것도 적지 않고 읽지도 않는다', !L.writeLastPlace(place) && localStorage.m.size === 0 && L.readLastPlace() === null, [...localStorage.m.keys()].join());
S.setScreenOn('find', true);
ok('켠 폰에는 때와 함께 적는다', L.writeLastPlace(place, 1000) && L.readLastPlace().at === 1000);
localStorage.setItem('t1_scr_board', '1');   // 5.77 — 상황판 새 화면을 같이 켜도 «하던 자리로»는 그대로다
ok('상황판 새 화면을 켜도 마지막 자리를 그대로 적고 읽는다', L.writeLastPlace(place, 1000) && L.readLastPlace().voyageKey === place.voyageKey && L.placeHash(L.readLastPlace()) === L.placeHash(place));
localStorage.removeItem('t1_scr_board');
L.touchLastPlace(5000); L.touchLastPlace(3000);
ok('만진 때는 앞으로만 간다', L.readLastPlace().at === 5000);
L.openLastPlace('김검수');
ok('같은 이름이 들어오면 자리를 둔다', !!L.readLastPlace());
L.openLastPlace('박검수');
ok('다른 이름이 들어오면 앞사람 자리를 지운다', L.readLastPlace() === null);
L.writeLastPlace(place, 1000); L.shutLastPlace();
ok('손 로그아웃 뒤에는 다시 적지 않는다(작별 인사 창 뒤의 배 화면)', !L.writeLastPlace(place, 2000) && !localStorage.m.has('t1_lastPlace'));
L.openLastPlace('김검수');
ok('다시 로그인하면 적는다', L.writeLastPlace(place, 1000));
localStorage.setItem('gmSharedPc', JSON.stringify({ on: 1 }));
const L2 = load('src/lastPlace.js', 'shared');
ok('공용 PC 는 비밀번호를 안 거치면 적지도 읽지도 않는다', !L2.writeLastPlace({ ...place, name: '박검수' }, 2000) && L2.readLastPlace() === null);
localStorage.removeItem('gmSharedPc');
L.clearLastPlace();
ok('지우면 없다', L.readLastPlace() === null);
localStorage.setItem('gm_bayview_last:STSE_2699E:discharge', JSON.stringify({ by: '김검수', bay: 8 }));
ok('베이 칸은 남긴 사람에게만', L.readBayLast('STSE_2699E', 'discharge', '김검수').bay === 8 && L.readBayLast('STSE_2699E', 'discharge', '박검수') === null);
localStorage.removeItem('gm_bayview_last:STSE_2699E:discharge');

ok('조 이름표 — 자정을 넘긴 야간조는 같다', L.shiftSpanKey(K(23, 50, 24)) === L.shiftSpanKey(K(0, 30)) && L.shiftSpanKey(K(0, 30)) === '2026-12-24 night');
ok('조 이름표 — 06:29 야간 · 06:30 주간 · 17:29 주간 · 17:30 야간', L.shiftSpanKey(K(6, 29)) === '2026-12-24 night' && L.shiftSpanKey(K(6, 30)) === '2026-12-25 day' && L.shiftSpanKey(K(17, 29)) === '2026-12-25 day' && L.shiftSpanKey(K(17, 30)) === '2026-12-25 night');
const P = { ...place, at: K(21, 0, 24) };
const base = { on: true, rolesReady: true, voyagesLoaded: true, inspectorsLoaded: true, hasVoyage: () => true, execOnly: false, exempt: false, choice: P.choice, holderOf: () => '' };
const V = (ctx, p = P) => L.resumeVerdict(p, { ...base, now: K(21, 31, 24), ...ctx });
ok('조건이 맞으면 하던 자리로', V({}).kind === 'go');
ok('자정을 넘겨도 같은 야간조면 이어서', V({ now: K(0, 21) }, { ...P, at: K(23, 50, 24) }).kind === 'go');
ok('잇지 않음 1 — 공용 PC 에서 비밀번호를 안 거쳤다', V({ shared: true }).why === 'shared' && V({ shared: true, pwOk: true }).kind === 'go');
ok('잇지 않음 2 — 조가 바뀌었다(조부터 묻는다)', V({ now: K(6, 31) }).kind === 'shift' && V({ now: K(6, 31) }).voyageKey === 'STSE_2699E');
ok('잇지 않음 2b — 다음 날 같은 야간조도 조부터', V({ now: K(21, 31) }).kind === 'shift');
ok('잇지 않음 2c — 주간 17:20 자리를 17:52 에', V({ now: K(17, 52) }, { ...P, at: K(17, 20), choice: { ...P.choice, shift: 'day' } }).kind === 'shift');
ok('잇지 않음 3 — 배가 보관됐다', V({ hasVoyage: () => false }).why === 'stored');
const held = V({ holderOf: () => '이검수' });
ok('잇지 않음 4 — 호기를 남이 쥐었다(배까지만 · 호기 빈 채)', held.kind === 'held' && held.holder === '이검수' && held.equip === '1호기' && held.choice.equip === '');
ok('잇지 않음 5 — 폰이나 이름이 막혔다', V({ blocked: true }).why === 'blocked');
ok('잇지 않음 6 — 조회만은 조회만으로 배까지', V({ choice: { mode: 'view' } }, { ...P, choice: { mode: 'view' } }).kind === 'view');
ok('목록·명단·직책이 아직이면 wait', ['rolesReady', 'voyagesLoaded', 'inspectorsLoaded'].every((k) => V({ [k]: false }).kind === 'wait'));
const yt = { ...P, voyageKey: 'OBWH_2825E', choice: { mode: 'work', voyageKey: 'OBWH_2825E', equip: '1호기', shift: '' } };
ok('주야 없는 배는 12시간까지', V({ now: K(21, 31, 24), choice: yt.choice }, yt).kind === 'go' && V({ now: K(10, 0, 26), choice: yt.choice }, yt).why === 'old');
ok('조를 묻지 않는 사람도 같은 조 안에서는 잇는다', V({ exempt: true, now: K(23, 0, 24) }).kind === 'go');
ok('새 화면을 껐으면 단추 없음', V({ on: false }).why === 'off');
ok('마지막 확인 글은 시:분', L.seenText(new Date(2026, 11, 25, 21, 14).getTime(), new Date(2026, 11, 25, 23, 0).getTime()) === '21:14');

const F = load('src/find2/findCore.js');
ok('베이 짧은 이름 7 · (8)9', F.bayShort(['BAY 07', 'BAY (08)09']) === '7 · (8)9', F.bayShort(['BAY 07', 'BAY (08)09']));
ok('자리 있으면 «작업 이어서 베이 …»', F.startButtonOf({ hasData: true, last: { bay: 8, tier: 'deck', label: '7 · (8)9' } }).text === '작업 이어서 베이 7 · (8)9 데크');
ok('자리 없으면 «작업 시작 — 예상 …»', F.startButtonOf({ hasData: true, eta: '5시간 20분' }).text === '작업 시작 — 예상 5시간 20분');
ok('자료 없으면 «자료를 기다립니다»', F.startButtonOf({ hasData: false, eta: '1시간' }).text === '자료를 기다립니다');
ok('전량 캔슬이면 단추를 뺀다', F.startButtonOf({ cancelled: true, hasData: true }).kind === 'none');
const c = (cn) => ({ cn, l4: cn.slice(-4) });
const done = new Set(['BBBU0005851']);
const shape = (q, hits, other = 0) => F.resultShapeOf({ q, hits, isDone: (x) => done.has(x.cn), otherHits: other });
ok('숫자 네 자리는 끝이 같은 컨만(가운데만 맞은 컨은 뺀다)', F.findHitsOf([{ cn: 'HPCU2814085' }, { cn: 'CAAU4838140' }, { cn: 'ABCU0000001' }], '8140').map((c) => c.cn).join() === 'CAAU4838140');
ok('결과 1 — 한 대', shape('5850', [c('AAAU0005850')]) === 'one');
ok('결과 2 — 이미 완료', shape('5851', [c('BBBU0005851')]) === 'done');
ok('결과 3 — 여러 대', shape('585', [c('AAAU0005850'), c('BBBU0005851')]) === 'many');
ok('결과 4 — 없는 번호', shape('9999', []) === 'none');
ok('치는 중(두 자 미만·없는 세 자리)은 말하지 않는다', shape('9', []) === 'idle' && shape('999', []) === 'idle');
ok('다른 모드에만 있으면 other', shape('7777', [], 1) === 'other');
const N = load('src/find2/noticeCore.js');
const no = (x) => N.noticesOf({ hasData: true, ...x });
const rf = { total: 60, nNoBase: 0, nUnverified: 54, nGaps: 0 };
const a1 = no({ rf, alerts: [{ code: 'seal_kind', count: 73, level: 'info', msg: '씰 모양' }] });
ok('«알릴 것 2 · 리퍼 온도 54대, 씰 모양 73건»', a1.line === '알릴 것 2 · 리퍼 온도 54대, 씰 모양 73건' && a1.tone === 'count', a1.line);
const a2 = no({ depart: { parts: ['미완 30대'], line: '출항 1시간 12분 전 — 미완 30대' }, keySuspectN: 1, summary: { dupPos: [1] } });
ok('빨강 셋이 앞에 · 외 1', a2.n === 3 && a2.tone === 'red' && a2.line.startsWith('알릴 것 3 · 출항 1시간 12분 전') && a2.line.endsWith(' 외 1'), a2.line);
ok('아무것도 없으면 «알릴 것 없음»', no({}).line === '알릴 것 없음' && no({}).n === 0);
ok('참고만 있으면 «참고 1»', no({ termFix: { n: 2 } }).line === '알릴 것 없음 · 참고 1');
ok('자료 오기 전 예보', N.noticesOf({ hasData: false, forecastN: 143 }).line === '자료를 기다립니다 · 예보 143대');
ok('전량 캔슬이면 리퍼·출항은 안 선다', N.noticesOf({ cancelled: true, rf, depart: { parts: [], line: 'x' } }).line === '' );
ok('전량 캔슬이어도 터미널 보류는 센다', N.noticesOf({ cancelled: true, liveHold: { n: 2 } }).line === '알릴 것 1 · 터미널 완료 보류 2대');
ok('리퍼 검수 안 하는 배는 온도를 안 센다', no({ rfSkip: true, rf: { total: 4, nNoBase: 4, nUnverified: 0 }, alerts: [] }).n === 0);
ok('같은 일 두 번 안 셈 — 키자리 · 리퍼 온도 · 자료 어긋남', no({ keySuspectN: 1, alerts: [{ code: 'key_suspect', count: 1 }] }).n === 1
  && no({ rf, alerts: [{ code: 'reefer_no_temp', count: 54 }] }).n === 1
  && no({ valid: { missing: 3, extra: 0, listOnly: 0, planOnly: 0 }, alerts: [{ code: 'list_short', count: 3 }] }).n === 1);
ok('진단을 닫아도 키자리 빨강은 남는다', no({ keySuspectN: 1, alerts: [] }).tone === 'red');
ok('«정상 설명» 진단은 건수에 안 넣는다', no({ alerts: [{ code: 'bundle_member', count: 3 }] }).n === 0 && no({ alerts: [{ code: 'bundle_member', count: 3 }] }).refs.length === 1);
ok('빈 FR 묶음은 빨강이 아니다', no({ summary: { frBundles: [1, 2] } }).tone === 'none');
ok('판에 참고만 있어도 누를 수 있다', no({ termFix: { n: 1 } }).canOpen === true);

console.log('■ 배선');
ok('newHomeSwitch 는 화면 고르기 한 벌을 부른다', /from '\.\.\/screenPick\.js'/.test(read('src/home/newHomeSwitch.js')) && !/localStorage/.test(read('src/home/newHomeSwitch.js')));
ok('설정 «화면»은 표를 돈다 · «지금 화면 / 새 화면»', /SCREENS\.map/.test(read('src/components/DisplaySettingsModal.jsx')) && /'지금 화면'/.test(read('src/components/DisplaySettingsModal.jsx')));
const app = read('src/App.jsx'), lp = read('src/pages/LoginPage.jsx'), vp = read('src/pages/VoyagePage.jsx'), bv = read('src/components/BayViewWork.jsx');
ok('[그림에서 보기]는 베이 번호로 장을 찾는다(미르 신호의 «장 차례 = 베이 번호» 길을 타지 않는다)', /window\.__findGoBay = parseInt\(c\.bay, 10\)/.test(require('./face_src.cjs').faceSrc(path.join(ROOT, 'src/pages/VoyagePage.jsx'), { neu: true })) && /window\.__findGoBay[\s\S]{0,400}pages\.findIndex/.test(fs.readFileSync(path.join(ROOT, 'src/components/BayPlan.jsx'), 'utf8')));
ok('초록 단추도 같은 문(handlePick)을 지난다 — onSelect 를 바로 부르지 않는다', /pickBack\(place\.name, 'go'\)/.test(lp) && /nextWantRef\.current = want; handlePick\(name\);/.test(lp) && !/onClick=\{\(\) => onSelect\(place/.test(lp));
ok('업데이트 재개도 handleSelectInspector(name) 한 문', /handleSelectInspector\(name\); return;/.test(app) && /choiceForResume\(lp\)/.test(app));
ok('손 로그아웃은 shutLastPlace · 자동 로그아웃은 때만 새로', /shutLastPlace\(inspector\)/.test(app) && /touchLastPlace\(lastInputRef\.current\)/.test(app));
ok('남이 쥔 호기는 넘겨준 표시(gone)로 비운다', /spot\.heldBy\) \{ setEquipNumber\('', \{ voyageKey: ch\.voyageKey, by: name, gone: true \}\)/.test(app));
ok('이어서 열 때 인사 창 없음 · 다시 고르기 길로 안 샌다', /lastGreetingDay !== today && !spot/.test(app) && /!\(opts && opts\.resume\) && rechoiceRef/.test(app));
ok('베이 칸은 켠 폰·(공용이면 비밀번호를 거친 사람)·by 와 함께', /!spotUsable\(inspector\)\) return;/.test(bv) && /by: inspector/.test(bv));
//  2단 가름 — 옛 그림(src/old)과 새 그림(src/new)이 따로다. 문패가 findUi 로 하나만 세운다.
const vold = fs.readFileSync.real(path.join(ROOT, 'src/old/VoyageOld.jsx'), 'utf8'), vnew = fs.readFileSync.real(path.join(ROOT, 'src/new/VoyageNew.jsx'), 'utf8'), vgate = fs.readFileSync.real(path.join(ROOT, 'src/pages/VoyagePage.jsx'), 'utf8');
ok('새 화면의 «알릴 것»은 noticesOf 한 벌', /noticesOf\(/.test(vp) && !/noticeLineOf|sortNotices/.test(vp));
ok('지금 화면 상자 차례는 옛 그림 한 곳 — 새 화면이면 옛 그림을 세우지 않는다', (vold.match(/\{\(<>\s*\{boxLiveHold\}/g) || []).length === 1 && /const Top = findUi \? \(VoyageNew \|\| VoyageOld\) : \(VoyageOld \|\| VoyageNew\);/.test(vgate));

console.log('■ 시험장 둘째에서 고친 것 · 나61 · 나102');
const vpick = (vp.match(/const pickSide = \(m\) => \{[\s\S]*?\n  \};/) || [''])[0];
ok('나61 — 양하·선적 칸은 pickSide 를 지난다', /pickSide\('discharge'\)/.test(vp) && /pickSide\('loading'\)/.test(vp));
ok('나61 — 새 화면·자료 대기·그쪽 예보가 있을 때만 «알릴 것» 판을 연다', /setMode\(m\);/.test(vpick) && /!findUi \|\| tab === 'list' \|\| \(isWide && tab === 'find'\) \|\| \(m === 'loading' \? hasLoa : hasDis\)/.test(vpick)
  && /\(f\.mode \|\| 'loading'\) === m/.test(vpick) && /forecastLegendOf\(voyage, m\)\)\) setNoticeOpen\(true\)/.test(vpick));
ok('나102 — 맞교환 줄은 새 화면에서만 붙박이(지금 화면의 class 는 그대로)', /border-violet-300\$\{pin \? ' sticky top-\[calc\(var\(--hdr-h,52px\)_\+_var\(--bc-h,0px\)\)\] z-30 shadow-lg' : ''\}/.test(vp) && /data-swap-undo=\{pin \? '1' : undefined\}/.test(vp) && /<BayTab key="bay" v=\{v\} pin=\{findUi\} \/>/.test(vgate));
ok('나102 — 맞교환·되돌리기 저장은 지금 함수 그대로', /fbAddSwapFix\(voyageKey, a\.cn, c2\.cn, inspector\)/.test(vp) && /fbRemoveSwapFix\(voyageKey, lastSwapFix\.id\)/.test(vp));
ok('새 화면의 그림 도구줄은 없는 독만큼 내려앉지 않는다', /style=\{pin \? \{ '--dock-h': lastSwapFix \? '76px' : '0px' \} : undefined\}/.test(vp));
ok('새 화면의 LOLO 배는 [찾기] 장부터(자동 전환 없음)', /isLoloShip && !findUi && !loloAutoSwitched\.current/.test(vp));
const hs = app.slice(app.indexOf('const handleSelectInspector'), app.indexOf('await fbSetInspector(name)'));
ok('이어 열 자리는 이름을 세울 때 함께 준다 — 새 판 재로그인은 주소가 이미 배 화면이라 서버 마킹 뒤면 늦다', /setResumeSpot\(spot \? \{ \.\.\.spot, seq: Date\.now\(\), band: true \} : null\);\s*\n[\s\S]{0,200}setInspector\(name\);/.test(hs));

ok('«알릴 것» 에 센 자료 대조는 컨 자료가 없어도 판에 상자가 있다(선적 예정만 온 배)', /containers\.length \|\| \(mode === 'loading' && voyage\?\.catosPlan\?\.load\)/.test(vp));

console.log('■ 돌려보냄 1 — 화면 코드를 잘라 실제로 돌린다');
//  화면 안의 함수·조각을 소스에서 잘라 가짜 이웃(scope)과 함께 돌린다 — 글 대조가 아니라 하는 일을 본다. 이웃에 없는 이름은 «참» 을 돌려주는 빈 함수다.
const lps = read('src/pages/LoginPage.jsx'), aps = read('src/App.jsx'), vps = read('src/pages/VoyagePage.jsx'), bvs = read('src/components/BayViewWork.jsx'), fhs = read('src/find2/FindHome.jsx'), dps = read('src/components/DiagnosticsPanel.jsx'), rcs = read('src/resumeChoice.js');
const cut = (src, from, to) => { const i = src.indexOf(from); if (i < 0) return ''; const j = src.indexOf(to, i + from.length); return j < 0 ? '' : src.slice(i, j + to.length); };
const h = (type, props, ...kids) => ({ type, props: props || {}, kids });
const run = (code, ret, scope = {}) => {
  const js = esb.transformSync(`async function __w(){}\n${code}\n;__ret = (${ret});`, { loader: 'jsx', jsxFactory: 'h', jsxFragment: '"F"' }).code;
  const box = { h, __ret: undefined, ...scope };
  const px = new Proxy(box, { has: (t, k) => k in t || !(k in globalThis), get: (t, k) => (k === Symbol.unscopables ? undefined : k in t ? t[k] : () => true) });
  new Function('__s', `with (__s) { ${js} }`)(px);
  return box.__ret;
};
const walk = (node, out = []) => { if (Array.isArray(node)) node.forEach((x) => walk(x, out)); else if (node && typeof node === 'object') { out.push(node); walk(node.kids, out); } else if (typeof node === 'string') out.push(node); return out; };
const waits = [];
const safe = (name, fn) => { const fin = (r) => ok(name, r === true, r === true ? '' : JSON.stringify(r)); const err = (e) => ok(name, false, String(e.message).slice(0, 160)); try { const r = fn(); if (r && typeof r.then === 'function') waits.push(r.then(fin, err)); else fin(r); } catch (e) { err(e); } };

//  ① 끝 네 자리
const cars = [{ cn: 'SITU2765850', l4: '5850' }, { cn: 'TEMU5850123', l4: '0123' }, { cn: 'BEAU2698069', l4: '8069' }, { cn: 'ABCU8069777', l4: '9777' }];
safe('끝 네 자리 — 5850 은 SITU2765850 한 대(가운데만 맞는 컨은 안 낸다)', () => { const r = F.findHitsOf(cars, '5850').map((c) => c.cn); return r.join() === 'SITU2765850' || r; });
safe('끝 네 자리 — 반대 모드에만 있으면 «가서 보기», 가운데만 맞으면 «없습니다»', () => {
  const sh = (q, other) => F.resultShapeOf({ q, hits: F.findHitsOf([{ cn: 'TEMU5850123' }], q), otherHits: F.findOtherOf(other, q) });
  return (sh('5850', ['SITU2765850']) === 'other' && sh('5850', ['ABCU5850111']) === 'none') || [sh('5850', ['SITU2765850']), sh('5850', ['ABCU5850111'])];
});
safe('번호 맞추기 — 전체 번호 · 다섯 자리 이상 · 글은 지금대로', () => (F.findHitsOf(cars, 'SITU2765850').length === 1 && F.findHitsOf(cars, '58501').length === 1 && F.findHitsOf(cars, 'BEAU').length === 1
  && F.findHitsOf(cars, '8069').map((c) => c.cn).join() === 'BEAU2698069' && F.findHitsOf(cars, '850').length === 2) || 'x');
safe('새 찾기 장은 반대 모드도 같은 잣대(findOtherOf)', () => /otherHits: findOtherOf\(otherCns, q\)/.test(vps));

//  ② 조회만을 작업자로 · 날짜 · 12시간
const choiceFn = (mem, extra = {}) => run(cut(rcs, 'export function choiceForResume', '\n}\n').replace('export ', ''), 'choiceForResume', {
  isExecOnly: () => false, isAdminUser: () => false, isShiftExempt: () => false, isNoShiftShip: () => false, shiftAt: () => 'day', serverNow: () => 0,
  readWorkChoice: () => mem, reshiftChoice: (x) => x, equipPickOf: () => '', laterEquip: (a, b) => a || b, ...extra });
const last = (mode) => ({ name: '김검수', voyageKey: 'A_1', at: 1, choice: { mode, voyageKey: 'A_1', equip: '1호기', shift: 'day' } });
safe('조회만을 작업자로 안 올림 — 오늘 «조회만» 을 골랐으면 배가 달라도 조회만', () => { const c = choiceFn({ name: '김검수', mode: 'view' })(last('work'), 0); return (c.mode === 'view' && !c.equip) || c; });
safe('조회만을 작업자로 안 올림 — 마지막 자리가 조회만이면 오늘 기억이 없어도 조회만', () => choiceFn(null)(last('view'), 0).mode === 'view');
safe('임원진 조회만 — 마지막 자리가 작업이어도 조회만', () => { const c = choiceFn({ mode: 'work', voyageKey: 'A_1' }, { isExecOnly: () => true })(last('work'), 0); return c.mode === 'view' || c; });
safe('주야 없는 배 일반 검수원 — 12시간 안만', () => { const a = V({ now: K(8, 10), choice: yt.choice }, { ...yt, at: K(20, 11, 24) }).kind, b = V({ now: K(8, 12), choice: yt.choice }, { ...yt, at: K(20, 11, 24) }).why; return (a === 'go' && b === 'old') || [a, b]; });
//  12-31 검수사 «교대하고 집에서도 이화면이 보입니다» — 수석·관리자도 날짜가 아니라 조를 본다. 자정을 넘긴 같은 야간은 잇고(종전 «날짜가 바뀌면 안 잇는다» 와 반대), 조가 바뀌면 같은 날이어도 안 잇는다.
safe('수석·관리자 — 자정을 넘겨도 같은 야간이면 잇고, 조가 바뀌면 안 잇는다', () => { const p = { ...P, at: K(23, 50, 24) }; const a = V({ exempt: true, now: K(0, 10) }, p).kind, b = V({ exempt: true, now: K(6, 31) }, p).why; return (a === 'go' && b === 'span') || [a, b]; });
safe('차단 판정 — 막힌 사람에게는 이어 열기가 없다', () => {
  const judge = (off) => run(cut(lps, 'const judgeRef = React.useRef(null);', '\n  };'), 'judgeRef.current()', {
    React: { useRef: () => ({}) }, place: { ...P, at: K(21, 0, 24) }, findOn: true, isSharedPc: () => false, serverNow: () => K(21, 31, 24), isStaffOff: () => off, isOwnerName: () => false, deletedStaff: {},
    staffRolesReady: () => true, voyagesLoaded: true, inspectors: { a: 1 }, voyages: { STSE_2699E: {} }, isExecOnly: () => false, isAdminUser: () => false, isShiftExempt: () => false,
    choiceForResume: () => P.choice, blockingHolderOf: () => '', resumeVerdict: L.resumeVerdict });
  return (judge(false).kind === 'go' && judge(true).why === 'blocked') || [judge(false), judge(true)];
});
safe('비밀번호 건너뜀 — 초록 단추도 잠긴 이름이면 비밀번호 창으로', () => {
  const calls = [];
  const fn = run(cut(lps, "const nextWantRef = React.useRef('');", "setGateMode('verify');                                             // 그 외 기기 → 비밀번호\n  };"), 'pickBack', {
    React: { useRef: (v) => ({ current: v }) }, wantRef: {}, guardLoaded: true, guard: {}, isSharedPc: () => false, onSharedRepick: null, isStaffOff: () => false, isOwnerName: () => false,
    isLockedName: () => true, hasSessionPassFor: () => false, isGeneralLockName: () => false, isTrustedDeviceFor: () => false, needsPasswordSetup: () => false, OWNER_NAME: 'x',
    commitSelect: () => calls.push('open'), onSelect: () => calls.push('open'), setGateName: () => {}, setGateMode: (m) => calls.push(m) });
  fn('장수석', 'go');
  return calls.join() === 'verify' || calls;
});
const commit = (who) => {
  const calls = [];
  run(cut(lps, 'const commitSelect = (name, opts) => {', '\n  };'), 'commitSelect', { setSharedSpot: () => {}, setPlaceWho: () => {}, rememberMe: () => {}, readWorkChoice: () => ({ mode: 'work' }), wantRef: { current: '' }, findOn: false, isSharedPc: () => false, place: null,
    isExecOnly: () => who === 'exec', isAdminUser: () => false, reshiftChoice: (x) => x, onSelect: (n2, c) => calls.push(c.mode), openChoice: () => calls.push('ask') })('a');
  return calls.join();
};
safe('임원진 조회만 — 어제 작업 기억이 있어도 로그인은 조회만', () => (commit('exec') === 'view' && commit('') === 'work') || [commit('exec'), commit('')]);
safe('단추 둘째 줄에 역할·호기(조회만이면 «조회만»)', () => {
  const code = `${cut(lps, 'const roleText = ', ';\n')}\n${cut(lps, 'const backRole = ', ';\n')}`;
  const role = (c) => run(code, 'backRole', { showBack: true, backReg: null, back: { choice: c } });
  return (role({ mode: 'view' }) === '조회만' && role({ mode: 'work', equip: '1호기' }) === '작업자 · 1호기' && /\[place\.name, backRole, backSub\]/.test(lps)) || 'x';
});
safe('헤더 [변경]으로 다시 고르면 마지막 자리의 역할도 바뀐다', () => {
  let wrote = null;
  run(`function f() { ${cut(aps, 'const lastAt = readLastPlace();', '\n')}\n${cut(aps, 'if (lastAt && lastAt.name === name)', '\n')} }\nf();`, '0', { name: '김검수', ch: { mode: 'view' }, readLastPlace: () => last('work'), writeLastPlace: (p) => { wrote = p; } });
  return (wrote && wrote.choice.mode === 'view' && wrote.voyageKey === 'A_1') || wrote;
});

//  ③ ④
const tabFx = (findUi, tab) => { let out = tab; run(cut(vps, 'useEffect(() => { setTab((t) => (findUi', ', [findUi]);'), '0', { findUi, useEffect: (f) => f(), setTab: (u) => { out = typeof u === 'function' ? u(out) : u; } }); return out; };
safe('새 화면을 끄면 새 화면에만 있는 탭(찾기·더보기·엠티실)은 목록으로', () => { const r = ['find', 'more', 'eseal', 'bay'].map((t) => tabFx(false, t)); return r.join() === 'list,list,list,bay' || r; });
safe('끈 채 로그인해도 손 로그아웃 잠금이 풀린다(켜면 바로 적는다)', () => {
  delete require.cache[path.join(TMP, 'src_lastPlace_js.cjs')];
  const L = load('src/lastPlace.js');   // 새 벌 — 위에서 «공용 PC» 를 겪은 벌은 그 기억이 남는다
  S.setScreenOn('find', true); L.shutLastPlace(); S.setScreenOn('find', false);
  const line = (aps.match(/\n {4}[^\n]*openLastPlace\(name\);[^\n]*/) || [''])[0];
  run(line, '0', { name: '김검수', isScreenOn: S.isScreenOn, openLastPlace: L.openLastPlace });
  const quiet = !localStorage.m.has('t1_lastPlace');
  S.setScreenOn('find', true); const w = L.writeLastPlace(place, 10); L.clearLastPlace();
  return (quiet && w) || [quiet, w];
});

//  ⑤ 확인 단추
safe('확인 단추 — 저장을 부르고, 연달아 두 번 눌러도 한 번만', () => {
  let n2 = 0, now = 5000; const locked = (busy, at, t = now) => !!busy || (Number(at) > 0 && t - at < 800);
  const code = cut(fhs, 'const tapAt = new Map();', '\n}\nfunction Actions') ? cut(fhs, 'const tapAt = new Map();', '\n  );\n}\n') : cut(fhs, 'function Actions(', '\n  );\n}\n');
  const A = run(code, 'Actions', { confirmTapLocked: locked, Date: { now: () => now } });
  const btn = () => walk(A({ c: { cn: 'X' }, mode: 'discharge', done: false, complete: () => { n2 += 1; } })).find((x) => x.type === 'button' && x.props['data-find-confirm']);
  btn().props.onClick({}); btn().props.onClick({});
  const first = n2;
  return new Promise((res) => setTimeout(() => { btn().props.onClick({}); const soon = n2; now += 900; btn().props.onClick({}); res((first === 1 && soon === 1 && n2 === 2) || [first, soon, n2]); }, 5));
});

//  ⑥~⑩ 배 화면
const boxes = Object.fromEntries(['boxDepart', 'boxDiag', 'boxLiveHold', 'boxCkBad', 'boxMade', 'boxCancelSusp', 'boxTermFix', 'boxKakao', 'boxPrePlan', 'boxReefer', 'boxSummary'].map((k) => [k, k]));
safe('«알릴 것» 판에 보류·출항 상자를 비롯한 상자가 다 있다', () => {
  const t = walk(run(cut(vps, 'const noticeSheet = () => (', '\n  );'), 'noticeSheet()', { ...boxes, findValid: null, wideFind: false, boxValid: 'boxValid', mode: 'discharge', voyage: {}, Sheet: 'Sheet', KeySuspectLine: 'K', ValidationBox: 'VB', setNoticeOpen: () => {} }));
  const miss = ['boxDepart', 'boxDiag', 'boxLiveHold', 'boxCkBad', 'boxMade', 'boxCancelSusp', 'boxReefer', 'boxSummary', 'boxValid'].filter((k) => !t.includes(k));
  return !miss.length || miss;
});
safe('끈 화면에 상자 열 개가 다 있다', () => {
  const code = cut(vold, '{(<>\n      {boxLiveHold}', '</>)}').slice(1, -1);
  const t = walk(run(`const x = ${code};`, 'x', { ...boxes, findUi: false }));
  const miss = ['boxLiveHold', 'boxCkBad', 'boxMade', 'boxCancelSusp', 'boxTermFix', 'boxKakao', 'boxPrePlan', 'boxDepart', 'boxReefer', 'boxSummary'].filter((k) => !t.includes(k));
  return !miss.length || miss;
});
const noticeRun = (sum, lh) => run(cut(vps, 'let notice = null, findValid = null;', "catch (e) { console.warn('[5.73] 알릴 것 셈 실패', e); }\n  }"), 'notice', {
  findUi: true, voyage: {}, voyageKey: 'A_1', mode: 'discharge', voyageSummaryOf: () => sum, shiftSplitOf: () => null, liveHoldOf: () => lh, keySuspectsOf: () => null, recMap: {}, containers: [], compMap: {},
  planCompareOf: () => null, sec: {}, ckBadOf: () => null, madeOnlyLeftOf: () => null, cancelSuspOf: () => null, termFixOf: () => null, rfSummary: { total: 0 }, rfSkipShip: false, diagAlerts: [],
  esealInfo: null, departInfo: null, _sideCanc: false, forecastLegendOf: () => null, noticesOf: N.noticesOf, diagListRowCount: () => 1 });
safe('터미널 완료 보류를 센다', () => { const r = noticeRun(null, { n: 2, cns: [] }); return /터미널 완료 보류 2대/.test(r.line) || r.line; });
safe('한 칸에 두 대는 빨강', () => { const r = noticeRun({ dupPos: [1] }, null); return (r.tone === 'red' && /한 칸에 두 대 1곳/.test(r.line)) || [r.tone, r.line]; });
safe('순서 적기의 스위치 — 끈 폰·비밀번호를 안 거친 공용 PC 에는 넘기지 않는다', () => {
  const memo = (on, shared) => run(cut(bvs, 'const orderOn = ', '}), [orderOn, voyageKey, mode, inspector]);'), 'orderMemo', { spotUsable: () => on && !shared, viewCraneNow: () => null, useMemo: (f) => f(), back: null, readBaySpot: () => null, writeBaySpot: () => {}, voyageKey: 'A', mode: 'discharge', inspector: 'a' });
  return (memo(false, false) === null && memo(true, true) === null && !!memo(true, false)) || 'x';
});

//  ⑦ ⑧ ⑨ ⑩
safe('X-RAY 탭에서 선적으로 바꾸면 [찾기]', () => {
  const code = cut(vps, "useEffect(() => { if (findUi && tab === 'xray'", ', [findUi, tab, mode]);');
  const go = (findUi, mode) => { let t = 'xray'; run(code, '0', { findUi, tab: 'xray', mode, useEffect: (f) => f(), setTab: (x) => { t = x; } }); return t; };
  return (!!code && go(true, 'loading') === 'find' && go(true, 'discharge') === 'xray' && go(false, 'loading') === 'xray') || 'x';
});
safe('«알릴 것» 판을 여닫아도 같은 진단은 한 번만 읽는다', () => {
  let said = 0; const once = new Map();
  const mount = (key) => run(cut(dps, 'useEffect(() => {', '}, [alerts, autoSpeak]);'), '0', { useEffect: (f) => f(), alerts: [{ code: 'a', count: 1 }], autoSpeak: true, lastAlertSig: { current: '' }, onceKey: key, spokenOnce: once, buildVoiceMessage: () => '말', speak: () => { said += 1; }, setTimeout: (f) => f(), clearTimeout: () => {} });
  mount('A|d'); mount('A|d'); const a = said; mount(''); mount('');
  return (a === 1 && said === 3 && /onceKey=\{findUi \?/.test(vps)) || [a, said];
});
safe('출항 빨강이면 다른 알림이 있어도 줄은 마감 점검, «▾»(44px)는 판', () => {
  const calls = [];
  run(cut(vps, 'const openNotice = () => {', '\n  };'), 'openNotice', { notice: { n: 2, tone: 'red', items: [{ key: 'depart' }, { key: 'x' }], refs: [] }, departInfo: {}, setClosingOpen: () => calls.push('closing'), setNoticeOpen: () => calls.push('sheet') })();
  return (calls.join() === 'closing' && /data-find-notice-more="1"/.test(fhs) && /className="w-11 min-h-\[44px\]/.test(fhs) && /onNoticeMore=\{\(\) => \(wideFind \? toMiddle\([^\n]*?\) : setNoticeOpen\(true\)\)\}/.test(vps)) || calls;
});
safe('새 판 자동 재로그인 — 남이 호기를 쥐었으면 목록이 온 뒤 내려놓는다', () => {
  const code = cut(aps, 'useEffect(() => {\n    if (!holdCheckRef.current', '}, [inspector, workChoice, voyagesLoaded, inspectors, voyages]);');
  const go = (holder, list) => { const log = []; const ref = { current: '김검수' };
    run(code, '0', { useEffect: (f) => f(), holdCheckRef: ref, inspector: '김검수', workChoice: { mode: 'work', voyageKey: 'A_1', equip: '1호기' }, voyagesLoaded: true, inspectors: list, voyages: {}, getEquipNumber: () => '1호기',
      blockingHolderOf: () => holder, serverNow: () => 0, setEquipNumber: (e) => log.push('eq:' + e), window: { dispatchEvent() {} }, CustomEvent: function C() {}, saveWorkChoice: (c) => c, setActiveWorkChoice: () => {}, setWorkChoice: (c) => log.push('choice:' + c.equip),
      setResumeSpot: (u) => { const r = u({ band: true }); log.push('held:' + r.heldBy); }, fbSetInspectorChoice: () => ({ catch() {} }) });
    return [log.join(), ref.current]; };
  const a = go('이검수', { x: 1 }), b = go('', { x: 1 }), c = go('이검수', {});
  return (!!code && a[0] === 'eq:,choice:,held:이검수' && b[0] === '' && c[0] === '' && c[1] === '김검수' && /holdCheckRef\.current = name;/.test(aps)) || [a, b, c];
});

console.log('■ 돌려보냄 2');
const gps = read('src/components/GuidedWorkPanel.jsx');
const tapMake = () => {
  const clock = { now: 100000 };
  const locked = (busy, at) => !!busy || (Number(at) > 0 && clock.now - at < 800);
  const A = run(cut(fhs, 'const tapAt = new Map();', '\n  );\n}\n'), 'Actions', { confirmTapLocked: locked, Date: { now: () => clock.now } });
  const press = (done, complete) => walk(A({ c: { cn: 'X' }, mode: 'discharge', done, complete })).find((x) => x.type === 'button' && x.props['data-find-confirm']).props.onClick({});
  return { clock, press };
};
safe('D1 물음을 연 채 떠남 — 답이 영영 안 와도 다시 누르면 듣는다(취소)', () => { const t = tapMake(); let n2 = 0; const never = () => { n2 += 1; return new Promise(() => {}); }; t.press(true, never); t.clock.now += 900; t.press(true, never); return n2 === 2 || n2; });
safe('D1 통신 끊김 — 저장이 끝나지 않아도 0.8초 뒤에는 다시 눌린다(확인)', () => { const t = tapMake(); let n2 = 0; const never = () => { n2 += 1; return new Promise(() => {}); }; t.press(false, never); t.clock.now += 900; t.press(false, never); return n2 === 2 || n2; });
safe('D1 취소 뒤 바로 다시 확인', () => { const t = tapMake(); const log = []; t.press(true, () => { log.push('cancel'); }); t.clock.now += 100; t.press(false, () => { log.push('do'); }); return log.join() === 'cancel,do' || log; });
safe('D1 0.8초 안 두 번 누름은 한 번만 — 둘째가 [확인 취소]로 바뀐 단추여도', () => { const t = tapMake(); const log = []; t.press(false, () => { log.push('do'); }); t.clock.now += 200; t.press(false, () => { log.push('do'); }); t.press(true, () => { log.push('cancel'); }); return log.join() === 'do' || log; });

const memoWrite = (cur, o) => { let w = null; run(cut(bvs, "if (step !== 'view' || spotBay == null", 'at: Date.now() });').replace(/^/, 'function fx() { ') + ' } fx();', '0', {
  step: 'view', spotBay: 7, spotLabel: '7 · (8)9', spotUsable: () => true, viewCraneNow: () => null, voyageKey: 'A', mode: 'discharge', inspector: '장', follow: false, bayMode: null, live: { tier: 'deck' }, readBaySpot: () => cur, writeBaySpot: (a, b, v) => { w = v; }, ...o }); return w; };
const kept = { by: '장', bay: 7, tier: 'deck', label: '7 · (8)9', stream: 'full', bayFirst: 7 };
safe('D2 순서는 같은 사람·베이·단일 때만 남는다', () => {
  const same = memoWrite(kept), bay = memoWrite(kept, { spotBay: 30, spotLabel: '29 · (30)31' }), who = memoWrite(kept, { inspector: '최' }), tier = memoWrite(kept, { live: { tier: 'hold' } }), mm = memoWrite(kept, { spotBay: 8 });
  return (same.stream === 'full' && same.bayFirst === 7 && !bay.stream && bay.bayFirst == null && !who.stream && !tier.stream && mm.stream === 'full') || [same, bay, who, tier, mm];
});
safe('D2 한 번 되살린 뒤에는 딴 장에서 고른 순서도 적는다', () => {
  const m = run(cut(bvs, 'const orderOn = ', '}), [orderOn, voyageKey, mode, inspector]);'), 'orderMemo', { spotUsable: () => true, viewCraneNow: () => null, useMemo: (f) => f(), useRef: (v) => ({ current: v }), back: { bay: 7, tier: 'deck', stream: 'full' }, readBaySpot: () => null, writeBaySpot: () => {}, voyageKey: 'A', mode: 'discharge', inspector: 'a' });
  const before = !!m.restore; if (m.done) m.done();
  return (before && m.restore === null && /orderMemo\.done\(\)/.test(gps)) || [before, m.restore];
});
safe('D3 칩으로 연 목록에서 뒤로가기는 [찾기]', () => {
  let got = null, tab2 = '';
  const BL = run(cut(vps, 'function BackToFind', '\n}\n'), 'BackToFind', { useBackLayer: (f) => { got = f; } });
  const el = run(`const x = ${cut(vnew, "{!mirPlan && tab === 'list' && <BackToFind", '/>}').slice(1, -1)};`, 'x', { mirPlan: null, tab: 'list', BackToFind: BL, setTab: (t) => { tab2 = t; } });
  el.type(el.props); got();
  return tab2 === 'find' || tab2;
});
safe('D4 새 화면은 맨 위부터(지금 화면은 그대로)', () => {
  const code = cut(vps, 'useEffect(() => { if (findUi) window.scrollTo', ', [voyageKey]);');
  const go = (findUi) => { let n2 = 0; run(code, '0', { findUi, voyageKey: 'A', useEffect: (f) => f(), window: { scrollTo: () => { n2 += 1; } } }); return n2; };
  return (!!code && go(true) === 1 && go(false) === 0) || 'x';
});
safe('D5 전량 캔슬 글은 새 장에서 되풀이하지 않는다', () => !/전량 캔슬<\/div>/.test(fhs) || 'x');
safe('D6 [가나] 안내 글은 여섯 글자 안', () => { const m = fhs.match(/placeholder=\{kb === 'numeric' \? '[^']*' : '([^']*)'\}/); return (!!m && m[1].length <= 6) || (m && m[1]); });
safe('D7 네 자리가 든 칸을 누르면 통째로 잡혀 새 번호로 바뀐다', () => {
  const code = cut(fhs, 'const pickAll = ', '\n  };'); const fn = run(code, 'pickAll', { kb: 'numeric' }); let n2 = 0;
  const hit = (v, f = fn) => f({ target: { value: v, select: () => { n2 += 1; } } });
  hit('5850'); hit('58'); hit('SITU2765850', run(code, 'pickAll', { kb: 'text' }));
  return (n2 === 1 && /onClick=\{pickAll\}/.test(fhs) && /onFocus=\{pickAll\}/.test(fhs)) || n2;
});
safe('D8 새 장의 아래 여백', () => /lg:min-w-0 pb-40/.test(fhs) || 'x');
safe('X-RAY 새 화면의 ◀ — 켠 폰은 [찾기], 끈 폰은 목록', () => {
  const at = (src) => (cut(src, '<XrayTab ', '/>').match(/onBack=\{\(\) => setTab\('(\w+)'\)\}/) || [])[1];
  return (at(vnew) === 'find' && at(vold) === 'list') || [at(vnew), at(vold)];
});

console.log('■ 컴의 [찾기] 세 칸 — 왼쪽 찾기 · 가운데 데이터 검증 · 오른쪽 상세');
safe('1024px 이상 · 새 화면 · [찾기] 탭일 때만', () => {
  const line = (vps.match(/const wideFind = [^;]*;/) || [''])[0];
  const go = (isWide, findUi, tab) => run(line, 'wideFind', { isWide, findUi, tab });
  return (go(true, true, 'find') === true && !go(false, true, 'find') && !go(true, false, 'find') && !go(true, true, 'list') && /\$\{wideFind \|\| \(findUi && isWide && tab === 'bay'\) \? 'max-w-\[1600px\]' : 'max-w-6xl'\}/.test(vps)) || line;
});
safe('컴의 [찾기]에서 연 «알릴 것» 판에도 데이터 검증 · 자료 점검 · 현황 요약이 다 있다(판을 연 사람이 그 자리에서 다 본다)', () => {
  const t = walk(run(cut(vps, 'const noticeSheet = () => (', '\n  );'), 'noticeSheet()', { ...boxes, findValid: {}, wideFind: true, boxValid: 'boxValid', mode: 'discharge', voyage: {}, Sheet: 'Sheet', KeySuspectLine: 'K', setNoticeOpen: () => {} }));
  const miss = ['boxDepart', 'boxDiag', 'boxLiveHold', 'boxCkBad', 'boxMade', 'boxCancelSusp', 'boxTermFix', 'boxReefer', 'boxPrePlan', 'boxSummary', 'boxValid'].filter((k) => !t.includes(k));
  const twice = ['boxDiag', 'boxSummary', 'boxValid'].filter((k) => t.filter((x) => x === k).length > 1);
  return (!miss.length && !twice.length && !t.includes('화면 가운데에 있습니다')) || { miss, twice };
});
//  2단 컴 — «알릴 것»의 상자는 모두 가운데 칸에 서고 판은 열지 않는다(같은 상자를 두 곳에 함께 그리지 않는다).
const midCol = cut(vnew, 'middle={wideFind ? (', ') : null}');
ok('가운데 칸은 «알릴 것» 상자를 한 번씩 — 컴의 [찾기]에서는 판을 함께 열지 않는다', ['boxDepart', 'boxValid', 'boxDiag', 'boxSummary', 'boxLiveHold', 'boxCkBad', 'boxMade', 'boxCancelSusp', 'boxReefer', 'boxTermFix', 'boxPrePlan'].every((k) => midCol.split(`{${k}}`).length === 2) && /\{noticeOpen && !v\.wideFind && noticeSheet\(\)\}/.test(vnew));
ok('데이터 검증 상자는 한 벌(findValid)', (vps.match(/<ValidationBox ediContainers=\{findValid\.edi\}/g) || []).length === 1);
ok('자동 읽기용 숨은 진단 줄은 가운데에 보일 때 그리지 않는다', /\{!noticeOpen && !wideFind && diagAutoSpeak && <div hidden>\{boxDiag\}<\/div>\}/.test(vnew));
ok('오른쪽 상세 칸은 늘 있다(고르기 전에는 안내) · 새 화면의 안내는 find2 한 벌', /data-find-side="1">\{detailPanel \|\| <DetailHint \/>\}/.test(fhs) && /function DetailHint\(\)[\s\S]{0,400}컨테이너를 고르면 여기 열립니다/.test(fhs));

Promise.all(waits).then(() => {
fs.rmSync(TMP, { recursive: true, force: true });
console.log(`\n5.73 돌아오기와 찾기 ${n - bad}/${n}`);
process.exit(bad ? 1 : 0);
});
