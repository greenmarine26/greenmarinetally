// 마지막 자리 한 칸(5.73) — 이 폰에만 «누가 · 어느 배 · 양하/선적 · 화면 · 호기 · 조 · 때»를 적고, 돌아왔을 때 이어서 열지를 판정한다. 실DB 에는 쓰지 않는다.
//   자동 로그아웃·앱 닫힘에서는 남고 손 [로그아웃]에서만 지운다. «돌아오기와 찾기» 새 화면을 켠 폰에서만 적는다(끄면 칸이 생기지 않는다).
import { isScreenOn } from './screenPick.js';
import { isSharedPc } from './sharedPc.js';
import { shiftAt, isNoShiftShip } from './workShift.js';

export const LAST_PLACE_KEY = 't1_lastPlace';
/** 조를 묻지 않는 일반 검수원(주야 없는 배 — 연태·일조, 조회만)이 이어서 여는 한도 — 마지막으로 만진 때부터. */
const SPAN12 = 12 * 3600000;
const kstDay = (ms) => new Date(Number(ms) + 9 * 3600000).toISOString().slice(0, 10);
/** 베이뷰가 배·모드마다 남기는 칸 — BayViewWork 와 이 파일이 같은 이름을 쓴다. */
export const bayLastKey = (voyageKey, mode) => `gm_bayview_last:${voyageKey}:${mode}`;
/** 켠 폰이고 공용 PC 가 아닌가 — 적고 읽는 문 하나. */
const usable = () => isScreenOn('find') && !isSharedPc();

/** 베이뷰 칸 — who 를 주면 그 사람이 남긴 자리만 돌려준다(같은 폰의 다음 사람에게 앞사람 베이를 보이지 않는다). */
export function readBayLast(voyageKey, mode, who) {
  try {
    const o = JSON.parse(localStorage.getItem(bayLastKey(voyageKey, mode)) || 'null');
    if (!o || typeof o !== 'object') return null;
    return who === undefined || o.by === who ? o : null;
  } catch (e) { return null; }
}

export function readLastPlace() {
  if (!usable()) return null;
  try {
    const o = JSON.parse(localStorage.getItem(LAST_PLACE_KEY) || 'null');
    return o && o.name && o.voyageKey ? o : null;
  } catch (e) { return null; }
}

let _shut = false;   // 손 로그아웃을 확인한 뒤 다음 로그인까지 적지 않는다(작별 인사 창 뒤의 배 화면이 다시 적지 않게)

/** 켠 폰에서만 적는다. 공용 PC 에는 남기지 않는다. 적었으면 true. */
export function writeLastPlace(p, now = Date.now()) {
  if (!p || !p.name || !p.voyageKey || !usable() || _shut) return false;
  try { localStorage.setItem(LAST_PLACE_KEY, JSON.stringify({ ...p, at: now })); return true; }
  catch (e) { console.warn('[마지막 자리] 이 폰에 남기지 못했습니다', e && e.name); return false; }
}

export function clearLastPlace() {
  try { localStorage.removeItem(LAST_PLACE_KEY); } catch (e) { console.warn('[마지막 자리] 지우지 못했습니다', e && e.name); }
}

/** 손 로그아웃 — 지우고, 다음 로그인까지 다시 적지 않는다. */
export function shutLastPlace() { _shut = true; clearLastPlace(); }
/** 이름이 확정됐다 — 다시 적을 수 있고, 다른 사람의 자리는 지운다. */
export function openLastPlace(name) {
  _shut = false;
  const p = readLastPlace();
  if (p && p.name !== name) clearLastPlace();
}
/** 화면이 꺼지거나 쫓겨날 때 — 때만 마지막으로 만진 때로 새로 적는다(뒤로 돌리지 않는다). */
export function touchLastPlace(at) {
  const p = readLastPlace();
  if (p) writeLastPlace(p, Math.max(Number(p.at) || 0, Number(at) || 0));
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
 * ctx: { on, shared, blocked, now, rolesReady, voyagesLoaded, inspectorsLoaded, hasVoyage(key), execOnly, exempt, choice, holderOf(key, equip, shift) }
 */
export function resumeVerdict(place, ctx = {}) {
  const no = (why) => ({ kind: 'none', why });
  if (!ctx.on) return no('off');
  if (ctx.shared) return no('shared');
  if (!place || !place.name || !place.voyageKey || !place.choice) return no('empty');
  if (ctx.blocked) return no('blocked');
  const now = Number(ctx.now) || 0, at = Number(place.at) || 0;
  if (!(at > 0) || at > now + 10 * 60000) return no('empty');       // 때를 모르거나 앞날이면 믿지 않는다
  if (!ctx.rolesReady || !ctx.voyagesLoaded || !ctx.inspectorsLoaded) return { kind: 'wait' };
  const cv = place.choice.voyageKey || '';                          // 작업 선박(보던 배와 다를 수 있다 — 수석)
  if (!ctx.hasVoyage(place.voyageKey) || (cv && !ctx.hasVoyage(cv))) return no('stored');
  const work = !ctx.execOnly && (place.choice.mode === 'work' || (place.choice.mode === 'view' && !!place.choice.offShift));
  const asksShift = work && !ctx.exempt && !!cv && !isNoShiftShip(null, cv);
  if (asksShift) {
    if (!(place.choice.shift === 'day' || place.choice.shift === 'night')) return { kind: 'shift', voyageKey: cv };
    if (shiftSpanKey(at) !== shiftSpanKey(now)) return { kind: 'shift', voyageKey: cv };
  } else if (ctx.exempt && !ctx.execOnly) {
    if (kstDay(at) !== kstDay(now)) return no('day');               // 수석·부수석·테스터·관리자·소유자 — 날짜가 바뀌면 역할부터 묻는다
  } else if (now - at > SPAN12) return no('old');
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
