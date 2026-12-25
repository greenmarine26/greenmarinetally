// 보관 항차를 그 시각으로 되감고 미르에게 «몇 시에 끝나» 를 묻는 재료 — smoke_board2 와 미르 답 앞뒤 견줌이 같이 쓴다.
//   완료·터미널 실적·작업 보고·조 등록(at · leftAt)을 그 시각까지로 자른다. 터미널 본선현황(termStat·qcWork)은 끝난 값만 남아 있어 keepTerm 이 아니면 뺀다.
function rewind(v0, t, keepTerm) {
  const v = JSON.parse(JSON.stringify(v0));
  for (const m of ['discharge', 'loading']) {
    for (const k of ['completed', 'termWork']) { const c = v[m] && v[m][k]; if (c) for (const cn of Object.keys(c)) if (c[cn] && c[cn].at > t) delete c[cn]; }
  }
  if (v.reports) for (const k of Object.keys(v.reports)) if ((Number(v.reports[k].ts) || Number(k)) > t) delete v.reports[k];
  const cut = (o) => {
    if (!o || typeof o !== 'object') return;
    for (const k of Object.keys(o)) {
      const x = o[k]; if (!x || typeof x !== 'object') continue;
      if (Number(x.at) > t) { delete o[k]; continue; }
      if (Number(x.leftAt) > t) delete x.leftAt;
      cut(x);
    }
  };
  if (v.info) { cut(v.info.craneCrew); if (!keepTerm) { delete v.info.termStat; delete v.info.qcWork; } for (const k of ['dischargeDoneAt', 'loadingDoneAt', 'atdActual']) if (v.info[k] && Date.parse(v.info[k]) > t) delete v.info[k]; }
  return v;
}
//  첫 완료부터 마지막 완료까지 30분마다.
function pointsOf(v) {
  const a = [];
  for (const m of ['discharge', 'loading']) for (const r of Object.values((v[m] && v[m].completed) || {})) if (r && r.at) a.push(r.at);
  if (!a.length) return [];
  a.sort((x, y) => x - y);
  const out = [];
  for (let t = a[0] + 30 * 60000; t < a[a.length - 1]; t += 30 * 60000) out.push(t);
  return out;
}
//  Date.now 와 인자 없는 new Date() 를 한 시각에 묶는다.
function freeze() {
  const R = Date;
  const clock = { now: 0 };
  class D extends R { constructor(...a) { if (a.length) super(...a); else super(clock.now || R.now()); } static now() { return clock.now || R.now(); } }
  global.Date = D;
  return clock;
}
function stubGlobals() {
  global.window = { addEventListener() {}, dispatchEvent() { return true; }, __fbShipBayDict: {} };
  global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  global.document = { addEventListener() {}, dispatchEvent() { return true; }, querySelector() { return null; }, documentElement: { style: {}, setAttribute() {} }, body: { style: {} } };
  try { Object.defineProperty(global, 'navigator', { value: { userAgent: 'node', language: 'ko-KR' }, configurable: true }); } catch (e) { /* */ }
  global.fetch = () => Promise.reject(new Error('연막: 네트워크 없음'));
}
//  한 묶음(mir.js 또는 mirCore.entry)으로 모든 시점을 묻는다. 갱 수를 모를 때 · 알려 준 뒤 · 터미널 본선현황을 남긴 것 셋.
function askAll(M, list, clock, flatten) {
  const out = [];
  for (const [key, v0] of list) for (const t of pointsOf(v0)) {
    for (const [tag, keepTerm, q] of [['', false, '몇 시에 끝나'], ['갱', false, '계속 2갱'], ['터미널', true, '몇 시에 끝나']]) {
      const v = rewind(v0, t, keepTerm);
      clock.now = t;
      if (M._gangPlanReset) M._gangPlanReset();
      if (M._mirThreadReset) M._mirThreadReset();
      const cs = flatten({ [key]: v });
      const a = M.answerOneRaw(q, { voyage: v, voyageKey: key, vsl: String(key).split('_')[0], info: v.info, containers: cs, voyages: { [key]: v }, _now: t });
      out.push([`${key} ${t} ${tag}`, String(a)]);
    }
  }
  return out;
}
module.exports = { rewind, pointsOf, freeze, stubGlobals, askAll };
