// «돌아오기와 찾기» 새 배 화면의 그림(5.73) — [작업 이어서] → 찾기 칸 → 결과 → 칩 → «알릴 것» → [작업 보고][마감 점검] · «알릴 것» 판 · 아래 탭 다섯의 [더보기] 판.
//   저장·판정은 하지 않는다. 확인·취소는 검수 목록의 컨 줄(ContainerCard)이, 등록·미르 답은 부른 쪽(VoyagePage)이 지금 함수 그대로 한다.
import React, { useCallback, useState } from 'react';
import { Search as SearchIcon, X, Package as PackageIcon } from 'lucide-react';
import { ContainerCard } from '../components/ContainerList.jsx';
import { confirmTapLocked } from '../utils.js';
import CnText from '../components/CnText.jsx';
import { useBackHandler } from '../backHandler.js';

/** 판 하나 — 아래에서 올라와 화면을 덮는다. 뒤로가기는 판만 닫는다. */
export function Sheet({ title, onClose, children, name }) {
  const ref = React.useRef(onClose); ref.current = onClose;
  const back = useCallback(() => ref.current && ref.current(), []);
  useBackHandler(back, true);
  return (
    <div className="fixed inset-0 z-[40] bg-ink-950 overflow-y-auto overscroll-contain" data-find-sheet={name}>
      <div className="sticky top-0 z-10 flex items-center gap-2 px-3 py-2 bg-ink-900 border-b border-line" style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 0.5rem)' }}>
        <span className="text-sm2 font-black text-dim-100">{title}</span>
        <button type="button" onClick={onClose} data-find-sheet-close="1" className="ml-auto h-11 px-4 rounded-btn bg-ink-750 text-dim-100 text-sm2 font-bold">닫기</button>
      </div>
      <div className="max-w-3xl mx-auto px-3 py-3 pb-24">{children}</div>
    </div>
  );
}

//  연달아 누른 것만 막는다(0.8초 — utils.confirmTapLocked). 저장이나 물음 창이 끝나기를 기다리며 잠그지 않는다 — 물음이 뜬 채 화면을 떠나거나 통신이 끊기면 끝이 안 온다.
//    때를 적는 것은 [확인] 누름만 — 둘째 누름은 [확인 취소]로 바뀐 단추여도 버리고, 취소 뒤 바로 다시 확인은 된다. 카드가 다시 붙어도 남게 컨 번호마다 둔다.
const tapAt = new Map();
function tapOnce(cn, done, run, e) {
  if (confirmTapLocked(false, tapAt.get(cn))) return;
  if (!done) tapAt.set(cn, Date.now());
  run(e);
}
function Actions({ c, mode, done, onShow, complete, onDetail }) {
  const ko = mode === 'loading' ? '선적' : '양하';
  return (
    <div className="grid grid-cols-2 gap-2 mt-2" data-find-actions={c.cn}>
      <button type="button" onClick={(e) => tapOnce(c.cn, done, complete, e)} data-find-confirm={done ? 'cancel' : 'do'}
        className={`h-12 rounded-btn text-sm2 font-black ${done ? 'bg-ink-750 text-amber-200 border border-amber-600' : 'bg-act text-act-on'}`}>
        {done ? `${ko} 확인 취소` : `${ko} 확인`}
      </button>
      {onShow ? <button type="button" onClick={onShow} data-find-show="1" className="h-12 rounded-btn bg-ink-800 border border-line-strong text-sm2 font-bold text-dim-100">그림에서 보기</button>
        : <button type="button" onClick={onDetail} className="h-12 rounded-btn bg-ink-800 border border-line-strong text-sm2 font-bold text-dim-100">상세 열기</button>}
    </div>
  );
}

/** 오른쪽 상세 칸의 빈 안내 — 컴의 [찾기]에서 컨을 고르기 전. */
function DetailHint() {
  return (
    <div className="card-v2 bg-ink-900 p-5 text-center">
      <PackageIcon className="ico-l mx-auto text-dim-500 mb-2.5"/>
      <div className="text-sm2 font-bold text-dim-200 mb-1.5">컨테이너를 고르면 여기 열립니다</div>
      <div className="text-xs2 text-dim-300 leading-relaxed">
        선내 위치 · 실번호 · 규격 · 무게 · 리퍼 온도를 보고<br/>그 자리에서 고칠 수 있습니다.
      </div>
      <div className="text-xxs text-dim-500 mt-3 pt-3 border-t border-line">
        목록을 훑는 동안 <b className="text-dim-200">닫히지 않고 붙어 있습니다</b>
      </div>
    </div>
  );
}

