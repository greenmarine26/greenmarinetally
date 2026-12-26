// 뒤로가기 가로채기 + 해시 라우트 파서
//  - 안드로이드 폰의 뒤로가기 버튼이 앱을 종료시키는 것 방지
//  - 앱 안에서 모달 닫기, 페이지 뒤로 등으로 처리
//  - 명시적 종료 버튼 (헤더 우측)으로만 종료 가능
import { useEffect, useRef } from 'react';

// TallyOne 1.0: 해시 → 라우트 단일 파서 (B-8 초기 라우트 깜빡임 제거 · B-12 prefix 일관 규칙)
//   App.jsx의 sync()/초기 state/로그인 후 이동이 전부 이 함수 하나를 쓴다.
//   React 의존이 없어 node 시뮬레이션으로 그대로 검증할 수 있다.
export function parseHash(h) {
  const s = String(h || '');
  // B-1: 양하/선적 모드를 해시에 싣는다 — #/voyage/{KEY}/{discharge|loading}
  const v = s.match(/^#\/voyage\/([^/]+)(?:\/(discharge|loading))?/);
  //  3.60-06: 퍼센트가 잘린 주소(«%2»)로 열면 decodeURIComponent 가 던져 첫 화면부터 크래시 카드였다 — 원문 그대로 쓴다.
  if (v) return { name: 'voyage', voyageKey: (() => { try { return decodeURIComponent(v[1]); } catch (e) { return v[1]; } })(), mode: v[2] || null };
  if (s.startsWith('#/login')) return { name: 'login' };
  if (s.startsWith('#/search')) return { name: 'search' };
  if (s.startsWith('#/chief')) return { name: 'chief' };
  if (s.startsWith('#/health')) return { name: 'health' };
  if (s.startsWith('#/food')) return { name: 'food' };
  if (s.startsWith('#/aux')) return { name: 'aux' };
  if (s.startsWith('#/owner')) return { name: 'owner' };   // 4.63: 관리앱(소유자 전용)
  if (s.startsWith('#/data')) return { name: 'data' };   // 4.34: 자료 센터
  return { name: 'home' };
}

// 페이지 진입/모달 열림마다 history 푸시 → 뒤로가기 시 history 뒤로 이동
export function useBackHandler(onBack, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    // 가짜 history 항목 추가
    window.history.pushState({ inApp: true }, '');

    const handler = (e) => {
      // 뒤로가기 시 onBack 호출 (모달 닫기 등)
      onBack();
      // 다시 가짜 항목 추가 (다음 뒤로가기도 가로채기)
      window.history.pushState({ inApp: true }, '');
    };

    window.addEventListener('popstate', handler);
    return () => {
      window.removeEventListener('popstate', handler);
    };
  }, [enabled, onBack]);
}

