// 관리앱 «출입» 새 장의 [끝난 기록] 판 — 달마다 접어 둔 출입증 줄과 잠그기 전 요청서. 이름을 누르면 그 사람의 요청·승인·거부·막음 횟수. 판정은 ownerGate.endedRecords 가 하고 여기는 그리기만 한다
import React, { useState } from 'react';
import { C, BTN_LINE } from './ownerUi.jsx';
import { fmtUseReqAt } from '../useReq.js';

const APP = { tally: '검수앱', cone: '콘앱' };
const RED = ['cut', 'promise', 'no'];

export default function GateEnded({ ended, loading, why, counts, onRetry, onClose, msgRow, onMsg }) {
  const [open, setOpen] = useState({});
  const [sel, setSel] = useState('');
  const head = loading ? '끝난 기록 …' : ended.n == null ? '끝난 기록 — 못 읽음' : `끝난 기록 ${ended.n}건`;
  const count = (person) => {
    const c = counts(person);
    return <div data-gb-counts="1" style={{ fontSize: 13, color: C.SUB }}>{c ? `요청 ${c.req} · 승인 ${c.ok} · 거부 ${c.no} · 막음 ${c.cut}` : '횟수를 셀 자료를 다 읽지 못했습니다.'}</div>;
  };
  const section = (tag, title, first, rows) => {
    if (!rows.length) return null;
    const on = tag in open ? open[tag] : first;
    return (
      <div className="flex flex-col" style={{ gap: 4 }} key={tag}>
        <button type="button" data-gb-month={tag} aria-expanded={on} onClick={() => setOpen({ ...open, [tag]: !on })}
          style={{ minHeight: 44, borderRadius: 10, border: on ? 0 : `1px solid ${C.LINE}`, background: on ? C.SEG : 'transparent', color: on ? '#ffffff' : C.SUB, fontSize: 15, fontWeight: 900, textAlign: 'left', padding: '0 14px' }}>{title}</button>
        {on && rows}
      </div>
    );
  };
  const line = (e, body) => {
    const row = sel === e.key && msgRow ? msgRow(e) : null;   // 콘앱 줄을 펼쳤고 목록에 그 폰이 있을 때만 — 줄이 button 이라 단추는 줄 밖에 둔다
    return (
      <React.Fragment key={e.key}>
        <button type="button" data-gb-endrow={e.key} aria-expanded={sel === e.key} onClick={() => setSel(sel === e.key ? '' : e.key)}
          style={{ display: 'flex', flexDirection: 'column', gap: 2, minHeight: 46, justifyContent: 'center', padding: '4px 12px', borderRadius: 10, border: 0, background: C.BOX, color: C.FG, textAlign: 'left', wordBreak: 'keep-all', overflowWrap: 'anywhere' }}>
          {body}
        </button>
        {row ? <button type="button" data-gb-endmsg={e.key} onClick={() => onMsg(row)} style={{ ...BTN_LINE, minHeight: 48, flex: 'none', fontWeight: 700 }}>메시지 보내기</button> : null}
      </React.Fragment>
    );
  };
  return (
    <div data-gb-endedpanel="1" className="fixed inset-0 z-[46] overflow-y-auto" style={{ background: C.BG, color: C.FG }}>
      <div className="max-w-3xl mx-auto flex flex-col" style={{ gap: 10, padding: '10px 12px 24px' }}>
        <div className="flex items-center" style={{ gap: 8 }}>
          <h2 className="flex-1" style={{ margin: 0, fontSize: 19, fontWeight: 900 }}>{head}</h2>
          <button type="button" data-gb-endedclose="1" onClick={onClose} style={BTN_LINE}>닫기</button>
        </div>
        {!loading && ended.n == null && (
          <div style={{ fontSize: 13, color: '#ff9a9a' }}>다 읽지 못해 빠진 기록이 있을 수 있습니다{why ? ` — ${why}` : ''}
            <button type="button" onClick={onRetry} style={{ ...BTN_LINE, marginLeft: 8 }}>다시 읽기</button>
          </div>
        )}
        {ended.months.map((m, i) => [
          section(`${m.ym}:pass`, `${m.label} · 출입증 ${m.pass.length}건`, i === 0, m.pass.map((e) => line(e, (
            <>
              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 8 }}>
                <span style={{ width: 40, flex: 'none', fontSize: 12, fontWeight: 700, color: C.DIM }}>{APP[e.app]}</span>
                <span style={{ flex: '1 1 auto', fontSize: 15, fontWeight: 700 }}>{e.title}{e.devSmall ? <small data-gb-enddev="1" style={{ marginLeft: 6, fontSize: 11, fontWeight: 400, color: C.DIM }}>{e.devSmall}</small> : null}</span>
                <span style={{ fontSize: 13, color: C.SUB }}>{e.span}</span>
                <span style={{ minWidth: 56, textAlign: 'right', fontSize: 13, fontWeight: 700, color: RED.includes(e.end) ? '#ff9a9a' : C.DIM }}>{e.endText}</span>
              </div>
              {sel === e.key && <>{count(e.person)}{e.say ? <div style={{ fontSize: 13, color: C.SUB }}>💬 {e.say}</div> : null}
                {/* 콘앱 — 그 출입증에 한 일(기간 정함·제한 없음·연장·거부)과 시간이 끝난 때 */}
                {[...e.did, ...(e.end === 'time' && e.app === 'cone' ? [{ at: e.endAt, text: '시간 끝' }] : [])].map((d) => <div key={`${d.at}${d.text}`} data-gb-did="1" style={{ fontSize: 13, color: C.SUB }}>{fmtUseReqAt(d.at)} {d.text}</div>)}</>}
            </>
          )))),
          section(`${m.ym}:old`, `${m.label} · 잠그기 전 요청서 ${m.old.length}건`, i === 0 && !m.pass.length, m.old.map((e) => line(e, (
            <>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 8 }}>
                <span style={{ flex: '1 1 auto', fontSize: 15, fontWeight: 700 }}>{e.title}</span>
                <span style={{ fontSize: 12, color: C.DIM }}>보낸 때 {e.sent}</span>
              </div>
              {e.memo ? <div style={{ fontSize: 13, color: C.SUB }}>💬 {e.memo}</div> : null}
              <div style={{ fontSize: 13 }}>{e.promise ? '꾸준히 사용 약속함 · ' : ''}{e.chain}</div>
              {sel === e.key && count(e.person)}
            </>
          )))),
        ])}
        {!loading && ended.n === 0 && <div style={{ fontSize: 14, color: C.DIM }}>끝난 기록이 없습니다.</div>}
        {ended.cut && <div data-gb-cutnote="1" style={{ fontSize: 13, color: C.Y }}>끝난 기록은 최근 200건만 보입니다</div>}
        <div style={{ fontSize: 13, lineHeight: '19px', color: C.DIM }}>달마다 접어 둡니다. 약속 근거라 지우지 않습니다.</div>
      </div>
    </div>
  );
}
