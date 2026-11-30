// 로컬 시제품 전용 — 로그인 화면을 거치지 않고 항차 화면을 «클로드»로 바로 띄운다(제 쪽 시험 도구 · 배포하지 않는다)
import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import VoyagePage from '../../src/pages/VoyagePage.jsx';
import ErrorBoundary from '../../src/components/ErrorBoundary.jsx';
import { ref, onValue, getDatabase } from '../../src/sandbox/memfb.js';
import { installToastAlert } from '../../src/toast.js';
installToastAlert();
function Host() {
  const key = window.__sbxKey; const [v, setV] = useState(null);
  const mode = new URLSearchParams(location.search).get('m') || 'discharge';
  useEffect(() => onValue(ref(getDatabase(), `voyages/${key}`), (s) => setV(s.val())), [key]);
  if (!v) return <div style={{ color: '#fff', padding: 20 }}>읽는 중…</div>;
  return <VoyagePage voyageKey={key} voyage={{ key, ...v }} inspector="클로드" inspectors={[]} portMisData={{}} pilotForecast={{}} onGoHome={() => {}} onModeChange={() => {}} initModeOverride={mode} />;
}
ReactDOM.createRoot(document.getElementById('root')).render(<ErrorBoundary name="시험장" reloadButton><Host /></ErrorBoundary>);
