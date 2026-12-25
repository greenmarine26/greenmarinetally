// 시험장 전용 메모리 DB — firebase/app·database·storage·messaging 를 이 파일 하나로 갈아 끼운다(시험장 번들에서만 · 본 앱 번들과 무관).
//   읽기 = 실 DB 를 REST GET(읽기 전용)으로 한 번 받아 메모리에 올린다. 쓰기 = 메모리에만 적는다. 실 DB 로 나가는 쓰기 통로가 이 번들에는 없다.
//   검수사 2026-11-30 «시험장을 만들어 보시죠 일반 검수사에게는 안보이고 클로드와 저만 볼수있는 시험장을» · «클로드가 섣불리 만지지 못한것이 실데이터 때문입니다».
const BASE = 'https://greenmarinetally-default-rtdb.asia-southeast1.firebasedatabase.app';
const W = typeof window !== 'undefined' ? window : globalThis;
const S = (W.__sbx = W.__sbx || { db: {}, top: {}, subs: [], log: [], seq: 0 });
//  받아 오지 않는 자리 — 시험 항차만 보이게(voyages) · 크거나 남의 기록인 자리는 빈 것으로 둔다.
const EMPTY_TOPS = new Set(['voyages', 'archive', 'archive_trash', 'access_log', 'cone_allow', 'exec_view', 'use_req', 'use_req_log', 'activity_log', 'feedback', 'claude_inbox', 'push_tokens', 'broadcast', 'activeWork', 'tally_pending', 'pendingDamage', 'ship_bay_dict_trash', 'deletedStaff', 'term_snapshot', 'foodSpots', 'db_allow', 'db_req', 'db_req_log']);   // 5.56 출입증 노드도 연습장에서는 빈 칸
const parts = (p) => String(p || '').split('/').filter(Boolean);
const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
function getAt(path) {
  let cur = S.db;
  for (const k of parts(path)) { if (cur == null || typeof cur !== 'object' || !(k in cur)) return undefined; cur = cur[k]; }
  return cur;
}
function setAt(path, val) {
  const ps = parts(path);
  if (!ps.length) return;   // 뿌리 통째 쓰기는 받지 않는다
  let cur = S.db;
  for (const k of ps.slice(0, -1)) { if (cur[k] == null || typeof cur[k] !== 'object') cur[k] = {}; cur = cur[k]; }
  const last = ps[ps.length - 1];
  if (val === null || val === undefined) delete cur[last]; else cur[last] = clone(val);
}
const keyOf = (path) => { const ps = parts(path); return ps.length ? ps[ps.length - 1] : null; };
function snap(path) {
  const v = getAt(path);
  return {
    key: keyOf(path), exists: () => v !== undefined && v !== null, val: () => (v === undefined ? null : clone(v)),
    forEach(fn) { if (v && typeof v === 'object') for (const k of Object.keys(v)) { if (fn(snap(path + '/' + k)) === true) return true; } return false; },
    child(p) { return snap(path + '/' + p); }, hasChild(p) { return getAt(path + '/' + p) != null; },
    get size() { return v && typeof v === 'object' ? Object.keys(v).length : 0; }, ref: { path, key: keyOf(path) },
  };
}
/** 최상위 자리를 한 번만 받아 온다(읽기 전용 GET · 20초 상한). 실패하면 빈 것으로 두고 화면 띠에 알린다. */
function ensure(path) {
  const top = parts(path)[0];
  if (!top || top.startsWith('.') || EMPTY_TOPS.has(top) || S.top[top] === 'ok') return Promise.resolve();
  if (S.top[top] && S.top[top].then) return S.top[top];
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const tm = setTimeout(() => { try { ctl && ctl.abort(); } catch (e) { /* 중단 불가 환경 */ } }, 20000);
  const p = (W.__sbxRawFetch || fetch)(`${BASE}/${encodeURIComponent(top)}.json`, ctl ? { signal: ctl.signal } : undefined)
    .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then((j) => { if (j != null && S.db[top] === undefined) S.db[top] = j; })
    .catch((e) => { (S.fail = S.fail || []).push(top + ' — ' + (e && e.message)); console.warn('[시험장] 읽기 실패', top, e); if (W.__sbxNote) W.__sbxNote(); })
    .finally(() => { clearTimeout(tm); S.top[top] = 'ok'; });
  S.top[top] = p; return p;
}
const related = (a, b) => { const x = parts(a).join('/'), y = parts(b).join('/'); return x === y || x.startsWith(y + '/') || y.startsWith(x + '/') || !x || !y; };
function notify(path) {
  for (const s of S.subs.slice()) { if (!s.dead && related(s.path, path)) Promise.resolve().then(() => { if (!s.dead) { try { s.cb(snap(s.path)); } catch (e) { console.error('[시험장] 구독 콜백 오류', s.path, e); } } }); }
}
//  5.73: 두 화면의 쓰기를 값까지 견주려고 val 을 남긴다(set·update 는 넘긴 값 · transaction 은 다음 값). 항차를 끝까지 누르는 시험이라 20만 줄까지 둔다.
const logW = (op, path, val) => { S.log.push({ op, path, val: clone(val), at: Date.now() }); if (S.log.length > 200000) S.log.shift(); };

