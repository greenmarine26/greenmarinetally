// 미르에게 말로 전한 작업보고(양하·선적 시작/완료/중단/재개 · 해치커버 열림/닫힘 · 콘박스 · 보고 취소)를 읽는 한 벌 — 순수 모듈(nlSearch 가 부른다)
//   검수사 2026-11-18 «저는 작업보고 내용은 미르에게 전달하는 방식으로 하겠습니다. 그러니 관리자가 전달하는 내용은 미르가 앱에 정확히 적용시켜야 할것입니다»
//   읽기만 한다 — 기록은 firebase.fbApplyMirWorkWrites(쓰는 자리 한 곳)가 mirWorkReport.planMirWorkReport 로 한다.
//   5.68 — 시각·이름은 reportWords 한 벌이 가려내고 여기서는 나머지 말(내용)만 읽는다. 그래서 «누가 · 몇 시 몇 분 · 몇 호기 · 무엇을(사유)» 의 차례가 달라도 같은 보고다.
//   ⚠ 잘못 읽으면 곧 기록이 된다 — 일어난 일을 알리는 끝맺음만 받는다(물음·부정·진행형·제안·예정은 null). 5.13 감사 상1·상2·상3.
import { readReportWords, dropUnknown, dropCall, dropShip, maskNames, reasonBefore, reasonAfter, isReasonWord, notDoneOf, afterWhy, WHOLE_RE } from './reportWords.js';
import { parseCraneMove } from './craneMoveParse.js';
import { spokenClockOf } from './spokenClock.js';
import { spokenStopReasonOf } from './pauseReasons.js';   // 작업 중단 사유 한 벌

//  «선적 종료»·«양하 종료» 는 완료다(카톡 읽기 kakaoWorkLog 와 같다). «작업 종료»·«야간 종료»·«종료» 만으로는 무엇이 끝났는지 모른다 — end 로 읽어 묻는다.
const VERB_RES = [
  ['resume', /재개|다시\s*시작/],
  ['start', /시작|개시/],
  ['done', /완료|끝났|끝냄|끝|(?:선적|양하|하역|로딩)\s*종료/],
  ['end', /종료/],
  ['pause', /중단|중지|멈췄|멈춤|정지|스톱/],
];
const PAUSE_RE = VERB_RES[4][1];
//  멈췄다는 말이 있는 자리 — «포맨이 중단하라고 해서 중단» 은 뒤의 «중단» 이 보고이고 앞은 사유다. 없으면 null.
const pauseAt = (t) => { const all = [...String(t || '').matchAll(new RegExp(PAUSE_RE.source, 'g'))]; return all.find((m) => !/^\s*(?:하|되)?(?:라고|라는|라|자고|래서)/.test(t.slice(m.index + m[0].length))) || all[0] || null; };
//  일어난 일을 알리는 끝맺음 — 동사 바로 뒤에 이것만 있어야 받는다(«완료 안됐어»·«끝나가»·«시작 전이야»·«시작할까»·«재개 해도 돼» 는 못 지난다)
const DONE_TAIL = /^\s*(?:했어요|했어|했음|했습니다|했다|함|됨|됐어요|됐어|됐습니다|됐음|합니다|입니다|이에요|이야|예요|요|어요|어|음|다|임|했고|됐고|하고|하고서|한\s*(?:후|뒤)(?:에)?|후(?:에)?)?\s*$/;
const END_TAIL = /^\s*(?:했어요|했어|했음|했습니다|했다|함|됨|됐어요|됐어|됐습니다|합니다|입니다|이에요|이야|예요|요)?\s*$/;
//  물음·부정·금지·예정·남의 말은 reportWords.notDoneOf 한 벌이 거른다. 여기 남은 것은 작업보고에만 있는 «진행 중·부탁» 말이다.
const DOING_RE = /아직|거의|나가|전에|전이|할까|할래|할\s*거|할게|알려|보여|중이(?!던)|중인지/;
//  무엇을 마쳤나 — «장비 수리 완료»·«고장 해결» 은 양하·선적 완료도 중단도 아니다
const SIDE_JOB = /(?:수리|정비|점검|교체|교대|복구|조치|준비|고장|장애|청소|식사|래싱|라싱|검사|검역|문제)\s*(?:작업\s*)?(?:을|를|이|가|은|는)?\s*$/, FIXED_RE = /(?:고장|장애|문제|수리|정비|점검|교체|복구)\s*(?:작업\s*)?(?:을|를|이|가|은|는)?\s*(?:다\s*)?(?:해결|완료|복구|해소|끝)/;
//  «선적중단 야간종료»·«작업 중단 야간작업 종료» — 종료가 사유인 중단이다(«작업 중단 종료» 는 아니다). 첫 묶음이 «중단» 까지.
export const STOP_BY_END = /((?:중단|중지)(?:했어|했음|함)?)\s*(?:사유\s*(?:는|은)?\s*)?(?:야간|주간|금일|오늘|당일|근무|조업|작업|하역|선적|양하)[가-힣\s]*?(?:종료|마감|끝)[가-힣]*/;
const STOP_OFF = /(?:중단|중지|멈춤|정지)\s*(?:상태\s*)?(?:을|를|이|가|은|는)?\s*(?:해제|풀|해소)/;   // «중단 해제» 는 재개다
const TIME_RE = /\d{1,2}\s*시(?!작|간)(?:\s*\d{1,2}\s*분)?|\d{1,2}:\d{2}/g;   // 5.29-04 감사 상 3: «2시간» 은 시각이 아니다
const OPEN_PAST = /열었|열림|열렸|열어\s*놨|열어\s*둠|오픈\s*(?:했|함|됨)|open(?:ed)?/i;
const CLOSE_PAST = /닫았|닫힘|닫혔|닫음|닫아\s*놨|클로즈\s*(?:했|함|됨)|close(?:d)?/i;

