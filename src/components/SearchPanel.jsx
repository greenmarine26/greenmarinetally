// 검색 패널 (M2.0)
// - 싱글: AI 자유 질문 + 키워드 + 음성
// - 트윈: 자동 짝꿍 + 양쪽 동시 완료
// - 결과 카드: 실번호 거대 + 완료 버튼
// - Gemini API: 자연어 자유 질의
//   2단 — 이 파일은 문패·틀이다. 속은 src/work/useSearchPane.js, 그림은 옛 문 src/old · 새 문 src/new, 딸린 조회창의 문패는 ./searchParts.jsx(그림에는 여기서 넘긴다).
import React from 'react';
import ExtraContainerModal from './ExtraContainerModal.jsx';
import GuidedWorkPanel from './GuidedWorkPanel.jsx';
import { useSearchPane } from '../work/useSearchPane.js';
import { SingleSearch, TwinSearch, ManualTwinLoad } from './searchParts.jsx';
import * as Old from '../old/index.js';
import * as New from '../new/index.js';

export default function SearchPanel(props) {
  const s = useSearchPane(props);
  const Top = s.nu ? New.SearchTopNew || Old.SearchTopOld : Old.SearchTopOld || New.SearchTopNew;
  const Manual = s.nu ? New.ManualNew || Old.ManualOld : Old.ManualOld || New.ManualNew;
  const {
    onOpenPlan, voyage, voyageKey, inspector, onOpenContainer, isLoloShip, onPlaceUnassigned, bayView, mirGoto, onListPlaceBay, guideMode, setGuideMode,
    workFilter, extraModalOpen, setExtraModalOpen, allContainers, manualBay, setManualBay, manualTier, setManualTier, listOnlyN, manualGroups,
    _suppressBay, _presetApplied, _hatchFollow, w2Pane, saveExtra,
  } = s;
  return (
    <div className="space-y-3">
      <Top key="top" {...s} SingleSearch={SingleSearch}/>
      {guideMode && workFilter !== 'completed' && !isLoloShip ? (
        <GuidedWorkPanel key="guide"
          slotGroups={manualGroups}
          listOnlyN={listOnlyN} onListPlaceBay={onListPlaceBay}   /* 5.29-01: 리스트만 선적 — 빈 베이 칩·안내 카드 */
          workCtx={{ bay: manualBay, tier: manualTier, setBay: setManualBay, setTier: setManualTier, presetSeq: _presetApplied }}   // 3.48: presetSeq — 베이뷰 프리셋으로 온 그룹 변경인지 GuidedWorkPanel 이 가린다
          onPlaceUnassigned={onPlaceUnassigned}
          w2={w2Pane ? bayView.work2 : null}
          w2Extra={w2Pane && New.work2Extra ? New.work2Extra({ ...s, SingleSearch }) : null}
          onOpenPlan={onOpenPlan}
          voyage={voyage} voyageKey={voyageKey} inspector={inspector}
          allContainers={allContainers} workFilter={workFilter}
          onSwitchManual={() => setGuideMode(false)}
          onOpenContainer={onOpenContainer}
          compact={!!(bayView && bayView.compact)} suppressBayActivity={_suppressBay} hatchAuto={_hatchFollow}
          mirGoto={mirGoto}   /* 4.40: 미르 [이동] */
          orderMemo={bayView ? bayView.order || null : null}   /* 5.73 [작업 이어서] 순서 고른 것 */
          bayPick={bayView ? bayView.bayPick : null} onBayPickCns={bayView ? bayView.onCardCns : null} bayMini={!!(bayView && bayView.mini)} onBayModeBays={bayView && bayView.onBays ? bayView.onBays : null}   /* 4.80: 베이모드 — 베이 그림에서 고른 컨을 카드로 · 지금 카드의 컨을 베이뷰에 */
          hatchOf={bayView ? bayView.hatchOf || null : null} onBayDone={bayView && bayView.onDone ? bayView.onDone : null}   /* 5.85-02: 남은 수를 그림 해치로 · 머리줄 «끝/없음» */
        />
      ) : <Manual key="manual" {...s} SingleSearch={SingleSearch} TwinSearch={TwinSearch} ManualTwinLoad={ManualTwinLoad}/>}
      <ExtraContainerModal key="extra"
        open={extraModalOpen}
        mode="discharge"
        voyage={voyage}   /* 5.64: 키자리(자료에 없는 20피트 빈 컨)는 저장하지 않는다 */
        onClose={() => setExtraModalOpen(false)}
        onSave={saveExtra}
      />
    </div>
  );
}
