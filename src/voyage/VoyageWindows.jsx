// 항차 화면의 창(옛·새가 함께 씀) — 컨 상세 · 되돌리기 · 플랜 덮개 · 작업자 고르기 · 리퍼 · 출력 센터 · 작업 보고 · 마감 점검 · 뒤로가기 겹.
import React from 'react';
import OwnerWorkPick from '../components/OwnerWorkPick.jsx';
import BayPlan from '../components/BayPlan.jsx';
import XrayTab from '../components/XrayTab.jsx';
import ContainerDetailModal from '../components/ContainerDetailModal.jsx';
import WorkReportModal from '../components/WorkReportModal.jsx';
import { getEquipNumber } from '../utils.js';
import { withAssignOf } from '../utils.js';
import { canRecordWorkNow } from '../workChoice.js';
import ShipPolicyModal from '../components/ShipPolicyModal.jsx';
import WorkClosingChecklist from '../components/WorkClosingChecklist.jsx';
import { logOutput } from '../activityLog.js';
import { lazyScreen } from '../lazyScreen.jsx';
import { useBackLayer } from '../backHandler.js';
import ReeferMemoModal from '../components/ReeferMemoModal.jsx';
import PrintableCargoPlanV2 from '../components/PrintableCargoPlanV2.jsx';

const PrintHubModal = lazyScreen('출력 센터', () => import('../components/PrintHubModal.jsx'));

export function detailOf(v) {
  const { voyageKey, voyage, inspector, mode, setTab, detailC, setDetailC, setPendingSwap, shiftCnSet, sealTargets } = v;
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
  return renderDetail;
}

export function planOverlayOf(v, VoyagePage) {
  const { voyageKey, voyage, inspector, inspectors, portMisData, pilotForecast, mode, setDetailC, planOv, _closePlanOv, xrayMap, compMap, shiftingMap, keyInfo, shiftEvid, preGoneInfo, allEdiContainers, bayDrawContainers, rfSkipShip } = v;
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
  return _planOverlay;
}

//  미르 플랜 덮개만 돌려준다(홈에서 물었을 때) — 자기 자신(항차 화면)은 문패가 넘긴다
export function PlanOverlay({ v, Self }) {
  return planOverlayOf(v, Self);
}

//  5.73 «돌아오기와 찾기» — 찾기 칸·결과의 상태. 답·등록·음성은 ListTab 과 같은 훅, 그림은 find2/FindHome.
//  뒤로가기 겹 하나 — 걸려 있는 동안 폰 뒤로가기는 배 밖이 아니라 onClose 로 간다(history 되감기는 backHandler 가 한다).
export function BackToFind({ onClose }) {
  useBackLayer(onClose);
  return null;
}

export default function VoyageWindows({ v, Self }) {
  const { voyageKey, voyage, inspector, portMisData, mode, ownerPick, closeOwnerPick, xrayPrintNow, setXrayPrintNow, hubAuto, setHubAuto, showPrintHub, setShowPrintHub, _backToCenter, xrayMap, xraySeals, compMap, _deckPlanEff, containers, showReefer, setShowReefer, isLoloShip, rfSkipShip } = v;
  //  5.73 — 되돌리기: 그 컨의 상세를 «취소만» 꼴로 띄운다. 두 대면 첫 대의 답을 그대로 뒤 대에 쓴다(첫 대가 실패하면 멈춘다).
  const _planOverlay = planOverlayOf(v, Self);
  return (
    <>

      {/* ★ 4.00 — 탭 줄을 «독»(아이콘 + 글자, 게임 메뉴처럼)으로 바꾸고 **자주 쓰는 자리를 앞으로** 꺼냈다.
          검수사 2026-10-04 — «업로드 안에 검수리스트 출력과 카고플랜 베이상세를 출력하는 곳도 있습니다. 베이를 누르면 거기에도 있습니다. 이걸 정리하여야 합니다»
            · 출력은 이제 **독의 「출력」 단추 하나**(출력 센터 — 검수 리스트·카고플랜·베이 상세·VGM·작업 보고서).
              업로드 탭은 **올리기만**, 베이 탭 도구줄의 「출력」 단추도 같은 문을 연다(경로가 하나라 종이가 갈리지 않는다).
            · 업로드는 더보기에서 꺼냈다 — 통계·결과·X-RAY 만 «더보기 ⋯» 에 남는다.
          ⚠ tab state·점프 경로(jumpTo 8곳)는 불변 — 표시만 바뀌었다. 키: list·search·bay|lolo·data·stats·report·xray. */}
      {ownerPick && <OwnerWorkPick voyageKey={voyageKey} voyage={voyage} name={inspector}
        shipLabel={`${(voyage && voyage.info && voyage.info.vsl) || ''} ${(voyage && voyage.info && voyage.info.voy) || ''}`.trim()} onClose={closeOwnerPick} />}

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
    </>
  );
}

//  컨 상세 · 되돌리기 · 선박 정책 · 작업 보고 — 탭 본문 다음 자리
export function VoyageModals({ v }) {
  const { voyageKey, voyage, inspector, mode, setMode, tab, setTab, styleNow, setWorkStyle, setBvAuto, detailC, workNewOn, reportApi, undoReq, setUndoReq, undoNext, showWorkReport, setShowWorkReport, resumeReq, setResumeReq, showPolicyModal, setShowPolicyModal, _sideCanc, containers, isLoloShip, detailPanelHere } = v;
  const renderDetail = detailOf(v);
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
  return (
    <>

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
      {showWorkReport && workNewOn && tab === 'search' && styleNow === 'bayview' && <BackToFind onClose={() => { setShowWorkReport(false); setResumeReq(null); }} />}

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
          if (tab === 'search' && styleNow === 'bayview' && m === mode) return;   // 이미 그 모드 베이뷰 안이다 — 하던 화면 그대로
          setBvAuto(m); setMode(m); setTab('search'); setWorkStyle('bayview');
        }}
      />
    </>
  );
}

//  마감 점검 — 배 정보 칸 다음 자리
export function VoyageClosing({ v }) {
  const { voyage, mode, setTab, closingOpen, setClosingOpen, setListFilter, rfSkipShip } = v;
  //  5.73 — 되돌리기: 그 컨의 상세를 «취소만» 꼴로 띄운다. 두 대면 첫 대의 답을 그대로 뒤 대에 쓴다(첫 대가 실패하면 멈춘다).
  return (
    <>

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
    </>
  );
}
