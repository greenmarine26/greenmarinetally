// 베이뷰 덮개 — 옛 그림(지금 화면): 고르기 화면·머리 띠·장 목록·불일치·도구 줄·빈 칸·칸 크기.
import React from 'react';
import { OwnerDoorChip } from '../components/OwnerOver.jsx';
import ChiefMirBar from '../components/ChiefMirBar.jsx';
import { craneGoesToView } from '../workChoice.js';
import { setEquipNumber } from '../utils.js';
import { adminCranePick } from '../adminCrane.js';   // 5.85-01
import { bayModeOkFor } from '../bayMode.js';
import ConflictText from '../components/ConflictText.jsx';
import { pad2, fmtT, hatchTitleOf } from '../work/useBayView.js';

export function BayPickOld({
  voyageKey, inspector, mode, onClose, info, ownerDoor, setEquip, equip, pages, fol, enter, last, pier, equipList, modeLabel, heldBy, assignEquip,
  viewBar,
}) {
    const cranes = fol.cranes || [];
    //  호기가 비었고 일하는 호기가 하나면 그 호기 자리로 따라간다 — fol 은 «recent»(앱 완료) 폴백이라 앱 완료 0건(항차 첫 작업)이면 비어 있어도 크레인 자리는 안다(감사 지적).
    const canFollow = fol.bay != null || (!equip && cranes.length === 1 && cranes[0].bay != null);
    //  ★ 3.49-02 검수사 «따라가기나 장비번호가 작업중인 베이를 누르면 자동으로 호기가 지정 되어야 하는데 호기 지정 메뉴가 나옵니다»
    //    — 호기(장비)가 비어 있으면 GuidedWorkPanel 이 «작업 장비(호기)를 선택하세요»(equipStep)를 먼저 띄웠다. 호기 단추(«N호기 · BAY …»)를 눌렀으면 그 호기가 곧 내 호기다 —
    //    헤더·작업 보고와 한 벌(localStorage + equipChanged)로 지정하고 들어간다. 따라가기도 호기가 비었는데 지금 일하는 호기가 하나뿐이면 그 호기로 지정한다(둘이면 위 단추로 고른다).
    const needEquip = !equip && cranes.length >= 2;   // 실적 0 이면 종전 안내(fol.why)대로 — 누를 호기 단추가 없다.
    return (
      <div className="fixed inset-0 z-[45] bg-ink-950 text-ink-100 overflow-auto" data-bayview="pick" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>{/* 4.87-10: 아이폰 아래 막대 — 윗막대는 붙박이 머리줄이 받는다 */}
        <div className="sticky top-0 z-10 flex items-center gap-2 px-3 py-2 bg-ink-900 border-b border-line" style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 0.5rem)' }}>{/* 4.87-10: 아이폰 윗막대(py-2 = 0.5rem 에 더한다) */}
          <button onClick={onClose} className="px-2 py-1 rounded-pill bg-ink-800 border border-line text-dim-200 text-xs font-bold" aria-label={ownerDoor ? '기존 방식으로' : undefined}>✕{ownerDoor ? <span className="hidden sm:inline"> 기존 방식으로</span> : ' 기존 방식으로'}</button>
          <span className="text-sm font-black text-violet-200">베이뷰 작업 · {modeLabel}</span>
          <span className="ml-auto text-xxs text-dim-400">{info.vsl || ''} {mode === 'loading' ? (info.voy_l || '') : (info.voy_d || '')}</span>
          <ChiefMirBar chip where="bayview-pick" />
          <OwnerDoorChip where="bayview-pick" />
        </div>
        {viewBar}
        <div className="p-3 space-y-3 max-w-lg mx-auto">
          <div className="bg-violet-950/60 border-2 border-violet-600 rounded-pill p-3 space-y-2">
            <div className="text-sm font-black text-violet-200">터미널 기준 지금 작업 중인 장</div>
            {cranes.length === 0 && <div className="text-xxs text-dim-300">{fol.why || '터미널 실적이 아직 없습니다'}</div>}
            {cranes.map((c) => (
              <button key={c.no} data-bv-held={heldBy(`${c.no}호기`) || undefined} disabled={!!heldBy(`${c.no}호기`)} onClick={() => { assignEquip(c.no); enter({ follow: false, bay: c.bay, tier: c.tier || 'deck', guide: true }); }}
                className={`w-full text-left rounded-pill px-3 py-2 border ${fol.no === c.no ? 'bg-violet-700 border-violet-300 text-white' : 'bg-ink-900 border-line text-dim-100'}`}>
                <div className="flex items-center justify-between"><span className="font-black text-base">{c.no}호기 · {hatchTitleOf(c.bay, pages)}</span><span className="text-xxs">{fmtT(c.at)}{c.mode && c.mode !== mode ? ` · ${c.mode === 'loading' ? '선적' : '양하'} 중` : ''}</span></div>
                <div className="text-xxs">{c.tier === 'hold' ? '🟠 홀드' : c.tier === 'deck' ? '🔵 데크' : '단 미상'}{craneGoesToView() ? ` · 볼 호기 · ${c.no}호기를 봅니다` : heldBy(`${c.no}호기`) ? ` · ${heldBy(`${c.no}호기`)} 작업 중 — 내 호기로 못 가집니다` : fol.no === c.no ? ' · 내 호기' : ` · 누르면 ${c.no}호기가 내 호기`} — 이 장으로(자동 가이드)</div>
              </button>
            ))}
            {!equip ? (
              <div className="bg-ink-900 border border-amber-700 rounded-pill p-2">
                <div className="text-xxs font-bold text-amber-300 mb-1">{craneGoesToView() ? '볼 호기를 고르세요' : '따라가려면 내 호기부터'} — {pier || '부두 미상'}</div>
                <div className="flex flex-wrap gap-1.5">
                  {equipList.map((n) => heldBy(n) ? (
                    <button key={n} type="button" disabled data-bv-held={heldBy(n)} className="px-3 py-1.5 rounded-pill bg-ink-900 border border-line text-dim-500 opacity-70 text-xs font-bold">{n} · {heldBy(n)} 작업 중</button>
                  ) : (
                    <button key={n} onClick={() => { if (craneGoesToView()) { assignEquip(parseInt(n, 10)); return; } if (adminCranePick(voyageKey, n)) return; setEquipNumber(n, { voyageKey, by: inspector }); setEquip(n); window.dispatchEvent(new CustomEvent('equipChanged', { detail: n })); }}
                      className="px-3 py-1.5 rounded-pill bg-ink-800 border border-line text-amber-200 text-xs font-bold">{n}</button>
                  ))}
                </div>
              </div>
            ) : null}
            <button onClick={() => { if (!equip && cranes.length === 1) assignEquip(cranes[0].no); enter({ follow: true }); }} disabled={!canFollow || needEquip}
              className="w-full py-2.5 rounded-pill bg-violet-600 disabled:bg-ink-800 disabled:text-dim-500 text-white font-black text-sm">
              ▶ {equip ? `내 호기(${equip}) 따라가기` : (cranes.length === 1 ? `${cranes[0].no}호기 따라가기` : '내 호기 따라가기')} — 자동
            </button>
            <div className="text-2xs text-dim-400">{needEquip ? (craneGoesToView() ? '위 호기 단추를 누르면 그 호기를 봅니다(등록되지 않습니다).' : '호기가 아직 없습니다 — 위 호기 단추를 누르면 그 호기가 내 호기가 됩니다(따라가기는 그 다음).') : (fol.bay == null && canFollow) ? (craneGoesToView() ? `${cranes[0].no}호기 자리를 봅니다(등록되지 않습니다).` : `${cranes[0].no}호기 자리로 따라갑니다 — 누르면 그 호기가 내 호기가 됩니다.`) : canFollow ? (fol.why || '터미널 실적이 옮겨 가면 화면도 따라갑니다(동방은 10분 안팎 늦을 수 있습니다).') : (fol.why || '따라갈 자리가 아직 없습니다 — 아래에서 손으로 고르세요.')}</div>
          </div>
          <div className="bg-ink-900 border border-line rounded-pill p-3 space-y-2">
            <div className="text-sm font-black text-amber-300">손으로 고르기 — 베이·단은 다음 화면 위 칸에서</div>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => enter({ follow: false, guide: true })} className={`py-3 rounded-pill font-black text-sm border ${last && !last.follow && last.guide ? 'bg-violet-700 border-violet-300 text-white' : 'bg-ink-800 border-line text-violet-200'}`}>🤖 자동 가이드</button>
              <button onClick={() => enter({ follow: false, guide: false, twin: false })} className={`py-3 rounded-pill font-black text-sm border ${last && !last.follow && !last.guide && !last.twin ? 'bg-amber-700 border-amber-300 text-white' : 'bg-ink-800 border-line text-amber-200'}`}>✋ 수동 · 싱글</button>
              <button onClick={() => enter({ follow: false, guide: false, twin: true })} className={`py-3 rounded-pill font-black text-sm border col-span-2 ${last && !last.follow && !last.guide && last.twin ? 'bg-blue-700 border-blue-300 text-white' : 'bg-ink-800 border-line text-blue-200'}`}>✋ 수동 · 트윈</button>
            </div>
            <div className="text-2xs text-dim-400">수동은 터미널보다 먼저 찍힙니다. 아래 칸 그림은 검수원 완료와 터미널 실적을 함께 칠하고, 둘이 다르면 빨간 테두리로 알립니다(자동으로 고치지 않습니다).</div>
          </div>
        </div>
      </div>
    );
}

