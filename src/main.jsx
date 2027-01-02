// 앱 진입점 — 루트 ErrorBoundary로 전체 화면 사라짐(흰 화면) 방지
import React from 'react';
import ReactDOM from 'react-dom/client';
import './dock.css';   // 27.01.006 밤 부두 그림(이름 고르는 화면·로그아웃 마침). 부품에서 부르면 CSS 를 못 묶는 연막 번들이 깨진다 · index.css 앞에 둔다
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import './index.css';
import './brightLight.css';   // 2.40: «4 사무실»(흰 바탕)에서 Tailwind 기본 팔레트 스톱 뒤집기 — 기계 생성본
import './skinText.css';   // 5.00: 화면 고르기 세 안 글자색 대비 보정 — 기계 생성본(tools/gen_skin_text.cjs) · brightLight 뒤에 둔다
import './work2/work2.css';   // 5.73: 검수원 작업 새 화면(켠 기기에서만 그 자리가 생긴다)
import { getBrightness, applyBrightness, getTextSize, applyTextSize } from './utils.js';
import { getSkin, applySkin } from './skin.js';   // 5.00 화면 고르기
import { mountSkinIntro } from './components/SkinIntro.jsx';   // 5.00 새 판 첫 안내(하루 한 번)
import './mergeApi.js'; // V8.20: 수집기 연동 입구 — window.GMmerge(files) 전역 등록
import './autoRegApi.js'; // V8.32: 수집기 자동 항차 등록 입구 — window.GMautoPayload 전역 등록
import { installToastAlert, showToast } from './toast.js';
import { installUsageMeter } from './usageMeter.js';   // 5.08: 누가 얼마를 받았는지 센다(관찰만)
import { APP_VERSION } from './utils.js';
import { startTallyDbPass } from './dbPassSdk.js';   // 5.56 DB 출입증 — 익명 로그인 → 창구 /admit → REST 에 토큰

//  2.40: 화면을 그리기 **전에** 밝기를 건다. 나중에 걸면 어두운 화면이 한 번 번쩍인다.
installUsageMeter(APP_VERSION);   // 5.08: 화면·데이터 연결보다 먼저 건다 — 첫 연결부터 센다
startTallyDbPass(APP_VERSION);   // 5.56: 사용량 측정 다음, 화면보다 먼저(1단계 — 실패해도 앱은 그대로 · 실패는 접속 기록에)
applyBrightness(getBrightness());
//  4.23: 글자 두 모드(보통·크게)도 같은 자리에서 — 그린 뒤에 걸면 작은 글자가 한 번 보였다가 커진다.
applyTextSize(getTextSize());
//  5.00: 화면 고르기(1안·2안·3안) — 밝기·글자 뒤에 건다(2안은 흰 바탕, 3안은 큰 글자를 화면에만 덮는다). 그리기 전이라 번쩍임이 없다.
applySkin(getSkin());

// V9.14: alert() 254곳 → 논블로킹 토스트로 일괄 전환 (toast.js는 M-대 완성돼 있었으나 연결 0회였다).
//   confirm/prompt는 그대로 — 사용자의 결정이 필요한 창은 막지 않는다.
installToastAlert();

// V9.57(G10): 전역 unhandledrejection 핸들러 — await 누락·비동기 저장 실패 등 삼켜진 프라미스
//   거부가 화면에 아무 흔적 없이 사라지던 것을 콘솔 + 토스트로 드러낸다(3금지③ 조용한 실패 금지).
//   과다 노출 방지: 같은 메시지는 5초 내 1회만 토스트(콘솔에는 전부 기록).
const _rejSeen = new Map();   // message → 마지막 토스트 시각
window.addEventListener('unhandledrejection', (ev) => {
  const reason = ev && ev.reason;
  const msg = String((reason && (reason.message || reason)) || '알 수 없는 오류');
  console.error('[unhandledrejection]', reason);
  const now = Date.now();
  const last = _rejSeen.get(msg) || 0;
  if (now - last < 5000) return;
  _rejSeen.set(msg, now);
  showToast(`처리되지 않은 오류: ${msg}`, { error: true });
});

// V7.35: 루트 ErrorBoundary — 어디서든 런타임 에러 1건으로 React 트리 전체가
//   언마운트되어 흰 화면 + 카메라 멈춤이 되던 문제 방지. 인쇄 모달에만 있던
//   격리를 앱 전체로 확장. reloadButton으로 현장에서 즉시 복구 가능.
ReactDOM.createRoot(document.getElementById('root')).render(
  <ErrorBoundary name="앱 전체" reloadButton>
    <App />
  </ErrorBoundary>
);

//  5.00: 새 판 첫 안내 «화면 고르기» — 하루 한 번만, 앱이 먼저 그려진 뒤에 짧게 띄운다(고르면 다시 안 뜬다).
setTimeout(() => { try { mountSkinIntro(); } catch (e) { console.warn('[화면 고르기] 안내를 띄우지 못했습니다.', e); } }, 1500);
