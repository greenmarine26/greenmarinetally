// 5.85-05 «마감 텔리와 맞댄 뒤 보관» 연막검사 — 판정 갈래 · 앱이 쓰는 실행부의 3분 쉼과 둘째 판정 · 끝난 배의 글 · «작업 중» 제외. 메모리 DB 만 쓴다.
const { JSDOM } = require('jsdom');
const dom = new JSDOM('<!doctype html><div id="r"></div>', { url: 'http://localhost/' });
for (const k of ['window', 'document', 'localStorage', 'sessionStorage', 'HTMLElement', 'Node']) global[k] = k === 'window' ? dom.window : dom.window[k];
global.requestAnimationFrame = (fn) => setTimeout(fn, 0);   // 알림 띠가 부른다
global.IS_REACT_ACT_ENVIRONMENT = true;
const M = require(process.argv[2]);
//  5.85-05: 자동 보관의 서버 읽기(REST)도 메모리 DB 에서 답한다 — 실 DB 로 나가는 길이 없다. __server 는 구독 사본과 다른 서버 값, __fetchfail 은 못 읽음 흉내.
global.fetch = async (url) => {
  if (/\/collector_heartbeat\.json/.test(String(url))) global.__tries = (global.__tries || 0) + 1;
  const m = String(url).match(/^https:\/\/[^/]+\/(.*)\.json$/);
  if (!m) throw new Error('연막검사 — 실 요청 금지 ' + url);
  const p = m[1].split('/').map(decodeURIComponent);
  if (global.__fetchfail && global.__fetchfail(p.join('/'))) throw new Error('연막검사 — 망 없음');
  let v = global.__server && p.join('/') in global.__server ? global.__server[p.join('/')] : global.__memdb;
  if (!(global.__server && p.join('/') in global.__server)) for (const k of p) v = v == null ? undefined : v[k];
  return { ok: true, status: 200, json: async () => (v == null ? null : JSON.parse(JSON.stringify(v))) };
};
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  ✗ ' + m); } };
const MIN = 60000, H = 3600000;
const T = Date.parse('2026-12-29T10:00:00+09:00');
const info = (x) => ({ vsl: 'TMPZ', voy_d: '1E', voy_l: '2W', dischargeDone: true, dischargeDoneAt: T - H, loadingDone: true, loadingDoneAt: T, ...x });
const hbOn = (now) => ({ at: now - 5 * MIN, tallyMatch: 1 });
const tm = (st, at, x) => ({ st, at, ...x });

//  앞 판(5.85-04) 판정의 사본 — 맞대는 중이 아닐 때는 한 글자도 다르지 않아야 한다.
function oldRule(inf, { chiefs = [], now }) {
  if (!(inf.inspectorDone || inf.dischargeDone || inf.loadingDone)) return { close: false, why: 'notDone' };
  const doneAt = Math.max(Number(inf.inspectorDoneAt) || 0, Number(inf.dischargeDoneAt) || 0, Number(inf.loadingDoneAt) || 0);
  if (!(doneAt > 0)) return { close: false, why: 'noDoneAt' };
  if (now - doneAt > 36 * H) return { close: false, why: 'old', doneAt };
  if (Number(inf.restoredAt) >= doneAt) return { close: false, why: 'restored', doneAt };
  if (inf.voy_l && !inf.loadingDone && !inf.inspectorDone) return { close: false, why: 'loadingVoyNotDone', doneAt };
  let dueAt = doneAt;
  if (chiefs.length) dueAt = Math.max(doneAt, ...chiefs.map((c) => Number(c.lastInputAt) || 0)) + 30 * MIN;
  return { close: now >= dueAt, why: now >= dueAt ? 'due' : 'wait', doneAt, dueAt };
}

console.log('1. 맞대는 중이 아니면 앞 판 그대로');
{
  const infos = [info(), info({ tallyMatch: tm('diff', T + 1) }), info({ tallyMatch: tm('ok', T + 1) }), info({ restoredAt: T + 1 }),
    info({ loadingDone: false, loadingDoneAt: 0 }), info({ dischargeDoneAt: 0, loadingDoneAt: 0 }), info({ dischargeDone: false, loadingDone: false })];
  const chiefSets = [[], [{ name: 'a', lastInputAt: T + 10 * MIN }]];
  let n = 0, bad = 0;
  for (const i of infos) for (const chiefs of chiefSets) for (const d of [-1, 0, MIN, 40 * MIN, 25 * H, 37 * H]) {
    const now = T + d;
    for (const hb of [null, undefined, {}, { at: now }, { at: now, tallyMatch: 0 }, { at: now - 2 * H - 1, tallyMatch: 1 }, { tallyMatch: 1 }]) {
      n++;
      if (JSON.stringify(M.autoCloseTimingOf(i, { chiefs, now, hb })) !== JSON.stringify(oldRule(i, { chiefs, now }))) bad++;
    }
  }
  ok(bad === 0, `앞 판과 같은 판정 ${n}갈래 (다름 ${bad})`);
  ok(M.tallyRuleOn({ at: T - 2 * H, tallyMatch: 1 }, T) === true && M.tallyRuleOn({ at: T - 2 * H - 1, tallyMatch: 1 }, T) === false, '하트비트는 2시간 안만');
}

