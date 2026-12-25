// 새 작업 화면의 판 틀(설계 7절) — 판은 하나이고 내용만 바뀐다. 뒤로가기는 겹(backHandler) 한 벌, 글자판은 네 자리를 다 치면 내린다.
import React, { useEffect, useRef } from 'react';
import { useBackLayer } from '../backHandler.js';

function Layer({ onClose }) { useBackLayer(onClose); return null; }

//  keep = 늘 마운트해 두는 덩어리(소리를 내는 것) — [{ at: 판 이름, node }]. 부모가 바뀌면 다시 태어나 또 읽으므로 자리를 옮기지 않는다.
export default function Work2Sheet({ name, title, onClose, isWide, keep = [], head = null, children }) {
  const body = useRef(null);
  //  판이 열린 동안 <html data-work2-sheet> — 아래 알림 띠는 숨고 짧은 알림은 판의 입력 줄 아래로 간다
  useEffect(() => {
    if (!name) return undefined;
    const el = document.documentElement;
    el.setAttribute('data-work2-sheet', '1');
    return () => el.removeAttribute('data-work2-sheet');
  }, [!!name]);   // eslint-disable-line react-hooks/exhaustive-deps
  //  네 자리를 다 쳤고 고를 줄이 있으면 글자판을 내린다(설계 7-3)
  const onInput = (e) => {
    const t = e.target;
    if (!t || t.tagName !== 'INPUT' || !/^\d{4}$/.test(t.value || '')) return;
    setTimeout(() => { if (body.current && body.current.querySelector('button.w-full.flex')) t.blur(); }, 0);
  };
  return (
    <div className={`w2-sheet${isWide ? ' w2-sheet-wide' : ''}`} hidden={!name} data-w2-sheet={name || undefined}>
      {name ? <Layer onClose={onClose} /> : null}
      {name ? (
        <div className="w2-sheet-head">
          <span className="w2-sheet-title">{title}</span>
          <button type="button" className="w2-sheet-x" onClick={onClose} data-w2-close="1">닫기</button>
        </div>
      ) : null}
      <div className="w2-sheet-body" ref={body} onInput={onInput}>
        <div key="head">{head}</div>
        {keep.map((k) => <div key={k.at} hidden={name !== k.at} data-w2-keep={k.at}>{k.node}</div>)}
        <div key="main">{name ? children : null}</div>
      </div>
    </div>
  );
}
