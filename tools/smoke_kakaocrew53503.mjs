// 5.35-03 카톡 보고 → 호기 검수원 기록(조 등록·교대) 연막검사 — 실자료 OBWH 2807E info(2026-12-02 11:35 GET) · 보고 2건(10:42 2호기 이종부 · 10:45 1호기 이형출)
import fs from 'fs';
import { kakaoCrewRegOf, kakaoWorkPlanOf, kakaoCrewSweepOf, kakaoPlan, kakaoCrewPresenceOf, kakaoStaffName } from '../src/kakaoLive.js';
import { crewNameAt, craneBoardOf, aiCrewOf } from '../src/utils.js';
let fail = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) fail++; };
const info = JSON.parse(fs.readFileSync(new URL('./fixtures_kakaocrew53503.json', import.meta.url), 'utf8'));
const T = (h) => Date.parse(`2026-12-02T${h}:00+09:00`);
const reports = { [T('10:42')]: { type: 'work_status', action: 'discharge_start', equip: '2호기', by: '이종부', via: 'kakao', ts: T('10:42') }, [T('10:45')]: { type: 'work_status', action: 'discharge_start', equip: '1호기', by: '이형출', via: 'kakao', ts: T('10:45') } };
const voy = { key: 'OBWH_2807E', info, reports, activeWork: {} };
// ① 이미 앱에 있는 카톡 시작 보고 → 조 등록 둘(새 글이 없어도 같은 계획이 채운다)
const p1 = kakaoWorkPlanOf(voy, [], T('11:35'));
const r1 = p1.patch['voyages/OBWH_2807E/info/craneCrew/12-02 주간/1호기'], r2 = p1.patch['voyages/OBWH_2807E/info/craneCrew/12-02 주간/2호기'];
ok(r1 && r1.name === '이형출' && r1.at === T('08:00') && r1.src === 'kakao', '1호기 이형출 조 등록(조 시작 08:00 으로 — 미르 등록과 같은 규칙 · src kakao)');
ok(r2 && r2.name === '이종부' && r2.src === 'kakao', '2호기 이종부 조 등록');
ok(Object.keys(p1.patch).every((p) => /\/info\/craneCrew\//.test(p)), '보고는 다시 안 씀 — 등록만');
// ② 교대 — 보고마다 그 시각 그 호기 사람
const inf = (patch, base) => { const o = { ...base, craneCrew: JSON.parse(JSON.stringify(base.craneCrew || {})), crewPoolLog: { ...(base.crewPoolLog || {}) } }; for (const [p, v] of Object.entries(patch)) { const s = p.split('/'); if (s[3] === 'craneCrew') (o.craneCrew[s[4]] ||= {})[s[5]] = v; else if (s[3] === 'crewPoolLog') o.crewPoolLog[s[4]] = v; } return o; };
const sig = [{ equip: '2호기', by: '이종부', ts: T('10:42') }, { equip: '1호기', by: '이형출', ts: T('10:45') }, { equip: '1호기', by: '박진우', ts: T('12:30') }, { equip: '2호기', by: '이형출', ts: T('13:30') }, { equip: '1호기', by: '그린마린 이종부 과장', ts: T('15:00') }];
const p2 = kakaoCrewRegOf({ key: 'OBWH_2807E', info }, sig, T('15:35'));
const i2 = inf(p2.patch, info);
ok(crewNameAt(i2, T('11:00'), '1호기') === '이형출' && crewNameAt(i2, T('11:00'), '2호기') === '이종부', '11:00 1호기 이형출 · 2호기 이종부');
ok(crewNameAt(i2, T('12:40'), '1호기') === '박진우', '12:40 1호기 박진우(교대)');
ok(crewNameAt(i2, T('13:40'), '2호기') === '이형출', '13:40 2호기 이형출(1호기에서 옮김)');
ok(crewNameAt(i2, T('15:10'), '1호기') === '이종부', '15:10 1호기 이종부(그린마린·과장 떼고)');
ok(Object.keys(kakaoCrewRegOf({ key: 'OBWH_2807E', info: i2 }, sig, T('15:35')).patch).length === 0, '다시 돌려도 더 쓰지 않음');
// ③ 앱에서 등록한 칸은 덮지 않는다 · 이름 아닌 것은 안 적음 · 14시간 밖은 안 봄
const i3 = { ...info, craneCrew: { '12-02 주간': { '1호기': { name: '이형출', at: T('08:00') } } } };
const p3 = kakaoCrewRegOf({ key: 'OBWH_2807E', info: i3 }, [{ equip: '1호기', by: '이형출', ts: T('10:45') }, { equip: '2호기', by: '1234', ts: T('10:50') }, { equip: '2호기', by: '이종부', ts: T('10:42') - 15 * 3600000 }], T('11:35'));
ok(Object.keys(p3.patch).length === 0 && p3.notes.some((n) => /사람 이름으로 읽히지 않아/.test(n)), '같은 사람·숫자 이름·지난 보고는 안 씀');
// ④ 감사 상-1 — 늦은 카톡 첫 등록이 다른 호기의 교대 기록을 되돌리지 않는다
const i4 = { ...info, craneCrew: { '12-02 주간': { '2호기': { name: '이종부', at: T('08:00') } } }, crewPoolLog: { [`${T('12:00')}_2`]: { at: T('12:00'), equip: '2호기', name: '박진우', from: '이종부' } } };
const p4 = kakaoCrewRegOf({ key: 'OBWH_2807E', info: i4 }, [{ equip: '1호기', by: '이형출', ts: T('13:00') }], T('14:30'));
ok(crewNameAt(inf(p4.patch, i4), T('14:00'), '2호기') === '박진우' && crewNameAt(inf(p4.patch, i4), T('14:00'), '1호기') === '이형출', '상-1 늦은 등록이 2호기 박진우 교대를 안 되돌림');
// ⑤ 감사 상-2 — 대신 알림(20분 안 다른 호기 · 그 시각 다른 호기 사람)은 교대로 안 봄
const i5 = { ...info, craneCrew: { '12-02 주간': { '1호기': { name: '이형출', at: T('08:00') }, '2호기': { name: '이종부', at: T('08:00') } } } };
const p5 = kakaoCrewRegOf({ key: 'OBWH_2807E', info: i5 }, [{ equip: '1호기', by: '이형출', ts: T('08:05') }, { equip: '2호기', by: '이형출', ts: T('08:10') }, { equip: '1호기', by: '이형출', ts: T('09:00') }, { equip: '2호기', by: '이형출', ts: T('10:00') }], T('10:30'));
ok(Object.keys(p5.patch).length === 0, '상-2 대신 알림으로 1호기가 비지 않음');
// ⑥ 감사 중-1 — 관리자로 떠난 칸은 덮지 않음
const i6 = { ...info, craneCrew: { '12-02 주간': { '1호기': { name: '김성일', at: T('08:00'), leftAt: T('12:00'), leftAs: 'admin' } } } };
ok(Object.keys(kakaoCrewRegOf({ key: 'OBWH_2807E', info: i6 }, [{ equip: '1호기', by: '김성일', ts: T('10:00') }], T('13:00')).patch).length === 0, '중-1 관리자로 떠난 칸 그대로');
// ⑦ 감사 중-2 — 조 사이 07:30 글은 전날 야간에 소급 등록 안 함 · 하-2 호칭 낱말 · 연태만
ok(Object.keys(kakaoCrewRegOf({ key: 'OBWH_2807E', info }, [{ equip: '1호기', by: '이형출', ts: T('07:30') }, { equip: '2호기', by: '수석', ts: T('10:00') }], T('10:30')).patch).length === 0, '중-2 조 사이 글 · 하-2 «수석» 은 안 적음');
ok(Object.keys(kakaoCrewRegOf({ key: 'RZOR_R133E', info }, sig, T('15:35')).patch).length === 0, '연태(OBWH)만 — 일조 등 다른 배는 안 적음');
// ⑧ 한 글에 호기 둘 · 컨번호 글(데미지·실오류)은 그 컨의 완료 호기로
const msg = (id, hm, who, body) => ({ id, ts: T(hm), ymd: '2026-12-02', hm, who, body, dated: true });
const v8 = { key: 'OBWH_2807E', info, reports: {}, activeWork: {}, cnEquip: { CAAU4287710: { equip: '1호기' } } };
const p8 = kakaoWorkPlanOf(v8, [msg('a', '10:50', '그린마린 박진우', '1,2호기 양하시작'), msg('b', '11:00', '그린마린 이형출', 'CAAU 428771 0 데미지 사진 보냅니다')], T('11:30'));
const c8 = p8.patch['voyages/OBWH_2807E/info/craneCrew/12-02 주간/1호기'];
ok(c8 && c8.name === '이형출' && !p8.patch['voyages/OBWH_2807E/info/craneCrew/12-02 주간/2호기'], '«1,2호기» 는 안 쓰고 데미지 컨 CAAU4287710(1호기)로 이형출 등록');
// ⑨ 쓸기 — 새 글이 없어도 이미 읽어 둔 검수사방 줄(실 OBWH 2807E kakao 노드 12:3x)로 등록(검수사 12:38 «저랑 클로드는 항상 언제나 있는것은 아니니까요»)
const kakao = JSON.parse(fs.readFileSync(new URL('./fixtures_kakaocrew53503_kakao.json', import.meta.url), 'utf8'));
const sw = kakaoPlan({ nowMs: T('12:40'), rooms: [], seen: {}, voyages: [{ key: 'OBWH_2807E', info, kakao, has: { discharge: true }, reports: {}, reports_deleted: {}, activeWork: {} }] });
ok(sw.patch['voyages/OBWH_2807E/info/craneCrew/12-02 주간/1호기']?.name === '이형출' && sw.patch['voyages/OBWH_2807E/info/craneCrew/12-02 주간/2호기']?.name === '이종부' && Object.keys(sw.patch).filter((p) => !/\/crewPresent\//.test(p)).length === 2, '새 글 없는 회차에도 쓸기로 1호기 이형출 · 2호기 이종부(보고·줄은 다시 안 씀)');
ok(Object.keys(kakaoCrewSweepOf({ key: 'RZOR_R133E', info, kakao }, T('12:40')).patch).length === 0, '쓸기도 연태만');
// ⑩ 5.35-05 수석 상황판 호기 칸 — 앱에 없는 사람도 카톡 등록으로 이름(검수사 13:38 «이형출은 보이는데 이종부는 어디에 있나요?») · 호기 단추로만 등록하고 로그아웃한 사람은 4.87-07 그대로 빠짐
const T2 = (h) => Date.parse(`2026-12-02T${h}:00+09:00`);
const infoB = { ...info, craneCrew: { '12-02 주간': { '1호기': { name: '이형출', at: T2('08:00'), src: 'kakao' }, '2호기': { name: '이종부', at: T2('08:00'), src: 'kakao' } } } };
const comp = { AAAU0000001: { at: T2('11:00'), equip: '1호기', by: '', src: 'term' }, AAAU0000002: { at: T2('11:05'), equip: '2호기', by: '', src: 'term' } };
const vb = { info: infoB, discharge: { completed: comp, records: {} } };
const bd = craneBoardOf(vb, [{ name: '이형출', equip: '1호기' }], null, T2('13:40'), { roster: { 이형출: { loggedIn: true, here: true, no: 1 } } });
ok(bd.find((c) => c.no === 2)?.name === '이종부' && bd.find((c) => c.no === 2)?.nameAi === true && bd.find((c) => c.no === 1)?.name === '이형출' && !bd.find((c) => c.no === 1)?.nameAi, '상황판 2호기 이종부 AI(카톡 등록 · 로그인 안 함) · 1호기 이형출(로그인 · AI 표기 없음)');
ok(/showAi && \(!c\.name \|\| c\.nameAi\) && <span[^>]*data-crane-ai/.test(fs.readFileSync(new URL('../src/components/BoardParts.jsx', import.meta.url), 'utf8')), '상황판 호기 칸에 AI 표기');   // 호기 칸은 두 화면이 같이 쓰는 BoardParts
// 검수사 예 — «ATPR 4호기 김성일 2호기 송제욱»(미르 등록): 김성일 로그인 · 송제욱 로그인 안 함 → 송제욱만 AI
const vb3 = { info: { ...infoB, craneCrew: { '12-02 주간': { '4호기': { name: '김성일', at: T2('08:00'), src: 'mir' }, '2호기': { name: '송제욱', at: T2('08:00'), src: 'mir' } } } }, discharge: { completed: { AAAU0000003: { at: T2('11:00'), equip: '4호기', by: '', src: 'term' }, AAAU0000004: { at: T2('11:05'), equip: '2호기', by: '', src: 'term' } }, records: {} } };
const bd3 = craneBoardOf(vb3, [], null, T2('13:40'), { roster: { 김성일: { loggedIn: true, here: true, no: 4 } } });
ok(bd3.find((c) => c.no === 4)?.name === '김성일' && !bd3.find((c) => c.no === 4)?.nameAi && bd3.find((c) => c.no === 2)?.name === '송제욱' && bd3.find((c) => c.no === 2)?.nameAi === true, '미르 등록 — 김성일(로그인) 표기 없음 · 송제욱(로그인 안 함) AI');
const vb2 = { info: { ...infoB, craneCrew: { '12-02 주간': { '2호기': { name: '김철수', at: T2('08:00') } } } }, discharge: { completed: comp, records: {} } };
ok(!craneBoardOf(vb2, [], null, T2('13:40'), { roster: { 김철수: { loggedIn: false, here: false, no: 0 } } }).find((c) => c.no === 2)?.name, '호기 단추로 등록하고 로그아웃한 사람은 이름이 빠짐(4.87-07)');
// 감사 지적 — 카페리 지난 날 카톡 등록은 다음 날 안 붙음 · 관리자로 떠난 칸은 떠난 뒤 안 붙음 · 새 조 첫 실적 전에도 지금 조 카톡 등록
const TD = (d, h) => Date.parse(`2026-12-${d}T${h}:00+09:00`);
const cmp = (arr) => Object.fromEntries(arr.map(([cn, at, eq]) => [cn, { at, equip: eq, by: '', src: 'term' }]));
ok(!craneBoardOf({ info: { vsl: 'OBWH', craneCrew: { '12-01 주간': { '2호기': { name: '이종부', at: TD('01', '08:00'), src: 'kakao' } } } }, discharge: { completed: cmp([['A2', TD('01', '15:05'), '2호기']]), records: {} } }, [], null, TD('02', '10:00'), { roster: {} })[0].name, '카페리 어제 카톡 등록은 오늘 안 붙음');
ok(!craneBoardOf({ info: { vsl: 'OBWH', craneCrew: { '12-02 주간': { '2호기': { name: '이종부', at: TD('02', '08:00'), src: 'kakao', leftAs: 'admin', leftAt: TD('02', '12:00') } } } }, discharge: { completed: cmp([['A2', TD('02', '11:05'), '2호기']]), records: {} } }, [], null, TD('02', '13:00'), { roster: {} })[0].name, '관리자로 떠난 칸은 떠난 뒤 안 붙음');
const bdD = craneBoardOf({ info: { vsl: 'SWSP', craneCrew: { '12-01 야간': { '2호기': { name: '김성일', at: TD('01', '19:00') } }, '12-02 주간': { '2호기': { name: '이종부', at: TD('02', '08:00'), src: 'kakao' } } } }, discharge: { completed: cmp([['A2', TD('02', '05:05'), '2호기']]), records: {} } }, [], null, TD('02', '08:20'), { roster: {} });
ok(bdD[0].name === '이종부' && bdD[0].nameAi === true, '주야 배 새 조 첫 실적 전에도 지금 조 카톡 등록 이종부 AI');
const bdK = craneBoardOf({ info: { vsl: 'OBWH', craneCrew: { '12-02 주간': { '2호기': { name: '이종부', at: TD('02', '08:00'), src: 'kakao' } } } }, discharge: { completed: cmp([['A2', TD('02', '22:20'), '2호기']]), records: {} } }, [], null, TD('02', '22:30'), { roster: {} });
ok(bdK[0].name === '이종부', '카페리 아침 등록으로 밤 22:30 까지 이어 일하면 이름 유지(재감사 중-하 1)');
// ⑪ 5.35-06 — 카톡만 쓰는 세 번째 작업자(박진우 14:31 «우측 데미지(돌출)» — 호기·컨번호 없음)는 호기 칸이 아니라 «박진우 AI (대기)»
const kk2 = { ...kakao, p1: { room: '연태 11/4', kind: 'crew', who: '그린마린 박진우', at: Date.parse('2026-12-02T14:31:00+09:00'), body: '우측 데미지(돌출)' } };
const sw2 = kakaoCrewSweepOf({ key: 'OBWH_2807E', info, kakao: kk2, reports: {} }, Date.parse('2026-12-02T14:40:00+09:00'));
const pres = Object.entries(sw2.patch).filter(([p]) => /\/crewPresent\//.test(p)).map(([p]) => p.split('/').pop()).sort();
ok(pres.join() === '박진우,이종부,이형출', '그 조 검수사방에서 말한 세 사람이 작업자로 — ' + pres.join());
ok(!Object.keys(sw2.patch).some((p) => /craneCrew\/.*박진우|crewPoolLog/.test(p) || (sw2.patch[p] && sw2.patch[p].name === '박진우')), '호기·컨번호 없는 박진우 글로는 호기를 정하지 않음');
const infoP = { ...info, crewPresent: { '12-02 주간': { 이형출: { at: 1 + Date.parse('2026-12-02T10:45:00+09:00') }, 이종부: { at: Date.parse('2026-12-02T10:42:00+09:00') }, 박진우: { at: Date.parse('2026-12-02T14:31:00+09:00') } } } };
ok(aiCrewOf({ ...infoP, craneCrew: { '12-02 주간': { '1호기': { name: '이형출', at: Date.parse('2026-12-02T08:00:00+09:00'), src: 'kakao' }, '2호기': { name: '이종부', at: Date.parse('2026-12-02T08:00:00+09:00'), src: 'kakao' } } } }, Date.parse('2026-12-02T14:40:00+09:00')).join() === '박진우', '상황판 대기 줄 — 호기에 등록된 이형출·이종부는 빼고 박진우만');
const pq = kakaoCrewPresenceOf({ key: 'OBWH_2807E', info }, [{ ts: Date.parse('2026-12-02T14:31:00+09:00'), who: '김성일', body: '수고하세요' }, { ts: Date.parse('2026-12-02T14:32:00+09:00'), who: '그린마린 홍길동 수석', body: 'ㅇㅋ' }, { ts: Date.parse('2026-12-02T14:33:00+09:00'), who: '그린마린 박진우', body: '몇대 남았나요?' }], Date.parse('2026-12-02T14:40:00+09:00'));
ok(Object.keys(pq.patch).map((p) => p.split('/').pop()).join() === '박진우', '검수사 본인·직함 붙은 수석은 작업자로 안 셈 · 박진우 질문 글은 셈');
ok(aiCrewOf(infoP, Date.parse('2026-12-03T10:00:00+09:00')).length === 0, '다음 날은 안 보임');
ok(aiCrewOf({ ...infoP, craneCrew: { '12-02 주간': { '2호기': { name: '이종부', at: Date.parse('2026-12-02T08:00:00+09:00'), src: 'kakao' } } } }, Date.parse('2026-12-02T14:40:00+09:00'), ['이형출'], { includeCranes: true }).join() === '이종부,박진우', '폰 카드(호기 칸 없음)는 호기에 있는 이종부도 AI 로 — 라이브 16:59 폰 카드에 이종부가 안 보이던 것');
ok(Object.keys(kakaoCrewPresenceOf({ key: 'RZOR_R133E', info }, [{ ts: Date.parse('2026-12-02T14:31:00+09:00'), who: '박진우', body: 'x' }], Date.parse('2026-12-02T14:40:00+09:00')).patch).length === 0, '연태만');
{ const cd = fs.readFileSync(new URL('../src/pages/ChiefDashboard.jsx', import.meta.url), 'utf8'); ok(/data-ai-crew/.test(cd) && (cd.match(/showAi=\{canSeeKakaoRoom\(inspector\)\}/g) || []).length === 3 && (cd.match(/\{showAi && aiCrew\.filter\(/g) || []).length === 2, 'AI 표기는 검수사·클로드 화면에만(검수사 14:45 «AI건은 클로드와 저만 알아야») · AI 대기 줄도 검수사·클로드만(14:46 «수석도 사용자이고 검수원도 사용자일뿐입니다»)'); }
{ const r = kakaoPlan({ nowMs: Date.parse('2026-12-02T15:50:00+09:00'), rooms: [{ title: '연태 11/4', text: '2026년 12월 2일 수요일\n[그린마린 이종부] [오후 3:49] 2호기 양하재개\n' }], seen: { '연태 11/4': [] }, voyages: [{ key: 'OBWH_2807E', info, kakao: kk2, has: { discharge: true }, reports: {}, reports_deleted: {}, activeWork: {} }] });
  ok(['이형출', '이종부', '박진우'].every((n) => r.patch[`voyages/OBWH_2807E/info/crewPresent/12-02 주간/${n}`]), '새 글이 있는 회차에도 앞서 말한 박진우까지 그 조 작업자로(5.35-07 — 실측 15:52 crewPresent 비어 있던 것)'); }
// ⑫ 5.35-09 — 서버 명단이 오면 명단 이름만(라이브 19:04 카톡 별명 «연지사랑»이 작업자로 적힌 것)
ok(kakaoStaffName('연지사랑', ['이형출', '박진우']) === '' && kakaoStaffName('이형출', ['이형출']) === '이형출' && kakaoStaffName('그린마린 박진우'.replace(/^그린마린\s*/, ''), ['박진우']) === '박진우', '명단에 없는 카톡 별명은 작업자로 안 적음');
{ const r = kakaoPlan({ nowMs: Date.parse('2026-12-02T18:00:00+09:00'), rooms: [], seen: {}, staff: ['이형출', '이종부', '박진우'], voyages: [{ key: 'OBWH_2807E', info, kakao: { ...kk2, q: { room: '연태 11/4', kind: 'crew', who: '연지사랑', at: Date.parse('2026-12-02T17:58:00+09:00'), body: '수고하셨습니다' } }, has: { discharge: true }, reports: {}, reports_deleted: {}, activeWork: {} }] });
  ok(!Object.keys(r.patch).some((p) => /연지사랑/.test(p)) && r.patch['voyages/OBWH_2807E/info/crewPresent/12-02 주간/박진우'], '쓸기도 명단 이름만 — 연지사랑 안 적고 박진우는 적음'); }
ok(!fs.readFileSync(new URL('../src/kakaoLive.js', import.meta.url), 'utf8').includes('canSeeKakaoRoom(inspector)'), '판정 모듈에 화면 판정 섞지 않음');
console.log(fail ? `✗ ${fail}건 실패` : '✓ smoke_kakaocrew53503 통과'); process.exit(fail ? 1 : 0);
