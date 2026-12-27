// 싱글 조회창 — 새 그림(새 작업 화면): 입력·답 카드·결과 카드. 판정·저장은 src/work/useSingle.js.
import { isReeferContainer } from '../utils.js';
import { degText } from '../utils.js';
import CnText from '../components/CnText.jsx';
import React from 'react';
import { parseViewCommand } from '../planCommand.js';
import { Search as SearchIcon, X, Volume2, VolumeX, Mic, MicOff, Check, Sparkles, Loader2, Link2, HelpCircle, SendHorizontal } from 'lucide-react';
import { stopSpeak } from '../voice.js';
import { canCompleteContainer, isoCheckDigit, isoFixLastDigit } from '../utils.js';
import { isoToLabel } from '../utils.js';
import { describeQuery, hasAnyCondition, needsModeChoice } from '../nlSearch.js';
import { buildGangShift } from '../chiefAnswers.js';
import GangStrip from '../components/GangStrip.jsx';
import { shareText } from '../kakaoShare.js';
import BigResultCard from '../components/BigResultCard.jsx';
import HelpModal from '../components/HelpModal.jsx';
import WrongAnswerModal from '../components/WrongAnswerModal.jsx';
import { logQuerySettled } from '../activityLog.js';
import { KeyUnknownBox } from '../components/KeySlotNotice.jsx';
import { _hm, useTwinHint } from '../work/useSingle.js';

