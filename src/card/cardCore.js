// 연말 인사 카드의 판정 한 벌 — 언제 무엇이 뜨나 · 확인했나 · 확인을 어디에 남기나. 검수앱(CardHost)과 콘앱(coneCard.entry)이 같이 쓴다(firebase·React 없음).
//   검수사 2026-12-26 «한번 본 사람들은 다시 안나오게» · «확인을 누르지 않으면 15일간만 유지» · «송년은 … 마지막날 23:59:59 까지».
//   검수앱은 이름마다(서버 card_seen/{카드}/{이름} + 이 기기), 콘앱은 이름이 없어 기기마다. 두 앱은 같은 주소라 localStorage 를 같이 쓴다.

import { PERIODS, cardIdAt } from './cardPeriod.js';
export { cardIdAt };

//  ★ 서버 칸(card_seen)에 남기고 읽기 — 검수사 2026-12-26 18:50 허락으로 켠다. 끄면 서버 읽기·쓰기 0건, 이 기기 표시만으로 돈다.
//    보내지 못한 표시는 «sent 0»이라, 카드 기간 안의 다음 로그인에 올라간다.
export const CARD_SERVER_ON = true;

export const CARDS = {
  //  sound = card/ 안의 노래 파일([소리 켜기]를 누를 때만 받는다). 노래를 빼려면 그 줄만 지운다 — 단추도 요청도 없어진다.
  bye2026: { ...PERIODS.bye2026,
    sound: 'bye2026.mp3',
    lines: ['올 한 해 수고 많으셨습니다.', '한 해 마무리 잘 되셨는지요?'], at: [3.2, 5.6, 7.6], top: '#022348' },
  new2027: { ...PERIODS.new2027,
    sound: 'new2027.mp3',
    lines: ['새해엔 뜻하는 바를 이루시길 바랍니다.', '복 많이 받으세요.'], at: [5.2, 7.4, 9.0], top: '#153d6a' },
};
export const SIGN = '연지아빠 드림';
export const STORE_KEY = 'gmCardSeen';   // { 카드: { cone: 콘앱에서 확인한 때, names: { 이름열쇠: { at, sent } } } }
export const DECIDE_TIMEOUT = 2500;      // 서버 확인을 기다리는 가장 긴 시간
const SEND_TIMEOUT = 10000;

