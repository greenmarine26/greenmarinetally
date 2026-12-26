// 화면 고르기 한 벌 — 작업·«돌아오기와 찾기»의 «지금 화면 / 새 화면» 답. 켠 값과 두 문에 그림이 있는지를 합쳐 한 곳에서 답한다(문패 쪽 파일 — 속에서 부르지 않는다).
import { useSyncExternalStore } from 'react';
//  이름을 하나씩 가져오지 않는다 — 문에 아직 없는 이름을 불러도 묶음이 깨지지 않게(한쪽 문을 비운 사본도 같다).
import * as Old from '../old/index.js';
import * as New from '../new/index.js';
import { useWorkNew } from '../work2/workPick.js';
import { isScreenOn, subscribeScreens } from '../screenPick.js';

//  켰고 새 그림이 있으면 새 화면, 껐어도 옛 그림이 없으면(새 그림은 있고) 새 화면.
export const workFace = (on) => (on ? !!New.GuideNew : !Old.GuideOld && !!New.GuideNew);
export const findFace = (on) => (on ? !!New.VoyageNew : !Old.VoyageOld && !!New.VoyageNew);
export function useWorkFace() { return workFace(useWorkNew()); }
export function useFindFace() { return findFace(useSyncExternalStore(subscribeScreens, () => isScreenOn('find'), () => false)); }
