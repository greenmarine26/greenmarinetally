// 근무자 이름 연막(smoke_shiftname27003.cjs)의 화면 입구 — 상황판·홈·로그인 화면·사진 창·BB/FR 상자를 실소스로 그린다(firebase 는 메모리 스텁)
import React from 'react';
import { createRoot } from 'react-dom/client';
import ChiefDashboard from '../src/pages/ChiefDashboard.jsx';
import HomePage from '../src/pages/HomePage.jsx';
import LoginPage from '../src/pages/LoginPage.jsx';
import PhotoReportModal from '../src/components/PhotoReportModal.jsx';
import BbFrBox from '../src/components/BbFrBox.jsx';
import WorkClosingChecklist from '../src/components/WorkClosingChecklist.jsx';
import { setViewCrane, clearViewCrane } from '../src/viewCrane.js';
import { setActiveWorkChoice } from '../src/workChoice.js';

const EL = { chief: ChiefDashboard, home: HomePage, login: LoginPage, photo: PhotoReportModal, bbfr: BbFrBox, closing: WorkClosingChecklist };
let root = null, seq = 0;
window.__choice = (c) => setActiveWorkChoice(c);
window.__view = (key, equip) => (key ? setViewCrane(key, equip) : clearViewCrane());
window.__show = (kind, props) => {
  if (root) root.unmount();
  document.body.innerHTML = `<div id="root${++seq}"></div>`;
  root = createRoot(document.body.firstChild);
  const noop = () => {};
  root.render(React.createElement(EL[kind], { onGoHome: noop, onOpenVoyage: noop, onOpenGlobalSearch: noop, onOpenChiefDashboard: noop, onSelect: noop, onClose: noop, onOpenAux: noop, onRefreshData: noop, askConfirm: noop, ...props }));
};
