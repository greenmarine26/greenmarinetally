// «끝난 배» 연막검사 화면 진입점 — 지금 소스와 앞 판 CD 를 각각 묶어 같은 메모리 DB(memfb)로 그린다. 실 DB 통로가 없다.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import ChiefDashboard from '../src/pages/ChiefDashboard.jsx';
import { sbx } from '../src/sandbox/memfb.js';
import { setExecView, setDevAccess, setServerRoles } from '../src/staffList.js';

let root = null;
const noop = () => {};
window.__d = {
  sbx,
  exec: setExecView,
  dev: setDevAccess,
  roles: setServerRoles,
  draw(voyages, inspector) {
    if (!root) root = createRoot(document.getElementById('root'));
    flushSync(() => root.render(<ChiefDashboard voyages={voyages} inspectors={{}} inspector={inspector} collectorHb={null} pilotForecast={{}} portMisData={{}} onRefreshData={noop} refreshedAt={0} onOpenVoyage={noop} onGoHome={noop} onMirPlan={noop} onOpenGlobalSearch={noop} />));
  },
};
