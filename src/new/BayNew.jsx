// 베이뷰 덮개 — 새 그림(새 작업 화면): 머리줄·도구 줄·빈 칸·칸 크기.
import React from 'react';
import { canWorkNow } from '../workChoice.js';
import Work2Head from '../work2/Work2Head.jsx';
import { pad2, fmtT } from '../work/useBayView.js';

export function BayHeadNew({
  onClose, onOpenReport, info, titles, viewEq, equip, gridBay, bright, modeLabel, nConf, setW2Sheet, curShow, titleOf, pressTier,
  manualOn, live, setPreset,
}) {
  //  2단 — 새 수동: 장 이름을 누르면 장 판 대신 위 칸의 «베이 고르기» 로 돌아간다(새 수동에는 판이 없다). 고른 장이 없으면 «베이 고르기».
  const unpick = () => setPreset((p) => ({ seq: ((p && p.seq) || 0) + 1, bay: null, tier: null, guide: null, twin: null }));
  //  5.85-02: 장을 안 골랐으면 «-»(null). 수는 curShow(remainCount.bayShowOf) — 선적 시프팅은 «예정» 으로 따로.
  const picked = gridBay != null && !(manualOn && live.bay == null);
  const tierOf = (t) => (picked ? { n: curShow ? curShow[t] : 0, planned: curShow ? curShow[`${t}Plan`] : 0, worked: curShow ? curShow[`${t}Work`] : 0 } : null);
  return (
    (<Work2Head ship={info.vsl || ''} modeKo={modeLabel} equip={equip} viewOnly={!canWorkNow()} viewing={!!viewEq} manual={!!manualOn}
          bayText={picked ? (titles.length ? titles.join(' · ').replace(/BAY /g, '') : titleOf(gridBay)) : '베이 고르기'}
          deck={tierOf('deck')} hold={tierOf('hold')} tier={bright} confN={nConf}
          onBack={onClose} onBay={manualOn ? unpick : () => setW2Sheet({ name: 'bay', arg: null })} onDeck={() => pressTier('deck')} onHold={() => pressTier('hold')} onReport={onOpenReport} />)
  );
}

//  그림 칸에 그림이 없을 때 그 칸 안에서 고를 수 있는 것 — 'hatch'(장 고르기 판) · 'page'(리스트만 선적의 빈 베이 단추) · ''(고르는 자리는 왼쪽 칸). 빈 칸과 도구 줄의 글이 함께 읽는다.
function pickBelowOf({ isWide, manualOn, bayViewProps, listPlace, pages }) {
  const bay = isWide && !manualOn ? bayViewProps?.work2?.bay : null;
  if (bay && bay.hatches.length > 0) return 'hatch';
  return listPlace && Array.isArray(pages) && pages.length > 0 ? 'page' : '';
}

export function BayToolsNew({
  follow, live, zoom, setZoom, bayMode, isWide, overlay, fol, gridBay, bmPhone, manualOn, bayViewProps, listPlace, pages,
}) {
  const below = gridBay == null ? pickBelowOf({ isWide, manualOn, bayViewProps, listPlace, pages }) : '';
  return (
    (isWide) && (
        <div className="flex items-center gap-1.5 px-1 text-2xs text-dim-400">
          <span>{bayMode ? '🎯 베이모드 — 컨을 누르면 작은 카드' : follow ? (fol.why || `터미널 ${fmtT(fol.at)} 기준`) : (live.bay != null ? '고른 장' : (gridBay != null ? '터미널 기준 지금 자리 — 왼쪽에서 베이를 고르면 바뀝니다' : below === 'hatch' ? '아래에서 장을 고르세요' : below === 'page' ? '아래에서 베이를 고르세요' : '왼쪽에서 베이를 고르세요'))}</span>
          <span className="ml-auto">{bmPhone ? '' : `완료 = 앱 ∪ 터미널${overlay.termOnly ? ` (터미널만 ${overlay.termOnly})` : ''}`}</span>
          <button onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.15).toFixed(2)))} className="px-1.5 rounded bg-ink-800 border border-line text-dim-200">−</button>
          <span>{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.15).toFixed(2)))} className="px-1.5 rounded bg-ink-800 border border-line text-dim-200">+</button>
        </div>
        )
  );
}

export function BayEmptyNew({
  listPlace, setPreset, pages, isWide, manualOn, bayViewProps,
}) {
  //  2단 컴 — 장을 고르기 전에는 넓은 오른쪽 칸에 장 고르기를 크게(장 판과 같은 재료·같은 함수). 새 수동은 왼쪽에 베이 고르기가 있다.
  const below = pickBelowOf({ isWide, manualOn, bayViewProps, listPlace, pages });
  if (below === 'hatch') {
    const bay = bayViewProps.work2.bay;
    return (
      <div className="p-4 space-y-3" data-w2-hatchpick="1">
        <div className="text-base font-black text-dim-100">장을 고르십시오</div>
        <div className="grid grid-cols-3 gap-3">
          {bay.hatches.map((g) => (
            <button key={g.center} type="button" onClick={() => bay.go(g.center)} data-w2-hatch={g.center}
              className="min-h-[96px] rounded-xl border-2 border-line bg-ink-900 hover:bg-ink-800 text-dim-100">
              <div className="mono text-2xl font-black">{bay.titleOf(g.center)}</div>
              <div className="text-base font-bold"><span className="text-sky-300">데크 {g.show.deck}</span> · <span className="text-amber-300">홀드 {g.show.hold}</span> 남음</div>
              {g.show.deckPlan + g.show.holdPlan > 0 ? <div className="text-sm font-bold text-dim-300">시프팅 예정 {g.show.deckPlan + g.show.holdPlan}</div> : null}
            </button>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="text-xs text-dim-400 text-center py-6">아직 그릴 베이가 없습니다 — 베이를 고르면 여기에 그림이 뜹니다.
            {/* 5.29-01: 리스트만 선적 — 선적 자료가 없어도 사전 장(빈 베이)은 고른다. 누르면 위 칸(SearchPanel)이 그 베이 묶음으로 간다(프리셋 한 벌). */}
            {below === 'page' && (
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

//  칸 크기 — 위(자료) · 손잡이를 보일지 · 아래(그림). 새 화면은 손잡이가 없다(옛 화면이 저장한 비율 gm_bayview_ratio 는 읽기만 하고 건드리지 않는다).
export function layNew({
  ratio, isWide, manualOn,
}) {
  if (isWide) return { top: manualOn ? { flex: '0 0 440px' } : { flex: '0 0 440px', padding: 0 }, handle: false, bottom: { flex: '1 1 0px' } };   // 컴 — 왼쪽 440px 못박음, 나머지가 그림
  if (manualOn) return { top: { flex: `${ratio} 1 0px` }, handle: true, bottom: { flex: `${1 - ratio} 1 0px` } };   // 새 수동(폰) — 지금 수동과 같은 비율·스크롤
  return { top: { flex: '0 0 324px', overflow: 'hidden', padding: 0 }, handle: false, bottom: { flex: '1 1 0px' } };
}
