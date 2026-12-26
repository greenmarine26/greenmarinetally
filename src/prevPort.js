// 앞 항구(인천) 출항 한 줄과 늦는 배 알림 — 판정과 글 한 벌(홈 배 카드·항차 화면·미르·콘앱). 재료는 voyages/{키}/info/prevPort(수집기가 적는다), 읽기만 한다.
//   검수사 «NSDC 인천에서 언제 평택으로 출항예정인지 알수 있어?» · «이런경우도 앱에서 알수 있었으면 합니다. 가장 손이 덜가는 방법으로».
//   시각은 한국 시각 글자 그대로다 — 글자를 «벽시계 ms» (Date.UTC)로 읽고 «지금» 도 +9시간 벽시계로 바꿔 견준다. 기기 시간대를 타지 않는다.
import { isWorkingNow, voyageHasLeft, qcWorkTally } from './utils.js';

const H = 3600000, KST = 9 * H;
const STALE_MS = 2 * H;          // 이보다 오래된 자료는 «N시간 전 자료»
const ARRIVED_MS = 6 * H;        // 평택 어림 도착 뒤 이만큼 지나면 이미 온 배로 본다(실제 도착 칸이 없다)
const SAIL_FALLBACK_MIN = 360;   // 위 판정에서만 쓰는 값 — 화면에는 내지 않는다
const DEAD_MS = 24 * H;          // 실제 출항 없이 예정이 하루 넘게 지났고 자료도 오래됐으면(STALE_MS) 접는다

/** 'YYYY-MM-DD HH:MM' → 벽시계 ms. 못 읽거나 있을 수 없는 날짜(13월 45일·24:00)면 0. */
const wall = (s) => {
  const m = typeof s === 'string' ? s.trim().match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/) : null;
  if (!m) return 0;
  const w = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  //  Date.UTC 는 넘치는 값을 다음 날·다음 달로 넘긴다 — 되읽은 글자가 다르면 없는 날짜다.
  return new Date(w).toISOString().slice(0, 16) === `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}` ? w : 0;
};
const day = (w) => new Date(w).toISOString().slice(0, 10);
const hm = (w) => new Date(w).toISOString().slice(11, 16);
const dhm = (w) => `${new Date(w).getUTCDate()}일 ${hm(w)}`;
const num = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : null);

const ROUND = 600000;           // 늦는 배 글의 도착 시각은 10분 단위(글에만 — 판정은 반올림 전 값)
/** 늦는 배 글의 끝말 — 미르 말투(mirTone)가 이 줄은 바꾸지 않아야 화면과 글자까지 같다. */
//  앞 항구 글 모양(«… 출항해 …» · «… 출항/입항 예정이 …라/였는데 …»)일 때만 — 미르의 다른 답에 든 «정도로 예상됩니다» 는 걸리지 않는다.
const WHEN_RE = '(?:어제|오늘|내일|\\d{1,2}일\\([일월화수목금토]\\)) \\d{2}:\\d{2}';
export const PREVPORT_LATE_RE = new RegExp(`(?:${WHEN_RE}에 출항해 |(?:출항|입항) 예정이 ${WHEN_RE}(?:라 |였는데 아직 출항 기록이 없어 ))(?:${WHEN_RE}정도로 예상됩니다\\.|작업 예정보다 늦습니다\\.)`);

//  전체 항차 — 걸리는 시간을 모르는 배가 같은 앞 항구의 다른 배에서 빌린다. 앱이 이미 받아 둔 목록을 적어 둔다(새로 읽지 않는다).
let _fleet = null;
const infoOf = (v) => (v && (v.info || v._info)) || null;
/** 전체 항차(객체 또는 배열)를 항차 키별로 보태 둔다 — 일부만 받은 화면이 전체를 지우지 않는다. */
export function notePrevPortFleet(voyages) {
  const rows = Object.entries(voyages || {}).filter(([, v]) => infoOf(v));
  if (rows.length) _fleet = { ..._fleet, ...Object.fromEntries(rows.map(([k, v]) => [v.key || k, v])) };
}

/** 걸리는 시간을 다른 배에서 빌려야 하는 항차인가 — prevPort(앞 항구 코드)가 있고 제 sailMin 이 없을 때만. */
export function needsPrevPortFleet(voyage) {
  const p = voyage && voyage.info && voyage.info.prevPort;
  return !!(p && typeof p === 'object' && p.port && !(num(p.sailMin) > 0));
}

