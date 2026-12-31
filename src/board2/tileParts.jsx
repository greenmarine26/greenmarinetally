// 수석 상황판 배 칸(숫자판·그림판)이 같이 쓰는 것 — 배 한 척의 글 재료(useTileVm)와 큰 남은 수·막대·그 밑 글(BigSides). 세는 일은 있는 함수가 한다.
import React, { useEffect, useMemo, useState } from 'react';
import { shipVmOf, endTextOf, endWordOf, shiftTextOf, dayOf } from './boardVm.js';
import { voyageHealth } from '../health.js';
import { craneViewOf } from '../boardCore.js';
import { useBoardShip } from '../components/BoardParts.jsx';
import { voyageEtaOf } from '../mir.js';
import { mfnSwapSuspectsOf, craneBoardOf, craneBoardSplit, termFinishedCranesOf, craneMoveStateOf, crewHeadOf, aiCrewOf } from '../utils.js';
import { keySuspectsOf } from '../keySlots.js';

const KO = { discharge: '양하', loading: '선적' };
const safe = (what, fn, dflt) => { try { return fn(); } catch (e) { console.warn(`[상황판 배 칸] ${what} 실패`, e); return dflt; } };

//  o 는 ChiefDashboard 가 넘기는 값 — 올리는 배·이름·보고는 지금 화면이 정한 것 그대로.
export function useTileVm(v, o, order) {
  const key = v.key, voyage = o.voyages[key], now = o.now;
  const nowMin = Math.floor(now / 60000);
  //  끝나는 시각은 1분에 한 번, 배마다 차례로 센다(한 척에 0.1초 안팎).
  const [eta, setEta] = useState(null);
  useEffect(() => {
    const t = setTimeout(() => setEta(safe('끝나는 시각', () => voyageEtaOf(voyage, key, { now: Date.now() }), null)), 30 + order * 120);
    return () => clearTimeout(t);
  }, [key, nowMin, v.totalDone]);
  const swap = useMemo(() => safe('맞바꿈', () => mfnSwapSuspectsOf(voyage, null, nowMin * 60000 + 59999), null), [voyage, nowMin]);
  const keys = useMemo(() => safe('키자리', () => [...keySuspectsOf(voyage).suspects.values()], []), [voyage]);
  const health = useMemo(() => safe('검증', () => voyageHealth(key, voyage).flags, []), [key, voyage]);
  const ship = useBoardShip({ voyage, v, nowMin });   // 그림 재료 한 벌 — 장 목록 · 완료·남은 베이 줄
  const pages = ship.boardPages;
  const workers = o.workersOf(key), standby = o.standbyOf(key), chiefs = o.chiefsOf(key);
  const cs = safe('호기 줄', () => craneBoardSplit(craneBoardOf(voyage, o.crewOf(key), null, now, { roster: o.rosterOf(key) }), undefined, undefined, termFinishedCranesOf(voyage?.info), craneMoveStateOf(voyage)), { active: [], stopped: [], ramp: [] });
  const view = craneViewOf({ voyage, cranes: cs.active, workers, pages, craneOpen: true });
  const app = workers.length + standby.length + chiefs.length;
  const vm = shipVmOf({ key, voyage, row: v, view, stopped: cs.stopped, ramp: cs.ramp, portMisData: o.portMisData, workers, standby, chiefs,
    aiCrew: aiCrewOf(voyage?.info, now).filter((n) => !cs.active.some((c) => c.name === n)), showAi: o.showAi,
    crewHead: safe('검수원 수', () => crewHeadOf({ key, ...(voyage || {}) }, now, app), { n: Math.max(1, app) }),
    lastReport: o.lastReport[key], alerts: o.alerts[key], swap, health, keyCount: keys.length, keyCns: keys.map((x) => x.cn), eta, now, collectorDown: o.collectorDown });

  return { key, voyage, nowMin, vm, view, cs, workers, ship };
}

