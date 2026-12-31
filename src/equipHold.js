// 로그아웃하지 않은 검수원이 쥔 호기를 찾는다 — 로그인 선택 화면이 같은 호기를 둘이 고르지 못하게 막는 데 쓴다
//   검수사 2026-11-06 22:19~22:21 «최원형이 로그아웃을 안하면 3호기 작업중입니다. 다른 사람이 3호기 오등록을 하지 못하도록 보여주고 있어야» ·
//   «회사 방침이 주야 각1인이 한크레인씩 담당합니다. 크레인 대체시에는 이동할수 있지만요»
//   검수사 2026-11-07 05:46 «야간 근무시간이 정해져 있습니다. 활동은 없지만 그 검수원이 3호기에서 작업하고 있는건 맞습니다»
//   ⚠ 앱을 닫아 로그아웃이 안 된 채 남은 사람이 호기를 영원히 막지 않게, 마지막 활동이 속한 근무조(주간 08:00~17:30 · 야간 19:00~익일 06:30)가 끝나고 30분이 지나면 놓아준다.
//   (4.75 — 앞 판은 마지막 활동 4시간 고정이라 입력 없이 지켜보는 야간 근무자가 한밤에 풀렸다)
import { holderShiftOf, isNoShiftShip, sameHoldShift, shiftAt } from './workShift.js';   // 4.79: 호기 보유 키 = 항차+호기+조
import { canOpenChief, displayRole, isHiddenStaff } from './staffList.js';   // 5.44-02: 수석 판정은 직책 한 벌(staffList.displayRole — «부장(수석검수)» → «수석검수»). staffList 는 import 가 없어 순환이 없다
import { isOwnerName } from './adminGuard.js';
export function equipHoldUntil(at) {
  const KST = 9 * 3600 * 1000, H = 3600 * 1000;
  const k = new Date(at + KST);
  const min = k.getUTCHours() * 60 + k.getUTCMinutes();
  const base = Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate()) - KST;
  const end = (min >= 390 && min < 1050) ? base + 17.5 * H : (min >= 1050 ? base + 24 * H + 6.5 * H : base + 6.5 * H);
  return end + 0.5 * H;
}
const SKIP_HOLDERS = ['클로드'];

/** 조를 묻지 않고 시간 제한도 두지 않는 사람 — 자유 열람(수석·부수석·테스터·소유자·개발 열람)과 관리자(소유자·클로드·클로드2). workChoice 도 이 한 벌을 다시 낸다. */
export function isShiftExempt(name) {
  const n = String(name || '').trim();
  return !!n && (canOpenChief(n, isOwnerName(n)) || isHiddenStaff(n));
}
//  검수사 2026-11-08 «만약 야간조인데 지금 접속해 있다면 그인원은 보기만 하러 온것입니다» — 고른 조가 끝나고 30분이 지나면 만지고 있어도 근무자가 아니다.
/** 명단 한 줄이 고른 조의 근무 끝+30분(ms). 조를 안 고른 옛 줄·조 없는 배·면제 인원은 0(종전 판정만). */
export function shiftUntilOf(i) {
  const s = i && i.workShift, at = Number(i && i.assignAt) || 0;
  if ((s !== 'day' && s !== 'night') || !at || isShiftExempt(i.name) || isNoShiftShip(null, i.assignVoyage)) return 0;
  if (shiftAt(at) === s) return equipHoldUntil(at);
  if (i.offShift) {   // 근무시간 밖에 «작업자로 전환» — 곧(3시간 30분 안) 시작할 조면 그 조 끝, 아니면(연장) 지금 시간대 끝
    const cur = equipHoldUntil(at);
    return cur - at <= 12600000 ? equipHoldUntil(cur) : cur;
  }
  const t = [at + 600000, at - 600000].find((x) => shiftAt(x) === s);   // 10분 = 기기 시계와 서버 시각의 어긋남(«전환» 줄은 위에서 먼저 봤다)
  if (t) return equipHoldUntil(t);
  //  끝난 뒤 다시 적힌 줄(호기 맞춤·교대) — 고른 조의 지난 끝
  const DAY = 86400000, KST = 32400000;
  const end = Math.floor((at + KST) / DAY) * DAY - KST + (s === 'day' ? 17.5 : 6.5) * 3600000;
  return (end > at ? end - DAY : end) + 1800000;
}
export function isShiftOver(i, now = Date.now()) {
  const u = shiftUntilOf(i);
  return !!u && now > u;
}

