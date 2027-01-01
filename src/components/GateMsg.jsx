// 관리앱 «출입» 의 콘앱 폰 한 대에 메시지를 보내는 칸 — 새 출입 장과 지금 화면(compact)이 같이 쓴다. 상태 글 판정은 ownerGate.msgView, 보내기는 부르는 쪽(onSend). 글은 글자로만 그린다
import React, { useState } from 'react';
import { MSG_MAX, msgClean, msgView } from '../ownerGate.js';
import { C } from './ownerUi.jsx';

const WRAP = { wordBreak: 'keep-all', overflowWrap: 'anywhere' };

/** row = 창구 목록의 콘앱 줄 · onSend(손질한 글) 이 true 를 주면 글 칸을 비운다. 부르는 쪽은 key 를 uid 로만 준다(30초 새로 읽기가 쓰던 글을 지우지 않게) */
export default function GateMsg({ row, now, busy, onSend, compact }) {
  const [text, setText] = useState('');
  const v = msgView(row, now);
  if (!v) return null;
  const clean = msgClean(text), off = busy || !v.can || !clean || clean.length > MSG_MAX;
  //  보내는 사이 글을 더 고쳤으면 남긴다
  const press = async () => { if (off) return; if (await onSend(clean)) setText((x) => (msgClean(x) === clean ? '' : x)); };
  return (
    <div data-gm="1" style={{ display: 'flex', flexDirection: 'column', gap: 7, flex: 'none', marginTop: compact ? 6 : 0, border: `1px solid ${C.LINE}`, background: C.BOX, color: C.FG, borderRadius: compact ? 10 : 12, padding: compact ? 8 : 10, ...WRAP }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', columnGap: 8 }}>
        <span style={{ fontSize: compact ? 14 : 16, fontWeight: 900 }}>메시지 보내기</span>
        <span data-gm-device="1" style={{ fontSize: 13, fontWeight: 700, color: row.alarm ? C.G : C.DIM }}>{v.device}</span>
      </div>
      {v.text ? <div data-gm-prev="1" style={{ background: C.BG, borderRadius: 10, padding: '8px 10px', fontSize: 15, lineHeight: '21px' }}>{v.text}</div> : null}
      {v.state ? <div data-gm-state="1" role="status" style={{ fontSize: 13, lineHeight: '19px', fontWeight: 700, color: row.msg && row.msg.readAt ? C.G : C.Y }}>{v.state}</div> : null}
      {v.note ? <div data-gm-note="1" style={{ fontSize: 13, lineHeight: '19px', color: C.SUB }}>{v.note}</div> : null}
      {!v.can ? <div data-gm-why="1" style={{ fontSize: 13, lineHeight: '19px', color: C.Y }}>{v.why}</div> : (
        <>
          <textarea data-gm-text="1" aria-label="메시지" rows={2} maxLength={MSG_MAX} value={text} onChange={(e) => setText(e.target.value)} placeholder="100자까지"
            style={{ width: '100%', minWidth: 0, boxSizing: 'border-box', minHeight: 60, resize: 'vertical', borderRadius: 10, border: `1px solid ${C.LINE}`, background: C.BG, color: C.FG, fontSize: 16, lineHeight: '22px', padding: '8px 10px' }} />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span data-gm-count="1" style={{ fontSize: 13, color: C.DIM, whiteSpace: 'nowrap' }}>{text.length} / {MSG_MAX}</span>
            <button type="button" data-gm-send="1" disabled={off} onClick={press}
              style={{ flex: 'none', minHeight: 48, minWidth: 112, padding: '0 16px', borderRadius: 10, border: 0, background: C.G, color: C.BG, fontSize: 16, fontWeight: 900, opacity: off ? 0.5 : 1 }}>보내기</button>
          </div>
          <div style={{ fontSize: 12, lineHeight: '17px', color: C.DIM }}>이 폰에만 보입니다. 새로 보내면 앞 글을 대신합니다.</div>
        </>
      )}
    </div>
  );
}
