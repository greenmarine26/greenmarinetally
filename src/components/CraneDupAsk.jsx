// 남이 쓰거나 등록한 호기를 고를 때의 물음 한 벌 — 머리줄(Header) · 🛠 창(AdminWorkStart) · 작업 화면 호기 바꾸기(AdminCraneHost)가 같이 쓴다
//   검수사 2026-11-25 «같은날 같은 시간대에 한호기로 2명이 작업을 할수가 없는데 둘다 2호기로 등록될수도 있습니다» — 선택지 넷.
import React from 'react';

/** ask = { num: 'N호기', holder: 이름, now?: 그 사람이 지금 있는 다른 호기 } · onPick('relieve'|'swap'|'mistake'|'cancel') */
export default function CraneDupAsk({ ask, onPick, z = 'z-[60]' }) {
  if (!ask) return null;
  const { num, holder, now } = ask;
  return (
    <div className={`fixed inset-0 ${z} flex items-center justify-center bg-black/80 p-4`} data-equip-dup="1">
      <div className="bg-ink-900 border border-st-lod rounded-card shadow-card w-full max-w-sm p-4 space-y-2 text-left">
        <div className="font-black text-base text-st-lodHi" data-equip-dup-title="1">{now ? `${num}에는 ${holder} 님이 등록돼 있습니다.` : `${num}는 지금 ${holder} 님이 쓰고 있습니다.`}</div>
        {now ? <div className="text-sm font-bold text-amber-200" data-equip-dup-now={now}>{holder} 님은 지금 {now}에 있습니다. 그 자리는 그대로 둡니다.</div> : null}
        <div className="text-sm text-dim-200 mb-1">어떻게 된 일입니까?</div>
        <button data-equip-dup-why="relieve" onClick={() => onPick('relieve')} className="w-full py-3 rounded-btn font-bold text-sm bg-st-lod text-ink-950 border border-st-lodHi">교대 — {holder} 님 대신 내가 {num}</button>
        <button data-equip-dup-why="swap" onClick={() => onPick('swap')} className="w-full py-3 rounded-btn font-bold text-sm bg-ink-800 text-dim-100 border border-line">장비 교체 — {holder} 님 갱이 다른 호기로 갔다</button>
        <button data-equip-dup-why="mistake" onClick={() => onPick('mistake')} className="w-full py-3 rounded-btn font-bold text-sm bg-ink-800 text-dim-100 border border-line">{holder} 님이 잘못 누름 — {num}는 내 호기</button>
        <button data-equip-dup-why="cancel" onClick={() => onPick('cancel')} className="w-full py-2 rounded-pill text-sm bg-ink-750 text-dim-200">내가 잘못 누름 — 그대로 둠</button>
        <div className="text-2xs text-dim-400">{now ? `앞의 셋은 내가 ${num}를 받습니다.` : `앞의 셋은 내가 ${num}를 받고, ${holder} 님 폰에는 호기를 다시 고르라는 알림이 갑니다.`}</div>
      </div>
    </div>
  );
}
