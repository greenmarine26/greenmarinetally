// 자동 가이드 — 옛 그림(지금 화면). 판정·저장은 src/work/useGuide.js 한 벌. 여기서는 그리기만 한다.
import CnText from '../components/CnText.jsx';
import React from 'react';
import { Check, Pencil, Hand, Link2, ChevronLeft, Volume2, VolumeX, AlertTriangle, Snowflake, Loader2, Anchor, Construction } from 'lucide-react';
import { NUM_INPUT_PROPS } from '../inputUtils.js';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { workOrderText, ORDER_PREF_KEYS, ORDER_PREF_LABEL, LOAD_ORDER_LABEL, LOAD_ORDER_KEYS } from '../workOrder.js';
import { craneGoesToView } from '../workChoice.js';
import EsealVoiceBar from '../components/EsealVoiceBar.jsx';
import { KeyBelowBox, KeyUnknownBox } from '../components/KeySlotNotice.jsx';
import { setCnRateStep, CN_RATES } from '../voice.js';
import { isoOtHeightConflict, pickConfirmLineOf, confirmTapLocked } from '../utils.js';
import { isoToLabel, formatWt } from '../utils.js';
import { isoShown } from '../utils.js';
import SealNo, { hasSealMark } from '../components/SealNo.jsx';
import { inspectionSealOf, isFullReefer } from '../utils.js';
import SealKnownLine from '../components/SealKnownLine.jsx';
import { HOLD_REASONS } from '../utils.js';
import { loadingSlotOf } from '../utils.js';
import PositionEditModal from '../components/PositionEditModal.jsx';
import { ListOnlyBayCard } from '../components/ListPlaceModal.jsx';
import WorkFrame, { WorkBarInfo, bayGroupText } from '../components/WorkFrame.jsx';
import { doneTextOf, splitTextOf, tierHeadOf, shipHeadOf, shortLeftOf, leftWordOf } from '../remainCount.js';
import { twinWtOf } from '../nlSearch.js';
import { AUTO_MANUAL_THRESHOLD, PREF_LABEL } from '../work/useGuide.js';

