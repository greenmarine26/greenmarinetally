// X-RAY 봉인 새 화면 — 번호 넣기(뒤 세 자리)와 현장에서 봉인 두 단계. 자료·판정·저장·출력은 src/xray/useXray.js 의 한 벌을 넘겨받아 쓰고 여기서는 그리기와 손놀림만 한다.
import useIsWide from '../useIsWide.js';
import React, { useEffect, useReducer, useRef, useState } from 'react';
import { ChevronLeft, ChevronDown, ChevronUp, Printer } from 'lucide-react';
import { xraySealCheckOf } from '../utils.js';
import { partnerChoices, setPartnerName, setPartnerName2 } from '../workerPrint.jsx';
import CnText, { CnInline } from '../components/CnText.jsx';
import { subscribeXraySaves, xraySaveOf, xrayUnsavedCount, queueXraySave, reconcileXraySaves, xrayShownNum, xrayWhoName, xrayFillOf, setXrayFill } from '../xray/xraySaves.js';

const SIX = /^\d{6}$/;
//  전각 글자는 반각으로, 띄어쓰기와 줄표는 없앤다(붙여넣기·자판 추천·받아쓰기).
//  서버가 영어로 거절한 까닭은 우리말로(원문은 xraySaves 가 console.warn 에 남긴다).
const whyKo = (m) => (/permission.?denied/i.test(m) ? '저장 권한이 막혔습니다' : /[가-힣]/.test(m) ? m : '저장하지 못했습니다');
const plain = (v) => String(v).normalize('NFKC').replace(/[\s\-\u2010-\u2015\u2212\u30fc]/g, '');
const BTN = 'rounded-[14px] font-bold disabled:opacity-40';
const PLAIN = `${BTN} bg-ink-800 border border-line-strong text-dim-100`;
const MAIN = `${BTN} bg-purple-800 border border-purple-500 text-white`;
const FIELD = 'bg-ink-800 border rounded-[10px] mono font-bold text-dim-100 outline-none focus:border-purple-500 disabled:opacity-50';

//  숫자 자판이 올라오면 보이는 높이가 준다 — 그 높이에 화면을 맞추고 치던 줄을 다시 가운데로.
function useVisibleBox() {
  const [box, setBox] = useState(null);
  useEffect(() => {
    const v = typeof window !== 'undefined' ? window.visualViewport : null;
    if (!v) return undefined;
    let t = null;
    const on = () => {
      setBox({ h: v.height, top: v.offsetTop });
      clearTimeout(t);
      t = setTimeout(() => {
        const a = document.activeElement;
        if (a && a.getAttribute && a.getAttribute('data-x2-field') && a.scrollIntoView) a.scrollIntoView({ block: 'center' });
      }, 60);
    };
    on();
    v.addEventListener('resize', on); v.addEventListener('scroll', on);
    return () => { clearTimeout(t); v.removeEventListener('resize', on); v.removeEventListener('scroll', on); };
  }, []);
  return box;
}

function Sheet({ type, title, children }) {
  return (
    <div className="absolute inset-0 z-20 bg-ink-950/80 flex items-end justify-center" data-x2-sheet={type}>
      <div className="w-full max-h-[85%] overflow-y-auto bg-ink-900 border-t-2 border-line-strong rounded-t-[18px] p-3 space-y-2" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)' }}>
        <div className="text-base font-bold text-dim-100">{title}</div>
        {children}
      </div>
    </div>
  );
}

//  이름 고르기 + 이름 치기 — 봉인자 고치기와 «봉인한 사람» 이 함께 쓴다.
function NamePick({ names, current, onPick }) {
  const [typed, setTyped] = useState('');
  const t = typed.trim();
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-3 gap-2 max-h-[34vh] overflow-y-auto">
        {names.map((nm) => (
          <button key={nm} type="button" onClick={() => onPick(nm)} aria-pressed={current === nm}
            className={`${current === nm ? MAIN : PLAIN} h-12 px-1 text-sm truncate`}>{nm}</button>
        ))}
      </div>
      <div className="flex gap-2">
        <input value={typed} onChange={(e) => setTyped(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && t) onPick(t); }}
          placeholder="이름 치기" aria-label="이름 치기" className={`${FIELD} border-line-strong flex-1 min-w-0 h-12 px-3 text-base`} />
        <button type="button" disabled={!t} onClick={() => onPick(t)} className={`${MAIN} h-12 px-3 text-sm whitespace-nowrap`}>이 이름으로</button>
      </div>
      {!t && <div className="text-2xs text-dim-400">위에서 고르거나 이름을 치십시오.</div>}
    </div>
  );
}

