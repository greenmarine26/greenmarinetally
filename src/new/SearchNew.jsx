// 검색 패널 — 새 그림(새 작업 화면): 위 덩어리와 수동, 새 화면 판에 옮길 것. 판정·저장은 src/work/useSearchPane.js.
import React from 'react';
import { ymdKST } from '../meToday.js';
import { Truck } from 'lucide-react';
import { degText } from '../utils.js';
import { isoToLabel } from '../utils.js';
import { ListOnlyBayCard } from '../components/ListPlaceModal.jsx';
import HatchAlertBanner from '../components/HatchAlertBanner.jsx';
import { bayGroupText } from '../components/WorkFrame.jsx';
import RestoreOrigButton from '../components/RestoreOrigButton.jsx';
import { logOutput } from '../activityLog.js';
import CnText from '../components/CnText.jsx';
import ConflictText from '../components/ConflictText.jsx';
import SingleSearch from '../work/SingleSearch.jsx';
import ManualTwinLoad from '../work/ManualTwinLoad.jsx';
import TwinSearch from '../work/TwinSearch.jsx';

export function SearchTopNew({
  onOpenPlan, voyage, voyageKey, inspector, onOpenContainer, portMisData, rfSkip, esealBrief, pilotForecast, isLoloShip, diagAlerts, mode, relayQuery,
  bayView, _presetApplied, workFilter, setWorkFilter, askMode, setAskMode, handoverOpen, setHandoverOpen, setHatchN, pickWorkFilter, equipNo,
  allContainersData, allContainers, dischCount, loadCount, completedByMode, extraList, _hatchShipName, hatchPending, _hatchFollow, hatchPanelCountFor,
  hatchVoyFor, w2Pane, openExtraAdd, removeExtra,
}) {
  const askEl = askMode ? (
        <div className="bg-ink-900 border border-amber-700/40 rounded-pill p-2 space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs2 font-bold text-amber-300">💬 질문 답변</span>
            <button onClick={() => { setAskMode(false); setHandoverOpen(null); }} className="text-xs2 text-dim-300 px-2 py-1 rounded hover:bg-ink-750">✕ 닫고 작업으로</button>
          </div>
          {/* 5.61 — ⑧ gm-handover-open 으로 열면 relayQuery 를 «인계서» 로 바꿔 초안 질문을 바로 접수한다 */}
          <SingleSearch onOpenPlan={onOpenPlan} rfSkip={rfSkip} esealBrief={esealBrief} voyage={voyage} voyageKey={voyageKey} inspector={inspector} allContainers={allContainers} allContainersData={allContainersData} workFilter={workFilter} onOpenContainer={onOpenContainer} portMisData={portMisData} pilotForecast={pilotForecast} diagAlerts={diagAlerts} manualCtx={null} relayQuery={handoverOpen ? '인계서' : relayQuery} handoverOpenSeq={handoverOpen?.seq || 0} />
        </div>
      ) : null;
  const extraEl = (workFilter === 'discharge' && extraList.length > 0) ? (
        <div className="bg-amber-950/20 border border-amber-700/50 rounded-pill p-2.5 mt-1.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-black text-amber-300">초과분 {extraList.length}건 (신고 대상)</span>
            <button onClick={() => {
              const lines = ['번호,규격,적공,타입,온도,실번호,데미지,메모,기록자'];
              extraList.forEach(c => {
                lines.push([c.cn, c._extraSize || '', c.fe || '', c._extraType || '', c.tmp || '', c.sl || '', c._extraDamage || '', (c.note || '').replace(/,/g, ' '), c._comp?.by || ''].join(','));
              });
              const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url; a.download = `초과분리스트_${ymdKST()}.csv`;   // 4.88: 한국(KST) 날짜 — UTC 로 자르면 KST 00:00~08:59 에 어제 날짜가 찍혔다
              document.body.appendChild(a); a.click(); document.body.removeChild(a);
              URL.revokeObjectURL(url);
              logOutput('초과분 내보내기', { voyageKey, mode: 'discharge' }, 'CSV');
            }}
              className="text-2xs px-2 py-0.5 rounded border border-amber-600 bg-amber-900/40 text-amber-200 hover:bg-amber-800/60 font-bold">
              📥 초과분 내보내기 (CSV)
            </button>
          </div>
          <div className="space-y-1">
            {extraList.map(c => (
              <div key={c.cn} className="flex items-center gap-2 text-xxs bg-ink-900/60 rounded px-2 py-1">
                <span className="mono font-bold text-amber-300 flex-1 truncate"><CnText className="text-dim-100" cn={c.cn}/></span>
                <span className="text-dim-300">{c._extraSize} · {c.fe} · {c._extraType}</span>
                {c.tmp && <span className="text-cyan-300">❄{degText(c.tmp)}</span>}
                {c._extraDamage && c._extraDamage !== '없음' && <span className="text-orange-400" title={c._extraDamage}>⚠</span>}
                <button onClick={() => removeExtra(c)}
                  className="text-red-400 hover:text-red-200 px-1" title="삭제">✕</button>
              </div>
            ))}
          </div>
        </div>
      ) : null;
  const hatchEl = (!_hatchFollow && hatchPending.length > 0) ? (
        <HatchAlertBanner events={hatchPending} voyageKey={voyageKey} vsl={_hatchShipName} voyOf={hatchVoyFor}
          equip={equipNo || ''} inspector={inspector} panelCountOf={hatchPanelCountFor} onListChange={w2Pane ? setHatchN : null} />
      ) : null;
  //  2단 — 덮개가 막 떠서 프리셋이 아직 안 들어온 첫 그림: 옛 자동/수동·베이 고르기가 번쩍이지 않게 답 칸만.
  if (bayView && bayView.presetCtx && _presetApplied === 0) return <>{!w2Pane && askEl}</>;
  return (
    <>
      
      {!w2Pane && askEl}

      {/* ★ 1.84 (검수사 확정 2026-08-19): **지금 모드 것만 크게.** 종전엔 양하·선적 카드가 나란히 서서
          *"잘못해서 선적인데 양하를 누르고 안된다고 할 수 있죠"* — 선택지가 아닌 것을 선택지처럼 보였다.
          모드 전환은 화면 위 양하/선적 토글이 맡는다(검수사: *"따로 선적/양하 모드 변경탭은 필요합니다"* — 이미 있음).
          완료 보기는 작은 칸으로 유지. pickWorkFilter·setWorkFilter 배선은 그대로(표시만 줄임). */}
      {!(bayView && bayView.compact) && (
      <div className="bg-ink-900 border border-line rounded-pill p-1.5 flex gap-1 items-stretch">
        {workFilter !== 'completed' ? (
          <div className={`flex-[3] py-2.5 rounded text-center font-bold ${
            workFilter === 'loading' ? 'bg-sky-800/70 text-sky-100' : 'bg-rose-800/70 text-rose-100'
          }`}>
            <span className="text-sm">{workFilter === 'loading' ? '⬆ 선적 시작' : '⬇ 양하 시작'}</span>
            <span className="block text-xxs opacity-80">대기 {workFilter === 'loading' ? loadCount : dischCount}대</span>
          </div>
        ) : (
          <button onClick={() => pickWorkFilter(mode === 'loading' ? 'loading' : 'discharge')}
            className="flex-[3] py-2.5 rounded text-center font-bold bg-ink-800 text-dim-200 text-sm2">
            ← {mode === 'loading' ? '선적' : '양하'} 작업으로 돌아가기
          </button>
        )}
        <button onClick={() => setWorkFilter(workFilter === 'completed' ? (mode === 'loading' ? 'loading' : 'discharge') : 'completed')}
          className={`flex-1 py-2 rounded text-xxs font-bold flex flex-col items-center justify-center ${
            workFilter === 'completed' ? 'bg-emerald-700 text-emerald-100' : 'text-dim-300 hover:bg-ink-750'
          }`}>
          <span>✓ 완료</span>
          <span className="text-2xs opacity-80 whitespace-nowrap" data-done-split="1">⬇{completedByMode.d} · ⬆{completedByMode.l}</span>
        </button>
      </div>
      )}
      {/* V7.99-16 / V8.04: 양하 — 신고 리스트에 없는데 내려진 컨(초과) 기록 (모달) */}
      {!w2Pane && !bayView && workFilter === 'discharge' && (
        <button
          onClick={openExtraAdd}
          className="w-full mt-1.5 min-h-[48px] rounded-pill font-bold text-sm bg-ink-900 hover:bg-amber-900 text-amber-300 border border-amber-800 flex items-center justify-center gap-1.5">
          ➕ 초과 컨 추가 (리스트에 없는데 내려진 컨)
        </button>
      )}
      {/* V8.04: 초과분 별도 집계·제출 (검수리스트처럼) + 잘못 넣은 것 삭제 */}
      {/* 2단 — 덮개의 새 수동에서는 초과 컨 단추와 목록이 조회창 아래(ManualNew)에 선다. 여기는 덮개가 없는 LOLO 조회. */}
      {!w2Pane && !bayView && extraEl}
      {/* 3.49: 해치커버 알림 — 따라가기가 아닐 때만. 따라가기는 위 효과가 조용히 적는다. */}
      {!w2Pane && hatchEl}
      {/* 2단 — 새 화면에는 자동/수동 단추가 없다. 수동에서 자동으로는 새 수동의 [자동으로], 자동에서 수동으로는 장 판의 [수동으로]. */}
    </>
  );
}

