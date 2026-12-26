// 끝난 배 표와 카드가 함께 쓰는 조각 — 만든 때 글 · 대수 · [마감텔리] 단추.
import React from 'react';

const two = (x) => String(x).padStart(2, '0');
export const dayText = (ts) => { if (!ts) return '—'; const d = new Date(ts + 9 * 3600000); return `${two(d.getUTCMonth() + 1)}-${two(d.getUTCDate())}`; };
export const atText = (ts) => { if (!ts) return '—'; const d = new Date(ts + 9 * 3600000); return `${dayText(ts)} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}`; };
export const num = (n) => (n === null || n === undefined ? '—' : n.toLocaleString('ko-KR'));

export function MadeText({ row }) {
  if (row.state === 'made') return <span className="text-emerald-300" title={atText(row.madeAt)}>만듦 {dayText(row.madeAt)}</span>;
  return <span className="text-dim-400">{row.stateText}</span>;
}

export function OpenButton({ row, opened, onOpen, className = '' }) {
  return (
    <button type="button" data-done-open={row.key} aria-expanded={opened} onClick={() => onOpen(row.key)} style={{ minHeight: 40 }}
      className={`px-3 rounded-pill text-xs2 font-bold whitespace-nowrap bg-ink-800 hover:bg-ink-750 text-dim-100 border border-line ${className}`}>{opened ? '접기' : '열어 보기'}</button>
  );
}

/** 만들기 전·색인에 없는 줄에는 단추를 두지 않는다(누르면 반쪽 색인 줄이 생긴다). */
export function MakeButton({ row, chief, busy, locked, onMake, className = '' }) {
  if (row.state === 'before' || row.state === 'noindex') return null;
  const off = !chief || locked || row.state === 'open';
  return (
    <button type="button" data-done-make={row.key} disabled={off} onClick={() => onMake(row)} style={{ minHeight: 40 }}
      className={`px-3 rounded-pill text-xs2 font-bold whitespace-nowrap ${off ? 'bg-ink-800 text-dim-500 cursor-not-allowed' : row.fresh ? 'bg-emerald-700 hover:bg-emerald-600 text-white' : 'bg-ink-750 hover:bg-ink-700 text-dim-100'} ${className}`}
      data-done-fresh={row.fresh ? '1' : undefined}>
      {busy ? '만드는 중…' : !chief ? '🔒 수석 전용' : '마감텔리'}
    </button>
  );
}
