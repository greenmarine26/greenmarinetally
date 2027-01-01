// 관리앱 «출입» 맨 위 — DB 출입증 사용 요청(익명 uid 칸) 목록과 승인·거부·거두기. 목록·처리는 대리 창구(op reqList·approve · 5.57 검수사 구글 계정 토큰 필수 — 없으면 창구 글 «구글 로그인이 필요합니다»가 그 자리에)로만(5.56 02c · 검수사 2026-12-15 «네»).
//   요청서 이름 옆에 «그 기기 번호의 30일 접속 기록 이름»(창구가 access_log 로 찾아 붙임)을 나란히 — 같으면 ✓, 거기에 검수사 명단 이름이면 ★. 명단은 자동으로 들어가지 않는다(표시만).
//   접힌 한 줄로 시작한다(«출입» 화면 구조는 그대로 · 펼칠 때만 창구에 묻는다). 실패는 그 자리에 글로 보인다.
//   콘앱 사용 기간(창구 2.3) — 새 장과 같은 고르기 상자(GateUntil)·기다리는 것(askRows)·보내기(sendAct). 창구가 mode 를 안 주는 콘앱 줄(옛 창구)은 앞 모양 그대로.
import React, { useState, useEffect, useRef } from 'react';
import { dbReqCall } from '../guardApi.js';
import { isAutoReq, beforeOf } from '../dbReqAuto.js';   // 5.58-04 막힌 폰이 저절로 알린 줄인가(폰 화면과 한 벌)
import { sharedReqOf } from '../sharedPc.js';   // 5.58-02 회사 공용 PC 신청인가(이 기기 판정과 한 벌)
import { MODE_NAME, askRows, closeText, doneText, isLive, lifeRows, msgView, titleOf, wasLife } from '../ownerGate.js';
import { readList, sendAct, sendMsg } from '../useGateData.js';
import GateUntil, { Tel, armPress } from './GateUntil.jsx';
import GateMsg from './GateMsg.jsx';

const APP_LABEL = { tally: '검수앱', cone: '콘앱' };
const LINE = { fontSize: 13, lineHeight: '19px', color: '#c3ccd6', wordBreak: 'keep-all', overflowWrap: 'anywhere' };
const HEAD = { ...LINE, color: '#f0c040', fontWeight: 800 };
const SIDE = { minHeight: 44, padding: '0 14px', borderRadius: 8, border: '1px solid #47607a', background: 'transparent', color: '#c3ccd6' };
const RED = { ...SIDE, border: '1px solid #ff6b6b', color: '#ff9a9a', fontWeight: 900 };
const coneNew = (q) => q.app === 'cone' && q.mode !== undefined;
const fmt = (ms) => { const t = Number(ms) || 0; if (!t) return ''; const d = new Date(t + 9 * 3600e3); return d.toISOString().slice(5, 16).replace('T', ' '); };

const usedAt = (ms) => (!ms ? '아직 안 들어옴' : fmt(ms).slice(0, 5) === fmt(Date.now()).slice(0, 5) ? `오늘 ${fmt(ms).slice(6)}` : fmt(ms));

