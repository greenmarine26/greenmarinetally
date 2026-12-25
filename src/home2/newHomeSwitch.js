// 5.59 새 화면 홈 스위치 — 저장·판정은 화면 고르기 한 벌(screenPick.js)의 'home' 줄을 부른다.
import { SCREENS, isScreenOn, setScreenOn } from '../screenPick.js';
export const NEW_HOME_KEY = SCREENS.find((s) => s.name === 'home').key;
export const NEW_HOME_EVENT = 't1-newhome';

export function isNewHomeOn() { return isScreenOn('home'); }
export function setNewHomeOn(on) { return setScreenOn('home', on); }
