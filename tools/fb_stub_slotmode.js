export const fbReassignContainerPosition = async (vk, mode, cn, b, r, t, by, opts) => {
  window.__calls.push({ fn: 'reassign', cn, to: `${b}-${r}-${t}`, opts: opts || null });
  return { ok: true, displaced: opts && opts.swapWith ? opts.swapWith : null };
};
export const fbCompleteContainer = async (vk, mode, cn, by, flag, note, equip) => {
  window.__calls.push({ fn: 'complete', cn, equip });
  return true;
};
export const fbCompleteContainersAtomic = async (vk, mode, cns) => { window.__calls.push({ fn: 'completeAtomic', cns }); return true; };
export const fbHoldContainers = async () => true;
export const fbSetWorkOrder = async () => true;   // 4.09: GuidedWorkPanel 의 양하 순서 저장
export const fbReleaseHold = async () => true;
export const fbSnoozeHold = async () => true;
export const fbUpdateVoyageInfo = async () => true;
export const fbUpdateVoyageInfoAck = async () => true;   // 5.31-01
export const fbSetAckOrQueue = async () => undefined;   // 5.31-01
export const fbUpdateRecordSeal = async () => true;
export const fbSetXraySeal = async () => true;
export const fbSetEmptySeal = async () => true;   // 3.71: GuidedWorkPanel → EsealVoiceBar 가 부른다
export const fbAddWorkReport = async () => true;
export const fbSetActualPosition = async () => true;
export const fbPeekCompleted = async () => false;
export const fbBatchMoveToStorage = async () => true;
export const fbUnassignContainer = async () => true;
export const fbCancelComplete = async () => true;
export const STORAGE_BAY = '__STG__';
export const db = {};
export const fbSetInspectorActivity = async () => true;
export const fbPickIso = async () => true;   // 3.47: 규격 3자 확정
export const fbClearPickIso = async () => true;
export const fbSwapTwinPositions = async (vk, mode, a, b) => { window.__calls.push({ fn: 'swapTwin', a, b }); return { ok: true, pos: {} }; };   // 5.67-01: 앞뒤 맞교환