//  ★ 5.55 덮개 겹 한 벌 — 작업 화면 위에 덮은 관리앱(OwnerOver)과 그 위에 뜬 판들의 뒤로가기.
//    겹 하나 = history 한 칸. 폰 뒤로가기는 **맨 위 한 겹만** 닫고, 밑에 깔린 화면의 뒤로가기 처리(WorkFrame·useBackHandler·App 홈 가드)에는 닿지 않는다.
//    ⚠ window 에 바로 오는 popstate 는 capture 가 듣지 않고 **등록한 차례대로** 불린다 — 그래서 문지기를 컴포넌트가 아니라 이 파일이 읽힐 때 건다
//      (어떤 화면의 useEffect 보다 늘 먼저다 · App 의 import 차례와 무관 · 연막 smoke_ownerover555 가 이 차례를 잰다).
//    ⚠ 닫는 단추는 onClose(상태)만 부른다. history 되감기는 아래 _syncLayers 가 «쌓은 칸 − 열린 겹» 으로 한 번만 한다 — 단추가 저마다 history.back() 을 부르면
//      두 번 빨리 누른 손이 밑의 작업 틀까지 닫고, 저장 뒤 스스로 닫히는 판은 빈 칸을 남긴다.
//    ⚠ 02b(검수사 클로드 1차 검수) — popstate 는 방향을 알려 주지 않는다. 칸마다 적어 둔 번호(backLayer)를 지금 선 자리(_pos)와 견줘 가린다.
//      번호가 더 크면 «앞으로 가기»로 이미 닫힌 겹의 칸에 온 것이다 — 아무것도 닫지 않고 서 있던 칸으로 돌아간다. 되감기 소식은 시간으로 포기하지 않고 올 때까지 기다린다.
//    ⚠ 02d(재검수) — 주소가 바뀔 때도(폰 알림 sw.js · 콘앱 QR) popstate 가 온다. 겹 번호가 없는 칸인데 밑 화면의 주소가 아니면 뒤로가기가 아니라 «이동»이다 —
//      겹을 다 닫고 그 소식은 밑 화면에 그대로 넘기며, 밑에 묻힌 겹 칸은 표를 남겨 나중에 뒤로가기 한 번으로 통째로 건너뛴다(주소와 화면이 늘 같게).
//    ⚠ 02e(3차 검수) — 상태를 둘로만 둔다. 우리가 부른 이동은 _go 하나(소식이 오면 그 자리에서 비운다), 묻힌 묶음은 _buried 에 «지금 그 위에 있나 아래에 있나»까지 적는다.
//      묻힌 칸은 위에서 내려오면 밑 화면의 칸까지, 아래에서 올라가면(앞으로 가기) 바뀐 화면의 칸까지 건너뛴다 — 어느 쪽이든 5.54 와 같은 화면에 닿는다.
const _layers = [];        // 열린 겹 — 뒤가 맨 위
let _pos = 0;              // 지금 선 칸의 겹 번호(0 = 밑 화면의 칸)
let _go = null;            // 우리가 부른 이동이 닿기를 기다리는 중 { skip: 묻힌 칸을 건너뛰는 중(닿은 소식을 밑 화면에 넘긴다 — 사람이 누른 것이다), quiet: 덮개를 막 걷은 되감기(닿은 때부터 둘째 손가락을 다시 먹는다) }
let _syncQueued = false;
let _run = Date.now();     // 겹 묶음 번호 — 밑 화면에서 첫 겹을 쌓을 때마다 새로 매긴다
const _loadRun = _run;     // 이보다 작거나 같은 묶음은 새로고침하기 전에 쌓인 것 — 묻힌 칸으로 보고 늘 밑 화면의 칸으로 보낸다
const _buried = new Map(); // 다른 화면이 제 칸을 위에 쌓아 되감지 못하고 묻어 둔 묶음 → 지금 그 위에 있으면 true, 아래로 내려왔으면 false
let _base = null;          // 첫 겹을 쌓던 때의 밑 화면 칸 { state, href } — 묻거나 건너뛴 뒤에는 null 이다(읽는 자리마다 먼저 본다)
let _quietUntil = 0;       // 덮개가 걷힌 뒤 이 시각까지 온 뒤로가기는 작업 화면에 넘기지 않는다
/** 덮개가 걷힌 뒤 둘째 손가락(단추·뒤로가기)을 먹는 시간 */
export const AFTER_CLOSE_MS = 350;
/** 지금 겹 상태 — 연막이 걸음마다 «이동 표시가 남지 않았나»를 본다 */
export const peekLayers = () => ({ open: _layers.length, pos: _pos, going: !!_go });
const _quiet = () => { _quietUntil = Date.now() + AFTER_CLOSE_MS; };
const _layerOf = (st) => Number(st && st.backLayer) || 0;
const _plain = (st) => { const { backLayer, backRun, ...rest } = st || {}; return rest; };
const _hashOf = (href) => { const i = String(href).indexOf('#'); return i < 0 ? '' : String(href).slice(i); };
const _sameScreen = (a, b) => { const x = parseHash(_hashOf(a)), y = parseHash(_hashOf(b)); return x.name === y.name && (x.voyageKey || '') === (y.voyageKey || ''); };   // 양하·선적만 바꾼 것은 같은 화면이다
//  ★ 5.84 «주소를 이어 주는 겹»(carry · 지금은 인사 카드 하나) — 밑 화면이 아직 자리를 잡는 중에 뜨는 덮개. 그동안 밑 화면이 replaceState 로 적는 주소(양하·선적 · 없는 항차에서 첫 화면)는
//    덮개 칸에 적히는데, 덮개를 걷으면 옛 주소의 밑 칸으로 돌아가 양하·선적이 비고 이름 기록(lastMode)이 지워진다. 덮개 칸에 적힌 것을 적어 두었다가 밑 칸에 닿을 때 그대로 옮겨 적는다.
//    덮개 위에 밑 화면이 제 칸을 쌓은 뒤에 적는 것은 옮기지 않는다 — 덮개가 없었어도 밑 칸은 안 바뀐다.
const _carried = new Map();   // 겹 묶음 → { from: 밑 칸의 주소, href·state: 밑 칸에 옮겨 적을 것 }
let _replace = null;          // 브라우저 replaceState(첫 carry 겹 때 한 번만 감싼다)
function _carryStart() {
  const h = window.history;
  _carried.set(_run, { from: _base.href, href: _base.href, state: h.state });
  if (_replace) return;
  _replace = h.replaceState;
  h.replaceState = function (state, title, url) {
    const st = h.state, c = _layerOf(st) === 1 ? _carried.get(st.backRun) : null;
    if (!c) return _replace.call(h, state, title, url);
    _replace.call(h, { ..._plain(state), backLayer: 1, backRun: st.backRun }, title, url);   // 덮개 칸의 표는 남긴다 — 없어지면 걷을 때 되감지 못한다
    c.href = window.location.href; c.state = state && _plain(state);
    return undefined;
  };
}
function _carryBack(run) {
  const c = _carried.get(run);
  if (!c || window.location.href !== c.from) return;
  _carried.delete(run);
  if (c.href === c.from) return;
  _replace.call(window.history, c.state, '', c.href);   // popstate 안에서 곧바로 — App 이 hashchange 로 주소를 읽기 전이다
  if (_base) _base = { state: _plain(c.state), href: c.href };
}
function _bury() { if (_pos > 0) _buried.set(_run, true); _pos = 0; _base = null; _go = null; }
function _closeAll() { for (const l of _layers.slice().reverse()) l.close(); setTimeout(_queueSync, 0); }   // 닫기를 받지 않은 겹이 있으면 칸을 다시 채운다
function _queueSync() {
  if (_syncQueued) return;
  _syncQueued = true;
  Promise.resolve().then(() => { _syncQueued = false; _syncLayers(); });   // 같은 렌더에서 한 판이 닫히고 다른 판이 열리면 칸은 그대로 둔다
}
function _syncLayers() {
  if (_go) return;   // 이동이 닿으면 다시 온다
  const want = _layers.length, st = window.history.state;
  if (want > _pos) {
    if (_pos === 0) { _run += 1; _base = { state: _plain(st), href: window.location.href }; if (_layers.some((l) => l.carry)) _carryStart(); }
    for (let n = _pos + 1; n <= want; n++) window.history.pushState({ ...(window.history.state || {}), backLayer: n, backRun: _run }, '');   // 밑 화면의 표(wf·gmHomeGuard)를 이어 적는다
    _pos = want;
  } else if (want < _pos) {
    if (_layerOf(st) !== _pos) { _bury(); return; }   // 그 사이 다른 화면이 제 칸을 쌓았다(주소 이동·로그아웃) — 남의 칸은 되감지 않는다
    _go = { skip: false, quiet: Date.now() < _quietUntil };
    window.history.go(want - _pos);
  }
}
//  묻힌 칸 k 를 밟았다 — 사람이 가던 쪽으로 마저 간다. 위로는 한 칸씩(끝이 몇 칸 위인지 로그아웃 등으로 달라질 수 있다) 가고, 갈 칸이 없으면 밑 화면의 칸으로 돌아온다.
function _skip(k, run) {
  const down = run <= _loadRun || _buried.get(run) !== false;
  if (run > _loadRun && down) _buried.set(run, false);
  const me = (_go = { skip: true, quiet: false, up: down ? 0 : run, run });
  window.history.go(down ? -k : 1);
  if (!down) setTimeout(() => { if (_go === me) { _go = { skip: true, quiet: false, up: 0, run }; window.history.go(-k); } }, 1000);
}
function _onPop(e) {
  const st = e.state, k = _layerOf(st), run = st && st.backRun, go = _go;
  if (go && go.up1) {   // carry 겹을 걷고 밑 화면이 위에 쌓았던 칸으로 되돌아왔다 — 아무에게도 넘기지 않는다
    e.stopImmediatePropagation();
    _go = null; if (_layers.length) _queueSync();
    return;
  }
  if (k > 0 && (_buried.has(run) || run <= _loadRun)) {   // 묻힌 칸
    e.stopImmediatePropagation();
    _pos = 0; _base = null;
    if (_layers.length) _closeAll();
    _skip(k, run);
    return;
  }
  if (k === 0 && go && go.skip) {   // 묻힌 칸을 다 건넜다 — 밑 화면에 넘긴다
    if (go.up) _buried.set(go.up, true);
    _carryBack(go.run);
    _go = null; _pos = 0; if (_layers.length) _queueSync();
    return;
  }
  //  덮개가 뜬 채 주소가 바뀌었다 — 뒤로가기가 아니다. (되감는 중이면 닿은 칸의 주소가 양하·선적으로 달라져 있을 수 있어 «밑 화면의 표도 없는 새 칸»일 때만)
  const moved = _pos > 0 ? !!_base && window.location.href !== _base.href && (!go || (!st && Object.keys(_base.state).length > 0)) : !go && _layers.length > 0;
  if (k === 0 && moved) {
    _bury(); _quietUntil = 0;
    _closeAll();
    return;
  }
  if (k > _pos) {   // 앞으로 가기 — 닫힌 겹의 빈 칸이다. 닫지 않고 서 있던 칸으로 돌아간다(되감는 중이면 그 되감기가 아직 남았다)
    e.stopImmediatePropagation();
    _pos = k;
    _syncLayers();
    return;
  }
  if (go) {   // 우리가 부른 되감기가 닿았다 — 늦게 와도 여기서 받는다
    e.stopImmediatePropagation();
    _go = null; _pos = k;
    if (k === 0) _carryBack(_run);
    if (go.quiet) _quiet();   // 늦게 닿은 만큼 둘째 손가락을 먹는 시간도 다시 잰다
    _queueSync();
    return;
  }
  if (_pos === 0 && Date.now() < _quietUntil && _base && _sameScreen(window.location.href, _base.href)) {   // 덮개를 걷은 손의 둘째 뒤로가기 — 밑 화면의 칸을 도로 세우고 넘기지 않는다
    e.stopImmediatePropagation();
    window.history.pushState(_base.state, '', _base.href);
    return;
  }
  _quietUntil = 0;
  if (k === 0) _carryBack(_run);
  if (!_layers.length) { _pos = k; return; }
  e.stopImmediatePropagation();
  const above = k > 0 && k === _pos;   // 제 겹 칸에 «내려서» 닿았다 — 밑 화면이 덮개 위에 제 칸을 쌓아 두었다
  _pos = k;
  const keep = Math.min(_pos, _layers.length - 1);   // 뒤로가기 한 번 = 적어도 한 겹
  const shut = _layers.slice(keep).reverse();
  if (shut.some((l) => l.base)) _quiet();
  for (const l of shut) l.close();
  if (above && keep === 0 && shut.every((l) => l.carry)) {   // 뒤로가기 한 번이 그 칸까지 먹지 않게 도로 올라가고, 덮개 칸은 묻어 둔다(나중에 건너뛴다)
    _bury();
    _go = { skip: false, quiet: false, up1: true };
    window.history.go(1);
    return;
  }
  setTimeout(_queueSync, 0);   // 닫기를 받지 않은 겹이 있으면 칸을 다시 채운다
}
//  앞으로 가기로 잠깐 밟은 빈 칸의 주소(양하·선적을 바꾸기 전 것일 수 있다)를 App 이 읽고 화면을 바꾸지 않게 한다 — 곧 서 있던 칸으로 돌아간다.
function _onHash(e) { if (_go && !_go.skip && _layerOf(window.history.state) > _layers.length) e.stopImmediatePropagation(); }
if (typeof window !== 'undefined' && window.addEventListener) {
  if (window.history && _layerOf(window.history.state)) window.history.replaceState(_plain(window.history.state), '');   // 덮개가 뜬 채 새로고침한 자리 — 이제 덮개가 없으니 보통 칸이다
  window.addEventListener('popstate', _onPop);
  window.addEventListener('hashchange', _onHash);
}

