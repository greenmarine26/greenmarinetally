// 콘앱 사용 기기 목록 — 관리앱 «출입»의 [목록]이 여는 화면(소유자 전용). 열린 기기마다 [막기] · 기기 번호로 [열기] · 막힌 채 콘앱을 켰던 기기 [열기]
//   5.38 «🔑 콘앱 허가 기기»(접속 기록 패널 안)를 5.42 에서 이 파일로 옮겼다 — 저장(fbSetConeAllow)·목록 판정(coneAllowRows)은 그대로이고 글만 열림/막힘·[열기]/[막기] 로 맞췄다.
//   검수사 2026-12-04 «새로 추가는 제가 승인한 사람만 쓸수있게 제폰 큐알로만» · 2026-12-06 17:07 «차단.허용.막기.열기 한눈에 들어 오지 않습니다».
//   ⚠ 구독하지 않는다 — 열 때 한 번(기기 목록 + 최근 30일 접속 기록) 읽는다.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { fbGetAccessLog, fbGetConeAllow, fbSetConeAllow } from '../firebase.js';
import { coneAllowRows, fmtConeDev, coneAllowHowLabel, normConeDevInput, isConeDevId } from '../coneAllow.js';
import { dayKeys, fmtAt, fmtDay } from './AccessLogPanel.jsx';

