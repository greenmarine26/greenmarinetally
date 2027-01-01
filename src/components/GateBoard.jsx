// 관리앱 «출입» 새 장 — 위에서부터 기다리는 요청 · 검수앱 N명 · 공용 PC · 콘앱 N대 · [끝난 기록] [내 기기]. 판정·글은 ownerGate.js, 창구 읽기·누름은 useGateData.js 가 하고 여기는 그리기만 한다
//   그림 Main.dc.html(관리앱 출입 새 버전)의 크기·색·글. 못 읽은 것은 «없음»«0»으로 쓰지 않는다.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { gateView, personUse, qrAnswer, personCounts, isLive, whenText, NAME_WARN, requestRef, NO_LOGIN, MODE_NAME, closeText, coneName, devFull, titleOf, telText, wasLife, doneText, shownTm, msgView } from '../ownerGate.js';
import { fmtUseReqAt, USE_REQ_TEXT } from '../useReq.js';
import { coneDevFromHash } from '../coneAllow.js';
import { googleOwner } from '../googleOwner.js';
import GoogleOwnerBar from './GoogleOwnerBar.jsx';
import GateEnded from './GateEnded.jsx';
import GateUntil, { Tel, armPress } from './GateUntil.jsx';
import GateMsg from './GateMsg.jsx';
import { C, BTN_LINE, Sheet, GateNotice, BackLayer } from './ownerUi.jsx';

const APP = { tally: '검수앱', cone: '콘앱' };
const TONE = { in: { line: '#2a8f5a', bg: '#12301f', sub: '#b7e8cc' }, out: { line: '#b98f1f', bg: '#2a220b', sub: '#f0c040' }, bad: { line: '#ff6b6b', bg: '#3a1719', sub: '#ff9a9a' } };
const CUT_FOOT = '막으면 자료가 바로 끊깁니다. 다시 쓰려면 요청을 새로 보내야 합니다. 약속 위반으로 막으면 그 까닭이 그 폰 화면에 나옵니다.';
const GRID = { display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 };
const RED_LINE = { fontSize: 13, color: '#ff9a9a', flex: 'none', wordBreak: 'keep-all' };
const FOOT = { fontSize: 13, lineHeight: '19px', color: C.DIM, wordBreak: 'keep-all' };
const rowKey = (r) => `db/${r.app}/${r.uid}`;
const MAIN = { flex: 'none', width: 76, height: 52, padding: 0, borderRadius: 10, border: 0, background: C.G, color: C.BG, fontSize: 18, fontWeight: 900 };

//  chipKey — 칩 색의 뜻. 넘치면 통째로 다음 줄로 간다
function H2({ color, sub, chipKey, children, ...rest }) {
  return (
    <h2 {...rest} style={{ margin: 0, fontSize: 15, lineHeight: '22px', fontWeight: 900, color, wordBreak: 'keep-all' }}>{children} {sub ? <span style={{ fontSize: 12, fontWeight: 400, color: C.DIM, marginRight: 4 }}>{sub}</span> : null}
      {chipKey ? <>{' '}<span data-gb-chipkey="1" style={{ display: 'inline-block', whiteSpace: 'nowrap', fontSize: 12, fontWeight: 400, color: C.DIM }}><b style={{ color: C.G }}>녹색</b> 들어옴 · <b style={{ color: C.Y }}>황색</b> 아직 안 들어옴</span></> : null}
    </h2>
  );
}
//  판 안의 «이름 — 값» 줄 묶음
function Rows({ rows }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', borderRadius: 12, background: '#111920', padding: '4px 14px', flex: 'none' }}>
      {rows.filter(Boolean).map(([k, v, color]) => (
        <div key={k} data-gb-row={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, minHeight: 40, alignItems: 'center', borderBottom: '1px solid #222d37' }}>
          <span style={{ fontSize: 14, color: C.DIM, whiteSpace: 'nowrap' }}>{k}</span>
          <span style={{ fontSize: 15, fontWeight: 700, color: color || C.FG, textAlign: 'right', minWidth: 0, wordBreak: 'keep-all', overflowWrap: 'anywhere' }}>{v}</span>
        </div>
      ))}
    </div>
  );
}
//  두 번 눌러야 듣는 막기 단추
function Twice({ k, arm, setArm, onGo, disabled, label, tone = 'strong', ...rest }) {
  const armed = arm && arm.k === k;
  const press = () => armPress(k, arm, setArm, onGo);
  const strong = tone === 'strong';
  return (
    <button type="button" {...rest} disabled={disabled} onClick={press}
      style={{ minHeight: strong ? 56 : 52, padding: '4px 6px', borderRadius: 12, border: `1px solid ${strong ? C.R : '#7a3a3d'}`, background: strong || armed ? C.RB : 'transparent', color: '#ff9a9a', fontSize: strong ? 17 : 15, fontWeight: strong ? 900 : 700, wordBreak: 'keep-all', opacity: disabled ? 0.5 : 1 }}>
      {armed ? '한 번 더 누르기' : label}
    </button>
  );
}
//  [약속 위반으로 막기]를 한 번 눌렀을 때만 — 그때의 요청서. 단추 아래에 둔다(위에 두면 단추가 밀려 두 번째 누름이 빗나간다)
function ReqRef({ row, log }) {
  const ref = useRef(null), r = requestRef(row, log);
  useEffect(() => { if (ref.current && ref.current.scrollIntoView) ref.current.scrollIntoView({ block: 'nearest' }); }, []);
  return (
    <div ref={ref} data-gb-reqref="1" style={{ background: C.BOX, borderRadius: 10, padding: '10px 12px', fontSize: 14, color: C.FG, display: 'flex', flexDirection: 'column', gap: 4, flex: 'none' }}>
      <div style={{ fontSize: 12, color: C.DIM }}>그때의 사용 요청서</div>
      {r.unread ? <div style={{ color: C.Y }}>요청 기록을 읽지 못했습니다.</div>
        : r.none ? <div style={{ color: C.SUB }}>요청서를 찾지 못했습니다.</div>
          : <>
            <div>보낸 때 <b>{r.at ? fmtUseReqAt(r.at) : '알 수 없음'}</b></div>
            <div style={{ wordBreak: 'keep-all', overflowWrap: 'anywhere', color: C.SUB }}>{r.memo ? `💬 ${r.memo}` : '남긴 말 없음'}</div>
            {r.auto ? <div style={{ fontSize: 12, color: C.Y }}>앱이 저절로 알린 것입니다(요청서 아님).</div> : null}
          </>}
    </div>
  );
}
const Dead = ({ row, now }) => (
  <div data-gb-dead="1" style={{ minHeight: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 12, border: `1px solid ${C.LINE}`, color: C.Y, fontSize: 16, fontWeight: 900 }}>
    {row && row.exp && row.exp <= now ? '시간이 끝났습니다' : '이 폰은 이제 열려 있지 않습니다'}
  </div>
);

