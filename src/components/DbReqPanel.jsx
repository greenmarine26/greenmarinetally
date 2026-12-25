// 관리앱 «출입» 맨 위 — DB 출입증 사용 요청(익명 uid 칸) 목록과 승인·거부·거두기. 목록·처리는 대리 창구(op reqList·approve · 5.57 검수사 구글 계정 토큰 필수 — 없으면 창구 글 «구글 로그인이 필요합니다»가 그 자리에)로만(5.56 02c · 검수사 2026-12-15 «네»).
//   요청서 이름 옆에 «그 기기 번호의 30일 접속 기록 이름»(창구가 access_log 로 찾아 붙임)을 나란히 — 같으면 ✓, 거기에 검수사 명단 이름이면 ★. 명단은 자동으로 들어가지 않는다(표시만).
//   접힌 한 줄로 시작한다(«출입» 화면 구조는 그대로 · 펼칠 때만 창구에 묻는다). 실패는 그 자리에 글로 보인다.
import React, { useState, useEffect } from 'react';
import { dbReqCall } from '../guardApi.js';
import { isAutoReq, beforeOf } from '../dbReqAuto.js';   // 5.58-04 막힌 폰이 저절로 알린 줄인가(폰 화면과 한 벌)
import { sharedReqOf } from '../sharedPc.js';   // 5.58-02 회사 공용 PC 신청인가(이 기기 판정과 한 벌)

const APP_LABEL = { tally: '검수앱', cone: '콘앱' };
const fmt = (ms) => { const t = Number(ms) || 0; if (!t) return ''; const d = new Date(t + 9 * 3600e3); return d.toISOString().slice(5, 16).replace('T', ' '); };

const usedAt = (ms) => (!ms ? '아직 안 들어옴' : fmt(ms).slice(0, 5) === fmt(Date.now()).slice(0, 5) ? `오늘 ${fmt(ms).slice(6)}` : fmt(ms));

