// 한 줄 글 맞춤(설계 9절) — 높이는 못 박고, 넘치면 ① 버릴 차례가 있는 조각부터 빼고 ② 글자를 1px 씩 «가장 작게»까지 줄인다 ③ 그래도 넘치면 … 로 자른다.
import React, { useLayoutEffect, useRef, useState } from 'react';

const over = (el) => el.scrollWidth > el.clientWidth + 0.5;

//  parts = [{ k, node, drop, sep }] — drop 이 작은 것부터 버린다(없으면 안 버린다). min = 가장 작은 글자(px). 글자 크기는 CSS 가 정하고 줄일 때만 적는다.
export default function FitLine({ parts, min = 12, className = '', sep = ' · ', ...rest }) {
  const ref = useRef(null);
  const list = (parts || []).filter((p) => p && p.node != null && p.node !== '' && p.node !== false);
  const sig = list.map((p) => `${p.k}:${p.sig || (typeof p.node === 'string' ? p.node : '')}`).join('|');
  const [cut, setCut] = useState({ sig, n: 0, w: 0 });
  const droppable = list.filter((p) => p.drop != null).sort((a, b) => a.drop - b.drop);
  const n = cut.sig === sig ? Math.min(cut.n, droppable.length) : 0;
  const gone = new Set(droppable.slice(0, n).map((p) => p.k));
  const shown = list.filter((p) => !gone.has(p.k));
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const fit = () => {
      el.style.fontSize = '';
      if (!over(el)) return;
      if (n < droppable.length) { setCut((c) => ({ sig, n: n + 1, w: c.w })); return; }
      let px = parseFloat(window.getComputedStyle(el).fontSize) || 0;
      while (px - 1 >= min && over(el)) { px -= 1; el.style.fontSize = `${px}px`; }
    };
    fit();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      setCut((c) => (c.w === w ? c : { sig, n: 0, w }));   // 폭이 달라지면 처음부터 다시 잰다
      fit();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [sig, n, cut.w, min]);   // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={ref} className={`w2-line ${className}`} {...rest}>
      {shown.map((p, i) => <React.Fragment key={p.k}>{i > 0 ? (p.sep ?? sep) : null}{p.node}</React.Fragment>)}
    </div>
  );
}
