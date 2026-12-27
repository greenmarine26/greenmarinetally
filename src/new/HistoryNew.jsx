// 이 항차 작업 보고 이력의 새 그림 — 훅·저장이 없다. 값은 문패(pages/voyageParts.jsx)가 속(voyage/useHistory.js)에서 받아 준다.
import React from 'react';
import ReportEditRow, { DeletedReports } from '../components/ReportEditRow.jsx';
import { REPORT_KIND_KO } from '../utils.js';

export default function HistoryNew({ voyageKey, voyage, inspector, reports, open, setOpen, list }) {
  return (
    <div className="bg-ink-900 border border-line rounded-pill overflow-hidden">
      <button onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-3 py-2.5 text-left" style={{ minHeight: 44 }}>
        <span className="text-sm2 font-bold text-dim-100">📤 이 항차 작업 보고 {list.length}건 {open ? '접기' : '보기'}</span>
        <span className="text-dim-400 text-xs">{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <div className="px-3 pb-3 max-h-80 overflow-y-auto space-y-1">
          {list.slice(0, 50).map(r => (
            <div key={r.k} className="text-xs2 bg-ink-800/60 rounded px-2.5 py-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-dim-100">{REPORT_KIND_KO[r.type] || r.type || '보고'}{r.action ? ` · ${r.action}` : ''}{r.equip ? ` · ${String(r.equip).endsWith('호기') ? r.equip : `${r.equip}호기`}` : ''}</span>
                <span className="text-dim-400 mono">{(r.ts || r.at) ? new Date(Number(r.saidAt) || r.ts || r.at).toLocaleString('ko-KR', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''}</span>
              </div>
              {(r.text || r.message || r.summary) && (
                <div className="text-dim-300 whitespace-pre-wrap mt-0.5 leading-snug">{String(r.text || r.message || r.summary).slice(0, 200)}</div>
              )}
              {r.by && <div className="text-dim-500 text-xxs mt-0.5">{r.by}</div>}   {/* 5.35-03: 작업자 이름은 공개(카톡 보고도) — 검수사 2026-12-02 11:32 «작업자는 공개가 원칙입니다 … 앱에서 안보이면 된다는것이 내용이지 누가 작업자인지는 아닙니다». 숨기는 것은 카톡 글 내용뿐 */}
              <ReportEditRow voyageKey={voyageKey} voyage={voyage} reports={reports} report={(reports || {})[r.k] || r} me={inspector}/>   {/* 원본을 넘긴다 — 목록용 k 칸이 고친 보고에 섞여 저장되지 않게(감사 하-1) */}
            </div>
          ))}
          <DeletedReports deleted={voyage && voyage.reports_deleted}/>
        </div>
      )}
    </div>
  );
}
