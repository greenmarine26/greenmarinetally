// 관리앱 입구 «검수사 구글 계정으로 들어가기» 줄(5.57) — 주인 일(DB 출입 승인·거두기·소유자 묶기·관리자 지정·회수·퇴사·복구 코드)은 창구가 검수사 구글 계정 토큰을 확인했을 때만 된다.
//   관리앱 맨 위와 잠근 판 요청서 화면에 같은 줄을 쓴다. 들어와 있으면 계정 이메일 한 줄, 아니면 큰 단추. 실패 까닭은 그 자리에 글로(data-google-why).
//   검수사 2026-12-15 17:03 «관리앱을 독립시켜서 저혼자만 사용할려고 했던건데» · 19:26 «두개를 동시에 합니다».
import React, { useEffect, useState } from 'react';
import { googleOwner, googleNow } from '../googleOwner.js';
import { googleButtonLabel, markNotice, isStandalone, isIos, CHROME_LABEL } from '../googleOwnerCore.js';   // 5.57-02 — 단추 글·크롬 탭 안내는 판정 한 벌

export default function GoogleOwnerBar({ compact = false, hideOk = false }) {   // hideOk — 새 출입 장 머리: 들어와 있으면(또는 아직 확인 중이면) 그리지 않는다
  const [now, setNow] = useState(null);   // { google, email, owner }
  const [st, setSt] = useState(googleOwner.state());
  useEffect(() => {
    let alive = true;
    googleNow().then((v) => { if (alive) setNow(v); });
    const off = googleOwner.on((s) => { if (!alive) return; setSt(s); if (!s.busy) googleNow().then((v) => { if (alive) setNow(v); }); });
    return () => { alive = false; off(); };
  }, []);
  const go = () => { googleOwner.signIn(); };
  //  B2 — 공용 PC 에서 쓰고 떠날 때. 이 기기의 소유자 출입증을 거두고 로그아웃한다(잠근 판이면 이 기기는 승인 전으로 돌아간다)
  const out = () => {
    if (!window.confirm('구글에서 나갈까요?\n\n이 기기의 소유자 출입증을 거두고 로그아웃합니다. 잠근 판에서는 이 기기가 승인 전 상태가 됩니다(공용 PC 에서 쓰고 떠날 때).')) return;
    googleOwner.signOut().then(() => googleNow().then(setNow));
  };
  const okOwner = st.ok || (now && now.google && now.owner);
  const email = st.email || (now && now.email) || '';
  const box = { borderRadius: 12, padding: compact ? '6px 10px' : '8px 12px', flex: 'none' };
  if (hideOk && (okOwner || (!now && !st.why))) return null;
  if (okOwner) {
    return (
      <div data-google-owner="ok" style={{ ...box, background: '#12301f', border: '1px solid #3ddc84', color: '#3ddc84', fontSize: 13, fontWeight: 700 }}>
        검수사 구글 계정으로 들어와 있습니다{email ? ` · ${email}` : ''} — 주인 일(출입 승인·관리자 지정·회수·퇴사·복구 코드)을 할 수 있습니다.
        <button type="button" data-google-out="1" onClick={out} disabled={st.busy}
          style={{ marginLeft: 8, minHeight: 36, padding: '0 10px', borderRadius: 8, border: '1px solid #3ddc84', background: 'transparent', color: '#3ddc84', fontSize: 13, fontWeight: 800 }}>구글에서 나가기</button>
      </div>
    );
  }
  return (
    <div data-google-owner="need" style={{ ...box, background: '#1a222c', border: '1px solid #f0c040', display: 'flex', flexDirection: 'column', gap: 6 }}>
      <button type="button" data-google-in="1" onClick={go} disabled={st.busy}
        style={{ minHeight: 48, borderRadius: 10, border: 0, background: '#ffffff', color: '#1f1f1f', fontSize: 16, fontWeight: 900, opacity: st.busy ? 0.6 : 1 }}>
        {st.busy ? '구글 계정 확인 중…' : `G  ${googleButtonLabel(isStandalone() && isIos())}`}
      </button>
      <div style={{ fontSize: 12, color: '#9aa7b4' }}>출입 승인·관리자 지정·회수·퇴사·복구 코드는 구글 계정으로 들어온 뒤에만 됩니다. 관리앱 비밀번호만으로는 안 됩니다.</div>
      {markNotice() ? <div data-google-mark="1" style={{ fontSize: 14, fontWeight: 800, color: '#f0c040' }}>{markNotice()}</div> : null}
      {st.note ? <div data-google-note="1" role="status" style={{ fontSize: 13, color: '#c3ccd6' }}>{st.note}</div> : null}
      {st.why ? <div data-google-why="1" role="status" style={{ fontSize: 13, color: '#ff9a9a' }}>{st.why}</div> : null}
      {st.chrome ? (   /* 5.58-03 — 설치한 앱에서 구글 창이 떠 있는 동안(결과가 안 돌아올 수 있다)과 실패 뒤 */
        <button type="button" data-google-chrome="1" onClick={() => googleOwner.viaChrome()}
          style={{ minHeight: 44, borderRadius: 10, border: '1px solid #f0c040', background: 'transparent', color: '#f0c040', fontSize: 14, fontWeight: 800 }}>{CHROME_LABEL}</button>
      ) : null}
    </div>
  );
}
