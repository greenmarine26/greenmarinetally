// Firebase Realtime Database — Master V1
// 프로젝트: greenmarinetally (asia-southeast1)
import { guardGet, guardPatch, guardRootKeys } from './guardApi.js';   // 5.52 비밀번호 창구
import { initializeApp } from 'firebase/app';
import {
  getDatabase, ref, push, set, update, remove, get, off, goOffline, goOnline
} from 'firebase/database';
import { onValue, retryDeniedSubs } from './dbOnValue.js';   // 5.56 P1 — 거절된 구독은 출입증을 받은 뒤 다시 건다(1단계는 종전과 같음)
import * as _fbdbNS from 'firebase/database';   // 5.26: runTransaction 은 이름으로 안 끌어온다 — 연막검사 가짜 SDK 들에 없는 이름이라 번들이 깨지지 않게(없으면 아래에서 막고 알린다)
const runTransaction = (...a) => { const f = _fbdbNS.runTransaction; if (typeof f !== 'function') throw new Error('runTransaction 없음(시험용 SDK)'); return f(...a); };
import { foldVoyage, _fillRecordCn } from './voyageFold.js';   // 5.82 항차 손질 한 벌
import { gateBayDictWrite } from './bayDictGuard.js';   // V9.05: 베이사전 쓰기 중앙 게이트
// M6.40: STOWAGE PDF 보관 — Firebase Storage
import {
  getStorage, ref as storageRef, uploadBytes, getDownloadURL, deleteObject, listAll
} from 'firebase/storage';
import { swapFixList, applySwapFix, swapCnSetOf, planPosWins } from './utils.js';   // 5.70-04 맞교환 «계획 자리» 한 벌
import { mfnSwapSuspectsOf, SWAP_LEN_DIFF_TEXT } from './utils.js';   // 5.45 02b: 맞교환 확정은 화면과 같은 짝 판정(길이 포함)으로 막는다
import { resolvedPod, ptkDischargeUnitsOf, canEditReport, REPORT_PHOTO_TYPES, isCustomsSrc, sealLegacyOf, isRfListSrc } from './utils.js';   // 4.49-02: isRfListSrc — RF CONTAINER LIST 는 실 출처가 안 됨   // 4.49 재감사: 옛 꼴 판정 한 벌(sealLegacyOf)   // 4.49: isCustomsSrc — 세관 출처 판정 한 벌   // 3.53: POD 확정 반영 한 벌 · 4.20 감사: 양하 평택분 한 벌
import { aiDayKey } from './aiCost.js';   // 4.86-02: 하루 키 한 벌(한국 시각)
import { foldBbCargo, bbCnsOf, bbMarksOf, bbPlainRows, FR_SLOTS } from './bbCargo.js';   // 5.67: BB 화물(엠티 FR 위 벌크) 한 벌
import { keyShipOf, keyExtraBlocked, foldKeySuspects, keyCellMaybe, keySlotInfoOf, keySlotAt, stripKeyPos, KEY_EXTRA_BLOCK_TEXT, KEY_LOAD_BLOCK_TEXT } from './keySlots.js';   // 5.64: 키자리 한 벌
import { dropOtherVoyagePlan, dropOtherPortRecords, isPyeongtaekPort, isPortCode, resolveShipKey, isPyeongtaekPortName, currentShift, shiftGangKey, computeTermApply, snapApplyEntries, applyCatosPos, inferDischargePos, qcWorkLoloFix, stripCatosPos, applyAutoSwap, attachCatosPlanToSec, dropStaleRawEdi, restoreStaleRawEdi, foldCnChange, foldBundleDone, cnSlotOf, rawEdiByCnOf, isReeferIso, isFlatRackIso, isOpenTopIso, isTankIso, isAutoDone } from './utils.js';   // 3.47: 규격 확정 시 특수화물 표시도 utils 한 벌로
import { isSlotRelaxed } from './swapGrade.js';   // 2.95: 완화 판정 한 벌 — 엠티·시프팅만   // 1.40-01: 타항 저장 차단
import { logWork, logSeal } from './activityLog.js';   // 5.66 «한 일» — 사람이 눌러야만 도는 쓰기 함수는 저장된 뒤 여기서 한 줄(화면마다 부르면 빠진다). 자동도 쓰는 함수(항차 정보·항차 지움·EDI 칸 등)는 누른 화면에서 부른다
import { activityDayKey, pickExpiredActivityBuckets } from './activityLog.js';   // TallyOne 1.3: 활동 로그 버킷 키(단일 소스)
import { isConeDevId, normConeDevInput } from './coneAllow.js';   // 5.38: 콘앱 허가 기기 꼴 판정 한 벌
import { USE_REQ_NODE, USE_REQ_LOG_NODE, useReqPath, useReqRawPath, useReqState, buildUseReq, rejectUseReq, approveUseReq, isPushTok, useReqCarryCut, useReqLogPath, useReqLogLine, useReqDone, buildUseReqCut, useReqCutRow } from './useReq.js';   // 5.42: 사용 요청 글·상태 판정 한 벌(순수 함수) · 5.43 useReqRawPath(꼴 다른 열쇠)
import { isAdminName, isOwnerName } from './adminGuard.js';   // 3.53: POD 확정은 소유자·수석만
import { reportTitleOf, otherShipAsk } from './utils.js';   // 5.66 보고 이름 한 벌
import { crewShiftKey, getEquipNumber, setEquipNumber, _storage, SK, SOMI_REQ_NODE, SOMI_DONE_NODE } from './utils.js';   // 5.46 SOMI_*: 미르→솜이 부탁 노드
import { askCraneBeforeComplete } from './craneAsk.js';   // 4.85: 완료 직전 호기 한 번 묻기   // 4.56-04: 조 등록에 내 이름이 있으면 기기 호기도 따라간다
import { foodPatchClean } from './foodEditKeys.js';   // 5.41: 맛집 수정 저장 문지기 한 벌(작은 파일 — 시드가 든 foodSpots.js 는 끌어들이지 않는다)
import { isChief, isExecOnly } from './staffList.js';                          // 3.53: 같은 이유. 순환 없음 — staffList 는 import 가 0개다
import { getMeToday } from './meToday.js';                          // 3.53: 호출부가 이름을 안 넘겨도 이 기기의 오늘 이름으로 막는다   // 1.41: dev_access 저장 권한 확인(관리자만). 순환 없음 — adminGuard 는 staffList 만 부른다
import { isViewOnlyNow, isNotWorkerNow, isAdminNow, adminWorkGateText, myWorkVoyageNow, workGateText, activeChoiceName, adminWorkRegNow, canViewCranes, isAdminUser, myShiftNow } from './workChoice.js';
import { inspectorStatus } from './inspectorStatus.js';
import { holderElsewhere } from './equipHold.js';   // 5.85-01
import { viewCraneNow } from './viewCrane.js';   // 5.76: 관리자가 보기만 하는 중   // 3.50: «조회만» 문지기 — 활동의 작업 자리를 안 적는다. 순환 없음 — workChoice 는 staffList·adminGuard·meToday 만 부른다
import { workOrderKey, workOrderRecord } from './workOrder.js';
import { sameRtdbVal } from './workReportParse.js';
import { timedCrewPlanOf } from './crewTimed.js';   // 5.22 시각이 붙은 교대   // 5.13: 미르 보고 취소 — 쓴 값 그대로인가(키 순서·null 칸 무시)   // 4.09: 양하 순서 조건 한 벌(순수 함수 — 순환 없음)
import { setServerOffset } from './workShift.js';   // 4.79: 주야 근무조 판정은 서버 시각 기준
import { tmoSignal } from './fetchTimeout.js';   // 4.56-01: 응답 없으면 끊는다
import { FB_CONFIG } from './fbConfig.js';   // 5.44: Firebase 설정 한 벌

const firebaseConfig = FB_CONFIG;   // 5.44: 설정은 fbConfig.js 한 벌(콘앱 알림 부품 cone-push.js 와 같이 쓴다)

export const app = initializeApp(firebaseConfig);   // TallyOne 1.20: push.js 가 messaging 초기화에 쓴다
const db = getDatabase(app);
const storage = getStorage(app);  // M6.40

// === M6.40: STOWAGE PDF 보관 ===
// V9.57(G14): 참조 0인 죽은 export 삭제 — fbCleanupExpiredStowagePdfs·fbDeleteStowagePdf
//   (저장소 전체 grep으로 호출부 없음 확인, 2026-08-03).

// 선박 코드별 PDF 업로드 — 같은 선박 새 PDF 등록 시 이전 자동 삭제
export async function fbUploadStowagePdf(shipCode, file) {
  if (!shipCode || !file) throw new Error('shipCode와 file 필요');
  const ts = Date.now();
  const safeName = file.name.replace(/[^\w.\-]/g, '_');
  const path = `stowage-pdf/${shipCode}_${ts}_${safeName}`;

  // 기존 같은 선박 PDF 삭제 (덮어쓰기 정책)
  try {
    const folderRef = storageRef(storage, 'stowage-pdf');
    const list = await listAll(folderRef);
    const oldFiles = list.items.filter(item => item.name.startsWith(`${shipCode}_`));
    for (const oldFile of oldFiles) {
      try { await deleteObject(oldFile); } catch (e) { console.warn('[옛 파일 삭제] 못 지웠어요(무해, 다음에 정리):', oldFile && oldFile.name, e && e.message); }
    }
  } catch (e) {
    console.warn('[M6.40] 기존 PDF 정리 실패 (무시):', e);
  }

  // 새 PDF 업로드
  const newRef = storageRef(storage, path);
  await uploadBytes(newRef, file, { contentType: 'application/pdf' });
  const url = await getDownloadURL(newRef);
  return { url, path, name: file.name, uploadedAt: ts };
}

// M6.45: 단순 get/set (정책 1일 1회 등 단순 키-값 저장용)
//  실패(읽기 거절·끊김·시간 초과)하면 console.warn 뒤 던진다 — 종전엔 null 을 돌려 «없음» 과 «못 읽음» 이 같았다. 부르는 쪽이 못 읽었다고 말한다.
export async function fbGetSimple(path) {
  try {
    const snap = await _withTimeout(get(ref(db, path)), `${path} 읽기`);
    return snap.exists() ? snap.val() : null;
  } catch (e) {
    console.warn('[fbGetSimple] 읽기 실패 —', path, e);
    throw e;
  }
}
export async function fbSetSimple(path, value) {
  if (_execNow()) { try { window.dispatchEvent(new CustomEvent('viewOnlyBlocked', { detail: { what: '저장', message: '👔 임원진은 보기·출력만 됩니다 — 저장하지 않았습니다.' } })); } catch (x) { /* 브라우저 밖 */ } return false; }   // 5.54 임원진은 쓰지 않는다
  try {
    const r = ref(db, path);
    await set(r, value);
    return true;
  } catch (e) {
    return false;
  }
}

// === 공통 헬퍼 ===
const voyageRef = (key) => ref(db, `voyages/${key}`);
const sectionRef = (key, mode) => ref(db, `voyages/${key}/${mode}`);

// === 항차 (양하/선적 통합) ===
// V9.57(G1): update(voyageRef, { info })는 info 자식 전체를 통째로 교체해, 수집기가 먼저 채운
//   terminalStatus·planDate·planSrc·forecast·departBadgeAt·autoRegistered 등이 증발했다.
//   이미 있는 항차면 info 하위 경로에 부분 병합(update)으로 전환 — 기존 필드 보존.
//   신규 항차면 현행대로 통째 생성. 호출부(HomePage 338, MixerUploadModal 430) 시그니처 불변.
export async function fbCreateVoyage(voyageKey, info) {
  const infoRef = ref(db, `voyages/${voyageKey}/info`);
  const snap = await get(infoRef);
  if (snap.exists()) {
    await update(infoRef, info);          // 부분 병합 — 수집기 필드 보존
  } else {
    await update(voyageRef(voyageKey), { info });   // 신규 생성 — 기존 동작
  }
}

//  ★ 3.60-19 (진단 T11 · 다수결 V3=B) — **정본 삭제는 휴지통(archive_trash) 경유를 강제한다.** 삭제 권한은 안 바꾼다.
//    종전엔 홈 «삭제»·수석 «완료 저장» 뒤 remove 가 백업 없이 지웠다. 이제 지우기 전에 그 노드를 `archive_trash/{키}` 에 그대로 복사하고
//    되읽기(_deletedAt)가 확인될 때만 지운다 — 복사가 안 되면 던지고 지우지 않는다(규범 §5-1 «척별 백업 · 되읽기 대조»).
//    ⚠ 보관소(archive)·선박 통계(ships/stats)는 건드리지 않는다 — «잘못 만든 항차 제거» 가 통계에 완료 100% 로 굳으면 안 된다(투표자 3).
//    이미 fbArchiveVoyageBeforeDelete 로 보관한 호출부(수석 완료 저장·홈 자동 정리)는 `{ archived: true }` 로 휴지통 복사를 건너뛴다.
async function _trashCopy(voyageKey, sub, what) {
  const path = sub ? `voyages/${voyageKey}/${sub}` : `voyages/${voyageKey}`;
  const snap = await get(ref(db, path));
  const val = snap.exists() ? snap.val() : null;
  if (val == null) return;   // 지울 것이 없다
  const key = `${voyageKey}${sub ? '__' + sub : ''}__${Date.now()}`;
  //  ⚠ 사진(photos/{ts}.data base64 — 한 장 2~4MB)은 본문 set 에 싣지 않는다. fbArchiveVoyageBeforeDelete 2266 주석의 실측(STMJ 2643E — 10~20MB 를 set 하나로 밀면
  //    Firebase 가 못 받고 연결이 끊겨 재연결마다 같은 쓰기를 되풀이하는 오프라인 고리)과 같은 틀 — 본문 먼저, 사진은 한 건씩(감사 C1).
  const { photos: _photos, ...body } = (val && typeof val === 'object') ? val : {};
  const payload = { ...body, _deletedAt: Date.now(), _deletedBy: String(getMeToday() || ''), _deletedWhat: what || (sub || 'voyage'), _from: path, _photoCount: _photos && typeof _photos === 'object' ? Object.keys(_photos).length : 0 };
  await set(ref(db, `archive_trash/${key}`), payload);
  const back = await get(ref(db, `archive_trash/${key}/_deletedAt`));
  if (!back.exists()) throw new Error(`${what || '항차'} 삭제 전 휴지통 복사를 확인하지 못해 지우지 않았습니다 — 연결을 확인하고 다시 해 주세요.`);
  if (_photos && typeof _photos === 'object') {
    for (const k of Object.keys(_photos)) {
      try { await set(ref(db, `archive_trash/${key}/photos/${k}`), _photos[k]); }
      catch (e) { console.warn(`[휴지통] 사진 ${k} 복사 실패 — 본문은 복사됐다:`, e); }
    }
  }
  //  3.61 감사 N-1: 항차 통째 삭제면 새 자리 본체 photos/{키} 도 휴지통으로 옮기고 지운다 — 두면 고아로 남고,
  //  같은 키가 다시 생길 때 색인 없이 되살아나 마감텔리·미르와 어긋난다. 한 건씩(큰 set 금지) 복사, 전부 복사된 뒤에만 지운다.
  if (!sub) {
    try {
      const ps = await get(ref(db, `${PHOTO_ROOT}/${voyageKey}`));
      const pv = ps.exists() ? (ps.val() || {}) : {};
      const ks = Object.keys(pv); let okN = 0;
      for (const k of ks) {
        try { await set(ref(db, `archive_trash/${key}/photos/${k}`), pv[k]); okN += 1; }
        catch (e) { console.warn(`[휴지통] 새 자리 사진 ${k} 복사 실패:`, e); }
      }
      if (ks.length && okN === ks.length) await set(ref(db, `${PHOTO_ROOT}/${voyageKey}`), null);
      else if (ks.length) console.warn(`[휴지통] 새 자리 사진 ${ks.length - okN}장 복사 실패 — photos/${voyageKey} 는 남긴다`);
    } catch (e) { console.warn('[휴지통] 새 자리 사진 이동 실패 — 본문은 복사됐다:', e); }
  }
}
export async function fbDeleteVoyage(voyageKey, opts = {}) {
  assertCanWork('항차 삭제');   // 3.60-19 (감사 E1): 화면은 단추를 숨기지만 진짜 문지기는 쓰는 자리(3.51)
  if (!opts.archived) await _trashCopy(voyageKey, '', '항차');
  await remove(voyageRef(voyageKey));
}

// M3.4.2: 양하 또는 선적 한 모드만 삭제 (다른 모드는 유지)
// 사용 예: 같은 항차에 양하/선적 둘 다 있는데 양하만 삭제
export async function fbDeleteSection(voyageKey, mode, opts = {}) {
  if (mode !== 'discharge' && mode !== 'loading') {
    throw new Error('mode must be discharge or loading');
  }
  assertCanWork(mode === 'loading' ? '선적 삭제' : '양하 삭제');   // 3.60-19 (감사 E1)
  if (!opts.archived) await _trashCopy(voyageKey, mode, mode === 'loading' ? '선적' : '양하');
  await remove(ref(db, `voyages/${voyageKey}/${mode}`));
}

//  ★ 3.51 문지기 — **조회만은 아무 작업을 할 수 없다. 보기만 한다.** (검수사 2026-09-15 확정)
//    화면에도 안내를 두지만 진짜 문지기는 **쓰는 자리**인 여기다 — 화면 게이트만 두면 옆길(누락 완료·«둘 다 완료»·모달 안쪽)로 들어온다.
//    실측으로 게이트가 빠져 있던 세 자리(BigResultCard 누락 완료·양쪽 «둘 다 완료»)도 이 한 줄로 같이 닫힌다.
//    ⚠ 조용히 넘기지 않는다 — 던져서 호출부가 사람에게 말하게 한다(`err.viewOnly` 로 구분).
function assertCanWork(what) {
  if (!isViewOnlyNow()) return;
  const e = new Error(workGateText(what));
  e.viewOnly = true;
  //  ★ 호출부 중에는 catch 가 없거나 «저장 실패» 로만 말하는 자리가 많다(감사 실측 25곳). 25곳을 고치는 대신
  //    **던지기 직전에 한 번 알린다** — App 이 받아 띠로 보여 준다(규범 §4-3 «조용히 실패하는 코드 금지»).
  try { window.dispatchEvent(new CustomEvent('viewOnlyBlocked', { detail: { what: what || '작업', message: e.message } })); } catch (x) { /* 브라우저 밖(연막·노드)에서는 알릴 화면이 없다 */ }
  throw e;
}

//  ★ 5.12 문지기 — **관리자는 검수 작업 기록을 남기지 않는다**(검수사 2026-11-18 «관리자로 들어 가서 앱 상태를 점검 하려고 작업시작을 누르고 장비를 선택했을떄 제이름과 제가 작업한걸로 기록되지 않아야 합니다»).
//    조회만은 assertCanWork 가 먼저 막는다(같은 띠 알림). 관리자의 수정·자료 등록(업로드·자리 수정·완료 취소·보고 고치기…)은 이 문지기를 부르지 않아 그대로 열려 있다.
//  ★ 5.54 임원진 문지기 — 임원진은 «조회·출력만»(검수사 2026-12-14). 조회만 수석에게는 열려 있던 옆길(미르·검색창 호기 등록·갱 수·작업 시작 시각·
//    호기 이동·항차 정보·베이사전·실 구간·데미지 예약)도 임원진에게는 닫는다. 수석·검수원 동작은 그대로다(이 함수는 isExecOnly 일 때만 막는다).
function _execNow() {
  let me = '';
  try { me = activeChoiceName() || getMeToday() || ''; } catch (e) { me = ''; }
  return !!me && isExecOnly(me);
}
function assertNotExec(what) {
  if (!_execNow()) return;
  const e = new Error(`👔 임원진은 보기·출력만 됩니다 — ${what || '이 작업'}은 할 수 없습니다.`);
  e.viewOnly = true;
  try { window.dispatchEvent(new CustomEvent('viewOnlyBlocked', { detail: { what: what || '작업', message: e.message } })); } catch (x) { /* 브라우저 밖(연막·노드)에서는 알릴 화면이 없다 — 던지는 것으로 충분 */ }
  throw e;
}

function assertCanRecordWork(what) {
  assertCanWork(what);
  if (!isAdminNow()) return;
  const e = new Error(adminWorkGateText(what));
  e.viewOnly = true;   // 호출부가 조회만과 같은 길(e.viewOnly → 문구 그대로)로 사람에게 말한다
  e.adminOnly = true;
  //  5.26: detail.adminOnly — 검수사 관리자가 배 화면에 있으면 App 이 띠 대신 그 자리 호기 창
  try { window.dispatchEvent(new CustomEvent('viewOnlyBlocked', { detail: { what: what || '작업', message: e.message, adminOnly: true } })); } catch (x) { /* 브라우저 밖(연막·노드)에서는 알릴 화면이 없다 */ }
  throw e;
}

//  ★ 3.53 문지기 — **POD 확정은 검수사·수석만 한다.** (검수사 2026-09-16 «일반 검수사가 아니고 저랑 수석만 가능하게»)
//    ⚠ 진짜 문지기는 **쓰는 자리**인 여기다. 화면에서 단추를 감추는 것은 보조다 — 3.51 에서
//      화면만 막았더니 옆길(모달 안쪽·누락 완료)로 들어온 것이 실측됐다(규범 §4-4 «입구에 문지기»).
//    ⚠ `canOpenChief` 를 쓰지 않는다 — 그것은 «화면을 여는 권한» 이라 개발용 접근자까지 열린다.
//      되돌릴 수 없고 **대수를 바꾸는** 행위라 `isChief || isOwnerName` 만 통과시킨다(staffList.js 주석이 못박은 바).
//    ⚠ 조용히 넘기지 않는다 — 던져서 호출부가 사람에게 말하게 한다(`err.chiefOnly` 로 구분).
function assertChief(what, by) {
  const who = String(by || getMeToday() || '').trim();
  if (isChief(who) || isOwnerName(who)) return;
  const e = new Error(`${what || '이 작업'} 은 수석·검수사만 할 수 있습니다.`);
  e.chiefOnly = true;
  try { window.dispatchEvent(new CustomEvent('chiefOnlyBlocked', { detail: { what: what || '작업', message: e.message } })); } catch (x) { /* 브라우저 밖(연막·노드)에서는 알릴 화면이 없다 */ }
  throw e;
}

export async function fbUpdateVoyageInfo(voyageKey, patch) {
  if (_execNow()) { console.info('[5.54] 임원진 기기 — 항차 정보 쓰기 건너뜀(보기·출력만)', voyageKey, Object.keys(patch || {})); return; }   // 자동 정비 쓰기도 지나가므로 띠를 띄우지 않고 건너뛴다(다른 기기가 같은 일을 한다)
  //  ★ 3.51 — 이 함수는 자료 업로드·항차 관리도 쓴다. 그래서 **작업 설정 칸이 들어올 때만** 막는다(검수사 «조회만으로는 아무 작업을 할수 없습니다»).
  //    berthSide·seqRowFrom 은 그 배 검수원의 작업 순서를 통째로 바꾸고, hatchDone·gangs·craneCrew·status 는 작업 기록이다.
  if (patch && typeof patch === 'object'
      && ['berthSide', 'berthSidePick', 'seqRowFrom', 'hatchDone', 'gangs', 'gangsBy', 'craneCrew', 'workStart', 'status', 'startedAt', 'endedAt'].some((k) => Object.keys(patch).some((pk) => pk === k || pk.startsWith(k + '/')))) {   // 4.86-02: «hatchDone/18» 같은 한 칸 경로도 같은 문지기
    assertCanWork('작업 설정 변경');
  }
  await update(ref(db, `voyages/${voyageKey}/info`), patch);
}
//  5.31-01 (감사 중) — 작업 보고 창의 해치 표시(hatchDone)처럼 «기다리면 창이 멈추는» 자리에서만 쓴다. 문지기·쓰기는 fbUpdateVoyageInfo 와 같고 기다림만 _ackOrQueue(8초).
//    fbUpdateVoyageInfo 자체는 그대로 둔다 — 업로드·항차 관리 등 28곳이 «저장이 끝난 뒤» 를 전제로 이어 간다.
export async function fbUpdateVoyageInfoAck(voyageKey, patch, what = '항차 정보') {
  if (patch && typeof patch === 'object'
      && ['berthSide', 'berthSidePick', 'seqRowFrom', 'hatchDone', 'gangs', 'gangsBy', 'craneCrew', 'workStart', 'status', 'startedAt', 'endedAt'].some((k) => Object.keys(patch).some((pk) => pk === k || pk.startsWith(k + '/')))) {
    assertCanWork('작업 설정 변경');
  }
  return _ackOrQueue(update(ref(db, `voyages/${voyageKey}/info`), patch), what);
}

// TallyOne 1.54: **풀 컨테이너 시퀀스 작업인지는 항차 속성이다.** (검수사 확정 2026-08-12)
//   원문 — *"선적을 하기 전에 묻습니다. 풀 컨테이너 시퀀스 작업인지 아닌지를.
//   엠티는 안 묻는 이유는 포트만 바뀌지 않으면 언제든 액츄얼이 가능하기 때문입니다."*
//   앞선 판은 자연어 탭의 자동/수동(`opts.actualWork`)을 시퀀스/액츄얼로 잘못 읽었다.
//   자동/수동은 **가이드를 받을지 말지**이고, 시퀀스/액츄얼은 **일항사가 정하는 적재 방침**이다. 별개다.
//   ⛔ info 는 PATCH 원칙이다 — 통째 교체 금지(수집기가 채운 필드가 증발한다).
//   값이 없으면 4.26-03 부터 **전체 시퀀스**로 본다(fbReassignContainerPosition — 검수사 2026-10-14 «기본은 전체 시퀀스로 갑니다»).
//   읽기는 따로 두지 않는다 — 화면은 이미 항차 구독으로 `info` 를 통째로 받는다.
//  4.87-10: 쓰기 함수 fbSetSeqFull 삭제 — 저장소 전체 호출 0건(1.55 부터 seqMode 로 쓴다). 읽기 쪽 info.seqFull 하위호환·needConfirm:'seqFull' 분기는 그대로 산다.

// ── TallyOne 1.55: **작업 모드는 두 갈래가 아니라 세 갈래다.** ──────────────
//   1.54 의 `seqFull` 은 참/거짓 둘뿐이라 *"풀만 시퀀스"* 와 *"풀·엠티 둘 다 시퀀스"* 를 구분 못 했다.
//   `info.seqMode` 로 셋을 명시한다:
//     · 'fullSeq'     — 풀·엠티 **둘 다** 시퀀스. 남의 계획 자리를 뺏으려면 풀이든 엠티든 되묻는다.
//     · 'fullOnlySeq' — **풀만** 시퀀스(엠티는 액츄얼). 1.54 의 `seqFull:true` 와 같은 뜻이다.
//     · 'allActual'   — 풀·엠티 **둘 다** 액츄얼. 안 묻고 바로 내준다.
//   ⛔ info 는 PATCH 원칙이다 — 통째 교체 금지(수집기가 채운 필드가 증발한다).
export const SEQ_MODES = ['fullSeq', 'fullOnlySeq', 'allActual'];

// 하위호환 읽기 — 옛 항차는 `seqMode` 가 없고 `seqFull` 만 있다.
//   `seqFull===true → 'fullOnlySeq'`, `false → 'allActual'`, 둘 다 없으면 **미정(null)**.
//   ⚠ 미정을 여기서 임의로 메우지 않는다 — "안 물어봤다"와 "액츄얼로 답했다"는 다른 상태다.
//     안 막는 쪽(액츄얼)으로 볼지는 **쓰는 쪽**이 정한다.
export function resolveSeqMode(info) {
  if (!info) return null;
  const m = String(info.seqMode || '').trim();
  if (SEQ_MODES.includes(m)) return m;
  const v = info.seqFull;
  if (v === true || v === 'true' || v === 1) return 'fullOnlySeq';
  if (v === false || v === 'false' || v === 0) return 'allActual';
  return null;
}

// 저장 — 세 갈래를 `info/seqMode` 에 쓰고, 옛 화면·옛 코드가 읽는 `seqFull` 도 같이 맞춘다.
//   `fullSeq`·`fullOnlySeq` → `seqFull:true` / `allActual` → `seqFull:false`.
//   (`seqFull` 하나만 보는 곳은 「시퀀스인가 아닌가」만 알면 되므로 이 대응으로 손실이 없다.)
// 1.56 선박별 작업 모드 기억(ship_prefs/{선박약자}/seqMode — fbSetShipSeqPref·fbGetShipSeqPref)은 4.26-03 에서 지웠다 — 질문 카드가 없어져 쓰는 곳이 없다
//   (검수사 2026-10-14 «이화면을 없애주세요 기본은 전체 시퀀스로 갑니다»). 보관소의 옛 ship_prefs 값은 남아 있어도 아무도 읽지 않는다.
export async function fbSetVoyageSeqMode(voyageKey, mode3, by) {
  if (!voyageKey) return;
  const m = SEQ_MODES.includes(String(mode3)) ? String(mode3) : null;
  if (!m) throw new Error(`seqMode must be one of ${SEQ_MODES.join('|')} — got ${mode3}`);
  await update(ref(db, `voyages/${voyageKey}/info`), {
    seqMode: m,
    seqFull: (m !== 'allActual'),   // 하위호환 — 옛 화면이 이 값을 읽는다
    seqFullAt: Date.now(),
    seqFullBy: by || '',
  });
}

//  ★ 2.68 (검수사 확정 2026-08-27 «SWTD 갱배분은 3갱으로 하시면 편할듯 합니다»):
//    갱 수는 **항차마다 근무배정으로 정해진다** — 앱 기본 2갱을 매번 «3갱이면» 으로 덮어 물어야 했다.
//    한 번 정해 두면 브리핑·갱 배분·내 몫 계산이 전부 그 수로 나온다.
export async function fbSetVoyageGangs(voyageKey, n, by, shiftKey = '') {
  assertNotExec('갱 수 등록');   // 5.54
  if (!voyageKey) return;
  const g = Math.min(4, Math.max(1, parseInt(n, 10) || 0));
  if (!g) throw new Error(`gangs must be 1..4 — got ${n}`);
  //  2.69: 조를 대고 말했으면 **그 조에만**(«내일 주간 2갱»), 안 댔으면 이 항차 기본값.
  //    조 키는 「MM-DD 주간|야간」 — 점(.)·#·$·[·] 를 안 쓰므로 RTDB 키로 그대로 쓸 수 있다.
  const patch = shiftKey
    ? { [`gangsShift/${shiftKey}`]: g, gangsAt: Date.now(), gangsBy: by || '' }
    : { gangs: g, gangsAt: Date.now(), gangsBy: by || '' };
  await update(ref(db, `voyages/${voyageKey}/info`), patch);
  logWork('갱 수 등록', { voyageKey, mode: '' });
  return g;
}

//  ★ 2.73: 말로 알린 **작업 시작 시각**을 항차에 적어 둔다(배정목록·터미널이 아직 모를 때).
//    ⚠ 수집기가 채우는 `workStartAt` 은 건드리지 않는다 — 그것이 오면 그것이 정본이다.
//  ★ 2.74: `cranes` 는 **맨 뒤 선택 인자**다 — 안 넘기면 종전과 똑같이 동작한다(호출부 셋 그대로).
//    호기별 시작을 받으면 ①호기마다 시각을 적고(info.craneStart) ②그중 **가장 이른 것**을
//    항차 시작(workStartManual)으로 삼고 ③**호기 수 = 갱 수**를 그 시각이 속한 조에 적는다.
//    ⛔ 수집기 workStartAt(터미널 정본)은 안 건드린다.
//  ★ 5.29-04 재감사 5 — «강풍 끝나고 16:30 작업 시작»·«점심 끝나고 13시부터 작업» 은 쉼 뒤 다시 하는 말이다. 이미 항차 시작(말로 알린 시작·터미널 시작)이
//    그 시각보다 앞에(24시간 안) 적혀 있으면 true(STMJ 2675E 2026-11-28 — 10:30 시작이 15:45 로 덮인 일과 같은 종류). 읽기만 한다 · 시간 초과는 _withTimeout 이 알린다.
async function _startAlreadyBefore(voyageKey, ms) {
  const cur = await _withTimeout(get(ref(db, `voyages/${voyageKey}/info`)), '항차 시작 읽기');
  const ci = (cur && cur.val()) || {};
  const toMs = (x) => { const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(String(x || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).getTime() : 0; };
  return [toMs(ci.workStartManual), toMs(ci.workStartAt)].some((x) => x > 0 && x < ms && ms - x < 24 * 3600000);
}
export async function fbSetVoyageWorkStart(voyageKey, ms, by, cranes = null, opts = {}) {
  assertNotExec('작업 시작 시각 등록');   // 5.54
  if (!voyageKey || !ms) return;
  if (opts && opts.afterBreak && await _startAlreadyBefore(voyageKey, ms)) return null;   // ★ 5.29-04 재감사 5 — 쉼 끝 말은 앞선 항차 시작을 덮지 않는다(null)
  const p2 = (n) => String(n).padStart(2, '0');
  const fmt = (x) => { const d = new Date(x); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
  const list = Array.isArray(cranes) ? cranes.filter((c) => c && c.no && c.ms) : [];
  const patch = { workStartManual: fmt(ms), workStartManualAt: Date.now(), workStartManualBy: by || '' };
  if (list.length) {
    const cs = {}; list.forEach((c) => { cs[String(c.no)] = fmt(c.ms); });
    patch.craneStart = cs;
    patch.craneStartBy = by || '';
    patch[`gangsShift/${shiftGangKey(currentShift(ms))}`] = list.length;
  }
  await update(ref(db, `voyages/${voyageKey}/info`), patch);
  logWork('작업 시작 시각 등록', { voyageKey, mode: '' });
  return list.length ? list.map((c) => `${c.no}호기 ${fmt(c.ms).slice(11)}`).join(' · ') : fmt(ms);
}

//  ★ 5.14 — 말로 알린 «N호기 (시각) 배로 이동» 을 적는다(검수사 2026-11-19 «앱이 적어야 합니다»). 판정은 craneShipMove.shipMovePlanOf 한 벌.
//    ①옮긴 배 info.craneStart/{N} = 그 시각 ②옮긴 배에 그 조 그 호기 등록이 없으면 떠난 배의 그 호기 검수원을 따라 적는다(src 'follow' · from)
//    ③떠난 배가 아직 앱 작업 목록에 있으면 그 호기 등록에 leftAt·to 를 붙인다(갱 수에서 빠짐). 루트 update 한 번 — 반쪽 기록 없음.
//    조 등록(fbSetVoyageCraneCrew)과 같은 관리 기록이라 문지기를 두지 않는다(3.51-01). workStartManual 은 건드리지 않는다(이미 시작한 배의 시작을 뒤로 밀지 않게).
export async function fbMirCraneShipMove(plan, by) {
  assertNotExec('호기 이동');   // 5.54
  if (!plan || !plan.ok || !plan.targetKey || !plan.no) return null;
  const p2 = (n) => String(n).padStart(2, '0');
  const fmt = (x) => { const d = new Date(x); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
  const T = `voyages/${plan.targetKey}/info`;
  const eq = `${plan.no}호기`;
  const patch = {};
  if (plan.ms) { patch[`${T}/craneStart/${plan.no}`] = fmt(plan.ms); patch[`${T}/craneStartBy`] = by || ''; }
  if (plan.needCrew && plan.name) {
    //  감사 하9 — 지금 서버 값을 확실히 읽고(시간 초과면 던진다) 비어 있을 때만 적는다. 그 사이 다른 기기가 직접 등록했으면 덮지 않는다.
    const cur = await _withTimeout(get(ref(db, `${T}/craneCrew/${plan.shiftKey}/${eq}`)), '호기 등록 읽기');
    if (!cur.exists()) patch[`${T}/craneCrew/${plan.shiftKey}/${eq}`] = { name: plan.name, at: plan.ms || Date.now(), ...(plan.ms ? { wat: Date.now() } : {}), by: by || '', src: 'follow', from: plan.originKey || '', ...(plan.lastAtOrigin ? { fromLastAt: plan.lastAtOrigin } : {}) };
  }
  if (plan.returning) {   // 감사 중7 — 떠났던 배로 돌아옴: 이 배 등록의 떠난 표시를 지운다
    patch[`${T}/craneCrew/${plan.shiftKey}/${eq}/leftAt`] = null;
    patch[`${T}/craneCrew/${plan.shiftKey}/${eq}/to`] = null;
  }
  if (plan.leftOrigin && plan.originKey) {
    const O = `voyages/${plan.originKey}/info/craneCrew/${plan.shiftKey}/${eq}`;
    const la = plan.leftAtOrigin || plan.ms || Date.now();
    //  감사 하9 — 등록이 문자열(이름만)이면 하위 경로를 쓰면 이름이 사라진다 — 통째로 바꿔 이름을 남긴다
    if (plan.originRegIsString) patch[O] = { name: plan.name, leftAt: la, to: plan.targetKey };
    else { patch[`${O}/leftAt`] = la; patch[`${O}/to`] = plan.targetKey; }
  }
  if (!Object.keys(patch).length) return null;
  await _ackOrQueue(update(ref(db), patch), '미르 호기 이동');
  logWork('호기 이동', { voyageKey: plan.targetKey, mode: '' });
  return patch;
}

//  ★ 3.8 (검수사 2026-09-05 «미르에게 “OWBH 1호기 이인철 3호기 최관식” 이렇게 불러주면 앱에 등록해주기»):
//    **호기–검수원을 조 단위로 항차에 적는다.** `info.craneCrew/{MM-DD 주간|야간}/{N호기} = { name, at }`.
//    조 키는 갱 수(`gangsShift`)와 같은 벌(utils.crewShiftKey). 같은 조·같은 호기를 다시 말하면 뒤엣것으로 덮는다(PATCH — 다른 호기·다른 조는 그대로).
//    ⚠ 등록자는 적지 않는다(검수사 «등록자는 등록할 필요가 없습니다»). `at` 은 등록 시각 — 집계가 연도를 여기서 얻는다.
//    ⚠ 키를 «N호기» 로 두는 이유 — «1»·«2» 같은 숫자 키는 RTDB 가 배열로 돌려줘(실측 craneStart) 읽는 쪽이 갈린다.
//  ⚠ 3.51-01 (검수사 2026-09-15 «방금 미르에게 작업자 등록했는데 왜 적용이 안된건지») — 여기에는 문지기를 두지 않는다.
//    이것은 «내가 하는 검수 작업» 이 아니라 **누가 어느 호기에 있는지·언제 시작했는지를 적는 관리 기록**이다.
//    검수사·수석이 현장을 돌며 조회만으로 등록하는 바로 그 일이라, 막으면 관리가 멈춘다(실측 — 네 항차 craneCrew 전부 빈칸).
//    조회만이 작업량에 안 섞이는 것은 완료·보고 쪽 문지기가 이미 지킨다.
//  ★ 5.26 관리자로 돌아가기 — 검수사 2026-11-27 07:45 «관리자 모드에서 작업자 모드로 상황에 따라 그자리에서 아무문제없이 바꿀수 있게».
//    그 조 내 등록 칸을 지우지 않고 떠난 표시(leftAt · admin)만 붙인다 — 그때까지 한 완료·보고·봉인자 이름은 그대로 남고(조 등록 이력),
//    갱 수(leftAt 이후 뺌)·관리자 작업 선박 판정(adminWorkOf — leftAt 이면 작업자 아님)·호기 단추(빈 호기)는 떠난 것으로 읽는다. 다시 호기를 누르면 칸을 새로 써 떠난 표시가 지워진다.
//  ★ 5.26 관리자로 돌아가기 — 검수사 2026-11-27 07:45 «관리자 모드에서 작업자 모드로 상황에 따라 그자리에서 아무문제없이 바꿀수 있게».
//    그 조 내 등록 칸을 지우지 않고 떠난 표시(leftAt · leftAs 'admin')만 붙인다 — 그때까지 한 완료·보고·봉인자 이름은 그대로 남고,
//    그 뒤는 crewSegmentAt 이 그 호기를 사람 없음으로 돌려주며(X-RAY 봉인자·조별 통계), 갱 수·관리자 작업 선박·호기 단추·배 이동 판정은 등록 없음으로 읽는다.
//    감사 중3 — 칸마다 서버 값을 다시 읽어 이름이 아직 나일 때만 쓴다(그 사이 남이 등록한 칸에 떠난 표시를 붙이지 않게) · 시간 제한.
export async function fbLeaveCraneAsAdmin(voyageKey, shiftKey, name, keep = '') {   // 5.85-01 keep = 떠난 표시를 붙이지 않을 칸(방금 받은 호기)
  const me = String(name || '').trim();
  if (!voyageKey || !shiftKey || !me) return 0;
  const base = `voyages/${voyageKey}/info/craneCrew/${shiftKey}`;
  const snap = await _withTimeout(get(ref(db, base)), '관리자로 돌아가기(호기 등록 읽기)');
  const cc = (snap && snap.exists() && snap.val()) || {};
  const now = Date.now(); let n = 0;
  for (const k of Object.keys(cc)) {
    const v = cc[k]; const nm = v && typeof v === 'object' ? String(v.name || '').trim() : String(v || '').trim();
    if (k === keep || nm !== me || (v && typeof v === 'object' && Number(v.leftAt) > 0)) continue;
    const r = await _withTimeout(runTransaction(ref(db, `${base}/${k}`), (cur) => {
      const cn = cur && typeof cur === 'object' ? String(cur.name || '').trim() : String(cur || '').trim();
      if (cn !== me || (cur && typeof cur === 'object' && Number(cur.leftAt) > 0)) return undefined;   // 그 사이 바뀜 — 쓰지 않는다
      return typeof cur === 'object' ? { ...cur, leftAt: now, leftAs: 'admin' } : { name: me, leftAt: now, leftAs: 'admin' };
    }), '관리자로 돌아가기(떠난 표시)');
    if (r && r.committed) n += 1;
  }
  return n;
}
//  ★ 5.26 그 자리에서 작업자로 — 호기 단추(AdminWorkStart)가 부른다. 감사 중2·중4:
//    ① 쓰기 직전에 서버의 그 칸을 다시 읽어(트랜잭션) 남의 이름이 있으면 거절한다 — 빈 칸·내 칸·내가 관리자로 떠난 칸만 쓴다(남이 다른 배로 옮긴 칸은 그 사람 기록이라 덮지 않는다).
//    ② 같은 조에 다른 배에 남은 내 등록에는 떠난 표시를 붙인다(두 배에 유령 등록이 남지 않게).
//    기기 호기(gm_equip_no)도 이 호기로 맞춘다(4.56-04 와 같은 뜻).
export async function fbClaimCraneAsAdmin(voyageKey, shiftKey, no, name, otherVoyageKeys = []) {
  const me = String(name || '').trim(); const k = `${no}호기`;
  if (!voyageKey || !shiftKey || !me || !(no >= 1 && no <= 9)) throw new Error('등록할 내용이 없습니다');
  let other = '';
  const r = await _withTimeout(runTransaction(ref(db, `voyages/${voyageKey}/info/craneCrew/${shiftKey}/${k}`), (cur) => {
    const nm = cur && typeof cur === 'object' ? String(cur.name || '').trim() : String(cur || '').trim();
    const adminLeft = cur && typeof cur === 'object' && cur.leftAs === 'admin';
    if (nm && nm !== me && !adminLeft) { other = nm; return undefined; }
    return { name: me, at: Date.now() };
  }, { applyLocally: false }), '호기 등록');   // 5.26 재감사 중B: 서버가 받아들인 뒤에만 화면이 작업자로 바뀐다(먼저 바뀌어 하던 일이 기록된 뒤 되돌려지는 틈 없음)
  if (!r || !r.committed) throw new Error(other ? `${k}는 이 조에 ${other} 님이 등록돼 있습니다` : '호기 등록이 서버에 반영되지 않았습니다');
  logWork('호기 등록', { voyageKey, mode: '' });
  try { const was = getEquipNumber(); setEquipNumber(k, { voyageKey, by: me }); if (was !== k) { window.dispatchEvent(new CustomEvent('equipChanged', { detail: k })); } } catch (e) { console.warn('[5.26] 기기 호기 맞춤 실패', e); }   // 재감사 중B: 다른 배 정리보다 먼저
  await _leaveMyOldCranes(voyageKey, shiftKey, k, me, otherVoyageKeys);
  return k;
}
//  ★ 5.85-01 호기를 옮기면 내 옛 등록(같은 배의 다른 호기 · 다른 배)에 떠난 표시 — 헛등록이 남지 않게. 새 칸은 이미 섰으므로 실패는 던지지 않고 알린다.
async function _leaveMyOldCranes(voyageKey, shiftKey, keep, me, otherVoyageKeys) {
  try { await fbLeaveCraneAsAdmin(voyageKey, shiftKey, me, keep); }
  catch (e) { console.warn('[5.85-01] 옛 호기 등록에 떠난 표시 실패', e); _writeNotice(`${keep}로 옮겼지만 옛 호기 등록이 남았을 수 있습니다 — 연결을 확인해 주세요.`); }
  for (const ok of (otherVoyageKeys || [])) {
    if (!ok || ok === voyageKey) continue;
    try { await fbLeaveCraneAsAdmin(ok, shiftKey, me); } catch (e) { console.warn('[5.26] 다른 배 내 등록에 떠난 표시 실패', ok, e); }
  }
}

export async function fbSetVoyageCraneCrew(voyageKey, shiftKey, crew) {
  assertNotExec('호기 검수원 등록');   // 5.54
  if (!voyageKey || !shiftKey) return null;
  const list = (Array.isArray(crew) ? crew : []).filter((c) => c && c.no >= 1 && c.no <= 9 && String(c.name || '').trim());
  if (!list.length) return null;
  const now = Date.now();
  const by = String(_storage.get(SK.activeInspector) || '').trim();
  const patch = {};
  list.forEach((c) => { patch[`craneCrew/${shiftKey}/${c.no}호기`] = { name: String(c.name).trim(), at: now, by, src: 'mir' }; });   // 5.66: 출처 — 종전엔 없어서 호기 단추 등록과 구별이 안 되고, 로그인 안 한 사람은 상황판에서 이름이 숨었다(검수사 2026-12-23 «1호기 이종현 3호기 이형출을 넣었는데»). fbSetCrewTimed 와 같은 꼴
  await update(ref(db, `voyages/${voyageKey}/info`), patch);
  logWork('호기 등록', { voyageKey, mode: '' });
  //  4.56-04 (검수사 2026-10-30 «04:00정도에 미르에게 1호기 2호기로 바뀌었답니다 이야기 했는데 4호기로 계속작업됨»)
  //    조 등록은 명단만 적고 기기의 작업 호기(gm_equip_no)는 안 바꿔서, 완료가 옛 호기로 계속 찍혔다.
  //    지금 조 등록에 내 이름이 정확히 한 호기에만 있으면 헤더·완료·보고가 쓰는 그 호기로 맞춘다(같은 이름이 둘이면 건드리지 않는다).
  try {
    const me = String(_storage.get(SK.activeInspector) || '').trim();
    const mine = me ? list.filter((c) => String(c.name).trim() === me) : [];
    if (mine.length === 1 && shiftKey === crewShiftKey(undefined, now, 0).key) {
      const n = `${mine[0].no}호기`;
      const was = getEquipNumber(); setEquipNumber(n, { voyageKey, by: me });   // 5.67-01: 새로고침 뒤에도 이 호기로
      if (was !== n) window.dispatchEvent(new CustomEvent('equipChanged', { detail: n }));
    }
  } catch (e) { console.warn('[4.56-04] 조 등록 뒤 기기 호기 맞춤 실패', e); }
  return list.map((c) => `${c.no}호기 ${String(c.name).trim()}`).join(' · ');
}

//  ★ 5.22 시각이 붙은 교대를 적는다 — 판정은 crewTimed.timedCrewPlanOf 한 벌(조 밖·거꾸로·너무 먼 시각이면 null, 아무것도 안 씀).
//    ①처음 등록(base)은 그 조 시작 시각으로 적는다(«지금» 으로 적으면 뒤 교대 기록보다 늦어 교대를 덮는다 — utils.mergeCrewPoolLog eff)
//    ②교대는 info.crewPoolLog/{ms}_{N} = { at, equip, name, from, by, src:'mir', plan? } — 5.16 공동 담당이 바꾼 시각과 같은 자리·같은 판정.
//    앱에 로그인하지 않은 사람도 이름이 그 시각부터 붙는다(검수사 2026-11-23 «앱에 등록을 못하더라도 기록은 그렇게 될수있어야 합니다»).
//    루트 update 한 번 — 반쪽 기록 없음. 조 등록과 같은 관리 기록이라 문지기를 두지 않는다(3.51-01).
//  화면 다섯 곳이 같은 길로 적게 하는 입구 — 그 배 info(조 등록·교대 기록)를 서버에서 확실히 읽고(시간 초과면 던진다) 판정(timedCrewPlanOf)은 여기서 한 번.
//    판정이 거절(앞사람 모름·조 밖·같은 사람)이면 아무것도 안 쓰고 null — 엔진 답도 같은 판정이라 «적을게요» 를 안 한다.
export async function fbSaveTimedCrew(voyageKey, timed, by = null) {
  assertNotExec('교대 등록');   // 5.54
  if (!voyageKey || !timed) return null;
  const who = by != null ? by : String(_storage.get(SK.activeInspector) || '').trim();
  const snap = await _withTimeout(get(ref(db, `voyages/${voyageKey}/info`)), '교대 기록 전 배 정보 읽기');
  const reps = await _withTimeout(get(ref(db, `voyages/${voyageKey}/reports`)), '교대 기록 전 보고 읽기');   // 5.68: 호기 이동 보고로 옮겨 온 사람이 앞사람이다
  if (otherShipAsk(timed, voyageKey, { info: snap.exists() ? snap.val() : {} })) return null;   // 5.68: 다른 배 이름을 붙인 교대 말 — 엔진 답이 왜인지 말한다
  const plan = timedCrewPlanOf(timed, Date.now(), snap.exists() ? snap.val() : {}, { reports: (reps && reps.exists() && reps.val()) || {} });
  return (await fbSetCrewTimed(voyageKey, plan, who)) == null ? null : plan;   // 5.68: 적은 것을 돌려준다 — 화면은 이것으로 답 글을 만든다(아무것도 안 적었으면 null)
}
//  ①그 조 처음 상태(start)와 다른 호기 등록(keep)을 모두 조 시작 시각으로 적는다 — 늦게 적힌 등록 시각에서 교대가 되돌아가지 않게(utils.craneCrewOf regAt · mergeCrewPoolLog eff)
//  ②교대는 info.crewPoolLog/{ms}_{N} = { at, equip, name, from, by, src:'mir', plan? } — 5.16 공동 담당이 바꾼 시각과 같은 자리·같은 판정(utils.mergeCrewPoolLog).
//  ③다시 말해 바뀐 그 호기의 옛 예정(plan)은 지운다(drop). 루트 update 한 번 — 반쪽 기록 없음.
//    앱에 로그인하지 않은 사람도 이름이 그 시각부터 붙는다(검수사 2026-11-23 «앱에 등록을 못하더라도 기록은 그렇게 될수있어야 합니다»).
//    조 등록과 같은 관리 기록이라 문지기를 두지 않는다(3.51-01).
export async function fbSetCrewTimed(voyageKey, plan, by) {
  if (!voyageKey || !plan || !plan.ok) return null;
  const I = `voyages/${voyageKey}/info`;
  const patch = {}, wat = Date.now();   // 5.67-01 (02b) wat = 실제로 적은 시각 — at 은 조 시작·교대 시각이라 «고른 호기와 어느 쪽이 늦나»를 못 가린다(utils.myCraneOf 만 읽는다). 다른 호기 칸(keep)은 처음 적은 시각을 지킨다(wat · inAt)
  for (const [no, name] of Object.entries(plan.start || {})) if (name) patch[`${I}/craneCrew/${plan.shiftKey}/${no}호기`] = { name, at: plan.shiftStart, by: by || '', src: 'mir', wat };
  for (const k of plan.keep || []) patch[`${I}/craneCrew/${plan.shiftKey}/${k.no}호기`] = { name: k.name, at: plan.shiftStart, by: by || '', src: k.src != null ? k.src : 'mir', ...(k.wat ? { wat: k.wat } : {}), ...(k.inAt ? { inAt: k.inAt } : {}) };   // 5.35-05 감사 중-3: 다른 호기 등록은 원래 출처 그대로(호기 단추 등록이 «미르» 로 바뀌면 로그아웃해도 이름이 남는다)   // 이름만 적힌(문자열) 등록도 이름을 잃지 않게 통째로
  for (const x of plan.items || []) patch[`${I}/crewPoolLog/${x.ms}_${x.no}`] = { at: x.ms, equip: `${x.no}호기`, name: x.name, from: x.from || '', by: by || '', src: 'mir', wat, ...(x.plan ? { plan: true } : {}) };
  for (const k of plan.drop || []) patch[`${I}/crewPoolLog/${k}`] = null;
  if (!Object.keys(patch).length) return null;
  await _ackOrQueue(update(ref(db), patch), '미르 교대 기록');
  logWork('호기 교대 등록', { voyageKey, mode: '' });
  return (plan.items || []).length;
}

//  ★ 5.16 호기 공동 담당 등록·해제 — 검수사 2026-11-20 «OBWH는 2갱인데 3명이 교대로 작업 합니다» · «그런데 등록할 방법이 없습니다. 할떄마다 바꿔야 하는데».
//    미르에게 «OBWH 공동 이종부 박진우 이형출» 한 번 → `info.crewPool = { names:[…], at }`. 배가 떠날 때까지 산다(조 구분 없음). «공동 해제» → 지운다.
//    바뀐 시각 기록(crewPoolLog)은 해제해도 남긴다 — 그 동안의 터미널 반영분 이름이 그 기록으로 붙는다(utils.mergeCrewPoolLog).
//    ⚠ 등록자는 적지 않는다(3.8 «등록자는 등록할 필요가 없습니다»). 관리 기록이라 조회만·관리자도 적는다(fbSetVoyageCraneCrew 와 같은 판단).
export async function fbSetCrewPool(voyageKey, pool) {
  assertNotExec('호기 검수원 등록');   // 5.54
  if (!voyageKey || !pool) return null;
  if (pool.clear) { await update(ref(db, `voyages/${voyageKey}/info`), { crewPool: null }); logWork('호기 공동 담당 풀기', { voyageKey, mode: '' }); return ''; }
  const names = [...new Set((Array.isArray(pool.names) ? pool.names : []).map((x) => String(x || '').trim()).filter(Boolean))];
  if (names.length < 2) return null;
  await update(ref(db, `voyages/${voyageKey}/info`), { crewPool: { names, at: Date.now() } });
  logWork('호기 공동 담당 등록', { voyageKey, mode: '' });
  return names.join(' · ');
}
//  ★ 5.16 공동 담당 넘겨받기 — 공동 담당끼리는 호기를 막지 않는다. 그 호기를 누르면 바로 내 것이 되고, 쥐고 있던 사람은 «교대 받음» 표시로 호기를 놓는다(4.85 와 같은 표시).
//    검수사 확정 2026-11-20 «바꿔 주는 사람이 그 호기만 누르면 바로 넘어감 → 바뀐 시각 기록 → 터미널 반영분도 그 시각 사람 이름» · «이대로 확정».
//    한 번에(멀티 경로) 쓴다 — 조 등록 칸(지금 상태 · pool:true 표식) + 바뀐 시각 한 줄(crewPoolLog) + 넘겨준 사람 표시 + 내 지정.
//    names = 그 배 공동 담당 명단(부르는 화면이 info.crewPool 에서 넘긴다). 내가 명단 밖이면 아무것도 안 쓴다(null).
export async function fbPoolTakeCrane(voyageKey, equip, me, holder = '', names = []) {
  assertCanRecordWork('호기 넘겨받기');   // 5.16 감사: 관리자·조회만은 적지 않는다
  const no = parseInt(String(equip || '').replace(/\D/g, ''), 10);
  const pool = (Array.isArray(names) ? names : []).map((x) => String(x || '').trim());
  if (!voyageKey || !me || !(no >= 1 && no <= 9) || !pool.includes(me)) return null;
  const now = Date.now();
  const eq = `${no}호기`;
  const sk = crewShiftKey(undefined, now, 0).key;
  const cur = (await _peekVal(ref(db, `voyages/${voyageKey}/info/craneCrew/${sk}`))) || {};
  const prev = String(holder || (cur[eq] && cur[eq].name) || '').trim();
  const patch = {};
  //  ⚠ 조 등록 원본(pool 없음)은 덮지도 지우지도 않는다 — 넘겨받기 전 실적의 주인이 그 등록이다(5.16 감사 지적).
  //    빈 칸이거나 공동 담당이 적은 칸만 바꾸고, 바꾼 시각은 crewPoolLog 가 맡는다(구간은 utils.mergeCrewPoolLog).
  const isOrig = (v) => v && typeof v === 'object' ? !v.pool : !!String(v || '').trim();
  if (!isOrig(cur[eq])) patch[`voyages/${voyageKey}/info/craneCrew/${sk}/${eq}`] = { name: me, at: now, pool: true };
  for (const [k, v] of Object.entries(cur)) if (k !== eq && v && typeof v === 'object' && v.pool && String(v.name || '').trim() === me) patch[`voyages/${voyageKey}/info/craneCrew/${sk}/${k}`] = null;   // 공동 담당 칸만 — 옮겨 간 옛 칸 비움
  if (prev !== me) patch[`voyages/${voyageKey}/info/crewPoolLog/${now}_${no}`] = { at: now, equip: eq, name: me, from: prev };
  if (holder && holder !== me && pool.includes(holder)) {
    patch[`inspectors/${holder}/relievedAt`] = now;
    patch[`inspectors/${holder}/relievedBy`] = me;
    patch[`inspectors/${holder}/relievedVoyage`] = voyageKey;
    patch[`inspectors/${holder}/relievedEquip`] = eq;
    patch[`inspectors/${holder}/relievedWhy`] = 'relieve';   // 5.23-03 감사: 지난 교대의 이유(장비 교체·잘못 누름)가 남아 넘겨받기 알림에 뜨지 않게
    patch[`inspectors/${holder}/workEquip`] = null;
    patch[`inspectors/${holder}/assignEquip`] = '';
  }
  patch[`inspectors/${me}/assignVoyage`] = voyageKey;
  patch[`inspectors/${me}/assignEquip`] = eq;
  patch[`inspectors/${me}/assignAt`] = now;
  await update(ref(db), patch);
  logWork('호기 넘겨받기', { voyageKey, mode: '' });
  return eq;
}

//  ★ 4.85 교대 — 검수사 2026-11-10 «교대 단추도 좋은 방법입니다. 3명이 근무중이면 두명중에 한명을 선택하고 교대할수 있으니 정확한 방법입니다»
//    내가 «from» 의 크레인을 이어받는다 = 조 등록(info.craneCrew/{조}/{N호기})을 내 이름으로 덮고, 내 기기 호기를 그 호기로 바꾼다.
//    from 의 명단 줄에는 «교대 받음» 표시(relievedAt·relievedBy·relievedVoyage·relievedEquip)를 남기고 그 사람의 호기를 비운다 —
//    그 사람 기기는 표시를 보고 호기를 놓은 뒤 다시 고르게 한다(App). 한 번에(멀티 경로) 써서 반쪽만 남지 않는다. 옛 4.72 «교대 메뉴는 만들지 않는다» 는 이 지시로 뒤집혔다.
export async function fbRelieveCrane(voyageKey, shiftKey, equipNo, from, me, why = 'relieve', opts = {}) {   // 5.23-03: why — 'relieve' 교대 · 'swap' 장비 교체 · 'mistake' 상대가 잘못 누름(그 사람 폰 문구가 갈린다)
  //  5.85-01: 관리자(소유자) 본인이 🛠 창·호기 바꾸기에서 묻고 받는 길(opts.asAdmin)만 관리자 문지기를 지난다. 그 밖은 종전 문지기.
  const adminMe = canViewCranes() && activeChoiceName() === me;
  const asAdmin = !!opts.asAdmin && adminMe;
  //  5.85-01: 관리자 길은 빈 호기 등록 길처럼 «보기만» 은 막는 까닭이 아니다(받으려고 누른 것). 임원진·조회만은 그대로 막는다.
  if (asAdmin) { assertNotExec('교대'); if (!viewCraneNow()) assertCanWork('교대'); } else assertCanRecordWork('교대');
  const no = parseInt(String(equipNo).replace(/\D/g, ''), 10);
  if (!voyageKey || !shiftKey || !(no >= 1 && no <= 9) || !from || !me || from === me) throw new Error('교대 정보가 맞지 않습니다.');
  const now = Date.now();
  const eq = `${no}호기`;
  //  ★ 4.86-02 (정밀 검토 2026-11-10): 덮기 전에 지금 그 호기를 쥔 사람을 본다 — 화면이 연 뒤 다른 사람이 먼저 이어받았으면 덮지 않는다(종전엔 마지막에 쓴 사람이 이겼다).
  //    못 읽으면(1.5초·통신) 종전대로 진행한다 — 교대를 막지 않는다.
  //    5.85-01: 관리자 길은 서버를 못 읽으면 쓰지 않는다(12초). 관리자가 떠난 칸(leftAs admin)은 빈 칸으로 본다.
  const _read = async (path) => (asAdmin ? (await _withTimeout(get(ref(db, path)), '호기 받기(지금 상태 읽기)')).val() : _peekVal(ref(db, path)));
  const _cur = await _read(`voyages/${voyageKey}/info/craneCrew/${shiftKey}/${eq}`);
  const _curName = String((_cur && _cur.leftAs !== 'admin' && _cur.name) || '').trim();
  if (_curName && _curName !== from && _curName !== me && _curName !== opts.reg) throw new Error(`${eq}는 방금 ${_curName} 님이 이어받았습니다. 화면을 다시 열어 확인해 주세요.`);
  const patch = {};
  patch[`voyages/${voyageKey}/info/craneCrew/${shiftKey}/${eq}`] = { name: me, at: now };
  //    5.85-01: 관리자 본인이 받을 때만 — 앞사람이 지금 다른 자리(다른 호기·다른 배)에서 일하면 그 사람 줄은 건드리지 않는다. 일반 검수원은 종전 읽기·쓰기 그대로.
  if (!adminMe || !holderElsewhere(await _read(`inspectors/${from}`), voyageKey, eq)) {
    patch[`inspectors/${from}/relievedAt`] = now;
    patch[`inspectors/${from}/relievedBy`] = me;
    patch[`inspectors/${from}/relievedVoyage`] = voyageKey;
    patch[`inspectors/${from}/relievedEquip`] = eq;
    patch[`inspectors/${from}/relievedWhy`] = (why === 'swap' || why === 'mistake') ? why : 'relieve';
    patch[`inspectors/${from}/workEquip`] = null;
    patch[`inspectors/${from}/assignEquip`] = '';
  }
  patch[`inspectors/${me}/assignVoyage`] = voyageKey;
  patch[`inspectors/${me}/assignEquip`] = eq;
  patch[`inspectors/${me}/assignAt`] = now;
  if (asAdmin) {
    await _withTimeout(update(ref(db), patch), '호기 받기(저장)');
    //  저장은 됐다 — 되읽기만 못 받으면 한 번 더 읽고, 그래도 모르면 «실패» 가 아니라 «확인하지 못했다» 고 말한다(e.unsure).
    const _back = async () => (await _withTimeout(get(ref(db, `voyages/${voyageKey}/info/craneCrew/${shiftKey}/${eq}`)), '호기 받기(되읽기)')).val();
    let back;
    try { back = await _back(); } catch (e1) {
      console.warn('[5.85-01] 되읽기 실패 — 한 번 더', e1);
      try { back = await _back(); } catch (e2) {
        console.warn('[5.85-01] 되읽기 두 번 실패', e2);
        const e = new Error(`${eq} 저장됐는지 확인하지 못했습니다. 조 등록을 보고 다시 눌러 주세요.`); e.unsure = true; throw e;
      }
    }
    if (!back || back.name !== me) throw new Error(`${eq} 저장이 서버에서 확인되지 않습니다. 화면을 다시 열어 확인해 주세요.`);
  } else await update(ref(db), patch);
  logWork('호기 교대', { voyageKey, mode: '' });
  const was = getEquipNumber(); setEquipNumber(eq, { voyageKey, by: me });
  if (was !== eq) { try { window.dispatchEvent(new CustomEvent('equipChanged', { detail: eq })); } catch (e) { console.warn('[4.85] 호기 바뀜 알림 실패', e); } }
  if (adminMe) await _leaveMyOldCranes(voyageKey, shiftKey, eq, me, opts.others);
  return eq;
}

//  ★ 4.09 (검수사 2026-10-07 «양하 방법을 해상 부터 육상부터 20부터 40부터 리퍼부터 이런조건들을 다 적용할수 있게 해주세요» · «장비 기사의 작업 방법이 틀려서 입니다»):
//    **양하 순서 조건을 호기별로 항차에 적는다.** `info.workOrder/{N호기} = { rowFrom, prefs:'RF,20', at, by }` — 같은 호기를 쓰는 모든 화면과 미르가 같은 순서를 따른다.
//    호기를 모르는 기기는 '전체' 칸에 쓴다(읽는 쪽 workOrderOf 가 호기 칸 → 전체 칸 → 옛 seqRowFrom 순으로 본다).
//    order 가 null 이면 그 호기 칸을 지운다(기본으로). ⚠ 작업 순서를 통째로 바꾸므로 «조회만» 은 막는다(seqRowFrom 과 같은 문지기). PATCH 한 칸만 건드린다 — 다른 호기·수집기 칸은 그대로.
export async function fbSetWorkOrder(voyageKey, equip, order, by) {
  if (!voyageKey) return null;
  assertCanWork('작업 순서 변경');
  const key = workOrderKey(equip);
  //  5.31 선적 순서 — 기본(도착항 묶음)은 칸을 두지 않는다 · ★ 5.32 선적 로우 방향·부류 조건(loadRowFrom·loadPrefs)도 같은 칸 규칙 — workOrder.workOrderRecord 한 벌
  const rec = workOrderRecord(order, Date.now(), by);
  await update(ref(db, `voyages/${voyageKey}/info`), { [`workOrder/${key}`]: rec });
  logWork('작업 순서 고침', { voyageKey, mode: '' });
  return rec;
}

//  ★ TallyOne 2.75 — **양하 불가(보류).** 검수사 실측 2026-08-27: 자동 가이드가 그날 세 번 멈췄고,
//    그때마다 수동으로 넘어가야 했다 — *«콘이 잠겨 있어서 다음 컨테이너를 양하 하다 보니 자동가이드 멈추고»*.
//    보류는 **완료가 아니다.** `completed` 를 건드리지 않고 따로 남긴다(대수·인건비 집계에 안 섞인다).
//    ⚠ 조·검수사가 바뀌어도 남아야 한다 — 화면 state 가 아니라 항차에 적는다.
//    `doneAt` = 보류 당시 그 모드의 완료 대수. «몇 대 지났나»를 이것으로 센다(새로고침해도 유지).
export async function fbHoldContainers(voyageKey, mode, cns, reason, by, equip = '', doneAt = 0) {
  assertCanRecordWork('보류');
  const list = (Array.isArray(cns) ? cns : [cns]).map((x) => String(x || '').toUpperCase()).filter(Boolean);
  if (!voyageKey || !list.length) return;
  const at = Date.now();
  const patch = {};
  for (const cn of list) {
    const rec = { reason: String(reason || '').slice(0, 60), by: by || '', at, doneAt: Number(doneAt) || 0 };
    if (equip) rec.equip = equip;
    if (list.length > 1) rec.group = list.join(',');   //  트윈은 두 대가 한 몸 — 해제도 같이
    patch[`voyages/${voyageKey}/${mode}/held/${cn}`] = rec;
  }
  _putHoldEvent(patch, voyageKey, mode, 'hold', list, { reason: String(reason || '').slice(0, 60), by, equip, at });   // 4.78: 보류 기록 보관 — 같은 쓰기에 실어 보낸다(보류만 되고 기록이 빠지는 일이 없게)
  await update(ref(db), patch);
  logWork('보류', { voyageKey, mode, cns: list });
}

//  ★ TallyOne 4.78 — **보류 기록 보관.** 보류 목록(held)은 항차를 보관할 때 비워져 나중에 «언제·왜·누가 보류했나» 를 알 수 없었다.
//    보류·해제 때마다 항차 보고 노드에 type 'hold_event' 한 건을 남긴다 = { action:'hold'|'release', cns, reason, by, equip, mode, voyage, ts }.
//    ⚠ type 을 'work_status' 나 action 을 '*_pause' 꼴로 짓지 않는다 — 미르·집계(workPauseOf·타임시트)가 작업 중단으로 읽는다(4.76 crane_move 와 같은 이유).
//      보고 목록(고치기·지우기 · 최근 보고 · 마감 점검의 호기 근거)은 이 type 을 비켜 간다 — 기록은 고쳐 쓰지 않는다.
let _lastHoldTs = 0;
function _putHoldEvent(patch, voyageKey, mode, action, list, o = {}) {
  const ts = Math.max(Date.now(), _lastReportTs + 1, _lastHoldTs + 1); _lastReportTs = ts; _lastHoldTs = ts;   // 같은 밀리초 보고와 키가 겹치지 않게 fbAddWorkReport 와 같은 시계를 쓴다
  const by = String(o.by || getMeToday() || '').trim();
  const mk = (mode === 'loading' ? '선적' : '양하');
  const rec = {
    type: 'hold_event', action, cns: list, reason: String(o.reason || ''), by, equip: String(o.equip || ''), mode, voyage: voyageKey,
    ts, created_at: new Date(ts).toISOString(),
    message: `${mk} 보류${action === 'hold' ? '' : ' 해제'} ${list.length}대 · ${list.join(', ')}${o.reason ? ` · 사유 «${o.reason}»` : ''}${by ? ` · ${by}` : ''}`,
  };
  if (action === 'release') { rec.heldAt = Number(o.heldAt) || 0; rec.heldBy = String(o.heldBy || ''); }
  patch[`voyages/${voyageKey}/reports/${ts}`] = rec;
}

//  해제 — 검수사가 [해제]를 눌렀거나 되묻기에 «예»라고 답했을 때. 트윈은 짝까지 함께 푼다.
//    4.78: 해제 기록에는 풀리는 보류의 사유·건 사람·시각을 함께 적는다(held 노드를 지우기 전에 읽는다). 읽기가 실패해도 해제는 막지 않는다 — 경고만 남긴다.
export async function fbReleaseHold(voyageKey, mode, cns, by = '', equip = '') {
  assertCanRecordWork('보류 해제');
  const list = (Array.isArray(cns) ? cns : [cns]).map((x) => String(x || '').toUpperCase()).filter(Boolean);
  if (!voyageKey || !list.length) return;
  const patch = {};
  for (const cn of list) patch[`voyages/${voyageKey}/${mode}/held/${cn}`] = null;
  let held = null;
  try {
    const snap = await _withTimeout(get(ref(db, `voyages/${voyageKey}/${mode}/held/${list[0]}`)), '보류 사유 읽기');
    held = snap.exists() ? snap.val() : null;
  } catch (e) {
    console.warn('[보류 해제] 풀리는 보류의 사유를 읽지 못했습니다 — 해제는 계속합니다:', `${voyageKey}/${mode}/${list[0]}`, e);
  }
  _putHoldEvent(patch, voyageKey, mode, 'release', list, { reason: held && held.reason, by, equip: equip || (held && held.equip), heldAt: held && held.at, heldBy: held && held.by });
  await update(ref(db), patch);
  logWork('보류 해제', { voyageKey, mode, cns: list });
}

//  «아직» — 되묻기를 뒤로 민다. 지금 완료 대수를 기준점으로 다시 잡아 그만큼 더 지나야 또 묻는다.
export async function fbSnoozeHold(voyageKey, mode, cns, doneAt) {
  assertCanRecordWork('보류 미루기');
  const list = (Array.isArray(cns) ? cns : [cns]).map((x) => String(x || '').toUpperCase()).filter(Boolean);
  if (!voyageKey || !list.length) return;
  const patch = {};
  for (const cn of list) patch[`voyages/${voyageKey}/${mode}/held/${cn}/doneAt`] = Number(doneAt) || 0;
  await update(ref(db), patch);
}

// 양하/선적 섹션 데이터 저장 (mode = 'discharge' | 'loading')
export async function fbSaveSectionData(voyageKey, mode, data) {
  assertCanWork('항차 자료 등록');   // 3.60-19 (진단 M18 · 다수결 V4): 3.51 «조회만은 보기만» — 업로드도 정본 쓰기다. 호출부는 항차 업로드 화면·홈 예보 카드뿐(자동 경로 없음, 감사 확인).
  await update(sectionRef(voyageKey, mode), data);
}

// EDI 컨테이너 저장 (객체로: { cn1: {...}, cn2: {...} } 구조)
// M3.5.3: 큰 데이터는 청크 분할 (set 통째 → set+update 분할)
//   - 504대 set() 한 번에 = 5~30초 (Firebase가 모든 child 검증)
//   - 50대씩 분할 = 1~2초 (트랜잭션 한도 회피)
/**
 * TallyOne 1.13: **자료 갱신 시각** 기록 — 홈 카드가 "언제 자료가 들어왔나"를 보여주려면 필요하다.
 *   대상은 **EDI와 리스트뿐**이다(검수사 확정 2026-08-06: "EDI + 리스트 100매칭까지.
 *   그러면 관리자가 X-RAY 리스트·선적 보충자료 추가 작업합니다"). X-RAY는 확정 뒤 붙는 것이라 안 센다.
 *   실패해도 저장 자체를 막지 않는다 — 표시용 부가 정보다. 다만 조용히 넘기지 않고 경고는 남긴다.
 */
async function _touchDataAt(voyageKey, mode) {
  try { await set(ref(db, `voyages/${voyageKey}/${mode}/dataAt`), Date.now()); }
  catch (e) { console.warn('[dataAt] 자료 갱신 시각 기록 실패 —', voyageKey, mode, e); }
}

export async function fbSaveEdiContainers(voyageKey, mode, containersObj) {
  assertCanWork('EDI 업로드');   // 3.60-19 (진단 M18 · 다수결 V4): 3.51 «조회만은 보기만» — 업로드도 정본 쓰기다. 호출부는 항차 업로드 화면·홈 예보 카드뿐(자동 경로 없음, 감사 확인).
  await chunkedReplace(`voyages/${voyageKey}/${mode}/ediContainers`, bbPlainRows(containersObj));   // 5.67: 화면이 넘긴 줄(병합·신규만 추가)에 얹힌 BB 풀 표시는 걷고 원래 값만 적는다
  await _touchDataAt(voyageKey, mode);
}

// ★ 5.39: 검산 틀린 번호 기록(§5.3-B) — 앱 올리기(리스트·EDI·자료 재처리)가 세는 컨에서 뺀 번호를 voyages/{키}/{모드}/ckBad/{번호} 에 더한다(있던 줄은 그대로).
//   수집기 자동등록은 등록마다 노드 전체를 다시 쓴다(MailPilot 2.58 autoreg). 화면은 utils.ckBadOf 한 벌(홈 카드·항차 화면 띠).
//   조용히 넘기지 않는다 — 실패는 던져 호출부가 상태 글로 말한다.
async function _mergeVoyageMark(voyageKey, mode, node, add, what) {
  if (!add || !Object.keys(add).length) return 0;
  assertCanWork(what);
  const patch = {}; for (const [cn, v] of Object.entries(add)) if (/^[A-Z]{4}\d{7}$/.test(cn)) patch[cn] = v;
  if (!Object.keys(patch).length) return 0;
  await update(ref(db, `voyages/${voyageKey}/${mode}/${node}`), patch);
  return Object.keys(patch).length;
}
export async function fbMergeCkBad(voyageKey, mode, add) { return _mergeVoyageMark(voyageKey, mode, 'ckBad', add, '검산 틀림 기록'); }
//  ★ 5.39-01: 캔슬 의심(터미널 계획·최신 리스트에 없는 옛 EDI 번호 — 대수에서 뺌) — voyages/{키}/{모드}/cancelSusp. 화면은 utils.cancelSuspOf.
export async function fbMergeCancelSusp(voyageKey, mode, add) { return _mergeVoyageMark(voyageKey, mode, 'cancelSusp', add, '캔슬 의심 기록'); }

// ★ 5.39: 제작컨 수기 확인 — 그 모드에서 제작컨만 남았을 때(utils.madeOnlyLeftOf) 부수석 이상이 한 번 눌러 완료로 적는다(앱이 스스로 적지 않는다).
//   기록 { at: 그 모드 마지막 완료 시각, by: 누른 사람, src: 'tally', note: '수기 확인' } · 이미 완료가 있는 번호는 건드리지 않는다. 쓰고 되읽어 닿았는지 본다.
export async function fbMarkMadeDone(voyageKey, mode, cns, at, by) {
  assertCanWork('제작컨 수기 확인');
  const path = `voyages/${voyageKey}/${mode}/completed`;
  const cur = (await get(ref(db, path))).val() || {};
  const patch = {};
  for (const c of cns || []) if (c && !cur[c]) patch[c] = { at: Number(at) || Date.now(), by: String(by || ''), src: 'tally', note: '수기 확인' };
  if (!Object.keys(patch).length) return 0;
  await update(ref(db, path), patch);
  const back = (await get(ref(db, path))).val() || {};
  const miss = Object.keys(patch).filter((c) => !back[c]);
  if (miss.length) throw new Error(`제작컨 완료가 저장되지 않았어요 — ${miss.join(', ')}`);
  logWork('제작컨 수기 확인', { voyageKey, mode, cns: Object.keys(patch) });
  return Object.keys(patch).length;
}

// M5.11: EDI 원본 텍스트 보관 — 앱 업데이트 후 자료 재업로드 없이 [🔄 자료 재처리] 가능하게
//   raw: 원본 EDI 텍스트 (압축 안함, 가독성 우선)
//   meta: { uploadedAt, fileName, parserVersion } 등 메타데이터
//   path: voyages/{key}/{mode}/raw/edi
export async function fbSaveEdiRaw(voyageKey, mode, rawText, meta) {
  assertCanWork('EDI 원문 저장');   // 3.60-19 (진단 M18 · 다수결 V4): 3.51 «조회만은 보기만» — 업로드도 정본 쓰기다. 호출부는 항차 업로드 화면·홈 예보 카드뿐(자동 경로 없음, 감사 확인).
  if (!rawText) return;
  const r = ref(db, `voyages/${voyageKey}/${mode}/raw/edi`);
  await set(r, {
    text: String(rawText).slice(0, 5_000_000),  // 5MB 안전 제한
    uploadedAt: Date.now(),
    fileName: meta?.fileName || '',
    parserVersion: meta?.parserVersion || '',
    sizeBytes: String(rawText).length,
  });
}

// M5.11: 보관된 EDI 원본 조회 (재처리용)
export async function fbGetEdiRaw(voyageKey, mode) {
  const r = ref(db, `voyages/${voyageKey}/${mode}/raw/edi`);
  const snap = await get(r);
  if (!snap.exists()) return null;
  return snap.val();
}

// 양하/선적 리스트 저장 (실번호 등)
// TallyOne 1.8: 리스트 재업로드가 **현장 입력을 지우지 못하게** 병합해서 저장한다.
//
//   사고 (검수사 발견 2026-08-04) — "앱이 저장을 할때 병합 저장하면 틀린것만 남을텐데
//   완전 교체 하는것 같습니다. 그래서 제가 다시 저장함"
//   종전엔 chunkedReplace(=set) 로 records 노드를 통째 갈아엎었다. 그래서 온도 열이 없는
//   리스트를 한 번 올리면 있던 리퍼 온도가 ""로 덮여 사라졌다.
//   실증: TNJP 26355E SEKU9206423 — archive 13:09 스냅샷 tmp:"" tmp_missing:true wt:0,
//         검수사가 리스트를 다시 올린 뒤 tmp:"-18" wt:14937. 반대 방향으로도 똑같이 날아간다.
//   같은 방식으로 실번호 수정 이력·엠티실·리퍼 확인값(rfSet/rfAct)도 전부 소실된다.
//
//   규칙 셋:
//     ① 새 값이 비어 있으면 기존 값을 유지한다 (빈칸으로 덮지 않는다).
//     ② 현장 입력 전용 필드는 리스트가 아예 못 덮는다 (KEEP).
//     ③ 새 리스트에 없는데 검수 흔적이 있는 컨은 지우지 않는다 — 조용히 사라지면 안 된다.
// ⚠ `sl_orig` 는 여기 넣으면 안 된다 (1.8-02에서 제거).
//   파서는 sl 과 sl_orig 를 **같은 값**으로 넣는다(utils.js:2258). 그래서 sl_orig 를 보존하고
//   sl 만 새 리스트로 갱신하면, 검수원이 고친 적도 없는데 `sl ≠ sl_orig` 가 되어
//   화면이 **실오류(세관 신고 대상)** 로 띄운다.
//   실측 사고 2026-08-04 — STMJ 2643E `SKHU8912132`: 선사 리스트 뒤에 세관 CDL이 올라오자
//   `sl:482869 / sl_orig:549844 / sl_history 없음`. EDI 에는 실번호가 아예 없어 EDI 탓도 아니다.
//   → sl·sl_orig 는 **검수원이 실제로 고친 흔적(sl_history)이 있을 때만** 통째로 지킨다.
const _FIELD_WORK_KEYS = [
  'sl_history',                     // 실번호 수정 이력 (sl·sl_orig 는 아래에서 조건부로 지킨다)
  //  ★ 3.47 — 규격 3자 불일치를 **검수사가 실물을 보고 고른 것**. 현장 입력이라 리스트가 못 덮는다.
  //    `iso` 자체는 여기 넣지 않는다 — 고른 적 없는 컨까지 리스트 갱신이 막힌다. 아래에서 조건부로 지킨다.
  'iso_pick', 'iso_pick_label', 'iso_picked_by', 'iso_picked_at',
  //  ★ 3.53 — POD 확정도 같다. **검수사·수석이 자료를 보고 고른 것**이라 리스트가 못 덮는다.
  //    `pod` 자체는 여기 넣지 않는다 — 고른 적 없는 컨까지 리스트 갱신이 막힌다. 아래에서 조건부로 지킨다.
  'pod_pick', 'pod_pick_label', 'pod_picked_by', 'pod_picked_at', 'pod_orig',
  //  ★ 5.45 — 수석·검수사의 MGN 확정·맞교환 확정 표식(utils.mgnPickOf). 사람이 정한 것이라 리스트가 못 덮는다.
  'mgn_pick', 'mgn_picked_by', 'mgn_picked_at', 'mgn_pick_mfn', 'mgn_swap_id',
  'eseal', 'eseal_orig',            // 엠티 실
  'rfSet', 'rfAct', 'rfSrc', 'rfCheckedAt', 'rfCheckedBy',   // 리퍼 온도 확인(1.8)
  'iso403', 'photo', 'photos', 'mkcon', 'memo',
];
const _isEmptyVal = (v) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '');
// 값이 0이면 '없음'인 필드. 컨 무게 0은 실제 무게가 아니라 리스트에 그 열이 없었다는 뜻이다.
//   (실측: TNJP 26355E SEKU9206423 이 wt:0 으로 저장돼 있었고 재업로드 후 14937 이 됐다)
const _ZERO_IS_EMPTY = new Set(['wt']);
const _emptyFor = (k, v) => _isEmptyVal(v) || (_ZERO_IS_EMPTY.has(k) && Number(v) === 0);

// ⚠ '검수 흔적' 판정은 KEEP 목록과 다르다.
//   sl_orig·mkcon 은 리스트 업로드가 자동으로 붙이는 값이라 흔적이 아니다. 그걸 흔적으로 세면
//   리스트에서 빠진 컨이 영영 안 지워지고 재업로드마다 죽은 컨이 쌓인다(시뮬 2026-08-04에서 잡음).
// TallyOne 1.69-09(2026-08-14): eseal 도 같은 성격이었다 — 위 경고가 예언한 그대로 터졌다.
//   검수사 신고 — *"파일을 교체하면 전껄 무시하고 새걸로 등록해야 하는데 231개 있는데다
//   223개로 교체했는데 231개 그대로임"*. 실측 OBWH 2713E 선적: 231 = 223 + 8, 그 8대에
//   `_keptNotInList:true` 가 붙어 있었고 흔적은 전부 `eseal:"W"` 한 글자였다.
//   그런데 8대 모두 `eseal === eseal_orig` — **검수원이 고친 적이 없다.** 이 항차 231대 중
//   `eseal !== eseal_orig` 는 0건. 리스트가 자동으로 채운 값을 손댄 기록으로 착각한 것이다.
//   검수사는 결국 **항차를 통째로 지우고 다시 등록**해야 했다(가드 없는 위험한 우회).
//   → 실번호와 같은 규칙으로 바꾼다: 값이 있으면이 아니라 **고쳤으면** 흔적이다.
//  3.47: `iso_pick` 도 흔적이다 — **검수사가 실물을 보고 고른 것**이라 자동으로 붙는 값이 아니다.
//    2차 시뮬 지적 2026-09-14: 이게 빠져 있어 확정한 컨이 빠진 리스트를 올리면 records 에서 사라졌다
//    (1.69-09 엠티실 사고와 같은 꼴 — 실물을 본 기록이 서류 교체로 없어진다).
const _FIELD_WORK_SIGNS = ['sl_history', 'rfCheckedAt', 'rfSet', 'rfAct', 'iso403', 'photo', 'photos', 'memo', 'iso_pick', 'pod_pick', 'mgn_pick'];   // 5.45: mgn_pick(MGN 확정)도 사람 손   // 3.53: pod_pick 도 사람이 고른 흔적이다 — 빠진 리스트를 올려도 그 컨을 안 지운다
function _hasFieldWork(o) {
  if (!o) return false;
  if (Array.isArray(o.sl_history) && o.sl_history.length) return true;
  // 1.69-09: 엠티 실은 리스트·EDI 파서가 자동으로 채운다(autoRegApi.js:294 `if (c.eseal) rec.eseal = c.eseal`).
  //   값 존재만으로는 흔적이 아니고, **검수원이 실제로 고쳤을 때만** 흔적이다.
  //   eseal_orig 가 아예 없는데 eseal 만 있으면 = 파서가 안 채운 것을 사람이 넣은 것 → 흔적으로 지킨다.
  if (!_isEmptyVal(o.eseal)) {
    const _eo = o.eseal_orig;
    if (_isEmptyVal(_eo) || String(o.eseal).trim() !== String(_eo).trim()) return true;
  }
  for (const k of _FIELD_WORK_SIGNS) {
    if (k === 'sl_history') continue;
    if (!_isEmptyVal(o[k])) return true;
  }
  return false;
}

export async function fbSaveListRecords(voyageKey, mode, recordsObj) {
  assertCanWork('리스트 업로드');   // 3.60-19 (진단 M18 · 다수결 V4): 3.51 «조회만은 보기만» — 업로드도 정본 쓰기다. 호출부는 항차 업로드 화면·홈 예보 카드뿐(자동 경로 없음, 감사 확인).
  recordsObj = bbPlainRows(recordsObj);   // 5.67: 캔슬 리스트처럼 구독본 줄을 넘기는 길 — 얹힌 BB 풀 표시를 걷고 견준다
  const path = `voyages/${voyageKey}/${mode}/records`;
  let cur = {};
  try { cur = (await get(ref(db, path))).val() || {}; }
  //  ★ 3.60-08 (진단 T8): 기존 records 를 못 읽었으면 **저장하지 않는다.** 종전엔 «병합 없이 저장» 으로 넘어가 통째 set 이
  //    검수원이 적은 실번호 이력·엠티실·리씰·리퍼 온도·비고·사진·실물 자리를 전부 지웠다.
  //    (오프라인은 여기 안 온다 — SDK get() 은 재연결까지 기다린다. 여기 오는 것은 권한 거부 같은 읽기 오류다 — 감사 2026-09-24.)
  catch (e) { throw new Error(`기존 리스트를 못 읽어 저장을 멈췄어요(현장 기록을 지우지 않으려고) — 원인 ${e?.message || e} · 잠시 뒤 다시 올려 주세요.`); }

  const out = {};
  for (const [cn, nv] of Object.entries(recordsObj || {})) {
    const ov = cur[cn];
    if (!ov) { out[cn] = nv; continue; }
    const m = { ...ov };
    // TallyOne 1.8-03: 리스트끼리 **실번호가 다르면 조용히 덮지 않고 기록**한다.
    //   실증 2026-08-04 STMJ 2643E `SKHU8912132` — 같은 BL(SNKO024260703119) 같은 컨인데
    //     선사 리스트 `482869` / 세관 CDL `549844`. **자료가 실제로 어긋나 있었다.**
    //   1.8-02 로 실오류 오탐은 막았지만 그 바람에 이 어긋남까지 조용해졌다. 그건 더 나쁘다.
    //   ⚠ 이것은 '실오류'가 아니다 — 실물 봉인을 본 사람이 없다. 검수 전에 확인할 신호다.
    //  ★ 4.49 — 검수원이 실물을 보고 고친 컨(sl_history)은 ov.sl 이 실물 값이다 — 서류끼리 대조에는 고치기 전 서류 값(sl_orig)을 쓴다.
    //    종전엔 다시 올린 리스트와 «실물 값»을 비교해 실물 값이 서류 출처처럼 sl_conflict 에 들어갔다(알려진 실에 실물이 섞이면 실오류를 못 잡는다).
    const _ovDocSl = (Array.isArray(ov.sl_history) && ov.sl_history.length) ? (ov.sl_orig != null ? ov.sl_orig : '') : ov.sl;
    if (nv && nv.sl && _ovDocSl && String(nv.sl).trim() !== String(_ovDocSl).trim()) {
      const hist = Array.isArray(ov.sl_conflict) ? [...ov.sl_conflict] : [];
      // 2.06-07 (검수사 «같은 리스트에서 다른 실번호라는 이야기 인가요?» — 아니었다): 종전엔 기존 값의
      //   출처를 ov._source 로 찍었는데 _source 는 **마지막으로 이 컨을 덮은 파일명**이라, 세관 값도
      //   선사 파일명으로 표시됐다(2719E 실측 — 0035634 는 적하목록 값인데 RF LIST 로 찍힘).
      //   sl 의 진짜 출처는 sl_src 에 따로 지킨다.
      //  4.49 감사(상-2) — 옛 꼴(고친 기록 없이 sl ≠ sl_orig)의 sl_src 는 sl_orig 쪽 출처라 sl 에 붙이지 않는다(아래 2.08-14 블록이 sl_orig 를 그 출처로 옮긴다).
      const _legOv = sealLegacyOf(ov);   // 재감사(하): 옛 꼴 판정 한 벌(utils)
      const prevSrc = _legOv ? '' : (ov.sl_src || ov._source || '');
      const nextSrc = nv.sl_src || nv._source || '';   // 4.49 재감사(중-1): 올리기 병합(mergeUploadSeal)이 다른 파일 값을 골랐으면 그 출처
      if (!hist.length) hist.push({ sl: String(_ovDocSl), src: prevSrc });
      { const _i = hist.findIndex((h) => h && String(h.sl).toUpperCase().replace(/[\s\-]/g, '') === String(nv.sl).toUpperCase().replace(/[\s\-]/g, '')); if (_i < 0) hist.push({ sl: String(nv.sl), src: nextSrc }); else if (isCustomsSrc(nextSrc) && !isCustomsSrc(hist[_i].src)) hist[_i] = { ...hist[_i], src: nextSrc }; }   // 재감사(중-1): 같은 값에 세관 출처가 오면 세관으로
      m.sl_conflict = hist;
    }
    // 2.08-14 (검수사 «MCSN 실번호 이상이 재발되었네요» — 실측: records 는 정상 PH계열인데
    //   **sl_orig 에 옛 파서의 Bookno 가 남아** sl_orig≠sl 191건이 «실오류(현장 수정)»로 보였다):
    //   sl_orig 는 «검수원이 실물을 보고 고치기 전의 값»이어야 한다. 리스트 재파싱으로 sl 이 바뀌면
    //   현장 수정 이력(sl_history)이 없는 한 옛 sl_orig 는 근거가 아니다 — 함께 지운다.
    if (m.sl && ov.sl_orig && !(Array.isArray(ov.sl_history) && ov.sl_history.length)
        && String(m.sl).trim() !== String(ov.sl_orig).trim()) {
      //  ★ 4.49 감사(상-2) — 옛 꼴의 sl_orig 는 서류 값이다(sl_src 가 그 출처 — MAMP 641N MMAU1264907 세관 MLPH046339). 지우기 전에 «다른 자료 실»(sl_conflict)로 옮긴다.
      //    안 옮기면 선사 리스트를 다시 올리기만 해도 세관 잘림(실오류)이 기록에서 사라졌다.
      //    재감사(하) — 서류 값이 분명할 때만 옮긴다 · 출처가 세관이거나(sl_src·_source) 한쪽이 다른 쪽의 앞부분(잘림·이어 붙은 씰 컷)일 때. 옛 파서 Bookno 같은 엉뚱한 값은 종전대로 지운다(2.08-14).
      const _nk = (x) => String(x || '').toUpperCase().replace(/[\s\-]/g, '');
      const _oSrc = String(ov.sl_src || ov._source || '');
      const _po = _nk(ov.sl_orig), _ps = _nk(ov.sl);
      if (isCustomsSrc(_oSrc) || (_po && _ps && (_ps.startsWith(_po) || _po.startsWith(_ps)))) {
        const _h = Array.isArray(m.sl_conflict) ? [...m.sl_conflict] : [];
        const _i = _h.findIndex((x) => x && _nk(x.sl) === _po);
        if (_i < 0) _h.push({ sl: String(ov.sl_orig), src: _oSrc }); else if (isCustomsSrc(_oSrc) && !isCustomsSrc(_h[_i].src)) _h[_i] = { ..._h[_i], src: _oSrc };
        if (ov.sl && !_h.some((x) => x && _nk(x.sl) === _ps)) _h.push({ sl: String(ov.sl), src: '' });
        m.sl_conflict = _h;
      }
      m.sl_orig = null;
    }
    // 2.06-07: 이번 리스트가 sl 을 실제로 쓰면(빈 값 아님) 그 출처를 sl_src 로 동봉 — 다음 충돌 때 정확한 출처 표기
    // 2.06-11 (R090E 실측 — 세관 Excel 업로드 후 수집기가 선사 리스트를 재처리하며 sl_src 를 선사로 덮어
    //   세관리스트 인식(hasCustoms)이 꺼짐): **같은 값이면 세관 출처를 유지한다.** 세관이 정본이고,
    //   값이 달라질 때만 새 출처로 바뀐다(그때는 sl_conflict 도 함께 남는다). 정규식은 nlSearch _isCustomsSrc 와 동일.
    if (nv && nv.sl && String(nv.sl).trim() !== '') {
      const _newSrc = nv._source || '';
      //  4.49: 세관 출처 판정 한 벌(utils.isCustomsSrc) · 감사(하-7) — 고친 컨은 고치기 전 서류 값(_ovDocSl)과 비교 · 옛 꼴(sl_src 가 sl_orig 쪽 출처)은 sl 의 세관 출처로 지키지 않는다.
      const _ovLegacy = sealLegacyOf(ov);   // 재감사(하): 옛 꼴 판정 한 벌(utils)
      const _keepCustoms = isCustomsSrc(ov.sl_src) && !isCustomsSrc(_newSrc) && !_ovLegacy
        && String(nv.sl).trim() === String(_ovDocSl || '').trim();
      //  4.49-02 독립 감사(상-2) — RF CONTAINER LIST 는 실의 출처가 되지 않는다(앞 실이 있으면). 같은 값이어도 sl_src 를 RF 파일로 바꾸면 sealKnownOf 가 본 리스트 실을 RF 로 보고 뺐다.
      const _rfKeep = isRfListSrc(_newSrc) && String(ov.sl || '').trim() !== '';
      if (!_keepCustoms && !_rfKeep) m.sl_src = _newSrc;
    }
    for (const [k, v] of Object.entries(nv || {})) {
      if (_emptyFor(k, v)) continue;           // ① 빈 값(무게 0 포함)은 기존을 덮지 않는다
      if (k === 'sl_conflict') continue;       // 4.49: 아래에서 합친다(올리기 병합이 만든 묶음 + 저장된 묶음 — 한쪽이 다른 쪽을 지우지 않게)
      m[k] = v;
    }
    if (m.sl_conflict === undefined && ov.sl_conflict !== undefined) m.sl_conflict = ov.sl_conflict;
    if (Array.isArray(nv && nv.sl_conflict) && nv.sl_conflict.length) {   // 4.49: 같은 실은 한 줄(대소문자·공백 무시) — 출처는 먼저 적힌 것
      const _u = Array.isArray(m.sl_conflict) ? [...m.sl_conflict] : [];
      const _nk = (x) => String((x && x.sl) || '').toUpperCase().replace(/[\s\-]/g, '');
      for (const h of nv.sl_conflict) { if (!h || !_nk(h)) continue; const _i = _u.findIndex((x) => _nk(x) === _nk(h)); if (_i < 0) _u.push({ sl: String(h.sl), src: String(h.src || '') }); else if (isCustomsSrc(h.src) && !isCustomsSrc(_u[_i] && _u[_i].src)) _u[_i] = { ..._u[_i], src: String(h.src) }; }   // 재감사(중-1): 같은 값에 세관 출처가 오면 세관으로 올린다
      m.sl_conflict = _u;
    }
    for (const k of _FIELD_WORK_KEYS) {        // ② 현장 입력은 리스트가 못 덮는다
      if (ov[k] !== undefined) m[k] = ov[k];
    }
    //  ★ 3.47 — 규격도 같은 꼴이다. **검수사가 실물을 보고 고른 적이 있을 때만**(iso_pick) 지킨다.
    //    검수사 «실물을 보기전에는 확정할수 없습니다» — 뒤집어 말하면 실물을 본 값이 정본이고,
    //    나중에 올라온 서류가 그것을 덮으면 안 된다. 고른 적 없으면 종전대로 리스트가 갱신한다.
    //  ⚠ 규격만 지키면 안 된다 — 표시(rf/fr/ot/tk)는 **그 규격에서 나온 값**이라 짝이다.
    //    감사 실측 2026-09-14: 세관 42GP(드라이)로 확정한 뒤 선사 리스트를 올리면 rf 가 true 로
    //    덮이고, 병합 셋이 «확정 컨은 records 가 이긴다» 로 그것을 화면·종이까지 내보냈다.
    //    확정이 모순을 고정시키는 꼴이다. 규격과 표시는 같이 지킨다.
    if (ov.iso_pick && ov.iso !== undefined) {
      m.iso = ov.iso;
      if (ov.iso_orig !== undefined) m.iso_orig = ov.iso_orig;
      if (ov.edits !== undefined) m.edits = ov.edits;
      for (const f of ['rf', 'fr', 'ot', 'tk']) if (ov[f] !== undefined) m[f] = ov[f];
    }
    //  ★ 3.53 — **POD 도 같은 꼴이다.** 2차 시뮬 지적 2026-09-16 — 위 주석(`_FIELD_WORK_KEYS`)이
    //    «pod 는 아래에서 조건부로 지킨다» 고 적어 놓고 **그 블록이 없었다.** 그래서 세관 리스트를 다시
    //    올리면 확정한 `pod` 만 리스트 값으로 되돌아가고 표식(`pod_pick`)은 살아남았다 —
    //    화면은 «POD 확정 — EDI 것 KRINC» 인데 실제 값은 KRPTK 고, `podConflictOf` 는 확정됐다고
    //    보아 경고도 안 뜬다. **확정이 모순을 고정시키는 꼴** — 3.47 이 규격에서 고친 그 사고 그대로다.
    //  ⚠ `pod_orig` 도 짝으로 지킨다. 안 지키면 「다시 고르기」가 돌아갈 곳을 잃는다.
    if (ov.pod_pick && ov.pod !== undefined) {
      m.pod = ov.pod;
      if (ov.pod_orig !== undefined) m.pod_orig = ov.pod_orig;
    }
    // 실번호는 **검수원이 고친 적이 있을 때만** 리스트가 못 덮는다. 그때는 sl·sl_orig 를 짝으로 지킨다
    //   (한쪽만 지키면 `sl ≠ sl_orig` 가 되어 실오류로 오인된다 — 1.8-02 사고).
    if (Array.isArray(ov.sl_history) && ov.sl_history.length) {
      if (ov.sl) m.sl = ov.sl;
      if (ov.sl_orig !== undefined) m.sl_orig = ov.sl_orig;
      //  ★ 4.49 감사 3차(중) — 고친 컨의 sl_src 는 지켜 둔 sl_orig(고치기 전 서류 값)의 출처다(utils.sealKnownOf 가 그렇게 읽는다). 다른 값이 새로 왔으면
      //    그 출처는 sl_conflict 에만 남기고 sl_src 는 그대로 — 안 그러면 옛 서류 값에 새 파일(세관) 이름이 붙어 신고 실·큰 실 판정이 뒤집힌다
      //    (선사 리스트만 → 검수원이 고침 → 세관 리스트 교체·병합 꼴). 같은 값이 세관 파일로 왔으면 세관으로 올린다(2.06-11 «같은 값이면 세관 출처»).
      const _nkE = (x) => String(x || '').toUpperCase().replace(/[\s\-]/g, '');
      const _ovS = String(ov.sl_src || ov._source || '');
      const _nvS = String((nv && nv._source) || '');
      const _same = !!(nv && nv.sl && _nkE(nv.sl) && _nkE(nv.sl) === _nkE(_ovDocSl));
      //    재감사(중) — 출처 칸이 둘 다 없던 기록(수집기 등록 꼴 · 보관 29% — PCSZ 2618E SKHU6510432)은 비워 두면 같은 저장의 새 _source(세관 파일)로 읽힌다 — 세관이 아닌 표시를 적는다.
      m.sl_src = (_same && isCustomsSrc(_nvS) && !isCustomsSrc(_ovS)) ? _nvS : (_ovS || '리스트(출처 미기록)');
    }
    out[cn] = m;
  }
  let kept = 0;
  //  5.67: BB 화물로 등록한 FR 도 사람이 실물을 보고 남긴 흔적이다 — 새 리스트에서 빠져도 지우지 않는다(등록 자체는 bbFull 칸이라 여기서 안 덮인다).
  let bbKeep = new Map();
  try { bbKeep = bbMarksOf({ bbFull: (await get(ref(db, `voyages/${voyageKey}/${mode}/bbFull`))).val(), records: cur }); }
  catch (e) { throw new Error(`BB 화물 등록을 못 읽어 저장을 멈췄어요(등록한 컨을 지우지 않으려고) — 원인 ${e?.message || e} · 잠시 뒤 다시 올려 주세요.`); }
  for (const [cn, ov] of Object.entries(cur)) {   // ③ 리스트에서 빠졌어도 검수 흔적이 있으면 남긴다
    if (out[cn]) continue;
    if (_hasFieldWork(ov) || bbKeep.has(cn)) { out[cn] = { ...ov, _keptNotInList: true }; kept += 1; }
  }
  if (kept) console.warn(`[리스트 저장] 새 리스트에 없지만 검수 흔적이 있어 남긴 컨 ${kept}대`);
  await chunkedReplace(path, out);
  await _touchDataAt(voyageKey, mode);   // TallyOne 1.13
  return { total: Object.keys(out).length, kept };
}

// X-RAY (양하만)
export async function fbSaveXrayList(voyageKey, xrayObj) {
  assertCanWork('X-RAY 리스트 업로드');   // 3.60-19 (진단 M18 · 다수결 V4): 3.51 «조회만은 보기만» — 업로드도 정본 쓰기다. 호출부는 항차 업로드 화면·홈 예보 카드뿐(자동 경로 없음, 감사 확인).
  await chunkedReplace(`voyages/${voyageKey}/discharge/xrayList`, xrayObj);
}

// M3.5.3: 큰 객체를 안전하게 저장
//   M4.2 fix: 청크 분할(50대씩 set+병렬 update) → race condition으로 데이터 손실 의심
//             단일 set으로 변경 (Firebase 16MB 제한 내, 904대 ≈ 1MB라 안전)
async function chunkedReplace(path, obj) {
  obj = bbPlainRows(obj);   // 5.67: 줄을 통째로 갈아 쓰는 마지막 문 — 메모리에서 얹은 표시는 DB 로 나가지 않는다
  // V9.32-02: undefined 값이 하나라도 있으면 RTDB set()이 통째로 거부 → 업로드가 조용히 멈춤.
  //   JSON 왕복으로 undefined 필드를 제거(REST 경로의 JSON.stringify와 동일 의미론).
  try { obj = JSON.parse(JSON.stringify(obj)); } catch (e) { /* 순환 등 — 원본 유지 */ }
  const keys = Object.keys(obj || {});
  if (keys.length === 0) {
    await set(ref(db, path), null);
    return;
  }
  await set(ref(db, path), obj);
}
export async function fbToggleXray(voyageKey, cn) {
  assertCanWork('X-RAY 표시');
  const r = ref(db, `voyages/${voyageKey}/discharge/xrayList/${cn}`);
  const snap = await get(r);
  if (snap.exists()) await remove(r);
  else await set(r, { at: Date.now() });
  logWork(snap.exists() ? 'XRAY 대상 지움' : 'XRAY 대상 표시', { voyageKey, mode: 'discharge', cn });
}

/** 여러 대를 한 번에 (사진 판독 결과 반영 · '전부 리스트대로' 일괄 적용) */
export async function fbSetReeferTempBulk(voyageKey, mode, rows, by) {
  assertCanWork('리퍼 온도 입력');
  const now = Date.now();
  const patch = {};
  for (const it of rows || []) {
    if (!it || !it.cn) continue;
    const base = `voyages/${voyageKey}/${mode}/records/${it.cn}`;
    if (it.set !== undefined) patch[`${base}/rfSet`] = String(it.set ?? '');
    if (it.act !== undefined) patch[`${base}/rfAct`] = String(it.act ?? '');
    patch[`${base}/rfSrc`] = it.src || 'manual';
    patch[`${base}/rfCheckedAt`] = now;
    patch[`${base}/rfCheckedBy`] = by || '';
  }
  if (!Object.keys(patch).length) return 0;
  await update(ref(db), patch);
  logWork('리퍼 온도 입력', { voyageKey, mode, cns: rows.map((it) => it && it.cn) });
  return rows.length;
}

//  4.56-05 — 리퍼 온도 사진 판독 기록. 사진(1600px JPEG)·AI 원문 답·읽은 값·어느 AI가 읽었는지를 **항차 밖** `reefer_ocr_log/{항차}/{ts}` 에 남긴다.
//    왜 — STMJ 2667E «-19.0 / -2.5 를 하나로 읽는다» 때 사진도 AI 답도 남아 있지 않아 원인을 확정할 수 없었다(검수사 2026-10-30).
//    항차 노드·photos 노드 밖에 두는 이유 — 홈이 voyages 를 통째로 구독하고, 보고서·휴지통이 photos/{항차} 를 통째로 돌린다.
//    판독 결과를 저장하지 않아도(틀려서 버려도) 남는다. 실패해도 판독 흐름을 막지 않고 호출부가 알린다.
export async function fbSaveReeferOcrLog(voyageKey, mode, entry, by) {
  if (!voyageKey || !entry) return false;
  const ts = Date.now();
  await set(ref(db, `reefer_ocr_log/${voyageKey}/${ts}`), {
    ts, mode: mode || '', by: by || '', model: entry.model || '',
    raw: String(entry.raw || '').slice(0, 20000),
    items: Array.isArray(entry.items) ? entry.items.slice(0, 200) : [],
    suspects: Array.isArray(entry.suspects) ? entry.suspects : [],
    image: (entry.imageData && entry.imageData.length < 1200000) ? `data:image/jpeg;base64,${entry.imageData}` : '',   // 너무 크면 사진은 빼고 원문 답만
  });
  return true;
}

export async function fbUpdateRecordSeal(voyageKey, mode, cn, newSl, by) {
  assertCanWork('실번호 수정');
  const r = ref(db, `voyages/${voyageKey}/${mode}/records/${cn}`);
  const snap = await get(r);
  const cur = snap.val() || {};
  const oldSl = cur.sl || '';
  const orig = cur.sl_orig || cur.sl || ''; // 원본 없으면 현재값을 원본으로

  // 변화 없으면 무시
  if (oldSl === newSl) return;

  const history = Array.isArray(cur.sl_history) ? [...cur.sl_history] : [];
  const h = { from: oldSl, to: newSl, by: by || '', at: Date.now() };
  history.push(h);

  await update(r, {
    sl: newSl,
    sl_orig: orig, // 한 번 정해지면 안 바뀜
    sl_history: history,
  });
  logSeal('실번호', voyageKey, mode, cn, h);
}

// 임의 필드 수정 (ISO/F/E/리퍼/FR/온도 등) — 원본 보관 + 이력
// M3.5.4-fix3: records 노드와 ediContainers 노드 둘 다 업데이트
//   화면이 ediContainers를 보고 있어서 records만 수정하면 변경 안 보였던 버그 수정
// 사용 예: fbUpdateRecordField(voyageKey, mode, cn, 'iso', '46P3', by)
//   → records/{cn}/iso = '46P3' + iso_orig + edits.iso 이력
//   → ediContainers/{cn}/iso = '46P3' (화면 즉시 반영)
//  5.66 «한 일» 이름 — 고친 칸을 사람 말로. rf 는 온도·규격을 고칠 때 따라 바뀌는 칸이라 따로 남기지 않는다.
const FIELD_KO = { iso: '규격', fr: '규격', ot: '규격', tk: '규격', tmp: '온도', tmp_missing: '온도', rfdry: '리퍼 드라이 표시', mkcon: '제작컨 표시', rf: '' };
export async function fbUpdateRecordField(voyageKey, mode, cn, field, newValue, by) {
  assertCanWork('자료 수정');
  const r = ref(db, `voyages/${voyageKey}/${mode}/records/${cn}`);
  const snap = await get(r);
  const cur = snap.val() || {};
  const oldValue = cur[field];
  const origField = `${field}_orig`;
  const orig = cur[origField] !== undefined ? cur[origField] : (oldValue !== undefined ? oldValue : '');

  if (oldValue === newValue) return;

  const edits = cur.edits || {};
  const fieldHistory = Array.isArray(edits[field]) ? [...edits[field]] : [];
  //  ★ 3.70-01 — 기록에 **없던 칸**을 처음 고치면 oldValue 가 undefined 다. 실 SDK 는 값 안의 undefined 를 거부해
  //    저장이 통째로 실패했다(«values argument contains undefined in property '…edits.rfdry.0.from'» — RZOR R107E 수화물
  //    CICU9635360 리퍼드라이 지정, 검수사 2026-09-30 «리퍼드라이로 지정을 했더니 오류메시지를 띄웁니다»). 없던 값은 null 로 적는다.
  fieldHistory.push({ from: oldValue === undefined ? null : oldValue, to: newValue, by: by || '', at: Date.now() });

  // records 업데이트 (이력 보관용)
  await update(r, {
    [field]: newValue,
    [origField]: orig,
    edits: { ...edits, [field]: fieldHistory },
  });
  const _ko = FIELD_KO[field] === undefined ? '칸' : FIELD_KO[field];
  if (_ko) logWork(`${_ko} 고침`, { voyageKey, mode, cn });

  // M3.5.4-fix3: ediContainers도 동시 업데이트 (화면 즉시 반영)
  // M4.1: ediContainers에 cn이 없으면 records 데이터로 새로 생성 (ISO 변경 화면 미반영 fix)
  //   - 이전: ediContainers/{cn}이 없으면 update 무시 → 화면에 옛 값 표시
  //   - 수정: 없으면 records 데이터 + 새 값으로 ediContainers/{cn} 생성 → 화면 즉시 반영
  const ediRef = ref(db, `voyages/${voyageKey}/${mode}/ediContainers/${cn}`);
  const ediSnap = await get(ediRef);
  if (ediSnap.exists()) {
    await update(ediRef, { [field]: newValue });
  } else if (field === 'rfdry' || field === 'mkcon') {
    //  ★ 3.70-01 — 표시 칸(리퍼드라이·제작컨)은 화면이 records 에서 읽는다(VoyagePage ALLOWED_LIST_FIELDS). EDI 가 없는 리스트 단독 컨에
    //    EDI 노드를 새로 만들면 양하 EDI 대수에 섞인다(수화물은 양하 개수에 안 든다 — 1.52). 종전엔 이 첫 지정이 undefined 오류로
    //    통째로 실패해 드러나지 않았다(감사 실측) — 첫 지정이 저장되게 된 이 판에서 막는다.
  } else {
    // ediContainers에 없으면 records의 데이터로 신규 생성
    const newEdi = { ...cur, [field]: newValue };
    // _orig 필드들 제거 (records 전용)
    delete newEdi.edits;
    // 1.55-03: 위치·이력은 계획이 아니다 — EDI 에 없던 컨(리스트 단독 등)에 온도/ISO 만 찍어도
    //   records 좌표가 「선사 계획」으로 위조 생성됐다(독립 재검증 P1-10). 계획 노드에는 안 싣는다.
    ['bay','row','tier','bay_actual','row_actual','tier_actual','actual_at','actual_by','moves','_comp'].forEach(k => { delete newEdi[k]; });
    Object.keys(newEdi).forEach(k => {
      if (k.endsWith('_orig') || k.endsWith('_history')) delete newEdi[k];
    });
    await set(ediRef, newEdi);
  }
}

//  ★ 3.47 — **규격 3자 불일치를 검수사가 실물을 보고 확정한다.**
//    검수사 2026-09-14 «불일치가 나온다면 이들은 실물을 보기전에는 확정할수 없습니다. 그러므로
//    알림을 띄우고 그컨테이너가 양하 되거나 선적될때 세개중에 어느것이 맞는지 선택할수 있어야 합니다.»
//    `iso` 갱신·이력은 fbUpdateRecordField 한 벌을 그대로 쓴다(두 벌 만들지 않는다).
//    그 위에 «누가·언제·무엇을 골랐는가»만 덧붙인다 — 이 표식이 있어야 리스트 재업로드가 못 덮는다.
//  ⚠ `isoValue` 는 **정규화된 ISO**(isoTriad 의 `iso`)여야 한다 — 세관 원문(`44GP`·`25GP`)을 그대로
//    넣으면 파일로 올렸을 때보다 나쁜 값이 잠긴다(감사 지적). 부르는 쪽이 `src.iso` 를 넘긴다.
export async function fbPickIso(voyageKey, mode, cn, srcKey, isoValue, label, by) {
  assertCanWork('규격 확정');
  if (!voyageKey || !cn || !srcKey || !isoValue) return;
  await fbUpdateRecordField(voyageKey, mode, cn, 'iso', isoValue, by);
  //  특수화물 표시도 같이 바로잡는다 — 안 하면 **강등이 안 된다**(감사 지적 2026-09-14).
  //    EDI 가 리퍼라 했는데 실물이 드라이여서 세관 42GP 를 고르면 rf:true 가 남아 온도 미입력
  //    경고가 계속 뜬다. 같은 화면의 규격 변경(handleChangeIso)은 이미 넷을 명시로 다시 쓴다.
  //  ⚠ 판정을 여기서 새로 적지 마라 — utils 한 벌을 부른다(규범 §4-4).
  //    감사 지적 2026-09-14: 손으로 다시 적은 정규식이 4283·FR40·PL40 을 플랫랙이 아니라고 해
  //    3.43-03 사고(«FR 을 OT 로 표기»)가 되살아날 뻔했다.
  const up = String(isoValue).toUpperCase();
  const flags = { rf: isReeferIso(up), fr: isFlatRackIso(up), ot: isOpenTopIso(up), tk: isTankIso(up) };
  const pick = { iso_pick: String(srcKey), iso_pick_label: String(label || '').toUpperCase(), iso_picked_by: by || '', iso_picked_at: Date.now() };
  await update(ref(db, `voyages/${voyageKey}/${mode}/records/${cn}`), { ...pick, ...flags });
  logWork('규격 고침', { voyageKey, mode, cn });
  //  EDI 노드에는 **표식만** 남긴다 — 화면이 EDI 를 먼저 읽는 자리가 있어서다(fbUpdateRecordField 와 같은 이유).
  //  ⛔ 표시(rf/fr/ot/tk)는 EDI 노드에 쓰지 않는다. 그 노드의 표시는 «EDI 가 뭐라 했나» 이고,
  //     거기에 확정값을 덮으면 **되돌릴 근거가 사라진다** — 감사 실측: 리퍼를 드라이로 확정했다가
  //     「다시 고르기」하면 EDI 의 rf:true 가 이미 파괴돼 리퍼가 영구 강등됐다.
  //     화면은 «확정 컨은 records 가 이긴다»(병합 셋)로 이미 확정 표시를 본다.
  //  ⛔ `iso_edi`(EDI 원문 칸)도 건드리지 않는다 — 같은 이유다.
  const ediRef = ref(db, `voyages/${voyageKey}/${mode}/ediContainers/${cn}`);
  if ((await get(ediRef)).exists()) await update(ediRef, pick);
}

//  확정을 푼다 — 오확정이면 그 컨이 그 항차 내내 침묵한다(감사 지적 2026-09-14).
//  ⛔ `iso` 는 되돌리지 않는다. 되돌릴 «원래 값»이 어느 것인지 앱이 모른다 —
//     확정을 풀면 알림이 다시 떠서 검수사가 그 자리에서 다시 고른다.
export async function fbClearPickIso(voyageKey, mode, cn) {
  assertCanWork('규격 확정 해제');
  if (!voyageKey || !cn) return;
  const cleared = { iso_pick: null, iso_pick_label: null, iso_picked_by: null, iso_picked_at: null };
  await update(ref(db, `voyages/${voyageKey}/${mode}/records/${cn}`), cleared);
  logWork('규격 확정 풀기', { voyageKey, mode, cn });
  const ediRef = ref(db, `voyages/${voyageKey}/${mode}/ediContainers/${cn}`);
  if ((await get(ediRef)).exists()) await update(ediRef, cleared);
}

//  ★ 3.53 — **POD 확정: 자료가 갈릴 때 사람이 고른 목적지가 EDI 를 이긴다.**
//    검수사 2026-09-16 *«이건을 앱에서 수정할수 있게 해주세요. 다만 일반 검수사가 아니고 저랑 수석만 가능하게»*
//    · *«갯수가 변경되어야만 계획과 맞습니다»* — 즉 **표시만 바꾸는 것이 아니라 평택분 대수를 바꾼다**(C급).
//    실물 KSKM 2617N 양하 `SEGU2430571` — EDI·카토스 `POD KRINC`, 세관리스트 `POD KRPTK`.
//    자료검증이 «리스트에 EDI 평택과 매칭 안되는 컨 1개 / EDI 168 · 리스트 169» 로 떴고,
//    확정하면 마감텔리 평택 양하가 **168 → 169**, Final Work `KMT/XMN/F 20` 이 39 → 40 이 된다(관문 4 실측).
//
//  ⛔ **EDI 노드의 `pod` 는 덮지 않는다 — 표식만 남긴다.** 그 칸은 «EDI 가 뭐라 했나» 이고 되돌릴 근거다.
//     `fbPickIso` 가 같은 이유로 그렇게 한다(리퍼를 드라이로 확정했다가 「다시 고르기」하면 EDI 의
//     rf:true 가 이미 파괴돼 리퍼가 영구 강등된 사고). 화면·서류는 «확정 컨은 records 가 이긴다» 로 본다.
//  ⚠ `fbUpdateRecordField` 를 쓰지 않는 이유가 그것이다 — 그 함수는 ediContainers 까지 같이 덮는다.
//  ⚠ `pod_orig` 는 **처음 한 번만** 적는다. 두 번 고르면 원본이 «직전 확정값» 으로 밀려 되돌릴 곳이 사라진다.
export async function fbPickPod(voyageKey, mode, cn, srcKey, podValue, by) {
  assertCanWork('POD 확정');
  assertChief('POD 확정', by);
  if (!voyageKey || !cn || !srcKey || !podValue) return;
  const recRef = ref(db, `voyages/${voyageKey}/${mode}/records/${cn}`);
  const cur = (await get(recRef)).val() || {};
  const _up = String(podValue).toUpperCase().trim();
  const pick = {
    cn,                                   // records 에 없던 컨(EDI 단독)이면 이 쓰기가 행을 만든다 — 컨번호가 없으면 화면이 못 읽는다
    pod: _up,
    pod_orig: (cur.pod_orig === undefined || cur.pod_orig === null) ? (cur.pod == null ? '' : cur.pod) : cur.pod_orig,
    pod_pick: String(srcKey),
    pod_pick_label: _up,
    pod_picked_by: by || '',
    pod_picked_at: Date.now(),
  };
  await update(recRef, pick);
  logWork('양하항 고침', { voyageKey, mode, cn });
  const ediRef = ref(db, `voyages/${voyageKey}/${mode}/ediContainers/${cn}`);
  if ((await get(ediRef)).exists()) {
    await update(ediRef, {
      pod_pick: pick.pod_pick, pod_pick_label: pick.pod_pick_label,
      pod_picked_by: pick.pod_picked_by, pod_picked_at: pick.pod_picked_at,
    });
  }
}

//  확정을 푼다 — 오확정이면 그 컨의 대수가 그 항차 내내 틀린 채로 간다.
//  ⚠ `iso` 와 달리 **`pod` 도 되돌린다** — 여기는 되돌릴 원래 값(`pod_orig`, 리스트가 적어 온 목적지)을 안다.
//     되돌리면 자료 불일치 경고가 다시 떠서 검수사가 그 자리에서 다시 고른다.
export async function fbClearPickPod(voyageKey, mode, cn, by) {
  assertCanWork('POD 확정 해제');
  assertChief('POD 확정 해제', by);
  if (!voyageKey || !cn) return;
  const recRef = ref(db, `voyages/${voyageKey}/${mode}/records/${cn}`);
  const cur = (await get(recRef)).val() || {};
  const cleared = { pod_pick: null, pod_pick_label: null, pod_picked_by: null, pod_picked_at: null };
  if (cur.pod_orig !== undefined && cur.pod_orig !== null && String(cur.pod_orig).trim() !== '') {
    cleared.pod = cur.pod_orig;
    cleared.pod_orig = null;
  } else if (cur.pod_pick) {
    //  2차 시뮬 지적 ⑤ — records 에 없던 컨(EDI 단독)을 확정하면 `pod_orig` 가 빈 값이라
    //    해제해도 고른 값이 그대로 남아 **되돌리기가 반쪽**이었다. 그때는 `pod` 를 지워
    //    EDI 값이 다시 보이게 한다(리스트가 원래 아무 말도 안 한 컨이다).
    cleared.pod = null;
    cleared.pod_orig = null;
  }
  await update(recRef, cleared);
  logWork('양하항 확정 풀기', { voyageKey, mode, cn });
  const ediRef = ref(db, `voyages/${voyageKey}/${mode}/ediContainers/${cn}`);
  if ((await get(ediRef)).exists()) {
    await update(ediRef, { pod_pick: null, pod_pick_label: null, pod_picked_by: null, pod_picked_at: null });
  }
}

// X-RAY 봉인 수정 — seal (세관봉인) + eseal (전자봉인) + sealer (봉인자)
//
//   ★ TallyOne 2.39 — 봉인자를 여기서 기록한다 (검수사 확정 2026-08-25).
//     그 전까지 `sealer` 는 **읽기만 하고 쓰는 코드가 저장소에 한 곳도 없었다** —
//     XrayTab 이 `xs.sealer` 를 읽는데 이 set() 에 그 키가 없어 영원히 빈 값이었고,
//     매뉴얼(helpData)은 «저절로 들어갑니다»라고 이미 적어 두고 있었다.
//     검수사 요구 — *«XRAY 실번호를 입력할때 봉인자 등록여부 체크칸을 만들어 주세요.
//     컨테이너 양이 많으면 번호는 입력했더라도 현장에서 봉인을 다 못할수도 있기 때문입니다.»*
//
//   ⚠ `sealerOpt` 는 **맨 뒤 선택 인자**다 — 안 넘기는 호출부는 종전과 똑같이 동작하고
//     기존 `sealer`·`sealerAt` 을 그대로 보존한다(`equip` 과 같은 규약).
//       { register: true }  「봉인자 등록」 체크 → 지금 로그인한 사람(by)
//       { register: false } 체크 해제 → 봉인자 지움
//       { sealer: '이름' }  현장에서 단 사람이 달라 손으로 정정
//
//   ⚠ 종전 set() 은 **넘기지 않은 키를 통째로 날렸다.** 봉인자를 넣어 둬도 봉인번호를
//     한 번 고치면 사라졌다. 그래서 sealer/sealerAt 을 명시적으로 실어 보존한다.
export async function fbSetXraySeal(voyageKey, cn, seal, eseal, by, sealerOpt) {
  assertCanWork('X-RAY 봉인 입력');
  if (sealerOpt && sealerOpt.register === true) assertCanRecordWork('X-RAY 봉인자 등록');   // 5.12: 관리자 이름이 봉인자로 들어가지 않게(손으로 이름 정정 {sealer} 은 열어 둔다)
  const r = ref(db, `voyages/${voyageKey}/discharge/xraySeals/${cn}`);
  const snap = await get(r);
  const cur = snap.val() || {};
  const oldSeal = cur.seal || '';
  const oldEseal = cur.eseal || '';
  const oldSealer = cur.sealer || '';
  const sealOrig = cur.seal_orig != null ? cur.seal_orig : oldSeal;
  const esealOrig = cur.eseal_orig != null ? cur.eseal_orig : oldEseal;

  //  봉인자를 이번 저장에서 «건드렸는가». 건드렸을 때만 sealerAt 을 새로 찍는다 —
  //  그 시각이 완료 시각과의 선후를 가르는 유일한 근거다(utils.xraySealerOf).
  const o = sealerOpt || {};
  let nextSealer = oldSealer, touched = false;
  if (o.sealer !== undefined) { nextSealer = o.sealer || ''; touched = true; }
  else if (o.register === true) { nextSealer = by || ''; touched = true; }
  else if (o.register === false) { nextSealer = ''; touched = true; }

  //  ⚠ 봉인자만 바뀌어도 저장해야 한다. 종전엔 봉인번호만 견줘 조기 반환해서
  //    «번호는 그대로 두고 봉인자만 고치기»가 통째로 막혀 있었다.
  //  3.9 감사: 「봉인자 등록」 **해제**는 값이 그대로여도 저장한다 — 3.9 부터 봉인자가 조 등록으로 계산되므로 저장된 sealer 가 ''
  //    이어도 화면엔 이름이 보인다. 해제는 sealerAt 을 찍어야 «빈칸으로 두라»가 실제로 남는다(안 찍으면 조용히 실패).
  if (oldSeal === seal && oldEseal === eseal && oldSealer === nextSealer && o.register !== false) return;

  const now = Date.now();
  const history = Array.isArray(cur.history) ? [...cur.history] : [];
  const h = {
    from: { seal: oldSeal, eseal: oldEseal, sealer: oldSealer },
    to: { seal, eseal, sealer: nextSealer },
    by: by || '',
    at: now,
  };
  history.push(h);

  await set(r, {
    seal: seal || '',
    eseal: eseal || '',
    sealer: nextSealer,
    sealerAt: touched ? now : (cur.sealerAt || 0),
    seal_orig: sealOrig,
    eseal_orig: esealOrig,
    history,
  });
  logSeal('XRAY', voyageKey, 'discharge', cn, h);
}

// 검수 완료 (양하/선적 공통)
// V7.99-16: 완료 시 이상 상태 기록(양하신고 점검용).
//   flag: 'normal'(기본) | 'missing'(누락-선박에 없음) | 'extra'(초과-리스트에 없는데 내림) | 'swapped'(바뀜)
//   note: 자유 메모(바뀜이면 원래 신고 번호 등). 기존 8개 호출부는 인자 안 줘서 normal — 회귀 없음.

// TallyOne 1.50: **선적확인 = 실제로 그 자리에 실었다는 현장 사실.**
//   그 순간 실체 위치(bay_actual)를 그 자리로 확정하고 경로에 마지막 점을 남긴다.
//   왜 필요했나 — 실측 2026-08-11:
//     TBJU2745744 는 계획 17-05-06 에 선적확인까지 됐는데 실체 기록은 옛 자리 15-04-06 이었다.
//     effectivePos() 가 실체를 최우선으로 쓰므로 **화면 전체가 옛 자리를 진실로 봤고**,
//     있지도 않은 자리 중복 2곳이 떴다(DB 실제 중복은 0). 마감 점검에도 그대로 올라간다.
//   옛 실체 값은 지우는 게 아니라 경로에 남긴다 — 검수사 확정: *"이력을 남겨야 오류를 찾기 쉽습니다."*
//   ⚠ 비차단 — 여기서 실패해도 선적확인 자체는 이미 저장됐다. 검수 흐름을 막지 않는다.
//  ★ 4.23-01 — 화면이 이 컨을 그린 «맞교환 자리»(3.13 applyAutoSwap — 구독에서 메모리에만 얹는 정해 준 자리)를 DB 에서 다시 낸다.
//    화면(_postVoyage)과 같은 두 함수를 같은 차례(applyCatosPos → applyAutoSwap)로 그 모드 한 벌에 돌린다. 방금 완료한 컨(cns)은
//    «누르기 직전» 화면 그대로 아직 안 실린 것으로 본다(완료가 먼저 써져 있으면 맞교환 대상에서 빠지므로).
//    읽기는 구독 캐시에서 온다(항차 본문·뿌리 구독이 켜져 있으면 SDK get 이 서버에 안 묻는다 — fbCompleteContainer 3.60-09 주석과 같다).
//    못 읽으면 null — 종전 갈래(기록 자리 → 계획)로 간다(완료는 이미 저장됐고, 자리 기록만 종전과 같아진다).
//    반환 { bay, row, tier, byCn, warn } | null — warn 은 3.13 `_assign_warn`(규격·풀엠티·항구가 다른 맞교환).
//    3.13 원문 «속성 같으면 비운 자리로 자동 맞교환» · «다르면 ⚠ 로 보인다» — 다르면 앱이 자리를 정하지 않는다(4.23-01 2차, 부르는 쪽이 적지 않는다).
async function _autoSwapPosOf(voyageKey, mode, cn, cns, recFix = null, swapFix = null) {   // 5.64 recFix: 키자리 자리를 걷어 낸 이 컨의 기록(화면이 본 것과 같게) · 5.70-04 swapFix: 부른 쪽이 읽은 맞교환 줄
  try {
    const base = `voyages/${voyageKey}/${mode}`;
    const [e, r0, c, tw] = await Promise.all(['ediContainers', 'records', 'completed', 'termWork']
      .map((k) => get(ref(db, `${base}/${k}`)).then((s) => s.val())));
    const r = recFix ? { ...(r0 || {}), [cn]: recFix } : r0;
    const plan = applySwapFix(e || {}, swapFixList({ swapFix }));   // 5.70-04: 화면과 같은 계획 자리(맞교환 상대가 EDI 에 없으면 자리가 그 컨에 넘어가 있다)
    if (!e || !plan[cn]) return null;                                // 계획이 없는 컨은 맞교환 대상이 아니다(applyAutoSwap 과 같은 조건)
    const comp = { ...(((foldCnChange({ [mode]: { ediContainers: e, records: r || {}, completed: c || {} } })[mode] || {}).completed) || {}) };   // 5.38-01 (02c): 화면과 같은 칸
    for (const x of (Array.isArray(cns) && cns.length ? cns : [cn])) delete comp[x];
    const sec = { ediContainers: e, records: r || {}, completed: comp, ...(tw ? { termWork: tw } : {}) };
    const v = applyAutoSwap(applyCatosPos({ swapFix, [mode]: sec }));
    const rr = v && v[mode] && v[mode].records ? v[mode].records[cn] : null;
    if (rr && rr._assign_src === 'autoswap' && rr.bay_assign && rr.row_assign && rr.tier_assign) {
      return { bay: String(rr.bay_assign), row: String(rr.row_assign), tier: String(rr.tier_assign), byCn: rr._assign_byCn || '', warn: rr._assign_warn || '' };
    }
  } catch (err) { console.warn('[4.23-01] 맞교환 자리 계산 실패 — 기록 자리·계획으로 적습니다', cn, err); }
  return null;
}

//  ★ 5.64 — 선적의 키자리는 막힌 칸이다(검수사 «선적플랜에 그곳을 막아 놓습니다»). 자리를 쓰는 함수가 쓰기 전에 부른다 — 화면과 같은 판정 한 벌(keySlots).
//    표에 없는 배·칸이면 아무것도 읽지 않고 지나간다. 키자리 표의 칸이면 저장 직전 항차 자료로 판정하고, 못 읽으면 저장하지 않는다(모르는 채 적지 않는다).
async function _keyVoyNow(voyageKey) {
  const v = await _peekVal(ref(db, `voyages/${voyageKey}`));   // 항차 본문 구독이 켜져 있어 캐시에서 온다
  if (!v) return null;
  let o = { ...v, key: voyageKey };
  try { o = dropStaleRawEdi(o) || o; } catch (e) { console.warn('[5.64 키자리] 다른 항차 EDI 걸러내기 실패', e); }   // 화면(_postVoyage)이 버리는 지난 항차 EDI 원문이 막힘을 풀지 않게
  return o;
}
async function _keyInfoNow(voyageKey) { const o = await _keyVoyNow(voyageKey); return o ? keySlotInfoOf(o) : null; }
async function _keyBlocked(voyageKey, mode, cells) {
  if (mode !== 'loading') return () => false;
  const maybe = cells.filter((c) => c && c.bay && keyCellMaybe(voyageKey, c.bay, c.row, c.tier));
  if (!maybe.length) return () => false;
  const info = await _keyInfoNow(voyageKey);
  if (!info) throw new Error('이 배 자료를 읽지 못해 키자리인지 확인하지 못했습니다. 신호를 확인하고 다시 눌러 주세요.');
  return (c) => !!(c && c.bay && keySlotAt(info, c.bay, c.row, c.tier));
}
async function _keyLoadGuard(voyageKey, mode, cells) {
  const hit = await _keyBlocked(voyageKey, mode, cells);
  if (cells.some(hit)) throw new Error(KEY_LOAD_BLOCK_TEXT);
}

//  자료를 못 읽어 실린 자리를 못 적었다 — 완료는 저장됐으니 자리만 다시 고르라고 알린다.
function _posUnread(cn) {
  console.warn('[5.64·5.70-04] 자료(키자리·맞교환)를 못 읽어 실린 자리를 적지 않습니다', cn);
  _writeNotice(`${cn} 선적 완료는 저장됐습니다. 자료를 읽지 못해 실은 자리는 적지 못했습니다. 자리를 다시 골라 주세요.`);
}
function _markLoadedPos(voyageKey, mode, cn, by, cns = null) {
  if (mode !== 'loading' || !voyageKey || !cn) return;
  (async () => {
    try {
      const recR = ref(db, `voyages/${voyageKey}/${mode}/records/${cn}`);
      //  5.70-04: 맞교환 줄도 같이 읽는다(항차 본문 구독 캐시). 못 읽음(undefined)은 «맞교환 없음»과 다르다.
      const [recSnap, ediSnap, swapRaw] = await Promise.all([
        get(recR), get(ref(db, `voyages/${voyageKey}/${mode}/ediContainers/${cn}`)),
        get(ref(db, `voyages/${voyageKey}/swapFix`)).then((s) => s.val() || null).catch((e) => { console.warn('[5.70-04] 맞교환 줄 읽기 실패', cn, e); return undefined; }),
      ]);
      let cur = recSnap.val() || {}; let edi = ediSnap.val() || {};
      const ediRaw = edi;   // 5.70-04: «처음 계획»(bay_orig)은 맞교환을 얹지 않은 EDI 값 — 맞교환을 풀어도 취소가 원래 칸으로 돌린다
      //  5.70-04: 맞교환에 든 컨의 계획 자리는 EDI 에 맞교환을 얹은 자리다 — 카드와 같은 applySwapFix 한 벌(상대가 EDI 에 없으면 지도 전체가 있어야 안다).
      const swapCns = swapCnSetOf(swapFixList({ swapFix: swapRaw }));
      let swapUnread = swapRaw === undefined;
      if (swapCns.has(cn)) {
        try {
          const all = (await get(ref(db, `voyages/${voyageKey}/${mode}/ediContainers`))).val() || {};
          edi = applySwapFix(all, swapFixList({ swapFix: swapRaw }))[cn] || {};
        } catch (e) { console.warn('[5.70-04] 맞교환 계획 자리 읽기 실패', cn, e); swapUnread = true; }
      }
      //  ★ 5.64 — 앱에서 키자리로 골라 둔 자리는 없는 것으로 본다(완료는 막지 않는다). 화면도 같은 손질(keySlots.foldKeyPos)로 그 자리를 안 보이므로 «보이는 자리 = 저장되는 자리» 그대로다.
      let _keyHit = false;
      if (keyCellMaybe(voyageKey, cur.bay_actual, cur.row_actual, cur.tier_actual) || keyCellMaybe(voyageKey, cur.bay_assign, cur.row_assign, cur.tier_assign) || keyCellMaybe(voyageKey, cur.bay, cur.row, cur.tier)) {
        const ki = await _keyInfoNow(voyageKey);
        if (!ki) { _posUnread(cn); return; }
        const s = stripKeyPos(cur, ki);
        if (s !== cur) { cur = s; _keyHit = true; }
      }
      let _base = _keyHit ? { bay: cur.bay !== undefined ? cur.bay : null, row: cur.row !== undefined ? cur.row : null, tier: cur.tier !== undefined ? cur.tier : null } : {};   // 옮긴 기록 자리도 키자리에서 처음 자리로
      //  적을 자리가 없으면 키자리 기록만 걷고 자리 없이 완료로 둔다(마감 점검 «자리 없이 완료»가 알린다)
      const _keyClear = async () => {
        if (!_keyHit) return;
        await update(recR, { ..._base, bay_actual: null, row_actual: null, tier_actual: null, actual_at: null, actual_by: null, bay_assign: null, row_assign: null, tier_assign: null, assign_at: null, assign_by: null });
        _writeNotice(`${cn} 선적 완료. 적힌 자리가 키자리라 쓰지 않았습니다. 실은 자리를 다시 골라 주세요.`);
      };
      // 2.94-06: **여기가 이름표 → 실물로 바뀌는 유일한 지점이다.**
      //   자리는 «검수원이 정해 준 자리»(`*_assign`)가 있으면 그것, 없으면 지정/계획 순.
      const hasAssign = cur.bay_assign !== undefined && cur.bay_assign !== null && cur.bay_assign !== '';
      //  ★ 3.60-03 (진단 T1) — **실물 자리가 이미 적혀 있으면 계획 자리로 되돌리지 않는다.** 기록지 사진(3.58)·컨 상세
      //    「위치 지정」이 `bay_actual` 을 적은 뒤 완료를 누르면, 여기가 `cur.bay`(계획)를 집어 그 자리를 덮었다 —
      //    계획 10-02-04 컨을 13-06-04 로 읽어 저장해도 완료 뒤 10-02-04 로 조용히 복귀(스텁 실측). 계획 자리가 없는
      //    타항 시프팅 컨만 무사해서 3.58 실검수에서 안 걸렸다. «정해 준 자리»(`*_assign`)가 있으면 종전대로 그것이 이기고,
      //    창고 표식(`__`)은 아래 1.54 흐름대로 간다.
      const _oa0 = String(cur.bay_actual ?? '');
      if (!hasAssign && _oa0 && !_oa0.startsWith('__')) return;
      //  5.70-04: 맞교환을 못 읽었으면 계획·기록 자리를 적지 않는다 — 조용히 옛 자리가 남는다. 사람이 정한 자리(assign)는 맞교환과 무관해 그대로 적는다. 완료는 이미 저장됐다.
      if (swapUnread && !hasAssign) { _posUnread(cn); return; }
      //  ★ 4.23-01 — **화면이 보인 맞교환 자리로 적는다.** 3.13 자동 맞교환은 메모리에만 있어서, 화면(자동 가이드 카드·베이 그림·큰 카드)은
      //    이 컨을 «다른 컨이 비운 계획 칸»에 그렸는데 [선적확인] 은 DB 의 기록 자리·계획 칸을 적었다 — 계획 칸에는 이미 다른 컨이 실려
      //    «한 칸에 두 대», 기록 자리가 비어 있으면(«자리 없음») 자리 없이 완료됐다(모의 작업 MCAP 2호기 2차 seq 23 — MRSU3244990).
      //    사람이 정한 자리(assign)·실자리(actual)가 있으면 종전 그대로다(그때는 화면도 그 자리를 그린다).
      let auto = hasAssign ? null : await _autoSwapPosOf(voyageKey, mode, cn, cns, _keyHit ? cur : null, swapRaw || null);
      //  ★ 4.23-01 2차 — **규격·풀엠티·항구가 다른 맞교환(`_assign_warn`)은 실자리로 적지 않는다.** 3.13 원문 «속성 같으면 비운 자리로
      //    자동 맞교환» — 다르면 앱이 자리를 정하지 않는다. 모의 작업 2차 시뮬(OBWH FBIU5779479 풀 리퍼 CNYYY)에서 엠티 CNYNT 계획 칸
      //    14-05-82 가 확인 한 번에 실자리로 저장됐다(마감텔리 14-04-82). 종전 갈래(기록 자리 → 계획)도 쓰지 않는다 — 계획 칸에는 이미
      //    남이 실려 있어 그 칸을 적으면 «한 칸에 두 대» 다. 자리 없이 완료로 두고 마감 점검 «📍 자리 없이 완료» 가 알린다.
      //    화면은 이 컨에서 [선적확인] 대신 위치 지정을 연다(GuidedWorkPanel·BigResultCard)·리스트·상세는 utils.loadingNoPosAsk 가 먼저 묻는다.
      if (auto && auto.warn) { console.info('[4.23-01] 규격·풀엠티·항구가 다른 맞교환 — 실자리를 적지 않습니다', cn, auto.warn); await _keyClear(); return; }
      const planWins = planPosWins(mode, cn, edi, swapCns);   // 5.70-04: 맞교환에 든 컨은 기록 자리(취소가 적어 둔 옛 계획 등)가 아니라 맞교환 계획 자리 — 카드와 같은 규칙
      const from = (k) => (planWins ? (edi[k] || '') : (cur[k] !== undefined ? cur[k] : (edi[k] || '')));
      let b = hasAssign ? cur.bay_assign  : auto ? auto.bay  : from('bay');
      let r = hasAssign ? cur.row_assign  : auto ? auto.row  : from('row');
      let t = hasAssign ? cur.tier_assign : auto ? auto.tier : from('tier');
      if (!b || !r || !t) { await _keyClear(); return; }   // 자리 없이 완료된 건은 손대지 않는다
      //  ★ 5.64 (검수 중1) — **어디서 온 자리든 적기 직전 마지막 값을 여기 한 곳에서 본다**(정한 자리·자동 맞교환·기록 자리·계획 자리 — 수석이 확정 플랜으로 키자리에 옮긴 것까지).
      //    막힌 키자리면 원래(EDI) 자리로 적고, 원래 자리가 없거나 이미 다른 컨이 실려 있으면 적지 않고 알린다. 선사 EDI 가 정말 그 칸에 계획했으면 막힌 칸이 아니라 종전대로다.
      if (keyCellMaybe(voyageKey, b, r, t)) {
        const o = await _keyVoyNow(voyageKey);
        if (!o) { _posUnread(cn); return; }
        const ki = keySlotInfoOf(o);
        if (keySlotAt(ki, b, r, t)) {
          _keyHit = true; auto = null;
          const L = o.loading || {}, k7 = (p) => `${parseInt(p.bay, 10)}/${String(p.row).padStart(2, '0')}/${String(p.tier).padStart(2, '0')}`, taken = new Set();
          for (const [x, w] of Object.entries(L.completed || {})) if (x !== cn && w && w.flag !== 'missing') { const p = _dbPosOf((L.records || {})[x], (L.ediContainers || {})[x]); if (p.bay) taken.add(k7(p)); }
          const p = [{ bay: edi.bay_edi0, row: edi.row_edi0, tier: edi.tier_edi0 }, { bay: cur.bay_orig, row: cur.row_orig, tier: cur.tier_orig }, rawEdiByCnOf(L)[cn] || {}]
            .find((x) => x.bay && x.row && x.tier && !keySlotAt(ki, x.bay, x.row, x.tier) && !taken.has(k7(x)));
          const inKey = keySlotAt(ki, cur.bay, cur.row, cur.tier);
          _base = p ? { bay: String(parseInt(p.bay, 10)), row: String(p.row).padStart(2, '0'), tier: String(p.tier).padStart(2, '0') } : inKey ? { bay: '', row: '', tier: '' } : _base;
          if (!p) { await _keyClear(); return; }
          b = _base.bay; r = _base.row; t = _base.tier;
        }
      }
      const bI = String(parseInt(b, 10));
      const oa = String(cur.bay_actual ?? '');
      // TallyOne 1.54: **창고에 있던 컨을 실었으면 그때가 실물이 움직인 순간이다 — 창고 → 배.**
      //   검수사 확정 2026-08-12 — *"모든 컨을 창고에 넣어두고 이름만 베이플랜에 적어놓는다."*
      //   1.54 부터 계획 자리를 뺏긴 컨은 전부 창고(`__STG__`)를 거친다. 종전처럼 여기서 그냥 돌아서면
      //   선적확인을 해도 실체가 `__STG__` 로 남아 **그림에서 영영 창고에 갇힌다.**
      const fromStorage = (oa === STORAGE_BAY);
      if (oa.startsWith('__') && !fromStorage) return;   // 창고 말고 다른 `__` 표식은 건드리지 않는다
      const same = oa === bI && String(cur.row_actual ?? '') === r && String(cur.tier_actual ?? '') === t;
      if (same) return;                                 // 이미 맞으면 줄만 늘린다
      const pos = (bb, rr, tt) => (bb ? `${String(parseInt(bb, 10)).padStart(2, '0')}-${rr}-${tt}` : '자리 없음');
      const moves = Array.isArray(cur.moves) ? [...cur.moves] : [];
      moves.push({ at: Date.now(), by: by || '',
                   from: fromStorage ? STORAGE_TXT : pos(cur.bay_actual, cur.row_actual, cur.tier_actual),
                   to: pos(b, r, t), why: 'loaded', byCn: auto ? auto.byCn : '' });   // 4.23-01: 맞교환 자리면 그 계획 칸을 차지한 컨(«어떤 컨테이너로 바뀌어서» — 1.50)
      //  4.23-01: 맞교환 자리로 적을 때는 기록 자리(records bay/row/tier)도 같이 옮긴다 — 재배정의 칸 판정(fbReassignContainerPosition)이
      //    이 컨을 계획 칸에 있는 것으로 읽지 않게. 검수원이 자리를 정해 실었을 때(_updatePositionFields)와 같은 모양이고, 처음 계획(_orig)은 처음 한 번만 남긴다.
      const orig = (k) => (swapCns.has(cn) ? (ediRaw[k] || '') : (cur[k] !== undefined ? cur[k] : (edi[k] || '')));
      const _mirror = auto ? {
        bay: bI, row: r, tier: t,
        ...(cur.bay_orig === undefined ? { bay_orig: orig('bay'), row_orig: orig('row'), tier_orig: orig('tier') } : {}),
      } : _base;
      await update(recR, {
        bay_actual: bI, row_actual: r, tier_actual: t,
        actual_at: Date.now(), actual_by: by || '',
        // 2.94-06: 실물이 됐으니 «정해 준 자리»는 걷는다 — 한 컨에 자리가 둘일 수 없다.
        bay_assign: null, row_assign: null, tier_assign: null, assign_at: null, assign_by: null,
        ..._mirror,
        moves: moves.slice(-40),
      });
      if (_keyHit) _writeNotice(`${cn} 선적 완료. 적힌 자리가 키자리라 쓰지 않고 원래 계획 자리 ${pos(b, r, t)} 로 적었습니다. 실은 자리가 다르면 자리를 다시 골라 주세요.`);
    } catch (err) { console.warn('[1.50] 실린 자리 기록 실패 — 선적확인은 이미 저장됐습니다', cn, err); if (keyShipOf({ key: voyageKey })) _posUnread(cn); }   // 경로 기록 실패가 선적확인을 막지 않는다(4.23-01 감사 하-8: 빈 catch 금지)
  })();
}

// TallyOne 1.55: **어느 갱(호기)으로 했는지를 완료 기록에 남긴다.**
//   검수사 원문 2026-08-12 — *"장비를 바꿔서 해야 하는데 4호기로 다함.
//   이걸로 제출하면 2호기에서 작업한 인원은 그날 인건비를 받지 못함."*
//   완료 기록에 갱이 없으면 갱별 대수를 나중에 되살릴 방법이 없다 — 그날 인건비가 걸린 값이다.
//   `completed/{cn}` = `{ at, by, equip }`. 빈 값이면 키를 아예 안 넣는다(옛 기록과 모양을 같게 둔다).
//   ⚠ `equip` 은 **맨 뒤 선택 인자**다 — 기존 호출부는 안 넘겨도 종전과 똑같이 동작한다.
//  5.64 — 완료를 적었다는 알림(화면 안에서만). 듣는 곳은 KeySlotNotice.KeySlotHost 하나 — 완료하는 길이 몇 곳이든(카드·트윈·목록·상세·베이) 이 두 함수를 지난다.
function _emitDone(voyageKey, mode, cns) {
  try { if (typeof window !== 'undefined' && window.dispatchEvent && typeof CustomEvent === 'function') window.dispatchEvent(new CustomEvent('gm-container-done', { detail: { voyageKey, mode, cns } })); } catch (e) { console.warn('[5.64] 완료 알림 실패', e); }
}
export async function fbCompleteContainer(voyageKey, mode, cn, by, flag = 'normal', note = '', equip = '') {
  assertCanRecordWork('완료');
  if (!flag || flag === 'normal') equip = await askCraneBeforeComplete(voyageKey, mode, String(equip || '').trim(), cn);   // 4.85: 내 호기가 터미널이 그 베이에 준 호기와 다르면 한 번 묻는다
  const rec = { by, at: Date.now() };
  if (flag && flag !== 'normal') { rec.flag = flag; if (note) rec.note = note; }
  const eq = String(equip || '').trim();
  if (eq) rec.equip = eq;
  //  ★ 3.60-09 (진단 T10): **사람이 이미 완료한 컨은 덮지 않는다.** 종전 set 은 다른 기기가 먼저 완료한 컨을 다시 완료하면
  //    뒤 기록이 앞을 지워 by·equip(인건비 근거)이 바뀌었고, 누락 완료·기록지 사진(열 때의 스냅샷)도 정상 완료를 덮을 수 있었다. 개인 실적도 두 번 셌다.
  //    읽기는 구독 캐시(voyages 루트)에서 바로 온다 — SDK get() 은 켜진 구독의 캐시가 있으면 서버에 안 묻는다(repoGetValue, 오프라인도 즉시).
  //    쓰기는 **종전 set 그대로**다. transaction 은 전송 뒤 연결이 끊기면 다시 보내지 않고 버린다(감사 실측 — 약한 신호에서 완료가 사라짐).
  //    터미널 반영(src:'term')은 사람이 아니므로 사람 완료가 덮는다(종전과 같음). 캐시가 없거나 1.5초 안에 못 읽으면 종전대로 쓴다(완료를 막지 않는다).
  //    ⚠ 서로의 기록이 닿기 전에 두 기기가 누르는 경합은 이것으로 못 막는다 — 약한 신호면 «끊겨 있던 동안 전체»가 그 틈이다(재접속 때 나중 set 이 덮음, 3.60-09 감사).
  //      막으려면 transaction 인데 위 까닭으로 안 쓴다.
  //  5.38-01 (02c): 번호 변경·오타 짝으로 옛 번호 열쇠에 완료가 있으면 그 칸이다 — 이미 완료 판정도 옛 번호를 함께 보고,
  //    옛 번호 자동 기록(터미널 반영)을 사람 완료로 덮을 때는 그 옛 열쇠에 쓴다(옛·새 두 기록 금지 · 새 열쇠로 옮기는 쓰기 없음 · termCn 표시는 남김).
  const sl = await _slotOf(voyageKey, mode, cn);
  const r = ref(db, `voyages/${voyageKey}/${mode}/completed/${sl.target || cn}`);
  const prev = sl.known ? sl.prev : await _peekVal(r);
  if (prev && !isAutoDone(prev)) {   // 4.12: 마감 EDI 적용(src:'edi')도 사람이 아니므로 사람 완료가 덮는다
    _writeNotice(`${String(cn || '')} 는 이미 완료돼 있어요${prev.by ? ` — ${prev.by}${prev.at ? ' ' + _hhmm(prev.at) : ''}` : ''} (덮지 않았어요)`);
    return { ok: false, already: true, prev };
  }
  if (sl.carry) Object.assign(rec, sl.carry);
  if (flag !== 'missing') _emitDone(voyageKey, mode, [cn]);   // 5.64: 약한 신호에서 서버 확인을 기다리지 않고 «아래는 키자리» 띠를 띄운다
  await _ackOrQueue(set(r, rec), '완료');
  _markLoadedPos(voyageKey, mode, cn, by);   // 1.50: 실린 자리 확정 + 경로 마지막 점
  _tallyInspector(voyageKey, mode, by);   // V9.16: 개인 누적 실적 (비차단 — 실패해도 완료 처리는 무관)
  logWork(flag === 'missing' ? '누락 완료' : '완료', { voyageKey, mode, cn });
  return { ok: true };
}
//  ★ 5.29-01 리스트만 선적(선적 EDI 오기 전) 빈 칸 넣기 — **자리와 선적 완료를 한 번의 멀티패스 update 로**(둘 다 되거나 둘 다 안 되거나).
//    감사 중1·하1 — 종전엔 fbSetActualPosition 을 await 한 뒤 fbCompleteContainer 를 불러, 신호가 약하면 자리 쓰기 서버 확인에 묶여 «적는 중…» 에서 멈추고
//    완료가 안 불렸다(반쪽 쓰기). 문지기는 두 함수와 같다 — assertCanWork(자리 수정)·assertCanRecordWork(완료)·완료 직전 호기 묻기(4.85)·
//    사람이 이미 완료한 컨은 덮지 않는다(3.60-09). 기다림은 4.86-02 _ackOrQueue(8초 뒤 놓고 화면은 반영). 자리 줄 모양은 fbSetActualPosition 과 같다(moves why:'actual' + _pos_src·assign 걷기).
export async function fbPlaceAndCompleteLoading(voyageKey, cn, bay, row, tier, by, equip = '') {
  assertCanWork('자리 수정');
  assertCanRecordWork('완료');
  if (!voyageKey || !cn || !bay || !row || !tier) throw new Error('자리 또는 컨 번호가 비었습니다');
  await _keyLoadGuard(voyageKey, 'loading', [{ bay, row, tier }]);   // 5.64: 키자리는 막힌 칸
  equip = await askCraneBeforeComplete(voyageKey, 'loading', String(equip || '').trim(), cn);
  const base = `voyages/${voyageKey}/loading`;
  const sl = await _slotOf(voyageKey, 'loading', cn);   // 5.38-01 (02c): 옛 번호 완료도 같은 칸
  const prev = sl.known ? sl.prev : await _peekVal(ref(db, `${base}/completed/${cn}`));
  if (prev && !isAutoDone(prev)) {
    _writeNotice(`${String(cn || '')} 는 이미 완료돼 있어요${prev.by ? ` — ${prev.by}${prev.at ? ' ' + _hhmm(prev.at) : ''}` : ''} (덮지 않았어요)`);
    return { ok: false, already: true, prev };
  }
  //  지나온 자리 — 못 읽으면(1.5초·통신) moves 를 덮지 않는다(3.60-08 과 같은 원칙)
  const cur = await _peekVal(ref(db, `${base}/records/${cn}`));
  const now = Date.now();
  const to = `${bay}-${row}-${tier}`;
  const R = `records/${cn}`;
  const patch = {
    [`${R}/cn`]: cn, [`${R}/bay_actual`]: bay, [`${R}/row_actual`]: row, [`${R}/tier_actual`]: tier,
    [`${R}/actual_at`]: now, [`${R}/actual_by`]: by || '', [`${R}/_pos_src`]: null,
    [`${R}/bay_assign`]: null, [`${R}/row_assign`]: null, [`${R}/tier_assign`]: null, [`${R}/assign_at`]: null, [`${R}/assign_by`]: null,
  };
  if (cur && typeof cur === 'object') {
    const mv = Array.isArray(cur.moves) ? cur.moves : [];
    const from = cur.bay_actual && !String(cur.bay_actual).startsWith('__') ? `${cur.bay_actual}-${cur.row_actual}-${cur.tier_actual}` : '';
    patch[`${R}/moves`] = [...mv, { at: now, by: by || '', why: 'actual', from, to, byCn: '' }].slice(-40);
  }
  const rec = { by, at: now };
  const eq = String(equip || '').trim();
  if (eq) rec.equip = eq;
  if (sl.carry) Object.assign(rec, sl.carry);
  patch[`completed/${sl.target || cn}`] = rec;   // 5.38-01 (02c): 옛 번호 열쇠에 자동 기록만 있으면 그 칸에(두 기록 금지)
  _emitDone(voyageKey, 'loading', [cn]);   // 5.67: 이 길로 실은 풀 FR 도 «사진이 필요합니다» 를 알린다
  await _ackOrQueue(update(ref(db, base), patch), '빈 칸 넣기(자리 + 선적 완료)');
  _tallyInspector(voyageKey, 'loading', by);
  logWork('완료', { voyageKey, mode: 'loading', cn });
  return { ok: true };
}
//  ★ 4.86-02 (정밀 검토 2026-11-10): 완료·보고 쓰기의 서버 확인을 끝없이 기다리지 않는다.
//    SDK 의 set·update 약속은 서버가 받아 줘야 끝난다 — 신호가 약하면 화면의 «처리 중»(busy)이 안 풀려 다음 컨 확인이 막힌다.
//    쓰기 자체는 SDK 가 화면에 바로 반영하고 연결되면 보낸다(종전과 같음). 여기서는 8초 뒤 «기다림»만 놓아 주고, 나중에 실패하면 띠로 알린다.
const WRITE_ACK_WAIT_MS = 8000;
//  5.31-01 (감사 중) — 끊긴 줄 이미 알면 다음 쓰기부터는 8초를 다시 기다리지 않는다(1.5초). 종전엔 «중단+시작» 바꿈 보고의 네 쓰기가 8초씩 32초를 기다려 또 멈춘 것처럼 보였다.
//    «한 번 붙었다가 끊긴» 것만 끊김으로 본다 — 켜자마자의 false(아직 붙기 전)와 연막 스텁(값 없음)은 종전 8초 그대로.
const WRITE_ACK_WAIT_OFFLINE_MS = 1500;
let _connSeen = false, _connNow = null, _connSub = null;
function _connWatch() {
  if (_connSub) return;
  try { _connSub = onValue(ref(db, '.info/connected'), (s) => { const v = !!(s && s.val()); if (v) _connSeen = true; _connNow = v; }); }
  catch (e) { _connSub = () => {}; console.warn('[5.31-01] 연결 상태 구독 실패 — 늘 8초 기다림:', e); }
}
const _queuedAt = {};   // 5.68: 서버 확인을 못 받고 줄 선 쓰기의 때(이름별) — 부르는 쪽이 «적었어요» 라고 하지 않게
function _ackOrQueue(p, what) {
  _connWatch();
  const waitMs = (_connSeen && _connNow === false) ? WRITE_ACK_WAIT_OFFLINE_MS : WRITE_ACK_WAIT_MS;
  let t = null, waited = false;
  p.catch((e) => { if (waited) _writeNotice(`${what} 저장이 서버에서 거절됐어요 — 다시 확인해 주세요 (${String((e && e.message) || e).slice(0, 60)})`); });
  return Promise.race([
    p,
    new Promise((res) => { t = setTimeout(() => { waited = true; _writeNotice(`${what} — 신호가 약해요. 화면에는 반영했고 연결되면 저장됩니다(그때까지 앱을 닫지 마세요)`); _queuedAt[what] = Date.now(); res(undefined); }, waitMs); }),
  ]).finally(() => { if (t) clearTimeout(t); });
}
//  5.31-01: 작업 보고 창의 진행 표시(activeWork) 쓰기 — 서버 응답을 끝없이 기다리지 않는다(_ackOrQueue 한 벌, 8초 뒤 «신호가 약해요 — 연결되면 저장» 띠).
//    실사건 MAMP 646N 2026-11-29 14:53 — 2호기 «선적 중단하고 양하 시작» 중 신호가 끊겨 양하 진행 표시 쓰기가 응답을 기다리며 «저장 중…» 에서 멈췄고,
//    검수사가 다시 접속하느라 앱을 닫아 줄 서 있던 «선적 중단» 보고 글도 사라졌다(검수사 15:06 «선적중단 양하시작 보고시에 멈춤현상이 있었고»).
export function fbSetAckOrQueue(path, val, what) {
  return _ackOrQueue(set(ref(db, path), val), what);
}
//  3.60-09: 지금 값을 «막지 않고» 본다 — 구독 캐시면 즉시, 아니면 1.5초까지만 기다리고 모르면 null(쓰는 쪽은 종전대로 진행).
async function _peekVal(r, ms = 1500) {
  let t = null;
  try {
    const got = await Promise.race([
      get(r).then((s) => ({ v: s.val() })),
      new Promise((res) => { t = setTimeout(() => res(null), ms); }),
    ]);
    return got ? got.v : null;
  } catch (e) { return null; } finally { if (t) clearTimeout(t); }
}
//  5.38-01 (02c): 읽기 결과를 «없음(null)»과 «못 읽음(undefined)»으로 가른다 — 못 읽은 것을 없는 것으로 믿고 «완료 아님·취소됨» 을 답하지 않으려고.
async function _peekRead(r, ms = 1500) {
  let t = null;
  try {
    const got = await Promise.race([
      get(r).then((s) => ({ v: s.val() })),
      new Promise((res) => { t = setTimeout(() => res(null), ms); }),
    ]);
    return got ? got.v : undefined;
  } catch (e) { return undefined; } finally { if (t) clearTimeout(t); }
}
//  ★ 5.38-01 (02c) — 한 컨의 완료 칸이 DB 어느 열쇠에 있는가(번호 변경 prevCn · 번호 오타 짝 termCn). 판정은 utils.cnSlotOf 한 벌.
//    화면은 foldCnChange 로 옛 번호 완료를 새 번호 칸에 보여 준다 — 쓰는 쪽도 같은 칸을 따라가야 취소·다시 완료가 조용히 헛돌지 않는다.
//    읽기는 구독 캐시에서 온다(_peekVal 과 같다). completed 를 못 읽으면 known:false — 부르는 쪽이 종전 동작(그 번호 열쇠 하나)으로 간다.
async function _slotOf(voyageKey, mode, cn) {
  const base = `voyages/${voyageKey}/${mode}`;
  const [comp, edi, rec] = await Promise.all([
    _peekRead(ref(db, `${base}/completed`)),
    _peekRead(ref(db, `${base}/ediContainers`)),
    _peekRead(ref(db, `${base}/records/${cn}`)),
  ]);
  if (comp === undefined) return { known: false, keys: [], target: cn, prev: undefined, carry: null };
  const sec = { completed: comp || {}, ediContainers: edi || {}, records: rec ? { [cn]: rec } : {} };
  return { known: true, ...cnSlotOf(sec, cn) };
}
//  4.42-04: 그 컨이 «지금 DB 에서» 이미 완료됐는가 — 양하 자리 기록 직전(칸 주인이 다른 기기에서 먼저 완료됐으면 한 칸 두 대가 되지 않게). 못 읽으면(1.5초·통신) false — 종전대로 진행한다.
export async function fbPeekCompleted(voyageKey, mode, cn) {
  const sl = await _slotOf(voyageKey, mode, cn);   // 5.38-01: 옛 번호(번호 변경·오타 짝) 완료도 같은 칸
  if (sl.known) return !!(sl.prev && sl.prev.at);
  const v = await _peekVal(ref(db, `voyages/${voyageKey}/${mode}/completed/${cn}`));
  return !!(v && v.at);
}
//  3.60-09: 쓰기 층이 사람에게 한 줄 알릴 때(App 의 띠 — 조회만 안내와 같은 자리). 브라우저 밖(연막·노드)에서는 조용히 넘어간다.
function _writeNotice(message) {
  try { window.dispatchEvent(new CustomEvent('writeNotice', { detail: { message } })); } catch (x) { /* 알릴 화면 없음 */ }
}
function _hhmm(ts) {
  const d = new Date(Number(ts) || 0);
  return Number.isNaN(d.getTime()) ? '' : `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

// ── V9.16(2026-07-27): 검수원 개인 누적 실적 — fbAddShipVoyageInspector가 완성된 채
//   호출 0회로 방치돼, 수석이 완료 저장하면 그 항차 실적이 화면에서 증발했다(전면 점검 §1-1).
//   완료 1건마다 ships/{shipId}/voyages/{key}/inspectors/{이름}에 누적한다.
//   비차단·실패 무시 — 검수 완료 흐름을 절대 막지 않는다. info는 항차별 1회만 읽고 캐시.
const _tallyInfoCache = {};
function _tallyInspector(voyageKey, mode, by) {
  if (!voyageKey || !by) return;
  (async () => {
    try {
      let info = _tallyInfoCache[voyageKey];
      if (info === undefined) {
        const snap = await get(ref(db, `voyages/${voyageKey}/info`));
        info = snap.exists() ? snap.val() : null;
        _tallyInfoCache[voyageKey] = info;
      }
      if (!info) return;
      const shipId = resolveShipKey(info.imo || info.callsign || String(info.vsl || '').toUpperCase().replace(/\s+/g, ''));
      if (!shipId) return;
      await fbAddShipVoyageInspector(shipId, voyageKey, by, mode);
    } catch { /* 통계는 놓쳐도 검수는 계속 */ }
  })();
}

// V8.71: 여러 컨 완료를 한 번의 멀티패스 update로 — 트윈 수정에서 "한 대만 먼저 선적" 방지 (둘 다 되거나 둘 다 안 되거나).
// TallyOne 1.55: 트윈도 갱(호기)을 남긴다 — 위 `fbCompleteContainer` 와 같은 이유·같은 모양.
//   검수사 원문 — *"장비를 바꿔서 해야 하는데 4호기로 다함.
//   이걸로 제출하면 2호기에서 작업한 인원은 그날 인건비를 받지 못함."*
//   ⚠ `equip` 은 맨 뒤 선택 인자다 — 기존 호출부 4곳은 안 넘겨도 그대로 동작한다.
export async function fbCompleteContainersAtomic(voyageKey, mode, cns, by, equip = '') {
  assertCanRecordWork('완료');
  equip = await askCraneBeforeComplete(voyageKey, mode, String(equip || '').trim(), cns);   // 4.85: 같은 이유 — 한 번 묻는다
  const patch = {};
  const at = Date.now();
  const all = cns.filter(Boolean);
  const eq = String(equip || '').trim();
  //  ★ 4.86-02 (정밀 검토 2026-11-10): 묶음 완료도 한 대 완료(fbCompleteContainer · 3.60-09)와 같은 보호를 한다 — **사람이 이미 완료한 컨은 덮지 않는다.**
  //    종전엔 이 검사가 없어 다른 기기가 먼저 완료한 트윈을 다시 누르면 by·equip(인건비 근거)이 바뀌고 개인 실적이 두 번 셌다.
  //    읽기는 _peekVal 한 벌(구독 캐시면 즉시 · 1.5초 안에 못 읽으면 종전대로 쓴다 — 완료를 막지 않는다).
  //  5.38-01 (02c): 한 대 완료와 같은 칸 판정(_slotOf · utils.cnSlotOf) — 옛 번호 완료도 «이미 완료», 옛 번호 자동 기록은 그 열쇠에 덮는다.
  const slots = await Promise.all(all.map((cn) => _slotOf(voyageKey, mode, cn)));
  const prevs = await Promise.all(all.map((cn, i) => (slots[i].known ? slots[i].prev : _peekVal(ref(db, `voyages/${voyageKey}/${mode}/completed/${cn}`)))));
  const already = all.filter((cn, i) => prevs[i] && !isAutoDone(prevs[i]));
  const list = all.filter((cn) => !already.includes(cn));
  if (already.length) _writeNotice(`${already.map((cn) => String(cn || '')).join('·')} 는 이미 완료돼 있어요 (덮지 않았어요)`);
  if (!list.length) return { ok: false, already: true, done: [], skipped: already };
  for (const cn of list) {
    const s = slots[all.indexOf(cn)] || {};
    patch[`voyages/${voyageKey}/${mode}/completed/${s.target || cn}`] = { ...(eq ? { by, at, equip: eq } : { by, at }), ...(s.carry || {}) };
  }
  _emitDone(voyageKey, mode, list);   // 5.64: 트윈은 두 대를 한 번에
  await _ackOrQueue(update(ref(db), patch), '완료');
  for (const cn of list) _markLoadedPos(voyageKey, mode, cn, by, list);   // 1.50: 트윈 둘 다 경로 남김 · 4.23-01: 같이 실은 컨은 맞교환 계산에서 둘 다 «누르기 직전» 상태로
  for (const _ of list) _tallyInspector(voyageKey, mode, by);   // V9.16: 트윈도 대수만큼 누적
  logWork('완료', { voyageKey, mode, cns: list });
  return { ok: true, done: list, skipped: already };
}
// V7.99-16 / V8.04: 초과 컨(신고 리스트에 없는데 내려진 것) 기록.
//   EDI/리스트에 없는 번호라 completed에 단독 기록 + extras 노드에 별도 보관(신고 점검이 모음).
//   V8.04: 신고서 작성에 필요한 기본 정보(규격·F/E·타입·실번호·데미지 유무)를 함께 저장.

// 2.79: CATOS 터미널 실적(termWork)을 수석 승인으로 completed 에 일괄 반영.
//   검수사 확정 — «수석이 승인 버튼으로 일괄 반영». 대상 계산은 utils.computeTermApply 한 벌.
//   ⛔ 현장 기록 보호 — 누르는 순간 termWork·completed 를 **새로 읽어**(get) 그 사이 검수원이
//     찍은 컨을 덮지 않는다. 반영은 추가(add)뿐, 덮어쓰기(overwrite) 없음.
//   ⚠ _tallyInspector·_markLoadedPos 는 부르지 않는다 — 터미널 반영분은 검수원 작업량이 아니다.
export async function fbApplyTermWork(voyageKey, mode) {
  assertCanWork('터미널 실적 반영');
  const base = `voyages/${voyageKey}/${mode}`;
  const [twSnap, compSnap] = await Promise.all([
    get(ref(db, `${base}/termWork`)),
    get(ref(db, `${base}/completed`)),
  ]);
  const entries = computeTermApply(twSnap.val() || {}, compSnap.val() || {});
  if (!entries.length) return { ok: true, applied: 0 };
  const patch = {};
  for (const [cn, rec] of entries) patch[`${base}/completed/${cn}`] = rec;
  await update(ref(db), patch);
  logWork('터미널 실적 반영', { voyageKey, mode, cns: entries.map((e) => e[0]) });
  return { ok: true, applied: entries.length };
}

// ── 4.11: 교대 시각(06:30·17:30) 터미널 스냅샷 — 수집기(MailPilot 2.43 shiftsnap.py)가 term_snapshot 에 적는다 ──
//   검수사 2026-10-07 «자동으로 읽어서 승인을 버튼을 누르면 적용되게 해주세요» · «제 전용으로».
//   ⚠ 소유자 전용 — 보는 것도 반영도 여기서 막는다(화면 단추를 감추는 것은 보조다).
//   ⚠ 구독하지 않는다 — 한 번 읽기(get)뿐이다. 일반 검수원 폰은 이 노드를 받지 않는다(다운로드 비용 0).
//   ⚠ 반영은 fbApplyTermWork 와 같은 규칙 — completed 에 **추가만**(이미 있는 컨은 건너뜀 · 검수원 기록을 안 덮음). 판정은 utils.snapApplyEntries 한 벌.
function assertOwner(what, by) {
  const who = String(by || getMeToday() || '').trim();
  if (isOwnerName(who)) return;
  const e = new Error(`${what || '이 작업'} 은 소유자만 할 수 있습니다.`);
  e.ownerOnly = true;
  throw e;
}

//  ★ 감사 2026-10-07 — 이름은 화면이 «지금 로그인한 사람(by)» 을 넘긴다. getMeToday() 는 하루 지나면 비는 편의값이라 어제 열어 둔 탭에서 소유자가 막히던 것을 막는다.
export async function fbGetTermSnapshot(by) {
  assertOwner('교대 시각 터미널 기준 보기', by);
  const s = await get(ref(db, 'term_snapshot'));
  const v = s.val();
  return v && typeof v === 'object' ? v : {};
}

//  ★ 4.37 — 소유자 «💳 AI 비용». 검수사 2026-10-19 «비용관리 보고는 소유자 관리 안에둡니다» · Console 화면을 보내며 «이것도 같이 넣어 주세요».
//   미르·사진 읽기 호출 기록 세 노드(mir_model_log · ai_call_log · mir_websearch)를 날짜마다 한 번 읽는다 — 구독하지 않는다(펼칠 때·새로 고침 때만).
//   설정은 mir_config 에서 **키가 아닌 칸만** 하나씩 읽는다(claudeKey·aiKey 는 이 함수가 읽지도 돌려주지도 않는다).
//   ai_console — Console 첫 화면 숫자(크레딧 잔액·이번 달 지출·한도·7일 토큰). 크레딧·한도는 어떤 API 로도 못 받아 소유자가 적는다.
const AI_CFG_FIELDS = ['claudeModel', 'claudeOpusModel', 'visionProvider', 'dailyCap', 'webSearchUsd', 'claudeDailyUsd', 'enabled', 'model'];
export async function fbGetAiCost(dayKeys, by) {
  assertOwner('AI 비용 보기', by);
  const keys = [...new Set((Array.isArray(dayKeys) ? dayKeys : []).filter((k) => /^\d{6}$/.test(String(k))))].slice(0, 40);
  const days = await Promise.all(keys.map(async (day) => {
    const [a, b, c] = await Promise.all(['mir_model_log', 'ai_call_log', 'mir_websearch'].map((n) => get(ref(db, `${n}/${day}`))));
    return { day, mml: a.val() || {}, acl: b.val() || {}, mws: c.val() || {} };
  }));
  const cfgVals = await Promise.all(AI_CFG_FIELDS.map((f) => get(ref(db, `mir_config/${f}`))));
  const cfg = {};
  AI_CFG_FIELDS.forEach((f, i) => { const v = cfgVals[i].val(); if (v !== null && v !== undefined) cfg[f] = v; });
  const cs = await get(ref(db, 'ai_console'));
  return { days, cfg, console: cs.val() || null };
}
//  Console 숫자 적기 — 숫자 칸만 받아 PATCH(다른 칸은 안 건드림). 누가·언제를 같이 남긴다.
export async function fbSaveAiConsole(patch, by) {
  assertOwner('Console 숫자 적기', by);
  const who = String(by || getMeToday() || '').trim();
  const out = {};
  for (const k of ['credit', 'monthSpend', 'monthLimit', 'tokens7d']) {
    if (!(k in (patch || {}))) continue;
    const raw = patch[k];
    if (raw === '' || raw === null || raw === undefined) { out[k] = null; continue; }
    const v = Number(String(raw).replace(/[$,\s]/g, ''));
    if (!Number.isFinite(v) || v < 0) throw new Error(`숫자가 아닙니다 — ${k}`);
    out[k] = v;
  }
  out.at = Date.now(); out.by = who;
  await update(ref(db, 'ai_console'), out);
  return out;
}

//  «지금 다시 읽기» — 수집기가 1분마다 이 값(밀리초) 하나를 보고, 새 값이면 한 번 읽는다(10분 넘게 묵은 요청은 버린다).
export async function fbRequestTermSnapshot(by) {
  assertOwner('터미널 다시 읽기', by);
  await set(ref(db, 'term_snapshot/_req'), { at: Date.now(), by: String(by || getMeToday() || '') });
}

//  4.28 — **실시간 수집 스위치**(부두별). 검수사 2026-10-16 «온오프 시스템을 만들어 주세요. 실시간 수집 pctc 와 동방 각각의 스위치 · 저만 가능해야 합니다 · 제가 로그인 한곳은 어디든 가능해야 합니다(집 폰 회사)».
//  켜면 수집기(MailPilot 2.44-07 shiftsnap.run_live)가 그 부두의 **작업 중인 배**를 30분마다 읽어 «검수사가 입력 중이 아닌 호기» 의 컨만 완료에 추가한다. 기본은 꺼짐(없는 값 = 꺼짐).
//  ⚠ 쓰는 자리에서 소유자만 통과시킨다(assertOwner) — 일반 검수원은 이 메뉴도 못 연다. 값은 term_snapshot/_live 에 {PCTC,PNCT,by,at}.
export async function fbSetTermLive(pier, on, by) {
  assertOwner('실시간 수집 스위치', by);
  if (pier !== 'PCTC' && pier !== 'PNCT') throw new Error(`스위치 부두가 올바르지 않습니다(${pier})`);
  await update(ref(db, 'term_snapshot/_live'), { [pier]: !!on, by: String(by || getMeToday() || ''), at: Date.now() });
}

export async function fbApplyTermSnapshot(voyageKey, mode, by) {
  assertOwner('터미널 스냅샷 반영', by);
  assertCanWork('터미널 스냅샷 반영');
  if (mode !== 'discharge' && mode !== 'loading') throw new Error(`반영할 모드가 올바르지 않습니다(${mode})`);
  const base = `voyages/${voyageKey}/${mode}`;
  const [snSnap, compSnap] = await Promise.all([
    get(ref(db, `term_snapshot/${voyageKey}/${mode}`)),
    get(ref(db, `${base}/completed`)),
  ]);
  const snap = snSnap.val();
  const entries = snapApplyEntries(snap, compSnap.val() || {});
  const basis = (snap && snap.basis) || '';
  if (!entries.length) return { ok: true, applied: 0, basis };
  const patch = {};
  for (const [cn, rec] of entries) patch[`${base}/completed/${cn}`] = rec;
  await update(ref(db), patch);
  logWork('터미널 실적 반영', { voyageKey, mode, cns: entries.map((e) => e[0]) });
  return { ok: true, applied: entries.length, basis };
}

// ── 4.39: 마감적용(4.12 fbApplyClosingEdi · 4.17/4.21 applyClosingEdiFile)은 기능째 없앴다 — 검수사 2026-10-19 21:25 «마감 적용기능은 없애주세요 앱을 사용하게 되면 필요 없어지는 기능입니다».
//   그 판이 이미 남긴 완료 기록 `{by:'', src:'edi'}` 는 지난 항차 기록이라 읽는 쪽(utils.isEdiApplied · isAutoDone · completedByLabel)은 그대로 둔다.

export async function fbAddExtraContainer(voyageKey, mode, cn, by, info = {}, equip = '') {
  assertCanRecordWork('초과 컨 추가');
  //  ★ 5.64 — 키자리(자료에 없는 20피트 빈 컨)는 저장하지 않는다. 화면(ExtraContainerModal)과 같은 판정 한 벌(keySlots.keyExtraBlocked)을 저장 직전 항차 자료로 다시 본다.
  if (mode !== 'loading' && keyShipOf({ key: voyageKey }) && keyExtraBlocked({ key: voyageKey }, mode, cn, info)) {
    const vk = await _peekVal(ref(db, `voyages/${voyageKey}`));   // 배·규격·풀/공이 맞을 때만 읽는다 — 항차 본문 구독이 켜져 있어 캐시에서 온다
    if (!vk) throw new Error('이 배 자료를 읽지 못해 키자리인지 확인하지 못했습니다. 신호를 확인하고 다시 눌러 주세요.');
    if (keyExtraBlocked({ ...vk, key: voyageKey }, mode, cn, info)) throw new Error(KEY_EXTRA_BLOCK_TEXT);
  }
  const at = Date.now();
  const eq = String(equip || '').trim();
  const rec = {
    by, at, flag: 'extra',
    ...(eq ? { equip: eq } : {}),   // 1.56: 초과 컨도 갱을 남긴다 — equip 없던 유일한 completed 쓰기 경로였다
    size: info.size || '',      // '20' | '40ST' | '40HC' | '45'
    fe: info.fe || '',          // 'F' | 'E'
    ctype: info.ctype || '',    // '일반' | 'RF' | 'FR' | 'OT' | 'TK'
    temp: info.temp || '',      // 리퍼 온도 (RF일 때)
    seal: info.seal || '',      // 실번호
    damage: info.damage || '',  // '없음' | '있음' | 데미지 내용
    note: info.note || '',
  };
  //  3.60-09 (진단 T10): 사람이 정상 완료한 컨을 «초과» 로 덮지 않는다 — 종전엔 중복 검사 없이 flag:'extra' 로 덮어
  //    정상 완료가 초과로 바뀌었다(양하신고 점검·인건비 근거가 같이 바뀜). 터미널 반영(리스트 밖 컨에도 온다)·앞서 적은 초과(고쳐 적기)는 종전대로 덮는다.
  const cr = ref(db, `voyages/${voyageKey}/${mode}/completed/${cn}`);
  const prev = await _peekVal(cr);
  if (prev && !isAutoDone(prev) && prev.flag !== 'extra') {
    throw new Error(`이미 완료 기록이 있는 컨이에요 — 초과가 아닙니다${prev.by ? ` (${prev.by}${prev.at ? ' ' + _hhmm(prev.at) : ''})` : ''}`);
  }
  await set(cr, rec);
  await set(ref(db, `voyages/${voyageKey}/${mode}/extras/${cn}`), rec);
  logWork('추가컨 넣기', { voyageKey, mode, cn });
}
// 2.06-04 (검수사 «있기는 하되 내릴지는 모르는 미정상태 카톡이나 메시지가 오면 그때 확정하는 상태로»):
//   덱 전용 수화물(EDI·리스트에 없음)의 양하 확정 플래그. records 가 아니라 앱 자체 노드에 두는 이유 —
//   수집기 리스트 병합이 records 를 다시 쓸 때 수동 확정이 증발하지 않게(통째 PUT 보존 원칙).
export async function fbSetLuggConfirm(voyageKey, mode, cn, by) {
  assertCanWork('수화물 확인');   // 5.12 감사 중3: 카톡 통보를 받아 총계에 넣는 자료 확정 — 관리자에게 열어 둔다(취소와 짝)
  await set(ref(db, `voyages/${voyageKey}/${mode}/luggConfirm/${cn}`), { by: by || '', at: Date.now() });
  logWork('수화물 확인', { voyageKey, mode, cn });
}
export async function fbCancelLuggConfirm(voyageKey, mode, cn) {
  assertCanWork('수화물 확인 취소');
  await remove(ref(db, `voyages/${voyageKey}/${mode}/luggConfirm/${cn}`));
  logWork('수화물 확인 취소', { voyageKey, mode, cn });
}
// V8.04: 잘못 기록한 초과 컨 취소(삭제) — completed·extras 양쪽에서 제거.
export async function fbRemoveExtraContainer(voyageKey, mode, cn) {
  assertCanWork('초과 컨 삭제');
  await remove(ref(db, `voyages/${voyageKey}/${mode}/completed/${cn}`));
  await remove(ref(db, `voyages/${voyageKey}/${mode}/extras/${cn}`));
  logWork('추가컨 빼기', { voyageKey, mode, cn });
}
// TallyOne 1.53-02: **취소에는 뜻이 둘이다.** (검수사 확정 2026-08-12)
//   원문 — *"트윈으로 두 대를 들었으면, 앞 컨 기록이 틀렸다고 뒤 컨이 배에서 내려오지는 않는다. 실물은 실려 있다."*
//     · opts.reason = 'notLoaded' (기본) — "잘못 눌렀다". 실물이 안 실렸다 → 완료 삭제 + 위치 원복 + 실체 정리(종전 동작).
//     · opts.reason = 'wrongSlot'        — "실렸는데 자리가 틀렸다". 실물은 배에 있다 → **완료는 유지**하고 자리만 미상으로.
//   종전에는 갈래가 하나뿐이어서 wrongSlot 도 미완료로 되돌렸고, 그러면 **배에 실려 있는 컨이 마감 점검에서
//   안 실린 것으로 세어졌다.** 현장에서 많은 쪽이 wrongSlot 이다.
//   ⛔ `{mode}/completed` 는 현장 기록이다 — wrongSlot 갈래에서는 절대 지우지 않는다.
//   ⚠ 어느 갈래든 취소 사실은 `moves` 에 반드시 한 줄 남긴다(meta.force).
//     실측 2026-08-12 WFHU1403890 — `bay_orig` 가 없거나 자리가 안 바뀐 컨은 조기 반환이라
//     `_updatePositionFields` 를 지나지 않아 **아무 기록도 안 남았다.**
//   실패를 성공으로 보고하지 않는다 — 종전 `catch { return { ok: true } }` 는 취소가 안 됐는데도 됐다고 답했다.
//  취소가 되돌릴 칸에 이미 다른 컨이 있나 — 그 컨번호, 없으면 null
async function _slotHolderOf(voyageKey, mode, cn, at) {
  const [ediSnap, recAllSnap] = await Promise.all([
    get(ref(db, `voyages/${voyageKey}/${mode}/ediContainers`)),
    get(ref(db, `voyages/${voyageKey}/${mode}/records`)),
  ]);
  const ediMap = ediSnap.val() || {}, recMap = recAllSnap.val() || {};
  const obInt = String(parseInt(at.bay, 10));
  for (const otherCn of new Set([...Object.keys(ediMap), ...Object.keys(recMap)])) {
    if (otherCn === cn) continue;
    const e = ediMap[otherCn] || {}, r = recMap[otherCn] || {};
    // TallyOne 1.47: 위 재배정 함수와 같은 잣대(`!== undefined`). 종전 `||` 는 미배정(`''`)을
    //   EDI 계획 자리로 되살려, **이미 비운 컨이 원자리를 막고 있는 것으로** 읽혔다.
    //  ★ 4.23-01 2차(감사 하-1): 재배정과 같은 한 벌(_dbPosOf — 실자리 → 기록 자리 → 계획). 종전엔 실자리만 적힌 컨(기록지 사진·맞교환 자리 확인)을
    //    제 계획 칸에 있는 것으로 읽어, 그 컨이 실제로 실린 원자리를 비어 있다고 보고 되돌렸다.
    const { bay: xb, row: xr, tier: xt } = _dbPosOf(r, e);
    if (xb && String(parseInt(xb, 10)) === obInt && String(xr) === String(at.row) && String(xt) === String(at.tier)) return otherCn;
  }
  return null;
}
//  5.67-01 (02b): 이 컨의 자리를 마지막으로 정한 것이 «⇅ 앞뒤 맞교환»(이력 why 'twinSwap')이면 그 칸, 아니면 null(종전 취소 그대로). 확인('loaded')과 그 칸으로 돌아온 취소는 건너뛰어 본다.
function _twinSwapSlotOf(rec) {
  const mv = rec && Array.isArray(rec.moves) ? rec.moves : [];
  let i = mv.length - 1;
  while (i >= 0 && mv[i] && (mv[i].why === 'loaded' || mv[i].why === 'cancel')) i--;
  if (i < 0 || !mv[i] || mv[i].why !== 'twinSwap') return null;
  const to = String(mv[i].to || ''), p = /^(\d+)-([^-]+)-([^-]+)$/.exec(to);
  if (!p || mv.slice(i + 1).some((x) => x.to !== to && x.to !== '자리 없음')) return null;   // 그 뒤 다른 칸으로 갔다
  return { bay: String(parseInt(p[1], 10)), row: p[2], tier: p[3] };
}
export async function fbCancelComplete(voyageKey, mode, cn, opts = {}) {
  assertCanWork('완료 취소');
  const reason = opts.reason === 'wrongSlot' ? 'wrongSlot' : 'notLoaded';
  const by = opts.by || (reason === 'wrongSlot' ? '자리취소' : '취소원복');
  let _removed = false;   // 4.86-02: 완료 삭제까지는 됐는지 — 그 뒤 자리 원복에서 끊기면 «반쯤 취소»를 호출부에 알린다
  try {
    const recSnap = await get(ref(db, `voyages/${voyageKey}/${mode}/records/${cn}`));
    const rec = recSnap.val();

    // 자리는 그대로 두고 취소 사실만 한 줄 남긴다(실체 위치는 why:'cancel' 규칙으로 함께 지워진다).
    const logInPlace = async (why) => {
      const ediSnap = await get(ref(db, `voyages/${voyageKey}/${mode}/ediContainers/${cn}`));
      const e = ediSnap.val() || {};
      const b = rec && rec.bay !== undefined ? rec.bay : (e.bay || '');
      const r = rec && rec.row !== undefined ? rec.row : (e.row || '');
      const t = rec && rec.tier !== undefined ? rec.tier : (e.tier || '');
      await _updatePositionFields(voyageKey, mode, cn, b, r, t, by, { why, force: true });
    };

    if (reason === 'wrongSlot') {
      // 실물은 배에 있다 — 완료는 그대로 두고 자리만 비워 '자리 미지정' 목록에 띄운다. 실체 위치는 지운다.
      //   ⚠ 임시창고(`__STG__`)는 '자리 없음'을 뜻하는 정상 상태라 _updatePositionFields 가 손대지 않는다.
      await _updatePositionFields(voyageKey, mode, cn, '', '', '', by, { why: 'wrongSlot', force: true });
      logWork('자리 취소', { voyageKey, mode, cn });
      return { ok: true, reason, keptCompleted: true, unassigned: true, restored: false };
    }

    //  ★ 5.38-01 (02c): 화면이 옛 번호 완료를 새 번호 칸에 보여 줬으면(번호 변경 prevCn · 오타 짝 termCn) 그 옛 열쇠까지 지운다 — utils.cnSlotOf 한 벌.
    //    종전 remove(completed/새번호) 는 그 열쇠가 없어도 성공으로 끝나 «취소됨» 을 답했고, 다음 스냅샷에 옛 번호 완료가 다시 완료로 보였다.
    //    지울 기록이 없으면 성공이라 답하지 않는다 · 지운 뒤 되읽어 남아 있으면 실패로 답한다(조용한 실패 금지).
    const _base = `voyages/${voyageKey}/${mode}`;
    const sl = await _slotOf(voyageKey, mode, cn);
    if (sl.known && !sl.keys.length) return { ok: false, reason, notCompleted: true, error: '이미 취소되었거나 완료 기록이 없습니다' };
    const _keys = sl.known ? sl.keys : [cn];
    await update(ref(db), Object.fromEntries(_keys.map((k) => [`${_base}/completed/${k}`, null])));
    const _left = await Promise.all(_keys.map((k) => _peekRead(ref(db, `${_base}/completed/${k}`))));
    if (_left.some((x) => x)) return { ok: false, reason, error: `완료 취소가 서버에 닿지 않았어요(${_keys.filter((k, i) => _left[i]).join('·')}) — 다시 해 주세요` };
    //  02d: 완료 기록을 못 읽어 그 번호 열쇠만 지운 길(known:false)도 — 끝에 칸을 다시 읽어 아직 완료(옛 번호 열쇠 등)로 보이면 ok 를 돌려주지 않는다.
    if (!sl.known) {
      const _after = await _slotOf(voyageKey, mode, cn);
      if (_after.known && _after.keys.length) return { ok: false, reason, error: `완료 취소가 다 되지 않았어요 — 아직 완료로 남은 기록(${_after.keys.join('·')})이 있습니다. 다시 해 주세요` };
    }
    _removed = true;
    logWork('완료 취소', { voyageKey, mode, cn });
    //  5.67-01 (02b): 앞뒤 맞교환한 컨은 확인을 누르기 바로 전 자리(맞교환한 자리)로 돌아간다. 원계획 칸에는 짝이 실려 있어, 그리로 되돌리면 자리 없이 남고 다시 확인해도 실자리가 안 적힌다.
    const tw = _twinSwapSlotOf(rec);
    if (tw && !(await _slotHolderOf(voyageKey, mode, cn, tw))) {
      await _updatePositionFields(voyageKey, mode, cn, tw.bay, tw.row, tw.tier, by, { why: 'cancel', force: true, toAssign: true });
      return { ok: true, reason, restored: true, twinSwap: true, orig: tw };
    }
    // V8.80: 취소 = 위치도 원계획(bay_orig)으로 원복 (사용자 확정 2026-07-08 — 원복돼야 수정 여부를 알 수 있다).
    //   원자리에 다른 컨이 있으면 미배정으로 두고 알림용 정보 반환.
    if (!rec || rec.bay_orig === undefined) { await logInPlace('cancel'); return { ok: true, reason, restored: false, noOrig: true }; }
    const ob = rec.bay_orig || '', orow = rec.row_orig || '', ot = rec.tier_orig || '';
    const changed = (rec.bay || '') !== ob || (rec.row || '') !== orow || (rec.tier || '') !== ot;
    if (!changed) { await logInPlace('cancel'); return { ok: true, reason, restored: true, alreadyOrig: true, orig: { bay: ob, row: orow, tier: ot } }; }
    const occupant = ob && orow && ot ? await _slotHolderOf(voyageKey, mode, cn, { bay: ob, row: orow, tier: ot }) : null;
    if (occupant) {
      await _updatePositionFields(voyageKey, mode, cn, '', '', '', by, { why: 'cancel', byCn: occupant, force: true });
      return { ok: true, reason, restored: false, origOccupied: occupant };
    }
    await _updatePositionFields(voyageKey, mode, cn, ob, orow, ot, by, { why: 'cancel', force: true });
    return { ok: true, reason, restored: true, orig: { bay: ob, row: orow, tier: ot } };
  } catch (e) {
    // 실패는 실패로 답한다 — 호출부가 검수사에게 "취소됐다"고 잘못 알리면 그 컨은 영영 안 고쳐진다.
    //  ★ 4.86-02: 완료는 이미 지워졌는데 자리 원복에서 끊긴 경우 — «취소 실패»라고만 하면 화면과 자료가 어긋난다. 어디까지 됐는지 함께 답한다.
    if (_removed) _writeNotice(`${String(cn || '')} 완료는 취소됐지만 자리 원복을 못 했어요 — 자리를 확인해 주세요`);
    return { ok: false, reason, completedRemoved: _removed, error: (_removed ? '완료는 취소됐지만 자리 원복 실패 — ' : '') + String(e && e.message ? e.message : e) };
  }
}

// V8.80: 수동 배정 확인 — 컨을 미배정으로 (수동 작업은 계획 위치에 묶이지 않는다. 사용자 확정 2026-07-08).
export async function fbUnassignContainer(voyageKey, mode, cn, by) {
  await _updatePositionFields(voyageKey, mode, cn, '', '', '', by, { why: 'unassign' });
  logWork('자리 비움', { voyageKey, mode, cn });
}

// M4.9d-fix: 선적 실체 위치 저장 (사용자 도메인: 선적 EDI는 계획만, 선적확인 시 실체 발생)
//   - 계획 위치 c.bay/row/tier는 보존 (EDI 단일 진실)
//   - 실체 위치 c.bay_actual/row_actual/tier_actual에 별도 저장
//   - 수정 안 하면 actual = 계획 (정상 흐름)
//   - 위치 변경 시에만 actual ≠ 계획 (현장 적치 다름)
export async function fbSetActualPosition(voyageKey, mode, cn, actualBay, actualRow, actualTier, by, opts = {}) {   // 5.66 opts.quiet — 완료에 딸린 자동 자리 기록이면 «한 일» 을 따로 남기지 않는다
  assertCanWork('자리 수정');
  await _keyLoadGuard(voyageKey, mode, [{ bay: actualBay, row: actualRow, tier: actualTier }]);   // 5.64: 키자리는 막힌 칸
  const r = ref(db, `voyages/${voyageKey}/${mode}/records/${cn}`);
  // 1.56: 이력 없는 좌표 쓰기였다(독립 재검증 P1-5) — 다른 모든 위치 변경은 moves 를 남기는데
  //   이 직통 경로(상세 모달·베이 빈칸 클릭·수석 편집)만 안 남겨 "지나온 자리"가 끊겼다.
  let _mv = []; let _from = ''; let _mvOk = false;
  try {
    const s = await get(r); const cur = s.val() || {};
    _mv = Array.isArray(cur.moves) ? cur.moves : [];
    if (cur.bay_actual && !String(cur.bay_actual).startsWith('__')) _from = `${cur.bay_actual}-${cur.row_actual}-${cur.tier_actual}`;
    _mvOk = true;
  } catch { /* 이력을 못 읽어도 좌표 저장은 진행 — 단 moves 는 덮지 않는다(3.60-08) */ }
  const _to = actualBay ? `${actualBay}-${actualRow}-${actualTier}` : '';
  await update(r, {
    //  3.58-03: 기록이 처음 생기는 컨(계획 밖 — 기록지 사진의 시프팅 재선적)은 `cn` 칸이 없어 화면이 그 기록을 못 찾았다
    //    (XTPG 541E 24대 실측 — 베이 그림이 저장된 자리 대신 옛 자리를 그림). 키와 같은 값을 같이 적는다.
    cn,
    bay_actual: actualBay || '',
    row_actual: actualRow || '',
    tier_actual: actualTier || '',
    actual_at: Date.now(),
    actual_by: by || '',
    //  3.20: 터미널이 채웠다는 표식은 걷는다 — 이제 사람이 고친 자리다(RTDB update 의 null 은 키 삭제).
    //    보관본에 표식이 굳어 되살아난 경우 안 걷으면 시프팅이 이 자리를 계속 «터미널 것»으로 보고 건너뛴다.
    //    이 함수를 부르는 사람 편집 세 길 — 컨 상세 「위치 지정」·베이 그림 빈 칸·수석 베이상세 편집.
    _pos_src: null,
    //  3.60-03 (감사 지적): 사람이 실물 자리를 적었으면 «정해 준 자리»(*_assign)는 걷는다 — 2.94-06 «한 컨에 자리가 둘일 수 없다».
    //    안 걷으면 완료 때 _markLoadedPos 가 옛 assign 을 집어 지금 적은 실물 자리를 덮는다.
    bay_assign: null, row_assign: null, tier_assign: null, assign_at: null, assign_by: null,
    //  3.60-08 (감사 지적): 이력을 못 읽었으면 moves 를 한 줄짜리로 덮지 않는다 — 지나온 자리가 지워진다.
    ...(_mvOk ? { moves: [..._mv, { at: Date.now(), by: by || '', why: 'actual', from: _from, to: _to, byCn: '' }] } : {}),
  });
  if (!opts.quiet) logWork('자리 고침', { voyageKey, mode, cn });
}
// 실체 위치 삭제 (수정 취소)
export async function fbClearActualPosition(voyageKey, mode, cn, by) {
  assertCanWork('자리 수정');
  const r = ref(db, `voyages/${voyageKey}/${mode}/records/${cn}`);
  // 1.56: 삭제도 이력에 남긴다 — "실체 위치 → 삭제"가 어디서 왜 됐는지 되짚을 수 있게.
  let _mv = []; let _from = '';
  try {
    const s = await get(r); const cur = s.val() || {};
    _mv = Array.isArray(cur.moves) ? cur.moves : [];
    if (cur.bay_actual && !String(cur.bay_actual).startsWith('__')) _from = `${cur.bay_actual}-${cur.row_actual}-${cur.tier_actual}`;
  } catch (e) {
    //  3.60-08 (감사 재판정): 이력을 못 읽으면 **지우지 않는다.** 종전엔 그냥 지우고 moves 를 한 줄로 덮었다.
    //    moves 를 빼고 지우면 «지웠다» 표식(마지막 줄 why:'cancel')이 없어 CATOS 가 지운 자리를 되살린다(utils.applyCatosPos).
    throw new Error(`자리 기록을 못 읽어 지우지 않았어요 — 원인 ${e?.message || e} · 잠시 뒤 다시 눌러 주세요.`);
  }
  await update(r, {
    bay_actual: null,
    row_actual: null,
    tier_actual: null,
    actual_at: null,
    actual_by: null,
    moves: [..._mv, { at: Date.now(), by: by || '', why: 'cancel', from: _from, to: '', byCn: '' }],
  });
  logWork('자리 되돌림', { voyageKey, mode, cn });
}

// M5.1 I: 보관함 처리 — bay_actual='__STG__' 로 마킹
//   - 베이 그리드에서 숨겨지고 보관함 박스에만 표시
//   - 일괄 처리 (영역 선택분 → 보관함)
// TallyOne 2.89: 컨 맞교환(swapFix) — 검수사 확정 2026-08-30 «컨끼리 맞교환».
//   기록↔실물 교정. EDI 원문·ediContainers·records·completed 는 건드리지 않는다 —
//   겹쳐 보는 기록 한 줄이며, 지우면 그대로 되돌아간다. 게이트는 utils.swapFixGate 한 벌.
export async function fbAddSwapFix(voyageKey, a, b, by) {
  assertCanWork('맞교환 등록');
  const r = push(ref(db, `voyages/${voyageKey}/swapFix`));
  await set(r, { a: String(a).toUpperCase(), b: String(b).toUpperCase(), at: Date.now(), by: by || '' });
  logWork('맞바꿈', { voyageKey, mode: '', cns: [a, b] });
  return r.key;
}
export async function fbRemoveSwapFix(voyageKey, id) {
  assertCanWork('맞교환 해제');
  if (!id) return;
  await remove(ref(db, `voyages/${voyageKey}/swapFix/${id}`));
  logWork('맞바꿈 풀기', { voyageKey, mode: '' });
}

//  ★ 5.45 — 맞바꿈을 수석 상황판에서 닫는 쓰기 넷(검수사 2026-12-07 16:31 «어차피 수석의 결정이 필요 합니다» · 17:00 «세관 신고자료에 MGN1 MFN2 남아야 합니다»).
//    MGN 확정 = records/{컨} 에 표식(mgn_pick 'chief'). 맞교환 확정 = swapFix/mgn_{컨} 한 줄 + 표식(mgn_pick 'swap') 을 **여러 경로 한 update** 로(반쪽 저장 없음).
//    판정은 utils.ptkDischargeUnitsOf 한 벌(표식·swapFix 짝 → 확정 MGN). POD 확정(fbPickPod)은 MGN 을 세관 서류에서 지워 이 길과 다르다 — 그 함수는 손대지 않는다.
//    문지기 — 조회만 막음 · 수석·검수사만 · 배가 작업 중 목록(voyages)에 있어야(보관소로 옮겨진 뒤 쓰면 빈 항차가 생긴다 — 2026-12-07 17:00 사고) ·
//    세관 양하 목록 행이 있어야(행을 새로 만들지 않는다) · 이미 내린 컨은 안 됨. 쓰고 되읽어 맞는지 본다 · 응답 없으면 시간 초과로 던진다.
const _MGN_CN_RE = /^[A-Z]{4}\d{7}$/;
const _MGN_PICK_KEYS = ['mgn_pick', 'mgn_picked_by', 'mgn_picked_at', 'mgn_pick_mfn', 'mgn_swap_id'];
function _mgnCn(cn, what) {
  const c = String(cn || '').trim().toUpperCase();
  if (!_MGN_CN_RE.test(c)) throw new Error(`${what} — 컨번호가 이상합니다(${cn || '빈칸'}). 저장하지 않았습니다.`);
  return c;
}
async function _mgnTarget(voyageKey, cn, what) {
  if (!voyageKey || /[.#$[\]/]/.test(String(voyageKey))) throw new Error(`${what} — 항차 키가 이상합니다. 저장하지 않았습니다.`);
  const c = _mgnCn(cn, what);
  const info = (await _withTimeout(get(ref(db, `voyages/${voyageKey}/info`)), `${what} 전 배 확인`)).val();
  if (!info) throw new Error(`${what} — 이 배(${voyageKey})가 작업 중 목록에 없습니다(보관소로 옮겨졌을 수 있습니다). 저장하지 않았습니다.`);
  const base = `voyages/${voyageKey}/discharge`;
  const rec = (await _withTimeout(get(ref(db, `${base}/records/${c}`)), `${what} 전 목록 행 읽기`)).val();
  if (!rec || !rec._customs) throw new Error(`${what} — ${c} 는 이 배 세관 양하 목록에 없습니다. 저장하지 않았습니다.`);
  const comp = (await _withTimeout(get(ref(db, `${base}/completed/${c}`)), `${what} 전 완료 기록 읽기`)).val();
  const tw = (await _withTimeout(get(ref(db, `${base}/termWork/${c}`)), `${what} 전 터미널 실적 읽기`)).val();
  if ((comp && !(typeof comp === 'object' && comp.flag === 'missing')) || tw) throw new Error(`${what} — ${c} 는 이미 양하 완료 기록이 있습니다(내린 컨은 MGN 이 아닙니다). 저장하지 않았습니다.`);
  return { c, rec, recPath: `${base}/records/${c}` };
}
const _mgnWho = (by) => String(by || getMeToday() || '').trim();
const _unverified = (msg) => { const e = new Error(msg); e.unverified = true; return e; };
export async function fbSetMgnPick(voyageKey, cn, opts = {}, by) {
  assertCanWork('MGN 확정');
  assertChief('MGN 확정', by);
  const { c, rec, recPath } = await _mgnTarget(voyageKey, cn, 'MGN 확정');
  if (rec.mgn_pick) return { already: true, how: rec.mgn_pick, by: String(rec.mgn_picked_by || ''), at: Number(rec.mgn_picked_at) || 0 };   // 동시 누름 — 먼저 한 사람 것을 둔다
  const m = String((opts && opts.mfn) || '').trim().toUpperCase();
  const val = { mgn_pick: 'chief', mgn_picked_by: _mgnWho(by), mgn_picked_at: Date.now(), mgn_pick_mfn: _MGN_CN_RE.test(m) && m !== c ? m : '' };
  await _withTimeout(update(ref(db, recPath), val), 'MGN 확정 저장');
  const back = (await _withTimeout(get(ref(db, recPath)), 'MGN 확정 되읽기')).val();
  if (!back || back.mgn_pick !== 'chief' || Number(back.mgn_picked_at) !== val.mgn_picked_at) throw _unverified('MGN 확정을 저장했는데 되읽은 값이 다릅니다 — 서버에 닿지 않았을 수 있습니다. 다시 눌러 주십시오.');
  logWork('MGN 확정', { voyageKey, mode: 'discharge', cn: c });
  return { ok: true, cn: c, ...val };
}
export async function fbClearMgnPick(voyageKey, cn, by) {
  assertCanWork('MGN 확정 풀기');
  assertChief('MGN 확정 풀기', by);
  const c = _mgnCn(cn, 'MGN 확정 풀기');
  const recPath = `voyages/${voyageKey}/discharge/records/${c}`;
  const rec = (await _withTimeout(get(ref(db, recPath)), 'MGN 확정 풀기 전 목록 행 읽기')).val();
  if (!rec) throw new Error(`MGN 확정 풀기 — ${c} 행이 이 배(${voyageKey}) 작업 중 목록에 없습니다(보관소로 옮겨졌을 수 있습니다).`);
  if (rec.mgn_pick === 'swap') throw new Error(`${c} 는 맞교환으로 확정됐습니다 — [맞교환 풀기]로 푸십시오.`);
  if (!rec.mgn_pick) return { already: true };
  const clear = Object.fromEntries(_MGN_PICK_KEYS.map((k) => [k, null]));
  await _withTimeout(update(ref(db, recPath), clear), 'MGN 확정 풀기');
  const back = (await _withTimeout(get(ref(db, recPath)), 'MGN 확정 풀기 되읽기')).val();
  if (!back || back.mgn_pick) throw _unverified('MGN 확정을 풀었는데 되읽은 값에 표식이 남아 있습니다 — 다시 눌러 주십시오.');
  logWork('MGN 확정 풀기', { voyageKey, mode: 'discharge', cn: c });
  return { ok: true, cn: c };
}
export async function fbConfirmSwapPair(voyageKey, mgnCn, mfnCn, by) {
  assertCanWork('맞교환 확정');
  assertChief('맞교환 확정', by);
  const { c, rec, recPath } = await _mgnTarget(voyageKey, mgnCn, '맞교환 확정');
  const m = _mgnCn(mfnCn, '맞교환 확정(MFN)');
  if (m === c) throw new Error('맞교환 확정 — 같은 컨끼리는 맞교환할 수 없습니다.');
  const base = `voyages/${voyageKey}/discharge`;
  const mc = (await _withTimeout(get(ref(db, `${base}/completed/${m}`)), '맞교환 확정 전 MFN 완료 읽기')).val();
  const mt = (await _withTimeout(get(ref(db, `${base}/termWork/${m}`)), '맞교환 확정 전 MFN 실적 읽기')).val();
  if (!((mc && !(typeof mc === 'object' && mc.flag === 'missing')) || mt)) throw new Error(`맞교환 확정 — ${m} 는 아직 양하 기록이 없습니다. 저장하지 않았습니다.`);
  const sfAll = (await _withTimeout(get(ref(db, `voyages/${voyageKey}/swapFix`)), '맞교환 확정 전 맞교환 줄 읽기')).val() || {};
  const same = Object.entries(sfAll).find(([, v]) => v && ((String(v.a).toUpperCase() === c && String(v.b).toUpperCase() === m) || (String(v.a).toUpperCase() === m && String(v.b).toUpperCase() === c)));
  if (rec.mgn_pick === 'swap' && same) return { already: true, id: same[0], by: String(rec.mgn_picked_by || '') };   // 동시 누름 — 두 줄이면 다시 맞바뀐다
  if (rec.mgn_pick) throw new Error(`${c} 는 이미 MGN 확정(${rec.mgn_picked_by || '누군가'})입니다 — 맞교환으로 바꾸려면 먼저 [MGN 확정 풀기]를 누르십시오.`);
  const other = Object.entries(sfAll).find(([, v]) => v && !(same && v === same[1]) && [String(v.a).toUpperCase(), String(v.b).toUpperCase()].some((x) => x === c || x === m));
  if (other) throw new Error(`맞교환 확정 — ${c} 또는 ${m} 가 이미 다른 맞교환(${other[1].a} ↔ ${other[1].b})에 들어 있습니다. 저장하지 않았습니다.`);
  //  ★ 02b — 짝 판정 한 벌(utils.mfnSwapSuspectsOf — 화면 단추와 같은 손질 _postVoyage · 같은 분 끝 시각). 그 짝이 판정에 없거나 길이가 다르면(p.lenDiff) 쓰지 않는다.
  //    항차 한 벌을 한 번 읽는다(누를 때 한 번 — 드문 쓰기).
  const vRaw = (await _withTimeout(get(ref(db, `voyages/${voyageKey}`)), '맞교환 확정 전 짝 판정 자료 읽기')).val();
  if (!vRaw) throw new Error(`맞교환 확정 — 이 배(${voyageKey})가 작업 중 목록에 없습니다. 저장하지 않았습니다.`);
  const vJ = _postVoyage(voyageKey, { ...vRaw, key: voyageKey });
  const nowJ = Math.floor(Date.now() / 60000) * 60000 + 59999;
  const pJ = (mfnSwapSuspectsOf(vJ, null, nowJ).pairs || []).find((p) => p.mgn === c && p.mfn === m);
  if (!pJ) throw new Error(`맞교환 확정 — ${c} ↔ ${m} 는 지금 맞바꿈 짝 판정에 없습니다(자료가 바뀌었을 수 있습니다). 화면을 다시 보고 누르십시오. 저장하지 않았습니다.`);
  if (pJ.lenDiff) throw new Error(`맞교환 확정 — ${SWAP_LEN_DIFF_TEXT}. 저장하지 않았습니다.`);
  const id = same ? same[0] : `mgn_${c}`;
  const at = Date.now(), who = _mgnWho(by);
  const patch = {
    [`${recPath}/mgn_pick`]: 'swap', [`${recPath}/mgn_picked_by`]: who, [`${recPath}/mgn_picked_at`]: at, [`${recPath}/mgn_pick_mfn`]: m, [`${recPath}/mgn_swap_id`]: id,
  };
  if (!same) patch[`voyages/${voyageKey}/swapFix/${id}`] = { a: c, b: m, at, by: who, why: 'mgnSwap' };
  await _withTimeout(update(ref(db), patch), '맞교환 확정 저장');
  const back = (await _withTimeout(get(ref(db, recPath)), '맞교환 확정 되읽기')).val();
  const sb = (await _withTimeout(get(ref(db, `voyages/${voyageKey}/swapFix/${id}`)), '맞교환 줄 되읽기')).val();
  if (!back || back.mgn_pick !== 'swap' || Number(back.mgn_picked_at) !== at || !sb || String(sb.a).toUpperCase() !== (same ? String(same[1].a).toUpperCase() : c)) throw _unverified('맞교환 확정을 저장했는데 되읽은 값이 다릅니다 — 서버에 닿지 않았을 수 있습니다. 다시 눌러 주십시오.');
  logWork('맞바꿈', { voyageKey, mode: 'discharge', cns: [c, m] });
  return { ok: true, id, cn: c, mfn: m };
}
export async function fbUndoSwapPair(voyageKey, mgnCn, id, by) {
  assertCanWork('맞교환 풀기');
  assertChief('맞교환 풀기', by);
  const c = _mgnCn(mgnCn, '맞교환 풀기');
  if (!id || /[.#$[\]/]/.test(String(id))) throw new Error('맞교환 풀기 — 맞교환 줄 키가 없습니다.');
  const sfPath = `voyages/${voyageKey}/swapFix/${id}`, recPath = `voyages/${voyageKey}/discharge/records/${c}`;
  const line = (await _withTimeout(get(ref(db, sfPath)), '맞교환 풀기 전 줄 읽기')).val();
  if (!line) throw new Error(`맞교환 풀기 — 그 맞교환 줄(${id})이 이 배(${voyageKey})에 없습니다(이미 풀렸거나 보관소로 옮겨졌습니다).`);
  if (![String(line.a).toUpperCase(), String(line.b).toUpperCase()].includes(c)) throw new Error(`맞교환 풀기 — 그 줄(${line.a} ↔ ${line.b})에 ${c} 가 없습니다. 풀지 않았습니다.`);
  const rec = (await _withTimeout(get(ref(db, recPath)), '맞교환 풀기 전 목록 행 읽기')).val();
  const patch = { [sfPath]: null };
  if (rec && rec.mgn_pick === 'swap') for (const k of _MGN_PICK_KEYS) patch[`${recPath}/${k}`] = null;
  await _withTimeout(update(ref(db), patch), '맞교환 풀기');
  const sb = (await _withTimeout(get(ref(db, sfPath)), '맞교환 풀기 되읽기')).val();
  const rb = rec ? (await _withTimeout(get(ref(db, recPath)), '맞교환 풀기 목록 행 되읽기')).val() : null;
  if (sb || (rb && rb.mgn_pick === 'swap')) throw _unverified('맞교환을 풀었는데 되읽은 값이 남아 있습니다 — 다시 눌러 주십시오.');
  logWork('맞바꿈 풀기', { voyageKey, mode: 'discharge' });
  return { ok: true, id, cn: c };
}

export const STORAGE_BAY = '__STG__';
// 경로(moves)에 적는 창고 표기 — 좌표가 아니라 장소 이름이다. 화면 문구는 utils.js 가 읽는다.
export const STORAGE_TXT = '창고';

export async function fbBatchMoveToStorage(voyageKey, mode, cns, by, opts = {}) {
  assertCanWork('자리 일괄 이동');
  const updates = {};
  const now = Date.now();
  cns.forEach(cn => {
    const path = `voyages/${voyageKey}/${mode}/records/${cn}`;
    updates[`${path}/bay_actual`] = STORAGE_BAY;
    updates[`${path}/row_actual`] = '00';
    updates[`${path}/tier_actual`] = '00';
    updates[`${path}/actual_at`] = now;
    updates[`${path}/actual_by`] = by || '';
  });
  await update(ref(db), updates);
  if (!opts.quiet) logWork('창고로 옮김', { voyageKey, mode, cns });
}

// TallyOne 1.54: **계획 자리를 남에게 내준 컨은 몸만 창고로 간다.** (검수사 확정 2026-08-12)
//   원문 — *"호텔을 예약하고는 있지만 실제 입실은 안 한 상태로 보면 됩니다. 모든 자리가."*
//         *"계획된 자리가 다른 컨으로 선적이 되었다면 그걸로 끝입니다. 그냥 몸만 창고로 가면 됩니다."*
//         *"애초부터 컨테이너는 창고에 있었습니다. 분명 이름만 빌려줬던 것입니다."*
//   왜 이렇게 바꾸는가 — 실측 DXQD 2631W 선적 335대(2026-08-11~12): 밀어내기 82회 중
//   **진짜 충돌 0회, 헛충돌 82회(100%)**. 종전에는 밀려날 때마다 `bay/row/tier`(계획)를
//   **다른 자리로 고쳐 써서** (a) 계획이 오염되고 (b) 가짜 이동 기록이 쌓였다.
//   TBJU2387722 는 앱 기록상 다섯 번 튕겼지만 **실제로는 한 번도 안 움직였고** 크레인은 05-03-82 에 한 번 놓았다.
//   → 계획(`bay/row/tier`)은 **절대 건드리지 않는다.** 실체만 창고로 찍는다.
//     창고 표식은 기존 `fbBatchMoveToStorage` 와 같은 모양이어야 한다(화면 StorageBox·effectivePos 가 그 모양을 읽는다).
/* ⛔ 2.95: _markPlanTaken 제거 — 호출부 0 (검수사 확정 «이름만 걸린 컨은 밀어내지 않는다»). */


// ============================================================
// V9.07: 선적 확정 플랜 (일항사 협의용) — 3단 계층
//   planDraft   : 초안. 검수사 화면·실선적에 영향 없음.
//   ediContainers bay/row/tier : [확정] 시에만 갱신 = 검수앱 선적 플랜
//   records.bay_actual         : 실체 위치 — 이 API가 절대 건드리지 않는다
// ============================================================
const PLAN_MODE = 'loading';   // 확정 플랜은 선적 전용 (사용자 확정 2026-07-25)

export async function fbSavePlanDraft(voyageKey, draft, by) {
  assertCanWork('선적 플랜 저장');
  const path = `voyages/${voyageKey}/${PLAN_MODE}/planDraft`;
  await set(ref(db, path), { ...draft, _at: Date.now(), _by: by || '' });
  logWork('플랜 임시 저장', { voyageKey, mode: PLAN_MODE });
}

// V9.57(G14): fbClearPlanDraft 삭제 — 저장소 전체 grep 참조 0 확인.

// 확정 — planDraft(또는 넘겨받은 positions)를 ediContainers 계획 위치로 커밋.
//   최초 1회만 EDI 원본을 bay_edi0/row_edi0/tier_edi0에 백업한다(복원용).
//   positions: { cn: {bay,row,tier} | {storage:true} }
export async function fbCommitPlan(voyageKey, positions, by) {
  assertCanWork('선적 플랜 확정');
  await _keyLoadGuard(voyageKey, PLAN_MODE, Object.values(positions || {}));   // 5.64: 키자리로 옮기는 플랜은 확정하지 않는다
  const base = `voyages/${voyageKey}/${PLAN_MODE}`;
  const snap = await get(ref(db, `${base}/ediContainers`));
  const edi = snap.val() || {};
  const updates = {};
  const now = Date.now();
  const hist = [];
  let stored = 0;

  for (const [cn, p] of Object.entries(positions || {})) {
    const cur = edi[cn];
    if (!cur) continue;
    // 원본 백업은 최초 1회만 (이미 있으면 덮지 않는다)
    if (cur.bay_edi0 === undefined || cur.bay_edi0 === null) {
      updates[`${base}/ediContainers/${cn}/bay_edi0`] = cur.bay ?? '';
      updates[`${base}/ediContainers/${cn}/row_edi0`] = cur.row ?? '';
      updates[`${base}/ediContainers/${cn}/tier_edi0`] = cur.tier ?? '';
    }
    const from = `${cur.bay ?? ''}/${cur.row ?? ''}/${cur.tier ?? ''}`;
    if (p && p.storage) {
      // 확정 플랜에서 뺀 컨 — 계획 위치를 비운다 (미배정)
      updates[`${base}/ediContainers/${cn}/bay`] = '';
      updates[`${base}/ediContainers/${cn}/row`] = '';
      updates[`${base}/ediContainers/${cn}/tier`] = '';
      updates[`${base}/ediContainers/${cn}/plan_unassigned`] = true;
      stored++;
      hist.push({ cn, from, to: '__STG__' });
    } else if (p && p.bay) {
      updates[`${base}/ediContainers/${cn}/bay`] = p.bay;
      updates[`${base}/ediContainers/${cn}/row`] = p.row;
      updates[`${base}/ediContainers/${cn}/tier`] = p.tier;
      updates[`${base}/ediContainers/${cn}/plan_unassigned`] = null;
      hist.push({ cn, from, to: `${p.bay}/${p.row}/${p.tier}` });
    }
    updates[`${base}/ediContainers/${cn}/plan_at`] = now;
    updates[`${base}/ediContainers/${cn}/plan_by`] = by || '';
  }

  if (hist.length) {
    updates[`${base}/planHistory/${now}`] = { at: now, by: by || '', count: hist.length, storage: stored, changes: hist.slice(0, 400) };
  }
  updates[`${base}/planDraft`] = null;   // 확정 후 초안 비움
  await update(ref(db), updates);
  logWork('플랜 확정', { voyageKey, mode: PLAN_MODE, cns: hist.map((x) => x.cn) });
  return { committed: hist.length, storage: stored };
}

// EDI 원본 복원 — bay_edi0가 있는 컨을 원 좌표로 되돌리고 백업 필드를 정리한다.
export async function fbRestorePlanFromEdi(voyageKey) {
  assertCanWork('선적 플랜 되돌리기');
  const base = `voyages/${voyageKey}/${PLAN_MODE}`;
  const snap = await get(ref(db, `${base}/ediContainers`));
  const edi = snap.val() || {};
  const updates = {};
  let n = 0;
  for (const [cn, c] of Object.entries(edi)) {
    if (c?.bay_edi0 === undefined || c?.bay_edi0 === null) continue;
    updates[`${base}/ediContainers/${cn}/bay`] = c.bay_edi0;
    updates[`${base}/ediContainers/${cn}/row`] = c.row_edi0 ?? '';
    updates[`${base}/ediContainers/${cn}/tier`] = c.tier_edi0 ?? '';
    updates[`${base}/ediContainers/${cn}/bay_edi0`] = null;
    updates[`${base}/ediContainers/${cn}/row_edi0`] = null;
    updates[`${base}/ediContainers/${cn}/tier_edi0`] = null;
    updates[`${base}/ediContainers/${cn}/plan_unassigned`] = null;
    n++;
  }
  if (n) { await update(ref(db), updates); logWork('플랜 되돌리기', { voyageKey, mode: PLAN_MODE, n }); }
  return n;
}

// ── TallyOne 1.55: **F/E 판정은 한 곳에서만 한다. 빈 값은 「풀 아님」이다.** ─────────
//   종전 이 파일은 시퀀스 게이트에서 `fe !== 'E'` 로 봤다. 그러면 F/E 를 못 읽은 컨(`fe:''`)이
//   **풀로 세어져** 되묻기 모달이 튀어나왔다. 반면 화면(`PositionEditModal.jsx:256`)은 같은 값을
//   `fe === 'F'` 로, 즉 **풀 아님**으로 본다. 같은 컨을 화면과 저장 로직이 다르게 읽으면 앱을 못 믿는다.
//   → `fe === 'F'` 일 때만 풀이다. 빈 값은 엠티로 취급하지도 않고 시퀀스 되묻기 대상에서도 뺀다.
//     근거는 이 파일이 이미 쓰는 원칙과 같다 — *모르면 안 막는 쪽이 안전하다.*
function isFullCn(c) {
  if (!c) return false;
  const v = c.fe;
  return String(v === undefined || v === null ? '' : v).trim().toUpperCase() === 'F';
}

//  ★ 4.23-01 — **재배정이 «이 컨이 지금 DB 에서 어느 칸에 있나»를 읽는 한 벌**(옮기는 컨의 옛 자리 · 충돌 검사 · 밀려난 컨의 빈 칸 검사).
//    실자리(`bay_actual` — «__» 표식 아님) → 기록 자리(`records.bay` — '' 는 1.47 «미배정», 자리 없음) → 계획(EDI). 화면 effectivePos 의 실자리 우선과 같다.
//    종전엔 기록 자리 → 계획만 봐서, 실자리만 적는 길(기록지 사진·컨 상세 «위치 지정»·베이 그림 빈 칸 — fbSetActualPosition)로 다른 칸에 실린 컨을
//    제 계획 칸에 있는 것으로 읽었다 — 그 계획 칸에 다른 컨을 넣으면 실린 컨을 «진짜 충돌»로 밀어내 실자리를 지웠다.
//    4.23-01 부터 자동 가이드가 맞교환 자리(남이 비운 계획 칸)를 카드로 내므로 그 칸이 바로 그런 칸이 된다. 창고 표식은 부르는 쪽이 따로 거른다(종전 그대로).
function _dbPosOf(rec, edi) {
  const r = rec || {}, e = edi || {};
  const ba = r.bay_actual;
  if (ba !== undefined && ba !== null && ba !== '' && !String(ba).startsWith('__') && r.row_actual && r.tier_actual) {
    return { bay: String(ba), row: String(r.row_actual), tier: String(r.tier_actual) };
  }
  return {
    bay: r.bay !== undefined ? r.bay : (e.bay || ''),
    row: r.row !== undefined ? r.row : (e.row || ''),
    tier: r.tier !== undefined ? r.tier : (e.tier || ''),
  };
}

// M3.87: 컨테이너 위치 재배정 (선적 모드용)
//   - 새 위치(bay/row/tier)로 이동
//   - 이력 추적 (edits.bay, edits.row, edits.tier) + 경로 한 줄(moves)
//   - 빈 문자열로 새 위치를 주면 → 미배정으로 변경
//
// opts:
//   · actualWork    — 자연어 탭의 **자동/수동 모드**에서 온다. 1.54 부터 이것으로 시퀀스를 판단하지 않는다.
//                     남은 쓰임은 둘뿐이다 — (a) 이 컨의 이동 사유를 'actual' 로 적는다,
//                     (b) **양하**의 종전 게이트(양하는 판정을 안 바꿨다). 호출부는 그대로 넘기면 된다.
//   · seqConfirmed  — 풀+시퀀스 자리를 뺏겠다고 검수사가 확인해 준 경우. 없으면 그 경우에만 멈추고 묻는다.
//   · displacedMode — 'unassign'(밀려난 컨을 미배정으로) | 'swap'(옛 규칙: 밀려난 컨을 뺏은 컨의 옛 자리로)
//   · swapWith      — 명시적 자리 교환 상대 컨번호. 주면 'swap' 과 같다(「📍 자리 확인」이 쓴다. 「⇅ 앞뒤 맞교환」은 5.67-01 부터 fbSwapTwinPositions).
//
// TallyOne 1.54: **계획은 예약이지 입실이 아니다. 선적 전에는 배 위 어느 자리에도 아무도 없다.**
//   (검수사 확정 2026-08-12) — *"호텔을 예약하고는 있지만 실제 입실은 안 한 상태로 보면 됩니다. 모든 자리가."*
//   *"모든 컨을 창고에 넣어두고 이름만 베이플랜에 적어놓는다."*
//   실측 DXQD 2631W 선적 335대(2026-08-11~12): 밀어내기 82회 중 **진짜 충돌 0회, 헛충돌 82회(100%)**.
//   TBJU2387722 는 앱 기록상 다섯 번 튕겼는데 **실물은 한 번도 안 움직였다** — 크레인은 05-03-82 에 한 번 놓았고
//   종이에도 그 자리 하나뿐이다. 나머지는 앱이 만들어낸 가짜 이동 기록이다.
//   원인은 둘이었다. (a) 예약만 한 자리를 충돌로 봤다 (b) 밀려난 컨의 **계획(bay/row/tier)을 다른 자리로 고쳐 썼다.**
//   → 판정과 처리를 함께 고친다:
//     · 충돌은 **선적확인된 컨**이 그 자리에 있을 때뿐이다. 예약(계획만)은 충돌이 아니다.
//       단 **풀 + 시퀀스 작업**이면 그 컨이 자리 주인이 될 수 있어 검수사에게 묻는다.
//       시퀀스 여부는 **항차 속성**(`info.seqFull`)이지 자동/수동 모드가 아니다 — 검수사 원문:
//       *"선적을 하기 전에 묻습니다. 풀 컨테이너 시퀀스 작업인지 아닌지를.
//         엠티는 안 묻는 이유는 포트만 바뀌지 않으면 언제든 액츄얼이 가능하기 때문입니다."*
//     · 자리를 내준 예약분은 **계획을 그대로 둔 채 몸만 창고로** 간다(`_markPlanTaken`).
//       계획을 고쳐 쓰지 않으니 연쇄 밀림이 원천적으로 없다 — 검수사 원문:
//       *"계획된 자리가 다른 컨으로 선적이 되었다면 그걸로 끝입니다. 그냥 몸만 창고로 가면 됩니다."*
//   ⚠ 이 판정은 **선적** 기준이다. **양하는 종전 그대로** 둔다 — 검수사 확정:
//     *"호텔에 비유하면 손님이 나갔으니 빈방입니다. 언제든 다른 손님을 받을 수 있는(선적 또는 시프팅)."*
//     양하는 계획=실물이라 종전 판정이 맞다.
export async function fbReassignContainerPosition(voyageKey, mode, cn, newBay, newRow, newTier, by, opts = {}) {
  const isLoading = (mode === 'loading');
  await _keyLoadGuard(voyageKey, mode, [{ bay: newBay, row: newRow, tier: newTier }]);   // 5.64: 키자리는 막힌 칸 — 아무것도 쓰기 전에
  // 검수사가 **교환/미배정을 직접 지시한** 경로인가. 지시가 있으면 시퀀스 여부를 되묻지 않는다
  const explicitSwap = !!opts.swapWith || opts.displacedMode === 'swap';
  const explicitMode = explicitSwap || opts.displacedMode === 'unassign';
  // A(옮기는 컨)의 현재 위치를 먼저 캡처 — 명시적 자리 교환(opts.swapWith / displacedMode:'swap')에서만 쓴다.
  //   1.53-02: A 의 계획 자리(recA0/ediA0)는 더 이상 밀려난 컨의 행선지로 쓰지 않으므로 캡처를 지웠다.
  let aOldBay = '', aOldRow = '', aOldTier = '';
  {
    const recSnapA = await get(ref(db, `voyages/${voyageKey}/${mode}/records/${cn}`));
    const ediSnapA = await get(ref(db, `voyages/${voyageKey}/${mode}/ediContainers/${cn}`));
    const recA = recSnapA.val() || {}; const ediA = ediSnapA.val() || {};
    const _pA = _dbPosOf(recA, ediA);   // 4.23-01: 실자리 → 기록 자리 → 계획(한 벌)
    aOldBay = _pA.bay; aOldRow = _pA.row; aOldTier = _pA.tier;
  }
  // 1) 같은 자리에 있는 다른 컨 찾기 (충돌 검사)
  let displaced = null;
  let displacedPlanOnly = false;      // 계획만 걸려 있던(= 예약) 컨을 비켰다
  let displacedIsCompleted = false;   // 그 자리에 **입실한**(선적확인된) 컨이 있었다 = 진짜 충돌
  let ediMap0 = {}, recMap0 = {};
  let seqMode = null;     // 1.55: 'fullSeq' | 'fullOnlySeq' | 'allActual' — 미정이면 null
  let seqFull = false;    // 하위호환 — 「시퀀스인가 아닌가」 한 줄짜리 답(반환값에 그대로 실어 보낸다)
  if (newBay && newRow && newTier) {
    const ediMapRef = ref(db, `voyages/${voyageKey}/${mode}/ediContainers`);
    const recMapRef = ref(db, `voyages/${voyageKey}/${mode}/records`);
    const compMapRef = ref(db, `voyages/${voyageKey}/${mode}/completed`);
    // 1.55: `info/seqFull` 한 필드가 아니라 `info` 를 읽는다 — 세 갈래는 `seqMode` 에 있고
    //   옛 항차는 `seqFull` 밖에 없어 둘을 같이 봐야 한다(`resolveSeqMode` 가 그 대응을 안다).
    const infoRef = ref(db, `voyages/${voyageKey}/info`);
    const [ediSnap, recSnap, compSnap, infoSnap] = await Promise.all([
      get(ediMapRef), get(recMapRef), get(compMapRef),
      isLoading ? get(infoRef) : Promise.resolve(null),   // 시퀀스 여부는 선적에서만 본다
    ]);
    const ediMap = ediSnap.val() || {};
    const recMap = recSnap.val() || {};
    //  5.38-01 (02c): 옛 번호(번호 변경·오타 짝)로 적힌 완료도 그 컨의 «입실» 이다 — 화면과 같은 손질(foldCnChange) 한 벌.
    const compMap = ((foldCnChange({ [mode]: { ediContainers: ediMap, records: recMap, completed: compSnap.val() || {} } })[mode] || {}).completed) || {};
    ediMap0 = ediMap; recMap0 = recMap;   // 1.36: 아래 2)에서 계획 자리 점유 검사에 쓴다
    // 4.26-03: 값이 없으면(미정) **전체 시퀀스('fullSeq')** 로 본다 — 검수사 2026-10-14 «이화면을 없애주세요 기본은 전체 시퀀스로 갑니다 …
    //   일일이 지정하기 힘듭니다». 질문 카드가 없어졌으므로 답이 없는 항차가 기본이다. 이미 답이 저장된 항차는 그 답대로 간다.
    //   (종전 — 미정은 액츄얼로 보고 안 막았다.) 선적에서만 읽으므로(infoSnap) 양하는 그대로 null 이다.
    seqMode = isLoading ? (resolveSeqMode((infoSnap && infoSnap.exists()) ? infoSnap.val() : null) || 'fullSeq') : null;
    seqFull = (seqMode === 'fullSeq' || seqMode === 'fullOnlySeq');
    // ediContainers + records 양쪽 봐서 같은 위치 컨 검색
    const allCnSet = new Set([...Object.keys(ediMap), ...Object.keys(recMap)]);
    const newBayInt = String(parseInt(newBay, 10));  // normalize
    let compHit = null;              // 그 자리에 실려 있는(선적확인된) 컨
    const planHits = [];             // 그 자리에 이름만 걸어 둔 컨들
    for (const otherCn of allCnSet) {
      if (otherCn === cn) continue;
      const ediC = ediMap[otherCn] || {};
      const recC = recMap[otherCn] || {};
      // TallyOne 1.47: **자리 판정 잣대를 이 함수 안에서 하나로 통일한다.**
      //   종전 `recC.bay || ediC.bay` 는 미배정(`bay:''`)을 falsy 로 보고 **EDI 계획 자리로 되살렸다.**
      //   그래서 자리를 비운 컨이 그림에서도 목록에서도 그 칸을 계속 점유했다(유령 충돌).
      //  4.23-01: 실자리가 있으면 실자리(_dbPosOf 한 벌) — 기록지 사진·위치 지정으로 다른 칸에 실린 컨이 제 계획 칸을 막지 않는다.
      const _pC = _dbPosOf(recC, ediC);
      const oBay = _pC.bay, oRow = _pC.row, oTier = _pC.tier;
      if (!oBay) continue;
      // TallyOne 1.54: **창고에 있는 컨은 배 위 자리를 차지하지 않는다.**
      //   1.54 부터 계획은 안 지우므로 한 칸에 이름표가 둘 이상 남는다(뺏긴 컨 + 뺏은 컨).
      //   창고 표식을 안 거르면 이미 창고에 간 컨을 또 밀어내고, 정작 그 자리에 있는 컨은 그대로 남아
      //   **한 칸에 두 대**가 된다. 그림(StorageBox·effectivePos)도 창고 컨을 그리드에서 뺀다 — 같은 잣대다.
      if (String(recC.bay_actual ?? '') === STORAGE_BAY) continue;
      const oBayInt = String(parseInt(oBay, 10));
      if (oBayInt === newBayInt && oRow === newRow && oTier === newTier) {
        if (compMap[otherCn]) { if (!compHit) compHit = otherCn; }   // 입실했다 — 진짜 충돌
        else planHits.push(otherCn);                                 // 예약만 했다
      }
    }
    if (compHit) {
      // 실물이 그 자리에 있다 — **이것만이 진짜 충돌이다.**
      displaced = compHit;
      displacedIsCompleted = true;
      // 2.95: 같은 칸의 예약분(planHits)은 손대지 않는다 — 아래 머리말 참조.
    } else if (planHits.length) {
      if (!isLoading) {
        // 양하는 계획=실물이다. 종전 게이트를 그대로 둔다(액츄얼일 때만 비킨다).
        if (opts.actualWork) { displaced = planHits[0]; displacedPlanOnly = true; }
      } else {
        // 선적 — 아무도 입실 안 한 자리다.
        //
        // ── TallyOne 1.55: **되묻기 게이트는 세 갈래다.** ──
        //   · 'allActual'   — 풀·엠티 전부 바로 내준다(뺏긴 컨은 몸만 창고로).
        //   · 'fullOnlySeq' — **엠티만** 바로 내주고, **풀이면 자리를 지킨다**(되묻기 신호를 돌려준다).
        //                     검수사 원문 — *"엠티는 안 묻는 이유는 포트만 바뀌지 않으면
        //                     언제든 액츄얼이 가능하기 때문입니다."*
        //   · 'fullSeq'     — 풀·엠티 **둘 다** 자리를 지킨다.
        //   미정은 4.26-03 부터 위에서 'fullSeq' 로 채운다(검수사 «기본은 전체 시퀀스로 갑니다»).
        //   F/E 판정은 `isFullCn` 하나로 한다 — 빈 값(`fe:''`)은 풀이 아니므로 어느 갈래에서도 안 막힌다.
        const _bbM = await _peekVal(ref(db, `voyages/${voyageKey}/${mode}/bbFull`));   // 5.67: BB 화물로 등록한 FR 은 저장 판정에서도 풀
        const feView = (x) => {
          if (_bbM && _bbM[x] && _bbM[x].on === true) return { fe: 'F' };
          const r0 = recMap[x] || {}, e0 = ediMap[x] || {};
          return { fe: r0.fe !== undefined ? r0.fe : (e0.fe || '') };
        };
        // ── TallyOne 2.95: **완화는 엠티·시프팅에만.** (검수사 확정 2026-08-31) ──
        //   *"지금 말한건 엠티와 시프팅 관련입니다"* · *"특수화물 풀컨은 기존과 같습니다."*
        //   *"풀은 바꿔치기기능으로 하면 됩니다."*
        //   엠티는 포트만 같으면 어느 칸이든 되고, 시프팅은 내렸다 다시 싣는 것이라 자리가 유동적이다.
        //   → 이름표만 걸린 칸은 **빈 칸**이므로 그냥 받는다. 밀어낼 컨이 없다.
        //   풀·특수화물은 자리가 화물 성질로 정해진다 — 종전 게이트(되묻기·밀어내기) 그대로 두고,
        //   자리를 정말 바꿔야 하면 「⇄ 컨 맞교환」으로 두 컨을 함께 옮긴다.
        const _con = (x) => ({ ...(ediMap[x] || {}), ...(recMap[x] || {}) });
        const _relaxed = (x) => isSlotRelaxed(_con(x));   // 판정은 swapGrade 한 벌
        if (_relaxed(cn) && planHits.every(_relaxed)) {
          // 엠티끼리 — 빈 칸에 그냥 넣는다. displaced 를 세우지 않는다.
        } else {
        const gateOn = !opts.seqConfirmed && !explicitMode;
        let seqBlock = [];
        //  4.26-03(감사 하-1): 넣는 컨의 풀·엠티를 모르면(fe 빈 값 — 선적 목록에 없는 시프팅 컨 등) 전체 시퀀스라도 엠티 주인 칸은 묻지 않고 풀 주인 칸만 지킨다
        //    (1.55 «모르면 안 막는 쪽» · 2.95 시프팅 완화 — 매뉴얼 «엠티·시프팅은 엠티 칸에서 안 묻는다»와 같은 말).
        const feTri = (x) => { const u = String(feView(x).fe || '').trim().toUpperCase(); return u === 'F' ? true : u === 'E' ? false : null; };
        if (gateOn && seqMode === 'fullSeq') seqBlock = feTri(cn) === null ? planHits.filter(x => isFullCn(feView(x))) : planHits.slice();
        else if (gateOn && seqMode === 'fullOnlySeq') seqBlock = planHits.filter(x => isFullCn(feView(x)));
        if (seqBlock.length) {
          // 시퀀스 작업 — 그 컨이 자리 주인이 될 수 있다.
          //   **아무것도 쓰지 않고** 돌아서서 호출부가 검수사에게 묻게 한다(조용히 실패하지 않도록 사유를 준다).
          //   검수사가 "그래도 넣는다"면 호출부가 `seqConfirmed:true` 로 다시 부른다.
          //   ⚠ 반환 모양은 1.54 그대로 두고 키만 더한다(`seqMode`) — 호출부 6곳이 이 모양을 읽는다.
          return {
            ok: false, needConfirm: 'seqFull',
            displaced: seqBlock[0], seqConflict: seqBlock, seqFull: true,
            seqMode,                                       // 1.55: 세 갈래 중 무엇 때문에 막혔나
            seqConflictFull: seqBlock.map(feTri),           // 4.26-03: 주인마다 풀(true)·엠티(false)·모름(null) — 전체 시퀀스가 기본이 되어 엠티 주인도 묻는다(문구가 «(풀)»로 못 박지 않게)
            // 4.26-03: 넣는 컨의 풀·엠티와 포트 · 주인들의 포트 — 검수사 2026-10-14 «다만 풀이 풀끼리만 바뀌는거지 엠티와 풀이 서로 바뀌지는 않습니다.
            //   포트도 바뀌지 않습니다.» 둘이 어긋나면 물음 문구(utils.seqFullConfirmText)가 먼저 경고한다. 포트는 확정 반영 한 벌(resolvedPod).
            incomingFull: feTri(cn),                        // 모르면 null — 문구가 «이 컨 엠티»로 지어내지 않게(감사 하-1)
            incomingPod: String(resolvedPod(ediMap[cn], recMap[cn]) || '').trim().toUpperCase(),
            seqConflictPod: seqBlock.map(x => String(resolvedPod(ediMap[x], recMap[x]) || '').trim().toUpperCase()),
            needConfirmSeq: true,                          // 1.55: 되묻기가 필요하다는 명시 신호
            target: { bay: newBayInt, row: newRow, tier: newTier },
          };
        }
        // ── TallyOne 2.95: **이름만 걸린 컨은 밀어내지 않는다.** (검수사 확정 2026-08-31) ──
        //   원문 — *"18 17 20이란 숫자는 허상입니다. 앱은 선적할 자리를 빈곳이라는것을 항상 인지 합니다.
        //           … 앱은 검수사에게 계획된 플랜을 보여주는것입니다. 그래서 그대로 선적하면 계획된
        //           플랜대로 선적하면 되는것이고 검수사가 다르게 입력하면 어차피 비어 있는곳이니
        //           받아서 선적하면 됩니다"*
        //   그 칸에 걸린 이름표는 **아직 안 실린 컨**이다 = 칸은 비어 있다. 그러니 그냥 받는다.
        //   그 컨을 어디로 보낼지 앱이 정할 이유가 없다 — 실을 때 검수원이 자리를 말해 준다.
        //   ⇒ 1.54 창고 · 1.55 이름표 내려옴 · 2.94-05 «뺏은 컨이 비우는 자리» 는 전부 앱이 지어낸
        //     허상이었고, 그것이 「18대/20대」 · 「미배정」 · 「한 칸 두 대」의 근원이었다.
        //   실측 2026-08-31 MCSC 635S — 앱이 옛 선적 EDI 를 들고 있어 계획을 34번이라 말했고,
        //     그 때문에 위치 수정 20번 → 밀려난 컨 20대가 통째로 만들어졌다. 최종본을 넣으니 0이었다.
        //   ⚠ 엠티·시프팅에서 막는 것은 위 `compHit`(이미 실물이 실린 칸) 하나뿐이다.
        displaced = planHits[0];        // 풀·특수 — 종전대로 밀어낸다(아래 2)에서 자기 계획 자리 또는 자리 비움)
        displacedPlanOnly = true;
        }
      }
    }
  }

  // 2) 자리를 내준 컨(D)이 어디로 가는가.
  //   TallyOne 1.54: **예약분은 몸만 창고로 간다. 계획 자리는 건드리지 않는다.**
  //   검수사 정정 — *"애초부터 컨테이너는 창고에 있었습니다. 분명 이름만 빌려줬던 것입니다."*
  //   그래서 1.53 의 "밀려난 컨은 자기 계획 자리로, 아니면 미배정" 규칙은 **없어진다.**
  //   계획을 애초에 안 건드리니 되돌릴 것이 없고, 갈 데가 없으면 창고다.
  //   종전 규칙이 남는 자리는 둘뿐이다:
  //     · `opts.swapWith`/`displacedMode:'swap'` — 검수사가 **의도한** 교환이다. 교환은 앱의 추측이 아니다.
  //     · **이미 선적확인된 컨**(진짜 충돌) — 실물이 배에 있어 창고로 보내면 "다시 내렸다"가 된다.
  let displacedWasCompleted = false;
  let displacedTo = null;            // 밀려난 컨이 실제로 간 자리 (null = 미배정 또는 창고)
  let displacedToOwnPlan = false;    // 자기 계획 자리로 돌아갔는가
  let displacedToStorage = false;    // 1.54: 몸만 창고로 갔는가(계획은 그대로)
  if (displaced) {
    const recD = recMap0[displaced] || {}, ediD = ediMap0[displaced] || {};
    const newBayIntD = String(parseInt(newBay, 10));
    // 그 자리를 다른 컨이 쓰고 있는가 — 잣대는 위 충돌검사와 같다(`!== undefined`, 창고는 제외).
    //   A(cn)는 지금 새 자리로 떠나므로 제외하고, D 자신도 제외한다.
    const slotFree = (b, r, t) => {
      const bi = String(parseInt(b, 10));
      for (const oc of new Set([...Object.keys(ediMap0), ...Object.keys(recMap0)])) {
        if (oc === cn || oc === displaced) continue;
        const rc = recMap0[oc] || {}, ec = ediMap0[oc] || {};
        const _pO = _dbPosOf(rc, ec);   // 4.23-01: 위 충돌 검사와 같은 한 벌
        const ob = _pO.bay, orw = _pO.row, ot2 = _pO.tier;
        if (!ob) continue;
        if (String(rc.bay_actual ?? '') === STORAGE_BAY) continue;   // 창고 컨은 자리를 안 막는다
        if (String(parseInt(ob, 10)) === bi && orw === r && ot2 === t) return false;
      }
      return true;
    };
    //  5.64: 밀려난 컨도 키자리로 보내지 않는다(잘못 적힌 자리에서 맞바꾼 경우) — 갈 데가 없는 것과 같다.
    const _pD = { bay: recD.bay_orig !== undefined ? recD.bay_orig : (ediD.bay || ''), row: recD.row_orig !== undefined ? recD.row_orig : (ediD.row || ''), tier: recD.tier_orig !== undefined ? recD.tier_orig : (ediD.tier || '') };
    const keyHit = await _keyBlocked(voyageKey, mode, [{ bay: aOldBay, row: aOldRow, tier: aOldTier }, _pD]);
    if (explicitSwap && aOldBay && aOldRow && aOldTier && !keyHit({ bay: aOldBay, row: aOldRow, tier: aOldTier })) {
      // 명시적 자리 교환 — 옛 규칙 그대로 A 의 옛 자리로 보낸다(검수사가 지시한 교환).
      await _updatePositionFields(voyageKey, mode, displaced, aOldBay, aOldRow, aOldTier, by, { why: 'swap', byCn: cn, planOnly: true });
      displacedTo = { bay: aOldBay, row: aOldRow, tier: aOldTier };
    } else if (opts.displacedMode === 'unassign') {
      // 검수사가 명시적으로 미배정을 고른 경우.
      await _updatePositionFields(voyageKey, mode, displaced, '', '', '', by, { why: 'displaced', byCn: cn, planOnly: true });
    /* ⛔ 2.95: 「선적에서 이름만 걸린 컨을 밀어내는」 가지 제거 (검수사 확정 2026-08-31).
       그 컨은 아직 안 실렸다 = 칸은 비어 있다. 앱이 그 컨의 행선지를 정할 이유가 없다.
       1.54 창고 · 1.55 이름표 내려옴 · 2.94-05 «비우는 자리» 가 전부 여기 있었다.
       선적에서는 위 판정부가 `displaced` 를 세우지 않으므로 이 가지에 오지 않는다. */
    } else {
      // 진짜 충돌(이미 실린 컨) 또는 양하 — 1.53 규칙 그대로.
      //   자기 계획 자리가 비어 있으면 거기로, 아니면 미배정으로 두고 검수사가 정한다.
      const pb = recD.bay_orig !== undefined ? recD.bay_orig : (ediD.bay || '');
      const pr = recD.row_orig !== undefined ? recD.row_orig : (ediD.row || '');
      const pt = recD.tier_orig !== undefined ? recD.tier_orig : (ediD.tier || '');
      // 계획 자리가 지금 A 가 들어가는 바로 그 칸이면 갈 데가 없는 것과 같다.
      const sameAsTarget = !!pb && String(parseInt(pb, 10)) === newBayIntD && pr === newRow && pt === newTier;
      if (pb && pr && pt && !sameAsTarget && slotFree(pb, pr, pt) && !keyHit(_pD)) {
        await _updatePositionFields(voyageKey, mode, displaced, pb, pr, pt, by, { why: 'displaced', byCn: cn, planOnly: true });
        displacedTo = { bay: pb, row: pr, tier: pt };
        displacedToOwnPlan = true;
      } else {
        await _updatePositionFields(voyageKey, mode, displaced, '', '', '', by, { why: 'displaced', byCn: cn, planOnly: true });
      }
    }
    // 2.95: 「같은 칸의 다른 이름표도 내린다」 루프 제거 — 이름표는 내리는 것이 아니다.
    //   한 칸에 이름이 둘 걸려 있어도 실물은 하나뿐이고, 그림은 `completed` 로 그린다.
    // V8.70: 자리를 뺏긴 컨이 이미 검수완료된 컨이면 완료 기록을 지우지 않는다.
    //   (구: 무조건 remove → 다른 자리에서 이미 선적확인한 기록이 조용히 사라짐 — 체인시프트 데이터 유실 원인.
    //    오선적이었다면 검수사가 그 번호로 검색해 직접 취소·수정한다.)
    //   1.54: 완료 여부는 위 1)에서 읽은 `completed` 스냅샷으로 이미 안다 — 같은 값을 또 읽지 않는다.
    //   (종전의 `remove(completed/displaced)` 는 없는 노드를 지우는 빈 동작이라 함께 없앴다.)
    displacedWasCompleted = displacedIsCompleted;
  }

  // 3) target 컨 위치 변경
  //   1.50: 액츄얼(실제 실린 자리로 검수원이 지정)과 단순 이동을 사유로 구분한다.
  await _updatePositionFields(voyageKey, mode, cn, newBay, newRow, newTier, by,
    { why: opts.actualWork ? 'actual' : 'move', byCn: displaced || '' });

  //  5.66: 자리를 비우는 부름(두 컨을 맞바꾸려고 잠깐 비우는 것 포함)은 남기지 않는다 — 뒤이어 새 자리를 줄 때 남는다
  if (newBay && !opts.quiet) logWork(explicitSwap && displaced ? '맞바꿈' : '자리 바꿈', { voyageKey, mode, cns: explicitSwap ? [cn, displaced] : [cn] });
  return {
    ok: true, displaced, displacedWasCompleted,
    displacedTo,                                       // 1.53-02: 밀려난 컨이 간 자리 (null = 미배정·창고)
    displacedToOwnPlan,                                // 1.53-02: true = 자기 계획 자리로 돌아갔다
    displacedToStorage,                                // 1.54: true = 몸만 창고로 갔다(계획 자리는 그대로)
    planTaken: [],                                     // 2.95: 이름표는 내리지 않는다 — 호출부 호환을 위해 빈 배열
    displacedUnassigned: !!displaced && !displacedTo && !displacedToStorage,   // 미배정으로 세웠음(호출부 안내용)
    displacedPlanOnly,                                 // 1.47 호환: 계획만 있던 컨을 비켰음
    swappedTo: displacedTo,                            // 기존 이름 유지 — 호출부 안내문이 이 필드를 읽는다
    seqFull,                                           // 1.54: 이 항차가 시퀀스 작업인가(참고용)
    seqMode,                                           // 1.55: 세 갈래 중 무엇인가 (4.26-03: 선적 미정은 'fullSeq' · 양하는 null)
    needConfirmSeq: false,                             // 1.55: 여기까지 왔으면 되묻기는 필요 없었다
  };
}

//  ★ 5.67-01 — 트윈 「⇅ 앞뒤 맞교환」 한 벌(자동 가이드 · 트윈 탭). 검수사 2026-12-24 «앞뒤바뀜을 눌렀더니 둘다 안나오고 하나씩 나오는 현상».
//    종전엔 한 컨을 옮기며 «그 칸 주인»을 찾아 밀어냈다 — 엠티끼리는 주인을 안 찾으므로(2.95) 뒤 컨이 남아 한 칸에 두 대가 되고 카드가 풀렸다(ATPR 2657W 13·15-02-02).
//    여기는 두 컨을 이미 안다. 화면에 보이던 두 자리를 서로 바꿔 update 한 번으로 적는다 — 둘 다 되거나 둘 다 안 되고, 다른 컨은 건드리지 않는다.
//    a·b = 화면의 컨(cn·보이는 자리 bay·row·tier). 던지지 않는다 — { ok:true, pos:{[cn]: 화면 컨에 얹을 칸} } | { ok:false, reason, message: 사람에게 보일 말 }.
const _slotKeyOf = (b, r, t) => (b && r && t && !String(b).startsWith('__') ? `${parseInt(b, 10)}/${String(r).padStart(2, '0')}/${String(t).padStart(2, '0')}` : '');
const _slotTxt = (p) => `${String(parseInt(p.bay, 10)).padStart(2, '0')}-${p.row}-${p.tier}`;
//  기록에 적힌 «사람이 정한 자리» — 실자리, 없으면 정해 준 자리. 둘 다 없으면 ''(계획 자리로 보인다)
const _handSlotOf = (r) => (r ? _slotKeyOf(r.bay_actual, r.row_actual, r.tier_actual) || _slotKeyOf(r.bay_assign, r.row_assign, r.tier_assign) : '');
const _ACTUAL_OFF = { bay_actual: null, row_actual: null, tier_actual: null, actual_at: null, actual_by: null };
const _CARD_POS_OFF = { ..._ACTUAL_OFF, bay_assign: null, row_assign: null, tier_assign: null, assign_at: null, assign_by: null, _pos_src: null, _swap_orig: null, _assign_src: null, _assign_from: null, _assign_byCn: null, _assign_warn: null };
export async function fbSwapTwinPositions(voyageKey, mode, a, b, by) {
  const no = (reason, message) => ({ ok: false, reason, message });
  try { assertCanWork('자리 수정'); } catch (e) { return no('viewOnly', ''); }   // 띠로 이미 알렸다
  const pair = [a, b];
  if (!a || !b || !a.cn || !b.cn || a.cn === b.cn) return no('pair', '두 컨을 다시 골라 주세요.');
  const none = pair.find((c) => !_slotKeyOf(c.bay, c.row, c.tier));
  if (none) return no('noPos', `${none.cn} 는 자리가 없어 맞바꿀 수 없습니다. 위치 지정으로 실은 칸을 넣어 주세요.`);
  const seen = pair.map((c) => _slotKeyOf(c.bay, c.row, c.tier));   // 화면에 보이던 자리
  if (seen[0] === seen[1]) return no('same', `두 컨이 같은 칸(${_slotTxt(a)})으로 적혀 있어 맞바꿀 수 없습니다. 위치 지정으로 실은 칸을 넣어 주세요.`);
  const to = [b, a].map((c) => ({ bay: c.bay, row: c.row, tier: c.tier }));
  try { await _keyLoadGuard(voyageKey, mode, to); }   // 5.64: 키자리는 막힌 칸 — 아무것도 쓰기 전에
  catch (e) { return no('key', String((e && e.message) || KEY_LOAD_BLOCK_TEXT)); }
  const base = `voyages/${voyageKey}/${mode}`;
  const got = await Promise.all(pair.map(async (c) => {
    const [rec, edi, sl] = await Promise.all([_peekRead(ref(db, `${base}/records/${c.cn}`)), _peekRead(ref(db, `${base}/ediContainers/${c.cn}`)), _slotOf(voyageKey, mode, c.cn)]);
    return { rec, edi, sl };
  }));
  //  못 읽었으면 적지 않는다 — 지나온 경로(moves)와 완료 여부를 모른 채 쓰면 이력을 지우거나 실린 컨을 옛 자리에 남긴다
  if (got.some((g) => g.rec === undefined || g.edi === undefined || !g.sl.known)) return no('unread', '자료를 읽지 못해 맞바꾸지 않았습니다. 신호를 확인하고 다시 눌러 주세요.');
  //  다른 폰이 그 사이 옮겼으면(먼저 맞바꾼 것 포함) 덮지 않는다. 화면이 터미널 자리·키자리 손질로 다르게 보이는 컨은 견주지 않는다.
  const away = pair.findIndex((c, i) => {
    const r = got[i].rec, h = _handSlotOf(r);
    return h && h !== seen[i] && !c._pos_src && !c._swap_orig && !keyCellMaybe(voyageKey, r.bay_actual, r.row_actual, r.tier_actual) && !keyCellMaybe(voyageKey, r.bay_assign, r.row_assign, r.tier_assign);
  });
  if (away >= 0) return no('moved', `그 사이 자리가 바뀌어 맞바꾸지 않았습니다. ${pair[away].cn} 는 지금 ${_handSlotOf(got[away].rec).replace(/\//g, '-')} 입니다. 카드를 다시 보고 눌러 주세요.`);
  const patch = {}, pos = {};
  pair.forEach((c, i) => {
    const { rec, edi, sl } = got[i];
    //  실자리로 적혀 있던 컨(완료 · 완료 전 위치 지정 · 터미널 자리)은 실자리를, 나머지는 정해 준 자리를 바꾼다 — 자리의 종류는 그대로 둔다
    const actual = sl.keys.length > 0 || !!_slotKeyOf(rec && rec.bay_actual, rec && rec.row_actual, rec && rec.tier_actual) || !!_slotKeyOf(c.bay_actual, c.row_actual, c.tier_actual);
    const p = _positionPatch(c.cn, rec, edi, to[i], by, { why: 'twinSwap', byCn: pair[1 - i].cn }, actual);
    if (!actual && rec && rec.bay_actual) Object.assign(p, _ACTUAL_OFF);   // 창고 표식 — 자리를 받았으니 걷는다
    for (const [k, v] of Object.entries(p)) patch[`${c.cn}/${k}`] = v;
    pos[c.cn] = { ..._CARD_POS_OFF, ...p };
  });
  try { await _ackOrQueue(update(ref(db, `${base}/records`), patch), '앞뒤 맞교환'); }
  catch (e) { console.warn('[5.67-01] 앞뒤 맞교환 저장 실패', a.cn, b.cn, e); return no('save', '저장하지 못했습니다. 두 컨 모두 옛 자리 그대로입니다. 신호를 확인하고 다시 눌러 주세요.'); }
  const back = await Promise.all(pair.map((c) => _peekRead(ref(db, `${base}/records/${c.cn}`))));
  if (back.some((r, i) => r !== undefined && _handSlotOf(r) !== seen[1 - i])) return no('verify', '맞바꾼 자리가 저장됐는지 확인하지 못했습니다. 두 컨의 자리를 보고 다시 눌러 주세요.');
  logWork('맞바꿈', { voyageKey, mode, cns: [a.cn, b.cn] });
  return { ok: true, pos };
}

// 내부 헬퍼: bay/row/tier 동시 변경 + 이력 추가 + ediContainers 동기화
//
// TallyOne 1.50: **컨이 지나온 자리를 전부 남긴다.** 검수사 확정 2026-08-11 —
//   *"컨이 무빙된 자리는 다 기억하고 있어야 합니다. 왜 뭐때문에 이동 했는지를 알아야 합니다.
//     처음에 어디 있었는지 부터 최종선적위치 까지 경로를 갖고 있어야 합니다."*
//   *"이력이 없으면 알려주기 힘듭니다."*
//   목표는 이 문장을 앱이 말하게 하는 것이다 —
//     *"어디 선적때 어떤 컨테이너로 바뀌어서 어디로 이동 시켰습니다."*
//
//   ⚠ **위치를 바꾸는 모든 길이 이 함수 하나를 지난다**(취소원복·미배정·밀림 4갈래·검수원 지정).
//     그래서 여기 한 줄만 쌓으면 경로가 끊기지 않는다. 흩어 놓으면 반드시 하나가 빠진다 —
//     2026-08-11 앞뒤 맞교환이 뒤 컨을 안 옮겨 한 칸에 두 대가 된 것이 그 예다.
//
//   기존 `edits` 는 그대로 둔다(회귀 없음). edits 는 bay/row/tier 를 **따로** 쌓아
//   "언제 어디서 어디로"가 한 줄로 안 읽히고, 사유와 대신 온 컨이 없다.
//
//   meta = { why, byCn }
//     why   : 'move'(검수원 지정) · 'actual'(실제 실린 자리) · 'displaced'(자리를 뺏김)
//             · 'unassign'(미배정) · 'cancel'(완료 취소 원복) · 'restore'(원래 자리로)
//             · 'swap'(검수사가 지시한 자리 교환) · 'twinSwap'(⇅ 앞뒤 맞교환 — 취소가 읽는다) · 'wrongSlot'(실물은 실렸고 자리만 취소 — 완료는 유지)
//             · '' (앱이 모르는 이동 — 빈칸이 곧 찾아야 할 구멍이다)
//     force : 자리가 안 바뀌어도 한 줄 남긴다(취소 기록용)
//     toAssign : 취소하면서 «정해 준 자리»로 남긴다(앞뒤 맞교환한 컨)
//     byCn  : 그 자리에 **대신 들어온 컨** — *"어떤 컨테이너로 바뀌어서"* 를 말하려면 이게 있어야 한다
async function _updatePositionFields(voyageKey, mode, cn, newBay, newRow, newTier, by, meta = {}) {
  assertCanWork('자리 수정');
  const recR = ref(db, `voyages/${voyageKey}/${mode}/records/${cn}`);
  const ediR = ref(db, `voyages/${voyageKey}/${mode}/ediContainers/${cn}`);
  const [recSnap, ediSnap] = await Promise.all([get(recR), get(ediR)]);
  //  실린(완료된) 컨인가 — 자리를 새로 주는 부름에서만 본다(밀려난 컨 planOnly 는 실체를 얻지 않는다 — 2.93)
  let loaded = false;
  if (newBay && newRow && newTier && meta.why !== 'cancel' && !meta.planOnly) {
    try {
      const sl = await _slotOf(voyageKey, mode, cn);   // 5.38-01 (02c): 옛 번호로 적힌 완료도 실린 것
      loaded = sl.known ? sl.keys.length > 0 : (await get(ref(db, `voyages/${voyageKey}/${mode}/completed/${cn}`))).exists();
    } catch { loaded = false; }
  }
  const patch = _positionPatch(cn, recSnap.val(), ediSnap.val(), { bay: newBay, row: newRow, tier: newTier }, by, meta, loaded);
  // records가 없으면 새로 만듦 (cn은 키이지만 안전하게)
  if (!recSnap.exists()) await set(recR, patch);
  else await update(recR, patch);
}
//  5.67-01: 자리 한 번 바꿀 때 기록에 무엇을 적나 — 한 벌(위 한 컨 저장과 아래 두 컨 맞교환 fbSwapTwinPositions 이 같이 쓴다). 읽거나 쓰지 않는다.
function _positionPatch(cn, rec, edi, to, by, meta, loaded) {
  const cur = rec || {};
  const ediCur = edi || {};
  const { bay: newBay, row: newRow, tier: newTier } = to;

  // normalize bay (정수 String)
  const nb = newBay ? String(parseInt(newBay, 10)) : '';
  const nr = newRow || '';
  const nt = newTier || '';

  const oldBay = cur.bay !== undefined ? cur.bay : (ediCur.bay || '');
  const oldRow = cur.row !== undefined ? cur.row : (ediCur.row || '');
  const oldTier = cur.tier !== undefined ? cur.tier : (ediCur.tier || '');

  const edits = cur.edits || {};
  const pushHist = (field, oldV, newV) => {
    if (oldV === newV) return;
    const hist = Array.isArray(edits[field]) ? [...edits[field]] : [];
    hist.push({ from: oldV, to: newV, by: by || '', at: Date.now() });
    edits[field] = hist;
  };
  pushHist('bay', oldBay, nb);
  pushHist('row', oldRow, nr);
  pushHist('tier', oldTier, nt);

  // _orig 보존 (최초 EDI 위치)
  const patch = {
    bay: nb, row: nr, tier: nt,
    bay_orig: cur.bay_orig !== undefined ? cur.bay_orig : oldBay,
    row_orig: cur.row_orig !== undefined ? cur.row_orig : oldRow,
    tier_orig: cur.tier_orig !== undefined ? cur.tier_orig : oldTier,
    edits,
  };

  // 1.50: 경로 한 줄 — 자리가 실제로 바뀐 때만 쌓는다(같은 자리 재저장은 줄만 늘린다).
  //   1.53-02: 단 `meta.force` 면 자리가 그대로여도 남긴다. **취소는 자리를 안 옮겨도 사건이다** —
  //   실측 2026-08-12 WFHU1403890 은 계획 자리 그대로 실렸다가 취소돼 아무 기록도 안 남았다.
  const _pos = (b, r, t) => (b ? `${String(parseInt(b, 10)).padStart(2, '0')}-${r}-${t}` : '자리 없음');   // 2.94-09
  const _from = _pos(oldBay, oldRow, oldTier);
  const _to = _pos(nb, nr, nt);
  if (_from !== _to || meta.force) {
    const moves = Array.isArray(cur.moves) ? [...cur.moves] : [];
    moves.push({
      at: Date.now(), by: by || '',
      from: _from, to: _to,
      why: meta.why || '',
      byCn: meta.byCn || '',       // 그 자리에 대신 들어온 컨
    });
    patch.moves = moves.slice(-40);   // 한 컨이 40번 넘게 움직일 일은 없다 — 폭주 방어
  }

  // TallyOne 1.34: **미배정으로 만들 때는 실체 위치도 같이 지운다.**
  //   검수사 신고 2026-08-09: *"38번 베이에 선적이 안 된 곳은 23곳인데 앱은 21개로 표시하고
  //   컨테이너 2개가 미배정으로 되어 있다. 실제 선적할 자리에는 미배정이라 되어 있는
  //   컨테이너 넘버들이 그 자리를 차지하고 있다."*
  //   원인 — 이 함수는 `bay/row/tier` 만 비우고 `bay_actual` 은 손대지 않았다. 그래서
  //   `KMTU9448587` 이 `bay:""` (미배정)인데 `bay_actual:"38/09/88"` 로 남아,
  //   **목록에서는 미배정으로 세면서 그림에서는 자리를 차지**했다. 그 자리는 영영 못 쓴다.
  //   ⚠ 임시창고(`__STG__`)는 건드리지 않는다 — 그것도 '자리 없음'을 뜻하는 정상 상태다.
  // TallyOne 1.53: **선적확인 취소도 실체 위치를 지운다.**
  //   실측 2026-08-12 — 취소는 `bay/row/tier` 만 원계획으로 되돌리고 `bay_actual` 을 그대로 뒀다.
  //   그런데 화면은 `effectivePos()`·검수리스트·베이그림 전부 `bay_actual` 을 **최우선**으로 읽는다
  //   (utils.js effectivePos · SearchPanel · VoyagePage 승격 로직). 그래서 취소를 눌러도
  //   **화면은 취소 전 자리를 계속 진실로 봤다.** 검수사 개념: *"취소하면 그 전 자리로 돌아가야 한다."*
  //   실체 위치는 선적확인 시점에 확정되는 값이므로(_markLoadedPos), 확인을 취소하면 같이 사라져야 한다.
  //   ⚠ 임시창고(`__STG__`)는 건드리지 않는다 — 그것도 '자리 없음'을 뜻하는 정상 상태다.
  if ((!nb && !nr && !nt) || meta.why === 'cancel') {
    const curActual = cur.bay_actual;
    if (curActual !== undefined && curActual !== null && curActual !== '' && curActual !== STORAGE_BAY) {
      patch.bay_actual = null; patch.row_actual = null; patch.tier_actual = null;
      patch.actual_at = null; patch.actual_by = null;
    }
    // 2.94-04: 지정 자리도 함께 걷는다 — 미배정·취소는 «자리가 없다»는 뜻이다.
    if (cur.bay_assign !== undefined && cur.bay_assign !== null) {
      patch.bay_assign = null; patch.row_assign = null; patch.tier_assign = null;
      patch.assign_at = null; patch.assign_by = null;
    }
    if (meta.toAssign && nb && nr && nt) {   // 5.67-01 (02b): 맞교환한 컨의 취소 — 확인 전처럼 «정해 준 자리»로 남긴다
      patch.bay_assign = nb; patch.row_assign = nr; patch.tier_assign = nt; patch.assign_at = Date.now(); patch.assign_by = by || '';
    }
  } else if (nb && nr && nt) {
    // TallyOne 1.53: **이미 실린 컨의 자리를 고치면 실체 위치도 함께 옮긴다.**
    //   실측 2026-08-12 — UXXU2413110 을 11-07-06 → 07-01-06 으로 옮겼는데 `bay_actual` 이 11-07-06 에 남았다.
    //   화면은 `effectivePos()` 로 실체를 먼저 읽으므로 **고친 자리가 아니라 옛 자리를 그렸고**,
    //   그 자리에 새로 들어온 DWSU2261640 과 겹쳐 「자리 중복」 경고가 떴다(실제 중복은 0곳이었다).
    //   경고가 틀리면 검수사는 곧 경고를 안 본다 — 그래서 고친다.
    //   ⚠ 지나온 경로는 `moves` 에 그대로 쌓이므로(1.50) 실체를 갱신해도 이력은 안 사라진다.
    //
    // ── TallyOne 1.55: **자리가 주어지면 실체를 항상 쓴다. 선적확인 전이어도 쓴다.** ──
    //   검수사 확정 2026-08-12 — *"카고플랜은 변함이 없어야 하는데 선적 상태에 따라 변했다."*
    //   1.55 부터 계획(`ediContainers.bay/row/tier`)은 이 함수가 **절대 손대지 않는다**(함수 끝 동기화를 지웠다).
    //   그런데 화면 소비처 다수가 *EDI 계획이 있으면 `records.bay` 를 덮지 못하게* 막는다
    //   (`VoyagePage.jsx:379·516` 의 `ediHasPos`·`PROTECTED_EDI_FIELDS`, `PrintHubModal.jsx:66`).
    //   그래서 계획 덮어쓰기만 지우고 끝내면 **검수원이 지정한 자리가 화면에서 통째로 사라진다.**
    //   실체(`bay_actual`)로 통일하면 기존 승격 경로(`VoyagePage.jsx:399-428`)를 그대로 타 그림·목록에 나온다.
    //   종전에는 *"실체가 아직 없는 컨(선적확인 전)은 건드리지 않는다"* 며 `curActual` 이 있을 때만 갱신했는데,
    //   그 조건이 곧 위 소멸의 원인이었다 — 조건을 없앤다.
    //   ⚠ 창고(`__STG__`)에 있던 컨도 새 자리를 주면 갱신한다 — 창고에서 꺼내 자리를 정하는 정상 흐름이다.
    //   ⚠ 미배정(`!nb && !nr && !nt`)·`why:'cancel'` 에서 실체를 지우는 위 분기는 그대로 둔다.
    // ── TallyOne 2.93: **밀려난 컨은 실체를 얻지 않는다.** (검수사 지적 2026-08-31) ──
    //   1.55 의 "자리가 주어지면 실체를 항상 쓴다"는 **검수원이 제 손으로 자리를 지정한 컨**에는 맞다.
    //   그러나 앱이 밀어낸 컨(`why:'displaced'|'swap'|'planTaken'`)은 검수원이 지정한 적이 없고
    //   실제로 아직 부두에 있다. 거기에 `bay_actual`+`actual_by` 를 박으면 화면·인쇄물·EDI 회신이
    //   **안 실은 컨을 실렸다고 말한다.**
    //   실측 2026-08-31 MCSC 635S — B38 20대를 실었더니 밀려난 20대에 전부 실체 위치가 박혔다
    //   (18대는 `__STG__`, 2대는 34번 자리). 「한 칸 두 대」·「B38 홀드 0」의 근원이 이것이었다.
    //   §5-Y-B 정본 — *컨(손님)은 창고→배 딱 한 번 움직인다.* 이름표를 내준 것은 이동이 아니다.
    // ── TallyOne 2.94-06: **선적확인이 눌려야 실물이다.** (검수사 확정 2026-08-31) ──
    //   원문 — *"그냥 실물없이 이름만 이동하는것입니다. 앱은 그걸 실물이라고 믿고 있다는것입니다."*
    //          *"선적확인이 눌려야 실물이 실린거란 말입니다"*
    //   1.55 는 «자리가 주어지면 실체를 항상 쓴다. 선적확인 전이어도 쓴다»고 정했는데,
    //   그것이 곧 앱이 **이름표 이동을 실물 이동으로 믿게 된** 원인이다.
    //   2.94-06 부터 선적확인 전 자리 지정은 전부 «정해 준 자리»(`*_assign`)로 간다.
    //   실체(`*_actual`)는 `_markLoadedPos` 가 선적확인 순간에만 찍는다 — 창고→배 한 번(§5-Y-B).
    //   화면은 `effectivePos` 가 실체→지정→계획 순으로 읽으므로 보이는 것은 종전과 같다.
    if (loaded) {
      patch.bay_actual = nb; patch.row_actual = nr; patch.tier_actual = nt;
      patch.actual_at = Date.now(); patch.actual_by = by || '';
      //  3.20: 터미널이 채웠다는 표식은 걷는다 — 이제 사람이 고친 자리다.
      //    (보관본에 표식이 굳어 되살아난 경우, 안 걷으면 시프팅이 이 자리를 터미널 것으로 보고 건너뛴다.)
      if (cur._pos_src !== undefined && cur._pos_src !== null) patch._pos_src = null;
      // 실린 컨의 자리를 고쳤으면 «정해 준 자리»는 걷는다 — 실체가 진실이다.
      if (cur.bay_assign !== undefined && cur.bay_assign !== null) {
        patch.bay_assign = null; patch.row_assign = null; patch.tier_assign = null;
        patch.assign_at = null; patch.assign_by = null;
      }
    } else {
      // ── TallyOne 2.94-04/06: **실체는 안 주되 «정해 준 자리»는 보여야 한다.** ──
      //   2.93 이 밀려난 컨의 실체 기록을 막았는데(맞다), 화면은 자리를 `bay_actual` 로만 읽어서
      //   **맞바꿈으로 새 자리를 받은 컨이 「자리 미정」으로 되돌아갔다**(검수사 지적 2026-08-31
      //   — *"17대 18대 20대 창고????"* — 같은 것이 18·20 두 숫자로 세어졌다).
      //   `records.bay` 는 EDI 계획이 있으면 화면이 안 읽는다(1.55 `ediHasPos` 차단, 그건 그대로 옳다).
      //   그래서 «검수원이 정한 자리»를 따로 둔다 — 실체(`*_actual`)와 계획(EDI) 사이의 한 단계다.
      //   ⚠ 이것은 «실렸다»는 뜻이 아니다. 실림 판정은 종전대로 `completed` 로만 한다(1.55).
      patch.bay_assign = nb; patch.row_assign = nr; patch.tier_assign = nt;
      patch.assign_at = Date.now(); patch.assign_by = by || '';
    }
    // 2.93: 자리를 새로 받았으면 «이름표를 내줬다» 표식은 걷는다.
    if (cur.planTaken) patch.planTaken = null;
  }

  if (!rec) { patch.cn = cn; patch.l4 = cn.slice(-4); }
  return patch;

  // TallyOne 1.55: **여기서 계획(`ediContainers.bay/row/tier`)을 고쳐 쓰던 3줄을 지웠다.**
  //   검수사 확정 2026-08-12 — *"카고플랜은 변함이 없어야 하는데 선적 상태에 따라 변했다."*
  //   `ediContainers` 는 선사 계획(카고플랜)이다. 검수원이 자리를 옮길 때마다 여기서 덮어쓰는 바람에
  //   선사가 준 원본이 작업 중에 계속 변했고, 인쇄물·별첨·EDI 회신이 전부 그 오염된 값을 실었다.
  //   계획을 바꿔도 되는 곳은 **EDI 업로드(`fbSaveEdiContainers`)와
  //   컨펌플랜 확정·복원(`fbCommitPlan`·`fbRestorePlanFromEdi`) 뿐이다.**
  //   검수원이 지정한 자리는 위에서 `bay_actual/row_actual/tier_actual` 로 쓴다.
}

// (실번호 / X-RAY 봉인 수정 함수는 위에서 정의됨 — 이력 추적 포함)

// === 항차 전체 구독 ===
// V8.40: 수집기 하트비트 구독 — collector_heartbeat = { at, cycleMin, autoreg, version }
export function fbSubscribeHeartbeat(callback) {
  const r = ref(db, 'collector_heartbeat');
  const unsub = onValue(r, (snap) => callback(snap.val() || null));
  return unsub;
}

// 3.69: 야드 상황 구독 — yard_status/{PCTC|PNCT} (수집기 MailPilot 2.39 collector/yard.py 가 3분마다) → mir.js setMirYard(미르 [mirYard] 재료)
export function fbSubscribeYardStatus(callback) {
  const r = ref(db, 'yard_status');
  const unsub = onValue(r, (snap) => callback(snap.val() || null));
  return unsub;
}

//  3.58-03·05: `cn` 칸이 빠진 기록(자리만 적힌 새 기록)을 키로 채운다 — 화면은 기록을 r.cn 으로 찾는다.
//    들어오는 자리 두 곳(현재 항차 구독·보관 항차 읽기)이 같은 한 벌을 부른다.
//  4.08 항차 손질(_fillRecordCn · _postVoyage)은 src/voyageFold.js 로 옮겼다 — 콘앱이 같은 손질로 센다(5.82).
const _postVoyage = foldVoyage;

export function fbSubscribeVoyages(callback) {
  const r = ref(db, 'voyages');
  const unsub = onValue(r, (snap) => {
    const v = snap.val() || {};
    for (const k of Object.keys(v)) v[k] = _postVoyage(k, v[k]);
    callback(v);
  });
  return unsub;
}

//  ★ 4.08 — 일반 검수원(작업 선박 하나만 보는 사람)은 `voyages` 뿌리 전체(실측 3.6MB)를 받을 이유가 없다.
//    뿌리 구독은 수집기가 항차 info 를 쓸 때마다 바뀌어서, 연결이 끊겼다 붙을 때마다(폰은 수시로 끊긴다) 뿌리를 통째로 다시 받았다
//    — 검수사 2026-10-07 «앱이 데이터를 많이 사용하는군요. 필요없는 자료까지 받고 있는지».
//    두 가지 좁은 구독을 둔다. 둘 다 callback(all, bodyKeys, loaded) 모양이고 App 이 같은 길로 받는다.
//      all      = { 항차키: 항차 }
//      bodyKeys = 본문이 **실제로 들어 있는** 항차 키 Set — App 은 무거운 화면(홈·자동삭제·검색…)에 이 항차만 넘긴다(본문 없는 항차를 보면 안 된다).
//      loaded   = 처음 한 벌이 왔는가.

//  ① 고른 항차 하나의 본문만. 다른 항차는 아예 받지 않는다(일반 검수원은 그 항차 밖을 못 본다 — workChoice.visibleVoyagesOf).
export function fbSubscribeVoyageBody(voyageKey, callback) {
  const k = String(voyageKey || '');
  if (!k) { callback({}, new Set(), true); return () => {}; }
  return onValue(ref(db, 'voyages/' + k), (snap) => {
    const v = snap.val();
    if (v === null || v === undefined) { callback({}, new Set(), true); return; }   // 그 항차가 없다 — «찾을 수 없습니다» 가 정직한 답
    callback({ [k]: _postVoyage(k, v) }, new Set([k]), true);
  });
}

//  ② 선택 화면(선박을 고르기 전)용 — 항차 키 목록(REST shallow, 수 바이트) + 항차마다 `info` 만(전체 10KB). 본문은 받지 않는다.
//    항차 키 목록은 5분마다·화면이 다시 보일 때 새로 읽는다(새 항차·지워진 항차 반영). 실패하면 소리 내고 곧 다시 시도한다(조용히 넘기지 않는다).
//    all[키] = { info } — info 가 없는 항차는 목록에 올리지 않는다.
export function fbSubscribeVoyageInfos(callback) {
  const infos = new Map();       // 항차키 → info 값(첫 응답 전에는 키 자체가 없다)
  const unsubs = new Map();      // 항차키 → 구독 해제
  let keys = null;               // 항차 키 배열 — null 이면 아직 못 받았다
  let dead = false, queued = false, settleOver = false, inflight = false;   // settleOver — info 첫 응답을 기다리는 3초가 지났다 · inflight — 키 목록 요청이 가는 중(겹쳐 보내지 않는다)
  let listTimer = null, settleTimer = null, retryDelay = 0;

  const infosReady = () => keys !== null && keys.every((k) => infos.has(k));
  const emit = () => {
    if (dead || queued) return;
    queued = true;
    Promise.resolve().then(() => {
      queued = false;
      if (dead) return;
      const all = {};
      for (const [k, info] of infos) { if (info != null && keys && keys.includes(k)) all[k] = { info }; }
      //  3초가 지나 «먼저 연다» 는 info 가 하나라도 와 있거나 항차가 정말 0개일 때만 — 연결이 없어 하나도 못 받았는데 «항차 없음» 으로 읽히면 안 된다(4.08 재감사 참고 1).
      callback(all, new Set(), keys !== null && (infosReady() || (settleOver && (infos.size > 0 || keys.length === 0))));
    });
  };
  const syncListeners = () => {
    for (const k of keys) {
      if (unsubs.has(k)) continue;
      unsubs.set(k, onValue(ref(db, 'voyages/' + k + '/info'), (snap) => { infos.set(k, snap.val()); emit(); }));
    }
    for (const [k, u] of [...unsubs]) {
      if (keys.includes(k)) continue;
      try { u(); } catch (e) { console.warn('[항차 구독] info 해제 실패 —', k, e); }
      unsubs.delete(k); infos.delete(k);
    }
  };
  //  키 목록을 못 받았을 때의 대체 — 이 기기가 직전에 받아 둔 목록. 지워진 항차는 info 가 null 로 와 목록에서 빠지고, 새 항차는 REST 가 되면 올라온다.
  const adoptCachedKeys = () => {
    let c = null;
    try { c = JSON.parse(localStorage.getItem('gm_voy_keys') || 'null'); } catch (e) { c = null; }
    if (!Array.isArray(c) || !c.length) return;
    console.warn('[항차 구독] 키 목록을 못 받아 직전에 받아 둔 목록 ' + c.length + '개로 먼저 엽니다');
    keys = c.map(String);
    syncListeners();
    if (!settleTimer) settleTimer = setTimeout(() => { settleOver = true; emit(); }, 3000);
    emit();
  };
  const loadKeys = async () => {
    if (dead || inflight) return;
    inflight = true;
    const ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    const to = setTimeout(() => { try { if (ctl) ctl.abort(); } catch (e) { /* 이미 끝남 */ } }, 12000);
    try {
      const res = await fetch(firebaseConfig.databaseURL + '/voyages.json?shallow=true', ctl ? { signal: ctl.signal } : undefined);
      if (!res.ok) throw new Error('shallow HTTP ' + res.status);
      const j = await res.json();
      if (dead) return;
      keys = Object.keys(j || {});
      try { localStorage.setItem('gm_voy_keys', JSON.stringify(keys)); } catch (e) { /* 저장이 막힌 기기 — 대체 목록만 없다 */ }
      retryDelay = 0;
      syncListeners();
      if (!settleTimer) settleTimer = setTimeout(() => { settleOver = true; emit(); }, 3000);   // info 첫 응답이 늦는 항차가 있어도 선택 화면이 막히지 않게
      emit();
      clearTimeout(listTimer); listTimer = setTimeout(loadKeys, 300000);
    } catch (e) {
      if (dead) return;
      retryDelay = Math.min(60000, (retryDelay || 5000) * 2);
      console.warn('[항차 구독] 항차 키 목록 실패 — ' + Math.round(retryDelay / 1000) + '초 뒤 다시 —', e);
      clearTimeout(listTimer); listTimer = setTimeout(loadKeys, retryDelay);
      if (keys === null) adoptCachedKeys();
    } finally { clearTimeout(to); inflight = false; }
  };
  //  화면이 다시 보일 때·네트워크가 돌아올 때 곧바로 다시 읽는다(첫 성공 전이어도 — 재시도 간격을 기다리지 않는다).
  const onVisible = () => { if (!dead && typeof document !== 'undefined' && document.visibilityState === 'visible') loadKeys(); };
  const onOnline = () => { if (!dead) loadKeys(); };
  if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('visibilitychange', onVisible);
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('online', onOnline);
  loadKeys();
  return () => {
    dead = true;
    clearTimeout(listTimer); clearTimeout(settleTimer);
    if (typeof document !== 'undefined' && document.removeEventListener) document.removeEventListener('visibilitychange', onVisible);
    if (typeof window !== 'undefined' && window.removeEventListener) window.removeEventListener('online', onOnline);
    for (const [k, u] of unsubs) { try { u(); } catch (e) { console.warn('[항차 구독] info 해제 실패 —', k, e); } }
    unsubs.clear(); infos.clear();
  };
}

//  5.81 — 늦는 배 알림: 일반 검수원(body 범위)이 걸리는 시간을 빌릴 다른 항차의 `info/prevPort` 작은 칸만 읽는다(본문·info 전체는 받지 않는다). 쓰기 없음.
//    rows = { 항차키: prevPort } · failed = 못 읽은 항차(까닭을 붙인 글). 키 목록을 못 받으면 던진다.
export async function fbFetchPrevPorts(skipKey) {
  const get1 = async (path) => {
    const res = await fetch(`${firebaseConfig.databaseURL}/${path}`, { signal: tmoSignal(12000) });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  };
  const keys = Object.keys((await get1('voyages.json?shallow=true')) || {}).filter((k) => k !== skipKey);
  const rows = {}, failed = [];
  let i = 0;
  const worker = async () => {
    while (i < keys.length) {
      const k = keys[i++];
      try {
        const p = await get1(`voyages/${encodeURIComponent(k)}/info/prevPort.json`);
        if (p && typeof p === 'object') rows[k] = p;
      } catch (e) { failed.push(`${k}(${(e && e.message) || e})`); }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  return { rows, failed };
}

//  ★ 4.08-01 — 선택 화면의 «N대»(검수사 규칙 «되던 것이 안 될 때 되던 상태로 되돌린다»).
//    4.08 이 일반 검수원에게 항차 본문을 안 받게 하면서 선택 화면 배지(그 배의 EDI 컨 수 = 양하+선적 ediContainers 키 수)가 사라졌다.
//    본문을 받지 않고 **키만** 센다 — REST shallow(`{컨번호:true,…}`)라 컨 한 대당 약 19B, 항차 18개 합쳐 약 66KB(실측 2026-10-07 라이브).
//    판정은 종전과 같다(키 수, 캔슬 가감 없음). 항차마다 따로 실패해도 나머지는 센다 — 실패한 항차만 배지가 빈다(0 으로 둔갑시키지 않는다).
//    같은 기기에서 선택 화면을 다시 열 때 또 받지 않게 10분 기억한다(항차 키별).
const _boxCountCache = new Map();      // 항차키 → { n, at } — 센 결과(성공만 기억한다)
const _boxCountInflight = new Map();   // 항차키 → Promise<n> — 가는 중인 요청(선박 정보가 한 척씩 도착해 효과가 여러 번 돌아도 같은 항차를 겹쳐 받지 않는다 · 감사 4.08-01)
const BOX_COUNT_TTL_MS = 10 * 60 * 1000;
export async function fbFetchVoyageBoxCounts(keys, now = Date.now()) {
  const out = {};
  const ks = Array.isArray(keys) ? keys.filter((k) => k != null && k !== '').map(String) : [];   // null·빈 키를 «null» 글자로 바꿔 조회하지 않는다
  const one = async (k, side) => {
    const ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    const to = setTimeout(() => { try { if (ctl) ctl.abort(); } catch (e) { /* 이미 끝남 */ } }, 8000);
    try {
      const res = await fetch(`${firebaseConfig.databaseURL}/voyages/${encodeURIComponent(k)}/${side}/ediContainers.json?shallow=true`, ctl ? { signal: ctl.signal } : undefined);
      if (!res.ok) throw new Error('shallow HTTP ' + res.status);
      const j = await res.json();
      return (j && typeof j === 'object') ? Object.keys(j).length : 0;
    } finally { clearTimeout(to); }
  };
  await Promise.all(ks.map(async (k) => {
    const hit = _boxCountCache.get(k);
    if (hit && now - hit.at < BOX_COUNT_TTL_MS) { out[k] = hit.n; return; }
    let p = _boxCountInflight.get(k);
    if (!p) {
      p = Promise.all([one(k, 'discharge'), one(k, 'loading')]).then(([d, l]) => { _boxCountCache.set(k, { n: d + l, at: now }); return d + l; });
      _boxCountInflight.set(k, p);
      const done = () => { if (_boxCountInflight.get(k) === p) _boxCountInflight.delete(k); };
      p.then(done, done);   // 실패해도 지운다 — 못 센 항차는 기억하지 않고 다음 호출에서 다시 받는다
    }
    try {
      out[k] = await p;
    } catch (e) {
      console.warn('[항차 컨 수] 못 셌습니다 — ' + k + ' (이 항차는 «N대» 표시만 비웁니다) —', e);
    }
  }));
  return out;
}


// V9.57(G14): fbSubscribeVoyage(단일 항차 구독) 삭제 — 저장소 전체 grep 참조 0 확인
//   (App.jsx는 복수형 fbSubscribeVoyages만 사용).

// === 검수원 ===
export async function fbSetInspector(name) {
  if (!name) return;
  await update(ref(db, `inspectors/${name}`), {
    name,
    lastActive: Date.now(),
    loggedIn: true,                 // V7.94-14: 로그인 상태 마킹
    loginAt: Date.now(),
  });
}
//  두 기기 막이(관리자 이름만) — 폰에서 작업 중인데 컴에서 관리자로 들어오면, 컴의 «관리자» 상태가 폰의 배·호기·조를 지우고 30초마다 번갈아 덮는다.
//    작업으로 적는 기기는 workDev(이 기기의 무작위 글 — 신뢰 기기 번호를 쓰지 않는다)·workSeen 을 같이 적고, 다른 기기가 90초 안에 적은 작업 줄은 덮지 않는다.
let _inspRows = null;
let _workDevMem = '';
let _adminChoiceSeq = 0;
function workDevId() {
  try {
    let id = localStorage.getItem('gm_work_dev');
    if (!id) { id = _workDevMem || Math.random().toString(36).slice(2, 10); localStorage.setItem('gm_work_dev', id); }
    return id;
  } catch (e) { return _workDevMem || (_workDevMem = Math.random().toString(36).slice(2, 10)); }
}
const workingElsewhere = (row) => !!row && row.workMode === 'work' && row.workDev !== workDevId()
  && inspectorStatus({ ...row, lastActive: row.workSeen || row.lastActive }) === 'working';   // workSeen 이 없으면(앞 판 폰) 접속 시각
//  명단 구독이 아직 안 왔을 때(새 판 뒤 자동 재로그인)만 그 줄을 한 번 읽는다.
async function readInspectorRow(name) {
  try { return (await get(ref(db, `inspectors/${name}`))).val(); }
  catch (e) { console.warn('[두 기기] 명단 줄을 못 읽었습니다', e && e.message); return null; }
}
//  3.50: 로그인 뒤 고른 «작업자(선박·호기) / 조회만» 을 명단에 적는다 — 수석 보드가 «누가 어느 배 작업자인지 / 조회만인지» 를 이 필드로 안다.
//    workMode 'work'|'view' · assignVoyage 항차 키('' = 없음) · assignEquip 호기('' = 아직) · assignAt. 활동(fbSetInspectorActivity)의 workMode 와 같은 값이 유지된다.
export async function fbSetInspectorChoice(name, choice) {
  if (!name || !choice) return;
  const view = choice.mode === 'view' || choice.mode === 'admin';   // 4.30-03: 관리자도 서버에는 'view' 로 — 작업중·작업량에 안 잡힌다
  const adm = isAdminUser(name);
  if (adm) {
    const seq = ++_adminChoiceSeq;
    if (view) {
      const row = _inspRows ? _inspRows[name] : await readInspectorRow(name);
      if (seq !== _adminChoiceSeq || workingElsewhere(row)) return;   // 읽는 사이에 새로 고른 것이 있으면 그것이 이긴다
    }
  }
  await update(ref(db, `inspectors/${name}`), {
    ...(adm && !view ? { workDev: workDevId(), workSeen: Date.now() } : {}),
    workMode: view ? 'view' : 'work',
    assignVoyage: view ? '' : String(choice.voyageKey || ''),
    assignEquip: view ? '' : String(choice.equip || ''),
    assignAt: Date.now(),
    //  4.79: 고른 조('day'|'night'; 주야 없는 배·조를 안 고른 옛 로그인은 null) — 호기 보유 키(항차+호기+조)가 읽는다. 근무시간 밖 조회만도 고른 조는 남긴다.
    workShift: (choice.shift === 'day' || choice.shift === 'night') ? choice.shift : null,
    offShift: !!choice.offShift,
    ...(view ? { lastVoyage: null, lastMode: null, workEquip: null, workBay: null, workTier: null, workRemain: null, workAuto: null } : {}),
  });
}
//  4.79: 서버 시각 − 기기 시각을 받아 둔다(Firebase 가 주는 .info/serverTimeOffset — 읽기 전용). 주야 근무조 판정이 기기 시계를 믿지 않게 한다. 반환 = 해제 함수.
export function fbWatchServerOffset() {
  try {
    return onValue(ref(db, '.info/serverTimeOffset'), (snap) => { setServerOffset(Number(snap.val()) || 0); }, (e) => { console.warn('[4.79] 서버 시각 차이 못 받음 — 기기 시계로 판정합니다:', e && e.message); });
  } catch (e) { console.warn('[4.79] 서버 시각 구독 실패 — 기기 시계로 판정합니다:', e && e.message); return () => {}; }
}
// V7.94-14: 로그아웃 마킹 — 다른 기기 화면에서 즉시 '작업중' 배지 제거
export async function fbLogoutInspector(name) {
  if (!name) return;
  await update(ref(db, `inspectors/${name}`), {
    loggedIn: false,
    loggedOutAt: Date.now(),
  });
}
export function fbSubscribeInspectors(callback) {
  const r = ref(db, 'inspectors');
  const unsub = onValue(r, (snap) => { _inspRows = snap.val() || {}; callback(_inspRows); });
  return unsub;
}

//  ★ 5.09 — 수석의 «마지막 화면 조작 시각». 하트비트(lastActive)는 화면을 켜 두기만 해도 30초마다 올라 «쓰고 있나» 를 모른다.
//    수석 기기가 터치·클릭·키·스크롤을 할 때 1분에 한 번 이 칸만 갱신한다(다른 칸은 건드리지 않는다). 읽는 곳 — utils.presentChiefsOf.
export async function fbStampChiefInput(name) {
  if (!name) return;
  await update(ref(db, `inspectors/${name}`), { lastInputAt: Date.now() });
}
//  ★ 5.09 — 앱이 스스로 하는 «완료 저장». 수석 단추(ChiefDashboard.doComplete)와 같은 길이다 — 보관소 백업 + 되읽기가 확인될 때만 항차를 지운다.
//    일반 검수원 기기는 항차 본문 없이 info 만 쥐고 있어 그 사본을 보관하면 자료가 잘린다 → 여기서 서버의 항차를 새로 통째로 읽고,
//    decide(fresh) 가 {close:true} 를 줄 때만 보관·삭제한다. 60초 안에 백업이 안 끝나면 지우지 않는다.
//  5.85-05: get() 은 구독 중이면 기기의 사본을 준다. 닫기 직전의 하트비트와 항차는 REST 로 서버에서 새로 읽는다(출입 인증은 dbPass 가 fetch 에 붙인다).
//    시험장(window.__SANDBOX__)은 실 DB 가 아니라 메모리를 봐야 하므로 앞 판처럼 get() 으로 읽는다.
async function restReadFresh(path, ms) {
  if (typeof window !== 'undefined' && window.__SANDBOX__) {
    let timer;
    const snap = await Promise.race([get(ref(db, decodeURIComponent(path))), new Promise((_, rej) => { timer = setTimeout(() => rej(new Error('시험장 읽기 시간 넘김')), ms); })]).finally(() => clearTimeout(timer));
    return snap.val();
  }
  const res = await fetch(`${firebaseConfig.databaseURL}/${path}.json`, { cache: 'no-store', signal: tmoSignal(ms) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
export async function fbAutoCloseVoyage(voyageKey, decide) {
  assertCanWork('완료 저장');
  const readHb = () => restReadFresh('collector_heartbeat', 15000).then((v) => ({ v }), (e) => { console.warn('[5.85-05 자동 완료 저장] 수집기 하트비트를 서버에서 못 읽음 — 닫지 않고 다음 확인으로', e && e.message); return null; });
  let hb = await readHb();
  if (!hb) return { closed: false, why: 'hbFail' };
  const snap = await Promise.race([
    get(ref(db, `voyages/${voyageKey}`)),
    new Promise((res) => setTimeout(() => res(null), 30000)),
  ]);
  if (!snap) return { closed: false, why: 'readTimeout' };
  if (!snap.exists()) return { closed: false, why: 'gone' };
  //  1차 — 기기가 쥔 사본으로 먼저 거른다(닫을 것이 아니면 사진까지 든 큰 항차를 다시 받지 않는다).
  const pre = decide(snap.val(), hb.v);
  if (!pre || !pre.close) return { closed: false, why: (pre && pre.why) || 'no', dueAt: pre && pre.dueAt };
  //  2차 — 서버에서 새로 읽은 항차와, 그 뒤에 다시 읽은 하트비트로 판정한다. 보관본도 이것이다.
  let fresh;
  try {
    fresh = await restReadFresh(`voyages/${encodeURIComponent(voyageKey)}`, 90000);
  } catch (e) {
    console.warn('[5.85-05 자동 완료 저장] 항차를 서버에서 못 읽음 — 닫지 않음', voyageKey, e && e.message);
    return { closed: false, why: 'readFail' };
  }
  if (!fresh) return { closed: false, why: 'gone' };
  hb = await readHb();
  if (!hb) return { closed: false, why: 'hbFail' };
  const d = decide(fresh, hb.v);
  if (!d || !d.close) return { closed: false, why: (d && d.why) || 'no', dueAt: d && d.dueAt };
  const ok = await Promise.race([
    fbArchiveVoyageBeforeDelete(fresh.info && fresh.info.imo, voyageKey, fresh),
    new Promise((res) => setTimeout(() => res('timeout'), 60000)),
  ]);
  if (ok !== true) return { closed: false, why: ok === 'timeout' ? 'archiveTimeout' : 'archiveFail' };
  const del = await Promise.race([
    fbDeleteVoyage(voyageKey, { archived: true }).then(() => 'done'),
    new Promise((res) => setTimeout(() => res('timeout'), 30000)),
  ]);
  if (del !== 'done') console.warn('[5.09 자동 완료 저장] 삭제 응답 지연 — 보관은 끝났고 다음 확인 때 다시 본다', voyageKey);
  return { closed: del === 'done', why: del === 'done' ? undefined : 'deleteTimeout' };
}

// ===== 수석 공지(흐르는 띠) — V8.27 =====
//   broadcast/current = { id, text, by, ts }  ·  broadcast/reads/{id}/{검수원} = ts
export function fbSubscribeBroadcast(callback) {
  const r = ref(db, 'broadcast/current');
  return onValue(r, (snap) => callback(snap.val() || null));
}
export async function fbSetBroadcast(text, by) {
  const id = String(Date.now());
  await set(ref(db, 'broadcast/current'), { id, text: String(text || '').slice(0, 500), by: by || '', ts: Date.now() });
  return id;
}
export async function fbClearBroadcast() {
  await remove(ref(db, 'broadcast/current'));
}
export async function fbMarkBroadcastRead(id, inspector) {
  if (!id || !inspector) return;
  try { await set(ref(db, `broadcast/reads/${id}/${inspector}`), Date.now()); } catch (e) { console.warn('[방송 읽음] 못 남겼어요(다음에 다시 뜰 수 있음):', id, e && e.message); }
}
export function fbSubscribeBroadcastReads(id, callback) {
  if (!id) { callback({}); return () => {}; }
  const r = ref(db, `broadcast/reads/${id}`);
  return onValue(r, (snap) => callback(snap.val() || {}));
}
export async function fbSetInspectorActivity(name, voyageKey, mode, detail = null) {
  if (viewCraneNow()) { if (name) await update(ref(db, `inspectors/${name}`), { lastActive: Date.now() }); return; }   // 5.76: 관리자가 호기를 보는 동안은 접속 시각 한 칸만 — 보는 호기·베이가 명단에 안 적힌다
  // V7.99-8 (메모6): detail = { equip, bayLabel, tier('hold'|'deck'), remain, auto } —
  //   수석이 "몇 호기가 어느 베이의 홀드/데크를 작업 중·몇 개 남음"을 실시간으로 보게 함.
  //  ★ 3.50 문지기(데이터 들어오는 자리) — «조회만» 으로 들어온 사람은 항차·호기·베이를 안 적는다(검수사 «단순 조회로 접속을 하면 호기에 기록이 안되게»).
  //    lastActive 는 적어 «접속(online)» 은 보이되, workMode:'view' 로 «작업중» 에서 빠진다(inspectorStatus). 호출부(App 30초 틱·SearchPanel·GuidedWorkPanel)는 손대지 않는다.
  //  5.20: 관리자가 이 조에 호기 등록한 배가 있으면 다른 배·홈 화면에서도 작업자다(workMode 'work' 유지 · 자리 기록은 그 배 화면일 때만 — 아래 myVoy).
  const _aReg = adminWorkRegNow();
  const adm = isAdminUser(name);
  const viewOnly = isNotWorkerNow() && !_aReg;   // 4.30-03: 조회만·관리자 둘 다 작업자가 아니다(쓰기 문지기 assertCanWork 는 isViewOnlyNow 그대로 — 관리자는 쓴다)
  //  두 기기 — 다른 기기에서 작업 중이면 관리자 기기는 아무것도 안 적는다(접속 시각도 그 기기의 것).
  if (adm && (viewOnly || isAdminNow()) && workingElsewhere(_inspRows ? _inspRows[name] : await readInspectorRow(name))) return;
  if (viewOnly) { voyageKey = null; mode = null; detail = null; }
  //  ★ 3.50-03 (검수사 2026-09-15 «클로드가 원인인 버그 작업중이지도 않는 선박 노출» · «클로드가 작업중으로 보임») —
  //    **자리 기록은 «내가 고른 작업 선박» 화면일 때만 적는다.** 자유 열람(수석·검수사·테스터)은 작업자로 골라도 모든 선박을 보므로,
  //    남의 배를 한 번 열면 그 배에 «작업 중 검수원» 으로 붙고 수석 보드 boardRows 가 그 한 줄로 그 배를 «작업 중» 으로 센다
  //    (실측 SWSP 2608N — isWorkingNow false·터미널 실적 0·완료 0 인데 보드에 «작업 중 3척»). 3.50 이 조회만 갈래만 막고 이쪽을 남겼다.
  //    ⇒ 다른 배를 보는 동안은 홈 화면에 있을 때와 같이 비운다(호출부는 종전대로 보고 있는 항차를 넘긴다). 내 배로 돌아오면 다음 틱에 되살아난다.
  const myVoy = myWorkVoyageNow() || (_aReg ? String(_aReg.voyageKey) : '');
  if (!viewOnly && voyageKey && myVoy && voyageKey !== myVoy) { voyageKey = null; mode = null; detail = null; }
  const payload = {
    lastActive: Date.now(),
    lastVoyage: voyageKey || null,
    lastMode: mode || null,
    workMode: viewOnly ? 'view' : 'work',
  };
  if (detail && typeof detail === 'object') {
    payload.workEquip = detail.equip || null;
    payload.workBay = detail.bayLabel || null;
    payload.workTier = detail.tier || null;        // 'hold' | 'deck' | null
    payload.workRemain = (typeof detail.remain === 'number') ? detail.remain : null;
    payload.workAuto = (typeof detail.auto === 'boolean') ? detail.auto : null;  // 자동/수동
    payload.workAt = Date.now();
  } else {
    // detail 없으면 작업 위치 정보 클리어(베이 미선택 등)
    payload.workEquip = null; payload.workBay = null; payload.workTier = null;
    payload.workRemain = null; payload.workAuto = null;
  }
  //  일하던 기기가 쉬거나 나갔다 — 로그인 때 못 비운 배·호기 칸을 이제 비운다.
  if (adm && viewOnly && _inspRows && _inspRows[name] && _inspRows[name].assignVoyage) Object.assign(payload, { assignVoyage: '', assignEquip: '', workShift: null });
  if (adm && !viewOnly) {
    Object.assign(payload, { workDev: workDevId(), workSeen: Date.now() });
    //  이 기기가 잠든 사이 다른 기기의 관리자 로그인이 배·호기 칸을 비웠으면 다시 적는다.
    const row = _inspRows && _inspRows[name];
    if (myVoy && row && !row.assignVoyage) Object.assign(payload, { assignVoyage: myVoy, assignEquip: String((_aReg ? _aReg.equip : getEquipNumber()) || ''), workShift: (_aReg ? _aReg.shift : myShiftNow()) || null });
  }
  await update(ref(db, `inspectors/${name}`), payload);
}

// M5.62: 검수원 삭제 (관리자만 — UI에서 김성일만 호출)
export async function fbDeleteInspector(name) {
  if (!name) return;
  await remove(ref(db, `inspectors/${name}`));
}

// M5.74: 퇴사자 마커 (코드 명단 직원도 제외 가능)
export async function fbMarkDeletedStaff(name) {
  if (!name) return;
  await update(ref(db, `deletedStaff/${name}`), {
    name,
    deletedAt: Date.now(),
  });
}
export async function fbUnmarkDeletedStaff(name) {
  if (!name) return;
  await remove(ref(db, `deletedStaff/${name}`));
}
export function fbSubscribeDeletedStaff(callback) {
  const r = ref(db, 'deletedStaff');
  const unsub = onValue(r, (snap) => callback(snap.val() || {}));
  return unsub;
}

// M5.62: 직원 명단 동적 추가/삭제 (김성일만)
export async function fbAddStaff(name, role) {
  if (!name) return;
  await update(ref(db, `staffList/${name}`), {
    name,
    role: role || '검수',
    addedAt: Date.now(),
  });
}
// 1.81(검수사 확정 2026-08-17): 기존 인원의 role 만 고친다 — fbAddStaff 를 재사용하면 addedAt 이
//   초기화되므로 분리. 용도: 임원 한두 명에게 테스터 직책을 얹었다 뗐다 하는 인원관리 토글.
//   서버 staffList/{이름}.role 은 코드 명단(STAFF_ROLES)보다 우선하므로 재배포 없이 반영된다.
export async function fbSetStaffRole(name, role) {
  if (!name || !role) return false;
  try {
    await update(ref(db, `staffList/${name}`), { name, role, roleAt: Date.now() });
    return true;
  } catch (e) {
    console.error('[fbSetStaffRole] 저장 실패', e);
    return false;
  }
}
export async function fbDeleteStaff(name) {
  if (!name) return;
  await remove(ref(db, `staffList/${name}`));
}
export function fbSubscribeStaffList(callback) {
  const r = ref(db, 'staffList');
  const unsub = onValue(r, (snap) => callback(snap.val() || {}));
  return unsub;
}

// 연결 상태
export function fbSubscribeConnection(callback) {
  const r = ref(db, '.info/connected');
  const unsub = onValue(r, (snap) => callback(!!snap.val()));
  return unsub;
}

/** TallyOne 1.8-11: 지금 서버에 붙어 있는가 (한 번만 확인).
 *
 *  왜 필요한가 (검수사 실측 2026-08-05, STMJ 2643E)
 *    오프라인에서 「수석 완료 저장」을 누르니 버튼이 **"저장 중…"에 갇혔다.**
 *    Firebase 는 신호가 없으면 쓰기를 로컬 큐에 담고 Promise 를 **연결이 살아날 때까지
 *    resolve 하지 않는다.** 그래서 `await set(...)` 에서 멈춘다.
 *    더 위험한 건, 나중에 연결이 살아나면 사용자가 화면을 떠난 뒤에 archive 쓰기 →
 *    검증 통과 → **fbDeleteVoyage(항차 삭제)** 까지 진행될 수 있다는 것이다.
 *    되돌릴 수 없는 작업을 신호 없는 상태에서 시작하게 두면 안 된다.
 *
 *  @returns {Promise<boolean>} 3초 안에 연결 확인이 안 되면 false(= 끊긴 것으로 본다)
 */
export function fbIsOnline(timeoutMs = 3000) {
  return new Promise((resolve) => {
    let done = false;
    // ⚠ `.info/connected` 는 캐시된 값이 있으면 콜백이 **즉시** 돈다. 그때 off 는 아직 할당 전이라
    //   그 자리에서 off() 를 부르면 구독이 안 끊긴다. 해제를 다음 틱으로 미뤄 순서를 보장한다.
    const finish = (v) => {
      if (done) return;
      done = true;
      setTimeout(() => { try { off(); } catch { /* 무시 */ } }, 0);
      resolve(v);
    };
    const t = setTimeout(() => finish(false), timeoutMs);
    let off = () => {};
    try {
      off = onValue(ref(db, '.info/connected'), (snap) => {
        clearTimeout(t);
        finish(!!snap.val());
      }, () => { clearTimeout(t); finish(false); });
    } catch {
      clearTimeout(t); finish(false);
    }
  });
}

// ─── 선박 라이브러리 (수석 검수 통계 자료) ───
// IMO 번호로 선박 식별 (절대 안 변함, 전 세계 유일)
// 한 번 분석된 선박 구조는 다음 항차에서 즉시 활용

// 선박 구조 저장 (전체 또는 일부 업데이트)
export async function fbSaveShipStructure(imo, structureData) {
  if (!imo) return;
  const r = ref(db, `ships/${imo}`);
  const snap = await get(r);
  const cur = snap.val() || {};
  await set(r, {
    ...cur,
    ...structureData,
    last_updated: Date.now(),
  });
}

// 선박 구조 조회
export async function fbGetShipStructure(imo) {
  if (!imo) return null;
  const snap = await get(ref(db, `ships/${imo}`));
  return snap.val() || null;
}

// 모든 선박 라이브러리 조회 (수석 대시보드용)
export function fbSubscribeShipLibrary(callback, onErr) {   // onErr — 못 읽은 것과 빈 것을 가르는 화면(끝난 배)만 준다
  const r = ref(db, 'ships');
  const next = (snap) => callback(snap.val() || {});
  const unsub = onErr ? onValue(r, next, onErr) : onValue(r, next);
  return unsub;
}

// 분석된 항차 추가 (분석 이력)
// M6.15: inspector 정보도 함께 저장 — 항차 삭제되어도 ships 노드에 영구 보존
export async function fbAddShipVoyage(imo, voyageKey, voyageMeta) {
  if (!imo || !voyageKey) return;
  const r = ref(db, `ships/${imo}/voyages/${voyageKey}`);
  // 기존 데이터 보존 병합 (재업로드 시 inspectors 누적용)
  const snap = await get(r);
  const existing = snap.exists() ? snap.val() : {};
  // M7.15: 같은 항차 재업로드 = 그 mode 값으로 덮어쓰기(누적 X, 수정본 반영 O).
  //   단, 이번 업로드에 포함된 mode만 갱신하고 다른 mode는 기존 값 보존.
  //   voyageMeta._uploadKind: 'discharge' | 'loading' (이번 EDI가 양하인지 선적인지).
  //   예) 양하 EDI 재업로드 → discharge_ptk만 새 값으로 교체(480→정정 가능), loading_ptk는 그대로.
  const kind = voyageMeta._uploadKind;
  let dPtk = existing.discharge_ptk || 0;
  let lPtk = existing.loading_ptk || 0;
  if (kind === 'both') {                                              // 양하+선적 같이 올림 → 둘 다 덮어쓰기
    dPtk = voyageMeta.discharge_ptk || 0;
    lPtk = voyageMeta.loading_ptk || 0;
  } else if (kind === 'discharge') dPtk = voyageMeta.discharge_ptk || 0;  // 양하만 → 양하만 덮어쓰기(0 포함)
  else if (kind === 'loading') lPtk = voyageMeta.loading_ptk || 0;    // 선적만 → 선적만 덮어쓰기
  else {                                                              // mode 미지정(구버전 호환): >0인 쪽만 갱신
    if ((voyageMeta.discharge_ptk || 0) > 0) dPtk = voyageMeta.discharge_ptk;
    if ((voyageMeta.loading_ptk || 0) > 0) lPtk = voyageMeta.loading_ptk;
  }
  const meta = { ...voyageMeta };
  delete meta._uploadKind;
  await set(r, {
    ...existing,
    ...meta,
    discharge_ptk: dPtk,
    loading_ptk: lPtk,
    analyzed_by: voyageMeta.analyzed_by || existing.analyzed_by || '',
    analyzed_at: Date.now(),
  });
}

// M6.15: 컨테이너 검수 완료 시 ships 노드에 inspector 카운트 추가
//   동일 inspector 여러 컨 처리 시 카운트 증가
//   항차 삭제되어도 ships에 누적 보존됨
// V9.57(G14): 외부 참조 0 (내부 _tallyInspector에서만 호출) — export 제거, 내부 함수로 전환.
async function fbAddShipVoyageInspector(imo, voyageKey, inspectorName, mode) {
  if (!imo || !voyageKey || !inspectorName) return;
  const r = ref(db, `ships/${imo}/voyages/${voyageKey}/inspectors/${inspectorName}`);
  const snap = await get(r);
  const cur = snap.exists() ? snap.val() : { count: 0, modes: {}, first_at: Date.now() };
  await set(r, {
    name: inspectorName,
    count: (cur.count || 0) + 1,
    modes: {
      ...cur.modes,
      [mode]: ((cur.modes && cur.modes[mode]) || 0) + 1,
    },
    first_at: cur.first_at || Date.now(),
    last_at: Date.now(),
  });
}

// 선박 통계 업데이트 (양하/선적 누적)
// M7.15: 통계는 업로드 매칭 시점에 fbAddShipVoyage가 voyages[key]에 기록한 값에서 합산만.
//   (완료/삭제 시 재집계 안 함 — 완료 버튼은 '확인'일 뿐. 이중 기록 방지.)
//   voyages 노드가 단일 진실 → stats는 항상 거기서 파생.
export async function fbAddShipStats(imo, stats, voyageKey) {
  if (!imo) return;
  const base = ref(db, `ships/${imo}`);
  const snap = await get(base);
  const cur = snap.val() || {};
  const voys = cur.voyages || {};

  // total은 모든 항차의 평택 대수를 합산 (voyages가 진실)
  let totalD = 0, totalL = 0;
  const voyKeys = Object.keys(voys);
  voyKeys.forEach(k => {
    totalD += voys[k]?.discharge_ptk || 0;
    totalL += voys[k]?.loading_ptk || 0;
  });

  await set(ref(db, `ships/${imo}/stats`), {
    total_discharge: totalD,
    total_loading: totalL,
    total_voyages: voyKeys.length,   // 항차 상세 건수와 항상 일치
    last_voyage_at: Date.now(),
  });
}

// V9.57(G14): fbResetAllShipStats(M7.15 일회성 초기화 도구) 삭제 — 저장소 전체 grep 참조 0 확인.

// M7.15: 한 섹션(discharge 또는 loading)의 평택분 컨테이너 수.
//   discharge 섹션 = 양하 평택분, loading 섹션 = 선적 평택분. (pol 또는 pod가 평택)
//   M7.18b: 평택 판정을 isPyeongtaekPort 기준으로 통일 — PTK/PYT/PYOTM/PYO 변종 포괄.
//          (이전 endsWith('PTK')는 KRPYO/KRPYOTM 등을 누락시켜 통계 과소집계 위험)
function _isPtk(code) {
  return isPyeongtaekPort(code);
}
export function _ptkCountOfSection(section, mode, voyage) {   // 3.53: 연막검사가 **동작으로** 재도록 내보낸다(순수 함수)
  //  ★ 4.20 감사(Fable 판정 상-2): 양하 = 평택 양하분 한 벌(utils.ptkDischargeUnitsOf — 세관 목록 + 추가분 − 시프팅). 아래 3.53 주석 «선박 통계·보관도 마감텔리와 같은 수» 그대로다.
  //    항차(voyage)를 넘기면 그 시프팅을 뺀다. 선적은 종전 그대로.
  if (mode === 'discharge') return section ? ptkDischargeUnitsOf(voyage && voyage.discharge === section ? voyage : { discharge: section }).set.size : 0;
  // V7.40: 평택분 판정 모드별 정확화 (지침 7.1·8.3 — 양하=POD평택, 선적=POL평택).
  //   이전: POL∨POD → 평택발 타항행/타항발 평택행이 양쪽에 이중 집계.
  if (!section || !section.ediContainers) return 0;
  const set = new Set();
  //  3.53: **POD 확정을 반영한다**(utils 한 벌) — 선박 통계·보관도 마감텔리와 같은 수를 말해야 한다.
  const _recs = section.records || {};
  for (const c of Object.values(section.ediContainers)) {
    const _rec = _recs[c.cn] || _recs[String(c.cn || '').toUpperCase()] || null;
    const _pod = resolvedPod(c, _rec);
    const isPtk = mode === 'discharge' ? _isPtk(_pod)
      : mode === 'loading' ? _isPtk(c.pol)
      : (_isPtk(c.pol) || _isPtk(_pod));
    if (isPtk) set.add(c.cn || JSON.stringify(c));
  }
  return set.size;
}

// M7.15: 현재 살아있는 항차(voyages)를 선박명별로 양하/선적 집계 (미리보기용, 저장 안 함).
//   한 항차에 양하·선적 둘 다 있으면 각각 더함. 반환: [{vsl, discharge, loading, voyages:[키...]}]
export function tallyVoyagesByShip(voyages) {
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


// 항차 삭제 전: 작업량을 선박 누적 통계에 100% 완료로 기록 (중복방지).
//   ships/{imo}/voyages/{key}/statsCounted 플래그로 한 항차당 1회만 집계.
//   삭제돼도 ships/{imo}/stats에 총 양하/선적 대수 영구 보존.
export async function fbArchiveVoyageBeforeDelete(imo, voyageKey, voyage) {
  if (!voyage) return false;
  assertCanWork('완료 저장');   // 3.60-19 (재감사 N1): 보관·통계·삭제가 한 묶음이라 문지기는 맨 앞 — 조회만이면 보관소·선박 통계도 안 적고 멈춘다(반쪽 쓰기 없음)
  // V9.57(G2): 보관소 평택분 집계를 화면 규칙과 통일 — 모드별(양하=POD평택, 선적=POL평택) + Set 중복 제거.
  //   종전 POL∨POD 판정은 평택발 타항행/타항발 평택행이 양쪽에 이중 집계됐다(옛 규칙 잔존).
  //   _ptkCountOfSection(수석대시보드 집계와 동일 함수) 재사용으로 단일 소스화.
  const discharge = _ptkCountOfSection(voyage.discharge, 'discharge', { ...voyage, key: voyageKey });   // 4.20 감사: 항차째로(시프팅 뺌)
  const loading = _ptkCountOfSection(voyage.loading, 'loading');
  const info = voyage.info || {};
  // V8.43: vsl 폴백 등으로 같은 배가 다른 키에 갈라지지 않게 정식 키로 수렴.
  const shipId = resolveShipKey(imo || info.imo || info.callsign || (info.vsl ? info.vsl.toUpperCase().replace(/\s+/g, '') : ''));

  // ── M7.18b 핵심: 삭제 전 실제 데이터 전체를 archive 노드에 통째 백업 ──
  //   기존엔 개수(통계)만 ships에 기록하고 실데이터는 그냥 삭제됨 → 복구 불가였음.
  //   이제 records·ediContainers·info·xray 등 항차 전체를 archive/{voyageKey}에 복사.
  //   archive는 어떤 일반 쓰기 경로도 건드리지 않음(읽기/복원 전용 보관소).
  //   반환값: 백업 성공 true / 실패 false → 호출부(HomePage)는 true일 때만 삭제 진행.
  try {
    // TallyOne 1.8-13: **사진은 통째 페이로드에서 빼고 한 건씩 따로 옮긴다.**
    //
    //   사고(검수사 신고 2026-08-05, STMJ 2643E — 집 PC 유선인데도 "오프라인" 배너)
    //     `{...voyage}` 에는 `photos` 가 들어 있고, 사진 한 건마다 컨번호·상세 **원본 두 장**이
    //     base64 로 담긴다(원본 1~2.8MB → base64 는 그 1.4배). 5건이면 10~20MB.
    //     그걸 set() 한 번에 밀어 넣으니 Firebase 가 못 받고 연결이 끊긴다. 재연결하면 큐에
    //     남은 같은 쓰기를 또 시도하다 또 끊긴다 — **앱이 스스로 연결을 무너뜨리는 고리**다.
    //     그래서 완료 저장이 "저장 중…"에서 멈추고 오프라인 배너까지 떴다.
    //   대조 실측: 성공한 TNJP_26355E 보관본에는 photos 가 없다(discharge·loading·info 뿐).
    //             실패한 STMJ_2643E 에는 photos 5건이 있었다.
    //
    //   ⚠ 사진을 버리지 않는다. 본문 백업이 끝난 뒤 **한 건씩** 옮긴다. 한 건이 실패해도
    //     나머지와 본문은 남는다(조용히 삼키지 않고 로그를 남긴다).
    //  3.7-08: **CATOS 덧칠을 벗기고 보관한다.** `applyCatosPos` 는 구독 콜백에서 메모리에만 얹는데,
    //    여기 오는 `voyage` 는 그 덧칠본이라 그대로 set 하면 «CATOS 가 채운 자리»가 보관본에서
    //    «우리 앱으로 찍은 자리»로 굳는다(되살리면 CATOS 가 나중에 고쳐도 못 고친다).
    //    termWork 원본은 같이 보관되므로 되살릴 때 다시 얹힌다 — 자료는 안 잃는다.
    const { photos: _photos, ...voyageNoPhotos } = stripCatosPos(restoreStaleRawEdi(voyage)) || {};
    const archivePayload = {
      ...voyageNoPhotos,               // 항차 데이터(discharge/loading/info/records 등) — 사진 제외
      _archivedAt: Date.now(),
      _archiveVersion: 2,              // 2 = 사진을 따로 옮기는 구조
      _discharge_ptk: discharge,
      _loading_ptk: loading,
      _shipId: shipId || '',
    };
    await set(ref(db, `archive/${voyageKey}`), archivePayload);
    // 백업 검증: 다시 읽어 실제로 저장됐는지 확인 (검증 없는 삭제 금지 원칙)
    const verify = await get(ref(db, `archive/${voyageKey}/_archivedAt`));
    if (!verify.exists()) {
      console.error('[archive] 백업 검증 실패 — 삭제 중단:', voyageKey);
      return false;
    }
    // 1.8-13: 사진을 **한 건씩** 옮긴다. 큰 건 하나가 실패해도 본문·나머지 사진은 남는다.
    //   한 건도 수 MB 라 통째로 묶으면 위와 같은 사고가 난다.
    if (_photos && typeof _photos === 'object') {
      const keys = Object.keys(_photos);
      let okN = 0;
      for (const k of keys) {
        try {
          await set(ref(db, `archive/${voyageKey}/photos/${k}`), _photos[k]);
          okN += 1;
        } catch (pe) {
          console.error(`[archive] 사진 이동 실패 (${voyageKey}/${k}) — 본문은 저장됨:`, pe);
        }
      }
      if (okN < keys.length) {
        console.warn(`[archive] 사진 ${keys.length}건 중 ${okN}건만 옮겨짐 — ${voyageKey}`);
      }
    }
    // TallyOne 1.6-01: 마감 텔리 대기 색인 — 「수석 완료 저장」이 마감의 방아쇠다.
    //   대시보드가 보관소 160건을 훑지 않고 이 작은 노드 하나만 읽게 하려는 것.
    //   실패해도 백업·삭제는 그대로 진행한다(목록 편의 기능이 본 작업을 막지 않는다).
    try {
      await set(ref(db, `tally_pending/${voyageKey}`), {
        vsl: info.vsl || '', voy_d: info.voy_d || '', voy_l: info.voy_l || '',
        archivedAt: Date.now(), tallyMadeAt: 0,
      });
    } catch (e) { console.warn('[마감텔리] 대기 색인 기록 실패(계속):', voyageKey, e); }
  } catch (e) {
    console.error('[archive] 백업 실패 — 삭제 중단:', voyageKey, e);
    return false;            // 백업 실패 시 false → 호출부가 삭제 안 함
  }

  // 통계 기록 (백업 성공 후). 기록할 작업량 없거나 선박 식별 불가여도 백업은 됐으므로 true.
  if (shipId && (discharge > 0 || loading > 0)) {
    await fbAddShipVoyage(shipId, voyageKey, {
      vsl: info.vsl || '',
      vslFull: info.vslFull || '',   // M7.24b: EDI 추출 풀네임 (보관소 선박명 표시용)
      callsign: info.callsign || '',
      imo: info.imo || '',
      // V8.84: 빈값이면 키 자체를 안 보냄 — 이전 기록의 항차를 빈 문자열로 덮지 않게.
      ...(info.voy_d ? { voy_d: info.voy_d } : {}),
      ...(info.voy_l ? { voy_l: info.voy_l } : {}),
      carrier: info.carrier || '',
      discharge_ptk: discharge,
      loading_ptk: loading,
      _uploadKind: (discharge > 0 && loading > 0) ? 'both' : discharge > 0 ? 'discharge' : 'loading',
      completed: true,
      completed_at: Date.now(),
      createdAt: info.createdAt || null,
    });
    await fbAddShipStats(shipId, {}, voyageKey);
  }
  return true;               // 백업 완료 — 호출부 삭제 진행 가능
}

//  그 항차가 지금 열려 있는가 — 구독 중인 자리의 get() 은 서버에 가지 않고 가진 값을 돌려주므로 REST(열쇠 이름만)로도 묻는다. 하나라도 있다고 하면 참, 서버를 못 읽으면 던진다.
export async function fbIsVoyageOpen(voyageKey) {
  const res = await fetch(`${firebaseConfig.databaseURL}/voyages/${encodeURIComponent(voyageKey)}.json?shallow=true`, { signal: tmoSignal(15000) });
  if (!res.ok) throw new Error(`열린 항차 확인 HTTP ${res.status}`);
  if (await res.json()) return true;
  return (await get(ref(db, `voyages/${voyageKey}`))).exists();
}

//  열린 항차에 적힌 «되살린 때» — 답이 끊긴 되돌리기가 내 것인지 맞대어 본다. 서버에 묻고, 못 읽으면 던진다.
export async function fbVoyageRestoredAt(voyageKey) {
  const res = await fetch(`${firebaseConfig.databaseURL}/voyages/${encodeURIComponent(voyageKey)}/info/restoredAt.json`, { signal: tmoSignal(15000) });
  if (!res.ok) throw new Error(`되살린 때 확인 HTTP ${res.status}`);
  return Number(await res.json()) || 0;
}

// ── M7.18b: archive에서 항차 복원 ──
//   완료/자동삭제로 voyages에서 사라진 항차를 archive에서 되살림.
//   archive 메타(_로 시작하는 키)는 제거하고 원래 voyage 구조만 voyages/{key}로 복원.
//   opts.onlyIfClosed — 마지막 쓰기를 «그 자리가 비어 있을 때만»으로 한다(열려 있으면 'open' 을 돌려주고 쓰지 않는다).
export async function fbRestoreVoyageFromArchive(voyageKey, opts) {
  const snap = await get(ref(db, `archive/${voyageKey}`));
  if (!snap.exists()) return false;
  const data = snap.val() || {};
  const restored = {};
  for (const [k, v] of Object.entries(data)) {
    if (k === '_archivedAt' || k === '_archiveVersion' ||
        k === '_discharge_ptk' || k === '_loading_ptk' || k === '_shipId') continue;
    restored[k] = v;
  }
  //  ★ 3.60-14 (검수사 «복원 시켰는데 자동으로 사라지는 버그가 있습니다. 지금 복원만 5-6번 한듯 합니다»):
  //    복원한 시각을 남긴다. 홈 자동 정리(HomePage lastWorkAt — 마지막 작업 7일 경과 항차를 보관·삭제)가
  //    이 시각부터 7일을 센다. 종전엔 표시가 없어 옛 항차(MCSC 635S — 작업 08-30)가 홈이 열리는 순간 다시 지워졌다.
  //    lastActive 도 같은 시각으로 적는다 — 아직 옛 판(3.60-13 이하)이 도는 폰의 홈 자동 정리는 restoredAt 을 모르고
  //    lastActive 만 센다(감사 지적). 항차 info.lastActive 를 읽는 곳은 HomePage lastWorkAt 하나뿐이다.
  const _now = Date.now();
  restored.info = { ...(restored.info || {}), restoredAt: _now, lastActive: _now };
  if (opts && opts.onlyIfClosed) {
    const r = await runTransaction(ref(db, `voyages/${voyageKey}`), (cur) => (cur ? undefined : restored), { applyLocally: false });   // 서버가 받기 전에는 화면에 올리지 않는다
    return r.committed ? true : 'open';
  }
  await set(ref(db, `voyages/${voyageKey}`), restored);
  return true;
}

// ── M7.18b: archive 목록 조회 (복원 UI용) ──
// V9.57(G3): archive 전체 읽기(항차당 수 MB 데이터를 목록 때문에 통째로 다운로드) 제거.
//   REST shallow=true로 키만 받고, 항차별 메타 필드(_archivedAt·_discharge_ptk·_loading_ptk·info/vsl —
//   실제 저장 구조가 archive/{key} 최상위 평면이라 meta 노드가 따로 없음)만 개별 get.
//   REST 실패 시 기존 전체 읽기로 폴백 + console.warn.
export async function fbListArchive() {
  try {
    const res = await fetch(`${firebaseConfig.databaseURL}/archive.json?shallow=true`, { signal: tmoSignal(30000) });
    if (!res.ok) throw new Error(`shallow HTTP ${res.status}`);
    const keys = Object.keys((await res.json()) || {});
    const out = await Promise.all(keys.map(async (key) => {
      // ⚠ 여기에 필드를 늘리지 마라. 키 1건당 get 이 그만큼 늘어난다(보관소 160건 × N).
      //   1.6에서 3개를 더 붙이고 대시보드에서 자동 호출했다가 요청 1,120건으로 화면이 멈췄다.
      //   마감 텔리 목록은 tally_pending 노드 하나만 읽는다(fbListTallyPending).
      const [at, dp, lp, vsl] = await Promise.all([
        get(ref(db, `archive/${key}/_archivedAt`)),
        get(ref(db, `archive/${key}/_discharge_ptk`)),
        get(ref(db, `archive/${key}/_loading_ptk`)),
        get(ref(db, `archive/${key}/info/vsl`)),
      ]);
      return {
        voyageKey: key,
        vsl: (vsl.exists() && vsl.val()) || key.split('_')[0] || '',
        archivedAt: (at.exists() && at.val()) || 0,
        discharge_ptk: (dp.exists() && dp.val()) || 0,
        loading_ptk: (lp.exists() && lp.val()) || 0,
      };
    }));
    return out.sort((a, b) => b.archivedAt - a.archivedAt);
  } catch (e) {
    //  3.60-19 (진단 M40 · 검수사 2026-09-25 «보관소를 검수사가 열어야 할 이유가 없을텐데요»): 종전엔 여기서 `archive` 전체(실측 247MB · 297항차)를
    //    통째로 받는 폴백으로 갔다. 목록은 필수 화면이 아니므로 폴백을 떼고 못 읽었다고 던진다 — 호출부(수석 보관함)가 «다시 시도» 로 말한다.
    console.warn('[fbListArchive] shallow 목록 실패:', e);
    const err = new Error('보관소 목록을 못 읽었어요 — 연결을 확인하고 다시 열어 주세요.');
    err.archiveList = true;
    throw err;
  }
}

//  보관본에서 몇 칸(옛 사진 — 한 장이 몇 MB)을 빼고 읽는다. 열쇠만 먼저(REST shallow) 받고, 그것을 못 읽으면 통째로 읽는다.
async function _archiveWithout(voyageKey, skip) {
  let keys;
  try {
    const res = await fetch(`${firebaseConfig.databaseURL}/archive/${encodeURIComponent(voyageKey)}.json?shallow=true`, { signal: tmoSignal(30000) });
    if (!res.ok) throw new Error(`shallow HTTP ${res.status}`);
    keys = Object.keys((await res.json()) || {});
  } catch (e) {
    console.warn('[보관본] 열쇠 목록을 못 읽어 통째로 읽는다', voyageKey, e);
    return get(ref(db, `archive/${voyageKey}`));
  }
  const data = {};
  await Promise.all(keys.filter((k) => !skip.includes(k)).map(async (k) => {
    const s = await get(ref(db, `archive/${voyageKey}/${k}`));
    if (s.exists()) data[k] = s.val();
  }));
  return { exists: () => keys.length > 0, val: () => data };
}

// ── TallyOne 1.6: 보관소 항차 한 건 통째 읽기 (마감 텔리 생성용) ──
//   fbArchiveVoyageBeforeDelete 가 `{...voyage}` 로 통째 복사하므로 구조는 voyages/{key} 와 같다.
//   메타(_로 시작)만 걷어내면 computeTallyData 가 그대로 먹는다.
export async function fbGetArchiveVoyage(voyageKey, opts) {
  const snap = opts && opts.skip ? await _archiveWithout(voyageKey, opts.skip) : await get(ref(db, `archive/${voyageKey}`));
  if (!snap.exists()) return null;
  const data = snap.val() || {};
  const out = {};
  for (const [k, v] of Object.entries(data)) {
    if (k.startsWith('_')) continue;
    out[k] = v;
  }
  const fold = (o) => {   // 5.64: 아래 한 벌 뒤에 키자리 의심도 가린다(마감텔리)
    return foldBundleDone(foldCnChange(dropOtherPortRecords(dropOtherVoyagePlan(dropStaleRawEdi(_fillRecordCn(o))))));   // 5.47: 묶음 대표번호 완료 따라가기도 같은 한 벌   // 5.38-01: 번호 변경 같은 칸(foldCnChange)도 같은 한 벌로   // 5.31-02: 타항 리스트 행도 같은 한 벌로 가린다   // 4.84-01: 항차가 다른 덱플랜도 여기서 가린다 · 3.58-05: 보관 항차도 같은 한 벌 · 4.37-02: 다른 항차 EDI 원문은 여기서도 걸러(마감텔리가 읽는다)
  };
  return foldBbCargo(foldKeySuspects(fold(out)));   // 5.67: 마감텔리도 BB 등록 FR 은 풀
}

// ── TallyOne 1.6: 마감 텔리 생성 시각 기록 ──
//   목록에서 "이미 만든 건"을 구분하기 위한 표시. archive 본문은 건드리지 않고 메타 한 칸만 쓴다.
//   ⚠ archive 는 읽기/복원 전용 보관소라는 원칙(firebase.js 973행)의 유일한 예외 —
//     항차 데이터가 아니라 '이 항차 서류를 뽑았다'는 작업 흔적이라 여기 둔다.
export async function fbMarkTallyMade(voyageKey, at = Date.now()) {
  await set(ref(db, `archive/${voyageKey}/_tallyMadeAt`), at);
  await update(ref(db, `tally_pending/${voyageKey}`), { tallyMadeAt: at });
  return at;
}

// ── TallyOne 1.6-01: 마감 텔리 대기 목록 (가벼운 색인) ──
//   ⚠ 1.6 사고 — 대시보드가 열릴 때마다 fbListArchive() 를 돌렸다. 그 함수는 보관소 키
//     1건당 get 을 7번 한다. 보관소 160건 = 요청 1,120건이 한 번에 나가 화면이 멈췄다.
//     목록 때문에 보관소 전체를 훑으면 안 된다(G3 규칙의 재발).
//   → 「수석 완료 저장」 때 이 작은 노드에 한 줄 남기고, 대시보드는 **이 노드 하나만** 읽는다.
//     항차 본문은 실제로 엑셀을 만들 때 fbGetArchiveVoyage 로 그 한 건만 읽는다.
export async function fbListTallyPending() {
  const snap = await get(ref(db, 'tally_pending'));
  if (!snap.exists()) return [];
  const out = [];
  for (const [key, v] of Object.entries(snap.val() || {})) {
    if (!v) continue;
    out.push({ voyageKey: key, vsl: v.vsl || key.split('_')[0] || '',
               voy_d: v.voy_d || '', voy_l: v.voy_l || '',
               archivedAt: v.archivedAt || 0, tallyMadeAt: v.tallyMadeAt || 0 });
  }
  return out.sort((a, b) => b.archivedAt - a.archivedAt);
}

// ── TallyOne 5.01: 홈 «나 오늘» — 오늘 보관소로 넘어간 항차의 완료 기록 읽기 ──
//   왜 있는가 — 검수사 2026-11-13 «나 오늘 39대» — PCSZ 2634E 가 14:31 에 보관소로 넘어가며 진행 중 항차(voyages)에서 사라져
//   아침 96대가 헤더 집계에서 빠졌다. 보관소는 «오늘 넘어간 항차만, 완료 기록만» 읽는다(목록 색인 tally_pending 노드 하나 + 항차당 get 셋).
//   ⚠ fbListArchive 처럼 보관소 전체를 훑지 않는다(1.6·G3 사고). 보관된 항차는 안 바뀌므로 한 번 읽은 것은 기억한다.
//   ⚠ 실패는 삼키지 않고 failed 로 돌려준다 — 화면이 «일부 못 읽음» 을 밝힌다.
const _archTodayCache = new Map();   // `${key}@${archivedAt}` → 줄임본(info·discharge.completed·loading.completed)
export async function fbGetMyArchivedToday(sinceMs, skipKeys = []) {
  const out = { voyages: {}, failed: [], at: Date.now() };
  let pend = {};
  try {
    const res = await fetch(`${firebaseConfig.databaseURL}/tally_pending.json`, { signal: tmoSignal(15000) });
    if (!res.ok) throw new Error(`tally_pending HTTP ${res.status}`);
    pend = (await res.json()) || {};
  } catch (e) {
    console.warn('[나 오늘] 보관소 색인(tally_pending)을 못 읽었다 — 보관소로 넘어간 항차는 빠진다:', e);
    out.failed.push('tally_pending');
    return out;
  }
  const skip = new Set(skipKeys || []);
  const keys = Object.keys(pend).filter((k) => pend[k] && Number(pend[k].archivedAt) >= sinceMs && !skip.has(k));
  await Promise.all(keys.map(async (key) => {
    const ck = `${key}@${pend[key].archivedAt}`;
    if (_archTodayCache.has(ck)) { out.voyages[key] = _archTodayCache.get(ck); return; }
    try {
      const rd = async (sub) => {
        const r = await fetch(`${firebaseConfig.databaseURL}/archive/${encodeURIComponent(key)}/${sub}.json`, { signal: tmoSignal(20000) });
        if (!r.ok) throw new Error(`${sub} HTTP ${r.status}`);
        return (await r.json()) || null;
      };
      const [info, dis, lod] = await Promise.all([rd('info'), rd('discharge/completed'), rd('loading/completed')]);
      const lite = { info: info || {}, discharge: { completed: dis || {} }, loading: { completed: lod || {} }, _fromArchive: true };
      _archTodayCache.set(ck, lite);
      out.voyages[key] = lite;
    } catch (e) {
      console.warn(`[나 오늘] 보관소 항차 ${key} 를 못 읽었다 — 그 배 대수가 빠진다:`, e);
      out.failed.push(key);
    }
  }));
  return out;
}

// ── M7.18b: 1년 경과 archive 자동 정리 ──
//   완료된 항차는 감사 자료로 1년 보관 후 자동 삭제. 앱 시작 시 1회 호출 권장.
export async function fbCleanupArchive(maxAgeDays = 365) {
  //  3.60-19 (진단 M40): 종전엔 `archive` 전체(실측 247MB)를 통째로 읽어 날짜만 봤다 — 키는 shallow 로, 날짜는 키마다 `_archivedAt` 만 읽는다. shallow 가 안 되면 던진다(통째 읽기 폴백 없음).
  const res = await fetch(`${firebaseConfig.databaseURL}/archive.json?shallow=true`, { signal: tmoSignal(30000) });
  if (!res.ok) throw new Error(`보관소 목록을 못 읽었어요(HTTP ${res.status}) — 정리를 하지 않았습니다.`);
  const keys = Object.keys((await res.json()) || {});
  const cutoff = Date.now() - maxAgeDays * 24 * 60 * 60 * 1000;
  let removed = 0;
  for (const key of keys) {
    const at = await get(ref(db, `archive/${key}/_archivedAt`));
    const t = (at.exists() && Number(at.val())) || 0;
    if (t && t < cutoff) {
      await set(ref(db, `archive/${key}`), null);
      removed++;
    }
  }
  return removed;
}

// ─── M3.4: 답변 오답 신고 (검수원 → 다음 버전 개선용) ───
// /feedback/{ts} 노드에 저장
//   { ts, inspector, voyageKey, voyageVsl, query, answerType, answerText,
//     parsedSummary, userNote, appVersion, resolved }

export async function fbReportWrongAnswer(data) {
  const ts = Date.now();
  const r = ref(db, `feedback/${ts}`);
  await set(r, {
    ts,
    resolved: false,
    ...data,
  });
  return ts;
}

/**
 * TallyOne 1.20: 푸시 토큰 등록 — `push_tokens/{사람}/{토큰끝24자}` = { token, at, ua }
 *   기기마다 토큰이 다르므로 사람 밑에 여러 개가 붙는다(폰·태블릿·PC).
 *   키에 토큰 원문을 쓰면 안 된다 — `.#$/[]` 가 들어 있어 RTDB 경로가 깨진다.
 */
const _safeKey = (x) => String(x || '').replace(/[.#$/[\]\s]/g, '_');
export async function fbSavePushToken(name, token) {
  if (!token) return false;
  const k = _safeKey(String(token).slice(-24));
  await set(ref(db, `push_tokens/${_safeKey(name) || '익명'}/${k}`), {
    token, at: Date.now(),
    ua: (typeof navigator !== 'undefined' ? String(navigator.userAgent || '').slice(0, 120) : ''),
  });
  return true;
}
/** 이 번호가 서버 명단에 그대로 있나 — 수집기가 죽은 번호를 지웠으면 false. 못 읽으면 던진다(없는 것과 가른다) */
export async function fbHasPushToken(name, token) {
  const s = await get(ref(db, `push_tokens/${_safeKey(name) || '익명'}/${_safeKey(String(token).slice(-24))}`));
  return s.exists() && (s.val() || {}).token === token;
}
/** 이 번호를 가진 이름들 — 명단 전체를 한 번 읽는다(이름 기억이 없는 앞 판 기기가 처음 열 때만 부른다) */
export async function fbPushNames(token) {
  const s = await get(ref(db, 'push_tokens'));
  return Object.entries((s.exists() && s.val()) || {}).filter(([, devs]) => Object.values(devs || {}).some((v) => v && v.token === token)).map(([n]) => n);
}
export async function fbDeletePushToken(name, token) {
  if (!token) return false;
  await remove(ref(db, `push_tokens/${_safeKey(name) || '익명'}/${_safeKey(String(token).slice(-24))}`));
  return true;
}

export function fbSubscribeFeedback(callback) {
  const r = ref(db, 'feedback');
  const unsub = onValue(r, (snap) => callback(snap.val() || {}));
  return unsub;
}

export async function fbResolveFeedback(ts, resolved = true) {
  const r = ref(db, `feedback/${ts}/resolved`);
  await set(r, !!resolved);
}

export async function fbDeleteFeedback(ts) {
  const r = ref(db, `feedback/${ts}`);
  await set(r, null);
}

// V8.02-02: 오답 리포트 '저금통 비우기' — 내보낸 ts 목록만 삭제(안 본 것 보호).
//   tsList 없으면 전체 비움. 내보내기 후 그 시점 목록만 넘겨 호출하는 것이 안전.
export async function fbClearFeedback(tsList = null) {
  if (Array.isArray(tsList)) {
    await Promise.all(tsList.map((ts) => set(ref(db, `feedback/${ts}`), null)));
    return tsList.length;
  }
  const snap = await get(ref(db, 'feedback'));
  const all = snap.exists() ? snap.val() : {};
  const keys = Object.keys(all);
  await set(ref(db, 'feedback'), null);
  return keys.length;
}

// M3.5.5: 엠티 실 부착/확인 (records의 eseal 관련 필드)
//   - eseal: 기본 엠티실번호 (verify=원래 부착된 실, attach=새로 부착한 실)
//   - eseal_wrong: 틀린 실 발견 시 그 번호 (verify 모드만)
//   - reseal: 리씰한 새 실번호 (verify 모드만, 다시 부착한 경우)
//   - eseal_at, eseal_by, eseal_mode
// V9.22-02: 덱 플랜 빈자리 지정 (선적 현장 배치)
export async function fbAssignDeckSlot(voyageKey, mode, slotKey, val, opts = {}) {
  assertCanWork('덱 슬롯 지정');
  await set(ref(db, `voyages/${voyageKey}/${mode}/stowagePlan/assign/${slotKey}`), val);
  if (!opts.quiet) logWork(val ? '덱 자리 지정' : '덱 자리 풀기', { voyageKey, mode, cn: val && val.cn });
}

// ★ 5.37 — RZOR 선적 입력(수석 엑셀 LOAD.xlsm 흡수 · src/rzorLoad.js). 입력 한 줄 = 엑셀 Lseq 한 줄.
//   voyages/{키}/loading/rzorSeq/{id} = {n, pos, cn, mark, sztp, fe, code, gr, by, at} · voyages/{키}/loading/rzorList = 선사 LOADING LIST(PLAN W/T).
//   자료 등록이라 조회만만 막는다(관리자 수석도 넣는다 — assertCanWork). 20+20 짝은 두 줄을 한 번에(update 한 번) 넣는다.
export async function fbRzorSeqAdd(voyageKey, entries, by) {
  assertCanWork('선적 입력');
  if (!voyageKey || !Array.isArray(entries) || !entries.length) throw new Error('넣을 줄이 없습니다');
  const at = Date.now();
  const upd = {};
  entries.forEach((e, i) => {
    const id = `s${String(at)}_${i}`;
    upd[id] = { n: Number(e.n) || 0, pos: String(e.pos || ''), cn: String(e.cn || ''), mark: String(e.mark || ''), sztp: String(e.sztp || ''),
                fe: String(e.fe || ''), code: Number(e.code) || 0, gr: e.gr ? 1 : 0, by: String(by || ''), at: at + i };
  });
  await update(ref(db, `voyages/${voyageKey}/loading/rzorSeq`), upd);
  logWork('선적 입력', { voyageKey, mode: 'loading', n: entries.length });
  return Object.keys(upd);
}
export async function fbRzorSeqRemove(voyageKey, ids) {
  assertCanWork('선적 입력 지우기');
  const upd = {};
  for (const id of (ids || [])) if (id) upd[id] = null;
  if (!Object.keys(upd).length) return;
  await update(ref(db, `voyages/${voyageKey}/loading/rzorSeq`), upd);
  logWork('선적 입력 지움', { voyageKey, mode: 'loading', n: Object.keys(upd).length });
}
export async function fbRzorListSet(voyageKey, map, meta) {
  assertCanWork('LOADING LIST 올리기');
  if (!voyageKey || !map || !Object.keys(map).length) throw new Error('LOADING LIST 에 컨이 없습니다');
  await set(ref(db, `voyages/${voyageKey}/loading/rzorList`), { _at: Date.now(), _file: String((meta && meta.file) || ''), _by: String((meta && meta.by) || ''), rows: map });
  logWork('LOADING LIST 올리기', { voyageKey, mode: 'loading' });
}

// V9.22: RZOR 덱 스토우지 플랜 저장 (선사 rzdf 플랜 파싱분)
export async function fbSetStowagePlan(voyageKey, mode, plan) {
  assertCanWork('덱플랜 업로드');   // 3.60-19 (진단 M18 · 다수결 V4): 3.51 «조회만은 보기만» — 업로드도 정본 쓰기다. 호출부는 항차 업로드 화면·홈 예보 카드뿐(자동 경로 없음, 감사 확인).
  //  3.60-03 (진단 M15): set → update — 덱플랜을 다시 올려도 검수원이 지정한 `stowagePlan/assign/*` 이 남는다.
  await update(ref(db, `voyages/${voyageKey}/${mode}/stowagePlan`), { ...plan, _at: Date.now() });
}

export async function fbSetEmptySeal(voyageKey, mode, cn, fields, by, sealMode) {
  assertCanWork('엠티 실 입력');
  // fields: { eseal, eseal_wrong, reseal }
  //  ★ 3.60 (감사 치명) — **넘기지 않은 칸은 지금 값을 지킨다.** 종전엔 없는 칸을 '' 로 만들어 update 해서,
  //    엠티실만 고쳐도(컨 상세 기본 저장·엠티실 기록지 사진) 적어 둔 틀린실·리씰 번호가 지워졌다(이력에만 남음).
  const r = ref(db, `voyages/${voyageKey}/${mode}/records/${cn}`);
  const snap = await get(r);
  const cur = snap.val() || {};
  const oldEseal = cur.eseal || '';
  const oldWrong = cur.eseal_wrong || '';
  const oldReseal = cur.reseal || '';
  const _has = (k) => fields && Object.prototype.hasOwnProperty.call(fields, k);
  const eseal = _has('eseal') ? String(fields.eseal || '').trim() : oldEseal;
  const eseal_wrong = _has('eseal_wrong') ? String(fields.eseal_wrong || '').trim() : oldWrong;
  const reseal = _has('reseal') ? String(fields.reseal || '').trim() : oldReseal;
  const eseal_orig = cur.eseal_orig != null ? cur.eseal_orig : oldEseal;

  const history = Array.isArray(cur.eseal_history) ? [...cur.eseal_history] : [];
  let h = null;
  if (oldEseal !== eseal || oldWrong !== eseal_wrong || oldReseal !== reseal) {
    h = {
      from: { eseal: oldEseal, wrong: oldWrong, reseal: oldReseal },
      to: { eseal, wrong: eseal_wrong, reseal },
      by: by || '', at: Date.now(), mode: sealMode,
    };
    history.push(h);
  }

  await update(r, {
    eseal, eseal_wrong, reseal,
    eseal_orig,
    eseal_at: Date.now(),
    eseal_by: by || '',
    eseal_mode: sealMode || '',
    eseal_history: history,
  });
  logSeal('엠티실', voyageKey, mode, cn, h);

  // ediContainers에도 즉시 반영
  const ediRef = ref(db, `voyages/${voyageKey}/${mode}/ediContainers/${cn}`);
  const ediSnap = await get(ediRef);
  if (ediSnap.exists()) {
    await update(ediRef, { eseal, eseal_wrong, reseal });
  }
}

// M3.5.6: 작업 보고 저장 (양하/선적/해치/콘박스/실오류/데미지)
/** TallyOne 1.8-15: **시각을 지정해서** 작업 기록을 넣는다 (카톡방 기록 보강용).
 *
 *  fbAddWorkReport 는 ts 를 '지금'으로 덮는다. 카톡에서 읽어 온 것은 **과거 시각**이라
 *  그걸 쓰면 타임시트 순서가 무너진다(실측: 22:47 해치 오픈이 12:30 으로 박힘).
 *
 *  @param base 'voyages/{key}' 또는 'archive/{key}' — 완료 저장된 항차는 보관소에 넣어야
 *              마감 텔리가 다시 만들 때 반영된다.
 *  @param items [{ts, ...report}]
 *  @returns {Promise<{added:number, skipped:number}>} 같은 ts 가 이미 있으면 건너뛴다(중복 방지)
 */
/**
 * TallyOne 1.8-18: 잘못 들어온 작업 보고를 지운다.
 *
 * 왜 (검수사 2026-08-05)
 *   "08시건은 오염 자료 입니다. 처음 텔리 자료를 만들때 묻어온 자료 입니다."
 *   STMJ 2643E 08:19·08:20 의 커버 오픈 보고는 **앱이 진짜로 쓴 기록**(`_src` 없음)이라
 *   출처로도 시각으로도 가려낼 수 없다 — 그때 실제 선적이 진행 중이었다(완료는 11:39).
 *   즉 기계가 판별할 방법이 없다. **사람이 지우는 수밖에 없는데 지울 수단이 앱에 없었다.**
 *   그래서 지우개를 만든다. 판단은 수석이 하고, 앱은 무엇이 지워지는지 보여 준다.
 *
 * ⚠ 되돌릴 수 없다. 호출부는 반드시 확인을 한 번 받는다.
 */
export async function fbDeleteReport(base, key) {
  assertCanWork('보고 삭제');
  if (!base || key == null || key === '') throw new Error('삭제 대상이 없습니다');
  await remove(ref(db, `${base}/reports/${key}`));
  return true;
}

//  ★ 3.53-01 — **카톡이 정본이다**(검수사 2026-09-16 «자체기록과 중복이 되면 카톡이 우선하게 하면 됩니다»).
//    `_replaceKey` 가 오면 그 앱 기록을 **카톡 시각으로 옮긴다** — 그냥 지우는 것이 아니라 앞의 값을
//    `ts_orig`·`_replacedFrom` 에 남긴다(§5-3D 의 `pod_orig` 와 같은 방식). 그래야 되돌릴 근거가 남는다.
//    실측 ATPR 2642W — 앱이 «시작 없이 완료» 를 막아 1호기 시작이 04:49 로 박혔다. 카톡은 20:43 이다.
//    ⚠ 앞 기록을 못 읽으면 **지우지 않는다** — 조용히 잃는 것보다 둘 다 남는 편이 낫다.
export async function fbAddReportsAt(base, items) {
  assertCanWork('보고 일괄 추가');
  let added = 0, skipped = 0, replaced = 0;
  for (const it of items || []) {
    const ts = Number(it?.ts);
    if (!Number.isFinite(ts) || ts <= 0) { skipped += 1; continue; }
    const { ts: _t, _replaceKey, ...rest } = it;
    const key = String(ts);
    try {
      const cur = await get(ref(db, `${base}/reports/${key}`));
      if (cur.exists()) { skipped += 1; continue; }
      const patch = {};
      let extra = {}, dropKey = '';
      if (_replaceKey && String(_replaceKey) !== key) {
        //  앞 기록을 **먼저 읽는다.** 읽기가 던지면 아래 catch 로 빠져 그 항목은 통째로 건너뛴다
        //  — 앞 기록은 그대로 살아 있고 새 것도 안 들어간다(잃는 것은 없다). 없으면 새로 넣기만 한다.
        const old = await get(ref(db, `${base}/reports/${_replaceKey}`));
        if (old.exists()) {
          const ov = old.val() || {};
          //  되돌릴 근거 — 시각뿐 아니라 원문·기록 시각까지 옮겨 적는다(감사 지적 2026-09-17).
          extra = {
            ...(ov.by && !rest.by ? { by: ov.by } : {}),   // 4.46: 같은 사건이다 — 보낸 사람은 그대로 둔다(그래야 보낸 사람이 계속 고칠 수 있다 · 감사 하-10)
            ts_orig: Number(ov.ts) || null,
            _replacedFrom: String(_replaceKey),
            _replacedAt: Date.now(),
            _replacedMessage: String(ov.message || ''),
            _replacedCreatedAt: String(ov.created_at || ''),
          };
          dropKey = String(_replaceKey);
        }
      }
      if (dropKey) patch[dropKey] = null;
      patch[key] = { ...rest, ...extra, ts, created_at: new Date(ts).toISOString(), _src: 'kakao' };
      //  ★ 3.53-01(감사 수리) — **지우기와 넣기를 한 번의 update 로** 보낸다.
      //    종전처럼 `set(null)` 뒤에 `set(값)` 을 따로 보내면, 그 사이에 탭이 죽거나 신호가 끊길 때
      //    **앞 기록만 사라지고 새 기록은 안 들어간다** — 되돌릴 근거(`ts_orig`)까지 같이 잃는다.
      //    RTDB 의 여러 자식 update 는 한 덩어리로 착지한다(원자적).
      await update(ref(db, `${base}/reports`), patch);
      added += 1;
      if (dropKey) replaced += 1;   // ⚠ 성공한 뒤에 센다 — 실패한 교체를 «바꿨다»고 보고하지 않는다
    } catch (e) {
      console.error('[카톡 보강] 기록 반영 실패:', `${base}/reports/${key}`, e);   // 조용히 삼키지 않는다
      skipped += 1;
    }
  }
  return { added, skipped, replaced };
}

let _lastReportTs = 0;   // 3.49: 같은 밀리초에 두 보고가 오면 경로 키가 겹쳐 앞 것이 덮였다(감사 실측: 자동 기록 9건 → 경로 2개). 키는 늘 앞 것보다 크게.
//  5.66 «한 일» — 보고 하나. 이름은 utils.reportTitleOf 한 벌(작업 상태 이름에는 양하·선적이 들어 있어 모드를 또 적지 않는다). 자동 기록(auto)은 사람이 한 것이 아니라 남기지 않는다.
function _logReport(voyageKey, report) {
  if (!report || report.auto) return;
  logWork(`${reportTitleOf(report)} 보고`, { voyageKey, mode: report.type === 'work_status' ? '' : (report.mode || ''), cn: report.cn });
}
export async function fbAddWorkReport(voyageKey, report) {
  const photoOnly = !!report && report.hasPhoto === true && (report.type === 'damage' || report.type === 'seal_error');   // 사진 보고의 글은 관리자도 호기 없이 남긴다
  if (photoOnly || (report && (report.type === 'crane_move' || report.type === 'external_pause'))) assertCanWork('작업 보고'); else assertCanRecordWork('작업 보고');   // 5.12: 호기 이동·외부 중단 보고는 관리 기록(3.51-01 조 등록과 같은 성격) — 관리자에게 열어 둔다
  const ts = Math.max(Date.now(), _lastReportTs + 1); _lastReportTs = ts;
  const r = ref(db, `voyages/${voyageKey}/reports/${ts}`);
  //  ★ 4.46 — **모든 보고에 보낸 사람 이름을 남긴다**(보고 고치기는 보낸 사람만 — utils.canEditReport). 화면이 넘긴 이름(by)이 먼저, 없으면 이 기기의 오늘 이름.
  //    종전엔 작업 보고 창·가이드 해치·사진 보고가 이름을 안 남겨 보관 446건 중 14건에만 이름이 있었다.
  const by = String((report && report.by) || getMeToday() || '').trim();
  await _ackOrQueue(set(r, {
    ...report,
    ...(by ? { by } : {}),
    ts,
    created_at: new Date(ts).toISOString(),
  }), '작업 보고');
  _logReport(voyageKey, report);
  return ts;
}

//  ★ 5.13 — **미르가 받은 작업보고를 앱에 적는다**(검수사 2026-11-18 «저는 작업보고 내용은 미르에게 전달하는 방식으로 하겠습니다. 그러니 관리자가 전달하는 내용은 미르가 앱에 정확히 적용시켜야 할것입니다»).
//    계획은 mirWorkReport.planMirWorkReport(순수) — 여기는 읽기(진행 중 표시·명단)와 쓰기만 한다. 쓰는 모양은 작업 보고 창과 같다(activeWork 한 칸 + reports 한 건).
//    전달 기록이다 — 보고 이름(by)은 그 호기 검수원(조 등록 → 로그인 작업자 → «검수원N»), 전한 사람은 relayBy 로 남는다. 그래서 관리자도 적는다(조회만은 막는다).
//    못 읽으면 아무것도 쓰지 않고 던진다(조용한 실패 금지). 되돌리기(«취소»)용으로 바꾸기 전 값을 돌려준다.
//    5.68: wr 를 주면 그 보고에 맞게 읽는다 — 호기 이동·배 전체 멈춤은 진행 중 표시를 안 바꾸므로 시각도 이름도 없는 말은 접속 명단만(호기 이동) 읽고, 붙은 말은 앞서 적은 보고(reports)까지 새로 읽는다.
export async function fbPeekMirWorkCtx(voyageKey, wr = null) {
  if (!voyageKey) throw new Error('어느 배인지 몰라 적지 못했습니다.');
  const light = !!wr && (wr.kind === 'move' || wr.kind === 'stop'), said = !!wr && !!(wr.at || wr.name || wr.unknown || wr.redo || wr.all || wr.self || wr.kind === 'many' || (light && !wr.equip && !wr.to && wr.move !== 'cancel' && wr.kind === 'move'));
  const reps = said ? await _withTimeout(get(ref(db, `voyages/${voyageKey}/reports`)), '앞서 적은 보고 읽기') : null;
  const reports = reps ? (reps.exists() ? (reps.val() || {}) : {}) : undefined;
  if (light) {
    if (!said) {   // 시각도 이름도 없는 철수·이동·복귀 — 그 호기 검수원 이름을 찾으려고 접속 명단만 읽는다. 못 읽어도 조 등록으로 적는다.
      if (wr.kind !== 'move' || wr.move === 'cancel') return { activeWork: {}, inspectors: {}, reports };
      try { const w0 = await _withTimeout(get(ref(db, 'inspectors')), '검수원 명단 읽기'); return { activeWork: {}, inspectors: w0.exists() ? (w0.val() || {}) : {}, reports }; } catch (e) { console.warn('[5.68] 접속 명단을 못 읽음 — 조 등록으로 이름을 찾는다', e); return { activeWork: {}, inspectors: {}, reports }; }
    }
    const who = await _withTimeout(get(ref(db, 'inspectors')), '검수원 명단 읽기');
    return { activeWork: {}, inspectors: who.exists() ? (who.val() || {}) : {}, reports };
  }
  const [aw, insp] = await Promise.all([
    _withTimeout(get(ref(db, `activeWork/${voyageKey}`)), '진행 중 작업 읽기'),
    _withTimeout(get(ref(db, 'inspectors')), '검수원 명단 읽기'),
  ]);
  return { activeWork: aw.exists() ? (aw.val() || {}) : {}, inspectors: insp.exists() ? (insp.val() || {}) : {}, reports };
}
export async function fbApplyMirWorkWrites(voyageKey, writes, activeWorkNow = {}, infoHatchDone = {}) {
  assertCanWork('미르 작업보고');
  if (!voyageKey || !Array.isArray(writes) || !writes.length) throw new Error('적을 보고가 없습니다.');
  if (writes.some((w) => w.report && w.report.via !== 'mir')) throw new Error('미르 전달 보고가 아닙니다.');
  //  감사 중1 — 진행 중 표시·보고·해치 표시를 **한 번에**(루트 update) 쓴다. 반쪽만 남지 않는다. 신호가 약하면 SDK 가 화면에 먼저 반영하고 연결되면 보낸다(_ackOrQueue — 작업 보고와 같은 규칙).
  const undo = { voyageKey, reports: [], aw: [], hatch: [], fixes: [], at: Date.now() };
  const patch = {};
  for (const w of writes) {
    if (w.fix) {
      //  5.68: 앞서 적은 보고의 시각을 바로잡는다 — 지금 서버에 있는 보고가 계획할 때 본 그 보고일 때만(그 사이 지워졌거나 고쳐졌으면 적지 않고 던진다). 문지기는 보고 고치기(4.46)와 같은 판정.
      const { key, next, me, was } = w.fix, path = `voyages/${voyageKey}/reports/${key}`;
      const cur = (await _withTimeout(get(ref(db, path)), '앞서 적은 보고 읽기')).val();
      const eds = cur && cur.edits ? (Array.isArray(cur.edits) ? cur.edits.length : Object.keys(cur.edits).length) : 0;
      if (!cur || eds !== (Number(was) || 0) || String(cur.ts) !== String(next.ts)) throw new Error('앞서 적은 보고가 그 사이 바뀌었습니다 — 다시 말해 주세요.');
      if (!canEditReport(cur, me)) throw new Error('그 보고는 보낸 사람만 고칠 수 있습니다.');
      patch[path] = next; undo.fixes.push({ key, prev: cur, wrote: next });
      continue;
    }
    if (w.aw) {
      const { equip, mode, val } = w.aw;
      const prev = ((activeWorkNow || {})[equip] || {})[mode];
      patch[`activeWork/${voyageKey}/${equip}/${mode}`] = val;
      undo.aw.push({ equip, mode, prev: prev === undefined ? null : prev, wrote: val === undefined ? null : val });
    } else if (w.report) {
      const ts = Math.max(Date.now(), _lastReportTs + 1); _lastReportTs = ts;
      patch[`voyages/${voyageKey}/reports/${ts}`] = { ...w.report, by: w.report.by || getMeToday() || '', ts, created_at: new Date(ts).toISOString() };   // 이름이 비면 이 기기의 오늘 이름(fbAddWorkReport 와 같게)
      undo.reports.push(ts);
    } else if (w.hatchDone) {
      for (const [c, act] of Object.entries(w.hatchDone)) { patch[`voyages/${voyageKey}/info/hatchDone/${c}`] = act; undo.hatch.push({ c, prev: (infoHatchDone || {})[c] ?? null, wrote: act }); }
    }
  }
  const _t0 = Date.now();
  await _ackOrQueue(update(ref(db), patch), '미르 작업보고');
  undo.queued = (_queuedAt['미르 작업보고'] || 0) >= _t0;
  //  5.68: 바로잡은 시각은 되읽어 맞는지 본다 — 다르면 «바로잡았어요» 라고 하지 않는다.
  if (!undo.queued) for (const f of undo.fixes) {
    const at = (await _withTimeout(get(ref(db, `voyages/${voyageKey}/reports/${f.key}/saidAt`)), '바로잡은 시각 되읽기')).val();
    if (Number(at) !== Number(f.wrote.saidAt)) { const e = new Error('바로잡은 시각을 되읽지 못했습니다 — 보고 목록을 확인해 주세요.'); e.unverified = true; throw e; }
  }
  for (const w of writes) if (!w.fix) _logReport(voyageKey, w.report);
  if (undo.fixes.length) logWork('보고 고침', { voyageKey, mode: '' });
  return undo;
}
//  «보고 취소» — 방금 이 기기에서 미르가 적은 것을 되돌린다. 보고는 지운 보고(reports_deleted)로 옮기고,
//    진행 중 표시·해치 표시는 **지금 값이 미르가 쓴 값 그대로일 때만** 바꾸기 전 값으로 되돌린다(감사 중2 — 그 사이 검수원이 바꾼 것을 덮지 않는다).
export async function fbUndoMirWorkWrites(undo, me) {
  assertCanWork('미르 보고 취소');
  if (!undo || !undo.voyageKey) throw new Error('취소할 미르 보고가 없습니다.');
  const vk = undo.voyageKey; let n = 0, back = 0; const kept = [];
  const same = sameRtdbVal;
  const patch = {};
  for (const ts of undo.reports || []) {
    const snap = await _withTimeout(get(ref(db, `voyages/${vk}/reports/${ts}`)), '보고 읽기');
    if (!snap.exists()) continue;
    patch[`voyages/${vk}/reports_deleted/${ts}`] = { ...snap.val(), _deletedAt: Date.now(), _deletedBy: String(me || ''), _deletedWhy: '미르 보고 취소' };
    patch[`voyages/${vk}/reports/${ts}`] = null;
    n++;
  }
  for (const f of undo.fixes || []) {   // 5.68: 바로잡은 보고는 바로잡기 전 값으로
    const cur = await _withTimeout(get(ref(db, `voyages/${vk}/reports/${f.key}`)), '보고 읽기');
    if (cur.exists() && same(cur.val(), f.wrote)) { patch[`voyages/${vk}/reports/${f.key}`] = f.prev; back++; }
  }
  for (const a of undo.aw || []) {
    const cur = await _withTimeout(get(ref(db, `activeWork/${vk}/${a.equip}/${a.mode}`)), '진행 중 작업 읽기');
    if (same(cur.exists() ? cur.val() : null, a.wrote)) patch[`activeWork/${vk}/${a.equip}/${a.mode}`] = a.prev;
    else kept.push(`${a.equip} ${a.mode === 'loading' ? '선적' : '양하'}`);
  }
  for (const h of undo.hatch || []) {
    const cur = await _withTimeout(get(ref(db, `voyages/${vk}/info/hatchDone/${h.c}`)), '해치 표시 읽기');
    if (same(cur.exists() ? cur.val() : null, h.wrote)) patch[`voyages/${vk}/info/hatchDone/${h.c}`] = h.prev;
  }
  if (Object.keys(patch).length) await _withTimeout(update(ref(db), patch), '미르 보고 취소');
  if (n) logWork('보고 지움', { voyageKey: vk, mode: '' });
  if (back) logWork('보고 고침', { voyageKey: vk, mode: '' });
  return { n, back, kept };
}

//  ★ 4.46 — **보고 고치기·지우기.** 검수사 2026-10-24 08:46 «잘못된 보고 수정기능은 보고자만 수정또는 삭제 할수 있게».
//    문지기는 여기(쓰는 자리)에도 있다 — 화면이 단추를 감추는 것은 보조다. 판정은 utils.canEditReport 한 벌.
//    next 는 화면이 utils.applyReportEdit 로 만든 고친 보고(orig·edits 포함, message 는 다시 쓴 것). 보고 시각(ts)은 그대로다.
function _assertReporter(cur, me, what) {
  //  넘겨받은 이름(me)만 믿지 않는다 — 이 화면 세션의 로그인 이름이 있으면 그것과 같아야 한다(독립 감사 하-2: me 에 r.by 를 넘기면 남의 보고도 지워졌다).
  const sess = activeChoiceName();
  if (canEditReport(cur, me) && (!sess || sess === String(me || '').trim())) {
    if (REPORT_PHOTO_TYPES.includes(cur && cur.type)) {
      const e = new Error('사진 보고(데미지·실오류)는 사진 기록과 묶여 있어 여기서 고치거나 지우지 않습니다.');
      e.photoLocked = true;
      throw e;
    }
    return;
  }
  const e = new Error(`${what} 은 그 보고를 보낸 사람만 할 수 있습니다.`);
  e.reporterOnly = true;
  throw e;
}
//  쓰기마다 시간 제한(12초) — 신호가 끊기면 단추가 눌린 채 아무 말도 없이 멈추던 것(독립 감사 중-3 · 규범 «타임아웃 없는 외부 호출 금지»).
const REPORT_EDIT_TIMEOUT_MS = 12000;
function _withTimeout(p, what) {
  let t;
  return Promise.race([
    p,
    new Promise((_, rej) => { t = setTimeout(() => { const e = new Error(`${what} — ${REPORT_EDIT_TIMEOUT_MS / 1000}초 안에 서버 확인을 못 받았습니다. 연결을 확인하고 목록을 다시 보십시오.`); e.timeout = true; rej(e); }, REPORT_EDIT_TIMEOUT_MS); }),
  ]).finally(() => clearTimeout(t));
}
//  ★ 4.48 — 선사 지시 «본선 잔류»(평택에서 안 내림) 쓰기 — `voyages/{항차}/keepOnboard/{컨}`. 문지기는 쓰는 자리(POD 확정과 같은 수석·검수사만).
//    검수사 2026-10-24 13:09 «이렇게 만든다»(컨 상세 단추 · 수집기 메일) · «차후에 플래너가 확정하면 그떄 같이 바뀌게» — 확정은 선사 시프팅 목록·EDI 가 하고, 이 쓰기는 예보만 만든다.
//    리스트·EDI 노드는 건드리지 않는다(되돌릴 근거) — 풀면 그 노드만 지운다. 쓰고 되읽어 맞는지 본다(조용히 넘기지 않는다).
export async function fbSetKeepOnboard(voyageKey, cn, opts = {}, by) {
  assertCanWork('선사 지시 본선 잔류');
  assertChief('선사 지시 본선 잔류', by);
  const c = String(cn || '').trim().toUpperCase();
  const p = String((opts && opts.pod) || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!voyageKey || !/^[A-Z]{4}\d{7}$/.test(c)) throw new Error(`컨번호가 이상합니다(${cn || '빈칸'}) — 저장하지 않았습니다.`);
  if (!/^[A-Z0-9]{3,6}$/.test(p) || isPyeongtaekPort(p)) throw new Error('양하항을 평택이 아닌 항구 코드로 적어 주세요(예 CNDAI) — 저장하지 않았습니다.');
  const path = `voyages/${voyageKey}/keepOnboard/${c}`;
  const curPod = (await _withTimeout(get(ref(db, `voyages/${voyageKey}/discharge/records/${c}/pod`)), '원래 POD 읽기')).val();
  const val = { cn: c, pod: p, src: 'manual', by: String(by || '').trim(), at: Date.now(),
    mailAt: String((opts && opts.mailAt) || '').trim().slice(0, 40), note: String((opts && opts.note) || '').trim().slice(0, 300), pod_orig: curPod == null ? '' : String(curPod) };
  await _withTimeout(set(ref(db, path), val), '본선 잔류 저장');
  const back = (await _withTimeout(get(ref(db, path)), '본선 잔류 되읽기')).val();
  if (!back || back.pod !== p) { const e = new Error('저장했는데 되읽은 값이 다릅니다 — 다시 눌러 주십시오.'); e.unverified = true; throw e; }
  logWork('본선 잔류 표시', { voyageKey, mode: 'discharge', cn: c });
  return val;
}
//  컨 상세가 열 때 그 컨의 지시를 읽는다(어느 화면에서 열어도 같은 값 — 베이뷰 칸처럼 행에 표식이 없는 입구도). 읽기 실패는 던진다(부르는 쪽이 알린다).
export async function fbGetKeepOnboard(voyageKey, cn) {
  const c = String(cn || '').trim().toUpperCase();
  if (!voyageKey || !/^[A-Z]{4}\d{7}$/.test(c)) return null;
  return (await _withTimeout(get(ref(db, `voyages/${voyageKey}/keepOnboard/${c}`)), '본선 잔류 읽기')).val() || null;
}
export async function fbClearKeepOnboard(voyageKey, cn, by) {
  assertCanWork('선사 지시 본선 잔류 풀기');
  assertChief('선사 지시 본선 잔류 풀기', by);
  const c = String(cn || '').trim().toUpperCase();
  if (!voyageKey || !/^[A-Z]{4}\d{7}$/.test(c)) throw new Error(`컨번호가 이상합니다(${cn || '빈칸'}).`);
  const path = `voyages/${voyageKey}/keepOnboard/${c}`;
  //  지우지 않고 «풀림» 으로 남긴다 — 수집기(메일)가 같은 지시를 다음 사이클에 다시 넣지 않게(수집기는 줄이 있으면 건드리지 않는다).
  await _withTimeout(update(ref(db, path), { cn: c, cleared: true, clearedBy: String(by || '').trim(), clearedAt: Date.now() }), '본선 잔류 풀기');
  const back = (await _withTimeout(get(ref(db, path)), '본선 잔류 풀기 되읽기')).val();
  if (!back || !back.cleared) { const e = new Error('풀었는데 되읽은 값이 다릅니다 — 다시 눌러 주십시오.'); e.unverified = true; throw e; }
  logWork('본선 잔류 풀기', { voyageKey, mode: 'discharge', cn: c });
}
//  ★ 4.82 — 검수사 수동 시프팅 표기 쓰기 — `voyages/{항차}/shiftManual/{컨}` = { cn, from:'0100782', to:'0020104', by, at, note? }.
//    검수사 2026-11-09 «OBWH 리스트에 없는 컨 10-07-82는 시프팅 대상임» · «시프팅 표기 바랍니다». 문지기는 쓰는 자리(수석·검수사만 · 조회만 차단).
//    하위 경로 한 건만 쓴다(리스트·EDI 노드는 건드리지 않는다). 쓰고 되읽어 맞는지 본다 — RTDB 규칙이 이 경로를 막았으면 되읽기가 실패해 던진다(조용히 넘기지 않는다).
export async function fbSetShiftManual(voyageKey, cn, opts = {}, by) {
  assertCanWork('수동 시프팅 표기');
  assertChief('수동 시프팅 표기', by);
  const c = String(cn || '').trim().toUpperCase();
  const from = String((opts && opts.from) || '').trim(), to = String((opts && opts.to) || '').trim();
  if (!voyageKey || !/^[A-Z]{4}\d{7}$/.test(c)) throw new Error(`컨번호가 이상합니다(${cn || '빈칸'}) — 저장하지 않았습니다.`);
  if (!/^\d{7}$/.test(from)) throw new Error('지금 자리(양하 EDI 자리)를 읽지 못했습니다 — 저장하지 않았습니다.');
  if (!/^\d{7}$/.test(to)) throw new Error('옮겨 갈 자리(베이·열·단)를 숫자로 모두 적어 주세요 — 저장하지 않았습니다.');
  if (from === to) throw new Error('지금 자리와 옮겨 갈 자리가 같습니다 — 저장하지 않았습니다.');
  const path = `voyages/${voyageKey}/shiftManual/${c}`;
  const val = { cn: c, from, to, by: String(by || '').trim(), at: Date.now() };
  const note = String((opts && opts.note) || '').trim().slice(0, 300);
  if (note) val.note = note;
  await _withTimeout(set(ref(db, path), val), '수동 시프팅 저장');
  const back = (await _withTimeout(get(ref(db, path)), '수동 시프팅 되읽기')).val();
  if (!back || back.to !== to || back.from !== from || back.cleared) { const e = new Error('저장했는데 되읽은 값이 다릅니다 — 다시 눌러 주십시오.'); e.unverified = true; throw e; }
  logWork('시프팅 표시', { voyageKey, mode: '', cn: c });
  return val;
}
export async function fbGetShiftManual(voyageKey, cn) {
  const c = String(cn || '').trim().toUpperCase();
  if (!voyageKey || !/^[A-Z]{4}\d{7}$/.test(c)) return null;
  return (await _withTimeout(get(ref(db, `voyages/${voyageKey}/shiftManual/${c}`)), '수동 시프팅 읽기')).val() || null;
}
export async function fbClearShiftManual(voyageKey, cn, by) {
  assertCanWork('수동 시프팅 표기 풀기');
  assertChief('수동 시프팅 표기 풀기', by);
  const c = String(cn || '').trim().toUpperCase();
  if (!voyageKey || !/^[A-Z]{4}\d{7}$/.test(c)) throw new Error(`컨번호가 이상합니다(${cn || '빈칸'}).`);
  const path = `voyages/${voyageKey}/shiftManual/${c}`;
  await _withTimeout(update(ref(db, path), { cleared: true, clearedBy: String(by || '').trim(), clearedAt: Date.now() }), '수동 시프팅 풀기');
  const back = (await _withTimeout(get(ref(db, path)), '수동 시프팅 풀기 되읽기')).val();
  if (!back || !back.cleared) { const e = new Error('풀었는데 되읽은 값이 다릅니다 — 다시 눌러 주십시오.'); e.unverified = true; throw e; }
  logWork('시프팅 표시 풀기', { voyageKey, mode: '', cn: c });
}
export async function fbEditWorkReport(voyageKey, ts, next, me) {
  assertCanWork('보고 고치기');
  const path = `voyages/${voyageKey}/reports/${ts}`;
  const snap = await _withTimeout(get(ref(db, path)), '보고 읽기');
  if (!snap.exists()) throw new Error('고칠 보고가 없습니다 — 이미 지워졌거나 보관된 항차입니다.');
  const cur = snap.val();
  _assertReporter(cur, me, '보고 고치기');
  if (!next || String(next.ts) !== String(cur.ts) || next.by !== cur.by) throw new Error('보고 시각·보낸 사람은 고칠 수 없습니다.');
  await _withTimeout(set(ref(db, path), next), '보고 고치기 저장');
  let n = -1;
  try {
    const back = await _withTimeout(get(ref(db, `${path}/edits`)), '고친 기록 되읽기');
    n = back.exists() ? (Array.isArray(back.val()) ? back.val().length : Object.keys(back.val() || {}).length) : 0;
  } catch (e) {
    const x = new Error(`고친 값은 저장됐을 수 있지만 되읽기를 못 했습니다 — 목록을 다시 보십시오. (${e && e.message ? e.message : e})`);
    x.unverified = true;
    throw x;
  }
  if (n !== (Array.isArray(next.edits) ? next.edits.length : 0)) { const x = new Error('고친 기록을 되읽지 못했습니다 — 목록을 다시 보십시오.'); x.unverified = true; throw x; }
  logWork('보고 고침', { voyageKey, mode: '' });
  return next;
}
//  지운 보고는 흔적 없이 사라지지 않는다 — `voyages/{항차}/reports_deleted/{ts}` 에 «누가·언제» 와 함께 옮기고, 되읽기가 확인될 때만 원래 자리를 지운다.
export async function fbDeleteMyWorkReport(voyageKey, ts, me) {
  assertCanWork('보고 지우기');
  const path = `voyages/${voyageKey}/reports/${ts}`;
  const snap = await _withTimeout(get(ref(db, path)), '보고 읽기');
  if (!snap.exists()) throw new Error('지울 보고가 없습니다 — 이미 지워졌거나 보관된 항차입니다.');
  const cur = snap.val();
  _assertReporter(cur, me, '보고 지우기');
  const dpath = `voyages/${voyageKey}/reports_deleted/${ts}`;
  await _withTimeout(set(ref(db, dpath), { ...cur, _deletedAt: Date.now(), _deletedBy: String(me || '') }), '지운 보고 옮기기');
  const back = await _withTimeout(get(ref(db, `${dpath}/_deletedAt`)), '지운 보고 되읽기');
  if (!back.exists()) throw new Error('지운 보고를 옮겨 두지 못해 지우지 않았습니다 — 연결을 확인하고 다시 해 주세요.');
  try { await _withTimeout(remove(ref(db, path)), '원래 자리 지우기'); }
  catch (e) { const x = new Error(`지운 보고로 옮겼지만 원래 자리를 못 지웠습니다 — [지우기]를 다시 누르십시오. (${e && e.message ? e.message : e})`); x.partial = true; throw x; }
  logWork('보고 지움', { voyageKey, mode: '' });
  return cur;
}
//  진행 중인 작업 줄 한 칸(activeWork/{항차}/{호기}/{작업})을 남은 보고가 말하는 상태(utils.activeWorkStateFromReports)에 맞춘다.
//    desired — null(완료·보고 없음 → 줄을 지운다) · {status:'running'} · {status:'paused', pauseReason, at}. base — 줄을 새로 만들 때의 값(mode·vsl·voy·startedAt).
//    ⚠ 줄이 없을 때는 allowCreate 일 때만 새로 만든다 — 옛 칸의 줄을 옮길 때와 완료 보고를 지우거나 옮길 때뿐이다(독립 감사 중-1: 보관 85칸 중 41칸이 완료 없이 끝나
//      그 칸의 옛 보고를 고치면 없던 «진행 중» 줄이 생겨 다음 해치·콘박스 보고의 작업·항차를 흔들었다). 돌려주는 had — 고치기 전에 줄이 있었나.
export async function fbSyncActiveWorkSlot(voyageKey, equip, mode, desired, base = {}, { allowCreate = false } = {}) {
  assertCanWork('진행 중 작업 맞추기');
  if (!voyageKey || !equip || !mode) return { had: false };
  const r = ref(db, `activeWork/${voyageKey}/${equip}/${mode}`);
  const snap = await _withTimeout(get(r), '진행 중 작업 읽기');
  const cur = snap.exists() ? snap.val() : null;
  if (!desired) { if (cur) await _withTimeout(set(r, null), '진행 중 작업 맞추기'); return { had: !!cur }; }
  if (!cur && !allowCreate) return { had: false };
  const row = { ...(cur || { ...base, mode }), mode };
  if (desired.status === 'paused') { row.status = 'paused'; row.pausedAt = desired.at || Date.now(); row.pauseReason = desired.pauseReason || ''; }
  else { row.status = 'running'; row.pauseReason = null; }
  await _withTimeout(set(r, row), '진행 중 작업 맞추기');
  return { had: !!cur };
}

export function fbSubscribeWorkReports(voyageKey, callback) {
  const r = ref(db, `voyages/${voyageKey}/reports`);
  const unsub = onValue(r, (snap) => callback(snap.val() || {}));
  return unsub;
}

// 모든 항차 보고 (수석 대시보드용 - 최근 N건)
export function fbSubscribeAllReports(callback, limit = 100) {
  const r = ref(db, 'voyages');
  const unsub = onValue(r, (snap) => {
    const all = [];
    const voyages = snap.val() || {};
    Object.entries(voyages).forEach(([vk, v]) => {
      const reports = v?.reports || {};
      Object.entries(reports).forEach(([ts, rep]) => {
        all.push({ ...rep, voyageKey: vk, vsl: v?.info?.vsl, voy: v?.info?.voy_l || v?.info?.voy });
      });
    });
    all.sort((a, b) => (b.ts || 0) - (a.ts || 0));
    callback(all.slice(0, limit));
  });
  return unsub;
}

// ── TallyOne 3.61 (구조 판 B, 검수사 2026-09-25 «B로 진행해주세요») — 사진은 항차 노드 밖 `photos/{항차}/{ts}` 에 둔다 ──
//   왜 — 홈이 통째로 구독하는 `voyages` 5.37 MB 의 50% 가 사진(base64)이었다(실측 7장 2.69 MB). Storage 는 결제 계정이 닫혀
//   (402 «billing account … disabled in state closed») 올리기·내려받기 모두 안 되므로(기존 STOWAGE PDF 도 안 열림) RTDB 안에서 자리만 옮긴다.
//   본체 `photos/{항차}/{ts}` = 종전 항목 그대로(ts·cn·type·data·detailPhoto·…). 항차 노드에는 **색인** `voyages/{항차}/photoIndex/{ts}` = 본체에서
//   data·detailPhoto 를 뺀 메타만(~200 B) — 미르·마감텔리 DAMAGE·카드 목록은 메타로 움직이고, 사진 자체는 그 항차를 열었을 때 `photos/{항차}` 를 따로 받는다.
//   옛 항목(voyages·archive 의 photos)은 이관(3.61 뒤 클로드 스크립트)까지 그대로 읽힌다 — 읽기는 늘 «새 자리 → 옛 자리» 순.
export const PHOTO_ROOT = 'photos';
export function photoMetaOf(item) {
  if (!item || typeof item !== 'object') return null;
  const { data, detailPhoto, ...meta } = item;
  return { ...meta, hasData: !!data, hasDetail: !!detailPhoto };
}
async function _writePhoto(voyageKey, ts, item, extra = null) {   // 5.67: extra — 사진과 **같은 한 번**에 적을 다른 칸(전부 아니면 전무)
  //  감사 M-2(3.61): 본체·색인을 **한 번의 다중 경로 update** 로 — RTDB 는 전부 아니면 전무. 본체만 남고 색인이 빠지면
  //  재시도가 새 ts 로 사진을 두 번 넣고, 색인만 남으면 «사진을 찾지 못했습니다» 가 된다.
  await update(ref(db), {
    [`${PHOTO_ROOT}/${voyageKey}/${ts}`]: item,
    [`voyages/${voyageKey}/photoIndex/${ts}`]: photoMetaOf(item),
    ...(extra || {}),
  });
}
// 그 항차 사진 본체 구독(항차를 연 폰만) — 옛 자리(voyages/{키}/photos)는 호출부가 `voyage.photos` 로 이미 갖고 있으므로 합친다.
export function fbSubscribeVoyagePhotos(voyageKey, cb) {
  if (!voyageKey) return () => {};
  const r = ref(db, `${PHOTO_ROOT}/${voyageKey}`);
  return onValue(r, (snap) => { try { cb(snap.exists() ? (snap.val() || {}) : {}); } catch (e) { console.warn('[photos] 구독 콜백 실패:', e); } },
    (err) => console.warn('[photos] 구독 실패:', err));
}
// 사진 본체·색인 지우기(항차 삭제·보고 전체 삭제·규격 사진 취소가 부른다). 실패는 로그만 — 본문 흐름을 막지 않는다.
async function _deletePhotos(voyageKey, ts) {
  try {
    if (ts) { await set(ref(db, `${PHOTO_ROOT}/${voyageKey}/${ts}`), null); await set(ref(db, `voyages/${voyageKey}/photoIndex/${ts}`), null); }
    else { await set(ref(db, `${PHOTO_ROOT}/${voyageKey}`), null); await set(ref(db, `voyages/${voyageKey}/photoIndex`), null); }
  } catch (e) { console.warn('[photos] 삭제 실패:', e); }
}

// 사진 데이터 저장 (Firebase Realtime DB - base64, 작은 사진만)
//   대용량은 별도 Storage 권장이지만 일단 RTDB로
export async function fbAddPhotoReport(voyageKey, photoData, meta) {
  assertCanWork('사진 보고');   // 사진만 넣는 일은 관리자도 호기 등록 없이 된다
  const ts = Date.now();
  await _writePhoto(voyageKey, ts, {   // 3.61: photos/{항차}/{ts} + voyages/{항차}/photoIndex/{ts}
    ts,
    data: photoData,  // base64 string
    ...meta,
  });
  // TallyOne 2.03: 데미지는 경량 색인에도 기록 — «SPSU2041959 데미지 있었어?»·«8월 17일 데미지» 를
  //   보관된 옛 항차까지 사진 없이 훑을 수 있게(사진은 [사진 보기] 때 그 건만 불러온다).
  if (meta && meta.type === 'damage' && meta.cn) {
    try { await _writeDamageIndex(voyageKey, ts, meta); } catch (e) { console.warn('[damageIndex] 기록 실패(사진 저장은 됨):', e); }
  }
  return ts;
}

// ── TallyOne 2.03: 데미지 색인 damageIndex/{CN}/{ts} — 메타만(사진 제외), 조회는 전체 1회 로드 ──
async function _writeDamageIndex(voyageKey, ts, meta) {
  const C = String(meta.cn || '').toUpperCase().replace(/\s/g, '');
  if (!C) return;
  await set(ref(db, `damageIndex/${C}/${ts}`), {
    ts, cn: C, voyageKey,
    damageTypes: meta.damageTypes || null, damageParts: meta.damageParts || null,
    points: meta.points || null, dims: meta.dims || null,
    note: meta.note || '', by: meta.by || meta.equip || '',
  });
}
export async function fbGetDamageIndex() {
  const snap = await _withTimeout(get(ref(db, 'damageIndex')), '데미지 색인 읽기');   // 답이 안 오면 «못 읽음» — 다시 열면 다시 읽는다
  return snap.exists() ? (snap.val() || {}) : {};
}
// 사진 단건 — 현행 voyages 먼저, 없으면 보관(archive) 폴백 (수석 완료 저장은 항차를 archive 로 옮긴다)
export async function fbGetDamagePhoto(voyageKey, ts) {
  let snap = await get(ref(db, `${PHOTO_ROOT}/${voyageKey}/${ts}`));   // 3.61: 새 자리 먼저
  if (!snap.exists()) snap = await get(ref(db, `voyages/${voyageKey}/photos/${ts}`));
  if (!snap.exists()) snap = await get(ref(db, `archive/${voyageKey}/photos/${ts}`));
  return snap.exists() ? snap.val() : null;
}

// ── TallyOne 2.03: 데미지 예약 — 자료 도착 전 컨번호로 미리 등록 (검수사 확정 «아무 자료도 도착하지
//    않았습니다. 예약기능이 있어야 할것 같습니다» — 카톡으로 받은 명일 양하 컨 데미지 사진 사건) ──
//    저장: pendingDamage/{CN}/{ts} — photos 항목과 같은 필드(type:'damage', data, detailPhoto,
//    damageTypes/Parts, points, dims, note). 자료가 도착해 그 컨이 어느 항차에 나타나면
//    fbPromotePendingDamage 가 voyages/{key}/photos 로 복사(승격)하고 status 를 promoted 로 남긴다.
//    승격되면 기존 경로(CARGO DAMAGE REPORT buildDamage · 조회 사진)가 그대로 동작한다.
export async function fbAddPendingDamage(cn, entry) {
  assertNotExec('데미지 예약');   // 5.54
  const C = String(cn || '').toUpperCase().replace(/\s/g, '');
  const ts = Date.now();
  await set(ref(db, `pendingDamage/${C}/${ts}`), { ts, cn: C, status: 'waiting', type: 'damage', ...entry });
  logWork('데미지 예약', { voyageKey: '', cn: C });
  return ts;
}
export async function fbGetPendingDamage() {
  const snap = await get(ref(db, 'pendingDamage'));
  return snap.exists() ? (snap.val() || {}) : {};
}
export async function fbDeletePendingDamage(cn, ts) {
  const C = String(cn || '').toUpperCase().replace(/\s/g, '');
  await set(ref(db, `pendingDamage/${C}/${ts}`), null);
  logWork('데미지 예약 지움', { voyageKey: '', cn: C });
}
//  ⚠ 3.51: 여기에는 문지기를 두지 않는다 — 사람이 누르는 것이 아니라 **항차를 열면 도는 자동 반영**이다(VoyagePage 예약 데미지 승격).
//    막으면 조회만이 배를 보기만 해도 던지고, 그 마운트 동안 재시도도 없어 예약이 영영 안 붙는다(감사 실측).
export async function fbPromotePendingDamage(voyageKey, cn, entries) {
  const C = String(cn || '').toUpperCase().replace(/\s/g, '');
  for (const e of entries || []) {
    if (!e || e.status !== 'waiting') continue;   // 멱등 — 승격된 건 다시 안 옮긴다
    const { status, ...body } = e;
    await _writePhoto(voyageKey, e.ts, { ...body, mode: 'unknown', promotedFrom: 'pendingDamage' });   // 3.61
    try { await _writeDamageIndex(voyageKey, e.ts, body); } catch (er) { console.warn('[damageIndex] 승격 색인 실패:', er); }
    await set(ref(db, `pendingDamage/${C}/${e.ts}/status`), 'promoted');
    await set(ref(db, `pendingDamage/${C}/${e.ts}/promotedTo`), voyageKey);
  }
}

// M4.9: ISO403 사진 저장 (컨테이너별 1장)
//   - photos 노드에 사진 저장 (기존과 동일)
//   - 컨테이너 records/ediContainers에 iso403_photo_ts, iso403_photo_url 마킹
//   - 동일 컨번호 재촬영 가능 (덮어쓰기, 이력은 photos에 누적)
export async function fbSaveISO403Photo(voyageKey, mode, cn, photoData, by) {
  assertCanWork('규격 사진');
  const ts = Date.now();
  // 1) 사진 본체 저장
  await _writePhoto(voyageKey, ts, {   // 3.61
    ts,
    data: photoData,  // base64 string
    type: 'iso403',
    cn,
    by: by || '',
    voyageKey,
    mode,
  });
  // 2) records 마킹 (이력 보관)
  const recRef = ref(db, `voyages/${voyageKey}/${mode}/records/${cn}`);
  const recSnap = await get(recRef);
  const cur = recSnap.val() || {};
  const photoHistory = Array.isArray(cur.iso403_photo_history) ? [...cur.iso403_photo_history] : [];
  photoHistory.push({ ts, by: by || '' });
  await update(recRef, {
    iso403_photo_ts: ts,
    iso403_photo_by: by || '',
    iso403_photo_history: photoHistory,
  });
  // 3) ediContainers 마킹 (화면 즉시 반영)
  const ediRef = ref(db, `voyages/${voyageKey}/${mode}/ediContainers/${cn}`);
  const ediSnap = await get(ediRef);
  if (ediSnap.exists()) {
    await update(ediRef, {
      iso403_photo_ts: ts,
      iso403_photo_by: by || '',
    });
  }
  logWork('규격 사진', { voyageKey, mode, cn });
  return ts;
}

// M4.9: ISO403 사진 삭제 (실수 등록 시 취소용)
export async function fbDeleteISO403Photo(voyageKey, mode, cn, photoTs) {
  assertCanWork('규격 사진 삭제');
  // 사진 본체 삭제
  if (photoTs) {
    await set(ref(db, `voyages/${voyageKey}/photos/${photoTs}`), null);
    await _deletePhotos(voyageKey, photoTs);   // 3.61: 새 자리도
  }
  // records 마킹 해제 — null 사용 시 RTDB가 필드 삭제
  const recRef = ref(db, `voyages/${voyageKey}/${mode}/records/${cn}`);
  await update(recRef, {
    iso403_photo_ts: null,
    iso403_photo_by: null,
  });
  const ediRef = ref(db, `voyages/${voyageKey}/${mode}/ediContainers/${cn}`);
  const ediSnap = await get(ediRef);
  if (ediSnap.exists()) {
    await update(ediRef, {
      iso403_photo_ts: null,
      iso403_photo_by: null,
    });
  }
  logWork('규격 사진 지움', { voyageKey, mode, cn });
}

//  ★ 5.67 — BB 화물(엠티 FR 위에 벌크) 등록 · 되돌리기 · FR 사진. 저장 자리와 읽는 법은 src/bbCargo.js 머리말.
//    실패 갈래 — ① 거절·오류: 던진다(창이 그대로 남고 까닭을 보인다) ② 8초 응답 없음: _ackOrQueue 가 «신호가 약해요» 를 알리고 놓는다(화면은 반영 · 연결되면 저장)
//      ③ 두 기기가 겹침: 이미 등록된 컨의 기록자·시각은 덮지 않는다(사진만 더한다) ④ 이미 되돌린 것을 또 되돌림: 쓰지 않고 말한다 ⑤ 여러 대·사진은 한 번의 update 라 반쪽이 없다.
const _frCns = (cns) => [...new Set((Array.isArray(cns) ? cns : [cns]).map((x) => String(x || '').trim().toUpperCase()).filter((x) => /^[A-Z]{4}\d{7}$/.test(x)))];
const _frPhotoItem = (voyageKey, mode, ts, cns, data, by, kind, slot) => ({ ts, data, type: kind === 'bb' ? 'bb' : 'fr', cn: cns[0], cns, by: by || '', voyageKey, mode, ...(slot ? { slot } : {}) });
const _frPhotoMarks = (base, ts, cns, by, kind) => Object.fromEntries(cns.map((cn) => [`${base}/frPhoto/${cn}`, { ts, at: ts, by: by || '', kind: kind === 'bb' ? 'bb' : 'fr' }]));
//  칸 자리(frShots) — 새 사진은 slot(없으면 칸 안 정함 x{ts}). 덮이기 전의 frPhoto 한 장이 어느 칸에도 없으면 x{ts} 로 옮겨 둔다(옛 사진이 화면에서 안 사라지게).
//    marks·shots = 지금 frPhoto·frShots(못 읽었으면 undefined — 옮기기만 건너뛴다). regOf(cn) = 그 컨 BB 등록의 at.
function _frShotPatch(base, ts, cns, by, kind, slot, marks, shots, regOf) {
  const out = {}, bb = kind === 'bb';
  const reg = (cn) => (bb && regOf(cn) ? { reg: regOf(cn) } : {});
  for (const cn of cns) {
    const old = marks && marks[cn];
    if (old && old.ts && shots !== undefined && !Object.values((shots && shots[cn]) || {}).some((x) => x && x.ts === old.ts)) {
      out[`${base}/frShots/${cn}/x${old.ts}`] = { ...old, ...(old.kind === 'bb' && regOf(cn) ? { reg: regOf(cn) } : {}) };
    }
    out[`${base}/frShots/${cn}/${slot || `x${ts}`}`] = { ts, at: ts, by: by || '', kind: bb ? 'bb' : 'fr', ...reg(cn) };
  }
  return out;
}
let _frLastTs = 0;   // 앨범에서 석 장을 잇따라 넣어도 photos/{ts} 가 겹치지 않게
const _frTs = () => (_frLastTs = Math.max(Date.now(), _frLastTs + 1));
export async function fbSetBbFull(voyageKey, cns, by, photoData = '') {
  assertCanRecordWork('BB 화물 등록');
  const mode = 'loading', list = _frCns(cns);
  if (!voyageKey || !list.length) throw new Error('등록할 FR 번호가 없습니다');
  if (!String(by || '').trim()) throw new Error('검수원을 먼저 선택하세요');
  const base = `voyages/${voyageKey}/${mode}`, now = _frTs();
  const cur = (await _peekRead(ref(db, `${base}/bbFull`))) || {};   // 못 읽으면 모르는 채 적는다(막지 않는다)
  const already = list.filter((cn) => cur[cn] && cur[cn].on === true), todo = list.filter((cn) => !already.includes(cn));
  if (already.length) _writeNotice(`${already.map((cn) => `${cn} 는 이미 BB 화물로 등록돼 있어요${cur[cn].by ? `(${cur[cn].by} ${_hhmm(cur[cn].at)})` : ''}`).join(' · ')}`);
  if (!todo.length && !photoData) return { ok: false, already: true, done: [] };
  const group = _frCns([...list, ...already.flatMap((cn) => bbCnsOf(cur[cn])).filter((cn) => cur[cn] && cur[cn].on === true)]);   // 먼저 등록된 짝도 같은 묶음
  const patch = {};
  if (todo.length) for (const cn of group) patch[`${base}/bbFull/${cn}/cns`] = group;
  for (const cn of todo) {
    patch[`${base}/bbFull/${cn}/on`] = true;
    patch[`${base}/bbFull/${cn}/at`] = now;
    patch[`${base}/bbFull/${cn}/by`] = by;
    patch[`${base}/bbFull/${cn}/hist/${now}`] = { act: 'on', at: now, by, ...(photoData ? { photoTs: now } : {}) };
  }
  if (photoData) {
    const [marks, shots] = await Promise.all([_peekRead(ref(db, `${base}/frPhoto`)), _peekRead(ref(db, `${base}/frShots`))]);
    const regOf = (cn) => (todo.includes(cn) ? now : cur[cn] && cur[cn].at);
    await _ackOrQueue(_writePhoto(voyageKey, now, _frPhotoItem(voyageKey, mode, now, group, photoData, by, 'bb'), { ...patch, ..._frPhotoMarks(base, now, group, by, 'bb'), ..._frShotPatch(base, now, group, by, 'bb', '', marks, shots, regOf) }), 'BB 화물 등록');
  }
  else await _ackOrQueue(update(ref(db), patch), 'BB 화물 등록');
  return { ok: true, done: todo, already: already.length > 0, photoTs: photoData ? now : 0 };
}
//  되돌리기 — 같은 화물로 묶인 FR 을 함께 엠티로. 벌크 사진 표식은 걷는다(다시 등록하면 사진이 다시 필요하다) · 사진 본체와 누가 언제 했는지는 남긴다.
//    fallbackCns — 화면이 보여 준 묶음(기록을 못 읽었을 때만 쓴다).
export async function fbClearBbFull(voyageKey, cn0, by, fallbackCns = []) {
  assertCanRecordWork('BB 화물 등록 되돌리기');
  const [cn] = _frCns(cn0);
  if (!voyageKey || !cn) throw new Error('되돌릴 FR 번호가 없습니다');
  if (!String(by || '').trim()) throw new Error('검수원을 먼저 선택하세요');
  const base = `voyages/${voyageKey}/loading`, now = Date.now();
  const [cur, ph, sh] = await Promise.all([_peekRead(ref(db, `${base}/bbFull`)), _peekRead(ref(db, `${base}/frPhoto`)), _peekRead(ref(db, `${base}/frShots`))]);
  let list;
  if (cur === undefined) list = _frCns([cn, ...fallbackCns]);
  else {
    const M = cur || {};
    //  컨번호가 바뀐 컨은 옛 번호 칸에 기록이 있다 — 화면이 준 묶음까지 보고 켜져 있는 칸만 끈다.
    const own = !!(M[cn] && M[cn].on === true);
    const hit = _frCns([cn, ...bbCnsOf(M[cn]), ...(own ? [] : fallbackCns)]).filter((x) => M[x] && M[x].on === true && (x === cn || bbCnsOf(M[x]).includes(cn) || !M[cn]));
    list = hit;
    if (!hit.length) { _writeNotice(`${cn} 는 이미 되돌려져 있어요`); return { ok: false, already: true, done: [] }; }
  }
  const patch = {};
  for (const x of list) {
    const p = ph && ph[x] && ph[x].kind === 'bb' ? ph[x] : null;
    patch[`${base}/bbFull/${x}/on`] = false;
    patch[`${base}/bbFull/${x}/off_at`] = now;
    patch[`${base}/bbFull/${x}/off_by`] = by;
    patch[`${base}/bbFull/${x}/hist/${now}`] = { act: 'off', at: now, by, ...(p && p.ts ? { photoTs: p.ts } : {}) };
    if (p) patch[`${base}/frPhoto/${x}`] = null;
    for (const [id, s] of Object.entries((sh && sh[x]) || {})) if (s && s.kind === 'bb') patch[`${base}/frShots/${x}/${id}`] = null;   // 벌크 사진 칸도 걷는다(사진 원본은 남는다)
  }
  await _ackOrQueue(update(ref(db), patch), 'BB 화물 등록 되돌리기');
  return { ok: true, done: list };
}
//  FR 사진 붙이기 — 확인 전이든 뒤든 언제나. cns 가 여럿이면(같은 화물의 FR) 사진 한 장을 함께 쓴다. slot = bbCargo.FR_SLOTS 의 열쇠.
export async function fbSaveFrPhoto(voyageKey, mode, cns, photoData, by, kind = 'fr', slot = '') {
  assertCanWork('FR 사진');
  const list = _frCns(cns);
  if (!voyageKey || !list.length || !photoData) throw new Error('사진 또는 컨 번호가 없습니다');
  const ts = _frTs(), base = `voyages/${voyageKey}/${mode}`, to = FR_SLOTS.some(([k]) => k === slot) ? slot : '';
  const [marks, shots, regs] = await Promise.all([_peekRead(ref(db, `${base}/frPhoto`)), _peekRead(ref(db, `${base}/frShots`)), kind === 'bb' ? _peekRead(ref(db, `${base}/bbFull`)) : null]);
  const extra = { ..._frPhotoMarks(base, ts, list, by, kind), ..._frShotPatch(base, ts, list, by, kind, to, marks, shots, (cn) => regs && regs[cn] && regs[cn].at) };
  await _ackOrQueue(_writePhoto(voyageKey, ts, _frPhotoItem(voyageKey, mode, ts, list, photoData, by, kind, to), extra), 'FR 사진');
  return ts;
}
//  칸 바꾸기 — moves = bbCargo.frArrange 가 만든 { 컨/열쇠: 값|null }. 사진 본체와 frPhoto 는 그대로 둔다.
export async function fbArrangeFrPhoto(voyageKey, mode, moves) {
  assertCanWork('FR 사진 칸 바꾸기');
  const patch = Object.fromEntries(Object.entries(moves || {}).map(([k, v]) => [`voyages/${voyageKey}/${mode}/frShots/${k}`, v]));
  if (!voyageKey || !Object.keys(patch).length) return false;
  await _ackOrQueue(update(ref(db), patch), 'FR 사진 칸 바꾸기');
  return true;
}

// M3.5.6-fix: 테스트 데이터 삭제 함수들 (수석검수만 사용)
// 단일 보고 삭제
export async function fbDeleteWorkReport(voyageKey, ts) {
  assertCanWork('보고 삭제');
  await set(ref(db, `voyages/${voyageKey}/reports/${ts}`), null);
  logWork('보고 지움', { voyageKey, mode: '' });
}

// V9.57(G14): fbDeletePhotoReport(단일 사진 삭제) 삭제 — 저장소 전체 grep 참조 0 확인.

// 한 항차의 모든 작업 보고 삭제
export async function fbClearAllReports(voyageKey) {
  assertCanWork('보고 전체 삭제');
  await set(ref(db, `voyages/${voyageKey}/reports`), null);
  await set(ref(db, `voyages/${voyageKey}/photos`), null);
  await _deletePhotos(voyageKey);   // 3.61
}

// 모든 항차의 작업 보고 일괄 삭제 (테스트 정리용)
export async function fbClearAllReportsAllVoyages() {
  assertCanWork('보고 전체 삭제');
  const snap = await get(ref(db, 'voyages'));
  const voyages = snap.val() || {};
  const ops = [];
  Object.keys(voyages).forEach(vk => {
    ops.push(set(ref(db, `voyages/${vk}/reports`), null));
    ops.push(set(ref(db, `voyages/${vk}/photos`), null));
    ops.push(_deletePhotos(vk));   // 3.61
  });
  await Promise.all(ops);
}

// 활성 작업 일괄 삭제 (테스트 정리용)
export async function fbClearAllActiveWork() {
  await set(ref(db, 'activeWork'), null);
}

// M5.21: PORT-MIS 데이터 구독 (Chrome 확장이 저장한 입출항 정보)
//   경로: port_mis_data/{호출부호} = { callsign, vesselName, port, eta, etd, ... }
//   사용: 항차 카드 상단에 입출항 시간 자동 표시 (호출부호로 매칭)
export function fbSubscribePortMis(callback) {
  const r = ref(db, 'port_mis_data');
  const unsub = onValue(r, (snap) => callback(snap.val() || {}));
  return unsub;
}

// ★ TallyOne 3.59: 세관 «적하목록 검수예정 목록» — inspect_checklist/{MRN}. 검수원이 X-RAY 탭에서 xls 를 올린다(수석 관여 없음, 검수사 확정).
//   같은 MRN 은 새 줄로 덮고, 새 파일에 없는 옛 MRN 은 지우지 않는다(지난 항차 서류 번호를 잃지 않게).
export function fbSubscribeInspectCheck(callback) {
  return onValue(ref(db, 'inspect_checklist'), (snap) => callback(snap.val() || {}));
}
export async function fbSaveInspectCheck(entries, by) {
  assertCanWork('검수예정 목록 올리기');   // 조회만은 보기만(3.51) — 수석 가드는 없다(검수원 일)
  const at = Date.now(); const up = {};
  for (const e of entries || []) {
    if (!e || !e.mrn || /[.#$\[\]\/]/.test(e.mrn)) continue;
    up[e.mrn] = { ...e, uploadedAt: at, uploadedBy: by || '' };
  }
  if (!Object.keys(up).length) throw new Error('저장할 줄이 없습니다');
  await update(ref(db, 'inspect_checklist'), up);
  logWork('검수예정 목록 올리기', { voyageKey: '' });
  return Object.keys(up).length;
}

// V9.33: 평택도선사회 도선 예보 구독 (수집기 pilot.py가 기록)
//   경로: pilot_forecast/{선박코드} = { code, vessel, callsign, rows[], nextDep, nextArr, updatedAt }
//   PORT-MIS(신고=예보 성격)와 별도 노드 — 도선 예보는 확정에 가까우므로 카드에 함께 표시한다.
export function fbSubscribePilotForecast(callback) {
  const r = ref(db, 'pilot_forecast');
  const unsub = onValue(r, (snap) => callback(snap.val() || {}));
  return unsub;
}

// TallyOne 1.5: 화면 데이터만 새로고침 — 페이지를 다시 불러오지 않고 실시간 구독만 재연결한다.
//   사유(사용자 확정 2026-08-04): 터미널 실시간 자료를 보려고 브라우저 새로고침을 하면
//   로그인(App.jsx의 inspector 메모리 상태)이 풀려 로그인 화면으로 돌아간다.
//   goOffline→goOnline은 열려 있는 onValue 구독을 전부 끊었다 다시 붙이므로 최신값이 즉시 재수신된다.
//   ⚠ 30분 무조작 자동 로그아웃(V9.13)은 건드리지 않는다 — 활동 로그의 검수원 신뢰도가 걸려 있다.
export async function fbReconnect() {
  goOffline(db);
  await new Promise((r) => setTimeout(r, 300));
  goOnline(db);
  // TallyOne 1.8-12: **끊고 다시 붙였으면 붙었는지 확인한다.**
  //   실측 2026-08-05 — 새로고침 버튼을 쓴 뒤 상단 오프라인 배너가 그대로 남았다.
  //   그런데 그 상태에서 누른 검수 완료는 서버에 정상 기록됐다. 즉 **실제로는 연결돼 있는데
  //   `.info/connected` 구독만 goOffline 때 끊긴 채 복구가 안 된 것**이다.
  //   거짓 배너는 그 자체로도 나쁘지만, 그걸 근거로 기능을 막으면(1.8-11) 훨씬 나쁘다.
  //   → 최대 5초까지 재연결을 지켜보고, 안 붙으면 한 번 더 goOnline 을 시도한다.
  //     그래도 안 되면 호출부가 알 수 있게 online:false 로 돌려준다(조용히 넘기지 않는다).
  let online = await fbIsOnline(5000);
  if (!online) {
    try { goOnline(db); } catch { /* 무시 */ }
    online = await fbIsOnline(5000);
  }
  //  5.58-05 — 잠긴 규칙에서 거절로 끊긴 구독(항차 목록 등)은 연결만 다시 이어서는 돌아오지 않는다 — 지금 다시 건다
  const resub = retryDeniedSubs();
  return { at: Date.now(), online, resub };
}

// 2.09: 항로표(lane_info) — 수집기가 PCTC 「코드조회 › 서비스 Lane」 표를 하루 1회 올린다.
//   {항로코드: {name, ports[], carriers, upd, src}} — **화면 표시 전용**이다.
//   ⛔ 시프팅 판정(portsBeforePtk)은 계속 lane_routes 를 쓴다 — 터미널 표의 기항 순서가
//      우리 EDI 실측과 어긋나는 항로가 있다(IHS1·IHP 실측 2026-08-23). 두 노드를 섞지 말 것.
export function fbSubscribeLaneInfo(callback) {
  const r = ref(db, 'lane_info');
  const unsub = onValue(r, (snap) => callback(snap.val() || {}));
  return unsub;
}

// 1.45: 항로 로테이션 사전(lane_routes) — utils.LANE_ROUTES 내장 시드를 덮어쓴다.
export function fbSubscribeLaneRoutes(callback) {
  const r = ref(db, 'lane_routes');
  const unsub = onValue(r, (snap) => callback(snap.val() || {}));
  return unsub;
}

// M5.25: PORT-MIS 캡처 OCR 결과 일괄 저장 (Chrome 확장과 동일 구조)
//   폰에서 캡처 → OCR → 추출된 ships 배열을 Firebase port_mis_data에 PUT
//   key는 sanitized callsign. callsign 없으면 vesselName 사용 (안전망)
// M6.18: berth 검증 — utils.js의 isValidBerth와 동일 패턴
// M6.18c: 블랙리스트 방식 — 명백한 시설 코드(영문 대문자 3-5자)만 차단
// TallyOne 1.26-01: utils.isValidBerth 와 **같은 규칙**을 유지한다(복제본 — 고칠 때 둘 다 고친다).
//   타항(인천 등) 부두명 차단 추가. 근거·경위는 utils.js isValidBerth 주석 참조.
const _FOREIGN_PORT_RE_FB = /인천|부산|광양|울산|마산|군산|목포|포항|동해|대산|여수|삼천포|INCHEON|BUSAN|PUSAN|GWANGYANG|ULSAN|MASAN/i;
function isValidBerthFb(b) {
  if (!b) return false;
  const s = String(b).trim();
  if (!s) return false;
  if (_FOREIGN_PORT_RE_FB.test(s)) return false; // 타항 부두 — 이 앱의 부두가 아니다
  if (/^[ewEW]\d+$/.test(s)) return true;       // E7/W6 단축형 예외
  if (/^[A-Z]{3,5}$/.test(s)) return false;     // MBM/BCT 등 시설 코드
  if (s.length <= 2) return false;
  return true;
}

export async function fbSavePortMisBatch(ships) {
  if (!Array.isArray(ships) || ships.length === 0) return { saved: 0, failed: 0, cleaned: 0 };
  let saved = 0, failed = 0, cleaned = 0;
  const now = Date.now();
  // 1단계: 새 데이터 저장
  const newKeys = new Set();
  // ── TallyOne 2.26: **같은 콜사인의 입항·출항 두 줄이 서로를 덮던 것** ──
  //   실측 2026-08-24 PORT-MIS — OCEAN BLUE WHALE(`D5MO4`)이 입항·출항 **두 줄**로 온다.
  //     입항 MRN `26YTFF2721I` · 출항 MRN `26YTFF2722E` (끝 글자 I=입항 · E=출항, 9척 예외 없음).
  //   콜사인당 1레코드라 뒤에 온 줄이 앞엣것을 지웠다. 그래서 두 가지가 동시에 틀어졌다.
  //     ① 양하 서류에 **출항 MRN** 이 붙을 수 있다(양하는 I 를 써야 한다).
  //     ② 검수사 신고 — KMTC OSAKA 차항지가 이번 기항은 **인천**인데 앱엔 **광양**(다음 기항)이 남았다.
  //   ⛔ 키는 못 바꾼다 — `port_mis_data[콜사인]` 을 읽는 곳이 8개 파일 30여 곳이다(전수 확인).
  //   ⇒ 키는 그대로 두고 **레코드 안에서 나눈다.** 최상위 필드도 종전 그대로라 읽는 쪽은 무변경.
  const _isIn = (s) => /입/.test(String(s?.ibobprtSe || s?.voyageInOut || ''));
  const _byKey = new Map();
  for (const s of ships) {
    const rk = s && (s.callsign || s.vesselName);
    if (!rk) continue;
    const k = String(rk).replace(/[.#$/[\]\s'"]/g, '_').trim();
    if (!k) continue;
    (_byKey.get(k) || _byKey.set(k, []).get(k)).push(s);
  }
  await Promise.all(ships.map(async (s) => {
    const rawKey = s.callsign || s.vesselName;
    if (!rawKey) { failed++; return; }
    const key = String(rawKey).replace(/[.#$/[\]\s'"]/g, '_').trim();
    if (!key) { failed++; return; }
    // ── TallyOne 1.40-01: **타항 레코드는 저장하지 않는다.** (인계함 [다음 판에 함께]) ──
    //   port_mis_data 는 **콜사인당 1레코드**다. NSFR(V7A2845)에 다음 기항(인천 08-08 13:00) 신고가
    //   들어와 **평택 기록을 통째로 덮었다.** 1.26-01 은 화면 표시만 막아 저장은 그대로였고,
    //   그래서 다른 배에서 재발할 수 있었다. 실측 2026-08-10: 262건 중 **146건이 평택이 아니다.**
    //   ⚠ 항명이 **빈 값이면 평택으로 본다**(isPyeongtaekPortName) — 항명 칸 없는 엑셀 폴백을
    //     깨지 않기 위해서다. 명시적으로 '인천'·'부산' 등이 적힌 것만 막는다(회귀 0).
    if (!isPyeongtaekPortName(s.port)) {
      console.warn('[1.40-01] 타항 레코드 저장 안 함:', key, s.vesselName || '', s.port);
      return;   // failed 로 세지 않는다 — 실패가 아니라 대상 아님이다
    }
    newKeys.add(key);
    try {
      // M6.18: 잘못된 berth 자동 제거 (MBM 등 시설 코드)
      //   확장 v1.0.0 / 옛 OCR / 옛 엑셀 파서 무관하게 저장 시점 차단
      const shipClean = { ...s };
      if (shipClean.berth && !isValidBerthFb(shipClean.berth)) {
        console.warn('[M6.18 berth] 부두 부적합 제거:', shipClean.berth, '(key:', key, ')');
        shipClean.berth = '';
        shipClean.pier = '';   // TallyOne 1.26-01: berth 를 버렸으면 그것으로 만든 pier 도 함께 버린다
        shipClean.pier = '';   // pier도 무효화
      }
      //  2.26: 같은 콜사인의 다른 줄(입항↔출항)을 같이 담는다 — 어느 줄이 먼저 와도 결과가 같다.
      const grp = _byKey.get(key) || [s];
      const rowIn = grp.find(_isIn), rowOut = grp.find((x) => !_isIn(x));
      const extra = {
        mrnIn: (rowIn && rowIn.mrn) || (_isIn(s) ? s.mrn : '') || '',
        mrnOut: (rowOut && rowOut.mrn) || (!_isIn(s) ? s.mrn : '') || '',
        //  차항지는 **출항 신고**에 붙는다(이 항을 떠나 어디로 가나). 없으면 이 줄 값.
        nextPortOut: (rowOut && rowOut.nextPort) || s.nextPort || '',
      };
      await set(ref(db, `port_mis_data/${key}`), { ...shipClean, ...extra, updatedAt: now });
      saved++;
    } catch (e) {
      console.error('[fbSavePortMisBatch] 저장 실패', key, e);
      failed++;
    }
  }));

  // M5.83: 2단계 — 같은 선박의 콜사인 prefix 변형 옛 키 자동 정리
  //   예: V7A545(옛) ↔ V7A5452(새) → V7A545 삭제
  //   같은 선박이지만 다른 키로 저장된 옛 데이터 박멸 (베이사전 콜사인 길이 불일치 등)
  try {
    const newCallsigns = ships
      .map(s => (s.callsign || '').toUpperCase().trim())
      .filter(cs => cs.length >= 4);
    if (newCallsigns.length > 0) {
      const snap = await get(ref(db, 'port_mis_data'));
      if (snap.exists()) {
        const all = snap.val() || {};
        await Promise.all(Object.entries(all).map(async ([oldKey, oldVal]) => {
          if (newKeys.has(oldKey)) return;  // 이번에 저장한 키는 보존
          if (!oldVal) return;
          const oldCs = (oldVal.callsign || oldKey).toUpperCase().trim();
          if (oldCs.length < 4) return;
          // prefix 충돌 검사: 새 콜사인 중 하나와 prefix 일치
          for (const newCs of newCallsigns) {
            if (oldCs === newCs) continue;
            if (oldCs.startsWith(newCs) || newCs.startsWith(oldCs)) {
              // 추가 안전 검사: vesselName 비슷한지 (전혀 다른 선박 보호)
              const newShip = ships.find(s => (s.callsign || '').toUpperCase().trim() === newCs);
              const oldVn = String(oldVal.vesselName || '').toUpperCase().replace(/\s+/g, '');
              const newVn = String(newShip?.vesselName || '').toUpperCase().replace(/\s+/g, '');
              const vnMatch = !oldVn || !newVn ||
                oldVn.includes(newVn.slice(0, 4)) || newVn.includes(oldVn.slice(0, 4));
              if (vnMatch) {
                try {
                  await remove(ref(db, `port_mis_data/${oldKey}`));
                  cleaned++;
                  console.log(`[M5.83 자동 정리] ${oldKey} (${oldCs}) → ${newCs}로 통합`);
                } catch (e) {
                  console.warn('[fbSavePortMisBatch] 자동 정리 실패', oldKey, e);
                }
                break;
              }
            }
          }
        }));
      }
    }
  } catch (e) {
    console.warn('[fbSavePortMisBatch] prefix 충돌 정리 단계 실패', e);
  }

  return { saved, failed, cleaned };
}

// M5.82 hotfix: PORT-MIS 데이터 항만 교체 (평택/인천/마산 등 동적)
// M5.83: 옛 데이터 식별 기준 완화 - port 필드 없는 옛 데이터도 자동 잡음
// M5.90: opts.port를 동적으로 받음 (인천 엑셀 올리면 인천만 교체, 평택 데이터 보존)
export async function fbReplacePortMisBatch(ships, opts = {}) {
  const targetPort = opts.port || '평택';
  let deleted = 0;
  // M5.90: 타겟 항만 식별 함수
  //   - 평택 타겟이면 빈 값/'알 수 없는 값'도 평택으로 (안전 디폴트)
  //   - 인천 등 다른 타겟이면 정확히 그 항만만
  const matchTarget = (port) => {
    const p = String(port || '').toUpperCase().trim();
    const t = targetPort.toUpperCase();
    if (t === '평택' || t === 'PYEONGTAEK') {
      if (!port) return true;
      if (p === '평택' || p === '평택항' || p === 'PYEONGTAEK' || p === 'PTK' || p === 'KRPTK' || p === '') return true;
      // 명확한 비-평택은 X
      if (p === '부산' || p === '인천' || p === '마산' || p === '울산' || p === '광양' ||
          p === 'BUSAN' || p === 'INCHEON' || p === 'MASAN' || p === 'ULSAN' || p === 'GWANGYANG') {
        return false;
      }
      // V9.57(G7-①): 미상 항만은 삭제하지 않는다 — 종전 '알 수 없는 값도 평택 간주 삭제'는
      //   다른 항만 데이터를 평택 엑셀 업로드 한 번에 지울 수 있는 위험 경로였다.
      return false;
    }
    // 인천/부산 등 타겟: 정확히 매칭만
    if (t === '인천' || t === 'INCHEON') return p === '인천' || p === 'INCHEON' || p === 'KRINC';
    if (t === '부산' || t === 'BUSAN') return p === '부산' || p === 'BUSAN' || p === 'KRPUS';
    return p === t;  // 그 외는 정확 일치만
  };
  try {
    // 1) 기존 데이터에서 타겟 항만 삭제
    // V9.57(G7-②): read→개별 remove 다발 대신, 스냅샷 시점의 키로 한정한 멀티패스 update 1회로
    //   원자 삭제 — 삭제 도중 새로 들어온 키를 건드리지 않고, 부분 실패(반쯤 지워짐)도 없앤다.
    //   삭제 대상 키를 로그로 남겨 사후 추적 가능하게.
    const snap = await get(ref(db, 'port_mis_data'));
    if (snap.exists()) {
      const all = snap.val() || {};
      const delKeys = Object.entries(all)
        .filter(([, v]) => v && matchTarget(v.port))
        .map(([k]) => k);
      if (delKeys.length) {
        console.log(`[fbReplacePortMisBatch] ${targetPort} 교체 — 스냅샷 기준 삭제 ${delKeys.length}건:`, delKeys);
        const patch = {};
        for (const k of delKeys) patch[`port_mis_data/${k}`] = null;
        await update(ref(db), patch);
        deleted = delKeys.length;
      }
    }
  } catch (e) {
    console.error('[fbReplacePortMisBatch] 옛 데이터 조회/삭제 실패', e);
  }
  // 2) 새 데이터 저장 (prefix 충돌 정리는 fbSavePortMisBatch가 추가 처리)
  const result = await fbSavePortMisBatch(ships);
  return { ...result, deleted, targetPort };
}

export { db };

// ─── M5.88: Firebase 베이사전 동기화 (모든 검수원 공유) ───────────────────
// 노드: ship_bay_dict_v3/{code}
// 우선순위: Firebase v3 > localStorage userBayDict > shipBayDict_v2 (임베드)

/**
 * 베이사전에 항목 저장/갱신 (def 또는 EDI 자동 등록)
 * @param {string} code 선박 코드 (DPRT, SWRG 등)
 * @param {object} entry { code, name, callsign, imo, source, bayDef, ... }
 */
export async function fbSaveShipBayDict(code, entry) {
  if (_execNow()) { console.info('[5.54] 임원진 기기 — 베이사전 쓰기 건너뜀(보기·출력만)', code); return false; }
  if (!code || !entry) return false;
  // V9.05: 베이사전 쓰기 중앙 게이트 — 권한자(matrix_editors)만 저장 가능 (관리자 원칙)
  if (!gateBayDictWrite('Firebase 저장')) return false;
  const cleanCode = String(code).replace(/[.#$/[\]\s'"]/g, '_').trim();
  if (!cleanCode) return false;
  try {
    // ★ 3.8-01: **휴지통에 있는 배는 어떤 경로로도 되살리지 않는다.** 검수사 2026-09-05 «베이메트릭스에서 휴지통에
    //   넣은게 자꾸 목록으로 다시올라옴 영구삭제 바랍니다». 실측 — BSDU·MARS·SAWA 가 휴지통 사본과 한 글자도
    //   안 다른 채(updatedAt 까지 같음) 보관소에 되살아나 있었다. 기기 로컬 사본(userBayDict)이 「☁ 전체 동기화」로
    //   그대로 올라간 것이다(1.57-01 이 updatedAt 을 존중하므로 도장까지 옛것 그대로). 3.5 의 휴지통은 «내리기»만
    //   있고 «다시 못 오게 하는 문지기»가 없었다 — 1.60-01 이 부팅 자동 업로드는 없앴지만 이 버튼·EDI 자동 등록·
    //   def 업로드는 전부 이 함수를 지난다. 문지기는 쓰기 입구 한 곳(여기)에 둔다(규범 §4-4). 휴지통 노드가 곧
    //   «되살리지 말라는 표식»이다 — 지우면 표식이 없어져 또 올라온다. 되살리려면 사람이 그 노드에서 옮긴다(개발자).
    if (await fbIsTrashedShipBayDict(cleanCode)) {
      console.warn('[베이사전] 휴지통에 있는 배라 되살리지 않습니다 —', cleanCode,
        '(들어온 출처:', entry?.bayDef?.sourceFile || entry?.source || '미상', ')');
      return false;
    }
    const r = ref(db, `ship_bay_dict_v3/${cleanCode}`);
    // 기존 데이터와 병합 (중요한 필드는 기존 보존)
    const snap = await get(r);
    const existing = snap.exists() ? snap.val() : {};

    // ── M6.94.20: userBayDict 절대 보호 (원칙 ①) ──────────────────────────
    //   기존 entry가 user 소스(매트릭스 빌더 직접 저장)이고,
    //   새로 들어오는 entry가 user 소스가 아니면(ASC/Stowage/PDF 자동본),
    //   bayDef·source·_userOwned·updatedBy를 기존(user) 값으로 유지한다.
    //   → 자동본이 user 매트릭스를 절대 덮어쓰지 못하게 한다.
    //   이전 결함: `bayDef: entry.bayDef || existing.bayDef` 가
    //   자동본 bayDef로 user 매트릭스를 덮어쓰던 재발 지점.
    const existingIsUser =
      existing?.source === 'user' || existing?.bayDef?.source === 'user' ||
      existing?._userOwned === true || existing?.bayDef?._userOwned === true;
    const entryIsUser =
      entry?.source === 'user' || entry?.bayDef?.source === 'user' ||
      entry?._userOwned === true || entry?.bayDef?._userOwned === true;

    if (existingIsUser && !entryIsUser) {
      // 보호: user 매트릭스 보존. 식별자(callsign/imo/name)만 빈 곳 보완 허용.
      const guarded = {
        ...existing,
        callsign: existing.callsign || entry.callsign || '',
        imo: existing.imo || entry.imo || '',
        name: existing.name || entry.name || '',
        // bayDef·source·_userOwned·updatedBy 모두 기존(user) 유지
      };
      await set(r, guarded);
      return true;
    }

    // ★★★ TallyOne 1.59: **확정된 베이매트릭스는 앱이 못 고친다** (검수사 확정 2026-08-13).
    //   검수사 원문: *"새로운 선박은 베이정보를 갖고 있지 않습니다. 그래서 순서를 정합니다.
    //     먼저 디파인을 읽고 CASP플랜(PDF)를 읽고 뼈대를 만든후에 베이메트릭스를 만듭니다.
    //     여기서 **베이메트릭스가 확정되면 그후로는 앱이 쓰기(즉 수정)이 불가**하며
    //     **관리자만 수정**할수 있으며 그후 **DEF과 PDF는 베이메트릭스에 영향을 주면 안됩니다.**"*
    //
    //   확정본 = user 소스이면서 `provisional`(보정중)이 아닌 것. 새 필드를 만들지 않는다 —
    //   `provisional` 이 이미 "아직 다듬는 중"을 뜻하고, 그 반대가 곧 확정이다.
    //   통과시키는 것은 **매트릭스 빌더에서 온 저장 하나뿐**이다(`sourceFile:'matrix_builder'`).
    //   `.def`·CASP PDF·ASC·전체동기화는 확정본의 bayDef 를 건드릴 수 없다.
    //   ⚠ 이 분기가 없으면 위 `entryIsUser` 조건만으로는 못 막는다 — 자동 경로도 user 표식을
    //     달고 올 수 있었기 때문이다(1.58-02 에서 표식 위조는 막았지만, 잠금은 별개 장치다).
    const existingConfirmed = existingIsUser
      && !(existing?.provisional === true || existing?.bayDef?.provisional === true);
    const fromBuilder = entry?.bayDef?.sourceFile === 'matrix_builder';
    if (existingConfirmed && entry?.bayDef && !fromBuilder) {
      console.warn('[베이사전] 확정된 매트릭스라 자동 경로의 수정을 막았습니다 —', cleanCode,
        '(들어온 출처:', entry?.bayDef?.sourceFile || entry?.source || '미상', ')');
      const guarded = {
        ...existing,
        callsign: existing.callsign || entry.callsign || '',
        imo: existing.imo || entry.imo || '',
        name: existing.name || entry.name || '',
        // bayDef 는 기존 확정본 그대로 — 신원만 빈 곳을 채운다.
      };
      await set(r, guarded);
      return true;
    }

    // 다기기 충돌: 양쪽 user인데 기존이 더 최신이면 덮어쓰지 않음
    if (existingIsUser && entryIsUser) {
      const exTs = Number(existing.updatedAt || existing.bayDef?.parsedAt || 0);
      const enTs = Number(entry.updatedAt || entry.bayDef?.parsedAt || Date.now());
      if (exTs > enTs) {
        // TallyOne 1.11-01: **조용히 실패하지 않는다.** 종전엔 저장을 건너뛰고 `true`(성공)를 돌려줘,
        //   빌더 화면에 "☁ 동기화됨 (다른 기기에서도 보임)"이 떴다. 실제로는 서버에 안 올라가
        //   다른 브라우저·기기는 계속 옛 매트릭스를 봤다 — "저장했는데 적용이 안 된다"의 정체.
        //   (기기 시계가 앞선 기기에서 먼저 저장된 적이 있으면 그 시각을 넘어설 때까지 계속 스킵된다.)
        //   이제 false를 돌려 화면이 "⚠ 동기화 실패 (이 기기에는 저장됨)"을 띄우게 한다.
        console.warn('[fbSaveShipBayDict] 서버 항목이 더 최신이라 저장을 건너뜀 —', cleanCode,
          '서버', new Date(exTs).toISOString(), '> 이번 저장', new Date(enTs).toISOString(),
          '· 기기 시계 차이를 의심할 것');
        return false;
      }
    }
    // ──────────────────────────────────────────────────────────────────────

    // V7.30: 선박명이 명백히 다르면 기존 콜사인은 다른 선박 것(오염) → 새 값으로 교체, 없으면 비움.
    //   (예: 기존 name=XIN TAI PING/callsign=BSDU 인데 새 EDI name=DONGJIN CONTINENTAL →
    //    BSDU는 DONGJIN 것이 아니므로 신뢰 불가. 정상 EDI는 콜사인이 비어 그냥 비워짐.)
    //   user 사전은 위 existingIsUser 분기에서 이미 보호되므로 여기 도달하지 않음.
    const _norm = s => String(s || '').toUpperCase().replace(/[\s\-_.]/g, '');
    const exName = _norm(existing.name), enName = _norm(entry.name);
    //   1.60-02: 길이 조건을 5 → 4 로 낮춘다. 사전 name 칸에 약자 4자가 들어 있는 엔트리가 많아
    //     `>= 5` 에서는 검사가 통째로 꺼졌다(PCSZ·DJCT 오염을 놓친 이유). 4자면 약자도 비교된다.
    //     비교 길이도 min(4, 짧은 쪽)으로 맞춰 'PCSZ' ↔ 'PACIFIC SHENZHEN' 같은 약자↔풀네임 쌍이
    //     엉뚱하게 충돌로 잡히지 않게 한다(둘 다 P·C·S·Z 를 공유하지 않으므로 실제로는 충돌로 잡히나,
    //     그 경우에도 아래 콜사인 유일성 검사가 최종 판단을 하므로 안전한 쪽으로 기운다).
    const _cmpLen = Math.min(4, exName.length, enName.length);
    const nameConflict = exName.length >= 4 && enName.length >= 4
      && !exName.includes(enName.slice(0, _cmpLen)) && !enName.includes(exName.slice(0, _cmpLen));
    const mergedCallsign = nameConflict
      ? (entry.callsign || '')                       // 선박명 충돌 → 기존 콜사인 버림
      : (entry.callsign || existing.callsign || ''); // 같은 배 → 기존 보존

    // ★★★ TallyOne 1.60-02: **콜사인은 배마다 유일하다** — 남의 것이면 붙이지 않는다.
    //   검수사 신고 2026-08-13: *"PCBJ PCSZ가 같게 되어 있습니다. **D5QW2 콜사인 이건 명백히 오류**입니다."*
    //   실측 — 겹침 두 건. `D5QW2`(PCBJ·PCSZ) · `BSDU`(XTPG·DJCT). 항차 자료(199건)는 전부 정확했다.
    //     PCSZ 진짜 콜사인은 `9V8012`, DJCT 는 콜사인 없음. **사전만 남의 것을 달고 있었다.**
    //
    //   왜 위 V7.30 방어가 못 잡았나 — `nameConflict` 가 `exName.length >= 5 && enName.length >= 5`
    //   라서 **선박명이 5자 미만이면 검사가 통째로 꺼진다.** 사전의 name 칸에는 풀네임이 아니라
    //   약자 4자(`PCSZ`·`DJCT`)가 들어 있는 엔트리가 많아 방어가 대부분 무력했다.
    //   (주석의 예시가 하필 BSDU/DONGJIN 인데 그 사례를 못 걸렀다.)
    //
    //   그래서 이름에 기대지 않는 검사를 하나 더 둔다 — **그 콜사인을 이미 다른 코드가 쓰고 있으면
    //   붙이지 않는다.** 검수사 확정 2026-08-11: *"지금 호출부호를 보면 중복이 되지 않습니다."*
    //   조용히 넘기지 않고 콘솔에 남긴다(§2-4 3번).
    let _callsign = mergedCallsign;
    if (_callsign) {
      try {
        const _all = (typeof window !== 'undefined' && window.__fbShipBayDict) || {};
        const _owner = Object.keys(_all).find(k =>
          k.toUpperCase() !== cleanCode.toUpperCase() &&
          String(_all[k]?.callsign || '').toUpperCase().trim() === String(_callsign).toUpperCase().trim());
        if (_owner) {
          console.warn('[베이사전] 콜사인', _callsign, '은 이미', _owner, '의 것입니다 —',
            cleanCode, '에는 붙이지 않습니다(콜사인은 배마다 유일).');
          _callsign = existing.callsign && String(existing.callsign).toUpperCase() !== String(_callsign).toUpperCase()
            ? existing.callsign : '';
        }
      } catch (e) { /* 보관소 캐시 없으면 검사 생략 — 막지는 않는다 */ }
    }

    const merged = {
      ...existing,
      ...entry,
      // 콜사인: 선박명 충돌 시 기존(오염) 버림 · 남의 콜사인이면 안 붙임(1.60-02).
      callsign: _callsign,
      imo: entry.imo || existing.imo || '',
      name: entry.name || existing.name || '',
      // bayDef는 새 데이터가 있으면 갱신 (def 파일 재업로드 케이스)
      bayDef: entry.bayDef || existing.bayDef || null,
      // 1.59: 보정중 플래그는 **부르는 쪽이 명시하면 그대로 따른다**(끄는 길이 없던 버그의 나머지 절반).
      //   종전엔 entry 에 키가 없으면 `...existing` 의 옛 true 가 그대로 남아 영원히 보정중이었다.
      //   ★ 1.62 보완 — 매트릭스를 안 들고 오는 등록(EDI 자동 등록 등)은 **확정/보정중을 말할 자격이 없다.**
      //     1.59 코드가 그런 경우에도 `provisional:false` 를 찍어, 베이가 0인 HAYN 이 "확정" 으로 기록됐다.
      //     bayDef 가 없거나 비었으면 기존 값을 그대로 둔다(새로 생기는 엔트리면 아예 안 찍는다).
      provisional: (() => {
        const _bd = entry.bayDef || existing.bayDef;
        const _hasBays = !!(_bd && (_bd.recordCount > 0
          || (Array.isArray(_bd.baysSummary) && _bd.baysSummary.length > 0)));
        if (!_hasBays) return existing.provisional;               // 판단 보류 — 있던 값 유지
        return entry.provisional !== undefined ? entry.provisional === true
          : (existing.provisional === true);
      })(),
      // ★ TallyOne 1.57-01: 부르는 쪽이 updatedAt 을 명시하면 그것을 존중한다.
      //   종전에는 무조건 Date.now() 로 덮어써서, 「☁ 전체 동기화」가 옛 도장을 보존해 보내도
      //   (ShipMatrixBuilderModal 의 "기존 updatedAt 보존" 주석) 여기서 그 의도가 무효화됐다.
      updatedAt: Number(entry.updatedAt) > 0 ? Number(entry.updatedAt) : Date.now(),
      updatedBy: entry._inspector || entry.editorName || existing.updatedBy || '',
    };
    // ★ TallyOne 1.57-01: 내용이 같으면 쓰지 않는다 (검수사 신고 2026-08-13).
    //   사고 — 2026-08-11 11:25 「☁ 전체 동기화」 한 번에 92건의 updatedAt 이 4초 만에 갱신됐다.
    //   내용은 그대로였다(bayDef.parsedAt 은 5~8월 옛날 값 유지). 그런데 앱은 로컬 사본 95건을
    //   "공유 정본보다 오래됨"으로 띄웠고, 검수사는 무엇이 다른지 모른 채 승인을 눌러야 했다.
    //   승인은 applyApprovedSync 의 통째 교체라 **로컬에만 있던 수정이 날아간다** — 오염 경로다.
    //   updatedAt·updatedBy 를 뺀 나머지가 같으면 쓸 이유가 없다. 도장만 새로 찍는 쓰기를 막는다.
    //   ⚠ 키 순서에 안 흔들리게 정렬 직렬화를 쓴다(RTDB 는 키를 정렬해 주고 로컬은 저장 순서를 지킨다).
    const _stable = (v) => {
      if (v === null || typeof v !== 'object') return JSON.stringify(v ?? null);
      if (Array.isArray(v)) return '[' + v.map(_stable).join(',') + ']';
      return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + _stable(v[k])).join(',') + '}';
    };
    const _cmp = (o) => { const { updatedAt, updatedBy, ...rest } = o || {}; return _stable(rest); };
    //  ★ 4.19 (§7.8-⑬ «항차는 등록하기 사전에 없음 표기» · 감사 680): **값이 undefined 인 칸은 쓰지 않는다.**
    //    1.62 는 매트릭스 없는 등록이 확정·보정중을 말하지 않게 provisional 에 있던 값을 돌려줬는데, 사전에 없는 새 배는 그 값이 undefined 라
    //    실 SDK 가 값 안의 undefined 를 거부해 set 이 통째로 실패했다 — EDI 자동 등록(M5.89)이 사전에 없는 새 배를 1.62 이후 한 번도 못 만들었다.
    //    undefined 는 «말하지 않음» 이다 — 있던 값이 있으면 그대로 두고, 없으면 칸을 만들지 않는다(chunkedReplace V9.32-02 와 같은 뜻).
    for (const k of Object.keys(merged)) {
      if (merged[k] !== undefined) continue;
      if (existing[k] !== undefined) merged[k] = existing[k]; else delete merged[k];
    }
    if (existing && _cmp(existing) === _cmp(merged)) return true;   // 무변경 — 쓰지 않고 성공으로 본다
    await set(r, merged);
    return true;
  } catch (e) {
    console.error('[fbSaveShipBayDict] 저장 실패', cleanCode, e);
    return false;
  }
}

/**
 * 베이사전 실시간 구독 (App.jsx에서 사용)
 */
export function fbSubscribeShipBayDict(callback) {
  const r = ref(db, 'ship_bay_dict_v3');
  const handler = onValue(r, snap => {
    callback(snap.exists() ? snap.val() : {});
  });
  return handler;   // 5.58-05 — onValue 가 돌려준 «풀기» 그대로(종전 off(r,'value',handler) 는 handler 가 콜백이 아니라 풀리지 않았고, 거절된 구독은 화면을 떠난 뒤에도 다시 걸렸다)
}

/**
 * 베이사전 단일 항목 삭제
 */
export async function fbDeleteShipBayDict(code) {
  // V9.05: 삭제도 수정 — 권한자만
  if (!gateBayDictWrite('Firebase 삭제')) return false;
  const cleanCode = String(code).replace(/[.#$/[\]\s'"]/g, '_').trim();
  if (!cleanCode) return false;
  try {
    await remove(ref(db, `ship_bay_dict_v3/${cleanCode}`));
    return true;
  } catch (e) {
    console.error('[fbDeleteShipBayDict] 삭제 실패', cleanCode, e);
    return false;
  }
}

/** ★ 3.5 — 선박 **비고** 한 줄만 얕게 저장한다 (검수사 지시 2026-09-03 «선박마다 비고란을 만들어 주세요»).
 *
 *  ⛔ `fbSaveShipBayDict` 를 쓰지 않는다. 그 함수는 확정본 잠금·user 보호 분기에서 **entry 를 통째로 버리고**
 *     조기 return 하므로 비고가 저장되지 않고, 통과하더라도 무변경 판정·provisional 재판정을 흔든다.
 *     비고는 매트릭스가 아니라 **쪽지**다 — 그 자리만 건드린다(선례: ship_prefs·tally_pending 얕은 update).
 *  @returns true | false
 */
export async function fbSetShipBayDictNote(code, note, by = '') {
  if (!gateBayDictWrite('비고 저장')) return false;
  const cleanCode = String(code).replace(/[.#$/[\]\s'"]/g, '_').trim();
  if (!cleanCode) return false;
  const text = String(note ?? '').slice(0, 300);   // 쪽지다 — 길면 목록이 읽히지 않는다
  try {
    // 3.8-01 감사: update 는 없는 키에 {note…} 유령 노드를 만든다 — 목록이 낡은 다른 기기에서 휴지통에 간 배에 비고를 적으면 «0베이» 줄로 되살아난다.
    const _cur = await get(ref(db, `ship_bay_dict_v3/${cleanCode}`));
    if (!_cur.exists()) { console.warn('[fbSetShipBayDictNote] 보관소에 없는 코드 — 유령 노드를 만들지 않습니다', cleanCode); return false; }
    await update(ref(db, `ship_bay_dict_v3/${cleanCode}`), {
      note: text,
      noteBy: text ? (by || '') : '',
      noteAt: text ? Date.now() : null,
    });
    return true;
  } catch (e) {
    console.error('[fbSetShipBayDictNote] 비고 저장 실패', cleanCode, e);
    return false;
  }
}

/** ★ 3.5 — **보조 보관함 표시**(검수사 지시 2026-09-03 «메인화면에 넣지말고 보조리스트를 만들어 보관 — 입항하면 수정해서 사용»).
 *
 *  ⚠ **자료를 다른 노드로 옮기지 않는다.** 사전은 베이플랜·인쇄·시프팅·PORT-MIS 조회가 모두 물려 있는 정본이라
 *    옮기는 순간 그 배가 입항했을 때 조회가 죽고, EDI 자동 등록(VoyagePage edi-auto)이 껍데기로 되살린다.
 *    표(spare)만 달고 **관리 화면 목록에서만** 가른다 — 조회 경로는 한 줄도 바뀌지 않는다.
 */
export async function fbSetShipBayDictSpare(code, on, by = '') {
  if (!gateBayDictWrite('보조 보관함')) return false;
  const cleanCode = String(code).replace(/[.#$/[\]\s'"]/g, '_').trim();
  if (!cleanCode) return false;
  try {
    // 3.8-01 감사: 없는 키에 {spare…} 유령 노드를 만들지 않는다(비고와 같은 이유).
    const _cur = await get(ref(db, `ship_bay_dict_v3/${cleanCode}`));
    if (!_cur.exists()) { console.warn('[fbSetShipBayDictSpare] 보관소에 없는 코드 — 유령 노드를 만들지 않습니다', cleanCode); return false; }
    await update(ref(db, `ship_bay_dict_v3/${cleanCode}`), {
      spare: on ? true : null,
      spareAt: on ? Date.now() : null,
      spareBy: on ? (by || '') : null,
    });
    return true;
  } catch (e) {
    console.error('[fbSetShipBayDictSpare] 보조 표시 실패', cleanCode, e);
    return false;
  }
}

/** ★ 3.5 — 사전 항목을 **휴지통으로 옮긴다**(지우지 않는다).
 *
 *  검수사 지시 2026-09-03 — 08-11 마이그레이션(fbBatchSaveShipBayDict 92건)이 만든 허상 키를 정리하는 자리다.
 *  ⚠ 되돌릴 수 없는 삭제는 만들지 않는다 — 원본을 `ship_bay_dict_trash/{code}` 에 통째로 옮겨 두고 지운다.
 *    잘못 지웠으면 그 노드에서 그대로 되살릴 수 있다(누가·언제 지웠는지도 같이 남는다).
 */
/** ★ 3.8-01 — 이 코드가 휴지통에 있는가(되살리지 말라는 표식). 읽기 **오류**(권한 등)는 «없다»로 보지 않고 true 로 막는다 — 조용히 되살리느니 한 번 더 막는 쪽이 싸다.
 *  (오프라인은 오류가 아니다 — SDK 의 get() 은 연결이 없으면 대기했다가 재연결 때 답하므로 종전 set() 대기와 같은 흐름이다. 감사 실측 2026-09-05.) */
export async function fbIsTrashedShipBayDict(code) {
  const cleanCode = String(code || '').replace(/[.#$/[\]\s'"]/g, '_').trim();
  if (!cleanCode) return false;
  try {
    const snap = await get(ref(db, `ship_bay_dict_trash/${cleanCode}/_trashedAt`));
    return snap.exists();
  } catch (e) {
    console.warn('[fbIsTrashedShipBayDict] 휴지통 확인 실패 — 되살리지 않는 쪽으로 막습니다', cleanCode, e);
    return true;
  }
}

export async function fbTrashShipBayDict(code, by = '') {
  if (!gateBayDictWrite('휴지통 이동')) return false;
  const cleanCode = String(code).replace(/[.#$/[\]\s'"]/g, '_').trim();
  if (!cleanCode) return false;
  try {
    const snap = await get(ref(db, `ship_bay_dict_v3/${cleanCode}`));
    if (!snap.exists()) return false;
    await set(ref(db, `ship_bay_dict_trash/${cleanCode}`), {
      ...snap.val(), _trashedAt: Date.now(), _trashedBy: by || '',
    });
    await remove(ref(db, `ship_bay_dict_v3/${cleanCode}`));
    return true;
  } catch (e) {
    console.error('[fbTrashShipBayDict] 휴지통 이동 실패', cleanCode, e);
    return false;
  }
}

/**
 * 베이사전 전체 일괄 저장 (마이그레이션용)
 */
export async function fbBatchSaveShipBayDict(entries) {
  if (!entries || typeof entries !== 'object') return { saved: 0, failed: 0 };
  // 1.58: 병렬(Promise.all) → 순차. 2026-08-11 11:25 이 함수가 4초에 92건을 쏟아
  //   전 엔트리 updatedAt 을 한꺼번에 갱신했고, 검수사는 그날부터 헛경고 95건을 봤다.
  //   순차면 느리지만 사전은 백 건 규모라 문제가 안 되고, 무엇이 언제 올라갔는지가 남는다.
  //   (무변경 항목은 fbSaveShipBayDict 안에서 이미 걸러져 쓰지 않는다.)
  //   3.8-01: 휴지통에 있는 배는 세어서 알린다(«실패»가 아니라 «되살리지 않은 것»이다). 문지기 자체는 fbSaveShipBayDict 에 있다.
  let saved = 0, failed = 0, trashed = 0;
  for (const [code, entry] of Object.entries(entries)) {
    const cleanCode = String(code).replace(/[.#$/[\]\s'"]/g, '_').trim();
    if (cleanCode && await fbIsTrashedShipBayDict(cleanCode)) { console.info('[베이사전] 휴지통에 있는 배라 되살리지 않음(전체 동기화)', cleanCode); trashed++; continue; }
    const ok = await fbSaveShipBayDict(code, entry);
    if (ok) saved++; else failed++;
  }
  return { saved, failed, trashed };
}

// ─── M6.94.20: 매트릭스 권한자 명단 (모든 기기 공유) ──────────────────────
//   노드: matrix_editors  (배열 형태로 검수자 이름 저장)
//   규칙: 명단에 있는 사람만 매트릭스 빌더 저장 + 명단 수정 가능
//   초기 권한자: 김성일 (명단이 비어있을 때 자동 시딩)
const MATRIX_EDITORS_NODE = 'matrix_editors';
const MATRIX_EDITORS_SEED = ['김성일'];

/**
 * 권한자 명단 조회 (1회성). 명단이 없으면 김성일로 시딩 후 반환.
 * @returns {Promise<string[]>}
 */
// V9.57(G14): 외부 참조 0 (내부 fbSetMatrixEditors에서만 호출) — export 제거, 내부 함수로 전환.
async function fbGetMatrixEditors() {
  try {
    const r = ref(db, MATRIX_EDITORS_NODE);
    const snap = await get(r);
    if (!snap.exists()) {
      // 최초 1회 시딩
      await set(r, MATRIX_EDITORS_SEED);
      return [...MATRIX_EDITORS_SEED];
    }
    const val = snap.val();
    const list = Array.isArray(val) ? val : Object.values(val || {});
    return list.map(n => String(n).trim()).filter(Boolean);
  } catch (e) {
    console.error('[fbGetMatrixEditors] 조회 실패', e);
    // 네트워크 실패 시 안전 기본값 (시드)
    return [...MATRIX_EDITORS_SEED];
  }
}

/**
 * 권한자 명단 실시간 구독.
 * 명단이 비어있으면 시드값으로 시딩한다.
 * @param {(editors: string[]) => void} callback
 * @returns {() => void} unsubscribe
 */
export function fbSubscribeMatrixEditors(callback) {
  const r = ref(db, MATRIX_EDITORS_NODE);
  const handler = onValue(r, snap => {
    if (!snap.exists()) {
      set(r, MATRIX_EDITORS_SEED).catch((e) => console.warn('[베이매트릭스 편집자 씨앗] 못 했어요(무해):', e && e.message));
      callback([...MATRIX_EDITORS_SEED]);
      return;
    }
    const val = snap.val();
    const list = Array.isArray(val) ? val : Object.values(val || {});
    callback(list.map(n => String(n).trim()).filter(Boolean));
  });
  return handler;   // 5.58-05 — onValue 가 돌려준 «풀기» 그대로(종전 off(r,'value',handler) 는 handler 가 콜백이 아니라 풀리지 않았고, 거절된 구독은 화면을 떠난 뒤에도 다시 걸렸다)
}

/**
 * 권한자 명단 전체 교체 저장.
 *   actor(요청자)가 현재 명단에 있어야만 수정 가능 (명단에 있는 사람만 명단 수정).
 *   명단이 비어있으면(최초) 시드 기준으로 권한 판정.
 * @param {string} actor - 수정을 시도하는 현재 검수자 이름
 * @param {string[]} nextEditors - 새 명단
 * @returns {Promise<{ok:boolean, reason?:string}>}
 */
export async function fbSetMatrixEditors(actor, nextEditors) {
  const actorName = String(actor || '').trim();
  if (!actorName) return { ok: false, reason: 'no_actor' };
  try {
    const current = await fbGetMatrixEditors();
    const allowed = current.length === 0 ? MATRIX_EDITORS_SEED : current;
    // 1.80(검수사 확정 2026-08-17): **관리자도 명단을 수정할 수 있다** — 매트릭스 권한 부여가
    //   빌더(배를 하나 열어야 접근)에 묻혀 있어 인원관리(관리자 전용)로 옮기면서, 관리자가
    //   명단에 없어도 주고 뺄 수 있어야 한다. 종전 «명단에 있는 사람만» 규칙은 그대로 살아 있다.
    let actorIsAdmin = false;
    if (!allowed.includes(actorName)) {
      try {
        const g = await fbGetAdminGuard();
        actorIsAdmin = !!(g && g.admins && g.admins[actorName] && g.admins[actorName].revoked !== true)
          || actorName === '김성일';   // 소유자는 DB와 무관(adminGuard.OWNER_NAME과 동일 규칙)
      } catch (e) { actorIsAdmin = false; }
    }
    if (!allowed.includes(actorName) && !actorIsAdmin) {
      return { ok: false, reason: 'not_authorized' };
    }
    // 정규화: 트림 + 중복 제거 + 빈 값 제거
    const cleaned = [...new Set(
      (nextEditors || []).map(n => String(n).trim()).filter(Boolean)
    )];
    // 안전장치: 명단을 완전히 비우지 못하게 (잠금 방지)
    if (cleaned.length === 0) {
      return { ok: false, reason: 'empty_not_allowed' };
    }
    await set(ref(db, MATRIX_EDITORS_NODE), cleaned);
    return { ok: true };
  } catch (e) {
    console.error('[fbSetMatrixEditors] 저장 실패', e);
    return { ok: false, reason: 'fb_error' };
  }
}

// ─── V9.05: 관리자 이름 보호 (admin_guard) ────────────────────────────────
//   노드: admin_guard = { pwHash, salt, devices: { [devId]: { label, addedAt } } }
//   김성일 선택: 신뢰 기기(최대 3대)는 무비번, 그 외 기기는 비밀번호 검증.
//   5.52: DB admin_guard 는 규칙으로 닫았다 — 창구(guardApi)가 해시·솔트·남의 기기 번호를 가려서 준다.
export async function fbGetAdminGuard() {
  try {
    return await guardGet();
  } catch (e) {
    console.warn('[fbGetAdminGuard] 비밀번호 창구 조회 실패 — 잠금 정보 없이 둡니다:', e && e.message);   // 5.52: 창구가 안 닿으면 경고로(화면은 계속)
    return null;
  }
}

// ─── TallyOne 1.41: 개발용 접근 명단 (dev_access) ──────────────────────────────
//   수석 대시보드 **화면만** 열어 주는 명단이다. 직급(staffList.role)과 별개 축이고,
//   비밀번호 잠금(isLockedName) 대상에도 들어가지 않는다 — 검수사 확답 2026-08-10.
//   ⛔ 고칠 수 있는 사람은 **관리자뿐**(검수사 확답 "관리자만"). matrix_editors 처럼
//     '명단에 있는 사람이 명단을 고치는' self-service 가 아니다.
const DEV_ACCESS_NODE = 'dev_access';

export function fbSubscribeDevAccess(callback) {
  const r = ref(db, DEV_ACCESS_NODE);
  const handler = onValue(r, snap => {
    callback(snap.exists() ? (snap.val() || {}) : {});
  }, (e) => {
    // 3금지③ — 조용히 실패하지 않는다. 실패하면 빈 명단으로 보수적으로 간다(권한이 열리지 않음).
    console.error('[fbSubscribeDevAccess] 구독 실패', e);
    callback({});
  });
  return handler;   // 5.58-05 — onValue 가 돌려준 «풀기» 그대로(종전 off(r,'value',handler) 는 handler 가 콜백이 아니라 풀리지 않았고, 거절된 구독은 화면을 떠난 뒤에도 다시 걸렸다)
}

/**
 * 개발용 접근 부여/회수. **관리자만** 가능.
 * @param {string} actor  요청자 이름 (현재 로그인한 검수자)
 * @param {string} target 대상 이름
 * @param {boolean} on    true=부여 / false=회수
 * @returns {Promise<{ok:boolean, reason?:string}>}
 */
export async function fbSetDevAccess(actor, target, on) {
  const a = String(actor || '').trim();
  const t = String(target || '').trim();
  if (!a || !t) return { ok: false, reason: 'no_name' };
  try {
    // 권한 확인은 **서버 값을 다시 읽어서** 한다 — 화면 state 를 믿지 않는다.
    const guard = await fbGetAdminGuard();
    if (!isAdminName(guard, a)) return { ok: false, reason: 'not_admin' };
    if (on) {
      await set(ref(db, `${DEV_ACCESS_NODE}/${t}`), {
        name: t, grantedBy: a, grantedAt: Date.now(),
      });
    } else {
      await set(ref(db, `${DEV_ACCESS_NODE}/${t}`), null);
    }
    return { ok: true };
  } catch (e) {
    console.error('[fbSetDevAccess] 저장 실패', t, e);
    return { ok: false, reason: 'fb_error' };
  }
}

// ─── TallyOne 5.54: 임원진 자격 명단 (exec_view) ───────────────────────────────
//   보는 것은 수석과 같고 쓰는 것은 없다(staffList.isExecViewer·isExecOnly 주석). dev_access 와 같은 꼴 · 관리자만 고친다.
const EXEC_VIEW_NODE = 'exec_view';

export function fbSubscribeExecView(callback) {
  const r = ref(db, EXEC_VIEW_NODE);
  const handler = onValue(r, snap => {
    callback(snap.exists() ? (snap.val() || {}) : {});
  }, (e) => {
    // 조용히 실패하지 않는다 — 못 읽으면 빈 명단(임원진 없음 = 보는 범위가 넓어지지 않는다).
    console.error('[fbSubscribeExecView] 구독 실패', e);
    callback({}, true);   // 5.58-02: 둘째 값 = 못 받음(빈 명단을 «받음»으로 치지 않게)
  });
  return handler;   // 5.58-05 — onValue 가 돌려준 «풀기» 그대로(종전 off(r,'value',handler) 는 handler 가 콜백이 아니라 풀리지 않았고, 거절된 구독은 화면을 떠난 뒤에도 다시 걸렸다)
}

/** 임원진 자격 부여/회수. **관리자만** 가능(서버의 admin_guard 를 다시 읽어 확인). */
export async function fbSetExecView(actor, target, on) {
  const a = String(actor || '').trim();
  const t = String(target || '').trim();
  if (!a || !t) return { ok: false, reason: 'no_name' };
  try {
    if (isOwnerName(t)) return { ok: false, reason: 'owner' };   // 소유자는 임원진으로 묶지 않는다(감사 지적)
    const guard = await fbGetAdminGuard();
    if (!isAdminName(guard, a)) return { ok: false, reason: 'not_admin' };
    if (on && isAdminName(guard, t)) return { ok: false, reason: 'is_admin' };   // 관리자는 관리 화면을 쓰는 사람이라 임원진과 겹치지 않는다(감사 지적 — 먼저 관리자 권한을 거둔다)
    if (on) {
      await set(ref(db, `${EXEC_VIEW_NODE}/${t}`), { name: t, grantedBy: a, grantedAt: Date.now() });
    } else {
      await set(ref(db, `${EXEC_VIEW_NODE}/${t}`), null);
    }
    return { ok: true };
  } catch (e) {
    console.error('[fbSetExecView] 저장 실패', t, e);
    return { ok: false, reason: 'fb_error' };
  }
}

// ─── TallyOne 3.76: 인원 접근 온오프 (staffOff) ────────────────────────────────
//   오프인 이름은 검수앱에 들어오지도, 들어와 있던 채로 쓰지도 못한다(콘앱은 공개 — 이 노드를 보지 않는다).
//   ⛔ 고칠 수 있는 사람은 **관리자뿐**이고 **소유자와 본인은 끌 수 없다**(잠금 방지).
const STAFF_OFF_NODE = 'staffOff';
export function fbSubscribeStaffOff(callback) {
  const r = ref(db, STAFF_OFF_NODE);
  const handler = onValue(r, snap => {
    callback(snap.exists() ? (snap.val() || {}) : {});
  }, (e) => {
    // 3금지③ — 조용히 실패하지 않는다(로그). 이미 받은 명단은 **지우지 않는다** — 일시 오류로 오프인 사람의 차단이 풀리면 안 된다.
    //   처음부터 못 받았으면 App 의 기본값(빈 명단 = 아무도 안 막음)이 그대로라 기존 사용을 깨지 않는다.
    console.error('[fbSubscribeStaffOff] 구독 실패 — 마지막으로 받은 명단을 유지한다', e);
  });
  return handler;   // 5.58-05 — onValue 가 돌려준 «풀기» 그대로(종전 off(r,'value',handler) 는 handler 가 콜백이 아니라 풀리지 않았고, 거절된 구독은 화면을 떠난 뒤에도 다시 걸렸다)
}
/**
 * 접근 온오프. on=true → 접근 허용(노드 삭제) / on=false → 접근 차단.
 * @returns {Promise<{ok:boolean, reason?:string}>}
 */
export async function fbSetStaffOff(actor, target, off_, opt) {   // 5.44 opt.viaReq = 사용 요청 [승인]이 부름(그 밖의 열기는 «급할 때 직접 열기»로 요청 기록에 적는다)
  const a = String(actor || '').trim();
  const t = String(target || '').trim();
  if (!a || !t) return { ok: false, reason: 'no_name' };
  try {
    const guard = await fbGetAdminGuard();   // 권한은 서버 값을 다시 읽어 판정한다 — 화면 state 를 믿지 않는다
    if (!isAdminName(guard, a)) return { ok: false, reason: 'not_admin' };
    if (off_ && isOwnerName(t)) return { ok: false, reason: 'owner' };
    if (off_ && a === t) return { ok: false, reason: 'self' };
    if (off_) {
      await set(ref(db, `${STAFF_OFF_NODE}/${t}`), { name: t, by: a, at: Date.now() });
    } else {
      await set(ref(db, `${STAFF_OFF_NODE}/${t}`), null);
    }
    //  5.44: 대기 중이던 요청이면 그 기록 줄을 닫는다 — 열기는 «직접 열기», 막기는 «막기로 정리»(02b-C: 처리된 요청으로 센다)
    const waitRec = (opt && opt.viaReq) ? null : await _markReqDone('tally', t, a, off_ ? 'drop' : 'direct');
    const dropped = await _dropUseReqQuiet('tally', t);   // 5.42: 열거나 막으면 그 사람의 사용 요청 칸을 비운다(열린 사람이 대기에 남지 않고, 다시 막힌 사람은 새로 쓴다)
    if (!off_ && waitRec) await _directOkRow('tally', t, waitRec, a);   // 02b-4: 그 요청서에 토큰이 있으면 승인 알림 1통(수집기 같은 길)
    return dropped ? { ok: true } : { ok: true, reqLeft: true };   // 5.43: 칸 비우기가 두 번 다 실패하면 «성공»으로만 넘기지 않고 화면이 알리게 표시한다(5.42 검수 결함 ②)
  } catch (e) {
    console.error('[fbSetStaffOff] 저장 실패', t, e);
    return { ok: false, reason: 'fb_error' };
  }
}

/** 부분 갱신 (pwHash/salt 설정, devices/{id} 추가 등) */
export async function fbUpdateAdminGuard(patch) {
  try {
    return await guardPatch(patch || {});   // 5.52: 창구가 이름 표·신뢰 기기로 권한을 보고 쓴다
  } catch (e) {
    console.error('[fbUpdateAdminGuard] 저장 실패', e);
    return false;
  }
}

/** 신뢰 기기 해제 */
export async function fbRemoveAdminDevice(devId) {
  if (!devId) return false;
  try {
    return await guardPatch({ [`devices/${devId}`]: null });   // 5.52: 창구로
  } catch (e) {
    console.error('[fbRemoveAdminDevice] 삭제 실패', e);
    return false;
  }
}

/**
 * M6.10: 전체 데이터 백업 — Firebase 전체 루트를 JSON으로 export
 *   사용: 관리자만 (관리앱 «기타 › 백업»에서 부른다)
 *   결과: voyages, inspectors, shipBayDict, shipPolicies 등 전체 데이터
 */
export async function fbBackupAll() {
  //  5.52: DB 맨 위는 통째로 못 읽는다(admin_guard 를 닫았다) — 칸 이름을 창구에서 받아 하나씩 읽는다(admin_guard 는 백업에서 빠진다).
  const keys = await guardRootKeys();
  const out = {};
  for (const k of keys) { const snap = await get(ref(db, k)); if (snap.exists()) out[k] = snap.val(); }
  return out;
}


// ─── M6.17: 부두 좌표 공유 (검수원이 현장에서 등록) ───
// 노드: pier_coords/{PCTC|PNCT}
//   { lat, lng, name, registeredBy, registeredAt }
export async function fbSavePierCoord(code, coord) {
  if (!code || !coord) return null;
  const r = ref(db, `pier_coords/${code}`);
  await set(r, {
    ...coord,
    registeredAt: Date.now(),
  });
  return coord;
}

export function fbSubscribePierCoords(callback) {
  const r = ref(db, 'pier_coords');
  return onValue(r, (snap) => {
    callback(snap.val() || {});
  });
}

// V9.57(G14): fbGetPierCoords 삭제 — 저장소 전체 grep 참조 0 확인(구독형 fbSubscribePierCoords만 사용).


// ── V8.60 맛집 수첩 — 평택항 주변 식당 공유(foodSpots/{id}) ──
// 구조: {name, cat, tel, area, tags[], note, addedBy, ts, ratings:{검수사:1~5}, comments:{key:{by,text,ts}}}
export function fbFoodListen(cb) {
  const r = ref(db, 'foodSpots');
  const h = onValue(r, (snap) => {
    const v = snap.val() || {};
    cb(Object.fromEntries(Object.entries(v).filter(([k]) => !k.startsWith('_'))));
  }, () => cb({}));
  return h;   // 5.58-05 — onValue 가 돌려준 «풀기» 그대로(off 로는 풀리지 않았다)
}

export async function fbAddFoodSpot(spot, inspector) {
  const r = push(ref(db, 'foodSpots'));
  await set(r, { ...spot, addedBy: inspector || '', ts: Date.now() });
  return r.key;
}

export async function fbDeleteFoodSpot(id) {
  await remove(ref(db, `foodSpots/${id}`));
  logWork('맛집 지움', { voyageKey: '' });
}

// 5.41: 식당 고치기(검수원 누구나) — 바뀐 칸만 update(PATCH). 별점·한줄평·등록자·ts·checkedAt·status 는 건드리지 않는다.
//   patch 는 foodSpots.foodEditPatch 가 만들고, 여기 문지기(foodPatchClean)가 고칠 수 있는 칸만 남긴다. 지워진 식당이면 쓰지 않고 false.
export async function fbEditFoodSpot(id, patch) {
  const p = foodPatchClean(patch);
  if (!id || typeof id !== 'string' || id.startsWith('_') || !Object.keys(p).length) return false;
  const r = ref(db, `foodSpots/${id}`);
  const cur = await get(r);
  if (!cur.exists()) return false;
  await update(r, p);
  return true;
}

export async function fbRateFoodSpot(id, inspector, score) {
  if (!inspector) return;
  await set(ref(db, `foodSpots/${id}/ratings/${inspector}`), score);
  logWork('맛집 별점', { voyageKey: '' });
}

export async function fbCommentFoodSpot(id, inspector, text) {
  const r = push(ref(db, `foodSpots/${id}/comments`));
  await set(r, { by: inspector || '', text: String(text || '').slice(0, 100), ts: Date.now() });
}

// 시드 1회 주입 — foodSpots/{flag} 플래그로 중복 방지(여러 폰 동시 접속 대비 최소 방어).
// V8.61: flagKey 매개변수 — 시드 2차(_seeded_w2)도 같은 함수로 1회 주입.
export async function fbSeedFoodSpotsOnce(seeds, flagKey = '_seeded') {
  try {
    const flag = await get(ref(db, `foodSpots/${flagKey}`));
    if (flag.exists()) return false;
    await set(ref(db, `foodSpots/${flagKey}`), Date.now());
    for (const sd of (seeds || [])) {
      const { id, ...rest } = sd;
      await set(ref(db, `foodSpots/${id}`), { ...rest, addedBy: '시드', ts: Date.now() });
    }
    return true;
  } catch (e) { return false; }
}

// ── V9.18: 선박 소개 캐시 — AI로 1회 생성해 전 검수원 공유. ship_intros/{shipId} ──
export async function fbGetShipIntro(shipId) {
  if (!shipId) return null;
  const snap = await get(ref(db, `ship_intros/${shipId}`));
  return snap.exists() ? snap.val() : null;
}
export async function fbSaveShipIntro(shipId, text, by, sources = []) {
  if (!shipId || !text) return false;
  // 1.39-03: 저장 상한도 함께 올린다 — 본문이 길어졌는데 3000자에서 다시 자르면 같은 일이 반복된다.
  const rec = { text: String(text).slice(0, 8000), by: by || '', at: Date.now() };
  if (Array.isArray(sources) && sources.length) rec.sources = sources.slice(0, 5);
  await set(ref(db, `ship_intros/${shipId}`), rec);   // V9.18-01: 출처 링크 동봉
  return true;
}

// ── V9.25: 검증 모드(테스트 랩) — 검수확인 전체 취소 (성일님 전용 재검수 도구) ──
//   패치 빌더는 순수 함수로 분리해 실데이터 시뮬로 검증한다.
// V9.57(G14): 외부 참조 0 (내부 fbBulkCancelComplete에서만 호출) — export 제거, 내부 함수로 전환.
function buildBulkCancelPatch(records) {
  const patch = {};
  let actualCnt = 0;
  for (const [cn, r] of Object.entries(records || {})) {
    if (!r || typeof r !== 'object') continue;
    if (r.bay_actual !== undefined && r.bay_actual !== null && r.bay_actual !== '') {
      for (const f of ['bay_actual', 'row_actual', 'tier_actual', 'actual_at', 'actual_by']) {
        patch[`records/${cn}/${f}`] = null;
      }
      actualCnt++;
    }
  }
  return { patch, actualCnt };
}

export async function fbBulkCancelComplete(voyageKey, mode, { resetActuals = false } = {}) {
  assertCanWork('완료 일괄 취소');
  const base = `voyages/${voyageKey}/${mode}`;
  const compSnap = await get(ref(db, `${base}/completed`));
  const comp = compSnap.val() || {};
  const canceled = Object.keys(comp).length;
  const updates = { [`${base}/completed`]: null };
  let actualsReset = 0;
  if (resetActuals) {
    const recSnap = await get(ref(db, `${base}/records`));
    const { patch, actualCnt } = buildBulkCancelPatch(recSnap.val() || {});
    actualsReset = actualCnt;
    for (const [k, v] of Object.entries(patch)) updates[`${base}/${k}`] = v;
  }
  // 마감 플래그 해제 — 재검수 시 화면이 '마감됨'으로 남지 않도록
  updates[`voyages/${voyageKey}/info/${mode === 'loading' ? 'loadingDone' : 'dischargeDone'}`] = null;
  updates[`voyages/${voyageKey}/info/${mode === 'loading' ? 'loadingDoneAt' : 'dischargeDoneAt'}`] = null;
  await update(ref(db), updates);
  logWork('완료 일괄 취소', { voyageKey, mode, n: canceled });
  return { canceled, actualsReset };
}

// V9.37(판6): 수집기 즉시 처리 명령 — 5분 사이클을 기다리지 않고 그 항차만 지금 처리시킨다.
//   사용자가 받은 자료를 폴더에 넣은 직후 반영이 필요할 때(2026-08-01 XTPG 534W 손보완 사례).
//   수집기는 대기 중 30초마다 collector_commands 를 보고, 끝나면 collector_commands_done 에 결과를 남긴다.
export async function fbRequestProcessNow(vessel, voy, by = '') {
  const key = `${(vessel || '').toUpperCase()}_${(voy || '').toUpperCase()}_${Date.now()}`;
  await set(ref(db, `collector_commands/${key}`), {
    action: 'process_now', vessel: (vessel || '').toUpperCase(),
    voy: (voy || '').toUpperCase(), at: Date.now(), by: by || '',
  });
  return key;
}

// 3.73: 머스크 엠티 찾기 — 수집기에 «이 항차 엠티 리스트를 지금 만들어라» 명령. 앱은 리스트를 RTDB 에 직접 쓰지 않는다(수집기가 항차 폴더에 엑셀로 만든다).
//   키 = {항차키}__empty — 같은 항차를 연타해도 명령은 하나만 쌓인다. 결과는 collector_commands_done/{키}.
export async function fbRequestEmptyMake(voyageKey, by = '') {
  const vk = String(voyageKey || '').trim();
  if (!vk) throw new Error('항차 키가 없습니다');
  const key = `${vk}__empty`;
  await set(ref(db, `collector_commands/${key}`), { action: 'empty_make', vk, at: Date.now(), by: by || '' });
  return key;
}

export function fbSubscribeProcessDone(key, callback) {
  const r = ref(db, `collector_commands_done/${key}`);
  return onValue(r, (snap) => callback(snap.val() || null));
}

// 5.46 미르 → 솜이 세관 자료 부탁(somiAsk.js 가 부른다). 이미 부탁이 있으면 쓰지 않는다(여러 기기가 같이 돌아도 하나만) · 시간 제한.
//   솜이(검수사 PC)는 30초마다 somi_requests 를 읽어 PLISM·유니패스에서 받아 메일박스 선박 폴더에 넣고, 끝나면 somi_requests_done/{키}에 결과를 남기고 부탁을 지운다.
export async function fbAskSomi(voyageKey, need, xrayRecheck = false, extra = null) {
  const k = String(voyageKey || '').trim();
  const nd = (need || []).filter((x) => x === 'customs' || x === 'xray');
  if (!k || !nd.length) return false;
  const r = await _withTimeout(runTransaction(ref(db, `${SOMI_REQ_NODE}/${k}`), (cur) => {
    if (cur) return undefined;                       // 이미 부탁 중 — 솜이가 기다리는 중일 수 있다(nextAt)
    const body = xrayRecheck ? { need: nd, by: '미르', at: Date.now(), xrayRecheck: true } : { need: nd, by: '미르', at: Date.now() };
    if (extra && extra.listRecheck) { body.listRecheck = true; body.mfn = Number(extra.mfn) || 0; }   // 5.48 MFN 세관리스트 다시 받기
    return body;
  }), '미르→솜이 부탁');
  return !!(r && r.committed);
}
export async function fbGetSomiDone() {
  const snap = await _withTimeout(get(ref(db, SOMI_DONE_NODE)), '솜이 완료 기록 읽기');
  return (snap && snap.exists() && snap.val()) || {};
}

// ─── TallyOne 1.1: 클로드에게 메모 — /claude_inbox/{pushKey} 노드 ───
//   검수사가 작업 중 발견한 문제·요청을 앱에서 기록하면 클로드 세션이 나중에 읽어 처리한다.
//   콘앱 불편신고(feedback 노드)와 같은 계열이며 비용은 0원.
//   memo = { text, inspector, route, voyageKey, mode, appVersion, at, status:'new' }

// 메모 1건 저장 — 실패는 상위로 던진다. 호출부(ClaudeMemoModal)가 오프라인 큐로 보관한다.
//  ★ 3.0 미르 자체 학습 (TASK-2026-012) — 사전 mir_lexicon 구독·쓰기, 못 알아들은 말 mir_misses/{날짜} 기록.
//    검수사 «한번 답 못한 걸 다음에는 반복 안 하게» · «하루를 결산해서 미르가 답 못한 걸 모아서 클로드가 알려주는 것».
export function fbSubscribeMirLexicon(callback) {
  const r = ref(db, 'mir_lexicon');
  const handler = onValue(r, (snap) => { callback(snap.exists() ? (snap.val() || {}) : {}); });
  return handler;   // 5.58-05 — onValue 가 돌려준 «풀기» 그대로(종전 off(r,'value',handler) 는 handler 가 콜백이 아니라 풀리지 않았고, 거절된 구독은 화면을 떠난 뒤에도 다시 걸렸다)
}
export async function fbWriteMirLexicon(key, entry) {
  const k = String(key || '').replace(/[.#$/[\]]/g, '_').trim();
  if (!k || !entry) return false;
  await set(ref(db, `mir_lexicon/${k}`), { ...entry, at: entry.at || Date.now() });
  return true;
}
export async function fbLogMirMiss(rec) {
  if (!rec || !rec.q) return false;
  const day = aiDayKey(rec.at || Date.now());   // 4.86-02: 한국 시각 날짜 키 한 벌(aiCost.aiDayKey) — mir.js 가 같은 노드를 이 키로 쓴다
  const r = push(ref(db, `mir_misses/${day}`));
  const payload = {};
  for (const [k, v] of Object.entries(rec)) { if (v !== undefined && v !== null && v !== '') payload[k] = v; }
  await set(r, { ...payload, at: rec.at || Date.now() });
  return true;
}

export async function fbAddClaudeMemo(memo) {
  const r = push(ref(db, 'claude_inbox'));
  await set(r, { status: 'new', at: Date.now(), ...memo });
  return r.key;
}

// 최근 메모 목록 1회 조회(get) — at 역순(최신 먼저), 기본 30건
export async function fbGetClaudeMemos(limit = 30) {
  const snap = await get(ref(db, 'claude_inbox'));
  const all = snap.exists() ? snap.val() : {};
  return Object.entries(all || {})
    .map(([key, v]) => ({ key, ...(v || {}) }))
    .sort((a, b) => (b.at || 0) - (a.at || 0))
    .slice(0, limit);
}

// 메모 삭제 — 클로드가 처리 완료한 뒤 정리하거나, 검수사가 잘못 보낸 메모를 지울 때
export async function fbDeleteClaudeMemo(key) {
  if (!key) return;
  await remove(ref(db, `claude_inbox/${key}`));
}

// ─── TallyOne 1.3: 활동 로그 — activity_log/{YYMMDD}/{pushKey} ───
//   "검수원이 뭘 보려고 들어왔는지"를 남긴다(열람 자체가 데이터 — 사용자 확정 2026-08-03).
//   일 단위 버킷이라 30일 정리를 버킷 통삭제로 싸게 한다. 버킷 키·정리 판정은
//   activityLog.js(activityDayKey·pickExpiredActivityBuckets)가 단일 소스.

// 활동 1건 기록 — 호출부(activityLog.js logActivity)가 fire-and-forget으로 부른다.
export async function fbPushActivity(dayKey, payload) {
  const r = push(ref(db, `activity_log/${dayKey}`));
  await set(r, payload);
  return r.key;
}

// 5.66 한 일 한 줄 — 자리(id)를 정해 통째로 쓴다. 같은 줄을 두 번 보내도 한 줄이다(activityLog.logWork 가 부른다 · 재시도 포함).
export async function fbSetActivityRow(dayKey, id, row) {
  await _withTimeout(set(ref(db, `activity_log/${dayKey}/${id}`), row), '한 일 기록');
}

// 최근 N일 버킷 병합 조회 — at 역순(최신 먼저). 소유자 뷰어(ChiefDashboard 활동 로그)용.
export async function fbGetActivityDays(days = 7) {
  const now = Date.now();
  const dayKeys = [];
  for (let i = 0; i < days; i++) dayKeys.push(activityDayKey(now - i * 86400000));
  const snaps = await _withTimeout(Promise.all(dayKeys.map(k => get(ref(db, `activity_log/${k}`)))), '활동 기록 읽기');   // 5.44: 시간 제한(5.43 검수 ⑦)
  const out = [];
  snaps.forEach((snap, i) => {
    if (!snap.exists()) return;
    for (const [id, v] of Object.entries(snap.val() || {})) out.push({ id, day: dayKeys[i], ...(v || {}) });
  });
  return out.sort((a, b) => (b.at || 0) - (a.at || 0));
}

// 30일 지난 버킷 정리 — shallow로 키만 나열(fbListArchive와 같은 방식) 후 버킷째 remove.
//   소유자 화면(활동 로그 섹션) 진입 시 1회 호출. 실패 무해 — console.warn 1줄만 남긴다.
export async function fbCleanupActivityLog(keepDays = 30) {
  try {
    const res = await fetch(`${firebaseConfig.databaseURL}/activity_log.json?shallow=true`, { signal: tmoSignal(30000) });
    if (!res.ok) throw new Error(`shallow HTTP ${res.status}`);
    const keys = Object.keys((await res.json()) || {});
    const expired = pickExpiredActivityBuckets(keys, keepDays, Date.now());
    for (const k of expired) await remove(ref(db, `activity_log/${k}`));
    if (expired.length > 0) console.log(`[활동로그] ${keepDays}일 지난 버킷 ${expired.length}개 정리 완료`);
    return expired.length;
  } catch (e) {
    console.warn('[fbCleanupActivityLog] 정리 실패(무해)', e);
    return 0;
  }
}

// ─── 4.69: 접속 기록 — access_log/{YYMMDD}/{pushKey} (접근 오프 접속시도 · 콘앱 하루 첫 실행) ───
//   쓰기는 누구나(막힌 사람은 로그인 전이라 이름이 없다) — 읽기·정리·ON 전환은 소유자 화면에서만 부른다.
export async function fbPushAccess(dayKey, payload) {
  const r = push(ref(db, `access_log/${dayKey}`));
  await set(r, payload);
  return r.key;
}
export async function fbGetAccessLog(dayKeys, by) {
  assertOwner('접속 기록 보기', by);
  const keys = [...new Set((Array.isArray(dayKeys) ? dayKeys : []).filter((k) => /^\d{6}$/.test(String(k))))].slice(0, 70);
  const out = [];
  const snaps = await _withTimeout(Promise.all(keys.map((k) => get(ref(db, `access_log/${k}`)))), '접속 기록 읽기');   // 5.44: 시간 제한(5.43 검수 ⑦)
  snaps.forEach((snap, i) => {
    if (!snap.exists()) return;
    for (const v of Object.values(snap.val() || {})) if (v && typeof v === 'object') out.push({ ...v, day: keys[i] });
  });
  return out;
}
export async function fbCleanupAccessLog(keepDays = 60) {
  try {
    const res = await fetch(`${firebaseConfig.databaseURL}/access_log.json?shallow=true`, { signal: tmoSignal(30000) });
    if (!res.ok) throw new Error(`shallow HTTP ${res.status}`);
    const keys = Object.keys((await res.json()) || {});
    const expired = pickExpiredActivityBuckets(keys, keepDays, Date.now());
    for (const k of expired) await remove(ref(db, `access_log/${k}`));
    return expired.length;
  } catch (e) {
    console.warn('[fbCleanupAccessLog] 정리 실패(무해)', e);
    return 0;
  }
}

// ─── 5.38: 콘앱 허가 기기 — cone_allow/{기기} = { at, by, how:'seed'|'qr'|'code' } (소유자만 읽고 바꾼다) ───
//   검수사 2026-12-04 «새로 추가는 제가 승인한 사람만 쓸수있게 제폰 큐알로만». 콘앱(cone.html)의 문지기는 자기 칸이 있는지만 GET 으로 본다.
//   ⚠ 막기는 칸을 지운다 — 그 기기는 다음에 인터넷이 될 때 콘앱을 열면 막힌 화면을 본다. 쓰고 되읽어 맞는지 본다(조용히 넘기지 않는다).
export async function fbGetConeAllow(by) {
  assertOwner('콘앱 허가 기기 보기', by);
  const snap = await _withTimeout(get(ref(db, 'cone_allow')), '콘앱 허가 기기 읽기');
  const v = snap.exists() ? snap.val() : null;
  return v && typeof v === 'object' ? v : {};
}
export async function fbSetConeAllow(by, dev, on, how = 'qr') {
  assertOwner(on ? '콘앱 기기 허용' : '콘앱 기기 막기', by);
  const d = normConeDevInput(dev);
  if (!isConeDevId(d)) return { ok: false, reason: '기기인식번호가 올바르지 않습니다(영문·숫자 8~24자).' };
  const r = ref(db, `cone_allow/${d}`);
  if (on) await _withTimeout(set(r, { at: Date.now(), by: String(by || '').trim(), how: ['seed', 'qr', 'code', 'req'].includes(how) ? how : 'qr' }), '콘앱 기기 허용 저장');   // 5.42: 'req' = 사용 요청 승인
  else await _withTimeout(remove(r), '콘앱 기기 막기 저장');
  const back = await _withTimeout(get(r), '콘앱 허가 되읽기');
  const has = back.exists() && back.val() && typeof back.val() === 'object';
  if (has !== !!on) return { ok: false, reason: '저장 뒤 되읽은 값이 다릅니다 — 다시 시도하십시오.' };
  //  5.44: QR·기기 번호로 연 기기가 대기 중이던 요청이면 그 기록 줄에 «직접 열기» · 막으면 «막기로 정리»
  const waitRec = (on && how === 'req') ? null : await _markReqDone('cone', d, by, on ? 'direct' : 'drop');
  const dropped = await _dropUseReqQuiet('cone', d);   // 5.42: 열거나 막으면 그 기기의 사용 요청 칸을 비운다
  if (on && waitRec) await _directOkRow('cone', d, waitRec, by);   // 02b-4: 토큰이 있으면 승인 알림 1통
  return dropped ? { ok: true, dev: d } : { ok: true, dev: d, reqLeft: true };   // 5.43: 비우지 못했으면 화면이 알린다(5.42 검수 결함 ②)
}

// ─── 5.42: 사용 요청 — use_req/tally/{이름} · use_req/cone/{기기} (글·상태 판정은 useReq.js 한 벌) ───
//   검수사 2026-12-06 17:46 «꾸준히 사용할것을 약속하겠다는 글을쓴 검수원 명단과 콘앱인력의 고유코드 … 가 있어야 열어 줄수 있습니다» · 17:50 «요청화면에 승인 거부 버튼을 만들어주세요».
//   쓰기 — 막힌 사람은 자기 칸 하나만 쓴다(로그인 전이라 이름뿐이다). 읽기 — 막힌 사람은 자기 칸 하나만 구독하고, 목록 구독·승인·거부는 소유자만(assertOwner).
//   승인 = 지금의 접근 열기(fbSetStaffOff) · 콘앱 기기 열기(fbSetConeAllow)를 그대로 부르고 요청 칸을 지운다. 거부 = 칸을 st:'no' 로 남긴다(그 사람은 다시 쓸 수 있다).
//   ⚠ 쓰고 되읽어 맞는지 본다 · 쓰기·읽기마다 시간 제한(_withTimeout). RTDB 규칙은 안 바꾼다(규범).
//   5.43 — 비우기가 실패하면 한 번 더 해 보고, 그래도 안 되면 false 를 돌려 부른 쪽이 화면에 알린다(5.42 검수 결함 ② «유령 대기»).
async function _dropUseReqQuiet(kind, id) {
  const path = useReqPath(kind, id);
  if (!path) return true;   // 요청 자리를 만들 수 없는 이름·기기 — 지울 칸이 없다
  for (let i = 0; i < 2; i++) {
    try { await _withTimeout(remove(ref(db, path)), '사용 요청 칸 비우기'); return true; }
    catch (e) { console.warn(`[사용 요청] 요청 칸을 비우지 못했습니다(${i + 1}번째 · 열기·막기 저장은 끝났습니다)`, path, e); }
  }
  return false;
}
//  5.43 — 요청 칸이 놓인 자리 — 꼴 다른 열쇠(rawKey)를 주면 그 자리, 아니면 정리한 자리(5.42 검수 결함 ④)
function _useReqAt(kind, id, rawKey) {
  const raw = rawKey !== undefined && rawKey !== null && rawKey !== '' ? useReqRawPath(kind, rawKey) : '';
  return raw || useReqPath(kind, id);
}
/** 막힌 사람·막힌 폰이 자기 요청 칸 하나만 본다. cb(칸 또는 null) · 실패는 onErr(e) 로 알린다. */
export function fbSubscribeMyUseReq(kind, id, cb, onErr) {
  const path = useReqPath(kind, id);
  if (!path) { if (onErr) onErr(new Error('요청 자리를 정하지 못했습니다(이름·기기인식번호 꼴).')); return () => {}; }
  //  5.44: onValue 가 돌려준 «풀기» 함수를 그대로 돌려준다 — 종전 off(r,'value',handler) 는 handler 가 콜백이 아니라서 실제로 풀리지 않았다(5.43 검수 ⑦)
  return onValue(ref(db, path), (snap) => { const v = snap.exists() ? snap.val() : null; cb(v && typeof v === 'object' ? v : null); },
    (e) => { console.error('[사용 요청] 내 요청 칸 구독 실패', path, e); if (onErr) onErr(e); });
}
/** 요청서를 보낸다 — 약속 표시가 없으면 저장하지 않는다. 이미 대기 중이면 덮어쓰지 않고 그 칸을 돌려준다(두 건이 되지 않는다). */
export async function fbSendUseReq(input) {
  const b = buildUseReq(input, Date.now());
  if (!b.ok) return { ok: false, reason: b.reason };
  const r = ref(db, b.path);
  const cur = await _withTimeout(get(r), '사용 요청 읽기');
  const had = cur.exists() ? cur.val() : null;
  if (useReqState(had) === 'wait') return { ok: true, dup: true, rec: had };
  const carried = useReqCarryCut(had);   // 02b-3: 약속 위반으로 막혔던 사람이면 그 근거를 새 요청서에 싣는다(대기 중에도 안내가 남게)
  if (carried) b.rec.cut = carried;
  //  5.44 — 보낼 때마다 보관 기록에 한 줄을 새로 쌓는다(덮어쓰지 않음 · 약속 근거). 기록이 실패해도 요청은 보낸다(처리할 때 그 줄을 새로 적는다) — 콘솔에 남긴다.
  let lk = '';
  try {
    const lr = push(ref(db, useReqLogPath(b.rec.kind, b.rec.id)));
    await _withTimeout(set(lr, useReqLogLine(b.rec)), '사용 요청 기록 저장');
    lk = lr.key || '';
  } catch (e) { console.warn('[사용 요청] 보관 기록을 남기지 못했습니다 — 요청은 그대로 보냅니다(처리할 때 기록을 새로 적습니다)', e); }
  const rec = lk ? { ...b.rec, lk } : b.rec;
  //  02b-C — 칸 저장이 실패하면(시간 초과 포함) 방금 쌓은 기록 줄을 «void»로 닫는다 — 관리자에게 닿지 않은 요청을 «N번째»로 세지 않게
  const voidLine = async (why) => {
    if (!lk) return;
    //  02c-4: 방금 내가 쌓은 줄이고 아직 처리 결과(res)가 없을 때만 — 그 사이 처리된 줄(승인·거부 등)은 덮지 않는다
    //    읽고 고치기 사이에 관리자가 처리할 수 있으므로(PATCH 는 조건을 못 건다) 쓰기는 트랜잭션 — 그 줄이 아직 결과 없는 줄일 때만 바꾼다.
    //    실 SDK 는 캐시가 없으면 처음에 null 로 부른다 — null 이면 null 을 돌려 서버 값으로 다시 불리게 한다(그 자리에서 포기하면 서버를 안 본다).
    const lr = ref(db, `${useReqLogPath(b.rec.kind, b.rec.id)}/${lk}`);
    try {
      const cur0 = await _withTimeout(get(lr), '닿지 않은 기록 줄 읽기');
      const line = cur0.exists() ? cur0.val() : null;
      if (!line || typeof line !== 'object' || line.res) return;
      const doneAt = Date.now(), voidWhy = String(why).slice(0, 80);
      await _withTimeout(runTransaction(lr, (cur) => {
        if (cur === null) return null;   // 캐시 없음 — 서버 값으로 다시 불린다(서버에도 없으면 아무것도 안 쓴다)
        if (typeof cur !== 'object' || cur.res) return undefined;   // 그 사이 처리된 줄 — 덮지 않는다
        return { ...cur, res: 'void', doneAt, voidWhy };
      }), '닿지 않은 기록 줄 닫기');
    }
    catch (e2) { console.warn('[사용 요청] 닿지 않은 기록 줄을 닫지 못했습니다(세는 쪽은 처리 결과가 없는 줄을 세지 않는다)', e2); }
  };
  let v = null;
  try {
    await _withTimeout(set(r, rec), '사용 요청 저장');
    const back = await _withTimeout(get(r), '사용 요청 되읽기');
    v = back.exists() ? back.val() : null;
  } catch (e) { await voidLine((e && e.message) || e); throw e; }
  if (useReqState(v) !== 'wait' || Number(v.at) !== b.rec.at) { await voidLine('되읽은 값이 다름'); return { ok: false, reason: '저장 뒤 되읽은 값이 다릅니다 — 다시 보내 주십시오.' }; }
  return { ok: true, rec: v, logged: !!lk };
}
/** 소유자만 — 요청 목록 전체를 구독한다(관리앱 «출입»·헤더 👑 숫자). cb({ tally:{}, cone:{} }) */
export function fbSubscribeUseReqs(by, cb, onErr) {
  assertOwner('사용 요청 보기', by);
  return onValue(ref(db, USE_REQ_NODE), (snap) => { const v = snap.exists() ? snap.val() : null; cb(v && typeof v === 'object' ? v : {}); },
    (e) => { console.error('[사용 요청] 목록 구독 실패 — 마지막으로 받은 목록을 유지한다', e); if (onErr) onErr(e); });   // 5.44: 풀기 함수를 그대로(⑦)
}
/** 소유자만 — 요청 목록 전체를 한 번 읽는다(퇴사 처리가 그 이름의 대기 줄을 찾는다) */
export async function fbGetUseReqs(by) {
  assertOwner('사용 요청 보기', by);
  const snap = await _withTimeout(get(ref(db, USE_REQ_NODE)), '사용 요청 목록 읽기');
  const v = snap.exists() ? snap.val() : null;
  return v && typeof v === 'object' ? v : {};
}
/** 소유자만 — 승인. 검수원이면 접근을 열고(fbSetStaffOff), 콘앱이면 그 기기를 연다(fbSetConeAllow). 열기 저장이 요청 칸도 비운다.
 *   5.43 — rawKey = 칸이 실제로 놓인 열쇠(꼴 다른 열쇠도 지운다 · 결함 ④) · 이미 열린 콘앱 기기는 cone_allow 칸(how·at·by)을 덮지 않고 요청 칸만 지운다(결함 ①). */
export async function fbApproveUseReq(by, kind, id, rawKey) {
  assertOwner('사용 요청 승인', by);
  const path = useReqPath(kind, id);
  if (!path) return { ok: false, reason: '요청 자리가 올바르지 않습니다.' };
  const at = _useReqAt(kind, id, rawKey);
  const reqSnap = await _withTimeout(get(ref(db, at)), '사용 요청 읽기');   // 5.44: 열기 전에 요청 칸(토큰·기록 열쇠)을 읽어 둔다 — 열기 저장이 칸을 비운다
  const req = reqSnap.exists() ? reqSnap.val() : null;
  if (kind === 'cone') {
    const had = await _withTimeout(get(ref(db, `cone_allow/${useReqPath(kind, id).split('/').pop()}`)), '콘앱 허가 읽기');
    const already = had.exists() && had.val() && typeof had.val() === 'object';
    if (!already) {
      const r1 = await fbSetConeAllow(by, id, true, 'req');
      if (!r1 || !r1.ok) return { ok: false, reason: (r1 && r1.reason) || '기기를 열지 못했습니다.' };
    }
  } else {
    const r1 = await _withTimeout(fbSetStaffOff(by, id, false, { viaReq: true }), '접근 열기 저장');   // 접근 열기 저장 자체에는 시간 제한이 없다 — 승인 단추가 말없이 멈추지 않게 여기서 건다
    if (!r1 || !r1.ok) return { ok: false, reason: r1 && r1.reason === 'not_admin' ? '관리자만 사람을 열 수 있습니다.' : '저장 실패 — 네트워크를 확인하세요.' };
    const offBack = await _withTimeout(get(ref(db, `${STAFF_OFF_NODE}/${String(id).trim()}`)), '접근 열기 되읽기');
    if (offBack.exists() && offBack.val()) return { ok: false, reason: '저장 뒤 되읽어 보니 아직 막혀 있습니다 — 다시 시도하십시오.' };
  }
  for (const p of [...new Set([path, at])]) {
    const back = await _withTimeout(get(ref(db, p)), '사용 요청 되읽기');
    if (back.exists()) {   // 열기는 됐는데 요청 칸이 남았다(꼴 다른 열쇠·비우기 실패·이미 열린 기기) — 지우고, 그래도 남으면 알린다
      await _withTimeout(remove(ref(db, p)), '사용 요청 칸 비우기');
      const again = await _withTimeout(get(ref(db, p)), '사용 요청 되읽기');
      if (again.exists()) return { ok: false, reason: '열기는 되었지만 요청 줄을 지우지 못했습니다 — 다시 [승인]을 눌러 주십시오.' };
    }
  }
  //  5.44 — 보관 기록에 «승인» · 결과 알림(토큰이 있으면 칸을 st:'ok' 로 남겨 수집기가 알림 1통 뒤 지운다)
  const out = { ok: true };
  if (useReqState(req) === 'wait') {
    const now = Date.now();   // 02b-A: 칸과 기록 줄의 처리 시각을 한 번 잡아 같이 쓴다
    if (!(await _closeReqLog(kind, id, req, 'ok', by, now))) out.logLeft = true;
    if (isPushTok(req.tok)) {
      try {
        const okRow = approveUseReq({ ...req, kind, id: path.split('/').pop() }, by, now);
        await _withTimeout(set(ref(db, path), okRow), '승인 알림 표시 저장');
        const b2 = await _withTimeout(get(ref(db, path)), '승인 알림 표시 되읽기');
        if (!(b2.exists() && b2.val() && b2.val().st === 'ok')) out.pushLeft = true;
      } catch (e) { console.warn('[사용 요청] 승인 알림 표시를 남기지 못했습니다(그 폰에 알림이 가지 않습니다)', e); out.pushLeft = true; }
    }
  }
  return out;
}
/** 소유자만 — 거부. 그 사람·기기는 막힌 채이고 요청 칸은 st:'no' 로 남는다. 이미 대기가 아니면 건드리지 않는다.
 *   5.43 — rawKey 가 꼴 다른 열쇠면 거부 표시는 정리한 자리(막힌 화면이 읽는 자리)에 남기고 꼴 다른 칸은 지운다(결함 ④). */
export async function fbRejectUseReq(by, kind, id, rawKey) {
  assertOwner('사용 요청 거부', by);
  const path = useReqPath(kind, id);
  if (!path) return { ok: false, reason: '요청 자리가 올바르지 않습니다.' };
  const at = _useReqAt(kind, id, rawKey);
  const cur = await _withTimeout(get(ref(db, at)), '사용 요청 읽기');
  const had = cur.exists() ? cur.val() : null;
  if (useReqState(had) !== 'wait') return { ok: false, reason: '대기 중인 요청이 아닙니다(이미 처리되었거나 지워졌습니다).' };
  const r = ref(db, path);
  const now = Date.now();   // 02b-A: 칸과 기록 줄의 처리 시각을 한 번 잡아 같이 쓴다
  await _withTimeout(set(r, rejectUseReq({ ...had, kind, id: path.split('/').pop() }, by, now)), '사용 요청 거부 저장');
  const back = await _withTimeout(get(r), '사용 요청 되읽기');
  if (useReqState(back.exists() ? back.val() : null) !== 'no') return { ok: false, reason: '저장 뒤 되읽은 값이 다릅니다 — 다시 시도하십시오.' };
  const logged = await _closeReqLog(kind, id, had, 'no', by, now);   // 5.44: 보관 기록에 «거부»(거부 칸은 tok 을 그대로 두어 수집기가 알림 1통 · pushAt 표시)
  if (at !== path) {
    await _withTimeout(remove(ref(db, at)), '꼴 다른 요청 칸 지우기');
    const gone = await _withTimeout(get(ref(db, at)), '사용 요청 되읽기');
    if (gone.exists()) return { ok: false, reason: '거부는 적었지만 꼴이 다른 요청 칸을 지우지 못했습니다 — 다시 [거부]를 눌러 주십시오.' };
  }
  return logged ? { ok: true } : { ok: true, logLeft: true };
}

// ─── 5.44: 요청 기록 보관 — use_req_log/{kind}/{id}/{열쇠} (쌓기만 · 저절로 지우지 않는다 · 30일 정리 대상 아님) ───
//   검수사 2026-12-07 03:49 «그것이 약속근거라 보관이 되어야 합니다» · 03:51 «제가 나중에 막아도 요청서를 보여주고 약속위반이라 막았다는 증거 입니다.»
//   읽기는 소유자만(관리앱 «출입»을 열 때 한 번 · 막기 판을 열 때 한 번). 막힌 사람은 기록을 읽지 않는다 — 자기 요청 칸(use_req) 하나만 본다.
/** 요청 칸의 기록 줄에 결과를 적는다 — 기록 열쇠(lk)가 없으면(옛 칸·기록 실패) 그 요청서로 줄을 새로 쌓는다. 실패는 콘솔 + false */
async function _closeReqLog(kind, id, rec, res, by, now) {   // 02b-A: now = 부른 쪽이 칸에 쓴 처리 시각(없으면 지금)
  const lp = useReqLogPath(kind, id);
  if (!lp || !rec) return false;
  try {
    const done = useReqDone(res, by, Number(now) || Date.now());
    if (rec.lk && typeof rec.lk === 'string' && !/[.#$\[\]\/]/.test(rec.lk)) await _withTimeout(update(ref(db, `${lp}/${rec.lk}`), done), '요청 기록 처리 저장');
    else {
      //  기록 열쇠가 없는 칸(옛 칸·보낼 때 기록 실패) — 열쇠를 보낸 때(at)로 정해 같은 요청서는 늘 같은 줄이 되게 한다.
      //    저장이 시간 초과로 끊겼는데 실제로는 들어갔고 «출입»을 열 때 다시 적어도 줄이 둘이 되지 않는다(횟수가 맞게 · 02c-3).
      const at = Number(rec.at) || 0;
      const lr = at > 0 ? ref(db, `${lp}/q${Math.floor(at)}`) : push(ref(db, lp));
      await _withTimeout(set(lr, { ...useReqLogLine({ ...rec, kind, id: lp.split('/').pop() }), ...done }), '요청 기록 처리 저장');
    }
    return true;
  } catch (e) {
    console.warn('[사용 요청] 보관 기록에 처리 결과를 적지 못했습니다 — 다음에 «출입»을 열 때 다시 적습니다', lp, res, e);
    _queueLogFix({ kind, id: lp.split('/').pop(), rec, res, by: String(by || ''), now: Number(now) || Date.now() });   // 02c-3
    return false;
  }
}
//  02c-3 — 처리 결과를 기록에 못 적었으면 이 기기(소유자 폰)에 적어 두었다가 «출입»을 열 때 다시 적는다(횟수가 맞게). 같은 줄은 한 번만 둔다.
const LOGFIX_KEY = 'gm_usereq_logfix_v1';
function _readLogFix() {
  try { const v = JSON.parse(localStorage.getItem(LOGFIX_KEY) || '[]'); return Array.isArray(v) ? v : []; }
  catch (e) { console.warn('[사용 요청] 다시 적을 기록 목록을 읽지 못했습니다', e); return []; }
}
function _writeLogFix(list) {
  try { if (list.length) localStorage.setItem(LOGFIX_KEY, JSON.stringify(list.slice(-50))); else localStorage.removeItem(LOGFIX_KEY); }
  catch (e) { console.warn('[사용 요청] 다시 적을 기록 목록을 저장하지 못했습니다 — 이번 결과는 기록에 빠질 수 있습니다', e); }
}
const _logFixKey = (j) => `${j.kind}/${j.id}/${(j.rec && (j.rec.lk || j.rec.at)) || ''}`;   // 같은 줄은 한 번만 둔다
function _queueLogFix(job) {
  _writeLogFix([..._readLogFix().filter((j) => _logFixKey(j) !== _logFixKey(job)), job]);
}
/** 소유자만 — 못 적은 처리 결과를 다시 적는다(관리앱 «출입»을 열 때 · 보관 기록을 읽기 전에). 돌려줌 {done, left} */
export async function fbRetryUseReqLogFix(by) {
  assertOwner('요청 기록 다시 적기', by);
  const list = _readLogFix();
  if (!list.length) return { done: 0, left: 0 };
  //  목록을 먼저 비우지 않는다 — 적은 줄만 하나씩 뺀다(다시 적는 도중 화면을 닫아도 남은 것은 다음에 또). 또 실패하면 _closeReqLog 가 그 줄을 목록에 그대로 둔다.
  let done = 0;
  for (const j of list) {
    if (await _closeReqLog(j.kind, j.id, j.rec, j.res, j.by, j.now)) { done++; _writeLogFix(_readLogFix().filter((x) => _logFixKey(x) !== _logFixKey(j))); }
  }
  return { done, left: _readLogFix().length };
}
/** 대기 중이던 요청 칸을 열기·막기로 닫는다 — res 'direct'(급할 때 직접 열기) · 'drop'(막기로 정리). 대기였으면 그 칸을 돌려준다(실패해도 열기·막기는 막지 않는다 · 콘솔) */
async function _markReqDone(kind, id, by, res) {
  const path = useReqPath(kind, id);
  if (!path) return null;
  try {
    const cur = await _withTimeout(get(ref(db, path)), '사용 요청 읽기');
    const rec = cur.exists() ? cur.val() : null;
    if (useReqState(rec) !== 'wait') return null;
    const now = Date.now();
    await _closeReqLog(kind, id, rec, res, by, now);
    return { ...rec, _doneAt: now };
  } catch (e) { console.warn('[사용 요청] 열기·막기를 요청 기록에 적지 못했습니다', path, res, e); return null; }
}
/** 02b-4 — 대기 중이던 요청서를 «직접 열기»로 열었을 때 그 요청서에 토큰이 있으면 승인 칸(st:'ok')을 남겨 수집기가 승인 알림 1통(승인과 같은 길) */
async function _directOkRow(kind, id, rec, by) {
  if (!rec || !isPushTok(rec.tok)) return;
  const path = useReqPath(kind, id);
  try {
    const { _doneAt, ...base } = rec;
    await _withTimeout(set(ref(db, path), { ...approveUseReq({ ...base, kind, id: path.split('/').pop() }, by, _doneAt), how: 'direct' }), '직접 열기 알림 표시 저장');
  } catch (e) { console.warn('[사용 요청] 직접 열기 알림 표시를 남기지 못했습니다(그 폰에 알림이 가지 않습니다)', path, e); }
}
/** 소유자만 — 보관 기록 전부({tally:{이름:{열쇠:줄}}, cone:{…}}). 구독하지 않는다(한 번 읽기) */
export async function fbGetUseReqLog(by) {
  assertOwner('사용 요청 기록 보기', by);
  const snap = await _withTimeout(get(ref(db, USE_REQ_LOG_NODE)), '사용 요청 기록 읽기');
  const v = snap.exists() ? snap.val() : null;
  return v && typeof v === 'object' ? v : {};
}
/**
 * 소유자만 — 승인받았던 사람·기기를 다시 막은 일을 기록에 한 줄(why 'promise' 약속 위반 · 'plain' 그냥 · refKey 근거 요청 줄).
 *   약속 위반이면 그 사람·기기의 요청 칸에 까닭(근거 요청서 보낸 때·약속·남긴 말)을 남겨 막힌 화면이 보이게 한다. 막기 저장 뒤에 부른다.
 */
export async function fbCutUseReq(by, kind, id, why, refKey, refLine) {
  assertOwner('다시 막은 일 기록', by);
  const lp = useReqLogPath(kind, id), path = useReqPath(kind, id);
  if (!lp || !path) return { ok: false, reason: '자리가 올바르지 않습니다.' };
  const now = Date.now();
  const cr = push(ref(db, lp));
  await _withTimeout(set(cr, buildUseReqCut(by, why, refKey, now)), '막은 일 기록 저장');
  if (why === 'promise') {
    await _withTimeout(set(ref(db, path), useReqCutRow(kind, path.split('/').pop(), refLine, by, now)), '다시 막힌 까닭 저장');
    const back = await _withTimeout(get(ref(db, path)), '다시 막힌 까닭 되읽기');
    if (!(back.exists() && back.val() && back.val().st === 'cut')) return { ok: false, reason: '저장 뒤 되읽은 값이 다릅니다 — 막힌 화면에 까닭이 보이지 않을 수 있습니다.' };
  }
  const lb = await _withTimeout(get(cr), '막은 일 기록 되읽기');
  if (!lb.exists()) return { ok: false, reason: '막은 일 기록을 되읽지 못했습니다.' };
  return { ok: true, key: cr.key };
}
