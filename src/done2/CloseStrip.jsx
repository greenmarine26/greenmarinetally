// «지금 마감할 배» 줄 — 다 끝난 배의 [완료 저장](두 번 눌러)과 덜 끝난 채 내려간 배, 여기서 저장한 배의 [마감텔리].
import React, { useState } from 'react';
import { timeText } from './closeRows.js';
import { MakeButton } from './rowParts.jsx';

const BTN = 'px-3 rounded-pill text-xs2 font-bold whitespace-nowrap';

export default function CloseStrip({ items, saved, chief, savingKey, busyKey, now, onOpenVoyage, onSave, onDenied, onMake, detailOf }) {
  const [ask, setAsk] = useState(null);
  const [more, setMore] = useState('');   // 서류·일정을 펼친 줄
  if (!items.length && !saved.length) return null;
  return (
    <div className={`space-y-1 ${more ? '' : 'sm:overflow-y-auto sm:max-h-[216px]'}`} data-done-close="1">
      {items.map((it) => (
        <React.Fragment key={it.key}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-1 rounded-btn border border-amber-700/50 bg-ink-900" style={{ minHeight: 64 }} data-done-closing={it.key} data-kind={it.kind}>
          <b className="text-dim-100">{it.vsl}</b><span className="mono text-sm2 text-dim-200">{it.voy}</span>
          <span className="text-sm2 text-dim-200">{it.sides.map((s) => `${s.label} ${s.n}${s.doneAt ? ` ✓${timeText(s.doneAt, now)}` : ''}`).join(' · ')}</span>
          <span className="text-xs text-amber-200 flex-1 min-w-[12rem]">{it.text}</span>
          {/* 폰에서는 단추 셋이 한 줄을 똑같이 나눠 쓴다. 컴은 오른쪽 끝에 붙는다. */}
          <div className="flex items-center gap-3 max-sm:w-full max-sm:gap-2 max-sm:[&>button]:flex-1">
          <button type="button" data-done-voyage={it.key} onClick={() => onOpenVoyage && onOpenVoyage(it.key)} className={`${BTN} bg-ink-750 text-dim-100`} style={{ minHeight: 40 }}>항차</button>
          {detailOf && <button type="button" data-done-papers={it.key} aria-expanded={more === it.key} onClick={() => setMore(more === it.key ? '' : it.key)} className={`${BTN} bg-ink-750 text-dim-100`} style={{ minHeight: 40 }}>{more === it.key ? '접기' : '서류·일정'}</button>}
          {it.kind !== 'done' ? null : !chief ? (
            <button type="button" data-done-save={it.key} aria-disabled="true" onClick={onDenied} className={`${BTN} bg-ink-800 text-dim-400`} style={{ minHeight: 40 }}>🔒 수석 전용</button>
          ) : ask === it.key ? (
            <span className="flex items-center gap-1">
              <span className="text-2xs text-amber-300">최종 저장?</span>
              <button type="button" data-done-save-yes={it.key} disabled={savingKey === it.key} onClick={async () => { await onSave(it); setAsk(null); }} className={`${BTN} bg-emerald-600 text-white disabled:opacity-50`} style={{ minHeight: 40 }}>{savingKey === it.key ? '저장 중…' : '예'}</button>
              <button type="button" onClick={() => setAsk(null)} className={`${BTN} bg-ink-750 text-dim-100`} style={{ minHeight: 40 }}>취소</button>
            </span>
          ) : (
            <button type="button" data-done-save={it.key} disabled={!!savingKey} onClick={() => setAsk(it.key)} className={`${BTN} bg-emerald-700 text-white`} style={{ minHeight: 40 }}>완료 저장</button>
          )}
          </div>
        </div>
        {detailOf && more === it.key && detailOf(it.key)}
        </React.Fragment>
      ))}
      {saved.map((r) => (
        <div key={r.key} className="flex items-center gap-3 px-3 py-1 rounded-btn border border-emerald-800/60 bg-ink-900" style={{ minHeight: 64 }} data-done-saved={r.key}>
          <b className="text-dim-100">{r.ship}</b><span className="mono text-sm2 text-dim-200">{r.voy}</span><span className="text-sm2 text-emerald-300 flex-1">보관했습니다</span>
          <MakeButton row={r} chief={chief} busy={busyKey === r.key} locked={!!busyKey} onMake={onMake} />
        </div>
      ))}
    </div>
  );
}
