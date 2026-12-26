// 검색 패널의 속 — 훅·판정·저장 한 벌(옛 화면과 새 화면이 같이 쓴다). 그림은 src/old/SearchOld.jsx · src/new/SearchNew.jsx.
import { rzorSeqPlanOfVoyage } from '../rzorLoad.js';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { sizeLenKnown } from '../tallyReport.js';
import { equipGateText, canRecordWorkNow } from '../workChoice.js';
import { viewCraneNow } from '../viewCrane.js';
import { askRecordSwitch, switchedAt } from '../modeSwitch.js';
import { shipOpMapper } from '../data/tallyFormats.js';
import { speak } from '../voice.js';
import { deckCoordMap } from '../rzorPlan.js';
import { isTransitContainer, dropFilledBookingSlots, isPtk, pickCarrierOp, pickDischargePol, EDI_PROTECTED_KEYS, EDI_EMPTY_FILL_KEYS, ediCoreEmpty, plausibleListWtKg, ediWtField, isoPickOog, ptkDischargeUnitsOf, markDischargeUnit, dischargeUnitBareRow } from '../utils.js';
import { planPosWins, swapCnSetOf, isPyeongtaekPort, computeShiftingMapCached, restowDisSigOf, isShiftOffPtk, buildSlotUniverse, buildOccupancy, getEquipNumber, ediMapFromRaw, applySwapFix, swapFixList } from '../utils.js';
import { voyageDoneAts, voyageReportSpan } from '../nlSearch.js';
import { NO_PORTMIS } from '../portMisCore.js';
import { mirGotoFinished } from '../guideGoto.js';
import { getBayPairs } from '../twin.js';
import { hatchEventsOf, hatchReportedOf, hatchPanelCountOf, crewCraneNo } from '../utils.js';
import { normalizeBay } from '../utils.js';
import { bayGroupCenter } from '../swapGrade.js';
import { applyAutoSwap } from '../utils.js';
import { getShipBayDictData } from '../shipStructure.js';
import { listOnlyUnplacedOf, listOnlyBaysOf } from '../utils.js';
import { buildBayPagesFromSummary } from '../cargoPlanCore.js';
import { recordHatchEvent } from '../hatchReport.js';
import { fbSetInspectorActivity, fbAddExtraContainer, fbRemoveExtraContainer } from '../firebase.js';
import { keepOnboardOf, keepConfirmedOf } from '../utils.js';
import { keySlotInfoOf, keySlotAt } from '../keySlots.js';
import { useEquipNo } from './equipNo.js';

//  3.49: 따라가기 자동 기록 «적는 중/적음» 표 — 모듈 수준(항차키|장|동작). 화면이 다시 마운트되거나(모드 전환 key) 언마운트 뒤에도 같은 사건을 두 번 적지 않는다(2차 감사). 실패하면 지워 다음 갱신에 다시.
export const _hatchInFlightAll = new Set();