export default function Xray2(p) {
  const {
    voyageKey, mode, info, head, rows, shown, rowsRef, counts, kinds, kindFilter, setKindFilter, q, setQ, sealedCount, pages, printList, writeXray,
    canEdit, viewOnly, exec, inspector, myName, partner, setPartner, partner2, setPartner2, restRows, mineCount, bulk, setBulk, onRestClick, registerRest,
    sealerChoices, mrnBlock, icBlock, onOpenContainer, onBack, posOf,
  } = p;
  const [tick, redraw] = useReducer((x) => x + 1, 0);
  useEffect(() => { const off = subscribeXraySaves(redraw); redraw(); return off; }, []);
  useEffect(() => { reconcileXraySaves(voyageKey, rows); }, [rows, voyageKey, tick]);
  const [stage, setStage] = useState('num');          // 'num' 번호 넣기 · 'seal' 현장에서 봉인
  const [sealBy, setSealBy] = useState('');           // «봉인한 사람» — 비어 있으면 로그인한 사람(화면을 나갔다 오면 되돌아온다)
  const [sheet, setSheet] = useState(null);           // { type: 'del'|'who'|'person'|'partner'|'prefix', cn }
  const [open, setOpen] = useState(false);            // 접힌 «서류 머리»
  const wide = useIsWide();                           // 컴 — 두 칸(왼쪽 컨 줄 · 오른쪽 서류 머리)
  //  치는 중인 칸은 한 곳뿐이다. blur 와 Enter 가 같은 순간에 오므로 ref 가 먼저다.
  const editRef = useRef(null);
  const [edit, setEditState] = useState(null);        // { cn, mode: 'tail'|'full', start, text, prefix }
  const setEdit = (v) => { editRef.current = v; setEditState(v); };
  const partial = useRef({});                         // 덜 친 칸 — { cn: { mode, text, prefix, base } } (저장하지 않는다)
  const fields = useRef({});
  const goto = useRef('');
  const box = useVisibleBox();

  const me = myName;
  const person = sealBy || me;
  const view = (r) => {
    const j = xraySaveOf(voyageKey, r.cn);
    if (!j) return { num: r.cSeal, sealer: r.sealer, job: null };
    const o = j.who && !j.who.failed && j.status === 'saving' ? j.who.opt : null;
    return {
      num: xrayShownNum(j, r.cSeal),
      sealer: o ? xrayWhoName(j.who) : r.sealer,
      job: j,
    };
  };
  const ck = xraySealCheckOf(rows.map((r) => ({ cn: r.cn, seal: view(r).num })));
  const fill = xrayFillOf(voyageKey) || ck.major || '515';

  const lockWhy = mode !== 'discharge' ? 'X-RAY 봉인은 양하에서 넣습니다.'
    : !canEdit ? '항차가 정해지지 않아 고칠 수 없습니다.'
    : exec ? '임원진은 보기·출력만 됩니다.'
    : viewOnly ? '조회만으로 들어와 있어 고칠 수 없습니다. 작업자로 다시 들어오십시오.'
    : '';
  const locked = !!lockWhy || bulk.run;

  const save = (cn, part) => {
    if (locked) return;
    const r = rowsRef.current.find((x) => x.cn === cn);
    if (!r) return;
    const req = { vk: voyageKey, cn, eseal: r.eseal || '', cur: r.cSeal, curSealer: r.sealer, by: me, ...part };
    queueXraySave(req, (seal, eseal, sealerOpt) => writeXray(cn, seal, eseal, sealerOpt),
      () => rowsRef.current.find((y) => y.cn === cn));
  };

  const commit = (cn) => {
    const ed = editRef.current;
    if (!ed || ed.cn !== cn) return;
    setEdit(null);
    if (ed.text === ed.start) {
      //  덜 친 글자를 «515» 로 통째 칸에 옮겼다가 그대로 나온 것 — 버리지 않고 까닭 글을 다시 남긴다.
      if (ed.short) { partial.current[cn] = ed.short; redraw(); }
      return;
    }
    delete partial.current[cn];
    const r = rowsRef.current.find((x) => x.cn === cn);
    if (!r || locked) return;
    const v = view(r);
    const raw = ed.text.trim();
    if (!raw) {
      if (!v.num) return;
      if (v.sealer) setSheet({ type: 'del', cn });
      else save(cn, { num: '' });
      return;
    }
    const t = plain(raw).toUpperCase();
    let why = '';
    if (ed.mode === 'tail') {
      if (!/^\d+$/.test(t)) why = '숫자만 칩니다';
      else if (t.length < 3) why = '세 자리를 다 치십시오';
      else if (t.length > 3 && t.length !== 6) why = '세 자리만 치십시오';
    } else if (!/^[A-Z0-9]+$/.test(t)) why = '영문과 숫자만 칩니다';
    else if (t === ed.prefix || t.length < 4) why = '네 자 이상 치십시오';
    if (why) { partial.current[cn] = { mode: ed.mode, text: ed.text, prefix: ed.prefix, base: r.cSeal, why }; redraw(); return; }
    const val = ed.mode === 'tail' && t.length === 3 ? ed.prefix + t : t;
    if (val !== v.num) save(cn, { num: val });
  };
  const flush = () => { if (editRef.current) commit(editRef.current.cn); };
  const cancelEdit = (cn, el) => { setEdit(null); delete partial.current[cn]; if (el) el.blur(); redraw(); };

  const focusNext = (cn) => {
    const i = shown.findIndex((x) => x.cn === cn);
    const next = [...shown.slice(i + 1), ...shown.slice(0, Math.max(i, 0))].find((x) => !view(x).num && !partial.current[x.cn]);
    const el = next && fields.current[next.cn];
    if (el) el.focus();
    else if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  };
  const onFocus = (e, cn, m, text, prefix) => {
    const el = e.target;
    if (!editRef.current || editRef.current.cn !== cn || editRef.current.mode !== m) setEdit({ cn, mode: m, start: text, text, prefix });
    const at = el.value;
    setTimeout(() => {
      if (document.activeElement !== el) return;
      if (el.value === at) el.select();   // 그 사이 이미 친 글자가 있으면 고르지 않는다(다음 글자가 덮는다)
      if (el.scrollIntoView) el.scrollIntoView({ block: 'center' });
    }, 0);
  };
  const openFull = (cn, num) => {
    if (locked) return;
    flush();
    const pt = partial.current[cn];
    const text = !pt ? num : pt.mode === 'full' ? pt.text : num || pt.prefix + pt.text;
    delete partial.current[cn];
    setEdit({ cn, mode: 'full', start: text, text, prefix: fill, short: pt });
  };
  const changeStage = (s) => {
    flush();
    if (!bulk.run && (bulk.msg || bulk.ask)) setBulk({ run: false, ask: false, msg: '' });
    setStage(s);
  };
  useEffect(() => {
    if (stage !== 'num' || !goto.current) return;
    const el = fields.current[goto.current];
    goto.current = '';
    if (el) el.focus();
  }, [stage]);

  //  [봉인함] 을 누른 사람과 지금 로그인한 사람이 다르면 그 이름으로 저장할지 묻는다.
  const retry = (cn) => {
    const j = xraySaveOf(voyageKey, cn);
    if (j && j.who && j.who.opt.register === true && j.who.by !== me) { flush(); setSheet({ type: 'again', cn, by: j.who.by }); return; }
    save(cn, { retry: true });
  };
  const sealRow = (cn) => save(cn, { sealerOpt: person === me ? { register: true } : { sealer: person } });

  const numbered = rows.filter((r) => { const v = view(r); return v.num && !(v.job && v.job.num && v.job.num.failed); }).length;
  const unsaved = xrayUnsavedCount(voyageKey);
  const filterLabel = kindFilter ? `${kindFilter}만 ${shown.length}대` : q.trim() ? `찾은 ${shown.length}대만` : '';
  const title = `${info.vsl || head.name || ''} ${head.voy || ''}`.trim();
  const noTarget = mode !== 'discharge' && !rows.length;
  const noNum = rows.length - numbered;
  const allDone = !!rows.length && (stage === 'num' ? !noNum : sealedCount === rows.length && !noNum && !unsaved);
  const guide = noTarget ? '' : lockWhy || (!rows.length ? ''
    : stage === 'num'
      ? (allDone ? '다 넣었습니다. 봉인한 뒤 옆 칸에서 한 번씩 누르십시오.' : `뒤 세 자리만 칩니다. 앞이 다르면 ${fill}를 눌러 통째로 칩니다.`)
      : allDone ? '모두 봉인했습니다. 이제 출력물이 사무실 제출용입니다.'
      : noNum ? `번호 없는 ${noNum}대가 있습니다.${sealedCount === rows.length ? '' : ' 봉인할 때마다 누릅니다. 다 하기 전 출력물은 인계용입니다.'}`
      : '봉인할 때마다 누릅니다. 다 하기 전 출력물은 인계용입니다.');
  const issues = ck.issues
    ? `실 확인 ${ck.issues}대 — ${[ck.dup.length ? `중복 ${ck.dup.length}건` : '', ck.prefix.length ? `앞 세 자리 다름 ${ck.prefix.length}대` : '', ck.digits.length ? `자릿수 확인 ${ck.digits.length}대` : ''].filter(Boolean).join(' · ')}`
    : '';
  const mrnBad = !!rows.length && (!head.mrn || !!head.mrnConflict);
  const byPerson = Object.entries(rows.reduce((m, r) => { if (r.sealer) m[r.sealer] = (m[r.sealer] || 0) + 1; return m; }, {}));
  const restTargets = restRows.filter((r) => !xraySaveOf(voyageKey, r.cn));   // 일괄(registerRest)이 실제로 등록하는 것 — 저장이 안 된 컨은 뺀다
  const restWhy = !rows.length ? '' : lockWhy ? '' : bulk.run ? '등록 중입니다.' : restTargets.length ? ''
    : restRows.length ? '남은 컨은 저장이 안 된 것뿐입니다. [다시] 를 먼저 누르십시오.' : '번호가 있고 봉인자가 없는 컨이 없습니다.';

  const restButton = (who, testid, fallback) => (
    <button type="button" {...{ [testid]: '1' }} disabled={locked || bulk.ask || !restTargets.length}
      onClick={() => { flush(); if (who) onRestClick(who); else setSheet({ type: 'partner' }); }}
      className={`${PLAIN} min-h-[52px] px-2 text-sm leading-tight break-keep`}>
      {who ? `남은 ${restTargets.length}대는 ${who} 몫` : fallback}
    </button>
  );

  const numberField = (r, v) => {
    const pt = partial.current[r.cn] && partial.current[r.cn].base === r.cSeal ? partial.current[r.cn] : null;
    const ed = edit && edit.cn === r.cn ? edit : null;
    const kind = ed ? ed.mode : pt ? pt.mode : v.num && !SIX.test(v.num) ? 'whole' : 'tail';
    const flagged = !!ck.byCn[r.cn] || !!pt || !!(v.job && v.job.status === 'fail');
    const isNext = r.cn === nextEmpty;
    const tone = flagged ? 'border-red-500' : isNext ? 'border-purple-500 bg-purple-500/15' : 'border-line-strong';
    const ref = (el) => { if (el) fields.current[r.cn] = el; else delete fields.current[r.cn]; };
    const keys = (e) => {
      if (e.key === 'Enter') { e.preventDefault(); commit(r.cn); e.target.blur(); }
      if (e.key === 'Escape') cancelEdit(r.cn, e.target);
    };
    if (kind === 'full') {
      const val = ed ? ed.text : pt ? pt.text : v.num;
      return (
        <input ref={ref} data-x2-full="1" data-x2-field="1" aria-label={`${r.cn} 번호 전체`} placeholder="번호 전체" autoFocus={!!ed} disabled={locked}
          autoCapitalize="characters" autoComplete="off" spellCheck={false} enterKeyHint="done"
          value={val} onFocus={(e) => onFocus(e, r.cn, 'full', val, ed ? ed.prefix : fill)}
          onChange={(e) => { const cur = editRef.current; if (cur && cur.cn === r.cn) setEdit({ ...cur, text: e.target.value.toUpperCase() }); }}
          onKeyDown={keys} onBlur={() => commit(r.cn)}
          className={`${FIELD} ${tone} w-[136px] h-[52px] px-2 text-center text-base`} />
      );
    }
    if (kind === 'whole') {
      return (
        <button type="button" ref={ref} data-x2-whole="1" disabled={locked} onClick={() => openFull(r.cn, v.num)}
          className={`${FIELD} ${tone} w-[136px] h-[52px] px-1 text-base truncate`}>{v.num}</button>
      );
    }
    const prefix = ed ? ed.prefix : pt ? pt.prefix : SIX.test(v.num) ? v.num.slice(0, 3) : fill;
    const val = ed ? ed.text : pt ? pt.text : v.num.slice(3);
    return (
      <div className={`flex items-center h-[52px] rounded-[10px] border ${tone}`}>
        <button type="button" data-x2-prefix="1" disabled={locked} aria-label={`${r.cn} 번호 전체 치기`}
          onClick={() => openFull(r.cn, v.num || (val ? prefix + val : ''))}
          className="h-full w-[52px] mono underline text-dim-300 text-[calc(var(--fs-lg)+2px)] disabled:opacity-50">{prefix}</button>
        <input ref={ref} data-x2-tail="1" data-x2-field="1" aria-label={`${r.cn} 뒤 세 자리`} placeholder="···" disabled={locked}
          type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" enterKeyHint="next"
          value={val}
          onFocus={(e) => onFocus(e, r.cn, 'tail', val, prefix)}
          onClick={(e) => e.target.select()}
          onChange={(e) => {
            //  친 글자는 말없이 자르지 않는다. 세 자(앞서 넘친 적 없이)거나 한 번에 들어온 여섯 자리면 저장하고 다음 칸으로.
            const raw = e.target.value;
            const t = /^\d*$/.test(plain(raw)) ? plain(raw) : raw;
            const cur = editRef.current && editRef.current.cn === r.cn ? editRef.current : { cn: r.cn, mode: 'tail', start: val, prefix };
            const over = cur.text.length > 3;
            setEdit({ ...cur, text: t });
            if (/^\d{6}$/.test(t) || (/^\d{3}$/.test(t) && !over)) { commit(r.cn); focusNext(r.cn); }
          }}
          onKeyDown={keys} onBlur={() => commit(r.cn)}
          className="h-full w-[58px] bg-transparent mono font-bold text-center text-[calc(var(--fs-lg)+4px)] text-dim-100 outline-none rounded-r-[10px] focus:bg-purple-500/20 disabled:opacity-50" />
      </div>
    );
  };
  const nextEmpty = stage === 'num' && !locked ? (shown.find((r) => !view(r).num) || {}).cn : '';

  const sealSide = (r, v) => (
    <div className="flex items-center gap-2 tx-lg:gap-1 shrink-0">
      {v.num
        ? <span className={`mono font-bold text-base ${ck.byCn[r.cn] ? 'text-rose-300' : 'text-dim-100'}`}>{v.num}</span>
        : <button type="button" data-x2-goto="1" onClick={() => { goto.current = r.cn; changeStage('num'); }} className="h-11 px-1 text-xs underline text-dim-300 whitespace-nowrap">번호 없음</button>}
      {v.sealer
        ? <button type="button" data-x2-name-btn="1" disabled={locked} onClick={() => setSheet({ type: 'who', cn: r.cn })}
            className={`${BTN} w-[92px] tx-lg:w-[76px] h-[52px] px-1 text-sm truncate bg-emerald-500/20 border border-emerald-500 text-emerald-300`}>{v.sealer}</button>
        : <button type="button" data-x2-seal-btn="1" disabled={locked || !v.num} onClick={() => sealRow(r.cn)}
            title={!v.num ? '번호를 먼저 넣으십시오' : ''}
            className={`w-[92px] tx-lg:w-[76px] h-[52px] text-sm leading-tight ${v.num ? MAIN : PLAIN}`}>
            봉인함{!v.num && <span className="block text-3xs font-normal">번호 먼저</span>}
          </button>}
    </div>
  );

  const note = (r, v) => {
    const j = v.job;
    if (j && j.status === 'fail') {
      return (
        <div data-x2-note="1" className="text-xs text-rose-300 font-bold">
          <div className="flex items-center gap-2">
            <span className="min-w-0 flex-1">저장 안 됨 · {[j.num ? j.num.val || '번호 지우기' : '', j.who ? (j.who.opt.register === false ? '봉인 안 함' : `봉인자 ${xrayWhoName(j.who)}`) : ''].filter(Boolean).join(' · ')}</span>
            <button type="button" data-x2-retry="1" disabled={locked} onClick={() => retry(r.cn)} className="shrink-0 h-11 min-w-[48px] px-2 rounded-full border border-red-500 text-rose-300 disabled:opacity-40">다시</button>
          </div>
          {!!j.msg && <span className="block font-normal line-clamp-2">{whyKo(j.msg)}</span>}
        </div>
      );
    }
    const pt = partial.current[r.cn] && partial.current[r.cn].base === r.cSeal ? partial.current[r.cn] : null;
    if (pt && stage === 'num') return <div data-x2-note="1" className="text-xs text-rose-300 font-bold">{pt.why}</div>;
    const c = ck.byCn[r.cn];
    if (c) {
      const words = [c.dup.length ? '앞에서 쓴 번호입니다' : '', c.prefix ? '앞 세 자리가 다릅니다' : '', c.digits ? '자릿수가 다릅니다' : ''].filter(Boolean);
      return <div data-x2-note="1" className="text-xs text-rose-300 font-bold">{words.join(' · ')}</div>;
    }
    return (
      <div data-x2-note="1" className={`text-xs text-dim-300 ${stage === 'num' ? 'truncate' : 'break-words'}`}>
        {posOf(r) ? <span className="mono">{posOf(r)}</span> : <span className="text-rose-400">위치 미상</span>}
        {stage === 'num' ? ` · ${r.kind || '구분 없음'}` : <> · <span className="mono">{r.seal || '—'}</span></>}
        {j && j.status === 'saving' ? ' · 저장 중' : ''}
      </div>
    );
  };

  //  숫자 자판이 올라온 채 번호를 칠 때는 아래 단추를 잠시 접는다 — 줄이 한 대만 보이면 다음 칸을 못 본다.
  //  누르는 동안(pointerdown ~ click)에는 접힌 채로 둔다 — 칸에서 나가며 단추가 되돌아와 첫 누름을 덮지 않게.
  const typingNow = !!edit && !!box && box.h < 560;
  const [held, setHeld] = useState(null);
  const holdTimer = useRef(null);
  useEffect(() => () => clearTimeout(holdTimer.current), []);
  const hold = () => { clearTimeout(holdTimer.current); setHeld((h) => (h === null ? typingNow : h)); };
  const release = (ms) => { clearTimeout(holdTimer.current); holdTimer.current = setTimeout(() => setHeld(null), ms); };
  const typing = held === null ? typingNow : held;
  const target = sheet && sheet.cn ? rows.find((r) => r.cn === sheet.cn) : null;
  const close = () => setSheet(null);

  //  «서류 머리 · 검수예정 목록» 한 벌 — 폰은 아래 접힌 칸, 컴(1024 이상)은 오른쪽 칸에 늘 편다
  const foldBody = (
    <>
              <div className="flex flex-wrap gap-1.5">
                {[{ k: '', t: 'X-RAY 대상', n: counts._all }, ...kinds.map((x) => ({ k: x.k, t: x.k, n: counts[x.k] || 0 }))].map((x) => (
                  <button key={x.k || 'all'} type="button" data-x2-kind={x.k || 'all'} aria-pressed={kindFilter === x.k} onClick={() => setKindFilter(x.k)}
                    className={`${kindFilter === x.k ? MAIN : PLAIN} h-11 px-3 text-sm`}>{x.t}<span className="mono ml-1.5">{x.n}</span></button>
                ))}
              </div>
              {mrnBlock}
              {icBlock}
    </>
  );

  return (
    <div className="fixed left-0 right-0 z-[45] bg-ink-950 text-dim-100 flex justify-center" data-x2-root="1"
      style={{ top: box ? box.top : 0, height: box ? box.h : '100dvh', paddingTop: 'env(safe-area-inset-top, 0px)' }}>
      <style>{`[data-x2-root] .x2-cn .cn-l{color:rgb(var(--act));}`}</style>
      <div className={wide ? 'relative w-full max-w-[960px] h-full flex' : 'relative w-full max-w-[480px] h-full'}>
      <div className={wide ? 'h-full overflow-y-auto flex flex-col flex-1 min-w-0' : 'h-full overflow-y-auto flex flex-col'} data-x2-scroll="1"
        onPointerDownCapture={hold} onPointerUpCapture={() => release(700)} onPointerCancelCapture={() => release(0)} onClickCapture={() => release(0)}>
        <div className="h-14 shrink-0 sticky top-0 z-10 flex items-center gap-1.5 px-2 border-b border-line bg-ink-900">
          <button type="button" data-x2-back="1" aria-label="뒤로" onClick={() => { flush(); if (onBack) onBack(); }} disabled={!onBack}
            title={!onBack ? '여기서는 돌아갈 화면이 없습니다' : ''} className="w-11 h-11 shrink-0 flex items-center justify-center text-dim-100 disabled:opacity-30">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="flex-1 min-w-0 leading-tight">
            <div className="text-xl font-black truncate">X-RAY {rows.length}대</div>
            <div className="text-xs text-dim-300 truncate">{title}</div>
          </div>
          {!!unsaved && <div data-x2-unsaved="1" className="shrink-0 text-xs font-bold text-rose-300 text-right leading-tight">저장 안 된{' '}<br />{unsaved}대</div>}
          <button type="button" data-x2-print="1" disabled={!shown.length} onClick={() => { flush(); printList(); }}
            title={!shown.length ? '출력할 컨이 없습니다' : ''}
            className={`${BTN} shrink-0 h-11 px-3 bg-amber-500 text-ink-950 flex items-center gap-1.5`}>
            <Printer className="w-4 h-4" />
            <span className="text-sm leading-tight whitespace-nowrap">출력{pages > 1 ? ` (${pages}장)` : ''}{filterLabel && <span className="block text-3xs">{filterLabel}</span>}</span>
          </button>
        </div>

        {noTarget ? (
          <div className="flex-1 flex items-center justify-center px-6 text-center text-sm text-dim-300">X-RAY 목록은 양하에서 봅니다.</div>
        ) : (<>
          <div className="shrink-0 grid grid-cols-2 gap-2 px-3 pt-2">
            {[['num', '번호 넣기', numbered], ['seal', '현장에서 봉인', sealedCount]].map(([k, t, done]) => (
              <button key={k} type="button" data-x2-step={k} aria-pressed={stage === k} onClick={() => changeStage(k)}
                className={`${stage === k ? MAIN : PLAIN} h-14 leading-tight`}>
                <span className="block text-sm">{t}</span><span className="block text-base mono">{done} / {rows.length}</span>
              </button>
            ))}
          </div>

          <div className="shrink-0 px-3 py-1.5 max-h-28 overflow-y-auto text-sm leading-snug space-y-0.5" data-x2-guide="1">
            {!!bulk.msg && <div className="text-emerald-300 font-bold"><CnInline text={bulk.msg} /></div>}
            {!!issues && !lockWhy && <div className="text-rose-300 font-bold">{issues}</div>}
            {!!guide && (!issues || !!lockWhy) && <div className={lockWhy ? 'text-amber-300 font-bold' : 'text-dim-300'}>{guide}</div>}
          </div>

          {(rows.length >= 8 || !!q) && (
            <div className="shrink-0 px-3 pb-1.5">
              <div className="relative">
                <input data-x2-search="1" value={q} onChange={(e) => setQ(e.target.value)} placeholder="컨번호 끝 네 자리 · 선사 씰" aria-label="찾기"
                  className={`${FIELD} border-line-strong w-full h-11 pl-3 pr-11 text-sm`} />
                {!!q && <button type="button" data-x2-search-clear="1" aria-label="찾기 지우기" onClick={() => setQ('')} className="absolute right-0 top-0 w-11 h-11 text-dim-300">✕</button>}
              </div>
            </div>
          )}

          <div className="flex-1 min-h-[76px] overflow-y-auto mx-3 border border-line-strong rounded-[14px] bg-ink-900" data-x2-rows="1">
            {shown.map((r) => {
              const v = view(r);
              return (
                <div key={r.cn} data-x2-row={r.cn} className="min-h-[72px] flex items-center gap-2 px-2.5 py-1 border-b border-line last:border-b-0">
                  <div className="flex-1 min-w-0">
                    <button type="button" data-x2-cn="1" onClick={() => onOpenContainer && onOpenContainer(r.cn)} aria-label={`${r.cn} 상세`}
                      className="flex items-center h-11 text-left text-lg mono font-bold leading-tight whitespace-nowrap">
                      <CnText cn={r.cn} className="x2-cn" />
                    </button>
                    {note(r, v)}
                  </div>
                  {stage === 'num' ? <div className="shrink-0">{numberField(r, v)}</div> : sealSide(r, v)}
                </div>
              );
            })}
            {!shown.length && (
              <div className="px-4 py-10 text-center text-sm text-dim-300">
                {rows.length ? '찾는 컨이 없습니다. 찾기 칸이나 구분을 지우십시오.' : '세관 X-RAY 목록이 없습니다 — 업로드 탭에서 「검수업체컨테이너목록조회」 파일을 올려 주세요.'}
              </div>
            )}
          </div>

          <div className={`shrink-0 px-3 pt-2 space-y-1 ${typing ? 'hidden' : ''}`} data-x2-bottom="1">
            {stage === 'num' ? (
              <button type="button" data-x2-prefix-all="1" disabled={locked || !rows.length} onClick={() => { flush(); setSheet({ type: 'prefix' }); }}
                className={`${PLAIN} w-full h-12 text-sm`}>앞자리 {fill} 모두 바꾸기</button>
            ) : (<>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" data-x2-person="1" disabled={!!lockWhy} onClick={() => setSheet({ type: 'person' })}
                  className={`${PLAIN} min-h-[52px] px-2 text-sm leading-tight`}>봉인한 사람 {person || '이름 없음'}</button>
                {restButton(partner.trim(), 'data-x2-rest', `남은 ${restTargets.length}대는 파트너 몫`)}
              </div>
              {!!partner2.trim() && <div className="grid">{restButton(partner2.trim(), 'data-x2-rest2', '')}</div>}
              {!!restWhy && <div className="text-2xs text-dim-400">{restWhy}</div>}
            </>)}
          </div>
        </>)}

        {!wide && <div className={`shrink-0 px-3 py-2 ${typing && !open ? 'hidden' : ''}`} style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 8px)' }}>
          <button type="button" data-x2-fold="1" aria-expanded={open} onClick={() => { flush(); setOpen(!open); }}
            className={`${PLAIN} w-full h-12 px-3 text-sm flex items-center justify-between gap-2`}>
            <span className="truncate">서류 머리 · 검수예정 목록{!!rows.length && !head.mrn && <b className="text-rose-300"> · MRN 없음</b>}{mrnBad && !!head.mrn && <b className="text-rose-300"> · MRN 다름</b>}</span>
            {open ? <ChevronDown className="w-5 h-5 shrink-0" /> : <ChevronUp className="w-5 h-5 shrink-0" />}
          </button>
          {open && (
            <div className="mt-2 max-h-[38vh] overflow-y-auto space-y-2" data-x2-foldbody="1">{foldBody}</div>
          )}
        </div>}

      </div>
      {wide && (
        <aside className="w-[440px] shrink-0 h-full overflow-y-auto border-l border-line px-3 py-3 space-y-2" data-x2-side="1">
          <div className="text-sm font-black">서류 머리 · 검수예정 목록{!!rows.length && !head.mrn && <b className="text-rose-300"> · MRN 없음</b>}{mrnBad && !!head.mrn && <b className="text-rose-300"> · MRN 다름</b>}</div>
          {foldBody}
        </aside>
      )}

        {sheet && sheet.type === 'again' && target && (
          <Sheet type="again" title={`${sheet.by} 이름으로 다시 저장할까요?`}>
            <div className="text-sm text-dim-300"><span className="mono">{target.cn}</span> 의 [봉인함] 은 {sheet.by} 로그인 때 눌렀습니다. 지금 로그인은 {me || '이름 없음'} 입니다.</div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => { close(); save(target.cn, { retry: true, sealerOpt: { sealer: sheet.by } }); }} className={`${MAIN} h-12 text-sm`}>{sheet.by} 이름으로 저장</button>
              <button type="button" onClick={close} className={`${PLAIN} h-12 text-sm`}>취소</button>
            </div>
          </Sheet>
        )}
        {sheet && sheet.type === 'del' && target && (
          <Sheet type="del" title="번호를 지울까요?">
            <div className="text-sm text-dim-300"><span className="mono">{target.cn}</span> 의 번호 <b className="mono">{view(target).num}</b> 를 지웁니다. 봉인한 사람 {view(target).sealer} 이 적혀 있습니다.</div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => { close(); save(target.cn, { num: '' }); }} className={`${MAIN} h-12 text-sm`}>번호 지우기</button>
              <button type="button" onClick={close} className={`${PLAIN} h-12 text-sm`}>취소</button>
            </div>
          </Sheet>
        )}
        {sheet && sheet.type === 'who' && target && (
          <Sheet type="who" title={<>봉인한 사람 — <span className="mono">{target.cn}</span></>}>
            <NamePick names={sealerChoices} current={view(target).sealer} onPick={(nm) => { close(); save(target.cn, { sealerOpt: { sealer: nm } }); }} />
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => { close(); save(target.cn, { sealerOpt: { register: false } }); }} className={`${BTN} bg-ink-800 border border-line-strong text-rose-300 h-12 text-sm`}>봉인 안 함으로</button>
              <button type="button" onClick={close} className={`${PLAIN} h-12 text-sm`}>닫기</button>
            </div>
          </Sheet>
        )}
        {sheet && sheet.type === 'person' && (
          <Sheet type="person" title="봉인한 사람 — [봉인함] 을 누르면 이 이름이 됩니다">
            <div className="text-xs text-dim-300">
              {byPerson.length ? byPerson.map(([nm, c]) => `${nm} ${c}대`).join(' · ') : '아직 봉인한 컨이 없습니다.'}{mineCount ? ` (내 몫 ${mineCount}대)` : ''}
            </div>
            <NamePick names={sealerChoices} current={person} onPick={(nm) => { setSealBy(nm === me ? '' : nm); close(); }} />
            <div className="grid grid-cols-2 gap-2">
              <button type="button" data-x2-partner-edit="1" onClick={() => setSheet({ type: 'partner' })} className={`${PLAIN} h-12 text-sm`}>파트너 이름 바꾸기</button>
              <button type="button" onClick={close} className={`${PLAIN} h-12 text-sm`}>닫기</button>
            </div>
          </Sheet>
        )}
        {sheet && sheet.type === 'partner' && (
          <PartnerSheet first={partner} second={partner2} choices={partnerChoices(inspector)} onClose={close}
            onSave={(a, b) => { setPartner(a); setPartnerName(a); setPartner2(b); setPartnerName2(b); setBulk({ run: false, ask: false, msg: '' }); close(); }} />
        )}
        {sheet && sheet.type === 'prefix' && (
          <PrefixSheet now={fill} onClose={close} onSave={(v) => {
            setXrayFill(voyageKey, v);
            //  덜 친 글자는 남기고 앞자리만 바꾼다(번호가 이미 있는 줄은 자기 앞자리 그대로).
            for (const [cn, pt] of Object.entries(partial.current)) if (pt.mode === 'tail' && !pt.base) partial.current[cn] = { ...pt, prefix: v };
            close(); redraw();
          }} />
        )}
        {bulk.ask && (
          <Sheet type="ask" title="내 몫을 아직 등록하지 않았습니다">
            <div className="text-sm text-dim-300">그래도 남은 {restTargets.length}대를 전부 {bulk.who || partner.trim()} 몫으로 등록할까요?</div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => registerRest(bulk.who)} className={`${MAIN} h-12 text-sm`}>그래도 등록</button>
              <button type="button" onClick={() => setBulk({ run: false, ask: false, msg: '' })} className={`${PLAIN} h-12 text-sm`}>취소</button>
            </div>
          </Sheet>
        )}
      </div>
    </div>
  );
}