function SmallResultCard({ c, onOpen, showPos = false }) {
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

function TwinPossibleHint({ c, allContainers, voyage }) {
  const { h } = useTwinHint({ c, allContainers, voyage });
  if (!h) return null;
  const warn = 'text-amber-300 font-black';
  return (
    <div className="bg-sky-950/60 border border-sky-600 rounded-pill px-3 py-2 mb-1 text-xs2 text-sky-100 font-bold leading-snug">
      <Link2 className="w-3.5 h-3.5 inline mr-1 -mt-0.5"/>
      짝 자리 {h.pos} 에 {h.l4} 가 있습니다. 트윈으로 두 대 한 번에 가능합니다.
      <div className="mt-0.5 font-normal text-xxs">
        (무게 {h.wt} · <span className={h.samePod ? '' : warn}>{h.podText}</span> · <span className={h.sameIso ? '' : warn}>{h.isoText}</span>)
      </div>
      <div className="mt-0.5 font-normal text-xxs text-dim-200">
        싱글로 계속해도 됩니다 — 무겁다 · 포트가 틀리다 · 규격이 틀리다면 싱글이 맞습니다. 트윈으로 할 거면 위 [트윈] 탭으로 가세요.
      </div>
    </div>
  );
}


export default function SingleNew({
  onOpenPlan, voyage, voyageKey, inspector, allContainers, onOpenContainer, allContainersData, workFilter, manualCtx, query, setQuery, draft, setDraft,
  modeChoice, setModeChoice, askStack, followUp, backAnswer, isSentence, submitDraft, askedAt, setAskedAt, reasked, setReasked, showOthers,
  setShowOthers, transcript, isListening, voiceSupported, autoSpeak, setAutoSpeak, handoverNote, setHandoverNote, handoverFinalized,
  setHandoverFinalized, handoverSharing, setHandoverSharing, aiAnswer, aiLoading, helpOpen, setHelpOpen, wrongOpen, setWrongOpen, wrongPayload,
  setWrongPayload, chatMessages, followupQuery, setFollowupQuery, ragInfo, lastSpokenRef, parsed, inManualTier, results, localAnswer, _modelWait,
  mirFollow, startListening, stopListening, handleAskAI, handleNewChat, handleSendFollowup, showAIButton,
}) {
  return (
    <>
      <div className="bg-ink-900 border border-line rounded-pill p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="text-2xs text-dim-400 font-bold">
            미르 검색 — 4자리 / 전체번호 / "리퍼 몇개" / "16번 베이" / 자유 질문 · 작업 {(allContainersData || allContainers).filter(c => c._ptk).length}대{/* 4.48-03 재감사(하-2): 대수는 자료대로 */}
          </div>
          <button onClick={() => setHelpOpen(true)}
            className="flex items-center gap-1 px-2 py-0.5 rounded bg-amber-900/40 hover:bg-amber-800/60 text-amber-300 text-2xs font-bold border border-amber-700/40 whitespace-nowrap shrink-0">
            <HelpCircle className="w-3 h-3"/>
            예시
          </button>
        </div>
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dim-400"/>
          <input type="text" value={draft}
            onChange={e => {
              const v = e.target.value;
              setDraft(v);
              setAskedAt(null); setReasked(false);           // 1.69-05: 새로 치는 중 — 접수 표시 해제
              if (!v.trim()) lastSpokenRef.current = null;   // 1.69-05: 지웠다가 다시 물으면 다시 말한다
              // 숫자·빈 입력은 즉답(종전 동작). 문장은 전송키를 누를 때까지 답하지 않는다.
              if (!isSentence(v)) { setQuery(v); logQuerySettled('lookup', v, { voyageKey }); }
              else if (query) setQuery('');
            }}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); submitDraft(); } }}
            placeholder="🎤 / 4777 / DWSU3000276 / 40피트 4777 / 자유 질문"
            autoComplete="off"
            inputMode={manualCtx && manualCtx.selectedGroup != null && manualCtx.selectedTier ? 'numeric' : 'text'}
            className="w-full pl-9 pr-32 py-3 bg-ink-800 border border-line rounded text-xl font-black mono text-amber-200 text-center tracking-wider focus:outline-none focus:border-amber-500"/>
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {voiceSupported && (
              <button onClick={isListening ? stopListening : startListening}
                className={`w-10 h-10 rounded flex items-center justify-center ${
                  isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-amber-500 hover:bg-amber-400 text-ink-950'
                }`}>
                {isListening ? <MicOff className="w-5 h-5"/> : <Mic className="w-5 h-5"/>}
              </button>
            )}
            <button onClick={() => setAutoSpeak(!autoSpeak)}
              className={`w-7 h-10 rounded flex items-center justify-center ${autoSpeak ? 'text-amber-300' : 'text-dim-400'}`}>
              {autoSpeak ? <Volume2 className="w-4 h-4"/> : <VolumeX className="w-4 h-4"/>}
            </button>
            {/* TallyOne 1.22: 전송키 — 문장을 다 쓰고 누르면 그때 답한다.
                1.69-05: 제출 뒤에도 남긴다 — 같은 질문을 다시 눌러 물을 수 있게(검수사 신고). */}
            {isSentence(draft) && !!draft.trim() && (
              <button onClick={submitDraft} title="질문 전송"
                className="w-10 h-10 rounded flex items-center justify-center bg-emerald-500 hover:bg-emerald-400 text-ink-950">
                <SendHorizontal className="w-5 h-5"/>
              </button>
            )}
            {(draft || query || chatMessages.length > 0) && (
              <button onClick={() => { setDraft(''); setQuery(''); setAskedAt(null); setReasked(false); lastSpokenRef.current = null; handleNewChat(); }} className="w-7 h-10 rounded hover:bg-ink-750 flex items-center justify-center">
                <X className="w-4 h-4 text-dim-400"/>
              </button>
            )}
          </div>
        </div>

        {isListening && transcript && (
          <div className="mt-2 text-xs text-red-300 mono bg-red-900/20 px-2 py-1.5 rounded border border-red-800/40">
            🎙 {transcript}
          </div>
        )}

        {hasAnyCondition(parsed) && !aiAnswer && chatMessages.length === 0 && (
          <div className="mt-2 text-xxs text-cyan-300 bg-cyan-950/30 px-2 py-1 rounded border border-cyan-800/40">
            🤖 인식: <span className="font-bold">{describeQuery(parsed)}</span>
            {parsed.isStat && <span className="ml-1 text-amber-300">(개수)</span>}
          </div>
        )}

        {/* AI 자유 질문 버튼 */}
        {showAIButton && (
          <button onClick={() => handleAskAI()} disabled={aiLoading}
            className="mt-2 w-full py-2 rounded bg-gradient-to-r from-purple-700 to-cyan-700 hover:from-purple-600 hover:to-cyan-600 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-1.5">
            {aiLoading ? <><Loader2 className="w-4 h-4 animate-spin"/>AI 생각 중...</> : <><Sparkles className="w-4 h-4"/>AI에게 물어보기 (Gemini)</>}
          </button>
        )}

        {_modelWait && (
          <div className="mt-2 text-xxs text-center text-sky-300 font-bold animate-pulse">🐱 미르가 다시 생각하는 중…</div>
        )}
        {/* V7.54: 못 알아들었거나 일치 0인 질문 기록 — 나중에 지원 추가용 (사용자 요청) */}
        {!isListening && !_modelWait && query.length >= 4 && !aiLoading && !aiAnswer && chatMessages.length === 0 && !localAnswer
          && (!hasAnyCondition(parsed) || results.length === 0)
          && !/^\d+$/.test(query.trim()) && (
          <button onClick={() => {
              setWrongPayload({ query, answerType: 'unanswered', answerText: hasAnyCondition(parsed) ? '(일치 결과 없음)' : '(질문 인식 실패)', parsed });
              setWrongOpen(true);
            }}
            className="mt-2 w-full py-1.5 rounded bg-ink-800 hover:bg-ink-750 border border-amber-700/50 text-amber-300 text-xxs font-bold">
            📌 이 질문을 기록 (나중에 답할 수 있게 개선)
          </button>
        )}

        <div className="text-xxs text-center mt-2">
          {!isListening && query.length === 0 && <span className="text-dim-400">🎤 마이크 또는 키보드</span>}
          {!isListening && query.length >= 2 && results.length === 0 && hasAnyCondition(parsed) && <span className="text-red-400 font-bold">⚠ 일치 없음</span>}
          {!isListening && query.length >= 2 && results.length === 1 && !parsed.isStat && !localAnswer && <span className="text-emerald-400 font-bold">✓ 1개 일치</span>}
          {!isListening && query.length >= 2 && results.length > 1 && !parsed.isStat && !localAnswer && <span   /* 2.34-08: 즉답 있으면 숨김 */ className="text-amber-400 font-bold">⚠ {results.length}개 일치</span>}
          {isListening && <span className="text-red-300 font-bold">🎙 듣는 중...</span>}
          {/* 5.64: 양하·선적·통과화물 어느 자료에도 없는 번호 — «일치 없음» 에 더해 빨간 안내(끝자리 같은 다른 컨이 나와도 전체 번호가 없으면) */}
          {!isListening && query.length >= 4 && !parsed.isStat && hasAnyCondition(parsed) && <KeyUnknownBox voyage={voyage} q={query} digits={parsed.digits} mode={workFilter} className="mt-1.5" />}
          {/* 3.6: 온전한 컨번호를 쳤는데 못 찾았다 — 검산으로 «오타인지 진짜 없는 컨인지» 짚어 준다. */}
          {(() => {
            if (isListening || results.length !== 0) return null;
            const q = String(query || '').toUpperCase().replace(/[\s-]/g, '');
            const ok = isoCheckDigit(q);
            if (ok !== false) return null;
            const fix = isoFixLastDigit(q);
            return (
              <div className="mt-1 text-2xs text-red-300">
                ⚠ 이 번호는 검산(ISO 6346)이 안 맞습니다 — 한 글자 잘못 치신 것일 수 있어요.
                {fix && <> 마지막 자리가 <b className="mono text-red-200">{fix.slice(-1)}</b> 이면 맞습니다 — <span className="mono">{fix}</span></>}
              </div>
            );
          })()}
          {askedAt && !isListening && <span className="text-emerald-400 font-bold ml-2">✓ 질문 접수 {_hm(askedAt)}</span>}
        </div>
      </div>

      {/* M5.80: 멀티턴 AI 대화 카드 */}
      {chatMessages.length > 0 && (
        <div className="bg-gradient-to-br from-purple-950 via-ink-900 to-cyan-950 border-2 border-purple-500 rounded-btn p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-300"/>
              <div className="text-xxs text-purple-300 font-bold uppercase">
                AI 대화 (Gemini Flash)
              </div>
              {ragInfo && ragInfo.narrowed && (
                <span className="text-2xs text-cyan-300 bg-cyan-950/50 px-1.5 py-0.5 rounded font-bold">
                  🎯 RAG: {ragInfo.filterDesc} ({ragInfo.candidateCount}대)
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => {
                const lastModel = [...chatMessages].reverse().find(m => m.role === 'model');
                const lastUser = [...chatMessages].reverse().find(m => m.role === 'user');
                setWrongPayload({
                  query: lastUser?.content || query,
                  answerType: 'ai',
                  answerText: lastModel?.content || aiAnswer,
                  parsed,
                });
                setWrongOpen(true);
              }}
                className="flex items-center gap-1 px-2 py-0.5 rounded bg-red-900/40 hover:bg-red-800/60 text-red-300 text-2xs font-bold border border-red-700/40">
                ❌ 오답
              </button>
              <button onClick={handleNewChat}
                className="flex items-center gap-1 px-2 py-0.5 rounded bg-ink-750/60 hover:bg-ink-700/60 text-dim-100 text-2xs font-bold border border-line-strong/40">
                🔄 새 대화
              </button>
            </div>
          </div>

          {/* 대화 메시지들 (말풍선) */}
          <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
            {chatMessages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] px-3 py-2 rounded-pill ${
                  m.role === 'user'
                    ? 'bg-amber-700/40 border border-amber-600/40 text-amber-100 text-sm'
                    : 'bg-ink-800/60 border border-purple-600/30 text-dim-100 text-base'
                }`}>
                  <div className="text-3xs uppercase font-bold mb-0.5 opacity-70">
                    {m.role === 'user' ? '검수원' : 'AI'}
                  </div>
                  <div className="whitespace-pre-wrap leading-relaxed">{m.content}</div>
                  {m.role === 'model' && m.ragInfo && m.ragInfo.narrowed && (
                    <div className="mt-1 text-3xs text-cyan-400/80 font-bold">
                      📌 {m.ragInfo.filterDesc} ({m.ragInfo.candidateCount}대 참조)
                    </div>
                  )}
                </div>
              </div>
            ))}
            {aiLoading && (
              <div className="flex justify-start">
                <div className="px-3 py-2 rounded-pill bg-ink-800/60 border border-purple-600/30">
                  <Loader2 className="w-4 h-4 animate-spin text-purple-300 inline"/>
                  <span className="ml-2 text-xs text-dim-300">AI 생각 중...</span>
                </div>
              </div>
            )}
          </div>

          {/* 후속 질문 입력창 */}
          {!aiLoading && (
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={followupQuery}
                onChange={e => setFollowupQuery(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && followupQuery.trim()) handleSendFollowup();
                }}
                placeholder="후속 질문 (예: 그 중 양하만, 위험물은?)"
                className="flex-1 px-3 py-2 bg-ink-800 border border-purple-700/40 rounded text-sm text-dim-100 focus:outline-none focus:border-purple-500"
              />
              <button onClick={handleSendFollowup}
                disabled={!followupQuery.trim()}
                className="px-4 py-2 bg-purple-700 hover:bg-purple-600 disabled:bg-ink-750 disabled:text-dim-400 text-white rounded font-bold text-sm">
                보내기
              </button>
            </div>
          )}

          <div className="mt-2 text-2xs text-dim-400">
            💡 이전 대화 기억함 — "그 중...", "위에 뭐 있어?" 같은 후속 질문 가능 · {chatMessages.length / 2}턴
          </div>
        </div>
      )}

      {/* M3.2: 로컬 답변 카드 (베이/POL/POD/구역/무게합/위치 등 - AI 의존 X) */}
      {/* 1.85 (검수사 확정): «브리핑에서 누른 버튼은 반드시 되돌아 가기 버튼이 있어야 합니다» —
          후속 버튼으로 온 화면이 텍스트 답이 아니어도(컨번호 조회·리퍼/OOG 결과가 작업 카드로 그려질 때)
          「← 이전 답으로」 를 결과 위에 상시 노출. 텍스트 답일 땐 종전대로 답 카드 안 버튼만. */}
      {askStack.length > 0 && !localAnswer && chatMessages.length === 0 && (
        <button onClick={backAnswer}
          className="w-full py-2.5 rounded-pill bg-ink-800 hover:bg-ink-750 text-dim-100 font-bold text-sm border border-line-strong">
          ← 이전 답으로
        </button>
      )}

      {localAnswer && chatMessages.length === 0 && (
        <div className="bg-gradient-to-br from-emerald-950 to-ink-900 border-2 border-emerald-600 rounded-btn p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-300"/>
              <div className="text-xxs text-emerald-300 font-bold flex items-center gap-1.5">미르 즉답</div>
            </div>
            <button onClick={() => {
              setWrongPayload({ query, answerType: 'local', answerText: localAnswer, parsed });
              setWrongOpen(true);
            }}
              className="flex items-center gap-1 px-2 py-0.5 rounded bg-red-900/40 hover:bg-red-800/60 text-red-300 text-2xs font-bold border border-red-700/40">
              ❌ 오답
            </button>
          </div>
          {reasked && askedAt && <div className="text-xxs text-emerald-300 font-bold mb-1">다시 확인했습니다 ({_hm(askedAt)} 기준)</div>}
          <div className="text-sm text-dim-100 whitespace-pre-wrap leading-relaxed mono">{localAnswer}</div>
          {/* 3.68 [mirThread]: 답 뒤 한 마디 — 얼버무린 답이면 확인 질문, 강한 답이면 다음 제안 + 칩(누르면 그 말을 그대로 접수). 끝은 검수사가(«됐어»·«고마워»). */}
          {mirFollow && askedAt && (
            <div className="mt-2 pt-2 border-t border-emerald-800/60" data-mir-follow="1">
              {(mirFollow.confirm || mirFollow.line) ? <div className={`text-sm ${mirFollow.confirm ? 'text-amber-200' : 'text-emerald-200'}`}>{mirFollow.confirm ? '❓ ' : '🐱 '}{mirFollow.confirm || mirFollow.line}</div> : null}
              {mirFollow.chips && mirFollow.chips.length > 0 && (
                <div className="mt-1.5 flex gap-1.5 flex-wrap">
                  {mirFollow.chips.map((ch) => (
                    <button key={ch} type="button" onClick={() => { try { stopSpeak(); } catch (e) { /* */ } followUp(ch); }} className="px-3 py-1.5 rounded-pill bg-emerald-900/60 border border-emerald-600 text-emerald-100 text-sm font-bold">{ch}</button>
                  ))}
                </div>
              )}
            </div>
          )}
          {(() => { try { const _p = parsed; if (!_p?.gangQuery) return null; const _d = (typeof window !== 'undefined' && window.__fbShipBayDict) ? window.__fbShipBayDict[String(voyage?.info?.vsl || '').toUpperCase()] : null; const _de = _d ? (_d.bayDef || _d) : null; const _gs = buildGangShift(voyage, _de, { nGangs: _p.gangQuery.n || null }); return _gs ? <GangStrip gs={_gs} /> : null; } catch (e) { return null; } })()}
          {/* 1.91-02: 되묻기 버튼 — 양하/선적 선택 시간을 주고, 8초 무응답이면 둘 다
              ★ 3.41-01 (검수사 «카고플랜하면 양하 선적 선택화면이 나오고 누른 후에 양하나 선적 중 선택하라고 함»):
                뿌리는 2.85 의 배선 결함 — 이 SingleSearch 를 그리는 두 자리가 `onOpenPlan` 을 안 넘겨(감사 실측) 작업창에서는
                «카고플랜 보여줘» 가 플랜을 **아예 못 열고** 목록 질문(listQuery)으로 떨어져 이 단추가 떴다. 배선을 잇고(위 두 자리),
                플랜 명령이면 단추를 안 띄우며, 누르면 쌓인 발화(되묻는 말)를 끊는다 — 폰 TTS 가 늦게 나와 고른 뒤에 «양하인가요» 가 들렸다. */}
          {needsModeChoice(parsed, results) && modeChoice === null && !(onOpenPlan && parseViewCommand(query)) && (
            <div className="mt-2 flex gap-2">
              <button onClick={() => { try { stopSpeak(); } catch (e) { /* */ } setModeChoice('discharge'); }}
                className="flex-1 py-3 rounded-pill bg-sky-700 hover:bg-sky-600 text-white font-black text-base">⬇ 양하</button>
              <button onClick={() => { try { stopSpeak(); } catch (e) { /* */ } setModeChoice('loading'); }}
                className="flex-1 py-3 rounded-pill bg-emerald-700 hover:bg-emerald-600 text-white font-black text-base">⬆ 선적</button>
              <button onClick={() => { try { stopSpeak(); } catch (e) { /* */ } setModeChoice('both'); }}
                className="flex-1 py-3 rounded-pill bg-ink-750 hover:bg-ink-700 text-dim-100 font-bold text-sm">둘 다</button>
            </div>
          )}
          {parsed.foodQuery && (
            <button onClick={() => { window.location.hash = `#/food?spin=${parsed.foodQuery}`; }}
              className="mt-2 w-full py-2.5 rounded-pill bg-violet-700 hover:bg-violet-600 text-white font-bold text-sm">
              🎰 돌림판 돌리기
            </button>
          )}
          {/* 1.84-03 (검수사 확정): **점검·확인할 내용이 있으면 버튼을 만든다.**
              ① «"질문"으로 상세 확인» 인용 패턴 → 그 질문 버튼(실번호 점검 등)
              ② 브리핑 주의사항 줄의 이모지 → 해당 조건 조회 버튼(리퍼·X-RAY·위험물·FR·O/T·탱크·OOG)
              전부 nlSearch 가 이미 답하는 질의만 연결한다(없는 인텐트로 유도하지 않는다). */}
          {(() => {
            const txt = String(localAnswer);
            const hints = [...txt.matchAll(/"([^"]{2,14})"\s*[으로]*로?\s*상세 확인/g)].map(m => m[1]);
            const WARN_BTN = [['❄', '리퍼'], ['🩻', '엑스레이'], ['☣', '위험물'], ['⊞', 'FR'], ['△', 'OT'], ['🛢', '탱크'], ['📐', 'OOG'], ['📷', '데미지'], ['🧳', '수화물'], ['⚡', '긴급']];   // 2.05-01
            WARN_BTN.forEach(([emo, q]) => { if (txt.includes(emo + ' ')) hints.push(q); });
            const uniq = [...new Set(hints)];
            if (!uniq.length && !askStack.length) return null;
            return (
              <div className="mt-2 flex gap-2 flex-wrap">
                {uniq.map(h => (
                  <button key={h} onClick={() => followUp(h)}
                    className="flex-1 min-w-[120px] py-2.5 rounded-pill bg-amber-700 hover:bg-amber-600 text-amber-100 font-bold text-sm">
                    🔍 {h} 보기
                  </button>
                ))}
                {askStack.length > 0 && (
                  <button onClick={backAnswer}
                    className="flex-1 min-w-[120px] py-2.5 rounded-pill bg-ink-800 hover:bg-ink-750 text-dim-100 font-bold text-sm border border-line-strong">
                    ← 이전 답으로
                  </button>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* V8.00: 인수인계 되묻기 — 검수사가 특이사항/전달사항 직접 입력 */}
      {parsed.handoverQuery && localAnswer && !handoverFinalized && chatMessages.length === 0 && (
        <div className="bg-ink-900 border border-amber-700 rounded-btn p-3 space-y-2">
          <div className="text-xs2 text-amber-300 font-bold">📝 더 전달할 내용 (특이사항·다음 검수사 참고)</div>
          <textarea
            value={handoverNote}
            onChange={(e) => setHandoverNote(e.target.value)}
            placeholder="예: 12번 베이 리퍼 1대 온도 확인 필요. 3호기 크레인 점심 후 점검 예정. 없으면 비워두세요."
            rows={3}
            className="w-full bg-ink-950 border border-line rounded-pill p-2 text-sm text-dim-100 resize-none"
          />
          <div className="flex gap-2">
            <button onClick={() => setHandoverFinalized(true)}
              className="flex-1 py-2.5 rounded-pill font-black text-sm bg-emerald-700 hover:bg-emerald-600 text-emerald-50">
              ✓ 인계서 완성
            </button>
            <button onClick={() => { setHandoverNote(''); setHandoverFinalized(true); }}
              className="px-4 py-2.5 rounded-pill font-bold text-sm bg-ink-800 hover:bg-ink-750 text-dim-200 border border-line-strong">
              특이사항 없음
            </button>
          </div>
        </div>
      )}

      {/* 5.61 — ⑧ 인계서 완성 뒤 카톡(공유 시트)으로 바로 보낸다. 기존 shareText 한 벌 — 모바일 공유 → 클립보드 폴백. */}
      {parsed.handoverQuery && localAnswer && handoverFinalized && chatMessages.length === 0 && (
        <button onClick={async () => {
            if (handoverSharing) return;
            setHandoverSharing(true);
            try { await shareText(String(localAnswer), '인계서'); }
            catch (e) { console.warn('[5.61] 인계서 카톡 공유 실패', e); }
            finally { setHandoverSharing(false); }
          }} disabled={handoverSharing}
          className="w-full min-h-[48px] py-3 rounded-pill font-black text-sm bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white">
          {handoverSharing ? '보내는 중…' : '💬 카톡으로 보내기'}
        </button>
      )}

      {/* 통계 답변 카드 (단순 카운트) — 로컬 답변이 없을 때만 */}
      {parsed.isStat && hasAnyCondition(parsed) && query.length >= 2 && !aiAnswer && !localAnswer && chatMessages.length === 0 && (
        <div className="bg-gradient-to-br from-cyan-950 to-ink-900 border-2 border-cyan-600 rounded-btn p-4 text-center">
          <div className="text-xxs text-cyan-400 font-bold uppercase mb-1">개수 답변</div>
          <div className="text-base text-dim-200 mb-2">{describeQuery(parsed)}</div>
          <div className="text-6xl sm:text-7xl font-black mono text-cyan-300 my-2"
            style={{ textShadow: '0 0 30px rgba(34, 211, 238, 0.6)' }}>
            {results.length}
          </div>
          <div className="text-lg text-cyan-400 font-bold">대</div>
        </div>
      )}

      {/* 일반 결과 (로컬 답변/통계 카드 없을 때만 표시)
          V7.90: 현재 작업(모드·미완료)만 기본 표시 — 반대 모드·완료분은 접이식.
          선적 중 양하분이 조회에 나와 방해·중복되던 문제(사용자 제보) 해결.
          접이식이라 "있는 자료를 못 찾는" V7.53 이전 문제로는 돌아가지 않음. */}
      {!parsed.isStat && !aiAnswer && !localAnswer && chatMessages.length === 0 && (() => {
        // TallyOne 1.53: **완료분을 찾으면 한 줄 요약만 나왔다.**
        //   실측 2026-08-12 — 선적을 끝내고 `7722` 로 찾으니 「✓ 1개 일치」인데 카드가 안 열리고
        //   「▼ 다른 작업·완료분에 1건 — 보기」뿐이었고, 펴도 한 줄 요약이라 **위치도 이력도 안 보였다.**
        //   원인 둘 — ⓐ 「✓ 완료」 탭(workFilter='completed')에서는 `c._mode === workFilter` 가
        //   영원히 거짓이라 main 이 항상 비었다. ⓑ 완료분 큰 카드(V8.70)가 현재 작업 모드로만 한정돼,
        //   양하를 보다 선적 완료분을 찾으면 걸리지 않았다.
        //   → 완료 탭은 완료분이 본목록이고, 번호 조회로 완료분 한 건이 잡히면 모드와 무관하게 정식 카드로 편다.
        const doneTab = workFilter === 'completed';
        /* ★ 3.2-01 (김성일 메모 2026-09-03 «컨번호 중복적으로 문제» — NSDC 2608N 22:16 실측)
             «0320» 에 FFAU4440320(평택)과 SEGU2520320(부산·베이3 통과분)이 같이 잡혔고, 평택 것을 완료하자
             부산 것이 «유일 후보»가 되어 큰 [양하확인] 카드로 자동 승격 → 4초 뒤 부산 컨이 완료로 기록됐다
             (이 항차 평택 123대 중 12대가 타항 컨과 끝4자리가 겹친다). 완료 카드가 되는 것은 **작업분**
             (평택분·시프팅·초과)뿐이다. 통과분은 조회로만 — 아래 목록에 «통과 POD·자리»를 달아 보인다(V7.53 «찾아서 알려줘야» 유지). */
        const _isWork = (c) => canCompleteContainer(c, c._mode);   // utils 한 벌 — 통과분만 아니다(항구 빈칸·리스트 등재는 작업분)
        const mainAll = doneTab ? results.filter(c => c._comp)
                                : results.filter(c => !c._comp && c._mode === workFilter && _isWork(c));
        const others = doneTab ? results.filter(c => !c._comp)
                               : results.filter(c => c._comp || c._mode !== workFilter || !_isWork(c));
        const workHits = results.filter(c => c._mode === workFilter && _isWork(c));
        /* ★ 3.23 — **베이를 지정하고 작업 중이면 그 베이 것이 우선이다.** 검수사 2026-09-07 05:40
             «여기서 저라면 중복이 있더라도 우선권을 줍니다 베이를 지정해서 양하중입니다.
               그러면 리퍼 3290만 보였어야 합니다» ·
             «베이를 지정하지 않았더라면 중복이 많겠지만 베이를 지정한 상태라면 그베이껏이 우선이 되어야 합니다» ·
             «자동 가이드 문제가 아닙니다. 수동양하도 마찬가지 입니다. 항상 베이를 선택하고 양하 합니다».
           실측 ATPR 2640E 양하 — «3290» 이 FBIU5373290(14-08-82 · 리퍼) 과 SKHU8933290(06-04-86) 둘인데,
           검수사는 **B14 를 골라 놓고** 있었다. 그런데 화면은 «자리를 확인하고 고르십시오»를 띄우고
           «전체 번호를 치면 바로 확인 카드가 뜹니다» 라고 11자리를 요구했다 — 4자리로 끝나는 빠름이 사라진다.
           ⚠ 3.3-01 의 금지(둘 이상이면 큰 카드 없음)는 **그대로 둔다** — 그 사고(KSKM 7075: 하나를 완료하면
             남은 하나가 곧바로 큰 카드로 승격)는 «고른 베이 안에 둘»일 때 나는 것이라, 여기서 여는 문은
             **그 베이·단에 정확히 하나일 때**뿐이다. 베이를 안 골랐으면 종전대로 나란히 보인다. */
        const bayHits = workHits.filter(inManualTier);
        const bayPick = (!!parsed.digits && !doneTab && workHits.length > 1 && bayHits.length === 1) ? bayHits[0] : null;
        const dupL4 = !!parsed.digits && !doneTab && workHits.length > 1 && !bayPick;
        //  ★ 3.23 — 고른 베이에 하나면 그 하나로 큰 카드를 세운다(아래 판정 전부가 이 `main` 을 쓴다).
        const main = bayPick ? [bayPick] : mainAll;

        // V8.70: 완료된 컨도 번호 단일 매칭이면 큰 카드로 — 취소·위치수정 접근(완료 후 재검색 시 막다른 골목 제거).
        //   ※ 같은 번호가 양하·선적 양쪽에 완료로 있으면(중계) 종전대로 현재 모드 쪽을 편다.
        const doneAll = (main.length === 0 && parsed.digits) ? results.filter(c => c._comp) : [];
        const doneSolo = doneAll.length > 1 ? doneAll.filter(c => c._mode === workFilter) : doneAll;
        /* ★ 3.3-01 (검수사 2026-09-03 «중복 컨테이너 나올시 맞는거 선택시 다른컨이 화면에 남는건 처리 하셨나요?»)
             3.2-01 은 **통과화물**이 완료 카드가 되던 것을 막았다. 그런데 **작업분끼리** 끝4가 겹치면 같은 일이 남아 있었다 —
             실측 KSKM 2616N 양하 «7075» = FTAU2807075(3-02-04) · SEGU2477075(5-06-08) 둘 다 평택(ATPR 2640W 선적은 9쌍 18대).
             처음엔 «⚠ 2개 일치»로 두 장이 뜨지만 **하나를 완료하면 남은 하나가 곧바로 큰 [양하확인] 카드로 승격**됐다(조회는 «7075» 그대로).
             ⇒ 끝4 조회가 작업분 **둘 이상**을 가리키면(완료분 포함) **큰 카드를 세우지 않는다.** 자리를 붙여 나란히 보이고 고르게 한다.
             전체 컨번호를 치면 narrowByFullCn 이 한 대로 좁히므로 종전대로 큰 카드가 선다(자동 가이드 «⚠️ 끝자리 같은 컨 N대»와 같은 벌). */
        //  감사 지적(3.3-01) — 완료 탭에서도 끝4가 겹치면 자리가 있어야 [취소]·위치수정 대상을 고른다. 큰 카드는 원래 안 선다(main 2대).
        const dupDone = doneTab && !!parsed.digits && main.length > 1;
        //  ★ 3.23 — 베이로 좁혔으면 **가려낸 나머지를 접힌 목록에 넣는다.** 숨기면 «찾아서 알려줘야 한다»(V7.53)가 깨진다.
        const othersRest = bayPick ? [...workHits.filter(c => c !== bayPick), ...others]
                                   : (dupL4 ? others.filter(c => !workHits.includes(c))
                                            : ((doneSolo.length === 1) ? others.filter(c => c !== doneSolo[0]) : others));
        // TallyOne 1.53: 완료 탭에서는 접힌 쪽이 '아직 안 한 작업'이다 — 라벨이 반대로 읽히면 안 눌러 본다.
        const othersLabel = (n) => (doneTab ? `아직 안 한 작업에 ${n}건 — 보기` : `다른 작업·완료·통과분에 ${n}건 — 보기`);   // 3.2-01: 통과분도 여기
        return (
          <>
            {/* 3.3-01: 끝4가 겹치면 자리를 보고 고른다 — 한 번 누르면 완료되는 큰 카드는 안 세운다. */}
            {dupL4 && (
              <div className="text-xxs text-rose-300 font-bold bg-rose-950/40 border border-rose-800 rounded px-2 py-1.5 text-center">
                ⚠️ 끝자리 같은 컨 {workHits.length}대 — 자리를 확인하고 고르십시오
                <div className="text-2xs text-dim-300 font-normal mt-0.5">전체 번호를 치면 바로 확인 카드가 뜹니다</div>
              </div>
            )}
            {/* ★ 3.23: 고른 베이 것으로 좁혔으면 **왜 이 한 대인지**와 «다른 자리에도 있다»를 밝힌다.
                   숨기지 않는다 — 아래 접힌 목록에 그대로 있고, 잘못 짚었으면 거기서 고른다. */}
            {bayPick && (
              <div className="text-xxs text-emerald-300 font-bold bg-emerald-950/40 border border-emerald-800 rounded px-2 py-1.5 text-center">
                📍 지금 하는 자리({String(bayPick.bay).padStart(2, '0')}-{bayPick.row}-{bayPick.tier}) 것으로 골랐습니다
                <div className="text-2xs text-dim-300 font-normal mt-0.5">
                  끝자리 같은 컨이 {workHits.length}대 — 다른 {workHits.length - 1}대는 다른 자리입니다(아래 목록)
                </div>
              </div>
            )}
            {/* TallyOne 1.53: 싱글로 하려는데 트윈이 되면 한 줄로 알린다(막지 않는다). */}
            {!dupL4 && main.length === 1 && <TwinPossibleHint c={main[0]} allContainers={allContainers} voyage={voyage}/>}
            {!dupL4 && main.length === 1 && (
              <BigResultCard voyage={voyage} voyagePhotos={voyage?.photos || null} c={main[0]} allContainers={allContainers}
                voyageKey={voyageKey} inspector={inspector}
                onOpen={() => onOpenContainer?.(main[0])}
                /* 1.55-02: 번호 수정으로 다른 컨을 배정했으면 그 컨으로 재검색 — 카드가 갈아 끼워진다.
                   종전엔 트윈만 onReplace 를 받아, 싱글은 창고로 간 옛 컨 카드가 남고 [선적확인]이 그대로 눌렸다
                   (fromStorage 부활 → 한 칸 두 대 + 이중 완료, 독립 재검증 P0-1). */
                onReplace={(nc) => { if (nc?.cn) { setDraft(nc.cn); setQuery(nc.cn); } }}
                /* TallyOne 1.48: 싱글도 같다 — 작업 구역을 골랐으면 위치 지정에서 다시 묻지 않는다. */
                workGroup={manualCtx?.selectedGroup ?? null} workTier={manualCtx?.selectedTier ?? null} slotSource={allContainers} bayPairsIn={manualCtx?.bayPairs ?? null}
                onAfterComplete={() => { setDraft(''); setQuery(''); stopSpeak(); }}
              />
            )}
            {!dupL4 && main.length === 0 && doneSolo.length === 1 && (
              /* TallyOne 1.53: 완료분도 위치·지나온 자리·버튼이 다 있는 정식 카드로 편다(요약 한 줄 금지). */
              <BigResultCard voyage={voyage} voyagePhotos={voyage?.photos || null} c={doneSolo[0]} allContainers={allContainers}
                voyageKey={voyageKey} inspector={inspector}
                onOpen={() => onOpenContainer?.(doneSolo[0])}
                onReplace={(nc) => { if (nc?.cn) { setDraft(nc.cn); setQuery(nc.cn); } }}
                workGroup={manualCtx?.selectedGroup ?? null} workTier={manualCtx?.selectedTier ?? null}
                slotSource={allContainers} bayPairsIn={manualCtx?.bayPairs ?? null}
                onAfterComplete={() => { setDraft(''); setQuery(''); stopSpeak(); }}
              />
            )}
            {(dupL4 ? workHits : (main.length > 1 ? main.slice(0, 30) : [])).map(c => (
              <SmallResultCard key={`${c._mode}/${c.cn}`} c={c} onOpen={() => onOpenContainer?.(c)} showPos={dupL4 || dupDone || main.length > 1} />
            ))}
            {othersRest.length > 0 && results.length > 0 && (
              <div className="mt-1">
                <button onClick={() => setShowOthers(v => !v)}
                  className="w-full py-1.5 rounded bg-ink-800/60 border border-line text-xxs text-dim-300 font-bold">
                  {showOthers ? '▲ 접기' : `▼ ${othersLabel(othersRest.length)}`}
                </button>
                {/* 3.2-01: 완료 후보가 없으면(통과분만 잡힘) 펼쳐 둔다 — 스캔한 통과화물을 «없습니다»로 만들지 않는다 */}
                {(showOthers || (parsed.digits && main.length === 0 && doneSolo.length === 0)) && othersRest.slice(0, 20).map(c => (
                  <SmallResultCard key={`${c._mode}/${c.cn}`} c={c} onOpen={() => onOpenContainer?.(c)} />
                ))}
              </div>
            )}
          </>
        );
      })()}

      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} inspector={inspector}/>
      <WrongAnswerModal
        open={wrongOpen}
        onClose={() => setWrongOpen(false)}
        query={wrongPayload?.query || ''}
        answerType={wrongPayload?.answerType || 'unknown'}
        answerText={wrongPayload?.answerText || ''}
        parsed={wrongPayload?.parsed || null}
        voyageKey={voyageKey}
        voyageVsl={voyage?.info?.vsl || ''}
        inspector={inspector}
      />
    </>
  );
}
