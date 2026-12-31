// 마지막 자리 한 칸(5.73) — 이 폰에만 «누가 · 어느 배 · 양하/선적 · 화면 · 호기 · 조 · 때»를 적고, 돌아왔을 때 이어서 열지를 판정한다. 실DB 에는 쓰지 않는다.
//   자동 로그아웃·앱 닫힘에서는 남고 손 [로그아웃]에서만 지운다. «돌아오기와 찾기» 새 화면을 켠 폰에서만 적는다(끄면 칸이 생기지 않는다).
import { isScreenOn } from './screenPick.js';
import { isSharedPc } from './sharedPc.js';
import { shiftAt, isNoShiftShip } from './workShift.js';

export const LAST_PLACE_KEY = 't1_lastPlace';
/** 주야 없는 배(연태·일조)를 이어서 여는 한도 — 누구나 마지막으로 만진 때부터. */
const SPAN12 = 12 * 3600000;
const HOUR = 3600000;
/** 베이뷰가 배·모드마다 남기는 칸 — BayViewWork 와 이 파일이 같은 이름을 쓴다. */
export const bayLastKey = (voyageKey, mode) => `gm_bayview_last:${voyageKey}:${mode}`;
//  공용 PC — 사람마다 따로 적되 이름은 어디에도 남기지 않는다(이 기기의 무작위 글과 이름을 섞은 짧은 표). 읽는 문은 _who: 비밀번호가 맞은 뒤에만 선다.
const SHARED_SPOT = 't1_lp:';
const CHIEF_SHARED = 't1_cs:';
const CHIEF_KEY = 't1_chiefSpot';
const STALE = 36 * 3600000;
let _who = '';
export function placeTag(name) {
  let salt = '';
  try {
    salt = localStorage.getItem('t1_lp_salt') || '';
    if (!salt) { salt = Math.random().toString(36).slice(2, 10); localStorage.setItem('t1_lp_salt', salt); }
  } catch (e) { /* 저장소 없음 — 적을 곳도 없다 */ }
  let a = 0x811c9dc5, b = 0x1000193;
  for (const c of `${salt}|${name}`) { a = Math.imul(a ^ c.codePointAt(0), 0x01000193) >>> 0; b = Math.imul(b + c.codePointAt(0), 0x85ebca6b) >>> 0; }
  return a.toString(36) + b.toString(36);
}
//  교대 받음 «본 표시»(App, 4.85) — 개인 폰은 gm_relieved_seen_{이름} 그대로. 공용 PC 는 이름 대신 꼬리표 칸에 두어 닫거나 로그아웃한 뒤에도 기억한다.
const SEEN_NAMED = 'gm_relieved_seen_';
const SEEN_TAG = 't1_rs:';   // 값 «교대 때:적은 때»
const SEEN_KEEP = 24 * 3600000;
const seenTag = (name) => { const t = placeTag(name); return localStorage.getItem('t1_lp_salt') ? SEEN_TAG + t : ''; };   // 무작위 글을 못 남기면 꼬리표를 만들지 않는다(이 화면 동안만 기억)
const seenAt = (key) => Number(String(localStorage.getItem(key) || '').split(':')[0]) || 0;
function putSeen(name, at, now) { const k = seenTag(name); if (k && at > seenAt(k)) localStorage.setItem(k, `${at}:${now}`); }
/** 공용 PC — 이름이 든 칸을 꼬리표 칸으로 옮긴 뒤 지우고, 적은 지 24시간 지난 꼬리표 칸을 지운다(개인 폰은 아무것도 안 함) */
export function sweepRelievedSeen(now = Date.now()) {
  if (!isSharedPc()) return;
  for (const s of ['localStorage', 'sessionStorage']) {
    try {
      for (const k of Object.keys(globalThis[s])) if (k.startsWith(SEEN_NAMED)) {
        try { putSeen(k.slice(SEEN_NAMED.length), Number(globalThis[s].getItem(k)) || 0, now); } catch (e) { console.warn('[공용 PC] 교대 표시를 옮기지 못함', e && e.name); }
        globalThis[s].removeItem(k);
      }
    } catch (e) { console.warn('[공용 PC] 교대 표시 칸을 못 지웠습니다', e && e.name); }
  }
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith(SEEN_TAG) && !(now - Number(String(localStorage.getItem(k)).split(':')[1]) < SEEN_KEEP)) localStorage.removeItem(k);
  } catch (e) { console.warn('[공용 PC] 옛 교대 표시를 못 지웠습니다', e && e.name); }
}
/** 저장소를 못 쓰면 던진다(부른 쪽이 화면 기억으로 버틴다) */
export function readRelievedSeen(name) {
  if (!isSharedPc()) return Number(localStorage.getItem(SEEN_NAMED + name)) || 0;
  sweepRelievedSeen();
  const k = seenTag(name);
  return k ? seenAt(k) : 0;
}
export function writeRelievedSeen(name, at, now = Date.now()) {
  if (!isSharedPc()) localStorage.setItem(SEEN_NAMED + name, String(at));
  else putSeen(name, at, now);
}
export function setPlaceWho(name) {
  _who = name || '';
  try { if (_who && isScreenOn('find')) sessionStorage.setItem('t1_lp_who', placeTag(_who)); else sessionStorage.removeItem('t1_lp_who'); } catch (e) { /* 탭 저장소 없음 */ }
}
/** 새 판이 스스로 새로 고친 탭 — 앞서 비밀번호를 거친 그 사람일 때만 다시 세운다. */
export function restorePlaceWho(name) {
  try { if (name && sessionStorage.getItem('t1_lp_who') === placeTag(name)) _who = name; } catch (e) { /* 탭 저장소 없음 */ }
  return !!name && _who === name;
}
/** 켠 폰이고, 공용 PC 면 비밀번호를 거친 그 사람인가 — 적고 읽는 문 하나. */
export const spotUsable = (name) => isScreenOn('find') && (!isSharedPc() || (!!_who && (name === undefined || _who === name)));
/** 이름별 칸 — 개인 폰은 주어진 칸 하나, 공용 PC 는 접두사 + 표. 읽을 수 없으면 null. */
export function ownSlot(kind, name) {
  if (!isSharedPc()) return { key: CHIEF_KEY, by: name };
  return _who && _who === name ? { key: (kind === 'chief' ? CHIEF_SHARED : SHARED_SPOT) + placeTag(name), by: placeTag(name) } : null;
}
function prune(now) {
  try {
    const old = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!(k.startsWith(SHARED_SPOT) || k.startsWith(CHIEF_SHARED) || (k.startsWith('gm_bayview_last:') && k.includes('#')))) continue;
      let at = 0;
      try { at = Number(JSON.parse(localStorage.getItem(k)).at) || 0; } catch (e) { /* 깨진 칸은 지운다 */ }
      if (now - at > STALE) old.push(k);
    }
    old.forEach((k) => localStorage.removeItem(k));
  } catch (e) { console.warn('[마지막 자리] 옛 칸을 못 지웠습니다', e && e.name); }
}
const parse = (key) => { try { const o = JSON.parse(localStorage.getItem(key) || 'null'); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } };
const bayOwnKey = (voyageKey, mode) => `${bayLastKey(voyageKey, mode)}#${placeTag(_who)}`;

