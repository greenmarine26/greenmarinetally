// 잠근 판(DB_GATE_ENFORCE)에서 출입증이 없는 검수앱 기기에 보이는 화면 — 사용 요청서(이름·하고 싶은 말)를 이 기기의 익명 uid 칸(db_req/tally/{uid})에 보낸다(5.56 02c · 1단계에서는 보이지 않는다).
//   승인은 소유자가 관리앱 «출입»의 «DB 출입 요청»에서. 검수사는 맨 아래 «검수사 구글 계정으로 들어가기»로 이 기기를 소유자로 묶는다(5.57 — 관리앱 비밀번호로는 묶지 않는다).
//   승인되면 App 이 출입증을 다시 받아 화면이 걷힌다(1분마다 다시 묻기 · 많아야 30번).
import React, { useEffect, useRef, useState, Suspense, lazy } from 'react';
import { sendDbReq, putDbReqTok, readMyDbReq, dbPassReAdmitNow, DB_REQ_NAME_RE } from '../dbPass.js';
import { askNotifyPerm, useReqPushToken, useReqAttachTok, useReqNotifyNote, useReqSendFailText, USE_REQ_TEXT, REQ_PERM_MS } from '../useReq.js';   // 5.70-03 결과 알림 — 막힌 화면(AccessLockScreen)과 한 벌
import { accessDeviceId } from '../accessLog.js';
import { APP_VERSION } from '../utils.js';
import { isSharedPc, sharedPcName, sharedReqOf, plainMemo, SHARED_MEMO } from '../sharedPc.js';   // 5.58-02 회사 공용 PC 신청
import { learnSharedPc } from '../sharedPcLearn.js';
import { readMyCut } from '../dbReqCut.js';   // 약속 위반으로 막은 까닭과 그때 요청서(내 처리 기록에서)
import { AUTO_MEMO, isAutoReq, autoReqName, lastNameHere } from '../dbReqAuto.js';   // 5.58-04 쓰던 폰이 막히면 앱이 저절로 알린다
import { hasOwnerMark } from '../googleOwnerCore.js';   // 5.57-02 — 크롬 탭(?owner=google)이면 구글 입구를 맨 위에
const GoogleOwnerBar = lazy(() => import('./GoogleOwnerBar.jsx'));   // 5.57 — 구글 로그인 손은 이 입구를 펼칠 때만 받는다
const winNotify = () => (typeof window !== 'undefined' ? window.Notification : undefined);
//  5.70-03 — 이 폰의 알림 주소. 요청서는 이것을 기다리지 않는다
//  저절로 알리기·상태 읽기 실패 까닭 — 판정은 useReqSendFailText 한 벌. 쓸모 있는 한글 까닭만 남기고, 아니면 인터넷을 확인하라고 한다.
const autoFailWhy = (reason) => { const t = useReqSendFailText(reason); return t === USE_REQ_TEXT.sendRetry ? '인터넷을 확인해 주십시오.' : t.slice(USE_REQ_TEXT.sendFail.length + 3).replace(/\.?$/, '.'); };
const pushTokOf = (permP) => useReqPushToken({ permP, getTok: () => import('../push.js').then((m) => m.getReqPushToken()), permMs: REQ_PERM_MS });

