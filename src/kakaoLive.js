// 수집기가 PC 카톡 방 창에서 복사해 온 글을 앱 자료(물량 예보 · 작업 시작/종료 · 배 화면 카톡 줄)로 바꾸는 계획 한 벌 — 순수 모듈(쓰기는 부르는 쪽: 수집기 kakao_helper)
//
// 왜 (검수사 2026-11-28 01:4x~02:3x)
//   «카톡을 읽을수 있게 만들수 있나요? 제가 카톡화면을 켜놓았을 경우 읽어서 수집기에 넣을수 있는»
//   «연태11/4는 검수사들만 있습니다. 연태페리는 검수사+선사입니다» · «일조방도 2개 입니다 선사와 선사+검수사들방»
//   «연태 11/4는 실시간 작업내용이 보일것입니다» · «지금까지 연태와 일조 예보를 제가 넣었습니다. 그걸 이카톡내용으로 대신 합니다»
//   «수집기가 읽으면 그런 문제가 없을것 같아서» — 사건 OBWH 2803E 예보를 손으로 붙여 넣다 FULL 24대가 빠져 143대로 저장(정답 167대).
//   «대부분은 카톡이 맞습니다. 카톡이 실수 할수도 있긴 합니다. 저희는 리스트로 우선 합니다» — 컨·실번호·대수는 리스트가 이긴다(이 판은 대수 예보만 — 리스트가 오면 화면이 리스트를 쓴다).
//   작업 시작·종료 시각은 2026-09-16 «중복이 되면 카톡이 우선» 그대로지만, 앱 기록을 **옮기는 것은 사람이 하는 «카톡 기록 가져오기»에만** 둔다 —
//   수집기는 빠진 것만 넣는다(이미 있으면 건드리지 않는다).
//
// 방 → 배 (방 이름이 배를 정한다 · 보낸 사람 표 FORECAST_SENDERS 는 거들기만)
//   연태페리          OBWH  선사+검수사  — 물량 예보 · 배 화면 줄
//   연태 …(그 밖)      OBWH  검수사만    — 작업 시작·종료 · 배 화면 줄   («연태 11/4» 처럼 날짜가 붙어 바뀌어도 «연태»로 시작하면 이 방)
//   일조 · 일조선사    RZOR  선사(+검수사) — 물량 예보 · 배 화면 줄
import { kakaoMessagesOf, parseKakaoWorkLog, diffAgainstReports } from './kakaoWorkLog.js';
import { parseCargoForecast, forecastMatchOf, matchStaffName, crewNameAt, forecastDoneFor } from './utils.js';
import { keyFor as crewShiftAt } from './crewTimed.js';
import { planMirWorkReport } from './workReportPlan.js';
import { isOwnerName } from './adminGuard.js';
import { isHiddenStaff, allStaffNames } from './staffList.js';
import { isChiefDuty } from './equipHold.js';   // 5.44-03: 수석 판정 한 벌(직책 «수석검수» · staffList.displayRole) — 카톡 보고로 수석을 호기·작업자에 적지 않는다

//  ★ 5.35-01 — 카톡 방 글은 앱 안에서만 쓴다(예보·작업 시작/종료 기록). **글 자체를 화면에 보이는 것은 소유자(검수사)와 클로드(테스터 «클로드»·«클로드2»)뿐이다.**
//    검수사 2026-12-02 06:17 «카톡 메시지가 앱에 노출이 되고 있습니다. 절대 노출이 되면 안됩니다. 앱 내부에서만 관리하고 외부엔 보이지 않게 처리 바랍니다. 클로드와 저만 보면 됩니다.»
//    판정은 이 한 벌 — 카톡 글을 그리는 곳은 반드시 이것을 거친다(KakaoLiveBox).
export function canSeeKakaoRoom(name) {
  const n = String(name || '').trim();
  return !!n && (isOwnerName(n) || isHiddenStaff(n));
}

export const KAKAO_ROOMS = [
  { id: 'ytferry', test: (t) => t === '연태페리', ship: 'OBWH', kind: 'line' },
  { id: 'rizhao', test: (t) => /^일조/.test(t), ship: 'RZOR', kind: 'line' },
  { id: 'ytcrew', test: (t) => /^연태/.test(t) && t !== '연태페리', ship: 'OBWH', kind: 'crew' },
];
/** 창 제목 → { id, ship, kind, title } · 모르는 방은 null */
export function kakaoRoomOf(title) {
  const t = String(title || '').trim();
  const r = KAKAO_ROOMS.find((x) => x.test(t));
  return r ? { id: r.id, ship: r.ship, kind: r.kind, title: t } : null;
}

/** 사진·삭제·이모티콘처럼 글이 없는 줄 — 배 화면에 올리지 않는다 */
export function isKakaoNoise(body) {
  const b = String(body || '').trim();
  return !b || /^(사진(\s*\d+장)?|동영상|이모티콘|메시지가 삭제되었습니다\.?|파일\s*[:：].*|음성메시지.*|삭제된 메시지입니다\.?)$/.test(b);
}

function fnv(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}
/** 복사본 글 → 메시지 목록(아이디 붙임). 같은 분·같은 사람·같은 글(«사진 3장» 연달아)은 차례 번호로 가른다. */
export function kakaoMessagesWithIds(text, opts = {}) {
  const msgs = kakaoMessagesOf(text, opts);
  const seen = new Map();
  return msgs.map((m) => {
    const base = `${m.ymd.replace(/-/g, '')}_${m.hm.replace(':', '')}_${fnv(`${m.who}|${m.body}`)}`;
    const n = (seen.get(base) || 0) + 1; seen.set(base, n);
    return { ...m, id: `${base}_${n}` };
  });
}

