// 항차 화면의 새 그림(«돌아오기와 찾기») — 위 줄(칸에 대수) · 찾기·엠티실·더보기와 탭 본문 · «알릴 것» 판과 아래 탭. 저장·판정은 속(useVoyage)이 한다.
//   그림 함수에는 훅이 없다(HeldLine·FindPanel 은 제 작은 상태를 쥔 부품).
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { mirThreadAlive } from '../mir.js';
import { speakContainer } from '../voice.js';
import { KeySuspectLine, KeyUnknownBox } from '../components/KeySlotNotice.jsx';
import { parseNaturalQuery } from '../nlSearch.js';
import { summonMirIfCalled } from '../faceDock.js';
import { LivePrevPortNote } from '../components/PrevPortNote.jsx';
import { ArrowDown, ArrowUp, Package as PackageIcon } from 'lucide-react';
import { dupSealMap, isSentenceQuery, shiftSplitOf } from '../utils.js';
import ValidationBox from '../components/ValidationBox.jsx';
import { isAdminUser } from '../workChoice.js';
import { canOpenChief, isExecOnly } from '../staffList.js';
import { isOwnerName } from '../adminGuard.js';
import StatsTab from '../components/StatsTab.jsx';
import BayDictVerifyWidget from '../components/BayDictVerifyWidget.jsx';
import ReportTab from '../components/ReportTab.jsx';
import XrayTab from '../components/XrayTab.jsx';
import { getEquipNumber, koJosa, bookingFillOfSec, keepOnboardOf } from '../utils.js';
import { mfnItemsOf, mgnCountsOf } from '../utils.js';
import { APP_VERSION, isFullReefer, xraySealCheckOf } from '../utils.js';
import { logQuerySettled } from '../activityLog.js';
import { exportCheckerPlanXlsx } from '../rzorPlanExcel.js';
import DeckPlanView from '../components/DeckPlanView.jsx';
import RzorSeqInput from '../components/RzorSeqInput.jsx';
import { deckPlanDate as _deckPlanDate } from '../components/PrintableDeckPlan.jsx';
import FindHome, { FindTabs, Sheet } from '../find2/FindHome.jsx';
import { startButtonOf, resultShapeOf, findHitsOf, findOtherOf } from '../find2/findCore.js';
import { readBayLast } from '../lastPlace.js';
import { etaTextOf } from '../components/ExpectedTimeLine.jsx';
import { voyageSummaryOf } from '../components/VoyageSummaryCard.jsx';
import ScrollTopButton from '../components/ScrollTopButton.jsx';
import ModeSetup from '../voyage/ModeSetup.jsx';
import { detailOf, BackToFind } from '../voyage/VoyageWindows.jsx';
import EsealRangeCard from '../voyage/EsealRangeCard.jsx';
import ForecastCard from '../voyage/ForecastCard.jsx';
import ListTab from '../voyage/ListTab.jsx';
import LoloTab from '../voyage/LoloTab.jsx';
import WorkReportHistory from '../voyage/WorkReportHistory.jsx';
import ShipIntroCard from '../components/ShipIntroCard.jsx';
import PortMisCard from '../voyage/PortMisCard.jsx';
import { useAskSaves, useVoiceAsk } from '../voyage/useAsk.js';
import InlineAnswerCard from '../voyage/InlineAnswerCard.jsx';

