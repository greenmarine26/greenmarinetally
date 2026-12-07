// 5.44-02 연막 진입점 — 실자료 DJCF 0154N 으로 상황판 보드 카드·폰 카드·홈 줄·홈 상세를 그린다(firebase 는 스텁 · 쓰기 없음).
import React from 'react';
import { createRoot } from 'react-dom/client';
import { LiveShipCard, PhoneShipCard } from '../src/pages/ChiefDashboard.jsx';
import { ShipRow, ShipDetail } from '../src/pages/HomePage.jsx';
import { standbyNamesOf, chiefDeskNamesOf, chiefDeskOf } from '../src/equipHold.js';
import { setServerRoles } from '../src/staffList.js';

const FX = window.__FX, NOW = window.__NOW, KEY = FX.voyageKey;
setServerRoles(FX.staffList);
const vis = (n) => !['클로드', '클로드2'].includes(n);
//  상황판 activeByVoyage·홈 activeInspectors 와 같은 잣대(90초 · 로그아웃 제외 · 호기 없는 수석 제외)
const actOf = (ins) => Object.values(ins).filter((i) => i && i.name && i.lastVoyage === KEY && i.lastActive && NOW - i.lastActive <= 90000 && i.loggedIn !== false && vis(i.name) && !chiefDeskOf(i, i.lastVoyage))
  .map((i) => ({ name: i.name, mode: i.lastMode, equip: i.workEquip || null }));
const info = FX.info;
const v = { key: KEY, info, dis: { total: 271, done: 271 }, loa: { total: 321, done: 148 }, totalDone: 419, totalAll: 592 };
const voyage = { key: KEY, info, discharge: {}, loading: {} };
const mk = (ins) => { const act = actOf(ins); return { act, sb: standbyNamesOf(ins, KEY, act.map((a) => a.name), vis, NOW), ch: chiefDeskNamesOf(ins, KEY, vis, NOW) }; };
const A = mk(FX.inspectors);
const ins2 = { ...FX.inspectors, 이강익: { ...FX.inspectors['이강익'], lastVoyage: KEY, lastActive: NOW - 10000, lastMode: 'loading', workBay: '14' } };
const B = mk(ins2);
const put = (id, el) => { const d = document.createElement('div'); d.id = id; document.body.appendChild(d); createRoot(d).render(el); };
const noop = () => {};
put('board', <LiveShipCard v={v} voyage={voyage} workers={A.act} standby={A.sb} chiefs={A.ch} cranes={[]} rows={1} onOpen={noop} />);
put('phone', <PhoneShipCard v={v} voyage={voyage} workers={A.act} standby={A.sb} chiefs={A.ch} onOpen={noop} />);
put('row', <ShipRow voyage={voyage} activeInspectors={A.act} standbyNames={A.sb} chiefNames={A.ch} onSelect={noop} />);
put('detail', <ShipDetail voyage={voyage} activeInspectors={A.act} standbyNames={A.sb} chiefNames={A.ch} onOpen={noop} />);
put('board2', <LiveShipCard v={v} voyage={voyage} workers={B.act} standby={B.sb} chiefs={B.ch} cranes={[]} rows={1} onOpen={noop} />);
window.__done = true;
