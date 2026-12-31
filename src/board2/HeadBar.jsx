// 수석 상황판 새 화면의 한 줄 머리 — 왼쪽은 화면 이름·작업 중 척수·시각·수집기와 칩, 오른쪽은 탭·미르와 Header 가 [이름] 을 그릴 빈 자리. 칩과 탭은 ChiefDashboard 의 것을 그대로 받아 놓는다.
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { setHdrSlot } from './hdrSlot.js';
import { APP_VERSION } from '../utils.js';
import { shortVer } from '../verShort.js';

//  좁을 때 줄이는 단계 — [이름]과 탭은 끝까지 남기고 글을 먼저, 그다음 칩을 뺀다.
//    ① 판 번호를 툴팁으로 ② 탭 그림을 글자 위로 ③ 긴 글 줄이기 ④ 화면 이름 빼기 ⑤ 수집기는 점만(끊기면 글 그대로)·틈 좁히기
//    ⑥ [자료·브리핑](같은 옆 칸을 [자료 볼 배]가 연다) ⑦ 시각 ⑧ 작업 중 척수 ⑨ 마감 17:00 ⑩ 오답 ⑪ 확대 ⑫ 수집기 점(끊기면 남는다)·[자료 볼 배]
const LAST = 12;

export default function HeadBar({ head }) {
  const ref = useRef(null);
  const [env, setEnv] = useState(0);   // 창 크기·글자 크기가 바뀌면 처음부터 다시 잰다
  const [slotW, setSlotW] = useState(0);
  const [innerH, setInnerH] = useState(() => window.innerHeight);
  //  단계는 «무엇을 보고 정했는지»(key)와 함께 둔다 — 자료·창·[이름] 폭이 바뀌면 0 부터, 그릴 때마다 넘치면 한 단계씩.
  const key = `${env}|${slotW}|${head.sig}`;
  const [lv, setLv] = useState({ key: '', v: 0 });
  const level = lv.key === key ? lv.v : 0;
  useLayoutEffect(() => { const el = ref.current; if (el && level < LAST && el.scrollWidth > el.clientWidth) setLv({ key, v: level + 1 }); });
  useEffect(() => {
    const again = () => { setInnerH(window.innerHeight); setEnv((v) => v + 1); };
    window.addEventListener('resize', again);
    const mo = new MutationObserver(again);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-text', 'data-skin'] });
    return () => { window.removeEventListener('resize', again); mo.disconnect(); };
  }, []);
  //  [이름] 은 Header 가 이 머리줄이 그려진 뒤에 채운다 — 그 폭이 생기면 다시 잰다.
  const slotRef = useRef(null);
  const putSlot = useCallback((el) => { slotRef.current = el; setHdrSlot(el); }, []);   // 한 벌로 — 다시 그릴 때마다 자리를 거뒀다 놓지 않는다
  useEffect(() => {
    if (!slotRef.current || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => setSlotW(slotRef.current ? slotRef.current.offsetWidth : 0)); ro.observe(slotRef.current);
    return () => ro.disconnect();
  }, []);
  //  «다음 배» 글은 남는 자리에만 — 안 들어가면 더 짧은 글, 그것도 안 되면 통째로 뺀다(잘라 적지 않는다).
  const next = head.next || [];
  const nextRef = useRef(null);
  const nextKey = `${level}|${key}|${next.join('¦')}`;
  const [pick, setPick] = useState({ key: '', i: 0 });
  const at = pick.key === nextKey ? pick.i : 0;
  useLayoutEffect(() => { const el = nextRef.current; if (el && at < next.length && el.scrollWidth > el.clientWidth) setPick({ key: nextKey, i: at + 1 }); });
  const short = level >= 3;
  const text = at < next.length ? next[at] : '';
  return (
    <div ref={ref} data-board2="head" data-level={level}
      className={`relative z-30 flex flex-nowrap items-center whitespace-nowrap text-sm2 font-bold text-dim-200 [&>*]:shrink-0 [&_.hud-dock]:!py-0.5 [&_.hud-tab]:!min-h-[44px] [&_.hud-tab]:!py-0 [&_.hud-tab]:!leading-tight [&_.hud-ico]:!text-[18px] [&_.hud-ico]:!leading-none ${level >= 2 ? '[&_.hud-tab]:!flex-col [&_.hud-tab]:!gap-px [&_.hud-tab]:!px-2.5' : ''} ${level >= 5 ? 'gap-1 [&_.hud-tab]:!px-1.5 [&_[data-hb=ok]>span:last-child]:hidden' : 'gap-2'} ${level >= 12 ? '[&_[data-hb=ok]]:hidden' : ''}`}
      style={{ height: innerH >= 860 ? 72 : 60 }}>
      {level < 4 && (
        <span className="text-lg font-black text-dim-100 px-1" data-head-item="title" title={`TallyOne ${shortVer(APP_VERSION)}`.replace('TallyOne TallyOne', 'TallyOne')}>수석 상황판</span>
      )}
      {level < 1 && <span className="mono text-xs text-act-soft -ml-2" data-head-item="ver">{shortVer(APP_VERSION).replace(/^TallyOne\s*/, '')}</span>}
      {level < 8 && head.working + head.gone > 0 && <span data-head-item="working">작업 중 <b className="text-dim-100">{head.working}</b>척{head.gone > 0 ? ` · 출항 ${head.gone}척` : ''}</span>}
      {level < 7 && <span data-head-item="clock" data-chief-clock="1">⏰ {head.hhmm}</span>}
      {head.collector}
      {level < 12 && head.issues(short)}
      {level < 10 && head.feedback}
      {level < 9 && head.f1700}
      {level < 11 && head.zoom}
      {level < 6 && head.idle(short)}
      {next.length > 0
        ? <span ref={nextRef} className="!shrink flex-1 min-w-0 overflow-hidden text-dim-300" data-head-next={text ? '1' : '0'} title={next[0]}>{text}</span>
        : <span className="!shrink flex-1 min-w-0" aria-hidden="true" />}
      {head.tabs}
      <span ref={putSlot} data-board2="slot" className="inline-flex items-center gap-1.5" />
    </div>
  );
}
