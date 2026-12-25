// X-RAY 봉인 화면 고르기 손잡이 — 저장·판정은 화면 고르기 한 벌(src/screenPick.js)이 한다. 칸 이름(t1_newXray)과 알림 이름은 5.72 그대로.
import { isScreenOn, setScreenOn } from '../screenPick.js';

export const NEW_XRAY_KEY = 't1_newXray';
export const NEW_XRAY_EVENT = 't1-newxray';

export function isNewXrayOn() { return isScreenOn('xray'); }
export function setNewXrayOn(on) { return setScreenOn('xray', on); }
