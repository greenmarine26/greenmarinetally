// 헤더 👑 숫자의 새 방식(새 출입 장을 고른 소유자 기기만) — 창구 waitN + 이름만 막힌 사람의 요청. 화면이 보일 때 3분마다, 돌아올 때와 새 장에서 누른 뒤에는 바로 묻는다. 못 읽으면 err(«!»)
import { useEffect, useMemo, useState } from 'react';
import { dbReqCall } from './guardApi.js';
import { crownCount } from './ownerGate.js';
import { HIDDEN_STAFF, displayRole } from './staffList.js';
import { GATE_CHANGED_EVENT } from './gateSwitch.js';

const EVERY_MS = 3 * 60e3;

export default function useGateCrown({ on, useTree, useErr, staffOff, owner, deleted }) {
  const [ans, setAns] = useState(null);
  useEffect(() => {
    setAns(null);
    if (!on) return undefined;
    let alive = true, sent = 0, last = 0;
    const ask = async () => {
      const my = ++sent; last = Date.now();
      let j;
      try { j = await dbReqCall('waitN'); } catch (e) { j = { ok: false, why: String((e && e.message) || e) }; }
      if (alive && my === sent) setAns(j || { ok: false, why: '창구가 답하지 않았습니다' });   // 늦게 온 앞 답은 버린다
    };
    const seen = () => document.visibilityState !== 'hidden';
    const back = () => { if (seen() && Date.now() - last > 1000) ask(); };   // visibilitychange 와 focus 가 함께 온다
    ask();
    const iv = setInterval(() => { if (seen()) ask(); }, EVERY_MS);
    document.addEventListener('visibilitychange', back);
    window.addEventListener('focus', back);
    window.addEventListener(GATE_CHANGED_EVENT, ask);
    return () => { alive = false; clearInterval(iv); document.removeEventListener('visibilitychange', back); window.removeEventListener('focus', back); window.removeEventListener(GATE_CHANGED_EVENT, ask); };
  }, [on]);
  return useMemo(() => (on ? crownCount(ans, useErr, { useTree, staffOff, owner, hidden: HIDDEN_STAFF, deleted, roleOf: displayRole }) : { n: null, err: '' }), [on, ans, useErr, useTree, staffOff, owner, deleted]);
}
