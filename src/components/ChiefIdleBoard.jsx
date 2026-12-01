// 수석 상황판 대기 화면 — 예정 선박의 자료 모집 상태를 한 줄씩 보이고, 특이사항이 있는 배는 번갈아 골라 미르 브리핑을 띄운다(소리는 스피커 단추로 켜고 끈다).
//   ★ 5.33 (검수사 2026-12-01 «수석상황판 작업이 없을때의 화면입니다. 항차목록은 검수사의 화면 입니다. 수석한테 검수사 화면을 보라고 하는것입니다. 작업이 없을때는 로그인 화면과
//     상관없이 다음 선박들의 자료모집상태를 보여주고 특이상항(실오류, 규격불일치, 시프팅등)이 많은 선박들은 번갈아 선택되면서 미르가 브리핑 하는 화면을 구현해주세요.
//     일반적인 선박은 자료 상태만 보여주면 됩니다.» · «스피커를 만들고 온오프기능을 넣어주세요 그리고 지금처럼 한척만 작업중일때 화면을 다 사용하지 않아도 됩니다.
//     수석이 그 선박자료와 미르의 브리핑을 한눈에 보고 싶을때 그화면을 열고 닫을수 있는 버튼을 넣어주세요.»)
//   재료는 chiefIdle.js 한 벌(자료 상태·특이사항·브리핑 글 — 새 판정 없음). 이 파일은 그리기·번갈아 고르기·소리만 맡는다.
//   · 작업 중인 배가 없으면 상황판 자리 전체에 뜬다. 작업 중인 배가 있으면 상태 줄의 [📋 자료·브리핑] 단추로 옆 칸에 열고 닫는다(onClose 가 오면 ✕ 를 그린다).
//   · 특이사항 = 실번호 오류·자료 불일치·선사 주의 메일·시프팅·FR·OT 치수 없음(리퍼·X-RAY·위험물·FR·OT 가 있는 것만으로는 아니다 — 검수사 2026-12-01 10:33·10:36).
//   · 번갈아 고르기 — 특이사항이 있는 배만 20초마다. 일반 선박은 줄을 눌렀을 때만 브리핑이 뜬다. 소리가 켜져 있으면 읽기를 마친 뒤 넘어간다. 줄을 누르면 그 배를 보이고 1분 뒤 다시 돈다.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { idleBriefOf } from '../chiefIdle.js';
import { briefingVoiceLines } from '../nlSearch.js';
import { speakLong, stopSpeak } from '../voice.js';

export const IDLE_ROTATE_MS = 20000;   // 번갈아 고르는 간격
export const IDLE_HOLD_MS = 60000;     // 줄을 눌러 고른 배를 붙잡아 두는 시간
const VOICE_KEY = 'gm_chief_idle_voice';
const DAY = ['일', '월', '화', '수', '목', '금', '토'];
const p2 = (n) => String(n).padStart(2, '0');
const kst = (ms) => new Date(ms + 9 * 3600000);   // KST 벽시계(UTC 칸으로 읽는다)

function whenOf(r, now) {
  if (!r.etaMs) return '일정 미정';
  const a = kst(r.etaMs);
  const d0 = Math.floor((r.etaMs + 9 * 3600000) / 86400000) - Math.floor((now + 9 * 3600000) / 86400000);
  const dl = d0 === 0 ? '오늘' : d0 === 1 ? '내일' : d0 > 1 ? `${d0}일 뒤` : `${-d0}일 전`;
  let s = `${dl} ${a.getUTCMonth() + 1}/${a.getUTCDate()}(${DAY[a.getUTCDay()]}) ${p2(a.getUTCHours())}:${p2(a.getUTCMinutes())}`;
  if (r.etdMs) { const e = kst(r.etdMs); s += ` ~ ${e.getUTCDate() !== a.getUTCDate() ? `${e.getUTCMonth() + 1}/${e.getUTCDate()} ` : ''}${p2(e.getUTCHours())}:${p2(e.getUTCMinutes())}`; }
  return s;
}