export function BayHeadOld({
  mode, onClose, onOpenReport, setStep, follow, setPreset, live, setShowConf, bayMode, bmList, setBmList, fol, gridBay, bright, modeLabel, enterBayMode,
  releaseBayMode, moveBayMode, bmPrev, bmNext, bayLabel, nConf, nNoTerm, chip,
}) {
  return (
    (<div className="h-10 shrink-0 flex items-center gap-1.5 px-2 bg-ink-900 border-b border-line overflow-x-auto whitespace-nowrap">
        <button onClick={() => { if (bayMode) releaseBayMode(); setStep('pick'); }} className={chip('bg-ink-800 border border-line text-dim-200')} title="선택 화면으로">◀</button>
        <OwnerDoorChip where="bayview" />{/* 5.55: 이 줄은 옆으로 밀리는 줄이라 늘 보이는 앞쪽에 둔다 */}
        {!bayMode && <span className={chip(mode === 'loading' ? 'bg-sky-800 text-sky-100' : 'bg-rose-800 text-rose-100')}>{modeLabel}</span>}{/* 5.17: 베이모드 중에는 모드 칩을 접어 위 띠 폭을 장 옮기기 단추에 준다(5.30 — 선적도 베이모드, 🎯 칩 title 이 모드를 말한다) */}
        {bayMode ? <span className={chip('bg-fuchsia-700 text-white')} data-bayview-baymode="1" title={`베이모드(${modeLabel})`}>🎯</span> : follow ? <span className={chip('bg-violet-700 text-white')} data-bayview-follow="1">따라가기{fol.no ? ` ${fol.no}호기` : ''}</span>
          : <span className={chip(live.guide ? 'bg-violet-700 text-white' : 'bg-amber-700 text-white')}>{live.guide ? '자동' : (live.twin ? '수동·트윈' : '수동·싱글')}</span>}
        {bayMode ? (<>
          {/* 5.17: 베이모드 베이 옮기기 — [◀ 장] 앞 장 · 장 이름 눌러 목록 · [장 ▶] 뒷 장(남은 컨이 있는 장만) */}
          <button onClick={() => moveBayMode(bmPrev)} disabled={bmPrev == null} className={chip('bg-ink-800 border border-fuchsia-400 text-fuchsia-100 disabled:opacity-30')} data-bayview-bm-prev="1" title="앞 장(남은 컨이 있는 장)">◀ 장</button>
          <button onClick={() => setBmList((v) => !v)} className="mono font-black text-amber-300 text-sm underline decoration-dotted underline-offset-4" data-bayview-title="1" data-bayview-bm-list={bmList ? '1' : '0'} title="눌러서 옮길 장 고르기">{bayLabel} ▾</button>
          <button onClick={() => moveBayMode(bmNext)} disabled={bmNext == null} className={chip('bg-ink-800 border border-fuchsia-400 text-fuchsia-100 disabled:opacity-30')} data-bayview-bm-next="1" title="뒷 장(남은 컨이 있는 장)">장 ▶</button>
        </>) : <span className="mono font-black text-amber-300 text-sm" data-bayview-title="1">{bayLabel}</span>}
        <button onClick={() => setPreset((p) => ({ seq: ((p && p.seq) || 0) + 1, bay: undefined, tier: bright === 'deck' ? 'hold' : 'deck', guide: null, twin: null }))}
          className={chip(bright === 'hold' ? 'bg-amber-700 text-white' : 'bg-sky-700 text-white')} title="데크 ⇄ 홀드">{bright === 'hold' ? '🟠 홀드' : '🔵 데크'} ⇄</button>
        {bayModeOkFor(mode) && (bayMode
          ? <button onClick={releaseBayMode} className={chip('bg-red-700 border border-red-300 text-white')} data-bayview-baymode-off="1" title="베이모드 해제 — 원래 화면으로">🎯 해제</button>
          : <button onClick={enterBayMode} disabled={gridBay == null} className={chip('bg-fuchsia-800 border border-fuchsia-400 text-white disabled:opacity-40')} data-bayview-baymode-on="1" title={`이 베이를 확대·고정하고 컨을 누르면 작은 카드로 ${modeLabel}`}>🎯 베이모드</button>)}
        {(nConf > 0 || nNoTerm > 0) && (
          <button onClick={() => setShowConf((v) => !v)} className={chip(nConf > 0 ? 'bg-red-700 text-white' : 'bg-slate-600 text-white')} data-bayview-conf={String(nConf + nNoTerm)}>
            ⚠ {nConf > 0 ? `불일치 ${nConf}` : ''}{nConf > 0 && nNoTerm > 0 ? ' · ' : ''}{nNoTerm > 0 ? `터미널 미확인 ${nNoTerm}` : ''}
          </button>
        )}
        {/* 5.01-01: 미르 문 — 전체 화면 베이뷰는 아래 검색줄을 가린다. 오른쪽 무리(미르·작업 보고·✕)의 첫 칸이 오른쪽으로 민다 */}
        <span className="ml-auto" aria-hidden="true" />
        <ChiefMirBar chip where={bayMode ? 'bayview-baymode' : 'bayview'} />
        {onOpenReport && <button onClick={onOpenReport} className={`${chip('bg-emerald-700 border border-emerald-400 text-white')}`} data-bayview-report="1" title="작업 보고 — 베이뷰를 닫지 않고 보고 창을 엽니다">📤 보고</button>}
        <button onClick={onClose} className={chip('bg-ink-800 border border-line text-dim-200')}>✕</button>
      </div>)
  );
}

