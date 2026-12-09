// 5.46 미르 → 솜이 — 자유 열람(수석·부수석·소유자 등) 이름으로 로그인해 전체 항차를 받는 기기의 앱이 열려 있으면 10분마다 조용히 세관 자료 부탁을 쓴다. 화면·알림에는 아무것도 나오지 않는다.
//   판정은 utils.somiAsksOf → somiNeedOf 한 벌. 쓰기는 firebase.fbAskSomi(이미 부탁이 있으면 쓰지 않는 트랜잭션). 검수사 2026-12-08 16:17 «미르와 솜이가 하는일은 아무도 몰라야 합니다.»
import { somiAsksOf } from './utils.js';
import { fbAskSomi, fbGetSomiDone } from './firebase.js';

export const SOMI_ASK_EVERY_MS = 10 * 60 * 1000;
let _busy = false;

/** 한 번 돈다. 돌려주는 값 — 새로 쓴 부탁 수. 실패는 콘솔에만(사람에게 보이지 않는 일이라). */
export async function runSomiAsk(voyages, nowMs = Date.now()) {
  if (_busy) return 0;
  _busy = true;
  let n = 0;
  try {
    const done = await fbGetSomiDone();
    for (const a of somiAsksOf(voyages, nowMs, done)) {
      try { if (await fbAskSomi(a.key, a.need, a.xrayRecheck, a.listRecheck ? { listRecheck: true, mfn: a.mfn } : null)) n += 1; }
      catch (e) { console.warn('[미르→솜이] 부탁 쓰기 실패', a.key, e && e.message); }
    }
  } catch (e) {
    console.warn('[미르→솜이] 완료 기록을 못 읽어 이번엔 건너뜀', e && e.message);
  } finally {
    _busy = false;
  }
  return n;
}
