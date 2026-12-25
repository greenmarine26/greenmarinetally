// 관리앱 집계 한 벌(순수 함수) — «출입» 콘앱 기기 칩·급할 때 막힌 기기, «활동» 한 일·누가 썼나·몇 시에 쓰나·선박별 인원·한 사람 기록, «비용» Firebase 받은 양 막대. 화면과 연막검사가 같이 쓴다
//   5.43 — 검수사 2026-12-07 00:10 «콘앱에서 많이 연배를 보여주는게 아니고 콘앱도 검수앱 사용자의 누가 썼나처럼 보여줘야 합니다.그리고 선박별인원을 표기 합니다.» ·
//          23:56 «콘앱도 지금 관리처럼 해주시고». 읽기는 화면이 탭을 열 때 한 번(구독 없음) — 여기는 받은 줄을 세기만 한다.
//   ⚠ React·firebase 를 부르지 않는다. 날 열쇠는 activity_log·access_log 와 같은 activityDayKey(YYMMDD).
import { activityDayKey, actOfHist, WORK_GAP_MS } from './activityLog.js';
import { coneDevShort } from './useReq.js';
import { fmtConeDev } from './coneAllow.js';

export const OWNER_LOG_DAYS = 30;   // 콘앱 기기 «최근 30일 쓴 날»
export const OWNER_ACT_DAYS = 7;    // 활동 «누가 썼나» 7일
export const CONE_GRID_MAX = 10;    // 콘앱 칸표는 많이 쓴 10대까지

