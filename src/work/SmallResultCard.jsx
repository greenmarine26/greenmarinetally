// 작은 결과 카드 — 조회 답의 한 줄 카드(옛 화면과 새 화면이 함께 쓴다).
import React from 'react';
import { canCompleteContainer, isReeferContainer, degText } from '../utils.js';
import { isoToLabel } from '../utils.js';
import CnText from '../components/CnText.jsx';

export default function SmallResultCard({ c, onOpen, showPos = false }) {
  const isDone = !!c._comp;
  const isReefer = isReeferContainer(c);   // 3.60-10 (진단 M6): 리퍼 한 벌
  const hasTmp = c.tmp != null && String(c.tmp).trim() !== '';
  const isReeferF = isReefer && hasTmp && c.fe === 'F';
  return (
    <button onClick={onOpen}
      className={`w-full text-left bg-ink-900 border rounded-pill p-2 flex items-center gap-2 ${
        c._extra ? 'border-amber-500/70 bg-amber-950/20' : isDone ? 'border-emerald-700/30' : c._xray ? 'border-purple-700/30' : 'border-line hover:bg-ink-750/50'
      }`}>
      {c._extra && <span className="px-1.5 py-0.5 rounded text-3xs font-black bg-amber-500 text-ink-950">초과</span>}
      <span className={`px-1.5 py-0.5 rounded text-3xs font-black ${
        c._mode === 'discharge' ? 'bg-blue-900 text-blue-200'
        : c._mode === 'loading' ? 'bg-amber-900 text-amber-200'
        : 'bg-ink-750 text-dim-200'
      }`}>{c._mode === 'discharge' ? '양하' : c._mode === 'loading' ? '선적' : '중계'}</span>
      <CnText cn={c.cn} where="line" className="text-sm font-black" />
      {/* 3.2-01: 통과분(평택 작업 아님) — 끝4자리가 겹칠 때 어느 것이 평택분인지 한눈에. POD(양하)·POL(선적)·자리 */}
      {!canCompleteContainer(c, c._mode) &&
        <span className="px-1 rounded text-3xs font-black bg-ink-750 text-dim-300 whitespace-nowrap">통과 {c._mode === 'loading' ? (c.pol || '') : (c.pod || '')}{c.bay ? ` ${c.bay}-${c.row || ''}-${c.tier || ''}` : ''}</span>}
      {c.bay_orig !== undefined && ((c.bay || '') !== (c.bay_orig || '') || (c.row || '') !== (c.row_orig || '') || (c.tier || '') !== (c.tier_orig || '')) &&
        <span className="px-1 rounded text-3xs font-black bg-indigo-900 text-indigo-200">수정</span>}
      <span className="flex-1" />
      {/* 3.3-01: 끝4가 겹칠 때는 **자리**가 고르는 근거다 — 번호만 보여 주면 못 고른다(검수사 지적 2026-09-03) */}
      {showPos && <span className={`text-3xs mono font-black px-1 rounded ${c._comp ? 'bg-emerald-900 text-emerald-200' : 'bg-rose-900 text-rose-200'}`}>{c.deckPos || (c.bay ? `${parseInt(c.bay, 10)}-${c.row}-${c.tier}` : '자리 없음')}</span>}
      <span className="text-3xs mono text-dim-300">{isoToLabel(c.iso) || c.tp || c._extraSize || ''}</span>
      <span className={`text-3xs mono px-1 rounded font-bold ${
        c.fe === 'F' ? 'bg-emerald-900/60 text-emerald-300' :
        c.fe === 'E' ? 'bg-ink-750 text-dim-200' :
        'bg-amber-900/60 text-amber-300'
      }`}>{c.fe || '?'}</span>
      {isReeferF && <span className="bg-cyan-700/60 text-cyan-100 text-3xs px-1 rounded font-bold">❄{degText(c.tmp)}</span>}
      {!isReeferF && isReefer && <span className="text-cyan-400 text-xs">❄</span>}
      {c.dg && <span className="text-red-400 text-xs">🔥</span>}
      {c._xray && <span className="text-purple-400 text-xs">🔍</span>}
      {c._extra && c._extraDamage && c._extraDamage !== '없음' && <span className="text-orange-400 text-xs" title="데미지">⚠</span>}
      {isDone && <span className="text-emerald-400 text-xs">✓</span>}
    </button>
  );
}
