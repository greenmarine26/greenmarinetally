// 5.44-03 카톡 보고를 보낸 사람이 수석검수면 호기 등록·교대 기록·그 조 작업자(AI 칩)를 만들지 않는다 — 연막검사
//   검수사 2026-12-08 03:40 «카톡에 수석이 있다고해서 호기에 등록이 되면 안됩니다.»
//   수석 판정은 equipHold.isChiefDuty 한 벌(직책 «수석검수» · staffList.displayRole). 일반 검수원은 종전 그대로. 미르 등록·앱 호기 단추는 건드리지 않는다.
//   실자료 OBWH 2807E info 고정본(fixtures_kakaocrew53503.json · 2026-12-02 GET) 위에서 돈다. 실 Firebase 에 쓰지 않는다.
import fs from 'fs';
import { kakaoCrewRegOf, kakaoWorkPlanOf, kakaoPlan, kakaoCrewPresenceOf, kakaoCrewSweepOf } from '../src/kakaoLive.js';
import { aiCrewOf, crewNameAt } from '../src/utils.js';
import { isChiefDuty } from '../src/equipHold.js';
import { setServerRoles } from '../src/staffList.js';
let fail = 0; const ok = (c, m, d) => { console.log(`${c ? '✓' : '✗'} ${m}${!c && d !== undefined ? ' — ' + JSON.stringify(d) : ''}`); if (!c) fail++; };
const info = JSON.parse(fs.readFileSync(new URL('./fixtures_kakaocrew53503.json', import.meta.url), 'utf8'));
const T = (h) => Date.parse(`2026-12-02T${h}:00+09:00`);
const KEY = 'OBWH_2807E', SK = '12-02 주간';
const P = (p) => `voyages/${KEY}/info/${p}`;
const crewKeys = (patch) => Object.keys(patch).filter((p) => /\/info\/(craneCrew|crewPoolLog|crewPresent)\//.test(p));

console.log('[0] 판정 한 벌');
ok(isChiefDuty('이강익') && isChiefDuty('전우수') && !isChiefDuty('김성일') && !isChiefDuty('이형출') && !isChiefDuty('박진우'), '수석검수 = 이강익·전우수(코드 명단) · 부수석 김성일·일반 이형출·박진우 아님');
const kl = fs.readFileSync(new URL('../src/kakaoLive.js', import.meta.url), 'utf8');
const ut = fs.readFileSync(new URL('../src/utils.js', import.meta.url), 'utf8');
ok(/import \{[^}]*\bisChiefDuty\b[^}]*\} from '\.\/equipHold\.js'/.test(kl) && /import \{[^}]*\bisChiefDuty\b[^}]*\} from '\.\/equipHold\.js'/.test(ut), 'kakaoLive·utils 모두 equipHold.isChiefDuty 를 불러 쓴다(판정 두 벌 금지)');
ok(!/===?\s*['"`][^'"`]*수석검수|\/[^\/\n]*수석검수[^\/\n]*\/[gimsuy]*\.test|displayRole|getStaffRole/.test(kl.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '')), 'kakaoLive 코드에 «수석검수» 직책 비교·displayRole 을 따로 두지 않는다(알림 글자는 됨)');

console.log('[1] 수석 카톡 시작 보고 — 빈 호기에 조 등록 안 함 · 이유는 notes');
{
  const r = kakaoCrewRegOf({ key: KEY, info }, [{ equip: '1호기', by: '그린마린 이강익', ts: T('10:45') }], T('11:35'));
  ok(crewKeys(r.patch).length === 0, '이강익 1호기 시작 보고 → craneCrew 안 씀', r.patch);
  ok(r.notes.some((n) => /이강익/.test(n) && /수석/.test(n) && /호기 기록 안 함/.test(n)), 'notes 에 «수석검수라 호기 기록 안 함» 이유', r.notes);
  ok(!r.said.length, 'said(쓴 것) 없음');
}
console.log('[2] 수석 카톡 보고 — 등록된 호기에 교대 기록 안 함');
{
  const i2 = { ...info, craneCrew: { [SK]: { '1호기': { name: '이형출', at: T('08:00'), src: 'kakao' } } } };
  const r = kakaoCrewRegOf({ key: KEY, info: i2 }, [{ equip: '1호기', by: '이강익', ts: T('12:30') }], T('13:00'));
  ok(crewKeys(r.patch).length === 0 && r.notes.some((n) => /수석/.test(n)), '이형출 1호기 위에 이강익 보고 → crewPoolLog 안 씀 · 이유 notes', r);
  ok(crewNameAt(i2, T('12:40'), '1호기') === '이형출', '1호기는 그대로 이형출');
}
console.log('[3] 일반 검수원 종전 그대로');
{
  const r = kakaoCrewRegOf({ key: KEY, info }, [{ equip: '1호기', by: '그린마린 이형출', ts: T('10:45') }, { equip: '2호기', by: '이강익', ts: T('10:50') }, { equip: '2호기', by: '이종부', ts: T('10:52') }], T('11:35'));
  ok(r.patch[P(`craneCrew/${SK}/1호기`)]?.name === '이형출' && r.patch[P(`craneCrew/${SK}/2호기`)]?.name === '이종부', '이형출 1호기 · 이종부 2호기 등록(사이에 낀 수석 글은 빠짐)', r.patch);
  const i3 = { ...info, craneCrew: { [SK]: { '1호기': { name: '이형출', at: T('08:00'), src: 'kakao' } } } };
  const r3 = kakaoCrewRegOf({ key: KEY, info: i3 }, [{ equip: '1호기', by: '박진우', ts: T('12:30') }], T('13:00'));
  ok(Object.values(r3.patch).some((v) => v && v.name === '박진우' && v.from === '이형출'), '박진우 1호기 교대 기록 종전대로', r3.patch);
}
console.log('[4] 계획 한 회차(kakaoWorkPlanOf) — 수석 글로 등록 안 됨, 보고 줄은 종전');
{
  const m = (id, hm, who, body) => ({ id, ts: T(hm), ymd: '2026-12-02', hm, who, body, dated: true });
  const r = kakaoWorkPlanOf({ key: KEY, info, reports: {}, activeWork: {} }, [m('a', '10:40', '그린마린 이강익', '1호기 양하시작'), m('b', '10:44', '그린마린 이종부', '2호기 양하시작')], T('11:00'));
  ok(!r.patch[P(`craneCrew/${SK}/1호기`)] && r.patch[P(`craneCrew/${SK}/2호기`)]?.name === '이종부', '1호기(이강익) 등록 없음 · 2호기 이종부 등록', crewKeys(r.patch));
  ok(Object.keys(r.patch).some((p) => /\/reports\//.test(p) && r.patch[p].equip === '1호기'), '수석이 알린 1호기 양하 시작 보고 자체는 종전대로 들어감(등록만 막음)');
  ok(!r.patch[P(`crewPresent/${SK}/이강익`)] && r.patch[P(`crewPresent/${SK}/이종부`)], '그 조 작업자(crewPresent)에 이강익 없음 · 이종부 있음');
  ok(r.notes.some((n) => /이강익/.test(n) && /수석/.test(n)), 'notes 에 수석 이유', r.notes);
}
console.log('[5] 그 조 작업자(crewPresent) — 직함 없이 이름만 와도 수석은 안 셈');
{
  const r = kakaoCrewPresenceOf({ key: KEY, info }, [{ ts: T('14:00'), who: '그린마린 이강익', body: '수고하세요' }, { ts: T('14:01'), who: '박진우', body: '네' }], T('14:40'));
  ok(Object.keys(r.patch).map((p) => p.split('/').pop()).join() === '박진우', 'crewPresent 는 박진우만', r.patch);
}
console.log('[6] 상황판 AI 칩 — 이미 적힌 수석(옛 자료)도 작업자로 안 나옴');
{
  const infoP = { ...info, crewPresent: { [SK]: { 이강익: { at: T('10:00'), src: 'kakao' }, 박진우: { at: T('14:31'), src: 'kakao' } } } };
  ok(aiCrewOf(infoP, T('14:40')).join() === '박진우', '호기 칸 있는 상황판 — 박진우만', aiCrewOf(infoP, T('14:40')));
  ok(aiCrewOf(infoP, T('14:40'), [], { includeCranes: true }).join() === '박진우', '폰 카드(includeCranes) — 박진우만');
}
console.log('[7] 수집기 헬퍼 자리 — 서버 직책 없이(staff 는 이름만) 코드 명단으로 판정');
{
  setServerRoles({});
  const kakao = { k1: { room: '연태 11/4', kind: 'crew', who: '그린마린 이강익', at: T('10:40'), body: '1호기 양하시작' } };
  for (const staff of [['이강익', '이형출', '박진우'], [], undefined]) {
    const r = kakaoPlan({ nowMs: T('11:00'), rooms: [], seen: {}, ...(staff ? { staff } : {}), voyages: [{ key: KEY, info, kakao, has: { discharge: true }, reports: {}, reports_deleted: {}, activeWork: {} }] });
    ok(crewKeys(r.patch).length === 0 && r.notes.some((n) => /수석/.test(n)), `쓸기 회차 staff=${staff ? JSON.stringify(staff) : '없음'} → 수석 등록·작업자 없음 · 이유 notes`, { k: crewKeys(r.patch), n: r.notes });
  }
  const r2 = kakaoPlan({ nowMs: T('11:00'), rooms: [{ title: '연태 11/4', text: '2026년 12월 2일 수요일\n[그린마린 이강익] [오전 10:40] 1호기 양하시작\n[그린마린 이종부] [오전 10:44] 2호기 양하시작\n' }], seen: { '연태 11/4': [] }, staff: ['이강익', '이종부'], voyages: [{ key: KEY, info, kakao: {}, has: { discharge: true }, reports: {}, reports_deleted: {}, activeWork: {} }] });
  ok(!r2.patch[P(`craneCrew/${SK}/1호기`)] && r2.patch[P(`craneCrew/${SK}/2호기`)]?.name === '이종부' && !r2.patch[P(`crewPresent/${SK}/이강익`)], '새 글 회차 — 이강익 등록·작업자 없음 · 이종부 등록', crewKeys(r2.patch));
  //  서버가 직책을 바꿔 준 경우(앱 안 — setServerRoles 가 채움)에도 같은 한 벌을 따른다
  setServerRoles({ 이형출: { name: '이형출', role: '과장(수석검수)' } });
  const r3 = kakaoCrewRegOf({ key: KEY, info }, [{ equip: '1호기', by: '이형출', ts: T('10:45') }], T('11:35'));
  ok(crewKeys(r3.patch).length === 0, '서버 직책이 수석검수면 앱 안에서도 같은 판정(isChiefDuty 한 벌)');
  setServerRoles({});
}
console.log('[8] 미르 등록·앱 호기 단추는 건드리지 않음');
{
  const ct = fs.readFileSync(new URL('../src/crewTimed.js', import.meta.url), 'utf8');
  ok(!/isChiefDuty/.test(ct), 'crewTimed(미르 시각 교대) 에는 수석 막기 없음');
  ok(/APP_VERSION = 'TallyOne 5\.44-03'/.test(ut), "APP_VERSION 'TallyOne 5.44-03'");
  // 5.45: 다음 판에서도 돈다 — 지금 판이 5.44-03 이 아니면 앞 판 주석의 5.44-03 알림 글을 본다
  const note = (ut.match(/export const APP_NOTE = '(\[수석\] 5\.44-03 [^']*)'/) || ut.match(/^\/\/ \(앞 판\) APP_NOTE = '(\[수석\] 5\.44-03 [^']*)'/m) || [])[1] || '';
  ok(/^\[수석\] 5\.44-03 /.test(note) && (note.match(/[.!?](\s|$)/g) || []).length <= 2 && !/['\/|&]/.test(note), 'APP_NOTE «[수석] 5.44-03 …» 두 문장 이내 · sed 를 깨는 글자 없음', note);
  ok(/node tools\/smoke_kakaochief54403\.mjs/.test(fs.readFileSync(new URL('../build.sh', import.meta.url), 'utf8')), 'build.sh 가 이 연막을 돌린다');
}
console.log(fail ? `✗ ${fail}건 실패` : '✓ smoke_kakaochief54403 통과'); process.exit(fail ? 1 : 0);
