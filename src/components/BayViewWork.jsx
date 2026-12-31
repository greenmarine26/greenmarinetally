// 3.48 «베이뷰 작업» — 양하·선적을 고른 뒤 여는 전면 덮개. 위 칸은 지금 «작업 시작» 탭(SearchPanel) 그대로, 아래 칸은 작업 중인 베이 한 장을 실시간으로. 선택 화면이 먼저 뜬다.
//   검수사 2026-09-15 «폰의 1/3은 양하와 선적 컨테이너 자료화면 이고 2/3는 작업중인 베이를 실시간으로 보여주는것이다» ·
//   «작업할 베이와 데크인지 홀드 인지 자동인지 수동인지 수동이면 싱글인지 트윈인지를 선택하면 바로 화면 전환» ·
//   «기존껄 바꾸는게 아니고 추가하는 기능입니다» · «선택화면을 먼저 보여줘야 하고 만약 사용자가 선택을 안한다면 자동모드로 터미널이 선택한 베이로».
//   ⚠ 판정은 전부 한 벌을 부른다 — 완료 지도·불일치 utils.bayViewOverlayOf · 따라가기 utils.bayViewFollowOf(수석 보드 craneBoardOf) ·
//     베이·단 게이트는 SearchPanel 것(bayView prop 으로 초기값만 넣고 보고만 받는다) · 그림은 BayPlan onlyBay(수석 보드와 같은 갈래) + FitBox.
//   ⚠ 인스턴스 하나 — VoyagePage 가 «작업 시작» 탭 자리에 이 덮개를 **대신** 그린다(SearchPanel 이 두 벌 돌지 않게).
//   2단 — 이 파일은 문패·틀이다. 속은 src/work/useBayView.js, 그림은 옛 문 src/old · 새 문 src/new. 자료 칸(SearchPanel)과 그림(BayPlan)은 늘 여기 같은 자리에 둔다.
import React from 'react';
import ViewCraneBar from './ViewCraneBar.jsx';
import SearchPanel from './SearchPanel.jsx';
import BayPlan from './BayPlan.jsx';
import { FitBox } from './FitBox.jsx';
import { useBayView } from '../work/useBayView.js';
import * as Old from '../old/index.js';
import * as New from '../new/index.js';
import { useWorkFace } from './faces.js';

