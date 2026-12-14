// 5.54 연막검사 진입점 — 임원진 자격 판정(staffList)·조회만 문지기(workChoice)·저장 함수(firebase.js)를 실소스 그대로 묶는다
export { setExecView, isExecViewer, isExecOnly, canOpenChief, isChief, STAFF_LIST, setServerRoles } from '../src/staffList.js';
export { setActiveWorkChoice, isViewOnlyNow, canWorkNow, canRecordWorkNow, isNotWorkerNow, visibleVoyagesOf, isFreeRoamer } from '../src/workChoice.js';
export { fbSetExecView, fbSetSimple, fbSetVoyageGangs, fbUpdateVoyageInfo, fbAddPendingDamage } from '../src/firebase.js';