/** 베이뷰 칸 — who 를 주면 그 사람이 남긴 자리만 돌려준다(같은 폰의 다음 사람에게 앞사람 베이를 보이지 않는다). */
export function readBayLast(voyageKey, mode, who) {
  if (isSharedPc()) {
    const o = _who ? parse(bayOwnKey(voyageKey, mode)) : null;
    if (!o || o.by !== placeTag(_who)) return null;
    return who === undefined || who === _who ? { ...o, by: _who } : null;
  }
  try {
    const o = JSON.parse(localStorage.getItem(bayLastKey(voyageKey, mode)) || 'null');
    if (!o || typeof o !== 'object') return null;
    return who === undefined || o.by === who ? o : null;
  } catch (e) { return null; }
}

/** 베이뷰가 이어 쓰는 자리 — 개인 폰은 그 배·모드의 칸 그대로, 공용 PC 는 내 칸. */
export const readBaySpot = (voyageKey, mode) => (isSharedPc() ? readBayLast(voyageKey, mode) : parse(bayLastKey(voyageKey, mode)));
export function writeBaySpot(voyageKey, mode, v, now = Date.now()) {
  if (isSharedPc() && (!_who || v.by !== _who)) return;
  try {
    if (!isSharedPc()) { localStorage.setItem(bayLastKey(voyageKey, mode), JSON.stringify(v)); return; }
    prune(now);
    localStorage.setItem(bayOwnKey(voyageKey, mode), JSON.stringify({ ...v, by: placeTag(_who), at: v.at || now }));
  } catch (e) { /* 저장소 없음 — 다음에 다시 묻는다 */ }
}

export function readLastPlace() {
  if (!spotUsable()) return null;
  if (isSharedPc()) {
    const o = parse(SHARED_SPOT + placeTag(_who));
    return o && o.voyageKey ? { ...o, name: _who } : null;
  }
  try {
    const o = JSON.parse(localStorage.getItem(LAST_PLACE_KEY) || 'null');
    return o && o.name && o.voyageKey ? o : null;
  } catch (e) { return null; }
}

