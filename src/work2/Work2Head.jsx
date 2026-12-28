// 새 작업 화면의 머리줄(정본 1번) — 다섯만: ◀ · 장 이름 · 데크/홀드(남은 수) · [보고] (소유자에게만 👑 하나 더). 값은 모두 BayViewWork 가 준다.
import React, { useEffect } from 'react';
import FitLine from './FitLine.jsx';
import { shortLeftOf } from '../remainCount.js';
import { OwnerDoorChip, useOwnerDoor } from '../components/OwnerOver.jsx';   // 5.85-01: 소유자 👑 — 소유자가 아니면 그리지 않는다

//  데크·홀드 칸(5.85-02) — «홀드 / 40 / 남음». 0 이면 선적 시프팅 예정이 있으면 «N / 예정», 아니면 완료가 있으면 «끝», 없으면 «없음», 장을 안 골랐으면 «-». v = {n, planned, worked} | null.
function TierCell({ t, name, v, on, onClick }) {
  const { v: val, u: unit } = v ? shortLeftOf(v) : { v: '-', u: '' };
  return (
    <button type="button" className={`w2-hb w2-tier w2-${t}${on ? ' on' : ''}`} onClick={onClick} data-w2-tier={t} aria-pressed={on} aria-label={`${name} ${val}${unit ? ` ${unit}` : ''}`}>
      <span>{name}</span><b>{val}</b>{unit ? <span>{unit}</span> : null}
    </button>
  );
}

export default function Work2Head({ ship, modeKo, equip, viewOnly = false, viewing = false, manual = false, bayText, deck, hold, tier, onBack, onBay, onDeck, onHold, onReport, confN = 0 }) {
  //  머리줄이 떠 있는 동안만 <html data-work2> — 알림 자리(설계 7-4)는 새 화면의 CSS 가 이 표시로만 바꾼다.
  useEffect(() => {
    const el = document.documentElement;
    el.setAttribute('data-work2', '1');
    return () => el.removeAttribute('data-work2');
  }, []);
  const door = useOwnerDoor();
  return (
    <div className={door ? 'w2-head w2-head-own' : 'w2-head'} data-w2-head="1">
      <button type="button" className="w2-hb w2-back" onClick={onBack} aria-label="나가기" data-w2-back="1">◀</button>
      <button type="button" className="w2-hb w2-title" onClick={onBay} data-w2-title="1">
        <FitLine className="w2-t1" min={11} parts={[
          { k: 'ship', node: ship, drop: 1 }, { k: 'mode', node: modeKo }, { k: 'equip', node: equip || '호기 미정' },
          viewOnly ? { k: 'view', node: viewing ? '보기만' : '조회만' } : null, manual ? { k: 'manual', node: '수동' } : null,
        ]} sep=" · " />
        <FitLine className="w2-t2" min={13} parts={[{ k: 'bay', node: `${bayText}${confN ? ` · ⚠${confN}` : ''}` }]} />
      </button>
      {door ? <OwnerDoorChip where="w2head" cls="w2-hb w2-crown" box={{ width: 40, height: 48 }} /> : null}
      <TierCell t="deck" name="데크" v={deck} on={tier === 'deck'} onClick={onDeck} />
      <TierCell t="hold" name="홀드" v={hold} on={tier === 'hold'} onClick={onHold} />
      {onReport ? <button type="button" className="w2-hb w2-report" onClick={onReport} data-w2-report="1">보고</button> : <span className="w2-hb w2-report" aria-hidden="true" />}
    </div>
  );
}