/** 겹 하나를 연다 — 마운트 동안 뒤로가기가 onClose 를 부른다. base = 맨 밑 겹(같은 렌더에서 함께 뜬 판이 먼저 등록돼도 밑에 깔린다) · 걷힌 뒤 잠깐은 둘째 뒤로가기를 작업 화면에 넘기지 않는다. carry = 걷은 뒤 주소를 덮개가 없던 때와 같게(위 _carryStart). */
export function useBackLayer(onClose, { base = false, carry = false } = {}) {
  const ref = useRef(onClose); ref.current = onClose;
  useEffect(() => {
    const me = { base, carry, close: () => { if (ref.current) ref.current(); } };
    if (base) _layers.unshift(me); else _layers.push(me);
    _queueSync();
    return () => { const i = _layers.indexOf(me); if (i >= 0) _layers.splice(i, 1); if (base) _quiet(); _queueSync(); };
  }, [base, carry]);
}

// 4.34: 자료 센터가 «이 선박·이 모드로 이 일을 해라» 를 항차 화면에 넘기는 한 칸. 항차 화면이 마운트하며 한 번 꺼내 쓴다(해시에 싣지 않는다 — 새로고침하면 사라져야 한다).
let _pendingDo = null;
export function setPendingDo(obj) { _pendingDo = obj && obj.action ? obj : null; }
export function takePendingDo(voyageKey) {
  const d = _pendingDo;
  if (!d || (voyageKey && d.voyageKey && d.voyageKey !== voyageKey)) return null;
  _pendingDo = null;
  return d;
}

