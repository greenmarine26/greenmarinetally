// 수석 상황판 숫자판의 호기 칸 줄 — 일하는 호기 · 묶음 베이 · 터미널 남은 수 · 멈춘 호기. 받은 글(shipVmOf)만 놓는다.
import React from 'react';
import { useFitText } from './fitText.js';

const chip = 'min-w-0 rounded border border-line bg-ink-900 px-1.5 py-0 flex flex-col justify-center leading-tight overflow-hidden';

export default function CraneChips({ vm, showAi, bayPx, compact = false }) {   // compact = 낮은 칸 — 베이와 이름을 한 줄에
  const v = vm.view;
  const row = useFitText();
  const note = v.note || (v.kind === 'term' ? '터미널 숫자' : '');
  return (
    <div ref={row} className="flex-1 min-w-0 flex gap-1.5 items-stretch overflow-x-auto" data-tile-cranes={v.kind}>
      {(v.kind === 'term' || v.kind === 'none') && (
        <div className="flex-1 min-w-0 flex flex-col justify-center text-xs font-bold text-dim-300 break-keep">
          {note && <span className={v.stale ? 'text-amber-300' : ''}>{note}</span>}
          {v.term && <span>{v.term}</span>}
        </div>
      )}
      {v.cranes.map((c) => (
        <div key={c.no} className={`${chip} flex-1`} data-crane-chip={c.no} data-fit="chip" title={[c.fold, c.relab].filter(Boolean).join(' · ') || undefined}>
          <div className="flex flex-wrap justify-between gap-x-1 text-xs font-black">
            <span className="text-cyan-200">{c.no}호기</span><span className={c.old ? 'text-amber-300' : 'text-emerald-300'}>{c.ago}</span>
          </div>
          <div className={compact ? 'flex flex-wrap items-baseline gap-x-1' : 'contents'}>
          <div data-crane-bay="1" className="font-black text-dim-100" style={c.bay ? { fontSize: compact ? Math.min(bayPx, 18) : bayPx, lineHeight: 1.1 } : undefined}>{c.bay ? `베이 ${c.bay}` : <span className="text-xs text-dim-400">{c.noPos}</span>}</div>
          <div className="flex flex-wrap gap-x-1 text-xs font-bold text-emerald-200">
            <span>{c.name || '검수원'}</span>{showAi && c.ai && <span className="text-dim-400 font-normal" data-tile-ai={c.no}>AI</span>}
            {c.relab && <span className="text-amber-300">{c.relab}</span>}
          </div>
          </div>
          <div className="flex flex-wrap gap-x-1 text-xs text-dim-300"><span>{c.text}</span>{c.sub && <span>· {c.sub}</span>}{c.fold && <span>· {c.fold}</span>}</div>
        </div>
      ))}
      {v.kind === 'bays' && (
        <div className="flex-1 min-w-0 flex flex-col justify-center gap-0.5">
          <div className="text-xs font-bold text-dim-400">{v.note}</div>
          <div className="flex gap-1.5">
            {v.bays.map((b) => (
              <div key={`${b.bay}-${b.mode}`} className={`${chip} flex-1`} data-fit="chip">
                <div className="font-black text-dim-100" style={{ fontSize: bayPx, lineHeight: 1.1 }}>베이 {Number(b.bay) || b.bay}</div>
                <div className="flex flex-wrap gap-x-1 text-xs text-dim-300"><span>{b.text}</span><span>{b.ago}</span></div>
              </div>
            ))}
          </div>
        </div>
      )}
      {vm.stopped.length > 0 && (
        <div className="shrink-0 w-[84px] flex flex-col justify-center gap-0.5 text-2xs text-dim-400 break-keep leading-tight" data-tile-stopped="1">
          {vm.stopped.map((s) => <span key={s}>{s}</span>)}
        </div>
      )}
    </div>
  );
}