console.log('2. 맞대는 중');
const run = (x, now, chiefs = []) => M.autoCloseTimingOf(info(x), { chiefs, now, hb: hbOn(now) });
{
  let r = run({ tallyMatch: tm('ok', T + 10 * MIN) }, T + 11 * MIN);
  ok(r.close && r.tallyOk, '같음 → 수석 없으면 바로');
  const busy = [{ name: 'a', lastInputAt: T + 5 * MIN }];
  ok(!run({ tallyMatch: tm('ok', T + 10 * MIN) }, T + 34 * MIN, busy).close && run({ tallyMatch: tm('ok', T + 10 * MIN) }, T + 35 * MIN, busy).close, '같음 → 수석 있으면 30분');
  r = run({ tallyMatch: tm('ok', T - MIN) }, T + 11 * MIN);
  ok(!r.close && r.why === 'tallyWait' && r.dueAt === T + 24 * H, '마지막 완료 앞에 적힌 «같음» 은 옛 판정 — 기다림');
  for (const x of [{}, { tallyMatch: tm('wait', T + MIN) }]) {
    r = run(x, T + 24 * H - 1);
    ok(!r.close && r.why === 'tallyWait' && r.dueAt === T + 24 * H, '텔리 없음·wait → 24시간까지 기다림');
    ok(run(x, T + 24 * H).close, '24시간이 지나면 앞 규칙대로');
    if (x.tallyMatch) ok(run(x, T + 60 * H).close && run(x, T + 60 * H + 1).why === 'old', 'wait — 36시간은 기다림이 풀린 때부터');
    else ok(run(x, T + 36 * H).close && run(x, T + 36 * H + 1).why === 'old', '판정이 아예 없는 배는 36시간이 지나면 앞 판처럼 old — 표지가 켜지는 순간 옛 배를 닫지 않음');
  }
  ok(run({ tallyMatch: tm('diff', T + MIN) }, T + MIN).why === 'tallyDiff' && run({ tallyMatch: tm('diff', T + MIN) }, T + 100 * H).why === 'tallyDiff', '다름 → 저절로 닫지 않음');
  ok(run({ tallyMatch: tm('ok', T + 50 * H) }, T + 80 * H).close && run({ tallyMatch: tm('ok', T + 50 * H) }, T + 86 * H + 1).why === 'old', '늦게 맞은 배는 «같음» 의 시각부터 36시간');
  ok(run({ restoredAt: T + 1 }, T + 100 * H).why === 'restored', '되살린 배가 먼저');
  ok(run({ loadingDone: false, loadingDoneAt: 0 }, T + 100 * H).why === 'loadingVoyNotDone', '선적 완료 없는 배가 먼저');
  ok(run({ dischargeDoneAt: 0, loadingDoneAt: 0 }, T).why === 'noDoneAt', '끝난 때 모름');
  const insp = { vsl: 'TMPZ', inspectorDone: true, inspectorDoneAt: T };
  ok(M.autoCloseTimingOf(insp, { now: T + MIN, hb: hbOn(T + MIN) }).why === 'tallyWait', '수석 손 완료만 있는 배도 같은 규칙');
  const v = { info: info({ tallyMatch: tm('diff', T + 1) }), discharge: { a: 1 }, loading: { b: 1 } };
  ok(M.autoCloseDecision(v, { now: T + H, hb: hbOn(T + H) }).why === 'tallyDiff', '본문 판정에도 하트비트가 든다');
}

console.log('2-1. 새 판이 켜지기 전에 끝난 배(skip)');
{
  const skip = tm('skip', T + 1, { why: '새 판 앞에 끝난 배' });
  const busy = [{ name: 'a', lastInputAt: T + 10 * MIN }];
  let bad = 0;
  for (const x of [{}, { restoredAt: T + 1 }, { loadingDone: false, loadingDoneAt: 0 }]) for (const chiefs of [[], busy]) for (const d of [0, MIN, 40 * MIN, 25 * H, 36 * H, 36 * H + 1, 60 * H]) {
    const i = info({ ...x, tallyMatch: skip });
    if (JSON.stringify(M.autoCloseTimingOf(i, { chiefs, now: T + d, hb: hbOn(T + d) })) !== JSON.stringify(oldRule(i, { chiefs, now: T + d }))) bad++;
  }
  ok(bad === 0, `skip 은 하트비트 표지가 있어도 앞 판 판정 (다름 ${bad})`);
  const now = T + H;
  const text = M.closeRowsOf({ voyages: { k: { info: info({ tallyMatch: skip }), discharge: { a: 1 }, loading: { b: 1 } } }, now, hb: hbOn(now) })[0].text;
  ok(!text.includes('마감텔리') && text.includes('곧 저절로 보관'), 'skip 은 앞 글: ' + text);
  ok(M.tallyLineOf(info({ tallyMatch: skip }), { now, hb: hbOn(now) }) === '', 'skip 은 지금 화면에 덧붙이는 줄 없음');
  const i = info({ terminalStatus: 'working', workStartAt: '2026-12-29 01:00', tallyMatch: skip });
  ok(M.isWorkingNow({ info: i, discharge: { completed: { a: 1 } }, loading: { completed: { b: 1 } } }, now) === true && M.isWorkingNow({ info: i }, now) === true, 'skip 은 «작업 중» 판정도 앞 판 그대로');
}

console.log('2-2. «같음» 뒤에 더 찍힌 완료');
{
  const v = { info: info({ tallyMatch: tm('ok', T + 10 * MIN) }), discharge: { completed: { a: { at: T - H } } }, loading: { completed: { b: { at: T + 20 * MIN } } } };
  const at = (now) => M.autoCloseDecision(v, { now, hb: hbOn(now) });
  ok(at(T + H).why === 'tallyWait' && at(T + H).dueAt === T + 20 * MIN + 24 * H, '본문의 마지막 완료보다 앞선 «같음» 은 기다림');
  ok(at(T + 20 * MIN + 24 * H).close === true && at(T + 20 * MIN + 60 * H).close === true, '그 기준의 24시간이 지나면 닫힘 — 영영 안 닫히지 않음');
  ok(M.autoCloseDecision(v, { now: T + H, hb: null }).close === true, '맞대는 중이 아니면 본문 시각을 보지 않음');
  const x = M.closeRowsOf({ voyages: { k: v }, now: T + H, hb: hbOn(T + H) })[0].text;
  ok(x.includes('마감텔리를 기다립니다'), '끝난 배 글도 같은 기준: ' + x);
}

