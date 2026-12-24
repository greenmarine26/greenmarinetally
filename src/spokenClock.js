// 말 속 시각 읽기 한 벌 — 미르에게 알리는 모든 보고(시작·중단·재개·완료·해치·콘박스·배 전체 멈춤·철수·이동·복귀·장비교체·교대)가 같이 쓴다. import 없는 순수 모듈 (TallyOne 5.68)
//   검수사 2026-12-24 09:31 «미르에게 시간에 철수호기를 알리면 앱에 적용이 되게 해야 할것입니다» · 09:57 «미르에게 알리는건 검수원 몇시 몇분 각종보고내용».
//   ① spokenClockOf(글) — 글에서 시각을 찾아 { at, rest(시각을 걷어 낸 글) }. 시각이 없으면 null.
//   ② saidWhenOf(at)    — 그 시각을 실제 ms 로. 못 쓰면 { ms: 0, why } — 부르는 쪽은 적지 않고 묻는다(지금 시각으로 조용히 적지 않는다).
//   ③ saidAtMs(at)      — 5.29-04 부터 쓰던 이름. ②와 같은 후보에서 가장 가까운 지난 시각.

const SLACK_MS = 5 * 60000, H = 3600000, DAY_MS = 24 * H;   // 폰 시계 오차 — 5분 앞선 시각까지는 «지금» 으로 받는다
//  곧 올 시각이면 «아직 안 온 시각» 으로 본다 — 하루 전 같은 시각으로 넘겨짚지 않는다. 헷갈리는 시각(«9시»)은 한 시간, 분명한 시각(«05:30»)은 세 시간 안.
const SOON_MS = { exact: 3 * H, loose: H };

const KO_HOUR = { 열두: 12, 열한: 11, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10, 한: 1, 두: 2, 세: 3, 네: 4 };
const KO_DIGIT = { 일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9 };
const AP = '새벽|오전|아침|오후|점심|저녁|한밤중|한밤|낮|밤';
const DAY_OFF = { 그저께: -2, 그제: -2, 어저께: -1, 어젯밤: -1, 어제: -1, 간밤: -1, 지난밤: -1, 오늘: 0, 내일모레: 2, 내일: 1, 모레: 2 };
const DAY = Object.keys(DAY_OFF).join('|');
const NIGHT_DAY = /어젯밤|간밤|지난밤/;
const B = '(?<![가-힣])';   // 낱말 처음에서만
const CLOCK_SRC = `(?:${B}(${DAY})(?:의|에)?\\s*)?(?:${B}(${AP})(?:에)?\\s*)?(?:`
  + '(?<![\\d.:/-])(\\d{1,2})\\s*[:：]\\s*(\\d{2})(?::\\d{2}(?!\\d))?(?!\\s*:|\\d)'   // 04:21 · 04:21:50
  + '|(?<![\\d.:/-])(\\d{1,2})\\s*시(?!간|작)'                                      // 4시 · 04시 («2시간»·«시작» 은 아니다)
  + `|${B}(${Object.keys(KO_HOUR).join('|')})\\s*시(?=\\s|$|[,.!~]|에|쯤|경|정각|정도|반|부터|까지|[일이삼사오]?십|[일이삼사오육칠팔구]\\s*분)`   // 네 시
  + `|${B}(자정|정오)(?=\\s|$|[,.!~]|에|쯤|경))`;
//  «시» 뒤의 분 — 21분 · 반 · 이십일 분 · 21(뒤에 호기·번·단… 이 없을 때)
const MIN_RE = new RegExp('^(?:\\s*(\\d{1,2})\\s*분|\\s*(반)(?!\\s*(?:장|갱|대))|\\s*((?:[이삼사오]?십)?[일이삼사오육칠팔구]?)\\s*분'
  + '|\\s*(\\d{2})(?!\\d|\\s*(?:호기|번|단|대|개|장|베이|열|칸|시|분|피트|자|:|[A-Za-z(,·&/]|\\d{1,2}\\s*(?:번|베이|[,·&/]))))');
//  시각 뒤에 붙는 말 — «쯤에»·«경»·«에서»·«부터»
const TAIL_RE = /^(?:\s*(?:정각|정도|즈음|무렵|쯤|경(?=에|부터|까지|\s|$|[,.!~])))*(?:에서부터|에서|에는|에|부터|부로|까지|께)?(?![가-힣]*(?:어컨|러))/;
//  «4시 전에»·«04:21 지나서» — 그 시각이 아니라 그 앞뒤라 있었던 때로 쓸 수 없다
const VAGUE_RE = /^\s*(?:이전|직전|전(?!\s*(?:호기|장비|크레인|갱))(?:에|까지)?(?=\s|$|[,.])|넘어|넘겨|지나|이후|직후|후(?:에)?(?=\s|$|[,.]))/;