function clean(t) {
  return dropCall(t).replace(/[!.~]+$/g, '').trim();
}

const MODE_OF = (t) => (/선적|로딩|싣/.test(t) ? 'loading' : /양하|하역|내리/.test(t) ? 'discharge' : '');
const CRANE_RE = /(?<!\d)((?:[1-9]\s*(?:[·,、/]|및|와|과|이랑|하고)\s*)*[1-9])\s*호기(?:에서|만|는|은|이|가|를|을|도|의)?/g;
const cranesIn = (s) => [...new Set([...s.matchAll(CRANE_RE)].flatMap((m) => (m[1].match(/[1-9]/g) || []).map((d) => `${d}호기`)))];

/** 말 → { kind:'status'|'hatch'|'conbox'|'cancel', … } 또는 null(작업보고가 아니다). names — 알아볼 이름(안 주면 직원 명단).
 *  시각 at(spokenClock)·이름 name(여럿이면 names)·명단에 없는 이름 꼴 unknown 이 붙는다. verb 'end' 는 무엇이 끝났는지 물어야 하는 말(«2호기 종료»). */
export function parseMirWorkReport(text, names = null, opt = {}) {
  const t0 = clean(text);
  if (!t0 || t0.length > 90) return null;
  //  보고 취소 — 보고를 가리키는 말만(«취소» 한 마디는 다른 대화·칩에서도 나온다 — 감사 상3)
  const tc = dropShip(t0).text;   // 배 이름을 붙여 불러도(«ATPR 보고 취소»)
  if (/^(?:방금\s*)?(?:미르\s*)?(?:작업\s*)?보고\s*(?:취소|지워\s*줘?|지워|삭제)(?:해\s*줘|해|요)?$/.test(tc) || /^방금\s*(?:적은\s*)?(?:거|것|보고)\s*(?:취소|지워\s*줘?|지워)(?:해\s*줘|해|요)?$/.test(tc)) return { kind: 'cancel', raw: t0 };
  const W = readReportWords(t0, names);
  const t = W.core.replace(/(?:다\s*)?(?:끝나서|끝내서|끝나고|끝내고|마치고)\s+(?=(?:(?:선적|양하|하역|로딩|작업)\s*)*(?:을|를)?\s*(?:완료|종료))/, '');   // 배 이름·항차 번호는 reportWords 가 걷었다(«ATPR 2657W» 의 숫자가 베이로 읽히지 않게)
  if (t.length > 60) return null;   // 시각·이름을 걷어 낸 내용이 60자를 넘으면 보고 한마디가 아니다(붙여 넣은 글)
  if (DOING_RE.test(afterWhy(t)) || notDoneOf(t)) return null;
  const bare = W.at ? null : /(?<!\d)(?:[01]\d|2[0-3])[0-5]\d(?!\d)/.exec(t);   // «0415 1호기 선적 완료» — 시각인지 컨번호인지 몰라 묻는다(베이 번호로도 읽지 않는다)
  const said = { ...(W.at ? { at: W.at } : bare ? { at: { bad: 'bare', label: bare[0] } } : {}), ...(W.names.length ? { name: W.names[0].name } : {}), ...(new Set(W.names.map((x) => x.name)).size > 1 ? { names: [...new Set(W.names.map((x) => x.name))] } : {}), ...(W.unknown ? { unknown: W.unknown } : {}), ...(W.redo ? { redo: true } : {}), ...(W.was ? { was: true } : {}), ...(W.ship ? { ship: W.ship, voy: W.voy } : {}) };
  const eqm = /(?<!\d)([1-9])\s*호기/.exec(t);
  const equip = eqm ? `${eqm[1]}호기` : '';
  if (/콘\s*박스/.test(t)) {
    if (!/(?:내렸|올렸|했|줬|받았|나갔|들어갔|개\s*$|개요\s*$|개\s*(?:임|이야|예요)\s*$)/.test(t) && !(!W.plain && /개(?=\s|$)/.test(t)) && !/\d\s*개\s+[1-9]\s*호기\s*$/.test(t)) return null;
    const body = t.replace(/[1-9]\s*호기/g, ' ').replace(TIME_RE, ' ');
    const ty = /(20|40)\s*(?:자|피트|ft|FT|짜리)?/.exec(body);
    const n = /(\d{1,3})\s*개/.exec(body);
    return { kind: 'conbox', equip, type: ty ? ty[1] : '', count: n ? +n[1] : 0, raw: t0, ...said };
  }
  if (/해치|커버/.test(t) && !(PAUSE_RE.test(t) && !OPEN_PAST.test(t) && !CLOSE_PAST.test(t))) {   // «해치커버 문제로 2호기 선적 중단» 은 중단 보고다
    const action = OPEN_PAST.test(t) ? 'open' : CLOSE_PAST.test(t) ? 'close' : '';
    if (!action) return null;   // «해치 열어»·«닫을까» 처럼 일어난 일이 아닌 말은 받지 않는다(감사 상2)
    const pc = /(\d{1,2})\s*장/.exec(t);
    const body = t.replace(/[1-9]\s*호기/g, ' ').replace(/\d{1,2}\s*장/g, ' ').replace(TIME_RE, ' ');
    const bays = [];
    for (const m of body.matchAll(/(\d{1,2})/g)) { const b = String(+m[1]); if (+m[1] >= 1 && +m[1] <= 99 && !bays.includes(b)) bays.push(b); }
    return { kind: 'hatch', equip, action, bays, panelCount: pc ? +pc[1] : 0, raw: t0, ...said };
  }
  let verb = '', vm = null;
  for (const [v, re] of VERB_RES) { const m = v === 'pause' ? pauseAt(t) : re.exec(t); if (m) { verb = v; vm = m; break; } }
  if (verb && verb !== 'pause' && /[가-힣](?:(?<![에로])서|이라|때문에)\s/.test(t.slice(vm.index)) && PAUSE_RE.test(afterWhy(t))) { const m = pauseAt(t); if (m && m.index > vm.index) { verb = 'pause'; vm = m; } }   // «야간작업 끝나서 선적 중단» — 끝난 것은 사유다
  //  5.68 — «선적 중단 야간작업 종료»·«중단 … 끝» 은 종료가 사유인 중단이다. 앞에 나온 말이 그 보고다.
  if (verb === 'done' || verb === 'end') { const m = PAUSE_RE.exec(t); if (m && (m.index < vm.index || verb === 'end' || /종료/.test(vm[0]))) { verb = 'pause'; vm = m; } }
  if (verb === 'pause' && STOP_OFF.test(t)) { verb = 'resume'; vm = STOP_OFF.exec(t); }
  if (verb === 'pause' && FIXED_RE.test(t.slice(vm.index))) return null;   // «중단 고장 해결» — 멈췄다는 말이 아니다
  if (/^(?:done|end|start)$/.test(verb) && SIDE_JOB.test(t.slice(0, vm.index))) return null;
  const all = !equip && !said.name && verb !== 'pause' && WHOLE_RE.test(t) && (!!W.at || /호기|크레인|장비|갱/.test(WHOLE_RE.exec(t)[0]));   // «선적 전부 …» 처럼 호기도 시각도 없는 말은 조회다 · «전 호기 선적 완료» — 어느 호기들인지는 계획이 정한다
  //  «04:20 선적 완료»·«선적 재개» — 호기도 이름도 안 말한 보고. 말한 사람이 그 시각 쥔 호기로 적고, 모르면 묻는다(계획). «선적 완료» 한 마디와 앞에 다른 낱말이 붙은 말(«20풀 선적 완료»)은 조회다. «22:16 선적 시작» 은 배의 작업 시작 시각(startSet)이라 여기서 받지 않는다 — 시작은 호기나 이름을 말했을 때만 그 호기의 보고다.
  const self = !equip && !all && !said.name && !!MODE_OF(t) && /^(?:done|resume)$/.test(verb) && /^\s*(?:지금|방금|오늘)?\s*(?:선적|양하|하역|로딩)\s*(?:작업\s*)?(?:을|를|은|는|이|가|도)?\s*(?:다\s*)?$/.test(dropUnknown(t.slice(0, vm.index), W.unknown)) && !!W.at;   // 시각을 말했을 때만 — «선적 다 끝났어»·«양하 재개» 는 앞 판과 같은 뜻(조회)이다
  if (!equip && !W.at && /^(?:done|end|resume)$/.test(verb)) return null;   // 완료·재개는 시각이나 호기 번호를 함께 말해야 보고다 — «홍길동 선적 끝났어»·«전 호기 선적 끝났어» 는 앞 판처럼 조회다
  if (!verb || (!equip && !all && !self && (!said.name || (verb === 'pause' && WHOLE_RE.test(t))))) return null;   // 이름만 말했으면 그 사람의 호기(계획이 정한다) · «배 전체 중단» 은 배 전체 멈춤
  const mode = MODE_OF(t);
  if (!mode && !opt.bare && !/작업/.test(t) && !(equip && /^(?:pause|resume|end)$/.test(verb))) return null;   // «1호기 끝» 같은 말은 작업보고로 단정하지 않는다 · 5.68: 호기를 말한 중단·재개·종료는 작업을 안 말해도 그 호기의 일이다
  if (verb === 'start' && W.at && ((!mode && !opt.bare) || W.hits.length > 1)) return null;   // «1호기 09시 30분 시작»·호기마다 시각을 댄 말은 시작 시각 기록(startSet) · 5.29-04 감사 상 2: 시각이 붙은 재개는 작업보고(재개)로 읽는다
  //  감사 중 3 — 동사 앞에 말한 호기만(«4호기 작업중단 3호기 고장» 의 3호기는 사유) · «105호기» 의 5 는 호기가 아니다 · 앞에 없으면 뒤에 말한 호기(5.68 «선적 완료 1호기»)
  const head = t.slice(0, vm.index), tail0 = t.slice(vm.index + vm[0].length);
  const front = cranesIn(head), equips = front.length ? front : cranesIn(tail0);
  const tail = (front.length ? tail0 : tail0.replace(CRANE_RE, ' ')).replace(all ? WHOLE_RE : /$^/, ' ');
  let reason = '';
  if (verb === 'pause') {
    const pre = reasonBefore(dropUnknown(head.replace(CRANE_RE, ' ').replace(/\s*(?:(?:선적|양하|하역|로딩)\s*)?(?:작업\s*)?(?:을|를|은|는|이|가)?\s*$/, ''), W.unknown).replace(/^\s*(?:선적|양하|하역|로딩|작업)\s+(?=\S)/, ''));
    const post = reasonAfter(dropUnknown(tail, W.unknown));
    reason = pre && post && pre !== post ? `${pre} · ${post}` : post || pre;
    if (reason && !/^[가-힣A-Za-z0-9\s·,()/.\-&+~%℃]+$/.test(reason)) return null;
    reason = spokenStopReasonOf(reason, t0);   // «식사»·«강풍»·«교대 시간» 은 단추와 같은 이름으로
  } else if (verb === 'end') {
    if (!END_TAIL.test(tail)) return null;
  } else if (!DONE_TAIL.test(tail)) return null;
  //  5.29-04 — 함께 말한 호기 전부(«3호기 4호기 작업중단» — 검수사 2026-11-28 17:34 «3호기 4호기 둘다 작업중단입니다. 같은 시간에»)
  return { kind: 'status', equip: equips[0] || equip, equips, ...(all ? { all: true } : {}), ...(self ? { self: true } : {}), mode, verb, reason, raw: t0, at: null, ...said };
}

