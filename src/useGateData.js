// 새 «출입» 장의 창구 읽기·누름 손 — reqList·past 를 읽고, 열기·거부·막기를 보낸다. 늦게 온 옛 목록은 버리고, 거절·답 없음이면 목록을 다시 읽어 실제 상태를 본다. 판정은 ownerGate.js 한 벌
import { useCallback, useEffect, useRef, useState } from 'react';
import { dbReqCall } from './guardApi.js';
import { actBody, actDone, closeText, cutLineOf, mergeRow, msgDone } from './ownerGate.js';
import { GATE_CHANGED_EVENT } from './gateSwitch.js';

const WATCH_MS = 10 * 60e3, EVERY_MS = 30000;
const ACT_WORD = { ok: ['열었는지', '열지'], renew: ['새 18시간을 주었는지', '새 18시간을 주지'], no: ['거부했는지', '거부하지'], revoke: ['막았는지', '막지'], unowner: ['거두었는지', '거두지'],
  life: ['기간 제한 없이 열었는지', '기간 제한 없이 열지'], set: ['닫히는 때를 바꿨는지', '닫히는 때를 바꾸지'], extno: ['연장 요청을 거부했는지', '연장 요청을 거부하지'], whono: ['신청을 거부했는지', '신청을 거부하지'] };
const fail = (why) => ({ ok: false, why: String(why || '창구가 답하지 않았습니다') });
const silent = (why) => ({ ...fail(why), noAnswer: true });
async function call(op, extra) {
  try { return (await dbReqCall(op, extra)) || silent(); } catch (e) { console.warn('[출입] 창구 부름 실패', op, e); return silent((e && e.message) || e); }
}

/** 요청 목록 한 번 — 못 읽으면 { ok:false, why } */
export async function readList() {
  const j = await call('reqList');
  return j.ok && Array.isArray(j.rows) ? j : fail(j.why);
}
/**
 * 처리 한 건 — 창구에 보내고, 답이 없거나 거절이면 readNow() 로 목록을 다시 읽어 실제를 본다. 새 장과 지금 화면(DbReqPanel)이 같이 쓴다.
 *   row = 화면이 본 줄 · opt { renew, why, until, extAt, whoAt, title, done(됐을 때 글) } → { j, done: true|false|null(모름), fresh(다시 읽었으면), said: { kind:'ok'|'err', text } }
 */
export async function sendAct(row, act, opt, readNow) {
  const kind = opt.renew ? 'renew' : act;
  const j = await call('approve', act === 'unowner' ? { app: 'tally', uid: row.uid, act } : actBody(row, act, opt));
  let done = !!j.ok, fresh = null;
  if (!(j.ok && j.row && act !== 'unowner')) {   // 소유자 묶음 거두기는 두 앱 줄이 함께 바뀌므로 합치지 않고 다시 읽는다
    fresh = await readNow();
    //  소유자 묶음은 줄이 아니라 owners 에서 빠졌는지로 본다
    if (!j.ok) done = !fresh.ok ? null : act === 'unowner' ? !(fresh.owners || []).some((o) => o.uid === row.uid) : actDone(fresh, row, kind, Date.now(), opt) === true;
  }
  const title = opt.title || '';
  let said = done
    ? { kind: j.logLeft ? 'err' : 'ok', text: `${j.ok ? '' : `${j.noAnswer ? '창구 답은 없었지만 ' : ''}다시 읽어 보니 됐습니다. `}${opt.done || `${title} 됐습니다.`}${j.logLeft ? ' 다만 처리 기록은 남기지 못했습니다.' : ''}` }
    : { kind: 'err', text: done === null ? `${title} ${ACT_WORD[kind][0]} 확인하지 못했습니다 — ${j.why || ''}` : `${title} ${ACT_WORD[kind][1]} 못했습니다 — ${j.why || '창구가 답하지 않았습니다'}` };
  //  고른 때와 다르게 열려 있으면(옛 창구 · 이미 열려 있던 폰) 됐다고 하지 않는다
  const cur = j.ok && j.row ? j.row : ((fresh && fresh.rows) || []).find((r) => r.uid === row.uid && r.app === row.app);
  if (done && opt.until && cur && cur.exp && Math.abs(cur.exp - opt.until) > 60e3) said = { kind: 'err', text: `${title} 열려 있지만 고른 때로 바뀌지 않았습니다. ${closeText(cur.exp, Date.now())}에 닫힙니다.` };
  return { j, kind, done, fresh, said };
}

