// 로컬 시제품 전용 — 로그인 화면을 거치지 않고 항차 화면을 «클로드»로 바로 띄운다(제 쪽 시험 도구 · 배포하지 않는다)
import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import VoyagePage from '../../src/pages/VoyagePage.jsx';
import ErrorBoundary from '../../src/components/ErrorBoundary.jsx';
import { ref, onValue, getDatabase } from '../../src/sandbox/memfb.js';
import { installToastAlert } from '../../src/toast.js';
import { fbSubscribeShipBayDict } from '../../src/firebase.js';
installToastAlert();
//  ⚠ 본 앱(App.jsx)이 부팅 때 하는 준비를 여기서도 한다 — 베이사전(보관소 정본)을 받아 window.__fbShipBayDict 에 싣는다.
//    이것을 빼면 화면이 묶여 있는 옛 사전으로 그려 베이가 틀리고 «베이매트릭스에 없는 칸» 경고가 뜬다(2026-11-30 검수사가 화면에서 짚음).
let _dictReady = false; const _dictWait = [];
fbSubscribeShipBayDict((data) => { window.__fbShipBayDict = data || {}; try { window.dispatchEvent(new Event('gm-fbdict')); } catch (e) { console.warn('[시험장] 사전 갱신 알림 실패', e); } if (!_dictReady) { _dictReady = true; _dictWait.splice(0).forEach((f) => f()); } });
function Host() {
  const key = window.__sbxKey; const [v, setV] = useState(null);
  const [dict, setDict] = useState(_dictReady);
  useEffect(() => { if (!_dictReady) _dictWait.push(() => setDict(true)); }, []);
  const mode = new URLSearchParams(location.search).get('m') || 'discharge';
  useEffect(() => onValue(ref(getDatabase(), `voyages/${key}`), (s) => setV(s.val())), [key]);
  if (!v || !dict) return <div style={{ color: '#fff', padding: 20 }}>읽는 중…</div>;
  return <VoyagePage voyageKey={key} voyage={{ key, ...v }} inspector="클로드" inspectors={[]} portMisData={{}} pilotForecast={{}} onGoHome={() => {}} onModeChange={() => {}} initModeOverride={mode} />;
}
ReactDOM.createRoot(document.getElementById('root')).render(<ErrorBoundary name="시험장" reloadButton><Host /></ErrorBoundary>);