/** 그 배의 sailMin. 없으면 같은 앞 항구(port) 다른 배의 sailMin(sailN 1 이상) 가운뎃값(배마다 한 값). 하나도 없으면 null. */
function sailOf(voyage, p, fleet) {
  const own = num(p.sailMin);
  if (own > 0) return own;
  if (!p.port) return null;
  const me = String(voyage.info.vsl || '').toUpperCase();
  const byShip = new Map();
  for (const v of Object.values(fleet || {})) {
    const i = infoOf(v), q = i && i.prevPort;
    if (!q || q.port !== p.port || !(num(q.sailMin) > 0) || !(num(q.sailN) >= 1)) continue;
    const code = String(i.vsl || '').toUpperCase();
    if (!code || code === me) continue;
    const at = num(q.readAt) || 0;
    if (!byShip.has(code) || byShip.get(code).at < at) byShip.set(code, { at, min: q.sailMin });
  }
  const a = [...byShip.values()].map((x) => x.min).sort((x, y) => x - y);
  if (!a.length) return null;
  const m = a.length >> 1;
  return Math.round(a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2);
}

/** 보는 날에 맞춘 시각 글 — 어제·오늘·내일, 그 밖은 «28일(월)». t·nw 는 벽시계 ms. */
const whenTxt = (t, nw) => {
  const d = Math.floor(t / (24 * H)) - Math.floor(nw / (24 * H));
  const w = new Date(t);
  const word = d === -1 ? '어제' : d === 0 ? '오늘' : d === 1 ? '내일' : `${w.getUTCDate()}일(${'일월화수목금토'[w.getUTCDay()]})`;
  return `${word} ${hm(t)}`;
};

/** 늦는 배면 { head, when(크게 그릴 도착 시각 · 모르면 ''), tail }, 아니면 null. 늦음 판정은 여기 한 벌. */
function lateOf(voyage, r, sail, now) {
  const info = voyage.info, plan = wall(info.planDate);
  if (!plan) return null;
  const { p, name, arr, etd, atd } = r;
  const nw = now + KST;
  const ident = [info.vsl, info.voy_d || info.voy_l || info.voy].filter(Boolean).join(' ');
  const readAt = num(p.readAt);
  const stale = !atd && readAt && now - readAt > STALE_MS ? ` · ${Math.floor((now - readAt) / H)}시간 전 자료` : '';
  const NOTIME = '작업 예정보다 늦습니다.';
  const out = (head, when, tail) => ({ head, when, tail: tail + stale });
  const arrive = (from, head) => (sail > 0
    ? out(head, whenTxt(Math.round((from + sail * 60000) / ROUND) * ROUND, nw), '정도로 예상됩니다.')
    : out(head, '', NOTIME));
  const lateFrom = (from) => plan < from || (sail > 0 && plan < from + sail * 60000);
  if (atd) return lateFrom(atd) ? arrive(atd, `${ident} ${name}에서 ${whenTxt(atd, nw)}에 출항해 `) : null;
  if (etd && etd >= nw) return lateFrom(etd) ? arrive(etd, `${ident} ${name} 출항 예정이 ${whenTxt(etd, nw)}라 `) : null;
  if (etd) {
    //  출항 예정이 지났는데 출항 기록이 없다 — 도착 시각을 짓지 않는다. 방금 읽은 자료면 «지금 떠나도 늦는가» 도 본다.
    const fresh = readAt && now - readAt <= STALE_MS;
    return plan < etd || (fresh && sail > 0 && plan < nw + sail * 60000)
      ? out(`${ident} ${name} 출항 예정이 ${whenTxt(etd, nw)}였는데 아직 출항 기록이 없어 `, '', NOTIME) : null;
  }
  return arr && plan < arr ? out(`${ident} ${name} 입항 예정이 ${whenTxt(arr, nw)}라 `, '', NOTIME) : null;
}

