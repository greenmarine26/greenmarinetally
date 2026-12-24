// 폰 푸시 알림 (FCM) — TallyOne 1.20
//
// 왜 — 오답 리포트는 소유자 화면 안에 있어서 그 화면을 열어야만 보인다(1.19에서 눈에 띄게는 했다).
//   화면을 안 열어도 알게 하려면 폰이 울려야 한다. 검수사 확정 2026-08-06.
//
// 왜 FCM 인가 — **새로 늘어나는 것이 없다.**
//   이미 쓰는 Firebase 프로젝트 안에 있다(messagingSenderId 981192728666).
//   컨테이너 자료를 이미 그 Firebase 에 올리고 있으므로 새 반출처가 아니고, 나가는 것은 알림 문구뿐이다.
//   외부 API 를 못 쓰는 회사 정책과 충돌하지 않는다. 배포처가 늘어도 조건이 안 늘어난다(범용화).
//
// 구조
//   앱   : 권한 요청 → 토큰 발급 → RTDB `push_tokens/{사람}/{토큰끝자리}` 에 저장
//   수집기: 미회신 오답 감지 → 그 토큰들로 **data-only** 메시지 발송
//   sw.js: push 이벤트를 받아 알림을 그린다
//
// ⚠ 수집기는 **data-only** 로 보내야 한다. `notification` 블록을 넣으면 브라우저가 자동으로도 띄워
//   알림이 두 번 뜬다(자동 1 + 우리 push 핸들러 1).
import { getMessaging, getToken, deleteToken, isSupported } from 'firebase/messaging';
import { app, fbSavePushToken, fbDeletePushToken, fbHasPushToken, fbPushNames } from './firebase.js';
import { runPushRefresh, runPushEnable, pushDue, pushStateOf, within, PUSH_LIMIT as LIM, PUSH_WHY_MS } from './pushRefresh.js';
import { dbPassState, onDbPass } from './dbPass.js';
import { logActivity } from './activityLog.js';
import { tmoSignal } from './fetchTimeout.js';

import { FB_VAPID } from './fbConfig.js';   // 5.44: 공개 키는 fbConfig.js 한 벌(콘앱 cone-push.js 와 같이 쓴다)

// Firebase 콘솔 → 프로젝트 설정 → 클라우드 메시징 → 웹 푸시 인증서 (공개 키라 번들에 박혀도 안전)
export const VAPID_KEY = FB_VAPID;

const LS_KEY = 'gm_push_token_v1';
const LS_WHO = 'gm_push_who_v1';   // 이 번호를 서버 명단에 적어 둔 이름들 — 한 기기를 여럿이 쓰면 여럿. 처음 로그인한 이름의 «명단에 없음» 을 끊김으로 잘못 읽지 않으려고 둔다
const LS_WHY = 'gm_push_why_v1';   // 서버에 남긴 까닭 { 까닭: 시각 }
const lsGet = (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; /* 저장소를 못 읽으면 켠 적 없는 것으로 */ } };
const lsSet = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch { /* 저장 실패해도 등록은 됐다 — 다음에 열 때 다시 맞춘다 */ } };
const lsJson = (k) => { try { return JSON.parse(lsGet(k) || 'null'); } catch { return null; /* 깨진 값은 없는 것으로 */ } };

/** 이 브라우저가 푸시를 지원하는가 (사파리 구버전·시크릿 모드 등 방어) */
export async function pushSupported() {
  try {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) return false;
    return await isSupported();
  } catch { return false; }
}

/** 이 기기에서 알림을 켜 둔 적이 있나(기다리지 않는다) */
export const pushWasOn = () => !!lsGet(LS_KEY);

