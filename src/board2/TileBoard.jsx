// 배 칸 목록 — 세 척부터는 숫자판과 맨 아래 «다음 배» 줄·[자료·브리핑], 한 척·두 척·«그 배만»은 그림판. 출항한 배는 48px 한 줄. 높이는 ChiefDashboard 가 잰 보드 높이를 나눈다.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import NumberTile from './NumberTile.jsx';
import PictureTile from './PictureTile.jsx';
import { colsOf, rowFloorOf, isShortFour } from './boardFit.js';

const md = (t) => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const join = (a) => a.filter(Boolean).join('  ·  ').replace('다음 배  ·  ', '다음 배 ');
//  긴 것부터 짧은 것 — 머리줄은 들어가는 첫 글을 쓰고 하나도 안 들어가면 뺀다. 배 이름과 때는 끝까지 남는다.
export function nextTexts(rows) {
  if (!rows) return ['다음 배를 읽는 중'];
  const r = rows.find((x) => !x.working && x.etaMs);
  if (!r) return ['다음 배 — 일정이 있는 예정 배가 없습니다'];
  const head = ['다음 배', `${r.vsl} ${r.voyD}`, `${md(r.etaMs)} 입항`];
  return [join([...head, r.berth || r.pier, r.issues.slice(0, 2).map((x) => `${x.label} ${x.n}`).join(' · ')]), join(head), join(['다음 배', r.vsl, md(r.etaMs)])];
}
export const nextText = (rows) => nextTexts(rows)[0];

export default function TileBoard({ o }) {
  const listRef = useRef(null);
  const [boxW, setBoxW] = useState(1584);
  const [large, setLarge] = useState(() => document.documentElement.getAttribute('data-text') === 'large');
  const [skin, setSkin] = useState(() => document.documentElement.getAttribute('data-skin'));
  useLayoutEffect(() => { const el = listRef.current; if (el && el.clientWidth && el.clientWidth !== boxW) setBoxW(el.clientWidth); });
  useEffect(() => {
    const mo = new MutationObserver(() => { setLarge(document.documentElement.getAttribute('data-text') === 'large'); setSkin(document.documentElement.getAttribute('data-skin')); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-text', 'data-skin'] });
    return () => mo.disconnect();
  }, []);
  const focusRow = o.focus ? o.rows.find((r) => r.key === o.focus) : null;
  const active = focusRow ? [focusRow] : o.rows.filter((r) => !r._departed), gone = focusRow ? [] : o.rows.filter((r) => r._departed);
  const picture = o.picture;
  const total = o.boxH || Math.max(320, window.innerHeight - 100);
  const k = Math.max(1, Math.min(active.length, 4));
  //  그림판은 아래 «다음 배» 줄이 없다(머리줄로 올린다). 출항 줄(48+8)은 그림판에서만 뺀다 — 숫자판은 목록 안에서 스크롤한다.
  const rowH = Math.max(rowFloorOf(k), Math.floor((total - (picture ? 56 * gone.length : 56) - 8 * (k - 1)) / k));
  const cols = colsOf(boxW);
  const tight = !picture && isShortFour(rowH, active.length);   // 낮은 네 척은 칸 사이를 좁혀 자란 칸의 자리를 낸다
  return (
    <div className="flex gap-1.5" data-chief-board-wrap={o.side ? 'split' : 'full'}>
      <div ref={o.boxRef} className="flex flex-col gap-2 flex-1 min-w-0" data-chief-board="tiles" style={{ height: o.boxH ? o.boxH : 'calc(100vh - 9rem)' }}>
        <div ref={listRef} className={`flex-1 min-h-0 overflow-y-auto flex flex-col ${tight ? 'gap-1' : 'gap-2'}`} data-tile-list="1">
          {active.map((v, i) => (picture
            ? <PictureTile key={`p-${v.key}`} v={v} o={o} rowH={rowH} ships={active.length} large={large} width={boxW} order={i} />
            : <NumberTile key={v.key} v={v} o={o} rowH={rowH} ships={active.length} large={large} skin={skin} cols={cols} order={i} />))}
          {gone.map((v) => (
            <div key={v.key} data-tile-departed={v.key} className="shrink-0 flex items-center gap-3 rounded-btn border border-line px-2 opacity-60 text-sm text-dim-300" style={{ height: 48 }}>
              <b className="text-dim-100">{v.info.vsl}</b><span>⚓ 출항</span><span className="mono">{v.totalDone}/{v.totalAll}</span>
              <button type="button" onClick={() => o.onOpenVoyage(v.key)} className="ml-auto px-2 rounded bg-blue-900/60 text-blue-200 text-xs font-black">항차 →</button>
            </div>
          ))}
        </div>
        {!picture && (
          <div className="shrink-0 flex items-center gap-3 overflow-hidden rounded-btn border border-line px-2 text-sm font-bold text-dim-200 [&_button]:!h-11 [&_button]:after:!bottom-0" style={{ height: 48 }} data-next-line="1">
            <span className="flex-1 min-w-0 whitespace-nowrap overflow-hidden text-ellipsis">{nextText(o.idleRows)}</span>
            {o.idleBtn}
          </div>
        )}
      </div>
      {o.side && <div className="shrink-0 min-w-0" style={{ width: '36%', height: o.boxH ? o.boxH : 'calc(100vh - 9rem)' }} data-chief-idle-side="1">{o.side}</div>}
    </div>
  );
}
