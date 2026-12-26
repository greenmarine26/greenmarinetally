// 끝난 배 — 컴 표. 줄은 React.memo 라 값이 같은 줄은 다시 그리지 않는다.
import React from 'react';
import { MadeText, MakeButton, OpenButton, atText, num } from './rowParts.jsx';

const COLS = { gridTemplateColumns: '90px 190px 100px 100px 130px 110px minmax(120px,1fr)' };

const Row = React.memo(function Row({ row, chief, busy, locked, onMake, onOpen, detail }) {
  return (
    <>
    <div className={`grid items-center gap-2 px-3 border-b border-line-soft text-sm2 ${row.state === 'open' ? 'opacity-60' : ''}`} style={{ ...COLS, minHeight: 48 }} data-done-row={row.key}>
      <b className="text-dim-100 truncate">{row.ship}</b>
      <span className="mono text-dim-200 break-all">{row.voy}</span>
      <span className="text-right mono text-sky-200">{num(row.dis)}</span>
      <span className="text-right mono text-emerald-200">{num(row.lod)}</span>
      <span className="mono text-xs text-dim-300">{atText(row.at)}</span>
      <span className="text-xs"><MadeText row={row} /></span>
      <span className="flex justify-end gap-2"><MakeButton row={row} chief={chief} busy={busy} locked={locked} onMake={onMake} /><OpenButton row={row} opened={!!detail} onOpen={onOpen} /></span>
    </div>
    {detail}
    </>
  );
});

export default function DoneTable({ rows, chief, busyKey, onMake, onOpen, openKey, detail }) {
  return (
    <div className="bg-ink-900 border border-line rounded-btn" data-done-table="1">
      <div className="grid gap-2 px-3 py-2 sticky top-0 bg-ink-900 border-b border-line text-xs font-bold text-dim-400" style={COLS}>
        <span>배</span><span>항차</span><span className="text-right">양하(평택)</span><span className="text-right">선적(평택)</span><span>보관한 때</span><span>만든 때</span><span />
      </div>
      {rows.map((r) => <Row key={r.key} row={r} chief={chief} busy={busyKey === r.key} locked={!!busyKey} onMake={onMake} onOpen={onOpen} detail={openKey === r.key ? detail : null} />)}
    </div>
  );
}
