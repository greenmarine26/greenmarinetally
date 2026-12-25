// 수석 상황판의 그림 조각 — 지금 화면(LiveShipCard)과 새 화면이 같이 쓰는 한 벌(EDI 펴기·실적 자리·장 목록·맞바꿈 겹치기·완료 베이 줄 · 호기·베이 그림 칸 · 별첨). ChiefDashboard.jsx 에서 그대로 옮겼다.
import React, { useMemo, useState } from 'react';
import { LegendHero, LegendRows, LegendFE, LegendCompactRow } from '../components/LegendMotion.jsx';
import { FitBox } from '../components/FitBox.jsx';
import { shownInfo } from '../portMisMatch.js';
import { useKeyInfo } from '../components/KeySlotNotice.jsx';
import { mfnSwapSuspectsOf, swapSuspectRowsOf, mgnLeftNote, mgnCountsOf, craneCountOf, ownDirCns, legendLiveOf, bayDoneSplitOf, bayDoneTextOf, emptySplitLabel, fullEdiMapOf, applySwapFix, swapFixList, pickCarrierOp } from '../utils.js';
import BayPlan from '../components/BayPlan.jsx';
import { getShipBayDictData } from '../shipStructure.js';
import { buildBayPagesFromSummary } from '../cargoPlanCore.js';
import { shipOpMapper } from '../data/tallyFormats.js';
import TermBoardPanel from '../components/TermBoardPanel.jsx';
import { craneViewOf, boardTitlePx } from '../boardCore.js';
function LegendCell({ e }) {
  if (!e || !e.n) return <><td className="pl-1 pr-0 text-right text-dim-600">-</td><td className="pl-0 pr-1"></td></>;
  return <><td className="pl-1 pr-0 text-right whitespace-nowrap" style={{ fontVariantNumeric: 'tabular-nums' }}><span className={e.done === e.n ? 'text-emerald-300 font-bold' : e.done ? 'text-dim-100' : 'text-dim-500'}>{e.done}</span></td><td className="pl-0 pr-1 text-left text-dim-500 whitespace-nowrap" style={{ fontVariantNumeric: 'tabular-nums' }}>/{e.n}</td></>;
}

//  보드 통계 칸 «한 줄 요약» — 별첨 표와 같은 L(legendLiveOf) 에서: 선사별 · 화물 종류(일반 밖) · 규격별 계(20'·40'·45' — 별첨3 계 열과 같은 수).
export function compactLegendLine(L) {
  const parts = [];
  for (const [k, e] of L.carriers || []) parts.push(`${k} ${e.total.done}/${e.total.n}`);
  for (const [k, e] of L.cargos || []) if (k !== '일반') parts.push(`${k} ${e.total.done}/${e.total.n}`);
  for (const sz of ['20', '40', '45']) {
    const f = L.fe?.[sz]; if (!f) continue;
    const n = f.F.n + f.E.n; if (!n) continue;
    parts.push(`${sz}' ${f.F.done + f.E.done}/${n}`);
  }
  return parts.join(' · ');
}

/*  ★ 3.35 — 실시간 작업 보드의 한 칸. **«BAY (12)13» 을 배율 밖에서 크게 그린다.**
    검수사 2026-09-09 — «베이표기 글자 이야기 입니다» · «그걸 한눈에 들어 오게 하되 **베이크기 확대 축소에 상관없이** 크게».
    ⚠ 그림은 `FitBox` 가 `transform: scale()` 로 줄인다. 제목이 그 안에 있으면 같이 줄어
      실측 **11px × 배율 0.6 ≈ 6.6px** — 수석이 한눈에 못 읽었다. 확대해도 그림과 같은 비율로 커질 뿐이라
      «확대 축소에 상관없이» 가 안 됐다.
    ⇒ 제목만 `scale()` **밖**으로 뺀다 — `BayPlan` 이 `onTitles` 로 그 장들의 제목을 올려 주고 여기서 고정 px 로 그린다.
      배율을 아무리 줄여도 이 글자는 그대로다. 그림 안 제목은 `titleOut` 으로 감춰 두 번 안 나오게 한다.
    ⚠ 제목은 **BayPlan 이 만든 그것**이다(«BAY (12)13» 짝 표기 포함) — 여기서 다시 짓지 않는다(규범 §4-4). */
function BoardBayCell({ px = 24, fit = {}, plan = {} }) {
  const [titles, setTitles] = useState([]);
  //  ⚠ 제목은 **BayPlan 이 만든 그것 하나뿐**이다 — 여기서 `c.bay` 로 다시 짓지 않는다(규범 §4-4).
  //    아직 안 올라왔거나(첫 렌더) 그 장이 사전에 없으면 **아무것도 안 적는다** — 그림이 그 사정을 말한다.
  const show = titles;
  return (
    <>
      {show.length ? (
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 py-0.5">
          {show.map((t) => (
            <span key={t} className="mono font-black text-amber-300" style={{ fontSize: px, lineHeight: 1.05 }}>{t}</span>
          ))}
        </div>
      ) : null}
      <FitBox {...fit}><BayPlan {...plan} titleOut onTitles={setTitles} /></FitBox>
    </>
  );
}