/** "2026-11-27 21:00 ~ 2026-11-28 07:00" → [시작ms, 끝ms] (못 읽으면 null) */
export function planRangeOf(planDate) {
  const ms = String(planDate || '').match(/(\d{4})-(\d{2})-(\d{2})\s+(\d{1,2}):(\d{2})/g);
  if (!ms || !ms.length) return null;
  const at = (s) => { const m = s.match(/(\d{4})-(\d{2})-(\d{2})\s+(\d{1,2}):(\d{2})/); return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).getTime(); };
  const a = at(ms[0]); const b = ms[1] ? at(ms[1]) : a + 24 * 3600000;
  return [a, Math.max(a, b)];
}
/** 그 시각에 그 배가 작업 중인 항차 — 일정 안에 드는 항차가 먼저, 없으면 일정 앞뒤 pad 안에서 일정에 가장 가까운 것(5.29 감사 하-4) · 없으면 null */
export function kakaoVoyageAt(list, ship, ts, padH = 12) {
  const pad = padH * 3600000;
  const cand = [];
  for (const v of list || []) {
    if (!v || !v.info || String(v.info.vsl || '').toUpperCase() !== ship) continue;
    const r = planRangeOf(v.info.planDate);
    if (!r) continue;
    const gap = ts < r[0] ? r[0] - ts : ts > r[1] ? ts - r[1] : 0;
    if (gap <= pad) cand.push({ v, gap, d: Math.abs(ts - r[0]) });
  }
  cand.sort((a, b) => a.gap - b.gap || a.d - b.d);
  return cand.length ? cand[0].v : null;
}

const yymd = (ymd) => { const [y, m, d] = ymd.split('-'); return `${String(y).slice(2)}년 ${+m}월 ${+d}일`; };
const nz = (o) => (o && Object.keys(o).length ? o : null);   // 빈 묶음은 null 로 — RTDB 는 {} 를 저장하지 않아 되읽기가 어긋난다(5.29 감사 중-4)

/** 선사 방 글 한 개 → 물량 예보 쓰기 계획(대수가 없으면 null). cur = 지금 예보(같은 회차 앞 계획이 반영된 값). */
export function kakaoForecastPlanOf(room, msg, list, nowMs, curOf = null) {
  const text = `${yymd(msg.ymd)}\n[${msg.who}] [${msg.hm}] ${msg.body}`;
  const fc = parseCargoForecast(text);
  const total = (fc.vans.full || 0) + (fc.vans.empty || 0) + (fc.vans.luggage || 0);
  if (!total) return null;
  if (!fc.vsl || fc.guessedVsl) fc.vsl = room.ship;          // 방이 배를 정한다
  if (String(fc.vsl).toUpperCase() !== room.ship) return { note: `예보 배 ${fc.vsl} 가 방(${room.title}=${room.ship})과 다름 — 넣지 않음`, msg, done: true };
  if (!fc.date) fc.date = msg.ymd;
  const ships = (list || []).filter((v) => v && v.info && String(v.info.vsl || '').toUpperCase() === room.ship);
  //  항차번호가 있으면 그것으로, 없으면 «그날 일정이 시작하는» 항차 또는 «그 시각이 일정 안» 인 항차만 — 여유를 두어 지난 항차를 고르지 않는다(5.29 감사 상-3).
  let match = fc.voy ? forecastMatchOf(ships, { voy: fc.voy }) : null;
  //  하루 전에 오는 예보 — 글 시각 뒤 36시간 안에 시작하는 그 배 항차 가운데 가장 먼저 시작하는 것(5.29 재감사 중-B).
  //  5.85-05: 일정이 그날 시작하는 항차는 끝났어도 먼저다(앞 판과 같게). 없으면 끝나지 않은 기항(그 예보의 방향)에서 찾고, 거기에 없을 때만 전부에서 찾는다.
  const byTime = (pool) => {
    const m = kakaoVoyageAt(pool, room.ship, msg.ts, 0);
    if (m) return m;
    const nx = pool.map((v) => ({ v, r: planRangeOf(v.info.planDate) })).filter((x) => x.r && x.r[0] > msg.ts && x.r[0] - msg.ts <= 36 * 3600000).sort((a, b) => a.r[0] - b.r[0]);
    return nx.length ? nx[0].v : null;
  };
  if (!match && !fc.voy) {
    match = ships.find((v) => String(v.info.planDate || '').startsWith(msg.ymd))
      || byTime(ships.filter((v) => !forecastDoneFor(v.info, fc.mode || 'loading'))) || byTime(ships);
  }
  if (!match) return { note: `예보 ${fc.voy || msg.ymd} ${msg.hm} — 맞는 ${room.ship} 항차가 아직 없음(등록되면 다시 봄)`, msg, wait: true };
  const cur = (curOf ? curOf(match) : (match.info && match.info.forecast)) || {};
  if (cur.kakaoAt && Number(cur.kakaoAt) > msg.ts) return { note: `예보 ${match.key} — 더 늦은 카톡 예보가 이미 있음`, msg, done: true };
  if (cur.kakaoId === msg.id) return { note: `예보 ${match.key} — 같은 글 이미 넣음`, msg, done: true };
  const mode = fc.mode || 'loading';
  const base = `voyages/${match.key}`;
  const patch = {};
  const f = `${base}/info/forecast`;
  //  자식 경로로 쓴다 — CLL 메일이 넣은 긴급·수화물 컨(urgentCns·luggageCns·luggageSeals)과 그림(image)은 그대로 둔다(수집기 merge.py 와 같은 얕은 병합).
  Object.assign(patch, {
    [`${f}/voy`]: fc.voy || cur.voy || null, [`${f}/mode`]: mode,
    [`${f}/full`]: nz(fc.full), [`${f}/empty`]: nz(fc.empty), [`${f}/luggage`]: nz(fc.luggage),
    [`${f}/teu`]: fc.teu || null, [`${f}/calc`]: fc.calc, [`${f}/vans`]: fc.vans, [`${f}/summary`]: fc.summary || null,
    [`${f}/lolo`]: fc.lolo || null,
    [`${f}/raw`]: text, [`${f}/at`]: nowMs, [`${f}/by`]: '수집기(카톡)',
    [`${f}/kakaoAt`]: msg.ts, [`${f}/kakaoId`]: msg.id, [`${f}/kakaoRoom`]: room.title,
  });
  if (fc.urgentCns && fc.urgentCns.length) patch[`${f}/urgentCns`] = fc.urgentCns;
  if (fc.luggageCns && fc.luggageCns.length) patch[`${f}/luggageCns`] = fc.luggageCns;
  if (fc.luggageSeals && Object.keys(fc.luggageSeals).length) patch[`${f}/luggageSeals`] = fc.luggageSeals;
  //  홈 붙여넣기와 같은 칸 채우기(1.42·1.43-01) — 값이 있는 칸은 덮지 않는다. 섹션이 없으면 만든다.
  const slot = mode === 'loading' ? 'voy_l' : 'voy_d';
  const sec = mode === 'loading' ? 'loading' : 'discharge';
  if (fc.voy && !(match.info || {})[slot]) patch[`${base}/info/${slot}`] = fc.voy;
  if ((match.info[slot] || fc.voy) && !(match.has || {})[sec]) patch[`${base}/${sec}/_created`] = nowMs;
  return { key: match.key, patch, said: `${match.key} 예보 ${total}대(풀 ${fc.vans.full || 0} · 엠티 ${fc.vans.empty || 0})`, msg, kakaoAt: msg.ts, kakaoId: msg.id, done: true };
}

