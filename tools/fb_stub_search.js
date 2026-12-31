// 검색·완료 렌더 연막검사용 firebase 메모리 스텁(3.2-01) — src 가 firebase.js 에서 가져오는 이름 전부를 무해한 함수로. 실제 쓰기 없음.
//   fbCompleteContainer·fbCompleteContainersAtomic·fbReassignContainerPosition·fbAddWorkReport·fbSetInspectorActivity 만 window.__calls 에 남긴다.
//   ⚠ 새 이름이 firebase.js 에 생기면 tools/gen_fb_stub.py 로 다시 만든다(빌드가 «is not exported» 로 막는다).
export const STORAGE_BAY = '__STG__';
export const app = {};
export const db = {};
export const fbAddClaudeMemo = async () => true;
export const fbAddExtraContainer = async () => true;
export const fbAddFoodSpot = async () => true;
export const fbAddPendingDamage = async () => true;
export const fbAddPhotoReport = async () => true;
export const fbAddReportsAt = async () => true;
export const fbAddShipStats = async () => true;
export const fbAddShipVoyage = async () => true;
export const fbAddStaff = async () => true;
export const fbAddSwapFix = async () => true;
export const fbAddWorkReport = async (vk, report) => { const ts = Date.now(); window.__calls.push({ fn: 'report', vk, ts, report }); return ts; };
export const fbApplyMirWorkWrites = async () => true;
export const fbApplyTermSnapshot = async (vk, mode, by) => { window.__calls.push({ fn: 'applySnap', vk, mode, by }); return { ok: true, applied: window.__applyN || 0, basis: window.__applyBasis || '' }; };   // 4.11
export const fbApplyTermWork = async () => true;
export const fbApproveUseReq = async (by, kind, id) => { (window.__calls = window.__calls || []).push({ fn: 'approveUseReq', by, kind, id }); return { ok: true }; };   // 5.42
export const fbArchiveVoyageBeforeDelete = async () => true;
export const fbAskSomi = async () => true;
export const fbAssignDeckSlot = async () => true;
export const fbAutoCloseVoyage = async () => true;
export const fbBackupAll = async () => true;
export const fbBatchMoveToStorage = async () => true;
export const fbBatchSaveShipBayDict = async () => true;
export const fbBulkCancelComplete = async () => true;
export const fbCancelComplete = async () => true;
export const fbCancelLuggConfirm = async () => true;
export const fbClaimCraneAsAdmin = async () => true;
export const fbCleanupAccessLog = async () => true;
export const fbCleanupActivityLog = async () => true;
export const fbCleanupArchive = async () => true;
export const fbClearActualPosition = async () => true;
export const fbClearAllActiveWork = async () => true;
export const fbClearAllReports = async () => true;
export const fbClearAllReportsAllVoyages = async () => true;
export const fbClearBbFull = async () => true;
export const fbClearBroadcast = async () => true;
export const fbClearFeedback = async () => true;
export const fbClearKeepOnboard = async () => true;   // 4.48
export const fbClearMgnPick = async () => true;
export const fbClearPickIso = async () => true;
export const fbClearPickPod = async () => true;
export const fbClearShiftManual = async () => true;
export const fbCommentFoodSpot = async () => true;
export const fbCommitPlan = async () => true;
export const fbCompleteContainer = async (vk, mode, cn, by, flag, note, equip) => { window.__calls.push({ fn: 'complete', vk, mode, cn, by, equip }); return true; };
export const fbCompleteContainersAtomic = async (vk, mode, cns, by, equip) => { window.__calls.push({ fn: 'completeAtomic', vk, mode, cns, by, equip }); return true; };
export const fbConfirmSwapPair = async () => true;
export const fbCreateVoyage = async () => true;
export const fbCutUseReq = async () => true;
export const fbDeleteClaudeMemo = async () => true;
export const fbDeleteFeedback = async () => true;
export const fbDeleteFoodSpot = async () => true;
export const fbDeleteISO403Photo = async () => true;
export const fbDeleteInspector = async () => true;
export const fbDeleteMyWorkReport = async () => true;   // 4.46
export const fbDeletePendingDamage = async () => true;
export const fbDeletePushToken = async () => true;
export const fbDeleteReport = async () => true;
export const fbDeleteSection = async () => true;
export const fbDeleteShipBayDict = async () => true;
export const fbDeleteStaff = async () => true;
export const fbDeleteVoyage = async () => true;
export const fbDeleteWorkReport = async () => true;
export const fbEditFoodSpot = async () => true;   // 5.41
export const fbEditWorkReport = async () => true;   // 4.46
export const fbFetchPrevPorts = async () => ({ rows: {}, failed: [] });   // 5.80: 다른 항차의 앞 항구 — 빈 결과
export const fbFetchVoyageBoxCounts = async () => ({});   // 4.08-01: 선택 화면 «N대» — 빈 결과(항차마다 못 셌음)로 둔다
export const fbFoodListen = async () => true;
export const fbGetAccessLog = async () => true;
export const fbGetActivityDays = async () => true;
export const fbGetAdminGuard = async () => (typeof window !== 'undefined' && window.__guardStub) || true;   // 4.43: 로그인 화면 검사가 «검수사 신뢰 기기» 상태를 넣을 수 있다
export const fbGetAiCost = async (keys, by) => { window.__calls.push({ fn: 'getAiCost', keys, by }); if (window.__aiErr) throw new Error(window.__aiErr); const W = window.__aiDays || {}; return { days: keys.filter((k) => W[k]).map((k) => ({ day: k, ...W[k] })), cfg: window.__aiCfg || {}, console: window.__aiConsole || null }; };   // 4.37: AI 비용 — 시험이 window.__aiDays 에 날짜별 기록을 넣는다
export const fbGetArchiveVoyage = async () => true;
export const fbGetClaudeMemos = async () => true;
export const fbGetConeAllow = async () => ((typeof window !== 'undefined' && window.__coneAllow) || {});   // 5.42: 콘앱 사용 기기 수 — 빈 목록
export const fbGetDamagePhoto = async () => true;
export const fbGetEdiRaw = async () => true;
export const fbGetKeepOnboard = async () => null;   // 4.48
export const fbGetMyArchivedToday = async () => ({ voyages: {}, failed: [], at: 0 });   // 5.01: 홈 «나 오늘» 보관소 읽기 — 연막검사 스텁은 빈 결과
export const fbGetPendingDamage = async () => true;
export const fbGetShipIntro = async () => true;
export const fbGetShipStructure = async () => true;
export const fbGetSimple = async () => null;
export const fbGetSomiDone = async () => true;
export const fbGetTermSnapshot = async (by) => { window.__getBy = by; return (window.__snap || {}); };   // 4.11: 교대 시각 터미널 스냅샷 — 시험이 window.__snap 에 넣는다
export const fbGetUseReqLog = async () => true;
export const fbGetUseReqs = async () => true;
export const fbHasPushToken = async () => true;
export const fbHoldContainers = async () => true;
export const fbIsOnline = async () => true;
export const fbIsTrashedShipBayDict = async () => true;
export const fbIsVoyageOpen = async () => false;
export const fbLeaveCraneAsAdmin = async () => true;
export const fbListArchive = async () => true;
export const fbListTallyPending = async () => true;
export const fbLogMirMiss = async () => true;
export const fbLogoutInspector = async () => true;
export const fbMarkBroadcastRead = async () => true;
export const fbMarkDeletedStaff = async () => true;
export const fbMarkMadeDone = async () => true;
export const fbMergeCancelSusp = async () => true;
export const fbMergeCkBad = async () => true;
export const fbMirCraneShipMove = async () => true;
export const fbPeekCompleted = async () => false;
export const fbPeekMirWorkCtx = async () => true;
export const fbPickIso = async () => true;
export const fbPickPod = async () => true;
export const fbPlaceAndCompleteLoading = async () => true;
export const fbPoolTakeCrane = async () => true;
export const fbPromotePendingDamage = async () => true;
export const fbPushAccess = async () => true;
export const fbPushNames = async () => [];
export const fbRateFoodSpot = async () => true;
export const fbReassignContainerPosition = async (vk, mode, cn, b, r, t, by, opts) => { window.__calls.push({ fn: 'reassign', cn, to: `${b}-${r}-${t}`, opts: opts || null }); return { ok: true }; };
export const fbReconnect = async () => true;
export const fbRejectUseReq = async (by, kind, id) => { (window.__calls = window.__calls || []).push({ fn: 'rejectUseReq', by, kind, id }); return { ok: true }; };   // 5.42
export const fbReleaseHold = async () => true;
export const fbRelieveCrane = async () => true;
export const fbRemoveAdminDevice = async () => true;
export const fbRemoveExtraContainer = async () => true;
export const fbRemoveSwapFix = async () => true;
export const fbReplacePortMisBatch = async () => true;
export const fbReportWrongAnswer = async () => true;
export const fbRequestEmptyMake = async () => 'stub__empty';   // 3.73: 머스크 엠티 찾기 명령
export const fbRequestProcessNow = async () => true;
export const fbRequestTermSnapshot = async (by) => { window.__calls.push({ fn: 'reqSnap', by }); return true; };   // 4.11
export const fbResolveFeedback = async () => true;
export const fbRestorePlanFromEdi = async () => true;
export const fbRestoreVoyageFromArchive = async () => true;
export const fbRetryUseReqLogFix = async () => true;
export const fbRzorListSet = async () => true;
export const fbRzorSeqAdd = async () => true;
export const fbRzorSeqRemove = async () => true;
export const fbSaveAiConsole = async (patch, by) => { window.__calls.push({ fn: 'saveAiConsole', patch, by }); window.__aiConsole = { ...(window.__aiConsole || {}), ...patch, at: Date.now(), by }; return window.__aiConsole; };   // 4.37
export const fbSaveEdiContainers = async () => true;
export const fbSaveEdiRaw = async () => true;
export const fbSaveFrPhoto = async () => true;
export const fbArrangeFrPhoto = async () => true;
export const fbSaveISO403Photo = async () => true;
export const fbSaveInspectCheck = async () => true;
export const fbSaveListRecords = async () => true;
export const fbSavePierCoord = async () => true;
export const fbSavePlanDraft = async () => true;
export const fbSavePortMisBatch = async () => true;
export const fbSavePushToken = async () => true;
export const fbSaveReeferOcrLog = async () => true;
export const fbSaveSectionData = async () => true;
export const fbSaveShipBayDict = async () => true;
export const fbSaveShipIntro = async () => true;
export const fbSaveShipStructure = async () => true;
export const fbSaveTimedCrew = async () => true;
export const fbSaveXrayList = async () => true;
export const fbSeedFoodSpotsOnce = async () => true;
export const fbSendUseReq = async (input) => { (window.__calls = window.__calls || []).push({ fn: 'sendUseReq', input }); return { ok: true, rec: { ...input, st: 'wait', at: 1 } }; };   // 5.42
export const fbSetAckOrQueue = async (path, val) => { window.__calls.push({ fn: 'setPath', path, val }); return undefined; };   // 5.31-01: 작업 보고 창 진행 표시
export const fbSetActualPosition = async () => true;
export const fbSetBbFull = async () => true;
export const fbSetBroadcast = async () => true;
export const fbSetConeAllow = async () => true;
export const fbSetCrewPool = async () => true;
export const fbSetDevAccess = async () => true;
export const fbSetEmptySeal = async () => true;
export const fbSetExecView = async () => true;
export const fbSetInspector = async () => true;
export const fbSetInspectorActivity = async (name, vk, mode, detail) => { window.__calls.push({ fn: 'activity', name, vk, mode, detail: detail || null }); return true; };
export const fbSetInspectorChoice = async (name, choice) => { window.__calls.push({ fn: 'choice', name, choice }); return true; };
export const fbSetKeepOnboard = async () => ({});   // 4.48: 선사 지시 본선 잔류
export const fbSetLuggConfirm = async () => true;
export const fbSetMatrixEditors = async () => true;
export const fbSetMgnPick = async () => true;
export const fbSetReeferTempBulk = async () => true;
export const fbSetShiftManual = async () => true;
export const fbSetShipBayDictNote = async (code, note, by) => { window.__calls.push({ fn: 'note', code, note, by }); return true; };
export const fbSetShipBayDictSpare = async (code, on, by) => { window.__calls.push({ fn: 'spare', code, on, by }); return true; };
export const fbSetSimple = async () => true;
export const fbSetStaffOff = async () => true;
export const fbSetStaffRole = async () => true;
export const fbSetStowagePlan = async () => true;
export const fbSetTermLive = async (pier, on, by) => { window.__calls.push({ fn: 'setLive', pier, on, by }); return true; };   // 4.28
export const fbSetVoyageCraneCrew = async () => true;
export const fbSetVoyageGangs = async () => true;
export const fbSetVoyageSeqMode = async () => true;
export const fbSetVoyageWorkStart = async () => true;
export const fbSetWorkOrder = async (vk, equip, order, by) => { window.__calls.push({ fn: 'workOrder', vk, equip, order: order || null, by }); return order || null; };   // 4.09: 양하 순서 조건 저장 기록
export const fbSetXraySeal = async (vk, cn, seal, eseal, by, opt) => { (window.__calls = window.__calls || []).push({ fn: 'xseal', vk, cn, seal, eseal, by, opt: opt === undefined ? null : opt }); if (typeof window.__onXseal === 'function') await window.__onXseal(cn, window.__calls.length); if ((window.__failSeal || []).includes(cn)) throw new Error('시뮬 저장 실패 ' + cn); return true; };   // 4.50: 파트너 몫 일괄 등록 시험이 호출 모양을 센다 — window.__failSeal 에 컨번호를 넣으면 그 컨만 실패 · window.__onXseal(cn, 번째) 는 저장 도중 다른 기기가 값을 바꾸는 상황을 흉내
export const fbSnoozeHold = async () => true;
export const fbStampChiefInput = async () => true;
export const fbSubscribeAllReports = async () => true;
export const fbSubscribeBroadcast = async () => true;
export const fbSubscribeBroadcastReads = async () => true;
export const fbSubscribeConnection = async () => true;
export const fbSubscribeDeletedStaff = async () => true;
export const fbSubscribeDevAccess = (cb) => { if (typeof window !== 'undefined' && window.__devAccess && typeof cb === 'function') cb(window.__devAccess); return () => {}; };   // 5.42: 끊는 함수를 돌려준다
export const fbSubscribeExecView = (cb) => { if (typeof window !== 'undefined' && window.__execView && typeof cb === 'function') cb(window.__execView); return () => {}; };   // 5.54: 끊는 함수를 돌려준다(감사 지적)
export const fbSubscribeFeedback = async () => true;
export const fbSubscribeHeartbeat = async () => true;
export const fbSubscribeInspectCheck = async () => true;
export const fbSubscribeInspectors = async () => true;
export const fbSubscribeLaneInfo = async () => true;
export const fbSubscribeLaneRoutes = async () => true;
export const fbSubscribeMatrixEditors = (cb) => { if (typeof window !== 'undefined' && window.__matrixEditors && typeof cb === 'function') cb(window.__matrixEditors); return () => {}; };   // 5.42: 끊는 함수를 돌려준다
export const fbSubscribeMirLexicon = async () => true;
export const fbSubscribeMyUseReq = (kind, id, cb) => { if (typeof cb === 'function') cb((typeof window !== 'undefined' && window.__myUseReq) || null); return () => {}; };   // 5.42: 내 요청 칸
export const fbSubscribePierCoords = async () => true;
export const fbSubscribePilotForecast = async () => true;
export const fbSubscribePortMis = async () => true;
export const fbSubscribeProcessDone = async () => true;
export const fbSubscribeShipBayDict = async () => true;
export const fbSubscribeShipLibrary = async () => true;
export const fbSubscribeStaffList = async () => true;
export const fbSubscribeStaffOff = (cb) => { if (typeof window !== 'undefined' && window.__staffOff && typeof cb === 'function') cb(window.__staffOff); return () => {}; };   // 5.42: 끊는 함수를 돌려준다
export const fbSubscribeUseReqs = (by, cb) => { if (typeof window !== 'undefined' && window.__useReqs && typeof cb === 'function') cb(window.__useReqs); return () => {}; };   // 5.42: 사용 요청 목록(소유자)
export const fbSubscribeVoyageBody = async () => true;
export const fbSubscribeVoyageInfos = async () => true;
export const fbSubscribeVoyagePhotos = async () => true;
export const fbSubscribeVoyages = async () => true;
export const fbSubscribeWorkReports = async () => true;
export const fbSubscribeYardStatus = async () => true;
export const fbSwapTwinPositions = async (vk, mode, a, b, by) => { window.__calls.push({ fn: 'swapTwin', vk, mode, a, b, by }); return { ok: true, pos: {} }; };   // 5.67-01: 앞뒤 맞교환
export const fbSyncActiveWorkSlot = async () => true;   // 4.46
export const fbToggleXray = async () => true;
export const fbTrashShipBayDict = async (code, by) => { window.__calls.push({ fn: 'trash', code, by }); return true; };
export const fbUnassignContainer = async () => true;
export const fbUndoMirWorkWrites = async () => true;
export const fbUndoSwapPair = async () => true;
export const fbUnmarkDeletedStaff = async () => true;
export const fbUpdateAdminGuard = async () => true;
export const fbUpdateRecordField = async () => true;
export const fbUpdateRecordSeal = async () => true;
export const fbUpdateVoyageInfo = async (vk, patch) => { window.__calls.push({ fn: 'updateInfo', vk, patch }); return true; };
export const fbUpdateVoyageInfoAck = async (vk, patch) => { window.__calls.push({ fn: 'updateInfo', vk, patch }); return true; };   // 5.31-01: 해치 표시 8초 규칙 판(같은 기록)
export const fbVoyageRestoredAt = async () => 0;
export const fbWatchServerOffset = async () => true;
export const fbWriteMirLexicon = async () => true;
function resolveSeqMode(info) {
  if (!info) return null;
  const m = String(info.seqMode || '').trim();
  if (SEQ_MODES.includes(m)) return m;
  const v = info.seqFull;
  if (v === true || v === 'true' || v === 1) return 'fullOnlySeq';
  if (v === false || v === 'false' || v === 0) return 'allActual';
  return null;
}
export { resolveSeqMode };
function tallyVoyagesByShip(voyages) {
  const byShip = {};
  for (const [key, v] of Object.entries(voyages || {})) {
    const info = v.info || {};
    const vsl = (info.vsl || key.split('_')[0] || '(선박명 미상)').toUpperCase();
    // V8.09-12: vsl 자리에 항만코드(CNYNT=옌타이 등)가 잘못 저장된 항차는 별도 선박으로
    //   그룹핑하지 않는다. OBWH 항차의 목적항 코드가 vsl로 새어 수석대시보드에 OBWH와
    //   중복 카드(CNYNT)가 생기던 문제. 항만코드 그룹은 표시에서 제외(데이터는 보존).
    if (isPortCode(vsl)) continue;
    if (!byShip[vsl]) byShip[vsl] = { vsl, discharge: 0, loading: 0, voyageKeys: [] };
    byShip[vsl].discharge += _ptkCountOfSection(v.discharge, 'discharge', { ...v, key });   // 4.20 감사: 항차째로(시프팅 뺌)
    byShip[vsl].loading += _ptkCountOfSection(v.loading, 'loading');
    byShip[vsl].voyageKeys.push(key);
  }
  return Object.values(byShip).sort((a, b) => (b.discharge + b.loading) - (a.discharge + a.loading));
}
export { tallyVoyagesByShip };