/**
 * 콘앱 폰 한 대에 메시지 — 창구(op msg)에 보내고, 답이 없거나 거절이면 readNow() 로 목록을 다시 읽어 실제를 본다. 새 장과 지금 화면(DbReqPanel)이 같이 쓴다.
 *   row = 화면이 본 줄(앞 글의 때를 was 로 함께) · text = msgClean 으로 손질한 글 → { j, done: true|false|null(모름), fresh, said }
 */
export async function sendMsg(row, text, title, readNow) {
  const was = row.msg ? row.msg.at : 0;
  const j = await call('msg', { app: 'cone', uid: row.uid, text, was });
  let done = !!j.ok, fresh = null;
  if (!(j.ok && j.row)) {
    fresh = await readNow();
    if (!j.ok) done = msgDone(fresh, row, text, was);
  }
  const said = done
    ? { kind: 'ok', text: `${j.ok ? '' : `${j.noAnswer ? '창구 답은 없었지만 ' : ''}다시 읽어 보니 됐습니다. `}${title} 메시지를 보냈습니다.` }
    : { kind: 'err', text: done === null ? `${title} 메시지를 보냈는지 확인하지 못했습니다 — ${j.why || ''}` : `${title} 메시지를 보내지 못했습니다 — ${j.why || '창구가 답하지 않았습니다'}` };
  return { j, done, fresh, said };
}

