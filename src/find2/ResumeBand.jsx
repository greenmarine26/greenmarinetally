// 이어서 띠(5.73) — 하던 자리로 돌아온 직후 아래에 한 번. [확인] 한 번·8초·컨 한 대 확인 가운데 먼저 오는 것에 사라진다. 누르기를 막지 않는다(띠 밖은 그대로).
import React, { useEffect, useRef, useState } from 'react';

export default function ResumeBand({ spot, onDone }) {
  const done = useRef(onDone); done.current = onDone;
  const [gone, setGone] = useState(false);   // 그새 그 장을 다 내렸다(베이뷰가 알려 준다)
  useEffect(() => {
    const t = setTimeout(() => done.current && done.current(), 8000);
    const f = () => setGone(true);
    window.addEventListener('t1-resume-gone', f);
    return () => { clearTimeout(t); window.removeEventListener('t1-resume-gone', f); };
  }, [spot && spot.seq]);
  if (!spot) return null;
  const text = gone ? '그 장은 끝났습니다.' : spot.kind === 'view' ? '보던 배로 왔습니다. 조회만입니다.' : '하던 자리로 왔습니다.';
  return (
    <div role="status" data-resume-band={spot.kind || 'go'}
      className="fixed inset-x-2 z-[55] mx-auto max-w-md rounded-card border-2 px-3 py-2 flex items-center gap-2 shadow-lg bg-ink-850 border-act text-dim-100"
      style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 4.5rem)' }}>
      <span className="min-w-0 flex-1 text-sm2 font-bold leading-snug break-keep">{text}</span>
      <button type="button" onClick={() => done.current && done.current()} data-resume-band-ok="1"
        className="shrink-0 min-w-[64px] h-11 px-3 rounded-btn bg-act text-act-on text-sm2 font-black">확인</button>
    </div>
  );
}
