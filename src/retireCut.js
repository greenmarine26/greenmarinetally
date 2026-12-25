// 퇴사 처리 때 그 이름의 검수앱 폰·콘앱을 막고 기다리는 요청을 거부하는 손 — useStaffActions 의 [퇴사 처리]가 «찾기 → 확인 → 막기·거부 → 관리자 권한 → 명단 → 퇴사 표시» 차례로 한다
//   폰을 먼저 막는다 — 창구가 답하지 않아 가장 잘 막히는 걸음이고, 여기서 멈추면 명단·권한은 그대로라 같은 단추를 다시 누르면 된다(이미 막은 폰은 다시 세지 않는다).
//   무엇을 막을지는 ownerGate.retireTargets 한 벌이 정한다. 창구는 있는 revoke·no 만, 이름 요청 줄(use_req)은 있는 거부 함수만 쓴다.
import { retireTargets, actBody } from './ownerGate.js';
import { coneDevShort } from './useReq.js';

//  검수사 2026-12-25 «17번 켜세요». 앞서 총괄이 전한 말씀 «퇴사자는 모든것을 막는게 기본입니다.»
export const RETIRE_CUT_PHONES = true;
const PASSES = 3;   // 막고 다시 읽기를 되풀이하는 횟수(409 · 답 잃음 · 그새 새로 온 요청)
const noDot = (s) => String(s || '창구가 답하지 않았습니다').replace(/[.\s]+$/, '');

/** 막고 거부할 것 — call = dbReqCall · readUse = use_req 한 번 읽기. { ok, why, items, unsure, own } · 못 읽었으면 ok false(0대로 치지 않는다) */
export async function retirePlan(name, call, readUse, before = []) {
  const j = await call('reqList');
  if (!(j && j.ok && Array.isArray(j.rows))) return { ok: false, why: noDot(j && j.why) };
  let tree;
  try { tree = await readUse(); } catch (e) { return { ok: false, why: noDot(`이름 요청 줄을 읽지 못했습니다(${(e && e.message) || e})`) }; }
  return { ok: true, why: '', ...retireTargets(name, j, tree, Date.now(), before) };
}

const countOf = (items) => items.reduce((n, it) => ({ ...n, [it.k]: n[it.k] + 1 }), { tally: 0, cone: 0, req: 0 });
const countText = (n) => [n.tally && `검수앱 폰 ${n.tally}대`, n.cone && `콘앱 ${n.cone}대`, n.req && `요청 ${n.req}건`].filter(Boolean).join(' · ');
/** «확인 필요» 한 줄 — 없으면 '' */
export const unsureText = (unsure) => (unsure.length ? `\n확인 필요 ${unsure.length}대(${unsure.map((r) => coneDevShort(r.dev)).join(', ')}). 이 사람의 콘앱인지 확실하지 않아 막지 않습니다. «출입»에서 확인하십시오.` : '');
/** 확인 글에 더할 줄 */
export function retireAskText(plan) {
  const n = countOf(plan.items);
  const what = countText(n)
    ? `함께 처리합니다 — ${countText(n)}.${n.tally || n.cone ? ' 폰은 막아서 자료가 바로 끊깁니다.' : ''}${n.req ? ' 요청은 거부합니다.' : ''}`
    : '이 이름으로 열려 있는 폰은 없습니다.';
  return `\n\n${what}${unsureText(plan.unsure)}`;
}
/** 막고 거부한 결과 글 — 한 것이 없으면 '' */
export const retireDoneText = (n) => [n.tally || n.cone ? ` ${countText({ ...n, req: 0 })}를 막았습니다.` : '', n.req ? ` 요청 ${n.req}건을 거부했습니다.` : ''].join('');
export const retireCountText = countText;

/**
 * 하나씩 막고 거부한 뒤 다시 읽어 남은 것이 없는지 본다 — { ok, done:{tally,cone,req}, left:{…}, why, unread, logLeft, unsure }. 하나가 안 돼도 나머지는 한다.
 *   reject(q) = 이름 요청 줄 거부. 답을 잃었거나 그새 바뀐(409) 것은 다시 읽은 줄로 판정·재시도한다.
 */
export async function retireRun(name, plan, call, readUse, reject) {
  let cur = plan, own = plan.own, why = '', unread = false, logLeft = false;
  const kind = new Map(), said = new Set();
  for (let pass = 0; pass < PASSES && cur.items.length; pass++) {
    for (const it of cur.items) {
      kind.set(it.key, it.k);
      let j;
      try { j = it.q ? await reject(it.q) : await call('approve', actBody(it.row, it.act)); } catch (e) { j = { ok: false, why: (e && e.message) || String(e) }; }
      if (j && j.ok) { said.add(it.key); if (j.logLeft) logLeft = true; } else { said.delete(it.key); why = noDot(j && (j.why || j.reason)); }
    }
    const next = await retirePlan(name, call, readUse, own);
    if (!next.ok) { unread = true; why = why || next.why; break; }
    cur = next; own = next.own;
  }
  //  다시 읽었으면 «남은 것»은 읽은 그대로, 못 읽었으면 된다는 답을 받지 못한 것
  const left = unread ? cur.items.filter((it) => !said.has(it.key)) : cur.items;
  const rest = new Set(left.map((it) => it.key));
  const done = countOf([...kind].filter(([key]) => !rest.has(key)).map(([, k]) => ({ k })));
  if (!unread && left.length && !why) why = '막는 사이 새 요청이 계속 들어왔습니다';
  return { ok: !unread && !left.length, done, left: countOf(left), why, unread, logLeft, unsure: cur.unsure };
}
