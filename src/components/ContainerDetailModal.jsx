import React, { useState , useMemo, useRef, useEffect } from 'react';
import CnText from './CnText.jsx';
import { equipGateText, canWorkNow, workGateText, canRecordWorkNow, recordGateText } from '../workChoice.js';   // 3.51: 호기 없음 안내 + «조회만은 보기만» 게이트
import { askRecordSwitch } from '../modeSwitch.js';   // 5.26: 관리자로 막힌 자리에서 그 자리 작업자 바꾸기(검수사 본인)
import { X, Check, Edit3, Snowflake, AlertTriangle, AlertOctagon, MapPin, Volume2, RotateCcw, History, Lock, Camera } from 'lucide-react';
import { cancelFailNotice, doneCancelAskOf } from '../utils.js';   // 5.38-01 (02d)
import { isoToLabel, formatWt, getEquipNumber, isUnknownIso, isReeferContainer, reeferTempExempt, applySpecialMarks, isISO403, isISO403PhotoTaken, isBookingSlot, bayParityError, slotAdjacencyError, podZoneMismatch, buildMovePath, describeMovePath, loadingNoPosAsk, degText } from '../utils.js';   // TallyOne 1.53: 지나온 자리 — 배가 떠난 뒤에도 봐야 한다.
import { speakContainer, speakDone, speakDoneMany } from '../voice.js';
import { xraySealerOf, xraySealCheckOf } from '../utils.js';   // 2.39: 봉인자 판정 공용 한 벌 · 4.88: X-RAY 실 점검 한 벌
import { ptkDischargeUnitsOf, MFN_RELOAD_COUNTS, MFN_RELOAD_PENDING, mfnSwapSuspectsOf, mgnSwapText, mfnSwapText, mgnNowPosText, swapPlacesText, swapSuspectRowsOf } from '../utils.js';   // 4.58: MFN 상자·배지는 앱이 지금 계산한 U.mfn 으로
import { canCompleteContainer } from '../utils.js';   // 3.2-01: 통과분 문지기 한 벌
import { isoConflictOf, isoOtHeightConflict, pickConfirmLineOf } from '../utils.js';   // ★ 3.47: 규격 3자 대조 한 벌(작업카드·진단과 같은 답)
import { podConflictOf } from '../utils.js';   // ★ 3.53: POD 가 자료마다 다를 때 — 판정 한 벌
import { isoShown, hcOpenTopOf, isoShownOf } from '../utils.js';   // 4.21: 내부 풀·엠티 표식(453E)을 정본 규격 글자(45RE)로 보여 준다 · 4.52: 하이큐 오픈탑 표기
import { computeShiftingMapCached, shiftManualFromOf, shiftTargetOccupiedBy } from '../utils.js';   // 4.82: 수동 시프팅 표기 상자(지도 항목·지금 자리·목적지 점검)
import { fmtShiftPos } from '../utils.js';   // 4.53: 본선 잔류 확정 상자의 «양하 자리 → 선적 자리» 글자(시프팅 줄과 같은 글자)
import { loadingSlotOf } from '../utils.js';   // ★ 4.23-01 2차: 선적확인 한 번에 저장될 자리 한 벌(가이드 카드·큰 카드·리스트와 같은 자리·같은 낱말)
import { isChief } from '../staffList.js';
import { isOwnerName } from '../adminGuard.js';   // 3.53: POD 확정은 수석·검수사만 — 화면 게이트(진짜 문지기는 firebase 안)
import { completedByLabel, EXTRA_OF_LIST_LABEL, sealCheckOf, sealConflictOf, MFN_LABEL, MFN_RELOAD_LABEL, mfnChinaWarn, mfnDestKo, mfnIsChinaDest } from '../utils.js';
import { openMfnList } from '../mfnList.js';
import { useMinuteNow } from '../minuteClock.js';   // 5.43-01 02b: 분 시계 한 벌   // 4.58: MFN 배지·상자의 «MFN 목록 출력»
import { KeyBelowBox, useKeyInfo, keyLoadStop } from './KeySlotNotice.jsx';   // 5.64: 키자리 한 벌
import { KEY_DOUBT_TAG } from '../keySlots.js';
import { SealMarked } from './SealNo.jsx';
import SealKnownLine from './SealKnownLine.jsx';   // 4.49: 다른 자료 실 · 세관 잘림 한 줄   // 4.49: sealCheckOf — 실오류·큰 실 판정 한 벌   // 4.20: 추가분 표식 글 · ★ 3.16: 완료자 표기 한 벌 — 업체 글자를 화면에 내지 않는다
import { fbSetShiftManual, fbClearShiftManual } from '../firebase.js';   // 4.82: 수동 시프팅 표기 쓰기(문지기는 쓰기 함수 안)
import { fbCompleteContainer, fbCompleteContainersAtomic, fbCancelComplete, fbToggleXray, fbUpdateRecordSeal, fbSetXraySeal, fbUpdateRecordField, fbPickIso, fbClearPickIso, fbPickPod, fbClearPickPod, fbSetKeepOnboard, fbClearKeepOnboard, fbGetKeepOnboard, fbSetEmptySeal, fbReassignContainerPosition, fbSetActualPosition, fbClearActualPosition } from '../firebase.js';
import PhotoReportModal from './PhotoReportModal.jsx';
import ISO403PhotoModal from './ISO403PhotoModal.jsx';
import BbFrBox from './BbFrBox.jsx';   // 5.67: BB 화물 등록 · FR 사진 필요
import { bbLive } from '../bbCargo.js';
import ConfirmModal, { useConfirm } from './ConfirmModal.jsx';
import ChoiceModal, { useChoice } from './ChoiceModal.jsx';   // TallyOne 1.53: 취소는 뜻이 둘 — 갈래를 고르게 한다.
import PositionEditModal from './PositionEditModal.jsx';
import SlotLookupModal from './SlotLookupModal.jsx';   // 4.29: 선적 지정 컨 칸의 [수정] — 조회창으로 실제 온 컨을 골라 그 칸에 선적
import { getBayPairs } from '../twin.js';
import { NUM_INPUT_PROPS } from '../inputUtils.js';
import { formatDgLabel, lookupUN } from '../dgUnDict.js';

// ISO 코드 옵션 — M5.79 확장
//   끝자리 0 = Full(적재), 1 = Empty(공컨) 통상. EDI 양식에 따라 둘 다 입력 가능.
//   드롭다운에서 G0/G1 분리 → "잘못된 ISO 일괄 검토 리스트"가 G0↔G1 변경도 잡아낼 수 있게 함.
const ISO_OPTIONS = [
  // 20피트 GP (DC) — Full / Empty
  { iso: '22G0', label: '20DC (20피트 일반) · Full',  flags: {} },
  { iso: '22G1', label: '20DC (20피트 일반) · Empty', flags: {} },
  // 20피트 HC (드물지만 존재)
  { iso: '25H0', label: '20HC (20피트 하이큐브) · Full',  flags: {} },
  { iso: '25H1', label: '20HC (20피트 하이큐브) · Empty', flags: {} },
  // 40피트 GP — Full / Empty
  { iso: '42G0', label: '40DC (40피트 일반) · Full',  flags: {} },
  { iso: '42G1', label: '40DC (40피트 일반) · Empty', flags: {} },
  // 40피트 HC (45XX = 40HC in 평택항 표준) — Full / Empty
  { iso: '45G0', label: '40HC (40피트 하이큐브) · Full',  flags: {} },
  { iso: '45G1', label: '40HC (40피트 하이큐브) · Empty', flags: {} },
  // 45피트 (진짜 45피트)
  { iso: 'L5G1', label: '45HC (45피트 하이큐브)',     flags: {} },
  // 리퍼 — Full / Empty
  { iso: '22R0', label: '20RF (20피트 리퍼) · Full',  flags: { rf: true } },
  { iso: '22R1', label: '20RF (20피트 리퍼) · Empty', flags: { rf: true } },
  { iso: '42R0', label: '40RF (40피트 리퍼) · Full',  flags: { rf: true } },
  { iso: '42R1', label: '40RF (40피트 리퍼) · Empty', flags: { rf: true } },
  { iso: '45R0', label: '40HC 리퍼 · Full',           flags: { rf: true } },
  { iso: '45R1', label: '40HC 리퍼 · Empty',          flags: { rf: true } },
  // 플랫랙
  { iso: '22P1', label: '20FR (20피트 플랫랙)',       flags: { fr: true } },
  { iso: '42P1', label: '40FR (40피트 플랫랙)',       flags: { fr: true } },
  { iso: '42P3', label: '40FR (40피트 플랫랙·고정식)', flags: { fr: true } },
  { iso: '45P1', label: '45FR (45피트 플랫랙)',       flags: { fr: true } },
  // 오픈탑
  { iso: '22U1', label: '20OT (20피트 오픈탑)',       flags: { ot: true } },
  { iso: '25U1', label: '20HC 오픈탑 (20피트 하이큐 오픈탑 · 20HT)', flags: { ot: true } },   // 4.52
  { iso: '42U1', label: '40OT (40피트 오픈탑)',       flags: { ot: true } },
  { iso: '45U1', label: '40HC 오픈탑',                flags: { ot: true } },
  // 탱크
  { iso: '22T1', label: '20TK (20피트 탱크)',         flags: { tk: true } },
  { iso: '22T6', label: '20TK 위험물 탱크',            flags: { tk: true } },
  { iso: '42T1', label: '40TK (40피트 탱크)',         flags: { tk: true } },
  { iso: '45T1', label: '40HC 탱크',                  flags: { tk: true } },
];

