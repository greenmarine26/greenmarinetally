// 번호·자리 줄 맞춤(02g 3) — 컨번호와 자리는 버리거나 자르지 않는다. 줄이 넘치면 두 글자 크기(--w2-cn · --w2-pos)를 함께 낮춰 다 보이게 한다.
import React, { useLayoutEffect, useRef } from 'react';

const over = (el) => el.scrollWidth > el.clientWidth + 0.5;
const VARS = ['--w2-cn', '--w2-pos'];

export function fitRow(el) {
  VARS.forEach((v) => el.style.removeProperty(v));
  if (!over(el)) return 1;
  const cs = el.ownerDocument.defaultView.getComputedStyle(el);
  const base = VARS.map((v) => parseFloat(cs.getPropertyValue(v)) || 0);
  if (base.some((n) => !n)) return 1;
  let k = 1;
  while (k > 0.5 && over(el)) { k -= 0.02; VARS.forEach((v, i) => el.style.setProperty(v, `${(base[i] * k).toFixed(2)}px`)); }
  return k;
}

export default function FitRow({ as: Tag = 'div', sig = '', children, ...rest }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const fit = () => fitRow(el);
    fit();
    //  폭 · 글자 크기 설정(data-text) · 화면안(data-skin)이 바뀌면 다시 잰다
    const win = el.ownerDocument.defaultView;
    const ro = typeof win.ResizeObserver === 'undefined' ? null : new win.ResizeObserver(fit);
    if (ro) ro.observe(el);
    const mo = typeof win.MutationObserver === 'undefined' ? null : new win.MutationObserver(fit);
    if (mo) mo.observe(el.ownerDocument.documentElement, { attributes: true, attributeFilter: ['data-text', 'data-skin'] });
    return () => { if (ro) ro.disconnect(); if (mo) mo.disconnect(); };
  }, [sig]);
  return <Tag ref={ref} {...rest}>{children}</Tag>;
}