function PartnerSheet({ first, second, choices, onSave, onClose }) {
  const [a, setA] = useState(first);
  const [b, setB] = useState(second);
  return (
    <Sheet type="partner" title="같이 작업하는 분">
      <datalist id="x2-partner-list">{choices.map((nm) => <option key={nm} value={nm} />)}</datalist>
      <input value={a} list="x2-partner-list" onChange={(e) => setA(e.target.value)} placeholder="파트너 이름" aria-label="파트너 이름" className={`${FIELD} border-line-strong w-full h-12 px-3 text-base`} />
      <input value={b} list="x2-partner-list" onChange={(e) => setB(e.target.value)} placeholder="3갱이면 셋째 파트너 이름" aria-label="셋째 파트너 이름" className={`${FIELD} border-line-strong w-full h-12 px-3 text-base`} />
      <div className="grid grid-cols-2 gap-2">
        <button type="button" disabled={!a.trim() && !first} onClick={() => onSave(a.trim(), b.trim())} className={`${MAIN} h-12 text-sm`}>저장</button>
        <button type="button" onClick={onClose} className={`${PLAIN} h-12 text-sm`}>취소</button>
      </div>
      {!a.trim() && !first && <div className="text-2xs text-dim-400">파트너 이름을 치면 저장할 수 있습니다.</div>}
    </Sheet>
  );
}

function PrefixSheet({ now, onSave, onClose }) {
  const [v, setV] = useState('');
  return (
    <Sheet type="prefix" title={`앞자리 ${now} 바꾸기`}>
      <div className="text-sm text-dim-300">아직 빈 줄에만 씁니다. 이미 넣은 번호는 바꾸지 않습니다.</div>
      <input autoFocus value={v} inputMode="numeric" pattern="[0-9]*" onChange={(e) => setV(e.target.value.replace(/\D/g, '').slice(0, 3))}
        placeholder="세 자리" aria-label="새 앞자리" className={`${FIELD} border-line-strong w-full h-12 px-3 text-center text-xl`} />
      <div className="grid grid-cols-2 gap-2">
        <button type="button" disabled={v.length !== 3} onClick={() => onSave(v)} className={`${MAIN} h-12 text-sm`}>바꾸기</button>
        <button type="button" onClick={onClose} className={`${PLAIN} h-12 text-sm`}>취소</button>
      </div>
      {v.length !== 3 && <div className="text-2xs text-dim-400">세 자리를 치면 바꿀 수 있습니다.</div>}
    </Sheet>
  );
}