console.log('2-3. 같은 배가 두 기항 열려 있을 때');
{
  const call = (voyD, voyL, done, extra = {}) => ({ info: { vsl: 'TMPZ', vslFull: 'TIAN MA PING ZHOU', voy_d: voyD, voy_l: voyL, planDate: extra.plan || '', ...(done ? { dischargeDone: true, dischargeDoneAt: T, loadingDone: true, loadingDoneAt: T } : {}) },
    discharge: { ediContainers: { a: {} } }, loading: { ediContainers: { b: {} } } });
  const V = { TMPZ_2044E: call('2044E', '2044W', true, { plan: '2026-12-29 01:00' }), TMPZ_2045E: call('2045E', '2045W', false, { plan: '2027-01-02 01:00' }) };
  const pick = (q, v = V) => (M.pickShipCtx(q, v, null) || {}).key;
  ok(pick('TMPZ 몇 대야') === 'TMPZ_2045E', '미르 — 끝나지 않은 기항 먼저: ' + pick('TMPZ 몇 대야'));
  ok(pick('TMPZ 2044E 몇 대야') === 'TMPZ_2044E' && pick('TMPZ 2044W 선적 몇 대') === 'TMPZ_2044E', '미르 — 물음의 항차번호가 먼저');
  ok(pick('TMPZ2045E 몇 대') === 'TMPZ_2045E', '미르 — 붙여 쓴 배+항차');
  ok(pick('TMPZ 몇 대야', { TMPZ_2044E: V.TMPZ_2044E }) === 'TMPZ_2044E', '미르 — 끝난 배 하나뿐이면 그 배');
  const keys = Object.keys(V), nameOf = (k) => V[k].info.vsl, infoOf = (k) => V[k].info;
  const pk = (q) => M.pickVoyageKey(q, keys, nameOf, infoOf);
  ok(pk('TMPZ 플랜 보여줘') === 'TMPZ_2045E', '플랜 명령 — 끝나지 않은 기항: ' + pk('TMPZ 플랜 보여줘'));
  ok(pk('TMPZ 2044W 플랜') === 'TMPZ_2044E', '플랜 명령 — 선적 항차번호');
  ok(M.pickVoyageKey('TMPZ 플랜', ['TMPZ_2044E'], nameOf, infoOf) === 'TMPZ_2044E', '플랜 명령 — 하나뿐이면 그 배');
  const list = keys.map((k) => ({ key: k, info: V[k].info, has: { discharge: 1, loading: 1 } }));
  ok(M.forecastMatchOf(list, { vsl: 'TMPZ' }).key === 'TMPZ_2045E', '예보 — 끝나지 않은 기항');
  ok(M.forecastMatchOf(list, { vsl: 'TMPZ', voy: '2044W' }).key === 'TMPZ_2044E', '예보 — 항차번호 먼저');
  ok(M.forecastMatchOf(list.slice(0, 1), { vsl: 'TMPZ' }).key === 'TMPZ_2044E', '예보 — 하나뿐이면 그 배');
  const msg = { ymd: '2026-12-29', hm: '18:00', who: '담당', body: 'FULL 20GP X 3', ts: Date.parse('2026-12-29T18:00:00+09:00'), id: 'x' };
  const list2 = [{ key: 'TMPZ_2044E', info: V.TMPZ_2044E.info, has: {} }, { key: 'TMPZ_2045E', info: { ...V.TMPZ_2045E.info, planDate: '2026-12-30 19:00 ~ 2026-12-31 05:00' }, has: {} }];
  const plan = M.kakaoForecastPlanOf({ ship: 'TMPZ', title: '방' }, msg, list2, msg.ts);
  ok(plan && plan.key === 'TMPZ_2044E', '카톡 예보 — 글 날짜와 일정 날짜가 맞으면 끝났어도 그 항차(앞 판): ' + (plan && (plan.key || plan.note)));
}

console.log('2-4. 예보 — 날짜 먼저 · 그 방향으로 본 «끝남»');
{
  const c = (no, plan, x) => ({ key: 'TMPZ_' + no, info: { vsl: 'TMPZ', voy_d: no, voy_l: '', planDate: plan, ...x }, has: {} });
  const done = { dischargeDone: true, dischargeDoneAt: T, loadingDone: true, loadingDoneAt: T };
  const list = [c('2044E', '2026-12-29 01:00 ~ 2026-12-29 09:00', done), c('2045E', '2027-01-02 01:00', {})];
  ok(M.forecastMatchOf(list, { vsl: 'TMPZ', date: '2026-12-29' }).key === 'TMPZ_2044E', '날짜가 맞으면 끝났어도 그 항차');
  ok(M.forecastMatchOf(list, { vsl: 'TMPZ', date: '2026-12-31' }).key === 'TMPZ_2045E', '날짜가 안 맞으면 끝나지 않은 항차');
  const half = [c('2044E', '2026-12-29 01:00', { dischargeDone: true, dischargeDoneAt: T }), c('2045E', '2027-01-02 01:00', {})];
  ok(M.forecastMatchOf(half, { vsl: 'TMPZ', mode: 'loading' }).key === 'TMPZ_2044E', '선적 예보 — 양하만 끝난 배(voy_l 빈칸)는 끝난 배가 아님');
  ok(M.forecastMatchOf(half, { vsl: 'TMPZ' }).key === 'TMPZ_2044E', '방향을 모르면 선적 예보로 본다');
  ok(M.forecastMatchOf(half, { vsl: 'TMPZ', mode: 'discharge' }).key === 'TMPZ_2045E', '양하 예보 — 양하가 끝난 배는 끝난 배');
  const msg = { ymd: '2026-12-30', hm: '10:00', who: '담당', body: 'FULL 20GP X 3', ts: Date.parse('2026-12-30T10:00:00+09:00'), id: 'y' };
  const k = (l) => { const p = M.kakaoForecastPlanOf({ ship: 'TMPZ', title: '방' }, msg, l, msg.ts); return p && (p.key || p.note); };
  const win = [c('2044E', '2026-12-29 20:00 ~ 2026-12-30 20:00', done), c('2045E', '2026-12-31 05:00', {})];
  ok(k(win) === 'TMPZ_2045E', '카톡 — 날짜가 안 맞으면 끝난 일정 안이어도 끝나지 않은 다음 항차: ' + k(win));
  const hw = [c('2044E', '2026-12-29 20:00 ~ 2026-12-30 20:00', { dischargeDone: true, dischargeDoneAt: T }), c('2045E', '2026-12-31 05:00', {})];
  ok(k(hw) === 'TMPZ_2044E', '카톡 — 선적이 아직인 배는 그대로: ' + k(hw));
}