//  ── 기기·서버 손 ─────────────────────────────────────────────
// 우리 서비스워커를 그대로 쓴다 — firebase-messaging-sw.js 를 따로 두지 않는다.
//   (파일이 둘이면 캐시 전략이 갈리고 배포 때 하나를 빠뜨린다.)
const swReg = () => within(navigator.serviceWorker.ready, LIM.read, '서비스워커');
const askToken = async () => getToken(getMessaging(app), { vapidKey: VAPID_KEY, serviceWorkerRegistration: await swReg() });
/** 이 기기의 구독이 남아 있나 — 모르면 null */
async function hasSub() {
  try { return !!(await within((await swReg()).pushManager.getSubscription(), LIM.read, '구독 읽기')); } catch (e) { console.warn('[push] 구독을 못 읽었어요 —', e && e.message); return null; }
}
/** 구독을 끊는다 — 끊어야 SDK 가 기기에 넣어 둔 번호를 버리고 새로 받는다(SDK 는 구독 주소가 같으면 7일까지 넣어 둔 번호를 그대로 준다) */
async function dropSub() {
  const sub = await (await swReg()).pushManager.getSubscription();
  if (sub) await sub.unsubscribe();
}
/** 새 번호 — 구독을 끊고 다시 받는다. 그래도 죽은 번호가 오면 SDK 저장분까지 지우고 한 번 더 */
async function freshToken(dead) {
  await dropSub();
  const t = await askToken();
  if (!t || t !== dead) return t;
  try { await deleteToken(getMessaging(app)); } catch (e) { console.warn('[push] 토큰 폐기 실패', e && e.message); }
  return askToken();
}
/**
 * 가진 번호가 서버 명단에 살아 있나 · 이 기기를 누구 이름으로 적어 두었나 → { alive, names }.
 *   적어 둔 이름마다 다 있어야 산 것이다(수집기는 발송이 안 닿은 이름 것만 지운다).
 *   이름 기억이 없으면(앞 판에서 켠 기기) 내 칸부터 보고, 없으면 명단에서 이 번호를 가진 이름을 찾는다 — 앞사람 것이면 산 것이다(끊지 않는다). 아무 데도 없을 때만 죽은 것이다.
 */
async function look(inspector, tok) {
  const w = lsJson(LS_WHO);
  const mem = Array.isArray(w) ? w : [];
  const names = mem.length ? mem : [inspector];
  const read = (p) => within(p, LIM.read, '명단 읽기');
  let alive = (await read(Promise.all(names.map((n) => fbHasPushToken(n, tok))))).every(Boolean);
  if (!alive && !mem.length) { names.push(...await read(fbPushNames(tok))); alive = names.length > 1; }
  if ((await hasSub()) === false) alive = false;   // 명단에 있어도 이 기기의 구독이 사라졌으면 그 번호로는 안 온다
  return { alive, names: [...new Set([...names, inspector])] };
}
function depsOf(inspector) {
  const stored = lsGet(LS_KEY);
  return {
    name: inspector, perm: Notification.permission, stored,
    look: () => look(inspector, stored),
    has: (n, t) => within(fbHasPushToken(n, t), LIM.read, '되읽기'),
    getTok: () => within(askToken(), LIM.issue, '번호 받기'),
    fresh: (dead) => within(freshToken(dead), LIM.fresh, '새 번호 받기'),
    save: (n, t) => within(fbSavePushToken(n, t), LIM.save, '적기'),
    remove: (n, t) => within(fbDeletePushToken(n, t), LIM.save, '옛 번호 지우기'),
    setStored: (t) => lsSet(LS_KEY, t),
  };
}
const keepWho = (r) => { if (r.names) lsSet(LS_WHO, JSON.stringify(r.names)); };
/** DB 출입증을 받는 중이면 잠깐 기다린다 — 앱을 열자마자 읽으면 거절당한다 */
function passReady() {
  const busy = (st) => st.state === 'login' || st.state === 'asking';
  if (!busy(dbPassState())) return Promise.resolve();
  let off = () => {};
  const done = new Promise((ok) => { off = onDbPass((st) => { if (!busy(st)) ok(); }); });
  return within(done, LIM.pass, '출입증').catch((e) => { console.warn('[push] 기다리다 그냥 이어 갑니다 —', e && e.message); }).finally(() => off());
}

//  ── 한 번에 하나 ─────────────────────────────────────────────
//   같은 화면에서는 줄을 세우고, 다른 창과는 브라우저 자물쇠로 가른다(둘이 같이 구독을 끊으면 서로의 새 번호를 죽인다)
let _tail = Promise.resolve();
function inLine(fn) {
  const p = _tail.then(fn);
  _tail = p.catch(() => { /* 앞 일의 실패는 그 일이 말했다 — 줄만 잇는다 */ });
  return p;
}
const LOCK = 'gm_push';
function alone(fn, wait) {
  const L = navigator.locks;
  if (!L || typeof L.request !== 'function') return inLine(fn);   // 오래된 브라우저 — 이 화면 안에서만 줄을 세운다
  let got = false;
  const run = (k) => { got = true; return k ? fn() : { action: 'busy' }; };   // busy = 다른 창이 하고 있다
  return inLine(() => L.request(LOCK, wait ? { signal: tmoSignal(LIM.issue) } : { ifAvailable: true }, run)
    .catch((e) => { if (got) throw e; console.warn('[push] 자물쇠를 못 얻어 그냥 합니다 —', e && e.message); return fn(); }));
}
const _subs = new Set();
/** 상태가 바뀌었을 수 있을 때 부른다(되살리기가 끝난 뒤) — 돌려줌 = 끊기 */
export function onPushChange(cb) { _subs.add(cb); return () => _subs.delete(cb); }

