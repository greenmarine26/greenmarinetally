// 콘앱 기기 부품 — 관리앱 «출입 › 콘앱 기기»의 사용 기기 칩 · 칩을 누르면 뜨는 판([막기]) · «급할 때 — 요청 없이 직접 열기»(막힌 기기 목록 · 기기인식번호로 열기)
//   5.38 «🔑 콘앱 허가 기기» → 5.42 [목록] 화면 → 5.43 칩·판으로 바꿨다. 저장(fbSetConeAllow)·되읽기는 그대로, 기기 판정은 ownerBoard.coneDevBoard 한 벌.
//   검수사 2026-12-06 23:56 «콘앱도 지금 관리처럼 해주시고» · 2026-12-04 «새로 추가는 제가 승인한 사람만 쓸수있게 제폰 큐알로만».
//   ⚠ 구독하지 않는다 — 기기 목록·접속 기록은 관리앱이 열 때 한 번 읽어 넘긴다.
import React, { useCallback, useState } from 'react';
import { fbGetConeAllow, fbSetConeAllow } from '../firebase.js';
import { fmtConeDev, normConeDevInput, isConeDevId, coneAllowHowLabel } from '../coneAllow.js';
import { fmtDayMD } from '../ownerBoard.js';
import { C, BTN_LINE, TONE, Sheet, GateNotice } from './ownerUi.jsx';
import { useBackLayer } from '../backHandler.js';

/**
 * 기기 열기·막기 저장 — 저장 뒤 되읽은 허가 목록을 onAllow 로 넘긴다. 결과는 notify({kind,text}) 로 알린다. 저장했으면 true.
 *   막기는 한 번 묻는다. 사용 요청 칸을 못 비웠으면(reqLeft) 그것도 알린다(5.42 검수 결함 ②).
 */
export function useConeDevSave({ by, onAllow, notify }) {
  const [busy, setBusy] = useState('');
  const save = useCallback(async (dev, on, how, opt) => {   // 5.44 opt.noAsk = 관리앱 «다시 막기» 판에서 이미 물었다
    if (!on && !(opt && opt.noAsk) && !window.confirm(`콘앱 기기 ${fmtConeDev(dev)} 를 막습니다.\n\n· 그 폰은 다음에 콘앱을 열 때 이용 안내와 사용 요청서를 봅니다.\n· 다시 열려면 사용 요청을 승인하거나 QR·기기인식번호로 열면 됩니다.`)) return false;
    setBusy(dev);
    try {
      const r = await fbSetConeAllow(by, dev, on, how);
      if (!r || !r.ok) { notify({ kind: 'err', text: `저장하지 못했습니다 — ${(r && r.reason) || '알 수 없음'}` }); return false; }
      const left = r.reqLeft ? ' 다만 그 기기의 사용 요청 줄을 지우지 못했습니다 — 네트워크를 확인하고 그 줄에서 [승인]·[거부]를 다시 눌러 주십시오.' : '';
      notify({ kind: r.reqLeft ? 'err' : 'ok', text: `${on ? `기기 ${fmtConeDev(dev)} 를 열었습니다.` : `기기 ${fmtConeDev(dev)} 를 막았습니다.`}${left}` });
      try { const m = await fbGetConeAllow(by); if (onAllow) onAllow(m); }
      catch (e) { console.warn('[콘앱 기기] 목록 다시 읽기 실패', e); notify({ kind: 'err', text: `저장은 했지만 기기 목록을 다시 읽지 못했습니다 — ${String((e && e.message) || e)}` }); }
      return true;
    } catch (e) {
      console.warn('[콘앱 기기] 저장 실패', e);
      notify({ kind: 'err', text: `저장하지 못했습니다 — ${String((e && e.message) || e)}` });
      return false;
    } finally {
      setBusy('');
    }
  }, [by, onAllow, notify]);
  return { save, busy };
}

