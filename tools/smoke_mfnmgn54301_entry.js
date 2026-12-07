// 5.43-01 연막검사 입구 — 터미널이 내린 MFN · 맞바꿈 의심(MGN 후보) 한 벌 · 자료별 대조 · MFN 목록 · 마감텔리 · 진단 · 수석 상황판 알림(실소스)
export { ptkDischargeUnitsOf, markDischargeUnit, mfnNote, mfnItemsOf, mfnTermItemsOf, catosDisPosOf, dischargeUnitBareRow, applyDischargeUnits, mfnSwapSuspectsOf, bayCardSwapOf, planBayIndexOf, bayGroupsOf, mgnSwapText, mfnSwapText, mgnNowPosText, cancelReqSetOf, mfnItemsCachedOf, unitCnNorm, MGN_SWAP_LABEL, swapSuspectRowsOf, fullEdiMapOf, rawEdiByCnOf, progressOf, shiftCnSetOf, voyageKeyOf, isShiftOffPtk, extraOfListNote, APP_VERSION, APP_NOTE } from '../src/utils.js';
export { bayGroupsOf as workBayGroupsOf } from '../src/workBays.js';
export { reconcileSources } from '../src/sourceRecon.js';
export { mfnPackOf, mfnSumLine } from '../src/mfnList.js';
export { ptkContainers } from '../src/tallyReport.js';
export { runDiagnostics } from '../src/diagnostics.js';
export { SwapSuspectAlert } from '../src/pages/ChiefDashboard.jsx';
export { default as BayPlan } from '../src/components/BayPlan.jsx';
export { default as React } from 'react';
export { renderToStaticMarkup } from 'react-dom/server';
//  5.44-01 — 라이브 확인 결함 손질 · 덧붙임 09:57(구독 손질 한 벌 · 자리 이름 한 벌 · 상세 카드 실렌더)
export { applyCatosPos, inferDischargePos, applyAutoSwap, attachCatosPlanToSec, catosPlanOfVoyage, describeMovePath, swapPlacesText, mgnLeftNote, legendLiveOf, MGN_NO_TERM_PLAN } from '../src/utils.js';
export { default as ContainerDetailModal } from '../src/components/ContainerDetailModal.jsx';
export { computeStats as chiefComputeStats } from '../src/pages/ChiefDashboard.jsx';
export { dischargeClosedOf, mgnCountsOf, voyInfoOf, mgnWord, swapWord, atdActualMsOf } from '../src/utils.js';
export { generateMfnExcel } from '../src/tallyExcel.js';   // 02f-1: MFN 목록 엑셀의 MGN 줄
export { generateMfnListHTML, mfnOsLine, mfnMgnLine } from '../src/mfnList.js';
export { buildOS, mgnShortRowsOf } from '../src/tallyReport.js';