/** 서버·저장소 열쇠 — RTDB 금지 글자(. # $ [ ] / 와 제어 글자)를 뺀다 */
export function cardKey(name) {
  return String(name || '').trim().replace(/[.#$[\]/\u0000-\u001f\u007f]/g, '_').slice(0, 100);
}

const _mem = {};   // 저장소를 못 쓰는 기기 — 이번 실행 동안만 안다
function readAll(storage) {
  try {
    const v = JSON.parse((storage && storage.getItem(STORE_KEY)) || 'null');
    return v && typeof v === 'object' ? v : {};
  } catch (e) { console.warn('[인사 카드] 확인 표시를 읽지 못함', e && e.message); return {}; }
}
function entry(id, storage) {
  const a = readAll(storage)[id] || {}, m = _mem[id] || {};
  return { cone: a.cone || m.cone || 0, names: { ...(m.names || {}), ...(a.names || {}) } };
}
/** 이 기기의 표시 — o: { name, cone, shared, storage }. 콘앱 확인은 개인 기기에서만 검수앱도 가린다(공용 PC 는 이름마다). */
export function seenLocal(id, { name = '', cone = false, shared = false, storage } = {}) {
  const e = entry(id, storage);
  if (cone) return !!e.cone || (!shared && Object.keys(e.names).length > 0);
  const k = cardKey(name);
  return !!(k && e.names[k]) || (!shared && !!e.cone);
}
/** 확인 표시를 남긴다(그 칸만) — 쓰기 직전에 다시 읽어 다른 탭·다른 이름의 표시를 지우지 않는다 */
export function markSeen(id, { name = '', cone = false, at = Date.now(), sent = 0, storage } = {}) {
  const k = cardKey(name);
  if (!cone && !k) return;
  const put = (all) => {
    const c = all[id] || (all[id] = {});
    if (cone) c.cone = at; else (c.names || (c.names = {}))[k] = { at, sent };
    return all;
  };
  try { storage.setItem(STORE_KEY, JSON.stringify(put(readAll(storage)))); }
  catch (e) { put(_mem); console.warn('[인사 카드] 확인 표시를 이 기기에 남기지 못함 — 이번 실행 동안만 압니다', e && e.message); }
}

function limit(p, ms, what) {
  let tm;
  return Promise.race([p, new Promise((_, no) => { tm = setTimeout(() => no(new Error(`${what} 시간 초과 ${ms}ms`)), ms); })]).finally(() => clearTimeout(tm));
}

const _sending = new Map();   // 같은 칸을 동시에 두 번 보내지 않는다
/** 서버 새 칸에 남기고 되읽는다 — 'sent' | 'failed'. 실패하면 sent 0 으로 남아 다음 로그인에 다시 보낸다. */
export function sendSeen(id, name, { server, storage, at, timeoutMs = SEND_TIMEOUT }) {
  const k = cardKey(name), slot = `${id}/${k}`;
  if (_sending.has(slot)) return _sending.get(slot);
  const run = (async () => {
    try {
      await limit(Promise.resolve(server.write(id, k, { at })), timeoutMs, '확인 저장');
      const back = await limit(Promise.resolve(server.read(id, k)), timeoutMs, '확인 되읽기');
      if (!back || !back.at) throw new Error('되읽기에 확인 칸이 없음');
      markSeen(id, { name, at, sent: 1, storage });
      return 'sent';
    } catch (e) {
      console.warn('[인사 카드] 서버에 확인을 남기지 못함 — 이 기기에는 남았습니다:', slot, e && e.message);
      return 'failed';
    } finally { _sending.delete(slot); }
  })();
  _sending.set(slot, run);
  return run;
}

/**
 * 검수앱 로그인에서 — 뜰 카드의 이름을 주거나 null. 던지지 않는다.
 *   mayWrite:false = 서버에 쓰지 않는 사람(임원진 · 판정은 부른 쪽). 읽기와 이 기기 표시는 그대로.
 *   이 기기에 표시가 있으면 서버를 보지 않는다. 서버 답이 timeoutMs 안에 안 오면 띄우고, 늦게 «확인한 사람»이 오면 표시만 남긴다(뜬 카드는 걷지 않는다).
 */
export async function decideCard({ name, now, storage, shared = false, server: srv, serverOn = CARD_SERVER_ON, timeoutMs = DECIDE_TIMEOUT, mayWrite = true }) {
  const server = serverOn ? srv : null;
  const id = cardIdAt(now);
  if (!id) return null;
  const k = cardKey(name);
  if (seenLocal(id, { name, shared, storage })) {
    const mine = entry(id, storage).names[k];
    if (mine && !mine.sent && server && mayWrite) sendSeen(id, name, { server, storage, at: mine.at });   // 지난번에 못 보낸 것 — 기다리지 않는다
    return null;
  }
  if (!server || !k) return id;
  const asked = Promise.resolve().then(() => server.read(id, k));
  const keep = (v) => { if (v) markSeen(id, { name, at: v.at || now, sent: 1, storage }); return !!v; };
  try { return keep(await limit(asked, timeoutMs, '확인 읽기')) ? null : id; }
  catch (e) {
    console.warn('[인사 카드] 서버의 확인 칸을 읽지 못함 — 카드를 띄웁니다:', e && e.message);
    asked.then(keep, (e2) => console.warn('[인사 카드] 늦은 읽기도 실패:', e2 && e2.message));
    return id;
  }
}

/** [확인] — 이 기기 표시는 그 자리에서, 서버는 뒤에서. 콘앱은 cone:true(서버 없음). */
export function confirmCard(id, { name = '', cone = false, storage, server: srv, serverOn = CARD_SERVER_ON, now = Date.now(), timeoutMs, mayWrite = true } = {}) {
  const server = serverOn ? srv : null;
  if (cone) { markSeen(id, { cone: true, at: now, storage }); return Promise.resolve('local'); }
  markSeen(id, { name, at: now, sent: 0, storage });
  return server && mayWrite && cardKey(name) ? sendSeen(id, name, { server, storage, at: now, timeoutMs }) : Promise.resolve('local');
}

/** 앱 저장분(CacheStorage)에 남은 카드 파일을 지운다 — 옛 서비스워커가 돌던 폰에도 남지 않게 */
export async function purgeCardFiles(store = globalThis.caches) {
  if (!store) return;
  try {
    for (const n of await store.keys()) {
      const c = await store.open(n);
      for (const req of await c.keys()) if (/\/card\//.test(new URL(req.url).pathname)) await c.delete(req);
    }
  } catch (e) { console.warn('[인사 카드] 저장분의 카드 파일을 지우지 못함', e && e.message); }
}
