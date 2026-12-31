// 숫자판 맨 위 빨간 줄 하나 — 누르면 지금 화면의 알림(맞바꿈 단추·키자리 번호)을 배 칸 위로 덮어 편다. 판정도 저장도 여기 없다(받은 panel 을 그대로 그린다).
import React, { useEffect, useState } from 'react';

export default function WarnLine({ warns, panel, inline = false }) {   // inline = 맨 밑 줄 안(남는 폭을 쓴다)
  const [at, setAt] = useState(null);
  useEffect(() => {   // 창 크기가 바뀌면 펼친 창의 자리가 안 맞는다 — 닫는다
    if (!at) return undefined;
    const close = () => setAt(null);
    window.addEventListener('resize', close);
    return () => window.removeEventListener('resize', close);
  }, [at]);
  if (!warns.length) return null;
  const canOpen = warns.some((w) => w.kind === 'swap' || w.kind === 'key');
  const toggle = (e) => {
    if (at) { setAt(null); return; }
    const r = e.currentTarget.getBoundingClientRect();
    const up = r.top > window.innerHeight / 2;   // 아래쪽 배는 위로 편다
    setAt({ left: r.left, width: Math.min(r.width, 760), ...(up ? { bottom: window.innerHeight - r.top, maxHeight: r.top - 8 } : { top: r.bottom, maxHeight: window.innerHeight - r.bottom - 8 }) });
  };
  return (
    <>
      <button type="button" data-warn-line={warns.map((w) => w.kind).join(',')} onClick={canOpen ? toggle : undefined} aria-expanded={!!at}
        className={`${inline ? 'flex-1 min-w-[16rem]' : 'shrink-0 w-full'} flex flex-wrap gap-x-3 text-left rounded border border-rose-500 bg-rose-950/70 text-rose-100 text-xs font-black px-2 py-0.5 ${warns.some((w) => w.blink) ? 'animate-pulse' : ''}`}>
        {warns.map((w) => <span key={w.kind}>⚠ {w.text}</span>)}
        {canOpen && <span className="ml-auto">{at ? '접기 ▴' : '펴기 ▾'}</span>}
      </button>
      {at && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setAt(null)} />
          <div className="fixed z-40 overflow-y-auto rounded-card border border-line-strong bg-ink-850 shadow-card p-2 space-y-1 text-xs" style={at} data-warn-panel="1">{panel}</div>
        </>
      )}
    </>
  );
}
