// 이 항차 작업 보고 이력(옛·새가 함께 씀) — 그대로 옮김.
import React, { useState, useEffect } from 'react';
import { fbSubscribeWorkReports } from '../firebase.js';
import ReportEditRow, { DeletedReports } from '../components/ReportEditRow.jsx';
import { REPORT_KIND_KO } from '../utils.js';

// M8.08: SealPolicyBanner 제거 — 양하/선적 작업 화면에서 엠티 실 작업 패널 미표시.
//   동일 기능은 수석 대시보드(ChiefDashboard)에 구현됨.

// ── V9.16: 이 항차 작업 보고 이력 ─────────────────────────
//   4.46: 내가 보낸 보고는 ✏ 고치기·🗑 지우기(보낸 사람만 — ReportEditRow · utils.canEditReport) · 고친 보고는 «수정됨» 줄 · 지운 보고는 맨 아래 «지운 보고 N건».
export default function WorkReportHistory({ voyageKey, voyage = null, inspector = '', startOpen = false }) {   // startOpen — 컴의 새 «결과» 는 편 채로 시작
  const [reports, setReports] = useState({});
  const [open, setOpen] = useState(startOpen);
  useEffect(() => {
    const unsub = fbSubscribeWorkReports(voyageKey, setReports);
    return () => { try { unsub(); } catch { /* skip */ } };
  }, [voyageKey]);
  const list = Object.entries(reports || {})
    .map(([k, r]) => ({ k, ...(r || {}) }))
    .sort((a, b) => (b.ts || b.at || 0) - (a.ts || a.at || 0));
  if (list.length === 0) return null;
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
