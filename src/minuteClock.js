// 역할: 분 단위 시계 한 벌 — 자료가 안 바뀌어도 시간이 지나면 다시 세야 하는 화면(5.43-01 맞바꿈 의심 «15분 멈춤» 판정 — 항차 화면 베이 그림·컨 상세)이 같이 쓴다.
//  타이머는 이 파일 하나뿐이다(구독자가 몇이든 setInterval 한 개 · 구독자가 없으면 멈춘다). 수석 상황판·홈은 이미 있는 30초 시계(hbNow)를 분으로 잘라 쓴다.
import { useEffect, useState } from 'react';

const _subs = new Set();
let _timer = null;
const _tick = () => { const m = Math.floor(Date.now() / 60000); for (const f of _subs) f(m); };

//  지금 «분»(Date.now()/60000 내림) — 1분마다 바뀌어 그 값을 쓰는 화면을 다시 그린다.
export function useMinuteNow() {
  const [m, setM] = useState(() => Math.floor(Date.now() / 60000));
  useEffect(() => {
    _subs.add(setM);
    if (!_timer) _timer = setInterval(_tick, 60000);
    return () => { _subs.delete(setM); if (!_subs.size && _timer) { clearInterval(_timer); _timer = null; } };
  }, []);
  return m;
}
