// 5.42 사용 요청 연막검사 진입점 — 실소스(관리앱 «출입»·검수앱 막힌 화면·헤더·firebase.js 저장 통로·useReq.js 판정)를 메모리 DB 에 붙여 jsdom 에서 돌린다. 실 Firebase 로 나가는 통로는 없다
import React from 'react';
import { createRoot } from 'react-dom/client';
import OwnerPage from '../src/pages/OwnerPage.jsx';
import AccessLockScreen from '../src/components/AccessLockScreen.jsx';
import Header from '../src/components/Header.jsx';
import { fbSendUseReq, fbApproveUseReq, fbRejectUseReq, fbSubscribeUseReqs, fbSubscribeMyUseReq, fbSetStaffOff, fbSetConeAllow, fbGetConeAllow } from '../src/firebase.js';
import * as UR from '../src/useReq.js';
import { setServerRoles, setStaffOff, isStaffOff, lockedNameOf, allStaffNames, HIDDEN_STAFF, displayRole, isTester } from '../src/staffList.js';
import { summarizeAccess, summarizeUsage } from '../src/accessLog.js';
import { APP_VERSION, APP_NOTE } from '../src/utils.js';
import { sbx } from '../src/sandbox/memfb.js';

const roots = {};
function mount(id, el) {
  let host = document.getElementById(id);
  if (!host) { host = document.createElement('div'); host.id = id; document.body.appendChild(host); }
  if (!roots[id]) roots[id] = createRoot(host);
  roots[id].render(el);
}
function unmount(id) { if (roots[id]) { roots[id].unmount(); delete roots[id]; const h = document.getElementById(id); if (h) h.remove(); } }
const noop = () => {};

window.__U542 = {
  sbx, UR, APP_VERSION, APP_NOTE,
  fb: { fbSendUseReq, fbApproveUseReq, fbRejectUseReq, fbSubscribeUseReqs, fbSubscribeMyUseReq, fbSetStaffOff, fbSetConeAllow, fbGetConeAllow },
  staff: { setServerRoles, setStaffOff, isStaffOff, lockedNameOf, allStaffNames, HIDDEN_STAFF, displayRole, isTester },
  log: { summarizeAccess, summarizeUsage },
  mountOwner(p) { mount('ownerRoot', React.createElement(OwnerPage, { voyages: {}, onGoHome: noop, onGoChief: noop, onOpenStaffManager: () => { window.__staffOpen = (window.__staffOpen || 0) + 1; }, ...p })); },
  unmountOwner() { unmount('ownerRoot'); },
  mountLock(name) { mount('lockRoot', React.createElement(AccessLockScreen, { name })); },
  unmountLock() { unmount('lockRoot'); },
  mountHeader(p) { mount('hdrRoot', React.createElement(Header, { version: APP_VERSION, online: true, route: { name: 'home' }, voyages: {}, workChoice: { mode: 'view', voyageKey: '' }, onChangeWork: noop, onChangeInspector: noop, onOpenStaffManager: null, onGoHome: noop, onOpenAux: noop, onLogout: noop, ...p })); },
  unmountHeader() { unmount('hdrRoot'); },
};
