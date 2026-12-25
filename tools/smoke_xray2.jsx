// X-RAY 새 화면 연막검사 진입점 — 지금 XrayTab 과 바탕(adb002e0) XrayTab 을 같은 자료로 그린다. firebase 는 기록 스텁(esbuild 에서 갈아 끼움) · 실 Firebase 쓰기 없음.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import XrayTab from '../src/components/XrayTab.jsx';
import BaseXrayTab from 'base:XrayTab';
import DisplaySettingsModal from '../src/components/DisplaySettingsModal.jsx';
import { isNewXrayOn, setNewXrayOn } from '../src/xray2/xrayPick.js';
import { setExecView } from '../src/staffList.js';
import { resetXraySaves } from '../src/xray2/xraySaves.js';
import voys from './fixtures/xray2_voys.json';

const roots = {};
const mount = (id, el) => {
  if (!roots[id]) { const d = document.createElement('div'); d.id = id; document.body.appendChild(d); roots[id] = createRoot(d); }
  flushSync(() => roots[id].render(el));
};
const unmount = (id) => { if (!roots[id]) return; flushSync(() => roots[id].unmount()); delete roots[id]; const d = document.getElementById(id); if (d) d.remove(); };

window.__x2 = {
  voys, isNewXrayOn, setNewXrayOn,
  tab: (props, id = 'root') => mount(id, React.createElement(XrayTab, props)),
  base: (props, id = 'base') => mount(id, React.createElement(BaseXrayTab, props)),
  settings: (id = 'set') => mount(id, React.createElement(DisplaySettingsModal, { open: true, onClose: () => {} })),
  unmount, reset: resetXraySaves, setExecView,
};
