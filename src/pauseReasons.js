// 역할: 작업 중단 사유 한 벌 — 단추 목록·끼니 정하기(한국 시각)·저장할 이름·날씨 사유 판정·같은 사유 판정. 작업 보고 창과 미르 말이 같이 쓴다(순수 함수).
//   검수사 «작업 중단 사유에 … 주야간 교대시간 , 중식 석식 야식 티타임» · «우천대기를 지우고 식사시간 이라고 … 중식 석식 야식을 자동으로» · «악천후로».
//   옛 기록의 강풍 대기·안개 대기·우천 대기·점심 식사는 고치지 않는다 — 읽는 쪽이 여기서 옛 이름과 새 이름을 함께 안다.
import { serverNow } from './workShift.js';

export const MEAL_BUTTON = '식사시간';
export const STOP_OUTSIDE = ['장비 고장', '악천후', '항만 사정', '기타'];   // 외부 요인 창
export const STOP_CRANE = ['장비 고장', '악천후', '화물 이상'];              // 호기 중단 칩·수동 보고(앞에 전환 사유가 붙는다)
export const STOP_BREAK = [MEAL_BUTTON, '티타임', '주야간 교대'];            // 쉬는 시간 — 세 자리 모두

/** 그 시각(ms)의 끼니 — 10:00~14:59 중식 · 15:00~20:59 석식 · 21:00~03:59 야식. 04:00~09:59 는 끼니를 지어내지 않고 «식사시간». */
export function mealNameAt(ms = serverNow()) {
  const h = new Date(Number(ms) + 9 * 3600000).getUTCHours();
  if (h >= 10 && h < 15) return '중식';
  if (h >= 15 && h < 21) return '석식';
  if (h >= 21 || h < 4) return '야식';
  return MEAL_BUTTON;
}
/** 누른 단추(또는 친 글) + 보고 시각 → 기록에 적는 이름. */
export function saveReasonOf(label, ms = serverNow()) { return label === MEAL_BUTTON ? mealNameAt(ms) : label; }
/** 단추에 보이는 글 — 지금 무엇으로 적힐지 함께(«식사시간 · 야식»). */
export function reasonButtonText(label, ms = serverNow()) {
  const s = saveReasonOf(label, ms);
  return s === label ? label : `${label} · ${s}`;
}

const WEATHER_NAME = /^(?:악천후(?:\((.*)\))?|(비바람|돌풍|폭설|강풍|안개|우천|폭우|호우|태풍)(?:\s*대기)?)$/;
const WEATHER_KIND = { 돌풍: '바람', 폭설: '눈', 강풍: '바람', 태풍: '태풍', 안개: '안개', 우천: '비', 폭우: '비', 호우: '비' };
/** 적힌 사유가 날씨인가 — {kind} (까닭을 안 적었으면 kind 가 빈 글) | null. */
function weatherOf(r) {
  const m = WEATHER_NAME.exec(String(r || '').trim());
  return m ? { kind: WEATHER_KIND[m[1] || m[2]] || '' } : null;
}
export const isWeatherReason = (r) => !!weatherOf(r);
const MEAL_SAME = { '점심 식사': '중식', 점심: '중식' };
/** 두 사유가 같은 멈춤 까닭인가 — 옛 «강풍 대기» = «악천후(강풍)» = «악천후», 옛 «점심 식사» = «중식». */
export function sameReason(a, b) {
  const x = String(a || '').trim(), y = String(b || '').trim();
  if ((MEAL_SAME[x] || x) === (MEAL_SAME[y] || y)) return true;
  const p = weatherOf(x), q = weatherOf(y);
  return !!p && !!q && (!p.kind || !q.kind || p.kind === q.kind);
}