/** 오늘부터 거꾸로 n 날의 열쇠(YYMMDD) — [오늘, 어제, …] */
export function ownerDayKeys(n, now = Date.now()) {
  return Array.from({ length: Math.max(0, n) }, (_, i) => activityDayKey(now - i * 86400000));
}
/** «12-04» */
export const fmtDayMD = (k) => `${String(k).slice(2, 4)}-${String(k).slice(4, 6)}`;
/** «04일» */
export const fmtDayD = (k) => `${String(k).slice(4, 6)}일`;
/** «26-10-22» (퇴사한 날) */
export function fmtYMD(at) {
  const t = Number(at) || 0;
  if (!t) return '';
  const d = new Date(t); const p = (x) => String(x).padStart(2, '0');
  return `${p(d.getFullYear() % 100)}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export function fmtHM(at) {
  const d = new Date(Number(at) || 0); const p = (x) => String(x).padStart(2, '0');
  return `${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** 쓴 날 수 → 칩 진하기(그림의 세 단 — 8일 이상 · 5~7일 · 4일 이하) */
export function coneDaysTone(days) {
  return days >= 8 ? 'hi' : days >= 5 ? 'mid' : 'lo';
}
/** 칸 숫자 → 칸 진하기(그림의 세 단 — 15 이상 · 4~14 · 1~3 · 0 은 빈 칸) */
export function cellTone(n) {
  return n >= 15 ? 'hi' : n >= 4 ? 'mid' : n > 0 ? 'lo' : 'none';
}

//  내 기기(소유자·클로드 — t:'skip' 줄을 남긴 기기) — 콘앱 집계에서 뺀다(접속 기록 summarizeAccess 와 같은 규칙)
export function skipDevices(rows) {
  return new Set((Array.isArray(rows) ? rows : []).filter((r) => r && r.t === 'skip' && r.d).map((r) => r.d));
}
const isConeRow = (r) => r && (r.t === 'cone' || r.t === 'coneVoy') && r.d && r.day;
const coneVslOf = (r) => String(r.vsl || String(r.k || '').split('_')[0] || '').trim();

/**
 * 콘앱 기기 판 — 허가 목록(cone_allow)과 최근 30일 접속 기록(access_log 줄)을 맞댄다.
 *   allowed — 열린 기기마다 { dev, short(앞 넉 자 대문자), days(쓴 날 수), last(마지막 날 YYMMDD), at·how·by(허가), ships:[{vsl, days}](주로 연 배 · 날 많은 순 셋), tone }
 *             쓴 날 많은 순 → 마지막 날 늦은 순 → 허가 늦은 순
 *   blocked — 기록에는 있는데 허가가 없는 기기(내 기기 제외) — 쓴 날 많은 순 → 마지막 날 늦은 순 (급할 때 직접 열기)
 *   opt.days = 셀 날 열쇠(주면 그 날만 · 기본은 받은 줄 전부)
 */
export function coneDevBoard(allowMap, rows, opt) {
  const o = opt || {};
  const map = allowMap && typeof allowMap === 'object' ? allowMap : {};
  const list = Array.isArray(rows) ? rows : [];
  const want = Array.isArray(o.days) ? new Set(o.days) : null;
  const skip = skipDevices(list);
  const days = {};
  const ships = {};
  for (const r of list) {
    if (!isConeRow(r) || skip.has(r.d) || (want && !want.has(String(r.day)))) continue;
    (days[r.d] || (days[r.d] = new Set())).add(String(r.day));
    if (r.t === 'coneVoy') {
      const v = coneVslOf(r);
      if (v) { const s = ships[r.d] || (ships[r.d] = {}); (s[v] || (s[v] = new Set())).add(String(r.day)); }
    }
  }
  const lastOf = (d) => (days[d] ? [...days[d]].sort().pop() : '');
  const shipsOf = (d) => Object.entries(ships[d] || {}).map(([vsl, s]) => ({ vsl, days: s.size })).sort((a, b) => b.days - a.days || a.vsl.localeCompare(b.vsl)).slice(0, 3);
  const row = (dev) => {
    const n = days[dev] ? days[dev].size : 0;
    return { dev, short: coneDevShort(dev), full: fmtConeDev(dev), days: n, last: lastOf(dev), ships: shipsOf(dev), tone: coneDaysTone(n) };
  };
  const allowed = Object.keys(map)
    .filter((dev) => map[dev] && typeof map[dev] === 'object')
    .map((dev) => ({ ...row(dev), at: Number(map[dev].at) || 0, how: String(map[dev].how || ''), by: String(map[dev].by || '') }))
    .sort((a, b) => b.days - a.days || (a.last < b.last ? 1 : a.last > b.last ? -1 : 0) || b.at - a.at || (a.dev < b.dev ? -1 : 1));
  const blocked = Object.keys(days)
    .filter((dev) => !(map[dev] && typeof map[dev] === 'object'))
    .map(row)
    .sort((a, b) => b.days - a.days || (a.last < b.last ? 1 : a.last > b.last ? -1 : 0) || (a.dev < b.dev ? -1 : 1));
  return { allowed, blocked };
}

//  항차 → 배 이름(코드) — 지금 항차의 info 먼저, 없으면 항차 열쇠 앞부분
const voyVslOf = (voyages, key) => String((voyages && voyages[key] && voyages[key].info && voyages[key].info.vsl) || String(key || '').split('_')[0] || '').trim();

/**
 * 활동 한 쪽(검수앱 또는 콘앱)의 세 칸 — 누가 썼나(사람·기기 × 날 칸표) · 몇 시에 쓰나(24칸) · 선박별 인원.
 *   kind 'tally' — rows = activity_log 줄({who, at, type, route?, voyageKey?, day}). 칸 숫자 = 그날 연 화면 수(type 'view' 만 센다). total 은 그 합.
 *                  로그인·조회만 있는 사람도 줄은 남고, 그런 날은 seen[day] 만 선다(화면은 0 이 아니라 «·»). «몇 시에»는 그 기록까지 모두 센다.
 *                  선박별 인원 = 그 배 항차 화면을 연 사람 수와 이름. opt.skip = 빼는 이름(소유자·숨김 계정) · opt.voyages = 지금 항차(배 이름 찾기).
 *   kind 'cone'  — rows = access_log 줄. 칸 숫자 = 그날 콘앱을 연 기록 수(cone·coneVoy). 내 기기(skip 줄)는 뺀다. 칸표는 많이 쓴 opt.max(10)대까지.
 *                  선박별 인원 = 그 배를 연 기기 수. 신규 = 30일 기록에서 처음 보인 날이 이 7일 안인 기기(기록 첫날은 셈하지 않는다).
 *   opt.days = 칸표 날 열쇠(옛 날 → 오늘 순으로 그린다) · opt.only = 칸표에 넣을 id 집합(콘앱은 열린 기기만 — 그림 «7일 쓴 기기 N대 중»의 N 은 열린 기기 수).
 *   선박별 인원은 only 와 무관하게 그 배를 연 사람·기기 전부를 센다.
 */
export function activityBoard(kind, rows, opt) {
  const o = opt || {};
  const list = Array.isArray(rows) ? rows : [];
  const dayList = (Array.isArray(o.days) ? o.days : []).map(String).slice().sort();
  const inDays = new Set(dayList);
  const skip = new Set((o.skip || []).map((s) => String(s).trim()));
  const hours = Array(24).fill(0);
  const who = {};
  const ships = {};
  const firstDay = {};
  const skipDev = kind === 'cone' ? skipDevices(list) : null;
  let baseDay = '';
  for (const r of list) {
    if (!r || typeof r !== 'object') continue;
    if (kind === 'cone') {
      if (!isConeRow(r) || skipDev.has(r.d)) continue;
      const d = String(r.day);
      if (!firstDay[r.d] || d < firstDay[r.d]) firstDay[r.d] = d;
      if (!baseDay || d < baseDay) baseDay = d;
    }
    if (kind === 'tally' && (r.type === 'work' || r.type === 'push')) continue;   // 5.66: «한 일» 줄은 연 화면 수·몇 시에·선박별 인원에 세지 않는다
    const day = String(r.day || '');
    if (!inDays.has(day)) continue;
    const id = kind === 'cone' ? String(r.d) : String(r.who || '').trim();
    if (!id || (kind === 'tally' && skip.has(id))) continue;
    const w = who[id] || (who[id] = { id, label: kind === 'cone' ? coneDevShort(id) : id, total: 0, byDay: {}, seen: {} });
    w.seen[day] = true;
    if (kind === 'cone' || r.type === 'view') {
      w.total += 1;
      w.byDay[day] = (w.byDay[day] || 0) + 1;
    }
    const at = Number(r.at) || 0;
    if (at) hours[new Date(at).getHours()] += 1;
    let vsl = '';
    if (kind === 'cone') { if (r.t === 'coneVoy') vsl = coneVslOf(r); }
    else if (r.type === 'view' && r.route === 'voyage' && r.voyageKey) {
      vsl = voyVslOf(o.voyages, r.voyageKey);
    }
    if (vsl) {
      const s = ships[vsl] || (ships[vsl] = { vsl, ids: new Set(), pier: '' });
      s.ids.add(id);
      if (kind === 'cone' && !s.pier && (r.pier === 'PNCT' || r.pier === 'PCTC')) s.pier = r.pier;
    }
  }
  const only = Array.isArray(o.only) ? new Set(o.only) : o.only && typeof o.only.has === 'function' ? o.only : null;
  //  ★ 5.59-02 (검수사 2026-12-21 관리앱 «활동 › 콘앱» 화면 — «7일 쓴 기기 0대 · 7일 동안 기록이 없습니다» 인데 몇 시에·선박별 칸에는 기록이 있었다)
  //    — 5.56 DB 출입증 뒤로 콘앱 기기는 cone_allow(옛 허가 목록) 밖에서 들어온다. 열린 기기 목록과 겹치는 기기가 하나도 없으면 거르지 않고 기록에 있는 기기를 다 보인다.
  const _all = Object.values(who);
  const _hit = only ? _all.some((p) => only.has(p.id)) : false;
  const people = _all.filter((p) => !only || !_hit || only.has(p.id)).sort((a, b) => b.total - a.total || a.id.localeCompare(b.id, 'ko'));
  const max = kind === 'cone' ? (Number(o.max) || CONE_GRID_MAX) : people.length;
  const fresh = kind === 'cone' ? people.filter((p) => baseDay && firstDay[p.id] && firstDay[p.id] > baseDay && inDays.has(firstDay[p.id])).length : 0;
  const shipList = Object.values(ships).map((s) => ({
    vsl: s.vsl, pier: s.pier, n: s.ids.size,
    names: kind === 'cone' ? [] : [...s.ids].sort((a, b) => a.localeCompare(b, 'ko')),
  })).sort((a, b) => b.n - a.n || a.vsl.localeCompare(b.vsl));
  return { days: dayList, people: people.slice(0, max), total: people.length, hours, hourMax: Math.max(0, ...hours), ships: shipList, shipMax: Math.max(0, ...shipList.map((s) => s.n)), fresh };
}

export const INPUT_GAP_MS = WORK_GAP_MS;   // 이어서 한 것으로 보는 사이 — 10분까지
const histRows = (h) => (h && typeof h === 'object' ? Object.values(h).filter((x) => x && typeof x === 'object') : []);   // RTDB 는 배열을 객체로 돌려주기도 한다

/**
 * 5.66 한 일 — opt.rows(activity_log 의 'work' 줄 — activityLog.logWork 가 남긴 출력·입력)와 아래 5.65 이력을 한 목록으로.
 *   같은 일이 새 기록과 이력에 다 있으면 한 줄이다(사람·배·모드·한 일이 같고 사이 10분 안) — 대수는 둘 가운데 큰 쪽. 배가 보관소로 가 이력이 사라져도 새 기록은 남는다.
 * 5.65 입력한 일 — 지금 항차에 이미 적혀 있는 입력 이력을 «누가 · 언제 · 어느 배 · 무엇» 한 줄로 묶는다(새로 쓰는 기록 없음 · 컨번호와 실번호 값은 내보내지 않는다).
 *   검수사 2026-12-23 «쉽게 말하면 송제욱 23:53 DXQD XRAY 입력 정도만 알아도 돼요».
 *   이력 셋 — discharge/xraySeals/{컨}/history(XRAY) · {모드}/records/{컨}/sl_history(실번호) · eseal_history(엠티실).
 *   구독 손질(foldCnChange·dropOtherPortRecords)이 화면에서 가린 기록 줄(_cnFoldRows·_otherPortRows)도 사람이 넣은 것이라 같이 읽는다. 옛 번호 줄이 새 번호 줄로 옮겨져 같은 이력이 두 번이면 한 번만 센다.
 *   지운 것은 «지움», 번호는 그대로인데 봉인자만 바뀐 XRAY 는 «봉인자 바꿈» 으로 입력과 다른 줄이다(actOfHist).
 *   같은 사람·배·모드·종류·한 일을 사이 10분 안에 이어 넣은 것이 한 줄 — at 은 처음 시각, n 은 컨 수(같은 컨을 두 번 고쳐도 하나).
 *   opt.days = 볼 날 열쇠 · opt.skip = 빼는 이름(activityBoard 와 같은 목록). 이름이 비었거나 시각이 없는 이력은 뺀다.
 *   반환 — 최신이 위 [{ id, who, at, day, vsl, mode, kind, act, n, text }] · text 는 이름·시각을 뺀 «DXQD XRAY 입력 10대».
 */
export function inputBoard(voyages, opt) {
  const o = opt || {};
  const inDays = new Set((o.days || []).map(String));
  const skip = new Set((o.skip || []).map((s) => String(s).trim()));
  const runs = {};
  const put = (g, e) => {
    const k = JSON.stringify([g.who, g.vsl, g.mode, `${g.kind} ${g.act}`.trim()]);
    (runs[k] || (runs[k] = { ...g, list: [] })).list.push(e);
  };
  for (const [vk, v] of Object.entries(voyages || {})) {
    if (!v || typeof v !== 'object') continue;
    const vsl = voyVslOf(voyages, vk);
    for (const mode of ['discharge', 'loading']) {
      const sec = v[mode];
      if (!sec || typeof sec !== 'object') continue;
      const seen = new Set();   // 보이는 줄의 이력 — 가린 줄에 같은 것이 또 있으면 건너뛴다(보이는 줄끼리는 컨이 다르면 다른 입력이다)
      const take = (kind, cn, hist, hidden) => {
        for (const h of histRows(hist)) {
          const who = String(h.by || '').trim(), at = Number(h.at) || 0;
          if (!who || !at || skip.has(who) || !inDays.has(activityDayKey(at))) continue;
          const act = actOfHist(kind, h);
          if (!act) continue;
          const same = JSON.stringify([kind, who, at, h.from, h.to]);
          if (hidden && seen.has(same)) continue;
          seen.add(same);
          put({ who, vsl, mode, kind, act, out: false }, { at, last: at, cn: `${vk}|${cn}` });
        }
      };
      if (mode === 'discharge') for (const [cn, x] of Object.entries(sec.xraySeals || {})) take('XRAY', cn, x && x.history);
      for (const recs of [sec.records, sec._cnFoldRows, sec._otherPortRows]) {
        for (const [cn, r] of Object.entries(recs || {})) { if (r) { take('실번호', cn, r.sl_history, recs !== sec.records); take('엠티실', cn, r.eseal_history, recs !== sec.records); } }
      }
    }
  }
  for (const r of Array.isArray(o.rows) ? o.rows : []) {
    if (!r || r.type !== 'work' || !r.what) continue;
    const who = String(r.who || '').trim(), at = Number(r.at) || 0;
    if (!who || !at || skip.has(who) || !inDays.has(activityDayKey(at))) continue;
    const m = /^(XRAY|실번호|엠티실) (입력|지움|봉인자 바꿈)$/.exec(r.what);   // 이력과 같은 세 가지 — 이름을 갈라 같은 묶음에 넣는다
    put({ who, vsl: r.voyageKey ? voyVslOf(voyages, r.voyageKey) : '', mode: String(r.mode || ''), kind: m ? m[1] : String(r.what), act: m ? m[2] : '', out: !!r.out }, { at, last: Math.max(at, Number(r.last) || 0), n: Number(r.n) || 0 });
  }
  const out = [];
  for (const { list, ...g } of Object.values(runs)) {
    list.sort((a, b) => a.at - b.at);
    let cur = null;
    for (const e of list) {
      if (!cur || e.at - cur.last > INPUT_GAP_MS) out.push(cur = { ...g, at: e.at, last: e.last, cns: new Set(), logN: 0 });
      cur.last = Math.max(cur.last, e.last);
      if (e.cn) cur.cns.add(e.cn); else cur.logN += e.n;
    }
  }
  const modeKo = (g) => (g.act ? '' : g.mode === 'loading' ? '선적' : g.mode === 'discharge' ? '양하' : '');   // 이력 세 가지는 5.65 글 그대로(모드 없이)
  return out.map(({ cns, last, logN, ...g }) => {
    const n = Math.max(cns.size, logN);
    return { ...g, id: [g.at, g.who, g.vsl, g.mode, g.kind, g.act].join('|'), day: activityDayKey(g.at), n, text: [g.vsl, modeKo(g), g.kind, g.act, n > 1 ? `${n}대` : ''].filter(Boolean).join(' ') };
  }).sort((a, b) => b.at - a.at || (a.id < b.id ? -1 : 1));
}

/** 콘앱 기기 한 대의 시간순 기록(늦은 것이 위) — «활동» 콘앱 칸표의 기기 코드를 누르면 뜨는 판 */
export function coneDevTimeline(rows, dev) {
  return (Array.isArray(rows) ? rows : [])
    .filter((r) => isConeRow(r) && r.d === dev)
    .map((r) => ({ at: Number(r.at) || 0, day: String(r.day), text: r.t === 'coneVoy' ? `${coneVslOf(r) || '배'} 열람${r.pier === 'PNCT' ? ' · 동방' : r.pier === 'PCTC' ? ' · PCTC' : ''}` : '콘앱 열기' }))
    .sort((a, b) => b.at - a.at);
}

/** 검수앱 한 사람 요약 — 로그인·열람·조회(조회+질문)·완료(지금 항차의 completed 중 그 기간) · 활동 로그 요약 줄과 같은 셈 */
export function tallyPersonSum(rows, name, opt) {
  const o = opt || {};
  const s = { login: 0, view: 0, lookup: 0, done: 0 };
  for (const r of Array.isArray(rows) ? rows : []) {
    if (!r || r.who !== name) continue;
    if (r.type === 'login') s.login++;
    else if (r.type === 'view') s.view++;
    else if (r.type === 'lookup' || r.type === 'nls') s.lookup++;
  }
  if (typeof o.doneOf === 'function') s.done = o.doneOf(name);
  return s;
}