const DONE_VERB = { discharge_start: 'start', loading_start: 'start', discharge_done: 'done', loading_done: 'done' };
const cleanWho = (w) => String(w || '').replace(/^그린마린\s*/, '').replace(/\s*(부장|과장|차장|대리|주임|수석)$/, '').trim();
//  일어난 일을 알리는 글만 — 물음·조건·예정·다짐은 자동으로 적지 않는다(5.29 감사 상-1 · 미르 전달 보고 workReportParse 의 NEG/ASK 와 같은 뜻).
const NOT_CLAIM = /\?|나요|까요|ㄹ까|할까|했니|됐나|했나|언제|예정|이따|나중|곧\s|곧$|하면|나면|되면|끝나면|전에|후에|하겠|할게|할께|할\s*거|하려|해야|해도|아직|안\s*(됐|했|끝)|못\s*(했|함)/;
export function isKakaoClaim(body) { return !NOT_CLAIM.test(String(body || '')); }

//  한 글에 호기가 둘 이상(«1,2호기» · «1·2호기» · «1호기 2호기») — 누가 어느 호기인지 모른다
function multiCraneOf(body) {
  const t = String(body || '');
  if (/\d\s*[,·.\/&]\s*\d\s*호기/.test(t)) return true;
  return new Set((t.match(/(\d)\s*호기/g) || []).map((x) => x[0])).size > 1;
}

