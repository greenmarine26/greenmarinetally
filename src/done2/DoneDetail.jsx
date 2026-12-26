// [열어 보기]의 안쪽 — 펼친 보관본 하나의 서류 넷 · 작업 기록 · 맨 아래 되돌리기. 보관본은 읽기만 한다(항차 화면으로 열지 않는다).
import React, { useRef } from 'react';
import { makePapers } from '../doneCore.js';
import { collectActualLoading } from '../loadingEdiExport.js';
import RestoreBox from './RestoreBox.jsx';
import { atText } from './rowParts.jsx';

const BTN = 'px-3 rounded-pill text-xs2 font-bold border border-line';
const PAPER = `${BTN} bg-cyan-900/50 text-cyan-200`;

function Papers({ rowKey, vsl, doc, resolveBox, onResult }) {
  const file = useRef(null);
  if (!collectActualLoading(doc).rows.length) return <div className="text-sm2 text-dim-400">선적이 없는 항차입니다.</div>;
  const p = makePapers({ voyageOf: () => doc, resolveBox, setNotice: (x) => onResult({ bad: x.kind !== 'ok', text: x.text }) });
  const row = { key: rowKey, vsl };
  return (
    <div className="grid grid-cols-2 min-[700px]:grid-cols-4 gap-2">
      <button type="button" data-done-paper="edi" onClick={() => p.exportActualEdi(row)} className={PAPER} style={{ minHeight: 40 }}>실선적 EDI</button>
      <button type="button" data-done-paper="asc" onClick={() => p.exportActualAsc(row)} className={PAPER} style={{ minHeight: 40 }}>실선적 ASC</button>
      <button type="button" data-done-paper="xlsx" onClick={() => p.exportEditExcel(row)} className={PAPER} style={{ minHeight: 40 }}>수정 엑셀</button>
      <button type="button" data-done-paper="x2e" onClick={() => { file.current.value = ''; file.current.click(); }} className={PAPER} style={{ minHeight: 40 }}>엑셀→EDI</button>
      <input ref={file} type="file" accept=".xlsx,.xls" className="hidden" onChange={(e) => { const f = e.target.files && e.target.files[0]; if (f) p.excelToEdi(rowKey, f); }} />
    </div>
  );
}

export default function DoneDetail({ row, arc, chief, voyages, resolveBox, recount, onReload, onKakao, onResult, onOpenVoyage }) {
  const doc = arc.doc;
  let body;
  if (arc.status === 'loading') body = <div className="text-sm2 text-dim-400">보관본을 읽는 중입니다.</div>;
  else if (arc.status === 'none') body = <div className="text-sm2 text-amber-300">보관본이 없습니다. 1년이 지나 지웠을 수 있습니다.</div>;
  else if (arc.status !== 'ok' || !doc) body = (
    <div className="flex items-center gap-2 text-sm2 text-red-300">보관본을 읽지 못했습니다.
      <button type="button" onClick={onReload} className={`${BTN} bg-ink-800 text-dim-100`} style={{ minHeight: 36 }}>다시 읽기</button>
    </div>
  );
  else {
    //  줄의 대수(ships)와 다를 때만 한 줄 — 실DB 는 고치지 않는다.
    const n = recount ? recount(doc, row.key) : null;
    const differs = n ? [['양하', row.dis, n.dis], ['선적', row.lod, n.lod]].filter(([, a, b]) => a !== null && a !== b) : [];
    const reports = Object.values(doc.reports || {}).filter(Boolean).sort((a, b) => (Number(a.saidAt || a.ts) || 0) - (Number(b.saidAt || b.ts) || 0));
    body = (
      <>
        {differs.length > 0 && <div className="text-xs text-amber-300" data-done-recount="1">보관본을 다시 세면 {differs.map(([l, , b]) => `${l} ${b}대`).join(' · ')}입니다.</div>}
        {row.state === 'open' && <div className="text-sm2 font-bold text-amber-300" data-done-isopen="1">지금 작업 중인 항차가 있습니다. 이 서류는 보관본입니다.</div>}
        <div className="grid gap-3 min-[700px]:grid-cols-2">
          <div>
            <div className="text-xs font-bold text-dim-300 mb-1">서류</div>
            <Papers rowKey={row.key} vsl={row.vsl} doc={doc} resolveBox={resolveBox} onResult={onResult} />
          </div>
          <div>
            <div className="text-xs font-bold text-dim-300 mb-1">작업 기록</div>
            <button type="button" data-done-kakao="1" onClick={onKakao} className={`${BTN} bg-amber-800/70 text-amber-100`} style={{ minHeight: 40 }}>카톡 기록 넣기</button>
            <div className="mt-1 max-h-48 overflow-y-auto space-y-1" data-done-reports={reports.length}>
              {!reports.length && <div className="text-xs text-dim-500">이 배의 보고가 없습니다.</div>}
              {reports.map((r, i) => <div key={i} className="text-xs text-dim-300 break-all">{atText(Number(r.saidAt || r.ts))} · {String(r.message || r.type || '').replace(/\n+/g, ' · ')}</div>)}
            </div>
          </div>
        </div>
        <div className="pt-6 border-t border-line">
          <RestoreBox row={row} chief={chief} voyages={voyages} onResult={onResult} onOpenVoyage={onOpenVoyage} />
        </div>
      </>
    );
  }
  return <div className="p-3 space-y-3 border-b border-line-strong bg-ink-950" data-done-detail={row.key} data-done-doc={(doc && doc.info && doc.info.voy_d) || ''}>{body}</div>;
}