export function ManualNew({
  onOpenPlan, voyage, voyageKey, inspector, onOpenContainer, portMisData, rfSkip, esealBrief, pilotForecast, isLoloShip, diagAlerts, onPlaceUnassigned,
  bayView, onListPlaceBay, searchMode, setSearchMode, loadTwinMode, setLoadTwinMode, setGuideMode, workFilter, allContainersData, allContainers,
  filteredContainers, manualBay, setManualBay, manualTier, setManualTier, manualBayPairs, listOnlyN, manualGroups, tierLeftOf, noWorkLeft, manualCtx,
  _presetApplied, extraList, openExtraAdd, removeExtra,
}) {
  if (bayView && bayView.presetCtx && _presetApplied === 0) return <div style={{ height: 304 }} data-w2-boot="1" />;   // 첫 그림은 빈 칸(자동 가이드 판의 높이)
  return (
      <>
      {bayView && bayView.work2 && workFilter !== 'completed' && (
        <div className="flex gap-1.5">
          <button type="button" className="w2-pb flex-1" onClick={bayView.work2.toAuto} data-w2-auto="1">자동으로</button>
          {/* 검수 3 — 단·베이 변경은 [자동으로]와 한 줄. 아래 «작업 중» 줄이 두 줄로 꺾여 번호 칸이 첫 화면 밖으로 밀렸다(360 폭). */}
          {manualBay != null && manualTier && (
            <>
              <button type="button" className="w2-pb flex-1" onClick={() => { setManualTier(null); }}>단 변경</button>
              <button type="button" className="w2-pb flex-1" onClick={() => { setManualBay(null); setManualTier(null); }}>베이 변경</button>
            </>
          )}
        </div>
      )}
      {/* 2단 — 옛 띠 줄에 있던 «터미널과 다름» 목록. 새 수동에는 판이 없어 접는 칸으로 둔다. */}
      {bayView && bayView.work2 && (bayView.work2.conf.nConf > 0 || bayView.work2.conf.nNoTerm > 0) && (
        <details className="bg-ink-900 border border-line rounded-pill px-3" data-w2-conf="1">
          <summary className="min-h-[48px] leading-[48px] text-sm font-bold text-rose-300 cursor-pointer">⚠ {bayView.work2.conf.nConf > 0 ? `불일치 ${bayView.work2.conf.nConf}` : ''}{bayView.work2.conf.nConf > 0 && bayView.work2.conf.nNoTerm > 0 ? ' · ' : ''}{bayView.work2.conf.nNoTerm > 0 ? `터미널 미확인 ${bayView.work2.conf.nNoTerm}` : ''}</summary>
          <div className="space-y-1.5 pb-2">
            {(bayView.work2.conf.rows || []).map((c) => (
              <button type="button" key={`${c.type}|${c.cn}|${c.key}`} className="w2-pb w2-pb-left" onClick={() => bayView.work2.conf.open(c)}><ConflictText c={c} /></button>
            ))}
          </div>
        </details>
      )}
      {/* V7.99-10 (메모6 수동): 베이→홀드/데크 선택 게이트 (A안). 완료 탭은 게이트 없이 자유 조회. */}
      {/* V8.11: RORO/LOLO 혼용선(RZOR 등)은 셀 좌표가 없으므로 게이트를 건너뛰고 바로 조회창으로. 베이만 못 알려줄 뿐 실번호·규격·F/E·온도·XRAY는 정상 조회. */}
      {workFilter !== 'completed' && !noWorkLeft && manualBay == null && !isLoloShip ? (
        <div className="bg-ink-900 border border-line rounded-pill p-3 space-y-2">
          <div className="text-sm font-bold text-amber-300">작업할 베이를 선택하세요 <span className="text-xxs text-dim-400 font-normal">(수동)</span></div>
          {manualGroups.length === 0 && <div className="text-xs text-dim-400 text-center py-4">남은 {workFilter === 'discharge' ? '양하' : '선적'} 작업이 없습니다.</div>}
          <div className="grid grid-cols-3 gap-2">
            {manualGroups.map(g => g.noBay ? (
              <button key="nobay" onClick={() => { setManualBay(g.center); setManualTier('none'); }}
                className="py-3 rounded-pill bg-amber-950/60 hover:bg-amber-800 border border-amber-600 text-amber-100 col-span-3">
                {/* 2.94-02: 창고 문구 마지막 한 곳 — 검수앱은 창고를 안 쓴다(검수사 지적 2026-08-31). */}
                <div className="font-bold text-base">⚠ 자리 없음{g.displaced ? '·계획 자리 내줌' : ''}</div>
                <div className="text-2xs text-amber-300">남은 {g.count}대{g.displaced ? ` (계획 자리 내줌 ${g.displaced} — 그 칸에 다른 컨이 실렸습니다. 아직 안 실렸으니 빈 칸을 골라 자리를 정해 주세요)` : ' — 리스트엔 있는데 실을 자리가 아직 없습니다'}</div>
                <div className="text-2xs text-dim-300 mt-0.5">눌러서 목록 → 🅿 베이 빈자리에 배치</div>
                {g.swapHints && g.swapHints.length > 0 && (
                  <div className="mt-1 text-left text-2xs text-emerald-300 mono">
                    {g.swapHints.slice(0, 6).map(h => (
                      <div key={h.l4}>🔁 {h.l4} → {h.to} (그 칸을 채운 {h.taker}의 계획 자리)</div>
                    ))}
                    {g.swapHints.length > 6 && <div>… 외 {g.swapHints.length - 6}건</div>}
                  </div>
                )}
              </button>
            ) : (
              <button key={g.center} onClick={() => setManualBay(g.center)}
                className="py-3 rounded-pill bg-ink-800 hover:bg-amber-800 border border-line text-dim-100">
                <div className="font-bold text-base">B{[...g.bays].sort((a, b) => a - b).join('·')}</div>
                {/* 5.29-01 감사 하3: 리스트만 선적의 빈 베이는 «남은 컨 0대» 대신 아래 «자리 모름 N대» 한 줄만 */}
                {!(g.listOnly && !g.count && !(g.contLeft > 0)) && <div className="text-2xs text-dim-300">
                  {/* 4.87-10: 숫자와 단위가 줄에서 갈라지지 않게 — 구절 단위로만 줄을 바꾼다 */}
                  {g.count > 0 ? <><span className="whitespace-nowrap">빈 칸 {g.count}</span>{' · '}</> : null}<span className="whitespace-nowrap">남은 컨 {g.contLeft || 0}대</span>
                </div>}
                {/* 2.88-01: 계획 칸이 없는 베이(시프팅으로 다시 싣는 자리 등)는 «남은 컨» 축으로 보여준다 */}
                <div className="flex items-center justify-center gap-1.5 mt-0.5 text-2xs font-bold">
                  {(g.count > 0 ? g.deck : (g.contDeck || 0)) > 0 && <span className="text-sky-300 whitespace-nowrap">데크 {g.count > 0 ? g.deck : g.contDeck}</span>}
                  {(g.count > 0 ? g.deck : (g.contDeck || 0)) > 0 && (g.count > 0 ? g.hold : (g.contHold || 0)) > 0 && <span className="text-dim-500">·</span>}
                  {(g.count > 0 ? g.hold : (g.contHold || 0)) > 0 && <span className="text-amber-300 whitespace-nowrap">홀드 {g.count > 0 ? g.hold : g.contHold}</span>}
                </div>
                {g.count === 0 && (g.listOnly && !(g.contLeft > 0)
                  ? <div className="text-2xs text-sky-300 mt-0.5" data-list-only-chip={g.center}><span className="whitespace-nowrap">자리 모름 {listOnlyN}대</span> · <span className="whitespace-nowrap">빈 칸에 넣기</span></div>
                  : <div className="text-2xs text-amber-400 mt-0.5">계획 칸 없음 — 실체 자리로 배치</div>)}
              </button>
            ))}
          </div>
        </div>
      ) : workFilter !== 'completed' && !noWorkLeft && manualTier == null && !isLoloShip ? (
        (() => {
          const g = manualGroups.find(x => x.center === manualBay);
          const bayLbl = g ? `B${[...g.bays].sort((a, b) => a - b).join('·')}` : `B${manualBay}`;
          //  5.29-01: 리스트만 선적의 빈 베이 — 고를 단(남은 컨)이 없으니 단 고르기 대신 빈 칸 넣기 안내
          if (g && g.listOnly && tierLeftOf(g, 'deck') === 0 && tierLeftOf(g, 'hold') === 0) {
            return <ListOnlyBayCard bayLbl={bayLbl} n={listOnlyN} accent="amber" onBack={() => setManualBay(null)} onOpenBay={onListPlaceBay ? () => onListPlaceBay(manualBay) : null} />;
          }
          return (
            <div className="bg-ink-900 border border-line rounded-pill p-3 space-y-3">
              <div className="flex items-center gap-2">
                <button onClick={() => setManualBay(null)} className="min-h-[48px] px-3 rounded-pill border border-line bg-ink-800 text-sm font-bold text-dim-200">‹ 베이</button>
                <div className="text-sm font-bold text-amber-300">{bayLbl} — 작업할 단을 선택하세요</div>
              </div>
              {/* ★ 2.89-02 (검수사 실물 «B38 데크 0·홀드 0» — 카드는 데크 16인데 열면 0) —
                    베이 카드(2.88-01)는 빈 칸이 0이면 «남은 컨» 축으로 보여주는데 **이 화면만 빈 칸 축**이라
                    시프팅 재선적분(계획 칸 없음)이 0으로 잠겼다. 같은 규칙으로 폴백한다 — 축은 섞지 않는다. */}
              {(() => {
                const dkPlan = g ? g.deck : 0, hdPlan = g ? g.hold : 0;
                const dk = tierLeftOf(g, 'deck');   // 2.93: 갈 컨이 0인 단은 0
                const hd = tierLeftOf(g, 'hold');
                const dk20 = dkPlan > 0 ? g.deck20 : (g?.contDeck20 || 0), dk40 = dkPlan > 0 ? g.deck40 : (g?.contDeck40 || 0);
                const hd20 = hdPlan > 0 ? g.hold20 : (g?.contHold20 || 0), hd40 = hdPlan > 0 ? g.hold40 : (g?.contHold40 || 0);
                return (<>
              <button disabled={dk === 0} onClick={() => setManualTier('deck')}
                className={`w-full py-4 rounded-pill border text-left px-4 ${dk === 0 ? 'bg-ink-800/40 border-line text-dim-500' : 'bg-sky-950/40 border-sky-700 hover:bg-sky-900/50 text-sky-100'}`}>
                <div className="flex items-center justify-between"><span className="font-bold text-base">🔵 데크 {dk}개</span><span className="text-xs mono text-sky-300">20FT:{dk20} / 40FT:{dk40}</span></div>
                {dkPlan === 0 && dk > 0 && <div className="text-2xs text-amber-400 mt-0.5">계획 칸 없음 — 남은 컨 축 · 실체 자리로 배치</div>}
              </button>
              <button disabled={hd === 0} onClick={() => setManualTier('hold')}
                className={`w-full py-4 rounded-pill border text-left px-4 ${hd === 0 ? 'bg-ink-800/40 border-line text-dim-500' : 'bg-amber-950/40 border-amber-700 hover:bg-amber-900/50 text-amber-100'}`}>
                <div className="flex items-center justify-between"><span className="font-bold text-base">🟠 홀드 {hd}개</span><span className="text-xs mono text-amber-300">20FT:{hd20} / 40FT:{hd40}</span></div>
                {hdPlan === 0 && hd > 0 && <div className="text-2xs text-amber-400 mt-0.5">계획 칸 없음 — 남은 컨 축 · 실체 자리로 배치</div>}
              </button>
                </>);
              })()}
            </div>
          );
        })()
      ) : (
      <>
      {/* TallyOne 1.53: 잔여 0대 — 작업은 끝났지만 조회는 계속 된다는 것을 알린다. */}
      {noWorkLeft && (
        <div className="bg-emerald-950/40 border border-emerald-700 rounded-pill px-3 py-2 text-xxs text-emerald-200 font-bold">
          ✅ 남은 {workFilter === 'discharge' ? '양하' : '선적'} 작업이 없습니다 — 조회·검색은 그대로 됩니다. 끝 4자리를 넣어 보세요.
        </div>
      )}
      {/* V8.11: RORO/LOLO 혼용선 안내 — 베이(위치)만 없고 나머지 정보는 정상 조회됨을 알림. */}
      {isLoloShip && (
        <div className="bg-teal-950/50 border border-teal-700 rounded-pill px-3 py-2 text-xxs text-teal-200">
          🚢 RORO/LOLO 혼용선 — 끝 4자리로 조회하세요. 덱플랜이 올라오면 <b className="text-lime-300">자리(D덱 3줄 5칸)</b>와 <b className="text-lime-300">🏗갠트리 대상</b>까지 함께 나옵니다.
        </div>
      )}
      {workFilter !== 'completed' && manualBay != null && manualTier && (() => {
        const g = manualGroups.find(x => x.center === manualBay);
        const noBay = !!g?.noBay || manualBay < 0;   // 4.26-02: 묶음이 비어 목록에서 빠져도 «-1번 데크 작업 중» 이 아니라 «자리 없는 컨»(모의 작업 MCAP 2호기)
        const bayLbl = noBay ? '자리 없음' : (g ? [...g.bays].sort((a, b) => a - b).join('·') : String(manualBay));
        // V8.09-17 (메모5): 수동도 자동 가이드처럼 진행상태(잔여 N대)를 보이게. 현재 단의 미완료 잔여.
        const remain = tierLeftOf(g, manualTier);   // 2.93: 빈 칸 ∩ 남은 컨 (한 곳에서 센다)
        return (
          <div className="flex flex-wrap items-center gap-2 text-xs bg-ink-900 border border-line rounded-pill px-3 py-1.5">
            <span className="font-bold text-amber-300">📍 {noBay ? '⚠ 자리 없는 컨 작업 중' : `${bayLbl}번 ${manualTier === 'hold' ? '홀드' : '데크'} 작업 중`}</span>
            {/* TallyOne 1.50: **싱글이 먼저다.** 검수사 확정 2026-08-11 —
                *"그자리는 수동모드에서 싱글로 선적을 한후에 트윈으로 가서 선적 하여야 합니다."*
                *"1단은 넣어도 되지만 스프레더를 두번을 더 바꿔야 합니다."*
                규칙은 guidedQueue.js(V8.09-03, 2026-06-17 확정)에 이미 있었는데 **수동에는 없었다.**
                그래서 클로드가 트윈부터 가려 했고 검수사가 말려야 했다. 짝 없는 자리를 세어 먼저 알린다. */}
            {!noBay && manualTier === 'hold' && workFilter === 'loading' && (() => {
              const gg = manualGroups.find(x => x.center === manualBay);
              if (!gg) return null;
              const bays = [...gg.bays];
              const key = (b, r, t) => `${parseInt(b, 10)}-${r}-${t}`;
              const spots = new Set();
              allContainers.forEach(x => {
                if (x._mode !== workFilter || !x._ptk || !x.bay || !x.row || !x.tier) return;
                if (parseInt(x.tier, 10) >= 80) return;
                if (!bays.includes(parseInt(x.bay, 10))) return;
                spots.add(key(x.bay, x.row, x.tier));
              });
              // 짝 없는 자리 = 짝꿍 베이의 같은 열·단에 자리가 아예 없는 곳
              let n = 0;
              allContainers.forEach(x => {
                if (x._mode !== workFilter || !x._ptk || x._comp || !x.bay || !x.row || !x.tier) return;
                if (parseInt(x.tier, 10) >= 80) return;
                if (!bays.includes(parseInt(x.bay, 10))) return;
                const pb = manualBayPairs?.[String(parseInt(x.bay, 10))];
                if (!pb) return;
                if (!spots.has(key(pb, x.row, x.tier))) n++;
              });
              if (!n) return null;
              return <span className="ml-2 px-1.5 py-0.5 rounded bg-rose-800 text-rose-100 font-black text-2xs">✋ 싱글 먼저 {n}대 — 짝 없는 자리</span>;
            })()}
            <span className="font-black text-emerald-300 bg-emerald-950/50 border border-emerald-800 rounded px-1.5 py-0.5">잔여 {remain}대</span>
            {!(bayView && bayView.work2) && (
              <>
                <button onClick={() => { setManualTier(null); }} className="ml-auto min-h-[48px] px-3 rounded-pill border border-line bg-ink-800 text-sm font-bold text-dim-200">단 변경</button>
                <button onClick={() => { setManualBay(null); setManualTier(null); }} className="min-h-[48px] px-3 rounded-pill border border-line bg-ink-800 text-sm font-bold text-dim-200">베이 변경</button>
              </>
            )}
          </div>
        );
      })()}
      {/* ── TallyOne 1.55: **한 베이·단을 끝내면 다음으로 안내한다.** ──
          검수사 지적 2026-08-12(DXQD 2631W 335대 실작업) — *"한 홀드를 끝냈음에도 조회창이 그대로임."*
          끝났다고 말해 주지 않으면 검수원은 **뭘 빠뜨렸나 다시 센다.** 끝났다고 말하고 갈 곳을 준다.
          ⚠ 잔여가 진짜로 0이 되는 것은 칸 기준 계산(위 slotsByBay·manualGroups)이 맞아야 가능하다 —
            같은 판에서 함께 고쳤다. */}
      {workFilter !== 'completed' && !noWorkLeft && manualBay != null && manualTier && (() => {
        const g = manualGroups.find(x => x.center === manualBay);
        const noBay = !!g?.noBay || manualBay < 0;   // 4.26-02: «✅ B-1 데크 끝났습니다» 대신 «자리 없음 끝났습니다»
        const left = tierLeftOf(g, manualTier);   // 2.93
        if (left > 0) return null;
        // 같은 베이의 다른 단이 남았으면 그쪽을 먼저 권한다(스프레더를 덜 바꾼다).
        const otherTier = manualTier === 'hold' ? 'deck' : 'hold';
        const otherLeft = noBay ? 0 : tierLeftOf(g, otherTier);   // 2.93
        const nextG = manualGroups.find(x => x.center !== manualBay && !x.noBay && x.count > 0)
                   || manualGroups.find(x => x.center !== manualBay && x.count > 0);
        const lbl = (x) => (x.noBay ? '자리 없음' : `B${[...x.bays].sort((a, b) => a - b).join('·')}`);
        const hereLbl = g ? lbl(g) : (noBay ? '자리 없음' : `B${manualBay}`);
        return (
          <div className="bg-emerald-950/50 border-2 border-emerald-600 rounded-pill p-3 space-y-2">
            <div className="text-sm font-black text-emerald-200">
              ✅ {hereLbl}{noBay ? '' : ` ${manualTier === 'hold' ? '홀드' : '데크'}`} 끝났습니다 — 남은 작업 0대
            </div>
            {otherLeft > 0 && (
              <button onClick={() => setManualTier(otherTier)}
                className="w-full py-2.5 rounded-pill font-bold text-sm bg-sky-700 hover:bg-sky-600 text-sky-50">
                같은 베이 {otherTier === 'hold' ? '홀드' : '데크'} {otherLeft}대 남았습니다 — 이어서 →
              </button>
            )}
            {nextG && (
              <button onClick={() => { setManualBay(nextG.center); setManualTier(nextG.noBay ? 'none' : null); }}
                className="w-full py-3 rounded-pill font-black text-base bg-emerald-600 hover:bg-emerald-500 text-white">
                다음 {lbl(nextG)} 로 → <span className="text-xxs font-bold opacity-90">(남은 {nextG.count}대)</span>
              </button>
            )}
            <button onClick={() => { setManualBay(null); setManualTier(null); }}
              className="w-full py-2 rounded-pill text-xxs bg-ink-800 hover:bg-ink-750 border border-line text-dim-200">
              베이 목록으로
            </button>
          </div>
        );
      })()}
      {/* V9.28: 미배정 = 빈자리가 있다는 뜻 — 검수원이 베이 탭 빈 칸을 골라 직접 배치한다 (사용자 확정) */}
      {/* ── TallyOne 1.54: **「자리 미지정」과 「창고」는 다른 상태다.** (검수사 확정 2026-08-12) ──
          원문 — *"모든 컨을 창고에 넣어두고 이름만 베이플랜에 적어놓는다."*
          계획 자리를 남에게 내준 컨은 이제 **계획을 그대로 둔 채 몸만** 창고로 간다(`bay_actual==='__STG__'`).
          종전 이 목록은 `!c.bay` 만 봤다 — 창고 컨은 계획이 살아 있어 여기 아예 안 뜨고,
          베이 탭 보관함까지 가야만 보였다. 선적대상에서 **빠져 버린다.**
          → 창고 컨도 여기 세우되 **미배정과 섞지 않는다.** 이름 걸린 자리를 그대로 적어 준다. */}
      {workFilter !== 'completed' && manualBay != null && manualGroups.find(x => x.center === manualBay)?.noBay && onPlaceUnassigned && (
        <div className="bg-ink-900 border border-amber-800/60 rounded-pill p-2 space-y-1">
          <div className="text-xxs text-amber-300 font-bold">🅿 배치 — 누르면 베이 화면으로 가서 빈 칸(📦+)을 고릅니다</div>
          {/* 2.93/2.94-01: 창고 대신 «계획 자리를 내줬다»(`planTaken`)를 본다 — 검수앱은 창고를 쓰지 않는다.
              옛 표식(`__STG__`)이 남은 자료도 같이 잡아 같은 말을 한다(검수사 지적 2026-08-31). */}
          {/*  4.23-01: 목록 = 머리 «⚠ 자리 없음 N대» 를 센 명단(manualGroups 자리 없음 묶음 cns) ∪ 종전 조건(좌표 없음·옛 창고·계획 자리 내줌 표식).
                종전엔 조건만 봐서, 계획 칸을 다른 컨이 차지한 컨(머리에는 셈)이 목록에 안 나와 «머리 18대 · 목록 빈칸»이었다(모의 작업 MCAP 3호기 2차). */}
          {(() => { const _nb = new Set((manualGroups.find(x => x.noBay)?.cns) || []);
            return allContainers.filter(c => c._mode === workFilter && !c._comp && (_nb.has(c.cn) || !c.bay || c.bay_actual === '__STG__' || c.planTaken)).map(c => (
            <div key={c.cn} className="flex items-center gap-1.5">
              <button onClick={() => onOpenContainer?.(c)} className="flex-1 text-left bg-ink-800 rounded px-2 py-1.5 text-xs mono font-bold text-dim-100">
                <CnText className="text-dim-100" cn={c.cn}/> <span className="text-2xs text-dim-300 font-normal">{isoToLabel(c.iso) || c.tp || ''} {c.fe || ''}</span>
                {(c.planTaken || c.bay_actual === '__STG__' || (c.bay && _nb.has(c.cn)))
                  ? (() => {
                      const from = c.planTaken?.from
                        || (c.bay && c.row && c.tier ? `${String(parseInt(c.bay, 10)).padStart(2, '0')}-${c.row}-${c.tier}` : '');
                      return (
                        <span className="ml-1 text-2xs font-bold text-sky-300">
                          🏷 계획 자리를 내줬습니다{from ? ` (${from}${c.planTaken?.byCn ? ` → ${c.planTaken.byCn}` : ''})` : ''}
                        </span>
                      );
                    })()
                  : <span className="ml-1 text-2xs font-bold text-orange-300">자리 없음</span>}
              </button>
              {/* V9.51: 원래 계획 자리가 남아 있으면 한 번에 되돌린다 (빈 칸을 다시 찾을 필요 없음) */}
              <RestoreOrigButton c={c} allContainers={allContainers} voyageKey={voyageKey}
                inspector={inspector} mode={workFilter} compact />
              <button onClick={() => onPlaceUnassigned(c)}
                className="px-3 py-1.5 rounded bg-lime-800 hover:bg-lime-700 border border-lime-600 text-lime-100 text-xs font-black">🅿 배치</button>
            </div>
          )); })()}
        </div>
      )}
      <div className="bg-ink-900 border border-line rounded-pill p-1.5 flex gap-1">
        <button onClick={() => setSearchMode('single')}
          className={`flex-1 min-h-[48px] text-sm rounded font-bold flex items-center justify-center gap-1.5 ${
            searchMode === 'single' ? 'bg-amber-700 text-amber-100' : 'text-dim-300 hover:bg-ink-750'
          }`}>
          <Truck className="w-4 h-4"/>싱글 🎤
        </button>
        <button onClick={() => setSearchMode('twin')}
          className={`flex-1 min-h-[48px] text-sm rounded font-bold flex items-center justify-center gap-1.5 ${
            searchMode === 'twin' ? 'bg-blue-700 text-blue-100' : 'text-dim-300 hover:bg-ink-750'
          }`}>
          <Truck className="w-4 h-4"/><Truck className="w-4 h-4"/>트윈
        </button>
      </div>

      {searchMode === 'single'
        ? <SingleSearch onOpenPlan={onOpenPlan} rfSkip={rfSkip} esealBrief={esealBrief} voyage={voyage} voyageKey={voyageKey} inspector={inspector} allContainers={allContainers} allContainersData={allContainersData} workFilter={workFilter} onOpenContainer={onOpenContainer} portMisData={portMisData} pilotForecast={pilotForecast} diagAlerts={diagAlerts} manualCtx={manualCtx} />
        : (workFilter === 'loading' && loadTwinMode === 'manual')
          /* V9.49: 위치 지정 방식(PCTC식 두 조회창) — 실제 자리가 플랜과 다를 때만 쓴다 */
          ? <ManualTwinLoad voyage={voyage} voyageKey={voyageKey} inspector={inspector} allContainers={allContainers} onOpenContainer={onOpenContainer}
              onBackToAuto={() => setLoadTwinMode('auto')}/>
          /* V9.49: 선적 트윈도 **양하와 같은 화면**으로. 실번호(SEAL NO)를 보고 확인해야 하는데
             종전 선적 화면은 끝4자리 두 칸뿐이라 실번호를 볼 수가 없었다(사용자 지적 2026-08-03).
             BigResultCard 는 이미 선적을 완전히 지원한다 — 화면을 새로 만들 필요가 없었다. */
          : <TwinSearch voyage={voyage} voyageKey={voyageKey} inspector={inspector} allContainers={filteredContainers} workFilter={workFilter} onOpenContainer={onOpenContainer}
              /* TallyOne 1.48: 검수원이 이미 고른 작업 구역·단을 위치 지정 모달까지 내린다. */
              workGroup={manualBay} workTier={manualTier} slotSource={allContainers} bayPairsIn={manualBayPairs}
              onManualMode={workFilter === 'loading' ? () => setLoadTwinMode('manual') : null}
              /* ★ 4.27 — 기존 수동(베이뷰 아님) · 데크/홀드를 고른 뒤면 한 화면 틀. 검수사 2026-10-15 08:46·09:07. */
              full={!(bayView && bayView.compact) && workFilter !== 'completed' && !isLoloShip && manualBay != null && manualBay >= 0 && (manualTier === 'deck' || manualTier === 'hold')}
              barInfo={(() => { const g = manualGroups.find((x) => x.center === manualBay); return { bayText: g ? bayGroupText([...g.bays], g.center) : String(manualBay), tier: manualTier, remain: g ? tierLeftOf(g, manualTier) : null }; })()}
              onBack={() => setManualTier(null)} onSwitchAuto={() => setGuideMode(true)} onSingleSearch={() => setSearchMode('single')}/>}
      </>
      )}
      {bayView && workFilter === 'discharge' && !bayView.mini && (
        <>
          <button type="button" onClick={openExtraAdd} className="w-full min-h-[48px] rounded-pill font-bold text-sm bg-ink-900 hover:bg-amber-900 text-amber-300 border border-amber-800 flex items-center justify-center gap-1.5">
            ➕ 초과 컨 추가 (리스트에 없는데 내려진 컨)
          </button>
          {work2Extra({ voyageKey, workFilter, extraList, openExtraAdd, removeExtra, hatchPending: [] }).extraEl}
        </>
      )}
      </>
  );
}

