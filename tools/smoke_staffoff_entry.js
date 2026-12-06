// 3.76 연막검사 진입점 — 접근 온오프 판정(staffList)·저장 함수(firebase.js)·자물쇠 화면을 실소스 그대로 묶는다
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import AccessLockScreen from '../src/components/AccessLockScreen.jsx';
export { setStaffOff, isStaffOff, lockedNameOf, STAFF_LIST } from '../src/staffList.js';
export { USE_REQ_TEXT, useReqHead } from '../src/useReq.js';   // 5.42: 자물쇠 화면 글 한 벌
export { fbSetStaffOff } from '../src/firebase.js';
export const lockMarkup = (name) => renderToStaticMarkup(React.createElement(AccessLockScreen, { name }));   // 5.42: 막힌 이름을 넘긴다
