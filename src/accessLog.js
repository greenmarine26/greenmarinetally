// 접근 오프로 막힌 이름의 접속시도와 콘앱 하루 첫 실행을 세는 기록 — 소유자 «🚪 접속 기록» 화면이 읽는다
//   검수사 2026-11-06 18:06 «접속시도가 많으면 사용하고픈 마음이 있다고 보고 열어줄지 말지 결정하는데 이용할려고 합니다.
//   콘앱도 사용빈도를 몰라 지속여부를 결정할려고 하는것입니다» · 18:07 «로그관리는 제 개인 메뉴에 넣어 주시기 바랍니다».
//   저장 구조 — access_log/{YYMMDD}/{pushKey} = { t:'denied'|'cone'|'coneVoy', n?:이름(denied 만), d:기기 구분 값, at, v?:판, k?:항차키·vsl?:선박명·pier?:'PNCT'|'PCTC'|''(coneVoy 만) }
//   5.07 — coneVoy = 콘앱이 «그 날 그 배» 를 연 한 번(기기마다 하루 한 번). 검수사 2026-11-16 «어떤선박에 콘앱 사용자가 몇명이었는지 동방과 PCTC구분» · «기존사용자를 카운트하고 신규도 따로».
//   기존/신규는 기록에 적지 않고 여기서 가른다 — 그 기기가 기록에 처음 나타난 날이 보는 날과 같으면 신규, 아니면 기존(기록에서 가장 이른 날부터 보이던 기기는 그 전부터 쓰던 것으로 보고 기존).
//   원칙 — fire-and-forget(기록이 안 돼도 화면·로그인 흐름을 막지 않는다) · 이름·비밀번호 값 외에 개인 정보를 적지 않는다.
//   접근 차단 방식(isStaffOff·자물쇠 화면)은 건드리지 않는다. 이 파일은 «센다»만 한다.
import { activityDayKey } from './activityLog.js';
import { OWNER_NAME } from './adminGuard.js';

//  집계에서 빼는 이름 — 검수사 2026-11-06 18:48 «접속횟수에서 클로드와 제꺼는 제외 해주시기 바랍니다»
export const ACCESS_SKIP_NAMES = [OWNER_NAME, '클로드'];
const SKIP_KEY = 'tallyAccessSkip';

const DEV_KEY = 'tallyAccessDev';

// ── 기기 구분 값 — 이 브라우저에 한 번 만든 임의 문자열(사람 이름과 무관). 저장소를 못 쓰면 이번 실행 동안만 같은 값 ──
let _memDev = '';
export function accessDeviceId() {
  try {
    let v = localStorage.getItem(DEV_KEY);
    if (!v) { v = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); localStorage.setItem(DEV_KEY, v); }
    return v;
  } catch (e) {
    if (!_memDev) _memDev = Math.random().toString(36).slice(2, 10);
    return _memDev;
  }
}

// ── firebase 지연 로드(순환 참조 방지 — activityLog.js 와 같은 방식) ──
let _fbPushAccess = null;
async function _push(dayKey, payload) {
  if (!_fbPushAccess) { const m = await import('./firebase.js'); _fbPushAccess = m.fbPushAccess; }
  return _fbPushAccess(dayKey, payload);
}

const _warnAt = {};
function _warnOnce(e) {
  const reason = String((e && e.message) || e || 'unknown');
  const now = Date.now();
  if (_warnAt[reason] && now - _warnAt[reason] < 60000) return;
  _warnAt[reason] = now;
  console.warn('[접속기록] 기록 실패(무해) —', reason);
}

// ── 막힌 이름으로 로그인을 시도한 한 번을 센다 — 호출은 handleSelectInspector 의 접근 오프 갈래 한 곳 ──
export function logDeniedAttempt(name) {
  const n = String(name || '').trim();
  if (!n) return;
  try {
    const at = Date.now();
    _push(activityDayKey(at), { t: 'denied', n, d: accessDeviceId(), at }).catch(_warnOnce);
  } catch (e) { _warnOnce(e); }
}

// ── 소유자·클로드가 로그인한 기기는 «내 기기» — 이 브라우저는 앞으로 콘앱 실행을 기록하지 않고(같은 주소의 저장소를 콘앱도 읽는다),
//    한 번 skip 줄을 남겨 이미 쌓인 이 기기 기록도 요약에서 뺀다. 로그인 지점(handleSelectInspector)이 이름을 넘긴다 ──
/** 검수사·클로드 기기로 적힌 기기인가(5.58-04 막힌 폰 저절로 알리기에서 뺀다) */
export function isSkipDevice() { try { return localStorage.getItem(SKIP_KEY) === '1'; } catch (e) { return false; } }
export function markSkipDevice(name) {
  if (!ACCESS_SKIP_NAMES.includes(String(name || '').trim())) return;
  try {
    if (localStorage.getItem(SKIP_KEY) === '1') return;
    localStorage.setItem(SKIP_KEY, '1');
  } catch (e) { /* 저장소를 못 쓰면 매번 한 줄 — 요약은 같은 기기를 한 번으로 센다 */ }
  try { _push(activityDayKey(Date.now()), { t: 'skip', n: String(name).trim(), d: accessDeviceId(), at: Date.now() }).catch(_warnOnce); } catch (e) { _warnOnce(e); }
}