const koMin = (s) => { const m = /^(?:([이삼사오])?(십))?([일이삼사오육칠팔구])?$/.exec(s || ''); return m && s ? (m[2] ? (m[1] ? KO_DIGIT[m[1]] : 1) * 10 : 0) + (m[3] ? KO_DIGIT[m[3]] : 0) : 0; };
const p2 = (n) => String(n).padStart(2, '0');

//  오전·오후 말로 24시간 시(時)를 정한다. 말이 안 되면(«새벽 16시») -1.
function hourOf(ap, h) {
  const am = /새벽|오전|아침/.test(ap);
  if (h > 12) return am ? -1 : h;
  if (am) return h === 12 ? 0 : h;
  if (ap === '오후') return h === 12 || h === 0 ? 12 : h + 12;
  if (/점심|낮/.test(ap)) return h >= 1 && h <= 6 ? h + 12 : h;
  if (ap === '저녁') return h === 12 ? 0 : h >= 4 ? h + 12 : h;
  return h === 12 ? 0 : h >= 6 ? h + 12 : h;   // 밤 — «밤 4시» 는 새벽 04시, «밤 11시» 는 23시
}

const DATE_RE = /(?:(?:\d{4}\s*년\s*)?(?<!\d)(?:(\d{1,2})\s*월\s*)?(\d{1,2})\s*일(?:날)?|(?<![\d.:/-])(\d{1,2})\s*[./-]\s*(\d{1,2})\.?)\s*(?:\(?[월화수목금토일](?:요일)?\)?\s*)?$/;
/** 글 속 시각. 없으면 null.
 *  반환 { at, rest, hits } — rest 는 시각(과 거기 붙은 날짜·오전오후·조사)을 걷어 낸 글 · hits 는 시각마다 { i, end, at }(교대처럼 시각이 여럿인 말).
 *    at = { hh, mm, exact, day, label } · exact = 헷갈리지 않는 시각(두 자리 «04:21»·«04시» · 13시 이상 · 새벽/오전/오후… 말) — 다른 반나절로 넘겨짚지 않는다.
 *    못 쓰는 시각은 at = { bad: 'none'|'multi'|'vague', label }(작업보고는 'bare' «0415» 도 — workReportParse) — «25:10»·서로 다른 시각 둘·«4시 전에».
 *  skipBefore — 이 낱말이 바로 뒤에 오는 시각은 다른 일의 것이라 보지 않는다(예 «04:30 시작»). */
