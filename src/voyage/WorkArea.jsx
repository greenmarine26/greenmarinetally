// [작업 시작] 탭의 틀(옛·새 항차 화면이 함께 씀) — 베이뷰 덮개(BayViewWork) 아니면 작업 칸(SearchPanel). 상태를 쥔 자식은 늘 같은 자리.
import React, { useEffect, useRef } from 'react';
import SearchPanel from '../components/SearchPanel.jsx';
import BayViewWork from '../components/BayViewWork.jsx';
import ViewCraneBar from '../components/ViewCraneBar.jsx';
import SheetPhotoModal from '../components/SheetPhotoModal.jsx';
import ListPlaceModal from '../components/ListPlaceModal.jsx';
import ExpectedTimeLine from '../components/ExpectedTimeLine.jsx';
import { logQuerySettled } from '../activityLog.js';

export default function WorkArea({ v }) {
  const { voyageKey, voyage, inspector, inspectors, portMisData, pilotForecast, mode, setMode, findUi, tab, setTab, bvResume, setBvResume, styleNow, workNewOn, openList, setWorkStyle, bvAuto, setBvAuto, setShowPrintHub, setDetailC, reportApi, setUndoReq, setShowWorkReport, shipLib, showSheetPhoto, setShowSheetPhoto, setPendingMove, pendingSwap, setClosingOpen, _mirOpenPlan, relayQ, _sideCanc, xrayMap, xraySeals, shiftingMap, handleSwapTarget, preGoneInfo, bayDrawContainers, listOnlyLeft, listCell, setListCell, listBusy, listPlace, placeListCn, isLoloShip, mirGoto, rfSkipShip, esealInfo, voyageUi, diagAlerts } = v;
  const covered = workNewOn && !isLoloShip;   // 새 작업 화면이 덮는 배 — 덮개 뒤의 옛 줄(예상 시간·방식 단추·기록지 단추)은 그리지 않는다
  //  «덮개가 [작업 시작] 탭 대신 선» 경우 — 덮개가 탭의 기억(하던 장·단·자동/수동)을 그대로 읽고 적는다. 검수원 작업만 켠 폰, 그리고 기존 방식으로 일하다 켠 때.
  //    돌아오기와 찾기를 켠 폰이 찾기 화면에서 들어오는 길(하던 베이 = bvResume)은 종전 그대로.
  const fromClassic = useRef(false);
  useEffect(() => {
    if (_sideCanc || tab !== 'search') fromClassic.current = false;
    else if (!(styleNow === 'bayview' && !isLoloShip)) fromClassic.current = true;
  });
  return (
    <>
      {/* ★ 4.01 — 처음 작업 시작할 때의 예상 작업 시간(무브 ÷ (갱 수 × 시간당 25 또는 30무브)). 완료 10대 전까지만 보인다. */}
      {!covered && !_sideCanc && tab === 'search' && <ExpectedTimeLine voyage={voyage} voyageKey={voyageKey} />}
      {/* ★ 3.48 베이뷰 — «작업 시작» 탭에서 고른다. 베이뷰면 아래 SearchPanel 블록 대신 덮개를 그린다(인스턴스 하나). LOLO 배는 베이 그림이 없어 안 보인다. */}
      {/* 5.76: 관리자 «보기만» 줄 — 베이뷰는 덮개 안에 제 줄이 있다 */}
      {!_sideCanc && tab === 'search' && !(styleNow === 'bayview' && !isLoloShip) && <ViewCraneBar voyageKey={voyageKey} info={voyage?.info} className="mb-2" />}
      {!covered && !_sideCanc && tab === 'search' && !isLoloShip && (
        <div className="flex gap-1.5 mb-2" data-workstyle={styleNow}>
          <button onClick={() => setWorkStyle('classic')} className={`flex-1 py-2 rounded-pill text-xs2 font-black border ${styleNow === 'classic' ? 'bg-amber-700 border-amber-300 text-white' : 'bg-ink-900 border-line text-dim-200'}`}>기존 방식</button>
          <button onClick={() => { setBvAuto(null); setWorkStyle('bayview'); }} className={`flex-1 py-2 rounded-pill text-xs2 font-black border break-keep ${styleNow === 'bayview' ? 'bg-violet-700 border-violet-300 text-white' : 'bg-ink-900 border-line text-violet-200'}`}>베이뷰 작업 — 위 자료 · 아래 베이</button>
        </div>
      )}
      {/* ★ 3.58 — 선적 기록지 사진 넣기(검수사 2026-09-22 «이것을 넣을수 있게 앱을수정해야»). 시프팅 재선적처럼 새 자리가 기록지에만 있을 때. */}
      {!covered && !_sideCanc && tab === 'search' && mode === 'loading' && (
        <button type="button" onClick={() => setShowSheetPhoto(true)} className="w-full mb-2 py-2 rounded-pill text-xs2 font-black border bg-ink-900 border-amber-500 text-amber-200">📷 기록지 사진으로 선적 자리 넣기</button>
      )}
      {showSheetPhoto && <SheetPhotoModal voyage={voyage} voyageKey={voyageKey} inspector={inspector} onClose={() => setShowSheetPhoto(false)} />}
      {/* 5.29-01: 리스트만 선적 — 베이 그림(베이 탭·베이뷰) ＋ 칸을 누르면 끝 4자리 창 */}
      {listCell && listPlace && <ListPlaceModal cell={listCell} unplaced={listOnlyLeft} busy={listBusy} onPlace={placeListCn} onClose={() => setListCell(null)} />}
      {!_sideCanc && tab === 'search' && styleNow === 'bayview' && !isLoloShip && (
        <BayViewWork key={`${voyageKey}|${mode}`} voyage={voyageUi} voyageKey={voyageKey} inspector={inspector} inspectors={inspectors} mode={mode}
          allEdiContainers={bayDrawContainers} xrayMap={xrayMap} xraySeals={xraySeals} shiftingMap={shiftingMap} preGoneInfo={preGoneInfo}
          onOpenContainer={(c) => { if (pendingSwap) { handleSwapTarget(c); return; } setDetailC(c); }}
          autoOpen={bvAuto === mode} onAutoOpened={() => setBvAuto(null)}   /* 5.62 */
          resume={bvResume} onResumed={() => setBvResume(null)}   /* 5.73 [작업 이어서] */
          mirGoto={mirGoto}
          tabStand={!findUi || fromClassic.current}
          work2Page={{ reportApi, openClosing: () => setClosingOpen(true), openPrint: () => setShowPrintHub(true), openSheetPhoto: () => setShowSheetPhoto(true),
            openContainer: (c) => setDetailC(c), undo: (u) => setUndoReq(u),
            openDone: () => openList('done'),   /* 완료한 컨 — 옛 [✓ 완료] 대신 검수 목록의 «완료» 칩 */
            etaEl: <ExpectedTimeLine voyage={voyage} voyageKey={voyageKey} /> }}   /* 5.76 새 작업 화면이 부르는 항차 화면 쪽 일 */
          onClose={() => { setBvAuto(null); setWorkStyle('classic'); if (findUi) setTab('find'); else if (workNewOn) setTab('list'); }}   /* 새 작업 화면은 탭까지 나가야 닫힌다 */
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
      {!_sideCanc && tab === 'search' && !(styleNow === 'bayview' && !isLoloShip) && (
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
          workOn={workNewOn}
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
    </>
  );
}