export function GuideOld({ voyage, voyageKey, inspector, allContainers, onSwitchManual, onOpenContainer, onPlaceUnassigned, slotGroups, compact, hatchAuto, bayMini, listOnlyN, onListPlaceBay, w2, w2Extra, mode, keyInfo, berthGuess, berthSide, equipNumbers, equip, equipStep, setEquipStep, pickEquip, wo, mo, rowFrom, orderPrefs, modeKo, orderChanged, orderOpen, setOrderOpen, selectedGroup, setSelectedGroup, selectedTier, setSelectedTier, streamPref, bayFirst, setBayFirst, bfList, bfLabel, fixOpen, setFixOpen, slotMode, setSlotMode, fixQuery, setFixQuery, gwLookup, setGwLookup, fixQuery2, setFixQuery2, fixPickFront, setFixPickFront, fixPick, setFixPick, fixPickBack, setFixPickBack, fixSide, setFixSide, setDeckPromptDone, hatchCloseDone, hatchBusy, pendingHatch, consecFix, busy, resumeCns, setResumeCns, gwHeadRef, gwChipsRef, pulledBay, setPulledBay, pulled, setPulled, holdOpen, setHoldOpen, holdNote, setHoldNote, holdList, setHoldList, singleMode, setSingleMode, voiceOn, setVoiceOn, rateStep, setRateStep, editSealCn, setEditSealCn, confirmedAtRef, sealVal, setSealVal, editXCn, setEditXCn, xVal, setXVal, xEVal, setXEVal, confirmState, hatchCountEl, saveSeal, saveXSeal, isoPickOf, savePickIso, pickBerth, pickRow, pickPref, pickLoadOrder, resetWorkOrder, changeBerth, remaining, bayPairs, groupCenterOf, holdDeckGateOf, isHatchDoneSaved, groups, pickGroups, groupBaysAll, groupLbl, splitOf, bfOn, goBay, pickGroup, HEAVY_BLINK_KG, HOLD_LONG_MS, held, heldSplit, doneN, holdDue, holdGroupOf, queue, card, availCards, forkChips, twinSingleChips, sealDupWarn, twinWtWarn, markOf, groupDone, groupTotal, groupLeft, tierRemainConts, lastSpokenRef, xraySealMissing, posFor, setPosFor, singlePosRef, posPick, setPosPick, posTwin, setPosTwin, setPosMateCn, warnOf, handleConfirm, handleConfirmOne, doHold, doRelease, releaseOther, otherBayNote, inWorkTier, fixMatches, fixMatches2, gwLookupHits, unassigned, unassignedTaken, showUnassigned, setShowUnassigned, ownPause, resumeMissing, deckDonePromptD, coverInfo, holdWorkedD, loadingHereOf, loadHoldHere, loadNextD, goLoadHoldHere, holdDonePrompt, hatchBundle, handleConfirmWithHatch, closeThenDeck, openThenHold, closeHoldD, pickedToOtherSlot, releaseBayFirst, pickBayFirst, pinPref, clearPref, unpull, swapTwinPos, handleFixPick, applySinglePick, handleTwinFixApply, savePos, savePosMate, donePos, closeFix, remainAt, placeLabel, chipShowOf, groupShow, partShowOf }) {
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
        {(<button onClick={() => setOrderOpen(false)} className="px-2 py-1 rounded text-xs text-dim-300 hover:text-teal-300">닫기</button>)}{/* 5.73 새 화면은 판 머리의 «닫기» 하나 */}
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
  if (equipStep) {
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
  if (!berthSide) {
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
          <span className={`mono text-2xs text-sky-300 flex-1 text-center${hasSealMark(c) ? '' : ' truncate'}`}>실 <SealNo c={c} /></span>
          <span className="mono text-2xs text-dim-300">
            {c._mode !== mode && <span className="mr-1 px-1 rounded bg-ink-750 text-dim-200 font-bold">{c._mode === 'loading' ? '선적' : '양하'}</span>}
            {c._comp && <span className="mr-1 px-1 rounded bg-rose-800 text-rose-200 font-bold">완료</span>}
            {c.bay ? `${parseInt(c.bay, 10)}-${c.row}-${c.tier}` : '자리 없음'}
          </span>
        </button>
      ))}
    </div>
  ) : null;

  //  5.85-03: 장 칩·나눠 고르기 단추의 보일 수 — 확실한 수, 그것이 0 이고 시프팅만 남았으면 «예정 N»
  const chipNum = ({ n, p }) => (n > 0 || !p ? n : `예정 ${p}`);

  // ── 3단계: 베이 그룹 결정 ──
  if (selectedGroup == null) {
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
                    <span className={`mono text-2xs text-sky-300 flex-1 text-center${hasSealMark(c) ? '' : ' truncate'}`}>실 <SealNo c={c} /></span>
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
                  {(() => { const s = slotGroups && slotGroups.find(x => x.center === g.center); return s ? <><span className="whitespace-nowrap">빈 칸 {s.count}</span>{' · '}</> : null; })()}<span className="whitespace-nowrap">{(() => { const s = chipShowOf(g.center), n = s.dn + s.hn, p = s.dp + s.hp; return n > 0 || !p ? `남은 컨 ${n}대` : `시프팅 예정 ${p}대`; })()}</span>
                </div>
                {(() => { const s = chipShowOf(g.center), p = s.dp + s.hp; return (<>
                  <div className="flex items-center justify-center gap-1.5 mt-0.5 text-2xs font-bold">
                    {s.dn > 0 && <span className="text-sky-300 whitespace-nowrap">데크 {s.dn}</span>}
                    {s.dn > 0 && s.hn > 0 && <span className="text-dim-500">·</span>}
                    {s.hn > 0 && <span className="text-amber-300 whitespace-nowrap">홀드 {s.hn}</span>}
                  </div>
                  {p > 0 && s.dn + s.hn > 0 ? <div className="text-2xs text-dim-300 whitespace-nowrap">시프팅 예정 {p}</div> : null}
                </>); })()}
                </>}
              </button>
              {/* ★ 4.42 «23번 / (24)25번» — 이 장을 베이사전 쪽으로 나눠 바로 고른다(그 베이 컨이 한 대씩 먼저) */}
              {(() => { const sp = splitOf(g.center); return sp.length ? (
                <div className="flex flex-col gap-1.5" data-gw-split-grid={g.center}>
                  {/* 위아래로 — 폰 360 폭에서 옆으로 두면 «(24)25 / 번» 으로 이름이 끊겼다(미리보기 실측) */}
                  {sp.map((pt) => (
                    <button key={pt.key} onClick={() => goBay(pt)} data-gw-split={pt.lab}
                      className="w-full min-w-0 py-1 min-h-[var(--tap-pop-sm)] rounded-pill bg-ink-900 hover:bg-sky-900 border border-sky-800 text-sky-200 text-xs font-bold whitespace-nowrap truncate">
                      {pt.lab} <span className="font-normal text-dim-400">{chipNum(partShowOf(g.center, null, pt))}</span>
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
    if (lg && lg.listOnly && !groups.some((x) => x.center === selectedGroup)) {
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
  if (selectedTier == null) {
    const g = groups.find(x => x.center === selectedGroup);
    const bayLbl = `B${groupLbl(selectedGroup, g)}`;   // 4.26-02: 묶음 이름 한 벌(전체 작업분)
    // #5 (V8.45): 자동 양하는 정상 작업(데크→홀드) 전제. 그 베이 데크가 남았으면 홀드 비활성 —
    //   커버 위 데크를 다 내려야 그 아래 홀드에 접근하기 때문. 커버 부분개방 등 예외 상황은 수동 몫(자동은 대처 못 함).
    //  4.81-01: 장 단위(g.deck)가 아니라 베이모드와 같은 해치 기준 — 자기 장에 데크가 없어도 같은 해치 이웃 장에 데크가 남았으면 홀드를 막는다.
    const deckGate = mode === 'discharge' && !!g ? holdDeckGateOf(g.center) : null;
    const deckFirstBlock = !!deckGate;
    //  5.85-03: 단추의 글만 확실한 수(20·40 합 = 그 수) · 선적 시프팅은 «시프팅 예정». 눌림(disabled)은 g 의 종전 수.
    const tierTitle = (name, { n, p }) => (n > 0 || !p ? <>{name} {n}개{p ? <> <span className="text-xs whitespace-nowrap">· 시프팅 예정 {p}</span></> : null}</> : `${name} 시프팅 예정 ${p}개`);
    const d = groupShow.deck, h = groupShow.hold;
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
                <span className="font-bold text-base">{tierTitle('🔵 데크', d)}</span>
                <span className="text-xs mono text-sky-300">20FT:{d.n - d.n40} / 40FT:{d.n40}</span>
              </div>
            </button>
            <button disabled={!g || g.hold === 0 || deckFirstBlock} onClick={() => setSelectedTier('hold')}
              className={`py-4 rounded-pill border text-left px-4 ${!g || g.hold === 0 || deckFirstBlock ? 'bg-ink-800/40 border-line text-dim-500' : 'bg-amber-950/40 border-amber-700 hover:bg-amber-900/50 text-amber-100'}`}>
              <div className="flex items-center justify-between">
                <span className="font-bold text-base">{tierTitle('🟠 홀드', h)}</span>
                <span className="text-xs mono text-amber-300">20FT:{h.n - h.n40} / 40FT:{h.n40}</span>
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
            <span className={`mono font-bold ${compact ? 'text-sm' : 'text-base'} ${_seal ? 'text-cyan-300' : _empty ? 'text-dim-300' : 'text-amber-400'}`}><SealNo c={c} fallback={_empty ? '엠티 · 실 없음' : '⚠ 미입력'} /></span>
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
  //  5.85-02 — 남은 수(remainCount 한 벌). ① «홀드 40 남음 (15/55 내림)» 은 머리에, ② 나눔 ③ 배 줄은 그 밑에. 베이모드(bayMini)·한 화면 틀은 머리가 없어 카드 위에 두 줄로 넣는다.
  const leftInfo = remainAt(selectedGroup, selectedTier);
  //  조각마다 줄바꿈을 막고 줄은 접히게 둔다 — 좁아도 숫자를 자르지 않는다
  const lineOf = (key, parts) => (
    <div key={key} className="flex flex-wrap gap-x-1 text-xs font-bold text-dim-100 leading-4" data-gw-left={key}>
      {parts.filter((p) => p.node).map((p) => <span key={p.k} className="whitespace-nowrap">{p.node}</span>)}
    </div>
  );
  const dotted = (t) => String(t || '').split(' · ').filter(Boolean).map((x, i) => ({ k: `s${i}`, node: `· ${x}` }));
  const shipParts = [{ k: 'ship', node: shipHeadOf(leftInfo) }, { k: 'par', node: doneTextOf(leftInfo.ship, mode) }, ...dotted(splitTextOf(leftInfo.ship, leftInfo.planShift))];
  const splitText = leftInfo.tier ? splitTextOf(leftInfo.tier) : '';
  //  withHead — 머리 줄이 따로 없는 베이모드는 첫 줄에 «홀드 40 남음 (…)» 까지
  const leftEl = (withHead) => (
    <div className="px-1" data-gw-left-box="1">
      {lineOf('tier', withHead
        ? [{ k: 'head', node: tierHeadOf(leftInfo, '') }, { k: 'par', node: leftInfo.tier ? doneTextOf(leftInfo.tier, mode) : '' }, ...dotted(splitText)]
        : splitText.split(' · ').filter(Boolean).map((x, i) => ({ k: `s${i}`, node: i ? `· ${x}` : x })))}
      {lineOf('ship', shipParts)}
    </div>
  );
  const headEl = (<>
      <div ref={gwHeadRef} style={{ scrollMarginTop: 'calc(var(--hdr-h, 52px) + var(--dock-h, 68px) + 12px)' }} className="flex items-center justify-between bg-ink-900 border border-line rounded-pill px-2 py-1.5">
        <button onClick={() => setSelectedGroup(null)} className="flex items-center gap-1 text-xs text-dim-300 hover:text-violet-300">
          <ChevronLeft className="w-4 h-4"/>베이 선택
        </button>
        {/* 4.26 — 머리는 «남은 수» 로만 말한다(설계 §4 — «B22 31/63» 처럼 묶음 전체 완료/합계를 섞은 숫자는 데크만 하는 중에 헷갈렸다). 남은 = 이 묶음·이 단(보류 포함) — 수석에게 보내는 활동 위치 «남은 N개» 와 같은 수. */}
        <div className="text-sm font-bold text-violet-300" data-gw-head="1">
          B{placeLabel(selectedGroup)} {leftInfo.tier ? `${tierHeadOf(leftInfo, '')} ${doneTextOf(leftInfo.tier, mode)}` : ''}
        </div>
        <button onClick={() => setVoiceOn(v => !v)} className="text-dim-300 hover:text-violet-300">
          {voiceOn ? <Volume2 className="w-4 h-4"/> : <VolumeX className="w-4 h-4"/>}
        </button>
      </div>
      <div className="h-1.5 bg-ink-800 rounded overflow-hidden">
        <div className="h-full bg-violet-600 transition-all" style={{ width: `${groupTotal ? (groupDone / groupTotal) * 100 : 0}%` }}/>
      </div>
      {leftEl(false)}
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
                <span className={cur ? 'font-normal text-violet-100' : 'font-normal text-dim-400'}>{cur ? `${selectedTier === 'deck' ? '데크' : selectedTier === 'hold' ? '홀드' : ''} ⇄` : chipNum((() => { const s = chipShowOf(g.center); return { n: s.dn + s.hn, p: s.dp + s.hp }; })())}</span>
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
                      {pt.lab} <span className={on ? 'font-normal text-sky-100' : 'font-normal text-dim-400'}>{on ? '먼저 ✓' : chipNum(partShowOf(g.center, selectedTier, pt))}</span>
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
                    <span className={`mono text-2xs text-sky-300 flex-1 text-center${hasSealMark(c) ? '' : ' truncate'}`}>실 <SealNo c={c} /></span>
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
                    <span className={`mono text-2xs text-sky-300 flex-1 text-center${hasSealMark(c) ? '' : ' truncate'}`}>실 <SealNo c={c} /></span>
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
                    <span className={`mono text-2xs text-sky-300 flex-1 text-center${hasSealMark(c) ? '' : ' truncate'}`}>실 <SealNo c={c} /></span>
                  <span className={`mono font-bold ${fixMatches.length > 1 ? 'text-rose-300' : 'text-dim-300'}`}>
                    {c._comp && <span className="mr-1 px-1 rounded bg-rose-800 text-rose-200 font-bold">⚠ 완료기록</span>}
                    {!inWorkTier(c) && <span className="mr-1 px-1 rounded bg-amber-800 text-amber-200 font-bold">⚠ 다른 베이</span>}
                    {c.bay ? `${parseInt(c.bay, 10)}-${c.row}-${c.tier}` : '자리 없음'}
                  </span>
                </button>
              ))}
              {fixQuery.length >= 3 && fixMatches.length === 0 && <div className="text-xxs text-dim-400 text-center">남은 작업분에 일치하는 컨이 없습니다.</div>}
              <KeyUnknownBox voyage={voyage} q={fixQuery} mode={mode} say={voiceOn} />{/* 5.64 */}
              {(<button onClick={() => { setFixOpen(false); setFixQuery(''); setFixPick(null); }} className="w-full text-xxs text-dim-300 py-1">닫기</button>)}{/* 5.73 새 화면은 판 머리의 «닫기» 하나 */}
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
                      <span className="mono text-2xs text-sky-300">실 <SealNo c={s.pick} /></span>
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
                    <span className={`mono text-2xs text-sky-300 flex-1 text-center${hasSealMark(c) ? '' : ' truncate'}`}>실 <SealNo c={c} /></span>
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
              {(<button onClick={closeFix} className="w-full text-xxs text-dim-300 py-1">닫기</button>)}{/* 5.73 새 화면은 판 머리의 «닫기» 하나 */}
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
                    <span className={`mono text-2xs text-sky-300 flex-1 text-center${hasSealMark(c) ? '' : ' truncate'}`}>실 <SealNo c={c} /></span>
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
          onSave={savePos}
          onSavePartner={savePosMate}
          onCompleteBoth={donePos}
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
  

  if (fs) return (
    <WorkFrame name="guide" onBack={() => { closeFix(); setHoldOpen(false); setSingleMode(false); setPosPick(false); setPosFor(null); setPosTwin(null); setPosMateCn(null); setSelectedTier(null); }}
      bar={<WorkBarInfo mode={mode} kind="auto" bayText={bayGroupText([...(groupBaysAll.get(selectedGroup) || [])], selectedGroup)} tier={selectedTier} remain={tierRemainConts.length} remainText={leftInfo.tier ? Object.values(shortLeftOf(leftInfo.tier)).filter(Boolean).join(' ') : null} />}
      top={<>{resumeBand}{P.pulled}{P.cards}{P.sealDup}{P.wt}{P.holdDue}{P.eseal}</>}
      action={P.action}
      bottom={<>
        {forkEl}{P.ex}{posPickEl}{voiceRateEl}{leftEl(true)}{/* 5.85-02: 나눔·배 줄은 아래 칸 — 위 칸에 두면 360 «크게» 에서 확인 단추가 밀린다(R43). 데크·홀드 수는 맨 위 한 줄에 있다 */}{/* 5.35: 소리·속도 단추를 변경 단추 줄 바로 아래로 — 끝까지 내리지 않아도 보인다(변경 단추가 아래 칸 맨 앞이라는 r43 기준은 그대로) */}{P.holdPanel}{P.xrayOut}{P.slotMode}{P.fix}{P.slotSwitch}{P.consec}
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
      {bayMini && !showCards && leftEl(true)}{/* 5.85-02: 베이모드는 남은 수가 아무 데도 없어 두 줄 — 카드가 있으면 카드 바로 위(아래 카드 줄)에 */}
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
              <div className="text-xxs text-dim-300 mt-1">이 베이 그룹에 남은 {leftWordOf(groupShow.all)}{groupLeft.held ? ` · 보류 ${groupLeft.held}대` : ''}{groupLeft.under ? ` · 보류 아래 ${groupLeft.under}대` : ''}{groupLeft.under ? ' — 위의 보류 컨을 풀거나 먼저 내리면 풀립니다' : ''}{groupLeft.other ? ` · ${selectedTier ? '다른 단' : '큐 밖'} ${leftWordOf(groupShow.other)}` : ''}</div>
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
              <div className="text-xxs text-dim-300">홀드 양하가 끝났습니다. 이 홀드에 {loadHoldHere.show.n > 0 || !loadHoldHere.show.p ? `실을 선적 ${loadHoldHere.show.n}대` : `시프팅 예정 ${loadHoldHere.show.p}대`}가 있어 해치커버를 닫지 않습니다.</div>
              <button type="button" onClick={goLoadHoldHere} data-load-hold-here="1"
                className="w-full py-3 rounded-pill bg-blue-700 hover:bg-blue-600 text-white font-bold text-sm">⚓ 이 홀드 바로 선적 ({leftWordOf(loadHoldHere.show)})</button>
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
          {!bayMini && P.pred}{bayMini && leftEl(true)}{P.pulled}{P.cards}{P.sealDup}{P.wt}{P.holdDue}{P.eseal}{P.action}{P.ex}{posPickEl}{P.slotBtn}{P.holdPanel}{P.xrayOut}{P.slotMode}{P.fix}{P.slotSwitch}{P.consec}{P.next}
        </>
      )}

      {unassignedEl}
      {!bayMini && manualEl}
      {modalsEl}
    </div>
  );
}
