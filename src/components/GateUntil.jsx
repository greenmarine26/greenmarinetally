// 콘앱 «언제까지 열까요» 고르기 상자 — 새 출입 장의 모든 판과 지금 화면(DB 출입 요청, compact)이 같이 쓴다. 고를 수 있는 것·때·한도·두 번 누르기 판정은 ownerGate.js, 여기는 그리기와 고른 값만
import React, { useState } from 'react';
import { MODE_NAME, USE_GROUPS, closeText, hmText, lockedWhy, telText, untilInit, untilPlan, wantOf } from '../ownerGate.js';
import { C } from './ownerUi.jsx';

const ARM_GAP_MS = 400;   // 손가락이 두 번 닿은 것은 «두 번 눌렀다»로 치지 않는다
/** 두 번 눌러야 듣는 것 — arm { k, at } 은 판 하나에 하나(다른 것을 누르면 앞 것은 풀린다) */
export function armPress(k, arm, setArm, go) {
  if (!arm || arm.k !== k) { setArm({ k, at: Date.now() }); return; }
  if (Date.now() - arm.at < ARM_GAP_MS) return;
  setArm(null); go();
}
/** 누르면 전화 — chip 은 새 판의 «전화» 딱지 */
export function Tel({ ph, chip }) {
  return (
    <a data-gu-tel="1" href={`tel:${ph}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 44, color: C.G, fontWeight: 900, fontSize: chip ? 17 : 'inherit', textDecoration: 'underline', whiteSpace: 'nowrap', margin: chip ? 0 : '-12px 0' }}>
      {telText(ph)}{chip ? <span style={{ fontSize: 13, fontWeight: 700, color: C.BG, background: C.G, borderRadius: 8, padding: '4px 8px' }}>전화</span> : null}
    </a>
  );
}

//  한국 시각 «YYYY-MM-DDTHH:MM»과 «12월 30일 (수)»
const kstInput = (ms) => new Date(ms + 9 * 3600e3).toISOString().slice(0, 16);
const dayText = (ms) => { const d = new Date(ms + 9 * 3600e3); return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 (${'일월화수목금토'[d.getUTCDay()]})`; };
//  보이는 글 위에 투명한 고르기 칸을 덮는다 — 누르면 폰의 날짜·시각 고르기가 뜬다
function When({ type, label, value, text, onValue, data, style }) {
  return (
    <label style={{ position: 'relative', display: 'flex', alignItems: 'center', boxSizing: 'border-box', minHeight: 48, minWidth: 0, borderRadius: 10, border: `1px solid ${C.LINE}`, background: C.BG, color: C.FG, fontSize: 17, fontWeight: 700, padding: '0 12px', ...style }}>
      <span aria-hidden="true">{text}</span>
      <input type={type} {...data} aria-label={label} value={value} onChange={(e) => onValue(e.target.value)}
        onClick={(e) => { try { e.currentTarget.showPicker(); } catch (err) { /* showPicker 가 없으면 칸을 누를 때 저절로 뜬다 */ } }}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', margin: 0, border: 0, padding: 0, opacity: 0 }} />
    </label>
  );
}

/**
 * what = { kind:'req'(새 요청)|'who'(열린 폰의 신청)|'ext'(연장 요청)|'change'(열린 폰), row } · onGo(plan) — plan.send 를 창구에 보낸다.
 * children = 지금 화면에서 주 단추 옆에 놓을 것([거부]). 고른 값은 이 상자가 든다 — 줄이 바뀌면 부르는 쪽이 key 로 새로 만든다
 */
export default function GateUntil({ what, now, arm, setArm, busy, onGo, compact, children }) {
  const [sel, setSel] = useState(() => untilInit(what, now));
  const mode = what.row.mode || 'general', plan = untilPlan(what, sel, now), want = wantOf(what);
  const armed = !!arm && arm.k === 'until', why = plan.why || sel.why || '';
  const pick = (next) => { setSel(next); setArm(null); };
  const press = () => {
    if (!plan.ok) return;
    if (plan.twice) armPress('until', arm, setArm, () => onGo(plan));
    else { setArm(null); onGo(plan); }
  };
  //  직접 고치면 고른 기간 표시가 풀린다(k 'at'). 고른 것이 없으면 지금 닫히는 때에서 시작한다
  const from = plan.until || (what.row.exp > now ? what.row.exp : now + 18 * 3600e3), [day, time] = kstInput(from).split('T');
  const edit = (d, t) => { const at = Date.parse(`${d}T${t}:00+09:00`); if (at) pick({ k: 'at', at }); };
  const off = busy || !plan.ok;
  const picks = (g, style) => g.picks.map(([k, label]) => {
    const on = sel.k === k;
    return <button key={k} type="button" data-gu-pick={k} aria-pressed={on} onClick={() => pick({ k })} style={style(on)}>{k === 'h18' && !compact ? `${label} (기본)` : label}</button>;
  });
  const why2 = why ? <div data-gu-why="1" role="status" style={{ fontSize: 13, lineHeight: '19px', fontWeight: 700, color: C.Y, wordBreak: 'keep-all' }}>{why}</div> : null;
  const go = (style) => <button type="button" data-gu-go="1" disabled={off} onClick={press} style={{ ...style, wordBreak: 'keep-all', opacity: off ? 0.5 : 1 }}>{armed ? '한 번 더 누르기' : compact ? plan.label.replace(' (두 번 누르기)', '') : plan.label}</button>;

  if (compact) {
    const small = (on) => ({ minHeight: 44, minWidth: 44, padding: '0 10px', borderRadius: 8, border: `1.5px solid ${on ? C.G : '#47607a'}`, background: on ? C.GB : 'transparent', color: on ? C.G : C.FG, fontSize: 14, fontWeight: on ? 900 : 400 });
    return (
      <div data-gu="1">
        {want ? <button type="button" data-gu-pick="want" aria-pressed={sel.k === 'want'} onClick={() => pick({ k: 'want' })} style={{ ...small(sel.k === 'want'), marginTop: 5 }}>원하는 때 · {closeText(want, now)}</button> : null}
        {USE_GROUPS.map((g) => {
          const lock = lockedWhy(g.k, mode);
          return (
            <div key={g.k} data-gu-mode={g.k} data-gu-locked={lock ? '1' : undefined} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 5, marginTop: 5 }}>
              <span style={{ width: 112, flex: 'none', fontSize: 13, fontWeight: 700, color: lock ? '#8b98a5' : C.SUB }}>{MODE_NAME[g.k]}</span>
              {lock ? <span style={{ fontSize: 13, color: C.DIM }}>안 냈습니다</span> : picks(g, small)}
            </div>
          );
        })}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 5 }}>
          <span style={{ fontSize: 13, color: C.DIM, whiteSpace: 'nowrap' }}>닫히는 때</span>
          <When type="datetime-local" label="닫히는 때" data={{ 'data-gu-when': '1' }} value={`${day}T${time}`} onValue={(v) => edit(v.slice(0, 10), v.slice(11, 16))} style={{ flex: '1 1 auto', fontSize: 15, minHeight: 44 }}
            text={plan.life ? '닫히는 때 없음' : plan.until ? `${dayText(plan.until)} ${hmText(plan.until)}` : '직접 고르기'} />
        </div>
        {why2}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
          {go({ minHeight: 44, padding: '0 12px', borderRadius: 8, border: plan.outline ? '1px solid #47607a' : 0, background: plan.outline ? 'transparent' : C.G, color: plan.outline ? C.FG : C.BG, fontSize: 14, fontWeight: 900 })}
          {children}
        </div>
      </div>
    );
  }
  const big = (on) => ({ minHeight: 48, padding: '0 4px', borderRadius: 10, border: `2px solid ${on ? C.G : C.LINE}`, background: on ? C.GB : C.BG, color: on ? C.G : C.FG, fontSize: 16, fontWeight: on ? 900 : 700, wordBreak: 'keep-all' });
  const foot = what.kind === 'change' ? (what.row.life ? '지금은 저절로 닫히지 않는 폰입니다.' : '늘리실 수도, 줄이실 수도 있습니다.')
    : { general: '연락처가 없는 폰은 3일까지입니다.', contact: '1주일부터 1년까지 날짜를 직접 고치셔도 됩니다.', term: '다른 모드의 기간이나 날짜를 고르셔도 됩니다.' }[mode];
  return (
    <>
      <div data-gu="1" style={{ display: 'flex', flexDirection: 'column', gap: 7, border: `1px solid ${C.REQL}`, background: C.REQ, borderRadius: 12, padding: 10, flex: 'none' }}>
        <div style={{ fontSize: 16, fontWeight: 900, color: C.Y }}>{what.kind === 'change' ? '닫히는 때 바꾸기' : '언제까지 열까요'}</div>
        {want ? <button type="button" data-gu-pick="want" aria-pressed={sel.k === 'want'} onClick={() => pick({ k: 'want' })} style={big(sel.k === 'want')}>원하는 때 · {closeText(want, now)}</button> : null}
        {USE_GROUPS.map((g) => {
          const lock = lockedWhy(g.k, mode), on = g.picks.some(([k]) => k === sel.k) && !lock;
          return (
            <div key={g.k} data-gu-mode={g.k} data-gu-locked={lock ? '1' : undefined} style={{ border: `2px solid ${on ? C.G : C.LINE}`, borderRadius: 10, background: on ? '#0f1f17' : C.BG, padding: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ fontSize: 16, lineHeight: '21px', fontWeight: 900, color: on ? C.G : lock ? '#8b98a5' : C.FG, wordBreak: 'keep-all' }}>{MODE_NAME[g.k]} <span style={{ fontSize: 13, fontWeight: 400, color: lock ? C.DIM : C.SUB }}>{lock || g.note}</span></div>
              {lock ? null : <div style={{ display: 'grid', gridTemplateColumns: `repeat(${g.picks.length}, minmax(0, 1fr))`, gap: 6 }}>{picks(g, big)}</div>}
            </div>
          );
        })}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 2fr)', gap: 6 }}>
          <When type="date" label="닫히는 날짜" data={{ 'data-gu-date': '1' }} value={day} onValue={(v) => edit(v, time)} text={plan.life ? '닫히는 때 없음' : plan.until ? dayText(plan.until) : '날짜'} />
          <When type="time" label="닫히는 시각" data={{ 'data-gu-time': '1' }} value={time} onValue={(v) => edit(day, v)} text={plan.life ? '—' : plan.until ? hmText(plan.until) : '시각'} />
        </div>
        {why2}
        <div style={{ fontSize: 13, lineHeight: '19px', color: C.SUB, wordBreak: 'keep-all' }}>{foot}</div>
      </div>
      {go(plan.outline
        ? { flex: 'none', minHeight: 56, borderRadius: 12, border: `1px solid ${C.LINE}`, background: 'transparent', color: C.FG, fontSize: 16, fontWeight: 700 }
        : { flex: 'none', minHeight: 56, borderRadius: 12, border: 0, background: C.G, color: C.BG, fontSize: 18, fontWeight: 900 })}
    </>
  );
}