let _shut = false;   // 손 로그아웃을 확인한 뒤 다음 로그인까지 적지 않는다(작별 인사 창 뒤의 배 화면이 다시 적지 않게)
export const isPlaceShut = () => _shut;   // 수석 자리(chiefSpot)도 로그아웃 뒤에는 적지 않는다

/** 켠 폰에서만 적는다. 공용 PC 에는 남기지 않는다. 적었으면 true. seen = 배 화면에서 자리를 적은 때(조를 견주는 때) — at 과 다를 때만 남긴다(갓 적은 칸은 앞 판과 글자까지 같다). */
export function writeLastPlace(p, now = Date.now(), seen = now) {
  if (!p || !p.name || !p.voyageKey || !spotUsable(p.name) || _shut) return false;
  try {
    const { seen: _old, ...rec } = { ...p, at: now };
    if (seen !== now) rec.seen = seen;
    if (!isSharedPc()) { localStorage.setItem(LAST_PLACE_KEY, JSON.stringify(rec)); return true; }
    prune(now);
    const { name, at: _at, ...rest } = rec;
    localStorage.setItem(SHARED_SPOT + placeTag(name), JSON.stringify({ ...rest, by: placeTag(name), at: now }));
    return true;
  }
  catch (e) { console.warn('[마지막 자리] 이 폰에 남기지 못했습니다', e && e.name); return false; }
}

//  개인 칸을 지운다. 새 화면을 끈 기기면 공용 이름별 칸도 모두 지운다.
export function clearLastPlace() {
  try {
    localStorage.removeItem(LAST_PLACE_KEY); localStorage.removeItem(CHIEF_KEY);
    if (!isScreenOn('find')) for (let i = (localStorage.length || 0) - 1; i >= 0; i--) { const k = localStorage.key(i); if (k.startsWith(SHARED_SPOT) || k.startsWith(CHIEF_SHARED)) localStorage.removeItem(k); }
  } catch (e) { console.warn('[마지막 자리] 지우지 못했습니다', e && e.name); }
}

/** 손 로그아웃 — 지우고, 다음 로그인까지 다시 적지 않는다. */
export function shutLastPlace(name) {
  _shut = true; clearLastPlace();
  if (!isSharedPc() || !name || !isScreenOn('find')) return;   // 끈 기기의 이름별 칸은 clearLastPlace 가 이미 지웠다
  try {   // 그 사람 칸만
    const tag = placeTag(name);
    for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k === SHARED_SPOT + tag || k === CHIEF_SHARED + tag || (k.startsWith('gm_bayview_last:') && k.endsWith(`#${tag}`))) localStorage.removeItem(k); }
  } catch (e) { console.warn('[마지막 자리] 지우지 못했습니다', e && e.name); }
  setPlaceWho('');
}
/** 이름이 확정됐다 — 다시 적을 수 있고, 다른 사람의 자리는 지운다. */
export function openLastPlace(name) {
  _shut = false;
  if (_who && _who !== name) setPlaceWho('');
  const p = readLastPlace();
  if (p && p.name !== name) clearLastPlace();
}
/** 화면이 꺼지거나 쫓겨날 때 — 때만 마지막으로 만진 때로 새로 적는다(뒤로 돌리지 않는다). seen 은 밀지 않는다(교대 뒤에 만졌다고 조가 바뀌어 보이지 않게). */
export function touchLastPlace(at) {
  const p = readLastPlace();
  if (p) writeLastPlace(p, Math.max(Number(p.at) || 0, Number(at) || 0), p.seen || p.at);
}
export const placeHash = (p) => `#/voyage/${encodeURIComponent(p.voyageKey)}${p.mode ? `/${p.mode}` : ''}`;

/** 그 시각이 든 조 하나의 이름표 «2026-12-24 night» — 야간은 시작한 날로 센다. 자정을 넘겨도 같은 야간조면 같고, 다음 날 같은 조는 다르다. */
export function shiftSpanKey(ms) {
  const sh = shiftAt(ms), k = new Date(Number(ms) + 9 * 3600000);
  if (sh === 'night' && k.getUTCHours() * 60 + k.getUTCMinutes() < 390) k.setUTCDate(k.getUTCDate() - 1);
  return `${k.toISOString().slice(0, 10)} ${sh}`;
}

/**
 * 이어서 열기 판정 하나(순수). kind 는 none · wait · shift · view · held · go.
 * ctx: { on, shared, blocked, now, rolesReady, voyagesLoaded, inspectorsLoaded, hasVoyage(key), execOnly, exempt, live, reg, choice, holderOf(key, equip, shift) }
 */
