// 작업 조회창 문패 셋(싱글·트윈·위치 지정 트윈) — 속 훅을 늘 같은 차례로 돌리고, nu(새 화면인가)로 옛 그림·새 그림 하나를 부른다. 그림에는 훅이 없어 함수로 부른다.
import { useSingle } from '../work/useSingle.js';
import { useTwin } from '../work/useTwin.js';
import { useManualTwin } from '../work/useManualTwin.js';
import * as Old from '../old/index.js';
import * as New from '../new/index.js';

export function SingleSearch({ nu, ...p }) {
  const v = useSingle(p);
  const V = nu ? New.SingleNew || Old.SingleOld : Old.SingleOld || New.SingleNew;
  return V(v);
}

export function TwinSearch({ nu, ...p }) {
  const v = useTwin(p);
  const V = nu ? New.TwinNew || Old.TwinOld : Old.TwinOld || New.TwinNew;
  return V(v);
}

export function ManualTwinLoad({ nu, ...p }) {
  const v = useManualTwin(p);
  const V = nu ? New.ManualTwinNew || Old.ManualTwinOld : Old.ManualTwinOld || New.ManualTwinNew;
  return V(v);
}