//  지금 쥔 호기 — 로그인 때 지정(assignEquip)과 작업 중 바꾼 호기(workEquip) 가운데 더 나중에 정한 쪽(4.74: 작업 중 바꾸는 길도 같은 판정).
//    5.44-02: equipHoldersOf 안에 있던 식을 그대로 꺼냈다 — 수석 «호기 고름» 판정(chiefDeskOf)이 같은 한 벌을 쓴다.
export function curEquipOf(i, voyageKey) {
  if (!i || !voyageKey) return '';
  return (i.lastVoyage === voyageKey && i.workEquip && (Number(i.workAt) || 0) > (Number(i.assignAt) || 0)) ? i.workEquip : (i.assignVoyage === voyageKey ? (i.assignEquip || '') : '');
}
//  4.79 — 호기를 쥔 사람의 키는 항차+호기+조다(검수사 «주야 각1인이 한크레인씩»). myShift = 내가 고른 조('day'|'night'), 비면 지금 시각의 조. 연태 OBWH·일조 RZOR 는 조를 보지 않는다(workShift.holdKeyShiftOf).
export function equipHoldersOf(inspectors, voyageKey, myName, now = Date.now(), myShift = '') {   // 4.85: 이 항차·내 조에서 호기를 쥔 사람들 [{name, equip}] — 교대 단추와 equipHolderOf 가 한 벌로 쓴다
  const out = [];
  if (!voyageKey) return out;
  const mine = myShift || shiftAt(now);
  for (const i of Object.values(inspectors || {})) {
    if (!i || !i.name || i.name === myName || SKIP_HOLDERS.includes(i.name)) continue;
    if (i.loggedIn !== true || i.workMode === 'view') continue;
    const curEq = curEquipOf(i, voyageKey);
    if (!curEq) continue;
    if (!sameHoldShift(voyageKey, holderShiftOf(i), mine)) continue;   // 4.79: 다른 조가 쥔 같은 호기는 막지 않는다
    if (i.loggedOutAt && i.loginAt && i.loggedOutAt > i.loginAt) continue;
    const at = Number(i.lastActive) || Number(i.assignAt) || 0;
    if (!at || now > equipHoldUntil(at) || isShiftOver(i, now)) continue;
    out.push({ name: i.name, equip: curEq });
  }
  return out;
}
export function equipHolderOf(inspectors, voyageKey, equip, myName, now = Date.now(), myShift = '') {
  if (!voyageKey || !equip) return '';
  const h = equipHoldersOf(inspectors, voyageKey, myName, now, myShift).find((x) => x.equip === equip);
  return h ? h.name : '';
}

// 로그인해 있고 이 항차에 작업자로 지정됐지만 지금(90초 안) 입력이 없는 «눈으로만 보는» 사람 이름들 — 화면이 «대기» 로 따로 보인다(작업 중으로 세지 않는다)
//   검수사 2026-11-06 22:57 «작업자는 있습니다. 다만 입력이 없을뿐입니다. 눈으로만 보고 있다는 뜻이죠»
export function standbyNamesOf(inspectors, voyageKey, activeNames = [], visible = () => true, now = Date.now()) {
  if (!voyageKey) return [];
  const have = new Set(activeNames);
  const out = [];
  for (const i of Object.values(inspectors || {})) {
    if (!i || !i.name || have.has(i.name) || i.loggedIn !== true || i.workMode === 'view') continue;
    if (i.assignVoyage !== voyageKey) continue;
    if (chiefDeskOf(i, voyageKey)) continue;   // 5.44-02: 호기를 고르지 않은 수석은 «대기»가 아니다 — chiefDeskNamesOf 가 «(수석)» 으로 낸다
    if (i.loggedOutAt && i.loginAt && i.loggedOutAt > i.loginAt) continue;
    const at = Number(i.lastActive) || Number(i.assignAt) || 0;
    if (!at || now > equipHoldUntil(at) || isShiftOver(i, now)) continue;
    if (!visible(i.name)) continue;
    out.push(i.name);
  }
  return out;
}

//  ★ 5.44-02 수석 본연의 업무 — 호기를 고르지 않은 수석은 «대기»도 «호기 작업자»도 아니고 «(수석)» 으로 작업 중이다.
//    검수사 2026-12-08 00:17 «DJCF 에 수석이 왜 검수대기가 되어있는지?» · 00:19 «수석은 화면 보는 자체가 작업입니다.» ·
//    00:22 «수석이 장비를 선택해서 양하나 선적작업을 할때는 상황이 틀려집니다. 장비를 고르지 않고 베이를 수정할때는 수석 본연의 업무입니다.»
//    수석 = 직책 «수석검수»(staffList.displayRole 한 벌 · 부수석·테스터는 넣지 않는다). 호기를 고른 수석은 일반 검수원과 같은 규칙(호기 칸·대기).
export function isChiefDuty(name) {
  return !!name && displayRole(name) === '수석검수';
}
/** 이 사람이 이 항차에서 «호기 없는 수석» 인가 — 작업 중 목록(90초)·대기 목록이 이 사람을 빼고, chiefDeskNamesOf 가 «(수석)» 으로 낸다(이름 두 번 금지). */
export function chiefDeskOf(i, voyageKey) {
  return !!(i && i.name && voyageKey && isChiefDuty(i.name) && !curEquipOf(i, voyageKey));
}
/** 이 항차를 지금 보고 있는 «호기 없는 수석» 이름들. 90초 안에 입력이 있으면 그 입력의 항차(lastVoyage — 작업 중 목록과 같은 잣대),
 *  없으면 지정 항차(assignVoyage — 대기 목록과 같은 잣대 · 조회만 제외). 로그아웃·근무조 끝+30분(equipHoldUntil)은 종전 한 벌 그대로. */