//  남은 높이를 채운다 — 위의 줄(구글 들어가기 등)이 늘거나 줄어도 다시 잰다
function useFill() {
  const ref = useRef(null);
  const [h, setH] = useState(0);
  const calc = () => {
    const el = ref.current; if (!el) return;
    const tabs = document.querySelector('[data-owner-tabs]'), over = el.closest('[data-owner-over]');
    const top = el.getBoundingClientRect().top + (over ? over.scrollTop : window.scrollY || 0);
    const v = Math.max(420, Math.round((window.innerHeight || 0) - top - (tabs ? tabs.offsetHeight : 56) - 6));
    setH((x) => (x === v ? x : v));
  };
  useLayoutEffect(calc);
  useEffect(() => {
    window.addEventListener('resize', calc);
    const ro = typeof ResizeObserver === 'function' && ref.current && ref.current.parentElement ? new ResizeObserver(calc) : null;
    if (ro) ro.observe(ref.current.parentElement);
    return () => { window.removeEventListener('resize', calc); if (ro) ro.disconnect(); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  return [ref, h];
}

/**
 * data = useGateData() · src = 판정에 넣을 묶음(now 빼고) · onDecide(q, ok) = 이름 요청을 옛 함수로 처리하고 알림 {kind,text} 를 준다
 * reqErr·reqReady = 이름 요청 구독 · logErr/accErr = 옛 요청서·접속 기록 읽기 실패 · onRetry = 그 둘 다시 · onStaff(name) = 인원 관리의 그 사람 · myUid = 이 기기 출입 번호
 */
export default function GateBoard({ data, src: base, onDecide, reqErr, reqReady, logErr, accErr, onRetry, onStaff, myUid }) {
  const { list, past, busy, said } = data;
  const [tick, setTick] = useState(0);
  const now = useMemo(() => Date.now(), [list, past, tick]);   // eslint-disable-line react-hooks/exhaustive-deps
  const [top, setTop] = useState('');
  const src = useMemo(() => ({ ...base, list, past, now }), [base, list, past, now]);
  const view = useMemo(() => gateView(src, top), [src, top]);
  const [sheet, setSheetState] = useState(null);
  const [arm, setArm] = useState(null);
  const [renewed, setRenewed] = useState(false);
  const [more, setMore] = useState(false);
  const [old, setOld] = useState(false);
  const [ended, setEnded] = useState(false);
  const [warn, setWarn] = useState(false);
  const setSheet = (v) => { setArm(null); setRenewed(false); setWarn(false); data.setSaid(null); setSheetState(v); };
  const [fillRef, fillH] = useFill();

  //  1분마다, 그리고 가장 가까운 닫히는 때에 — 읽지 않고 시각만 새로
  useEffect(() => { const iv = setInterval(() => setTick((x) => x + 1), 60000); return () => clearInterval(iv); }, []);
  useEffect(() => {
    if (!view.nextClose) return undefined;
    const t = setTimeout(() => setTick((x) => x + 1), Math.min(2e9, Math.max(0, view.nextClose - Date.now()) + 500));
    return () => clearTimeout(t);
  }, [view.nextClose]);
  //  구글에 들어오면 다시 읽는다
  useEffect(() => googleOwner.on((s) => { if (s && s.ok && !s.busy) data.reload(); }), [data.reload]);   // eslint-disable-line react-hooks/exhaustive-deps

  // ── QR(#/owner/cone/{기기}) — 목록을 읽은 뒤에 답하고, 처리한 뒤 주소를 정리한다 ──
  const [qr, setQr] = useState(() => ({ dev: coneDevFromHash(window.location.hash), after: undefined }));
  const [qrText, setQrText] = useState('');
  const listRef = useRef(list); listRef.current = list;
  useEffect(() => {
    const sync = () => {
      const dev = coneDevFromHash(window.location.hash); if (!dev) return;
      setTop(''); setQrText(''); setSheetState(null); setEnded(false);
      setQr({ dev, after: listRef.current && listRef.current.ok ? listRef.current : undefined });
      data.refresh();   // 방금 보낸 요청이 있을 수 있다 — 새 목록으로 답한다
    };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, [data.refresh]);   // eslint-disable-line react-hooks/exhaustive-deps
  const clearQr = () => {
    setQr({ dev: '' }); setTop('');
    try { window.history.replaceState(window.history.state, '', '#/owner'); } catch (e) { console.warn('[출입] QR 주소 정리 실패(무해)', e); }
  };
  useEffect(() => {
    if (!qr.dev || !list || list === qr.after) return;
    const a = qrAnswer(qr.dev, src);
    setQrText(a.text);
    if (a.k === 'wait') setTop(a.key);
    else if (a.k !== 'unread') clearQr();
  }, [qr, list]);   // eslint-disable-line react-hooks/exhaustive-deps

  // ── 누름 ──
  const decideName = (w, ok) => data.locked(w.key, async () => { data.setSaid(await onDecide(w.q, ok)); });
  const openWait = (w) => {
    if (w.from === 'name') return decideName(w, true);
    return data.locked(w.key, async () => {
      const r = await data.press(w.row, 'ok', { title: w.title, done: `${w.title} 열었습니다.${w.app === 'cone' ? ' 18시간 뒤 저절로 닫힙니다.' : ''}` });
      if (r.done && w.key === top) clearQr();
    });
  };
  //  콘앱의 기다리는 것에 답한다(고른 때·연장·신청) — send { act, until }. 연장·신청은 보고 누른 그 요청의 때를 함께 보낸다
  const answer = (w, send) => data.locked(w.key, async () => {
    const r = await data.press(w.row, send.act, { until: send.until, extAt: w.kind === 'ext' ? w.row.ext.at : 0, whoAt: w.kind === 'who' ? w.row.who.at : 0, title: w.title, done: doneText(w.title, send, { dead: w.dead, now: Date.now() }) });
    if (r.done) { setSheetState(null); if (w.key === top) clearQr(); }
  });
  //  열린 콘앱 폰의 닫히는 때 바꾸기
  const change = (row, title, plan) => data.locked(rowKey(row), async () => {
    await data.press(row, plan.send.act, { until: plan.send.until, title, done: doneText(title, plan.send, { change: true, now: Date.now() }) });
  });
  const refuseWait = (w) => {
    if (w.from === 'name') return decideName(w, false);
    if (w.kind !== 'req') return answer(w, { act: w.kind === 'ext' ? 'extno' : 'whono' });
    return data.locked(w.key, async () => {
      const r = await data.press(w.row, 'no', { title: w.title, done: `${w.title} 거부했습니다. 요청은 다시 보낼 수 있습니다.` });
      if (r.done && w.key === top) clearQr();
    });
  };
  const cut = (row, title, why) => data.locked(rowKey(row), async () => {
    const r = await data.press(row, 'revoke', { why, title, done: `${title} ${why ? '약속 위반으로 막았습니다.' : '막았습니다.'}` });
    if (r.done) setSheetState(null);
  });
  const cutBoth = (a, b, title) => data.locked(rowKey(a), () => data.locked(rowKey(b), async () => {
    const x = await data.press(a, 'revoke', { title: `${title} 검수앱` }), y = await data.press(b, 'revoke', { title: `${title} 콘앱` });
    data.setSaid(x.done && y.done && !x.already && !y.already ? { kind: x.said.kind === 'ok' && y.said.kind === 'ok' ? 'ok' : 'err', text: `${title} 검수앱·콘앱 둘 다 막았습니다.${x.said.kind === 'ok' && y.said.kind === 'ok' ? '' : ' 다만 처리 기록 일부는 남기지 못했습니다.'}` } : { kind: 'err', text: `${x.said.text}\n${y.said.text}` });
    if (x.done && y.done) setSheetState(null);
  }));
  const renew = (row, title) => data.locked(rowKey(row), async () => {
    const r = await data.press(row, 'ok', { renew: true, title, done: `${title} 18시간을 새로 주었습니다.` });
    if (r.done) setRenewed(true);
  });
  const unowner = (uid) => data.locked(`own/${uid}`, async () => {
    await data.press({ uid }, 'unowner', { title: '소유자 묶음', done: '소유자 묶음을 거두었습니다.' });
  });

  const nameRows = !view.ok;
  const waits = view.wait;
  const nothing = view.ok && waits.n === 0 && reqReady && !reqErr;
  const waitRow = (w) => (
    <div key={w.key} data-gb-wait={w.key} style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 76, boxSizing: 'border-box', padding: '4px 8px 4px 12px', borderRadius: 12, background: C.REQ, border: `1px solid ${C.REQL}`, flex: 'none' }}>
      <button type="button" data-gb-waitopen={w.key} onClick={() => setSheet({ t: 'wait', key: w.key })}
        style={{ flex: '1 1 auto', minWidth: 0, alignSelf: 'stretch', padding: 0, border: 0, background: 'transparent', color: '#ffffff', textAlign: 'left', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 2, wordBreak: 'keep-all', overflowWrap: 'anywhere' }}>
        <span style={{ fontSize: 17, lineHeight: '22px', fontWeight: 900 }}><span style={{ fontSize: 12, fontWeight: 700, color: C.Y }}>{APP[w.app]}</span> {w.title}</span>
        <span style={{ fontSize: 13, lineHeight: '18px', fontWeight: 700, color: w.bad ? '#ff9a9a' : C.Y }}>{w.line}</span>
        {w.dead ? <span style={{ fontSize: 13, lineHeight: '18px', fontWeight: 700, color: '#ff9a9a' }}>시간이 지나 닫혔습니다</span> : null}
        {w.kind === 'ext' ? <span style={{ fontSize: 12, lineHeight: '17px', color: C.SUB }}><b style={{ color: '#ffffff' }}>{w.want}</b>{w.close ? ` · ${w.close}` : ''}</span> : null}
        {w.kind === 'ext' && w.say ? <span style={{ fontSize: 12, lineHeight: '17px', color: C.SUB }}>{w.say}</span> : null}
        {w.wantText ? <span style={{ fontSize: 12, lineHeight: '17px', fontWeight: 700, color: '#ffffff' }}>{w.wantText}</span> : null}
        {w.hist ? <span style={{ fontSize: 12, lineHeight: '17px', color: C.SUB }}>{w.hist}</span> : null}
      </button>
      <button type="button" data-gb-no={w.key} disabled={busy.has(w.key)} onClick={() => refuseWait(w)}
        style={{ flex: 'none', width: 56, height: 52, padding: 0, borderRadius: 10, border: '1px solid #7a3a3d', background: 'transparent', color: '#ff9a9a', fontSize: 15, fontWeight: 700, opacity: busy.has(w.key) ? 0.5 : 1 }}>거부</button>
      {w.btn === 'view'
        ? <button type="button" data-gb-view={w.key} onClick={() => setSheet({ t: 'wait', key: w.key })} style={{ ...MAIN, border: `2px solid ${C.G}`, background: 'transparent', color: C.G }}>보기</button>
        : w.btn === 'ext'
          ? <button type="button" data-gb-extok={w.key} disabled={busy.has(w.key)} onClick={() => answer(w, w.send)} style={{ ...MAIN, fontSize: 15, lineHeight: '19px', opacity: busy.has(w.key) ? 0.5 : 1 }}>그때까지<br />열기</button>
          : <button type="button" data-gb-ok={w.key} disabled={busy.has(w.key)} onClick={() => openWait(w)} style={{ ...MAIN, opacity: busy.has(w.key) ? 0.5 : 1 }}>열기</button>}
    </div>
  );
  const fold = (tag, on, set, label) => (
    <button type="button" data-gb-fold={tag} aria-expanded={on} onClick={() => set(!on)}
      style={{ ...BTN_LINE, flex: 'none', color: C.Y, borderColor: C.REQL, fontWeight: 700 }}>{on ? '접기' : label}</button>
  );

  // ── 판 ──
  const listRows = (list && list.rows) || [];
  const findRow = (r) => listRows.find((x) => x.uid === r.uid && x.app === r.app);
  const notice = <GateNotice notice={said} onClose={() => data.setSaid(null)} />;
  //  콘앱 폰 한 대에 메시지 — 콘앱 줄이고 창구가 msg 칸을 줄 때만 그린다(옛 창구·검수앱 줄에는 없다). key 는 uid 로만(새로 읽기가 쓰던 글을 지우지 않게)
  const msgBox = (r, title) => (msgView(r, now) ? <GateMsg key={r.uid} row={r} now={now} busy={busy.has(`msg/${r.uid}`)}
    onSend={(text) => data.locked(`msg/${r.uid}`, async () => (await data.pressMsg(r, text, title)).done)} /> : null);
  //  콘앱의 기다리는 것 하나 — 새 요청(일반·이름·연락처·터미널) · 열린 폰의 신청 · 시간 연장 요청
  const askSheet = (w) => {
    const r = w.row, mode = r.mode, who = r.who || {}, locked = busy.has(w.key), seen = whenText(r.seenAt, now);
    const sub = w.kind === 'ext' ? `콘앱 · ${MODE_NAME[mode]} · 시간 연장 요청` : w.kind === 'who' ? `콘앱 · 열린 폰 · ${mode === 'term' ? '터미널 근무자' : '이름·연락처'} 신청`
      : `콘앱 · ${{ general: '일반 요청', contact: '이름·연락처 있는 요청', term: '터미널 근무자 신청' }[mode]}`;
    const tel = who.ph && ['전화번호', <Tel chip ph={who.ph} />], tm = shownTm(r) && ['터미널', shownTm(r)], dev = ['기기인식번호', w.devText || '없음'];
    const close = [w.dead ? '닫힌 때' : '지금 닫히는 때', closeText(r.exp, now) || '닫히는 때를 모름'], came = ['들어온 때', seen || '아직 안 들어옴', seen ? C.G : C.Y];
    const prior = w.prior && (mode === 'general' || w.prior.bad) && ['앞일', w.prior.text, w.prior.bad ? '#ff9a9a' : C.FG], memo = w.say && ['남긴 말', w.say];
    const count = [w.count && (w.count.text || w.count.total), w.days == null ? '' : w.days ? `30일 중 ${w.days}일 씀` : '전에 쓴 기록 없음'].filter(Boolean).join(' · ');
    const rows = w.kind === 'ext' ? [close, came, tel, tm] : w.kind === 'who' ? [tel, tm, close, came, dev]
      : mode === 'general' ? [['보낸 때', whenText(r.at, now)], ['남긴 말', w.say || '없음'], prior, count && ['요청', count]]
        : [tel, tm, mode === 'contact' && ['보낸 때', whenText(r.at, now)], dev, memo, prior];
    return (
      <Sheet line={C.Y} title={coneName(r) || w.devText || w.title} sub={sub} onClose={() => setSheet(null)} tag={`gb:${w.key}`}>
        {notice}
        {w.kind === 'ext' && (
          <div data-gb-why="1" style={{ background: C.BOX, borderRadius: 10, padding: '10px 12px', fontSize: 15, lineHeight: '22px', flex: 'none', wordBreak: 'keep-all', overflowWrap: 'anywhere' }}>
            <div style={{ fontSize: 12, color: C.DIM }}>사유</div>{r.ext.why || '없음'}
          </div>
        )}
        <Rows rows={rows} />
        {w.kind !== 'ext' && who.ph ? <div data-gb-phwarn="1" style={{ ...FOOT, color: C.Y }}>번호가 본인 것인지 앱은 확인하지 못합니다. 한 번 전화해 보고 여십시오.</div> : null}
        {w.kind === 'req' && wasLife(r, src) ? <div data-gb-waslife="1" style={{ ...FOOT, color: C.Y, fontWeight: 700 }}>전에 기간 제한 없이 연 폰입니다.</div> : null}
        {w.dead ? <div style={{ ...FOOT, color: '#ff9a9a', fontWeight: 700 }}>시간이 지나 닫혔습니다.</div> : null}
        {w.notes.map((t) => <div key={t} style={{ ...FOOT, color: C.Y }}>{t}</div>)}
        {w.kind === 'req' && w.live
          ? <button type="button" data-gb-tidy="1" disabled={locked} onClick={() => openWait(w)} style={{ ...MAIN, width: '100%', height: 56, opacity: locked ? 0.5 : 1 }}>열기</button>
          : <GateUntil key={`${w.key}:${w.at}:${mode}`} what={{ kind: w.kind, row: r }} now={now} arm={arm} setArm={setArm} busy={locked} onGo={(plan) => answer(w, plan.send)} />}
        <button type="button" data-gb-reject="1" disabled={locked} onClick={() => refuseWait(w)}
          style={{ flex: 'none', minHeight: 52, borderRadius: 12, border: '1px solid #7a3a3d', background: 'transparent', color: '#ff9a9a', fontSize: 15, fontWeight: 700, opacity: locked ? 0.5 : 1 }}>거부</button>
        {w.kind === 'ext' && !w.dead ? <div style={FOOT}>거부해도 이미 열린 시간은 줄지 않습니다.</div> : null}
        {msgBox(r, w.title)}
      </Sheet>
    );
  };
  let panel = null;
  if (sheet && sheet.t === 'wait') {
    const w = [...waits.show, ...waits.more, ...waits.old].find((x) => x.key === sheet.key);
    if (w && w.app === 'cone' && w.row && w.row.mode !== undefined) panel = askSheet(w);
    else if (w) {
      const who = w.from === 'name' ? '이름만 막힌 사람' : w.who.k === 'pc' ? '공용 PC(대조 안 함)' : w.who.text || '알 수 없음';
      const prev = (w.row && w.row.prevApproved) || [];
      panel = (
        <Sheet line={C.Y} title={w.title} sub={`${APP[w.app]} · 기다리는 요청`} onClose={() => setSheet(null)} tag={`gb:${w.key}`}>
          {notice}
          <Rows rows={[
            ['기기인식번호', w.devText || '없음'],
            ['이름 확인', w.from === 'db' && w.app === 'tally' && w.who.k !== 'pc'
              ? <button type="button" data-gb-name="1" onClick={() => setWarn(!warn)} style={{ border: 0, background: 'transparent', color: w.who.k === 'same' ? C.G : C.Y, fontSize: 15, fontWeight: 700, minHeight: 40, padding: 0, textDecoration: 'underline', textAlign: 'right' }}>{who}{w.row.listed ? ' · 명단 이름' : ''}</button>
              : who],
            w.from === 'name' && ['직책', w.q.tag.split(' · ').slice(0, -1).join(' · ') || '없음'],
            w.from === 'name' && ['약속', w.q.rec.promise === true ? USE_REQ_TEXT.promised : '없음'],
            ['남긴 말', w.say || '없음'],
            w.prior && ['앞일', w.prior.text, w.prior.bad ? '#ff9a9a' : C.FG],
            w.count && ['요청', w.count.total],
            w.days != null && ['쓴 날', w.days ? `30일 중 ${w.days}일 씀` : '전에 쓴 기록 없음'],
          ]} />
          {warn && <div data-gb-namewarn="1" style={{ ...FOOT, color: C.Y }}>{NAME_WARN} 기록 이름 — {w.who.names.length ? w.who.names.join(' · ') : '없음'}</div>}
          {prev.length ? <div style={{ ...FOOT, color: C.G }}>전에 승인된 기기({prev.join(' · ')})인데 출입 번호가 바뀌었습니다.</div> : null}
          {w.notes.map((t) => <div key={t} style={{ ...FOOT, color: C.Y }}>{t}</div>)}
          {w.app === 'tally' && <div style={FOOT}>이름은 보낸 사람이 친 글자입니다. 다르면 본인에게 확인하십시오.</div>}
        </Sheet>
      );
    }
  } else if (sheet && sheet.t === 'cone') {
    const snap = sheet.snap, c = (view.cone && view.cone.chips.find((x) => x.row.uid === snap.row.uid)) || snap;
    const row = findRow(snap.row), cur = row || snap.row, live = isLive(row, now), key = rowKey(snap.row), locked = busy.has(key);
    //  창구가 새 칸(mode)을 안 주면 옛 창구다 — 때 바꾸기 대신 앞의 [18시간 새로]를 둔다
    const isNew = cur.mode !== undefined, life = isNew && cur.life > 0, who = (isNew && cur.who) || {}, title = titleOf(cur), seen = whenText(cur.seenAt, now);
    const asked = isNew && cur.st === 'wait' && cur.at > cur.openAt;
    const tel = who.ph && ['전화번호', <Tel chip ph={who.ph} />], tm = shownTm(cur) && ['터미널', shownTm(cur)];
    const block = <Twice k="cut" arm={arm} setArm={setArm} disabled={locked} label="이 폰 막기" data-gb-cut="1" onGo={() => cut(row, title, '')} />;
    panel = (
      <Sheet line={C.G} title={coneName(cur) || devFull(cur.dev) || title} sub={life ? `콘앱 · ${MODE_NAME[cur.mode]} · ${devFull(cur.dev)}` : `콘앱 · ${live ? '열림' : '닫힘'}${coneName(cur) ? ` · ${devFull(cur.dev)}` : ''}`} onClose={() => setSheet(null)} tag={`gb:${key}`}>
        {notice}
        <Rows rows={life ? [
          ['닫히는 때', '없음', C.G], tel, tm,
          ['마지막 들어온 때', seen || '아직 안 들어옴', seen ? C.G : C.Y],
        ] : [
          ['닫히는 때', closeText(cur.exp, now) || '닫히는 때를 모름'],
          ['들어온 때', seen || '아직 안 들어옴', seen ? C.G : C.Y], tel, tm,
          ['연 때', whenText(cur.openAt, now)],
          (c.count || c.daysText) && ['요청', [c.count && c.count.total, c.daysText].filter(Boolean).join(' · ')],
          c.shipsText && ['자주 연 배', c.shipsText],
        ]} />
        {live ? (
          <>
            {!isNew ? <button type="button" data-gb-renew="1" disabled={locked} onClick={() => renew(row, title)}
              style={{ minHeight: 48, borderRadius: 12, border: `1px solid ${C.LINE}`, background: 'transparent', color: C.FG, fontSize: 16, fontWeight: 700, opacity: locked ? 0.5 : 1 }}>{renewed ? '18시간을 새로 주었습니다' : '지금부터 18시간 새로'}</button>
              : asked ? <div data-gb-asked="1" style={{ ...FOOT, color: C.Y }}>새 요청을 낸 폰입니다. 위의 기다리는 줄에서 처리해 주십시오.</div>
                : <GateUntil key={`${cur.uid}:${cur.exp}:${cur.life}`} what={{ kind: 'change', row: cur }} now={now} arm={arm} setArm={setArm} busy={locked} onGo={(plan) => change(row, title, plan)} />}
            {msgBox(cur, title)}
            {life ? block : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8, flex: 'none' }}>
                {block}
                <Twice k="rule" arm={arm} setArm={setArm} disabled={locked} label="약속 위반으로 막기" tone="weak" data-gb-cutrule="1" onGo={() => cut(row, title, 'promise')} />
              </div>
            )}
            {arm && arm.k === 'rule' && <ReqRef row={row} log={base.reqLog} />}
          </>
        ) : <><Dead row={row} now={now} />{msgBox(cur, title)}</>}
        <div style={FOOT}>{life ? '둘 다 두 번 눌러야 됩니다.' : who.ph ? '막으면 자료가 바로 끊기고 전화번호는 지웁니다.' : CUT_FOOT}</div>
      </Sheet>
    );
  } else if (sheet && sheet.t === 'tally') {
    const cur = view.tally ? view.tally.chips.flatMap((c) => c.phones) : [];
    const phones = sheet.snap.phones.map((p) => cur.find((x) => x.row.uid === p.row.uid) || { ...p, noLogin: false });
    const name = sheet.snap.name, off = !!(base.staffOff || {})[name];
    const u = personUse(sheet.snap.person, src);
    panel = (
      <Sheet line={C.G} title={sheet.snap.label} sub="검수앱 · 열림" onClose={() => setSheet(null)} tag={`gb:tally:${name}`}>
        {notice}
        <div style={{ fontSize: 14, fontWeight: 900, color: C.SUB, flex: 'none' }}>이 폰</div>
        {phones.map((p, i) => {
          const row = findRow(p.row), live = isLive(row, now), locked = busy.has(rowKey(p.row)), also = p.cone && findRow(p.cone.row), both = live && isLive(also, now);
          return (
            <div key={p.row.uid} data-gb-phone={p.row.uid} style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 'none', marginBottom: 6 }}>
              {phones.length > 1 && <div style={{ fontSize: 13, fontWeight: 900, color: C.SUB }}>폰 {i + 1}</div>}
              <Rows rows={[
                ['연 때', p.open],
                ['들어온 때', p.seen || '열어 준 뒤 아직 안 들어옴', p.seen ? C.G : C.Y],
                p.noLogin && ['로그인', NO_LOGIN, C.Y],
                ['닫히는 때', '없음'],
                ['기기인식번호', p.devText || '없음'],
                ['이름 확인', p.who.text || '알 수 없음', p.who.k === 'same' ? C.G : C.Y],
              ]} />
              {p.cone && both && <div data-gb-conealso={p.cone.by} style={{ ...FOOT, color: C.Y }}>이 폰은 콘앱도 열려 있습니다({p.cone.closes}).{p.cone.by === 'dev' ? ' 폰이 스스로 적은 기기인식번호로 짝지은 것입니다.' : ''}</div>}
              {!p.seenAt && <div style={{ ...FOOT, color: C.Y }}>앱을 다시 열어 달라고 본인에게 알려 주십시오.</div>}
              {live ? (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
                    <Twice k={`cut${i}`} arm={arm} setArm={setArm} disabled={locked} label="이 폰 막기" data-gb-cut={p.row.uid} onGo={() => cut(row, name, '')} />
                    <Twice k={`rule${i}`} arm={arm} setArm={setArm} disabled={locked} label="약속 위반으로 막기" tone="weak" data-gb-cutrule={p.row.uid} onGo={() => cut(row, name, 'promise')} />
                  </div>
                  {both && <Twice k={`both${i}`} arm={arm} setArm={setArm} disabled={locked} label="둘 다 막기" tone="weak" data-gb-cutboth={p.row.uid} onGo={() => cutBoth(row, also, name)} />}
                  {arm && arm.k === `rule${i}` && <ReqRef row={row} log={base.reqLog} />}
                </>
              ) : <Dead row={row} now={now} />}
            </div>
          );
        })}
        <div style={{ fontSize: 14, fontWeight: 900, color: C.SUB, flex: 'none' }}>사람</div>
        <div data-gb-person={u.state} style={{ flex: 'none' }}>
          <Rows rows={[['마지막 쓴 때', u.text, u.state === 'fail' ? C.Y : C.FG], u.at && ['기기', u.kind === 'pc' ? '공용 PC' : u.kind === 'phone' ? (phones.length > 1 ? '폰' : '이 폰') : '알 수 없음']]} />
        </div>
        <div style={FOOT}>{off ? '이름은 막혀 있습니다(이름 막기). 폰은 따로 열려 있습니다.' : '이름은 막히지 않았습니다. 여기서 막는 것은 폰입니다.'}</div>
        <button type="button" data-gb-tostaff={name} onClick={() => { setSheetState(null); onStaff(name); }} style={{ ...BTN_LINE, minHeight: 48, flex: 'none', fontWeight: 700 }}>인원 관리에서 보기</button>
        <div style={FOOT}>{CUT_FOOT}</div>
      </Sheet>
    );
  } else if (sheet && sheet.t === 'pc') {
    const p = sheet.snap, row = findRow(p.row), live = isLive(row, now), own = p.act === 'unowner';
    const locked = busy.has(own ? `own/${p.row.uid}` : rowKey(p.row));
    panel = (
      <Sheet line={C.G} title={p.name} sub="공용 PC · 열림" onClose={() => setSheet(null)} tag={`gb:pc:${p.row.uid}`}>
        {notice}
        <Rows rows={[['마지막 사용', p.seen], ['연 때', whenText(p.row.openAt, now)]]} />
        {!live ? <Dead row={row} now={now} />
          : own && (!myUid || myUid === p.row.uid) ? <div style={FOOT}>{myUid ? '지금 쓰는 기기입니다. 여기서는 거두지 않습니다.' : '지금 쓰는 기기를 알 수 없어 거두기를 두지 않습니다.'}</div>
            : <Twice k="pc" arm={arm} setArm={setArm} disabled={locked} label={own ? '소유자 묶음째 거두기' : '이 컴퓨터 막기'} data-gb-cut={p.row.uid}
              onGo={() => (own ? data.locked(`own/${p.row.uid}`, async () => { const r = await data.press(p.row, 'unowner', { title: p.name, done: `${p.name} 거두었습니다.` }); if (r.done) setSheetState(null); }) : cut(row, p.name, ''))} />}
        <div style={FOOT}>공용 PC 는 들어올 때마다 비밀번호를 묻습니다. 막으면 자료가 바로 끊깁니다.</div>
      </Sheet>
    );
  } else if (sheet && sheet.t === 'mine') {
    const m = view.mine;
    panel = (
      <Sheet title="내 기기" sub="요청 없이 열리는 것" onClose={() => setSheet(null)} tag="gb:mine">
        {notice}
        {!m ? <div style={RED_LINE}>목록을 못 읽어 내 기기를 보일 수 없습니다.</div> : (
          <>
            <div style={{ fontSize: 14, fontWeight: 900, color: C.SUB }}>검수사 구글 계정 · 기기 여럿</div>
            {m.owners.map((o) => (
              <div key={o.uid} data-gb-owner={o.uid} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderRadius: 12, background: '#111920', padding: '4px 8px 4px 14px', minHeight: 56, flex: 'none' }}>
                <span style={{ fontSize: 14, minWidth: 0, overflowWrap: 'anywhere' }}>{o.uid.slice(0, 8)}… <span style={{ color: C.DIM }}>{whenText(o.at, now)} 묶음</span></span>
                {!myUid ? null : o.uid === myUid ? <span style={{ fontSize: 13, color: C.G, fontWeight: 700, whiteSpace: 'nowrap' }}>지금 쓰는 기기</span>
                  : <Twice k={`own${o.uid}`} arm={arm} setArm={setArm} disabled={busy.has(`own/${o.uid}`)} label="거두기" tone="weak" data-gb-unowner={o.uid} onGo={() => unowner(o.uid)} />}
              </div>
            ))}
            {!myUid && <div style={FOOT}>지금 쓰는 기기를 알 수 없어 거두기를 두지 않습니다.</div>}
            {m.own.length ? <Rows rows={m.own.map((o) => [o.name, `${o.n}대`])} /> : null}
          </>
        )}
        <GoogleOwnerBar compact />
        <div style={FOOT}>남의 컴퓨터에서 쓰셨으면 떠나실 때 구글에서 나가 주십시오. 거둔 기기도 검수사 계정으로 다시 들르면 또 묶입니다.</div>
      </Sheet>
    );
  }

  const loadingEnd = !list || (list.ok !== false && (!past || (!base.reqLog && !logErr)));   // 목록이 실패했으면 기다리지 않고 «못 읽음»
  const endedLabel = loadingEnd ? '끝난 기록 …' : view.ended.n == null ? '끝난 기록 — 못 읽음' : `끝난 기록 ${view.ended.n}건`;
  const bottom = { minHeight: 48, borderRadius: 10, border: `1px solid ${C.LINE}`, background: 'transparent', color: C.SUB, fontSize: 14, fontWeight: 700 };

  return (
    <div data-gb="1" ref={fillRef} className="flex flex-col" style={{ height: fillH || undefined, gap: 8, background: C.BG, color: C.FG, borderRadius: 12, padding: '8px 8px 8px' }}>
      <div data-gb-scroll="1" className="flex flex-col" style={{ flex: '1 1 auto', minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain', gap: 12 }}>
        {qrText && <div data-gb-qr="1" role="status" style={{ borderRadius: 10, border: `1px solid ${C.Y}`, background: C.YB, color: C.Y, padding: '8px 12px', fontSize: 14, fontWeight: 700, wordBreak: 'keep-all', flex: 'none' }}>{qrText}</div>}
        {!list && <div data-gb-loading="1" role="status" style={{ fontSize: 14, color: C.DIM, padding: '8px 4px', flex: 'none' }}>출입 목록을 읽고 있습니다…</div>}
        {list && !view.ok && (
          <div data-gb-fail="1" style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16, borderRadius: 12, background: '#2b1416', border: `1px solid ${C.R}`, flex: 'none' }}>
            <h2 style={{ margin: 0, fontSize: 18, lineHeight: '24px', fontWeight: 900, color: '#ff9a9a' }}>출입 목록을 못 읽었습니다</h2>
            <div style={{ fontSize: 14, lineHeight: '21px', wordBreak: 'keep-all', overflowWrap: 'anywhere' }}>{view.why || '창구가 답하지 않았습니다.'}<br />요청이 없다는 뜻이 아닙니다. 다시 읽은 뒤에 열고 막을 수 있습니다.</div>
            <button type="button" data-gb-retry="1" onClick={() => { data.reload(); onRetry(); }} style={{ minHeight: 52, borderRadius: 10, border: 0, background: C.FG, color: C.BG, fontSize: 17, fontWeight: 900 }}>다시 읽기</button>
          </div>
        )}
        {data.stale && <div data-gb-stale="1" role="status" style={RED_LINE}>다시 읽지 못했습니다 — {data.stale}</div>}
        {reqErr && <div data-gb-reqerr="1" style={RED_LINE}>이름 요청 목록을 읽지 못했습니다 — {reqErr}</div>}
        {logErr && <div data-gb-logerr="1" style={RED_LINE}>옛 요청 기록을 읽지 못했습니다 — {logErr}</div>}
        {accErr && <div data-gb-accerr="1" style={RED_LINE}>접속 기록을 읽지 못해 쓴 날·자주 연 배가 비어 있습니다 — {accErr}</div>}
        {(waits.show.length || waits.old.length) ? (
          <div className="flex flex-col" style={{ gap: 8, flex: 'none' }}>
            <h2 data-gb-waitn={waits.n == null ? '' : waits.n} style={{ margin: 0, fontSize: 16, lineHeight: '22px', fontWeight: 900, color: C.Y }}>{nameRows ? '기다리는 이름 요청' : `기다리는 요청 ${waits.n}`}</h2>
            {waits.show.map(waitRow)}
            {more && waits.more.map(waitRow)}
            {waits.more.length ? <div data-gb-more={waits.more.length} style={{ display: 'contents' }}>{fold('more', more, setMore, `더보기 ${waits.more.length}건`)}</div> : null}
            {waits.old.length ? <div data-gb-old={waits.old.length} style={{ display: 'contents' }}>{fold('old', old, setOld, `하루 넘은 요청 ${waits.old.length}건`)}</div> : null}
            {old && waits.old.map(waitRow)}
          </div>
        ) : null}
        {nothing && (
          <div data-gb-nowait="1" style={{ minHeight: 44, flex: 'none', display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 8, padding: '4px 12px', borderRadius: 12, background: C.BOX }}>
            <span style={{ fontSize: 15, fontWeight: 700 }}>기다리는 요청 없음</span>
            {view.last ? <span style={{ fontSize: 12, color: C.DIM }}>{view.last[0]}{view.last[1] ? <> <small data-gb-lastdev="1" style={{ fontSize: 10 }}>{view.last[1]}</small></> : null}{view.last[2]}</span> : null}
          </div>
        )}
        {view.ok && (
          <>
            <div className="flex flex-col" style={{ gap: 6, flex: 'none' }}>
              <H2 data-gb-tallyn={view.tally.n} color={C.G} chipKey sub="마지막으로 들어오거나 쓴 때">검수앱 {view.tally.n}명</H2>
              <div style={GRID}>
                {view.tally.chips.map((c) => {
                  const t = TONE[c.tone];
                  return (
                    <button key={c.key} type="button" data-gb-tally={c.key} data-gb-tone={c.tone} onClick={() => setSheet({ t: 'tally', snap: c })}
                      style={{ minHeight: 52, minWidth: 0, padding: '2px 1px', borderRadius: 10, border: `1px solid ${t.line}`, background: t.bg, color: '#ffffff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1, wordBreak: 'keep-all', overflowWrap: 'anywhere' }}>
                      <span style={{ fontSize: 16, lineHeight: '20px', fontWeight: 700 }}>{c.label}</span>
                      <span style={{ fontSize: 12, lineHeight: '15px', color: t.sub }}>{c.noLogin ? <>{c.phones[0].seen} <span style={{ whiteSpace: 'nowrap' }}>{NO_LOGIN}</span></> : c.when}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            {view.users.state !== 'ok' || view.users.stale ? (
              <div data-gb-actstate={view.users.stale ? 'stale' : view.users.state} role="status" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, flex: 'none', fontSize: 13, color: view.users.state === 'loading' ? C.DIM : C.Y, wordBreak: 'keep-all' }}>
                <span>{view.users.stale ? '활동을 다시 읽지 못해 앞서 읽은 것을 보입니다.' : view.users.state === 'fail' ? '활동을 못 읽었습니다' : '활동을 읽고 있습니다…'}</span>
                {view.users.state !== 'loading' && <button type="button" data-gb-actretry="1" onClick={onRetry} style={{ ...BTN_LINE, flex: 'none' }}>활동 다시 읽기</button>}
              </div>
            ) : null}
            {view.users.list.length > 0 && (
              <div style={{ flex: 'none', borderRadius: 12, background: C.BOX, padding: '8px 12px', fontSize: 14, lineHeight: '22px' }}>
                {/* 공용 PC 로 가른 사람만 «공용 PC» 머리글에 둔다. 가를 수 없는 사람은 따로 */}
                {[['pc', '공용 PC로 쓴 사람', view.users.list.filter((x) => x.kind === 'pc')], ['nophone', '열린 폰 없이 쓴 사람', view.users.list.filter((x) => x.kind !== 'pc')]].map(([k, head, list]) => (list.length ? (
                  <div key={k} {...(k === 'pc' ? { 'data-gb-pcusers': list.length } : { 'data-gb-nophone': list.length })}>
                    <b style={{ color: C.Y }}>{head}</b>{' '}
                    {list.map((x, i) => (
                      <React.Fragment key={x.name}>
                        {i ? ' · ' : ''}
                        <span style={{ whiteSpace: 'nowrap', color: x.retired ? '#ff9a9a' : C.FG }}>{x.name}{x.retired ? '(퇴사)' : ''} {x.when}</span>
                      </React.Fragment>
                    ))}
                  </div>
                ) : null))}
              </div>
            )}
            {view.pcs.length > 0 && (
              <div className="flex flex-col" style={{ gap: 6, flex: 'none' }}>
                <H2 color={C.Y}>공용 PC {view.pcs.length}대</H2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>
                  {view.pcs.map((p) => (
                    <button key={p.row.uid} type="button" data-gb-pc={p.row.uid} onClick={() => setSheet({ t: 'pc', snap: p })}
                      style={{ minHeight: 52, minWidth: 0, padding: '4px 6px', borderRadius: 10, border: `1px solid ${C.LINE}`, background: C.BOX, color: '#ffffff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1, wordBreak: 'keep-all', overflowWrap: 'anywhere' }}>
                      <span style={{ fontSize: 15, fontWeight: 700 }}>{p.name}</span>
                      <span style={{ fontSize: 12, color: C.DIM }}>{p.seen}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="flex flex-col" style={{ gap: 6, flex: 'none' }}>
              <H2 data-gb-conen={view.cone.n} color={C.G} chipKey sub="저절로 닫히는 때 · 줄은 남은 시간">콘앱 {view.cone.n}대</H2>
              <div style={GRID}>
                {view.cone.chips.map((c) => {
                  const t = TONE[c.tone];
                  return (
                    <button key={c.key} type="button" data-gb-cone={c.row.uid} data-gb-tone={c.tone} onClick={() => setSheet({ t: 'cone', snap: c })}
                      style={{ position: 'relative', overflow: 'hidden', minHeight: 52, minWidth: 0, padding: '2px 1px 4px', borderRadius: 10, border: `1px solid ${t.line}`, background: t.bg, color: '#ffffff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                      <span style={{ fontSize: 15, lineHeight: '20px', fontWeight: 700, letterSpacing: 1, wordBreak: 'keep-all', overflowWrap: 'anywhere' }}>{c.name}</span>
                      <span style={{ fontSize: 12, lineHeight: '15px', color: t.sub, wordBreak: 'keep-all' }}>{c.closes}</span>
                      <span aria-hidden="true" data-gb-left={c.left} style={{ position: 'absolute', left: 0, bottom: 0, height: 4, width: `${c.left}%`, background: t.line }} />
                    </button>
                  );
                })}
              </div>
            </div>
            {view.life.length > 0 && (
              <div className="flex flex-col" style={{ gap: 6, flex: 'none' }}>
                <H2 data-gb-lifen={view.life.length} color={C.G} sub="저절로 닫히지 않습니다">기간 제한 없음 {view.life.length}대</H2>
                {view.life.map((p) => {
                  const t = TONE[p.tone];
                  return (
                    <button key={p.key} type="button" data-gb-life={p.row.uid} data-gb-tone={p.tone} onClick={() => setSheet({ t: 'cone', snap: p })}
                      style={{ minHeight: 60, minWidth: 0, padding: '6px 12px', borderRadius: 10, border: `1px solid ${t.line}`, background: t.bg, color: '#ffffff', textAlign: 'left', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 2, wordBreak: 'keep-all', overflowWrap: 'anywhere' }}>
                      <span style={{ fontSize: 16, lineHeight: '21px', fontWeight: 700 }}>{p.name} <span style={{ fontSize: 13, fontWeight: 400, color: C.SUB }}>{[p.tm, telText(p.ph)].filter(Boolean).join(' · ')}</span></span>
                      <span style={{ fontSize: 12, lineHeight: '17px', color: t.sub }}>{p.line}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
      {!panel && said && <div data-gb-said={said.kind} style={{ flex: 'none' }}>{notice}</div>}
      <div style={{ flex: 'none', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
        <button type="button" data-gb-ended="1" onClick={() => setEnded(true)} style={bottom}>{endedLabel}</button>
        <button type="button" data-gb-mine="1" onClick={() => setSheet({ t: 'mine' })} style={bottom}>내 기기</button>
      </div>
      {panel}
      {ended && (
        <BackLayer onClose={() => setEnded(false)}>
          <GateEnded ended={view.ended} loading={loadingEnd} why={[!list || view.ok ? '' : view.why, past && past.ok === false ? past.why : '', logErr].filter(Boolean).join(' · ')}
            counts={(p) => personCounts(p, src)} onRetry={() => { data.reload(); onRetry(); }} onClose={() => setEnded(false)}
            msgRow={(e) => { const r = e.app === 'cone' ? findRow(e) : null; return r && msgView(r, now) ? r : null; }}
            onMsg={(row) => { setEnded(false); setSheet({ t: 'cone', snap: { row } }); }} />
        </BackLayer>
      )}
    </div>
  );
}
