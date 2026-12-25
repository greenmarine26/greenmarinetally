// 접근이 막힌 사람에게 보여주는 화면 — 자물쇠 그림과 «관리자에게 사용 요청하기» 요청서(약속 표시 · 하고 싶은 말)만 전체 화면에 띄운다(메뉴 없음). 열리면 App 이 이 화면을 걷는다.
//   검수사 2026-10-03 «제가 오프 시키면 아무것도 안보이고 자물쇠만 보이게 해주세요 온시키면 메뉴가 정상적으로 보이게 해주시고요».
//   5.42 — 검수사 2026-12-06 17:46 «꾸준히 사용할것을 약속하겠다는 글을쓴 검수원 명단 … 이 있어야 열어 줄수 있습니다. 검수사에게 글남기기가 아니고 관리자에게 사용요청하기» ·
//          17:51 «승인하면 바로 사용 가능 거부하면 다시 요청서를 작성할수 있게» · 17:54 «사용인원제한을 왜 하는지가 없습니다. 일부러 막는다고 오해 할수도 있습니다.»
//   5.44 — [사용 요청하기] 누름 안에서 알림 허락을 묻고, 허락한 폰은 토큰을 요청과 함께 저장한다(결과를 알림으로 · 검수사 2026-12-07 03:46 «요청서를 보낸다는 자체가 허락»).
//          약속 위반으로 다시 막힌 사람에게는 위쪽에 정중한 안내와 그때의 요청서 한 칸(03:51 «요청서를 보여주고 약속위반이라 막았다는 증거»).
//   글·상태 판정은 useReq.js 한 벌(콘앱 막힌 화면과 같은 글). 이 화면은 자기 요청 칸 하나(use_req/tally/{이름})만 구독한다. 승인은 접근이 열리는 것이라 App 의 접근 구독이 화면을 걷는다.
import React, { useEffect, useState } from 'react';
import { displayRole } from '../staffList.js';
import { accessDeviceId } from '../accessLog.js';
import { APP_VERSION } from '../utils.js';
import { fbSubscribeMyUseReq, fbSendUseReq } from '../firebase.js';
import { USE_REQ_TEXT as TX, USE_REQ_MEMO_MAX, useReqHead, useReqView, isUseReqName, askNotifyPerm, useReqPushToken, useReqNotifyNote, useReqCutNotice, useReqSendFailText } from '../useReq.js';

const LOCK_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAASwAAAGgCAMAAAAn0arkAAABgFBMVEXeqBBeX1osLCxdWCagn5C+vsDZwj4qKio+P0A/QEKBXxyDfmWBf4HLrE3Bv6ng3+AAAAD+1jAAAADFiQD+867+xxX+6o7Qlwn+5XPHx8f+8ZXYpyu3t7fm5ub+5UvX19f7uwf9zSOnp6f+3GnapA3+7aX+9cb29vTkukWamprqxVH72FLitDrdsTgXFhJnZ2cAAABXV1cAAACHh4d3d3cAAADlqQsAAAAoKCgAAAAAAABISEg3NzbSniAvJglHNgf+8lngrjIkGwWwhwxuVxBTRRH94D6Iag6XdhH+8XLJtlGtlCpwZiw7MxC6kg6UhTHTxlJLRyZYVC2tpIr+0RuJei6Ph02yqEzr6NFjTBFmWyq6ozR8YxJsaE57dDKxqG/HuGfUyHDKxrSclU2ifAuliSiLiHbo3JV5dlCFfE2lnUzOxorc1qzg3tG7s1Lb0Vbc1IiFbiKakzyZlnO8tG7Du5Dj2rNBLwlFPiGdgBminG3d02XlzW4dHSAnJye7s4xLyI3yAAAAgHRSTlP//2j/////kP//////////AP/+/////////////////////////////////////v8u/9D//6//T/9vkP////////////////////////////////////////////////////////////////////////////////////////+u/7V13zoAACfISURBVHja7d2Jf9s2mj9gzJ6/Y4/IkWhKpiVLPhRFNimJsi1bip07ceI0PdIkTZu2STs9ptOZzrlz7PGvLw4eIAmAIAlQtDOYz6bbY2fdJy+AL1+SILiy5DE6PDren0wmK8GYTPaPj48OR1cqN8AynRDTCn9M9itGBpYGJXSixY4rIwaWI0WgbDxkxKoBBpYlZc9mi9lsJoflgb1rWKN9IrWYzxeLbFpw7B++Q1iHmGo2H4/Hc6KF5uFssZiPHWeKhuPAvwX/ciW9ysQ6xPNv4SAQpIWMpoOe1Wx2wtHEw+oNXGfOMVuaFyh3AtpzXD1YazqwOuvrNFFiWIPpeMZav45GlxrrGP1LzqcumWsEaj1WTzEpOHCRueOFXYnyKgnrEFO5A9dFWoPmOh4dEZYVDgw2S5bXpcTCM3A2HQwQFqmpmJYYi4yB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';   // 검수사가 준 자물쇠 그림(300px·128색)