//  기기 칩 — 앞 넉 자 대문자 · 아래 «쓴 날 · 마지막 날» · 많이 쓸수록 진한 초록(막힌 기기는 빨강 테두리)
export function ConeChip({ o, blocked, onPick }) {
  const line = blocked ? C.R : TONE[o.tone] || C.G3;
  return (
    <button type="button" onClick={() => onPick(o.dev)} data-cone-chip={o.dev} data-cone-tone={blocked ? 'blocked' : o.tone}
      style={{ height: 50, borderRadius: 10, border: `2px solid ${line}`, background: blocked ? C.RB : C.GB, color: '#ffffff', padding: 0, minWidth: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <span style={{ fontSize: 15, fontWeight: 800, letterSpacing: 1, lineHeight: '18px' }}>{o.short || '?'}</span>
      <span style={{ fontSize: 11, color: C.SUB, lineHeight: '14px', whiteSpace: 'nowrap' }}>{o.days}일{o.last ? ` · ${fmtDayMD(o.last)}` : ''}</span>
    </button>
  );
}

//  기기 판 — 기기인식번호 전체 · 30일 쓴 날 · 마지막 날 · 주로 연 배 · 큰 [막기](열린 기기) 또는 [열기](막힌 기기)
export function ConeDevSheet({ o, blocked, busy, notice = null, onNotice, onSave, onClose }) {
  const line = blocked ? C.R : C.G;
  return (
    <Sheet line={line} title={o.full} sub={`콘앱 기기 · ${blocked ? '막힘' : '열림'}`} onClose={onClose} tag={`cone:${o.dev}`}>
      <GateNotice notice={notice} onClose={() => onNotice(null)} />{/* 5.63: 저장 결과·실패는 판 안에(뒤쪽 목록 알림은 부르는 쪽이 숨긴다) */}
      <div style={{ fontSize: 15, color: C.FG }} data-cone-sheet-days={o.days}>최근 30일 쓴 날 <b>{o.days}일</b>{o.last ? <> · 마지막 날 <b>{fmtDayMD(o.last)}</b></> : ' · 기록 없음'}</div>
      <div style={{ fontSize: 14, color: C.SUB }} data-cone-sheet-ships="1">주로 연 배 {o.ships && o.ships.length ? o.ships.map((x) => `${x.vsl}(${x.days}일)`).join(' · ') : '— 기록 없음'}</div>
      {!blocked && o.how ? <div style={{ fontSize: 12, color: C.DIM }}>연 길 — {coneAllowHowLabel(o.how)}{o.by ? ` · ${o.by}` : ''}</div> : null}
      <button type="button" disabled={busy === o.dev} onClick={() => onSave(o.dev, blocked, 'code')} data-cone-toggle={blocked ? 'open' : 'block'}
        style={{ marginTop: 6, minHeight: 56, borderRadius: 12, border: `1px solid ${blocked ? C.G : C.R}`, background: blocked ? C.GB : C.RB, color: blocked ? C.G : C.R, fontSize: 18, fontWeight: 900, opacity: busy === o.dev ? 0.5 : 1 }}>
        {busy === o.dev ? '저장 중…' : blocked ? '열기' : '막기'}
      </button>
    </Sheet>
  );
}

//  «급할 때 — 요청 없이 직접 열기» — 최근 30일 콘앱을 연 기기 중 허가 안 된 기기(쓴 날 많은 순) · 기기인식번호로 열기 칸
//   5.44 — 허가 목록(cone_allow)을 아직 못 읽었으면(ready=false) 막힌 기기 목록과 [열기]를 잠그고 그 사실을 보인다 — 못 읽은 목록을 «아무도 안 열림»으로 읽어
//          열린 기기까지 막힌 기기로 보이던 것(5.43 검수 ①). [다시 읽기]로 다시 읽는다.
export default function ConeDevList({ board, rowsErr, notice, onNotice, onClose, save, busy, ready = true, allowErr = '', onReload = null }) {
  useBackLayer(onClose);   // 5.55: 폰 뒤로가기는 이 목록만 닫는다
  const [devIn, setDevIn] = useState('');
  const [sel, setSel] = useState('');
  const devInNorm = normConeDevInput(devIn);
  const list = (board && board.blocked) || [];
  const selO = ready && sel ? list.find((x) => x.dev === sel) || null : null;
  const pick = (dev) => { onNotice(null); setSel(dev); };
  return (
    <div className="fixed inset-0 z-[45] overflow-y-auto" style={{ background: C.BG, color: C.FG }} data-conedev-list="1">
      <div className="max-w-3xl mx-auto flex flex-col" style={{ padding: '16px 12px', gap: 10 }}>
        <div className="flex items-center" style={{ gap: 8 }}>
          <div className="flex-1 min-w-0">
            <div style={{ fontSize: 18, fontWeight: 900, color: C.R }} data-conedev-blockedn={ready ? list.length : ''}>{ready ? `막힌 기기 ${list.length}대` : '막힌 기기 — 허가 목록 못 읽음'}</div>
            <div style={{ fontSize: 12, color: C.DIM }}>급할 때만 씁니다 · 최근 30일 콘앱을 연 기기 중 열리지 않은 기기 · 쓴 날 많은 순</div>
          </div>
          <button type="button" onClick={onClose} data-conedev-close="1" style={BTN_LINE}>닫기</button>
        </div>
        <GateNotice notice={selO ? null : notice} onClose={() => onNotice(null)} />
        {!ready && (
          <div data-conedev-locked="1" style={{ borderRadius: 10, border: `1px solid ${C.R}`, background: C.RB, color: '#ff9a9a', padding: '10px 12px', fontSize: 14 }}>
            허가 목록을 아직 읽지 못해 어느 기기가 막혔는지 가릴 수 없습니다. 목록과 [열기]를 잠가 두었습니다.{allowErr ? ` — ${allowErr}` : ''}
            {onReload && <button type="button" onClick={onReload} data-conedev-reload="1" style={{ ...BTN_LINE, display: 'block', marginTop: 8, color: '#ffffff' }}>다시 읽기</button>}
          </div>
        )}
        {rowsErr && <div style={{ fontSize: 13, color: '#ff9a9a' }}>접속 기록을 읽지 못해 쓴 날을 셀 수 없습니다 — {rowsErr}</div>}
        <div style={{ background: C.BOX, borderRadius: 10, padding: '8px 10px' }} data-accesslog-coneallow="1">
          <div style={{ fontSize: 14, fontWeight: 700 }}>기기인식번호로 열기</div>
          <div style={{ fontSize: 12, color: C.DIM, marginBottom: 6 }}>막힌 폰 화면에 보이는 기기인식번호를 넣고 [열기]를 누릅니다. 그 폰의 QR 을 이 폰 카메라로 찍어도 됩니다.</div>
          <div className="flex items-center" style={{ gap: 8 }}>
            <input value={devIn} onChange={(e) => setDevIn(e.target.value)} placeholder="기기인식번호 (예 tt98 jeqb 7ued)" data-coneallow-input="1"
              className="flex-1 min-w-0" style={{ minHeight: 44, borderRadius: 10, border: `1px solid ${C.LINE}`, background: C.BG, color: C.FG, padding: '0 10px', fontSize: 15 }} />
            <button type="button" disabled={!ready || !isConeDevId(devInNorm) || !!busy} onClick={async () => { if (await save(devInNorm, true, 'code')) setDevIn(''); }} data-coneallow-add="1"
              style={{ ...BTN_LINE, flex: 'none', border: `1px solid ${C.G}`, background: C.GB, color: C.G, fontWeight: 800, opacity: !ready || !isConeDevId(devInNorm) ? 0.4 : 1 }}>열기</button>
          </div>
        </div>
        {ready && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 }} data-conedev-blocked="1">
            {list.map((o) => <ConeChip key={o.dev} o={o} blocked onPick={pick} />)}
          </div>
        )}
        {ready && list.length === 0 && <div style={{ fontSize: 14, color: C.DIM }}>막힌 채 콘앱을 연 기기가 없습니다.</div>}
      </div>
      {selO && <ConeDevSheet o={selO} blocked busy={busy} notice={notice} onNotice={onNotice} onSave={async (dev) => { if (await save(dev, true, 'code')) setSel(''); }} onClose={() => pick('')} />}
    </div>
  );
}