//  5.35-09 카톡 보낸 사람 → 검수원 이름. 명단(앱 STAFF_LIST + 서버 staffList — 수집기가 input.staff 로 넘김)에 있는 이름만 받는다.
//    검수사 2026-12-02 19:04 실측 — 카톡 별명 «연지사랑»(검수사 본인)이 한글 네 자라 작업자로 적혔다. 명단을 못 받았을 때만(옛 수집기) 한글 2~4자를 받는다.
let _kakaoStaff = null;
const KAKAO_NOT_NAME = /^(?:수석|부수석|관리자|검수원|검수사|검수|사무실|현장|반장|선사|본선|대리점|담당|기사|팀장|카톡|미르|클로드)$/;
export function kakaoStaffName(w0, staff = _kakaoStaff) {
  const w = String(w0 || '').trim(); if (!w) return '';
  //  수집기가 명단을 넘겼으면(비어 있어도 — 읽기 실패) 명단 대조만. 옛 규칙으로 되돌아가지 않는다(5.35-09 감사 중-1).
  if (Array.isArray(staff)) return matchStaffName(w, [...new Set([...allStaffNames(), ...staff])]);
  return matchStaffName(w) || (/^[가-힣]{2,4}$/.test(w) && !KAKAO_NOT_NAME.test(w) ? w : '');
}
/** 검수사 방 글 → 작업 기록 줄 [{ it, m, eqOther? }] (시각 순) */
function kakaoRowsOf(msgs) {
  const rows = [];
  //  글마다 따로 읽는다 — 같은 분에 두 사람이 보내도 보낸 사람·아이디가 섞이지 않는다(5.29 감사 중-3).
  for (const m of msgs) {
    //  호기만 달랑 온 글(«2호기»)은 바로 앞 2분 안의 호기 없는 보고에 물려준다(파서와 같은 규칙 — 글마다 따로 읽어도 · 재감사 하-A).
    const eq = /^\s*(\d)\s*호기\s*[.]?\s*$/.exec(m.body);
    if (eq) { const pv = rows.length ? rows[rows.length - 1] : null; if (pv && !pv.it.equip && Math.abs(m.ts - pv.m.ts) <= 120000) { pv.it.equip = `${eq[1]}호기`; if (cleanWho(m.who) !== cleanWho(pv.m.who)) pv.eqOther = true; } continue; }
    const { items } = parseKakaoWorkLog(`${yymd(m.ymd)}\n[${m.who}] [${m.hm}] ${m.body}`, {});
    for (const it of items) rows.push({ it, m });
  }
  rows.sort((a, b) => a.it.ts - b.it.ts);
  return rows;
}
/** 검수사 방 글 → 작업 시작·종료 쓰기 계획. 이미 앱에 있으면(같은 호기·같은 동작) 건드리지 않는다. 중단·재개·해치는 줄로만 보인다. */
export function kakaoWorkPlanOf(voy, msgs, nowMs) {
  const key = voy.key;
  const rows = kakaoRowsOf(msgs);
  const diff = diffAgainstReports(rows.map((x) => x.it), voy.reports || {}, (b) => parseInt(b, 10), voy.reports_deleted || null);
  let aw = JSON.parse(JSON.stringify(voy.activeWork || {}));
  const patch = {}, said = [], notes = [];
  const done = new Set();   // 이 회차에 적은 (호기|동작) — 같은 회차에 같은 보고 두 번 금지(5.29 감사 중-1)
  const laterDone = (equip, mode, ts) => Object.values(voy.reports || {}).some((x) => x && x.type === 'work_status' && x.equip === equip && x.action === `${mode}_done` && (Number(x.saidAt) || Number(x.ts)) >= ts)   /* 5.29-04 saidAt */
    || diff.some((x, j) => x.equip === equip && x.action === `${mode}_done` && x.ts >= ts && isKakaoClaim(rows[j].m.body));   // 물음 글의 완료는 세지 않는다(재감사 하-B)
  let lastKey = 0;
  diff.forEach((r, i) => {
    const m = rows[i].m;
    if (r.kind !== 'work_status' || !DONE_VERB[r.action]) return;
    const tag = `${key} ${r.equip || '호기?'} ${r.action} «${String(m.body).split('\n')[0].slice(0, 30)}»`;
    if (!isKakaoClaim(m.body)) { notes.push(`${tag} — 물음·예정 글이라 적지 않음`); return; }
    if (r.ts > m.ts + 60000 || r.ts > nowMs) { notes.push(`${tag} — 보낸 시각보다 뒤의 시각이라 적지 않음`); return; }
    if (r.dup) { notes.push(`${tag} — 앱에 이미 있음`); return; }
    if (r.replaces) { notes.push(`${tag} — 앱 기록과 시각이 다름(앱 ${new Date(r.prevTs).toTimeString().slice(0, 5)} · 카톡 ${new Date(r.ts).toTimeString().slice(0, 5)}) — 수집기는 옮기지 않음`); return; }
    if (!r.equip) { notes.push(`${tag} — 호기가 없어 적지 않음`); return; }
    const k2 = `${r.equip}|${r.action}`;
    if (done.has(k2)) { notes.push(`${tag} — 같은 회차에 이미 적음`); return; }
    const verb = DONE_VERB[r.action];
    //  시작인데 그 뒤 완료가 이미 있으면(앱 또는 이 회차) 보고만 넣고 «진행 중» 은 살리지 않는다(5.29 감사 상-2).
    const closed = verb === 'start' && laterDone(r.equip, r.mode, r.ts);
    const p = { kind: 'status', equip: r.equip, mode: r.mode, verb, reason: '', raw: r.raw };
    const plan = planMirWorkReport(p, { voyageKey: key, voyage: voy, activeWork: closed ? {} : aw, inspectors: {}, relayBy: '카톡', nowMs: r.ts });
    if (plan.ask) { notes.push(`${tag} — 적지 않음: ${plan.ask.replace(/🐱/g, '').trim()}`); return; }
    for (const w of plan.writes || []) {
      if (w.aw) {
        if (closed) continue;
        const { equip, mode, val } = w.aw;
        patch[`activeWork/${key}/${equip}/${mode}`] = val === undefined ? null : val;
        aw = { ...aw, [equip]: { ...(aw[equip] || {}), [mode]: val === undefined ? null : val } };
      } else if (w.report) {
        if (closed && w.report.action !== r.action) continue;   // 다른 작업을 «중단» 으로 바꾸는 곁가지도 넣지 않는다
        let ts = Math.max(r.ts, lastKey + 1);
        while ((voy.reports || {})[ts] || patch[`voyages/${key}/reports/${ts}`]) ts += 1;
        lastKey = ts;
        const by = cleanWho(m.who) || w.report.by || '';
        patch[`voyages/${key}/reports/${ts}`] = { ...w.report, by, via: 'kakao', relayBy: '카톡', kakaoId: m.id || '', ...(r.sentTs ? { sentTs: r.sentTs } : {}), ts, created_at: new Date(ts).toISOString() };
      }
    }
    done.add(k2);
    said.push(`${key} ${r.equip} ${r.action} ${new Date(r.ts).toTimeString().slice(0, 5)}`);
  });
  const sig = crewSignalsOf(voy, rows, msgs, notes);
  const cr = kakaoCrewRegOf(voy, sig, nowMs);
  Object.assign(patch, cr.patch); said.push(...cr.said); notes.push(...cr.notes);
  const pr = kakaoCrewPresenceOf(voy, msgs, nowMs);
  Object.assign(patch, pr.patch); said.push(...pr.said);
  return { patch, said, notes };
}

