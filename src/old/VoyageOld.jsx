// 항차 화면의 옛 그림(지금 화면) — 위 줄(양하·선적 · 주의 상자 · 독 · 더보기 줄)과 탭 본문. 저장·판정은 속(useVoyage)과 함께 창이 한다.
//   훅이 없는 그림 함수다. 문패(VoyagePage)가 그대로 불러 쓴다.
import React from 'react';
import { LivePrevPortNote } from '../components/PrevPortNote.jsx';
import { ArrowDown, ArrowUp, Package as PackageIcon } from 'lucide-react';
import { isAdminUser } from '../workChoice.js';
import { canOpenChief, isExecOnly } from '../staffList.js';
import { isOwnerName } from '../adminGuard.js';
import StatsTab from '../components/StatsTab.jsx';
import BayDictVerifyWidget from '../components/BayDictVerifyWidget.jsx';
import ReportTab from '../components/ReportTab.jsx';
import XrayTab from '../components/XrayTab.jsx';
import { bookingFillOfSec, keepOnboardOf } from '../utils.js';
import { mfnItemsOf, mgnCountsOf } from '../utils.js';
import { exportCheckerPlanXlsx } from '../rzorPlanExcel.js';
import DeckPlanView from '../components/DeckPlanView.jsx';
import RzorSeqInput from '../components/RzorSeqInput.jsx';
import { deckPlanDate as _deckPlanDate } from '../components/PrintableDeckPlan.jsx';
import ModeSetup from '../voyage/ModeSetup.jsx';
import { detailOf } from '../voyage/VoyageWindows.jsx';
import ForecastCard from '../voyage/ForecastCard.jsx';
import EsealRangeCard from '../voyage/EsealRangeCard.jsx';
import ListTab from '../voyage/ListTab.jsx';
import LoloTab from '../voyage/LoloTab.jsx';
import WorkReportHistory from '../voyage/WorkReportHistory.jsx';

export default function VoyageOld({ v, boxes }) {
  const { voyageKey, voyage, inspector, hasDis, hasLoa, showDis, showLoa, mode, tab, setTab, moreTabs, setMoreTabs, setShowPrintHub, isLoloShip, pickSide } = v;
  const { boxLiveHold, boxCkBad, boxMade, boxCancelSusp, boxTermFix, boxKakao, boxPrePlan, boxDepart, boxReefer, boxSummary, boxWork, boxDiag } = boxes;
  return (
    <>
      {/* 모드 탭 (둘 다 있을 때만) */}
      {showDis && showLoa && (
        <div className="seg mb-3">
          <button
            onClick={() => pickSide('discharge')} aria-pressed={mode === 'discharge'}
            className={`seg-btn ${mode === 'discharge' ? 'on-dis' : ''}`}
          >
            <ArrowDown className="w-5 h-5"/>양하{!hasDis && <span className="text-2xs font-normal opacity-70">(자료 대기)</span>}
          </button>
          <button
            onClick={() => pickSide('loading')} aria-pressed={mode === 'loading'}
            className={`seg-btn ${mode === 'loading' ? 'on-lod' : ''}`}
          >
            <ArrowUp className="w-5 h-5"/>선적{''}{!hasLoa && <span className="text-2xs font-normal opacity-70">(자료 대기)</span>}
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
      {(<>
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
      {(<nav className="hud-dock mb-3 sticky top-[calc(var(--hdr-h,52px)_+_var(--bc-h,0px))] z-20" role="tablist" aria-label="항차 메뉴">{/* 4.87-10: 수석 공지 띠가 떠 있으면 그 높이(--bc-h, BroadcastMarquee 가 잰다)만큼 더 내린다 */}{/* 4.23 2차: 머리띠 실제 높이(--hdr-h, Header 가 잰다 — 보통 53 · 크게 57 · 컴 61) 바로 밑 */}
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
      </nav>)}
      {moreTabs && (
        <div className="flex gap-2 mb-3 -mt-1">
          {/* 2.26: X-RAY 는 양하에서만 — 세관 검사 대상은 내리는 화물이다 */}
          {[['stats', '📊 통계'], ['report', '📋 결과'],
            ...(mode === 'discharge' ? [['xray', '🔍 X-RAY']] : [])].map(([k, t]) => (
            <button key={k} onClick={() => { setTab(k); setMoreTabs(false); }}
              className={`pop-btn ${tab === k ? 'pop-green' : 'pop-slate'} flex-1 !px-2`} style={{ minHeight: 'var(--tap)', fontSize: 'var(--fs-sm)' }}>{t}</button>
          ))}
        </div>
      )}
    </>
  );
}

export function VoyageBodyOld({ v, DataTab }) {
  const { voyageKey, voyage, inspector, portMisData, mode, setMode, findUi, tab, setTab, listSeed, setDetailC, isWide, listFilter, _mirOpenPlan, setRelayQ, _sideCanc, sec, ediMap, recMap, xrayMap, xraySeals, compMap, shiftCands, shiftingList, shiftInfo, swapS, containersBase, _rzorSrc, _isRzorVoy, _canRzorInput, _deckPlanEff, containers, _bowStern, esealInfo, briefCtx, bundleRestCns, detailPanelHere } = v;
  const renderDetail = detailOf(v);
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
      {null /* 새 화면에만 있는 자리 — 화면을 바꿔도 아래의 업로드·목록이 다시 태어나지 않게 자리만 둔다 */}
      {null /* 새 화면에만 있는 자리 — 화면을 바꿔도 아래의 업로드·목록이 다시 태어나지 않게 자리만 둔다 */}
      {null /* 새 화면에만 있는 자리 — 화면을 바꿔도 아래의 업로드·목록이 다시 태어나지 않게 자리만 둔다 */}
      {null /* 새 화면에만 있는 자리 — 화면을 바꿔도 아래의 업로드·목록이 다시 태어나지 않게 자리만 둔다 */}
      {null /* 새 화면에만 있는 자리 — 화면을 바꿔도 아래의 업로드·목록이 다시 태어나지 않게 자리만 둔다 */}
      {null /* 새 화면에만 있는 자리 — 화면을 바꿔도 아래의 업로드·목록이 다시 태어나지 않게 자리만 둔다 */}
      {null /* 새 화면에만 있는 자리 — 화면을 바꿔도 아래의 업로드·목록이 다시 태어나지 않게 자리만 둔다 */}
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
        <div className="space-y-3">
          {/* V9.15: BayDictVerifyWidget(자료 진단)은 업로드 탭으로 — 통계 탭 첫 화면은 통계여야 한다(전면 점검 2-5) */}
          <StatsTab containers={containers} compMap={compMap} xrayMap={xrayMap} mode={mode} voyage={voyage}/>
        </div>
      )}
      {!_sideCanc && tab === 'xray' && (
        <XrayTab voyage={voyage} voyageKey={voyageKey} mode={mode} containers={containers}
                 inspector={inspector}
                 xrayMap={xrayMap} xraySeals={xraySeals} compMap={compMap} portMisData={portMisData}
                 onOpenContainer={(c) => setDetailC(c)} onBack={() => setTab('list')}/>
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
    </>
  );
}
