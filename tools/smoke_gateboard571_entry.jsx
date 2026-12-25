// 5.71 관리앱 «출입» 새 장 연막검사 진입점 — 실소스(OwnerPage·GateBoard·👑 훅)를 메모리 DB 에 붙인다. 실 Firebase·라이브 창구로 나가는 통로는 없다
import React from 'react';
import { createRoot } from 'react-dom/client';
import OwnerPage from '../src/pages/OwnerPage.jsx';
import useGateCrown from '../src/useGateCrown.js';
import { setGateNewOn, isGateNewOn, GATE_NEW_KEY } from '../src/gateSwitch.js';
import { setServerRoles, setStaffOff } from '../src/staffList.js';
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
function Crown(p) { const c = useGateCrown(p); return <div id="crown">{JSON.stringify(c)}</div>; }

window.__G571 = {
  sbx, setGateNewOn, isGateNewOn, GATE_NEW_KEY, staff: { setServerRoles, setStaffOff },
  mount(p) { mount('ownerRoot', <OwnerPage voyages={{}} onGoHome={noop} onGoChief={noop} {...p} />); },
  unmount() { unmount('ownerRoot'); },
  mountCrown(p) { mount('crownRoot', <Crown {...p} />); },
  unmountCrown() { unmount('crownRoot'); },
};
