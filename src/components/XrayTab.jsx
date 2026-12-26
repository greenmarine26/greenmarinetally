// X-RAY 조회 + 세관봉인 확인서 — 문패. 화면 고르기를 읽고 속(src/xray/useXray.js)을 한 번 부른 뒤 옛 그림(src/old)이나 새 그림(src/new)에 값을 넘긴다.
import React, { useEffect, useState } from 'react';
import useXray from '../xray/useXray.js';
import { isNewXrayOn, NEW_XRAY_EVENT } from '../xray/xrayPick.js';
import { XrayOld } from '../old/index.js';
import { XrayNew } from '../new/index.js';

export default function XrayTab(props) {
  //  화면 고르기(«설정 → 화면») — 누르면 열린 탭이 바로 바뀐다.
  const [newOn, setNewOn] = useState(isNewXrayOn);
  useEffect(() => {
    const h = () => setNewOn(isNewXrayOn());
    window.addEventListener(NEW_XRAY_EVENT, h);
    return () => window.removeEventListener(NEW_XRAY_EVENT, h);
  }, []);
  const v = useXray({ ...props, newOn });
  //  출력센터의 자동 출력(autoPrint)은 속이 출력 함수를 바로 부른다 — 숨겨 올리는 것이라 그림은 종전처럼 옛 것.
  const on = newOn && !props.autoPrint;
  const V = on ? (XrayNew || XrayOld) : (XrayOld || XrayNew);
  return <V {...v} />;
}
