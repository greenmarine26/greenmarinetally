// 키자리 안내 화면 조각(5.64) — «이 아래는 키자리» 상자 · 자료에 없는 번호 빨간 안내 · 키자리 의심 줄 · 완료 뒤 잠깐 뜨는 띠와 선적 막힌 칸 알림(App 에 하나). 판정은 keySlots.js 한 벌
import React, { useEffect, useMemo, useState } from 'react';
import { keySlotInfoOf, keyBelowOf, keyUnknownKind, KEY_DOUBT_TAG, keySuspectsOf, keySuspectText, KEY_BELOW_TEXT, KEY_BELOW_SAY, KEY_UNKNOWN_TEXT, KEY_UNKNOWN_SAY, KEY_LOAD_BLOCK_TEXT, keySlotAt } from '../keySlots.js';
import { setDoneSuffix, speak } from '../voice.js';
import CnText from './CnText.jsx';

/** 항차 한 벌의 열린 키자리·바로 위 컨 — 자료가 바뀔 때만 다시 센다. */
export function useKeyInfo(voyage) {
  return useMemo(() => {
    try { return keySlotInfoOf(voyage); }
    catch (e) { console.warn('[5.64 키자리] 칸 계산 실패 — 신호 없이 그립니다:', e); return { slots: [], byKey: new Map(), above: new Map() }; }
  }, [voyage]);
}

//  소리는 컨마다 한 번만 — 카드가 뜰 때 읽었으면 완료 때 또 읽지 않는다(트윈은 두 대 중 한쪽이라도 읽었으면 그 묶음은 끝).
const _said = new Set();
/** 읽을 말(처음 한 번만) — 키자리 위 컨이 아니거나 이미 읽었으면 ''. quiet 면 읽은 것으로만 적는다(소리를 끈 화면). */
export function keyBelowSayOnce(info, voyageKey, cns, quiet = false) {
  const hit = [].concat(cns || []).filter((c) => keyBelowOf(info, c).length).map((c) => `${voyageKey}|${(c && c.cn) || c}`);
  if (!hit.length) return '';
  const first = !hit.some((k) => _said.has(k));
  hit.forEach((k) => _said.add(k));
  return first && !quiet ? KEY_BELOW_SAY : '';
}

/** «🔑 이 아래는 키자리 컨입니다. 내리지 마세요.» — 양하 카드·컨 상세. 트윈이면 cns 에 두 대를 넘긴다. */
export function KeyBelowBox({ voyage, info = null, cns, mode = 'discharge', className = '' }) {
  const own = useKeyInfo(info ? null : voyage);
  if (mode === 'loading') return null;
  const s = keyBelowOf(info || own, cns);
  if (!s.length) return null;
  return (
    <div role="alert" data-key-below={s.map((x) => x.key).join(',')}
      className={`rounded-pill border-2 border-yellow-300 bg-yellow-400 text-ink-950 px-2.5 py-1.5 text-sm font-black leading-snug break-keep ${className}`}>
      {KEY_BELOW_TEXT} <span className="mono font-bold whitespace-nowrap">{s.map((x) => x.key).join(' · ')}</span>
    </div>
  );
}

/** 자료에 없는 번호를 다 쳤을 때의 빨간 안내(종전 «없음» 안내에 더한다). say 면 0.7초 멈춘 뒤 짧게 읽는다. */
export function KeyUnknownBox({ voyage, q, digits = '', mode = 'discharge', say = false, className = '' }) {
  const kind = useMemo(() => {
    if (mode === 'loading') return '';
    try { return keyUnknownKind(voyage, q, digits); } catch (e) { console.warn('[5.64 키자리] 없는 번호 판정 실패:', e); return ''; }
  }, [voyage, q, digits, mode]);
  const on = kind === 'unknown';
  useEffect(() => {
    if (!on || !say) return undefined;
    const t = setTimeout(() => { try { speak(KEY_UNKNOWN_SAY, { append: true }); } catch (e) { /* 소리 꺼짐 */ } }, 700);
    return () => clearTimeout(t);
  }, [on, say, q]);
  if (kind === 'doubt') return <div data-key-doubt-q="1" className={`rounded-pill border border-yellow-600 bg-ink-900 text-yellow-200 px-2.5 py-1.5 text-sm font-black text-left break-keep ${className}`}>🔑 {KEY_DOUBT_TAG}</div>;
  if (!on) return null;
  return <div role="alert" data-key-unknown="1" className={`rounded-pill border-2 border-red-500 bg-red-900 text-white px-2.5 py-2 text-sm font-black leading-snug text-left break-keep ${className}`}>⛔ {KEY_UNKNOWN_TEXT}</div>;
}