function ModeBadge({ kr, m }) {
  const tone = m.state === 'ready' ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
    : m.state === 'none' ? 'bg-ink-800 text-dim-400 border-line'
      : (m.edi || m.list) ? 'bg-amber-500/15 text-amber-300 border-amber-500/40' : 'bg-red-500/15 text-red-300 border-red-500/40';
  const tail = m.state === 'ready' ? ` ${m.edi}`
    : m.state === 'none' ? ''
      : m.edi && !m.list ? ` · EDI ${m.edi}` : m.list && !m.edi ? ` · 리스트 ${m.list}` : (!m.edi && !m.list && m.plan) ? ` · 배정 ${m.plan}` : '';
  return (
    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-xs font-bold whitespace-nowrap ${tone}`} data-idle-mode={m.state}>
      <span className="opacity-70">{kr}</span>{m.label}{tail}
    </span>
  );
}

function IssueChips({ issues }) {
  if (!issues.length) return null;
  return (
    <span className="inline-flex flex-wrap gap-1">
      {issues.map((x) => (
        <span key={x.id} className={`px-1.5 py-0.5 rounded text-xs font-black whitespace-nowrap bg-red-500/20 text-red-300`} data-idle-issue={x.id}>
          {x.label} {x.n}
        </span>
      ))}
    </span>
  );
}

export default function ChiefIdleBoard({ voyages, rows, onOpenVoyage = null, onClose = null, compact = false, note = '', height = null }) {
  const now = Date.now();
  const special = useMemo(() => (rows || []).filter((r) => r.special), [rows]);
  const [sel, setSel] = useState(null);
  const [voice, setVoice] = useState(() => { try { return localStorage.getItem(VOICE_KEY) === '1'; } catch (e) { return false; } });
  const [, setTick] = useState(0);
  const since = useRef(Date.now());   // 지금 배를 고른 시각
  const hold = useRef(0);             // 손으로 고른 배를 붙잡아 두는 끝 시각
  const selRow = (rows || []).find((r) => r.key === sel) || special[0] || (rows || []).find((r) => r.working) || null;   // 특이사항 배가 없으면 작업 중인 배(옆 칸), 그것도 없으면 줄을 누를 때만 보인다(검수사 «특이사항이 없는 선박은 그냥 선택시에나 보이게»)
  const selKey = selRow ? selRow.key : null;
  const selV = selKey ? voyages?.[selKey] : null;
  const brief = useMemo(() => {
    if (!selRow || !selV) return '';
    try { return idleBriefOf(selRow.key, selV, voyages, selRow._flat, selRow.issues); } catch (e) { console.warn('[대기 화면] 브리핑을 못 만들었습니다', selRow.key, e); return ''; }
  }, [selKey, rows]);   // eslint-disable-line react-hooks/exhaustive-deps — 줄(rows)은 30초 눈금으로만 바뀐다(완료 한 건마다 브리핑을 다시 만들지 않는다)
  const briefRef = useRef(''); briefRef.current = brief;
  const rowRef = useRef(null); rowRef.current = selRow;

  //  번갈아 고르기 — 1초마다 본다. 소리가 읽는 중이면 기다린다(최대 3분).
  useEffect(() => {
    const iv = setInterval(() => {
      setTick((t) => (t + 1) % 1000000);
      const t = Date.now();
      if (t < hold.current) return;
      const cur = rowRef.current;
      if (cur && !cur.special && hold.current) { hold.current = 0; since.current = t; setSel(null); return; }   // 손으로 고른 일반 선박 — 1분 뒤 접는다(특이사항 배가 있으면 그 배로 돌아간다)
      if (special.length < 2) return;
      const el = t - since.current;
      if (el < IDLE_ROTATE_MS) return;
      let talking = false;
      try { talking = voice && typeof window !== 'undefined' && window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending); } catch (e) { talking = false; }
      if (talking && el < 180000) return;
      const i = special.findIndex((r) => r.key === (rowRef.current && rowRef.current.key));
      since.current = t;
      setSel(special[(i + 1) % special.length].key);
    }, 1000);
    return () => clearInterval(iv);
  }, [special, voice]);

  //  소리 — 켜져 있으면 배가 바뀔 때마다 미르 브리핑을 읽는다. 끄거나 화면을 떠나면 멈춘다.
  useEffect(() => {
    if (!voice || !selKey) return undefined;
    const r = rowRef.current;
    const lines = [`${r.name || r.vsl} ${r.voyD} 브리핑.`, ...briefingVoiceLines(briefRef.current)];
    const t = setTimeout(() => { try { speakLong(lines); } catch (e) { console.warn('[대기 화면] 소리를 못 냈습니다', e); } }, 300);
    return () => { clearTimeout(t); try { stopSpeak(); } catch (e) { console.warn('[대기 화면] 소리를 못 멈췄습니다', e); } };
  }, [voice, selKey]);

  const toggleVoice = () => {
    const nv = !voice;
    setVoice(nv);
    try { localStorage.setItem(VOICE_KEY, nv ? '1' : '0'); } catch (e) { console.warn('[대기 화면] 소리 설정을 기억하지 못했습니다', e); }
    if (!nv) { try { stopSpeak(); } catch (e) { console.warn('[대기 화면] 소리를 못 멈췄습니다', e); } }
  };
  //  ★ 5.33-01 — 옆 칸(브리핑 위 · 목록 아래)에서 아래 줄을 누르면 브리핑이 바로 보이게 맨 위로 올린다(검수사 2026-12-01 12:34 «밑에 선박을 선택하면 다음 화면에 브리핑화면이 바로 보이게 해주세요 지금은 선박 선택후 다시 위로 올려봐야 합니다»).
  const scrollRef = useRef(null);
  const pick = (key) => {
    hold.current = Date.now() + IDLE_HOLD_MS; since.current = Date.now(); setSel(key);
    try { const el = scrollRef.current; if (el && el.scrollTop > 0) el.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { console.warn('[대기 화면] 브리핑으로 올리지 못했습니다', e); }
  };

  const list = rows || [];
  const waiting = list.filter((r) => !r.working);
  const readyN = waiting.filter((r) => ['discharge', 'loading'].every((m) => r.modes[m].state === 'ready' || r.modes[m].state === 'none')
    && (r.modes.discharge.state === 'ready' || r.modes.loading.state === 'ready')).length;
  const left = selRow && special.length > 1 && Date.now() >= hold.current ? Math.max(0, Math.ceil((IDLE_ROTATE_MS - (Date.now() - since.current)) / 1000)) : null;
  const split = !compact;

  const briefBox = selRow && (
    <section className={`rounded-lg border border-line bg-ink-900 flex flex-col min-h-0 ${split ? 'flex-1 min-w-0' : 'shrink-0'}`} data-idle-brief={selRow.key}>
      <header className="flex flex-wrap items-center gap-x-2 gap-y-1 px-3 py-2 border-b border-line">
        <span className="text-lg font-black text-dim-100 mono">{selRow.vsl}</span>
        <span className="text-sm font-bold text-dim-200">{selRow.name}</span>
        <span className="text-sm mono text-dim-300">{selRow.voyD}{selRow.voyL && selRow.voyL !== selRow.voyD ? ` / ${selRow.voyL}` : ''}</span>
        {selRow.working && <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-xs font-black">작업 중</span>}
        <span className="flex-1" />
        {onOpenVoyage && (
          <button type="button" className="px-2 py-1 rounded bg-ink-800 border border-line text-xs font-bold text-dim-200" onClick={() => onOpenVoyage(selRow.key)} data-idle-open={selRow.key}>항차 열기</button>
        )}
      </header>
      <div className="px-3 pt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-dim-300 font-bold">
        <span>🗓 {whenOf(selRow, now)}</span>
        {(selRow.pier || selRow.berth) && <span>⚓ {[selRow.pier, selRow.berth].filter(Boolean).join(' · ')}</span>}
      </div>
      <div className="px-3 pt-2 flex flex-wrap items-center gap-1.5">
        <ModeBadge kr="양하" m={selRow.modes.discharge} /><ModeBadge kr="선적" m={selRow.modes.loading} />
        <IssueChips issues={selRow.issues} />
      </div>
      <div className="px-3 py-2 flex-1 min-h-0 overflow-y-auto">
        <div className="text-xs font-black text-amber-300 mb-1">🐱 미르 브리핑</div>
        {brief
          ? <div className={`whitespace-pre-wrap break-words text-dim-100 leading-relaxed ${split ? 'text-lg' : 'text-sm'}`} data-idle-brief-text="1">{brief}</div>
          : <div className="text-sm text-dim-400">브리핑할 자료가 아직 없습니다.</div>}
      </div>
      {special.length > 1 && (
        <footer className="px-3 py-1.5 border-t border-line flex items-center gap-1.5 text-xs text-dim-400 font-bold" data-idle-rotate="1">
          {special.map((r) => (
            <button key={r.key} type="button" onClick={() => pick(r.key)} title={r.vsl}
              className={`px-1.5 py-0.5 rounded mono ${r.key === selRow.key ? 'bg-amber-500/25 text-amber-200' : 'bg-ink-800 text-dim-400'}`}>{r.vsl}</button>
          ))}
          <span className="flex-1" />
          <span>{left == null ? '붙잡아 둠' : voice ? '읽은 뒤 다음 배' : `${left}초 뒤 다음 배`}</span>
        </footer>
      )}
    </section>
  );

  const emptyBox = (
    <section className="rounded-lg border border-line bg-ink-900 flex-1 min-w-0 flex items-center justify-center px-6 text-center text-dim-400 font-bold" data-idle-nospecial="1">
      <div>특이사항이 있는 예정 선박이 없습니다.<br />줄을 누르면 그 배의 자료와 미르 브리핑이 뜹니다.</div>
    </section>
  );
  const listBox = (
    <section className={`rounded-lg border border-line bg-ink-900 flex flex-col min-h-0 shrink-0`} style={split ? { width: '46%' } : undefined} data-idle-list="1">
      <div className={`${split ? 'flex-1 min-h-0 overflow-y-auto' : ''} divide-y divide-line`}>
        {list.map((r) => {
          const on = selRow && r.key === selRow.key;
          return (
            <button key={r.key} type="button" onClick={() => pick(r.key)} data-idle-row={r.key} data-idle-special={r.special ? '1' : '0'} aria-pressed={on}
              className={`w-full text-left px-2.5 py-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 ${on ? 'bg-amber-500/10' : ''}`}>
              <span className={`w-1.5 h-6 rounded-full shrink-0 ${on ? 'bg-amber-400' : r.special ? 'bg-red-400' : 'bg-line-strong'}`} aria-hidden="true" />
              <span className="mono font-black text-dim-100 w-12 shrink-0">{r.vsl}</span>
              <span className="text-xs text-dim-300 font-bold w-52 shrink-0 truncate">{whenOf(r, now)}</span>
              {r.working && <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-xs font-black">작업 중</span>}
              <ModeBadge kr="양하" m={r.modes.discharge} /><ModeBadge kr="선적" m={r.modes.loading} />
              <IssueChips issues={r.issues} />
            </button>
          );
        })}
        {!list.length && <div className="px-3 py-8 text-sm text-dim-400 text-center">등록된 예정 선박이 없습니다.</div>}
      </div>
    </section>
  );

  return (
    <div className="flex flex-col gap-1.5 min-h-0" style={height ? { height } : undefined} data-chief-idle={compact ? 'panel' : 'full'}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 px-1 text-sm font-bold text-dim-300">
        <span className="text-dim-100 font-black">⏳ 예정 선박 {waiting.length}척</span>
        <span>자료 준비 {readyN}척</span>
        <span>특이사항 {special.length}척</span>
        <span className="flex-1" />
        <button type="button" onClick={toggleVoice} aria-pressed={voice} data-idle-voice={voice ? 'on' : 'off'}
          className={`px-2.5 py-1 rounded border text-sm font-black ${voice ? 'bg-amber-500/25 border-amber-500/60 text-amber-200' : 'bg-ink-800 border-line text-dim-300'}`}
          title="미르가 브리핑을 소리로 읽습니다">{voice ? '🔊 소리 켬' : '🔇 소리 끔'}</button>
        {onClose && <button type="button" onClick={onClose} data-idle-close="1" className="px-2.5 py-1 rounded bg-ink-800 border border-line text-sm font-black text-dim-200">✕ 닫기</button>}
      </div>
      {note && <div className="px-2 py-1 rounded bg-red-500/15 text-red-300 text-xs font-bold" data-idle-note="1">{note}</div>}
      <div ref={scrollRef} data-idle-scroll="1" className={`flex gap-1.5 min-h-0 flex-1 ${split ? '' : 'flex-col overflow-y-auto'}`} style={split ? { flexDirection: 'row' } : undefined}>
        {split ? <>{listBox}{briefBox || emptyBox}</> : <>{briefBox}{listBox}</>}
      </div>
    </div>
  );
}