export function useSearchPane({ onOpenPlan, voyage, voyageKey, inspector, onOpenContainer, shipLib = null, portMisData = NO_PORTMIS, rfSkip = false, esealBrief = null, pilotForecast = {}, isLoloShip = false, diagAlerts = [], mode = null, onWorkFilterChange = null, onPlaceUnassigned = null, relayQuery = '', bayView = null, mirGoto = null, onListPlaceBay = null, workOn = false }) {
   // 5.29-01 onListPlaceBay(center) — 리스트만 선적 빈 베이 카드의 [베이 그림에서 빈 칸 넣기](기존 방식 · VoyagePage 가 베이 탭을 그 베이로 연다)   // 4.40 mirGoto — 미르 [이동] 요청 {seq, mode, bay}(VoyagePage 가 꺼내 넘긴다)   // 3.48 bayView — 베이뷰 덮개가 준다: { presetCtx:{seq,bay,tier,guide,twin}, onWorkCtxChange(fn), compact, suppressBayActivity }. 없으면 종전 그대로.   // 1.84-01: 양하 탭 검색창에서 넘어온 질문   // TallyOne 1.22: pilotForecast — 도선→작업개시 답변용   // 1.23: diagAlerts — 경고 문장을 그대로 물으면 그 경고를 설명한다   // V9.28: 미배정→빈자리 배치   // V7.92: portMisData 추가 · V8.11: isLoloShip · V8.82: mode 동기화(상단 양하/선적 탭과 한 몸)
  const [searchMode, setSearchMode] = useState('single');
  // V9.49: 선적 트윈 방식 — 'auto'(양하와 같은 화면·기본) | 'manual'(위치 지정)
  const [loadTwinMode, setLoadTwinMode] = useState('auto');
  // V7.94: 자동 가이드 모드 — 앱이 크레인 순서대로 다음 컨을 예측 제시 (수동 = 기존 검색 방식)
  const [guideMode, setGuideMode] = useState(false);
  // M5.75: 작업 모드 필터 (양하/선적/완료) — 현재 작업 중인 모드만 검색
  const [workFilter, setWorkFilter] = useState(mode === 'loading' ? 'loading' : 'discharge');
  // 1.84-02: 양하 탭 검색줄에서 질문이 넘어오면 **맨 위에 답 카드**를 바로 띄운다.
  //   종전(1.84-01)엔 릴레이만 하고 답을 그리는 SingleSearch 가 수동 모드+베이 선택 뒤에 있어
  //   검수사가 질문하고 엔터를 쳐도 작업 시작 화면만 보였다(검수사 스크린샷 2026-08-19).
  const [askMode, setAskMode] = useState(false);
  useEffect(() => { if (String(relayQuery || '').trim()) setAskMode(true); }, [relayQuery]);  // 'discharge' | 'loading' | 'completed'
  // 5.61 — ⑧ 작업 보고 창(뮤즈)이 쏘는 window 이벤트 gm-handover-open 을 받으면 인계서 초안을 바로 연다.
  //   detail.voyageKey 가 이 항차와 다르면 무시한다. 위 «질문 답변» 칸(askMode)의 SingleSearch 에 «인계서» 질문으로 접수한다.
  const [handoverOpen, setHandoverOpen] = useState(null);
  const [hatchN, setHatchN] = useState(0);   // 5.73: 해치 알림 줄 수(새 작업 화면 상태 줄)
  useEffect(() => {
    const onHandoverOpen = (e) => {
      const vk = e?.detail?.voyageKey;
      if (vk != null && voyageKey != null && String(vk) !== String(voyageKey)) return;   // 다른 항차 이벤트는 무시
      setHandoverOpen((prev) => ({ seq: (prev?.seq || 0) + 1 }));
      setAskMode(true);
    };
    window.addEventListener('gm-handover-open', onHandoverOpen);
    return () => window.removeEventListener('gm-handover-open', onHandoverOpen);   // 5.61 — 마운트/언마운트 정리
  }, [voyageKey]);
  // 5.61 — 손으로 연 인계서 요청은 새 릴레이 질문이 오면 푼다(답변 칸이 새 질문을 묻도록).
  useEffect(() => { if (String(relayQuery || '').trim()) setHandoverOpen(null); }, [relayQuery]);
  // V8.82: 상단 양하/선적 탭(VoyagePage mode)이 바뀌면 작업 모드도 따라간다 — 위·아래가 반대로 엇갈리던 혼선 제거.
  useEffect(() => {
    if ((mode === 'discharge' || mode === 'loading') && workFilter !== mode) setWorkFilter(mode);
  }, [mode]);
  // V8.82: 아래 탭을 누르면 상단 모드도 따라가게 상위로 알림.
  const pickWorkFilter = (m) => { setWorkFilter(m); if (m !== 'completed') onWorkFilterChange?.(m); };
  const [extraModalOpen, setExtraModalOpen] = useState(false);   // V8.04: 초과 컨 입력 모달
  const equipNo = useEquipNo();   // TallyOne 1.55: 지금 갱(호기) — 완료 기록·수석 전달에 같이 실린다

  // 1.76-05: 시프팅 판정·자리 정보 — 확정 대조가 있으면 그것, 없으면 예측(양하 EDI 하나로).
  //   판정은 utils 한 벌만 쓴다(같은 판정을 두 기준으로 하지 않는다). raw 서명이 바뀔 때만 다시 푼다.
  const _rawSig = `${voyage?.discharge?.raw?.edi?.uploadedAt || 0}|${voyage?.discharge?.raw?.edi?.sizeBytes || 0}`
    + `|${voyage?.loading?.raw?.edi?.uploadedAt || 0}|${voyage?.loading?.raw?.edi?.sizeBytes || 0}`;
  //   ⛔ **작업 카드는 «확정 대조»만.** 예측으로는 절대 카드를 만들지 않는다 (1.76-05).
  //     예측은 성격상 «대기 단계 자료»다 — §5-1B «판정은 같은 단계 자료끼리».
  //     실측 2026-08-16: 예측을 카드로 올렸다면 KSKM 2615N 4대(인천 하선분)·XTPG 536E 7대
  //     (아직 인천 작업 중, 접안 예정 8/17)가 **없는 시프팅 11대**로 양하 리스트에 올라가
  //     검수사에게 «치우라»고 지시했을 것이다. 지침서에 이미 허수로 기록된 바로 그 건들이다.
  //     예측은 종전대로 «알림·예보»로만 쓴다(챗봇 답·홈 카드) — 작업 항목이 아니다.
  const shiftMapAll = useMemo(() => {
    try { return computeShiftingMapCached(voyageKey, voyage) || {}; }
    catch (e) { console.warn('[SearchPanel] 시프팅 확정 대조 실패 — 작업 카드에서 빠진다:', e); return {}; }
  }, [voyageKey, _rawSig, voyage?.swapFix, voyage?.shiftManual, restowDisSigOf(voyage)]);   // 2.89: 맞교환 반영 · 4.82: 수동 시프팅 표기
  // 시프팅 컨의 규격·POD 등 — 통과화물이라 ediContainers 에 없다. raw 전문 재파싱본에서 가져온다.
  const shiftInfoAll = useMemo(() => {
    if (!Object.keys(shiftMapAll || {}).length) return {};
    try { return { ...(ediMapFromRaw(voyage?.loading) || {}), ...(ediMapFromRaw(voyage?.discharge) || {}) }; }
    catch (e) { return {}; }
  }, [shiftMapAll, _rawSig]);

  const allContainersData = useMemo(() => {   // 4.48-03: 자료대로(_ptk = 평택 양하 유닛 한 벌) — 미르 대수 답이 이것을 받는다
    const _sw = swapFixList(voyage);   // 2.89-05: 맞교환 겹침 — 이 풀만 안 겹쳐 «자리 뺏김 20» 허깨비 그룹이 떴다
    const _swCns = swapCnSetOf(_sw);
    const _shSetAll = new Set(Object.keys(shiftMapAll || {}).filter((k) => k && !k.startsWith('_')));   // 4.16: 시프팅 분리 문지기 재료(확정 지도 — 작업 카드와 같은 것)
    const arr = [];
    //  ★ 5.52-04 — 맞바꿈(3.13 applyAutoSwap — 밀려난 계획 컨 → 비운 칸)을 이 목록에서도 한 번 더 얹는다. 구독 손질본이 아닌 항차가 들어오면
    //    밀려난 컨이 «계획 자리 내줌»으로 큐에서 빠졌다(시험장 2026-12-12 DPRT 2614N 4호기 — [다른 컨] 한 번에 한 대씩 사라짐 · 검수사 «자리바꿈이 몇번이건 상관없이 정상적으로»).
    //    같은 함수라 이미 얹힌 항차에는 같은 답이 나온다.
    let _vSw = voyage;
    try { _vSw = applyAutoSwap(voyage); } catch (e) { console.warn('[5.52-04 맞바꿈] 목록 얹기 실패 —', e); }
    ['discharge', 'loading'].forEach(m => {
      const sec = _vSw?.[m];
      if (!sec) return;
      const ediMap = applySwapFix(sec.ediContainers || {}, _sw);   // 2.89-05
      const recMap = sec.records || {};
      const xrayMap = sec.xrayList || {};
      const xraySeals = sec.xraySeals || {};
      const compMap = sec.completed || {};
      const merged = {};
      //  ★ 4.20 (Fable 판정 ④): 양하 평택분 = 유닛 한 벌(세관 목록 + 추가분 — 마감텔리·갱별·홈 카드·미르와 같은 집합). 목록 없는 배(basis 'edi')는 종전 POD 판정.
      const _U = m === 'discharge' ? ptkDischargeUnitsOf(voyage) : null;
      const _useU = !!(_U && _U.basis !== 'edi');
      const _keepS = m === 'discharge' ? keepOnboardOf(voyage) : {};   // 4.48: 본선 잔류 표식(_keep) — 작업 화면 빼기는 아래 allContainers 한 자리
      const _keepC = m === 'discharge' ? keepConfirmedOf(voyage) : {};   // 4.53: 선적 EDI 가 확정한 본선 잔류 — 확정 시프팅 컨이다(컨 상세가 «확정» 으로 말한다)
      //  4.08-02: EDI 총중량을 `wtEdi` 로 따로 남긴다 — 화면 무게(`wt`)는 «무게는 리스트가 기준»(1.23)대로 리스트가 덮지만,
      //    트윈 판정은 갱이 드는 총중량(화물+자중)으로 해야 한다(nlSearch.twinWtOf 한 벌 — 화면·미르·브리핑·무브 계산이 같은 값을 본다).
      Object.values(ediMap).forEach(c => { merged[c.cn] = { ...c, ...ediWtField(c) }; });   // 4.08-02: EDI 총중량 → wtEdi (utils 한 벌)
      // M6.94.31: EDI에 있는 컨은 핵심 필드를 리스트가 덮지 못함 (EDI = 단일 진실).
      //   원인: 엠티 선적 엑셀(헤더 없는 EMPTY)은 fallback 파서가 목적지(CNDLC)를 pol에 넣음.
      //   리스트 pol=CNDLC가 EDI pol=KRPTK를 덮어 상세/카고플랜에서 평택 누락.
      const PROTECTED_EDI = EDI_PROTECTED_KEYS;   // 3.60-04: utils 한 벌(미르 재료와 같은 표)
      Object.values(recMap).forEach(r => {
        const hasEdi = !!merged[r.cn];
        const safeR = {};
        Object.keys(r).forEach(k => {
          const v = r[k];
          if (v === '' || v === 0 || v === null || v === undefined || (Array.isArray(v) && v.length === 0)) return;
          //  5.70-02 · 5.70-04: 계획(EDI, 맞교환을 얹은 자리)이 이기는 컨은 records 의 bay·row·tier 가 덮지 못한다(utils.planPosWins 한 벌 — 양하 전부 · 선적은 맞교환에 든 컨).
          //    완료 취소가 records 에 적어 둔 옛 계획 자리가 맞교환 자리를 덮어 카드와 그림이 갈렸다. 사람이 고친 실자리(bay_actual 등)는 뒤에서 그대로 이긴다.
          if ((k === 'bay' || k === 'row' || k === 'tier') && planPosWins(m, r.cn, merged[r.cn], _swCns)) return;
          //  4.08-02: 무게는 톤 보정 + 컨 하나 40톤 초과(B/L 합계 — STSE 2677E 232톤)는 무게 없음 — VoyagePage·PrintHubModal 과 같은 한 벌(utils.plausibleListWtKg).
          if (k === 'wt') { const _w = plausibleListWtKg(v); if (_w > 0) safeR.wt = _w; return; }
          //  3.47: **검수사가 실물을 보고 고른 규격은 EDI 를 이긴다.** 서류보다 실물이 정본이다.
          //    2차 시뮬 지적 2026-09-14 — 확정 뒤 수집기가 ediContainers 를 다시 쓰면 화면 규격이
          //    EDI 값으로 되돌아가는데, `iso_pick` 때문에 알림은 계속 조용해 **틀린 값이 조용히 남았다.**
          if (hasEdi && r.iso_pick && (k === 'iso' || k === 'rf' || k === 'fr' || k === 'ot' || k === 'tk')) { safeR[k] = v; return; }
          //  3.52-01: 양하 PORT 칸은 «양하 직전 마지막 항구» — EDI POL 이 평택이면 되돌아온 화물이다(utils 한 벌).
          //    ⚠ 모드는 바깥 프롭 `mode` 가 아니라 이 루프의 `m` 이다 — 이 목록은 양하·선적을 한 번에 돈다.
          //    여기가 끝4자리·자동 가이드·컨 상세가 보는 목록이다.
          //  3.53: 고른 POD 가 EDI 를 이긴다 — `iso_pick` 우대와 같은 자리·같은 규칙(utils 한 벌).
          if (hasEdi && r.pod_pick && k === 'pod') { safeR.pod = v; return; }
          if (k === 'pol' && hasEdi) {
            const _e = merged[r.cn];
            if (m !== 'discharge' || !_e.pol) return;
            const _dp = pickDischargePol(_e.pol, v, _e.pod);
            if (_dp !== _e.pol) safeR.pol = _dp;
            return;
          }
          //  3.60-13 (수정안 A): EDI 칸이 비어 있으면 리스트가 채운다(utils 한 벌 — VoyagePage·PrintHubModal·미르와 같은 규칙).
          if (hasEdi && PROTECTED_EDI.has(k) && !(EDI_EMPTY_FILL_KEYS.has(k) && ediCoreEmpty(merged[r.cn], k))) return;  // EDI 핵심 필드 보호
          //  3.52: 선사는 «더 자세한 쪽» — 세관이 뭉쳐 준 값이 EDI 의 자식(DSL·CSC)을 덮지 않는다(utils 한 벌).
          if (k === 'op') { safeR.op = pickCarrierOp(v, merged[r.cn] && merged[r.cn].op, voyage?.info?.vsl); return; }
          safeR[k] = v;
        });
        if (hasEdi && merged[r.cn].sl) safeR.slEdi = String(merged[r.cn].sl);   // 4.49 감사(중-2): EDI 실은 «다른 자료 실»로 남긴다(항차 화면 병합·미르 재료와 같은 칸 — 자동 가이드·큰 카드가 리스트 카드와 같은 답)
        if (hasEdi && r.iso_pick) safeR.oog = isoPickOog(r, merged[r.cn].oog);   // 4.15 (§7.8-⑨ Fable 판정): 검수사가 고른 규격이면 규격초과(oog) 표식도 고른 규격을 따른다(utils.isoPickOog 한 벌 — 드라이로 골랐으면 OT·FR·규격초과 없음)
        merged[r.cn] = { ...(merged[r.cn] || {}), ...safeR, _src: hasEdi ? 'both' : 'list' };   // 3.26: 부킹 자리를 채우는 실번호 표식(utils.bookingFillOf)
      });
      //  3.51-02: **이 패널이 제 목록을 따로 병합하므로 별칭도 여기서 씌운다**(§4-4 판정 한 벌).
      //    감사 지적 — 항차 화면·인쇄허브·수석 보드·미르는 `shipOpMapper` 를 지나는데 여기만 안 지나서,
      //    같은 화면의 리스트·마감텔리는 TJM 인데 **자동 가이드 카드·끝4자리 조회 카드·컨 상세는 SOC** 였다
      //    (TMPZ 2027E 양하 5대 실측 — 전부 평택 양하 작업 대상이라 반드시 눈에 띈다).
      const _mvS = Object.values(merged);
      const _spOpS = shipOpMapper(String(voyage?.info?.vsl || '').toUpperCase(), _mvS.map((c) => c && c.op));
      for (const c of _mvS) { if (!c || !c.op) continue; const _o = _spOpS(c.op); if (_o !== c.op) c.op = _o; }
      //  4.20: 유닛인데 행이 없는 컨(완료 기록·터미널 실적만 있는 추가분)도 목록에 — 끝4자리 조회·컨 상세가 찾는다.
      if (_useU) for (const cn of _U.set) if (!merged[cn]) { const b = dischargeUnitBareRow(voyage, cn); if (b.op) b.op = _spOpS(b.op); merged[cn] = { ...b, _src: 'unit' }; _mvS.push(merged[cn]); }
      _mvS.forEach(c => {
        if (!c.cn) return;
        arr.push({
          ...(_useU ? markDischargeUnit(c, _U) : c), _mode: m, _src: c._src || 'edi',   // 4.20: 추가분·통과 표식(컨 상세가 «추가분 — 세관 목록에 없음(신고 대상)»)
          // V7.92-02: 평택분 여부 — 양하=POD평택, 선적=POL평택 (7.1). 집계는 평택분만.
          //  3.26: 선적은 utils.isPtk 한 벌 — **리스트 등재 = 평택**(V8.86·M5.50, 항차 화면·인쇄허브와 같은 규칙). 종전엔 pol 만 봐서
          //    POD·POL 열이 없는 리스트(남성 CLL 104대)가 평택분에서 빠져 «선적 N» 이 212 로 섰다(2차 감사 실측).
          //  ★ 4.16 (§7.8-① «양하리스트와 분리 시프팅 리스트 별도 관리»): 시프팅이면 평택분이 아니다(문지기 한 벌 isShiftOffPtk — 선사 리스트에 실려 온 시프팅은 평택분에도).
          //    종전엔 시프팅 재선적 기록(records)이 생기면 «리스트 등재 = 평택» 으로 «선적 N» 에 섞였다. 카드는 아래 1.76-05 블록이 _shift 로 큐에 남긴다(Fable 판정 ③).
          _ptk: (m === 'discharge' ? (_useU ? _U.set.has(c.cn) : isPyeongtaekPort(c.pod)) : isPtk({ ...c, _inList: !!recMap[c.cn] }, m)) && !isShiftOffPtk(_shSetAll, recMap, m, c.cn),   // 4.20: 양하는 유닛 한 벌 · 4.48-03: 본선 잔류 지시는 예정 — 여기는 자료대로, 작업 화면은 아래 allContainers 가 내밀지 않는다
          ...(m === 'discharge' && _keepS[c.cn] ? { _keep: _keepS[c.cn] } : {}),   // 4.48: 카드·컨 상세가 «선사 지시 본선 잔류» 를 보인다
          ...(m === 'discharge' && _keepC[c.cn] ? { _keepConf: _keepC[c.cn] } : {}),   // 4.53: 선적 EDI 가 확정한 본선 잔류 — 컨 상세가 «확정(시프팅 대상)» 으로 보인다
          _transit: isTransitContainer(c, m, recMap),   // 3.2-01: 통과분(항구 적혀 있고 평택 아님·리스트 미등재) — 완료 카드가 되지 않는다
          _xray: m === 'discharge' && !!xrayMap[c.cn],
          _xraySeal: xraySeals[c.cn] || null,
          _comp: compMap[c.cn] || null,
        });
      });
      // V8.04: 초과 컨(extras) — EDI/리스트에 없지만 실제 내려진 컨. 정식 목록에 포함하고
      //   _extra 플래그로 색만 강조. 리스트·토탈·집계에 일반 컨처럼 들어간다(평택분 인정).
      const extMap = sec.extras || {};
      Object.entries(extMap).forEach(([cn, e]) => {
        if (_U && _U.keySus && _U.keySus.has(cn)) return;   // 5.64: 키자리 의심은 양하분이 아니다(다시 실어야 한다)
        if (!cn || merged[cn]) return;   // 이미 목록에 있으면(EDI/리스트) 중복 추가 안 함
        const label = e.size || '';
        // 신고 기본정보 → 일반 컨 필드로 매핑 (집계·표시가 그대로 활용)
        const iso = label === '20' ? '22G1' : label === '40HC' ? '45G1'
          : label === '45' ? 'L5G1' : label === '40ST' ? '42G1' : '';
        arr.push({
          cn,
          _mode: m, _extra: true,           // ← 색 강조용 플래그
          _ptk: true,                        // 초과는 실제 내려진 평택분
          _comp: { by: e.by, at: e.at, flag: 'extra' },
          iso,
          fe: e.fe || '',
          rf: e.ctype === 'RF', fr: e.ctype === 'FR', ot: e.ctype === 'OT', tk: e.ctype === 'TK',
          tmp: e.temp || '',
          sl: e.seal || '',
          _extraSize: e.size || '', _extraType: e.ctype || '', _extraDamage: e.damage || '',
          note: e.note || '',
          bay: '', row: '', tier: '',        // 위치 미지정(리스트에 없던 컨)
        });
      });

      // ★ 1.76-05: 시프팅 컨을 **작업 대상**으로 올린다.
      //   검수사 메모 2026-08-16 — *"시프팅 화물이 양하대상에 목록에 안보임. 순서에서도 빠짐."*
      //   시프팅은 크레인이 두 번 드는 실작업(양하 1 + 재선적 1)인데, 앱은 「작업 대상 = 평택분」
      //   으로만 정의해 세 곳에서 통째로 빠졌다 — 목록 원천 · 큐 입력(_ptk) · 큐 생성기.
      //   ⚠ 수집기가 올리는 ediContainers 에는 통과화물이 **이미 없다.** 그래서 필터만 풀어서는
      //     안 나온다 — 자리 정보는 raw EDI 재파싱본(shiftMap)에서 가져온다.
      //   ⚠ 카드는 **둘**이다 (검수사 확정 2026-08-16) — 양하 모드에서 «내린다»(_shift:'out'),
      //     선적 모드에서 «싣는다»(_shift:'in'). 크레인 2모브와 1:1로 맞는다.
      //   ⚠ 카운트는 **섞지 않는다** (검수사 확정 2026-08-16) — _shift 는 진행률·리스트 총계에서
      //     빼고 별도 칸으로 센다. §5-2 「평택분만 센다」와 부딪히지 않게 하는 지점이다.
      //   순서는 따로 손대지 않는다 — 시프팅 컨은 물리적으로 걸린 화물 **위**에 있으므로
      //     «위 티어부터» 규칙이 알아서 먼저 내보낸다. 큐에 들어가기만 하면 된다.
      Object.entries(shiftMapAll || {}).forEach(([cn, s]) => {
        if (!cn || cn.startsWith('__')) return;
        const pos = m === 'discharge' ? (s.from || s.pos || '') : (s.to || '');
        if (!pos || pos.length < 7) return;   // 자리를 모르면 큐에 못 넣는다(조용히 빠지지 않게 아래 경고)
        /* ★ 2.89-04 (검수사 실물 2026-08-30 — 자리확인 «1035» 에 UETU6801035 가 안 뜸) —
             시프팅 컨에 리스트 기록(records)이 생기는 순간 merged 에 걸려 시프팅 행이 통째로
             사라졌다. 기록이 있어도 시프팅 표식과 자리는 이어 준다 — 행을 지우지 않는다. */
        if (merged[cn]) {
          const row = arr.find(x => x._mode === m && x.cn === cn);
          if (row) {
            row._shift = m === 'discharge' ? 'out' : 'in';
            row._shiftFrom = s.from || s.pos || ''; row._shiftTo = s.to || '';
            if (!row.bay || !row.tier) { row.bay = normalizeBay(pos.slice(0, 3)); row.row = pos.slice(3, 5); row.tier = pos.slice(5, 7); }   // 4.26-02: 베이는 다른 행과 같은 꼴(«34») — 세 자리(«034»)가 카드·물음에 «034-07-88» 로 나갔다(모의 작업 MCAP 2·3호기)
          }
          return;
        }
        const info = shiftInfoAll?.[cn] || {};
        arr.push({
          ...info, cn,
          _mode: m,
          // ⛔ _ptk 는 **false 로 둔다.** 여기에 true 를 주면 저장소 전체 90곳의 `_ptk` 판정이
          //   한꺼번에 바뀐다(firebase 31 · chiefAnswers 10 · HomePage 5 · ChiefDashboard 5 …).
          //   그러면 마감텔리·수석 대시보드·홈 카드 총계가 조용히 부풀고, 검수사가 확정한
          //   «카운트는 섞지 않는다»를 정면으로 어긴다. 특정 케이스를 공용 경로 앞단에 두지 않는다.
          //   → 큐·목록은 `_ptk || _shift` 로 **입력 쪽에서만** 넓힌다(호출부를 세어 가며).
          _ptk: false,
          _shift: m === 'discharge' ? 'out' : 'in',
          _shiftFrom: s.from || s.pos || '', _shiftTo: s.to || '',
          _comp: sec.completed?.[cn] || null,
          bay: normalizeBay(pos.slice(0, 3)), row: pos.slice(3, 5), tier: pos.slice(5, 7),   // 4.26-02: 위와 같은 까닭(EDI 행 utils.js normalizeBay 와 한 벌)
        });
      });
    });
    // TallyOne 1.35: **실체 위치를 계획 자리로 승격한다.**
    //   검수사 신고 2026-08-09: *"한 곳에서 자리를 배정했는데 다른 한 곳은 아직도 미배정으로 뜹니다."*
    //   원인 — 이 패널은 voyage 를 받아 **자체적으로 다시 병합**해서, VoyagePage 가 하는
    //   `bay_actual → bay` 승격(`VoyagePage.jsx:395`)을 전혀 거치지 않았다.
    //   그래서 베이 화면에서 배정해 `bay_actual` 이 채워져도, 이 패널의 "자리 미지정"
    //   판정(`!c.bay || !c.row || !c.tier`)에는 그대로 걸려 **같은 컨이 두 화면에서 다르게 세어졌다.**
    //   임시창고(`__STG__`)는 승격하지 않는다 — 그것은 '자리 없음'을 뜻하는 정상 상태다.
    //  4.04-02: 덱플랜 좌표(C_8_21) — 항차 화면·미르와 같은 한 벌(rzorPlan.withDeckPos). 모드마다 그 모드 덱플랜으로.
    const _dpm = { discharge: deckCoordMap(voyage?.discharge?.stowagePlan), loading: deckCoordMap((() => { try { return rzorSeqPlanOfVoyage(voyage); } catch (e) { console.warn('[5.37] 수석 선적 입력 좌표 실패', e); return null; } })() || voyage?.loading?.stowagePlan) };   // 5.37: 수석 입력이 정본
    return arr.map(c0 => {
      const _dk = c0.cn && _dpm[c0._mode] ? _dpm[c0._mode].get(c0.cn) : '';
      const c = _dk && c0.deckPos !== _dk ? { ...c0, deckPos: _dk } : c0;
      if (c.bay_actual && c.bay_actual !== '__STG__' && c.row_actual && c.tier_actual) {
        return { ...c, bay: c.bay_actual, row: c.row_actual, tier: c.tier_actual,
                 _bay_planned: c.bay, _row_planned: c.row, _tier_planned: c.tier, _position_moved: true };
      }
      //  ★ 4.23-01 — «정해 준 자리»(bay_assign — 3.13 자동 맞교환·검수원 지정)도 실체 다음·계획 앞으로 올린다(항차 화면 VoyagePage 3.13 · effectivePos 와 같은 순서).
      //    종전엔 이 패널만 실체만 올려, 자동 가이드가 «남은 일인가»는 effectivePos(맞교환 자리)로 보고 카드·베이 묶음은 계획 칸으로 그렸다 —
      //    다른 컨이 이미 실린 칸을 계획 주인으로 다시 내밀고(유령 칸) 그 주인이 갈 베이는 목록에서 빠졌다(실측 MCAP 639N 모의 작업 1·2차).
      if (c.bay_assign && c.row_assign && c.tier_assign && !String(c.bay_assign).startsWith('__') && !String(c.bay_actual || '').startsWith('__')) {
        return { ...c, bay: c.bay_assign, row: c.row_assign, tier: c.tier_assign,
                 _bay_planned: c.bay, _row_planned: c.row, _tier_planned: c.tier, _assigned: true };
      }
      return c;
    });
  }, [voyage, shiftMapAll, shiftInfoAll]);   // 1.76-05: 시프팅 카드가 큐·목록에 들어가려면 의존에 있어야 한다
  //  ★ 4.48-03 — «작업 시작» 패널의 작업 화면(자동 가이드·수동 묶음·빈 칸·남은 컨·조회 카드)은 선사 지시 본선 잔류(예정) 컨을 작업으로 내밀지 않는다(4.48 과 같은 작업 화면).
  //    대수는 자료대로라 미르 대수 답·«시작 대기» 수는 allContainersData(_ptk = 유닛)를 쓴다 — 재감사 중-1(작업 시작 탭 미르 «양하 몇 대» 가 315 로 섰다).
  const allContainers = useMemo(() => allContainersData.map((c) => (c && c._keep && c._mode === 'discharge' && c._ptk && !c._comp) ? { ...c, _ptk: false, _keepHeld: true } : c), [allContainersData]);

  // M5.75: 작업 모드 필터 적용 — 양하 작업 중엔 양하만, 선적엔 선적만, 완료는 별도
  const filteredContainers = useMemo(() => {
    if (workFilter === 'completed') {
      return allContainers.filter(c => c._comp);  // 양하/선적 구분 없이 완료된 것
    }
    return allContainers.filter(c => c._mode === workFilter && !c._comp);
  }, [allContainers, workFilter]);

  // 갯수 표시용
  //  3.26: 대수는 부킹 자리·실번호를 한 번만 센다(utils.dropFilledBookingSlots — 풀 자체는 자리를 남긴다: 가이드·자리 확인 모드가 자리를 본다).
  const countPool = useMemo(() => dropFilledBookingSlots(allContainersData), [allContainersData]);   // 4.48-03: «시작 대기» 수는 자료대로(본선 잔류 예정 포함)
  const dischCount = useMemo(() => countPool.filter(c => c._mode === 'discharge' && c._ptk && !c._comp).length, [countPool]);   // V7.92-02: 평택분만
  const loadCount = useMemo(() => countPool.filter(c => c._mode === 'loading' && c._ptk && !c._comp).length, [countPool]);   // V7.92-02: 평택분만
  //  ★ 4.25-02 (모의 작업 MCAP 2호기 — 선적을 0대 했는데 «✓ 완료 241대»(양하 완료가 섞인 합) · 검수사 2026-10-13 00:53 «전부 클로드 안대로 수정»):
  //    완료 탭 목록은 종전대로 양하·선적 모두(위 filteredContainers)지만, 칸 숫자는 모드별로 나눠 «⬇양하 · ⬆선적» 으로 보인다(합 = 목록 대수).
  const completedByMode = useMemo(() => {
    let d = 0, l = 0;
    for (const c of allContainers) { if (!c._comp) continue; if (c._mode === 'loading') l += 1; else d += 1; }
    return { d, l };
  }, [allContainers]);
  // V8.04: 초과분만 따로 — 별도 집계·제출(검수리스트처럼) 및 색 강조용.
  const extraList = useMemo(() => allContainers.filter(c => c._extra), [allContainers]);

  // V7.99-10 (메모6 수동): 수동 작업도 베이→홀드/데크 선택(A안). 가이드와 동일하게 수석에게 작업 위치 전달 + 조회를 그 단으로 좁힘.
  const [manualBay, setManualBay] = useState(null);    // 그룹 center
  const [manualTier, setManualTier] = useState(null);  // 'hold'|'deck'
  const manualBayPairs = useMemo(() => getBayPairs(allContainers, voyage?.info?.imo || '', voyage?.info?.vsl || ''), [allContainers, voyage]);
  const manualGroupCenterOf = (bayStr) => {
    const b = parseInt(bayStr, 10);
    if (!Number.isFinite(b)) return null;
    if (b % 2 === 0) return b;
    const p = manualBayPairs?.[String(b)];
    if (p) return (b + parseInt(p, 10)) / 2;
    return b;
  };
  //  ★ 5.29-01 리스트만 선적(선적 EDI 아직 없음) — 자리 모르는 리스트 컨이 남았으면 베이사전의 베이를 전부 칩으로 세운다(빈 베이도 고른다).
  //    판정은 utils.listOnlyUnplacedOf · listOnlyBaysOf 한 벌(VoyagePage 베이 탭 빈 칸 넣기·베이뷰 장 칩과 같은 답).
  //    LOLO 배(RZOR — 셀 베이 그림이 없다)는 덱플랜 길(3.70 빈자리 조회창)이 따로 있어 켜지 않는다.
  const listOnlyN = useMemo(() => (isLoloShip ? 0 : listOnlyUnplacedOf(allContainers, workFilter).length), [allContainers, workFilter, isLoloShip]);
  const _lbBays = useMemo(() => {
    if (!listOnlyN) return [];
    try { const d = getShipBayDictData(voyage?.info?.imo || '', voyage?.info?.vsl || ''); return listOnlyBaysOf(d && d.bayDef); }
    catch (e) { console.warn('[5.29-01] 베이사전을 못 읽어 리스트만 선적 베이 칩을 못 만듭니다', e); return []; }
  }, [listOnlyN > 0, voyage?.info?.imo, voyage?.info?.vsl]);   // eslint-disable-line react-hooks/exhaustive-deps
  const manualGroups = useMemo(() => {
    if (workFilter === 'completed') return [];
    const is40 = (c) => { const k = sizeLenKnown(c); return k === '40' || k === '45'; };   // 4.88: 규격 길이 한 벌(tallyReport.sizeLenKnown) — 종전 첫 글자 규칙은 «DC40»·«45HC» 를 못 읽었다
    const map = {};
    // V9.23-08: 좌표 없는 컨을 버리지 않는다 — 버리면 "대기 N대"인데 고를 베이가 없어진다.
    //   (2658W 실측: 남은 14대가 전부 좌표 없는 엠티라 화면이 "남은 작업 없음"으로 보였다)
    const NOBAY = -1;
    const swapDestByCn = new Map();   // 1.96-01: 자리 뺏긴 컨 → 맞교환 목적지
    // ── 1.56: **남은 N대 = 빈 칸 수** (검수사 확정 — "remain 은 빈 칸 수. 같은 계산을 「남은 N대」에도").
    //   종전엔 그 베이에 이름이 걸린 **미완료 컨 머릿수**를 세서, 실린 컨이 다른 베이 계획분이면
    //   꽉 찬 베이에 「남은 5대」가 남고(B7·9 실측), 빈 베이가 「남은 0대」로 잠겼다.
    //   DXQD 2631W 809이벤트 리플레이 실측 — 810시점 중 792시점이 빈 칸 수와 어긋났다.
    //   칸 우주(buildSlotUniverse) ∪ 점유(buildOccupancy)는 자리 그리드(slotsByBay)와 같은 한 벌이다.
    const workList = allContainers.filter(c => c._mode === workFilter && c._ptk);
    const planView = workList.map(c => (c._bay_planned
      ? { ...c, _edi_bay: c._bay_planned, _edi_row: c._row_planned, _edi_tier: c._tier_planned }
      : c));
    const uniSrc = [...workList, ...planView];
    const uni20 = buildSlotUniverse(uniSrc, (c) => !is40(c));
    const uni40 = buildSlotUniverse(uniSrc, is40);
    const occ = buildOccupancy(workList, (c) => !!c._comp);
    workList.forEach(c => {
      // 자리 미지정(칸 자체가 없음)만 종전대로 컨 머릿수 — 칸이 없으니 칸으로 못 센다.
      if (c._comp) return;
      const hasPos = (c.bay && c.row && c.tier) || c._edi_bay || c.bay_orig;
      // 1.96 (검수사 확정 «남은컨은 다른방법으로 빈자리에서 배정되어야 합니다» — SWSP 34번 실측):
      //   계획 칸을 다른 컨이 실체로 차지한 «자리 뺏긴» 미완 컨은 그 베이 남은 수가 아니라 **재배정 대상** —
      //   미지정 그룹에 편입해 기존 🅿 빈자리 배치 흐름을 그대로 탄다.
      let displaced = false; let taker = null;
      if (hasPos) {
        const b = parseInt(c.bay, 10);
        const o = occ.get(`${Number.isFinite(b) ? b : c.bay}/${c.row}/${c.tier}`);
        if (o && o.done && o.cn !== c.cn) { displaced = true; taker = o.cn; }
      }
      if (hasPos && !displaced) return;
      // 1.96-01 (검수사 확정 «자리를 빼앗은컨이 갖고있던자리로 가면됩니다 — 그래야 빼앗긴 베이도 갯수가 맞습니다»):
      //   뺏은 컨의 원계획 자리가 비어 있으면 그 자리가 이 컨의 목적지(맞교환) — 그 베이 «남은 컨»으로 센다.
      let swapTo = null;
      if (displaced) {
        const tk = taker && workList.find(x => x.cn === taker);
        const pb = tk && (tk._bay_planned || tk.bay_orig);
        const pr = tk && (tk._row_planned || tk.row_orig);
        const pt = tk && (tk._tier_planned || tk.tier_orig);
        if (pb && pr && pt) {
          const bn = parseInt(pb, 10);
          const po = occ.get(`${Number.isFinite(bn) ? bn : pb}/${pr}/${pt}`);
          if (!(po && po.done)) swapTo = { bay: pb, row: pr, tier: pt };
        }
      }
      const g0 = (map[NOBAY] ||= { center: NOBAY, noBay: true, bays: new Set(), count: 0, deck: 0, hold: 0, deck20: 0, deck40: 0, hold20: 0, hold40: 0, displaced: 0, swapHints: [], cns: [] });
      if (displaced && swapTo) {
        // 목적지가 확정된 맞교환 — 재배정 카드 count 엔 안 넣고 안내만. 컨 수는 목적지 베이(contLeft)로 이관.
        g0.swapHints.push({ l4: String(c.cn || ''), to: `${String(swapTo.bay).padStart(2, '0')}-${swapTo.row}-${swapTo.tier}`, taker: String(taker) });
        swapDestByCn.set(c.cn, swapTo);   // 아래 contLeft 집계에서 사용 — 지역 Map(원본 객체 오염 금지)
        return;
      }
      g0.count++;
      g0.cns.push(c.cn);   // 4.23-01: 이 묶음에 센 컨 — 아래 «🅿 배치» 목록·조회 우선순위가 같은 명단을 쓴다(머리 «N대» 와 목록이 갈리지 않게)
      if (displaced) g0.displaced++;
    });
    const _keyI = workFilter === 'loading' ? keySlotInfoOf(voyage) : null;   // 5.64
    const eat = (uni, big) => {
      Object.keys(uni).forEach(b => {
        const center = manualGroupCenterOf(b);
        if (center == null) return;
        uni[b].forEach(sl => {
          const o = occ.get(`${parseInt(sl.bay, 10)}/${sl.row}/${sl.tier}`);
          if (o && o.done) return;   // 실물이 찬 칸은 남은 일이 아니다
          if (_keyI && keySlotAt(_keyI, sl.bay, sl.row, sl.tier)) return;   // 5.64: 막힌 키자리는 빈 칸이 아니다
          const g = (map[center] ||= { center, bays: new Set(), count: 0, deck: 0, hold: 0, deck20: 0, deck40: 0, hold20: 0, hold40: 0 });
          g.bays.add(parseInt(sl.bay, 10)); g.count++;
          const isDeck = parseInt(sl.tier, 10) >= 80;
          if (isDeck) { g.deck++; big ? g.deck40++ : g.deck20++; } else { g.hold++; big ? g.hold40++ : g.hold20++; }
        });
      });
    };
    eat(uni20, false); eat(uni40, true);
    // 1.95 (검수사 확정 «빈 칸 수 유지 + 병기» — SWSP 실측: 자동 94 vs 수동 103, 9대가 계획과 다른 자리에 실림):
    //   자동 가이드와 같은 기준(미완 컨 머릿수)을 contLeft 로 같이 센다 — 버튼에 «빈 칸 N · 남은 컨 M» 병기.
    /* ★ 2.88-02 (검수사 «수동작업시 베이 사라짐 · 앱은 이중인격자인가») —
         **자동과 같은 큐를 본다.** 자동은 `_ptk || _shift`(GuidedWorkPanel:214 `_isWork`)인데
         수동은 `_ptk` 만 봤다. 38번 데크에 실을 16대가 **전부 시프팅**이라(내렸다 다시 싣는 것)
         수동 모집단에 아예 없었고, 그래서 빈 칸도 남은 컨도 0 이 되어 목록에서 사라졌다.
       ⚠ 빈 칸(count)은 **종전 그대로 평택 계획 자리**로 센다 — 검수사 확정 «카운트는 섞지 않는다».
         여기서 넓히는 것은 «남은 컨»(contLeft) 하나뿐이고, 그것이 자동이 세는 것과 같은 수다. */
    const contList = allContainers.filter(c => c._mode === workFilter && (c._ptk || c._shift));
    contList.forEach(c => {
      if (c._comp) return;
      const b = parseInt(c.bay, 10);
      const o = occ.get(`${Number.isFinite(b) ? b : c.bay}/${c.row}/${c.tier}`);
      const stolen = !!(o && o.done && o.cn !== c.cn);
      // 1.96-01: 자리 뺏긴 컨 — 맞교환 목적지가 있으면 **그 베이**의 남은 컨으로 센다(«그래야 빼앗긴 베이도 갯수가 맞습니다»).
      const dest = stolen ? swapDestByCn.get(c.cn) : null;
      const center = stolen ? (dest ? manualGroupCenterOf(dest.bay) : null) : manualGroupCenterOf(c.bay);
      if (center == null) return;
      /* ★ 2.88-01 (검수사 2026-08-30 «수동작업시 베이 사라짐 · 앱은 이중인격자인가») —
           종전엔 `const g = map[center]; if (g)` 라 **빈 칸이 없어 map 에 없던 베이는 통째로 사라졌다.**
         실측 MCSC 635S 선적 — 자동은 B3·14·22·26·30·34·38 일곱인데 수동은 B26·B38 이 없었다.
         그 둘은 «빈 칸» 이 0 인 베이다. 38번은 실을 것이 **시프팅**(내렸다 다시 싣는 것)이라
         계획 칸이 없어 빈 칸으로 안 잡힌다 — 그런데 실을 컨은 36대가 남아 있다.
         ⇒ 여기서 묶음을 만들어 준다. 없는 베이가 아니라 «계획 칸이 없는 베이»다. */
      const g = (map[center] ||= { center, bays: new Set(), count: 0, deck: 0, hold: 0, deck20: 0, deck40: 0, hold20: 0, hold40: 0 });
      g.contLeft = (g.contLeft || 0) + 1;
      const _cb = parseInt((stolen && dest) ? dest.bay : c.bay, 10);
      if (Number.isFinite(_cb)) g.bays.add(_cb);
      //  남은 «컨» 기준 데크/홀드 — 빈 칸(g.deck/g.hold)과 다른 축이라 따로 센다.
      const _ct = parseInt((stolen && dest) ? dest.tier : c.tier, 10);
      //  2.89-02: 단 선택 화면이 컨 축으로도 서야 해서 규격(20/40)까지 나눠 센다 — 빈 칸 축과 섞지 않는다.
      const _c40 = is40(c);
      if (Number.isFinite(_ct)) {
        if (_ct >= 80) { g.contDeck = (g.contDeck || 0) + 1; _c40 ? (g.contDeck40 = (g.contDeck40 || 0) + 1) : (g.contDeck20 = (g.contDeck20 || 0) + 1); }
        else { g.contHold = (g.contHold || 0) + 1; _c40 ? (g.contHold40 = (g.contHold40 || 0) + 1) : (g.contHold20 = (g.contHold20 || 0) + 1); }
      }
    });
    /*  빈 칸 0 인 묶음은 카드에서 내린다 — 끝난 베이가 목록에 남아 "다음"을 가리지 않게.
        ★ 2.88-01: 단 **남은 컨이 있으면 남긴다.** 진짜 끝난 베이는 contLeft 도 0 이라 그대로 빠진다.
          이 한 줄이 B38·B26 을 수동에서 지우고 있었다(자동에는 남아 있어 «이중인격»으로 보였다). */
    //  5.29-01: 리스트만 선적 — 사전 베이마다 묶음(빈 베이 포함 · listOnly 표식). 남은 컨·빈 칸 수는 종전 축 그대로 0 이다(지어내지 않는다).
    for (const b of _lbBays) {
      const center = manualGroupCenterOf(String(b));
      if (center == null) continue;
      const g = (map[center] ||= { center, bays: new Set(), count: 0, deck: 0, hold: 0, deck20: 0, deck40: 0, hold20: 0, hold40: 0 });
      g.bays.add(b); g.listOnly = true;
    }
    return Object.values(map).filter(g => g.count > 0 || (g.contLeft || 0) > 0 || g.noBay || g.listOnly).sort((a, b) => a.center - b.center);
  }, [allContainers, workFilter, manualBayPairs, _lbBays]);

  /* ── TallyOne 2.93: **빈 칸이 있어도 갈 컨이 없으면 남은 작업이 아니다.** (검수사 지적 2026-08-31) ──
       실측 MCSC 635S — B38 홀드 20대를 다 싣자 화면이 «같은 베이 데크 26대 남았습니다 — 이어서 →» 를 띄웠다.
       38번 데크에 실을 화물은 EDI 계획도 CATOS 실적도 **0대**다. 26은 그 배 38번 데크의 **빈 칸 수**였다.
       검수사 — *"데크 선적갯수? B3? 어디?"*
       1.56 의 «남은 N대 = 빈 칸 수» 는 그대로 둔다(꽉 찬 베이에 유령 잔여가 남던 것을 고친 규칙이다).
       다만 그 위에 게이트를 하나 세운다 — **실을 컨이 0이면 그 단은 0.**
       ⚠ 2.88-02 의 시프팅 베이(계획 칸이 없어 빈 칸 0인데 실을 컨 36대)는 종전대로 컨 축이 진실이다. */
  const tierLeftOf = React.useCallback((g, tier) => {
    if (!g) return 0;
    if (g.noBay) return g.count || 0;
    const slot = tier === 'hold' ? (g.hold || 0) : (g.deck || 0);
    const cont = tier === 'hold' ? (g.contHold || 0) : (g.contDeck || 0);
    if (cont <= 0) return 0;                 // 실을 것이 없다 — 빈 칸이 몇이든 일이 아니다
    return slot > 0 ? Math.min(slot, cont) : cont;
  }, []);
  // TallyOne 1.53: **작업이 끝나면 검색창까지 사라졌다.**
  //   실측 2026-08-12(선적 335대 완주) — 남은 작업이 0이 되자 수동 모드가
  //   「선적 작업이 없습니다」만 띄우고 **조회창 자체가 없어졌다.** 「✓ 완료」 탭을 눌러야 검색창이 나왔다.
  //   그런데 *"이 컨 어디 있지"* 는 **작업이 끝난 뒤에 나오는 질문**이다.
  //   → 남은 작업이 없으면 베이·단 게이트를 건너뛰고 바로 조회창을 연다(게이트는 작업용이지 조회용이 아니다).
  const noWorkLeft = workFilter !== 'completed' && manualGroups.length === 0;
  // 작업 모드 바뀌면 선택 리셋
  useEffect(() => { setManualBay(null); setManualTier(null); }, [workFilter]);
  //  2.90: 자동에서 물려받은 베이가 수동 묶음 center 와 안 맞으면 그 베이를 품은 묶음으로 —
  //    품은 묶음도 없으면 비운다(게이트가 다시 묻는다). 미지정(-1)은 수동 전용이라 손대지 않는다.
  //  ⚠ 2.90(감사 지적): 정리는 모드가 바뀌어 «물려받은 직후 1회»만 — 그룹 소진(마지막 컨 완료로
  //    묶음이 목록에서 빠진 것)을 이탈로 오판해 «끝났습니다 — 다음 …» 안내를 지우지 않게 한다.
  const _snapArmedRef = useRef(true);
  useEffect(() => { _snapArmedRef.current = true; }, [guideMode]);
  useEffect(() => {
    if (guideMode || manualBay == null || manualBay < 0 || !manualGroups.length) return;
    if (!_snapArmedRef.current) return;
    _snapArmedRef.current = false;
    if (manualGroups.some((g) => g.center === manualBay)) return;
    const host = manualGroups.find((g) => g.bays && g.bays.has(parseInt(manualBay, 10)));
    setManualBay(host ? host.center : null);
  }, [guideMode, manualBay, manualGroups]);
  // 수동 작업 위치를 수석에게 전달 (가이드와 동일, auto=false). 베이/단 미선택이면 클리어.
  const _suppressBay = !!(bayView && bayView.suppressBayActivity);   // 3.48 따라가기 — 터미널에서 받은 베이를 «사람이 고른 자리»로 올리지 않는다(수석 보드 live 되먹임 방지)
  useEffect(() => {
    if (guideMode || !inspector) return;  // 가이드는 GuidedWorkPanel이 따로 기록
    if (manualBay == null || !manualTier || _suppressBay) { fbSetInspectorActivity(inspector, voyageKey, workFilter).catch((e) => console.warn('[작업 활동 기록] 못 했어요(무해):', e && e.message)); return; }
    const g = manualGroups.find(x => x.center === manualBay);
    const bays = g ? [...g.bays].sort((a, b) => a - b) : [manualBay];
    const _nb = !!g?.noBay || manualBay < 0;   // 4.26-02: «자리 없음» 묶음(center -1)이 다 배치돼 목록에서 빠져도 -1 을 베이 번호로 보내지 않는다(수석 보드가 «-1» 의 숫자를 B1 로 읽었다)
    const bayLabel = _nb ? '미지정' : (bays.length > 1 ? `${bays[0]}-${bays[bays.length - 1]}` : String(bays[0]).padStart(2, '0'));
    const remain = _nb ? (g?.count || 0) : (manualTier === 'deck' ? (g?.deck || 0) : (g?.hold || 0));
    // TallyOne 1.55: 갱(호기)을 같이 보낸다 — 종전엔 빈 문자열이라 수석 화면에서 어느 갱인지 알 수 없었다.
    fbSetInspectorActivity(inspector, voyageKey, workFilter, { equip: equipNo || '', bayLabel, tier: manualTier, remain, auto: false }).catch((e) => console.warn('[작업 활동 기록] 못 했어요(무해):', e && e.message));
  }, [guideMode, inspector, voyageKey, workFilter, manualBay, manualTier, manualGroups, equipNo, _suppressBay]);
  //  ★ 3.48 베이뷰 — 덮개가 준 초기값(베이·단·자동·트윈)을 **위 리셋 효과 뒤에** 얹는다. 리셋 효과([workFilter])는 마운트 때도 한 번 돌아
  //    먼저 넣은 값을 지우므로, 효과 순서상 그 뒤에 두어야 남는다(감사 실측). 베이는 raw 번호를 받아 여기 `manualGroupCenterOf` 한 벌로 묶음 center 로 바꾼다.
  const _presetKey = bayView && bayView.presetCtx ? [bayView.presetCtx.seq, bayView.presetCtx.bay, bayView.presetCtx.tier, bayView.presetCtx.guide, bayView.presetCtx.twin].join('|') : '';
  //  ⚠ «프리셋으로 바뀐 그룹»의 표식은 seq 가 아니라 **여기서 값을 넣는 순간** 올리는 셈이어야 한다 — seq 는 덮개가 재렌더될 때 한 커밋 먼저 내려오고
  //    manualBay 는 아래 효과가 돈 다음 커밋에 바뀌므로, seq 로 가리면 GuidedWorkPanel 이 «진짜 그룹 변경»으로 읽어 단을 지운다(연막 실측).
  const [_presetApplied, _setPresetApplied] = useState(0);
  useEffect(() => {
    if (!bayView || !bayView.presetCtx) return;
    const p = bayView.presetCtx;
    _setPresetApplied((n) => n + 1);
    if (p.guide != null) setGuideMode(!!p.guide);
    if (p.twin != null) setSearchMode(p.twin ? 'twin' : 'single');
    if (p.bay !== undefined) { const c = p.bay == null ? null : manualGroupCenterOf(String(p.bay)); setManualBay(c); }
    if (p.tier !== undefined) setManualTier(p.tier || null);
    _snapArmedRef.current = !!p.memo;   // «물려받은 직후 1회 정리»가 방금 넣은 값을 비우지 않게 · 탭 기억으로 연 것은 지금 묶음에 없는 베이를 한 번 정리한다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [_presetKey]);
  //  ★ 4.25-02 — **작업 탭을 떠났다 돌아와도 자동/수동·베이·단이 그대로다.** 모의 작업(MCAP 2호기 `047` · 3호기 `051`) — 베이 그림 탭을 보고 오면
  //    이 패널이 새로 그려져(VoyagePage tab === 'search' 일 때만 있음) 자동이 수동으로, 고른 베이·단이 비어 매번 3번 다시 눌렀다.
  //    항차 + 검수원 + 작업 모드마다 기억한다(sessionStorage — 이 기기·이 창에서만, 앱을 닫으면 잊는다). 위 리셋([workFilter]) 뒤에 되살린다.
  //    ⚠ 호기는 열쇠에 넣지 않는다 — «다른 갱» 창에서 호기를 바꾸며 베이를 고르는 그 순간 그 호기의 옛 베이가 되살아나 방금 고른 베이를 덮는다.
  //      한 기기 = 한 검수원이고, 호기를 바꿔도 하던 베이는 그대로 두는 것이 종전 동작이다.
  //    되살린 베이가 지금 묶음에 없으면 위 «물려받은 직후 1회 정리» 가 품은 묶음으로 옮기거나 비운다.
  //    ⚠ 검수원 이름은 열쇠에 넣는다(감사 중 — 로그아웃은 새로고침을 안 해 같은 창에서 다음 사람이 앞사람의 베이·단을 물려받고 수석 보드에 그 자리로 올라갔다).
  //    ⚠ 베이뷰(bayView)는 적지도 되살리지도 않는다 — 덮개가 제 프리셋을 주고, «따라가기» 가 터미널에서 짐작한 베이를 사람이 고른 자리로 남기지 않는다(3.48 되먹임 방지 · 감사·2차 시뮬 기록).
  //      새 작업 화면을 거친 덮개(bayView.wctx)는 같은 기억에 **적기만** 한다(되살리지 않는다 — 덮개의 첫 자리는 useBayView 의 memo→preset 한 곳). 따라가기·보기의 자리는 적지 않는다.
  const _wctxKey = voyageKey && inspector && workFilter !== 'completed' && (!bayView || bayView.wctx) ? `gm_wctx|${voyageKey}|${inspector}|${workFilter}` : '';
  const _wctxReadyRef = useRef('');
  const _wctxWho = useRef(inspector);   // 덮개가 태어날 때의 사람 — 사는 동안 사람이 바뀌면 앞사람의 자리를 새 사람 칸에 적지 않는다
  useEffect(() => {
    _wctxReadyRef.current = '';
    if (!_wctxKey || bayView) return;
    {
      let sv = null;
      try { sv = JSON.parse(sessionStorage.getItem(_wctxKey) || 'null'); } catch (e) { sv = null; }
      if (sv && typeof sv === 'object') {
        _setPresetApplied((n) => n + 1);   // 베이·단을 같이 넣는 것이라 GuidedWorkPanel 이 «그룹 변경 → 단 지움» 으로 읽지 않게(베이뷰 프리셋과 같은 표식)
        if (typeof sv.guide === 'boolean') setGuideMode(sv.guide);
        //  «자리 없음» 묶음(−1 · 단 'none')은 되살리지 않는다 — 🅿 배치로 비면 «-1번 데크 작업 중 · 잔여 0» 이 남았다(감사 하). 베이·단은 진짜 묶음(>0)·홀드·데크만.
        const _okBay = sv.bay === null || (Number.isFinite(sv.bay) && sv.bay > 0);
        if (_okBay) setManualBay(sv.bay);
        if (_okBay && (sv.tier === null || sv.tier === 'hold' || sv.tier === 'deck')) setManualTier(sv.tier);
        _snapArmedRef.current = true;
      }
    }
    _wctxReadyRef.current = 'pending:' + _wctxKey;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [_wctxKey]);
  useEffect(() => {
    if (!_wctxKey) return;
    //  덮개: 프리셋이 들어오기 전의 첫 값은 사람의 자리가 아니다. 들어온 뒤에는 지금 값을 그대로 적는다(껐다 켜도 이어 적는다).
    if (bayView) { if (!_presetApplied || _wctxWho.current !== inspector) return; } else
    //  되살린 그 커밋의 값은 옛 키(앞 모드)의 것이라 적지 않는다 — 다음 커밋부터 적는다.
    if (_wctxReadyRef.current === 'pending:' + _wctxKey) { _wctxReadyRef.current = _wctxKey; return; }
    if (!bayView && _wctxReadyRef.current !== _wctxKey) return;
    if (viewCraneNow()) return;   // 5.76: 보는 동안의 자리는 남기지 않는다
    if (bayView && bayView.suppressBayActivity) return;   // 덮개의 따라가기·호기 보기·보기를 끝낸 직후 — 사람이 고른 자리가 아니다
    try { sessionStorage.setItem(_wctxKey, JSON.stringify({ guide: !!guideMode, bay: manualBay, tier: manualTier })); } catch (e) { /* 저장소 막힘 — 기억만 못 할 뿐 */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [_wctxKey, guideMode, manualBay, manualTier, !!(bayView && bayView.suppressBayActivity), bayView ? _presetApplied : 0]);
  //  ★ 4.40 — 미르 [이동]: 자동 가이드를 켜고 그 모드로(완료 보기였어도) — 장·단·«베이 먼저» 는 GuidedWorkPanel 이 제 묶음으로 맞춘다.
  //    질문 답 칸(askMode)은 닫는다(가이드 첫 카드가 바로 보이게 — «✕ 닫고 작업으로» 와 같다). 위 리셋·되살리기 효과 뒤에 둬야 같은 커밋에서 이 값이 남는다.
  //    모드가 바뀌는 [이동] 은 다음 커밋에 작업 맥락 되살리기(_wctxKey — 그 모드에 기억한 «수동»)가 가이드를 끈다 — 끝나기 전에는 모드·되살리기가 바뀔 때마다 다시 켠다(4.40 감사 상-2).
  //    끝난 [이동](요청 함 «끝남»)은 다시 켜지 않는다 — 탭을 떠났다 오거나 수동으로 바꾼 검수원의 선택을 덮지 않게(감사 상-1).
  useEffect(() => {
    if (!mirGoto || !mirGoto.seq || mirGotoFinished(mirGoto.seq)) return;
    if (mirGoto.mode && workFilter !== mirGoto.mode) { setWorkFilter(mirGoto.mode); return; }
    setGuideMode(true); setAskMode(false); setHandoverOpen(null);   // 5.61 — 손으로 연 인계서 요청도 같이 닫는다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mirGoto && mirGoto.seq, workFilter, _wctxKey]);
  //  3.48 베이뷰 — 지금 작업 맥락을 덮개에 올린다(아래 칸 그림·띠 글자가 이것을 본다). 값이 바뀔 때만.
  const _ctxCb = bayView && bayView.onWorkCtxChange;
  useEffect(() => {
    if (!_ctxCb) return;
    _ctxCb({ bay: manualBay, tier: manualTier, guide: guideMode, twin: searchMode === 'twin', noWorkLeft });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [_ctxCb, manualBay, manualTier, guideMode, searchMode, noWorkLeft]);
  // 1.26: shipLib(본선 구조·실적)을 ctx 로 내려보낸다 — "몇 대까지 싣나" 답변 근거.
  /* ★ 3.49 해치커버 자동 판정 — 검수사 «검수원 입력이 있으면 그건 우선 적용이고 입력이 없다면 따라가기 모드가 아닌 경우엔 알림».
       판정(utils.hatchEventsOf)·보고 상태(hatchReportedOf)·장수(hatchPanelCountOf)는 전부 한 벌. 내 호기 사건만 다룬다(두 검수원이 같은 장을 두 번 적지 않게) — 호기 미지정이면 전부.
       따라가기(bayView.follow)면 사람에게 묻지 않고 reports 에 auto:true 로 적는다(검수사 «틀리면 마지막에 수석이 수정»). 아니면 배너로 알리고 [보고]는 사람이 누른다. */
  const _hatchShipImo = voyage?.info?.imo || '', _hatchShipName = voyage?.info?.vsl || '';
  const _hatchDict = useMemo(() => { try { return getShipBayDictData(_hatchShipImo, _hatchShipName); } catch (e) { return null; } }, [_hatchShipImo, _hatchShipName]);
  const _hatchPages = useMemo(() => { try { return _hatchDict?.bayDef?.baysSummary ? (buildBayPagesFromSummary(_hatchDict.bayDef) || null) : null; } catch (e) { return null; } }, [_hatchDict]);
  //  1분 시계 — «크레인의 마지막 런 뒤 3분이 지났다»(닫힘 추정)는 새 실적이 안 와도 시간이 가면 성립한다. 실적이 멈춘 뒤에도 판정이 다시 돈다.
  const [_hatchTick, _setHatchTick] = useState(0);
  useEffect(() => { const id = setInterval(() => _setHatchTick((n) => n + 1), 60000); return () => clearInterval(id); }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const _hatchAll = useMemo(() => (isLoloShip || workFilter === 'completed') ? [] : hatchEventsOf(voyage, _hatchPages, Date.now()).events, [voyage, _hatchPages, isLoloShip, workFilter, _hatchTick]);
  const _hatchRep = useMemo(() => hatchReportedOf(voyage, _hatchPages), [voyage, _hatchPages]);
  const _myCrane = crewCraneNo(equipNo);
  const hatchPending = useMemo(() => _hatchAll.filter((e) => !_hatchRep.has(`${e.hatch}|${e.action}`) && (!_myCrane || !e.crane || e.crane === _myCrane)), [_hatchAll, _hatchRep, _myCrane]);
  const _hatchFollow = !!(bayView && bayView.follow);
  const _hatchGroupCenterOf = (b) => bayGroupCenter(b, manualBayPairs);
  //  사건의 모드(양하/선적)로 항차번호·장수를 고른다 — 양하 탭에 뜬 선적 닫힘을 양하 항차로 적지 않게(감사 지적).
  //  4.10 재감사(중-1): 알림 배너가 이 함수로 «총 N장» 을 센다 — 글자 하나마다 SearchPanel 이 다시 그려지므로 함수 정체성을 자료가 바뀔 때만 바꿔(배너 useMemo 가 그때만 다시 센다) raw EDI 파싱 비용이 입력을 느리게 하지 않게 한다.
  const hatchPanelCountFor = React.useCallback((bays, mode = workFilter, action) => hatchPanelCountOf(voyage, mode, bays, _hatchDict, (b) => bayGroupCenter(b, manualBayPairs), action), [voyage, workFilter, _hatchDict, manualBayPairs]);
  const hatchVoyFor = (mode = workFilter) => (mode === 'discharge' ? (voyage?.info?.voy_d || voyage?.info?.voy || '') : (voyage?.info?.voy_l || voyage?.info?.voy || ''));
  useEffect(() => {
    if (!_hatchFollow || !voyageKey || !hatchPending.length) return;
    if (!canRecordWorkNow()) return;   // 5.12: 관리자도 해치 자동 보고를 내 이름으로 남기지 않는다 · 3.51: 조회만은 보기만 — 자동 기록도 돌지 않는다(사람이 누른 것이 아니라 알릴 자리도 없다)
    const _sw = switchedAt();   // 5.26 감사 중6: 관리자에서 그 자리로 바뀐 뒤면 바뀌기 전 사건은 자동으로 내 이름에 적지 않는다(배너로 남는다)
    const todo = hatchPending.filter((e) => !_hatchInFlightAll.has(`${voyageKey}|${e.hatch}|${e.action}`) && !(_sw && Number(e.from) < _sw));
    if (!todo.length) return;
    for (const e of todo) _hatchInFlightAll.add(`${voyageKey}|${e.hatch}|${e.action}`);
    //  차례로 적는다(await) — 한 루프에서 연달아 쏘면 reports 키(Date.now())가 겹쳐 덮어썼다(감사 실측: 9건 → 경로 2개).
    (async () => {
      for (const e of todo) {
        const k = `${voyageKey}|${e.hatch}|${e.action}`;
        try {
          await recordHatchEvent(voyageKey, e, { vsl: _hatchShipName, voy: hatchVoyFor(e.mode), equip: equipNo || '', panelCount: hatchPanelCountFor(e.bays, e.mode, e.action), share: false, by: inspector || '' });
        } catch (x) { console.warn('[3.49] 따라가기 해치 자동 기록 실패 — 다음 갱신에 다시', x); _hatchInFlightAll.delete(k); }
      }
    })();
    //  현장은 화면을 안 본다 — 방금(30분 안) 일어난 것만 한 문장으로 알린다. 묵은 사건은 조용히 적는다.
    const fresh = todo.filter((e) => Date.now() - e.from < 30 * 60000);
    if (fresh.length) { try { speak(`${fresh.map((e) => `${e.bays.join(' ')}번 베이 커버 ${e.action === 'open' ? '열림' : '닫힘'}`).join(', ')} 자동 보고`); } catch (x) { /* 소리 꺼짐 */ } }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [_hatchFollow, voyageKey, hatchPending]);

  const manualCtx = { mode: workFilter, bayPairs: manualBayPairs, selectedGroup: manualBay, selectedTier: manualTier, shipLib,
    noBayCns: new Set((manualGroups.find(x => x.noBay)?.cns) || []),   // 4.23-01: «자리 없음» 묶음 명단 — 머리 수·🅿 목록과 같은 한 벌
    pier: voyage?.info?.pier || '',   // 1.68: ETA가 터미널 근무시간표(중식·야식 제외)로 계산하도록
    //  5.00-02(감사 권장): 죽은 값 gangs(voyage.info.gangs)를 뺐다 — 아무도 안 읽었고, 갱 수는 utils.gangsOfShift 한 벌이 info 에서 읽는다.
    //  3.6-01: 페이스 분모는 «접안~이안 실작업 시간»이다 — 그 시각과 항차 전체 완료를 같이 내린다.
    //  ⚠ 하나씩 고르지 말고 **항차 info 를 통째로** 싣는다 — 고르면 반드시 빠뜨린다(감사 두 번).
    //  ★ 3.24 — 거기에 **검수 시작·완료(작업 보고)** 두 칸을 얹는다. 검수사 «작업 시작 시간은 검수 시작이 시작입니다».
    //    `reports` 는 info 밖에 있어 통째로 실어도 안 따라온다 — 그래서 여기서 뽑아 붙인다(§4-4 판정 한 벌).
    info: { ...(voyage?.info || {}), ...voyageReportSpan(voyage) },
    voyageDoneAts: voyageDoneAts(voyage) };   // 3.6: 페이스 문지기가 갱 수를 봐야 상한이 맞다 — 종전 ctx.info.gangs 는 아무도 안 넣던 죽은 값이었다(감사 지적)

  //  5.73 — 새 작업 화면(베이뷰 자동 가이드)이면 이 패널은 자동 가이드만 그린다. 질문 답·초과분·해치 알림은 요소째 넘긴다(한 벌).
  const w2Pane = !!(bayView && bayView.work2 && guideMode && workFilter !== 'completed' && !isLoloShip);
  const openExtraAdd = () => {
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    setExtraModalOpen(true);
  };
  //  5.73 — 세 덩어리를 상수로(지금 자리 그대로 그린다. 새 작업 화면은 같은 요소를 판에 옮겨 그린다)
  const removeExtra = async (c) => {
                  if (!window.confirm(`초과 기록 삭제: ${c.cn}\n잘못 기록한 경우만 삭제하세요.`)) return;
                  try { await fbRemoveExtraContainer(voyageKey, 'discharge', c.cn); }
                  catch (e) { alert('삭제 실패: 신호를 확인하세요.'); }
                };
  const saveExtra = async ({ cn, info }) => {
          // 1.56: 초과 컨도 완료 기록이다 — 갱 없이 기록 금지 + equip 동봉(유일하게 빠져 있던 쓰기 경로).
          if (!canRecordWorkNow() && !(await askRecordSwitch('완료'))) return;   /* 5.26: 검수사 관리자면 그 자리 호기 창 */   // 3.51: 조회만은 보기만
      if (!getEquipNumber()) { alert(equipGateText()); return; }
          await fbAddExtraContainer(voyageKey, 'discharge', cn, inspector, info, getEquipNumber());
        };
  

  //  2단 — 새 그림인가(문패가 준 workOn·덮개가 준 work2) · 자동 가이드를 그리는가
  const nu = bayView ? !!bayView.work2 : (workOn && isLoloShip);
  const guideOn = guideMode && workFilter !== 'completed' && !isLoloShip;

  return {
    onOpenPlan, voyage, voyageKey, inspector, onOpenContainer, portMisData, rfSkip, esealBrief, pilotForecast, isLoloShip, diagAlerts, mode,
    onPlaceUnassigned, relayQuery, bayView, mirGoto, onListPlaceBay, searchMode, setSearchMode, loadTwinMode, setLoadTwinMode, guideMode, setGuideMode,
    workFilter, setWorkFilter, askMode, setAskMode, handoverOpen, setHandoverOpen, hatchN, setHatchN, pickWorkFilter, extraModalOpen, setExtraModalOpen,
    equipNo, allContainersData, allContainers, filteredContainers, dischCount, loadCount, completedByMode, extraList, manualBay, setManualBay, manualTier,
    setManualTier, manualBayPairs, listOnlyN, manualGroups, tierLeftOf, noWorkLeft, _suppressBay, _presetApplied, _hatchShipName, hatchPending,
    _hatchFollow, hatchPanelCountFor, hatchVoyFor, manualCtx, w2Pane, openExtraAdd, removeExtra, saveExtra, nu, guideOn,
  };
}
