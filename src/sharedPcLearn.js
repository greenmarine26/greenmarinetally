// 공용 PC 여부를 서버에서 읽어 이 기기에 알리는 손(5.58-02) — 출입증이 나오면 자기 요청 칸(db_req/tally/{uid})을 한 번 읽어 sharedPc.js 에 넘긴다. 판정은 sharedPc.js 한 벌.
import { dbPassUid, dbPassState, dbTokenNow, jwtBody, onDbPass, readMyDbReq } from './dbPass.js';
import { accessDeviceId } from './accessLog.js';
import { sharedLearn, sharedPassOk } from './sharedPc.js';

/** 읽은 요청 칸 하나를 알린다(막힌 화면·앱 시작이 같이 쓴다) — 구글 계정 uid 는 여러 기기가 같이 쓰므로 그 칸이 이 기기가 낸 것인지 기기 번호로 가린다(익명 uid 는 이 기기 하나뿐) */
export function learnSharedPc(rec) {
  const t = jwtBody(dbTokenNow()), anon = !!(t && t.firebase && t.firebase.sign_in_provider === 'anonymous');
  sharedLearn(rec, { uid: dbPassUid(), state: dbPassState().state, mine: anon || !!(rec && rec.dev && rec.dev === accessDeviceId()) });
}
let _done = '', _busy = false, _tries = 0;
/** 앱 시작 때 한 번 건다(dbPassSdk) — 주인 출입증은 요청 칸과 무관해서 보지 않는다. 못 읽으면 바꾸지 않고 30초 뒤 다시(세 번까지) */
export function startSharedLearn() {
  const look = () => {
    const st = dbPassState(), uid = dbPassUid();
    if (st.state === 'blocked') _done = '';   // 다시 승인되면 다시 읽는다
    if (st.state !== 'ok' || st.how === 'owner' || !uid) return;
    sharedPassOk(uid);
    if (_done === uid || _busy) return;
    _busy = true;
    readMyDbReq('tally').then((v) => { if (dbPassUid() === uid) { learnSharedPc(v); _done = uid; } },
      (e) => { console.warn('[공용 PC] 요청 칸을 못 읽음 — 아는 대로 둡니다', e && e.message); if (++_tries < 3) setTimeout(look, 30000); })
      .finally(() => { _busy = false; });
  };
  onDbPass(look);
}
