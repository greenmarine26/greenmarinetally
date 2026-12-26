// 항차 화면의 속 — 상태·훅·판정·저장 한 벌. 그림은 그리지 않는다(자료가 없으면 null). 고르기 값 findOn·workOn 은 문패가 준다.
import React, { useState, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { fbMarkMadeDone } from '../firebase.js';
import { sizeLenKnown } from '../tallyReport.js';
import { publishMirCtx, flattenVoyages } from '../mir.js';
import { mirGotoTake, mirGotoState, mirGotoFinish, MIR_GOTO_EVENT } from '../guideGoto.js';
import { stopSpeak } from '../voice.js';
import { useKeyInfo, keyLoadStop } from '../components/KeySlotNotice.jsx';
import { voyageDoneAts, answerCraneCrew } from '../nlSearch.js';
import { buildGangShift, gangBriefLines, answerGangShift } from '../chiefAnswers.js';
import { NO_PORTMIS } from '../portMisCore.js';
import { getBayPairs } from '../twin.js';
import { shipLuggageCount, diagLuggageCnsOf, isValidBerth, _storage, computeShiftingMapCached, restowDisSigOf, ediMapFromRaw, tagForecastMarks, bayParityError, slotAdjacencyError, podZoneMismatch, predictShiftingFromVoyage, loadEdiIsDeparture, shiftingTruthCheck, solveHatchRows, shiftingMapForDisplay, sideCancelled, swapFixList, applySwapFix, swapFixGate, thruCnSetOf, isReeferIso, applySpecialMarks, shiftingListOf, shiftEvidenceOf, restowActualExtra, shiftSplitOf, isShiftOffPtk } from '../utils.js';
import { fbUpdateVoyageInfo, fbGetShipStructure, fbSetActualPosition, fbAddSwapFix, fbRemoveSwapFix } from '../firebase.js';
import { getShipBayDictData } from '../shipStructure.js';
import { isAdminUser, isAdminNow } from '../workChoice.js';
import { viewCraneNow, clearViewCrane, viewCraneEndWhy } from '../viewCrane.js';
import { useViewCrane } from '../useViewCrane.js';
import { serverNow } from '../workShift.js';
import { esealPoolOf } from '../esealVoice.js';
import { isChief, canOpenChief, isExecOnly } from '../staffList.js';
import { isOwnerName } from '../adminGuard.js';
import useIsWide from '../useIsWide.js';
import { isReeferTarget } from '../reeferList.js';
import { EDI_EMPTY_FILL_KEYS, ediCoreEmpty, isoPickOog, getEquipNumber, reeferTempSummary, isReeferCheckSkipped, isPyeongtaekPort, ownDirCns, plausibleListWtKg, ediWtField, isKmtcShip, crewShiftKey, craneBowSternOf, isTransitByEdi, dropFilledBookingSlots, pickCarrierOp, pickDischargePol, listTypoTwins, ptkDischargeUnitsOf, markDischargeUnit, dischargeUnitBareRow, keepOnboardOf, keepConfirmedOf } from '../utils.js';
import { _foreLoloOf } from '../utils.js';
import { shiftCandidatesOf, mfnSwapSuspectsOf, swapSuspectRowsOf } from '../utils.js';
import { useMinuteNow } from '../minuteClock.js';
import { forecastLegendOf } from '../utils.js';
import { listOnlyUnplacedOf, listOnlyCellTakenOf, canCompleteContainer } from '../utils.js';
import { fbPlaceAndCompleteLoading } from '../firebase.js';
import { canRecordWorkNow, equipGateText } from '../workChoice.js';
import { askRecordSwitch } from '../modeSwitch.js';
import { runDiagnostics } from '../diagnostics.js';
import { reconcileSources } from '../sourceRecon.js';
import { consumePodFocus, setPodFocus } from '../podFocus.js';
import { logView } from '../activityLog.js';
import { matchShipPolicy, applyPolicyToContainer, fbSubscribeShipPolicies, isLoloShipByPolicy } from '../shipPolicies.js';
import { deckCoordMap } from '../rzorPlan.js';
import { buildRzorLoadingDeckPlan, rzorSeqSourceOf, rzorCraneBayOf } from '../rzorDeckPredict.js';
import { rzorSeqPlanOfVoyage } from '../rzorLoad.js';
import { db } from '../firebase.js';
import { fbGetPendingDamage, fbPromotePendingDamage } from '../firebase.js';
import { fbSubscribeVoyagePhotos } from '../firebase.js';
import { takePendingDo } from '../backHandler.js';
import { shipOpMapper } from '../data/tallyFormats.js';
import { isScreenOn } from '../screenPick.js';
import { readBayLast } from '../lastPlace.js';

export default function useVoyage({ onSpot = null, voyageKey, voyage, inspector, inspectors, portMisData = NO_PORTMIS, pilotForecast = {}, onGoHome, onModeChange, initModeOverride = null,
  /* ★ 2.87 (검수사 지시 2026-08-29) — «홈화면에서 물었으면 홈화면에서 보여주고 닫아도 홈화면이어야 합니다».
       홈 미르가 «플랜 보여줘» 하면 App 이 **주소를 바꾸지 않고** 홈 위에 이 화면을 덮어 띄운다.
       그때 mirPlan={what,bay} 이 들어온다 — 플랜만 보이면 되므로 그 화면의 자동 팝업은 재운다. */
  mirPlan = null, onMirPlanClose = null, resumeSpot = null, onResumed = null, findOn = false, workOn = false }) {   // 5.73 resumeSpot — 하던 자리로   // 4.22-04: voyages·heartbeat 는 작업 시작 탭의 통합 검색 창(2.36)에만 쓰여 그 창과 함께 뺐다 — 전 항차 질문은 떠 있는 미르(App MirFab)가 받는다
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
  const workNewOn = workOn;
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
    return false;   // 자료 없음 글은 문패가 그린다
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
  //  ★ 신구 화면 2단 길 잇기 — 새 작업 화면(workOn)이면 [작업 시작] 탭은 늘 베이뷰 덮개다. 적어 둔 방식(workStyle)은 두고 «읽는 값»만 바꿔, 옛 «기존 방식»으로 가는 길을 한 자리에서 막는다.
  //    LOLO 배는 덮개가 없어 적어 둔 값 그대로. 읽는 자리는 모두 styleNow 를 본다(쓰는 자리는 setWorkStyle 그대로).
  const styleNow = workOn && !isLoloShip ? 'bayview' : workStyle;
  //  'work' 를 끄는 순간 하던 덮개를 지킨다 — 적어 둔 방식이 classic 이면 끄자마자 덮개가 닫히므로 'bayview' 로 적는다(덮개가 다시 태어나지 않게 효과가 아니라 그리는 중에 맞춘다).
  const [wasWork, setWasWork] = useState(workOn);
  const [offToClassic, setOffToClassic] = useState(false);   // 기존 방식으로 일하다 켰으면 끌 때도 기존 방식으로(하던 장·단·자동/수동은 탭 기억 gm_wctx 가 잇는다)
  if (wasWork !== workOn) {
    setWasWork(workOn);
    if (!workOn && tab === 'search' && !isLoloShip && !offToClassic) setWorkStyle('bayview');
    setOffToClassic(workOn && tab === 'search' && !isLoloShip && workStyle === 'classic');
  } else if (offToClassic && tab !== 'search') setOffToClassic(false);
  //  새 작업 화면을 나가면 넘겨받은 문장 질문은 버린다 — 남으면 다음에 열 때마다 답 판이 뜬다
  useEffect(() => { if (workOn && !isLoloShip && tab !== 'search') setRelayQ(''); }, [tab]);   // eslint-disable-line react-hooks/exhaustive-deps
  //  5.73 «지금 여기» — 새 화면을 켠 폰에서만 App 이 onSpot 을 준다. 내 마지막 완료 시각이 «마지막 확인» 이 된다(터미널이 채운 완료는 by 가 비어 안 섞인다).
  const myDoneAt = onSpot ? Object.values(compMap).reduce((m, v) => (v && v.by === inspector && Number(v.at) > m ? Number(v.at) : m), 0) : 0;
  useEffect(() => {
    if (!onSpot || mirPlan || !voyageKey || viewCraneNow()) return undefined;   // 5.76: 보기만 하는 동안의 자리는 «지금 여기»에 남기지 않는다
    const screen = tab === 'search' && styleNow === 'bayview' ? 'bayview' : ['search', 'bay', 'lolo'].includes(tab) ? tab : 'list';
    const put = () => onSpot({ voyageKey, mode, screen, vsl: voyage?.info?.vsl || '', doneAt: myDoneAt });
    put();
    window.addEventListener('equipChanged', put);
    return () => window.removeEventListener('equipChanged', put);
  }, [onSpot, voyageKey, mode, tab, styleNow, myDoneAt]);   // eslint-disable-line react-hooks/exhaustive-deps
  //  5.76 관리자 호기 보기 — 이 배를 나가면 끝난다. 기존 방식에서 호기를 고르면 그 호기의 베이를 보이게 베이뷰로 옮기고, 끝내면 되돌린다.
  const viewEq = useViewCrane();
  const _fromClassic = useRef(false);
  useEffect(() => () => clearViewCrane(), [voyageKey]);
  useEffect(() => {
    if (viewEq) {
      if (tab === 'search' && styleNow === 'classic' && !isLoloShip) { _fromClassic.current = true; setBvAuto(null); setWorkStyle('bayview'); }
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
      setMode(g.mode); if (!(_hoRef.current.workOn && _hoRef.current.workStyle === 'bayview' && !_loloRef.current)) setWorkStyle('classic'); setTab('search'); setMirGoto(g);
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
  _hoRef.current = { tab, workStyle: styleNow, workOn };
  useEffect(() => {
    const on = (e) => {
      const d = (e && e.detail) || {};
      if (d.relay || (d.voyageKey && String(d.voyageKey) !== String(voyageKey))) return;
      const c = _hoRef.current;
      if (c.tab === 'search' && (c.workStyle !== 'bayview' || c.workOn)) return;   // 이미 떠 있다 — SearchPanel 이 바로 받는다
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
  const wideFind = isWide && findUi && tab === 'find';   // 컴의 새 화면 [찾기] — 왼쪽 찾기 · 가운데 데이터 검증 · 오른쪽 상세
  const detailPanelHere = isWide && (tab === 'list' || (findUi && (tab === 'find' || (tab === 'bay' && !_sideCanc)))) && !!detailC   /* 2단 — 컴의 새 화면은 베이 탭에도 오른쪽 상세 칸 */
    && !((detailC._mode === 'discharge' || detailC._mode === 'loading') && detailC._mode !== mode);
  //  5.23-04 감사: 우측 칼럼에 연 상세는 탭·모드를 바꾸면 닫는다 — 그대로 두면 바뀐 화면에서 같은 컨이 가운데 창으로 튀어 떴다.
  //    가운데 창(모달)으로 연 상세는 손대지 않는다(다른 탭에서 고르고 탭을 옮기는 흐름이 있다). 앞 렌더의 칼럼 여부는 아래 효과가 적는다.
  //    그림을 그리기 전에 닫아(useLayoutEffect) 가운데 창이 한 번 깜박이지 않게 · 칼럼에 있던 그 컨일 때만 닫는다(같은 순간 새로 고른 컨은 연다).
  const _panelWasRef = useRef(null);
  useLayoutEffect(() => { if (_panelWasRef.current && _panelWasRef.current === detailC) setDetailC(null); }, [tab, mode]);   // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { _panelWasRef.current = detailPanelHere ? detailC : null; });
  //  5.73 — ofC·extra 는 새 작업 화면의 [되돌리기]가 쓴다(상세 창을 띄우지 않고 그 취소 길만 — prop 셈은 이 한 벌).
  const markMade = async (mo, hm) => {
                  if (!window.confirm(`제작컨 ${mo.n}대(${mo.cns.join(', ')})를 수기 확인으로 완료 처리할까요?\n시각은 이 ${mode === 'discharge' ? '양하' : '선적'}의 마지막 완료 ${hm} 로 적습니다.`)) return;
                  try { const n = await fbMarkMadeDone(voyageKey, mode, mo.cns, mo.lastAt, inspector); alert(`✅ 제작컨 ${n}대 수기 확인 완료(${hm})`); }
                  catch (e) { alert(`❌ 제작컨 수기 확인 실패 — ${e?.message || e}`); }
                };
  const undoSwapFix = async () => { try { await fbRemoveSwapFix(voyageKey, lastSwapFix.id); setLastSwapFix(null); } catch (e) { alert('되돌리기 실패: ' + (e?.message || e)); } };
  const commitMove = async (bay, row, tier) => {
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
              };
  const savePierOf = (pm) => {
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
  };
  const removePm = async (pm, matchedKey, vsl) => {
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
                  };
  //  나61 — «자료 대기» 칸을 누르면 그쪽으로 가면서, 보여 줄 예보가 있을 때만 «알릴 것» 판(지금 예보 카드)을 연다. 목록 판에는 카드가 이미 있어 열지 않는다.
  const pickSide = (m) => {
    setMode(m);
    if (!findUi || tab === 'list' || (isWide && tab === 'find') || (m === 'loading' ? hasLoa : hasDis) || sideCancelled(voyage?.info, m)) return;
    const f = voyage?.info?.forecast;
    if (f && (f.mode || 'loading') === m && !Object.keys(voyage?.[m]?.ediContainers || {}).length && (f.image || forecastLegendOf(voyage, m))) setNoticeOpen(true);
  };
  const openList = (filter, seed = '') => { setListSeed(seed); setListFilter(filter); setNoticeOpen(false); setTab('list'); };
  const resumeWork = () => {
    if (isLoloShip) { setTab('lolo'); return; }
    const last = readBayLast(voyageKey, mode, inspector);
    if (last && last.bay != null) { setBvResume(last); setWorkStyle('bayview'); }
    setTab('search');
  };
  return { voyageKey, voyage, inspector, inspectors, portMisData, pilotForecast, mirPlan, resumeSpot, hasDis, hasLoa, showDis, showLoa, mode, setMode, findUi, tab, setTab, findSearch, setFindSearch, findRead, setFindRead, noticeOpen, setNoticeOpen, listSeed, bvResume, setBvResume, ownerPick, closeOwnerPick, workStyle, styleNow, setWorkStyle, bvAuto, setBvAuto, moreTabs, setMoreTabs, xrayPrintNow, setXrayPrintNow, hubAuto, setHubAuto, showPrintHub, setShowPrintHub, detailC, setDetailC, workNewOn, reportApi, undoReq, setUndoReq, undoNext, isWide, showWorkReport, setShowWorkReport, resumeReq, setResumeReq, shipLib, diagAutoSpeak, setDiagAutoSpeak, diagDismissed, setDiagDismissed, showPolicyModal, setShowPolicyModal, showSheetPhoto, setShowSheetPhoto, pendingMove, setPendingMove, pendingSwap, setPendingSwap, lastSwapFix, setLastSwapFix, closingOpen, setClosingOpen, listFilter, setListFilter, planOv, _mirOpenPlan, _backToCenter, _closePlanOv, relayQ, setRelayQ, _sideCanc, sec, ediMap, recMap, xrayMap, xraySeals, compMap, shiftingMap, handleSwapTarget, keyInfo, shiftCands, shiftingList, shiftCnSet, shiftEvid, shiftInfo, preGoneInfo, allEdiContainers, swapS, bayDrawContainers, listOnlyLeft, listCell, setListCell, listBusy, listPlace, placeListCn, containersBase, _rzorSrc, _isRzorVoy, _canRzorInput, _deckPlanEff, containers, _bowStern, reefers, rfUnchecked, showReefer, setShowReefer, rfSummary, isLoloShip, mirGoto, rfSkipShip, sealTargets, esealInfo, voyageUi, briefCtx, diagAlerts, bundleRestCns, wideFind, detailPanelHere, markMade, undoSwapFix, commitMove, savePierOf, removePm, pickSide, openList, resumeWork };
}
