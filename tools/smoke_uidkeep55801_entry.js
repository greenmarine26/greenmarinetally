// 5.58-01 연막 묶음 입구 — 실소스 출입증 손(dbPassSdk·googleOwner)을 실제 firebase/auth 와 함께 크로뮴에 올린다. firebase.js 만 연막이 앱 하나짜리 가짜로 갈아 끼운다(실 Firebase 에 닿지 않음 · 네트워크는 연막이 가짜로 답한다).
import { signInWithCredential, GoogleAuthProvider } from 'firebase/auth';
import { startTallyDbPass, sdkIdToken } from '@root/src/dbPassSdk.js';
import { tallyAuth } from '@root/src/tallyAuth.js';
import * as G from '@root/src/googleOwner.js';   // 앞 판에는 came 이 없어 이름으로 집지 않는다(재연용)
import { dbPassState, dbPassReAdmitNow, dbPassUid, installDbFetchAuth } from '@root/src/dbPass.js';

window.T = {
  boot: startTallyDbPass('TallyOne 시험'),
  auth: tallyAuth, tok: sdkIdToken, st: dbPassState, re: dbPassReAdmitNow, google: G.googleOwner, tokUid: dbPassUid, wrapAgain: () => installDbFetchAuth(),
  uid: () => (tallyAuth().currentUser || {}).uid || '',
  //  공용 PC 흉내 — 구글 창 대신 구글 ID 토큰으로 바로 들어간다
  gin: async (sub) => { const r = await signInWithCredential(tallyAuth(), GoogleAuthProvider.credential('GIDTOKEN-' + sub)).then(G.came || ((x) => x)); await dbPassReAdmitNow(); return r.user.uid; },
};
