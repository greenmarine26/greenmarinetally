// 가이드 작업 패널 (V7.94) — 앱이 크레인 순서대로 다음 컨테이너를 예측 제시, 검수사는 확인/수정만
// 흐름: 장비(호기) 결정 → 접안 방향(좌/우현, 확인 후 저장) → 베이 그룹 결정 → 예측 카드
// 설정 칩(장비·접안·베이)은 항상 표시 — 탭하면 해당 단계로 돌아가 변경 (접안 변경은 재확인)
// 수정 3연속 = 플랜대로 진행되지 않음 → 4.26-02 부터는 말없이 수동으로 넘기지 않고 묻는다(자동 그대로 · 순서 바꾸기 · 수동)
import { logWork, moveThenDone } from '../activityLog.js';   // 5.66 «한 일»
import CnText from './CnText.jsx';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { sizeLenKnown } from '../tallyReport.js';   // 4.88: 규격 길이 한 벌
import { Check, Pencil, Hand, Link2, ChevronLeft, Volume2, VolumeX, AlertTriangle, Snowflake, Loader2, Anchor, Construction } from 'lucide-react';
import { buildGuidedQueue, availableCardsOf, conClassOf, cardMatchesPref } from '../guidedQueue.js';
import { getBayPairs, findTwinCandidate } from '../twin.js';
import { bayGroupCenter, sameBayGroup } from '../swapGrade.js';   // TallyOne 1.8-09: 해치 그룹 계산 단일 소스
import { getShipBayDictData } from '../shipStructure.js';
import { buildBayPagesFromSummary } from '../cargoPlanCore.js';   // 4.42: «23번 / (24)25번» 나눠 고르기 — 베이사전 쪽(카고플랜·보드 그림과 같은 장)
import { buildGangShift, gangName } from '../chiefAnswers.js';   // 2.80-02: «몇 호기 화물인가» 안내 — 계산은 한 벌
import { NUM_INPUT_PROPS } from '../inputUtils.js';
import ConfirmModal, { useConfirm } from './ConfirmModal.jsx';   // TallyOne 1.53: 경고는 앱 안에서 띄운다.
import { useHatchCountConfirm } from './HatchCountConfirm.jsx';   // 4.10: 해치 보고 직전 장수 확인
import { fbHoldContainers, fbReleaseHold, fbCompleteContainer, fbCompleteContainersAtomic, fbUpdateVoyageInfo, fbUpdateRecordSeal, fbSetXraySeal, fbReassignContainerPosition, fbSwapTwinPositions, fbSetActualPosition, fbPeekCompleted, fbAddWorkReport, fbSetInspectorActivity, fbPickIso, fbSetWorkOrder } from '../firebase.js';   // ★ 3.47: 규격 3자 확정
import { workOrderOf, workOrderText, togglePref, ORDER_PREF_KEYS, ORDER_PREF_LABEL, ALL_EQUIP_KEY, LOAD_ORDER_LABEL, LOAD_ORDER_KEYS, modeOrderOf, nextWorkOrder, isDefaultWorkOrder, DEFAULT_ROW_FROM } from '../workOrder.js';   // 4.09: 양하 순서 조건 한 벌(호기별 기억)
import { canWorkNow, workGateText, canRecordWorkNow, recordGateText, craneGoesToView, lookCrane } from '../workChoice.js';
import { viewCraneNow, viewCraneEndWhy } from '../viewCrane.js';
import { useViewCrane } from '../useViewCrane.js';   // 5.76: 관리자 호기 보기   // 3.51: 조회만은 쓰지 않는다 — 보기만
import { askRecordSwitch } from '../modeSwitch.js';   // 5.26: 관리자로 막힌 자리에서 그 자리 작업자 바꾸기(검수사 본인)
import Work2Body from '../work2/Work2Body.jsx';   // 5.73: 새 작업 화면의 몸(그림만 — 판정·저장은 이 파일 것)
import EsealVoiceBar from './EsealVoiceBar.jsx';   // 3.71: ATPR 위해행 엠티 선적 — 엠티실 뒷 세 자리를 음성으로
import { KeyBelowBox, KeyUnknownBox, useKeyInfo, keyBelowSayOnce, tellKeyBlocked } from './KeySlotNotice.jsx';   // 5.64: 키자리 한 벌
import { speak, spellKo, cnSpoken, twinSpoken, cnRate, cnRateStep, setCnRateStep, CN_RATES } from '../voice.js';
import { workPauseOf } from '../mir.js';   // 4.63-04: 내 호기가 작업 중단 중이면 해치커버 물음을 하지 않는다
import { keepCraneFor } from '../craneAsk.js';   // 5.70-02: 장을 고를 때 [내 호기 그대로]를 적는다(첫 확인에서 다시 묻지 않는다)
import { bayModeTargetOf, bayModeDeckGateOf, underHeldOf, bayModeBaysOf, bayModeAutoTierOf, bayModeTierOf } from '../bayMode.js';   // 4.80: 베이모드 — 베이 그림에서 누른 컨을 카드로(판정 한 벌)
import { mirGotoFinished, mirGotoFinish, mirGotoTouch, mirGotoRequest } from '../guideGoto.js';   // 4.40: 미르 [이동] — 끝남은 요청 함 한 곳에(다시 그려져도 다시 안 돈다)
import { isoOtHeightConflict, pickConfirmLineOf, confirmTapLocked } from '../utils.js';   // 4.27-01: 오픈탑 높이 갈림 = 점검요망
import { isoToLabel, hatchPanelDetailOf, hatchReportTs, isoConflictOf, getEquipNumber, setEquipNumber, formatWt, getPierFromBerth, berthSideGuessOf, equipNumbersForPier, seqFullConfirmText , craneModeDoneOf, isHatchSkipShipInfo, dupSealMap, dupSealPartners, predictShiftingFromVoyage, shiftingTruthCheck, buildOccupancy, posKey, berthSideOf } from '../utils.js';   // 2.89-03: 점유 판정 한 벌   // 1.54: 시퀀스 되묻기 문구는 한 벌만 둔다   // 1.76-05: 실번호 중복 판정 단일 소스
import { isoShown } from '../utils.js';   // 4.21: 내부 풀·엠티 표식을 정본 규격 글자로 보여 준다
import { inspectionSealOf, isFullReefer, applySpecialMarks, tagForecastMarks } from '../utils.js';
import SealKnownLine from './SealKnownLine.jsx';   // 4.49: 다른 자료 실 · 세관 잘림 · 실오류 한 줄   // 4.26 작업 카드: 실번호 칸(검수리스트와 한 벌) · 풀 리퍼만 ❄ · 수화물·제작컨·긴급 표시(목록 입구와 한 벌)
import { activeHeldOf, HOLD_REASONS, bayPageSplitOf } from '../utils.js';   // 4.26-02: 지금 걸린 보류 한 벌(완료된 컨은 뺀다 — 미르·갱 배분 답과 같은 목록)
import { loadingSlotOf, guideTwinOf, effectivePos } from '../utils.js';   // 4.23-01 2차(guideTwinOf 는 3차 — 맞교환 자리는 트윈 짝 짐작 안 함): 선적확인 한 번에 저장될 자리 한 벌(맞교환 자리·규격 다른 맞교환)
import PositionEditModal from './PositionEditModal.jsx';
import { ListOnlyBayCard } from './ListPlaceModal.jsx';   // 5.29-01: 리스트만 선적 빈 베이 안내 카드(수동과 한 벌)
import WorkFrame, { WorkBarInfo, bayGroupText } from './WorkFrame.jsx';   // ★ 4.27: 기존 자동 한 화면 틀(맨 위 한 줄 · 위 칸 카드·확인 · 아래 칸 변경 단추)   // 4.23-01 2차: 규격 다른 맞교환은 확인 대신 위치 지정(있는 흐름 그대로)
import { termOpenedCover } from '../gangState.js';   // 4.81: 터미널 반영 홀드 기록 = 커버 열림 증거(열까요 물음을 건너뛴다)
import { buildHatchMessage, shareText } from '../kakaoShare.js';
import { TWIN_MAX_TOTAL_KG, TWIN_CAUTION_TOTAL_KG, twinDiffLimit, twinWtOf } from '../nlSearch.js';

const AUTO_MANUAL_THRESHOLD = 3;   // 수정 연속 N회 → 순서를 묻는다(4.26-02 — 종전 수동 전환)
// TallyOne 1.57: 같은 부류가 몇 대 연속되면 그 흐름으로 보는가 (검수사 확정 2026-08-13 — 3대).
//   2대면 층 순서상 우연히 붙은 것과 구분이 안 되고, 4대면 작은 베이에서 끝날 때까지 안 걸린다.
const STREAM_STREAK = 3;
// V8.50: 갈림 부류 라벨 (streamPref 키 → 표시·음성)
const PREF_LABEL = { F: '풀', E: '엠티', RF: '리퍼', GEN: '일반', '40': '40피트', '20': '20피트', TW: '트윈', SG: '싱글' };   // 4.78: 트윈·싱글 추가

// V9.12(2026-07-27): 양하 홀드까지 끝났을 때 "해치커버 닫을까요?"를 물을지 판정.
//   사용자 확정 — 선적 여부를 확인해서 **선적이 없을 때만** 묻는다.
//     · 그 베이 그룹에 평택 선적분이 있으면(완료·미완료 무관) 묻지 않는다 → 닫는 건 선적 흐름이 맡는다.
//     · 선적 자료(위치 있는 선적 컨)가 아예 없으면 = 모름 → 묻지 않는다.
//       (종전에는 '선적 EDI 미도착'이 '선적 없음'으로 읽혀 닫자고 물었다 — 그 구멍을 막는다.)
//
// ★ 1.82-01 (검수사 메모 2026-08-18 04:56): *"홀드에 선적될 화물이 있는데 커버 클로징 멘트 나옴"*
//   종전 판정에 구멍이 셋 있었다. 셋 다 «닫자고 잘못 묻는» 방향이라 현장에서 그대로 드러났다.
//   ① holdDone 이 `some(완료 1대)` 였다 — 배너는 «홀드 작업이 끝났습니다» 인데 조건은 «홀드를 시작했다».
//      → 그 그룹 홀드의 평택 양하 **잔여 0** 이라야 끝이다.
//   ② loadingHere 가 `_ptk` 를 요구했다 — 자리만 있고 POL 이 안 채워진 선적(가상 EDI·플랜 자리)이
//      «선적 없음» 으로 읽혔다. 선적 섹션에 올라온 컨은 수집기가 이미 평택분만 올린 것이라 _ptk 를 따질 필요가 없다.
//   ③ 베이 짝을 사전에서만 봤다 — 베이사전이 없는 배는 홀수 베이(21)가 짝(20)과 다른 그룹으로 계산돼
//      같은 해치에 실을 화물을 못 봤다. 인접 베이(±1)는 같은 커버로 본다(사전이 있으면 사전이 이긴다).
//   ④ 자리를 모르는 선적이 남아 있으면(리스트만 와서 bay 미상) 어디 실릴지 모르는 것 → 묻지 않는다.
//   ⛔ 판정이 애매하면 **묻지 않는 쪽**으로 기운다 — 검수사 확정 «모를 때는 묻지 않는다».
//      되물음은 성가심이지만, 실을 게 남았는데 닫는 것은 사고다.
export function shouldAskHatchClose(allContainers, group, centerOf, assumeDoneCns = null) {   // 5.61 — assumeDoneCns: 지금 확인할 컨 한 장을 완료로 보고 미리 볼 때(기본 없음 = 기존 그대로)
  const list = Array.isArray(allContainers) ? allContainers : [];
  const isHold = (c) => parseInt(c.tier, 10) < 80;
  // ③ 인접 베이(±1)도 같은 커버로 본다 — 사전이 있으면 centerOf 가 이미 맞춘다.
  const here = (c) => {
    const ctr = centerOf(c.bay);
    if (ctr === group) return true;
    const b = parseInt(c.bay, 10);
    return Number.isFinite(b) && Math.abs(b - group) <= 1;
  };
  // ① 이 그룹 홀드의 평택 양하가 **전부** 끝났는가 (한 대라도 남으면 아직 아니다)
  const holdD = list.filter(c => c._mode === 'discharge' && c._ptk && here(c) && isHold(c));
  // 5.61 — 마지막 홀드 컨의 확인 단추에 «해치커버 닫기» 를 묶을지 미리 볼 때 그 한 장은 완료로 본다(기본은 빈 집합 = 종전 판정 그대로)
  const _assumedDone = assumeDoneCns instanceof Set ? assumeDoneCns : new Set(Array.isArray(assumeDoneCns) ? assumeDoneCns : []);
  if (!holdD.length || holdD.some(c => !c._comp && !_assumedDone.has(c.cn))) return false;
  // 선적 자료를 아는가 — 자리 있는 선적 컨이 하나도 없으면 «모름»
  const loadPlaced = list.filter(c => c._mode === 'loading' && centerOf(c.bay) != null);
  if (!loadPlaced.length) return false;
  // ④ 자리 모르는 선적이 남아 있으면 어디 실릴지 모른다 → 묻지 않는다
  if (list.some(c => c._mode === 'loading' && !c._comp && centerOf(c.bay) == null)) return false;
  // ② 이 그룹에 선적이 있으면 묻지 않는다 (_ptk 를 요구하지 않는다 — 자리만 있는 컨 포함)
  if (loadPlaced.some(here)) return false;
  return true;                                     // 선적 자료가 있고, 이 그룹엔 선적 없음 → 묻는다
}

//  4.25-02 — «다른 갱» 물음을 이미 한 장(항차·모드·장·두 호기). 모듈에 두어 탭을 옮기거나 자동↔수동을 바꿔도 앱을 다시 열기 전까지는 다시 묻지 않는다(감사 기록 — 컴포넌트에 두면 다시 그려질 때마다 물었다).
const _askedGang = new Set();

export default function GuidedWorkPanel({ voyage, voyageKey, inspector, allContainers, workFilter, onSwitchManual, onOpenContainer, onPlaceUnassigned = null, slotGroups = null, workCtx = null, compact = false, suppressBayActivity = false, hatchAuto = false, mirGoto = null, bayPick = null, onBayPickCns = null, bayMini = false, onBayModeBays = null, listOnlyN = 0, onListPlaceBay = null, orderMemo = null, w2 = null, w2Extra = null }) {   // 5.73 orderMemo — 순서 고른 것 적기·되살리기   // 5.29-01 listOnlyN·onListPlaceBay — 리스트만 선적(선적 EDI 아직 없음): 빈 베이 칩과 안내 카드(묶음은 SearchPanel manualGroups 의 listOnly 한 벌)   // 4.80-01 bayMini — 베이모드 켠 동안 카드를 작게(머리·순서·다음 예측·수동 전환 줄을 접고 카드 줄을 한데 모아 단추까지 폰 화면에 든다)   // 4.40 mirGoto — 미르 [이동] 요청 {seq, mode, bay}(guideGoto.js · SearchPanel 이 넘긴다)   // 3.49 hatchAuto — 베이뷰 따라가기: 커버 여닫음을 터미널 실적으로 판정해 자동 기록하므로 «오픈→홀드 진행 / 클로즈» 물음을 띄우지 않는다(검수원 수동 보고는 그대로 남는다)   // 3.48 suppressBayActivity — 베이뷰 «따라가기»: 터미널이 준 베이를 «사람이 고른 자리»로 올리지 않는다   // 3.48 compact — 베이뷰 위 칸(폰 1/3): 설정 줄·«다음 예정» 을 접고 지금 컨 카드와 확인만 남긴다(동작은 같다)   // V9.28 · 1.95: slotGroups — 수동(빈 칸) 계산 한 벌을 받아 병기(검수사 «자동보다 수동이 우선함»)
  const mode = workFilter;                                  // 'discharge' | 'loading'
  const shipImo = voyage?.info?.imo || '';
  const shipName = voyage?.info?.vsl || '';
  // V8.09-17 (메모4)→V8.10: 해치커버 계산·보고를 하지 않는 선박들.
  //   TMPZ는 해치가 자동(유압식)이고, TNJP·RZOR·OBWH도 해치커버 계산 대상이 아니다(사용자 확정 2026-06-19).
  //   네 선박은 해치 대신 주야간 작업갯수를 기록한다(작업보고 WorkReportModal의 주야간 보고). vsl/vslFull 어디든 매칭되면 해치 프롬프트·계산·보고를 건너뛴다.
  const keyInfo = useKeyInfo(voyage);   // 5.64: 키자리
  const isHatchSkipShip = isHatchSkipShipInfo(voyage?.info);   // 1.56-06: 단일 소스(utils) — ATPR 추가(자동 해치, 검수사 확정 2026-08-12)
  //  3.40: 접안 현측은 utils 한 벌로 읽는다 — 수집기가 적는 한글('좌현'·'우현')과 앱이 적는 영문을
  //    같은 답으로 만든다(검수사 «선박이 좌현으로 고정됨 바꿔도 다시바뀜»). 모르는 값은 ''(접안?) 이다.
  const berthGuess = berthSideGuessOf(voyage?.info, voyageKey);   // 5.32-01 자료가 없을 때 앱이 먼저 내미는 방향
  const berthSide = berthSideOf(voyage?.info);              // 'starboard'(우현) | 'port'(좌현) | ''(모름)
  //  ★ 3.3 (김성일 메모 2026-09-03 «양하순서 추가 해상부터»): 양하 로우 순서 — 'land'(기본, 육상→해상) | 'sea'(해상→육상).
  //  ★ 4.09: 로우 방향과 부류 조건(20부터·리퍼부터…)을 **호기별로** 항차 info.workOrder 에 기억한다 — 읽기는 아래 workOrderOf(호기 칸 → 전체 칸 → 옛 seqRowFrom).
  // V8.10: 부두별 장비 목록. PCTC 1~4호기, PNCT 1~5호기(여객석 RORO 1대 추가). 부두 미상이면 1~5 전체.
  const equipNumbers = equipNumbersForPier(getPierFromBerth(voyage?.info?.berth || ''));

  // 장비(호기) — 헤더와 동일한 localStorage 공유 + equipChanged 이벤트 동기화
  const [ownEquip, setEquip] = useState(getEquipNumber());
  const viewEq = useViewCrane(); const equip = viewEq || ownEquip;   // 5.76: 관리자가 보는 호기가 있으면 순서·띠·물음이 그 호기로 선다
  const [equipStep, setEquipStep] = useState(() => !(viewCraneNow() || getEquipNumber()));   // V7.94-23: 장비 미선택 시에만 선택 화면. 이미 있으면 건너뜀(로그인·선박선택 직후 1회만, 교체는 헤더 🏗 탭)
  useEffect(() => {
    const h = (e) => setEquip(e.detail || getEquipNumber());
    window.addEventListener('equipChanged', h);
    return () => window.removeEventListener('equipChanged', h);
  }, []);
  const viewSeen = useRef(viewEq);
  const regWait = useRef(false);
  useEffect(() => {
    if (viewSeen.current === viewEq) return undefined;
    viewSeen.current = viewEq;
    //  5.76(02h 1): 보는 중에 등록해 보기가 끝나면 기기 호기는 한 박자 뒤에 온다 — 호기 고르기를 띄우지 않고 기다린다.
    if (!viewEq && viewCraneEndWhy() === 'reg' && !equip) {
      regWait.current = true;
      const t = setTimeout(() => { regWait.current = false; if (!getEquipNumber()) setEquipStep(true); }, 1500);
      return () => clearTimeout(t);
    }
    regWait.current = false;
    setEquipStep(!equip);
    return undefined;
  }, [viewEq]);   // eslint-disable-line react-hooks/exhaustive-deps   // 5.76: 보기를 켜고 끄면 호기 고르기 칸도 따라간다
  useEffect(() => { if (ownEquip && regWait.current) { regWait.current = false; setEquipStep(false); } }, [ownEquip]);
  const pickEquip = (num) => {
    if (craneGoesToView()) { lookCrane(voyageKey, num); setEquipStep(false); return; }   // 5.76: 등록 없는 관리자는 «보기» — 기기 호기를 적지 않는다
    setEquipNumber(num, { voyageKey, by: inspector });
    setEquip(num);
    window.dispatchEvent(new CustomEvent('equipChanged', { detail: num }));
    setEquipStep(false);
  };
  //  ★ 4.09 — 지금 이 호기에 걸린 순서. 5.32부터 선적도 로우 방향·부류 조건·묶음이 있다(선적 칸은 따로).
  const wo = workOrderOf(voyage?.info, equip);
  //  ★ 5.32 — 양하·선적이 같은 단추·같은 창으로 고른다. 값은 모드마다 따로(선적 칸 loadRowFrom·loadPrefs·loadOrder) — modeOrderOf 한 벌.
  const mo = modeOrderOf(wo, mode);
  const rowFrom = mo.rowFrom;
  const orderPrefs = mo.prefs;
  const orderKey = orderPrefs.join(',');   // useMemo 의존성은 문자열로(배열은 매번 새것이라)
  const modeKo = mode === 'loading' ? '선적' : '양하';
  const orderChanged = rowFrom !== DEFAULT_ROW_FROM[mode === 'loading' ? 'loading' : 'discharge'] || orderPrefs.length > 0 || (mode === 'loading' && mo.loadOrder !== 'pod');
  const [orderOpen, setOrderOpen] = useState(false);

  //  2.90 (검수사 «수동작업 크레인 지정해서 작업하다 자동가이드로 넘어가면 재지정하게 한다 …
  //    자동이든 수동이든 이중지정은 피한다») — 베이·단 선택을 부모(SearchPanel) 한 벌(workCtx)로 올린다.
  //    작업 맥락(호기·베이·단)은 모드가 아니라 작업에 붙는다 — 모드를 오가도 안 사라진다.
  //    workCtx 가 없으면 종전 로컬 상태 그대로(단독 사용 보호). 갱(호기)은 이미 localStorage 한 벌이다.
  //    ⚠ 수동 전용 값은 걸러 받는다 — 미지정 그룹(center -1)·'none' 단은 자동에 없는 개념이다.
  const [_locGroup, _setLocGroup] = useState(null);
  const [_locTier, _setLocTier] = useState(null);
  const selectedGroup = workCtx ? ((workCtx.bay != null && workCtx.bay > 0) ? workCtx.bay : null) : _locGroup; // 그룹 center 베이 번호
  const setSelectedGroup = workCtx ? workCtx.setBay : _setLocGroup;
  const selectedTier = workCtx ? (workCtx.tier === 'none' ? null : workCtx.tier) : _locTier;   // V7.99-8 (메모6): 'hold'|'deck' — 검수사가 누른 작업 단
  const setSelectedTier = workCtx ? workCtx.setTier : _setLocTier;
  // V8.50: 갈림 선택 — 검수사(또는 무언 적응)가 고른 부류 스트림. null = 기본 층 순서.
  const [streamPref, setStreamPref] = useState(null);
  //  5.10: 검수사가 칩을 눌러 정한 우선순위(true) — 3대 연속 감지·베이 묶음/단 이동으로 풀지 않는다(검수사 2026-11-18 01:08 «검수사가 누른게 우선합니다»). 풀리는 길은 같은 칩·[순서대로]·조건창 변경·베이모드 한 대 올리기·모드나 배 바꿈뿐.
  const prefPinRef = useRef(false);
  //  ★ 3.77 — 양하 «베이 먼저»: 트윈이 무게로 싱글이 될 때 한쪽 베이(33 또는 35)를 먼저 몰아 내리는 흐름. null = 짝 번갈아(기본).
  const [bayFirst, setBayFirst] = useState(null);
  //  4.42: bayFirst 는 베이 하나(3.77·미르 [이동]) 또는 베이사전 한 쪽의 베이들 [24, 25](«(24)25번» 단추 — 그 쪽의 40피트와 20피트를 같이 먼저)
  const bfList = bayFirst == null ? [] : [].concat(bayFirst);
  const bfLabel = !bfList.length ? '' : bfList.length === 1 ? `${bfList[0]}번`
    : `(${String(Math.min(...bfList)).padStart(2, '0')})${String(Math.max(...bfList)).padStart(2, '0')}번`;
  const [localGoto, setLocalGoto] = useState(null);   // 4.42: «23번 / (24)25번» 단추 — 미르 [이동](mirGoto)과 같은 길로 간다 {seq, mode, bay, bays, lab, tier, local}
  const singleBaysRef = useRef([]);   // 최근 «짝이 남은 채 혼자 내린» 컨의 베이(최대 2개) — 같은 베이 연속이면 자동으로 베이 먼저
  const [fixOpen, setFixOpen] = useState(false);
  //  ★ 2.80 «자리 확인» 모드 (검수사 확정 2026-08-28) — 엠티 선적에서 계획과 다른 것은 예외가 아니라 정상이다.
  //    실측 STSE 2666W: 선적 456대 중 엠티 367대, 그중 262대(71%)가 계획 자리와 달랐다. 그런데 그것은
  //    «맞바꿈»이 아니라 **줄줄이 밀린 사슬**(최장 76대)이었다 — 손에 잡히는 엠티를 그냥 실은 것.
  //    ⇒ «이 컨을 어디에»가 아니라 **«이 자리에 무엇을»** 로 묻는다. PCTC PDA(Apron Checker)와 같은 방향이고,
  //      앱은 거기에 규격·F/E 맞는 후보를 띄워 주므로 손이 더 적다.
  //    끄고 켤 수 있다 — 풀 선적은 계획대로 들어가므로(실측 89대 중 0대 어긋남) 종전 방식이 낫다.
  const [slotMode, setSlotMode] = useState(false);
  const [fixQuery, setFixQuery] = useState('');
  const [gwLookup, setGwLookup] = useState('');   // 5.61 — ⑤ 작업 시작 탭 끝 4자리 조회 칸(«다른 컨» 말고도 아무 때나 찾는다)
  // V7.94-08: 트윈 수정 — 앞/뒤 두 컨 번호 동시 수정 (사용자 메모 ⑤)
  const [fixQuery2, setFixQuery2] = useState('');
  const [fixPickFront, setFixPickFront] = useState(null);
  //  ★ 5.25 단독 카드에서 고른 «다른 컨» — 고르면 물음창 없이 이 칸에 보이고, 큰 확인 단추가 «선적확인 — ○○○○ 를 이 칸에»로 바뀐다(+ 📍 위치 수정).
  //    검수사 2026-11-26 07:37 «다른컨 컨넘버 4자리 조회후 선택 다음에 선적확인을 누를수 있게 하면 될듯 합니다. 적용 한 순서만 빠지는 거죠»
  //    · 07:39 «위치 수정 버튼도 같이 넣어 주시면 됩니다» · 07:57 «이대로 진행해주새요»(미리보기). 사건 — SWAL 2611N 트윈 수정에서 «적용»을 놓치고 «둘 다 확인»을 눌러 엉킴(00:41).
  const [fixPick, setFixPick] = useState(null);
  const [fixPickBack, setFixPickBack] = useState(null);
  //  ★ 4.26 — 트윈 수정 칸에서 보일 쪽. 'front'(앞만 다름) · 'back'(뒤만 다름) · null(둘 다 다름 — 종전처럼 두 칸). 검수사 2026-10-14 10:33 «앞이 다름 뒤가 다름 그럼 둘다 다름은?»
  const [fixSide, setFixSide] = useState(null);
  // V7.94-08: 홀드 선적 완료 → 다음 베이 선택 프롬프트 (사용자 메모 ②)
  const [deckPromptDone, setDeckPromptDone] = useState(false);
  // V7.94-16: 해치커버 프롬프트 (사용자 요구 — 베이 데크/홀드 완료 시 해치 액션 선택창)
  // V7.99-9 (메모10): 로컬 state만 쓰면 자동→수동→자동 전환 시 GuidedWorkPanel이 언마운트·재마운트되어
  //   플래그가 false로 초기화 → 이미 처리한 해치 프롬프트가 또 떠 다시 눌러야 다음 진행됨.
  //   해결: voyage.info.hatchDone({"discharge_12":"open"...})에 영속 기록하고, 로컬 OR 영속으로 판정.
  const [hatchOpenDone, setHatchOpenDone] = useState(false);    // 양하: 데크 완료 → 오픈 프롬프트 처리됨(로컬 즉시반영)
  const [hatchCloseDone, setHatchCloseDone] = useState(false);  // 홀드 완료 → 클로즈 보고 발송됨(로컬 즉시반영)
  const [hatchBusy, setHatchBusy] = useState(false);
  const [pendingHatch, setPendingHatch] = useState(null);       // 5.61 — 확인은 됐고 완료가 화면에 반영되기를 기다렸다가 보낼 해치 보고 { action, cns, group }
  const pendingHatchRef = useRef(false);                        // 5.61 — 확인→보고 사이 두 번 눌림 방지
  const hatchSendRef = useRef(false);                           // 5.61 — 보고를 보내는 동안 effect 가 다시 돌지 않게
  const [consecFix, setConsecFix] = useState(0);
  const keepAutoRef = useRef('');   // 5.32-02: «순서가 3번 연속 달랐습니다» 에 [자동 그대로] 라고 답한 베이·단 — 같은 베이·단에서는 다시 묻지 않는다
  const awayOkRef = useRef({ key: '', n: 0 });   // 5.32-02: 이 베이·단에서 «이 자리 화물이 아닙니다» 에 [그래도 넣는다] 라고 답한 횟수(양하항 같은 컨만)
  const [busy, setBusy] = useState(false);
  //  ★ 2.75: 보류·해제·싱글 전환
  const [resumeCns, setResumeCns] = useState([]);   // 해제 직후 한 번 맨 앞으로 끌어올릴 컨
  const gwHeadRef = useRef(null);   // 4.26: 카드 화면 머리 줄 — 장·단을 고르면 카드가 화면 위로 오게 스크롤
  const gwChipsRef = useRef(null);  // 4.26: 장 칩 줄 — 지금 장 칩이 보이게 가로 스크롤
  const [pulledBay, setPulledBay] = useState(false);   // 4.80: 띠 문구 — 베이 그림에서 고른 카드면 true(다음 예정에서 올린 카드와 같은 띠·같은 [원래 순서로])
  const [pulled, setPulled] = useState(null);   // 4.26: «다음 예정» 줄로 올릴 때 넣은 resumeCns 배열 그 자체(띠 표시용 — 해제·한 대씩 등 다른 길이 resumeCns 를 새로 정하면 같은 배열이 아니라 띠가 사라진다)
  const [holdOpen, setHoldOpen] = useState(false);  // 사유 고르는 칸 열림
  const [holdNote, setHoldNote] = useState('');     // 직접 입력 사유
  const [holdList, setHoldList] = useState(false);  // «⏸ 보류 N대» 줄 펼침
  const [singleMode, setSingleMode] = useState(false);  // 트윈을 한 대씩
  const [voiceOn, setVoiceOn] = useState(true);
  const [rateStep, setRateStep] = useState(() => cnRateStep());
  useEffect(() => { const h = () => setRateStep(cnRateStep()); window.addEventListener('gm-cn-rate', h); return () => window.removeEventListener('gm-cn-rate', h); }, []);   // 5.35: 설정 창에서 바꾼 속도도 단추 글자에   // 5.34-02: 컨번호 부르는 속도(느리게·보통·빠르게)
  // V7.94-05: 카드 내 실번호/XRAY 번호 인라인 입력 (검수사가 카드에서 바로 확인·입력)
  const [editSealCn, setEditSealCn] = useState(null);
  const confirmedAtRef = useRef(0);   // 5.70-02: 마지막으로 확인(완료)이 찍힌 시각 — 직후 0.8초는 실번호·확인 단추를 막는다(confirmTapLocked)
  const [sealVal, setSealVal] = useState('');
  const [editXCn, setEditXCn] = useState(null);
  const [xVal, setXVal] = useState('');
  const [xEVal, setXEVal] = useState('');

  // TallyOne 1.53: **네이티브 confirm() 을 앱 안 모달로 바꾼다.**
  //   검수사 지적 2026-08-12 — *"경고를 왜 앱용으로 안 띄우고 피씨용으로 띄우냐."*
  //   confirm() 은 브라우저가 페이지 밖에 그리는 창이라, 뜨는 순간 렌더러가 멈춰 **앱이 통째로 굳는다.**
  //   실측(선적 335대) — 이것 때문에 작업이 30분 정지했고 「⇅ 앞뒤 맞교환」에서도 같은 이유로 두 번 얼었다.
  //   ⚠ confirm() 은 동기 반환이라 그대로는 못 바꾼다. ask() 로 **기다릴 수 있는 물음**을 만들어
  //     `if (!(await ask(...))) return;` 한 줄로 갈아끼운다(ChoiceModal 의 useChoice 와 같은 방식).
  //   ⚠ alert() 는 toast.js 가 전역으로 가로채 논블로킹 토스트로 나가므로 그대로 둔다.
  const [confirmState, askConfirm] = useConfirm();
  const [hatchCountEl, askHatchCount] = useHatchCountConfirm();   // 4.10: 해치 오픈·클로즈 보고 직전에 «총 N장» 을 보이고 고르게 한다
  const ask = (opts) => new Promise((resolve) => {
    askConfirm({ ...opts, onConfirm: () => resolve(true), onCancel: () => resolve(false) });
  });
  //  ★ 4.25-02 — 두 단추가 둘 다 일을 하는 물음(«내 갱 그대로» 대 «○호기로 바꾼다» · «이 한 대만» 대 «짝도 확인»).
  //    ✕ 는 어느 쪽도 아니다(null) — 종전 ask 는 ✕ 를 [취소] 단추와 같게 받아, 닫기만 해도 둘째 단추의 일을 했다.
  const askPick = (opts) => new Promise((resolve) => {
    askConfirm({ ...opts, onConfirm: () => resolve('confirm'), onCancel: () => resolve('cancel'), onClose: () => resolve(null) });
  });
  // 알림 전용(선택지 없음) — 문구·방식은 ContainerList·ContainerDetailModal 과 같은 벌을 쓴다.
  const notify = (title, message) => askConfirm({ title, message, confirmLabel: '확인', cancelLabel: '닫기', onConfirm: () => {} });

  // V8.09-16 (사용자 보고 2026-06-18): 실번호 중복 입력 차단. 같은 항차·같은 모드 안에서
  //   같은 실번호를 서로 다른 컨에 입력하면 막는다. 예외: '0000'(실 부족 표기)은 중복 허용.
  //   일반 실(c.sl)·XRAY 실(c._xraySeal.seal) 각각 자기 종류끼리만 비교한다.
  const dupSealOwner = (val, selfCn, kind) => {
    const v = String(val || '').trim();
    if (!v || v === '0000') return null;   // 빈값·0000은 검사 제외
    for (const o of allContainers) {
      if (!o || o.cn === selfCn || o._mode !== mode) continue;
      const ov = kind === 'xray'
        ? String(o._xraySeal?.seal || '').trim()
        : String(o.sl || '').trim();
      if (ov && ov === v) return o.cn;
    }
    return null;
  };

  const saveSeal = async (c) => {
    //  4.26 (재감사 하-B): 실번호 칸이 엠티실을 보여 주며 열렸는데(sl 비어 있음) 고치지 않고 [저장] 하면 쓰지 않고 닫는다 — 안 그러면 sl·이력이 생겨, 뒤에 엠티실 리스트가 고쳐 들어와도 검수리스트가 옛 값을 읽는다.
    if (!String(c.sl || '').trim() && sealVal.trim() && sealVal.trim() === inspectionSealOf(c)) { setEditSealCn(null); setSealVal(''); return; }
    const dup = dupSealOwner(sealVal, c.cn, 'normal');
    if (dup) { alert(`실번호 중복입니다.\n${sealVal.trim()} 은(는) 이미 ${dup} 컨에 입력돼 있습니다.\n(실 부족이면 0000으로 입력하세요.)`); return; }
    await fbUpdateRecordSeal(voyageKey, mode, c.cn, sealVal.trim(), inspector);
    setEditSealCn(null); setSealVal('');
  };
  const saveXSeal = async (c) => {
    const dup = dupSealOwner(xVal, c.cn, 'xray');
    if (dup) { alert(`XRAY 실번호 중복입니다.\n${xVal.trim()} 은(는) 이미 ${dup} 컨에 입력돼 있습니다.\n(실 부족이면 0000으로 입력하세요.)`); return; }
    await fbSetXraySeal(voyageKey, c.cn, xVal.trim(), xEVal.trim(), inspector);
    setEditXCn(null); setXVal(''); setXEVal('');
  };
  //  ★ 4.25-02 (모의 작업 MCAP 2호기 seq47 · OBWH 11대 — 가이드 밖에서 온 X-RAY 컨은 «XRAY 실번호를 먼저 입력하세요» 경고만 뜨고
  //    수정 칸·큰 카드에 입력칸이 없어 리스트 탭으로 6~13번 눌러 돌아가야 했다): 막는 자리에서 **그 컨의 XRAY 입력칸을 바로 연다.**
  //    카드에 있는 컨이면 카드 안 칸이, 카드 밖 컨(수정으로 고른 컨)이면 카드 아래 같은 모양의 칸이 열린다(xrayEditRow 한 벌).
  //    입력 자판은 종전대로 숫자(검수사 확정 2026-06-18 — 실측 XRAY 실 OBWH 2763E 28대·STMJ 2659E 6대 전부 숫자 여섯 자리).
  const needXray = (cn, listTxt = '') => {
    const src = allContainers.find(x => x.cn === cn && x._mode === mode) || {};
    setEditXCn(cn); setXVal(src._xraySeal?.seal || ''); setXEVal(src._xraySeal?.eseal || '');
    alert(`XRAY 실번호를 먼저 입력하세요.\n${listTxt || String(cn || '')}은 XRAY 대상입니다 — 열린 칸에 넣고 [XRAY 저장] 뒤 다시 누르세요.`);
  };

  //  ★ 3.47 — **규격이 자료마다 다른 컨은 여기서 실물을 보고 확정한다.**
  //    검수사 2026-09-14 «불일치가 나온다면 이들은 실물을 보기전에는 확정할수 없습니다. 그러므로
  //    알림을 띄우고 그컨테이너가 **양하 되거나 선적될때** 세개중에 어느것이 맞는지 선택할수 있어야 합니다.»
  //    ⚠ 판정은 만들지 않는다 — utils 의 isoConflictOf 한 벌을 부른다(진단 패널과 같은 답).
  //    ⚠ EDI 자리는 **EDI 제 칸(`iso_edi`)만** 본다. `c.iso` 는 화면마다 병합 규칙이 달라
  //      어느 자료의 값인지 모른다 — 그것을 EDI 라고 띄웠다가 틀린 값이 확정될 뻔했다(감사 지적).
  //      제 칸이 없으면 EDI 자리는 **비운다.** 모르는 것을 지어내지 않는다.
  //    ⚠ **고르기 전이라고 완료를 막지 않는다**(검수사 통보 2026-09-14) — 「미확정」만 보인다.
  const isoPickOf = (c) => c ? isoConflictOf(c.iso_edi || '', c) : null;
  const savePickIso = async (c, src) => {
    if (!c || !src || busy) return;
    if (!inspector) { alert('검수원을 먼저 선택하세요.'); return; }   // §5-3 신원 칸을 빈칸으로 남기지 않는다
    setBusy(true);
    try {
      await fbPickIso(voyageKey, mode, c.cn, src.k, src.iso, src.label, inspector);   // 원문이 아니라 **정규화한 ISO**
      try { speak(`${c.cn} 규격 ${src.spec} 확정했습니다.`, { conversational: true }); } catch { /* 소리 꺼짐 */ }
    } catch (e) {
      //  §4-3 조용히 실패하지 않는다 — 안 저장됐는데 단추만 다시 켜지면 확정한 줄 안다.
      alert(`규격 확정을 저장하지 못했습니다. 다시 눌러 주세요.\n(${(e && e.message) || e})`);
    } finally { setBusy(false); }
  };

  // 접안 방향 저장 — 오선택 방지: 확인 후 저장
  const pickBerth = async (side) => {
    if (!canWorkNow()) { alert(workGateText('작업 설정 변경')); return; }   // 3.51: 조회만은 보기만 — 남의 작업 큐를 바꾸지 않는다
    const label = side === 'starboard' ? '우현' : '좌현';
    const seaRows = side === 'starboard' ? '짝수' : '홀수';
    // 1.53: window.confirm → 앱 안 모달 (렌더러 정지 제거).
    const ok = await ask({
      title: '접안 방향 저장',
      message: `접안 방향을 [${label} 접안]으로 저장합니다.\n(${seaRows} 로우가 해상쪽)\n\n양하/선적 순서가 모두 이 기준으로 계산됩니다. 맞습니까?`,
      confirmLabel: '맞습니다', cancelLabel: '취소',
    });
    if (!ok) return;
    // V9.57(I8): fire-and-forget 저장 실패가 조용히 사라지던 것 — 실패를 알린다
    //  3.40: 검수사가 고른 것은 `berthSidePick` 에도 적는다 — 수집기는 `berthSide` 만 덮으므로
    //    이 칸이 있어야 «바꿔도 다시 바뀌는» 일이 안 난다(utils.berthSideOf 가 이것을 먼저 본다).
    fbUpdateVoyageInfo(voyageKey, { berthSide: side, berthSidePick: side })
      .then(() => logWork('접안 방향 고침', { voyageKey, mode: '' }))
      .catch(e => { console.warn('[V9.57] 접안 방향 저장 실패', e); alert('접안 방향 저장에 실패했습니다. 네트워크 확인 후 다시 선택해 주세요.'); });
  };
  //  ★ 4.09: 양하 순서 조건 저장 — 로우 방향·부류 조건 모두 항차 info.workOrder/{호기} 한 칸에 적는다(PATCH, 다른 호기는 그대로).
  //    종전 3.3 의 «⇄ 육상부터/해상부터» 항차 단위 저장(seqRowFrom)은 읽기만 남는다 — 호기 칸이 없으면 그 값이 로우 방향이다.
  //  ★ 5.32 — 마지막으로 적은 값을 기억해 두고 다음 변경은 그 위에 쌓는다. 항차 구독이 돌아오기 전에 두 번 누르면(묶음 → 육상부터)
  //    화면의 옛 값(wo)을 바탕으로 적어 앞서 고른 것이 지워졌다(연막 smoke_loadbaymode530 이 잡음). 호기가 바뀌거나 구독 값이 더 새로우면 구독 값을 쓴다.
  //    구독 값(wo)이 바뀌면 — 내 저장이 돌아왔든 남이 바꿨든 — 기억은 버리고 구독 값을 쓴다.
  const lastSavedRef = useRef(null);
  const woSig = `${equip}|${voyageKey}|${wo.rowFrom}|${wo.prefs.join(',')}|${wo.loadRowFrom}|${wo.loadPrefs.join(',')}|${wo.loadOrder}|${wo.at}`;
  useEffect(() => { lastSavedRef.current = null; }, [woSig]);
  const woBase = () => {
    const l = lastSavedRef.current;
    return l && l.equip === equip && l.voyageKey === voyageKey ? l.order : wo;
  };
  const saveWorkOrder = async (next) => {
    //  ★ 5.52-03 검수사 2026-12-12 19:38 «검수원들이 버튼을 눌렀을때 반드시 적용되어야 합니다» — 베이모드에서 고른 컨(맨 앞 고정)이 남아 있으면 조건이 안 먹었다. 누르면 맨 앞 고정을 푼다.
    setResumeCns([]); setPulled(null); setPulledBay(false); prefPinRef.current = false; setStreamPref(null);
    if (!canWorkNow()) { alert(workGateText('작업 설정 변경')); return false; }   // 3.51: 조회만은 보기만 — 남의 작업 큐를 바꾸지 않는다
    lastSavedRef.current = { equip, voyageKey, order: next || { rowFrom: 'land', prefs: [], loadRowFrom: 'sea', loadPrefs: [], loadOrder: 'pod' } };
    try { await fbSetWorkOrder(voyageKey, equip, next, inspector); return true; }
    catch (e) { lastSavedRef.current = null; console.warn('[4.09] 작업 순서 저장 실패', e); alert(`${mode === 'loading' ? '선적' : '양하'} 순서 저장에 실패했습니다. 네트워크 확인 후 다시 눌러 주세요.`); return false; }
  };
  //  ★ 5.32 — 그 모드 칸만 바꾼다(양하를 바꿔도 선적 순서, 선적을 바꿔도 양하 순서는 그대로 — nextWorkOrder).
  const pickRow = (r) => { const b = woBase(); if (r !== modeOrderOf(b, mode).rowFrom) saveWorkOrder(nextWorkOrder(b, mode, { rowFrom: r })); };
  const pickPref = (k) => { const b = woBase(); saveWorkOrder(nextWorkOrder(b, mode, { prefs: togglePref(modeOrderOf(b, mode).prefs, k) })); };
  //  5.31 선적 순서 — 도착항 묶음 ⇄ 로우 순서. 호기별(같은 workOrder 칸)로 기억 — 양하 조건은 그대로 둔다.
  const pickLoadOrder = (k) => { const b = woBase(); if (k !== modeOrderOf(b, 'loading').loadOrder) saveWorkOrder(nextWorkOrder(b, 'loading', { loadOrder: k })); };
  const resetWorkOrder = async () => {
    if (!canWorkNow()) { alert(workGateText('작업 설정 변경')); return; }
    const defText = mode === 'loading' ? '해상부터 · 도착항 묶음 · 부류 조건 없음' : '육상부터 · 부류 조건 없음';
    const ok = await ask({
      title: `${modeKo} 순서를 기본으로`,
      message: `${equip || '이 항차'} 의 ${modeKo} 순서 조건을 지우고 기본(${defText})으로 돌립니다.\n기사가 바뀌었을 때 쓰십시오. 맞습니까?`,
      confirmLabel: '맞습니다', cancelLabel: '취소',
    });
    if (!ok) return;
    //  ★ 5.32 — 이 모드 칸만 기본으로(다른 모드 순서는 남긴다). 모두 기본이 되면 호기 칸을 지운다.
    //    호기 칸을 지우면 «전체» 칸이나 옛 항차 단위 seqRowFrom 이 다시 읽힌다 — 그런 칸이 남아 있으면 지워서는 기본으로 안 돌아오므로 기본값을 이 호기 칸에 적어 둔다.
    const next = nextWorkOrder(woBase(), mode, mode === 'loading' ? { rowFrom: 'sea', prefs: [], loadOrder: 'pod' } : { rowFrom: 'land', prefs: [] });
    const fallbackLeft = voyage?.info?.seqRowFrom === 'sea' || (!!equip && !!voyage?.info?.workOrder?.[ALL_EQUIP_KEY]);
    await saveWorkOrder(!fallbackLeft && isDefaultWorkOrder(next) ? null : next);
  };
  const changeBerth = async () => {
    if (!canWorkNow()) { alert(workGateText('작업 설정 변경')); return; }   // 3.51: 조회만은 보기만 — 남의 작업 큐를 바꾸지 않는다
    // 1.53: window.confirm → 앱 안 모달.
    const ok = await ask({
      title: '접안 방향 변경',
      message: '접안 방향을 변경하면 작업 순서(육상↔해상)가 뒤집힙니다.\n변경 화면으로 이동할까요?',
      confirmLabel: '변경', cancelLabel: '취소', danger: true,
    });
    if (!ok) return;
    //  3.40: 검수사가 고른 칸도 같이 비운다 — 하나만 비우면 그 값이 남아 «다시 묻기» 가 안 된다.
    fbUpdateVoyageInfo(voyageKey, { berthSide: '', berthSidePick: '' })
      .then(() => logWork('접안 방향 고침', { voyageKey, mode: '' }))
      .catch(e => { console.warn('[V9.57] 접안 방향 초기화 실패', e); alert('접안 방향 초기화에 실패했습니다. 네트워크 확인 후 다시 시도해 주세요.'); });  // V9.57(I8)
    setSelectedGroup(null);
  };

  // 모드 작업분 (평택분 + 시프팅, 미완료)
  //   1.76-05: `_ptk` 만 보던 것을 `_ptk || _shift` 로 넓혔다 — 검수사 메모 2026-08-16
  //   *"시프팅 화물이 양하대상에 목록에 안보임. 순서에서도 빠짐."* 시프팅은 크레인이 두 번 드는
  //   실작업인데 큐 생성기에 **도달조차 못 했다.**
  //   ⚠ 넓히는 것은 **큐 입력 여기뿐**이다. `_shift` 컨의 `_ptk` 는 false 로 두어
  //     집계·마감텔리·수석 대시보드는 종전 그대로 둔다(검수사 확정 «카운트는 섞지 않는다»).
  const _isWork = (c) => !!(c._ptk || c._shift);
  /* ★ 2.89-03 (검수사 2026-08-30 «수동이 한걸 자동이 모릅니다. 자동은 수동을 무시합니다») —
       수동(번호 수정·직접 입력)이 계획 칸을 **다른 실컨으로 채워 완료**해도 계획 컨은 완료가 아니라서,
       자동 큐가 이미 찬 칸을 또 내밀었다(실측 MCSC 38번 82단 — 5660 실은 칸에 계획컨 1603 재제시).
       칸이 완료 실물로 찼으면 그 칸의 계획 컨은 이름을 빌려준 것(§5-Y-B) — 남은 작업이 아니다.
       점유 판정은 buildOccupancy·posKey 한 벌(수동 SearchPanel 273행과 동일 소스). */
  const _occDone = useMemo(
    () => buildOccupancy(allContainers.filter(c => c._mode === mode), (c) => !!c._comp),
    [allContainers, mode]
  );
  const remaining = useMemo(
    () => allContainers.filter(c => {
      if (!(c._mode === mode && _isWork(c) && !c._comp && c.bay && c.row && c.tier)) return false;
      const o = _occDone.get(posKey(c));
      return !(o && o.done && o.cn !== c.cn);   // 완료 실물이 찬 칸의 계획 컨 제외
    }),
    [allContainers, mode, _occDone]
  );
  const modeAll = useMemo(
    () => allContainers.filter(c => c._mode === mode && _isWork(c) && c.bay),
    [allContainers, mode]
  );

  const bayPairs = useMemo(() => getBayPairs(modeAll, shipImo, shipName), [modeAll, shipImo, shipName]);

  // 베이 → 그룹 center (홀수+짝꿍은 사이 짝수가 center, 단독 홀수는 자기 자신)
  // TallyOne 1.8-09: 계산을 swapGrade.bayGroupCenter 로 단일화.
  //   수동 해치 보고(WorkReportModal)가 같은 그룹 키를 찍어야 자동 유도가 그걸 알아본다.
  //   두 곳이 각자 계산하면 반드시 갈라진다.
  const groupCenterOf = (bayStr) => bayGroupCenter(bayStr, bayPairs);
  //  4.81-01 — 홀드를 내리기 전 먼저 내려야 할 데크가 남은 장(같은 해치 이웃 장 포함). 베이모드(bayPick)와 자동 가이드 홀드 단추가 이 한 함수를 부른다(판정 한 벌 — bayMode.bayModeDeckGateOf).
  const holdDeckGateOf = (center) => bayModeDeckGateOf(remaining, center, groupCenterOf, (a, b) => sameBayGroup(a, b, bayPairs));

  // V7.99-9 (메모10): 해치 처리 영속 상태 — voyage.info.hatchDone["{mode}_{center}"] = 'open'|'close'
  //   모드 전환으로 재마운트돼도 voyage prop은 유지되므로 프롬프트가 다시 안 뜬다.
  /* ★ 2.88 (검수사 지시 2026-08-30) — **커버는 배에 하나뿐이다. 모드로 가르지 않는다.**
       검수사 — *«수동 보고를 하면 자동가이드 사용시 커버가 열린줄도 닫힌줄도 모른단 겁니다»*
     실측 MCSC 633N — 15:28 에 **선적 작업 중** 38번 커버를 닫았는데 장비(4호기)가 양하로 잡혀
     `discharge_38` 로 저장됐다. 선적 화면은 `loading_38` 을 찾으니 없다. 그래서 닫은 커버를
     열린 것으로 알고 데크를 못 열었다(검수사 메모 «데크 선적해야 하는데 데크에 안보인다»).
     ⇒ 키에서 모드를 뺀다. 옛 키는 읽기에서만 받아 준다(이미 쌓인 기록을 버리지 않는다). */
  const hatchKeyOf = (center) => String(center);
  /*  reports 는 시간순 사실이다 — **마지막 보고가 곧 지금 상태**다. */
  //  4.45-01: 마지막 보고의 시각도 돌려준다(lastHatchOf) — 선적 홀드 끝 창이 «이 홀드 선적을 시작한 뒤의 닫힘인가» 를 본다.
  const lastHatchOf = (center) => {
    const reps = voyage?.reports;
    if (!reps) return null;
    let act = null, bestTs = -1;
    for (const r of Object.values(reps)) {
      if (!r || r.type !== 'hatch') continue;
      const bs = Array.isArray(r.bays) ? r.bays : [];
      if (!bs.some((b) => groupCenterOf(b) === center)) continue;
      const ts = hatchReportTs(r);   // 3.49: 자동 기록은 적힌 때가 아니라 사건 시각 — 나중에 적힌 옛 열림이 수동 닫힘을 덮지 않게(2차 감사)
      if (ts >= bestTs) { bestTs = ts; act = r.action; }
    }
    return act ? { act, ts: bestTs } : null;
  };
  const lastHatchAction = (center) => { const h = lastHatchOf(center); return h ? h.act : null; };
  const isHatchDoneSaved = (center, action) => {
    if (center == null) return false;
    //  ① 보고 기록(시간순 마지막)이 진실이다
    const last = lastHatchAction(center);
    if (last) return last === action;
    //  ② 보고가 없으면 표시를 본다 — 새 키(모드 없음) → 옛 키(모드별) 순
    const hd = voyage?.info?.hatchDone || {};
    const v = hd[String(center)] ?? hd[`loading_${center}`] ?? hd[`discharge_${center}`];
    if (v === action) return true;
    // TallyOne 1.8-10: **보고 기록으로 소급 인식**한다.
    //   검수사 지적 2026-08-05 — "닫았는데 또 닫았다는 이야기인데 맞질 않습니다."
    //   1.8-09 는 앞으로의 수동 보고만 hatchDone 에 찍는다. 그러면 이미 보낸 옛 보고
    //   (04:15·04:58 베이 18 CLOSE 등)는 여전히 되묻고, 거기서 누르면 **카톡이 또 나가**
    //   이미 닫은 커버를 또 닫았다고 보고하게 된다. 이중 보고가 되물음보다 나쁘다.
    //   → hatchDone 은 빠른 표시일 뿐이고 **reports 가 진실**이다. 둘 다 본다.
    //   ⚠ 옛 기록엔 mode 가 없다. 있으면 대조하고, 없으면 action+그룹만 맞으면 인정한다 —
    //     잘못 인정해도 결과는 '안 물어봄'이고 필요하면 수동 보고로 언제든 보낼 수 있다.
    const reps = voyage?.reports;
    if (reps) {
      for (const r of Object.values(reps)) {
        if (!r || r.type !== 'hatch' || r.action !== action) continue;
        //  2.88: r.mode 로 거르지 않는다 — 커버는 배의 상태 하나다. 이 줄이 위 사고의 자리였다.
        const bs = Array.isArray(r.bays) ? r.bays : [];
        if (bs.some(b => groupCenterOf(b) === center)) return true;
      }
    }
    return false;
  };
  const markHatchDone = async (center, action) => {
    if (!canWorkNow()) { alert(workGateText('해치 완료 표시')); return; }   // 3.51: 조회만은 보기만 — 남의 작업 큐를 바꾸지 않는다
    if (center == null) return;
    // V9.57(I8): 빈 catch로 조용히 실패하던 것 — 저장 안 되면 모드 전환 때 프롬프트가 또 뜬다. 알린다.
    try { await fbUpdateVoyageInfo(voyageKey, { [`hatchDone/${hatchKeyOf(center)}`]: action }); }   // 4.86-02: 그 해치 한 칸만 쓴다 — 종전엔 화면이 쥔 hatchDone 전체를 덮어, 두 기기가 다른 해치를 동시에 표시하면 한쪽이 사라졌다
    catch (e) {
      console.warn('[V9.57] 해치 처리 상태 저장 실패', e);
      alert('해치 처리 상태 저장에 실패했습니다.\n(저장 안 되면 모드 전환 시 해치 안내가 다시 뜰 수 있습니다.)');
    }
  };

  // 그룹 목록 (남은 작업이 있는 그룹만) — V7.94-23: 홀드/데크 잔여 구분
  // V7.99-8 (메모6): 단(홀드/데크) 선택 버튼에 규격별(20FT/40FT) 내역 표시용 집계 추가.
  const groups = useMemo(() => {
    const is40 = (c) => { const k = sizeLenKnown(c); return k === '40' || k === '45'; };   // 4.88: 규격 길이 한 벌(tallyReport.sizeLenKnown) — 종전 첫 글자 규칙은 «DC40»·«45HC» 를 못 읽었다
    const map = {};
    for (const c of remaining) {
      const center = groupCenterOf(c.bay);
      if (center == null) continue;
      const g = (map[center] ||= { center, bays: new Set(), count: 0, deck: 0, hold: 0, deck20: 0, deck40: 0, hold20: 0, hold40: 0 });
      g.bays.add(parseInt(c.bay, 10));
      g.count++;
      const isDeck = parseInt(c.tier, 10) >= 80, big = is40(c);
      if (isDeck) { g.deck++; if (big) g.deck40++; else g.deck20++; }
      else { g.hold++; if (big) g.hold40++; else g.hold20++; }
    }
    return Object.values(map).sort((a, b) => a.center - b.center);
  }, [remaining, bayPairs]);
  //  ★ 4.26-02 (모의 작업 OBWH 1호기 — «B5·6·7» 이 6번 베이를 끝내자 «B5·7» 로 바뀌어 다른 묶음처럼 보였다) — 묶음 이름은 그 묶음의 **전체 작업분**(완료 포함)으로 짓는다.
  //    대수·단 집계(위 groups)는 종전대로 남은 컨이다. 이름만 고정한다(해치 보고 키·묶음 center 는 손대지 않는다).
  //  ★ 5.29-01 리스트만 선적 — 남은 컨(좌표 있는 컨)으로 만든 groups 는 그대로 두고, 고르는 칩에만 사전 빈 베이를 더한다(groups 를 쓰는 다음 장·해치 판정은 종전 그대로).
  //    묶음은 SearchPanel manualGroups(slotGroups) 의 listOnly 한 벌 — 같은 center 계산(bayGroupCenter·사전 짝).
  const pickGroups = useMemo(() => {
    if (!(listOnlyN > 0) || !Array.isArray(slotGroups)) return groups;
    const have = new Set(groups.map((g) => g.center));
    const extra = slotGroups.filter((x) => x && x.listOnly && !x.noBay && !have.has(x.center))
      .map((x) => ({ center: x.center, bays: new Set(x.bays || []), count: 0, deck: 0, hold: 0, deck20: 0, deck40: 0, hold20: 0, hold40: 0, listOnly: true }));
    return extra.length ? [...groups, ...extra].sort((a, b) => a.center - b.center) : groups;
  }, [groups, slotGroups, listOnlyN]);
  const groupBaysAll = useMemo(() => {
    const m = new Map();
    for (const c of modeAll) {
      const center = groupCenterOf(c.bay);
      const b = parseInt(c.bay, 10);
      if (center == null || !Number.isFinite(b)) continue;
      if (!m.has(center)) m.set(center, new Set());
      m.get(center).add(b);
    }
    return m;
  }, [modeAll, bayPairs]);
  const groupLbl = (center, g) => {
    const set = groupBaysAll.get(center) || g?.bays;
    return set && set.size ? [...set].sort((a, b) => a - b).join('·') : String(center);
  };
  //  ★ 4.42 — «23번 / (24)25번» 나눠 고르기(검수사 2026-10-21 07:20 «베이선택을 23번베이 (24)25번베이로 분리해서 선택할수 있게 … 1(2)3 베이라면 1 번베이 (2)3번 베이로 분리»).
  //    어제 ATPR 2646E 24번 홀드 — 트윈 둘 뒤 싱글로 25번 16대를 먼저 내렸는데 가이드는 같은 칸이면 앞 베이(23)부터라 «23번만» 말했고, 25번으로 옮길 단추가 없었다
  //    (3.77 «N번 베이 먼저» 단추는 트윈 카드 싱글 화면에만 있다). 나누는 기준은 베이사전 쪽(utils.bayPageSplitOf 한 벌 — 사전 없으면 안 나눈다).
  //    누르면 미르 [이동](4.40)과 같은 길 — 그 베이가 든 장·단 → «그 베이 먼저»(bayFirst). 이미 그 쪽이 먼저면 누르면 푼다(트윈으로 복귀와 같다).
  const bayPages = useMemo(() => {
    try { const d = getShipBayDictData(shipImo, shipName); return d && d.bayDef ? (buildBayPagesFromSummary(d.bayDef) || null) : null; }
    catch (e) { console.warn('[자동 가이드] 베이사전 장 목록 실패 — 23번/(24)25번 나눠 고르기를 띄우지 않습니다', e); return null; }
  }, [shipImo, shipName, bayPairs]);   // bayPairs — 트윈 짝과 같은 사전을 본다(사전이 늦게 오면 짝과 함께 다시 읽는다)
  const splitOf = (center, tier = null) => bayPageSplitOf(remaining.filter((c) => groupCenterOf(c.bay) === center
    && (tier === 'deck' ? parseInt(c.tier, 10) >= 80 : tier === 'hold' ? parseInt(c.tier, 10) < 80 : true)), bayPages);
  //    작업 중 칩은 지금 단(tier)을 같이 넘긴다 — 지금 단에서 센 쪽이라, 미르 규칙(선적 홀드 먼저 · 양하 데크 먼저)으로 단을 다시 고르면 다른 단으로 넘어간다(감사 2026-10-21 OBWH 2762E 선적 데크).
  const bfOn = (pt) => bfList.some((b) => pt.bays.includes(b));
  const goBay = (part, tier = null) => {
    if (bfOn(part) && selectedGroup === groupCenterOf(String(part.bay))) { setBayFirst(null); singleBaysRef.current = []; return; }
    if (mirGoto && mirGoto.seq) mirGotoFinish(mirGoto.seq);   // 맡은 미르 [이동] 이 남아 있으면 끝낸다 — 이 단추가 이긴다(끝난 뒤 옛 요청이 다시 돌지 않게)
    setLocalGoto({ seq: Date.now(), mode, bay: part.bay, bays: part.bays, lab: part.lab, tier, local: true });
  };

  //  2.90: 물려받은 베이가 이쪽 묶음 center 와 안 맞으면(짝 계산 입력 차이) 그 베이를 품은 묶음으로
  //    옮겨 앉는다. 품은 묶음도 없으면 비운다 — 이쪽 모집단에 그 베이 일이 없는 것이라 게이트가 다시 묻는다.
  //  ⚠ 2.90(감사 지적): 이 정리는 «물려받은 값 1회»만 한다(아래 ref 로 무장해제). groups 는 remaining
  //    으로만 만들어서, 어느 그룹의 마지막 컨을 끝내면 그 그룹이 목록에서 사라진다 — 그 순간을 «이탈»로
  //    오판해 비우면 방금 뜬 «양하 완료! 해치커버 클로즈» 카드가 한 프레임에 사라진다(소진 ≠ 이탈).
  const _snapArmedRef = useRef(true);   // 마운트 = 물려받는 순간
  useEffect(() => {
    if (selectedGroup == null || !pickGroups.length) return;   // 5.29-01: 리스트만 선적의 빈 베이 칩도 물려받은 베이로 본다
    if (!_snapArmedRef.current) return;
    _snapArmedRef.current = false;
    if (pickGroups.some((g) => g.center === selectedGroup)) return;
    const host = pickGroups.find((g) => g.bays && g.bays.has(parseInt(selectedGroup, 10)));
    if (host) setSelectedGroup(host.center); else setSelectedGroup(null);
  }, [selectedGroup, pickGroups]);

  // ── TallyOne 1.55: **베이 묶음을 바꿀 때 갱(호기)을 되묻는다.** (검수사 확정 2026-08-12)
  //   원문 — *"카톡 내용을 보면 장비를 바꿔서 해야 하는데 4호기로 다함.
  //           이걸로 제출하면 2호기에서 작업한 인원은 그날 인건비를 받지 못함."*
  //   현장에서는 두 갱이 **동시에** 다른 베이를 잡는다(2호기 4·8·12번 / 4호기 16·20·24번).
  //   그런데 앱은 베이 묶음을 바꿔도 갱을 안 물어, 4호기 상태 그대로 2호기 담당 베이를 받아 적었다.
  //   근거는 둘뿐이다 — ① 작업 보고(`voyages/{key}/reports` 의 `equip`+`bays`)
  //                    ② 완료 기록(`completed/{cn}.equip`, 1.55 부터 쌓인다).
  //   근거가 없으면(그 베이 첫 작업) **묻지 않는다.** 추측으로 묻기 시작하면 곧 아무도 안 읽는다.
  const priorEquipOf = (center) => {
    if (center == null) return null;
    let best = null;                       // { equip, at }
    const take = (eq, at) => {
      const e = String(eq || '').trim();
      if (!e) return;
      const t = Number(at) || 0;
      if (!best || t > best.at) best = { equip: e, at: t };
    };
    const reps = voyage?.reports;
    if (reps) {
      for (const r of Object.values(reps)) {
        if (!r || !r.equip) continue;
        if (r.mode && r.mode !== mode) continue;
        const bs = Array.isArray(r.bays) ? r.bays : [];
        if (!bs.some(b => groupCenterOf(b) === center)) continue;   // 베이를 모르는 보고는 근거가 아니다
        take(r.equip, hatchReportTs(r));   // 5.68: 늦게 알린 보고는 말한 시각(saidAt)으로
      }
    }
    for (const c of allContainers) {
      if (!c || c._mode !== mode || !c._comp || !c._comp.equip) continue;
      if (groupCenterOf(c.bay) !== center) continue;
      take(c._comp.equip, c._comp.at);
    }
    return best;
  };

  // 베이 묶음 선택 — 다른 갱이 이미 작업한 베이면 앱 안 모달로 되묻는다.
  //   ⛔ window.confirm 은 쓰지 않는다(1.54 에서 검수 흐름의 네이티브 창을 전부 걷어냈다 — 뜨는 순간 앱이 굳는다).
  //  ★ 4.25-02 (모의 작업 MCAP 2호기 — 한 장 고를 때마다 이 창이 떴고, 큰 초록 단추가 «○호기로 바꾼다» 라 3~5번 남의 호기로 넘어갔다 · 검수사 2026-10-13 00:53 «전부 클로드 안대로 수정»):
  //    큰 단추(기본) = **지금 내 갱 그대로**, 바꾸기는 회색 단추로만. ✕ 로 닫아도 그대로다. 같은 장·같은 두 호기면 이 화면에서 한 번만 묻는다.
  //    한 장을 두 호기가 나눠 하는 것은 흔한 일이다(공유 장) — 묻는 까닭은 «호기를 잘못 고른 채 시작했는지» 한 번 보게 하는 것뿐이다.
  const pickGroup = async (g) => {
    if (!g) return;
    const prior = priorEquipOf(g.center);
    const _gk = prior ? `${voyageKey}|${inspector || ''}|${mode}|${g.center}|${prior.equip}|${equip}` : '';   // 검수원도 열쇠에(같은 창 다음 사람은 다시 묻는다 — 재감사 하)
    if (!viewEq && prior && equip && prior.equip !== equip && !_askedGang.has(_gk)) {   // 5.76: 보기만 할 때는 묻지 않는다(답이 기기 호기를 적는다)
      const bayLbl = `B${groupLbl(g.center, g)}`;   // 4.26-02: 묶음 이름 한 벌
      const pick = await askPick({
        title: '이 베이는 다른 갱도 작업했습니다',
        message: `${bayLbl}는 ${prior.equip}가 작업했습니다.\n지금 내 갱은 ${equip}입니다.\n같은 장을 나눠 하는 것이면 [${equip} 그대로] — 이 베이 작업이 ${equip} 실적으로 올라갑니다.\n호기를 잘못 고른 것이면 [${prior.equip}로 바꾼다].`,
        confirmLabel: `${equip} 그대로`,
        cancelLabel: `${prior.equip}로 바꾼다`,
      });
      _askedGang.add(_gk);
      if (pick === 'cancel') pickEquip(prior.equip);   // 헤더·작업 보고와 한 벌(localStorage + equipChanged)로 같이 바뀐다
      //  5.70-02: [내 호기 그대로]는 «이 장은 내 호기가 한다»는 답이다 — 이 장의 베이(가운데·앞뒤 홀수 포함)를 적어 첫 확인에서 다시 묻지 않는다. ✕(null)는 답이 아니다.
      if (pick === 'confirm') {
        const pair = [g.center - 1, g.center + 1].filter((x) => x > 0 && groupCenterOf(String(x)) === g.center);
        keepCraneFor(voyageKey, equip, [g.center, ...pair, ...(g.bays || []), ...(groupBaysAll.get(g.center) || [])]);
      }
    }
    //  5.76(02g 12): 새 화면은 장과 단을 한 번에 바꾼다 — 따로 바뀌면 앞 단의 카드가 한 번 그려져 «다음 …» 을 헛읽었다. 값은 아래 장 변경 효과가 정하는 것과 같다.
    if (w2 && g.center !== selectedGroup) setSelectedTier(autoTierFor(g.center));
    setSelectedGroup(g.center); setConsecFix(0); setDeckPromptDone(false); setFixOpen(false);
  };

  //  ★ 2.75 **양하 불가(보류)** — 검수사 실측 2026-08-27, 자동 가이드가 그날 세 번 멈췄다.
  //    *«콘이 잠겨 있어서 다음 컨테이너를 양하 하다 보니 자동가이드 멈추고»* — 멈추면 수동으로 가야 했고
  //    수동으로 가면 순서 안내를 잃는다. ⇒ 못 하는 한 대만 빼고 큐는 계속 돈다.
  //    ⚠ 보류는 **완료가 아니다** — 대수·인건비 집계에 안 섞인다(별도 노드 `held`).
  const HEAVY_BLINK_KG = 27000;   // ★ 5.11 — 트윈 카드 무게 칩 깜박임 기준(검수사 2026-11-18 «27톤이상인 컨에 깜박임 효과»)
  const HOLD_LONG_MS = 60 * 60000;   // 검수사 확정: *«콘 잠김은 길어야 1시간이내입니다»* — 넘으면 매 카드마다 묻는다
  //  ★ 4.27: 보류 사유 목록은 utils.HOLD_REASONS 한 벌(수동 한 화면 틀도 같은 목록)
  const held = useMemo(() => activeHeldOf(voyage, mode), [voyage, mode]);   // 4.26-02: 실린(완료된) 컨의 보류는 뺀다 — 종전엔 실어도 «보류 12대» 로 남았다(모의 작업 MCAP 3호기)
  const heldSet = useMemo(() => new Set(held.map((x) => x.cn)), [held]);
  //  ★ 4.26-02 (모의 작업 MCAP 3호기 — 2호기가 건 보류가 3호기 화면에 [해제] 와 함께 떴다): 보류는 항차에 하나다(콘이 잠기면 누구에게나 잠긴 것 — 노드는 그대로).
  //    줄은 «이 장» 과 «다른 장» 으로 나눠 보이고, 다른 장 보류를 풀 때는 누가 무슨 까닭으로 건 것인지 한 번 묻는다. 자리(베이-열-단)도 붙인다.
  const heldSplit = useMemo(() => {
    const byCn = new Map(allContainers.filter((c) => c._mode === mode).map((c) => [String(c.cn || '').toUpperCase(), c]));
    const mine = [], other = [];
    for (const h of held) {
      const c = byCn.get(h.cn);
      const pos = c && c.bay && c.row && c.tier ? `${parseInt(c.bay, 10)}-${c.row}-${c.tier}` : '';
      const here = selectedGroup == null || (!!c && groupCenterOf(c.bay) === selectedGroup);
      (here ? mine : other).push({ ...h, _pos: pos });
    }
    return { mine, other };
  }, [held, allContainers, mode, selectedGroup, bayPairs]);
  //  이 모드의 완료 대수 — «몇 대 지났나»의 기준(새로고침해도 같은 수가 나온다).
  const doneN = useMemo(() => allContainers.filter((c) => c._mode === mode && c._ptk && c._comp).length,
    [allContainers, mode]);
  //  ★ 5.11 — **보류는 되묻지 않는다.** 검수사 2026-11-18 «보류는 한번 눌러노면 검수사가 누르기 전까지 검수사를 재촉하는일이 없어야 합니다
  //    보류된컨 때문에 계속 다른컨작업을 하는데 앱이 중간에 끼어 해제 여부를 물으면 실수를 유발 할수가 있습니다» · 설문 Q21 «묻지 않되, 화면 한쪽에 보류 목록만».
  //    종전(2.75) «콘 잠김은 3대 지나면(1시간 넘으면 매 카드) 맨 앞으로 올려 이제 됩니까» 를 없앴다. 보류 줄(heldEl — 눌러야 펼침)의 [해제] 만 남는다.
  //    보류 컨이 실제로 내려가면(누가 완료하든·터미널 반영이든) activeHeldOf 가 그 보류를 뺀다 — 그 시각에 스스로 풀린다(Q22).
  const holdDue = null;
  const holdGroupOf = (h) => (h?.group ? String(h.group).split(',') : [h?.cn]).filter(Boolean);

  // 선택 그룹의 예측 큐 — V7.99-8 (메모6): 선택된 단(selectedTier)만 큐에 (홀드 작업=홀드만/데크 작업=데크만)
  const queue = useMemo(() => {
    if (selectedGroup == null) return [];
    let targets = remaining.filter(c => groupCenterOf(c.bay) === selectedGroup);
    if (selectedTier === 'deck') targets = targets.filter(c => parseInt(c.tier, 10) >= 80);
    else if (selectedTier === 'hold') targets = targets.filter(c => parseInt(c.tier, 10) < 80);
    //  ★ 2.75: 보류한 컨은 큐에서 뺀다 — 단, 되묻기 차례가 된 것은 다시 넣고 맨 앞으로 끌어온다.
    const dueCns = holdDue ? holdGroupOf(holdDue).map(x => String(x).toUpperCase()) : [];
    targets = targets.filter(c => {
      const cn = String(c.cn || '').toUpperCase();
      return !heldSet.has(cn) || dueCns.includes(cn);
    });
    //  ★ 4.82-01: 위에 보류 컨이 얹힌 컨은 큐에서 뺀다 — 보류를 풀거나 끝낼 때까지 못 내린다(OBWH 15번 베이 15-03-04 보류 → 15-03-02 단독 오답).
    const _ub = mode === 'discharge' ? underHeldOf(remaining, heldSet) : new Map();   // 양하만 — 선적은 아래 칸부터 싣는다
    if (_ub.size) targets = targets.filter(c => !_ub.has(String(c.cn || '').toUpperCase()));
    const dueHere = dueCns.filter((cn) => targets.some((c) => String(c.cn || '').toUpperCase() === cn));
    return buildGuidedQueue({
      containers: targets, mode,
      evenRowsSeaSide: berthSide === 'starboard',           // 우현 접안 = 짝수 로우 해상쪽
      //  4.23-01 3차(재감사 중-2): 맞교환 자리 컨은 칸으로 짝을 짐작하지 않는다 — 트윈 조회(SearchPanel autoMate)와 같은 규칙(utils.guideTwinOf)
      findTwin: guideTwinOf((t, all, used) => findTwinCandidate(t, all, used, shipImo, shipName, remaining)),   // 4.87-05: 칸이 찼는지는 큐에서 뺀 보류·다른 장까지 포함한 남은 컨으로(다른 화면과 같은 짝)
      streamPref,                                           // V8.50: 갈림 선택 부류
      //  4.26 (감사·2차 시뮬 중-1): 되묻기 컨이 **이 큐에 있을 때만** 그것이 맨 앞을 차지한다. 종전엔 다른 장·다른 호기의 콘 잠김 보류가 되묻기 차례가 되면
      //    (이 큐엔 없어 아무것도 안 올리면서) 해제·한 대씩 남은 짝(4.08-02)·한 대만 남은 컨(4.25-02)·다음 예정 줄의 «맨 앞» 을 전부 지웠다.
      frontCns: dueHere.length ? dueHere : (resumeCns.length ? resumeCns : null),   // 2.75: 해제·되묻기는 맨 앞
      rowFrom,                                              // 3.3: 양하 «해상부터» (4.09: 호기별)
      orderPrefs,                                           // 4.09: 양하 부류 조건(리퍼부터·20부터…) — 호기별로 기억한 것 · 5.32: 선적도(선적 칸)
      bayFirst,                                             // 3.77: 양하·선적 «베이 먼저»
      planAll: modeAll,                                     // 3.72-01: 선적 도착항 순위는 완료한 컨을 포함한 전체 계획으로 잰다(진행 중 순위가 안 뒤집히게)
      loadOrder: mode === 'loading' ? mo.loadOrder : 'pod', // 5.31: 선적 순서(도착항 묶음·로우 순서) — 호기별 · 5.32: 포트 블록 · 5.53: 크기 블록
      bayPairs,                                             // 5.53 크기 블록 — 20·40 베이를 한 장으로(큐 대상 장 묶음 groupCenterOf 와 같은 짝 사전)
    });
  }, [remaining, modeAll, selectedGroup, selectedTier, mode, berthSide, bayPairs, shipImo, shipName, streamPref, heldSet, holdDue, resumeCns, rowFrom, orderKey, bayFirst, mo.loadOrder]);

  const card = queue[0] || null;
  const cardRef = useRef(null); cardRef.current = card;   // 5.67-01: 물음창이 떠 있는 동안 바뀐 카드를 알아본다
  //  4.25-02 (2차 시뮬 하): XRAY 입력칸은 그 카드에서만 — 카드가 넘어가면 닫는다(카드 밖 수정 컨의 칸이 다음 카드 아래에 남아 있었다).
  useEffect(() => { setEditXCn(null); setXVal(''); setXEVal(''); setFixPick(null); }, [card?.main?.cn, card?.twin?.cn]);   // 5.25: 고른 컨도 카드가 바뀌면 지운다

  //  5.10: «자리 확인» 칸은 검수사가 [📍 자리 확인 방식으로] 를 눌렀을 때만 열린다(2.80 의 «엠티면 스스로 켬» 을 뺐다 —
  //    검수사 2026-11-18 01:08 «수정은 검수사가 눌러서 해야 오류가 없습니다. 맞게 오는데 수정칸이 열리면 오류를 유발시키는 것입니다»).
  //    누른 카드 한 장에서만 열려 있고 카드(컨 번호)가 바뀌면 도로 닫는다 — 다음 카드가 맞게 오면 그냥 [선적확인] 이다. 카드 개체만 새로 만들어진 것(실시간 갱신)은 컨 번호가 같아 닫지 않는다.
  useEffect(() => { setSlotMode(false); }, [card?.main?.cn, card?.twin?.cn, mode]);

  // V8.50: 갈림 감지 — 지금 바로 내릴 수 있는 카드들에 부류가 섞여 있으면 선택 버튼 제시 (양하만).
  //   1.57: 선적에도 건다. 종전엔 양하 전용이라 선적은 고정 순서(20싱글→트윈→40)밖에 안 나왔다.
  const availCards = useMemo(() => availableCardsOf(queue, mode === 'loading' ? 'below' : 'above'), [queue, mode]);   // ★ 4.26-04: 선적은 선적 판정(아래 먼저) — 순서를 당기는 pullStreamForward(…,'below') 와 같은 판정
  const forkChips = useMemo(() => {
    if (availCards.length < 2) return null;
    const cnt = { F: 0, E: 0, RF: 0, GEN: 0, '40': 0, '20': 0 };
    for (const cd of availCards) {
      const k = conClassOf(cd.main);
      const size = cd.twin ? '20' : k.size;
      cnt[k.fe]++; cnt[size]++;
      if (k.fe === 'F') cnt[k.rf ? 'RF' : 'GEN']++;
    }
    const chips = [];
    if (cnt.F && cnt.E) chips.push(['F', cnt.F], ['E', cnt.E]);
    if (cnt.GEN && cnt.RF) chips.push(['GEN', cnt.GEN], ['RF', cnt.RF]);
    if (cnt['40'] && cnt['20']) chips.push(['40', cnt['40']], ['20', cnt['20']]);
    return chips.length ? chips : null;
  }, [availCards, mode]);
  //  ★ 4.78: «트윈부터 / 싱글부터» — 지금 내릴(실을) 수 있는 카드에 트윈과 짝 없는 20피트가 둘 다 있을 때만 뜬다. 판정은 guidedQueue.cardMatchesPref 한 벌.
  //    forkChips(3대 연속 감지의 «혼재» 조건)와 따로 둔다 — 이 칩이 감지 조건을 바꾸지 않게.
  const twinSingleChips = useMemo(() => {
    const tw = availCards.filter((cd) => cardMatchesPref(cd, 'TW')).length;
    const sg = availCards.filter((cd) => cardMatchesPref(cd, 'SG')).length;
    return tw && sg ? [['TW', tw], ['SG', sg]] : null;
  }, [availCards]);

  //  ★ 4.09: 부류 조건(orderKey)이 바뀌면 — 이 기기에서 눌렀든 다른 폰이 바꿨든 — 갈림 칩(일시 «○ 우선 중»)을 끈다.
  //    안 끄면 방금 정한 조건 위에 옛 흐름이 남아 첫 카드가 창의 «1. ○○부터» 와 어긋난다. 저장 응답이 아니라 값이 바뀐 때 끄므로 로컬 반영과 같이 움직인다.
  useEffect(() => { prefPinRef.current = false; setStreamPref(null); }, [orderKey]);
  //  5.10 (독립 감사 상-1): 눌러 둔 칩은 그 배·그 모드 안에서만 — 모드(양하↔선적)나 배가 바뀌면 푼다(패널은 다시 만들어지지 않아 ref 가 새 컨텍스트로 샌다).
  useEffect(() => { prefPinRef.current = false; setStreamPref(null); }, [mode, voyageKey]);

  // V8.50: 선택 부류가 소진되면 자동 해제 — 기본 층 순서로 복귀.
  useEffect(() => {
    if (!streamPref) return;
    if (prefPinRef.current) return;                           // 5.10: 검수사가 누른 칩은 이 묶음에 그 부류가 없어도 둔다(다음 묶음·단에서 이어진다)
    if (!queue.some(cd => cardMatchesPref(cd, streamPref))) setStreamPref(null);
  }, [queue, streamPref]);

  //  ★ 3.77: 고른 베이가 소진되면 자동 해제 — 남은 짝은 다시 트윈으로.
  useEffect(() => {
    if (bayFirst == null) return;
    if (!queue.some(cd => [cd.main, cd.twin].some(x => x && bfList.includes(parseInt(x.bay, 10))))) setBayFirst(null);
  }, [queue, bayFirst]);

  // ★ TallyOne 1.57: 흐름 감지 — 실제로 처리한 컨 3대가 연속 같은 부류면 그 흐름으로 바꾼다.
  //   검수사 원문 2026-08-13: "일단 모든 컨테이너를 기본 컨테이너 취급을 하고 같은 순서로 …
  //     그렇게 하다가 혼재 되어 있을때 연속으로 리퍼(또는 20피트) 먼저 양하를 하는것 같으면
  //     그 순서를 감지 하고 방식을 바꿉니다."
  //   V8.50 의 무언 적응(예측과 1대만 달라도 즉시 재앵커)을 대체한다 — 1대는 우연일 수 있다.
  //   ⓐ 혼재일 때만 본다(forkChips 가 없으면 갈림이 아니다) — 안 그러면 층 순서상 우연히 붙은
  //      3대에도 계속 흐름이 잡힌다.
  //   ⓑ EDI 순번(`eseq`)대로 오름차순 진행 중이면 바꾸지 않는다.
  //      검수사 원문: "단 연속으로 EDI대로 선적할때는 그게 우선입니다."
  //   ⓒ 리퍼는 풀일 때만 리퍼로 센다 — "리퍼 엠티는 일반 엠티랑 같습니다."
  const recentRef = useRef([]);
  const noteWorked = (c, alone = false) => {
    if (!c) return;
    //  ★ 3.77: 짝이 남은 채 혼자 내린 컨(alone)이 같은 베이로 두 번 연속이면 «그 베이 먼저»로 바꾼다(기사가 한쪽 베이를 몰아 내리는 날).
    {
      if (alone) {
        const b = parseInt(c.bay, 10);
        singleBaysRef.current = [...singleBaysRef.current, b].slice(-2);
        const sb = singleBaysRef.current;
        //  ★ 5.52-03 검수사 2026-12-12 19:36 «자동가이드는 완전기본 대로 해주세요 스스로 알아서 하지 않게» — «베이 먼저» 자동 전환을 끈다(검수원이 누를 때만).
      } else singleBaysRef.current = [];
    }
    const k = conClassOf(c);
    const eseq = Number.isFinite(c.eseq) ? c.eseq : null;
    recentRef.current = [...recentRef.current, { fe: k.fe, rf: k.rf, size: k.size, eseq }].slice(-STREAM_STREAK);
    const r = recentRef.current;
    if (r.length < STREAM_STREAK) return;
    if (!forkChips) return;                                   // ⓐ 혼재가 아니면 감지하지 않는다
    if (prefPinRef.current && streamPref) return;             // 5.10: 검수사가 누른 칩(20·40·FR·엠티·리퍼·일반·트윈·싱글)은 3대 연속 감지로 바꾸지 않는다
    if (streamPref === 'TW' || streamPref === 'SG') return;    // 4.78: 검수사가 누른 트윈부터·싱글부터는 3대 연속 감지로 바꾸지 않는다
    if (orderKey) return;                                     // 4.09: 검수사가 기사의 방법을 정해 두었으면 그 방법이 이긴다 — 3대 연속 감지로 바꾸지 않는다
    const sq = r.map(x => x.eseq);
    if (sq.every(v => v != null) && sq.every((v, i) => i === 0 || v > sq[i - 1])) return;   // ⓑ EDI 순번대로면 유지
    let next = null;                                          // 좁은 부류부터 본다
    if (r.every(x => x.fe === 'F' && x.rf)) next = 'RF';
    else if (r.every(x => x.fe === 'F' && !x.rf)) next = 'GEN';
    else if (r.every(x => x.fe === 'E')) next = 'E';
    else if (r.every(x => x.size === '20')) next = '20';
    else if (r.every(x => x.size === '40')) next = '40';
    //  ★ 5.52-03 «스스로 알아서 하지 않게» — 3대 연속 감지로 흐름을 바꾸지 않는다(검수원이 누른 칩만).
    void next;
  };

  // 1.76-05: 실(봉인)번호 중복 — 지금 카드의 컨이 **다른 컨과 같은 실번호**를 달고 있으면 알린다.
  //   검수사 신고 2026-08-16 «MAMP 실번호 중복이 있었는데 알림없음 0570668».
  //   PH0570668 이 MNBU3256200·MNBU4383895 두 대에 함께 들어간 채 둘 다 검수 완료됐다.
  //   판정기(dupSealOwner)는 **손으로 실을 칠 때만** 돌았다 — 리스트가 실어 온 중복은 발동할 자리가 없었다.
  //   판정은 utils.dupSealMap 한 벌(목록 배지·챗봇 답변과 같은 것). 카드가 뜰 때마다 본다.
  const modeDupSeals = useMemo(
    () => dupSealMap(allContainers.filter(c => c && c._mode === mode)),
    [allContainers, mode]);
  const sealDupWarn = useMemo(() => {
    if (!card) return [];
    const out = [];
    for (const [c, lab] of [[card.main, card.twin ? '앞' : ''], [card.twin, '뒤']]) {
      if (!c) continue;
      const partners = dupSealPartners(c, modeDupSeals);
      if (partners.length) out.push({ cn: c.cn, lab, seal: String(c.sl || c.eseal || '').trim(), partners });
    }
    return out;
  }, [card, modeDupSeals]);

  // V7.99-6 (메모3): 트윈 카드 무게 점검 — 합계 55톤 초과 = 싱글 권유, 무게차 부두한계 초과 = 수평 주의.
  //   nlSearch의 검증된 상수 재사용. 부두는 voyage.info.pier(미상이면 보수적 14톤).
  //   ★ 4.08-02: 무게는 갱이 드는 총중량(nlSearch.twinWtOf — EDI 총중량 먼저) · 경보뿐이다(완료를 막지 않는다 — 검수사 2026-10-07).
  const twinWtWarn = useMemo(() => {
    if (!card?.twin) return null;
    const wa = twinWtOf(card.main), wb = twinWtOf(card.twin);
    if (!wa || !wb) return { noWt: true };
    const total = wa + wb, diff = Math.abs(wa - wb);
    const limit = twinDiffLimit(voyage?.info?.pier);
    if (total > TWIN_MAX_TOTAL_KG) return { over: true, total, diff };
    if (diff > limit) return { imbal: true, total, diff, limit };
    if (total > TWIN_CAUTION_TOTAL_KG) return { heavy: true, total, diff };   // 50~55톤 — ★ 5.11 싱글 권유(55톤까지 트윈 가능) · 검수사 2026-11-18 «기본적으로 장비들은 50톤을 기준으로 트윈과 싱글을 정합니다. 하지만 기사의 능력에 따라 55톤까지도»
    return null;
  }, [card, voyage]);

  //  ★ 4.26 — 작업 카드 표시칩 재료. 이 패널의 목록(SearchPanel.allContainers)은 항차 화면 목록과 따로 병합돼 긴급·수화물·제작컨 표식이 없다 —
  //    판정을 새로 만들지 않고 목록 입구 함수 한 벌로 카드 컨에만 찍는다(긴급 = tagForecastMarks · 수화물·제작컨 = applySpecialMarks — 항차 화면 리스트·컨 상세와 같은 값).
  const _urgSet = useMemo(
    () => new Set(Array.isArray(voyage?.info?.forecast?.urgentCns) ? voyage.info.forecast.urgentCns : []), [voyage?.info?.forecast]);
  const markOf = (c) => {
    if (!c) return c;
    const a = (applySpecialMarks(voyage, [c]) || [])[0] || c;
    return (tagForecastMarks([a], _urgSet, null, null, null) || [])[0] || a;
  };

  const groupDone = useMemo(() => {
    if (selectedGroup == null) return 0;
    return allContainers.filter(c => c._mode === mode && c._ptk && c._comp && groupCenterOf(c.bay) === selectedGroup).length;
  }, [allContainers, mode, selectedGroup, bayPairs]);
  const groupTotal = groupDone + (selectedGroup == null ? 0 : remaining.filter(c => groupCenterOf(c.bay) === selectedGroup).length);
  //  ★ 4.25-02 (모의 작업 MCAP 2호기 «B22 31/63 선적 완료!» · OBWH 1호기 데크만 끝났는데 «이 베이 그룹 양하 완료!»): 큐가 비어도 그 묶음에 남은 컨이 있으면 «완료» 라 하지 않는다.
  //    남은 것 = 위 groupTotal 과 같은 remaining 한 벌(머리 «B○ 그룹 — n/N대» 와 같은 수). 왜 큐에 없는지(보류 · 다른 단)만 나눠 말한다.
  const groupLeft = useMemo(() => {
    if (selectedGroup == null) return { n: 0, held: 0, other: 0 };
    const rest = remaining.filter(c => groupCenterOf(c.bay) === selectedGroup);
    const held = rest.filter(c => heldSet.has(String(c.cn || '').toUpperCase())).length;
    const _ub = mode === 'discharge' ? underHeldOf(remaining, heldSet) : new Map();
    const under = rest.filter(c => _ub.has(String(c.cn || '').toUpperCase())).length;   // 4.82-01
    const other = rest.length - held - under;
    return { n: rest.length, held, under, other };
  }, [remaining, selectedGroup, heldSet, bayPairs, mode]);

  // V7.99-8 (메모6): 현재 작업 위치(호기·베이·홀드/데크·잔여 컨번호 리스트)를 inspector 활동에 기록 →
  //   수석이 베이상세에서 "N호기 · 20번 홀드 · 남은 N개"를 보고 그 화면을 연다.
  //   작업 단 = 검수사가 명시적으로 누른 selectedTier(자동판단 아님 — 수석에게 의도를 전달하려면 검수사가 눌러야 함).
  const tierRemainConts = useMemo(() => {
    if (selectedGroup == null || !selectedTier) return [];
    return remaining.filter(c => groupCenterOf(c.bay) === selectedGroup &&
      (selectedTier === 'deck' ? parseInt(c.tier, 10) >= 80 : parseInt(c.tier, 10) < 80));
  }, [remaining, selectedGroup, selectedTier, bayPairs]);
  const tierRemainList = useMemo(() => tierRemainConts.map(c => c.cn), [tierRemainConts]);
  const bayLabelOf = (center) => {
    const bays = groupBaysOf(center);
    if (bays.length === 0) return center != null ? String(center).padStart(2, '0') : '';
    if (bays.length === 1) return bays[0];
    return `${bays[0]}-${bays[bays.length - 1]}`;  // 예: 19-21
  };
  useEffect(() => {
    if (!inspector) return;
    if (selectedGroup == null || !selectedTier || suppressBayActivity) {
      // 베이/단 미선택 = 위치 정보 클리어(항차·모드는 유지) · 3.48 따라가기도 클리어(터미널 추론을 사람 자리로 되먹이지 않는다)
      fbSetInspectorActivity(inspector, voyageKey, mode).catch(e => console.warn('[V9.57] 활동 위치 클리어 실패', e));  // V9.57(I8): 무음 catch → 로그
      return;
    }
    fbSetInspectorActivity(inspector, voyageKey, mode, {
      equip, bayLabel: bayLabelOf(selectedGroup), tier: selectedTier, remain: tierRemainList.length, auto: true,
    }).catch(e => console.warn('[V9.57] 활동 위치 보고 실패', e));  // V9.57(I8): 무음 catch → 로그
  }, [inspector, voyageKey, mode, equip, selectedGroup, selectedTier, tierRemainList.length, suppressBayActivity]);

  // 카드/선택지 음성 안내는 프롬프트 조건(deckDonePromptD 등) 정의 이후로 이동 — 아래 참조.
  const lastSpokenRef = useRef('');

  // V8.09-06 (사용자 보고 2026-06-18): XRAY 대상은 XRAY 실번호(seal) 입력 전까지 양하확인 차단.
  //   기존엔 검증 없이 바로 완료돼, 실 체결 후 실번호 미입력인데도 양하확인됨.
  //   기준: 양하(discharge)에서 c._xray=true인데 c._xraySeal.seal이 비면 차단(공백도 미입력 취급).
  //   미입력 카드를 alert로 알리고 완료 중단. (선적/비XRAY는 영향 없음.)
  const xraySealMissing = (c) => mode === 'discharge' && c?._xray &&
    !String(c?._xraySeal?.seal || '').trim();
  const blockIfXrayMissing = () => {
    const miss = [];
    if (card?.main && xraySealMissing(card.main)) miss.push(card.main);
    if (card?.twin && xraySealMissing(card.twin)) miss.push(card.twin);
    if (miss.length) {
      needXray(miss[0].cn, miss.map((x) => x.cn).join(', '));   // 4.25-02: 경고만이 아니라 첫 컨의 입력칸을 연다
      return true;
    }
    return false;
  };

  //  ★ 4.23-01 2차 — 카드 컨 중 규격·풀엠티·항구가 다른 맞교환(3.13 _assign_warn) 컨. 있으면 큰 확인 단추가 그 자리를 확인하지 않고 위치 지정을 연다.
  const [posFor, setPosFor] = useState(null);
  const singlePosRef = useRef(false);   // ★ 5.11 — 위치 지정 창이 싱글 패널 «이것부터»(실린 칸 지정)에서 열렸나 — 실은 뒤 짝이 아니라 그 베이를 이어 간다
  const [posPick, setPosPick] = useState(false);     // ★ 4.27: 📍 위치 틀림 — 트윈이면 앞·뒤·둘 다 고르는 줄
  const [posTwin, setPosTwin] = useState(null);      // ★ 4.27: «둘 다» — 앞 칸을 고르면 뒤는 짝 칸(3.75 autoTwin)
  const [posMateCn, setPosMateCn] = useState(null);  // ★ 4.27: 한 대만 고쳐 실으면 남은 짝을 바로 다음 카드로
  const warnOf = (cd) => (mode === 'loading' && cd ? [cd.main, cd.twin].filter(Boolean).find((x) => loadingSlotOf(x).kind === 'swapWarn') || null : null);
  // 확인 (트윈은 둘 다 한 번에)
  //  5.61 — 돌려주는 값: 확인을 실제로 찍었으면 true, 취소·차단·자리 지정으로 빠지면 false. 묶음 해치 보고(handleConfirmWithHatch)가 «확인이 된 뒤에만» 보고하도록 한다.
  const handleConfirm = async () => {
    if (!card || confirmTapLocked(busy, confirmedAtRef.current)) return false;   // 5.70-02: 확인 직후 0.8초의 두 번째 누름은 다음 컨을 확인하지 않는다
    if (!canRecordWorkNow() && !(await askRecordSwitch('완료'))) return false;   /* 5.26: 검수사 관리자면 그 자리 호기 창 */   // 3.51: 조회만은 보기만
    if (blockIfXrayMissing()) return false;   // V8.09-06: XRAY 실번호 미입력 차단
    //  ★ 4.23-01 2차: 규격·풀엠티·항구가 다른 맞교환이면 앱이 자리를 정하지 않는다 — 확인 대신 위치 지정을 연다(배정 후 바로 선적확인 켬).
    const _w = warnOf(card);
    if (_w) { setPosFor(_w); return false; }
    setBusy(true);
    try {
      // V8.71: 트윈 완료 2건을 멀티패스 한 번에 — 한 대만 먼저 선적되는 틈 제거.
      // TallyOne 1.55: **완료에 갱(호기)을 남긴다.** 검수사 원문 —
      //   *"장비를 바꿔서 해야 하는데 4호기로 다함. 이걸로 제출하면 2호기에서 작업한 인원은 그날 인건비를 받지 못함."*
      //   이 화면이 갱을 아는 유일한 곳이다(헤더와 localStorage 한 벌 공유). 안 넘기면 기록에 갱이 없다.
      // 5.61 — 완료 함수의 결과를 본다: 이미 완료(ok:false)라 새로 찍지 못했으면 false 를 돌려 묶음 해치 보고를 막는다(기존 화면 동작·기록 고리는 그대로).
      const _doneRes = card.twin
        ? await fbCompleteContainersAtomic(voyageKey, mode, [card.main.cn, card.twin.cn], inspector, (getEquipNumber() || equip))
        : await fbCompleteContainer(voyageKey, mode, card.main.cn, inspector, 'normal', '', (getEquipNumber() || equip));
      confirmedAtRef.current = Date.now();
      await markDischargeSlot(card.main, card.main); if (card.twin) await markDischargeSlot(card.twin, card.twin);   // 5.52-05 맞바꿈 자리에서 내렸으면 그 칸을 실제 자리로
      noteWorked(card.main);   // 1.57: 예측대로 친 것도 흐름 감지에 넣는다(감지 기준은 '실제로 무엇을 쳤나'다)
      setResumeCns([]); setSingleMode(false);   // 2.75: 한 장 넘겼으니 맨 앞 고정도 푼다
      setConsecFix(0);
      setFixOpen(false); setFixQuery('');
      return !(_doneRes && _doneRes.ok === false);   // 5.61 — 새로 찍었으면 true, 이미 완료여서 못 찍었으면 false(해치 보고 없음)
    } finally { setBusy(false); }
  };

  //  ★ 2.75 — **한 대만 내린다(싱글).** 검수사 실측: *«무게 때문에 싱글로 작업하니 자동가이드 사용불가»*.
  //    어느 쪽을 먼저 내릴지는 **캐빈이 정한다** — 검수사 확정 *«캐빈결정. 보통은 갱을 피해서 먼쪽부터»*.
  //    앱은 순서를 정하지 않고 두 대를 나란히 놓고 고르게 한다. 고른 한 대만 완료되고 나머지는 다음 카드로.
  const handleConfirmOne = async (which, opt = {}) => {
    if (!card?.twin || confirmTapLocked(busy, confirmedAtRef.current)) return;   // 5.70-02
    if (!canRecordWorkNow() && !(await askRecordSwitch('완료'))) return;   /* 5.26: 검수사 관리자면 그 자리 호기 창 */   // 3.51: 조회만은 보기만
    if (blockIfXrayMissing()) return;
    const one = which === 'twin' ? card.twin : card.main;
    const mate = which === 'twin' ? card.main : card.twin;   // 4.08-02: 남은 짝
    if (mode === 'loading' && loadingSlotOf(one).kind === 'swapWarn') { singlePosRef.current = !!opt.single; setPosFor(one); return; }   // 4.23-01 2차: 규격 다른 맞교환은 위치 지정으로 · 5.11 싱글 패널에서 왔는지 기억(실은 뒤 그 베이를 이어 감)
    setBusy(true);
    try {
      await fbCompleteContainer(voyageKey, mode, one.cn, inspector, 'normal', '', (getEquipNumber() || equip));
      confirmedAtRef.current = Date.now();
      await markDischargeSlot(one, one);   // 5.52-05
      noteWorked(one, true);
      //  ★ 4.08-02 (검수사 2026-10-07 «하나 처리하면 하나가 사라져 베이에서 직접처리해야 하는 경우»): 짝이 남으면 짝 없는 홀드 20피트(싱글)가 되어 큐 맨 끝으로 밀렸다
      //    (STSE 2677E 실데이터 — 베이 11~13 홀드 6/10장 · 19~21 6/16장). 한 대만 내렸으면 남은 짝을 **바로 다음 카드**로 올린다(홀드·데크 모두).
      //    순서를 정하는 것이 아니라 «짝이 끝나기 전에 다른 카드로 넘어가지 않게» 앞에 두는 것뿐이다 — 다른 컨을 먼저 하려면 [수정]으로 가면 된다.
      //  ★ 5.11 — **싱글모드에서 한 대를 내렸으면 짝이 아니라 그 쪽 베이를 이어 간다.** 검수사 2026-11-18 설문 Q15 «트윈모드에서 싱글모드로 바꾸면 가끔 앞에 내리고 바로 짝컨을 내리려고 합니다.
      //    그럴때에는 앞베이 또는 뒷베이 부터가 적용되어야 하는데 앱은 바로 뒤 짝컨을 내리라고 합니다 . 이떄 부터 검수사는 앱을 사용하지 않습니다.»
      //    ⇒ 싱글 패널(«이것부터»)에서 누른 한 대의 베이를 «베이 먼저»(bayFirst — 3.77 앞/뒤 N번 베이 먼저와 같은 길)로 건다. 남은 짝은 그 베이가 끝난 뒤 순서대로 나온다.
      //    싱글 패널 밖(4.08-02 «앞·뒤·둘 다» 고르기에서 한 대만)은 종전대로 남은 짝을 바로 다음 카드로.
      const _bOne = parseInt(one.bay, 10);
      if (opt.single && Number.isFinite(_bOne)) {
        setConsecFix(0); setFixOpen(false); setFixQuery(''); setSingleMode(false); setResumeCns([]); setBayFirst(_bOne);
      } else {
        setConsecFix(0); setFixOpen(false); setFixQuery(''); setSingleMode(false); setResumeCns(mate && mate.cn ? [mate.cn] : []);
      }
    } finally { setBusy(false); }
  };

  //  ⏸ 양하 불가 — 트윈이면 두 대가 한 몸으로 보류된다(짝만 남으면 큐가 짝 없는 20ft 로 잘못 낸다).
  const doHold = async (reason) => {
    if (!card || busy || !reason) return;
    const cns = [card.main.cn].concat(card.twin ? [card.twin.cn] : []);
    setBusy(true);
    try {
      await fbHoldContainers(voyageKey, mode, cns, reason, inspector, equip, doneN);
      setHoldOpen(false); setHoldNote(''); setSingleMode(false); setResumeCns([]);
      try { speak(`${reason}. 보류했습니다. 다음 컨테이너로 갑니다.`, { conversational: true }); } catch { /* 소리 꺼짐 */ }
    } finally { setBusy(false); }
  };

  //  ▶ 해제 — 검수사가 [해제]를 눌렀거나 되묻기에 «예»라고 답했을 때. 그 컨이 **바로 앞 순서로** 온다.
  const doRelease = async (h, front = true) => {
    if (!h || busy) return;
    const cns = holdGroupOf(h);
    setBusy(true);
    try {
      await fbReleaseHold(voyageKey, mode, cns, inspector, equip);   // 4.78: 해제 기록에 푼 사람·호기
      if (front) setResumeCns(cns.map((x) => String(x).toUpperCase()));   // 4.26-02: 다른 장 보류를 풀면 내 카드 «맨 앞» 을 건드리지 않는다(그 컨은 내 큐에 없다)
      setHoldList(false);
    } finally { setBusy(false); }
  };
  //  4.26-02: 다른 장(남의 호기)의 보류 — 누가 건 것인지 보이고 한 번 묻는다. 큰 단추는 [그대로].
  const releaseOther = async (h) => {
    if (!h || busy) return;
    const who = [h.equip, h.by].filter(Boolean).join(' ');
    const pick = await askPick({   // ✕ 는 아무것도 안 함(null) — ask 는 ✕ 를 둘째 단추(해제)로 받는다
      title: '다른 장의 보류입니다',
      message: `${h.cn}${h._pos ? ` (${h._pos})` : ''}\n보류 사유 «${h.reason}»${who ? ` · 건 사람 ${who}` : ''}\n풀면 그 컨이 그 장 작업 순서에 다시 들어갑니다.`,   // 감사 하-2: 이름 뒤 조사(가/이)를 쓰지 않는 꼴
      confirmLabel: '그대로 둔다', cancelLabel: '해제',
    });
    if (pick === 'cancel') doRelease(h, false);
  };



  // 수정: 실제 나온 컨을 입력 → 그 컨을 완료 처리, 예측 컨은 큐에 남음
  // V8.70: 크로스베이 체인시프트 감안 — 그룹·단 제한을 "필터"에서 "정렬 우선순위"로 완화.
  //   (구 V7.99-8: 현재 단으로만 좁힘 → 다른 베이 계획 컨이 실제로 오면 후보 0건, 현장 진행 불가.)
  //   자기 카드의 반대편 컨도 후보 허용(앞뒤 얽힘: 뒤 예측 컨이 앞 자리에 오는 경우) — 그 칸 자신의 컨만 제외.
  //  ★ 2.80-02 (검수사 확정 2026-08-28) — **다른 베이 화물이면 몇 번 베이·몇 호기 것인지 말한다.**
  //    검수사 원문: *«34번 데크를 선적중인데 18번 데크에 갈 컨테이너 번호가 앱에 입력되면
  //      18번 베이 화물이고 몇번갱이 실어야 될 화물입니다 라고 알려줘야 합니다. PDA는 그렇게 알려줍니다.
  //      우리앱은 갱은 모르지만 베이는 압니다 … 내가 4호기일 때는 3호기로 가게 하라고 안내를 해야 합니다.»*
  //    ⇒ 베이는 컨이 갖고 있고, 갱은 2.62 갱 배분(buildGangShift)이 이미 계산해 둔다. 둘을 잇기만 하면 된다.
  //      갱 배분이 없는 배(사전 미비·갱 수 미정)면 베이만 말한다 — 모르면 «모른다», 지어내지 않는다.
  const gangByBay = useMemo(() => {
    try {
      const gs = buildGangShift(voyage, getShipBayDictData(shipImo, shipName)?.bayDef || null);
      if (!gs || gs.askGangs || !Array.isArray(gs.strip)) return null;
      const m = {};
      for (const g of gs.strip) {
        const found = (gs.gangs || []).find((x) => x.no === g.gang);
        for (const b of (g.members || [])) m[parseInt(b, 10)] = found ? gangName(found) : '';
      }
      return Object.keys(m).length ? m : null;
    } catch (e) { return null; }
  }, [voyage, shipImo, shipName]);

  //  이 컨이 지금 작업 중인 베이 그룹 밖이면 «어디 화물인지» 한 줄로 만든다.
  const otherBayNote = (c) => {
    if (!c || !c.bay) return '';
    const bn = parseInt(c.bay, 10);
    if (!Number.isFinite(bn)) return '';
    if (selectedGroup != null && groupCenterOf(c.bay) === selectedGroup) {
      //  같은 베이 그룹인데 단(홀드/데크)이 다르면 그것만 짚는다.
      const isDeck = parseInt(c.tier, 10) >= 80;
      if (selectedTier === 'deck' && !isDeck) return `${bn}번 홀드 화물입니다`;
      if (selectedTier === 'hold' && isDeck) return `${bn}번 데크 화물입니다`;
      return '';
    }
    const tierTxt = parseInt(c.tier, 10) >= 80 ? '데크' : '홀드';
    const g = gangByBay ? gangByBay[bn] : null;
    if (g && equip && g !== equip) return `${bn}번 ${tierTxt} 화물입니다 — ${g}로 보내십시오`;
    if (g) return `${bn}번 ${tierTxt} 화물입니다 (${g} 구간)`;
    return `${bn}번 ${tierTxt} 화물입니다`;
  };

  const inWorkTier = (c) => {
    if (selectedGroup != null && groupCenterOf(c.bay) !== selectedGroup) return false;
    if (selectedTier === 'deck') return parseInt(c.tier, 10) >= 80;
    if (selectedTier === 'hold') return parseInt(c.tier, 10) < 80;
    return true;
  };
  const matchFor = (q0, excludeCns) => {
    const q = q0.replace(/\s/g, '').toUpperCase();
    if (q.length < 3) return [];
    const ex = new Set((Array.isArray(excludeCns) ? excludeCns : [excludeCns]).filter(Boolean));
    // V8.71: 완료로 기록된 컨도 후보에 포함 — 실물이 눈앞에 있으면 그 완료는 오선적 기록일 확률이 높다(사용자 확정).
    //   렌더에서 ⚠완료 배지 + 선택 시 확인. 정렬은 미완료 우선.
    const hits0 = modeAll.filter(c => !ex.has(c.cn) &&
      (c.cn.includes(q) || (c.l4 || c.cn.slice(-4)).includes(q)));
    //  5.32-02 (시험장 재생 PCSZ 2635E 2호기 — «0745» 에 SKLU0745989·SKLU0745675 가 «끝자리 같은 컨»으로 같이 떴다): 네 글자를 쳤고 끝 4자리가 맞는 컨이 있으면 번호 가운데만 맞는 컨은 후보에서 뺀다.
    const tail = q.length === 4 ? hits0.filter(c => (c.l4 || c.cn.slice(-4)) === q) : [];
    const hits = tail.length ? tail : hits0;
    // 정렬: 현재 카드 자리 > 현재 그룹·단 > 그 외(렌더에서 ⚠ 다른 베이 표시). 완료분은 항상 뒤.
    const pos = card?.main?.pos || (card?.main ? `${card.main.bay}-${card.main.row}-${card.main.tier}` : '');
    const rankOf = (c) => (c._comp ? 10 : 0) + (`${parseInt(c.bay,10)}-${c.row}-${c.tier}` === pos ? 0 : (inWorkTier(c) ? 1 : 2));
    return hits.sort((a, b) => rankOf(a) - rankOf(b)).slice(0, 6);
  };
  // V8.71: 완료 컨을 실제 온 컨으로 지정할 때 확인 — 오선적 기록 안내.
  //   1.53: confirm() → 앱 안 모달. 부르는 쪽이 `await` 하도록 async 로 바뀌었다.
  const confirmIfDone = async (c) => !c?._comp || await ask({
    title: '이미 완료로 기록된 컨',
    danger: true,
    message: `${c.cn}는 이미 선적확인으로 기록된 컨입니다.\n실물이 지금 눈앞에 있다면 앞선 기록이 오선적일 수 있습니다.\n이 자리로 옮기고 진행할까요? (완료 기록은 유지)`,
    confirmLabel: '진행', cancelLabel: '취소',
  });
  const fixMatches = useMemo(() => matchFor(fixQuery, [fixPickBack?.cn, card?.main?.cn]), [fixQuery, remaining, card, fixPickBack]);
  const fixMatches2 = useMemo(() => matchFor(fixQuery2, [fixPickFront?.cn, card?.twin?.cn]), [fixQuery2, remaining, card, fixPickFront]);

  // 5.61 — ⑤ 작업 시작 탭 끝 4자리 조회. «다른 컨»(카드와 다른 컨 확인)으로만 찾던 것을 아무 때나 찾을 수 있게 한다.
  //   같은 끝자리가 여러 대여도 전체 번호·자리를 모두 보여 주고, 고르면 컨 상세를 연다(자동 확정 금지 — 확인 단추를 대신 누르지 않는다).
  const gwLookupHits = (() => {
    const q = String(gwLookup || '').replace(/\s/g, '').toUpperCase();
    if (q.length < 3) return [];
    const hits0 = allContainers.filter((c) => c && c.cn && (c.cn.includes(q) || String(c.l4 || c.cn.slice(-4)).includes(q)));
    const tail = q.length === 4 ? hits0.filter((c) => String(c.l4 || c.cn.slice(-4)) === q) : [];
    const hits = tail.length ? tail : hits0;   // 네 자리면 끝 4자리가 꼭 맞는 컨만(가운데만 맞는 컨 제외) — 기존 matchFor 와 같은 규칙
    const cardPos = card?.main?.pos || (card?.main ? `${card.main.bay}-${card.main.row}-${card.main.tier}` : '');
    const rankOf = (c) => (c._comp ? 10 : 0) + (c._mode !== mode ? 4 : 0) + (`${parseInt(c.bay, 10)}-${c.row}-${c.tier}` === cardPos ? 0 : (inWorkTier(c) ? 1 : 2));
    return hits.sort((a, b) => rankOf(a) - rankOf(b)).slice(0, 8);
  })();

  // V7.94-08: 미배정(위치 빠진) 컨 — 수정으로 밀려난 컨테이너 추적 표시 (사용자 메모 ④)
  /*  ★ 2.98-08 — **큐에서 걸러낸 컨을 여기서 받는다** (검수사 확정 2026-08-31, STSE 2666W 실적용 시뮬).
        `remaining`(233행)은 «완료 실물이 찬 칸의 계획 컨»을 큐에서 뺀다 — **그 판정은 옳다.**
        검수사 확정 — *«모든 선적 자리는 비어 있다. 계획은 보여 주는 것이고 확정은 실물이 실려야 확정이다.
        다만 풀과 특수화물은 예외다.»*
        문제는 뺀 **다음**이었다. 아무 데도 안 내놓아 베이 목록이 비고 「남은 선적 작업이 없습니다」로 끝났다.
        실측(STSE 2666W, 456대) — 자동 가이드는 「없습니다」인데 실제 미완 **8대**. 검수원은 그대로 마감한다.
        수동(SearchPanel:305)은 **같은 판정을 하고도 버리지 않는다** — noBay 그룹으로 옮겨 재배정시킨다.
        자동만 버렸다. ⇒ 좌표 없는 컨과 «계획 자리를 내준 컨»을 **한 그물**로 받는다.
      ⚠ 이름표만 걸린 칸은 여기 안 온다(`o.done` 이 참일 때만). 아직 실리지 않은 계획 컨은 큐에 그대로 남는다. */
  const unassigned = useMemo(
    () => allContainers.filter(c => {
      //  2.98-11: 잣대를 큐(`remaining`)와 같은 `_isWork` 로 맞춘다 — 종전 `c._ptk` 는 시프팅(`_shift`)을 놓쳤다.
      //    큐는 `_ptk || _shift` 로 받는데 이 그물만 `_ptk` 라, 시프팅 컨의 칸이 완료 실물로 차면
      //    큐에서도 빠지고 여기서도 안 잡혀 **2.98-08 이 고친 것과 똑같은 구멍**이 한 부류 옆에 남아 있었다.
      //    (현 21항차는 시프팅 0대라 노출은 없었다. 시프팅 있는 배가 오면 그대로 재발한다.)
      if (!(c._mode === mode && _isWork(c) && !c._comp)) return false;
      if (!c.bay || !c.row || !c.tier) return true;            // 종전: 적부 좌표가 없다
      const o = _occDone.get(posKey(c));
      return !!(o && o.done && o.cn !== c.cn);                 // 2.98-08: 완료 실물이 그 칸을 차지했다
    }),
    [allContainers, mode, _occDone]
  );
  //  2.98-08: 두 부류를 갈라 문구를 정확히 낸다 — 「좌표 없음」과 「자리 내줌」은 검수원이 할 일이 다르다.
  const unassignedTaken = useMemo(
    () => unassigned.filter(c => c.bay && c.row && c.tier).length,
    [unassigned]
  );
  const [showUnassigned, setShowUnassigned] = useState(false);

  // V7.94-16: 그룹(베이) 변경 시 프롬프트 플래그 리셋
  // 1.57: 베이 그룹·단이 바뀌면 최근 처리분(recentRef)도 비운다 — 앞 베이의 흐름을 끌고 오지 않게.
  //  2.90: 물려받은 선택(workCtx)으로 마운트될 때는 지우지 않는다 — 마운트 직후 이 effect 가 한 번 돌아
  //    수동에서 고른 단(selectedTier)을 지우던 것이 «전환하면 재지정» 의 한 축이었다. 진짜 그룹 변경만 지운다.
  const _prevGroupRef = useRef(selectedGroup);
  //  5.62 — 장을 새로 고른 그 순간에만 단을 정한다(한쪽 단만 남음 · 양하 데크 남음). 못 정하면 null = 종전 단 고르기 화면. [뒤로]로 단을 비운 뒤에는 다시 정하지 않는다.
  const autoTierFor = (center) => {
    if (center == null || hatchAuto || ownPause || modeFinished || !canRecordWorkNow()) return null;
    const g = groups.find((x) => x.center === center);
    return g ? (w2 ? bayModeTierOf : bayModeAutoTierOf)({ deck: g.deck, hold: g.hold, lock: mode === 'discharge' && !g.deck && !!holdDeckGateOf(center) }, mode) : null;
  };
  //  3.48 베이뷰 — 덮개가 프리셋(workCtx.presetSeq)으로 베이·단을 **같이** 넣은 그룹 변경은 단을 지우지 않는다.
  //    감사 실측 — 따라가기 중 크레인이 (16)17 로 옮겨 가자 이 효과가 방금 넣은 단을 지워 위 칸이 «작업할 단을 선택하세요» 로 되돌아갔다(띠는 데크인데).
  const _prevPresetRef = useRef(workCtx ? (workCtx.presetSeq || 0) : 0);
  useEffect(() => {
    if (_prevGroupRef.current === selectedGroup) return;
    _prevGroupRef.current = selectedGroup;
    const byPreset = !!workCtx && (workCtx.presetSeq || 0) !== _prevPresetRef.current;
    _prevPresetRef.current = workCtx ? (workCtx.presetSeq || 0) : 0;
    setDeckPromptDone(false); setHatchOpenDone(false); setHatchCloseDone(false); if (!byPreset) setSelectedTier(autoTierFor(selectedGroup)); if (!prefPinRef.current) setStreamPref(null); setBayFirst(null); singleBaysRef.current = []; recentRef.current = [];
  }, [selectedGroup]);
  useEffect(() => { _prevPresetRef.current = workCtx ? (workCtx.presetSeq || 0) : 0; }, [workCtx ? workCtx.presetSeq : 0]);   // 3.48: 단만 바뀐 프리셋도 기준을 맞춰 둔다(다음 «진짜» 그룹 변경이 프리셋으로 오해되지 않게)
  useEffect(() => { if (!prefPinRef.current) setStreamPref(null); recentRef.current = []; }, [selectedTier]);
  //  4.26 (감사 하): «다음 예정» 줄로 올린 카드는 그 장·단에서만 — 장·단·모드를 바꾸면 내린다(돌아왔을 때 예전에 올린 카드가 다시 맨 앞에 서지 않게). 해제·한 대씩이 정한 맨 앞(다른 배열)은 그대로 둔다.
  useEffect(() => { if (!pulled) return; setResumeCns((r) => (r === pulled ? [] : r)); setPulled(null); }, [selectedGroup, selectedTier, mode]);   // eslint-disable-line react-hooks/exhaustive-deps
  //  4.26 — 장·단을 고르면(탭을 옮겨 돌아온 때 포함) 카드 머리를 화면 위로(설계 §0 «스크롤 없이 확인까지» — 항차 화면 위쪽 칸들 때문에 확인 단추가 화면 아래 1,300px 쯤이었다).
  //    카드 머리가 이미 화면 위쪽(45% 안)에 있으면 움직이지 않는다. 카드가 바뀔 때마다가 아니라 장·단·모드가 바뀔 때만. 베이뷰 위 칸(compact)은 안 한다.
  const _hasCard = !!(selectedGroup != null && selectedTier);
  useEffect(() => {
    if (compact || !_hasCard) return;
    const el = gwHeadRef.current;
    if (!el || typeof el.getBoundingClientRect !== 'function' || typeof window === 'undefined') return;
    const r = el.getBoundingClientRect();
    if (r.top > (window.innerHeight || 0) * 0.45 && typeof el.scrollIntoView === 'function') { try { el.scrollIntoView({ block: 'start' }); } catch (e) { /* 옛 브라우저 */ } }
  }, [selectedGroup, selectedTier, mode, compact, _hasCard]);
  //  4.26 (2차 시뮬 하-4): 장 칩 줄은 가로 스크롤 — 지금 장 칩이 첫 화면에 보이게 그 칩 쪽으로 민다.
  useEffect(() => {
    const row = gwChipsRef.current;
    if (!row) return;
    const cur = row.querySelector('[data-gw-cur="1"]');
    if (cur && typeof cur.offsetLeft === 'number') row.scrollLeft = Math.max(0, cur.offsetLeft - 12);
  }, [selectedGroup, selectedTier, compact]);
  //  4.42: 눌린 «(24)25번 먼저 ✓» 칩이 줄 오른쪽 끝에 잘리면 그만큼만 더 민다(폰 412 미리보기 실측 — «✓» 가 화면 밖).
  //    위 효과와 나눈다 — «베이 먼저» 가 바뀔 때마다 줄을 지금 장 칩으로 되돌리면 손으로 밀어 보던 줄이 튄다(감사 권고).
  useEffect(() => {
    const row = gwChipsRef.current;
    const on = row && row.querySelector('[data-gw-split-on="1"]');
    if (!on || !on.getBoundingClientRect) return;
    const rr = row.getBoundingClientRect(), orr = on.getBoundingClientRect();
    if (orr.right > rr.right) row.scrollLeft += orr.right - rr.right + 8;
  }, [bayFirst]);
  useEffect(() => { setBayFirst(null); singleBaysRef.current = []; }, [selectedTier, mode]);   // 3.77: 단·모드가 바뀌면 «베이 먼저» 도 푼다   // V8.50: 단 변경 시 스트림 리셋
  //  5.73 [작업 이어서] — 하던 장·단이 자리 잡은 다음 박자에 고른 순서를 한 번 되살린다(위 «장·단이 바뀌면 푼다» 효과들 뒤에 둔다). 되살리기 전에는 적지 않는다(빈 값이 덮는다).
  const orderDoneRef = useRef(false);
  useEffect(() => {
    const r = orderMemo && orderMemo.restore;
    if (!r || orderDoneRef.current || selectedGroup == null || groupCenterOf(String(r.bay)) !== selectedGroup || (r.tier && selectedTier !== r.tier)) return undefined;
    const t = setTimeout(() => {
      orderDoneRef.current = true;
      if (orderMemo.done) orderMemo.done();
      if (r.stream) { prefPinRef.current = true; setStreamPref(r.stream); }
      if (r.bayFirst != null) setBayFirst(r.bayFirst);
    }, 150);
    return () => clearTimeout(t);
  }, [orderMemo, selectedGroup, selectedTier]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!orderMemo || (orderMemo.restore && !orderDoneRef.current) || selectedGroup == null) return;
    orderMemo.onChange({ stream: prefPinRef.current ? streamPref : null, bayFirst });
  }, [streamPref, bayFirst]);   // eslint-disable-line react-hooks/exhaustive-deps
  //  ★ 4.40 — 미르 [이동](검수사 2026-10-20 18:18 «25번 베이로 옮겨 드릴까요? 되묻고 이동 또는 취소 버튼을 보여주고 이동을 누르면 25번 베이 작업으로 갈수 있게»
  //    · 18:19 «모든 베이를 미르가 이동 시킬수 있게 해주시면 됩니다»). 장 칩을 누른 것과 같은 길로 간다 —
  //    ① 그 베이가 든 장(pickGroup — «다른 갱» 물음 그대로) ② 단(양하: 이 장 데크가 남았으면 데크 — 홀드는 데크 다음(V8.45 게이트) · 아니면 홀드 / 선적: 그 베이 홀드가 남았으면 홀드 · 아니면 데크)
  //    ③ «N번 베이 먼저»(3.77 bayFirst — 남은 쌍은 한 대씩). 장·단이 바뀌면 위 효과들이 bayFirst 를 푸므로 장·단이 자리 잡은 뒤에 건다(이 효과는 그 효과들 뒤에 둔다).
  //    부모(SearchPanel)의 모드 리셋·작업 맥락 되살리기가 같은 커밋에 장을 지울 수 있어 자리 잡을 때까지 0.15초마다 다시 본다(최대 30번 · «다른 갱» 물음 중에는 기다린다).
  //    결과는 앱 띠(writeNotice) 한 줄. 못 옮긴 때만 소리로도 — 옮겼을 때는 미르가 이미 «옮길게요» 라고 말했다.
  //    끝남은 요청 함(guideGoto.js)에 적는다 — 이 화면이 다시 그려져도(탭을 떠났다 오기 · 수동 → 자동) 끝난 [이동] 을 다시 돌리지 않는다(4.40 감사 상-1).
  const _gotoRef = useRef({ seq: 0, tries: 0, busy: false });
  const [_gotoTick, _setGotoTick] = useState(0);
  useEffect(() => {
    //  4.42: «23번 / (24)25번» 단추(localGoto)도 같은 길 — 더 늦게 들어온 요청 하나만 본다
    const g = (localGoto && localGoto.seq && (!mirGoto || !mirGoto.seq || localGoto.seq > mirGoto.seq)) ? localGoto : mirGoto;
    const st = _gotoRef.current;
    if (!g || !g.seq || mirGotoFinished(g.seq)) return undefined;
    const who = (g.local || g.quiet) ? '' : '미르가 ', went = (g.local || g.quiet) ? '' : '로 옮겼어요';   // 5.60 quiet — 양하 홀드 끝 [이 홀드 바로 선적] 도 사람이 누른 것   // 4.42: 단추로 고른 것은 «미르가 … 옮겼어요» 라고 하지 않는다
    mirGotoTouch(g.seq);   // 자동 가이드가 맡았다(항차 화면의 «못 옮김» 시계가 본다)
    if (st.seq !== g.seq) { st.seq = g.seq; st.tries = 0; st.busy = false; st.lastG = undefined; st.lastT = undefined; }
    const again = () => { const t = setTimeout(() => _setGotoTick((n) => n + 1), 150); return () => clearTimeout(t); };
    const note = (m, say) => {
      try { window.dispatchEvent(new CustomEvent('writeNotice', { detail: { message: m } })); } catch (e) { /* 알릴 화면 없음 */ }
      if (say) { try { speak(m, { conversational: true }); } catch (e) { /* 소리 꺼짐 */ } }
    };
    const bay = parseInt(g.bay, 10);
    //  4.42: 단추는 한 쪽의 베이들(«(24)25번» = 24·25)과 그 이름을 같이 넘긴다 — 미르는 베이 하나
    const bays = (g.local && Array.isArray(g.bays) && g.bays.length) ? g.bays.map((b) => parseInt(b, 10)) : [bay];
    const bayName = (g.local && g.lab) ? `${g.lab} 베이` : `${bay}번 베이`;
    //  못 옮기고 멈출 때도 한 줄 — 미르가 이미 «옮길게요» 라고 했다(감사 권고)
    const giveUp = () => { mirGotoFinish(g.seq); console.warn('[미르 이동] 장·단이 자리 잡지 않아 멈춤', g); note(`${who}${bayName}로 옮기지 못했어요 — 장 칩에서 그 베이가 든 장을 눌러 주세요.`, true); return undefined; };
    if (g.mode && g.mode !== mode) return (++st.tries > 30) ? giveUp() : again();   // 모드가 따라오는 중
    const kr = mode === 'loading' ? '선적' : '양하';
    //  그 베이가 든 장 — 그 베이가 끝났으면 같은 장(묶음 가운데가 같은 것 — «24번 베이부터» 처럼 장으로 부른 말)
    const hostOwn = groups.find((x) => x.bays && x.bays.has(bay)) || groups.find((x) => x.center === groupCenterOf(String(bay)));
    //  4.81-01 — 양하: 이 장에 데크가 없어도 같은 해치 이웃 장에 데크가 남았으면 홀드로 가지 않고 그 데크 장으로 간다(단 고르기 화면의 홀드 잠금과 같은 한 함수 holdDeckGateOf — 우회 길을 두지 않는다). 작업 중 칩(단 지정)은 종전대로.
    const _gtGo = (mode === 'discharge' && hostOwn && !(g.local && g.tier)) ? holdDeckGateOf(hostOwn.center) : null;
    const _gtHost = _gtGo ? groups.find((x) => x.center === _gtGo.center) : null;
    //  게이트가 가리킨 데크 장을 장 목록에서 못 찾으면 홀드로 보내지 않는다(잠금 우회 금지) — 데크 안내만 하고 단을 열지 않는다.
    if (_gtGo && !_gtHost) { mirGotoFinish(g.seq); note(`${bayName}는 같은 해치 데크 ${_gtGo.n}대가 남아 홀드로 갈 수 없어요 — 데크를 먼저 내리세요. 장 칩에서 그 데크 장을 골라 주세요.`, true); return undefined; }
    const host = _gtHost || hostOwn;
    if (!host) { mirGotoFinish(g.seq); note(`${bay}번 베이는 ${kr} 남은 작업이 없어요.`, true); return undefined; }
    if (st.busy) return again();                         // «다른 갱» 물음 중 — 답을 기다린다
    //  장·단이 방금 바뀌었으면 한 박자 기다린다 — 같은 커밋의 «장 변경 → 단 지움»(위 효과)이 아직 반영 전이라 옛 단(앞 장의 홀드)을 보고 끝냈다(화면 실측 — B9·10·11 홀드에서 옮기면 단 고르기 화면으로 남음).
    if (st.lastG !== selectedGroup || st.lastT !== selectedTier) { st.lastG = selectedGroup; st.lastT = selectedTier; return (++st.tries > 30) ? giveUp() : again(); }
    if (selectedGroup !== host.center) {
      if (++st.tries > 30) return giveUp();
      st.busy = true;
      Promise.resolve(pickGroup(host)).catch((e) => console.warn('[미르 이동] 장 고르기 실패:', e)).finally(() => { st.busy = false; _setGotoTick((n) => n + 1); });
      return again();
    }
    const bayLeft = remaining.filter((c) => bays.includes(parseInt(c.bay, 10)) && groupCenterOf(c.bay) === hostOwn.center);
    const bHold = bayLeft.filter((c) => parseInt(c.tier, 10) < 80).length;
    const want = (g.local && g.tier) ? g.tier   // 4.42: 작업 중 칩 — 지금 단 그대로
      : mode === 'discharge' ? (host.deck > 0 ? 'deck' : 'hold')
      : (bayLeft.length ? (bHold > 0 ? 'hold' : 'deck') : (host.hold > 0 ? 'hold' : 'deck'));   // 선적 — 그 베이가 끝났으면 장의 홀드 먼저
    if (selectedTier !== want) { if (++st.tries > 30) return giveUp(); setSelectedTier(want); return again(); }
    const tierKo = want === 'deck' ? '데크' : '홀드';
    const lbl = `B${groupLbl(host.center, host)}`;
    const hasBay = queue.some((cd) => [cd.main, cd.twin].some((x) => x && bays.includes(parseInt(x.bay, 10))));
    const sameBF = bfList.length === bays.length && bays.every((b) => bfList.includes(b));
    //  단추는 늘 배열(한 쪽 — 띠도 그 쪽 이름) · 미르는 숫자 하나(띠 «N번 베이 먼저 중» 그대로 — 4.40 R44)
    if (hasBay && !sameBF) { if (++st.tries > 30) return giveUp(); setBayFirst(g.local ? bays : (bays.length === 1 ? bays[0] : bays)); return again(); }   // 다음 박자에 «베이 먼저» 가 걸린 큐의 첫 카드를 보고 알린다
    //  그 베이에 남은 카드가 없으면(장으로 옮김) 앞서 건 «M번 베이 먼저» 를 푼다 — 안 풀면 «이 장 순서대로» 라 말하고 첫 카드는 옛 M번이었다(2차 시뮬 재실행 — 같은 장·같은 단에서 연달아 옮길 때 16/28)
    if (!hasBay && bayFirst != null) { if (++st.tries > 30) return giveUp(); setBayFirst(null); singleBaysRef.current = []; return again(); }
    mirGotoFinish(g.seq);
    if (hasBay) {
      //  «베이 먼저» 는 지금 할 수 있는 카드만 당긴다 — 선적은 아래 칸, 양하는 위 칸이 먼저라 첫 카드가 다른 베이일 수 있다(OBWH 2764W 선적 6번 → 7-04-02 가 먼저). 그때는 그렇다고 말한다.
      const f = queue[0];
      const fb = !!f && [f.main, f.twin].some((x) => x && bays.includes(parseInt(x.bay, 10)));
      const fp = f && f.main ? `${parseInt(f.main.bay, 10)}-${f.main.row}-${f.main.tier}` : '';
      note(fb ? `${who}${kr} ${lbl} ${tierKo}${went} — ${bayName} 카드부터.`
        : `${who}${kr} ${lbl} ${tierKo}${went} — ${bayName} 카드를 앞으로 당겼지만 ${fp} 가 먼저예요(${mode === 'loading' ? '아래 칸부터 싣습니다' : '위 칸부터 내립니다'}).`, !fb);
    } else if (!bayLeft.length) note(`${who}${kr} ${lbl} ${tierKo}${went} — ${bayName}는 남은 컨이 없어 이 장 순서대로예요.`, false);
    else if (mode === 'discharge' && want === 'deck' && !bayLeft.some((c) => parseInt(c.tier, 10) >= 80)) note(`${bayName}는 홀드만 남았어요 — ${host.center === hostOwn.center ? '이 장' : '같은 해치'} 데크 ${host.deck}대를 먼저 내려야 해서(커버 아래) 데크로 왔어요.`, true);
    else note(`${bayName} 남은 컨은 보류 중이에요 — 장만 옮겼어요.`, true);
    return undefined;
  }, [mirGoto && mirGoto.seq, localGoto && localGoto.seq, _gotoTick, mode, groups, remaining, selectedGroup, selectedTier, queue]);   // eslint-disable-line react-hooks/exhaustive-deps

  //  ★ 4.80 — 베이모드 양하: 베이 그림에서 누른 컨을 «작은 카드»로. 검수사 «컨을 선택하면 자동가이드에서 보여준 작은 카드처럼 보였으면 합니다.»
  //    장 칩을 누른 것과 같은 길(pickGroup — «다른 갱» 물음 그대로)로 그 컨이 든 장·단에 가서, 다음 예정 줄과 같은 resumeCns 로 그 컨이 든 카드를 맨 앞에 올린다 —
  //    짝(트윈)이 있으면 큐가 이미 트윈 카드(앞·뒤 두 장 + 일괄 확인)로 묶어 두었다. 완료·싱글 변환·앞뒤 베이 먼저·보류는 이 파일의 종전 함수(handleConfirm·handleConfirmOne·bayFirst·doHold)다.
  //    ⚠ 데크가 남은 장의 홀드 컨은 홀드 단을 열지 않는다(V8.45 게이트와 같다 — 커버 아래라 못 내린다) — 데크로 가서 까닭을 적는다. 끝남은 seq 로 한 번만.
  const _pickRef = useRef({ seq: 0, tries: 0, busy: false, done: 0, lastG: undefined, lastT: undefined });
  const [_pickTick, _setPickTick] = useState(0);
  useEffect(() => {
    const p = bayPick, st = _pickRef.current;
    if (!p || !p.seq || st.done === p.seq || (mode !== 'discharge' && mode !== 'loading')) return undefined;   // 5.30 — 선적 베이모드도(트윈 앞뒤 두 장은 큐가 이미 묶는다)
    if (st.seq !== p.seq) { st.seq = p.seq; st.tries = 0; st.busy = false; st.lastG = undefined; st.lastT = undefined; }
    const again = () => { const t = setTimeout(() => _setPickTick((n) => n + 1), 150); return () => clearTimeout(t); };
    const note = (m) => { try { window.dispatchEvent(new CustomEvent('writeNotice', { detail: { message: m } })); } catch (e) { console.warn('[베이모드] 알릴 화면 없음:', m); } };
    const finish = () => { st.done = p.seq; return undefined; };
    const tg = bayModeTargetOf(remaining, heldSet, p.cn, groupCenterOf, mode);
    const _kr = mode === 'loading' ? '선적' : '양하';
    if (tg.state !== 'ok') {
      note(tg.state === 'held' ? `${String(p.cn)} 는 보류 중입니다 — 보류 목록에서 해제하면 카드로 올라옵니다.` : tg.state === 'under' ? `${String(p.cn)} 는 위에 보류한 ${String(tg.by)} 가 얹혀 있어 못 내립니다 — 그 컨의 보류를 풀거나 먼저 내리세요.` : `${String(p.cn)} 는 남은 ${_kr} 컨이 아닙니다(이미 완료됐거나 평택 ${_kr}분이 아님).`);
      return finish();
    }
    const hostOwn = groups.find((x) => x.center === tg.center);
    if (!hostOwn) { note(`${String(p.cn)} 가 든 장을 찾지 못했습니다 — 장 칩에서 직접 고르세요.`); return finish(); }
    //  4.80-02 — 홀드 컨은 «같은 해치»의 데크가 다 내려간 뒤에만(짝 없는 홀수 베이는 사이 짝수 베이와 다른 장이라 장 단위로만 보면 한 번은 되고 한 번은 막혔다).
    //    막히면 데크가 남은 장(자기 장에 데크가 있으면 자기 장, 아니면 이웃 장)의 데크로 안내한다. 통과는 종전처럼 누른 컨의 장·단.
    const gate = (mode === 'discharge' && tg.tier === 'hold') ? holdDeckGateOf(tg.center) : null;   // 5.30 — 데크 먼저 막기는 양하만(선적 자동 가이드와 같다)
    const host = (gate && !p.openHold && groups.find((x) => x.center === gate.center)) || hostOwn;   // 5.73 p.openHold — 새 화면에서 사람이 [홀드]를 누른 장은 데크가 남아도 그 칸을 연다(02b 2)
    if (st.busy) return again();
    if (st.lastG !== selectedGroup || st.lastT !== selectedTier) { st.lastG = selectedGroup; st.lastT = selectedTier; return (++st.tries > 30) ? (note('장·단이 자리 잡지 않아 멈췄습니다 — 한 번 더 눌러 주세요.'), finish()) : again(); }
    if (selectedGroup !== host.center) {
      if (++st.tries > 30) { note('장을 옮기지 못했습니다 — 장 칩에서 직접 고르세요.'); return finish(); }
      st.busy = true;
      Promise.resolve(pickGroup(host)).catch((e) => console.warn('[베이모드] 장 고르기 실패:', e)).finally(() => { st.busy = false; _setPickTick((n) => n + 1); });
      return again();
    }
    const deckBlock = !!gate && !p.openHold;
    const want = deckBlock ? 'deck' : tg.tier;
    if (selectedTier !== want) { if (++st.tries > 30) { note('단을 옮기지 못했습니다 — 단 단추에서 직접 고르세요.'); return finish(); } setSelectedTier(want); return again(); }
    if (deckBlock) { note(`${gate.own ? '이 장' : '이 해치'} 데크 ${gate.n}대가 남아 홀드 컨(${String(p.cn)})은 아직 못 내립니다 — 데크를 먼저 내리세요. 데크 컨이 못 내리는 컨이면 ⏸ 보류.`); return finish(); }
    const arr = [String(p.cn).toUpperCase()];
    //  ★ 5.32-05 — **싱글모드(«N번 베이 먼저»)에서는 베이 그림에서 컨을 눌러도 싱글을 풀지 않는다.** 종전에는 누를 때마다 «베이 먼저» 를 풀어서 남은 짝이 다시 트윈 카드로 묶였다.
    //    검수사 2026-12-01 09:10 «싱글작업 뒷베이 먼저를 지정하고 작업하다가 케빈의 양하습성때문에 순서를 바꿔서 다른컨을 선택하니 자꾸 트윈모드가 활성화 되어 몇번을 되풀이» ·
    //    09:17 «싱글을 선택하고 뒷베이 먼저라는건 둘다 싱글모드입니다. 전에도 트윈모드가 활성화 되어서 만든 장치입니다. 베이모드에서 컨을 선택하면 짝 컨테이너까지 보여주는건 트윈모드에서 홀수베이 선택없이 베이자체를 선택했을때 적용 되어야 하는것입니다.»
    //    실측 ATPR 2653E 양하 2호기 6번 홀드(2026-11-30 23:25~23:56) — 7번 베이 11대를 단 순서가 아닌 순서로, 이어 5번 베이를 열마다 위아래로 내렸다.
    //    장이나 단이 바뀌어 넘어온 경우는 위 효과들이 «베이 먼저» 를 이미 풀었으므로(트윈모드) 여기서는 손대지 않는다 — 같은 장·단에서 고른 때만 싱글이 이어진다.
    if (bayFirst == null) singleBaysRef.current = [];
    prefPinRef.current = false; setStreamPref(null);
    closeFix(); setHoldOpen(false); setSingleMode(false); setPosPick(false); setSlotMode(false);   // 5.30 감사 하6 — 📍 자리 확인 칸도 닫는다(새 카드에 옛 입력칸이 남지 않게)
    setResumeCns(arr); setPulled(arr); setPulledBay(true);
    return finish();
  }, [bayPick && bayPick.seq, _pickTick, mode, groups, remaining, heldSet, selectedGroup, selectedTier, bayPairs]);   // eslint-disable-line react-hooks/exhaustive-deps

  //  4.80: 지금 카드의 컨 번호를 베이뷰에 알린다 — 베이 그림이 그 칸에 보라 테두리를 칠한다(베이모드가 아니면 부모가 안 쓴다).
  const _cardCnsKey = card ? [card.main && card.main.cn, card.twin && card.twin.cn].filter(Boolean).join('|') : '';
  useEffect(() => { if (onBayPickCns) onBayPickCns(_cardCnsKey ? _cardCnsKey.split('|') : []); }, [_cardCnsKey, bayMini]);   // 5.70-02: 베이모드에 들어가면 덮개가 목록을 비운다 — 들어간 순간 지금 카드를 다시 알린다(첫 확인 전에도 보라 테두리)
  //  5.17: 베이모드 베이 옮기기 — 남은 컨이 있는 장 목록(이 remaining·groupCenterOf 한 벌)을 베이뷰 위 띠에 알려 준다.
  //    lock — 데크는 다 내렸어도 같은 해치 이웃 장 데크가 남아 홀드를 못 여는 장(4.80-02 게이트 holdDeckGateOf 한 벌, 감사 지적)
  const _bmBaysKey = onBayModeBays ? bayModeBaysOf(remaining, groupCenterOf).map((g) => `${g.center}:${g.deck}:${g.hold}:${!g.deck && mode === 'discharge' && holdDeckGateOf(Number(g.center)) ? 1 : 0}`).join('|') : '';
  useEffect(() => { if (onBayModeBays) onBayModeBays(_bmBaysKey ? _bmBaysKey.split('|').map((x) => { const [center, deck, hold, lock] = x.split(':'); return { center, deck: +deck, hold: +hold, lock: lock === '1' }; }) : []); }, [_bmBaysKey]);   // eslint-disable-line react-hooks/exhaustive-deps   // eslint-disable-line react-hooks/exhaustive-deps

  // V7.94-16: 그룹의 실제 베이 번호들 (해치 보고 표기용)
  // V7.99-6 (메모5): holdOnly=true면 홀드(t<80)에 평택 작업분이 있는 베이만.
  //   해치커버는 홀드 접근을 위한 물리 작업이므로, 데크만 평택분이고 홀드가 전부
  //   통과화물인 베이는 평택에서 열지 않는다(포트 무시하고 전부 오픈하던 버그).
  const groupBaysOf = (center, holdOnly = false) => {
    const set = new Set();
    allContainers.forEach(c => {
      if (c._mode === mode && c._ptk && groupCenterOf(c.bay) === center) {
        if (holdOnly && parseInt(c.tier, 10) >= 80) return;  // 데크분 제외
        const b = parseInt(c.bay, 10);
        if (Number.isFinite(b)) set.add(String(b).padStart(2, '0'));
      }
    });
    return [...set].sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
  };

  // V7.94-16: 해치커버 보고 발송 (가이드 흐름 통합 — WorkReportModal 해치 보고와 동일 형식)
  // V7.94-22: 그룹 베이들의 해치커버 장수 (매트릭스 hatchCount). 사전 없으면 0 → 메시지에서 베이 개수 폴백.
  // V7.99-6 (메모1): 같은 해치 묶음(트리오: 11·12·13 같은 페어 그룹)은 한 패널을 공유하므로
  //   베이별 hatchCount를 단순 합산하면 중복(2+2+2=6)된다. 같은 groupCenter끼리는 대표값(최댓값)을,
  //   서로 다른 그룹끼리만 합산한다.
  /* ★ 2.88-01 (검수사 지시 2026-08-30) — **사전 장수가 아니라 «지금 열 수 있는 장수»다.**
       검수사 — *«커버의 개념은 단 한개라도 해당 데크위에 화물이 있으면 열지 못한다.
       단 해치커버별 로우범위를 인지해야 하고 그 범위 밖에 화물이 있다면 열고 닫을수 있다»*
       *«그런데 앱 자동은 3장을 엽니다 무조건 3장»* · *«그걸 오늘 다 무시했습니다»*
     실측 MCSC 633N — 38번은 3장 중 **1장**(양옆은 통과화물 80대가 얹혀 있다), 34번은 **2장**.
     ⚠ 판정은 utils.hatchOpenableFor 한 벌이다 — 커버 로우 범위를 아는 _panelOf 를 그대로 쓴다.
       구하지 못하면(사전 없음·자료 없음) 종전대로 사전 합산으로 돌아간다. */
  //  3.49: 장수 셈은 utils.hatchPanelCountOf 한 벌(자동 판정 기록·알림 배너도 같은 수를 쓴다). 본문은 그대로 옮겼다.
  //  4.10: 보고 직전 확인 창을 넣으면서 이 줄의 `hatchPanelsOf` 는 sendHatchReport 안의 `hatchPanelDetailOf`(같은 계산, 장별 내용까지) 로 바뀌었다.

  // TallyOne 1.8-18: **끝난 모드에서는 유도 해치 보고를 걸지 않는다.**
  //
  // 왜 (STMJ 2643E 2026-08-05 실사건)
  //   양하는 02:16 에 끝났는데, 08:19:08~08:21:07 사이 다른 검수사가 로그인한 2분 동안
  //   08:19:54 `open 05,06,07` · 08:20:25 `open 01,03` 두 건이 찍혔다. 그 커버들은 이미
  //   02:28·03:17 에 닫힌 것이라 타임시트가 "닫고 다시 연 채로 출항"으로 나왔다 — 불가능한 서류다.
  //
  // 왜 걸렸나 — 프롬프트가 **남은 컨테이너 수**만 본다. 그런데 검수원이 앱으로 일일이 체크하지 않아
  //   `remaining` 이 늘 남아 있다(검수사 확정: "검수원이 이 앱을 사용 안 한다는 이야기입니다").
  //   그래서 작업이 끝난 뒤에 들어와도 앱은 "아직 홀드가 남았다"고 믿고 오픈을 권했다.
  //
  // 그래서 판단 근거를 하나 더 둔다 — **완료 보고**. 이건 사람이 명시적으로 누른 것이라 믿을 수 있다.
  //  총괄 지시 #15 — 판정은 utils.craneModeDoneOf 한 벌. 다른 호기 하나의 보고로는 내 호기가 끝난 것이 아니다.
  const [modeEndTick, setModeEndTick] = useState(0);
  const modeEnd = useMemo(() => craneModeDoneOf(voyage, mode, equip), [voyage, mode, equip, modeEndTick]);   // eslint-disable-line react-hooks/exhaustive-deps
  const modeFinished = modeEnd.done;
  useEffect(() => {   // 화면을 켜 둔 채 새 자료가 없어도 60분이 지나면 다시 판정한다
    if (!modeEnd.until) return undefined;
    const t = setTimeout(() => setModeEndTick((v) => v + 1), Math.min(3600000, Math.max(0, modeEnd.until - Date.now())) + 500);   // 한 시간으로 자른다 — 먼 앞날로 적힌 시각에 setTimeout 이 넘쳐 곧바로 되풀이하지 않게
    return () => clearTimeout(t);
  }, [modeEnd]);

  // TallyOne 1.8-19: **데크에 화물이 얹혀 있으면 그 커버는 열리지 않는다.**
  //
  // 검수사 2026-08-05: "화물이 있는 상태에서 커버를 연다고 열리면 안되니까요"
  //   물리 사실이다. 커버 위에 컨테이너가 한 대라도 있으면 크레인이 패널을 못 든다.
  //
  // ⚠ 종전엔 `deckRemain` 을 **평택분(_ptk)만** 셌다. 그래서 **통과화물**이 데크에 얹혀 있으면
  //   실제로는 못 여는데 앱은 "데크 비었다"고 보고 오픈을 권했다. 통과화물은 평택에서 손대지
  //   않으니 영영 안 빠진다 — 그 커버는 이 항차 내내 못 연다.
  //   (평택분 필터를 안 걸어 오집계하던 9.2-② 패턴의 **거울상**이다. 카운트엔 평택분만,
  //    물리 판단엔 배에 실제로 있는 것 전부.)
  //
  // 지금 데크에 있는 것 —
  //   양하: 아직 안 내린 것(평택분 미완료) + 통과화물 전부
  //   선적: 이미 실은 것(평택분 완료)     + 통과화물 전부
  const deckBlockers = (center) => {
    if (center == null) return [];
    return allContainers.filter((c) => {
      if (groupCenterOf(c.bay) !== center) return false;
      if (parseInt(c.tier, 10) < 80) return false;          // 홀드는 커버 아래다
      if (!c._ptk) return true;                             // 통과화물 — 늘 배 위에 있다
      if (c._mode !== mode) return false;
      return mode === 'discharge' ? !c._comp : !!c._comp;
    });
  };

  //  4.10: **반환값** — true = 보고를 냈다 · false = 취소·실패(아무것도 저장하지 않는다) · 'skip' = 열 홀드가 없어 보고할 것이 없다(종전처럼 «처리됨» 표시는 한다).
  //    종전엔 값이 없어서 «그래도 보고/취소» 에서 취소를 눌러도 부르는 쪽이 «열렸다» 표시를 저장했다(보고는 없는데 hatchDone 만 남음).
  const sendHatchReport = async (action, groupArg = null) => {   // 5.61 — groupArg: 묶음 단추가 확인 직전 베이를 붙잡아 넘긴다(기본은 지금 selectedGroup 그대로)
    if (hatchBusy) return false;
    setHatchBusy(true);
    const _grp = groupArg != null ? groupArg : selectedGroup;   // 5.61 — 베이를 바꿔도 보고가 다른 베이로 가지 않는다
    try {
      const bays = groupBaysOf(_grp, true);  // V7.99-6: 홀드 평택분 베이만 (메모5)
      if (bays.length === 0) return 'skip';  // 열 홀드 없으면 보고 안 함 (finally에서 busy 해제)
      // 1.8-19: 데크에 화물이 얹혀 있으면 오픈은 물리적으로 불가능하다.
      //   자료가 틀렸을 수도 있으니 조용히 막지 않고, 무엇이 막고 있는지 보여 주고 묻는다.
      if (action === 'open') {
        const blk = deckBlockers(_grp);
        if (blk.length) {
          const where = [...new Set(blk.map((c) => `${c.bay}/${c.row}/${c.tier}`))].slice(0, 6).join('  ');
          const thru = blk.filter((c) => !c._ptk).length;
          // 1.53: window.confirm → 앱 안 모달.
          const ok = await ask({
            title: '커버 위에 화물이 있습니다',
            danger: true,
            message: `이 베이 데크에 컨테이너 ${blk.length}대가 남아 있습니다`   // 4.26-02: 장(패널)을 가리지 않은 수라 «이 커버 위» 라 단정하지 않는다 — 장마다 위 화물은 다음 장수 확인 창
              + (thru ? ` (통과화물 ${thru}대 포함)` : '') + '.\n'
              + '여는 장 위에 화물이 얹혀 있으면 그 커버는 열 수 없습니다.\n\n' + where + '\n\n'
              + '자료가 틀렸다면 그래도 보고할 수 있습니다. 보고할까요?',
            confirmLabel: '그래도 보고', cancelLabel: '취소',
          });
          if (!ok) return false;
        }
      }
      // 1.8-18: 끝난 모드면 조용히 막지 않고 **사람에게 묻는다** — 진짜 뒤늦은 보고일 수도 있다.
      if (modeFinished) {
        // 1.53: window.confirm → 앱 안 모달.
        const ok = await ask({
          title: '이미 완료된 작업입니다',
          danger: true,
          message: `${mode === 'discharge' ? '양하' : '선적'}는 이미 완료 처리되었습니다.\n`
            + `그래도 해치커버 ${action === 'open' ? '오픈' : '클로즈'} 보고를 남길까요?\n\n`
            + '(실수로 눌렀다면 「취소」 — 마감 서류 타임시트에 그대로 실립니다)',
          confirmLabel: '그래도 보고', cancelLabel: '취소',
        });
        if (!ok) return false;
      }
      // 4.10 (검수사 2026-10-07 «보고 직전에 커버 장수를 맞는지 확인하고 보고 … 무심코 보고 했다가 6장 오픈을 보고 했으니까요»)
      //   보고 직전에 항상 베이·앱이 센 장수·장별 홀드 평택 대수를 보이고 고르게 한다. 취소하면 아무것도 저장·공유하지 않는다.
      const countDetail = hatchPanelDetailOf(voyage, mode, bays, getShipBayDictData(shipImo, shipName), groupCenterOf, action, { withLoad: true });   // 5.11: 확인 창 — 선적 대상 장을 넣고 창이 알린다
      const chosenCount = await askHatchCount({ action, bays, detail: countDetail, initial: countDetail.count });
      if (chosenCount == null) return false;
      const voy = mode === 'discharge'
        ? (voyage?.info?.voy_d || voyage?.info?.voy || '')
        : (voyage?.info?.voy_l || voyage?.info?.voy || '');
      const panelCount = chosenCount;   // 4.10: 검수사가 확인해 고른 장수(앱이 센 값이 기본)
      const message = buildHatchMessage({ vsl: shipName, voy, bays, action, time: Date.now(), equip, panelCount });
      // V9.57(I8): DB 기록 실패를 삼키고 카톡만 나가던 것 — 수석 대시보드엔 보고가 없는데
      //   카톡엔 있는 불일치가 생겼다. 재시도 1회 후에도 실패면 공유 진행 여부를 묻는다.
      let dbOk = false;
      try { await fbAddWorkReport(voyageKey, { type: 'hatch', action, mode, bays, equip, panelCount, message, by: inspector || '' }); dbOk = true; }
      catch (e1) {
        if (e1 && e1.viewOnly) { alert(e1.message); return false; }   // 3.51: 조회만은 보기만 — 카톡도 내보내지 않는다
        console.warn('[V9.57] 해치 보고 DB 기록 실패 — 1회 재시도', e1);
        try { await fbAddWorkReport(voyageKey, { type: 'hatch', action, mode, bays, equip, panelCount, message, by: inspector || '' }); dbOk = true; }
        catch (e2) { console.warn('[V9.57] 해치 보고 DB 기록 재시도 실패', e2); }
      }
      if (!dbOk) {
        // 1.53: window.confirm → 앱 안 모달.
        const goOn = await ask({
          title: '해치 보고 DB 기록 실패',
          danger: true,
          message: '해치 보고 DB 기록에 실패했습니다 (재시도 포함).\n수석 대시보드에는 이 보고가 남지 않습니다.\n\n카톡 공유만 진행할까요?',
          confirmLabel: '카톡만 진행', cancelLabel: '취소',
        });
        if (!goOn) return false;  // finally에서 busy 해제
      }
      await shareText(message, '해치커버');
      return true;
    } finally { setHatchBusy(false); }
  };

  // 4.63-04: 내 호기(내 이름·내 호기의 완료만 재개로 본다)가 작업 중단 중이면 해치커버 열기·닫기 물음·음성을 쉰다 — 검수사 2026-11-04 08:58 «장비고장으로 작업중단보고를 했는데 자꾸 해치커버를 열거냐고 물어보는데».
  const ownPause = useMemo(() => { try { return workPauseOf(voyage, Date.now(), { inspector, equip }); } catch (e) { console.warn('[4.63-04] 중단 판정 실패 — 물음을 그대로 합니다', e); return null; } }, [voyage, inspector, equip]);
  //  5.70-02: 중단 보고 뒤 확인을 하면 위 ownPause 는 풀리지만 재개 보고는 안 간 것이다 — 띠를 남기고 [재개 보고]로 작업 보고 창의 재개 화면을 연다(저절로 보내지 않는다).
  const resumeMissing = useMemo(() => { if (ownPause) return null; try { return workPauseOf(voyage, Date.now(), { inspector, equip }, { untilResume: true }); } catch (e) { console.warn('[5.70-02] 재개 보고 빠짐 판정 실패 — 띠 없이 갑니다', e); return null; } }, [voyage, inspector, equip, ownPause]);
  // V7.94-16: 양하 — 베이 데크 완료 → [해치커버 오픈 → 홀드 진행] / [다른 데크 이동] (사용자 요구)
  const deckDonePromptD = useMemo(() => {
    //  4.63-05: 따라가기(hatchAuto)여도 «데크 양하 완료 — 해치커버를 열까요» 는 묻는다 — 검수사 2026-11-04 19:39 «일반 자동가이드는 데크 작업이 다끝난 베이를 작업할려면 커버 열지를 물어 보는데 베이뷰 자동가이드는 묻질 않습니다. 그래서 일반 자동가이드로 옮긴후에 베이를 선택해야 작업보고 해치커버오픈 보고를 할수있습니다».
    //  터미널이 이미 열었거나 자동 기록이 있으면 아래 isHatchDoneSaved 가 막아 물음이 사라진다(같은 장을 두 번 적지 않는다). 닫기 물음(holdL·holdCloseD)은 종전대로 자동 판정에 맡긴다.
    if (ownPause) return false;         // 4.63-04: 작업 중단 중
    if (isHatchSkipShip) return false;  // V8.10: TMPZ·TNJP·RZOR·OBWH 해치 계산/보고 안 함
    if (modeFinished) return false;   // 1.8-18: 끝난 모드엔 권하지 않는다
    if (mode !== 'discharge' || hatchOpenDone || isHatchDoneSaved(selectedGroup, 'open') || selectedGroup == null) return false;
    //  4.81: 터미널 반영 기록에 이 장의 홀드가 이미 있으면 커버는 열린 것이다 — 묻지 않는다(커버를 세는 배만 — 해치 제외 배는 위에서 이미 나갔다). 보고·hatchDone 판정은 그대로, «증거가 있으면 묻지 않음» 만 더한다.
    if (termOpenedCover(allContainers, 'discharge', selectedGroup, groupCenterOf, lastHatchOf(selectedGroup))) return false;
    const groupRemain = remaining.filter(c => groupCenterOf(c.bay) === selectedGroup);
    const deckRemain = groupRemain.filter(c => parseInt(c.tier, 10) >= 80).length;
    // ⛔ 1.8-19 의 «화물이 얹힌 커버는 권하지 않는다» 게이트를 뗐다 (1.76-05).
    //   검수사 신고 2026-08-16 «MAMP 홀드 작업시 해치커버 오픈 알림없음». 실측 —
    //   34(33/35) 그룹 데크에 통과화물이 얹혀 있어 오픈 배너도 음성도 나오지 않았다.
    //   deckRemain === 0 이 이미 «평택 데크분은 다 내렸다»를 요구하므로, 이 게이트에 걸리는 것은
    //   사실상 **통과화물뿐**이다. 그런데 통과화물은 평택에서 안 내리므로 **영원히 안 없어진다**
    //   = 그 그룹은 영구 무음이었다. 커버 위 통과화물은 오히려 알려야 하는 것이다(= 시프팅).
    //   배너는 띄우고 문구를 갈라 «치우고 열라»고 말한다. 오판 방지 확인 모달은 sendHatchReport 에 그대로 있다.
    const holdRemain = groupRemain.filter(c => parseInt(c.tier, 10) < 80).length;
    // ⛔ deckDone > 0 도 뗐다 (1.76-05) — 그 그룹 **평택 데크분이 애초에 0**(데크가 전부 통과화물)이면
    //   «내린 것»이 없어 배너가 안 떴다. 그런데 홀드 버튼은 평택 잔여만 보고 바로 열려서,
    //   커버 안내를 한 번도 못 본 채 홀드로 들어갔다. 홀드에 평택 작업이 남았으면 커버는 열어야 한다.
    //  ★ 4.86-02 (정밀 검토 2026-11-10): 같은 해치 이웃 장에 데크가 남았으면 «커버를 열까요» 를 묻지 않는다 — 홀드 단추(holdDeckGateOf · 4.81-01)와 같은 판정 한 벌.
    //    종전엔 이 장 데크만 봐서, 이웃 장 데크가 같은 커버 위에 남아 있는데도 여는 물음이 먼저 뜰 수 있었다(누르면 열림 보고가 나간다).
    if (deckRemain === 0 && holdRemain > 0 && holdDeckGateOf(selectedGroup)) return false;
    return deckRemain === 0 && holdRemain > 0;
  }, [mode, hatchOpenDone, selectedGroup, remaining, allContainers, bayPairs, voyage, modeFinished, ownPause]);

  // 1.76-05: 커버 위에서 **치워야 하는 것**만 고른다.
  //   ⚠ deckBlockers 는 베이 그룹 통째다. 커버는 그룹 하나가 아니라 `hatchCount` 장의 패널로 갈리므로
  //     (§5-1B) 그룹의 통과화물을 전부 «치워야 한다»고 말하면 **안 여는 패널 위의 것까지 지목**하게 된다.
  //     검수사 원문 2026-08-14 MAMP 26번 — *"지금 있는 곳은 중간 커버를 열지 않음."*
  //   → 패널 판정이 들어 있는 시프팅 예측(predictShiftingFromVoyage)과 교집합만 쓴다.
  //     예측을 못 내면(사전·항로 미상) 그룹 전체를 보수적으로 보여 주되 근사임을 문구에 밝힌다.
  const coverInfo = useMemo(() => {
    if (!deckDonePromptD) return { list: [], approx: false, doubt: false };
    const blockers = deckBlockers(selectedGroup);
    if (!blockers.length) return { list: [], approx: false, doubt: false };
    let pred = null, doubt = false;
    try {
      const vsl = String(voyage?.info?.vsl || '').toUpperCase();
      const de = (typeof window !== 'undefined' && window.__fbShipBayDict) ? window.__fbShipBayDict[vsl] : null;
      pred = predictShiftingFromVoyage(voyage, de || undefined);
      // ★ 2.08-15 (검수사 확정 2026-08-23): 배정목록 이적이 **확정 0** 이면 «치워야 열린다»가 아니라
      //   «커버 영역 확인»으로 낮춘다 — *"그래도 의심은 지우지 말고 커버영역 알림을 띄워주세요."*
      const tc = shiftingTruthCheck(voyage, Object.keys(pred || {}).length);
      if (tc && !tc.pending && tc.truth === 0) doubt = true;
    } catch (e) { pred = null; }
    const keys = pred ? Object.keys(pred) : [];
    if (!keys.length) return { list: blockers, approx: true, doubt };
    const set = new Set(keys);
    const hit = blockers.filter(c => set.has(c.cn));
    return hit.length ? { list: hit, approx: false, doubt } : { list: [], approx: false, doubt: false };
  }, [deckDonePromptD, selectedGroup, allContainers, bayPairs, mode, voyage]);

  // V7.94-16: 양하 — 그룹 홀드까지 완료 시 클로즈 제안 조건 (그룹 완료 화면에서 사용)
  // V8.09-05 (사용자 보고 2026-06-18): 같은 베이 그룹에 선적할 평택분이 남아 있으면 닫지 않는다.
  //   현장 순서 = 양하 끝 → (그 홀드에 실을 게 있으면) 선적 먼저 → 선적까지 끝나야 해치 클로즈.
  // V9.12 (사용자 확정 2026-07-27): "선적 여부 확인 후 선적이 없을 때만 질문. 모를 때·있을 때는 묻지 않는다."
  //   종전 구멍 — 선적 EDI가 아직 안 온 상태(=모름)가 loadRemain=0으로 읽혀 닫자고 물었다.
  //   판정은 shouldAskHatchClose()에 모아 두었다(순수 함수 — 시뮬 검증용).
  const holdWorkedD = useMemo(() => {
    if (isHatchSkipShip) return false;  // V8.10: 해치 클로즈 제안 안 함
    if (ownPause) return false;         // 4.63-04: 작업 중단 중
    if (modeFinished) return false;   // 1.8-18
    if (mode !== 'discharge' || selectedGroup == null) return false;
    return shouldAskHatchClose(allContainers, selectedGroup, groupCenterOf);
  }, [mode, selectedGroup, allContainers, bayPairs, modeFinished, ownPause]);

  /*  ★ 5.60 (검수사 2026-12-22 «오늘 26번 홀드 작업을 끝내고 바로 그홀드 선적이 들어갔습니다. 그떄도 바로 선적모드가 있었다면 좋았을것입니다.
        양하모드에서 나가서 선적모드 누르고 다시 베이를 선택하고 홀드를 선택해야 선적이 이루어 집니다» · «화면 개편이라고 화면만 바뀌면 … 작업이 심플하게 돌아 가야 합니다»)
      양하 홀드가 끝난 이 묶음에 **실을 선적 홀드 컨**(평택 선적·미완료·홀드 단)이 남아 있으면 그 수와 첫 베이. 0이면 단추를 안 보인다.
      ★ 같은 날 검수사 «양하만 있을떄 … 선적이 있을떄 이 물음이 나오면 안됩니다» — 이 수가 1 이상이면 «해치커버를 닫을까요?»(화면·음성)를 묻지 않는다.
        커버를 닫으면 그 홀드에 실을 수 없다. 수는 베이뷰 위 칸(compact)에서도 센다(물음을 막는 데 쓴다) · 옮기는 단추만 «기존 방식» 화면에서 보인다.
      옮기는 길은 미르 [이동]과 한 벌(guideGoto.mirGotoRequest) — 항차 화면이 선적 모드로 바꾸고 자동 가이드가 그 베이 홀드를 연다(선적은 그 베이 홀드가 남았으면 홀드 먼저). */
  //  5.73 — 셈은 한 벌, 홀드만 볼지 고른다(새 작업 화면의 «선적으로»는 홀드가 없으면 데크까지).
  const loadingHereOf = (holdOnly) => {
    if (mode !== 'discharge' || selectedGroup == null) return { n: 0, bay: null };
    const xs = allContainers.filter((c) => c._mode === 'loading' && _isWork(c) && !c._comp && c.bay && c.tier
      && (!holdOnly || parseInt(c.tier, 10) < 80) && groupCenterOf(c.bay) === selectedGroup);
    if (!xs.length) return { n: 0, bay: null };
    const cnt = new Map();
    for (const c of xs) { const b = parseInt(c.bay, 10); if (Number.isFinite(b)) cnt.set(b, (cnt.get(b) || 0) + 1); }
    const bay = [...cnt.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0] ?? null;
    return { n: xs.length, bay };
  };
  const loadHoldHere = useMemo(() => loadingHereOf(true), [mode, selectedGroup, allContainers, bayPairs, compact]);   // eslint-disable-line react-hooks/exhaustive-deps
  //  이 묶음 홀드의 평택 양하가 전부 끝났는가(shouldAskHatchClose ① 과 같은 판정 — 선적 유무는 보지 않는다). 기존 방식 화면·작업 중단 아님·카드 없음일 때만 묻는다.
  const loadNextD = useMemo(() => {
    if ((compact && !w2) || ownPause || modeFinished || mode !== 'discharge' || selectedGroup == null || !loadHoldHere.n) return false;
    const holdD = allContainers.filter((c) => c._mode === 'discharge' && c._ptk && c.bay && parseInt(c.tier, 10) < 80 && groupCenterOf(c.bay) === selectedGroup);
    return holdD.length > 0 && holdD.every((c) => c._comp);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compact, !!w2, ownPause, modeFinished, mode, selectedGroup, loadHoldHere.n, allContainers, bayPairs]);
  const goLoadHoldHere = () => {
    if ((compact && !w2) || !loadHoldHere.n || loadHoldHere.bay == null) return;
    mirGotoRequest({ voyageKey, mode: 'loading', bay: loadHoldHere.bay, quiet: true });   // 옮긴 뒤 알림 한 줄은 자동 가이드가 낸다(«선적 B26 홀드 — 26번 베이 카드부터»)
  };

  // V7.94-08: 홀드 선적 완료 → 데크 진입 전 베이 선택 프롬프트 조건 (사용자 메모 ②)
  const holdDonePrompt = useMemo(() => {
    if (hatchAuto) return false;        // 3.49: 따라가기 — 자동 판정
    if (isHatchSkipShip) return false;  // V8.10: 해치 닫기 제안 안 함
    if (ownPause) return false;         // 4.63-04: 작업 중단 중
    if (modeFinished) return false;   // 1.8-18
    if (mode !== 'loading' || deckPromptDone || selectedGroup == null) return false;
    const groupRemain = remaining.filter(c => groupCenterOf(c.bay) === selectedGroup);
    //  ★ 5.59-01 (검수사 2026-12-20 «기본적으로 홀드 선적이 끝나면 해치 커버를 닫을까요 아니면 다른 베이로 옮길까요? 하고 나와야 합니다»)
    //    — 종전엔 이 묶음에 남은 컨이 0이면(데크에 실을 화물이 없는 베이) 여기서 끝나 물음이 안 떴다. 데크 화물이 있든 없든 홀드 선적 끝 = 물음.
    const holdRemain = groupRemain.filter(c => parseInt(c.tier, 10) < 80).length;
    const deckDone = allContainers.filter(c => c._mode === mode && c._ptk && c._comp &&
      groupCenterOf(c.bay) === selectedGroup && parseInt(c.tier, 10) >= 80).length;
    if (!(holdRemain === 0 && deckDone === 0 && groupDone > 0)) return false;
    /* ★ 4.45-01 (검수사 2026-10-23 «수동으로 해치 커버를 5개 베이를 2번에 걸쳐서 했는데 수동 작업 보고한것을 자동가이드에서 인식을 못하고 다시 어떻게 할건지 묻는일이 있었습니다»)
         — 이 창만 보고 기록을 안 봤다(양하 두 창은 isHatchDoneSaved 로 본다). 화면 표시(deckPromptDone)는 묶음을 고를 때마다 지워져 같은 묶음에서 또 떴다.
         실측 XTPG 545W — 23:01 작업 보고 창 닫힘 1·4·7 / 10·14 뒤에 01(23:02)·04(23:23)·09(10)11(23:42) 닫힘이 가이드로 세 번 더 나갔다(카톡까지).
       ⇒ 그 묶음의 마지막 해치 보고가 닫힘이고 **이 묶음 홀드 선적 첫 완료 뒤**에 있으면 묻지 않는다(수동·가이드·자동 기록 가리지 않음).
       ⚠ 홀드 선적을 시작하기 전의 닫힘은 세지 않는다 — 양하 뒤 닫았다가 선적 때 열고 열림 보고를 안 한 배가 있다
         (STSE 2677E 1번 10-07 06:02 양하 닫힘 → 06:15~06:18 선적 홀드 — 2차 시뮬 31항차 1분 단위 재생에서 옛·새 배너가 같다). 그것까지 세면 홀드 선적 뒤 닫힘을 못 묻는다.
         감사 하1(남김) — 홀드 도중 닫았다가 열림 보고 없이 홀드를 마저 실으면 그 닫힘도 센다(STMJ 2663E 6·22번 꼴 · 그때는 데크가 이미 시작돼 배너 차이 0). «마지막 홀드 완료 뒤 닫힘만» 은 몰아 입력이 닫힘 뒤에 오면 다시 묻는다.
         완료 시각이 없으면(옛 기록) 종전대로 묻는다. */
    const holdAts = allContainers.filter(c => c._mode === mode && c._ptk && c._comp &&
      groupCenterOf(c.bay) === selectedGroup && parseInt(c.tier, 10) < 80).map(c => Number(c._comp.at) || 0).filter(t => t > 0);
    const lastH = lastHatchOf(selectedGroup);
    if (lastH && lastH.act === 'close' && holdAts.length && lastH.ts >= Math.min(...holdAts)) return false;
    return true;
  }, [mode, deckPromptDone, selectedGroup, remaining, allContainers, groupDone, bayPairs, modeFinished, hatchAuto, voyage, ownPause]);

  // V8.09-15 (사용자 점검 2026-06-18): 해치커버/베이 선택 갈림길 음성 처리.
  //   ① 선택 배너가 떠 있는 동안에는 "다음 컨테이너" 음성을 막는다(어디로 갈지 미정인데 앞서 말하던 버그).
  //   ② 대신 선택지 자체를 음성으로 읽어준다(문구 1가). ③ 12초 무응답이면 1회 반복, 선택/배너 사라지면 즉시 멈춤.
  //   prompt 종류: 'deckD'(양하 데크완료→홀드) / 'holdL'(선적 홀드완료→데크) / 'holdCloseD'(양하 홀드완료→닫기).
  const choicePrompt = useMemo(() => {
    // 1.76-05: `&& card` 를 뗐다 — 데크를 다 내리는 **그 순간** 큐가 비어 card 가 null 이 되고
    //   음성 안내도 같이 사라졌다. 홀드가 남아 있으면 커버 안내는 나와야 한다.
    if (deckDonePromptD) return 'deckD';
    if (holdDonePrompt) return 'holdL';   // 5.59-01: 데크에 실을 컨이 없어 카드가 비어도 묻는다
    if (!hatchAuto && !ownPause && mode === 'discharge' && holdWorkedD && !hatchCloseDone && !isHatchDoneSaved(selectedGroup, 'close') && !card) return 'holdCloseD';
    if (loadNextD && !card) return 'holdLoadD';   // 5.60: 홀드 양하 끝 + 이 홀드에 실을 선적 — 바로 선적을 묻는다(닫기는 묻지 않는다)   // 3.49: 따라가기면 자동 판정
    return null;
  }, [deckDonePromptD, holdDonePrompt, holdWorkedD, hatchCloseDone, selectedGroup, mode, card, hatchAuto, ownPause, voyage, loadNextD]);   // 4.86-02: isHatchDoneSaved 가 voyage(보고·hatchDone)를 읽는다 — 빠져 있어 다른 기기의 닫음 보고 뒤에도 «닫을까요» 음성이 남았다

  const CHOICE_VOICE = {
    deckD: '데크 양하 완료. 해치커버를 열까요, 다른 데크로 갈까요.',
    holdL: '홀드 선적 완료. 해치커버를 닫을까요, 다른 베이 홀드로 갈까요.',
    holdCloseD: '홀드 작업 끝. 해치커버를 닫을까요.',
    holdLoadD: '홀드 양하 끝. 이 홀드에 선적할 컨이 있습니다. 바로 선적할까요.',   // 5.60
  };

  // 5.61 — ③ 마지막 컨의 확인 단추에 해치 보고를 묶는다(«양하확인 · 해치커버 열기/닫기»). 한 번 누르면 확인 + 기존 sendHatchReport 그대로.
  //   묶지 않는 길 — 따라가기(hatchAuto) · 작업 중단(ownPause) · 해치 없는 배(isHatchSkipShip) · 끝난 모드(modeFinished) · 이미 보고함.
  //   데크: 이 카드를 확인하면 데크가 비고 열 홀드가 있을 때(deckDonePromptD 와 같은 문)만. 홀드: 이 카드를 확인하면 홀드 양하가 끝날 때만 — 이 홀드에 실을 선적이 있으면(5.60 loadNextD) 닫기를 묶지 않는다.
  //   묶음 여부는 «이 카드가 그 묶음·그 단에 남은 전부» 일 때만 참 — 같은 단에 다른 컨이 남아 있으면 평범한 확인 단추 그대로다.
  const hatchBundle = useMemo(() => {
    if (mode !== 'discharge' || !card || selectedGroup == null || !selectedTier) return null;
    if (hatchAuto || ownPause || isHatchSkipShip || modeFinished) return null;
    const cardCns = [card.main?.cn, card.twin?.cn].filter(Boolean);
    if (!cardCns.length || tierRemainConts.length !== cardCns.length) return null;
    if (!cardCns.every((cn) => tierRemainConts.some((c) => c.cn === cn))) return null;
    const groupRemain = remaining.filter((c) => groupCenterOf(c.bay) === selectedGroup);
    const holdRemain = groupRemain.filter((c) => parseInt(c.tier, 10) < 80).length;
    const deckRemain = groupRemain.filter((c) => parseInt(c.tier, 10) >= 80).length;
    if (selectedTier === 'deck') {
      if (deckRemain !== cardCns.length || holdRemain === 0) return null;   // 확인 뒤 데크가 비고 열 홀드가 있어야 연다
      if (hatchOpenDone || isHatchDoneSaved(selectedGroup, 'open')) return null;   // 중복 보고 방지 — 이미 오픈 보고
      if (termOpenedCover(allContainers, 'discharge', selectedGroup, groupCenterOf, lastHatchOf(selectedGroup))) return null;   // 터미널 기록에 이미 열림
      if (bayModeDeckGateOf(remaining.filter((c) => !cardCns.includes(c.cn)), selectedGroup, groupCenterOf, (a, b) => sameBayGroup(a, b, bayPairs))) return null;   // 지금 내릴 이 컨은 빼고 본다(안 빼면 자기 데크에 막혀 늘 안 묶였다 — 시험장)   // 같은 해치 이웃 장 데크가 남음 — deckDonePromptD 와 같은 게이트
      return 'open';
    }
    if (selectedTier === 'hold') {
      if (holdRemain !== cardCns.length || deckRemain > 0) return null;   // 확인 뒤 홀드 양하가 끝날 때만
      if (loadNextD || loadHoldHere.n > 0) return null;   // 이 홀드에 실을 선적이 있으면 닫지 않는다(5.60 loadNextD)
      if (hatchCloseDone || isHatchDoneSaved(selectedGroup, 'close')) return null;   // 중복 보고 방지 — 이미 닫음 보고
      if (!shouldAskHatchClose(allContainers, selectedGroup, groupCenterOf, new Set(cardCns))) return null;   // 확인 뒤 holdWorkedD(«닫을까요»)가 뜰 때만
      return 'close';
    }
    return null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, card, selectedGroup, selectedTier, tierRemainConts, remaining, allContainers, bayPairs, voyage, hatchAuto, ownPause, isHatchSkipShip, modeFinished, hatchOpenDone, hatchCloseDone, loadNextD, loadHoldHere.n]);

  // 5.61 — ③ 묶음 단추 처리: 확인(handleConfirm)이 성공(true)하면 pendingHatch 를 걸어 둔다.
  //   확인 함수가 끝난 바로 그 순간의 allContainers·voyage 는 아직 완료를 모를 수 있다(부모가 Firebase 갱신을 받기 전) —
  //   그 자료로 sendHatchReport 를 부르면 «커버 위에 화물이 남아 있다»는 거짓 경고가 뜨고 장수 계산도 옛 상태로 돈다.
  //   그래서 아래 effect 가 «방금 확인한 컨이 _comp 로 반영된» 다음 렌더에서 sendHatchReport 를 부른다(확인 직전 베이 group 을 붙잡아 둠).
  //   확인이 취소·차단·자리 지정·이미 완료(ok:false)로 false 면 pendingHatch 를 걸지 않으니 해치 보고는 절대 안 나간다.
  //   해치 보고가 취소·실패(false)면 hatchOpenDone/hatchCloseDone·markHatchDone 을 쓰지 않는다 — 확인 직후의 «이 베이 데크 양하 완료!» / «닫을까요» 배너에서 다시 보낼 수 있다(재확인 길).
  //   성공하면 로컬 표시와 hatchDone 이 남아 같은 해치를 다시 묻지 않는다(중복 보고 0). 두 번 눌림·늦은 탭은 busy·hatchBusy·pendingHatchRef 로 막는다.
  //   한계 — 확인(완료) 기록 자체의 되돌리기는 기존 가이드 화면에 없다(기존 흐름 그대로). 해치 보고가 잘못 나갔다면 수석 대시보드/작업 보고 이력을 본다.
  const handleConfirmWithHatch = async (action) => {
    if (busy || hatchBusy || pendingHatchRef.current) return;
    const cns = [card?.main?.cn, card?.twin?.cn].filter(Boolean);
    const grp = selectedGroup;
    const ok = await handleConfirm();
    if (!ok) return;
    pendingHatchRef.current = true;
    setPendingHatch({ action, cns, group: grp });
  };

  const _selGrpRef = useRef(selectedGroup); _selGrpRef.current = selectedGroup;
  //  5.70-02 — 선적 [해치커버 클로즈] 두 자리의 한 벌. 보고가 나간 뒤 이 장에 실을 데크가 남았으면 데크 단으로 간다. 데크가 0이면 종전 그대로. 취소·실패면 아무것도 안 바꾼다.
  const closeThenDeck = async () => {
    const grp = selectedGroup;
    if ((await sendHatchReport('close')) === false) return;
    setDeckPromptDone(true); markHatchDone(grp, 'close');
    const g = groups.find((x) => x.center === grp);
    if (_selGrpRef.current === grp && g && g.deck > 0) setSelectedTier('deck');   // 그 사이 다른 베이로 옮겼으면 새 베이의 단은 건드리지 않는다
  };
  //  5.73 — 단추 안에 적혀 있던 일을 이름 있는 함수로(지금 단추와 새 작업 화면이 같은 함수를 부른다). 동작은 종전 onClick 글자 그대로.
  const openThenHold = async () => { if ((await sendHatchReport('open')) === false) return; setHatchOpenDone(true); markHatchDone(selectedGroup, 'open'); setSelectedTier('hold'); /* 5.61 — ③ 고장 수정: 보고 뒤 «다른 베이 선택»에 머물지 않고 홀드로 넘어간다 */ };
  const closeHoldD = async () => { if ((await sendHatchReport('close')) === false) return; setHatchCloseDone(true); markHatchDone(selectedGroup, 'close'); };
  //  5.73 — 고른 컨을 다른 칸에(트윈·한 대 두 단추에 적혀 있던 일 그대로)
  const pickedToOtherSlot = () => {
    if (!card) return;
    if (card.twin) {
      const a = fixPickFront || fixPickBack, b = fixPickFront && fixPickBack ? fixPickBack : null; closeFix(); setHoldOpen(false); setPosTwin(b); setPosMateCn(b ? null : (fixPickFront ? card.twin.cn : card.main.cn));   /* 감사 하3: 한쪽만 고쳤으면 남은 짝이 다음 카드(pickPosWrong 과 같다) */ setPosFor(a);
      return;
    }
    const c = fixPick; closeFix(); setHoldOpen(false); setPosFor(c);
  };
  const releaseBayFirst = () => { setBayFirst(null); singleBaysRef.current = []; };
  //  5.73 — 트윈 카드 «앞/뒤 N번 먼저»(5.11)가 하는 일. 지금 화면 단추와 새 작업 화면 순서 판이 이것 하나를 부른다. on = 이미 그 베이를 먼저 하는 중(다시 누르면 푼다).
  const pickBayFirst = (b, on) => { if (on) { releaseBayFirst(); return; } closeFix(); setHoldOpen(false); setResumeCns([]); setBayFirst(b); };
  const pinPref = (k) => { const nx = streamPref === k ? null : k; prefPinRef.current = !!nx; setStreamPref(nx); };
  const clearPref = () => { prefPinRef.current = false; setStreamPref(null); };
  const unpull = () => { setResumeCns([]); setPulled(null); };
  // 5.61 — ③ pendingHatch — 확인한 컨들이 완료로 반영된 다음 렌더에서 기존 sendHatchReport 를 그대로 부른다.
  useEffect(() => {
    if (!pendingHatch || hatchSendRef.current) return;   // 보내는 중이면 다시 돌지 않는다(allContainers 가 또 바뀌어도)
    const done = pendingHatch.cns.length > 0 && pendingHatch.cns.every((cn) => {
      const c = allContainers.find((x) => x && x.cn === cn && x._mode === mode);
      return !!(c && c._comp);
    });
    if (!done) return;   // 아직 실시간 갱신 전 — 다음 갱신에 다시 본다
    hatchSendRef.current = true;
    (async () => {
      try {
        const act = pendingHatch.action, grp = pendingHatch.group;
        if (act === 'open' ? (hatchOpenDone || isHatchDoneSaved(grp, 'open')) : (hatchCloseDone || isHatchDoneSaved(grp, 'close'))) return;   // 중복 보고 가드
        const res = await sendHatchReport(act, grp);
        if (res === false) return;   // 취소·실패 — 표시하지 않고 배너에 다시 맡긴다
        markHatchDone(grp, act);
        if (_selGrpRef.current !== grp) return;   // 그 사이 다른 베이로 옮겼으면 새 베이의 물음·단은 건드리지 않는다
        if (act === 'open') setHatchOpenDone(true); else setHatchCloseDone(true);
        if (act === 'open') setSelectedTier('hold');   // 5.61(합침) — 묶음 단추로 열었어도 홀드로 바로 넘어간다
      } finally {
        hatchSendRef.current = false;
        pendingHatchRef.current = false;
        setPendingHatch(null);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingHatch, allContainers]);
  // 5.61(합침) — 완료가 30초 안에 화면에 안 오면(망 끊김·모드 바꿈) 묶음 보고를 거둔다. 안 거두면 확인 단추가 조용히 먹통이 되고, 한참 뒤 뜬금없이 해치 보고가 나간다. 배너가 다시 묻는다.
  useEffect(() => {
    if (!pendingHatch) return undefined;
    const t = setTimeout(() => {
      if (hatchSendRef.current) return;
      pendingHatchRef.current = false; setPendingHatch(null);
      try { window.dispatchEvent(new CustomEvent('writeNotice', { detail: { message: '해치커버 보고는 아직 안 보냈습니다. 화면의 해치 물음에서 보내세요.' } })); } catch (e) { console.warn('[5.61] 해치 보고 보류 알림 실패', e); }
    }, 30000);
    return () => clearTimeout(t);
  }, [pendingHatch]);

  //  5.62 — 데크를 다 내렸는데 커버가 이미 열린 것으로 잡혀 물음(deckDonePromptD)이 안 뜨는 길: «데크에서 지금 할 컨이 없습니다» 에 멈추지 않고 홀드로(SWAL 2612N 2026-12-22 라이브 재현).
  //    이웃 장 데크가 남았으면(holdDeckGateOf) 가지 않는다.
  useEffect(() => {
    if (mode !== 'discharge' || selectedGroup == null || selectedTier !== 'deck' || deckDonePromptD) return;
    if (hatchAuto || ownPause || modeFinished || !canRecordWorkNow()) return;
    const g = groups.find((x) => x.center === selectedGroup);
    if (!g || g.deck > 0 || !g.hold || holdDeckGateOf(selectedGroup)) return;
    const opened = hatchOpenDone || isHatchDoneSaved(selectedGroup, 'open') || termOpenedCover(allContainers, 'discharge', selectedGroup, groupCenterOf, lastHatchOf(selectedGroup));
    if (opened) setSelectedTier('hold');
  }, [mode, selectedGroup, selectedTier, groups, deckDonePromptD, hatchOpenDone, allContainers, voyage, hatchAuto, ownPause, modeFinished]);   // eslint-disable-line react-hooks/exhaustive-deps

  //  5.70-02 — 위 5.62 의 선적 짝. 홀드에 남은 컨이 0(보류 컨도 남은 컨으로 센다)이고 데크가 남았는데 닫기 물음이 안 뜨는 길(이미 닫음 · 해치 보고를 안 하는 배)은 데크로.
  //    사람이 다른 단에서 빈 홀드로 손수 바꾼 때는 되돌리지 않는다(_handHoldRef). 홀드에 컨이 다시 생기면 잊는다.
  const _tierSeenRef = useRef({ group: null, tier: null });
  const _handHoldRef = useRef(null);
  useEffect(() => {
    const prev = _tierSeenRef.current;
    _tierSeenRef.current = { group: selectedGroup, tier: selectedTier };
    if (mode !== 'loading' || selectedGroup == null || selectedTier !== 'hold') return;
    const g = groups.find((x) => x.center === selectedGroup);
    if (!g || g.hold > 0) { if (_handHoldRef.current === selectedGroup) _handHoldRef.current = null; return; }
    if (prev.group === selectedGroup && prev.tier !== 'hold') _handHoldRef.current = selectedGroup;
    if (_handHoldRef.current === selectedGroup) return;
    if (holdDonePrompt || !g.deck || hatchAuto || ownPause || modeFinished || !canRecordWorkNow()) return;
    if (isHatchSkipShip || hatchCloseDone || isHatchDoneSaved(selectedGroup, 'close')) setSelectedTier('deck');
  }, [mode, selectedGroup, selectedTier, groups, holdDonePrompt, hatchCloseDone, voyage, hatchAuto, ownPause, modeFinished]);   // eslint-disable-line react-hooks/exhaustive-deps

  // 선택지 음성 — 배너가 떠 있는 동안 읽고, 12초마다 1회 반복(무응답 대비). 선택/사라짐 시 정지.
  const lastChoiceRef = useRef('');
  useEffect(() => {
    if (!choicePrompt || !voiceOn) { lastChoiceRef.current = ''; return; }
    if (lastChoiceRef.current !== choicePrompt) {
      lastChoiceRef.current = choicePrompt;
      speak(CHOICE_VOICE[choicePrompt]);
    }
    const t = setInterval(() => { speak(CHOICE_VOICE[choicePrompt]); }, 12000);
    return () => clearInterval(t);
  }, [choicePrompt, voiceOn]);

  // 다음 컨테이너 음성 — 단, 선택 배너가 떠 있으면 말하지 않는다(choicePrompt 가드).
  useEffect(() => {
    if (!card || choicePrompt) return;
    if (!voiceOn) { if (mode === 'discharge') keyBelowSayOnce(keyInfo, voyageKey, [card.main, card.twin].filter(Boolean), true); return; }   // 5.64: 소리를 끈 화면에서 본 카드는 완료 때도 읽지 않는다
    const key = card.main.cn + (card.twin?.cn || '');
    if (lastSpokenRef.current === key) return;
    lastSpokenRef.current = key;
    //  5.34 — 전체를 부른다. 트윈은 «앞 … 뒤 …» 둘 다 알파벳·세 자리·네 자리(검수사 2026-12-01).
    const parts = [card.twin ? `다음, ${twinSpoken(card.main.cn, card.twin.cn)}` : `다음, ${cnSpoken(card.main.cn)}`];   // «트윈» 이라는 말은 하지 않는다 — 두 대를 부르면 트윈인 줄 안다(검수사 14:13)
    if (card.main._xray || card.twin?._xray) parts.push('엑스레이');
    //  5.34-01 — 지금은 한 대, 다음 카드가 두 대면 한 번 알린다(검수사 «트윈작업으로 바뀔떄 ‹다음부터는 트윈 작업입니다›»). 트윈이 이어지는 동안에는 말하지 않는다.
    if (!card.twin && queue[1] && queue[1].twin) parts.push('다음부터는 트윈 작업입니다');
    if (mode === 'discharge') { const _k = keyBelowSayOnce(keyInfo, voyageKey, [card.main, card.twin].filter(Boolean)); if (_k) parts.push(_k); }   // 5.64: 바로 아래가 키자리 — 한 번만
    speak(parts.join(', '), { rate: cnRate() });   // 5.34-01: 천천히
  }, [card, voiceOn, choicePrompt, rateStep]);

  // TallyOne 1.54: **자리 배정 한 번 — 시퀀스 항차면 되묻고 다시 부른다.**
  //   `fbReassignContainerPosition` 이 `{ ok:false, needConfirm:'seqFull' }` 로 돌아서면 **DB에 아무것도 안 썼다.**
  //   그때 호출부가 안 물으면 시퀀스 항차에서 **아무 일도 안 일어난다**(조용한 실패) — 그러고도
  //   선적확인만 찍히면 그림과 기록이 갈린다. 그래서 자리부터 확실히 잡고 완료를 찍는다.
  //   ⛔ 네이티브 confirm() 은 쓰지 않는다 — 뜨는 순간 앱이 통째로 멈춘다(실측 30분 정지).
  //   돌려주는 값: 성공하면 결과 객체, 검수사가 취소했거나 실패하면 null.
  const reassignAsk = async (cn, b, r, t, opts, failMsg = '', cancelMsg = '') => {   // 4.26-03(감사 하-2): cancelMsg — 앞 컨은 이미 넣었는데 뒤 컨 물음에서 취소하면 말없이 끝나지 않게   // 4.26-02: failMsg — 앞 컨은 이미 선적확인된 두 번째 재배정(엇갈림 남은 컨)은 공용 «선적확인은 찍지 않았습니다» 가 틀린 말이다
    let res = await fbReassignContainerPosition(voyageKey, mode, cn, b, r, t, inspector, opts || undefined);
    if (res && res.ok === false && res.needConfirm === 'seqFull') {
      const ok = await ask({
        title: '시퀀스 자리입니다',
        message: seqFullConfirmText(res),
        confirmLabel: '그래도 넣는다', cancelLabel: '취소',
      });
      if (!ok) { if (cancelMsg) notify('뒤 컨은 넣지 않았습니다', cancelMsg); return null; }
      res = await fbReassignContainerPosition(voyageKey, mode, cn, b, r, t, inspector,
        { ...(opts || {}), seqConfirmed: true });
    }
    if (!res || res.ok === false) {
      //  4.26-02(감사 하-3): failMsg 알림(엇갈림 남은 컨 — 앞 컨은 이미 선적확인)은 닫을 때까지 기다린다 — 곧바로 이어지는 «순서가 3번 연속» 물음이 같은 창을 덮어 못 보았다.
      if (failMsg) { await new Promise((r) => askConfirm({ title: '자리를 넣지 못했습니다', message: failMsg, confirmLabel: '확인', cancelLabel: '닫기', onConfirm: r, onCancel: r, onClose: r })); return null; }
      notify('자리를 넣지 못했습니다', `${String(cn)} — 신호를 확인하고 다시 해 주세요.\n선적확인은 찍지 않았습니다.`);
      return null;
    }
    return res;
  };

  // 수정 1대 적용: 선적이면 실제 컨을 예측 슬롯 위치로 재배정(그 자리 예측 컨은 자동 미배정+완료취소 — 이중 수정 방지) 후 완료
  //   1.54: 자리 배정이 안 되면 **완료를 찍지 않는다.** 돌려주는 값이 false 면 부르는 쪽이 멈춘다.
  //  4.42-04 — 양하: 카드 칸(slot)에 다른 컨(actual)이 내렸으면 그 칸을 실제 내린 자리로 기록한다(선적 _markLoadedPos 와 같은 뜻).
  //    기록하면 3.13 자동 맞교환(applyAutoSwap — 양하·선적 공통)이 칸 주인이던 EDI 컨을 «온 컨이 비운 EDI 칸»으로 옮긴다(한 대 들어오면 한 대 나간다).
  //    실패해도 완료는 막지 않는다 — 자리 기록은 보조다. 조회만(viewOnly)은 위로 올려 보낸다.
  const markDischargeSlot = async (actual, slot) => {
    //  ★ 5.24-02 양하에서는 카드와 다른 컨을 확인해도 자리를 카드 칸으로 옮기지 않는다 — 완료만 찍고 자리는 EDI 그대로.
    //    사건 SWAL 2611N 26번 홀드 2026-11-25 20:12~20:39 — 4호기 10대가 모두 카드와 다른 컨이었고 매번 «카드 칸 = 실제 내린 자리»로 적혀
    //    위는 남았는데 아래가 완료로 칠해졌다. 크레인은 카토스 순서대로 육상부터 단별로 내리는데 카드 예측 칸은 그 순서가 아니었다 —
    //    카드 칸은 «그 컨이 나온 칸»의 근거가 못 된다. 검수사 20:32 «육상부터 티어별로 내리는데 그림처럼 찍히는 이유?» · 20:37 «장비는 순서대로 하고 있습니다» · 20:40 «네»(완료만 찍기).
    //    양하 자리를 바꾸는 길은 사람이 컨 상세에서 자리를 직접 고치는 것(fbSetActualPosition 직접 호출)만 남는다.
    //  ★ 5.52-03 되살림 — 검수사 2026-12-12 19:28 «다른컨을 조회해서 양하하거나 선적하면 지정된 자리에 배치 되어야 합니다» · 19:30 «SWAL 2611N 26번 이건은 컨끼리 자리 바꿈을 실패해서 그런것»(5.24-02 의 끔은 뿌리가 아니었다).
    //  ★ 5.52-05 — 카드 컨 그대로 확인했어도 그 컨이 «맞바꿈 자리»(다른 컨이 비운 칸 — bay_assign)에 있었으면 그 칸을 실제 내린 자리로 적는다.
    //    안 적으면 완료 뒤에도 맞바꿈 계산이 계속 그 컨을 옮겨 그려 다른 완료 컨과 한 칸에 겹쳤다(실소스 시뮬 SWAL 2611N 다른 컨 236번째).
    //    검수사 2026-12-12 22:47 «100번을 바껴도 이론상 사라지지 않습니다 … 어딘가에 제한을 두고 있는듯».
    const _seat = !!(actual && slot && actual.cn === slot.cn && (slot._assigned || slot.bay_assign) && !slot.bay_actual);
    if (mode !== 'discharge' || !actual || !slot || (actual.cn === slot.cn && !_seat) || !slot.bay || !slot.row || !slot.tier) return;
    if (!_seat && (slot._comp || await fbPeekCompleted(voyageKey, mode, slot.cn))) { console.info('[4.42-04] 칸 주인이 이미 완료 — 자리를 새로 적지 않습니다(한 칸 두 대 방지)', slot.cn, actual.cn); return; }
    const _ep = effectivePos(actual);
    if (!_seat && String(parseInt(_ep.bay, 10)) === String(parseInt(slot.bay, 10)) && String(_ep.row) === String(slot.row) && String(_ep.tier) === String(slot.tier)) return;   // 이미 그 칸이다
    try { await fbSetActualPosition(voyageKey, mode, actual.cn, String(parseInt(slot.bay, 10)), String(slot.row), String(slot.tier), inspector, { quiet: true }); }   // 5.66: 완료 뒤 앱이 따라 적는 자리 — «완료» 한 줄로 끝
    catch (e) {
      if (e && e.viewOnly) throw e;
      console.warn('[4.42-04] 양하 실제 내린 자리 기록 실패 — 완료는 계속합니다', actual.cn, `${slot.bay}-${slot.row}-${slot.tier}`, e);
    }
  };

  const applyFixOne = async (actual, slot, opts = null) => {
    const moved = { voyageKey, mode, cns: [] };   // 5.66: 이 누름으로 옮긴 컨 — 완료되면 «완료» 한 줄, 안 되면 옮긴 것을 남긴다
    return moveThenDone(moved, () => applyFixOneCore(actual, slot, opts, moved));
  };
  const applyFixOneCore = async (actual, slot, opts, moved) => {   // 4.25-02 opts.swap === false — 맞바꿈 안 함(트윈 한 대만에서 풀·엠티가 섞인 칸)
    if (!canRecordWorkNow() && !(await askRecordSwitch('완료'))) return false;   /* 5.26: 검수사 관리자면 그 자리 호기 창 */   // 5.12 감사 중1: 관리자·조회만은 자리 맞바꿈부터 쓰지 않는다(완료 없이 자리만 바뀌는 반쪽 쓰기 방지)
    if (mode === 'loading') {
      //  ★ 2.80-01 (검수사 실사용 보고 2026-08-28 21:0x) — **밀려난 계획 컨은 창고가 아니라 «온 컨의 옛 자리»로 간다.**
      //    실측 사고: 28-07-82(계획 SKHU6475028)에 4172 를 넣자 5028 이 `planTaken` 으로 **창고**로 갔다.
      //    검수사 — *«5028은 화면에서 사라져야 합니다. 8847 자리로 가서 대기 하고 있어야 합니다.
      //      그런데도 아직도 화면에 남아 있어 그자리가 빈자리로 보이는것이고 그래서 4172를 눌렀더니
      //      엉뚱한곳에 들어 가 있습니다.»*
      //    ⇒ 자리 확인 모드에서 다른 컨을 넣는 것은 **두 컨의 자리 맞바꿈**이다(현장 뜻). `swapWith` 로 못 박는다.
      //      이것이 없으면 밀려난 컨이 계획 자리를 든 채 창고로 떠 큐·그림에 유령으로 남는다.
      //    ⚠ 맞바꿈은 «온 컨이 원래 자리를 갖고 있을 때»만 성립한다 — 미배정·창고에서 온 컨은 종전대로.
      //  4.26-03(감사 하-5): 풀과 엠티는 서로 바뀌지 않는다(검수사 2026-10-14 «다만 풀이 풀끼리만 바뀌는거지 엠티와 풀이 서로 바뀌지는 않습니다») —
      //    고른 컨과 이 칸 계획 컨의 풀·엠티가 둘 다 있고 다르면 맞바꾸지 않는다. 그때는 맞바꿈 없이 자리 게이트로 가서 «⚠ 풀과 엠티는 서로 바뀌지 않습니다» 를 묻는다.
      const _fe = (x) => String((x && x.fe) || '').trim().toUpperCase();
      const feMix = !!_fe(actual) && !!_fe(slot) && (_fe(actual) === 'E') !== (_fe(slot) === 'E');
      const canSwap = slotMode && !(opts && opts.swap === false) && !!actual.bay && !!actual.row && !!actual.tier
        && String(actual.bay_actual ?? '') !== '__STG__' && !feMix;
      const r = await reassignAsk(actual.cn, slot.bay, slot.row, slot.tier,
        canSwap ? { swapWith: slot.cn, actualWork: true, quiet: true } : (slotMode ? { actualWork: true, quiet: true } : { quiet: true }));   // 4.26-03(2차 시뮬 하-1): 자리 확인에서 풀·엠티가 달라 안 맞바꿔도 이동 사유는 «실제 실린 자리(actual)» 그대로
      if (!r) return false;
      moved.cns.push(actual.cn);
    }
    if (!canRecordWorkNow() && !(await askRecordSwitch('완료'))) return false;   /* 5.26: 검수사 관리자면 그 자리 호기 창 */   // 3.51: 조회만은 보기만
    const _cr = await fbCompleteContainer(voyageKey, mode, actual.cn, inspector, 'normal', '', (getEquipNumber() || equip));
    confirmedAtRef.current = Date.now();
    if (_cr && _cr.ok !== false) await markDischargeSlot(actual, slot);   // 4.42-04: 완료가 찍힌 뒤에만 자리를 적는다(이미 남이 완료했거나 실패했으면 유령 자리를 남기지 않는다)   // 1.55: 갱(호기)
    return true;
  };

  // V8.09-17 (메모6): 트윈 앞뒤 맞교환 — 선적 시 앞/뒤 위치가 바뀌어 들어가는 경우가 많아,
  //   버튼 한 번으로 두 컨의 자리만 맞바꾼다. 완료 처리는 안 함(위치만 교환). 저장은 트윈 탭과 한 벌(firebase.fbSwapTwinPositions — 5.67-01).
  const swapTwinPos = async () => {
    if (busy || !card?.main || !card?.twin) return;   // V8.25: 양하·선적 모두 허용
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    const a = card.main, b = card.twin;
    // 1.53: 여기 confirm() 이 실제로 두 번 앱을 얼렸다(실측 2026-08-12). 앱 안 모달로 묻는다.
    const ok = await ask({
      title: '앞뒤 맞교환',
      message: `앞뒤 위치를 맞바꿉니다.\n앞 ${a.cn} ↔ 뒤 ${b.cn}\n(자리만 교환, 완료 처리는 안 됨)`,
      confirmLabel: '맞바꾼다', cancelLabel: '취소',
    });
    if (!ok) return;
    //  5.67-01: 묻는 사이 카드가 바뀌었으면(다른 폰이 확인했거나 먼저 맞바꿈) 옛 카드로 적지 않는다
    const now = cardRef.current;
    if (!now || now.main.cn !== a.cn || now.twin?.cn !== b.cn) { notify('맞바꾸지 않았습니다', '그 사이 카드가 바뀌었습니다. 지금 카드를 보고 다시 눌러 주세요.'); return; }
    setBusy(true);
    try {
      const r = await fbSwapTwinPositions(voyageKey, mode, now.main, now.twin, inspector);
      if (r.reason === 'key') { tellKeyBlocked(); return; }
      if (!r.ok) { if (r.message) notify('맞바꾸지 못했습니다', r.message); return; }
      //  도착항이 다른 두 컨이면 순서가 바뀌어 다른 카드가 앞에 설 수 있다 — 확인할 때까지 이 두 컨을 맨 앞에 둔다(2.75 와 같은 길)
      setResumeCns((cur) => (cur.includes(a.cn) || cur.includes(b.cn) ? cur : [b.cn, a.cn]));
      speak('앞뒤 위치를 맞바꿨습니다');
    } finally { setBusy(false); }
  };

  const afterFix = () => {
    //  2.80: «자리 확인» 모드에서는 계획과 다른 것이 정상이다 — 수정 횟수로 세지 않고 수동 전환도 안 한다.
    //    (종전엔 3연속이면 자동 가이드가 꺼져, 엠티 구간에서 세 대마다 베이·단을 다시 골라야 했다.)
    if (slotMode) {
      setFixQuery(''); setFixQuery2(''); setFixPickFront(null); setFixPickBack(null); setFixSide(null);   // 4.26: 다음 트윈 카드가 앞 카드의 «앞만/뒤만» 칸으로 열리지 않게
      setConsecFix(0);
      return;
    }
    const n = consecFix + 1;
    setConsecFix(n);
    setFixOpen(false); setFixQuery(''); setFixQuery2(''); setFixPickFront(null); setFixPickBack(null);
    if (n >= AUTO_MANUAL_THRESHOLD) {
      //  ★ 4.26-02 (모의 작업 — OBWH 1호기 11회 · MCAP 4호기: 기사는 «한 열을 세로로», 앱은 «층 먼저» 라 세 번 고치면 2.6초 토스트 뒤 가이드가 꺼져 베이·단을 다시 골랐다):
      //    말없이 수동으로 넘기지 않는다. 큰 단추는 [자동 그대로], 회색은 [순서 바꾸기 ⚙](4.09 순서 창 · 5.32 선적도). ✕ 도 그대로다.
      //    세는 수는 물은 뒤 0 으로 — 다시 세 번 다르면 또 묻는다.
      setConsecFix(0);
      //  ★ 5.32-02 (시험장 재생 — PCSZ 2635E 1호기 188대에 22번·3호기 255대에 14번 같은 물음): [자동 그대로] 라고 답한 베이·단에서는 다시 묻지 않는다. 베이나 단을 바꾸면 다시 묻는다.
      const _bayKey = `${mode}|${selectedGroup}|${selectedTier}`;
      if (keepAutoRef.current === _bayKey) return;
      try { speak('순서가 계속 다릅니다'); } catch { /* 소리 꺼짐 */ }
      askPick({
        title: `순서가 ${AUTO_MANUAL_THRESHOLD}번 연속 달랐습니다`,
        //  ★ 5.32 — 선적도 같은 [순서 바꾸기 ⚙](종전 선적은 [수동으로]). 수동은 맨 아래 단추 그대로.
        message: `기사 작업 순서가 앱 순서(${workOrderText(wo, mode)})와 다릅니다.\n[순서 바꾸기]에서 ${mode === 'loading' ? '육상부터·로우 순서·포트 블록·크기 블록·20부터' : '해상부터·리퍼부터'} 같은 조건을 고르면 가이드가 그 순서로 내밉니다.\n먼저 올 컨이 «다음 예정» 줄에 있으면 그 줄을 눌러도 됩니다.\n수동으로 가려면 맨 아래 [수동 모드로 전환].`,
        confirmLabel: '자동 그대로',
        cancelLabel: '순서 바꾸기 ⚙',
      }).then((pick) => {
        if (pick === 'confirm' || pick === true) keepAutoRef.current = _bayKey;
        if (pick !== 'cancel') return;
        setOrderOpen(true);
      });
    }
  };

  // V8.09-06: fix 경로용 — 실제 배정될 컨(actual)의 XRAY 실번호 검증.
  //   actual은 검색결과 객체라 _xray/_xraySeal가 없을 수 있어 allContainers에서 원본을 찾아 확인.
  const xrayMissingByCn = (cn) => {
    if (mode !== 'discharge' || !cn) return false;
    const src = allContainers.find(x => x.cn === cn && x._mode === mode) || {};
    if (!src._xray) return false;
    return !String(src._xraySeal?.seal || '').trim();
  };

  //  ★ 2.80-02: 다른 베이 화물이면 그 자리에서 막고 «어디로 가야 하는지» 말한다(검수사 확정 — PDA 와 같은 안내).
  //    그래도 실었다면 **현장 절차를 그대로 띄운다.** 검수사 확정 2026-08-28 —
  //      *«이미 실수로 실었을때 입니다. 포트가 같다면 통제실에 무전을 합니다. 18번베이 컨테이너를 선적했다고
  //        알려주고 컨번호를 불러줘야 합니다. 그러면 저희 베이에 남을 1개의 컨테이너를 그쪽 베이로 보내줍니다.»*
  //    ⇒ 그 무전이 곧 **자리 맞바꿈**이다 — 앱이 하는 swapWith 와 같은 일이라 총량이 맞는다.
  //    ⚠ POD 가 다르면 맞바꿈이 성립하지 않는다(그 배에서 내릴 항이 다르다) — 그때는 세게 경고한다.
  //  4.25-02: 단독 수정(handleFixPick)과 트윈 «이 한 대만»(applyTwinFixOne)이 같이 부르게 함수로 뺐다(감사·2차 시뮬 — 트윈 한 대만에 이 안내가 없어 CNSHD 컨이 CNTAO 칸에 경고 없이 실렸다). 넣지 말라면 false.
  const askIfAway = async (c, slotC, slotPos) => {
    const away = otherBayNote(c);
    if (!away) return true;
    const samePod = String(c.pod || '').toUpperCase() === String(slotC.pod || '').toUpperCase();
    const guide = samePod
      ? `이미 실었다면 통제실에 무전하십시오.\n«${parseInt(c.bay, 10)}번 베이 ${c.cn} 를 실었다» 고 알리고 컨번호를 불러 주면,\n이 베이에 남을 컨 한 대를 그쪽으로 보내 줍니다.\n\n[그래도 넣는다] 를 누르면 앱도 두 자리를 맞바꿔 둡니다.`
      : `⛔ 양하항이 다릅니다 — 여기는 ${slotC.pod || '?'}, 그 컨은 ${c.pod || '?'} 입니다.\n맞바꿔 담을 수 없으니 통제실에 먼저 무전해 확인하십시오.`;
    //  ★ 5.32-02 (시험장 재생 2026-11-30 — 터미널이 실제로 채운 자리대로 다시 실어 보니 계획과 다른 컨마다 이 물음이 떴다: PCSZ 2635E 1·2·3호기 다른 컨 407대에 326번 · STSE 2685E 1호기 185대에 153번 · DPRT 2613N 4호기 74대에 50번).
    //    같은 베이·단에 [그래도 넣는다] 를 두 번 답했으면, 그 베이·단에서는 양하항이 같은 컨을 되묻지 않고 알림 한 줄만 낸다 — 자리 확인 방식과 트윈 앞만·뒤만·둘 다 다름이 같은 한 벌이다(첫 판은 자리 확인 방식만 풀었더니 트윈이 많은 PCSZ 1호기에서 115번이 110번으로만 줄었다).
    //    양하항이 다른 컨(⛔)과 양하항이 비어 있는 컨은 종전대로 매번 묻는다. 베이나 단을 바꾸면 다시 두 번 묻는다.
    const _awayKey = `${mode}|${selectedGroup}|${selectedTier}`;
    if (awayOkRef.current.key !== _awayKey) awayOkRef.current = { key: _awayKey, n: 0 };
    const _podKnown = !!String(c.pod || '').trim() && !!String(slotC.pod || '').trim();   // 감사 중 — 양하항이 둘 다 비어 «같다»가 된 컨은 종전대로 매번 묻는다
    if (samePod && _podKnown && awayOkRef.current.n >= 2) {
      try { alert(`${c.cn} — ${away}. 지금 자리 ${slotPos} 에 넣습니다`); } catch { /* 알림 없이 진행 */ }   // alert 는 toast.js 가 가로채 막지 않는 알림으로 나간다
      return true;
    }
    const _ok = await ask({
      title: '이 자리 화물이 아닙니다',
      message: `${c.cn} 는 ${away}.\n지금 자리는 ${slotPos} 입니다.\n\n${guide}`,
      confirmLabel: '그래도 넣는다', cancelLabel: '취소',
    });
    if (_ok && samePod && _podKnown && awayOkRef.current.key === _awayKey) awayOkRef.current.n += 1;
    return _ok;
  };

  // 단독 카드 수정: 실제 온 컨 1대
  const handleFixPick = async (c) => {
    if (busy || !card) return;
    if (!canRecordWorkNow() && !(await askRecordSwitch('완료'))) return;   /* 5.26: 검수사 관리자면 그 자리 호기 창 */   // 5.12 감사 중1: 관리자·조회만은 자리 맞바꿈부터 쓰지 않는다(완료 없이 자리만 바뀌는 반쪽 쓰기 방지)
    if (xrayMissingByCn(c.cn)) {   // V8.09-06: 실제 컨이 XRAY 대상인데 실번호 미입력이면 차단
      if (w2) setFixPick(c);   // 5.76(02g 8): 새 화면은 고른 컨을 카드에 올린 채 번호를 받는다 — 확인 단추가 계획 컨을 완료하지 않게(완료는 applySinglePick 이 번호를 다시 본다)
      needXray(c.cn);   // 4.25-02: 그 컨의 입력칸을 연다(카드 밖 컨이면 카드 아래)
      return;
    }
    //  4.30: 고르면 바로 처리하지 않는다(검수사 2026-10-17 «컨을 지정하면 바로 선적이나 양하 처리가 되어 수정이 어려움»).
    //  ★ 5.25: 물음창 대신 카드 칸에 고른 컨(실번호·규격·풀엠티·POD·원래 자리)을 보이고, 큰 확인 단추 한 번으로 끝낸다(applySinglePick).
    setFixPick(c);
  };
  const applySinglePick = async () => {
    const c = fixPick;
    if (busy || !card || !c) return;
    if (!canRecordWorkNow() && !(await askRecordSwitch('완료'))) return;   /* 5.26: 검수사 관리자면 그 자리 호기 창 */
    if (xrayMissingByCn(c.cn)) { needXray(c.cn); return; }
    if (!(await askIfAway(c, card.main, card.pos))) return;   // 2.80-02 다른 베이·다른 양하항 안내(4.25-02 — 트윈 «이 한 대만» 과 한 벌)
    if (!(await confirmIfDone(c))) return;   // V8.71: 완료 기록된 컨이면 오선적 안내 후 진행 (1.53: 모달이라 await)
    setBusy(true);
    let done = false;
    try {
      done = await applyFixOne(c, card.main);
    } finally { setBusy(false); }
    if (!done) return;   // 1.54: 자리를 못 넣었으면(시퀀스 되묻기 취소 포함) 수정으로 세지 않는다
    //  3.77: 짝 자리의 컨이 짝을 남기고 혼자 나갔으면 «싱글»로 센다(카드 밖 다른 컨 선택도 같은 판정)
    //  (카드 안 두 컨 중 하나를 골랐거나, 고른 컨에게 짝 자리 컨이 남아 있을 때만 — 짝이 없는 40ft·다른 베이 선택은 세지 않는다)
    const _alone = (!!card.twin && (c.cn === card.main.cn || c.cn === card.twin.cn))
      || !!findTwinCandidate(c, remaining.filter(x => x.cn !== c.cn), new Set(), shipImo, shipName);
    noteWorked(c, _alone);   // 1.57: 실제 처리한 컨을 흐름 감지에 넣는다
    setFixPick(null);
    afterFix();
  };

  //  ★ 4.25-02 — 트윈 카드에서 **한 대만** 왔을 때: 고른 실제 컨 한 대를 그 자리(앞=card.main · 뒤=card.twin 자리)로 확인하고, 카드의 남은 컨은 큐에 남겨 바로 다음 카드로 올린다.
  //    한 대 확인의 길은 단독 카드 수정(handleFixPick → applyFixOne)과 같은 한 벌이다 — XRAY·다른 베이·다른 양하항 안내(askIfAway)·완료 기록 확인이 같다.
  //    남은 컨을 다음 카드로 올리는 것은 2.75 «한 대씩»(handleConfirmOne · 4.08-02)과 같은 규칙(resumeCns)이다.
  //    · 엇갈림 — 카드의 다른 쪽 컨을 이 칸에 골랐으면(앞뒤가 바뀌어 옴) 남는 것은 이 칸의 예측 컨이다(감사·2차 시뮬 «○○○○ 은 다음 카드에 남습니다» 를 못 지킴).
  //    · 선적 맞바꿈(2.80-01 자리 확인)은 고른 컨과 이 칸 계획 컨이 **둘 다 엠티**일 때만 — slotMode 는 앞 컨의 풀·엠티로만 켜져, 섞인 트윈에서 풀 계획 컨이 남의 칸으로 옮겨지면 안 된다(감사 하).
  const applyTwinFixOne = async (side) => {
    if (busy || !card || !card.twin) return;
    const pick = side === 'front' ? fixPickFront : fixPickBack;
    const slot = side === 'front' ? card.main : card.twin;
    const mate = side === 'front' ? card.twin : card.main;   // 다른 쪽 예측 컨
    if (!pick) return;
    const tangled = pick.cn === mate.cn;   // 카드의 다른 쪽 컨을 이 칸에 골랐다(앞뒤가 바뀌어 옴)
    const rest = tangled ? slot : mate;   // 남아서 다음 카드로 갈 카드 컨
    if (xrayMissingByCn(pick.cn)) { needXray(pick.cn); return; }
    if (!(await askIfAway(pick, slot, `${parseInt(slot.bay, 10)}-${slot.row}-${slot.tier}`))) return;
    if (!(await confirmIfDone(pick))) return;
    const _E = (x) => String((x && x.fe) || '').toUpperCase() === 'E';
    setBusy(true);
    let done = false;
    try { done = await applyFixOne(pick, slot, { swap: !tangled && _E(pick) && _E(slot) }); }
    catch (e) {
      if (e && e.viewOnly) { alert(e.message); return; }
      alert(`확인 중 오류 — 다시 시도하세요.\n(${e?.message || e})`);
      return;
    } finally { setBusy(false); }
    if (!done) return;
    //  3.77 «혼자 내림» 판정은 단독 수정(handleFixPick)과 같은 셈 — 카드 안 컨이거나 짝 자리 컨이 남아 있을 때만(짝 없는 40ft·다른 베이 컨은 세지 않는다)
    const _alone = (pick.cn === card.main.cn || pick.cn === card.twin.cn)
      || !!findTwinCandidate(pick, remaining.filter(x => x.cn !== pick.cn), new Set(), shipImo, shipName);
    noteWorked(pick, _alone);
    //  선적 엇갈림 — 고른 컨(카드의 다른 쪽 컨)이 이 칸에 실렸으니 남은 이 칸 계획 컨은 비워진 저쪽 칸으로 옮겨 둔다(회색 [도 확인] 길과 같은 두 번째 재배정, 완료는 안 함).
    //    안 옮기면 계획 칸을 내줘 «자리 없음» 으로 가 «다음 카드에 남습니다» 를 못 지켰다(재감사 하 — 엠티 1037 · 풀 9509). 못 옮기면 종전대로 🅿 배치 목록에 남는다.
    if (mode === 'loading' && tangled && rest && mate.bay && mate.row && mate.tier) {
      try { await reassignAsk(rest.cn, mate.bay, mate.row, mate.tier, { quiet: true }, `${String(rest.cn)} 를 비워진 칸(${parseInt(mate.bay, 10)}-${mate.row}-${mate.tier})으로 옮기지 못했습니다 — 🅿 자리 없음 목록에 남습니다.\n고른 ${String(pick.cn)} 는 이미 선적확인됐습니다.`); } catch (e) { console.warn('[4.25-02] 엇갈림 남은 컨 옮기기 실패 — 자리 없음 목록에 남는다', e); }
    }
    afterFix();
    if (rest && rest.cn && rest.cn !== pick.cn) setResumeCns([rest.cn]);
  };

  // 트윈 카드 수정: 앞/뒤 동시 — 바뀐 슬롯은 재배정+완료, 안 바뀐 슬롯은 예측 컨 그대로 완료
  const handleTwinFixApply = async () => {
    if (busy || !card || !card.twin) return;
    if (!canRecordWorkNow() && !(await askRecordSwitch('완료'))) return;   /* 5.26: 검수사 관리자면 그 자리 호기 창 */   // 5.12 감사 중1: 관리자·조회만은 자리 맞바꿈부터 쓰지 않는다(완료 없이 자리만 바뀌는 반쪽 쓰기 방지)
    if (!fixPickFront && !fixPickBack) { alert('수정할 컨테이너를 선택하세요. (한쪽만 바뀌었으면 그쪽만 선택)'); return; }
    //  4.25-02: 아래에서 «엇갈림» 이면 비운 쪽을 채우므로 상태 대신 이 두 값으로 끝까지 간다.
    let pf = fixPickFront, pb = fixPickBack;
    // V8.70: 한쪽만 선택하고 적용하면 나머지는 "예측대로" 완료된다 — 실물이 정말 예측 컨인지 확인.
    //   (둘 다 틀렸는데 한쪽만 수정·적용 → 남은 쪽이 허위 완료되던 함정.)
    //  ★ 4.25-02 (모의 작업 OBWH 2호기 13대 · 1호기 seq7 — 트윈 카드인데 20피트가 한 대만 나왔다): 종전 물음은 [맞습니다](= 남은 쪽도 예측대로 완료)와 [취소]뿐이라
    //    한 대만 왔을 때 길이 없었다 — 맞습니다를 누르면 안 온 컨이 거짓 완료되고, 취소면 막다른 길. 이제 큰 단추가 **[이 한 대만]**(고른 컨만 확인, 남은 쪽은 다음 카드로) 이고
    //    남은 쪽도 실제로 왔을 때만 회색 [짝도 확인] 을 누른다. ✕ 는 아무것도 안 한다.
    if (!pf || !pb) {
      const sideName = !pf ? '앞' : '뒤';
      const pick = pf || pb;
      //  엇갈림 — 카드의 다른 쪽 컨을 이 칸에 골랐다(앞뒤가 바뀌어 옴). 그때 «같이 왔는지» 물을 컨은 카드에 남은 다른 한 대다(감사·2차 시뮬 — «3791 도 왔습니까 … 3791 은 다음 카드에 남습니다» 자기모순).
      const tangled = pick.cn === card.main.cn || pick.cn === card.twin.cn;
      const other = tangled ? [card.main, card.twin].find((x) => x.cn !== pick.cn) : (!pf ? card.main : card.twin);
      const o4 = String(other.cn || ''), p4 = String(pick.cn || '');
      const how = await askPick({
        title: tangled ? `${o4} 도 왔습니까` : `${sideName}쪽 ${o4} 도 왔습니까`,
        message: tangled
          ? `카드의 ${p4} 가 ${sideName === '앞' ? '뒤' : '앞'} 자리로 왔습니다(앞뒤가 바뀜).\n남은 ${o4} 은?\n— 한 대만 왔으면(싱글) [싱글 — 이 한 대만] (${o4} 은 다음 카드에 남습니다)\n— ${o4} 도 ${sideName} 자리로 왔으면 [${o4} 도 확인] (두 대 자리를 맞바꿔 확인)`
          : `고른 컨 ${p4} 를 ${sideName === '앞' ? '뒤' : '앞'} 자리로 확인합니다.\n${sideName} 자리 예측 컨 ${o4} 은?\n— 한 대만 왔으면(싱글) [싱글 — 이 한 대만] (${o4} 은 다음 카드에 남습니다)\n— ${o4} 도 그대로 왔으면 [${o4} 도 확인]\n— ${sideName}쪽도 다른 컨이면 ✕ 로 닫고 ${sideName}쪽도 고르세요.`,
        confirmLabel: '싱글 — 이 한 대만', cancelLabel: `${o4} 도 확인`,   // 4.26: 검수사 2026-10-14 10:35 «한대만 오면 싱글작업입니다» — 카드의 [싱글로 한 대씩] 과 같은 말
      });
      if (!how) { if (fixSide) setFixSide(null); return; }   // 4.26: ✕ = «그쪽도 다른 컨» — 한쪽만 보이던 칸을 두 칸으로 편다(물음이 «○쪽도 고르세요» 라 한다)
      //  한 대만 — 남기는 쪽은 완료하지 않으므로 아래 «맞교환 자리 미정» 막음(_keepW)을 거치지 않는다(감사 하 — 막으면 한 대만 왔을 때 길이 다시 막힌다).
      if (how === 'confirm') { await applyTwinFixOne(pf ? 'front' : 'back'); return; }
      //  둘 다 왔다 — 엇갈림이면 남은 카드 컨이 비운 칸으로 왔다(앞뒤 맞바꿈). 종전엔 같은 컨을 두 번 확인하고 다른 하나를 빠뜨렸다.
      if (tangled) { if (pf) pb = other; else pf = other; }
    }
    //  ★ 4.23-01 2차: 고치지 않은 쪽이 규격·풀엠티·항구가 다른 맞교환이면 «예측대로» 완료하지 않는다 — 그 칸은 앱이 정하지 않는다(큰 확인 단추와 같은 기준 · 위치 지정으로).
    if (mode === 'loading') {
      const _keepW = [!pf && card.main, !pb && card.twin].filter(Boolean).find((x) => loadingSlotOf(x).kind === 'swapWarn');
      if (_keepW) { notify('실린 칸을 먼저 지정하세요', `${_keepW.cn} 는 규격·풀엠티·항구가 다른 맞교환이라 앱이 자리를 정하지 않습니다.\n그쪽도 실제 온 컨을 고르거나, [📍 실린 칸 지정] 으로 실린 칸을 먼저 넣어 주세요.`); return; }
    }
    //  4.25-02 (2차 시뮬 재검 하): 둘 다 확인하는 길에도 카드 밖 컨이면 단독 수정·한 대만과 같은 «이 자리 화물이 아닙니다» 를 먼저 묻는다(종전부터 없던 안내 — CNSHD 컨이 CNTAO 칸에 경고 없이 실렸다).
    const _cardCn = new Set([card.main.cn, card.twin.cn]);
    if (pf && !_cardCn.has(pf.cn) && !(await askIfAway(pf, card.main, card.pos))) return;
    if (pb && !_cardCn.has(pb.cn) && !(await askIfAway(pb, card.twin, `${parseInt(card.twin.bay, 10)}-${card.twin.row}-${card.twin.tier}`))) return;
    // V8.09-06: XRAY 실번호 검증 — 바뀐 쪽은 실제 컨, 안 바뀐 쪽은 예측 컨 기준.
    const frontCn = pf ? pf.cn : card.main.cn;
    const backCn = pb ? pb.cn : card.twin.cn;
    const frontMiss = pf ? xrayMissingByCn(frontCn) : xraySealMissing(card.main);
    const backMiss = pb ? xrayMissingByCn(backCn) : xraySealMissing(card.twin);
    if (frontMiss || backMiss) {
      const miss = [frontMiss && frontCn, backMiss && backCn].filter(Boolean);
      needXray(frontMiss ? frontCn : backCn, miss.join(', '));   // 4.25-02: 경고만이 아니라 첫 컨의 입력칸을 연다
      return;
    }
    // V8.71 (1.53: 모달이라 await — 한쪽씩 차례로 묻는다)
    if (pf && !(await confirmIfDone(pf))) return;
    if (pb && !(await confirmIfDone(pb))) return;
    setBusy(true);
    // V8.71: 원자화 — 재배정(위치)을 앞·뒤 모두 끝낸 뒤에만 완료를 찍는다.
    //   (구: 앞 재배정+완료 → 뒤 재배정+완료 순서라, 뒤가 중간에 실패하면 앞 한 대만 선적된 채 멈춤 — 현장 보고 2026-07-08.)
    try {
      const moved = { voyageKey, mode, cns: [] };
      const all = await moveThenDone(moved, async () => {   // 5.66: 자리 + 완료가 한 줄
      if (mode === 'loading') {
        // 1.54: 시퀀스 항차면 여기서 되묻는다. 취소되면 **선적확인을 찍지 않고** 멈춘다
        //   (자리는 안 들어갔는데 완료만 찍히는 것이 가장 나쁘다 — 그림과 기록이 갈린다).
        if (pf && !(await reassignAsk(pf.cn, card.main.bay, card.main.row, card.main.tier, { quiet: true }))) return false;
        if (pf) moved.cns.push(pf.cn);
        //  4.26-03(감사 하-2): 앞 컨을 이미 넣었으면 뒤 컨 물음 취소·실패를 말없이 넘기지 않는다(전체 시퀀스가 기본이 되어 답 없는 항차에서도 뜬다).
        const _half = pf ? `앞 컨 ${pf.cn} 은(는) ${parseInt(card.main.bay, 10)}-${card.main.row}-${card.main.tier} 에 넣었습니다.\n뒤 컨 ${pb ? pb.cn : ''} 은(는) 넣지 않았고 선적확인은 두 대 모두 찍지 않았습니다.\n뒤 컨 자리를 다시 정하거나, 앞 컨을 조회 → 큰 카드 «📍 위치 지정» 으로 되돌리세요.` : '';
        if (pb && !(await reassignAsk(pb.cn, card.twin.bay, card.twin.row, card.twin.tier, { quiet: true }, _half, _half))) return false;
        if (pb) moved.cns.push(pb.cn);
      }
      await fbCompleteContainersAtomic(voyageKey, mode,
        [frontCn, backCn], inspector, (getEquipNumber() || equip));   // 1.55: 갱(호기)
      confirmedAtRef.current = Date.now();
      if (pf) await markDischargeSlot(pf, card.main);   // 4.42-04: 완료가 찍힌 뒤에 적는다
      if (pb) await markDischargeSlot(pb, card.twin);
      return true;
      });
      if (!all) { setBusy(false); return; }
    } catch (e) {
      if (e && e.viewOnly) { alert(e.message); setBusy(false); return; }   // 3.51: 조회만은 보기만
      alert(`수정 적용 중 오류 — 선적확인은 찍지 않았습니다. 다시 시도하세요.\n(${e?.message || e})`);
      setBusy(false);
      return;
    } finally { setBusy(false); }
    noteWorked(pf || pb);   // 1.57: 실제 처리한 컨을 흐름 감지에 넣는다
    afterFix();
  };

  if (mode !== 'discharge' && mode !== 'loading') return null;

  // ── 설정 칩 바: 장비·접안·베이 — 항상 표시, 탭하면 변경 ──
  const SettingsBar = ({ hideOrder = false }) => (
    <div className="flex gap-1.5 text-xxs">
      <button onClick={() => setEquipStep(true)}
        className="flex items-center gap-1 px-2 py-1.5 rounded-pill bg-ink-800 border border-line text-amber-300 font-bold hover:bg-ink-750">
        <Construction className="w-3.5 h-3.5"/>{equip || '장비?'}
      </button>
      <button onClick={changeBerth} disabled={!berthSide}
        className="flex items-center gap-1 px-2 py-1.5 rounded-pill bg-ink-800 border border-line text-sky-300 font-bold hover:bg-ink-750 disabled:opacity-40">
        <Anchor className="w-3.5 h-3.5"/>{berthSide ? (berthSide === 'starboard' ? '우현 접안' : '좌현 접안') : '접안?'}
      </button>
      {/* 3.3: 양하 로우 순서 — 케빈이 해상부터 내리면 여기서 바꾼다. 4.09: 누르면 순서 창 — 로우 방향과 부류 조건을 호기별로 항차에 기억한다.
          ★ 5.32: 선적도 같은 자리·같은 단추(검수사 2026-11-30 «양하따로 선적 따로 버튼위치가 틀리지 않게»). 선적은 묶음(도착항 묶음·로우 순서·포트 블록)이 창 안에 하나 더 있다. */}
      {!hideOrder && (
        <button onClick={() => setOrderOpen((v) => !v)} disabled={!berthSide} data-gw-order-btn={mode}
          className={`flex items-center gap-1 px-2 py-1.5 rounded-pill bg-ink-800 border border-line font-bold hover:bg-ink-750 disabled:opacity-40 ${orderChanged ? 'text-orange-300 border-orange-700/60' : 'text-teal-300'}`}>
          ⇄ {rowFrom === 'sea' ? '해상부터' : '육상부터'}{orderPrefs.length ? ` +${orderPrefs.length}` : ''}{mode === 'loading' && mo.loadOrder !== 'pod' ? ` · ${LOAD_ORDER_LABEL[mo.loadOrder]}` : ''}
        </button>
      )}
      {selectedGroup != null && (
        <button onClick={() => setSelectedGroup(null)}
          className="flex items-center gap-1 px-2 py-1.5 rounded-pill bg-ink-800 border border-line text-violet-300 font-bold hover:bg-ink-750">
          B{selectedGroup} 변경
        </button>
      )}
    </div>
  );


  //  ★ 4.09 — «양하 순서» 창. 기사의 작업 방법을 호기별로 정한다(검수사 «장비 기사의 작업 방법이 틀려서 입니다»).
  //  ★ 5.32 — 선적도 같은 창(로우 → 묶음(선적만) → 먼저 할 것 → 기본으로). 칸 순서·칩 순서는 두 모드가 같다.
  //    고르는 즉시 저장하고(다시 누르면 해제) 같은 호기를 쓰는 모든 화면·미르가 같은 순서를 따른다. 번호 = 우선순위(먼저 누른 것이 먼저).
  const orderSheet = () => (
    <div className="bg-ink-900 border-2 border-teal-700 rounded-pill p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div className="text-sm font-bold text-teal-300" data-gw-order-sheet={mode}>{modeKo} 순서 — {equip || '호기 미지정'}</div>
        {!w2 && <button onClick={() => setOrderOpen(false)} className="px-2 py-1 rounded text-xs text-dim-300 hover:text-teal-300">닫기</button>}{/* 5.73 새 화면은 판 머리의 «닫기» 하나 */}
      </div>
      <div className="text-xxs text-dim-300 leading-snug">
        기사의 작업 방법에 맞춥니다. {equip ? `${equip}` : '이 항차'}를 쓰는 모든 검수원 화면과 미르가 같은 순서를 따릅니다.
        {' '}{mode === 'loading' ? '아래 칸이 안 실린 칸은 앞당기지 않고, 홀드가 데크보다 먼저입니다. 홀드의 짝 없는 20피트(키자리 포함)는 늘 먼저, FR·높이 있는 OT 는 늘 마지막입니다.' : '위에 컨이 남은 칸은 앞당기지 않고, 데크가 홀드보다 먼저입니다. FR·높이 있는 OT 는 늘 먼저입니다.'}
      </div>
      <div>
        <div className="text-2xs font-bold text-dim-200 mb-1">로우</div>
        <div className="flex gap-1.5">
          {[['land', '육상부터'], ['sea', '해상부터']].map(([k, l]) => (
            <button key={k} onClick={() => pickRow(k)} data-gw-row-pick={k}
              className={`flex-1 py-2 rounded-pill border text-xs font-bold ${rowFrom === k ? 'bg-teal-700 border-teal-500 text-white' : 'bg-ink-800 border-line text-dim-200 hover:bg-ink-750'}`}>{l}</button>
          ))}
        </div>
      </div>
      {mode === 'loading' && (
        <div>
          <div className="text-2xs font-bold text-dim-200 mb-1">묶음 — 야적 상태에 맞춥니다</div>
          <div className="flex gap-1.5" data-gw-loadorder-row="1">
            {LOAD_ORDER_KEYS.map((k) => (
              <button key={k} onClick={() => pickLoadOrder(k)} data-gw-loadorder-pick={k}
                className={`flex-1 py-2 rounded-pill border text-xs font-bold ${mo.loadOrder === k ? 'bg-teal-700 border-teal-500 text-white' : 'bg-ink-800 border-line text-dim-200 hover:bg-ink-750'}`}>{LOAD_ORDER_LABEL[k]}</button>
            ))}
          </div>
          <div className="text-3xs text-dim-400 leading-snug mt-1">도착항 묶음 = 한 베이에서 도착항별로(바닥 칸 도착항부터) · 로우 순서 = 단마다 로우대로 · 포트 블록 = 같은 도착항 로우 묶음을 바닥부터 맨 위까지 다 싣고 로우 방향으로 다음 묶음 · 크기 블록 = 포트 블록과 같되 20·40 이 갈리는 로우에서도 묶음을 나눕니다(예 해상 40 → 20 → 육상 40).</div>
        </div>
      )}
      <div>
        <div className="text-2xs font-bold text-dim-200 mb-1">먼저 {mode === 'loading' ? '실을' : '내릴'} 것 — 먼저 누른 것이 우선입니다</div>
        <div className="grid grid-cols-3 gap-1.5">
          {ORDER_PREF_KEYS.map((k) => {
            const n = orderPrefs.indexOf(k);
            return (
              <button key={k} onClick={() => pickPref(k)} data-gw-pref-pick={k}
                className={`py-2 rounded-pill border text-xs font-bold ${n >= 0 ? 'bg-violet-700 border-violet-500 text-white' : 'bg-ink-800 border-line text-dim-200 hover:bg-ink-750'}`}>
                {n >= 0 ? `${n + 1}. ` : ''}{ORDER_PREF_LABEL[k]}부터
              </button>
            );
          })}
        </div>
        <div className="text-3xs text-dim-400 leading-snug mt-1">20↔40 · 트윈↔싱글 · 풀↔엠티 · 일반↔리퍼 · 엠티↔일반·리퍼는 함께 못 겁니다(새로 누른 쪽으로 바뀝니다). {mode === 'loading' ? '실을' : '내릴'} 수 있는 칸에서만 앞당기고, 갈림 칩이 켜져 있으면 그것이 먼저입니다.</div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <div className="text-xxs text-dim-400 min-w-0">
          지금 <span className="text-dim-100 font-bold">{workOrderText(wo, mode)}</span>
          {wo.by ? ` · ${wo.by} ${wo.at ? new Date(wo.at).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false }) : ''}` : ''}
        </div>
        <button onClick={resetWorkOrder}
          className="shrink-0 px-3 py-1.5 rounded-pill border border-amber-700 bg-ink-800 text-xs font-bold text-amber-300 hover:bg-ink-750">기본으로</button>
      </div>
    </div>
  );

  // ── 1단계: 장비(호기) 결정 ──
  if (!w2 && equipStep) {
    return (
      <div className="bg-ink-900 border-2 border-amber-700 rounded-pill p-4 space-y-3">
        <div className="text-sm font-bold text-amber-300 text-center flex items-center justify-center gap-1.5">
          <Construction className="w-4 h-4"/>{craneGoesToView() ? '볼 호기를 고르세요' : '작업 장비(호기)를 선택하세요'}
        </div>
        <div className="text-xxs text-dim-300 text-center">{craneGoesToView() ? '보기만 합니다. 등록되지 않습니다.' : '헤더의 🏗 장비 표시·작업 보고와 공유됩니다.'}</div>
        <div className="grid grid-cols-2 gap-2">
          {equipNumbers.map(num => (
            <button key={num} onClick={() => pickEquip(num)}
              className={`py-4 rounded-pill border font-bold text-base ${
                equip === num ? 'bg-amber-700 border-amber-500 text-white' : 'bg-ink-800 border-line text-dim-100 hover:bg-amber-900'
              }`}>
              🏗 {num}
            </button>
          ))}
        </div>
        {equip && (
          <button onClick={() => setEquipStep(false)} className="w-full text-xxs text-dim-300 py-1 hover:text-amber-300">
            현재 {equip} 유지하고 닫기
          </button>
        )}
      </div>
    );
  }

  // ── 2단계: 접안 방향 결정 (확인 후 저장 — 오선택 방지) ──
  if (!w2 && !berthSide) {
    return (
      <div className="space-y-2">
        {!compact && <SettingsBar/>}
        <div className="bg-ink-900 border-2 border-violet-700 rounded-pill p-4 space-y-3">
          <div className="text-sm font-bold text-violet-300 text-center flex items-center justify-center gap-1.5">
            <Anchor className="w-4 h-4"/>접안 방향 확인
          </div>
          {/* ★ 5.32-01 — 묻기 전에 앱이 먼저 정한다(검수사 2026-11-30 «정해놓고 앱이 맞게 정했나만 확인»). 도선 예보·터미널 현황이 있으면 수집기가 이미 적어 이 화면은 안 뜬다.
              여기는 자료가 없을 때 — 평소 규칙(RZOR 좌현 · 나머지 우현)으로 정한 쪽을 진하게 내민다. 누르면 종전처럼 한 번 확인하고 저장한다. */}
          <div className="text-xxs text-dim-300 text-center" data-gw-berth-guess={berthGuess}>앱이 정한 방향은 <b className="text-violet-200">{berthGuess === 'port' ? '좌현 접안' : '우현 접안'}</b>입니다(도선·터미널 자료가 아직 없어 평소 규칙으로 정함). 맞으면 그 단추를, 아니면 반대쪽을 누르세요.</div>
          <div className="flex gap-2">
            {[['port', '좌현 접안', '홀수'], ['starboard', '우현 접안', '짝수']].map(([k, l, r]) => (
              <button key={k} onClick={() => pickBerth(k)}
                className={`flex-1 py-5 rounded-pill border font-bold text-base ${berthGuess === k ? 'bg-violet-700 hover:bg-violet-600 border-violet-400 text-white' : 'bg-ink-800 hover:bg-violet-800 border-line text-dim-300'}`}>
                {l}<div className="text-2xs font-normal mt-1 opacity-80">{r} 로우가 해상쪽{berthGuess === k ? ' · 앱이 정한 방향' : ''}</div>
              </button>
            ))}
          </div>
        </div>
        {/* 1.53: 확인창은 앱 안에서 뜬다 — 이 화면에서도 접안 변경 등을 묻는다. */}
        <ConfirmModal {...confirmState} />
        {hatchCountEl}
      </div>
    );
  }

  // 5.61 — ⑤ 작업 시작 탭(i.compact 아님) 끝 4자리 조회 칸. 입력칸·결과 줄 모두 터치 높이 48px 이상.
  //   결과를 누르면 컨 상세만 연다(onOpenContainer) — 완료·수정을 자동으로 하지 않는다.
  const lookupEl = (!compact) ? (
    <div className="bg-ink-900 border border-line rounded-pill p-2 space-y-1.5" data-gw-lookup="1">
      <div className="text-2xs font-bold text-dim-300">🔍 끝 4자리 조회 — 컨번호·자리 확인</div>
      <input value={gwLookup} onChange={(e) => setGwLookup(e.target.value)}
        placeholder="끝 4자리 또는 컨번호" inputMode="numeric" autoComplete="off"
        className="w-full min-h-[48px] bg-ink-800 border border-line rounded px-3 text-base mono text-amber-100 text-center tracking-widest"/>
      {gwLookup.trim().length >= 3 && gwLookupHits.length === 0 && (
        <div className="text-xxs text-dim-400 text-center">일치하는 컨이 없습니다</div>
      )}
      <KeyUnknownBox voyage={voyage} q={gwLookup} mode={mode} say={voiceOn} />{/* 5.64 */}
      {gwLookupHits.length > 1 && (
        <div className="text-xxs text-rose-300 font-bold bg-rose-950/40 border border-rose-800 rounded px-2 py-1 text-center">⚠️ 끝자리 같은 컨 {gwLookupHits.length}대 — 전체 번호·자리를 확인하고 고르세요</div>
      )}
      {gwLookupHits.map((c) => (
        <button key={`${c._mode || ''}/${c.cn}`} onClick={() => onOpenContainer?.(c)} disabled={busy} data-gw-lookup-row={c.cn}
          className="w-full min-h-[48px] flex items-center justify-between gap-2 bg-ink-800 hover:bg-sky-900 rounded px-2 py-1.5 text-xs disabled:opacity-50">
          <span className="mono font-bold text-dim-100"><CnText cn={c.cn} /></span>
          <span className="mono text-2xs text-sky-300 flex-1 text-center truncate">실 {inspectionSealOf(c) || '-'}</span>
          <span className="mono text-2xs text-dim-300">
            {c._mode !== mode && <span className="mr-1 px-1 rounded bg-ink-750 text-dim-200 font-bold">{c._mode === 'loading' ? '선적' : '양하'}</span>}
            {c._comp && <span className="mr-1 px-1 rounded bg-rose-800 text-rose-200 font-bold">완료</span>}
            {c.bay ? `${parseInt(c.bay, 10)}-${c.row}-${c.tier}` : '자리 없음'}
          </span>
        </button>
      ))}
    </div>
  ) : null;

  // ── 3단계: 베이 그룹 결정 ──
  if (!w2 && selectedGroup == null) {
    return (
      <div className="space-y-2">
        {!compact && <SettingsBar/>}
        {!compact && orderOpen && orderSheet()}
        {lookupEl}
        <div className="bg-ink-900 border border-line rounded-pill p-3 space-y-2">
          <div className="text-sm font-bold text-violet-300">작업할 베이를 선택하세요</div>
          {pickGroups.length === 0 && unassigned.length === 0 && <div className="text-xs text-dim-400 text-center py-4">남은 {mode === 'discharge' ? '양하' : '선적'} 작업이 없습니다.</div>}
          {/* V9.23-08: 좌표 없는 컨은 어느 베이 묶음에도 안 들어간다. 여기서 안 보여 주면
              "대기 N대"인데 고를 베이가 없어 작업이 막힌다(2658W 신고). */}
          {unassigned.length > 0 && (
            <button onClick={() => setShowUnassigned(v => !v)}
              className="w-full py-3 rounded-pill bg-amber-950/60 hover:bg-amber-800 border border-amber-600 text-amber-100">
              <div className="font-bold text-base">⚠ 자리 없음 {unassigned.length}대{unassignedTaken > 0 ? '·계획 자리 내줌' : ''}</div>
              {/* 2.98-08: ⚠ 수동(SearchPanel:578)과 **문구가 다르다** — 수동은 «빈 칸을 골라 자리를 정해 주세요»,
                  여기는 «실제로 실은 자리에서 넣어 주세요». 동작은 둘 다 같은 🅿 배치로 간다.
                  일부러 다르게 뒀다: 빈 칸을 찾아 넣는 것은 검수사 확정 위반이다 —
                  *«컨테이너는 자리를 옮기는 것이지 빈자리를 찾아가는 것이 아니다»*.
                  ⇒ **다음 판에서 수동 문구를 이쪽으로 맞춘다.** 두 화면이 다르게 말하면 검수원이 갈린다. */}
              <div className="text-2xs text-amber-300">{unassignedTaken > 0
                ? `계획 자리 내줌 ${unassignedTaken}대 — 그 칸엔 다른 컨이 실렸습니다. 실제로 실은 자리에서 넣어 주세요`
                : '리스트엔 있는데 적부 좌표가 없습니다'} — 눌러서 목록 보기</div>
            </button>
          )}
          {unassigned.length > 0 && showUnassigned && (
            <div className="space-y-1">
              {unassigned.map(c => (
                <div key={c.cn} className="flex items-center gap-1.5">
                  <button onClick={() => onOpenContainer?.(c)}
                    className="flex-1 flex justify-between items-center bg-ink-900 border border-line rounded px-2 py-1.5 text-xs">
                    <span className="mono font-bold text-dim-100"><CnText cn={c.cn} /></span>
                    <span className="mono text-2xs text-sky-300 flex-1 text-center truncate">실 {inspectionSealOf(c) || '-'}</span>
                    <span className="text-2xs text-amber-400">조회</span>
                  </button>
                  {onPlaceUnassigned && (
                    <button onClick={() => onPlaceUnassigned(c)}
                      className="px-3 py-1.5 rounded bg-lime-800 hover:bg-lime-700 border border-lime-600 text-lime-100 text-xs font-black">🅿 배치</button>
                  )}
                </div>
              ))}
            </div>
          )}
          <div className="grid grid-cols-3 gap-2">
            {pickGroups.map(g => (<div key={g.center} className="flex flex-col gap-1 min-w-0">
              <button onClick={() => { pickGroup(g); }} data-gw-group={g.center}
                className="w-full py-3 rounded-pill bg-ink-800 hover:bg-violet-800 border border-line text-dim-100">
                <div className="font-bold text-base">B{groupLbl(g.center, g)}</div>
                {/* 5.29-01: 리스트만 선적의 빈 베이 — 남은 컨 0 이라 수 대신 할 일을 적는다 */}
                {g.listOnly && !g.count ? <div className="text-2xs text-sky-300" data-list-only-chip={g.center}><span className="whitespace-nowrap">자리 모름 {listOnlyN}대</span> · <span className="whitespace-nowrap">빈 칸에 넣기</span></div> : <>
                {/* 1.95: 빈 칸(수동 기준·정본)을 앞에, 컨 머릿수를 뒤에 — 계산은 SearchPanel manualGroups 한 벌 */}
                <div className="text-2xs text-dim-300">
                  {/* 4.87-10: 숫자와 단위가 줄에서 갈라지지 않게(«남은 컨 18» / «대») — 구절 단위로만 줄을 바꾼다 */}
                  {(() => { const s = slotGroups && slotGroups.find(x => x.center === g.center); return s ? <><span className="whitespace-nowrap">빈 칸 {s.count}</span>{' · '}</> : null; })()}<span className="whitespace-nowrap">남은 컨 {g.count}대</span>
                </div>
                <div className="flex items-center justify-center gap-1.5 mt-0.5 text-2xs font-bold">
                  {g.deck > 0 && <span className="text-sky-300 whitespace-nowrap">데크 {g.deck}</span>}
                  {g.deck > 0 && g.hold > 0 && <span className="text-dim-500">·</span>}
                  {g.hold > 0 && <span className="text-amber-300 whitespace-nowrap">홀드 {g.hold}</span>}
                </div>
                </>}
              </button>
              {/* ★ 4.42 «23번 / (24)25번» — 이 장을 베이사전 쪽으로 나눠 바로 고른다(그 베이 컨이 한 대씩 먼저) */}
              {(() => { const sp = splitOf(g.center); return sp.length ? (
                <div className="flex flex-col gap-1.5" data-gw-split-grid={g.center}>
                  {/* 위아래로 — 폰 360 폭에서 옆으로 두면 «(24)25 / 번» 으로 이름이 끊겼다(미리보기 실측) */}
                  {sp.map((pt) => (
                    <button key={pt.key} onClick={() => goBay(pt)} data-gw-split={pt.lab}
                      className="w-full min-w-0 py-1 min-h-[var(--tap-pop-sm)] rounded-pill bg-ink-900 hover:bg-sky-900 border border-sky-800 text-sky-200 text-xs font-bold whitespace-nowrap truncate">
                      {pt.lab} <span className="font-normal text-dim-400">{pt.n}</span>
                    </button>
                  ))}
                </div>) : null; })()}
            </div>))}
          </div>
        </div>
        {/* 1.53: 확인창은 앱 안에서 뜬다 — 이 화면에서도 접안 변경 등을 묻는다. */}
        <ConfirmModal {...confirmState} />
        {hatchCountEl}
      </div>
    );
  }

  // ── 5.29-01: 리스트만 선적의 빈 베이 — 이 묶음에 좌표 있는 남은 컨이 없으면 단 고르기·예측 카드 대신 빈 칸 넣기 안내 ──
  {
    const lg = pickGroups.find((x) => x.center === selectedGroup);
    if (!w2 && lg && lg.listOnly && !groups.some((x) => x.center === selectedGroup)) {
      return (
        <div className="space-y-2">
          {!compact && <SettingsBar/>}
          <ListOnlyBayCard bayLbl={`B${groupLbl(selectedGroup, lg)}`} n={listOnlyN} onBack={() => setSelectedGroup(null)}
            onOpenBay={!compact && onListPlaceBay ? () => onListPlaceBay(selectedGroup) : null} />
          <ConfirmModal {...confirmState} />
          {hatchCountEl}
        </div>
      );
    }
  }

  // ── 3.5단계: 작업 단(홀드/데크) 선택 (V7.99-8 메모6) ──
  //   검수사가 누른 단이 ① 수석에게 작업 위치 전달 ② 큐를 그 단만 표시 ③ 다른컨 수정 후보를 그 단으로 좁힘.
  if (!w2 && selectedTier == null) {
    const g = groups.find(x => x.center === selectedGroup);
    const bayLbl = `B${groupLbl(selectedGroup, g)}`;   // 4.26-02: 묶음 이름 한 벌(전체 작업분)
    // #5 (V8.45): 자동 양하는 정상 작업(데크→홀드) 전제. 그 베이 데크가 남았으면 홀드 비활성 —
    //   커버 위 데크를 다 내려야 그 아래 홀드에 접근하기 때문. 커버 부분개방 등 예외 상황은 수동 몫(자동은 대처 못 함).
    //  4.81-01: 장 단위(g.deck)가 아니라 베이모드와 같은 해치 기준 — 자기 장에 데크가 없어도 같은 해치 이웃 장에 데크가 남았으면 홀드를 막는다.
    const deckGate = mode === 'discharge' && !!g ? holdDeckGateOf(g.center) : null;
    const deckFirstBlock = !!deckGate;
    return (
      <div className="space-y-2">
        {!compact && <SettingsBar/>}
        {!compact && orderOpen && orderSheet()}
        <div className="bg-ink-900 border border-line rounded-pill p-3 space-y-3">
          <div className="flex items-center gap-2">
            <button onClick={() => setSelectedGroup(null)} className="flex items-center gap-1 text-xs text-dim-300 hover:text-violet-300">
              <ChevronLeft className="w-4 h-4"/>베이
            </button>
            <div className="text-sm font-bold text-violet-300">{bayLbl} — 작업할 단을 선택하세요</div>
          </div>
          <div className="grid grid-cols-1 gap-2">
            <button disabled={!g || g.deck === 0} onClick={() => setSelectedTier('deck')}
              className={`py-4 rounded-pill border text-left px-4 ${!g || g.deck === 0 ? 'bg-ink-800/40 border-line text-dim-500' : 'bg-sky-950/40 border-sky-700 hover:bg-sky-900/50 text-sky-100'}`}>
              <div className="flex items-center justify-between">
                <span className="font-bold text-base">🔵 데크 {g ? g.deck : 0}개</span>
                <span className="text-xs mono text-sky-300">20FT:{g ? g.deck20 : 0} / 40FT:{g ? g.deck40 : 0}</span>
              </div>
            </button>
            <button disabled={!g || g.hold === 0 || deckFirstBlock} onClick={() => setSelectedTier('hold')}
              className={`py-4 rounded-pill border text-left px-4 ${!g || g.hold === 0 || deckFirstBlock ? 'bg-ink-800/40 border-line text-dim-500' : 'bg-amber-950/40 border-amber-700 hover:bg-amber-900/50 text-amber-100'}`}>
              <div className="flex items-center justify-between">
                <span className="font-bold text-base">🟠 홀드 {g ? g.hold : 0}개</span>
                <span className="text-xs mono text-amber-300">20FT:{g ? g.hold20 : 0} / 40FT:{g ? g.hold40 : 0}</span>
              </div>
              {deckFirstBlock && g.hold > 0 && <div className="text-2xs text-rose-300 font-bold mt-1">{deckGate.own ? '' : `같은 해치 B${groupLbl(deckGate.center, groups.find((x) => x.center === deckGate.center))} `}데크 {deckGate.n}개 먼저 양하 — 커버 아래 (자동)</div>}
            </button>
          </div>
        </div>
        {/* 1.53: 확인창은 앱 안에서 뜬다 — 이 화면에서도 접안 변경 등을 묻는다. */}
        <ConfirmModal {...confirmState} />
        {hatchCountEl}
      </div>
    );
  }

  // ── 4단계: 예측 카드 (V7.94-05: 기본 정보 전부 표시 — 실번호 확인·XRAY 번호 입력·규격 확인) ──
  //  ★ 4.25-02 — XRAY 입력칸 한 벌(카드 안 · 카드 밖 수정 컨 둘 다 이 모양). 종전엔 카드 안에만 있었다.
  const xrayEditRow = (c) => (
    <div className="space-y-1">
      <div className="flex gap-1.5">
        <input autoFocus value={xVal} onChange={e => setXVal(e.target.value)} {...NUM_INPUT_PROPS}
          placeholder="XRAY 실번호" className="flex-1 min-w-0 bg-ink-800 border border-fuchsia-600 rounded px-2 py-1 text-sm mono text-dim-100"/>
        <input value={xEVal} onChange={e => setXEVal(e.target.value)} {...NUM_INPUT_PROPS}
          onKeyDown={e => { if (e.key === 'Enter') saveXSeal(c); }}
          placeholder="E-실(선택)" className="w-24 bg-ink-800 border border-line-strong rounded px-2 py-1 text-sm mono text-dim-100"/>
      </div>
      <div className="flex gap-1.5">
        <button onClick={() => saveXSeal(c)} className="flex-1 py-1 rounded bg-fuchsia-700 text-white text-xs font-bold">XRAY 저장</button>
        <button onClick={() => { setEditXCn(null); setXVal(''); setXEVal(''); }} className="px-2 rounded bg-ink-800 text-dim-300 text-xs">취소</button>
      </div>
    </div>
  );
  //  5.73 — 실번호 고치는 칸도 한 벌(카드 안 · 새 작업 화면의 실번호 판).
  const sealEditRow = (c) => (
          <div className="flex gap-1.5">
            <input autoFocus value={sealVal} onChange={e => setSealVal(e.target.value)} {...NUM_INPUT_PROPS}
              onKeyDown={e => { if (e.key === 'Enter') saveSeal(c); }}
              placeholder="실번호 입력" className="flex-1 min-w-0 bg-ink-800 border border-amber-600 rounded px-2 py-1 text-sm mono text-dim-100"/>
            <button onClick={() => saveSeal(c)} className="px-2.5 rounded bg-emerald-700 text-white text-xs font-bold">저장</button>
            <button onClick={() => { setEditSealCn(null); setSealVal(''); }} className="px-2 rounded bg-ink-800 text-dim-300 text-xs">취소</button>
          </div>
  );
  const openSealEdit = (c) => { if (confirmTapLocked(busy, confirmedAtRef.current)) return; setEditSealCn(c.cn); setSealVal(c.sl || inspectionSealOf(c) || ''); };
  //  ★ 4.26 — **작업 카드 위계**(화면 개편 판 F · 모의 작업장 설계 proposal_work §2 — 검수사 2026-10-13 00:53 «전부 클로드 안대로 수정하고 배포»).
  //    읽는 순서 = 크기 순서: 끝 4자리(36·크게 40) > 앞 7자리(28·31) > 자리 상자(24·26) > 데크·홀드 · 출발→도착 > 칩 한 줄 > 실번호.
  //    종전엔 자리가 머리 오른쪽 10px 이었다. 동작은 그대로다 — 컨번호를 누르면 컨 상세, 실번호·XRAY·규격 고르기 칸도 종전 그 함수들이다.
  //    베이뷰 위 칸(compact)은 1/3 화면이라 종전 크기를 쓴다. data-gw-* 는 회귀 검사가 읽는 자리다.
  const renderCon = (c, label, color) => {
    const _warn = mode === 'loading' && loadingSlotOf(c).kind === 'swapWarn';
    const _pos = `${parseInt(c.bay, 10)}-${c.row}-${c.tier}`;
    const _deck = parseInt(c.tier, 10) >= 80;
    const m = markOf(c);
    const _empty = String(c.fe || '').toUpperCase() === 'E';
    const _seal = inspectionSealOf(c);   // 검수리스트 실번호 칸과 같은 값(4.25-02 — 엠티는 엠티실)
    const _twinLab = label === '앞' || label === '뒤';   // ★ 4.27: 트윈 카드(앞·뒤)
    const chip = 'gw-chip font-bold';
    return (
    <div data-gw-card={label} data-gw-cn={c.cn} data-gw-pos={_warn ? '' : _pos}
      className={`rounded-pill border-2 ${bayMini ? 'p-1.5' : _twinLab && !compact ? 'p-2.5' : 'p-3'} ${color === 'amber' ? 'border-amber-600 bg-amber-950/30' : 'border-cyan-600 bg-cyan-950/30'}`}>
      <KeyBelowBox info={keyInfo} cns={[c]} mode={mode} className={bayMini ? 'mb-1' : 'mb-1.5'} />{/* 5.64: 바로 아래가 키자리 */}
      {/* ★ 4.27: 트윈 카드(앞·뒤)는 이름표를 컨번호 앞에 붙인다 — 한 줄을 줄여 카드 두 장과 [트윈 한 번에 …확인] 이 한 화면(검수사 2026-10-15 07:45 «자동이나 수동이나 한 화면에 나와야 합니다»). 단독·«자리 미정» 은 종전 줄. */}
      {!bayMini && (!_twinLab || _warn || compact) && (
      <div className="flex items-center justify-between text-2xs mb-1">
        <span className={`font-bold ${color === 'amber' ? 'text-amber-400' : 'text-cyan-400'}`}>{label}</span>
        {_warn && <span className="text-orange-300 mono font-bold">자리 미정</span>}
      </div>
      )}
      {/*  ★ 4.23-01 — 이 칸은 «맞교환 자리»다(3.13 자동 맞교환 — 이 컨의 계획 칸에 다른 컨이 실려, 그 컨이 비운 계획 칸으로 옮겨 보인다).
            근거 — 검수사 확정(3.13) «밀려난 계획 컨을 어떻게 둘지 → 속성 같으면 비운 자리로 자동 맞교환». 같은 뜻을 앱 글이 이미 말한다(검수사 말이 아니다) —
            이 화면 «이 자리 화물이 아닙니다» 창(2.80-02) «[그래도 넣는다] 를 누르면 앱도 두 자리를 맞바꿔 둡니다» · 매뉴얼 자리 확인 절 «다른 컨을 넣었다면 그 컨은 온 컨이 있던 옛 자리로 가서 기다립니다».
            [선적확인] 을 누르면 이 칸이 실린 자리로 저장된다(firebase._markLoadedPos — 4.23-01). 낱말·자리는 utils.loadingSlotOf 한 벌(큰 카드·컨 상세·리스트와 같다).
            ★ 4.23-01 2차 — 규격·풀엠티·항구가 다르면(3.13 _assign_warn) 앱이 자리를 정하지 않는다: 머리는 «자리 미정», 확인 단추는 위치 지정을 연다. */}
      {(() => {
        const ls = mode === 'loading' ? loadingSlotOf(c) : null;
        if (!ls || !ls.plan || (ls.kind !== 'swap' && ls.kind !== 'swapWarn')) return null;
        const who = ls.byCn ? String(ls.byCn) : '';
        return ls.kind === 'swap' ? (
          <div className="text-2xs font-bold mb-1 text-sky-300">
            🔄 맞교환 자리 — 계획 칸({ls.plan}){who ? `에 ${who} 이(가) 실렸습니다` : '은 다른 컨이 차지했습니다'}
          </div>
        ) : (
          <div className="text-2xs font-bold mb-1 text-orange-300">
            ⚠ 계획 칸({ls.plan})은 {who ? `${who} 이(가)` : '다른 컨이'} 차지했습니다 — 이 컨은 규격·풀엠티·항구가 달라 앱이 자리를 정하지 않습니다. 실제 실린 칸을 지정하세요
            <span className="block font-normal text-orange-200">비는 칸 {ls.pos} · {ls.warn}</span>
          </div>
        );
      })()}
      <div className={bayMini ? 'flex flex-wrap items-center gap-x-2' : undefined}>{/* 4.80-01: 베이모드 — 컨번호 · 자리 · 데크/홀드를 한 줄에 */}
      <button onClick={() => onOpenContainer?.(c)} className={bayMini ? 'text-left' : 'w-full text-left'}>
        {(bayMini || (_twinLab && !_warn && !compact)) && <span className={`mr-1 align-middle text-2xs font-black px-1.5 py-0.5 rounded ${color === 'amber' ? 'bg-amber-700 text-amber-50' : 'bg-cyan-700 text-cyan-50'}`}>{label}</span>}
        <CnText cn={c.cn} where={bayMini ? 'guideXs' : compact ? 'guideSm' : 'guide'} />
      </button>
      {/* 4.26 자리 줄 — 자리 상자 · 데크/홀드 · 출발 → 도착(맞교환 «자리 미정» 이면 상자 없음 — 머리와 아래 경고가 말한다) */}
      {!_warn && (
        <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 ${bayMini ? '' : 'mt-1'}`}>
          <span className={`mono font-black text-dim-100 bg-ink-800 border border-line-strong ${bayMini ? 'text-sm px-1 rounded' : compact ? 'text-base px-1.5 rounded' : 'gw-pos'}`}>{_pos}</span>
          <span className={`font-bold ${_deck ? 'text-sky-300' : 'text-amber-300'} ${compact ? 'text-xs' : 'text-base'}`}>{_deck ? '데크' : '홀드'}</span>
          {!bayMini && (c.pol || c.pod) && <span className={`mono font-bold text-teal-300 ${compact ? 'text-xs' : 'text-lg'}`}>{c.pol || '?'} → {c.pod || '?'}</span>}
        </div>
      )}
      </div>
      {/* 4.26 칩 한 줄 — 규격 · 풀/엠티·무게 · 선사 · 특수 표시(수화물·긴급·X-RAY·풀 리퍼·제작컨·DG·FR·O/T·OOG·시프팅·추가분) */}
      <div className={`flex flex-wrap items-center gap-1 mono ${bayMini ? 'mt-1' : 'mt-1.5'}`}>
        <span className={`${chip} bg-ink-800 text-dim-100`}>{c.tp || isoToLabel(c.iso) || isoShown(c.iso)}</span>
        {/* ★ 5.11 — 트윈 카드에서 한 대가 27톤 이상이면 무게 칩을 깜박인다(검수사 2026-11-18 설문 Q14 «트윈모드에서 일단 27톤이상인 컨에 깜박임 효과를 줍니다» — 짝과 합치면 50톤 기준을 넘을 수 있는 컨). 무게는 트윈 판정과 같은 twinWtOf(EDI 총중량 먼저). 싱글로 바꾸면 깜박이지 않는다. */}
        {(() => { const _h27 = !!(card && card.twin && !singleMode && (String(c.cn) === String(card.main.cn) || String(c.cn) === String(card.twin.cn)) && twinWtOf(c) >= HEAVY_BLINK_KG); return (
        <span data-heavy27={_h27 ? '1' : undefined} className={`${chip} ${_h27 ? 'bg-rose-800 text-rose-50 animate-pulse ring-2 ring-rose-400' : `bg-ink-800 ${_empty ? 'text-dim-300' : 'text-emerald-300'}`}`}>{_empty ? 'EMPTY' : 'FULL'}{c.wt ? ` ${formatWt(c.wt)}` : ''}{_h27 && twinWtOf(c) !== Number(c.wt) ? ` (총 ${formatWt(twinWtOf(c))})` : ''}</span>); })()}
        {c.op && <span className={`${chip} bg-ink-800 text-dim-200`}>{c.op}</span>}
        {bayMini && (c.pol || c.pod) && <span className={`${chip} bg-ink-800 text-teal-300`}>{c.pol || '?'}→{c.pod || '?'}</span>}
        {m.lugg && <span className={`${chip} bg-violet-700 text-violet-50`}>🧳 수화물</span>}
        {m.urgent && <span className={`${chip} bg-rose-600 text-rose-50`}>▲ 긴급</span>}
        {c._xray && <span className={`${chip} bg-fuchsia-700 text-fuchsia-100`}>★ X-RAY</span>}
        {isFullReefer(m) && <span className={`${chip} bg-sky-700 text-sky-100`}><Snowflake className="w-3 h-3 inline"/> 리퍼{c.tmp ? ` ${c.tmp}` : ''}</span>}
        {m.mkcon && <span className={`${chip} bg-ink-700 text-dim-100`}>제작컨</span>}
        {c.dg && <span className={`${chip} bg-red-700 text-red-100`}>DG</span>}
        {c.fr && <span className={`${chip} bg-orange-700 text-orange-100`}>FR</span>}
        {c.ot && <span className={`${chip} bg-yellow-700 text-yellow-100`}>O/T</span>}
        {c.oog && <span className={`${chip} bg-rose-700 text-rose-100`}>OOG</span>}
        {c._shift && <span className={`${chip} bg-indigo-700 text-indigo-100`}>◆ 시프팅</span>}
        {c._keep && <span className={`${chip} bg-yellow-600 text-ink-950`} data-keep-chip="1">🟡 본선 잔류 {c._keep.pod} · 평택에서 안 내림</span>}{/* 4.48 선사 지시 */}
        {c._extraOfList && <span className={`${chip} bg-lime-800 text-lime-100`}>＋ 추가분</span>}
      </div>
      {/* 실번호 — 확인·수정. 4.26: 검수리스트와 같은 값(inspectionSealOf — 엠티는 엠티실). 엠티에 실이 없으면 경고가 아니라 «엠티 · 실 없음». 고치는 칸은 종전대로 sl. */}
      <div className={`border-t border-line ${bayMini ? 'mt-1 pt-1' : 'mt-1.5 pt-1.5'}`}>
        {editSealCn === c.cn ? sealEditRow(c) : (
          <button onClick={() => openSealEdit(c)} className="w-full flex items-center gap-1.5 text-left" data-gw-seal={_seal || ''}>
            <span className="text-xxs text-dim-400 flex-shrink-0">{_seal && !String(c.sl || '').trim() ? '엠티실:' : '실:'}</span>
            <span className={`mono font-bold ${compact ? 'text-sm' : 'text-base'} ${_seal ? 'text-cyan-300' : _empty ? 'text-dim-300' : 'text-amber-400'}`}>{_seal || (_empty ? '엠티 · 실 없음' : '⚠ 미입력')}</span>
            <Pencil className="w-3 h-3 text-dim-400"/>
          </button>
        )}
        {editSealCn !== c.cn && <SealKnownLine c={c} size="xs" showError />}{/* 4.49: 다른 자료 실 · 세관 잘림 · 실오류(판정 한 벌 utils.sealCheckOf) */}
      </div>
      {/*  ★ 3.47 — 규격 3자 불일치. 실물을 보고 고른다(검수사 «세개중에 어느것이 맞는지 선택»).
           고르기 전에도 완료는 막지 않는다 — 「미확정」만 보인다. */}
      {(() => {
        const srcs = isoPickOf(c);
        //  ★ 4.52 (감사 재판정 2026-10-26) — 고를 것이 없는 오픈탑 확정은 줄을 안 그리고 라벨은 지금 규격으로(컨 상세와 같은 한 벌 utils.pickConfirmLineOf).
        const _pcl = pickConfirmLineOf(c);
        if (!srcs) return _pcl ? (
          <div className="mt-1.5 text-xxs text-emerald-400">규격 확정 — {_pcl.src} 것 {_pcl.label}</div>
        ) : null;
        return (
          <div className="mt-1.5 pt-1.5 border-t border-amber-700/60">
            {/* 4.25-01 (검수사 2026-10-14 «뭔가 확인이 안될떄는 터미널의 규격을 따릅니다»): 확인 전에는 터미널(EDI) 규격 — 컨 상세와 같은 말. */}
            <div className="text-xxs font-bold text-amber-300">{isoOtHeightConflict(srcs) ? '⚠ 점검요망 — 오픈탑 높이가 자료마다 다름' : '⚠ 규격이 자료마다 다름'}{srcs.some(x => x.k === 'edi') ? ` — 터미널(EDI) ${srcs.find(x => x.k === 'edi').spec} 을 따릅니다` : ' — 미확정'}</div>{/* 4.27-01 검수사 2026-10-15 14:31 «점검요망이라고 표기» */}
            <div className="text-3xs text-dim-300 leading-snug mt-0.5">{srcs.some(x => x.k === 'edi') ? '실물이 다르면 맞는 것을 누르세요.' : '실물을 보고 맞는 것을 누르세요.'}</div>
            <div className="flex flex-wrap gap-1 mt-1">
              {srcs.map(x => (
                <button key={x.k} onClick={() => savePickIso(c, x)} disabled={busy}
                  className="px-2 py-1 rounded bg-ink-800 border border-amber-600 text-2xs mono font-bold text-amber-200 active:bg-amber-900 disabled:opacity-50">
                  {x.name} <span className="text-dim-100">{x.spec}</span>
                </button>
              ))}
            </div>
          </div>
        );
      })()}
      {/* XRAY 번호 — 대상만 표시·입력 */}
      {c._xray && (
        <div className="mt-1.5">
          {editXCn === c.cn ? xrayEditRow(c) : (
            <button onClick={() => { setEditXCn(c.cn); setXVal(c._xraySeal?.seal || ''); setXEVal(c._xraySeal?.eseal || ''); }} className="w-full flex items-center gap-1.5 text-left">
              <span className="text-xxs text-fuchsia-400 font-bold flex-shrink-0">XRAY:</span>
              <span className={`mono text-sm font-bold ${c._xraySeal?.seal ? 'text-fuchsia-200' : 'text-amber-400'}`}>{c._xraySeal?.seal || '미입력'}{c._xraySeal?.eseal ? ` / E:${c._xraySeal.eseal}` : ''}</span>
              <Pencil className="w-3 h-3 text-dim-400"/>
            </button>
          )}
        </div>
      )}
    </div>
    );
  };

  //  ★ 4.26 — 예외 줄. 종전엔 확인 단추 아래에 «싱글로 한 대씩» · «⏸ 지금 양하 불가» · «📍 자리 확인 방식으로» · «다른 컨테이너가 나옴» 이 한 줄씩 쌓여 확인 단추가 화면 아래로 밀렸다(모의 작업장 — 단을 고르면 확인 단추 y≈1,400).
  //    같은 일을 하는 단추를 한 줄(44px · 크게 48px)로 모은다. 누르면 종전 그 칸이 아래에 열린다 — 하는 일은 한 줄도 안 바뀐다.
  //    트윈은 «앞만 다름 · 뒤만 다름 · 둘 다 다름»(검수사 2026-10-14 10:33 «앞이 다름 뒤가 다름 그럼 둘다 다름은?») + «싱글로 한 대씩 · 보류».
  const closeFix = () => {
    setFixOpen(false); setFixQuery(''); setFixQuery2(''); setFixPickFront(null); setFixPickBack(null); setFixPick(null); setFixSide(null); setPosPick(false);   // 4.27: 위치 틀림 고르기 줄도 닫는다
    //  4.26-02 (4.25-02 기록만): 수정 칸이 닫히면 카드 밖 컨(수정으로 고른 컨)의 XRAY 칸도 닫는다 — 다시 열면 치다 만 값이 남아 있었다. 카드 안 컨의 칸은 그대로.
    if (editXCn && editXCn !== card?.main?.cn && editXCn !== card?.twin?.cn) { setEditXCn(null); setXVal(''); setXEVal(''); }
  };
  const openFix = (side) => {
    if (fixOpen && fixSide === side) { closeFix(); return; }   // 같은 단추를 다시 누르면 닫는다
    setFixQuery(''); setFixQuery2(''); setFixPickFront(null); setFixPickBack(null);
    setFixSide(side); setFixOpen(true); setHoldOpen(false); setSingleMode(false);
  };
  const xrayTargets = card ? [card.main, card.twin].filter((x) => x && x._xray) : [];
  const openCardXray = () => {
    const t = xrayTargets.find((x) => !String(x._xraySeal?.seal || '').trim()) || xrayTargets[0];
    if (!t) return;
    if (editXCn === t.cn) { setEditXCn(null); setXVal(''); setXEVal(''); return; }
    setEditXCn(t.cn); setXVal(t._xraySeal?.seal || ''); setXEVal(t._xraySeal?.eseal || '');
  };
  const exBtn = (key, text, onClick, on = false, tone = 'amber') => (
    <button key={key} data-gw-ex={key} onClick={onClick} disabled={busy}
      className={`gw-ex flex-1 min-w-0 px-1 rounded-pill font-bold border truncate disabled:opacity-50 ${on
        ? (tone === 'rose' ? 'bg-rose-800 border-rose-500 text-white' : tone === 'sky' ? 'bg-sky-700 border-sky-500 text-white' : tone === 'fuchsia' ? 'bg-fuchsia-800 border-fuchsia-500 text-white' : tone === 'orange' ? 'bg-orange-700 border-orange-500 text-white' : 'bg-amber-700 border-amber-500 text-white')
        : (tone === 'rose' ? 'bg-ink-800 border-line text-rose-300 hover:bg-rose-900' : tone === 'sky' ? 'bg-ink-800 border-line text-sky-300 hover:bg-sky-900' : tone === 'skyhint' ? 'bg-sky-950 border-sky-500 text-sky-200 hover:bg-sky-900' : tone === 'fuchsia' ? 'bg-ink-800 border-line text-fuchsia-300 hover:bg-fuchsia-900' : tone === 'orange' ? 'bg-ink-800 border-line text-orange-300 hover:bg-orange-900' : 'bg-ink-800 border-line text-amber-300 hover:bg-amber-900')}`}>
      {text}
    </button>
  );
  //  다음 예정 줄을 누르면 그 컨이 든 카드를 맨 앞으로(2.75 해제·4.08-02 한 대씩과 같은 resumeCns — 순서 규칙은 안 건드리고 그 카드만 끌어올린다). 확인은 카드의 큰 단추로 한다(줄 한 번에 완료되지 않게).
  //  잘못 눌러 카드가 바뀐 줄 모르고 확인하는 일이 없게, 올린 카드에는 «다음 예정에서 올린 카드 — [원래 순서로]» 띠가 붙는다(pulled).
  const bringFront = (q) => { if (!q || !q.main) return; const arr = [q.main.cn]; setResumeCns(arr); setPulled(arr); setPulledBay(false); closeFix(); setHoldOpen(false); setSingleMode(false); };
  const pulledOn = !!(card && pulled && resumeCns === pulled && (card.main.cn === pulled[0] || card.twin?.cn === pulled[0]));
  //  되묻기(«⏸ 보류했던 컨테이너입니다 — 이제 됩니까?») 카드가 맨 앞이면 줄로 올리지 못한다(되묻기가 먼저) — 줄을 잠그고 까닭을 적는다(감사·2차 시뮬 중-1 — 눌러도 아무 일이 없었다).
  const dueOnCard = !!(holdDue && card && holdGroupOf(holdDue).some((x) => { const u = String(x).toUpperCase(); return String(card.main.cn).toUpperCase() === u || (card.twin && String(card.twin.cn).toUpperCase() === u); }));
  //  ★ 4.27 — 📍 위치 틀림(선적 · 한 화면 틀). 검수사 08:52 «아까는 자동에서 위치지정이 어려워서 수동으로 했습니다. 베이를 눌러서 선적 하는 방법으로».
  //    수동에서 쓰던 그 위치 수정 창(PositionEditModal — 베이 고르고 칸 누르기)을 연다. 칸을 고르면 그 자리로 선적확인(defaultAlsoComplete — 4.23-01 2차와 같은 창·같은 저장).
  //    트윈은 앞·뒤·둘 다 중 먼저 고른다. 둘 다 = 앞 칸을 고르면 뒤는 짝 칸으로(3.75 autoTwin) · 한 대만이면 남은 짝이 바로 다음 카드(handleConfirmOne 과 같은 resumeCns).
  const openPosWrong = () => {
    if (!card) return;
    const nv = !posPick;
    closeFix(); setHoldOpen(false); setSingleMode(false);
    if (!card.twin) { setPosTwin(null); setPosMateCn(null); setPosFor(card.main); return; }
    setPosPick(nv);
  };
  const pickPosWrong = (which) => {
    if (!card || !card.twin) return;
    setPosPick(false);
    if (which === 'both') { setPosTwin(card.twin); setPosMateCn(null); setPosFor(card.main); return; }
    const c = which === 'back' ? card.twin : card.main, m = which === 'back' ? card.main : card.twin;
    setPosTwin(null); setPosMateCn(m.cn); setPosFor(c);
  };
  const posPickEl = (posPick && card && card.twin) ? (
    <div className="bg-ink-900 border border-orange-700 rounded-xl p-2 space-y-1.5" data-gw-pospick="1">
      <div className="text-xs font-black text-orange-300">📍 어느 컨의 자리가 틀렸습니까? — 고르면 위치 수정 창(베이 → 칸)이 열리고, 칸을 고르면 그 자리로 선적확인합니다</div>
      <div className="flex gap-1.5">
        {exBtn('posFront', <span className="whitespace-normal leading-tight" style={{ fontSize: "12px" }}>{`앞 ${String(card.main.cn)}`}</span>, () => pickPosWrong('front'), false, 'orange')}
        {exBtn('posBack', <span className="whitespace-normal leading-tight" style={{ fontSize: "12px" }}>{`뒤 ${String(card.twin.cn)}`}</span>, () => pickPosWrong('back'), false, 'orange')}
        {exBtn('posBoth', '둘 다', () => pickPosWrong('both'), false, 'orange')}
      </div>
    </div>
  ) : null;

  //  ★ 4.27 — 화면 블록을 이름 붙여 둔다(안의 내용·순서는 종전 그대로). 기존 자동(compact 아님)에서 카드가 있으면 한 화면 틀(WorkFrame)에 나눠 담는다 —
  //    검수사 2026-10-15 08:43 «상단엔 카드 앞뒤 두장과 일괄선적(양하)버튼 하단엔 변경사항». 베이뷰 위 칸(compact)은 종전 배치 그대로.
  //  5.35 — 소리 켜고 끄기 · 컨번호 속도. 큰 틀은 확인 단추 아래, 베이모드 작은 카드는 순서 칩 줄 끝(검수사 2026-12-01 20:51 «요즘은 그모드 잘 사용 안합니다. 베이모드를 사용합니다»).
  const voiceRateEl = (
        <div className="flex items-center gap-2">
          <button onClick={() => setVoiceOn(v => !v)} className="flex items-center gap-1 px-3 py-1.5 rounded-pill border border-line bg-ink-800 text-xs text-dim-200" data-gw-voice="1">
            {voiceOn ? <Volume2 className="w-4 h-4"/> : <VolumeX className="w-4 h-4"/>}{voiceOn ? '소리 켜짐' : '소리 꺼짐'}
          </button>
          {/* 5.34-02 — 컨번호 부르는 속도. 누를 때마다 느리게 → 보통 → 빠르게, 바꾸면 지금 카드를 그 속도로 한 번 더 부른다(검수사 2026-12-01 «템포도 한단계 느리게» · «지금은 너무 느려요»). */}
          <button onClick={() => { const n = setCnRateStep(rateStep + 1); setRateStep(n); lastSpokenRef.current = ''; }} className="flex items-center gap-1 px-3 py-1.5 rounded-pill border border-line bg-ink-800 text-xs text-dim-200" data-gw-rate={rateStep} title="컨번호를 부르는 속도">
            속도 {CN_RATES[rateStep][0]}
          </button>
        </div>
  );
  const settingsEl = (<>
      {!compact && <SettingsBar hideOrder/>}
  </>);
  const headEl = (<>
      <div ref={gwHeadRef} style={{ scrollMarginTop: 'calc(var(--hdr-h, 52px) + var(--dock-h, 68px) + 12px)' }} className="flex items-center justify-between bg-ink-900 border border-line rounded-pill px-2 py-1.5">
        <button onClick={() => setSelectedGroup(null)} className="flex items-center gap-1 text-xs text-dim-300 hover:text-violet-300">
          <ChevronLeft className="w-4 h-4"/>베이 선택
        </button>
        {/* 4.26 — 머리는 «남은 수» 로만 말한다(설계 §4 — «B22 31/63» 처럼 묶음 전체 완료/합계를 섞은 숫자는 데크만 하는 중에 헷갈렸다). 남은 = 이 묶음·이 단(보류 포함) — 수석에게 보내는 활동 위치 «남은 N개» 와 같은 수. */}
        <div className="text-sm font-bold text-violet-300" data-gw-head="1">
          B{groupLbl(selectedGroup, groups.find((x) => x.center === selectedGroup))} {selectedTier === 'deck' ? '데크' : selectedTier === 'hold' ? '홀드' : ''} — 남은 {tierRemainConts.length}대
        </div>
        <button onClick={() => setVoiceOn(v => !v)} className="text-dim-300 hover:text-violet-300">
          {voiceOn ? <Volume2 className="w-4 h-4"/> : <VolumeX className="w-4 h-4"/>}
        </button>
      </div>
      <div className="h-1.5 bg-ink-800 rounded overflow-hidden">
        <div className="h-full bg-violet-600 transition-all" style={{ width: `${groupTotal ? (groupDone / groupTotal) * 100 : 0}%` }}/>
      </div>
  </>);
  const chipsEl = (<>
      {/* ★ 4.26 — 장 칩 한 줄(설계 §1 «내 장 고르기»). 다른 장은 한 번 눌러 그 장으로(단 고르기로 간다 — «다른 갱» 물음도 종전 pickGroup 그대로), 지금 장은 누르면 단(데크⇄홀드)을 다시 고른다. 베이뷰 위 칸(compact)은 접는다. */}
      {!compact && groups.length > 0 && (
        <div ref={gwChipsRef} className="flex gap-1.5 overflow-x-auto pb-0.5" data-gw-groups="1">
          {groups.map((g) => {
            const cur = g.center === selectedGroup;
            const chip = (
              <button key={g.center} data-gw-group={g.center} data-gw-cur={cur ? '1' : undefined} disabled={busy}
                onClick={() => { if (cur) { closeFix(); setSelectedTier(null); } else pickGroup(g); }}
                className={`gw-ex shrink-0 px-3 rounded-pill border font-bold whitespace-nowrap disabled:opacity-50 ${cur ? 'bg-violet-800 border-violet-500 text-white' : 'bg-ink-800 border-line text-dim-200 hover:bg-ink-750'}`}>
                B{groupLbl(g.center, g)}{' '}
                <span className={cur ? 'font-normal text-violet-100' : 'font-normal text-dim-400'}>{cur ? `${selectedTier === 'deck' ? '데크' : selectedTier === 'hold' ? '홀드' : ''} ⇄` : g.count}</span>
              </button>
            );
            //  ★ 4.42 — 지금 장 옆에 «23번 / (24)25번»(이 단에 두 쪽 다 남았을 때만). 고른 쪽은 진하게 — 다시 누르면 풀린다.
            const sp = cur ? splitOf(g.center, selectedTier) : [];
            return sp.length ? (
              <React.Fragment key={g.center}>
                {chip}
                {sp.map((pt) => {
                  const on = bfOn(pt);
                  return (
                    <button key={`sp-${pt.key}`} data-gw-split={pt.lab} data-gw-split-on={on ? '1' : undefined} disabled={busy} onClick={() => goBay(pt, selectedTier)}
                      className={`gw-ex shrink-0 px-2.5 rounded-pill border font-bold whitespace-nowrap disabled:opacity-50 ${on ? 'bg-sky-700 border-sky-400 text-white' : 'bg-ink-900 border-sky-800 text-sky-200 hover:bg-sky-900'}`}>
                      {pt.lab} <span className={on ? 'font-normal text-sky-100' : 'font-normal text-dim-400'}>{on ? '먼저 ✓' : pt.n}</span>
                    </button>
                  );
                })}
              </React.Fragment>
            ) : chip;
          })}
        </div>
      )}
  </>);
  //  ★ 4.09 — 순서 한 줄(폰 베이뷰 포함). 누르면 순서 창이 열린다.
  //  ★ 5.32 — 양하·선적 같은 줄·같은 자리(종전 선적은 «선적 순서» 칩 두 개였다). 선적 묶음은 창 안에서 고른다.
  const orderEl = (<>
      <button onClick={() => setOrderOpen((v) => !v)} data-gw-order-row={mode}
        className="w-full flex items-center justify-between gap-2 bg-ink-900 border border-line rounded-pill px-2 py-1.5 text-left hover:bg-ink-850">
        <span className="min-w-0 truncate text-2xs text-dim-300">{modeKo} 순서 <span className={`font-bold ${orderChanged ? 'text-orange-300' : 'text-teal-300'}`}>{workOrderText(wo, mode)}</span></span>
        <span className="shrink-0 text-xxs text-dim-400">{orderOpen ? '닫기' : '바꾸기 ⚙'}</span>
      </button>
      {orderOpen && orderSheet()}
  </>);
  //  ★ 5.03 건9 — 베이모드(bayMini)도 «육상부터/해상부터» 를 바로 고른다. 한 줄 칩 둘 + ⚙(부류 조건은 orderSheet 재사용). 선택값은 pickRow → 호기별 workOrder → buildGuidedQueue 의 rowFrom 으로 큐 정렬에 반영된다.
  //  ★ 5.32 — 선적도 같은 [육상부터][해상부터][⚙](종전 선적은 [도착항 묶음][로우 순서]). 선적 묶음을 바꿨으면 ⚙ 앞에 짧게 보인다.
  const LO_SHORT = { pod: '', row: '로우', block: '블록', size: '크기' };   // 5.53: 크기 블록
  const miniOrderEl = (<>
      <div className="flex items-center gap-1" data-gw-mini-order={mode}>
        {[['land', '육상부터'], ['sea', '해상부터']].map(([k, l]) => (
          <button key={k} onClick={() => pickRow(k)} data-gw-row-pick={k}
            className={`flex-1 py-0.5 rounded-pill border text-2xs font-bold ${rowFrom === k ? 'bg-teal-700 border-teal-500 text-white' : 'bg-ink-800 border-line text-dim-200 hover:bg-ink-750'}`}>{l}</button>
        ))}
        <button onClick={() => setVoiceOn(v => !v)} data-gw-voice="mini" title={voiceOn ? '소리 켜짐' : '소리 꺼짐'} className="shrink-0 px-2 py-0.5 rounded-pill border border-line bg-ink-800 text-2xs text-dim-200">{voiceOn ? <Volume2 className="w-3.5 h-3.5"/> : <VolumeX className="w-3.5 h-3.5"/>}</button>
        <button onClick={() => { const n = setCnRateStep(rateStep + 1); setRateStep(n); lastSpokenRef.current = ''; }} data-gw-rate="mini" style={{ whiteSpace: 'nowrap' }} className="shrink-0 px-2 py-0.5 rounded-pill border border-line bg-ink-800 text-2xs font-bold text-dim-200">속도 {CN_RATES[rateStep][0]}</button>
        <button onClick={() => setOrderOpen((v) => !v)} data-gw-mini-gear={mode} className={`shrink-0 px-2 py-0.5 rounded-pill border bg-ink-800 text-2xs ${orderPrefs.length || (mode === 'loading' && mo.loadOrder !== 'pod') ? 'border-orange-700/60 text-orange-300' : 'border-line text-dim-300'}`}>{orderPrefs.length ? `+${orderPrefs.length} ` : ''}{mode === 'loading' && LO_SHORT[mo.loadOrder] ? `${LO_SHORT[mo.loadOrder]} ` : ''}⚙</button>
      </div>
      {orderOpen && orderSheet()}
  </>);
  const heldEl = (<>
      {/* ★ 2.75 — ⏸ 보류 줄. 검수사가 먼저 풀렸으면 되묻기를 기다릴 것 없이 여기서 [해제] 하면
          그 컨이 바로 앞 순서로 온다(검수사 확정 «해제 탭만 있으면 될듯»). */}
      {/* 4.26-02: «이 장» 보류가 머리 · 다른 장 보류는 흐린 줄로 따로(누르면 펼침) — 다른 장 [해제] 는 누가 건 것인지 묻는다. */}
      {held.length > 0 && (() => {
        const top = heldSplit.mine[0] || heldSplit.other[0];
        const onlyOther = !heldSplit.mine.length;
        const row = (h, other) => (
          <div key={h.cn} className={`flex items-center justify-between gap-2 rounded-pill px-3 py-2 ${other ? 'bg-ink-900/60' : 'bg-ink-900'}`} data-held-row={other ? 'other' : 'mine'}>
            <div className="min-w-0">
              <div className="mono text-sm text-dim-100 truncate"><CnText className="text-dim-100" cn={h.cn}/>{h._pos ? <span className="text-xxs text-dim-400"> {h._pos}</span> : null}</div>
              <div className="text-xxs text-amber-300">{h.reason} · {Math.max(1, Math.round((Date.now() - (h.at || 0)) / 60000))}분째{h.equip ? ` · ${h.equip}` : ''}{h.by ? ` ${h.by}` : ''}</div>
            </div>
            {other ? (
              <button onClick={() => releaseOther(h)} disabled={busy}
                className="shrink-0 px-3 py-1.5 rounded-pill text-xs font-bold bg-ink-800 border border-line text-dim-200 hover:bg-ink-750 disabled:opacity-50">해제…</button>
            ) : (
              <button onClick={() => doRelease(h)} disabled={busy}
                className="shrink-0 px-3 py-1.5 rounded-pill text-xs font-bold bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white">해제</button>
            )}
          </div>
        );
        return (
          <div className={`${onlyOther ? 'bg-ink-900 border-line' : 'bg-amber-950 border-amber-700'} border rounded-xl`} data-held-strip="1">
            <button onClick={() => setHoldList(v => !v)} className="w-full flex items-center justify-between px-3 py-2">
              <span className={`text-sm font-bold ${onlyOther ? 'text-dim-300' : 'text-amber-200'}`}>
                {onlyOther ? `⏸ 다른 장 보류 ${heldSplit.other.length}대` : `⏸ 보류 ${heldSplit.mine.length}대`}
                {!onlyOther && heldSplit.other.length ? <span className="text-xxs font-normal text-dim-300"> · 다른 장 {heldSplit.other.length}대</span> : null}
              </span>
              <span className="text-xxs text-amber-300">
                {top.reason}{(onlyOther ? heldSplit.other.length : heldSplit.mine.length) > 1 ? ` 외 ${(onlyOther ? heldSplit.other.length : heldSplit.mine.length) - 1}` : ''} · {Math.max(1, Math.round((Date.now() - (top.at || 0)) / 60000))}분째
                {(Date.now() - (top.at || 0) > HOLD_LONG_MS) && <span className="text-rose-300"> · ⏱ 1시간 넘음</span>}
              </span>
            </button>
            {holdList && (
              <div className="px-2 pb-2 space-y-1">
                {heldSplit.mine.map((h) => row(h, false))}
                {heldSplit.other.length > 0 && <div className="text-2xs text-dim-400 px-1 pt-1">다른 장 — 누가 건 것인지 보고 푸십시오</div>}
                {heldSplit.other.map((h) => row(h, true))}
              </div>
            )}
          </div>
        );
      })()}
  </>);
  //  4.42: 쪽 단추로 고른 것(배열)은 띠 이름을 칩 이름과 같게 — 지금 단의 한 쪽과 꼭 같으면 그 쪽 이름(«(24)25번» · «03번»), 아니면 베이 번호(2차 시뮬 표시 지적).
  //    미르 [이동]·3.77 자동(숫자 하나)은 종전 «N번 베이 먼저 중» 그대로 — 미르가 «N번 베이로» 라고 한 말과 같게.
  const bfBandLab = (Array.isArray(bayFirst) && selectedGroup != null
    && (splitOf(selectedGroup, selectedTier).find((pt) => pt.bays.length === bfList.length && bfList.every((b) => pt.bays.includes(b))) || {}).lab) || bfLabel;
  const bayFirstEl = (<>
      {/* ★ 3.77 — 양하 «베이 먼저»: 무게로 싱글이 된 트윈을 한쪽 베이부터 몰아 내리는 중. 누르면 트윈으로 복귀. */}
      {card && bayFirst != null && (
        <div className="flex flex-wrap items-center gap-1 bg-ink-900 border border-sky-700 rounded-pill px-2 py-1.5">
          <span className="text-2xs font-bold text-sky-300">{bfBandLab} 베이 먼저 중 — 남은 쌍은 한 대씩</span>
          <button onClick={releaseBayFirst}
            className="px-2 py-1 rounded text-xxs font-bold border bg-ink-800 border-amber-700 text-amber-300 hover:bg-ink-750">
            트윈으로 복귀
          </button>
        </div>
      )}
  </>);
  const forkEl = (<>
      {/* V8.50: 갈림 — 지금 내릴 수 있는 컨에 부류 혼재 시 선택 버튼 (기사 흐름 따라가기) */}
      {card && (forkChips || twinSingleChips || streamPref) && (
        <div className="flex flex-wrap items-center gap-1 bg-ink-900 border border-line rounded-pill px-2 py-1.5">
          <span className={`text-2xs font-bold mr-0.5 ${streamPref ? 'text-violet-300' : 'text-dim-400'}`}>
            {streamPref ? `${PREF_LABEL[streamPref]} 우선 중` : '갈림'}
          </span>
          {[...(forkChips || []), ...(twinSingleChips || [])].map(([k, n]) => (
            <button key={k} onClick={() => pinPref(k)}
              className={`px-2 py-1 rounded text-xxs font-bold border ${streamPref === k
                ? 'bg-violet-700 border-violet-500 text-white'
                : 'bg-ink-800 border-line text-dim-200 hover:bg-ink-750'}`}>
              {PREF_LABEL[k]}부터 {n}
            </button>
          ))}
          {streamPref && (
            <button onClick={clearPref}
              className="px-2 py-1 rounded text-xxs font-bold border bg-ink-800 border-amber-700 text-amber-300 hover:bg-ink-750">
              순서대로
            </button>
          )}
          {twinSingleChips && (
            <span data-twin-single-note className="basis-full text-3xs text-dim-400 leading-snug">트윈부터·싱글부터는 여기서 고르면 됩니다. 보류로 순서를 바꾸지 않아도 됩니다.</span>
          )}
        </div>
      )}
  </>);
  const showCards = !deckDonePromptD && !(holdDonePrompt && card) && !!card;
  const fs = !compact && showCards;   // ★ 4.27 한 화면 틀
  const P = showCards ? {
    pred: (<>
          <div className="text-xxs text-center text-dim-300">
            다음 예측 <span className="text-violet-300 font-bold">{groupDone + 1}번째</span>
            {card.single && <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-800 text-amber-100 font-bold">싱글모드 구간</span>}
          </div>
    </>),
    pulled: (<>
          {/* 4.26 — «다음 예정» 줄을 눌러 올린 카드면 띠를 붙인다(잘못 눌렀으면 [원래 순서로]). */}
          {pulledOn && (
            <div className={`flex items-center justify-between gap-2 bg-violet-950/60 border border-violet-600 rounded-pill px-3 ${bayMini ? 'py-0.5' : 'py-1.5'}`} data-gw-pulled="1">
              <span className="text-xs font-bold text-violet-200">{pulledBay ? '🎯 베이에서 고른 카드입니다' : '↑ 다음 예정에서 올린 카드입니다'}</span>
              <button onClick={unpull} disabled={busy}
                className={`shrink-0 px-2.5 rounded-pill border border-violet-500 bg-ink-800 text-xs font-bold text-violet-200 disabled:opacity-50 ${bayMini ? 'py-0.5' : 'py-1'}`}>원래 순서로</button>
            </div>
          )}
          {/* 4.80 베이모드 — 고른 카드 위에 아직 안 내린 컨이 있으면(물리 종속 = 자동 가이드의 blockedByAbove 한 벌) 알린다. 막지는 않는다 — 실물을 보는 것은 검수원이다. 못 내리는 컨은 ⏸ 보류. */}
          {pulledOn && pulledBay && card && !availCards.includes(card) && (
            <div className={`rounded-pill px-3 text-xs font-bold bg-rose-950/60 border border-rose-700 text-rose-200 ${bayMini ? 'py-0.5' : 'py-1.5'}`} data-gw-baypick-blocked="1">
              {mode === 'loading'   /* 5.30 감사 중1 — 선적은 «아래 칸이 아직 안 실림»(availableCardsOf 'below') — 양하 문구는 방향이 반대였다 */
                ? (bayMini ? '⚠ 아래에 안 실은 칸이 있음 — 아래부터, 못 실으면 ⏸' : '⚠ 이 카드 아래 칸에 아직 싣지 않은 컨이 있습니다 — 아래 컨부터 누르세요. 못 싣는 컨이면 그 컨을 ⏸ 보류.')
                : (bayMini ? '⚠ 위에 안 내린 컨이 있음 — 위 컨부터, 못 내리면 ⏸' : '⚠ 이 카드 위에 아직 내리지 않은 컨이 있습니다 — 위 컨부터 누르세요. 못 내리는 컨이면 그 컨을 ⏸ 보류.')}
            </div>
          )}
    </>),
    cards: (<>
          {renderCon(card.main, card.twin ? '앞' : '단독', 'amber')}
          {card.twin && (
            <>
              <div className="flex items-center gap-2 px-2">
                <div className="flex-1 border-t border-line"/>
                <div className="text-2xs text-dim-400 font-bold flex items-center gap-1"><Link2 className="w-3 h-3"/>트윈 짝꿍</div>
                <button onClick={swapTwinPos} disabled={busy}
                  className="text-2xs font-bold px-2 py-0.5 rounded bg-indigo-800 hover:bg-indigo-700 text-indigo-100 disabled:opacity-50 flex items-center gap-1">
                  ⇅ 앞뒤 맞교환
                </button>
                <div className="flex-1 border-t border-line"/>
              </div>
              {renderCon(card.twin, '뒤', 'cyan')}
            </>
          )}
    </>),
    sealDup: (<>
          {sealDupWarn.length > 0 && (
            <div className="rounded-pill px-3 py-2 text-sm font-bold flex items-start gap-2 bg-rose-950/60 border border-rose-700 text-rose-200">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5"/>
              <div className="space-y-0.5 text-left">
                {sealDupWarn.map(d => (
                  <div key={d.cn}>
                    🔒 실번호 중복 — {d.lab ? `${d.lab} ` : ''}{(d.cn || '')} 의 실 <span className="mono">{d.seal}</span> 이(가)
                    {' '}<span className="mono">{d.partners.map(x => (x || '')).join('·')}</span> 와 같습니다. 양쪽 다 실물 확인.
                  </div>
                ))}
              </div>
            </div>
          )}
    </>),
    wt: (<>
          {/* ★ 4.08-02 — 경보뿐이다. 55톤 초과는 «싱글 권유» 이고 들 수 있으면 트윈으로 한다(검수사 2026-10-07 «무게가 55톤을 초과하면 싱글 작업을 권유 하되 들수 있으면 트윈작업을 합니다»). */}
          {twinWtWarn && (twinWtWarn.over || twinWtWarn.imbal || twinWtWarn.heavy) && (
            <div className={`rounded-pill px-3 py-2 text-sm font-bold flex items-start gap-2 ${twinWtWarn.over ? 'bg-rose-950/60 border border-rose-700 text-rose-200' : 'bg-amber-950/60 border border-amber-700 text-amber-200'}`}>
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5"/>
              {twinWtWarn.over ? (
                <span>⚠️ 총중량(EDI) 합계 {formatWt(twinWtWarn.total)} (55톤 초과) — 싱글 작업을 권합니다. 들 수 있으면 트윈으로 하십시오.</span>
              ) : twinWtWarn.imbal ? (
                <span>⚠️ 총중량(EDI) 무게차 {formatWt(twinWtWarn.diff)} (한계 {formatWt(twinWtWarn.limit)} 초과) — 수평 주의, 트윈 주의</span>
              ) : (
                <span data-twin-heavy="1">⚠️ 총중량(EDI) 합계 {formatWt(twinWtWarn.total)} (50톤 넘음) — 싱글 권유 · 55톤까지 트윈 가능</span>
              )}
            </div>
          )}
    </>),
    holdDue: null,   // ★ 5.11: 보류 되묻기 카드를 없앴다(검수사 2026-11-18 «검수사를 재촉하는일이 없어야 합니다») — 보류 줄의 [해제] 만 남는다
    eseal: (<>
          {/* ★ 2.75 — 트윈을 한 대씩. ★ 4.08-02 — 55톤 초과여도 «트윈 한 번에» 는 잠그지 않는다(2.75 잠금을 풀었다 — 검수사 2026-10-07 «강제 싱글 전환은 안됩니다»). */}
          {/* ★ 3.71 — ATPR 위해행 엠티 선적: 컨번호를 부른 뒤 엠티실 뒷 세 자리를 듣는다(다른 배·다른 POD 는 그리지 않는다) */}
          <EsealVoiceBar voyage={voyage} voyageKey={voyageKey} inspector={inspector} card={card} mode={mode} voiceOn={voiceOn} />
    </>),
    action: (<>
          {card.twin && singleMode ? (
            <div className="bg-ink-900 border border-sky-700 rounded-xl p-2.5 space-y-2">
              <div className="text-xxs text-sky-300 font-bold">싱글 — 한 대씩. 온 쪽을 누르면 그 한 대만 확인되고 남은 한 대는 다음 카드입니다 (보통 캐빈에서 먼 쪽부터, 갱을 피해서 — 어느 쪽인지는 캐빈이 정합니다)</div>
              {[['main', card.main], ['twin', card.twin]].map(([k, c]) => (
                <button key={k} onClick={() => handleConfirmOne(k, { single: true })} disabled={busy}
                  className="w-full py-3 rounded-pill font-bold text-sm bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white flex items-center justify-between px-4">
                  <span className="mono"><CnText cn={c.cn} /></span>
                  <span className="text-xxs opacity-80">{mode === 'loading' && loadingSlotOf(c).kind === 'swapWarn' ? '자리 미정' : `${c.bay}-${c.row}-${c.tier}`}{c.wt ? ` · ${formatWt(c.wt)}` : ' · 무게 미상'}</span>
                  <span>{mode === 'loading' && loadingSlotOf(c).kind === 'swapWarn' ? '실린 칸 지정' : '이것부터'}</span>{/* 4.23-01 2차: 규격·풀엠티·항구가 다른 맞교환은 칸을 앱이 정하지 않는다 — 누르면 위치 지정(handleConfirmOne) */}
                </button>
              ))}
              {(
                <div className="grid grid-cols-2 gap-2">
                  {[card.main, card.twin].map((c, i) => (
                    <button key={c.cn} data-gw-bayfirst={i === 0 ? 'front' : 'back'} onClick={() => { setBayFirst(parseInt(c.bay, 10)); setSingleMode(false); }} disabled={busy}
                      className="py-2 rounded-pill text-xxs font-bold bg-sky-800 hover:bg-sky-700 disabled:opacity-50 text-white">
                      {i === 0 ? '앞 ' : '뒤 '}{parseInt(c.bay, 10)}번 베이 먼저 (남은 쌍 모두 한 대씩)
                    </button>
                  ))}
                </div>
              )}
              <button onClick={() => setSingleMode(false)} className="w-full py-2 rounded-pill text-xxs bg-ink-800 text-dim-300">트윈으로 돌아가기</button>
            </div>
          ) : (card.twin && fixOpen && (fixPickFront || fixPickBack)) ? (
            /* ★ 5.25 트윈 — 앞·뒤를 고르면 «트윈 한 번에 확인»(계획 두 대)이 사라지고 이 단추가 고른 컨으로 확인한다. 아래 «선택한 수정 적용» 단추는 없앴다
                 (검수사 2026-11-26 00:41 «적용부분을 여러번 놓치고 바로 둘다확인 처리를 했습니다»). */
            <div className="space-y-2" data-gw-pick="twin">
              <button onClick={handleTwinFixApply} disabled={busy} data-gw-pick-go="1"
                className="gw-go w-full rounded-pill font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white flex flex-col items-center justify-center">
                <span className="flex items-center gap-2">{busy ? <Loader2 className="w-5 h-5 animate-spin"/> : <Check className="w-6 h-6"/>}고른 컨으로 {mode === 'discharge' ? '양하' : '선적'}확인</span>
                <span className="mono text-sm">{fixPickFront ? `앞 ${String(fixPickFront.cn)}` : '앞은 계획대로 묻습니다'} · {fixPickBack ? `뒤 ${String(fixPickBack.cn)}` : '뒤는 계획대로 묻습니다'}</span>
              </button>
              <button onClick={pickedToOtherSlot} disabled={busy} data-gw-pick-pos="1"
                className="gw-ex w-full rounded-pill font-bold border bg-ink-800 border-sky-800 text-sky-300 hover:bg-sky-900 disabled:opacity-50">
                📍 위치 수정 — 고른 컨을 다른 칸에
              </button>
            </div>
          ) : (!card.twin && fixPick) ? (
            /* ★ 5.25 단독 — 고른 다른 컨: 큰 확인 단추 하나 + 📍 위치 수정. 물음창·«적용» 단계 없음(검수사 2026-11-26 07:37·07:39·07:57). */
            <div className="space-y-2" data-gw-pick="single">
              <div className="bg-amber-950/50 border border-amber-700 rounded-pill p-2 text-xs space-y-1">
                <div className="flex items-center justify-between"><span className="text-amber-300 font-bold">고른 컨</span>
                  <button onClick={() => setFixPick(null)} disabled={busy} className="text-dim-300 px-1.5" data-gw-pick-cancel="1">✕ 고르기 취소</button></div>
                <div className="mono text-lg font-black text-amber-200"><CnText cn={fixPick.cn} /></div>
                <div className="text-dim-300">실번호 {inspectionSealOf(fixPick) || '미입력'} · {isoShown(fixPick.iso) || fixPick.iso || '규격 미상'} · {String(fixPick.fe || '').toUpperCase() === 'E' ? '엠티' : (String(fixPick.fe || '').toUpperCase() === 'F' ? '풀' : '풀/엠티 미상')} · POD {fixPick.pod || '-'} · 원래 자리 {fixPick.bay ? `${parseInt(fixPick.bay, 10)}-${fixPick.row}-${fixPick.tier}` : '자리 없음'}</div>
              </div>
              <button onClick={applySinglePick} disabled={busy} data-gw-pick-go="1"
                className="gw-go w-full rounded-pill font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white flex items-center justify-center gap-2">
                {busy ? <Loader2 className="w-5 h-5 animate-spin"/> : <Check className="w-6 h-6"/>}
                {mode === 'discharge' ? '양하' : '선적'}확인 — {String(fixPick.cn)}{mode === 'discharge' ? '' : ` 를 ${card.pos} 에`}
              </button>
              <button onClick={pickedToOtherSlot} disabled={busy} data-gw-pick-pos="1"
                className="gw-ex w-full rounded-pill font-bold border bg-ink-800 border-sky-800 text-sky-300 hover:bg-sky-900 disabled:opacity-50">
                📍 위치 수정 — {String(fixPick.cn)} 를 다른 칸에
              </button>
            </div>
          ) : (
            warnOf(card) ? (
              <button onClick={handleConfirm} disabled={busy}
                className="gw-go w-full rounded-pill font-bold bg-orange-700 hover:bg-orange-600 disabled:opacity-50 text-white flex items-center justify-center gap-2">
                📍 실린 칸 지정 — {String(warnOf(card).cn)}
              </button>
            ) : (
            /* 5.61 — ③ 데크/홀드 마지막 컨이면 확인과 해치 보고를 한 단추로 묶는다(hatchBundle). 따라가기·중단·해치 없는 배·홀드에 실을 선적이 있으면 null → 종전 단추 그대로. */
            <button onClick={() => (hatchBundle ? handleConfirmWithHatch(hatchBundle) : handleConfirm())} disabled={busy || hatchBusy}
              data-gw-bundle={hatchBundle || undefined}
              className="gw-go w-full rounded-pill font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white flex items-center justify-center gap-2">
              {busy ? <Loader2 className="w-5 h-5 animate-spin"/> : <Check className="w-6 h-6"/>}
              {card.twin ? `트윈 한 번에 ${mode === 'discharge' ? '양하' : '선적'}확인` : `${mode === 'discharge' ? '양하' : '선적'}확인`}{hatchBundle === 'open' ? ' · 해치커버 열기' : hatchBundle === 'close' ? ' · 해치커버 닫기' : ''}
            </button>
            )
          )}
    </>),
    ex: (<>
          {/* ★ 4.26 예외 줄 — 단독: [다른 컨] (선적 [다른 칸]) [⏸ 보류] [★ XRAY] · 트윈: [앞만 다름] [뒤만 다름] [둘 다 다름] / [싱글로 한 대씩] [⏸ 보류] [★ XRAY].
                 XRAY 단추는 카드에 X-RAY 대상이 있을 때만(누르면 카드 안 그 컨의 XRAY 칸 — 카드 밖 컨은 막는 자리에서 4.25-02 needXray 가 연다).
                 선적 엠티 «자리 확인» 칸이 열려 있으면 그 칸이 «다른 컨» 이라 단추를 따로 두지 않는다. */}
          {card.twin ? (
            <div className="space-y-1.5" data-gw-exrow="twin">
              <div className="flex gap-1.5">
                {exBtn('front', '앞만 다름', () => openFix('front'), fixOpen && fixSide === 'front')}
                {exBtn('back', '뒤만 다름', () => openFix('back'), fixOpen && fixSide === 'back')}
                {exBtn('both', '둘 다 다름', () => openFix(null), fixOpen && fixSide == null)}
              </div>
              <div className="flex gap-1.5">
                {exBtn('single', '싱글로 한 대씩', () => { if (singleMode) { setSingleMode(false); return; } closeFix(); setHoldOpen(false); setSingleMode(true); }, singleMode, (twinWtWarn?.over || twinWtWarn?.heavy) && !singleMode ? 'skyhint' : 'sky')}
                {exBtn('hold', '⏸ 보류', () => { if (holdOpen) { setHoldOpen(false); setHoldNote(''); return; } closeFix(); setSingleMode(false); setHoldOpen(true); }, holdOpen, 'rose')}
                {fs && mode === 'loading' && exBtn('pos', '📍 위치 틀림', openPosWrong, posPick, 'orange')}{/* ★ 4.27 검수사 08:43 «보류 뺴고 위치틀림을 넣어서 위치 수정가능하게» → 08:52 보류는 둔다 «베이를 눌러서 선적 하는 방법으로» */}
                {xrayTargets.length > 0 && !(fs && mode === 'loading') && exBtn('xray', '★ XRAY', openCardXray, xrayTargets.some((x) => x.cn === editXCn), 'fuchsia')}
              </div>
              {fs && mode === 'loading' && xrayTargets.length > 0 && <div className="flex gap-1.5">{exBtn('xray', '★ XRAY', openCardXray, xrayTargets.some((x) => x.cn === editXCn), 'fuchsia')}</div>}
              {/* ★ 5.11 — «앞쪽 먼저 · 뒤쪽 먼저» 를 트윈 카드마다(양하·선적, 일반·따라가기 모두). 검수사 2026-11-18 설문 Q16 «모든 모드에서 적용되어야 합니다».
                   누르면 싱글 패널의 «앞/뒤 N번 베이 먼저» 와 같은 길(bayFirst — 그 베이를 한 대씩 먼저, 남은 쌍도 한 대씩). 다시 누르면 푼다. */}
              {!singleMode && parseInt(card.main.bay, 10) !== parseInt(card.twin.bay, 10) && (
                <div className="flex gap-1.5" data-gw-bayfirst-row="1">
                  {[card.main, card.twin].map((c, i) => { const b = parseInt(c.bay, 10); const on = bfList.length === 1 && bfList[0] === b;
                    return <React.Fragment key={'bf' + i}>{exBtn(i === 0 ? 'bfFront' : 'bfBack', `${i === 0 ? '앞' : '뒤'} ${b}번 먼저`, () => pickBayFirst(b, on), on, 'sky')}</React.Fragment>; })}
                </div>
              )}
            </div>
          ) : (
            <div className="flex gap-1.5" data-gw-exrow="single">
              {!slotMode && exBtn('fix', '다른 컨', () => openFix(null), fixOpen)}
              {exBtn('hold', '⏸ 보류', () => { if (holdOpen) { setHoldOpen(false); setHoldNote(''); return; } closeFix(); setHoldOpen(true); }, holdOpen, 'rose')}
              {fs && mode === 'loading' && !slotMode && !warnOf(card) && exBtn('pos', '📍 위치 틀림', openPosWrong, false, 'orange')}{/* ★ 4.27 한 화면 틀 — 종전 «📍 이 컨을 다른 칸에 실음» 줄과 같은 창 */}
              {xrayTargets.length > 0 && exBtn('xray', '★ XRAY', openCardXray, xrayTargets.some((x) => x.cn === editXCn), 'fuchsia')}
            </div>
          )}
    </>),
    slotBtn: (<>
          {/* ★ 4.26 선적 — 이 컨을 계획과 다른 칸에 실었다(위치 지정 창 — 4.23-01 2차 «실린 칸 지정» 과 같은 창·같은 저장). 감사·2차 시뮬 중-3: «다른 컨» 과 한 글자 차이라 줄에서 빼 따로 둔다.
               엠티 «자리 확인» 중에는 숨긴다(그때 계획 컨은 참고일 뿐 — 실은 컨 번호를 자리 확인 칸에 넣는다). */}
          {mode === 'loading' && !card.twin && !slotMode && !warnOf(card) && (
            <button data-gw-ex="slot" onClick={() => { closeFix(); setHoldOpen(false); setPosFor(card.main); }} disabled={busy}
              className="gw-ex w-full rounded-pill font-bold border bg-ink-800 border-sky-800 text-sky-300 hover:bg-sky-900 disabled:opacity-50">
              📍 이 컨을 다른 칸에 실음 — {String(card.main.cn)}
            </button>
          )}
    </>),
    holdPanel: (<>
          {/* ★ 2.75 — ⏸ 양하 불가. 못 하는 한 대만 빼고 큐는 계속 돈다(멈추면 수동으로 가야 했다). 4.26: 여는 단추는 예외 줄의 [⏸ 보류]. */}
          {holdOpen && (
            <div className="bg-ink-900 border border-rose-800 rounded-xl p-2.5 space-y-2" data-gw-hold="1">
              <div className="text-xxs text-rose-300 font-bold">⏸ 지금 {mode === 'discharge' ? '양하' : '선적'} 불가 — 왜 못 합니까? (기록에 남습니다 — 완료로는 안 셉니다. 고르면 다음 컨테이너로)</div>
              {HOLD_REASONS.map((r) => (
                <button key={r} onClick={() => doHold(r)} disabled={busy}
                  className="w-full py-2.5 rounded-pill font-bold text-sm bg-ink-800 hover:bg-rose-800 disabled:opacity-50 text-dim-100">{r}</button>
              ))}
              <div className="flex gap-2">
                <input value={holdNote} onChange={e => setHoldNote(e.target.value)} placeholder="직접 적기"
                  className="flex-1 bg-ink-800 border border-line rounded px-2 py-2 text-sm text-dim-100"/>
                <button onClick={() => doHold(holdNote.trim())} disabled={busy || !holdNote.trim()}
                  className="px-3 rounded-pill text-sm font-bold bg-rose-800 disabled:opacity-40 text-white">보류</button>
              </div>
              <button onClick={() => { setHoldOpen(false); setHoldNote(''); }} className="w-full py-2 rounded-pill text-xxs bg-ink-800 text-dim-300">취소</button>
            </div>
          )}
    </>),
    xrayOut: (<>
          {/* ★ 4.25-02 — 카드 밖 컨(수정으로 고른 실제 컨)의 XRAY 입력칸. 카드 안 컨은 카드 안 칸이 열린다. */}
          {editXCn && editXCn !== card.main.cn && editXCn !== card.twin?.cn && (fixOpen || (slotMode && !card.twin)) && (
            <div className="bg-ink-900 border border-fuchsia-700 rounded-xl p-2.5 space-y-1.5" data-xray-out="1">
              <div className="text-xxs font-bold text-fuchsia-300">XRAY 실번호 — <span className="mono text-dim-100">{editXCn}</span></div>
              {xrayEditRow(allContainers.find(x => x.cn === editXCn && x._mode === mode) || { cn: editXCn })}
            </div>
          )}
    </>),
    slotMode: (<>
          {/* ★ 2.80 «자리 확인» — 이 자리에 실제로 무엇을 실었는지 묻는다. 엠티 선적의 기본 경로.
              계획 컨은 «참고»로만 보이고, 다른 컨을 넣어도 «수정»이 아니라 정상 입력이다. */}
          {slotMode && !card.twin && (
            <div className="bg-ink-900 border border-sky-700 rounded-xl p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xxs text-sky-300 font-bold">이 자리에 실제로 실은 컨테이너</span>
                <span className="text-2xs text-dim-400">{card.pos}</span>
              </div>
              <div className="text-2xs text-dim-400">
                계획: <span className="mono text-dim-300"><CnText cn={card.main.cn} /></span> — 이 컨이 아니어도 그냥 넣으세요
              </div>
              <input autoFocus value={fixQuery} onChange={e => setFixQuery(e.target.value)}
                placeholder="끝 4자리"
                inputMode="numeric" autoComplete="off"
                className="w-full bg-ink-800 border border-sky-800 rounded px-2 py-2.5 text-base mono text-dim-100 text-center tracking-widest"/>
              {fixMatches.length > 1 && (
                <div className="text-xxs text-rose-300 font-bold bg-rose-950/40 border border-rose-800 rounded px-2 py-1 text-center">
                  ⚠️ 끝자리 같은 컨 {fixMatches.length}대 — 위치 확인 후 선택
                </div>
              )}
              {fixMatches.map(c => {
                const sameSpec = String(c.fe || '') === String(card.main.fe || '')
                  && String(c.iso || '').slice(0, 2) === String(card.main.iso || '').slice(0, 2);
                return (
                  <button key={c.cn} onClick={() => handleFixPick(c)} disabled={busy}
                    className={`w-full flex justify-between items-center rounded px-2 py-2 text-xs ${sameSpec ? 'bg-emerald-950/50 border border-emerald-700 hover:bg-emerald-900' : 'bg-ink-800 border border-line hover:bg-amber-900'}`}>
                    <span className="mono font-bold text-dim-100"><CnText cn={c.cn} /></span>
                    <span className="mono text-2xs text-sky-300 flex-1 text-center truncate">실 {inspectionSealOf(c) || '-'}</span>
                    <span className="mono text-2xs text-dim-300">
                      {c._comp && <span className="mr-1 px-1 rounded bg-rose-800 text-rose-200 font-bold">⚠ 완료기록</span>}
                      {!sameSpec && <span className="mr-1 px-1 rounded bg-amber-800 text-amber-200 font-bold">규격 다름</span>}
                      {c.bay ? `${parseInt(c.bay, 10)}-${c.row}-${c.tier}` : '자리 없음'}
                    </span>
                  </button>
                );
              })}
              {fixQuery.length >= 3 && fixMatches.length === 0 && (
                <div className="text-xxs text-dim-400 text-center py-1">남은 작업분에 그 번호가 없습니다</div>
              )}
              <KeyUnknownBox voyage={voyage} q={fixQuery} mode={mode} say={voiceOn} />{/* 5.64 */}
              <button onClick={() => { setSlotMode(false); setFixQuery(''); setFixPick(null); }}
                className="w-full text-2xs text-dim-400 py-1">계획대로 확인하는 방식으로 돌아가기</button>
            </div>
          )}
    </>),
    fix: (<>
          {/* 4.26: 여는 단추는 예외 줄 — 단독 [다른 컨] · 트윈 [앞만 다름]·[뒤만 다름]·[둘 다 다름]. 칸 안은 종전 그대로(트윈은 고른 쪽만 보인다). */}
          {(slotMode && !card.twin) || !fixOpen ? null : !card.twin ? (
            <div className="bg-ink-900 border border-amber-700 rounded-pill p-2 space-y-2">
              <div className="text-xxs text-amber-300 font-bold">실제 나온 컨테이너 번호 (끝 4자리 이상){mode === 'loading' && <span className="text-dim-400 font-normal"> · 이 자리({card.pos})로 배정되고 예측 컨은 자리를 비움</span>}</div>
              <input autoFocus value={fixQuery} onChange={e => setFixQuery(e.target.value)}
                placeholder="예: 1234 또는 SKLU1972626"
                inputMode="numeric" autoComplete="off"
                className="w-full bg-ink-800 border border-line rounded px-2 py-2 text-sm mono text-dim-100"/>
              {/* V7.99-8 (메모6): 4자리를 안 쳐도 이 단의 남은 리스트에서 바로 선택 — 끝4자리 오타 오양하 방지 */}
              {fixQuery.length < 3 && tierRemainConts.length > 0 && (
                <div className="space-y-1">
                  <div className="text-2xs text-dim-400">또는 이 {selectedTier === 'deck' ? '데크' : '홀드'} 남은 컨에서 선택 ({tierRemainConts.filter(c => c.cn !== card?.main?.cn).length}대)</div>
                  <div className="max-h-44 overflow-y-auto space-y-1">
                    {tierRemainConts.filter(c => c.cn !== card?.main?.cn && c.cn !== card?.twin?.cn).map(c => (
                      <button key={c.cn} onClick={() => handleFixPick(c)} disabled={busy}
                        className="w-full flex justify-between items-center bg-ink-800 hover:bg-amber-900 rounded px-2 py-1.5 text-xs">
                        <span className="mono font-bold text-dim-100"><CnText cn={c.cn} /></span>
                    <span className="mono text-2xs text-sky-300 flex-1 text-center truncate">실 {inspectionSealOf(c) || '-'}</span>
                        <span className="mono text-dim-300">{c.bay ? `${parseInt(c.bay, 10)}-${c.row}-${c.tier}` : '자리 없음'}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {fixMatches.length > 1 && (
                <div className="text-xxs text-rose-300 font-bold bg-rose-950/40 border border-rose-800 rounded px-2 py-1 text-center">
                  ⚠️ 끝자리 같은 컨 {fixMatches.length}대 — 위치(Bay-Row-Tier) 확인 후 선택
                </div>
              )}
              {fixMatches.map(c => (
                <button key={c.cn} onClick={() => handleFixPick(c)} disabled={busy}
                  className="w-full flex justify-between items-center bg-ink-800 hover:bg-amber-900 rounded px-2 py-1.5 text-xs">
                  <span className="mono font-bold text-dim-100"><CnText cn={c.cn} /></span>
                    <span className="mono text-2xs text-sky-300 flex-1 text-center truncate">실 {inspectionSealOf(c) || '-'}</span>
                  <span className={`mono font-bold ${fixMatches.length > 1 ? 'text-rose-300' : 'text-dim-300'}`}>
                    {c._comp && <span className="mr-1 px-1 rounded bg-rose-800 text-rose-200 font-bold">⚠ 완료기록</span>}
                    {!inWorkTier(c) && <span className="mr-1 px-1 rounded bg-amber-800 text-amber-200 font-bold">⚠ 다른 베이</span>}
                    {c.bay ? `${parseInt(c.bay, 10)}-${c.row}-${c.tier}` : '자리 없음'}
                  </span>
                </button>
              ))}
              {fixQuery.length >= 3 && fixMatches.length === 0 && <div className="text-xxs text-dim-400 text-center">남은 작업분에 일치하는 컨이 없습니다.</div>}
              <KeyUnknownBox voyage={voyage} q={fixQuery} mode={mode} say={voiceOn} />{/* 5.64 */}
              {!w2 && <button onClick={() => { setFixOpen(false); setFixQuery(''); setFixPick(null); }} className="w-full text-xxs text-dim-300 py-1">닫기</button>}{/* 5.73 새 화면은 판 머리의 «닫기» 하나 */}
            </div>
          ) : (
            <div className="bg-ink-900 border border-amber-700 rounded-pill p-2 space-y-2">
              <div className="text-xxs text-amber-300 font-bold" data-gw-fixhead={fixSide || 'both'}>
                {fixSide === 'front' ? '앞만 다름 — 앞 자리에 실제 온 컨을 고르세요 (뒤는 고른 뒤에 묻습니다)'
                  : fixSide === 'back' ? '뒤만 다름 — 뒤 자리에 실제 온 컨을 고르세요 (앞은 고른 뒤에 묻습니다)'
                  : '둘 다 다름 — 앞·뒤 자리에 실제 온 컨을 각각 고르세요 (한쪽만 고르면 다른 쪽을 묻습니다)'}
              </div>
              {/* 4.26: [앞만 다름]·[뒤만 다름] 이면 그쪽 칸만 보인다 — 고른 뒤의 물음·적용은 종전 handleTwinFixApply 그대로(✕ 로 닫으면 두 칸으로 편다). */}
              {[
                { k: 'front', label: `앞 (${card.pos})`, q: fixQuery, setQ: setFixQuery, pick: fixPickFront, setPick: setFixPickFront, matches: fixMatches },
                { k: 'back', label: `뒤 (${parseInt(card.twin.bay, 10)}-${card.twin.row}-${card.twin.tier})`, q: fixQuery2, setQ: setFixQuery2, pick: fixPickBack, setPick: setFixPickBack, matches: fixMatches2 },
              ].filter((s) => !fixSide || s.k === fixSide).map((s) => (
                <div key={s.label} className="border border-line rounded p-1.5 space-y-1">
                  <div className="text-2xs text-dim-300 font-bold">{s.label}</div>
                  {s.pick ? (
                    <div className="flex items-center justify-between bg-amber-950/50 border border-amber-700 rounded px-2 py-1.5">
                      <span className="mono text-sm font-bold text-amber-200"><CnText cn={s.pick.cn} /></span>
                      <span className="mono text-2xs text-sky-300">실 {inspectionSealOf(s.pick) || '-'}</span>
                      <button onClick={() => s.setPick(null)} className="text-xxs text-dim-300 px-1.5">✕ 취소</button>
                    </div>
                  ) : (
                    <>
                      <input value={s.q} onChange={e => s.setQ(e.target.value)}
                        placeholder="실제 온 컨 끝 4자리 이상"
                        inputMode="numeric" autoComplete="off"
                        className="w-full bg-ink-800 border border-line rounded px-2 py-1.5 text-sm mono text-dim-100"/>
                      <KeyUnknownBox voyage={voyage} q={s.q} mode={mode} say={voiceOn} />{/* 5.64 */}
                      {s.matches.map(c => (
                        <button key={c.cn} onClick={() => { s.setPick(c); s.setQ(''); }} disabled={busy}
                          className="w-full flex justify-between items-center bg-ink-800 hover:bg-amber-900 rounded px-2 py-1.5 text-xs">
                          <span className="mono font-bold text-dim-100"><CnText cn={c.cn} /></span>
                    <span className="mono text-2xs text-sky-300 flex-1 text-center truncate">실 {inspectionSealOf(c) || '-'}</span>
                          <span className="mono text-dim-300">
                            {c._comp && <span className="mr-1 px-1 rounded bg-rose-800 text-rose-200 font-bold">⚠ 완료기록</span>}
                            {!inWorkTier(c) && <span className="mr-1 px-1 rounded bg-amber-800 text-amber-200 font-bold">⚠ 다른 베이</span>}
                            {c.bay ? `${parseInt(c.bay, 10)}-${c.row}-${c.tier}` : '자리 없음'}
                          </span>
                        </button>
                      ))}
                    </>
                  )}
                </div>
              ))}
              {/* 5.25: «선택한 수정 적용» 단추는 없앴다 — 고르면 위 큰 단추가 «고른 컨으로 확인»이 된다(data-gw-pick="twin"). */}
              {!w2 && <button onClick={closeFix} className="w-full text-xxs text-dim-300 py-1">닫기</button>}{/* 5.73 새 화면은 판 머리의 «닫기» 하나 */}
            </div>
          )}
    </>),
    slotSwitch: (<>
          {/* 2.80: 껐다가 다시 켜는 길 — 없으면 검수사가 한 번 끄고 영영 못 돌아온다(2-0-D). 4.26: 예외 줄 아래 작은 줄로(수정 칸이 단추 바로 밑에 열리게). */}
          {mode === 'loading' && !slotMode && !card.twin && (
            <button onClick={() => { setSlotMode(true); closeFix(); }}
              className="w-full py-2 rounded-pill font-bold text-xxs bg-ink-800 hover:bg-sky-900 text-sky-300">
              📍 자리 확인 방식으로 — 이 자리에 실은 번호만 넣기
            </button>
          )}
    </>),
    consec: (<>
          {consecFix > 0 && (
            <div className="text-xxs text-amber-400 text-center flex items-center justify-center gap-1">
              <AlertTriangle className="w-3 h-3"/>연속 수정 {consecFix}회 — {AUTO_MANUAL_THRESHOLD}회면 순서를 묻습니다
            </div>
          )}
    </>),
    next: (<>
          {/* 다음 예정 미리보기 — 3.48: 베이뷰(compact)에서는 접는다(아래 칸 그림이 다음 자리를 보여 준다) */}
          {/* 4.26 — 줄 44px(크게 48) · 끝 4자리 굵게. 줄을 누르면 그 컨이 위 카드로 올라온다(bringFront — 확인은 카드의 큰 단추로, 줄 한 번에 완료되지 않게). */}
          {!compact && queue.length > 1 && (
            <div className="bg-ink-900 border border-line rounded-pill p-2" data-gw-next="1">
              <div className="text-xs text-dim-300 font-bold mb-1">다음 예정</div>
              {queue.slice(1, 5).map((q, i) => {
                const _np = mode === 'loading' && loadingSlotOf(q.main).kind === 'swapWarn' ? '자리 미정' : `${parseInt(q.main.bay, 10)}-${q.main.row}-${q.main.tier}`;   // 4.23-01 2차: 규격 다른 맞교환은 칸을 앱이 정하지 않는다(카드 머리와 같은 말)
                return (
                  <button key={q.main.cn} onClick={() => bringFront(q)} disabled={busy || dueOnCard}
                    data-gw-next-cn={q.main.cn} data-gw-next-twin={q.twin ? q.twin.cn : ''} data-gw-next-pos={_np}
                    className="gw-next w-full flex items-center gap-2 pl-1 pr-11 text-left border-b border-line last:border-0 hover:bg-ink-850 disabled:opacity-50">{/* 4.26 (2차 시뮬 하-C): 오른쪽 44px 는 화면 고정 TOP 단추 자리 — «먼저 ▲» 가 그 밑에 깔리지 않게 */}
                    <span className="text-xs text-dim-400 w-6 shrink-0">{groupDone + 2 + i}.</span>
                    <span className="mono text-sm text-dim-200 flex-1 min-w-0"><CnText cn={q.main.cn} where="line" />{q.twin ? <>{' '}<span className="block">+{q.twin.cn}</span></> : null}</span>
                    <span className="mono text-xs text-dim-300 shrink-0">{_np}{q.single ? ' 싱글' : ''}</span>
                    <span className="text-2xs font-bold text-violet-300 shrink-0">먼저 ▲</span>
                  </button>
                );
              })}
              <div className="text-3xs text-dim-500 mt-1">{dueOnCard ? '⏸ 보류했던 컨 물음(이제 됩니까?)이 떠 있는 동안은 줄이 잠깁니다 — [예, 지금 합니다] 를 누르거나 [⏸ 보류] 로 다시 빼면 누를 수 있습니다(1시간 넘은 콘 잠김은 [아직] 뒤에도 바로 다시 묻습니다).' : '이 컨이 먼저 오면 줄을 누르세요 — 위 카드로 올라옵니다(확인은 카드에서).'}</div>
            </div>
          )}
    </>),
  } : null;
  const unassignedEl = (<>
      {unassigned.length > 0 && (
        <div className="bg-amber-950/40 border border-amber-700 rounded-pill p-2">
          <button onClick={() => setShowUnassigned(v => !v)} className="w-full flex items-center justify-center gap-1.5 text-xs2 font-bold text-amber-300">
            <AlertTriangle className="w-3.5 h-3.5"/>자리 없음 {unassigned.length}대{unassignedTaken > 0 ? '·계획 자리 내줌' : ''} {showUnassigned ? '▲' : '▼'}
          </button>
          {showUnassigned && (
            <div className="mt-1.5 space-y-1">
              {unassigned.map(c => (
                <div key={c.cn} className="flex items-center gap-1.5">
                  <button onClick={() => onOpenContainer?.(c)}
                    className="flex-1 flex justify-between items-center bg-ink-900 rounded px-2 py-1.5 text-xs">
                    <span className="mono font-bold text-dim-100"><CnText cn={c.cn} /></span>
                    <span className="mono text-2xs text-sky-300 flex-1 text-center truncate">실 {inspectionSealOf(c) || '-'}</span>
                    <span className="text-2xs text-amber-400">조회</span>
                  </button>
                  {onPlaceUnassigned && (
                    <button onClick={() => onPlaceUnassigned(c)}
                      className="px-3 py-1.5 rounded bg-lime-800 hover:bg-lime-700 border border-lime-600 text-lime-100 text-xs font-black">🅿 배치</button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
  </>);
  const manualEl = (<>
      <button onClick={onSwitchManual}
        className="w-full py-2.5 rounded-pill font-bold text-sm bg-ink-800 hover:bg-ink-750 text-dim-200 flex items-center justify-center gap-2 border border-line">
        <Hand className="w-4 h-4"/>수동 모드로 전환
      </button>
  </>);
  const modalsEl = (<>
      {/* 1.53: 확인창은 앱 안에서 뜬다. 네이티브 confirm() 은 렌더러를 멈춰 앱을 굳혔다. */}
      <ConfirmModal {...confirmState} />
      {hatchCountEl}{/* 4.10: 해치 보고 직전 장수 확인 창 */}
      {/*  ★ 4.23-01 2차 — 규격·풀엠티·항구가 다른 맞교환 컨의 «실린 칸 지정». 큰 카드(BigResultCard)와 같은 위치 지정 창·같은 저장 함수다(새 경로 없음).
            앱이 짐작한 칸을 미리 고르지 않는다 — 그 칸이 있는 베이를 펴 둘 뿐이다(자리 칸을 비운 사본으로 연다). 배정 후 바로 선적확인은 켠 채로 연다. */}
      {posFor && (
        <PositionEditModal
          open={!!posFor}
          voyage={voyage}   /* 5.64: 키자리 */
          container={loadingSlotOf(posFor).kind === 'swapWarn' ? { ...posFor, bay: '', row: '', tier: '' } : posFor}   // 4.26(감사·2차 시뮬 상-1): 빈칸 사본은 «자리 미정»(4.23-01 2차) 때만 — 일반 카드 [다른 칸] 은 지금 자리 그대로(빈칸이면 같은 베이 이동도 «다른 베이» 강한 물음 · «자리 없음 →» 문구가 됐다)
          allContainers={allContainers}
          slotSource={allContainers}
          bayPairs={bayPairs}
          workBay={posFor.bay || null}
          logTo={{ voyageKey, mode }}
          defaultAlsoComplete
          defaultPartner={posTwin || null} autoTwin={!!posTwin}   /* ★ 4.27 위치 틀림 «둘 다» — 앞 칸을 고르면 뒤는 짝 칸으로(수동 트윈 앞 카드와 같은 3.75 길) */
          shipCode={voyage?.info?.vsl || String(voyageKey || '').split('_')[0]}   /* 4.26-02: «자료에 없는 자리» 물음이 베이매트릭스를 본다 */
          onClose={() => { singlePosRef.current = false; setPosFor(null); setPosTwin(null); setPosMateCn(null); }}
          onSave={async (b, r, t, opts) => fbReassignContainerPosition(voyageKey, mode, posFor.cn, b, r, t, inspector, { actualWork: true, ...(opts || {}) })}
          onSavePartner={async (cn, b2, r2, t2, opts) => fbReassignContainerPosition(voyageKey, mode, cn, b2, r2, t2, inspector, { actualWork: true, ...(opts || {}) })}
          onCompleteBoth={async (cns) => {
            if (!canRecordWorkNow() && !(await askRecordSwitch('완료'))) return;   /* 5.26: 검수사 관리자면 그 자리 호기 창 */
            if (cns.length > 1) await fbCompleteContainersAtomic(voyageKey, mode, cns, inspector, (getEquipNumber() || equip)); else for (const cn of cns) await fbCompleteContainer(voyageKey, mode, cn, inspector, 'normal', '', (getEquipNumber() || equip)); confirmedAtRef.current = Date.now();   // 4.86-02: 여러 대는 한 번의 묶음 쓰기로(둘 다 되거나 둘 다 안 되거나 · 호기 물음도 한 번) — 한 대씩 쓰면 둘째가 실패할 때 트윈 한 대만 완료된다
            noteWorked(posFor);
            //  5.11 — 싱글 패널에서 온 한 대는 짝이 아니라 그 베이를 이어 간다(handleConfirmOne single 과 같은 길 · 검수사 2026-11-18 «모든 모드에서 적용되어야 합니다»).
            const _sb = singlePosRef.current && cns.length === 1 ? parseInt(posFor && posFor.bay, 10) : NaN; singlePosRef.current = false;
            if (Number.isFinite(_sb)) { setResumeCns([]); setBayFirst(_sb); } else
            setResumeCns(cns.length === 1 && posMateCn ? [posMateCn] : []);
            setSingleMode(false); setConsecFix(0); setFixOpen(false); setFixQuery('');   // 4.27: 트윈 중 한 대만 고쳐 실었으면 남은 짝이 다음 카드
            setPosTwin(null); setPosMateCn(null);
          }}
        />
      )}
  </>);

  const resumeBand = resumeMissing ? (
    <div className="bg-red-950/40 border border-red-700/70 rounded-pill px-3 py-2 text-xs text-red-200 flex items-center justify-between gap-2" data-resume-missing="1">
      <span>⏸ 중단 보고 뒤 재개 보고가 없습니다</span>
      <button type="button" data-resume-report="1" className="shrink-0 px-3 py-2 rounded-pill bg-emerald-700 hover:bg-emerald-600 text-white font-bold"
        onClick={() => window.dispatchEvent(new CustomEvent('gm-open-resume', { detail: { voyageKey, mode: resumeMissing.mode === 'loading' || resumeMissing.mode === 'discharge' ? resumeMissing.mode : mode, equip: resumeMissing.equip || equip } }))}>재개 보고</button>
    </div>
  ) : null;

  //  5.73 — 새 작업 화면: 그림만 갈린다. 아래 값·함수는 모두 지금 화면이 쓰는 그것이다(설계 1-8). 훅은 모두 이 위에 있다.
  if (w2) return <Work2Body vm={{
    w2, w2Extra, mode, equip, inspector, voyage, voyageKey, allContainers, keyInfo,
    equipStep, berthSide, berthGuess, pickGroups, groups, selectedGroup, selectedTier, remaining, unassigned, listOnlyN, card, availCards,
    deckDonePromptD, holdDonePrompt, holdWorkedD, hatchCloseDone, isHatchDoneSaved, hatchAuto, loadNextD, loadHoldHere, coverInfo, groupLeft, heldSplit, groupDone, tierRemainConts, doneN, hatchBundle,
    confirmedAtRef, loadBayHere: () => loadingHereOf(true).bay ?? loadingHereOf(false).bay,
    busy: busy || hatchBusy || !!pendingHatch, singleMode, fixOpen, fixPick, fixPickFront, fixPickBack, pulledOn, pulledBay, ownPause, resumeMissing, sealDupWarn, twinWtWarn,
    bayFirstLab: bayFirst != null ? bfBandLab : '', streamPref, prefLabel: PREF_LABEL[streamPref], rowFrom, nCond: orderPrefs.length,
    groupCenterOf, holdDeckGateOf, markOf, xraySealMissing, warnOf, otherBayNote, isoPickOf,
    fn: {
      handleConfirm, handleConfirmWithHatch, handleConfirmOne, applySinglePick, handleTwinFixApply, openCardXray, openFix, closeFix, setHoldOpen, setSingleMode, swapTwinPos, unpull, releaseBayFirst,
      openThenHold, closeThenDeck, closeHoldD, goLoadHoldHere, setSelectedTier, pickGroup, pickBerth, pickEquip, otherSlot: pickedToOtherSlot, openContainer: (c) => onOpenContainer?.(c), openOrder: () => setOrderOpen(true),
    },
    modalsEl,
    //  판에 옮겨 그릴 것 — 지금 화면의 그 요소다(두 벌로 적지 않는다). 열고 닫는 state 도 지금 것.
    sheet: {
      orderOpen, holdOpen, posPick, slotMode, fixSide, editXCn, editSealCn,
      els: { fix: P?.fix || null, slot: P?.slotMode || null, hold: P?.holdPanel || null, order: orderOpen ? <>{forkEl}{orderSheet()}</> : null, pos: posPickEl, held: heldEl, unassigned: unassignedEl, voice: voiceRateEl,
        xray: editXCn ? xrayEditRow([card?.main, card?.twin].find((y) => y && y.cn === editXCn) || allContainers.find((y) => y.cn === editXCn && y._mode === mode) || { cn: editXCn }) : null,
        seal: editSealCn && card ? sealEditRow([card.main, card.twin].find((y) => y && y.cn === editSealCn) || { cn: editSealCn }) : null },
      fn: { setOrderOpen, setPosPick, setHoldOpen, setHoldNote, setSlotMode, setFixQuery, setFixPick, setEditXCn, setXVal, setXEVal, setEditSealCn, setSealVal, setShowUnassigned, setHoldList,
        openSealEdit, savePickIso, changeBerth, goBayPart: goBay, splitOf, groupLbl, pickBayFirst, bfList, setPosForMain: () => { closeFix(); setHoldOpen(false); if (card) setPosFor(card.main); }, openPosWrong },
    },
    esealEl: <EsealVoiceBar voyage={voyage} voyageKey={voyageKey} inspector={inspector} card={card} mode={mode} voiceOn={voiceOn} />,
  }} />;

  if (fs) return (
    <WorkFrame name="guide" onBack={() => { closeFix(); setHoldOpen(false); setSingleMode(false); setPosPick(false); setPosFor(null); setPosTwin(null); setPosMateCn(null); setSelectedTier(null); }}
      bar={<WorkBarInfo mode={mode} kind="auto" bayText={bayGroupText([...(groupBaysAll.get(selectedGroup) || [])], selectedGroup)} tier={selectedTier} remain={tierRemainConts.length} />}
      top={<>{resumeBand}{P.pulled}{P.cards}{P.sealDup}{P.wt}{P.holdDue}{P.eseal}</>}
      action={P.action}
      bottom={<>
        {forkEl}{P.ex}{posPickEl}{voiceRateEl}{/* 5.35: 소리·속도 단추를 변경 단추 줄 바로 아래로 — 끝까지 내리지 않아도 보인다(변경 단추가 아래 칸 맨 앞이라는 r43 기준은 그대로) */}{P.holdPanel}{P.xrayOut}{P.slotMode}{P.fix}{P.slotSwitch}{P.consec}
        {lookupEl}{/* 5.61 — ⑤ 작업 시작 탭 끝 4자리 조회 칸 */}
        {manualEl}{P.pred}{orderEl}{heldEl}{bayFirstEl}{P.next}{unassignedEl}{chipsEl}
        {settingsEl}
        {modalsEl}
      </>} />
  );

  return (
    <div className={bayMini ? 'space-y-1 gw-mini' : 'space-y-2'} data-gw-mini={bayMini ? '1' : undefined}>
      {settingsEl}
      {!bayMini && headEl}{/* 4.80-01: 베이모드는 베이를 고정했으니 베이 선택·진행 막대·순서 줄을 접는다(해제하면 그대로) */}
      {chipsEl}
      {bayMini ? miniOrderEl : orderEl}{/* 5.03 건9: 베이모드는 한 줄 칩 */}
      {heldEl}
      {ownPause ? (
        <div className="bg-red-950/40 border border-red-700/70 rounded-pill px-3 py-2 text-xs text-red-200" data-own-pause="1">⏸ 작업 중단 중{ownPause.reason ? ` — ${ownPause.reason}` : ''}. 해치커버 열기·닫기 물음은 재개한 뒤에 합니다.</div>
      ) : null}
      {resumeBand}
      {bayFirstEl}
      {forkEl}
      {lookupEl}{/* 5.61 — ⑤ 작업 시작 탭 끝 4자리 조회 칸(compact 베이뷰에서는 안 보인다) */}
      {/* 1.76-05: 종전 `deckDonePromptD && card` — 데크를 다 내린 **그 순간** 큐가 비어 card 가 null 이 되고
            아래 `!card` 분기(「이 베이 그룹 양하 완료!」)로 떨어져, 홀드가 남았는데도 오픈 배너에 도달할 수
            없었다. 실측 MAMP 631N — 34 데크를 09:16 에 끝내고 홀드는 11:10 에야 시작했다. */}
      {deckDonePromptD ? (
        <div className="bg-amber-950/50 border-2 border-amber-600 rounded-pill p-4 text-center space-y-3">
          <div className="font-bold text-amber-200">⚓ 이 베이 데크 양하 완료!</div>
          {coverInfo.list.length > 0 && coverInfo.doubt ? (
            /* 2.08-15: 배정목록 이적 확정 0 — 대수에서는 뺐지만 «커버 영역»은 알린다(검수사 지시). */
            <div className="text-xxs text-amber-100 bg-amber-950/50 border border-amber-700 rounded px-2 py-1.5 space-y-0.5">
              <div className="font-bold">🔍 커버 영역 확인 {coverInfo.list.length}대 — 배정목록 이적은 <b>확정 0모브</b>입니다</div>
              <div className="mono text-2xs text-amber-300">
                {[...new Set(coverInfo.list.map(c => `${parseInt(c.bay, 10)}-${c.row}-${c.tier}`))].slice(0, 8).join('  ')}
                {coverInfo.list.length > 8 ? ' …' : ''}
              </div>
              <div className="text-2xs text-amber-200/80">커버가 이 자리를 무는지 보십시오. 물면 치우고 <b>베이매트릭스에 그 베이 커버 경계</b>를 저장해 주십시오 — 다음 항차부터 앱이 맞춥니다.</div>
            </div>
          ) : coverInfo.list.length > 0 && coverInfo.approx ? (
            /* ★ 4.26-02 (모의 작업 MCAP 3호기 B34 — 시프팅 예측을 못 낸 배에서 «28대 — 치워야 열립니다» 라 했는데 실제 시프팅은 다른 베이 5대뿐이었다):
                 예측이 없으면 어느 장 위인지 모른다 — 단정하지 않고 «확인» 으로 말한다(붉은 경보 아님). 장마다 위 화물 수는 오픈 보고의 장수 확인 창이 보인다. */
            <div className="text-xxs text-amber-100 bg-amber-950/50 border border-amber-700 rounded px-2 py-1.5 space-y-0.5" data-cover-approx="1">
              <div className="font-bold">🔍 데크에 통과화물 {coverInfo.list.length}대 — 어느 장 위인지 앱이 모릅니다</div>
              <div className="mono text-2xs text-amber-300">
                {[...new Set(coverInfo.list.map(c => `${parseInt(c.bay, 10)}-${c.row}-${c.tier}`))].slice(0, 8).join('  ')}
                {coverInfo.list.length > 8 ? ' …' : ''}
              </div>
              <div className="text-2xs text-amber-200/80">여는 장 위에 있으면 치워야 열립니다(시프팅). 안 여는 장 위 화물은 그대로 둡니다.</div>
            </div>
          ) : coverInfo.list.length > 0 ? (
            <div className="text-xxs text-rose-200 bg-rose-950/50 border border-rose-800 rounded px-2 py-1.5 space-y-0.5">
              <div className="font-bold">⚠ 커버 위에 통과화물 {coverInfo.list.length}대 — 치워야 열립니다 (시프팅)</div>
              <div className="mono text-2xs text-rose-300">
                {[...new Set(coverInfo.list.map(c => `${parseInt(c.bay, 10)}-${c.row}-${c.tier}`))].slice(0, 8).join('  ')}
                {coverInfo.list.length > 8 ? ' …' : ''}
              </div>
            </div>
          ) : (
            <div className="text-xxs text-dim-300">홀드를 하려면 해치커버를 열어야 합니다. 다음 작업을 선택하세요.</div>
          )}
          <div className="flex gap-2">
            <button disabled={hatchBusy} onClick={openThenHold}
              className="flex-1 py-3 rounded-pill bg-amber-700 hover:bg-amber-600 text-white font-bold text-sm">🔓 해치커버 오픈 → 홀드 진행</button>
            <button onClick={() => setSelectedGroup(null)}
              className="flex-1 py-3 rounded-pill bg-ink-800 hover:bg-ink-750 border border-line-strong text-dim-100 font-bold text-sm">다른 데크로 이동</button>
          </div>
        </div>
      ) : holdDonePrompt && card ? (
        <div className="bg-sky-950/50 border-2 border-sky-600 rounded-pill p-4 text-center space-y-3">
          <div className="font-bold text-sky-200">⚓ 이 베이 홀드 선적 완료!</div>
          <div className="text-xxs text-dim-300">데크를 하려면 해치커버를 닫아야 합니다. 다음 작업을 선택하세요.</div>
          <div className="flex gap-2">
            <button disabled={hatchBusy} onClick={closeThenDeck}
              className="flex-1 py-3 rounded-pill bg-sky-700 hover:bg-sky-600 text-white font-bold text-sm">🔒 해치커버 클로즈 → 데크 계속</button>
            <button onClick={() => { setSelectedGroup(null); setDeckPromptDone(false); }}
              className="flex-1 py-3 rounded-pill bg-ink-800 hover:bg-ink-750 border border-line-strong text-dim-100 font-bold text-sm">다른 베이 홀드 이동</button>
          </div>
        </div>
      ) : !card ? (
        <div className={`${groupLeft.n === 0 ? 'bg-emerald-950/40 border-emerald-700' : 'bg-amber-950/30 border-amber-700'} border rounded-pill p-6 text-center`}>
          {groupLeft.n === 0 && <Check className="w-8 h-8 text-emerald-400 mx-auto mb-2"/>}{/* 4.25-02: 남은 컨이 있으면 완료처럼 보이지 않게(초록·✓ 없음) */}
          {groupLeft.n === 0 ? (
            <div className="font-bold text-emerald-300">이 베이 그룹 {mode === 'discharge' ? '양하' : '선적'} 완료!</div>
          ) : (
            <div data-group-left="1">
              <div className="font-bold text-amber-300">{selectedTier === 'deck' ? '데크' : selectedTier === 'hold' ? '홀드' : '이 단'}에서 지금 할 컨이 없습니다</div>
              <div className="text-xxs text-dim-300 mt-1">이 베이 그룹에 남은 {groupLeft.n}대{groupLeft.held ? ` · 보류 ${groupLeft.held}대` : ''}{groupLeft.under ? ` · 보류 아래 ${groupLeft.under}대` : ''}{groupLeft.under ? ' — 위의 보류 컨을 풀거나 먼저 내리면 풀립니다' : ''}{groupLeft.other ? ` · ${selectedTier ? '다른 단' : '큐 밖'} ${groupLeft.other}대` : ''}</div>
            </div>
          )}
          {!hatchAuto && mode === 'discharge' && holdWorkedD && !hatchCloseDone && !isHatchDoneSaved(selectedGroup, 'close') ? (   // 3.49: 따라가기면 자동 판정이 적는다 — 버튼까지 숨겨 이중 보고를 막는다(감사 지적)
            <div className="mt-3 space-y-2">
              <div className="text-xxs text-dim-300">홀드 작업이 끝났습니다. 해치커버를 닫을까요?</div>
              <div className="flex gap-2 justify-center">
                <button disabled={hatchBusy} onClick={closeHoldD}
                  className="flex-1 py-3 rounded-pill bg-sky-700 hover:bg-sky-600 text-white font-bold text-sm">🔒 해치커버 클로즈</button>
                <button onClick={() => setSelectedGroup(null)}
                  className="flex-1 py-3 rounded-pill bg-ink-800 hover:bg-ink-750 border border-line-strong text-dim-100 font-bold text-sm">다른 베이 홀드 이동</button>
              </div>
            </div>
          ) : loadNextD ? (   /* 5.60: 홀드 양하 끝 + 이 홀드에 실을 선적 — 닫기를 묻지 않고(닫기 물음은 shouldAskHatchClose ② 가 이미 막는다) 바로 선적을 묻는다 */
            <div className="mt-3 space-y-2" data-hold-load-next="1">
              <div className="text-xxs text-dim-300">홀드 양하가 끝났습니다. 이 홀드에 실을 선적 {loadHoldHere.n}대가 있어 해치커버를 닫지 않습니다.</div>
              <button type="button" onClick={goLoadHoldHere} data-load-hold-here="1"
                className="w-full py-3 rounded-pill bg-blue-700 hover:bg-blue-600 text-white font-bold text-sm">⚓ 이 홀드 바로 선적 ({loadHoldHere.n}대)</button>
              <button onClick={() => setSelectedGroup(null)}
                className="w-full py-3 rounded-pill bg-ink-800 hover:bg-ink-750 border border-line-strong text-dim-100 font-bold text-sm">다른 베이 홀드 이동</button>
            </div>
          ) : mode === 'loading' && holdDonePrompt ? (   // 5.59-01: 데크 화물 없는 베이의 홀드 선적 끝 — 카드가 비어도 닫기·이동을 묻는다(따라가기·중단·이미 닫음은 holdDonePrompt 가 거른다)
            <div className="mt-3 space-y-2" data-hold-close-l="1">
              <div className="text-xxs text-dim-300">홀드 선적이 끝났습니다. 해치커버를 닫을까요, 다른 베이로 옮길까요?</div>
              <div className="flex gap-2 justify-center">
                <button disabled={hatchBusy} onClick={closeThenDeck}
                  className="flex-1 py-3 rounded-pill bg-sky-700 hover:bg-sky-600 text-white font-bold text-sm">🔒 해치커버 클로즈</button>
                <button onClick={() => { setSelectedGroup(null); setDeckPromptDone(false); }}
                  className="flex-1 py-3 rounded-pill bg-ink-800 hover:bg-ink-750 border border-line-strong text-dim-100 font-bold text-sm">다른 베이로 이동</button>
              </div>
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              <button onClick={() => setSelectedGroup(null)} className="px-4 py-2 rounded bg-ink-800 hover:bg-ink-750 text-sm text-dim-100">다른 베이 선택</button>
            </div>
          )}
        </div>
      ) : (
        <>
          {!bayMini && P.pred}{P.pulled}{P.cards}{P.sealDup}{P.wt}{P.holdDue}{P.eseal}{P.action}{P.ex}{posPickEl}{P.slotBtn}{P.holdPanel}{P.xrayOut}{P.slotMode}{P.fix}{P.slotSwitch}{P.consec}{P.next}
        </>
      )}

      {unassignedEl}
      {!bayMini && manualEl}
      {modalsEl}
    </div>
  );
}
