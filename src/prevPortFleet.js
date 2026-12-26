// 일반 검수원(body 범위 — 고른 배 하나만 받음)이 걸리는 시간을 빌릴 수 있게, 다른 항차의 info/prevPort 만 읽어 판정(src/prevPort.js)에 보탠다. 읽기만 한다.
import { fbFetchPrevPorts } from './firebase.js';
import { notePrevPortFleet } from './prevPort.js';

const FRESH_MS = 30 * 60000;                   // 같은 배는 30분에 한 번까지만 읽는다
const RETRY_MS = 15000, RETRY_MAX_MS = 300000; // 실패하면 15초부터 두 배씩, 길어도 5분
let _last = { key: '', at: 0 };                // 마지막으로 다 읽은 배와 때 — 화면을 오가도 다시 읽지 않게

/** key 항차를 보는 동안 다른 항차의 앞 항구를 읽어 둔다. 무엇이 도착하면 onArrive(). 돌려주는 함수로 그친다.
 *  now·later·cancel 은 연막검사가 시계를 쥐려고 바꿔 낀다. */
export function watchPrevPortFleet(key, onArrive, { now = Date.now, later = (f, ms) => setTimeout(f, ms), cancel = (t) => clearTimeout(t) } = {}) {
  let dead = false, timer = null, retry = 0;
  const run = async () => {
    try {
      const { rows, failed } = await fbFetchPrevPorts(key);
      //  항차 키 앞토막이 배 코드다 — info 를 통째로 받지 않는다.
      const got = Object.fromEntries(Object.entries(rows).map(([k, prevPort]) => [k, { info: { vsl: k.split('_')[0], prevPort } }]));
      notePrevPortFleet(got);
      if (dead) return;
      if (Object.keys(got).length) onArrive();
      if (failed.length) throw new Error(`${failed.length}척 못 읽음 — ${failed.join(' · ')}`);
      retry = 0;
      _last = { key, at: now() };
      timer = later(run, FRESH_MS);
    } catch (e) {
      if (dead) return;
      retry = Math.min(RETRY_MAX_MS, retry ? retry * 2 : RETRY_MS);
      console.warn(`[앞 항구] 다른 배의 걸리는 시간 읽기 실패 — ${retry / 1000}초 뒤 다시:`, (e && e.message) || e);
      timer = later(run, retry);
    }
  };
  const wait = _last.key === key ? _last.at + FRESH_MS - now() : 0;
  if (wait > 0) timer = later(run, wait); else run();
  return () => { dead = true; if (timer !== null) cancel(timer); };
}
