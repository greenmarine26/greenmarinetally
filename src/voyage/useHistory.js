// 이 항차 작업 보고 이력의 속 — 상태·훅·판정·저장 한 벌(옛·새 그림이 함께 씀). 그림은 문패(pages/voyageParts.jsx)가 고른다.
import React, { useState, useEffect } from 'react';
import { fbSubscribeWorkReports } from '../firebase.js';

// M8.08: SealPolicyBanner 제거 — 양하/선적 작업 화면에서 엠티 실 작업 패널 미표시.
//   동일 기능은 수석 대시보드(ChiefDashboard)에 구현됨.

// ── V9.16: 이 항차 작업 보고 이력 ─────────────────────────
//   4.46: 내가 보낸 보고는 ✏ 고치기·🗑 지우기(보낸 사람만 — ReportEditRow · utils.canEditReport) · 고친 보고는 «수정됨» 줄 · 지운 보고는 맨 아래 «지운 보고 N건».
export default function useHistory({ voyageKey, voyage = null, inspector = '', startOpen = false }) {   // startOpen — 컴의 새 «결과» 는 편 채로 시작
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
  return { voyageKey, voyage, inspector, reports, open, setOpen, list };
}