/** 되살리지 못한 까닭 한 줄 — activity_log(이미 쓰는 자리)에 type 'push'(cut = 정말 끊김, 없으면 확인을 못 했을 뿐). 같은 까닭은 하루 한 번. 서버가 받았을 때만 «남겼다» 로 친다 */
let _why = '';   // 지금 보내는 중인 까닭 — 신호가 없으면 보내기가 끝나지 않는다. 같은 줄을 또 쌓지 않는다
async function leaveWhy(r) {
  if (r.action !== 'fail' && !r.lost) { if (r.action === 'same' || r.action === 'renewed') lsSet(LS_WHY, ''); return; }
  const said = lsJson(LS_WHY) || {}, at = Date.now();
  if (_why === r.ko || (at >= said[r.ko] && at - said[r.ko] < PUSH_WHY_MS)) return;
  _why = r.ko;
  const dev = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent || '') ? '폰' : 'PC';
  try { if (await logActivity('push', { why: r.ko, cut: r.cut, dev, err: String(r.why || '').slice(0, 120) })) lsSet(LS_WHY, JSON.stringify({ ...(lsJson(LS_WHY) || {}), [r.ko]: at })); }
  finally { _why = ''; }
}

//  ── 화면이 부르는 것 ─────────────────────────────────────────
/** 현재 상태 — pushRefresh.pushStateOf 의 값 또는 'unsupported'. 켜 둔 기기는 구독과 서버 명단까지 보고 말한다 */
export async function pushState(inspector) {
  if (!(await pushSupported())) return 'unsupported';
  const stored = lsGet(LS_KEY), perm = Notification.permission;
  if (!stored || perm !== 'granted') return pushStateOf({ perm, stored });
  const sub = await hasSub();
  let alive = null;
  if (sub !== false && inspector) {
    try { alive = (await look(inspector, stored)).alive; } catch (e) { console.warn('[push] 서버 명단을 못 읽었어요 —', e && e.message); }
  }
  return pushStateOf({ perm, stored, sub, alive });
}

/**
 * 알림 켜기 — 권한을 묻고 서버에 등록한다(끊긴 것도 이 한 번으로 산다). 껐던 것·처음은 새 번호로, 켜 둔 적이 있으면 산 등록을 끊지 않는다(runPushEnable).
 * @returns {Promise<{ok:boolean, reason?:string}>}
 */
export async function enablePush(inspector) {
  if (!(await pushSupported())) return { ok: false, reason: '이 브라우저는 푸시를 지원하지 않습니다.' };
  let perm = Notification.permission;
  if (perm === 'default') perm = await Notification.requestPermission();
  if (perm !== 'granted') {
    return { ok: false, reason: perm === 'denied'
      ? '알림이 차단돼 있습니다. 브라우저 사이트 설정에서 알림을 허용한 뒤 다시 시도하세요.'
      : '알림 권한을 받지 못했습니다.' };
  }
  const was = pushWasOn();
  let r;
  try { r = await alone(async () => { const x = await runPushEnable(depsOf(inspector)); keepWho(x); return x; }, true); }
  catch (e) { r = { action: 'fail', ko: '알림을 켜지 못했어요', why: String((e && e.message) || e) }; }
  if (r.action === 'renewed' || r.action === 'same') { _last = { name: inspector, at: Date.now(), ok: true, perm }; lsSet(LS_WHY, ''); return { ok: true }; }
  _last = null;   // 신호가 돌아오면 6시간을 기다리지 않고 다시 볼 때 바로
  console.error('[push] 등록 실패', r.why);
  if (was) leaveWhy(r);
  return { ok: false, reason: `${r.ko}. 신호가 좋은 곳에서 다시 눌러 주세요.` };
}

/** 알림 끄기 — 서버에서 토큰을 지우고 이 기기 토큰도 폐기 */
export async function disablePush(inspector) {
  return alone(async () => {
    const token = lsGet(LS_KEY);
    if (token) {
      try { await within(Promise.all([...new Set([...(lsJson(LS_WHO) || []), inspector])].map((n) => fbDeletePushToken(n, token))), LIM.save, '지우기'); }
      catch (e) { console.warn('[push] 서버 토큰 삭제 실패', e); }
    }
    try { await within(deleteToken(getMessaging(app)), LIM.issue, '토큰 폐기'); } catch (e) { console.warn('[push] 토큰 폐기 실패', e); }
    try { await within(dropSub(), LIM.issue, '구독 끊기'); } catch (e) { console.warn('[push] 구독 끊기 실패', e); }   // 토큰 폐기가 막혀도(이미 죽은 번호는 거절된다) 구독은 끊는다 — 남으면 다시 켤 때 죽은 번호가 돌아온다
    lsSet(LS_KEY, ''); lsSet(LS_WHO, ''); lsSet(LS_WHY, '');
    return { ok: true };
  }, true);
}

