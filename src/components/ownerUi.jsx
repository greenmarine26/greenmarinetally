// 관리앱 화면 부품 한 벌 — 어두운 판 색(C)·선 단추·알림 줄·아래에서 올라오는 판·두 칸 전환 단추. «출입»·«활동»·«기타»·콘앱 기기 목록이 같이 쓴다
//   5.42 «출입»에서 쓰던 색·단추를 5.43 에 이 파일로 꺼냈다(값은 그대로). 검수사가 «이대로»라고 한 그림의 값(열림 초록 · 막힘 빨강 · 소유자 금색 · 요청 줄 누런 바탕).
import React from 'react';
import { useBackLayer } from '../backHandler.js';   // 5.55: 판마다 뒤로가기 한 겹

export const C = { G: '#3ddc84', GB: '#12301f', G2: '#2a8f5a', G3: '#1f5c3d', R: '#ff6b6b', RB: '#3a1719', Y: '#f0c040', YB: '#33290c', REQ: '#221c0c', REQL: '#6b5514', LINE: '#3a4552', BG: '#0d1318', FG: '#e8edf2', DIM: '#9aa7b4', DIM2: '#7d8894', SUB: '#c3ccd6', BOX: '#161d25', CELL: '#1b232c', SHEET: '#18212a', SEP: '#27313b', SEG: '#2a3644', BAR: '#2d5a8f', BARHI: '#4c9aff', SHIP: '#f0a040' };
export const BTN_LINE = { minHeight: 44, padding: '0 16px', borderRadius: 10, border: `1px solid ${C.LINE}`, background: 'transparent', color: C.FG, fontSize: 14 };
//  진하기 세 단(쓴 날 · 칸 숫자) → 색
export const TONE = { hi: C.G, mid: C.G2, lo: C.G3, none: C.CELL };

//  알림 줄 — 결과와 실패를 화면에 알린다(어두운 판 고정색)
export function GateNotice({ notice, onClose }) {
  if (!notice) return null;
  const ok = notice.kind !== 'err';
  return (
    <div role="status" data-gate-notice={ok ? 'ok' : 'err'} className="flex items-center" style={{ gap: 8, borderRadius: 10, border: `1px solid ${ok ? C.G : C.R}`, background: ok ? C.GB : C.RB, color: ok ? C.G : '#ff9a9a', padding: '4px 4px 4px 12px', marginBottom: 6, fontSize: 14 }}>
      <span className="flex-1 min-w-0 whitespace-pre-line" style={{ wordBreak: 'keep-all' }}>{notice.text}</span>
      <button type="button" onClick={onClose} style={{ ...BTN_LINE, flex: 'none', padding: '0 12px', color: 'inherit', borderColor: 'currentColor' }}>확인</button>
    </div>
  );
}

//  두 칸 전환 — [검수앱 사람 | 콘앱 기기] · [검수앱 | 콘앱] (44px 이상)
export function Seg({ items, value, onChange, name }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`, gap: 6, background: C.BOX, borderRadius: 12, padding: 4, flex: 'none' }} data-owner-seg={name}>
      {items.map(([k, t]) => (
        <button key={k} type="button" onClick={() => onChange(k)} aria-pressed={value === k} data-owner-segbtn={k}
          style={{ minHeight: 44, borderRadius: 9, border: 0, background: value === k ? C.SEG : 'transparent', color: value === k ? '#ffffff' : C.DIM, fontSize: 16, fontWeight: 900 }}>{t}</button>
      ))}
    </div>
  );
}

//  5.55 — 제 파일에서 겹을 걸 수 없는 창(여럿이 쓰는 창·화면 안에 바로 그린 목록)을 감싼다. 폰 뒤로가기가 이 창만 닫는다.
export function BackLayer({ onClose, children }) {
  useBackLayer(onClose);
  return <>{children}</>;
}

//  아래에서 올라오는 판 — 바깥을 누르거나 [닫기]·폰 뒤로가기로 닫는다
export function Sheet({ line = C.DIM2, title, sub, onClose, children, tag, z = 46 }) {
  useBackLayer(onClose);
  return (
    <div className="fixed inset-0 flex flex-col justify-end" style={{ zIndex: z, background: 'rgba(0,0,0,0.55)' }} data-owner-sheet={tag || '1'} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="w-full max-w-3xl mx-auto flex flex-col" style={{ background: C.SHEET, color: C.FG, borderRadius: '18px 18px 0 0', borderTop: `4px solid ${line}`, padding: '14px 16px 18px', gap: 6, maxHeight: '92vh', overflowY: 'auto' }}>
        <div className="flex items-center" style={{ gap: 8 }}>
          <div className="flex-1 min-w-0">
            <div style={{ fontSize: 19, fontWeight: 900 }}>{title}</div>
            {sub ? <div style={{ fontSize: 12, color: C.DIM }}>{sub}</div> : null}
          </div>
          <button type="button" onClick={onClose} data-owner-sheet-close="1" style={BTN_LINE}>닫기</button>
        </div>
        {children}
      </div>
    </div>
  );
}

//  칸 머리 — «누가 썼나  7일 · …»
export function Head({ title, sub, color, wrap = false }) {   // wrap — 설명이 긴 칸은 자르지 않고 줄을 바꾼다(폰 폭)
  return (
    <div className="flex items-baseline" style={{ gap: 8, flex: 'none' }}>
      <div style={{ fontSize: 15, fontWeight: 900, color: color || C.FG, whiteSpace: 'nowrap' }}>{title}</div>
      {sub ? <div className={wrap ? 'min-w-0' : 'min-w-0 truncate'} style={{ fontSize: 12, color: C.DIM }}>{sub}</div> : null}
    </div>
  );
}
