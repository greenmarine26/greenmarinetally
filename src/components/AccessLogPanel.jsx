// 소유자 전용 — 막힌 사람의 접속시도와 콘앱 사용빈도를 보고 열어줄지·계속할지 정하는 화면(관리앱 «🚪 접속 기록»)
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { fbGetAccessLog, fbCleanupAccessLog, fbSetStaffOff, fbSubscribeStaffOff, fbGetConeAllow, fbSetConeAllow } from '../firebase.js';
import { coneAllowRows, fmtConeDev, coneAllowHowLabel, normConeDevInput, isConeDevId } from '../coneAllow.js';   // 5.38: 콘앱 허가 기기
import { summarizeAccess, conePierLabel, summarizeUsage, usageKindLabel, fmtBytes } from '../accessLog.js';
import { activityDayKey } from '../activityLog.js';

//  4.69 — 검수사 2026-11-06 18:06 «접속시도가 많으면 사용하고픈 마음이 있다고 보고 열어줄지 말지 결정하는데 이용» ·
//         «콘앱도 사용빈도를 몰라 지속여부를 결정» · 18:07 «로그관리는 제 개인 메뉴에» · 18:48 «클로드와 제꺼는 제외».
//  ⚠ 구독하지 않는다 — 펼칠 때 한 번(최근 30일) 읽는다. 소유자·클로드 기기와 이름은 summarizeAccess 가 뺀다.
//  ⚠ 기록은 4.69 를 올린 날부터 쌓인다(그 전 시도는 기록이 없다).
const DAYS = 30;
const dayKeys = () => Array.from({ length: DAYS }, (_, i) => activityDayKey(Date.now() - i * 86400000));
const fmtAt = (at) => {
  if (!at) return '-';
  const d = new Date(at); const p = (n) => String(n).padStart(2, '0');
  return `${d.getMonth() + 1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}`;
};
const fmtDay = (k) => `${Number(k.slice(2, 4))}/${Number(k.slice(4, 6))}`;

