// 관리자 «보기만» 줄 — 등록하지 않고 호기를 골라 보는 32px 한 줄(5.76). 고르는 것은 화면 메모리(viewCrane.js)뿐이고 아무것도 적지 않는다.
//   작업 등록은 오른쪽 끝 [작업 등록]을 따로 눌러야 한다(5.26 창).
import React from 'react';
import { useViewCrane } from '../useViewCrane.js';
import { canViewCranes, lookCrane, isAdminWorkingNow } from '../workChoice.js';
import { getEquipNumber, equipNumbersForPier, getPierFromBerth } from '../utils.js';
import { canSwitchHere, openModeSwitch } from '../modeSwitch.js';

export default function ViewCraneBar({ voyageKey, info = {}, className = '' }) {
  const viewEq = useViewCrane();
  if (!voyageKey || !canViewCranes()) return null;
  const own = isAdminWorkingNow() ? getEquipNumber() : '';
  const base = 'shrink-0 h-6 px-2 rounded-pill border text-xxs font-bold whitespace-nowrap';
  return (
    <div data-view-bar={viewEq || ''} className={`shrink-0 h-8 flex items-center gap-1 px-2 overflow-x-auto border-b ${className} ${viewEq ? 'bg-sky-950 border-sky-500' : 'bg-ink-900 border-sky-900'}`}>
      <span className="shrink-0 text-xxs font-bold text-sky-300 whitespace-nowrap">👁 보기만</span>
      {equipNumbersForPier(getPierFromBerth(info.berth || '')).map((no) => {
        const mine = own === no, on = viewEq ? viewEq === no : mine;
        return (
          <button key={no} type="button" data-view-crane={no} aria-pressed={on} onClick={() => lookCrane(voyageKey, no)}
            className={`${base} ${on ? 'bg-sky-600 border-sky-300 text-white' : mine ? 'bg-ink-800 border-yellow-400 text-yellow-300' : 'bg-ink-800 border-line text-dim-200'}`}>
            {mine ? `내 ${no}` : no}
          </button>
        );
      })}
      {!!viewEq && <button type="button" data-view-end="1" onClick={() => lookCrane(voyageKey, '')} className={`${base} bg-white border-white text-black`}>보기 끝</button>}
      {canSwitchHere() && (
        <>
          <span className="shrink-0 ml-auto w-px h-5 bg-line" />
          <button type="button" data-view-reg="1" onClick={() => openModeSwitch('작업')} className={`${base} bg-ink-800 border-violet-400 text-violet-200`}>작업 등록</button>
        </>
      )}
    </div>
  );
}