const BOX = { borderRadius: 12, background: '#161d25' };
const READ_WAIT_MS = 6000;   // 내 요청 칸을 이 시간 안에 못 읽으면 요청서를 먼저 보인다(보낼 때 서버 값을 다시 읽어 두 건이 되지 않는다)

export default function AccessLockScreen({ name = '' }) {
  const who = String(name || '').trim();
  const head = useReqHead('tally', who);
  const [rec, setRec] = useState(undefined);     // undefined = 아직 못 읽음 · null = 요청 없음 · 객체 = 내 요청 칸
  const [readErr, setReadErr] = useState('');
  const [again, setAgain] = useState(false);     // 거부 뒤 [다시 요청서 쓰기]를 눌렀다
  const [promise, setPromise] = useState(false);
  const [memo, setMemo] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [notifyWhy, setNotifyWhy] = useState('');   // 5.44: 방금 보낼 때 알림을 못 받게 된 까닭(앱을 다시 열면 비어 있다)

  useEffect(() => {
    setRec(undefined); setReadErr(''); setAgain(false); setPromise(false); setMemo(''); setErr('');
    if (!isUseReqName(who)) { setRec(null); return undefined; }
    const tm = setTimeout(() => { setRec((v) => { if (v === undefined) { setReadErr(TX.readFail); return null; } return v; }); }, READ_WAIT_MS);
    const un = fbSubscribeMyUseReq('tally', who, (v) => { clearTimeout(tm); setReadErr(''); setRec(v); },
      (e) => { clearTimeout(tm); console.warn('[사용 요청] 내 요청 상태 읽기 실패', e); setReadErr(TX.readFail); setRec((v) => (v === undefined ? null : v)); });
    return () => { clearTimeout(tm); un(); };
  }, [who]);

  const view = useReqView(rec, again);   // 콘앱 막힌 화면과 같은 판정 한 벌
  const cut = useReqCutNotice(rec);       // 5.44: 약속 위반으로 다시 막혔으면 까닭(그 밖은 null — 지금 화면 그대로)
  const note = useReqNotifyNote(rec, notifyWhy);

  const send = async () => {
    if (busy) return;
    if (!promise) { setErr(TX.needPromise); return; }   // 약속 표시 전에는 저장하지 않는다(알림 허락도 묻지 않는다)
    //  5.44 — 알림 허락은 기다림 없이 이 누름 안에서 먼저 묻는다(폰은 누름 밖에서 허락 창을 띄우지 않는다). 이미 정해졌으면 묻지 않는다.
    const permP = askNotifyPerm(typeof window !== 'undefined' ? window.Notification : undefined);
    setBusy(true); setErr(''); setNotifyWhy('');
    try {
      const pt = await useReqPushToken({ permP, getTok: () => import('../push.js').then((m) => m.getReqPushToken()) });
      if (pt.why !== 'ok') console.warn('[사용 요청] 결과 알림 없이 보냅니다 —', pt.why, pt.err || '');   // 권한·토큰이 실패해도 요청은 막지 않는다
      setNotifyWhy(pt.why);
      const r = await fbSendUseReq({ kind: 'tally', id: who, promise: true, memo, role: displayRole(who), dev: accessDeviceId(), ver: APP_VERSION, tok: pt.tok });
      if (!r || !r.ok) { console.warn('[사용 요청] 보내기 실패 —', (r && r.reason) || '저장 실패'); setErr(useReqSendFailText(r && r.reason)); }
      else { setRec(r.rec); setAgain(false); setPromise(false); setMemo(''); }
    } catch (e) {
      console.warn('[사용 요청] 보내기 실패', e);
      setErr(useReqSendFailText(e));
    }
    setBusy(false);
  };

  return (
    <div data-testid="access-lock" data-lock-view={view} role="alert" aria-label={`${head.head} ${head.sub}`}
      style={{ position: 'fixed', inset: 0, zIndex: 2147483647, background: '#0d1318', color: '#e8edf2', overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
      <div style={{ boxSizing: 'border-box', maxWidth: 420, minHeight: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 24px 24px', gap: 12 }}>
        <img src={LOCK_PNG} alt="자물쇠" draggable={false} style={{ height: 112, width: 'auto', userSelect: 'none' }} />
        <div data-lock-head="1" style={{ fontSize: 21, fontWeight: 900, textAlign: 'center', wordBreak: 'keep-all' }}>{head.head}</div>
        <div style={{ fontSize: 14, color: '#c3ccd6', textAlign: 'center' }}>{head.sub}</div>

        {cut && view !== 'check' && (   // 02b-3: 새 요청서를 보내 대기 중이거나 거부된 뒤에도 약속 위반 안내는 남는다
          <div data-usereq-cut="1" style={{ ...BOX, alignSelf: 'stretch', border: '1px solid #6b5514', padding: '12px 14px', marginTop: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 900, color: '#f0c040' }}>{TX.cutShown}</div>
            <div style={{ fontSize: 15, color: '#e8edf2', wordBreak: 'keep-all', lineHeight: 1.5 }}>{cut.text}</div>
            <div data-usereq-cutref="1" style={{ borderRadius: 10, background: '#0d1318', padding: '8px 12px', fontSize: 13, color: '#c3ccd6' }}>
              <div>보낸 때 {cut.at}{cut.promise ? ` · ${cut.promise}` : ''}</div>
              {cut.memo ? <div style={{ wordBreak: 'keep-all' }}>💬 {cut.memo}</div> : null}
            </div>
          </div>
        )}

        {view === 'check' && <div data-lock-check="1" style={{ fontSize: 14, color: '#9aa7b4', marginTop: 8 }}>{TX.checking}</div>}

        {view === 'form' && (
          <div data-usereq-form="1" style={{ alignSelf: 'stretch', display: 'flex', flexDirection: 'column', gap: 12, marginTop: 8 }}>
            <div style={{ fontSize: 17, fontWeight: 900, color: '#f0c040' }}>{TX.title}</div>
            {readErr && <div data-usereq-readerr="1" style={{ fontSize: 13, color: '#ffb4b4' }}>{readErr}</div>}
            <div style={{ ...BOX, padding: '10px 14px' }}>
              <div style={{ fontSize: 12, color: '#9aa7b4' }}>{TX.whoTally}</div>
              <div data-usereq-who="1" style={{ fontSize: 20, fontWeight: 900, letterSpacing: 1 }}>{who} · {displayRole(who)}</div>
            </div>
            <label htmlFor="useReqOk" style={{ ...BOX, display: 'flex', alignItems: 'center', gap: 12, minHeight: 64, border: `2px solid ${promise ? '#3ddc84' : '#3a4552'}`, padding: '0 14px', fontSize: 16, fontWeight: 700 }}>
              <input id="useReqOk" type="checkbox" checked={promise} onChange={(e) => { setPromise(e.target.checked); setErr(''); }} data-usereq-promise="1" style={{ width: 26, height: 26, flex: 'none' }} />
              <span style={{ wordBreak: 'keep-all' }}>{TX.promise}</span>
            </label>
            <label htmlFor="useReqMemo" style={{ fontSize: 13, color: '#9aa7b4' }}>{TX.memoLabel}</label>
            <textarea id="useReqMemo" value={memo} maxLength={USE_REQ_MEMO_MAX} onChange={(e) => setMemo(e.target.value)} data-usereq-memo="1"
              style={{ height: 76, boxSizing: 'border-box', borderRadius: 12, border: '1px solid #3a4552', background: '#161d25', color: '#e8edf2', fontFamily: 'inherit', fontSize: 16, padding: 10, resize: 'none' }} />
            <button type="button" onClick={send} aria-disabled={!promise || busy} data-usereq-send="1"
              style={{ minHeight: 56, borderRadius: 12, border: 0, background: promise && !busy ? '#f0c040' : '#2a333d', color: promise && !busy ? '#1a1400' : '#7d8894', fontSize: 18, fontWeight: 900 }}>
              {busy ? TX.sending : TX.send}
            </button>
            {err && <div data-usereq-err="1" role="status" style={{ borderRadius: 12, border: '1px solid #ff6b6b', background: '#3a1719', padding: '10px 14px', fontSize: 14, color: '#ff9a9a' }}>{err}</div>}
            <div style={{ fontSize: 13, color: '#9aa7b4' }}>{TX.hint}</div>
          </div>
        )}

        {view === 'sent' && (
          <div data-usereq-sent="1" style={{ alignSelf: 'stretch', display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
            <div style={{ borderRadius: 12, border: '1px solid #3ddc84', background: '#12301f', padding: 14, fontSize: 16, fontWeight: 700, color: '#3ddc84' }}>{TX.sent}</div>
            <div style={{ ...BOX, padding: 14, fontSize: 14, color: '#c3ccd6' }}>{TX.sentSub}</div>
            <div data-usereq-notify={note.on ? 'on' : 'off'} style={{ ...BOX, padding: 14, fontSize: 14, fontWeight: 700, color: note.on ? '#3ddc84' : '#f0c040', wordBreak: 'keep-all' }}>
              {note.on ? '🔔 ' : '🔕 '}{note.text}
              {note.why ? <div data-usereq-notifywhy="1" style={{ fontSize: 12, fontWeight: 400, color: '#9aa7b4', marginTop: 4 }}>{note.why}</div> : null}
            </div>
          </div>
        )}

        {view === 'no' && (
          <div data-usereq-no="1" style={{ alignSelf: 'stretch', display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
            <div style={{ borderRadius: 12, border: '1px solid #ff6b6b', background: '#3a1719', padding: 16, fontSize: 17, fontWeight: 900, color: '#ff9a9a' }}>{TX.noHead}</div>
            <div style={{ fontSize: 14, color: '#c3ccd6', wordBreak: 'keep-all' }}>{TX.noBody}</div>
            <button type="button" onClick={() => { setAgain(true); setPromise(false); setMemo(''); setErr(''); }} data-usereq-again="1"
              style={{ minHeight: 56, borderRadius: 12, border: 0, background: '#f0c040', color: '#1a1400', fontSize: 18, fontWeight: 900 }}>{TX.again}</button>
          </div>
        )}
      </div>
    </div>
  );
}
