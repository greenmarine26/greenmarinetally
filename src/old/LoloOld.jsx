// LOLO(덱플랜 배) 탭의 옛 그림 — 훅·저장이 없다. 값은 문패(pages/voyageParts.jsx)가 속(voyage/useLoloTab.js)에서 받아 준다.
import React from 'react';
import { mirThreadAlive } from '../mir.js';
import { parseNaturalQuery } from '../nlSearch.js';
import { summonMirIfCalled } from '../faceDock.js';
import { Search as SearchIcon, X } from 'lucide-react';
import { isSentenceQuery } from '../utils.js';
import ContainerList from '../components/ContainerList.jsx';

export default function LoloOld({ voyageKey, mode, containers, compMap, xrayMap, xraySeals, inspector, onOpenContainer, onAsk, onOpenPlan, bowStern, vsl, pier, briefCtx, voyageInfo, filter, setFilter, search, setSearch, ask, setAsk, swapSaid, kb, setKb, listening, autoRead, setAutoRead, searchRef, toggleListen, filtered, searchFallback, dupSeals, stats, sizeStats, InlineAnswerCard }) {
  return (
    <div className="space-y-3">
      <div className="bg-cyan-950/40 border border-cyan-800/40 rounded-pill px-3 py-2 text-xs2 text-cyan-200">
        <b>LOLO 검수</b> — 베이 없이 리스트로 작업합니다. 컨테이너를 조회해 실체크·데미지·확인하면 누적분에 모입니다.
        <div className="mt-1 text-cyan-300/80">
          누적 {stats.done} / 전체 {stats.total}
          <span className="ml-2 text-cyan-400/70">(20′ {sizeStats['20']} · 40′ {sizeStats['40']} · 45′ {sizeStats['45']})</span>
        </div>
      </div>

      <div className="bg-ink-850 border border-line rounded-card p-2 flex items-center gap-1.5" data-vsearch="1">
        <div className="relative flex-1">
          <SearchIcon className="ico absolute left-2.5 top-1/2 -translate-y-1/2 text-dim-200"/>
          <input
            key={kb}
            ref={searchRef}
            type="text"
            value={search}
            inputMode={kb}
            onChange={e => {
              const v = e.target.value.toUpperCase();
              setSearch(v);
              // ★ 2.57: 고치면 다시 답한다(화법 규칙 5) — 새 입력이 보낸 질문과 다르면 옛 답 카드를 내린다(SearchPanel:1382 와 같은 정신)
              setAsk(a => (a && v !== a.q ? null : a));
            }}
            onKeyDown={e => {
              if (e.key === 'Enter' && (search.trim().length >= 2 || mirThreadAlive({ voyageKey, inspector })) && isSentenceQuery(search.trim())) {   // 2.55-01: 판정 한 벌 · 3.68: 대화 중 «응»
                e.preventDefault(); const q = search.trim(); setSearch(''); if (summonMirIfCalled(q, parseNaturalQuery(q), 'voyage-type')) return; setAsk({ q, stack: [], at: Date.now() });   // 4.89: 글로 «미르야» 도 미르 시트로   // 1.85-05 · 3.68: at = 접수 표
              }
            }}
            placeholder={kb === 'numeric' ? '🎤 / 4777 / 컨번호 — ⌨로 질문' : '자유 질문 — Enter로 전송'}
            autoComplete="off"
            className="w-full h-12 sm:h-11 bg-ink-900 border border-line rounded-pill pl-9 pr-9 text-base mono font-black text-amber-200 text-center tracking-wider focus:outline-none focus:bg-ink-800 focus:border-cyan-500"
          />
          {search && <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-dim-400"><X className="w-4 h-4"/></button>}
        </div>
        <button onClick={toggleListen} title="음성 입력"
          className={`w-11 h-11 sm:w-9 sm:h-9 rounded-pill flex items-center justify-center flex-none ${listening ? 'bg-red-500 text-white animate-pulse' : 'bg-amber-500 hover:bg-amber-400 text-ink-950'}`}>
          🎤
        </button>
        <button onClick={() => setAutoRead(v => !v)} title="조회 결과 자동 읽기"
          className={`w-11 h-11 sm:w-9 sm:h-9 rounded-pill flex items-center justify-center flex-none text-[15px] ${autoRead ? 'bg-ink-750 text-amber-300' : 'bg-ink-800 text-dim-400'}`}>
          {autoRead ? '🔊' : '🔇'}
        </button>
        <button onClick={() => { setKb(k => (k === 'numeric' ? 'text' : 'numeric')); setTimeout(() => searchRef.current?.focus(), 50); }}
          title={kb === 'numeric' ? '문자 키보드로 (질문 입력)' : '숫자판으로 (작업 조회)'}
          className={`w-11 h-11 sm:w-9 sm:h-9 rounded-pill flex items-center justify-center flex-none text-[15px] ${kb === 'text' ? 'bg-ink-750 text-amber-300' : 'bg-ink-800 text-dim-300'}`}>
          ⌨
        </button>
      </div>

      {ask && <InlineAnswerCard ask={ask} setAsk={setAsk} containers={containers} xrayMap={xrayMap} mode={mode} onFallback={onAsk} onOpenPlan={onOpenPlan} vsl={vsl} pier={pier} briefCtx={{ ...(briefCtx || {}), bowStern, swapSaid }} />}   {/* 3.21: 선수·선미 유도 재료 */}

      <div className="flex gap-1.5 flex-wrap text-xs2 sm:text-xxs">
        {[
          { k: 'all', t: `전체 ${stats.total}` },
          { k: 'undone', t: `미처리 ${stats.total - stats.done}` },
          { k: 'done', t: `누적(처리) ${stats.done}` },
        ].map(({ k, t }) => (
          <button key={k} onClick={() => setFilter(f => (f === k ? null : k))}
            className={`chip-v2 ${filter === k ? 'is-on is-cyan' : ''}`}>{t}</button>
        ))}
      </div>

      {searchFallback && (
        <div className="bg-amber-950/50 border border-amber-700/60 rounded-pill px-3 py-2 text-xs2 text-amber-200">
          ⚠ <b>갠트리(덱플랜) 지정에 없는 컨</b> — 이번 항차 전체에서 찾았습니다.
          배에는 실었는데 지정 자리에 없는 경우 = <b>상대 항구 선적 과실</b>입니다. 실물 위치를 기록해 두세요.
        </div>
      )}
      {/* ★ 2.57: 다 듣고 말한다(화법 규칙 1) — 문장을 치는 동안 전량 목록을 뿌리지 않는다. 숫자·컨번호 즉답과 칩·전송된 답(ask)은 그대로 */}
      {(filter || (search && !isSentenceQuery(search))) ? (
      <ContainerList
        list={filtered}
        compMap={compMap}
        xrayMap={xrayMap}
        xraySeals={xraySeals}
        mode={mode}
        voyageKey={voyageKey}
        inspector={inspector}
        onOpenContainer={onOpenContainer}
        dupSeals={dupSeals}
        voyageInfo={voyageInfo}
      />
      ) : (
        <div className="text-center text-sm2 sm:text-xs2 text-dim-300 py-8 bg-ink-900/40 border border-line rounded-card">
          위 칩을 누르거나 검색하면 그 컨테이너만 보입니다
        </div>
      )}
    </div>
  );
}