console.log('2-5. 항차번호 말 · 방향');
{
  const call = (vsl, voyD, voyL, done, extra = {}) => ({ info: { vsl, voy_d: voyD, voy_l: voyL, ...(done ? { dischargeDone: true, dischargeDoneAt: T, loadingDone: true, loadingDoneAt: T } : {}), ...extra },
    discharge: voyD ? { ediContainers: { a: {} } } : {}, loading: voyL ? { ediContainers: { b: {} } } : {} });
  const V = { TMPZ_2044E: call('TMPZ', '2044E', '2044W', true), TMPZ_2045E: call('TMPZ', '2045E', '2045W', false) };
  const D = { DJCT_0230E: call('DJCT', '0230E', '0231W', true), DJCT_0232E: call('DJCT', '0232E', '0233W', false) };
  const pick = (q, v = V) => (M.pickShipCtx(q, v, null) || {}).key;
  //  숫자가 있는데 방향 글자까지 온전한 항차가 아니면 앞 판 그대로다 — 미르는 자료가 있는 첫 항차, 플랜 명령은 열지 않는다.
  const rev = { TMPZ_2045E: V.TMPZ_2045E, TMPZ_2044E: V.TMPZ_2044E };
  const P = (q, v = V) => M.pickVoyageKey(q, Object.keys(v), (x) => v[x].info.vsl, (x) => v[x].info);
  for (const q of ['TMPZ 2044 몇 대', 'TMPZ 2045 몇 대', 'TMPZ 2044항차 몇 대', 'TMPZ 3426 어디', 'TMPZ 010베이 플랜', 'TMPZ 2026-12-30 플랜'])
    ok(pick(q) === 'TMPZ_2044E' && pick(q, rev) === 'TMPZ_2045E' && P(q) === null, `앞 판 그대로 «${q}»: ${pick(q)} · ${pick(q, rev)} · ${P(q)}`);
  ok(pick('DJCT 0231W 몇 대', D) === 'DJCT_0230E', '온전한 선적 항차');
  ok(P('TMPZ 3426', { TMPZ_2045E: V.TMPZ_2045E }) === 'TMPZ_2045E' && P('TMPZ 2050E 플랜', { TMPZ_2045E: V.TMPZ_2045E }) === 'TMPZ_2045E', '열린 기항이 하나뿐이면 앞 판처럼 그 기항');
  //  ATPR 처럼 양하 키와 선적 키가 다른 배
  for (const q of ['TMPZ 2044 시프팅 몇 대', 'TMPZ 2044 일정', 'TMPZ 2044 실적']) ok(pick(q) === 'TMPZ_2044E', `뒤에 다른 말이 와도 항차 «${q}»`);
  const A = { ATPR_2657W: call('ATPR', '', '2657W', false, { planLod: 407 }), ATPR_2658E: call('ATPR', '2658E', '', false, { planDis: 279 }) };
  ok(pick('ATPR 양하 몇 대', A) === 'ATPR_2658E' && pick('ATPR 선적 몇 대', A) === 'ATPR_2657W', '미르 — 방향 자료가 있는 기항: ' + pick('ATPR 양하 몇 대', A));
  ok(P('ATPR 양하 플랜', A) === 'ATPR_2658E' && P('ATPR 선적 플랜', A) === 'ATPR_2657W', '플랜 명령 — 방향');
  const A2 = { ATPR_2657E: call('ATPR', '2657E', '', true, { loadingDone: false, loadingDoneAt: 0 }), ATPR_2657W: call('ATPR', '', '2657W', false) };
  ok(pick('ATPR 양하 몇 대', A2) === 'ATPR_2657E', '양하가 끝난 양하 키라도 양하를 물으면 그 키: ' + pick('ATPR 양하 몇 대', A2));
}

console.log('2-7. R 처럼 앞에 글자가 붙은 항차 · 베이·날짜');
{
  const call = (no, done) => ({ info: { vsl: 'RZOR', voy_d: no + 'E', voy_l: no + 'W', ...(done ? { dischargeDone: true, dischargeDoneAt: T, loadingDone: true, loadingDoneAt: T } : {}) }, discharge: { ediContainers: { a: {} } }, loading: { ediContainers: { b: {} } } });
  const V = { RZOR_R142E: call('R142', true), RZOR_R143E: call('R143', false) };
  const pick = (q) => (M.pickShipCtx(q, V, null) || {}).key;
  const P = (q) => M.pickVoyageKey(q, Object.keys(V), (x) => V[x].info.vsl, (x) => V[x].info);
  ok(pick('RZOR R142E 몇 대') === 'RZOR_R142E' && P('RZOR R143W 플랜') === 'RZOR_R143E' && P('RZOR R142E 플랜') === 'RZOR_R142E', '앞 글자가 붙은 온전한 항차');
  for (const q of ['RZOR R142 몇 대', 'RZOR 142E 몇 대', 'RZOR 142항차 몇 대', 'RZOR 010베이 플랜']) ok(pick(q) === 'RZOR_R142E' && P(q) === null, `앞 판 그대로 «${q}»: ${pick(q)} · ${P(q)}`);
  ok(pick('RZOR 몇 대') === 'RZOR_R143E' && P('RZOR 플랜') === 'RZOR_R143E', '배 이름만 부르면 끝나지 않은 기항');
}