export default function BayViewWork(props) {
  const workOn = useWorkFace();   // 새 작업 화면인가(설정 → 화면) — 고르기는 faces.js 한 곳
  const v = useBayView({ ...props, workOn });
  const viewBar = v.barOn ? <ViewCraneBar voyageKey={v.voyageKey} info={v.info} /> : null;
  const V = { ...v, viewBar };
  if (v.step === 'pick') {
    //  고르기 화면은 요소로 부른다(훅 없는 그림) — 덮개의 뿌리 div 가 고르기 ↔ 보기에서 종전처럼 그대로 이어진다.
    const Pick = Old.BayPickOld;
    return Pick ? Pick(V) : null;
  }
  const nu = v.w2On;
  const Head = nu ? New.BayHeadNew || Old.BayHeadOld : Old.BayHeadOld || New.BayHeadNew;
  const Under = Old.BayUnderOld;
  const Tools = nu ? New.BayToolsNew || Old.BayToolsOld : Old.BayToolsOld || New.BayToolsNew;
  const Empty = nu ? New.BayEmptyNew || Old.BayEmptyOld : Old.BayEmptyOld || New.BayEmptyNew;
  const lay = (nu ? New.layNew || Old.layOld : Old.layOld || New.layNew)(v);
  const {
    voyage, voyageKey, inspector, mode, xrayMap, xraySeals, shiftingMap, onOpenContainer, preGoneInfo, searchPanelProps, listPlace, mirGoto, info, keyInfo,
    workNew, live, setTitles, zoom, bayMode, isWide, overlay, gridBay, bright, gridContainers, onBayCellTap, gridWarn, boxRef, bottomRef, layoutPick,
    onHandleDown, onHandleMove, onHandleUp, resetRatio, w2On, barOn, bayViewProps, bmHatchOf,
  } = v;
  return (
    <div ref={boxRef} className="fixed inset-0 z-[45] bg-ink-950 text-ink-100 flex flex-col" data-bayview="view" data-bayview-wide={isWide ? '1' : '0'} data-work2={w2On ? '1' : undefined} style={{ height: '100dvh', paddingTop: 'env(safe-area-inset-top, 0px)', paddingBottom: 'env(safe-area-inset-bottom, 0px)', ...(barOn ? { '--view-bar': '32px' } : null) }}>{/* 4.87-10: 아이폰 위·아래 막대 */}
      {Head(V)}
      {viewBar}{/* 5.76: 관리자 «보기만» 줄 — 지금 화면·새 화면 같은 자리(머리줄 바로 아래) */}
      {!w2On && Under ? Under(V) : null}
      {/* 3.49: 폰은 위(자료)/아래(베이), 넓은 화면은 좌(자료)/우(베이) — 한 트리, 방향만 바뀐다 */}
      <div className={`min-h-0 flex-1 flex ${isWide ? 'flex-row' : 'flex-col'}`}>
      <div className="min-h-0 min-w-0 overflow-auto px-2 py-1.5" style={lay.top} data-bayview-top="1">
        <SearchPanel {...searchPanelProps} {...(workNew ? { mirGoto } : null)} voyage={voyage} voyageKey={voyageKey} inspector={inspector} mode={mode} onOpenContainer={onOpenContainer} bayView={bayViewProps} />
      </div>
      <div onPointerDown={onHandleDown} onPointerMove={onHandleMove} onPointerUp={onHandleUp} onPointerCancel={onHandleUp} onDoubleClick={resetRatio}
        style={lay.handle ? undefined : { display: 'none' }}
        className={`shrink-0 flex items-center justify-center bg-ink-800 touch-none select-none ${isWide ? 'w-3.5 border-x border-line cursor-col-resize' : 'h-3.5 border-y border-line cursor-row-resize'}`} title="끌어서 칸 크기 조절 · 두 번 누르면 1/3">
        <div className={isWide ? 'h-12 w-1 rounded bg-dim-500' : 'w-12 h-1 rounded bg-dim-500'} />
      </div>
      {/* 27.01.003: 옆으로는 굴리지 않는다 — 도구 줄 ＋ 단추의 누름 자리(index.css button::after)가 칸 밖으로 나가 칸이 15px 남짓 밀렸다. 확대한 그림은 FitBox 안에서 굴린다. */}
      <div ref={bottomRef} className="min-h-0 min-w-0 overflow-x-hidden overflow-y-auto p-1" style={lay.bottom} data-bayview-bottom="1">
        {Tools(V)}
        {gridBay != null ? (
          /* 3.49-01 검수사 «컴화면 좌우로 나뉘긴 했는데 베이 화면이 한눈에 안들어 옵니다. 베이가 통째로 들어 오게 하고 트윈일경우 두베이가 같이 보여야 합니다»
               — 원인은 FitBox 가 폭에만 맞춰(높이 상한 없음) 컴(넓은 칸)에서 2.5배까지 키워 밑이 잘린 것 하나다. 칸 바닥(bottomRef)까지의 높이에도 맞춘다(fill) — 그 장의 앞 20ft 베이·(40)뒤 20ft 베이가
               통째로 한눈에(트윈 = 두 베이 같이). 컴에서는 세로 쌓기와 가로 나란히 중 더 크게 그려지는 쪽(layoutPick)을 고른다. 폰은 세로. */
          <FitBox boost={zoom} fill boundsRef={bottomRef} keepKey={`${mode}|${bmHatchOf(gridBay)}|${layoutPick}`}>
            <BayPlan keyInfo={keyInfo} containers={gridContainers} compMap={overlay.compMap} xrayMap={xrayMap} xraySeals={xraySeals} restowMap={shiftingMap} mode={mode}
              preGoneInfo={preGoneInfo} onOpenContainer={bayMode ? onBayCellTap : onOpenContainer}
              shipImo={info.imo} shipName={info.vsl} voyageInfo={info} voyageKey={voyageKey} rfSkip={!!searchPanelProps.rfSkip}
              onlyBay={String(gridBay)} onlyLayout={isWide ? layoutPick : 'col'} compactZoom={0.5} titleOut onTitles={setTitles} brightTier={bright} warnCells={gridWarn} listPlace={(w2On ? bayMode && live.bay != null : bayMode) ? null : listPlace} />
          </FitBox>
        ) : (
          Empty(V)
        )}
      </div>
      </div>
    </div>
  );
}