//  새 작업 화면(자동 가이드)의 판에 옮겨 그릴 것 — 지금 화면의 그 요소다.
export function work2Extra({
  onOpenPlan, voyage, voyageKey, inspector, onOpenContainer, portMisData, rfSkip, esealBrief, pilotForecast, diagAlerts, relayQuery, workFilter, askMode,
  setAskMode, handoverOpen, setHandoverOpen, hatchN, setHatchN, equipNo, allContainersData, allContainers, extraList, _hatchShipName, hatchPending,
  _hatchFollow, hatchPanelCountFor, hatchVoyFor, w2Pane, openExtraAdd, removeExtra,
}) {
  const askEl = askMode ? (
        <div className="bg-ink-900 border border-amber-700/40 rounded-pill p-2 space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs2 font-bold text-amber-300">💬 질문 답변</span>
            <button onClick={() => { setAskMode(false); setHandoverOpen(null); }} className="text-xs2 text-dim-300 px-2 py-1 rounded hover:bg-ink-750">✕ 닫고 작업으로</button>
          </div>
          {/* 5.61 — ⑧ gm-handover-open 으로 열면 relayQuery 를 «인계서» 로 바꿔 초안 질문을 바로 접수한다 */}
          <SingleSearch onOpenPlan={onOpenPlan} rfSkip={rfSkip} esealBrief={esealBrief} voyage={voyage} voyageKey={voyageKey} inspector={inspector} allContainers={allContainers} allContainersData={allContainersData} workFilter={workFilter} onOpenContainer={onOpenContainer} portMisData={portMisData} pilotForecast={pilotForecast} diagAlerts={diagAlerts} manualCtx={null} relayQuery={handoverOpen ? '인계서' : relayQuery} handoverOpenSeq={handoverOpen?.seq || 0} />
        </div>
      ) : null;
  const extraEl = (workFilter === 'discharge' && extraList.length > 0) ? (
        <div className="bg-amber-950/20 border border-amber-700/50 rounded-pill p-2.5 mt-1.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-black text-amber-300">초과분 {extraList.length}건 (신고 대상)</span>
            <button onClick={() => {
              const lines = ['번호,규격,적공,타입,온도,실번호,데미지,메모,기록자'];
              extraList.forEach(c => {
                lines.push([c.cn, c._extraSize || '', c.fe || '', c._extraType || '', c.tmp || '', c.sl || '', c._extraDamage || '', (c.note || '').replace(/,/g, ' '), c._comp?.by || ''].join(','));
              });
              const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url; a.download = `초과분리스트_${ymdKST()}.csv`;   // 4.88: 한국(KST) 날짜 — UTC 로 자르면 KST 00:00~08:59 에 어제 날짜가 찍혔다
              document.body.appendChild(a); a.click(); document.body.removeChild(a);
              URL.revokeObjectURL(url);
              logOutput('초과분 내보내기', { voyageKey, mode: 'discharge' }, 'CSV');
            }}
              className="text-2xs px-2 py-0.5 rounded border border-amber-600 bg-amber-900/40 text-amber-200 hover:bg-amber-800/60 font-bold">
              📥 초과분 내보내기 (CSV)
            </button>
          </div>
          <div className="space-y-1">
            {extraList.map(c => (
              <div key={c.cn} className="flex items-center gap-2 text-xxs bg-ink-900/60 rounded px-2 py-1">
                <span className="mono font-bold text-amber-300 flex-1 truncate"><CnText className="text-dim-100" cn={c.cn}/></span>
                <span className="text-dim-300">{c._extraSize} · {c.fe} · {c._extraType}</span>
                {c.tmp && <span className="text-cyan-300">❄{degText(c.tmp)}</span>}
                {c._extraDamage && c._extraDamage !== '없음' && <span className="text-orange-400" title={c._extraDamage}>⚠</span>}
                <button onClick={() => removeExtra(c)}
                  className="text-red-400 hover:text-red-200 px-1" title="삭제">✕</button>
              </div>
            ))}
          </div>
        </div>
      ) : null;
  const hatchEl = (!_hatchFollow && hatchPending.length > 0) ? (
        <HatchAlertBanner events={hatchPending} voyageKey={voyageKey} vsl={_hatchShipName} voyOf={hatchVoyFor}
          equip={equipNo || ''} inspector={inspector} panelCountOf={hatchPanelCountFor} onListChange={w2Pane ? setHatchN : null} />
      ) : null;
  return { askEl, closeAsk: () => { setAskMode(false); setHandoverOpen(null); }, extraN: workFilter === 'discharge' ? extraList.length : 0, extraEl, openExtraAdd, hatchN: hatchEl ? hatchN : 0, hatchEl };
}
