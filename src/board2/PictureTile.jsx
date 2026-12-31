// 그림판 — 배 한 칸(한 척 · 두 척 · 그 배만). 왼쪽 25% 에 남은 수와 별첨, 오른쪽 75% 에 지금 화면의 호기별 베이 그림(useCranePanel 그대로). 두 장은 더 크게 그려지는 쪽(위아래·옆)으로 놓는다.
import React, { useEffect, useRef, useState } from 'react';
import WarnLine from './WarnLine.jsx';
import { useTileVm, BigSides, TileFoot, bigSidesOf, numFit, paceOf, ShiftLine } from './tileParts.jsx';
import { useCranePanel, LegendBlock } from '../components/BoardParts.jsx';
import { layoutScales, pickLayout } from '../bayLayoutPick.js';
import { typeOf } from './boardFit.js';

//  root 안의 베이 그림 칸을 모두 재서 배마다 하나로 정한다. 베이가 바뀌거나 칸 크기가 바뀔 때만 다시 잰다(베이뷰의 셈 한 벌).
function useBayLayout(rootRef) {
  const [layout, setLayout] = useState('col');
  useEffect(() => {
    const root = rootRef.current; if (!root) return undefined;
    let raf = 0;
    const seen = new Set();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => later()) : null;
    const calc = () => {
      raf = 0;
      const bottom = root.getBoundingClientRect().bottom;
      const scales = [...root.querySelectorAll('[data-only-layout]')].map((lay) => {
        if (ro && !seen.has(lay)) { seen.add(lay); ro.observe(lay); }
        const kids = [...lay.children], box = lay.closest('[data-fit-box]');   // 칸 폭은 FitBox 바깥 칸 — 안쪽 가운데 상자는 «지금 그림 폭» 이라 옆 놓기가 죽었다
        if (!box || !kids.length) return null;
        return layoutScales({ ws: kids.map((k) => k.offsetWidth), hs: kids.map((k) => k.offsetHeight), bw: box.clientWidth,
          bh: Math.floor(bottom - box.getBoundingClientRect().top) - 6, nowRow: lay.getAttribute('data-only-layout') === 'row' });
      });
      const p = pickLayout(scales);
      if (p) setLayout(p);
    };
    const later = () => { if (!raf) raf = requestAnimationFrame(calc); };
    later();
    const mo = new MutationObserver(later); mo.observe(root, { childList: true, subtree: true });
    if (ro) ro.observe(root);
    return () => { mo.disconnect(); if (ro) ro.disconnect(); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return layout;
}

const LEFT_MIN = 210;

export default function PictureTile({ v, o, rowH, ships, large, width, order }) {
  const { key, voyage, vm, view, cs, workers, ship } = useTileVm(v, o, order);
  const boundsRef = useRef(null);
  const layout = useBayLayout(boundsRef);
  const focused = !!o.focus;
  const cranePanel = useCranePanel({ voyage, v, workers, showAi: o.showAi, cranes: cs.active, rows: ships, focused, zoom: o.zoom, portMisData: o.portMisData,
    onOpen: () => o.onOpenVoyage(key), onOpenContainer: (c, mode) => o.onOpenContainer(key, mode, c), cardRef: boundsRef,
    keyInfo: ship.keyInfo, boardPages: ship.boardPages, boardContainers: ship.boardContainers, bayLines: ship.bayLines, layout });
  const type = typeOf(rowH, 'picture');
  const leftW = Math.max(LEFT_MIN, Math.floor(width * 0.25));   // 옆 칸을 열어 좁아지면 왼쪽을 지키고 그림을 줄인다
  const { num, stack } = numFit(vm, bigSidesOf(vm).length > 1 ? type.num2 : type.num1, leftW - 8, large, 40);
  const names = vm.crew.names.map((x) => `${x.name}${x.tag ? ` (${x.tag})` : ''}`);
  const btn = 'shrink-0 px-2 rounded border font-black text-xs';

  return (
    <div data-tile={key} data-tile-kind="picture" className="shrink-0 overflow-hidden rounded-btn border border-line bg-ink-800/40 p-1 flex flex-col gap-0.5" style={{ height: rowH }}>
      <WarnLine warns={vm.warns} panel={o.renderWarn(key)} />
      <div className="flex-1 min-h-0 flex gap-1">
        <div style={{ width: leftW }} className="shrink-0 min-w-0 min-h-0 flex flex-col gap-0.5 leading-tight">
          <div className="shrink-0 flex items-center gap-1.5">
            <span className="min-w-0 flex-1 font-black text-dim-100" style={{ fontSize: type.name, lineHeight: 1.1 }}>{vm.vsl}</span>
            {!focused && ships > 1 && <button type="button" data-tile-zoom="1" onClick={() => o.onBay(key)} className={`${btn} bg-ink-750 border-line text-dim-100`}>크게</button>}
            {focused && <button type="button" data-tile-close="1" onClick={() => o.onBay(null)} className={`${btn} bg-ink-750 border-line text-dim-100`}>✕ 닫기</button>}
            <button type="button" data-tile-open="1" onClick={() => o.onOpenVoyage(key)} className={`${btn} bg-blue-900/60 border-line text-blue-200`}>항차 →</button>
          </div>
          <div className="shrink-0 flex flex-wrap gap-x-1 text-xs font-bold text-dim-300"><span>{vm.voyPair}</span>{vm.carrier && <span>· {vm.carrier}</span>}{vm.berth && <span>· {vm.berth}</span>}{vm.departed && <span>· ⚓ 출항</span>}</div>
          <div className="shrink-0 flex flex-col gap-0.5">
            <BigSides vm={vm} view={view} now={o.now} num={num} stack={stack} bar={type.bar} pace={paceOf(vm, () => true)} />
            {vm.shift && <ShiftLine vm={vm} className="text-xs font-bold text-sky-300" />}
          </div>
          <div className="shrink-0 flex flex-wrap gap-x-1 text-xs text-dim-400">
            {vm.crew.n > 0 && <span className="font-bold text-dim-300">검수원 {vm.crew.n}명</span>}
            {names.map((x) => <span key={x}>{x}</span>)}
          </div>
          <div className="flex-1 min-h-0 flex flex-col overflow-y-auto" data-tile-scroll="1"><LegendBlock voyage={voyage} boardContainers={ship.boardContainers} /></div>
          <div className="shrink-0 flex flex-wrap items-center gap-x-2 border-t border-line pt-0.5 text-xs text-dim-400">
            <TileFoot vm={vm}>{vm.foot.report && <span>{vm.foot.report}</span>}</TileFoot>
          </div>
        </div>
        <div ref={boundsRef} className="flex-1 min-w-0 min-h-0 flex flex-col gap-0.5">
          {(vm.stopped.length > 0 || vm.ramp.length > 0) && <div className="shrink-0 text-xs text-dim-400 px-1" data-tile-stopped="1">{[...vm.ramp, ...vm.stopped].join(' / ')}</div>}
          <div className="flex-1 min-h-0 [&>*]:!w-full [&>*]:!h-full">{cranePanel}</div>
        </div>
      </div>
    </div>
  );
}
