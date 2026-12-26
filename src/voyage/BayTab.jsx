// 베이 탭의 틀(옛·새 항차 화면이 함께 씀) — 맞교환 되돌리기 줄과 베이 그림. pin = 새 화면(위 독이 없어 도구줄·되돌리기 줄을 머리띠 밑에 붙인다).
import React from 'react';
import BayPlan from '../components/BayPlan.jsx';
import useIsWide from '../useIsWide.js';
import { Package as PackageIcon } from 'lucide-react';
import { detailOf } from './VoyageWindows.jsx';

export default function BayTab({ v, pin }) {
  const { voyage, mode, tab, setShowPrintHub, setDetailC, pendingMove, setPendingMove, pendingSwap, setPendingSwap, lastSwapFix, setLastSwapFix, isWide, detailPanelHere, _sideCanc, xrayMap, compMap, shiftingMap, handleSwapTarget, keyInfo, preGoneInfo, bayDrawContainers, listPlace, isLoloShip, rfSkipShip, undoSwapFix, commitMove } = v;
  //  컴의 새 화면 — 왼쪽 그림 · 오른쪽 상세 칸, 1280 이상은 그림 두 줄. 칸은 그림 뒤에 더해 붙인다(그림이 다시 태어나지 않게 · 폰과 지금 화면은 그대로).
  const col = pin && isWide;
  const isXl = useIsWide('(min-width: 1280px)');
  return (
    <>
      {!_sideCanc && tab === 'bay' && (() => {
        // M4.9e 3단계: 자리 뺏긴 컨테이너 검출 (사용자 요청)
        //   컨 X가 actual 위치(11/11/11)로 이동 → 거기 원래 계획된 컨 Y는 자리 뺏김
        //   Y는 actual 없고, Y의 계획 위치를 다른 컨이 actual로 점유
        /* ⛔ 2.94-07: displaced 계산 제거 — 화면이 안 쓴다(위 사이드바와 함께 내렸다). */

        return (
          <div className={col ? 'space-y-2 relative pr-[372px] min-h-[calc(100vh_-_var(--hdr-h,52px)_-_var(--bc-h,0px)_-_96px)]' : 'space-y-2'} style={pin ? { '--dock-h': lastSwapFix ? '76px' : '0px' } : undefined} data-bay-cols={col ? '1' : undefined}>{/* 5.73 — 새 화면에는 위 독이 없다. 그림 도구줄을 머리띠 밑(맞교환 줄이 있으면 그 밑)에 붙인다. */}
            {/* V9.57: BayDictStatusWidget 제거 — bayNum 결함으로 오표시, 기능은 자료 탭 BayDictVerifyWidget으로 이관(팀I) */}
            {/* ⛔ 2.94-07: 「계획 자리를 내준 컨」 사이드바 제거 (검수사 확정 2026-08-31)
                원문 — *"야적장 표기도 필요 없는거고 20대든 18대든 목록이 필요 없는것입니다"*
                아직 안 실은 컨은 **전부** 야적장에 있다. 이름표를 내준 것만 따로 세워 두면
                정상 상태가 사고처럼 보이고, 「선적 대기 N대」와 같은 것을 두 번 센다.
                2.94-05 부터 밀려난 컨은 «뺏은 컨이 비우는 자리»를 자동으로 받으므로
                검수원이 손댈 일도 없다 — 자리가 정말 없는 컨은 아래 🅿 배치가 맡는다. */}
            {/* ── TallyOne 2.94-01: **검수앱 베이 탭에서 창고 박스를 내린다.** (검수사 지적 2026-08-31) ──
                원문 — *"창고개념은 검수앱은 사용안합니다. 대쉬보드에서 수석이 사용합니다."*
                실측 — 같은 18대가 「이름표가 내려온 컨 20대」와 「창고 18대」 **두 박스에 겹쳐** 떴다.
                (2.94-07 에서 그 사이드바도 내렸다 — 밀려난 컨은 자동으로 자리를 받으므로 목록이 필요 없다.)
                ⚠ 수석 대시보드(BayGridEditor·ChiefBayEdit)의 창고 탭은 그대로 둔다 — 거기서는 쓰는 개념이다.
                아래 블록은 `false &&` 로 재우지 않고 통째로 지운다 — 죽은 화면을 남기지 않는다. */}
            {/* TallyOne 2.89: 맞교환 직후 되돌리기 — 되돌릴 창을 화면에 보인다(§2-0-B) */}
            {/* 5.73 나102 — 새 화면에서는 머리띠(+공지 띠) 바로 밑 붙박이. 아래로 내려 본 자리에서 맞교환해도 [되돌리기]가 보인다. 지금 화면은 그대로. */}
            {lastSwapFix && (
              <div className={`bg-violet-700 text-white rounded-pill p-3 flex items-center gap-3 mb-2 border-2 border-violet-300${pin ? ' sticky top-[calc(var(--hdr-h,52px)_+_var(--bc-h,0px))] z-30 shadow-lg' : ''}`} data-swap-undo={pin ? '1' : undefined}
                ref={pin ? (e) => { if (e) e.parentElement.style.setProperty('--dock-h', `${e.offsetHeight}px`); } : undefined}>{/* 좁은 폰은 줄이 더 높다 — 도구줄을 잰 높이 밑에 */}
                <span className="text-xl">⇄</span>
                <div className="flex-1 text-xs font-bold leading-tight">
                  <span className="mono">{lastSwapFix.a}</span> ⇄ <span className="mono">{lastSwapFix.b}</span> 맞교환했습니다 — 양하·선적 기록에 함께 적용됩니다.
                </div>
                <button onClick={undoSwapFix}
                  className="px-3 py-2 bg-ink-900 text-violet-200 rounded text-xs font-black">되돌리기</button>
                <button onClick={() => setLastSwapFix(null)} className="px-2 py-1 text-violet-200 text-xs font-black">✕</button>
              </div>
            )}
            <BayPlan keyInfo={keyInfo}
              containers={bayDrawContainers} compMap={compMap} xrayMap={xrayMap} restowMap={shiftingMap} mode={mode}
              preGoneInfo={preGoneInfo}
              onOpenContainer={(c) => { if (pendingSwap) { handleSwapTarget(c); return; } setDetailC(c); }}   // 2.89: 맞교환 상대 고르기 가로채기(SlotPicker 경유 포함)
              shipImo={voyage?.info?.imo}
              shipName={voyage?.info?.vsl}
              voyageInfo={voyage?.info} rfSkip={rfSkipShip}
              onOpenPrint={() => setShowPrintHub(true)}   /* 4.00: 도구줄 «출력» = 독의 「출력」과 같은 출력 센터 */
              pendingSwap={pendingSwap}
              onCancelSwap={() => setPendingSwap(null)}
              pendingMove={pendingMove}
              listPlace={mode === 'loading' && !isLoloShip ? listPlace : null}   /* 5.29-01: 리스트만 선적 — 사전 빈 칸 ＋ */
              onCancelMove={() => setPendingMove(null)}
              onCommitMove={commitMove}
              wideGrid={pin && isXl}
              /* 2.94-01: 「선택 → 보관함으로」 제거 — 검수앱이 창고를 만드는 마지막 경로였다.
                 검수사 확정 «창고개념은 검수앱은 사용안합니다. 대쉬보드에서 수석이 사용합니다.»
                 선택 모드는 보관함 보내기 하나만 하던 기능이라 함께 내린다.
                 수석 대시보드(ChiefBayEdit)의 창고 경로는 그대로 살아 있다. */
            />
            {col && (
              <aside className="absolute top-0 right-0 bottom-0 w-[360px] !mt-0" data-bay-side="1">
                <div className="sticky top-[calc(var(--hdr-h,52px)_+_var(--bc-h,0px)_+_8px)] [&>div>.card-v2]:max-h-[calc(100vh_-_var(--hdr-h,52px)_-_var(--bc-h,0px)_-_160px)]">
                  {detailPanelHere ? detailOf(v)('panel') : (
                    <div className="card-v2 bg-ink-900 p-5 text-center">
                      <PackageIcon className="ico-l mx-auto text-dim-500 mb-2.5"/>
                      <div className="text-sm2 font-bold text-dim-200 mb-1.5">컨테이너를 고르면 여기 열립니다</div>
                      <div className="text-xs2 text-dim-300 leading-relaxed">선내 위치 · 실번호 · 규격 · 무게 · 리퍼 온도를 보고<br/>그 자리에서 고칠 수 있습니다.</div>
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        );
      })()}
    </>
  );
}