export default function AccessLogPanel({ by }) {
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [off, setOff] = useState({});
  const [msg, setMsg] = useState('');
  const [allow, setAllow] = useState(null);     // 5.38: cone_allow 전체 — 못 읽으면 null 그대로(빈 목록으로 속이지 않는다)
  const [allowErr, setAllowErr] = useState('');
  const [devIn, setDevIn] = useState('');

  useEffect(() => fbSubscribeStaffOff(setOff), []);

  const load = useCallback(async () => {
    setBusy(true); setErr('');
    try {
      setRows(await fbGetAccessLog(dayKeys(), by));
      fbCleanupAccessLog(60).catch((e) => console.warn('[접속기록] 정리 실패(무해)', e));
    } catch (e) {
      console.warn('[접속기록] 읽기 실패', e);
      setErr(String((e && e.message) || e));
    }
    try { setAllow(await fbGetConeAllow(by)); setAllowErr(''); }
    catch (e) { console.warn('[콘앱 허가] 읽기 실패', e); setAllowErr(String((e && e.message) || e)); }
    setBusy(false);
  }, [by]);
  useEffect(() => { load(); }, [load]);

  const sum = useMemo(() => summarizeAccess(rows || []), [rows]);
  const usage = useMemo(() => summarizeUsage(rows || []), [rows]);
  const cone = useMemo(() => coneAllowRows(allow || {}, rows || [], 10), [allow, rows]);

  //  5.38: 콘앱 기기 허용·막기 — 저장 뒤 되읽은 값으로 목록을 고친다
  const setConeDev = async (dev, on, how) => {
    if (!on && !window.confirm(`콘앱 기기 ${fmtConeDev(dev)} 를 막습니다.\n\n· 그 폰은 다음에 콘앱을 열 때 이용 안내 화면을 봅니다.\n· 다시 열려면 QR 이나 기기 번호로 허용하면 됩니다.`)) return;
    setMsg('');
    try {
      const r = await fbSetConeAllow(by, dev, on, how);
      if (!r || !r.ok) { setMsg(`저장하지 못했습니다 — ${(r && r.reason) || '알 수 없음'}`); return false; }
      setMsg(on ? `기기 ${fmtConeDev(dev)} 를 허용했습니다.` : `기기 ${fmtConeDev(dev)} 를 막았습니다.`);
      try { setAllow(await fbGetConeAllow(by)); } catch (e) { console.warn('[콘앱 허가] 목록 다시 읽기 실패', e); setAllowErr(String((e && e.message) || e)); }
      return true;
    } catch (e) {
      console.warn('[콘앱 허가] 저장 실패', e);
      setMsg(`저장하지 못했습니다 — ${String((e && e.message) || e)}`);
      return false;
    }
  };
  const devInNorm = normConeDevInput(devIn);

  const turnOn = async (name) => {
    if (!window.confirm(`${name} 님의 접근을 켭니다(온).\n\n· 바로 로그인해서 쓸 수 있게 됩니다.\n· 다시 막으려면 인원 관리에서 끄면 됩니다.`)) return;
    setMsg('');
    const r = await fbSetStaffOff(by, name, false);
    setMsg(r && r.ok ? `${name} 님 접근을 켰습니다.` : '저장 실패 — 네트워크를 확인하세요.');
  };

  const maxDev = Math.max(1, ...sum.coneByDay.map((d) => d.devices));
  return (
    <div className="space-y-2" data-accesslog="1">
      <div className="rounded-btn border border-line bg-ink-900 px-3 py-2 text-xs2 text-dim-200 space-y-1">
        <div>최근 {DAYS}일 기록입니다. 소유자·클로드는 집계에서 뺍니다. 기록은 4.69 를 올린 날부터 쌓입니다.</div>
        <button type="button" onClick={load} disabled={busy}
          className="text-xxs px-3 rounded-pill bg-ink-800 hover:bg-ink-750 text-dim-100 border border-line-strong font-bold disabled:opacity-50" style={{ minHeight: 36 }}>
          {busy ? '읽는 중…' : '🔄 새로 고침'}
        </button>
      </div>
      {err && <div className="rounded-btn border px-3 py-2 text-xs2 bg-red-950/40 border-red-800/60 text-red-200">접속 기록을 읽지 못했습니다 — {err}</div>}
      {msg && <div className="rounded-btn border border-line bg-ink-900 px-3 py-2 text-xs2 text-dim-100">{msg}</div>}
      {rows && (
        <>
          <div className="rounded-btn border border-line bg-ink-900 px-3 py-2 space-y-1" data-accesslog-denied="1">
            <div className="text-sm2 font-bold text-dim-100">🔒 막힌 뒤 접속시도 — 모두 {sum.deniedTotal}회</div>
            {sum.denied.length === 0
              ? <div className="text-xs2 text-dim-300">아직 시도한 사람이 없습니다.</div>
              : sum.denied.map((o) => (
                <div key={o.name} className="flex items-center gap-2 text-xs2 text-dim-200 border-t border-line pt-1" data-accesslog-row={o.name}>
                  <div className="min-w-0 flex-1">
                    <b className="text-dim-100">{o.name}</b> · {o.total}회 · {o.dayCount}일 · 기기 {o.devCount}대
                    <div className="text-dim-400">처음 {fmtAt(o.first)} · 마지막 {fmtAt(o.last)}</div>
                  </div>
                  {off[o.name]
                    ? <button type="button" onClick={() => turnOn(o.name)} className="text-xxs px-3 rounded-pill bg-emerald-900 text-emerald-100 font-bold shrink-0" style={{ minHeight: 36 }}>ON 으로</button>
                    : <span className="text-xxs text-dim-400 shrink-0">이미 켜짐</span>}
                </div>
              ))}
          </div>
          <div className="rounded-btn border border-line bg-ink-900 px-3 py-2 space-y-1" data-accesslog-cone="1">
            <div className="text-sm2 font-bold text-dim-100">📱 콘앱 사용 — 기기 {sum.coneDevices}대</div>
            {sum.coneDevices === 0
              ? <div className="text-xs2 text-dim-300">아직 기록이 없습니다. 콘앱을 연 기기가 하루 첫 실행마다 한 번 남깁니다.</div>
              : (
                <>
                  <div className="text-xs2 text-dim-200">쓴 날 수 — 하루뿐 {sum.coneOnce}대 · 2~3일 {sum.coneFew}대 · 4일 이상 {sum.coneMany}대</div>
                  {sum.coneByDay.map((d) => (
                    <div key={d.day} className="flex items-center gap-2 text-xs2 text-dim-200">
                      <span className="w-10 shrink-0 text-dim-400">{fmtDay(d.day)}</span>
                      <span className="h-2 rounded bg-sky-700" style={{ width: `${Math.max(6, Math.round((d.devices / maxDev) * 70))}%` }} />
                      <span>{d.devices}대 <span className="text-dim-400">(기존 {d.back} · 신규 {d.fresh})</span></span>
                    </div>
                  ))}
                  <div className="text-xxs text-dim-400">신규 = 그 기기가 기록에 처음 나타난 날. 기록 첫날에 보인 기기는 그 전부터 쓰던 기존 기기로 셉니다.</div>
                </>
              )}
          </div>
          <div className="rounded-btn border border-line bg-ink-900 px-3 py-2 space-y-1" data-accesslog-coneallow="1">
            <div className="text-sm2 font-bold text-dim-100">🔑 콘앱 허가 기기 — {allow ? `${cone.allowed.length}대` : (allowErr ? '못 읽음' : '읽는 중')}</div>
            <div className="text-xxs text-dim-400">허가된 기기만 콘앱을 씁니다. 막힌 폰은 이용 안내와 QR 을 봅니다 — 그 QR 을 이 폰 카메라로 찍거나, 화면의 기기 번호를 아래에 넣어 허용합니다. 소유자·클로드 기기는 늘 열립니다.</div>
            {allowErr && <div className="text-xs2 text-red-200">허가 기기를 읽지 못했습니다 — {allowErr}</div>}
            <div className="flex items-center gap-2">
              <input value={devIn} onChange={(e) => setDevIn(e.target.value)} placeholder="기기 번호 (예 tt98 jeqb 7ued)" data-coneallow-input="1"
                className="flex-1 min-w-0 bg-ink-950 border border-line rounded-btn px-2 text-sm2 text-dim-100" style={{ minHeight: 40 }} />
              <button type="button" disabled={!isConeDevId(devInNorm)} onClick={async () => { if (await setConeDev(devInNorm, true, 'code')) setDevIn(''); }} data-coneallow-add="1"
                className="text-xxs px-3 rounded-pill bg-emerald-900 text-emerald-100 font-bold shrink-0 disabled:opacity-40" style={{ minHeight: 36 }}>허용</button>
            </div>
            {allow && cone.allowed.map((o) => (
              <div key={o.dev} className="flex items-center gap-2 text-xs2 text-dim-200 border-t border-line pt-1" data-coneallow-row={o.dev}>
                <div className="min-w-0 flex-1">
                  <b className="text-dim-100">{fmtConeDev(o.dev)}</b> · 쓴 날 {o.days}일{o.last ? ` · 마지막 ${fmtDay(o.last)}` : ''}
                  <div className="text-dim-400">{coneAllowHowLabel(o.how)} · {fmtAt(o.at)}</div>
                </div>
                <button type="button" onClick={() => setConeDev(o.dev, false)} className="text-xxs px-3 rounded-pill bg-red-950 text-red-200 border border-red-800/60 font-bold shrink-0" style={{ minHeight: 36 }}>막기</button>
              </div>
            ))}
            {allow && cone.waiting.length > 0 && (
              <>
                <div className="text-xs2 font-bold text-dim-100 pt-1">허가 없이 연 기기 — 최근 순 {cone.waiting.length}대</div>
                {cone.waiting.map((o) => (
                  <div key={o.dev} className="flex items-center gap-2 text-xs2 text-dim-300" data-coneallow-wait={o.dev}>
                    <div className="min-w-0 flex-1">{fmtConeDev(o.dev)} · 쓴 날 {o.days}일 · 마지막 {fmtDay(o.last)}</div>
                    <button type="button" onClick={() => setConeDev(o.dev, true, 'code')} className="text-xxs px-3 rounded-pill bg-emerald-900 text-emerald-100 font-bold shrink-0" style={{ minHeight: 36 }}>허용</button>
                  </div>
                ))}
              </>
            )}
          </div>
          <div className="rounded-btn border border-line bg-ink-900 px-3 py-2 space-y-2" data-accesslog-usage="1">
            <div className="text-sm2 font-bold text-dim-100">📡 다운로드 사용량 — 누가 얼마나</div>
            {usage.length === 0
              ? <div className="text-xs2 text-dim-300">아직 기록이 없습니다. 5.08 을 받은 기기와 수집기가 받은 양을 5분마다 올립니다.</div>
              : usage.slice(0, 7).map((d) => (
                <div key={d.day} className="space-y-1 border-t border-line pt-1" data-accesslog-usageday={d.day}>
                  <div className="text-xs2 font-bold text-dim-100">{fmtDay(d.day)} · 합계 {fmtBytes(d.total)}</div>
                  {d.kinds.map((k) => (
                    <div key={k.kind} className="text-xs2 text-dim-200" data-accesslog-usagekind={k.kind}>
                      <b className="text-dim-100">{usageKindLabel(k.kind)}</b> · {fmtBytes(k.bytes)}{k.kind === 'collector' ? '' : ` · 기기 ${k.devices}대`}
                    </div>
                  ))}
                  <div className="text-xxs text-dim-400">많이 받은 순</div>
                  {d.top.map((w) => (
                    <div key={w.who + w.kind} className="pl-3 text-xs2 text-dim-300">{w.who} · {fmtBytes(w.bytes)}{w.kind === 'collector' ? '' : ` · 기기 ${w.devices}대`}</div>
                  ))}
                </div>
              ))}
            <div className="text-xxs text-dim-400">받은 본문 바이트를 센 값이라 구글 청구서보다 조금 적습니다. 어느 쪽이 큰지 가리는 용도입니다. 기록은 5.08 을 받은 기기부터 쌓이고 수집기는 합계만 올립니다.</div>
          </div>
          <div className="rounded-btn border border-line bg-ink-900 px-3 py-2 space-y-2" data-accesslog-voy="1">
            <div className="text-sm2 font-bold text-dim-100">🚢 콘앱 선박별 사용 — 동방 · PCTC</div>
            {sum.voyByDay.length === 0
              ? <div className="text-xs2 text-dim-300">아직 기록이 없습니다. 콘앱 3.04 부터 배를 열 때마다 기기·배·부두를 하루 한 번 남깁니다.</div>
              : sum.voyByDay.slice(0, 7).map((d) => (
                <div key={d.day} className="space-y-1 border-t border-line pt-1" data-accesslog-voyday={d.day}>
                  <div className="text-xs2 font-bold text-dim-100">{fmtDay(d.day)}</div>
                  {d.piers.map((g) => (
                    <div key={g.pier || 'none'} className="text-xs2 text-dim-200" data-accesslog-pier={g.pier || 'none'}>
                      <div><b className="text-dim-100">{conePierLabel(g.pier)}</b> · 기기 {g.devices}대 <span className="text-dim-400">(기존 {g.back} · 신규 {g.fresh})</span></div>
                      {g.ships.map((x) => (
                        <div key={x.key} className="pl-3 text-dim-300">{x.vsl} · {x.devices}대 <span className="text-dim-400">(기존 {x.back} · 신규 {x.fresh})</span></div>
                      ))}
                    </div>
                  ))}
                </div>
              ))}
            <div className="text-xxs text-dim-400">기기마다 «그 날 그 배» 한 번만 셉니다. 한 기기가 두 부두의 배를 열었으면 양쪽에 한 번씩 들어갑니다. 최근 7일까지 보입니다.</div>
          </div>
        </>
      )}
    </div>
  );
}