// ── 순수 요약 — rows 는 fbGetAccessLog 가 돌려준 {t,n,d,at,day} 배열. 화면과 연막검사가 같이 쓴다 ──
//   denied: 이름마다 총 횟수 · 시도한 날 수 · 처음/마지막 시각 · 기기 수 (많은 순 → 마지막 시도가 늦은 순)
//   cone: 날짜마다 실행한 기기 수 · 기간 전체 기기 수 · 기기마다 쓴 날 수의 분포(1일/2~3일/4일 이상)
export function summarizeAccess(rows) {
  const denied = {};
  const coneDays = {};
  const coneDev = {};
  const firstDay = {};      // 5.07: 기기 → 기록에 처음 나타난 날(cone·coneVoy 줄)
  const voyDays = {};       // 5.07: 날 → 항차키 → { key, vsl, pier, devs:Set }
  let baseDay = '';         // 5.07: 콘앱 기록이 있는 가장 이른 날 — 이 날 처음 보인 기기는 «그 전부터 쓰던 기기»로 본다
  rows = Array.isArray(rows) ? rows : [];   // 못 읽었거나 모양이 다르면 빈 기록으로 본다
  const skipDev = new Set(rows.filter((r) => r && r.t === 'skip' && r.d).map((r) => r.d));   // 소유자·클로드 기기
  for (const r of rows) {
    if (!r || typeof r !== 'object') continue;
    if (r.d && skipDev.has(r.d)) continue;   // 내 기기에서 나온 줄은 전부 뺀다
    if (r.t === 'denied' && r.n) {
      if (ACCESS_SKIP_NAMES.includes(r.n)) continue;
      const o = denied[r.n] || (denied[r.n] = { name: r.n, total: 0, days: new Set(), devs: new Set(), first: 0, last: 0 });
      o.total += 1;
      if (r.day) o.days.add(r.day);
      if (r.d) o.devs.add(r.d);
      const at = Number(r.at) || 0;
      if (at && (!o.first || at < o.first)) o.first = at;
      if (at > o.last) o.last = at;
    } else if (r.t === 'cone' && r.d) {
      const day = r.day || '';
      (coneDays[day] || (coneDays[day] = new Set())).add(r.d);
      (coneDev[r.d] || (coneDev[r.d] = new Set())).add(day);
      if (day && (!baseDay || day < baseDay)) baseDay = day;
    }
    if ((r.t === 'cone' || r.t === 'coneVoy') && r.d && r.day && (!firstDay[r.d] || r.day < firstDay[r.d])) firstDay[r.d] = r.day;
    if (r.t === 'coneVoy' && r.d && r.k && r.day) {
      const dv = voyDays[r.day] || (voyDays[r.day] = {});
      const o = dv[r.k] || (dv[r.k] = { key: String(r.k), vsl: '', pier: '', devs: new Set() });
      if (r.vsl && !o.vsl) o.vsl = String(r.vsl);
      if (r.pier && !o.pier) o.pier = String(r.pier);
      o.devs.add(r.d);
    }
  }
  // 5.07 — 그 날 그 기기가 신규인가. 처음 나타난 날이 그 날이고, 그 날이 기록 첫날이 아닐 때만 신규.
  const isNewDev = (d, day) => !!baseDay && day > baseDay && firstDay[d] === day;
  const deniedList = Object.values(denied)
    .map((o) => ({ name: o.name, total: o.total, dayCount: o.days.size, devCount: o.devs.size, first: o.first, last: o.last }))
    .sort((a, b) => b.total - a.total || b.last - a.last);
  const coneByDay = Object.keys(coneDays).sort().map((day) => {
    const fresh = [...coneDays[day]].filter((d) => isNewDev(d, day)).length;
    return { day, devices: coneDays[day].size, fresh, back: coneDays[day].size - fresh };   // fresh=신규 · back=기존
  });
  // 5.07 — 날마다 «동방 · PCTC · 구분 불가» 로 나눈 선박별 기기 수(기존·신규 따로). 부두 칸 합은 기기를 한 번씩만 센다(두 부두의 배를 다 연 기기는 양쪽에 한 번씩).
  const pierOrder = { PNCT: 0, PCTC: 1 };
  const voyByDay = Object.keys(voyDays).sort().reverse().map((day) => {
    const ships = Object.values(voyDays[day]).map((o) => {
      const fresh = [...o.devs].filter((d) => isNewDev(d, day)).length;
      return { key: o.key, vsl: o.vsl || o.key.split('_')[0], pier: o.pier === 'PNCT' || o.pier === 'PCTC' ? o.pier : '', devices: o.devs.size, fresh, back: o.devs.size - fresh };
    }).sort((a, b) => (pierOrder[a.pier] ?? 2) - (pierOrder[b.pier] ?? 2) || b.devices - a.devices || a.key.localeCompare(b.key));
    const piers = ['PNCT', 'PCTC', ''].map((pier) => {
      const set = new Set();
      for (const o of Object.values(voyDays[day])) if ((o.pier === 'PNCT' || o.pier === 'PCTC' ? o.pier : '') === pier) o.devs.forEach((d) => set.add(d));
      const fresh = [...set].filter((d) => isNewDev(d, day)).length;
      return { pier, devices: set.size, fresh, back: set.size - fresh, ships: ships.filter((x) => x.pier === pier) };
    }).filter((g) => g.devices > 0);
    return { day, piers };
  });
  const useDays = Object.values(coneDev).map((s) => s.size);
  return {
    denied: deniedList,
    deniedTotal: deniedList.reduce((a, o) => a + o.total, 0),
    coneByDay,
    voyByDay,
    coneDevices: useDays.length,
    coneOnce: useDays.filter((n) => n === 1).length,
    coneFew: useDays.filter((n) => n >= 2 && n <= 3).length,
    coneMany: useDays.filter((n) => n >= 4).length,
  };
}