export function spokenClockOf(text, skipBefore = null) {
  const t = String(text || '');
  if (!/\d|시|자정|정오|분\s*전/.test(t)) return null;
  const re = new RegExp(CLOCK_SRC, 'g'), hits = [];
  for (let m; (m = re.exec(t));) {
    let end = m.index + m[0].length, mm = m[4] ? +m[4] : 0;
    const word = m[7] || '', hs = word ? (word === '자정' ? '00' : '12') : (m[3] || m[5] || String(KO_HOUR[m[6]]));
    if (!word && !m[4]) { const x = MIN_RE.exec(t.slice(end)); if (x && x[0].trim() !== '분') { mm = x[1] ? +x[1] : x[2] ? 30 : x[4] ? +x[4] : koMin(x[3]); end += x[0].length; } }
    const raw = t.slice(m.index, end).trim();
    end += TAIL_RE.exec(t.slice(end)) ? TAIL_RE.exec(t.slice(end))[0].length : 0;
    re.lastIndex = Math.max(re.lastIndex, end);
    const after = t.slice(end);
    if (skipBefore && skipBefore.test(after)) continue;
    //  두 자리로 말한 시각은 24시간 시각이다 — «04:21»·«10:30»·«04시». «10시» 는 낮밤을 안 말한 것.
    //  «24일 04:21»·«12월 24일 04:21»·«12/24 04:21»·«10-22 23:01» — 시각 앞에 말한 날짜
    const dm = DATE_RE.exec(t.slice(0, m.index)), i0 = dm ? dm.index : m.index;
    hits.push({ i: i0, md: dm ? [+(dm[1] || dm[3] || 0), +(dm[2] || dm[4])] : null, end, day: m[1] || '', ap: m[2] || '', h: +hs, two: !!word || (m[3] ? m[3].length === 2 : /^0\d$/.test(hs)), mm, raw: dm ? `${dm[0].trim()} ${raw}` : raw, vague: VAGUE_RE.test(after) });
  }
  if (!hits.length) return agoOf(t);
  let rest = '', from = 0;
  for (const x of hits) { rest += t.slice(from, x.i) + ' '; from = x.end; }
  rest += t.slice(from);
  //  «새벽에 1호기 4시 21분 철수»·«어제 1호기 23:50 철수» — 시각과 떨어져 말한 날짜·오전오후도 그 시각의 것이다
  const loose = (src) => { const m = new RegExp(`${B}(${src})(?:에는|에)?(?=\\s)(?!\\s*(?:식사|밥|먹))`).exec(rest); if (!m) return ''; rest = rest.slice(0, m.index) + ' ' + rest.slice(m.index + m[0].length); return m[1]; };
  const day0 = hits.some((x) => x.day) ? '' : loose(DAY), ap0 = hits.some((x) => x.ap) ? '' : loose('새벽|오전|아침|오후|저녁|밤');
  for (const x of hits) x.at = atOf({ ...x, day: x.day || day0, ap: x.ap || ap0 });
  const key = (a) => (a.bad ? `!${a.label}` : `${a.md || ''}|${a.day}|${a.exact ? a.hh : a.hh % 12}|${a.mm}`);
  const at = new Set(hits.map((x) => key(x.at))).size > 1 ? { bad: 'multi', label: [...new Set(hits.map((x) => x.raw))].join(' · ') } : (hits.find((x) => x.at.exact) || hits[0]).at;
  return { at, rest: rest.replace(/\s+/g, ' ').trim(), hits: hits.map((x) => ({ i: x.i, end: x.end, at: x.at })) };
}
//  «30분 전에»·«두 시간 전»·«1시간 반 전에» — 지금에서 거꾸로 센 시각. 동사 뒤에 붙은 «철수 30분 전» 은 아직 안 한 일일 수 있어 못 쓰는 시각(vague)으로 묻는다.
const AGO_RE = new RegExp(`(?:(?:(\\d{1,2})|${B}(${Object.keys(KO_HOUR).join('|')}))\\s*시간(?:\\s*(\\d{1,2})\\s*분|\\s*(반))?|(?<![\\d.:])(\\d{1,3})\\s*분|${B}((?:[이삼사오]?십)?[일이삼사오육칠팔구]?)\\s*분)\\s*(?:쯤\\s*|정도\\s*)?전(에|쯤에|쯤|부터|부로)?(?![가-힣])`);
function agoOf(t) {
  const m = AGO_RE.exec(t); if (!m) return null;
  const h = m[1] ? +m[1] : m[2] ? KO_HOUR[m[2]] : 0, rel = h * 60 + (m[3] ? +m[3] : m[4] ? 30 : m[5] ? +m[5] : m[6] ? koMin(m[6]) : 0);
  if (!rel) return null;
  const label = m[0].trim().replace(/(?:에|부터|부로)$/, ''), end = m.index + m[0].length;
  const at = !m[7] && /(?:철수|이동|복귀|교체|교대|중단|재개|완료|종료|시작)\s*$/.test(t.slice(0, m.index)) ? { bad: 'vague', label } : { rel, exact: true, day: null, label };
  return { at, rest: `${t.slice(0, m.index)} ${t.slice(end)}`.replace(/\s+/g, ' ').trim(), hits: [{ i: m.index, end, at }] };
}
function atOf(x) {
  const label = x.raw;
  if (x.vague) return { bad: 'vague', label };
  if (x.h > 24 || x.mm > 59 || (x.h === 24 && x.mm > 0)) return { bad: 'none', label };
  const ap = x.ap || (NIGHT_DAY.test(x.day) ? '밤' : '');
  let h = x.h === 24 ? 0 : x.h, day = x.day ? DAY_OFF[x.day] : null;
  if (ap && (h = hourOf(ap, h)) < 0) return { bad: 'none', label };
  if (day === -1 && /밤/.test(ap) && h < 6) day = 0;   // «어제 밤 2시»·«어젯밤 2시» 는 날이 바뀐 오늘 02시다
  return { hh: h, mm: x.mm, exact: !!ap || x.two || h === 0 || h > 12, day, ...(x.md ? { md: x.md } : {}), label };
}

