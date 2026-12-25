// 베이 장 둘 이상을 위아래로 놓을지 옆으로 놓을지 — 더 크게 그려지는 쪽(3.49-01). 베이뷰 작업과 수석 상황판 새 화면이 같이 쓰는 셈(BayViewWork 에서 옮김).
//   ws·hs = 장의 제 폭·높이(offsetWidth/Height) · bw·bh = 칸 폭·높이 · nowRow = 지금 옆으로 놓여 있는가.
//   위아래일 때 장 폭은 칸 폭으로 늘어나 있어 옆 폭을 «가장 넓은 장 × 장 수»로 잡는다(옆으로 바꾼 뒤 다시 재면 옆이 더 커질 뿐이라 왔다 갔다 하지 않는다).
export function layoutScales({ ws, hs, bw, bh, nowRow = false }) {
  if (!ws.length || ws.some((w) => !(w > 0)) || hs.some((h) => !(h > 0)) || !(bw > 0) || !(bh > 0)) return null;
  const gapRow = 48 * (ws.length - 1), gapCol = 4 * (ws.length - 1);
  const maxW = Math.max(...ws), maxH = Math.max(...hs), sumH = hs.reduce((a, b) => a + b, 0) + gapCol;
  const rowW = (nowRow ? ws.reduce((a, b) => a + b, 0) : maxW * ws.length) + gapRow;
  return { col: Math.min(bw / maxW, bh / sumH), row: Math.min(bw / rowW, bh / maxH) };
}
//  칸 여럿(호기별)이면 배마다 하나로 — 위아래 배율의 가장 작은 것과 옆 배율의 가장 작은 것을 견준다. 잰 것이 없으면 null.
export function pickLayout(scales) {
  const a = (Array.isArray(scales) ? scales : [scales]).filter(Boolean);
  if (!a.length) return null;
  return Math.min(...a.map((s) => s.row)) > Math.min(...a.map((s) => s.col)) * 1.02 ? 'row' : 'col';
}
