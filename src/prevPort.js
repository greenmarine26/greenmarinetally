// 앞 항구(인천) 출항 한 줄 — 판정과 글 한 벌(홈 배 카드·항차 화면·미르). 재료는 voyages/{키}/info/prevPort(수집기가 적는다), 읽기만 한다.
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

function lineOf(voyage, now) {
  const r = voyage && voyage.info ? readPrev(voyage.info) : null;
  if (!r || pastPrev(voyage, r, now)) return '';
  const { p, name, arr, etd, atd } = r;
  const nw = now + KST;
  const src = p.etdSrc === '도선' ? '(도선 예보)' : p.etdSrc === '터미널' ? '(터미널 예정)' : '';
  const sail = num(p.sailMin);
  /** 평택 어림 — 떠나는 날과 다른 날이면 날짜도 적는다. */
  const ptk = (from) => {
    if (sail === null || sail <= 0) return '';
    const at = from + sail * 60000;
    return `평택 ${day(at) === day(from) ? hm(at) : dhm(at)}쯤(어림)`;
  };
  const parts = [];
  let leaves = etd;
  if (atd) {
    leaves = atd;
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
  if (!body.length) return '';
  const plan = wall(voyage.info.planDate);
  //  늦음 두 갈래 — 하나만 붙인다. 떠나는 것부터 늦으면 그 말, 아니면 평택 도착 어림(출항 + 걸리는 시간)을 작업 예정 앞자리와 견준다.
  //    걸리는 시간을 모르거나, 출항 예정이 지났는데 실제 출항이 없으면 도착 어림이 없다. 같은 시각은 늦은 것이 아니다.
  if (leaves && plan && plan < leaves) body.push(atd ? '작업 예정보다 늦게 떠났습니다' : '작업 예정보다 늦게 떠납니다');
  else if (plan && (atd || etd >= nw) && sail > 0 && plan < leaves + sail * 60000) body.push('평택에 작업 예정보다 늦게 닿을 듯합니다');
  const readAt = num(p.readAt);
  if (!atd && readAt && now - readAt > STALE_MS) body.push(`${Math.floor((now - readAt) / H)}시간 전 자료`);
  return body.join(' · ');
}

/** 그 항차의 앞 항구 한 줄. 보일 것이 없거나 모양이 이상하면 '' (던지지 않는다). */
export function prevPortLine(voyage, now = Date.now()) {
  try { return lineOf(voyage, now); } catch (e) { console.warn('[앞 항구] 한 줄 만들기 실패:', e); return ''; }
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
  const code = String((info && info.vsl) || '').toUpperCase();
  const label = (v) => [v.info.vsl, v.info.voy_d || v.info.voy].filter(Boolean).join(' ');
  if (info) {
    const own = prevPortLine(voyage, now);
    if (own) return `🚢 ${label(voyage)} — ${own}`;
    const sib = all.find((v) => code && String(v.info.vsl || '').toUpperCase() === code && prevPortLine(v, now));
    if (sib) return `🚢 ${label(sib)} — ${prevPortLine(sib, now)}`;
  }
  //  배를 이름으로 대지 않았으면(홈이 «지금 일하는 배» 를 대신 고른 것) 자료가 있는 배를 모두 말한다.
  const named = !!code && (String(q || '').toUpperCase().includes(code) || !all.length);
  if (!named) {
    const rows = all.map((v) => [v, prevPortLine(v, now)]).filter((x) => x[1]);
    if (rows.length) return rows.map(([v, s]) => `🚢 ${label(v)} — ${s}`).join('\n');
    if (!code) return '인천 출항 시각은 아직 없습니다.';
  }
  const r = readPrev(info);
  if (r && pastPrev(voyage, r, now)) return `🚢 ${label(voyage)} — 평택에 들어왔거나 지난 항차라 인천 출항 시각은 더 보이지 않아요.`;
  return `🚢 ${label(voyage)} — 인천 출항 시각은 아직 없습니다.`;
}