// 5.07 — 부두 칸 이름. 콘앱이 목록을 그릴 때 정한 값(PNCT=동방 · PCTC)을 그대로 말로 바꾼다.
export const conePierLabel = (p) => (p === 'PNCT' ? '동방' : p === 'PCTC' ? 'PCTC' : '부두 구분 불가');

// 5.08 — 다운로드 사용량 요약. rows 는 fbGetAccessLog 가 돌려준 줄 중 t:'usage' 만 쓴다(소유자·«클로드» 도 빼지 않고 따로 보인다).
//   kind: collector(수집기 — 그날 합계를 수집기가 직접 올림) · cone(콘앱 기기) · owner · claude · tally(그 밖의 검수원·로그인 전)
export function summarizeUsage(rows) {
  const days = {};
  for (const r of Array.isArray(rows) ? rows : []) {
    if (!r || r.t !== 'usage' || !r.day) continue;
    const b = Number(r.b) || 0;
    if (b <= 0) continue;
    const kind = r.k === 'collector' ? 'collector' : r.k === 'cone' ? 'cone'
      : (r.n === OWNER_NAME ? 'owner' : r.n === '클로드' ? 'claude' : 'tally');
    const who = kind === 'collector' ? '수집기' : kind === 'cone' ? `콘앱 기기 ${String(r.d || '').slice(0, 4)}` : (r.n || '로그인 전(이름 없음)');
    const d = days[r.day] || (days[r.day] = { day: r.day, total: 0, kinds: {}, who: {} });
    d.total += b;
    const k = d.kinds[kind] || (d.kinds[kind] = { bytes: 0, devs: new Set() });
    k.bytes += b; if (r.d) k.devs.add(r.d);
    const w = d.who[who] || (d.who[who] = { who, kind, bytes: 0, devs: new Set() });
    w.bytes += b; if (r.d) w.devs.add(r.d);
  }
  const order = ['collector', 'tally', 'owner', 'claude', 'cone'];
  return Object.values(days).sort((a, b) => (a.day < b.day ? 1 : -1)).map((d) => ({
    day: d.day,
    total: d.total,
    kinds: order.filter((k) => d.kinds[k]).map((k) => ({ kind: k, bytes: d.kinds[k].bytes, devices: d.kinds[k].devs.size })),
    top: Object.values(d.who).sort((a, b) => b.bytes - a.bytes).slice(0, 10).map((w) => ({ who: w.who, kind: w.kind, bytes: w.bytes, devices: w.devs.size })),
  }));
}
export const usageKindLabel = (k) => ({ collector: '수집기', tally: '검수원(검수앱)', owner: '소유자', claude: '«클로드»', cone: '콘앱' }[k] || k);
export const fmtBytes = (b) => (b >= 1073741824 ? `${(b / 1073741824).toFixed(2)} GB` : `${(b / 1048576).toFixed(1)} MB`);
