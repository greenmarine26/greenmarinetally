// 5.85-05 마감 텔리 맞댐 연막검사 입구 — 실소스(utils 판정·autoClose 실행부·closeRows 글·firebase 쓰기)를 번들로 묶는다
export { autoCloseTimingOf, autoCloseDecision, tallyRuleOn, isWorkingNow, forecastMatchOf, voyageMarkedDone, APP_VERSION, APP_NOTE } from '../src/utils.js';
export { useAutoCloseVoyages, HB_GRACE_MS } from '../src/autoClose.js';
export { fbAutoCloseVoyage } from '../src/firebase.js';
export { closeRowsOf, tallyLineOf } from '../src/done2/closeRows.js';
export { default as React } from 'react';
export { createRoot } from 'react-dom/client';
export { act } from 'react';
export { pickShipCtx } from '../src/mir.js';
export { pickVoyageKey } from '../src/planCommand.js';
export { kakaoForecastPlanOf } from '../src/kakaoLive.js';
