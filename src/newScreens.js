// 켜진 새 화면의 목록과 «모두 끄기» 한 벌 — 화면 표(screenPick.SCREENS)와 그 밖의 켜는 칸(관리앱 «출입» 새 장)을 여기서 함께 센다. 새 화면을 켜는 칸이 SCREENS 밖에 생기면 여기에 한 줄 더한다.
import { SCREENS, isScreenOn, setScreenOn } from './screenPick.js';
import { isGateNewOn, setGateNewOn } from './gateSwitch.js';

const SWITCHES = [
  ...SCREENS.map((s) => ({ label: s.label, isOn: () => isScreenOn(s.name), off: () => setScreenOn(s.name, false) })),
  { label: '출입 새 장', isOn: isGateNewOn, off: () => setGateNewOn(false) },
];

export const onNewScreens = () => SWITCHES.filter((s) => s.isOn());
export function allNewScreensOff() { onNewScreens().forEach((s) => s.off()); }
