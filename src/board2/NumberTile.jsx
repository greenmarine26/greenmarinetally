// 숫자판 — 배 한 칸(세 척부터). 남은 수를 가장 크게 적고 호기 칸·맨 밑 줄·[베이 그림]·[항차] 를 둔다. 칸을 눌러도 아무것도 안 바뀐다.
import React from 'react';
import WarnLine from './WarnLine.jsx';
import CraneChips from './CraneChips.jsx';
import { useTileVm, BigSides, TileFoot, bigSidesOf, numFit, paceOf, shiftTextOf, ShiftLine } from './tileParts.jsx';
import { fitOf, isShortFour } from './boardFit.js';
import { useFitText } from './fitText.js';

export default function NumberTile({ v, o, rowH, ships, large, skin, cols, order }) {
  const { key, vm, view, ship } = useTileVm(v, o, order);
  const side = useFitText();
  //  낮은 네 척 — 칸 높이는 바닥일 뿐이고 글이 더 필요하면 칸이 자란다(목록이 스크롤한다). 3안 글자는 항차 줄이 접히지 않게 왼쪽을 넓힌다.
  const short = isShortFour(rowH, ships);
  const wide = short && skin === '3' && cols.left >= 140;
  const leftW = cols.left + (wide ? 50 : 0), midW = cols.mid + (wide ? 50 : 0);
  const merged = short && vm.warns.length > 0;   // 낮은 네 척 — 경고를 맨 밑 줄에
  const fit = fitOf({ rowH, ships, sides: bigSidesOf(vm).length || 1, warn: !merged && vm.warns.length > 0, large });
  const has = (x) => !fit.drop.includes(x);
  const { num, stack } = numFit(vm, fit.num, midW, large, Math.floor((rowH - 90) / 2));   // 옆 칸을 열어 가운데가 좁으면 수가 옆 글을 덮지 않게
  const names = vm.crew.names.map((x) => `${x.name}${x.tag ? ` (${x.tag})` : ''}`);
  const showNames = names.slice(0, cols.left < 140 ? 0 : 2);   // 좁은 왼쪽 칸은 «N명»만
  const shift = has('extra') && rowH >= 200 ? shiftTextOf(vm) : '';
  //  세 척은 가운데 한 줄 — 시프팅이 있으면 시프팅이 먼저, 없으면 완료·남은 베이(지금 화면의 글 그대로).
  const bays = !shift && cols.mid >= 240 && ships === 3 && has('extra') && rowH >= 200 && !vm.warns.length ? ship.bayLines : [];

  return (
    <div data-tile={key} data-tile-kind="number" data-short={short ? rowH : undefined} className="shrink-0 overflow-hidden rounded-btn border border-line bg-ink-800/40 px-2 py-0.5 flex flex-col gap-0.5" style={short ? { minHeight: rowH } : { height: rowH }}>
      {!merged && <WarnLine warns={vm.warns} panel={o.renderWarn(key)} />}
      <div className="flex-1 min-h-0 flex gap-1.5">
        <div ref={side} data-fit="left" className="shrink-0 min-w-0 flex flex-col [justify-content:safe_center] leading-tight" style={{ width: leftW }}>
          <div className="font-black text-dim-100" style={{ fontSize: Math.min(fit.type.name, num - 4), lineHeight: 1.1 }} title={vm.carrier || undefined}>{vm.vsl}</div>
          <div className="flex flex-wrap gap-x-1 text-xs font-bold text-dim-300"><span>{vm.voyPair}</span>{vm.berth && <span>· {vm.berth}</span>}</div>
          {has('crew') && (
            <div className="flex flex-wrap gap-x-1 text-xs text-dim-400">
              {vm.crew.n > 0 && <span className="font-bold text-dim-300">검수원 {vm.crew.n}명</span>}
              {showNames.map((x) => <span key={x}>{x}</span>)}
              {showNames.length > 0 && names.length > 2 && <span>외 {names.length - 2}명</span>}
            </div>
          )}
        </div>
        <div className="shrink-0 min-w-0 flex flex-col [justify-content:safe_center] gap-0.5" style={{ width: midW }}>
          <BigSides vm={vm} view={view} now={o.now} num={num} stack={stack} flat={short && skin === '3'} bar={fit.type.bar} pace={paceOf(vm, midW >= 240 ? has : () => false)} />
          {shift && <ShiftLine vm={vm} className="text-xs font-bold text-sky-300 leading-tight" />}
          {bays.map((l) => <div key={l.m} className="text-xs font-bold text-dim-300 leading-tight break-keep" data-tile-baydone={l.m}>{l.m === 'loading' ? '선적' : '양하'} {l.txt}</div>)}
        </div>
        <CraneChips compact={rowH < 190} vm={vm} showAi={o.showAi} bayPx={Math.max(14, Math.min(cols.left < 140 ? 20 : 26, Math.round(num * 0.45)))} />
      </div>
      <div className={`shrink-0 flex items-center gap-x-3 border-t border-line pt-0.5 text-xs text-dim-400 ${merged ? 'flex-wrap justify-end' : 'whitespace-nowrap'}`} data-foot-warn={merged ? '1' : undefined}>
        {merged && <WarnLine warns={vm.warns} panel={o.renderWarn(key)} inline />}
        <TileFoot vm={vm}>{vm.ramp.map((r) => <span key={r}>{r}</span>)}</TileFoot>
        <span className={merged ? 'whitespace-nowrap' : 'flex-1 min-w-0 text-right overflow-hidden text-ellipsis'}>{vm.foot.report}</span>
        <button type="button" data-tile-bay="1" onClick={() => o.onBay(key)} className="shrink-0 px-2 rounded bg-ink-750 border border-line text-dim-100 font-black">베이 그림</button>
        <button type="button" data-tile-open="1" onClick={() => o.onOpenVoyage(key)} className="shrink-0 px-2 rounded bg-blue-900/60 text-blue-200 font-black">항차 →</button>
      </div>
    </div>
  );
}