export function resumeVerdict(place, ctx = {}) {
  const no = (why) => ({ kind: 'none', why });
  if (!ctx.on) return no('off');
  if (ctx.shared && !ctx.pwOk) return no('shared');   // 공용 PC 는 비밀번호를 거친 뒤에만
  if (!place || !place.name || !place.voyageKey || !place.choice) return no('empty');
  if (ctx.blocked) return no('blocked');
  const now = Number(ctx.now) || 0, at = Number(place.at) || 0;
  if (!(at > 0) || at > now + 10 * 60000) return no('empty');       // 때를 모르거나 앞날이면 믿지 않는다
  if (!ctx.rolesReady || !ctx.voyagesLoaded || !ctx.inspectorsLoaded) return { kind: 'wait' };
  const cv = place.choice.voyageKey || '';                          // 작업 선박(보던 배와 다를 수 있다 — 수석)
  if (!ctx.hasVoyage(place.voyageKey) || (cv && !ctx.hasVoyage(cv))) return no('stored');
  const work = !ctx.execOnly && (place.choice.mode === 'work' || (place.choice.mode === 'view' && !!place.choice.offShift));
  const asksShift = work && !ctx.exempt && !!cv;                    // 조를 골라야 하는 사람 — 조가 바뀌면 조부터 묻는다
  if (isNoShiftShip(null, cv || place.voyageKey)) {                 // 조회만·관리자는 작업 선박이 비어 있어 보던 배로 본다
    if (now - at > SPAN12) return no('old');
  } else {
    //  조가 있는 배는 누구나 같은 조 안에서만. 고른 조가 있는 작업자는 그 조가 지금 조여야 한다(조가 끝난 뒤 06:35 에 만진 것까지 거른다).
    const picked = place.choice.shift === 'day' || place.choice.shift === 'night' ? place.choice.shift : '';
    //  조를 고르지 않는 사람·자리(조를 안 묻는 사람 전부, 그리고 조회만)는 고른 조를 보지 않고 자리를 적은 때(seen)로만 본다.
    //  그때가 조가 바뀐 뒤 한 시간 안이고 지금은 바뀐 지 한 시간이 넘었으면 앞 조의 자리다(교대 뒤 잠깐 더 본 것). 지금도 그 한 시간 안이면 같은 조다.
    //  그 한 시간 안에 이 조의 호기를 고르거나(작업자 · 고른 조가 지금 조) 등록한 사람(ctx.reg)은 앞 조를 더 본 것이 아니라 이 조를 시작한 것이다.
    //  live(새 판 뒤 자동 재로그인)는 하던 중이라 조를 안 묻는 사람의, 새로 고치기 직전(at) 한 시간 안 자리를 잇는다.
    const seen = Number(place.seen) || at;
    const free = ctx.exempt || place.choice.mode !== 'work';
    const justTurned = (t) => shiftAt(t - HOUR) !== shiftAt(t);       // 조가 바뀐 뒤 한 시간 안
    const started = !!ctx.reg || (place.choice.mode === 'work' && picked === shiftAt(now));
    const lingering = free && !started && justTurned(seen) && !(justTurned(now) && shiftSpanKey(seen) === shiftSpanKey(now));
    const turned = !(ctx.live && ctx.exempt && now - at <= HOUR) && (shiftSpanKey(lingering ? seen - HOUR : seen) !== shiftSpanKey(now)
      || (!free && !!picked && picked !== shiftAt(now)));
    if (asksShift && (turned || !picked)) return { kind: 'shift', voyageKey: cv };
    if (turned) return no('span');
  }
  const choice = ctx.choice;                                        // 부른 쪽이 choiceForResume 로 만든 것(근무시간 밖이면 이미 조회만이다)
  if (!choice || choice.mode === 'view') return { kind: 'view', choice: choice || { mode: 'view' }, offShift: !!(choice && choice.offShift) };
  if (choice.mode === 'work' && choice.equip) {
    const holder = ctx.holderOf(choice.voyageKey, choice.equip, choice.shift || '');
    if (holder) return { kind: 'held', holder, equip: choice.equip, choice: { ...choice, equip: '', kept: undefined } };
  }
  return { kind: 'go', choice };
}

/** «21:14» — 오늘이 아니면 «12/24 21:14». */
export function seenText(at, now = Date.now()) {
  if (!at) return '';
  const d = new Date(at), n = new Date(now);
  const t = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return d.toDateString() === n.toDateString() ? t : `${d.getMonth() + 1}/${d.getDate()} ${t}`;
}
