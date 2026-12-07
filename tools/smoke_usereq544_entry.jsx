// 5.44 사용 요청 결과 알림·요청 기록·약속 위반으로 다시 막기 연막검사 진입점 — 실소스(검수앱 막힌 화면·관리앱 «출입»·헤더·firebase.js 저장 통로·useReq.js 판정·push.js)를 메모리 DB·가짜 FCM 에 붙여 jsdom·크로뮴에서 돌린다
import React from 'react';
import { createRoot } from 'react-dom/client';
import OwnerPage from '../src/pages/OwnerPage.jsx';
import AccessLockScreen from '../src/components/AccessLockScreen.jsx';
import Header from '../src/components/Header.jsx';
import UpdatePrompt from '../src/components/UpdatePrompt.jsx';   // 02c-2: 업데이트 배너 대상
import * as UA from '../src/updateAudience.js';
import UpdatePrompt543 from 'u544-543:UpdatePrompt';   // 02d: 5.43 폰에서 실제로 판정하는 배너 — UpdatePrompt.jsx 에 5.43 판 updateAudience(tools/fixtures/updateAudience_543.js)를 물린 것(연막 build 의 플러그인이 만든다)
import * as UA543 from 'u544-543:updateAudience';
import { fbSendUseReq, fbApproveUseReq, fbRejectUseReq, fbSubscribeUseReqs, fbSubscribeMyUseReq, fbSetStaffOff, fbSetConeAllow, fbGetConeAllow, fbGetUseReqLog, fbCutUseReq, fbRetryUseReqLogFix } from '../src/firebase.js';
import * as UR from '../src/useReq.js';
import { setServerRoles, setStaffOff, allStaffNames, HIDDEN_STAFF } from '../src/staffList.js';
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

window.__U544 = {
  sbx, UR, UA, UA543, APP_VERSION, APP_NOTE, getAdminDeviceId,
  fb: { fbSendUseReq, fbApproveUseReq, fbRejectUseReq, fbSubscribeUseReqs, fbSubscribeMyUseReq, fbSetStaffOff, fbSetConeAllow, fbGetConeAllow, fbGetUseReqLog, fbCutUseReq, fbRetryUseReqLogFix },
  staff: { setServerRoles, setStaffOff, allStaffNames, HIDDEN_STAFF },
  mountOwner(p) { mount('ownerRoot', React.createElement(OwnerPage, { voyages: {}, onGoHome: noop, onGoChief: noop, ...p })); },
  unmountOwner() { unmount('ownerRoot'); },
  mountLock(name) { mount('lockRoot', React.createElement(AccessLockScreen, { name })); },
  unmountLock() { unmount('lockRoot'); },
  mountHeader(p) { mount('hdrRoot', React.createElement(Header, { version: APP_VERSION, online: true, route: { name: 'owner' }, voyages: {}, workChoice: { mode: 'view', voyageKey: '' }, onChangeWork: noop, onChangeInspector: noop, onOpenStaffManager: null, onGoHome: noop, onOpenAux: noop, onLogout: noop, ...p })); },
  unmountHeader() { unmount('hdrRoot'); },
  mountUpdate(inspector) { mount('updRoot', React.createElement(UpdatePrompt, { inspector })); },
  unmountUpdate() { unmount('updRoot'); },
  mountUpdate543(inspector) { mount('upd543Root', React.createElement(UpdatePrompt543, { inspector })); },
  unmountUpdate543() { unmount('upd543Root'); },
};
