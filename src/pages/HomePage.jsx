// 홈 문패 — 화면 고르기(옛·새)를 읽고 속 훅(src/home/useHome.js)을 한 번 부른 뒤 고른 그림에 값을 넘긴다. 저장·셈·그림은 여기에 없다.
import React, { useState, useEffect } from 'react';
import { NO_PORTMIS } from '../portMisCore.js';
import { isNewHomeOn, NEW_HOME_EVENT } from '../home/newHomeSwitch.js';
import useHome from '../home/useHome.js';
import { ShipEffects } from '../home/useShipEffects.js';
import * as Old from '../old/index.js';
import * as New from '../new/index.js';

//  지금 다른 파일이 여기서 가져가는 이름은 그대로 내보낸다.
export { computeStats, computeMyToday, shipViewOf, planCompareAppOf, frBundleOf, completeFieldsOf, autoCompleteTargets } from '../home/homeCore.js';
export const ShipRow = Old.ShipRow;
export const ShipDetail = Old.ShipDetail;
export const ShipOpenButtons = Old.ShipOpenButtons;

export default function HomePage({ voyages, inspectors, inspector, portMisData = NO_PORTMIS, pilotForecast = {}, onOpenVoyage, onOpenChiefDashboard, heartbeat = null, onOpenAux, onRefreshData, refreshing = false, refreshedAt = 0 }) {   // 1.69-01: 홈 검색 진입 복원
  const props = { voyages, inspectors, inspector, portMisData, pilotForecast, onOpenVoyage, onOpenChiefDashboard, heartbeat, onOpenAux, onRefreshData, refreshing, refreshedAt };
  const h = useHome(props);
  //  5.59 새 화면 스위치 — 이 기기에서 «설정 → 화면 → 새 화면»을 켰는지(기본 꺼짐).
  const [newHome, setNewHome] = useState(isNewHomeOn);
  useEffect(() => {
    const on = () => setNewHome(isNewHomeOn());
    window.addEventListener(NEW_HOME_EVENT, on);
    return () => window.removeEventListener(NEW_HOME_EVENT, on);
  }, []);
  const View = newHome ? (New.HomeNew || Old.HomeOld) : (Old.HomeOld || New.HomeNew);
  return (
    <>
      <View h={h} {...props} />
      {/* 저절로 나가는 기록(출항 배지 유지·자동 완료·옛 출항값 걷기) — 어느 화면이든 배마다 한 번씩. 그림은 없다. */}
      {[...h.list, ...h.waitList].map((v) => <ShipEffects key={v.key} voyage={v} pilotForecast={pilotForecast} autoDone={h.autoDone} />)}
    </>
  );
}