export default function DbReqPanel() {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState(null);
  const [owners, setOwners] = useState([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');
  const load = async () => {
    setErr(''); setBusy('list');
    const j = await dbReqCall('reqList');
    setBusy('');
    if (!j || !j.ok) { setErr((j && j.why) || '목록을 받지 못했습니다.'); return; }
    setRows(Array.isArray(j.rows) ? j.rows : []);
    setOwners(Array.isArray(j.owners) ? j.owners : []);
  };
  //  5.58 — 승인한 뒤 10분 동안 30초마다 목록을 다시 읽어 «✅ 승인 뒤 들어옴»이 저절로 뜨게(검수사 2026-12-16 15:54 «열어줘도 … 되는지 안되는지 모름»)
  const [watchUntil, setWatchUntil] = useState(0);
  useEffect(() => {
    if (!open || !watchUntil) return undefined;
    const tm = setInterval(() => { if (Date.now() > watchUntil) { setWatchUntil(0); return; } load(); }, 30000);
    return () => clearInterval(tm);
  }, [open, watchUntil]);   // eslint-disable-line react-hooks/exhaustive-deps
  const act = async (q, a) => {
    setErr(''); setBusy(q.uid + a);
    const j = await dbReqCall('approve', { app: q.app, uid: q.uid, act: a });
    setBusy('');
    if (!j || !j.ok) { setErr(`${a === 'ok' ? '승인' : a === 'no' ? '거부' : a === 'unowner' ? '소유자 묶음 거두기' : '거두기'}를 하지 못했습니다 — ${(j && j.why) || '창구 응답 없음'}`); return; }
    if (a === 'ok') setWatchUntil(Date.now() + 10 * 60e3);
    await load();
  };
  const waitN = (rows || []).filter((q) => q.st === 'wait').length;
  //  5.58-02 — 승인된 공용 PC 는 따로 묶고, 주인으로 묶인 기기(검수사 본인)의 처리 끝난 줄은 뺀다(내 것을 내가 승인·거두는 일이 없게 · 주인은 들어온 때가 기록되지 않아 «아직 안 들어옴»이 틀린 말이 된다). 대기 중인 것은 누구 것이든 보인다.
  const pcs = (rows || []).filter((q) => sharedReqOf(q) && q.st === 'ok' && q.passed);
  const list = (rows || []).filter((q) => !pcs.includes(q) && (q.st === 'wait' || !q.owner)).sort((a, b) => Number(b.st === 'wait') - Number(a.st === 'wait'));   // 5.58-04 기다리는 줄을 맨 위로(나머지 차례는 창구가 준 대로)
  return (
    <div data-dbreq="1" style={{ background: '#161d25', color: '#e8edf2', borderRadius: 12, padding: '6px 10px', flex: 'none' }}>
      <button type="button" data-dbreq-toggle="1" onClick={() => { const o = !open; setOpen(o); if (o) load(); }}
        style={{ width: '100%', minHeight: 40, display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'transparent', color: '#f0c040', border: 0, fontSize: 15, fontWeight: 900 }}>
        <span>DB 출입 요청{rows ? ` ${waitN}건` : ''}</span><span style={{ fontSize: 13, color: '#9aa7b4' }}>{open ? '접기' : '펼치기'}</span>
      </button>
      {open && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 260, overflowY: 'auto' }}>
          {busy === 'list' && <div style={{ fontSize: 13, color: '#9aa7b4' }}>요청을 읽고 있습니다…</div>}
          {err && <div data-dbreq-err="1" role="status" style={{ fontSize: 13, color: '#ff9a9a' }}>{err}</div>}
          {list.some((q) => !sharedReqOf(q)) && <div data-dbreq-warn="1" style={{ fontSize: 12, color: '#f0c040' }}>✓ ★ 는 요청서가 스스로 적은 기기인식번호 기준입니다 — 위조할 수 있으니 본인에게 확인한 뒤 승인하십시오.</div>}
          {rows && !list.length && !pcs.length && <div style={{ fontSize: 13, color: '#9aa7b4' }}>요청이 없습니다.</div>}
          {list.map((q) => { const pc = sharedReqOf(q), star = q.listed && !pc; return (   // 공용 PC 이름은 사람 이름이 아니라 ★·기록 이름 대조를 하지 않는다
            <div key={q.app + q.uid} data-dbreq-row={q.uid} data-dbreq-same={q.same ? '1' : '0'} data-dbreq-listed={star ? '1' : '0'} data-dbreq-pc={pc ? '1' : undefined}
              style={{ border: `1px solid ${star ? '#3ddc84' : pc && q.st === 'wait' ? '#f0c040' : '#324155'}`, borderRadius: 10, padding: '6px 8px', background: star ? '#12301f' : '#1a222c' }}>
              <div style={{ fontSize: 15, fontWeight: 800 }}>
                {pc ? '🖥 공용 PC · ' : star ? '★ ' : ''}{q.name || '(이름 없음)'} <span style={{ fontSize: 12, color: '#9aa7b4' }}>{APP_LABEL[q.app] || q.app} · {pc ? '신청 ' : ''}{fmt(q.at)}{q.st === 'ok' ? ' · 승인됨' : q.st === 'no' ? ' · 거부됨' : q.st === 'revoked' ? ' · 거둠' : ''}</span>
              </div>
              {!pc && <div style={{ fontSize: 12, color: q.same ? '#3ddc84' : '#f0c040' }}>
                기록 이름 {q.logNames && q.logNames.length ? q.logNames.join(' · ') : '없음'}{q.same ? ' ✓ 같음' : ''}{q.dev ? ` · 기기 ${q.dev}` : ''}
              </div>}
              {q.prevApproved && q.prevApproved.length && !(q.st === 'wait' && isAutoReq(q) && (beforeOf(q, rows) || {}).st !== 'ok') ? <div data-dbreq-prev={q.uid} style={{ fontSize: 12, color: '#3ddc84' }}>🔁 전에 승인된 기기({q.prevApproved.join(' · ')}) — 같은 {pc ? '컴퓨터' : '폰'}인데 출입 번호가 바뀌었습니다</div> : null}
              {q.st === 'ok' && q.passed ? <div data-dbreq-seen={q.seenAt ? 'in' : 'wait'} style={{ fontSize: 13, fontWeight: 800, color: q.seenAt ? '#3ddc84' : '#f0c040' }}>
                {q.seenAt ? `✅ 승인 뒤 들어옴 ${fmt(q.seenAt).slice(6)}` : `⏳ 승인됨 — 아직 안 들어옴${watchUntil ? ' (30초마다 다시 봅니다)' : ''} · 그 폰 화면이 켜져 있으면 15초 안에 열립니다`}
              </div> : null}
              {q.st === 'wait' && isAutoReq(q) ? <div data-dbreq-auto={q.uid} style={{ fontSize: 13, fontWeight: 800, color: '#f0c040' }}>⚡ 쓰던 폰이 막혀 앱이 저절로 알렸습니다(요청서 아님) — 본인에게 확인하고 여십시오</div> : null}
              {q.st === 'wait' && isAutoReq(q) ? (() => { const b = beforeOf(q, rows); return b && b.st === 'ok' ? null : <div data-dbreq-before={q.uid} style={{ fontSize: 13, fontWeight: 800, color: '#ff9a9a' }}>{b ? `⚠ 이 폰의 앞 번호는 검수사님이 ${b.st === 'no' ? '거부' : '거두'}${b.st === 'no' ? '하신' : '신'} 것입니다(${fmt(b.at)} 요청)` : '⚠ 이 폰을 전에 승인한 기록이 없습니다'}</div>; })() : null}
              {q.memo && !pc && !isAutoReq(q) ? <div style={{ fontSize: 12, color: '#c3ccd6' }}>💬 {q.memo}</div> : null}
              <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                {q.st === 'wait' && <button type="button" data-dbreq-ok={q.uid} disabled={!!busy} onClick={() => act(q, 'ok')} style={{ minHeight: 36, padding: '0 14px', borderRadius: 8, border: 0, background: '#3ddc84', color: '#0d1318', fontWeight: 900 }}>{pc ? '공용 PC로 승인' : isAutoReq(q) ? '긴급 승인' : '승인'}</button>}
                {q.st === 'wait' && <button type="button" data-dbreq-no={q.uid} disabled={!!busy} onClick={() => act(q, 'no')} style={{ minHeight: 36, padding: '0 14px', borderRadius: 8, border: '1px solid #ff6b6b', background: 'transparent', color: '#ff9a9a', fontWeight: 900 }}>거부</button>}
                {q.passed && <button type="button" data-dbreq-revoke={q.uid} disabled={!!busy} onClick={() => act(q, 'revoke')} style={{ minHeight: 36, padding: '0 14px', borderRadius: 8, border: '1px solid #47607a', background: 'transparent', color: '#c3ccd6' }}>거두기</button>}
              </div>
            </div>
          ); })}
          {pcs.length > 0 && <div data-dbreq-pcs={pcs.length} style={{ fontSize: 14, fontWeight: 900, color: '#f0c040', marginTop: 4 }}>🖥 공용 PC {pcs.length}대</div>}
          {pcs.map((q) => (
            <div key={'pc' + q.uid} data-dbreq-pcrow={q.uid} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, border: '1px solid #324155', borderRadius: 10, padding: '6px 8px', background: '#1a222c' }}>
              <div><div style={{ fontSize: 15, fontWeight: 800 }}>{q.name || '(이름 없음)'}</div>
                <div style={{ fontSize: 12, color: '#9aa7b4' }}>{q.owner ? '검수사 구글 계정으로 들어가 있습니다' : `마지막 사용 ${usedAt(q.seenAt)}`}</div></div>
              {/* 공용 PC 에서 검수사 구글 계정으로 들어간 채면 창구가 보통 거두기를 받지 않는다 — 주인 묶음째 거둔다 */}
              <button type="button" data-dbreq-revoke={q.uid} disabled={!!busy} onClick={() => act(q, q.owner ? 'unowner' : 'revoke')} style={{ minHeight: 36, padding: '0 14px', borderRadius: 8, border: '1px solid #47607a', background: 'transparent', color: '#c3ccd6', flex: 'none' }}>거두기</button>
            </div>
          ))}
          {owners.length > 0 && <div data-dbreq-owners="1" style={{ fontSize: 13, fontWeight: 800, color: '#9aa7b4', marginTop: 4 }}>소유자로 묶인 기기(검수사 구글 계정) {owners.length}대</div>}
          {owners.map((o) => (
            <div key={'own' + o.uid} data-dbreq-owner={o.uid} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, border: '1px solid #324155', borderRadius: 10, padding: '4px 8px', fontSize: 12 }}>
              <span>{o.uid.slice(0, 10)}… · {fmt(o.at)}</span>
              <button type="button" data-dbreq-unowner={o.uid} disabled={!!busy} onClick={() => act({ app: 'tally', uid: o.uid }, 'unowner')} style={{ minHeight: 32, padding: '0 12px', borderRadius: 8, border: '1px solid #47607a', background: 'transparent', color: '#c3ccd6' }}>거두기</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