/** «키자리 의심 N대 — 다시 실어야 합니다» + 번호(자료 점검 상자·수석 상황판·홈 카드). */
export function KeySuspectLine({ voyage, className = '', where = '' }) {
  const list = useMemo(() => { try { return [...keySuspectsOf(voyage).suspects.values()]; } catch (e) { console.warn('[5.64 키자리 의심] 판정 실패:', e); return []; } }, [voyage]);
  if (!list.length) return null;
  return (
    <div role="alert" data-key-suspect={list.map((x) => x.cn).join(',')} data-key-where={where || undefined}
      className={`rounded-pill border border-red-500 bg-red-950/70 text-red-100 px-2 py-1 font-black leading-snug break-keep ${className}`}>
      🔑 {keySuspectText(list.length)} <span className="font-bold">{list.map((x, i) => <React.Fragment key={x.cn}>{i ? ' · ' : ''}<CnText className="text-white" cn={x.cn}/></React.Fragment>)}</span>
    </div>
  );
}

//  선적 — 막힌 키자리를 누르거나 저장하려 하면 이 말만 보인다(고르는 단추 없음). 창은 App 의 KeySlotHost 하나, 없으면(따로 띄운 화면) 브라우저 알림.
let _tellOpen = null;
export function tellKeyBlocked() {
  if (_tellOpen) _tellOpen();
  else if (typeof window !== 'undefined' && window.alert) window.alert(KEY_LOAD_BLOCK_TEXT);
}
/** 고른 칸들 가운데 막힌 키자리가 있으면 알리고 true — 저장하는 자리는 이 한 줄로 막는다. cells 는 { bay, row, tier } 목록(빈 것은 건너뛴다). */
export function keyLoadStop(info, cells) {
  const hit = [].concat(cells || []).some((c) => c && keySlotAt(info, c.bay, c.row, c.tier));
  if (hit) tellKeyBlocked();
  return hit;
}
const BAND_MS = 10000;
/** App 에 하나 — 완료를 적는 순간(firebase 가 쏘는 gm-container-done) 키자리 위 컨이면 띠를 10초 띄운다. 맨 위 머리 줄 자리에 얹어 다음 카드의 컨번호를 가리지 않는다. 누를 것이 없고 아래 화면 누르기를 막지 않는다. */
export function KeySlotHost({ voyages }) {
  const ref = React.useRef(voyages); ref.current = voyages;
  const [band, setBand] = useState(null);
  const [stop, setStop] = useState(false);
  useEffect(() => {
    const vOf = (k) => { const v = (ref.current || {})[k]; return v ? { ...v, key: v.key || k } : null; };
    let last = null;   // 완료 음성(speakDone)이 뒤따라오면 그 끝에 한 번만 붙인다
    const h = (e) => {
      const d = (e && e.detail) || {};
      if (d.mode !== 'discharge') { last = null; return; }
      try {
        const v = vOf(d.voyageKey); if (!v) return;
        const info = keySlotInfoOf(v), s = keyBelowOf(info, d.cns);
        last = { info, key: d.voyageKey };
        if (s.length) setBand({ at: Date.now(), key: s.map((x) => x.key).join(' · ') });
      } catch (x) { console.warn('[5.64 키자리] 완료 띠 판정 실패:', x); }
    };
    window.addEventListener('gm-container-done', h);
    setDoneSuffix((cns) => (last ? keyBelowSayOnce(last.info, last.key, cns) : ''));
    _tellOpen = () => setStop(true);
    return () => { window.removeEventListener('gm-container-done', h); setDoneSuffix(null); _tellOpen = null; };
  }, []);
  useEffect(() => { if (!band) return undefined; const t = setTimeout(() => setBand(null), BAND_MS); return () => clearTimeout(t); }, [band]);
  return (
    <>
      {band && (
        <div role="alert" data-key-band={band.key} className="fixed inset-x-0 z-[210] pointer-events-none flex justify-center px-2" style={{ top: 'calc(3px + env(safe-area-inset-top, 0px))' }}>
          <div className="w-full max-w-xl rounded-card border-2 border-yellow-200 bg-yellow-400 text-ink-950 shadow-card px-2 py-2 text-sm font-black text-center break-keep">{KEY_BELOW_TEXT} <span className="mono whitespace-nowrap">{band.key}</span></div>
        </div>
      )}
      {stop && (
        <div role="alertdialog" data-key-stop="1" className="fixed inset-0 z-[220] bg-black/70 flex items-center justify-center p-4" onClick={() => setStop(false)}>
          <div className="w-full max-w-sm rounded-card border-2 border-yellow-300 bg-ink-900 shadow-card overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="px-4 py-5 text-base font-black text-dim-100 leading-relaxed break-keep">🔑 {KEY_LOAD_BLOCK_TEXT}</div>
            <button onClick={() => setStop(false)} className="w-full py-3.5 border-t border-line bg-ink-750 text-dim-100 font-bold text-base" style={{ minHeight: 56 }}>닫기</button>
          </div>
        </div>
      )}
    </>
  );
}