export default function FindHome({
  mode, voyageKey, inspector, voyageInfo,
  start, onStart, onData = null,      // { kind, text } · onData — 자료 없는 배의 «자료를 기다립니다»를 누르면 업로드로(임원진은 null)
  cancelled = false,
  search, onSearch, onEnter, kb, onKb, listening, onMic,
  shape, hits, compMap, xrayMap, xraySeals, xSealOf, dupSeals,
  unknownBox, suspectLine, answer,    // 이미 만든 화면 조각
  onOpenContainer, onShowInBay, onOtherMode, onMany,
  chips, onChip,
  notice, onNotice, onNoticeMore,
  onReport, onClosing,
  detailPanel = null,
  middle = null,                      // 컴(1024px 이상)의 [찾기]에서만 — 가운데 칸(데이터 검증 · 자료 점검 · 현황 요약)
}) {
  const card = (c, big) => (
    <ContainerCard key={c.cn} c={c} comp={compMap[c.cn]} isXray={!!xrayMap[c.cn]} xraySeal={xraySeals?.[c.cn]} xSealCk={xSealOf(c.cn)}
      mode={mode} voyageKey={voyageKey} inspector={inspector} onOpenContainer={onOpenContainer} dupSeals={dupSeals} voyageInfo={voyageInfo}
      extraActions={big ? ({ complete, isDone }) => <Actions c={c} mode={mode} done={isDone} complete={complete} onShow={onShowInBay && c.bay ? () => onShowInBay(c) : null} onDetail={() => onOpenContainer(c)} /> : null} />
  );
  const other = mode === 'loading' ? '양하' : '선적';
  //  네 자리가 든 숫자 칸을 누르면 통째로 잡는다 — 다음 번호를 바로 치면 갈린다(네 자리 한도라 뒤에는 안 붙는다).
  const pickAll = (e) => {
    if (kb === 'numeric' && String(e.target.value).length >= 4) e.target.select();
  };
  const departFirst = !!(notice && notice.items && notice.items[0] && notice.items[0].key === 'depart');   // 나40: 줄은 마감 점검, 다른 알림은 «▾»
  return (
    <div className={middle ? 'flex gap-3 xl:gap-5 items-start' : detailPanel ? 'lg:flex lg:gap-5 lg:items-start' : ''} data-find-home={mode}>
      <div className={middle ? 'w-[330px] xl:w-[400px] shrink-0' : 'lg:flex-1 lg:min-w-0 pb-40'} data-find-left="1">
        {cancelled ? null : start.kind !== 'none' && (
          <button type="button" onClick={start.kind === 'wait' ? onData : onStart} disabled={start.kind === 'wait' && !onData} data-find-start={start.kind}
            className={`w-full h-14 mb-2 rounded-card text-base font-black break-keep px-3 ${start.kind === 'wait' ? 'bg-ink-800 text-dim-400 border border-line' : 'bg-gradient-to-r from-act-dn to-act-hi text-act-on'}`}>
            {start.text}
          </button>
        )}
        {!cancelled && (   /* 전량 캔슬 글은 위의 큰 상자 한 번 */
          <div className="flex items-center gap-2" data-find-bar="1">
            <div className="relative flex-1 min-w-0">
              <SearchIcon className="ico absolute left-3 top-1/2 -translate-y-1/2 text-dim-300"/>
              <input key={kb} type="text" value={search} inputMode={kb} maxLength={kb === 'numeric' ? 4 : undefined} autoFocus={kb === 'text'} autoComplete="off" data-find-input={kb}
                onClick={pickAll} onFocus={pickAll} onChange={(e) => onSearch(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onEnter(); } }}
                placeholder={kb === 'numeric' ? '끝 네 자리' : '번호·질문'}
                className="w-full h-14 bg-ink-900 border-2 border-amber-600/70 rounded-card pl-10 pr-[5.5rem] text-xl mono font-black text-amber-200 text-center tracking-wider focus:outline-none focus:border-amber-400"/>
              {search && <button type="button" onClick={() => onSearch('')} aria-label="지우기" className="absolute right-12 top-1/2 -translate-y-1/2 w-10 h-11 flex items-center justify-center text-dim-300"><X className="w-5 h-5"/></button>}
              <button type="button" onClick={onKb} data-find-kb="1" aria-pressed={kb === 'text'}
                className={`absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 rounded-btn text-xs2 font-black ${kb === 'text' ? 'bg-amber-600 text-white' : 'bg-ink-750 text-dim-200'}`}>{kb === 'text' ? '123' : '가나'}</button>
            </div>
            <button type="button" onClick={onMic} title="말로 찾기" data-find-mic="1"
              className={`w-14 h-14 rounded-card flex items-center justify-center text-xl flex-none ${listening ? 'bg-red-500 text-white animate-pulse' : 'bg-amber-500 text-ink-950'}`}>🎤</button>
          </div>
        )}

        {!cancelled && (
          <div className="mt-2 space-y-2" data-find-result={shape}>
            {suspectLine}
            {answer}
            {(shape === 'one' || shape === 'done') && card(hits[0], true)}
            {shape === 'many' && (
              <div className="space-y-1">
                {hits.slice(0, 2).map((c) => (
                  <button key={c.cn} type="button" onClick={() => onSearch(c.cn, true)} data-find-many={c.cn}
                    className="w-full h-12 px-3 rounded-btn bg-ink-850 border border-line flex items-center gap-2 text-left">
                    <span className="mono font-black text-dim-100 min-w-0 truncate"><CnText className="text-dim-100" cn={c.cn}/></span>
                    <span className="ml-auto text-xs2 text-dim-300 shrink-0">{compMap[c.cn] ? '완료' : (c.bay ? `${parseInt(c.bay, 10)}-${c.row}-${c.tier}` : '')}</span>
                  </button>
                ))}
                {hits.length > 2 && <button type="button" onClick={onMany} data-find-many-all="1" className="w-full h-11 rounded-btn border border-dashed border-line-strong text-sm2 font-bold text-dim-200">모두 {hits.length}대 — 목록 보기</button>}
              </div>
            )}
            {shape === 'none' && <div className="rounded-card border border-rose-600/70 bg-rose-950/40 px-3 py-2 text-base font-black text-rose-200" data-find-none="1">이 배에 없습니다</div>}
            {shape === 'other' && (
              <div className="rounded-card border border-amber-600/70 bg-amber-950/40 px-3 py-2" data-find-other="1">
                <div className="text-sm2 font-black text-amber-200">{other} 컨입니다.</div>
                <button type="button" onClick={onOtherMode} className="mt-2 w-full h-12 rounded-btn bg-amber-600 text-white text-sm2 font-black">{other === '양하' ? '양하로' : '선적으로'} 가서 보기</button>
              </div>
            )}
            {unknownBox}
          </div>
        )}

        {!cancelled && (
          <div className="mt-3 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${chips.length}, minmax(0, 1fr))` }} data-find-chips={chips.length}>
            {chips.map((c) => (
              <button key={c.k} type="button" onClick={() => onChip(c.k)} data-find-chip={c.k} className="h-[52px] rounded-btn bg-ink-850 border border-line flex flex-col items-center justify-center">
                <span className="text-2xs text-dim-300 leading-none">{c.t}</span>
                <span className={`text-base font-black leading-tight mono ${c.red ? 'text-rose-300' : 'text-dim-100'}`}>{c.n}</span>
              </button>
            ))}
          </div>
        )}

        {notice && notice.line && (
          <div className="mt-2 flex items-stretch gap-1.5">
            <button type="button" onClick={notice.canOpen ? onNotice : undefined} disabled={!notice.canOpen} data-find-notice={notice.tone}
              className={`flex-1 min-w-0 min-h-[44px] px-3 py-1.5 rounded-btn border text-left text-sm2 font-bold break-keep leading-snug ${notice.tone === 'red' ? 'bg-red-950/70 border-red-500 text-red-100 line-clamp-2' : notice.tone === 'warn' ? 'bg-ink-850 border-amber-500 text-dim-100 truncate' : 'bg-ink-850 border-line text-dim-100 truncate'}`}>
              {notice.line}{notice.canOpen && !departFirst ? ' ▾' : ''}
            </button>
            {departFirst && (notice.n > 1 || notice.refs.length > 0) && (
              <button type="button" onClick={onNoticeMore} data-find-notice-more="1" aria-label="다른 알림 보기" title="다른 알림 보기"
                className="w-11 min-h-[44px] shrink-0 rounded-btn border border-line-strong bg-ink-850 text-base font-black text-dim-100">▾</button>
            )}
          </div>
        )}

        <div className="mt-2 grid grid-cols-2 gap-2">
          <button type="button" onClick={onReport} data-find-report="1" className="h-11 pop-btn pop-green">📤 작업 보고</button>
          <button type="button" onClick={onClosing} data-find-closing="1" className="h-11 pop-btn pop-amber">🏁 마감 점검</button>
        </div>
      </div>
      {middle && <div className="flex-1 min-w-0" data-find-mid="1">{middle}</div>}
      {middle ? (
        //  머리띠 밑에 붙고, 상세가 길면 칸 안에서 내려간다 — 아래 붙박이 탭에 가리지 않게 높이를 줄인다(양하·선적 칸 자리까지 뺀 값).
        <div className="w-[300px] xl:w-[360px] shrink-0 sticky top-[calc(var(--hdr-h,52px)_+_var(--bc-h,0px)_+_8px)] [&>div>.card-v2]:max-h-[calc(100vh_-_var(--hdr-h,52px)_-_var(--bc-h,0px)_-_200px)]" data-find-side="1">{detailPanel || <DetailHint />}</div>
      ) : detailPanel && <div className="hidden lg:block lg:w-[340px] lg:shrink-0 lg:sticky lg:top-4">{detailPanel}</div>}
    </div>
  );
}

/** 아래 탭 다섯 — 화면 아래 붙박이. */
export function FindTabs({ items }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 bg-ink-900 border-t border-line-strong" role="tablist" aria-label="항차 메뉴" data-find-tabs="1" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
      <div className="max-w-3xl mx-auto grid grid-cols-5">
        {items.map((t) => (
          <button key={t.k} type="button" role="tab" aria-selected={t.on} onClick={t.onClick} data-find-tab={t.k}
            className={`h-14 flex flex-col items-center justify-center gap-0.5 ${t.on ? 'text-act font-black' : 'text-dim-200 font-bold'}`}>
            <span aria-hidden="true" className="text-lg leading-none">{t.e}</span><span className="text-2xs leading-none">{t.t}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