export default function DbReqPanel() {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState(null);
  const [owners, setOwners] = useState([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState(null);   // 처리의 알림·실패 { kind, text, at(누른 줄), fail(검수앱 쪽 실패 글) } — 누른 줄 안에, 그 줄이 사라졌으면 화면 아래에 붙여 둔다
  const noteRef = useRef(null);
  const [arm, setArm] = useState(null);
  const [change, setChange] = useState('');   // [기간 정하기]를 펼친 uid
  const [past, setPast] = useState(null);     // 「전에 기간 제한 없이 연 폰」을 알리려고 — 새 콘앱 요청이 있을 때만 읽는다
  const [msgOpen, setMsgOpen] = useState(''); // [메시지]를 펼친 줄(한 번에 하나)
  const [msgBusy, setMsgBusy] = useState('');
  const [, setTick] = useState(0);
  const load = async () => {
    setErr(''); setBusy('list');
    const j = await dbReqCall('reqList');
    setBusy('');
    if (!j || !j.ok) { setErr((j && j.why) || '목록을 받지 못했습니다.'); return; }
    setRows(Array.isArray(j.rows) ? j.rows : []);
    setOwners(Array.isArray(j.owners) ? j.owners : []);
    if ((j.rows || []).some((q) => coneNew(q) && q.st === 'wait')) { const p = await dbReqCall('past'); setPast(p); }
  };
  //  펼친 동안 1분마다 — 단추의 «언제까지» 글이 낡지 않게
  useEffect(() => { if (!open) return undefined; const iv = setInterval(() => setTick((x) => x + 1), 60000); return () => clearInterval(iv); }, [open]);
  //  5.58 — 승인한 뒤 10분 동안 30초마다 목록을 다시 읽어 «✅ 승인 뒤 들어옴»이 저절로 뜨게(검수사 2026-12-16 15:54 «열어줘도 … 되는지 안되는지 모름»)
  const [watchUntil, setWatchUntil] = useState(0);
  useEffect(() => {
    if (!open || !watchUntil) return undefined;
    const tm = setInterval(() => { if (Date.now() > watchUntil) { setWatchUntil(0); return; } load(); }, 30000);
    return () => clearInterval(tm);
  }, [open, watchUntil]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (note && noteRef.current && noteRef.current.scrollIntoView) noteRef.current.scrollIntoView({ block: 'nearest' }); }, [note]);
  const act = async (q, a, at = `own:${q.uid}`) => {   // at 을 안 주면 소유자 묶음 줄
    setErr(''); setNote(null); setArm(null); setBusy(q.uid + a);
    const j = await dbReqCall('approve', { app: q.app, uid: q.uid, act: a });
    setBusy('');
    if (!j || !j.ok) { setNote({ at, fail: true, text: `${a === 'ok' ? '승인을' : a === 'no' ? '거부를' : a === 'unowner' ? '소유자 묶음 거두기를' : '거두기를'} 하지 못했습니다 — ${(j && j.why) || '창구 응답 없음'}` }); return; }
    if (a === 'ok') setWatchUntil(Date.now() + 10 * 60e3);
    await load();
  };
  //  콘앱에 답하기 — 답을 잃으면 다시 읽어 실제를 본다(sendAct). send { act, until }
  const answer = async (q, send, opt, title, at) => {
    setErr(''); setNote(null); setArm(null); setBusy(q.uid + send.act);
    const r = await sendAct(q, send.act, { ...opt, until: send.until, title, done: opt.done || doneText(title, send, { dead: opt.dead, change: opt.change, now: Date.now() }) }, readList);
    setBusy('');
    if (r.done) { setChange(''); if (['ok', 'life', 'set'].includes(send.act)) setWatchUntil(Date.now() + 10 * 60e3); }
    await load();
    setNote(r.said && { ...r.said, at });
  };
  //  콘앱 폰 한 대에 메시지 — 답을 잃으면 다시 읽어 실제를 본다(sendMsg). 읽음은 10분 동안 30초마다 다시 읽어 뜬다
  const message = async (q, text, at) => {
    setErr(''); setNote(null); setArm(null); setMsgBusy(q.uid);
    const r = await sendMsg(q, text, titleOf(q), readList);
    setMsgBusy('');
    if (r.done) setWatchUntil(Date.now() + 10 * 60e3);
    await load();
    setNote(r.said && { ...r.said, at });
    return !!r.done;
  };
  const now = Date.now(), all = askRows(rows || []), waitN = all.length;
  const asks = all.filter((a) => coneNew(a.row)).sort((a, b) => b.at - a.at);
  const lives = lifeRows({ list: { rows: rows || [] }, now }).filter((l) => !asks.some((a) => a.row === l.row));
  //  5.58-02 — 승인된 공용 PC 는 따로 묶고, 주인으로 묶인 기기(검수사 본인)의 처리 끝난 줄은 뺀다(내 것을 내가 승인·거두는 일이 없게 · 주인은 들어온 때가 기록되지 않아 «아직 안 들어옴»이 틀린 말이 된다). 대기 중인 것은 누구 것이든 보인다.
  const pcs = (rows || []).filter((q) => sharedReqOf(q) && q.st === 'ok' && q.passed);
  const list = (rows || []).filter((q) => !pcs.includes(q) && (q.st === 'wait' || !q.owner) && !asks.some((a) => a.row === q) && !lives.some((l) => l.row === q)).sort((a, b) => Number(b.st === 'wait') - Number(a.st === 'wait'));   // 5.58-04 기다리는 줄을 맨 위로(나머지 차례는 창구가 준 대로)
  //  [기간 정하기] — 열린 콘앱 폰의 닫히는 때 바꾸기
  const changeBox = (q, at) => (
    <GateUntil compact key={`${q.uid}:${q.exp}:${q.life}`} what={{ kind: 'change', row: q }} now={now} arm={arm} setArm={setArm} busy={!!busy} onGo={(plan) => answer(q, plan.send, { change: true }, titleOf(q), at)} />
  );
  const changeBtn = (q) => <button type="button" data-dbreq-change={q.uid} aria-expanded={change === q.uid} onClick={() => { setArm(null); setNote(null); setChange(change === q.uid ? '' : q.uid); }} style={SIDE}>{change === q.uid ? '접기' : '기간 정하기'}</button>;
  //  [메시지] — 콘앱 줄이고 창구가 msg 칸을 줄 때만
  const msgBtn = (q, at) => (msgView(q, now) ? <button type="button" data-dbreq-msg={q.uid} aria-expanded={msgOpen === at} onClick={() => { setNote(null); setMsgOpen(msgOpen === at ? '' : at); }} style={SIDE}>{msgOpen === at ? '접기' : '메시지'}</button> : null);
  const msgBox = (q, at) => (msgOpen === at ? <GateMsg compact key={q.uid} row={q} now={now} busy={msgBusy === q.uid} onSend={(text) => message(q, text, at)} /> : null);
  const noteBox = () => (
    <div ref={noteRef} role="status" {...(note.fail ? { 'data-dbreq-err': '1' } : { 'data-dbreq-said': note.kind })} style={{ ...LINE, marginTop: 6, color: !note.fail && note.kind === 'ok' ? '#3ddc84' : '#ff9a9a' }}>{note.text}</div>
  );
  const noteAt = (at) => (note && note.at === at ? noteBox() : null);
  //  누른 줄이 아직 있는가 — 없으면 화면 아래에 붙여 둔다
  const shown = !!note && [...asks.map((a) => a.key), ...list.map((q) => `row:${q.uid}`), ...lives.map((l) => `life:${l.row.uid}`), ...pcs.map((q) => `pc:${q.uid}`), ...owners.map((o) => `own:${o.uid}`)].includes(note.at);
  //  열린 콘앱 폰의 [거두기]는 전화번호까지 지워져 두 번 눌러야 된다
  const revokeCone = (q, at) => {
    const title = coneNew(q) ? titleOf(q) : q.name || titleOf(q);
    setNote(null); armPress(`rv${q.uid}`, arm, setArm, () => answer(q, { act: 'revoke' }, { done: `${title} 거뒀습니다.` }, title, at));
  };
  //  콘앱의 기다리는 것 하나
  const askCard = ({ kind, key, at, row: q }) => {
    const who = q.who || {}, mode = q.mode, title = titleOf(q), live = isLive(q, now), dead = kind !== 'req' && !live;
    const reject = () => (kind === 'req' ? answer(q, { act: 'no' }, { done: `${title} 거부했습니다. 요청은 다시 보낼 수 있습니다.` }, title, key)
      : answer(q, { act: kind === 'ext' ? 'extno' : 'whono' }, { dead, extAt: kind === 'ext' ? q.ext.at : 0, whoAt: kind === 'who' ? q.who.at : 0 }, title, key));
    const no = <button type="button" data-dbreq-no={q.uid} disabled={!!busy} onClick={reject} style={RED}>거부</button>;
    const applied = mode === 'term' ? `터미널 근무자 신청 · ${who.tm}` : mode === 'contact' ? (kind === 'req' ? '이름·연락처 있는 요청' : '이름·연락처 신청') : '';
    const closing = dead ? <div style={{ ...LINE, color: '#ff9a9a', fontWeight: 800 }}>시간이 지나 닫혔습니다</div> : q.exp ? <div style={LINE}>지금은 {closeText(q.exp, now)}에 닫힘</div> : null;
    return (
      <div key={key} data-dbreq-ask={key} data-dbreq-row={q.uid} style={{ border: `1px solid ${kind === 'req' && mode === 'general' ? '#324155' : '#f0c040'}`, borderRadius: 10, padding: '6px 8px', background: '#1a222c' }}>
        <div style={{ fontSize: 15, fontWeight: 800 }}>{title} <span style={{ fontSize: 12, color: '#9aa7b4' }}>콘앱{kind === 'req' && mode === 'general' ? ` · ${MODE_NAME.general}` : ''} · {fmt(at)}</span></div>
        {kind === 'ext' ? <div style={HEAD}>시간 연장 요청 · {closeText(q.ext.until, now)}까지</div>
          : <div style={applied ? HEAD : { ...LINE, color: '#f0c040' }}>{applied || '이름·연락처 없음'}</div>}
        {kind === 'req' && q.want ? <div style={HEAD}>원하는 때 {closeText(q.want, now)}까지</div> : null}
        {kind !== 'req' && closing}
        {kind === 'ext' && q.ext.why ? <div style={LINE}>💬 {q.ext.why}</div> : null}
        {who.ph ? <div style={LINE}>전화번호 <Tel ph={who.ph} />{q.dev ? ` · 기기 ${q.dev}` : ''}</div> : null}
        {who.ph && kind !== 'ext' ? <div style={{ ...LINE, color: '#f0c040' }}>번호가 본인 것인지 앱은 모릅니다. 한 번 전화해 보고 여십시오.</div> : null}
        {kind === 'req' && wasLife(q, { past, list: { rows } }) ? <div style={HEAD}>전에 기간 제한 없이 연 폰입니다.</div> : null}
        {kind === 'req' && q.memo ? <div style={LINE}>💬 {q.memo}</div> : null}
        {kind === 'req' && live ? (
          <>
            <div style={{ ...LINE, color: '#f0c040' }}>이미 열려 있습니다. [열기]를 누르면 요청이 정리됩니다.</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
              <button type="button" data-dbreq-ok={q.uid} disabled={!!busy} onClick={() => answer(q, { act: 'ok' }, { done: `${title} 요청을 정리했습니다.` }, title, key)} style={{ ...SIDE, border: 0, background: '#3ddc84', color: '#0d1318', fontWeight: 900 }}>열기</button>{no}
            </div>
          </>
        ) : (
          <GateUntil compact key={`${key}:${at}:${mode}`} what={{ kind, row: q }} now={now} arm={arm} setArm={setArm} busy={!!busy}
            onGo={(plan) => answer(q, plan.send, { dead, extAt: kind === 'ext' ? q.ext.at : 0, whoAt: kind === 'who' ? q.who.at : 0 }, title, key)}>{no}</GateUntil>
        )}
        {msgView(q, now) ? <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>{msgBtn(q, key)}</div> : null}
        {msgBox(q, key)}
        {noteAt(key)}
      </div>
    );
  };
  return (
    <div data-dbreq="1" style={{ background: '#161d25', color: '#e8edf2', borderRadius: 12, padding: '6px 10px', flex: 'none' }}>
      <button type="button" data-dbreq-toggle="1" onClick={() => { const o = !open; setOpen(o); if (o) load(); }}
        style={{ width: '100%', minHeight: 40, display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'transparent', color: '#f0c040', border: 0, fontSize: 15, fontWeight: 900 }}>
        <span>DB 출입 요청{rows ? ` ${waitN}건` : ''}</span><span style={{ fontSize: 13, color: '#9aa7b4' }}>{open ? '접기' : '펼치기'}</span>
      </button>
      {open && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: asks.length || lives.length ? '70vh' : 260, overflowY: 'auto' }}>
          {busy === 'list' && <div style={{ fontSize: 13, color: '#9aa7b4' }}>요청을 읽고 있습니다…</div>}
          {err && <div data-dbreq-err="1" role="status" style={{ fontSize: 13, color: '#ff9a9a' }}>{err}</div>}
          {list.some((q) => !sharedReqOf(q)) && <div data-dbreq-warn="1" style={{ fontSize: 12, color: '#f0c040' }}>✓ ★ 는 요청서가 스스로 적은 기기인식번호 기준입니다 — 위조할 수 있으니 본인에게 확인한 뒤 승인하십시오.</div>}
          {asks.map(askCard)}
          {rows && !list.length && !pcs.length && !asks.length && !lives.length && <div style={{ fontSize: 13, color: '#9aa7b4' }}>요청이 없습니다.</div>}
          {list.map((q) => { const pc = sharedReqOf(q), star = q.listed && !pc; return (   // 공용 PC 이름은 사람 이름이 아니라 ★·기록 이름 대조를 하지 않는다
            <div key={q.app + q.uid} data-dbreq-row={q.uid} data-dbreq-same={q.same ? '1' : '0'} data-dbreq-listed={star ? '1' : '0'} data-dbreq-pc={pc ? '1' : undefined}
              style={{ border: `1px solid ${star ? '#3ddc84' : pc && q.st === 'wait' ? '#f0c040' : '#324155'}`, borderRadius: 10, padding: '6px 8px', background: star ? '#12301f' : '#1a222c' }}>
              <div style={{ fontSize: 15, fontWeight: 800 }}>
                {pc ? '🖥 공용 PC · ' : star ? '★ ' : ''}{coneNew(q) ? titleOf(q) : q.name || '(이름 없음)'} <span style={{ fontSize: 12, color: '#9aa7b4' }}>{APP_LABEL[q.app] || q.app} · {pc ? '신청 ' : ''}{fmt(q.at)}{q.st === 'ok' ? ' · 승인됨' : q.st === 'no' ? ' · 거부됨' : q.st === 'revoked' ? ' · 거둠' : ''}</span>
              </div>
              {!pc && <div style={{ fontSize: 12, color: q.same ? '#3ddc84' : '#f0c040' }}>
                기록 이름 {q.logNames && q.logNames.length ? q.logNames.join(' · ') : '없음'}{q.same ? ' ✓ 같음' : ''}{q.dev ? ` · 기기 ${q.dev}` : ''}
              </div>}
              {q.prevApproved && q.prevApproved.length && !(q.st === 'wait' && isAutoReq(q) && (beforeOf(q, rows) || {}).st !== 'ok') ? <div data-dbreq-prev={q.uid} style={{ fontSize: 12, color: '#3ddc84' }}>🔁 전에 승인된 기기({q.prevApproved.join(' · ')}) — 같은 {pc ? '컴퓨터' : '폰'}인데 출입 번호가 바뀌었습니다</div> : null}
              {q.st === 'ok' && q.passed ? <div data-dbreq-seen={q.seenAt ? 'in' : 'wait'} style={{ fontSize: 13, fontWeight: 800, color: q.seenAt ? '#3ddc84' : '#f0c040' }}>
                {q.seenAt ? `✅ 승인 뒤 들어옴 ${fmt(q.seenAt).slice(0, 5) === fmt(Date.now()).slice(0, 5) ? fmt(q.seenAt).slice(6) : fmt(q.seenAt)}` : `⏳ 승인됨 — 아직 안 들어옴${watchUntil ? ' (30초마다 다시 봅니다)' : ''} · 그 폰 화면이 켜져 있으면 15초 안에 열립니다`}
              </div> : null}
              {q.st === 'wait' && isAutoReq(q) ? <div data-dbreq-auto={q.uid} style={{ fontSize: 13, fontWeight: 800, color: '#f0c040' }}>⚡ 쓰던 폰이 막혀 앱이 저절로 알렸습니다(요청서 아님) — 본인에게 확인하고 여십시오</div> : null}
              {q.st === 'wait' && isAutoReq(q) ? (() => { const b = beforeOf(q, rows); return b && b.st === 'ok' ? null : <div data-dbreq-before={q.uid} style={{ fontSize: 13, fontWeight: 800, color: '#ff9a9a' }}>{b ? `⚠ 이 폰의 앞 번호는 검수사님이 ${b.st === 'no' ? '거부' : '거두'}${b.st === 'no' ? '하신' : '신'} 것입니다(${fmt(b.at)} 요청)` : '⚠ 이 폰을 전에 승인한 기록이 없습니다'}</div>; })() : null}
              {q.memo && !pc && !isAutoReq(q) ? <div style={{ fontSize: 12, color: '#c3ccd6' }}>💬 {q.memo}</div> : null}
              {coneNew(q) && q.passed ? <div style={LINE}>{q.exp ? `${closeText(q.exp, now)}에 닫힘` : '닫히는 때를 모름'}{q.who && q.who.ph ? <> · 전화번호 <Tel ph={q.who.ph} /></> : null}</div> : null}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                {coneNew(q) && q.passed && !q.owner && changeBtn(q)}
                {msgBtn(q, `row:${q.uid}`)}
                {q.st === 'wait' && <button type="button" data-dbreq-ok={q.uid} disabled={!!busy} onClick={() => act(q, 'ok', `row:${q.uid}`)} style={{ minHeight: 36, padding: '0 14px', borderRadius: 8, border: 0, background: '#3ddc84', color: '#0d1318', fontWeight: 900 }}>{pc ? '공용 PC로 승인' : isAutoReq(q) ? '긴급 승인' : '승인'}</button>}
                {q.st === 'wait' && <button type="button" data-dbreq-no={q.uid} disabled={!!busy} onClick={() => act(q, 'no', `row:${q.uid}`)} style={{ minHeight: 36, padding: '0 14px', borderRadius: 8, border: '1px solid #ff6b6b', background: 'transparent', color: '#ff9a9a', fontWeight: 900 }}>거부</button>}
                {q.passed && <button type="button" data-dbreq-revoke={q.uid} disabled={!!busy} onClick={() => (q.app === 'cone' ? revokeCone(q, `row:${q.uid}`) : act(q, 'revoke', `row:${q.uid}`))} style={{ minHeight: q.app === 'cone' ? 44 : 36, padding: '0 14px', borderRadius: 8, border: '1px solid #47607a', background: 'transparent', color: '#c3ccd6' }}>{arm && arm.k === `rv${q.uid}` ? '한 번 더 누르기' : '거두기'}</button>}
              </div>
              {coneNew(q) && change === q.uid && q.passed ? changeBox(q, `row:${q.uid}`) : null}
              {msgBox(q, `row:${q.uid}`)}
              {noteAt(`row:${q.uid}`)}
            </div>
          ); })}
          {lives.length > 0 && <div style={{ fontSize: 14, fontWeight: 900, color: '#3ddc84', marginTop: 4 }}>기간 제한 없음 {lives.length}대</div>}
          {lives.map(({ row: q, name, tm, ph, tone, line }) => (
            <div key={'life' + q.uid} data-dbreq-life={q.uid} style={{ border: '1px solid #324155', borderRadius: 10, padding: '6px 8px', background: '#1a222c' }}>
              <div style={{ fontSize: 15, fontWeight: 800 }}>{name} <span style={{ fontSize: 12, color: '#9aa7b4' }}>콘앱{tm ? ` · ${tm}` : ''} · 닫히는 때 없음</span></div>
              {ph ? <div style={LINE}>전화번호 <Tel ph={ph} /></div> : null}
              <div style={{ ...LINE, color: tone === 'out' ? '#f0c040' : '#b7e8cc' }}>{line}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                {changeBtn(q)}
                {msgBtn(q, `life:${q.uid}`)}
                <button type="button" data-dbreq-revoke={q.uid} disabled={!!busy} onClick={() => { setNote(null); armPress(`life${q.uid}`, arm, setArm, () => answer(q, { act: 'revoke' }, { done: `${name} 막았습니다.` }, name, `life:${q.uid}`)); }} style={RED}>{arm && arm.k === `life${q.uid}` ? '한 번 더 누르기' : '이 폰 막기'}</button>
              </div>
              {change === q.uid ? changeBox(q, `life:${q.uid}`) : null}
              {msgBox(q, `life:${q.uid}`)}
              {noteAt(`life:${q.uid}`)}
            </div>
          ))}
          {pcs.length > 0 && <div data-dbreq-pcs={pcs.length} style={{ fontSize: 14, fontWeight: 900, color: '#f0c040', marginTop: 4 }}>🖥 공용 PC {pcs.length}대</div>}
          {pcs.map((q) => (
            <div key={'pc' + q.uid} data-dbreq-pcrow={q.uid} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6, border: '1px solid #324155', borderRadius: 10, padding: '6px 8px', background: '#1a222c' }}>
              <div><div style={{ fontSize: 15, fontWeight: 800 }}>{q.name || '(이름 없음)'}</div>
                <div style={{ fontSize: 12, color: '#9aa7b4' }}>{q.owner ? '검수사 구글 계정으로 들어가 있습니다' : `마지막 사용 ${usedAt(q.seenAt)}`}</div></div>
              {/* 공용 PC 에서 검수사 구글 계정으로 들어간 채면 창구가 보통 거두기를 받지 않는다 — 주인 묶음째 거둔다 */}
              <button type="button" data-dbreq-revoke={q.uid} disabled={!!busy} onClick={() => act(q, q.owner ? 'unowner' : 'revoke', `pc:${q.uid}`)} style={{ minHeight: 36, padding: '0 14px', borderRadius: 8, border: '1px solid #47607a', background: 'transparent', color: '#c3ccd6', flex: 'none' }}>거두기</button>
              {note && note.at === `pc:${q.uid}` ? <div style={{ flex: '1 0 100%' }}>{noteBox()}</div> : null}
            </div>
          ))}
          {owners.length > 0 && <div data-dbreq-owners="1" style={{ fontSize: 13, fontWeight: 800, color: '#9aa7b4', marginTop: 4 }}>소유자로 묶인 기기(검수사 구글 계정) {owners.length}대</div>}
          {owners.map((o) => (
            <div key={'own' + o.uid} data-dbreq-owner={o.uid} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6, border: '1px solid #324155', borderRadius: 10, padding: '4px 8px', fontSize: 12 }}>
              <span>{o.uid.slice(0, 10)}… · {fmt(o.at)}</span>
              <button type="button" data-dbreq-unowner={o.uid} disabled={!!busy} onClick={() => act({ app: 'tally', uid: o.uid }, 'unowner')} style={{ minHeight: 32, padding: '0 12px', borderRadius: 8, border: '1px solid #47607a', background: 'transparent', color: '#c3ccd6' }}>거두기</button>
              {note && note.at === `own:${o.uid}` ? <div style={{ flex: '1 0 100%' }}>{noteBox()}</div> : null}
            </div>
          ))}
          {note && !shown ? (
            <div data-dbreq-float="1" onClick={() => setNote(null)} style={{ position: 'fixed', left: 10, right: 10, bottom: 72, zIndex: 60, maxWidth: 732, margin: '0 auto', padding: '2px 12px 8px', borderRadius: 10, border: '1px solid #47607a', background: '#10161d' }}>{noteBox()}</div>
          ) : null}
        </div>
      )}
    </div>
  );
}