function crewSignalsOf(voy, rows, msgs, notes) {
  const key = voy.key;
  //  5.35-03 — 카톡 보고의 보낸 사람 = 그 시각 그 호기에 있던 사람. 호기 단추·미르 등록과 같은 한 건(info.craneCrew · info.crewPoolLog)으로 적는다.
  //    신호는 «그 자리에서 하는 말» 만 — 작업 시작·재개(완료·중단은 남이 대신 알리는 일이 잦다 · 감사 상-2), 그리고 컨번호가 든 글(데미지·실오류 — 그 컨을 내린·실은 호기).
  //    한 글에 호기가 둘 이상이면(«1,2호기 양하시작») 누가 어디인지 모르므로 쓰지 않는다. 호기만 따로 온 글을 다른 사람이 보냈으면 쓰지 않는다(감사 하-3).
  const sig = [];
  for (const [k, x] of Object.entries(voy.reports || {})) if (x && x.via === 'kakao' && x.type === 'work_status' && x.equip && /_start$/.test(String(x.action || ''))) sig.push({ equip: x.equip, by: x.by, ts: Number(x.saidAt) || Number(x.ts) || Number(k) || 0, why: '보고' });
  rows.forEach(({ it, m, eqOther }) => {
    if (it.kind !== 'work_status' || !it.equip || eqOther || !isKakaoClaim(m.body) || it.ts > m.ts + 60000) return;
    if (!/_start$|^resume$/.test(String(it.action || ''))) return;
    if (multiCraneOf(m.body)) return;
    sig.push({ equip: it.equip, by: m.who, ts: it.ts, why: '보고' });
  });
  //  검수사 2026-12-02 11:39 «데미지 실오류 … 컨번을 조회하면 어느 위치에서 나온지 알수 있고 그위치로 갱을 추정할수 있습니다» — 그 컨의 완료 기록 호기(voy.cnEquip — 수집기가 넘김)
  const cnEq = voy.cnEquip || {};
  for (const m of msgs) {
    if (!isKakaoClaim(m.body) || multiCraneOf(m.body)) continue;
    const cns = [...new Set((String(m.body).toUpperCase().replace(/\s+/g, '').match(/[A-Z]{4}\d{7}/g) || []))];
    const eqs = [...new Set(cns.map((c) => cnEq[c] && cnEq[c].equip).filter(Boolean))];
    if (eqs.length === 1) sig.push({ equip: eqs[0], by: m.who, ts: m.ts, why: `컨 ${cns.find((c) => cnEq[c])}` });
    else if (cns.length && !eqs.length) notes.push(`${key} «${String(m.body).split('\n')[0].slice(0, 30)}» — 컨 완료 기록이 없어 호기를 모름(작업자 기록 안 함)`);
  }
  return sig;
}

/**
 * 카톡 보고 → 호기 검수원 기록. 검수사 2026-12-02 11:32 «작업자는 공개가 원칙입니다» · 11:34 «작업자가 갱호기를 선택하거나 미르에게 작업자를 알려주거나
 * 수집기가 카톡에서 작업자를 알고 있거나 모두 한건 입니다» · 11:35 «카톡내용을 보면 보고 당시 누가 몇호기에 있었는지도 볼수 있을것입니다. 연태의 교대문제가 카톡내용으로 일부 해소 될것입니다».
 *  ① 그 조에 그 호기 등록이 없으면 조 등록(info.craneCrew/{조}/{N호기} = { name, at: 보고 시각, by:'카톡', src:'kakao' }) — 호기 단추·미르 등록과 같은 칸.
 *  ② 등록이 있는데 그 시각 그 호기 사람(crewNameAt 한 벌)이 보낸 사람과 다르면 교대 — info.crewPoolLog/{시각}_{N} = { at, equip, name, from, by:'카톡', src:'kakao' }
 *     (미르 «12:30 박진우 1호기 이형출과 교대» · 공동 담당 넘겨받기와 같은 자리·같은 판정 mergeCrewPoolLog). 등록 칸은 덮지 않는다.
 *  사람 이름으로 읽히지 않으면 적지 않는다 · 14시간 안의 보고만 · 같은 시각·같은 호기 교대 기록이 있으면 다시 안 씀.
 * signals = [{ equip:'1호기', by:'이형출', ts }]
 */
