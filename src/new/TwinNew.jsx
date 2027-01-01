// 트윈 조회창 — 새 그림(새 작업 화면): 앞·뒤 칸, 카드 두 장, 한 화면 틀. 판정·저장은 src/work/useTwin.js.
import React from 'react';
import { Search as SearchIcon, X, Check, Loader2, Link2 } from 'lucide-react';
import { canCompleteContainer } from '../utils.js';
import { isoToLabel, fmtPos } from '../utils.js';
import { loadingSlotOf, isSwapSlot } from '../utils.js';
import BigResultCard from '../components/BigResultCard.jsx';
import WorkFrame, { WorkBarInfo } from '../components/WorkFrame.jsx';
import { HOLD_REASONS } from '../utils.js';
import { KeyUnknownBox } from '../components/KeySlotNotice.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import CnText from '../components/CnText.jsx';
import { useManualTwinPicker } from '../work/useTwin.js';

export default function TwinNew({
  voyage, voyageKey, inspector, allContainers, workFilter, onOpenContainer, onManualMode, workGroup, workTier, slotSource, bayPairsIn, full, barInfo,
  onBack, onSwitchAuto, onSingleSearch, confirmState, q1, setQ1, c1, setC1, c2, setC2, setReplaced, twinBusy, stage, setStage, q2, setQ2, singleOnly,
  setSingleOnly, panel, setPanel, holdNote, setHoldNote, frontRef, backRef, r1, seqMode, autoMate, swapNoPair, r2, liveOf, is20, handleAfterComplete,
  handleCompleteBoth, replaceFront, replaceBack, handleTwinSaved, handleSwapTwin, handleSwapPos, holdTwin,
}) {
  if (full) {
    const isLoad = workFilter === 'loading';
    const verb = isLoad ? '선적' : '양하';
    const c1Is40 = !!c1 && !is20(c1);
    //  짝 후보 — 누르면 뒤 칸에(자동으로 넣지 않는다). 통과분은 짝이 못 된다(3.2-01 — 종전 길 setC2 와 같은 문지기 · 감사 하).
    const mate = (c1 && !c2 && !c1Is40 && !q2) ? (() => { const t = autoMate(c1); return t && canCompleteContainer(t, t._mode) ? t : null; })() : null;
    const ready = !!c1 && (c1Is40 || !!c2);
    const doneNow = (x) => { if (!x) return false; const live = allContainers.find((y) => y.cn === x.cn); return !live || !!live._comp; };
    const L1 = c1 ? { ...c1, ...(liveOf(c1) || {}), _comp: doneNow(c1) } : null;   // 감사 중-2: 지금 목록 값(XRAY 실번호 등)
    const L2 = (!singleOnly && !c1Is40 && c2) ? { ...c2, ...(liveOf(c2) || {}), _comp: doneNow(c2) } : null;
    const twin = !!(L1 && L2);
    const l4 = (x) => String((x && x.cn) || '');   // 5.34: 전체 번호
    const posTxt = (x) => (x ? (x.deckPos || (x.bay ? `${parseInt(x.bay, 10)}-${x.row}-${x.tier}` : '자리 없음')) : '');
    const bar = <WorkBarInfo mode={workFilter} kind="manual" bayText={barInfo && barInfo.bayText} tier={barInfo && barInfo.tier} remain={barInfo ? barInfo.remain : null} />;
    const exB = (key, text, onClick, on = false, tone = 'amber', disabled = false) => (
      <button key={key} data-twin-ex={key} onClick={onClick} disabled={twinBusy || disabled}
        className={`gw-ex flex-1 min-w-0 px-1 rounded-pill font-bold border truncate disabled:opacity-40 ${on
          ? (tone === 'rose' ? 'bg-rose-800 border-rose-500 text-white' : tone === 'sky' ? 'bg-sky-700 border-sky-500 text-white' : tone === 'orange' ? 'bg-orange-700 border-orange-500 text-white' : 'bg-amber-700 border-amber-500 text-white')
          : (tone === 'rose' ? 'bg-ink-800 border-line text-rose-300' : tone === 'sky' ? 'bg-ink-800 border-line text-sky-300' : tone === 'orange' ? 'bg-ink-800 border-line text-orange-300' : 'bg-ink-800 border-line text-amber-300')}`}>
        {text}
      </button>
    );
    const toggle = (k) => setPanel((v) => (v === k ? null : k));
    //  앞만·뒤만·둘 다 다름 = 그 칸을 비우고 조회창으로(다시 넣고 [확인]) — 다른 칸은 그대로 둔다.
    const reenter = (which) => {
      setStage('input'); setPanel(null); setSingleOnly(false);
      //  이미 확인한 쪽은 목록에서 빠졌으므로 남겨 두지 않는다(남기면 그 칸이 «컨테이너 없음» 으로 보인다) — 남은 한 대는 앞 칸에 넣고 «싱글 — 앞 한 대만».
      if (which !== 'back' || (L1 && L1._comp)) { setReplaced(false); setQ1(''); setC1(null); }
      if (which !== 'front' || (L2 && L2._comp)) { setQ2(''); setC2(null); }
    };
    const resetAll = () => { setReplaced(false); setQ1(''); setC1(null); setQ2(''); setC2(null); setStage('input'); setPanel(null); setSingleOnly(false); setHoldNote(''); };
    //  ⏸ 보류 — 자동 가이드 doHold 와 같은 저장(fbHoldContainers · 트윈은 두 대가 한 몸 · doneN = 그 모드 평택분 완료 수).
    const doHoldManual = (...args) => holdTwin(L1, L2, resetAll, ...args);
    const switchAuto = onSwitchAuto ? (
      <button onClick={onSwitchAuto} className="w-full py-2.5 rounded-pill font-bold text-sm bg-ink-800 text-dim-200 border border-line" data-twin-auto="1">🤖 자동 모드로 전환</button>
    ) : null;
    const notes = (
      <>
        {seqMode === 'allActual' && (
          <div className="bg-cyan-950/30 border border-cyan-800/50 rounded-pill px-2.5 py-1.5 text-xxs text-cyan-200 leading-snug">
            🔁 액츄얼 작업 — <b>자리는 계획대로</b> 찹니다. 다른 컨이 왔으면 <b>[앞만 다름·뒤만 다름]</b> 으로 온 컨 번호를 넣고{isLoad ? <>, 카드 자리가 실린 칸과 다르면 <b>📍 위치 틀림</b> 으로 실린 칸을 지정하세요.</> : ' 확인하세요.'}
          </div>
        )}
      </>
    );

    if (stage === 'cards' && L1) {
      const swapWarnAny = twin && [L1, L2].some((x) => x._mode === 'loading' && !x._comp && loadingSlotOf(x).kind === 'swapWarn');
      const needPos = isLoad && (swapWarnAny || (twin && swapNoPair) || (!twin && L1._mode === 'loading' && !L1._comp && loadingSlotOf(L1).kind === 'swapWarn'));
      const top = (
        <>
          {swapWarnAny ? (
            <div className="rounded-pill p-2 border bg-orange-950/40 border-orange-700/60 text-xxs font-bold text-orange-200">
              ⚠ 규격·풀엠티·항구가 다른 맞교환 컨({[L1, L2].filter((x) => x._mode === 'loading' && !x._comp && loadingSlotOf(x).kind === 'swapWarn').map((x) => l4(x)).join(' · ')})이 있어 앱이 자리를 정하지 않습니다 — 📍 위치 틀림으로 실린 칸을 지정하세요.
            </div>
          ) : (twin && swapNoPair) ? (
            <div className="rounded-pill p-2 border bg-orange-950/40 border-orange-700/60 text-xxs font-bold text-orange-200">
              ⚠ 앞 {l4(L1)}({fmtPos(L1)}) · 뒤 {l4(L2)}({fmtPos(L2)}) 는 한 트윈 칸이 아닙니다 — 맞교환 자리는 앱이 짐작한 칸입니다. 📍 위치 틀림 → 둘 다 로 실린 칸을 넣으세요.
            </div>
          ) : null}
          <BigResultCard ref={frontRef} look="work" voyage={voyage} voyagePhotos={voyage?.photos || null} c={L1} allContainers={allContainers}
            voyageKey={voyageKey} inspector={inspector}
            onOpen={() => onOpenContainer?.(c1)}
            onAfterComplete={handleAfterComplete}
            onReplace={replaceFront}
            autoTwin={L1._mode === 'loading' && !!L2} onTwinSaved={handleTwinSaved}
            workGroup={workGroup} workTier={workTier} twinPartner={L2 ? c2 : null} slotSource={slotSource} bayPairsIn={bayPairsIn}
            label={twin ? '앞' : ''} labelColor="amber" />
          {twin && (
            <div className="flex items-center gap-2 px-2">
              <div className="flex-1 border-t border-line"/>
              <div className="text-2xs text-dim-400 font-bold flex items-center gap-1"><Link2 className="w-3 h-3"/>트윈 짝꿍</div>
              <button onClick={handleSwapPos} disabled={twinBusy}
                className="text-2xs font-bold px-2 py-0.5 rounded bg-indigo-800 hover:bg-indigo-700 text-indigo-100 disabled:opacity-50 flex items-center gap-1">⇅ 앞뒤 맞교환</button>
              <div className="flex-1 border-t border-line"/>
            </div>
          )}
          {twin && (
            <BigResultCard ref={backRef} look="work" voyage={voyage} voyagePhotos={voyage?.photos || null} c={L2} allContainers={allContainers}
              voyageKey={voyageKey} inspector={inspector}
              onOpen={() => onOpenContainer?.(c2)}
              onAfterComplete={handleAfterComplete}
              onReplace={replaceBack}
              workGroup={workGroup} workTier={workTier} twinPartner={c1} slotSource={slotSource} bayPairsIn={bayPairsIn}
              label="뒤" labelColor="cyan" />
          )}
        </>
      );
      const action = needPos ? (
        <button onClick={() => (twin ? setPanel('pos') : frontRef.current?.openPos({ twin: false }))} disabled={twinBusy}
          className="gw-go w-full rounded-pill font-bold bg-orange-700 hover:bg-orange-600 disabled:opacity-50 text-white flex items-center justify-center gap-2">📍 실린 칸 지정 — 위치 틀림</button>
      ) : twin ? (
        <button onClick={handleCompleteBoth} disabled={twinBusy || (L1._comp && L2._comp)}
          className="gw-go w-full rounded-pill font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white flex items-center justify-center gap-2" data-twin-go="both">
          {twinBusy ? <Loader2 className="w-5 h-5 animate-spin"/> : <Check className="w-6 h-6"/>}트윈 한 번에 {verb}확인
        </button>
      ) : (
        <button onClick={() => frontRef.current?.complete()} disabled={twinBusy}
          className={`gw-go w-full rounded-pill font-bold disabled:opacity-50 text-white flex items-center justify-center gap-2 ${L1._comp ? 'bg-rose-800 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-500'}`} data-twin-go="one">
          <Check className="w-6 h-6"/>{L1._comp ? `${verb}확인 취소` : `${verb}확인`}
        </button>
      );
      const lastBtn = isLoad
        ? exB('pos', '📍 위치 틀림', () => (twin ? toggle('pos') : frontRef.current?.openPos({ twin: false })), panel === 'pos', 'orange')
        : exB('missing', '🚫 배에 없음', () => (twin ? toggle('missing') : frontRef.current?.missing()), panel === 'missing', 'rose');
      const bottom = (
        <>
          <ConfirmModal {...confirmState} />
          {twin ? (
            <div className="space-y-1.5" data-twin-exrow="twin">
              <div className="flex gap-1.5">
                {exB('front', '앞만 다름', () => reenter('front'))}
                {exB('back', '뒤만 다름', () => reenter('back'))}
                {exB('both', '둘 다 다름', () => reenter('both'))}
              </div>
              <div className="flex gap-1.5">
                {exB('single', '싱글로 한 대씩', () => toggle('single'), panel === 'single', 'sky')}
                {exB('hold', '⏸ 보류', () => toggle('hold'), panel === 'hold', 'rose')}
                {lastBtn}
              </div>
            </div>
          ) : (
            <div className="flex gap-1.5" data-twin-exrow="single">
              {exB('front', '번호 다름', () => reenter('both'))}
              {exB('hold', '⏸ 보류', () => toggle('hold'), panel === 'hold', 'rose')}
              {lastBtn}
            </div>
          )}
          {panel === 'single' && twin && (
            <div className="bg-ink-900 border border-sky-700 rounded-xl p-2.5 space-y-2" data-twin-panel="single">
              <div className="text-xxs text-sky-300 font-bold">싱글 — 한 대씩. 온 쪽을 누르면 그 한 대만 {verb}확인되고 남은 한 대는 카드에 남습니다</div>
              {[['front', L1, frontRef], ['back', L2, backRef]].map(([k, x, rf]) => (
                <button key={k} onClick={() => rf.current?.complete()} disabled={twinBusy || x._comp}
                  className="w-full py-3 rounded-pill font-bold text-sm bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-white flex items-center justify-between px-4">
                  <span>{k === 'front' ? '앞' : '뒤'} <span className="mono">{l4(x)}</span>{x._comp ? ' ✓' : ''}</span>
                  <span className="mono text-xxs opacity-80">{posTxt(x)}</span>
                  <span>{x._comp ? '완료됨' : '이것만 확인'}</span>
                </button>
              ))}
            </div>
          )}
          {panel === 'hold' && (
            <div className="bg-ink-900 border border-rose-800 rounded-xl p-2.5 space-y-2" data-twin-panel="hold">
              <div className="text-xxs text-rose-300 font-bold">⏸ 지금 {verb} 불가 — 왜 못 합니까? (기록에 남습니다 — 완료로는 안 셉니다. 고르면 조회창으로)</div>
              {HOLD_REASONS.map((r) => (
                <button key={r} onClick={() => doHoldManual(r)} disabled={twinBusy}
                  className="w-full py-2.5 rounded-pill font-bold text-sm bg-ink-800 hover:bg-rose-800 disabled:opacity-50 text-dim-100">{r}</button>
              ))}
              <div className="flex gap-2">
                <input value={holdNote} onChange={(e) => setHoldNote(e.target.value)} placeholder="직접 적기"
                  className="flex-1 bg-ink-800 border border-line rounded px-2 py-2 text-sm text-dim-100"/>
                <button onClick={() => doHoldManual(holdNote.trim())} disabled={twinBusy || !holdNote.trim()}
                  className="px-3 rounded-pill text-sm font-bold bg-rose-800 disabled:opacity-40 text-white">보류</button>
              </div>
            </div>
          )}
          {panel === 'pos' && twin && (
            <div className="bg-ink-900 border border-orange-700 rounded-xl p-2 space-y-1.5" data-twin-panel="pos">
              <div className="text-xs font-black text-orange-300">📍 어느 컨의 자리가 틀렸습니까? — 고르면 위치 수정 창(베이 → 칸)이 열리고, 칸을 고르면 그 자리로 {verb}확인합니다</div>
              <div className="flex gap-1.5">
                {exB('posFront', <span className="whitespace-normal leading-tight" style={{ fontSize: "12px" }}>{`앞 ${l4(L1)}`}</span>, () => { setPanel(null); frontRef.current?.openPos({ twin: false }); }, false, 'orange', L1._comp)}
                {exB('posBack', <span className="whitespace-normal leading-tight" style={{ fontSize: "12px" }}>{`뒤 ${l4(L2)}`}</span>, () => { setPanel(null); backRef.current?.openPos({ twin: false }); }, false, 'orange', L2._comp)}
                {exB('posBoth', '둘 다', () => { setPanel(null); frontRef.current?.openPos({ twin: true }); }, false, 'orange', L1._comp || L2._comp)}
              </div>
            </div>
          )}
          {panel === 'missing' && twin && (
            <div className="bg-ink-900 border border-rose-800 rounded-xl p-2 space-y-1.5" data-twin-panel="missing">
              <div className="text-xs font-black text-rose-300">🚫 선박에 없는 컨은? (누락으로 기록하고 완료합니다)</div>
              <div className="flex gap-1.5">
                {exB('missFront', <span className="whitespace-normal leading-tight" style={{ fontSize: "12px" }}>{`앞 ${l4(L1)}`}</span>, () => { setPanel(null); frontRef.current?.missing(); }, false, 'rose', L1._comp)}
                {exB('missBack', <span className="whitespace-normal leading-tight" style={{ fontSize: "12px" }}>{`뒤 ${l4(L2)}`}</span>, () => { setPanel(null); backRef.current?.missing(); }, false, 'rose', L2._comp)}
              </div>
            </div>
          )}
          {switchAuto}
          {notes}
        </>
      );
      return <WorkFrame name="manual-cards" onBack={() => { setStage('input'); setPanel(null); }} bar={bar} top={top} action={action} bottom={bottom} />;
    }

    //  조회창 단계 — 앞·뒤 칸 · 두 칸 다 잡히면(40피트는 앞만) [확인] 이 켜진다.
    const cand = (list, pick) => list.length > 1 && (
      <div className="mt-2 text-xxs text-amber-400 text-center">
        {list.length}개 일치 — 정확히 입력 또는 선택:
        <div className="flex flex-wrap gap-1 mt-1 justify-center">
          {list.slice(0, 8).map((x) => (
            <button key={x.cn} onClick={() => pick(x)} className="bg-ink-800 hover:bg-ink-750 px-2 py-0.5 rounded text-2xs mono text-amber-300">
              <CnText className="text-dim-100" cn={x.cn}/><span className="ml-1 text-3xs text-rose-300 font-black">{posTxt(x)}</span>
            </button>
          ))}
        </div>
      </div>
    );
    const okLine = (x) => x && (
      <div className="mt-2 text-xs text-emerald-300 font-bold text-center" data-twin-ok={x.cn}>✓ <span className="mono"><CnText className="text-dim-100" cn={x.cn}/></span> · 계획 <span className="mono">{posTxt(x)}</span> · {x.tp || isoToLabel(x.iso) || ''} {String(x.fe || '').toUpperCase() === 'E' ? 'EMPTY' : 'FULL'}</div>
    );
    const box = (lab, tone, val, setVal, onClear, extra, disabled = false) => (
      <div className={`bg-ink-900 border ${tone === 'amber' ? 'border-amber-700/40' : 'border-cyan-700/40'} rounded-pill p-3`} data-twin-box={lab}>
        <div className={`text-2xs font-bold mb-2 flex items-center gap-1 ${tone === 'amber' ? 'text-amber-400' : 'text-cyan-400'}`}>
          <span className={`${tone === 'amber' ? 'bg-amber-700 text-amber-50' : 'bg-cyan-700 text-cyan-50'} px-1.5 py-0.5 rounded text-2xs font-black`}>{lab}</span>
          {lab} 컨테이너 — 끝4자리{disabled ? ' (40피트 — 뒤 없음)' : ''}
        </div>
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dim-400"/>
          <input type="text" value={val} disabled={disabled}
            onChange={(e) => setVal(e.target.value.toUpperCase())}
            placeholder="끝 4자리" inputMode="numeric" autoComplete="off"
            className={`w-full pl-9 pr-10 py-3 bg-ink-800 border ${tone === 'amber' ? 'border-amber-700/40 text-amber-200 focus:border-amber-500' : 'border-cyan-700/40 text-cyan-200 focus:border-cyan-500'} rounded text-2xl font-black mono text-center tracking-widest focus:outline-none disabled:opacity-40`}/>
          {val && <button onClick={onClear} className="absolute right-2 top-1/2 -translate-y-1/2"><X className="w-5 h-5 text-dim-400"/></button>}
        </div>
        {extra}
      </div>
    );
    const top = (
      <>
        {box('앞', 'amber', q1, (v) => { setReplaced(false); setQ1(v); }, () => { setReplaced(false); setQ1(''); setC1(null); },
          <>
            {q1.length >= 2 && r1.length === 0 && <div className="mt-2 text-xxs text-red-400 text-center font-bold">⚠ 컨테이너 없음</div>}
            <KeyUnknownBox voyage={voyage} q={q1} mode={workFilter} say className="mt-1.5" />{/* 5.64 */}
            {cand(r1, (x) => setC1(x))}
            {okLine(c1)}
          </>)}
        {box('뒤', 'cyan', q2, (v) => setQ2(v), () => { setQ2(''); setC2(null); },
          <>
            {q2.length >= 2 && r2.length === 0 && <div className="mt-2 text-xxs text-red-400 text-center font-bold">⚠ 컨테이너 없음</div>}
            <KeyUnknownBox voyage={voyage} q={q2} mode={workFilter} say className="mt-1.5" />{/* 5.64 */}
            {cand(r2, (x) => setC2(x))}
            {okLine(c2)}
            {mate && (
              <button onClick={() => setQ2(mate.cn)} className="mt-2 w-full py-2 rounded-pill border border-cyan-600 bg-cyan-950 text-cyan-200 text-sm font-black" data-twin-mate={mate.cn}>
                짝 후보 <span className="mono">{l4(mate)}</span> · <span className="mono">{posTxt(mate)}</span> — 누르면 넣기
              </button>
            )}
            {c1 && !c2 && !c1Is40 && isSwapSlot(c1) && !autoMate(c1) && <div className="mt-2 text-2xs text-orange-300">앞 컨 {l4(c1)} 은 맞교환 자리({fmtPos(c1)} · 계획 {loadingSlotOf(c1).plan})라 뒤 컨을 앱이 정하지 않습니다 — 같이 실린 뒤 컨 끝 4자리를 넣으세요.</div>}
          </>, c1Is40)}
        <div className="text-xxs text-dim-400 text-center">두 칸을 다 넣고 [확인]을 누르면 카드 두 장 화면으로 넘어갑니다. 40피트는 앞 칸만 넣으면 됩니다.</div>
      </>
    );
    const action = (
      <button onClick={() => { if (!ready) return; setSingleOnly(false); setPanel(null); setStage('cards'); }} disabled={!ready}
        className={`gw-go w-full rounded-pill font-bold flex items-center justify-center gap-2 ${ready ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-ink-800 text-dim-500 border border-line'}`} data-twin-go="next">
        <Check className="w-6 h-6"/>{!c1 ? '앞 번호를 넣으세요' : (c1Is40 ? '확인 — 카드로' : (c2 ? '확인 — 카드 두 장으로' : '뒤 번호를 넣으세요'))}
      </button>
    );
    const bottom = (
      <>
        <ConfirmModal {...confirmState} />
        <button onClick={() => { if (!c1 || c1Is40) return; setSingleOnly(true); setPanel(null); setStage('cards'); }} disabled={!c1 || c1Is40}
          className="gw-ex w-full rounded-pill font-bold border bg-ink-800 border-line text-sky-300 disabled:opacity-40" data-twin-ex="singleOnly">싱글 — 앞 한 대만 (짝 없음)</button>
        {onSingleSearch && (
          <button onClick={onSingleSearch} className="w-full py-2.5 rounded-pill font-bold text-sm bg-ink-800 text-dim-200 border border-line">🎤 싱글 조회 화면으로</button>
        )}
        {switchAuto}
        {notes}
        {onManualMode && (
          <button onClick={onManualMode} className="w-full py-2 rounded-pill text-xxs bg-ink-800 border border-line text-dim-300">계획에 없는 칸에 실렸습니다 — 위치 지정 방식으로</button>
        )}
      </>
    );
    return <WorkFrame name="manual-input" onBack={() => { if (onBack) onBack(); }} bar={bar} top={top} action={action} bottom={bottom} />;
  }

  return (
    <>
      <ConfirmModal {...confirmState} />
      <div className="bg-blue-950/30 border border-blue-800/40 rounded-pill p-2 text-xs text-blue-300 text-center">
        🚛 트윈: 앞 컨 입력 → EDI 베이 분석으로 짝꿍 자동 추천
        <div className="text-2xs text-blue-400/70 mt-0.5">완료된 컨은 짝 후보 제외 · 통로 사이 단독 베이는 짝 없음</div>
      </div>

      {/* TallyOne 1.55: 액츄얼 항차에서 주 경로는 **번호 수정**이다 — 자리는 계획대로 전부 찬다. */}
      {seqMode === 'allActual' && (
        <div className="bg-cyan-950/30 border border-cyan-800/50 rounded-pill px-2.5 py-1.5 text-xxs text-cyan-200 leading-snug">
          🔁 액츄얼 작업 — <b>자리는 계획대로</b> 찹니다. 다른 컨이 왔으면 카드의 <b>[컨테이너 번호 수정 (다른 컨이 옴)]</b> 을 쓰세요.
        </div>
      )}

      <div className="bg-ink-900 border border-amber-700/40 rounded-pill p-3">
        <div className="text-2xs text-amber-400 font-bold mb-2 flex items-center gap-1">
          <span className="bg-amber-700 text-amber-50 px-1.5 py-0.5 rounded text-2xs font-black">앞</span>
          앞 컨테이너 — 끝4자리
        </div>
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dim-400"/>
          <input type="text" value={q1}
            onChange={e => { setReplaced(false); setQ1(e.target.value.toUpperCase()); }}
            placeholder="끝 4자리 또는 컨번호"
            inputMode="numeric" autoComplete="off"
            className="w-full pl-9 pr-10 py-3 bg-ink-800 border border-amber-700/40 rounded text-2xl font-black mono text-amber-200 text-center tracking-widest focus:outline-none focus:border-amber-500"/>
          {q1 && <button onClick={() => { setReplaced(false); setQ1(''); setC1(null); setC2(null); }} className="absolute right-2 top-1/2 -translate-y-1/2"><X className="w-5 h-5 text-dim-400"/></button>}
        </div>
        {q1.length >= 2 && r1.length === 0 && <div className="mt-2 text-xxs text-red-400 text-center font-bold">⚠ 컨테이너 없음</div>}
        <KeyUnknownBox voyage={voyage} q={q1} mode={workFilter} say className="mt-1.5" />{/* 5.64 */}
        {r1.length > 1 && (
          <div className="mt-2 text-xxs text-amber-400 text-center">
            {r1.length}개 일치 — 정확히 입력 또는 선택:
            <div className="flex flex-wrap gap-1 mt-1 justify-center">
              {r1.slice(0, 8).map(c => (
                <button key={c.cn} onClick={() => { setC1(c); setC2(autoMate(c)); }}
                  className="bg-ink-800 hover:bg-ink-750 px-2 py-0.5 rounded text-2xs mono text-amber-300">
                  <CnText className="text-dim-100" cn={c.cn}/>{/* 3.3-01: 자리까지 보여야 고른다 */}
                  <span className="ml-1 text-3xs text-rose-300 font-black">{c.deckPos || (c.bay ? `${parseInt(c.bay, 10)}-${c.row}-${c.tier}` : '자리 없음')}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* TallyOne 1.46: 트윈 확인 버튼을 **카드 위로** 올린다 (검수사 지적 2026-08-11).
          원인 원문 — *"그이유가 버튼 위치입니다. 맨밑에 있을 것입니다 '두 컨테이너 동시 선적' 비슷하게.
          그게 안보이면 그냥 선적을 누릅니다."*
          종전에는 앞 카드·뒤 카드 두 장을 지나 맨 아래에 있어서 스크롤하지 않으면 안 보였다.
          각 카드 안에는 개별 「선적확인」이 있으므로, 검수원은 먼저 보이는 그것을 누르고
          **앞 컨만 기록되고 뒤 컨은 미배정으로 떠돌았다**(실측: 5881 완료 / 짝 5755 자리·완료 모두 없음). */}
      {c1 && c2 && [c1, c2].some((x) => x && x._mode === 'loading' && !x._comp && loadingSlotOf(x).kind === 'swapWarn') ? (
        <div className="rounded-pill p-2 border bg-orange-950/40 border-orange-700/60 text-xxs font-bold text-orange-200">
          ⚠ 규격·풀엠티·항구가 다른 맞교환 컨({[c1, c2].filter((x) => x && x._mode === 'loading' && !x._comp && loadingSlotOf(x).kind === 'swapWarn').map((x) => x.cn).join(' · ')})이 있어 앱이 자리를 정하지 않습니다 — 그 카드의 [실린 칸 지정] 으로 실린 칸을 넣으세요.
        </div>
      ) : swapNoPair ? (
        <div className="rounded-pill p-2 border bg-orange-950/40 border-orange-700/60 text-xxs font-bold text-orange-200">
          ⚠ 앞 {c1.cn}({fmtPos(c1)}) · 뒤 {c2.cn}({fmtPos(c2)}) 는 한 트윈 칸이 아닙니다 — 맞교환 자리는 앱이 짐작한 칸입니다. 앞 카드의 «📍 위치 지정» 으로 실린 칸을 넣으세요(뒤는 짝 칸으로 같이 들어갑니다).
        </div>
      ) : c1 && c2 && (
        <button onClick={handleCompleteBoth} disabled={twinBusy}
          className="w-full py-3 rounded-pill font-bold text-base bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white flex items-center justify-center gap-2">
          <Link2 className="w-5 h-5"/>
          {twinBusy ? '처리 중…' : (c1._mode === 'discharge' ? '트윈 한 번에 양하확인 (두 대)' : '트윈 한 번에 선적확인 (두 대)')}
        </button>
      )}

      {c1 && (
        <BigResultCard voyage={voyage} voyagePhotos={voyage?.photos || null} c={c1} allContainers={allContainers}
          voyageKey={voyageKey} inspector={inspector}
          onOpen={() => onOpenContainer?.(c1)}
          onAfterComplete={handleAfterComplete}
          onReplace={replaceFront}
          autoTwin={c1._mode === 'loading'} onTwinSaved={handleTwinSaved}
          workGroup={workGroup} workTier={workTier} twinPartner={c2} slotSource={slotSource} bayPairsIn={bayPairsIn}
          label="앞" labelColor="amber"
        />
      )}

      {/* 짝꿍 표시 / 수정 */}
      {c1 && (
        <div className="flex items-center gap-2 px-2">
          <div className="flex-1 border-t border-line"/>
          <div className="text-2xs text-dim-400 font-bold flex items-center gap-1">
            <Link2 className="w-3 h-3"/>트윈 짝꿍
          </div>
          <div className="flex-1 border-t border-line"/>
        </div>
      )}

      {c1 && c2 && (
        <BigResultCard voyage={voyage} voyagePhotos={voyage?.photos || null} c={c2} allContainers={allContainers}
          voyageKey={voyageKey} inspector={inspector}
          onOpen={() => onOpenContainer?.(c2)}
          onAfterComplete={handleAfterComplete}
          onReplace={replaceBack}
          workGroup={workGroup} workTier={workTier} twinPartner={c1} slotSource={slotSource} bayPairsIn={bayPairsIn}
          label={c2._replaced ? '뒤 (실제 온 컨)' : '뒤 (자동)'} labelColor="cyan"
        />
      )}

      {c1 && !c2 && (
        <ManualTwinPicker allContainers={allContainers} c1={c1} onPick={setC2}
          note={isSwapSlot(c1) && !autoMate(c1) ? `앞 컨 ${c1.cn} 은 맞교환 자리(${fmtPos(c1)} · 계획 ${loadingSlotOf(c1).plan})라 뒤 컨을 앱이 정하지 않습니다 — 같이 실린 뒤 컨 끝 4자리를 넣으세요.` : ''}/>
      )}

      {c1 && c2 && (
        <button onClick={handleSwapTwin} className="w-full text-xs text-dim-300 hover:text-amber-300 py-2 bg-ink-900 rounded">
          뒤 컨 짝꿍 변경 (수동 선택)
        </button>
      )}

      {c1 && c2 && (
        <button onClick={handleSwapPos} disabled={twinBusy}
          className="w-full text-xs font-bold text-indigo-100 py-2 bg-indigo-800 hover:bg-indigo-700 disabled:opacity-50 rounded flex items-center justify-center gap-1">
          ⇅ 앞뒤 맞교환
        </button>
      )}

      {/* V9.49: 선적에서 계획에 없는 칸에 실렸을 때 — 두 컨을 직접 묶어 자리를 새로 정하는 방식.
          ── TallyOne 1.55: 종전 문구 「실제 자리가 플랜과 다릅니다」는 **액츄얼에서 오도한다** —
          액츄얼에서 다른 것은 자리가 아니라 번호다(검수사 확정 2026-08-12). 예외 경로로 접어 둔다. */}
      {onManualMode && (
        <details className="bg-ink-800 border border-line-strong rounded-pill">
          {/* 1.56-05: 위치 지정임이 먼저 보이게 + 버튼처럼 (검수사 지적 2026-08-12 밤) */}
          <summary className="px-3 py-2.5 text-sm2 font-bold text-dim-100 cursor-pointer select-none hover:bg-ink-750 rounded-pill">📍 위치 지정 — 계획에 없는 칸에 실렸을 때 <span className="text-dim-300 font-normal">▼ 눌러서 열기</span></summary>
          <div className="px-3 pb-3 pt-1 space-y-2">
            <div className="text-2xs text-dim-400 leading-snug">
              번호가 다른 컨이 온 것이라면 이 길이 아닙니다 — 위 카드의 <b className="text-cyan-300">[컨테이너 번호 수정]</b> 을 쓰세요.
            </div>
            <button onClick={onManualMode}
              className="w-full text-xxs text-dim-200 hover:text-amber-300 py-2 bg-ink-800 border border-line rounded">
              계획에 없는 칸에 실렸습니다 — 위치 지정 방식으로
            </button>
          </div>
        </details>
      )}
    </>
  );
}


function ManualTwinPicker({ allContainers, c1, onPick, note = '' }) {
  const { q, setQ, matches } = useManualTwinPicker({ allContainers, c1, onPick, note });
  return (
    <div className="bg-ink-900 border border-cyan-700/40 rounded-pill p-3">
      <div className="text-2xs text-cyan-400 font-bold mb-2 flex items-center gap-1">
        <span className="bg-cyan-700 text-cyan-50 px-1.5 py-0.5 rounded text-2xs font-black">뒤</span>
        {note || '짝꿍 자동 못 찾음 — 수동 입력'}
      </div>
      <div className="relative">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dim-400"/>
        <input type="text" value={q}
          onChange={e => setQ(e.target.value.toUpperCase())}
          placeholder="끝 4자리"
          inputMode="numeric" autoComplete="off"
          className="w-full pl-9 pr-3 py-3 bg-ink-800 border border-cyan-700/40 rounded text-2xl font-black mono text-cyan-200 text-center tracking-widest focus:outline-none focus:border-cyan-500"/>
      </div>
      {matches.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {matches.map(c => (
            <button key={c.cn} onClick={() => onPick(c)}
              className="bg-ink-800 hover:bg-ink-750 px-2 py-1 rounded text-xxs mono text-cyan-300">
              <CnText className="text-dim-100" cn={c.cn}/>
            </button>
          ))}
        </div>
      )}
      {q.length >= 2 && matches.length === 0 && (
        <div className="mt-2 text-xxs text-red-400 text-center">컨테이너 없음</div>
      )}
    </div>
  );
}
