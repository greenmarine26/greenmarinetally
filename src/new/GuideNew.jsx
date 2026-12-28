// 자동 가이드 — 새 그림(새 작업 화면). 판정·저장은 src/work/useGuide.js 한 벌, 몸은 src/work2/Work2Body.jsx.
import CnText from '../components/CnText.jsx';
import React from 'react';
import { Volume2, VolumeX, AlertTriangle } from 'lucide-react';
import { NUM_INPUT_PROPS } from '../inputUtils.js';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { workOrderText, ORDER_PREF_KEYS, ORDER_PREF_LABEL, LOAD_ORDER_LABEL, LOAD_ORDER_KEYS } from '../workOrder.js';
import Work2Body from '../work2/Work2Body.jsx';
import EsealVoiceBar from '../components/EsealVoiceBar.jsx';
import { KeyUnknownBox } from '../components/KeySlotNotice.jsx';
import { setCnRateStep, CN_RATES } from '../voice.js';
import { confirmTapLocked } from '../utils.js';
import SealNo, { hasSealMark } from '../components/SealNo.jsx';
import { inspectionSealOf } from '../utils.js';
import { HOLD_REASONS } from '../utils.js';
import { loadingSlotOf } from '../utils.js';
import PositionEditModal from '../components/PositionEditModal.jsx';
import { PREF_LABEL } from '../work/useGuide.js';

