// [작업 중으로 되돌리기] — 물음 둘 뒤에 열린 항차인지 서버에 묻고, 빈 자리일 때만 쓴다. 수석만.
import React, { useRef, useState } from 'react';
import { fbIsVoyageOpen, fbVoyageRestoredAt } from '../firebase.js';
import { restoreVoyage, logRestore } from '../doneCore.js';

const BTN = 'px-3 rounded-pill text-xs2 font-bold border border-line';
const OPEN_TEXT = '이미 열려 있습니다.';
const UNKNOWN_TEXT = '되돌려졌는지 확인하지 못했습니다. 홈에서 그 배가 있는지 보세요.';
//  조사 — 항차 끝 글자를 읽는 소리에 받침이 있으면 «을»(영·일·삼·육·칠·팔 · 엘·엠·엔·알).
const eul = (w) => (/[013678LMNR]$/i.test(w) ? `${w}을` : `${w}를`);
const limit = (p, ms) => Promise.race([p, new Promise((res) => setTimeout(() => res('timeout'), ms))]);

export default function RestoreBox({ row, chief, voyages, onResult }) {
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const live = useRef(voyages);
  live.current = voyages;
  const name = `${row.ship} ${row.voy}`;
  const isOpen = !!(voyages || {})[row.key];

  const run = async () => {
    if (!chief || busy) return;
    setBusy(true); setMsg('');
    const stop = (text) => { setMsg(text); setStep(0); setBusy(false); };
    let open;
    try { open = (live.current || {})[row.key] ? true : await limit(fbIsVoyageOpen(row.key), 30000); }
    catch (e) { console.warn('[끝난 배] 열린 항차 확인 실패', row.key, e); open = 'timeout'; }
    if (open === 'timeout') return stop('열려 있는지 확인하지 못해 되돌리지 않았습니다.');
    if (open) return stop(OPEN_TEXT);
    const done = () => { onResult({ bad: false, text: `${eul(name)} 작업 중으로 돌렸습니다.`, voyageKey: row.key }); return stop(''); };
    let ok;
    const since = Date.now();   // 이 뒤에 되살린 것만 내 것이다
    try { ok = await limit(restoreVoyage(row.key, { onlyIfClosed: true }), 30000); }
    catch (e) { console.warn('[끝난 배] 되돌리기의 답을 못 받음', row.key, e); ok = 'lost'; }
    if (ok === 'timeout' || ok === 'lost') {
      //  답만 끊겼을 수 있다 — 한 번 다시 읽고, 있으면 됐다고 한다. 시간 넘김은 늦게 써질 수 있어 «안 됐다»고 하지 않는다.
      let there;
      try { there = await limit(fbIsVoyageOpen(row.key), 15000); }
      catch (e) { console.warn('[끝난 배] 다시 읽기 실패', row.key, e); there = 'timeout'; }
      if (there === true) {
        //  그 사이 다른 데서(수집기 등) 열린 것일 수 있다 — 보관본에서 지금 되살린 것인지 맞댄다.
        let at;
        try { at = await limit(fbVoyageRestoredAt(row.key), 15000); }
        catch (e) { console.warn('[끝난 배] 되살린 때 읽기 실패', row.key, e); at = 'timeout'; }
        if (at === 'timeout') return stop(UNKNOWN_TEXT);
        if (at < since) return stop(OPEN_TEXT);
        logRestore(row.key);
        return done();
      }
      return stop(there === false && ok === 'lost' ? '되돌리지 못했습니다. 홈에서 그 배가 있는지 보고 다시 하세요.' : UNKNOWN_TEXT);
    }
    if (ok === 'open') return stop(OPEN_TEXT);
    if (!ok) return stop('보관본이 없습니다.');
    return done();
  };

  return (
    <div className="space-y-2">
      {step === 0 && (
        <button type="button" data-done-restore="1" disabled={!chief || isOpen || busy} onClick={() => { setMsg(''); setStep(1); }} style={{ minHeight: 44 }}
          className={`${BTN} ${!chief || isOpen ? 'bg-ink-800 text-dim-500 cursor-not-allowed' : 'bg-ink-800 text-amber-200'}`}>
          작업 중으로 되돌리기{!chief && ' — 🔒 수석 전용'}
        </button>
      )}
      {step === 1 && (
        <div className="flex flex-wrap items-center gap-2 text-sm2 text-dim-200">
          <span>홈에 다시 나타나고 수집기가 다시 자료를 받습니다.</span>
          <button type="button" data-done-restore-next="1" onClick={() => setStep(2)} className={`${BTN} bg-ink-750 text-dim-100`} style={{ minHeight: 44 }}>계속</button>
          <button type="button" data-done-restore-stop="1" onClick={() => setStep(0)} className={`${BTN} bg-ink-800 text-dim-300`} style={{ minHeight: 44 }}>그만두기</button>
        </div>
      )}
      {step === 2 && (
        <div className="space-y-2 text-sm2 text-dim-200">
          <div>보관본에 있는 그대로 돌아옵니다.</div>
          {/* 첫 단추([계속])와 다른 자리 — 두 번 눌림이 그대로 되돌리지 않게 */}
          <div className="flex flex-wrap justify-end gap-6">
            <button type="button" data-done-restore-stop="1" disabled={busy} onClick={() => setStep(0)} className={`${BTN} bg-ink-800 text-dim-300 mr-auto`} style={{ minHeight: 44 }}>그만두기</button>
            <button type="button" data-done-restore-go="1" disabled={busy} onClick={run} className={`${BTN} bg-amber-700 text-white`} style={{ minHeight: 44 }}>{busy ? '확인하는 중…' : `${name} 되돌리기`}</button>
          </div>
        </div>
      )}
      {(msg || isOpen) && <div className="text-sm2 text-amber-300" data-done-restore-msg="1">{msg || OPEN_TEXT}</div>}
    </div>
  );
}
