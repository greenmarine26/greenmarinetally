// 관리앱 «출입» 맨 위 — DB 출입증 사용 요청(익명 uid 칸) 목록과 승인·거부·거두기. 목록·처리는 대리 창구(op reqList·approve · 5.57 검수사 구글 계정 토큰 필수 — 없으면 창구 글 «구글 로그인이 필요합니다»가 그 자리에)로만(5.56 02c · 검수사 2026-12-15 «네»).
//   요청서 이름 옆에 «그 기기 번호의 30일 접속 기록 이름»(창구가 access_log 로 찾아 붙임)을 나란히 — 같으면 ✓, 거기에 검수사 명단 이름이면 ★. 명단은 자동으로 들어가지 않는다(표시만).
//   접힌 한 줄로 시작한다(«출입» 화면 구조는 그대로 · 펼칠 때만 창구에 묻는다). 실패는 그 자리에 글로 보인다.
import React, { useState } from 'react';
import { dbReqCall } from '../guardApi.js';

const APP_LABEL = { tally: '검수앱', cone: '콘앱' };
const fmt = (ms) => { const t = Number(ms) || 0; if (!t) return ''; const d = new Date(t + 9 * 3600e3); return d.toISOString().slice(5, 16).replace('T', ' '); };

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
  const act = async (q, a) => {
    setErr(''); setBusy(q.uid + a);
    const j = await dbReqCall('approve', { app: q.app, uid: q.uid, act: a });
    setBusy('');
    if (!j || !j.ok) { setErr(`${a === 'ok' ? '승인' : a === 'no' ? '거부' : a === 'unowner' ? '소유자 묶음 거두기' : '거두기'}를 하지 못했습니다 — ${(j && j.why) || '창구 응답 없음'}`); return; }
    await load();
  };
  const waitN = (rows || []).filter((q) => q.st === 'wait').length;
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
          {rows && rows.length > 0 && <div data-dbreq-warn="1" style={{ fontSize: 12, color: '#f0c040' }}>✓ ★ 는 요청서가 스스로 적은 기기 번호 기준입니다 — 위조할 수 있으니 본인에게 확인한 뒤 승인하십시오.</div>}
          {rows && !rows.length && <div style={{ fontSize: 13, color: '#9aa7b4' }}>요청이 없습니다.</div>}
          {(rows || []).map((q) => (
            <div key={q.app + q.uid} data-dbreq-row={q.uid} data-dbreq-same={q.same ? '1' : '0'} data-dbreq-listed={q.listed ? '1' : '0'}
              style={{ border: `1px solid ${q.listed ? '#3ddc84' : '#324155'}`, borderRadius: 10, padding: '6px 8px', background: q.listed ? '#12301f' : '#1a222c' }}>
              <div style={{ fontSize: 15, fontWeight: 800 }}>
                {q.listed ? '★ ' : ''}{q.name || '(이름 없음)'} <span style={{ fontSize: 12, color: '#9aa7b4' }}>{APP_LABEL[q.app] || q.app} · {fmt(q.at)}{q.st === 'ok' ? ' · 승인됨' : q.st === 'no' ? ' · 거부됨' : q.st === 'revoked' ? ' · 거둠' : ''}</span>
              </div>
              <div style={{ fontSize: 12, color: q.same ? '#3ddc84' : '#f0c040' }}>
                기록 이름 {q.logNames && q.logNames.length ? q.logNames.join(' · ') : '없음'}{q.same ? ' ✓ 같음' : ''}{q.dev ? ` · 기기 ${q.dev}` : ''}
              </div>
              {q.memo ? <div style={{ fontSize: 12, color: '#c3ccd6' }}>💬 {q.memo}</div> : null}
              <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                {q.st === 'wait' && <button type="button" data-dbreq-ok={q.uid} disabled={!!busy} onClick={() => act(q, 'ok')} style={{ minHeight: 36, padding: '0 14px', borderRadius: 8, border: 0, background: '#3ddc84', color: '#0d1318', fontWeight: 900 }}>승인</button>}
                {q.st === 'wait' && <button type="button" data-dbreq-no={q.uid} disabled={!!busy} onClick={() => act(q, 'no')} style={{ minHeight: 36, padding: '0 14px', borderRadius: 8, border: '1px solid #ff6b6b', background: 'transparent', color: '#ff9a9a', fontWeight: 900 }}>거부</button>}
                {q.passed && <button type="button" data-dbreq-revoke={q.uid} disabled={!!busy} onClick={() => act(q, 'revoke')} style={{ minHeight: 36, padding: '0 14px', borderRadius: 8, border: '1px solid #47607a', background: 'transparent', color: '#c3ccd6' }}>거두기</button>}
              </div>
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