export function chiefDeskNamesOf(inspectors, voyageKey, visible = () => true, now = Date.now()) {
  if (!voyageKey) return [];
  const out = [];
  for (const i of Object.values(inspectors || {})) {
    if (!i || !i.name || i.loggedIn === false) continue;
    if (i.loggedOutAt && i.loginAt && i.loggedOutAt > i.loginAt) continue;
    const la = Number(i.lastActive) || 0;
    const live = !!(la && now - la <= 90000 && i.lastVoyage);
    const where = live ? i.lastVoyage : ((i.loggedIn === true && i.workMode !== 'view') ? i.assignVoyage : '');
    if (where !== voyageKey) continue;
    if (!chiefDeskOf(i, voyageKey)) continue;
    const at = la || Number(i.assignAt) || 0;
    if (!at || now > equipHoldUntil(at)) continue;
    if (!visible(i.name)) continue;
    out.push(i.name);
  }
  return out;
}

//  ★ 5.16 호기 공동 담당 — `info.crewPool.names`(fbSetCrewPool). 공동 담당끼리는 서로의 호기를 막지 않는다(누르면 넘겨받는다 — fbPoolTakeCrane).
//    검수사 2026-11-20 «OBWH는 2갱인데 3명이 교대로 작업 합니다» · «바꿔 주는 사람이 그 호기만 누르면 바로 넘어감».
export function crewPoolNamesOf(info) {
  const p = info && info.crewPool;
  const a = p && p.names;
  const list = Array.isArray(a) ? a : (a && typeof a === 'object' ? Object.values(a) : []);
  return list.map((x) => String(x || '').trim()).filter(Boolean);
}
export function poolTakeable(info, me, holder) {
  const ns = crewPoolNamesOf(info);
  return !!(me && holder && me !== holder && ns.includes(me) && ns.includes(holder));
}
//  호기를 «막는» 사람 — 쥔 사람이 있어도 둘 다 공동 담당이면 막지 않는다(''). 로그인·베이뷰가 단추를 끌지 정할 때 쓴다.
export function blockingHolderOf(inspectors, info, voyageKey, equip, myName, now = Date.now(), myShift = '') {
  const h = equipHolderOf(inspectors, voyageKey, equip, myName, now, myShift);
  return h && !poolTakeable(info, myName, h) ? h : '';
}

//  ★ 5.85-01 검수사 12-28 «장비를 변경하는데 애를 먹음» — 조 등록 칸의 임자 이름. 관리자가 떠난 칸(leftAs admin)은 빈 칸이다.
export function craneRegNameOf(info, shiftKey, equip) {
  const v = info && info.craneCrew && info.craneCrew[shiftKey] && info.craneCrew[shiftKey][equip];
  if (!v || (typeof v === 'object' && v.leftAs === 'admin')) return '';
  return String(typeof v === 'object' ? (v.name || '') : v).trim();
}
/** 관리자(소유자)가 그 호기를 받으려 할 때 물어야 할 상대. name = 지금 그 호기에 로그인한 사람, 없으면 조 등록된 사람 · reg = 조 등록된 이름 · now = 그 사람이 지금 있는 다른 호기. */
export function craneAskHolderOf(inspectors, info, voyageKey, equip, me, shiftKey) {
  const reg = craneRegNameOf(info, shiftKey, equip);
  const login = equipHolderOf(inspectors, voyageKey, equip, me);
  const name = login || (reg !== me ? reg : '');
  const at = name ? (equipHoldersOf(inspectors, voyageKey, me).find((x) => x.name === name) || {}).equip : '';
  return { name, reg, now: at && at !== equip ? at : '' };
}
/** 호기를 넘겨받을 때 앞사람 명단 줄을 건드리면 그 사람이 지금 일하는 다른 자리를 지우는가. 지우게 되면 그 자리(호기 또는 항차 키), 아니면 ''. */
export function holderElsewhere(rec, voyageKey, equip) {
  if (!rec) return '';
  if (rec.lastVoyage === voyageKey && rec.workEquip === equip && (Number(rec.workAt) || 0) > (Number(rec.assignAt) || 0)) return '';   // 지금 여기서 그 호기
  if (rec.assignVoyage && rec.assignVoyage !== voyageKey && rec.assignEquip) return rec.assignVoyage;
  if (rec.lastVoyage && rec.lastVoyage !== voyageKey && rec.workEquip && (Number(rec.workAt) || 0) > (Number(rec.assignAt) || 0)) return rec.lastVoyage;
  const cur = curEquipOf(rec, voyageKey);
  return cur && cur !== equip ? cur : '';
}
