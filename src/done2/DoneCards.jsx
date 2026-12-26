// 끝난 배 — 폰 카드.
import React from 'react';
import { MadeText, MakeButton, OpenButton, atText, num } from './rowParts.jsx';

const Card = React.memo(function Card({ row, chief, busy, locked, onMake, onOpen, detail }) {
  return (
    <div className={`bg-ink-900 border border-line rounded-btn p-3 ${row.state === 'open' ? 'opacity-60' : ''}`} data-done-row={row.key}>
      <div className="flex flex-wrap items-baseline gap-x-2"><b className="text-dim-100 text-base">{row.ship}</b><span className="mono text-sm2 text-dim-200 break-all">{row.voy}</span></div>
      <div className="text-sm2 text-dim-200">양하 <b className="text-sky-200">{num(row.dis)}</b> · 선적 <b className="text-emerald-200">{num(row.lod)}</b></div>
      <div className="text-xs text-dim-400">{atText(row.at)} 보관{(row.state === 'made' || row.stateText) ? <> · <MadeText row={row} /></> : null}</div>
      <div className="mt-2 flex gap-2"><MakeButton row={row} chief={chief} busy={busy} locked={locked} onMake={onMake} className="flex-1 !min-h-[48px]" /><OpenButton row={row} opened={!!detail} onOpen={onOpen} className="flex-1 !min-h-[48px]" /></div>
      {detail}
    </div>
  );
});

export default function DoneCards({ rows, chief, busyKey, onMake, onOpen, openKey, detail }) {
  return (
    <div className="space-y-2" data-done-cards="1">
      {rows.map((r) => <Card key={r.key} row={r} chief={chief} busy={busyKey === r.key} locked={!!busyKey} onMake={onMake} onOpen={onOpen} detail={openKey === r.key ? detail : null} />)}
    </div>
  );
}