export default function DbReqScreen({ name = '' }) {
  const [rec, setRec] = useState(undefined);
  const [myName, setMyName] = useState(() => lastNameHere(name));
  const [say, setSay] = useState('');
  const [shared, setShared] = useState(() => isSharedPc());   // 5.58-02 «회사 공용 컴퓨터입니다» — 이미 공용 PC 였던 컴퓨터가 다시 막히면 체크된 채로
  const [pcName, setPcName] = useState(() => (isSharedPc() ? sharedPcName() : ''));
  const filledRef = useRef(false);
  const fillRevoked = (v) => {   // 거둔 공용 PC — 몇 번째 열어도 체크와 컴퓨터 이름을 한 번 채워 둔다(그 뒤 사람이 바꾼 것은 건드리지 않는다)
    const pc = v && v.st === 'revoked' && sharedReqOf(v);
    if (pc && !filledRef.current) { setShared(true); setPcName(pc.name); }
    if (v) filledRef.current = true;
  };
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [gOpen, setGOpen] = useState(false);
  const markTop = hasOwnerMark();   // 5.57-02 — 홈 화면 앱의 «브라우저에서 열어 들어가기»로 열린 크롬 탭이면 구글 입구를 맨 위에(아래 입구는 숨김)
  const [stalled, setStalled] = useState(false);   // 30번 묻고 멈춤 → [다시 확인](02e-7)
  const [round, setRound] = useState(0);
  //  5.58-04 — 이 번호로 낸 요청이 하나도 없고 로그인한 적 있는 폰이면 앱이 한 번 대신 알린다(거둠·거부·대기 칸이 있으면 보내지 않는다 · 처음 읽기에서만 정한다 — 못 읽어 요청서가 한 번 보였으면 사람이 쓰는 것을 덮지 않게 저절로 보내지 않는다)
  const autoRef = useRef(false);
  const [edit, setEdit] = useState(false);   // 저절로 보낸 이름이 틀릴 때 직접 다시 쓰기
  //  5.70-03 — null 이면 칸의 tok 으로 본다 · { pend } 는 아직 모름(알림 줄을 안 보인다) · { tok, why } 는 방금 보낸 것의 결과
  const [nt, setNt] = useState(null);
  const seqRef = useRef(0);   // 다시 보냈으면 앞 요청의 결과가 화면 줄을 덮지 않게
  //  sending = 이미 떠난 요청서. 그것이 닿은 뒤 주소가 나오면 tok 한 칸만 붙인다(화면을 떠나도 붙는다)
  const thenTok = async (sending, permP) => {
    const seq = ++seqRef.current;
    //  permP 가 없으면(아직 묻지 않은 폰) 주소를 받지 않고 알림 줄도 보이지 않는다
    setNt(permP ? { pend: true } : null);
    const tokP = permP ? pushTokOf(permP) : null;
    const r = await sending;
    if (!r.ok) { setNt(null); return r; }
    if (tokP) useReqAttachTok(tokP, (t) => putDbReqTok('tally', t)).then((a) => {
      if (a.why !== 'ok') console.warn('[출입증 요청] 결과 알림을 받지 못합니다(요청은 보냄) —', a.why, a.err || '');
      if (seq === seqRef.current) setNt(a);
    });
    return r;
  };
  const autoSend = async (nm) => {
    //  저절로 보낼 때는 허락 창을 띄우지 않는다. 이미 허락된 폰만 주소를 붙인다. 아직 안 정한 폰(default)은 «모름»이다
    const N = winNotify(), perm = N ? N.permission : 'unsupported';
    const r = await thenTok(sendDbReq({ app: 'tally', name: nm, memo: AUTO_MEMO, dev: accessDeviceId(), ver: APP_VERSION }), perm === 'default' ? null : Promise.resolve(perm));
    if (r.ok) { setRec(r.rec); return; }
    console.warn('[출입증 요청] 저절로 알리기 실패 까닭 —', r.reason); setRec(null); setErr(`관리자에게 저절로 알리지 못했습니다. ${autoFailWhy(r.reason)} 아래 요청서를 보내 주십시오.`);
  };
  //  막힌 까닭 — 칸을 다시 볼 때마다 이 막음의 줄을 찾는다(창구가 막은 뒤 3초까지 늦게 적는다). 네 번 읽어 없으면 그만 · 새 요청이면 지운다
  const [cut, setCut] = useState(null);
  const cutRef = useRef({ at: 0, tries: 0 });
  const lookCut = (v, isOn) => {
    const at = v && v.st === 'revoked' ? Number(v.at) || 0 : 0, c = cutRef.current;
    if (c.at !== at) { cutRef.current = { at, tries: 0 }; setCut(null); }
    if (!at || cutRef.current.tries >= 4) return;
    cutRef.current.tries++;
    readMyCut('tally', v).then((x) => { if (x && isOn() && cutRef.current.at === at) { cutRef.current.tries = 4; setCut(x); } }, (e) => console.warn('[출입증 요청] 막힌 까닭을 읽지 못함 — 다음에 다시 봅니다', e && e.message));
  };
  useEffect(() => {
    let n = 0, alive = true;
    const look = () => readMyDbReq('tally').then((v) => { learnSharedPc(v); if (!alive) return; fillRevoked(v); lookCut(v, () => alive); const nm = !v && !autoRef.current ? autoReqName(name) : ''; autoRef.current = true; if (nm) { autoSend(nm); return; } setRec(v || null); }, (e) => { autoRef.current = true; if (alive) { setRec(null); console.warn('[출입증 요청] 내 요청 상태 읽기 실패 —', e); setErr(`내 요청 상태를 읽지 못했습니다. ${autoFailWhy(e)}`); } });
    look();
    //  5.58 — 처음 10분은 15초마다(승인하면 바로 열리게 · 검수사 2026-12-16 15:54), 그 뒤 1분마다 30번까지(앞 판은 처음부터 1분마다 30번)
    let tm = 0;
    const tick = () => { if (++n > 70) { if (alive) setStalled(true); return; } dbPassReAdmitNow(); look(); tm = setTimeout(tick, n < 40 ? 15000 : 60000); };
    tm = setTimeout(tick, 15000);
    return () => { alive = false; clearTimeout(tm); };
  }, [round]);
  const send = async () => {
    if (busy) return;
    const nm = shared ? pcName.replace(/\s+/g, '') : myName, memo = shared ? SHARED_MEMO : plainMemo(say).replace(/^\s*\[자동\]/, '자동');
    if (shared && !DB_REQ_NAME_RE.test(nm)) { setErr('컴퓨터 이름은 한글·영문·숫자 1~20자로 적어 주십시오.'); return; }
    //  5.70-03 — 알림 허락은 이 누름 안에서 먼저 묻고(폰은 누름 밖에서 허락 창을 띄우지 않는다), 요청서는 답을 기다리지 않고 바로 보낸다
    const permP = askNotifyPerm(winNotify());
    setBusy(true); setErr('');
    const r = await thenTok(sendDbReq({ app: 'tally', name: nm, memo, dev: accessDeviceId(), ver: APP_VERSION }), permP);
    setBusy(false);
    if (!r.ok) { console.warn('[출입증 요청] 보내기 실패 까닭 —', r.reason); setErr(useReqSendFailText(r.reason)); return; }
    learnSharedPc(r.rec);
    setRec(r.rec); setEdit(false);
  };
  //  02e-7 — 만료된 승인(st ok · exp 지남)·거둔 칸은 «요청서 없음»으로 보고 요청서를 다시 쓰게 한다
  const live = rec && !(rec.st === 'revoked' || (rec.st === 'ok' && Number(rec.exp) > 0 && Number(rec.exp) <= Date.now())) ? rec : (rec === undefined ? undefined : null);
  const note = useReqNotifyNote(nt && nt.tok ? { tok: nt.tok } : live, nt ? nt.why : '');
  const inp = { minHeight: 48, borderRadius: 12, border: '1px solid #3a4552', background: '#161d25', color: '#e8edf2', fontSize: 18, padding: '0 12px' };
  const btn = { minHeight: 56, borderRadius: 12, border: 0, background: '#f0c040', color: '#1a1400', fontSize: 18, fontWeight: 900 };
  const box = { borderRadius: 12, background: '#161d25', padding: 14 };
  return (
    <div data-dbreq-screen="1" style={{ position: 'fixed', inset: 0, background: '#0f141a', color: '#eef4fb', overflowY: 'auto', padding: '36px 20px' }}>
      <div style={{ maxWidth: 420, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {markTop && <div data-dbreq-gtop="1"><Suspense fallback={<div style={{ fontSize: 13, color: '#9aa7b4', textAlign: 'center' }}>구글 입구를 받고 있습니다…</div>}><GoogleOwnerBar /></Suspense></div>}
        <div style={{ fontSize: 21, fontWeight: 900, textAlign: 'center' }}>이 기기는 아직 승인되지 않았습니다</div>
        <div style={{ fontSize: 14, color: '#c3ccd6', textAlign: 'center' }}>{live && live.st === 'wait' && isAutoReq(live) && !edit ? '앱이 바뀌면서 이 폰의 출입 번호가 새로 생겼습니다. 화면을 켜 두십시오.' : '관리자에게 사용 요청서를 보내 주십시오. 승인되면 바로 열립니다.'}</div>
        {rec === undefined && <div style={{ fontSize: 14, color: '#9aa7b4', textAlign: 'center' }}>요청 상태를 확인하고 있습니다…</div>}
        {live && live.st === 'wait' && <div data-dbreq-sent="1" style={{ ...box, border: '1px solid #3ddc84', color: '#3ddc84', fontWeight: 700 }}>{isAutoReq(live) ? `${live.name} 님이 쓰시던 폰이라 관리자에게 저절로 알렸습니다. 승인되면 바로 열립니다.` : '요청서를 보냈습니다. 승인을 기다리고 있습니다.'}</div>}
        {live && live.st === 'wait' && !(nt && nt.pend) && (note.on || note.why) && (   // «받을 수 없습니다»는 방금 까닭이 정해진 때만
          <div data-dbreq-notify={note.on ? 'on' : 'off'} style={{ ...box, fontSize: 14, fontWeight: 700, color: note.on ? '#3ddc84' : '#f0c040', wordBreak: 'keep-all' }}>
            {note.on ? '🔔 ' : '🔕 '}{note.text}
            {note.why ? <div data-dbreq-notifywhy="1" style={{ fontSize: 12, fontWeight: 400, color: '#9aa7b4', marginTop: 4 }}>{note.why}</div> : null}
          </div>
        )}
        {live && live.st === 'wait' && isAutoReq(live) && !edit && <button type="button" data-dbreq-edit="1" onClick={() => setEdit(true)} style={{ minHeight: 44, borderRadius: 12, border: '1px solid #47607a', background: 'transparent', color: '#c3ccd6', fontSize: 15 }}>이름이 다르면 직접 쓰기</button>}
        {rec && rec.st === 'revoked' && !live && <div data-dbreq-revoked="1" data-dbreq-cut={cut ? '1' : undefined} style={{ ...box, border: `1px solid ${cut ? '#ff6b6b' : '#f0c040'}`, color: cut ? '#ff9a9a' : '#f0c040', fontWeight: 700, wordBreak: 'keep-all' }}>{cut ? cut.title : '승인이 거두어졌습니다.'} {USE_REQ_TEXT.cutAgain}
          {cut && <div data-dbreq-cutref="1" style={{ fontSize: 14, fontWeight: 400, color: '#c3ccd6', marginTop: 6 }}>{USE_REQ_TEXT.cutRefLabel} · {cut.sent}{cut.memo ? <div style={{ marginTop: 2, wordBreak: 'break-word' }}>{cut.memo}</div> : null}</div>}
        </div>}
        {live && live.st === 'ok' && <div data-dbreq-okwait="1" style={{ ...box, border: '1px solid #3ddc84', color: '#3ddc84', fontWeight: 700 }}>승인되었습니다. 출입증을 다시 받고 있습니다.</div>}
        {live && live.st === 'no' && <div data-dbreq-no="1" style={{ ...box, border: '1px solid #ff6b6b', color: '#ff9a9a', fontWeight: 700 }}>요청이 거부되었습니다. 다시 보낼 수 있습니다.</div>}
        {stalled && <button type="button" data-dbreq-recheck="1" onClick={() => { setStalled(false); dbPassReAdmitNow(); setRound(round + 1); }} style={{ minHeight: 48, borderRadius: 12, border: '1px solid #47607a', background: 'transparent', color: '#e8edf2', fontSize: 16, fontWeight: 800 }}>다시 확인</button>}
        {live !== undefined && (edit ? !(live && live.st === 'ok') : !(live && (live.st === 'wait' || live.st === 'ok'))) && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <label style={{ ...box, display: 'flex', alignItems: 'center', gap: 10, border: `1px solid ${shared ? '#f0c040' : '#3a4552'}`, fontSize: 16, fontWeight: 800 }}>
              <input type="checkbox" data-dbreq-shared="1" checked={shared} onChange={(e) => { setShared(e.target.checked); setErr(''); }} style={{ width: 20, height: 20 }} />회사 공용 컴퓨터입니다
            </label>
            {shared ? <>
              <label style={{ fontSize: 13, color: '#9aa7b4' }}>컴퓨터 이름</label>
              <input data-dbreq-pcname="1" value={pcName} maxLength={20} placeholder="예) 사무실2번PC" onChange={(e) => { setPcName(e.target.value); setErr(''); }} style={inp} />
              <button type="button" data-dbreq-send="1" onClick={send} disabled={busy} style={btn}>{busy ? '보내는 중…' : '공용 PC로 신청하기'}</button>
              <div style={{ fontSize: 13, color: '#9aa7b4', textAlign: 'center' }}>체크하지 않으면 지금처럼 개인 기기 신청입니다.</div>
            </> : <>
            <label style={{ fontSize: 13, color: '#9aa7b4' }}>이름</label>
            <input data-dbreq-name="1" value={myName} maxLength={20} onChange={(e) => setMyName(e.target.value)} style={inp} />
            <label style={{ fontSize: 13, color: '#9aa7b4' }}>하고 싶은 말 (안 적어도 됩니다)</label>
            <textarea data-dbreq-memo="1" value={say} maxLength={200} onChange={(e) => setSay(e.target.value)} style={{ height: 76, borderRadius: 12, border: '1px solid #3a4552', background: '#161d25', color: '#e8edf2', fontSize: 16, padding: 10, resize: 'none' }} />
            <button type="button" data-dbreq-send="1" onClick={send} disabled={busy} style={btn}>{busy ? '보내는 중…' : '사용 요청하기'}</button>
            </>}
          </div>
        )}
        {!markTop && <button type="button" data-dbreq-gtoggle="1" onClick={() => setGOpen(!gOpen)} style={{ marginTop: 18, background: 'transparent', border: 0, color: '#9aa7b4', fontSize: 13, textDecoration: 'underline' }}>구글 계정으로 들어가기(검수사)</button>}
        {!markTop && gOpen && <Suspense fallback={<div style={{ fontSize: 13, color: '#9aa7b4', textAlign: 'center' }}>구글 입구를 받고 있습니다…</div>}><GoogleOwnerBar /></Suspense>}
        {err && <div data-dbreq-err="1" role="status" style={{ ...box, border: '1px solid #ff6b6b', color: '#ff9a9a' }}>{err}</div>}
      </div>
    </div>
  );
}