export function BigSides({ vm, view, now, num, bar, pace, stack = false, showWait = true, flat = false }) {   // flat = 남은 수 옆 설명을 이어 쓴다(낮은 칸의 3안 글자)
  const running = vm.sides.filter((s) => s.state === 'run');
  const allEnd = vm.sides.length > 0 && vm.sides.every((s) => s.state === 'end');
  const allWait = vm.sides.every((s) => s.state === 'wait');
  //  큰 자리 — 하는 중인 방향. 하나는 끝나고 하나는 시작 전이면 남은 방향을 같은 크기로 흐리게.
  const between = !running.length && !allEnd && !allWait;
  const big = bigSidesOf(vm);
  const small = vm.sides.filter((s) => !big.includes(s));
  const stale = view.kind === 'term' && view.appStale;
  const endAt = Math.max(0, ...vm.sides.map((s) => s.endAt));
  const hm = (t) => { const d = new Date(t); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  return (
    <>
      {allEnd && <div className="font-black text-emerald-300 leading-none" style={{ fontSize: num }} data-tile-num="end">{endWordOf(vm) !== '끝' && <span className="text-base">평택분 </span>}끝 {dayOf(endAt, now) && <span className="text-base">{dayOf(endAt, now)} </span>}{endAt ? hm(endAt) : ''}</div>}
      {allWait && showWait && <div className="font-black text-dim-200 leading-none" style={{ fontSize: num }} data-tile-num="wait">시작 전</div>}
      {big.length > 0 && (
        <div className={stack ? 'flex flex-col gap-0.5' : 'flex gap-3'} data-tile-stack={stack ? '1' : undefined}>
          {big.map((s) => {
            const dim = between || stale;
            return (
              <div key={s.mode} className="flex-1 min-w-0">
                <div className="flex items-end gap-1.5">
                  <span className={`mono font-black leading-none ${dim ? 'text-dim-400' : s.mode === 'loading' ? 'text-amber-300' : 'text-blue-300'}`} style={{ fontSize: num }} data-tile-num={s.mode} data-dim={dim ? '1' : undefined}>{s.left}</span>
                  <span className={`${stack || flat ? 'min-w-0 flex flex-wrap gap-x-1' : 'flex flex-col whitespace-nowrap'} text-xs font-bold text-dim-300 leading-tight`}>
                    <span data-tile-left={s.mode}>{KO[s.mode]} 남음</span>
                    <span className="mono">{s.done}/{s.total}{s.extra > 0 ? ` +${s.extra}` : ''}</span>
                    {(between || stale) && <span>{between ? '아직' : '앱 숫자'}</span>}
                  </span>
                </div>
                <div className="mt-0.5 rounded-full bg-ink-750 overflow-hidden" style={{ height: stack ? Math.min(bar, 6) : bar }}><div className={s.mode === 'loading' ? 'h-full bg-amber-500' : 'h-full bg-blue-500'} style={{ width: `${s.total ? Math.min(100, (s.done / s.total) * 100) : 0}%` }} /></div>
              </div>
            );
          })}
        </div>
      )}
      {allEnd && vm.sides.map((s) => <div key={s.mode} className="rounded-full bg-emerald-500" style={{ height: bar }} />)}
      <div className="flex flex-wrap gap-x-2 text-xs font-bold text-dim-300 leading-tight">
        {small.map((s) => <span key={s.mode}>{s.state === 'end' ? endTextOf(s, now, s.mode === 'loading' ? endWordOf(vm) : '끝') : `${KO[s.mode]} ${s.total}${allWait ? '' : ' 아직'}`}</span>)}
        {pace.map((p) => <span key={p}>{p}</span>)}
      </div>
    </>
  );
}
export function bigSidesOf(vm) {
  const running = vm.sides.filter((s) => s.state === 'run');
  if (running.length) return running;
  const allEnd = vm.sides.length > 0 && vm.sides.every((s) => s.state === 'end');
  return allEnd || vm.sides.every((s) => s.state === 'wait') ? [] : vm.sides.filter((s) => s.state === 'wait');
}
//  남은 수 글자 — 칸 폭(mid)에 맞춰 줄인다. 숫자 한 글자는 글자 크기의 0.62, 옆 설명 칸은 62(크게 76).
//  바닥은 28 — 두 방향을 나란히 놓아 28 이 안 나오면 위아래로 놓는다(stack). room = 위아래로 놓을 때 높이가 허락하는 글자 크기.
export const NUM_FLOOR = 28;
const ONE_ROW = 31;   // 나란히 놓을 때는 별첨 «남은 N대»(30px)보다 커야 한다
export function numFit(vm, num, mid, large, room = num) {
  const big = bigSidesOf(vm), k = Math.max(1, big.length);
  const digits = Math.max(1, ...big.map((s) => String(s.left).length));
  const one = (w) => Math.floor((w - (large ? 76 : 62)) / (0.62 * digits));
  const row = Math.min(num, one((mid - 12 * (k - 1)) / k));
  if (row >= ONE_ROW || k === 1) return { num: Math.max(NUM_FLOOR, row), stack: false };
  return { num: Math.max(NUM_FLOOR, Math.min(num, one(mid), room)), stack: true };
}
export const paceOf = (vm, has) => [has('last60') && vm.pace.last60 > 0 ? `지난 1시간 ${vm.pace.last60}대` : '', has('eta') ? vm.pace.eta : ''].filter(Boolean);
//  시프팅 줄 — 지금 화면처럼 예보가 있으면 뒤에 «◆ 예보 N».
export const ShiftLine = ({ vm, className }) => (
  <div className={className} data-tile-shift="1">{shiftTextOf(vm)}{vm.shift.fc > 0 && <span className="text-yellow-300"> · ◆ 예보 {vm.shift.fc}</span>}</div>
);
export { shiftTextOf };

export function TileFoot({ vm, children }) {
  return (
    <>
      <span><b className="mono text-emerald-300">{vm.foot.done}</b>/{vm.foot.all} ({vm.foot.pct}%)</span>
      {vm.foot.damage > 0 && <span className="text-red-300 font-bold">데미지 {vm.foot.damage}</span>}
      {vm.foot.sealError > 0 && <span className="text-red-300 font-bold">실오류 {vm.foot.sealError}</span>}
      {children}
    </>
  );
}
