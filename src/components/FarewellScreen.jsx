// 로그아웃 마침 화면 — 지우기를 끝낸 뒤에 뜬다. 마침 영상(portshow 'outro')이 위를 덮었다가 걷히면 이 화면에서 멈추고, [로그아웃 완료]·15초·뒤로 가기로 이름 고르는 화면으로 간다.
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import DockScene, { Lamps } from './DockScene.jsx';
import { fetchPyeongtaekWeather, describeWeather } from '../greeting.js';
import { stayOf, byeLine, skyOf, weatherSlots } from '../farewell.js';
import { playOutro } from '../portShow.js';
import { useBackLayer } from '../backHandler.js';
import { kstIsoOf } from '../meToday.js';

const SECONDS = 15;
const LEAVE_MS = 400;   // 이름 고르는 화면으로 흐려지며 넘어가는 시간(dock.css .gm-farewell 의 transition 과 같다)
const reducedMotion = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const EARLY_MS = 600;   // 로그아웃 확인을 두 번 누른 둘째 손이 [로그아웃 완료] 에 닿아도 닫지 않는다

export default function FarewellScreen({ bye, onClose }) {
  const [weather, setWeather] = useState(null);
  const [shown, setShown] = useState(false);   // 영상이 걷혀 이 화면이 보이는가 — 그때부터 15초를 센다
  const [left, setLeft] = useState(SECONDS);
  const born = useRef(Date.now());
  const closeRef = useRef(onClose); closeRef.current = onClose;
  const [leaving, setLeaving] = useState(false);
  const leaveRef = useRef(0);
  const shownRef = useRef(false); shownRef.current = shown;
  const close = useCallback(() => {
    if (leaveRef.current) return;
    if (!shownRef.current || reducedMotion()) { closeRef.current(); return; }   // 영상이 덮은 동안(뒤로 가기)에는 보이는 화면이 없어 바로 걷는다
    setLeaving(true);   // 흐려지는 동안에는 손을 밑(이름 고르는 화면)으로 넘긴다 — 로그인을 늦추지 않는다
    leaveRef.current = setTimeout(() => closeRef.current(), LEAVE_MS);
  }, []);
  useEffect(() => () => clearTimeout(leaveRef.current), []);
  useBackLayer(close, { base: true });

  useLayoutEffect(() => {
    const h = playOutro(() => setShown(true), bye.logoutAt);
    if (!h) setShown(true);
    return () => { if (h) h.close(); };
  }, []);
  useEffect(() => {
    let alive = true;
    fetchPyeongtaekWeather({ hours: 13 }).then((w) => { if (alive) setWeather(w); }).catch((e) => console.warn('[27.01.006] 마침 화면 날씨', e && e.message));
    return () => { alive = false; };
  }, []);
  useEffect(() => {
    if (!shown) return undefined;
    const until = Date.now() + SECONDS * 1000;
    const id = setInterval(() => {
      const s = Math.ceil((until - Date.now()) / 1000);
      if (s <= 0) { clearInterval(id); close(); } else setLeft(s);
    }, 500);
    return () => clearInterval(id);
  }, [shown, close]);

  const stay = stayOf(bye.loginAt, bye.logoutAt);
  const kind = weather ? describeWeather(weather.weatherCode).kind : '';
  const wet = kind === 'rain' || kind === 'snow' || kind === 'drizzle' || kind === 'thunder';
  const sky = skyOf(bye.logoutAt);
  const slots = weatherSlots(weather, bye.logoutAt);
  const plate = [bye.equip, bye.mode].filter(Boolean).join(' ');

  return (
    <div className={`gm-farewell gm-night${leaving ? ' gm-leaving' : ''}`} data-farewell="1" data-sky={sky} data-wet={wet ? '1' : undefined} role="dialog" aria-modal="true" aria-label="로그아웃 마침 화면">
      <div className="gm-fw">
        <p className="gm-who">{bye.name}{bye.role ? ` ${bye.role}` : ''}님,</p>
        <h1 className="gm-fw-title" aria-label="수고하셨습니다."><span>수고</span><span>하셨습니다.</span></h1>
        <p className="gm-bye">{byeLine(weather, bye.logoutAt)}</p>
        <div className="gm-stage"><DockScene sky={sky} wet={wet} ship={bye.ship} plate={plate} lampOn/></div>
        <Lamps count={stay.lamps} lit={stay.lamps}/>
        <div className="gm-ends">{stay.inAt && <><span>{stay.inAt} 로그인</span><span>{stay.outAt} 로그아웃</span></>}</div>
        <p className="gm-say">{stay.say}</p>
        {slots.length > 0 ? (
          <div className="gm-slots">
            {slots.map((s) => (
              <div key={s.label} className="gm-slot" data-farewell-slot="1">
                <span className="gm-slot-when">{s.label}</span>
                <b className="gm-slot-temp">{s.temp}</b>
                <span className="gm-slot-word">{s.word}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="gm-slots gm-noair"><b className="gm-slot-temp">{kstIsoOf(bye.logoutAt).slice(11, 16)}</b><p>발밑과 주위를 살피며 천천히 가십시오.</p></div>
        )}
        <div className="gm-end">
          <button type="button" className="gm-go" data-farewell-done="1" onClick={() => { if (Date.now() - born.current >= EARLY_MS) close(); }}>로그아웃 완료</button>
          <p className="gm-left">{left}초 뒤 저절로 닫힙니다.</p>
        </div>
      </div>
    </div>
  );
}
