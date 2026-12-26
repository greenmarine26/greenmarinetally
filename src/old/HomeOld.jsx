// 옛 홈 화면의 그림 — 배 줄·배 상세·접힘·창. 셈·저장은 src/home 의 것을 부른다(여기서 새로 만들지 않는다).
import React, { useState, useEffect, useRef } from 'react';
import { Plus, ArrowDown, ArrowUp, Trash2, Users, CheckCircle } from 'lucide-react';
import ShipPolicyModal from '../components/ShipPolicyModal.jsx';   // 1.83: 실 정책 수정 모드
import { policyComboLabel, matchShipPolicy, shipPolicyListOf } from '../shipPolicies.js';   // 1.83: 선박 실 정책 판 · 4.25: 상세에 그 배 정책 한 줄(matchShipPolicy)
import { mfnNote, berthAltOf, mfnSwapSuspectsOf, bayCardSwapOf, mgnSwapText, swapPlacesText, mgnLeftNote, mgnCountsOf, swapWord } from '../utils.js';   // 4.58: 홈 카드 총계 옆 «(리스트 234 + MFN 44)»
import { forecastLegendOf } from '../utils.js';   // 5.12: 자료 오기 전 «예상 N대»(예보 카드 별첨과 같은 수)
import { setPodFocus } from '../podFocus.js';   // 3.53: 홈 카드 알림 → 그 컨 상세로
import DictMissingChip from '../components/DictMissingChip.jsx';   // 4.19: 베이사전에 없는 배 «사전에 없음»(§7.8-⑬)
import { shiftWordOf, formatBerth, isPyeongtaekPort, parsePortMisDateTime, dayLabel, nextPortAfterPtk, normPortCode, sideCancelled, shiftCnSetOf, isListOriginRecord } from '../utils.js';   // 1.77-02: 도선→작업시작 환산 · 2.24: 평택 다음 항
import { CountUp } from '../components/MotionBits.jsx';   // 5.02: 숫자가 올라가는 큰 숫자
import { workBaysOf, bayGroupsOf, twinSingleOf, twinSingleParts } from '../workBays.js';   // 5.02: 지금 작업중인 베이(호기별 — craneBoardOf 한 벌)
import { DEPART_REMAIN_MAX } from '../badgeRule.js';   // V9.57: ±12h 창 가드 단일화(inWindow)
import { prevPortNotice } from '../prevPort.js';   // 5.74: 앞 항구 출항 한 줄 · 5.81 늦는 배
import PrevPortNote, { LateMark } from '../components/PrevPortNote.jsx';
import RefreshDataButton from '../components/RefreshDataButton.jsx';   // TallyOne 1.5: 화면 데이터만 새로고침
import { standbyNamesOf, chiefDeskNamesOf } from '../equipHold.js';   // 4.73 · 5.44-02: 호기 없는 수석은 «(수석)»
import { isVisibleStaff, isExecOnly } from '../staffList.js';   // 1.41: 수석 대시보드 버튼 노출 판정 단일화
import { isOwnerName } from '../adminGuard.js';   // TallyOne 1.19: 오답 미회신 줄은 소유자에게만   // V9.44: 수석 대시보드 버튼은 수석에게만  // V9.38: 배지 판정 단일 규칙(콘앱과 공용)
import ScrollTopButton from '../components/ScrollTopButton.jsx';   // 2.82-02: 스크롤 긴 화면 TOP 버튼(공용 한 벌)
import { setHomeSheetClose } from '../backHandler.js';   // 4.25 2차: 폰 시트가 열려 있으면 뒤로가기(App 홈 가드)가 시트만 닫는다
import { _two, lastWorkAt, shrinkToBase64, planCompareAppOf, shipViewOf, _hm2, _mdHm, _dayShort, _agoTxt, _lastDoneAt, bayProgressOf, computeStats, processVoysOf, policyGroupsOf, forecastTargetText, schedPartsOf, pilotLineOf } from '../home/homeCore.js';
import { runProcessNow } from '../home/useHome.js';
import useIsWide from '../useIsWide.js';

// M3.5: 항차 삭제 모달 - 큰 버튼, 폰 친화
function DeleteVoyageModal({ target, onClose, onConfirm }) {
  const { vsl, voy, hasD, hasL, doneD = 0, doneL = 0 } = target;
  const [confirming, setConfirming] = useState(null); // 'discharge' | 'loading' | 'all'

  // 둘 다 비어있으면 → 항차 전체 삭제만
  // 하나만 있으면 → 항차 전체 삭제
  // 둘 다 있으면 → 3택
  const showSplit = hasD && hasL;

  if (confirming) {
    // M3.74: 색깔 표준 통일 - 양하=blue, 선적=amber (VoyagePage와 일치)
    const labels = {
      discharge: { title: '양하 데이터 삭제', desc: '선적 데이터는 유지됩니다.', color: 'blue' },
      loading: { title: '선적 데이터 삭제', desc: '양하 데이터는 유지됩니다.', color: 'amber' },
      all: { title: '항차 전체 삭제', desc: '양하/선적/검수 데이터가 모두 삭제됩니다. 앱에서는 되돌릴 수 없습니다.', color: 'red' },
    };
    const L = labels[confirming];
    //  3.60-09 (진단 T11): 지울 쪽에 완료 기록이 있으면 먼저 말한다 — 삭제는 보관소를 안 거쳐 되돌릴 수 없다.
    const doneN = confirming === 'discharge' ? doneD : confirming === 'loading' ? doneL : doneD + doneL;
    return (
      <div className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-2 sm:p-4">
        <div className="bg-ink-900 border-2 border-red-700/50 rounded-card w-full sm:max-w-md overflow-hidden">
          <div className="p-4 border-b border-line bg-red-950/40">
            <div className="text-base font-black text-red-200">⚠️ {L.title}</div>
            <div className="text-xs text-dim-300 mt-1">{vsl} {voy}</div>
          </div>
          <div className="p-4">
            <div className="text-sm text-dim-100 mb-4">{L.desc}</div>
            {doneN > 0 && (
              <div className="text-xs text-red-200 bg-red-950/50 border border-red-700/50 rounded p-2 mb-3 leading-relaxed" data-delete-done-warn="1">
                ⚠ 완료 기록 {doneN}대가 있습니다. 작업이 끝난 항차면 삭제가 아니라 카드의 «양하 완료·선적 완료»로 처리해야 보관소에 남습니다. 삭제하면 완료 기록까지 되돌릴 수 없습니다.
              </div>
            )}
            <div className="text-xs text-dim-300">정말 진행하시겠습니까?</div>
          </div>
          <div className="grid grid-cols-2 gap-2 p-3 border-t border-line bg-ink-950">
            <button onClick={() => setConfirming(null)}
              className="py-3 bg-ink-750 hover:bg-ink-700 text-dim-100 font-bold rounded"
              style={{ minHeight: 48 }}>
              ← 뒤로
            </button>
            <button onClick={() => onConfirm(confirming)}
              className="py-3 bg-red-700 hover:bg-red-600 text-white font-bold rounded"
              style={{ minHeight: 48 }}>
              삭제
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-2 sm:p-4">
      <div className="bg-ink-900 border-2 border-line rounded-card w-full sm:max-w-md overflow-hidden">
        <div className="p-4 border-b border-line">
          <div className="text-base font-black text-dim-100">항차 삭제</div>
          <div className="text-xs text-dim-300 mt-1">{vsl} {voy}</div>
        </div>
        <div className="p-3 space-y-2">
          {showSplit && (
            <>
              {/* M3.74: 색깔 통일 - 양하=blue (VoyagePage 모드 탭과 일치) */}
              <button onClick={() => setConfirming('discharge')}
                className="w-full py-4 bg-blue-900/30 hover:bg-blue-900/50 border-2 border-blue-700/40 rounded-pill text-left px-4"
                style={{ minHeight: 56 }}>
                <div className="text-base font-bold text-blue-300">⬇️ 양하만 삭제</div>
                <div className="text-xs text-blue-400/70 mt-0.5">선적은 유지됩니다</div>
              </button>
              {/* M3.74: 색깔 통일 - 선적=amber */}
              <button onClick={() => setConfirming('loading')}
                className="w-full py-4 bg-amber-900/30 hover:bg-amber-900/50 border-2 border-amber-700/40 rounded-pill text-left px-4"
                style={{ minHeight: 56 }}>
                <div className="text-base font-bold text-amber-300">⬆️ 선적만 삭제</div>
                <div className="text-xs text-amber-400/70 mt-0.5">양하는 유지됩니다</div>
              </button>
            </>
          )}
          <button onClick={() => setConfirming('all')}
            className="w-full py-4 bg-red-900/30 hover:bg-red-900/50 border-2 border-red-700/40 rounded-pill text-left px-4">
            <div className="text-base font-bold text-red-300">🗑 항차 전체 삭제</div>
            <div className="text-xs text-red-400/70 mt-0.5">
              {showSplit ? '양하 + 선적 + 정보 모두 삭제' : '모든 데이터 삭제'}
            </div>
          </button>
        </div>
        <div className="p-3 border-t border-line">
          <button onClick={onClose}
            className="w-full py-3 bg-ink-800 hover:bg-ink-750 text-dim-200 font-bold rounded">
            취소
          </button>
        </div>
      </div>
    </div>
  );
}

//  3.53 목적지 확인 칩을 누르면 그 컨 상세로 — 줄·상세 같은 처리(종전 카드 머리 칩 그대로).
const _podGo = (voyage, cns, onOpen) => { setPodFocus({ voyageKey: voyage.key, mode: 'discharge', cn: cns[0] }); onOpen('discharge'); };
function PodIssueChip({ voyage, cns, onOpen, big = false }) {
  if (!cns || !cns.length) return null;
  //  ★ 3.53 — **선박명 옆 문제 알림.** 검수사 2026-09-16 *«진행상황에서 선박명 옆빈곳에 발생된 문제 알림을 주었으면 합니다. 둘중 한군데를 누르면 상세카드가 나오고 수정 할수 있게»*
  //    ⚠ 줄(`<button>`) 안에도 서므로 `<span role="button">` 으로 둔다(단추 속 단추는 HTML 이 아니다). 세는 자리는 utils 한 벌(`podConflictOf`).
  return (
    <span role="button" tabIndex={0} data-pod-issue={cns.length}
      onClick={(e) => { e.stopPropagation(); _podGo(voyage, cns, onOpen); }}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); e.preventDefault(); _podGo(voyage, cns, onOpen); } }}
      title="목적지(POD)가 자료마다 다른 컨이 있습니다 — 눌러서 확인·확정"
      className={`${big ? 'text-sm px-2.5 py-1' : 'text-xs px-1.5 py-0'} inline-flex items-center bg-amber-900/70 border border-amber-500 text-amber-100 rounded-pill font-black leading-none whitespace-nowrap active:bg-amber-800`}>
      ⚠ {big ? '목적지 확인 ' : '목적지 '}{cns.length}
    </span>
  );
}

//  줄 안 작은 막대 — 이름표 · 막대 · 완료/전체(상세 큰 숫자와 같은 computeStats 값).
function RowBar({ label, mode, stats, fc = null }) {
  const pct = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;
  const lod = mode === 'loading';
  return (
    <span className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-1.5" data-row-bar={mode} data-done={stats.done} data-total={stats.total}>
      <span className={`${lod ? 'lbl-lod' : 'lbl-dis'} !border !rounded-md px-1.5 text-xs font-black leading-4`}>{label}</span>
      <span className="xp-bar xp-sm block"><span className={`xp-fill block ${pct >= 100 ? 'xp-done' : lod ? 'xp-lod' : 'xp-dis'}`} style={{ width: `${pct}%` }}/></span>
      {stats.total === 0 && fc
        ? <span className="text-xs font-black text-orange-200 whitespace-nowrap" data-row-forecast={fc.n}>예상 {fc.n}대</span>   /* 5.12: 자료 전 카톡 예보 대수(감사 중4 — 목록 줄에도) */
        : <span className="mono text-xs font-black text-dim-100 whitespace-nowrap">{stats.done}<span className="text-dim-400">/{stats.total}</span></span>}
    </span>
  );
}

// ── ★ 4.25 배 줄(설계 «한 줄 = 부두 띠·선박명·항차·선석·막대 둘·상태») — 누르면 컴은 오른쪽 상세, 폰은 전체화면 시트(onSelect). ──
//   출항 배지 유지·자동 완료·옛 출항값 걷기 기록은 src/home/useShipEffects.js 가 한다 — 문패(pages/HomePage.jsx)가 배마다 한 번씩 그린다. 이 줄은 그리기만 한다.
export function ShipRow({ voyage, pilotForecast = {}, activeInspectors = [], standbyNames = [], chiefNames = [], selected = false, onSelect, onOpen = null, canComplete = false, inspectorDone = false, modeDone = null }) {
  const { dis, loa, disStats, loaStats, pier, berth, departBadge, _termWorking, _crewN, _isToday } = shipViewOf(voyage, pilotForecast);
  const voyTxt = voyage.info.voy_d || voyage.info.voy_l || voyage.info.voy || '';
  const sub = [voyTxt, formatBerth(berth) || pier].filter(Boolean).join(' · ');
  //  상태 — 접속 검수원 > (작업자면) 검수 완료 표시 > 본선 작업중 > 일정(출항 배지면 출항 시각)
  const doneTxt = canComplete && (inspectorDone || modeDone?.d || modeDone?.l)
    ? (inspectorDone ? '검수 완료 · 수석 대기' : [modeDone?.d && '양하 완료 ✓', modeDone?.l && '선적 완료 ✓'].filter(Boolean).join(' · ')) : '';
  //  4.64-04 (검수사 2026-11-05 23:38 «시작예정·종료예정 시간이 없는 항차가 보이고 입항은 안 보이고 출항만 보이기도») —
  //    상태가 무엇이든 줄 오른쪽에는 늘 «시작 ~ 종료» 두 시각을 적는다. 없는 쪽은 «미정», 출항 배지면 끝 시각을 «출항 …» 으로 바꾼다.
  const _isDep = !!(departBadge && departBadge.kind === 'depart');
  const _s0 = voyage._etaMs, _e0 = _isDep ? departBadge.at : voyage._etdMs;
  //  폰은 칸이 좁아 «시작»·«~ 종료» 를 각각 한 줄로 세운다(CSS .st-s·.st-e) — 한 줄로 이어 쓰면 두 줄 접힘에서 종료 시각이 잘렸다(4.64-05).
  const _sp = schedPartsOf(voyage, departBadge);   // 5.82: 콘앱 목록과 같은 글 한 벌
  const sTxt = _sp.start, eTxt = _sp.end, schedTxt = _sp.text;
  const pilotTxt = pilotLineOf(voyage, pilotForecast, departBadge);
  const wideRow = useIsWide('(min-width: 700px)');   // 5.82: 도선 글 자리 — 컴은 상태 칸, 폰은 아래 낮은 줄(한 벌만 그린다)
  let stLead = '', stCls = 'text-dim-300', stTitle = '';
  //  5.37-02: 본선 작업 중이면 «검수원 N명»(앱 접속 수보다 작게 안 말함)
  const _crewTxt = _termWorking ? `검수원 ${Math.max(_crewN || 1, activeInspectors.length + standbyNames.length + chiefNames.length)}명` : '';
  //  5.44-02: 호기를 고르지 않은 수석은 «이름(수석)» 으로 작업중 줄에 — 대기로 보이지 않는다(검수사 2026-12-08 00:19 «수석은 화면 보는 자체가 작업입니다.»)
  const _workTxt = [...activeInspectors.map(a => a.name), ...chiefNames.map((n) => `${n}(수석)`)].join(', ');
  if (activeInspectors.length || chiefNames.length) { stLead = `● ${_workTxt} 작업중${_crewTxt ? ` · ${_crewTxt}` : ''}${!activeInspectors.length && standbyNames.length ? ` · ◌ ${standbyNames.join(', ')} 대기` : ''}`; stCls = 'text-emerald-300'; }
  else if (standbyNames.length) { stLead = `${_termWorking ? `본선 작업중 ${_crewTxt} · ` : ''}◌ ${standbyNames.join(', ')} 대기`; stCls = 'text-dim-200'; stTitle = '로그인해 있고 이 배 작업자로 지정됐지만 지금 입력이 없습니다 — 눈으로 보는 중'; }   // 4.74
  else if (doneTxt) { stLead = doneTxt; stCls = 'text-amber-300'; }
  else if (_termWorking) { stLead = `본선 작업중 ${_crewTxt}`; stCls = 'text-cyan-200'; stTitle = '터미널(동방·PCTC)이 이 배를 작업 중으로 알리고 있습니다. 검수원 수는 지금 일하는 호기 수(갱당 1명 · 연태 3명 · 일조 RORO 2명 + LOLO 1명)입니다 — 앱 접속과 무관.'; }
  else if (_isDep) stCls = 'text-amber-200';
  else if (_s0 == null && _e0 == null) stCls = 'text-dim-500';
  const st = stLead ? `${stLead} · ${schedTxt}` : schedTxt;
  const podCns = disStats.podIssueCns || [];
  const prevNote = prevPortNotice(voyage);   // 5.74: 앞 항구(인천) 출항 — 있을 때만 줄 아래 한 줄(늦는 배는 색 상자)
  //  알림 줄 — 목적지 확인 · 사전에 없음 · 누락 · 예상(3.55 «누락은 접혀 있어도 보인다»). 없으면 줄을 안 만든다.
  const alertOf = (st0, lbl) => [
    !st0.forecastEdi && !st0.listOnly && !st0.partialEdi && st0.missing > 0 ? <span key={lbl + 'm'} className="text-xs font-bold text-red-300 whitespace-nowrap">{lbl} 누락 {st0.missing}</span> : null,
    (st0.planOnly || st0.forecastEdi) ? <span key={lbl + 'f'} className="text-xs font-black px-1 rounded bg-orange-900/60 text-orange-200 border border-orange-700/40 whitespace-nowrap" title="확정 자료가 아닌 예상 수치입니다 — 상세에 내역이 나옵니다">{lbl} 예상</span> : null,
  ];
  const alerts = [...(dis && !sideCancelled(voyage.info, 'discharge') ? alertOf(disStats, '양하') : []), ...(loa && !sideCancelled(voyage.info, 'loading') ? alertOf(loaStats, '선적') : [])].filter(Boolean);
  return (
    <button type="button" onClick={onSelect} data-ship-row={voyage.key} aria-pressed={selected}
      className={`home-row ${pier === 'PCTC' ? 'pier-pctc' : pier === 'PNCT' ? 'pier-pnct' : ''} ${_isToday ? 'is-today' : ''} ${selected ? 'is-on' : ''}`}>
      <span className="home-rail" aria-hidden="true" />
      <span className="home-row-name min-w-0 flex flex-col">
        <span className="text-lg font-black text-dim-100 leading-tight truncate">{voyage.info.vsl}</span>
        <span className="text-xs text-dim-400 font-bold truncate">{sub}</span>
      </span>
      <span className="home-row-bars min-w-0 flex flex-col gap-1">
        {dis && (sideCancelled(voyage.info, 'discharge')
          ? <span className="text-xs font-black text-st-badHi" data-row-bar="discharge" data-cancelled="1">양하 ⛔ 전량 캔슬</span>
          : <RowBar label="양하" mode="discharge" stats={disStats} fc={forecastLegendOf(voyage, 'discharge')} />)}
        {loa && (sideCancelled(voyage.info, 'loading')
          ? <span className="text-xs font-black text-st-badHi" data-row-bar="loading" data-cancelled="1">선적 ⛔ 전량 캔슬</span>
          : <RowBar label="선적" mode="loading" stats={loaStats} fc={forecastLegendOf(voyage, 'loading')} />)}
        {!dis && !loa && (forecastLegendOf(voyage, 'loading') || forecastLegendOf(voyage, 'discharge')
          ? <span className="text-xs font-black text-orange-200" data-row-forecast="1">{['discharge', 'loading'].map((m) => { const g = forecastLegendOf(voyage, m); return g ? `${m === 'loading' ? '선적' : '양하'} 예상 ${g.n}대` : ''; }).filter(Boolean).join(' · ')}</span>
          : <span className="text-xs text-dim-400">자료 대기</span>)}
      </span>
      {/* 오른쪽 — 상태 한 줄 + (있으면) 알림 한 줄: 목적지 확인 · 사전에 없음 · 누락 · 예상(3.55 «누락은 접혀 있어도 보인다»). 줄 높이는 그대로(A4 «크기가 틀려 다음줄을 만들기도»). */}
      <span className="home-row-side min-w-0 flex flex-col items-end gap-0.5">
        <span className={`home-row-st text-xs font-bold ${stCls}`} title={stTitle || st} data-row-status="1">
          {stLead && <span className="st-lead">{stLead}</span>}<span className="contents" data-sched="1"><span className="st-s">{sTxt}</span>{eTxt && <>{' '}<span className="st-e">{eTxt}</span></>}</span>
        </span>
        <LateMark note={prevNote} />
        {/* 감싸개는 늘 그린다 — 비면 CSS(.home-row-al:empty)가 숨긴다. «사전에 없음» 딱지가 베이사전이 늦게 와도 그 자리에서 뜬다(딱지가 스스로 다시 그린다 · 4.25 2차 감사 기록). */}
        <span className="home-row-al" data-row-alerts="1">
          <PodIssueChip voyage={voyage} cns={podCns} onOpen={(m) => { if (onOpen) onOpen(m); }} />
          {/* 5.82: 도선 글 — 컴은 상태 칸 안(줄이 안 높아진다). 출항 쪽이 있으면 «·» 앞에서 줄을 바꾸고 알림이 그 옆에 선다. */}
          {wideRow && pilotTxt && <span className="home-pilot-in text-xs font-bold text-sky-300" data-pilot="1">{pilotTxt.split(' · ').map((t, i) => <React.Fragment key={i}>{i ? ' ' : ''}<span className="whitespace-nowrap">{i ? '· ' : ''}{t}</span></React.Fragment>)}</span>}
          <DictMissingChip info={voyage.info} className="!text-xs !px-1.5 !py-0" />
          {alerts}
        </span>
      </span>
      {!wideRow && pilotTxt && <span className="home-row-pilot min-w-0 text-left text-xs font-bold text-sky-300 break-keep" data-pilot="1">{pilotTxt}</span>}
      <PrevPortNote note={prevNote} as="span" className="min-w-0 text-left text-xs font-bold text-sky-300 break-keep" style={{ gridColumn: '2 / -1' }} />
    </button>
  );
}