export function kakaoCrewRegOf(voy, signals, nowMs) {
  const key = voy && voy.key;
  const patch = {}, said = [], notes = [];
  //  연태(OBWH)만 — 검수사 2026-12-02 11:41 «이건은 오로지 연태선박에서만 적용됩니다»
  if (!key || !/^OBWH_/.test(String(key))) return { patch, said, notes };
  const info0 = (voy.info && typeof voy.info === 'object') ? voy.info : {};
  const infoW = { ...info0, craneCrew: JSON.parse(JSON.stringify(info0.craneCrew || {})), crewPoolLog: { ...(info0.crewPoolLog || {}) } };
  const regName = (e) => (!e ? '' : typeof e === 'string' ? e.trim() : (e.leftAs === 'admin' && Number(e.leftAt) > 0) || e.pool ? '' : String(e.name || '').trim());
  const seen = new Set();
  const NOT_NAME = /^(?:수석|부수석|관리자|검수원|검수사|검수|사무실|현장|반장|선사|본선|대리점|담당|기사|팀장|카톡|미르|클로드)$/;
  const lastOn = {};   // 이름 → { eq, ts } 이 회차 앞 신호(대신 보고 가리기)
  const list = (signals || []).filter((x) => x && /^\d\s*호기$/.test(String(x.equip || '').trim()) && x.ts > 0 && x.ts >= nowMs - 14 * 3600000 && x.ts <= nowMs + 10 * 60000).sort((a, b) => a.ts - b.ts);
  for (const x of list) {
    const eq = String(x.equip).replace(/\s+/g, '');
    const no = +eq[0];
    const w0 = cleanWho(x.by);
    //  명단(앱 안 STAFF_LIST + 서버 명단)에 있으면 그 이름 — 수집기 헬퍼에는 서버 명단이 없어 검수사 방(검수사만 있는 방)의 한글 두~네 자 이름도 받는다(이형출 실측).
    const nm = kakaoStaffName(w0);
    const sk = crewShiftAt(x.ts).key;
    const hm = new Date(x.ts).toTimeString().slice(0, 5);
    const tag = `${key} ${sk} ${eq} ${hm} «${x.by || ''}»`;
    const dk = `${sk}|${eq}|${nm}|${x.ts}`; if (seen.has(dk)) continue; seen.add(dk);
    if (!nm) { notes.push(`${tag} — 사람 이름으로 읽히지 않아 호기 기록 안 함`); continue; }
    //  5.44-03 — 보낸 사람이 수석검수면 조 등록·교대 기록을 만들지 않는다(앱에서 수석이 직접 호기를 고르는 길·미르 등록은 그대로).
    //    검수사 2026-12-08 03:40 «카톡에 수석이 있다고해서 호기에 등록이 되면 안됩니다.» · 판정은 equipHold.isChiefDuty 한 벌.
    //    대신 알림 가리기(lastOn)에도 넣지 않는다 — 수석 글이 일반 검수원의 다음 보고를 «대신 알림» 으로 막지 않게.
    if (isChiefDuty(nm)) { notes.push(`${tag} — ${nm} 은 수석검수라 카톡 보고로 호기 기록 안 함`); continue; }
    //  조 사이 빈 시간(06:30~08:00 · 17:30~19:00)의 글은 앞 조로 소급하지 않는다(감사 중-2) — 카페리 17:30~19:00 은 주간 사람이 이어 하므로 교대만 본다
    const sh = crewShiftAt(x.ts);
    const inGap = x.ts - sh.startMs > (/야간$/.test(sh.key) ? 11.5 : 9.5) * 3600000;
    const prevOn = lastOn[nm]; lastOn[nm] = { eq, ts: x.ts };
    const cc = infoW.craneCrew[sk] || {};
    const left = cc[eq] && typeof cc[eq] === 'object' && cc[eq].leftAs === 'admin' && Number(cc[eq].leftAt) > 0;
    if (left) { notes.push(`${tag} — 관리자로 떠난 칸이라 덮지 않음`); continue; }   // 감사 중-1(5.26 중1 되살림 막기)
    const reg = regName(cc[eq]);
    if (!reg && !(cc[eq] && typeof cc[eq] === 'object' && cc[eq].pool)) {
      //  그 시각 다른 호기에 있는 사람(조 등록 · 교대 기록 모두 — crewNameAt 한 벌 · 재감사 하-1)
      const other = [1, 2, 3, 4, 5].map((n) => [`${n}호기`]).find(([k]) => k !== eq && (regName(cc[k]) === nm || crewNameAt(infoW, x.ts, k) === nm));
      if (other) { notes.push(`${tag} — 그 시각 ${other[0]} 에 있는 사람 — 대신 알린 것일 수 있어 빈 호기에 적지 않음`); continue; }
      if (inGap) { notes.push(`${tag} — 조 사이 시각이라 조 등록 안 함`); continue; }
      //  처음 등록은 그 조 시작 시각으로(미르 fbSetCrewTimed 와 같은 규칙 — 늦게 적힌 등록 시각이 다른 호기의 교대 기록을 덮지 않게 · 감사 상-1)
      const v = { name: nm, at: sh.startMs, by: '카톡', src: 'kakao', inAt: x.ts };   // 5.67-01: 실제로 알린 시각(utils.myCraneOf)
      infoW.craneCrew[sk] = { ...cc, [eq]: v };
      patch[`voyages/${key}/info/craneCrew/${sk}/${eq}`] = v;
      said.push(`${key} ${sk} ${eq} ${nm} 호기 등록(카톡 ${hm})`);
      continue;
    }
    const cur = crewNameAt(infoW, x.ts, eq);
    if (cur === nm) continue;
    //  대신 알림 가리기 — 이 사람이 20분 안에 다른 호기로 알렸거나, 같은 조에 다른 호기로 등록돼 있고 그 호기를 떠난 기록이 없으면 옮긴 것으로 보지 않는다(감사 상-2)
    if (prevOn && prevOn.eq !== eq && x.ts - prevOn.ts <= 20 * 60000) { notes.push(`${tag} — 20분 안에 ${prevOn.eq} 로 알린 사람이라 대신 알림으로 봄`); continue; }
    const onOther = Object.keys(cc).map((k) => k.replace(/\s+/g, '')).find((k) => k !== eq && crewNameAt(infoW, x.ts, k) === nm);
    if (onOther) { notes.push(`${tag} — 그 시각 ${onOther} 사람이라 대신 알림으로 봄`); continue; }
    let at = x.ts; while (infoW.crewPoolLog[`${at}_${no}`] && infoW.crewPoolLog[`${at}_${no}`].name !== nm) at += 1;   // 같은 분 같은 호기 둘째 사람도 버리지 않는다(감사 하-1)
    const lk = `${at}_${no}`;
    if (infoW.crewPoolLog[lk]) continue;
    const v = { at, equip: eq, name: nm, from: cur || '', by: '카톡', src: 'kakao', why: x.why || '보고' };
    infoW.crewPoolLog[lk] = v;
    patch[`voyages/${key}/info/crewPoolLog/${lk}`] = v;
    said.push(`${key} ${eq} ${hm} ${cur || '?'} → ${nm} 교대(카톡)`);
  }
  return { patch, said, notes };
}

/**
 * 5.35-06 그 조에 연태 검수사방에서 말한 사람 = 그 조 작업자(호기를 몰라도). info.crewPresent/{조}/{이름} = { at:처음 말한 시각, src:'kakao' } — 처음 한 번만 적는다.
 * 검수사 2026-12-02 14:38 «지금 카톡을 보니 연태 작업자가 3명입니다. 박진우가 포함되어 있습니다» · 14:42 «박진우도 앱에선 AI입니다. 카톡만 사용하는 작업자죠».
 */
