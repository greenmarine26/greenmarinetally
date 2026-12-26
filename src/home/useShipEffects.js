// 배 한 척의 저절로 나가는 기록 셋 — 출항 배지 유지(departBadgeAt)·자동 검수 완료·옛 출항 유지값 걷기. 콘앱(cone.html)·수석 화면이 이 값을 읽는다.
import { useEffect } from 'react';
import { fbUpdateVoyageInfo } from '../firebase.js';   // 1.42: 예보가 선적칸을 만든다
import { notStartedYet } from '../badgeRule.js';   // V9.57: ±12h 창 가드 단일화(inWindow)
import { shipViewOf, autoCompleteTargets } from './homeCore.js';

//  배 한 척의 기록 셋. 배마다 한 번만 불러야 한다(같은 배를 두 번 걸면 같은 기록이 두 번 나간다).
export function useShipEffects(voyage, pilotForecast = {}, autoDone = false) {
  const { departBadge, remD: _aRemD, remL: _aRemL } = shipViewOf(voyage, pilotForecast);
  // V9.57(H6): 한 번 뜨면 유지(sticky) 기록 — departBadgeAt이 이미 있으면 발화하지 않고, 실패는 console.warn으로 드러낸다.
  const _isDepart = !!(departBadge && departBadge.kind === 'depart');
  useEffect(() => {
    if (!_isDepart || voyage.info?.departBadgeAt) return;
    try {
      fbUpdateVoyageInfo(voyage.key, { departBadgeAt: Date.now() })
        .catch(e => console.warn('[배지] sticky 저장 실패', voyage.key, e));
    } catch (e) { console.warn('[배지] sticky 저장 실패', voyage.key, e); }
  }, [_isDepart, voyage.key, voyage.info?.departBadgeAt]);
  //  ★ 5.03 건1: 양하·선적이 다 끝나면 앱이 스스로 완료 표식을 쓴다(departBadgeAt 과 같은 방식 — 접힌 묶음의 배도 문패가 그리므로 멈추지 않는다).
  //    조회만·테스터 계정은 autoDone=false 라 쓰지 않는다. 수동 단추는 안전망으로 그대로 둔다. 실패는 console.warn 으로 드러낸다.
  const _autoSig = autoDone ? autoCompleteTargets(voyage, { remD: _aRemD, remL: _aRemL, canWrite: true }).map((t) => t.mode).join('|') : '';
  useEffect(() => {
    if (!_autoSig) return;
    const targets = autoCompleteTargets(voyage, { remD: _aRemD, remL: _aRemL, canWrite: true });
    for (const t of targets) {
      try {
        fbUpdateVoyageInfo(voyage.key, t.fields)
          .catch(e => console.warn('[자동 완료] 저장 실패', voyage.key, t.mode, e));
      } catch (e) { console.warn('[자동 완료] 저장 실패', voyage.key, t.mode, e); }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [_autoSig, voyage.key]);
  //  4.64-04: 작업 시작이 한참 남은 배에 앞 기항 출항이 붙어 기록된 옛 «출항 유지» 값은 스스로 걷는다(콘앱도 이 값을 읽는다).
  useEffect(() => {
    if (!voyage.info?.departBadgeAt || !notStartedYet(voyage._etaMs)) return;
    fbUpdateVoyageInfo(voyage.key, { departBadgeAt: 0 }).catch(e => console.warn('[배지] 옛 출항 유지값 걷기 실패', voyage.key, e));
  }, [voyage.key, voyage.info?.departBadgeAt, voyage._etaMs]);
}

//  그림 없는 조각 — 문패(pages/HomePage.jsx)가 배마다 하나씩 그린다(옛 화면·새 화면 공통).
export function ShipEffects({ voyage, pilotForecast, autoDone }) {
  useShipEffects(voyage, pilotForecast, autoDone);
  return null;
}
