// 5.40 맛집 수첩 «한눈에 보기» 렌더 연막검사 진입점 — 고정본을 넣어 FoodPage 를 실제로 그린다. firebase 는 smoke_food539_fbstub.js 로 갈아 끼운다.
import React from 'react';
import { createRoot } from 'react-dom/client';
import FoodPage from '../src/pages/FoodPage.jsx';
const root = createRoot(document.getElementById('root'));
// remount 가 참이면 화면을 새로 띄운다(자료 구독부터 다시 — window.__FOOD 를 바꿔 끼운 뒤에 쓴다). 5.41: 빈 이름('')은 로그인 없음으로 그대로 넘긴다.
let mountKey = 0;
window.__renderFood = (inspector, remount) => root.render(React.createElement(FoodPage, { key: remount ? ++mountKey : mountKey, inspector: inspector == null ? '클로드' : inspector, onGoHome: () => { window.__home = (window.__home || 0) + 1; } }));