export function kakaoCrewPresenceOf(voy, msgs, nowMs) {
  const key = voy && voy.key;
  const patch = {}, said = [];
  if (!key || !/^OBWH_/.test(String(key))) return { patch, said };
  const cp = (voy.info && voy.info.crewPresent) || {};
  const NOT_NAME = /^(?:수석|부수석|관리자|검수원|검수사|검수|사무실|현장|반장|선사|본선|대리점|담당|기사|팀장|카톡|미르|클로드)$/;
  for (const m of [...(msgs || [])].sort((a, b) => a.ts - b.ts)) {
    if (!m || !(m.ts > 0) || m.ts < nowMs - 14 * 3600000 || m.ts > nowMs + 10 * 60000) continue;
    if (/(?:수석|부장|과장|차장|실장|이사)\s*$/.test(String(m.who || '').trim())) continue;   // 직함이 붙은 관리자 글은 작업자로 안 셈(감사 중-1)
    const w0 = cleanWho(m.who);
    const nm = kakaoStaffName(w0);
    if (!nm || isOwnerName(nm) || isHiddenStaff(nm) || isChiefDuty(nm)) continue;   // 검수사 본인·클로드는 작업자 아님(관리자 — 호기는 카톡 시작 보고·미르로만) · 5.44-03 수석검수도 그 조 작업자(AI 칩)로 안 셈(isChiefDuty 한 벌)
    const sk = crewShiftAt(m.ts).key;
    if ((cp[sk] && cp[sk][nm]) || patch[`voyages/${key}/info/crewPresent/${sk}/${nm}`]) continue;
    patch[`voyages/${key}/info/crewPresent/${sk}/${nm}`] = { at: m.ts, src: 'kakao' };
    said.push(`${key} ${sk} ${nm} 작업자(카톡)`);
  }
  return { patch, said };
}

/**
 * 5.35-03 쓸기 — 새 카톡 글이 없어도 이미 읽어 둔 검수사방 글(voyages/{키}/kakao · kind crew)로 호기 작업자 기록을 채운다.
 * 검수사 2026-12-02 12:38 «직접하는것은 의미가 없습니다. 저랑 클로드는 항상 언제나 있는것은 아니니까요» — 사람이 없어도 앱(수집기)이 스스로.
 * 보고는 다시 쓰지 않는다(작업자 기록만).
 */
