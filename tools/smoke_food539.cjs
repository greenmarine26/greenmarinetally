// 5.40 연막검사 — 맛집 수첩 «한눈에 보기». ① 영업 상태·지역 묶음·음식 종류·대표 메뉴·정렬(foodSpots.js 순수 함수, 실데이터 고정본 50곳) ② FoodPage 를 jsdom 에 실제로 그려 접힌 카드에 확인 기록·주소·영업시간 원문이 없는지 ③ 버전·매뉴얼·기능 색인
//   실행 — node tools/smoke_food539.cjs <repoRoot> [--bundle-out <파일>]. 실패하면 빌드를 세운다. 번들이 안 되면 그것도 실패다(건너뜀 없음).
const { verGe, curVer } = require('./verGe.cjs');   // 판 번호 견주기 한 벌
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
process.env.TZ = 'Asia/Seoul';
const path = require('path');
const fs = require('fs');
const root = path.resolve(process.argv[2] || process.cwd());
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const noCmt = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');
let n = 0, bad = 0;
const ok = (c, m, d) => { n++; console.log((c ? '  PASS ' : '  FAIL ') + m + (!c && d !== undefined ? ' — ' + (typeof d === 'string' ? d : JSON.stringify(d)) : '')); if (!c) bad++; };

const esb = require(path.join(root, 'node_modules/esbuild'));
const FIX = JSON.parse(rd('tools/fixtures/food539_foodSpots.json'));
const spots = Object.entries(FIX).filter(([k, v]) => !k.startsWith('_') && v && typeof v === 'object').map(([id, s]) => ({ ...s, id }));
const by = (name) => spots.find((s) => s.name === name);
const at = (y, mo, d, h, mi) => new Date(y, mo - 1, d, h, mi);
const NOW = at(2026, 12, 5, 13, 2);   // 고정본을 뜬 시각(토요일 13:02 KST)