/** on = 새 장을 골랐다 · open = «출입» 탭이 떠 있다 · need = 인원 관리처럼 목록만 있으면 되는 탭 */
export default function useGateData({ on, open, need }) {
  const [list, setListState] = useState(null);   // null = 읽는 중 · {ok:false,why} = 못 읽음
  const [past, setPast] = useState(null);
  const [stale, setStale] = useState('');
  const [busy, setBusy] = useState(() => new Set());
  const [said, setSaid] = useState(null);        // { kind:'ok'|'err', text }
  const [watchUntil, setWatch] = useState(0);
  const listRef = useRef(null), gen = useRef(0), pending = useRef(0), sent = useRef(0), applied = useRef(0), pastSent = useRef(0), again = useRef(false), keys = useRef(new Set()), alive = useRef(true);
  const setList = useCallback((v) => { listRef.current = v; setListState(v); }, []);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  //  kind 'load'(처음·직접) | 'auto'(30초). 누름이 끝나기 전에 떠난 답은 버리고, 누름이 끝난 뒤 다시 읽는다
  const read = useCallback(async (kind = 'load') => {
    const my = ++sent.current, g = gen.current, during = pending.current > 0;
    const j = await call('reqList');
    if (!alive.current || my < applied.current) return;
    if (during || g !== gen.current) { if (pending.current > 0) again.current = true; else read(kind); return; }
    applied.current = my;
    if (j.ok && Array.isArray(j.rows)) { setList(j); setStale(''); }
    else if (kind === 'auto' && listRef.current && listRef.current.ok) setStale(String(j.why || ''));
    else { setList(fail(j.why)); setStale(''); }
  }, [setList]);
  const readPast = useCallback(async () => {
    const my = ++pastSent.current;
    const j = await call('past');
    if (alive.current && my === pastSent.current) setPast(j);
    return j;
  }, []);
  const reload = useCallback(() => { setList(null); setPast(null); read(); readPast(); }, [read, readPast, setList]);

  useEffect(() => { if (on && open) { setSaid(null); read(); readPast(); } }, [on, open, read, readPast]);
  useEffect(() => { if (on && need && !listRef.current) read(); }, [on, need, read]);
  useEffect(() => {
    if (!on || !open || !watchUntil) return undefined;
    const iv = setInterval(() => { if (Date.now() > watchUntil) { setWatch(0); return; } read('auto'); }, EVERY_MS);
    return () => clearInterval(iv);
  }, [on, open, watchUntil, read]);

  //  누름 안에서 다시 읽기 — 읽는 동안 다른 누름이 시작·끝났으면 다시(세 번까지)
  const readNow = async () => {
    let j = null;
    for (let k = 0; k < 3; k++) {
      const my = ++sent.current, g = gen.current;
      j = await call('reqList');
      if (g === gen.current) { if (j.ok && Array.isArray(j.rows) && my > applied.current) applied.current = my; break; }
    }
    return j && j.ok && Array.isArray(j.rows) ? j : fail(j && j.why);
  };

  /** 열쇠가 잠겨 있지 않을 때만 fn 을 돌린다(누른 줄만 잠근다) */
  const locked = useCallback(async (key, fn) => {
    if (keys.current.has(key)) return false;
    keys.current.add(key); setBusy(new Set(keys.current)); pending.current++; gen.current++;
    try { return await fn(); }
    catch (e) { console.warn('[출입] 처리 실패', e); setSaid({ kind: 'err', text: `처리하지 못했습니다 — ${String((e && e.message) || e)}` }); return false; }
    finally {
      keys.current.delete(key); pending.current--; gen.current++;
      if (alive.current) { setBusy(new Set(keys.current)); if (!pending.current && again.current) { again.current = false; read('auto'); } }
    }
  }, [read]);

  /** 창구 처리 한 건 — { done, said, already }(already = 창구는 받지 않았는데 이미 닫혀 있었다). row = 화면이 본 줄 · act 'ok'|'no'|'revoke'|'unowner'|'life'|'set'|'extno'|'whono' · opt 는 sendAct 와 같다 */
  const press = async (row, act, opt = {}) => {
    const r = await sendAct(row, act, opt, readNow), { j, done } = r, title = opt.title || '';
    if (r.fresh) { setList(r.fresh); setStale(''); } else setList(mergeRow(listRef.current, j.row));
    let out = r.said;
    let already = false, pastRead = false;
    if (done && opt.why) {   // 약속 위반은 창구 기록의 막은 줄이 그렇게 적혔을 때만 됐다고 한다
      const line = cutLineOf(await readPast(), row); pastRead = true;
      if (line !== 'promise') out = { kind: 'err', text: line === null ? `${title} ${j.ok ? '막았습니다. 다만' : '닫혀 있지만'} 창구 기록을 못 읽어 약속 위반으로 적혔는지 모릅니다.`
        : j.ok ? `${title} 막았습니다. ${j.logLeft ? '다만 처리 기록을 남기지 못해 ' : ''}약속 위반으로는 적히지 않았습니다.`
          : `${title} ${line === 'plain' ? '이미 막혀 있었습니다' : '이미 닫혀 있습니다'}. 약속 위반으로는 적히지 않았습니다.` };
    } else if (done && act === 'revoke' && !j.ok && !j.noAnswer) {   // 창구가 받지 않았다 — 이 누름으로 막은 것이라 하지 않는다
      already = true; out = { kind: 'ok', text: `${title} 이미 닫혀 있습니다.` };
    }
    setSaid(out);
    if (done) {
      if (['ok', 'life', 'set'].includes(act)) setWatch(Date.now() + WATCH_MS);
      if (!pastRead) readPast();
      window.dispatchEvent(new Event(GATE_CHANGED_EVENT));
    }
    return { done: !!done, said: out, already };
  };

  /** 콘앱 메시지 한 건 — 보냈으면 10분 동안 30초마다 다시 읽어 «읽음»이 저절로 뜨게 한다(past 는 안 읽는다) */
  const pressMsg = async (row, text, title) => {
    const r = await sendMsg(row, text, title, readNow);
    if (r.fresh) { setList(r.fresh); setStale(''); } else setList(mergeRow(listRef.current, r.j.row));
    setSaid(r.said);
    if (r.done) setWatch(Date.now() + WATCH_MS);
    return { done: !!r.done, said: r.said };
  };

  const refresh = useCallback(() => read(), [read]);
  return { list, past, stale, busy, said, setSaid, reload, refresh, locked, press, pressMsg };
}