console.log('2-8. 앞 판과 기계 대조 — 보관본의 모든 배 · 이웃 기항 짝');
{
  const rows = require(__dirname + '/fixtures/calls58505.json');
  const infoOfRow = ([key, vsl, vslFull, voy, voy_d, voy_l, planDis, planLod, planDate]) => ({ key, info: { vsl, vslFull, voy, voy_d, voy_l, planDis, planLod, planDate } });
  const ships = {};
  for (const r of rows.map(infoOfRow)) (ships[r.info.vsl] = ships[r.info.vsl] || []).push(r);
  //  ── 앞 판(HEAD b1bec52) 함수 사본 — 배 이름을 바로 적은 물음에서 타는 갈래 ──
  const oldPickVoyageKey = (query, keys, nameOf) => {
    const t = String(query || '').toUpperCase(), ks = keys.map(String);
    let hit = ks.filter((k) => t.includes(k.split('_')[0].toUpperCase()));
    if (!hit.length) hit = ks.filter((k) => { const n = String(nameOf(k) || '').toUpperCase(); return n.length >= 3 && t.includes(n); });
    if (hit.length > 1) { const nar = hit.filter((k) => { const p = k.split('_')[1]; return p && t.includes(p.toUpperCase()); }); if (nar.length === 1) hit = nar; }
    return hit.length === 1 ? hit[0] : null;
  };
  const oldPickShip = (query, voyages) => {
    const Q = String(query).toUpperCase(); let best = null;
    for (const [k, v] of Object.entries(voyages)) {
      const names = [v.info.vsl, v.info.vslFull].filter(Boolean).map((x) => String(x).toUpperCase());
      if (names.some((n) => n.length >= 3 && Q.includes(n))) { const has = !!(v.discharge.ediContainers || v.loading.ediContainers); if (!best || (has && !best.has)) best = { key: k, has }; }
    }
    return best && best.key;
  };
  const oldForecast = (list, fc) => {
    const core = (x) => { const n = String(x || '').toUpperCase().replace(/[\s\-_.]/g, ''); return n.replace(/[EWNS]+$/, '').replace(/^0+/, '') || n; };
    const vslOf = (v) => String(v.info.vsl || '').toUpperCase().replace(/\s+/g, '');
    const byVoy = fc.voy ? list.find((v) => [v.info.voy, v.info.voy_d, v.info.voy_l].some((x) => x && core(x) === core(fc.voy))) : null;
    if (byVoy) return byVoy;
    const same = list.filter((v) => vslOf(v).startsWith(fc.vsl));
    return (fc.date ? same.find((v) => String(v.info.planDate || '').startsWith(fc.date)) : null) || same[0] || null;
  };
  const sideOf = (i, m) => (m === 'discharge' ? !!(i.voy_d || Number(i.planDis) > 0) : !!(i.voy_l || Number(i.planLod) > 0));
  const bare = (no) => String(no).replace(/^[A-Z]+/, '').replace(/[EWNS]+$/, '').replace(/^0+/, '');
  //  물음 꼴. d·l 은 그 기항의 양하·선적 번호.
  const forms = (V, d, l) => {
    const no = d || l, lv = l || no, n = bare(no), pre = no.replace(/[EWNS]+$/, ''), suf = no.slice(pre.length);
    const out = ['몇 대', '양하 몇 대', '선적 몇 대', '하역 몇 대', '플랜 보여줘', '010베이 플랜', '026 베이', '베이 10 플랜', '3426 어디', '3426', '2026-12-30 플랜', '2026년 12월 30일',
      '13:00 작업', '1300시 작업', '40피트 몇 대', '9999 플랜', `${no} 몇 대`, `${no} 플랜`, `${lv} 몇 대`, `${lv} 선적`, `${pre} 몇 대`, `${pre}항차`, `${n}항차 몇 대`, `${n}${suf} 몇 대`, `${n} 몇 대`, `${pre} 선적 몇 대`].map((q) => `${V} ${q}`);
    out.push(`${V}${no} 몇 대`);
    return out;
  };
  const DONE = { dischargeDone: true, dischargeDoneAt: T, loadingDone: true, loadingDoneAt: T };
  const worse = []; let total = 0, better = 0, pairs = 0, formN = 0;
  for (const list of Object.values(ships)) {
    for (let i = 0; i < list.length; i++) {
      const pair = list.length > 1 ? list.slice(i, i + 2) : list;
      if (list.length > 1 && pair.length < 2) continue;
      for (const doneMask of pair.length > 1 ? [1, 0, 3, 2] : [0, 1]) {
        pairs++;
        const calls = pair.map((c, j) => ({ key: c.key, info: { ...c.info, ...((doneMask >> j) & 1 ? DONE : {}) } }));
        const voyages = Object.fromEntries(calls.map((c) => [c.key, { info: c.info, discharge: sideOf(c.info, 'discharge') ? { ediContainers: { a: {} } } : {}, loading: sideOf(c.info, 'loading') ? { ediContainers: { b: {} } } : {} }]));
        const keys = calls.map((c) => c.key), nameOf = (k) => voyages[k].info.vsl, infoOf = (k) => voyages[k].info, isDone = (k) => M.voyageMarkedDone(voyages[k].info);
        //  정답 셈 — ① 방향 글자까지 온전한 항차가 한 기항의 voy_d·voy_l·키와 같으면 그 기항 ② 아니면서 숫자가 있으면 앞 판과 똑같아야 한다
        //    ③ 숫자가 없으면 물은 방향이 있는 기항 가운데 끝나지 않은 것(다 끝났으면 전부).
        for (const c of calls) {
          const fs2 = forms(c.info.vsl, c.info.voy_d, c.info.voy_l); formN = Math.max(formN, fs2.length);
          for (const q of fs2) {
            total++;
            const mo = oldPickShip(q, voyages), mn = (M.pickShipCtx(q, voyages, null) || {}).key;
            const po = oldPickVoyageKey(q, keys, nameOf), pn = M.pickVoyageKey(q, keys, nameOf, infoOf);
            const rest = q.split(c.info.vslFull).join(' ').split(c.info.vsl).join(' ');
            const exact = calls.filter((x) => [x.info.voy_d, x.info.voy_l, x.key.split('_')[1]].some((n) => n && /\d[EWNS]$/.test(n) && new RegExp(`(^|[^0-9])${n}(?![A-Z0-9])`).test(q)));
            let g;
            if (exact.length === 1) g = [exact[0].key];
            else if (/\d/.test(rest)) g = null;
            else {
              const dis = /양하|하역/.test(q), lod = /선적/.test(q);
              let pool = calls;
              if (dis !== lod) { const sd = pool.filter((x) => sideOf(x.info, dis ? 'discharge' : 'loading')); if (sd.length) pool = sd; }
              const live = pool.filter((x) => !isDone(x.key));
              g = (live.length ? live : pool).map((x) => x.key);
            }
            if (g === null) {
              if (mn !== mo) worse.push(`미르(앞 판과 달라짐) «${q}» ${keys}/${doneMask}: ${mo} → ${mn}`);
              if (pn !== po) worse.push(`플랜(앞 판과 달라짐) «${q}» ${keys}/${doneMask}: ${po} → ${pn}`);
              continue;
            }
            if (g.includes(mo) && !g.includes(mn)) worse.push(`미르 «${q}» ${keys}/${doneMask}: ${mo} → ${mn}`);
            else if (!g.includes(mo) && g.includes(mn)) better++;
            //  플랜 명령은 앞 판이 찾은 결과가 있으면 그대로다.
            if (po !== null && pn !== po) worse.push(`플랜 «${q}» ${keys}/${doneMask}: ${po} → ${pn}`);
            else if (po === null && pn !== null && !g.includes(pn)) worse.push(`플랜(새로 연 것) «${q}» ${keys}/${doneMask}: ${pn}`);
            else if (po === null && pn !== null) better++;
          }
          for (const fc of [{}, { mode: 'loading' }, { mode: 'discharge' }, { date: String(c.info.planDate).slice(0, 10) }, { date: '2031-01-01' }, { voy: c.info.voy_d || c.info.voy_l }]) {
            const f = { vsl: c.info.vsl, ...fc }, o = oldForecast(calls, f), n = M.forecastMatchOf(calls, f);
            const side = f.mode === 'discharge' ? 'dischargeDone' : 'loadingDone';
            const live = calls.filter((x) => !x.info[side]);
            const dated = f.date && calls.filter((x) => String(x.info.planDate).startsWith(f.date));
            const g = f.voy || (dated && dated.length) ? [o.key] : (live.length ? live : calls).map((x) => x.key);
            total++;
            if (g.includes(o.key) && !g.includes(n && n.key)) worse.push(`예보 ${JSON.stringify(f)} ${keys}/${doneMask}: ${o.key} → ${n && n.key}`);
            else if (!g.includes(o.key) && n && g.includes(n.key)) better++;
          }
        }
      }
    }
  }
  //  넷째 검수의 보기 — 그 배의 항차 전부를 놓고, 첫 항차만 끝났을 때와 아무것도 안 끝났을 때.
  for (const q of ['DJCT 0231', 'DJCT 231W', 'ATPR 2655 선적', 'ATPR 2657', 'DJCF 155S', 'TMPZ 2044 장비']) {
    for (const firstDone of [true, false]) {
      const calls = ships[q.split(' ')[0]].map((c, j) => ({ key: c.key, info: { ...c.info, ...(firstDone && j === 0 ? DONE : {}) } }));
      const voyages = Object.fromEntries(calls.map((c) => [c.key, { info: c.info, discharge: sideOf(c.info, 'discharge') ? { ediContainers: { a: {} } } : {}, loading: sideOf(c.info, 'loading') ? { ediContainers: { b: {} } } : {} }]));
      const keys = calls.map((c) => c.key), nameOf = (k) => voyages[k].info.vsl, infoOf = (k) => voyages[k].info;
      const mo = oldPickShip(q, voyages), mn = (M.pickShipCtx(q, voyages, null) || {}).key, po = oldPickVoyageKey(q, keys, nameOf), pn = M.pickVoyageKey(q, keys, nameOf, infoOf);
      ok(mn === mo && pn === po, `«${q}» 앞 판 그대로: 미르 ${mo}/${mn} · 플랜 ${po}/${pn}`);
    }
  }
  console.log(`  대조 ${total}건 · 짝·상태 ${pairs} · 물음 꼴 ${formN} · 새 판이 나아진 것 ${better}`);
  ok(rows.length >= 70 && formN >= 20 && total > 5000, '보관본 전체를 대조함');
  ok(!worse.length, `앞 판이 맞고 새 판이 틀린 것 ${worse.length}건: ${worse.slice(0, 8).join(' | ')}`);
}

