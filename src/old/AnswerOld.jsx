// 질문한 자리에서 바로 답하는 카드의 옛 그림 — 훅·저장이 없다. 값은 문패(pages/voyageParts.jsx)가 속(voyage/useAnswer.js)에서 받아 준다.
import React from 'react';
import CnText from '../components/CnText';
import { stopSpeak } from '../voice.js';
import GangStrip from '../components/GangStrip.jsx';

export default function AnswerOld({ ask, setAsk, onFallback, q, gangGs, answer, mirFollow, photoView, setPhotoView, resultPhotos, uniq }) {
  return (
    <div className="bg-ink-900 border border-emerald-700/60 rounded-btn p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div className="text-xxs text-emerald-300 font-bold">💬 «{q}»</div>
        <button onClick={() => setAsk(null)} className="text-dim-400 hover:text-dim-200 text-xxs font-bold">✕ 닫기</button>
      </div>
      {answer ? (
        <>
        <div className="text-sm text-dim-100 whitespace-pre-wrap leading-relaxed mono">{answer}</div>
        {/* 3.68 [mirThread]: 답 뒤 한 마디 — 얼버무린 답이면 확인 질문, 강한 답이면 다음 제안 + 칩(누르면 그 말을 그대로 접수). 끝은 검수사가. */}
        {mirFollow && (
          <div className="pt-2 border-t border-emerald-800/60" data-mir-follow="1">
            {(mirFollow.confirm || mirFollow.line) ? <div className={`text-sm ${mirFollow.confirm ? 'text-amber-200' : 'text-emerald-200'}`}>{mirFollow.confirm ? '❓ ' : '🐱 '}{mirFollow.confirm || mirFollow.line}</div> : null}
            {mirFollow.chips && mirFollow.chips.length > 0 && (
              <div className="mt-1.5 flex gap-1.5 flex-wrap">
                {mirFollow.chips.map((ch) => (
                  <button key={ch} type="button" onClick={() => { try { stopSpeak(); } catch (e) { /* */ } setAsk(a => ({ q: ch, stack: [...(a?.stack || []), a?.q].filter(Boolean), at: Date.now() })); }} className="px-3 py-1.5 rounded-pill bg-emerald-900/60 border border-emerald-600 text-emerald-100 text-sm font-bold">{ch}</button>
                ))}
              </div>
            )}
          </div>
        )}
        {gangGs ? <GangStrip gs={gangGs} /> : null}
        {resultPhotos.length > 0 && (
          <div className="pt-1">
            <div className="text-2xs font-black text-orange-300 mb-1">📷 사진 {resultPhotos.length}장 — 탭하면 크게 (씰 위치·고정 상태 등)</div>
            <div className="flex gap-1.5 flex-wrap">
              {resultPhotos.map((p) => (
                <button key={p.ts} onClick={() => setPhotoView(p)} className="text-left">
                  <img src={p.data} alt="" className="w-16 h-16 object-cover rounded border border-orange-700" />
                  <div className="text-3xs text-dim-300 w-16 truncate">{p.label || (p.type === 'damage' ? '데미지' : '메일')}</div>
                </button>
              ))}
            </div>
          </div>
        )}
        {photoView && (
          <div className="fixed inset-0 z-[200] bg-black/90 flex flex-col items-center justify-center p-3 gap-2" onClick={() => setPhotoView(null)}>
            {[photoView.data, photoView.detailPhoto].filter(Boolean).map((src, i) => (
              <img key={i} src={src} alt="" className="max-h-[70vh] max-w-full rounded-pill border border-line-strong" />
            ))}
            <div className="fixed-white text-xs2 font-bold text-center"><CnText cn={photoView.cn}/> — {photoView.label || ''}<br/>화면을 누르면 닫힙니다</div>
          </div>
        )}
        </>
      ) : onFallback ? (
        // ★ 2.57: 릴레이 안내가 뜨는 조건(onFallback 있음)은 종전 그대로 — 새 갈래는 그 조건이 아닌 null 에만
        <div className="text-xs2 text-dim-300">
          이 질문은 여기서 바로 못 냅니다 — 아래 버튼으로 🚀 작업 시작 탭에서 이어집니다.
          <button onClick={() => { const _q = q; setAsk(null); onFallback(_q); }}
            className="mt-2 w-full py-2.5 rounded-pill bg-amber-700 hover:bg-amber-600 text-amber-100 font-bold text-sm">
            🚀 작업 시작 탭에서 답 보기
          </button>
        </div>
      ) : (
        // ★ 2.57: 모르면 모른다고 한다(화법 규칙 6) — 릴레이 대상도 아닌 null 은 빈 카드 대신 묻는 법을 알려준다
        <div className="text-xs2 text-dim-300">
          무슨 뜻인지 못 알아들었습니다 😿 «FR이 뭐야»(뜻) · «FR 어디»(자리) · «리퍼 몇 대»(대수)처럼 물어봐 주세요
        </div>
      )}
      {(uniq.length > 0 || (ask.stack || []).length > 0) && (
        <div className="flex gap-2 flex-wrap">
          {uniq.map(h => (
            <button key={h} onClick={() => setAsk(a => ({ q: h, stack: [...(a?.stack || []), a?.q].filter(Boolean), at: Date.now() }))}
              className="flex-1 min-w-[110px] py-2.5 rounded-pill bg-amber-700 hover:bg-amber-600 text-amber-100 font-bold text-sm">
              🔍 {h} 보기
            </button>
          ))}
          {(ask.stack || []).length > 0 && (
            <button onClick={() => setAsk(a => {
              const s = [...(a?.stack || [])]; const prev = s.pop();
              return prev ? { q: prev, stack: s, at: Date.now() } : null;
            })}
              className="flex-1 min-w-[110px] py-2.5 rounded-pill bg-ink-800 hover:bg-ink-750 text-dim-100 font-bold text-sm border border-line-strong">
              ← 이전 답으로
            </button>
          )}
        </div>
      )}
    </div>
  );
}