export function initializeApp() { return { name: 'sandbox' }; }
export function getDatabase() { return { sandbox: true }; }
export function ref(_db, path = '') { const p = parts(path).join('/'); return { path: p, key: keyOf(p), toString: () => 'sandbox:/' + p }; }
export function child(r, p) { return ref(null, [r.path, p].filter(Boolean).join('/')); }
export async function get(r) { await ensure(r.path); return snap(r.path); }
export async function set(r, v) { await ensure(r.path); logW('set', r.path, v); setAt(r.path, v); notify(r.path); }
export async function update(r, patch) {
  await ensure(r.path); logW('update', r.path, patch);
  for (const [k, v] of Object.entries(patch || {})) setAt([r.path, k].filter(Boolean).join('/'), v);
  notify(r.path);
}
export async function remove(r) { await ensure(r.path); logW('remove', r.path, null); setAt(r.path, null); notify(r.path); }
export function push(r, v) {
  S.seq += 1; const k = '-Sbx' + Date.now().toString(36) + String(S.seq).padStart(4, '0');
  const nr = ref(null, [r.path, k].join('/'));
  const pr = v === undefined ? Promise.resolve(nr) : set(nr, v).then(() => nr);
  nr.then = pr.then.bind(pr); nr.catch = pr.catch.bind(pr);
  return nr;
}
export function onValue(r, cb, _errOrOpt, opt) {
  const once = !!((opt && opt.onlyOnce) || (_errOrOpt && typeof _errOrOpt === 'object' && _errOrOpt.onlyOnce));
  const s = { path: r.path, cb, dead: false };
  if (r.path === '.info/connected') { Promise.resolve().then(() => cb({ key: 'connected', exists: () => true, val: () => true })); return () => { s.dead = true; }; }
  if (!once) S.subs.push(s);
  ensure(r.path).then(() => { if (!s.dead) { try { cb(snap(r.path)); } catch (e) { console.error('[시험장] 구독 콜백 오류', r.path, e); } } });
  return () => { s.dead = true; S.subs = S.subs.filter((x) => x !== s); };
}
export function off(r) { if (r && r.path != null) { S.subs.forEach((x) => { if (x.path === r.path) x.dead = true; }); S.subs = S.subs.filter((x) => !x.dead); } }
export async function runTransaction(r, fn) {
  await ensure(r.path); const cur = getAt(r.path); const next = fn(cur === undefined ? null : clone(cur));
  if (next === undefined) return { committed: false, snapshot: snap(r.path) };
  logW('transaction', r.path, next); setAt(r.path, next); notify(r.path); return { committed: true, snapshot: snap(r.path) };
}
export function goOffline() {}
export function goOnline() {}
export function serverTimestamp() { return Date.now(); }
export function onDisconnect() { const o = { set: async () => {}, remove: async () => {}, update: async () => {}, cancel: async () => {} }; return o; }
export function query(r) { return r; }
export const orderByChild = () => null, orderByKey = () => null, limitToLast = () => null, limitToFirst = () => null, equalTo = () => null, startAt = () => null, endAt = () => null;
// storage — 올리지 않는다
export function getStorage() { return {}; }
export function uploadBytes() { return Promise.resolve({}); }
export function getDownloadURL() { return Promise.resolve(''); }
export function deleteObject() { return Promise.resolve(); }
export function listAll() { return Promise.resolve({ items: [], prefixes: [] }); }
// messaging — 시험장은 폰 알림 토큰을 받지도 지우지도 않는다
export async function isSupported() { return false; }
export function getMessaging() { return {}; }
export async function getToken() { return ''; }
export async function deleteToken() { return true; }
export function onMessage() { return () => {}; }
// 시험장 도구
W.__sbxSnap = snap;   // 시나리오가 «터미널 실적이 들어온 것처럼» 넣은 뒤 구독자를 깨울 때 쓴다
export const sbx = { state: S, getAt, setAt: (p, v) => { setAt(p, v); notify(p); }, markLoaded: (top) => { S.top[top] = 'ok'; }, BASE };
