// 5.59 새 화면 홈 — 앱의 실제 항차 자료를 미르 결과-2 화면(src/home2/HomePage.jsx)이 받는 모양으로 바꾼다(계산은 옛 홈 함수 한 벌 그대로).
//   숫자는 옛 홈과 같은 shipViewOf·computeStats 결과만 옮긴다 — 새로 세지 않는다(판정 두 벌 금지).
//   옛 홈에만 있는 드문 알림(검산 틀림·캔슬 의심·제작컨만 남음 등)은 이 판에서 넘기지 않는다(다음 판).
import { prevPortNotice } from '../prevPort.js';
import { planDelayedLive } from '../utils.js';
import { schedPartsOf, pilotLineOf } from '../home/homeCore.js';   // 5.82: 일정 글·도선 글 — 옛 홈·콘앱과 한 벌   // 5.81: 밀린 배는 «오늘» — 옛 홈·로그인 현황판과 한 벌

const _sideKeys = ['total', 'done', 'ptk', 'matched', 'missing', 'luggage', 'recCount', 'planSlots',
  'forecastEdi', 'listOnly', 'partialEdi', 'planOnly', 'dummyE', 'emptyConfirmed', 'emptyConfirmedAdd', 'virtualFromList', 'mfn'];

function _lastDoneAt(sec) {
  let t = 0;
  for (const r of Object.values(sec?.completed || {})) {
    const a = r && typeof r === 'object' ? Number(r.at) || 0 : 0;
    if (a > t) t = a;
  }
  return t;
}

function _summaryMode(s) {
  if (s.planOnly) return 'planOnly';
  if (s.forecastEdi) return 'forecastEdi';
  if (s.listOnly) return 'listOnly';
  if (s.partialEdi) return 'partialEdi';
  return 'normal';
}

// 한쪽(양하·선적) 요약. 구역이 없으면 null(새 화면은 그쪽 칸을 그리지 않는다).
export function sideVm(section, stats, { cancelled = false, rem = null, term = null, now = Date.now(), bayRows = [] } = {}) {
  if (!section || Object.keys(section).length === 0) return null;
  const s = stats || {};
  const out = { present: true, cancelled: !!cancelled, absent: false, absentQty: null };
  for (const k of _sideKeys) out[k] = s[k] ?? (typeof out[k] === 'boolean' ? false : 0);
  out.summaryMode = _summaryMode(s);
  out.shiftCount = s.shiftCount || 0;
  out.shiftState = s.shiftState || '';
  out.shiftMoves = s.shiftMoves || 0;
  out.shiftMoveLabel = s.shiftMoveLabel || '모브';
  out.mgnN = 0; out.mfnNote = ''; out.mgnNote = '';
  out.rem = rem;
  out.term = term ? { done: Number(term.done) || 0, rest: Number(term.rest) || 0 } : null;
  out.termOver = false;
  out.liveHold = null; out.ckBad = null; out.cancelSusp = null; out.madeLeft = null; out.termFix = null;
  out.planQty = s.planQty != null && Number(s.planQty) > 0 ? Number(s.planQty) : null;   // 터미널 배정이 아직 0이면 «배정 0 (앱 +250)» 처럼 틀려 보이니 안 보인다
  out.planGap = out.planQty != null && out.total > 0 ? out.total - out.planQty : null;
  out.planFrExtra = 0; out.planDocWarn = false; out.planDocOffExpect = null;
  const last = _lastDoneAt(section);
  out.lastDoneAgoMin = last ? Math.max(0, Math.floor((now - last) / 60000)) : null;
  out.forecastN = null; out.forecastFull = 0; out.forecastEmpty = 0;
  out._bayRows = bayRows;
  return out;
}

