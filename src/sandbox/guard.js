// 시험장 문지기 — 앱 코드가 돌기 전에 건다. 실 DB·바깥으로 나가는 쓰기를 전부 막고, 브라우저 저장소도 메모리 사본으로 바꾼다.
//   (같은 주소의 본 앱과 localStorage 를 같이 쓰면 시험장에서 바꾼 호기·설정이 본 앱에 묻는다.)
const W = window;
const G = (W.__sbxGuard = { blocked: [] });
const note = (kind, what) => { G.blocked.push({ kind, what: String(what).slice(0, 200), at: Date.now() }); console.warn('[시험장] 막음 —', kind, what); if (W.__sbxNote) W.__sbxNote(); };
// ① 저장소 — 처음 값은 본 앱 것을 읽어 오되(화면 설정·사전 캐시), 쓰기는 메모리에만
function memStore(real) {
  const m = new Map();
  try { for (let i = 0; i < real.length; i += 1) { const k = real.key(i); m.set(k, real.getItem(k)); } } catch (e) { console.warn('[시험장] 저장소 읽기 실패', e); }
  const api = { getItem: (k) => (m.has(String(k)) ? m.get(String(k)) : null), setItem: (k, v) => { m.set(String(k), String(v)); }, removeItem: (k) => { m.delete(String(k)); }, clear: () => m.clear(), key: (i) => Array.from(m.keys())[i] ?? null };
  Object.defineProperty(api, 'length', { get: () => m.size });
  return api;
}
for (const name of ['localStorage', 'sessionStorage']) {
  try { const real = W[name]; Object.defineProperty(W, name, { configurable: true, get: (() => { const s = memStore(real); return () => s; })() }); }
  catch (e) { G.storeFail = true; console.error('[시험장] 저장소를 메모리로 바꾸지 못했습니다', name, e); }
}
// ② 통신 — 읽기(GET·HEAD)만 내보낸다
const rawFetch = W.fetch.bind(W);
W.__sbxRawFetch = (url, opt) => { const m = String((opt && opt.method) || 'GET').toUpperCase(); if (m !== 'GET') return Promise.reject(new Error('시험장 — 읽기만')); return rawFetch(url, opt); };
W.fetch = (input, opt) => {
  const m = String((opt && opt.method) || (input && input.method) || 'GET').toUpperCase();
  const url = typeof input === 'string' ? input : (input && input.url) || '';
  if (m !== 'GET' && m !== 'HEAD') { note('fetch ' + m, url); return Promise.reject(new Error('시험장에서는 바깥으로 쓰지 않습니다 — ' + m + ' ' + url)); }
  return rawFetch(input, opt);
};
const xo = W.XMLHttpRequest && W.XMLHttpRequest.prototype.open;
if (xo) W.XMLHttpRequest.prototype.open = function (method, url, ...rest) { const m = String(method || 'GET').toUpperCase(); if (m !== 'GET' && m !== 'HEAD') { note('xhr ' + m, url); throw new Error('시험장에서는 바깥으로 쓰지 않습니다 — ' + m); } return xo.call(this, method, url, ...rest); };
if (W.navigator && W.navigator.sendBeacon) { try { W.navigator.sendBeacon = (url) => { note('beacon', url); return false; }; } catch (e) { console.warn('[시험장] beacon 막기 실패', e); } }
const RealWS = W.WebSocket;
if (RealWS) W.WebSocket = function (url) { note('websocket', url); throw new Error('시험장에서는 소켓을 열지 않습니다'); };
W.__SANDBOX__ = true;
export default G;