let _last = null;      // 이 화면의 지난 확인 { name, at, ok, perm, peek } — 비면 다시 볼 때 바로 확인한다
let _running = null;   // 도는 중인 확인 { name, p } — 겹쳐 부르면 같은 것을 돌려준다
/**
 * 4.63-03 — 알림을 켜 둔 기기는 앱이 열릴 때(로그인 뒤 한 번) 토큰을 조용히 갱신해 다시 등록한다. 권한 창은 띄우지 않는다.
 *   서버 명단에서 지워진(죽은) 번호면 새 번호를 받는다. 실패는 콘솔과 활동 기록에 까닭을 남긴다(조용한 실패 금지) — 화면에는 아무것도 띄우지 않는다.
 */
export async function refreshPushIfOn(inspector) {
  if (_running && _running.name === inspector) return _running.p;
  const p = _refresh(inspector).finally(() => { if (_running && _running.p === p) _running = null; });
  _running = { name: inspector, p };
  return p;
}
async function _refresh(inspector) {
  let r;
  try {
    if (!inspector || !pushWasOn() || !(await pushSupported())) return { action: 'skip' };   // 켠 적 없는 기기 — 서버도 기록도 건드리지 않는다
    r = await alone(async () => { await passReady(); const x = await runPushRefresh(depsOf(inspector)); keepWho(x); return x; }, false);
  } catch (e) { r = { action: 'fail', ko: '알림을 확인하지 못했어요', why: String((e && e.message) || e) }; }
  if (r.action === 'fail') console.warn('[push] 토큰 갱신 못 했어요 —', r.why);
  _last = r.again ? null : { name: inspector, at: Date.now(), ok: r.action !== 'fail' && !r.lost, perm: Notification.permission };
  leaveWhy(r);   // 기다리지 않는다 — 신호가 없으면 끝나지 않아 다음 확인까지 막는다(실패는 활동 기록 쪽이 말한다)
  for (const cb of [..._subs]) { try { cb(r); } catch (e) { console.warn('[push] 상태 알림 오류', e); } }
  return r;
}
/**
 * 켜 둔 앱을 다시 볼 때 — 번호까지 보는 확인은 6시간에 한 번, 그사이에는 몇 분 간격으로 서버 명단의 내 칸 하나만 읽는다.
 *   지워졌으면(수집기가 죽은 번호를 지운다) 바로 되살린다. 못 읽었으면 손대지 않는다. 켠 적 없는 기기는 아무 일도 안 한다.
 */
export async function recheckPush(inspector, now = Date.now()) {
  const wait = { action: 'wait' };
  if (!inspector || !pushWasOn() || _running || !('Notification' in window)) return wait;
  const perm = Notification.permission, last = _last && _last.name === inspector ? _last : null;
  const sub = last && last.ok && perm === 'granted' && 'serviceWorker' in navigator ? await hasSub() : null;
  if (_running) return wait;
  const due = pushDue(last, now, perm, sub);
  if (!due) return wait;
  if (due === 'peek') {
    last.peek = now;
    try { if (await within(fbHasPushToken(inspector, lsGet(LS_KEY)), LIM.read, '내 칸 읽기')) return wait; }
    catch (e) { console.warn('[push] 내 칸을 못 읽었어요 —', e && e.message); return wait; }
  }
  return refreshPushIfOn(inspector);
}

/**
 * 5.44 — 사용 요청 결과 알림용 토큰. 막힌 화면 [사용 요청하기]가 알림 허락을 받은 뒤 부른다(허락 묻기는 useReq.askNotifyPerm 이 누름 안에서 먼저 한다).
 *   ⚠ push_tokens(검수사 폰 알림 명단)에는 적지 않는다 — 토큰은 요청 칸(use_req)에만 실린다. 우리 서비스워커(sw.js)를 그대로 쓴다.
 *   서비스워커가 아직 없으면(로그인 화면을 거치지 않은 경우) 여기서 등록한다. 이 브라우저가 못 하면 'unsupported'.
 */
export async function getReqPushToken() {
  if (!(await pushSupported())) return 'unsupported';
  let reg = await navigator.serviceWorker.getRegistration();
  if (!reg) reg = await navigator.serviceWorker.register((import.meta.env.BASE_URL || './') + 'sw.js');
  for (let i = 0; i < 40 && !reg.active; i++) await new Promise((r) => setTimeout(r, 250));   // 활성화를 많아야 10초 기다린다(부른 쪽이 15초 상한)
  if (!reg.active) throw new Error('서비스워커가 아직 준비되지 않았습니다');
  return getToken(getMessaging(app), { vapidKey: VAPID_KEY, serviceWorkerRegistration: reg });
}