//  ★ 5.68 — 한마디에 보고가 둘 이상인 말(«1호기 04:15 선적 완료 2호기 04:20 선적 완료»·«04:30 2호기 선적 중단 04:35 재개»). 토막마다 위의 읽기를 그대로 돌린다.
//    돌려주는 것 [보고, …] · 하나라도 못 읽으면 [] (하나만 적지 않고 한 건씩 말해 달라고 묻는다) · 보고가 하나뿐인 말이면 null.
const CUT_RE = /(?:철수|이동|복귀|중단|중지|재개|시작|완료|종료|끝(?:났|냄|냈)?|열었|열림|열렸|닫았|닫힘|닫혔|내렸|올렸)[가-힣]*/g;
const LEAD_TIME = /^(?:(?:새벽|오전|아침|오후|저녁|밤|어제|오늘)\s*)*\d{1,2}\s*(?:[:：]\s*\d{2}|시(?:\s*\d{1,2}\s*분|\s*반)?)\s*(?:에|쯤|경|부터)?\s*/;
const NEXT_VERB = /(?:철수|복귀|중단|중지|재개|시작|완료|종료|끝|열었|열림|닫았|닫힘|내렸|올렸)(?!\s*(?:으로|로|때문|사유|이라|해서))/;
export function parseReportList(text, names = null) {
  const t0 = clean(text), S = dropShip(t0), t1 = /해치|커버/.test(S.text) ? S.text.replace(/열고(?![가-힣])/g, '열었고').replace(/닫고(?![가-힣])/g, '닫았고') : S.text;
  //  말한 시각이 하나뿐이면 앞에 있든 뒤에 있든 모든 건의 시각이다 — 걷어 내고 갈라서 토막마다 다시 붙인다(시각이 안 붙은 건이 조용히 «지금» 으로 적히지 않게).
  const C = spokenClockOf(t1), when = C && C.hits.length === 1 && C.at && !C.at.bad && C.rest.trim() ? t1.slice(C.hits[0].i, C.hits[0].end).trim() : '', t = when ? C.rest.replace(/\s+/g, ' ').trim() : t1, mk = maskNames(t, names);   // mk — 이름을 가린 글(글자 자리는 t 와 같다)
  //  «1호기 콘박스 20자 3개 40자 2개» — 크기마다 한 건
  const box = /콘\s*박스/.test(t) ? [...t.matchAll(/(?<!\d)(20|40)\s*(?:자|피트|ft)?\s*(?:짜리\s*)?(\d{1,3})\s*개/gi)] : [];
  if (box.length > 1) { const r = parseMirWorkReport(t, names); return r && r.kind === 'conbox' ? box.map((m) => ({ ...r, type: m[1], count: +m[2], ...(S.ship ? { ship: S.ship, voy: S.voy } : {}) })) : null; }
  if (t.length < 9 || t.length > 160 || (mk.match(CUT_RE) || []).length < 2) return null;
  const one = (y) => {   // 토막 하나 — 위의 읽기 그대로
    const mv = parseCraneMove(y, names);
    if (mv && /^(?:withdraw|move|return)$/.test(mv.kind)) return { ...mv, kind: 'move', move: mv.kind };
    const r = parseMirWorkReport(y, names, { bare: true }); if (r) return r.kind === 'cancel' ? null : r;
    const c = readReportWords(y, names).core, f = VERB_RES.map(([v, re]) => [v, c.search(re)]).filter((x) => x[1] >= 0).sort((a, b) => a[1] - b[1])[0];
    const st = f && f[0] === 'pause' && !notDoneOf(c) ? craneStopOf({ raw: y, sure: true, known: false, reason: '' }, names) : null;
    return st && st.verb ? st : null;
  };
  const parts = [];
  let from = 0;
  for (const m of mk.matchAll(CUT_RE)) {
    if (m.index < from) continue;
    const end = m.index + m[0].length, own = t.slice(from, end);
    let rest = t.slice(end), gap = /^[\s,.·/]*(?:(?:그리고|후|뒤)\s*)?/.exec(rest)[0].length;
    const tm = LEAD_TIME.exec(rest.slice(gap)), after = rest.slice(gap + (tm ? tm[0].length : 0));
    const N1 = readReportWords(after.split(' ')[0] || '', names), lead = /^[1-9]\s*호기(?!\s*(?:으로|로)(?![가-힣]))|^[1-9]\s*[,·]\s*[1-9]\s*호기/.test(after) || N1.names.length > 0 || (/해치|커버/.test(own) && /^\d{1,2}\s*(?:번|베이)/.test(after)) || (/^(?:선적|양하|하역)\s*(?:작업\s*)?(?:시작|완료|재개|중단)/.test(after) && MODE_OF(own) && MODE_OF(own) !== MODE_OF(after.slice(0, 3)));   // «양하 완료하고 선적 시작»
    if (!(NEXT_VERB.test(mk.slice(end + gap + (tm ? tm[0].length : 0))) || (/이동/.test(own) && /^(?:※+\S*\s+)?[1-9]\s*호기(?:는|은|에서|가|도)?\s*[1-9]\s*호기\s*(?:으로|로)\s*이동/.test(mk.slice(end + gap + (tm ? tm[0].length : 0))))) || !(lead || (tm && !/^[1-9]\s*호기/.test(after)))) continue;
    let cut = end;
    if (tm && !readReportWords(own, names).at) {   // «1호기 선적 완료 04:15 2호기 선적 완료 04:20» — 앞 토막에 시각이 없으면 뒤에 붙은 시각은 앞의 것
      if (!readReportWords(after, names).at) return one(own) ? [] : null;   // 어느 보고의 시각인지 모른다
      if (!lead) continue;
      cut = end + gap + tm[0].length;
    }
    parts.push(t.slice(from, cut)); from = cut;
  }
  if (!parts.length) return null;
  parts.push(t.slice(from));
  if (parts.some((x) => notDoneOf(x) === 'ask')) return null;   // 묻는 말은 보고가 아니다
  const out = []; let last = null, starts = 0, miss = 0;
  for (const raw of parts) {
    const x = raw.replace(/^[\s,.·/]+/, '').replace(/^(?:그리고|하고)\s*/, ''), who = readReportWords(x, names);
    const y = !/\d\s*호기/.test(x) && !who.names.length && last ? `${last.equips && last.equips.length > 1 ? last.equips.join(' ') : last.equip} ${x}` : x;   // 뒤 토막에 호기를 안 말했으면 앞과 같은 호기다
    const r = one(when ? `${when} ${y}` : y);
    if (!r) { miss++; continue; }
    if (last && r.kind === 'status' && !r.mode && last.mode && r.equip === last.equip) r.mode = last.mode;
    if (r.kind === 'status' && r.verb === 'start' && !r.mode) starts++;
    out.push({ ...r, ...(S.ship ? { ship: S.ship, voy: S.voy } : {}) }); last = r;
  }
  out.forEach((r, i) => { const nx = out[i + 1]; if (r.kind !== 'move' && !r.equip && !r.name && nx && nx.equip) { r.equip = nx.equip; if (r.equips) r.equips = [nx.equip]; } });   // 호기를 끝에 한 번만 말한 것
  const swap = parts.length > 1 && parts.every((x) => /^[\s,.·/]*(?:선적|양하|하역)\s*(?:작업\s*)?(?:중단|완료|종료|시작|재개)/.test(x)) && new Set(parts.map((x) => MODE_OF(x))).size > 1;   // «선적 중단하고 양하 시작» — 호기를 안 말해 못 읽은 두 건(배 전체 멈춤 하나로 적지 않는다)
  if (!when && out.some((r) => r.at) && out.some((r) => !r.at)) return [];   // 시각이 둘 이상인데 안 붙은 건이 있다 — 어느 시각인지 묻는다
  if (miss) return (out.length || swap) && t.length <= 90 ? [] : null;   // 하나라도 읽었으면 묻고, 하나도 못 읽었으면 보고 말이 아니다
  return starts === out.length ? null : out;   // «1호기 09:30 시작 2호기 10:00 시작» 은 시작 시각 기록(startSet)이다
}