const msOf = (h, mm, off, nowMs) => { const d = new Date(nowMs); d.setDate(d.getDate() + off); d.setHours(h, mm || 0, 0, 0); return d.getTime(); };
//  후보 — 가장 가까운 지난 시각(past)과 다음에 올 시각(next). 분명한 시각은 24시간, 헷갈리는 시각은 앞뒤 반나절을 다 보므로 12시간 안.
function candsOf(at, nowMs) {
  const loose = !at.exact, H2 = loose && at.hh >= 1 && at.hh <= 12 ? [at.hh, at.hh === 12 ? 0 : at.hh + 12] : [at.hh];
  let past = 0, next = 0;
  for (const h of H2) for (const off of (at.day == null ? [-1, 0, 1] : [at.day])) {
    const ms = msOf(h, at.mm, off, nowMs);
    if (at.md) { const d = new Date(ms); if (d.getDate() !== at.md[1] || (at.md[0] && d.getMonth() + 1 !== at.md[0])) continue; }
    if (ms > nowMs + SLACK_MS) { if (!next || ms < next) next = ms; }
    else if (nowMs - ms <= (loose && at.day == null ? 12 * H : DAY_MS) && ms > past) past = ms;
  }
  return { past, next };
}

export const agoMs = (at, nowMs) => Math.floor(nowMs / 60000) * 60000 - at.rel * 60000;
/** 말한 시각 → { ms, why }. 못 쓰면 ms 0 과 까닭 'none'(없는 시각)|'multi'|'vague'|'future'(아직 안 옴)|'old'(하루보다 전). 시각을 안 말했으면 둘 다 빈다. */
export function saidWhenOf(at, nowMs = Date.now()) {
  if (!at) return { ms: 0, why: '' };
  if (at.bad) return { ms: 0, why: at.bad };
  if (at.rel != null) return at.rel * 60000 > DAY_MS ? { ms: 0, why: 'old' } : { ms: agoMs(at, nowMs), why: '' };
  const { past, next } = candsOf(at, nowMs);
  if (at.day == null && next && next - nowMs < SOON_MS[at.exact ? 'exact' : 'loose'] && nowMs - past > SLACK_MS) return { ms: 0, why: 'future' };
  return past ? { ms: past, why: '' } : { ms: 0, why: next ? 'future' : 'old' };
}

/** ★ 5.29-04 — 말한 시각(hh:mm)을 가장 가까운 지난 그 시각의 ms 로. 못 쓰면 0. «3시 반» 처럼 오전·오후를 안 붙였으면 03:30 · 15:30 중 가까운 지난 쪽(12시간 안). */
export function saidAtMs(at, nowMs = Date.now()) {
  return !at || at.bad ? 0 : at.rel != null ? agoMs(at, nowMs) : at.hh >= 0 ? candsOf(at, nowMs).past : 0;
}

/** 화면·답이 같이 쓰는 시각 꼴 — «04:21» · 오늘이 아니면 «어제 23:50» · 더 멀면 «12-22 23:50». */
export function clockText(ms, nowMs = 0) {
  const d = new Date(ms), hm = `${p2(d.getHours())}:${p2(d.getMinutes())}`;
  if (!nowMs || d.toDateString() === new Date(nowMs).toDateString()) return hm;
  return d.toDateString() === new Date(msOf(0, 0, -1, nowMs)).toDateString() ? `어제 ${hm}` : `${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${hm}`;
}

/** 보고 글(message)의 «시각:» 줄 꼴 — «12. 24. 04:21». */
export const stampText = (t) => (t instanceof Date ? t : new Date(t || Date.now())).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });

/** 시각을 왜 못 썼는지 — 모든 보고가 같은 말로 묻는다. what = 무슨 보고인지, ex = 다시 말할 본보기. */
export function clockAskText(why, at, nowMs, what, ex) {
  const s = (at && at.label) || '', nowS = clockText(nowMs);
  const say = why === 'bare' ? `«${s}» 이 시각인지 컨 번호인지 모르겠어요 — 시각이면 «${s.slice(0, 2)}:${s.slice(2)}» 처럼 말해 주세요` : why === 'none' ? `«${s}» 는 없는 시각이에요` : why === 'multi' ? `시각을 둘 말해서(${s}) 어느 것인지 모르겠어요`
    : why === 'vague' ? `«${s}» 의 앞뒤라고만 들어서 몇 시 몇 분인지 모르겠어요` : why === 'future' ? `«${s}» 는 아직 안 온 시각이에요(지금 ${nowS})` : `«${s}» 는 하루보다 전이라 못 적어요(지금 ${nowS})`;
  return `🕓 ${what ? `${what} — ` : ''}${say} 🐱 아직 안 적었어요. 몇 시 몇 분이었는지 다시 말해 주세요. (예: "${ex}")`;
}