/** prevPort 칸을 읽는다. 모양이 이상하면 null. */
function readPrev(info) {
  const p = info && info.prevPort;
  if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
  const text = (x) => (typeof x === 'string' ? x.trim() : '');
  const name = text(p.name) || (p.port === 'KRINC' ? '인천' : text(p.port));
  const arr = wall(p.arr), etd = wall(p.etd), atd = wall(p.atd);
  if (!name || !(arr || etd || atd)) return null;
  return { p, name, arr, etd, atd };
}

/** 평택에 들어왔거나 작업을 시작한(또는 지난) 항차인가 — 그러면 아무것도 안 보인다.
 *  info.terminalStatus 만으로 가르지 않는다(SWSR 2613N 은 28일 예정인데 working) — 작업 중 판정은 utils.isWorkingNow 한 벌. */
function pastPrev(voyage, r, now) {
  const info = voyage.info, nw = now + KST;
  if (isWorkingNow(voyage, now) || voyageHasLeft(voyage, now)) return true;
  const st = wall(info.workStartAt);
  if (st && st <= nw) return true;
  if (info.dischargeDone || info.dischargeDoneAt || info.loadingDone) return true;
  if (['discharge', 'loading'].some((m) => Object.keys((voyage[m] && voyage[m].completed) || {}).length > 0)) return true;
  const plan = wall(info.planDate);
  if (plan && plan <= nw && qcWorkTally(info).done > 0) return true;
  if (r.atd) return nw > r.atd + (num(r.p.sailMin) ?? SAIL_FALLBACK_MIN) * 60000 + ARRIVED_MS;
  //  방금 읽은 자료가 «아직 안 떠났다» 고 하면 그것이 사실이다 — 오래된 자료(읽은 때 모름 포함)만 접는다.
  const readAt = num(r.p.readAt);
  if (readAt && now - readAt <= STALE_MS) return false;
  return nw > (r.etd || r.arr) + DEAD_MS;
}

function noticeOf(voyage, now, fleet) {
  const r = voyage && voyage.info ? readPrev(voyage.info) : null;
  if (!r || pastPrev(voyage, r, now)) return null;
  const { p, name, arr, etd, atd } = r;
  const nw = now + KST;
  const src = p.etdSrc === '도선' ? '(도선 예보)' : p.etdSrc === '터미널' ? '(터미널 예정)' : '';
  const sail = sailOf(voyage, p, fleet);
  const late = lateOf(voyage, r, sail, now);
  if (late) return { late: true, ...late, text: late.head + late.when + late.tail };
  /** 평택 어림 — 떠나는 날과 다른 날이면 날짜도 적는다. */
  const ptk = (from) => {
    if (sail === null || sail <= 0) return '';
    const at = from + sail * 60000;
    return `평택 ${day(at) === day(from) ? hm(at) : dhm(at)}쯤(어림)`;
  };
  const parts = [];
  if (atd) {
    parts.push(`${name} ${day(atd) === day(nw) ? hm(atd) : dhm(atd)} 출항`, ptk(atd));
  } else {
    const past = !!etd && etd < nw;
    const etdTxt = etd ? `${dhm(etd)} 출항 ${past ? `예정이었음${src}` : '예정'}` : '';
    if (p.arrDone === true) {
      const pct = num(p.pct);
      const work = pct !== null && pct > 0 && pct <= 100 ? `작업 중 ${Math.round(pct)}%` : '접안 중';
      if (past && work === '접안 중') parts.push(`${name} ${etdTxt}`);
      else parts.push(`${name} ${work}`, etdTxt);
      if (etd && !past) parts.push(ptk(etd));
    } else {
      //  아직 안 들어감 — 입항 예정과 출항 예정만. 출항 예정이 지났으면 입항 예정은 뺀다.
      if (arr && !past) parts.push(`${name} 입항 예정`.replace(' 입항', ` ${dhm(arr)} 입항`) + (arr < nw ? '이었음' : ''), etdTxt);
      else parts.push(etdTxt ? `${name} ${etdTxt}` : `${name} ${dhm(arr)} 입항 예정${arr < nw ? '이었음' : ''}`);
    }
  }
  const body = parts.filter(Boolean);
  if (!body.length) return null;
  const readAt = num(p.readAt);
  if (!atd && readAt && now - readAt > STALE_MS) body.push(`${Math.floor((now - readAt) / H)}시간 전 자료`);
  const text = body.join(' · ');
  return { late: false, head: text, when: '', tail: '', text };
}