// 4.25 2차(모의 확인 ④): 폰 홈의 배 전체화면 시트가 열려 있는 동안 홈 뒤로가기 가드(App B-6)가 «앱 종료?» 대신 시트를 닫게 하는 자리 — 한 벌.
//   HomePage 가 시트를 열면 닫는 함수를 걸고(setHomeSheetClose), 닫히면 비운다. App 의 가드는 종료 확인 앞에서 closeHomeSheetIfOpen() 을 부르고,
//   닫았으면(true) 가드만 다시 장전한다 — history 칸을 더 쌓지 않는다(B-6 «가짜 엔트리 무한 누적»과 같은 병을 만들지 않게).
let _homeSheetClose = null;
export function setHomeSheetClose(fn) { _homeSheetClose = typeof fn === 'function' ? fn : null; }
export function closeHomeSheetIfOpen() {
  const f = _homeSheetClose;
  if (!f) return false;
  _homeSheetClose = null;
  f();
  return true;
}

// 앱 종료 (PWA에서는 window.close가 작동하지 않음 — 사용자에게 안내)
// M3.74: confirm() 제거 - 호출자에서 ConfirmModal로 미리 확인 후 호출
export function exitApp() {
  try {
    window.close();
  } catch (e) { /* 창을 못 닫으면 다음 처리로 넘어간다 */ }
  // window.close가 안 되면 빈 페이지로 이동
  setTimeout(() => {
    document.body.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;height:100vh;background:#0f172a;color:#94a3b8;font-family:sans-serif;text-align:center;padding:20px;">
        <div>
          <div style="font-size:48px;margin-bottom:16px;">👋</div>
          <div style="font-size:18px;font-weight:bold;margin-bottom:8px;">검수앱 종료됨</div>
          <div style="font-size:14px;opacity:0.7;">탭을 닫거나 다시 들어오려면 새로고침</div>
        </div>
      </div>
    `;
  }, 200);
}