//  ── 말로 한 사유 → 적는 이름 ──
//  사람 교대를 말한 글(나·○○랑·교대자·교대 근무·까지) — 배 멈춤 사유 «주야간 교대» 가 아니다.
export const PERSON_SHIFT = /[가-힣](?:이랑|랑|하고)(?![가-힣])|(?<![가-힣])(?:나|저|난|내가|제가|나는|저는|나도|저도)(?![가-힣])|교대\s*자|교대\s*근무|까지/;
/** 말에서 읽은 사유를 단추 이름으로 — 사람 교대를 말한 글의 «교대» 는 말한 그대로 둔다. */
export const spokenStopReasonOf = (reason, said) => (/교대/.test(reason) && PERSON_SHIFT.test(String(said || '')) ? reason : spokenReasonOf(reason));
const HEARD = { 비바람: '비바람', 돌풍: '돌풍', 폭설: '폭설', 강풍: '강풍', 바람: '강풍', 태풍: '태풍', 안개: '안개', 우천: '우천', 비: '우천', 폭우: '폭우', 호우: '호우' };
const HEARD_RE = /비바람|돌풍|폭설|강풍|태풍|바람|안개|우천|폭우|호우|(?<![가-힣])비(?![가-힣]*바람)/;
/** 말 속의 날씨 낱말 → «악천후(들은 말)». 날씨 낱말이 없으면 «악천후». */
export function weatherNameOf(text) {
  const m = HEARD_RE.exec(String(text || '').replace(/악천후/g, ' '));
  return m ? `악천후(${HEARD[m[0]]})` : '악천후';
}
const NAMED_MEAL = /점심|중식|석식|야식|조식|(?:저녁|야간|새벽|밤|아침|(?<![가-힣])[조석중])\s*식사/;
export const isMealReason = (r) => /^(?:중식|석식|야식|식사시간)$/.test(String(r || ''));
/** 고치는 보고에 적을 사유. 끼니는 그 보고의 시각(시각을 고치면 고친 뒤 시각)으로 정한다. 직접 말해 적은 끼니(rep.mealSaid)는 그대로 둔다.
 *  bare — 이번 말이 끼니를 안 밝힌 «식사» 인가. reason 이 빈 글이면(시각만 고침) 앞 시각으로 정해졌던 끼니만 새 시각으로 다시 정한다. */
export function fixedReasonOf(reason, { bare = false, rep = {}, oldAt = 0, newAt = 0 } = {}) {
  const was = String(rep.reason || '');
  if (bare) return rep.mealSaid && isMealReason(was) ? was : mealNameAt(newAt);
  if (!reason) return !rep.mealSaid && isMealReason(was) && was === mealNameAt(oldAt) ? mealNameAt(newAt) : was;
  return reason;
}
/** 말 속의 끼니 → 적는 이름. 끼니를 안 밝힌 «식사» 는 시각으로 정한다. */
export function mealNameOf(text, ms = serverNow()) {
  const t = String(text || '');
  if (/점심|중식|(?<![가-힣])중\s*식사/.test(t)) return '중식';
  if (/석식|저녁\s*(?:식사|시간)|(?<![가-힣])석\s*식사/.test(t)) return '석식';
  if (/야식|(?:야간|새벽|밤)\s*식사/.test(t)) return '야식';
  if (/조식/.test(t)) return '조식';
  const m = /(?:아침|(?<![가-힣])조)\s*식사/.exec(t);
  return m ? m[0].replace(/\s+/g, ' ') : mealNameAt(ms);
}
/** 끼니를 안 밝히고 «식사» 라고만 말했나 — 시각을 고쳐 보고하면 고친 시각으로 다시 정한다. */
export const isBareMeal = (text) => /식사/.test(String(text || '')) && !NAMED_MEAL.test(String(text || ''));

const TAIL = String.raw`(?:\s*(?:때문에|때문|(?:으)?로|중|대기|이라서|이라|라서|라))*$`;
const SPOKEN = [
  [new RegExp(String.raw`^(?:(?:점심|중식|석식|야식|조식)(?:\s*식사)?|(?:저녁|야간|새벽|밤|아침|[조석중])\s*식사|저녁(?=\s*시간)|식사)(?:\s*(?:시간|타임))?` + TAIL), (x, ms) => mealNameOf(x, ms)],
  [new RegExp(String.raw`^티\s*타임(?:\s*시간)?` + TAIL), () => '티타임'],
  [new RegExp(String.raw`^(?:(?:주야간|주\s*야|근무조?|작업\s*조|조)\s*)?교대(?:\s*(?:시간|타임))?` + TAIL), () => '주야간 교대'],
  [/^(?:악천후|비바람|돌풍|폭설|강풍|태풍|바람|안개|우천|폭우|호우|비)(?:\s*(?:이|가))?(?:\s*(?:많이|너무|엄청|갑자기|계속|심하게|자꾸|불어서|불어|불고|와서|와|오고|내려서|세서|심해서|주의보|때문에|때문|대기|(?:으)?로|이라서|이라|라서))*$/, (x) => weatherNameOf(x)],
];
/** 말에서 읽은 사유 토막이 쉬는 시간·날씨 하나뿐이면 단추와 같은 이름으로. 그 밖(«포맨 지시»·«야식 전»)은 말한 그대로. */
export function spokenReasonOf(reason, ms = serverNow()) {
  const x = String(reason || '').trim();
  const hit = SPOKEN.find(([re]) => re.test(x));
  return hit ? hit[1](x, ms) : x;
}
