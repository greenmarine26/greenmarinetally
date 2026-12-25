// 5.76 검수원 작업 화면 고르기 — 저장·판정은 화면 고르기 한 벌(screenPick.js)의 'work' 줄을 부른다. 기기마다, 처음은 지금 화면.
import { useEffect, useState } from 'react';
import { SCREENS, SCREEN_EVENT, isScreenOn, setScreenOn, subscribeScreens } from '../screenPick.js';

export const WORK_PICK_KEY = SCREENS.find((s) => s.name === 'work').key;
export const WORK_PICK_EVENT = SCREEN_EVENT;

export function isWorkNew() { return isScreenOn('work'); }
export function setWorkNew(on) { return setScreenOn('work', on); }

export function useWorkNew() {
  const [on, setOn] = useState(isWorkNew);
  useEffect(() => {
    const h = () => setOn(isWorkNew());
    h();   // 붙기 전에 바뀌었을 수 있다
    return subscribeScreens(h);
  }, []);
  return on;
}