function crewMsgsOf(voy, nowMs) {
  const p2 = (n) => String(n).padStart(2, '0');
  return Object.entries((voy && voy.kakao) || {})
    .filter(([, x]) => x && x.kind === 'crew' && Number(x.at) >= nowMs - 14 * 3600000 && Number(x.at) <= nowMs + 10 * 60000)
    .map(([id, x]) => { const d = new Date(Number(x.at)); return { id, ts: Number(x.at), ymd: `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, hm: `${p2(d.getHours())}:${p2(d.getMinutes())}`, who: x.who || '', body: String(x.body || '') }; })
    .sort((a, b) => a.ts - b.ts);
}
export function kakaoCrewSweepOf(voy, nowMs) {
  const msgs = crewMsgsOf(voy, nowMs);
  const notes = [];
  const sig = crewSignalsOf(voy, kakaoRowsOf(msgs), msgs, notes);
  const r = kakaoCrewRegOf(voy, sig, nowMs);
  const pr = kakaoCrewPresenceOf(voy, msgs, nowMs);
  return { patch: { ...r.patch, ...pr.patch }, said: [...r.said, ...pr.said], notes: [...notes, ...r.notes] };
}

/**
 * 한 회차 계획 — 수집기 kakao_helper 가 부른다.
 * input = { nowMs, rooms:[{ title, text }], seen:{ [방 제목]: [msgId…] }, voyages:[{ key, info, has:{loading,discharge}, reports, reports_deleted, activeWork }], firstRunHours }
 * 돌려줌 = { patch:{경로:값}, said:[…], notes:[…], seen:{ [방 제목]: [msgId…] }, rooms:[{ title, id, ship, kind, total, fresh }] }
 *   seen 에는 처리가 끝난 글만 넣는다 — 맞는 항차가 아직 없는 글은 48시간 동안 다음 회차에 다시 본다(5.29 감사 상-3).
 */
const WAIT_H = 48;
export function kakaoPlan(input) {
  _kakaoStaff = Array.isArray(input && input.staff) ? input.staff : null;   // 5.35-09 서버 명단
  try {
    const out = kakaoPlanInner(input);
    if (_kakaoStaff && !_kakaoStaff.length && out && Array.isArray(out.notes)) out.notes.push('서버 검수원 명단이 비어 앱 명단에 있는 이름만 작업자로 받음');
    return out;
  } finally { _kakaoStaff = null; }
}
function kakaoPlanInner(input) {
  const nowMs = Number(input && input.nowMs) || Date.now();
  const list = (input && input.voyages) || [];
  const seenIn = (input && input.seen) || {};
  const firstH = Number(input && input.firstRunHours) || 36;
  const patch = {}, said = [], notes = [], seenOut = {}, roomsOut = [];
  const fcCands = [];
  const waitIds = new Map();   // 방 제목 → Set(다시 볼 글)
  const wait = (sk, m) => { if (m.ts >= nowMs - WAIT_H * 3600000) { if (!waitIds.has(sk)) waitIds.set(sk, new Set()); waitIds.get(sk).add(m.id); } };
  const allIds = new Map();
  const crewDone = new Set();   // 이번 회차에 검수사방 글로 본 항차(작업자 기록까지 함께 됨)
  for (const rw of (input && input.rooms) || []) {
    const room = kakaoRoomOf(rw.title);
    if (!room) { notes.push(`모르는 방 «${rw.title}» — 읽지 않음`); continue; }
    const sk = room.title;   // 본 글 기억은 방 제목마다(일조·일조선사는 같은 배지만 다른 방 — 한 칸에 섞으면 서로 덮는다)
    const all = kakaoMessagesWithIds(rw.text || '', { baseDate: new Date(nowMs) });
    //  날짜 전환선 앞 글은 날짜가 짐작이다 — 자동으로는 쓰지 않는다(5.29 감사 중-8 · 다음 복사본에 전환선과 함께 오면 그때 쓴다).
    const msgs = all.filter((m) => m.dated);
    allIds.set(sk, msgs.map((m) => m.id));
    const had = new Set(seenIn[sk] || []);
    const first = !seenIn[sk];
    //  처음 읽는 방은 최근 것만(기본 36시간) — 지난 대화를 통째로 다시 적지 않는다.
    const fresh = msgs.filter((m) => !had.has(m.id) && (!first || m.ts >= nowMs - firstH * 3600000) && m.ts <= nowMs + 10 * 60000);
    const ro = { title: rw.title, id: room.id, ship: room.ship, kind: room.kind, total: msgs.length, fresh: fresh.length, waiting: 0 };
    roomsOut.push(ro);
    if (!fresh.length) continue;
    // ① 배 화면 줄
    for (const m of fresh) {
      if (isKakaoNoise(m.body)) continue;
      const v = kakaoVoyageAt(list, room.ship, m.ts);
      if (!v) { wait(sk, m); continue; }
      patch[`voyages/${v.key}/kakao/${m.id}`] = { room: room.title, kind: room.kind, who: m.who, at: m.ts, body: m.body.slice(0, 400) };
    }
    // ② 선사 방 — 물량 예보(모든 방을 모은 뒤 글 시각 순서로 — 5.29 감사 중-6)
    if (room.kind === 'line') for (const m of fresh) fcCands.push({ room, m, sk });
    // ③ 검수사 방 — 작업 시작·종료(항차별로 묶어서)
    if (room.kind === 'crew') {
      const byVoy = new Map();
      for (const m of fresh) {
        const v = kakaoVoyageAt(list, room.ship, m.ts);
        if (!v) { wait(sk, m); continue; }
        if (!byVoy.has(v.key)) byVoy.set(v.key, { v, msgs: [] });
        byVoy.get(v.key).msgs.push(m);
      }
      for (const { v, msgs: ms } of byVoy.values()) {
        const wp = kakaoWorkPlanOf(v, ms, nowMs);
        crewDone.add(v.key);
        Object.assign(patch, wp.patch); said.push(...wp.said); notes.push(...wp.notes);
      }
    }
  }
  //  5.35-03 쓸기 — 이번 회차에 검수사방 글로 보지 않은 연태 항차도 이미 읽어 둔 글로 작업자 기록을 채운다(새 글이 없어도)
  for (const v of list) {
    if (!v || !/^OBWH_/.test(String(v.key || ''))) continue;
    if (!crewDone.has(v.key)) {
      const sw = kakaoCrewSweepOf(v, nowMs);
      Object.assign(patch, sw.patch); said.push(...sw.said); notes.push(...sw.notes);
    } else {
      //  5.35-07 — 새 글로 본 항차도 그 조 작업자(crewPresent)는 이미 읽어 둔 줄 전체로 채운다(새 글만 보면 앞서 말한 사람이 빠진다 — 박진우 14:31)
      const pr = kakaoCrewPresenceOf(v, crewMsgsOf(v, nowMs), nowMs);
      for (const [k2, x] of Object.entries(pr.patch)) if (!(k2 in patch) || Number(x.at) < Number(patch[k2] && patch[k2].at)) { patch[k2] = x; }   // 처음 말한 시각으로(감사 하-5)
      said.push(...pr.said.filter((t) => !said.includes(t)));
    }
  }
  fcCands.sort((a, b) => a.m.ts - b.m.ts);
  const fcNow = new Map();   // 항차 키 → 이 회차에 계획한 예보(kakaoAt·kakaoId)
  for (const { room, m, sk } of fcCands) {
    const fp = kakaoForecastPlanOf(room, m, list, nowMs, (v) => ({ ...((v.info && v.info.forecast) || {}), ...(fcNow.get(v.key) || {}) }));
    if (!fp) continue;
    if (fp.patch) { Object.assign(patch, fp.patch); said.push(fp.said); fcNow.set(fp.key, { kakaoAt: fp.kakaoAt, kakaoId: fp.kakaoId }); }
    if (fp.note) notes.push(fp.note);
    if (fp.wait) wait(sk, m);
  }
  for (const ro of roomsOut) ro.waiting = (waitIds.get(ro.title) || new Set()).size;   // 수집기는 기다리는 글이 있는 방을 복사본이 그대로여도 다음 회차에 다시 넘긴다
  for (const [sk, ids] of allIds) {
    const w = waitIds.get(sk) || new Set();
    seenOut[sk] = Array.from(new Set([...(seenIn[sk] || []), ...ids.filter((id) => !w.has(id))])).slice(-3000);
  }
  //  방 없이 부른 쓸기 회차는 본 글 기억을 그대로 돌려준다(재감사 하-1 — 빈 기억으로 덮지 않게)
  return { patch, said, notes, seen: (input && Array.isArray(input.rooms) && input.rooms.length) ? seenOut : { ...seenIn }, rooms: roomsOut };
}

/** 배 화면 카톡 줄 — voyage.kakao 를 최신순으로(사진·삭제 줄은 애초에 안 들어온다) */
export function kakaoLinesOf(voyage, max = 40) {
  return Object.entries((voyage && voyage.kakao) || {})
    .map(([id, v]) => ({ id, ...(v || {}) }))
    .filter((x) => x && x.at && x.body)
    .sort((a, b) => b.at - a.at)
    .slice(0, max);
}