console.log('2-6. 36시간의 기준 시각');
{
  const v = { info: info(), discharge: { completed: { a: { at: T + 30 * H } } }, loading: { completed: {} } };
  const at = (h) => M.autoCloseDecision(v, { now: T + h * H, hb: hbOn(T + h * H) });
  ok(at(50).why === 'tallyWait' && at(55).close === true && at(30 + 36).close === true && at(30 + 37).why === 'old', '본문 마지막 완료부터 24시간 기다리고 36시간까지: ' + at(50).why);
}

console.log('3. 끝난 배의 글');
{
  const now = T + H;
  const rows = (x, hb = hbOn(now)) => M.closeRowsOf({ voyages: { k: { info: info(x), discharge: { a: 1 }, loading: { b: 1 } } }, now, hb })[0].text;
  ok(/마감텔리를 기다립니다 · 늦어도 12-30 10:00 저절로 보관|마감텔리를 기다립니다 · 늦어도 .*10:00 저절로 보관/.test(rows({})), '기다리는 배 글: ' + rows({}));
  const d = rows({ tallyMatch: tm('diff', T + 1, { d: { t: 120, a: 118 }, l: { t: 50, a: 50 } }) });
  ok(d.includes('마감텔리와 다름 — 양하 앱 118 / 텔리 120 · 자료를 찾는 중') && !d.includes('선적 앱'), '다른 배 글: ' + d);
  ok(rows({ tallyMatch: tm('diff', T + 1, { why: '등록 빠짐 2대' }) }).includes('마감텔리와 다름 — 등록 빠짐 2대'), '수가 같고 까닭만 있는 다름');
  ok(rows({ tallyMatch: tm('ok', T + 1) }).includes('마감텔리와 같음 · 곧 저절로 보관'), '맞은 배 글');
  ok(!rows({ tallyMatch: tm('diff', T + 1) }, null).includes('마감텔리'), '맞대는 중이 아니면 앞 글');
  ok(M.tallyLineOf(info(), { now, hb: null }) === '' && M.tallyLineOf(info({ tallyMatch: tm('ok', T + 1) }), { now, hb: hbOn(now) }) === '마감텔리와 같음', '지금 화면 한 줄');
}