//  배 한 척의 그림 재료. 훅이라 그리는 부품 맨 위에서 부른다.
/** 그 배의 «장(해치)» 목록 — 베이사전이 없으면 null. 베이 묶음을 세는 두 화면이 같이 쓴다. */
export function boardPagesOf(voyage, key) {
  const imo = voyage?.info?.imo, nm = voyage?.info?.vsl;
  if (!imo && !nm) return null;
  try {
    const dict = getShipBayDictData(imo, nm, { vslCode: String(key || '').split('_')[0], callsign: voyage?.info?.callsign || '', vslFull: voyage?.info?.vslFull || nm || '' });
    if (!dict?.bayDef?.baysSummary) return null;
    return buildBayPagesFromSummary(dict.bayDef) || null;
  } catch (e) { console.warn('[보드] 베이사전 장 목록 실패 — 해치 묶기는 폴백으로 갑니다', e); return null; }
}
export function useBoardShip({ voyage = null, v, nowMin = 0 }) {
  //  ★ 3.11: 오른쪽 = 호기마다 **지금 작업 중인 베이 그림 한 장**(베이플랜과 같은 BayPlan, onlyBay) — 검수사 «앞에 베이를 원한게 아니고 보이는 베이를 원한것».
  //    컨 목록은 ChiefBayEdit 와 같은 길(fullEdiMapOf + records 실적 자리 — 3.7-08 카토스 자리가 여기 들어 있다). 완료 초록은 completed 한 벌.
  //  감사(성능): voyages 구독은 어느 항차든 바뀌면 통째로 새 객체라 객체 참조를 deps 로 두면 틱마다 raw BAPLIE 를 다시 파싱하고 BayPlan 전부가 다시 돈다.
  //  ⇒ ediMap 은 원시값(uploadedAt·sizeBytes·컨 수·맞교환 수)으로, 실적 자리는 서명 문자열(내용이 같으면 같은 배열)로 붙잡는다.
  const ediMaps = useMemo(() => {
    const out = {};
    for (const mode of ['discharge', 'loading']) { const sec = voyage?.[mode]; out[mode] = sec ? applySwapFix(fullEdiMapOf(sec), swapFixList(voyage)) : {}; }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voyage?.discharge?.raw?.edi?.uploadedAt, voyage?.discharge?.raw?.edi?.sizeBytes, Object.keys(voyage?.discharge?.ediContainers || {}).length,
      voyage?.loading?.raw?.edi?.uploadedAt, voyage?.loading?.raw?.edi?.sizeBytes, Object.keys(voyage?.loading?.ediContainers || {}).length, swapFixList(voyage).length]);
  const recSig = ['discharge', 'loading'].map((mode) => { const r = voyage?.[mode]?.records || {}; let sg = mode; const _oc = {}; for (const cn of Object.keys(r)) { const x = r[cn] || {}; if (x.op) _oc[x.op] = (_oc[x.op] || 0) + 1; if (x.bay_actual != null || x.planTaken || x.bay_assign) sg += `|${cn}:${x.bay_actual}-${x.row_actual}-${x.tier_actual}${x.planTaken ? 'T' : ''}${x.bay_assign ? `>${x.bay_assign}-${x.row_assign}-${x.tier_assign}` : ''}`; } return sg + `§${Object.keys(r).length}` + Object.keys(_oc).sort().map((k) => k + _oc[k]).join(','); }).join('#');   // 3.13: 정해 준 자리도 서명에   // 3.66-01(재감사): 리스트 수·선사 분포도 — 세관이 EDI 뒤에 와도 켜 둔 보드의 그림·별첨 선사가 바로 바뀐다
  //  ★ 3.15: **그 배의 «장(해치)» 목록** — 보드가 세는 묶음과 BayPlan 이 그리는 장을 같게 만든다(`hatchEvenOf` 가 이것을 받는다).
  //    BayPlan 안에서 하는 두 호출(getShipBayDictData → buildBayPagesFromSummary)과 같은 길이다. 사전이 없으면 null 이고,
  //    그때는 홀수를 «홀로 선 앞홀수»로 보는 같은 폴백을 양쪽이 함께 쓴다.
  const boardPages = useMemo(() => {
    return boardPagesOf(voyage, v.key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voyage?.info?.imo, voyage?.info?.vsl, v.key]);
  //  ★ 5.44-01 — 맞바꿈 의심 판정 한 번(그림 겹치기 · «양하 남은» 줄의 MGN 후보 수가 같은 답).
  const keyInfo = useKeyInfo(voyage);   // 5.64: 보드 베이 그림의 비어 있는 키자리 «키»
  const swapBoard = useMemo(() => { try { return voyage ? mfnSwapSuspectsOf(voyage, null, nowMin ? nowMin * 60000 + 59999 : Date.now()) : null; } catch (e) { console.warn('[5.44-01 맞바꿈 의심] 상황판 판정 실패 — 계획 자리 그대로 그립니다', e); return null; } }, [voyage, nowMin]);
  const boardContainers = useMemo(() => {
    const out = {};
    //  3.31: 보드 별첨1(선사별)·베이 그림 색도 마감텔리와 같은 선사 코드로(감사 지적).
    const _spOpB = shipOpMapper(String(voyage?.info?.vsl || '').toUpperCase(),
      ['discharge', 'loading'].flatMap((m) => [
        ...Object.values(voyage?.[m]?.ediContainers || {}), ...Object.values(voyage?.[m]?.records || {}),
      ]).map((c) => c && c.op));
    const pad2 = (x) => String(x ?? '').padStart(2, '0');
    for (const mode of ['discharge', 'loading']) {
      const sec = voyage?.[mode]; if (!sec) { out[mode] = []; continue; }
      const recAll = sec.records || {};
      const recMap = {}; for (const cn of ownDirCns(recAll, mode)) recMap[cn] = recAll[cn];   // 감사: 반대 방향 오염 기록은 베이플랜 탭처럼 거른다
      out[mode] = Object.values(ediMaps[mode]).map((e) => {
        const rec = recMap[e.cn] || {};
        const gone = rec.bay_actual === '__STG__' || !!rec.planTaken;   // 감사: 임시창고·자리를 내준 컨은 탭처럼 격자에서 뺀다(한 칸 두 대 방지)
        const hasA = !gone && rec.bay_actual !== undefined && rec.bay_actual !== '' && rec.bay_actual !== null && !String(rec.bay_actual).startsWith('__');
        const hasG = !gone && !hasA && rec.bay_assign && rec.row_assign && rec.tier_assign && !String(rec.bay_assign).startsWith('__');   // 3.13: 자동 맞교환 자리
        //  3.66-01 (감사): 리스트 선사를 보지 않고 EDI 선사만 찍어, 같은 보드의 컨 상세(pickCarrierOp)와 선사가 갈렸다(DXQD 세관 SKR 이 여기만 DWS).
        const _opB = (rec.op || e.op) ? pickCarrierOp(rec.op, e.op, String(voyage?.info?.vsl || '').toUpperCase()) : e.op;
        return { ...e, op: _opB ? _spOpB(_opB) : _opB, _inList: !!recMap[e.cn] || !!e._inList, _assigned: !!hasG, _assign_warn: hasG ? (rec._assign_warn || '') : '',
          bay: gone ? '' : pad2(hasA ? rec.bay_actual : hasG ? rec.bay_assign : e.bay), row: gone ? '' : pad2(hasA ? rec.row_actual : hasG ? rec.row_assign : e.row), tier: gone ? '' : pad2(hasA ? rec.tier_actual : hasG ? rec.tier_assign : e.tier) };
      });
    }
    //  ★ 5.43-01 덧붙임 — 양하 그림에 맞바꿈 의심을 겹친다(항차 화면 베이 그림과 같은 swapSuspectRowsOf 한 벌 — 남은 목록 컨은 MFN 의 입항 원래 자리에 «MGN», 계획 자리는 양하된 칸 «MFN»).
    //  5.44-01 — MFN 행(입항 원문의 타항 행)에 양하 유닛 표식·평택 POD 를 얹어 별첨·게이지·«남은» 줄이 머리줄(computeStats — ptkDischargeUnitsOf)과 같은 유닛으로 센다.
    try { if (out.discharge && out.discharge.length && swapBoard) out.discharge = swapSuspectRowsOf(out.discharge, swapBoard); }
    catch (e) { console.warn('[5.43-01 맞바꿈 의심] 상황판 베이 그림 겹치기 실패 — 계획 자리 그대로 그립니다', e); }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ediMaps, recSig, voyage?.info?.vsl, voyage?.discharge?.completed, voyage?.discharge?.termWork, swapBoard]);   // 3.31: 배가 바뀌면 선사 별칭도 다시 · 5.43-01: 완료·실적이 바뀌면 맞바꿈 의심도 다시
  //  ★ 4.41 «완료·남은 베이» — 검수사 2026-10-21 05:09 «어디가 완료 되었는지 한눈에 보이질 않습니다 … 작업완료된 베이가 많으면 남은 베이를 보여주거나 이제 시작된것이 라면 완료된 베이를».
  //    자리 — 오른쪽 그림 칸 머리줄(«호기별 작업 베이» · «터미널 본선 현황» · «지금 작업 중인 베이»)의 늘 비어 있는 오른쪽.
  //    검수사 06:22 «저는 이곳 우측이 항상 비어 있어서 이곳을 사용할줄 알았는데 지금 사용한곳은 그거 없어도 복잡한곳인데» — 첫 판은 왼쪽 통계 칸에 넣었다가 옮겼다.
  //    판정은 utils.bayDoneSplitOf 한 벌(분모 = 별첨 · 장 = 그림과 같은 boardPages · 사전 없으면 줄 없음).
  const bayLines = !voyage ? [] : ['discharge', 'loading'].filter((m) => (boardContainers[m] || []).length).map((m) => {
    const S = bayDoneSplitOf(boardContainers[m], m, voyage[m]?.completed, boardPages);
    const _mg = m === 'discharge' && swapBoard && (S.n - S.done) > 0 ? mgnLeftNote(mgnCountsOf(swapBoard.pairs).cand) : '';   // 5.44-01: 남은 컨 가운데 MGN 후보(mfnSwapSuspectsOf 한 벌)
    const txt = bayDoneTextOf(S) + (_mg && bayDoneTextOf(S) ? ` · ${_mg}` : '');
    return txt ? { m, S, txt } : null;
  }).filter(Boolean);
  return { ediMaps, boardPages, keyInfo, swapBoard, boardContainers, bayLines };
}

//  호기(또는 베이) 그림 칸. 펴기·균등 배율 상태를 부른 부품이 갖도록 훅으로 둔다(부품 나무와 다시 그리는 때가 종전 그대로).
export function useCranePanel({ voyage = null, v, workers, showAi = false, cranes = [], rows = 1, focused = false, zoom = 1, portMisData = null, onOpen, onOpenContainer = null, cardRef, keyInfo, boardPages, boardContainers, bayLines, layout = 'col' }) {
  //  그림에 줄 수 있는 높이 — 보드 높이(100vh − 9rem)를 줄 수(최대 4)로 나누고 카드·호기 머리(≈ 60px)를 뺀다. 포커스(그 배만)면 한 줄 전부.
  const fmtAgo = (t) => { if (!t) return ''; const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? '방금' : m < 60 ? `${m}분 전` : `${Math.floor(m / 60)}시간 전`; };
  const wide = typeof window !== 'undefined' && window.innerWidth >= 640;   // sm 이상 = 가로 배치(줄 높이가 정해짐) → 칸 높이를 재서 채운다
  const fitMaxH = React.useCallback(() => {
    const boardH = Math.max(320, window.innerHeight - 144);
    const perRow = boardH / Math.max(1, Math.min(focused ? 1 : rows, 4));
    //  ★ 3.35 — 베이 표기 줄이 그림 **위**에 새로 생겼으므로 그만큼 빼야 예산이 맞다(감사 지적).
    //    안 빼면 칸이 줄 예산보다 그 높이만큼 커져 검수사 «스크롤 없는 상태에서 최적의 화면»(3.11)이 깎인다.
    //    PC 경로(fill)는 `boundsRef` 를 FitBox 제 상단에서 재므로 저절로 빠진다 — 여기는 폰 경로다.
    const titleRow = Math.ceil(24 * 1.05) + 4;   // 고정 px 중 가장 큰 것 + 위아래 여백(py-0.5)
    return Math.max(120, Math.floor(perRow) - 60 - titleRow);
  }, [rows, focused]);
  //  ★ 3.19 — **호기 칸을 균등 크기로.** 검수사 2026-09-06 «이화면만 균등크기로 조정해주고».
  //    칸마다 제 그림에 맞춰 배율을 따로 잡으면 그림 크기가 제각각이 된다(실화면 — 4호기만 크게 보였다).
  //    각 칸이 알려 준 «혼자면 이 배율» 중 **가장 작은 것**을 모두에 되돌려 준다.
  const fitsRef = React.useRef({});
  const [groupFit, setGroupFit] = useState(null);
  //  ★ 3.30 — **호기 칸 상한 3 을 누르면 펴진다**(검수사 확답 2026-09-08 «③3 유지하고 «+N호기 더»를 누르면 펴지게»).
  //    «최대 3갱까지» 는 2갱 시절 요구인데 부두 정본은 **PCTC 4호기 · 동방 5호기**(utils.equipNumbersForPier)다.
  //    4갱이면 한 갱(25%), 5갱이면 두 갱(40%)의 작업 베이 그림이 화면에서 통째로 사라졌고,
  //    동방 경로(boardBaysOf)는 «+N호기 더» 안내조차 없이 조용히 빠졌다(2026-09-08 감사).
  //    ⇒ 기본은 3칸 그대로 두고(자리가 좁아지는 것을 검수사가 싫어하셨다), 누르면 전부 편다.
  const [craneOpen, setCraneOpen] = useState(false);
  const reportFit = React.useCallback((key) => (v) => {
    if (!(v > 0)) return;
    const cur = fitsRef.current;
    if (cur[key] && Math.abs(cur[key] - v) < 0.005) return;
    cur[key] = v;
    const min = Math.min(...Object.values(cur));
    setGroupFit((g) => (g != null && Math.abs(g - min) < 0.005 ? g : min));
  }, []);
  const bayHead = bayLines.length ? (
    <span className="ml-auto min-w-0 flex items-center gap-3 flex-wrap justify-end text-sm font-bold" data-board-baydone="head">
      {/* 재감사 2026-10-21: 줄마다 nowrap 이면 폰 시트(360·390)에서 긴 줄(«남은 — 데크 16(5)·20(40)… 홀드 …» 약 465px)이 칸을 넘어 가로 스크롤이 생긴다 — 폰은 접고 컴(sm)만 한 줄 */}
      {bayLines.map(({ m, S, txt }) => (
        <span key={m} className="min-w-0 sm:whitespace-nowrap [overflow-wrap:anywhere]" data-baydone={m} data-baydone-show={S.show}>
          <span className={m === 'loading' ? 'text-amber-300' : 'text-blue-300'}>{m === 'loading' ? '선적' : '양하'}</span>{' '}
          <span className={S.show === 'left' ? 'text-orange-200' : 'text-emerald-300'}>{txt}</span>
        </span>
      ))}
    </span>
  ) : null;
  const modeOfBoard = cranes.find(c => c.mode)?.mode || (v.dis.total > 0 ? 'discharge' : 'loading');
  const cranePanel = (() => {
    const { shown, more, bays, bayMore, lastApp: _lastApp, appStale: _appStale, canDraw: _canDraw, termOnly: _termOnly, boxes } = craneViewOf({ voyage, cranes, workers, pages: boardPages, craneOpen });
    //  단추는 **두 갈래가 함께 쓰는 한 벌**이다 — 종전에는 호기 갈래에만 있어서 동방 배는
    //  «+N 더»를 눌러 볼 길이 아예 없었다(감사가 잡은 «절반 미배송»).
    const openBtn = (hidden) => ((hidden > 0 || craneOpen) && (
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setCraneOpen((o) => !o); }}
        className="px-1.5 py-0.5 rounded-btn border border-line bg-ink-900/60 text-cyan-200 font-bold hover:bg-ink-800"
        title={craneOpen ? '칸을 셋으로 되돌립니다' : `안 보이는 ${hidden}칸까지 폅니다`}
      >{craneOpen ? '↩ 접기' : `+${hidden}칸 더 ▾`}</button>
    ));
    if (bays.length && !_appStale) return (
      <div className="sm:w-[75%] sm:h-full sm:min-h-0 sm:border-l sm:border-line sm:pl-1 flex flex-col gap-0.5">
        <div className="text-2xs text-dim-400 font-bold flex items-center gap-1.5 flex-wrap">
          <span>지금 작업 중인 베이</span>
          <span className="text-dim-500 font-normal"> · {cranes.length ? `${cranes.map((c) => `${c.no}호기 ${craneCountOf(c).text}`).join(' · ')} — ` : ''}호기별 자리가 안 와 베이로 묶었습니다</span>
          {openBtn(bayMore)}
          {bayHead}
        </div>
        <div className={`grid gap-1 items-start sm:items-stretch sm:flex-1 sm:min-h-0 grid-cols-1 ${bays.length >= 5 ? 'sm:grid-cols-5' : bays.length === 4 ? 'sm:grid-cols-4' : bays.length >= 3 ? 'sm:grid-cols-3' : bays.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-1'}`}>{/* 4.24: 폰(시트)은 베이 그림을 세로로 한 칸씩 — 컴(sm 이상)은 종전 그대로 N칸 */}
          {bays.map((b) => (
            <div key={`${b.mode}-${b.bay}`} className="flex flex-col gap-0 bg-ink-900/60 border border-line rounded-btn px-0.5 py-0.5 min-w-0 sm:min-h-0" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-baseline gap-1.5 mono text-2xs flex-wrap">
                <span className="text-sm font-black text-cyan-200">베이 {b.bay}</span>
                <span className={b.mode === 'loading' ? 'text-amber-200' : 'text-blue-200'}>{b.mode === 'loading' ? '선적' : '양하'} {b.n}대</span>
                <span className={`ml-auto ${(Date.now() - (b.lastAt || 0)) < 10 * 60000 ? 'text-emerald-300' : 'text-amber-300'}`}>{fmtAgo(b.lastAt)}</span>
              </div>
              <BoardBayCell px={boardTitlePx(bays.length)}
                fit={{ fill: wide, boundsRef: cardRef, maxH: wide ? null : fitMaxH, boost: zoom, onFit: reportFit(`b${b.mode}-${b.bay}`), force: groupFit }}
                plan={{ keyInfo, containers: boardContainers[b.mode] || [], compMap: voyage?.[b.mode]?.completed || {},
                  xrayMap: voyage?.[b.mode]?.xrayList || {}, mode: b.mode,
                  shipImo: voyage?.info?.imo, shipName: voyage?.info?.vsl, voyageInfo: voyage?.info, voyageKey: v.key,
                  onOpenContainer: (cc) => { if (onOpenContainer && cc?.cn) onOpenContainer(cc, b.mode); else onOpen(); },
                  onlyBay: b.bay, compactZoom: 0.36, onlyLayout: layout }} />
            </div>
          ))}
        </div>
      </div>
    );
    const termBlock = _termOnly ? <TermBoardPanel info={shownInfo(portMisData, voyage.info)} /> : null;
    return (
      <div className="sm:w-[75%] sm:h-full sm:min-h-0 sm:border-l sm:border-line sm:pl-1 flex flex-col gap-0.5">   {/* 2갱이면 75/2 · 3갱이면 75/3 (grid-cols-N) · PC 는 줄 높이를 다 쓴다 */}
        <div className="text-2xs text-dim-400 font-bold flex items-center gap-1.5 flex-wrap">
          <span>{_appStale ? '터미널 본선 현황' : '호기별 작업 베이'}</span>
          {_appStale && <span className="text-amber-300 font-normal">· 앱 입력 마지막 {fmtAgo(_lastApp)} — 멈춘 동안은 터미널 표를 보입니다</span>}
          {openBtn(_termOnly && boxes.length === 0 ? 0 : more)}   {/* 4.03: 표가 호기 칸을 대신하면 «+N칸 더» 가 펼칠 것이 없다 */}
          {bayHead}
        </div>
        {/* ★ 4.03 — 검수사 2026-10-04 «수석대쉬보드의 실시간 작업 현황과 콘앱의 실시간 작업 현황이 검수사가 찍지 않으면 안보일 경우 PCTC의 선박별 본선 작업 현황과 동방의 선박별 본선작업 현황을 보여줄수 있게 해주세요».
            호기별 베이 그림을 하나도 못 그릴 때(= 검수원이 호기·자리를 안 찍음)만 터미널 현황 표를 채운다. 그림이 그려지는 배는 종전 그대로.
            동방은 QC 합계로 만든 «완료 기록이 와야 그림이 뜹니다» 칸이 이미 있는데, 그 숫자가 표에 다 들어 있어 표로 대신한다. */}
        {termBlock}
        {boxes.length === 0 ? (
          termBlock ? null : <div className="text-2xs text-dim-500">호기별 실적이 아직 없습니다 — 터미널 자료가 오면 여기 그 베이 그림이 뜹니다</div>
        ) : (
          <div className={`grid gap-1 items-start sm:items-stretch sm:flex-1 sm:min-h-0 grid-cols-1 ${boxes.length >= 5 ? 'sm:grid-cols-5' : boxes.length === 4 ? 'sm:grid-cols-4' : boxes.length >= 3 ? 'sm:grid-cols-3' : boxes.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-1'}`}>{/* 4.24: 폰(시트)은 세로 한 칸씩 · 컴은 종전 N칸 */}
            {boxes.map(c => (
              <div key={c.no} className="flex flex-col gap-0 bg-ink-900/60 border border-line rounded-btn px-0.5 py-0.5 min-w-0 sm:min-h-0" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-baseline gap-1.5 mono text-2xs flex-wrap">
                  <span className="text-sm font-black text-cyan-200">{c.no}호기</span>
                  <span className={`font-bold ${c.name ? 'text-emerald-200' : 'text-dim-500'}`}>{c.name ? `검수원 ${c.name}` : '검수원'}{/* 5.37-02: 이름 모르는 호기도 검수원은 있다 — 접속하면 «검수원 홍길동», 접속 안 하면 «검수원»(검수사 2026-12-04 04:30 · 04:53 «검수원 홍길동 접속한경우 검수원 접속안한 경우») */}</span>
                  {showAi && (!c.name || c.nameAi) && <span className="text-2xs text-dim-400" data-crane-ai={c.no} title={c.name ? '로그인 안 함 — 카톡·미르 등록으로 앱이 적은 작업자' : (c.nameGone ? `작업자 모름 — 마지막 ${c.nameGone}` : '작업자 모름')}>AI</span>}   {/* 5.35-05 검수사 2026-12-02 13:43 «2호기는 작업자 옆에 AI표기» · 13:45 «작업자를 모르는 선박들은 검수원 없음이 아니고 없음에 AI를 붙여주세요 예) 1호기 검수원 AI … AI를 크게 강조할 필요는 없습니다» */}
                  <span className={craneCountOf(c).mode === 'loading' ? 'text-amber-200' : 'text-blue-200'}>{craneCountOf(c).text}</span>
                  {/* 한 방향의 수만 보이는데 아래 두 글은 두 방향을 함께 센 수라, 보이는 수와 다를 때는 모두 몇 대인지 먼저 적는다 */}
                  {((c.fold && c.fold.length > 0) || (c.relab && c.relab.n > 0)) && craneCountOf(c).n !== craneCountOf(c).total && <span className="text-dim-400" data-crane-total={c.no}>(양하·선적 모두 {craneCountOf(c).total}대)</span>}
                  {/* 4.58: 호기 교체 — 옛 호기는 줄에서 빠지고 여기에 «옛 호기 작업대수 N대 포함»으로 남는다 */}
                  {c.fold && c.fold.length > 0 && <span className="text-dim-400" data-crane-fold={c.no}>{c.fold.map((f) => `(${f.from}호기 작업대수 ${f.n}대 포함)`).join(' ')}</span>}
                  {/* 4.84: 사람이 고른 호기가 터미널 베이와 달라 이 호기로 읽은 입력 — 저장값은 그대로 */}
                  {c.relab && c.relab.n > 0 && <span className="text-amber-300" data-crane-relab={c.no}>{`(입력 호기와 다름 ${c.relab.n}건 · ${Object.entries(c.relab.from).map(([k, n]) => `${k}호기로 입력 ${n}`).join(' ')})`}</span>}
                  {/* 3.38: 동방도 시각으로 호기·베이를 갈랐으면 그 자리를 말한다 — 자리가 붙은 뒤에도 «자리 없음»이 남으면 화면이 거짓말을 한다 */}
                  {c.qc ? <span className="text-dim-400">양 {c.dis} · 선 {c.lod}{c.bay && /\d/.test(String(c.bay)) ? ` · 베이 ${c.bay}` : ' · 자리 없음(동방)'}</span> : (c.row || c.tier) ? <span className="text-dim-400">{c.bay ? `베이 ${c.bay}` : ''} {c.row || '--'}-{c.tier || '--'}</span> : null}
                  <span className={`ml-auto ${(Date.now() - (c.lastAt || 0)) < 10 * 60000 ? 'text-emerald-300' : 'text-amber-300'}`}>{c.src === 'live' ? '앱 접속' : fmtAgo(c.lastAt)}</span>
                </div>
                {c.bay && /\d/.test(String(c.bay)) && voyage ? (
                  <BoardBayCell px={boardTitlePx(boxes.length)}
                    fit={{ fill: wide, boundsRef: cardRef, maxH: wide ? null : fitMaxH, boost: zoom, onFit: reportFit(`c${c.no}`), force: groupFit }}
                    plan={{ keyInfo, containers: boardContainers[c.mode || modeOfBoard] || [], compMap: voyage?.[c.mode || modeOfBoard]?.completed || {},
                      xrayMap: voyage?.[c.mode || modeOfBoard]?.xrayList || {}, mode: c.mode || modeOfBoard,
                      shipImo: voyage?.info?.imo, shipName: voyage?.info?.vsl, voyageInfo: voyage?.info, voyageKey: v.key,
                      onOpenContainer: (cc) => { if (onOpenContainer && cc?.cn) onOpenContainer(cc, c.mode || modeOfBoard); else onOpen(); },
                      onlyBay: c.bay, compactZoom: 0.36, onlyLayout: layout }} />
                ) : (
                  <div className="text-2xs text-dim-500 py-3 text-center">{c.qc ? '완료 기록이 와야 그림이 뜹니다' : '베이 미상'}</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  })();
  return cranePanel;
}

//  ★ 3.11: 별첨 표 실시간 — 검수사 «통계는 선박 밑에 빈공간에 별첨 자료처럼 실시간으로 채워 지는걸» · «/ 가 수직으로 같아야» · «통계 글씨는 작고».
//    입력은 그림과 같은 목록(boardContainers — 리스트 등재 _inList 포함, 감사: 인쇄 별첨 ptkContainers 와 같은 분모). 칸마다 완료/전체.
export function LegendBlock({ voyage = null, boardContainers }) {
  return (<>
      {voyage && (() => {
        const modes = ['discharge', 'loading'].filter(m => (boardContainers[m] || []).length);
        if (!modes.length) return null;
        const has45All = modes.some(m => { const L = legendLiveOf(boardContainers[m], m, voyage[m]?.completed); return L.fe['45'].F.n + L.fe['45'].E.n > 0; });
        const ncol = has45All ? 4 : 3;   // 20' 40' (45') 계 — 표 셋이 같은 열 수·같은 colgroup 이라 «/» 가 표 사이에서도 한 줄
        //  검수사 «통계가 항목간 간격이 너무 넓습니다. 조금 줄이면 글자를 조금 키워도» — 라벨 28%, 값 쌍은 «완료|/전체» 붙여 쓰고 줄 여백 0
        //  4.24: 45' 가 있어 값 칸이 여덟이면 라벨 28% → 22% · 글자 16 → 13px(아래 lsc-tables) — 25% 칸(1440 컴 340px)·폰 시트(360~390)에서 «106/106» 이 칸을 넘어 옆 칸과 겹쳤다(R34 실측 OBWH 45칸 · 4.22-04 부터 있던 것). 45' 없는 표는 종전 그대로.
        const lblPct = has45All ? 22 : 28;
        const colgroup = <colgroup><col style={{ width: `${lblPct}%` }} />{Array.from({ length: ncol * 2 }).map((_, i) => <col key={i} style={{ width: `${(100 - lblPct) / (ncol * 2)}%` }} />)}</colgroup>;
        //  제목은 표 위 한 줄(첫 열 안에 넣으면 좁은 폭에서 «20'» 과 겹친다 — 미리보기 실측)
        const head = (labels) => <thead><tr className="text-dim-400"><th className="text-left px-1"></th>{labels.map((l, i) => <th key={i} className="px-0 text-center" colSpan={2}>{l}</th>)}</tr></thead>;
        return (<>
          {/* ★ 4.24 한 줄 요약 — 컴에서 행이 낮으면(통계 칸 높이 210px 미만 · index.css lsc-*) 별첨 표 대신 모드마다 한 줄. 표 전체는 [⤢ 크게]·한 척일 때.
              숫자는 아래 표와 같은 L(legendLiveOf) 한 벌 — 선사별 · 화물 종류(일반 밖) · 규격별 계(별첨3 계 열). 폰(시트)과 높은 행은 표만 보인다. */}
          {/* 줄은 눌리지 않는다(shrink-0 — 낮은 칸(1366×768 «크게» 4척)에서 두 줄이 반씩 눌려 겹쳐 보였다, R34 ①-4).
              4.24 2차(감사 하-1 · 모의 확인 중하-2): 칸에 다 안 들어가는 줄을 칸 밖으로 넘겨(flex-wrap) 숨겼더니 «요약 없는 배» 로 읽혔다 —
              칸 안에서 위아래로 스크롤한다(4.23-01 별첨 표가 칸 안에서 스크롤되던 것과 같다). 줄은 사라지지 않는다. */}
          <div className="lsc-compact flex-1 min-h-0 overflow-y-auto flex-col gap-px text-xs leading-snug" style={{ scrollbarWidth: 'thin' }} data-board-compact="1">
            {modes.map(m => {
              const L = legendLiveOf(boardContainers[m], m, voyage[m]?.completed);
              if (!L.n) return null;
              const line = compactLegendLine(L);
              return <LegendCompactRow key={m} L={L} mode={m} line={`${m === 'loading' ? '선적' : '양하'} ${line}`} />;
            })}
          </div>
          <div className={`lsc-tables fs-keep flex-1 min-h-0 overflow-auto space-y-1 leading-tight ${has45All ? 'text-sm2' : 'text-base'}`}>{/* 4.24: 별첨 표는 그림처럼 4.22-04 글자(fs-keep) — «크게»에서 18px 로 키우면 25% 칸·폰 시트에서 «106/106» 이 칸을 넘었다(R34 실측). 머리·막대·요약·검수원·합계는 글자 모드를 따른다 */}
            {modes.map(m => {
              const L = legendLiveOf(boardContainers[m], m, voyage[m]?.completed);
              if (!L.n) return null;
              const tot = (arr) => { const t = { '20': { n: 0, done: 0 }, '40': { n: 0, done: 0 }, '45': { n: 0, done: 0 }, total: { n: 0, done: 0 } }; for (const [, e] of arr) for (const k of ['20', '40', '45', 'total']) { t[k].n += e[k].n; t[k].done += e[k].done; } return t; };
              const sizes = has45All ? ['20', '40', '45', 'total'] : ['20', '40', 'total'];
              const mk = (title, rowsIn) => (
                <div key={title}>
                  <div className="font-bold text-dim-300 px-1">{title}</div>
                  <table className="w-full border-collapse" style={{ tableLayout: 'fixed' }}>
                    {colgroup}{head(has45All ? ["20'", "40'", "45'", '계'] : ["20'", "40'", '계'])}
                    <tbody>{rowsIn.map(([k, e]) => <tr key={k} className="border-t border-line/60"><td className="px-1 text-dim-200 whitespace-nowrap truncate">{k}</td>{sizes.map(sz => <LegendCell key={sz} e={e[sz]}/>)}</tr>)}</tbody>
                  </table>
                </div>
              );
              const feRows = ['20', '40', '45'].filter(sz => sz !== '45' || has45All).map(sz => [sz + "'", [L.fe[sz].F, L.fe[sz].E, ...(has45All ? [{ n: 0, done: 0 }] : []), { n: L.fe[sz].F.n + L.fe[sz].E.n, done: L.fe[sz].F.done + L.fe[sz].E.done }]]);
              const modeK = m === 'loading' ? '선적' : '양하';
              return (
                <div key={m} className="space-y-1">
                  {/* 5.02 (검수사 2026-11-14 «복잡해서 눈에 잘 들어오지 않습니다 — 모션그래픽으로») : 별첨1·2 는 그림(고리·남음·안 끝난 줄만 펼침)이 먼저, 옛 표는 «표로 보기» 안에 그대로 둔다(숫자는 같은 L 한 벌). */}
                  <LegendHero L={L} rows={L.carriers} mode={m} />
                  <LegendRows title={`별첨1 · 선사별 (${modeK}) ${L.done}/${L.n}`} rows={L.carriers} mode={m} />
                  <LegendRows title={`별첨2 · 화물 종류별 (${modeK})`} rows={L.cargos} mode={m} />
                  <LegendFE title={`별첨3 · 규격별 F/E (${modeK})`} fe={L.fe} mode={m}
                    emptyLine={L.emptyRf.n > 0 ? emptySplitLabel(L.fe['20'].E.n + L.fe['40'].E.n + L.fe['45'].E.n, L.emptyRf.n) : ''} />
                  {/* 3.12: 선적은 표 넷 — 검수사 «선적은 표4개가 필요합니다 양하처럼 + 포트별». 5.02-04: 별첨3·4 도 그림으로, 옛 표는 «표로 보기» 안에 그대로(숫자는 같은 L 한 벌). */}
                  {m === 'loading' && L.pods.length > 0 && <LegendRows title={`별첨4 · 목적지별 (${modeK})`} rows={L.pods} mode={m} />}
                  <details data-legend-oldtables={m} className="px-1">
                    <summary className="text-xs text-dim-400 cursor-pointer select-none" style={{ minHeight: 'var(--tap-chip-pc)' }}>표로 보기 (별첨1~4)</summary>
                    {mk(`별첨1 · 선사별 (${modeK}) ${L.done}/${L.n}`, L.carriers.concat([['합계', tot(L.carriers)]]))}
                    {mk(`별첨2 · 화물 종류별 (${modeK})`, L.cargos.concat([['합계', tot(L.cargos)]]))}
                    <div>
                      <div className="font-bold text-dim-300 px-1">{`별첨3 · 규격별 F/E (${modeK})`}</div>
                      <table className="w-full border-collapse" style={{ tableLayout: 'fixed' }}>
                        {colgroup}{head(has45All ? ['Full', 'Empty', '', '계'] : ['Full', 'Empty', '계'])}
                        <tbody>{feRows.map(([k, cells]) => <tr key={k} className="border-t border-line/60"><td className="px-1 text-dim-200">{k}</td>{cells.map((e, i) => <LegendCell key={i} e={e}/>)}</tr>)}</tbody>
                      </table>
                      {/* 4.15-01 (검수사 2026-10-09 15:37): 리퍼 엠티가 있으면 «엠티 N(일반 · 리퍼 엠티)» — 인쇄 별첨3 과 같은 한 줄(utils.emptySplitLabel) */}
                      {L.emptyRf.n > 0 && <div className="px-1 text-dim-300">{emptySplitLabel(L.fe['20'].E.n + L.fe['40'].E.n + L.fe['45'].E.n, L.emptyRf.n)}</div>}
                    </div>
                    {m === 'loading' && L.pods.length > 0 && mk(`별첨4 · 목적지별 (${modeK})`, L.pods.concat([['합계', tot(L.pods)]]))}
                  </details>
                </div>
              );
            })}
          </div>
        </>);
      })()}
  </>);
}
