// 미르 야드 상황 연막검사 (3.69 / ConeOne 2.58) — 실소스 번들(mirCore.entry) + 실데이터(2026-09-29 17:01 PCTC·PNCT 야드 현황 스냅샷, KBTR 2606E 보관본, DJCF/PCSZ 컨 대조)로 [mirYard] 절을 잰다.
//   검수사 2026-09-29 «미르에게 질문 야드 바빠(뻐)?, 야드 복잡해?,왜 차 안와? 반입 반출 차량등 확인하고 알려주기» · «야드 상황을 알고 작업이 느린 이유 설명등» · «그건 그시간이후의 추이상황입니다».
//   node tools/smoke_yard.cjs <mirCore 번들> <저장소 루트>
const fs = require('fs');
const path = require('path');
const OUT = process.argv[2];
const ROOT = process.argv[3] || process.cwd();
if (!OUT) { console.error('✗ 번들 경로가 없다'); process.exit(1); }
global.window = { addEventListener() {}, dispatchEvent() { return true; }, __fbShipBayDict: {} };
global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
global.document = { addEventListener() {}, dispatchEvent() { return true; }, querySelector() { return null; }, documentElement: { style: {}, setAttribute() {} }, body: { style: {} } };
try { Object.defineProperty(global, 'navigator', { value: { userAgent: 'node', language: 'ko-KR' }, configurable: true }); } catch (e) { /* */ }
global.speechSynthesis = { speak() {}, cancel() {}, getVoices() { return []; } };
global.fetch = () => Promise.reject(new Error('연막: 네트워크 없음'));
const M = require(path.resolve(OUT));
const YD = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/yard_status_20260929.json'), 'utf8'));
const OWN = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/yard_owner_20260929.json'), 'utf8'));
const FX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/mirsame_kbtr.json'), 'utf8'));
const src = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
let n = 0, bad = 0;
const T = (cond, name, detail = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${detail ? ' — ' + detail : ''}`); } };
const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
const AT = Number(YD.PCTC.at);   // 스냅샷 시각(ms) — 연막검사의 «지금» 은 이 시각 + 1분
const NOW = AT + 60 * 1000;
const mkCtx = (voy, vk, extra = {}) => {
  const D = voy.discharge || {}, L = voy.loading || {};
  const comp = Object.assign({}, D.completed || {}, L.completed || {});
  const cs = M.toMirContainers(Object.values(D.ediContainers || {}), 'discharge').concat(M.toMirContainers(Object.values(L.ediContainers || {}), 'loading'));
  return () => Object.assign({ app: 'tally', smallTalkLast: true, execDevice: true, modeChoice: 'both', countFallback: true, inspector: '연막', isChief: true, chiefData: null, heartbeat: null, portMisData: {}, pilotForecast: {},
    voyageKey: vk, voyage: voy, info: voy.info, vsl: voy.info.vsl, vslFull: voy.info.vslFull || '', pier: voy.info.pier, mode: 'discharge', containers: cs, compMap: comp, shiftMap: null, bayPairs: null, rfSkip: false, diagAlerts: [], accepted: true, _trace: {}, _now: NOW, _utterAt: NOW }, extra);
};
function ask(q, ctxFn, now = NOW) {
  const c = ctxFn(); const t = {}; c._trace = t; c._now = now; c._utterAt = now;
  let a = null; try { a = M.answerOneRaw(q, c); } catch (e) { a = 'ERR ' + e.message; }
  const fo = M.mirThreadCommit(q, a, t.via || '', c, now);
  return { a: norm(a), via: t.via || '', fo, weak: M.isWeakAnswer(q, a, t) };
}

console.log('■ ① 내보내기 · 말귀(parseNaturalQuery yardQuery)');
T(typeof M.answerYard === 'function' && typeof M.setMirYard === 'function' && typeof M.readMirYard === 'function', 'mirCore 가 answerYard·setMirYard·readMirYard 를 내보낸다');
const P = (q) => { try { return M.parseNaturalQuery(q).yardQuery || null; } catch (e) { return 'ERR'; } };
const YES = { busy: ['야드 바빠?', '미르 야드 바빠', '미르 야드 어때', '야드 바뻐', '야드 바쁜가?', '야드 복잡해?', '야드 어때', '야드 상황', '지금 야드 혼잡해', '야드 괜찮아?', '야드 적체야?', '야드 막혔어?', '야드 밀렸어?', '야드 꽉 찼어?', '야드 확인해줘', '야드는?', '야드', '미르야 야드 상황 알려줘', 'KBTR 야드 바빠'],
  why: ['왜 차 안와?', '왜 차 안 와', '왜차안와', '차가 안 오는데', '차 안 옴', '차 언제 와', '샤시 안 와', '야드 샤시가 늦어', '트럭이 왜 안 와', '와이티 안 와', '작업 왜 느려', '작업이 왜 이렇게 느려', '왜 이렇게 느리지', 'KBTR 왜 느려', '지금 왜 이렇게 느려', '느린 이유가 뭐야', '양하가 더뎌', '야드 때문에 늦는 이유'],
  count: ['반입 반출 몇 대', '반입 몇 대야', '반출 차량 몇 대', '반출입 현황', '회전 시간 어때', '트럭 몇 대 들어왔어', '반입 반출 차량 확인해줘', '반입반출 알려줘', '야드 차 몇 대', '야드 대기 물량'],
  block: ['야드 어느 블록', '야드 장비 어디 붙었어', '야드 RT 몇 대'], trend: ['야드 추이', '야드 앞으로 어때', '야드 3시간 뒤', '야드 좋아져?'] };
for (const k of Object.keys(YES)) for (const q of YES[k]) T(P(q) === k, `«${q}» → ${k}`, String(P(q)));
const NO = ['반입후검사 몇 대', '반입 시각 알려줘', '3426 온도', '작업 속도', '몇 시에 끝나', '남은 대수', 'KBTR 브리핑', '배가 왜 늦어', '리퍼 몇 대', '20피트 몇 대', '커트씰', '도선 언제야', '반출입 구분',
  '수집기 왜 느려', '수집기 왜 이렇게 느려', '앱 왜 느려', '화면 왜 느려', '미르 왜 느려', '미르야 왜 이렇게 느려', '2차 없어?', '선적 2차가 없어', '3차 늦어', '내일 늦어', '일 안 나가', '1호기 왜 느려', '크레인 왜 느려', '갱 왜 느려', '야드가 뭐야', '마샬링 야드 뜻',
  '폰이 왜 이렇게 느려', '인터넷 왜 느려', '업데이트가 왜 이렇게 느려', '사진이 왜 이렇게 느리게 올라가', '수석이 왜 이렇게 느려', '케빈 왜 느려'];
for (const q of NO) T(P(q) === null, `«${q}» 는 야드 질문이 아니다`, String(P(q)));

console.log('■ ② answerYard 순수 함수(실 스냅샷 2026-09-29 17:01)');
{
  const pc = YD.PCTC, pn = YD.PNCT;
  const a = M.answerYard('busy', YD, { piers: ['PCTC'], now: NOW });
  T(new RegExp(`^PCTC 야드는 지금 ${pc.level}예요 — 반입 ${pc.inCnt}대 · 반출 ${pc.outCnt}대\\.$`).test(a), 'busy — 터미널 판정어 + 반입/반출 그대로', a);
  T(pc.level === (pc.inCnt + pc.outCnt < 60 ? '양호' : pc.inCnt + pc.outCnt < 80 ? '혼잡' : '적체'), '스냅샷 판정어 = 터미널 규칙(60/80)');
  const c = M.answerYard('count', YD, { piers: ['PCTC'], now: NOW });
  const gSum = Object.values(pc.gate).reduce((s, x) => s + x, 0), vSum = Object.values(pc.vssl).reduce((s, x) => s + x, 0);
  T(c.includes(`반출입 ${gSum}대(`) && c.includes(`본선 ${vSum}대(`) && /일반 \d+/.test(c), 'count — 대기 물량 합·종류(일반·냉동·위험물·장척·공컨)', c);
  const w = M.answerYard('why', YD, { piers: ['PCTC'], now: NOW });
  T(w.includes(`반출이 막힌 블록이 ${pc.locked.length}곳이에요.`) && !w.includes(pc.locked[0] + ' ' + pc.locked[1]), 'why — COPINO LOCK 블록 수만(코드 목록은 «야드 어느 블록» 칩 — 음성 길이)', w);
  const rtN = pc.work.filter((x) => x.rt).length;
  T(w.includes(`야드 장비는 ${rtN}대예요.`) && !w.includes('RT204'), 'why — 배 없이 물으면 장비 대수만(번호 목록·우리 몫 없음)', w);
  T(/예상 — 1시간 뒤엔 본선 41대쯤, 2시간 뒤엔 본선 24대쯤, 3시간 뒤엔 본선 12대쯤 될 것 같아요\./.test(w) && !/4시간 뒤/.test(w), 'why — 예상치(1~5시간 뒤, 0 인 쪽·시간대는 생략, «몇 대쯤 될 것 같아요»)', w);
  T(w.length < 260, 'why 길이 — 음성으로 읽을 만한 길이(260자 미만)', String(w.length));
  T(/샤시가 늦으면 1차로 기다리고, 2차로 포맨에게 독촉해요/.test(w), 'why — 대처(지식 «야드 샤시 안 왔어요» 와 같은 말)');
  const b = M.answerYard('block', YD, { piers: ['PCTC'], now: NOW });
  T(b.includes('1A RT204 HLHU8509937 16:58') && b.includes('1D RT209') && b.includes(`반출 막힌 블록 ${pc.locked.length}곳`), 'block — 블록·장비·마지막 컨 번호·시각, 장비만 붙은 블록도', b);
  const t = M.answerYard('trend', YD, { piers: ['PCTC'], now: NOW });
  T(/예상 — 1시간 뒤엔 본선 41대쯤, 2시간 뒤엔 본선 24대쯤, 3시간 뒤엔 본선 12대쯤 될 것 같아요\./.test(t) && !/4시간 뒤/.test(t), 'trend — 예상치(블록 표 h1~h5 합계, 3.69-02)', t);
  T(M.YARD_SPEAK && M.YARD_SPEAK.rate === 0.9 && M.YARD_SPEAK.conversational === true, 'YARD_SPEAK 한 벌(rate 0.9·conversational)');
  const hon = M.answerYard('busy', { PCTC: Object.assign({}, pc, { level: '혼잡' }) }, { piers: ['PCTC'], now: NOW });
  T(/^PCTC 야드는 지금 혼잡이에요 — /.test(hon), '받침 있는 판정어 «혼잡이에요»(감사 2)', hon);
  const pw = M.answerYard('why', { PCTC: Object.assign({}, pc, { partialWork: true, work: [], locked: [] }) }, { piers: ['PCTC'], now: NOW });
  T(/장비·잠금 표는 이번에 못 읽었어요/.test(pw), 'partialWork → «못 읽었어요»(빈 표를 «없어요» 로 말하지 않는다, 감사 7)', pw);
  const nd = M.answerYard('why', null, { piers: ['PCTC'], now: NOW });
  T(/포맨에게 독촉/.test(nd), '자료 없는 why 에도 대처(감사 6)', nd);
  const part = M.answerYard('why', { PCTC: Object.assign({}, pc, { partial: true, gate: {}, vssl: {}, blocks: {}, work: [], locked: [] }) }, { piers: ['PCTC'], now: NOW });
  T(/표\(대기 물량·블록·장비\)는 이번에 못 읽었어요/.test(part) && !/대기 — 반출입 0대/.test(part), 'partial(표 못 읽음) → 빈 표를 «대기 없음» 으로 말하지 않는다', part);
  const nolvl = M.answerYard('busy', { PCTC: Object.assign({}, pc, { level: '' }) }, { piers: ['PCTC'], now: NOW });
  T(/^PCTC 야드는 지금 판정 없음이에요 — /.test(nolvl), 'level 없음 → «판정 없음»(깨진 문장 없음)', nolvl);
  const nocnt = M.answerYard('busy', { PCTC: Object.assign({}, pc, { inCnt: undefined }) }, { piers: ['PCTC'], now: NOW });
  T(/못 읽었어요\(반입\/반출 대수 없음\)/.test(nocnt), 'inCnt 없음 → «못 읽었어요»(undefined 대 없음)', nocnt);
  const p1 = M.answerYard('busy', YD, { piers: ['PNCT'], now: NOW });
  T(p1 === `PNCT 야드 — 반입 ${pn.inCnt}대 · 반출 ${pn.outCnt}대. 회전시간은 반입 ${pn.tatIn}분 · 반출 ${pn.tatOut}분이에요. (동방은 혼잡 등급을 안 줘서 대수와 회전시간만 말해요.)`, 'PNCT — 대수·회전시간만, 판정어 지어내지 않음', p1);
  const p2 = M.answerYard('why', YD, { piers: ['PNCT'], now: NOW });
  T(/블록별 자료는 동방 정보서비스에 없어요/.test(p2) && /포맨/.test(p2), 'PNCT why — 없는 자료는 없다고, 대처는 같이', p2);
  const both = M.answerYard('busy', YD, { piers: [], now: NOW });
  T(both.split('\n').length === 2 && /^PCTC/.test(both) && /\nPNCT/.test(both), '부두를 모르면 두 터미널 두 줄', both);
  const stale = M.answerYard('busy', YD, { piers: ['PCTC'], now: AT + 15 * 60 * 1000 });
  T(/\(15분 전 자료\)\./.test(stale), '10분 넘게 낡은 자료엔 «(N분 전 자료)»', stale);
  const fresh = M.answerYard('busy', YD, { piers: ['PCTC'], now: AT + 9 * 60 * 1000 });
  T(!/전 자료/.test(fresh), '10분 안이면 나이 표시 없음', fresh);
  const dead = M.answerYard('busy', YD, { piers: ['PCTC'], now: AT + 61 * 60 * 1000 });
  T(/61분째 안 들어와요 — 수집기를 확인해 주세요/.test(dead) && dead.includes(`반입 ${pc.inCnt}대`), '1시간 넘으면 수집기 확인 + 마지막 자료', dead);
  T(/59분 전 자료/.test(M.answerYard('busy', YD, { piers: ['PCTC'], now: AT + 59.4 * 60 * 1000 })), '59.4분은 아직 «전 자료»(ms 기준 한 벌)');
  T(/25시간째 안 들어와요/.test(M.answerYard('busy', YD, { piers: ['PCTC'], now: AT + 1500 * 60 * 1000 })), '두 시간 넘으면 «N시간째»');
  T(/자료가 아직 안 왔어요/.test(M.answerYard('busy', null, { piers: ['PCTC'], now: NOW })), '노드 없음 → «자료가 아직 안 왔어요»');
  T(/PNCT 야드 자료가 아직 안 왔어요/.test(M.answerYard('busy', { PCTC: pc }, { piers: ['PNCT'], now: NOW })), '한 터미널만 없음 → 그 터미널만 없다고');
  //  우리 배 몫 — DJCF(DJLU2160277 1대) · PCSZ 1대 · 나머지 5대는 항차 목록 밖 → «다른 배»
  const djcf = OWN.DJCF_0151N;
  const mine = M.answerYard('why', YD, { piers: ['PCTC'], ship: 'DJCF', containers: Object.values(djcf.discharge.ediContainers), voyages: OWN, now: NOW });
  T(mine.includes('우리 배(DJCF) 컨을 받는 건 1대예요(PCSZ 1대 · 다른 배 5대 · 아직 안 놓인 3대)'), 'why — 우리 배 몫(EDI 대조) · 다른 배 코드별 · 목록 밖은 «다른 배» · 셈이 장비 10대와 맞는다', mine);
  T(mine.includes('마지막으로 놓인 우리 컨은 4B DJLU2160277(16:59)이에요'), 'why — 마지막 놓인 우리 컨과 시각', mine);
  const flat = [{ cn: 'TCNU7028896', voyageKey: 'PCSZ_2630E' }];
  const mine2 = M.answerYard('why', YD, { piers: ['PCTC'], ship: 'DJCF', containers: Object.values(djcf.discharge.ediContainers), flat, voyages: OWN, now: NOW });
  T(mine2.includes('우리 배(DJCF) 컨을 받는 건 1대예요(PCSZ 1대 · 다른 배 5대 · 아직 안 놓인 3대)'), 'why — flat(전 항차 컨) 으로 대조해도 같은 답', mine2);
  const mine3 = M.answerYard('why', YD, { piers: ['PCTC'], ship: 'DJCF', containers: Object.values(djcf.discharge.ediContainers), flat: [], voyages: OWN, now: NOW });
  T(mine3.includes('(PCSZ 1대 · 다른 배 5대 · 아직 안 놓인 3대)'), 'why — flat 이 비어도 항차 원본으로 대조한다(2차 시뮬 14)', mine3);
  const ld = M.answerYard('why', YD, { piers: ['PCTC'], ship: 'DJCF', containers: Object.values(djcf.discharge.ediContainers), voyages: OWN, mode: 'loading', now: NOW });
  T(/게이트 반출 차량이 89대예요/.test(ld) && !/야드 장비는/.test(ld), '선적 탭에서는 양하 장비·우리 컨을 말하지 않는다(2차 시뮬 16)', ld);
  //  자정 넘김 — 야간 작업 00:05 에 «16:59» 와 «00:02» 중 지금 기준 가장 가까운 과거는 00:02
  const midnight = JSON.parse(JSON.stringify(YD)); midnight.PCTC.work.push({ blk: '1A', rt: 'RT204', cn: 'DJLU2160277', at: '00:02' });
  const nm = new Date(NOW); nm.setHours(0, 5, 0, 0); const mnAt = nm.getTime() + 24 * 3600 * 1000;
  const mid = M.answerYard('why', { PCTC: Object.assign({}, midnight.PCTC, { at: mnAt - 60000 }) }, { piers: ['PCTC'], ship: 'DJCF', containers: Object.values(djcf.discharge.ediContainers), voyages: OWN, now: mnAt });
  T(/마지막으로 놓인 우리 컨은 1A DJLU2160277\(00:02\)/.test(mid), '자정 넘긴 뒤 «마지막» 은 00:02(문자열 비교가 아니라 지금 기준 가장 가까운 과거)', mid);
}

console.log('■ ③ answerOneRaw 배선 — 열린 항차(KBTR·PCTC) · DJCF 대조 · 홈(항차 없음) · 콘앱(ctx.yard)');
M.setMirYard(null);
const kbtr = mkCtx(FX.voyage, FX.voyageKey);
{
  M._mirThreadReset();
  const r0 = ask('야드 바빠?', kbtr);
  T(/야드 자료가 아직 안 왔어요/.test(r0.a) && r0.via === 'yard', '자료를 넣기 전 — «아직 안 왔어요»(via yard, 모델로 안 감)', `${r0.a} · ${r0.via} · weak=${r0.weak}`);
  T(r0.weak === false, '«아직 안 왔어요» 는 약한 답이 아니다(AI 로 안 간다)');
  T(r0.fo && r0.fo.kind === 'answer' && !(r0.fo.chips || []).length, '자료 없음 답에는 제안 칩이 없다', JSON.stringify(r0.fo && r0.fo.chips));
  M.setMirYard(YD);
  T(M.readMirYard() === YD, 'setMirYard → readMirYard');
  M._mirThreadReset();
  const r1 = ask('야드 바빠?', kbtr);
  T(/^PCTC 야드는 지금/.test(r1.a) && !/PNCT/.test(r1.a) && r1.via === 'yard' && r1.weak === false, '열린 항차(PCTC) → PCTC 한 줄만', `${r1.a} · ${r1.via}`);
  T(r1.fo && r1.fo.chips.length && r1.fo.chips.includes('야드 추이'), '답 뒤 한 마디 — 칩(다 끝난 KBTR 은 «야드 추이»만)', JSON.stringify(r1.fo));
  const r2 = ask('응', kbtr, NOW + 5000);
  T(r2.via === 'yard' && /예상 — /.test(r2.a) && r2.weak === false, '«응» → 첫 칩(야드 추이) 답(강함)', `${r2.a.slice(0, 80)} · ${r2.via}`);
  //  일하는 배(DJCF 실물 info — RTDB 2026-09-29) — «작업 속도»·«남은 대수» 칩
  M._mirThreadReset();
  const djcfW = mkCtx(OWN.DJCF_0151N, 'DJCF_0151N', { voyages: OWN });
  const rw = ask('야드 바빠?', djcfW);
  T(rw.fo && rw.fo.chips[0] === '작업 속도' && /작업 속도도 볼까요/.test(rw.fo.line), '일하는 배(DJCF)에선 «작업 속도» 칩이 먼저', JSON.stringify(rw.fo));
  const rw2 = ask('응', djcfW, NOW + 5000);
  T(rw2.via !== 'yard' && rw2.weak === false, '«응» → 작업 속도 답(강함)', `${rw2.a.slice(0, 80)} · ${rw2.via}`);
  M._mirThreadReset();
  const r3 = ask('왜 차 안 와?', kbtr);
  T(/반출이 막힌 블록이 24곳/.test(r3.a) && /우리 배\(KBTR\)/.test(r3.a), '«왜 차 안 와?» → 느린 이유(막힌 블록·장비·우리 몫)', r3.a);
  T(/우리 배\(KBTR\) 컨을 받는 건 0대예요\(다른 배 7대 · 아직 안 놓인 3대\)/.test(r3.a), 'KBTR 보관본엔 야드 컨이 없다 → 0대(다른 배 7대 — 항차 목록을 안 준 ctx)', r3.a);
  T(r3.fo && (r3.fo.chips || []).includes('야드 어느 블록'), 'why 답 뒤 칩에 «야드 어느 블록»(목록은 칩이 낸다)', JSON.stringify(r3.fo && r3.fo.chips));
  const r3c = ask('야드 어느 블록', kbtr, NOW + 3000);
  T(/야드 장비가 붙은 블록: 1A RT204 HLHU8509937 16:58/.test(r3c.a) && /반출 막힌 블록 24곳\(1A 1C/.test(r3c.a), '칩 «야드 어느 블록» → 목록 답', r3c.a.slice(0, 100));
  M._mirThreadReset();
  const rp = ask('PNCT 야드 어때', kbtr);
  T(/^PNCT 야드 — /.test(rp.a) && !/PCTC/.test(rp.a), 'KBTR(PCTC) 항차에서 «PNCT 야드 어때» → 질문이 지목한 터미널(2차 시뮬 5)', rp.a);
  const rp2 = ask('동방 야드 바빠', kbtr, NOW + 2000);
  T(/^PNCT 야드 — /.test(rp2.a), '«동방 야드» → PNCT', rp2.a);
  const r3b = ask('야드 추이', kbtr, NOW + 5000);
  T(/예상 — /.test(r3b.a) && r3b.via === 'yard' && r3b.weak === false, '칩 «야드 추이» → 추이 답(강함)', r3b.a);
  M._mirThreadReset();
  const rl = ask('선적 왜 안 나가', kbtr);
  T(/게이트 반출 차량이/.test(rl.a) && !/야드 장비는/.test(rl.a), '양하 탭에서 «선적 왜 안 나가» → 질문의 모드(선적)로(감사 12)', rl.a.slice(0, 120));
  for (const q of ['야드 다녀올게', '야드 갔다 올게', '트럭 기사한테 고마워']) { const st = M.mirSmallTalk(q); T(!!st, `잡담 «${q}» 는 그대로 받는다(감사 3)`, String(st)); }
  for (const q of ['야드 바빠?', '야드 어때', '야드 왜 막혔어']) { T(M.mirSmallTalk(q) === null, `«${q}» 는 잡담이 아니다`); }
  M._mirThreadReset();
  const r4 = ask('작업 왜 느려', kbtr);
  T(r4.via === 'yard' && /야드 작업 대기/.test(r4.a), '«작업 왜 느려» 는 속도(pace)가 아니라 야드 갈래', `${r4.via} · ${r4.a.slice(0, 60)}`);
  const r5 = ask('반입 반출 몇 대', kbtr);
  T(/반입 27대 · 반출 89대/.test(r5.a) && /야드 작업 대기/.test(r5.a), '«반입 반출 몇 대» → 대수 + 대기 물량', r5.a);
  //  DJCF — 우리 배 몫이 센다(voyages 재료)
  M._mirThreadReset();
  const djcfCtx = mkCtx(OWN.DJCF_0151N, 'DJCF_0151N', { voyages: OWN });
  const r6 = ask('작업이 왜 이렇게 느려', djcfCtx);
  T(/우리 배\(DJCF\) 컨을 받는 건 1대예요\(PCSZ 1대 · 다른 배 5대 · 아직 안 놓인 3대\)/.test(r6.a) && /4B DJLU2160277\(16:59\)/.test(r6.a), 'DJCF 항차에서 «왜 느려» → 우리 몫 1대·마지막 우리 컨', r6.a);
  //  홈(항차 없음) — 일하는 배가 없으면 두 터미널
  M._mirThreadReset();
  const home = () => ({ app: 'tally', smallTalkLast: true, modeChoice: 'both', inspector: '연막', isChief: true, chiefData: null, heartbeat: null, portMisData: {}, pilotForecast: {}, voyages: {}, flat: [], accepted: true, _trace: {}, _now: NOW, _utterAt: NOW });
  const r7 = ask('야드 바빠', home);
  T(r7.a.split(' PNCT ').length === 2 || /PCTC 야드는[\s\S]*PNCT 야드 —/.test(r7.a), '홈에서 일하는 배가 없으면 두 터미널 다', r7.a);
  T(r7.fo && !(r7.fo.chips || []).includes('작업 속도') && (r7.fo.chips || []).includes('야드 추이'), '배 없는 답의 칩은 «야드 추이» 뿐(«작업 속도» 는 배가 있어야 강한 답)', JSON.stringify(r7.fo));
  //  콘앱 — ctx.yard(GET 한 것)가 엔진 캐시보다 먼저
  M.setMirYard(null);
  const cone = mkCtx(FX.voyage, FX.voyageKey, { app: 'cone', smallTalkLast: false, cone: { rows: [], dischRows: [], stowRows: [] }, yard: YD });
  M._mirThreadReset();
  const r8 = ask('야드 바빠?', cone);
  T(/^PCTC 야드는 지금 적체예요 — 반입 27대 · 반출 89대\.$/.test(r8.a) && r8.via === 'yard', '콘앱 ctx.yard 로 같은 답(엔진 캐시 비어 있어도)', r8.a);
  const r9 = ask('야드 바빠?', kbtr);
  T(/야드 자료가 아직 안 왔어요/.test(r9.a), '캐시를 비우면 검수앱은 «아직 안 왔어요»(ctx.yard 없음)', r9.a);
  M.setMirYard(YD);
  //  지식 «야드 샤시 안 왔어요» 와 겹치는 말 — 자료 답이 먼저, 대처는 같이
  M._mirThreadReset();
  const r10 = ask('야드 샤시가 안 왔어요', kbtr);
  T(r10.via === 'yard' && /포맨에게 독촉/.test(r10.a) && /반입 27대/.test(r10.a), '«야드 샤시 안 왔어요» → 야드 자료 + 같은 대처(지식 답을 잃지 않는다)', r10.a.slice(0, 120));
  //  콘앱 ① 갈래(브리핑)보다 야드가 먼저 — 두 앱 같은 답(2차 시뮬 1)
  M._mirThreadReset();
  const cone2 = mkCtx(FX.voyage, FX.voyageKey, { app: 'cone', smallTalkLast: false, cone: { rows: [], dischRows: [], stowRows: [] }, yard: YD });
  for (const q of ['야드 상황 어때', '야드 상황 알려줘', '미르야 야드 상황 알려줘']) { const rc = ask(q, cone2, NOW + 1000); T(rc.via === 'yard' && /^PCTC 야드는 지금/.test(rc.a), `콘앱 «${q}» → 야드 답(브리핑이 가로채지 않는다)`, `${rc.via} · ${rc.a.slice(0, 60)}`); }
  //  다 끝난 배 — 속도·잔여 칩을 권하지 않는다(KBTR 보관본은 완료 항차)
  M._mirThreadReset();
  const rd = ask('야드 바빠?', kbtr);
  T(rd.fo && !(rd.fo.chips || []).includes('작업 속도') && !(rd.fo.chips || []).includes('남은 대수'), '다 끝난 배(KBTR 보관본)엔 «작업 속도»·«남은 대수» 칩이 없다(2차 시뮬 16)', JSON.stringify(rd.fo && rd.fo.chips));
}

console.log('■ ③-B 앱 중단 보고(3.69-01) — 실측 PCSZ 2630E 17:01 양하 중단(야드혼잡) · DJCF 0151N 15:23 중단(타선박이동)');
{
  const PZ = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/yard_pause_20260929.json'), 'utf8'));
  const tNow = 1790668893268 + 30 * 60 * 1000;   // 중단 보고 30분 뒤
  const wp = M.workPauseOf(PZ.PCSZ_2630E, tNow);
  T(wp && wp.mode === 'discharge' && wp.reason === '야드혼잡' && wp.equip === '3호기' && wp.ko === '양하', 'workPauseOf — 마지막 보고가 중단이면 {mode, reason, equip}', JSON.stringify(wp));
  T(M.workPauseOf(PZ.DJCF_0151N, tNow) === null, 'DJCF — 15:23 중단(타선박이동) 뒤 15:54 완료 기록(실측) → 재개로 본다(중단 아님)');
  const resumed = JSON.parse(JSON.stringify(PZ.PCSZ_2630E)); resumed.reports['1790669000000'] = { type: 'work_status', action: 'discharge_resume', mode: 'discharge', equip: '3호기', ts: 1790669000000 };
  T(M.workPauseOf(resumed, tNow) === null, '재개 보고가 뒤에 있으면 중단 아님');
  const ext = JSON.parse(JSON.stringify(PZ.PCSZ_2630E)); ext.reports['1790669000000'] = { type: 'external_pause', reason: '우천', ts: 1790669000000 };
  T(M.workPauseOf(ext, tNow) && M.workPauseOf(ext, tNow).reason === '우천' && M.workPauseOf(ext, tNow).ko === '작업', 'external_pause 도 중단(모드 없음 → «작업»)');
  T(M.workPauseOf(PZ.PCSZ_2630E, tNow + 13 * 3600000) === null, '12시간 지난 중단 보고는 안 본다');
  const _r = new Date(wp.resumeAt); T(wp.breakKo === '석식' && _r.getHours() === 19 && _r.getMinutes() === 0 && (wp.resumeAt - wp.ts) < 3 * 3600000, '17:01 야드혼잡 중단 → 석식과 겹쳐 재개 예상 19:00(근무표 다음 창 시작 — 검수사 «17시에 중단하면 19시에 재개»)', JSON.stringify(wp));
  const noon = JSON.parse(JSON.stringify(PZ.PCSZ_2630E)); const nts = new Date('2026-09-29T10:10:00+09:00').getTime(); noon.reports = { [String(nts)]: { type: 'work_status', action: 'discharge_pause', mode: 'discharge', reason: '야드혼잡', equip: '3호기', ts: nts } };
  const wpn = M.workPauseOf(noon, nts + 600000); T(wpn && wpn.resumeAt && new Date(wpn.resumeAt).getHours() === 13 && wpn.breakKo === '중식', '10:10 중단 → 다음 창 13:00(중식)까지 3시간 안이면 그것이 재개 예상', JSON.stringify(wpn));
  const early = JSON.parse(JSON.stringify(PZ.PCSZ_2630E)); const ets = new Date('2026-09-29T08:10:00+09:00').getTime(); early.reports = { [String(ets)]: { type: 'work_status', action: 'discharge_pause', mode: 'discharge', reason: '야드혼잡', ts: ets } };
  T(M.workPauseOf(early, ets + 600000).resumeAt === 0, '08:10 중단 → 3시간 안에 창 시작이 없으면 재개 예상 없음(지어내지 않는다)');
  //  초조함은 실작업 분으로 — 석식(17:30~19:00)은 세지 않는다(검수사 «그 시간대엔 작업자도 작업중인 장비도 없는상태 … 대기시간도 아닙니다»)
  const vv = { info: Object.assign({}, PZ.PCSZ_2630E.info, { planStart: '2026-09-29 15:00', planEnd: '2026-09-30 06:00' }), discharge: { ediContainers: { A: { cn: 'A' } }, completed: { A: { cn: 'A', at: new Date('2026-09-29T16:59:00+09:00').getTime() } } }, loading: { ediContainers: { B: { cn: 'B' } } } };
  T(!M.angryReasons({ X: vv }, null, new Date('2026-09-29T19:05:00+09:00').getTime()).some((x) => /완료 기록/.test(x)), '16:59 마지막 완료 · 19:05 — 실작업 31분이라 화내지 않는다(벽시계 126분)');
  T(M.angryReasons({ X: vv }, null, new Date('2026-09-29T20:30:00+09:00').getTime()).some((x) => /완료 기록이 실작업 121분째 없어요/.test(x)), '20:30 — 실작업 121분 → 화남(문구에 «실작업» · 4.06 전엔 초조함)');
  T(M.workPauseOf({ info: {} }, tNow) === null && M.workPauseOf(null, tNow) === null, '보고 없음 → null');
  const doneAfter = JSON.parse(JSON.stringify(PZ.PCSZ_2630E)); doneAfter.discharge = { completed: { XXXU0000001: { cn: 'XXXU0000001', at: 1790668893268 + 10 * 60 * 1000 } } };
  T(M.workPauseOf(doneAfter, tNow) === null, '중단 뒤 완료 기록이 찍히면 재개로 본다(재감사 2)');
  //  초조함 — isWorkingNow 는 utils 한 벌이라 여기서는 workPauseOf 가 anxiousReasons 안에서 불리는지를 소스로 확인하고, 완료 기록 없음 문장이 중단 중엔 안 나오는지 본다
  T(/if \(workPauseOf\(v, now\)\) continue;/.test(src('src/mir.js')), 'angryReasons — 중단 보고가 있으면 «완료 기록 없음» 을 세지 않는다(소스)');
  const anx = M.angryReasons({ PCSZ_2630E: Object.assign({}, PZ.PCSZ_2630E, { info: Object.assign({}, PZ.PCSZ_2630E.info, { planStart: '2026-09-29 15:00', planEnd: '2026-09-30 06:00' }) }) }, null, tNow);
  T(!anx.some((x) => /완료 기록/.test(x)), '중단 중인 PCSZ 에 «완료 기록이 N분째 없어요» 없음', JSON.stringify(anx));
  //  야드 why 머리에 중단 보고
  const pzCtx = mkCtx(Object.assign({}, OWN.PCSZ_2630E, { reports: PZ.PCSZ_2630E.reports }), 'PCSZ_2630E', { voyages: OWN, _now: tNow, _utterAt: tNow });
  M.setMirYard(YD); M._mirThreadReset();
  const rw = ask('작업 왜 느려', pzCtx, tNow);
  const _d = new Date(1790668893268); const _hm = `${String(_d.getHours()).padStart(2, '0')}:${String(_d.getMinutes()).padStart(2, '0')}`;   // 시계에 따라(KST 17:01) — TZ 무관 핀(재감사 3)
  T(new RegExp(`앱 보고로는 3호기 양하 ${_hm} 중단\\(사유 야드혼잡\\) 중이에요\\. 석식과 겹쳐 보통 \\d\\d:\\d\\d에 재개돼요\\.`).test(rw.a) && rw.a.indexOf('앱 보고로는') < rw.a.indexOf('야드 작업 대기'), 'PCSZ «작업 왜 느려» → 중단 보고 + 재개 예상이 대기 물량보다 먼저', rw.a.slice(0, 200));
  const t1920 = 1790676000000 + 20 * 60000; M.setMirYard({ PCTC: Object.assign({}, YD.PCTC, { at: t1920 - 60000 }), PNCT: YD.PNCT });
  const rwl = ask('왜 차 안 와', pzCtx, t1920);   // 19:20 — 재개 예상 지난 뒤(야드 자료는 1분 전 것으로)
  T(/보통 \d\d:\d\d 재개인데 아직 재개·완료 기록이 없어요/.test(rwl.a), '재개 예상 시각이 지나도 기록이 없으면 그렇게 말한다', rwl.a.slice(0, 200));
  M.setMirYard(YD);
  const rb = ask('야드 바빠?', pzCtx, tNow + 1000);
  T(!/앱 보고로는/.test(rb.a), 'busy 답에는 중단 보고를 붙이지 않는다', rb.a);
}

console.log('■ ④ 배선·매뉴얼·버전');
T(/fbSubscribeYardStatus\(setMirYard\)/.test(src('src/App.jsx')) && /u6y\(\)/.test(src('src/App.jsx')), 'App.jsx 가 yard_status 를 구독해 setMirYard 로 넣고 해제한다');
T(/ref\(db, 'yard_status'\)/.test(src('src/firebase.js')), 'firebase.js fbSubscribeYardStatus(yard_status)');
T(/answerYard, setMirYard, readMirYard/.test(src('src/mirCore.entry.js')), 'mirCore.entry 가 [mirYard] 를 내보낸다');
T(/coneYardStatus\(\)/.test(src('public/cone.html')) && /yard: _yard,/.test(src('public/cone.html')) && /fbFetch\('yard_status\.json'\)/.test(src('public/cone.html')), 'cone.html mirAsk 가 yard_status.json 을 GET 해 ctx.yard 로 넣는다');
T(/야드 상황\(3\.69\)/.test(src('src/data/helpData.js')) && /왜 차 안 와\?/.test(src('src/data/helpData.js')), '매뉴얼 미르 절에 야드 상황(3.69)');
T(/APP_VERSION = 'TallyOne (3\.(69|[7-9]\d)|[4-9]\.\d\d)/.test(src('src/utils.js')), 'APP_VERSION 3.69 이상');
T(/APP_NOTE = '[^']*(관리앱 활동의 콘앱 누가 썼나에|선적 때 데크에 실을 화물이 없는|새 화면을 미리 써 볼 수|폰을 다시 켰을 때 «항차 불러오는 중»|쓰던 폰이 막히면 DB 출입|설치한 앱에서도 구글 계정 창|회사 컴퓨터를 공용 PC로 승인할|승인받은 폰이 업데이트 뒤|사용 요청을 보낸 폰은 승인되면 15초|사용 요청을 보낸 폰은 승인되면 15초|주인 기기의 콘앱이 같은 폰 검수앱의|주인 기기의 콘앱이 같은 폰 검수앱의|홈 화면 앱에서는 «크롬에서 구글 계정으로|홈 화면 앱에서 구글 계정으로 들어가기가|출입 승인·관리자 지정·회수·퇴사|이제 승인받은 기기만 앱을 쓸 수|앱이 열릴 때 기기마다 DB 출입증을|검수 작업 화면 맨 위 줄의|인원 관리 자격부여란에|양하 가이드가 육상 로우부터|다른 컨을 여러 번|다른 컨을 몇 번 바꿔도|선적 순서 묶음에|양하 리스트 탭 자료 점검 상자에서|양하 주의 박스의 빈 FR 묶음을|미르에게 언제 끝나냐고 물으면|양하에 MFN 이 남으면 미르가 세관리스트를|검수사 개인 비서 솜이의 폰 화면을|빈 FR 묶음은 EDI 에 있는 대표번호를|작업 대상 배에 세관리스트나 XRAY 리스트가 없으면|수석 상황판 맞바꿈 알림에서 MGN 확정|카톡에 수석이 올린 작업 보고로는|호기를 고르지 않은 수석은|호기를 고르지 않은 수석은|사용 요청을 보낼 때 알림을 허락하면|터미널이 내린 목록 밖 컨은|접근이 막힌 화면에서 관리자에게 사용 요청을|맛집 수첩에서 누구나|맛집 수첩을 지역별|치명적 결점 보완|검산이 틀린 컨번호는|선사가 컨번호를 바꾸면|콘앱은 허가된 기기만 열리고|RZOR 선적 LOLO 대수는|수석 상황판도 작업 중인 배에|RZOR 선적은 LOLO 탭|로그인 화면 작업 중인 배에|미르 근거 줄에서 파일 이름을|미르가 못 알아들은 말은|컨번호를 알파벳·세 자리·네 자리로 또렷이|엠티실 엑셀이 규격별 소계|연태 카톡 작업자는|사용 매뉴얼을 앱 사용법|연태 검수사방 카톡에 앞서|연태 검수사방 카톡에|수석 상황판 호기 칸에|카톡 새 글이 없어도|카톡 작업 보고를 보낸 사람이|RZOR 마감텔리가 수석과 같은|여객선 수화물 컨과 벌크 화물을|베이모드에서도 \[속도\] 단추로|컨번호를 부를 때 글자마다 끊어서|컨번호를 열한 자 전체로 적고|일반 선박의 EDI 가 아직 안 왔을 때|수석 상황판\(컴\)에 작업이 없으면|싱글로 «N번 베이 먼저»를 건 동안에는|밝은 화면에서 베이 그림의 시프팅 칸이|실린 컨 둘이 한 칸에 겹쳐 적히면|같은 베이에서 «그래도 넣는다»를 두 번|접안 방향을 앱이 먼저 정해서|선적도 양하처럼 순서 조건|배 전체 리스트를 올려도 앱이|앱에 확인 안 한 컨이 남아 있으면|신호가 약할 때 작업 보고 창이|선적 순서를 도착항 묶음과|선적 베이뷰에도 베이모드|미르에게 언제 다시 작업이|미르에게 왜 작업 안 해|미르에게 작업 중단을 시각과 호기를|통계 시간대가 시간 순서로|X-RAY 탭에서 봉인번호가 있으면|선사 시프팅 목록에 있어도|선적 EDI가 오기 전에도 빈 베이를|카톡 방을 수집기가 읽어|리스트에만 있고 화물이 없는 컨을|카톡 물량 예보 첫 줄에 배·항차가 붙어 와도|미르가 지난 항차와 견주기|미르가 현장 질문|관리자로 막힌 자리에서 호기를 누르면|다른 컨을 고르면 큰 확인 단추|작업 보고가 그 조에 등록한|양하에서 다른 컨을 확인해도|야간조를 미리 등록해도|베이매트릭스에 없는 칸|미르가 X-RAY 대수와 일반 물음|터미널 완료를 앱에 못 쓰면|시프팅은 대수만|남이 쓰는 호기를 고르면|작업 시작 화면을 바로잡았습니다|완료 칸 진한 초록|시프팅 예정|로그인 화면 이름 목록|미르에게 다음 조 시각의 교대|미르에게 시각이 붙은 교대|여객선 작업보고|관리자 작업|머스크 리퍼|MFN — 터미널 양하 계획|확정전 플랜|출항 임박 경고가 작업 시작 전|베이모드에서 장 옮기기|호기 공동 담당|선적 PLAN 이 한눈에 들어오게 바뀌었습니다|호기 이동을 말할 때 시각이 지금 조가 아니거나 너무 이르면 미르가 묻고 적지 않습니다|호기가 다른 배로 옮기면 그 호기 검수원을 새 배에 따라 적습니다|미르 작업보고 되묻기 문구와 취소 한 마디 답을 바로잡았습니다|관리앱 접속 기록에 콘앱 선박별 사용 기기 수가 동방과 PCTC로 나뉘고 기존과 신규도 따로 셉니다|관리앱 접속 기록에서 수집기, 클로드, 검수원별로 데이터를 얼마나 받았는지 볼 수 있습니다|미르에게 작업보고를 말하면|매뉴얼과 미르 안내의 예시 이름을|예보를 플랜 별첨처럼|트윈 무게 경보 문구를|자동 가이드가 보류 해제를 묻지 않고|작업을 마친 배를 수석이 없거나 30분 쓰지 않으면 앱이 스스로 완료 저장합니다|사용 매뉴얼에 PLAN 읽는 법 설명서가 붙었습니다|완료는 앱이 스스로 기록합니다|콘앱 아래 줄 오른쪽 끝에 미르 단추가 생겼습니다|수석 상황판 별첨3 규격별과 별첨4 목적지별도 막대 그림이 됐습니다|수석 상황판 별첨이 움직이는 그림으로 바뀌었습니다|«미르야» 없이 말하면 작업 검색|메뉴의 화면 고르기에서 세 가지 화면 중 하나를 고릅니다|베이뷰와 베이모드 위 띠에 미르 단추를 넣었습니다|홈의 나 오늘 대수가 오늘 끝낸 배까지 모두 합쳐집니다|수석 상황판 탭 줄 끝에 미르 칸을 넣었습니다|카고플랜을 공통 이름으로|X-RAY 실번호는 중복과 앞 세 자리가 다른 것만 알려 드립니다|새 판으로 바꿀 때 기다림 없이 바로 열립니다|미르야\? 처럼 물음표를 붙여 불러도 미르가 인사로 답합니다|미르가 스테이지를 플랜과 같은 말로 알아듣습니다|ATPR 같은 선적 엠티는 짝 칸이 비어 남아도|상황판 호기 줄이 갱을 바꾼 뒤에도 터미널 베이를 보고 맞춰집니다|검수 리스트는 세관 규격을 따릅니다|검수 리스트에서 위험물은 일반 컨번호 순서에 들어가고|트윈 완료가 이미 완료된 컨을 덮지 않습니다|검수 리스트 장 나누기에 선사별이 생겼습니다|주간조 야간조 시간을 근무시간표에 맞췄습니다|같은 계열 실 가운데 한두 대만 자릿수가 다르거나 앞자리 0 이 없으면 예상 실오류로 알립니다|미르가 실번호 점검 뒤에 그 컨을 보여 달라고 하면 한 대씩 보여줍니다|신호가 약한 곳에서도 앱이 저장된 화면으로 바로 열립니다|사진 보고에서 카톡 공유 창이 안 열렸을 때 한 번 더 누르면 바로 열립니다|수석 상황판 호기 이름은 지금 로그인한 검수원만 보입니다|검수 리스트의 묶음이 20 20HC 40 40HC 45HC 다섯 단계로 나뉩니다|검수 리스트의 묶음은 수석 마감텔리의 규격 칸을 따릅니다|항차가 다른 덱플랜은 그 쪽 화면에 올리지 않습니다|호기가 터미널 기록과 다르면 완료 때 한 번 묻습니다|선적 화면에 시프팅 추가 단추를|폰에서 시작 화면 뒤가 흰 바탕으로 멈추면|위에 보류한 컨이 얹혀 있으면 그 아래 컨은|리스트에 없는 시프팅 컨을 컨 상세에서 시프팅 표기로|자동 가이드에서도 같은 해치에 데크가 남았으면 홀드를 막고|미르에게 몇 번 베이 정리해줘 하면|베이모드에서 같은 해치의 데크가 남았으면 어느 베이의 홀드든 같이 막고|베이모드의 카드를 작게 줄여 양하확인 단추까지 보이고|베이뷰 작업의 양하에 베이모드가 생겨|로그인 뒤 선박을 고르면 주간조인지 야간조인지 묻습니다|자동 가이드에 트윈부터와 싱글부터 단추가|미르 말투 오타를 고치고 배 코드가 든 질문과|작업 보고에 호기 이동 단추가|미르 몇 시에 끝나는 지금 일하는 호기 수와|베이뷰 작업 화면 위 줄에|폰 알림을 켜 둔 기기는|작업 중단 보고를 한 호기는|미르 대화와 사진 읽기를 오퍼스로|미르가 시간 초과나 과부하로 막히면|미르가 말귀를 번역할 때 형식이 어긋나면|발바닥 같은 생활 말을 컨테이너 바닥 조회로|제출용 검수 리스트는 앱으로 직접 입력한 호기의 컨에만|검수 리스트 제출용이 생겨|근무가 끝난 검수원 이름은 교대 뒤 상황판 호기 칸에서 빠집니다|호기를 쥔 검수원은 입력이 없어도 근무조가 끝날 때까지 쥔 것으로 보입니다|베이뷰에서도 다른 검수원이 쥔 호기는|로그인해 있지만 입력이 없는 작업자는|다른 검수원이 로그아웃 없이 쥔 호기는|로그인해 호기를 지정받은 검수원은|미르가 야드 사정으로 멈춘 것을 알아듣고|관리앱에 접속 기록이 생겨|크레딧이 있는 동안은 제미나이를 쓰지 않고|컴 화면에서 항차 목록의 시각이 잘리지 않고|작업 중인 배도 항차 목록에 시작 예정 시각이|폰 항차 목록 오른쪽 칸을 넓혀|폰 항차 목록에서 종료 예정 시각이|항차 목록 줄마다 시작과 종료 예정|다른 베이에서 계획된 컨이 실렸을 때|다른 자리에 실린 컨의 계획 칸이|카고플랜 인쇄 질문의 셋째 이름|카고플랜 인쇄 질문에 셋째 분|베이뷰 따라가기에서도 데크 양하가 끝난 베이는|XTPG는 18번 베이 홀드를 열면 22번 커버도 함께 열립니다|수석 상황판의 누락과 매칭 수가|작업을 중단했다면 작업 보고 첫 화면에|터미널이 일을 다 마쳤다고 한 호기는|폰 사진을 고를 때 사진을 읽지|선박명이 NIKEN으로 바뀌었|도선 시각과 터미널 배정 작업예정이|홈 카드 누락 칩과 자료 점검 상자|리스트 부족 경고가 MFN|상황판에서 한 시간 넘게 작업이 없는 호기는|배정표에 시프팅이 잡혔는데 컨을 아직 못 찾는 배는|데미지와 실오류 보고에 찍히는 항차가|양하 대수 옆 문구가 리스트와 추가분과 MFN을 나눠 적|터미널이 센 양하 대수 중 양하 리스트에 없는 MFN|앨범에서 고른 사진도 카톡 보고에|수석 리퍼 온도 리스트를|리퍼 온도 사진을 읽을 때 줄이 밀리던 것을|선적 칸이 서로 어긋나도|미르로 호기 검수원을 등록하면|미르로 호기를 바꿔 등록하면|오류가 나도 말없이|느린 망에서도 화면이|미르에게 양하 정확도를 물으면|양하에서 아래 단 컨이 먼저 나오면|선박명에 오타가 있어도 콜사인이 같으면|미르가 일 아닌 이야기도|지난 항차 EDI 자료가 이번 선적 합계에|미르가 어느 화면에서 물어도|미르에게 25번 베이부터 해야 돼 하면|콘앱 실시간 화면에 실시간 수집으로|미르가 화났을 때 강풍대기 같은 사유를|동방에서 갱이 다른 배에 가 있어|양하에서 다른 컨이 그 칸에 내리면|모든 검수원이 처음 로그인할 때 본인 비밀번호|수석 상황판 배 카드에 완료된 베이|자동 가이드에서 23번 베이와|미르가 실오류 있어 하면|미르가 이름을 바르게 부르고|미르가 클로드로 답하기 시작합니다|시프팅 대상이 섞인 양하 리스트는|시프팅 대상이 양하 리스트에 섞여도|미르에게 강풍대기라고 알리면|미르가 강풍대기 같은|자료 센터가 생겼습니다|수동 보고에 양하완료|데크만 있는 베이 셀 높이|출력센터에 X-RAY 리스트|카고플랜 머리줄에 작업자 이름|VGM 리스트와 작업 보고서|호기 이름은 지금 조 근무자만|로그인하면 바로 관리자라서|보조기능에 설치 QR|터미널 본선 현황|콘앱 첫 화면|예상 작업 시간|야드|출력물|베이상세|끼니|덱플랜|수화물|검수 리스트|엠티실|선적 자동 가이드|리퍼 체크|화난 얼굴|화내고|실사 미르|PORT-MIS 를 수집기가|공컨 개정판|해치커버 장수|마감적용에서 폰으로|실시간 수집 스위치를 켜면|선적 베이플랜 칸에서 수정을|다른 컨이 오면 후보에 실번호가|실시간 수집 스위치를 만들었습니다|작업 선박 자료만|폰 선박 선택 화면|트윈 무게를 총중량으로|양하 순서를 호기별로|해치커버 보고 직전|수석 화면에 아침 6시30분|수석 소유자 메뉴에 마감적용|화면을 밝게 해도|날짜 말을 알아듣|24번 홀드 콘 몇 개 남았어|시프팅 근거|출력 센터 카고플랜이 콘앱처럼|미르가 «파손됐고|리퍼 몇 대는 풀 리퍼만|리퍼 수는 풀 리퍼만|45피트 공컨 규격|베이사전에 없는 배|엠티 실 작업 현황의 규격 글자|시프팅은 양하 리스트와 분리|미르가 어제 그제|지난 날 완료 기록|콘앱 미르도 질문에 다른 배|양하 대수는 세관 목록이|마감적용에 RZOR|주의 박스가 EDI|양하 데이터 검증이|출력 센터 탭의|베이뷰 따라가기가|작업 시작 탭의 조회창이|글자를 크게|선적 자동 가이드가 이미 다른 컨이|수석 상황판을|홈 화면을|규격이 자료마다|트윈 카드에서|작업 카드를|미르가 호기별|순서가 세 번 연속|선적 시작 때|선적 자동 가이드에서|주의 박스의 «예상 실오류»는|내가 보낸 작업 보고를|같은 호기에서 양하와 선적을 바꿀 때|선사 지시로 본선에 남는 컨|실번호가 자료마다 다르면|작업 화면이|오픈탑|수석이 미르에게 RZOR 학습 현황을|본선 잔류 지시 컨이 선적 EDI 에 다른 자리로 실려 오면|터미널이 한 묶음으로 세는 빈 FR 묶음|터미널이 보낸 빈 FR 묶음 목록 서류|오픈탑 컨은 20OT와 40OT 한 가지로 보이고|작업자 선택 화면에서 같은 시작이면 먼저 끝나는 배가 위로|X-RAY 탭 맨 위에 내 몫과 파트너 몫 두 단계 카드|미르 실번호 점검은|선적 EDI 를 기다리는 배가 그 밖의 배로|미르가 실번호 문제를 알린 뒤|앱을 다시 켤 때 지금 없는 항차)/.test(src('src/utils.js')), 'APP_NOTE 가 이번 판(4.11 수석 화면 교대 시각 터미널 읽기 · 4.09 양하 순서 호기별 · 4.08-02 트윈 무게 총중량 · 4.08-01 폰 선택 화면 N대 복원 · 4.08 선박 자료만 받기 · 4.07-02 공컨 개정판 · 4.07 실사 미르 · 4.06 미르 화난 얼굴 · 4.02 콘앱 첫 화면 · 4.01 예상 작업 시간 · 3.72-02 리퍼 체크 안 함 · 3.72-01 선적 자동 가이드 · 3.72 덱플랜 완료 표시 · 3.71 엠티실 음성 · 3.70-02 검수 리스트 · 야드 · 3.69-03 출력물 · 3.69-04 베이상세 · 3.69-05 끼니 · 3.70 덱플랜 · 3.70-01 수화물) 문구');
T(/__CONEV='ConeOne (?:2\.(5[89]|[6-9]\d)|3\.\d\d)/.test(src('public/cone.html')), 'ConeOne 2.58 이상');
T(/_yardA \? YARD_SPEAK/.test(src('src/components/MirFab.jsx')) && /parsed\.yardQuery \? YARD_SPEAK/.test(src('src/components/SearchPanel.jsx')) && /parsed\.yardQuery \? YARD_SPEAK/.test(src('src/pages/GlobalSearchPage.jsx')) && /__mirYardSlow/.test(src('public/cone.html')), '야드 답 느린 낭독 — 네 창구·콘앱이 YARD_SPEAK 한 벌(3.69-01)');
T(/smoke_yard\.cjs/.test(src('build.sh')), 'build.sh 가 이 연막검사를 부른다');
T(/yardQuery/.test(src('src/nlSearch.js')) && (src('src/nlSearch.js').match(/result\.yardQuery = '/g) || []).length === 7, 'nlSearch yardQuery 다섯 갈래(why 두 줄·busy 두 줄)');

console.log(`\n미르 야드 상황 연막검사: ${n - bad}/${n} 통과${bad ? ` — 실패 ${bad}` : ''}`);
process.exit(bad ? 1 : 0);