export function GuideNew({ voyage, voyageKey, inspector, allContainers, onOpenContainer, onPlaceUnassigned, compact, hatchAuto, listOnlyN, w2, w2Extra, mode, keyInfo, berthGuess, berthSide, equip, equipStep, pickEquip, wo, mo, rowFrom, orderPrefs, modeKo, orderOpen, setOrderOpen, selectedGroup, selectedTier, setSelectedTier, streamPref, bayFirst, bfList, bfLabel, fixOpen, setFixOpen, slotMode, setSlotMode, fixQuery, setFixQuery, fixQuery2, setFixQuery2, fixPickFront, setFixPickFront, fixPick, setFixPick, fixPickBack, setFixPickBack, fixSide, setFixSide, hatchCloseDone, hatchBusy, pendingHatch, busy, resumeCns, setResumeCns, pulledBay, setPulledBay, pulled, setPulled, holdOpen, setHoldOpen, holdNote, setHoldNote, holdList, setHoldList, singleMode, setSingleMode, voiceOn, setVoiceOn, rateStep, setRateStep, editSealCn, setEditSealCn, confirmedAtRef, sealVal, setSealVal, editXCn, setEditXCn, xVal, setXVal, xEVal, setXEVal, confirmState, hatchCountEl, saveSeal, saveXSeal, isoPickOf, savePickIso, pickBerth, pickRow, pickPref, pickLoadOrder, resetWorkOrder, changeBerth, remaining, bayPairs, groupCenterOf, holdDeckGateOf, isHatchDoneSaved, groups, pickGroups, groupLbl, splitOf, goBay, pickGroup, HOLD_LONG_MS, held, heldSplit, doneN, holdDue, holdGroupOf, queue, card, availCards, forkChips, twinSingleChips, sealDupWarn, twinWtWarn, markOf, groupDone, groupLeft, tierRemainConts, lastSpokenRef, xraySealMissing, posFor, setPosFor, singlePosRef, posPick, setPosPick, posTwin, setPosTwin, setPosMateCn, warnOf, handleConfirm, handleConfirmOne, doHold, doRelease, releaseOther, otherBayNote, inWorkTier, fixMatches, fixMatches2, unassigned, unassignedTaken, showUnassigned, setShowUnassigned, ownPause, resumeMissing, deckDonePromptD, coverInfo, holdWorkedD, loadingHereOf, loadHoldHere, loadNextD, goLoadHoldHere, holdDonePrompt, hatchBundle, handleConfirmWithHatch, closeThenDeck, openThenHold, closeHoldD, pickedToOtherSlot, releaseBayFirst, pickBayFirst, pinPref, clearPref, unpull, swapTwinPos, handleFixPick, applySinglePick, handleTwinFixApply, savePos, savePosMate, donePos, closeFix, remainAt, chipShowOf, groupShow }) {
  if (mode !== 'discharge' && mode !== 'loading') return null;

  // ── 설정 칩 바: 장비·접안·베이 — 항상 표시, 탭하면 변경 ──


  //  ★ 4.09 — «양하 순서» 창. 기사의 작업 방법을 호기별로 정한다(검수사 «장비 기사의 작업 방법이 틀려서 입니다»).
  //  ★ 5.32 — 선적도 같은 창(로우 → 묶음(선적만) → 먼저 할 것 → 기본으로). 칸 순서·칩 순서는 두 모드가 같다.
  //    고르는 즉시 저장하고(다시 누르면 해제) 같은 호기를 쓰는 모든 화면·미르가 같은 순서를 따른다. 번호 = 우선순위(먼저 누른 것이 먼저).
  const orderSheet = () => (
    <div className="bg-ink-900 border-2 border-teal-700 rounded-pill p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div className="text-sm font-bold text-teal-300" data-gw-order-sheet={mode}>{modeKo} 순서 — {equip || '호기 미지정'}</div>
        {/* 5.73 새 화면은 판 머리의 «닫기» 하나 */}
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
  

  // ── 2단계: 접안 방향 결정 (확인 후 저장 — 오선택 방지) ──
  

  // 5.61 — ⑤ 작업 시작 탭(i.compact 아님) 끝 4자리 조회 칸. 입력칸·결과 줄 모두 터치 높이 48px 이상.
  //   결과를 누르면 컨 상세만 연다(onOpenContainer) — 완료·수정을 자동으로 하지 않는다.

  // ── 3단계: 베이 그룹 결정 ──
  

  // ── 5.29-01: 리스트만 선적의 빈 베이 — 이 묶음에 좌표 있는 남은 컨이 없으면 단 고르기·예측 카드 대신 빈 칸 넣기 안내 ──
  {
    
  }

  // ── 3.5단계: 작업 단(홀드/데크) 선택 (V7.99-8 메모6) ──
  //   검수사가 누른 단이 ① 수석에게 작업 위치 전달 ② 큐를 그 단만 표시 ③ 다른컨 수정 후보를 그 단으로 좁힘.
  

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
  //  ★ 4.09 — 순서 한 줄(폰 베이뷰 포함). 누르면 순서 창이 열린다.
  //  ★ 5.32 — 양하·선적 같은 줄·같은 자리(종전 선적은 «선적 순서» 칩 두 개였다). 선적 묶음은 창 안에서 고른다.
  //  ★ 5.03 건9 — 베이모드(bayMini)도 «육상부터/해상부터» 를 바로 고른다. 한 줄 칩 둘 + ⚙(부류 조건은 orderSheet 재사용). 선택값은 pickRow → 호기별 workOrder → buildGuidedQueue 의 rowFrom 으로 큐 정렬에 반영된다.
  //  ★ 5.32 — 선적도 같은 [육상부터][해상부터][⚙](종전 선적은 [도착항 묶음][로우 순서]). 선적 묶음을 바꿨으면 ⚙ 앞에 짧게 보인다.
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
  const P = showCards ? {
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
              {/* 5.73 새 화면은 판 머리의 «닫기» 하나 */}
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
              {/* 5.73 새 화면은 판 머리의 «닫기» 하나 */}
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


  //  5.73 — 새 작업 화면: 그림만 갈린다. 아래 값·함수는 모두 지금 화면이 쓰는 그것이다(설계 1-8). 훅은 모두 이 위에 있다.
  //  2단 컴 — 늘 펴 두는 «다음 예정 넷». P.next 는 베이뷰(compact)에서 접히므로 컴의 빈 아래 칸에 쓰는 사본이다(누르면 그 컨이 위 카드로 — bringFront 그대로).
  const nextWide = w2?.isWide && showCards && queue.length > 1 ? (
    <div className="bg-ink-900 border border-line rounded-pill p-2" data-gw-next="1">
      <div className="text-xs text-dim-300 font-bold mb-1">다음 예정</div>
      {queue.slice(1, 5).map((q, i) => {
        const _np = mode === 'loading' && loadingSlotOf(q.main).kind === 'swapWarn' ? '자리 미정' : `${parseInt(q.main.bay, 10)}-${q.main.row}-${q.main.tier}`;
        return (
          <button key={q.main.cn} onClick={() => bringFront(q)} disabled={busy || dueOnCard}
            data-gw-next-cn={q.main.cn} data-gw-next-twin={q.twin ? q.twin.cn : ''} data-gw-next-pos={_np}
            className="w-full min-h-[48px] flex items-center gap-2 px-1 text-left border-b border-line last:border-0 hover:bg-ink-850 disabled:opacity-50">
            <span className="text-xs text-dim-400 w-6 shrink-0">{groupDone + 2 + i}.</span>
            <span className="mono text-sm text-dim-200 flex-1 min-w-0"><CnText cn={q.main.cn} where="line" />{q.twin ? <>{' '}<span className="block">+{q.twin.cn}</span></> : null}</span>
            <span className="mono text-xs text-dim-300 shrink-0">{_np}{q.single ? ' 싱글' : ''}</span>
          </button>
        );
      })}
    </div>
  ) : null;
  return <Work2Body vm={{
    w2, w2Extra, mode, equip, inspector, voyage, voyageKey, allContainers, keyInfo,
    equipStep, berthSide, berthGuess, pickGroups, groups, selectedGroup, selectedTier, remaining, unassigned, listOnlyN, card, availCards,
    deckDonePromptD, holdDonePrompt, holdWorkedD, hatchCloseDone, isHatchDoneSaved, hatchAuto, loadNextD, loadHoldHere, coverInfo, groupLeft, heldSplit, groupDone, tierRemainConts, doneN, hatchBundle,
    confirmedAtRef, loadBayHere: () => loadingHereOf(true).bay ?? loadingHereOf(false).bay,
    busy: busy || hatchBusy || !!pendingHatch, singleMode, fixOpen, fixPick, fixPickFront, fixPickBack, pulledOn, pulledBay, ownPause, resumeMissing, sealDupWarn, twinWtWarn,
    bayFirstLab: bayFirst != null ? bfBandLab : '', streamPref, prefLabel: PREF_LABEL[streamPref], rowFrom, nCond: orderPrefs.length,
    groupCenterOf, holdDeckGateOf, markOf, xraySealMissing, warnOf, otherBayNote, isoPickOf, remainAt, chipShowOf, groupShow,
    fn: {
      handleConfirm, handleConfirmWithHatch, handleConfirmOne, applySinglePick, handleTwinFixApply, openCardXray, openFix, closeFix, setHoldOpen, setSingleMode, swapTwinPos, unpull, releaseBayFirst,
      openThenHold, closeThenDeck, closeHoldD, goLoadHoldHere, setSelectedTier, pickGroup, pickBerth, pickEquip, otherSlot: pickedToOtherSlot, openContainer: (c) => onOpenContainer?.(c), openOrder: () => setOrderOpen(true),
    },
    modalsEl,
    //  판에 옮겨 그릴 것 — 지금 화면의 그 요소다(두 벌로 적지 않는다). 열고 닫는 state 도 지금 것.
    sheet: {
      orderOpen, holdOpen, posPick, slotMode, fixSide, editXCn, editSealCn,
      els: { next: nextWide, fix: P?.fix || null, slot: P?.slotMode || null, hold: P?.holdPanel || null, order: orderOpen ? <>{forkEl}{orderSheet()}</> : null, pos: posPickEl, held: heldEl, unassigned: unassignedEl, voice: voiceRateEl,
        xray: editXCn ? xrayEditRow([card?.main, card?.twin].find((y) => y && y.cn === editXCn) || allContainers.find((y) => y.cn === editXCn && y._mode === mode) || { cn: editXCn }) : null,
        seal: editSealCn && card ? sealEditRow([card.main, card.twin].find((y) => y && y.cn === editSealCn) || { cn: editSealCn }) : null },
      fn: { setOrderOpen, setPosPick, setHoldOpen, setHoldNote, setSlotMode, setFixQuery, setFixPick, setEditXCn, setXVal, setXEVal, setEditSealCn, setSealVal, setShowUnassigned, setHoldList,
        openSealEdit, savePickIso, changeBerth, goBayPart: goBay, splitOf, groupLbl, pickBayFirst, bfList, setPosForMain: () => { closeFix(); setHoldOpen(false); if (card) setPosFor(card.main); }, openPosWrong },
    },
    esealEl: <EsealVoiceBar voyage={voyage} voyageKey={voyageKey} inspector={inspector} card={card} mode={mode} voiceOn={voiceOn} />,
  }} />;


}