//  상세 머리·폰 시트 위 — 그 배 화면을 연다. 구역이 있으면 [양하 열기][선적 열기], 하나도 없으면(자료 대기) [항차 열기 →] — 자료 없는 배도 열어야 EDI 를 직접 올린다(4.01).
export function ShipOpenButtons({ voyage, onOpen }) {
  const hasD = !!voyage.discharge, hasL = !!voyage.loading;
  const cls = 'pop-btn pop-sm whitespace-nowrap !h-[var(--tap)]';
  return (
    <span className="inline-flex items-center gap-2 shrink-0" data-ship-open="1">
      {hasD && <button type="button" onClick={() => onOpen('discharge')} className={`${cls} pop-blue`} data-act="open-discharge">양하 열기</button>}
      {hasL && <button type="button" onClick={() => onOpen('loading')} className={`${cls} pop-amber`} data-act="open-loading">선적 열기</button>}
      {!hasD && !hasL && <button type="button" onClick={() => onOpen()} className={`${cls} pop-slate`} data-act="open">항차 열기 →</button>}
    </span>
  );
}

// ── ★ 4.25 고른 배 상세 — 종전 카드 한 장의 내용 전부(배지·항로·예보·대수 내역·상태·완료·지금 처리·삭제)를 한 판에 편다 + 베이별 진행 · 자료 대수 · 실 정책 한 줄. ──
//   컴은 오른쪽 칸, 폰은 전체화면 시트 안. 처리기(onOpen·onDelete·onComplete·onUndoComplete·지금 처리)는 종전 카드에 넘기던 그대로다.
export function ShipDetail({ nowMin = 0, voyage, activeInspectors = [], standbyNames = [], chiefNames = [], onOpen, onDelete, onComplete, inspectorDone, modeDone, onUndoComplete, pilotForecast = {}, inspector = '', laneRow = null, zapSt = null, policy = null, onEditPolicy = null, showOpen = true }) {
  // 2.19: 카드 하단 액션 버튼 **한 규격**. 높이 한 칸 · 한 줄 고정 · 폰 균등.
  //   ⚠ 여기에 색만 이어 붙인다. 높이·패딩·글자 크기를 개별 버튼에서 다시 주지 않는다.
  //   4.25 2차(모의 확인 ①): 폰에서 단추가 줄지 않는다(flex 1 0 auto — 글자 너비 밑으로 안 줄고 남는 폭만 나눠 갖는다). 한 줄에 안 들어가면 다음 줄로 내려간다.
  //     종전 flex-1 min-w-0 은 셋(⚡·⬇·⬆)이 한 줄에서 51~65px 까지 줄어 «지금 처i» 처럼 글자가 잘렸다(360·390·412).
  const ACT_BTN = 'min-h-[var(--tap)] px-3 rounded-pill text-sm font-bold border-2 flex items-center justify-center gap-1 whitespace-nowrap overflow-hidden flex-[1_0_auto] min-[700px]:flex-none';
  // V9.37-01: ⚡ 지금 처리 상태 ''|run|ok|fail|timeout — 4.25: 배마다 HomePage 가 들고 있다(상세를 다른 배로 바꿔도 남는다)
  const { zap, setZap, zapMsg, setZapMsg } = zapSt || { zap: '', zapMsg: '', setZap: () => {}, setZapMsg: () => {} };
  const sv = shipViewOf(voyage, pilotForecast);
  const prevNote = prevPortNotice(voyage);
  const { dis, loa, disStats, loaStats, pier, berth, pfDep, pmDep, remD, remL, _termWorking, _crewN, _tp, _tpDis, _tpLod, departBadge } = sv;
  const pilotTxt = pilotLineOf(voyage, pilotForecast, departBadge);   // 5.82: 콘앱과 같은 도선 글
  //  ★ 5.43-01 — 맞바꿈 의심(utils.mfnSwapSuspectsOf 한 벌) 한 번 — 양하 총계 옆 «· MGN 후보 N»(02d)과 «베이별 진행» 카드가 같이 쓴다. 시각은 홈 30초 시계(hbNow)를 분으로 자른 nowMin.
  let _swAll = null;
  if (dis) { try { _swAll = mfnSwapSuspectsOf(voyage, null, nowMin ? nowMin * 60000 + 59999 : Date.now()); } catch (e) { console.warn('[5.43-01 맞바꿈 의심] 홈 판정 실패 — 종전 칸으로 그립니다:', e); _swAll = null; } }
  const TAG = 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-pill border-2 text-xs font-bold whitespace-nowrap';
  //  베이별 진행 — 지금 하는 쪽이 먼저(양하가 다 끝났고 선적이 있으면 선적). 둘 다 있으면 [양하][선적] 으로 바꿔 본다.
  const bayModes = ['discharge', 'loading'].filter((m) => (m === 'discharge' ? dis : loa) && !sideCancelled(voyage.info, m) && (m === 'discharge' ? disStats : loaStats).total > 0);
  //  5.02-02: 양하가 다 끝났고 선적이 있으면 «선적» — 종전 식은 그 경우에도 bayModes[0](= 양하)를 골라 끝난 양하가 떴다(라이브 확인 2026-11-14 STMJ 2671E).
  const _bayDefault = bayModes.includes('discharge') && bayModes.includes('loading') && disStats.done >= disStats.total ? 'loading' : (bayModes.includes('discharge') ? 'discharge' : (bayModes[0] || ''));
  const [bayPick, setBayPick] = useState('');
  const bayMode = bayModes.includes(bayPick) ? bayPick : _bayDefault;
  //  양하가 다 끝났고 선적이 남아 있으면 «지금 하는 쪽» 은 선적이다 — 위 두 상자도 선적이 먼저(5.02-02).
  const _loaFirst = !!(dis && loa && disStats.total > 0 && disStats.done >= disStats.total && loaStats.total > 0 && loaStats.done < loaStats.total && !sideCancelled(voyage.info, 'loading'));
  const voyPair = (() => {
    // M6.45: voy_d / voy_l 다르면 둘 다 표시 (예: 0523E/0523W)
    const d = voyage.info.voy_d, l = voyage.info.voy_l, v = voyage.info.voy;
    if (d && l && d !== l) return `${d} / ${l}`;
    return d || l || v || '';
  })();
  return (
    <div className="home-detail space-y-3" data-ship-detail={voyage.key}>
      {/* 머리 — 선박명(누르면 그 배 화면 · 종전 카드 머리) · 정식 이름 · 항차 · 선사 · 문제 알림 · 열기 단추 */}
      <div className="flex items-center gap-x-3 gap-y-1.5 flex-wrap">
        <button type="button" onClick={() => onOpen()} className="text-left shrink-0" title="눌러서 이 항차 열기" data-act="open-head">
          <span className="text-3xl font-black text-dim-100 leading-none">{voyage.info.vsl}</span>
        </button>
        <span className="text-sm text-dim-300 min-w-0" data-ship-head="1">
          {[voyage.info.vslFull, voyPair, voyage.info.carrier].filter(Boolean).join(' · ')}
        </span>
        <PodIssueChip voyage={voyage} cns={disStats.podIssueCns || []} onOpen={onOpen} big />
        <DictMissingChip info={voyage.info} />
        {showOpen && <span className="ml-auto"><ShipOpenButtons voyage={voyage} onOpen={onOpen} /></span>}
      </div>

      {/* 배지 — 부두·선석 · 작업일시(또는 출항) · 신고도착 · 출항 예보 · 자동 등록 · 자료 상태 · 곧 자동삭제 */}
      <div className="flex flex-wrap gap-1.5" data-ship-tags="1">
        {/* M5.82: 부두 배지 */}
        {pier === 'PCTC' && <span className={`${TAG} bg-blue-900/60 border-blue-700/60 text-blue-200`}>📍 PCTC {berth ? `· ${formatBerth(berth)}` : ''}</span>}
        {pier === 'PNCT' && <span className={`${TAG} bg-purple-900/60 border-purple-700/60 text-purple-200`}>📍 PNCT {berth ? `· ${formatBerth(berth)}` : ''}</span>}
        {!pier && berth && <span className={`${TAG} bg-ink-750 border-line text-dim-300`}>📍 {berth}</span>}
        {/* V9.35: 작업일시 배지 — 항상 표시. 출처는 항상 표기 — 📋 선석배정 · ⚓ 도선 예보 · 🚢 PORT-MIS 신고.
            V9.36·V9.38: 작업이 마무리될 무렵(선적 잔여 ≤ DEPART_REMAIN_MAX)이면 '출항시간' — 판정은 badgeRule.decideBadge 한 곳(shipViewOf). */}
        {(() => {
          const _b = departBadge;
          if (_b && _b.kind === 'depart') {
            const dep = _b.at;
            const day = dayLabel(dep);   // 2.09: 복제본 제거 — 모듈 공용 한 벌
            const src = _b.src === 'pilot' ? '⚓도선' : '🚢PORT-MIS';
            const late = _b.delayed;
            const _why = { departed: '터미널 출항 처리됨', sticky: '이미 출항 표시로 전환됨' }[_b.reason]
              || `선적 잔여 ${String(_b.reason).replace('remain', '')}개 이하 (기준 ${DEPART_REMAIN_MAX}개 · 갱당 시간당 20개 ≈ 1시간분)`;
            return (<>
              <span title={`출항 표시 이유: ${_why}`} data-ship-depart="1"
                className={`${TAG} ${dep < Date.now() ? 'bg-ink-800 border-line-strong text-dim-300' : 'bg-amber-900/60 border-amber-700/50 text-amber-200'}`}>
                🚢 {voyage._etaMs != null ? `${dayLabel(voyage._etaMs)} ${_hm2(voyage._etaMs)} ~ ` : '시작 미정 ~ '}출항 {day} {_hm2(dep)} {src}
                {late ? <span className="text-red-300 ml-1">· 지연</span> : ''}
              </span><LateMark note={prevNote} />
            </>);
          }
          const eta = voyage._etaMs, etd = voyage._etdMs;
          //  종전 카드의 «🗓 작업 … 일정 미상» 줄 — 일정이 없으면 이 배지가 그 말을 한다.
          if (!eta && !etd) return <span className={`${TAG} bg-ink-800 border-line text-dim-400`}>📅 일정 미상</span>;
          // V9.40·V9.41·V9.43: 출처를 **자리별로** — 수집기 planSrc 는 한 출처면 'pilot', 자리별로 다르면 '입항출처|출항출처'.
          //   ★ 사용자 확정(2026-08-02): **표시 자체가 확정/예정을 말한다.** 둘 다 ⚓도선이면 확정.
          const _MK = { mail: '📧메일', pilot: '⚓도선', portmis: '🚢신고', plan: '📋배정' };
          const _pSrc = voyage.info?.planSrc || '';
          const _pp = _pSrc.split('|');
          const _srcIn = _MK[_pp[0]] || '';
          const _srcOut = _MK[_pp[1] || _pp[0]] || '';
          const _perSlot = !!(voyage._etaSrc === 'plan' && _pSrc);
          const srcMark = _perSlot ? ''
            : ({ plan: '📋배정', pilot: '⚓도선', portmis: '🚢신고' }[voyage._etaSrc] || '');
          const srcTip = _perSlot
            ? '⚓도선이 양쪽에 붙으면 확정입니다. 🚢신고·📋배정이 붙은 쪽은 예정값이며, 도선 예보가 올라오면 자동으로 바뀝니다.'
            : '';
          const head = eta ? `${dayLabel(eta)} ${_hm2(eta)}` : '';
          const tail = etd ? (eta && dayLabel(etd) !== dayLabel(eta) ? `${dayLabel(etd)} ${_hm2(etd)}` : _hm2(etd)) : '';
          const _h = head && _perSlot && _srcIn ? `${head} ${_srcIn}` : head;
          const _t = tail && _perSlot && _srcOut ? `${tail} ${_srcOut}` : tail;
          const body = _h && _t ? `${_h} ~ ${_t}` : (_h || `~ ${_t}`);
          const past = etd && etd < Date.now();
          //  TallyOne 1.13 «작업일자를 표기» — 날짜(MM-DD)는 배지 제목에(종전 «🗓 작업 MM-DD HH:MM ~» 줄과 같은 값).
          const _md = (ms) => { const d = new Date(ms); return `${_two(d.getMonth() + 1)}-${_two(d.getDate())} ${_hm2(ms)}`; };
          const _work = eta && etd ? `${_md(eta)} ~ ${_md(etd)}` : (eta ? _md(eta) : `~ ${_md(etd)}`);
          //  4.62: 터미널 배정이 정한 작업예정이 일정과 30분 넘게 다르면 둘 다 보인다 — 도선은 «확정», 배정은 상태(예정·작업중·완료)를 붙인다.
          const _alt = berthAltOf(voyage.info, eta);
          const _pilotFirst = _pp[0] === 'pilot';
          return (
            <>
              <span title={`작업 ${_work}${srcTip ? ' — ' + srcTip : ''}`} data-ship-plan="1"
                className={`${TAG} ${past ? 'bg-ink-800 border-line-strong text-dim-300' : 'bg-sky-900/60 border-sky-700/50 text-sky-200'}`}>
                📅 {body}{srcMark ? ` ${srcMark}` : ''}{_alt && _pilotFirst ? ' 확정' : ''}
              </span>
              <LateMark note={prevNote} />
              {_alt && (
                <span title={`터미널 선석배정이 정한 작업예정입니다(${voyage.info.planBerth}). 위 시각은 도선·메일 등에서 환산한 값이라 둘이 다릅니다.`} data-ship-berth={_alt.st}
                  className={`${TAG} bg-violet-900/50 border-violet-700/50 text-violet-200`}>
                  📋 배정 {dayLabel(_alt.at)} {_hm2(_alt.at)} {_alt.label}
                </span>
              )}
            </>
          );
        })()}
        {/* 1.40-01: 🚢 신고도착 — PORT-MIS 세관 신고 항 도착시각. 도선(도선 시작)과 다른 사건이라 따로 세운다. 값은 신고 원본 그대로. */}
        {(() => {
          const ms = voyage._pmEta ? parsePortMisDateTime(voyage._pmEta) : null;
          if (ms == null) return null;
          return (
            <span title="PORT-MIS 세관 신고 기준 항 도착시각입니다. 도선 시작·작업시작과는 다릅니다."
              className={`${TAG} bg-ink-800/70 border-line-strong text-dim-200`}>
              🚢신고도착 {_mdHm(ms)}
            </span>
          );
        })()}
        {/* 4.25(설계 ④ 상세): 출항 예보 — 3.53-13 «출항 시간은 포트미스 도선협회 두곳자료로» · 같은 작업창(±12h) 가드(shipViewOf). 출항 배지로 바뀐 뒤에는 그 배지가 같은 시각을 말한다. */}
        {pilotTxt && <span className={`${TAG} bg-amber-950/40 border-amber-700/50 text-amber-200`} data-ship-dep="1" data-pilot="1">{pilotTxt}</span>}
        {!(departBadge && departBadge.kind === 'depart') && pfDep == null && pmDep != null && (() => {
          const t = pmDep;
          const d = new Date(t);
          return (
            <span className={`${TAG} bg-amber-950/40 border-amber-700/50 text-amber-200`} data-ship-dep="1"
              title="PORT-MIS 신고 출항 시각입니다(도선 예보가 아직 없음).">
              ⚓ 출항 {_two(d.getMonth() + 1)}-{_two(d.getDate())} {_hm2(t)} 신고
            </span>
          );
        })()}
        {/* V8.32: 수집기 자동 등록 항차 표시 — 수집중(가등록)/확정. V9.06: expected는 위 예정 배지가 대신. */}
        {voyage.info?.autoRegistered && voyage.info?.autoStatus !== 'confirmed' && voyage.info?.autoStatus !== 'expected' && (
          <span className={`${TAG} bg-amber-900/60 border-amber-700/50 text-amber-200`}>🤖 자동(수집중)</span>
        )}
        {voyage.info?.autoRegistered && voyage.info?.autoStatus === 'confirmed' && (
          <span className={`${TAG} bg-emerald-900/60 border-emerald-700/50 text-emerald-200`}>🤖 자동(확정)</span>
        )}
        {(() => {
          // TallyOne 1.13: 자료 상태 — 확정 > 수정본 > 갱신일시 > 자료 없음.
          const fixed = Number(voyage.info?.dataFixedAt) || 0;
          const at = Number(voyage._dataAt) || 0;
          const fmt2 = (ms) => { const d = new Date(ms); const p = (n) => String(n).padStart(2, '0');
            return `${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
          if (fixed) {
            // 확정 뒤에 자료가 또 들어왔으면 수정본. 1분 여유 — 확정 기록과 저장이 거의 동시일 수 있다.
            if (at > fixed + 60000) {
              return <span className={`${TAG} bg-amber-950/40 border-amber-700/50 text-amber-300`} data-ship-data="revised">✏ 수정본 {fmt2(at)}</span>;
            }
            return <span className={`${TAG} bg-emerald-950/40 border-emerald-700/50 text-emerald-300`} data-ship-data="fixed">✅ 자료 확정</span>;
          }
          // TallyOne 1.13-01: 한쪽만 끝난 배 — 무엇을 기다리는지 적는다(검수사 요청).
          if (voyage._waitFor) {
            return <span className={`${TAG} bg-sky-950/40 border-sky-700/50 text-sky-300`} data-ship-data="wait">⏳ {voyage._waitFor}자료 대기중{at ? ` · 갱신 ${fmt2(at)}` : ''}</span>;
          }
          if (at) return <span className={`${TAG} bg-ink-800 border-line text-dim-300`} data-ship-data="at">갱신 {fmt2(at)}</span>;
          if (voyage._hasData) return <span className={`${TAG} bg-ink-800 border-line text-dim-500`} data-ship-data="at">갱신 —</span>;
          return <span className={`${TAG} bg-ink-800 border-line text-dim-500`} data-ship-data="none">자료 없음</span>;
        })()}
        {(() => {
          // V8.01: '곧 자동삭제'는 실제 삭제 기준(마지막 작업 활동)과 일치시킨다. 이 경고만 남긴다.
          const worked = lastWorkAt(voyage);
          if (worked > 0) {
            const workDays = Math.floor((Date.now() - worked) / 86400000);
            if (workDays >= 7) return <span className={`${TAG} bg-amber-950/40 border-amber-600/60 text-amber-400`}>작업 {workDays}일 전 (곧 자동삭제)</span>;
          }
          return null;
        })()}
      </div>

      {/* 5.76-01: 앞 항구(인천) 출항 — 일정 배지 줄 바로 아래. 줄·항차 화면·미르와 같은 한 벌(prevPort.prevPortLine) */}
      <PrevPortNote note={prevNote} className="text-sm font-bold text-sky-300 break-keep" />

      {/* ── 2.09 (검수사 지시 2026-08-23 «각선박의 자세히 항로 약자와 항로 전체를 홈화면 각선박에 등록») — 4.25 상세는 늘 기항 순서까지 ── */}
      {laneRow && laneRow.lane && (
        <div className="text-sm leading-snug" data-ship-lane="1">
          <span className="text-dim-400">항로 </span>
          <span className="font-bold text-cyan-300">{laneRow.lane}</span>
          {laneRow.name ? <span className="text-dim-400"> · {laneRow.name}</span> : null}
          {laneRow.ports.length > 0 && (() => {
            /* ★ 2.24 (검수사 신고 2026-08-23) — «평택 다음»은 **이번 항차 화물이 정본이다.** (nextPortAfterPtk — 화물 최다가 2등의 1.5배 이상일 때만 헤더를 이긴다)
               ⚠ 색은 하나만 칠한다 — 못 가리면 종전 항로표 자리를 칠하고 «항로표 기준»이라고 밝힌다. */
            const nx = nextPortAfterPtk(voyage, voyage._pm);
            const pi = laneRow.ports.findIndex(p => isPyeongtaekPort(p));
            const rot = pi >= 0 ? normPortCode(laneRow.ports[(pi + 1) % laneRow.ports.length]) : '';
            const pick = (nx && nx.port) || rot;
            return (
              <div className="mt-0.5 text-xs text-dim-300 break-words">
                {laneRow.ports.map((pt, i) => (
                  <span key={`${pt}-${i}`}>
                    {i > 0 && <span className="text-dim-500"> › </span>}
                    {isPyeongtaekPort(pt)
                      ? <span className="text-emerald-300 font-bold">평택</span>
                      : (pick && normPortCode(pt) === pick)
                        ? <span className="text-amber-300 font-bold">{pt}</span>
                        : <span>{pt}</span>}
                  </span>
                ))}
                {pick && <span className="text-amber-400/70"> ← 평택 다음</span>}
                {/* 근거를 같이 적는다 — 검수사 확정 «화물 최다 + 근거 표기». 조용히 단정하지 않는다. */}
                {nx && nx.basis === 'portmis' && <span className="text-dim-400"> · PORT-MIS 차항지</span>}
                {nx && nx.basis === 'cargo' && (
                  <span className="text-dim-400"> · 남는 화물 {nx.cnt}대{nx.hdrDisagree ? ` (자료 헤더는 ${nx.hdr})` : ''}</span>
                )}
                {nx && nx.basis === 'header' && <span className="text-dim-400"> · 자료 헤더</span>}
                {(!nx || nx.basis === 'unsure') && (
                  <span className="text-dim-400"> · 항로표 기준{nx ? ` (화물로는 ${nx.cargo} ${nx.cnt} · ${nx.second} ${nx.secondCnt} — 못 가림)` : ''}</span>
                )}
                {laneRow.src ? <span className="text-dim-500"> · {laneRow.src}</span> : null}
              </div>
            );
          })()}
          {laneRow.ports.length === 0 && (
            <span className="text-amber-400/80"> · 기항 순서 미등록</span>
          )}
        </div>
      )}

      {(() => {
        // V9.02: 카톡 물량 예보 — 해당 모드의 EDI(컨 리스트)가 아직 없을 때만 표시, 생기면 자동 대체(숨김)
        const f = voyage.info?.forecast;
        if (!f) return null;
        const isL = (f.mode || 'loading') === 'loading';
        // V9.02-01: 'EDI 도착' 판정은 실제 EDI 컨테이너(ediContainers)로만.
        const hasReal = isL ? !!(loa && Object.keys(loa.ediContainers || {}).length)
          : !!(dis && Object.keys(dis.ediContainers || {}).length);
        const fmt = (o) => Object.entries(o || {}).map(([s, n]) => `${s}×${n}`).join(' ');
        const tot = (f.teu && f.teu.total) || ((f.calc?.full || 0) + (f.calc?.empty || 0) + (f.calc?.luggage || 0));
        // 2.06-03: 물량(teu/full/empty/calc)이 하나도 없으면 예보 카드가 아니다 — 수화물·긴급 배지만 모드 라벨 없이 한 줄로.
        const hasQty = !!(tot || (f.full && Object.keys(f.full).length) || (f.empty && Object.keys(f.empty).length));
        if (!hasQty) {
          const nUrg = (f.urgentCns || []).length, nLug = (f.luggageCns || []).length;
          if (!nUrg && !nLug) return null;
          return (
            <div className="flex gap-2 flex-wrap text-xs font-bold" data-ship-forecast="marks">
              {nUrg > 0 && <span className="text-rose-300">▲ 긴급 {nUrg}대</span>}
              {nLug > 0 && <span className="text-violet-300">🧳 수화물 컨 {nLug}대</span>}
            </div>
          );
        }
        if (hasReal) return null;
        return (
          <div className="rounded-pill border border-dashed border-orange-600/50 bg-orange-950/30 px-3 py-2" data-ship-forecast="box">
            <div className="text-sm font-bold text-orange-300">
              📋 {isL ? '선적' : '양하'} 예보 {f.voy || ''} · {tot}TEU
              <span className="font-normal text-orange-400/60 ml-1 text-xs">(EDI 도착 시 자동 대체)</span>
            </div>
            {f.full && Object.keys(f.full).length > 0 && <div className="text-xs text-dim-200">FULL {fmt(f.full)}</div>}
            {f.empty && Object.keys(f.empty).length > 0 && <div className="text-xs text-dim-300">EMPTY {fmt(f.empty)}</div>}
            {f.luggage && Object.keys(f.luggage).length > 0 && <div className="text-xs text-dim-400">수화물 {fmt(f.luggage)}</div>}
            {/* V9.03: 긴급/수화물 컨번호 — EDI 도착 후엔 리스트·카고플랜에 ▲·보라 마커로 표시됨 */}
            {f.urgentCns && f.urgentCns.length > 0 && <div className="text-xs text-rose-300 font-bold">▲ 긴급 {f.urgentCns.length}대</div>}
            {f.luggageCns && f.luggageCns.length > 0 && <div className="text-xs text-violet-300 font-bold">🧳 수화물 컨 {f.luggageCns.length}대</div>}
          </div>
        );
      })()}

      {/* 양하·선적 — 큰 숫자 + 막대 한 벌(설계 ⑥ «진행률은 상세의 큰 숫자+막대 하나, 본선·남음은 그 아래 작은 글»). 누르면 그 작업으로 들어간다(V8.81). */}
      {/* 5.02-02 (검수사 2026-11-14 09:13 «양하는 끝났고 선적만 남았는데 우측에 끝난 양하 화면이 보입니다 — 작업중인 걸 보여 줬으면») : 양하가 다 끝났고 선적이 남았으면 선적 상자를 먼저(왼쪽·위) 둔다. 상자와 data-side-box 는 그대로 — 순서만 바꾼다. */}
      <div className="grid gap-2.5 min-[700px]:grid-cols-2" data-side-boxes="1" data-side-first={_loaFirst ? 'loading' : 'discharge'}>
        {/*  ★ 2.67-01 (검수사): 캔슬이면 숫자를 지우고 캔슬 한 줄만 — 누르기 **전에** 알아야 한다. */}
        {dis && (sideCancelled(voyage.info, 'discharge')
          ? <div className={`home-big is-dis ${_loaFirst ? 'order-2' : ''}`} data-side-box="discharge" data-cancelled="1"><CancelledSide label="양하"/></div>
          : <SideBox order2={_loaFirst} mgnN={_swAll ? mgnCountsOf(_swAll.pairs).cand : 0} mgnC={_swAll ? mgnCountsOf(_swAll.pairs) : null} label="양하" mode="discharge" fc={forecastLegendOf(voyage, 'discharge')} stats={disStats} rem={remD} term={_tpDis} termOver={!!(_tp && _tp.overPlan)} lastAt={_lastDoneAt(dis)} onOpen={onOpen}/>)}
        {loa && (sideCancelled(voyage.info, 'loading')
          ? <div className="home-big is-lod" data-side-box="loading" data-cancelled="1"><CancelledSide label="선적"/></div>

          : <SideBox label="선적" mode="loading" fc={forecastLegendOf(voyage, 'loading')} stats={loaStats} rem={remL} term={_tpLod} termOver={!!(_tp && _tp.overPlan)} lastAt={_lastDoneAt(loa)} onOpen={onOpen}/>)}
        {/* 1.78: 한쪽이 통째로 없으면 «없음»의 근거를 말한다 (인계함 2026-08-17, TNJP 26359E 사건). */}
        {(dis || loa) && !dis && <div className="home-big is-none"><MissingSideNote label="양하" qty={voyage.info?.planDis} fc={forecastLegendOf(voyage, 'discharge')}/></div>}
        {(dis || loa) && !loa && <div className="home-big is-none"><MissingSideNote label="선적" qty={voyage.info?.planLod} fc={forecastLegendOf(voyage, 'loading')}/></div>}
        {!dis && !loa && (
          <div className="home-big is-none text-sm text-dim-300 min-[700px]:col-span-2" data-side-box="none">
            아직 자료가 없습니다 — EDI·리스트·카톡 물량 예보가 들어오면 여기에 대수가 나옵니다. 직접 올리려면 [항차 열기].
          </div>
        )}
      </div>

      {/* 상태 — 접속 검수원 · 본선 작업중(4.05) · 대기 중 */}
      <div className="text-sm text-dim-300 flex items-center gap-1.5 flex-wrap" data-ship-status="1">
        {activeInspectors.length > 0 || chiefNames.length > 0 ? (
          <>
            <Users className="ico-s text-emerald-400"/>
            <b className="text-emerald-300" data-ship-working="1">● {[...activeInspectors.map(a => a.name), ...chiefNames.map((n) => `${n}(수석)`)].join(', ')} 작업중</b>{/* 5.44-02: 호기 없는 수석 «이름(수석)» */}
            {_termWorking && <span className="text-dim-200" data-crew-head="1"> · 검수원 {Math.max(_crewN || 1, activeInspectors.length + standbyNames.length + chiefNames.length)}명</span>}
            {!activeInspectors.length && standbyNames.length > 0 && <span title="로그인해 있고 이 배 작업자로 지정됐지만 지금 입력이 없습니다 — 눈으로 보는 중"> · <b className="text-dim-200" data-ship-standby="1">◌ {standbyNames.join(', ')} 대기 중 (입력 없음)</b></span>}
          </>
        ) : standbyNames.length > 0 ? (
          <span title="로그인해 있고 이 배 작업자로 지정됐지만 지금 입력이 없습니다 — 눈으로 보는 중">
            {_termWorking && <><b className="text-cyan-200">본선 작업중</b> <span data-crew-head="1">검수원 {Math.max(_crewN || 1, standbyNames.length)}명</span> · </>}
            <b className="text-dim-200" data-ship-standby="1">◌ {standbyNames.join(', ')} 대기 중 (입력 없음)</b>
          </span>
        ) : _termWorking ? (
          <span title="터미널(동방·PCTC)이 이 배를 작업 중으로 알리고 있습니다. 검수원 수는 지금 일하는 호기 수입니다(갱당 1명 · 연태 3명 · 일조 RORO 2명 + LOLO 1명) — 앱 접속과 무관.">
            <b className="text-cyan-200">본선 작업중</b> <span data-crew-head="1">검수원 {Math.max(_crewN || 1, 0)}명</span>
          </span>
        ) : <span>대기 중</span>}
        {/* 1.83 선박 실 정책 — 이 배 방침 한 줄(설계 ⑤ «상세에 그 배 정책 한 줄»). 누르면 홈 실 정책 판과 같은 수정 창. */}
        {policy && onEditPolicy && (
          <button type="button" onClick={() => onEditPolicy(policy)} data-act="policy"
            className="ml-auto inline-flex items-center gap-1 px-2.5 py-0.5 rounded-pill border-2 border-line bg-ink-850 text-xs font-bold text-dim-200 hover:bg-ink-800 whitespace-nowrap">
            🔒 실 정책 · {policyComboLabel(policy) || '일반'} ›
          </button>
        )}
      </div>

      {/* 4.25 베이별 진행 — 위 큰 숫자와 같은 유닛(computeStats.units)을 계획 베이로 나눈 칸. 칸 합 = 위 대수. */}
      {bayMode && (() => {
        const st = bayMode === 'discharge' ? disStats : loaStats;
        //  ★ 5.43-01 — 맞바꿈 의심(utils.mfnSwapSuspectsOf 한 벌) — 터미널이 내린 MFN 은 터미널 계획 자리의 베이 카드 «끝냄»에, MGN 후보는 그 카드 전체·남은 수에서 뺀다(검수사 2026-12-07 02:08 «1 34/35 -1 +1 35/35»).
        let _sw = null;
        if (bayMode === 'discharge') _sw = _swAll;   // 02d: 위에서 한 번 판정한 것을 쓴다
        const cells = bayProgressOf(bayMode === 'discharge' ? dis : loa, st.units, _sw ? _sw.mfnPos : null);
        const lod = bayMode === 'loading';
        return (
          <div className="space-y-1.5" data-ship-bays={bayMode}>
            <div className="flex items-center gap-2 flex-wrap text-sm">
              <b className="text-dim-100">베이별 진행 ({lod ? '선적' : '양하'})</b>
              <span className="text-dim-400">· 평택분 {st.total}대 · {cells.filter((c) => c.bay >= 0).length}개 베이</span>
              {bayModes.length > 1 && (
                <span className="ml-auto inline-flex gap-1">
                  {bayModes.map((m) => (
                    <button key={m} type="button" onClick={() => setBayPick(m)} aria-pressed={bayMode === m} data-bay-mode={m}
                      className={`px-2.5 rounded-pill border-2 text-xs font-bold ${bayMode === m ? (m === 'loading' ? 'lbl-lod' : 'lbl-dis') : 'border-line bg-ink-850 text-dim-300'}`} style={{ minHeight: 'var(--tap-chip-pc)' }}>
                      {m === 'loading' ? '선적' : '양하'}
                    </button>
                  ))}
                </span>
              )}
            </div>
            {(() => {
              //  ★ 5.02 (검수사 2026-11-14 «지금은 세밀히 봐야 어딘지 알 수 있습니다» · 07:01 «베이는 기본적으로 1 (2) 3 … 2번베이는 완료라고 … 혼동») —
              //    베이를 «1 (2) 3» 묶음(카고플랜 표기 · bayGroupsOf)으로 세고, 남은 묶음만 큰 카드로 번호 순서대로 펴고, 끝난 묶음은 ✓ 칩으로 접는다.
              //    묶음 안 베이는 작은 글로 그대로 보인다(data-bay-cell — 칸 합 = 위 대수, 칸을 줄이지 않는다). 지금 일하는 호기는 홀드/데크와 함께(workBaysOf = 수석 작업 보드와 같은 답).
              const wk = workBaysOf(voyage, bayMode);
              const _swComp = (bayMode === 'discharge' ? dis : loa)?.completed || {};
              const groups = bayGroupsOf(cells).map((g) => { if (!_sw) return g; const w = bayCardSwapOf(g, _sw, _swComp, st.units); return (w.mfn.length || w.mgn.length) ? { ...g, n: w.n, done: w.done, sw: w } : g; }), noPos = cells.filter((c) => c.bay < 0);
              const _mgnAll = new Set(groups.flatMap((g) => (g.sw ? g.sw.mgn : [])));
              const tsMap = twinSingleOf(bayMode === 'discharge' ? dis : loa, _mgnAll.size ? [...(st.units || [])].filter((cn) => !_mgnAll.has(cn)) : st.units, groups);
              const open = groups.filter((g) => g.done < g.n || (g.sw && g.sw.mgn.length)), fin = groups.filter((g) => !(g.done < g.n || (g.sw && g.sw.mgn.length)));
              const nm = (c) => (c.bay >= 0 ? `B${_two(c.bay)}` : '자리 없음');
              const TR = ({ t }) => (t ? <span className={`shrink-0 rounded px-1 text-xs leading-[17px] font-black border border-current ${t === '데크' ? 'text-sky-300' : 'text-purple-300'}`}>{t}</span> : null);
              const nosOf = (l) => `${l.map((x) => x.no).join('·')}호기`;
              const lOf = (g) => g.members.flatMap((m) => (wk.now.get(m.bay) || []).map((x) => ({ ...x, bay: m.bay })));
              const Mem = ({ c }) => (
                <span className={`mono ${c.done >= c.n ? 'text-emerald-300' : 'text-dim-100'}`} data-bay-cell={c.bay} data-done={c.done} data-total={c.n}>
                  {c.bay % 2 === 1 ? _two(c.bay) : `(${_two(c.bay)})`} {c.done >= c.n ? '✓' : `${c.done}/${c.n}`}
                </span>
              );
              return (
                <>
                  {wk.now.size > 0 ? (
                    <div className="flex flex-wrap gap-2 text-sm" data-bay-working="1">
                      {[...wk.now.entries()].sort((x, y) => x[0] - y[0]).map(([bay, l]) => (
                        <span key={bay} className="inline-flex items-center gap-1.5 rounded-pill border border-current text-emerald-300 px-3 py-0.5 font-bold" data-bay-working-at={bay}>
                          <span className="mo-dot"/>{nosOf(l)} · B{_two(bay)}<TR t={l[0].tier}/><span className="text-dim-300 font-medium">{Math.min(...l.map((x) => x.ago))}분 전</span>
                        </span>
                      ))}
                    </div>
                  ) : wk.last ? (
                    <div className="text-sm text-dim-300" data-bay-working="0">지금 쉬는 중 · 마지막 작업 <b className="text-dim-100">B{_two(wk.last.bay)}</b> <TR t={wk.last.tier}/> · {wk.last.ago}분 전</div>
                  ) : null}
                  {(open.length > 0 || noPos.some((c) => c.done < c.n)) && (
                    <div className="grid gap-2 grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))]" data-bay-open="1">
                      {open.map((g, i) => {
                        const p = g.n > 0 ? Math.round((g.done / g.n) * 100) : 0, rem = g.n - g.done, l = lOf(g);
                        return (
                          <div key={g.key} className={`mo-up mo-open-bay rounded-xl border-2 border-current px-2.5 py-2 bg-ink-850 ${l.length ? 'text-emerald-300' : 'text-amber-300'}`} style={{ animationDelay: `${Math.min(i, 8) * 80}ms` }} data-bay-group={g.label} data-done={g.done} data-total={g.n}>
                            <div className="flex items-baseline justify-between gap-1 mono">
                              <b className="text-base text-dim-100 whitespace-nowrap">{g.label}</b>
                              <span className="text-xs text-dim-300">{g.done}/{g.n}</span>
                            </div>
                            <div className="mono leading-none mt-1 text-amber-300"><b className="text-2xl">{rem}</b><span className="text-xs text-dim-300 ml-1">대 남음</span></div>
                            {(() => { const ps = twinSingleParts(tsMap.get(g.key)); return ps.length ? <div className="mt-1 flex flex-wrap gap-x-1.5 text-xs font-bold text-dim-100" data-bay-twin={ps.join(' · ')} title="트윈 = 앞뒤 홀수 베이 같은 줄·단에 둘 다 남은 쌍(쌍 수) · 싱글 앞 = 번호 작은 쪽(선수) · 뒤 = 큰 쪽(선미)">{ps.map((x) => <span key={x} className="whitespace-nowrap">{x}</span>)}</div> : null; })()}
                            <div className="xp-bar xp-sm mt-1.5"><div className={`xp-fill mo-grow ${lod ? 'xp-lod' : 'xp-dis'}`} style={{ width: `${p}%` }}/></div>
                            {g.sw && (g.sw.mfn.length > 0 || g.sw.mgn.length > 0) && (
                              <div className="mt-1 flex flex-wrap gap-1 text-2xs font-bold leading-tight" data-bay-swap={g.sw.pairs.length ? 'pair' : 'mfn'} data-bay-mfn={g.sw.mfn.join(',')} data-bay-mgn={g.sw.mgn.join(',')}
                                title={g.sw.pairs.map((p) => mgnSwapText(p) + ` (계획 자리 ${p.mgnPos || '—'} · ${swapPlacesText(p)})`).join(' / ') || 'MFN — 화물은 있으나 양하 리스트(적하목록)에 없음 · 끝낸 수에 들어 있음'}>
                                {g.sw.mfn.length > 0 && <span className="rounded px-1 border border-amber-400/70 text-amber-200">MFN +{g.sw.mfn.length}</span>}
                                {g.sw.mgn.length > 0 && <span className="rounded px-1 border border-sky-400/70 text-sky-200">{g.sw.pairs.every((p) => p.confirmed) ? 'MGN' : 'MGN 후보'} −{g.sw.mgn.length}</span>}{/* 5.44-01 02f-3: 확정 뒤엔 «후보» 안 씀(판정 한 벌 p.confirmed) */}
                                {g.sw.pairs.some((p) => p.mfn) && <span className="text-rose-300">{swapWord(g.sw.pairs.find((p) => p.mfn))}</span>}
                              </div>
                            )}
                            {g.members.length > 1 && <div className="flex flex-wrap gap-x-2 text-xs mt-1">{g.members.map((m) => <Mem key={m.bay} c={m}/>)}</div>}
                            <div className="flex items-center gap-1.5 mt-1 min-h-[20px] text-xs font-bold whitespace-nowrap overflow-hidden" data-bay-crane={l.length ? l[0].no : ''}>
                              {l.length > 0 && <><span className="mo-dot text-emerald-300"/><span className="text-emerald-300">{nosOf(l)}</span><TR t={l[0].tier}/><span className="text-dim-300 font-medium">{Math.min(...l.map((x) => x.ago))}분</span></>}
                            </div>
                            {g.members.length === 1 && <span className="sr-only"><Mem c={g.members[0]}/></span>}
                          </div>
                        );
                      })}
                      {noPos.filter((c) => c.done < c.n).map((c) => (
                        <div key="nopos" className="rounded-xl border-2 border-current text-amber-300 px-2.5 py-2 bg-ink-850" data-bay-cell={c.bay} data-done={c.done} data-total={c.n}>
                          <b className="text-base text-dim-100">자리 없음</b> <span className="text-xs text-dim-300 mono">{c.done}/{c.n}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {(fin.length > 0 || noPos.some((c) => c.done >= c.n)) && (
                    <div className="flex flex-wrap gap-1.5 items-center" data-bay-done-chips="1">
                      <span className="text-xs text-dim-400">끝난 베이 {fin.length}곳</span>
                      {fin.map((g, i) => {
                        const l = lOf(g);
                        return (
                          <span key={g.key} className={`mo-up inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-xs font-bold mono ${l.length ? 'border-current text-emerald-300 bg-emerald-900/30' : 'border-line text-emerald-300 bg-ink-850'}`} style={{ animationDelay: `${(open.length * 80) + Math.min(i, 24) * 30}ms` }} data-bay-group={g.label} data-done={g.done} data-total={g.n}>
                            ✓ {g.label}{l.length > 0 && <><span className="mo-dot"/>{nosOf(l)}<TR t={l[0].tier}/></>}
                            <span className="sr-only">{g.members.map((m) => <Mem key={m.bay} c={m}/>)}</span>
                          </span>
                        );
                      })}
                      {noPos.filter((c) => c.done >= c.n).map((c) => <span key="nopos" className="text-xs mono text-emerald-300" data-bay-cell={c.bay} data-done={c.done} data-total={c.n}>✓ 자리 없음</span>)}
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        );
      })()}

      {/* 4.25 자료 대수 — 이 항차에 들어온 자료 그대로(EDI 전체 행 · 세관 목록 행 · 선사 리스트 행). 대조는 항차 화면 주의 박스가 한다. */}
      {(dis || loa) && (
        <div className="text-sm text-dim-300" data-ship-data-counts="1">
          자료 — {['discharge', 'loading'].filter((m) => voyage[m]).map((m) => {
            const sec = voyage[m] || {};
            const recs = Object.values(sec.records || {});
            const nE = Object.keys(sec.ediContainers || {}).length;
            const nC = recs.filter((r) => r && r._customs).length;
            const nL = recs.filter((r) => isListOriginRecord(r)).length;
            return (
              <span key={m} data-ship-data-mode={m}>
                {m === 'loading' && voyage.discharge ? ' / ' : ''}{m === 'loading' ? '선적' : '양하'} EDI <b className="text-dim-100">{nE}</b>
                {nC > 0 && <> · 세관 목록 <b className="text-dim-100">{nC}</b></>}
                {' · '}리스트 <b className="text-dim-100">{nL}</b>
                {sec._otherPortHidden > 0 && <span data-ship-otherport={sec._otherPortHidden} title="배 전체 리스트에 섞인 다른 항구 컨 — 평택분이 아니라 세지 않습니다(자료는 그대로)"> · 타항 {sec._otherPortHidden} 제외</span>}
              </span>
            );
          })}
        </div>
      )}

      {/* 동작 — 지금 처리 · 양하/선적 완료(되돌리기) · 검수 완료 표시 … 떨어진 자리에 🗑 삭제(D9 «수석은 한번 실수로 … 많은 자료를 잃을수가»). 조회만이면 통째로 없다(3.55-01). */}
      {onDelete && (
        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3" data-ship-acts="1">
          {/* V9.37-01(사용자 지시 2026-08-01): ⚡ 지금 처리 — **홈에** 둔다. "홈화면에 있어야 하죠 거기에 정보가 거의 있는데" —
              자료를 폴더에 넣은 직후 수집기 5분 사이클을 기다리지 않고 이 항차만 즉시 합본·등록시킨다. */}
          {(() => {
            const _vsl = voyage?.info?.vsl || '';
            const _voys = processVoysOf(voyage, modeDone);
            if (!_vsl || !_voys.length) return null;
            const busy = zap === 'run';
            return (
              <button data-act="zap"
                onClick={(e) => { e.stopPropagation(); runProcessNow(voyage, _voys, inspector, { zap, setZap, setZapMsg }); }}
                className={`${ACT_BTN} ${busy
                  ? 'bg-ink-800 border-line text-dim-400'
                  : zap === 'ok' ? 'bg-emerald-900/40 border-emerald-700/50 text-emerald-300'
                  : zap === 'fail' || zap === 'timeout' ? 'bg-red-900/40 border-red-700/50 text-red-300'
                  : 'bg-amber-900/30 hover:bg-amber-800/50 text-amber-300 border-amber-800/40'}`}
                title={zapMsg || '수집기에 이 항차를 지금 처리하라고 요청 (메일박스 폴더에 자료를 넣은 직후 사용)'}
              >{busy ? '⚡ 처리 중…' : zap === 'timeout' ? '⚡ 응답 없음' : zapMsg ? `⚡ ${zapMsg.slice(0, 8)}` : '⚡ 지금 처리'}</button>
            );
          })()}
          {/* V7.90: 완료 분리 — 양하/선적 각각 완료 표시 (작업시간 구분 + 콘앱 분리작업 자동 판정 근거) */}
          {onComplete && inspectorDone && (
            <span className={`${ACT_BTN} bg-amber-900/40 text-amber-300 border-amber-700/40`} title="모든 작업 완료 — 수석검수사 최종 확인 대기 중" data-act="all-done">
              <CheckCircle className="ico-s"/>검수 완료 · 수석 대기
            </span>
          )}
          {onComplete && modeDone?.hasD && (
            modeDone.d ? (
              <button data-act="undo-discharge"
                onClick={(e) => { e.stopPropagation(); if (onUndoComplete) onUndoComplete('discharge'); }}
                className={`${ACT_BTN} bg-blue-900/40 text-blue-300 border-blue-700/40`}
                title="양하 완료됨 — 누르면 취소 (수석 확인 전까지)"
              >⬇ 양하 완료 ✓</button>
            ) : (
              <button data-act="done-discharge"
                onClick={(e) => { e.stopPropagation(); onComplete('discharge'); }}
                className={`${ACT_BTN} bg-blue-900/30 hover:bg-blue-800/50 text-blue-300 border-blue-800/50`}
                title="양하 작업 완료 표시 — 삭제 안 됨"
              >⬇ 양하 완료</button>
            )
          )}
          {onComplete && modeDone?.hasL && (
            modeDone.l ? (
              <button data-act="undo-loading"
                onClick={(e) => { e.stopPropagation(); if (onUndoComplete) onUndoComplete('loading'); }}
                className={`${ACT_BTN} bg-amber-900/40 text-amber-300 border-amber-700/40`}
                title="선적 완료됨 — 누르면 취소 (수석 확인 전까지)"
              >⬆ 선적 완료 ✓</button>
            ) : (
              <button data-act="done-loading"
                onClick={(e) => { e.stopPropagation(); onComplete('loading'); }}
                className={`${ACT_BTN} bg-amber-900/30 hover:bg-amber-800/50 text-amber-300 border-amber-800/50`}
                title="선적 작업 완료 표시 — 삭제 안 됨"
              >⬆ 선적 완료
              </button>
            )
          )}
          {/* V9.15 → 4.25(D9): 삭제는 평범한 단추와 떨어진 자리(줄 오른쪽 끝 · 폰은 다음 줄 오른쪽)에 빨간 테두리. 확인창은 종전 그대로(양하만·선적만·전체 → 한 번 더).
              폰(700px 미만)은 빈칸이 한 줄을 다 차지해(basis-full) 🗑 이 늘 다음 줄 오른쪽에 선다 — 4.25 2차(모의 확인 ①) */}
          <span className="flex-1 basis-full min-[700px]:basis-8" aria-hidden="true" data-act-gap="1" />
          <button data-act="delete" data-danger="1"
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="ml-auto min-h-[var(--tap)] px-3 rounded-pill border-2 border-red-700/70 bg-red-950/30 hover:bg-red-900/40 text-red-200 text-sm font-bold flex items-center gap-1 whitespace-nowrap"
            title="항차 삭제 (기록 없이 제거 — 양하만·선적만·전체를 고르고 한 번 더 묻습니다)"
          >
            <Trash2 className="ico-s"/>삭제
          </button>
        </div>
      )}
    </div>
  );
}

// ── TallyOne 1.78: 한쪽 섹션이 없을 때 «없음»의 근거 (인계함 2026-08-17) ──
//   검수사 확정 — *"선적만 있을수도 있습니다. 세관 자료에도 안보입니다. 양하가 안넘어 왔거나 없다는 이야기."*
//   지금까지는 «자료 미도착(재촉)»과 «해당 없음(정상)»이 화면에서 똑같이 '없음'이라
//   검수사가 기다려야 하는지·재촉해야 하는지·원래 없는지 구분할 수 없었다.
//   근거는 수집기 1.5-06 이 배정목록에서 실어 오는 info.planDis/planLod (PCTC 수량 열).
//   ⚠ 이 수치는 근거 표시 전용 — 카운트 기준으로 쓰지 않는다(예정 수량이 섞인다, v2.17.26 교훈).
//   ⚠ PNCT 배정표에는 수량 열이 없다(실측) — 판정 불가를 넘겨짚지 않고 «수량 미상»으로 말한다.
function MissingSideNote({ label, qty, fc = null }) {
  //  ★ 5.12: 자료는 없어도 카톡 예보가 있으면 «예상 N대» 를 먼저 말한다(검수사 «예상댓수를 선적항차에 보여줘야 합니다»).
  if (fc) {
    return (
      <div className="text-xs font-bold text-orange-200" data-side-forecast={fc.n} title={`${label} 자료(EDI·리스트)는 아직 없고 카톡 예보만 있습니다 — 예보 대수입니다.`}>
        {label} 예상 <b className="text-lg">{fc.n}</b>대 <span className="text-dim-400 font-normal">· 카톡 예보 · 자료 대기</span>
      </div>
    );
  }
  const has = qty != null;
  const n = Number(qty) || 0;
  if (has && n > 0) {
    return (
      <div className="text-xxs text-amber-300"
        title={`배정목록에 ${label} ${n} 이 잡혀 있는데 자료(EDI·리스트)가 아직 없습니다 — 자료를 재촉할 대상입니다.`}>
        ⏳ {label} 자료 미도착 — 배정 {label} {n}
      </div>
    );
  }
  if (has) {
    return (
      <div className="text-xxs text-dim-400"
        title={`배정목록에도 ${label} 0 — 이 항차는 ${label} 작업이 원래 없는 배입니다. 기다릴 자료가 아닙니다.`}>
        {label} 없음 — 배정에도 0 (정상)
      </div>
    );
  }
  return (
    <div className="text-xxs text-dim-500"
      title={`배정표에 수량 정보가 없는 부두(PNCT 등)라 자료 대기인지 ${label} 없음인지 판정할 수 없습니다.`}>
      {label} 자료 없음 · 배정 수량 미상
    </div>
  );
}

//  ★ 2.67-01: 전량 캔슬된 쪽 — 항차 카드에서 숫자를 아예 안 보여준다(누르기 전에 알아야 한다).
function CancelledSide({ label }) {
  return (
    <div className="flex items-center gap-2 text-sm2 sm:text-xxs min-h-[36px] sm:min-h-0 opacity-90">
      <span className="bg-st-bad/20 text-st-badHi border border-st-bad/40 px-2 sm:px-1.5 py-1 sm:py-0.5 rounded font-black leading-none">{label}</span>
      <span className="font-black text-st-badHi">⛔ 전량 캔슬</span>
      <span className="text-dim-500">— 배정목록 {label} 0대</span>
    </div>
  );
}

// ── ★ 4.25 상세의 양하·선적 칸 — 종전 SectionBar(카드 막대 + «자세히» 내역)를 한 칸에 편다. ──
//   머리 줄 = 대수 내역(평택·매칭·LUG·예상 EDI·부분 EDI·리스트만·컨펌전·실/가상E/E확정·쉬프팅·가상/리스트·누락 — 종전 식 그대로)
//   큰 숫자 + 막대 = 완료/전체(평택분 · computeStats 한 벌 — 목록 줄·수석 상황판 보드와 같은 값)
//   아래 작은 글 = 남음 · 본선 n/전체(터미널 호기 합계 · 참고) · 배정(터미널 배정목록 · 대조용 참고치) · 마지막 완료. 누르면 그 작업으로 들어간다.
//  ★ 5.23-05: 시프팅 상태 말 — 확정이면 말 없이 대수만, 예정(미확정·예측 포함)이면 «예정», 어긋나면 «불일치»(검수사 2026-11-25 08:00 «확정이 결정되면 다른것처럼 기본 화면에 시프팅 갯수만» · «예정일때만 예정 표기»).
function SideBox({ mgnN = 0, mgnC = null, label, mode, stats, rem = null, term = null, termOver = false, lastAt = 0, onOpen, order2 = false, fc = null }) {
  const lod = mode === 'loading';
  const pct = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;
  return (
    <button type="button" onClick={() => onOpen(mode)} title={`눌러서 ${label} 열기`}
      className={`home-big ${lod ? 'is-lod' : 'is-dis'} text-left w-full ${order2 ? 'order-2' : ''}`} data-side-box={mode} data-done={stats.done} data-total={stats.total}>
      <div className="flex items-center gap-x-2 gap-y-1 flex-wrap text-xs">
        <span className={`${lod ? 'lbl-lod' : 'lbl-dis'} px-2 py-0.5 font-black text-sm leading-none`} data-side-label={lod && stats.prePlanPending ? 'pre' : ''}>{label}{lod && stats.prePlanPending ? ' 예정' : ''}</span>
        {/* V8.90: 예상 EDI 구분(사용자 확정 2026-07-13, SWDN 2608S 사건) — 매칭 0이면 예상(프리스토우)본. */}
        {stats.planOnly ? (
          /* V9.37-02: 프리스토우 플랜 자리(TMPZ) — 컨번호 없는 __SLOT_ 이라 매칭·누락이 성립하지 않는다. 사용자 확답 2026-07-11 ④. */
          <>
            <span className="text-dim-300">평택 <span className="text-emerald-300 font-bold">{stats.planSlots}</span><span className="text-dim-400">자리</span></span>
            <span className="text-dim-500">·</span>
            <span className="text-dim-300">리스트 <span className={`${stats.recCount > 0 ? 'text-emerald-300' : 'text-amber-300'} font-bold`}>{stats.recCount}</span></span>
            <span className="px-1 py-0.5 rounded bg-indigo-900/60 text-indigo-200 border border-indigo-700/40 font-black" title="컨펌전 플랜 — 선사가 선적 EDI 대신 프리스토우 플랜(격자)만 보내는 선박. 자리마다 규격은 정해져 있고 컨번호만 배정하면 되는 상태입니다(컨번호는 NOLIST 담당). 일항사가 컨펌하면 규격 자리는 그대로지만 개별 컨의 위치는 바뀔 수 있습니다 — 확정 위치가 아닙니다. 자리와 리스트는 서로 다른 것을 세므로 매칭·누락을 표시하지 않습니다.">컨펌전</span>
          </>
        ) : stats.forecastEdi ? (
          <>
            <span className="text-dim-300">평택 <span className="text-emerald-300 font-bold">{stats.recCount}</span></span>
            <span className="text-dim-500">·</span>
            <span className="text-dim-400">예상EDI {stats.ptk}</span>
            <span className="px-1 py-0.5 rounded bg-orange-900/60 text-orange-200 border border-orange-700/40 font-black" title="EDI 컨번호가 리스트(실데이터)와 하나도 일치하지 않음 — 예상(프리스토우) EDI로 판단. 평택 개수는 리스트 기준. 확정 EDI가 오면 자동으로 매칭·누락 표기로 전환됩니다.">예상 EDI · 확정 대기</span>
          </>
        ) : stats.listOnly ? (
          /* V8.91: 리스트만(EDI 없음) — 평택 = 리스트 개수(실데이터 기준), MAMP 628S 사건 */
          <>
            <span className="text-dim-300">평택 <span className="text-emerald-300 font-bold">{stats.recCount}</span></span>
            <span className="px-1 py-0.5 rounded bg-sky-900/60 text-sky-200 border border-sky-700/40 font-black" title="EDI가 아직 없음 — 수집된 리스트(실데이터) 기준 개수. EDI가 오면 매칭·누락 표기로 전환됩니다.">리스트만 · EDI 대기</span>
          </>
        ) : stats.partialEdi ? (
          /* V8.91: 부분 EDI(리스트 > EDI) — 평택 = 리스트 개수, EDI·매칭은 참고, TNJP 26349W 사건 */
          <>
            <span className="text-dim-300">평택 <span className="text-emerald-300 font-bold">{stats.recCount}</span></span>
            <span className="text-dim-500">·</span>
            <span className="text-dim-400">매칭 {stats.matched}</span>
            <span className="px-1 py-0.5 rounded bg-orange-900/60 text-orange-200 border border-orange-700/40 font-black" title="EDI가 리스트 일부(한 선사분 등)만 담은 부분본 — 평택 개수는 리스트(실데이터) 기준. 전체 EDI가 오면 매칭·누락 표기로 전환됩니다.">부분 EDI {stats.ptk}</span>
          </>
        ) : stats.luggage > 0 ? (
          /* TallyOne 1.52: LUGGAGE(여객 수하물) 만큼 차이가 나는 것은 **부분본이 아니다.** 검수사 확정 2026-08-12 — *"170 169 LUG1이 맞습니다."*
             ⚠ LUGGAGE 는 **양하 개수에 포함되지 않는다** — 컨RORO·벌크와 반대다. */
          <>
            <span className="text-dim-300">평택 <span className="text-emerald-300 font-bold">{stats.recCount}</span></span>
            <span className="text-dim-500">·</span>
            <span className="text-dim-300">매칭 <span className="text-emerald-300 font-bold">{stats.matched}</span></span>
            <span className="px-1 py-0.5 rounded bg-teal-900/60 text-teal-200 border border-teal-700/40 font-black"
              title="여객 수하물 컨테이너 — EDI로 오지 않는 것이 정상입니다. 자료가 덜 온 것이 아니며, 양하 개수에는 포함되지 않습니다.">LUG {stats.luggage}</span>
          </>
        ) : (
          <>
            <span className="text-dim-300">평택 <span className={`${stats.matched > 0 ? 'text-emerald-300' : 'text-amber-300'} font-bold`}>{stats.ptk}</span></span>
            <span className="text-dim-500">·</span>
            <span className="text-dim-300">매칭 {stats.matched > 0 ? <span className="text-emerald-300 font-bold">{stats.matched}</span> : stats.matched}</span>
            {/* 1.51: LUGGAGE(여객 수하물) — EDI로 오지 않는 것이 정상이므로 부족이 아니다. 따로 센다. */}
            {stats.luggage > 0 && (
              <span className="px-1 py-0.5 rounded bg-teal-900/60 text-teal-200 border border-teal-700/40 font-black"
                title="여객 수하물 컨테이너 — EDI로 오지 않는 것이 정상입니다. 리스트에는 있고 EDI에는 없지만 자료가 덜 온 것이 아닙니다. 선적 요약에서도 FULL·EMPTY와 섞지 않고 LUG 로 따로 셉니다.">LUGGAGE {stats.luggage}</span>
            )}
          </>
        )}
        {/* V9.03: 선적 가상엠티(DUME)·엠티확정 분리 — MCSN 629S 사건(앱 212 vs PCTC 287). */}
        {(stats.dummyE > 0 || stats.emptyConfirmed > 0) && (
          <>
            <span className="text-dim-500">·</span>
            <span className="text-purple-300" title="실 = EDI 실번호. E확정 = 선사가 엑셀로 준 엠티 실번호(수집기 기록). 총 = 실 + E확정 — 터미널 선적 집계와 대조용. 가상E는 EDI의 엠티 예약자리(예상치)라 확정이 오면 표시하지 않는다 — 예상과 확정 수가 달라도 부족이 아니다.">
              실 {stats.ptk - stats.dummyE}
              {/* V9.08(2026-07-26, 사용자 확정): 가상E는 '예상치'다. 확정이 있으면 예상 자리수는 표시하지 않는다. */}
              {stats.dummyE > 0 && !(stats.emptyConfirmed > 0) ? `+가상E${stats.dummyE}` : ''}
              {/* V9.04-03: E확정은 EDI에 없는 엠티 실번호만 총계에 가산(emptyConfirmedAdd) — 실번호 EDI면 '반영됨' 표기 */}
              {stats.emptyConfirmed > 0 ? (stats.emptyConfirmedAdd > 0
                ? ` + E확정 ${stats.emptyConfirmed} = 총 ${stats.ptk - stats.dummyE + stats.emptyConfirmedAdd}`
                : ` + E확정 ${stats.emptyConfirmed} ✓EDI반영`) : ''}
            </span>
          </>
        )}
        {stats.shiftCount > 0 && (
          <>
            <span className="text-dim-500">·</span>
            <span className="text-sky-300 font-bold" data-shift-state={stats.shiftState || ''} title="쉬프팅(재적부) — 실제로 옮기는 통과화물(동형 공컨 서류교환 제외). 양하 줄은 내림만, 선적 줄은 실음만 센다(내림 1 + 실음 1 = 2 TIME). 4.16~ 막대와 대수는 평택분만이고 시프팅은 이 줄에서 따로 센다(검수사 «양하리스트와 분리 시프팅 리스트 별도 관리»). 양하/선적 PLAN의 파란 ◆.">쉬프팅 {stats.shiftCount}{shiftWordOf(stats.shiftState) ? ` ${shiftWordOf(stats.shiftState)}` : ''}{(stats.shiftMoves || 0) > 0 ? ` (${stats.shiftMoveLabel || '모브'} ${stats.shiftMoves}/${stats.shiftCount})` : ''}</span>
          </>
        )}
        {stats.virtualFromList && (
          <span className="px-1 py-0.5 rounded bg-purple-900/60 text-purple-200 border border-purple-700/40 font-black" title="선적 EDI 미도착 — 선적 리스트로 채운 가상 카운트(베이 없음). 실 EDI 도착 시 자동 대체.">가상/리스트</span>
        )}
        {!stats.forecastEdi && !stats.listOnly && !stats.partialEdi && stats.missing > 0 && (
          <>
            <span className="text-dim-500">·</span>
            <span className="text-red-300 font-bold">누락 {stats.missing}</span>
          </>
        )}
      </div>
      {/*  ★ 5.12 (검수사 2026-11-18 «예상댓수를 선적항차에 보여줘야 합니다. 예상 몇대»): 자료(EDI·리스트)가 아직 없어 0/0 인데 카톡 예보가 있으면 큰 숫자 자리에 «예상 N대». 수는 예보 카드와 같은 utils.forecastLegendOf. */}
      {stats.total === 0 && fc ? (
        <div className="flex items-baseline gap-2 mt-1.5" data-side-forecast={fc.n}>
          <span className="text-base font-black text-orange-300">예상</span>
          <span className="text-3xl font-black text-orange-200 leading-none mono">{fc.n}</span>
          <span className="text-base font-bold text-orange-300">대</span>
          <span className="text-xs text-dim-400">카톡 예보 · 풀 {fc.fe['20'].F + fc.fe['40'].F + fc.fe['45'].F} · 엠티 {fc.fe['20'].E + fc.fe['40'].E + fc.fe['45'].E}</span>
        </div>
      ) : (
      <div className="flex items-baseline gap-2 mono mt-1.5">
        <CountUp value={stats.done} className="text-3xl font-black text-dim-100 leading-none"/>
        <span className="text-base font-bold text-dim-400">/ {stats.total}</span>
        <span className={`text-base font-black ${lod ? 'text-amber-300' : 'text-blue-300'}`}>{pct}%</span>
        {!lod && stats.mfn > 0 && <span className="text-xs font-bold text-amber-300" data-mfn-note={stats.mfn}>{mfnNote(stats.mfn, stats.total, stats.mfnExtra, mgnC || mgnN)}</span>}{/* 4.58: 278 (리스트 234 + MFN 44) */}
      </div>
      )}
      <div className="xp-bar mt-1.5"><div className={`xp-fill mo-grow ${pct >= 100 ? 'xp-done' : lod ? 'xp-lod' : 'xp-dis'}`} style={{ width: `${pct}%` }}/></div>
      <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-dim-300 mt-1.5">
        {rem != null && <span className={`font-bold text-sm ${rem > 0 ? 'text-amber-300' : 'text-emerald-300'}`} data-side-rem={rem}>남음 <b className="text-base"><CountUp value={rem}/></b>{rem > 0 && !lod && mgnN > 0 ? <span className="text-sky-300" data-side-rem-mgn={mgnN}> · {mgnLeftNote(mgnN)}</span> : null}</span>}{/* 5.44-01: 남은 컨 가운데 MGN 후보(mfnSwapSuspectsOf 한 벌) — 베이 카드 «0대 남음»과 총계 «남음 1»의 차이를 밝힌다 */}
        {/*  ★ 4.05-01 (검수사 «진행상황을 안보임 · 터미널별 본선작업현황에 있는 갯수라도 표기»): 터미널(동방 QC 합계·PCTC 본선작업현황)이 말하는 완료/전체.
            참고 숫자 — 앱 완료·남음·작업중 판정에 섞지 않는다(컨 단위 터미널 완료는 안 받는다 — 검수사 2026-10-03). 4.25: 같은 숫자를 한 자리에만(설계 ⑥). */}
        {term && (() => {
          const _tot = term.done + term.rest, _tpct = _tot > 0 ? Math.min(100, Math.round((term.done / _tot) * 100)) : 0;
          return (
            <span className="text-cyan-300" data-term={`${term.done}/${_tot}`}
              title={`터미널 본선 작업 현황(호기 합계)이 말하는 ${label} 완료 ${term.done} · 잔여 ${term.rest} (${_tpct}%) — 검수원이 앱에서 누른 완료와는 별개이며 다를 수 있습니다.${termOver ? ' 계획보다 커서 타 항 하역분이 섞였을 수 있습니다.' : ''}`}>
              본선 <b>{term.done}</b>/{_tot}{termOver ? ' ⚠' : ''}
            </span>
          );
        })()}
        {/*  ★ 5.23-06: 터미널 완료 중 앱에 못 쓴(보류한) 컨 — 수집기가 이 배 컨인지 확인 못 한 것. 기다리지 않고 그 자리에서 보인다. */}
        {stats.liveHold && (
          <span className="text-amber-300 font-bold basis-full" data-live-hold={stats.liveHold.n}
            title={`${stats.liveHold.why}${stats.liveHold.cns.length ? ' — ' + stats.liveHold.cns.slice(0, 10).join(' ') : ''}`}>
            ⚠ 터미널 {stats.liveHold.n}대 반영 보류{stats.liveHold.whole ? ' (터미널 자료 전체)' : ''}
          </span>
        )}
        {/*  ★ 5.39: 검산 틀림 — 세는 컨에서 뺀 번호(§5.3-B) · 터미널 자료로 고친 EDI 칸. */}
        {stats.ckBad && (
          <span className="text-rose-300 font-bold basis-full" data-ck-bad={stats.ckBad.n} title={stats.ckBad.cns.slice(0, 10).join(' ')}>
            ⛔ 검산 틀림 {stats.ckBad.n}대 — {stats.ckBad.cns.slice(0, 3).join(' ')}{stats.ckBad.n > 3 ? ' …' : ''}
          </span>
        )}
        {stats.cancelSusp && (
          <span className="text-amber-300 font-bold basis-full" data-cancel-susp={stats.cancelSusp.n} title={stats.cancelSusp.cns.join(' ')}>
            ⚠ 계획·리스트에 없음(캔슬 의심) {stats.cancelSusp.n}대 — {stats.cancelSusp.cns.slice(0, 3).join(' ')}{stats.cancelSusp.n > 3 ? ' …' : ''}
          </span>
        )}
        {stats.madeLeft && (
          <span className="text-amber-300 font-bold basis-full" data-made-left={stats.madeLeft.n} title={stats.madeLeft.cns.join(' ')}>
            ⚠ 제작컨 {stats.madeLeft.n}대 — 터미널 기록 없음, 수기 확인
          </span>
        )}
        {stats.termFix && (
          <span className="text-cyan-300 font-bold basis-full" data-term-fix={stats.termFix.n}>
            🛠 터미널 자료로 EDI 고침 {stats.termFix.n}대{stats.termFix.moved ? ` · 터미널 자리로 ${stats.termFix.moved}칸` : ''}
          </span>
        )}
        {/* 1.82: 터미널 배정 수량 ↔ 앱 수집량 대조. 같으면 ✓, 어긋나면 호박색으로 차이를 적는다.
            4.25(설계 critique 7 «터미널 0 (+250)»): 배정이 0 이면 대조할 수가 없다(수량을 안 주는 배정표·아직 안 잡힌 배정) — 경고처럼 «+250» 을 붙이지 않고 «배정 0» 만 적는다. */}
        {stats.planQty != null && (() => {
          const app = planCompareAppOf(stats);
          const gap0 = (Number(app) || 0) - stats.planQty;
          //  ★ 4.54: 터미널은 같은 칸의 빈 FR 묶음을 1대로 센다 — 그만큼은 «(+6)» 으로 적고 호박색을 끈다(앱 수는 낱개 그대로).
          const fb = stats.frBundle || null, bx = fb ? fb.explained : 0;
          const gap = gap0 - bx;
          const warn = gap !== 0 && stats.planQty > 0;
          const fbWhat = fb && fb.bundles > 0 ? (fb.ns.length === 1 ? `빈 FR ${fb.ns[0]}대 한 묶음 ${fb.bundles}곳` : `빈 FR 묶음 ${fb.bundles}곳`) + (fb.doc ? `(터미널 묶음 목록 서류 기준${fb.docSrc ? ' · ' + fb.docSrc : ''})` : fb.docWhy ? '(묶음 서류를 쓰지 못해 자리로 짐작 중)' : '') : '';   // 4.55: 서류 기준이면 그 말 · 서류 출처
          const docNote = fb ? [fb.docWhy ? `묶음 서류를 쓰지 못함 — ${fb.docWhy}.` : '', fb.docOff ? `${fb.docOff.text}입니다 — 서류가 낡았거나 터미널이 묶음을 낱개로 센 것일 수 있습니다.` : ''].filter(Boolean).join(' ') : '';   // 4.55 중-3·중-4
          const docWarn = !!(fb && (fb.docOff || fb.docWhy));
          return (
            <span className={warn || docWarn ? 'text-amber-300 font-bold' : 'text-dim-400'} data-plan-qty={stats.planQty} data-fr-bundle={bx || undefined} data-fr-doc-off={fb && fb.docOff ? fb.docOff.expect : undefined}
              title={(gap0 === 0
                ? `터미널 배정 ${stats.planQty}대 = 앱 ${app}대 — ${fb && fb.docOff ? '숫자는 같습니다.' : '일치합니다.'}`
                : stats.planQty > 0
                  ? (bx > 0 ? `터미널 배정 ${stats.planQty}대(+${bx}) ${gap === 0 ? '= ' : '· '}앱 ${app}대${gap === 0 ? '' : ` (${gap > 0 ? '앱이 ' + gap + '대 많음' : '앱이 ' + (-gap) + '대 적음'})`} — ${fbWhat}, 터미널은 한 묶음을 1대로 세어 ${bx}대 적게 셉니다(앱 컨 대수는 낱개 그대로). ` : `터미널 배정 ${stats.planQty}대 · 앱 ${app}대 (${gap > 0 ? '앱이 ' + gap + '대 많음' : '앱이 ' + (-gap) + '대 적음'}). `)
                    + (gap === 0 ? '' : '배정 수량은 예정치가 섞일 수 있어 참고치입니다 — 확정(작업중·완료) 전에는 어긋나는 것이 정상입니다.')
                  : `터미널 배정목록 수량이 0 입니다 — 수량을 안 주는 배정표이거나 배정이 아직 안 잡힌 것이라 대조하지 않습니다(앱 ${app}대). 대조용 참고치입니다.`) + (docNote ? ` ${docNote}` : '')}>
              배정 {stats.planQty}{bx > 0 ? `(+${bx})` : ''}{gap === 0 && !(fb && fb.docOff) ? ' ✓' : warn ? ` (앱 ${gap > 0 ? '+' : ''}${gap})` : ''}{fb && fb.docOff ? ` ⚠ 서류 ${fb.docOff.expect}` : fb && fb.docWhy ? ' ⚠ 서류' : ''}
            </span>
          );
        })()}
        {lastAt > 0 && <span className="text-dim-400">마지막 {_agoTxt(lastAt)}</span>}
      </div>
    </button>
  );
}

function CreateVoyageModal({ mode, vsl, voy, setVsl, setVoy, onClose, onCreate }) {
  const isDis = mode === 'discharge';
  return (
    <div className="fixed inset-0 z-50 bg-ink-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-ink-900 border border-line rounded-btn p-4 w-full max-w-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="font-bold text-lg flex items-center gap-2">
            {isDis
              ? <><ArrowDown className="w-5 h-5 text-blue-400"/><span className="text-blue-200">양하 항차 추가</span></>
              : <><ArrowUp className="w-5 h-5 text-amber-400"/><span className="text-amber-200">선적 항차 추가</span></>}
          </div>
        </div>

        <div className="space-y-3 mb-4">
          <div>
            <label className="text-xxs text-dim-300 font-bold block mb-1">선박명 (VSL)</label>
            <input
              type="text"
              value={vsl}
              onChange={e => setVsl(e.target.value)}
              placeholder="예: XIN TAI PING"
              className="w-full bg-ink-800 border border-line rounded px-3 py-2 text-sm uppercase mono focus:outline-none focus:border-blue-500"
              autoFocus
            />
          </div>
          <div>
            <label className="text-xxs text-dim-300 font-bold block mb-1">항차 (VOY)</label>
            <input
              type="text"
              value={voy}
              onChange={e => setVoy(e.target.value)}
              placeholder="예: 0521W"
              className="w-full bg-ink-800 border border-line rounded px-3 py-2 text-sm uppercase mono focus:outline-none focus:border-blue-500"
              onKeyDown={e => e.key === 'Enter' && onCreate()}
            />
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 px-3 py-2 bg-ink-800 hover:bg-ink-750 rounded text-sm font-bold text-dim-200"
          >
            취소
          </button>
          <button
            onClick={onCreate}
            disabled={!vsl.trim() || !voy.trim()}
            className={`flex-1 px-3 py-2 rounded text-sm font-bold ${
              isDis
                ? 'bg-blue-700 hover:bg-blue-600 disabled:bg-ink-750 text-blue-100'
                : 'bg-amber-700 hover:bg-amber-600 disabled:bg-ink-750 text-amber-100'
            } disabled:text-dim-400`}
          >
            만들기 + 자료 업로드 →
          </button>
        </div>

        <div className="mt-3 text-2xs text-dim-400 text-center">
          만든 후 EDI/엑셀 자료를 업로드합니다
        </div>
      </div>
    </div>
  );
}

export default function HomeOld({ h, voyages, inspectors, inspector, pilotForecast, onOpenVoyage, onOpenChiefDashboard, heartbeat, onOpenAux, onRefreshData, refreshing, refreshedAt }) {
  const {
    currentPier, gpsState, pierFilter, setPierFilter, measureGps, hbNow, healthIssueCount, hbView, shipPols, laneOf, voyagesWithPier, fbUnanswered, _chiefBtn, _viewOnly, list, waitList, foldList, activeInspectors, isAllDone, createVoyage, deleteVoyagePart, completeVoyage, undoInspectorDone, readForecast, saveForecast, wide, zapOf, groups, otherLabel, byKey, modeDoneOf, archMe, _me,
  } = h;
  const [showCreate, setShowCreate] = useState(null); // 'discharge' | 'loading'
  const [vsl, setVsl] = useState('');
  const [voy, setVoy] = useState('');
  // V9.57: showPortMisCapture 상태 제거 — 켜는 버튼이 V9.42에 삭제돼 항상 false였던 고아 상태
  // V9.02: 카톡 물량 예보 붙여넣기
  const [showForecast, setShowForecast] = useState(false);
  const [fcText, setFcText] = useState('');
  const [fcImage, setFcImage] = useState('');   // 1.42: 카톡 그림(덱 그림 등) base64
  const [topMenu, setTopMenu] = useState('');               // 3.55: 진행 줄의 펼침 메뉴 — '' | 'pier' | 'new'
  const [polOpen, setPolOpen] = useState(false);
  const [polEdit, setPolEdit] = useState(null);   // { vsl, policy } — 수정 모달 대상
  // ── 2.09: 펼침(작업중 ∨ 당일 ∨ 명일) / 접힘 두 벌 ──
  //   접힘 그룹은 언마운트하지 않는다(`hidden`) — 표시 계층만 바꾼다. 출항 표시(departBadgeAt) 기록은 줄이 아니라 문패의 ShipEffects 가 한다.
  const [foldOpen, setFoldOpen] = useState(false);
  const [waitOpen, setWaitOpen] = useState(false);   // 4.01: 자료 대기 줄

  const handleCreate = async () => {
    const key = await createVoyage(showCreate, vsl, voy);
    if (!key) return;
    setVsl(''); setVoy(''); setShowCreate(null);
    onOpenVoyage(key);
  };

  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleDelete = (key, vsl, voy) => {
    const v = voyages[key];
    const hasD = v?.discharge && Object.keys(v.discharge).length > 0;
    const hasL = v?.loading && Object.keys(v.loading).length > 0;
    //  3.60-09 (진단 T11): 완료 기록 수 — 삭제는 보관소를 안 거치므로 확인 단계에서 알린다.
    const doneD = Object.keys(v?.discharge?.completed || {}).length;
    const doneL = Object.keys(v?.loading?.completed || {}).length;
    setDeleteTarget({ key, vsl, voy, hasD, hasL, doneD, doneL });
  };

  const performDelete = async (action) => {
    if (!deleteTarget) return;
    await deleteVoyagePart(deleteTarget.key, action);
    setDeleteTarget(null);
  };

  //  3.60-19 (진단 T11·감사): 삭제 실패(휴지통 복사 실패·조회만 등)가 화면에 닿게 — 종전엔 catch 가 없어 조용히 끝났다.
  const performDeleteSafe = async (action) => {
    try { await performDelete(action); }
    catch (e) { console.error('[홈 삭제] 실패:', e); alert(`삭제하지 못했습니다 — ${e && e.message ? e.message : e}`); }
  };

  const [completeTarget, setCompleteTarget] = useState(null);
  const performComplete = async () => {
    if (!completeTarget) return;
    const { key, mode } = completeTarget;
    await completeVoyage(key, mode);
    setCompleteTarget(null);
  };

  const [selKey, setSelKey] = useState('');       // 컴 — 오른쪽 상세에 편 배
  const [sheetKey, setSheetKey] = useState('');   // 폰 — 전체화면 시트로 연 배
  const [meOpen, setMeOpen] = useState(false);    // 상태 띠 «나 오늘» 칩 — 누르면 종전 «오늘의 나» 줄(시간당·마지막 완료)
  //  컴 — 두 칸 높이를 «칸 위 끝 → 화면 바닥 − 8px» 로 잰다(4.24 수석 상황판 보드와 같은 수법). 위 띠가 줄거나 늘어도(공지 띠·글자 크게) 1초마다 다시 잰다.
  const panesRef = useRef(null);
  const [paneH, setPaneH] = useState(0);
  useEffect(() => {
    if (!wide) return undefined;
    const fit = () => {
      const el = panesRef.current; if (!el) return;
      const top = Math.max(0, el.getBoundingClientRect().top);
      const h = Math.floor(window.innerHeight - top - 8);
      if (h > 240 && Math.abs(h - paneH) > 1) setPaneH(h);
    };
    fit(); const t = setTimeout(fit, 300);
    const iv = setInterval(fit, 1000);
    window.addEventListener('resize', fit);
    let ro = null;
    try {
      if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(fit); ro.observe(document.body); }
    } catch (e) { console.warn('[홈] 칸 높이 관찰자를 못 걸었다 — 창 크기·1초마다로만 다시 잽니다', e); }
    return () => { clearTimeout(t); clearInterval(iv); window.removeEventListener('resize', fit); if (ro) ro.disconnect(); };
  }, [wide, paneH]);
  //  컴 홈은 페이지가 화면 한 장이다 — 앱 본문 아래 여백(pb-20)·바닥글이 페이지를 늘리지 않게 그때만 접는다(index.css data-home-fill). 폰·다른 화면은 종전 그대로.
  useEffect(() => {
    const el = document.documentElement;
    if (wide) el.setAttribute('data-home-fill', '1'); else el.removeAttribute('data-home-fill');
    return () => el.removeAttribute('data-home-fill');
  }, [wide]);
  const orderKeys = [...groups.flatMap((g) => g.rows.map((v) => v.key)), ...(wide ? [] : foldList.map((v) => v.key)), ...waitList.map((v) => v.key)];
  const curKey = selKey && byKey[selKey] ? selKey : (orderKeys[0] || '');
  const curV = byKey[curKey] || null;
  const sheetV = !wide && sheetKey ? byKey[sheetKey] || null : null;
  //  4.25 2차(모의 확인 ④): 시트가 열려 있는 동안 폰 «뒤로» 는 시트만 닫는다 — App 홈 가드가 종료 확인 앞에서 이 함수를 부른다(backHandler 한 벌).
  const _sheetOpen = !!sheetV;
  useEffect(() => {
    if (!_sheetOpen) return undefined;
    setHomeSheetClose(() => setSheetKey(''));
    return () => setHomeSheetClose(null);
  }, [_sheetOpen]);
  //  같은 배에 같은 재료 — 줄·상세·시트가 이 두 묶음만 받는다(종전 VoyageCard 에 넘기던 값 그대로).
  const rowOf = (v) => (
    <ShipRow key={v.key} voyage={v} pilotForecast={pilotForecast} activeInspectors={activeInspectors[v.key] || []}
      standbyNames={standbyNamesOf(inspectors, v.key, (activeInspectors[v.key] || []).map((a) => a.name), (n) => isVisibleStaff(n, isOwnerName(inspector)))}
      chiefNames={chiefDeskNamesOf(inspectors, v.key, (n) => isVisibleStaff(n, isOwnerName(inspector)))}
      selected={wide && v.key === curKey} canComplete={!_viewOnly} inspectorDone={isAllDone(v)} modeDone={modeDoneOf(v)}
      onOpen={(m) => onOpenVoyage(v.key, m)}
      onSelect={() => { if (wide) setSelKey(v.key); else setSheetKey(v.key); }} />
  );
  const detailOf = (v, showOpen) => (
    <ShipDetail key={v.key} voyage={v} inspector={inspector} pilotForecast={pilotForecast} showOpen={showOpen} nowMin={Math.floor(hbNow / 60000)}
      activeInspectors={activeInspectors[v.key] || []}
      standbyNames={standbyNamesOf(inspectors, v.key, (activeInspectors[v.key] || []).map((a) => a.name), (n) => isVisibleStaff(n, isOwnerName(inspector)))}
      chiefNames={chiefDeskNamesOf(inspectors, v.key, (n) => isVisibleStaff(n, isOwnerName(inspector)))}
      onOpen={(m) => onOpenVoyage(v.key, m)}
      onDelete={_viewOnly ? null : () => handleDelete(v.key, v.info.vsl, v.info.voy)}
      onComplete={_viewOnly ? null : (mode) => setCompleteTarget({ key: v.key, vsl: v.info.vsl, voy: v.info.voy, mode })}
      inspectorDone={isAllDone(v)}
      modeDone={modeDoneOf(v)}
      onUndoComplete={(mode) => undoInspectorDone(v.key, mode)}
      laneRow={laneOf(v.info?.lane)}
      zapSt={zapOf(v.key)}
      policy={matchShipPolicy(v.info?.vsl || '', shipPols)}
      onEditPolicy={isExecOnly(inspector) ? null : (pol) => setPolEdit({ vsl: pol.name || v.info?.vsl || '', policy: pol })} />
  );
  const waitRef = useRef(null);
  const polRef = useRef(null);
  //  컴 — 접힘 둘은 목록 칸 맨 아래에 붙어 있다(목록이 길어도 첫 화면). 펴면 그 내용이 목록 끝에 서고 그 자리로 굴러간다.
  const reveal = (ref) => { if (!wide) return; try { requestAnimationFrame(() => { if (ref.current) ref.current.scrollIntoView({ block: 'nearest' }); }); } catch (e) { console.warn('[홈] 펼친 자리로 못 굴렀다', e); } };
  const _hbText = hbView.state === 'ok' ? `수집기 ${hbView.ageMin}분 전`
    : hbView.state === 'down' ? `수집기 끊김 ${hbView.ageMin}분 — 숫자 갱신 정지` : '수집기 자료 없음';
  const _hbTitle = hbView.state === 'none' ? '수집기 상태 자료 없음 — 하트비트 미수신 · 누르면 보조기능(항차 건강 점검 · 맛집 수첩 …)'
    : `수집기 v${heartbeat?.version || '?'} · ${hbView.ageMin}분 전 갱신 · 주기 ${hbView.cycleMin}분${hbView.state === 'down' ? ` · 끊김 기준 주기 ${hbView.cycleMin}분×2` : ''} — 누르면 보조기능(항차 건강 점검 · 맛집 수첩 …)`;
  const _workN = (groups.find((g) => g.id === 'work') || { rows: [] }).rows.length;
  const _waitNames = (() => {
    const cnt = {}; for (const v of voyagesWithPier) { const s = v.info?.vsl || ''; cnt[s] = (cnt[s] || 0) + 1; }
    return waitList.map((v) => (cnt[v.info?.vsl || ''] > 1 ? `${v.info?.vsl} ${v.info?.voy_d || v.info?.voy || ''}`.trim() : (v.info?.vsl || v.key))).join(' · ');
  })();

  //  상태 띠 조각 — 컴은 한 줄(오른쪽에 조작 단추), 폰은 상태 띠 + 조작 줄(같은 높이 셋). 문은 종전과 같은 처리기를 부른다.
  const collectorBtn = (
    //  TallyOne 1.0 (K5) 수집기 줄 → 보조기능(#/aux) 그대로. 3.54 «수집기표시는 수석대쉬보드 표기를 … 같이 사용» — 글자는 4.24 수석 상황판 상태 줄과 같은 꼴.
    <button type="button" onClick={() => onOpenAux && onOpenAux()} title={_hbTitle} data-home-chip="collector" data-hb={hbView.state}
      className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 min-w-0 max-w-full text-left rounded-pill px-1.5 hover:bg-ink-800 text-sm2 font-bold text-dim-200" style={{ minHeight: 'var(--tap-chip)' }}>
      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${hbView.state === 'ok' ? 'bg-emerald-400' : hbView.state === 'down' ? 'bg-red-500 animate-pulse' : 'bg-dim-500'}`} aria-hidden="true" />
      <span className={`whitespace-nowrap ${hbView.state === 'down' ? 'text-red-300' : hbView.state === 'none' ? 'text-dim-400' : ''}`}>{_hbText}</span>
      <span className="w-px h-4 bg-line-strong shrink-0 mx-0.5" aria-hidden="true" />
      <span className={`whitespace-nowrap ${healthIssueCount ? 'text-amber-300' : 'text-emerald-300'}`} data-home-health={healthIssueCount}>
        {healthIssueCount ? `⚠ 검증 필요 ${healthIssueCount}건` : '✓ 자료 정상'}
      </span>
    </button>
  );
  //  TallyOne 1.19: 미회신 오답 — 소유자만 본다. 누르면 수석 상황판(오답 리포트)으로.
  const fbChip = fbUnanswered > 0 && isOwnerName(inspector) ? (
    <button type="button" onClick={onOpenChiefDashboard} data-home-chip="feedback" title={`오답 ${fbUnanswered}건 — 아직 회신 안 함 · 눌러서 보기`}
      className="inline-flex items-center gap-1 whitespace-nowrap rounded-pill px-2 border-2 border-red-800/60 bg-red-950/40 text-red-200 text-sm2 font-bold hover:bg-red-900/40" style={{ minHeight: 'var(--tap-chip)' }}>
      ❌ 오답 <b className="mono">{fbUnanswered}</b>
    </button>
  ) : null;
  //  V9.16: 오늘의 나 — 내 완료 기록이 있을 때만. 칩을 누르면 종전 줄(오늘 N대 · 시간당 · 마지막 완료)이 띠 아래에 펴진다.
  const meChip = _me && _me.count > 0 ? (
    <button type="button" onClick={() => setMeOpen((o) => !o)} aria-expanded={meOpen} data-home-chip="me" title={(archMe.failed && archMe.failed.length > 0 ? `보관소로 넘어간 배 ${archMe.failed.length}건을 못 읽어 빠졌을 수 있음 · ` : '') + '오늘 내 처리량 — 누르면 배별 양하·선적 · 시간당 · 마지막 완료'}
      className="inline-flex flex-wrap items-center gap-x-1 max-w-full rounded-pill px-2 border-2 border-emerald-800/60 bg-ink-900 text-dim-200 text-sm2 font-bold" style={{ minHeight: 'var(--tap-chip)' }}>
      🙋 나 오늘 <b className="text-emerald-300 mono">{_me.count}</b>대
      {/* 5.03 건7: 배마다 «배이름 양 N · 선 N» — 합은 count 와 같다 */}
      {(_me.ships || []).length > 0 && (
        <span className="inline-flex flex-wrap items-center gap-x-2 text-xs font-normal text-dim-300" data-home-me-chipships="1">
          {_me.ships.map((o) => (<span key={o.key} className="whitespace-nowrap" data-home-me-chipship={o.key}>{o.vsl} 양 <b className="mono text-emerald-300">{o.dis}</b> · 선 <b className="mono text-emerald-300">{o.lod}</b></span>))}
        </span>
      )}
      {archMe.failed && archMe.failed.length > 0 && <span className="text-amber-300" data-home-me-chipwarn="1" aria-label="보관소를 못 읽어 빠졌을 수 있음">⚠</span>}
    </button>
  ) : null;
  const meLine = meOpen && _me && _me.count > 0 ? (() => {
    const me = _me;
    const ago = me.lastAt ? Math.round((Date.now() - me.lastAt) / 60000) : null;
    const ships = me.ships || [];
    const sumDis = ships.reduce((a, o) => a + o.dis, 0);
    const sumLod = ships.reduce((a, o) => a + o.lod, 0);
    return (
      <div className="bg-ink-900 border border-emerald-800/50 rounded-card px-3 py-2 mb-2" data-home-me="1">
        <div className="flex items-center gap-3">
          <span className="w-7 h-7 bg-emerald-600 rounded-full flex items-center justify-center text-ink-950 text-xs font-black shrink-0">{inspector[0]}</span>
          <div className="flex items-baseline gap-3 flex-wrap text-xs">
            <span className="text-dim-200">오늘 <b className="text-emerald-300 text-base mono">{me.count}</b>대</span>
            {me.perHour != null && <span className="text-dim-300">시간당 <b className="text-emerald-300 mono">{me.perHour}</b>대<span className="text-dim-500"> (내 몫)</span></span>}
            {me.perHour == null && me.paceNote && <span className="text-dim-400">페이스 못 잼 · {me.paceNote}</span>}
            {ago != null && <span className="text-dim-400">마지막 완료 {ago < 1 ? '방금' : `${ago}분 전`}</span>}
          </div>
        </div>
        {/* 5.01: 배별 세분화 — 검수사 «누르면 세분화 해서 양하 선적을 다 보여줘야» */}
        <ul className="mt-2 space-y-1 text-xs" data-home-me-ships="1">
          {ships.map((o) => (
            <li key={o.key} className="flex items-baseline gap-x-2 gap-y-0.5 flex-wrap" data-home-me-ship={o.key}>
              <b className="text-dim-100">{o.vsl} {o.voy}</b>
              {o.equips.length > 0 && <span className="text-dim-400">{o.equips.join('·')}</span>}
              <span className="text-dim-300">양하 <b className="text-emerald-300 mono">{o.dis}</b> · 선적 <b className="text-emerald-300 mono">{o.lod}</b></span>
              <span className="text-dim-400">= <b className="mono">{o.dis + o.lod}</b>대</span>
            </li>
          ))}
          {ships.length > 1 && (
            <li className="text-dim-400 border-t border-line-strong pt-1">합계 양하 <b className="mono">{sumDis}</b> · 선적 <b className="mono">{sumLod}</b> = <b className="mono">{me.count}</b>대</li>
          )}
        </ul>
        {archMe.failed && archMe.failed.length > 0 && (
          <div className="mt-1 text-xs text-amber-300" data-home-me-warn="1">⚠ 보관소로 넘어간 배 {archMe.failed.length}건을 못 읽어 빠졌을 수 있습니다</div>
        )}
      </div>
    );
  })() : null;
  //  3.54(검수사 2026-09-21 «수집기표시는 수석대쉬보드 표기를 절반으로 같이 사용합니다»): 수석 상황판 입구는 상태 띠에. V9.44·1.41 그대로 — canOpenChief 인 사람에게만.
  const chiefBtn = _chiefBtn ? (
    <button type="button" onClick={onOpenChiefDashboard} data-home-chip="chief" title="수석 상황판 — 전체 검수원 진행률·통계"
      className="lift3 inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-pill px-3 border-2 border-purple-600/70 bg-purple-950/50 text-purple-100 text-sm2 font-black hover:bg-purple-900/60" style={{ minHeight: 'var(--tap-chip)' }}>
      📊 수석 상황판 →
    </button>
  ) : null;
  //  3.55: 부두 고르기(자동·PCTC·PNCT·전체 · 위치 다시 재기)와 새 항차(양하·선적·예보)는 누르면 펼쳐지는 단추 하나씩 — 처리기 그대로.
  const pierMenu = (() => {
    const _autoLabel = currentPier ? `자동·${currentPier.code}` : gpsState === 'loading' ? '자동…' : gpsState === 'far' ? '자동·외부' : gpsState === 'denied' ? '자동·위치꺼짐' : '자동';
    const _cur = pierFilter === 'auto' ? _autoLabel : pierFilter === 'all' ? '전체' : pierFilter;
    const _tone = pierFilter === 'PCTC' ? 'is-blue' : pierFilter === 'PNCT' ? 'is-violet' : '';   // 4.01: 눌린 칩(chip-v2 is-on) — 부두 색
    const _opts = [{ id: 'auto', label: _autoLabel }, { id: 'PCTC', label: 'PCTC' }, { id: 'PNCT', label: 'PNCT' }, { id: 'all', label: '전체' }];
    return (
      <div className="relative min-w-0" data-home-menu="pier">
        <button onClick={() => setTopMenu(m => (m === 'pier' ? '' : 'pier'))} aria-haspopup="menu" aria-expanded={topMenu === 'pier'}
          className={`chip-v2 is-on ${_tone} max-w-full w-full justify-center ${wide ? '' : '!h-auto !min-h-[var(--tap)] py-1'}`}>
          {/* 5.00-01: 폰에서는 «📍 자동·위치꺼짐 ▾»가 잘리지 않게 낱말 단위로 두 줄까지 — 컴은 한 줄 그대로 */}
          <span className={wide ? 'truncate' : 'whitespace-normal break-keep leading-tight text-center'}>📍 {_cur} ▾</span>
        </button>
        {topMenu === 'pier' && (
          <div role="menu" className="absolute right-0 top-full mt-1 z-30 min-w-[150px] bg-ink-900 border border-line rounded-btn shadow-lg p-1">
            {_opts.map(b => (
              <button key={b.id} role="menuitem" onClick={() => { setPierFilter(b.id); setTopMenu(''); }}
                className={`w-full text-left px-3 py-2.5 rounded text-sm font-bold ${pierFilter === b.id ? 'bg-ink-750 text-dim-100' : 'text-dim-200 hover:bg-ink-800'}`}>
                {pierFilter === b.id ? '✓ ' : ''}{b.label}
              </button>
            ))}
            <button role="menuitem" onClick={() => { measureGps(true); setPierFilter('auto'); setTopMenu(''); }}
              className="w-full text-left px-3 py-2.5 rounded text-sm text-dim-300 hover:bg-ink-800 border-t border-line-soft mt-1">
              🔄 위치 다시 재기
            </button>
          </div>
        )}
      </div>
    );
  })();
  //  3.55-01(검수사 2026-09-22): 조회만은 보기만 — 새 항차·완료·삭제 버튼을 그리지 않는다(3.51 은 눌렀을 때 막았다).
  const newMenu = !_viewOnly ? (
    <div className="relative min-w-0" data-home-menu="new">
      <button onClick={() => setTopMenu(m => (m === 'new' ? '' : 'new'))} aria-haspopup="menu" aria-expanded={topMenu === 'new'}
        className={`pop-btn pop-green pop-sm whitespace-nowrap w-full ${wide ? '' : '!h-[var(--tap)]'}`}>
        <Plus className="ico-s"/>새 항차 ▾
      </button>
      {topMenu === 'new' && (
        <div role="menu" className="absolute right-0 top-full mt-1 z-30 min-w-[170px] bg-ink-900 border border-line rounded-btn shadow-lg p-1">
          <button role="menuitem" onClick={() => { setTopMenu(''); setShowCreate('discharge'); }}
            className="w-full text-left px-3 py-2.5 rounded text-sm font-bold text-blue-200 hover:bg-ink-800 flex items-center gap-1"><ArrowDown className="ico-s"/>양하 항차</button>
          <button role="menuitem" onClick={() => { setTopMenu(''); setShowCreate('loading'); }}
            className="w-full text-left px-3 py-2.5 rounded text-sm font-bold text-amber-200 hover:bg-ink-800 flex items-center gap-1"><ArrowUp className="ico-s"/>선적 항차</button>
          <button role="menuitem" onClick={() => { setTopMenu(''); setShowForecast(true); setFcText(''); }}
            title="카톡으로 받은 물량 예보 붙여넣기 — EDI 도착 전 개수 먼저 등록"
            className="w-full text-left px-3 py-2.5 rounded text-sm font-bold text-orange-200 hover:bg-ink-800">📋 물량 예보 붙여넣기</button>
        </div>
      )}
    </div>
  ) : null;
  //  TallyOne 1.5: 화면 데이터만 새로고침 — 로그인을 유지한 채 구독만 재연결한다.
  const refreshBtn = <RefreshDataButton onRefreshData={onRefreshData} refreshing={refreshing} refreshedAt={refreshedAt} className={`lift3 border-2 !px-2 ${wide ? '!min-h-[var(--tap-chip)]' : '!min-h-[var(--tap)] !h-[var(--tap)] min-w-[var(--tap)]'}`}/>;

  //  목록 몸통 — 컴·폰 같은 줄. 묶음 머리 «⚓ 작업 중 3» · 줄 · 그 밖의 배 · 자료 대기 · 선박 실 정책.
  //  4.25 2차: 컴은 날짜 묶음이 하나 둘 늘어난다(그 밖의 배까지 날짜로 편다) — 머리 위 여백을 4→2px 로 줄여 1440 보통에서 종전처럼 마지막 줄까지 첫 화면.
  const grpHead = (id, text) => <div className="text-xs font-black text-dim-400 tracking-wide px-1.5 pt-0.5" data-home-group={id}>{text}</div>;
  const foldBar = (id, ico, title, sub, open, onToggle) => (
    <button type="button" onClick={onToggle} aria-expanded={open} data-home-fold={id}
      className="fold-bar w-full min-w-0 flex items-center gap-2 px-2.5 py-1 text-left" style={{ minHeight: 'var(--tap)' }}>
      <span className="fold-ico">{ico}</span>
      <span className="text-sm2 font-black text-dim-200 whitespace-nowrap">{title}</span>
      <span className="text-xs text-dim-400 min-w-0 truncate">{sub}</span>
      <span className="ml-auto text-dim-500 shrink-0">{open ? '▾' : '▸'}</span>
    </button>
  );
  const waitBar = waitList.length > 0 ? foldBar('wait', '⏳', `자료 대기 ${waitList.length}척`, _waitNames, waitOpen, () => { setWaitOpen(o => { if (!o) reveal(waitRef); return !o; }); }) : null;
  const polBar = foldBar('policy', '🔒', '선박 실 정책', `${Object.keys(shipPolicyListOf(shipPols)).length}척 등록 · ${isExecOnly(inspector) ? '보기만' : '탭하면 수정'}`, polOpen, () => { setPolOpen(o => { if (!o) reveal(polRef); return !o; }); });
  const listBody = (
    <>
      {list.length === 0 && waitList.length === 0 && (
        <div className="bg-ink-900 border border-line rounded-btn p-10 text-center">
          <div className="text-dim-400 text-sm mb-2">진행 중인 항차가 없습니다</div>
          <div className="text-xs text-dim-500">위 [＋ 새 항차] 버튼으로 새 항차를 만드세요</div>
        </div>
      )}
      {groups.map((g) => (
        <React.Fragment key={g.id}>
          {grpHead(g.id, `${g.ico} ${g.label} ${g.rows.length}`)}
          {g.rows.map(rowOf)}
        </React.Fragment>
      ))}
      {/* ── 2.09: 나머지 배(foldList) — 폰은 접힘 한 줄(컴은 위 날짜 묶음 안에 이미 섰다 — 4.25 2차). 접힌 줄은 숨기기만 한다(hidden). ── */}
      {!wide && foldList.length > 0 && foldBar('other', '🗓', `${otherLabel} ${foldList.length}척`, foldList.map((v) => v.info?.vsl || v.key).join(' · '), foldOpen, () => setFoldOpen(o => !o))}
      {!wide && foldList.length > 0 && <div className={foldOpen ? 'space-y-1.5' : 'hidden'} data-home-other="1">{foldList.map(rowOf)}</div>}
      {/* ── 4.01: 자료 대기 — 자료가 하나도 없는 배는 목록에서 빼고 한 줄로 접어 둔다(위 list 주석). 펼치면 그 배 줄. 폰은 접힘 줄 바로 아래, 컴은 목록 끝(접힘 줄은 칸 맨 아래에 붙어 있다). ── */}
      {!wide && waitBar}
      {waitList.length > 0 && (
        //  접힌 줄은 숨기기만 한다.
        <div ref={waitRef} className={waitOpen ? 'space-y-1.5' : 'hidden'} data-home-wait="1">
          {wide && grpHead('wait', `⏳ 자료 대기 ${waitList.length}`)}
          {waitList.map(rowOf)}
        </div>
      )}
      {/* ── 1.83: 선박 실 정책 판 — 조합(LOLO+실확인)이 한눈에. 탭하면 수정 모드. ── */}
      {!wide && polBar}
      {polOpen && (() => {
        const { groups, keys } = policyGroupsOf(shipPols);
        return (
          <div ref={polRef} className="fold-bar px-3 py-2.5 space-y-1.5" data-home-policy="1">
            {wide && <div className="text-sm2 font-black text-dim-200">🔒 선박 실 정책</div>}
            {keys.map(g => (
              <div key={g} className="flex items-start gap-2 text-sm">
                <span className={`flex-none px-1.5 py-0.5 rounded font-bold ${g === '일반' ? 'bg-ink-800 text-dim-300'
                  : g.startsWith('LOLO') ? 'bg-purple-900/60 text-purple-200' : 'bg-cyan-900/50 text-cyan-200'}`}>{g}</span>
                <span className="flex flex-wrap gap-1">
                  {groups[g].map(({ k, pol }) => (
                    <button key={k} onClick={() => setPolEdit({ vsl: (shipPols && shipPols[k]) ? k : (pol.name || k), policy: pol })}   /* 5.23-04: 저장본이 있으면 그 열쇠로 다시 저장 */
                      className="px-2 py-0.5 rounded bg-ink-800/80 hover:bg-ink-750 text-dim-100">
                      {pol.code || pol.name || k}
                    </button>
                  ))}
                </span>
              </div>
            ))}
            <div className="text-xs text-dim-500">신규 선박은 선적 화면을 처음 열 때 한 번만 묻습니다.</div>
          </div>
        );
      })()}
    </>
  );

  return (
    <div className={`home-stage px-3 ${wide ? 'pt-2' : 'pt-2 pb-4'}`} data-home-root="1" data-home-layout={wide ? 'pc' : 'phone'}>
      {/* V9.15 브랜드 배지 삭제 · V9.42 상단 3카드 삭제 · 3.54 «검색창을 없애고 미르로 대체» — 질문은 떠 있는 미르가 같은 답 엔진으로 받는다. */}
      {wide ? (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 pb-2" data-home-strip="pc">
          {collectorBtn}
          <span className="w-px h-4 bg-line-strong shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap text-sm2 font-bold text-dim-300 px-1" data-home-chip="count"
            title={`자료 있는 항차 ${list.length} · 자료 대기 ${waitList.length}`}>
            🚢 항차 {list.length + waitList.length} · <b className="text-dim-100">작업 중 {_workN}</b>
          </span>
          {fbChip}
          {meChip}
          <span className="flex-1" />
          {pierMenu}
          {newMenu}
          {refreshBtn}
          {chiefBtn}
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 pb-1.5" data-home-strip="phone">
            {collectorBtn}
            {fbChip}
            {meChip}
            <span className="flex-1" />
            {chiefBtn}
          </div>
          <div className={`grid ${newMenu ? 'grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_auto]' : 'grid-cols-[minmax(0,1fr)_auto]'} gap-2 pb-2 items-stretch`} data-home-ctrl="1">
            {pierMenu}
            {newMenu}
            {refreshBtn}
          </div>
        </>
      )}
      {meLine}
      {/* 펼친 메뉴 밖을 누르면 닫힌다 */}
      {topMenu && <div className="fixed inset-0 z-20" onClick={() => setTopMenu('')} />}

      {wide ? (
        <div ref={panesRef} className="grid grid-cols-[minmax(380px,38%)_minmax(0,1fr)] gap-3" style={{ height: paneH ? paneH + 'px' : 'calc(100vh - 7rem)' }} data-home-panes="1">
          <div className="min-h-0 flex flex-col gap-1.5" data-home-list="1">
            <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pr-0.5" style={{ scrollbarWidth: 'thin' }} data-home-scroll="1">{listBody}</div>
            {waitBar}
            {polBar}
          </div>
          <div key={curKey || 'none'} className="min-h-0 overflow-y-auto pb-32" style={{ scrollbarWidth: 'thin' }} data-home-detail="1">
            {curV ? detailOf(curV, true) : <div className="text-sm text-dim-400 text-center py-16">배를 고르면 여기에 자세히 나옵니다</div>}
          </div>
        </div>
      ) : (
        <div className="space-y-1.5" data-home-list="1">{listBody}</div>
      )}

      {/* 폰 — 줄을 누르면 그 배만 전체화면(컴 오른쪽 상세와 같은 내용). [‹ 목록] 으로 닫는다. 4.24 수석 상황판 폰 시트와 같은 그릇(z-45 · 창은 그 위 z-50). */}
      {sheetV && (
        <div className="fixed inset-0 z-[45] bg-ink-950 overflow-y-auto" role="dialog" aria-label={`${sheetV.info.vsl} 전체화면`} data-home-sheet={sheetV.key}>
          <div className="sticky top-0 z-10 flex items-center gap-2 px-3 py-2 bg-ink-950 border-b border-line">
            <button type="button" onClick={() => setSheetKey('')} className="chip-v2 shrink-0 !h-[var(--tap)]" data-home-sheet-close="1">‹ 목록</button>
            <span className="flex-1" />
            <ShipOpenButtons voyage={sheetV} onOpen={(m) => onOpenVoyage(sheetV.key, m)} />
          </div>
          {/* 아래 여백 pb-36(144px) — 떠 있는 미르 얼굴(바닥에서 76~124px · 오른쪽)이 끝까지 내린 마지막 줄(🗑 삭제 · 조회만이면 자료 대수 줄)을 덮지 않게(4.25 2차 · 모의 확인 ②) */}
          <div className="px-3 pt-3 pb-36" data-home-sheet-body="1">{detailOf(sheetV, false)}</div>
        </div>
      )}

      {polEdit && !isExecOnly(inspector) && (   /* 5.54 임원진은 실 정책을 고치지 않는다(보기만) */
        <ShipPolicyModal open vsl={polEdit.vsl} code={polEdit.policy?.code || ''} inspector={inspector}
          initial={polEdit.policy} onSaved={() => setPolEdit(null)} onClose={() => setPolEdit(null)} />
      )}

      {/* TallyOne 1.0 (K5): 맛집 수첩 개별 버튼 제거 — 보조기능(#/aux) 안으로 통합 */}

      {showCreate && (
        <CreateVoyageModal
          mode={showCreate}
          vsl={vsl}
          voy={voy}
          setVsl={setVsl}
          setVoy={setVoy}
          onClose={() => { setShowCreate(null); setVsl(''); setVoy(''); }}
          onCreate={handleCreate}
        />
      )}

      {/* V9.02: 카톡 물량 예보 붙여넣기 모달 — EDI 도착 전 규격별 개수 선등록 (사용자 확정 2026-07-17) */}
      {showForecast && (() => {
        const { fc, match } = readForecast(fcText);
        const fmt = (o) => Object.entries(o || {}).map(([s, n]) => `${s}×${n}`).join('  ');
        const totalTeu = fc ? (fc.teu ? fc.teu.total : fc.calc.full + fc.calc.empty + fc.calc.luggage) : 0;
        const save = async () => {
          if (!(await saveForecast(fc, match, fcText, fcImage))) return;
          setShowForecast(false); setFcText(''); setFcImage('');
        };
        return (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowForecast(false)}>
            <div className="bg-ink-900 border-2 border-orange-700 rounded-btn p-4 w-full max-w-lg space-y-2.5 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}
              onPaste={async (e) => {
                // 1.42: 카톡에서 그림을 복사해 바로 붙여넣는 길. 글자 붙여넣기는 그대로 통과시킨다.
                const items = e.clipboardData && e.clipboardData.items;
                if (!items) return;
                for (const it of items) {
                  if (it.type && it.type.startsWith('image/')) {
                    const f0 = it.getAsFile();
                    if (!f0) continue;
                    e.preventDefault();
                    const b64 = await shrinkToBase64(f0);
                    if (b64) setFcImage(b64); else alert('그림을 읽지 못했습니다.');
                    return;
                  }
                }
              }}>
              <div className="font-bold text-orange-300">📋 물량 예보 붙여넣기 <span className="text-xxs font-normal text-dim-400">카톡 원문 그대로 — EDI 오면 자동 대체</span></div>
              <textarea autoFocus value={fcText} onChange={e => setFcText(e.target.value)} rows={8}
                placeholder={'카톡 물량 예보를 그대로 붙여넣으세요\n(RZOR: *FULL / 20D X 9 …  ·  OBWH: FULL 20GPX19 + 40HQX33 …)'}
                className="w-full bg-ink-800 border border-line rounded-pill p-2 text-xs2 text-dim-100 font-mono"/>
              {/* 1.42: 카톡 그림 첨부 — 검수사 확정 "덱플랜파일이 아니라 그림을 올리는것입니다."
                  ⚠ 파일 선택뿐 아니라 **붙여넣기(Ctrl+V)** 도 받는다 — 카톡에서 그림 복사가 제일 빠르다. */}
              <div className="flex items-center gap-2 flex-wrap">
                <label className="px-2.5 py-1.5 rounded-pill bg-ink-800 border border-line text-xxs font-bold text-dim-200 cursor-pointer hover:border-orange-600">
                  🖼 그림 넣기
                  <input type="file" accept="image/*" className="hidden"
                    onChange={async (e) => {
                      const f0 = e.target.files && e.target.files[0];
                      e.target.value = '';
                      if (!f0) return;
                      const b64 = await shrinkToBase64(f0);
                      if (b64) setFcImage(b64); else alert('그림을 읽지 못했습니다.');
                    }}/>
                </label>
                <span className="text-2xs text-dim-400">덱 그림·물량표 사진 — 여기 붙여넣기(Ctrl+V)도 됩니다</span>
                {fcImage && (
                  <button onClick={() => setFcImage('')}
                    className="ml-auto px-2 py-1 rounded bg-ink-800 text-dim-300 text-2xs font-bold">그림 빼기</button>
                )}
              </div>
              {fcImage && (
                <img src={fcImage} alt="예보 그림"
                  className="w-full rounded-pill border border-line max-h-52 object-contain bg-ink-950"/>
              )}
              {fc && (
                <div className="bg-ink-800/70 border border-line rounded-pill p-2.5 space-y-1 text-xs2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-dim-100">{fc.vsl || (match ? match.info.vsl : '')} {fc.voy || '항차 미인식'}</span>
                    <span className={`px-1.5 py-0.5 rounded text-2xs font-bold ${fc.mode === 'loading' ? 'bg-amber-900/70 text-amber-200' : fc.mode === 'discharge' ? 'bg-blue-900/70 text-blue-200' : 'bg-ink-750 text-dim-200'}`}>
                      {fc.mode === 'loading' ? '선적' : fc.mode === 'discharge' ? '양하' : '모드 미상'}
                    </span>
                    {/* 1.43: 원문에 없어서 **추정한** 것은 반드시 티를 낸다 — 검수사가 눈으로 확인해야 한다. */}
                    {(fc.guessedVsl || fc.guessedMode) && (
                      <span className="px-1.5 py-0.5 rounded text-2xs font-bold bg-purple-900/70 text-purple-200"
                        title={`원문에 없어 추정했습니다 — ${[fc.guessedVsl && '선박(담당자 이름)', fc.guessedMode && '양하/선적(본문 낱말)'].filter(Boolean).join(' · ')}. 틀리면 저장하지 마세요.`}>
                        🔍 추정 {[fc.guessedVsl && '선박', fc.guessedMode && '모드'].filter(Boolean).join('·')}
                      </span>
                    )}
                    {fc.date && <span className="text-2xs text-dim-400">{fc.date}</span>}
                    <span className="font-bold text-orange-300" data-fc-total="1">{fc.vans.full + fc.vans.empty}대{fc.vans.luggage ? ` + 수화물 ${fc.vans.luggage}대` : ''} · {totalTeu}TEU</span>
                    {fc.mixedVoy && fc.mixedVoy.length > 0 && <span className="text-rose-400 text-2xs font-bold" data-fc-mixed="1">⚠ 항차가 둘 이상 — {fc.voy} 만 읽고 {fc.mixedVoy.join('·')} 줄은 뺐습니다(따로 붙여넣으세요)</span>}   {/* 5.27-01: 대수 합계도 — 검수사 «지금 컨 합계가 몇개 입니까» */}
                    {fc.teu && (fc.teuOk
                      ? <span className="text-emerald-400 text-2xs font-bold">✓ TEU 검산 일치</span>
                      : <span className="text-rose-400 text-2xs font-bold">⚠ TEU 검산 불일치 (원문 확인)</span>)}
                  </div>
                  {Object.keys(fc.full).length > 0 && <div><span className="text-emerald-300 font-bold">FULL</span> <span className="text-dim-100">{fmt(fc.full)}</span> <span className="text-dim-400">({fc.vans.full}대 {fc.calc.full}TEU)</span></div>}
                  {Object.keys(fc.empty).length > 0 && <div><span className="text-sky-300 font-bold">EMPTY</span> <span className="text-dim-200">{fmt(fc.empty)}</span> <span className="text-dim-400">({fc.vans.empty}대 {fc.calc.empty}TEU)</span></div>}
                  {Object.keys(fc.luggage).length > 0 && <div><span className="text-violet-300 font-bold">수화물</span> <span className="text-dim-200">{fmt(fc.luggage)}</span></div>}
                  {/* V9.03: 긴급/수화물 컨번호 미리보기 — 저장 시 리스트·카고플랜에 마커로 표시 */}
                  {fc.urgentCns && fc.urgentCns.length > 0 && (
                    <div><span className="text-rose-300 font-bold">▲ 긴급 {fc.urgentCns.length}대</span>{' '}
                      <span className="text-dim-300 mono text-2xs break-all">{fc.urgentCns.join(' ')}</span></div>
                  )}
                  {fc.luggageCns && fc.luggageCns.length > 0 && (
                    <div><span className="text-violet-300 font-bold">🧳 수화물 컨 {fc.luggageCns.length}대</span>{' '}
                      <span className="text-dim-300 mono text-2xs break-all">
                        {fc.luggageCns.map(cn => fc.luggageSeals && fc.luggageSeals[cn] ? `${cn}(실 ${fc.luggageSeals[cn]})` : cn).join(' ')}
                      </span></div>
                  )}
                  {fc.summary && <div className="text-2xs text-dim-400">요약 원문: {fc.summary}</div>}
                  <div className={`text-xxs font-bold ${match ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {/* 1.42: 라벨을 정확히 — 종전엔 voy_d 만 찍어 "선적 예보인데 양하 항차에 저장"으로 보였다.
                        실제로는 그 항차의 **선적 칸**에 들어간다. 칸이 없으면 만든다는 것도 함께 알린다. */}
                    {forecastTargetText(fc, match)}
                  </div>
                </div>
              )}
              {/* V9.15: 버튼 순서 통일 — 이 모달만 [저장][취소] 역순이라 근육기억 오작동(전면 점검 1-6) */}
              <div className="flex gap-2">
                <button onClick={() => setShowForecast(false)} className="px-4 rounded-pill bg-ink-800 text-dim-300 text-sm" style={{ minHeight: 44 }}>취소</button>
                <button onClick={save} disabled={!fc || !match}
                  style={{ minHeight: 44 }}
                  className={`flex-1 py-2.5 rounded-pill text-sm font-bold ${fc && match ? 'bg-orange-600 hover:bg-orange-500 text-white' : 'bg-ink-800 text-dim-500'}`}>
                  예보 저장
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 항차 삭제 모달 (폰 친화) */}
      {deleteTarget && (
        <DeleteVoyageModal
          target={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={performDeleteSafe}
        />
      )}

      {/* 완료 확인 모달 — 평택분 작업량 저장 후 삭제 */}
      {completeTarget && (() => {
        const v = voyages[completeTarget.key];
        // 항차 리스트와 동일 기준: 평택분(PTK)만 (타지역 제외)
        const dCnt = computeStats(v?.discharge, 'discharge', undefined, undefined, v ? shiftCnSetOf(completeTarget.key, v) : undefined, v?.keepOnboard).ptk;   // 4.53: 선적 EDI 가 확정한 본선 잔류는 평택분에서 뺌(예정은 자료대로 — 4.48-03)
        const lCnt = computeStats(v?.loading, 'loading').ptk;
        return (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setCompleteTarget(null)}>
            <div className="bg-ink-900 border border-emerald-700/50 rounded-btn p-5 max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle className="w-6 h-6 text-emerald-400"/>
                <h3 className="text-lg font-bold text-dim-100">{completeTarget.mode === 'discharge' ? '⬇ 양하 완료' : '⬆ 선적 완료'}</h3>
              </div>
              <p className="text-sm text-dim-200 mb-1">{completeTarget.vsl} {completeTarget.voy}</p>
              <p className="text-sm text-dim-300 mb-3">이 항차의 <b className="text-emerald-300">{completeTarget.mode === 'discharge' ? '양하 작업' : '선적 작업'}</b>을 완료로 표시합니다 (완료 시각 기록). 자료는 삭제되지 않으며, 모든 작업이 완료되면 수석검수사가 최종 확인합니다.</p>
              <div className="bg-ink-800/60 rounded-pill p-3 mb-4 text-sm">
                {completeTarget.mode === 'discharge'
                  ? <div className="flex justify-between"><span className="text-blue-300">양하</span><span className="font-bold text-dim-100">{dCnt}대</span></div>
                  : <div className="flex justify-between"><span className="text-amber-300">선적</span><span className="font-bold text-dim-100">{lCnt}대</span></div>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => setCompleteTarget(null)} className="flex-1 py-2.5 rounded-pill bg-ink-750 hover:bg-ink-700 text-dim-100 font-bold text-sm">취소</button>
                <button onClick={performComplete} className="flex-1 py-2.5 rounded-pill bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm">{completeTarget.mode === 'discharge' ? '양하 완료 표시' : '선적 완료 표시'}</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* V9.57: PORT-MIS 캡처 모달 마운트 제거 — 여는 경로가 없는 고아 코드(ChiefDashboard에 이관됨) */}
      <ScrollTopButton />   {/* 2.82-02: 스크롤이 긴 화면엔 TOP (검수사 지시 2026-08-29) */}
    </div>
  );
}