console.log('4. «작업 중» 으로 세지 않음');
{
  const now = T + H;
  const plain = { vsl: 'TMPZ', terminalStatus: 'working', workStartAt: '2026-12-29 01:00' };
  const base = { ...plain, tallyMatch: tm('wait', T + 1) };
  const body = { discharge: { completed: { a: 1 } }, loading: { completed: { b: 1 } } };
  ok(M.isWorkingNow({ info: base, ...body }, now) === true, '완료 표시가 없으면 작업 중');
  ok(M.isWorkingNow({ info: info(plain), ...body }, now) === true, '수집기가 tallyMatch 를 적지 않은 배는 앞 판 그대로');
  ok(M.isWorkingNow({ info: info(base), ...body }, now) === false, '맞대는 중인 끝난 배는 아님');
  ok(M.isWorkingNow({ info: info(base) }, now) === false, 'info 만 쥔 기기에서도 아님');
  ok(M.isWorkingNow({ info: info({ ...base, loadingDone: false, loadingDoneAt: 0 }), ...body }, now) === true, '선적이 남았으면 작업 중');
  ok(M.isWorkingNow({ info: { ...base, dischargeDone: true, planLod: 30 }, discharge: body.discharge }, now) === true, '선적 자료를 기다리는 배는 작업 중');
}