//  «강풍대기 중»·«야식으로 쉬는 중»·«스프레더 고장으로 작업 중단» → 사유. 멈췄다는 말과 끝맺음만 걷어 낸다.
const STOP_END = /\s*(?:(?:선적|양하|하역|작업)?\s*(?:을|를|이|은|는)?\s*(?:중단|중지|멈췄|멈춤|멈춘|정지|스톱|스탑)(?!\s*하(?:라|자)고)|쉬고\s*있|쉬는\s*중|쉬는중|상태|중이(?!라)).*$/;
/** 멈춤 말(시각·이름·배 이름을 걷어 낸 글) → 말한 사유. 사유가 없으면 ''. */
export function stopReasonOf(core, said = core) {
  const x = String(core || '').replace(CRANE_RE, ' ').replace(WHOLE_RE, ' ').replace(/\s+/g, ' ').trim();
  //  «작업 중단 선사 지시»·«작업 중단 사유 물량 없음» — 사유가 뒤에 와도
  const v = pauseAt(x), b = v ? x.slice(v.index + v[0].length) : '', post = reasonAfter(b), marked = /(?:사유|이유|원인)\s*(?:는|은|가)?\s*\S/.test(b);
  if (post && (marked || isReasonWord(post)) && !/(?:기록|적어|알려|보고)/.test(post)) return spokenStopReasonOf(post, said);
  return spokenStopReasonOf(reasonBefore(x.replace(STOP_END, '').replace(/\s*(?:중|이야|이에요|입니다|임|이다)?[\s.!~]*$/, '').replace(/^(?:선적|양하|하역|작업)\s+(?=\S)/, '')), said);
}
/** ★ 5.68 — 멈춤 말에 호기가 있으면 그 호기의 중단 보고로 바꾼다(검수사 2026-12-24 «호기를 말한 중단은 그 호기의 중단»). 호기가 없으면 null(배 전체 멈춤 그대로).
 *  멈춤을 분명히 말한 것이 아니거나(«1호기 사진 못 해») 남의 말을 옮긴 것이면 { verb:'' } — 배 전체 멈춤으로도 적지 않는다. */
