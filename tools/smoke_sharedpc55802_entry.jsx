// 5.58-02 공용 PC 연막 묶음 입구 — 실소스 앱(App·DbReqPanel·출입증·공용 PC 판정)을 크로뮴에 올린다. firebase 는 메모리 DB(시험장 memfb)로 갈아 끼우고, 창구·요청 칸 REST 는 연막이 가짜로 답한다(실 Firebase 에 닿지 않음).
import { sbx } from '@root/src/sandbox/memfb.js';
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from '@root/src/App.jsx';
import DbReqPanel from '@root/src/components/DbReqPanel.jsx';
import * as D from '@root/src/dbPass.js';
import * as A from '@root/src/adminGuard.js';
import * as S from '@root/src/sharedPc.js';        // 앞 판과 견줄 때는 빈 모듈
import * as L from '@root/src/sharedPcLearn.js';
import { accessDeviceId } from '@root/src/accessLog.js';
import { setGoogleIdSource } from '@root/src/guardApi.js';
import { stashForUpdate } from '@root/src/updateResume.js';
import { STAFF_LIST } from '@root/src/staffList.js';
import { SK, APP_VERSION, APP_NOTE } from '@root/src/utils.js';
import * as U from '@root/src/utils.js';   // 교대 뒤 같은 호기를 다시 고르는 손(실제 setEquipNumber)
import { WORK_CHOICE_KEY } from '@root/src/workChoice.js';

//  dbPassSdk 의 배선과 같은 차례(토큰 손만 가짜) — 실제 배선은 연막이 소스로 대조한다
const opts = () => ({ app: 'tally', dev: accessDeviceId(), v: APP_VERSION, getToken: async () => { const t = await window.__token(localStorage.getItem('__uid') || 'anon1'); D.setDbToken(t); return t; }, storage: localStorage });
D.installDbFetchAuth();
D.setDbReAdmit(() => D.startDbPass(opts(), true));
if (L.startSharedLearn) L.startSharedLearn();
window.T = { U, D, A, S, SK, STAFF_LIST, APP_VERSION, APP_NOTE, WORK_CHOICE_KEY, sbx, stashForUpdate, dev: accessDeviceId };
if (location.search === '?panel') { setGoogleIdSource(() => window.__token('OWNERPHONE', true)); createRoot(document.getElementById('root')).render(<div style={{ maxWidth: 420, margin: '0 auto' }}><DbReqPanel /></div>); }
else { window.T.boot = D.startDbPass(opts(), S.isSharedPc ? S.isSharedPc() : false); createRoot(document.getElementById('root')).render(<App />); }