/** 그 항차의 앞 항구 알림 { late, head, when, tail, text }. 보일 것이 없거나 모양이 이상하면 null (던지지 않는다).
 *  fleet 은 전체 항차(걸리는 시간 빌리기) — 안 넘기면 notePrevPortFleet 로 적어 둔 것. */
export function prevPortNotice(voyage, now = Date.now(), fleet = _fleet) {
  try { return noticeOf(voyage, now, fleet); } catch (e) { console.warn('[앞 항구] 한 줄 만들기 실패:', e); return null; }
}

/** 같은 것의 글만. 없으면 ''. */
export function prevPortLine(voyage, now = Date.now(), fleet = _fleet) {
  const x = prevPortNotice(voyage, now, fleet);
  return x ? x.text : '';
}

/** «인천에서 언제 떠나» 를 묻는 말인가. 화물·컨·대수를 묻는 말, 평택 출항을 묻는 말, 인천으로 가는 때를 묻는 말은 남의 말이다.
 *  항차 번호(2612N·0231E·R143E)는 먼저 떼고, 남은 네 자리 숫자만 컨번호로 본다. */
export function isPrevPortAsk(q) {
  const s = String(q || '').replace(/(^|[^A-Z0-9])[A-Z]?\d{3,5}[NSEW](?![A-Z0-9])/gi, '$1');
  return /인천/.test(s) && /출항|떠나|떠났|떠날|떠난|떠남|출발|나가|나갔|나오|나와|나올|빠지|빠져|빠졌/.test(s)
    && !/\d{4}/.test(s)
    //  화물·컨·대수·자료
    && !/몇\s*(?:대|개)|컨(?!테이너선|티넨|피던)|화물|리퍼|리스트|EDI|출항본|선적분|반출|물량/i.test(s)
    //  평택 출항·다음 항
    && !/평택항?\s*에서|평택항?\s*(?:을\s*)?(?:출항|떠나)|다음/.test(s)
    //  인천으로 가는 때
    && !/인천\s*(?:으로|로(?!부터)|행|까지)|인천\s*(?:에\s*)?(?:언제\s*)?(?:가(?=$|\s|려|는)|갈|도착|향해)/.test(s);
}

/** 미르 답 — voyage 는 고른 배(없으면 null), voyages 는 전체(항차 화면·콘앱은 없을 수 있다). */
export function prevPortAnswer(q, voyage, voyages, now = Date.now()) {
  const all = Object.values(voyages || {}).filter((v) => v && v.info);
  const info = (voyage && voyage.info) || null;
  const fleet = _fleet || voyages;   // 화면과 같은 전체 항차로 걸리는 시간을 빌린다
  const of = (v) => prevPortNotice(v, now, fleet);
  //  늦는 배 글은 배·항차를 스스로 말한다 — 앞에 이름을 또 붙이지 않는다(화면과 글자까지 같게).
  const say = (v, x) => (x.late ? `🚢 ${x.text}` : `🚢 ${label(v)} — ${x.text}`);
  const code = String((info && info.vsl) || '').toUpperCase();
  const label = (v) => [v.info.vsl, v.info.voy_d || v.info.voy].filter(Boolean).join(' ');
  if (info) {
    const own = of(voyage);
    if (own) return say(voyage, own);
    const sib = all.find((v) => code && String(v.info.vsl || '').toUpperCase() === code && of(v));
    if (sib) return say(sib, of(sib));
  }
  //  배를 이름으로 대지 않았으면(홈이 «지금 일하는 배» 를 대신 고른 것) 자료가 있는 배를 모두 말한다.
  const named = !!code && (String(q || '').toUpperCase().includes(code) || !all.length);
  if (!named) {
    const rows = all.map((v) => [v, of(v)]).filter((x) => x[1]);
    if (rows.length) return rows.map(([v, x]) => say(v, x)).join('\n');
    if (!code) return '인천 출항 시각은 아직 없습니다.';
  }
  const r = readPrev(info);
  if (r && pastPrev(voyage, r, now)) return `🚢 ${label(voyage)} — 평택에 들어왔거나 지난 항차라 인천 출항 시각은 더 보이지 않아요.`;
  return `🚢 ${label(voyage)} — 인천 출항 시각은 아직 없습니다.`;
}
