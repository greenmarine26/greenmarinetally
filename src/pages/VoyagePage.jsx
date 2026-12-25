import React, { useState, useEffect, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { fbSaveTimedCrew, fbMergeCkBad, fbMarkMadeDone, fbMergeCancelSusp } from '../firebase.js';   // 5.39 fbMergeCkBad 검산 틀림 기록   // 5.22 시각이 붙은 교대
import { timedCrewText } from '../crewTimed.js';   // 5.68: 교대 저장 결과를 되읽는 글(엔진 답과 한 벌)
import CnText from '../components/CnText';   // 5.00-01: 컨 번호 한 벌 표기
import { sizeLenKnown } from '../tallyReport.js';   // 4.88: 규격 길이 한 벌
import { parseViewCommand } from '../planCommand.js';   // 2.87-02: 플랜 명령 판정 한 벌
import { publishMirCtx, flattenVoyages } from '../mir.js';   // 3.41: 떠 있는 미르가 읽을 «지금 열린 항차» 재료
import { mirThreadCommit, mirThreadAlive } from '../mir.js';   // 3.68 [mirThread]: 답 뒤 한 마디·«응/아니/됐어» — 탭 카드도 같은 대화 층
import { mirGotoRequest, mirGotoTake, mirGotoState, mirGotoFinish, MIR_GOTO_EVENT } from '../guideGoto.js';   // 4.40: 미르 [이동] — 자동 가이드를 그 베이로(요청을 꺼내 가는 자리)
import { answerOneRaw } from '../mir.js';   // 3.41: 답 고르기 한 벌
import { computeTallyData, sizeLenOf } from '../tallyReport.js';   // 3.41: 마감텔리 수치 창구 — 화면이 실어 준다
import { speakContainer, parseSpokenDigits, pickSpeechAlternative, speak, speakLong, stopSpeak } from '../voice.js';   // 2.65: speakLong — 브리핑 낭독   // 1.84-01: 양하 탭 통합검색(음성·자동 읽기)
import { KeySuspectLine, KeyUnknownBox, useKeyInfo, keyLoadStop } from '../components/KeySlotNotice.jsx';   // 5.64: 키자리 한 벌
import { keySuspectsOf, KEY_DOUBT_TAG } from '../keySlots.js';
import { voyageDoneAts, parseNaturalQuery, applyNLFilter, briefingVoiceLines, answerCraneCrew } from '../nlSearch.js';   // 3.8: answerCraneCrew — 호기별 검수원·작업량   // 2.65: briefingVoiceLines
import { summonMirIfCalled } from '../faceDock.js';   // 4.89: 검색줄에서 «미르야» 하면 미르 시트를 부른다(호출어 없는 말은 검색 그대로)
import { buildGangShift, gangBriefLines, answerGangShift } from '../chiefAnswers.js';   // 2.62: 조 단위 갱 배분 — 계산 한 벌
import GangStrip from '../components/GangStrip.jsx';   // 2.63: 카고플랜 조감 스트립   // 1.85-05: 질문한 탭에서 바로 답(인라인 즉답 카드) · 2.01: 브리핑·실번호 점검도 그 자리에서
import { departAtOf } from '../badgeRule.js';   // 5.17-01: 출항 임박 배너 — 홈과 같은 출항 시각 한 벌
import { prevPortLine } from '../prevPort.js';   // 5.74: 앞 항구 출항 한 줄
import { NO_PORTMIS, portMisFitOf, portMisMissText, portMisMissHow } from '../portMisCore.js';   // 5.69: 이 항차 신고인가 · 까닭 글(판정 한 벌)
import { matchPortMis, lookPortMis, shipIdentityOf } from '../portMisMatch.js';   // 2.78: PORT-MIS 호출 한 벌(베이매트릭스 신원)   // 4.55-02: shipIdentityOf — EDI 올리기가 선박 사전 콜사인을 같이 본다
import { getBayPairs } from '../twin.js';   // 2.01: 인라인 브리핑의 트윈 무게 예견
import { mirSee } from '../mir.js';   // 2.50-01: 미르가 순서를 부른다 — 못 보면 null 로 옛 미르에게 넘긴다
import { mirTone } from '../mir.js';   // ★ 2.57: 말투 출구 겹 — 세 화면 중 여기만 없어 같은 답이 딱딱하게 나왔다(SearchPanel:27 과 같은 방식)
import { useCarrierContacts, useShipSpeed } from '../useCarrierContacts.js';   // 1.89·1.93-01
import { Thermometer,
  ArrowDown, ArrowUp, Search as SearchIcon, ListChecks, MapPin,
  FileSpreadsheet, FileText, X, Download,
  Package as PackageIcon
} from 'lucide-react';
import {
  parseBAPLIE, parseAscFile, parseListExcel, isCancelListName, cancelListKind, removeCancelledFromMap, parseXrayList, loadSheetJS,
  isoToLabel, shipLuggageCount, diagLuggageCnsOf
, formatBerth, isValidBerth, getShipStatus, parsePortMisDateTime, _storage, computeShiftingMapCached, restowDisSigOf, ediMapFromRaw , tagForecastMarks, bayParityError, slotAdjacencyError, podZoneMismatch, predictShiftingFromVoyage, loadEdiIsDeparture, shiftingTruthCheck, solveHatchRows, dupSealMap, shiftingMapForDisplay, isSentenceQuery, sideCancelled, gangKeyFromWords, parseSpokenTimeMs, swapFixList, applySwapFix, swapFixGate, thruCnSetOf, isReeferIso, isReeferContainer, applySpecialMarks, shiftingListOf, shiftEvidenceOf, restowActualExtra, fmtShiftPos, fmtShiftTime, shiftSplitOf, isShiftOffPtk, ediShipVerdict} from '../utils.js';   // 4.55-02: ediShipVerdict — EDI 올리기 «다른 선박» 판정 한 벌   // 2.89: 컨 맞교환 한 벌   // 1.76: 배정표 이적 자가 대조 · 커버 역산   // 1.76-05: 실번호 중복 판정 단일 소스
import {
  fbSaveEdiContainers, fbSaveListRecords, fbSaveXrayList,
  fbSaveEdiRaw, fbGetEdiRaw,
  fbUpdateVoyageInfo, fbSaveSectionData,
  fbSaveShipStructure, fbGetShipStructure, fbAddShipVoyage, fbAddShipStats,
  fbSetActualPosition   // 4.26-03: 시퀀스 질문 카드를 걷어내 fbSetVoyageSeqMode·resolveSeqMode·fbSetShipSeqPref·fbGetShipSeqPref 를 여기서 안 쓴다.
  , fbSubscribeWorkReports, fbSetStowagePlan , fbSetSimple, fbSetVoyageGangs, fbSetVoyageWorkStart, fbSetVoyageCraneCrew, fbSetCrewPool, fbAddSwapFix, fbRemoveSwapFix} from '../firebase.js';   // 2.89: 컨 맞교환   // 1.87: 엠티실 범위 저장
import { extractShipInfo, analyzeShipStructure, compareStructures, augmentStructureWithBayDict, getShipBayDictData, getShipIdentity } from '../shipStructure.js';
// M4.4: CASP .def 런타임 파서 + 사용자 베이사전
import { analyzeDefFile, isCaspDefFile, analysisToBayDictEntry } from '../defParser.js';
import { addToUserBayDict } from '../data/userBayDict.js';
import ContainerList from '../components/ContainerList.jsx';
import ShiftAddBox from '../components/ShiftAddBox.jsx';   // 4.83: 선적 화면 «＋ 시프팅 추가»
import ValidationBox, { validationRowsOf, planCompareOf } from '../components/ValidationBox.jsx';
import SearchPanel from '../components/SearchPanel.jsx';
import BayViewWork from '../components/BayViewWork.jsx';
import { canWorkNow, isAdminUser, isAdminNow, activeChoiceName } from '../workChoice.js';
import { viewCraneNow, clearViewCrane, viewCraneEndWhy } from '../viewCrane.js';   // 5.76: 관리자 호기 보기
import { useViewCrane } from '../useViewCrane.js';
import ViewCraneBar from '../components/ViewCraneBar.jsx';
import OwnerWorkPick from '../components/OwnerWorkPick.jsx';
import { serverNow } from '../workShift.js';   // 5.23-02: 조 키는 서버 시각으로(감사 지적)   // 5.23-02: 검수사가 관리자로 «작업 시작»을 열면 작업자/관리자 선택   // 3.60: 조회만은 쓰는 단추를 안 그린다(3.55-01 규칙)
import EsealPhotoModal from '../components/EsealPhotoModal.jsx';
import { esealSheetHTML } from '../esealSheet.js';
import { esealPoolOf } from '../esealVoice.js';   // 3.71: 엠티실 구간 → 여섯 자리 실 목록 한 벌(음성 입력과 공용)
import { downloadEsealSheetXlsx } from '../components/EmptySealReport.jsx';   // 3.60-01: 공컨테이너 씰체결 작업 리스트 양식   // 3.60: 엠티실 기록지 사진 → 여섯 자리 실(검수사 2026-09-24)
import SheetPhotoModal from '../components/SheetPhotoModal.jsx';   // 3.58: 선적 기록지 사진 → 선적 자리(검수사 2026-09-22)   // 3.48: 베이뷰 작업 — «작업 시작» 탭 자리에 대신 그리는 전면 덮개(SearchPanel 인스턴스 하나)
import { isChief, canOpenChief, isExecOnly } from '../staffList.js';   // 5.54 임원진 — 관리·편집 자리 숨김
import { isOwnerName } from '../adminGuard.js';   // 4.31: 베이사전 진단은 수석 자료   // 2.36: 항차 미르도 수석 전용 통계는 가린다   // 2.36: 항차 화면에도 **같은 미르** — 검수사 «검색은 어디서든 같아야 합니다»
import BayPlan from '../components/BayPlan.jsx';
import StatsTab from '../components/StatsTab.jsx';
import BayDictVerifyWidget from '../components/BayDictVerifyWidget.jsx';
import ReportTab from '../components/ReportTab.jsx';
import XrayTab from '../components/XrayTab.jsx';   // 2.26: X-RAY 조회 + 세관봉인 확인서 인쇄
import ContainerDetailModal from '../components/ContainerDetailModal.jsx';
import useIsWide from '../useIsWide.js';
import WorkReportModal from '../components/WorkReportModal.jsx';
import ReportEditRow, { DeletedReports } from '../components/ReportEditRow.jsx';   // 4.46: 보고 고치기·지우기(보낸 사람만)
import { isReeferTarget } from '../reeferList.js';
import { EDI_EMPTY_FILL_KEYS, ediCoreEmpty, isoPickOog, getEquipNumber, reeferTempSummary, reeferTempOf, reeferTempExempt, isReeferCheckSkipped, isPyeongtaekPort, isOppositeDirRecord, listOtherPortDrops, ownDirCns, resolveShipKey, plausibleListWtKg, ediWtField, isKmtcShip, crewShiftKey, resolveCrewSides, craneBowSternOf, koJosa, isTransitByEdi, dropFilledBookingSlots, bookingFillOfSec, pickCarrierOp, pickDischargePol, listTypoTwins, ptkDischargeUnitsOf, markDischargeUnit, dischargeUnitBareRow, keepOnboardOf, keepConfirmedOf} from '../utils.js';   // 3.4: isKmtcShip — 고려해운 게이트 한 벌   // 1.23: plausibleListWtKg — 리스트 무게 톤 표기 보정(단일 소스)
import { _foreLoloOf, isoShown, mergeUploadSeal } from '../utils.js';   // 4.49: mergeUploadSeal — 올리기 병합의 실번호(세관 값이 큰 실 · 다른 자료 실 남김)   // 4.21: 내부 풀·엠티 표식을 정본 규격 글자로 보여 준다
import { mfnNote, mfnItemsOf, shiftCandidatesOf, mfnSwapSuspectsOf, swapSuspectRowsOf, mgnCountsOf } from '../utils.js';
import { useMinuteNow } from '../minuteClock.js';   // 5.43-01 02b: 분 시계 한 벌   // 4.58: 전체 옆 «(리스트 234 + MFN 44)»
import { withAssignOf, sealSameLoose } from '../utils.js';   // 4.88: sealSameLoose — 업로드 충돌 창 실번호 비교 한 벌 · 4.23-01 2차: 목록에서 연 컨에 그 기록의 맞교환·지정 자리 칸을 얹는다
import { forecastLegendOf } from '../utils.js';
import { APP_VERSION, isFullReefer, xraySealCheckOf } from '../utils.js';   // 5.73
import { listOnlyUnplacedOf, listOnlyCellTakenOf, canCompleteContainer } from '../utils.js';   // 5.29-01: 리스트만 선적 빈 칸 넣기 — 판정 한 벌(자동·수동 칩·베이뷰와 같은 답) · 통과분 문지기
import { fbPlaceAndCompleteLoading } from '../firebase.js';   // 5.29-01: 빈 칸 넣기 = 자리 + 선적 완료(한 번의 update)
import { canRecordWorkNow, equipGateText, myShiftNow } from '../workChoice.js';   // 5.29-01: 완료 문지기(컨 상세 선적확인과 같은 순서)
import { askRecordSwitch } from '../modeSwitch.js';
import ListPlaceModal from '../components/ListPlaceModal.jsx';
import { shiftWordOf, liveHoldOf, ckBadOf, termFixOf, termPlanLoadOf, ediGateForSave, listGateForSave, madeOnlyLeftOf, cancelSuspOf } from '../utils.js';   // 5.39: 검산 틀림·터미널 자료로 EDI 고침·리스트 개정 잇기(들어오는 문 한 벌)   // 5.23-05: 시프팅 상태 말 한 벌(확정이면 대수만)   // 5.12: 예보 카드를 플랜 별첨3·별첨2 모양으로
import { voyCore } from '../utils.js';   // 4.87-10: 항차 핵심번호 비교 한 벌
import DiagnosticsPanel from '../components/DiagnosticsPanel.jsx';
import { openMfnList } from '../mfnList.js';   // 4.58: MFN 목록 출력
import ShipIntroCard from '../components/ShipIntroCard.jsx';   // V9.18: 선박 소개·이름 유래
import ConflictReviewModal from '../components/ConflictReviewModal.jsx';
import ChoiceModal, { useChoice } from '../components/ChoiceModal.jsx';
import CraneAskHost from '../components/CraneAskHost.jsx';   // 4.85
import ShipPolicyModal from '../components/ShipPolicyModal.jsx';
import VoyageSummaryCard from '../components/VoyageSummaryCard.jsx';
import ExpectedTimeLine from '../components/ExpectedTimeLine.jsx';   // 4.01: 작업 시작 화면 맨 위 «예상 작업 시간»
import WorkClosingChecklist from '../components/WorkClosingChecklist.jsx';
import StowageReviewModal from '../components/StowageReviewModal.jsx'; // M6.14
import VoyFixWidget from '../components/VoyFixWidget.jsx'; // M6.46
import { runDiagnostics, diagListRowCount } from '../diagnostics.js';
import { reconcileSources } from '../sourceRecon.js';   // 5.49-04: 빈 FR 묶음 나머지(bundleRest) — 주의 박스를 닫았을 때
import { consumePodFocus, setPodFocus } from '../podFocus.js';   // 3.53: 홈 카드 알림 → 그 컨 상세로
import { REPORT_KIND_KO } from '../utils.js';   // 5.66 보고 이름 한 벌
import { logView, logQuerySettled, logWork, logOutput } from '../activityLog.js';   // TallyOne 1.3: 활동 로그(열람·조회 기록)
import { matchShipPolicy, applyPolicyToContainer, fbSubscribeShipPolicies, isLoloShipByPolicy } from '../shipPolicies.js';
import { isDeckPlanWorkbook, parseDeckPlanWorkbook, deckCoordMap } from '../rzorPlan.js';   // 4.04-02: deckCoordMap — 목록에 «덱_줄_칸» 좌표
import { buildRzorLoadingDeckPlan, rzorSeqSourceOf, rzorCraneBayOf } from '../rzorDeckPredict.js';   // 3.67: RZOR 선적 자동 덱플랜
import { exportCheckerPlanXlsx } from '../rzorPlanExcel.js';        // 3.67: 검수사 STOWAGE PLAN 엑셀 내보내기
import DeckPlanView from '../components/DeckPlanView.jsx';
import RzorSeqInput from '../components/RzorSeqInput.jsx';   // 5.37: RZOR 선적 입력(수석)
import { rzorSeqPlanOfVoyage } from '../rzorLoad.js';   // 5.37
import { deckPlanDate as _deckPlanDate } from '../components/PrintableDeckPlan.jsx';   // 4.04: 엑셀 제목·날짜는 출력 허브와 같은 한 벌
import MailboxFilePicker from '../components/MailboxFilePicker.jsx';   // V9.46: 메일함 폴더 직결
import { db } from '../firebase.js';
import { fbGetPendingDamage, fbPromotePendingDamage } from '../firebase.js';   // 2.03: 데미지 예약 승격
import { fbSubscribeVoyagePhotos } from '../firebase.js';   // 3.61: 사진 본체는 photos/{항차} 에서 따로
import { exportSectionToCSV } from '../components/CSVExport.jsx';
import { lazyScreen } from '../lazyScreen.jsx';   // 4.89 판 C: 출력 센터는 처음 열 때 받는다
const PrintHubModal = lazyScreen('출력 센터', () => import('../components/PrintHubModal.jsx'));   // 4.89: 출력 센터(베이 상세 인쇄 포함)는 처음 열 때 받는다
import { useBackLayer, takePendingDo } from '../backHandler.js';
import { useWorkNew, isWorkNew } from '../work2/workPick.js';
import { isAscHead } from '../autoRegApi.js';   // 5.65: TXT 로 온 ASC 머리 판정 한 벌
import { splitDroppedFiles, describeSplit } from '../dropRoute.js';   // 4.34: 등록 한 칸 — 놓은 파일을 세 칸으로 나눔   // 4.34: 자료 센터가 넘긴 «바로 할 일»
import TestLabModal from '../components/TestLabModal.jsx';   // V9.25: 검증 모드 — 성일님 전용
import ReeferMemoModal from '../components/ReeferMemoModal.jsx';
import { shipOpMapper, opFromListFileName } from '../data/tallyFormats.js';   // 3.60-21: 파일 이름 선사
import PrintableCargoPlanV2 from '../components/PrintableCargoPlanV2.jsx';   // 2.87-01: 미르가 «카고플랜 보여줘» 하면 이것만 띄운다   // TallyOne 1.8: 리퍼 온도 확인
import FindHome, { FindTabs, Sheet } from '../find2/FindHome.jsx';   // 5.73 «돌아오기와 찾기» 새 화면
import { startButtonOf, resultShapeOf, findHitsOf, findOtherOf, cnSearchOf } from '../find2/findCore.js';
import { noticesOf } from '../find2/noticeCore.js';
import { isScreenOn, subscribeScreens } from '../screenPick.js';
import { readBayLast } from '../lastPlace.js';
import { etaTextOf } from '../components/ExpectedTimeLine.jsx';
import { voyageSummaryOf } from '../components/VoyageSummaryCard.jsx';
import ScrollTopButton from '../components/ScrollTopButton.jsx';   // 2.82-02: 스크롤 긴 화면 TOP 버튼(공용 한 벌)
import KakaoLiveBox from '../components/KakaoLiveBox.jsx';
import { canSeeKakaoRoom } from '../kakaoLive.js';   // 5.35-01: 카톡 글은 소유자·클로드만   // 5.29: 수집기가 읽은 카톡 방 글

export default function VoyagePage({ onSpot = null, voyageKey, voyage, inspector, inspectors, portMisData = NO_PORTMIS, pilotForecast = {}, onGoHome, onModeChange, initModeOverride = null,
  /* ★ 2.87 (검수사 지시 2026-08-29) — «홈화면에서 물었으면 홈화면에서 보여주고 닫아도 홈화면이어야 합니다».
       홈 미르가 «플랜 보여줘» 하면 App 이 **주소를 바꾸지 않고** 홈 위에 이 화면을 덮어 띄운다.
       그때 mirPlan={what,bay} 이 들어온다 — 플랜만 보이면 되므로 그 화면의 자동 팝업은 재운다. */
  mirPlan = null, onMirPlanClose = null, resumeSpot = null, onResumed = null }) {   // 5.73 resumeSpot — 하던 자리로   // 4.22-04: voyages·heartbeat 는 작업 시작 탭의 통합 검색 창(2.36)에만 쓰여 그 창과 함께 뺐다 — 전 항차 질문은 떠 있는 미르(App MirFab)가 받는다
  // 양하/선적 모드 — 둘 다 있으면 토글, 하나만 있으면 자동
  // 1.94 (검수사 실측 SWSP — 선적 243 매칭까지 된 배가 들어가면 빈 양하부터 열림): 노드 껍데기가 아니라
  //   **실자료(ediContainers·records) 유무**로 판정한다 — 양하 없는 배는 선적이 바로 열린다.
  const _secCnt = (sec) => (sec ? Object.keys(sec.ediContainers || {}).length + Object.keys(sec.records || {}).length : 0);
  const hasDis = _secCnt(voyage?.discharge) > 0;
  const hasLoa = _secCnt(voyage?.loading) > 0;
  // 2.08-13 (검수사 확정 «문제는 자료가 없다고 열어 놓지 않아서 세관 리스트를 선적카드에 등록시키는
  //   오류가 발생됩니다» — DJCT 0222E 실측: 양하 EDI 미도착이라 양하 탭이 없어 세관 리스트를 올릴 곳이
  //   선적뿐이었다): **작업이 예정된 모드는 자료가 없어도 탭을 연다.** 근거 = 배정 수량(planDis/planLod)
  //   또는 항차번호(voy_d/voy_l). 진입 기본 모드는 종전대로 «자료 있는 쪽»(1.94-01) — 표시만 넓힌다.
  const _pd = Number(voyage?.info?.planDis || 0), _pl = Number(voyage?.info?.planLod || 0);
  const showDis = hasDis || _pd > 0 || !!voyage?.info?.voy_d;
  const showLoa = hasLoa || _pl > 0 || !!voyage?.info?.voy_l;
  // V8.81: 홈에서 양하/선적 막대로 연 경우 그 모드 우선 (route.mode 전달).
  // V8.82-01: 양하·선적이 둘 다 있으면 양하 우선 — 수집기가 선적 항차를 먼저 등록해 info.mode='loading'이
  //   박혀 있어도, 작업 순서(양하→선적)대로 양하부터 연다. 양하가 완료 표시된 항차만 선적으로 바로.
  const dischargeMarkedDone = !!(voyage?.info?.inspectorDone || voyage?.info?.dischargeDone);
  // 1.94-01 (검수사 실측 — 1.94 후에도 SWSP 가 양하로 열림): 한쪽만 자료가 있으면 **자료 있는 쪽이 info.mode 를 이긴다.**
  //   수집기가 등록 때 박은 info.mode='discharge' 폴백이 실자료 판정보다 앞서 있었다. info.mode 는 자료가 아예 없을 때만.
  const initMode = initModeOverride
    || (hasDis && hasLoa
      ? (dischargeMarkedDone ? 'loading' : 'discharge')
      : hasDis ? 'discharge'
        : hasLoa ? 'loading'
          : (voyage?.info?.mode || 'discharge'));
  const [mode, setMode] = useState(initMode);
  //  5.73 «돌아오기와 찾기» — 켠 기기에서만 첫 화면이 [찾기] 장(tab 'find'). 끄면 아래 모든 갈래가 종전 그대로다.
  const findOn = useSyncExternalStore(subscribeScreens, () => isScreenOn('find'), () => false);
  const findUi = findOn && !mirPlan;
  //  «하던 자리로» 로 들어온 첫 번 — 처음 값으로만 준다(효과로 다시 얹으면 되돌리기 효과에 지워진다). 베이뷰는 내 호기·기록 권한·내 베이 칸이 다 있을 때만, 아니면 [찾기] 장.
  const [back] = useState(() => (mirPlan || !resumeSpot || resumeSpot.opened || !isScreenOn('find') ? null : resumeSpot));
  const [start] = useState(() => {
    const sc = back && back.kind === 'go' ? back.screen : '';
    if (sc === 'bayview') {
      const last = readBayLast(voyageKey, back.mode || mode, inspector);
      return last && last.bay != null && canRecordWorkNow() && getEquipNumber() ? { tab: 'search', style: 'bayview', last } : null;
    }
    return ['lolo', 'bay', 'search'].includes(sc) ? { tab: sc } : null;
  });
  useEffect(() => { if (back && onResumed) onResumed(); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const [tab, setTab] = useState(() => (start ? start.tab : findUi ? 'find' : 'list'));
  useEffect(() => { setTab((t) => (findUi ? (t === 'list' ? 'find' : t) : (t === 'find' || t === 'more' || t === 'eseal' ? 'list' : t))); }, [findUi]);
  useEffect(() => { if (findUi && tab === 'xray' && mode === 'loading') setTab('find'); }, [findUi, tab, mode]);   // 5.73: X-RAY 는 양하의 탭 — 선적으로 바꾸면 [찾기]
  useEffect(() => { if (findUi) window.scrollTo(0, 0); }, [voyageKey]);   // eslint-disable-line react-hooks/exhaustive-deps -- 5.73: 새 화면은 맨 위부터(고르기 화면에서 내려간 채 넘어오면 양하·선적 칸이 가린다)
  const [findSearch, setFindSearch] = useState('');   // 배 화면을 오가도 치던 번호는 남는다
  const [findRead, setFindRead] = useState(true);     // 🔊 결과 읽어 주기([더보기] «소리»)
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [listSeed, setListSeed] = useState('');       // 여러 대 → 목록 보기: 검수 목록 검색칸에 넣어 준다
  const [bvResume, setBvResume] = useState(() => (start && start.last) || null);     // [작업 이어서] — 베이뷰에 넘기는 하던 베이·단
  //  ★ 5.23-02 — 검수사(소유자)만. 관리자로 이 배 «작업 시작» 탭을 열면 한 번 [작업자]/[관리자]를 묻는다(검수사 2026-11-24 20:55).
  //    작업자로 등록되면(isAdminNow false) 창은 저절로 닫힌다. [관리자]를 고르면 이 배·이 조 동안 이 기기에서 다시 묻지 않는다.
  const [ownerPick, setOwnerPick] = useState(false);
  const _opKey = `gmOwnerPick|${voyageKey}|${crewShiftKey(undefined, serverNow(), 0).key}`;   // 등록(AdminWorkStart·adminWorkOf)과 같은 서버 시각 한 벌
  useEffect(() => {
    if (tab !== 'search' || !voyageKey) return;
    let owner = false; try { owner = isOwnerName(inspector) && isAdminNow(); } catch (e) { console.warn('[5.23-02] 모드 판정 실패', e); }
    if (!owner) return;
    let seen = ''; try { seen = sessionStorage.getItem(_opKey) || ''; } catch (e) { console.warn('[5.23-02] 기억 읽기 실패 — 묻습니다', e); }
    if (seen !== 'admin') setOwnerPick(true);
  }, [tab, voyageKey, inspector, _opKey]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (ownerPick && !isAdminNow()) setOwnerPick(false); });   // 작업자로 등록돼 관리자가 아니게 되면 닫는다
  const closeOwnerPick = (how) => {
    if (how === 'admin') { try { sessionStorage.setItem(_opKey, 'admin'); } catch (e) { console.warn('[5.23-02] 기억 저장 실패 — 다음에 다시 묻습니다', e); } }
    setOwnerPick(false);
  };
  //  ★ 3.48 «베이뷰 작업» — 작업 시작 방식. 검수사 «작업 시작시 기존모드로 할것인지 새로운 베이뷰 모드로 시작할건지 선택할수있게».
  //    'classic'(종전 그대로) | 'bayview'(전면 덮개). 폰에 기억하되 항차 화면을 열 때는 기존 방식으로 시작한다 — 덮개가 저절로 뜨면 화면을 가린다.
  const [workStyle, setWorkStyle] = useState(() => (start && start.style) || 'classic');
  //  5.62 — 시작 보고를 마치면 그 모드 베이뷰를 저절로 연다(검수사 2026-12-22 «양하든 선적이든 베이모드로 봅니다» · «올려도 된다고 해주세요»). 값 = 저절로 연 모드. 닫거나 손으로 열면 비운다.
  const [bvAuto, setBvAuto] = useState(null);
  const [moreTabs, setMoreTabs] = useState(false);   // 1.84: 통계·결과 접이 메뉴(표시 전용) — 4.00: 업로드는 독으로 꺼냈다
  const [xrayPrintNow, setXrayPrintNow] = useState(false);   // 4.33: 출력센터 «X-RAY 리스트» — 숨긴 X-RAY 탭이 출력 단추를 한 번 눌러 준다
  //  ★ 4.34 — 자료 센터가 «이 선박·모드로 이 일을 해라» 를 넘기면 항차 화면이 열리자마자 그 일을 한다(허브 메뉴·탭 찾기 건너뜀). 끝나면 자료 센터로 돌아간다.
  const [hubAuto, setHubAuto] = useState(null);   // 'inspection'|'cargo'|'detail' — PrintHubModal autoAction
  const [dcBack, setDcBack] = useState(false);    // 자료 센터에서 바로 열었는가 — 닫으면 자료 센터로
  const [showPrintHub, setShowPrintHub] = useState(false);   // 4.00: 출력 센터(독의 「출력」 단추 · 베이 탭 「출력」 단추 · 한 곳)
  const [detailC, setDetailC] = useState(null); // 컨테이너 상세 (넓은 화면 = 우측 고정 칼럼 / 폰 = 바텀시트)
  //  5.73 새 작업 화면 — 보고 함수 자리 · 되돌리기 요청({cns, onDone}) · 켜짐
  const workNewOn = useWorkNew();
  const reportApi = useRef(null);
  if (!workNewOn) reportApi.current = null;
  const [undoReq, setUndoReq] = useState(null);
  const undoNext = useRef(null);
  const isWide = useIsWide();   // 2.18: **어디에 그릴지**를 JS 로 정한다 — 인스턴스는 하나(구독 중복 방지)
  const [procState, setProcState] = useState('');  // V9.37(판6): ⚡ 지금 처리 상태 ''|run|ok|fail|timeout
  const [procMsg, setProcMsg] = useState('');
  const [showWorkReport, setShowWorkReport] = useState(false);  // M3.5.6: 작업 보고 모달
  const [resumeReq, setResumeReq] = useState(null);   // 5.70-02: 자동 가이드 [재개 보고] 가 연 것 — 작업 보고 창을 재개 화면으로 연다
  useEffect(() => {
    const onResume = (e) => { const d = (e && e.detail) || {}; if (d.voyageKey !== voyageKey) return; setResumeReq({ mode: d.mode, equip: d.equip }); setShowWorkReport(true); };
    window.addEventListener('gm-open-resume', onResume);
    return () => window.removeEventListener('gm-open-resume', onResume);
  }, [voyageKey]);
  const [shipLib, setShipLib] = useState(null); // M3.0: 선박 라이브러리 (AI 컨텍스트용)
  // M3.5.4: 자동 진단 state (메인 컴포넌트에 두어야 useMemo에서 접근 가능)
  // M5.20: 기본값 false — 자동 진단 음성이 사용자 완료 음성을 cancel하지 않게.
  //   사용자가 필요 시 DiagnosticsPanel의 스피커 아이콘으로 켤 수 있음.
  //   배경: M5.19 listener fix 후 voyage 갱신 → DiagnosticsPanel useEffect 트리거 →
  //         600ms 후 진단 음성 호출 → speak()가 speaking=true 시 cancel() →
  //         사용자가 방금 시작한 "3050 완료" 음성이 끊김
  const [diagAutoSpeak, setDiagAutoSpeak] = useState(false);
  const [diagDismissed, setDiagDismissed] = useState(false);
  // M3.5.5: 선박 엠티 실 정책
  const [extraPolicies, setExtraPolicies] = useState({});
  const [policiesLoaded, setPoliciesLoaded] = useState(false);   // 4.42-01: 정책 목록을 받기 전에는 «정책 없는 배» 라고 판단하지 않는다
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [showSheetPhoto, setShowSheetPhoto] = useState(false);   // 3.58: 기록지 사진 넣기
  const [policyAsked, setPolicyAsked] = useState(false);
  // M4.9f 5단계 단순: 이동 진행 중 상태 (선적 모드 전용)
  //   { cn, fromBay, fromRow, fromTier } 또는 null
  //   pendingMove 설정 시 → 베이그리드 빈 셀 클릭 → 그 자리로 fbSetActualPosition
  const [pendingMove, setPendingMove] = useState(null);
  // TallyOne 2.89: 컨 맞교환(기록 교정) — 상대 컨 고르기 대기 + 방금 교환한 것 되돌리기
  const [pendingSwap, setPendingSwap] = useState(null);   // { cn, bay, row, tier }
  const [lastSwapFix, setLastSwapFix] = useState(null);   // { id, a, b }
  useEffect(() => { setPendingSwap(null); setLastSwapFix(null); }, [mode, voyageKey]);
  // M5.1 G: 작업 마감 체크리스트 모달
  const [closingOpen, setClosingOpen] = useState(false);
  // M5.1: 리스트 탭 필터 외부 제어 (마감 체크리스트 점프용)
  const [listFilter, setListFilter] = useState(null);
  /* ★ 2.85-01 — 미르가 «플랜 보여줘» 하면 여는 자리. **한 벌**로 두고 세 화면(ListTab·LoloTab·SearchPanel)이 쓴다.
       ⚠ 2.85 는 SearchPanel 에만 넣어 양하·선적 탭에서는 안 열렸다(실측).
       검수사 — «양하자리에 있으면 양하 것, 선적자리에서 말하면 선적 것» — 여는 것은 지금 탭 것이다. */
  /* ★ 2.87 (검수사 지시 2026-08-29) — «홈화면에서 물었으면 홈화면에서 보여주고 닫아도 홈화면이어야 합니다»
       종전엔 플랜을 열려고 **화면을 옮겼다**(탭 이동·항차 이동). 그래서 ① 리퍼 온도 모달 같은
       그 화면의 자동 팝업이 끼어들었고 ② 닫으면 있던 자리가 아니라 베이 탭에 남았다.
       ⇒ 이제 **아무 데도 안 간다.** 있던 화면 위에 플랜만 덮는다. 닫으면 그 자리 그대로다. */
  const [planOv, setPlanOv] = useState(null);   // {what:'bay'|'cargo', bay:number|null} | null
  /* ★ 4.89 (4.88-01 라이브 확인 — PCSZ 2634E 양하 화면에서 «선적(STOWAGE)PLAN» 을 쳤는데 양하 PLAN 이 열리고 답은 «선적 … 열었어요») —
       부르는 쪽(SearchPanel·InlineAnswerCard·GlobalSearchPage·MirFab)은 말에서 고른 mode 를 넘기는데 여기서 버렸다.
       ⛔ 화면 mode(setMode)는 건드리지 않는다(4.89 감사 막음 1) — 바꾸면 App 이 users/{이름}/lastMode 를 쓰고(수석판·홈이 반대 작업으로 표시),
          SearchPanel 이 수동 베이·단을 지우고 활동을 다시 쓰며, 맞교환 대기도 지워진다.
       ⇒ 말한 쪽이 지금과 다르면 덮개만 그 mode 로 — 홈에서 부를 때(App mirPlan)와 같은 길로 이 항차를 그 mode 로 한 번 더 그려 플랜만 띄운다(planOv.mode).
          닫으면 덮개만 걷히고 이 화면의 상태는 하나도 바뀌지 않는다. 말에 양하/선적이 없으면(카고플랜·스테이지) 지금 화면 쪽. */
  const modeNowRef = useRef(mode); modeNowRef.current = mode;
  const _mirOpenPlan = React.useCallback(({ what, bay, mode: want }) => {
    /* BayPlan 은 마운트하며 이 신호를 읽는다 — 오버레이를 켜기 **직전**에 세운다(같은 tick). */
    try { stopSpeak(); } catch (e) { /* 3.41-01: 플랜을 열 때 쌓인 발화(되묻는 말)를 끊는다 — 검수사 «화면을 연 후에 한참 있다가 말을 함» */ }
    try {
      if (bay != null) window.__mirGoBay = bay;   // 4.00: __mirOpenCargo 신호는 걷었다 — 카고플랜은 아래 _planOverlay 가 직접 띄운다(받는 쪽이 없어 다음 베이 탭에서 혼자 뜨던 자리)
    } catch (e) { /* 전역 신호 설정 실패는 무해 */ }
    const cur = modeNowRef.current;
    const m = (want === 'loading' || want === 'discharge') ? want : null;
    if (m && m !== cur) setPlanOv({ what, bay: bay == null ? null : bay, mode: m });   // 4.89: 다른 쪽은 덮개만 그 mode 로(화면 mode 그대로)
    else setPlanOv({ what, bay: bay == null ? null : bay });
  }, []);
  useEffect(() => {
    const d = takePendingDo(voyageKey);
    if (!d) return;
    setDcBack(true);
    if (d.action === 'inspection' || d.action === 'cargo' || d.action === 'detail') { setHubAuto(d.action); setShowPrintHub(true); }
    else if (d.action === 'xray') setXrayPrintNow(true);
    else if (d.action === 'reg') setTab('data');
    else if (d.action === 'eseal') setTab('list');
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const _backToCenter = () => { if (dcBack) { try { window.location.hash = '#/data'; } catch (e) { /* 주소 못 바꾸면 이 화면에 남는다 */ } } };
  /* 홈에서 물은 경우 — App 이 mirPlan 을 넘긴다. 마운트하자마자 그 플랜을 덮는다. */
  useEffect(() => {
    if (!mirPlan) return;
    //  3.41-01: 여기서는 발화를 끊지 않는다 — 떠 있는 미르가 «열었어요» 를 말한 직후 이 effect 가 돌아, 끊으면 그 말이 지워진다(감사 jsdom 실측).
    try {
      if (mirPlan.bay != null) window.__mirGoBay = mirPlan.bay;
    } catch (e) { /* 전역 신호 설정 실패는 무해 */ }
    setPlanOv({ what: mirPlan.what, bay: mirPlan.bay == null ? null : mirPlan.bay });
  }, [mirPlan]);
  /* 닫기 — 홈에서 물었으면 **홈으로** 돌려주고(이 화면째 걷힌다), 항차 화면에서 물었으면
     덮개만 걷어 있던 탭 그대로 남긴다. 어느 쪽이든 화면이 옮겨 가지 않는다. */
  const _closePlanOv = React.useCallback(() => {
    setPlanOv(null);
    if (mirPlan && onMirPlanClose) onMirPlanClose();
  }, [mirPlan, onMirPlanClose]);
  /* ★ 2.86 — 홈(수석 대시보드) 미르가 «플랜 보여줘» 하면 그 배로 넘어오면서 신호를 남긴다.
       여기서 받아 **베이 탭을 연다**(카고플랜은 BayPlan 이 이어받는다).
     ⚠ 신호는 한 번만 쓰고 지운다 — 안 지우면 이 항차에 올 때마다 베이 탭이 열린다. */
  useEffect(() => {
    try {
      /* 2.87: 옛 판이 남긴 신호는 **지우기만** 한다 — 이제 플랜은 이동이 아니라 오버레이로 연다.
         (지우지 않으면 이 항차에 올 때마다 베이 탭이 저 혼자 열린다) */
      if (window.__mirOpenBayTab) { window.__mirOpenBayTab = 0; }
    } catch (e) { /* 못 열어도 화면은 그대로 */ }
  }, []);
  const [relayQ, setRelayQ] = useState('');   // 1.84-01: 양하 탭 검색창의 문장 질문을 「작업 시작」 탭으로 릴레이   // 1.84: 기본 미선택 — 목록은 칩을 눌러야 연다(검수사 확정)
  // 4.26-03: 「풀 컨테이너 시퀀스 작업입니까?」 카드·칩과 선박 기억(ship_prefs) 추천을 걷어냈다 — 검수사 2026-10-14 «이화면을 없애주세요 기본은 전체 시퀀스로 갑니다 … 일일이 지정하기 힘듭니다».
  //   답이 없는 항차는 firebase 자리 게이트가 «전체 시퀀스»로 본다(fbReassignContainerPosition).

  // 선박 정책 Firebase 구독
  useEffect(() => {
    const unsub = fbSubscribeShipPolicies(db, (data) => { setExtraPolicies(data || {}); setPoliciesLoaded(true); });
    return () => { try { unsub && unsub(); } catch (e) { console.warn('[선박정책] 구독 해제 실패', e); } };  // V9.57: 조용한 실패 금지
  }, []);

  useEffect(() => { onModeChange?.(mode); }, [mode]);

  //  ★ 2.66-01 (검수사 «다 지우고 이번항차 전량 캔슬이 표기 되어야 합니다»):
  //    배정목록이 이 쪽 0 이면 이 화면은 **아무것도 안 보여준다** — 요약·시퀀스·목록·검증·예상EDI 전부.
  //    ⚠ 이 파일은 컴포넌트가 여럿이다 — 이 상수는 **VoyagePage 안**에 있어야 한다(2.50-01 교훈:
  //      ListTab 안에 두면 voyage 가 없어 렌더가 통째로 죽는다. 실제로 한 번 밟았다).
  const _sideCanc = sideCancelled(voyage?.info, mode);



  // TallyOne 1.3: 열람 기록 — 항차 진입·탭 전환·모드 전환마다 1건.
  //   같은 대상(voyageKey+mode+tab) 30초 안 중복은 activityLog가 생략한다.
  useEffect(() => {
    if (mirPlan) return;   // 4.89 재감사: PLAN 덮개로 한 번 더 그린 화면은 열람이 아니다 — activity_log 에 반대 쪽 «열람»을 남기지 않는다
    logView({ route: 'voyage', voyageKey, mode, tab });
  }, [voyageKey, mode, tab]);   // eslint-disable-line react-hooks/exhaustive-deps

  // M3.0: 항차 IMO로 선박 라이브러리 로드 (AI에게 이전 항차 패턴 컨텍스트 제공)
  // 1.26: **IMO 가 없으면 콜사인으로 찾는다.** 항차 info 에 imo·callsign 이 아예 없는 배가 있다
  //   (OBWH 2707E 실측 — info 에 vsl 뿐). 그러면 shipLib 이 늘 null 이라 본선 구조(베이·슬롯)와
  //   실적(항차수·선적 누계)을 **앱이 들고도 못 썼다.** ships 노드 키는 콜사인인 경우가 많고
  //   (ships/D5MO4 = OBWH), 그 콜사인은 베이사전에 있다.
  //   검수사 질문 "몇 대까지 선적이 가능한가요?" 에 답하려면 이 연결이 있어야 한다.
  useEffect(() => {
    const info = voyage?.info || {};
    let cancelled = false;
    const tryKeys = [];
    if (info.imo) tryKeys.push(info.imo);
    if (info.callsign) tryKeys.push(info.callsign);
    // 베이사전에서 콜사인 보강 — 선박코드(vsl)로 찾는다.
    const code = String(info.vsl || '').toUpperCase().trim();
    if (code) {
      const d = getShipBayDictData(info.imo, info.vslFull || code, { vslFull: info.vslFull });
      if (d?.callsign) tryKeys.push(d.callsign);
      tryKeys.push(code);
    }
    if (!tryKeys.length) { setShipLib(null); return; }
    (async () => {
      for (const k of tryKeys) {
        try {
          const data = await fbGetShipStructure(k);
          // structure 가 실제로 있는 것만 채택 — 빈 껍데기는 넘긴다.
          if (data && (data.structure || data.stats)) { if (!cancelled) setShipLib(data); return; }
        } catch { /* 다음 키로 */ }
      }
      if (!cancelled) setShipLib(null);
    })();
    return () => { cancelled = true; };
  }, [voyage?.info?.imo, voyage?.info?.callsign, voyage?.info?.vsl]);

  // M6.39: 항차 진입 시 voy_d/voy_l 자동 복구 — 사용자 액션 0
  //   ediContainers의 첫 컨테이너에서 c.voy 추출 → voy_d/voy_l 자동 백필
  //   목적: 이전에 잘못 저장된 voy_d/voy_l을 EDI 재업로드 없이 자동 정정
  //   조건: c.voy가 있는 경우 (M6.39 이후 업로드된 EDI는 c.voy 메타 포함)
  useEffect(() => {
    if (!voyage?.info || !voyageKey) return;
    const info = voyage.info;
    const patch = {};

    // M6.46: 자동 복구 정책 변경
    //   - EDI의 c.voy로 voy_d/voy_l 덮어쓰기 ❌ (송신측 voy일 수도 있음 — 인천 등에서 양하 EDI 줄 때 자기네 선적 voy 포함)
    //   - 사용자가 항차 생성 시 입력한 voy (mode 일치) 신뢰
    //   - voy_d/voy_l 비어있는 케이스만 자동 채우기 시도
    //
    //   양하 EDI 있고 voy_d 비어있음:
    //     - mode='discharge'이면 voyage.info.voy = 양하 voy → voy_d로 백필
    //     - mode!='discharge'이면 voyage.info.voy = 다른 mode voy → 자동 백필 안 함 (사용자 입력 필요)
    const dischConts = Object.values(voyage?.discharge?.ediContainers || {});
    if (dischConts.length > 0 && !info.voy_d) {
      if (info.mode === 'discharge' && info.voy) {
        patch.voy_d = info.voy;
      }
      // mode !== 'discharge' 케이스는 자동 백필 안 함 — 자료 탭 정정 UI에서 사용자 입력
    }

    const loadConts = Object.values(voyage?.loading?.ediContainers || {});
    if (loadConts.length > 0 && !info.voy_l) {
      if (info.mode === 'loading' && info.voy) {
        patch.voy_l = info.voy;
      }
    }

    if (Object.keys(patch).length > 0) {
      fbUpdateVoyageInfo(voyageKey, patch).catch(e => console.error('[voy 자동 복구]', e));
    }
  }, [voyageKey, voyage?.discharge?.ediContainers, voyage?.loading?.ediContainers]);

  if (!voyage) {
  return (
      <div className="max-w-3xl mx-auto px-3 py-10 text-center">
        <div className="text-dim-300">항차를 찾을 수 없습니다</div>
        <button onClick={onGoHome} className="mt-4 px-4 py-2 bg-ink-800 rounded text-sm">홈으로</button>
      </div>
    );
  }

  const sec = voyage[mode] || {};
  const ediMap = sec.ediContainers || {};
  // TallyOne 1.11: 이 화면 몫의 리스트만 본다 — POL/POD 로 **반대 방향이 확정된** 레코드는 뺀다.
  //   항차번호가 방향까지 같은 배(N_N 타입)는 메일함 폴더가 하나라 양하·선적 리스트가 섞여 들어와,
  //   양하 records 에 선적분이 얹혀 있었다(SWSP 2606N: 371 + 407 = 778 로 표시, 2026-08-06 실측).
  //   유입은 autoRegApi·handleListUpload 에서 막지만, **이미 저장된 오염분**은 여기서 걸러야
  //   컨 목록·평택 판정·요약이 함께 바로잡힌다. 근거 없는 레코드(POL/POD 없음)는 그대로 둔다.
  const recMapRaw = sec.records || {};
  const recMap = useMemo(() => {
    const own = ownDirCns(recMapRaw, mode);
    if (own.length === Object.keys(recMapRaw).length) return recMapRaw;   // 오염 없음 — 원본 그대로(참조 유지)
    const out = {};
    own.forEach(cn => { out[cn] = recMapRaw[cn]; });
    return out;
  }, [recMapRaw, mode]);
  const xrayMap = sec.xrayList || {};
  const xraySeals = sec.xraySeals || {};
  const compMap = sec.completed || {};
  //  5.73 «지금 여기» — 새 화면을 켠 폰에서만 App 이 onSpot 을 준다. 내 마지막 완료 시각이 «마지막 확인» 이 된다(터미널이 채운 완료는 by 가 비어 안 섞인다).
  const myDoneAt = onSpot ? Object.values(compMap).reduce((m, v) => (v && v.by === inspector && Number(v.at) > m ? Number(v.at) : m), 0) : 0;
  useEffect(() => {
    if (!onSpot || mirPlan || !voyageKey || viewCraneNow()) return undefined;   // 5.76: 보기만 하는 동안의 자리는 «지금 여기»에 남기지 않는다
    const screen = tab === 'search' && workStyle === 'bayview' ? 'bayview' : ['search', 'bay', 'lolo'].includes(tab) ? tab : 'list';
    const put = () => onSpot({ voyageKey, mode, screen, vsl: voyage?.info?.vsl || '', doneAt: myDoneAt });
    put();
    window.addEventListener('equipChanged', put);
    return () => window.removeEventListener('equipChanged', put);
  }, [onSpot, voyageKey, mode, tab, workStyle, myDoneAt]);   // eslint-disable-line react-hooks/exhaustive-deps
  // V8.98-01: 쉬프팅(재적부) — raw EDI 원문 기반 대조 (ediContainers엔 통과화물 없음, MAMP 실측).
  // TallyOne 1.27(검수사 확정 2026-08-08): 선적 EDI 는 **작업 결과물**이라 그걸 기다리면 늦다.
  //   *"홀드 양하를 하려면 커버를 열어야 하는데, 그 컨테이너들을 치워야만 알 수 있습니다."*
  //   → 두 EDI 대조가 비면 **양하 EDI 하나로 예측**한다(utils.predictShifting · 현측 커버 규칙).
  //     선적 EDI 가 오면 대조값이 채워지고 그쪽이 자동으로 우선한다 — 예측은 그때까지의 다리다.
  // 2.98-12: 베이사전(커버 경계)이 예측보다 늦게 오면 예측이 등분·현측 근사로 돌아 유령 시프팅을 만든다.
  //   실측 NSDC 2608N — 사전엔 hatchRows(좌4/우5)가 8-13부터 있는데, 부팅 직후 예측이 사전 없이 돌아
  //   «쉬프팅 16»(BAY10 짝수열 12 + BAY22 00열 4, 전부 통과화물)이 화면에 남았다. 1.45 lane 과 같은 처방.
  const [dictTick, setDictTick] = useState(0);
  useEffect(() => {
    const f = () => setDictTick((t) => t + 1);
    window.addEventListener('gm-fbdict', f);
    return () => window.removeEventListener('gm-fbdict', f);
  }, []);
  const shiftingMap = useMemo(
    () => {
      // 2.08-15: 확정∨예측 폴백은 utils 한 벌(shiftingMapForDisplay)로 — 배정표 확정 이적 0이면
      //   예측을 대수에서 빼되 «의심 자리»는 _meta.suspects 로 넘어와 화면이 커버 영역을 알린다.
      return shiftingMapForDisplay(voyageKey, voyage);
    },
    //  3.44: 선사 시프팅 목록(restowList)이 들어오면 다시 본다.
    [voyage?.restowList?._meta?.at, Object.keys(voyage?.restowList || {}).length,
     voyage?.discharge?.raw?.edi?.uploadedAt, voyage?.loading?.raw?.edi?.uploadedAt,
     voyage?.discharge?.raw?.edi?.sizeBytes, voyage?.loading?.raw?.edi?.sizeBytes, voyageKey,
     voyage?.info?.lane, dictTick, voyage?.keepOnboard, voyage?.shiftManual, restowDisSigOf(voyage),   // 4.82: 수동 시프팅 표기 · 1.45: 항로가 나중에 등록돼도 예측을 다시 계산 · 2.98-12: 사전 도착도 · 4.48: 본선 잔류 예보
     //  ★ 3.53-02(감사 지적 [중대]) — 배정표 이적·작업 상태가 되돌림 판정을 바꾼다. 이 둘이 의존성에
     //    없으면, 수집기가 berthShift 를 넣거나 planned→working 이 되는 **바로 그 순간** 베이플랜은
     //    되돌린 그림을 그리는데 시프팅 패널만 옛 값에 머문다(한 화면에서 두 판정이 갈린다).
     voyage?.info?.berthShift, voyage?.info?.terminalStatus,
     voyage?.catosPlan?.at]   // 5.23: 시프팅 예정(터미널 계획)이 들어오거나 바뀌면 ◇ 도 다시
  );

  // 평택 대상 (양하=POD, 선적=POL)
  //   V9.29: 양하도 '리스트(records)에 있으면 평택분' — 선적에 이미 있던 원칙을 맞춘다.
  //   근거(MCAP 629N 실측 2026-07-31): 선사 양하리스트·터미널 화면 278대인데 앱은 216대만 셌다.
  //   차이 62대는 POD가 CNTXG인 엠티 — 평택에서 내렸다가 다시 싣는 **환적(TS)** 화물이다
  //   (선사 메일 "please declare 62 x 40'HDRY empty ex L77-629N as TS ... create load plan in KRPYOTM").
  //   POD만 보면 이 62대가 통째로 빠진다. 선사가 양하리스트에 올린 컨은 평택에서 내리는 것이 진실.
  const isPtk = (c) => {
    if (!c) return false;
    //  ★ 4.16 (§7.8-① «양하리스트와 분리 시프팅 리스트 별도 관리») — 시프팅 컨은 평택분이 아니다(문지기 한 벌 isShiftOffPtk). 1.76-05 «TCLU9762509 양하처리» 를 대체한다.
    //    시프팅 컨은 아래 containersBase 가 «◆ 시프팅» 행(_shift)으로 따로 올린다 — 양하·선적 리스트(전체·미완·완료 칩)에는 안 섞이고 «◆ 시프팅 내림/실음» 칩에서 완료한다.
    //    선사 리스트에 실려 온 시프팅은 평택분에도 남는다(Fable 판정 ⑤ «214+95»). 재료(shiftConfSet)는 아래 확정 지도 — 이 함수는 그 뒤에서만 불린다.
    if (c.cn && isShiftOffPtk(shiftConfSet, recMap, mode, c.cn)) return false;
    if (mode === 'discharge') {
      if (dischUnits && dischUnits.basis !== 'edi') return !!(c.cn && dischUnits.set.has(c.cn));   // 4.20: 유닛 한 벌(세관 목록 + 추가분)
      if (isPyeongtaekPort(c.pod)) return true;
      return !!(c.cn && recMap && recMap[c.cn]);   // 양하리스트 등재분(TS 포함)
    }
    //  3.14: 선적에서 **EDI 가 «남의 항구에서 실려 남의 항구로 간다»고 말하면 리스트보다 EDI 가 이긴다**(utils.isTransitByEdi 한 벌).
    //    실측 DJCF 0151S — 선사 CLL 이 통과화물 24대를 리스트에 얹어 화면 선적이 388대가 됐다(정본 362).
    if (isPyeongtaekPort(c.pol)) return true;
    if (isTransitByEdi(c)) return false;
    return !!(c.cn && recMap && recMap[c.cn]);
  };

  // M3.89: 베이플랜 전용 - 전체 EDI 컨테이너 (isPtk 필터 X)
  //   원칙: 베이플랜은 선박 적부도 = 모든 화물 표시. 평택 화물 0대 베이도 누락 X
  //   기존 containers는 평택만 (검색/통계/검수용)
  //   베이플랜에만 이 allEdiContainers 전달 → 어떤 EDI 와도 베이 누락 X
  // V8.98-02: 베이플랜/카고플랜 소스 = raw EDI 전문(통과화물 포함). 저장본 키는 저장본 우선. raw 없으면 기존 ediMap.
  const fullEdiMap = useMemo(() => {
    const _sw = swapFixList(voyage);   // 2.89: 맞교환 겹침 — 시프팅·커버·인쇄와 같은 한 벌
    const rawMap = ediMapFromRaw(sec);
    if (!rawMap) return applySwapFix(ediMap, _sw);
    // V8.98-04: raw(확정 EDI 전문)가 있으면 그것이 단일 진실.
    //   raw에 있는 키 = 저장본 필드 우선 병합(기존 동작). raw에 없는 저장본 키는
    //   실번호 형식(4영문+7숫자)이면 구판/가상(예: MAMP DUME 더미, pol=PTK) 잔재로 보고 표시에서 제외 —
    //   별첨·카고플랜이 평택 선적분으로 잘못 집계하던 원인. 컨번호 없는 자리(__SLOT_ 부킹 등)는 보존.
    const m = { ...rawMap };
    for (const [k, v] of Object.entries(ediMap)) {
      if (rawMap[k]) { m[k] = { ...rawMap[k], ...v }; continue; }
      if (!/^[A-Z]{4}\d{7}$/.test(String(k))) m[k] = v;
    }
    return applySwapFix(m, _sw);
  }, [sec?.raw?.edi?.uploadedAt, sec?.raw?.edi?.sizeBytes, ediMap, voyage?.swapFix]);

  // TallyOne 2.89: 맞교환 상대가 골라졌다 — 게이트 한 벌 판정 → 확인 → swapFix 기록 (실행은 두 동작, §2-0-B).
  const handleSwapTarget = async (c2) => {
    const a = pendingSwap;
    if (!a) return;
    if (!c2?.cn || c2.cn === a.cn) { setPendingSwap(null); return; }
    const ra = fullEdiMap[a.cn] || a, rb = fullEdiMap[c2.cn] || c2;
    const g = swapFixGate(ra, rb);
    if (!g.ok) { alert('⛔ 맞교환 불가 — ' + g.reason); return; }
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    const q = g.chiefMate
      ? `풀 맞교환입니다 — 무게는 보지 않습니다. **일항사와 상의 후** 진행해야 합니다.\n일항사와 상의하셨습니까?\n\n${a.cn} ⇄ ${c2.cn}`
      : `두 컨의 자리 기록을 맞바꿉니다 (양하·선적 함께).\n${a.cn} @ ${ra.bay || '?'}-${ra.row || '?'}-${ra.tier || '?'}\n${c2.cn} @ ${rb.bay || '?'}-${rb.row || '?'}-${rb.tier || '?'}\n\n칸은 그대로 — 번호만 바뀝니다. 진행하시겠습니까?`;
    if (!confirm(q)) return;
    try {
      const id = await fbAddSwapFix(voyageKey, a.cn, c2.cn, inspector);
      setLastSwapFix({ id, a: a.cn, b: c2.cn });
      // 5.70 — 가4: «맞교환했습니다» 띠가 베이 화면 맨 위(스크롤 밖)에 떠 안 보이므로 앱 띠(writeNotice)로도 알린다. 되돌리기 띠는 그대로.
      try { window.dispatchEvent(new CustomEvent('writeNotice', { detail: { message: `${a.cn} ⇄ ${c2.cn} 맞교환했습니다 — 양하·선적 기록에 함께 적용됩니다.` } })); } catch (e) { /* 알릴 화면 없음 */ }
      setPendingSwap(null);
    } catch (e) { console.error(e); alert('맞교환 저장 실패: ' + (e?.message || e)); }
  };

  // V8.98-05: 검수 리스트용 쉬프팅 목록 — shiftingMap + 컨 정보(규격/POD) 보강
  // 1.76-05: **작업 항목으로 승격할 수 있는 것 = 확정 대조뿐.** 예측은 알림·예보로만 쓴다.
  //   예측은 대기 단계 자료다 — 그걸 카드로 만들면 KSKM 2615N 4대(인천 하선분)·XTPG 536E 7대
  //   (접안 8/17 예정, 아직 인천 작업 중) 같은 허수가 「치우라」는 작업 지시가 된다.
  const shiftingConfirmed = useMemo(() => {
    try { return computeShiftingMapCached(voyageKey, voyage) || {}; } catch (e) { return {}; }
  }, [voyage?.restowList?._meta?.at, Object.keys(voyage?.restowList || {}).length,
      voyage?.discharge?.raw?.edi?.uploadedAt, voyage?.loading?.raw?.edi?.uploadedAt,
      voyage?.discharge?.raw?.edi?.sizeBytes, voyage?.loading?.raw?.edi?.sizeBytes, voyageKey, voyage?.swapFix, voyage?.keepOnboard, voyage?.shiftManual, restowDisSigOf(voyage)]);   // 4.82: 수동 시프팅 표기도 다시 · 4.53: 선사 지시 본선 잔류가 바뀌면(넣음·풀음) 선적 EDI 확정 판정도 다시

  //  ★ 4.83: 양하 EDI 에는 있고 양하 리스트에 없는 컨 중 아직 시프팅·MFN·본선 잔류가 아닌 것 — 선적 화면 «＋ 시프팅 추가» 가 후보로 안내한다.
  const keyInfo = useKeyInfo(voyage);   // 5.64: 비어 있는 키자리 «키» · 바로 위 컨
  const shiftCands = useMemo(() => shiftCandidatesOf(voyageKey, voyage),
    [shiftingConfirmed, voyage?.discharge?.ediContainers, voyage?.discharge?.records, voyageKey, voyage?.shiftManual]);

  //  3.65: 목록 행 만들기는 utils.shiftingListOf 한 벌(연막검사가 같은 함수를 잰다) — 실제 칸(실은 자리·시각)이 붙었다.
  const shiftingList = useMemo(() => shiftingListOf(shiftingMap, fullEdiMap, voyage),
    //  3.65: 카토스 실적(restowActual)·검수원 선적 자리(loading.records)가 바뀌면 실제 칸을 다시 채운다.
    [shiftingMap, fullEdiMap, voyage?.restowActual, voyage?.loading?.records, voyage?.loading?.ediContainers, voyage?.loading?.completed]);

  //  3.2-01: 상세창 통과분 문지기 재료 — 시프팅 컨은 통과분이어도 작업분이다.
  const shiftCnSet = useMemo(() => new Set(shiftingList.map((x) => x.cn)), [shiftingList]);
  //  ★ 4.16: 시프팅 분리 재료 — 확정 지도 키(평택분 문지기 isPtk 가 읽는다)와 내림·실음 완료 수(시프팅 목록 머리).
  const shiftConfSet = useMemo(() => new Set(Object.keys(shiftingConfirmed || {}).filter((k) => k && !k.startsWith('_'))), [shiftingConfirmed]);
  //  ★ 4.20 (Fable 판정 ④ · 검수사 2026-10-10 00:02 «기본은 세관 … 추가분만 더하면 됩니다»): 양하 평택분 한 벌(세관 목록 + 추가분). 목록 없는 배(basis 'edi')는 종전 판정.
  //    4.20 감사: 시프팅은 이 화면의 확정 지도(shiftConfSet)로 뺀다 — 그래서 그 아래에 둔다(isPtk·목록 머지는 이 뒤에서만 불린다).
  const dischUnits = useMemo(() => (mode === 'discharge' ? ptkDischargeUnitsOf(voyage, shiftConfSet) : null), [mode, voyage?.discharge, shiftConfSet, voyage?.keepOnboard, voyage?.shiftManual]);   // 4.48: 본선 잔류가 바뀌면 평택 양하분도 다시
  const shiftSplit = useMemo(() => shiftSplitOf(voyageKey, voyage),
    [shiftingConfirmed, voyageKey, voyage?.discharge?.completed, voyage?.loading?.completed, voyage?.keepOnboard, voyage?.shiftManual]);
  //  3.65: 카토스가 시프팅이라고 한 컨 중 목록에 없는 것 — 목록은 안 바꾸고 아래에 따로 적는다.
  const restowExtra = useMemo(() => restowActualExtra(voyage, shiftCnSet), [voyage?.restowActual, shiftCnSet]);

  // TallyOne 1.69-10: 선적 EDI 미도착(=평택 출항본 아님) — 조용히 0 으로 두지 않고 화면에 말한다.
  //   판정은 utils.loadEdiIsDeparture 한 벌만 쓴다(같은 판정을 두 기준으로 하지 않는다).
  const loadEdiPending = useMemo(() => {
    const lm = ediMapFromRaw(voyage?.loading);
    return !!lm && !loadEdiIsDeparture(lm);
  }, [voyage?.loading?.raw?.edi?.uploadedAt, voyage?.loading?.raw?.edi?.sizeBytes]);

  // ── 1.76: 정답표(배정표 이적) 자가 대조 — 어긋나면 **조용히 두지 않는다** ──
  //   검수사 지적 2026-08-15: *"앱이 똑똑 하다면 왜 배정목록에 시프팅 0인데 커버가 어떻해야
  //   시프팅이 0인지를 계산 했을것입니다."* 정답은 `info.berthShift` 로 이미 들어와 있었는데
  //   앱은 두 숫자를 나란히 보여주기만 하고 «틀렸다» 고 말하지 않았다.
  //   그래서 KSKM 2615N 4대·XTPG 536E 7대 허수가 조용히 떠 있었다.
  //  ★ 4.48-02 — 배정표 이적과 맞대는 수는 **확정 시프팅만**이다(선사 지시 본선 잔류 예보 — 노란 ◆ — 는 뺀다). 검수사 2026-10-24 18:54 MAMP 641N
  //    «◆쉬프팅(재적부) 64 … ⚠ 배정표 62대 — 차이 2 … 앱은 64대를 냈습니다 — 어느 한쪽이 틀립니다 … 커버 분할 130가지를 전부 돌려도 정답이 안 나옵니다»
  //    · «앱이 같은 정보를 다루지 않는것 같습니다. 한쪽은 알고 한쪽은 모르고». 근거 판정(shiftEvidenceOf)·카고플랜 머리·현황 요약은 이미 «62 + 예보 2» 로 갈라 셌는데
  //    이 상자만 64 로 배정표와 맞대 «⛔ 불일치»·«앱 추정 62 — 차이 2»·«⚠ 배정표 62대 — 차이 2» 를 냈다. 예보는 터미널이 아직 선사 메일을 반영하기 전 몫이다.
  const shiftKeepN = useMemo(() => shiftingList.filter((x) => x && x.keep).length, [shiftingList]);
  const shiftConfN = shiftingList.length - shiftKeepN;
  //  ★ 4.53 — 선적 EDI 가 확정한 선사 지시 본선 잔류(파란 ◆)는 확정 시프팅(shiftConfN)에 든다. 그러나 선사 서류·터미널 배정표와 맞대는 수는 그것을 뺀 «서류 몫»이다 — 이 컨들의 근거는 선적 EDI 자리다.
  //    검수사 2026-10-26 15:02 «시프팅 예정건이 선적플랜 10번 데크에 존재하는걸 볼수있습니다. 이로서 확정합니다.» — 터미널 배정표는 아직 62대(124모브)라 빨간 불일치가 아니라 «반영 전»으로 적는다.
  const shiftConfKeepN = useMemo(() => shiftingList.filter((x) => x && x.confKeep).length, [shiftingList]);
  const shiftPureN = shiftConfN - shiftConfKeepN;
  //  ★ 4.48-03 — 터미널이 선사 메일(본선 잔류)을 먼저 반영해 배정표 이적 = 확정 + 예보이면 «⛔ 불일치»가 아니다(예정 — 선사 시프팅 목록 수정본 대기).
  //    검수사 2026-10-24 20:06 «확정도 아닌데 빨간 경고 문구가 나온것 … 을 문제로 삼은것입니다». 빨간 줄·커버 역산 없이 «예보 포함 같음» 으로 적는다.
  const truthChk = useMemo(() => {
    const t = shiftingTruthCheck(voyage, shiftPureN);
    if (t && !t.pending && !t.ok && shiftConfKeepN > 0) {
      //  4.53: 터미널 배정표가 «서류 + 본선 잔류 확정» 까지 센 경우 — 일치.
      const t3 = shiftingTruthCheck(voyage, shiftPureN + shiftConfKeepN);
      if (t3 && t3.ok) return { ...t, ok: true, confKeepIncl: true, confKeepN: shiftConfKeepN };
    }
    if (t && !t.pending && !t.ok && shiftKeepN > 0) {
      const t2 = shiftingTruthCheck(voyage, shiftPureN + shiftKeepN);
      if (t2 && t2.ok) return { ...t, ok: true, keepMatch: true, keepN: shiftKeepN, confKeepN: shiftConfKeepN };
    }
    return t && shiftConfKeepN > 0 ? { ...t, confKeepN: shiftConfKeepN } : t;
  }, [voyage?.info?.berthShift, shiftPureN, shiftKeepN, shiftConfKeepN]);
  //   불일치면 커버 분할을 역산한다. 축이 길면 조합이 폭주하므로 상한을 둔다(무응답 방지).
  const hatchSolve = useMemo(() => {
    if (!truthChk || truthChk.pending || truthChk.ok) return null;   // 1.76-01: 확정 전에는 역산도 하지 않는다
    try {
      // 사전 접근 경로는 predictShiftingFromVoyage 와 같은 한 벌을 쓴다(전역 __fbShipBayDict).
      const vsl = String(voyage?.info?.vsl || '').toUpperCase();
      const de = (typeof window !== 'undefined' && window.__fbShipBayDict) ? window.__fbShipBayDict[vsl] : null;
      if (!de) return null;
      return solveHatchRows(voyage, de, truthChk.truth);
    } catch (e) { return null; }
  }, [truthChk?.ok, truthChk?.truth, voyage?.discharge?.raw?.edi?.uploadedAt, voyage?.info?.vsl]);

  //  ★ 4.13 — 시프팅 근거(메일·자리 대조·배정표)와 상태(미확정/확정/불일치). 판정은 utils.shiftEvidenceOf 한 벌(콘앱도 같은 core).
  //    터미널이 작업을 시작해 배정표 이적(berthShift)이 나오면 이 값이 바뀌어 화면이 저절로 «확정» 으로 고쳐진다 — 그래서 두 값이 의존성이다.
  const shiftEvid = useMemo(
    () => shiftEvidenceOf(voyageKey, voyage, shiftingMap),
    [shiftingMap, voyageKey, voyage?.info?.berthShift, voyage?.info?.terminalStatus, voyage?.info?.lane,
     voyage?.restowList?._meta?.mailAt, voyage?.restowList?._meta?.at,
     voyage?.discharge?.raw?.edi?.uploadedAt, voyage?.loading?.raw?.edi?.uploadedAt,
     voyage?.discharge?.raw?.edi?.sizeBytes, voyage?.loading?.raw?.edi?.sizeBytes]
  );

  // 1.45: 시프팅 근거 — 예측이면 출항본·제외 기항, 배정표 이적(수집기 berthShift)이 있으면 그것이 정본
  const shiftInfo = {
    evid: shiftEvid,   // 4.13: 상태 딱지·근거 한 줄·컨별 대조
    meta: (shiftingMap && shiftingMap._meta) || null,
    berthShift: (voyage?.info?.berthShift ?? null),
    lane: voyage?.info?.lane || '',
    loadEdiPending,
    truthChk,
    hatchSolve,
    restowExtra,   // 3.65: 카토스 시프팅 실적에만 있는 컨
    split: { n: shiftSplit.n, out: shiftSplit.out.done, in: shiftSplit.in.done },   // 4.16: 목록 머리 «내림 x/N · 실음 y/N»
    confN: shiftConfN, keepN: shiftKeepN, confKeepN: shiftConfKeepN,   // 4.48-02: 확정 시프팅 · 본선 잔류 예보(노란 ◆) — 목록 머리가 배정표와 확정만 맞댄다 · 4.53: 그중 선적 EDI 확정 본선 잔류(파란 ◆ — 서류 몫과 따로)
  };

  // ── TallyOne 1.69-06: 전항 양하 예정 통과분(평택 도착 전 하선) — 베이플랜 **화면**에서 숨긴다 ──
  //   검수사 확정(2026-08-14, MAMP 631N): "미리 양하하고 오는 거라면 차라리 화면에 안 보여야 함."
  //   근거는 1.45 예측 제외와 동일 — 출항본(LOC+5) + 항로 사전(portsBeforePtk). 판정 불가면 null(숨김 없음).
  //   1.69-07: 다음 기항(LOC+61)이 정본 — MAMP 631N 실측 «다바오→평택 직항»이라 신강분은 배에 실려
  //   온다(숨기면 안 됨 — 검수사 «30번 베이 1개» = 그 위 신강 엠티가 진짜 시프팅). 직항이면 before=[].
  //   ★ 3.53-02 — 판정을 **한 벌**로(§4-4). 종전엔 여기서 portsBeforePtk 를 따로 불러, 예측 쪽이
  //   배정표 검증으로 제외를 되돌려도 베이플랜은 그 컨을 계속 숨겼다 — «시프팅 1대»라고 말하면서
  //   바로 그 한 대를 화면에서 가리는 상태가 된다(KSKM 2617N SEGU2523756).
  //   최종 제외 집합은 예측이 _meta.preGone 으로 내준다. 되돌렸으면 null 이라 숨김도 없다.
  const preGoneInfo = useMemo(() => {
    if (mode !== 'discharge') return null;
    let pg = null;
    try { pg = (predictShiftingFromVoyage(voyage) || {})._meta?.preGone || null; } catch (e) { pg = null; }
    if (!pg || !Array.isArray(pg.list) || !pg.list.length) return null;
    return { ports: new Set(pg.ports), list: pg.list, origin: pg.origin };
    //   배정표 이적·작업 상태가 바뀌면 판정이 달라진다 — 의존성에 넣는다.
    //   ⚠ 감사 지적: 세관리스트가 뒤늦게 오면 customsFixed 가 POD 를 평택으로 고쳐 제외 대수가
    //     바뀐다 — records 도 의존성에 넣는다.
  }, [mode, sec?.raw?.edi?.uploadedAt, voyage?.info?.lane,
      voyage?.info?.berthShift, voyage?.info?.terminalStatus,
      Object.keys(sec?.records || {}).length, dictTick]);

  // V9.03: 긴급/수화물 컨번호 세트 — forecast.mode가 현재 모드와 일치할 때만 적용
  //   (선적 예보 마커가 양하 리스트에 새지 않게). 상세는 tagForecastMarks 주석.
  const _fc = voyage?.info?.forecast;
  const _fcApply = _fc && (_fc.mode || 'loading') === mode;
  // 2.08-07 (검수사 «긴급화물을 카고플랜이 표기를 안하고 있는데» — OBWH 2720W 실측): forecast.mode 가
  //   양하(2719E 카톡 예보)로 먼저 잡혀 있으면, 수집기가 선적 CLL 긴급 28대를 실어도(mode 보존 원칙)
  //   선적 화면 _fcApply 가 false 라 ▲가 전부 숨었다. **컨번호 마커(긴급·수화물)는 모드 게이트를 떼고
  //   그 모드 컨 목록에 실재하는 컨에만 마킹**한다(tagForecastMarks 가 base 에 있는 컨만 찍으므로
  //   다른 모드 컨번호는 자동 무시 — 오적용 없음). 물량 예보(full/empty 카드)는 종전대로 _fcApply.
  const urgentSet = useMemo(
    () => new Set(Array.isArray(_fc?.urgentCns) ? _fc.urgentCns : []), [_fc]);
  const luggSet = useMemo(
    () => new Set(Array.isArray(_fc?.luggageCns) ? _fc.luggageCns : []), [_fc]);
  //  3.37: 특수제작컨(수집기 2.32 → forecast.specialCns) — 컨번호 마커라 모드 게이트 없이 그 모드 컨에만 찍힌다(위 2.08-07 과 같은 규칙).
  const specSet = useMemo(
    () => new Set((Array.isArray(_fc?.specialCns) ? _fc.specialCns : []).map(x => String(x || '').trim().toUpperCase()).filter(Boolean)), [_fc]);

  const allEdiContainersBase = useMemo(() => {
    const merged = {};
    // V8.87-01: 컨번호 없는 실자리(터미널 PRE 등)가 merged['']로 1개로 붕괴하던 버그 수정.
    //   베이플랜 화면 인쇄(카고플랜 V2)가 이 목록을 쓰는데, 붕괴+_inList 누락으로 별첨이 35(pol 있는 34+팬텀 1)로 잘못 집계됐다.
    //   메인 병합(containers)과 동일하게 __SLOT_ 키로 개별 유지 + 대기 표식.
    let _slotSeq2 = 0;
    Object.values(fullEdiMap).forEach(c => {
      if (c.cn) { merged[c.cn] = { ...c, ...ediWtField(c), _src: 'edi' }; return; }
      let k = `__SLOT_${c.bay || ''}_${c.row || ''}_${c.tier || ''}`;
      if (merged[k]) k = `${k}_${_slotSeq2++}`;
      merged[k] = { ...c, cn: k, pendingCn: true, _slot: true, _src: 'edi' };
    });
    // recMap에서 EDI에 없는 컨도 포함 (참고용) + EDI 매칭된 컨에는 records 전체 필드 보강
    Object.values(recMap).forEach(r => {
      if (!merged[r.cn]) {
        merged[r.cn] = { ...r, _src: 'list', _inList: true };   // V8.87-01: 별첨 평택 판정용(리스트=검수 대상)
      } else {
        // M4.9e-fix: 베이그리드용 컨테이너에도 records 핵심 필드 전부 보강
        //   사용자 신고: "검색은 수정 반영되는다 베이는 안 됨"
        //   원인: allEdiContainers가 sl/wt만 보강하고 bay_actual/eseal 등 누락
        // M6.21: ISO/op/pol/pod 보강
        //   증상: 같은 컨이 자연어 검색은 ISO "20DC" / 검수업체 "KMTC" / POL "CNAQG" 정상,
        //         베이 클릭은 ISO "XXXX" / 검수업체 "KMD" / POL "CNTCA" 비정상
        //   원인: EDI(BAPLIE)에 placeholder/약어/부정확 정보가 들어옴.
        //         LIST(IFCSUM/엑셀)에는 정확한 정보 → 보강 시 누락되어 베이 클릭 시 EDI 그대로 표시.
        //   해결: LIST 데이터가 있으면 항상 우선 (검수원이 직접 다루는 정확한 자료).
        //         단 LIST가 비어있으면 EDI 값 보존.
        const safeR = {};
        //  ★ 3.6-02 — **리스트 규격이 EDI 의 «특수화물»을 지우지 못한다.**
        //    실측(보관 68항차) 466대 — EDI `45R8`(리퍼)을 리스트 `42HR` 가 덮어 카고플랜에서 리퍼가 통째로
        //    사라졌다(MAMP 621N 240대 · MCSN 622N 226대). `42HR` 를 앱이 리퍼로 못 읽기 때문인데,
        //    **모르는 코드로 아는 것을 덮는 것**이 잘못이다. M6.21 의 «리스트 우선»은 살리되,
        //    EDI 가 리퍼라고 말하는데 리스트 규격이 리퍼가 아니면 EDI 를 지킨다.
        if (r.iso && !(isReeferIso(merged[r.cn].iso) && !isReeferIso(r.iso) && r.rf !== true)) safeR.iso = r.iso;
        //  3.52: 세관 «선사부호» 와 EDI 중 고르되 **자식을 부모로 뭉개지 않는다** — utils 한 벌. 3.66-01: 마감텔리 이름으로는 뒤 배별 별칭이 바꾼다.
        if (r.op)  safeR.op  = pickCarrierOp(r.op, merged[r.cn] && merged[r.cn].op, voyage?.info?.vsl);
        // M6.94.31: EDI에 pol/pod 있으면 리스트가 덮지 못함 (EDI = 단일 진실).
        //   원인: 엠티 선적 엑셀(MCAT EMPTY)은 헤더가 없어 fallback 파서가 목적지(CNDLC 등)를
        //   pol 자리에 넣음 → 리스트 pol=CNDLC가 EDI pol=KRPTK를 덮어 카고플랜에서 285대 누락.
        //   EDI에 pol/pod 없을 때만 리스트로 보강.
        if (r.pol && !merged[r.cn].pol) safeR.pol = r.pol;
        if (r.pod && !merged[r.cn].pod) safeR.pod = r.pod;
        //  3.53: **검수사·수석이 고른 POD 는 EDI 를 이긴다**(`pod_pick`) — 규격 확정과 같은 규칙(utils 한 벌).
        //    ⚠ 이 한 줄이 **대수를 바꾼다** — 확정하면 그 컨이 평택분이 되어 별첨·카고플랜 수가 오른다.
        if (r.pod_pick && r.pod) safeR.pod = r.pod;
        //  3.52-01: 양하 PORT 칸은 «양하 직전 마지막 항구» — EDI POL 이 평택이면 되돌아온 화물이다(utils 한 벌).
        if (mode === 'discharge' && merged[r.cn].pol) {
          const _dp = pickDischargePol(merged[r.cn].pol, r.pol, merged[r.cn].pod);
          if (_dp !== merged[r.cn].pol) safeR.pol = _dp;
        }
        if (merged[r.cn].sl) safeR.slEdi = String(merged[r.cn].sl);   // 4.49: EDI 실은 «다른 자료 실»로 남긴다(utils.sealKnownOf — 리스트 실이 덮어도 사라지지 않게 · RZOR VPLU8414662 EDI 250499)
        if (r.sl) safeR.sl = r.sl;
        if (r.sl_orig) safeR.sl_orig = r.sl_orig;
        // M8.07: EDI 실번호가 잘린 경우(IFCSUM 20자 컷 등) records의 완전한 실번호 우선.
        //   판정: EDI sl이 records sl의 앞부분이면서 더 짧으면 = 잘린 것.
        //   예) EDI 'LF102261LF102262LF10' ⊂ records 'LF102261LF102262LF102263LF102264'.
        {
          const ediSl = String(merged[r.cn].sl || '').trim();
          const recSl = String(r.sl || '').trim();
          if (recSl && ediSl && recSl.length > ediSl.length && recSl.startsWith(ediSl)) {
            safeR.sl = recSl;
          }
        }
        // 1.23: 무게는 리스트 기준. 단 B/L 총중량 복사분은 컨별 실중량이 아니라 EDI 를 유지.
        //   ⚠ 이미 저장된 톤 값(1.22 이전 파서가 `12.4`→`12` 로 남긴 것)이 EDI 를 덮지 않도록
        //   같은 보정을 여기서도 건다. 재업로드 없이도 옛 자료가 스스로 낫는다.
        //  4.08-02: 컨 하나 40톤 초과(B/L 합계가 컨 무게로 들어온 것 — STSE 2677E 232톤)는 무게 없음 — EDI 무게를 유지한다(utils.plausibleListWtKg 한 벌).
        if (r.wt) { const _w0 = plausibleListWtKg(r.wt); if (_w0 > 0) safeR.wt = _w0; }
        // M8.07: 온도·품명·F/E·리퍼 보강.
        //   RIZHAO처럼 EDI에 온도/품명이 없는 양식에서 엑셀 리스트 값을 반영.
        //   EDI에 값이 있으면 보존(EDI 우선) — 다른 선박 영향 없음.
        if (r.tmp !== undefined && r.tmp !== '' && (merged[r.cn].tmp === undefined || merged[r.cn].tmp === '')) {
          safeR.tmp = r.tmp;
          if (r.tmp_missing !== undefined) safeR.tmp_missing = r.tmp_missing;
        }
        if (r.desc && !merged[r.cn].desc) safeR.desc = r.desc;
        if (r.fe && !merged[r.cn].fe) safeR.fe = r.fe;
        //  ★ 3.6-02 (검수사 신고 2026-09-03 «특수 화물 표기가 안된 카고플랜이 있었습니다.
        //    그래서 리퍼 온도체크 미스를 낼뻔 했습니다») — **특수화물 판정이 두 벌이었다.**
        //    메인 병합(containersBase)은 iso·rf·fr·ot·tk·dg·dgc·un·pg 를 다 채우고 «EDI 의 false 는
        //    정보 없음이라 리스트의 true 가 이긴다»(TNJP 26360E 실측)까지 고쳐져 있는데,
        //    **베이플랜 화면이 인쇄하는 카고플랜은 이 목록을 쓰면서 rf·fr 둘만** 채웠다.
        //    실측(보관 68항차) — 리스트에만 있는 DG·OT 23대가 카고플랜에서 글자 없이 나갔다
        //    (KBTR 2605E 선적 DG 2대 · STSE·STMJ·SWTD OT 21대).
        //    ⇒ 메인과 같은 잣대로 맞춘다. false→true 승격만 허용(리스트가 EDI 를 뒤집지 못한다).
        for (const _k of ['rf', 'fr', 'ot', 'tk', 'dg', 'oog']) {
          if (r[_k] === true && merged[r.cn][_k] !== true) safeR[_k] = true;
        }
        for (const _k of ['dgc', 'un', 'pg']) {
          if (r[_k] !== undefined && r[_k] !== '' && (merged[r.cn][_k] === undefined || merged[r.cn][_k] === '')) safeR[_k] = r[_k];
        }
        // 엠티실/리씰
        if (r.eseal) safeR.eseal = r.eseal;
        if (r.eseal_wrong) safeR.eseal_wrong = r.eseal_wrong;
        if (r.reseal) safeR.reseal = r.reseal;
        if (r.eseal_at) safeR.eseal_at = r.eseal_at;
        if (r.eseal_by) safeR.eseal_by = r.eseal_by;
        if (r.eseal_history) safeR.eseal_history = r.eseal_history;
        // ISO403 사진
        if (r.iso403_photo_ts) safeR.iso403_photo_ts = r.iso403_photo_ts;
        if (r.iso403_photo_by) safeR.iso403_photo_by = r.iso403_photo_by;
        // 실체 위치 (선적)
        if (r.bay_actual) safeR.bay_actual = r.bay_actual;
        if (r.row_actual) safeR.row_actual = r.row_actual;
        if (r.tier_actual) safeR.tier_actual = r.tier_actual;
        if (r.actual_at) safeR.actual_at = r.actual_at;
        if (r.actual_by) safeR.actual_by = r.actual_by;
        // 2.93: 계획 자리를 내준 표식 — 이 화이트리스트를 안 지나면 화면이 못 본다.
        if (r.planTaken) safeR.planTaken = r.planTaken;
        // 2.94-04: 검수원이 정해 준 자리(실체 아님)
        if (r.bay_assign) { safeR.bay_assign = r.bay_assign; safeR.row_assign = r.row_assign; safeR.tier_assign = r.tier_assign; if (r._assign_warn) safeR._assign_warn = r._assign_warn; if (r._assign_byCn) safeR._assign_byCn = r._assign_byCn; }   // 3.13: 자동 맞교환 자리
        if (r.row_assign) safeR.row_assign = r.row_assign;
        if (r.tier_assign) safeR.tier_assign = r.tier_assign;
        if (r.assign_at) safeR.assign_at = r.assign_at;
        if (r.assign_by) safeR.assign_by = r.assign_by;
        // M6.94.32: EDI에 위치(bay)가 있으면 리스트 bay/row/tier가 덮지 못함.
        //   원인: 엠티 선적 엑셀(MCAT EMPTY)에는 진짜 선내 위치가 없고 그룹 카운트만 있어,
        //   파서가 만든 가짜 bay/row/tier가 EDI의 정확한 위치(BAPLIE LOC+147)를 덮어
        //   카고플랜 그림이 엉뚱하게 그려짐. EDI 위치 = 단일 진실 (카스피도 EDI 위치 그대로 사용).
        //   EDI에 위치가 없을 때만(리스트 단독 컨 등) 리스트 위치 사용.
        //
        // ── TallyOne 1.55 재점검: **이 차단은 그대로 둔다.** ──
        //   1.55 부터 `_updatePositionFields` 가 `ediContainers.bay/row/tier` 를 덮어쓰지 않는다
        //   (덮어쓰던 3줄을 지웠다). 그래서 `merged[cn].bay` 는 **순수한 선사 계획**이고,
        //   검수원이 지정한 자리는 `records.bay_actual/row_actual/tier_actual` 로만 들어온다
        //   (바로 위에서 그대로 실어 보내고, 아래 승격 블록이 그림·목록에 올린다).
        //   즉 여기서 막히는 `r.bay` 는 **리스트 파서가 만든 값**뿐이고 검수원 편집이 아니다.
        //   계획이 계획을 이긴다 — 리스트의 가짜 좌표가 선사 계획을 덮지 못하게 막는 것이 맞다.
        const ediHasPos = merged[r.cn].bay !== undefined && merged[r.cn].bay !== '';
        if (!ediHasPos) {
          if (r.bay !== undefined) safeR.bay = r.bay;
          if (r.row !== undefined) safeR.row = r.row;
          if (r.tier !== undefined) safeR.tier = r.tier;
        }
        merged[r.cn] = { ...merged[r.cn], ...safeR, _inList: true };   // V8.87-01: 리스트 등록 표식(별첨 평택 판정)
      }
    });
    //  3.31: 카고플랜·베이그리드도 같은 선사를 본다 — 색 키(getContainerColorKey)가 op 를 읽는다.
    const _mv2 = Object.values(merged);
    const _spOp2 = shipOpMapper(String(voyage?.info?.vsl || '').toUpperCase(), _mv2.map((c) => c && c.op));
    for (const c of _mv2) {
      if (!c || !c.op) continue;
      const _o = _spOp2(c.op);
      if (_o !== c.op) c.op = _o;
    }
    const list = Object.values(merged);

    // M4.9e-fix 2단계: 선적 모드 effective 위치 적용 (베이그리드도 실체 위치에 그려지게)
    // M5.1 I: STG 보관 컨은 베이 그리드에서 숨김 (bay='' 처리, _in_storage 플래그)
    //
    // ── TallyOne 1.54: **창고 컨은 「자리 미지정」이 아니다. 계획이 살아 있는 상태다.** ──
    //   검수사 확정 2026-08-12 — *"모든 컨을 창고에 넣어두고 이름만 베이플랜에 적어놓는다."*
    //   1.54 부터 계획 자리를 남에게 내준 컨은 **계획(bay/row/tier)을 그대로 둔 채 몸만** 창고로 간다
    //   (firebase.js `_markPlanTaken`). 그러니 여기서 bay 를 비우는 것은 **그림에서 빼기 위한 것뿐**이고,
    //   계획 좌표는 `_bay_planned` 에 그대로 살아 있다 — 화면은 그 값을 「이름 걸린 자리」로 보여줘야 한다.
    //   ⛔ 창고 컨을 미배정으로 세지 마라. 「자리 미지정」(계획도 없음)과 「창고」(계획은 있음)는 다른 상태다.
    // 1.55-03: 모드 게이트 제거 — 1.55가 ediContainers 동기화를 지운 뒤 양하에서 자리를 옮기면
    //   (records.bay 는 ediHasPos 에 막혀) 그림·리스트가 계획 칸을 계속 그렸다(독립 재검증 P1-1).
    //   실체(bay_actual)가 있으면 양하도 실체로 승격한다. 실체 없는 컨은 종전 그대로다.
    {
      return list.map(c => {
        // 2.93: 계획 자리를 내준 컨(`planTaken`)도 **그림에서는 빠진다** — 이름표를 잃었기 때문이다.
        //   계획 좌표는 아래 `_bay_planned`/`_edi_*` 로 그대로 살려 둔다(칸은 안 변한다, §5-Y-B).
        //   이 줄이 없으면 새 컨과 밀려난 컨이 같은 칸을 그려 「한 칸 두 대」가 된다.
        if (c.bay_actual === '__STG__' || c.planTaken) {
          // 보관함으로 빠진 컨 — 그리드에는 안 보이고 별도 StorageBox에서 처리
          return {
            ...c,
            _bay_planned: c.bay,
            _row_planned: c.row,
            _tier_planned: c.tier,
            // TallyOne 1.55: 계획 좌표를 `_edi_*` 이름으로도 같이 내려보낸다.
            //   `utils.buildSlotUniverse`·`effectivePos` 가 **그 이름으로** 계획 좌표를 찾는다.
            //   여기서 bay 를 비우는 것은 그림에서 빼기 위한 것뿐인데, 그 값만 보면
            //   **칸(자리)까지 같이 사라진다** — 손님이 나가는데 방이 나가버리는 그 증상이다.
            _edi_bay: c.bay,
            _edi_row: c.row,
            _edi_tier: c.tier,
            bay: '',  // 그리드에서 빠짐 (bayGroups에 안 들어감)
            row: '',
            tier: '',
            _in_storage: true,
          };
        }
        if (c.bay_actual && c.row_actual && c.tier_actual) {
          return {
            ...c,
            bay: c.bay_actual,
            row: c.row_actual,
            tier: c.tier_actual,
            _bay_planned: c.bay,
            _row_planned: c.row,
            _tier_planned: c.tier,
            // TallyOne 1.55: 계획 좌표는 `_edi_*` 이름으로도 내려보낸다(위 창고 가지와 같은 이유).
            _edi_bay: c.bay,
            _edi_row: c.row,
            _edi_tier: c.tier,
            _position_moved: true,
          };
        }
        //  3.13: «정해 준 자리»(bay_assign — 자동 맞교환·검수원 지정)는 실체 다음, 계획보다 앞 — 그 자리에 그린다(effectivePos 와 같은 순서)
        if (c.bay_assign && c.row_assign && c.tier_assign && !String(c.bay_assign).startsWith('__')) {
          return { ...c, bay: c.bay_assign, row: c.row_assign, tier: c.tier_assign,
            _bay_planned: c.bay, _row_planned: c.row, _tier_planned: c.tier, _edi_bay: c.bay, _edi_row: c.row, _edi_tier: c.tier,
            _assigned: true, _assign_warn: c._assign_warn || '' };
        }
        return c;
      });
    }
    return list;
  }, [fullEdiMap, recMap, mode, voyage?.info?.vsl]);   // 3.31: 배가 바뀌면 선사 별칭도 다시

  // V9.03: 베이플랜/카고플랜용 목록에 긴급/수화물 마커 주입
  const allEdiContainers = useMemo(
    () => tagForecastMarks(allEdiContainersBase, urgentSet, luggSet, _fc?.luggageSeals || null, specSet),   // 2.08-07: 씰도 컨 실재 기준
    [allEdiContainersBase, urgentSet, luggSet, _fc, _fcApply]);
  //  ★ 5.43-01 덧붙임 — 양하 베이 그림만 맞바꿈 의심을 겹친다(utils.mfnSwapSuspectsOf → swapSuspectRowsOf 한 벌 · 저장 안 함). 대수·인쇄·목록은 allEdiContainers 그대로.
  //    검수사 2026-12-07 02:30 «계획된 자리는 비우고 바뀐자리에 남은 컨에 MGN 별도 표기 … 원래 있던 자리도 비워 있지만 그자리에도 MFN표기».
  const _swMin = useMinuteNow();   // 02b: 작업이 멈추면 자료가 안 바뀐다 — 분 시계 한 벌로 15분 멈춤을 다시 잰다
  //  02d — 판정은 한 번(swapS) 하고 베이 그림·목록 탭 총계 글·자료 점검 다시 세기가 같은 답을 쓴다
  const swapS = useMemo(() => {
    if (mode !== 'discharge' || !voyage) return null;
    try { return mfnSwapSuspectsOf(voyage, null, _swMin * 60000 + 59999); }
    catch (e) { console.warn('[5.43-01 맞바꿈 의심] 판정 실패 — 계획 자리 그대로 그립니다:', e); return null; }
  }, [voyage, mode, _swMin]);
  const bayDrawContainers = useMemo(() => (swapS ? swapSuspectRowsOf(allEdiContainers, swapS) : allEdiContainers), [allEdiContainers, swapS]);
  //  02d — 자료 점검(진단·자료별 대조)도 터미널이 내린 MFN 이 있는 배는 분마다 다시 센다(없는 배는 종전처럼 자료가 바뀔 때만)
  const _swDiagMin = swapS && swapS.mfnPos && swapS.mfnPos.size ? _swMin : 0;
  /* ★ 5.29-01 — **선적 EDI 오기 전(리스트만) 빈 칸 넣기.** 검수사 2026-11-28 «EDI가 없으면앱으로 선적을 할수 없다는게 베이선택이 되지 않습니다» ·
       «선적 자료가 없다고 빈베이도 안보여준다는건 이해가 안됩니다». 자리 모르는 리스트 컨이 남아 있는 동안만 베이 그림의 사전 빈 칸에 ＋ 가 선다(utils 판정 한 벌).
       ＋ 를 누르고 끝 4자리로 고르면 그 칸으로 자리와 선적 완료를 한 번에(firebase.fbPlaceAndCompleteLoading) — 컨 상세 선적확인과 같은 문지기를 지난다. */
  const listOnlyLeft = useMemo(() => listOnlyUnplacedOf(allEdiContainers, mode, (c) => !!compMap[c.cn]), [allEdiContainers, mode, compMap]);
  const [listCell, setListCell] = useState(null);
  const [listBusy, setListBusy] = useState(false);
  const listPlace = useMemo(() => (listOnlyLeft.length ? { n: listOnlyLeft.length, onCell: (page, row, tier) => setListCell({ page, row, tier }) } : null), [listOnlyLeft.length]);
  useEffect(() => { if (!listPlace && listCell) setListCell(null); }, [listPlace, listCell]);
  //  자리 쓰기 물리 문지기 한 벌 — 🅿 배치(pendingMove)와 빈 칸 넣기가 같은 세 검사를 지난다(V9.28·V9.28-04·V9.28-05). 막히면 알릴 글, 통과면 ''.
  const placeGuardText = (cn, iso, bay, row, tier) => {
    const _pe = bayParityError({ iso }, bay);
    if (_pe) return '⛔ ' + _pe;
    const _ae = slotAdjacencyError({ cn, iso }, bay, row, tier, allEdiContainers);
    if (_ae) return '⛔ ' + _ae;
    const _pm = allEdiContainers.find(x => x.cn === cn);
    const _pz = podZoneMismatch({ cn, pod: _pm?.pod }, bay, tier, allEdiContainers);
    if (_pz) return `⛔ 이 구역은 ${_pz.zone} 화물 자리입니다 (주변 ${_pz.count}대). ${cn}의 포트는 ${_pz.pod}.\n계획에 없는 포트 섞임은 실을 수 없습니다 — 현장에서 막고 제 구역 빈자리로 보내세요.\n불가피한 변경은 수석검수사가 베이상세편집 또는 EDI 수정으로 처리합니다.`;
    return '';
  };
  //  5.29-01: 빈 칸 넣기 — 자리 + 선적 완료. 완료 문지기는 컨 상세 선적확인과 같은 순서(조회만 → 호기 → 통과분), 다음 물리 문지기, 그다음 쓰기.
  const placeListCn = async (c, bay) => {
    const cell = listCell;
    if (!cell || !c || !bay) return;
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    if (!canRecordWorkNow() && !(await askRecordSwitch('완료'))) return;
    if (!getEquipNumber()) { alert(equipGateText()); return; }
    if (!canCompleteContainer(c, 'loading')) { alert(`평택 선적 대상이 아닙니다 (POL ${c.pol || '?'}) — 통과화물은 선적확인할 수 없습니다.`); return; }
    const B = String(parseInt(bay, 10)).padStart(2, '0'), R = String(cell.row).padStart(2, '0'), T = String(cell.tier).padStart(2, '0');
    const g = placeGuardText(c.cn, c.iso || c.tp || '', bay, R, T);
    if (g) { alert(g); return; }
    //  감사 중2: 창을 연 사이 다른 호기가 이 칸에 넣었으면 막는다(한 칸 두 대)
    const taken = listOnlyCellTakenOf(allEdiContainers, B, R, T, c.cn, (x) => !!compMap[x.cn]);
    if (taken) { alert(`⛔ ${parseInt(B, 10)}-${R}-${T} 에는 이미 ${String(taken.cn)} 가 실려 있습니다${taken.actual_by ? ` (${taken.actual_by})` : ''}.\n다른 칸을 누르거나, 잘못 넣은 것이면 ${String(taken.cn)} 컨 상세에서 자리를 고치세요.`); return; }
    if (keyLoadStop(keyInfo, { bay: B, row: R, tier: T })) return;   // 5.64: 막힌 키자리에는 넣지 않는다
    setListBusy(true);
    try {
      //  감사 중1·하1: 자리 + 완료 한 번의 update(firebase.fbPlaceAndCompleteLoading — 두 함수의 문지기 그대로 · 8초 뒤 기다림을 놓는다)
      const r = await fbPlaceAndCompleteLoading(voyageKey, c.cn, B, R, T, inspector, getEquipNumber());
      if (r && r.already) { alert(`${String(c.cn)} 는 이미 완료돼 있어 아무것도 적지 않았습니다. 자리는 컨 상세의 «위치 지정»으로 넣으세요.`); return; }
      setListCell(null);
    } catch (e) {
      console.error('[5.29-01] 빈 칸 넣기 실패', c.cn, e);
      alert('빈 칸 넣기 저장 실패: ' + (e?.message || e) + '\n자리도 완료도 적히지 않았습니다 — 신호를 확인하고 이 칸을 다시 눌러 주세요.');
    } finally { setListBusy(false); }
  };

  // 표시용 컨테이너 (EDI 평택 + 리스트 병합)
  // M3.5.4-fix2: EDI = 단일 진실 원칙 강화
  //   - 리스트는 sl/wt 같은 보강 필드만 채울 수 있음
  //   - ISO, rf, fe, dg, bay/row/tier 등 핵심 필드는 EDI 절대 우선
  //   - 리스트가 EDI 리퍼를 일반 컨으로 덮어쓰는 사고 방지
  const containersBase = useMemo(() => {
    const _swL = swapFixList(voyage);   // 2.89-05: 맞교환 겹침 — 리스트·현황요약도 같은 한 벌
    const merged = {};
    // V8.86: 컨번호 없는 EDI = '실제 자리'(규격·자리 확정, 컨번호 미지정 — 예: 터미널 PRE) →
    //   컨번호 키로 뭉개지 말고 자리별 __SLOT_ 키로 각각 유지(그림에 그려지고, 별첨·검수집계에선 제외).
    let _slotSeq = 0;
    Object.values(applySwapFix(ediMap, _swL)).forEach(c => {
      if (!isPtk(c)) return;
      if (c.cn) { merged[c.cn] = { ...c, ...ediWtField(c), _src: 'edi' }; return; }
      let k = `__SLOT_${c.bay || ''}_${c.row || ''}_${c.tier || ''}`;
      if (merged[k]) k = `${k}_${_slotSeq++}`;
      merged[k] = { ...c, cn: k, pendingCn: true, _slot: true, _src: 'edi' };
    });

    // ★ 1.76-05: 시프팅 컨을 **검수 리스트에 올린다 — 양하 처리가 되어야 한다.**
    //   검수사 확정 원문 2026-08-16: *"TCLU9762509는 앱에서 양하처리 되어야 합니다.
    //   그런데 시프팅이라고 알려는 주었지만 양하 리스트 아니면 시프팅 리스트를 보여주지
    //   않았던게 문제였습니다."*
    //   → 「알려주기」로는 부족하다. 완료 체크가 되는 **작업 항목**이어야 한다.
    //   실측 MAMP 631N — TCLU9762509(30-10-86 → 22-10-90, 배정표 이적 2모브=1대와 일치)는
    //   POD 가 평택이 아니고 선사 양하리스트(records)에도 없어 isPtk 두 조건이 다 false 였다.
    //   그래서 리스트에도 큐에도 없이 화면 아래 파란 박스로만 «보여지고» 있었다.
    //   ⚠ 자리 정보는 fullEdiMap(raw 전문) — ediMap 은 통과화물을 못 들고 오는 경로가 있다.
    //   ⚠ 카운트는 섞지 않는다(검수사 확정) — _shift 는 stats 총계·진행률에서 빼고 별도로 센다.
    //   ⛔ shiftingMap(확정∨예측)이 아니라 **확정 대조만** 쓴다 — 예측은 작업 항목이 아니다.
    for (const [cn, s] of Object.entries(shiftingConfirmed || {})) {
      if (!cn || cn.startsWith('__') || merged[cn]) continue;
      const c = fullEdiMap[cn];
      if (!c) continue;
      merged[cn] = {
        ...c, cn, _src: 'shift',
        _shift: mode === 'discharge' ? 'out' : 'in',
        _shiftFrom: s.from || s.pos || '', _shiftTo: s.to || '',
      };
    }

    // 리스트가 채울 수 있는 필드 (보강 정보만)
    // EDI 핵심 필드(iso, rf, fr, ot, tk, dg, fe, bay, row, tier, pol, pod 등)는 제외
    // M4.9b-fix: 검수원이 폰에서 입력한 엠티실/ISO403 사진 필드도 records 단일 진실 원천
    //   → 이전: 화이트리스트에 없어서 c.eseal 등이 화면/보고서에서 누락되던 치명적 버그
    //   → 사용자 신고: "엠티에 실 다 입력했는데 표기 안 되고 보고서에도 비어있음"
    const ALLOWED_LIST_FIELDS = new Set([
      'sl', 'sl_orig', 'sl_history', 'wt',
      'bl', 'sh', 'gi', 'op',  // B/L, Shipper, Gross Index, Operator
      'tmp',  // 온도는 리스트가 보강 가능 (단, 비어있을 때만)
      'rfdry',  // V9.20-04: 리퍼드라이(넌플러그) — records/수집기 패치가 화면까지 오도록
      'mkcon',  // V9.23: 제작컨테이너 — 리스트 REMARK '특수컨' 자동 인식분이 화면까지 오도록
      // TallyOne 1.8-07: 리퍼 온도 확인값 — **여기 없으면 저장돼도 화면이 못 읽는다.**
      //   1.8 에서 이 다섯을 빠뜨려, 사진 판독·확인 완료까지 해도 재로그인하면 '미확인'으로
      //   되돌아가고 온도가 EDI 값으로 초기화됐다(검수사 신고 2026-08-04).
      //   ⚠ 바로 위 M4.9b-fix 주석의 엠티실 사고와 **같은 실수를 반복한 것**이다.
      //     records 에 새 필드를 만들면 이 목록에 넣었는지 반드시 확인할 것.
      'rfSet', 'rfAct', 'rfSrc', 'rfCheckedAt', 'rfCheckedBy',
      //  ★ 3.47: 규격 3자 대조 — **여기 없으면 저장돼도 컨 상세가 못 읽는다.**
      //    감사 지적 2026-09-14 — 진단은 «10건»인데 상세에는 고르기가 안 떠, 알림은 고르라 하고
      //    고를 곳은 없는 상태였다. 바로 위 두 사고(엠티실·리퍼 온도)와 **같은 실수를 또 한 것**이다.
      'iso_carrier', 'iso_customs', 'iso_pick', 'iso_pick_label', 'iso_picked_by', 'iso_picked_at',
      //  ★ 3.53: POD 확정 표식 — **여기 없으면 저장돼도 컨 상세가 «확정됨» 을 못 읽어** 계속 고르라고 묻는다.
      //    위 세 사고(엠티실·리퍼 온도·규격 3자)와 같은 자리다. records 에 새 필드를 만들면 이 목록을 확인할 것.
      'pod_pick', 'pod_pick_label', 'pod_picked_by', 'pod_picked_at', 'pod_orig',
      '_rz',           // 3.61-01: RZOR(RIZHAO 판독) 표식 — 규격 3자 대조(utils.isoTriad)가 이걸 보고 선사 «40RE·40RF» 를 높이 대조에서 뺀다. 여기 없으면 진단은 0인데 컨 상세만 고르라고 묻는다(감사 C-1 실측 20/20).
      'sl_conflict',   // 1.8-03: 리스트끼리 실번호가 다를 때 두 값 모두 — 배지가 이걸 읽는다
      'sl_alt',        // 4.49: 머스크 보조실(Shipper Seal) — 주실은 ML Seal. 여기 없으면 «다른 자료 실»에 안 보인다
      '_source',       // 2.06-06: 이 컨을 채운 리스트 파일명 — 세관리스트 존재 판정(sealIssuesOf)이 읽는다
      'sl_src',        // 2.06-07: 채택 씰(sl)의 진짜 출처 — _source 는 마지막 파일로 덮이므로 따로 지킨다
      'desc',  // M8.07: 품명(내용물) — EDI에 없는 참조 정보, 카고플랜 그림에 영향 없음
      // M4.9b-fix: 엠티 실 — EDI에 봉인 정보 없는 게 일반적, records가 진실
      'eseal', 'eseal_orig', 'eseal_wrong', 'reseal',
      'eseal_at', 'eseal_by', 'eseal_mode', 'eseal_history',
      // M4.9b-fix: ISO403 사진 마킹
      'iso403_photo_ts', 'iso403_photo_by', 'iso403_photo_history',
      // M4.9d-fix: 선적 실체 위치 (계획 c.bay/row/tier는 보존, 실체는 별도)
      'bay_actual', 'row_actual', 'tier_actual',
      'actual_at', 'actual_by',
      // M6.72: 선적 위치 수정 — bay/row/tier records 우선 (사용자 위치 변경 + displaced 미배정)
      'bay', 'row', 'tier',
      'bay_orig', 'row_orig', 'tier_orig',
      'edits',
    ]);
    // M6.72: 빈 문자열을 명시 삭제로 인정할 필드 (위치 수정 시 displaced 컨 보관상자 이동)
    const POSITION_FIELDS = new Set(['bay', 'row', 'tier']);

    Object.values(recMap).forEach(r => {
      const ediBase = merged[r.cn];
      const safeR = {};
      Object.keys(r).forEach(k => {
        const v = r[k];
        const isPositionField = POSITION_FIELDS.has(k);
        // M6.72: bay/row/tier 빈 문자열은 명시 삭제 (보관상자 이동 의도)
        if (v === null || v === undefined) return;
        if (v === '' && !isPositionField) return;
        if (Array.isArray(v) && v.length === 0) return;

        if (ediBase) {
          // V9.23: 가상 EDI(실 EDI 없이 리스트로 만든 스텁 — cn/pol/wt뿐)는 규격·F/E의 진실이 아니다.
          //   스텁이거나 EDI 값이 비어 있으면 리스트가 핵심 필드를 채운다 (OBWH 2699E 실측:
          //   records엔 fe/iso 전수 있는데 화면은 미정·기타 — 사용자 신고 "풀엠티·규격 다 있는데 적용 안 됨").
          //   실 EDI에 값이 있으면 기존 원칙 그대로 EDI가 진실.
          //  3.60-13: 이 규칙을 utils 한 벌(EDI_EMPTY_FILL_KEYS·ediCoreEmpty)로 올려 SearchPanel·PrintHubModal·미르가 같이 쓴다(수정안 A).
          const CORE_FILL = EDI_EMPTY_FILL_KEYS.has(k);
          // TallyOne 2.00-01: 특수화물 플래그는 EDI 초기값 false 가 «정보 없음»이다 — DGS 없는 EDI(연운항형)의
          //   dg:false 가 리스트의 true 를 막아 DG 23대가 화면·미르 답에서 사라졌다(TNJP 26360E 실측).
          //   false→true 승격만 허용. tmp_missing 은 대상 아님(EDI 온도가 있는데 «미기재»로 뒤집히면 안 된다).
          const FLAG_FILL = (k === 'rf' || k === 'fr' || k === 'ot' || k === 'tk' || k === 'dg' || k === 'oog') &&
            v === true && ediBase[k] !== true;
          // 2.05-05 (검수사 실측 CAAU4289478 — 배지는 RF -2°C 인데 아래는 «온도 미입력»): 자료 온도(tmp)가
          //   이미 있으면 리스트의 «미기재» 마킹(tmp_missing:true)을 얹지 않는다 — EDI 에 tmp_missing 이
          //   없어서(undefined) CORE_FILL 이 true 를 채우던 모순.
          if (k === 'tmp_missing' && v === true && ediBase.tmp) return;
          //  ★ 3.47: **검수사가 실물을 보고 고른 규격은 EDI 를 이긴다.** 병합 경로 셋(여기·SearchPanel·
          //    PrintHubModal)이 같은 규칙을 써야 한다 — 한 곳만 고치면 화면마다 규격이 갈린다(감사 지적).
          if (r.iso_pick && (k === 'iso' || k === 'rf' || k === 'fr' || k === 'ot' || k === 'tk')) { safeR[k] = v; return; }
          if ((CORE_FILL && ediCoreEmpty(ediBase, k)) || FLAG_FILL) {
            safeR[k] = v; return;
          }
          //  ★ 2.77 (검수사 확정 2026-08-28 «앱의 판단도 틀리다고는 할수없습니다. 컨테이너
          //    상세화면엔 분명히 목적지가 평택이 아니었으니»): EDI 가 이기는 것은 그대로 두되,
          //    **리스트가 뭐라 했는지를 버리지 않는다.** 종전엔 이 줄에서 통째로 사라져
          //    컨 상세에 EDI 값만 남았고, 검수사가 그것을 보고 «평택이 아닌데» 가 됐다.
          //    ⚠ 판정은 바꾸지 않는다 — 보여 주기만 한다(2.76 판정은 리스트가 기본).
          if (k === 'pod' && v && String(v).toUpperCase() !== String(ediBase[k] || '').toUpperCase()) {
            safeR._podList = String(v).toUpperCase();
            safeR._podEdi = String(ediBase[k] || '').toUpperCase();
          }
          //  3.52-01: 양하 PORT 칸은 «양하 직전 마지막 항구» — EDI POL 이 평택이면 되돌아온 화물이다(utils 한 벌).
          //    ⚠ `pol` 은 아래 `ALLOWED_LIST_FIELDS` 에 없어 통째로 막힌다. **이 목록이 화면 본류다**
          //      (컨 목록·컨 상세 POL·베이플랜 라벨·카고플랜·CSV·현황 집계). 여기를 안 지나면
          //      마감텔리만 SHA 고 화면은 PTK 가 되어 판정이 두 벌이 된다(규범 §4-4).
          //  ★ 3.53: **검수사·수석이 고른 POD 는 EDI 를 이긴다**(utils 한 벌 — 규격 확정과 같은 규칙).
          //    `pod` 는 CORE_FILL 이라 «EDI 가 비었을 때만» 들어온다. 확정은 그 위에 선다.
          //    ⚠ 이 목록이 화면 본류다 — 컨 목록·컨 상세·베이플랜 라벨·카고플랜·CSV·현황 집계가 이것을 본다.
          if (k === 'pod' && r.pod_pick) { safeR.pod = v; return; }
          if (k === 'pol') {
            if (mode !== 'discharge' || !ediBase.pol) return;
            const _dp = pickDischargePol(ediBase.pol, v, ediBase.pod);
            if (_dp !== ediBase.pol) safeR.pol = _dp;
            return;
          }
          // EDI 매칭됨 → 핵심 필드는 보호, 보강 필드만 허용
          if (!ALLOWED_LIST_FIELDS.has(k)) return;  // 핵심 필드 무시
          // M6.94.32: EDI에 위치(bay)가 있으면 리스트 bay/row/tier가 덮지 못함.
          //   엠티 선적 엑셀엔 진짜 위치가 없어 가짜 값이 EDI 정확한 위치를 덮으면 그림이 깨짐.
          // TallyOne 1.55 재점검: **그대로 둔다.** `ediContainers.bay` 는 이제 선사 계획 전용이고
          //   (`_updatePositionFields` 의 덮어쓰기 삭제), 검수원이 지정한 자리는 `bay_actual` 로 와서
          //   아래 승격 블록을 탄다. 여기서 막히는 것은 리스트 파서가 만든 좌표뿐이다.
          if (isPositionField && ediBase.bay !== undefined && ediBase.bay !== '') return;
          // tmp는 EDI에 이미 있으면 덮어쓰지 않음 (EDI가 진실)
          if (k === 'tmp' && ediBase.tmp && !ediBase.tmp_missing) return;
          // 무게는 **리스트가 기준**이다 — TallyOne 1.23 (검수사 확정 2026-08-07).
          //   왜 뒤집었나 — 종전엔 EDI 값이 있으면 리스트를 무시했다. 그런데
          //   "검수의 기본은 리스트입니다. EDI 는 처음에 컨번호 없이 자리만 지정하는 경우가 많고
          //    그때 오기입이 들어갈 수 있습니다."
          //   실측 근거 — TNJP 26356E CKFU9806127: EDI 4,000kg(43DC 타레 3,900) 인데
          //   리스트는 20,385kg 에 실번호 LYG465484 까지 있다. EDI 쪽이 틀렸다.
          //   ⛔ 예외를 만들지 마라 — "같은 B/L 에서 20ft·40ft 무게가 같으면 총중량 복사" 라는
          //   예외를 넣었다가 교정받았다(2026-08-07). **20ft 도 30톤까지 싣고, 20ft 가 40ft 보다
          //   무거울 수도 있다**(40ft 에 부피만 큰 가벼운 화물을 넣기도 한다).
          //  ★ 2.52-03 — **리스트 무게가 «빈칸/0» 이면 EDI 무게를 지우지 않는다.**
          //    규칙(1.23 «무게는 리스트가 기준»)은 그대로다 — 다만 그것은 **리스트에 값이 있을 때** 하는 말이다.
          //    실측: `records.wt = 0` 이 `parseListWeightKg(0) → 0` 으로 EDI 27,600kg 을 덮고 있었다.
          //    NSFR 2616N 은 **140대 전부**, 전 항차 합계 **1,032대** 가 이렇게 무게를 잃고 있었다.
          //    ⚠ 화면 두 곳이 서로 다른 값을 보고 있었다 —
          //      자동 가이드(SearchPanel.allContainers 경로)는 «27.6t» 로 트윈 하중까지 계산해 막는데,
          //      양하 탭 리스트·미르(이 경로)는 무게 칸이 통째로 비어 있었다(실선 확인).
          //    ⚠ 0kg 컨테이너는 없다 — 타레만 2톤이다. 0 은 언제나 «값 없음»이지 «0킬로»가 아니다.
          if (k === 'wt') { const _w = plausibleListWtKg(v); if (_w > 0) safeR.wt = _w; return; }   // 톤 보정 후 리스트 값 채택 · 4.08-02: 컨 하나 40톤 초과는 제외
          //  3.52: 선사는 «더 자세한 쪽» — 세관이 뭉쳐 준 값이 EDI 의 자식(DSL·CSC·MAS)을 덮지 않는다(utils 한 벌).
          //    ⚠ 이 목록이 화면 본류다(컨 목록·카고플랜 색·베이플랜 라벨·CSV). 536행만 고치면 여기로 새 나간다(감사 실측 17대).
          if (k === 'op') { safeR.op = pickCarrierOp(v, ediBase && ediBase.op, voyage?.info?.vsl); return; }
          safeR[k] = v;
        } else {
          // EDI에 없는 컨번호 → 리스트만 있는 항목 (참고용으로 허용)
          //  4.08-02 (감사 지적): 리스트 전용 컨의 무게도 같은 문지기 — 톤 보정 + 컨 하나 40톤 초과는 무게 없음(EDI 가 있는 갈래와 한 벌).
          if (k === 'wt') { const _w = plausibleListWtKg(v); if (_w > 0) safeR.wt = _w; return; }
          if (v !== 0) safeR[k] = v;
        }
      });
      if (ediBase && ediBase.sl) safeR.slEdi = String(ediBase.sl);   // 4.49: EDI 실은 «다른 자료 실»로(리스트 실이 sl 을 덮어도 남는다)
      if (ediBase && r.iso_pick) safeR.oog = isoPickOog(r, ediBase.oog);   // 4.15 (§7.8-⑨ Fable 판정): 검수사가 고른 규격이면 규격초과(oog) 표식도 고른 규격을 따른다(utils.isoPickOog 한 벌 — 드라이로 골랐으면 OT·FR·규격초과 없음)
      merged[r.cn] = { ...(ediBase || {}), ...safeR, _inList: true, _src: ediBase ? 'both' : 'list' };   // V8.86: 리스트 등록 표식(선적 평택 판정 — 별첨·베이와 동일 원칙)
      //  ★ 4.16: 시프팅 컨에 검수원 작업 기록(재선적 자리 등)만 있으면 리스트 행이 아니라 시프팅 행이다 — 자리 원본(fullEdiMap)이 없어 위 1.76-05 블록을 못 탄 경우에도.
      if (!merged[r.cn]._shift && isShiftOffPtk(shiftConfSet, recMap, mode, r.cn)) merged[r.cn]._shift = mode === 'discharge' ? 'out' : 'in';
    });
    // V7.99-16: 초과 컨(리스트·EDI에 없는데 내려진 것) 합치기 — 양하신고 점검이 보도록.
    //   completed에도 flag:'extra'로 기록되지만, 컨 목록에 없으면 집계에서 빠지므로 여기서 추가.
    const extrasMap = (mode === 'discharge' ? (sec.extras || {}) : {});
    Object.keys(extrasMap).forEach(cn => {
      if (dischUnits && dischUnits.keySus && dischUnits.keySus.has(cn)) return;   // 5.64: 키자리 의심은 양하분이 아니다
      if (!merged[cn]) merged[cn] = { cn, _src: 'extra', pod: 'KRPTK', _extraNote: extrasMap[cn]?.note || '' };
    });
    //  ★ 4.20: 평택 양하분(유닛)인데 행이 없는 컨(완료 기록·터미널 실적만 있는 추가분)도 목록에 · 추가분·통과 표식(컨 상세가 «추가분 — 세관 목록에 없음(신고 대상)» 을 보인다).
    if (dischUnits && dischUnits.basis !== 'edi') {
      for (const cn of dischUnits.set) if (!merged[cn] && !isShiftOffPtk(shiftConfSet, recMap, mode, cn)) merged[cn] = { ...dischargeUnitBareRow(voyage, cn), _src: 'unit' };
      for (const cn of Object.keys(merged)) merged[cn] = markDischargeUnit(merged[cn], dischUnits);
    }
    //  ★ 4.48 — 선사 지시 «본선 잔류»(평택에서 안 내림) 컨 표식. 리스트 총계·전체·미완·완료 칩에서 빼고(평택 양하분 한 벌과 같은 수) «🟡 본선 잔류» 칩·시프팅 예보 칩에서 센다.
    if (mode === 'discharge') {
      const _kp = keepOnboardOf(voyage);
      for (const cn of Object.keys(_kp)) if (merged[cn]) merged[cn] = { ...merged[cn], _keep: _kp[cn] };
      //  ★ 4.53 — 선적 EDI 가 확정한 본선 잔류(파란 ◆ — 시프팅 행이다) 표식. 칩 «🔵 본선 잔류 확정 N» 과 컨 상세가 읽는다.
      const _kcf = keepConfirmedOf(voyage);
      for (const cn of Object.keys(_kcf)) if (merged[cn]) merged[cn] = { ...merged[cn], _keepConf: _kcf[cn] };
    }
    // 2.08-11 (검수사 확정 «실 리스트가 존재 하는데 예상EDI에 있는 가상리스트를 선적리스트에
    //   포함시키는것은 없어야 합니다 — 원천봉쇄», SWAT 2607N 실측: 실번호 리스트 523(F166·E357)이
    //   있는데 예상 EDI 의 __BOOK 자리 523이 별도 행으로 잡혀 목록이 1046으로 두 배):
    //   실번호 리스트가 F/E 각각 가상 자리 수를 채우면 그 가상 자리는 작업 목록에서 뺀다.
    //   부분 리스트만 온 배(실번호 < 자리)는 보수적으로 유지 — 자리 그림(베이플랜·카고플랜)은
    //   raw 전문(fullEdiMap) 기준이라 여기서 빼도 그대로 그려진다. V9.08 원칙: 확정이 오면 그것이 진실.
    //   3.26: 그 규칙을 utils.dropFilledBookingSlots 한 벌로 — 실번호가 자리 **총수**를 채우면 자리 전부, 부분이면 F/E 별(종전).
    //     F/E 별만 보면 F/E 칸이 없는 리스트(동진)에서 E 자리가 남아 목록이 두 배 가까이 됐다(SWBT 2614N 543행).
    //  3.31 (김명보 부장 «선적 dws ==csc dsl로 구분»): 배별 선사 별칭을 **머지 끝에서 한 번** 씌운다.
    //    화면·미르·카고플랜 색이 전부 이 목록을 보므로, 여기서 정해 두면 마감텔리·작업리포트·
    //    검수리스트와 같은 선사가 나온다. 별칭이 없는 배는 값이 그대로다.
    const _mv = Object.values(merged);
    const _spOp = shipOpMapper(String(voyage?.info?.vsl || '').toUpperCase(), _mv.map((c) => c && c.op));
    for (const c of _mv) {
      if (!c || !c.op) continue;
      const _o = _spOp(c.op);
      if (_o !== c.op) c.op = _o;
    }
    const baseContainers = dropFilledBookingSlots(Object.values(merged)).sort((a, b) => {
      const ka = `${a.bay || 'zz'}-${a.row || 'zz'}-${a.tier || 'zz'}`;
      const kb = `${b.bay || 'zz'}-${b.row || 'zz'}-${b.tier || 'zz'}`;
      return ka.localeCompare(kb);
    });

    // M4.9e-fix 2단계: 선적 모드 — 실체 위치 적용
    //   actual 있으면 → 실체 위치로 그리드에 그려짐
    //   계획 위치는 _bay_planned/_row_planned/_tier_planned에 보존 (보고서/UI용)
    //   1.55-03: 양하도 실체가 있으면 승격 — 양하 EDI 는 원래 실체지만, 검수원이 자리를 고치면 bay_actual 이 새 실체다.
    {
      return baseContainers.map(c => {
        if (c.bay_actual && c.row_actual && c.tier_actual) {
          return {
            ...c,
            // 그리드/검색용 effective 위치
            bay: c.bay_actual,
            row: c.row_actual,
            tier: c.tier_actual,
            // 계획 위치 보존 (보고서/모달 표시용)
            _bay_planned: c.bay,
            _row_planned: c.row,
            _tier_planned: c.tier,
            // TallyOne 1.55: 같은 계획 좌표를 `_edi_*` 이름으로도 내려보낸다 —
            //   `utils.buildSlotUniverse`·`effectivePos` 가 그 이름으로 계획 좌표를 찾는다.
            //   (`effectivePos` 는 실체가 있으면 실체를 먼저 쓰므로 판정은 바뀌지 않는다.)
            _edi_bay: c.bay,
            _edi_row: c.row,
            _edi_tier: c.tier,
            _position_moved: true,
          };
        }
        return c;
      });
    }
    return baseContainers;
  }, [ediMap, recMap, mode, sec.extras, shiftingConfirmed, fullEdiMap, voyage?.swapFix, voyage?.info?.vsl, dischUnits, voyage?.keepOnboard, voyage?.shiftManual]);   // 4.20: dischUnits · 1.76-05 · 2.89-05: 시프팅(확정)이 리스트에 들어가려면 의존에 있어야 한다 · 3.31: 배가 바뀌면 선사 별칭도 다시

  // ★ 3.67 — RZOR 선적 자동 덱플랜. 검수사 «선적 순번대로 자리가 정해지는것만 확실하다면» —
  //   마감텔리 STOWAGE PLAN 을 아직 안 올린 선적 항차는 실은 순번(5.70 _rzorSrc)과 규칙표(36항차 실물)로
  //   컨마다 예측 자리를 놓는다. 검수원이 덱 그림에서 누른 자리(stowagePlan/assign)는 확정으로 들어간다.
  //   ⚠ 올린 덱플랜(decks)이 있으면 그것이 정본이고 이 생성은 쓰지 않는다. RZOR(정책 lolo) 선적만.
  //  ★ 5.70 — 순번 재료(터미널 실적, 없으면 완료 기록 + 실제 자리)와 크레인 베이 한 벌. 덱플랜 생성과 그림의 크레인 구역이 같이 쓴다. 양하는 종전 그대로(터미널 실적만).
  const _rzorSrc = useMemo(() => {
    if (mode !== 'loading') return { map: sec.termWork || {}, craneBay: undefined };
    return { map: rzorSeqSourceOf(sec).map, craneBay: rzorCraneBayOf(sec, _foreLoloOf(voyage)) };
  }, [mode, sec.termWork, sec.completed, sec.termSeen, sec.records, sec.ediContainers, voyage?.info?.forecast]);
  const _rzorGen = useMemo(() => {
    if (mode !== 'loading') return null;
    if (Array.isArray(sec.stowagePlan?.decks) && sec.stowagePlan.decks.length) return null;
    const vsl = voyage?.info?.vsl || '';
    const hints = [voyage?.info?.voy, voyage?.info?.voyage, voyage?.info?.callsign].filter(Boolean);
    const _rz = /RZOR|RIZHAO/i.test(`${vsl} ${voyageKey || ''}`) || isLoloShipByPolicy(vsl, extraPolicies, hints);
    if (!_rz) return null;
    //  ★ 3.70 — 선적 리스트가 아직 없어도 덱플랜(빈 격자)을 그린다. 검수사 2026-09-30 «덱플랜은 항상 보여주는게 나을것 같습니다».
    //    자리는 고정이다(36항차 실물 템플릿 291자리). 목록이 비면 전부 빈자리로 서고, 빈자리 조회창이 «리스트가 아직 없다» 고 알린다.
    const list = containersBase.filter((c) => c && c.cn && !c._slot && !String(c.cn).startsWith('__'));
    try {
      return buildRzorLoadingDeckPlan({ containers: list, termWork: _rzorSrc.map, craneBay: _rzorSrc.craneBay, bayWork: sec.bayWork || null,
                                       foreLolo: _foreLoloOf(voyage).n, foreLoloFull: _foreLoloOf(voyage).full,   // 4.30: 예보 «LO LO N»
                                       assign: sec.stowagePlan?.assign || null, voy: voyage?.info?.voy_l || voyage?.info?.voy || '' });   // 선적 항차(R106W) — info.voy 는 양하 항차(R106E)
    } catch (e) { console.warn('[3.67] RZOR 덱플랜 생성 실패', e); return null; }
  }, [mode, containersBase, sec.stowagePlan, _rzorSrc, sec.bayWork, voyage?.info?.vsl, voyage?.info?.voy, voyage?.info?.forecast?.mode, voyage?.info?.forecast?.lolo?.n, voyage?.info?.forecast?.lolo?.full, voyageKey, extraPolicies]);
  //  ★ 5.37 — RZOR 선적 입력(수석 엑셀 LOAD.xlsm 흡수 · rzorLoad). 수석이 앱에 한 줄이라도 넣었으면 그 입력이 STOWAGE PLAN 의 정본이다 —
  //    메일로 온 PLAN(수집기가 올린 stowagePlan)·자동 생성보다 앞선다(검수사 2026-12-03 «새로운 앱을 만드는게 아닙니다» → 덱플랜 화면·출력은 있던 것 그대로).
  const _rzorSeqPlan = useMemo(() => {
    if (mode !== 'loading') return null;
    const node = voyage?.loading?.rzorSeq;
    if (!node || !Object.keys(node).length) return null;
    try { return rzorSeqPlanOfVoyage(voyage, containersBase); }   // 출력 허브·검색 패널·요약 카드와 같은 한 벌
    catch (e) { console.warn('[5.37] RZOR 선적 입력 → 덱플랜 실패', e); return null; }
  }, [mode, voyage?.loading?.rzorSeq, voyage?.loading?.rzorList, containersBase, voyage?.info?.voy_l, voyage?.info?.voy]);
  //  5.37: 선적 입력 상자는 RZOR 선적에서 수석(수석검수·부수석·테스터)·소유자·관리자에게만 — 일반 검수원 화면은 그대로.
  const _isRzorVoy = /RZOR|RIZHAO/i.test(`${voyage?.info?.vsl || ''} ${voyageKey || ''}`);
  const _canRzorInput = (() => { try { return (canOpenChief(inspector, isOwnerName(inspector)) && !isExecOnly(inspector)) || isAdminUser(inspector); } catch (e) { console.warn('[5.37] 수석 판정 실패', e); return false; } })();
  const _deckPlanEff = _rzorSeqPlan || _rzorGen || voyage?.[mode]?.stowagePlan;   // LOLO 탭이 그리는 것 — 수석 입력 → 올린 것 → 생성

  // V9.03: 검수 리스트/검색/출력허브용 목록에 긴급/수화물 마커 주입
  const containers = useMemo(
    () => {
      const base = tagForecastMarks(containersBase, urgentSet, luggSet, _fc?.luggageSeals || null, specSet);   // 2.08-07
      // 1.85-06 (검수사 지적 «덱이 보이면 컨이 지정되어 있는거 아닙니까» — 맞다): 덱플랜(stowagePlan)의
      //   갠트리(lolo)·자리(pos)·2단(dbl) 지정을 조회용 컨 속성에 병합한다. RZOR R089E 실측 — 덱플랜은
      //   와 있는데(갠트리 49) ediContainers 엔 주입 전이라 «LOLO 리스트» 조회가 0건이었다.
      //   화면(DeckPlanView)은 plan 을 직접 그려 보였고, 조회(nlSearch)만 못 보던 불일치를 여기서 없앤다.
      //   3.67: 생성 덱플랜(_rzorGen)이면 **확정 자리만** pos·lolo 로 넣는다(예측은 자리가 아니다 — 그림에만 있다).
      const _gen = !_rzorSeqPlan && !!_rzorGen;   // 5.37: 수석 입력이 있으면 그것이 정본(확정 자리)
      const _pl = _rzorSeqPlan || (_gen ? _rzorGen : sec.stowagePlan);
      const decks = _pl?.decks;
      if (!Array.isArray(decks) || !decks.length) return base;
      const mark = {};
      for (const dk of decks) for (const s of (dk?.slots || [])) if (s && s.cn && !s.empty) mark[s.cn] = s;
      if (!Object.keys(mark).length) return base;
      //  4.04-02: 덱플랜 좌표(C_8_21) — X-RAY 탭과 같은 값을 모든 목록(통계·CSV·검색·리스트)이 쓴다. 생성 플랜은 확정 자리(sure)만.
      const _dcm = deckCoordMap(_pl);
      const out = base.map(c => {
        const s = mark[c.cn];
        if (!s) return c;
        if (_gen) return s.sure ? { ...c, lolo: c.lolo || !!s.lolo, pos: c.pos || s.pos || '' } : c;   // 예측은 자리가 아니다 — 콘앱·현황 카드(RTDB)와 같은 답(감사 C)
        // 2.06 (검수사 실측 «RZOR 자료에서 수화물이 안보입니다» — SPSU2019220): RZOR 수화물은 별도 리스트가
        //   아니라 **덱플랜 칸의 LUG 마킹**으로 온다. 파서(rzorPlan)는 flags 로 뽑고 있었는데 여기 병합이
        //   버려서 보라 박스·브리핑·«수화물» 조회에 안 잡혔다. 긴급 플래그도 같이 얹는다.
        const _fl = Array.isArray(s.flags) ? s.flags : [];
        return { ...c, lolo: c.lolo || !!s.lolo, pos: c.pos || s.pos || '', dbl: c.dbl || !!s.dbl,
          lugg: c.lugg || _fl.includes('LUG'), urgent: c.urgent || _fl.includes('긴급') };
      });
      for (let i = 0; i < out.length; i++) {   // 4.04-02: 좌표 붙이기(생성 플랜은 확정 자리만 — 예측은 자리가 아니다)
        const k = _dcm.get(out[i].cn);
        if (k && (!_gen || (mark[out[i].cn] && mark[out[i].cn].sure))) out[i] = { ...out[i], deckPos: k };
      }
      if (_gen) return out;   // 3.67: 생성 플랜엔 덱 전용 컨이 없다(컨 목록에서 만든 것)
      // 2.06-02 (검수사 «리스트 목록에도 카드색이 반영안됨» — R090E 실측): SPSU2019220 은 EDI(208)에도
      //   양하 리스트(208)에도 없고 **덱플랜에만 있다**. 그래서 리스트에 행 자체가 없어 보라 카드가
      //   나올 수 없었다. 덱플랜 전용 LUG(수화물) 컨만 행으로 추가한다 — R087E(163/164, 수화물 +1)처럼
      //   수화물은 실작업 대상이라 총계에 드는 것이 현장과 맞다. 다른 덱 전용 컨은 추가하지 않는다(외과적).
      const have = new Set(out.map(c => c.cn));
      for (const [cn, s] of Object.entries(mark)) {
        if (have.has(cn)) continue;
        const _fl = Array.isArray(s.flags) ? s.flags : [];
        if (!_fl.includes('LUG')) continue;
        // 2.06-04: 카톡·메시지로 «내린다» 통보가 오면 카드의 [양하 확정] 버튼으로 확정 —
        //   확정(luggConfirm)되면 _deckOnly 가 풀려 총계(전체)에 편입되고 미정 칸에서 빠진다.
        const _cf = !!(sec.luggConfirm && sec.luggConfirm[cn]);
        out.push({ cn, l4: cn.slice(-4), iso: String(s.iso || '').replace(/\s/g, ''), fe: s.fe || '',
          bay: s.bay || '', row: s.row || '', tier: s.tier || '', pos: s.pos || '',
          lugg: true, urgent: _fl.includes('긴급'), lolo: !!s.lolo, dbl: !!s.dbl,
          _deckOnly: !_cf, _luggConfirmed: _cf, ...(_dcm.get(cn) ? { deckPos: _dcm.get(cn) } : {}) });
      }
      return out;
    },
    [containersBase, urgentSet, luggSet, _fc, _fcApply, sec.stowagePlan, sec.luggConfirm, _rzorGen, _rzorSeqPlan]);   // 3.67: 생성 덱플랜도 의존

  //  3.21: «선미 김판석 선수 이종부» 를 호기로 가릴 재료 — 항차 한 번만 재고 탭에 내린다(§4-4 한 벌).
  //    ListTab·LoloTab 은 항차를 통째로 안 받으므로(빌드 스코프 검사가 잡았다) 여기서 구해 prop 으로 준다.
  const _bowStern = useMemo(() => { try { return craneBowSternOf(voyage); } catch (e) { return null; } },
    [voyage?.discharge?.termWork, voyage?.loading?.termWork, voyage?.discharge?.completed, voyage?.loading?.completed]);

  // ── TallyOne 1.8: 리퍼 온도 확인 ─────────────────────────────────────────
  //   "작업전 먼저 선박을 선택합니다. 그러면 앱은 리퍼 유무를 판단하고 있으면 리퍼메모 화면을
  //    띄워 줍니다"(검수사 확정 2026-08-04). 아직 확인 안 한 리퍼가 남아 있을 때만 자동으로 뜬다.
  //   확인을 마치면 다시 안 뜨고, 상단 「❄ 리퍼 N」 버튼으로 언제든 다시 연다.
  //   대상 = **풀 리퍼만**(검수사 확정 2026-08-04). 공 리퍼는 전원을 안 꽂아 잴 것이 없다.
  //   ReeferMemoModal.isReefer 와 **같은 식**이어야 한다 — 버튼 숫자와 모달 줄 수가 어긋나면 안 된다.
  const reefers = useMemo(
    () => (containers || []).filter(isReeferTarget),   // 4.57: 판정 한 벌 — reeferList.isReeferTarget (3.60-10 풀 리퍼만 · 3.70-01 리퍼드라이·제작컨·수화물 제외)
    [containers]);
  const rfUnchecked = useMemo(() => reefers.filter(c => !c.rfCheckedAt).length, [reefers]);
  const [showReefer, setShowReefer] = useState(false);

  //  3.25: 리퍼 온도 상태 한 벌 — 화면·마감점검이 같은 것을 본다(규범 §4-4).
  const rfSummary = useMemo(() => reeferTempSummary(containers || []), [containers]);

  // V8.06: LOLO/IFCSUM 선박 판정 — 컨테이너에 베이 위치가 하나도 없으면 LOLO 전용.
  //   RIZHAO ORIENT 등 RORO/LOLO 혼용선은 IFCSUM(베이 없음)으로 명세만 제공된다.
  //   베이 그림이 무의미하므로 리스트 기반 LOLO 탭을 노출한다(기존 베이 선박엔 영향 0).
  const isLoloShip = useMemo(() => {
    // V8.09-07: LOLO 판정을 선박정책(lolo 플래그)으로 변경 (사용자 확정 2026-06-18).
    //   기존 "모든 컨에 bay/row/tier 없음"은 일반 베이 선박(TPMZ)이 위치정보 없이 올라오면
    //   LOLO로 오판 → LOLO 탭 자동전환·수석 LOLO 리스트 오생성. LOLO는 RZOR만.
    const vsl = voyage?.info?.vsl || '';
    const hints = [voyage?.info?.voy, voyage?.info?.voyage, voyage?.info?.callsign].filter(Boolean);
    return isLoloShipByPolicy(vsl, extraPolicies, hints);
  }, [voyage, extraPolicies]);
  //  5.76 관리자 호기 보기 — 이 배를 나가면 끝난다. 기존 방식에서 호기를 고르면 그 호기의 베이를 보이게 베이뷰로 옮기고, 끝내면 되돌린다.
  const viewEq = useViewCrane();
  const _fromClassic = useRef(false);
  useEffect(() => () => clearViewCrane(), [voyageKey]);
  useEffect(() => {
    if (viewEq) {
      if (tab === 'search' && workStyle === 'classic' && !isLoloShip) { _fromClassic.current = true; setBvAuto(null); setWorkStyle('bayview'); }
      return;
    }
    if (_fromClassic.current) { _fromClassic.current = false; if (viewCraneEndWhy() !== 'reg') setWorkStyle('classic'); }
  }, [viewEq, tab]);   // eslint-disable-line react-hooks/exhaustive-deps

  //  ★ 4.40 — 미르 [이동](guideGoto.js): 이 항차 요청이면 «작업 시작» 탭 · 기존 방식 · 그 모드로 열고 SearchPanel → 자동 가이드가 그 베이로 가게 넘긴다.
  //    화면이 열리는 순간(홈·다른 화면에서 눌러 App 이 옮겨 온 때)과 열려 있는 동안(알림) 둘 다 꺼내 간다. 미르 플랜 덮개(mirPlan)는 꺼내 가지 않는다.
  //    LOLO 배(셀 좌표 없음)는 자동 가이드가 없다 — 옮기지 않고 앱 띠 한 줄로 알린다. ⚠ isLoloShip 아래에 둔다(의존이 아니라 ref 로 읽지만 순서를 지킨다).
  const [mirGoto, setMirGoto] = useState(null);
  const _loloRef = useRef(isLoloShip);
  _loloRef.current = isLoloShip;
  useEffect(() => {
    if (mirPlan) return undefined;
    const take = () => {
      const g = mirGotoTake(voyageKey);
      if (!g) return;
      if (_loloRef.current) { try { window.dispatchEvent(new CustomEvent('writeNotice', { detail: { message: '이 배는 자동 가이드가 없어 베이로 옮길 수 없어요(덱플랜 배).' } })); } catch (e) { /* 알릴 화면 없음 */ } return; }
      //  5.73 — 새 작업 화면 안에서 부른 이동은 새 화면에 머문다(BV 가 SearchPanel 에 mirGoto 를 넘긴다).
      setMode(g.mode); if (!(isWorkNew() && _hoRef.current.workStyle === 'bayview' && !_loloRef.current)) setWorkStyle('classic'); setTab('search'); setMirGoto(g);
      //  자동 가이드가 끝내 맡지 못하면(가이드가 안 열림 — 완료 보기·수동 기억 등) 미르가 «옮길게요» 한 뒤 조용히 끝나지 않게 한 줄(감사 상-2). 맡았으면(busy·done) 가이드가 알린다.
      setTimeout(() => {
        if (mirGotoState(g.seq) !== 'taken') return;
        mirGotoFinish(g.seq);
        try { window.dispatchEvent(new CustomEvent('writeNotice', { detail: { message: `${g.quiet ? '' : '미르가 '}${g.bay}번 베이로 옮기지 못했어요 — 자동 가이드가 열리지 않았어요. [🤖 자동 가이드] 를 눌러 장 칩에서 고르세요.` } })); } catch (e) { /* 알릴 화면 없음 */ }
      }, 6000);
    };
    take();
    window.addEventListener(MIR_GOTO_EVENT, take);
    return () => window.removeEventListener(MIR_GOTO_EVENT, take);
  }, [voyageKey, mirPlan]);   // eslint-disable-line react-hooks/exhaustive-deps

  //  ★ 5.61 — 작업 보고 창 [📖 교대 인계](gm-handover-open): 받는 쪽(SearchPanel)은 «작업 시작» 탭·기존 방식에서만 떠 있다. 다른 탭이면 그 탭으로 옮기고 화면이 뜬 뒤 한 번 다시 알린다.
  const _hoRef = useRef({});
  _hoRef.current = { tab, workStyle };
  useEffect(() => {
    const on = (e) => {
      const d = (e && e.detail) || {};
      if (d.relay || (d.voyageKey && String(d.voyageKey) !== String(voyageKey))) return;
      const c = _hoRef.current;
      if (c.tab === 'search' && (c.workStyle !== 'bayview' || isWorkNew())) return;   // 이미 떠 있다 — SearchPanel 이 바로 받는다
      setWorkStyle('classic'); setTab('search');
      setTimeout(() => window.dispatchEvent(new CustomEvent('gm-handover-open', { detail: { voyageKey, relay: true } })), 400);
    };
    window.addEventListener('gm-handover-open', on);
    return () => window.removeEventListener('gm-handover-open', on);
  }, [voyageKey]);

  //  ★ 3.53 — 홈 카드 «⚠ 목적지 확인» 배지로 들어왔으면 **그 컨 상세를 바로 편다.**
  //    검수사 «둘중 한군데를 누르면 상세카드가 나오고 수정 할수 있게». 쪽지는 한 번만 읽힌다(podFocus).
  //  ⛔ **이 블록은 `containers` useMemo «아래»에 있어야 한다.** 의존 배열은 콜백과 달리 **렌더 중
  //     그 자리에서 평가**되므로, 위에 두면 `const containers` 의 TDZ 에 걸려
  //     «Cannot access 'containers' before initialization» 으로 **항차 화면이 통째로 죽는다**
  //     (재감사 실측 2026-09-16 — 실 KSKM 자료 렌더가 그대로 예외를 던졌다). 3.51-02 과 같은 계열이고,
  //     `smoke_scope` 는 바인딩이 있으니 0건을 내서 못 잡는다. 옮기지 마라.
  //  ⚠ 쪽지는 이 항차 것만 꺼낸다 — 자료가 아직 없으면 꺼내지 않고 다음 그림을 기다린다.
  useEffect(() => {
    //  ⚠ 자료가 아직 없으면 **꺼내지 않는다** — 먼저 꺼내면 그 쪽지를 읽고 버려 못 연다(재감사 지적 경7).
    if (!Array.isArray(containers) || !containers.length) return;
    const f = consumePodFocus(voyageKey);
    if (!f) return;
    if (f.mode && f.mode !== mode) { setMode(f.mode); setPodFocus(f); return; }   // 모드가 다르면 모드를 옮기고 다음 그림에서 연다
    const hit = containers.find((x) => x && String(x.cn || '').toUpperCase() === f.cn);
    if (hit) setDetailC(hit);
  }, [containers, mode, voyageKey]);

  // V8.06: RORO/LOLO 혼용선(셀 좌표 없는 IFCSUM)이면 최초 1회 자동으로 LOLO 탭으로 전환.
  //   양하 탭의 EDI↔리스트 매칭 경고("리스트에 없음")는 이 선박엔 부적절(EDI가 곧 리스트)하므로
  //   LOLO 탭을 기본으로 열어 검수사가 바로 작업하게 한다. 이후 사용자가 탭을 바꾸면 그 선택을 존중.
  const loloAutoSwitched = useRef(!!back);   // 5.73: 하던 자리로 왔으면 LOLO 자동 전환이 덮지 않는다
  useEffect(() => {
    if (isLoloShip && !findUi && !loloAutoSwitched.current) {   // 5.73: 새 화면은 LOLO 배도 [찾기] 장부터 — LOLO 는 [작업 시작]과 아래 탭이 연다
      loloAutoSwitched.current = true;
      setTab('lolo');
    }
  }, [isLoloShip]);

  // M3.5.5: 선박 정책 매칭 (DEFAULT + Firebase extra)
  const shipPolicy = useMemo(() => {
    const vsl = voyage?.info?.vsl || '';
    return matchShipPolicy(vsl, extraPolicies);
  }, [voyage, extraPolicies]);
  //  ★ 3.72-02 — 리퍼 체크 안 하는 배(머스크 계열 · 선박 정책 «리퍼 체크 안 함») — 알람을 만드는 모든 입구가 이 값 하나를 읽는다(규범 §4-4).
  //    사전 carrier 는 늦게 도착할 수 있어 메모하지 않고 매 렌더 읽는다(싸다).
  const rfSkipShip = isReeferCheckSkipped(voyage?.info, shipPolicy,
    (typeof window !== 'undefined' && window.__fbShipBayDict) ? window.__fbShipBayDict[String(voyage?.info?.vsl || '').toUpperCase()]?.carrier : '');

  // M3.5.5: 정책 적용 대상 컨테이너 (sealMode 표시용)
  const sealTargets = useMemo(() => {
    if (!shipPolicy) return { byCn: {}, list: [] };
    const byCn = {};
    const list = [];
    (containers || []).forEach(c => {
      const sm = applyPolicyToContainer(shipPolicy, c);
      if (sm) {
        byCn[c.cn] = sm;
        list.push({ ...c, _sealMode: sm });
      }
    });
    return { byCn, list };
  }, [shipPolicy, containers]);

  // ── 1.87 (검수사 확정 — ATPR·WEIHAI 엠티실): 항차 엠티실 범위(복수 구간)와 정리 ──
  //   «엠티실이 6자리인데 앞세자리는 같습니다 … 100개가 넘어가면 앞자리 세자리가 바뀝니다.
  //    그때는 1. 521001~522000 2. 523001~524000 이런식으로» — 구간 여러 개.
  //   «번호가 입력되면 그걸 정리해서 리스트로 제출 … 200개를 입력했고 컨테이너가 168개라면
  //    32개의 잔여 실번호 리스트도 제출해야 합니다. 그래야 오기입 문제를 찾습니다.»
  const esealRanges = voyage?.loading?.esealRanges?.list || null;   // [{from,to}]
  const esealInfo = useMemo(() => {
    if (shipPolicy?.mode !== 'attach' || !sealTargets.list.length) return null;
    const targets = sealTargets.list;
    // 베이별·규격별 분포
    const byBay = {};
    for (const c of targets) {
      const b = parseInt(c.bay, 10);
      const k = Number.isFinite(b) ? b : '?';
      const sz = sizeLenKnown(c) === '20' ? '20' : '40';   // 4.88: 규격 길이 한 벌(tallyReport.sizeLenKnown) · 3.60-12: 장비코드 DC20 도 20
      const v = byBay[k] = byBay[k] || { n: 0, s20: 0, s40: 0 };
      v.n++; v[sz === '20' ? 's20' : 's40']++;
    }
    // 범위 전개(구간당 10,000 가드) — 사용/잔여
    const pool = esealPoolOf(esealRanges);   // 3.71: 음성 입력(esealVoice)과 한 벌
    const usedPairs = [];
    for (const c of targets) {
      const e = String(recMap[c.cn]?.eseal ?? c.eseal ?? '').trim();
      if (e) usedPairs.push({ cn: c.cn, seal: e });
    }
    const usedSet = new Set(usedPairs.map(u => u.seal));
    const remain = pool.filter(s => !usedSet.has(s));
    return { targets, byBay, ranges: esealRanges || [], pool, usedPairs, remain };
  }, [sealTargets, esealRanges, recMap, shipPolicy]);

  // TallyOne 2.01 (검수사 확정 «양하 탭이든 선적 탭이든 어디든 브리핑 해달라고 하면 그자리에서» ):
  //   인라인 즉답 카드가 브리핑을 직접 내도록 재료 한 벌(briefCtx)로 묶어 내린다 — SearchPanel 1043행과 같은 재료.
  //   ⚠ prop 체인: VoyagePage → ListTab/LoloTab → InlineAnswerCard (1.98 교훈 — 시그니처 전부 갱신).
  // 2.03: 데미지 예약 승격 — 자료가 도착해 예약 컨이 이 항차(양하·선적 어느 쪽이든)에 나타나면
  //   pendingDamage → voyages/{key}/photos 로 옮긴다(멱등 — waiting 만, 승격 후 promoted 마킹).
  //   승격되면 기존 경로(CARGO DAMAGE REPORT·조회 사진·색인)가 그대로 동작한다.
  // 2.06-01 (검수사 «항차 목록에서도 LUG 표기가 없습니다»): 수화물의 정본 통로는 info.forecast.luggageCns —
  //   홈 항차 카드(🧳 배지)·검증 면제(lugCns)·브리핑이 전부 이걸 본다. RZOR 은 수화물이 덱플랜 LUG 로만 와서
  //   이 통로가 비어 있었다. 덱플랜에서 발견한 LUG 컨을 forecast.luggageCns 로 승격(합집합, 다를 때만 1회 PATCH).
  const lugPromoRef = useRef('');
  const pmWriteRef = useRef('');   // 3.60-06 (진단 M13): PORT-MIS 부두 자동 저장은 같은 값을 한 번만 쓴다(종전엔 렌더마다)
  useEffect(() => {
    if (lugPromoRef.current === voyageKey) return;
    const found = new Set();
    for (const _m of ['discharge', 'loading']) {
      const decks = voyage?.[_m]?.stowagePlan?.decks;
      if (!Array.isArray(decks)) continue;
      for (const dk of decks) for (const sl of (dk?.slots || []))
        if (sl && sl.cn && !sl.empty && Array.isArray(sl.flags) && sl.flags.includes('LUG')) found.add(String(sl.cn).toUpperCase());
    }
    if (!found.size) return;
    const cur = (Array.isArray(voyage?.info?.forecast?.luggageCns) ? voyage.info.forecast.luggageCns : []).map((x) => String(x || '').trim().toUpperCase()).filter(Boolean);
    const merged = Array.from(new Set([...cur, ...found]));
    if (merged.length === cur.length) { lugPromoRef.current = voyageKey; return; }   // 이미 다 있음
    lugPromoRef.current = voyageKey;
    fbUpdateVoyageInfo(voyageKey, { 'forecast/luggageCns': merged }).catch((e) => console.warn('[러기지 컨 저장] 못 했어요(무해):', e && e.message));
  }, [voyageKey, voyage]);

  const dmgPromoRef = useRef('');
  useEffect(() => {
    if (dmgPromoRef.current === voyageKey) return;
    const cns = new Set();
    for (const _m of ['discharge', 'loading']) {
      const sec2 = voyage?.[_m] || {};
      Object.keys(sec2.ediContainers || {}).forEach((k) => { if (/^[A-Z]{4}\d{7}$/.test(k)) cns.add(k.toUpperCase()); });
      Object.keys(sec2.records || {}).forEach((k) => { if (/^[A-Z]{4}\d{7}$/.test(k)) cns.add(k.toUpperCase()); });
    }
    if (!cns.size) return;   // 자료가 아직 — 다음 갱신 때 다시
    dmgPromoRef.current = voyageKey;
    (async () => {
      try {
        const pend = await fbGetPendingDamage();
        for (const [cn, entries] of Object.entries(pend || {})) {
          if (!cns.has(String(cn).toUpperCase())) continue;
          const waiting = Object.values(entries || {}).filter((e) => e && e.status === 'waiting');
          if (waiting.length) await fbPromotePendingDamage(voyageKey, cn, waiting);
        }
      } catch (e) { console.warn('[데미지 예약] 승격 확인 실패:', e); }
    })();
  }, [voyage, voyageKey]);

  // ★ 3.61 (구조 판 B): 사진 본체는 `photos/{항차}` 를 이 화면이 열렸을 때만 받는다 — 홈 루트 구독에서 사진이 빠진다.
  //   옛 자리(voyage.photos, 이관 전 항목)와 합쳐 종전 소비처(카드·미르·조회 썸네일)에 같은 모양으로 준다.
  const [extPhotos, setExtPhotos] = useState(null);
  useEffect(() => { setExtPhotos(null); if (!voyageKey) return undefined; return fbSubscribeVoyagePhotos(voyageKey, setExtPhotos); }, [voyageKey]);
  const photosAll = useMemo(() => {
    const legacy = voyage?.photos || null;
    if (!extPhotos || !Object.keys(extPhotos).length) return legacy;
    return { ...(legacy || {}), ...extPhotos };
  }, [voyage?.photos, extPhotos]);
  //   SearchPanel(안쪽 컴포넌트들이 voyage.photos 를 직접 본다)·BayViewWork 에는 사진을 합친 항차 사본을 준다 — 같은 모양, 자리만 넓힘.
  const voyageUi = useMemo(() => (photosAll && photosAll !== (voyage?.photos || null) ? { ...(voyage || {}), photos: photosAll } : voyage), [voyage, photosAll]);
  const briefCtx = useMemo(() => ({
    //  ★ 2.50-02 — `info` 를 같이 싣는다. 미르가 순서를 부르려면 접안 방향(`berthSide`)·IMO 가 필요한데,
    //    `InlineAnswerCard` 는 `voyage` 를 안 받는다(prop 체인: VoyagePage → ListTab/LoloTab → InlineAnswerCard).
    //    🔴 2.50-01 이 그 자리에서 `voyage?.info` 를 그대로 참조해 **앱 전체 크래시**를 냈다.
    //      898행 주석이 «시그니처 전부 갱신 (1.98 교훈)» 이라고 이미 경고하고 있었는데 또 밟았다.
    info: voyage?.info || null,
    //  ★ 3.41: 항차 원본·키 — 한 벌 엔진(mirAnswer)이 창구 15건(마감텔리·해치·현측·보류·커트씰…)을 보려면 필요하다.
    //    InlineAnswerCard 가 voyage 를 직접 참조하지 않게(2.50-01 교훈) 여기 실어 내린다.
    voyage: voyage || null, voyageKey: voyageKey || '',
    portMisData: portMisData || {}, pilotForecast: pilotForecast || {}, inspector: inspector || '',   // 3.41(감사 8): 입출항·도선 답 재료 — 카드가 직접 답하므로 실어 내린다
    isChief: (() => { try { return isChief(inspector); } catch (e) { return false; } })(),   // 3.41: 카드도 수석 통계 게이트를 지난다
    //  ★ 3.6-01: 페이스 분자 — 이 항차의 **양하+선적 전부**. 분모가 접안~이안이므로 분자도 그래야 한다.
    //    (같은 이유로 여기서 실어 내린다 — InlineAnswerCard 는 voyage 를 안 받는다. 위 2.50-01 교훈.)
    doneAtsAll: voyageDoneAts(voyage),
    //  ★ 2.62: 조 단위 갱 배분 — **함수로** 싣는다(값으로 실으면 memo 가 낡아 «일이 끝나가도 답이 같다»).
    //    InlineAnswerCard 는 voyage 를 안 받는다(1.98·2.50-01 교훈) — 여기서 클로저로 감싼다.
    gangBrief: () => { try { const d = (typeof window !== 'undefined' && window.__fbShipBayDict) ? window.__fbShipBayDict[String(voyage?.info?.vsl || '').toUpperCase()] : null; const de = d ? (d.bayDef || d) : null; return gangBriefLines(buildGangShift(voyage, de, { compMap: compMap || null })); } catch (e) { return null; } },
    gangShift: (n) => { try { const d = (typeof window !== 'undefined' && window.__fbShipBayDict) ? window.__fbShipBayDict[String(voyage?.info?.vsl || '').toUpperCase()] : null; const de = d ? (d.bayDef || d) : null; return answerGangShift(voyage, de, { nGangs: n || null, compMap: compMap || null }); } catch (e) { return null; } },
    //  2.63: 스트립용 구조 데이터 — 그림은 GangStrip 이 그린다(계산은 buildGangShift 한 벌).
    gangShiftData: (n) => { try { const d = (typeof window !== 'undefined' && window.__fbShipBayDict) ? window.__fbShipBayDict[String(voyage?.info?.vsl || '').toUpperCase()] : null; const de = d ? (d.bayDef || d) : null; return buildGangShift(voyage, de, { nGangs: n || null, compMap: compMap || null }); } catch (e) { return null; } },
    //  ★ 3.8: 호기별 검수원·작업량 — 함수로 싣는다(InlineAnswerCard 는 voyage 를 안 받는다 · 값으로 실으면 memo 가 낡는다).
    crewAnswer: (cq) => { try { return answerCraneCrew(voyage, cq); } catch (e) { console.warn('[3.8] 호기 검수원 답 실패', e); return null; } },
    //  ★ 2.52-01 — **완료 표를 같이 싣는다.** 이 화면의 `containers` 에는 `_comp` 가 없다.
    //    완료는 별도 `compMap` 으로 다니는데(GuidedWorkPanel 도 둘을 따로 받는다), 미르는 `_comp` 를
    //    보고 있어서 한 대를 내린 직후에도 «남은 140대 (완료 0대)» 라고 답했다 — 실선에서 잡혔다.
    //    ⚠ SearchPanel 의 `allContainers` 는 `_comp` 가 붙어 오므로 그쪽은 안 넘긴다(그대로 동작).
    comp: compMap || null,
    photos: photosAll,   // 2.05: 조회 결과 컨의 사진(데미지·메일 사진)을 인라인 카드가 보여준다 · 3.61: 새 자리 합본
    //  ★ 2.57: 시프팅 맵 — 이 화면 ctx 에만 빠져 있어 시프팅 질문이 «없다»로 나왔다. SearchPanel:1109 와 같은 벌.
    //    InlineAnswerCard 는 voyageKey·voyage 를 안 받으므로(1.98·2.50-01 교훈 — 부모 변수 직접 참조 금지) 여기 실어 내린다.
    shiftMap: (() => { try { return shiftingMapForDisplay(voyageKey, voyage); } catch (e) { return null; } })(),
    pairs: (() => { try { return getBayPairs(containers, voyage?.info?.imo || '', voyage?.info?.vsl || ''); } catch (e) { return null; } })(),
    rfSkip: rfSkipShip,   // 3.72-02: 선사 MAE 도 포함 — 판정 한 벌
    eseal: esealInfo ? {
      n: esealInfo.targets.length, byBay: esealInfo.byBay, ranges: esealInfo.ranges,
      poolN: esealInfo.pool.length, usedN: esealInfo.usedPairs.length, remainN: esealInfo.remain.length,
    } : null,
  }), [photosAll, containers, voyage, shipPolicy, rfSkipShip, esealInfo, voyageKey, portMisData, pilotForecast, inspector]);   // ★ 2.57: 합계 자료가 빠져 실적 갱신이 답에 안 실렸다 · voyageKey 는 shiftMap 재료 · 3.41: 입출항·도선·검수원

  // 새 선박 정책 묻기 (M6.45: 1일 1회 — localStorage에 마지막 묻기 날짜 저장)
  //   - 정책 등록되면 shipPolicy 매칭되어 다시 안 뜸 (기존 동작)
  //   - 등록 안 하고 닫기 → 같은 날 다시 안 뜸, 다음 날부터 다시 표시
  //   - 선박별 키 (IMO 또는 vsl)로 구분 — 다른 선박 작업하면 그건 또 뜰 수 있음
  // M6.45: Firebase 백업 추가 — localStorage 작동 안 하는 환경에서도 적용
  //   다른 폰/브라우저에서 같은 검수원이 접속해도 1일 1회 보장
  //  ★ 4.42-01 (검수사 2026-10-21 13:00 «선박마다 실 정책을 지정하면 그만인데 왜 매번 띄우는지 모르겠습니다» · 13:01 «한번 지정하면 사용자가 바꾸기 전까지는
  //    1년이든 2년이든 다시 띄우면 안됩니다»): 정책 목록 구독(위)과 이 효과가 화면을 여는 같은 커밋에서 돌아, 여기서는 목록이 들기 전의 빈 목록으로
  //    «정책 없음» 을 정하고 아래 보관소 확인을 기다린 뒤 창을 띄웠다 — 목록이 곧 들어와도 이미 시작한 것은 멈추지 않았다.
  //    실측(보관소 2026-10-21) — DJCT(09-23 등록 → 10-20 최원형) · KKLC(09-14 → 10-10 이인철) · MCSN(08-23 → 09-28) 정책이 있는데 떴다.
  //    ⇒ 목록을 받은 뒤에만 판단한다. 목록을 못 받으면(통신 끊김) 묻지 않는다. 회귀 R46.
  useEffect(() => {
    if (policyAsked) return;
    if (isExecOnly(inspector)) return;   // 5.54 임원진에게는 실 정책을 묻지 않는다(관리 화면)
    if (!policiesLoaded) return;
    if (mirPlan) return;   // 미르 플랜 덮개(두 번째 항차 화면)는 이 창을 그리지 않는다 — 여기서 묻지 않아야 그날 «물었음» 이 창 없이 남지 않는다(감사 권고)
    if (!voyage?.info?.vsl) return;
    if (shipPolicy) return;  // 이미 매칭됨 — 1.83: «일반»도 저장되므로 등록된 배는 여기서 걸러진다(신규만 묻는다)
    if (mode !== 'loading') return;   // 1.83: 엠티 실은 선적 작업(M8.08) — 양하 화면에서 묻지 않는다
    const hasEdi = (containers || []).length > 0;
    if (!hasEdi) return;

    const policyAskKey = voyage?.info?.imo || voyage?.info?.vsl || voyageKey;
    const todayStr = new Date().toISOString().slice(0, 10);  // YYYY-MM-DD
    const lastAskedKey = `policyAsked:${policyAskKey}`;

    // M6.45: localStorage 우선, 다음 Firebase 백업
    (async () => {
      const lsLastAsked = _storage.get(lastAskedKey);
      if (lsLastAsked === todayStr) {
        setPolicyAsked(true);
        return;
      }
      // Firebase 백업 확인 (다른 기기에서 오늘 이미 물어봤을 가능성)
      try {
        const fb = await import('../firebase.js');   // 1.83: default export 가 없어 항상 예외 → 기기 간 1일 1회 가드가 죽어 있었다
        // inspectorActivity에 정책 확인 기록 — 검수원별
        const inspName = inspector || 'anon';
        const fbKey = `policyAsked/${inspName}/${policyAskKey}`;
        const snap = await fb.fbGetSimple ? await fb.fbGetSimple(fbKey) : null;
        if (snap === todayStr) {
          setPolicyAsked(true);
          _storage.set(lastAskedKey, todayStr);  // 로컬에도 동기화
          return;
        }
      } catch (_) { /* Firebase 실패해도 localStorage로 폴백 */ }

      setShowPolicyModal(true);
      setPolicyAsked(true);
      _storage.set(lastAskedKey, todayStr);  // 로컬 기록
      // Firebase 백업 저장 (실패해도 무시)
      try {
        const fb = await import('../firebase.js');
        if (fb.fbSetSimple) {
          await fb.fbSetSimple(`policyAsked/${inspector || 'anon'}/${policyAskKey}`, todayStr);
        }
      } catch (e) { console.warn('[정책질문 기록] Firebase 백업 저장 실패(로컬 기록은 유지)', e); }  // V9.57: 조용한 실패 금지
    })();
  }, [voyage, shipPolicy, policyAsked, policiesLoaded, containers, voyageKey, inspector, mode, mirPlan]);

  // M3.5.4: 자동 진단 (containers/recMap/xrayMap 변경 시 재계산)
  const diagAlerts = useMemo(() => {
    if (!containers || containers.length === 0) return [];
    if (diagDismissed) return [];
    // 평택 화물만 필터된 ediMap 만들기
    const ediPtkObj = {};
    //  4.48-01 감사(하-4·재감사 중-1) — 진단 입력에서만 선사 지시 본선 잔류를 뺀다(utils.ptkDischargeUnitsOf 와 같은 답 — 리스트 없는 배에서 리퍼 온도·위험물 진단이 두 대를 더 보지 않게).
    //    목록(containersBase)은 isPtk 그대로 — 리스트 없는 배도 «🟡 본선 잔류 N» 칩과 그 컨 줄이 남아야 한다(isPtk 에서 빼면 목록에서 사라졌다).
    const _keepDiag = mode === 'discharge' ? keepOnboardOf(voyage) : {};
    Object.values(ediMap || {}).forEach(c => {
      const isPtkC = isPtk(c);   // V9.29: TS 화물 포함 — 판정 단일 소스
      if (!isPtkC) return;
      if (c.cn && _keepDiag[c.cn]) return;
      if (c.cn && shiftingConfirmed && shiftingConfirmed[c.cn] && shiftingConfirmed[c.cn]._manual) return;   // 4.82: 검수사가 수동 표기한 시프팅 컨은 평택 EDI 입력에서 뺀다(양하·선적 같은 줄) — 리스트에 없다고 «EDI 만 있음» 경고를 만들지 않는다
      // M8.07: 진단용 보강 — EDI에 온도/F/E가 없으면 검수 리스트(records) 값으로 채움.
      //   RIZHAO 등 IFCSUM은 EDI에 온도 필드가 없고 검수 엑셀에만 있음.
      //   EDI에 값이 있으면 보존(EDI 우선). 진단 입력만 보강, 원본 ediMap 불변.
      const r = recMap[c.cn];
      let merged = c;
      if (r) {
        const patch = {};
        const ediTmp = String(c.tmp || '').trim();
        const recTmp = String(r.tmp || '').trim();
        if (!ediTmp && recTmp) { patch.tmp = r.tmp; patch.tmp_missing = false; }
        if (!c.fe && r.fe) patch.fe = r.fe;
        if (Object.keys(patch).length) merged = { ...c, ...patch };
      }
      ediPtkObj[c.cn] = merged;
    });
    //  ★ 3.37(감사 실측) — **진단은 화면 목록을 안 쓴다.** 여기서 제 목록을 따로 만들므로
    //    특수제작컨 표시(`mkcon`)를 이 자리에서도 찍어야 «풀 리퍼 N대 중 M대 온도 미입력» 이 그 8대를 뺀다.
    //    ⚠ 기록(listRecords)도 같이 — 진단은 `c.mkcon || lr.mkcon` 둘 다 본다.
    const _specMarked = applySpecialMarks(voyage, Object.values(ediPtkObj));
    const _ediPtkObj2 = {}; _specMarked.forEach((c) => { _ediPtkObj2[c.cn] = c; });
    const _recMarked = {};
    applySpecialMarks(voyage, Object.entries(recMap).map(([cn, r]) => ({ ...r, cn }))).forEach((r) => { _recMarked[r.cn] = r; });
    return runDiagnostics({
      keepCns: Object.keys(keepOnboardOf(voyage)),   // 4.48-01: 선사 지시 본선 잔류 — «EDI 평택과 매칭 안 되는 컨» 이 아니다(자료별 대조가 «메일 수정 N건 적용하면» 으로 밝힌다)
      ediContainers: _ediPtkObj2,
      listRecords: _recMarked,
      xrayList: xrayMap,
      mode,
      //  3.4: 고려해운 «클래스 8 홀드 선적 금지» 게이트 — 판정은 utils 한 벌이 하고, 진단은 선박 이름을 모른다(sealPolicy 와 같은 방식).
      //    선사 코드가 빈 항차가 많아 사전(carrier)도 같이 넘긴다.
      dg8HoldRule: isKmtcShip(voyage?.info, (typeof window !== 'undefined' && window.__fbShipBayDict)
        ? window.__fbShipBayDict[String(voyage?.info?.vsl || '').toUpperCase()]?.carrier : ''),
      // 2.94-01: 통과화물은 «EDI에 없는 컨» 경고에서 뺀다 — 판정은 utils 한 벌.
      thruCns: [...thruCnSetOf(mode, recMap, ediMap, voyage?.discharge?.ediContainers || null)],
      shiftCns: shiftingList.filter((x) => x && !x.keep).map((x) => x.cn),   // 4.34-03: 시프팅 대상이 양하 리스트에 섞여 들면 «EDI에 없음» 이 아니다 · 4.48 감사(중 1): 본선 잔류 예보는 빼고 넘긴다 — 자료별 대조가 «POD 확정 — 평택 아님(참고)» 로 설명해야 한다(빼면 «번호 없음 2대» 로 남았다)
      cancelReq: voyage?.info?.amend?.cancelReq || [],   // 3.50-02: 수집기가 읽은 선사 취소 요청분 — «EDI에 없는 컨» 이 아니다
      carrier: voyage?.info?.carrier || '',
      typoTwins: listTypoTwins(recMap),   // 4.22: 리스트 번호 오타 짝(세관 코드 CND 후보) — 저장 때 빼는 것과 같은 한 벌(남은 짝은 keep 이 붙잡은 것)
      voyage, voyageKey,   // 4.22: 자료별 대조(sourceRecon) — EDI·세관·선사 리스트·완료·터미널 실적·배정 수량을 항차 통째로 맞춘다(voyageKey 는 시프팅 지도 키 — 의존에도 넣었다)
      rfSkip: rfSkipShip,   // 3.72-02: 리퍼 체크 안 하는 배는 «풀 리퍼 온도 미입력» 알람을 만들지 않는다
      sealPolicy: shipPolicy,  // M3.5.5
      lugCount: shipLuggageCount(voyageKey),  // 1.56-02: 수화물은 검증 대상이 아니다(검수사 확정)
      // 1.56-03: 이 항차의 수화물 **번호**까지 넘긴다 — 번호는 항차마다 바뀌지만, 양하에서
      //   「리스트에만 있고 EDI에 없는 컨(상시 대수 이내)」으로 판정된 그 번호가 선적 검사(엠티 실 등)에도 그 컨이다.
      //  5.35-01: 판정은 utils.diagLuggageCnsOf 한 벌(수석 상황판 대기 화면도 같은 것을 넘긴다).
      lugCns: diagLuggageCnsOf(voyage, voyageKey),
      nowMs: _swDiagMin ? _swDiagMin * 60000 + 59999 : 0,   // 5.43-01 02d: 맞바꿈 의심 «멈춘 15분» 을 분 시계로
    });
  }, [containers, ediMap, recMap, xrayMap, mode, diagDismissed, voyageKey, shiftCnSet, shiftingList, _swDiagMin, voyage, shipPolicy, rfSkipShip]);
  /* ★ 3.41 — 떠 있는 미르(App 의 MirFab)에게 «지금 열린 항차» 재료를 놓아 둔다(검수사 «앱 어디에든 항상 띄워서»).
       MirFab 은 prop 체인 밖(App)에 살아 이 화면의 컨·완료·시프팅·트윈 짝을 받을 길이 없다 — 여기서 publishMirCtx 로 건넨다.
       컨은 홈 통합검색과 같은 벌(flattenVoyages)로 편다 — 홈에서 묻든 여기서 묻든 같은 재료(§4-4). 화면이 닫히면 비운다.
       ⚠ mirPlan 덮개(홈에서 부른 플랜)는 놓지 않는다 — 뒤에 살아 있는 화면의 재료를 덮어쓰면 안 된다. */
  useEffect(() => {
    if (mirPlan) return undefined;
    try {
      publishMirCtx({
        voyageKey, voyage, info: voyage?.info || null, mode,
        containers: flattenVoyages({ [voyageKey]: voyage }),
        compMap: briefCtx.comp || null, shiftMap: briefCtx.shiftMap || null, bayPairs: briefCtx.pairs || null,
        rfSkip: !!briefCtx.rfSkip, esealBrief: briefCtx.eseal || null, photos: photosAll,   // 3.61
        gangShift: briefCtx.gangShift, gangBrief: briefCtx.gangBrief, crewAnswer: briefCtx.crewAnswer,
        diagAlerts: diagAlerts || [],
        isLoloShip,   // 4.40: 덱플랜 배는 미르가 «베이로 옮겨 드릴까요?» 를 묻지 않는다(RTDB 정책까지 본 이 화면 판정 그대로)
      });
    } catch (e) { console.warn('[3.41] 미르 재료 놓기 실패:', e); }
    return () => publishMirCtx(null);
  }, [voyageKey, voyage, mode, briefCtx, diagAlerts, mirPlan, isLoloShip]);
  //  ★ 5.49-04 — 빈 FR 묶음 나머지(리스트 탭 자료 점검 상자에서 «EDI 추가 필요» 로 세지 않는 컨). 자료별 대조(reconcileSources)의 bundleRest 한 벌 —
  //    주의 박스 알림이 있으면 그 details 를 그대로, 주의 박스를 닫아 진단이 비었으면 같은 함수를 한 번 부른다(양하 · 묶음 목록 있는 배만).
  const bundleRestCns = useMemo(() => {
    if (mode !== 'discharge' || !voyage || !voyage.bundleList) return null;
    const a = (diagAlerts || []).find((x) => x && x.code === 'source_recon');
    try { return ((a && a.details) ? (a.details.bundleRest || []) : (reconcileSources(voyage, 'discharge', { voyageKey }).bundleRest || [])).map((x) => x.cn); }
    catch (e) { console.warn('[5.49-04 빈 FR 묶음 나머지] 판정 실패 — 자료 점검 상자는 종전대로:', e && e.message); return null; }
  }, [mode, voyage, voyageKey, diagAlerts]);

    // 2.18 — 컨테이너 상세는 **한 벌**만 만들고 담기는 자리만 바꾼다.
  //   넓은 화면(lg+) 이고 리스트 탭이면 → 우측 고정 칼럼(variant='panel').
  //   그 외(폰·다른 탭·검색 결과) → 종전대로 오버레이(폰에서는 바텀시트).
  //   ⚠ 두 자리에 각각 그리면 Firebase 구독과 입력 상태가 두 벌이 된다 — 그래서 조건은 JS 로 가른다.
  //  ★ 5.23-04 — EDI 컨은 등록 때 _mode('discharge'·'loading')가 붙어 있어 «!_mode» 로는 목록 탭 컨이 늘 모달로 열렸다
  //    (우측 칼럼은 «컨테이너를 고르면 여기 열립니다» 만 보이고 비어 있음 — 2026-11-25 XTPG 550E EDI 94대 전부 _mode 실측).
  //    다른 모드(양하 화면에서 고른 선적 컨 등)에서 온 컨만 모달로 보낸다. transit 등은 cMode 가 지금 모드로 떨어지므로 칼럼에 연다.
  const detailPanelHere = isWide && (tab === 'list' || (findUi && tab === 'find')) && !!detailC
    && !((detailC._mode === 'discharge' || detailC._mode === 'loading') && detailC._mode !== mode);
  //  5.23-04 감사: 우측 칼럼에 연 상세는 탭·모드를 바꾸면 닫는다 — 그대로 두면 바뀐 화면에서 같은 컨이 가운데 창으로 튀어 떴다.
  //    가운데 창(모달)으로 연 상세는 손대지 않는다(다른 탭에서 고르고 탭을 옮기는 흐름이 있다). 앞 렌더의 칼럼 여부는 아래 효과가 적는다.
  //    그림을 그리기 전에 닫아(useLayoutEffect) 가운데 창이 한 번 깜박이지 않게 · 칼럼에 있던 그 컨일 때만 닫는다(같은 순간 새로 고른 컨은 연다).
  const _panelWasRef = useRef(null);
  useLayoutEffect(() => { if (_panelWasRef.current && _panelWasRef.current === detailC) setDetailC(null); }, [tab, mode]);   // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { _panelWasRef.current = detailPanelHere ? detailC : null; });
  //  5.73 — ofC·extra 는 새 작업 화면의 [되돌리기]가 쓴다(상세 창을 띄우지 않고 그 취소 길만 — prop 셈은 이 한 벌).
  const renderDetail = (variant, ofC = detailC, extra = null) => {
        const detailC = ofC;
        // 검색에서 온 경우 _mode 사용, 아니면 현재 mode
    //  ★ 3.53 — `_mode` 는 등록 때 붙는 값이라 **통과화물이면 `'transit'`** 이다. 그대로 쓰면
    //    `voyage['transit']` 가 없어 **`records`·`completed`·`xrayList` 가 통째로 빈 채** 상세가 열리고,
    //    거기서 한 저장은 `voyages/<키>/transit/...` 로 샌다. 재감사 실측 2026-09-16 —
    //    그래서 정작 POD 가 갈리는 그 컨에서 «POD 확정» 단추가 안 떴다(이 판의 목적이 안 닿았다).
    //  ⇒ 양하·선적 둘 중 하나일 때만 따르고, 아니면 지금 보고 있는 모드로 떨어뜨린다.
    const cMode = (detailC._mode === 'discharge' || detailC._mode === 'loading') ? detailC._mode : mode;
    const cSec = voyage[cMode] || {};
    // M3.87: 위치 수정 충돌 검사용 - 같은 모드 전체 컨테이너 머지
    const ediMap = cSec.ediContainers || {};
    const recMap = cSec.records || {};
    const compMap = cSec.completed || {};
    const allCnSet = new Set([...Object.keys(ediMap), ...Object.keys(recMap)]);
    const allContainersForMode = [...allCnSet].map(cn => {
      const e = ediMap[cn] || {};
      const r = recMap[cn] || {};
      return { ...e, ...Object.fromEntries(Object.entries(r).filter(([k,vv]) => vv !== '' && vv != null)), cn, _comp: compMap[cn] || null };
    });
    return (
      <ContainerDetailModal
        key={detailC.cn}   // 3.60-03 (진단 T2): PC 우측 칼럼은 컨을 바꿔 눌러도 같은 인스턴스라 실번호 편집값(useState 초기값)이 앞 컨 것으로 남아 다음 컨에 저장됐다 — 컨마다 새로 세운다
        variant={variant}
        c={withAssignOf(detailC, recMap)}   /* 4.23-01 2차: 목록 줄에서 연 컨에도 그 기록의 맞교환·지정 자리를 얹는다(보이는 자리 = 저장되는 자리) */
        workBay={detailC.bay || detailC.bay_orig || (recMap[detailC.cn]?.bay_orig) || null}
        workTier={(() => { const t = parseInt(detailC.tier || detailC.tier_planned || recMap[detailC.cn]?.tier_orig || '', 10); return Number.isFinite(t) ? (t < 80 ? 'hold' : 'deck') : null; })()}
        comp={cSec.completed?.[detailC.cn]}
        isXray={cMode === 'discharge' && !!(cSec.xrayList?.[detailC.cn])}
        xraySeal={cSec.xraySeals?.[detailC.cn] || null}
        xraySeals={cSec.xraySeals || null}   // 4.88: X-RAY 실 점검 — 항차 실 전부
        mode={cMode}
        voyageKey={voyageKey}
        voyageInfo={voyage.info}
        mfnList={voyage.discharge?.mfnList || null} mfnVoyage={voyage}   /* 4.58: MFN 컨이면 상자·출력 단추 */
        inspector={inspector}
        sealMode={sealTargets.byCn[detailC.cn] || null}
        onClose={() => setDetailC(null)}
        allContainers={allContainersForMode}
        records={recMap}
        shiftCns={shiftCnSet}
        onStartSwap={(cc) => { setDetailC(null); setTab('bay'); setPendingSwap({ cn: cc.cn, bay: cc.bay || '', row: cc.row || '', tier: cc.tier || '' }); }}
        {...extra}
      />
    );
  };

  //  5.73 — 되돌리기: 그 컨의 상세를 «취소만» 꼴로 띄운다. 두 대면 첫 대의 답을 그대로 뒤 대에 쓴다(첫 대가 실패하면 멈춘다).
  const renderUndo = (u) => {
    const cn = u.cns[0];
    const c = containers.find((x) => x.cn === cn) || { cn };
    //  5.73 — 되돌리기 창은 상세 창과 나란히 뜰 수 있어 자리에 따로 이름표를 준다(같은 컨이어도 key 가 겹치지 않게)
    return <React.Fragment key="undo">{renderDetail('modal', { ...c, _mode: mode }, {
      undoOnly: true, undoReason: u.reason || '', undoWith: u.cns[1] || '',
      onUndone: (r) => { if (!r.ok) return; u.onDone?.(r.cn); if (u.cns[1]) undoNext.current = { cns: u.cns.slice(1), reason: r.pick, onDone: u.onDone }; },
      onClose: () => { const next = undoNext.current; undoNext.current = null; setUndoReq(next); },
    })}</React.Fragment>;
  };

  /* ★ 2.87-01 — 플랜 덮개를 한 군데서 만든다.
       ⚠ 홈에서 물었을 때(mirPlan) 본문까지 그리면, App 쪽 덮개가 다시 카고플랜(포털·z-50)을
         가린다 — 2.87 이 그렇게 깨졌다. 그래서 그때는 **플랜만** 돌려준다. 홈 화면은 뒤에 그대로 산다. */
  const _planOverlay = planOv && (planOv.mode && planOv.mode !== mode ? (
        /* 4.89: 다른 mode 의 플랜 — 이 항차를 그 mode 로 한 번 더 그려 플랜만(App 홈 경로 mirPlan 과 같은 길). 화면 mode·상태는 그대로. */
        <VoyagePage
          key={'mirplan-in-' + voyageKey + '-' + planOv.mode}
          mirPlan={{ voyageKey, mode: planOv.mode, what: planOv.what, bay: planOv.bay }}
          onMirPlanClose={_closePlanOv}
          initModeOverride={planOv.mode}
          voyageKey={voyageKey}
          voyage={voyage}
          inspector={inspector}
          inspectors={inspectors}
          portMisData={portMisData}
          pilotForecast={pilotForecast}
          onGoHome={_closePlanOv}
        />
      ) : planOv.what === 'cargo' ? (
        /* 카고플랜은 제 힘으로 화면을 덮는다(createPortal → body 직속, z-50).
           ⛔ 그래서 덮개 «안»에 두면 안 된다 — 2.87 이 그렇게 해서 덮개(z-70)가 카고플랜을 가렸다.
              제목만 「카고플랜」이고 화면은 베이플랜이었다(검수사 «카고플랜과 베이플랜 구분 못함?»).
           ⇒ 카고플랜을 물으면 **덮개 없이 카고플랜만** 띄운다. 그 화면의 ✕ 닫기가 곧 되돌아가기다. */
        <PrintableCargoPlanV2
          /* BayPlan(995행)과 같은 변환 — 카고플랜은 «계획»이라 실체로 승격된 좌표를 계획으로 되돌린다.
             ⚠ 여기를 고치면 저기도 본다. 두 벌이 갈리면 같은 배가 두 그림으로 나온다. */
          containers={allEdiContainers.map(c => (c._edi_bay !== undefined && c._edi_bay !== '') ? { ...c, bay: c._edi_bay, row: c._edi_row, tier: c._edi_tier } : c)}
          mode={mode}
          voyageInfo={voyage?.info}
          shipImo={voyage?.info?.imo}
          shipName={voyage?.info?.vsl}
          xrayMap={xrayMap}
          shiftingMap={shiftingMap}
          keepOnboard={voyage?.keepOnboard}   // 4.48 감사(상 3): 양하 평택분(머리·칸 수·별첨)에서 뺀다
          shiftStatus={shiftEvid.label}
          keyInfo={mode === 'loading' ? keyInfo : null}   /* 5.64: 선적 플랜의 막힌 키자리 */
          onClose={_closePlanOv}
          onPrinted={(how) => logOutput('PLAN', { voyageKey, mode }, how)}
        />
      ) : (
        <div className="fixed inset-0 z-[70] bg-ink-950 overflow-auto">
          <div className="sticky top-0 z-[71] flex items-center gap-2 px-3 py-2 bg-ink-900 border-b border-line">
            <div className="text-xs2 font-bold text-amber-300">
              {voyage?.info?.vsl || ''} {mode === 'loading' ? '선적' : '양하'}
              {planOv.bay != null ? ` ${planOv.bay}번 베이` : ' 베이플랜'}
            </div>
            <button onClick={_closePlanOv}
              className="ml-auto px-3 py-1.5 rounded-btn bg-ink-750 text-dim-200 text-xs2 font-bold">닫기</button>
          </div>
          <BayPlan keyInfo={keyInfo}
            containers={bayDrawContainers} compMap={compMap} xrayMap={xrayMap} restowMap={shiftingMap} mode={mode}
            preGoneInfo={preGoneInfo}
            onOpenContainer={(c) => setDetailC(c)}
            shipImo={voyage?.info?.imo}
            shipName={voyage?.info?.vsl}
            voyageInfo={voyage?.info} rfSkip={rfSkipShip}
          />
        </div>
      ));
  if (mirPlan) return _planOverlay;

  let departInfo = null;   // 5.73: 출항 임박 상자가 채운다 — «알릴 것» 줄이 같은 판정을 쓴다
      /* ★ 5.23-06: 터미널 반영 보류 — 수집기(MailPilot 2.55-02)가 이 배 리스트·시프팅 목록·선박 EDI 어디에도 없는 컨을 완료에 쓰지 않고 남긴 것.
           시프팅 대신 내려온 컨이면 MCAP 634N(2026-09-06)처럼 시프팅 목록에서 맞바꿈으로 정리한다(양하 리스트에 넣지 않는다 — 앱지침서 §5-1B). */
  const boxLiveHold = (() => {
        const lh = liveHoldOf(voyage, mode);
        if (!lh) return null;
        const keyLeft = mode === 'discharge' ? [...keySuspectsOf(voyage).doubts].filter((cn) => lh.cns.includes(cn)) : [];   // 5.64: 규격을 몰라 아직 못 가린 컨
        return (
          <div className="w-full mb-2 px-3 py-2 rounded-pill border border-amber-500/70 bg-amber-950/40 text-left" data-live-hold={lh.n}>
            <div className="text-sm font-black text-amber-200">⚠ 터미널 완료 {lh.n}대 반영 보류{lh.whole ? ' — 터미널 자료 전체' : ''}</div>
            <div className="text-xxs text-amber-100/80 mt-0.5">
              {lh.whole
                ? `터미널 ${lh.total}대 가운데 이 배 컨이 거의 없어 다른 기항 자료로 보고 쓰지 않았습니다. 수집기 쪽 기항 고르기를 확인해야 합니다.`
                : `이 배 리스트·시프팅 목록·선박 EDI 어디에도 없는 컨이라 완료에 쓰지 않았습니다. 시프팅 대신 내려온 컨이면 시프팅 목록에서 맞바꿈으로 정리합니다(양하 리스트에는 넣지 않음).`}
            </div>
            {mode === 'discharge' && !lh.whole && keyLeft.length > 0 && <div className="text-xs text-yellow-200 mt-1 font-black break-keep" data-key-doubt={keyLeft.join(',')}>🔑 {KEY_DOUBT_TAG} — 자료에 없는 20피트 빈 컨이면 키자리 컨입니다. 다시 실어야 합니다. {keyLeft.join(' ')}</div>}{/* 5.64 */}
            {lh.cns.length > 0 && <div className="text-xxs text-amber-100 mt-0.5 font-mono break-all">{lh.cns.slice(0, 30).join(' ')}{lh.cns.length > 30 ? ` … 외 ${lh.cns.length - 30}대` : ''}</div>}
          </div>
        );
      })();
      /* ★ 5.39: 검산 틀림 — 리스트·EDI 가 들어올 때 검산(ISO 6346)이 틀린 번호는 세는 컨으로 받지 않았다(§5.3-B). 번호만 보이고 끝자리를 고친 번호는 보이지 않는다. */
  const boxCkBad = (() => {
        const cb = ckBadOf(voyage, mode);
        if (!cb) return null;
        return (
          <div className="w-full mb-2 px-3 py-2 rounded-pill border border-rose-500/70 bg-rose-950/40 text-left" data-ck-bad={cb.n}>
            <div className="text-sm font-black text-rose-200">⛔ 검산 틀림 {cb.n}대 — {cb.cns.slice(0, 6).join(' ')}{cb.n > 6 ? ` … 외 ${cb.n - 6}대` : ''}</div>
            <div className="text-xxs text-rose-100/80 mt-0.5">리스트·EDI 에 검산이 틀린 컨번호가 와서 세는 컨에서 뺐습니다. 그 자리에 실린 컨이 리스트에 있으면 그 컨이 맞는 컨입니다. 실물이 오갔으면 MGN·MFN 으로 처리합니다.</div>
            <div className="text-xxs text-rose-100 mt-0.5 font-mono break-all">{cb.rows.slice(0, 20).map((r) => `${r.cn}(${r.src || '자료'})`).join(' ')}</div>
          </div>
        );
      })();
      /* ★ 5.39: 제작컨만 남음 — 터미널 자료에 완료가 오지 않는 제작컨(SAWTBP…). 부수석 이상이 한 번 눌러 완료로 적는다(앱이 스스로 적지 않는다). */
  const boxMade = (() => {
        const mo = madeOnlyLeftOf(voyage, mode);
        if (!mo) return null;
        const canMark = isChief(inspector) || isOwnerName(inspector);
        const t = new Date(mo.lastAt), hm = `${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')} ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
        return (
          <div className="w-full mb-2 px-3 py-2 rounded-pill border border-amber-500/70 bg-amber-950/40 text-left" data-made-left={mo.n}>
            <div className="text-sm font-black text-amber-200">⚠ 제작컨 {mo.n}대 — 터미널 기록 없음, 수기 확인</div>
            <div className="text-xxs text-amber-100/80 mt-0.5">제작컨은 터미널 자료에 완료가 오지 않습니다. 남은 컨이 제작컨뿐입니다 — 수기 기록(기록지·마감텔리)으로 확인해 주세요.</div>
            <div className="text-xxs text-amber-100 mt-0.5 font-mono break-all">{mo.cns.join(' ')}</div>
            {canMark && (
              <button type="button" className="mt-1 px-3 py-1 rounded bg-amber-600 text-white text-xs font-black" data-made-mark={mo.n}
                onClick={async () => {
                  if (!window.confirm(`제작컨 ${mo.n}대(${mo.cns.join(', ')})를 수기 확인으로 완료 처리할까요?\n시각은 이 ${mode === 'discharge' ? '양하' : '선적'}의 마지막 완료 ${hm} 로 적습니다.`)) return;
                  try { const n = await fbMarkMadeDone(voyageKey, mode, mo.cns, mo.lastAt, inspector); alert(`✅ 제작컨 ${n}대 수기 확인 완료(${hm})`); }
                  catch (e) { alert(`❌ 제작컨 수기 확인 실패 — ${e?.message || e}`); }
                }}>수기 확인 — {mo.n}대 완료로 적기</button>
            )}
          </div>
        );
      })();
      /* ★ 5.39-01: 캔슬 의심 — 터미널 계획에도 최신 리스트에도 없는 옛 EDI 번호(대수에서 뺌 · 완료 기록 있는 번호는 남김). 검수사 2026-12-05 17:53. */
  const boxCancelSusp = (() => {
        const cs = cancelSuspOf(voyage, mode);
        if (!cs) return null;
        return (
          <div className="w-full mb-2 px-3 py-2 rounded-pill border border-amber-500/70 bg-amber-950/40 text-left" data-cancel-susp={cs.n}>
            <div className="text-sm font-black text-amber-200">⚠ 계획·리스트에 없음(캔슬 의심) {cs.n}대 — {cs.cns.slice(0, 6).join(' ')}{cs.n > 6 ? ` … 외 ${cs.n - 6}대` : ''}</div>
            <div className="text-xxs text-amber-100/80 mt-0.5">터미널 선적 계획과 최신 리스트 어디에도 없는 EDI 번호라 대수에서 뺐습니다. 실제로 실리면 MFN 으로 처리합니다.</div>
            <div className="text-xxs text-amber-100 mt-0.5 font-mono break-all">{cs.rows.slice(0, 20).map((r) => `${r.cn}${r.pos ? `(${r.pos})` : ''}`).join(' ')}</div>
          </div>
        );
      })();
      /* ★ 5.39: 터미널 자료로 EDI 고침 — 검수사 2026-12-05 09:49 «두터미널 자료로 EDI를 다시 생성합니다». 원래 EDI 번호를 같이 보인다. */
  const boxTermFix = (() => {
        const tf = termFixOf(voyage, mode);
        if (!tf) return null;
        return (
          <div className="w-full mb-2 px-3 py-2 rounded-pill border border-cyan-500/60 bg-cyan-950/30 text-left" data-term-fix={tf.n}>
            <div className="text-sm font-black text-cyan-200">🛠 터미널 자료로 EDI 고침 {tf.n}대{tf.moved ? ` · 터미널 자리로 ${tf.moved}칸` : ''}</div>
            <div className="text-xxs text-cyan-100 mt-0.5 font-mono break-all">{tf.rows.slice(0, 20).map((r) => `${r.from || '?'}→${r.cn}`).join(' ')}{tf.n > 20 ? ` … 외 ${tf.n - 20}대` : ''}</div>
          </div>
        );
      })();
      /* ★ 5.29: 카톡 방 글 — 수집기(MailPilot 2.56)가 열린 카톡 창에서 읽어 voyages/{키}/kakao 에 둔다. */
  const boxKakao = (
      <KakaoLiveBox voyage={voyage} inspector={inspector} />
      );
      /* ★ 5.18: 확정전 플랜 — 수집기(MailPilot 2.53)가 보낸메일함의 PRE PLAN 을 읽어 loading/prePlan 에 판정을 둔다.
           검수사 2026-11-21 «컨펌중인 플랜을 먼저 적용해서 예상을 할수있게 하고 받은 메일함에 확정 플랜이 오면 확정을 마무리» · «확정전으로 표기 바랍니다».
           pending = 사무실이 보낸 새 판을 지금 그린다(본선·터미널 확정 전) · pending_pdf = 고친 판이 PDF 뿐이라 플랜은 앞 판(재컨펌 요청 중) · confirmed = 표시 없음. */
  const boxPrePlan = mode === 'loading' && (() => {
        const pp = voyage?.loading?.prePlan;
        const stt = pp && pp.state;
        if (stt !== 'pending' && stt !== 'pending_pdf') return null;
        const d = pp.at ? new Date(pp.at) : null;
        const when = d ? `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : '';
        return (
          <div className="w-full mb-2 px-3 py-2 rounded-pill border border-amber-500/70 bg-amber-950/40 text-left" data-preplan={stt}>
            <div className="text-sm font-black text-amber-200">📝 선적 예정{stt === 'pending_pdf' ? ' — 재컨펌 요청 중' : ''}</div>
            <div className="text-xxs text-amber-100/80 mt-0.5">
              {stt === 'pending'
                ? `사무실이 보낸 «${pp.subj || 'PRE PLAN'}»(${when}) 판으로 그립니다. 선사나 일항사(C/O)의 확인 메일이 오면 «선적 예정» 표기가 없어집니다.`
                : `«${pp.subj || 'PRE PLAN'}»(${when}) 고친 판이 PDF 라 지금 플랜은 앞 판입니다. 터미널 확정 EDI 가 오면 바뀝니다.`}
            </div>
          </div>
        );
      })();
      /* V9.17: 출항 임박 마감 경고 — ETD 2시간 전인데 미완·X-RAY·리퍼 온도가 남아 있으면 붉은 배너.
          데이터(ETD·미완 판정)는 전부 있었는데 능동 경고가 0이었다(전면 점검 §6). */
  const boxDepart = (() => {
        try {
          const info = voyage?.info || {};
          //  ★ 2.78: 콜사인+IMO 손매칭 → 베이매트릭스 신원(공용 매처 한 벌).
          //    콜사인이 비면 여기도 조용히 null 이라 출항 임박 경고가 아예 안 떴다.
          //  ★ 5.17-01: 출항 시각은 홈 카드와 같은 한 벌(badgeRule.departAtOf) — 도선 예보 출항 → PORT-MIS 신고, 작업창 안·작업 시작 뒤만.
          //    PORT-MIS 만 보던 때는 최초 신고 출항(11-21 08:00)이 남아 작업 시작(10:00)도 전인 PCSZ 2635E 에 «출항 59분 전» 이 떴다.
          const pm = matchPortMis(portMisData, info);
          const pf = (pilotForecast || {})[String(info.vsl || '').toUpperCase()] || null;
          const _pd = String(info.planDate || '');
          const _pEta = _pd ? parsePortMisDateTime(_pd.split('~')[0].trim()) : null;
          const _pEtd = _pd.includes('~') ? parsePortMisDateTime(_pd.split('~')[1].trim()) : null;
          //  선석배정(작업일시)이 없는 항차는 띄우지 않는다 — 같은 선박 다른 항차(미리 등록된 다음 항차)에 지금 기항의 도선·PORT-MIS 출항이 붙는다(감사 지적).
          if (_pEta == null && _pEtd == null) return null;
          const dp = departAtOf({
            planEta: _pEta,
            planEtd: _pEtd,
            pfArr: pf ? parsePortMisDateTime(pf.nextArr) : null, pfDep: pf ? parsePortMisDateTime(pf.nextDep) : null,
            pmEta: pm ? parsePortMisDateTime(pm.eta) : null, pmEtd: pm ? parsePortMisDateTime(pm.etd) : null,
          });
          if (!dp) return null;
          const etd = dp.at;
          const left = etd - Date.now();
          if (left <= 0 || left > 2 * 3600000) return null;
          const undone = containers.filter(c => !compMap[c.cn]).length;
          const xrayPend = mode === 'discharge' ? Object.keys(xrayMap || {}).filter(cn => !(xraySeals || {})[cn]?.seal).length : 0;
          const rfMiss = rfSkipShip ? 0 : containers.filter(c => isReeferContainer(c) && !reeferTempExempt(c) &&   // 3.60-10: 리퍼 한 벌 · 3.70-01: 수화물도 뺀다(판정 한 벌)
            (c.fe === 'F' || !c.fe) && (!c.tmp || String(c.tmp).trim() === '')).length;
          if (!undone && !xrayPend && !rfMiss) return null;
          const mins = Math.round(left / 60000);
          const parts = [];
          if (undone) parts.push(`미완 ${undone}대`);
          if (xrayPend) parts.push(`X-RAY 미처리 ${xrayPend}대`);
          if (rfMiss) parts.push(`리퍼 온도 미입력 ${rfMiss}대`);
          departInfo = { mins, parts, line: `출항 ${mins >= 60 ? `${Math.floor(mins / 60)}시간 ${mins % 60}분` : `${mins}분`} 전 — ${parts.join(' · ')}` };
          return (
            <button onClick={() => setClosingOpen(true)}
              className="w-full mb-3 bg-red-950/70 border-2 border-red-600 rounded-pill px-3 py-2.5 text-left active:scale-[0.99]">
              <div className="text-sm2 font-black text-red-200">
                🚨 출항 {mins >= 60 ? `${Math.floor(mins / 60)}시간 ${mins % 60}분` : `${mins}분`} 전 — {parts.join(' · ')}
              </div>
              <div className="text-xxs text-red-300/80 mt-0.5">탭하면 마감 점검이 열립니다</div>
            </button>
          );
        } catch (e) { console.warn('[출항 임박 배너] 계산 실패', e); return null; }
      })();
      /*  3.25: 리퍼 온도 — **큰 화면 대신 상단 한 줄.** 검수사 확정 2026-09-07
           «상단에 리퍼 검수여부를 알림으로 작게 보여주고 완료시 다시 한번 묻는걸로 대치»
           작업을 막지 않는다. 누르면 그때 자세히 본다. */
  const boxReefer = !_sideCanc && !rfSkipShip && rfSummary.total > 0 && (
        <button onClick={() => setShowReefer(true)}
          className={'w-full mb-2 px-3 py-2 rounded-pill text-left flex items-center gap-2 border '
            + (rfSummary.tone === 'ok'  ? 'bg-emerald-900/25 border-emerald-700/40'
             : rfSummary.tone === 'gap' ? 'bg-amber-900/25 border-amber-600/40'
             :                            'bg-amber-900/30 border-amber-500/50')}
          style={{ minHeight: 40 }}>
          <Thermometer className={'w-4 h-4 shrink-0 ' + (rfSummary.tone === 'ok' ? 'text-emerald-300' : 'text-amber-300')} />
          <span className={'text-xs2 font-bold ' + (rfSummary.tone === 'ok' ? 'text-emerald-100' : 'text-amber-100')}>
            {rfSummary.headline}
          </span>
          {rfSummary.tone !== 'ok' && (
            <span className="text-xxs text-dim-300 ml-auto shrink-0">
              {rfSummary.nNoBase ? '리스트를 기다립니다' : rfSummary.nUnverified ? '작업 중에 채웁니다' : '눌러서 보기'}
            </span>
          )}
        </button>
      );
      /* M5.0: 항차 요약 카드 — 진입 시 즉시 상황 파악 */
  const boxSummary = <>{!_sideCanc && <VoyageSummaryCard voyage={voyage} mode={mode} voyageKey={voyageKey} rfSkip={rfSkipShip}
        reeferCheck={reefers.length > 0
          ? { total: reefers.length, unchecked: rfSkipShip ? 0 : rfUnchecked, onOpen: () => setShowReefer(true) }   // 1.86: rfSkip 배는 미확인 배지 끔
          : null} />}</>;
      /* M5.1 G: 작업 보고 + 마감 점검 두 큰 버튼 */
  const boxWork = (
      <div className="grid grid-cols-2 gap-3 mb-4">
        <button onClick={() => setShowWorkReport(true)}
          className="pop-btn pop-green">
          📤 작업 보고
        </button>
        <button onClick={() => setClosingOpen(true)}
          className="pop-btn pop-amber">
          🏁 마감 점검
        </button>
      </div>
      );
      /* V9.15: 진단 경고는 탭 바 위(눈에 띄어야 하는 경고) — PORT-MIS 카드는 탭 본문 아래로 내림(전면 점검 2-1) */
      /* M3.5.4: 자동 진단 경고 패널 */
  const boxDiag = (diagAlerts.length > 0 || (!diagDismissed && (containers || []).length > 0)) && (   /* 4.22: 경고가 없으면 «이상없음 (세관 코드 OKY)» 한 줄 */
        <div className="mb-3">
          <DiagnosticsPanel
            showOk
            listRows={diagListRowCount(recMap)}   /* 4.22: 비교한 리스트·세관 행 — 0 이면 OKY 대신 «비교할 리스트 없음» */
            alerts={diagAlerts}
            autoSpeak={diagAutoSpeak} onceKey={findUi ? `${voyageKey}|${mode}` : ''}
            onToggleSpeak={() => setDiagAutoSpeak(v => !v)}
            onDismiss={() => setDiagDismissed(true)}
            onOpenContainer={(cn) => {
              const c = (containers || []).find(x => x.cn === cn);
              if (c) setDetailC(c);
            }}
            onOpenMfnList={() => openMfnList(voyage.discharge?.mfnList, voyageKey, voyage.info, inspector, voyage)}   /* 4.58: 주의 박스 MFN 그룹의 «MFN 목록 출력» */
          />
        </div>
      );

  //  ═══ 5.73 «돌아오기와 찾기» — 새 화면을 켠 기기에서만 부른다. 저장·판정은 지금 함수 그대로, 상자는 위에서 만든 것 그대로. ═══
  const segCount = (m) => {
    try { const x = voyageSummaryOf(voyage, m, shiftSplitOf(voyageKey || voyage?.info?.vsl || '', voyage)); return <span className="ml-1 mono text-xs2" data-find-seg={`${x.done}/${x.total}`}>{x.done}/{x.total}</span>; }
    catch (e) { console.warn('[5.73] 양하·선적 칸 대수 실패', e); return null; }
  };
  //  나61 — «자료 대기» 칸을 누르면 그쪽으로 가면서, 보여 줄 예보가 있을 때만 «알릴 것» 판(지금 예보 카드)을 연다. 목록 판에는 카드가 이미 있어 열지 않는다.
  const pickSide = (m) => {
    setMode(m);
    if (!findUi || tab === 'list' || (m === 'loading' ? hasLoa : hasDis) || sideCancelled(voyage?.info, m)) return;
    const f = voyage?.info?.forecast;
    if (f && (f.mode || 'loading') === m && !Object.keys(voyage?.[m]?.ediContainers || {}).length && (f.image || forecastLegendOf(voyage, m))) setNoticeOpen(true);
  };
  const openList = (filter, seed = '') => { setListSeed(seed); setListFilter(filter); setNoticeOpen(false); setTab('list'); };
  //  «알릴 것» — 상자와 같은 판정 함수의 값을 noticesOf 한 벌에 넣는다. 끈 화면에서는 부르지 않는다.
  let notice = null, findValid = null;
  if (findUi) {
    try {
      const sum = voyageSummaryOf(voyage, mode, shiftSplitOf(voyageKey || voyage?.info?.vsl || '', voyage));
      const lh = liveHoldOf(voyage, mode);
      const keys = mode === 'discharge' ? keySuspectsOf(voyage) : null;
      const recs = Object.values(recMap);
      if (containers.length || (mode === 'loading' && voyage?.catosPlan?.load)) {   // 컨 자료가 없어도 «선적 예정 ↔ 리스트» 대조는 판에 보여야 줄의 대수가 열린다
        const ls = vbListsOf(sec.ediContainers || {}, recMap, voyage?.info?.vsl);
        findValid = ls;
      }
      const v = findValid && validationRowsOf({ ediContainers: findValid.edi, records: findValid.rec, mode, shiftingList, dischargeEdi: voyage?.discharge?.ediContainers || null,
        bookingFill: bookingFillOfSec(sec, mode), keepOnboard: mode === 'discharge' ? keepOnboardOf(voyage) : null, mfnCns: mode === 'discharge' ? Object.keys(mfnItemsOf(voyage)) : null, bundleRestCns });
      const pc = planCompareOf(mode, mode === 'loading' ? (voyage?.catosPlan?.load || null) : null, recs);
      const pp = mode === 'loading' ? voyage?.loading?.prePlan?.state : '';
      const fc = voyage?.info?.forecast;
      const hasFc = !!fc && (fc.mode || 'loading') === mode && !Object.keys(sec.ediContainers || {}).length;
      notice = noticesOf({
        cancelled: _sideCanc, hasData: containers.length > 0, summary: sum, depart: departInfo,
        keySuspectN: keys ? keys.suspects.size : 0, keyDoubtN: keys && lh ? [...keys.doubts].filter((cn) => lh.cns.includes(cn)).length : 0,
        liveHold: lh, ckBad: ckBadOf(voyage, mode), madeLeft: madeOnlyLeftOf(voyage, mode), cancelSusp: cancelSuspOf(voyage, mode), termFix: termFixOf(voyage, mode),
        prePlan: pp === 'pending' || pp === 'pending_pdf', rf: rfSummary.total > 0 ? rfSummary : null, rfSkip: rfSkipShip, alerts: diagAlerts,
        valid: v || pc ? { missing: v ? v.missingCount : 0, extra: v ? v.extraCount : 0, listOnly: pc ? pc.listOnly.length : 0, planOnly: pc ? pc.planOnly.length : 0 } : null,
        esealMissing: mode === 'loading' && !!esealInfo && !esealInfo.ranges.length, lugN: containers.filter((c) => c._deckOnly).length,
        mfnN: mode === 'discharge' ? containers.filter((c) => c._mfn).length : 0, forecastN: hasFc ? (forecastLegendOf(voyage, mode)?.n || 0) : null,
      });
      if (notice.line === '알릴 것 없음' && containers.length && !diagListRowCount(recMap)) notice = { ...notice, line: '알릴 것 없음 · 비교할 리스트 없음' };
    } catch (e) { console.warn('[5.73] 알릴 것 셈 실패', e); }
  }
  const openNotice = () => {
    if (notice && departInfo && notice.items[0]?.key === 'depart') { setClosingOpen(true); return; }   // 나40: 출항 빨강은 줄을 누르면 마감 점검 — 다른 알림은 줄 오른쪽 «▾»
    setNoticeOpen(true);
  };
  const noticeSheet = () => (
    <Sheet title="알릴 것" name="notice" onClose={() => setNoticeOpen(false)}>
      {boxDepart}
      {mode === 'discharge' && <KeySuspectLine voyage={voyage} where="list" className="text-xs mb-2" />}
      {boxDiag}
      {boxLiveHold}{boxCkBad}{boxMade}{boxCancelSusp}
      {boxReefer}{boxSummary}
      {findValid && (
        <div className="mb-3" data-find-valid="1">
          <ValidationBox ediContainers={findValid.edi} records={findValid.rec} bookingFill={bookingFillOfSec(sec, mode)} mode={mode} shiftingList={shiftingList} voyageKey={voyageKey}
            dischargeEdi={voyage?.discharge?.ediContainers || null} keepOnboard={mode === 'discharge' ? keepOnboardOf(voyage) : null}
            mfnCns={mode === 'discharge' ? Object.keys(mfnItemsOf(voyage)) : null} bundleRestCns={bundleRestCns} planLoad={mode === 'loading' ? (voyage?.catosPlan?.load || null) : null} />
        </div>
      )}
      {boxTermFix}{boxPrePlan}
      {!_sideCanc && <ForecastCard voyage={voyage} mode={mode} inspector={inspector} />}
    </Sheet>
  );
  const resumeWork = () => {
    if (isLoloShip) { setTab('lolo'); return; }
    const last = readBayLast(voyageKey, mode, inspector);
    if (last && last.bay != null) { setBvResume(last); setWorkStyle('bayview'); }
    setTab('search');
  };
  const findPanel = () => {
    const done = containers.filter((c) => compMap[c.cn]).length;
    const last = isLoloShip ? null : readBayLast(voyageKey, mode, inspector);
    let start = startButtonOf({ cancelled: _sideCanc, hasData: containers.length > 0, last, eta: etaTextOf(voyage, voyageKey) });
    if (isLoloShip && start.kind === 'start' && done > 0) start = { kind: 'resume', text: '작업 이어서 LOLO' };
    const base = containers.filter((c) => !c._shift && !c._deckOnly);
    const nDone = base.filter((c) => compMap[c.cn]).length;
    const nShift = containers.filter((c) => !c._keep && (c._shift || shiftCnSet.has(c.cn))).length;
    const chips = [
      { k: 'undone', t: '미완', n: base.length - nDone },
      { k: 'done', t: '완료', n: nDone },
      ...(mode === 'discharge' ? [{ k: 'xray', t: 'X-RAY', n: base.filter((c) => xrayMap[c.cn]).length }] : []),
      { k: 'reefer', t: '리퍼', n: containers.filter(isFullReefer).length, red: !rfSkipShip && (rfSummary.nNoBase + rfSummary.nUnverified) > 0 },
      ...(mode === 'loading' ? [{ k: 'all', t: '전체', n: base.length }] : []),
      ...(nShift > 0 ? [{ k: 'shift', t: '◆시프팅', n: nShift }] : []),
    ];
    const other = mode === 'loading' ? 'discharge' : 'loading';
    return (
      <FindPanel
        voyageKey={voyageKey} mode={mode} voyage={voyage} inspector={inspector} containers={containers}
        compMap={compMap} xrayMap={xrayMap} xraySeals={xraySeals}
        otherCns={[...new Set([...Object.keys(voyage?.[other]?.ediContainers || {}), ...Object.keys(voyage?.[other]?.records || {})])]}
        search={findSearch} setSearch={setFindSearch} autoRead={findRead}
        start={start} onStart={resumeWork} cancelled={_sideCanc}
        onData={isExecOnly(inspector) ? null : () => { setWorkStyle('classic'); setTab('data'); }}
        chips={chips} onChip={(k) => openList(k)}
        notice={notice} onNotice={openNotice} onNoticeMore={() => setNoticeOpen(true)}
        onReport={() => setShowWorkReport(true)} onClosing={() => setClosingOpen(true)}
        onOpenContainer={(c) => setDetailC(c)}
        onShowInBay={isLoloShip ? null : (c) => { window.__findGoBay = parseInt(c.bay, 10); setTab('bay'); }}
        onOtherMode={() => setMode(other)} onMany={(q) => openList(null, q)}
        onOpenPlan={_mirOpenPlan} onAsk={(q) => { setRelayQ(q); setTab('search'); }}
        vsl={voyage?.info?.vsl || ''} pier={voyage?.info?.pier || ''} briefCtx={briefCtx} bowStern={_bowStern}
        detailPanel={detailPanelHere ? renderDetail('panel') : null}
      />
    );
  };
  const findTabs = () => {
    const go = (k) => () => { setNoticeOpen(false); setWorkStyle('classic'); setTab(k); };
    const xk = mode === 'discharge' ? 'xray' : 'eseal';
    return [
      { k: 'find', t: '찾기', e: '🔎', on: tab === 'find', onClick: go('find') },
      isLoloShip ? { k: 'lolo', t: 'LOLO', e: '🏗️', on: tab === 'lolo', onClick: go('lolo') } : { k: 'bay', t: '베이', e: '🚢', on: tab === 'bay', onClick: go('bay') },
      { k: 'print', t: '출력', e: '🖨️', on: false, onClick: () => setShowPrintHub(true) },
      { k: xk, t: mode === 'discharge' ? 'X-RAY' : '엠티실', e: mode === 'discharge' ? '🔍' : '🔖', on: tab === xk, onClick: go(xk) },
      { k: 'more', t: '더보기', e: '➕', on: ['more', 'stats', 'report', 'data'].includes(tab), onClick: go('more') },
    ];
  };
  const moreMenu = () => {
    const row = (k, t, onClick) => <button key={k} type="button" onClick={onClick} data-find-more={k} className="w-full h-12 px-3 rounded-btn bg-ink-850 border border-line text-left text-sm2 font-bold text-dim-100">{t}</button>;
    return (
      <div className="space-y-1.5 mb-3" data-find-more-menu="1">
        {row('who', `👤 ${inspector || '—'} · 바꾸기`, () => { window.location.hash = '#/login'; })}
        {row('list', `📋 ${mode === 'discharge' ? '양하' : '선적'} 검수 목록`, () => openList(null))}
        {!isExecOnly(inspector) && row('data', '📤 업로드', () => setTab('data'))}
        {row('stats', '📊 통계', () => setTab('stats'))}
        {row('report', '📋 결과 · 보낸 보고', () => setTab('report'))}
        {mode === 'loading' && !_sideCanc && row('sheet', '📷 기록지 사진으로 선적 자리 넣기', () => setShowSheetPhoto(true))}
        {row('sound', `🔊 소리 — 결과 읽어 주기 ${findRead ? '켬' : '끔'}`, () => setFindRead((v) => !v))}
        {boxKakao}
        <div className="text-center text-xs2 text-dim-400 py-1" data-find-version="1">{APP_VERSION}</div>
        <div className="text-xs2 font-bold text-dim-300 pt-1">배 정보</div>
      </div>
    );
  };
  return (
    <div className="max-w-6xl mx-auto px-3 py-2">
      {/* 모드 탭 (둘 다 있을 때만) */}
      {showDis && showLoa && (
        <div className="seg mb-3">
          <button
            onClick={() => pickSide('discharge')} aria-pressed={mode === 'discharge'}
            className={`seg-btn ${mode === 'discharge' ? 'on-dis' : ''}`}
          >
            <ArrowDown className="w-5 h-5"/>양하{!hasDis && <span className="text-2xs font-normal opacity-70">(자료 대기)</span>}{findUi && hasDis && segCount('discharge')}
          </button>
          <button
            onClick={() => pickSide('loading')} aria-pressed={mode === 'loading'}
            className={`seg-btn ${mode === 'loading' ? 'on-lod' : ''}`}
          >
            <ArrowUp className="w-5 h-5"/>선적{findUi && ['pending', 'pending_pdf'].includes(voyage?.loading?.prePlan?.state) ? ' 예정' : ''}{!hasLoa && <span className="text-2xs font-normal opacity-70">(자료 대기)</span>}{findUi && hasLoa && segCount('loading')}
          </button>
        </div>
      )}
      {!showDis && !showLoa && <ModeSetup voyageKey={voyageKey} />}

      {/* 모드 라벨 (한 모드만 있을 때) */}
      {(showDis !== showLoa) && (
        <div className="mb-2">
          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-black ${
            mode === 'discharge' ? 'bg-blue-900/50 text-blue-200' : 'bg-amber-900/50 text-amber-200'
          }`}>
            {mode === 'discharge' ? <><ArrowDown className="w-3 h-3"/>양하</> : <><ArrowUp className="w-3 h-3"/>선적</>}
          </span>
        </div>
      )}

      {/* 5.74: 앞 항구(인천) 출항 한 줄 — 홈 카드와 같은 한 벌(prevPort.prevPortLine) */}
      {(() => { const s = prevPortLine(voyage); return s ? <div className="mb-2 text-sm font-bold text-sky-300 break-keep" data-prevport="1">🚢 {s}</div> : null; })()}

      {/* 5.73: 상자들은 위에서 한 번 만든 것을 쓴다. 새 화면에서는 이 줄에 그리지 않고 «알릴 것» 판에 그대로 모은다. */}
      {!findUi && (<>
      {boxLiveHold}
      {boxCkBad}
      {boxMade}
      {boxCancelSusp}
      {boxTermFix}
      {boxKakao}
      {boxPrePlan}
      {boxDepart}
      {boxReefer}
      {boxSummary}
      {boxWork}
      {boxDiag}
      </>)}

      {/* ★ 4.00 — 탭 줄을 «독»(아이콘 + 글자, 게임 메뉴처럼)으로 바꾸고 **자주 쓰는 자리를 앞으로** 꺼냈다.
          검수사 2026-10-04 — «업로드 안에 검수리스트 출력과 카고플랜 베이상세를 출력하는 곳도 있습니다. 베이를 누르면 거기에도 있습니다. 이걸 정리하여야 합니다»
            · 출력은 이제 **독의 「출력」 단추 하나**(출력 센터 — 검수 리스트·카고플랜·베이 상세·VGM·작업 보고서).
              업로드 탭은 **올리기만**, 베이 탭 도구줄의 「출력」 단추도 같은 문을 연다(경로가 하나라 종이가 갈리지 않는다).
            · 업로드는 더보기에서 꺼냈다 — 통계·결과·X-RAY 만 «더보기 ⋯» 에 남는다.
          ⚠ tab state·점프 경로(jumpTo 8곳)는 불변 — 표시만 바뀌었다. 키: list·search·bay|lolo·data·stats·report·xray. */}
      {ownerPick && <OwnerWorkPick voyageKey={voyageKey} voyage={voyage} name={inspector}
        shipLabel={`${(voyage && voyage.info && voyage.info.vsl) || ''} ${(voyage && voyage.info && voyage.info.voy) || ''}`.trim()} onClose={closeOwnerPick} />}
      {!findUi && <nav className="hud-dock mb-3 sticky top-[calc(var(--hdr-h,52px)_+_var(--bc-h,0px))] z-20" role="tablist" aria-label="항차 메뉴">{/* 4.87-10: 수석 공지 띠가 떠 있으면 그 높이(--bc-h, BroadcastMarquee 가 잰다)만큼 더 내린다 */}{/* 4.23 2차: 머리띠 실제 높이(--hdr-h, Header 가 잰다 — 보통 53 · 크게 57 · 컴 61) 바로 밑 */}
        {[
          { k: 'list', t: mode === 'discharge' ? '양하' : '선적', e: '📋' },
          { k: 'search', t: '작업 시작', e: '🚀' },
          ...(isLoloShip
            ? [{ k: 'lolo', t: 'LOLO', e: '🏗️' }]
            : [{ k: 'bay', t: '베이', e: '🚢' }]),
        ].map(({ k, t, e }) => (
          <button key={k} role="tab" aria-selected={tab === k} className="hud-tab"
            onClick={() => { setTab(k); setMoreTabs(false); }}>
            <span className="hud-ico" aria-hidden="true">{e}</span>{t}
          </button>
        ))}
        {/* 출력 센터 — 탭이 아니라 «문»이다(창을 연다). 늘 호박색으로 보여 눈에 띈다. */}
        <button role="tab" aria-selected={false} className="hud-tab hud-door" title="출력 센터 — 검수 리스트 · 양하/선적 PLAN · 베이 상세 · VGM · 작업 보고서"
          onClick={() => { setShowPrintHub(true); setMoreTabs(false); }}>
          <span className="hud-ico" aria-hidden="true">🖨️</span>출력
        </button>
        {!isExecOnly(inspector) && (   /* 5.54 임원진에게는 올리기(항차 정보·베이사전을 쓰는 관리 화면)가 없다 */
        <button role="tab" aria-selected={tab === 'data'} className="hud-tab" title="EDI · 세관 리스트 · 선사 리스트 · X-RAY 리스트 올리기"
          onClick={() => { setTab('data'); setMoreTabs(false); }}>
          <span className="hud-ico" aria-hidden="true">📤</span>업로드
        </button>
        )}
        <button role="tab" aria-selected={['stats', 'report', 'xray'].includes(tab)} className="hud-tab" onClick={() => setMoreTabs(v => !v)}
          title="통계 · 결과 · X-RAY">
          <span className="hud-ico" aria-hidden="true">{['stats', 'report', 'xray'].includes(tab) ? ({ stats: '📊', report: '📋', xray: '🔍' })[tab] : '➕'}</span>
          {['stats', 'report', 'xray'].includes(tab) ? ({ stats: '통계', report: '결과', xray: 'X-RAY' })[tab] : '더보기'}
        </button>
      </nav>}
      {moreTabs && (!findUi) && (
        <div className="flex gap-2 mb-3 -mt-1">
          {/* 2.26: X-RAY 는 양하에서만 — 세관 검사 대상은 내리는 화물이다 */}
          {[['stats', '📊 통계'], ['report', '📋 결과'],
            ...(mode === 'discharge' ? [['xray', '🔍 X-RAY']] : [])].map(([k, t]) => (
            <button key={k} onClick={() => { setTab(k); setMoreTabs(false); }}
              className={`pop-btn ${tab === k ? 'pop-green' : 'pop-slate'} flex-1 !px-2`} style={{ minHeight: 'var(--tap)', fontSize: 'var(--fs-sm)' }}>{t}</button>
          ))}
        </div>
      )}

      {/* TallyOne 1.8: 리퍼가 있으면 언제든 온도 확인 화면을 다시 연다.
          미확인이 남아 있으면 숫자를 붉게 띄워 '아직 안 봤다'를 숨기지 않는다. */}
      {/* ⚠ 모달은 이 버튼 바로 옆(VoyagePage 트리 안)에 둔다. 1.8 첫 배포에서 파일 아래쪽
          DataTab(업로드 탭) 안에 넣는 바람에 상태는 켜지는데 그릴 곳이 없어 아무 일도 안 났다. */}
      {showReefer && (
        <ReeferMemoModal containers={containers} voyageKey={voyageKey} mode={mode} inspector={inspector} voyageInfo={voyage?.info}
          onClose={() => setShowReefer(false)}/>
      )}

      {/* ★ 4.00 — 출력 센터. 독의 「출력」 단추와 베이 탭 도구줄의 「출력」 단추가 **이 한 곳**을 연다.
          종전엔 ① 업로드 탭 맨 위 카드 ② 베이 탭 [인쇄 ▾] 드롭다운(카고플랜·베이 상세만, 계획/실적 기준이 다른 둘째 경로)
          두 곳이었다. 지금 보고 있는 모드(양하/선적)로 열린다. */}
      {showPrintHub && (<React.Suspense fallback={<div className="fixed inset-0 z-50 bg-ink-950/70 flex items-center justify-center text-dim-200 text-sm" data-lazy-loading="1">출력 센터 불러오는 중…</div>}>{/* 4.89 */}
        <PrintHubModal voyage={voyage} voyageKey={voyageKey} initialMode={mode} isLolo={isLoloShip} inspector={inspector || ''} viewDeckPlan={_deckPlanEff}
          onXrayPrint={() => setXrayPrintNow(true)} xrayPrintOk={mode === 'discharge'}
          autoAction={hubAuto} rfSkip={rfSkipShip}   /* 5.19-01: 머스크는 리퍼 리스트·온도 체크 없음 */
          onClose={() => { setShowPrintHub(false); setHubAuto(null); _backToCenter(); }} />
      </React.Suspense>)}
      {/* 4.33 — 출력센터 «X-RAY 리스트» 의 실체: X-RAY 탭을 보이지 않게 올려 [출력] 을 한 번 누르고 내린다(제출용·인계용 머리·봉인자 판정을 둘째 벌로 만들지 않는다). */}
      {xrayPrintNow && mode === 'discharge' && (
        <div style={{ display: 'none' }} aria-hidden="true">
          <XrayTab voyage={voyage} voyageKey={voyageKey} mode={mode} containers={containers}
                   inspector={inspector} xrayMap={xrayMap} xraySeals={xraySeals} compMap={compMap} portMisData={portMisData}
                   autoPrint onPrinted={() => { setXrayPrintNow(false); _backToCenter(); }}/>
        </div>
      )}

      {/* ★ 2.87 플랜 오버레이 (검수사 지시 2026-08-29) —
           «사용자가 원하지 않았는데 위치이동이 됩니다. 홈화면에서 물었으면 홈화면에서 보여주고
             닫아도 홈화면이어야 합니다»
         있던 화면은 **그대로 뒤에 남는다.** 이것만 덮었다가 닫으면 있던 자리다.
         ⚠ 리퍼 모달(z-50)보다 위에 둔다 — 플랜을 가리는 팝업이 다시 생기지 않게. */}
      {_planOverlay}
      {/* TallyOne 1.15: **리퍼 온도 확인 배너 삭제** (검수사 신고 2026-08-06 — "중복 건입니다").
          바로 아래 현황 요약 줄에 이미 「리퍼 N대」 칩이 있고, 확인 유무까지 거기로 합쳤다.
          다시 열기는 요약 줄의 「리퍼 확인」 칩을 누르면 된다 — 진입점은 유지된다.
          자동으로 뜨는 동작(선박 선택 시 미확인이 있으면 모달)은 그대로다. */}

      {/* M8.08: 양하/선적 작업 화면의 엠티 실 정책 배너·보고서 블록 제거.
          사용자 요구: 작업 화면엔 상단 요약만, 실번호 수정은 개별 카드, 보고서는 수석 대시보드.
          (EmptySealReportButton·SealPolicyBanner는 ChiefDashboard에 이미 구현됨.) */}

      {/* 탭 본문 */}
      {/* ── TallyOne 1.42: 예보 카드 — 이 모드의 EDI 가 아직 없을 때만 (검수사 확정 2026-08-10) ──
          검수사 원문: *"말 그대로 예보입니다. 선적 갯수를 리스트 형식에 맞춰 보여 줘야하고 덱 그림도 보여 줘야 합니다."*
          ⚠ 배치가 아니다 — *"덱에 넣으라는 이야기가 아니고요"*. 개수와 그림을 **보여주기만** 한다.
          리스트가 들어오면 이 카드는 사라지고 실자료가 그 자리를 대신한다. */}
      {/* ★ 2.66-01 (검수사 확정): 캔슬이면 **이 쪽 화면은 이것 하나만** 남는다.
          원문 — *«다 지우고 이번항차 전량 캔슬이 표기 되어야 합니다»* ·
          이유 — *«다른선박에 실릴때 컨번호 중복이 일어납니다»* (그래서 통합검색 풀에서도 뺀다). */}
      {_sideCanc && (
        <div className="mx-3 lg:mx-0 rounded-card border border-st-bad/50 bg-st-bad/10 px-4 py-6 text-center">
          <div className="text-2xl font-black text-st-badHi">⛔ 이번 항차 {mode === 'discharge' ? '양하' : '선적'} 전량 캔슬</div>
          {/* 2.87-05: 문구 오기 — 양하인데 «실을 화물» 이라고 적혀 있었다. 양하는 **내리는** 일이다. */}
          <div className="text-sm2 text-dim-200 mt-2">배정목록 {mode === 'discharge' ? '양하' : '선적'} <b>0대</b> — 이 배에서 {mode === 'discharge' ? '내릴' : '실을'} 화물이 없습니다.</div>
          <div className="text-xs2 text-dim-400 mt-3 leading-relaxed">
            받아 둔 리스트·EDI 는 <b>세지도 보여주지도 않습니다</b> — 그 컨테이너들은 다른 배에 실리므로<br/>
            여기 남겨 두면 컨번호 조회에 두 배가 걸립니다.<br/>
            <span className="text-dim-500">자료는 지우지 않았습니다. 배정목록이 다시 수량을 올리면 자동으로 풀립니다.</span>
          </div>
        </div>
      )}
      {findUi && !_sideCanc && tab === 'list' && listFilter === 'reefer' && (
        <button type="button" onClick={() => setShowReefer(true)} data-find-reefer-check="1" className="w-full h-12 mb-2 rounded-btn bg-cyan-700 text-white text-sm2 font-black">🌡 온도 확인</button>
      )}
      {findUi && resumeSpot && resumeSpot.heldBy && <HeldLine spot={resumeSpot} />}
      {findUi && !noticeOpen && diagAutoSpeak && <div hidden>{boxDiag}</div>}{/* 자동 읽기를 켠 기기 — 판이 닫혀 있어도 새 경고를 읽는다 */}
      {findUi && tab === 'find' && findPanel()}
      {findUi && tab === 'eseal' && !(esealInfo && mode === 'loading') && <div className="text-center text-sm2 text-dim-300 py-8">엠티실 부착 대상이 없습니다.</div>}
      {findUi && !_sideCanc && tab === 'eseal' && mode === 'loading' && esealInfo && <EsealRangeCard voyageKey={voyageKey} info={esealInfo} inspector={inspector} voyInfo={voyage?.info} />}
      {findUi && tab === 'more' && moreMenu()}
      {!_sideCanc && tab === 'list' && <ForecastCard voyage={voyage} mode={mode} inspector={inspector} />}
      {!_sideCanc && tab === 'list' && mode === 'loading' && esealInfo && (
        <EsealRangeCard voyageKey={voyageKey} info={esealInfo} inspector={inspector} voyInfo={voyage?.info} />
      )}
      {!_sideCanc && tab === 'list' && (
        <ListTab
          voyageForKey={voyage}   /* 5.64: 키자리 — 없는 번호 안내·의심 줄(판정 한 벌에 항차를 그대로 넘긴다) */
          planLoad={mode === 'loading' ? (voyage?.catosPlan?.load || null) : null}   /* 5.23: 터미널 선적 예정(이름은 «예정»만) — 리스트와 대조 */
          mfnCns={mode === 'discharge' ? Object.keys(mfnItemsOf(voyage)) : null}
          bundleRestCns={bundleRestCns}   /* 5.49-04: 빈 FR 묶음 나머지 — 자료별 대조 판정 한 벌 */
          mgnCandN={swapS ? mgnCountsOf(swapS.pairs) : 0}   /* 5.43-01 02d: 총계 옆 «· MGN 후보 N» */
          onOpenPlan={_mirOpenPlan}
          bowStern={_bowStern}   /* 3.21: «선수·선미» → 호기 유도(항차를 통째로 안 받는 탭이라 상위가 한 번 구해 내린다) */
          vsl={voyage?.info?.vsl || ''} pier={voyage?.info?.pier || ''}
          voyageKey={voyageKey} mode={mode}
          containers={containers} ediMap={ediMap} recMap={recMap}
          xrayMap={xrayMap} xraySeals={xraySeals} compMap={compMap}
          inspector={inspector}
          dischargeEdi={voyage?.discharge?.ediContainers || null}   /* 2.94: 통과화물 판정용 — ListTab 은 voyage 를 안 받는다(1.98 교훈) */
          loadingEdi={voyage?.loading?.ediContainers || null} shiftCands={shiftCands}   /* 4.83: 선적 화면 «＋ 시프팅 추가» 재료 */
          voyageInfo={voyage?.info || null}   /* 3.9: X-RAY 봉인자 = 조 등록 근무자 */
          bookingFill={bookingFillOfSec(sec, mode)}   /* 3.26: 부킹 자리 ↔ 실번호 채움 상태 — 검증박스가 «채움»으로 말한다 */
          onOpenContainer={(c) => setDetailC(c)}
          externalFilter={listFilter}
          initialSearch={listSeed}
          shiftingList={shiftingList} shiftInfo={shiftInfo}
          keepOnboard={mode === 'discharge' ? keepOnboardOf(voyage) : null}   /* 4.48-02: 자료 점검 상자 «앱 예상» 줄의 메일 근거 */
          briefCtx={briefCtx}
          onAsk={(q) => { setRelayQ(q); setTab('search'); }}
          detailPanel={!isWide ? null : (detailPanelHere ? renderDetail('panel') : (
            /* 2.18 — 아무것도 안 골랐을 때 **칼럼을 비워 두지 않는다.**
               검수사 «어쩔수 없이 여백이 남으면 관련그림이나 부가 설명을 넣고».
               칼럼 자체는 늘 있어야 한다 — 고를 때마다 목록 폭이 출렁이면 그게 더 불편하다. */
            <div className="card-v2 bg-ink-900 p-5 text-center">
              <PackageIcon className="ico-l mx-auto text-dim-500 mb-2.5"/>
              <div className="text-sm2 font-bold text-dim-200 mb-1.5">컨테이너를 고르면 여기 열립니다</div>
              <div className="text-xs2 text-dim-300 leading-relaxed">
                선내 위치 · 실번호 · 규격 · 무게 · 리퍼 온도를 보고<br/>그 자리에서 고칠 수 있습니다.
              </div>
              <div className="text-xxs text-dim-500 mt-3 pt-3 border-t border-line">
                목록을 훑는 동안 <b className="text-dim-200">닫히지 않고 붙어 있습니다</b>
              </div>
            </div>
          ))}
        />
      )}
      {/* ★ 4.01 — 처음 작업 시작할 때의 예상 작업 시간(무브 ÷ (갱 수 × 시간당 25 또는 30무브)). 완료 10대 전까지만 보인다. */}
      {!_sideCanc && tab === 'search' && <ExpectedTimeLine voyage={voyage} voyageKey={voyageKey} />}
      {/* ★ 3.48 베이뷰 — «작업 시작» 탭에서 고른다. 베이뷰면 아래 SearchPanel 블록 대신 덮개를 그린다(인스턴스 하나). LOLO 배는 베이 그림이 없어 안 보인다. */}
      {/* 5.76: 관리자 «보기만» 줄 — 베이뷰는 덮개 안에 제 줄이 있다 */}
      {!_sideCanc && tab === 'search' && !(workStyle === 'bayview' && !isLoloShip) && <ViewCraneBar voyageKey={voyageKey} info={voyage?.info} className="mb-2" />}
      {!_sideCanc && tab === 'search' && !isLoloShip && (
        <div className="flex gap-1.5 mb-2" data-workstyle={workStyle}>
          <button onClick={() => setWorkStyle('classic')} className={`flex-1 py-2 rounded-pill text-xs2 font-black border ${workStyle === 'classic' ? 'bg-amber-700 border-amber-300 text-white' : 'bg-ink-900 border-line text-dim-200'}`}>기존 방식</button>
          <button onClick={() => { setBvAuto(null); setWorkStyle('bayview'); }} className={`flex-1 py-2 rounded-pill text-xs2 font-black border break-keep ${workStyle === 'bayview' ? 'bg-violet-700 border-violet-300 text-white' : 'bg-ink-900 border-line text-violet-200'}`}>베이뷰 작업 — 위 자료 · 아래 베이</button>
        </div>
      )}
      {/* ★ 3.58 — 선적 기록지 사진 넣기(검수사 2026-09-22 «이것을 넣을수 있게 앱을수정해야»). 시프팅 재선적처럼 새 자리가 기록지에만 있을 때. */}
      {!_sideCanc && tab === 'search' && mode === 'loading' && (
        <button type="button" onClick={() => setShowSheetPhoto(true)} className="w-full mb-2 py-2 rounded-pill text-xs2 font-black border bg-ink-900 border-amber-500 text-amber-200">📷 기록지 사진으로 선적 자리 넣기</button>
      )}
      {showSheetPhoto && <SheetPhotoModal voyage={voyage} voyageKey={voyageKey} inspector={inspector} onClose={() => setShowSheetPhoto(false)} />}
      {/* 5.29-01: 리스트만 선적 — 베이 그림(베이 탭·베이뷰) ＋ 칸을 누르면 끝 4자리 창 */}
      {listCell && listPlace && <ListPlaceModal cell={listCell} unplaced={listOnlyLeft} busy={listBusy} onPlace={placeListCn} onClose={() => setListCell(null)} />}
      {!_sideCanc && tab === 'search' && workStyle === 'bayview' && !isLoloShip && (
        <BayViewWork key={`${voyageKey}|${mode}`} voyage={voyageUi} voyageKey={voyageKey} inspector={inspector} inspectors={inspectors} mode={mode}
          allEdiContainers={bayDrawContainers} xrayMap={xrayMap} xraySeals={xraySeals} shiftingMap={shiftingMap} preGoneInfo={preGoneInfo}
          onOpenContainer={(c) => { if (pendingSwap) { handleSwapTarget(c); return; } setDetailC(c); }}
          autoOpen={bvAuto === mode} onAutoOpened={() => setBvAuto(null)}   /* 5.62 */
          resume={bvResume} onResumed={() => setBvResume(null)}   /* 5.73 [작업 이어서] */
          mirGoto={mirGoto}
          work2Page={{ reportApi, openClosing: () => setClosingOpen(true), openPrint: () => setShowPrintHub(true), openSheetPhoto: () => setShowSheetPhoto(true),
            openContainer: (c) => setDetailC(c), undo: (u) => setUndoReq(u) }}   /* 5.76 새 작업 화면이 부르는 항차 화면 쪽 일 */
          onClose={() => { setBvAuto(null); setWorkStyle('classic'); if (findUi) setTab('find'); }}
          onOpenReport={() => setShowWorkReport(true)}   /* 4.63-02: 베이뷰 안에서 작업 보고(자동 가이드를 끄지 않는다) */
          listPlace={mode === 'loading' ? listPlace : null}   /* 5.29-01: 리스트만 선적 — 아래 그림 빈 칸 ＋ · 그릴 베이가 없을 때 장 칩 */
          searchPanelProps={{
            rfSkip: rfSkipShip,
            esealBrief: esealInfo ? { n: esealInfo.targets.length, byBay: esealInfo.byBay, ranges: esealInfo.ranges, poolN: esealInfo.pool.length, usedN: esealInfo.usedPairs.length, remainN: esealInfo.remain.length } : null,
            relayQuery: relayQ, shipLib, portMisData, pilotForecast, isLoloShip, diagAlerts,
            onWorkFilterChange: (m) => setMode(m), onOpenPlan: _mirOpenPlan,
            onPlaceUnassigned: (c) => { setPendingMove({ cn: c.cn, fromBay: '', fromRow: '', fromTier: '', fe: c.fe || '', iso: c.iso || c.tp || '' }); setWorkStyle('classic'); setTab('bay'); },
          }} />
      )}
      {!_sideCanc && tab === 'search' && !(workStyle === 'bayview' && !isLoloShip) && (
        // TallyOne 1.3: 조회(lookup)·자연어(nls) 기록 — 검색 실행부는 별도 파일
        //   (components/SearchPanel.jsx)이라 이번 판 수정 범위 밖. prop 계약을 건드리지 않고
        //   input 이벤트를 캡처해 질의를 기록한다. 숫자만이면 끝4 조회, 그 외는 자연어.
        //   textarea(인계 메모)는 제외. 확정 판정(타이핑 멈춤 1.2초)·중복 생략은 activityLog 담당.
        //   한계 — 음성 입력은 state로 직접 들어와 input 이벤트가 없어 기록되지 않는다
        //   (SearchPanel의 setQuery 지점에 1줄 보강 필요 — 다음 판).
        <div onInputCapture={(e) => {
          const t = e.target;
          if (!t || t.tagName !== 'INPUT') return;
          const v = String(t.value || '').trim();
          if (/^[0-9\s]+$/.test(v)) logQuerySettled('lookup', v, { voyageKey, mode });
          else logQuerySettled('nls', v, { voyageKey });
        }}>
        {/* 2.36 의 통합 검색 창은 3.41 떠 있는 미르가 같은 답을 내므로 4.22-04 에서 작업 시작 탭의 통합 검색 창을 뺐다(검수사 2026-10-11 «조회창이 두개가 나와 헷갈립니다») — 다른 항차·보관 자료 질문은 오른쪽 아래 미르 얼굴 */}
        <SearchPanel
          rfSkip={rfSkipShip}
          esealBrief={esealInfo ? {
            n: esealInfo.targets.length, byBay: esealInfo.byBay, ranges: esealInfo.ranges,
            poolN: esealInfo.pool.length, usedN: esealInfo.usedPairs.length, remainN: esealInfo.remain.length,
          } : null}
          relayQuery={relayQ}
          voyage={voyageUi}   /* 3.61: 사진 합본 */
          voyageKey={voyageKey}
          inspector={inspector}
          onOpenContainer={(c) => setDetailC(c)}
          shipLib={shipLib}
          portMisData={portMisData}
          pilotForecast={pilotForecast}
          isLoloShip={isLoloShip}
          diagAlerts={diagAlerts}
          mode={mode}
          onWorkFilterChange={(m) => setMode(m)}
          mirGoto={mirGoto}   /* 4.40: 미르 [이동] — 자동 가이드를 그 베이로 */
          /* ★ 2.85 — 미르가 «베이플랜/카고플랜 보여줘» 하면 **여기서 연다.**
               해석은 SearchPanel 이, 여는 것은 탭·인쇄 상태를 쥔 이 자리가 한다.
             검수사 — «양하자리에 있으면 양하 것, 선적자리에서 말하면 선적 것» — 지금 탭 것을 열면 된다.
             ⚠ 카고플랜은 베이 탭 안(BayPlan)의 인쇄 메뉴에 있다. 그래서 탭을 먼저 열고 신호를 남긴다. */
          onOpenPlan={_mirOpenPlan}
          onListPlaceBay={(center) => { try { window.__mirGoBay = center; } catch (e) { console.warn('[5.29-01] 베이 탭 이동 신호 실패 — 베이 탭만 엽니다', e); } setTab('bay'); }}   /* 5.29-01: 빈 베이 카드 → 베이 탭 그 베이(미르 «N번 베이 보여줘» 와 같은 길) */
          onPlaceUnassigned={(c) => {
            // V9.28: 미배정 = 빈자리가 있다는 뜻 — 검수원이 베이 탭 빈 칸에 직접 배치 (사용자 확정:
            //   "앱이 빈자리를 보여주고 거기에 맞는 컨을 넣어야 한다. 수석 편집은 오입력 교정용")
            setPendingMove({ cn: c.cn, fromBay: '', fromRow: '', fromTier: '', fe: c.fe || '', iso: c.iso || c.tp || '' });
            setTab('bay');
          }}
        />
        </div>
      )}
      {!_sideCanc && tab === 'lolo' && (
        <>
        {mode === 'loading' && _isRzorVoy && _canRzorInput && (
          <RzorSeqInput voyageKey={voyageKey} seqNode={voyage?.loading?.rzorSeq || null} listNode={voyage?.loading?.rzorList || null}
            containers={containersBase} inspector={inspector}
            vsl={String(voyage?.info?.vslFull || 'RIZHAO ORIENT').toUpperCase()}
            voy={voyage?.info?.voy_l || voyage?.info?.voy || (voyageKey || '').split('_').pop() || ''}
            date={_deckPlanDate(voyage?.info || {})} />   /* 5.37: 수석 선적 입력(엑셀 LOAD.xlsm 흡수) */
        )}
        <DeckPlanView
          plan={_deckPlanEff}   /* 3.67: 올린 덱플랜이 없는 RZOR 선적은 생성 덱플랜(예측·확정) */
          containers={containers} compMap={compMap} xrayMap={xrayMap}
          voyageKey={voyageKey} mode={mode} inspector={inspector}
          termWork={_rzorSrc.map} craneBay={_rzorSrc.craneBay} voyageInfo={voyage?.info || null}   /* 4.04: 화면 그림이 출력(카고플랜)과 같은 종이 그림 — 크레인 구역·머리글 */
          onOpenContainer={(c) => setDetailC(c)}
          onExport={mode === 'loading' && _deckPlanEff?.decks?.length ? ((pl) => exportCheckerPlanXlsx({
            plan: pl, vsl: String(voyage?.info?.vslFull || 'RIZHAO ORIENT').toUpperCase(),   /* 4.04: 마감텔리 제목은 «RIZHAO ORIENT» — 종전 info.vsl 은 선박 코드(RZOR)라 제목이 달랐다 · 출력 허브와 같은 값 */
            voy: voyage?.info?.voy_l || voyage?.info?.voy || (voyageKey || '').split('_').pop() || '',
            date: _deckPlanDate(voyage?.info || {}), inspector: inspector || '',
          })) : null}   /* 3.67: 선적만 — 검수사 STOWAGE PLAN 엑셀(마감텔리 양식) */
        />
        <LoloTab
          onOpenPlan={_mirOpenPlan}
          bowStern={_bowStern}   /* 3.21: «선수·선미» → 호기 유도(항차를 통째로 안 받는 탭이라 상위가 한 번 구해 내린다) */
          voyageInfo={voyage?.info || null}   /* 3.9 */
          vsl={voyage?.info?.vsl || ''} pier={voyage?.info?.pier || ''}
          briefCtx={briefCtx}
          onAsk={(q) => { setRelayQ(q); setTab('search'); }}
          voyageKey={voyageKey} mode={mode}
          containers={containers} compMap={compMap}
          xrayMap={xrayMap} xraySeals={xraySeals}
          inspector={inspector}
          onOpenContainer={(c) => setDetailC(c)}
        />
        </>
      )}
      {!_sideCanc && tab === 'bay' && (() => {
        // M4.9e 3단계: 자리 뺏긴 컨테이너 검출 (사용자 요청)
        //   컨 X가 actual 위치(11/11/11)로 이동 → 거기 원래 계획된 컨 Y는 자리 뺏김
        //   Y는 actual 없고, Y의 계획 위치를 다른 컨이 actual로 점유
        /* ⛔ 2.94-07: displaced 계산 제거 — 화면이 안 쓴다(위 사이드바와 함께 내렸다). */

        return (
          <div className="space-y-2" style={findUi ? { '--dock-h': lastSwapFix ? '76px' : '0px' } : undefined}>{/* 5.73 — 새 화면에는 위 독이 없다. 그림 도구줄을 머리띠 밑(맞교환 줄이 있으면 그 밑)에 붙인다. */}
            {/* V9.57: BayDictStatusWidget 제거 — bayNum 결함으로 오표시, 기능은 자료 탭 BayDictVerifyWidget으로 이관(팀I) */}
            {/* ⛔ 2.94-07: 「계획 자리를 내준 컨」 사이드바 제거 (검수사 확정 2026-08-31)
                원문 — *"야적장 표기도 필요 없는거고 20대든 18대든 목록이 필요 없는것입니다"*
                아직 안 실은 컨은 **전부** 야적장에 있다. 이름표를 내준 것만 따로 세워 두면
                정상 상태가 사고처럼 보이고, 「선적 대기 N대」와 같은 것을 두 번 센다.
                2.94-05 부터 밀려난 컨은 «뺏은 컨이 비우는 자리»를 자동으로 받으므로
                검수원이 손댈 일도 없다 — 자리가 정말 없는 컨은 아래 🅿 배치가 맡는다. */}
            {/* ── TallyOne 2.94-01: **검수앱 베이 탭에서 창고 박스를 내린다.** (검수사 지적 2026-08-31) ──
                원문 — *"창고개념은 검수앱은 사용안합니다. 대쉬보드에서 수석이 사용합니다."*
                실측 — 같은 18대가 「이름표가 내려온 컨 20대」와 「창고 18대」 **두 박스에 겹쳐** 떴다.
                (2.94-07 에서 그 사이드바도 내렸다 — 밀려난 컨은 자동으로 자리를 받으므로 목록이 필요 없다.)
                ⚠ 수석 대시보드(BayGridEditor·ChiefBayEdit)의 창고 탭은 그대로 둔다 — 거기서는 쓰는 개념이다.
                아래 블록은 `false &&` 로 재우지 않고 통째로 지운다 — 죽은 화면을 남기지 않는다. */}
            {/* TallyOne 2.89: 맞교환 직후 되돌리기 — 되돌릴 창을 화면에 보인다(§2-0-B) */}
            {/* 5.73 나102 — 새 화면에서는 머리띠(+공지 띠) 바로 밑 붙박이. 아래로 내려 본 자리에서 맞교환해도 [되돌리기]가 보인다. 지금 화면은 그대로. */}
            {lastSwapFix && (
              <div className={`bg-violet-700 text-white rounded-pill p-3 flex items-center gap-3 mb-2 border-2 border-violet-300${findUi ? ' sticky top-[calc(var(--hdr-h,52px)_+_var(--bc-h,0px))] z-30 shadow-lg' : ''}`} data-swap-undo={findUi ? '1' : undefined}
                ref={findUi ? (e) => { if (e) e.parentElement.style.setProperty('--dock-h', `${e.offsetHeight}px`); } : undefined}>{/* 좁은 폰은 줄이 더 높다 — 도구줄을 잰 높이 밑에 */}
                <span className="text-xl">⇄</span>
                <div className="flex-1 text-xs font-bold leading-tight">
                  <span className="mono">{lastSwapFix.a}</span> ⇄ <span className="mono">{lastSwapFix.b}</span> 맞교환했습니다 — 양하·선적 기록에 함께 적용됩니다.
                </div>
                <button onClick={async () => { try { await fbRemoveSwapFix(voyageKey, lastSwapFix.id); setLastSwapFix(null); } catch (e) { alert('되돌리기 실패: ' + (e?.message || e)); } }}
                  className="px-3 py-2 bg-ink-900 text-violet-200 rounded text-xs font-black">되돌리기</button>
                <button onClick={() => setLastSwapFix(null)} className="px-2 py-1 text-violet-200 text-xs font-black">✕</button>
              </div>
            )}
            <BayPlan keyInfo={keyInfo}
              containers={bayDrawContainers} compMap={compMap} xrayMap={xrayMap} restowMap={shiftingMap} mode={mode}
              preGoneInfo={preGoneInfo}
              onOpenContainer={(c) => { if (pendingSwap) { handleSwapTarget(c); return; } setDetailC(c); }}   // 2.89: 맞교환 상대 고르기 가로채기(SlotPicker 경유 포함)
              shipImo={voyage?.info?.imo}
              shipName={voyage?.info?.vsl}
              voyageInfo={voyage?.info} rfSkip={rfSkipShip}
              onOpenPrint={() => setShowPrintHub(true)}   /* 4.00: 도구줄 «출력» = 독의 「출력」과 같은 출력 센터 */
              pendingSwap={pendingSwap}
              onCancelSwap={() => setPendingSwap(null)}
              pendingMove={pendingMove}
              listPlace={mode === 'loading' && !isLoloShip ? listPlace : null}   /* 5.29-01: 리스트만 선적 — 사전 빈 칸 ＋ */
              onCancelMove={() => setPendingMove(null)}
              onCommitMove={async (bay, row, tier) => {
                // M4.9f 5단계: 빈 셀 클릭 시 그 자리로 이동
                if (!pendingMove) return;
                if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
                // V9.28: 물리 불가 가드 — 이 경로도 좌표 기록처다 (V9.27와 동일 원칙) · V9.28-04 인접 슬롯 · V9.28-05 POD 구역
                //  5.29-01: 세 검사는 placeGuardText 한 벌(빈 칸 넣기와 같은 문지기)
                const _g = placeGuardText(pendingMove.cn, pendingMove.iso, bay, row, tier);
                if (_g) { alert(_g); return; }
                if (mode === 'loading' && keyLoadStop(keyInfo, { bay, row, tier })) return;   // 5.64: 막힌 키자리로는 옮기지 않는다
                try {
                  await fbSetActualPosition(voyageKey, mode, pendingMove.cn,
                    String(bay).padStart(2,'0'),
                    String(row).padStart(2,'0'),
                    String(tier).padStart(2,'0'),
                    inspector);
                  setPendingMove(null);
                } catch (e) {
                  console.error(e);
                  alert('이동 저장 실패: ' + (e?.message || e));
                }
              }}
              /* 2.94-01: 「선택 → 보관함으로」 제거 — 검수앱이 창고를 만드는 마지막 경로였다.
                 검수사 확정 «창고개념은 검수앱은 사용안합니다. 대쉬보드에서 수석이 사용합니다.»
                 선택 모드는 보관함 보내기 하나만 하던 기능이라 함께 내린다.
                 수석 대시보드(ChiefBayEdit)의 창고 경로는 그대로 살아 있다. */
            />
          </div>
        );
      })()}
      {!_sideCanc && tab === 'stats' && (
        <div className="space-y-3">
          {/* V9.15: BayDictVerifyWidget(자료 진단)은 업로드 탭으로 — 통계 탭 첫 화면은 통계여야 한다(전면 점검 2-5) */}
          <StatsTab containers={containers} compMap={compMap} xrayMap={xrayMap} mode={mode} voyage={voyage}/>
        </div>
      )}
      {!_sideCanc && tab === 'xray' && (
        <XrayTab voyage={voyage} voyageKey={voyageKey} mode={mode} containers={containers}
                 inspector={inspector}
                 xrayMap={xrayMap} xraySeals={xraySeals} compMap={compMap} portMisData={portMisData}
                 onOpenContainer={(c) => setDetailC(c)} onBack={() => setTab(findUi ? 'find' : 'list')}/>
      )}
      {!_sideCanc && tab === 'report' && (
        <div className="space-y-3">
          {/* V9.19-01: 마감 텔리 카드는 수석 대시보드로 이동 — 검수원이 보면 안 되는 서류(사용자 확정 2026-07-28) */}
          <ReportTab
            voyageKey={voyageKey} mode={mode} voyageInfo={voyage.info}
            containers={containers} compMap={compMap} xrayMap={xrayMap} xraySeals={xraySeals}
          />
          {/* V9.16: 이 항차 작업 보고 이력 — 구독 함수는 있었는데 호출 0회였다(전면 점검 §1-7).
              검수원이 자기가 보낸 시작·중단·해치·콘박스 보고를 여기서 확인한다. */}
          <WorkReportHistory voyageKey={voyageKey} voyage={voyage} inspector={inspector || ''}/>
        </div>
      )}
      {!_sideCanc && tab === 'data' && !isExecOnly(inspector) && (
        <div className="space-y-3">
          {/* V9.15: 자료 진단은 자료 화면에 — 통계 탭에서 이사 */}
          {/* 4.31 (검수사 2026-10-17 «베이사전은 수석용입니다» · «베이사전은 검수들이 알필요가 없습니다») — 수석 대시보드를 여는 사람에게만 */}
          {(() => { try { return canOpenChief(inspector, isOwnerName(inspector)) || isAdminUser(inspector); } catch (e) { return false; } })() && (
          <BayDictVerifyWidget
            shipInfo={voyage?.info ? { imo: voyage.info.imo, name: voyage.info.vsl } : null}
            ediContainers={Object.values(ediMap)}
          />)}
          <DataTab voyageKey={voyageKey} mode={mode} voyage={voyage} setMode={setMode} inspector={inspector} findUi={findUi} />
        </div>
      )}

      {/* 컨테이너 상세 모달 */}
      {detailC && !detailPanelHere && renderDetail('modal')}
      {undoReq && renderUndo(undoReq)}

      {/* M3.5.5: 새 선박 정책 등록 모달 */}
      <ShipPolicyModal
        open={showPolicyModal}
        vsl={voyage?.info?.vsl || ''}
        code={voyage?.info?.imo || ''}
        inspector={inspector}
        onSaved={() => { /* Firebase 구독으로 자동 반영 */ }}
        onClose={() => setShowPolicyModal(false)}
      />

      {/* 5.76(02g 9): 새 작업 화면에서 보고 창이 열려 있으면 뒤로가기는 창부터 닫는다(겹 한 벌) */}
      {showWorkReport && workNewOn && tab === 'search' && workStyle === 'bayview' && <BackToFind onClose={() => { setShowWorkReport(false); setResumeReq(null); }} />}

      {/* M3.5.6: 작업 보고 모달 (양하/선적/해치/콘박스 + 카톡 공유) */}
      <WorkReportModal
        open={showWorkReport}
        voyageKey={voyageKey}
        voyage={voyage}
        lastEquip={getEquipNumber()}
        apiRef={workNewOn ? reportApi : null}   // 5.73: 새 작업 화면이 창을 닫아 둔 채 완료 보고를 부른다
        pageMode={mode}   // 4.45-01: 호기의 진행 중 작업이 하나가 아니면 보고 모드·항차를 지금 보고 있는 작업으로
        inspector={inspector || ''}   // 4.46: 보고에 보낸 사람 이름 · 내가 보낸 보고 고치기
        onClose={() => { setShowWorkReport(false); setResumeReq(null); }}
        resumeReq={resumeReq}
        onStarted={(m) => {   // 5.62
          if (isLoloShip || _sideCanc || !canRecordWorkNow() || (m !== 'loading' && m !== 'discharge')) return;
          if (tab === 'search' && workStyle === 'bayview' && m === mode) return;   // 이미 그 모드 베이뷰 안이다 — 하던 화면 그대로
          setBvAuto(m); setMode(m); setTab('search'); setWorkStyle('bayview');
        }}
      />

      {/* V9.18: 선박 소개 · 이름 유래 — 하단 정보 구역 */}
      {(!findUi || tab === 'more') && <ShipIntroCard info={voyage?.info} inspector={inspector} portMisData={portMisData}/>}

      {/* V9.37-01: ⚡ 지금 처리 버튼은 **홈 카드로 이동**(사용자 지시 2026-08-01) — 여기 중복 제거. */}
      {/* V9.15: PORT-MIS 카드 — 탭을 눌러도 이 카드 때문에 내용이 안 보이던 문제로 본문 아래 이동 */}
      {/* M5.21: PORT-MIS 입출항 정보 (Chrome 확장이 자동 수집한 데이터) */}
      {/* M5.23: 매칭 로직 강화 — 콜사인 prefix + IMO 매칭 fallback 추가 */}
      {/* M5.87: voyage.info의 callsign + vslFull 우선 사용 (베이사전 의존도 제거, EDI 자동 추출) */}
      {(!findUi || tab === 'more') && (() => {
        const vsl = (voyage?.info?.vsl || '').toUpperCase();
        const vslFull = (voyage?.info?.vslFull || '').toUpperCase();  // M5.87: EDI에서 자동 추출된 풀네임
        const dictData = (() => {
          try { return getShipBayDictData(voyage?.info?.imo, voyage?.info?.vsl, { vslFull: voyage?.info?.vslFull || '' }); }
          catch { return null; }
        })();
        // M5.87: voyage.info.callsign 우선 (EDI 자동 추출), 없으면 베이사전
        // ★ 2.23 (검수사 «이 문제도 해결한 거 같은데 또 나오고») — **껍데기 항목에서도 신원을 읽는다.**
        //   `getShipBayDictData` 는 «베이 구조»를 주는 함수라 구조 없는 항목을 일부러 버린다.
        //   RZOR(RIZHAO ORIENT)는 RORO/LOLO 혼용선이라 셀 베이 매트릭스가 애초에 없다 — 사전에 콜사인 HOAG 가
        //   멀쩡히 있는데도 조회가 언제나 null 이라 이 카드가 매번 «콜사인: 없음» 을 띄웠다.
        //   PORT-MIS 에는 그 배가 키 HOAG 로 들어와 있었다 — **콜사인만 있으면 붙는 자리였다.**
        const identData = (() => {
          try { return getShipIdentity(voyage?.info?.imo, voyage?.info?.vsl); } catch { return null; }
        })();
        const dictCallsign = voyage?.info?.callsign || dictData?.callsign || dictData?.bayDef?.callsign || identData?.callsign || '';
        const dictImo = dictData?.imo || voyage?.info?.imo || identData?.imo || '';
        //  ★★ 2.78 (검수사 지시 2026-08-28) — **PORT-MIS 는 베이매트릭스 신원으로 부른다.**
        //    *«포트미스 호출 자료를 베이메트릭스 자료로 호출 바랍니다. 자꾸 틀리게 호출하니
        //      포트미스에 등록이 안되었다고 합니다»* · *«약자로 포트미스 조회하는 오류는 없었으면
        //      합니다. 선박 풀네임으로 조회하세요»*
        //
        //    여기 있던 **6단계 손매칭 130줄**을 걷어내고 공용 매처(`portMisMatch.matchPortMis`)로
        //    바꾼다. 그 130줄이 남긴 병이 셋이었다.
        //      ① 4단계(선명 원문 부분포함)가 **정규화·콜사인배제·신선도 없이** 5단계보다 먼저 돌아
        //         2.5-02 가 5단계에 채운 가드를 무력화했다.
        //      ② `_nameMatchesPm` 이 **앞 5자 슬라이스**라 SAWASDEE 시리즈가 «SAWAS» 로 뭉갰다
        //         (2.5-02 가 고친 그 병이 이 가드에 그대로 남아 있었다).
        //      ③ 콜사인 배제에 `dictData.callsign` 만 써서, 애써 만든 `dictCallsign` 폴백을 안 봤다.
        //    ⇒ 같은 규칙이 여덟 벌이던 것을 한 벌로 모은다(XrayTab·HomePage·ChiefDashboard·
        //      ShipIntroCard·출항임박·질문기까지 전부 같은 함수를 부른다).
        //    ⚠ 아래 평택 우선/폴백(M5.90)과 표시 문구는 **그대로 둔다** — 이번 판은 «찾는 법» 만 바꾼다.
        let matchedBy = '';
        let matchedKey = '';
        const pmLook = lookPortMis(portMisData, { ...(voyage?.info || {}),
          //  베이매트릭스 신원을 매처에 그대로 넘긴다(매처도 스스로 찾지만, 화면이 이미 푼 값이 있으면 그것이 빠르다).
          callsign: dictCallsign || voyage?.info?.callsign || '',
          vslFull: voyage?.info?.vslFull || dictData?.name || '' });
        let pm = pmLook.rec;   // 5.69: 이 항차 작업 예정과 맞는 신고만 — 없으면 null 이고 까닭은 pmLook
        if (pm) {
          matchedKey = Object.keys(portMisData || {}).find((k) => portMisData[k] === pm) || '';
          matchedBy = 'dict-identity';
        }
        // M5.90: 매칭 결과를 후처리 — 평택 우선, 평택 없으면 인천 fallback 표시
        //   - 같은 선박이 평택 + 인천 둘 다 있으면 평택 데이터 사용
        //   - 평택만 없으면 인천 데이터 사용하되 "인천 출항 정보" 명시
        let fallbackInfo = null;  // { fromPort, etd } 평택 외 항만의 출항 정보
        if (pm) {
          const isPyeongtaek = (p) => {
            const port = (p?.port || '').toUpperCase().trim();
            return !port || port === '평택' || port === '평택항' || port === 'PYEONGTAEK';
          };
          // 매칭 결과가 평택이 아니면 같은 선박의 평택 데이터 검색
          if (!isPyeongtaek(pm)) {
            const matchedCs = (pm.callsign || '').toUpperCase();
            const matchedName = String(pm.vesselName || '').toUpperCase().replace(/\s+/g, '');
            const pyeongtaekEntry = Object.entries(portMisData).find(([k, p]) => {
              if (!p || k === matchedKey) return false;
              if (!isPyeongtaek(p)) return false;
              if (portMisFitOf(p, voyage?.info) !== 'ok') return false;   // 5.69: 평택 신고를 다시 찾는 자리도 지난·다음 기항 것은 쓰지 않는다(판정 한 벌)
              const pcs = (p.callsign || '').toUpperCase();
              const pn = String(p.vesselName || '').toUpperCase().replace(/\s+/g, '');
              // 콜사인 매칭
              if (pcs && matchedCs) {
                if (pcs === matchedCs) return true;
                if (pcs.length >= 4 && matchedCs.length >= 4 &&
                    (pcs.startsWith(matchedCs) || matchedCs.startsWith(pcs))) return true;
              }
              // 선박명 매칭
              if (pn && matchedName && pn.length >= 5 && matchedName.length >= 5 &&
                  (pn.includes(matchedName.slice(0, 5)) || matchedName.includes(pn.slice(0, 5)))) {
                return true;
              }
              return false;
            });
            if (pyeongtaekEntry) {
              // 평택 데이터 발견 → 그것을 메인으로 사용
              fallbackInfo = { fromPort: pm.port, etd: pm.etd, eta: pm.eta };
              pm = pyeongtaekEntry[1];
              matchedKey = pyeongtaekEntry[0];
              matchedBy += '+pyeongtaek-pref';
            } else {
              // 평택 데이터 없음 → 인천 등 외부 항만 정보 사용
              fallbackInfo = { fromPort: pm.port, etd: pm.etd, eta: pm.eta, isFallback: true };
            }
          }
        }

        //  ★ 2.63-03 (검수사 지시 «포트미스에 없을시 베이메트릭스에 자료와 도선사이트를 매칭해서 올려 노면
        //    됩니다»): 도선 예보 매칭 한 벌 — 코드 키 직접, 없으면 **사전 콜사인**으로 도선사이트 항목을 찾는다.
        const _pfMatch = (() => {
          try {
            //  2.63-03 보강 (검수사 «현실성 없는 정보를 올리는건 안되는것입니다»): 지나간 도선 시각은
            //  현실이 아니다 — 미래(±12h 유예)인 예보만 올린다. 둘 다 낡았으면 카드를 안 올린다.
            const _fresh = (p) => {
              if (!p) return null;
              const _t = (v) => { const m = String(v || '').match(/(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).getTime() : null; };
              const lim = Date.now() - 12 * 3600000;
              const arrOk = _t(p.nextArr) != null && _t(p.nextArr) >= lim;
              const depOk = _t(p.nextDep) != null && _t(p.nextDep) >= lim;
              if (!arrOk && !depOk) return null;
              return { ...p, nextArr: arrOk ? p.nextArr : '', nextArrBerth: arrOk ? p.nextArrBerth : '', nextDep: depOk ? p.nextDep : '', nextDepBerth: depOk ? p.nextDepBerth : '' };
            };
            const direct = _fresh(pilotForecast[vsl]);
            if (direct) return direct;
            const _cs = String(dictCallsign || voyage?.info?.callsign || '').toUpperCase().trim();
            if (!_cs) return null;
            const byCs = Object.values(pilotForecast || {}).find((p) => p && String(p.callsign || '').toUpperCase().trim() === _cs);
            return _fresh(byCs);
          } catch (e) { return null; }
        })();
        // M5.71 디버그 카드 → 2.78-01: 후보 줄 제거(slice(0,3)은 후보가 아니라 목록 앞 3개였다 — MCSC 실물 보고).
        //   문구도 «매칭 미확인»이 아니라 «신고가 없습니다»로 — 매처(2.78)는 제대로 돌았고 자료가 없는 것이다.
        if (!pm) {
          //  2.63-03: PORT-MIS 미등록이어도 도선 예보가 있으면 그것을 정식 카드로 — SWTD 류(등록 없는 배).
          if (_pfMatch) {
            const fmtPf = (v) => { if (!v) return ''; const [d, t] = String(v).split(' '); return `${(d || '').slice(5)} ${t || ''}`.trim(); };
            return (
              <div className="mb-3 bg-sky-950/50 border border-sky-800/50 rounded-pill px-3 py-2 text-sm">
                <span className="text-sky-300 font-bold text-xs">⚓ 도선 예보 (평택도선사회)</span>
                {_pfMatch.nextArr && <span className="text-dim-100 ml-2">입항 <b className="text-emerald-300">{fmtPf(_pfMatch.nextArr)}</b>{_pfMatch.nextArrBerth ? ` (${_pfMatch.nextArrBerth})` : ''}</span>}
                {_pfMatch.nextDep && <span className="text-dim-100 ml-2">출항 <b className="text-amber-300">{fmtPf(_pfMatch.nextDep)}</b>{_pfMatch.nextDepBerth ? ` (${_pfMatch.nextDepBerth})` : ''}</span>}
                <div className="text-2xs text-dim-400 mt-0.5">평택 {portMisMissText(pmLook)} — 베이사전 신원(콜사인 {String(dictCallsign || '?')})으로 도선사이트와 매칭 · 확정에 가까움</div>
              </div>
            );
          }
          if (Object.keys(portMisData).length === 0) return null;
          //  2.78-02 (검수사 «왜 아직도 선박명이 약자 MCSC인가요? 그걸로 조회가 되나요?»):
          //    조회는 2.78부터 약자를 안 쓰는데 이 칸의 «선박명»이 4자 코드(vsl)를 보여주고 있었다.
          //    베이매트릭스 풀네임을 보이고 약자는 괄호 참고로만. (사전 이름의 탭·전각공백도 걷는다)
          const _cardNm = String(voyage?.info?.vslFull || dictData?.name || '').replace(/[\t\u3000]/g, ' ').replace(/\s+/g, ' ').trim();
          return (
            <div className="mb-3 bg-orange-950/40 border border-orange-700/50 rounded-pill px-3 py-2 text-xs">
              <span className="text-orange-300 font-bold">평택 {portMisMissText(pmLook)}</span>
              <span className="text-dim-200 ml-2">선박명: <b>{_cardNm || vsl}</b>{_cardNm ? ` (${vsl})` : ''} · 콜사인: <b>{dictCallsign || '없음'}</b></span>
              <div className="text-dim-400 text-2xs mt-0.5">{portMisMissHow(pmLook)}</div>
            </div>
          );
        }
        const fmtDT = (s) => {
          if (!s) return '-';
          const m = String(s).match(/(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/);
          return m ? `${m[2]}/${m[3]} ${m[4]}:${m[5]}` : s;
        };
        // M5.82: PORT-MIS의 berth/pier를 voyage.info에 자동 저장
        //   - voyage.info의 berth/pier가 PORT-MIS와 다르면 갱신 (선박 부두 이동 대응)
        //   - 다른 검수원도 즉시 공유 (Firebase 동기화)
        //   - voucher의 PIER/BERTH 자동 채움 효과
        // M6.13: 잘못된 berth 값 (MBM 등 코드) 검증 + 자동 정리
        // M6.18c: utils.js의 isValidBerth 사용 (블랙리스트 방식)
        //   확장 v1.0.0 또는 옛 PORT-MIS 파서가 "MBM" 같은 시설 코드를 berth로 저장한 경우 정리
        if (pm.berth && voyage?.info) {
          const currentBerth = voyage.info.berth || '';
          const currentPier = voyage.info.pier || '';
          const pmBerthValid = isValidBerth(pm.berth);
          const currentBerthInvalid = currentBerth && !isValidBerth(currentBerth);
          // 케이스 1: pm.berth가 잘못된 형식 (MBM 등) → 갱신 skip
          // 케이스 2: pm.berth가 정상 + currentBerth가 잘못된 형식 → 갱신
          // 케이스 3: 둘 다 정상 + 다른 값 → 갱신
          // 케이스 4: currentBerth가 잘못된 형식 + pm.berth 없음 → Firebase 정리 (berth: null)
          if (pmBerthValid) {
            const needsUpdate = (currentBerth !== pm.berth) ||
                                (pm.pier && currentPier !== pm.pier);
            if (needsUpdate) {
              const patch = {};
              if (currentBerth !== pm.berth) patch.berth = pm.berth;
              if (pm.pier && currentPier !== pm.pier) patch.pier = pm.pier;
              const _wk = voyageKey + '|' + JSON.stringify(patch);
              if (pmWriteRef.current !== _wk) { pmWriteRef.current = _wk; fbUpdateVoyageInfo(voyageKey, patch).catch(e =>
                console.warn('[M6.13] voyage.info berth 자동 저장 실패:', e)
              ); }
            }
          } else if (currentBerthInvalid) {
            // 옛 잘못된 값 정리 — berth, pier 둘 다 초기화 (사용자가 엑셀 재업로드 시 정상 채워짐)
            if (pmWriteRef.current !== voyageKey + '|clear') { pmWriteRef.current = voyageKey + '|clear'; fbUpdateVoyageInfo(voyageKey, { berth: '', pier: '' }).catch(e =>
              console.warn('[M6.13] voyage.info berth 자동 정리 실패:', e)
            ); }
          }
        } else if (voyage?.info?.berth && !isValidBerth(voyage.info.berth)) {
          // pm 없어도 voyage.info.berth가 잘못된 형식이면 정리
          if (pmWriteRef.current !== voyageKey + '|clear') { pmWriteRef.current = voyageKey + '|clear'; fbUpdateVoyageInfo(voyageKey, { berth: '', pier: '' }).catch(e =>
            console.warn('[M6.13] voyage.info berth 자동 정리 실패:', e)
          ); }
        }
        // V8.09-11/14: 선박 현재 상태 판정. ETD 지나도 작업 미완료면 '일정 미확정'(입항지연 등).
        //   작업 진행률(현재 모드 기준 완료/전체)을 함께 넘겨 '출항함'을 작업 완료 시에만 판정.
        const _wkTotal = containers.length;
        const _wkDone = containers.filter(c => compMap[c.cn]).length;
        const shipSt = getShipStatus(pm, Date.now(), { done: _wkDone, total: _wkTotal });
        const toneClass = {
          sailing: 'bg-sky-900/50 border-sky-700/50 text-sky-200',
          berthed: 'bg-emerald-900/40 border-emerald-700/50 text-emerald-200',
          departed: 'bg-ink-750/60 border-line-strong/50 text-dim-200',
          unsure: 'bg-amber-900/40 border-amber-600/50 text-amber-200',
          unknown: 'bg-ink-750 border-line-strong text-dim-200',
        }[shipSt.tone] || 'bg-ink-750 text-dim-200';
        return (
          <div className="mb-3 bg-cyan-950/40 border border-cyan-700/50 rounded-pill px-3 py-2 text-sm">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-cyan-300 font-bold">⚓ PORT-MIS</span>
              {/* V8.09-11: 평택 정박중 + 부두 있음 → 부두 배지 */}
              {shipSt.showBerth && pm.pier === 'PCTC' && pm.berth && (
                <span className="bg-blue-900/60 border border-blue-700/50 text-blue-200 px-2 py-0.5 rounded font-bold text-xs">
                  📍 PCTC · {formatBerth(pm.berth)}
                </span>
              )}
              {shipSt.showBerth && pm.pier === 'PNCT' && pm.berth && (
                <span className="bg-purple-900/60 border border-purple-700/50 text-purple-200 px-2 py-0.5 rounded font-bold text-xs">
                  📍 PNCT · {formatBerth(pm.berth)}
                </span>
              )}
              {shipSt.showBerth && !pm.pier && pm.berth && (
                <span className="bg-ink-750 text-dim-200 px-2 py-0.5 rounded text-xs">
                  📍 {formatBerth(pm.berth)}
                </span>
              )}
              {/* 평택 정박중인데 부두 없음 → 옛 데이터 경고 */}
              {shipSt.showBerth && !pm.berth && !fallbackInfo?.isFallback && (
                <span className="bg-red-900/40 border border-red-700/40 text-red-300 px-2 py-0.5 rounded text-xs font-bold">
                  ⚠ 부두 정보 없음 (옛 데이터)
                </span>
              )}
              {/* 평택 정박중이 아니면 상태 라벨 (항해중·출항·타항만) */}
              {!shipSt.showBerth && !fallbackInfo?.isFallback && (
                <span className={`px-2 py-0.5 rounded text-xs font-bold border ${toneClass}`}>
                  {shipSt.label}
                </span>
              )}
              <span className="text-dim-100">
                입항 <span className="font-bold text-emerald-300">{fmtDT(pm.eta)}</span>
              </span>
              <span className="text-dim-400">·</span>
              <span className="text-dim-100">
                출항 <span className="font-bold text-amber-300">{fmtDT(pm.etd)}</span>
              </span>
              {pm.voyageType && <span className="text-dim-300 text-xs">[{pm.voyageType}]</span>}
            </div>
            {/* V9.33: 평택도선사회 도선 예보 (사용자 확정 2026-08-01 — "포트미스는 예보 성격,
                도선사협회는 확정과 비슷"). PORT-MIS 값을 덮지 않고 아래 줄에 확정시각으로 함께 표시. */}
            {(() => {
              const pf = _pfMatch;   // 2.63-03: 코드 키 + 콜사인 폴백 한 벌
              if (!pf || (!pf.nextDep && !pf.nextArr)) return null;
              const fmtPf = (v) => {
                if (!v) return '';
                const [d, t] = String(v).split(' ');
                return `${(d || '').slice(5)} ${t || ''}`.trim();
              };
              return (
                <div className="mt-1 flex items-center gap-2 flex-wrap text-sm bg-sky-950/50 border border-sky-800/50 rounded px-2 py-1">
                  <span className="text-sky-300 font-bold text-xs">⚓ 도선 예보</span>
                  {pf.nextArr && (
                    <span className="text-dim-100">
                      입항 <span className="font-bold text-emerald-300">{fmtPf(pf.nextArr)}</span>
                      {pf.nextArrBerth && <span className="text-dim-300 text-xs ml-1">({pf.nextArrBerth})</span>}
                    </span>
                  )}
                  {pf.nextArr && pf.nextDep && <span className="text-dim-400">·</span>}
                  {pf.nextDep && (
                    <span className="text-dim-100">
                      출항 <span className="font-bold text-amber-300">{fmtPf(pf.nextDep)}</span>
                      {pf.nextDepBerth && <span className="text-dim-300 text-xs ml-1">({pf.nextDepBerth})</span>}
                    </span>
                  )}
                  <span className="text-sky-400/70 text-2xs">평택도선사회 · 확정에 가까움</span>
                </div>
              );
            })()}
            {/* M5.90: 평택 데이터 없음 — 인천/타항만 출항 정보 fallback */}
            {fallbackInfo?.isFallback && (
              <div className="mt-1 bg-amber-950/50 border border-amber-700/50 rounded px-2 py-1 text-xs">
                <span className="text-amber-300 font-bold">⚠ 평택 PORT-MIS 등록 없음</span>
                <span className="text-amber-200 ml-2">
                  → <b>{fallbackInfo.fromPort}</b> 출항 <b>{fmtDT(fallbackInfo.etd)}</b> 정보로 평택 도착 예상 표시
                </span>
              </div>
            )}
            {/* M5.83: 매칭 진단 정보 (작은 글씨로 카드 아래) */}
            <div className="text-2xs text-dim-400 mt-1 font-mono flex gap-3 flex-wrap">
              {/* 4.87-10: «매칭 방식 · 키» 는 개발자용 진단이다 — 관리자(소유자·숨은 시험 계정)에게만. 선박명·저장 시각·옛 데이터 삭제는 종전대로 모두에게 */}
              {(() => { try { return isAdminUser(inspector); } catch (e) { console.warn('[PORT-MIS 칸] 관리자 판정 실패 — 진단 줄을 숨긴다', e); return false; } })() && (<>
              <span data-pm-diag="1">매칭: <span className="text-cyan-400">{matchedBy}</span></span>
              <span data-pm-diag="1">키: <span className="text-amber-400">{matchedKey || '?'}</span></span>
              </>)}
              <span>선박명: <span className="text-emerald-400">{pm.vesselName || '?'}</span></span>
              <span>저장: <span className="text-purple-400">{pm.updatedAt ? new Date(pm.updatedAt).toLocaleString('ko-KR', {month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit'}) : '?'}</span></span>
              {!pm.berth && !fallbackInfo?.isFallback && (
                <button
                  onClick={async () => {
                    // V7.99-13: 삭제 확인에 선박명 명시. 오매칭(엉뚱한 배)이 잡혔을 때
                    //   키 번호만 보면 무슨 배인지 모르고 멀쩡한 데이터를 지우는 사고가 남.
                    if (!confirm(`PORT-MIS 데이터를 Firebase에서 삭제하시겠습니까?\n\n선박명: ${pm.vesselName || '?'}\n키: ${matchedKey}\n\n⚠ 이 선박명이 지금 작업 중인 배(${vsl})와 다르면, 잘못 매칭된 다른 배입니다. 그 경우 삭제하지 말고 새 PORT-MIS 엑셀을 업로드하세요.`)) return;
                    try {
                      const { ref, remove } = await import('firebase/database');
                      const { db } = await import('../firebase.js');
                      await remove(ref(db, `port_mis_data/${matchedKey}`));
                      alert(`✓ ${matchedKey} 삭제 완료. 화면 새로고침하세요.`);
                    } catch (e) {
                      alert(`삭제 실패: ${e.message}`);
                    }
                  }}
                  className="text-red-400 hover:text-red-300 underline"
                >
                  🗑 이 옛 데이터 삭제
                </button>
              )}
            </div>
          </div>
        );
      })()}


      {/* M5.1 G: 작업 마감 체크리스트 */}
      <WorkClosingChecklist
        open={closingOpen}
        voyage={voyage}
        mode={mode}
        rfSkip={rfSkipShip}
        onClose={() => setClosingOpen(false)}
        onJump={(target) => {
          // target: { tab, filter?, search? }
          if (target.tab) setTab(target.tab);
          if (target.filter) setListFilter(target.filter);   // V9.14: reeferTemp 필터 추가 — 리퍼 온도 미입력만
        }}
      />
      {findUi && noticeOpen && noticeSheet()}
      {findUi && !mirPlan && tab === 'list' && <BackToFind onClose={() => setTab('find')} />}{/* 5.73: 칩으로 연 목록의 뒤로가기는 [찾기]로 */}
      {findUi && <FindTabs items={findTabs()} />}
      {findUi && <div className="h-16" aria-hidden="true"/>}
      {(!findUi || tab === 'list') && <ScrollTopButton />}   {/* 2.82-02: 스크롤이 긴 화면엔 TOP (검수사 지시 2026-08-29) · 5.73: 새 화면은 목록 판에만(아래 탭 위) */}
      <CraneAskHost voyageKey={voyageKey} voyage={voyage} />   {/* 4.85: 완료 직전 호기 한 번 묻기 */}
    </div>
  );
}

//  검증 상자에 넘길 EDI·리스트 사본(배별 선사 별칭) — 검수 목록과 «알릴 것» 판이 같이 쓴다.
function vbListsOf(ediMap, recMap, vsl) {
  const edi = Object.values(ediMap), rec = Object.values(recMap);
  const sp = shipOpMapper(String(vsl || '').toUpperCase(), [...edi.map((c) => c && c.op), ...rec.map((r) => r && r.op)]);
  const list = (arr) => arr.map((c) => {
    if (!c || !c.op) return c;
    const o = sp(c.op);
    return o === c.op ? c : { ...c, op: o };
  });
  return { edi: list(edi), rec: list(rec) };
}

//  5.73 «하던 배로» 인데 내 호기를 남이 쥐었다 — 호기를 고를 때까지 한 줄로 남긴다.
function HeldLine({ spot }) {
  const [, setTick] = useState(0);
  useEffect(() => { const f = () => setTick((n) => n + 1); window.addEventListener('equipChanged', f); return () => window.removeEventListener('equipChanged', f); }, []);
  if (getEquipNumber()) return null;
  return <div className="mb-2 px-3 py-2 rounded-pill border border-red-500 bg-red-950/70 text-sm2 font-bold text-red-100 break-keep" data-find-held="1">{spot.equip}를 {koJosa(spot.heldBy, '이')} 쥐었습니다.</div>;
}

// === 리스트 탭 ===
//  ★ 5.73 — 검수 목록(ListTab)과 «돌아오기와 찾기» 장이 같이 쓰는 두 훅. 안의 저장·판정은 ListTab 에 있던 그대로다(한 벌).
function useAskSaves({ ask, voyageKey, inspector, bowStern, vsl }) {
  //  ★ 2.68: «3갱으로 기억해» — 이 탭에서 물어도 같은 한 벌로 이 항차에 저장한다(SearchPanel 과 동일).
  //    ⚠ 이 파일은 컴포넌트가 여럿이다 — `ask` 를 가진 **이 컴포넌트 안**에 둔다(2.50-01·2.66-01 교훈).
  const gangSetRef = useRef('');   // 2.01: briefCtx — 인라인 브리핑 재료
  useEffect(() => {
    const q = String(ask?.q || '').trim();
    if (!q || !voyageKey) return;
    let g = null;
    try { g = parseNaturalQuery(q).gangSet; } catch (e) { g = null; }
    if (!g) return;
    const key = `${voyageKey}|${g.n}|${q}`;
    if (gangSetRef.current === key) return;
    gangSetRef.current = key;
    fbSetVoyageGangs(voyageKey, g.n, inspector || '', gangKeyFromWords(g.dayOff, g.shift)).catch((e) => console.warn('[2.68] 갱 수 저장 실패', e));
  }, [ask, voyageKey, inspector]);
  //  ★ 2.73: «22:00부터 재계산» — 말로 알린 시작 시각도 같은 자리에서 항차에 적는다.
  const startSetRef = useRef('');
  useEffect(() => {
    const q = String(ask?.q || '').trim();
    if (!q || !voyageKey) return;
    let ss = null;
    try { ss = parseNaturalQuery(q).startSet; } catch (e) { ss = null; }
    if (!ss) return;
    //  ★ 2.74: «2호기는 23:15 3호기는 23:20» — 호기별 시작도 같은 자리에서 적는다.
    const cr = ss.cranes || [];
    const ms = cr.length ? Math.min(...cr.map((c) => c.ms)) : parseSpokenTimeMs(q);
    if (!ms) return;
    const key = `${voyageKey}|${ms}|${q}`;
    if (startSetRef.current === key) return;
    startSetRef.current = key;
    fbSetVoyageWorkStart(voyageKey, ms, inspector || '', cr, { afterBreak: !!ss.afterBreak }).catch((e) => console.warn('[2.74] 시작 시각 저장 실패', e));   // 5.29-04 쉼 끝 말은 앞선 시작을 덮지 않음
  }, [ask, voyageKey, inspector]);
  //  ★ 3.8: «주간 1호기 김판석 2호기 송제욱» — 호기–검수원을 이 항차의 그 조에 적는다(확인 글은 인라인 카드 본체가 낸다).
  const crewSetRef = useRef('');
  const [swapSaid, setSwapSaid] = useState(null);   // 5.68: 교대 말 하나의 저장 결과 { at 접수 표, text }
  useEffect(() => {
    const q = String(ask?.q || '').trim();
    if (!q || !voyageKey) return;
    let cs = null;
    try { cs = resolveCrewSides(parseNaturalQuery(q).crewSet, bowStern, voyageKey); } catch (e) { cs = null; }   // 3.21: «선수·선미» 유도 한 벌(상위가 구해 내린 값)
    if (cs && cs.timed && voyageKey) {   // 5.22: «12:30 박진우 1호기 이형출과 교대» — 시각이 붙은 교대(crewTimed 판정 · crewPoolLog)
      const tk = `timed|${voyageKey}|${cs.timed.swaps.map((x) => `${x.hh}${x.mm}${x.no}${x.name}`).join(',')}`;
      if (crewSetRef.current === tk) return; crewSetRef.current = tk;
      const _at = ask.at;   // 5.68: 답 글은 저장 결과로 — 나중에 실적이 들어와 답을 다시 그려도 적은 그대로다. 못 적었으면 화면에도 말한다
      fbSaveTimedCrew(voyageKey, cs.timed)
        .then((pl) => { if (pl) setSwapSaid({ at: _at, text: timedCrewText(cs.timed, vsl, Date.now(), null, null, pl) }); })
        .catch((e) => { console.warn('[5.22] 교대 기록 실패', e); crewSetRef.current = ''; setSwapSaid({ at: _at, text: '⚠ 교대 기록이 안 됐어요 — 다시 말해 주세요.' }); try { speak('교대 기록이 안 됐어요 — 다시 말씀해 주세요'); } catch (e2) { /* 소리 꺼짐 */ } });
      return;
    }
    if (cs && cs.pool) {   // 5.16: «OBWH 공동 이름 이름 이름» — 호기 공동 담당 등록·해제
      const pk = `pool|${voyageKey}|${cs.pool.clear ? 'clear' : cs.pool.names.join(',')}`;
      if (crewSetRef.current === pk) return; crewSetRef.current = pk;
      fbSetCrewPool(voyageKey, cs.pool)
        .then((r) => { if (r == null) return; try { speak(cs.pool.clear ? '호기 공동 담당을 풀었어요' : `${''} 호기 공동 담당 ${r} 기억했어요`, { conversational: true }); } catch (e) { /* 소리 꺼짐 */ } })
        .catch((e) => { console.warn('[5.16] 공동 담당 저장 실패', e); crewSetRef.current = ''; try { speak('공동 담당 저장이 안 됐어요 — 다시 말해 주세요'); } catch (e2) { /* 소리 꺼짐 */ } });
      return;
    }
    if (!cs || !Array.isArray(cs.crew) || !cs.crew.length) return;
    const sk = crewShiftKey(cs.shift, Date.now(), cs.dayOff || 0);
    const key = `${voyageKey}|${sk.key}|${cs.crew.map((c) => c.no + ':' + c.name).join(',')}`;
    if (crewSetRef.current === key) return;
    crewSetRef.current = key;
    fbSetVoyageCraneCrew(voyageKey, sk.key, cs.crew)
      .then((txt) => { try { speak(`${sk.key}조 ${koJosa(String(txt), '으로')} 기억했어요`, { conversational: true }); } catch (e) { /* 소리 꺼짐 */ } })
      .catch((e) => { console.warn('[3.8] 호기 검수원 저장 실패', e); crewSetRef.current = ''; try { speak('호기 검수원 저장이 안 됐어요 — 다시 말해 주세요'); } catch (e2) { /* 소리 꺼짐 */ } });
  }, [ask, voyageKey]);
  return swapSaid;
}
function useVoiceAsk({ voyageKey, inspector, setSearch, setAsk }) {
  const [listening, setListening] = useState(false);
  const srRef = useRef(null);
  const toggleListen = () => {
    if (listening) { try { srRef.current?.stop(); } catch (e) { /* 무시 */ } return; }
    const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SR) { speak('이 기기는 음성 입력이 안 됩니다'); return; }
    const r = new SR();
    r.lang = 'ko-KR'; r.continuous = false; r.interimResults = false; r.maxAlternatives = 5;
    r.onresult = (e) => {
      const last = e.results[e.results.length - 1];
      const alts = []; for (let i = 0; i < last.length; i++) alts.push(last[i].transcript);
      const t = pickSpeechAlternative(alts).trim();
      if (summonMirIfCalled(t, parseNaturalQuery(t), 'voyage-mic')) return;   // 4.89: «미르야 …» — 미르 시트로
      const digits = parseSpokenDigits(t);
      if (digits && digits.length >= 2) setSearch(digits);          // 숫자 = 즉시 조회(종전 규칙)
      else if (t.length >= 2 || mirThreadAlive({ voyageKey, inspector })) setAsk({ q: t, stack: [], at: Date.now() });   // 3.68: 대화 중 «응» 은 한 글자여도 · at = 접수 표   // 1.85-05: 문장 = 이 화면에서 바로 답
      else speak('인식 실패');
    };
    r.onend = () => setListening(false);
    r.onerror = (e) => { setListening(false); if (e.error === 'not-allowed') speak('마이크 권한 필요'); };
    srRef.current = r; setListening(true);
    try { r.start(); } catch (e) { setListening(false); }
  };
  return { listening, toggleListen };
}

//  5.73 «돌아오기와 찾기» — 찾기 칸·결과의 상태. 답·등록·음성은 ListTab 과 같은 훅, 그림은 find2/FindHome.
//  뒤로가기 겹 하나 — 걸려 있는 동안 폰 뒤로가기는 배 밖이 아니라 onClose 로 간다(history 되감기는 backHandler 가 한다).
function BackToFind({ onClose }) {
  useBackLayer(onClose);
  return null;
}

function FindPanel({ voyageKey, mode, voyage, inspector, containers, compMap, xrayMap, xraySeals, otherCns, search, setSearch, autoRead, onOpenContainer, onOpenPlan, onAsk, vsl, pier, briefCtx, bowStern, onMany, ...view }) {
  const [ask, setAsk] = useState(null);
  const swapSaid = useAskSaves({ ask, voyageKey, inspector, bowStern, vsl });
  const [kb, setKb] = useState('numeric');
  const { listening, toggleListen } = useVoiceAsk({ voyageKey, inspector, setSearch, setAsk });
  const q = isSentenceQuery(search) ? '' : String(search || '').trim().toUpperCase();
  const hits = useMemo(() => (q.length >= 2 ? findHitsOf(containers, q) : []), [containers, q]);
  const shape = resultShapeOf({ q, hits, isDone: (c) => !!compMap[c.cn], otherHits: findOtherOf(otherCns, q) });
  const dupSeals = useMemo(() => dupSealMap(containers), [containers]);
  const xSealCk = useMemo(() => xraySealCheckOf(mode === 'discharge' ? (xraySeals || {}) : {}), [xraySeals, mode]);
  useEffect(() => { logQuerySettled('lookup', search, { voyageKey, mode }); }, [search, voyageKey, mode]);
  const readRef = useRef('');
  useEffect(() => {
    if (!autoRead || q.length < 4 || hits.length !== 1) { if (q.length < 4) readRef.current = ''; return; }
    const c = hits[0];
    if (readRef.current === c.cn + q) return;
    readRef.current = c.cn + q;
    try { speakContainer(c, { xray: !!xrayMap[c.cn] }); } catch (e) { console.warn('[5.73] 결과 읽기 실패', e); }
  }, [autoRead, q, hits, xrayMap]);
  const onEnter = () => {
    const t = String(search || '').trim();
    if (!((t.length >= 2 || mirThreadAlive({ voyageKey, inspector })) && isSentenceQuery(t))) return;
    setSearch('');
    if (summonMirIfCalled(t, parseNaturalQuery(t), 'voyage-type')) return;
    setAsk({ q: t, stack: [], at: Date.now() });
  };
  return (
    <FindHome {...view} mode={mode} voyageKey={voyageKey} inspector={inspector} voyageInfo={voyage?.info}
      search={search} kb={kb} listening={listening} onMic={toggleListen} onEnter={onEnter}
      onKb={() => setKb((k) => (k === 'numeric' ? 'text' : 'numeric'))}
      onSearch={(v) => { const u = String(v).toUpperCase(); setSearch(u); setAsk((a) => (a && u !== a.q ? null : a)); }}
      shape={shape} hits={hits} compMap={compMap} xrayMap={xrayMap} xraySeals={xraySeals} xSealOf={(cn) => xSealCk.byCn[cn] || null} dupSeals={dupSeals}
      onMany={() => onMany(q)} onOpenContainer={onOpenContainer}
      suspectLine={null}
      unknownBox={<KeyUnknownBox voyage={voyage} q={isSentenceQuery(search) ? '' : search} mode={mode} say={autoRead} />}
      answer={ask && <InlineAnswerCard ask={ask} setAsk={setAsk} containers={containers} xrayMap={xrayMap} mode={mode} onFallback={onAsk} onOpenPlan={onOpenPlan} vsl={vsl} pier={pier} briefCtx={{ ...(briefCtx || {}), bowStern, swapSaid }} />}
    />
  );
}

export function ListTab({ onOpenPlan = null, bowStern = null, voyageKey, mode, containers, ediMap, recMap, xrayMap, xraySeals, compMap, inspector, onOpenContainer, externalFilter, shiftingList = [], shiftInfo = null, onAsk = null , vsl = '', pier = '', briefCtx = null, detailPanel = null, dischargeEdi = null, voyageInfo = null, bookingFill = null, keepOnboard = null, mfnCns = null, bundleRestCns = null, mgnCandN = 0, loadingEdi = null, shiftCands = [], planLoad = null, voyageForKey = null, initialSearch = '' }) {   // 5.23: planLoad — 선적 예정 대조 · 4.83: loadingEdi·shiftCands — 선적 화면 시프팅 추가 · 4.59-04: mfnCns — MFN 컨번호 목록 · 4.48-02: keepOnboard — 선사 지시 본선 잔류(메일 근거) · 3.9: voyageInfo — X-RAY 봉인자를 조 등록으로(voyage 통째는 안 받는다, 1.98 교훈) · 3.26: bookingFill — 부킹 자리 채움
  //  4.48-02: 시프팅 목록 머리는 확정 시프팅만 배정표·서류와 맞댄다 — 선사 지시 본선 잔류 예보(노란 ◆)는 따로(항차 화면이 넘긴 shiftInfo.confN · 없으면 목록에서 센다)
  const _shKeepN = shiftInfo && shiftInfo.keepN != null ? shiftInfo.keepN : (shiftingList || []).filter((x) => x && x.keep).length;
  const _shConfN = shiftInfo && shiftInfo.confN != null ? shiftInfo.confN : (shiftingList || []).length - _shKeepN;
  //  4.53: 확정 시프팅 중 선적 EDI 가 확정한 본선 잔류(파란 ◆) — 서류·배정표와 맞대는 수(_shPureN)는 그것을 뺀다.
  const _shConfKeepN = shiftInfo && shiftInfo.confKeepN != null ? shiftInfo.confKeepN : (shiftingList || []).filter((x) => x && x.confKeep).length;
  const _shPureN = _shConfN - _shConfKeepN;
  const [filter, setFilter] = useState(null); // 1.84: null=목록 닫힘 — 평소엔 안 보여주고 필요할 때만(검수사 확정)
  /* ★ 2.92 (검수사 «이렇게 강제적으로 화면을 띄우면 사용자는 불편해 합니다. 한번은 그렇다고 하더라도
       반복해서 보이면 짜증납니다. 강조문구와 볼려면 클릭하게 만들어 주세요») —
     시프팅 목록 95줄이 늘 펼쳐져 있어 그 아래 것을 보려면 매번 지나쳐야 했다. 접어 두고 눌러서 연다.
     ⚠ 이 파일은 컴포넌트가 여럿이다 — 이 목록을 그리는 **ListTab 안**에 둔다(위 filter 와 같은 자리). */
  //  ★ 4.13 — 미확정·불일치인 작은 목록(10대 이하)은 처음부터 펼쳐 위치를 보인다(검수사 «미확정이면 위치도 보여줘야 합니다»).
  //    2.92 의 «큰 목록(95줄)을 강제로 펼치지 않는다» 는 그대로 — 11대 이상은 접어 두고 눌러서 연다. 사용자가 한 번 누르면 그 뜻을 따른다(null = 자동).
  const [shiftOpenUser, setShiftOpen] = useState(null);
  const _ev0 = shiftInfo && shiftInfo.evid;
  const shiftOpen = shiftOpenUser !== null ? shiftOpenUser
    : !!(_ev0 && (_ev0.status === '미확정' || _ev0.status === '불일치') && _ev0.count > 0 && _ev0.count <= 10);
  // 1.84-01: 통합검색줄 상태 — 숫자판/문자 자판, 음성, 자동 읽기
  const [ask, setAsk] = useState(null);           // 1.85-05: 인라인 즉답 {q, stack[]} — 질문한 탭에서 바로 답
  const swapSaid = useAskSaves({ ask, voyageKey, inspector, bowStern, vsl });   // 2.68 갱 수 · 2.73 시작 시각 · 3.8 호기 검수원 · 5.22 교대
  const [kb, setKb] = useState('numeric');        // 폰 자판: 작업(숫자) 기본, ⌨로 질문(문자)
  const [autoRead, setAutoRead] = useState(true);  // 조회 결과 1건이면 위치를 읽어준다
  const searchRef = useRef(null);
  const [search, setSearch] = useState(initialSearch);
  const { listening, toggleListen } = useVoiceAsk({ voyageKey, inspector, setSearch, setAsk });

  // M5.1: 외부 filter (마감 체크리스트 점프) 동기화
  useEffect(() => {
    if (externalFilter && externalFilter !== filter) setFilter(externalFilter);
  }, [externalFilter]);

  // TallyOne 1.3: 조회 기록 — 이 검색창은 라이브 필터라 확정 버튼이 없다.
  //   타이핑 멈춤을 확정으로 본다(판정·중복 생략은 activityLog가 담당, 타이핑마다 기록 아님).
  useEffect(() => { logQuerySettled('lookup', search, { voyageKey, mode }); }, [search, voyageKey, mode]);

  //  ★ 4.16 (§7.8-① «양하리스트와 분리 시프팅 리스트 별도 관리»): 칩(전체·미완·완료·X-RAY)은 양하·선적 리스트(평택분)만, «◆ 시프팅» 칩은 시프팅 리스트만 연다.
  //    종전 «전체 223» 칩은 시프팅 5행을 섞어 228행을 보였다(MCAP 639N). 끝4자리·컨번호 검색은 둘 다 찾는다(현장 조회).
  //    선사 리스트에 실려 온 시프팅(Fable 판정 ⑤)은 리스트 행이면서 시프팅 칩에도 든다.
  const _shCnL = useMemo(() => new Set((shiftingList || []).map((x) => x.cn)), [shiftingList]);
  const _isShiftRow = (c) => !!(c && !c._keep && (c._shift || _shCnL.has(c.cn)));   // 4.48 감사(하 3): 본선 잔류 예보는 작업 항목이 아니다 — «◆ 시프팅 내림 x/62» 는 확정만, 두 대는 «🟡 본선 잔류» 칩
  const filtered = useMemo(() => {
    if (!filter && !search) return [];   // 1.84: 칩 미선택·검색어 없음 = 목록 안 연다
    let arr = filter === 'shift' || filter === 'keep' || filter === 'keepconf' ? containers : (filter ? containers.filter(c => !c._shift) : containers);   // 4.48-03: 본선 잔류 지시는 예정 — 양하 리스트 칩 안(자료대로)
    if (filter === 'done') arr = arr.filter(c => compMap[c.cn]);
    else if (filter === 'undone') arr = arr.filter(c => !compMap[c.cn]);
    else if (filter === 'xray') arr = arr.filter(c => xrayMap[c.cn]);
    else if (filter === 'reefer') arr = arr.filter(isFullReefer);   // 5.73: 새 찾기 장 «리퍼» 칩 — 풀 리퍼 한 벌
    else if (filter === 'shift') arr = arr.filter(_isShiftRow);   // 1.76-05: 시프팅만 보기 · 4.16: 시프팅 리스트(내림·실음 완료는 여기서)
    else if (filter === 'lugg') arr = arr.filter(c => c._deckOnly || c.lugg);   // 2.06-04: 수화물(미정)만 보기
    else if (filter === 'mfn') arr = arr.filter(c => c._mfn);   // 4.58: MFN 만 보기
    else if (filter === 'keep') arr = arr.filter(c => c._keep);   // 4.48: 선사 지시 본선 잔류만 보기
    else if (filter === 'keepconf') arr = arr.filter(c => c._keepConf);   // 4.53: 선적 EDI 가 확정한 본선 잔류만 보기
    /*  마감 점검 「리퍼」 항목 점프용 — 3.25: **판정 한 벌**(규범 §4-4).
        종전엔 여기서 `!c.tmp` 만 봐서 B(기준은 있고 안 잰 것)를 하나도 못 담았다 —
        마감이 «미확인 74대»라 해도 목록은 0대였다(감사 실측 OBWH 29·STSE 69·SWBT 74·DXQD 19 전부 0). */
    else if (filter === 'reeferTemp') arr = arr.filter(c => {
      const st = reeferTempOf(c).state; return st === 'A' || st === 'B';
    });
    //  ★ 2.55-01: **문장은 치는 중에 거르지 않는다.** «FR» 이 컨번호로 잡혀 100대를 뿌리고 있었다
    //    (검수사 신고 · activity_log 260826 12:34~35 에 8단계가 그대로 찍혀 있다).
    //    숫자·컨번호는 종전대로 즉답 — 갑판에서 쓰는 빠른 길이라 막지 않는다.
    if (search && !isSentenceQuery(search)) {
      const q = search.toUpperCase();
      arr = arr.filter(c => cnSearchOf(c, q));   // 5.73: 컨 번호 일치 한 벌(찾기 장과 같이)
    }
    return arr;
  }, [containers, filter, search, compMap, xrayMap, _shCnL]);

  // 1.84-01: 자동 읽기 — 끝4자리 조회 결과가 딱 1건이면 위치를 말해준다(장갑 낀 손, 화면 안 봐도 되게).
  const readRef = useRef('');
  useEffect(() => {
    if (!autoRead || !search || search.trim().length < 4) { readRef.current = ''; return; }
    if (filtered.length !== 1) return;
    const c = filtered[0];
    if (readRef.current === c.cn + search) return;   // 같은 결과 반복 낭독 방지
    readRef.current = c.cn + search;
    try { speakContainer(c, { xray: !!xrayMap[c.cn] }); } catch (e) { /* 낭독 실패는 조용히 — 조회는 화면에 있다 */ }
  }, [autoRead, search, filtered, xrayMap]);

  // 1.76-05: 실번호 중복(두 컨에 한 실) — **거른 목록이 아니라 `containers` 전체**로 판정한다.
  const dupSeals = useMemo(() => dupSealMap(containers), [containers]);

  // 1.76-05: 시프팅은 **총계에 섞지 않는다**(검수사 확정 2026-08-16 «별도 칸으로 따로»).
  //   리스트 진행률은 선사 양하리스트 대수 그대로 두고, 시프팅은 자기 칸에서 센다.
  //   그래야 «리스트 190대 중 N대 완료»가 선사·터미널 숫자와 계속 맞는다.
  const stats = useMemo(() => {
    // 2.06-04 (검수사 확정 «실려 있는건 209개가 맞는거죠 내리는거 확정은 208이고» + «LUG는 미정으로 노면 됩니다»):
    //   덱 전용 수화물(_deckOnly — EDI·리스트에 없고 덱플랜에만, 내릴지 미정)은 시프팅(1.76-05)처럼
    //   총계에 섞지 않고 자기 칸(미정)에서 센다. 전체=확정분(선사·터미널 숫자와 일치) 유지.
    const base = containers.filter(c => !c._shift && !c._deckOnly);   // 4.48-03: 본선 잔류 지시는 예정이라 총계 안(자료대로 317 — 홈 카드·마감텔리와 같은 수) · «🟡 본선 잔류 N» 칩은 그 안의 몇 대
    const sh = containers.filter(_isShiftRow);   // 4.16: 선사 리스트에 실려 온 시프팅도 시프팅 리스트에 든다
    const lg = containers.filter(c => c._deckOnly);
    return {
      total: base.length,
      done: base.filter(c => compMap[c.cn]).length,
      xray: mode === 'discharge' ? base.filter(c => xrayMap[c.cn]).length : 0,
      shift: sh.length,
      shiftDone: sh.filter(c => compMap[c.cn]).length,
      lug: lg.length,
      lugDone: lg.filter(c => compMap[c.cn]).length,
      keep: containers.filter(c => c._keep).length,   // 4.48
      keepConf: containers.filter(c => c._keepConf).length,   // 4.53
      mfn: mode === 'discharge' ? base.filter(c => c._mfn).length : 0,
      mfnExtra: mode === 'discharge' ? base.filter(c => c._extraOfList && !c._mfn).length : 0,   // 4.59-01   // 4.58: MFN — 총계 안(자료대로 센다 · 278 = 리스트 234 + MFN 44)
    };
  }, [containers, compMap, xrayMap, mode, _shCnL]);

  const handleExport = () => {
    exportSectionToCSV(voyageKey, mode, containers, compMap, xrayMap, xraySeals, voyageInfo); logOutput('검수 보고서', { voyageKey, mode }, 'CSV');   // 3.16: 완료자 표기 한 벌에 조 등록을 넘긴다(ListTab 이 이미 받는 props)
  };

  //  3.51-02: 자료 점검 상자에 넘길 목록에 배별 선사 별칭을 씌운다(사본으로 — 원본 맵은 대조에 쓰인다).
  //    ⚠ ListTab 은 `voyage` 를 통째로 안 받는다(1.98 교훈, 이 파일 2296행 주석) — 이미 받는 `vsl`·`voyageInfo` 를 쓴다.
  //    ⚠ 매퍼는 **EDI ∪ 리스트 합집합으로 한 번만** 만든다(재감사 지적). 목록마다 따로 만들면
  //      `opAliasNeeds`(CSC 가 있어야 DWS→DSL) 가 한쪽에만 걸려 두 표가 같은 선사를 다르게 적는다.
  //      다른 호출부(tallyReport:58 · mirCtx:29 · ChiefDashboard:2271 · 이 파일 885)도 전부 합집합 한 벌이다.
  const _vb = vbListsOf(ediMap, recMap, vsl || voyageInfo?.vsl);

  return (
    /* 2.18 — **PC 는 2단, 폰은 1단.** 검수사 «컴용은 여백이 많은곳이 많다» 에 대한 답이다.
       컨을 고르면 오른쪽 340px 칼럼에 상세가 **붙어 있는다** — 종전엔 모달이 떴다 닫혔다 해서
       다음 컨으로 넘어갈 때마다 목록을 다시 찾아야 했다. 폰에는 이 칼럼이 없다(바텀시트로 간다). */
    <div className={detailPanel ? 'lg:flex lg:gap-5 lg:items-start' : ''}>
    <div className="space-y-3 lg:flex-1 lg:min-w-0">
      {mode === 'discharge' && <KeySuspectLine voyage={voyageForKey} where="list" className="text-xs" />}{/* 5.64 */}
      <ValidationBox
        /* 3.51-02: 자료 점검 상자의 «선사별 누락·추가» 도 같은 선사를 본다 — 여기만 원본을 받아 SOC 로 섰다(감사 지적). */
        ediContainers={_vb.edi}
        records={_vb.rec}
        bookingFill={bookingFill}
        mode={mode}
        shiftingList={shiftingList}
        voyageKey={voyageKey}
        dischargeEdi={dischargeEdi}   // 2.94: 통과화물 판정용(VoyagePage 에서 내려온 prop)
        keepOnboard={keepOnboard}   // 4.48-02: 앱 예상 줄의 메일 근거(메일 시각 · 메일 한 줄 · 양하항)
        mfnCns={mfnCns}   // 4.59-04: MFN 은 «리스트에 없음» 이 아니다
        bundleRestCns={bundleRestCns}   // 5.49-04: 빈 FR 묶음 나머지는 «EDI 추가 필요» 가 아니다
        planLoad={planLoad}   // 5.23: 선적 예정 대 리스트
      />

      {/* ★ 1.84-01 (검수사 확정 2026-08-19): **검색창은 통합검색 하나로.**
          *"작업전 선박화면에서 앞사진을 빼고 두번째 통합검색으로 바꾸자는 이야기. 마이크 스피커 키보드 csv 네개가 우측에."*
          숫자·컨번호·베이 = 종전 라이브 필터 그대로(기능 불변). 문장은 Enter/음성으로 「작업 시작」 탭에 릴레이.
          폰 자판은 **숫자판이 기본**(작업용), ⌨ 를 누르면 문자 키보드(질문용) — 검수사 확정. */}
      <div className="bg-ink-850 border border-line rounded-card p-2 flex items-center gap-1.5" data-vsearch="1">
        <div className="relative flex-1">
          <SearchIcon className="ico absolute left-2.5 top-1/2 -translate-y-1/2 text-dim-200"/>
          <input
            key={kb}
            ref={searchRef}
            type="text"
            value={search}
            inputMode={kb}
            onChange={e => {
              const v = e.target.value.toUpperCase();
              setSearch(v);
              // ★ 2.57: 고치면 다시 답한다(화법 규칙 5) — 새 입력이 보낸 질문과 다르면 옛 답 카드를 내린다(SearchPanel:1382 와 같은 정신)
              setAsk(a => (a && v !== a.q ? null : a));
            }}
            onKeyDown={e => {
              if (e.key === 'Enter' && (search.trim().length >= 2 || mirThreadAlive({ voyageKey, inspector })) && isSentenceQuery(search.trim())) {   // 2.55-01: 판정 한 벌 · 3.68: 대화 중 «응»
                e.preventDefault(); const q = search.trim(); setSearch(''); if (summonMirIfCalled(q, parseNaturalQuery(q), 'voyage-type')) return; setAsk({ q, stack: [], at: Date.now() });   // 4.89: 글로 «미르야» 도 미르 시트로   // 1.85-05 · 3.68: at = 접수 표
              }
            }}
            placeholder={kb === 'numeric' ? '🎤 / 4777 / 베이 — ⌨로 질문' : '자유 질문 — Enter로 전송'}
            autoComplete="off"
            className="w-full h-12 sm:h-11 bg-ink-900 border border-line rounded-pill pl-9 pr-9 text-base mono font-black text-amber-200 text-center tracking-wider focus:outline-none focus:bg-ink-800 focus:border-amber-500"
          />
          {search && <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-dim-400"><X className="w-4 h-4"/></button>}
        </div>
        <button onClick={toggleListen} title="음성 입력"
          className={`w-11 h-11 sm:w-9 sm:h-9 rounded-pill flex items-center justify-center flex-none ${listening ? 'bg-red-500 text-white animate-pulse' : 'bg-amber-500 hover:bg-amber-400 text-ink-950'}`}>
          🎤
        </button>
        <button onClick={() => setAutoRead(v => !v)} title="조회 결과 자동 읽기"
          className={`w-11 h-11 sm:w-9 sm:h-9 rounded-pill flex items-center justify-center flex-none text-[15px] ${autoRead ? 'bg-ink-750 text-amber-300' : 'bg-ink-800 text-dim-400'}`}>
          {autoRead ? '🔊' : '🔇'}
        </button>
        <button onClick={() => { setKb(k => (k === 'numeric' ? 'text' : 'numeric')); setTimeout(() => searchRef.current?.focus(), 50); }}
          title={kb === 'numeric' ? '문자 키보드로 (질문 입력)' : '숫자판으로 (작업 조회)'}
          className={`w-11 h-11 sm:w-9 sm:h-9 rounded-pill flex items-center justify-center flex-none text-[15px] ${kb === 'text' ? 'bg-ink-750 text-amber-300' : 'bg-ink-800 text-dim-300'}`}>
          ⌨
        </button>
        <button
          onClick={handleExport}
          className="h-11 sm:h-9 bg-emerald-900/50 hover:bg-emerald-800 border border-emerald-700/40 text-emerald-200 px-2.5 rounded-pill text-xs font-bold flex items-center gap-1 flex-none"
          title="CSV 내보내기"
        >
          <Download className="ico-s"/>CSV
        </button>
      </div>

      <KeyUnknownBox voyage={voyageForKey} q={isSentenceQuery(search) ? '' : search} mode={mode} say={autoRead} />{/* 5.64: 어느 자료에도 없는 번호 */}
      {ask && <InlineAnswerCard ask={ask} setAsk={setAsk} containers={containers} xrayMap={xrayMap} mode={mode} onFallback={onAsk} onOpenPlan={onOpenPlan} vsl={vsl} pier={pier} briefCtx={{ ...(briefCtx || {}), bowStern, swapSaid }} />}   {/* 3.21: 선수·선미 유도 재료 */}

      <div className="flex gap-2 flex-wrap">
        {[
          { k: 'all', t: `전체 ${stats.total}${stats.mfn > 0 ? ' ' + mfnNote(stats.mfn, stats.total, stats.mfnExtra, mode === 'discharge' ? mgnCandN : 0) : ''}` },
          { k: 'undone', t: `미완 ${stats.total - stats.done}` },
          { k: 'done', t: `완료 ${stats.done}` },
          ...(mode === 'discharge' ? [{ k: 'xray', t: `🔍 X-RAY ${stats.xray}` }] : []),
          // 1.76-05: 시프팅 별도 칸 — 총계에 안 섞고 따로 센다(검수사 확정). 탭하면 시프팅만 본다.
          //  4.16: 시프팅 리스트 — 양하 화면은 «내림», 선적 화면은 «실음» 완료를 센다(검수사 «양하리스트와 분리 시프팅 리스트 별도 관리»).
          ...(stats.shift > 0 ? [{ k: 'shift', t: `◆ 시프팅 ${mode === 'discharge' ? '내림' : '실음'} ${stats.shiftDone}/${stats.shift}` }] : []),
          // 2.06-04: 덱 전용 수화물 = 미정 칸 — 총계(확정분)에 안 섞는다 (검수사 «LUG는 미정으로 노면 됩니다»)
          ...(stats.lug > 0 ? [{ k: 'lugg', t: `🧳 수화물(미정) ${stats.lugDone}/${stats.lug}` }] : []),
          //  4.48: 선사 지시 본선 잔류 — 평택에서 안 내림(총계 밖). 아래 평택 컨을 막으면 ◆ 시프팅 칩에도 예보로 든다.
          ...(stats.mfn > 0 ? [{ k: 'mfn', t: `⚠ MFN ${stats.mfn}` }] : []),   // 4.58: 화물은 있으나 양하 리스트에 없는 컨(총계 안 몇 대) — 누르면 MFN 만 본다
          ...(stats.keep > 0 ? [{ k: 'keep', t: `🟡 본선 잔류 예정 ${stats.keep}` }] : []),
          //  4.53: 선적 EDI 에 실려 확정된 본선 잔류 — 양하 대수에서 빠지고 ◆ 시프팅으로 센다(위 «◆ 시프팅» 칩 안의 몇 대).
          ...(stats.keepConf > 0 ? [{ k: 'keepconf', t: `🔵 본선 잔류 확정 ${stats.keepConf}` }] : []),
        ].map(({ k, t }) => (
          <button key={k} onClick={() => setFilter(f => (f === k ? null : k))}
            className={`chip-v2 ${filter === k ? 'is-on' : ''}`}>{t}</button>
        ))}
      </div>

      {/* ★ 2.57: 다 듣고 말한다(화법 규칙 1) — 문장을 치는 동안 전량 목록을 뿌리지 않는다. 숫자·컨번호 즉답과 칩·전송된 답(ask)은 그대로 */}
      {(filter || (search && !isSentenceQuery(search))) ? (
            <ContainerList
        list={filtered}
        compMap={compMap}
        xrayMap={xrayMap}
        xraySeals={xraySeals}
        recs={recMap}   /* 4.23-01 2차: 줄이 «선적확인 한 번에 저장될 자리»(맞교환·지정 자리)를 말한다 */
        mode={mode}
        voyageKey={voyageKey}
        inspector={inspector}
        onOpenContainer={onOpenContainer}
        dupSeals={dupSeals}
        voyageInfo={voyageInfo}
      />
      ) : (
        <div className="text-center text-sm2 sm:text-xs2 text-dim-300 py-8 bg-ink-900/40 border border-line rounded-card">
          위 칩을 누르거나 검색하면 그 컨테이너만 보입니다
        </div>
      )}

      {/* ★ 4.83: 선적 화면 «＋ 시프팅 추가» — 양하하고 바로 같은 배에 실은 컨을 쉬프팅(재적부) 목록에 넣는다(수석·검수사). 양하 모드 컨 상세의 표기와 같은 저장. */}
      <ShiftAddBox voyageKey={voyageKey} inspector={inspector} mode={mode} dischargeEdi={dischargeEdi} loadingEdi={loadingEdi} cands={shiftCands} />

      {/* V8.98-05: 쉬프팅(재적부) 목록 — 통과화물이라 검수 완료 대상은 아니지만 크레인 작업 확인용 */}
      {(shiftingList.length > 0 || (shiftInfo?.restowExtra || []).length > 0 || shiftInfo?.loadEdiPending || (shiftInfo && (shiftInfo.berthShift != null || (shiftInfo.meta && (shiftInfo.meta.excludedCnt > 0 || (shiftInfo.meta.customsFixed || []).length > 0))))) && (
        <div className="mt-3 bg-ink-900 border border-blue-800/50 rounded-pill overflow-hidden">
          <button type="button" onClick={() => setShiftOpen(!shiftOpen)}
            className="w-full text-left px-3 py-2 bg-blue-950/60 hover:bg-blue-900/60 text-blue-200 text-xs2 font-black flex items-center gap-1.5 flex-wrap">
            <span className="text-blue-400">◆</span> 쉬프팅(재적부) {_shConfN}
            {/*  ★ 4.48-02 — 선사 지시 본선 잔류 예보(노란 ◆)는 따로 — 카고플랜 머리 «쉬프팅 62 예보◆2» 와 같은 말. 배정표와는 확정만 맞댄다. */}
            {_shKeepN > 0 && (
              <span className="text-yellow-300" data-shift-keep-head={_shKeepN}>· 예보◆{_shKeepN}(선사 메일 수정 — 본선 잔류)</span>
            )}
            {/*  ★ 4.53 — 선적 EDI 에 실려 확정된 선사 지시 본선 잔류(파란 ◆ — 위 쉬프팅 수에 든다). 서류·배정표와는 이 수를 뺀 몫으로 맞댄다. */}
            {_shConfKeepN > 0 && (
              <span className="text-blue-300" data-shift-keepconf-head={_shConfKeepN}>· 🔵 본선 잔류 확정 {_shConfKeepN}(선적 EDI에 실림)</span>
            )}
            {/*  ★ 4.16 — 시프팅 리스트 머리: 내림(양하 완료) · 실음(선적 완료). 양하·선적 대수에는 안 섞는다(§7.8-①). */}
            {shiftInfo?.split && shiftInfo.split.n > 0 && (
              <span className="text-blue-200" data-shift-split={`${shiftInfo.split.out}/${shiftInfo.split.in}/${shiftInfo.split.n}`}>· 내림 {shiftInfo.split.out}/{shiftInfo.split.n} · 실음 {shiftInfo.split.in}/{shiftInfo.split.n}</span>
            )}
            {/*  ★ 4.13 — 상태 딱지. 배정표 이적이 나오면(터미널 작업 시작) 미확정 → 확정 으로 저절로 바뀐다. */}
            {/*  ★ 5.23-05: 확정이면 딱지 없이 대수만, 예정(미확정·예측)이면 «예정», 어긋나면 «불일치» — utils.shiftWordOf 한 벌(검수사 2026-11-25 08:00 «예정일때만 예정 표기»). */}
            {shiftWordOf(shiftInfo?.evid?.label) && (
              <span data-shift-status={shiftWordOf(shiftInfo.evid.label)}
                className={`px-1.5 py-0.5 rounded-btn text-2xs font-black ${shiftWordOf(shiftInfo.evid.label) === '불일치' ? 'bg-rose-900/60 text-rose-200' : 'bg-amber-900/60 text-amber-200'}`}>
                {shiftWordOf(shiftInfo.evid.label)}
              </span>
            )}
            {/*  ★ 3.65 — 실제로 다시 실린 대수(검수사 «컨별 선적완료시 마다 추가»). 하나라도 실렸을 때만. */}
            {shiftingList.some((x) => x.act) && (
              <span className="text-emerald-300">· 실제 {shiftingList.filter((x) => x.act).length}/{shiftingList.length}</span>
            )}
            {/*  ★ 3.44 (검수사 2026-09-12 «둘 다 보이기») — 선사 서류가 정본이면 그것을 밝히고,
                 앱 추정과 다르면 차이도 같이 적는다. 어느 쪽이 틀렸는지 화면에서 바로 보이게. */}
            {shiftInfo?.meta?.source === 'carrier' && (
              <span className="text-emerald-300">
                · 선사 서류 정본
                {shiftInfo.meta.estN != null && shiftInfo.meta.estN !== _shPureN
                  ? ` · 앱 추정 ${shiftInfo.meta.estN} — 차이 ${Math.abs(_shPureN - shiftInfo.meta.estN)}` : ' · 앱 추정과 같음'}{/* 4.48-02: 서류·추정은 확정 시프팅끼리 · 4.53: 선적 EDI 확정 본선 잔류는 서류 몫이 아니라 뺀다 */}
              </span>
            )}
            {/*  ★ 3.44-01 — **배정표가 서류와 다르면 그것을 말한다.** 검수사 2026-09-12 «배정이 바뀌었는데 앱은 그대로».
                 배정목록 이적이 28 → 38 모브(14 → 19대)로 바뀌었는데 서류를 정본으로 쓰며 조용히 덮었다.
                 규범 «배정표가 확정이면 배정표가 정본» — 덮지 말고 둘 다 보이고, 큰 쪽을 먼저 의심하게 한다. */}
            {shiftInfo?.meta?.berthN != null && shiftInfo.meta.berthN !== _shPureN && !(shiftInfo?.truthChk && (shiftInfo.truthChk.keepMatch || shiftInfo.truthChk.confKeepIncl)) && (
              <span className="text-amber-300 font-bold">
                {` · ⚠ 배정표 ${shiftInfo.meta.berthN}대 — 차이 ${Math.abs(shiftInfo.meta.berthN - _shPureN)}`}{/* 4.48-02: 배정표와는 확정만 · 4.48-03: 예보 포함 같음이면 이 줄 대신 아래 */}
              </span>
            )}
            {/*  ⚠ 감사 지적(3.44) — 서류에 못 읽은 행이 있으면 조용히 모자란 대수가 정본이 된다. 화면이 밝힌다. */}
            {shiftInfo?.meta?.source === 'carrier' && (shiftInfo.meta.dropped > 0 || (shiftInfo.meta.docTotal != null && shiftInfo.meta.docTotal !== shiftInfo.meta.read)) && (
              <span className="text-amber-300">
                {` · ⚠ 서류 ${shiftInfo.meta.docTotal != null ? shiftInfo.meta.docTotal : '?'}대 중 ${shiftInfo.meta.read}대만 읽음`}
              </span>
            )}
            {/* 2.79 (검수사 확정 2026-08-28): 삼자 일치는 «불일치»가 아니라 **결론이 난 것**이다.
                *«선사 세관 항만(배정) 그러므르 시프팅은 없습니다»* — ⛔ 를 띄우면 안 된다. */}
            {/* ⛔ 2.82-03: «시프팅 없음»은 **실제로 0일 때만** 쓴다. 목록에 95대를 띄워 놓고
                그 옆에 «없음»을 적으면 검수사가 무엇을 믿어야 할지 모른다(2026-08-29 실물 보고). */}
            {!(shiftInfo?.restowExtra || []).length && shiftingList.length === 0 && shiftInfo?.truthChk?.srcAgree ? (
              <span className="text-emerald-300">
                · 선사·세관·배정 {shiftInfo.truthChk.srcs?.plan}대 <b>일치</b> ✓ 시프팅 없음
              </span>
            ) : shiftInfo?.berthShift != null && (
              <span className={shiftInfo?.truthChk?.pending ? 'text-dim-300'
                : (shiftInfo?.truthChk && !shiftInfo.truthChk.ok ? 'text-rose-300' : 'text-amber-300')}>
                {shiftInfo?.evid?.whyUnknown
                  ? <>· 시프팅 예상 {Number(shiftInfo.berthShift) % 2 === 0 ? `${Number(shiftInfo.berthShift) / 2}대 ` : ''}(터미널 배정 {shiftInfo.berthShift}모브)</>   /* 4.60: 작업 전 — 컨은 아직 모르고 대수만 안다. 판정은 shiftEvidenceCore 한 벌(whyUnknown) */
                  : <>· 배정표 이적 {shiftInfo.berthShift}모브</>}
                {shiftInfo?.truthChk?.pending ? (shiftInfo?.evid?.whyUnknown ? '' : ' (작업 전 — 대조 보류)')
                  : shiftInfo?.truthChk ? `(${shiftInfo.truthChk.truth}대)${shiftInfo.truthChk.confKeepIncl ? ` = ${_shPureN} + 본선 잔류 확정 ${_shConfKeepN} ✓ 일치` : shiftInfo.truthChk.keepMatch ? ` = 확정 ${_shPureN} + 예보◆${shiftInfo.truthChk.keepN} — 터미널은 선사 메일 반영 · 선사 시프팅 목록 수정본 대기` : shiftInfo.truthChk.ok ? ` ✓ 일치${shiftInfo.truthChk.confKeepN > 0 ? ` — 본선 잔류 확정 ${shiftInfo.truthChk.confKeepN}대는 터미널 반영 전` : ''}` : ' ⛔ 불일치'}` : '(정본)'}
              </span>
            )}
            <span className="ml-auto text-2xs font-normal text-dim-400">평택 작업에 걸려 옮기는 화물 — 1대 = 크레인 2모브</span>
            {(shiftingList.length > 0 || (shiftInfo?.restowExtra || []).length > 0) && (
              <span className="text-2xs font-bold text-blue-300">{shiftOpen ? '▲ 접기' : `▼ 목록 보기 (${shiftingList.length || (shiftInfo?.restowExtra || []).length}대)`}</span>
            )}
          </button>
          {/*  ★ 4.13 — 근거 한 줄(검수사 2026-10-09 «시프팅건은 근거를 앱에 제시 하여야 한다는것입니다. 메일이 존재한다는것.»).
               선사 서류면 메일 받은 시각·파일명·대수, 양하/선적 EDI 자리 일치, 배정표 이적. 화면에 근거를 늘어놓지 않는다(2.76) — 한 줄이다. */}
          {shiftInfo?.evid?.line && (
            <div data-shift-evid={shiftInfo.evid.label} className="px-3 py-1.5 text-xxs text-dim-100 bg-ink-950/60 border-b border-line">
              {shiftWordOf(shiftInfo.evid.label) && (<><b className={shiftWordOf(shiftInfo.evid.label) === '불일치' ? 'text-rose-300' : 'text-amber-300'}>{shiftWordOf(shiftInfo.evid.label)}</b>{' · '}</>)}
              {shiftInfo.evid.line}
              {/*  예정일 때만 왜 예정인지 한 줄(확정이면 아무 말도 붙이지 않는다 — 5.23-05). */}
              {shiftInfo.evid.label === '예정' && (<span className="text-dim-300"> — 양하·선적 플랜을 비교한 뒤 정해집니다.</span>)}
              {(shiftInfo.evid.label === '미확정' || shiftInfo.evid.label === '예측') && (
                <span className="text-dim-300">{shiftInfo.evid.keepMatch ? ' — 선사 시프팅 목록 수정본(또는 EDI 수정본)이 오면 저절로 확정으로 바뀝니다.' : ' — 터미널이 작업을 시작해 배정표 이적이 나오면 저절로 확정(또는 불일치)으로 바뀝니다.'}</span>
              )}
            </div>
          )}
          {/* TallyOne 1.76: 정답표 불일치 — 어느 한쪽이 틀렸다는 것을 화면이 말한다. */}
          {shiftInfo?.truthChk?.pending && !shiftInfo?.evid?.line && (
            <div className="px-3 py-1.5 text-xxs text-dim-200 bg-ink-950/60 border-b border-line">
              ⏳ 배정표 이적 대조 <b>보류</b> — 아직 작업 시작 전({shiftInfo.truthChk.terminalStatus})입니다.
              <span className="text-dim-300"> 이적 칸이 채워지기 전의 0은 «이적 없음»이 아니라 «아직 안 나온 것»이라 판정하지 않습니다.</span>
            </div>
          )}
          {/* ★ 2.08-15 (검수사 지시 2026-08-23 — *"그래도 의심은 지우지 말고 커버영역 알림을 띄워주세요."*)
              배정목록 이적이 확정 0이라 예측을 대수에서 뺐다. 그러나 **어느 커버 어느 자리를 의심했는지는 남긴다.** */}
          {shiftInfo?.meta?.truthZero > 0 && (
            <div className="px-3 py-1.5 text-xxs text-amber-100 bg-amber-950/40 border-b border-amber-800/50 space-y-0.5">
              {/* ⚠ 2.79-02 (검수사 2026-08-28): **삼자가 일치하면 이 칸 자체가 안 뜬다.**
                  *«MCSC에 기록한 시프팅 안내는 불필요 합니다. 혼란을 줍니다.»*
                  아래 문구는 삼자 대조가 안 되는 배(배정표 이적만 0인 경우)에만 남는다. */}
              <div>🔍 <b>커버 영역 확인 {shiftInfo.meta.truthZero}대</b> — 앱은 커버 위로 봤는데 <b>배정목록 이적은 확정 0모브</b>입니다. 작업 대수에서는 뺐습니다.</div>
              {(shiftInfo.meta.suspects || []).slice(0, 6).map(sp => (
                <div key={sp.cn} className="mono text-2xs text-amber-300">
                  · <CnText className="text-dim-100" cn={sp.cn}/> <b>{sp.pos || `${parseInt(sp.bay, 10)}-${sp.row}-${sp.tier}`}</b>
                  {sp.pod ? ` POD ${sp.pod}` : ''}{sp.why ? ` — ${sp.why}` : ''}
                </div>
              ))}
              {(shiftInfo.meta.suspects || []).length > 6 && <div className="text-2xs text-amber-400">… 외 {shiftInfo.meta.suspects.length - 6}대</div>}
              <div className="text-2xs text-amber-200/80">
                커버가 이 자리를 무는지 현장에서 봐 주십시오. 물면 그대로 시프팅이고, 안 물면
                <b> 베이매트릭스에 그 베이 커버 경계</b>를 저장해 주십시오 — 다음 항차부터 예측도 0이 됩니다.
              </div>
            </div>
          )}
          {/* ★ 2.21 (검수사 확정 2026-08-23) — **환적분을 시프팅에서 뺐다.** 뺀 이유를 남긴다.
              검수사: *«조회 해보니 인천짐으로 되어 있지만 이선박은 인천엔 가지 않습니다. 그리고
              세관리스트에는 평택짐으로 양하목록에 포함되어 있습니다. 제생각엔 평택에서 양하후에
              다른선박으로 환적할것 같습니다. 고로 시프팅은 없는듯 합니다.»* */}
          {/* ★ 2.76 (검수사 확정 2026-08-28) — **기본이 리스트다.** 양하 리스트에 실려 있으면 평택 양하로 본다.
              ⛔ 화면에 근거를 늘어놓지 않는다 — 검수사 확정: *«화면에 넣으면 안됩니다.»*
                 자료가 어떻게 어긋났는지(EDI 는 시프팅·배정표는 279·세관이 결론)는 **판단 근거이지 화면에 쓸 말이 아니다.**
                 검수사가 화면에서 알아야 하는 것은 «몇 대가 왜 빠졌나» 뿐이다. */}
          {/* ★ 2.76 (검수사 확정 2026-08-28) — **기본이 리스트다. 그리고 숫자 하나로 확인한다.**
              *«기본이 리스트입니다. 리스트 목록에 앱이 말한 쉬프팅 대상 컨테이너랑 매칭이 된다면
                시프팅 보다는 평택 양하가 맞다고 판단해야 할것입니다.»*
              *«양하갯수가 평택항에서 확정이 되었습니다. 지금 리스트와 평택항 양하 대상을 맞추시면
                됩니다. 그러면 바로 확인 가능 합니다.»* · *«47개만 비교하면 됩니다.»*
              ⇒ **배정표 확정 양하 − EDI 평택분 = 모자란 수**. 그 수와 리스트에서 되찾은 수가 같으면 확정이다.
                 MCSC 633N 실측: 279 − 232 = 47, 리스트에서 되찾은 것도 47 → 맞아떨어진다.
              ⛔ 화면에 근거를 늘어놓지 않는다 — *«화면에 넣으면 안됩니다»* · *«그러면 앱의 판단력을
                 믿지 않게 됩니다»*. 판단을 먼저 말하고 숫자 한 줄로 보인다. */}
          {(shiftInfo?.meta?.customsFixed || []).length > 0 && (() => {
            const cf = shiftInfo.meta.customsFixed;
            const lm = shiftInfo.meta.listMeta || {};
            const feTxt = Object.entries(lm.fe || {}).map(([k, v]) => `${k === 'E' ? '엠티' : k === 'F' ? '풀' : k} ${v}`).join(' · ');
            const cc = shiftInfo.meta.count || {};   // 2.76: 대조는 utils 한 벌(ptkCountCheck)이 한다
            const planDis = cc.plan || 0, ediPtk = cc.ediN || 0, gap = cc.gap || 0;
            const sure = !!cc.known && gap === cf.length;
            return (
              <div className={`px-3 py-1.5 text-xxs space-y-0.5 border-b ${sure ? 'text-emerald-100 bg-emerald-950/40 border-emerald-800/50' : 'text-cyan-100 bg-cyan-950/40 border-cyan-800/50'}`}>
                {sure ? (
                  <div>✅ <b>평택 양하 {cf.length}대</b>{feTxt ? ` (${feTxt})` : ''} — 시프팅에서 뺐습니다.</div>
                ) : (
                  <div>❓ <b>평택 양하로 보입니다 — {cf.length}대</b>{feTxt ? ` (${feTxt})` : ''} · 양하리스트 기준으로 시프팅에서 뺐습니다.</div>
                )}
                {planDis > 0 && ediPtk > 0 && (
                  <div className="text-2xs opacity-90">
                    배정표 {planDis} · EDI {ediPtk} — 모자란 {gap}대
                    {sure ? '가 리스트에 그대로 있습니다.' : `인데 리스트에서 ${cf.length}대를 찾았습니다 — ${Math.abs(gap - cf.length)}대가 안 맞습니다.`}
                  </div>
                )}
                {cf.slice(0, 6).map(x => (
                  <div key={x.cn} className="mono text-2xs opacity-80">
                    · <CnText className="text-dim-100" cn={x.cn}/> <b>{x.pos}</b> {isoShown(x.iso)} — EDI {x.ediPod} · 리스트 {x.recPod}
                  </div>
                ))}
                {cf.length > 6 && <div className="text-2xs">… 외 {cf.length - 6}대</div>}
              </div>
            );
          })()}
          {/* ★ 5.29-02 — 선사 시프팅 서류에 있으나 양하 리스트에 양하로 등록된 컨 = 양하분(재선적은 선적 확정 뒤). 검수사 2026-11-28 «양하리스트에 양하로 등록되어 있다면 양하분입니다. 추후 재선적 하더라도». */}
          {(shiftInfo?.meta?.reloadDis || []).length > 0 && (() => {
            const rd = shiftInfo.meta.reloadDis;
            return (
              <div className="px-3 py-1.5 text-xxs space-y-0.5 border-b text-amber-100 bg-amber-950/40 border-amber-800/50" data-shift-reload={rd.length}>
                <div>⚠ <b>선사 메일 불일치 {rd.length}대</b> — 선사 시프팅 목록은 시프팅인데 양하 리스트에는 양하로 등록돼 있습니다. 양하분으로 셉니다(재선적은 선적 확정 뒤).</div>
                {rd.slice(0, 6).map(x => (
                  <div key={x.cn} className="mono text-2xs opacity-80">
                    · <CnText className="text-dim-100" cn={x.cn}/> <b>{fmtShiftPos(x.from)}</b> → {fmtShiftPos(x.to)} (서류) {isoShown(x.iso)}
                  </div>
                ))}
                {rd.length > 6 && <div className="text-2xs">… 외 {rd.length - 6}대</div>}
              </div>
            );
          })()}
          {shiftInfo?.truthChk && !shiftInfo.truthChk.pending && !shiftInfo.truthChk.ok && (
            <div className="px-3 py-1.5 text-xxs text-rose-200 bg-rose-950/40 border-b border-rose-800/40">
              ⛔ <b>배정표 이적 {shiftInfo.truthChk.truth}대</b>({shiftInfo.truthChk.moves}모브)인데 앱은 <b>{shiftInfo.truthChk.pred}대</b>를 냈습니다 — 어느 한쪽이 틀립니다.
              {shiftInfo.hatchSolve && (
                shiftInfo.hatchSolve.best ? (
                  <div className="mt-1 text-emerald-200">
                    ↳ 해치커버를 <b className="mono">{shiftInfo.hatchSolve.best.map(p => p.map(r => String(r).padStart(2, '0')).join('·')).join(' | ')}</b>
                    {' '}({shiftInfo.hatchSolve.best.length}장)로 보면 정답과 맞습니다.
                    <span className="text-emerald-300/70"> 베이매트릭스에서 이 값으로 저장하면 이 배는 다음 항차부터 맞습니다.</span>
                  </div>
                ) : shiftInfo.hatchSolve.solutions?.length ? (
                  <div className="mt-1 text-dim-200">
                    ↳ 커버 분할 후보 {shiftInfo.hatchSolve.tried}가지 중 {shiftInfo.hatchSolve.solutions.length}가지가 정답과 맞습니다 — <b>아직 하나로 좁혀지지 않았습니다.</b>
                  </div>
                ) : (
                  <div className="mt-1 text-dim-200">
                    ↳ 커버 분할 {shiftInfo.hatchSolve.tried}가지를 전부 돌려도 정답이 안 나옵니다 — <b>커버 문제가 아닙니다.</b>
                    <span className="text-dim-300"> 항로 등록({shiftInfo.lane || '미상'})과 양하 EDI 정본 여부를 보십시오.</span>
                  </div>
                )
              )}
            </div>
          )}
          {/* TallyOne 1.69-10: 선적 EDI 미도착 — 조용히 0 으로 두지 않는다(검수사 확정 2026-08-15, SWBT 2614S). */}
          {shiftInfo?.loadEdiPending && (
            <div className="px-3 py-1.5 text-xxs text-amber-200 bg-amber-950/40 border-b border-amber-800/40">
              ⏳ 선적 EDI 미도착 — 지금 올라온 선적 자료는 <b>평택 도착 적부도</b>(평택에서 싣는 화물이 아직 0)입니다.
              <span className="text-amber-300/80"> 시프팅은 선적 EDI가 와야 확정됩니다.</span>
            </div>
          )}
          {(shiftInfo?.meta?.origin || shiftInfo?.meta?.nextPort) && (
            <div className="px-3 py-1 text-2xs text-dim-300 bg-ink-950/60 border-b border-line">
              {shiftInfo.lane ? `항로 ${shiftInfo.lane} · ` : ''}{shiftInfo.meta.origin || '출항지 미상'} 출항본 기준
              {shiftInfo.meta.rot === 'direct' ? ' — 다음 기항 평택(EDI): 도착 전 하선 없음'
                : shiftInfo.meta.exReverted ? ' — 항로 사전 제외를 배정표가 되돌렸습니다(아래)'
                : shiftInfo.meta.excluded ? ` — 평택 전 기항(${shiftInfo.meta.excluded.join('·')}) 양하 ${shiftInfo.meta.excludedCnt}대 제외${shiftInfo.meta.rot === 'edi' ? ' (다음 기항 EDI 실측)' : ' (항로 사전)'}`
                : ' — 로테이션 미확인: 평택 전 기항 양하분이 섞여 있을 수 있음'}
            </div>
          )}
          {/* ★ 3.53-02 — **불일치만 말하지 않는다. 왜 그런지 짚는다.**
              검수사 실물(KSKM 2617N): 사전이 인천분 299대를 뺐고 예측 0, 배정표는 이적 1대.
              제외를 풀면 1대가 나와 배정표와 맞는다 ⇒ 이 항차에서 인천은 평택 «다음» 이었다. */}
          {shiftInfo?.meta?.exReverted && (
            <div className="px-3 py-1.5 text-xxs text-amber-100 bg-amber-950/40 border-b border-amber-800/50 space-y-0.5">
              <div>↩ <b>항로 사전 제외를 되돌렸습니다</b> — 사전은 {shiftInfo.meta.exReverted.ports.join('·')} 을(를) 평택 앞이라 해서
                양하 <b>{shiftInfo.meta.exReverted.n}대</b>를 뺐고, 그러면 예측이 {shiftInfo.meta.exReverted.nEx}대입니다.
                그런데 <b>배정표 이적은 {shiftInfo.meta.exReverted.truth}대</b>이고 제외를 풀면 {shiftInfo.meta.exReverted.nAll}대로 <b>맞습니다</b>.</div>
              <div className="text-2xs text-amber-200/80">
                ⇒ 이 항차에서 {shiftInfo.meta.exReverted.ports.join('·')} 은(는) 평택 <b>다음</b> 기항입니다. 그 화물은 지금 배에 실려 있습니다.
                배정표가 정본이라 그쪽을 따랐습니다 — 사전은 고치지 않습니다(항차마다 달라집니다).
              </div>
              {/*  ★ 감사 지적(3.53-02) — 부분 되살림이면 **계속 빼는 쪽도 밝힌다.** EDI 가 직접 말한
                   다음 기항은 되살리지 않는데, 그 사실이 어디에도 안 나오면 대수가 안 맞아 보인다. */}
              {shiftInfo.meta.excludedCnt > 0 && shiftInfo.meta.excluded && shiftInfo.meta.excluded.length > 0 && (
                <div className="text-2xs text-amber-200/80">
                  ↘ 다만 {shiftInfo.meta.excluded.join('·')} 양하 <b>{shiftInfo.meta.excludedCnt}대</b>는 계속 뺍니다 —
                  사전이 아니라 이 배 EDI 가 «다음 기항»으로 직접 적은 항이라 그 말을 따릅니다.
                </div>
              )}
            </div>
          )}
          {shiftOpen && (
          <div className="divide-y divide-line" data-shift-list="1">
            {/*  ★ 3.65 — 검수사 2026-09-28 «시프팅 리스트에서 양하/선적/실제위치(컨별 선적완료시 마다 추가)되게 해주세요».
                 양하 = 내린 자리 · 선적 = 선사 계획 자리(RESTOW LIST — 없으면 예측) · 실제 = 실은 자리와 시각(카토스 또는 검수원).
                 실제는 컨이 실릴 때마다 채워진다(수집기 2.37 이 5분에 한 번 카토스 «컨테이너 조회»를 읽는다). */}
            <div className="px-3 py-1 grid grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))] gap-1 text-2xs text-dim-400">
              <span>컨테이너{shiftInfo?.evid?.kind === 'carrier' && <span className="text-dim-500"> (✓ EDI와 같은 자리)</span>}</span><span>양하</span><span>선적</span><span>실제</span>
            </div>
            {shiftingList.map(sc => (
              <div key={sc.cn} data-shift-cn={sc.cn} className="px-3 py-1.5 grid grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))] gap-1 items-start text-xs2">
                <span className="min-w-0">
                  <span className="mono font-bold text-dim-100 block truncate"><CnText className="text-dim-100" cn={sc.cn}/></span>
                  <span className="text-2xs text-dim-400">{[isoShown(sc.iso), sc.pod].filter(Boolean).join(' · ')}</span>
                </span>
                <span className="min-w-0">
                  <span className="mono text-blue-300" data-col="from">{fmtShiftPos(sc.from)}</span>
                  {shiftInfo?.evid?.per?.[sc.cn]?.arv === true && <span className="text-emerald-300" data-mark="arv"> ✓</span>}
                  {shiftInfo?.evid?.per?.[sc.cn]?.arv === false && <span className="block text-2xs text-amber-300" data-mark="arv">⚠ 양하 EDI {fmtShiftPos(shiftInfo.evid.per[sc.cn].arvPos)}</span>}
                </span>
                {/* 3.44: 제자리 재적재(도착 자리 = 선적 자리)는 «제자리» 라고 적는다 — 자리는 안 바뀌지만 크레인은 두 번 든다. */}
                <span className="min-w-0">
                  <span className="mono text-blue-300" data-col="to">{sc.same ? '제자리' : sc.to ? fmtShiftPos(sc.to) : <span className="text-dim-400">(예측)</span>}</span>
                  {shiftInfo?.evid?.per?.[sc.cn]?.dep === true && <span className="text-emerald-300" data-mark="dep"> ✓</span>}
                  {shiftInfo?.evid?.per?.[sc.cn]?.dep === false && <span className="block text-2xs text-amber-300" data-mark="dep">⚠ 선적 EDI {fmtShiftPos(shiftInfo.evid.per[sc.cn].depPos)}</span>}
                </span>
                <span className="mono" data-col="act">
                  {sc.act ? (
                    <>
                      <span className={sc.actDiff ? 'text-amber-300 font-bold' : 'text-emerald-300 font-bold'}>{fmtShiftPos(sc.act)}</span>
                      <span className="block text-2xs text-dim-400">
                        {fmtShiftTime(sc.actAt)}
                        {sc.actSrc === 'app' ? ' 검수원' : ' 터미널'}
                      </span>
                      {sc.actDiff && <span className="block text-2xs text-amber-300 whitespace-nowrap">⚠ 터미널 {fmtShiftPos(sc.actCatos)}</span>}
                    </>
                  ) : <span className="text-dim-500">—</span>}
                </span>
              </div>
            ))}
            {/*  3.65 — 카토스는 시프팅이라고 하는데 목록에 없는 컨. 목록(선사 서류·앱 추정)을 바꾸지 않고 따로 보인다. */}
            {(shiftInfo?.restowExtra || []).length > 0 && (
              <div className="px-3 py-1.5 text-2xs text-amber-200 bg-amber-950/30" data-shift-extra="1">
                <div className="font-bold">⚠ 터미널 시프팅 실적에만 있는 컨 {shiftInfo.restowExtra.length}대 — 목록에 없습니다</div>
                {shiftInfo.restowExtra.map((x) => (
                  <div key={x.cn} className="mono">
                    <CnText className="text-dim-100" cn={x.cn}/> · 양하 {fmtShiftPos(x.from) || '?'} → 실제 {fmtShiftPos(x.to)}
                    {x.at ? ` ${fmtShiftTime(x.at)}` : ''}
                  </div>
                ))}
              </div>
            )}
          </div>
          )}
        </div>
      )}
    </div>
    {detailPanel && (
      <div className="hidden lg:block lg:w-[340px] lg:shrink-0 lg:sticky lg:top-4">{detailPanel}</div>
    )}
    </div>
  );
}

// 옛 BayTab 제거 (BayPlan 컴포넌트로 대체됨)

// === LOLO 탭 (V8.06) ===
// RIZHAO ORIENT 등 RORO/LOLO 혼용선 전용. 베이 그림 없이 리스트로 검수.
//   기존 ContainerList·ContainerDetailModal·firebase 함수를 그대로 재사용.
//   "조회·실체크한 것만 누적" — 검수사가 실제 처리(완료)한 컨만 누적분으로 모음.
// 1.87 (검수사 확정): 엠티실 범위 카드 — ATPR(WEIHAI 부착) 선적에서 «이번 항차 엠티실은 몇 번 실부터
//   ~ 몇 번 실까지입니까?» 를 묻고 구간(복수)을 저장한다. 입력되면 부착 현황·잔여 실 정리를 보여준다.
function EsealRangeCard({ voyageKey, info, inspector, voyInfo }) {
  const has = info.ranges.length > 0;
  const [edit, setEdit] = useState(false);
  const [rows, setRows] = useState(() => (has ? info.ranges.map(r => ({ ...r })) : [{ from: '', to: '' }]));
  const [showList, setShowList] = useState(false);
  const [showPhoto, setShowPhoto] = useState(false);   // 3.60: 엠티실 기록지 사진
  const [saving, setSaving] = useState(false);
  const save = async () => {
    const list = rows.map(r => ({ from: String(r.from).trim(), to: String(r.to).trim() }))
      .filter(r => /^\d{4,8}$/.test(r.from) && /^\d{4,8}$/.test(r.to) && parseInt(r.to, 10) >= parseInt(r.from, 10));
    if (!list.length) { alert('구간을 확인하세요 — 예: 521001 ~ 522000'); return; }
    //  3.60-19 (다수결 V7): 앞 0 이 있는 실(실측 ATPR 2643W 036601~036700)은 앞 0 까지 그대로 쳐야 기록 실과 맞는다 — from/to 자릿수가 다르면 앞 0 을 빠뜨린 것.
    const _mis = list.find(r => r.from.length !== r.to.length);
    if (_mis) { alert(`구간 ${_mis.from} ~ ${_mis.to} — 시작과 끝의 자릿수가 다릅니다. 실번호를 앞 0 까지 그대로 치세요(예: 036601 ~ 036700).`); return; }
    setSaving(true);
    try {
      //  3.60-06: fbSetSimple 은 실패를 false 로 돌려준다 — 종전엔 그 값을 안 봐 실패해도 «저장됨»으로 닫혔다.
      if (!(await fbSetSimple(`voyages/${voyageKey}/loading/esealRanges`, { list, by: inspector || '', at: Date.now() }))) throw new Error('저장이 안 됐어요 — 신호를 확인하고 다시 눌러 주세요');
      logWork('엠티실 구간 입력', { voyageKey, mode: 'loading' });
      setEdit(false);
    } catch (e) { alert('저장 실패: ' + (e?.message || e)); }
    setSaving(false);
  };
  const bays = Object.keys(info.byBay).filter(k => k !== '?').map(Number).sort((a, b) => a - b);
  const dist = bays.map(b => {
    const v = info.byBay[b];
    const p = [v.s20 ? `20×${v.s20}` : null, v.s40 ? `40×${v.s40}` : null].filter(Boolean).join(' ');
    return `${b}(${p})`;
  }).join(' · ');
  return (
    <div className="bg-teal-950/40 border border-teal-700/50 rounded-pill p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div className="text-xs2 font-bold text-teal-200">🔖 엠티실 부착 — 대상 {info.targets.length}대</div>
        {has && !edit && !isExecOnly(activeChoiceName()) && (   /* 5.54 임원진은 구간을 고치지 않는다 */
          <button onClick={() => { setRows(info.ranges.map(r => ({ ...r }))); setEdit(true); }}
            className="text-2xs text-teal-400 underline">수정</button>
        )}
      </div>
      <div className="text-xxs text-teal-300/90">베이별: {dist || '위치 미상'}</div>
      {(!has || edit) ? (
        <div className="space-y-1.5">
          <div className="text-xs2 text-teal-100 font-bold">이번 항차 엠티실은 몇 번 실부터 ~ 몇 번 실까지입니까?</div>
          <div className="text-2xs text-teal-400/80">실은 6자리 — 100개가 넘어 앞 세 자리가 바뀌면 [+ 구간 추가]로 나눠 넣으세요.</div>
          {rows.map((r, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <input value={r.from} inputMode="numeric" placeholder="036601"
                onChange={e => setRows(a => a.map((x, j) => (j === i ? { ...x, from: e.target.value.replace(/\D/g, '') } : x)))}
                className="flex-1 bg-ink-800 border border-line rounded px-2 py-1.5 text-sm mono text-center text-teal-100"/>
              <span className="text-teal-400">~</span>
              <input value={r.to} inputMode="numeric" placeholder="036700"
                onChange={e => setRows(a => a.map((x, j) => (j === i ? { ...x, to: e.target.value.replace(/\D/g, '') } : x)))}
                className="flex-1 bg-ink-800 border border-line rounded px-2 py-1.5 text-sm mono text-center text-teal-100"/>
              {rows.length > 1 && (
                <button onClick={() => setRows(a => a.filter((_, j) => j !== i))} className="text-red-400 text-xs px-1">✕</button>
              )}
            </div>
          ))}
          <div className="flex gap-2">
            <button onClick={() => setRows(a => [...a, { from: '', to: '' }])}
              className="flex-1 py-2 rounded bg-ink-800 border border-line-strong text-dim-200 text-xs font-bold">+ 구간 추가</button>
            <button onClick={save} disabled={saving}
              className="flex-1 py-2 rounded bg-teal-700 hover:bg-teal-600 text-white text-xs font-bold">{saving ? '저장 중…' : '저장'}</button>
          </div>
        </div>
      ) : (
        <div className="space-y-1.5">
          <div className="text-xxs mono text-teal-100">
            실 {info.ranges.map(r => `${r.from}~${r.to}`).join(' · ')} — 배정 {info.pool.length}개
          </div>
          <div className="text-xxs text-teal-300">
            부착 {info.usedPairs.length} / 대상 {info.targets.length} · <b>잔여 실 {info.remain.length}개</b>
          </div>
          {canWorkNow() && (
            <button onClick={() => setShowPhoto(true)}
              className="w-full py-2 rounded bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold">📷 엠티실 기록지 사진으로 넣기</button>
          )}
          {(() => {
            //  3.60-01 (검수사 2026-09-24 «엠티실 양식없이 단순 정리 리스트만 보여줍니다» · «수기로 기록한 양식처럼 만들어서 엑셀파일도 받을수 있게») — 현장 종이 양식 그대로 실을 채워 인쇄·엑셀
            const sheetArgs = () => {
              const sealOf = {}; for (const u of info.usedPairs) sealOf[u.cn] = u.seal;
              const pods = {}; for (const c of info.targets) { const p = String(c.pod || '').toUpperCase(); if (p) pods[p] = (pods[p] || 0) + 1; }
              const pod = Object.entries(pods).sort((a, b) => b[1] - a[1]).map(([p]) => p)[0] || '';
              const d = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
              return { vsl: String(voyInfo?.vslFull || voyInfo?.vsl || '').toUpperCase(), voy: voyInfo?.voy_l || voyInfo?.voy || '', pod, date: d,
                rows: info.targets.map(c => ({ cn: c.cn, iso: c.iso, seal: sealOf[c.cn] || '' })), remain: [] };   // 검수사 2026-09-24 «엠티실에서 잔여실은 표기 안합니다»
            };
            return (
              <div className="flex gap-2">
                <button onClick={() => {
                    const w = window.open('', '_blank', 'width=900,height=1200');
                    if (!w) { alert('팝업 차단을 해제해주세요'); return; }
                    w.document.write(esealSheetHTML(sheetArgs())); w.document.close();
                    logOutput('씰체결 작업 리스트', { voyageKey, mode: 'loading' }, '인쇄');
                  }}
                  className="flex-1 py-2 rounded bg-teal-800/70 hover:bg-teal-700 text-teal-100 text-xs font-bold">🖨 씰체결 작업 리스트 인쇄</button>
                <button onClick={async () => { try { await downloadEsealSheetXlsx(sheetArgs()); logOutput('씰체결 작업 리스트', { voyageKey, mode: 'loading' }, '엑셀'); } catch (e) { alert('엑셀 만들기 실패: ' + (e?.message || e)); } }}
                  className="flex-1 py-2 rounded bg-teal-800/70 hover:bg-teal-700 text-teal-100 text-xs font-bold">📥 같은 양식 엑셀</button>
              </div>
            );
          })()}
          {showPhoto && <EsealPhotoModal voyageKey={voyageKey} info={info} inspector={inspector} onClose={() => setShowPhoto(false)} />}
          <button onClick={() => setShowList(v => !v)}
            className="w-full py-2 rounded bg-teal-800/70 hover:bg-teal-700 text-teal-100 text-xs font-bold">
            {showList ? '접기' : '🔖 엠티실 정리 리스트 (제출용)'}
          </button>
          {showList && (() => {
            const usedTxt = info.usedPairs
              .slice().sort((a, b) => a.seal.localeCompare(b.seal))
              .map(u => `${u.seal}  ${u.cn}`).join('\n');
            const remainTxt = info.remain.join('\n');
            const full = `【엠티실 정리 — 부착 ${info.usedPairs.length} / 배정 ${info.pool.length}】\n${usedTxt}\n\n【잔여 실 ${info.remain.length}개】\n${remainTxt}`;
            return (
              <div className="space-y-1.5">
                <textarea readOnly value={full} rows={10}
                  className="w-full bg-ink-950 border border-line rounded p-2 text-2xs mono text-dim-100"/>
                <button onClick={() => { try { navigator.clipboard.writeText(full); alert('복사됐습니다'); } catch (e) { /* 무시 */ } }}
                  className="w-full py-2 rounded bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold">📋 복사 (카톡 제출용)</button>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}

// 1.85-05 (검수사 확정 «양하화면에서 조회했는데 답은 작업시작 화면에서 나옴»): 질문한 탭에서 바로 답.
//   ListTab·LoloTab 공용 — 로컬 즉답만(AI 폴백·오답 신고는 ▶ 작업 시작 탭). 후속 버튼·«← 이전 답으로» 는
//   SearchPanel 1.84-03 과 같은 규칙(검수사: «브리핑에서 누른 버튼은 반드시 되돌아 가기 버튼»).
function InlineAnswerCard({ ask, setAsk, containers: rawContainers, xrayMap = null, mode, onFallback, onOpenPlan, vsl = '', pier = '', briefCtx = null }) {   // 2.01: briefCtx
  const carrierContacts = useCarrierContacts(`${ask?.at || 0}|${ask?.q || ''}`);   // 1.89: «관련 선사·담당자» 즉답용
  const shipSpeed = useShipSpeed(`${ask?.at || 0}|${ask?.q || ''}`);   // 1.93-01: 시작 전 «얼마나 걸릴까» 실측 예측
  /* 5.23-04 — 검색줄 미르의 X-RAY 셈. 이 카드의 컨에는 X-RAY 표식(_xray)이 없어 «X-RAY 몇대» 가 0대로 답했다(XTPG 550E — 필터 칩은 xrayMap 으로 1대).
       칩과 같은 xrayMap 한 벌로 양하 컨에만 표식을 붙인다(SearchPanel·flattenVoyages 와 같은 규칙). */
  const containers = useMemo(() => {
    if (mode !== 'discharge' || !xrayMap || !Object.keys(xrayMap).length) return rawContainers || [];
    return (rawContainers || []).map((c) => (c && xrayMap[c.cn] && !c._xray ? { ...c, _xray: true } : c));
  }, [rawContainers, xrayMap, mode]);
  const q = ask?.q || '';
  const parsed = useMemo(() => { try { return parseNaturalQuery(q); } catch (e) { return null; } }, [q]);

  /* ★ 2.85-01 (검수사 실측) — *«미르야 베이플랜/카고플랜 보여줘»* 를 **여기서** 받는다.
       2.85 는 `SearchPanel` 에만 넣었는데, 양하·선적 탭의 질문은 이 카드가 먼저 답한다.
       못 답할 때만 «작업 시작» 탭으로 넘어가므로(onFallback) 거기까지 안 왔다 — 실측으로 확인.
     검수사 — *«양하자리에 있으면 양하 것, 선적자리에서 말하면 선적 것»* — `mode` 가 곧 그 자리다.
     ⚠ 화면은 부모가 연다(`onOpenPlan`). 여기서 탭을 직접 만지지 않는다. */
  const planRanRef = useRef('');
  useEffect(() => {
    const t = (q || '').trim();
    if (!t || !onOpenPlan) return;
    if (planRanRef.current === t) return;
    /* 2.87-02: 판정은 src/planCommand.js 한 벌 — 다섯 번째 사본이던 자리다. */
    const cmd = parseViewCommand(t);
    if (!cmd) return;
    planRanRef.current = t;
    try { onOpenPlan({ what: cmd.what, bay: cmd.bay, mode: cmd.mode || mode }); }
    catch (e) { console.warn('[미르] 플랜 열기 실패:', e); }
  }, [q, onOpenPlan, mode]);
  const results = useMemo(() => { try { return parsed ? applyNLFilter(containers, parsed) : []; } catch (e) { return []; } },
    [containers, parsed]);
  //  2.63: «갱 배분» 답에는 카고플랜 조감 스트립을 같이 그린다 — 인계가 그림 하나로 선다.
  const gangGs = useMemo(() => {
    try { return (parsed?.gangQuery && briefCtx?.gangShiftData) ? briefCtx.gangShiftData(parsed.gangQuery.n || null) : null; } catch (e) { return null; }
  }, [parsed, briefCtx, q]);
  const traceRef = useRef({});   // 3.68: 규칙이 어느 길에서 답했는지(얼버무림 판정 재료)
  const rawRef = useRef(null);   // 3.68: 말투 입히기 전 규칙 답(대화 기록에 넣는 것)
  const answer = useMemo(() => {
    traceRef.current = {}; rawRef.current = null;   // 3.68(감사 3): 이른 return(플랜 명령·미르의 눈)에서도 옛 답·옛 길이 남지 않게 맨 위에서 비운다
    try {
      //  3.2-01: 플랜 명령이면 «열었어요» 한 줄 — 위 useEffect 가 연다. 종전엔 답 자리에 컨 목록이 통째로 나왔다(통합검색과 한 벌).
      const _pc = onOpenPlan ? parseViewCommand(q || '') : null;
      if (_pc) {
        const _md = _pc.mode || mode;
        const _what = _pc.what === 'cargo' ? (_md === 'loading' ? '선적(STOWAGE)PLAN' : '양하(DISCHARGING)PLAN') : `${_md === 'loading' ? '선적' : '양하'} ${_pc.bay != null ? `${_pc.bay}번 베이플랜` : '베이플랜'}`;   // 4.88-01 카스피 이름
        rawRef.current = `🗺 ${vsl || ''} ${_what}을 열었어요.`;
        return rawRef.current;
      }
      //  ★ 2.50-01 — **여기가 검수사가 실제로 쓰는 검색줄이다.**
      //    2.50 은 `SearchPanel`(수동 모드 안쪽)과 통합검색에만 겹을 붙였는데, 양하 탭 검색줄은
      //    이 자리(VoyagePage:2495)가 직접 답한다. 그래서 «미르야 순서대로 양하하자» 를 쳐도
      //    옛 미르가 140대를 통째로 나열했다 — **화면에서 눌러 보고서야 알았다.**
      //    ⚠ 배선을 붙일 때 «어느 화면이 그 답을 내는가»를 먼저 확인한다. 파일이 있다고 걸리는 것이 아니다.
      const _eyes = mirSee(q, { containers, info: briefCtx?.info || null, mode, compMap: briefCtx?.comp || null,
        bayPairs: briefCtx?.pairs || null });
      if (_eyes) { rawRef.current = _eyes; return _eyes; }
      /* ★ 3.41 — 답 고르기는 `mirAnswer.answerOneRaw` 한 벌(검수사 «미르를 하나로»). 종전 브리핑·실 점검·본체 세 갈래를 그리로 옮겼다.
           이 카드의 컨은 현재 탭(mode) 병합본이고 완료는 briefCtx.comp 로 따로 오므로(2.52-01) 여기서 `_comp` 를 입혀 넘긴다.
           답이 없으면 종전대로 null → «▶ 작업 시작 탭» 릴레이. */
      const _cs = (briefCtx && briefCtx.comp) ? containers.map((c) => (briefCtx.comp[c.cn] ? { ...c, _comp: briefCtx.comp[c.cn] } : c)) : containers;
      if (briefCtx?.swapSaid && ask && briefCtx.swapSaid.at === ask.at && parsed?.crewSet?.timed) { rawRef.current = briefCtx.swapSaid.text; traceRef.current.via = 'crewSet'; return rawRef.current; }   // 5.68: 교대는 저장한 그대로 되읽는다
      const _raw = answerOneRaw(q, {
        app: 'tally', smallTalkLast: true, workOnly: true,   /* 4.89: 검색줄은 작업용 — 잡담·생활회화는 «미르야» 안내 한 줄 */ execDevice: false, modeChoice: 'both', _trace: traceRef.current,
        _utterAt: (ask && ask.at) || 0,   // 3.68 [mirThread]: 접수 표 — 같은 접수를 다시 그려도 «응» 이 같은 제안으로 풀린다
        limited: true,   // 이 카드가 못 싣는 재료(연락처·날씨·인계 메모)가 필요한 갈래는 null → 종전대로 «▶ 작업 시작 탭» 릴레이
        isChief: !!(briefCtx && briefCtx.isChief),   // 수석 통계 게이트(«마감 텔리 안 나간 거»)를 카드도 지난다
        portMisData: briefCtx?.portMisData || {}, pilotForecast: briefCtx?.pilotForecast || {}, inspector: briefCtx?.inspector || '', matchPortMis, lookPortMis,
        voyage: briefCtx?.voyage || null, voyageKey: briefCtx?.voyageKey || '', info: briefCtx?.info || null, mode,
        containers: _cs, compMap: briefCtx?.comp || null, shiftMap: briefCtx?.shiftMap || null, bayPairs: briefCtx?.pairs || null,
        rfSkip: !!briefCtx?.rfSkip, esealBrief: mode === 'loading' ? (briefCtx?.eseal || null) : null, photos: briefCtx?.photos || null,
        voyageDoneAts: briefCtx?.doneAtsAll || null,
        gangShift: briefCtx?.gangShift || null, gangBrief: briefCtx?.gangBrief || null, crewAnswer: briefCtx?.crewAnswer || null, bowStern: briefCtx?.bowStern || null,
        vsl, vslFull: briefCtx?.info?.vslFull, pier, carrierContacts, shipSpeed, computeTallyData,
      });
      rawRef.current = _raw || null;
      return _raw ? mirTone(_raw) : null;
    } catch (e) { return null; }
  }, [parsed, results, containers, mode, carrierContacts, shipSpeed, vsl, pier, briefCtx, q, onOpenPlan, ask]);   // 3.2-01: onOpenPlan · 3.68: ask(접수 표)
  const readRef = useRef('');
  useEffect(() => {
    //  ⚠ 2.65-02 (라이브 실측): 브리핑은 **물을 때마다 지금 기준으로 다시 계산**된다(2.62) —
    //    갱 몫이 33대→32대로 바뀌는 순간 답 문자열이 달라져 낭독이 **처음부터 다시** 시작됐다
    //    (검수사 크롬에서 13토막이 두 번 큐에 쌓인 것을 잡았다). 브리핑의 「한 번」은 **질문 기준**이다.
    //  🔴 2.70-03 (검수사 실측 크래시 «Cannot read properties of null (reading 'length')»):
    //    2.65-02 가 `_readKey` 를 **null 검사보다 먼저** 계산해서, 답이 없는 질문마다(«2갱»·
    //    «22:00부터 재계산 해줄래?» 등) `answer.length` 가 터져 **앱 전체가 죽었다.**
    //    종전 코드는 `!answer ||` 가 앞에 있어 단락됐다 — 순서를 되돌린다. **null 검사가 먼저다.**
    if (!answer) return;
    const _readKey = parsed?.briefingQuery ? `brief:${q}` : q + answer.length;
    if (readRef.current === _readKey) return;
    readRef.current = _readKey;
    //  ★ 2.65: 브리핑은 끝까지 읽는다(SearchPanel:1272 와 같은 한 벌 — 화면마다 다르면 안 된다).
    if (parsed?.briefingQuery) {
      try { speakLong(briefingVoiceLines(answer)); } catch (e) { /* 낭독 실패 무시 */ }
      return;
    }
    const first = (answer.split('\n').find(l => l.trim()) || '').replace(/\p{Extended_Pictographic}/gu, '').replace(/[•·⏱«»]/g, ' ').replace(/\s+/g, ' ').trim();   // 1.92-02: 이모지 벗겨 읽기
    if (first) { try { speak(first); } catch (e) { /* 낭독 실패 무시 */ } }
  }, [answer, q, parsed]);   // 2.65: parsed — 브리핑 갈래를 봐야 낭독으로 간다
  /* ★ 3.68 [mirThread] — 접수된 말 하나에 **한 번** 기록(이 카드는 모델을 안 부르니 규칙 답이 곧 최종). 한 마디 {line, chips, confirm} 를 답 밑에 그리고
       (칩은 setAsk 로 그 말을 그대로 접수 — «← 이전 답으로» 는 종전 stack) 답 첫 줄 뒤에 이어 읽는다(append). 작업창·통합검색과 같은 배선. */
  const [mirFollow, setMirFollow] = useState(null);
  const followKeyRef = useRef('');
  useEffect(() => {
    if (!ask || !q) { if (mirFollow) setMirFollow(null); return; }
    const key = `${ask.at || 0}|${q}`;
    if (followKeyRef.current === key) return;
    followKeyRef.current = key;
    let fo = null;
    try { fo = mirThreadCommit(q, rawRef.current || (answer ? String(answer) : null), (traceRef.current && traceRef.current.via) || '', { voyageKey: briefCtx?.voyageKey || '', inspector: briefCtx?.inspector || '', _utterAt: ask.at || 0 }); }
    catch (e) { console.warn('[미르 대화] 기록 실패:', e); fo = null; }
    if (fo && fo.kind === 'act' && fo.act) mirGotoRequest(fo.act);   // 4.40: 미르 [이동] — 자동 가이드를 그 베이로(이 화면 위 VoyagePage 가 꺼내 간다)
    const show = (fo && (fo.line || fo.confirm || (fo.chips && fo.chips.length))) ? fo : null;
    setMirFollow(show);
    if (show && !parsed?.briefingQuery) {
      const more = show.confirm || show.line;
      if (more) { try { speak(String(more).replace(/\p{Extended_Pictographic}/gu, '').replace(/[«»]/g, ' ').trim(), { conversational: true, append: true }); } catch (e) { /* 소리 꺼짐 */ } }
    }
  }, [answer, q, ask]);   // eslint-disable-line react-hooks/exhaustive-deps — 접수 하나에 한 번
  // 2.05 (검수사 «제질문은 FR 실위치를 물어봤습니다» · «그냥 FR 정보 알려줘 하면 다알려주고»):
  //   결과 컨(≤12)의 사진(데미지·메일 사진 — 씰 위치·FR 고정 등)을 답 아래 썸네일로. 탭하면 크게.
  const [photoView, setPhotoView] = useState(null);
  const resultPhotos = useMemo(() => {
    try {
      const ph = briefCtx?.photos; if (!ph) return [];
      // 2.05-01: 데미지·수화물 버튼 답은 결과(results)가 아니라 항차 전체 기준 — 그 컨들 사진을 띄운다
      let cns;
      if (parsed?.dmgQuery) cns = new Set(Object.values(ph).filter((p) => p && p.type === 'damage' && p.cn).map((p) => String(p.cn).toUpperCase()));
      else if (parsed?.luggQuery) cns = new Set(containers.filter((c) => c.lugg).map((c) => String(c.cn || '').toUpperCase()));
      else {
        if (!results.length || results.length > 12) return [];
        cns = new Set(results.map((c) => String(c.cn || '').toUpperCase()).filter(Boolean));
      }
      if (!cns.size) return [];
      return Object.values(ph).filter((p) => p && (p.type === 'damage' || p.type === 'mailPhoto') && cns.has(String(p.cn || '').toUpperCase()))
        .sort((a, b) => (a.ts || 0) - (b.ts || 0));
    } catch (e) { return []; }
  }, [briefCtx, results, parsed, containers]);
  if (!ask) return null;
  const hints = [];
  if (answer) {
    hints.push(...[...String(answer).matchAll(/"([^"]{2,14})"\s*[으로]*로?\s*상세 확인/g)].map(m => m[1]));
    [['❄', '리퍼'], ['🩻', '엑스레이'], ['☣', '위험물'], ['⊞', 'FR'], ['△', 'OT'], ['🛢', '탱크'], ['📐', 'OOG'], ['📷', '데미지'], ['🧳', '수화물'], ['⚡', '긴급']]   // 2.05-01
      .forEach(([emo, h]) => { if (String(answer).includes(emo + ' ')) hints.push(h); });
  }
  const uniq = [...new Set(hints)];
  return (
    <div className="bg-ink-900 border border-emerald-700/60 rounded-btn p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div className="text-xxs text-emerald-300 font-bold">💬 «{q}»</div>
        <button onClick={() => setAsk(null)} className="text-dim-400 hover:text-dim-200 text-xxs font-bold">✕ 닫기</button>
      </div>
      {answer ? (
        <>
        <div className="text-sm text-dim-100 whitespace-pre-wrap leading-relaxed mono">{answer}</div>
        {/* 3.68 [mirThread]: 답 뒤 한 마디 — 얼버무린 답이면 확인 질문, 강한 답이면 다음 제안 + 칩(누르면 그 말을 그대로 접수). 끝은 검수사가. */}
        {mirFollow && (
          <div className="pt-2 border-t border-emerald-800/60" data-mir-follow="1">
            {(mirFollow.confirm || mirFollow.line) ? <div className={`text-sm ${mirFollow.confirm ? 'text-amber-200' : 'text-emerald-200'}`}>{mirFollow.confirm ? '❓ ' : '🐱 '}{mirFollow.confirm || mirFollow.line}</div> : null}
            {mirFollow.chips && mirFollow.chips.length > 0 && (
              <div className="mt-1.5 flex gap-1.5 flex-wrap">
                {mirFollow.chips.map((ch) => (
                  <button key={ch} type="button" onClick={() => { try { stopSpeak(); } catch (e) { /* */ } setAsk(a => ({ q: ch, stack: [...(a?.stack || []), a?.q].filter(Boolean), at: Date.now() })); }} className="px-3 py-1.5 rounded-pill bg-emerald-900/60 border border-emerald-600 text-emerald-100 text-sm font-bold">{ch}</button>
                ))}
              </div>
            )}
          </div>
        )}
        {gangGs ? <GangStrip gs={gangGs} /> : null}
        {resultPhotos.length > 0 && (
          <div className="pt-1">
            <div className="text-2xs font-black text-orange-300 mb-1">📷 사진 {resultPhotos.length}장 — 탭하면 크게 (씰 위치·고정 상태 등)</div>
            <div className="flex gap-1.5 flex-wrap">
              {resultPhotos.map((p) => (
                <button key={p.ts} onClick={() => setPhotoView(p)} className="text-left">
                  <img src={p.data} alt="" className="w-16 h-16 object-cover rounded border border-orange-700" />
                  <div className="text-3xs text-dim-300 w-16 truncate">{p.label || (p.type === 'damage' ? '데미지' : '메일')}</div>
                </button>
              ))}
            </div>
          </div>
        )}
        {photoView && (
          <div className="fixed inset-0 z-[200] bg-black/90 flex flex-col items-center justify-center p-3 gap-2" onClick={() => setPhotoView(null)}>
            {[photoView.data, photoView.detailPhoto].filter(Boolean).map((src, i) => (
              <img key={i} src={src} alt="" className="max-h-[70vh] max-w-full rounded-pill border border-line-strong" />
            ))}
            <div className="fixed-white text-xs2 font-bold text-center"><CnText cn={photoView.cn}/> — {photoView.label || ''}<br/>화면을 누르면 닫힙니다</div>
          </div>
        )}
        </>
      ) : onFallback ? (
        // ★ 2.57: 릴레이 안내가 뜨는 조건(onFallback 있음)은 종전 그대로 — 새 갈래는 그 조건이 아닌 null 에만
        <div className="text-xs2 text-dim-300">
          이 질문은 여기서 바로 못 냅니다 — 아래 버튼으로 🚀 작업 시작 탭에서 이어집니다.
          <button onClick={() => { const _q = q; setAsk(null); onFallback(_q); }}
            className="mt-2 w-full py-2.5 rounded-pill bg-amber-700 hover:bg-amber-600 text-amber-100 font-bold text-sm">
            🚀 작업 시작 탭에서 답 보기
          </button>
        </div>
      ) : (
        // ★ 2.57: 모르면 모른다고 한다(화법 규칙 6) — 릴레이 대상도 아닌 null 은 빈 카드 대신 묻는 법을 알려준다
        <div className="text-xs2 text-dim-300">
          무슨 뜻인지 못 알아들었습니다 😿 «FR이 뭐야»(뜻) · «FR 어디»(자리) · «리퍼 몇 대»(대수)처럼 물어봐 주세요
        </div>
      )}
      {(uniq.length > 0 || (ask.stack || []).length > 0) && (
        <div className="flex gap-2 flex-wrap">
          {uniq.map(h => (
            <button key={h} onClick={() => setAsk(a => ({ q: h, stack: [...(a?.stack || []), a?.q].filter(Boolean), at: Date.now() }))}
              className="flex-1 min-w-[110px] py-2.5 rounded-pill bg-amber-700 hover:bg-amber-600 text-amber-100 font-bold text-sm">
              🔍 {h} 보기
            </button>
          ))}
          {(ask.stack || []).length > 0 && (
            <button onClick={() => setAsk(a => {
              const s = [...(a?.stack || [])]; const prev = s.pop();
              return prev ? { q: prev, stack: s, at: Date.now() } : null;
            })}
              className="flex-1 min-w-[110px] py-2.5 rounded-pill bg-ink-800 hover:bg-ink-750 text-dim-100 font-bold text-sm border border-line-strong">
              ← 이전 답으로
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function LoloTab({ onOpenPlan = null, bowStern = null, voyageKey, mode, containers, compMap, xrayMap, xraySeals, inspector, onOpenContainer, onAsk, vsl = '', pier = '', briefCtx = null, voyageInfo = null }) {   // 3.9: voyageInfo — X-RAY 봉인자
  //  ★ 2.68: «3갱으로 기억해» — 이 탭에서 물어도 같은 한 벌로 이 항차에 저장한다(SearchPanel 과 동일).
  //    ⚠ 이 파일은 컴포넌트가 여럿이다 — `ask` 를 가진 **이 컴포넌트 안**에 둔다(2.50-01·2.66-01 교훈).
  const gangSetRef = useRef('');   // 2.01: briefCtx — 인라인 브리핑 재료
  // 1.85-03 (검수사 실측 «여기는 그대로 입니다»): ListTab 1.84와 같은 게이트 — 기본 미선택, 칩·검색 시에만 목록.
  const [filter, setFilter] = useState(null); // null(숨김) | all | done(누적) | undone
  const [search, setSearch] = useState('');
  // 1.85-02 (검수사 실측 «RZOR은 화면이 안바뀌었습니다. LOLO라 빠트리신듯» «검색창도 같이 바꿔 주세요»):
  //   ListTab 1.84-01 통합검색줄을 LOLO에도. ⚠ ListTab 과 복제 두 벌 — 공용 추출은 인계함.
  const [ask, setAsk] = useState(null);   // 1.85-05: 인라인 즉답
  useEffect(() => {
    const q = String(ask?.q || '').trim();
    if (!q || !voyageKey) return;
    let g = null;
    try { g = parseNaturalQuery(q).gangSet; } catch (e) { g = null; }
    if (!g) return;
    const key = `${voyageKey}|${g.n}|${q}`;
    if (gangSetRef.current === key) return;
    gangSetRef.current = key;
    fbSetVoyageGangs(voyageKey, g.n, inspector || '', gangKeyFromWords(g.dayOff, g.shift)).catch((e) => console.warn('[2.68] 갱 수 저장 실패', e));
  }, [ask, voyageKey, inspector]);
  //  ★ 2.73: «22:00부터 재계산» — 말로 알린 시작 시각도 같은 자리에서 항차에 적는다.
  const startSetRef = useRef('');
  useEffect(() => {
    const q = String(ask?.q || '').trim();
    if (!q || !voyageKey) return;
    let ss = null;
    try { ss = parseNaturalQuery(q).startSet; } catch (e) { ss = null; }
    if (!ss) return;
    //  ★ 2.74: «2호기는 23:15 3호기는 23:20» — 호기별 시작도 같은 자리에서 적는다.
    const cr = ss.cranes || [];
    const ms = cr.length ? Math.min(...cr.map((c) => c.ms)) : parseSpokenTimeMs(q);
    if (!ms) return;
    const key = `${voyageKey}|${ms}|${q}`;
    if (startSetRef.current === key) return;
    startSetRef.current = key;
    fbSetVoyageWorkStart(voyageKey, ms, inspector || '', cr, { afterBreak: !!ss.afterBreak }).catch((e) => console.warn('[2.74] 시작 시각 저장 실패', e));   // 5.29-04 쉼 끝 말은 앞선 시작을 덮지 않음
  }, [ask, voyageKey, inspector]);
  //  ★ 3.8: «주간 1호기 김판석 2호기 송제욱» — 호기–검수원을 이 항차의 그 조에 적는다(확인 글은 인라인 카드 본체가 낸다).
  const crewSetRef = useRef('');
  const [swapSaid, setSwapSaid] = useState(null);   // 5.68: 교대 말 하나의 저장 결과 { at 접수 표, text }
  useEffect(() => {
    const q = String(ask?.q || '').trim();
    if (!q || !voyageKey) return;
    let cs = null;
    try { cs = resolveCrewSides(parseNaturalQuery(q).crewSet, bowStern, voyageKey); } catch (e) { cs = null; }   // 3.21: «선수·선미» 유도 한 벌(상위가 구해 내린 값)
    if (cs && cs.timed && voyageKey) {   // 5.22: «12:30 박진우 1호기 이형출과 교대» — 시각이 붙은 교대(crewTimed 판정 · crewPoolLog)
      const tk = `timed|${voyageKey}|${cs.timed.swaps.map((x) => `${x.hh}${x.mm}${x.no}${x.name}`).join(',')}`;
      if (crewSetRef.current === tk) return; crewSetRef.current = tk;
      const _at = ask.at;   // 5.68: 답 글은 저장 결과로 — 나중에 실적이 들어와 답을 다시 그려도 적은 그대로다. 못 적었으면 화면에도 말한다
      fbSaveTimedCrew(voyageKey, cs.timed)
        .then((pl) => { if (pl) setSwapSaid({ at: _at, text: timedCrewText(cs.timed, vsl, Date.now(), null, null, pl) }); })
        .catch((e) => { console.warn('[5.22] 교대 기록 실패', e); crewSetRef.current = ''; setSwapSaid({ at: _at, text: '⚠ 교대 기록이 안 됐어요 — 다시 말해 주세요.' }); try { speak('교대 기록이 안 됐어요 — 다시 말씀해 주세요'); } catch (e2) { /* 소리 꺼짐 */ } });
      return;
    }
    if (cs && cs.pool) {   // 5.16: «OBWH 공동 이름 이름 이름» — 호기 공동 담당 등록·해제
      const pk = `pool|${voyageKey}|${cs.pool.clear ? 'clear' : cs.pool.names.join(',')}`;
      if (crewSetRef.current === pk) return; crewSetRef.current = pk;
      fbSetCrewPool(voyageKey, cs.pool)
        .then((r) => { if (r == null) return; try { speak(cs.pool.clear ? '호기 공동 담당을 풀었어요' : `${''} 호기 공동 담당 ${r} 기억했어요`, { conversational: true }); } catch (e) { /* 소리 꺼짐 */ } })
        .catch((e) => { console.warn('[5.16] 공동 담당 저장 실패', e); crewSetRef.current = ''; try { speak('공동 담당 저장이 안 됐어요 — 다시 말해 주세요'); } catch (e2) { /* 소리 꺼짐 */ } });
      return;
    }
    if (!cs || !Array.isArray(cs.crew) || !cs.crew.length) return;
    const sk = crewShiftKey(cs.shift, Date.now(), cs.dayOff || 0);
    const key = `${voyageKey}|${sk.key}|${cs.crew.map((c) => c.no + ':' + c.name).join(',')}`;
    if (crewSetRef.current === key) return;
    crewSetRef.current = key;
    fbSetVoyageCraneCrew(voyageKey, sk.key, cs.crew)
      .then((txt) => { try { speak(`${sk.key}조 ${koJosa(String(txt), '으로')} 기억했어요`, { conversational: true }); } catch (e) { /* 소리 꺼짐 */ } })
      .catch((e) => { console.warn('[3.8] 호기 검수원 저장 실패', e); crewSetRef.current = ''; try { speak('호기 검수원 저장이 안 됐어요 — 다시 말해 주세요'); } catch (e2) { /* 소리 꺼짐 */ } });
  }, [ask, voyageKey]);
  const [kb, setKb] = useState('numeric');
  const [listening, setListening] = useState(false);
  const [autoRead, setAutoRead] = useState(true);
  const searchRef = useRef(null);
  const srRef = useRef(null);
  const toggleListen = () => {
    if (listening) { try { srRef.current?.stop(); } catch (e) { /* 무시 */ } return; }
    const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SR) { speak('이 기기는 음성 입력이 안 됩니다'); return; }
    const r = new SR();
    r.lang = 'ko-KR'; r.continuous = false; r.interimResults = false; r.maxAlternatives = 5;
    r.onresult = (e) => {
      const last = e.results[e.results.length - 1];
      const alts = []; for (let i = 0; i < last.length; i++) alts.push(last[i].transcript);
      const t = pickSpeechAlternative(alts).trim();
      if (summonMirIfCalled(t, parseNaturalQuery(t), 'voyage-mic')) return;   // 4.89: «미르야 …» — 미르 시트로
      const digits = parseSpokenDigits(t);
      if (digits && digits.length >= 2) setSearch(digits);
      else if (t.length >= 2 || mirThreadAlive({ voyageKey, inspector })) setAsk({ q: t, stack: [], at: Date.now() });   // 3.68: 대화 중 «응» 은 한 글자여도 · at = 접수 표   // 1.85-05: 문장 = 이 화면에서 바로 답
      else speak('인식 실패');
    };
    r.onend = () => setListening(false);
    r.onerror = (e) => { setListening(false); if (e.error === 'not-allowed') speak('마이크 권한 필요'); };
    srRef.current = r; setListening(true);
    try { r.start(); } catch (e) { setListening(false); }
  };

  // TallyOne 1.3: 조회 기록 — ListTab과 같은 기준(타이핑 멈춤 = 조회 확정 1회)
  useEffect(() => { logQuerySettled('lookup', search, { voyageKey, mode }); }, [search, voyageKey, mode]);

  // 1.85-08 (검수사 확정): 양하 LOLO 탭의 기준은 **덱플랜 갠트리 지정분**(RZOR R089E = 49) — 목록·통계·칩 전부.
  //   «LOLO 49개 리스트에서 조회가 안되면 이번항차 203개 안에서 조회가 되어야» — 검색만 항차 전체로 폴백.
  //   덱플랜에 없는 컨이 실물로 나오면 상대 항구 선적 과실 후보라, 폴백 결과에 그 경고를 붙인다.
  //   선적 모드·지정 0(덱플랜 미도착)은 종전대로 전체가 기준.
  const base = useMemo(() => {
    if (mode === 'discharge' && containers.some(c => c.lolo)) return containers.filter(c => c.lolo);
    return containers;
  }, [containers, mode]);
  const { filtered, searchFallback } = useMemo(() => {
    if (!filter && !search) return { filtered: [], searchFallback: false };   // 1.85-03: 기본 숨김
    let arr = base;
    if (filter === 'done') arr = arr.filter(c => compMap[c.cn]);
    else if (filter === 'undone') arr = arr.filter(c => !compMap[c.cn]);
    //  ★ 2.55-01: **문장은 치는 중에 거르지 않는다.** «FR» 이 컨번호로 잡혀 100대를 뿌리고 있었다
    //    (검수사 신고 · activity_log 260826 12:34~35 에 8단계가 그대로 찍혀 있다).
    //    숫자·컨번호는 종전대로 즉답 — 갑판에서 쓰는 빠른 길이라 막지 않는다.
    if (search && !isSentenceQuery(search)) {
      const q = search.toUpperCase();
      const match = (c) => c.cn?.includes(q) || c.l4?.includes(q);
      const hit = arr.filter(match);
      // 1.85-08: 갠트리 지정(base)에서 못 찾으면 이번 항차 전체에서 — 상대 항구 선적 과실 확인용
      if (!hit.length && base !== containers) {
        const whole = containers.filter(match);
        if (whole.length) return { filtered: whole, searchFallback: true };
      }
      return { filtered: hit, searchFallback: false };
    }
    return { filtered: arr, searchFallback: false };
  }, [base, containers, filter, search, compMap]);

  // 1.85-02: 자동 읽기 — 끝4자리 조회 결과 1건이면 위치 낭독 (ListTab 1.84-01과 같은 기준)
  const readRef = useRef('');
  useEffect(() => {
    if (!autoRead || !search || search.trim().length < 4) { readRef.current = ''; return; }
    if (filtered.length !== 1) return;
    const c = filtered[0];
    if (readRef.current === c.cn + search) return;
    readRef.current = c.cn + search;
    try { speakContainer(c, { xray: !!xrayMap[c.cn] }); } catch (e) { /* 낭독 실패는 조용히 */ }
  }, [filtered, search, autoRead, xrayMap]);

  // 1.76-05: 실번호 중복 — LOLO 탭도 같은 벌을 쓴다(ListTab 만 고치고 여기를 빠뜨리던 사고 방지).
  const dupSeals = useMemo(() => dupSealMap(containers), [containers]);

  const stats = useMemo(() => ({
    total: base.length,
    done: base.filter(c => compMap[c.cn]).length,
  }), [base, compMap]);

  // 규격별 누적 집계 (제출 양식 하단 합계와 동일 기준)
  const sizeStats = useMemo(() => {
    const acc = { '20': 0, '40': 0, '45': 0 };
    base.filter(c => compMap[c.cn]).forEach(c => {
      const lbl = isoToLabel(c.iso) || '';
      const _len = /^(20|40|45)/.test(lbl) ? sizeLenOf(c) : '40';   // 4.86-02: 규격 길이 한 벌(마감텔리 칸) — 못 읽는 규격은 종전대로 40
      acc[_len]++;
    });
    return acc;
  }, [base, compMap]);

  return (
    <div className="space-y-3">
      <div className="bg-cyan-950/40 border border-cyan-800/40 rounded-pill px-3 py-2 text-xs2 text-cyan-200">
        <b>LOLO 검수</b> — 베이 없이 리스트로 작업합니다. 컨테이너를 조회해 실체크·데미지·확인하면 누적분에 모입니다.
        <div className="mt-1 text-cyan-300/80">
          누적 {stats.done} / 전체 {stats.total}
          <span className="ml-2 text-cyan-400/70">(20′ {sizeStats['20']} · 40′ {sizeStats['40']} · 45′ {sizeStats['45']})</span>
        </div>
      </div>

      <div className="bg-ink-850 border border-line rounded-card p-2 flex items-center gap-1.5" data-vsearch="1">
        <div className="relative flex-1">
          <SearchIcon className="ico absolute left-2.5 top-1/2 -translate-y-1/2 text-dim-200"/>
          <input
            key={kb}
            ref={searchRef}
            type="text"
            value={search}
            inputMode={kb}
            onChange={e => {
              const v = e.target.value.toUpperCase();
              setSearch(v);
              // ★ 2.57: 고치면 다시 답한다(화법 규칙 5) — 새 입력이 보낸 질문과 다르면 옛 답 카드를 내린다(SearchPanel:1382 와 같은 정신)
              setAsk(a => (a && v !== a.q ? null : a));
            }}
            onKeyDown={e => {
              if (e.key === 'Enter' && (search.trim().length >= 2 || mirThreadAlive({ voyageKey, inspector })) && isSentenceQuery(search.trim())) {   // 2.55-01: 판정 한 벌 · 3.68: 대화 중 «응»
                e.preventDefault(); const q = search.trim(); setSearch(''); if (summonMirIfCalled(q, parseNaturalQuery(q), 'voyage-type')) return; setAsk({ q, stack: [], at: Date.now() });   // 4.89: 글로 «미르야» 도 미르 시트로   // 1.85-05 · 3.68: at = 접수 표
              }
            }}
            placeholder={kb === 'numeric' ? '🎤 / 4777 / 컨번호 — ⌨로 질문' : '자유 질문 — Enter로 전송'}
            autoComplete="off"
            className="w-full h-12 sm:h-11 bg-ink-900 border border-line rounded-pill pl-9 pr-9 text-base mono font-black text-amber-200 text-center tracking-wider focus:outline-none focus:bg-ink-800 focus:border-cyan-500"
          />
          {search && <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-dim-400"><X className="w-4 h-4"/></button>}
        </div>
        <button onClick={toggleListen} title="음성 입력"
          className={`w-11 h-11 sm:w-9 sm:h-9 rounded-pill flex items-center justify-center flex-none ${listening ? 'bg-red-500 text-white animate-pulse' : 'bg-amber-500 hover:bg-amber-400 text-ink-950'}`}>
          🎤
        </button>
        <button onClick={() => setAutoRead(v => !v)} title="조회 결과 자동 읽기"
          className={`w-11 h-11 sm:w-9 sm:h-9 rounded-pill flex items-center justify-center flex-none text-[15px] ${autoRead ? 'bg-ink-750 text-amber-300' : 'bg-ink-800 text-dim-400'}`}>
          {autoRead ? '🔊' : '🔇'}
        </button>
        <button onClick={() => { setKb(k => (k === 'numeric' ? 'text' : 'numeric')); setTimeout(() => searchRef.current?.focus(), 50); }}
          title={kb === 'numeric' ? '문자 키보드로 (질문 입력)' : '숫자판으로 (작업 조회)'}
          className={`w-11 h-11 sm:w-9 sm:h-9 rounded-pill flex items-center justify-center flex-none text-[15px] ${kb === 'text' ? 'bg-ink-750 text-amber-300' : 'bg-ink-800 text-dim-300'}`}>
          ⌨
        </button>
      </div>

      {ask && <InlineAnswerCard ask={ask} setAsk={setAsk} containers={containers} xrayMap={xrayMap} mode={mode} onFallback={onAsk} onOpenPlan={onOpenPlan} vsl={vsl} pier={pier} briefCtx={{ ...(briefCtx || {}), bowStern, swapSaid }} />}   {/* 3.21: 선수·선미 유도 재료 */}

      <div className="flex gap-1.5 flex-wrap text-xs2 sm:text-xxs">
        {[
          { k: 'all', t: `전체 ${stats.total}` },
          { k: 'undone', t: `미처리 ${stats.total - stats.done}` },
          { k: 'done', t: `누적(처리) ${stats.done}` },
        ].map(({ k, t }) => (
          <button key={k} onClick={() => setFilter(f => (f === k ? null : k))}
            className={`chip-v2 ${filter === k ? 'is-on is-cyan' : ''}`}>{t}</button>
        ))}
      </div>

      {searchFallback && (
        <div className="bg-amber-950/50 border border-amber-700/60 rounded-pill px-3 py-2 text-xs2 text-amber-200">
          ⚠ <b>갠트리(덱플랜) 지정에 없는 컨</b> — 이번 항차 전체에서 찾았습니다.
          배에는 실었는데 지정 자리에 없는 경우 = <b>상대 항구 선적 과실</b>입니다. 실물 위치를 기록해 두세요.
        </div>
      )}
      {/* ★ 2.57: 다 듣고 말한다(화법 규칙 1) — 문장을 치는 동안 전량 목록을 뿌리지 않는다. 숫자·컨번호 즉답과 칩·전송된 답(ask)은 그대로 */}
      {(filter || (search && !isSentenceQuery(search))) ? (
      <ContainerList
        list={filtered}
        compMap={compMap}
        xrayMap={xrayMap}
        xraySeals={xraySeals}
        mode={mode}
        voyageKey={voyageKey}
        inspector={inspector}
        onOpenContainer={onOpenContainer}
        dupSeals={dupSeals}
        voyageInfo={voyageInfo}
      />
      ) : (
        <div className="text-center text-sm2 sm:text-xs2 text-dim-300 py-8 bg-ink-900/40 border border-line rounded-card">
          위 칩을 누르거나 검색하면 그 컨테이너만 보입니다
        </div>
      )}
    </div>
  );
}

// === 자료 탭 ===
export function OneDropBox({ mode, onEdi, onList, onXray }) {
  const [over, setOver] = useState(false);
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');   // 5.65: 올리는 중에 또 놓은 것을 받지 않은 까닭
  const busyRef = useRef(false);          // 5.65: 화면이 다시 그려지기 전에 또 놓아도 바로 안다
  const inRef = useRef(null);
  const go = async (fileList) => {
    const files = Array.from(fileList || []);   // 5.65: 나누는 동안 입력 칸이 비워져도 놓은 파일을 쥐고 있게 먼저 옮겨 담는다
    if (!files.length) return;
    //  5.65: 한 번에 하나씩 — 겹쳐 받으면 먼저 놓은 파일의 읽기가 느릴 때 차례가 뒤집혀 옛 자료가 새 자료를 덮는다
    if (busyRef.current) { setNote(`앞에 놓은 파일을 올리는 중이라 방금 놓은 ${files.length}개는 받지 않았습니다. 끝난 뒤 다시 놓아 주세요.`); return; }
    busyRef.current = true;
    setNote(''); setRows([]); setBusy(true);
    try {
      const sp = await splitDroppedFiles(files, mode);   // 5.65: 이름으로 못 가린 TXT 는 내용 첫머리를 읽는다
      setRows(describeSplit(sp));
      //  EDI → 리스트 → X-RAY 차례로 — EDI 가 먼저 있어야 리스트가 컨에 붙는다. 각 핸들러가 자기 확인 창·상태줄을 그대로 쓴다.
      if (sp.edi.length) await onEdi(sp.edi);
      if (sp.list.length) await onList(sp.list);
      if (sp.xray.length) await onXray(sp.xray);
    } finally { busyRef.current = false; setBusy(false); }
  };
  return (
    <div className="mb-3" data-onedrop="1">
      <label className={`drop-zone ${over ? 'is-over' : ''}`} style={over ? { borderColor: '#38bdf8' } : undefined}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); go(e.dataTransfer && e.dataTransfer.files); }}>
        <input ref={inRef} type="file" multiple accept="*/*" className="hidden"
          onChange={(e) => { go(e.target.files); try { e.target.value = ''; } catch (err) { /* 같은 파일을 다시 고를 수 있게 비우기만 한다 */ } }}/>
        <span style={{ fontSize: 26 }}>🗂️</span>
        <span>{busy ? '올리는 중…' : '여기에 한꺼번에 놓으세요 (EDI · 세관 리스트 · X-RAY · 사진)'}</span>
      </label>
      <div className="text-2xs text-dim-400 mt-1">파일 이름으로 EDI·리스트·X-RAY 칸에 나눠 올립니다. 이름으로 모르는 TXT 파일은 내용을 읽어 EDI면 EDI 칸에 올립니다. 그래도 모르는 파일은 건너뛰고 이유를 보여 드립니다.</div>
      {note && <div className="mt-1 text-2xs text-amber-300 font-bold" data-onedrop-note="1">{note}</div>}
      {rows.length > 0 && (
        <div className="mt-1 text-2xs text-dim-200 space-y-0.5" data-onedrop-result="1">
          {rows.map((r, i) => <div key={i}>{r}</div>)}
        </div>
      )}
    </div>
  );
}

function DataTab({ voyageKey, mode, voyage, setMode, inspector, findUi = false }) {
  const [status, setStatus] = useState('');
  // M3.5.4-fix2: 업로드 충돌 검토 모달
  const [conflictData, setConflictData] = useState(null);
  // M3.74: prompt() 대체 - 카드형 3택 모달
  const [choiceState, askChoice] = useChoice();
  // M6.14a: STOWAGE PDF 자동 분석 검토 모달 — DataTab 스코프에서만 사용
  const [stowagePdfFile, setStowagePdfFile] = useState(null);
  // M6.42: 일괄 STOWAGE PDF 등록 모달
  // M6.47: 일괄 ASC 등록 모달 (Gemini 0)
  // M6.93.1: 신규 선박 베이 매트릭스 빌더 (EDI + 사전 + PDF + 사용자 폼)
  const ediRef = useRef(null);
  const listRef = useRef(null);
  const cameraRef = useRef(null);
  const xrayRef = useRef(null);
  const sec = voyage[mode] || {};

  // M5.11: 보관된 EDI 원본 메타데이터 (재처리 가능 여부)
  const [rawMeta, setRawMeta] = useState(null);
  useEffect(() => {
    let alive = true;
    fbGetEdiRaw(voyageKey, mode).then(d => {
      if (alive) setRawMeta(d);
    }).catch((e) => console.warn('[EDI 원본 정보 읽기] 못 했어요(무해):', e && e.message));
    return () => { alive = false; };
  }, [voyageKey, mode]);

  // M5.11: EDI 원본 재처리 — 앱 업데이트 후 자료 재업로드 없이 새 로직 적용
  //   1. 보관된 원본 텍스트 가져옴
  //   2. ----- FILE: ... ----- 구분자로 분할
  //   3. 각 텍스트를 parseBAPLIE/parseAscFile로 다시 파싱
  //   4. ediContainers 덮어쓰기 (records, completed, xrayList 등은 보존)
  const handleReprocess = async () => {
    if (!rawMeta?.text) {
      alert('보관된 EDI 원본이 없습니다.\n다음 EDI 업로드부터 자동으로 보관됩니다.');
      return;
    }
    if (!confirm(
      `보관된 EDI 원본(${(rawMeta.sizeBytes/1024).toFixed(1)}KB)을 현재 앱 로직으로 다시 파싱합니다.\n\n` +
      `· EDI 컨테이너 데이터(베이/위치/POL/POD)는 새로 파싱됨\n` +
      `· 검수원 입력 데이터(실번호/완료/사진/X-RAY)는 보존됨\n` +
      `· 진행 중 작업에 영향 없음\n\n` +
      `진행하시겠습니까?`
    )) return;

    try {
      setStatus('🔄 EDI 원본 재파싱 중...');
      const text = rawMeta.text;
      // 파일 구분자로 분할
      const sections = text.split(/----- FILE: ([^-]+) -----\n/).filter(s => s.trim());
      // 짝수 인덱스: 파일명, 홀수: 내용 (split 결과)
      const files = [];
      for (let i = 0; i < sections.length; i += 2) {
        files.push({ name: sections[i].trim(), text: sections[i + 1] || '' });
      }
      if (files.length === 0) {
        // 구분자 없는 단일 텍스트 (이전 형식)
        files.push({ name: rawMeta.fileName || 'edi', text });
      }

      const allCns = {};
      const messages = [];
      for (const f of files) {
        const isAsc = /\.asc$/i.test(f.name) || isAscHead(f.text.slice(0, 64));
        const r = isAsc ? parseAscFile(f.text) : parseBAPLIE(f.text);
        r.containers.forEach(c => {
          const podPtk = isPyeongtaekPort(c.pod);
          const polPtk = isPyeongtaekPort(c.pol);
          let containerMode;
          if (mode === 'discharge') {
            containerMode = podPtk ? 'discharge' : 'transit';
          } else {
            containerMode = polPtk ? 'loading' : 'transit';
          }
          const key = c.cn && c.cn.length === 11 ? c.cn : `__SLOT_${c.bay}_${c.row}_${c.tier}`;
          allCns[key] = { ...c, iso_edi: String(c.iso || '').toUpperCase().trim(), _slotKey: key, _mode: containerMode };   // 3.47: EDI 제 칸 — 여기서 안 붙이면 fbSaveEdiContainers(전체 교체)가 수집기 것을 지운다
        });
        messages.push(`${f.name}: ${r.containers.length}대`);
      }

      // ediContainers 덮어쓰기 (records 등은 그대로)
      // V9.06-05: 0대 가드 — 빈 파싱 결과로 기존 노드를 지우지 않는다 (TNJP 26352E 리퍼 사건 2026-07-24).
      //   보관 raw가 손상·타형식(ASC 인코딩 깨짐 등)이면 파싱이 0대가 되는데, 그대로 저장하면
      //   chunkedReplace가 노드를 삭제해 살아있던 EDI 158대가 증발했다. 0대면 저장 없이 중단.
      if (Object.keys(allCns).length === 0) {
        setStatus(`❌ 재처리 중단 — 파싱 결과 0대 (${messages.join(', ')}). 기존 EDI 데이터는 보존했습니다.\nEDI 파일을 다시 업로드해 주세요.`);
        return;
      }
      //  ★ 5.39 — 다시 읽기도 들어오는 문이다(utils.ediGateForSave 한 벌 — 번호 변경 잇기 → 터미널 자료로 EDI 고침 → 검산 틀린 번호 뺌).
      const _eg = ediGateForSave(allCns, { records: sec.records || {}, completed: sec.completed || {}, plan: mode === 'loading' ? termPlanLoadOf(voyage) : null, mode, file: rawMeta.fileName || '' });
      await fbSaveEdiContainers(voyageKey, mode, _eg.map);
      logWork('EDI 재처리', { voyageKey, mode });
      if (Object.keys(_eg.ckBad).length) await fbMergeCkBad(voyageKey, mode, _eg.ckBad);
      if (Object.keys(_eg.cancelSusp || {}).length) await fbMergeCancelSusp(voyageKey, mode, _eg.cancelSusp);
      setStatus(`✅ 재처리 완료 — ${messages.join(', ')}\n검수 입력 데이터(실번호 등)는 보존됨`
        + (_eg.termFixes.length ? `\n🛠 터미널 자료로 EDI 고침 ${_eg.termFixes.length}대` : '')
        + (Object.keys(_eg.ckBad).length ? `\n⛔ 검산 틀림 ${Object.keys(_eg.ckBad).length}대 — 세는 컨에서 뺌: ${Object.keys(_eg.ckBad).join(', ')}` : ''));
    } catch (e) {
      setStatus(`❌ 재처리 실패: ${e?.message || e}`);
    }
  };

  const _handleEdiUploadCore = async (files) => {
    if (!files || files.length === 0) return;
    setStatus(`${files.length}개 파일 처리 중...`);
    const results = [];
    let allCns = {};
    let shipInfo = null;          // EDI에서 추출한 선박 정보
    let allEdiContainers = [];    // 베이 분석용 (평택 필터 X 전체)
    let prevStruct = null;        // 기존 학습된 구조

    // M4.4: .def 파일 분리 처리 — 컨테이너 데이터 없음, 베이사전만 등록
    // M6.14: STOWAGE PDF도 분리 처리 — Gemini Vision으로 베이 구조 추출
    const defFiles = [];
    const stowagePdfFiles = [];  // M6.14
    const ediCandidates = [];
    for (const file of Array.from(files)) {
      const isDefByExt = /\.def$/i.test(file.name);
      if (isDefByExt) {
        defFiles.push(file);
        continue;
      }
      // 매직 바이트로 .def 추가 검사 (확장자 다른 경우 대비)
      try {
        const head = await file.slice(0, 21).arrayBuffer();
        const headBytes = new Uint8Array(head);
        if (isCaspDefFile(headBytes)) {
          defFiles.push(file);
          continue;
        }
      } catch (e) { console.warn('[파일판별] .def 매직바이트 검사 실패 — 일반 파일로 계속 진행:', file.name, e); }  // V9.57: 조용한 실패 금지

      // M6.14a (핫픽스): 파일명 키워드만으로 즉시 판별 — PDF.js 텍스트 추출 안 함
      //   이유: 양하 리스트 PDF(50+페이지)에서 extractPdfText가 수십 초 블로킹 → 먹통 현상
      //   STOWAGE PDF는 파일명에 STOWAGE/LOAD/PLAN/답안지 키워드 사용 권장
      //   파일명 매칭 안 되면 별도 [📄 STOWAGE PDF 등록] 버튼으로 명시적 처리
      const isPdfByExt = /\.pdf$/i.test(file.name);
      if (isPdfByExt) {
        try {
          const { isStowagePdf } = await import('../mixerUpload.js');
          if (isStowagePdf(file.name)) {
            stowagePdfFiles.push(file);
            continue;
          }
        } catch (e) {
          // 판별 실패 → 일반 EDI 후보로 진행
        }
      }

      ediCandidates.push(file);
    }

    // M6.14: STOWAGE PDF 처리 — 첫 번째 파일만 모달로 열기 (사용자 검토)
    //   여러 PDF면 사용자가 하나씩 처리하도록 (정확성 우선)
    if (stowagePdfFiles.length > 0) {
      setStowagePdfFile(stowagePdfFiles[0]);
      if (stowagePdfFiles.length > 1) {
        results.push(`📄 STOWAGE PDF ${stowagePdfFiles.length}개 검출 — 첫 번째 처리 후 나머지는 다시 업로드해주세요`);
      } else {
        results.push(`📄 STOWAGE PDF 자동 분석 시작: ${stowagePdfFiles[0].name}`);
      }
    }

    // .def 파일 먼저 처리 (베이사전 등록)
    for (const file of defFiles) {
      try {
        const buf = await file.arrayBuffer();
        const bytes = new Uint8Array(buf);
        const analysis = analyzeDefFile(bytes);
        const entry = analysisToBayDictEntry(analysis, file.name);
        // 1단계: localStorage 저장 (기존)
        const saved = addToUserBayDict(entry);
        // M5.88: 2단계 — Firebase에도 동시 저장 (모든 검수원 공유)
        let fbSaved = false;
        try {
          const { fbSaveShipBayDict } = await import('../firebase.js');
          fbSaved = await fbSaveShipBayDict(entry.code, {
            ...entry,
            source: 'def-upload',
            _inspector: inspector || '',
          });
        } catch (e) {
          console.warn('[M5.88] Firebase 베이사전 저장 실패:', e);
        }
        if (saved || fbSaved) logWork('베이사전 올리기', { voyageKey, mode: '' });
        const verifiedMark = saved ? '✅' : '⚠️';
        const fbMark = fbSaved ? '☁' : '';
        results.push(
          `${verifiedMark} 📚 ${file.name}: ${analysis.header.vesselName} — ` +
          `${analysis.bayCount}개 베이, ${analysis.structure.sectionCount}섹션 ` +
          `(트리오 ${analysis.structure.trios.length}, 단독 ${analysis.structure.standalone.length}) ` +
          `→ 베이사전 등록${saved ? '됨' : ' 실패'}${fbMark ? ` ${fbMark} 클라우드 동기화` : ''}`
        );
      } catch (e) {
        results.push(`❌ ${file.name} (.def): ${e.message}`);
      }
    }

    // M5.11: EDI 원본 텍스트 누적 — 미래 [🔄 자료 재처리]를 위한 보관
    const rawEdiTexts = [];
    const rawEdiFileNames = [];

    // M7.14: 선박 통계용 평택분 누적 (화면 mode 의존 제거 — EDI 자동 판정 기준)
    //   양하/선적 한쪽만 0으로 박히던 버그 root cause: fbAddShipStats가 화면 mode + 전체 대수(통과 포함)를 썼음.
    //   여기서 EDI 내용으로 판정한 ediKind 기준 평택(PTK)분만 양/적하로 따로 누적.
    let statDischargePtk = 0;
    let statLoadingPtk = 0;

    for (const file of ediCandidates) {
      try {
        const text = await file.text();
        // M5.11: 원본 보관 (BAPLIE/ASC 모두)
        rawEdiTexts.push(text);
        rawEdiFileNames.push(file.name);
        const isAsc = /\.asc$/i.test(file.name) || isAscHead(text.slice(0, 64));   // 5.65: TXT 로 온 ASC 머리 — 한꺼번에 놓는 칸이 EDI 칸으로 보낸 것과 같은 판정(autoRegApi 한 벌)
        const r = isAsc ? parseAscFile(text) : parseBAPLIE(text);
        const total = r.containers.length;
        let _shipV = { bad: '', basis: '', note: '', keepName: false };   // 4.55-02: «다른 선박 EDI» 판정 결과 — 가드 뒤(알림 줄·저장 이름)에서도 쓴다

        // ===== V8.24-03: 다른 선박/항차 EDI 차단 (사용자 확정 2026-06-24) =====
        //   다른 배 EDI나 항차 안 맞는 EDI를 넣어도 경고 없이 적용되던 위험 버그 차단.
        //   선박: 콜사인(확실) 우선, 없으면 '진짜 선박명'끼리만 비교(코드형 쓰레기값 CNYNT 등은 비교 제외).
        //   항차: 양하 EDI는 voy_d, 선적 EDI는 voy_l 과 대조(평택분 기준 ediKind 자동판정).
        //         항차 안 맞으면 적용 안 함 — 평택분 있으면 "파일명 항차 고쳐 재등록" 유도, 없으면 다른 항차로 차단.
        {
          const _norm = (x) => String(x || '').toUpperCase().replace(/[\s\-_.]/g, '');
          const _voyCs = _norm(voyage.info.callsign), _ediCs = _norm(r.callsign);
          const _voyNm = _norm(voyage.info.vslFull), _ediNm = _norm(r.vsl);
          // 4.55-02: «다른 선박 EDI» 판정 한 벌(utils.ediShipVerdict) — 항차 콜사인이 비어 있으면 선박 사전 콜사인으로
          //   같은 배를 확정하고, 선박명은 앞 5글자 + 한 글자 오타까지 같은 배로 본다(NSDC2611S «STASRHIP DRACO»가 막혔던 건).
          _shipV = ediShipVerdict(voyage.info, shipIdentityOf(voyage.info), r);
          if (_shipV.bad) {
            results.push(`⛔ ${file.name}: 다른 선박 EDI (${_shipV.bad}) — 적용 안 함. 이 항차(${voyage.info.vsl}) 자료가 맞는지 확인하세요.`);
            continue;
          }
          let _podPtk = 0, _polPtk = 0;
          r.containers.forEach((c) => { if (isPyeongtaekPort(c.pod)) _podPtk++; if (isPyeongtaekPort(c.pol)) _polPtk++; });
          const _ediKind = _podPtk > _polPtk ? 'discharge' : _polPtk > _podPtk ? 'loading' : mode;
          let _regVoy = _ediKind === 'discharge' ? voyage.info.voy_d : voyage.info.voy_l;
          // V9.57: 수집기 자동등록 항차는 voy_d/voy_l이 비어 있어 항차 대조를 통째로 건너뛰고
          //   무검증 통과하던 구멍. 등록값이 없으면 Firebase 키({VSL}_{VOY} — HomePage handleCreate와
          //   수집기가 같은 구조)의 마지막 '_' 뒤 항차를 추출해 그것과 대조한다.
          let _regVoyFromKey = false;
          if (!_regVoy && typeof voyageKey === 'string' && voyageKey.includes('_')) {
            const _kv = voyageKey.slice(voyageKey.lastIndexOf('_') + 1).trim();
            if (_kv) { _regVoy = _kv; _regVoyFromKey = true; }
          }
          // V8.28: 항차 비교를 '번호 기준'으로 — E/W/N/S 방향·앞0 무시. 인천 출발 선박은 선사가 왕복을
          //   한 항차(예 0529W)로 표기해 평택 양하분도 그 번호로 온다. leg는 위에서 내용(POD/POL)으로 이미
          //   확정했으니 같은 번호면 통과(0529==0529), 번호가 다르면(0530 vs 0529) 그대로 차단.
          if (_regVoy && r.voy && voyCore(r.voy) !== voyCore(_regVoy)) {   // 4.87-10: 지역 클로저 대신 utils voyCore(식이 글자 그대로 같다)
            const _leg = _ediKind === 'discharge' ? '양하' : '선적';
            const _ptkLeg = _ediKind === 'discharge' ? _podPtk : _polPtk;
            // V8.29: 인천발 선박은 평택 항차가 한 항차 낮게·방향이 바뀔 수 있다(사용자 확정).
            //   콜사인이 같고 EDI에 평택분이 있으면 즉시 차단 대신 경고 모달로 사용자가
            //   등록 항차 흡수 여부를 결정. 콜사인 비교 불가하거나 평택분 없으면 기존대로 차단.
            // V9.05-03: 흡수 모달 트리거 확대 — 콜사인 비교 불가 시 모달 없이 즉시 차단되던 버그.
            //   실측 두 갈래: (a) DJCT 계열 EDI는 TDT 식별자가 '9891' 같은 숫자 코드라 콜사인 자체가 없음.
            //   (b) 자동등록(수집기) 항차 info에는 callsign이 아예 저장되지 않아 등록 측이 항상 공란.
            //   여기 도달 = 상단 선박 가드 통과(콜사인·선박명이 '비교 가능한데 다른' EDI는 이미 차단됨)
            //   → 불일치 증거 없음. 평택분이 있으면 식별 근거를 문구로 보여주고 사용자가 결정한다.
            const _csComparable = _voyCs && _ediCs;   // V9.57: 행번호 정정 — 위 선박 가드(_voyCs·_ediCs 계산부, 종전 '1596행' 주석은 옛 위치)
            // V9.39: **IMO도 식별 근거로 쓴다.** SKR·동진 계열 EDI는 콜사인이 없고 IMO만 있어
            //   종전엔 근거가 '비교 불가'로 떨어져, 실제로는 같은 배라는 증거가 있는데도
            //   검수사가 맨눈으로 확인해야 했다. 차단 로직은 건드리지 않는다 — 문구(근거)만 정확해진다.
            const _voyImo = String(voyage.info.imo || '').replace(/\D/g, '');
            const _ediImo = String(r.imo || '').replace(/\D/g, '');
            const _imoSame = !!(_voyImo && _ediImo && _voyImo === _ediImo);
            const _idBasis = _csComparable ? `같은 배 (콜사인 ${voyage.info.callsign})`
              : _shipV.basis === 'callsign' ? `같은 배 (콜사인 ${r.callsign} — 선박 사전)`
              : _imoSame ? `같은 배 (IMO ${_ediImo})`
              : _shipV.basis === 'nameTypo' ? `선박명 한 글자 차이로 같은 배로 봄 (EDI ${r.vsl} ↔ 등록 ${voyage.info.vslFull})`
              : (_voyNm && _ediNm) ? `선박명 대조 통과 (${r.vsl})`
              : `⚠ 선박 식별자 비교 불가 — EDI 선박 '${r.vsl || '미상'}'이 이 배가 맞는지 직접 확인하세요`;
            if (_ptkLeg > 0) {
              const _absorb = await askChoice({
                title: '항차 번호가 다릅니다',
                description:
                  `인천발 선박은 평택 항차가 한 항차 낮게, 방향이 바뀔 수 있습니다.\n\n` +
                  `EDI 항차 ${r.voy} ↔ 등록 ${_leg} 항차 ${_regVoy}${_regVoyFromKey ? ' (항차 키에서 추출)' : ''}\n` +
                  `${_idBasis}\n` +
                  `EDI에 평택 ${_leg}분 ${_ptkLeg}대 있음\n\n` +
                  `등록 항차 ${_regVoy} 로 흡수할까요?`,
                options: [
                  { key: 'absorb', label: `✅ ${_regVoy} 로 흡수`, desc: '같은 입항으로 보고 이 항차에 적용', recommended: true },
                  { key: 'skip', label: '⛔ 적용 안 함', desc: '다른 항차 자료 — 넣지 않음' },
                ],
              });
              if (_absorb !== 'absorb') {
                results.push(`⛔ ${file.name}: 항차 불일치 — EDI ${r.voy} ≠ 등록 ${_leg} ${_regVoy}, 사용자가 적용 안 함 선택.`);
                continue;
              }
              results.push(`🔀 ${file.name}: 인천발 항차 오프셋 — EDI ${r.voy} 를 등록 ${_leg} 항차 ${_regVoy} 로 흡수 (${_csComparable ? `콜사인 ${voyage.info.callsign} 일치` : '사용자 확인'}, 평택 ${_ptkLeg}대).`);
              // 흡수: 가드 통과 (아래 정상 병합 흐름 진입)
              // V9.05-03: 콜사인 비교 불가+평택분 있음의 옛 즉시 차단 분기는 모달로 대체(위).
            } else if (_csComparable || _imoSame) {
              // V9.57: 평택분 0이어도 콜사인·IMO가 같은 배면 즉시 차단하지 않고 사용자 판단(흡수 모달).
              //   여기 도달 = 상단 선박 가드 통과 → 콜사인이 둘 다 있으면 이미 일치한 것.
              //   통과 화물뿐인 EDI일 수 있으므로 기본 권장은 '적용 안 함'.
              const _absorb0 = await askChoice({
                title: '항차 번호가 다릅니다',
                description:
                  `EDI 항차 ${r.voy} ↔ 등록 ${_leg} 항차 ${_regVoy}${_regVoyFromKey ? ' (항차 키에서 추출)' : ''}\n` +
                  `${_idBasis}\n` +
                  `⚠ EDI에 평택 ${_leg}분 없음 — 다른 항차(통과 화물) 자료일 수 있습니다\n\n` +
                  `그래도 등록 항차 ${_regVoy} 로 흡수할까요?`,
                options: [
                  { key: 'absorb', label: `✅ ${_regVoy} 로 흡수`, desc: '같은 입항으로 보고 이 항차에 적용' },
                  { key: 'skip', label: '⛔ 적용 안 함', desc: '다른 항차 자료 — 넣지 않음', recommended: true },
                ],
              });
              if (_absorb0 !== 'absorb') {
                results.push(`⛔ ${file.name}: 항차 불일치 — EDI ${r.voy} ≠ 등록 ${_leg} ${_regVoy}, 평택 ${_leg}분 없음, 사용자가 적용 안 함 선택.`);
                continue;
              }
              results.push(`🔀 ${file.name}: EDI ${r.voy} 를 등록 ${_leg} 항차 ${_regVoy} 로 흡수 (평택 ${_leg}분 없음, 같은 배 확인 후 사용자 결정).`);
            } else {
              results.push(`⛔ ${file.name}: 다른 항차 자료 — EDI 항차 ${r.voy} ≠ 등록 ${_leg} 항차 ${_regVoy}, 평택 ${_leg}분 없음 → 적용 안 함.`);
              continue;
            }
          }
        }
        // ===== 가드 끝 =====
        //  4.55-02: 막히지 않고 여기까지 온 EDI 만 알린다(항차 번호 확인에서 거절된 EDI 에 «적용합니다» 가 찍히지 않게).
        if (_shipV.note) results.push(`ℹ️ ${file.name}: ${_shipV.note}`);
        //  한 글자 오타로 받았으면 저장하는 선박명은 등록된 이름(keepName) — EDI 의 오타 이름이 선박 보관소·선박 사전에 들어가지 않게.
        const _storeVsl = (_shipV.keepName && voyage.info.vslFull) ? voyage.info.vslFull : r.vsl;

        // 선박 정보 추출 (첫 파일에서). M7.20: ASC도 처리 — 기존엔 BAPLIE만 추출해
        //   ASC로 올린 작업이 ships(선박 라이브러리/통계)에 누락되던 버그.
        if (!shipInfo) {
          if (isAsc) {
            // ASC는 TDT 없음 → parseAscFile의 $604 헤더값(vsl/voy/serviceCode) 사용.
            //   ASC엔 IMO 없으므로 식별키 = serviceCode > 선박명(공백제거). 콜사인 fallback과 동일 취지.
            const ascId = (r.serviceCode || '').toUpperCase().trim()
                       || (r.vsl ? r.vsl.toUpperCase().replace(/\s+/g, '') : '');
            if (ascId) {
              shipInfo = { imo: ascId, name: r.vsl || '', voyage: r.voy || '', callsign: (r.serviceCode || '').toUpperCase(), imoIsNumeric: false };
            }
          } else {
            shipInfo = extractShipInfo(text);
          }
          if (shipInfo && _shipV.keepName && voyage.info.vslFull) shipInfo = { ...shipInfo, name: voyage.info.vslFull };   // 4.55-02: 오타 이름을 선박 보관소(ships/)·학습 줄에 쓰지 않는다
          if (shipInfo) {
            try {
              prevStruct = await fbGetShipStructure(resolveShipKey(shipInfo.imo));   // V8.43: 별칭 → 정식 키
              if (prevStruct?.structure) {
                results.push(`📚 학습된 선박: ${shipInfo.name} (${shipInfo.imoIsNumeric ? 'IMO ' : ''}${shipInfo.imo}) — 이전 분석 ${prevStruct.voyages ? Object.keys(prevStruct.voyages).length : 0}개 항차`);
              } else {
                results.push(`🆕 새 선박: ${shipInfo.name} (${shipInfo.imoIsNumeric ? 'IMO ' : ''}${shipInfo.imo})`);
              }
            } catch (e) { console.warn('[선박 라이브러리] 이전 구조 조회 실패(학습 없이 계속 진행)', e); }  // V9.57: 조용한 실패 금지
          }
        }

        // 베이 분석용 전체 컨테이너 누적
        allEdiContainers.push(...r.containers);

        // M4.3 ★ 진짜 베이 누락 root cause fix
        //   이전 버그: 이 EDI 업로드 경로(VoyagePage 자체 업로드)에 평택 필터가 살아있었음
        //   M3.91 fix는 별도 경로에만 적용 → 이 경로는 여전히 평택 297대만 저장
        //   증상: 사용자님 보고 "새 EDI 업로드해도 297대만 보임" — 진짜 원인이 여기였음
        //   수정: 모든 컨 저장 + _mode 태그로 구분 (discharge/loading/transit)
        // M6.38: EDI 자체에서 양하/선적 자동 판정 — mode 화면 의존 제거 (자동화 원칙)
        //   사용자가 mode 잘못 선택하고 EDI 업로드해도 EDI 내용으로 자동 판정
        //   양하 EDI: POD가 PTK인 컨이 다수 (도착 항구가 평택)
        //   선적 EDI: POL이 PTK인 컨이 다수 (출발 항구가 평택)
        let podPtkTotal = 0;
        let polPtkTotal = 0;
        r.containers.forEach(c => {
          if (isPyeongtaekPort(c.pod)) podPtkTotal++;
          if (isPyeongtaekPort(c.pol)) polPtkTotal++;
        });
        const ediKind = podPtkTotal > polPtkTotal ? 'discharge'
                      : polPtkTotal > podPtkTotal ? 'loading'
                      : mode;  // 동률 — 화면 mode fallback

        let ptkCount = 0;
        r.containers.forEach(c => {
          const podPtk = isPyeongtaekPort(c.pod);
          const polPtk = isPyeongtaekPort(c.pol);
          let containerMode;
          if (ediKind === 'discharge') {
            if (podPtk) { containerMode = 'discharge'; ptkCount++; }
            else containerMode = 'transit';
          } else {
            if (polPtk) { containerMode = 'loading'; ptkCount++; }
            else containerMode = 'transit';
          }
          const key = c.cn && c.cn.length === 11 ? c.cn : `__SLOT_${c.bay}_${c.row}_${c.tier}`;
          allCns[key] = { ...c, iso_edi: String(c.iso || '').toUpperCase().trim(), _slotKey: key, _mode: containerMode };   // 3.47: EDI 제 칸 — 여기서 안 붙이면 fbSaveEdiContainers(전체 교체)가 수집기 것을 지운다
        });
        const ediKindLabel = ediKind === 'discharge' ? '양하' : '선적';
        // M7.14: 선박 통계용 — 이 파일의 평택분을 ediKind 기준으로 누적
        if (ediKind === 'discharge') statDischargePtk += ptkCount;
        else statLoadingPtk += ptkCount;
        results.push(`✅ ${file.name}: ${ediKindLabel} EDI 자동 판정 — 평택 ${ptkCount}대 (전체 ${total}, 통과 ${total - ptkCount}대 포함 저장)`);
        // 항차 정보 자동 보완
        // M5.87: callsign + vsl도 자동 저장 (EDI TDT 세그먼트에서 추출 → PORT-MIS 매칭 자동화)
        // M6.16: voy_d / voy_l 자동 저장
        // M6.38: ediKind 기준 — mode 화면 의존 제거
        if (r.vsl && r.voy) {
          const infoPatch = {
            etd: r.etd || voyage.info.etd || '',
            carrier: r.carrier || voyage.info.carrier || '',
          };
          // V9.57: 등록 항차 표기를 EDI 표기로 덮어쓰지 않는다 — 위 대조 가드에서 voyCore 동일
          //   (0패딩·방향 차이, 예 0529W vs 529W)로 통과했거나 사용자가 흡수한 EDI가 여기서
          //   voy_d/voy_l을 갈아치우면 Firebase 키({VSL}_{VOY})·목록 표기와 어긋난다.
          //   등록값이 비어 있을 때만 자동 보완한다. (utils voyCore/voyEq 승격은 팀F 진행 중 —
          //   가드가 핵심번호 불일치를 이미 차단/흡수 처리하므로 여기선 '빈 값만 채움'으로 충분)
          if (ediKind === 'discharge') {
            if (!voyage.info.voy_d) infoPatch.voy_d = r.voy;
          } else if (ediKind === 'loading') {
            if (!voyage.info.voy_l) infoPatch.voy_l = r.voy;
          }
          // M5.87: callsign 자동 저장 (EDI에서 새로 추출됐고 voyage.info에 없거나 다르면)
          if (r.callsign && r.callsign !== voyage.info.callsign) {
            infoPatch.callsign = r.callsign;
          }
          // M5.87: 풀네임 자동 저장 (베이사전 매칭 없어도 PORT-MIS 매칭 가능하게)
          if (r.vsl && r.vsl !== voyage.info.vsl && !voyage.info.vslFull) {
            infoPatch.vslFull = r.vsl;  // 별도 필드 (vsl은 사용자 입력 약자 유지)
          }
          await fbUpdateVoyageInfo(voyageKey, infoPatch);

          // M5.89: EDI에서 추출한 콜사인 + 풀네임으로 베이사전 자동 등록
          //   - 베이사전에 해당 약자(code) 없거나 콜사인이 비어있으면 등록
          //   - def는 베이 구조 / EDI는 콜사인+풀네임 → 보완 관계
          //   - 모든 검수원과 즉시 공유 (Firebase)
          // V7.30: 콜사인 없어도 선박명(r.vsl)이 있으면 사전 교정 (오염 콜사인 자동 정리).
          //   정상 EDI는 TDT 호출부호 칸이 비어 callsign='' 인 경우가 많음 → 선박명으로 교정.
          if ((r.callsign || r.vsl) && (r.vsl || r.carrier)) {
            try {
              const { fbSaveShipBayDict } = await import('../firebase.js');
              const code = (voyage.info.vsl || '').toUpperCase().replace(/\s+/g, '');
              if (code && code.length >= 2 && code.length <= 8) {
                const okReg = await fbSaveShipBayDict(code, {
                  code,
                  name: _storeVsl,
                  callsign: r.callsign || '',
                  source: 'edi-auto',
                  _inspector: inspector || '',
                });
                // 3.8-01 감사: 반환값을 버리고 «자동 등록»을 무조건 찍던 것 — 휴지통·권한으로 막혔으면 그렇게 말한다.
                results.push(okReg
                  ? `☁ ${file.name}: 베이사전 자동 등록 (${code} · ${r.callsign || '(콜사인없음)'} · ${_storeVsl})`
                  : `⚠ ${file.name}: 베이사전 자동 등록 안 됨 (${code} — 휴지통에 있거나 권한이 없습니다)`);
              }
            } catch (e) {
              console.warn('[M5.89] EDI 베이사전 자동 등록 실패:', e);
            }
          }
        }
      } catch (e) {
        results.push(`❌ ${file.name}: ${e.message}`);
      }
    }

    //  ★ 5.39 — EDI 들어오는 문(utils.ediGateForSave 한 벌 — 수집기 자동등록과 같은 순서): 번호 변경 잇기(리스트 prevCn) → 터미널 자료로 EDI 고침 → 검산 틀린 번호 뺌.
    let _ediCkBad = {}, _ediCancel = {};
    if (Object.keys(allCns).length > 0) {
      const _eg = ediGateForSave(allCns, { records: sec.records || {}, completed: sec.completed || {}, plan: mode === 'loading' ? termPlanLoadOf(voyage) : null, mode, file: rawEdiFileNames.join(', ') });
      allCns = _eg.map; _ediCkBad = _eg.ckBad; _ediCancel = _eg.cancelSusp || {};
      if (Object.keys(_ediCancel).length) results.push(`⚠ 계획·리스트에 없음(캔슬 의심) ${Object.keys(_ediCancel).length}대 — 대수에서 뺌: ${Object.keys(_ediCancel).slice(0, 8).join(', ')}`);
      if (_eg.linked.length) results.push(`🔁 선사 번호 변경 ${_eg.linked.length}대 — EDI 옛 번호 칸을 리스트 새 번호로 이음`);
      if (_eg.termFixes.length) results.push(`🛠 터미널 자료로 EDI 고침 ${_eg.termFixes.length}대 — ${_eg.termFixes.slice(0, 8).map((f) => `${f.from}→${f.to}`).join(', ')}`);
      if (Object.keys(_ediCkBad).length) results.push(`⛔ 검산 틀림 ${Object.keys(_ediCkBad).length}대 — 세는 컨에서 뺌: ${Object.keys(_ediCkBad).join(', ')}`);
    }
    if (Object.keys(allCns).length > 0) {
      const existing = sec.ediContainers || {};
      const existingCount = Object.keys(existing).length;
      const newCount = Object.keys(allCns).length;

      // M3.5.4-fix2: 기존 EDI 데이터 있으면 사용자에게 처리 방식 묻기
      // M3.74: window.prompt() → ChoiceModal (풀 너비 카드 버튼)
      if (existingCount > 0) {
        const overlap = Object.keys(allCns).filter(cn => existing[cn]).length;
        const onlyNew = newCount - overlap;
        const choice = await askChoice({
          title: '기존 EDI 데이터 처리',
          description:
            `기존 EDI: ${existingCount}대\n` +
            `새로 업로드: ${newCount}대 (중복 ${overlap}대, 신규 ${onlyNew}대)\n\n` +
            `어떻게 할까요?`,
          options: [
            {
              key: '1',
              label: '🔄 교체',
              desc: '기존 모두 삭제 후 새 것만',
              recommended: true,  // 같은 EDI 다시 올릴 때가 가장 흔함
            },
            {
              key: '2',
              label: '📥 추가 병합',
              desc: '중복은 새 값으로 덮어쓰기',
            },
            {
              key: '3',
              label: '➕ 신규만 추가',
              desc: '중복은 기존 유지',
            },
          ],
        });
        if (!choice) {
          setStatus('취소됨');
          if (ediRef.current) ediRef.current.value = '';
          return;
        }
        if (choice === '1') {
          // 교체: 기존 완전 삭제 후 새 것만
          await fbSaveEdiContainers(voyageKey, mode, allCns);
          results.push(`🔄 교체 완료: ${existingCount}대 → ${newCount}대`);
        } else if (choice === '2') {
          await fbSaveEdiContainers(voyageKey, mode, { ...existing, ...allCns });
          results.push(`📥 병합: 기존 ${existingCount}대 + 신규 ${onlyNew}대 (중복 ${overlap}대 덮어씀)`);
        } else if (choice === '3') {
          // 신규만 추가
          const onlyNewObj = {};
          Object.entries(allCns).forEach(([cn, c]) => {
            if (!existing[cn]) onlyNewObj[cn] = c;
          });
          await fbSaveEdiContainers(voyageKey, mode, { ...existing, ...onlyNewObj });
          results.push(`➕ 신규만 추가: ${Object.keys(onlyNewObj).length}대 (기존 ${existingCount}대 유지)`);
        }
      } else {
        // 기존 데이터 없으면 그냥 저장
        await fbSaveEdiContainers(voyageKey, mode, allCns);
      }
    }

    if (Object.keys(allCns).length) logWork('EDI 올리기', { voyageKey, mode });   // 5.66: 여기까지 왔으면 저장됐다(취소·실패는 위에서 돌아섰다)
    if (Object.keys(_ediCkBad).length) {
      try { await fbMergeCkBad(voyageKey, mode, _ediCkBad); }
      catch (e) { results.push(`⚠ 검산 틀림 기록을 못 적었어요 — ${e?.message || e}`); }
    }
    if (Object.keys(_ediCancel).length) {
      try { await fbMergeCancelSusp(voyageKey, mode, _ediCancel); }
      catch (e) { results.push(`⚠ 캔슬 의심 기록을 못 적었어요 — ${e?.message || e}`); }
    }
    // M5.11: EDI 원본 텍스트 보관 (미래 [🔄 자료 재처리]에 사용)
    //   여러 파일 합쳐서 단일 텍스트로 저장 (구분자: \n----- FILE: ... -----\n)
    if (rawEdiTexts.length > 0) {
      try {
        const combined = rawEdiTexts.map((t, i) =>
          `----- FILE: ${rawEdiFileNames[i]} -----\n${t}`
        ).join('\n\n');
        await fbSaveEdiRaw(voyageKey, mode, combined, {
          fileName: rawEdiFileNames.join(', '),
          parserVersion: 'M5.11',
        });
        results.push(`💾 EDI 원본 자동 보관됨 (${(combined.length / 1024).toFixed(1)}KB)`);
      } catch (e) {
        // 원본 저장 실패해도 메인 흐름엔 영향 없음
        console.warn('EDI raw save failed:', e);
      }
    }

    // 선박 구조 분석 + 저장 (전체 컨테이너 기반, 평택 필터 X)
    if (shipInfo && allEdiContainers.length > 0) {
      try {
        const baseStruct = analyzeShipStructure(allEdiContainers);

        // M3.90: 베이사전(.def 파일 기반) 자동 매칭
        const newStruct = augmentStructureWithBayDict(baseStruct, shipInfo.imo, shipInfo.name);
        if (newStruct.bayDictApplied) {
          results.push(`📚 베이사전 매칭: ${shipInfo.name} (${shipInfo.imo}) - .def 데이터 적용됨`);
        }

        const cmp = compareStructures(prevStruct?.structure, newStruct);
        if (cmp.isFirst) {
          results.push(`📊 선박 구조 학습: 베이 ${newStruct.bay_count}개, 짝꿍 ${Object.keys(newStruct.pairs).length / 2}쌍, 단독 ${newStruct.singles.length}개`);
        } else if (cmp.hasChanges) {
          results.push(`📊 선박 구조 업데이트: ${cmp.changes.join(' / ')}`);
        } else {
          results.push(`📊 선박 구조 일치 (이전 분석과 동일)`);
        }
        // 저장
        // V8.43: ships/{키} 저장은 정식 키로 통일 — BAPLIE/ASC 경로가 같은 배를
        //   다른 키(콜사인 vs 약자/서비스코드)로 갈라 보관소에 중복 표시되던 버그 방지.
        const shipStoreKey = resolveShipKey(shipInfo.imo);
        await fbSaveShipStructure(shipStoreKey, {
          imo: shipInfo.imo,
          name: shipInfo.name,
          structure: newStruct,
        });
        await fbAddShipVoyage(shipStoreKey, voyageKey, {
          voy: shipInfo.voyage,
          // V8.84: 항차 등록 정보의 양하/선적 항차를 보관소 기록에도 — 빈값은 제외(기존 값 보존).
          ...(voyage?.info?.voy_d ? { voy_d: voyage.info.voy_d } : {}),
          ...(voyage?.info?.voy_l ? { voy_l: voyage.info.voy_l } : {}),
          vsl: shipInfo.name,
          mode,
          container_count: allEdiContainers.length,
          ptk_count: Object.keys(allCns).length,
          // M7.15: 항차별 평택 양/적하 대수. _uploadKind로 이번 올린 mode만 덮어쓰기.
          discharge_ptk: statDischargePtk,
          loading_ptk: statLoadingPtk,
          // 이번 업로드에 포함된 mode (값이 집계된 쪽). 둘 다면 'both'.
          _uploadKind: (statDischargePtk > 0 && statLoadingPtk > 0) ? 'both'
                     : statDischargePtk > 0 ? 'discharge'
                     : statLoadingPtk > 0 ? 'loading'
                     : mode,   // 1.55-01: ediKind는 업로드 루프 블록 지역변수 — 여기서 ReferenceError(평택분 0 업로드에서만 발현). 동률 fallback과 같은 mode 사용
          analyzed_by: inspector || '',   // M6.15: EDI 업로드한 검수원
        });
        // M7.15: stats는 voyages에서 합산만 (fbAddShipVoyage가 기록 전담)
        await fbAddShipStats(shipStoreKey, {}, voyageKey);
      } catch (e) {
        console.error('Ship structure save failed:', e);
      }
    }

    // M4.4: .def만 업로드한 경우와 EDI도 같이 한 경우 모두 적절히 표시
    let summary;
    const cnCount = Object.keys(allCns).length;
    const defCount = defFiles.length;
    if (cnCount > 0 && defCount > 0) {
      summary = `\n\n총 평택 대상: ${cnCount}대 · 베이사전 등록: ${defCount}척`;
    } else if (cnCount > 0) {
      summary = `\n\n총 평택 대상: ${cnCount}대`;
    } else if (defCount > 0) {
      summary = `\n\n📚 베이사전 등록: ${defCount}척 (다음 EDI 업로드 시 자동 매칭)`;
    } else {
      summary = '';
    }
    setStatus(results.join('\n') + summary);
    if (ediRef.current) ediRef.current.value = '';
  };
  //  3.60-19 (감사 M1·2차 시뮬 2): 업로드가 던지면(조회만 문지기·저장 실패) «처리 중…» 이 남지 않게 — 실패를 상태 글로 말한다.
  const handleEdiUpload = async (files) => { try { await _handleEdiUploadCore(files); } catch (e) { console.error('[EDI 업로드] 실패:', e); setStatus(`❌ EDI 업로드 실패 — ${e && e.message ? e.message : e}`); } };

  const handleListUpload = async (files) => {
    if (!files || files.length === 0) return;

    // M3.5.4-fix2: 기존 리스트 데이터 있으면 사용자에게 묻기
    // M3.74: window.prompt() → ChoiceModal
    const existing = sec.records || {};
    const existingCount = Object.keys(existing).length;
    let startMap = { ...existing };
    let skipExisting = false;
    //  ★ 3.50-02: 올린 것이 전부 캔슬 리스트면 «교체/병합» 을 묻지 않는다 — 교체를 고르면 빼는 대상(기존 리스트)이 사라져 리스트가 통째로 비기 때문이다.
    const _allCancel = Array.from(files).every((f) => isCancelListName(f.name));
    let _cancelRemoved = 0;   // 캔슬 리스트로 뺀 대수(전부 캔슬이면 이것이 0 일 때 저장하지 않는다)
    let startMapReplaced = false;   // 3.50-02: «교체» 를 골랐는가 — 새 컨 0 이면 빈 리스트를 쓰지 않는다
    if (existingCount > 0 && !_allCancel) {
      const choice = await askChoice({
        title: '기존 리스트 데이터 처리',
        description: `기존 리스트: ${existingCount}대\n\n어떻게 할까요?`,
        options: [
          {
            key: '1',
            label: '🔄 교체',
            desc: '기존 모두 삭제 후 새 것만',
            recommended: true,
          },
          {
            key: '2',
            label: '📥 추가 병합',
            desc: '중복은 새 값으로 덮어쓰기',
          },
          {
            key: '3',
            label: '➕ 신규만 추가',
            desc: '중복은 기존 유지',
          },
        ],
      });
      if (!choice) {
        setStatus('취소됨');
        if (listRef.current) listRef.current.value = '';
        return;
      }
      if (choice === '1') {
        startMap = {};  // 교체: 기존 비우고 시작
        startMapReplaced = true;
      }
      // 신규만 모드는 cn별 처리 시 기존 값 보존
      skipExisting = choice === '3';
    }

    setStatus(`${files.length}개 파일 처리 중...`);
    const results = [];
    let cnMap = startMap;
    let added = 0;
    const _upCns = new Set();   // 5.39: 이번에 올린 파일에 든 번호 — 리스트 개정 잇기(listGateForSave)가 «새 판»으로 본다

    // M3.5.3: PDF/사진 자동 분기 (mixerUpload 모듈 활용)
    // V9.32: 동적 import 실패를 삼키지 않는다 — 새 버전 배포 후 캐시가 옛 청크를 가리키면
    //   여기서 예외가 나고 함수가 조용히 죽어 화면이 "처리 중"에서 영영 멈춘다(사용자 신고 2026-07-31,
    //   OBWH 2702W). 실패하면 이유를 화면에 띄우고 새로고침을 안내한다.
    let detectFileType, extractPdfText, parsePdfContainers, ocrImageContainers, resolveAiKey;
    try {
      ({ detectFileType, extractPdfText, parsePdfContainers, ocrImageContainers } = await import('../mixerUpload.js'));
      ({ resolveAiKey } = await import('../gemini.js'));   // 3.43: 공용 키(검수사 부담) → 개인 키
    } catch (impErr) {
      setStatus(`❌ 업로드 모듈을 불러오지 못했습니다 — 앱이 새 버전으로 갱신되었습니다.\n화면을 새로고침한 뒤 다시 올려 주세요.\n(${impErr?.message || impErr})`);
      if (listRef.current) listRef.current.value = '';
      return;
    }
    const geminiKey = await resolveAiKey();   // 3.43: 공용 키 → 개인 키

    //  3.50-02: 일반 리스트를 먼저, 캔슬 리스트를 나중에 — 섞어 올렸을 때 대화상자 순서에 따라 캔슬이 먼저 돌아 «이미 빠짐» 이 되고 뒤 리스트가 도로 넣는 것을 막는다(감사 지적).
    const _ordered = Array.from(files).sort((a, b) => (isCancelListName(a.name) ? 1 : 0) - (isCancelListName(b.name) ? 1 : 0));
    for (const file of _ordered) {
      try {
        if (cancelListKind(file.name) === 'mixed') {   // 캔슬·추가 한 파일 — 앱은 시트를 못 가른다
          results.push(`ℹ️ ${file.name}: 캔슬·추가 혼합 리스트 — 앱에서 처리하지 않습니다(수집기가 취소·추가를 갈라 적고, 캔슬만 든 파일을 올리면 뺍니다)`);
          continue;
        }
        const ftype = await detectFileType(file);
        let records = [];

        if (ftype === 'pdf') {
          // PDF 처리
          setStatus(`📄 ${file.name} PDF 분석 중...`);
          const text = await extractPdfText(file);
          const parsed = parsePdfContainers(text);
          records = Object.values(parsed.containers || {});
          if (records.length === 0) {
            results.push(`❌ ${file.name}: PDF에서 컨번호 인식 실패`);
            continue;
          }
        } else if (ftype === 'image') {
          // 사진 OCR
          setStatus(`📷 ${file.name} 사진 분석 중 (Gemini Vision)...`);
          if (!geminiKey) {
            results.push(`❌ ${file.name}: Gemini API 키 없음 (🔑 관리자에게 알려 주세요)`);
            continue;
          }
          try {
            const parsed = await ocrImageContainers(file, geminiKey);
            records = Object.values(parsed.containers || {});
            if (records.length === 0) {
              results.push(`❌ ${file.name}: 사진에서 컨번호 인식 실패 (선명한 사진 권장)`);
              continue;
            }
          } catch (e) {
            results.push(`❌ ${file.name} 사진 OCR 실패: ${e.message}`);
            continue;
          }
        } else {
          // 엑셀/CSV (기존 로직)
          const buf = await file.arrayBuffer();
          // V9.22: RZOR 덱 스토우지 플랜(rzdf_ship_*.xls, 시트 A~E-DECK) 감지 → 플랜으로 저장(리스트 아님)
          //   V9.31: 파일명이 rzdf_ 이거나 RZOR 선박일 때만 검사한다. 종전엔 모든 리스트 파일을
          //   cellStyles:true(스타일 전체 파싱)로 통째 읽어 — 큰 CLL(OBWH 2702W 등)에서 업로드가
          //   "처리 중"에서 수 분간 멈춘 것처럼 보였다(사용자 신고 2026-07-31). 무관한 파일엔 건너뛴다.
          //   3.67: 검수사 STOWAGE PLAN(마감텔리 PLAN.xlsx 양식) 도 덱플랜이다 — 선적 탭에서 올리면 loading/stowagePlan 이 된다.
          const _mayBeDeckPlan = /rzdf|deck|stowage|plan\.xlsx$/i.test(file.name) ||
            /RZOR|RIZHAO/i.test(`${voyage?.info?.vsl || ''} ${voyageKey || ''}`);   // 3.67: 선박명은 «RIZHAO ORIENT» 라 RZOR 만 보면 늘 거짓이었다(감사 지적)
          let _deckPlanStop = false;   // 3.67: 덱플랜으로 감지됐는데 0대면 리스트로 흘리지 않는다(선적 리스트에 컨이 섞인다)
          try {
            if (!_mayBeDeckPlan) throw new Error('skip-deckplan');
            const XLSX0 = await loadSheetJS();
            const wb0 = XLSX0.read(new Uint8Array(buf.slice(0)), { type: 'array', cellStyles: true });   // V9.22-02: 회색(불가) 구역 구분
            if (isDeckPlanWorkbook(wb0)) {
              const plan0 = parseDeckPlanWorkbook(wb0, XLSX0);
              if (plan0.total > 0) {
                // 3.67: 검수사 STOWAGE PLAN 은 선적 그림이다 — 양하 탭에서 올려도 loading 노드로 간다(선사 rzdf 를 소리 없이 덮지 않는다, 감사 지적).
                const _tgtMode = plan0._fmt === 'checker' ? 'loading' : mode;
                await fbSetStowagePlan(voyageKey, _tgtMode, plan0);
                logWork('덱 플랜 올리기', { voyageKey, mode: _tgtMode });
                results.push(`✅ 🗺 ${file.name}: ${_tgtMode === 'loading' ? '선적' : '양하'} 덱 플랜 ${plan0.decks.map(d => `${d.deck}${d.slots.length}`).join('/')} = ${plan0.total}대${_tgtMode !== mode ? ' (검수사 STOWAGE PLAN 은 선적 탭 그림이라 선적에 저장했습니다)' : ''}`);
                continue;
              }
              _deckPlanStop = true;
              results.push(`❌ 🗺 ${file.name}: 덱 플랜 양식인데 컨을 한 대도 못 읽었습니다 — 리스트로 넣지 않았습니다(양식 확인)`);
            }
          } catch (e0) { if (e0 && e0.viewOnly) throw e0; /* 덱 플랜 아님 → 리스트 흐름 계속 (3.60-19: 조회만 거부는 삼키지 않는다 — 감사 M2) */ }
          if (_deckPlanStop) continue;
          const parseResult = await parseListExcel(buf);
          records = parseResult.records || [];
          if (records.length === 0) {
            if (/cbf|booking|bkg|confirm/i.test(file.name)) {
              results.push(`ℹ️ ${file.name}: 예약 양식 (Booking) — 컨번호 없음, 정상`);
            } else {
              results.push(`❌ ${file.name}: 컨번호 인식 실패 (양식 확인 필요)`);
            }
            continue;
          }
        }

        //  ★ 3.50-02 (검수사 «켄슬 리스트를 받아 놓고도 왜 캔슬을 안시키고» · «선적 13개 캔슬»): 캔슬 리스트는 **빼라는 목록**이다 —
        //    더하지 않고 그 컨번호를 리스트에서 뺀다(판정·제거는 utils 한 벌 isCancelListName·removeCancelledFromMap). 실측 SWSP 2609S 13대.
        if (isCancelListName(file.name)) {
          const _cns = records.map((r) => r.cn).filter(Boolean);
          const _cur = Object.keys(cnMap).length;
          const _hit = _cns.filter((cn) => cnMap[String(cn || '').replace(/[\s-]/g, '').toUpperCase()]).length;
          //  파일명만 보고 빼는 일이라 한 번 묻는다 — 절반 넘게 빠지면 «취소 리스트가 맞는지» 를 같이 묻는다(취소를 반영한 최종본을 잘못 올린 경우).
          const _half = _cur > 0 && _hit * 2 >= _cur;
          const ok = window.confirm(`🚫 캔슬 리스트로 읽었습니다 — ${file.name}\n\n취소 ${_cns.length}대 중 현재 ${mode === 'discharge' ? '양하' : '선적'} 리스트(${_cur}대)에 있는 ${_hit}대를 리스트에서 뺍니다.` +
            (_half ? '\n\n⚠ 리스트의 절반 이상이 빠집니다 — 취소 리스트가 맞습니까? (취소를 반영한 최종 리스트라면 [취소]를 누르고 파일 이름에서 «캔슬·취소» 를 빼서 올리세요)' : '') + '\n\n진행하시겠습니까?');
          if (!ok) { results.push(`↩ ${file.name}: 캔슬 리스트 처리 취소(아무것도 빼지 않음)`); continue; }
          const { removed, notFound } = removeCancelledFromMap(cnMap, _cns);
          _cancelRemoved += removed.length;
          results.push(`🚫 캔슬 리스트 ${file.name}: 취소 ${_cns.length}대 — 리스트에서 ${removed.length}대 뺌` +
            (notFound.length ? (removed.length ? ` · ${notFound.length}대는 리스트에 없었음(이미 빠짐)` : ` · ${notFound.length}대 전부 이 리스트에 없음(이미 반영된 리스트이거나 양하/선적 탭이 다를 수 있음)`) : ''));
          continue;
        }
        // 공통: cnMap에 병합 (skipExisting이면 기존 컨번호는 건너뜀)
        // 2.06-10 (2719E 실측 — 검수사가 올린 세관 Excel 148건이 _source 공란): 인앱 업로드는 파일명을
        //   안 실어서, 세관리스트(Excel_타임스탬프)를 올려도 세관 기준 판정(sealIssuesOf hasCustoms)이
        //   인식 못 하고 «세관리스트를 첨부해 주세요»가 계속 떴다. 파일명을 _source 로 싣는다 —
        //   fbSaveListRecords 가 이걸로 sl_src(채택 씰 출처)·sl_conflict 출처를 기록한다.
        const _fop = opFromListFileName(file.name);   // 3.60-21: 선사별 리스트는 파일 이름이 선사 — 리스트에 선사 칸이 없으면 이름으로
        for (const r of records) {
          if (!r.cn) continue;
          r._source = file.name;
          if (_fop && !(r.op && String(r.op).trim())) { r.op = _fop; r._opFromFile = true; }
          if (cnMap[r.cn]) {
            if (skipExisting) continue;  // 신규만 모드 → 기존 유지
            // M8.08: 스마트 병합 — 새 값(주로 세관리스트)이 비어있으면 기존 값(선사리스트) 보존.
            //   작업 순서 EDI→선사→세관: 세관이 마지막이라 온도(빈값)가 선사 온도를 덮던 문제.
            //   실번호는 더 완전한(긴) 쪽 유지 — 세관 20자 컷 vs 선사 완전값.
            const prev = cnMap[r.cn];
            const merged = { ...prev };
            for (const [k, v] of Object.entries(r)) {
              if (v === '' || v == null) continue;          // 빈 새 값은 기존 보존
              if (k === 'tmp' && (v === '' || r.tmp_missing)) continue;  // 빈 온도 보존
              if (k === 'op' && r._opFromFile && prev.op && String(prev.op).trim() && !prev._opFromFile) continue;   // 3.60-21 감사 M-2: 파일명 선사는 세관 선사부호·앞 파일의 선사를 덮지 않는다
              if (k === '_opFromFile' && prev.op && String(prev.op).trim() && !prev._opFromFile) continue;
              if (k === 'op' && !r._opFromFile) merged._opFromFile = false;   // 실제 선사 칸이 들어오면 파일명 표식을 지운다(감사 M-2b)
              merged[k] = v;
            }
            //  ★ 4.49 — 실번호 병합은 utils.mergeUploadSeal 한 벌(서로 다르면 둘 다 «다른 자료 실» · 큰 실은 세관 값 · 연막검사 smoke_seal449 가 실자료로 부른다).
            Object.assign(merged, mergeUploadSeal(prev, r, file.name));
            // 온도: 기존(선사)에 유효 온도 있으면 보존.
            const prevTmp = String(prev.tmp || '').trim();
            if (prevTmp && !prev.tmp_missing) { merged.tmp = prev.tmp; merged.tmp_missing = false; }
            merged._source = file.name;   // 2.06-10: 마지막으로 이 컨을 덮은 파일 — _source 의 정의 그대로
            cnMap[r.cn] = merged; _upCns.add(r.cn);
          } else {
            added++;
            cnMap[r.cn] = r; _upCns.add(r.cn);
          }
        }
        const typeLabel = ftype === 'pdf' ? '📄 PDF' : ftype === 'image' ? '📷 사진' : '📊 엑셀';
        results.push(`✅ ${typeLabel} ${file.name}: +${records.length}대`);
      } catch (e) {
        results.push(`❌ ${file.name}: ${e.message}`);
      }
    }

    // TallyOne 1.11: **반대 방향 리스트 배제** — 수동 업로드에도 같은 방어를 건다.
    //   자동등록(autoRegApi)만 막으면, 같은 폴더의 합본을 손으로 올렸을 때 그대로 합산된다.
    //   레코드의 POL/POD 로 반대 방향이 확정된 것만 뺀다(근거 없으면 유지). 뺐으면 화면에 알린다 —
    //   말없이 줄어들면 검수사가 리스트가 모자란 줄 알고 다시 올린다.
    // 2.08-13 (검수사 «세관 리스트를 선적카드에 등록시키는 오류»): 올린 파일의 방향을 POL/POD 로
    //   판정해 현재 탭과 다르면 **묻는다**. 양하분 = POD 평택 / 선적분 = POL 평택. 자동 이동은 하지 않는다
    //   (검수사 확정 없이 남의 섹션에 쓰면 더 큰 사고 — 확인 대화 후 진행/취소만).
    {
      const _vals = Object.values(cnMap);
      const _disN = _vals.filter(r => isPyeongtaekPort(r?.pod)).length;
      const _loaN = _vals.filter(r => isPyeongtaekPort(r?.pol)).length;
      const _guess = (_disN > _loaN * 2 && _disN >= 5) ? 'discharge'
        : (_loaN > _disN * 2 && _loaN >= 5) ? 'loading' : '';
      if (_guess && _guess !== mode) {
        const _kr = (m) => (m === 'discharge' ? '양하' : '선적');
        const ok = window.confirm(
          `⚠ 방향이 달라 보입니다\n\n올린 파일: ${_kr(_guess)}분 (평택 ${_guess === 'discharge' ? '양하(POD)' : '선적(POL)'} ${Math.max(_disN, _loaN)}대)\n` +
          `지금 화면: ${_kr(mode)} 탭\n\n이대로 ${_kr(mode)}에 등록하면 자료가 섞입니다.\n` +
          `취소하고 ${_kr(_guess)} 탭에서 올리시겠어요?\n\n[확인] 취소 · [취소] 그대로 진행`);
        if (ok) { setStatus(`↩ 등록 취소 — ${_kr(_guess)} 탭으로 이동해 다시 올려 주세요.`); if (listRef.current) listRef.current.value = ''; return; }
      }
    }
    const dirDropped = Object.keys(cnMap).filter(cn => isOppositeDirRecord(cnMap[cn], mode));
    dirDropped.forEach(cn => { delete cnMap[cn]; });
    if (dirDropped.length) {
      results.push(`↩️ ${mode === 'discharge' ? '선적' : '양하'} 리스트 ${dirDropped.length}대 제외 — ${mode === 'discharge' ? 'POL' : 'POD'}만 평택인 컨은 이 화면 몫이 아닙니다`);
    }
    //  ★ 5.31-02 (KKLC 2611N «다른 터미널까지 읽어 들입니다») — 배 전체 리스트의 타항분을 뺀다. 수집기 자동등록과 같은 기준(EDI 평택분)·한 벌 listOtherPortDrops.
    {
      const _oth = listOtherPortDrops(cnMap, mode, sec.ediContainers, sec.completed);
      if (_oth.length) {
        const _pc = {};
        _oth.forEach((cn) => { const p = String((mode === 'discharge' ? cnMap[cn].pod : cnMap[cn].pol) || '').toUpperCase(); _pc[p] = (_pc[p] || 0) + 1; delete cnMap[cn]; });
        results.push(`↩️ 다른 항구 ${_oth.length}대 제외 — ${Object.entries(_pc).sort((a, b) => b[1] - a[1]).map(([p, n]) => `${p} ${n}`).join(' · ')} (평택 ${mode === 'discharge' ? '양하' : '선적'}분만 남김)`);
      }
    }

    //  3.50-02(감사): «교체» 를 골랐는데 새로 들어온 컨이 0 이면(예약 양식·인식 실패·캔슬·추가 혼합 파일뿐) 빈 리스트를 통째로 쓰지 않는다.
    if (startMapReplaced && added === 0 && !_cancelRemoved) {
      setStatus(results.join('\n') + '\n\n새로 들어온 컨이 없어 기존 리스트를 교체하지 않았습니다.');
      if (listRef.current) listRef.current.value = '';
      return;
    }
    //  3.50-02: 캔슬 리스트만 올렸으면 새로 들어온 컨이 없다 — 기존 리스트 전부를 EDI 와 다시 대조하는 검토 모달(실측 SWSP 무게차 144건)을 띄우지 않고 곧장 저장한다.
    //    뺀 것이 없으면 저장도 하지 않는다(빈 리스트를 통째로 쓰는 일 방지 — 감사 지적).
    if (_allCancel) {
      if (!_cancelRemoved) { setStatus(results.join('\n') + '\n\n뺀 컨이 없어 리스트를 바꾸지 않았습니다.'); if (listRef.current) listRef.current.value = ''; return; }
      try {
        const _r = await fbSaveListRecords(voyageKey, mode, cnMap);
        logWork('캔슬 리스트 올리기', { voyageKey, mode });
        setStatus(results.join('\n') + `\n\n전체 ${Object.keys(cnMap).length}대 (캔슬로 ${_cancelRemoved}대 뺌)` + (_r && _r.kept ? `\n⚠ 검수 흔적(메모·사진·규격 확정 등)이 있어 남긴 컨 ${_r.kept}대 — 상세 화면에서 확인하세요` : ''));
      } catch (e) {
        setStatus(`❌ 리스트 저장 실패 — ${e?.message || e}\n다시 시도하거나 이 메시지를 개발자에게 알려 주세요.`);
      }
      if (listRef.current) listRef.current.value = '';
      return;
    }
    //  ★ 3.66-04 — 번호 오타 짝(같은 실번호를 딱 둘이 갖고 한쪽만 검산이 틀림)은 오타 쪽을 뺀다 — 수집기 자동등록(autoRegApi)과 같은 한 벌.
    //    빼지 않는 것 — 완료 기록이 있는 번호(현장이 그 번호로 끝냈다) · 실 EDI 가 담은 번호(리스트로 만든 가상 EDI 는 빼고 — 그것이 RZOR 의 오타다).
    //    저장하는 길에서만 한다(캔슬만·새 컨 0 으로 저장 없이 끝나는 길에 «제외» 줄이 나오지 않게 — 감사 지적).
    const _typoKeep = new Set(Object.keys(sec.completed || {}));
    Object.entries(sec.ediContainers || {}).forEach(([k, e]) => { if (!(e && e._virtualFromList)) _typoKeep.add(k); });
    const _typoTw = listTypoTwins(cnMap, _typoKeep);
    _typoTw.forEach((t) => { delete cnMap[t.typo]; });
    if (_typoTw.length) {
      results.push(`✂ 번호 오타 ${_typoTw.length}대 제외 — ${_typoTw.map((t) => `${t.typo}→${t.real}`).join(', ')} (같은 실번호 · 체크디지트가 틀린 쪽 · 세관 코드 CND 후보)`);
    }
    //  ★ 5.39 — 리스트 들어오는 문(utils.listGateForSave 한 벌 — 수집기 합본·자동등록과 같은 판정).
    //    ① 같은 선사 리스트가 개정되어 번호가 바뀌었는데 EDI 가 옛 번호면 옛 번호 컨은 버리고 그 EDI 자리를 새 번호 컨이 이어받는다(풀 = 실·선사·규격 1대1 · 엠티 = 같은 묶음 빈자리에 임의로 · 터미널 계획이 있으면 그 번호가 이긴다)
    //    ② 터미널 선적 계획(카토스·동방)이 있으면 어긋난 EDI 칸만 터미널 번호·자리로 고친다 ③ 검산 틀린 번호는 세는 컨으로 받지 않는다(완료 기록은 남긴다).
    //    검수사 2026-12-05 09:38 «변경된 컨은 버립니다. 그리고 빈자리에 임의로 새로운컨을 넣습니다» · 09:49 «두터미널 자료로 EDI를 다시 생성합니다» · 06:11 «검산이 틀린 번호는 세는 컨으로 받지 않고».
    const _lg = listGateForSave(cnMap, { savedRecords: sec.records || {}, edi: sec.ediContainers || {}, completed: sec.completed || {}, plan: mode === 'loading' ? termPlanLoadOf(voyage) : null, mode, uploaded: _upCns });
    cnMap = _lg.map;
    const _ediAfter = _lg.ediAfter;
    const _ckBadL = _lg.ckBad;
    if (_lg.pairs.length) results.push(`🔁 선사 번호 변경 ${_lg.pairs.length}대 — 옛 번호를 버리고 EDI 자리를 새 번호로 이음: ${_lg.pairs.slice(0, 8).map((p) => `${p.from}→${p.to}`).join(', ')}${_lg.pairs.length > 8 ? ' …' : ''}`);
    if (_lg.termFixes.length) results.push(`🛠 터미널 자료로 EDI 고침 ${_lg.termFixes.length}대`);
    if (Object.keys(_lg.cancelSusp || {}).length) results.push(`⚠ 계획·리스트에 없음(캔슬 의심) ${Object.keys(_lg.cancelSusp).length}대 — 대수에서 뺌`);
    if (Object.keys(_ckBadL).length) results.push(`⛔ 검산 틀림 ${Object.keys(_ckBadL).length}대 — 세는 컨에서 뺌: ${Object.keys(_ckBadL).join(', ')}`);
    //  저장 뒤 EDI·검산 기록을 함께 적는다(검토 창을 거쳐 저장하는 길도 같은 것을 부른다).
    const _afterListSave = async () => {
      const out = [];
      if (_ediAfter) { await fbSaveEdiContainers(voyageKey, mode, _ediAfter); out.push(`EDI 칸 ${_lg.pairs.length + _lg.termFixes.length}대 고쳐 저장`); }
      if (Object.keys(_ckBadL).length) { await fbMergeCkBad(voyageKey, mode, _ckBadL); out.push(`검산 틀림 ${Object.keys(_ckBadL).length}대 기록`); }
      if (Object.keys(_lg.cancelSusp || {}).length) { await fbMergeCancelSusp(voyageKey, mode, _lg.cancelSusp); out.push(`캔슬 의심 ${Object.keys(_lg.cancelSusp).length}대 기록`); }
      return out.length ? `\n${out.join(' · ')}` : '';
    };
    // M3.5.4-fix2: 충돌 검출 — EDI vs 리스트 비교
    const ediMap = _ediAfter || sec.ediContainers || {};
    const newRecords = {};
    Object.values(cnMap).forEach(r => {
      // 신규 업로드된 것만 비교 (기존 records에 없던 것)
      if (r.cn) newRecords[r.cn] = r;
    });

    const unmatched = [];      // EDI에 없는 컨번호
    const weightDiffs = [];    // 무게 차이 1톤 이상
    const sealDiffs = [];      // 실번호 불일치

    Object.values(newRecords).forEach(r => {
      const ediC = ediMap[r.cn];
      if (!ediC) {
        // EDI에 없는 컨 (단, 기존에 records로 있던 것은 이미 처리된 거니 신규만)
        const wasInRecords = (sec.records || {})[r.cn];
        if (!wasInRecords) {
          unmatched.push({ cn: r.cn, sl: r.sl || '', wt: r.wt || 0, iso: r.iso || '', fe: r.fe || '' });
        }
        return;
      }
      // 무게 차이
      const ediW = parseInt(ediC.wt, 10) || 0;
      const lrW = parseInt(r.wt, 10) || 0;
      if (ediW > 0 && lrW > 0 && Math.abs(ediW - lrW) >= 1000) {
        weightDiffs.push({ cn: r.cn, ediW, listW: lrW });
      }
      // 실번호 불일치 (EDI에 sl 있고 리스트에도 있는데 다름)
      const ediSl = String(ediC.sl || '').trim();
      const lrSl = String(r.sl || '').trim();
      //  ★ 4.88 — 실번호 비교 한 벌(utils.sealSameLoose — 4.87 «알파벳만 빠진 실은 같은 실»). 글자 그대로(!==) 견주어 TMPZ 2038E EAS 17대(ES02273964 ↔ 02273964)가 충돌 창에 떴다.
      if (ediSl && lrSl && !sealSameLoose(ediSl, lrSl)) {   // 4.88
        sealDiffs.push({ cn: r.cn, ediSl, listSl: lrSl });
      }
    });

    const totalConflicts = unmatched.length + weightDiffs.length + sealDiffs.length;

    if (totalConflicts > 0) {
      // 충돌 있음 → 모달로 검수원에게 확인
      setStatus(results.join('\n') + `\n\n⚠️ 검토 필요 ${totalConflicts}건 — 확인 후 저장`);
      setConflictData({
        afterSave: _afterListSave,   // 5.39: EDI 고침·검산 기록
        cnMap,             // 임시 저장 (적용 시 사용)
        results,
        added,
        conflicts: { unmatched, weightDiffs, sealDiffs },
      });
      if (listRef.current) listRef.current.value = '';
      return;
    }

    // 충돌 없음 → 그대로 저장
    // V9.32-02: 저장 실패(undefined 거부 등)를 삼키지 않는다 — 종전엔 여기서 예외가 나면
    //   함수가 조용히 죽어 "처리 중"이 영영 남았다(OBWH 2702W 재현 확정).
    try {
      await fbSaveListRecords(voyageKey, mode, cnMap);
      logWork('리스트 올리기', { voyageKey, mode });
      let _ax = '';
      try { _ax = await _afterListSave(); } catch (e) { _ax = `\n⚠ 리스트는 저장했지만 EDI 고침·검산 기록을 못 적었어요 — ${e?.message || e}`; }
      setStatus(results.join('\n') + `\n\n전체 ${Object.keys(cnMap).length}대 (신규 ${added})` + _ax);
    } catch (e) {
      setStatus(`❌ 리스트 저장 실패 — ${e?.message || e}\n다시 시도하거나 이 메시지를 개발자에게 알려 주세요.`);
    }
    if (listRef.current) listRef.current.value = '';
  };

  // M3.5.4-fix2: 충돌 검토 결과 적용
  const applyConflictResolution = async (resolution) => {
    if (!conflictData) return;
    const { cnMap, results, added } = conflictData;
    const ediMap = sec.ediContainers || {};
    const finalMap = { ...cnMap };

    // 1. EDI에 없는 컨: ignore면 제거, add면 유지
    resolution.unmatchedActions.forEach(a => {
      if (a.action === 'ignore') {
        delete finalMap[a.cn];
      }
      // add는 그대로 두면 됨 (이미 cnMap에 있음)
    });

    // 2. 무게: 'edi' 선택 시 EDI 무게로, 'list'면 리스트 무게 그대로
    resolution.weightActions.forEach(a => {
      //  3.60-08: 제자리 수정 금지 — 저장 실패 뒤 선택을 바꿔 다시 누르면 앞 선택(EDI 값)이 남아 있었다(감사 지적).
      if (a.action === 'edi' && finalMap[a.cn]) {
        finalMap[a.cn] = { ...finalMap[a.cn], wt: a.ediW };
      }
      // list는 그대로 (이미 리스트 값)
    });

    // 3. 실번호: 'edi' 선택 시 EDI 실번호로
    //    4.49 감사(중-1) — EDI 를 고르면 큰 실(sl·sl_orig)을 EDI 값으로 · 출처 «EDI» · 리스트 값은 «다른 자료 실»(sl_conflict)로 남긴다.
    //      종전엔 sl 만 바꿔 «고친 기록 없이 sl ≠ sl_orig»(옛 꼴)가 생기고 sl_src 가 세관 파일이면 EDI 값에 «세관» 표시가 붙었다.
    resolution.sealActions.forEach(a => {
      if (a.action === 'edi' && finalMap[a.cn]) {
        const cur = finalMap[a.cn];
        const hist = Array.isArray(cur.sl_conflict) ? [...cur.sl_conflict] : [];
        const nk = (x) => String(x || '').toUpperCase().replace(/[\s\-]/g, '');
        if (a.listSl && !hist.some((h) => h && nk(h.sl) === nk(a.listSl))) hist.push({ sl: String(a.listSl), src: String(cur.sl_src || cur._source || '') });
        if (a.ediSl && !hist.some((h) => h && nk(h.sl) === nk(a.ediSl))) hist.push({ sl: String(a.ediSl), src: 'EDI' });
        finalMap[a.cn] = { ...cur, sl: a.ediSl, sl_orig: a.ediSl, sl_src: 'EDI', sl_conflict: hist };
      }
    });

    //  3.60-08: 저장이 멈추면(기존 리스트 못 읽음 등) 말한다 — 종전엔 try 가 없었다. 상태 글은 검토 창 뒤에 가려지므로 알림으로도 띄운다(감사 지적).
    //    검토 창은 그대로 둔다 — 같은 선택으로 다시 [적용]을 누르면 된다.
    try { await fbSaveListRecords(voyageKey, mode, finalMap); }
    catch (e) {
      const _m = `❌ 리스트 저장 실패 — ${e?.message || e}`;
      setStatus(_m); alert(_m + '\n\n검토 창은 그대로 두었어요 — 다시 [적용]을 누르면 됩니다.');
      return;
    }
    logWork('리스트 올리기', { voyageKey, mode });
    const ignoredCount = resolution.unmatchedActions.filter(a => a.action === 'ignore').length;
    let _ax = '';
    try { _ax = conflictData.afterSave ? await conflictData.afterSave() : ''; }
    catch (e) { _ax = `\n⚠ EDI 고침·검산 기록을 못 적었어요 — ${e?.message || e}`; }
    setStatus(results.join('\n') + `\n\n✅ 저장 완료 — 전체 ${Object.keys(finalMap).length}대${ignoredCount > 0 ? ` (무시 ${ignoredCount}대)` : ''}` + _ax);
    setConflictData(null);
  };

  const _handleXrayUploadCore = async (files) => {
    if (!files || files.length === 0 || mode !== 'discharge') return;
    setStatus(`${files.length}개 파일 처리 중...`);
    let cnObj = { ...(sec.xrayList || {}) };
    let added = 0;
    for (const file of Array.from(files)) {
      try {
        const buf = await file.arrayBuffer();
        //  2.26: 세관 파일 6열을 그대로 담는다 — 선사SEAL·화물구분·규격·도착예정지.
        //    `xrayList[cn]` 은 원래부터 객체({at})고 읽는 쪽은 truthy 검사만 하므로 파급 0.
        //    ⚠ 이미 있는 컨도 **덮지 말고 채운다** — 다시 올렸을 때 새 열이 붙게.
        const { containers, rows } = await parseXrayList(buf);
        const byCn = new Map((rows || []).map(r => [r.cn, r]));
        containers.forEach(cn => {
          const r = byCn.get(cn) || null;
          const prev = cnObj[cn];
          if (!prev) added++;
          cnObj[cn] = {
            at: (prev && prev.at) || Date.now(),
            ...(prev || {}),
            ...(r ? { seal: r.seal || '', kind: r.kind || '', iso: r.iso || '', dest: r.dest || '' } : {}),
          };
        });
      } catch (e) { console.warn('[X-RAY] 파일 파싱 실패 — 이 파일은 건너뜀:', file.name, e); }  // V9.57: 조용한 실패 금지
    }
    await fbSaveXrayList(voyageKey, cnObj);
    logWork('XRAY 리스트 올리기', { voyageKey, mode: 'discharge' });
    setStatus(`✅ X-RAY: +${added}대 (전체 ${Object.keys(cnObj).length}대)`);
    if (xrayRef.current) xrayRef.current.value = '';
  };
  //  3.60-19 (감사 M1·2차 시뮬 2): 업로드가 던지면(조회만 문지기·저장 실패) «처리 중…» 이 남지 않게 — 실패를 상태 글로 말한다.
  const handleXrayUpload = async (files) => { try { await _handleXrayUploadCore(files); } catch (e) { console.error('[X-RAY 업로드] 실패:', e); setStatus(`❌ X-RAY 리스트 업로드 실패 — ${e && e.message ? e.message : e}`); } };

  // 양하/선적 섹션 추가 (다른 모드)
  const otherMode = mode === 'discharge' ? 'loading' : 'discharge';
  const hasOther = !!voyage[otherMode];
  // M6.46: 다른 mode 섹션 추가 시 voy 입력
  const [otherVoyInput, setOtherVoyInput] = useState('');

  // ★ 4.00 — 출력 센터(통합 출력 허브)는 독의 「출력」 단추로 옮겼다(항차 화면 VoyagePage 가 연다). 이 탭은 **올리기만** 한다.
  const [showTestLab, setShowTestLab] = useState(false);   // V9.25: 검증 모드 (검수원 '김성일'만 노출)
  const [showTools, setShowTools] = useState(false);       // 4.00: 개발·점검 도구는 접어 둔다
  const ediN = Object.keys(sec.ediContainers || {}).length;
  const listN = Object.keys(sec.records || {}).length;
  const xrayN = Object.keys(sec.xrayList || {}).length;
  const modeKoD = mode === 'discharge' ? '양하' : '선적';

  return (
    <div className="space-y-3">
      {/* M6.46: 항차 번호 확인/정정 위젯 — 정확한 voy_d/voy_l 보장 */}
      {!isExecOnly(inspector) && <VoyFixWidget voyage={voyage} voyageKey={voyageKey}/>}
      {/* ★ TallyOne 1.60: 업로드 화면에서 **베이사전 라이브러리·매트릭스 빌더·베이사전 진단**을 전부 뺐다.
          검수사 지시 2026-08-13: *"업로드를 누르면 일반 검수사도 보이기 때문에 건드릴수 있습니다."*
            · *"올리기 전에 업로드 화면에서 이건 안보이게 해주세요 **검수사에겐 필요 없는 기능입니다.**"*
          → 셋 다 수석 대시보드 「🧱 베이매트릭스」(권한 화면)로 옮겼다.
          업로드 화면에는 검수원이 실제로 쓰는 자료 올리기만 남는다.
          ★ 4.00: 「검수 자료 출력」 카드도 이 화면에서 뺐다 — 출력은 독의 「🖨️ 출력」(출력 센터) 한 곳이다.
            검수사 2026-10-04 — «업로드 기능은 EDI나 세관 리스트 선사리스트 를 넣기 위한곳인데 그안에 검수리스트 출력과 카고플랜 베이상세를 출력하는곳도 있습니다.» */}
      <div className="px-1">
        <div className="text-lg font-black flex items-center gap-2">📤 자료 올리기</div>
        <div className="text-xs2 text-dim-300 mt-0.5 leading-snug">
          EDI · 세관 리스트 · 선사 리스트 · X-RAY 리스트를 넣는 곳입니다. 다 올렸으면 {findUi ? '아래 탭의' : '위 메뉴의'} <b className="text-amber-300">🖨️ 출력</b>에서 검수 리스트·양하/선적 PLAN을 뽑습니다.
        </div>
      </div>
      {showTestLab && inspector === '김성일' && (
        <TestLabModal voyage={voyage} voyageKey={voyageKey} onClose={() => setShowTestLab(false)}/>
      )}
      {/* M6.14: STOWAGE PDF 자동 분석 검토 모달 */}
      {stowagePdfFile && (
        <StowageReviewModal
          file={stowagePdfFile}
          inspector={inspector}
          voyage={voyage}  /* M6.14e: 항차 정보 자동 채우기용 */
          onClose={() => setStowagePdfFile(null)}
          onRegistered={() => {
            // 등록 성공 시 자동으로 모달 닫고 사용자에게 즉시 반영 안내
            setStatus('✅ 베이사전 등록 완료 — 새로고침하면 베이플랜에 반영됩니다');
          }}
        />
      )}
      {/* TallyOne 1.60: STOWAGE PDF·ASC **일괄 등록**도 여기서 뺐다.
          여는 버튼(베이사전 라이브러리)이 사라져 트리거가 없는 죽은 코드가 됐고,
          내용상으로도 자동 생성본을 대량으로 만드는 경로라 1.58-02 의 정본 원칙과 맞지 않는다
          (검수사 확정: 베이매트릭스 하나가 정본이고 사본이 정본을 고칠 수 없다).
          베이 구조는 수석 대시보드 「🧱 베이매트릭스」에서 한 척씩 만들고 확정한다. */}
      {/* V9.46: 이 항차의 메일함 폴더를 바로 펼친다 — 파일 창에서 찾아 들어갈 필요가 없다.
          지원 안 되는 브라우저(폰 등)에서는 아무것도 안 그리고 아래 파일 입력이 그대로 쓰인다. */}
      <MailboxFilePicker
        vessel={(voyage?.info?.vsl || String(voyageKey || '').split('_')[0] || '').trim()}
        voy={(mode === 'discharge' ? voyage?.info?.voy_d : voyage?.info?.voy_l)
             || voyage?.info?.voy
             || String(voyageKey || '').split('_').slice(1).join('_')}
        voyageKey={voyageKey}
        mode={mode}
        onEdi={handleEdiUpload}
        onList={handleListUpload}
        onXray={handleXrayUpload}
      />

      {/*  ★ 4.34 — 등록 한 칸. 검수사 «등록 한 칸 드롭» — 종류를 몰라도 한꺼번에 놓으면 파일 이름으로 EDI·리스트·X-RAY 칸에 나눠 **아래 세 칸이 쓰는 같은 핸들러**로 올린다(둘째 업로드 길을 만들지 않는다).
          이름으로 못 가린 TXT 는 내용 첫머리로 가르고(5.65), 그래도 모르는 파일은 건너뛰고 이유를 보여 준다. 조회만(쓰기 금지)이면 핸들러가 막는다. */}
      <OneDropBox mode={mode} onEdi={handleEdiUpload} onList={handleListUpload} onXray={handleXrayUpload}/>

      {/* 컴 화면은 세 칸을 나란히(폭이 넓다), 폰은 위에서 아래로 한 칸씩 — 배치가 다르다 */}
      <div className={`grid grid-cols-1 gap-3 items-start ${mode === 'discharge' ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}`}>
      {/* ── 1. EDI / ASC ── */}
      <div className={`quest-card ${ediN > 0 ? 'is-done' : 'is-todo'}`}>
        <div className="quest-head flex items-center gap-3 mb-3">
          <span className="step-badge">{ediN > 0 ? '✓' : '1'}</span>
          <div className="flex-1 min-w-0">
            <div className="text-sm2 font-black flex items-center gap-2 flex-wrap">
              <FileText className="w-4 h-4 text-blue-400"/>
              EDI / ASC <span className="sticker text-2xs text-amber-300">필수</span>
            </div>
            <div className="text-2xs text-cyan-400">+ .def / STOWAGE PDF</div>
          </div>
          <span className={`status-pill ${ediN > 0 ? 'status-ok' : 'status-todo'}`}>{ediN > 0 ? `${ediN}대 ✓` : '아직 없음'}</span>
        </div>
        <label className="drop-zone">
          <input ref={ediRef} type="file" multiple accept="*/*"
            onChange={e => handleEdiUpload(e.target.files)}
            className="hidden"/>
          <span style={{ fontSize: 26 }}>📥</span><span>EDI 파일 고르기</span>
        </label>
        <div className="text-2xs text-dim-400 mt-2 leading-snug">
          현재 EDI 컨테이너: {ediN}대
          <br/>지원: .edi .asc .txt (확장자 무관, 내용으로 판별)
          <br/><span className="text-cyan-400">📚 .def 같이 올리면 베이사전 자동 등록</span>
        </div>

        {/* M6.43: PDF 등록 + 베이사전 라이브러리 현황 통합 위젯 (자료 탭 상단으로 이동) */}

        {/* M5.11: 보관된 EDI 원본 + 재처리 버튼 */}
        {rawMeta?.text ? (
          <div className="mt-3 pt-3 border-t border-line-soft">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xxs text-emerald-400 font-bold">💾 EDI 원본 보관됨</span>
              <span className="text-2xs text-dim-400 mono">
                {(rawMeta.sizeBytes / 1024).toFixed(1)}KB
                · {rawMeta.parserVersion || '?'}
                {rawMeta.uploadedAt && ` · ${new Date(rawMeta.uploadedAt).toLocaleString('ko-KR', {month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})}`}
              </span>
            </div>
            <button onClick={handleReprocess}
              className="pop-btn pop-slate w-full mt-2" style={{ minHeight: 'var(--tap)', fontSize: 'var(--fs-btn-sm)' }}>
              🔄 EDI 다시 분석 <span className="text-dim-300 font-normal">(선택사항)</span>
            </button>
            <div className="text-2xs text-dim-400 mt-1 leading-tight">
              필요시에만. 검수 입력(실번호/사진/완료/X-RAY)은 항상 보존됨.
            </div>
          </div>
        ) : null /* M5.27: "다음 EDI 업로드부터..." 안내 메시지 제거 — 사용자 혼란 유발 */}
      </div>

      {/* ── 2. 리스트(세관 리스트 · 선사 리스트) ── */}
      <div className={`quest-card ${listN > 0 ? 'is-done' : 'is-todo'}`}>
        <div className="quest-head flex items-center gap-3 mb-3">
          <span className="step-badge">{listN > 0 ? '✓' : '2'}</span>
          <div className="flex-1 min-w-0">
            <div className="text-sm2 font-black flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-400"/>
              {modeKoD} 리스트
            </div>
            <div className="text-2xs text-dim-300">세관 리스트 · 선사 리스트</div>
          </div>
          <span className={`status-pill ${listN > 0 ? 'status-ok' : 'status-todo'}`}>{listN > 0 ? `${listN}대 ✓` : '아직 없음'}</span>
        </div>
        <div className="flex items-stretch gap-2">
          <label className="drop-zone flex-1">
            <input ref={listRef} type="file" multiple
              accept="*/*"
              onChange={e => handleListUpload(e.target.files)}
              className="hidden"/>
            <span style={{ fontSize: 26 }}>📥</span><span>리스트 파일 고르기</span>
          </label>
          <button
            onClick={() => cameraRef.current?.click()}
            className="pop-btn pop-violet flex-shrink-0" style={{ minHeight: 64, padding: '0 14px', flexDirection: 'column', gap: 2, fontSize: 'var(--fs-xs)' }}
            title="카메라로 종이 리스트 촬영"
          >
            📷 촬영
          </button>
          <input ref={cameraRef} type="file" accept="image/*" capture="environment"
            onChange={e => { handleListUpload(e.target.files); if (cameraRef.current) cameraRef.current.value = ''; }}
            className="hidden"/>
        </div>
        <div className="text-2xs text-dim-400 mt-2 leading-snug">
          현재 리스트: {listN}대
          <br/>📊 엑셀 (.xls .xlsx .csv) · 📄 PDF · 📷 사진 (자동 인식)
        </div>
      </div>

      {/* ── 3. X-RAY 리스트(양하만) ── */}
      {mode === 'discharge' && (
        <div className={`quest-card ${xrayN > 0 ? 'is-done' : ''}`}>
          <div className="quest-head flex items-center gap-3 mb-3">
            <span className="step-badge">{xrayN > 0 ? '✓' : '3'}</span>
            <div className="flex-1 min-w-0">
              <div className="text-sm2 font-black">🔍 X-RAY 리스트</div>
              <div className="text-2xs text-dim-300">양하만 · 세관 검사 대상</div>
            </div>
            <span className={`status-pill ${xrayN > 0 ? 'status-ok' : ''}`} style={xrayN > 0 ? undefined : { color: 'rgb(var(--dim-300))', borderColor: 'rgb(var(--ink-700))' }}>{xrayN > 0 ? `${xrayN}대 ✓` : '없으면 건너뜀'}</span>
          </div>
          <label className="drop-zone">
            <input ref={xrayRef} type="file" multiple
              accept=".xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,*/*"
              onChange={e => handleXrayUpload(e.target.files)}
              className="hidden"/>
            <span style={{ fontSize: 26 }}>🩻</span><span>X-RAY 파일 고르기</span>
          </label>
          <div className="text-2xs text-dim-400 mt-2 leading-snug">
            현재 X-RAY: {xrayN}대
            {(() => {   // V7.94-03: EDI/리스트에 없는 X-RAY 컨번호 노출 + V7.94-04: 잔존 키 정리 버튼
              //   업로드는 누적(merge) 방식 — 이전 업로드의 옛 키가 안 지워져 미매칭 잔존 발생 (사용자 제보)
              const cnSet = new Set([...Object.keys(sec.ediContainers || {}), ...Object.keys(sec.records || {})]);
              const um = Object.keys(sec.xrayList || {}).filter(cn => !cnSet.has(cn));
              if (um.length === 0) return null;
              const cleanUnmatched = async () => {
                if (!window.confirm(`미매칭 X-RAY ${um.length}대를 리스트에서 삭제합니다.\n${um.join(', ')}\n\n(EDI/리스트에 없는 번호 — 이전 업로드 잔존/오타)\n진행할까요?`)) return;
                const kept = {};
                Object.entries(sec.xrayList || {}).forEach(([cn, v]) => { if (cnSet.has(cn)) kept[cn] = v; });
                try { await fbSaveXrayList(voyageKey, kept); logWork('미매칭 XRAY 지움', { voyageKey, mode: 'discharge', cns: um }); setStatus(`🧹 미매칭 X-RAY ${um.length}대 삭제 — 남은 ${Object.keys(kept).length}대`); }
                catch (e) { setStatus(`❌ 미매칭 삭제 실패 — ${e && e.message ? e.message : e}`); }   // 3.60-19
              };
              return (
                <span className="text-red-400 font-bold"> · ⚠미매칭 {um.length}대: {um.join(', ')} (EDI/리스트에 없는 번호)
                  <button onClick={cleanUnmatched}
                    className="ml-2 px-2 py-0.5 rounded bg-red-800 hover:bg-red-700 text-red-100 font-bold">
                    🧹 미매칭 삭제
                  </button>
                </span>
              );
            })()}
            <br/>지원: .xls .xlsx
          </div>
        </div>
      )}
      </div>

      {!hasOther && (
        <div className="quest-card space-y-2">
          <div className="text-xs2 font-bold text-dim-200">이 항차에 {otherMode === 'discharge' ? '양하' : '선적'} 작업이 같이 있나요?</div>
          {/* M6.46: voy 입력 받기 — 추측하지 않음 */}
          <input
            type="text"
            value={otherVoyInput}
            onChange={e => setOtherVoyInput(e.target.value.toUpperCase())}
            placeholder={`${otherMode === 'discharge' ? '양하' : '선적'} 항차 번호 (예: ${otherMode === 'discharge' ? '0521E' : '0521W'})`}
            className="w-full bg-ink-800 border-2 border-line-strong rounded-pill px-3 py-2.5 text-sm uppercase mono focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={async () => {
              const upVoy = otherVoyInput.trim().toUpperCase();
              if (!upVoy) {
                setStatus('❌ 항차 번호를 입력해주세요');
                return;
              }
              const patch = {};
              if (otherMode === 'discharge') patch.voy_d = upVoy;
              else patch.voy_l = upVoy;
              //  3.60-19 (2차 시뮬 1): 섹션을 먼저 만든다 — 조회만 문지기가 여기서 던지면 항차번호만 남는 반쪽 쓰기가 없다.
              try { await fbSaveSectionData(voyageKey, otherMode, { _created: Date.now() }); }
              catch (e) { alert(`섹션을 만들지 못했습니다 — ${e && e.message ? e.message : e}`); return; }
              await fbUpdateVoyageInfo(voyageKey, patch);
              setOtherVoyInput('');
              logWork('항차 추가', { voyageKey, mode: otherMode });
              setMode(otherMode);
            }}
            disabled={!otherVoyInput.trim()}
            className={`pop-btn w-full ${otherMode === 'discharge' ? 'pop-blue' : 'pop-amber'} disabled:opacity-40`}
            style={{ minHeight: 'calc(var(--tap) + 2px)', fontSize: 'var(--fs-sm)' }}
          >
            + {otherMode === 'discharge' ? '양하' : '선적'} 섹션 추가
          </button>
        </div>
      )}

      {status && (
        <pre className="bg-ink-950 border-2 border-line rounded-pill p-3 text-xxs text-dim-200 whitespace-pre-wrap mono">
{status}
        </pre>
      )}

      {/* V9.25: 🧪 검증 모드 — 검수원 '김성일' 선택 시에만 노출 (사용자 요청: "저만 보이게").
          ★ 4.00: 개발·점검 도구는 맨 아래 «🛠 점검 도구» 안에 접어 둔다 — 일반 검수원 화면은 올리기만 남는다. */}
      {inspector === '김성일' && (
        <div className="quest-card">
          <button onClick={() => setShowTools(v => !v)} className="w-full flex items-center gap-2 text-left">
            <span className="text-xl">🛠</span>
            <span className="flex-1 text-sm2 font-black text-dim-200">점검 도구 <span className="text-2xs font-normal text-dim-400">성일님 전용</span></span>
            <span className="text-dim-400 text-xs2">{showTools ? '▲ 접기' : '▼ 펼치기'}</span>
          </button>
          {showTools && (
            <button onClick={() => setShowTestLab(true)} className="pop-btn pop-violet w-full mt-3" style={{ minHeight: 'calc(var(--tap) + 2px)', fontSize: 'var(--fs-sm)' }}>
              🧪 검증 모드 (테스트 랩) <span className="font-normal text-2xs opacity-80">검수확인 전체 취소 등 재검수 도구</span>
            </button>
          )}
        </div>
      )}

      {/* M3.5.4-fix2: 충돌 검토 모달 */}
      <ConflictReviewModal
        open={!!conflictData}
        conflicts={conflictData?.conflicts}
        onClose={() => {
          setConflictData(null);
          setStatus(prev => prev + '\n\n❌ 저장 취소됨');
        }}
        onResolve={applyConflictResolution}
      />

      {/* M3.74: prompt() 대체 - EDI/리스트 업로드 충돌 처리 */}
      <ChoiceModal {...choiceState} />
    </div>
  );
}

function ModeSetup({ voyageKey }) {
  return (
    <div className="bg-amber-900/30 border border-amber-800 rounded-pill p-4 text-center mb-3">
      <div className="text-amber-200 text-sm mb-2">자료를 업로드해주세요</div>
      <div className="text-xxs text-amber-300/70">[업로드] 탭에서 EDI/ASC 파일부터 시작하세요</div>
    </div>
  );
}

// M8.08: SealPolicyBanner 제거 — 양하/선적 작업 화면에서 엠티 실 작업 패널 미표시.
//   동일 기능은 수석 대시보드(ChiefDashboard)에 구현됨.

// ── V9.16: 이 항차 작업 보고 이력 ─────────────────────────
//   4.46: 내가 보낸 보고는 ✏ 고치기·🗑 지우기(보낸 사람만 — ReportEditRow · utils.canEditReport) · 고친 보고는 «수정됨» 줄 · 지운 보고는 맨 아래 «지운 보고 N건».
function WorkReportHistory({ voyageKey, voyage = null, inspector = '' }) {
  const [reports, setReports] = useState({});
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const unsub = fbSubscribeWorkReports(voyageKey, setReports);
    return () => { try { unsub(); } catch { /* skip */ } };
  }, [voyageKey]);
  const list = Object.entries(reports || {})
    .map(([k, r]) => ({ k, ...(r || {}) }))
    .sort((a, b) => (b.ts || b.at || 0) - (a.ts || a.at || 0));
  if (list.length === 0) return null;
  return (
    <div className="bg-ink-900 border border-line rounded-pill overflow-hidden">
      <button onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-3 py-2.5 text-left" style={{ minHeight: 44 }}>
        <span className="text-sm2 font-bold text-dim-100">📤 이 항차 작업 보고 {list.length}건 {open ? '접기' : '보기'}</span>
        <span className="text-dim-400 text-xs">{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <div className="px-3 pb-3 max-h-80 overflow-y-auto space-y-1">
          {list.slice(0, 50).map(r => (
            <div key={r.k} className="text-xs2 bg-ink-800/60 rounded px-2.5 py-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-dim-100">{REPORT_KIND_KO[r.type] || r.type || '보고'}{r.action ? ` · ${r.action}` : ''}{r.equip ? ` · ${String(r.equip).endsWith('호기') ? r.equip : `${r.equip}호기`}` : ''}</span>
                <span className="text-dim-400 mono">{(r.ts || r.at) ? new Date(Number(r.saidAt) || r.ts || r.at).toLocaleString('ko-KR', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''}</span>
              </div>
              {(r.text || r.message || r.summary) && (
                <div className="text-dim-300 whitespace-pre-wrap mt-0.5 leading-snug">{String(r.text || r.message || r.summary).slice(0, 200)}</div>
              )}
              {r.by && <div className="text-dim-500 text-xxs mt-0.5">{r.by}</div>}   {/* 5.35-03: 작업자 이름은 공개(카톡 보고도) — 검수사 2026-12-02 11:32 «작업자는 공개가 원칙입니다 … 앱에서 안보이면 된다는것이 내용이지 누가 작업자인지는 아닙니다». 숨기는 것은 카톡 글 내용뿐 */}
              <ReportEditRow voyageKey={voyageKey} voyage={voyage} reports={reports} report={(reports || {})[r.k] || r} me={inspector}/>   {/* 원본을 넘긴다 — 목록용 k 칸이 고친 보고에 섞여 저장되지 않게(감사 하-1) */}
            </div>
          ))}
          <DeletedReports deleted={voyage && voyage.reports_deleted}/>
        </div>
      )}
    </div>
  );
}


// ── TallyOne 1.42: 예보 카드 (항차 상세 · 리스트 탭) ─────────────────────────
//   EDI 가 오기 전까지 카톡 예보를 **리스트 형식**으로 보여주고, 같이 온 그림을 붙인다.
//   EDI(ediContainers)가 하나라도 들어오면 스스로 사라진다 — 예보는 실자료를 이기지 않는다.
//   ⚠ '자료 도착' 판정은 ediContainers 로만 한다. _created 같은 메타 키를 도착으로 오인하면
//     예보가 영영 안 보인다(V9.02-01 에서 RZOR_R075E 로 겪은 일).
function ForecastCard({ voyage, mode, inspector = '' }) {
  const [zoom, setZoom] = useState(false);
  const f = voyage?.info?.forecast;
  if (!f) return null;
  if ((f.mode || 'loading') !== mode) return null;
  const sec = voyage?.[mode];
  if (sec && Object.keys(sec.ediContainers || {}).length) return null;

  //  ★ 5.12 (검수사 2026-11-18 «저렇게 보면 한눈에 들어 오지 않습니다. 플랜에 별첨3처럼 보여주고 옆에 별첨2처럼 화물종류별로 보여줘야합니다»):
  //    종전 «구분·규격·대수» 아홉 줄 목록을 플랜 별첨과 같은 두 표로 — 왼쪽 별첨3(규격별 F/E), 오른쪽 별첨2(화물 종류별). 접기는 utils.forecastLegendOf 한 벌(홈 «예상 N대» 와 같은 수).
  const lg = forecastLegendOf(voyage, mode);
  if (!lg && !f.image) return null;
  const sizes = ['20', '40', '45'];
  const th = 'py-1 px-1.5 font-bold text-dim-300 border border-line text-center';
  const td = 'py-1 px-1.5 border border-line text-center mono';
  const sz = (k) => `${k}'`;
  const feT = lg ? sizes.reduce((a, k) => ({ F: a.F + lg.fe[k].F, E: a.E + lg.fe[k].E }), { F: 0, E: 0 }) : null;
  const catT = lg ? sizes.reduce((a, k) => ({ ...a, [k]: lg.cargos.reduce((t, [, r]) => t + r[k], 0) }), {}) : null;

  return (
    <div className="bg-ink-900 border border-dashed border-orange-600/60 rounded-pill p-3 mb-3" data-forecast-card={mode}>
      <div className="flex items-center gap-2 flex-wrap mb-2">
        <span className="text-sm font-black text-orange-300">
          📋 {mode === 'loading' ? '선적' : '양하'} 예보{f.voy ? ` · ${f.voy}` : ''}
        </span>
        {lg && <span className="text-sm2 font-black text-orange-200" data-forecast-n={lg.n}>예상 {lg.n}대{lg.teu ? ` · ${lg.teu}TEU` : ''}</span>}
        <span className="text-2xs text-dim-400 ml-auto">
          리스트(EDI)가 오면 이 카드는 사라지고 실자료로 바뀝니다
        </span>
      </div>

      {lg && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div data-forecast-fe="1">
            <div className="text-xs2 font-black text-dim-200 text-center mb-1">별첨3 · 규격별 F/E</div>
            <table className="w-full text-xs2 border-collapse">
              <thead><tr><th className={th}>규격</th><th className={th}>Full</th><th className={th}>Empty</th><th className={th}>계</th></tr></thead>
              <tbody>
                {sizes.map((k) => (
                  <tr key={k}>
                    <td className={`${td} font-bold text-dim-200`}>{sz(k)}</td>
                    <td className={`${td} text-emerald-300`}>{lg.fe[k].F}</td>
                    <td className={`${td} text-sky-300`}>{lg.fe[k].E}</td>
                    <td className={`${td} font-bold text-dim-100`}>{lg.fe[k].F + lg.fe[k].E}</td>
                  </tr>
                ))}
                <tr className="bg-ink-800/70">
                  <td className={`${td} font-black text-dim-100`}>합계</td>
                  <td className={`${td} font-black text-emerald-300`}>{feT.F}</td>
                  <td className={`${td} font-black text-sky-300`}>{feT.E}</td>
                  <td className={`${td} font-black text-orange-200`}>{lg.n}</td>
                </tr>
              </tbody>
            </table>
            {lg.emptyRf > 0 && <div className="text-2xs text-dim-400 mt-1" data-forecast-emptyrf={lg.emptyRf}>엠티 {feT.E}(일반 {feT.E - lg.emptyRf} · 리퍼 엠티 {lg.emptyRf})</div>}
          </div>
          <div data-forecast-cargo="1">
            <div className="text-xs2 font-black text-dim-200 text-center mb-1">별첨2 · 화물 종류별</div>
            <table className="w-full text-xs2 border-collapse">
              <thead><tr><th className={th}>종류</th>{sizes.map((k) => <th key={k} className={th}>{sz(k)}</th>)}<th className={th}>합계</th></tr></thead>
              <tbody>
                {lg.cargos.map(([cat, r]) => (
                  <tr key={cat}>
                    <td className={`${td} font-bold text-dim-200`}>{cat}</td>
                    {sizes.map((k) => <td key={k} className={`${td} text-dim-100`}>{r[k]}</td>)}
                    <td className={`${td} font-bold text-dim-100`}>{r.total}</td>
                  </tr>
                ))}
                <tr className="bg-ink-800/70">
                  <td className={`${td} font-black text-dim-100`}>합계</td>
                  {sizes.map((k) => <td key={k} className={`${td} font-black text-dim-100`}>{catT[k]}</td>)}
                  <td className={`${td} font-black text-orange-200`}>{lg.n}</td>
                </tr>
              </tbody>
            </table>
            {lg.lug > 0 && <div className="text-2xs text-violet-300 mt-1">수화물 {lg.lug}대는 따로 — 대수에 넣지 않았습니다.</div>}
          </div>
        </div>
      )}

      {f.image && (
        <div className="mt-2">
          <img src={f.image} alt="예보 그림" onClick={() => setZoom(true)}
            className="w-full rounded-pill border border-line bg-ink-950 object-contain max-h-72 cursor-zoom-in"/>
          <div className="text-2xs text-dim-400 mt-0.5">그림을 누르면 크게 봅니다</div>
        </div>
      )}
      {zoom && f.image && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-2" onClick={() => setZoom(false)}>
          <img src={f.image} alt="예보 그림 크게" className="max-w-full max-h-full object-contain"/>
        </div>
      )}

      {/* ★ 5.35-01 — 예보 원문(카톡 방 글)은 소유자·클로드만(kakaoLive.canSeeKakaoRoom 한 벌 · 검수사 2026-12-02 06:17 «절대 노출이 되면 안됩니다»). */}
      {f.raw && canSeeKakaoRoom(inspector) && (
        <details className="mt-2">
          <summary className="text-2xs text-dim-400 cursor-pointer">카톡 원문 보기</summary>
          <pre className="text-2xs text-dim-300 whitespace-pre-wrap mt-1 leading-relaxed">{f.raw}</pre>
        </details>
      )}
    </div>
  );
}
