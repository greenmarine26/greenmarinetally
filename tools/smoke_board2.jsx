// 수석 상황판 새 화면(5.76) 연막검사 진입점 — smoke_board2.cjs 가 지금 소스와 앞 판(git) CD 를 각각 묶어 같은 값으로 그린다.
import React, { Profiler } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import ChiefDashboard, * as CD from '../src/pages/ChiefDashboard.jsx';
import * as U from '../src/utils.js';

let root = null;
let commits = 0;
const host = () => document.getElementById('root');
const noop = () => {};
function draw(el) {
  if (!root) root = createRoot(host());
  flushSync(() => root.render(<Profiler id="p" onRender={() => { commits++; }}>{el}</Profiler>));
}
function cranesOf(voyage) {
  const sp = U.craneBoardSplit(U.craneBoardOf(voyage, [], null, Date.now(), { roster: {} }), undefined, undefined, U.termFinishedCranesOf(voyage?.info), U.craneMoveStateOf(voyage));
  return { cranes: sp.active, stoppedCranes: sp.stopped, rampCranes: sp.ramp };
}
window.__b2 = {
  commits: () => commits,
  reset() { if (root) { flushSync(() => root.unmount()); root = null; } commits = 0; },
  card(key, voyage, o = {}) {
    const st = (m) => CD.computeStats(voyage[m], m, new Set(), undefined);
    const dis = st('discharge'), loa = st('loading');
    const v = { key, info: voyage.info || {}, dis, loa, totalDone: dis.workDone + loa.workDone, totalAll: dis.workTotal + loa.workTotal };
    const p = { v, voyage, ...cranesOf(voyage), workers: o.workers || [], rows: o.rows || 1, focused: !!o.focused, canFocus: true, departed: !!o.departed, nowMin: Math.floor(Date.now() / 60000), zoom: 1, onOpen: noop, onFocus: noop, onOpenContainer: noop };
    draw(<CD.LiveShipCard {...p} />);
  },
  phone(key, voyage) {
    const v = { key, info: voyage.info || {}, dis: CD.computeStats(voyage.discharge, 'discharge', new Set()), loa: CD.computeStats(voyage.loading, 'loading', new Set()), totalDone: 0, totalAll: 0 };
    draw(<CD.PhoneShipCard v={v} voyage={voyage} nowMin={Math.floor(Date.now() / 60000)} workers={[]} lastAt={CD.lastCompletedAt(voyage)} onOpen={noop} />);
  },
  board(voyages, inspectors, inspector) {
    draw(<ChiefDashboard voyages={voyages} inspectors={inspectors} inspector={inspector} collectorHb={null} pilotForecast={{}} portMisData={{}} onRefreshData={noop} refreshedAt={0} onOpenVoyage={noop} onGoHome={noop} onMirPlan={noop} onOpenGlobalSearch={noop} />);
  },
};
