// 가이드 작업 패널 (V7.94) — 앱이 크레인 순서대로 다음 컨테이너를 예측 제시, 검수사는 확인/수정만
// 흐름: 장비(호기) 결정 → 접안 방향(좌/우현, 확인 후 저장) → 베이 그룹 결정 → 예측 카드
// 설정 칩(장비·접안·베이)은 항상 표시 — 탭하면 해당 단계로 돌아가 변경 (접안 변경은 재확인)
// 수정 3연속 = 플랜대로 진행되지 않음 → 4.26-02 부터는 말없이 수동으로 넘기지 않고 묻는다(자동 그대로 · 순서 바꾸기 · 수동)
//   2단 — 이 파일은 문패다. 속(훅·판정·저장)은 src/work/useGuide.js, 그림은 옛 문 src/old · 새 문 src/new.
import React from 'react';
import { useGuide } from '../work/useGuide.js';
import * as Old from '../old/index.js';
import * as New from '../new/index.js';

export default function GuidedWorkPanel(props) {
  const v = useGuide(props);
  if (v.mode !== 'discharge' && v.mode !== 'loading') return null;
  const V = props.w2 ? New.GuideNew || Old.GuideOld : Old.GuideOld || New.GuideNew;
  return <V {...v}/>;
}
export { shouldAskHatchClose } from '../work/useGuide.js';