export default function ContainerDetailModal({ variant = 'modal', c: c0, comp, isXray, xraySeal, xraySeals = null, mode, voyageKey, voyageInfo, inspector, onClose, sealMode, allContainers = [], workBay = null, workTier = null, onStartSwap = null, records = null, shiftCns = null, mfnList = null, mfnVoyage = null , undoOnly = false, undoReason = '', undoWith = '', onUndone = null }) {   // 3.2-01: records·shiftCns — 통과분 문지기 재료(리스트 등재·시프팅은 작업분)
  const c = useMemo(() => bbLive(c0, mfnVoyage && mfnVoyage[mode]), [c0, mfnVoyage, mode]);   // 5.67: 열어 둔 채 BB 등록·되돌리기·FR 사진을 해도 풀·엠티와 사진 표시가 바로 맞는다
  const [editingSeal, setEditingSeal] = useState(false);
  const keyInfo = useKeyInfo(mfnVoyage);   // 5.64: 키자리
  const [editingXSeal, setEditingXSeal] = useState(false);
  const [editingIso, setEditingIso] = useState(false);
  const [editingTmp, setEditingTmp] = useState(false);
  //  ★ 3.70-01 — 수화물 판정은 이 항차 표시로(utils.applySpecialMarks 한 벌). 홈 통합검색·수석 보드가 여는 컨에는 lugg 가 없어
  //    수화물 리퍼에 «자료에 설정온도 없음»·지정 단추가 보였다(감사 실측) — 받은 voyageInfo 의 forecast 로 여기서도 찍는다.
  const _luggC = useMemo(() => reeferTempExempt(((applySpecialMarks({ info: voyageInfo }, [c]) || [])[0]) || c) === 'lugg', [c, voyageInfo]);
  const [tmpVal, setTmpVal] = useState(c.tmp || '');
  //  4.58 — MFN: 양하 모드에서 수집기가 올린 mfnList 항목에 이 컨이 있으면 MFN 컨이다(목록에서 열어도·통합검색에서 열어도 같다). 목록 항목이 없고 표식(_mfn)만 있으면 표식으로.
  //  재감사 수리 — 머스크가 개정 리스트로 MFN 컨을 리스트에 넣으면 양하 유닛(U.mfn)에서 빠진다. 상자·배지도 «지금 앱이 계산한 U.mfn 에 든 컨만 MFN» 으로 본다(voyage 가 없거나 리스트 없는 항차 basis edi 일 때만 mfnList.items 그대로).
  const _mfnU = useMemo(() => { try { return mode === 'discharge' && mfnVoyage ? ptkDischargeUnitsOf(mfnVoyage) : null; } catch (e) { console.warn('[MFN] 양하 유닛 계산 실패 — 목록 항목 그대로 본다', e); return null; } }, [mfnVoyage, mode]);
  const _keyDoubt = !!(c && (c._keyDoubt || (_mfnU && _mfnU.keyDoubt && _mfnU.keyDoubt.has(c.cn))));   // 5.64: 규격·풀/공을 몰라 종전대로 센 컨
  const _mfnItems = _mfnU && _mfnU.basis !== 'edi' ? _mfnU.mfnItems : null;
  const _mfnRaw = mode === 'discharge' && c && c.cn && mfnList && mfnList.items ? (_mfnItems ? (_mfnU.mfn.has(c.cn) ? mfnList.items[c.cn] : null) : (mfnList.items[c.cn] && (MFN_RELOAD_COUNTS || !mfnList.items[c.cn].reload) ? mfnList.items[c.cn] : null)) : null;   // 4.59-01: 재적재는 MFN 이 아니다
  //  ★ 5.44-01 — 표식(_mfn)이 없는 행으로 열려도(베이 그림·검색이 입항 Baplie 원문의 타항 행을 넘김 — 라이브 확인 09:25 MCSN 647N «MFN 상자가 없습니다 … POD 는 CNTXG») 양하 유닛 한 벌의 MFN 이면 그 항목으로 상자를 연다.
  const _mfnUnitIt = mode === 'discharge' && c && c.cn && _mfnItems && _mfnU.mfn.has(c.cn) ? (_mfnItems.get(c.cn) || null) : null;
  const _mfnIt = _mfnRaw || (mode === 'discharge' && c && c._mfn && (!_mfnItems || _mfnU.mfn.has(c.cn)) ? { dest: c._mfnDest, reload: c._mfnReload, pol: c.pol, iso: c.iso, fe: c.fe } : null)
    || (_mfnUnitIt ? { dest: _mfnUnitIt.dest || c._mfnDest || '', reload: !!_mfnUnitIt.reload, pol: _mfnUnitIt.pol || c.pol, iso: _mfnUnitIt.iso || c.iso, fe: _mfnUnitIt.fe || c.fe } : null);
  const _mfnChina = !!(_mfnIt && mfnIsChinaDest(_mfnIt.dest));
  //  ★ 5.43-01 — 맞바꿈 의심(utils.mfnSwapSuspectsOf 한 벌 · 위 양하 유닛을 그대로 넘긴다) — 이 컨이 MGN 후보면 상자, MFN 이면 짝 한 줄 · 터미널 계획 자리.
  const _swMin = useMinuteNow();   // 02b: 분 시계 한 벌 — 15분 멈춤은 자료가 안 바뀌어도 다시 잰다
  const _swap = useMemo(() => { try { return _mfnU && mfnVoyage ? mfnSwapSuspectsOf(mfnVoyage, _mfnU, _swMin * 60000 + 59999) : null; } catch (e) { console.warn('[5.43-01 맞바꿈 의심] 컨 상세 판정 실패 — 표기 없이 엽니다', e); return null; } }, [_mfnU, mfnVoyage, _swMin]);
  const _mgnPair = _swap && c && c.cn ? _swap.byMgn.get(c.cn) || null : null;
  const _mfnPair = _swap && c && c.cn ? _swap.byMfn.get(c.cn) || null : null;
  const _mfnTermPos = _swap && c && c.cn && _swap.mfnPos.get(c.cn) ? _swap.mfnPos.get(c.cn).pos : '';
  //  ★ 5.44-01 02f-2 — 목록·검색(입항 원문 행)으로 연 MFN·MGN 컨도 베이 그림 칸으로 연 것과 같은 자리 — 그림이 쓰는 겹치기 한 벌(swapSuspectRowsOf)을 이 컨(+짝 행)에 그대로 돌린다.
  //    자리 칸·«지나온 자리»는 이 값(cPos)을 쓴다 — MFN 은 «내린 자리», 입항 원래 자리는 따로 적힌 줄(자리 딱지·이력 한 줄)에만. 그림에서 연 컨(_swapMark 있음)은 이미 겹친 행이라 그대로.
  const cPos = useMemo(() => {
    if (mode !== 'discharge' || !c || !c.cn || c._swapMark || !_swap) return c;
    const p = _mfnPair || _mgnPair;
    if (!p && !(_mfnU && _mfnU.mfn && _mfnU.mfn.has(c.cn))) return c;
    const other = p ? (p.mfn === c.cn ? p.mgn : p.mfn) : '';
    const oRow = other ? ((allContainers || []).find((x) => x && x.cn === other) || { cn: other }) : null;
    try { const out = swapSuspectRowsOf(oRow ? [c, oRow] : [c], _swap); return (out || []).find((x) => x && x.cn === c.cn) || c; }
    catch (e) { console.warn('[5.44-01 맞바꿈 자리] 상세 자리 겹치기 실패 — 받은 행의 자리로 엽니다', e); return c; }
  }, [c, mode, _swap, _mfnPair, _mgnPair, _mfnU, allContainers]);
  const [editingEseal, setEditingEseal] = useState(false);
  // M4.9b-fix: 실오류 / 리씰 별도 입력 모드
  const [editingEsealWrong, setEditingEsealWrong] = useState(false);
  const [editingReseal, setEditingReseal] = useState(false);
  const [esealWrongVal, setEsealWrongVal] = useState('');
  const [esealVal, setEsealVal] = useState(c.eseal || '');
  const [resealVal, setResealVal] = useState(c.reseal || '');
  // V9.57(I10): 미사용 esealType state 제거 (참조 0, 전수 grep 확인)
  const [photoMode, setPhotoMode] = useState(null);  // M3.5.6: 'seal_error' | 'damage'
  const [iso403PhotoOpen, setIso403PhotoOpen] = useState(false);  // M4.9: ISO403 사진 모달
  const [showHistory, setShowHistory] = useState(false);
  const [showDesc, setShowDesc] = useState(false);  // M8.07: 품명(내용물) 펼침 — 평소 숨김, 이상 보고 시 참조
  const [sealVal, setSealVal] = useState(c.sl || '');
  const [xSealVal, setXSealVal] = useState(xraySeal?.seal || '');
  const [xEsealVal, setXEsealVal] = useState(xraySeal?.eseal || '');
  //  2.39: 「봉인자 등록」 — 번호만 미리 넣는 것과 실제로 봉인을 단 것을 가른다.
  //  검수사 확정 *«번호는 입력했더라도 현장에서 봉인을 다 못할수도 있기 때문»*
  //  3.9 감사: 초기값은 **계산된 봉인자**(사람 등록 · 조 등록 근무자)다. 저장된 sealer 만 보면 조 근무자가 보이는 컨의 체크가 꺼져 있어,
  //    전자봉인만 고쳐 저장해도 register:false 가 나가 «어제 조를 오늘 등록하면 채워진다»가 그 컨에서 영영 깨진다(감사 실측).
  const xRegisterInit = !!xraySealerOf(xraySeal, comp, voyageInfo);
  const [xRegister, setXRegister] = useState(xRegisterInit);   // 2.39: 「봉인자 등록」
  const xRegTouched = useRef(false);   // 3.9 재감사: 사람이 체크를 눌렀을 때만 봉인자를 건드린다(패널 변형은 재마운트가 없어 앞 컨 값이 남는다 — 편집 열 때 되돌린다)
  // V7.94-09: 남은 자리 선택창용 — 트윈 짝꿍 후보·짝꿍 베이 매핑
  // V8.70: 출발지 기준 트윈 짝꿍 자동 계산 제거 — PositionEditModal이 도착지 기준 "트윈 지정"으로 처리.
  const posEditBayPairs = useMemo(() => {
    try { return getBayPairs(allContainers.filter(x => (x._mode || mode) === (c?._mode || mode))); } catch { return null; }
  }, [allContainers, c, mode]);

  // V9.57(I10): 클릭 경로에 따라 병합 컨(c)에 iso_orig·tmp_orig가 안 붙어 "원본→수정됨" 표기가
  //   영구 거짓 분기였다. 호출부(VoyagePage/App)가 records 전체 병합으로 만든 allContainers에서
  //   같은 컨을 찾아 _orig를 폴백 조회해 표시를 복원한다. (records에 ''로 저장된 _orig는
  //   호출부 병합 필터가 빈 값을 걸러 못 받는다 — 그 경우만 미표시, 무해)
  const recOrig = useMemo(() => (allContainers || []).find(x => x && x.cn === c.cn) || {}, [allContainers, c.cn]);
  const isoOrigShow = c.iso_orig !== undefined ? c.iso_orig : recOrig.iso_orig;
  const tmpOrigShow = c.tmp_orig !== undefined ? c.tmp_orig : recOrig.tmp_orig;

  // M3.87: 위치 수정 모달 (선적 모드 전용)
  const [showPosEdit, setShowPosEdit] = useState(false);

  // M4.9d-fix: 선적 실체 위치 입력 state
  const [editingActualPos, setEditingActualPos] = useState(false);
  const [slotLookupOpen, setSlotLookupOpen] = useState(false);   // 4.29
  const [actualBay, setActualBay] = useState('');
  const [actualRow, setActualRow] = useState('');
  const [actualTier, setActualTier] = useState('');

  // M4.9d-fix: 실체 위치 저장
  const handleSaveActualPosition = async () => {
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    const b = String(actualBay || '').trim().toUpperCase();
    const r = String(actualRow || '').trim().toUpperCase();
    const t = String(actualTier || '').trim().toUpperCase();
    if (!b || !r || !t) { alert('베이/열/단 모두 입력하세요'); return; }
    // V9.27: 물리 불가 좌표 원천 차단 — 40/45ft를 홀수 베이에 (어제 강제 입력 사고의 근원, 경고 아닌 차단)
    const _pe = bayParityError(c, b);
    if (_pe) { alert('⛔ ' + _pe); return; }
    // V9.28-04: 인접 슬롯 검사 (40ft ↔ 양옆 홀수 슬롯)
    const _ae = slotAdjacencyError(c, b, r, t, allContainers);
    if (_ae) { alert('⛔ ' + _ae); return; }
    // V9.28-05: POD 구역 경고 (경고 후 허용)
    const _pz = podZoneMismatch(c, b, t, allContainers);
    if (_pz) { alert(`⛔ 이 구역은 ${_pz.zone} 화물 자리입니다 (주변 ${_pz.count}대). ${c.cn}의 포트는 ${_pz.pod}.\n계획에 없는 포트 섞임은 실을 수 없습니다 — 현장에서 막고 제 구역 빈자리로 보내세요.\n불가피한 변경은 수석검수사가 베이상세편집 또는 EDI 수정으로 처리합니다.`); return; }
    // V9.24: 점유 확인 — 두 컨이 같은 자리가 되는 걸 저장 전에 알린다 (STSE 2658W 중복 사고).
    //   차단하지 않는다(사용자 원칙: 블럭하면 수정 자체가 안 된다) — 경고 후 확인되면 저장.
    const _p2 = (x) => String(x ?? '').replace(/\D/g, '').padStart(2, '0').slice(-2);
    const _tk = `${_p2(b)}-${_p2(r)}-${_p2(t)}`;
    const _occ = (allContainers || []).find((o) => {
      if (!o || !o.cn || o.cn === c.cn) return false;
      if (String(o.bay_actual || '').startsWith('__')) return false;   // 임시창고 제외
      const hasA = o.bay_actual !== undefined && o.bay_actual !== '' && o.bay_actual !== null;
      const ob = hasA ? o.bay_actual : o.bay, orr = hasA ? o.row_actual : o.row, ot = hasA ? o.tier_actual : o.tier;
      if (!ob || !ot) return false;
      return `${_p2(ob)}-${_p2(orr)}-${_p2(ot)}` === _tk;
    });
    if (mode === 'loading' && keyLoadStop(keyInfo, { bay: b, row: r, tier: t })) return;   // 5.64: 막힌 키자리에는 적지 않는다
    const _doSave = async () => {
      await fbSetActualPosition(voyageKey, mode, c.cn, b, r, t, inspector);
      setEditingActualPos(false);
      setActualBay(''); setActualRow(''); setActualTier('');
    };
    if (_occ) {
      const kind = (_occ.bay_actual !== undefined && _occ.bay_actual !== '' && _occ.bay_actual !== null) ? '수정 위치' : '계획 위치';
      askConfirm({
        title: '⚠ 자리 중복',
        message: `그 자리(BAY ${_p2(b)} / ${_p2(r)}열 / ${_p2(t)}단)에는 이미 ${_occ.cn}이(가) 있습니다 (${kind}).\n두 컨테이너가 같은 자리에 있을 수는 없습니다.\n상대 컨을 먼저 옮겼다면 계속 저장하세요.`,
        confirmLabel: '그래도 저장', danger: true,
        onConfirm: _doSave,
      });
      return;
    }
    await _doSave();
  };

  // M3.74: confirm() → ConfirmModal
  const [confirmState, askConfirm] = useConfirm();
  // TallyOne 1.53: 결과 알림도 앱 안에서 — 브라우저 alert/confirm 은 뜨는 순간 화면이 멈춘다(실측 2026-08-11).
  const notify = (title, message) => askConfirm({ title, message, confirmLabel: '확인', cancelLabel: '닫기', onConfirm: () => {} });
  // 1.53: 되돌릴 수 없는 삭제는 앱 안 모달로 묻고 기다린다.
  const ask = (title, message) => new Promise(r => askConfirm({ title, message, confirmLabel: '삭제', danger: true, onConfirm: () => r(true), onCancel: () => r(false) }));
  const [choiceState, askChoice] = useChoice();

  // M4.9d-fix: 실체 위치 삭제 (수정 취소 - 계획대로 돌아감)
  //   1.53: 네이티브 confirm() 제거 — 브라우저가 페이지 밖에 그리는 창이라 뜨는 순간 앱이 통째로 멈춘다.
  //   실측 2026-08-12 — 검수사가 이 버튼을 세 번 눌렀고 그때마다 PC 확인창이 떠 자동 조작이 막혔다.
  const handleClearActualPosition = () => {
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    askConfirm({
      title: '수정 위치 기록 삭제',
      message: '수정 위치 기록을 삭제하시겠습니까?\n계획 위치대로 처리됩니다.',
      confirmLabel: '삭제', danger: true,
      //  3.60-08: 지우기가 멈추면(기록 못 읽음) 말한다 — 종전엔 catch 가 없어 조용히 실패했다. 조회만 막힘은 띠가 따로 알린다.
      onConfirm: async () => {
        try { await fbClearActualPosition(voyageKey, mode, c.cn); }
        catch (e) { if (!e?.viewOnly) alert('수정 위치 삭제 실패 — ' + (e?.message || e)); }
      },
    });
  };


  const isDone = !!comp;
  const isReefer = isReeferContainer(c);
  const isDG = c.dg;
  // M4.9: ISO403 (사진 촬영 의무 대상)
  const needsISO403Photo = isISO403(c);
  const iso403PhotoTaken = isISO403PhotoTaken(c);

  //  4.49: 실번호 판정 한 벌(utils.sealCheckOf) — 실오류는 고친 기록이 있고 알려진 실 어느 것과도 다를 때(하나만 맞으면 맞음) · 신고 끝자리 잘림.
  //    종전엔 고친 기록 없이 sl ≠ sl_orig 로 빨간 머리 «세관 신고 대상» 을 띄웠다(충돌 창 기본값 EDI·리스트 병합이 만든 거짓 실오류). slOrig = 신고 실.
  const _sealK = sealCheckOf(c);
  const slOrig = _sealK.from;
  const sealError = _sealK.error;
  const xSeal = xraySeal?.seal || '';
  //  ★ 4.88 — X-RAY 실은 한 벌(utils.xraySealCheckOf)만 본다 — 같은 항차 X-RAY 실 전부(xraySeals)에서 중복·앞 세 자리(다수와 다름)·자릿수(6자리 아님).
  //    종전엔 처음 적은 값(seal_orig)과 글자 그대로 달라도 «실오류(세관 신고 대상)» 였다. 항차 실 목록을 못 받은 창구는 이 컨 하나로(자릿수만 잡힌다).
  const xSealCk = useMemo(() => {
    if (!xSeal) return null;
    const all = xraySeals && typeof xraySeals === 'object' ? { ...xraySeals, [c.cn]: xraySeal } : { [c.cn]: xraySeal };
    return xraySealCheckOf(all).byCn[c.cn] || null;
  }, [xraySeals, xraySeal, xSeal, c.cn]);
  const xSealError = !!(xSealCk && xSealCk.text);
  const slHistory = c.sl_history || [];
  const xHistory = xraySeal?.history || [];

  const handleComplete = async () => {
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    if (isDone) {
      // TallyOne 1.53: **취소에는 뜻이 둘인데 종전엔 하나만 물었다.**
      //   검수사 확정 2026-08-12 — *"트윈으로 두 대를 들었으면, 앞 컨 기록이 틀렸다고
      //   뒤 컨이 배에서 내려오지는 않는다. 실물은 실려 있다."*
      //   그런데 여기서는 무조건 미완료로 되돌려, **배에 실려 있는 컨이 마감에서 안 실린 것으로 세어졌다.**
      //   그리고 반환값을 통째로 버려 원자리 점유(origOccupied)·실패(ok:false)를 아무도 몰랐다.
      const verb = mode === 'discharge' ? '양하확인' : '선적확인';
      const pick = undoReason || await askChoice(doneCancelAskOf(mode, undoWith ? `${c.cn} · ${undoWith}` : c.cn));   // 5.70-02: 물음 글 한 벌(utils) — 양하·선적 글이 다르다 · 5.73 undoReason: 앞 대의 답을 뒤 대에 그대로
      if (!pick) return;
      if (!canWorkNow()) { alert(workGateText('완료 취소')); return; }   // 3.51: 조회만은 보기만 — 조용히 사라지지 않게 먼저 말한다
      const r = await fbCancelComplete(voyageKey, mode, c.cn, { reason: pick });
      onUndone?.({ cn: c.cn, pick, ok: !(!r || r.ok === false) });
      if (!r || r.ok === false) {
        { const _m = cancelFailNotice(c.cn, r); notify(_m.title, _m.body); }   // 5.38-01 (02d): 기록이 없어 못 한 취소는 사실대로(신호 탓 아님) — utils 한 벌
      } else if (r.keptCompleted) {
        notify('자리만 비웠습니다', `${c.cn}\n${verb}은 그대로 둡니다(실물은 배에 있음).\n실제 자리를 지정해 주세요.`);
      } else if (r.origOccupied) {
        notify('자리를 비웠습니다', `원래 자리에 ${r.origOccupied}가 있어 자리를 비웠습니다.\n자리를 지정해 주세요.`);
      }
    } else {
      // V8.09-06: XRAY 대상은 XRAY 실번호(seal) 입력 전까지 양하확인 차단.
      if (mode === 'discharge' && isXray && !String(xSeal || '').trim()) {
        alert(`XRAY 실번호를 먼저 입력하세요.\n${c.cn}은 XRAY 대상으로 실번호 입력 전까지 양하확인할 수 없습니다.`);
        return;
      }
      //  ★ 3.2-01 (NSDC 2608N 실측 — 부산행 SEGU2520320 이 양하 완료로 기록됨): 통과분은 완료할 수 없다.
      //    _ptk 는 SearchPanel 병합이 붙인 판정(양하=POD 평택·선적=POL 평택). 그 판정이 «아님»으로 온 것만 막는다
      //    (판정 없이 온 컨·시프팅·초과는 종전 그대로). 실제로 내렸으면 [초과 컨 등록]이 그 자리다.
      if (!canCompleteContainer(c, mode, records, shiftCns)) {
        const port = mode === 'loading' ? `POL ${c.pol || '?'}` : `POD ${c.pod || '?'}`;
        const w = mode === 'loading' ? '선적' : '양하';
        alert(`평택 ${w} 대상이 아닙니다 (${port}) — 통과화물은 ${w}확인할 수 없습니다.\n실제로 ${mode === 'loading' ? '실었' : '내렸'}으면 [초과 컨 등록]으로 남겨 주세요.`);
        return;
      }
      // TallyOne 1.55: 마지막 인자는 **갱(호기)** — 인건비 근거다(검수사 확정 2026-08-12).
      //   갱은 prop 이 아니라 localStorage 한 벌(`getEquipNumber`)에서 읽는다(헤더와 같은 값).
      // 1.56: 갱 없이 완료 금지 — 조용한 미기록이 인건비 사고의 뿌리다.
      if (!canRecordWorkNow() && !(await askRecordSwitch('완료'))) return;   /* 5.26: 검수사 관리자면 그 자리 호기 창 */   // 3.51: 조회만은 보기만
      if (!getEquipNumber()) { alert(equipGateText()); return; }
      { const _np = loadingNoPosAsk(c, mode); if (_np && !window.confirm(_np)) return; }   // 3.58-05: 자리 없는 선적 완료
      await fbCompleteContainer(voyageKey, mode, c.cn, inspector, 'normal', '', getEquipNumber());
      speakDone(c);
    }
  };

  // V7.90-06: 실번호 스왑(서로 바뀜) 감지 — 입력한 실번호가 다른 컨테이너의
  //   리스트 실번호와 같으면 즉시 경고. 한쪽만 수정하면 중복이 되는 패턴 (사용자 요청).
  //   저장 자체는 막지 않음(실물이 진실) — 상대 컨테이너 확인을 유도.
  const checkSealSwap = (val) => {
    const n = String(val || '').toUpperCase().replace(/[\s\-]/g, '');
    if (!n) return true;
    const owner = (allContainers || []).find(x => x.cn !== c.cn &&
      [x.sl, x.eseal, x.reseal].some(s => s && String(s).toUpperCase().replace(/[\s\-]/g, '') === n));
    if (!owner) return true;
    // 1.53: 네이티브 confirm() 제거 — 앱 안 모달로 묻고 기다린다.
    return new Promise(resolve => askConfirm({
      title: '실번호가 겹칩니다',
      message: `⚠ 이 실번호는 ${owner.cn} 의 리스트 실번호와 같습니다.\n\n`
        + `두 컨테이너의 실번호가 서로 바뀌어 있을 가능성이 큽니다 — `
        + `${owner.cn} 도 실물 실번호를 확인하세요.\n\n그대로 기록하시겠습니까?`,
      confirmLabel: '그대로 기록', danger: true,
      onConfirm: () => resolve(true), onCancel: () => resolve(false),
    }));
  };

  const handleSaveSeal = async () => {
    if (!(await checkSealSwap(sealVal))) return;
    await fbUpdateRecordSeal(voyageKey, mode, c.cn, sealVal.trim(), inspector);
    setEditingSeal(false);
  };

  const handleSaveXSeal = async () => {
    await fbSetXraySeal(voyageKey, c.cn, xSealVal.trim(), xEsealVal.trim(), inspector,
                        xRegTouched.current && xRegister !== xRegisterInit ? { register: xRegister } : undefined);   // 2.39 · 3.9: 사람이 체크를 눌러 바꿨을 때만 봉인자를 건드린다
    setEditingXSeal(false);
  };

  // M3.5.4-fix3: 리퍼 온도 직접 수정
  const handleSaveTmp = async () => {
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    const newTmp = String(tmpVal).trim();
    // 유효성: 빈값(미입력) 또는 숫자(소수점 포함, 부호 가능)
    if (newTmp !== '' && !/^[+-]?\d+(\.\d+)?$/.test(newTmp)) {
      alert('온도는 숫자만 입력하세요 (예: -18, 4.5, 0)\n빈칸은 미입력 처리됩니다');
      return;
    }
    // 정규화: "-018" → "-18"
    let norm = newTmp;
    if (norm) {
      const m = norm.match(/^([+-]?)0*(\d+(?:\.\d+)?)$/);
      if (m) norm = (m[1] || '') + m[2];
    }
    await fbUpdateRecordField(voyageKey, mode, c.cn, 'tmp', norm, inspector);
    // 미입력 플래그도 갱신
    await fbUpdateRecordField(voyageKey, mode, c.cn, 'tmp_missing', norm === '', inspector);
    // 리퍼로 인식되도록 rf=true 명시 (실 있는 리퍼 케이스)
    if (norm !== '' || c.rf) {
      await fbUpdateRecordField(voyageKey, mode, c.cn, 'rf', true, inspector);
    }
    setEditingTmp(false);
  };

  // M3.5.5/M4.9b: 엠티 실 저장 (단순화)
  //   verify 모드(TNJP/RZOR): 단순 덮어쓰기. 수정 이력은 fbSetEmptySeal에서 자동 저장.
  //                           수정 발생 시 별도 "엠티 수정 리포트"로 출력.
  //   attach 모드(ATRP): 단순 덮어쓰기.
  //   M4.9b 변경: 리씰/틀린실 라디오 강제 선택 제거 (사용자 요청 — 경고 메시지 불필요)
  const handleSaveEseal = async () => {
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    const newVal = String(esealVal || '').trim().toUpperCase();
    if (!newVal && sealMode === 'attach') {
      alert('엠티실번호를 입력하세요');
      return;
    }
    // 단순 덮어쓰기 (verify/attach 동일). 이력은 firebase에서 자동 저장.
    await fbSetEmptySeal(voyageKey, mode, c.cn, { eseal: newVal }, inspector, sealMode);
    setEditingEseal(false);
  };

  // M4.9b-fix: 실오류 보고 — 발견된 잘못된 번호를 c.eseal_wrong에 별도 기록
  //   기존 c.eseal은 유지 (계획상 번호), eseal_wrong에 현장 발견 번호
  const handleSaveEsealWrong = async () => {
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    const newVal = String(esealWrongVal || '').trim().toUpperCase();
    if (!newVal) { alert('실제 발견된 실번호를 입력하세요'); return; }
    if (!(await checkSealSwap(newVal))) return;  // V7.90-06: 스왑 의심 경고
    //  3.60-03 (진단 M14): 바꾸는 칸만 넘긴다 — 열 때의 스냅샷 `c` 로 세 칸을 다 넘기면 다른 기기가 그 사이 적은 값이 옛값으로 덮인다
    await fbSetEmptySeal(voyageKey, mode, c.cn, { eseal_wrong: newVal }, inspector, sealMode);
    setEditingEsealWrong(false);
    setEsealWrongVal('');
  };

  // M4.9b-fix: 리씰 등록 — 실이 없거나 손상되어 새로 부착한 번호를 c.reseal에 기록
  //   기존 c.eseal은 유지, reseal에 새로 부착한 번호
  const handleSaveReseal = async () => {
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    const newVal = String(resealVal || '').trim().toUpperCase();
    if (!newVal) { alert('새로 부착한 실번호를 입력하세요'); return; }
    if (!(await checkSealSwap(newVal))) return;  // V7.90-06: 다른 컨과 중복 경고
    await fbSetEmptySeal(voyageKey, mode, c.cn, { reseal: newVal }, inspector, sealMode);   // 3.60-03: 바꾸는 칸만
    setEditingReseal(false);
    setResealVal('');
  };

  // M4.9b-fix: 실오류/리씰 삭제 (잘못 등록한 경우)
  const handleClearEsealWrong = async () => {
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    // 1.53: 네이티브 confirm() 제거.
    if (!(await ask('실오류 기록 삭제', '실오류 기록을 삭제하시겠습니까?'))) return;
    await fbSetEmptySeal(voyageKey, mode, c.cn, { eseal_wrong: '' }, inspector, sealMode);   // 3.60-03: 바꾸는 칸만
  };
  const handleClearReseal = async () => {
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    if (!(await ask('리씰 기록 삭제', '리씰 기록을 삭제하시겠습니까?'))) return;
    await fbSetEmptySeal(voyageKey, mode, c.cn, { reseal: '' }, inspector, sealMode);   // 3.60-03: 바꾸는 칸만
  };

  // V8.09-06 (사용자 보고 2026-06-18): 엠티실 테스트 입력 후 완전 삭제 경로.
  //   기존엔 eseal에 삭제 버튼이 없고 저장 핸들러가 빈값을 막아(특히 attach/ATRP),
  //   테스트로 1자라도 넣으면 지울 수 없었다. 빈값 저장을 허용해 기록을 완전히 비운다.
  //   eseal_wrong/reseal은 보존(별도 삭제 버튼 사용). 이력(eseal_history)은 fbSetEmptySeal이 자동 누적.
  const handleClearEseal = async () => {
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    if (!(await ask('엠티 실번호 기록 삭제', '엠티 실번호 기록을 완전히 삭제하시겠습니까?\n(테스트 입력 등 잘못 기록한 경우)'))) return;
    await fbSetEmptySeal(voyageKey, mode, c.cn, { eseal: '' }, inspector, sealMode);   // 3.60-03: 바꾸는 칸만
    setEditingEseal(false);
    setEsealVal('');
  };

  //  ★ 3.47 — 규격 3자 확정. 저장은 firebase 한 벌(fbPickIso) — 자동가이드 카드와 같은 길.
  const [isoBusy, setIsoBusy] = useState(false);
  const pickIso = async (src) => {
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    if (!src || isoBusy) return;
    setIsoBusy(true);
    try { await fbPickIso(voyageKey, mode, c.cn, src.k, src.iso, src.label, inspector); }   // 원문이 아니라 **정규화한 ISO**
    catch (e) { alert(`규격 확정을 저장하지 못했습니다. 다시 눌러 주세요.\n(${(e && e.message) || e})`); }   // §4-3
    finally { setIsoBusy(false); }
  };
  const clearPickIso = async () => {
    if (isoBusy) return;
    setIsoBusy(true);
    try { await fbClearPickIso(voyageKey, mode, c.cn); }
    catch (e) { alert(`확정을 풀지 못했습니다.\n(${(e && e.message) || e})`); }
    finally { setIsoBusy(false); }
  };

  //  ★ 3.53 — **POD 확정.** 검수사 2026-09-16 «이건을 앱에서 수정할수 있게 해주세요. 다만 일반 검수사가
  //    아니고 저랑 수석만 가능하게» · «갯수가 변경되어야만 계획과 맞습니다».
  //    ⚠ 화면 게이트는 **보조**다 — 진짜 문지기는 `firebase.js` 의 `assertChief` 다(3.51 교훈).
  const podCan = isChief(inspector) || isOwnerName(inspector);
  const [podBusy, setPodBusy] = useState(false);
  //  ★ 4.48 — 선사 지시 «본선 잔류»(평택에서 안 내림). 검수사 2026-10-24 MAMP 641N 메일 «Pls keep below cntrs onboard for CNDAI discharge» ·
  //    «POD변경 내용이 어딘가에 적혀 있어야 합니다» · «컨 상세» · «이렇게 만든다». 쓰기 문지기는 firebase.fbSetKeepOnboard(수석·검수사만) — 화면 게이트는 보조.
  //    어느 화면에서 열어도 같은 값이 보이게 열 때 한 번 읽는다(행 표식 _keep 은 먼저 보이는 값).
  const [keepLocal, setKeepLocal] = useState(undefined);   // undefined = 아직 안 읽음(행 표식 c._keep 을 쓴다) · null = 지시 없음
  const [keepOpen, setKeepOpen] = useState(false);
  const [keepBusy, setKeepBusy] = useState(false);
  const [keepPod, setKeepPod] = useState('');
  const [keepMail, setKeepMail] = useState('');
  const [keepNote, setKeepNote] = useState('');
  const [keepErr, setKeepErr] = useState('');
  //  4.48 감사(하 5) — key 없이 그리는 자리(App · 수석 보드)에서 컨이 바뀌면 입력칸을 비우고, 늦게 끝난 저장·풀기는 지금 보이는 컨일 때만 반영한다.
  const _keepCnRef = useRef(c && c.cn);
  _keepCnRef.current = c && c.cn;
  useEffect(() => {
    setKeepLocal(undefined); setKeepOpen(false); setKeepErr(''); setKeepPod(''); setKeepMail(''); setKeepNote('');
    if (mode !== 'discharge' || !voyageKey || !c || !c.cn || String(c.cn).startsWith('_')) return undefined;
    let alive = true;
    fbGetKeepOnboard(voyageKey, c.cn).then((v) => { if (alive) setKeepLocal(v || null); })
      .catch((e) => { console.warn('[4.48 본선 잔류] 읽기 실패 — 행 표식만 보입니다:', e); if (alive) setKeepErr(`선사 지시를 못 읽었습니다(${(e && e.message) || e}) — 행 표식만 보입니다.`); });
    return () => { alive = false; };
  }, [mode, voyageKey, c && c.cn]);
  const saveKeep = async () => {
    if (keepBusy) return;
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    const cn0 = c.cn;
    setKeepBusy(true); setKeepErr('');
    try { const v = await fbSetKeepOnboard(voyageKey, cn0, { pod: keepPod, mailAt: keepMail, note: keepNote }, inspector); if (_keepCnRef.current === cn0) { setKeepLocal(v); setKeepOpen(false); } }
    catch (e) { if (_keepCnRef.current === cn0) setKeepErr(`저장하지 못했습니다 — ${(e && e.message) || e}`); else alert(`${cn0} 선사 지시 저장 실패 — ${(e && e.message) || e}`); }   // §4-3 조용히 실패 금지
    finally { setKeepBusy(false); }
  };
  const clearKeep = async () => {
    if (keepBusy) return;
    const cn0 = c.cn;
    setKeepBusy(true); setKeepErr('');
    try { await fbClearKeepOnboard(voyageKey, cn0, inspector); if (_keepCnRef.current === cn0) setKeepLocal(null); }
    catch (e) { if (_keepCnRef.current === cn0) setKeepErr(`풀지 못했습니다 — ${(e && e.message) || e}`); else alert(`${cn0} 선사 지시 풀기 실패 — ${(e && e.message) || e}`); }
    finally { setKeepBusy(false); }
  };
  //  ★ 4.82 — 검수사 수동 시프팅 표기. 검수사 2026-11-09 «OBWH 리스트에 없는 컨 10-07-82는 시프팅 대상임» · «10번베이 육상 1단 선적된 컨 2번베이 0104로 이동예정» · «시프팅 표기 바랍니다».
  //    쓰기 문지기는 firebase.fbSetShiftManual(수석·검수사만 · 조회만 차단) — 화면 게이트(podCan)는 보조. 표기는 확정 시프팅 지도에 한 지점에서 덧입혀진다(utils.applyShiftManualToMap).
  const [smOpen, setSmOpen] = useState(false);
  const [smBusy, setSmBusy] = useState(false);
  const [smBay, setSmBay] = useState('');
  const [smRow, setSmRow] = useState('');
  const [smTier, setSmTier] = useState('');
  const [smNote, setSmNote] = useState('');
  const [smErr, setSmErr] = useState('');
  const _smCnRef = useRef(c && c.cn);
  _smCnRef.current = c && c.cn;
  useEffect(() => { setSmOpen(false); setSmErr(''); setSmBay(''); setSmRow(''); setSmTier(''); setSmNote(''); }, [c && c.cn]);
  //  5.00-01: Esc 로 닫기 — 창(variant 'modal')이 맨 위일 때만(위에 사진 창 등 다른 덮개가 떠 있으면 그 창 몫).
  const _cdmRoot = useRef(null);
  useEffect(() => {
    if (variant !== 'modal' || typeof window === 'undefined') return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented || !_cdmRoot.current) return;
      const covers = [...document.querySelectorAll('.fixed.inset-0')].filter((el) => el.getBoundingClientRect().height > 0);
      if (covers[covers.length - 1] !== _cdmRoot.current) return;
      //  5.00-02(감사 권장): 입력칸·고르기 칸에 글을 쓰던 중이면 Esc 는 그 입력에서 빠져나오는 데만 쓴다 — 창 전체를 닫지 않는다.
      const ae = document.activeElement;
      if (ae && _cdmRoot.current.contains(ae) && (/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) || ae.isContentEditable)) { e.preventDefault(); try { ae.blur(); } catch (er) { /* 빠져나오기만 */ } return; }
      e.preventDefault(); onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [variant, onClose]);
  const smEntry = useMemo(() => {
    if (mode !== 'discharge' || !mfnVoyage || !c || !c.cn || String(c.cn).startsWith('_')) return null;
    try { return (computeShiftingMapCached(voyageKey, mfnVoyage) || {})[c.cn] || null; }
    catch (e) { console.warn('[4.82 수동 시프팅] 시프팅 지도 읽기 실패 — 표기 상자를 숨깁니다:', e); return null; }
  }, [mode, voyageKey, mfnVoyage, c && c.cn]);
  const smFrom = useMemo(() => (smOpen && mfnVoyage && c ? shiftManualFromOf(mfnVoyage, c.cn) : ''), [smOpen, mfnVoyage, c && c.cn]);
  const _smDig = (v, n, min = 0) => { const d = String(v || '').replace(/\D/g, ''); if (!d) return ''; const k = parseInt(d, 10); return (k < min || String(k).length > n) ? '' : String(k).padStart(n, '0'); };   // 4.82 감사: 범위 밖(베이 0·단 0·자릿수 초과)은 빈값 → 저장 단추 막힘
  const smTo = (_smDig(smBay, 3, 1) && _smDig(smRow, 2) && _smDig(smTier, 2, 1)) ? `${_smDig(smBay, 3, 1)}${_smDig(smRow, 2)}${_smDig(smTier, 2, 1)}` : '';
  const smOcc = useMemo(() => (smOpen && smTo && mfnVoyage && c ? shiftTargetOccupiedBy(mfnVoyage, smTo, c.cn) : []), [smOpen, smTo, mfnVoyage, c && c.cn]);
  const saveSm = async () => {
    if (smBusy) return;
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    const cn0 = c.cn;
    setSmBusy(true); setSmErr('');
    try { await fbSetShiftManual(voyageKey, cn0, { from: smFrom, to: smTo, note: smNote }, inspector); if (_smCnRef.current === cn0) setSmOpen(false); }
    catch (e) { if (_smCnRef.current === cn0) setSmErr(`저장하지 못했습니다 — ${(e && e.message) || e}`); else alert(`${cn0} 시프팅 표기 저장 실패 — ${(e && e.message) || e}`); }   // §4-3 조용히 실패 금지
    finally { setSmBusy(false); }
  };
  const clearSm = async () => {
    if (smBusy) return;
    const cn0 = c.cn;
    setSmBusy(true); setSmErr('');
    try { await fbClearShiftManual(voyageKey, cn0, inspector); }
    catch (e) { if (_smCnRef.current === cn0) setSmErr(`풀지 못했습니다 — ${(e && e.message) || e}`); else alert(`${cn0} 시프팅 표기 풀기 실패 — ${(e && e.message) || e}`); }
    finally { setSmBusy(false); }
  };
  const pickPod = async (src) => {
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    if (!src || podBusy) return;
    setPodBusy(true);
    try { await fbPickPod(voyageKey, mode, c.cn, src.k, src.value || src.label, inspector); }   // 저장은 **정규화 코드**(PTK02 같은 부두코드가 records 에 박히지 않게)
    catch (e) { alert(`POD 확정을 저장하지 못했습니다.\n(${(e && e.message) || e})`); }   // §4-3 조용히 실패 금지
    finally { setPodBusy(false); }
  };
  const clearPickPod = async () => {
    if (podBusy) return;
    setPodBusy(true);
    try { await fbClearPickPod(voyageKey, mode, c.cn, inspector); }
    catch (e) { alert(`POD 확정을 풀지 못했습니다.\n(${(e && e.message) || e})`); }
    finally { setPodBusy(false); }
  };

  // M3.5.4-fix2: 규격(ISO) 수정 — rf/fr/ot/tk 플래그 자동 갱신
  const handleChangeIso = async (newIso) => {
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    const opt = ISO_OPTIONS.find(o => o.iso === newIso);
    if (!opt) return;
    askConfirm({
      title: '규격 변경',
      message:
        `현재: ${isoShown(c.iso) || '?'} (${isoToLabel(c.iso) || '?'})\n` +
        `변경: ${opt.iso} (${opt.label})\n\n` +
        `변경 이력에 기록됩니다.`,
      confirmLabel: '변경',
      cancelLabel: '취소',
      onConfirm: async () => {
        // ISO 자체 변경
        await fbUpdateRecordField(voyageKey, mode, c.cn, 'iso', opt.iso, inspector);
        // 플래그 갱신 (rf/fr/ot/tk 모두 명시 - 이전 잘못된 플래그 정리)
        await fbUpdateRecordField(voyageKey, mode, c.cn, 'rf', !!opt.flags.rf, inspector);
        await fbUpdateRecordField(voyageKey, mode, c.cn, 'fr', !!opt.flags.fr, inspector);
        await fbUpdateRecordField(voyageKey, mode, c.cn, 'ot', !!opt.flags.ot, inspector);
        await fbUpdateRecordField(voyageKey, mode, c.cn, 'tk', !!opt.flags.tk, inspector);
        setEditingIso(false);
        alert(`✅ 규격 변경 완료: ${opt.label}`);
      },
    });
  };

  const handleToggleXray = async () => {
    if (mode !== 'discharge') return;
    await fbToggleXray(voyageKey, c.cn);
  };

  //  5.73 — undoOnly: 새 작업 화면의 [되돌리기]. 상세는 그리지 않고 위 handleComplete 의 «취소» 길(같은 물음·저장·알림)만 한 번 돌린다. 알림까지 닫히면 끝.
  const undoRan = useRef(false);
  const [undoDone, setUndoDone] = useState(false);
  useEffect(() => {
    if (!undoOnly || undoRan.current) return;
    undoRan.current = true;
    if (!isDone) { setUndoDone(true); return; }
    handleComplete().catch((e) => { console.error('[5.73] 되돌리기 실패', c.cn, e); alert(`\u26a0 취소 실패\n\n${(e && e.message) || e}`); }).finally(() => setUndoDone(true));
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (undoOnly && undoDone && !confirmState.open && !choiceState.open) onClose?.();
  }, [undoDone, confirmState.open, choiceState.open]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (undoOnly) return (<><ConfirmModal {...confirmState} /><ChoiceModal {...choiceState} /></>);

  return (
    /* 2.18: variant — 같은 내용을 **어디에 담을지**만 다르다.
         'panel' = PC 항차 리스트의 우측 고정 칼럼 안(오버레이 없음).
         'modal' = 종전. 폰에서는 아래에서 올라오는 **바텀시트**다.
       ⚠ 폰 시트를 92vh → 70vh 로 낮췄다. 시안 «바텀시트 60%» 의 요지는 높이가 아니라
         **뒤에 목록이 남아 다음 컨으로 바로 넘어가는 것**이라, 배경 흐림도 걷고 어둡기만 낮췄다.
         60% 로 자르면 상세 항목이 너무 잘려서 70% 로 뒀다. */
    <div ref={_cdmRoot} className={variant === 'panel'
      ? 'h-full'
      : 'fixed inset-0 z-50 bg-ink-950/70 flex items-end sm:items-center justify-center p-0 sm:p-4'}>
      <div className={variant === 'panel'
        ? 'card-v2 bg-ink-850 w-full max-h-[calc(100vh-7rem)] overflow-y-auto'
        : 'bg-ink-850 border border-line rounded-t-2xl sm:rounded-card w-full max-w-md max-h-[70vh] sm:max-h-[92vh] overflow-y-auto'}>
        {/* 헤더 */}
        <div className={`sticky top-0 z-10 px-4 py-3 border-b border-line flex items-center justify-between ${
          sealError || xSealError ? 'bg-red-950' :
          isDone ? 'bg-emerald-950' :
          isXray ? 'bg-purple-950' :
          mode === 'discharge' ? 'bg-blue-950' : 'bg-amber-950'
        }`}>
          <div className="flex items-center gap-2">
            <CnText cn={c.cn} where="head" />
            <button onClick={() => speakContainer(c, { xray: isXray })} className="p-2 bg-ink-800/50 rounded-pill hover:bg-ink-750">
              <Volume2 className="w-4 h-4 text-amber-300"/>
            </button>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-ink-750 rounded-pill">
            <X className="w-5 h-5 text-dim-300"/>
          </button>
        </div>

        <KeyBelowBox info={keyInfo} cns={[c]} mode={mode} className="mx-4 mt-2" />{/* 5.64: 바로 아래가 키자리 */}
        <div className="px-4 py-3 border-b border-line">
          {/* 5.00: 컨 번호는 맨 위 머리(CnText head)에 열한 자 모두 크게 — 여기서 두 번 쓰지 않는다. 컨번호 입력대기만 남긴다. */}
          {isBookingSlot(c) && (
          <div className="text-base mono text-dim-100 font-bold mb-2">
              <span className="text-amber-300">📝 컨번호 입력대기 <span className="text-xxs text-dim-300 ml-1">({c.cn})</span></span>
          </div>
          )}
          <div className="flex flex-wrap gap-1.5">
            {sealError && (
              <span className="bg-red-700 text-red-50 text-xxs px-2 py-0.5 rounded font-black flex items-center gap-1">
                <AlertOctagon className="w-3 h-3"/>실오류 (세관 신고 대상)
              </span>
            )}
            {xSealError && (
              <span className="bg-rose-700 text-rose-50 text-xxs px-2 py-0.5 rounded font-black flex items-center gap-1">
                <AlertOctagon className="w-3 h-3"/>X-RAY 실 확인
              </span>
            )}
            {/* M5.79: 부킹 슬롯 (평택 적재 컨번호 미입력) */}
            {isBookingSlot(c) && <Badge color="amber">📝 컨번호 대기</Badge>}
            {isDone && <Badge color="emerald">✓ 완료 [{completedByLabel(comp, voyageInfo)}]</Badge>}
            {isXray && <Badge color="purple">🔍 X-RAY</Badge>}
            {_mfnIt && (
              <button type="button" data-mfn-badge="1" onClick={() => openMfnList(mfnList, voyageKey, voyageInfo, inspector, mfnVoyage)} title="누르면 MFN 목록을 엑셀·PDF로 출력합니다"
                className="bg-amber-700 text-amber-50 text-xxs px-2 py-0.5 rounded font-black active:bg-amber-600">MFN{_mfnChina ? ' · 중국행 주의' : ''} ▸ 목록</button>
            )}
            {/* M5.79: DG 뱃지에 UN 화물명 짧게 — 길어서 다른 뱃지와 별도 줄 처리는 아래 박스에서 */}
            {isDG && (() => {
              const info = lookupUN(c.un);
              return (
                <Badge color="red">
                  <AlertTriangle className="w-3 h-3"/>
                  DG Cl.{info?.cls || c.dgc || '?'} UN{c.un}
                  {info && <span className="ml-1 opacity-90">· {info.name.split(/[\/(]/)[0].trim()}</span>}
                </Badge>
              );
            })()}
            {isReefer && <Badge color="cyan"><Snowflake className="w-3 h-3"/>RF{c.tmp ? ` ${degText(c.tmp)}` : ''}</Badge>}
            {c.fr && <Badge color="orange">Flat Rack</Badge>}
            {c.ot && <Badge color="yellow">Open Top</Badge>}
            {c.tk && <Badge color="pink">Tank</Badge>}
            {/* M4.9: ISO403 배지 */}
            {needsISO403Photo && (
              iso403PhotoTaken
                ? <Badge color="emerald"><Camera className="w-3 h-3"/>풀 리퍼 ✓</Badge>
                : <Badge color="blue"><Camera className="w-3 h-3"/>풀 리퍼 사진 필요</Badge>
            )}
          </div>

          {/* M5.79: DG 상세 정보 박스 (UN 화물명 + 위험 등급 + PG) */}
          {isDG && (
            <div className="mt-2 px-3 py-2 bg-red-950/40 border border-red-700/40 rounded-pill">
              <div className="text-xxs text-red-200 leading-relaxed">
                <span className="font-black">⚠ 위험물: </span>
                {formatDgLabel(c.dgc, c.un)}
                {c.pg && (
                  <span className="ml-2 text-red-300/90">
                    · PG {c.pg === '1' ? 'I (높음)' : c.pg === '2' ? 'II (중간)' : c.pg === '3' ? 'III (낮음)' : c.pg}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* 5.67: BB 화물(엠티 FR 위 벌크) 등록·되돌리기 · «사진이 필요합니다»(막지 않음) — 통과화물에는 안 보인다 */}
          {canCompleteContainer(c, mode, records, shiftCns) && <BbFrBox c={c} voyage={mfnVoyage} voyageKey={voyageKey} mode={mode} inspector={inspector} askConfirm={askConfirm}/>}

          {/* M4.9: ISO403 사진 의무 강조 박스 (미촬영 시) */}
          {needsISO403Photo && !iso403PhotoTaken && (
            <div className="mt-3 px-3 py-2 bg-blue-950/50 border-2 border-blue-600 rounded-pill">
              <div className="flex items-start gap-2">
                <span className="text-xl">📷</span>
                <div className="flex-1">
                  <div className="text-xs font-black text-blue-200">풀 리퍼 사진 촬영 필요</div>
                  <div className="text-xxs text-blue-300 mt-0.5">
                    이 컨테이너는 풀 리퍼입니다 (코드 {isoShown(c.iso)}). 온도 확인 사진 1장 촬영이 필요합니다.
                  </div>
                  <button onClick={() => setIso403PhotoOpen(true)}
                    className="mt-2 w-full py-2.5 bg-blue-700 hover:bg-blue-600 active:bg-blue-800 text-white rounded font-bold text-sm flex items-center justify-center gap-1.5">
                    📷 풀 리퍼 사진 촬영
                  </button>
                </div>
              </div>
            </div>
          )}
          {/* M4.9: ISO403 사진 촬영 완료 시 - 다시 촬영/보기 */}
          {needsISO403Photo && iso403PhotoTaken && (
            <div className="mt-2 px-3 py-2 bg-emerald-950/30 border border-emerald-700/50 rounded-pill flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400"/>
                <span className="text-xs font-bold text-emerald-200">풀 리퍼 사진 촬영 완료</span>
                {c.iso403_photo_by && (
                  <span className="text-2xs text-emerald-400/80">({c.iso403_photo_by})</span>
                )}
              </div>
              <button onClick={() => setIso403PhotoOpen(true)}
                className="px-2 py-1 bg-emerald-800 hover:bg-emerald-700 text-emerald-50 rounded text-2xs font-bold flex items-center gap-1">
                <Camera className="w-3 h-3"/>보기/재촬영
              </button>
            </div>
          )}

          {/* M3.5.6: 사진 보고 버튼 (실오류 / 데미지) */}
          <div className="grid grid-cols-2 gap-2 mt-2">
            <button onClick={() => setPhotoMode('seal_error')}
              className="py-2 bg-red-900/40 hover:bg-red-900/60 active:bg-red-900/80 border border-red-700/50 text-red-200 rounded text-xs font-bold flex items-center justify-center gap-1">
              📷 실오류 보고
            </button>
            <button onClick={() => setPhotoMode('damage')}
              className="py-2 bg-amber-900/40 hover:bg-amber-900/60 active:bg-amber-900/80 border border-amber-700/50 text-amber-200 rounded text-xs font-bold flex items-center justify-center gap-1">
              📷 데미지 보고
            </button>
          </div>
        </div>

        {/* ★ 4.20 (검수사 2026-10-10 00:02 «그 추가분은 세관에 목록에 없지만 실제 양하된 컨테이너로 신고 대상입니다»): 평택 양하분 한 벌(utils.ptkDischargeUnitsOf)이 찍은 추가분 표식 — 글은 utils 상수 한 벌 */}
        {c._extraOfList && (
          <div className="mx-4 my-2 bg-amber-950/40 border border-amber-700/60 rounded-pill px-3 py-2 text-xxs font-black text-amber-200" data-extra-of-list="1">
            ⚠ {EXTRA_OF_LIST_LABEL[c._extraBasis] || EXTRA_OF_LIST_LABEL.customs}{_keyDoubt ? ` · ${KEY_DOUBT_TAG}` : ''}
          </div>
        )}

        {/* ★ 4.58 (검수사 2026-10-31 «MFN리스트를 만들고 앱에 컨 상세카드에 그걸 표기하기 바랍니다.» · «34대분은 주의 대상으로 다렌과 텐진이 목적지 였다는걸 표기 바랍니다»): MFN — 터미널엔 있고 메일 양하 리스트엔 없는 컨 */}
        {_mfnIt && (
          <div className="mx-4 my-2 bg-amber-950/40 border border-amber-700/60 rounded-pill px-3 py-2 text-xxs font-black text-amber-200 space-y-1" data-mfn-box="1">
            <div>⚠ {MFN_LABEL}{_keyDoubt ? ` · ${KEY_DOUBT_TAG}` : ''}</div>
            {_mfnChina && (
              <div className="bg-yellow-900/50 border border-yellow-600/60 rounded px-2 py-1 text-yellow-200" data-mfn-china="1">
                {mfnChinaWarn(_mfnIt.dest)}. 확정되면 정상 양하로 돌립니다.
              </div>
            )}
            {_mfnIt.reload && <div data-mfn-reload="1">{MFN_RELOAD_LABEL} — {MFN_RELOAD_PENDING}</div>}
            <div className="font-bold text-amber-100/90">
              {[_mfnIt.pol ? `출발지 ${_mfnIt.pol}` : '', _mfnIt.dest ? `원래 도착항 ${mfnDestKo(_mfnIt.dest)}(${_mfnIt.dest})` : '', _mfnIt.iso ? `규격 ${isoShown(_mfnIt.iso)}` : '', _mfnIt.fe ? (_mfnIt.fe === 'E' ? '엠티' : '풀') : ''].filter(Boolean).join(' · ')}
            </div>
            {_mfnTermPos && !_mfnPair && <div className="font-bold text-amber-100/90" data-mfn-termpos={_mfnTermPos}>내린 자리(터미널 양하 계획) {_mfnTermPos}</div>}
            {_mfnPair && <div className="font-bold text-amber-100/90" data-mfn-termpos={_mfnPair.dropPos} data-mfn-places="1">{swapPlacesText(_mfnPair)}</div>}
            {_mfnPair && <div className="bg-rose-950/50 border border-rose-600/60 rounded px-2 py-1 text-rose-200" data-mfn-swap={_mfnPair.mgn}>{mfnSwapText(_mfnPair)}</div>}
            <button type="button" onClick={() => openMfnList(mfnList, voyageKey, voyageInfo, inspector, mfnVoyage)} className="px-2 py-1 rounded border border-amber-600/60 text-amber-100 active:bg-ink-700" data-mfn-print="1">MFN 목록 출력 (엑셀 · PDF)</button>
          </div>
        )}

        {/* ★ 5.43-01 (검수사 2026-12-07 02:21 «MFN 1 MGN 1이 맞을것 같습니다»): 같은 베이에서 터미널이 내린 MFN 과 맞바뀐 것으로 보이는 목록 컨 — 판정은 utils.mfnSwapSuspectsOf 한 벌, 대수는 바꾸지 않는다(후보) */}
        {_mgnPair && (
          <div className="mx-4 my-2 bg-sky-950/40 border border-sky-600/60 rounded-pill px-3 py-2 text-xxs font-black text-sky-200 space-y-1" data-mgn-box={_mgnPair.mfn}>
            <div>⚠ {mgnSwapText(_mgnPair)}</div>
            <div className="font-bold text-sky-100/90">{_mgnPair.mfn ? <>같은 베이 {_mgnPair.label} · 계획 자리 {_mgnPair.mgnPos || '—'} · {_mgnPair.mfn} 은(는) 터미널이 내림 — {swapPlacesText(_mgnPair)}</> : <>베이 {_mgnPair.label} · {swapPlacesText(_mgnPair)}</>}</div>
            {_mgnPair.mfnOrigPos && <div className="font-bold text-sky-100/90" data-mgn-nowpos={_mgnPair.mfnOrigPos}>{mgnNowPosText(_mgnPair)}</div>}
          </div>
        )}

        {/* 2.05-05 (검수사 실측 «자료 불일치? 내용을 설명 안함»): 실번호 불일치 — 무엇이 어떻게 다른지 여기서 설명 */}
        {(() => {
          const _scf = sealConflictOf(c);   // 4.49-02: RF CONTAINER LIST 실은 뺀다(검수사 «실번호는 본리스트»)
          const _v = [...new Set(_scf.map((h) => String(h.sl || '').trim().toUpperCase()))];
          if (_v.length < 2) return null;   // 2.05-06: 앞 0 차이도 다른 번호 — 억제하지 않는다(검수사 확정 «실오류 입니다»)
          let _kc = null; try { _kc = sealCheckOf(c); } catch (e) { console.warn('[4.49-02 실번호] 컨 상세 실오류 판정 실패 — «하나면 맞음» 안내를 그대로 둡니다:', c && c.cn, e); }
          const _declErr = !!(_kc && (_kc.trunc || _kc.zero) && _kc.error);   // 4.49-02 감사(하-2): 신고 실이 잘렸으면 «하나면 맞음»이 아니다
          return (
            <div className="mx-4 my-3 bg-amber-950/40 border border-amber-700/60 rounded-pill p-3">
              <div className="text-xxs font-black text-amber-300 mb-1">⚠ 실번호 자료 불일치 — 리스트마다 다르게 적혀 있습니다</div>
              {_scf.map((h, i) => (
                <div key={i} className="text-xxs mono text-amber-100">{h.sl}{h.src ? <span className="text-amber-400/80"> — {h.src}</span> : null}</div>
              ))}
              {_declErr ? (
                <div className="text-2xs text-red-300 mt-1" data-seal-decl-err="1">세관 신고 실이 다른 자료 실의 {_kc.zero ? '앞자리 0 이 빠진' : '끝자리가 빠진'} 값이라 실오류(신고 정정 대상)로 셉니다.</div>
              ) : <div className="text-2xs text-amber-200/90 mt-1">실물 씰이 이 가운데 하나면 맞음입니다(4.49 — 검수사 «다 보이고 하나만 맞으면 맞음»). 큰 글씨는 <b>세관 신고 번호</b>이고, 실물이 어느 것과도 다르면 실번호를 고쳐 넣으십시오 — 그때 실오류(세관 신고 대상)로 셉니다. 자릿수(앞 0)까지 다르면 다른 번호입니다.</div>}
            </div>
          );
        })()}

        {/* 위치 */}
        <div className="px-4 py-3 border-b border-line">
          <div className="text-2xs text-dim-400 font-bold uppercase mb-1 flex items-center justify-between">
            <span>{mode === 'loading' ? '선내 위치 (계획)' : '선내 위치'}</span>
            {/* M4.9e-fix: M3.87 "위치 변경" 버튼 제거.
                사용자 도메인 흐름: 계획은 EDI 단일 진실, 검수원은 실체만 결정.
                수정은 아래 "수정 위치 입력" (실체 위치) 한 곳에서만 처리. */}
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-amber-400"/>
            {/* M4.9e-fix 2단계: 선적 모드에서 c.bay는 effective 위치(actual로 치환됨).
                계획 위치 표시는 _bay_planned 우선, 없으면 c.bay (양하 모드는 그대로) */}
            {/* 5.44-01 02f-2: 양하 맞바꿈 컨은 겹친 자리(cPos — 그림 칸으로 연 것과 같은 값) */}
            <span className="text-2xl font-black mono text-amber-300" data-detail-pos={`${cPos._swapMark ? cPos.bay : (cPos._bay_planned || cPos.bay || '')}-${cPos._swapMark ? cPos.row : (cPos._row_planned || cPos.row || '')}-${cPos._swapMark ? cPos.tier : (cPos._tier_planned || cPos.tier || '')}`}>{(cPos._swapMark ? cPos.bay : cPos._bay_planned || cPos.bay) || '-'}</span>
            <span className="text-dim-400">/</span>
            <span className="text-xl font-bold mono text-dim-200">{(cPos._swapMark ? cPos.row : cPos._row_planned || cPos.row) || '--'}</span>
            <span className="text-dim-400">/</span>
            <span className="text-xl font-bold mono text-dim-200">{(cPos._swapMark ? cPos.tier : cPos._tier_planned || cPos.tier) || '--'}</span>
            {/* 5.44-01 — 맞바꿈 의심 그림에서 연 컨: 이 자리가 무엇인지 같은 이름으로(utils.swapPlacesText 와 같은 말) */}
            {mode === 'discharge' && cPos._swapMark && (
              <span className="ml-2 bg-indigo-900 text-indigo-200 text-2xs px-1.5 py-0.5 rounded font-bold" data-swap-pos-label={cPos._swapMark}>
                {cPos._swapMark === 'MFN' ? `내린 자리 · 입항 원래 자리 ${cPos._swapPlan || '—'}` : `지금 있을 자리 · 계획 자리 ${cPos._swapPlan || '—'}`}
              </span>
            )}
            {/* TallyOne 1.54: **「자리 미지정」과 「창고」는 다른 상태다.** (검수사 확정 2026-08-12)
                *"모든 컨을 창고에 넣어두고 이름만 베이플랜에 적어놓는다."* — 창고 컨은 계획이 살아 있다.
                종전엔 둘 다 「선적대상」 한 딱지였다. 계획 자리를 내준 컨이 계획도 없는 컨처럼 보였다. */}
            {/* 2.93: 검수앱은 창고를 안 쓴다 — «계획 자리를 내줬다»로 말한다(검수사 확정 2026-08-30). */}
            {mode === 'loading' && c.planTaken && (
              <span className="ml-2 bg-sky-800 text-sky-50 text-2xs px-1.5 py-0.5 rounded font-black">🏷 계획 자리를 내줬음</span>
            )}
            {mode === 'loading' && !c.planTaken && c.bay_actual === '__STG__' && (
              <span className="ml-2 bg-sky-800 text-sky-50 text-2xs px-1.5 py-0.5 rounded font-black">🏷 계획 자리를 내줬음</span>
            )}
            {!c.bay && mode === 'loading' && !c.planTaken && c.bay_actual !== '__STG__' && (
              <span className="ml-2 bg-orange-700 text-orange-50 text-2xs px-1.5 py-0.5 rounded font-black">선적대상</span>
            )}
            {/* 4.23-01 2차: 맞교환 자리(아직 저장 전)는 «수정됨»이 아니다 — 아래 «실을 자리» 줄이 같은 낱말로 말한다 */}
            {!(mode === 'loading' && !c._comp && ['swap', 'swapWarn'].includes(loadingSlotOf(c).kind)) && c.bay_orig !== undefined && ((c.bay || '') !== (c.bay_orig || '') || (c.row || '') !== (c.row_orig || '') || (c.tier || '') !== (c.tier_orig || '')) && (
              <span className="ml-2 bg-indigo-900 text-indigo-200 text-2xs px-1.5 py-0.5 rounded font-bold">
                📍수정됨 · 원래 {c.bay_orig ? `${String(parseInt(c.bay_orig, 10)).padStart(2, '0')}-${c.row_orig}-${c.tier_orig}` : '자리 없음'}
              </span>
            )}
          </div>
          <div className="text-2xs text-dim-400 mt-0.5">베이 / 열 / 단</div>

          {/* TallyOne 2.89: 컨 맞교환(기록 교정) — 검수사 확정 2026-08-30 «컨끼리 맞교환».
              전항이 기록과 다르게 실어 온 것을 검수원이 그 자리에서 바로잡는다. 양하·선적 공용.
              게이트(같은 출발지·도착지·사이즈·풀/엠티, 풀은 무게+일항사)는 utils.swapFixGate 한 벌. */}
          {onStartSwap && c.cn && /^[A-Z]{4}\d{7}$/.test(String(c.cn)) && (
            <button onClick={() => onStartSwap(c)}
              className="mt-2 bg-violet-800 hover:bg-violet-700 text-violet-50 px-2.5 py-1.5 rounded text-2xs font-black">
              ⇄ 컨 맞교환 — 기록이 실물과 다를 때
            </button>
          )}

          {/* M4.9d-fix: 선적 실체 위치 — 사용자 도메인:
              선적 EDI 위치는 계획(예정), 선적확인 시 실체 발생.
              현장에서 다른 위치에 적치된 경우 여기에 입력. */}
          {mode === 'loading' && (
            <div className="mt-3 pt-3 border-t border-line">
              <div className="text-2xs text-dim-400 font-bold uppercase mb-2 flex items-center justify-between">
                {/* 2.94-06: **선적확인이 눌려야 실물이다**(검수사 확정 2026-08-31).
                    누르기 전에는 «실체»라 부르지 않는다 — 그 말이 앱과 사람 모두를 속였다. */}
                <span>{c._comp ? '실린 자리 (선적확인됨)' : '실을 자리 (아직 안 실림)'}</span>
                {/* ★ 4.29 — 지정 컨이 있는 칸에서 다른 컨이 왔을 때: [수정] → 컨 조회창 → 고른 컨을 이 칸에 선적(큰 카드의 «컨테이너 번호 수정»과 같은 판정). 검수사 2026-10-16 최원형 민원. */}
                {!c._comp && !editingActualPos ? (
                  <button onClick={() => setSlotLookupOpen(true)}
                    className="bg-amber-600 hover:bg-amber-500 text-amber-50 px-2 py-1 rounded text-2xs font-black">✏️ 수정 (다른 컨이 옴)</button>
                ) : null}
                {!editingActualPos && (c.bay_actual || c.row_actual || c.tier_actual) ? (
                  <button onClick={handleClearActualPosition}
                    className="text-2xs text-rose-400 hover:text-rose-300">삭제</button>
                ) : !editingActualPos ? (
                  <button onClick={() => {
                    //  4.23-01 2차: 규격·풀엠티·항구가 다른 맞교환은 앱이 짐작한 칸(정해 준 자리)을 미리 채우지 않는다 — 실린 칸을 검수원이 넣는다(가이드·큰 카드 위치 지정과 같은 기준).
                    const _sw = loadingSlotOf(c).kind === 'swapWarn';
                    setActualBay(_sw ? '' : (c.bay_actual || c.bay_assign || c.bay || ''));
                    setActualRow(_sw ? '' : (c.row_actual || c.row_assign || c.row || ''));
                    setActualTier(_sw ? '' : (c.tier_actual || c.tier_assign || c.tier || ''));
                    setEditingActualPos(true);
                  }}
                  className="bg-cyan-700 hover:bg-cyan-600 text-cyan-50 px-2 py-1 rounded text-2xs font-black flex items-center gap-1">
                    <Edit3 className="w-3 h-3"/>수정 위치 입력
                  </button>
                ) : null}
              </div>

              {!editingActualPos ? (
                c.planTaken ? (
                  <div className="text-xs text-sky-300 font-bold">🏷 계획 자리{c.planTaken.from ? ` ${c.planTaken.from}` : ''} 를 {c.planTaken.byCn || '다른 컨'} 에게 내줬습니다 — 아직 안 실렸습니다. 자리를 다시 정해 주세요.</div>
                ) : c.bay_actual === '__STG__' ? (
                  // 1.54: 창고는 좌표가 아니다 — `__STG__` 를 베이 번호처럼 그리면 안 된다.
                  <div className="text-xs text-sky-300 font-bold">🏷 계획 자리를 내줬습니다 — 계획 자리는 위에 그대로 있습니다.</div>
                ) : (c.bay_actual || c.row_actual || c.tier_actual) ? (
                  // 수정된 실체 위치 표시 — 본위치 → 수정위치
                  <div className="flex items-center gap-2">
                    <span className="text-sm mono text-dim-300">{c._bay_planned || c.bay || '--'}/{c._row_planned || c.row || '--'}/{c._tier_planned || c.tier || '--'}</span>
                    <span className="text-cyan-400 font-bold">→</span>
                    <MapPin className="w-4 h-4 text-cyan-400"/>
                    <span className="text-lg font-black mono text-cyan-200">{c.bay_actual || '--'}</span>
                    <span className="text-dim-400">/</span>
                    <span className="text-base font-bold mono text-cyan-200">{c.row_actual || '--'}</span>
                    <span className="text-dim-400">/</span>
                    <span className="text-base font-bold mono text-cyan-200">{c.tier_actual || '--'}</span>
                    {completedByLabel({ by: c.actual_by, at: c.actual_at, src: c._pos_src ? 'term' : undefined, equip: comp && comp.equip }, voyageInfo) && (
                      <span className="text-2xs text-dim-300 ml-1">({completedByLabel({ by: c.actual_by, at: c.actual_at, src: c._pos_src ? 'term' : undefined, equip: comp && comp.equip }, voyageInfo)})</span>
                    )}   {/* 3.16: 업체 글자 대신 사람 이름(없으면 조 등록 근무자, 그것도 없으면 «터미널 반영»)
                        3.20: 표식을 안 가린다 — 'catos' 만 보던 탓에 **동방(pnct) 배는 이 자리가 조용히 빈칸**이었다 */}
                  </div>
                ) : (() => {
                  //  ★ 4.23-01 2차 — 보이는 자리 = 저장되는 자리. 종전엔 맞교환 자리·지정 자리가 있어도 «계획 위치대로» 라고 했는데 [선적확인] 은 그 자리를 적었다.
                  const ls = loadingSlotOf(c);
                  const who = ls.byCn ? `${String(ls.byCn)} 이(가)` : '다른 컨이';
                  if (ls.kind === 'swap') return (
                    <div className="text-xs text-sky-300 font-bold">미입력 — [선적확인] 하면 맞교환 자리 {ls.pos} 로 저장됩니다 (계획 칸 {ls.plan} 은 {who} 차지)</div>
                  );
                  if (ls.kind === 'assign') return (
                    <div className="text-xs text-sky-300 font-bold">미입력 — [선적확인] 하면 지정 자리 {ls.pos} 로 저장됩니다</div>
                  );
                  if (ls.kind === 'swapWarn') return (
                    <div className="text-xs text-orange-300 font-bold">미입력 — 계획 칸 {ls.plan} 은 {who} 차지했습니다. 이 컨은 규격·풀엠티·항구가 달라 앱이 자리를 정하지 않습니다 — [수정 위치 입력]으로 실린 칸을 넣으세요 ({ls.warn})</div>
                  );
                  return (
                    <div className="text-xs text-dim-400">
                      미입력 (계획 위치대로 선적 예정)
                    </div>
                  );
                })()
              ) : (
                // 입력 모드
                <div className="space-y-2">
                  <div className="text-2xs text-cyan-300">
                    계획: {c._bay_planned || c.bay || '--'}/{c._row_planned || c.row || '--'}/{c._tier_planned || c.tier || '--'} → 실제 적치 위치 입력
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <div className="text-3xs text-dim-400 mb-0.5">베이</div>
                      <input type="text" value={actualBay}
                        onChange={e => setActualBay(e.target.value.toUpperCase())} {...NUM_INPUT_PROPS}
                        placeholder="01"
                        className="w-full bg-ink-800 border-2 border-cyan-700 rounded px-2 py-2 text-base font-bold mono text-cyan-100 focus:outline-none focus:border-cyan-400"
                        autoFocus/>
                    </div>
                    <div>
                      <div className="text-3xs text-dim-400 mb-0.5">열(row)</div>
                      <input type="text" value={actualRow}
                        onChange={e => setActualRow(e.target.value.toUpperCase())} {...NUM_INPUT_PROPS}
                        placeholder="00"
                        className="w-full bg-ink-800 border-2 border-cyan-700 rounded px-2 py-2 text-base font-bold mono text-cyan-100 focus:outline-none focus:border-cyan-400"/>
                    </div>
                    <div>
                      <div className="text-3xs text-dim-400 mb-0.5">단(tier)</div>
                      <input type="text" value={actualTier}
                        onChange={e => setActualTier(e.target.value.toUpperCase())} {...NUM_INPUT_PROPS}
                        placeholder="02"
                        className="w-full bg-ink-800 border-2 border-cyan-700 rounded px-2 py-2 text-base font-bold mono text-cyan-100 focus:outline-none focus:border-cyan-400"/>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => { setEditingActualPos(false); setActualBay(''); setActualRow(''); setActualTier(''); }}
                      className="py-2 bg-ink-750 text-dim-200 rounded text-xs font-bold">취소</button>
                    <button onClick={handleSaveActualPosition}
                      className="py-2 bg-cyan-700 hover:bg-cyan-600 text-white rounded text-xs font-bold">저장</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TallyOne 1.53: **지나온 자리 — 배가 떠난 뒤에도 봐야 한다.**
              1.50 에 넣은 경로 기록(records.moves)이 작업 중 카드(BigResultCard)에만 붙어 있어,
              작업이 끝나면 볼 방법이 없었다. 실측 2026-08-12 TBJU2387722 —
              DB 에 `07-07-06 → 07-07-04 → 11-02-06 → 11-07-06 → 05-03-82` 다섯 걸음이 다 있는데
              화면 어디서도 못 봤다. 표시 방식은 BigResultCard 그대로, 판정도 같은 벌(buildMovePath)이다. */}
          {(() => {
            const path = buildMovePath(cPos);   // 5.44-01 02f-2: 맞바꿈 컨은 겹친 자리 이력(그림 칸으로 연 것과 같은 값)
            if (!path.length) return null;
            return (
              <details className="mt-3 bg-ink-950 border border-line rounded">
                <summary className="px-2 py-1.5 text-xxs font-bold text-dim-300 cursor-pointer">
                  📍 지나온 자리 {path.length}번 — 눌러서 보기
                </summary>
                <div className="px-2 pb-2 text-xxs text-dim-200 whitespace-pre-line leading-relaxed">
                  {describeMovePath(cPos, isDone, mode)}
                </div>
              </details>
            );
          })()}
        </div>

        {/* 화물 */}
        <div className="px-4 py-3 border-b border-line">
          {/* M3.5.4-fix2: 규격 수정 영역 */}
          <div className={`mb-3 rounded p-2 ${editingIso ? 'bg-amber-900/20 border border-amber-700/40' : ''}`}>
            <div className="text-2xs text-dim-400 font-bold uppercase mb-1 flex items-center justify-between">
              <span>규격 (ISO)</span>
              {!editingIso && (
                <button onClick={() => setEditingIso(true)}
                  className="text-amber-400 hover:text-amber-300 flex items-center gap-1 text-2xs">
                  <Edit3 className="w-3 h-3"/>실물과 다름?
                </button>
              )}
            </div>
            {!editingIso ? (
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold mono text-dim-100">{isoToLabel(c.iso) || c.tp || '-'}</span>
                  {hcOpenTopOf(c) && <span className="text-xs font-bold text-fuchsia-300">하이큐 오픈탑</span>}{/* 4.52: 오픈탑으로 잡고 하이큐는 이 글자로 — 20HC(드라이)로 읽지 않는다 */}
                  <span className="text-xs text-dim-400 mono">({isoShownOf(c) || '-'})</span>
                  {/* V9.57(I10): c.iso_orig → 폴백 조회값(isoOrigShow) — 병합 누락으로 안 뜨던 표기 복원 */}
                  {isoOrigShow && isoOrigShow !== c.iso && (
                    <span className="text-2xs text-amber-400 mono">원본: {isoOrigShow} → 수정됨</span>
                  )}
                </div>
                {/*  ★ 3.47 — 규격 3자 불일치. 수동으로 작업하는 검수사도 여기서 고른다
                     (자동가이드 카드와 **같은 판정**을 부른다 — utils.isoConflictOf 한 벌). */}
                {(() => {
                  //  EDI 자리는 **EDI 제 칸만** 본다 — `c.iso` 는 이 화면을 부르는 세 경로마다
                  //    병합 규칙이 달라 어느 자료의 값인지 모른다(감사 지적 2026-09-14).
                  const srcs = isoConflictOf(c.iso_edi || '', c);
                  //  ★ 4.52 (감사 지적 2026-10-26) — 고른 오픈탑 기록은 고를 것이 없으면 줄을 안 그린다(검수사 09:14 «다시고르기를 선택할것이 없습니다»). 판정은 utils.pickConfirmLineOf 한 벌(작업 카드와 같은 답).
                  const _pcl = pickConfirmLineOf(c);
                  if (!srcs) return _pcl ? (
                    <div className="mt-1 text-2xs text-emerald-400 flex items-center gap-1.5">
                      <span>규격 확정 — {_pcl.src} 것 {_pcl.label}{c.iso_picked_by ? ` (${c.iso_picked_by})` : ''}</span>
                      {/* 오확정을 되돌릴 길 — 없으면 그 컨은 그 항차 내내 침묵한다(감사 지적). */}
                      <button onClick={clearPickIso} disabled={isoBusy}
                        className="px-1.5 py-0.5 rounded bg-ink-800 border border-line text-3xs text-dim-300 disabled:opacity-50">다시 고르기</button>
                    </div>
                  ) : null;
                  return (
                    <div className="mt-2 px-3 py-2 bg-amber-950/50 border border-amber-600 rounded-pill">
                      {/* 4.25-01 (검수사 2026-10-14 «뭔가 확인이 안될떄는 터미널의 규격을 따릅니다»): 확인 전에는 터미널(EDI) 규격 — 앱 숫자·출력도 그것으로 센다. */}
                      <div className="text-xs font-black text-amber-200">{isoOtHeightConflict(srcs) ? '⚠ 점검요망 — 오픈탑 높이가 자료마다 다릅니다' : '⚠ 규격이 자료마다 다릅니다'}{srcs.some(x => x.k === 'edi') ? ` — 터미널(EDI) ${srcs.find(x => x.k === 'edi').spec} 을 따릅니다` : ' — 미확정'}</div>{/* 4.27-01 검수사 2026-10-15 14:31 «점검요망이라고 표기» */}
                      <div className="text-xxs text-amber-300/90 mt-0.5 leading-snug">{srcs.some(x => x.k === 'edi') ? '실물이 다르면 맞는 것을 누르세요.' : '실물을 보고 맞는 것을 누르세요.'}</div>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {srcs.map(x => (
                          <button key={x.k} onClick={() => pickIso(x)} disabled={isoBusy}
                            className="px-2 py-1 rounded bg-ink-800 border border-amber-600 text-2xs mono font-bold text-amber-200 active:bg-amber-900 disabled:opacity-50">
                            {x.name} <span className="text-dim-100">{x.spec}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })()}
                {/* M3.6: 알 수 없는 ISO 표기 → 사진 보고 강력 유도 */}
                {isUnknownIso(c.iso) && (
                  <div className="mt-2 px-3 py-2 bg-red-950/50 border-2 border-red-600 rounded-pill animate-pulse">
                    <div className="flex items-start gap-2">
                      <span className="text-xl">⚠️</span>
                      <div className="flex-1">
                        <div className="text-xs font-black text-red-200">알 수 없는 규격 표기</div>
                        <div className="text-xxs text-red-300 mt-0.5">
                          "{c.iso}"는 처음 보는 표기입니다. 실물 사진 촬영 + 1항사 확인 부탁드립니다.
                        </div>
                        <button onClick={() => setPhotoMode('damage')}
                          className="mt-2 w-full py-2 bg-red-700 hover:bg-red-600 text-white rounded text-xs font-bold flex items-center justify-center gap-1">
                          📷 사진 촬영하기
                        </button>
                        {/* V9.21-01: 터미널 정보서비스 교차 확인 — 컨번호 자동 복사 후 조회창 (사용자 워크플로 실측) */}
                        <button onClick={async () => {
                          try { await navigator.clipboard.writeText(c.cn); } catch { /* 클립보드 실패 무해 */ }
                          window.open('https://pnct.co.kr/infoservice/index.html', '_blank');
                          alert(`컨번호 ${c.cn} 복사됨 — 터미널 조회창의 Container No에 붙여넣으세요`);
                        }}
                          className="mt-1.5 w-full py-2 bg-sky-800 hover:bg-sky-700 text-sky-50 rounded text-xs font-bold flex items-center justify-center gap-1">
                          🔎 터미널 조회 (컨번호 복사됨)
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="text-2xs text-amber-300 mb-2">
                  실물에 맞는 규격을 선택하세요. 검수원이 본 실물이 정답입니다.
                </div>
                <div className="grid grid-cols-1 gap-1 max-h-72 overflow-y-auto">
                  {ISO_OPTIONS.map(opt => (
                    <button key={opt.iso}
                      onClick={() => handleChangeIso(opt.iso)}
                      className={`px-3 py-2 rounded text-left text-xs font-bold border ${
                        c.iso === opt.iso
                          ? 'bg-amber-900/40 border-amber-500 text-amber-200'
                          : 'bg-ink-800 border-line hover:bg-ink-750 text-dim-100'
                      }`}>
                      <div className="flex items-center justify-between">
                        <span className="mono">{opt.iso}</span>
                        <span className="text-2xs text-dim-300">{opt.label}</span>
                      </div>
                    </button>
                  ))}
                </div>
                <button onClick={() => setEditingIso(false)}
                  className="w-full mt-2 py-2 bg-ink-750 hover:bg-ink-700 text-dim-200 rounded text-xs font-bold">
                  취소
                </button>
              </div>
            )}
          </div>

          {/* M3.5.4-fix3: 리퍼 온도 수정 (리퍼인 경우만 표시) */}
          {isReefer && (
            <div className={`mb-3 rounded p-2 ${editingTmp ? 'bg-cyan-900/20 border border-cyan-700/40' : ''}`}>
              <div className="text-2xs text-dim-400 font-bold uppercase mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Snowflake className="w-3 h-3 text-cyan-400"/>리퍼 온도
                </span>
                {!editingTmp && (
                  <button onClick={() => { setTmpVal(c.tmp || ''); setEditingTmp(true); }}
                    className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 text-2xs">
                    <Edit3 className="w-3 h-3"/>{c.tmp_missing || !c.tmp ? '온도 입력' : '수정'}
                  </button>
                )}
              </div>
              {!editingTmp ? (
                <div className="flex items-center gap-2">
                  {c.mkcon ? (
                    /* V9.23: 제작컨테이너 — 컨 자체가 상품(빈 컨). 온도 없음 정상 */
                    <span className="text-sm font-bold text-purple-300">🏭 제작컨테이너 (컨 자체가 상품 — 온도 없음 정상)</span>
                  ) : c.rfdry ? (
                    /* V9.20-03: 리퍼드라이(넌플러그) — 선사 요청으로 전원 안 꽂는 리퍼. 온도 없음 정상 */
                    <span className="text-sm font-bold text-teal-300">🔌 리퍼드라이 (넌플러그 — 온도 없음 정상)</span>
                  ) : _luggC && !(c.tmp && !c.tmp_missing) ? (
                    /* 3.70-01: 수화물 — 온도 대상이 아니다(검수사 2026-09-30, 판정은 utils.reeferTempExempt 한 벌) */
                    <span className="text-sm font-bold text-violet-300">🧳 수화물 (온도 대상 아님)</span>
                  ) : c.tmp && !c.tmp_missing ? (
                    <span className="text-base font-bold mono text-cyan-200">{degText(c.tmp)}</span>
                  ) : c.fe === 'E' ? (
                    /* M3.75: 엠티 리퍼는 온도 없는 게 정상 */
                    <span className="text-sm font-bold text-cyan-400/80">엠티 리퍼 (온도 표시 정상)</span>
                  ) : (
                    <span className="text-sm font-bold text-red-300 animate-pulse">⚠️ 자료에 설정온도 없음 — 현장에서 확인해 입력하세요</span>
                  )}
                  {/* V9.57(I10): c.tmp_orig → 폴백 조회값(tmpOrigShow) — 병합 누락으로 안 뜨던 표기 복원 */}
                  {tmpOrigShow !== undefined && tmpOrigShow !== c.tmp && (
                    <span className="text-2xs text-amber-400 mono">원본: {tmpOrigShow || '(없음)'} → 수정됨</span>
                  )}
                  {/* 3.70-01: 수화물은 이미 온도 대상이 아니다 — 두 지정 단추를 감춘다(EDI 에 없는 수화물에 누르면 fbUpdateRecordField 가
                      ediContainers 에 그 컨을 새로 만들어 양하 EDI 대수에 수화물이 섞인다 — 수화물은 양하 개수에 안 든다, 검수사 확정 1.52) */}
                  {!_luggC && (<>
                  {/* V9.20-03: 리퍼드라이 토글 — 선사 요청(넌플러그) 반영. 경고·사진 대상에서 빠진다 */}
                  <button
                    onClick={async () => {
                      if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
                      const nv = !c.rfdry;
                      if (!window.confirm(nv ? '이 리퍼를 리퍼드라이(넌플러그)로 지정할까요?\n온도 경고·풀리퍼 사진 대상에서 제외됩니다.' : '리퍼드라이 지정을 해제할까요?')) return;
                      await fbUpdateRecordField(voyageKey, mode, c.cn, 'rfdry', nv, inspector);
                      c.rfdry = nv;   // 즉시 반영 (RTDB 구독이 곧 덮어씀)
                    }}
                    className={`ml-auto text-2xs px-2 py-1 rounded font-bold border ${c.rfdry ? 'bg-teal-900 border-teal-500 text-teal-200' : 'bg-ink-800 border-line-strong text-dim-300'}`}>
                    {c.rfdry ? '드라이 해제' : '리퍼드라이 지정'}
                  </button>
                  {/* V9.23: 제작컨테이너 토글 — 컨 자체가 상품(빈 컨). 리퍼드라이와 별도 분류 (사용자 확정 2026-07-29) */}
                  <button
                    onClick={async () => {
                      if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
                      const nv = !c.mkcon;
                      if (!window.confirm(nv ? '이 컨테이너를 제작컨테이너(컨 자체가 상품·빈 컨)로 지정할까요?\n온도 경고·풀리퍼 사진 대상에서 제외됩니다.' : '제작컨테이너 지정을 해제할까요?')) return;
                      await fbUpdateRecordField(voyageKey, mode, c.cn, 'mkcon', nv, inspector);
                      c.mkcon = nv;   // 즉시 반영 (RTDB 구독이 곧 덮어씀)
                    }}
                    className={`text-2xs px-2 py-1 rounded font-bold border ${c.mkcon ? 'bg-purple-900 border-purple-500 text-purple-200' : 'bg-ink-800 border-line-strong text-dim-300'}`}>
                    {c.mkcon ? '제작컨 해제' : '제작컨 지정'}
                  </button>
                  </>)}
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="text-2xs text-cyan-300">
                    실물 온도계를 보고 입력하세요. 빈칸 = 미입력 처리.
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={tmpVal}
                      onChange={e => setTmpVal(e.target.value)}
                      placeholder="예: -18, 4.5, 0"
                      className="flex-1 bg-ink-800 border border-line-strong rounded px-3 py-2 text-base font-bold text-cyan-100 focus:outline-none focus:border-cyan-400 mono"
                      autoFocus
                    />
                    <span className="text-dim-300 text-sm font-bold">°C</span>
                  </div>
                  {/* 빠른 선택 버튼 */}
                  <div className="grid grid-cols-5 gap-1">
                    {['-25', '-18', '-15', '0', '4'].map(t => (
                      <button key={t} onClick={() => setTmpVal(t)}
                        className="py-1.5 bg-ink-800 hover:bg-cyan-900/40 border border-line rounded text-xs font-bold text-dim-100 mono">
                        {t}°
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => setEditingTmp(false)}
                      className="py-2 bg-ink-750 hover:bg-ink-700 text-dim-200 rounded text-xs font-bold">
                      취소
                    </button>
                    <button onClick={handleSaveTmp}
                      className="py-2 bg-cyan-700 hover:bg-cyan-600 text-white rounded text-xs font-bold">
                      💾 저장
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* M3.5.5: 엠티 실 부착/확인 (sealMode 있을 때만) */}
          {/* M4.9b: verify 모드 단순화 — TNJP/RZOR 등 verify 선박에서는
              경고 깜빡임 / 리씰·틀린실 라디오 강제 선택 제거.
              실 입력만 받고, 수정 이력은 자동 저장 (eseal_history),
              수정된 것만 별도 "엠티 수정 리포트"로 출력 가능 */}
          {sealMode && (
            <div className={`mb-3 rounded p-2 ${
              editingEseal
                ? (sealMode === 'attach' ? 'bg-red-900/20 border border-red-700/40' : 'bg-cyan-900/20 border border-cyan-700/40')
                : (sealMode === 'attach' && !c.eseal ? 'bg-red-950/30 border-2 border-red-600 animate-pulse' : '')
            }`}>
              <div className="text-2xs text-dim-400 font-bold uppercase mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Lock className={`w-3 h-3 ${sealMode === 'attach' ? 'text-red-400' : 'text-cyan-400'}`}/>
                  엠티 실 {sealMode === 'attach' ? '부착 (작업 필요)' : '표기'}
                </span>
                {!editingEseal && (
                  <span className="flex items-center gap-2">
                    {c.eseal && (
                      <button onClick={handleClearEseal}
                        className="hover:opacity-80 text-2xs text-rose-400 hover:text-rose-300">
                        삭제
                      </button>
                    )}
                    <button onClick={() => { setEsealVal(c.eseal || ''); setEditingEseal(true); }}
                      className={`hover:opacity-80 flex items-center gap-1 text-2xs ${
                        sealMode === 'attach' ? 'text-red-300' : 'text-cyan-400'
                      }`}>
                      <Edit3 className="w-3 h-3"/>{c.eseal ? '수정' : '실번호 입력'}
                    </button>
                  </span>
                )}
              </div>
              {!editingEseal ? (
                <div className="space-y-1">
                  {/* 기본 엠티실번호 */}
                  {c.eseal ? (
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-base font-bold mono ${sealMode === 'attach' ? 'text-red-200' : 'text-cyan-200'}`}>
                        🔒 {c.eseal}
                      </span>
                      {c.eseal_by && (
                        <span className="text-2xs text-dim-300">
                          ({c.eseal_by}, {c.eseal_at ? new Date(c.eseal_at).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''})
                        </span>
                      )}
                      {/* M4.9b: 수정 이력 있으면 작은 표시 (경고 아님, 단순 정보) */}
                      {Array.isArray(c.eseal_history) && c.eseal_history.length > 0 && (
                        <span className="text-2xs text-dim-400 font-bold">
                          (수정 {c.eseal_history.length}회)
                        </span>
                      )}
                    </div>
                  ) : (
                    /* M4.9b: verify 모드는 깜빡 경고 제거. attach만 깜빡임 (실제 부착 작업 필요) */
                    sealMode === 'attach' ? (
                      <span className="text-sm font-bold animate-pulse text-red-300">
                        ⚠️ 실 부착 필요
                      </span>
                    ) : (
                      <span className="text-sm text-dim-300">
                        실번호 미입력
                      </span>
                    )
                  )}
                  {/* M4.9b: verify 모드의 옛 틀린실/리씰 표시는 호환 위해 유지 (이미 저장된 데이터 있을 수 있음) */}
                  {c.eseal_wrong && (
                    <div className="flex items-center gap-2 mt-1 px-2 py-1 bg-amber-950/40 border border-amber-700/40 rounded">
                      <span className="text-2xs text-amber-400 font-bold">⚠️ 실오류</span>
                      <span className="text-sm font-bold mono text-amber-200">{c.eseal_wrong}</span>
                      <button onClick={handleClearEsealWrong}
                        className="ml-auto text-2xs text-amber-400 hover:text-amber-200">삭제</button>
                    </div>
                  )}
                  {c.reseal && (
                    <div className="flex items-center gap-2 mt-1 px-2 py-1 bg-purple-950/40 border border-purple-700/40 rounded">
                      <span className="text-2xs text-purple-400 font-bold">🔄 리씰</span>
                      <span className="text-sm font-bold mono text-purple-200">{c.reseal}</span>
                      <button onClick={handleClearReseal}
                        className="ml-auto text-2xs text-purple-400 hover:text-purple-200">삭제</button>
                    </div>
                  )}

                  {/* M4.9b-fix: 실오류 / 리씰 액션 버튼 — 사용자 요청
                      - 실오류: 발견된 잘못된 번호를 별도 기록 (eseal_wrong)
                      - 리씰:   실 없거나 손상되어 새로 부착한 번호 (reseal) */}
                  {!editingEsealWrong && !editingReseal && (
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <button onClick={() => { setEsealWrongVal(''); setEditingEsealWrong(true); }}
                        className="py-1.5 bg-amber-900/40 hover:bg-amber-900/60 border border-amber-700/50 text-amber-200 rounded text-xs font-bold flex items-center justify-center gap-1">
                        ⚠️ 실오류 등록
                      </button>
                      <button onClick={() => { setResealVal(''); setEditingReseal(true); }}
                        className="py-1.5 bg-purple-900/40 hover:bg-purple-900/60 border border-purple-700/50 text-purple-200 rounded text-xs font-bold flex items-center justify-center gap-1">
                        🔄 리씰 등록
                      </button>
                    </div>
                  )}

                  {/* 실오류 입력 폼 */}
                  {editingEsealWrong && (
                    <div className="mt-2 p-2 bg-amber-950/30 border border-amber-700/50 rounded space-y-2">
                      <div className="text-2xs text-amber-300 font-bold">
                        ⚠️ 실오류 — 현장에서 발견한 실제 번호 입력 (계획 번호와 다름)
                      </div>
                      <input
                        type="text"
                        value={esealWrongVal}
                        onChange={e => setEsealWrongVal(e.target.value.toUpperCase())} {...NUM_INPUT_PROPS}
                        placeholder="실제 발견 실번호"
                        className="w-full bg-ink-800 border-2 border-amber-700 rounded px-3 py-2 text-base font-bold mono text-amber-100 focus:outline-none focus:border-amber-400"
                        autoFocus
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <button onClick={() => { setEditingEsealWrong(false); setEsealWrongVal(''); }}
                          className="py-2 bg-ink-750 text-dim-200 rounded text-xs font-bold">취소</button>
                        <button onClick={handleSaveEsealWrong}
                          className="py-2 bg-amber-700 hover:bg-amber-600 text-white rounded text-xs font-bold">저장</button>
                      </div>
                    </div>
                  )}

                  {/* 리씰 입력 폼 */}
                  {editingReseal && (
                    <div className="mt-2 p-2 bg-purple-950/30 border border-purple-700/50 rounded space-y-2">
                      <div className="text-2xs text-purple-300 font-bold">
                        🔄 리씰 — 실이 없거나 손상되어 새로 부착한 실번호 입력
                      </div>
                      <input
                        type="text"
                        value={resealVal}
                        onChange={e => setResealVal(e.target.value.toUpperCase())} {...NUM_INPUT_PROPS}
                        placeholder="새로 부착한 실번호"
                        className="w-full bg-ink-800 border-2 border-purple-700 rounded px-3 py-2 text-base font-bold mono text-purple-100 focus:outline-none focus:border-purple-400"
                        autoFocus
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <button onClick={() => { setEditingReseal(false); setResealVal(''); }}
                          className="py-2 bg-ink-750 text-dim-200 rounded text-xs font-bold">취소</button>
                        <button onClick={handleSaveReseal}
                          className="py-2 bg-purple-700 hover:bg-purple-600 text-white rounded text-xs font-bold">저장</button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <div className={`text-2xs ${sealMode === 'attach' ? 'text-red-300' : 'text-cyan-300'}`}>
                    {sealMode === 'attach'
                      ? '실 부착 후 실번호를 입력하세요. POD: ' + (c.pod || '?')
                      : (c.eseal
                          ? '기존: ' + c.eseal + ' → 새 번호 입력 (이력 자동 기록)'
                          : '엠티에 부착된 실번호를 입력하세요')}
                  </div>
                  <input
                    type="text"
                    value={esealVal}
                    onChange={e => setEsealVal(e.target.value.toUpperCase())} {...NUM_INPUT_PROPS}
                    placeholder="실번호 (예: ABC1234)"
                    className={`w-full bg-ink-800 border-2 rounded px-3 py-2 text-base font-bold mono focus:outline-none ${
                      sealMode === 'attach'
                        ? 'border-red-700 text-red-100 focus:border-red-400'
                        : 'border-cyan-700 text-cyan-100 focus:border-cyan-400'
                    }`}
                    autoFocus
                  />
                  {/* M4.9b: 라디오 강제 선택 제거 — 단순 덮어쓰기, 이력 자동 저장 */}
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => setEditingEseal(false)}
                      className="py-2 bg-ink-750 hover:bg-ink-700 text-dim-200 rounded text-xs font-bold">
                      취소
                    </button>
                    <button onClick={handleSaveEseal}
                      className={`py-2 rounded text-xs font-bold text-white ${
                        sealMode === 'attach' ? 'bg-red-700 hover:bg-red-600' : 'bg-cyan-700 hover:bg-cyan-600'
                      }`}>
                      저장
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 나머지 필드 */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Field label="F/E" value={c.fe || '-'} highlight={c.fe === 'F' ? 'rose' : ''}/>
            <Field label="무게" value={c.wt > 0 ? formatWt(c.wt) : '-'}/>
            <Field label="검수업체" value={c.op || '-'} mono/>
            <Field label="POL" value={c.pol || '-'} mono/>
            <Field label="POD" value={c.pod || '-'} mono/>
    {/*  ★ 2.77 (검수사 확정 «앱의 판단도 틀리다고는 할수없습니다. 컨테이너 상세화면엔
         분명히 목적지가 평택이 아니었으니»): 자료가 서로 다르면 **둘 다** 보인다.
         한쪽만 보이면 «앱이 틀렸다» 로 읽히지만 사실은 EDI 와 양하리스트가 다른 것이다.
         ⚠ 판정은 리스트가 기본이다(2.76) — 여기는 보여 주기만 한다. */}
    {!!c._podList && c._podList !== (c.pod || '').toUpperCase() && (
      <Field label="리스트 POD" value={c._podList} mono highlight="amber"/>
    )}
            {/*  ★ 3.53 — **POD 확정.** 자료가 갈리면 후보 둘을 보여 주고 고르게 한다(검수사·수석만).
                 ⚠ 규격 확정과 달리 이것은 **대수를 바꾼다** — 확정하면 그 컨이 평택분이 되어
                   마감텔리·검수 리스트·VGM·별첨·현황·미르가 한 대씩 같이 움직인다.
                 ⚠ 화면 게이트는 보조다. 진짜 문지기는 `firebase.js` 의 `assertChief` 다(3.51 교훈 — 화면만
                   막으면 옆길로 들어온다). 일반 검수원에게는 단추가 아예 안 보인다. */}
            {(() => {
              //  ⚠ `records` 가 안 왔거나 섹션이 비었을 때를 대비해 **병합된 컨 자신**에서도 꺼낸다
              //    (`_podList` 는 2.77 이 만드는 리스트 POD, 확정 표식은 ALLOWED_LIST_FIELDS 로 실려 온다).
              const _pr = (records && (records[c.cn] || records[String(c.cn || '').toUpperCase()]))
                || (c._podList ? { pod: c._podList, pod_pick: c.pod_pick, pod_pick_label: c.pod_pick_label, pod_picked_by: c.pod_picked_by } : null);
              const _srcs = podConflictOf(c._podEdi || c.pod, _pr);
              if (!_srcs) {
                return (_pr && _pr.pod_pick) ? (
                  <div className="col-span-2 mt-1 text-2xs text-emerald-400 flex items-center gap-1.5 flex-wrap" data-pod-pick="done">
                    <span>POD 확정 — {_pr.pod_pick === 'edi' ? 'EDI' : '리스트'} 것 {_pr.pod_pick_label || ''}{_pr.pod_picked_by ? ` (${_pr.pod_picked_by})` : ''}</span>
                    {podCan && (
                      <button onClick={clearPickPod} disabled={podBusy} data-pod-clear="1"
                        className="px-1.5 py-0.5 rounded bg-ink-800 border border-line text-3xs text-dim-300 disabled:opacity-50">다시 고르기</button>
                    )}
                  </div>
                ) : null;
              }
              if (!podCan) {
                return (
                  <div className="col-span-2 mt-1 px-3 py-2 bg-ink-900 border border-amber-800 rounded-pill text-2xs text-amber-200/90" data-pod-pick="locked">
                    ⚠ 목적지가 자료마다 다릅니다 — {_srcs.map(x => `${x.name} ${x.label}`).join(' · ')}. 🔒 확정은 수석·검수사만 합니다.
                  </div>
                );
              }
              return (
                <div className="col-span-2 mt-1 px-3 py-2 bg-amber-950/50 border border-amber-600 rounded-pill" data-pod-pick="ask">
                  <div className="text-xs font-black text-amber-200">⚠ 목적지(POD)가 자료마다 다릅니다 — 미확정</div>
                  <div className="text-xxs text-amber-300/90 mt-0.5 leading-snug">고르면 <b>평택분 대수가 바뀝니다</b>(마감텔리·홈 카드·수석 보드·자료검증이 같이 움직입니다). 맞는 것을 누르세요.</div>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {_srcs.map(x => (
                      <button key={x.k} onClick={() => pickPod(x)} disabled={podBusy} data-pod-src={x.k}
                        className="px-2 py-1 rounded bg-ink-800 border border-amber-600 text-2xs mono font-bold text-amber-200 active:bg-amber-900 disabled:opacity-50">
                        {x.name} <span className="text-dim-100">{x.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}
            {c.npod && <Field label="환적(76)" value={c.npod} mono/>}
            {/* M5.79: LOC+83 환적항 + LOC+97/98 최종 목적지 */}
            {c.tspot && c.tspot !== c.pod && (
              <Field label="환적항(83)" value={c.tspot} mono highlight="amber"/>
            )}
            {c.fpod && c.fpod !== c.pod && c.fpod !== c.tspot && (
              <Field label="최종지(97)" value={c.fpod} mono highlight="purple"/>
            )}
          </div>
          {/*  ★ 4.48 — 선사 지시 «본선 잔류»(평택에서 안 내림) — 양하에서만. 있으면 POD 변경 내용을 보이고, 없으면 수석·검수사에게 넣는 단추. */}
          {mode === 'discharge' && c.cn && !String(c.cn).startsWith('_') && (() => {
            const _k0 = keepLocal !== undefined ? keepLocal : (c._keep || null);
            const _k = _k0 && !_k0.cleared ? _k0 : null;   // 풀린 지시는 없는 것과 같다(다시 넣을 수 있다)
            //  ★ 4.53 — 선적 EDI 에 실려 확정된 본선 잔류(c._keepConf — 양하 EDI 자리 → 선적 EDI 자리) 이거나, 선사 시프팅 목록에 올라 확정 시프팅(c._shift)이 된 지시 컨은 «예정»이 아니다.
            //    행 표식이 없는 자리(수석 보드·작업 화면)에서 열어도 확정 시프팅 행이면 같은 말을 한다.
            if (_k && (c._keepConf || c._shift)) return (
              <div className="mt-2 px-3 py-2 bg-blue-950/40 border border-blue-600 rounded-pill" data-keep-conf="1">
                <div className="text-xs font-black text-blue-200">🔵 선사 지시 — 본선 잔류 확정(평택에서 안 내림 · 시프팅 대상)</div>
                <div className="text-xxs text-blue-100/90 mt-0.5 leading-snug" data-keep-pod={_k.pod}>
                  POD 변경 {(_k.pod_orig || c.pod || '?')} → {_k.pod}{_k.mailAt ? ` · 선사 메일 ${_k.mailAt}` : ''}{_k.src === 'mail' ? ' · 수집기(메일)' : _k.by ? ` · ${_k.by}` : ''}
                </div>
                {c._keepConf && c._keepConf.from && c._keepConf.to && (
                  <div className="text-xxs text-blue-100/90 mt-0.5 leading-snug" data-keep-conf-pos={`${c._keepConf.from}>${c._keepConf.to}`}>
                    선적 EDI 에 실림 — 자리 {fmtShiftPos(c._keepConf.from)} → {fmtShiftPos(c._keepConf.to)}
                  </div>
                )}
                {_k.note && <div className="text-3xs text-blue-100/70 mt-0.5 break-words">«{_k.note}»</div>}
                <div className="text-3xs text-blue-200/80 mt-0.5 leading-snug">확정입니다 — 평택 양하 대수에서 빠지고 ◆ 시프팅으로 셉니다(내림·실음). 선사 시프팅 목록·EDI 수정본이 오면 그 자료대로 바뀝니다.</div>
                {podCan && (
                  <button onClick={clearKeep} disabled={keepBusy} data-keep-clear="1"
                    className="mt-1 px-2 py-0.5 rounded bg-ink-800 border border-line text-3xs text-dim-300 disabled:opacity-50">{keepBusy ? '푸는 중…' : '지시 풀기'}</button>
                )}
                {keepErr && <div className="text-3xs text-rose-300 mt-0.5">{keepErr}</div>}
              </div>
            );
            if (_k) return (
              <div className="mt-2 px-3 py-2 bg-yellow-950/40 border border-yellow-600 rounded-pill" data-keep="1">
                <div className="text-xs font-black text-yellow-200">🟡 선사 지시 — 본선 잔류 예정(평택에서 안 내림 · 확정 아님)</div>
                <div className="text-xxs text-yellow-100/90 mt-0.5 leading-snug" data-keep-pod={_k.pod}>
                  POD 변경 {(_k.pod_orig || c.pod || '?')} → {_k.pod}{_k.mailAt ? ` · 선사 메일 ${_k.mailAt}` : ''}{_k.src === 'mail' ? ' · 수집기(메일)' : _k.by ? ` · ${_k.by}` : ''}
                </div>
                {_k.note && <div className="text-3xs text-yellow-100/70 mt-0.5 break-words">«{_k.note}»</div>}
                <div className="text-3xs text-yellow-200/80 mt-0.5 leading-snug">예정입니다 — 평택 양하 대수는 자료(EDI·리스트)대로 셉니다. 양하 EDI·리스트 수정본이 오면 그 자료대로 바뀝니다. 이 컨 아래 평택 컨을 내리려면 들어냈다 다시 실어야 하면 양하/선적 PLAN·베이뷰에 노란 ◆(시프팅 예보)로 보입니다. 플래너가 시프팅으로 확정하면 파란 ◆ 로 바뀝니다.</div>
                {podCan && (
                  <button onClick={clearKeep} disabled={keepBusy} data-keep-clear="1"
                    className="mt-1 px-2 py-0.5 rounded bg-ink-800 border border-line text-3xs text-dim-300 disabled:opacity-50">{keepBusy ? '푸는 중…' : '지시 풀기'}</button>
                )}
                {keepErr && <div className="text-3xs text-rose-300 mt-0.5">{keepErr}</div>}
              </div>
            );
            if (!podCan) return keepErr ? <div className="mt-2 text-3xs text-rose-300">{keepErr}</div> : null;
            if (!keepOpen) return (
              <div className="mt-2">
                <button onClick={() => { setKeepOpen(true); setKeepErr(''); }} data-keep-open="1"
                  className="px-2 py-1 rounded bg-ink-800 border border-line text-2xs font-bold text-dim-300">＋ 본선 잔류 지시 넣기 (선사 메일을 받았을 때만)</button>
                {keepErr && <div className="text-3xs text-rose-300 mt-0.5">{keepErr}</div>}
              </div>
            );
            return (
              <div className="mt-2 px-3 py-2 bg-ink-900 border border-yellow-700/60 rounded-pill" data-keep-form="1">
                <div className="text-xs font-black text-yellow-200">🟡 선사 지시 · 본선 잔류 — 평택에서 내리지 않는 컨</div>
                <div className="text-3xs text-dim-300 mt-0.5 leading-snug">선사 메일(예 «Pls keep below cntrs onboard for CNDAI discharge»)대로 넣습니다. 예정으로 남고(평택 양하 대수는 자료대로), 아래 평택 컨을 막으면 시프팅 예보(노란 ◆)가 됩니다.</div>
                <div className="grid grid-cols-2 gap-1.5 mt-1.5">
                  <input value={keepPod} onChange={(e) => setKeepPod(e.target.value.toUpperCase())} placeholder="양하항 (예 CNDAI)" data-keep-pod-input="1"
                    className="px-2 py-1 rounded bg-ink-800 border border-line text-xs mono text-dim-100"/>
                  <input value={keepMail} onChange={(e) => setKeepMail(e.target.value)} placeholder="메일 시각 (예 10-24 12:49)" data-keep-mail-input="1"
                    className="px-2 py-1 rounded bg-ink-800 border border-line text-xs text-dim-100"/>
                  <input value={keepNote} onChange={(e) => setKeepNote(e.target.value)} placeholder="메일 한 줄(선택)" data-keep-note-input="1"
                    className="col-span-2 px-2 py-1 rounded bg-ink-800 border border-line text-xs text-dim-100"/>
                </div>
                <div className="flex gap-1.5 mt-1.5">
                  <button onClick={saveKeep} disabled={keepBusy || !keepPod.trim()} data-keep-save="1"
                    className="flex-1 px-2 py-1 rounded bg-yellow-700 text-ink-950 text-2xs font-black disabled:opacity-50">{keepBusy ? '저장 중…' : '저장'}</button>
                  <button onClick={() => { setKeepOpen(false); setKeepErr(''); }} disabled={keepBusy}
                    className="px-2 py-1 rounded bg-ink-800 border border-line text-2xs text-dim-300 disabled:opacity-50">취소</button>
                </div>
                {keepErr && <div className="text-3xs text-rose-300 mt-1">{keepErr}</div>}
              </div>
            );
          })()}
          {/*  ★ 4.82 — 검수사 수동 시프팅 표기 — 양하에서만. 표기된 컨은 근거 한 줄과 풀기 단추, 아직 시프팅이 아닌 컨은 수석·검수사에게 «＋ 시프팅 표기» 단추. */}
          {mode === 'discharge' && c.cn && !String(c.cn).startsWith('_') && mfnVoyage && (() => {
            const fmtAt = (ms) => { if (!ms) return ''; const d = new Date(ms); const z = (n) => String(n).padStart(2, '0'); return `${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`; };
            if (smEntry && smEntry._manual) return (
              <div className="mt-2 px-3 py-2 bg-blue-950/40 border border-blue-600 rounded-pill" data-shift-manual="1">
                <div className="text-xs font-black text-blue-200">🔵 시프팅 대상 — 검수사 수기 표기 ({smEntry._manualBy || '?'}{smEntry._manualAt ? ` · ${fmtAt(smEntry._manualAt)}` : ''})</div>
                <div className="text-xxs text-blue-100/90 mt-0.5 leading-snug" data-shift-manual-pos={`${smEntry.from}>${smEntry.to}`}>
                  자리 {fmtShiftPos(smEntry.from)} → {fmtShiftPos(smEntry.to)}
                </div>
                {smEntry._manualNote && <div className="text-3xs text-blue-100/70 mt-0.5 break-words">«{smEntry._manualNote}»</div>}
                {smEntry._toConflict && (
                  <div className="text-xxs text-amber-200 mt-0.5 leading-snug" data-shift-manual-conflict="1">표기 {fmtShiftPos(smEntry._toConflict)} / 선적 EDI {fmtShiftPos(smEntry.to)} — 선적 EDI 자리를 따릅니다.</div>
                )}
                {smEntry._toUnconfirmed && (
                  <div className="text-xxs text-amber-200 mt-0.5 leading-snug" data-shift-manual-unconf="1">선적 EDI 에 아직 없음 — 표기한 자리로 셉니다.</div>
                )}
                <div className="text-3xs text-blue-200/80 mt-0.5 leading-snug">평택 양하 대수에서 빠지고 시프팅(내림·실음)으로 셉니다. 선적 EDI 가 오면 그 자리가 이깁니다. 선사 서류가 오면 서류가 이깁니다.</div>
                {podCan && (
                  <button onClick={clearSm} disabled={smBusy} data-shift-manual-clear="1"
                    className="mt-1 px-2 py-0.5 rounded bg-ink-800 border border-line text-3xs text-dim-300 disabled:opacity-50">{smBusy ? '푸는 중…' : '표기 풀기'}</button>
                )}
                {smErr && <div className="text-3xs text-rose-300 mt-0.5">{smErr}</div>}
              </div>
            );
            if (smEntry || c._shift || c._keep || keepLocal) return null;   // 이미 시프팅(서류·EDI 대조·본선 잔류)이거나 선사 지시가 있는 컨은 표기 대상이 아니다
            if (!podCan) return null;
            if (!smOpen) return (
              <div className="mt-2">
                <button onClick={() => { setSmOpen(true); setSmErr(''); }} data-shift-manual-open="1"
                  className="px-2 py-1 rounded bg-ink-800 border border-line text-2xs font-bold text-dim-300">＋ 시프팅 표기 (리스트에 없는 시프팅 컨)</button>
                {smErr && <div className="text-3xs text-rose-300 mt-0.5">{smErr}</div>}
              </div>
            );
            return (
              <div className="mt-2 px-3 py-2 bg-ink-900 border border-blue-700/60 rounded-pill" data-shift-manual-form="1">
                <div className="text-xs font-black text-blue-200">🔵 시프팅 표기 — 평택에서 내리지 않고 본선 안에서 옮기는 컨</div>
                <div className="text-3xs text-dim-300 mt-0.5 leading-snug">지금 자리는 양하 EDI 자리입니다. 옮겨 갈 베이·열·단을 적으면 평택 양하 대수에서 빠지고 시프팅으로 셉니다. 선적 EDI 가 오면 그 자리와 맞춰 봅니다.</div>
                <div className="text-xxs text-dim-100 mt-1" data-shift-manual-from={smFrom}>지금 자리 {smFrom ? fmtShiftPos(smFrom) : '읽지 못함'}</div>
                <div className="grid grid-cols-3 gap-1.5 mt-1.5">
                  <input value={smBay} onChange={(e) => setSmBay(e.target.value)} placeholder="베이 (예 2)" inputMode="numeric" data-shift-manual-bay="1"
                    className="px-2 py-1 rounded bg-ink-800 border border-line text-xs mono text-dim-100"/>
                  <input value={smRow} onChange={(e) => setSmRow(e.target.value)} placeholder="열 (예 01)" inputMode="numeric" data-shift-manual-row="1"
                    className="px-2 py-1 rounded bg-ink-800 border border-line text-xs mono text-dim-100"/>
                  <input value={smTier} onChange={(e) => setSmTier(e.target.value)} placeholder="단 (예 04)" inputMode="numeric" data-shift-manual-tier="1"
                    className="px-2 py-1 rounded bg-ink-800 border border-line text-xs mono text-dim-100"/>
                  <input value={smNote} onChange={(e) => setSmNote(e.target.value)} placeholder="메모(선택)" data-shift-manual-note="1"
                    className="col-span-3 px-2 py-1 rounded bg-ink-800 border border-line text-xs text-dim-100"/>
                </div>
                {smTo && <div className="text-xxs text-blue-100/90 mt-1" data-shift-manual-to={smTo}>옮겨 갈 자리 {fmtShiftPos(smTo)}</div>}
                {smOcc.length > 0 && (
                  <div className="text-xxs text-amber-200 mt-0.5 leading-snug" data-shift-manual-occ="1">⚠ 그 자리에 이미 {smOcc.slice(0, 3).map((x) => `${x.cn}(${x.where})`).join(' · ')}{smOcc.length > 3 ? ` 외 ${smOcc.length - 3}대` : ''} 가 있습니다. 맞는 자리인지 확인하십시오.</div>
                )}
                <div className="flex gap-1.5 mt-1.5">
                  <button onClick={saveSm} disabled={smBusy || !smTo || !smFrom} data-shift-manual-save="1"
                    className="flex-1 px-2 py-1 rounded bg-blue-700 text-ink-950 text-2xs font-black disabled:opacity-50">{smBusy ? '저장 중…' : '저장'}</button>
                  <button onClick={() => { setSmOpen(false); setSmErr(''); }} disabled={smBusy}
                    className="px-2 py-1 rounded bg-ink-800 border border-line text-2xs text-dim-300 disabled:opacity-50">취소</button>
                </div>
                {smErr && <div className="text-3xs text-rose-300 mt-1">{smErr}</div>}
              </div>
            );
          })()}
          {/* M8.07: 품명(내용물) — 평소 숨김. 이상 발생 시 탭하여 확인. desc 있을 때만. */}
          {c.desc && (
            <div className="mt-2">
              <button
                onClick={() => setShowDesc(v => !v)}
                className="w-full flex items-center justify-between px-2 py-1.5 bg-ink-800/40 border border-line rounded text-xxs text-dim-300 font-bold"
              >
                <span>📦 내용물 {showDesc ? '숨기기' : '보기'}</span>
                <span>{showDesc ? '▲' : '▼'}</span>
              </button>
              {showDesc && (
                <div className="mt-1 px-2 py-2 bg-ink-900/60 border border-line/40 rounded text-xs2 text-dim-100 break-words whitespace-pre-wrap">
                  {c.desc}
                </div>
              )}
            </div>
          )}
          {/* M5.79: 2단 환적 경고 — POD를 거쳐 다시 환적되는 화물 */}
          {c.tspot && c.tspot !== c.pod && c.pod && (
            <div className="mt-2 px-2 py-1.5 bg-amber-950/40 border border-amber-700/40 rounded text-xxs text-amber-200 font-bold">
              🔁 2단 환적: <span className="mono">{c.pol}</span> → <span className="mono">{c.pod}</span> → <span className="mono">{c.tspot}</span>
              {c.fpod && c.fpod !== c.tspot && <> → <span className="mono">{c.fpod}</span></>}
            </div>
          )}
        </div>

        {/* 실번호 */}
        <div className={`px-4 py-3 border-b border-line ${sealError ? 'bg-red-950/30' : ''}`}>
          <div className="text-2xs text-dim-400 font-bold uppercase mb-1 flex items-center justify-between">
            <span>실번호 (Seal No)</span>
            {sealError && <span className="text-red-400 font-black">⚠ 실오류</span>}
          </div>
          {sealError && (
            <div className="bg-red-950/50 border border-red-700/50 rounded p-2 mb-2 text-xxs">
              <div className="text-red-300 font-bold mb-0.5">세관 신고 양식:</div>
              <div className="mono text-red-100">원실번호 <span className="font-black">{slOrig}</span> → 실제 <span className="font-black">{_sealK.unknown ? '(끝자리 확인)' : (_sealK.actual || c.sl)}</span></div>
            </div>
          )}
          {editingSeal ? (
            <div className="flex gap-2">
              <input type="text" value={sealVal}
                onChange={e => setSealVal(e.target.value.toUpperCase())} {...NUM_INPUT_PROPS}
                className="flex-1 bg-ink-800 border border-amber-500 rounded px-3 py-2 mono text-amber-200 focus:outline-none"
                autoFocus
                onKeyDown={e => e.key === 'Enter' && handleSaveSeal()}/>
              <button onClick={handleSaveSeal} className="px-3 py-2 bg-emerald-700 text-emerald-100 rounded font-bold">저장</button>
              <button onClick={() => { setEditingSeal(false); setSealVal(c.sl || ''); }} className="px-3 py-2 bg-ink-750 text-dim-200 rounded">취소</button>
            </div>
          ) : (
            <button onClick={() => setEditingSeal(true)} className="flex items-center gap-2 w-full text-left">
              {c.sl ? (
                <span className={`text-lg mono font-bold ${sealError ? 'text-red-300' : 'text-amber-200'}`}>{_sealK.mark ? <SealMarked mark={_sealK.mark} /> : _sealK.edited ? c.sl : (_sealK.big || c.sl)}</span>
              ) : c.fe === 'E' ? (
                // M3.88: 엠티는 실번호 없는 게 정상
                <span className="text-lg mono font-bold text-dim-200">📦 엠티 (실번호 없음)</span>
              ) : (
                <span className="text-lg mono font-bold text-dim-500 italic">미입력</span>
              )}
              <Edit3 className="w-4 h-4 text-dim-400"/>
            </button>
          )}
          {!editingSeal && <SealKnownLine c={c} className="mt-1" asWritten />}
          {slHistory.length > 0 && (
            <button onClick={() => setShowHistory(!showHistory)}
              className="mt-2 text-2xs text-dim-300 hover:text-dim-200 flex items-center gap-1">
              <History className="w-3 h-3"/>수정 이력 ({slHistory.length}회) {showHistory ? '▾' : '▸'}
            </button>
          )}
          {showHistory && slHistory.length > 0 && (
            <div className="mt-1.5 bg-ink-950 rounded p-2 space-y-1 text-2xs mono">
              {slHistory.map((h, i) => (
                <div key={i} className="text-dim-300">
                  <span className="text-dim-400">{new Date(h.at).toLocaleString('ko-KR', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
                  <span className="text-emerald-400 ml-1">[{h.by}]</span>
                  <span className="text-dim-500 ml-1">{h.from || '∅'}</span>
                  <span className="text-dim-400 mx-1">→</span>
                  <span className="text-dim-100">{h.to || '∅'}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* X-RAY 봉인 (양하 X-RAY 대상) */}
        {mode === 'discharge' && isXray && (
          <div className={`px-4 py-3 border-b border-line ${xSealError ? 'bg-red-950/30' : 'bg-purple-950/20'}`}>
            <div className="text-2xs text-purple-400 font-bold uppercase mb-1 flex items-center justify-between">
              <span>X-RAY 봉인 (세관 + 전자)</span>
              {xSealError && <span className="text-red-400 font-black">⚠ 확인</span>}
            </div>
            {xSealError && (
              <div className="bg-red-950/50 border border-red-700/50 rounded p-2 mb-2 text-xxs">
                <div className="text-red-300 font-bold mb-0.5">X-RAY 실 확인 (중복 · 앞 세 자리 · 자릿수만 알립니다):</div>
                <div className="mono text-red-100">{xSealCk.text}</div>
              </div>
            )}
            {editingXSeal ? (
              <div className="space-y-2">
                <div>
                  <label className="text-2xs text-purple-400">세관봉인</label>
                  <input type="text" value={xSealVal}
                    onChange={e => setXSealVal(e.target.value.toUpperCase())}
                    className="w-full bg-ink-800 border border-purple-500 rounded px-3 py-2 mono text-purple-200 focus:outline-none"
                    autoFocus/>
                </div>
                <div>
                  <label className="text-2xs text-cyan-400">전자봉인 (E-Seal)</label>
                  <input type="text" value={xEsealVal}
                    onChange={e => setXEsealVal(e.target.value.toUpperCase())}
                    className="w-full bg-ink-800 border border-cyan-600 rounded px-3 py-2 mono text-cyan-200 focus:outline-none"
                    onKeyDown={e => e.key === 'Enter' && handleSaveXSeal()}/>
                </div>
                {/*  2.39 봉인자 등록 — 체크해야 출력물에 이름이 찍힌다.
                     안 하면 봉인번호만 인쇄되고 봉인자 칸은 손글씨용 밑줄로 남는다. */}
                <label className="flex items-center gap-2 px-1 py-1.5 cursor-pointer select-none">
                  <input type="checkbox" checked={xRegister} onChange={(e) => { xRegTouched.current = true; setXRegister(e.target.checked); }}
                    className="w-4 h-4 accent-emerald-500"/>
                  <span className="text-xxs text-dim-200">
                    봉인자 등록 <span className="text-emerald-300 font-bold">{inspector || '(로그인 필요)'}</span>
                    <span className="text-dim-400"> — 지금 봉인을 달았으면 체크</span>
                  </span>
                </label>
                <div className="flex gap-2">
                  <button onClick={handleSaveXSeal} className="flex-1 px-3 py-2 bg-emerald-700 text-emerald-100 rounded font-bold">저장</button>
                  <button onClick={() => { setEditingXSeal(false); setXSealVal(xraySeal?.seal || ''); setXEsealVal(xraySeal?.eseal || ''); setXRegister(xRegisterInit); xRegTouched.current = false; }} className="px-3 py-2 bg-ink-750 text-dim-200 rounded">취소</button>
                </div>
              </div>
            ) : (
              <button onClick={() => { setEditingXSeal(true); setXSealVal(xraySeal?.seal || ''); setXEsealVal(xraySeal?.eseal || ''); setXRegister(xRegisterInit); xRegTouched.current = false; }} className="w-full text-left space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-2xs text-dim-400">세관:</span>
                  <span className={`text-base mono font-bold ${xSeal ? (xSealError ? 'text-red-300' : 'text-purple-200') : 'text-dim-500 italic'}`}>{xSeal || '미입력'}</span>
                  <Edit3 className="w-3.5 h-3.5 text-dim-400"/>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-2xs text-dim-400">전자:</span>
                  <span className={`text-base mono font-bold ${xraySeal?.eseal ? 'text-cyan-200' : 'text-dim-500 italic'}`}>{xraySeal?.eseal || '미입력'}</span>
                </div>
                {/*  2.39: 출력물에 찍힐 봉인자를 여기서 바로 확인한다. */}
                <div className="flex items-center gap-2">
                  <span className="text-2xs text-dim-400">봉인자:</span>
                  <span className={`text-base font-bold ${xraySealerOf(xraySeal, comp, voyageInfo) ? 'text-emerald-300' : 'text-dim-500 italic'}`}>
                    {xraySealerOf(xraySeal, comp, voyageInfo) || '미등록'}
                  </span>
                </div>
              </button>
            )}
            {xHistory.length > 0 && (
              <details className="mt-2">
                <summary className="text-2xs text-dim-300 cursor-pointer hover:text-dim-200">
                  <History className="w-3 h-3 inline mr-1"/>수정 이력 ({xHistory.length}회)
                </summary>
                <div className="mt-1.5 bg-ink-950 rounded p-2 space-y-1 text-2xs mono">
                  {xHistory.map((h, i) => (
                    <div key={i} className="text-dim-300">
                      <span className="text-dim-400">{new Date(h.at).toLocaleString('ko-KR', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
                      <span className="text-emerald-400 ml-1">[{h.by}]</span>
                      <div className="ml-3 text-3xs">
                        <span className="text-dim-500">세관: {h.from?.seal || '∅'}</span>
                        <span className="text-dim-400 mx-1">→</span>
                        <span className="text-purple-200">{h.to?.seal || '∅'}</span>
                      </div>
                      <div className="ml-3 text-3xs">
                        <span className="text-dim-500">전자: {h.from?.eseal || '∅'}</span>
                        <span className="text-dim-400 mx-1">→</span>
                        <span className="text-cyan-200">{h.to?.eseal || '∅'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>
        )}

        {c.bl && (
          <div className="px-4 py-3 border-b border-line">
            <div className="text-2xs text-dim-400 font-bold uppercase mb-1">B/L</div>
            <div className="mono text-sm text-dim-200">{c.bl}</div>
          </div>
        )}

        {/* 액션 */}
        <div className="sticky bottom-0 bg-ink-900 border-t border-line p-3 flex gap-2" style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))' }}>{/* 4.87-10: 아이폰 아래 막대에 단추가 가리지 않게(p-3 에 더한다) */}
          {/*  3.53: 통과화물에는 X-RAY 추가를 안 보인다. 종전엔 `_mode:'transit'` 컨이 빈 섹션을 봐서
               이 단추가 아예 안 떴는데, `cMode` 를 바로잡자 진짜 통과화물에도 보이게 됐다(재감사 지적 경5).
               누르면 통과화물이 `xrayList` 에 들어간다 — 되돌릴 수 있지만 애초에 안 보이는 것이 맞다. */}
          {mode === 'discharge' && canCompleteContainer(c, 'discharge', records, shiftCns) && (
            <button onClick={handleToggleXray}
              className={`px-4 py-3 rounded-pill font-bold text-sm ${
                isXray ? 'bg-purple-700 text-purple-100' : 'bg-ink-800 text-dim-200 hover:bg-ink-750'
              }`}>
              🔍 {isXray ? '해제' : '추가'}
            </button>
          )}
          <button onClick={handleComplete}
            className={`flex-1 py-3 rounded-pill font-black text-base ${
              isDone
                ? 'bg-rose-800 hover:bg-rose-700 text-rose-100'
                : 'bg-emerald-700 hover:bg-emerald-600 text-emerald-100'
            }`}>
            {isDone
              ? <><RotateCcw className="w-5 h-5 inline mr-1"/>{mode === 'discharge' ? '양하확인 취소' : '선적확인 취소'}</>
              : <><Check className="w-5 h-5 inline mr-1"/>{mode === 'discharge' ? '양하확인' : '선적확인'}</>
            }
          </button>
        </div>
      </div>

      {/* M3.5.6: 사진 보고 모달 */}
      {photoMode && (
        <PhotoReportModal
          open={!!photoMode}
          type={photoMode}
          c={c}
          voyageKey={voyageKey}
          voyage={{ info: voyageInfo, mode }}
          equipNo={getEquipNumber()}
          inspector={inspector || ''}
          onClose={() => setPhotoMode(null)}
        />
      )}

      {/* M4.9: ISO403 사진 촬영 모달 */}
      <ISO403PhotoModal
        open={iso403PhotoOpen}
        c={c}
        voyageKey={voyageKey}
        mode={mode}
        inspector={inspector}
        onClose={() => setIso403PhotoOpen(false)}
      />

      {/* M3.74: confirm() → ConfirmModal */}
      <ConfirmModal {...confirmState} />
      {/* TallyOne 1.53: 취소 갈래 고르기 (잘못 눌렀다 / 실렸는데 자리가 틀렸다) */}
      <ChoiceModal {...choiceState} />

      {/* M3.87: 위치 수정 모달 (선적 모드) */}
      <SlotLookupModal voyage={mfnVoyage} open={slotLookupOpen} base={c} voyageKey={voyageKey} voyageInfo={voyageInfo} inspector={inspector} allContainers={allContainers} mode={mode} records={records} shiftCns={shiftCns}
        onClose={() => setSlotLookupOpen(false)} onDone={() => { try { onClose?.(); } catch (e) { /* 닫기 실패는 화면만 */ } }} />
      <PositionEditModal
        open={showPosEdit}
        logTo={{ voyageKey, mode }}
        voyage={mfnVoyage}   /* 5.64: 키자리 */
        container={{ ...c, _comp: comp, _mode: c._mode || mode }}
        shipCode={voyageInfo?.vsl || String(voyageKey || '').split('_')[0]}   /* 4.26-02: «자료에 없는 자리» 물음이 베이매트릭스를 본다 */
        allContainers={allContainers}
        onClose={() => setShowPosEdit(false)}
        onSave={async (newBay, newRow, newTier, opts) => {
          if (!inspector) { alert('검수원을 먼저 선택하세요'); return { ok: false }; }
          // V8.71: 수동 위치 지정 — 밀려나는 컨은 미배정 (자동 재배정 금지)
          // V9.52: 자리 교환 — 밀려난 컨은 이 컨의 옛 자리로 (미배정 떠돌이 방지, 지침 현장 규칙)
          // TallyOne 1.54: `actualWork` 는 **시퀀스 여부가 아니다.** 자연어 탭의 자동/수동 모드에서 온 값이고,
          //   여기서는 "검수사가 손으로 자리를 정한다"는 뜻으로 넘긴다. 시퀀스 여부는 항차 속성(`info.seqFull`)이며
          //   firebase 가 그것으로 판정한다 — 앞선 판이 "자동=시퀀스"로 읽은 것은 틀렸다(검수사 정정 2026-08-12).
          //   `opts` 는 모달이 되물어 받아온 `{ seqConfirmed:true }` — 그대로 흘려보낸다(안 넘기면 조용한 실패).
          const result = await fbReassignContainerPosition(voyageKey, mode, c.cn, newBay, newRow, newTier, inspector, { actualWork: true, ...(opts || {}) });
          return result;
        }}
        bayPairs={posEditBayPairs}
        onSavePartner={async (cn, b2, r2, t2, opts) => fbReassignContainerPosition(voyageKey, mode, cn, b2, r2, t2, inspector, { actualWork: true, ...(opts || {}) })}   /* V9.52: 자리 교환 · 1.54: 시퀀스 확인 통과 */
        onCompleteBoth={async (cns) => {
          // 1.55: 트윈 둘 다 같은 갱(호기)으로 남긴다 — 한 번에 든 것이니 같은 갱이다.
          if (!canRecordWorkNow() && !(await askRecordSwitch('완료'))) return;   /* 5.26: 검수사 관리자면 그 자리 호기 창 */   // 3.51: 조회만은 보기만
          if (cns.length > 1) await fbCompleteContainersAtomic(voyageKey, mode, cns, inspector, getEquipNumber()); else for (const cn of cns) await fbCompleteContainer(voyageKey, mode, cn, inspector, 'normal', '', getEquipNumber());   // 4.86-02: 여러 대는 한 번의 묶음 쓰기로(둘 다 되거나 둘 다 안 되거나 · 호기 물음도 한 번) — 한 대씩 쓰면 둘째가 실패할 때 트윈 한 대만 완료된다
          // V8.70: 자동 선적확인 완료 음성 — 무음 오해 방지.
          speakDoneMany(cns);   // 5.34: 한 번에 이어 부른다
        }}
        workBay={workBay}
        workTier={workTier}
      />
    </div>
  );
}

function Badge({ color, children }) {
  const map = {
    emerald: 'bg-emerald-700/60 text-emerald-100',
    purple: 'bg-purple-700/60 text-purple-100',
    red: 'bg-red-700/60 text-red-100',
    cyan: 'bg-cyan-700/60 text-cyan-100',
    orange: 'bg-orange-700/60 text-orange-100',
    yellow: 'bg-yellow-700/60 text-yellow-100',
    pink: 'bg-pink-700/60 text-pink-100',
    blue: 'bg-blue-700/60 text-blue-100',
  };
  return <span className={`${map[color]} text-xxs px-2 py-0.5 rounded font-black flex items-center gap-1`}>{children}</span>;
}

function Field({ label, value, mono, highlight }) {
  //  ★ 2.77: amber·purple 이 표에 없어 조용히 무채색으로 떨어지고 있었다(환적항·최종지도 같은 병).
  const colors = { rose: 'text-rose-400', amber: 'text-amber-300', purple: 'text-purple-300', cyan: 'text-cyan-300' };
  return (
    <div>
      <div className="text-2xs text-dim-400 font-bold uppercase">{label}</div>
      <div className={`text-base ${mono ? 'mono' : ''} ${colors[highlight] || 'text-dim-100'} font-bold`}>{value}</div>
    </div>
  );
}
