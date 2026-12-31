// 상황판 배 칸에서 글이 제 자리에 다 안 들어갈 때(낮은 배 칸 · 큰 글자) 한 단씩 좁힌다 — 1 줄 간격 · 2 이어 쓰기 · 3 작은 글자. 들어가면 손대지 않는다.
//   표지(data-tight)만 붙이고 모양은 index.css 가 정한다. 글은 빼지 않는다.
import { useEffect, useLayoutEffect, useRef } from 'react';

export const TIGHT_STEPS = 3;
const LINE_GRACE = 2;   // 맨 밑 줄의 금에 글자 끝이 1~2px 닿는 것은 읽는 데 지장이 없다
//  «잘림» 은 글자가 실제로 가려지거나 겹칠 때만이다 — 줄 상자의 빈 여백이 조금 넘는 것은 세지 않는다. 글꼴에 물어 글자가 칠해지는 위·아래를 잡는다.
let pen = null;
function inkOf(line, el, text) {
  if (pen === null) pen = document.createElement('canvas').getContext?.('2d') || false;
  if (!pen) return line;
  const c = window.getComputedStyle(el);
  pen.font = `${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
  const m = pen.measureText(text);
  const full = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
  if (!full) return line;
  const k = line.height / full, base = line.top + m.fontBoundingBoxAscent * k;   // k — 화면 확대가 걸린 만큼
  return { top: base - m.actualBoundingBoxAscent * k, bottom: base + m.actualBoundingBoxDescent * k };
}
//  자리 안 글의 줄마다 — { line: 줄 상자, ink: 글자가 칠해지는 위·아래 }. skip = 빼고 볼 곳.
function linesOf(root, skip) {
  const out = [];
  const walk = document.createTreeWalker(root, 4 /* 글자 마디만 */);
  for (let t = walk.nextNode(); t; t = walk.nextNode()) {
    const text = t.textContent.trim(), el = t.parentElement;
    if (!text || (skip && skip(el))) continue;
    const r = document.createRange();
    r.selectNodeContents(t);
    for (const line of r.getClientRects?.() || []) if (line.width >= 1) out.push({ line, ink: inkOf(line, el, text) });
  }
  return out;
}
//  호기 칸(넘친 것을 감춘다) — 글자가 칸 밖으로 나가 가려질 때.
function cutInChip(box, B) {
  return linesOf(box).some(({ line, ink }) => ink.top < B.top + 0.5 || ink.bottom > B.bottom - 0.5
    || line.top < B.top - 3 || line.bottom > B.bottom + 3 || line.left < B.left - 1 || line.right > B.right + 1);
}
//  왼쪽 칸(넘친 것이 보인다) — 넘친 것만으로는 잘림이 아니다. 맨 밑 줄의 금을 넘거나, 배 칸 밖으로 나가거나, 다른 글과 겹칠 때.
function cutOnSide(box) {
  const tile = box.closest('[data-tile]');
  if (!tile) return false;
  const T = tile.getBoundingClientRect(), foot = tile.lastElementChild.getBoundingClientRect();
  const mine = linesOf(box);
  if (mine.some(({ line, ink }) => ink.bottom > foot.top + LINE_GRACE || line.bottom > T.bottom + 2 || line.right > T.right + 1)) return true;
  const others = linesOf(tile, (el) => box.contains(el) || !!el.closest('[data-warn-panel]'));
  return mine.some(({ line: a }) => others.some(({ line: b }) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2
    && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > Math.min(a.height, b.height) * 0.3));
}
//  낮은 네 척(data-short)은 칸이 자란다 — 여기서도 가려질 때만 좁히고, 이어 쓰기(2단)까지만 간다(글자는 줄이지 않는다). 높이는 줄 간격으로 번다(index.css).
const SHORT_STEPS = 2;
const shortTileOf = (box) => box.closest('[data-tile][data-short]');
export function spills(box) {
  const B = box.getBoundingClientRect();
  if (!B.height) return false;
  return box.getAttribute('data-fit') === 'left' ? cutOnSide(box) : cutInChip(box, B);
}
//  root 안(자기 포함)의 [data-fit] 자리마다 — 잘리는 자리만, 잘리지 않게 되는 단까지만 좁힌다.
export function fitTight(root) {
  const boxes = root.matches('[data-fit]') ? [root] : [...root.querySelectorAll('[data-fit]')];
  for (const b of boxes) b.removeAttribute('data-tight');
  for (const b of boxes) for (let step = 1; step <= (shortTileOf(b) ? SHORT_STEPS : TIGHT_STEPS) && spills(b); step += 1) b.setAttribute('data-tight', String(step));
}
export function useFitText() {
  const ref = useRef(null);
  useLayoutEffect(() => { if (ref.current) fitTight(ref.current); });
  //  다시 그리지 않고 칸 크기·글자만 바뀌는 때(창 크기 · 옆 칸 · 글자 설정 · 글꼴이 늦게 옴)
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let live = true;
    const again = () => { if (live) fitTight(el); };
    const size = window.ResizeObserver ? new window.ResizeObserver(again) : null;
    if (size) size.observe(el);
    const look = window.MutationObserver ? new window.MutationObserver(() => window.setTimeout(again, 0)) : null;
    if (look) look.observe(document.documentElement, { attributes: true, attributeFilter: ['data-text', 'data-skin'] });
    if (document.fonts?.ready) document.fonts.ready.then(again);
    return () => { live = false; if (size) size.disconnect(); if (look) look.disconnect(); };
  }, []);
  return ref;
}
