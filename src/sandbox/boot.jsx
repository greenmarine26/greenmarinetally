// 시험장 — 본 앱 진입(main.jsx)과 같은 순서로 화면을 띄운다. 수집기 입구(mergeApi·autoRegApi)·사용량 계측·새 판 안내는 싣지 않는다.
import React from 'react';
import ReactDOM from 'react-dom/client';
import '../dock.css';
import App from '../App.jsx';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import '../index.css';
import '../brightLight.css';
import '../skinText.css';
import '../work2/work2.css';
import { getBrightness, applyBrightness, getTextSize, applyTextSize } from '../utils.js';
import { getSkin, applySkin } from '../skin.js';
import { installToastAlert } from '../toast.js';
applyBrightness(getBrightness()); applyTextSize(getTextSize()); applySkin(getSkin()); installToastAlert();
ReactDOM.createRoot(document.getElementById('root')).render(<ErrorBoundary name="시험장" reloadButton><App /></ErrorBoundary>);