export default function VoyageNew({ v }) {
  const { voyageKey, voyage, hasDis, hasLoa, showDis, showLoa, mode, pickSide } = v;
  //  ═══ 5.73 «돌아오기와 찾기» — 새 화면을 켠 기기에서만 부른다. 저장·판정은 지금 함수 그대로, 상자는 위에서 만든 것 그대로. ═══
  const segCount = (m) => {
    try { const x = voyageSummaryOf(voyage, m, shiftSplitOf(voyageKey || voyage?.info?.vsl || '', voyage)); return <span className="ml-1 mono text-xs2" data-find-seg={`${x.done}/${x.total}`}>{x.done}/{x.total}</span>; }
    catch (e) { console.warn('[5.73] 양하·선적 칸 대수 실패', e); return null; }
  };
  //  데이터 검증 상자는 한 벌 — «알릴 것» 판이 닫혀 있으면 컴의 [찾기]는 가운데에 둔다. 판을 열면 판에 그리고 가운데는 쉰다(두 곳에 함께 그리지 않는다 — 자동 읽기가 두 번 나가지 않게).
  return (
    <>
      {/* 모드 탭 (둘 다 있을 때만) */}
      {showDis && showLoa && (
        <div className="seg mb-3">
          <button
            onClick={() => pickSide('discharge')} aria-pressed={mode === 'discharge'}
            className={`seg-btn ${mode === 'discharge' ? 'on-dis' : ''}`}
          >
            <ArrowDown className="w-5 h-5"/>양하{!hasDis && <span className="text-2xs font-normal opacity-70">(자료 대기)</span>}{hasDis && segCount('discharge')}
          </button>
          <button
            onClick={() => pickSide('loading')} aria-pressed={mode === 'loading'}
            className={`seg-btn ${mode === 'loading' ? 'on-lod' : ''}`}
          >
            <ArrowUp className="w-5 h-5"/>선적{['pending', 'pending_pdf'].includes(voyage?.loading?.prePlan?.state) ? ' 예정' : ''}{!hasLoa && <span className="text-2xs font-normal opacity-70">(자료 대기)</span>}{hasLoa && segCount('loading')}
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

      {/* 5.74: 앞 항구(인천) 출항 한 줄 — 홈 카드와 같은 한 벌(prevPort.prevPortNotice) */}
      <LivePrevPortNote voyage={voyage} className="mb-2 text-sm font-bold text-sky-300 break-keep" style={{ marginBottom: 8 }} />

      {/* 5.73: 상자들은 위에서 한 번 만든 것을 쓴다. 새 화면에서는 이 줄에 그리지 않고 «알릴 것» 판에 그대로 모은다. */}



    </>
  );
}

//  데이터 검증 상자 — 한 벌. 컴의 [찾기]는 가운데 칸에, 그 밖에는 «알릴 것» 판에 그린다(둘 중 한 곳만).
function validBoxOf(v, findValid) {
  const { voyage, voyageKey, mode, sec, shiftingList, bundleRestCns } = v;
  return findValid && (
      <div className="mb-3" data-find-valid="1">
        <ValidationBox ediContainers={findValid.edi} records={findValid.rec} bookingFill={bookingFillOfSec(sec, mode)} mode={mode} shiftingList={shiftingList} voyageKey={voyageKey}
          dischargeEdi={voyage?.discharge?.ediContainers || null} keepOnboard={mode === 'discharge' ? keepOnboardOf(voyage) : null}
          mfnCns={mode === 'discharge' ? Object.keys(mfnItemsOf(voyage)) : null} bundleRestCns={bundleRestCns} planLoad={mode === 'loading' ? (voyage?.catosPlan?.load || null) : null} />
      </div>
  );
}

export function VoyageBodyNew({ v, boxes, note, DataTab }) {
  const { voyageKey, voyage, inspector, portMisData, resumeSpot, mode, setMode, findUi, tab, setTab, findSearch, setFindSearch, findRead, setFindRead, noticeOpen, setNoticeOpen, listSeed, setWorkStyle, setDetailC, isWide, setShowWorkReport, diagAutoSpeak, setShowSheetPhoto, setClosingOpen, listFilter, _mirOpenPlan, setRelayQ, _sideCanc, sec, ediMap, recMap, xrayMap, xraySeals, compMap, shiftCands, shiftingList, shiftCnSet, shiftInfo, swapS, containersBase, _rzorSrc, _isRzorVoy, _canRzorInput, _deckPlanEff, containers, _bowStern, setShowReefer, rfSummary, isLoloShip, rfSkipShip, esealInfo, briefCtx, bundleRestCns, wideFind, detailPanelHere, openList, resumeWork } = v;
  const { departInfo, boxKakao, boxSummary, boxDiag, boxDepart, boxReefer, boxLiveHold, boxCkBad, boxMade, boxCancelSusp, boxTermFix, boxPrePlan } = boxes;
  const { notice, findValid } = note;
  const renderDetail = detailOf(v);
  //  ═══ 5.73 «돌아오기와 찾기» — 새 화면을 켠 기기에서만 부른다. 저장·판정은 지금 함수 그대로, 상자는 위에서 만든 것 그대로. ═══
  //  컴(1024 이상)의 [찾기]는 «알릴 것» 판을 띄우지 않는다 — 판의 상자가 가운데 칸에 다 있어, 줄을 누르면 그 자리로 민다.
  const toMiddle = (key) => {
    const k = String(key || '');
    const at = k.startsWith('diag:') ? 'diag' : ({ rfpos: 'summary', nopos: 'summary', dup: 'summary', fr: 'summary', eseal: 'diag', lug: 'diag', mfn: 'diag' })[k] || k;
    const el = (at && document.querySelector(`[data-mid-at="${at}"]`)) || document.querySelector('[data-find-mid]');
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const openNotice = () => {
    if (notice && departInfo && notice.items[0]?.key === 'depart') { setClosingOpen(true); return; }   // 나40: 출항 빨강은 줄을 누르면 마감 점검 — 다른 알림은 줄 오른쪽 «▾»
    if (wideFind) { toMiddle(notice && notice.items[0]?.key); return; }
    setNoticeOpen(true);
  };
  //  데이터 검증 상자는 한 벌 — «알릴 것» 판이 닫혀 있으면 컴의 [찾기]는 가운데에 둔다. 판을 열면 판에 그리고 가운데는 쉰다(두 곳에 함께 그리지 않는다 — 자동 읽기가 두 번 나가지 않게).
  const boxValid = validBoxOf(v, findValid);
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
        notice={notice} onNotice={openNotice} onNoticeMore={() => (wideFind ? toMiddle(notice && notice.items[1]?.key) : setNoticeOpen(true))}
        onReport={() => setShowWorkReport(true)} onClosing={() => setClosingOpen(true)}
        onOpenContainer={(c) => setDetailC(c)}
        onShowInBay={isLoloShip ? null : (c) => { window.__findGoBay = parseInt(c.bay, 10); setTab('bay'); }}
        onOtherMode={() => setMode(other)} onMany={(q) => openList(null, q)}
        onOpenPlan={_mirOpenPlan} onAsk={(q) => { setRelayQ(q); setTab('search'); }}
        vsl={voyage?.info?.vsl || ''} pier={voyage?.info?.pier || ''} briefCtx={briefCtx} bowStern={_bowStern}
        detailPanel={detailPanelHere ? renderDetail('panel') : null}
        middle={wideFind ? (
          <>
            <div data-mid-at="depart">{boxDepart}</div>
            <div data-mid-at="valid">{boxValid}</div>
            <div data-mid-at="diag">{boxDiag}</div>
            <div data-mid-at="summary">{boxSummary}</div>
            <div data-mid-at="key">{mode === 'discharge' && <KeySuspectLine voyage={voyage} where="list" className="text-xs mb-2" />}</div>
            <div data-mid-at="hold">{boxLiveHold}</div>
            <div data-mid-at="ckbad">{boxCkBad}</div>
            <div data-mid-at="made">{boxMade}</div>
            <div data-mid-at="susp">{boxCancelSusp}</div>
            <div data-mid-at="rf">{boxReefer}</div>
            <div data-mid-at="termfix">{boxTermFix}</div>
            <div data-mid-at="preplan">{boxPrePlan}</div>
            <div data-mid-at="fc">{!_sideCanc && <ForecastCard voyage={voyage} mode={mode} inspector={inspector} />}</div>
          </>
        ) : null}
      />
    );
  };
  const moreMenu = () => {
    const row = (k, t, onClick) => <button key={k} type="button" onClick={onClick} data-find-more={k} className="w-full h-12 px-3 rounded-btn bg-ink-850 border border-line text-left text-sm2 font-bold text-dim-100">{t}</button>;
    const rows = (
      <>
        {row('who', `👤 ${inspector || '—'} · 바꾸기`, () => { window.location.hash = '#/login'; })}
        {row('list', `📋 ${mode === 'discharge' ? '양하' : '선적'} 검수 목록`, () => openList(null))}
        {!isExecOnly(inspector) && row('data', '📤 업로드', () => setTab('data'))}
        {row('stats', '📊 통계', () => setTab('stats'))}
        {row('report', '📋 결과 · 보낸 보고', () => setTab('report'))}
        {mode === 'loading' && !_sideCanc && row('sheet', '📷 기록지 사진으로 선적 자리 넣기', () => setShowSheetPhoto(true))}
        {row('sound', `🔊 소리 — 결과 읽어 주기 ${findRead ? '켬' : '끔'}`, () => setFindRead((v) => !v))}
      </>
    );
    const ver = <div className="text-center text-xs2 text-dim-400 py-1" data-find-version="1">{APP_VERSION}</div>;
    const shipHead = <div className="text-xs2 font-bold text-dim-300 pt-1">배 정보</div>;
    //  컴(1024 이상) — 왼쪽 단추 두 줄, 오른쪽에 배 정보·PORT-MIS·카톡(문패는 이때 아래에 따로 그리지 않는다)
    if (isWide) return (
      <div className="grid grid-cols-2 gap-4 items-start mb-3" data-find-more-menu="1">
        <div className="min-w-0">
          <div className="grid grid-cols-2 gap-1.5">{rows}</div>
          {ver}
        </div>
        <div className="min-w-0 space-y-1.5" data-find-more-side="1">
          {shipHead}
          <ShipIntroCard info={voyage?.info} inspector={inspector} portMisData={portMisData}/>
          <PortMisCard v={v} />
          {boxKakao}
        </div>
      </div>
    );
    return (
      <div className="space-y-1.5 mb-3" data-find-more-menu="1">
        {rows}
        {boxKakao}
        {ver}
        {shipHead}
      </div>
    );
  };
  return (
    <>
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
      {!_sideCanc && tab === 'list' && listFilter === 'reefer' && (
        <button type="button" onClick={() => setShowReefer(true)} data-find-reefer-check="1" className="w-full h-12 mb-2 rounded-btn bg-cyan-700 text-white text-sm2 font-black">🌡 온도 확인</button>
      )}
      {resumeSpot && resumeSpot.heldBy && <HeldLine spot={resumeSpot} />}
      {!noticeOpen && !wideFind && diagAutoSpeak && <div hidden>{boxDiag}</div>}{/* 자동 읽기를 켠 기기 — 판이 닫혀 있어도 새 경고를 읽는다 */}
      {tab === 'find' && findPanel()}
      {tab === 'eseal' && !(esealInfo && mode === 'loading') && <div className="text-center text-sm2 text-dim-300 py-8">엠티실 부착 대상이 없습니다.</div>}
      {!_sideCanc && tab === 'eseal' && mode === 'loading' && esealInfo && <EsealRangeCard voyageKey={voyageKey} info={esealInfo} inspector={inspector} voyInfo={voyage?.info} />}
      {tab === 'more' && moreMenu()}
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
      {!_sideCanc && tab === 'stats' && (
        <div className="space-y-3 lg:[&>div]:columns-2 lg:[&>div]:gap-3 lg:[&>div>*]:break-inside-avoid">
          {/* V9.15: BayDictVerifyWidget(자료 진단)은 업로드 탭으로 — 통계 탭 첫 화면은 통계여야 한다(전면 점검 2-5) */}
          <StatsTab containers={containers} compMap={compMap} xrayMap={xrayMap} mode={mode} voyage={voyage}/>
        </div>
      )}
      {!_sideCanc && tab === 'xray' && (
        <XrayTab voyage={voyage} voyageKey={voyageKey} mode={mode} containers={containers}
                 inspector={inspector}
                 xrayMap={xrayMap} xraySeals={xraySeals} compMap={compMap} portMisData={portMisData}
                 onOpenContainer={(c) => setDetailC(c)} onBack={() => setTab('find')}/>
      )}
      {!_sideCanc && tab === 'report' && (
        <div className="space-y-3 lg:space-y-0 lg:flex lg:gap-3 lg:items-start lg:[&>*]:flex-1 lg:[&>*]:min-w-0">
          {/* V9.19-01: 마감 텔리 카드는 수석 대시보드로 이동 — 검수원이 보면 안 되는 서류(사용자 확정 2026-07-28) */}
          <ReportTab
            voyageKey={voyageKey} mode={mode} voyageInfo={voyage.info}
            containers={containers} compMap={compMap} xrayMap={xrayMap} xraySeals={xraySeals}
          />
          {/* V9.16: 이 항차 작업 보고 이력 — 구독 함수는 있었는데 호출 0회였다(전면 점검 §1-7).
              검수원이 자기가 보낸 시작·중단·해치·콘박스 보고를 여기서 확인한다. */}
          <WorkReportHistory voyageKey={voyageKey} voyage={voyage} inspector={inspector || ''} startOpen={isWide}/>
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
    </>
  );
}

export function VoyageEndNew({ v, boxes, note }) {
  const { voyageKey, voyage, inspector, mirPlan, mode, tab, setTab, noticeOpen, setNoticeOpen, setWorkStyle, setShowPrintHub, _sideCanc, sec, shiftingList, isLoloShip, bundleRestCns } = v;
  const { boxLiveHold, boxCkBad, boxMade, boxCancelSusp, boxTermFix, boxPrePlan, boxDepart, boxReefer, boxSummary, boxDiag } = boxes;
  const { findValid } = note;
  //  ═══ 5.73 «돌아오기와 찾기» — 새 화면을 켠 기기에서만 부른다. 저장·판정은 지금 함수 그대로, 상자는 위에서 만든 것 그대로. ═══
  //  데이터 검증 상자는 한 벌 — «알릴 것» 판이 닫혀 있으면 컴의 [찾기]는 가운데에 둔다. 판을 열면 판에 그리고 가운데는 쉰다(두 곳에 함께 그리지 않는다 — 자동 읽기가 두 번 나가지 않게).
  const boxValid = validBoxOf(v, findValid);
  const noticeSheet = () => (
    <Sheet title="알릴 것" name="notice" onClose={() => setNoticeOpen(false)}>
      {boxDepart}
      {mode === 'discharge' && <KeySuspectLine voyage={voyage} where="list" className="text-xs mb-2" />}
      {boxDiag}
      {boxLiveHold}{boxCkBad}{boxMade}{boxCancelSusp}
      {boxReefer}{boxSummary}
      {boxValid}
      {boxTermFix}{boxPrePlan}
      {!_sideCanc && <ForecastCard voyage={voyage} mode={mode} inspector={inspector} />}
    </Sheet>
  );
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
  return (
    <>
      {noticeOpen && !v.wideFind && noticeSheet()}
      {!mirPlan && tab === 'list' && <BackToFind onClose={() => setTab('find')} />}{/* 5.73: 칩으로 연 목록의 뒤로가기는 [찾기]로 */}
      {(<FindTabs items={findTabs()} />)}
      {(<div className="h-16" aria-hidden="true"/>)}
      {(tab === 'list') && <ScrollTopButton />}   {/* 2.82-02: 스크롤이 긴 화면엔 TOP (검수사 지시 2026-08-29) · 5.73: 새 화면은 목록 판에만(아래 탭 위) */}
    </>
  );
}

//  5.73 «하던 배로» 인데 내 호기를 남이 쥐었다 — 호기를 고를 때까지 한 줄로 남긴다.
function HeldLine({ spot }) {
  const [, setTick] = useState(0);
  useEffect(() => { const f = () => setTick((n) => n + 1); window.addEventListener('equipChanged', f); return () => window.removeEventListener('equipChanged', f); }, []);
  if (getEquipNumber()) return null;
  return <div className="mb-2 px-3 py-2 rounded-pill border border-red-500 bg-red-950/70 text-sm2 font-bold text-red-100 break-keep" data-find-held="1">{spot.equip}를 {koJosa(spot.heldBy, '이')} 쥐었습니다.</div>;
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