// 배 한 척. sv = shipViewOf(voyage) 결과, extra = 옛 홈이 그 배에 쓰던 값들.
export function voyageVm(v, sv, extra = {}) {
  const info = v.info || {};
  const now = extra.now || Date.now();
  const dis = sideVm(v.discharge, sv.disStats, { cancelled: extra.cancelD, rem: sv.remD, term: sv._tpDis, now, bayRows: extra.bayD });
  const loa = sideVm(v.loading, sv.loaStats, { cancelled: extra.cancelL, rem: sv.remL, term: sv._tpLod, now, bayRows: extra.bayL });
  const bays = {};
  for (const [m, side] of [['discharge', dis], ['loading', loa]]) {
    if (side && side._bayRows && side._bayRows.length) {
      bays[m] = {
        total: side._bayRows.reduce((a, r) => a + r.total, 0),
        lastBay: null,
        rows: side._bayRows.map((r) => ({ id: `${v.key}-${m}-${r.bay}`, label: r.bay < 0 ? '베이 모름' : String(r.bay), members: '', done: r.done, total: r.total })),
      };
    }
    if (side) delete side._bayRows;
  }
  const dep = sv.departBadge && sv.departBadge.kind === 'depart' ? sv.departBadge : null;
  return {
    key: v.key,
    vsl: info.vsl || v.key,
    vslFull: info.vslFull || '',
    voy: info.voy || '',
    voy_d: info.voy_d || '',
    voy_l: info.voy_l || '',
    carrier: info.carrier || '',
    pier: sv.pier || '',
    berth: sv.berth || '',
    workingNow: !!sv._termWorking,
    delayedToday: planDelayedLive(v._etaMs, v._etdMs, v, now),   // 5.81: 작업 예정 날이 지났지만 아직 안 끝난 배 — «오늘» 묶음
    prevPort: prevPortNotice(v, now),   // 5.74: 앞 항구 출항 알림(늦는 배면 late)
    eta: v._etaMs ?? null,
    etd: v._etdMs ?? null,
    schedText: schedPartsOf(v, sv.departBadge).text,
    pilotText: pilotLineOf(v, extra.pilotForecast, sv.departBadge),
    etaSrc: v._etaSrc || '',
    planSrcIn: '', planSrcOut: '', planAlt: null,
    pmEta: null,
    pfDep: sv.pfDep ?? null,
    departBadge: dep ? { at: dep.at, src: dep.src, delayed: !!dep.delayed } : null,
    autoRegistered: !!info.autoRegistered,
    autoStatus: info.autoStatus || '',
    dataFixedAt: info.dataFixedAt || 0,
    dataAt: info.dataAt || info.updatedAt || 0,
    waitFor: extra.waitFor || '',
    hasData: extra.hasData !== false,
    workDaysAgo: v._etaMs ? Math.max(0, Math.floor((now - v._etaMs) / 86400000)) : 0,
    termWorking: !!sv._termWorking,
    crewN: sv._crewN || 0,
    lane: null,
    forecast: null,
    discharge: dis,
    loading: loa,
    bays,
    dataCounts: null,
    podIssueCount: (sv.disStats?.podIssueCns || []).length,
    dictMissing: false,
    modeDone: extra.modeDone || { hasD: !!dis, hasL: !!loa, d: false, l: false },
    inspectorDone: !!extra.inspectorDone,
    zapState: extra.zapState || '',
    zapMessage: extra.zapMessage || '',
    policy: extra.policy || null,
  };
}

// «나 오늘» — computeMyToday 결과를 새 화면 모양으로.
export function meTodayVm(me, now = Date.now()) {
  if (!me || !me.count) return null;
  return {
    count: me.count,
    perHour: me.perHour ?? null,
    paceNote: me.paceNote || '',
    lastAgoMin: me.lastAt ? Math.max(0, Math.floor((now - me.lastAt) / 60000)) : null,
    archivedFailed: 0,
    ships: (me.ships || []).map((o) => ({ key: o.key || o.vk || '', vsl: o.vsl || '', voy: o.voy || '', equips: o.equips || [], dis: o.dis || 0, lod: o.lod || 0 })),
  };
}
