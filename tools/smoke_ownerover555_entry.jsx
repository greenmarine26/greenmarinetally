// 5.55 관리앱 덮어 띄우기 연막검사 진입점 — 실소스(WorkFrame·OwnerOver·OwnerPage·Header·backHandler)를 메모리 DB 에 붙인다. 작업 화면 역은 WorkFrame 하나 · App 의 문(OwnerDoorCtx)·덮개 배선을 같은 꼴로 세운다. 실 Firebase 로 나가는 통로는 없다
import React from 'react';
import { createRoot } from 'react-dom/client';
import * as BH from '../src/backHandler.js';
const { useBackHandler, useBackLayer, parseHash } = BH;
import WorkFrame from '../src/components/WorkFrame.jsx';
import OwnerOver, { OwnerDoorCtx, useOwnerOver } from '../src/components/OwnerOver.jsx';
import OwnerPage from '../src/pages/OwnerPage.jsx';
import Header from '../src/components/Header.jsx';
import { setServerRoles, setStaffOff } from '../src/staffList.js';
import { isOwnerName, isAdminName } from '../src/adminGuard.js';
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
const VOY = { name: 'voyage', voyageKey: 'SWBT_2619N' };
const cnt = (window.__cnt = { wfBack: 0, under: 0, pop: 0 });

//  작업 화면 + 덮개 — 문·덮개 판정은 App 이 쓰는 useOwnerOver 그대로다(여기서 소유자를 따로 가리지 않는다 — 판정이 빠지면 눌러 보는 시험이 실패한다)
function Stage({ who = '김성일', n = 0, err = '', noDoor = false, people = {} }) {
  const { ownerDoor, openOwner, closeOwner, ownerOver } = useOwnerOver({ inspector: who, route: VOY, navigate: noop, n, err });
  window.__setOver = (v) => (v ? openOwner() : closeOwner()); window.__headerOpen = openOwner;
  const work = <WorkFrame bar={<span data-t-bar="1">남은 12대</span>} onBack={() => { cnt.wfBack += 1; }} top={<input data-t-in="1" />} />;
  return (<>
    {noDoor ? work : <OwnerDoorCtx.Provider value={ownerDoor}>{work}</OwnerDoorCtx.Provider>}
    {ownerOver && <OwnerOver onClose={closeOwner}><OwnerPage over inspector={who} voyages={{}} onGoHome={closeOwner} {...people} /></OwnerOver>}
  </>);
}
function Layer({ k, refuse }) { useBackLayer(() => { window.__closed = (window.__closed || []).concat(k); if (!refuse) window.__setL((x) => x.filter((y) => y !== k)); }); return <i data-t-layer={k} />; }
//  02d: 주소를 따라 화면이 바뀌는 무대 — App 의 해시 → 라우트(parseHash · hashchange)와 같은 꼴. 작업 틀은 뒤로가기로 닫히고, 항차 화면을 떠나면 내려간다
function Pane({ k }) { const [on, setOn] = React.useState(true); return on ? <PaneIn k={k} close={() => setOn(false)} /> : null; }
function PaneIn({ k, close }) { useBackLayer(close); return <i data-t-pane={k} />; }
function WorkSpot() { const [on, setOn] = React.useState(false); window.__work = setOn; return on ? <WorkFrame bar={<span>줄</span>} onBack={() => setOn(false)} top={<input data-t-rin="1" />} /> : null; }
function Routed({ who }) {
  const [route, setRoute] = React.useState(() => parseHash(window.location.hash)); const [panes, setPanes] = React.useState(0);
  React.useEffect(() => { const sync = () => setRoute(parseHash(window.location.hash)); window.addEventListener('hashchange', sync); return () => window.removeEventListener('hashchange', sync); }, []);
  const { openOwner, closeOwner, ownerOver } = useOwnerOver({ inspector: who, route, navigate: noop });
  window.__open = (n) => { setPanes(n); openOwner(); }; window.__close = closeOwner;
  return (<><u data-t-screen={[route.name, route.voyageKey || '', route.mode || ''].join('|')} />{route.name === 'voyage' && <WorkSpot key={route.voyageKey} />}
    {ownerOver && <OwnerOver onClose={closeOwner}>{Array.from({ length: panes }, (_, i) => <Pane key={i} k={i} />)}</OwnerOver>}</>);
}
const underBack = () => { cnt.under += 1; };   // 고정 함수 — useBackHandler 는 함수가 바뀔 때마다 칸을 또 쌓는다(BayViewWork 와 같은 쓰임)
function Layers({ init = [], refuse }) { const [l, setL] = React.useState(init); window.__setL = setL; useBackHandler(underBack, true); return <>{l.map((k) => <Layer key={k} k={k} refuse={refuse} />)}</>; }

window.__O555 = {
  sbx, isOwnerName, isAdminName, APP_VERSION, APP_NOTE, staff: { setServerRoles, setStaffOff },
  mountStage: (p) => mount('stage', <Stage {...p} />), unmountStage: () => unmount('stage'),
  parseHash, peek: () => (BH.peekLayers ? BH.peekLayers() : null), mountRouted: (p) => mount('routed', <Routed {...p} />), unmountRouted: () => unmount('routed'),
  mountLayers: (p) => mount('layers', <Layers {...p} />), unmountLayers: () => unmount('layers'),
  mountOwner: (p) => mount('own', <OwnerPage voyages={{}} onGoHome={noop} {...p} />), unmountOwner: () => unmount('own'),
  mountHeader: (p) => mount('hdr', <Header version={APP_VERSION} online route={{ name: 'home' }} voyages={{}} workChoice={{ mode: 'view', voyageKey: '' }} onChangeWork={noop} onChangeInspector={noop} onGoHome={noop} onOpenAux={noop} onLogout={noop} {...p} />), unmountHeader: () => unmount('hdr'),
};