(async () => {
  // ───────────────────────── ① 순수 함수
  const out = esb.buildSync({ entryPoints: [path.join(root, 'src/foodSpots.js')], bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'error' });
  const mod = { exports: {} }; new Function('module', 'exports', 'require', out.outputFiles[0].text)(mod, mod.exports, require);
  const F = mod.exports;
  const lab = (s, t) => F.foodOpenState(s, t).label;
  const H = (hours, t, extra) => lab({ hours, ...(extra || {}) }, t);

  console.log('[1] 영업 상태 — 고정본 hours 글');
  ok(spots.length === 50, '고정본 식당 50곳', spots.length);
  const withHours = spots.filter((s) => String(s.hours || '').trim());
  const unread = withHours.filter((s) => !F.parseFoodHours(s.hours).ok).map((s) => s.name).sort();
  ok(withHours.length === 37 && unread.join() === ['노걸대감자탕&짜글이 포승점', '유전식당', '자매홍어우렁쌈밥'].sort().join(), `hours 글 37개 가운데 시각을 못 읽는 것은 셋뿐(여는 시각 없음 · 전화 확인 필요 · 개폐점 미표기)`, { n: withHours.length, unread });
  ok(lab(by('유전식당'), NOW) === '시간 확인' && lab(by('자매홍어우렁쌈밥'), NOW) === '시간 확인' && lab(by('노걸대감자탕&짜글이 포승점'), NOW) === '02:00까지 · 여는 시각 확인' && unread.every((nm) => F.foodOpenState(by(nm), NOW).state === 'unknown'), '못 읽은 셋은 «시간 확인» 자리(틀린 «영업 중»을 내지 않는다) — 노걸대는 마감 시각을 보인다');
  ok(spots.filter((s) => !String(s.hours || '').trim()).every((s) => lab(s, NOW) === ((s.tags || []).includes('24시') ? '24시간' : '시간 확인')), 'hours 가 없으면 24시 태그는 «24시간», 아니면 «시간 확인»');
  ok(spots.every((s) => /^(영업 중 · \d\d:\d\d까지|오늘 휴무|지금 닫음(?: · (?:내일 )?\d\d:\d\d에 엶| · 내일 휴무)?|쉬는 시간 · \d\d:\d\d까지|24시간|시간 확인|\d\d:\d\d까지 · 여는 시각 확인)$/.test(lab(s, NOW))), '50곳 알약 글이 정해진 꼴뿐이다', spots.map((s) => lab(s, NOW)).filter((x, i, a) => a.indexOf(x) === i));
  const exp = { '다온다감자탕 포승점': '영업 중 · 22:00까지', '보리밭 한식&분식': '오늘 휴무', '북경': '오늘 휴무', '봉평막국수랑코다리': '오늘 휴무', '행랑채': '영업 중 · 14:30까지', '양자강 포승점': '영업 중 · 15:00까지', '우미관화로구이': '영업 중 · 02:00까지', '유정찌개마을': '지금 닫음 · 16:00에 엶', '해운대24시뼈해장국': '24시간', '기영이숯불두마리치킨 평택포승점': '영업 중 · 24:00까지', '다룡짬뽕 평택포승점': '영업 중 · 14:30까지', '미가한식뷔페': '영업 중 · 14:00까지', '착한국밥 포승점': '영업 중 · 14:00까지', '순창식당': '영업 중 · 20:30까지', 'GS25 포승친오애점': '24시간', '우성반점': '시간 확인' };
  const wrong = Object.entries(exp).filter(([nm, l]) => lab(by(nm), NOW) !== l).map(([nm, l]) => `${nm} ${lab(by(nm), NOW)}≠${l}`);
  ok(wrong.length === 0, '토 13:02 실데이터 16곳 상태(요일 줄·토 휴무·휴게 앞·익일·24시)', wrong);
  ok(F.foodOpenState(by('순창식당'), NOW).unsure === true && F.foodOpenState(by('장모님'), NOW).unsure === false, 'hours 글에 «확인 필요»가 있으면 unsure(화면 «확인 전» 표)');

  console.log('[2] 영업 상태 — 경계');
  const U = by('우미관화로구이').hours, Y = by('유정찌개마을').hours, B = by('봉평막국수랑코다리').hours, J = by('자매홍어우렁쌈밥').hours, C = by('착한국밥 포승점').hours;
  ok(H(U, at(2026, 12, 6, 1, 0)) === '영업 중 · 02:00까지' && H(U, at(2026, 12, 6, 2, 0)) === '지금 닫음 · 10:00에 엶', '익일 — 토요일 영업이 일요일 01:00 에 이어지고 02:00 에 끝난다');
  ok(H(U, at(2026, 12, 7, 1, 0)) === '지금 닫음 · 16:00에 엶' && H(U, at(2026, 12, 6, 22, 30)) === '지금 닫음 · 내일 16:00에 엶', '요일 줄 — 일요일은 22:00 까지라 월요일 새벽은 닫음, 월요일은 16:00 에 엶');
  ok(H(Y, at(2026, 12, 6, 1, 0)) === '영업 중 · 02:00까지' && H(Y, at(2026, 12, 6, 17, 0)) === '오늘 휴무' && H(Y, at(2026, 12, 7, 1, 0)) === '지금 닫음 · 16:00에 엶' && H(Y, at(2026, 12, 13, 17, 0)) === '영업 중 · 02:00까지', '자정 넘김(16:00~02:00)과 격주 휴무 — 첫째 일요일은 쉬고 그날 밤 영업도 없다 · 둘째 일요일은 연다');
  ok(H(B, at(2026, 12, 5, 12, 0)) === '오늘 휴무' && H(B, at(2026, 7, 4, 12, 0)) === '영업 중 · 21:30까지' && H(B, at(2026, 12, 4, 22, 0)) === '지금 닫음 · 내일 휴무', '토 휴무 (5~9월 토요일 정상영업) — 12월 토요일은 휴무, 7월 토요일은 영업');
  ok(H(J, at(2026, 12, 12, 12, 0)) === '오늘 휴무' && H(J, at(2026, 12, 5, 12, 0)) === '시간 확인', '시각 없는 격주 휴무 — 둘째 토요일은 «오늘 휴무», 다른 날은 «시간 확인»');
  ok(H(C, at(2026, 12, 4, 15, 0)) === '쉬는 시간 · 16:30까지' && H(C, at(2026, 12, 5, 14, 10)) === '쉬는 시간 · 16:30까지' && H(C, at(2026, 12, 6, 13, 0)) === '영업 중 · 14:00까지' && H(C, at(2026, 12, 7, 12, 0)) === '오늘 휴무', '요일마다 다른 휴게 — 금 14:30~ · 토 14:00~ · 일은 휴게 없음 · 월 휴무');
  ok(H('12:00~24:00', at(2026, 12, 5, 23, 59)) === '영업 중 · 24:00까지' && H('12:00~24:00', at(2026, 12, 5, 0, 10)) === '지금 닫음 · 12:00에 엶', '24:00 마감은 다음 날 새벽으로 넘어가지 않는다');
  ok(H('월~금 10:00~20:00', at(2026, 12, 5, 12, 0)) === '시간 확인' && H('점심만 합니다', NOW) === '시간 확인' && H('25:00~26:00', NOW) === '시간 확인' && H('10:00~20:00 · 가끔 쉼', NOW) === '시간 확인', '적히지 않은 요일·읽지 못한 토막은 «시간 확인»');
  ok(lab({ status: 'closed', hours: '24시간' }, NOW) === '폐업 추정' && F.foodOpenState({ status: 'closed' }, NOW).rank === 2, '폐업 추정은 닫은 곳으로');
  // 돌려보냄 2 — 마감 시각만 아는 hours
  const NG = by('노걸대감자탕&짜글이 포승점').hours;
  const ng = (t) => F.foodOpenState({ hours: NG }, t);
  ok(ng(NOW).label === '02:00까지 · 여는 시각 확인' && ng(NOW).state === 'unknown' && ng(NOW).rank === 1 && ng(at(2026, 12, 5, 23, 30)).state === 'unknown' && ng(at(2026, 12, 5, 9, 0)).state === 'unknown', '마감만 아는 글(노걸대 «새벽 02:00까지») — 낮·밤에는 «02:00까지 · 여는 시각 확인»(영업 중이라 하지 않는다 · 시간 확인 자리)', ng(NOW));
  ok(ng(at(2026, 12, 5, 1, 0)).label === '영업 중 · 02:00까지' && ng(at(2026, 12, 5, 1, 59)).state === 'open' && ng(at(2026, 12, 5, 2, 0)).label === '02:00까지 · 여는 시각 확인', '자정~마감 사이는 «영업 중 · 02:00까지», 02:00 부터는 다시 «02:00까지 · 여는 시각 확인»');
  ok(H('21:00까지', at(2026, 12, 5, 12, 0)) === '21:00까지 · 여는 시각 확인' && H('21:00까지', at(2026, 12, 5, 21, 30)) === '지금 닫음' && H('오후 9:00까지', at(2026, 12, 5, 21, 30)) === '지금 닫음' && H('새벽 02:00까지 · 일 휴무', at(2026, 12, 6, 12, 0)) === '오늘 휴무' && H('새벽 02:00까지 · 일 휴무', at(2026, 12, 7, 1, 0)) === '02:00까지 · 여는 시각 확인', '낮 마감만 아는 글 — 마감 뒤는 «지금 닫음» · 휴무 날과 휴무 다음 날 새벽은 영업 중이 아니다');
  // 돌려보냄 3 — 괄호 안 글
  ok(H('10:00~20:00 (일요일 휴무)', at(2026, 12, 6, 12, 0)) === '오늘 휴무' && H('10:00~20:00 (일요일 휴무)', at(2026, 12, 5, 12, 0)) === '영업 중 · 20:00까지' && H('11:00~21:00 (매주 월 휴무, 휴게 15:00~16:00)', at(2026, 12, 7, 12, 0)) === '오늘 휴무' && H('11:00~21:00 (첫째·셋째 주 일요일 휴무)', at(2026, 12, 6, 12, 0)) === '오늘 휴무', '괄호 안 휴무를 읽는다 — «10:00~20:00 (일요일 휴무)» 일요일은 «오늘 휴무»');
  ok(H('11:00~21:00 (15:00~16:00 휴식)', at(2026, 12, 5, 15, 30)) === '쉬는 시간 · 16:00까지' && H('11:00~21:00 (15:00~16:00 휴식)', at(2026, 12, 5, 13, 0)) === '영업 중 · 15:00까지' && H('11:00~21:00 (쉬는 시간 15:00~16:00)', at(2026, 12, 5, 15, 30)) === '쉬는 시간 · 16:00까지', '괄호 안 휴식을 읽는다 — «(15:00~16:00 휴식)» 15:30 은 «쉬는 시간»');
  const cant = ['11:00~21:00 (브레이크타임 15~17시)', '11:00~21:00 (둘째 주 화요일 쉼)', '11:00~21:00 (주말 14:00~15:00)', '11:00~21:00 (격주 월요일)', '11:00~21:00 (일요일은 쉽니다)', '11:00~21:00 (휴게 20:00~22:00)', '24시간 (휴게 03:00~04:00)'].filter((h) => H(h, at(2026, 12, 5, 12, 0)) !== '시간 확인');
  ok(cant.length === 0, '쉬는 날·시간을 말하는 괄호 글을 못 읽으면 «시간 확인»(영업 중을 내지 않는다)', cant);
  // 돌려보냄 2회 1 — 아는 글만 넘긴다. 읽지 못한 괄호 글·괄호 밖 글은 무엇이든 «시간 확인»
  const ten = [['10:00~22:00 (일 17:00부터)', 6, 12, 0], ['10:00~22:00 (일요일은 저녁만)', 6, 12, 0], ['10:00~22:00 (토요일 15:00까지)', 5, 18, 0], ['11:00~03:00 (일요일은 22:00까지)', 6, 23, 0], ['11:00~21:00 (주말 점심만)', 5, 18, 0],
    ['10:00~22:00 (공사 중 임시 휴업)', 8, 12, 0], ['10:00~22:00 (12월 한 달 휴업)', 8, 12, 0], ['10:00~22:00 (월요일 문 닫음)', 7, 12, 0], ['10:00~22:00 (월요일 영업 안함)', 7, 12, 0], ['10:00~22:00 (월요일 오픈 안 함)', 7, 12, 0]];
  const tenBad = ten.filter(([h, d, hh, mi]) => H(h, at(2026, 12, d, hh, mi)) !== '시간 확인').map(([h, d, hh, mi]) => h + ' → ' + H(h, at(2026, 12, d, hh, mi)));
  ok(tenBad.length === 0, '검수가 짚은 괄호 글 열 개 전부 «시간 확인»(영업 중을 내지 않는다)', tenBad);
  const more = ['10:00~22:00 · 일요일은 저녁만', '10:00~22:00 · 일 17:00부터', '10:00~22:00 일요일은 저녁만', '10:00~22:00 (재료 소진 시 마감)', '10:00~22:00 (사정에 따라 변동)', '10:00~22:00 (예약제)', '10:00~22:00 (⚠ 일요일 영업 재확인 필요)', '10:00~22:00 (라스트오더 21:00, 일 저녁만)', '24시간 (새벽 청소 시간 제외)', '10:00~22:00 (abc)'];
  const moreBad = more.filter((h) => [[6, 12, 0], [5, 18, 0], [8, 12, 0]].some(([d, hh, mi]) => F.foodOpenState({ hours: h }, at(2026, 12, d, hh, mi)).state === 'open'));
  ok(moreBad.length === 0, '괄호 밖에 붙은 못 읽은 글 · 처음 보는 괄호 글도 영업 중을 내지 않는다', moreBad);
  const known = ['10:00~22:00 (라스트오더 21:00)', '10:00~22:00 (주문마감 21:30)', '10:00~22:00 (검수사 확인 2026-12-05)', '10:00~22:00 (점심만)', '매일 10:00~22:00 (이전 전 지도 값 · 확인 필요)', '10:00~22:00 (⚠ 영업시간 재확인 필요)', '10:00~22:00 (마감 22시 — 검수사 확인 2026-12-05)', '10:00~22:00 (점심·저녁 영업, 정확한 개폐점 미표기)'];
  const knownBad = known.filter((h) => H(h, at(2026, 12, 5, 12, 0)) !== '영업 중 · 22:00까지');
  ok(knownBad.length === 0 && H(by('우미관화로구이').hours, NOW) === '영업 중 · 02:00까지', '영업 여부와 상관없다고 아는 글(라스트오더·주문마감·확인 날짜·확인 필요·점심만·지도 값)은 판정을 막지 않는다', knownBad);
  // 고정본 50곳 × 여섯 시각 판정이 종전(돌려보냄 1회 판)과 같다 — tools/fixtures/food539_states.json 은 괄호 글 규칙을 바꾸기 전에 떠 둔 것
  const SNAP = JSON.parse(rd('tools/fixtures/food539_states.json'));
  const drift = [];
  for (const s of spots) SNAP.times.forEach((t, i) => { const r = F.foodOpenState(s, at(t[0], t[1], t[2], t[3], t[4])); const got = r.label + (r.unsure ? ' ⓤ' : ''); if (got !== (SNAP.states[s.id] || [])[i]) drift.push(`${s.name} ${t.join('-')} ${got}≠${(SNAP.states[s.id] || [])[i]}`); });
  ok(SNAP.times.length === 6 && Object.keys(SNAP.states).length === 50 && drift.length === 0, '고정본 50곳 × 여섯 시각(토 13:02 · 일 01:00 · 일 12:00 · 월 15:30 · 화 07:00 · 둘째 토 21:30) 판정 300개가 종전과 같다', drift.slice(0, 5));

  console.log('[3] 지역 묶음');
  const GA = F.foodGroupsOf(spots, 'area', NOW);
  ok(GA.map((g) => `${g.label} ${g.spots.length}/${g.openCount}`).join(' | ') === '다온다 상가 부근 6/2 | 장모님·순창식당 줄 5/3 | PCTC 앞 12/12 | 평택항로 입구 3/3 | 연암길·하만호길 5/4 | 포승산단로·마린센터 3/3 | 노걸대 부근 3/1 | 보리밭·서해국수 부근 7/4 | 여술3길·4길·여술로 4/4 | 그 외 2/2', '묶음 열 개의 순서·곳 수·여는 곳 수', GA.map((g) => `${g.label} ${g.spots.length}/${g.openCount}`));
  const names = (k) => GA.find((g) => g.key === k).spots.map((s) => s.name).sort().join();
  ok(names('daonda') === ['GS25 포승친오애점', '다온다감자탕 포승점', '빅쭌부대찌개 포승점', '서해한식당', '우성반점', '자매홍어우렁쌈밥'].sort().join(), '다온다 상가 부근 여섯 곳(검수사가 부른 우성반점·다온다·자매홍어·서해한식당)', names('daonda'));
  ok(names('nogeoldae') === ['노걸대감자탕&짜글이 포승점', '먹꼬또먹꾸', '우미관화로구이'].sort().join(), '노걸대 부근 세 곳(우미관)');
  const A = (area) => F.foodAreaOf({ area });
  ok(A('만호리(평택항로 174 · 조이분식 옆)') === 'pctc' && A('만호리(평택항로 81)') === 'entry' && A('만호리(평택항로184번길 7)') === 'pctc' && A('만호리 668(메트로하임 · PCTC 부근)') === 'pctc' && A('만호리(조이분식·평택옥 부근)') === 'pctc' && A('만호리(평택항로 1-6 1층)') === 'entry', '평택항로 — 184번길·170~185·메트로하임은 PCTC 앞, 1~99 는 입구');
  ok(A('만호리(서동대로 789)') === 'daonda' && A('만호리(서동대로 790)') === 'jangmo' && A('만호리(서동대로 812-7)') === 'jangmo' && A('만호리(서동대로 900)') === 'etc', '서동대로 번지 경계 789·790·820');
  ok(A('만호리 697-13') === 'sandan' && A('만호리(평택항만길 73 마린센터 15층)') === 'sandan' && A('도곡리(여술로43번길 7 101호)') === 'yeosul' && A('도곡리(여술4길 18-4)') === 'yeosul' && A('도곡리(여술1길 79)') === 'boribat' && A('만호리') === 'etc' && A('') === 'etc', '산단·마린센터 · 여술 길 · 주소 없음은 그 외');
  ok(F.foodGroupsOf(spots.filter((s) => F.foodAreaOf(s) !== 'entry'), 'area', NOW).every((g) => g.key !== 'entry'), '빈 묶음은 나오지 않는다');

  console.log('[4] 음식 종류');
  const GK = F.foodGroupsOf(spots, 'kind', NOW);
  ok(GK.map((g) => `${g.label} ${g.spots.length}`).join(' | ') === '국밥·탕 10 | 면·중식 9 | 백반·뷔페 10 | 고기 3 | 해물 1 | 치킨·족발 2 | 분식·돈까스 4 | 양식 2 | 편의점 9', '종류 타일 순서·곳 수(빈 «기타»는 없다)', GK.map((g) => `${g.label} ${g.spots.length}`));
  ok(GK.every((g) => g.icon) && GK.reduce((a, g) => a + g.spots.length, 0) === 50, '타일마다 그림이 있고 합이 50곳');
  const K = (nm) => F.foodKindOf(by(nm));
  ok(K('탕화쿵푸마라탕 포승점') === 'noodle' && K('우미관화로구이') === 'meat' && K('조이분식') === 'snack' && K('보리밭 한식&분식') === 'rice' && K('서해국수') === 'noodle' && K('자매홍어우렁쌈밥') === 'sea' && K('싸움의고수 평택포승점') === 'chicken' && K('메인스트리트') === 'west' && F.foodKindOf({ name: '이름뿐', cat: '' }) === 'etc', '종류의 앞 토막이 이긴다(마라탕=면·중식 · 화로구이·갈비탕=고기 · 한식·분식=백반)');

  console.log('[5] 대표 메뉴 · 정렬 · 끼니 거름');
  const top = (nm) => F.foodTopMenu(by(nm), 2).map((m) => m.n + ' ' + F.foodPriceText(m.p)).join(' · ');
  const SIDE = /공기밥|사리|음료|소주|맥주|막걸리|와인|추가|누룽지|꽃빵|계란후라이|미소장국|볶음김치/;
  const sideHit = spots.filter((s) => F.foodTopMenu(s, 2).some((m) => SIDE.test(m.n))).map((s) => s.name);
  ok(sideHit.length === 0, '50곳 대표 메뉴에 공기밥·사리·음료·주류·추가가 없다', sideHit);
  // 돌려보냄 1 — 대표 메뉴는 혼자 먹는 한 끼(15,000원 이하)
  const num = (p) => (typeof p === 'number' ? p : Number((String(p).replace(/,/g, '').match(/\d{3,}/) || [0])[0]));
  const notSolo = spots.filter((s) => F.foodTopMenu(s, 2).some((m) => num(m.p) > 15000 || /전골|\(소\/|[2-9]\s*인|마리|\d+\s*g\b|모듬|계절|여름|한정|백숙/.test(m.n))).map((s) => s.name + ' ' + top(s.name));
  ok(notSolo.length === 0 && F.FOOD_MEAL_MAX === 15000, '50곳 대표 메뉴에 15,000원 넘는 것·전골·소/중/대·2인 이상·한마리·그램 구이·철 메뉴가 없다', notSolo);
  const solo = { '평택옥': '갈비탕 14,000 · 한우우거지해장국 12,000', '유전식당': '백반 6,000 · 냉면 7,000', '노걸대감자탕&짜글이 포승점': '김치짜글이 12,000 · 뼈해장국 12,000', '기영이숯불두마리치킨 평택포승점': '치킨도시락+콜라 13,900 · 1인 치밥 도시락 11,900~12,900원', '유정찌개마을': '김치찌개(공깃밥포함) 11,000 · 부대찌개(1인분) 13,000', '우미관화로구이': '갈비탕 15,000 · 육개장 12,000', '먹꼬또먹꾸': '내장탕 11,000 · 육개장 10,000', '탕화쿵푸마라탕 포승점': '마라탕(소) 10,000', '홍두깨식당': '바지락칼국수 12,000 · 김치만두 7,000' };
  const soloBad = Object.entries(solo).filter(([nm, t]) => top(nm) !== t).map(([nm]) => nm + ' → ' + top(nm));
  ok(soloBad.length === 0, '지적받은 다섯 곳과 고깃집·마라탕 — 평택옥 갈비탕 · 유전식당 백반 · 노걸대 짜글이 · 기영이 도시락 · 유정찌개 찌개', soloBad);
  // 돌려보냄 2회 2 — 값을 못 읽는 메뉴 · 마실 것 · 큰 그릇
  const tm = (menu, cat) => F.foodTopMenu({ cat: cat || '', menu }).map((m) => m.n).join();
  ok(tm([{ n: '모둠회', p: '시가' }, { n: '광어회', p: '시가' }, { n: '물회', p: '4만원' }, { n: '회덮밥', p: 12000 }, { n: '매운탕', p: '1만원' }]) === '회덮밥,매운탕' && tm([{ n: '자연산 회', p: '시가' }, { n: '코스', p: '문의' }]) === '', '값을 숫자로 못 읽는 메뉴(«시가»)·«4만원»은 대표가 아니다 · «1만원»은 읽는다');
  ok(tm([{ n: '공깃밥', p: 1000 }, { n: '생맥주', p: 5000 }, { n: '하이볼', p: 8000 }, { n: '아메리카노', p: 3000 }, { n: '커피', p: 2000 }, { n: '카페라떼', p: 4500 }]) === '' && tm([{ n: '생맥주', p: 5000 }, { n: '치킨도시락+콜라', p: 13900 }, { n: '김치찌개(공깃밥포함)', p: 9000 }]) === '치킨도시락+콜라,김치찌개(공깃밥포함)', '공깃밥·생맥주·하이볼·커피·아메리카노는 대표가 아니다 · 끼니에 딸린 «+콜라»·«공깃밥포함»은 끼니다');
  ok(tm([{ n: '순대국(특)', p: 12000 }, { n: '순대국', p: 10000 }, { n: '내장탕 곱빼기', p: 13000 }, { n: '내장탕(보통)', p: 11000 }]) === '순대국,내장탕(보통)' && tm([{ n: '수육국밥(특)', p: 13000 }, { n: '마라탕(소)', p: 10000 }]) === '수육국밥(특),마라탕(소)' && top('탕화쿵푸마라탕 포승점') === '마라탕(소) 10,000', '같은 음식의 (특)·곱빼기와 보통이 함께 있으면 보통이 대표 · 보통이 없으면 그대로 · «마라탕(소)»는 그대로');
  ok(F.foodTopMenu({ cat: '고깃집', menu: [{ n: '삼겹살(180g)', p: 16000 }, { n: '한우 모듬', p: 90000 }, { n: '공기밥', p: 1000 }] }).length === 0, '혼자 먹을 한 끼가 없는 집은 빈 배열(화면이 종류를 보인다)');
  // 돌려보냄 4 — 깨진 메뉴·깨진 식당 자료
  const BROKEN = { name: 123, cat: { a: 1 }, tel: 316840000, area: null, hours: 5, note: ['x'], tags: '야식', addedBy: { x: 1 }, ratings: 'x', comments: { a: 'x', b: { text: { y: 1 }, by: 3 }, c: { text: '괜찮음', by: { z: 1 }, ts: 1 } }, checkedAt: 'x',
    menu: [{ n: { x: 1 }, p: 9000 }, { n: null, p: 1 }, '글자', null, 7, { p: 8000 }, { n: '  ', p: 1 }, { n: 12345, p: { a: 1 } }, { n: '된장찌개', p: 9000 }, { n: ['김치찌개'], p: 9000 }] };
  let threw = '';
  try { F.foodTopMenu(BROKEN); F.foodTopMenu({ menu: BROKEN.menu, cat: 5 }); F.foodOpenState(BROKEN, NOW); F.foodKindOf(BROKEN); F.foodAreaOf(BROKEN); F.foodNoteLen(BROKEN); F.foodGroupsOf([BROKEN, null, 3], 'area', NOW); F.foodGroupsOf([BROKEN], 'kind', NOW); F.sortFoodSpots([BROKEN, { name: null }], NOW); F.foodMenuOf({ menu: { 0: { n: '가', p: 1 }, 1: 'x' } }); F.foodSpotClean(BROKEN, 'b'); } catch (e) { threw = String(e && e.message); }
  const CL = F.foodSpotClean(BROKEN, 'broken1');
  ok(!threw && F.foodMenuOf(BROKEN).map((m) => m.n).join() === '12345,된장찌개' && F.foodTopMenu(BROKEN).map((m) => m.n).join() === '된장찌개' && F.foodMenuOf({ menu: { 0: { n: '가', p: 1 }, 1: 'x' } }).length === 1, '메뉴 이름이 글자가 아닌 줄은 버리고 던지지 않는다(foodMenuOf 한 벌)', threw || F.foodMenuOf(BROKEN));
  ok(CL && CL.id === 'broken1' && CL.name === '123' && CL.cat === '' && CL.tel === '316840000' && CL.hours === '5' && CL.note === '' && Array.isArray(CL.tags) && CL.tags.length === 0 && CL.menu.length === 2 && F.foodSpotClean(7) === null && F.foodSpotClean(null) === null && F.foodSpotClean([1]) === null, '식당 자료 문지기(foodSpotClean) — 칸 꼴을 맞추고 객체가 아니면 버린다', CL);
  ok(top('순창식당') === '그날백반 8,000 · 뼈해장국 10,000' && top('자매홍어우렁쌈밥') === '홍어탕 13,000 · 우렁쌈밥 10,000' && top('미도차이나') === '미도짬뽕 10,000 · 자장면 8,000' && top('서해한식당') === '백반(아침) 5,000 · 백반(저녁) 6,000' && top('다온다감자탕 포승점') === '뼈해장국 11,000 · 치즈돈까스 12,000', '대표 메뉴 — 종류에 적힌 음식부터, 나머지는 메뉴판 순서', [top('순창식당'), top('자매홍어우렁쌈밥'), top('미도차이나'), top('서해한식당'), top('다온다감자탕 포승점')]);
  ok(top('포승식당') === '설렁탕 12,000원~ · 소머리곰탕 14,000원~' && /1인 치밥 도시락 11,900~12,900원/.test(top('기영이숯불두마리치킨 평택포승점')) && F.foodPriceText('40,000/45,000원') === '40,000/45,000원', '값이 글자인 메뉴도 그대로 나온다', [top('포승식당'), top('기영이숯불두마리치킨 평택포승점')]);
  ok(F.foodTopMenu(by('아대구해장국')).length === 0 && F.foodTopMenu({ menu: [{ n: '공기밥', p: 1000 }] }).length === 0 && F.foodTopMenu({ menu: 'x' }).length === 0 && F.foodPriceText(undefined) === '', '메뉴가 없거나 곁들임뿐이면 빈 배열(화면이 종류를 보인다)');
  const sorted = F.sortFoodSpots(spots, NOW).map((s) => F.foodOpenState(s, NOW).rank);
  ok(sorted.every((r, i) => i === 0 || sorted[i - 1] <= r) && sorted[0] === 0 && sorted[sorted.length - 1] === 2, '정렬 — 여는 곳 → 시간 확인 → 닫은 곳');
  const rs = F.sortFoodSpots([{ name: '나', hours: '24시간' }, { name: '가', hours: '24시간' }, { name: '다', hours: '24시간', ratings: { a: 5 } }, { name: '라' }], NOW).map((s) => s.name).join('');
  ok(rs === '다가나라', '같은 상태 안에서는 별점 → 이름', rs);
  ok(F.filterBySlot(spots, 'lunch').length === 41 && F.filterBySlot(spots, 'night').every((s) => (s.tags || []).some((t) => t === '야식' || t === '24시')) && F.mealSlotNow(NOW) === 'lunch', '끼니 거름(filterBySlot·mealSlotNow)은 종전 그대로');

  // ───────────────────────── ② 화면 실제 렌더(jsdom · firebase 대역)
  console.log('[6] 화면 렌더');
  const stub = path.join(root, 'tools/smoke_food539_fbstub.js');
  const res = await esb.build({
    entryPoints: [path.join(root, 'tools/smoke_food539_entry.jsx')], bundle: true, platform: 'browser', format: 'iife', write: false, logLevel: 'error',
    loader: { '.js': 'jsx', '.jsx': 'jsx', '.png': 'dataurl', '.json': 'json' }, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"development"' },
    //  5.66: 화면이 «한 일»(activityLog.js)을 부른다 — 그 안의 동적 import('./firebase.js') 도 대역으로
    plugins: [{ name: 'fbstub', setup(b) { b.onResolve({ filter: /(^|\/)firebase\.js$/ }, (a) => (/[\\/]src[\\/]pages$/.test(a.resolveDir) || /[\\/]src[\\/]activityLog\.js$/.test(a.importer) ? { path: stub } : null)); } }],
  });
  const bundle = res.outputFiles[0].text;
  const oi = process.argv.indexOf('--bundle-out'); if (oi > 0 && process.argv[oi + 1]) fs.writeFileSync(process.argv[oi + 1], bundle);
  ok(!/initializeApp\(/.test(bundle), '렌더 번들에 진짜 firebase 가 들어 있지 않다(쓰기가 실 DB 에 닿을 길이 없다)');
  const { JSDOM } = require(path.join(root, 'node_modules/jsdom'));
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/#/food' });
  const errs = [];
  dom.window.addEventListener('error', (e) => errs.push(e.message));
  const ce = console.error; console.error = (...a) => { const s = a.map(String).join(' '); if (/Error|Warning/.test(s)) errs.push(s.split('\n')[0].slice(0, 200)); };
  // «지금»을 고정본을 뜬 시각으로 못 박는다(토 13:02 KST).
  dom.window.eval(`(() => { const R = Date, T = ${NOW.getTime()}; class D extends R { constructor(...a) { if (a.length) super(...a); else super(T); } static now() { return T; } } window.Date = D; })();`);
  dom.window.alert = () => {}; dom.window.confirm = () => false;
  dom.window.__FOOD = { ...FIX, broken1: BROKEN, broken2: '글자', broken3: 7, broken4: [1, 2] };   // 돌려보냄 4 — 깨진 식당 자료가 섞여도 화면은 산다
  try { dom.window.eval(bundle); } catch (e) { errs.push('THROW: ' + e.message); }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const doc = dom.window.document;
  const txt = () => doc.body.textContent || '';
  const press = (el) => { if (!el) return false; el.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true })); return true; };
  const btn = (re) => [...doc.querySelectorAll('button')].find((x) => re.test((x.textContent || '').trim()));
  const cards = () => [...doc.querySelectorAll('[data-food-card]')];
  const card = (nm) => cards().find((c) => c.getAttribute('data-food-card') === by(nm).id);
  dom.window.__renderFood('클로드'); await wait(300);
  const openN = (list) => list.filter((s) => F.foodOpenState(s, NOW).state === 'open').length;
  ok(openN(spots) === 38 && openN(F.filterBySlot(spots, 'lunch')) === 29 && cards().length === 42 && /전체 42곳 · 지금 여는 곳 29곳/.test(txt()) && /점심 · 지금/.test(txt()), '첫 화면 — 지금 끼니(점심) 실식당 41곳 + 깨진 자료 한 곳 · 지금 끼니 칩에 «지금»', { cards: cards().length, sum: (doc.querySelector('[data-food-summary]') || {}).textContent });
  press(btn(/^전체$/)); await wait(200);
  ok(cards().length === 51 && !!doc.querySelector('[data-food-card="broken1"]') && /전체 51곳 · 지금 여는 곳 38곳/.test(txt()), '«전체» 칩 — 실식당 50곳 + 깨진 자료 한 곳도 카드로(화면이 죽지 않는다) · 여는 곳 38곳', (doc.querySelector('[data-food-summary]') || {}).textContent);
  press(doc.querySelector('[data-food-card="broken1"] [role="button"]')); await wait(200);
  const bk = doc.querySelector('[data-food-card="broken1"]');
  ok(bk.getAttribute('data-food-open') === '1' && /메뉴판 2/.test(bk.textContent) && /된장찌개/.test(bk.textContent) && /괜찮음/.test(bk.textContent) && errs.length === 0, '깨진 식당 카드를 펼쳐도 던지지 않는다 — 읽을 수 있는 메뉴 둘·한줄평 하나만', errs.slice(0, 2));
  press(bk.querySelector('[role="button"]')); await wait(150);
  dom.window.__FOOD = FIX; dom.window.__renderFood('클로드', true); await wait(250);   // 여기부터는 고정본 50곳만
  press(btn(/^전체$/)); await wait(200);
  ok(cards().length === 50 && /전체 50곳 · 지금 여는 곳 38곳/.test(txt()), '고정본만 — 50곳 · 여는 곳 38곳', (doc.querySelector('[data-food-summary]') || {}).textContent);
  // 접힌 카드에는 확인 기록·주소·영업시간 원문이 없다
  const t0 = txt();
  const leakNote = spots.filter((s) => String(s.note || '').trim().length >= 12 && t0.includes(String(s.note).trim().slice(0, 12))).map((s) => s.name);
  const leakArea = spots.filter((s) => String(s.area || '').length >= 6 && t0.includes(s.area)).map((s) => s.name);
  const leakHours = spots.filter((s) => String(s.hours || '').length >= 6 && t0.includes(s.hours)).map((s) => s.name);
  ok(leakNote.length === 0, '접힌 카드 50장 어디에도 확인 기록(note) 글이 없다', leakNote);
  ok(leakArea.length === 0 && leakHours.length === 0, '접힌 카드에 주소·영업시간 원문이 없다', { leakArea, leakHours });
  ok(!doc.querySelector('[data-food-detail]') && !doc.querySelector('[data-food-note]') && t0.length < 9000, '펼친 칸이 하나도 없고 화면 글이 9천 자 아래다(종전 한 화면 3만 자대)', t0.length);
  ok(cards().every((c) => c.querySelector('[data-food-state-pill]') && c.querySelector('[data-food-top]').textContent.trim()), '카드마다 영업 상태 알약과 대표 메뉴(없으면 종류) 줄');
  const telBad = spots.filter((s) => { const a = card(s.name).querySelector('a[data-food-tel]'); return s.tel ? !(a && a.getAttribute('href') === 'tel:' + s.tel && a.textContent.includes(s.tel)) : !!a; }).map((s) => s.name);
  ok(telBad.length === 0, '전화번호가 글자로 보이고 누르면 전화(tel:) — 번호 없는 곳은 알약 없음', telBad);
  ok(card('다온다감자탕 포승점').textContent.replace(/\s+/g, ' ').includes('뼈해장국 11,000') && /영업 중 · 22:00까지/.test(card('다온다감자탕 포승점').textContent) && /확인 전/.test(card('순창식당').textContent) && card('아대구해장국').querySelector('[data-food-top]').textContent === '해장국', '다온다 카드 겉면(메뉴·값·상태) · 순창식당 «확인 전» · 메뉴 없는 곳은 종류');
  // 지역 묶음 머리줄
  const heads = [...doc.querySelectorAll('[data-food-group]')].map((s) => s.getAttribute('data-food-group')).join();
  ok(heads === 'daonda,jangmo,pctc,entry,yeonam,sandan,nogeoldae,boribat,yeosul,etc' && /6곳 · 여는 곳 2/.test(doc.querySelector('[data-food-group="daonda"]').textContent), '지역으로 보기(기본) — 묶음 열 개 순서 · 머리줄 «6곳 · 여는 곳 2»', heads);
  const st = [...doc.querySelector('[data-food-group="daonda"]').querySelectorAll('[data-food-card]')].map((c) => c.getAttribute('data-food-state')).join();
  ok(st === 'open,open,unknown,unknown,unknown,unknown', '묶음 안 순서 — 여는 곳 먼저, 시간 확인 다음', st);
  // 펼치기
  press(card('다온다감자탕 포승점').querySelector('[role="button"]')); await wait(200);
  let c = card('다온다감자탕 포승점');
  ok(c.getAttribute('data-food-open') === '1' && c.textContent.includes(by('다온다감자탕 포승점').hours) && c.textContent.includes(by('다온다감자탕 포승점').area) && /메뉴판 6/.test(c.textContent) && /📞 전화/.test(c.textContent) && /🗺 지도/.test(c.textContent) && /내 별점/.test(c.textContent) && /한줄평 쓰기/.test(c.textContent), '펼치면 영업시간 원문·주소·메뉴판·전화·지도·내 별점·한줄평');
  ok(/확인 기록 542자 보기/.test(c.textContent) && !c.querySelector('[data-food-note]') && !c.textContent.includes('재검색'), '펼쳐도 확인 기록은 «확인 기록 542자» 단추뿐', (c.querySelector('[data-food-note-btn]') || {}).textContent);
  press(c.querySelector('[data-food-note-btn]')); await wait(150);
  ok(!!card('다온다감자탕 포승점').querySelector('[data-food-note]') && card('다온다감자탕 포승점').textContent.includes('재검색'), '«확인 기록»을 한 번 더 눌러야 기록이 나온다');
  ok(!/삭제/.test(card('다온다감자탕 포승점').textContent), '등록자·수석이 아니면 삭제 단추가 없다');
  press(card('다온다감자탕 포승점').querySelector('[role="button"]')); await wait(150);
  // 묶음 알약
  press(btn(/^노걸대 부근 3$/)); await wait(200);
  ok(doc.querySelectorAll('[data-food-group]').length === 1 && cards().length === 3 && !!card('우미관화로구이'), '묶음 알약을 누르면 그 묶음만(노걸대 부근 3곳)');
  ok(/02:00까지 · 여는 시각 확인/.test(card('노걸대감자탕&짜글이 포승점').textContent) && card('노걸대감자탕&짜글이 포승점').getAttribute('data-food-state') === 'unknown', '노걸대 카드 알약에 마감 시각 «02:00까지 · 여는 시각 확인»(영업 중 아님)', card('노걸대감자탕&짜글이 포승점').textContent.slice(0, 120));
  // 돌려보냄 6 — 전화 링크에 초점을 두고 Enter 를 누르면 카드가 펼쳐지지 않는다(링크의 기본 동작 = 전화)
  const key = (el, k) => { const ev = new dom.window.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }); el.dispatchEvent(ev); return ev; };
  const um = () => card('우미관화로구이');
  const evTel = key(um().querySelector('a[data-food-tel]'), 'Enter'); await wait(150);
  ok(um().getAttribute('data-food-open') === '0' && !evTel.defaultPrevented, '전화 링크에서 Enter — 카드가 펼쳐지지 않고 링크 기본 동작(전화)을 막지 않는다', { open: um().getAttribute('data-food-open'), prevented: evTel.defaultPrevented });
  key(um().querySelector('[role="button"]'), 'Enter'); await wait(150);
  const opened = um().getAttribute('data-food-open') === '1';
  key(um().querySelector('[role="button"]'), ' '); await wait(150);
  ok(opened && um().getAttribute('data-food-open') === '0', '카드 머리에서 Enter·스페이스는 종전대로 펼치고 접는다');
  press(btn(/^노걸대 부근 3$/)); await wait(150);
  ok(cards().length === 50, '같은 알약을 다시 누르면 전부');
  // 음식 종류로 보기
  press(btn(/^음식 종류로 보기$/)); await wait(200);
  const tiles = [...doc.querySelectorAll('[data-food-groups="kind"] button')].map((b) => b.textContent.replace(/\s+/g, ''));
  ok(tiles.length === 9 && tiles[0] === '🍲국밥·탕10곳' && tiles[8] === '🏪편의점9곳' && [...doc.querySelectorAll('[data-food-group]')].map((s) => s.getAttribute('data-food-group')).join() === 'soup,noodle,rice,meat,sea,chicken,snack,west,cvs', '음식 종류로 보기 — 그림 타일 아홉과 곳 수', tiles);
  press(card('우성반점').querySelector('[role="button"]')); await wait(200);
  ok(F.FOOD_AREAS.map((a) => F.foodAreaJumpText(a.key, 5)).join('|') === '다온다 상가 부근 식당 5곳 모두 보기|장모님·순창식당 줄 식당 5곳 모두 보기|PCTC 앞 식당 5곳 모두 보기|평택항로 입구 식당 5곳 모두 보기|연암길·하만호길 식당 5곳 모두 보기|포승산단로·마린센터 식당 5곳 모두 보기|노걸대 부근 식당 5곳 모두 보기|보리밭·서해국수 부근 식당 5곳 모두 보기|여술3길·4길·여술로 식당 5곳 모두 보기|' && F.foodAreaJumpText('pctc', 1) === '' && !/부근 부근|앞 부근|줄 부근/.test(F.FOOD_AREAS.map((a) => F.foodAreaJumpText(a.key, 5)).join()), '이동 단추 글 — 묶음 이름 그대로(«PCTC 앞 식당 …»·«장모님·순창식당 줄 식당 …») · «그 외»와 한 곳뿐이면 단추 없음');
  press(card('조이분식').querySelector('[role="button"]')); await wait(200);
  const jp = card('조이분식').querySelector('[data-food-area-jump]');
  ok(!!jp && jp.textContent.trim() === 'PCTC 앞 식당 12곳 모두 보기', '종류 보기 조이분식 카드 — «PCTC 앞 식당 12곳 모두 보기»', jp && jp.textContent);
  press(card('우성반점').querySelector('[role="button"]')); await wait(200);
  const jump = card('우성반점').querySelector('[data-food-area-jump]');
  ok(!!jump && jump.textContent.trim() === '다온다 상가 부근 식당 6곳 모두 보기', '종류 보기에서 카드를 펼치면 «다온다 상가 부근 식당 6곳 모두 보기»', jump && jump.textContent);
  press(jump); await wait(200);
  ok(doc.querySelector('[data-food-groups="area"]') && doc.querySelectorAll('[data-food-group]').length === 1 && cards().length === 6 && !!card('자매홍어우렁쌈밥') && !!card('서해한식당'), '누르면 지역 보기로 바뀌어 그 부근 여섯 곳이 다 보인다');
  press(btn(/^다온다 상가 부근 6$/)); await wait(150);
  press(btn(/^지금 여는 곳만$/)); await wait(200);
  ok(cards().length === 38 && cards().every((x) => x.getAttribute('data-food-state') === 'open'), '«지금 여는 곳만» — 38곳 전부 여는 곳', cards().length);
  press(btn(/^지금 여는 곳만$/)); await wait(150);
  // 별점·한줄평·돌림판은 종전 함수 그대로
  press(card('우성반점').querySelector('[role="button"]')); await wait(100);
  if (!card('우성반점').querySelector('[data-food-detail]')) { press(card('우성반점').querySelector('[role="button"]')); await wait(150); }
  const w0 = (dom.window.__fbWrites || []).length;
  ok(w0 === 0, '보기만 하는 동안 쓰기 부름 0건', dom.window.__fbWrites);
  press(card('우성반점').querySelector('button[aria-label="별점 4"]')); await wait(100);
  const w = dom.window.__fbWrites || [];
  ok(w.length === 1 && w[0][0] === 'rate' && w[0][1] === by('우성반점').id && w[0][2] === '클로드' && w[0][3] === 4, '별 넷째를 누르면 fbRateFoodSpot(id, 이름, 4) 한 번', w);
  press(btn(/돌림판$/)); await wait(200);
  ok(/뭐 먹지 돌림판/.test(txt()), '돌림판 단추가 종전대로 열린다');
  press(btn(/^닫기$/)); await wait(100);
  dom.window.__renderFood('홍길동'); await wait(200);   // 픽스처 등록자는 가명(홍길동)이다
  press(btn(/^전체$/)); await wait(150);
  press(card('순창식당').querySelector('[role="button"]')); await wait(200);
  ok(/삭제/.test(card('순창식당').textContent) && /홍길동 추천/.test(card('순창식당').textContent), '등록자에게는 펼친 칸에 삭제 단추 · «홍길동 추천» 표');
  ok(errs.length === 0, '렌더 중 오류·경고 0건', errs.slice(0, 4));
  console.error = ce;
  dom.window.close();

  // ───────────────────────── ③ 소스·문서
  console.log('[7] 소스 · 버전 · 매뉴얼');
  // 돌려보냄 5 — 픽스처에 사람 이름이 없다(검수원 명단의 석 자 이름 · 가명 홍길동만 허용)
  const fixTxt = rd('tools/fixtures/food539_foodSpots.json');
  const staff = [...new Set((rd('src/staffList.js').match(/'[가-힣]{3,4}'/g) || []).map((x) => x.slice(1, -1)))].filter((x) => x !== '홍길동');
  const inFix = staff.filter((nm) => fixTxt.includes(nm));
  const adders = [...new Set(spots.map((s) => s.addedBy))].sort().join();
  ok(staff.length >= 30 && inFix.length === 0 && adders === '검수사,시드,홍길동', '픽스처에 검수원 명단의 이름이 하나도 없다 · 등록자는 시드·검수사(호칭)·홍길동(가명)뿐', { staff: staff.length, inFix, adders });
  // 돌려보냄 2회 3 — note 글 안의 휴대폰 번호(가게 전화 칸 tel 은 둔다)
  const MOB = /01[016789][-.\s]?\d{3,4}[-.\s]?\d{4}/g;
  const noteMob = spots.flatMap((s) => (String(s.note || '').match(MOB) || []).filter((x) => x !== '010-0000-0000').map((x) => s.name));
  const others = spots.flatMap((s) => ['area', 'hours', 'cat', 'name'].flatMap((k) => (String(s[k] || '').match(MOB) || []).map(() => s.name + '.' + k)));
  ok(noteMob.length === 0 && others.length === 0 && by('유정찌개마을').tel === '010-8715-0878', '픽스처 note 글에 휴대폰 번호가 없다(가린 자리 010-0000-0000) · 가게 전화 칸은 그대로', { noteMob, others });
  const FP = noCmt(rd('src/pages/FoodPage.jsx'));
  ok(/foodOpenState/.test(FP) && /foodGroupsOf/.test(FP) && !/getHours\(|getDay\(|휴무|익일|서동대로|여술/.test(FP), '화면에 영업 상태·지역 판정이 따로 없다(foodSpots.js 한 벌)');
  ok(!/s\.note\b[^}]*join|\[s\.area, s\.hours, s\.note\]/.test(FP) && (FP.match(/\{s\.note\}/g) || []).length === 1, '확인 기록을 그리는 자리는 «확인 기록» 칸 하나뿐');
  ok(/RouletteModal/.test(FP) && /spin=\(\[a-z\]\+\)/.test(FP) && /filterBySlot\(all, slot\)/.test(FP), '돌림판·?spin= 해시·끼니 거름이 그대로 있다');
  ok(verGe(curVer(rd('src/utils.js')), '5.40'), 'APP_VERSION TallyOne 5.40 이후');   // 5.41: 뒤 판도 통과(판 문구는 그 판의 연막이 본다)
  const note = (rd('src/utils.js').match(/export const APP_NOTE = '([^']*)'/) || [])[1] || '';
  ok(!/^5\.40 /.test(note) || (/맛집/.test(note) && (note.match(/[.!?](\s|$)/g) || []).length <= 2), 'APP_NOTE 가 맛집 수첩을 두 문장 이내로 알린다(5.40 판일 때 — 뒤 판은 자기 문구)', note);
  const HD = rd('src/data/helpData.js');
  ok(/title: '맛집 수첩 쓰는 법/.test(HD) && /지역으로 보기/.test(HD) && /음식 종류로 보기/.test(HD) && /확인 기록/.test(HD) && /지금 여는 곳만/.test(HD), '매뉴얼(helpData)에 «맛집 수첩 쓰는 법»');
  ok(/평택항 맛집 수첩[^\n]*지역/.test(rd('src/data/featureIndex.js')), '기능 색인(featureIndex) 맛집 수첩 설명에 지역 보기');
  ok(/hash = '#\/food'/.test(rd('src/App.jsx')) && /route\.name === 'food'/.test(rd('src/App.jsx')) && /#\/food\?spin=/.test(rd('src/components/SearchPanel.jsx')) && /go\('#\/food'\)/.test(rd('src/pages/AuxPage.jsx')), '맛집 화면으로 가는 길(App 라우트 · 통합검색 ?spin= · 보조기능 카드)이 그대로다');

  console.log(bad ? `\n✗ 5.40 맛집 수첩 한눈에 보기 연막검사 — 통과 ${n - bad} · 실패 ${bad}` : `\n✓ 5.40 맛집 수첩 한눈에 보기 연막검사 — 통과 ${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('  FAIL 연막검사가 던졌다 — ' + (e && e.stack || e)); process.exit(1); });
