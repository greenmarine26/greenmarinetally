// 앞 항구 알림 그리기 — 늦는 배는 눈에 띄는 색 상자(도착 시각 크게)와 작업 시각 옆 표시. 판정·글은 src/prevPort.js 한 벌.
import React, { useEffect, useState } from 'react';
import { prevPortNotice } from '../prevPort.js';

//  색을 직접 적는다 — 화면 테마·밝기 단계가 바뀌어도 노란 바탕에 짙은 글로 읽힌다.
const BOX = { display: 'block', background: '#FDE047', color: '#111827', border: '2px solid #B45309', borderRadius: 8, padding: '6px 8px', fontWeight: 800, textAlign: 'left', wordBreak: 'keep-all', overflowWrap: 'anywhere', lineHeight: 1.45 };
const MARK = { display: 'inline-block', background: '#FDE047', color: '#111827', border: '1px solid #B45309', borderRadius: 6, padding: '0 6px', fontSize: 12, fontWeight: 800, lineHeight: '18px', whiteSpace: 'nowrap', verticalAlign: 'middle' };

/** note = prevPortNotice 결과. 늦지 않으면 종전 한 줄(className), 늦으면 색 상자. */
export default function PrevPortNote({ note, as: Tag = 'div', className, style }) {
  if (!note) return null;
  if (!note.late) return <Tag className={className} style={style} data-prevport="1">🚢 {note.text}</Tag>;
  return (
    <Tag className="text-sm" style={{ ...BOX, ...style }} data-prevport="1" data-late="1">
      🚢 {note.head}
      {note.when ? <b style={{ fontSize: '1.4em', fontWeight: 900, whiteSpace: 'nowrap' }} data-late-when="1">{note.when}</b> : null}
      {note.tail}
    </Tag>
  );
}

/** 작업 시각 바로 옆 — 늦는 배만. */
export function LateMark({ note }) {
  return note && note.late ? <span style={MARK} data-latemark="1">터미널 예정 · 늦어짐</span> : null;
}

/** 화면이 스스로 다시 그려지지 않는 자리(항차 화면) — 30초마다 다시 판정해 날짜 말(오늘·어제)과 늦음을 맞춘다. */
export function LivePrevPortNote({ voyage, ...rest }) {
  const [, setTick] = useState(0);
  useEffect(() => { const id = setInterval(() => setTick((x) => x + 1), 30000); return () => clearInterval(id); }, []);
  return <PrevPortNote note={prevPortNotice(voyage)} {...rest} />;
}
