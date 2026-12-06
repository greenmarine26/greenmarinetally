// 콘앱 막힌 화면의 QR(#/owner/cone/{기기})을 소유자 폰으로 찍었을 때 관리앱 맨 위에 뜨는 «이 폰을 열까요?» 카드 — 소유자 화면(OwnerPage) 안에서만 그린다
//   5.43 — 글을 열기·막기로 맞췄다(«허용» 낱말·없어진 «🚪 접속 기록» 자리 안내를 걷음 — 5.42 검수 결함 ③). 저장은 그대로 fbSetConeAllow(how 'qr').
//   검수사 2026-12-04 «새로 추가는 제가 승인한 사람만 쓸수있게 제폰 큐알로만». 소유자가 아니면 OwnerPage 가 먼저 막으므로 여기는 소유자만 본다.
import React, { useEffect, useState } from 'react';
import { fbSetConeAllow } from '../firebase.js';
import { coneDevFromHash, fmtConeDev } from '../coneAllow.js';

export default function ConeAllowAsk({ by }) {
  const [dev, setDev] = useState(() => coneDevFromHash(window.location.hash));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);   // { ok, text }
  useEffect(() => {
    const sync = () => { const d = coneDevFromHash(window.location.hash); if (d) { setDev(d); setMsg(null); } };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  const clearHash = () => {
    try { window.history.replaceState(window.history.state, '', '#/owner'); } catch (e) { console.warn('[콘앱 기기] 주소 정리 실패(무해)', e); }
  };
  if (!dev && !msg) return null;
  const allow = async () => {
    setBusy(true);
    try {
      const r = await fbSetConeAllow(by, dev, true, 'qr');
      setMsg(r && r.ok
        ? { ok: !r.reqLeft, text: `이 폰(${fmtConeDev(dev)})을 열었습니다. 그 폰에서 [다시 확인]을 누르면 콘앱이 열립니다.${r.reqLeft ? ' 다만 그 폰의 사용 요청 줄을 지우지 못했습니다 — «출입 › 콘앱 기기»의 그 줄에서 [승인]을 한 번 더 눌러 주십시오.' : ''}` }
        : { ok: false, text: `열지 못했습니다 — ${(r && r.reason) || '저장 실패'}` });
      if (r && r.ok) { setDev(''); clearHash(); }
    } catch (e) {
      console.warn('[콘앱 기기] 열기 실패', e);
      setMsg({ ok: false, text: `열지 못했습니다 — ${String((e && e.message) || e)}` });
    }
    setBusy(false);
  };
  const cancel = () => { setDev(''); setMsg(null); clearHash(); };
  return (
    <div className="rounded-btn border-2 border-emerald-700/70 bg-emerald-950/30 px-3 py-2 space-y-2" data-coneallow-ask="1">
      {dev ? (
        <>
          <div className="text-sm2 font-black text-emerald-100">🔑 이 폰을 열까요?</div>
          <div className="text-xs2 text-dim-100">콘앱 기기 <b data-coneallow-dev={dev}>{fmtConeDev(dev)}</b></div>
          <div className="text-xxs text-dim-400">열면 그 폰은 바로 콘앱을 씁니다. 다시 막으려면 «출입 › 콘앱 기기»에서 그 기기를 눌러 [막기]를 누르십시오.</div>
          <div className="flex gap-2">
            <button type="button" onClick={allow} disabled={busy} data-coneallow-yes="1"
              className="px-4 rounded-btn bg-emerald-700 hover:bg-emerald-600 text-white text-sm2 font-bold disabled:opacity-50" style={{ minHeight: 44 }}>
              {busy ? '저장 중…' : '열기'}
            </button>
            <button type="button" onClick={cancel} disabled={busy}
              className="px-4 rounded-btn bg-ink-800 hover:bg-ink-750 border border-line text-dim-100 text-sm2 font-bold" style={{ minHeight: 44 }}>
              취소
            </button>
          </div>
        </>
      ) : null}
      {msg && <div className={`text-xs2 ${msg.ok ? 'text-emerald-200' : 'text-red-200'}`} data-coneallow-msg={msg.ok ? 'ok' : 'err'}>{msg.text}</div>}
    </div>
  );
}
