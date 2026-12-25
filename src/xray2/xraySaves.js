// X-RAY 새 화면의 저장 줄 세우기 — 컨마다 «아직 서버에 안 들어간 뜻»(번호·봉인자)과 저장 상태를 갖는다. 저장 자체는 넘겨받은 run(XrayTab 의 fbSetXraySeal 한 벌)이 하고, 여기서는 차례·이음·15초·실패 표시만 본다.
//   · 같은 컨의 저장은 앞 저장이 **실제로 끝난 뒤** 나간다(15초가 지나 «실패»로 보여도 앞 것이 살아 있으면 기다린다 — 차례가 뒤집히지 않게).
//   · 뒤 저장은 앞에서 못 들어간 번호를 함께 싣는다. [봉인함]은 «그때 그 번호»에 한 뜻이라 번호가 달라진 저장에는 싣지 않고 «저장 안 됨 · 봉인자»로 남긴다.
//   · 화면을 나갔다 돌아와도 «저장 안 됨»이 남도록 화면 밖(이 모듈)에 둔다. 새로고침하면 지워진다.
export const XRAY_SAVE_TIMEOUT = 15000;

//  `${voyageKey}/${cn}` → { num, who, running, tail, last, msg }
//    num = { val, known(우리가 보았거나 보낸 번호), seen(답이 다 온 뒤 처음 본 서버 번호를 적었는가), failed, armed } · who = { opt, forNum, by(누른 때의 로그인 이름), before(누르기 전 봉인자), failed, armed }
//    armed — 실패한 뒤 구독에 «내 값이 아닌 것»이 한 번이라도 보였는가. 거절된 저장이 잠깐 비친 것을 «들어왔다»로 보지 않는다.
const store = new Map();
const listeners = new Set();
const fills = new Map();   // voyageKey → «앞자리 모두 바꾸기» 로 고른 세 자리(빈 줄에만 쓴다)
export const xrayFillOf = (vk) => fills.get(vk) || '';
export const setXrayFill = (vk, v) => { fills.set(vk, v); };
const keyOf = (vk, cn) => `${vk}/${cn}`;
const emit = () => { for (const f of [...listeners]) f(); };
const has = (e) => !!(e.num || e.who);
const tidy = (k, e) => { if (!has(e) && !e.running && store.get(k) === e) store.delete(k); };
//  서버 답이 다 온 뒤에 처음 본 값은 «원래 있던 것»이다(내 저장이 덮어 보여 주던 것이 되돌아온다). 그 뒤에 또 달라지면 다른 폰이 바꾼 것이다.
const otherWon = (num, cur) => num.failed && num.seen && cur !== num.val && !num.known.has(cur);
/** 봉인자 뜻이 남기려는 이름 — 해제면 ''. */
export const xrayWhoName = (w) => (w.opt.sealer !== undefined ? w.opt.sealer : w.opt.register ? w.by : '');

export function subscribeXraySaves(f) { listeners.add(f); return () => { listeners.delete(f); }; }
/** 아직 서버에 안 들어간 것이 있는 컨만 — { num, who, status: 'saving'|'fail', msg } */
export function xraySaveOf(vk, cn) {
  const e = store.get(keyOf(vk, cn));
  if (!e || !has(e)) return null;
  const busy = !!e.last && !e.last.settled && !e.last.timedOut;
  return { num: e.num, who: e.who, status: busy ? 'saving' : 'fail', msg: e.msg };
}
/** 화면에 보일 번호 — 못 들어간 번호가 있으면 그것, 다른 폰이 그 사이 바꿨으면 새 값. */
export const xrayShownNum = (job, cur) => (job && job.num && !otherWon(job.num, cur) ? job.num.val : cur);
/** 아직 서버에서 끝나지 않은 저장이 있는가 — 일괄 등록이 옛 값을 다시 쓰지 않게 본다. */
export function xraySaving(vk) {
  for (const [k, e] of store) if (k.startsWith(vk + '/') && e.running) return true;
  return false;
}
/** 저장이 안 됐거나 아직 안 끝난 대수. */
export function xrayUnsavedCount(vk) { let n = 0; for (const [k, e] of store) if (k.startsWith(vk + '/') && has(e)) n += 1; return n; }
export function resetXraySaves() { for (const e of store.values()) if (e.last) clearTimeout(e.last.timer); store.clear(); fills.clear(); emit(); }

/**
 * @param req { vk, cn, eseal, cur(지금 서버 번호), curSealer, by(로그인 이름), num(번호를 고쳤으면), sealerOpt(봉인자를 눌렀으면), retry }
 * @param run (seal, eseal, sealerOpt) => Promise — 저장 한 벌
 * @param look () => 지금 구독에 보이는 그 컨의 { cSeal, sealer } | undefined
 */