console.log('5. 실행부 — 3분 쉼 · 서버에서 다시 읽은 뒤의 판정');
(async () => {
  let clock = T + H;
  const realNow = Date.now;
  Date.now = () => clock;
  let tick = null;
  const realSI = global.setInterval, realCI = global.clearInterval;
  global.setInterval = (fn, ms) => { if (ms === 30000) { tick = fn; return 1; } return realSI(fn, ms); };
  global.clearInterval = (id) => { if (id !== 1) realCI(id); };
  const ship = () => ({ info: info(), discharge: { x: 1 }, loading: { y: 1 } });
  const P = (p) => { M.useAutoCloseVoyages(p); return null; };
  const mount = async (hb) => {
    const root = M.createRoot(document.createElement('div'));
    const render = (h) => M.act(async () => { root.render(M.React.createElement(P, { voyagesAll: global.__memdb.voyages, inspectors: {}, inspector: '박진우', heartbeat: h })); });
    await render(hb);
    return { render, stop: () => M.act(async () => root.unmount()) };
  };
  const step = async (ms) => { clock += ms; await tick(); };
  const alive = () => !!global.__memdb.voyages.TMPZ_1;

  global.__memdb = { voyages: { TMPZ_1: ship() } };
  let h = await mount(null);
  await step(30000);
  ok(alive(), '하트비트를 한 번도 못 받았으면 첫 판정은 쉼');
  await h.render(hbOn(clock));
  await step(30000);
  ok(alive(), '하트비트가 오면 기다리는 배는 닫지 않음');
  await h.stop();

  global.__memdb = { voyages: { TMPZ_1: ship() } };
  h = await mount(null);
  await step(M.HB_GRACE_MS - 1);
  ok(alive(), '3분 전에는 쉼');
  await step(2);
  ok(!alive(), '3분이 지나도 못 받으면 앞 판처럼 닫음');
  await h.stop();

  //  화면이 쥔 사본에는 판정이 없고 서버에는 «다름» — 둘째 판정이 막는다.
  global.__memdb = { collector_heartbeat: hbOn(clock), voyages: { TMPZ_1: { ...ship(), info: info({ tallyMatch: tm('ok', T + 1) }) } } };
  const local = JSON.parse(JSON.stringify(global.__memdb.voyages));
  global.__memdb.voyages.TMPZ_1.info.tallyMatch = tm('diff', T + 2);
  const root = M.createRoot(document.createElement('div'));
  await M.act(async () => { root.render(M.React.createElement(P, { voyagesAll: local, inspectors: {}, inspector: '박진우', heartbeat: hbOn(clock) })); });
  await step(30000);
  ok(alive(), '서버에서 다시 읽은 판정에도 하트비트가 들어가 «다름» 은 보관하지 않음');
  await M.act(async () => root.unmount());

  const open = async (hb) => {
    const r = M.createRoot(document.createElement('div'));
    await M.act(async () => { r.render(M.React.createElement(P, { voyagesAll: JSON.parse(JSON.stringify(global.__memdb.voyages)), inspectors: {}, inspector: '박진우', heartbeat: hb })); });
    return () => M.act(async () => r.unmount());
  };
  console.log('6. 잠들었다 깬 기기 · 서버에서 새로 읽기');
  for (const st of ['diff', 'wait']) {
    clock = T + 4 * H;
    global.__memdb = { collector_heartbeat: hbOn(clock), voyages: { TMPZ_1: { ...ship(), info: info({ tallyMatch: tm(st, T + 1) }) } } };
    const stop = await open({ at: clock - 3 * H, tallyMatch: 1 });
    await step(30000);
    ok(alive(), `구독이 쥔 하트비트가 3시간 묵었어도 서버 값으로 «${st}» 배를 닫지 않음`);
    await stop();
  }
  clock = T + H;
  global.__memdb = { voyages: { TMPZ_1: ship() } };
  global.__fetchfail = (p) => p === 'collector_heartbeat';
  let stop = await open({ at: clock, cycleMin: 5 });
  for (let i = 0; i < 12; i++) await step(30000);
  ok(alive(), '서버의 하트비트를 못 읽으면 3분이 넘어도 닫지 않음');
  global.__fetchfail = null;
  await step(30000);
  ok(!alive(), '읽히면 다음 확인에서 판정(표지 없음 → 앞 규칙으로 닫음)');
  await stop();
  global.__memdb = { voyages: { TMPZ_1: ship() } };
  const server = ship(); server.discharge.completed = { NEWU1234567: { at: T - MIN } };
  global.__server = { 'voyages/TMPZ_1': server };
  await M.fbAutoCloseVoyage('TMPZ_1', () => ({ close: true }));
  const arc = (global.__memdb.archive || {}).TMPZ_1;
  ok(!!(arc && arc.discharge && arc.discharge.completed && arc.discharge.completed.NEWU1234567), '보관본은 서버에서 새로 읽은 항차 — 구독 사본이 아님');
  global.__server = null;

  console.log('7. 본문 없이 info 만 쥔 기기 · 시험장');
  {
    clock = T + 55 * H;
    const full = ship(); full.discharge.completed = { NEWU1: { at: T + 30 * H } };
    global.__memdb = { collector_heartbeat: hbOn(clock), voyages: { TMPZ_1: full } };
    const r = M.createRoot(document.createElement('div'));
    await M.act(async () => { r.render(M.React.createElement(P, { voyagesAll: { TMPZ_1: { info: full.info } }, inspectors: {}, inspector: '박진우', heartbeat: hbOn(clock) })); });
    await step(30000);
    ok(!alive(), 'info 만으로는 36시간이 지난 것 같아도 본문의 마지막 완료로 다시 판정해 닫음');
    await M.act(async () => r.unmount());
    global.__memdb = { voyages: { TMPZ_1: ship() } };
    const real = ship(); real.discharge.completed = { REAL1: { at: T - MIN } };
    global.__server = { 'voyages/TMPZ_1': real };
    global.__fetchfail = () => true;
    window.__SANDBOX__ = true;
    await M.fbAutoCloseVoyage('TMPZ_1', () => ({ close: true }));
    const a2 = (global.__memdb.archive || {}).TMPZ_1;
    ok(!!a2 && !(a2.discharge.completed || {}).REAL1, '시험장 — 실 DB(REST)가 아니라 get() 으로 읽음');
    window.__SANDBOX__ = false; global.__server = null; global.__fetchfail = null;
  }

  console.log('8. 서버 판정이 기다림·다름이면 통째로 다시 읽지 않는다(시도마다 하트비트를 먼저 읽으므로 그 수를 센다)');
  {
    const M5 = 5 * MIN;
    const run8 = async (localInfo, server, hbAt) => {
      clock = hbAt;
      global.__memdb = { collector_heartbeat: hbOn(clock), voyages: { TMPZ_1: server } };
      global.__tries = 0;
      const r = M.createRoot(document.createElement('div'));
      let cur = localInfo, stale = false;
      const render = () => M.act(async () => { r.render(M.React.createElement(P, { voyagesAll: { TMPZ_1: { info: cur } }, inspectors: {}, inspector: '박진우', heartbeat: stale ? { at: clock - 3 * H, tallyMatch: 1 } : hbOn(clock) })); });
      await render();
      const go = async (times, ms = M5) => { for (let i = 0; i < times; i++) { if (!stale) global.__memdb.collector_heartbeat = hbOn(clock + ms); await render(); await step(ms); } };
      return { go, info: (v) => { cur = v; }, stale: (v, serverToo) => { stale = v; if (serverToo) global.__memdb.collector_heartbeat = { at: clock - 3 * H, tallyMatch: 1 }; }, stop: () => M.act(async () => r.unmount()) };
    };
    const later = ship(); later.discharge.completed = { N1: { at: T + 20 * H } };
    let x = await run8(info(), later, T + 25 * H);
    await x.go(11);
    ok(global.__tries === 1 && !!global.__memdb.voyages.TMPZ_1, '기다림 — 한 시간 안에는 한 번만 받음: ' + global.__tries);
    await x.go(3);
    ok(global.__tries === 2, '한 시간이 지나면 다시 봄: ' + global.__tries);
    x.info(info({ tallyMatch: tm('wait', T + 26 * H) })); await x.go(1, 30000);
    ok(global.__tries === 3, 'info 가 바뀌면 바로 다시 봄: ' + global.__tries);
    await x.stop();
    const diff = ship(); diff.info = info({ tallyMatch: tm('diff', T + H) });
    x = await run8(info(), diff, T + 25 * H);
    await x.go(11);
    ok(global.__tries === 1, '다름 — 한 시간 안에는 한 번만 받음: ' + global.__tries);
    await x.stop();
    const skip = ship(); skip.info = info({ tallyMatch: tm('skip', T + H) });
    x = await run8(skip.info, skip, T + 50 * H);
    await x.go(3, H);
    ok(global.__tries === 0, 'skip 인 36시간 지난 배는 통째로 받지 않음: ' + global.__tries);
    await x.stop();
    //  잠들었다 깨면 구독 하트비트가 낡아 1차는 «닫기», 서버는 «다름». 그 뒤 구독이 새로워졌다가 수집기가 멎으면 앞 판처럼 보관해야 한다.
    const d2 = ship(); d2.info = info({ tallyMatch: tm('diff', T + H) });
    x = await run8(d2.info, d2, T + 4 * H);
    x.stale(true); await x.go(1, 30000);
    ok(!!global.__memdb.voyages.TMPZ_1 && global.__tries === 1, '깬 직후 — 서버의 «다름» 이 막음');
    x.stale(false); await x.go(1, 30000);
    x.stale(true, true); await x.go(1, 30000);
    ok(!global.__memdb.voyages.TMPZ_1, '그 뒤 수집기가 멎으면 기억에 막히지 않고 앞 판처럼 보관');
    await x.stop();
  }

  Date.now = realNow; global.setInterval = realSI; global.clearInterval = realCI;
  console.log(`\n결과: 통과 ${pass} · 실패 ${fail}`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('✗ 실행 실패', e); process.exit(1); });
