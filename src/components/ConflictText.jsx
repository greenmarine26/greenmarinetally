// 검수원 기록과 터미널 실적이 다른 한 줄의 글 — 지금 화면의 불일치 목록과 새 작업 화면의 알림 판이 같이 쓴다. c = bayViewOverlayOf 의 conflicts 한 건.
import React from 'react';
import CnText from './CnText.jsx';

export default function ConflictText({ c }) {
  return (
    <>
      {c.type === 'pos' && <span><span className="mono text-amber-200"><CnText cn={c.cn} /></span> — 앱 <span className="mono">{c.app}</span> · 터미널 <span className="mono">{c.term}</span> (같은 컨, 자리 다름)</span>}
      {c.type === 'cell' && <span>자리 <span className="mono">{c.key}</span> — 앱 <span className="mono text-amber-200">{c.app}</span> · 터미널 <span className="mono text-amber-200">{c.term}</span> (같은 자리, 컨 다름)</span>}
      {c.type === 'noterm' && <span><span className="mono text-amber-200"><CnText cn={c.cn} /></span> — 검수원이 찍었는데 터미널 실적에 10분 넘게 없음 (끝4 오타인지 실물 확인)</span>}
    </>
  );
}