export default function ConeDevList({ by, onClose, onAllow = null }) {
  const [rows, setRows] = useState(null);
  const [allow, setAllow] = useState(null);     // cone_allow 전체 — 못 읽으면 null 그대로(빈 목록으로 속이지 않는다)
  const [allowErr, setAllowErr] = useState('');
  const [rowsErr, setRowsErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [devIn, setDevIn] = useState('');

  const putAllow = useCallback((m) => { setAllow(m); if (onAllow) onAllow(m); }, [onAllow]);
  const load = useCallback(async () => {
    setBusy(true);
    try { putAllow(await fbGetConeAllow(by)); setAllowErr(''); }
    catch (e) { console.warn('[콘앱 기기] 목록 읽기 실패', e); setAllowErr(String((e && e.message) || e)); }
    try { setRows(await fbGetAccessLog(dayKeys(), by)); setRowsErr(''); }
    catch (e) { console.warn('[콘앱 기기] 접속 기록 읽기 실패', e); setRowsErr(String((e && e.message) || e)); }
    setBusy(false);
  }, [by, putAllow]);
  useEffect(() => { load(); }, [load]);

  const cone = useMemo(() => coneAllowRows(allow || {}, rows || [], 10), [allow, rows]);

  //  기기 열기·막기 — 저장 뒤 되읽은 값으로 목록을 고친다
  const setConeDev = async (dev, on, how) => {
    if (!on && !window.confirm(`콘앱 기기 ${fmtConeDev(dev)} 를 막습니다.\n\n· 그 폰은 다음에 콘앱을 열 때 이용 안내와 사용 요청서를 봅니다.\n· 다시 열려면 사용 요청을 승인하거나 QR·기기 번호로 열면 됩니다.`)) return false;
    setMsg('');
    try {
      const r = await fbSetConeAllow(by, dev, on, how);
      if (!r || !r.ok) { setMsg(`저장하지 못했습니다 — ${(r && r.reason) || '알 수 없음'}`); return false; }
      setMsg(on ? `기기 ${fmtConeDev(dev)} 를 열었습니다.` : `기기 ${fmtConeDev(dev)} 를 막았습니다.`);
      try { putAllow(await fbGetConeAllow(by)); } catch (e) { console.warn('[콘앱 기기] 목록 다시 읽기 실패', e); setAllowErr(String((e && e.message) || e)); }
      return true;
    } catch (e) {
      console.warn('[콘앱 기기] 저장 실패', e);
      setMsg(`저장하지 못했습니다 — ${String((e && e.message) || e)}`);
      return false;
    }
  };
  const devInNorm = normConeDevInput(devIn);

  return (
    <div className="fixed inset-0 z-40 bg-ink-950 overflow-y-auto" data-conedev-list="1">
      <div className="max-w-3xl mx-auto px-3 pt-3 pb-6 space-y-2">
        <div className="flex items-center gap-2">
          <div className="flex-1 min-w-0">
            <div className="text-lg font-black text-dim-100">콘앱 사용 기기 {allow ? `${cone.allowed.length}대` : (allowErr ? '— 못 읽음' : '— 읽는 중')}</div>
            <div className="text-xs text-dim-400">열린 기기만 콘앱을 씁니다. 소유자·클로드 기기는 늘 열립니다.</div>
          </div>
          <button type="button" onClick={load} disabled={busy} className="px-3 rounded-btn border border-line text-dim-100 text-sm disabled:opacity-50" style={{ minHeight: 44 }}>{busy ? '읽는 중…' : '새로 고침'}</button>
          <button type="button" onClick={onClose} data-conedev-close="1" className="px-4 rounded-btn border border-line text-dim-100 text-sm" style={{ minHeight: 44 }}>닫기</button>
        </div>
        {allowErr && <div className="rounded-btn border px-3 py-2 text-xs2 bg-red-950/40 border-red-800/60 text-red-200">기기 목록을 읽지 못했습니다 — {allowErr}</div>}
        {rowsErr && <div className="rounded-btn border px-3 py-2 text-xs2 bg-red-950/40 border-red-800/60 text-red-200">접속 기록을 읽지 못해 쓴 날 수가 비어 있습니다 — {rowsErr}</div>}
        {msg && <div className="rounded-btn border border-line bg-ink-900 px-3 py-2 text-xs2 text-dim-100" data-conedev-msg="1">{msg}</div>}
        <div className="rounded-btn border border-line bg-ink-900 px-3 py-2 space-y-1" data-accesslog-coneallow="1">
          <div className="text-sm2 font-bold text-dim-100">기기 번호로 열기</div>
          <div className="text-xxs text-dim-400">막힌 폰 화면에 보이는 기기 번호를 넣고 [열기]를 누릅니다. 그 폰의 QR 을 이 폰 카메라로 찍어도 됩니다.</div>
          <div className="flex items-center gap-2">
            <input value={devIn} onChange={(e) => setDevIn(e.target.value)} placeholder="기기 번호 (예 tt98 jeqb 7ued)" data-coneallow-input="1"
              className="flex-1 min-w-0 bg-ink-950 border border-line rounded-btn px-2 text-sm2 text-dim-100" style={{ minHeight: 44 }} />
            <button type="button" disabled={!isConeDevId(devInNorm)} onClick={async () => { if (await setConeDev(devInNorm, true, 'code')) setDevIn(''); }} data-coneallow-add="1"
              className="px-4 rounded-btn bg-emerald-900 text-emerald-100 font-bold shrink-0 disabled:opacity-40" style={{ minHeight: 44 }}>열기</button>
          </div>
        </div>
        <div className="rounded-btn border border-line bg-ink-900 px-3 py-2 space-y-1">
          <div className="text-sm2 font-bold text-dim-100">열린 기기</div>
          {allow && cone.allowed.length === 0 && <div className="text-xs2 text-dim-300">열린 기기가 없습니다.</div>}
          {allow && cone.allowed.map((o) => (
            <div key={o.dev} className="flex items-center gap-2 text-xs2 text-dim-200 border-t border-line pt-1" data-coneallow-row={o.dev}>
              <div className="min-w-0 flex-1">
                <b className="text-dim-100">{fmtConeDev(o.dev)}</b> · 쓴 날 {o.days}일{o.last ? ` · 마지막 ${fmtDay(o.last)}` : ''}
                <div className="text-dim-400">{coneAllowHowLabel(o.how)} · {fmtAt(o.at)}</div>
              </div>
              <button type="button" onClick={() => setConeDev(o.dev, false)} className="px-4 rounded-btn bg-red-950 text-red-200 border border-red-800/60 font-bold shrink-0" style={{ minHeight: 44 }}>막기</button>
            </div>
          ))}
        </div>
        {allow && cone.waiting.length > 0 && (
          <div className="rounded-btn border border-line bg-ink-900 px-3 py-2 space-y-1">
            <div className="text-sm2 font-bold text-dim-100">막힌 채 콘앱을 켰던 기기 — 최근 순 {cone.waiting.length}대</div>
            <div className="text-xxs text-dim-400">급할 때만 요청 없이 엽니다. 평소에는 그 폰이 보낸 사용 요청을 «출입»에서 승인합니다.</div>
            {cone.waiting.map((o) => (
              <div key={o.dev} className="flex items-center gap-2 text-xs2 text-dim-300 border-t border-line pt-1" data-coneallow-wait={o.dev}>
                <div className="min-w-0 flex-1">{fmtConeDev(o.dev)} · 쓴 날 {o.days}일 · 마지막 {fmtDay(o.last)}</div>
                <button type="button" onClick={() => setConeDev(o.dev, true, 'code')} className="px-4 rounded-btn bg-emerald-900 text-emerald-100 font-bold shrink-0" style={{ minHeight: 44 }}>열기</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
