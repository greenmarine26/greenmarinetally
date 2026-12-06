// 5.43 관리앱 2차 연막검사 진입점 — 실소스(관리앱 OwnerPage·헤더·firebase.js 저장 통로·useReq.js 판정·ownerBoard.js 집계)를 메모리 DB(5.42 연막과 같은 memfb 덮개)에 붙여 jsdom·크로뮴에서 돌린다. 실 Firebase 로 나가는 통로는 없다
import React from 'react';
import { createRoot } from 'react-dom/client';
import OwnerPage from '../src/pages/OwnerPage.jsx';
import Header from '../src/components/Header.jsx';
import { fbApproveUseReq, fbRejectUseReq, fbSetStaffOff, fbSetConeAllow, fbGetConeAllow, fbSendUseReq } from '../src/firebase.js';
import * as UR from '../src/useReq.js';
import * as OB from '../src/ownerBoard.js';
import { setServerRoles, setStaffOff, allStaffNames, HIDDEN_STAFF, compareStaff } from '../src/staffList.js';
import { getAdminDeviceId } from '../src/adminGuard.js';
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

window.__O543 = {
  sbx, UR, OB, APP_VERSION, APP_NOTE, getAdminDeviceId,
  fb: { fbApproveUseReq, fbRejectUseReq, fbSetStaffOff, fbSetConeAllow, fbGetConeAllow, fbSendUseReq },
  staff: { setServerRoles, setStaffOff, allStaffNames, HIDDEN_STAFF, compareStaff },
  mountOwner(p) { mount('ownerRoot', React.createElement(OwnerPage, { voyages: {}, onGoHome: noop, onGoChief: noop, ...p })); },
  unmountOwner() { unmount('ownerRoot'); },
  mountHeader(p) { mount('hdrRoot', React.createElement(Header, { version: APP_VERSION, online: true, route: { name: 'owner' }, voyages: {}, workChoice: { mode: 'view', voyageKey: '' }, onChangeWork: noop, onChangeInspector: noop, onOpenStaffManager: null, onGoHome: noop, onOpenAux: noop, onLogout: noop, ...p })); },
  unmountHeader() { unmount('hdrRoot'); },
};