export function BayUnderOld({
  onOpenContainer, showConf, bayMode, bmList, pages, overlay, cnMap, modeLabel, moveBayMode, bmHatchOf, shownHatches, chip,
}) {
  return (
    <>
      {bayMode && bmList && (
        <div className="shrink-0 max-h-40 overflow-auto bg-ink-900 border-b border-fuchsia-800 px-2 py-2 flex flex-wrap gap-1.5" data-bayview-bm-strip="1">
          {shownHatches.length === 0 && <span className="text-xxs text-dim-300">남은 {modeLabel} 컨이 있는 장이 없습니다.</span>}
          {shownHatches.map((g) => {
            const cur = g.hatch === bmHatchOf(bayMode.bay);   // 5.21-01: 같은 그림(해치)이면 지금 장
            return (
              <button key={g.center} onClick={() => moveBayMode(g.center)} data-bayview-bm-bay={String(g.center)}
                className={chip(cur ? 'bg-fuchsia-700 border border-fuchsia-300 text-white' : 'bg-ink-800 border border-line text-ink-100')}>
                <span className="mono font-black">{hatchTitleOf(g.center, pages).replace(/^BAY /, '')}</span>
                <span className="ml-1 text-xxs opacity-80">{g.show.deck ? `데크 ${g.show.deck}` : ''}{g.show.deck && g.show.hold ? ' · ' : ''}{g.show.hold ? `홀드 ${g.show.hold}` : ''}{g.show.deck || g.show.hold ? ' 남음' : ''}{g.show.deckPlan + g.show.holdPlan ? `${g.show.deck || g.show.hold ? ' · ' : ''}시프팅 예정 ${g.show.deckPlan + g.show.holdPlan}` : ''}</span>
              </button>
            );
          })}
        </div>
      )}
      {showConf && (
        <div className="shrink-0 max-h-40 overflow-auto bg-red-950/60 border-b border-red-800 px-3 py-2 space-y-1 text-xxs" data-bayview-conflicts="1">
          <div className="font-black text-red-200">검수원 기록과 터미널 실적이 다릅니다 — 실물을 보고 정리하세요(앱이 자동으로 고치지 않습니다). 누르면 컨 상세.</div>
          {overlay.conflicts.map((c) => (
            <button key={`${c.type}|${c.cn}|${c.key}`} onClick={() => { const x = cnMap[c.cn] || cnMap[c.term]; if (x && onOpenContainer) onOpenContainer(x); }}
              className="block w-full text-left px-2 py-1 rounded bg-ink-900/70 border border-line">
              <ConflictText c={c} />
            </button>
          ))}
        </div>
      )}
    </>
  );
}