export function queueXraySave(req, run, look) {
  const k = keyOf(req.vk, req.cn);
  const e = store.get(k) || { num: null, who: null, running: 0, tail: null, last: null, msg: '' };
  if (e.num && otherWon(e.num, req.cur)) e.num = null;
  let num = e.num;
  if (req.num !== undefined) num = { val: req.num, known: new Set([...(e.num ? [...e.num.known, e.num.val] : []), req.cur]), seen: false, failed: false, armed: false };
  const seal = num ? num.val : req.cur;

  const before = e.who ? e.who.before : req.curSealer;
  let who = null;      // 이번 저장이 싣는 봉인자 뜻
  let keep = e.who;    // 싣지 않고 남겨 두는 것까지 합친 새 봉인자 뜻
  if (req.sealerOpt !== undefined) who = keep = { opt: req.sealerOpt, forNum: seal, by: req.by, before, failed: false, armed: false };
  else if (e.who && (req.retry || e.who.forNum === seal)) {
    //  앞에서 누른 [봉인함] 을 이어 싣는다 — 그 사이 로그인이 바뀌었으면 누른 사람 이름으로.
    const opt = e.who.opt.register === true && e.who.by !== req.by ? { sealer: e.who.by } : e.who.opt;
    who = keep = { ...e.who, opt, forNum: seal, failed: false, armed: false };
  }
  //  번호가 없는 컨에는 봉인자를 새로 적지 않는다(해제는 된다).
  if (!seal && keep && keep.opt.register !== false) { who = null; keep = null; }
  if (!who && req.num === undefined && !(req.retry && num)) { e.who = keep; tidy(k, e); emit(); return; }

  const sealerOpt = who ? who.opt : undefined;
  const prev = e.last;
  //  Enter 와 blur 가 겹쳐도 한 번.
  if (prev && !prev.settled && !prev.timedOut && prev.seal === seal && prev.eseal === req.eseal && JSON.stringify(prev.sealerOpt) === JSON.stringify(sealerOpt)) return;
  if (prev) clearTimeout(prev.timer);

  const job = { seal, eseal: req.eseal, sealerOpt, num, who, settled: false, timedOut: false, timer: null };
  const go = () => run(job.seal, job.eseal, job.sealerOpt);
  //  앞 저장이 없거나 끝났으면 바로 부르고, 살아 있으면 뒤에 선다.
  const p = e.running ? e.tail.then(go, go) : new Promise((res) => res(go()));
  Object.assign(e, { num, who: keep, last: job, tail: p, running: e.running + 1 });
  if (num) { num.failed = false; num.seen = false; }
  store.set(k, e);

  const failNow = (msg) => {
    const row = look();
    if (job.num && e.num === job.num) { e.num.failed = true; e.num.armed = !row || row.cSeal !== e.num.val; }
    if (job.who && e.who === job.who) { e.who.failed = true; e.who.armed = !row || row.sealer !== xrayWhoName(e.who); }
    e.msg = msg;
  };
  job.timer = setTimeout(() => {
    if (store.get(k) !== e || e.last !== job || job.settled) return;
    job.timedOut = true;
    failNow('15초 동안 응답이 없습니다');
    emit();
  }, XRAY_SAVE_TIMEOUT);
  const done = () => { job.settled = true; e.running -= 1; clearTimeout(job.timer); };
  p.then(() => {
    done();
    if (job.num && e.num === job.num) e.num = null;
    else if (e.num) e.num.known.add(job.seal);
    if (job.who && e.who === job.who) e.who = null;
    tidy(k, e);
    emit();
  }, (err) => {
    done();
    if (store.get(k) === e) failNow((err && err.message) ? String(err.message) : String(err));
    tidy(k, e);
    emit();
    console.warn('[X-RAY 새 화면] 저장 실패', req.cn, err);
  });
  emit();
}

/**
 * 서버 답이 다 온 뒤에 남은 실패 표시를 구독과 맞춘다 — 답이 오기 전에는 구독만 보고 지우지 않는다(내 저장이 먼저 비친 것일 수 있다).
 * 다른 길로 들어왔거나, 다른 폰 번호가 이겼거나, 다른 폰이 먼저 봉인했으면 지운다. rows = [{ cn, cSeal, sealer }]
 */
export function reconcileXraySaves(vk, rows) {
  let changed = false;
  for (const r of rows) {
    const k = keyOf(vk, r.cn);
    const e = store.get(k);
    if (!e || !has(e) || e.running) continue;
    const n = e.num;
    if (n && n.failed) {
      if (!n.seen) { n.known.add(r.cSeal); n.seen = true; }
      if (otherWon(n, r.cSeal) || (n.armed && r.cSeal === n.val)) { e.num = null; changed = true; }
      else if (r.cSeal !== n.val) n.armed = true;
    }
    const w = e.who;
    if (w && w.failed) {
      const name = xrayWhoName(w);
      const first = w.opt.register !== false && !!r.sealer && r.sealer !== name && r.sealer !== w.before;   // 먼저 들어간 것이 이긴다
      if (first || (w.armed && r.sealer === name && r.cSeal === w.forNum)) { e.who = null; changed = true; }
      else if (r.sealer !== name) w.armed = true;
    }
    tidy(k, e);
  }
  if (changed) emit();
}
