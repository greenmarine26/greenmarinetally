// 항차 화면의 문패 — 속(useVoyage)을 부르고 옛·새 그림을 고른다. 내보내는 이름 VoyagePage·ListTab·OneDropBox.
import React from 'react';
import ShipIntroCard from '../components/ShipIntroCard.jsx';
import CraneAskHost from '../components/CraneAskHost.jsx';
import { useDataTab, useOneDrop } from '../data-tab/useDataTab.js';
import { DataOld, OneDropOld } from '../old/index.js';
import { DataNew, OneDropNew } from '../new/index.js';
import ScrollTopButton from '../components/ScrollTopButton.jsx';
import { VoyageNew, VoyageBodyNew, VoyageEndNew } from '../new/index.js';
import { VoyageOld, VoyageBodyOld } from '../old/index.js';
import useVoyage from '../voyage/useVoyage.js';
import { useFindFace, useWorkFace } from '../components/faces.js';
import VoyageWindows, { PlanOverlay, VoyageModals, VoyageClosing } from '../voyage/VoyageWindows.jsx';
import voyageBoxes from '../voyage/VoyageBoxes.jsx';
import { noticeOf } from '../voyage/voyageCore.js';
import WorkArea from '../voyage/WorkArea.jsx';
import BayTab from '../voyage/BayTab.jsx';
import PortMisCard from '../voyage/PortMisCard.jsx';
import { VoyageNu, voyageParts } from './voyageParts.jsx';

//  옛·새 항차 그림 고르기 — 훅 없는 그림 함수를 그대로 불러, 화면을 바꿔도 같은 자리의 업로드·목록 상태가 남는다. 한쪽 문이 비면 남은 그림.
function VoyageFace({ findUi, at, ...p }) {
  const Top = findUi ? (VoyageNew || VoyageOld) : (VoyageOld || VoyageNew);
  const Body = findUi ? (VoyageBodyNew || VoyageBodyOld) : (VoyageBodyOld || VoyageBodyNew);
  return (at === 'body' ? Body : Top)(p);
}

export default function VoyagePage(props) {
  const v = useVoyage({ ...props, findOn: useFindFace(), workOn: useWorkFace() });
  if (!v) {
    return <div className="max-w-3xl mx-auto px-3 py-10 text-center">
        <div className="text-dim-300">항차를 찾을 수 없습니다</div>
        <button onClick={props.onGoHome} className="mt-4 px-4 py-2 bg-ink-800 rounded text-sm">홈으로</button>
      </div>;
  }
  if (props.mirPlan) return <PlanOverlay v={v} Self={VoyagePage} />;   // 2.87: 홈에서 물었으면 플랜만
  const { findUi, wideFind, tab, voyage, voyageKey, inspector, portMisData, isWide } = v;
  const moreCols = findUi && isWide && tab === 'more';   // 컴의 새 «더보기» — 배 정보 칸은 그림의 오른쪽 열에 선다
  const boxes = voyageBoxes(v);
  const note = findUi ? noticeOf(v, boxes.departInfo) : { notice: null, findValid: null };   // 출항 임박(departInfo)은 상자가 채운다 — 상자 다음에 셈
  return (
    <VoyageNu.Provider value={findUi}>
    <div className={`${wideFind || (findUi && isWide && tab === 'bay') ? 'max-w-[1600px]' : 'max-w-6xl'} mx-auto px-3 py-2`}>
      <VoyageFace key="top" at="top" findUi={findUi} v={v} boxes={boxes} note={note} />
      <VoyageWindows key="win" v={v} Self={VoyagePage} />
      <WorkArea key="work" v={v} />
      <BayTab key="bay" v={v} pin={findUi} />
      <VoyageFace key="body" at="body" findUi={findUi} v={v} boxes={boxes} note={note} DataTab={DataTab} {...voyageParts} />
      <VoyageModals key="low" v={v} />
      {/* V9.18: 선박 소개 · 이름 유래 — 하단 정보 구역 */}
      {(!findUi || (tab === 'more' && !moreCols)) && <ShipIntroCard info={voyage?.info} inspector={inspector} portMisData={portMisData}/>}
      {(!findUi || (tab === 'more' && !moreCols)) && <PortMisCard v={v} />}
      <VoyageClosing key="close" v={v} />
      {findUi ? <VoyageEndNew v={v} boxes={boxes} note={note} ForecastCard={voyageParts.ForecastCard} /> : <><ScrollTopButton />   </>}{/* 원본 줄의 빈칸 글 마디까지 같게(옛 화면 DOM 대조) */}
      <CraneAskHost voyageKey={voyageKey} voyage={voyage} />   {/* 4.85: 완료 직전 호기 한 번 묻기 */}
    </div>
    </VoyageNu.Provider>
  );
}

export { ListTab } from './voyageParts.jsx';   // 연막·출력 허브가 옛 이름으로 부른다(고르기 없이 부르면 옛 그림)

// === 자료 탭 === 문패 — 속(src/data-tab/useDataTab.js)을 한 번 부르고 옛 그림(src/old)이나 새 그림(src/new)에 값을 넘긴다. 고르기는 «돌아오기와 찾기»(findUi).
export function OneDropBox({ findUi = false, mode, onEdi, onList, onXray }) {   // 이 칸만 따로 세우는 곳 — 속을 여기서 부른다
  const drop = useOneDrop(mode, onEdi, onList, onXray);
  const V = findUi ? (OneDropNew || OneDropOld) : (OneDropOld || OneDropNew);
  return <V drop={drop} />;
}

function DataTab({ findUi, ...p }) {
  const v = useDataTab(p);
  const V = findUi ? (DataNew || DataOld) : (DataOld || DataNew);
  return <V {...v} />;
}