export function craneStopOf(ps, names = null) {
  const W = readReportWords(ps.raw, names), equips = cranesIn(W.core);
  if (!equips.length) return W.names.length && ps.sure && !WHOLE_RE.test(W.core) ? { kind: 'status', equip: '', equips: [], mode: MODE_OF(W.core), verb: 'pause', reason: stopReasonOf(W.core, ps.raw) || ps.reason, raw: ps.raw, at: W.at, name: W.names[0].name, ...(W.ship ? { ship: W.ship, voy: W.voy } : {}) } : null;
  if (notDoneOf(W.core) || FIXED_RE.test(W.core) || !(ps.sure || PAUSE_RE.test(W.core) || /쉬고\s*있|쉬는\s*중/.test(W.core))) return { verb: '' };
  return { kind: 'status', equip: equips[0], equips, mode: MODE_OF(W.core), verb: 'pause', reason: stopReasonOf(W.core, ps.raw) || (ps.known ? ps.reason : '쉬는 중'), raw: ps.raw, at: W.at, ...(W.names.length ? { name: W.names[0].name } : {}), ...(W.unknown ? { unknown: W.unknown } : {}), ...(W.redo ? { redo: true } : {}), ...(W.was ? { was: true } : {}), ...(W.ship ? { ship: W.ship, voy: W.voy } : {}) };
}

/** RTDB 에 쓴 값과 읽은 값이 같은가 — RTDB 는 키를 이름순으로 돌려주고 null 칸을 빼고 돌려준다(5.13 감사 중-가). 미르 «보고 취소» 가 «미르가 쓴 그대로인가» 를 잴 때 쓴다. */
export function sameRtdbVal(a, b) {
  const norm = (v) => {
    if (v === null || v === undefined) return null;
    if (Array.isArray(v)) return v.map(norm);
    if (typeof v === 'object') { const o = {}; for (const k of Object.keys(v).sort()) { const x = norm(v[k]); if (x !== null) o[k] = x; } return Object.keys(o).length ? o : null; }
    return v;
  };
  return JSON.stringify(norm(a)) === JSON.stringify(norm(b));
}