export function BayToolsOld({
  follow, live, zoom, setZoom, bayMode, overlay, fol, gridBay, bmPhone,
}) {
  return (
    (<div className="flex items-center gap-1.5 px-1 text-2xs text-dim-400">
          <span>{bayMode ? '🎯 베이모드 — 컨을 누르면 작은 카드' : follow ? (fol.why || `터미널 ${fmtT(fol.at)} 기준`) : (live.bay != null ? '위 칸에서 고른 장' : (gridBay != null ? '터미널 기준 지금 자리 — 위 칸에서 베이를 고르면 바뀝니다' : '위 칸에서 베이를 고르세요'))}</span>
          <span className="ml-auto">{bmPhone ? '' : `완료 = 앱 ∪ 터미널${overlay.termOnly ? ` (터미널만 ${overlay.termOnly})` : ''}`}</span>
          <button onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.15).toFixed(2)))} className="px-1.5 rounded bg-ink-800 border border-line text-dim-200">−</button>
          <span>{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.15).toFixed(2)))} className="px-1.5 rounded bg-ink-800 border border-line text-dim-200">+</button>
        </div>)
  );
}

export function BayEmptyOld({
  listPlace, setPreset, pages,
}) {
  return (
    <div className="text-xs text-dim-400 text-center py-6">아직 그릴 베이가 없습니다 — 위 칸에서 베이를 고르거나 ◀ 에서 따라가기를 켜세요.
            {/* 5.29-01: 리스트만 선적 — 선적 자료가 없어도 사전 장(빈 베이)은 고른다. 누르면 위 칸(SearchPanel)이 그 베이 묶음으로 간다(프리셋 한 벌). */}
            {listPlace && Array.isArray(pages) && pages.length > 0 && (
              <div className="mt-3 space-y-1.5" data-bayview-listonly-pages="1">
                <div className="text-xxs text-sky-300 font-bold">선적 자료(EDI)가 아직 없습니다 — 빈 베이를 골라 실은 칸 ＋ 에 넣으세요</div>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {pages.map((p) => { const b = p.even != null ? p.even : p.odd; return (
                    <button key={p.bayKey} onClick={() => setPreset((o) => ({ seq: ((o && o.seq) || 0) + 1, bay: b, tier: null, guide: null, twin: null }))} data-bayview-listonly-page={p.bayKey}
                      className="px-2.5 py-1.5 rounded-pill bg-ink-800 border border-sky-700 text-sky-100 text-xs font-black mono">{p.odd != null && p.even != null ? `(${pad2(p.even)})${pad2(p.odd)}` : pad2(b)}</button>
                  ); })}
                </div>
              </div>
            )}
          </div>
  );
}

//  칸 크기 — 위(자료) · 손잡이를 보일지 · 아래(그림)
export function layOld({
  ratio, bmPhone, bmTopMax,
}) {
  return {
    top: ((bmPhone ? { flex: '0 1 auto', maxHeight: bmTopMax } : { flex: `${ratio} 1 0px` })),
    handle: !(bmPhone),
    bottom: bmPhone ? { flex: '1 1 0px' } : { flex: `${1 - ratio} 1 0px` },
  };
}
