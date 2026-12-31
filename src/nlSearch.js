// 자연어 검색 파서 (M3.3)
//  - M1.x: 사이즈/F·E/특수화물/온도/통계
//  - M3.2: 베이/POL/POD/구역/무게/UN/Class
//  - M3.3 신규: 베이 용량(capacity), 베이별 분포(bayBreakdown),
//               진행 상황(progress: done/pending),
//               베이 단수(stack), 바닥/꼭대기(bottom/top), 빈자리(vacant)
import { shiftWordOf, dateWordOf, isTermApplied, isEdiApplied, shiftGangKey, currentShift, isoToLabel, reeferTempOf, reeferTempExempt, reeferTempSummary, fmtPos, normalizeBay, formatWt, isReeferContainer, isFullReefer, isEmptyReefer, emptySplitLabel, isPyeongtaekPort, APP_VERSION, planWorkStart, getPierFromBerth, describeMovePath, dupSealMap, overDims, parseCraneStarts, isoCheckDigit, isoFixLastDigit, parseCrewPool, parseCraneCrew, resolveCrewSides, crewShiftKey, crewWorkStats, parseCatosPos, koJosa, completedByLabel, dropFilledBookingSlots, extraOfListNote, mfnNote } from './utils.js';
import { shortVer } from './verShort.js';
import { voyagePierOf, degText, sideCancelled } from './utils.js';   // ★ 일괄수리(2026-11-10): 부두 판정 한 벌
import { gangsOfShift } from './utils.js';   // 5.00-01: 갱 수 한 벌
import { crewNameAt, crewPoolLogOf, gangEquipNo } from './utils.js';
import { craneMoveEventsOf, craneLeftSpansOf, pnctCraneEyeOf, craneLeftNowOf, crewCraneNo } from './utils.js';   // 5.68: 철수·이동·복귀 읽기 한 벌(상황판과 같은 답)
import { parseTimedCrew, timedCrewText } from './crewTimed.js';   // 5.22 시각이 붙은 교대   // 5.16: 공동 담당 교대표
import { shipFlag } from './shipPolicyCore.js';
import { isNoRestShip, WORK_SHIFTS, workMinutesBetween } from './workShift.js';   // 5.43-01 02d: 근무표 한 벌을 workShift.js 로 옮김   // ★ 일괄수리(2026-11-10): 선박 성질표 — 휴게 없는 배(noRest)
import { isoShown, sealFormatAnomalies, ediSealMapOf, isCustomsSrc, sealCheckOf, isSealError, sealErrKind, sealConflictOf, sealErrText } from './utils.js';   // 4.49: 실번호 판정 한 벌(세관 출처 · 알려진 실 · 실오류)   // 4.21: 내부 풀·엠티 표식을 정본 규격 글자로 보여 준다
import { ISO_CONFLICT_WHY, ISO_OT_CHECK_WHY, isLen45Iso } from './utils.js';   // 4.27-01: ISO_OT_CHECK_WHY 오픈탑 높이 점검요망   // 4.25-01: 규격 갈림 설명 한 벌(진단 패널과 같은 말)
import { posWordOf } from './utils.js';   // 4.23-01 3차: 컨 자리 말 한 벌(규격 다른 맞교환은 «자리 미정(앱 짐작 …)») — 미르 머리줄과 같은 말
import { sizeLenOf, sizeLenKnown } from './tallyReport.js';   // ★ 일괄수리(2026-11-10): 규격 길이 한 벌(마감텔리 칸을 20·40·45 로 접은 것)
import { parseCraneMove } from './craneMoveParse.js';   // 5.68: 호기 이동 말(4.76·5.14) — 시각·이름·사유와 함께
import { readReportWords, dropShip, notDoneOf, CALL_RE } from './reportWords.js';   // 5.68: 보고 말에서 누가·몇 시·몇 호기를 가려내는 한 벌
import { parseMirWorkReport, parseReportList, craneStopOf, stopReasonOf, STOP_BY_END } from './workReportParse.js';   // 5.13: 미르에게 말로 전한 작업보고(시작·완료·중단·재개·해치·콘박스·취소)
import { weatherNameOf, mealNameOf, spokenReasonOf, PERSON_SHIFT } from './pauseReasons.js';   // 작업 중단 사유 한 벌
import { serverNow } from './workShift.js';   // 끼니는 서버 시각으로
import { saidWhenOf } from './spokenClock.js';   // 말한 시각이 있으면 그 시각의 끼니
import { allStaffNames } from './staffList.js';   // ★ 3.8: «김성일 몇 개 했어» — 질문 속 검수원 이름을 알아본다   // TallyOne 1.22: 도선→작업개시   // 1.76-05: 실번호 중복 판정 단일 소스
// TallyOne 1.65: 자연어가 앱 기능을 설명한다 — 매뉴얼·기능색인이 곧 지식원이다.
import { FEATURE_INDEX, FEATURE_SYNONYMS } from './data/featureIndex.js';
import { HELP_DATA, HELP_COURSE } from './data/helpData.js';
import { mirKnowledge } from './data/mirKnowledge.js';
import { mirRewrite, mirLearnedDef, mirObserve, mirRewriteIsAuto, isWriteParse } from './mir.js';
import { isoConflictText } from './diagnostics.js';   // ★ 3.47: 규격 불일치 문구 한 벌(진단 패널과 같은 말)
import { mirSmallTalk } from './mir.js';   // ★ 3.7-06: 잡담이 받은 말은 «못 알아들은 말»이 아니다(판정 한 벌)
export { _mirReset } from './mir.js';   // 연막검사용(기억 초기화)   // ★ 3.0: 미르 자체 학습 — 못 알아듣는 말만 사전으로 되쓰기·이어진 말에서 배우기   // ★ 2.57: 뜻 갈래(asking=def)의 답안지 — 검수사 «답안지는 있는데 어떤 질문에 어떤 게 정답인지 안 알려줬다»
import { HELP_DATA_CHIEF } from './data/helpDataChief.js';   // 2.30: 미르가 수석 권도 안다(가르치진 않고 «있다»고 알린다)

// ─── 항구 코드 매핑 ───
const PORT_KR_TO_CODE = {
  '평택': 'KRPTK', '인천': 'KRINC', '부산': 'KRPUS', '광양': 'KRKAN',
  '울산': 'KRUSN', '여수': 'KRYOS', '군산': 'KRKUV', '목포': 'KRMOK',
  '대련': 'CNDLC', '청도': 'CNQDG', '위해': 'CNWEI', '상해': 'CNSHA',
  '천진': 'CNTSN', '닝보': 'CNNGB', '연태': 'CNYAT', '연운항': 'CNLYG',
  '하문': 'CNXMN', '광주': 'CNCAN', '심천': 'CNSZN', '홍콩': 'HKHKG',
  '도쿄': 'JPTYO', '요코하마': 'JPYOK', '오사카': 'JPOSA', '나고야': 'JPNGO',
  '고베': 'JPUKB', '하카타': 'JPHKT',
  '카오슝': 'TWKHH', '타이베이': 'TWTPE', '키룽': 'TWKEL',
  '싱가포르': 'SGSIN', '호치민': 'VNSGN', '하이퐁': 'VNHPH',
  '방콕': 'THBKK', '레캄방': 'THLCH', '클랑': 'MYPKG',
  '마닐라': 'PHMNL', '자카르타': 'IDJKT',
  '엘에이': 'USLAX', 'la': 'USLAX', 'lax': 'USLAX',
  '롱비치': 'USLGB', '뉴욕': 'USNYC', '시애틀': 'USSEA', '오클랜드': 'USOAK',
  '함부르크': 'DEHAM', '로테르담': 'NLRTM', '안트워프': 'BEANR',
};
//  5.26: 코드 → 한국어 이름(미르 POD별 답) — 위 표 한 벌에서 뒤집는다(첫 이름이 이긴다).
export const PORT_CODE_KR = Object.entries(PORT_KR_TO_CODE).reduce((o, [k, v]) => { if (/[가-힣]/.test(k) && !o[v]) o[v] = k; return o; }, {});

const PORT_CODE_TO_KR = Object.fromEntries(
  Object.entries(PORT_KR_TO_CODE).map(([k, v]) => [v, k])
);
const PORT_CODE3_TO_KR = {
  'PTK': '평택', 'INC': '인천', 'PUS': '부산', 'KAN': '광양',
  'DLC': '대련', 'QDG': '청도', 'WEI': '위해', 'SHA': '상해',
  'TSN': '천진', 'NGB': '닝보', 'YAT': '연태', 'LYG': '연운항',
  'XMN': '하문', 'TAO': '청도',
  'TYO': '도쿄', 'YOK': '요코하마', 'OSA': '오사카',
  'KHH': '카오슝', 'SIN': '싱가포르', 'SGN': '호치민',
  'LAX': '엘에이', 'NYC': '뉴욕', 'HAM': '함부르크',
};
function findPortCode(text) {
  const t = String(text).toLowerCase();
  const krSorted = Object.keys(PORT_KR_TO_CODE).sort((a, b) => b.length - a.length);
  for (const kr of krSorted) {
    if (t.includes(kr.toLowerCase())) return PORT_KR_TO_CODE[kr];
  }
  const m5 = String(text).toUpperCase().match(/\b([A-Z]{2}[A-Z]{3})\b/);
  if (m5) return m5[1];
  const m3 = String(text).toUpperCase().match(/\b([A-Z]{3})\b/);
  if (m3 && PORT_CODE3_TO_KR[m3[1]]) return m3[1];
  return null;
}
//  ★ 3.8: 질문 속 검수원 이름 — 긴 이름부터(«김석»이 «김석호»를 가로채지 않게). 없으면 ''.
const _NAME_TAIL = /^(?:씨|님|이고|이며|하고|이랑|으로|에요|예요|입니다|이에요|이야|이다|이|가|은|는|을|를|랑|과|와|로|요|야|도|만|의|한테|에게)*(?:[^가-힣]|$)/;
function _staffInText(t) {
  const names = allStaffNames().slice().sort((a, b) => b.length - a.length);
  const s = String(t || '');
  for (const n of names) {
    if (n.length < 2) continue;
    let i = s.indexOf(n);
    while (i >= 0) {
      //  이름 뒤는 조사·호칭·비한글·끝이어야 한다 — «김석호» 는 «김석»이 아니다(감사 지적)
      if (_NAME_TAIL.test(s.slice(i + n.length))) return n;
      i = s.indexOf(n, i + 1);
    }
  }
  return '';
}

export function portToKr(code) {
  if (!code) return '';
  const upper = String(code).toUpperCase();
  if (PORT_CODE_TO_KR[upper]) return PORT_CODE_TO_KR[upper];
  const tail3 = upper.slice(-3);
  if (PORT_CODE3_TO_KR[tail3]) return PORT_CODE3_TO_KR[tail3];
  return upper;
}

// ─── 메인 파서 ───
/** ── 끼니 말의 «때» 판정 한 벌 (3.61-04) ────────────────────────────────────────────
 *  검수사 2026-09-27 «내가 뭘 먹을지 물어본게 아니고 말 그대로 미르가 뭘 먹었는지 물어 본것입니다» ·
 *    «이렇게 교육하면 미르가 바보가 됩니다» — 사전 별칭으로 표면형을 땜질하지 말고 여기 한 벌을 고친다.
 *  ⚠ 부르는 곳이 넷이다 — 이 파일의 식사 그물(맛집 돌림판·SearchPanel 화면 자동 이동) ·
 *    mir.js 의 2인칭 그물 · 식사 인사 그물 · 끼니 그물(mirAte). 넷이 각자 세면 반드시 갈린다(규범 §4-4).
 *    표지가 늘면 **여기만** 고친다(배제 isOtherMeaningEat 도 이 표지를 합성해 쓰므로 저절로 따라온다 —
 *      다만 맛평 그물(mir.js «맛있게 먹었»·«잘 먹었»)은 아직 제 목록을 쓴다. 거기까지 받고 싶어지면 그것도 여기서 합성한다) — 한 벌에만 늘리고 소비자를 안 늘리면 «너 자셨어요» 가 무응답이 된다(감사 실측).
 *  ⚠ 판정은 전부 **이 파일에** 둔다. mir.js 는 함수만 부른다 — 두 파일이 서로 import 하므로(순환)
 *    mir.js 최상단에서 이 상수들을 쓰면 초기화 전에 닿아 잡담이 통째로 죽는다(연막검사 3건 실패로 잡았다). */
const PAST_EAT_SRC = '먹었|먹었었|드셨|자셨|먹고\\s*왔|먹고\\s*오셨|드시고\\s*왔|먹고\\s*있었|먹은\\s*거|먹은지';   // export 하지 않는다 — mir.js 가 가져가면 순환 초기화로 죽는다(문법으로 막는다, 주석으로는 약하다)
//  앞일·요구 표지 — 한 문장에 지난 일과 앞일이 같이 있으면(«아침 안 먹었어 뭐 먹을까») **앞일이 이긴다.**
//    맛집은 검수사가 쓰는 기능이라 복합문에서 잃으면 안 된다(감사 실측 15꼴). «알려»·«어디» 는 일부러 뺀다 —
//    넣으면 «아침 뭐 먹었는지 알려줘» 가 다시 돌림판으로 샌다.
const FUTURE_EAT_SRC = '먹을|먹지|먹으러|먹고\\s*싶|맛집|추천|시켜\\s*먹|뭐\\s*시킬|배\\s*고프|배고파|출출|허기|요기|골라';
const _PAST_EAT = new RegExp(PAST_EAT_SRC);
const _FUT_EAT = new RegExp(FUTURE_EAT_SRC);
//  지난 끼니를 묻는 세 꼴 — ① 끼니 낱말이 붙은 꼴(«아침에 뭐 먹었어») ② 사람을 부른 꼴(«미르 뭐 드셨어») ③ 맨 물음(«뭐 먹었어»).
const _ATE_MEAL = new RegExp('(아침|점심|저녁|야식|밥|식사|끼니)\\s*(은|는|을|를|이|가|에|에는|엔)?\\s*(뭐|뭘|무얼|뭐를|무엇을?)?\\s*(' + PAST_EAT_SRC + '|했어|하셨)');
const _ATE_YOU = new RegExp('(미르|넌|너는?|당신)\\s*[^ ]{0,6}\\s*(' + PAST_EAT_SRC + ')');
//  딴뜻 — «욕·겁·나이 먹었어» 는 끼니가 아니다(검수사 2026-09-04 감사 지적). **배제도 한 벌이라야 한다** —
//    표지만 넓히고 이 배제를 안 넓혔더니 «미르 욕 먹고 왔어» 에 츄르 이야기를 했다(3.61-04 감사가 308꼴로 잡았다).
const _OTHER_EAT = new RegExp('(욕|겁|마음|나이|한\\s*방|약|엿|퇴짜|골탕|미역국|더위|나잇살)\\s*(을|를)?\\s*(' + PAST_EAT_SRC + ')');
const _ATE_BARE = new RegExp('^(뭐|뭘|무얼|뭐를|무엇을?)?\\s*(' + PAST_EAT_SRC + ')(어|어요|니|나|냐|지|나요|는지)?\\s*[?？]*$');
/** **지난 일만** 묻는 말인가 — 앞일 표지가 섞이면 거짓. 맛집을 끄는 문지기는 이것을 쓴다. */
export function isPastEatOnly(text) { const t = String(text || ''); return _PAST_EAT.test(t) && !_FUT_EAT.test(t); }
/** 끼니가 아닌 «먹었» 인가 — «욕 먹었어»·«나이 먹고 왔어». 끼니 그물의 배제 게이트가 부른다. */
export function isOtherMeaningEat(text) { return _OTHER_EAT.test(String(text || '')); }
/** 지난 끼니를 묻거나 말하는 말인가(세 꼴 중 하나) — mir.js 의 끼니 그물이 부른다. */
export function isPastMealMention(text) { const d = String(text || ''); return _ATE_MEAL.test(d) || _ATE_YOU.test(d) || _ATE_BARE.test(d); }

/** 4.81-01 — «12번 베이 정리해줘» 꼴인가. 배 이름이 없는 말에서도 «일하는 배 한 척이면 그 배» 규칙(mir.pickShipCtx·MirFab)을 타게 하는 문지기. */
export function isBayTidyAsk(text) {
  try { return !!parseNaturalQuery(String(text == null ? '' : text)).bayTidy; } catch (e) { console.warn('[4.81-01] 베이 정리 말 판정 실패:', e); return false; }
}

//  opt.names — 직원 명단에 없어도 알아볼 이름(그 배 조 등록 — 5.68 «홍길동 04:21 1호기 철수»)
export function parseNaturalQuery(text, opt = null) {
  //  2.70-02: 마지막 질문을 남긴다 — 크래시 신고(ErrorBoundary)에 «무엇을 물었을 때» 가 실린다.
  try { if (typeof window !== 'undefined') window.__lastQuery = String(text || ''); } catch (e) { /* 무시 */ }
  //  ★ 3.53-04 (검수사 2026-09-17 — 09-16 21:39 김판석 «1억이 다음 작업은 어디야» 는 «1호기» 를 음성이 «1억이» 로 받아쓴 것,
  //    검수사 «1호기인데 잘못알아 들음»): 숫자 뒤 «억이»(일억이 ≒ 일호기) 는 호기다. 돈 얘기가 미르에 올 일은 없다.
  //    «억» 단독(«1억 컨»)은 안 건드린다 — 이 오인은 «억이» 꼴로만 왔다. 아래 모든 판정(t·digits)이 이 text 를 쓰므로 여기서 한 번.
  text = String(text || '').replace(/(\d)\s*억이(?![가-힣\d])/g, '$1호기');
  const result = {
    ...(/(?<![0-9A-Za-z])[1-9]\s*호기/.test(text) ? { craneAsked: true } : {}),   // 5.77-01: 호기를 집어 물었다 — 남은 대수는 배 전체로 답한다고 밝힌다
    digits: '', size: null, fe: null, type: null, temp: null,
    bay: null, pol: null, pod: null, portAny: null, zone: null,
    dgClass: null, un: null,
    weightMin: null, weightMax: null, weightSum: false,
    capacityQuery: false, bayBreakdown: false,
    howToQuery: false,          // 1.65: "그 기능 어디서 하지?" — 컨 조회가 아니라 기능 위치를 묻는 말
    progressQuery: null,        // 'done' | 'pending'
    tierStackQuery: false,
    bottomQuery: false, topQuery: false,
    vacantQuery: false,
    posQuery: false, listQuery: false, bayDistQuery: false, briefingQuery: false, sealAuditQuery: false, carrierQuery: false,
    dupL4Query: false,   // TallyOne 1.17: 끝 4자리 중복 조회
    bayTrio: null,   // V8.03-01: 짝수 베이+구역 = 트리오(23·24·25) 전체
    introQuery: false, timeQuery: false, weatherQuery: false, schedQuery: false,   // V7.92: 챗봇형 질문
    pilotQuery: false,  // TallyOne 1.22: 도선·접안·작업개시 시각 (오답 1786057401908)
    yardQuery: null,    // 3.69: 야드 상황 — 'busy'|'why'|'count'|'block'|'trend' (src/mir.js [mirYard])
    wakeQuery: false,   // TallyOne 1.21: "몇 시에 일어나야 하지" — 현재 시각이 아니라 기상 시각 (오답 1786028593439)
    shipIntroQuery: false,   // V9.18: 선박 소개·이름 유래
    twinCheckQuery: false,   // V7.93: 트윈 작업 가능 여부 (무게)
    tierPlaceCountQuery: null,   // V7.99-10: 'hold'|'deck' — "홀드 몇 개 남았어"(에 없음) = 작업 남은 단(곳) 개수+베이 나열
    tierInContextQuery: null,    // V7.99-10: 'hold'|'deck' — "홀드에 몇 개 남았어"(에 있음) = 현재 작업 중인 단 컨 수
    paceQuery: false,           // 3.24: «시간당 몇 개 했어?» — 페이스와 시간대별 분포로 답한다
    etaQuery: false,             // V7.99-15: "몇 시에 끝나?" — 완료 페이스로 예상 완료 시각 계산(대화체)
    customsReportQuery: false,   // V7.99-16: "양하신고할까?" — 그날 이상 건(누락/초과/바뀜/리씰/실오류) 정리
    handoverQuery: false,        // V8.00: "인수인계" — 남은 작업+양하신고+특이사항 정리 (되묻기 2단계)
    isAll: false, isStat: false, mode: null,
    shiftingQuery: false,   // TallyOne 1.27: 시프팅(치워야 할 통과화물)
    mirCalled: false, mirHello: false,   // 1.91: «미르» — 즉답 비서 이름(검수사 고양이). «미르야 …» 호출어
    //  ★ 2.40: 미르가 **직접 만지는** 것 — 화면 밝기와 소리, 둘뿐이다(검수사 확정).
    //    *«화면 밝기와 볼륨 정도만 하면 될듯 합니다. 미르의 조작기술은»*
    //    둘 다 **그 자리에서 되돌릴 수 있는 것**이라 안전하다(작업표준 2-0-B).
    //    ⚠ 여기서는 «무엇을 하라»만 담는다. 실행은 화면(GlobalSearchPage·SearchPanel)이 한다 —
    //      nlSearch 는 순수 함수로 두고 부작용을 섞지 않는다(기존 foodQuery 와 같은 방식).
    deviceCmd: null,   // { kind:'bright'|'volume'|'text', dir:+1|-1, to:1..4|'off', ask:true } — 4.23 text: to 1 보통 · 2 크게
    moveSet: null,     // 4.76: { kind, equip, to, raw } — «1호기 철수»·«2호기로 이동»·«1호기 복귀» 말로 알린 호기 이동(기록은 화면이 crane_move 보고로)
    bayTidy: null,     // 4.81: { bays:[번호…], mode, raw } — «12번 베이 정리해줘» 읽기 전용 현황 요청(쓰기 없음 — 미르가 두 자료를 읽어 답만 한다)
    workRep: null,     // 5.13: { kind:'status'|'hatch'|'conbox'|'cancel', … } — 미르에게 말로 전한 작업보고(mirWorkParse). 기록은 화면(MirFab·SearchPanel)이 fbApplyMirWorkWrites 로 한다.
    pauseSet: null,    // 4.34-02: { reason, raw } — «미르야 강풍대기 상태야 쉬고 있어» 말로 알린 작업 멈춤(사유는 작업 보고 칩과 같은 이름). 기록은 화면(MirFab·SearchPanel)이 한다.
    startSet: null,    // 2.73/2.74: { raw, cranes:[{no,ms}] } — 말로 알린 작업 시작 시각(시각은 utils.parseSpokenTimeMs 가 읽는다)
    gangSet: null,     // 2.68: { n:1..4 } · 2.69: { dayOff:0|1|2|null, shift:'주간'|'야간'|null } — 조를 붙이면 그 조에만
    crewSet: null,     // 3.8: { raw, shift, crew:[{no,name}], unknown:[{no,tok}] } — «주간 1호기 김판석 2호기 송제욱» 호기–검수원 등록
    crewQuery: null,   // 3.8: { kind:'who'|'name'|'crane'|'all', no?, name? } — «1호기 누구야»·«김성일 몇 개 했어»
    //  ★ 2.41: 미르가 선박 연락처(이메일)를 **답한다** — 발송·확답 추적은 범위 밖(검수사 확정).
    //    *«우리는 선박에 자료를 주고 확답을 받아야 합니다»*(본선 일항사와 메일로 컨펌) ·
    //    *«수석이 PCSZ 이메일이 뭐지 물으면 답만 해주면 됩니다»* · *«그 주소가 있을것이니까 같이 보인다»*
    //    (본선 아닌 연락처도 버리지 않는다). ⚠ 실제 자료(RTDB shipContacts)는 화면이 갖고 있다 —
    //    여기서는 «누구를 찾는지»만 담는다(순수 함수 유지, deviceCmd와 같은 방식).
    contactQuery: null,   // { code, onboardOnly } — code: 원문에서 뽑은 선박 코드/풀네임 후보(없으면 "이 배" 맥락)
    //  ★ 3.41 미르 창구 — 개체(끝네자리+속성)·항차 사실. 판정은 여기, 답은 mir.js([mirFacts] 절) 한 벌.
    entityAttr: null,   // 'temp'|'seal'|'weight'|'route'|'bl'|'dims'|'xray'|'status'|'spec' — digits 와 함께
    factQuery: null,    // 'tally'|'hatch'|'berthSide'|'workTimes'|'oog'|'eseal'|'mkcon'|'storage'|'cutSeal'|'held'|'lugg'|'transship'
  };
  if (!text) return result;
  result._raw = String(text);   // ★ 2.57: 뜻 답안지(mirKnowledge·용어집)는 원문으로 찾는다
  const _names = opt && Array.isArray(opt.names) && opt.names.length ? [...new Set([...allStaffNames(), ...opt.names])] : allStaffNames();
  let t = String(text).toLowerCase(), _to = String(text);
  // 1.91 (검수사 확정 «미르야 하면 네 하고 답변도 하고»): 호출어를 벗기고 나머지를 질문으로.
  {
    const _mir = CALL_RE;   // 5.68: 부르는 말은 reportWords 한 벌(보고 말에서 걷어 내는 것과 같은 판정) · 4.89 감사 권장 1: «미르» 바로 뒤에 한글이 붙으면(«미르가 뭐야»·«미르는 어디»·«미르코»·«미르야드») 부름이 아니다 — 부름은 «미르야/미르아/미르님»(뒤 한글 없음) 또는 «미르» 뒤 띄어쓰기·쉼표·물음표·끝   // 4.39-02: «밀양 실오류 …» — 음성이 «미르야» 를 «밀양» 으로 받아 적었다(검수사 2026-10-20 16:37 실입력)   // 3.69: «미르 야드 바빠» 의 «야» 는 호격이 아니다(«야드»·«야간»·«야식» — 재감사 1)
    if (_mir.test(t)) {
      result.mirCalled = true;
      t = t.replace(_mir, '');
      if (!t.replace(/[?？!.~,\s]/g, '')) result.mirHello = true;   // 4.87-08: «미르야?»·«미르?» 처럼 물음표만 붙여 불러도 인사(종전엔 물음표가 남아 못 알아들었다)
    }
    const _oi = _to.toLowerCase().lastIndexOf(t); _to = _oi >= 0 && t ? _to.slice(_oi, _oi + t.length) : t;   // 5.68: 보고 말은 말한 그대로 읽는다 — 사유의 컨번호(«HALU 컨»)가 소문자로 적히지 않게
    //  ★ 4.34-02 — 검수사 2026-10-18 14:49 «미르가 작업신호가 없으면 불안해 합니다. 그래서 쉬고 있으라고 알려준것이고. 다른 사용자가 왜 작업또는 일 안해 하고 물으면 중단사유를 알려줘야 합니다.»
    //    사유 낱말 + 멈춤 낱말이 있고 묻는 말이 아니면 «작업이 멈췄다는 알림»이다.
    //    사유 낱말이 없어도 «작업중단 이라고 했잖아 쉬고있어» 처럼 멈춤을 알리면 같은 알림이다(사유는 «쉬는 중»). 미르를 부른 말이 아니어도 서지만
    //    (미르 칸에는 부름말 없이 치므로) 미르가 답하고 적는 쪽이 부름 여부를 확인한다 — called 에 담는다.
    if (t.trim()) {
      const _pw = readReportWords(_to, _names), _pt = _pw.core, _px = _pt.replace(STOP_BY_END, '$1').replace(/\S*(?:끝나|끝났|종료)\S*서\s+(?=.*(?:중단|중지))/, '');   // 5.68: 시각·이름을 걷어 낸 글로 멈춤을 읽는다(«홍길동 03:00 강풍으로 작업 중단» · 시각도 이름도 없으면 말한 그대로)
      //  4.42-02 (2차 시뮬 5): 쉬운 말 날씨·고장도 사유로 — «바람 불어서»→악천후(강풍) · «비 와서»→악천후(우천) · 쉬는 시간(중식·석식·야식·티타임·주야간 교대) · «크레인 고장»→장비 고장(«바람 쐬고»·«바람 맞았어»·«준비가 와» 는 아니다)
      //  사람 교대(나·○○랑·교대자·교대 근무·까지, 멈춤을 직접 말하지 않은 사람 이름)는 배 멈춤 사유가 아니다 — 교대 낱말을 빼고 읽는다.
      const _person = PERSON_SHIFT.test(_pt)
        || (_pw.names.length > 0 && !/중단|중지|스톱|스탑|(?:작업|선적|양하|하역)\s*(?:이|을|도|은|는)?\s*멈/.test(_pt));
      const _ptw = _person ? _pt.replace(/교대/g, ' ') : _pt;
      const _wr = /강풍|태풍|바람(?!\s*(?:쐬|쐐|피|났|나서|맞|빠))|안개|우천|폭우|호우|(?<![가-힣])비\s*(?:가\s*)?(?:(?:많이|너무|엄청|갑자기|계속|심하게|자꾸)\s*)*(?:와|오|온|옴|내리|때문)|비바람|돌풍|폭설|(?:장비|크레인|기계|설비|스프레더)\s*(?:가\s*|이\s*)?고장|야드\s*(?:가\s*|의\s*)?(?:혼잡|사정|문제|상황|포화|만차|정체)|점심|식사|악천후|중식|석식|야식|조식|티\s*타임|(?:주야간|주\s*야|근무조?|작업\s*조|(?<![가-힣])조)\s*교대|교대\s*(?:시간|타임)|교대(?=\s*(?:라|이라|라서|때문에?)\s*(?:작업\s*)?(?:중단|중지|멈))/.exec(_ptw);
      //  4.42-02 (감사 상-1·권고 — 떠 있는 미르가 배 이름 없이 화난 배들에 적게 되면서 잘못 잡은 말의 값이 커졌다): 다시 시작·풀림(«강풍대기 해제됐어»·«대기 풀림»·«종료»·«대기 끝»·«잦아들어서») ·
      //    바람(«쉬고 싶어») · 방법(«어떻게») · 다른 배·옆 터미널 얘기(«다른 배는 강풍 대기래») · 지난·앞날(«어제·내일») · 한 호기 일(«2호기만») 은 멈춤 알림이 아니다.
      //    2차 시뮬 3 — 우리 현장 소식을 전하는 말(«포맨이 강풍대기래»·«반장님이 작업 중단이래»)·«아까부터 강풍대기였어»·«강풍대기 시작해서»·«풀려야 시작»·«안 잦아들어서»·«멈춘 지 오래» 는 멈춤 알림이다.
      //    사유 낱말 없이 «대기» 만 있고 그 주어가 차·컨·야드면(«트럭 대기 중»·«차가 안 와서 대기 중»·«리퍼 작업 대기 중»·«야드 대기») 배 작업 멈춤이 아니다
      //    («구급차 와서 대기 중»·«아파트 앞 대기» 는 4.38 3·4차 감사대로 종전 멈춤 — smoke_mirbusy438).
      const _vehWait = !_wr && !/쉬고|쉬는|쉬어|멈|중단|스톱|스탑|작업\s*안|못\s*(?:해|하)/.test(_pt) && /트럭|차량|차가|리퍼|컨테이너|야드/.test(_pt);
      if (!_vehWait && /대기|쉬고|쉬는|쉬어|멈|중단|스톱|스탑|작업\s*안|못\s*(?:해|하)/.test(_pt) && !/[?？]|왜|몇|언제|얼마|어디|누구|이유|(?:사유|이유)\s*(?:가|는|이|를)?\s*(?:뭐|무엇|알려|말해)|뭐\s*때문|무슨\s*(?:사유|이유|일)|재개|다시\s*시작|시작했|끝났|풀렸|걷혔|그쳤|그만/.test(_px)
          && !/연습|퀴즈|문제\s*(?:내|좀|세|두|한)|공부|외우|(?:이니까|니까|이라서|이라|인데|는데).{0,30}(?:내|보여|가르쳐|읽어|들려|불러)\s*(?:줘|줄래|주세요|주실)/.test(_pt)   // ★ 5.28-05: «쉬는 시간이니까 베이 위치 읽기 연습 문제 세 개 내줘» 는 부탁이지 멈춤 알림이 아니다(2026-11-27 22:33 클로드2 시험 — TMPZ 에 중단 보고가 적혔다). «작업 중단해 줘»·«강풍대기 알려줘»·«기록해줘» 같은 보고는 그대로(감사 상 1)
          && !/해제|풀림|풀렸|풀려(?!야)|풀리(?!면|길|기)|종료|끝\s*(?:났|남|나|이|$)|(?<!안\s?)잦아|시작\s*해(?![서야])|시작하자|싶|어떻게|방법|어제|내일|모레|\d\s*호기\s*만|(?:다른|옆)\s*(?:배|선박|터미널|부두|선석)/.test(_px)
          && !notDoneOf(_pt, { stop: true })   // 5.68: «작업 중단 안 했어»·«중단하지 마»·«작업 중단 예정» 은 일어난 일이 아니다(판정 한 벌 — 호기 이동·작업보고와 같은 것). 전하는 말(«포맨이 강풍대기래»)은 종전대로 받는다
          && !(!_wr && /숨|가슴|아파(?!트)|아프|어지러|다쳤|다치|다쳐|쓰러|구급|119|살려|죽(?:고|을|겠|어)/.test(_pt) && !/작업|중단|스톱|스탑|대기|멈|비\s*(?:와|오|온)|바람/.test(_pt))) {   // 4.38 재감사: 멈춤 낱말이 «쉬어·쉬고» 뿐인 몸·위기 말(«숨이 안 쉬어져»·«어지러워서 쉬는 중»)은 작업 멈춤 알림이 아니다 — 생활회화(위기 신호 규칙)로 간다. «사람 다쳐서 작업 멈췄어» 처럼 작업 멈춤을 분명히 말하거나 아는 사유(강풍·우천·점심…)가 있으면 종전대로 적는다(3·4차 감사)
        const _k = _wr ? _wr[0].replace(/\s+/g, '') : '';
        const _ms = (_pw.at && saidWhenOf(_pw.at, serverNow()).ms) || serverNow();   // 끼니를 안 밝힌 «식사» 는 말한 시각(없으면 지금 서버 시각)으로
        const _name = !_wr ? '쉬는 중' : /^(?:강풍|태풍|바람|돌풍|폭설|안개|우천|폭우|호우|비|악천후)/.test(_k) ? weatherNameOf(_pt) : /고장$/.test(_k) ? '장비 고장' : /^야드/.test(_k) ? '야드 혼잡' : /^티/.test(_k) ? '티타임' : /교대/.test(_k) ? '주야간 교대' : mealNameOf(_pt, _ms);   // 작업 보고 칩과 같은 이름(pauseReasons)
        //  4.42-02 sure — 사유 낱말이 있거나 «작업 중단·작업 멈춤·다들 쉬어» 처럼 작업 멈춤을 분명히 말했다. 아니면(«소리 멈춰»·«스캔 못 해»·«YT 대기») 잘못 잡은 말일 수 있어
        //    미르가 화난 배에 적지 않고 종전처럼 약한 답(모델)으로 둔다(2차 시뮬 1·6).
        //    2차 시뮬(재) — 날씨 낱말이 섞인 불평·명령(«비 와서 사진 못 해»·«바람 때문에 소리 멈춰»·«비 와서 잠깐 쉬고 올게»·«비 와서 트럭 대기 중»·«비 오면 대기해»)은 sure 가 아니다:
        //    멈춤이 지금 상태로 말해져야 하고(대기·쉬고 있·쉬는 중·멈췄·멈춤·중단·스톱 — «못 해»·«멈춰»·«쉬고 올게» 뿐이면 아님) · 폰·화면·앱·사진·스캔·로그인·트럭·차 일이 아니고 · 조건(«오면·불면»)·내 볼일(«올게»)이 아니어야 한다.
        const _sure = (!!_wr || /[가-힣](?:로|(?<!에)서|이라|때문에)\s*(?:중단|중지)(?!\S*라고)|작업\s*(?:이|을|도|은|는)?\s*(?:중단|스톱|스탑|멈)|(?:선적|양하|하역)\s*(?:이|을|를|은|는)?\s*(?:중단|중지)|(?:다들|모두|전부)\s*쉬/.test(_pt))
          && /대기|쉬고\s*있|쉬는\s*중|멈췄|멈춤|멈춘|멈추고\s*있|중단|스톱|스탑|작업\s*안/.test(_pt)
          && !/폰|화면|앱\s*(?:이\s*)?멈|사진|스캔|로그인|트럭|차량|차가/.test(_pt)
          && !/(?:오|불|내리|와|되|하)면(?![가-힣])|올게|올께|다녀올|갔다\s*올/.test(_pt);
        result.pauseSet = { reason: _name, raw: _to, known: !!_wr, sure: _sure, called: !!result.mirCalled, ...(_pw.at ? { at: _pw.at } : {}), ...(_pw.names.length ? { name: _pw.names[0].name } : {}), ...(_pw.redo ? { redo: true } : {}), ...(_pw.was ? { was: true } : {}), ...(_pw.ship ? { ship: _pw.ship, voy: _pw.voy } : {}) };
        //  5.68 «야식으로 작업 중단»·«선사 지시로 작업 중단» — 칩에 없는 사유도 말한 대로 남긴다
        if (!_wr && _sure) { const _why = stopReasonOf(_pt, _to); if (_why) Object.assign(result.pauseSet, { reason: /교대/.test(_why) && PERSON_SHIFT.test(_to) ? _why : spokenReasonOf(_why, _ms), known: true }); }
      }
    }
  }

  //  ★ 4.76 호기 이동 — «1호기 철수»·«2호기로 이동»·«1호기에서 2호기로 장비교체»·«1호기 복귀»·«철수 취소». 검수사 2026-11-08 «장비교체 철수 같은것들을 앱에서 바꿀수 있어야 합니다».
  //    5.68: 문법은 craneMoveParse.js 한 벌로 옮겼다 — 시각·이름·사유를 같이 읽는다(«04:21 홍길동 1호기 철수»). 기록은 화면(MirFab·SearchPanel)이 crane_move 보고로 적는다(craneMove.js).
  try { result.moveSet = parseCraneMove(_to, _names); } catch (e) { console.warn('[5.68] 호기 이동 말 읽기 실패', e); }

  //  ★ 5.13 작업보고 — «2호기 양하 완료»·«14번 베이 해치 열었어»·«1호기 콘박스 20자 3개»·«취소». 호기와 작업이 붙은 중단은 작업 보고 중단이다(외부 중단 pauseSet 이 아니다).
  try {
    const _wr = parseMirWorkReport(text, _names);
    const _mv = result.moveSet && /^(?:withdraw|move|return)$/.test(result.moveSet.kind);
    if (_wr && !(result.moveSet && _wr.kind === 'cancel') && !_mv) {   // 5.68: «1호기 선적 중단하고 철수» 는 철수(사유 선적 중단) 한 건이다
      result.workRep = _wr;
      if (_wr.kind === 'status' && /^(?:pause|end)$/.test(_wr.verb)) result.pauseSet = null;
    }
    //  ★ 5.68 — 호기를 말한 멈춤(«3호기 강풍대기 중»·«1호기 야식으로 쉬는 중»)은 배 전체가 아니라 그 호기의 중단이다. 사유는 말한 그대로.
    if (_mv) result.pauseSet = null;
    if (result.pauseSet && !result.workRep) {
      const _cs = craneStopOf(result.pauseSet, _names);
      if (_cs) { result.pauseSet = null; if (_cs.verb) result.workRep = _cs; }
    }
    //  ★ 5.68 — 한마디에 보고가 둘 이상이면 모두 적는다(하나만 적고 나머지를 조용히 버리지 않는다). 못 읽은 토막이 있으면 한 건씩 말해 달라고 묻는다.
    const _many = result.moveSet && /^(?:ship|cancel)$/.test(result.moveSet.kind) ? null : parseReportList(text, _names);
    if (_many) { const _ms = dropShip(String(text)); result.workRep = { kind: 'many', list: _many, raw: String(text), ...(_ms.ship ? { ship: _ms.ship, voy: _ms.voy } : {}) }; result.moveSet = null; result.pauseSet = null; }
  } catch (e) { console.warn('[5.13] 작업보고 말 읽기 실패', e); }

  //  ★ 4.81 베이 정리 — «12번 베이 정리해줘»·«12번 정리»·«(14)15 정리해줘»·«12베이 정리». 검수사 2026-11-09 «일반 사용자가 몇번베이 정리해줘 하면 그때 두자료를 읽어서 작업 할수 있게 해주는 것».
  //  { bays:['15','14'], mode:'discharge'|'loading'|null, raw } — 읽기 전용(미르가 앱 입력·터미널 반영 두 자료를 읽어 그 장의 현황만 답한다 · 기록·알림 없음).
  //  베이 번호 바로 뒤에 «정리 + 요청 어미»가 와야 한다 — «정리했어»·«정리 방법»·«베이 정리가 뭐야»·«3호기 정리»(호기)·콘 말은 아니다.
  {
    const _bt = String(t || '');
    if (_bt.trim() && !/콘|방법|어떻게|뭐야|뭔가|무슨|왜|기준|뜻|규칙|어디|하는\s*법|언제|몇|누구|맞아|가능|되나|할\s*수/.test(_bt)) {
      const _m = /(?<![\d(])(?:베이\s*)?(?:\(\s*(\d{1,2})\s*\)\s*)?(\d{1,2})(?!\d)(?!\s*(?:번\s*)?호기)\s*(?:번\s*)?(?:베이|배(?=\s*(?:을|를|은|는|도)?\s*정리))?\s*(?:을|를|은|는|도)?\s*정리(?:\s*좀)?\s*(?:(?:해\s*(?:줘|주세요|주라|줄래|줄까|봐|볼래|보자|라|요)?|하자|하세요|부탁\S*)\S{0,2})?\s*[?？!.~]*\s*$/.exec(_bt);
      if (_m) {
        const _bays = [_m[2], _m[1]].filter(Boolean).map((x) => String(parseInt(x, 10)));
        result.bayTidy = { bays: _bays, mode: /선적|싣|실어|적하/.test(_bt) ? 'loading' : /양하|내리|내려/.test(_bt) ? 'discharge' : null, raw: _bt };
      }
    }
  }

  // 컨텍스트 우선 체크 (digits 추출 제외용)
  const hasTempCtx = /도\s|도$|°|온도|영하|영상|마이너스|temperature|reefer|리퍼|냉장|냉동/i.test(t);
  const hasBayCtx = /베이|bay/i.test(t) || /(?:^|\s)\d{1,2}\s*번(?![호])/.test(t);  // V7.99-13: "N번"도 베이 맥락
  const hasUnCtx = /\bun\s*\d|유엔\s*\d/i.test(t);
  const hasClassCtx = /클래스|class|급/i.test(t);
  //  3.60-05 (진단 T4): «20엠티»·«40풀»·«20MT»·«40하이큐브» 도 크기 맥락이다 — 종전엔 «20» 을 끝네자리로 읽어 «엠티 끝네자리 20: 0대» 를 답했다.
  const hasSizeCtx = /\d+\s*(피트|hc|ft|엠티|풀|mt\b|하이\s*큐브|hq\b|리퍼|gp\b|dc\b)/i.test(t);
  const hasWeightCtx = /\d+\s*(톤|t|ton)\s*(?:이상|이하|넘는|미만|초과)/i.test(t);
  const hasStackCtx = /\d+\s*(단|층)/i.test(t);
  // TallyOne 1.22: **시각 표현을 컨번호로 읽지 않는다.** (오답 1786057401908 직접 원인 —
  //   "도선이 08시 30분인데 작업시간이 08시 30분 가능한가요?" 의 0830 을 끝 4자리로 잡아 "(일치 결과 없음)")
  const hasTimeCtx = /\d{1,2}\s*시\s*\d{1,2}\s*분|\d{1,2}\s*:\s*\d{2}|도선|파일럿|접안|입항|출항|작업\s*(?:시간|시각|시작|개시|예정)/i.test(t);
  // 1.69-01: **브리핑이 말한 «N건»은 컨번호 끝자리가 아니다.** (검수사 신고 2026-08-14 —
  //   "실 점검 필요 83건" 뒤 "83건이 뭐야"의 83이 끝자리로 잡혀 엉뚱한 컨을 답했다)
  const hasCountFollowCtx = /\d+\s*건\s*(?:이|가|은|는|이란)?\s*(?:뭐|뭔|무엇|무슨|내용|상세|자세)/.test(t);
  //  3.60-05 (진단 T4): 단위가 바로 붙은 숫자(«16시까지»·«24일»·«9월»·«25톤»·«10개»·«20대»)와 날짜·전화번호는 컨번호 끝자리가 아니다.
  //    종전엔 «16시까지 몇 대 했어» → «끝네자리 16 완료 2대», «2026-09-24 작업» → «끝네자리 0924» 를 답했다. 홀로 선 네 자리는 아래 _l4Alone 이 그대로 잡는다.
  //    ⚠ 단위 글자 뒤에 한글이 이어지면 단위가 아니다(«0230 시프팅»·«3426 대기»·«5445 대상이야» — 감사 실측). 조사(까지·부터·에·째·쯤·전·후·간…)만 허용.
  const hasUnitNumCtx = /\d+\s*(?:시(?!\s*\d)|일|월|년|톤|개|대|명|갱)(?:까지|부터|에서|에|째|쯤|전|후|간|동안|이|은|는|을|를|도|만|의|(?![가-힣]))/.test(t) || /\d+\s*(?:퍼센트|%)/.test(t) || /\d{2,4}\s*[-./]\s*\d{1,4}\s*[-./]\s*\d{1,4}/.test(t);   // 날짜(2026-09-24)·전화(010-1234-5678)
  const skipDigits = hasTempCtx || hasBayCtx || hasUnCtx || hasClassCtx ||
                     hasSizeCtx || hasWeightCtx || hasStackCtx || hasTimeCtx || hasCountFollowCtx || hasUnitNumCtx;
  //  ★ 3.41 (검수사 «앱이 갖고 있는 자료를 막힘없이») — «3426 온도»·«0230 중량»·«0230 몇 피트야»:
  //    맥락 낱말(온도·톤·피트·단…)이 있어도 **홀로 선 네 자리**는 컨번호다. 종전엔 온도 낱말이 끝네자리를
  //    통째로 지워 «답 없음»이 됐다(관문 2 실측 — 15건 창구가 막힌 직접 원인). 단위가 바로 붙은 숫자(«-18도»·«20피트»·
  //    «3단»·«0830»)만 종전대로 안 센다. «N호기»는 컨번호가 아니다(«1호기 선수 2호기 선미» → 끝네자리 12 오답, 09-09 실측).
  const _l4Alone = (() => {
    //  컨번호 전체(«FBIU5093426 온도»)면 그 끝 네 자리다.
    const _full = /\b[A-Z]{4}\s?(\d{7})\b/i.exec(String(text));
    if (_full) return _full[1].slice(-4);
    //  ⚠ 앞에 UN·IMO·클래스·베이·No 가 붙은 숫자는 그 번호다 — «UN 1805»(위험물 유엔번호)를 끝네자리로 잡으면 «없음» 거짓이 난다(감사·2차 시뮬 실측).
    const s = String(text).replace(/\b[A-Z]?\d{3,4}[NSEW]\b/gi, ' ').replace(/\d{2,4}\s*[-./]\s*\d{1,4}\s*[-./]\s*\d{1,4}/g, ' ').replace(/\d+\s*호기/g, ' ')
      .replace(/(?:\bun|유엔|\bimo|아이엠오|클래스|\bclass|베이|\bbay|\bno\.?|번호)\s*-?\s*\d{1,7}/gi, ' ');
    const m = /(?:^|[^0-9A-Za-z])(\d{4})(?![0-9]|\s*(?:도|℃|°|피트|ft|hc|단|층|번|톤|t\b|시|분|초|건|호|%|kg|키로|킬로|미터|m\b|mm|cm)|\s*(?:일|월|년|개|대|명|갱)(?:까지|부터|에서|에|째|쯤|전|후|간|동안|이|은|는|을|를|도|만|의|(?![가-힣])))/i.exec(s);   // 3.60-05: 날짜·수량 단위도(뒤에 한글 낱말이 이어지면 단위 아님)
    return m ? m[1] : '';
  })();
  if (!skipDigits) {
    //  3.2-01 (받은함 08-29 «MCSC 633N 양하 카고 플랜» → «양하 끝네자리 633 없음»): 항차번호(633N·2608N·635S)는
    //    끝자리가 아니다. 항차 토큰만 걷어 내고 센다 — «MCSC 633N 0320» 은 그대로 0320.
    const digits = String(text).replace(/\b[A-Z]?\d{3,4}[NSEW]\b/gi, ' ').replace(/\d+\s*호기/g, ' ').replace(/\D/g, '');   // 3.60-05: «R104W» 처럼 글자가 붙은 항차번호도 걷는다(진단 T4)
    if (digits.length >= 2) result.digits = digits.slice(-4);
  } else if (_l4Alone) {
    result.digits = _l4Alone;
  }

  // 사이즈
  if (/45\s*(피트|hc|ft)/i.test(t)) result.size = '45';
  else if (/40\s*(피트|hc|ft)/i.test(t)) result.size = '40';
  else if (/20\s*(피트|ft)/i.test(t)) result.size = '20';
  //  3.60-05 (진단 T4): «20엠티»·«40풀»·«20MT»·«40하이큐브»·«20리퍼» — 크기+종류 결합어(앞에 다른 숫자가 붙지 않은 20·40·45).
  else if (/(?:^|[^0-9])45\s*(엠티|풀|mt\b|리퍼|gp\b|dc\b)/i.test(t)) result.size = '45';
  else if (/(?:^|[^0-9])40\s*(엠티|풀|mt\b|하이\s*큐브|hq\b|리퍼|gp\b|dc\b)/i.test(t)) result.size = '40';
  else if (/(?:^|[^0-9])20\s*(엠티|풀|mt\b|리퍼|gp\b|dc\b)/i.test(t)) result.size = '20';

  // F/E
  if (/풀|적컨|적재|loaded/i.test(t)) result.fe = 'F';
  else if (/\bfull\b/i.test(t)) result.fe = 'F';
  else if (/엠티|공컨|빈\s*컨/i.test(t)) result.fe = 'E';   // V7.91-02: '빈 컨테이너' 추가
  else if (/\bempty\b|\bmt\b/i.test(t)) result.fe = 'E';

  // 특수 화물
  if (/리퍼|reefer|냉장|냉동/i.test(t) || /\brf\b/i.test(t)) result.type = 'rf';
  else if (/위험물|hazmat|imdg|디지(?!털)|디쥐/i.test(t) || /\bdg\b/i.test(t)) result.type = 'dg';   // 3.60-05: 현장말 «디지»(검수사 확정 2026-09-17 «맞습니다»)를 파서가 직접 안다(진단 M27)
  //  ★ 2.69 (검수사 실측 2026-08-27 — 박진우 검수사가 «관리씰»·«관리» 로 조회): 현장에서 X-RAY 씰을
  //    **«관리 씰»** 이라고 부르는 사람이 있다. 검수사 지적 *«이친구는 XRAY씰을 관리 씰이라고 부르는듯»*.
  //    ⚠ «관리» 한 낱말만으로는 안 잡는다 — 관리자·인원 관리 같은 말과 겹친다. «관리씰» 일 때만.
  else if (/엑스레이|x[\s.\-]*ray|xray|관리\s*씰/i.test(t)) result.type = 'xray';
  else if (/탱크|tank/i.test(t) || /\btk\b/i.test(t)) result.type = 'tk';
  else if (/플랫\s*랙|flat\s*rack|플랫(?!\s*폼)/i.test(t) || /\bfr\b/i.test(t)) result.type = 'fr';   // 3.60-05: «플랫 몇 대»
  else if (/오픈\s*탑|open\s*top/i.test(t) || /\bot\b/i.test(t)) result.type = 'ot';
  else if (/\boog\b|아웃\s*오브\s*게이지/i.test(t)) result.type = 'oog';
  // V9.56: RO/RO 겸용선(RZOR) — 크레인으로 검수하는 건 갠트리(落地) 분뿐이다.
  //   선사 표현 그대로 "갠트리 40van" 이라 부른다. 섀시분은 램프로 굴려 나가 검수 대상이 아니다.
  else if (/갠트리|gantry|락지|落地|크레인\s*작업|로로\s*제외|lolo/i.test(t)) result.type = 'lolo';   // 1.85-05: «LOLO 리스트는?» — LOLO 단어 자체가 트리거에 없었다(검수사 실측 — 전체 203대가 나열됨)
  else if (/双背|쌍배|2단\s*적재|이단\s*적재/i.test(t)) result.type = 'dbl';

  // 베이 번호
  let bayMatch = t.match(/(\d{1,3})\s*번?\s*베이/);
  if (!bayMatch) bayMatch = t.match(/베이\s*(\d{1,3})/);
  if (!bayMatch) bayMatch = t.match(/\bbay\s*(\d{1,3})/i);
  // V7.99-13: "20번에 몇 개" — '베이' 단어가 없어도 "N번"(1~2자리 + '번')을 베이로 인식.
  //   현장에서 "20번 데크" "18번에" 처럼 '번'만 붙여 묻는 경우가 많음. 3자리 이상은 컨번호 끝자리와
  //   혼동 위험이 있어 2자리까지만(베이는 보통 1~99). 끝4자리 조회는 4자리라 구분됨.
  if (!bayMatch) bayMatch = t.match(/(?:^|\s)(\d{1,2})\s*번(?![호])/);  // "2번" O, "2번호" X(호기)
  //  ★ 3.53-04 (미르 결산 2026-09-17 — 앱이 «6배 → 6번 베이» 를 스스로 배웠는데 6배에만 듣고 7배·8배는 컨 목록으로 샜다):
  //    현장은 «N배» 로 베이를 부른다. 숫자 뒤 «배» 가 낱말 끝이거나 토씨(에·는·은·도·의·로·부터)로 이어지면 베이다.
  //    «몇 배» 는 잡지 않는다(앞이 숫자여야 한다). 3자리는 컨번호 끝자리와 겹쳐 2자리까지만.
  if (!bayMatch) bayMatch = t.match(/(?:^|\s)(\d{1,2})\s*배(?=$|\s|[에는은도의로부야]|까지)/);   // 감사 메모 — «7배야»·«7배까지» 도 받는다
  if (bayMatch) result.bay = normalizeBay(bayMatch[1]);

  // POL/POD
  let polCode = null, podCode = null, portCode = null;
  if (/(?:\bpol\b|선적항|출발항|출항지)/i.test(t)) {
    polCode = findPortCode(t);
  } else {
    const polMatch = t.match(/([가-힣]{2,4})\s*(?:에서|발(?:\b|\s)|출발)/);
    if (polMatch) polCode = findPortCode(polMatch[1]);
  }
  if (/(?:\bpod\b|양하항|도착항|도착지)/i.test(t)) {
    podCode = findPortCode(t);
  } else {
    const podMatch = t.match(/([가-힣]{2,4})\s*(?:행(?:\b|\s|$)|가는|도착)/);
    if (podMatch) podCode = findPortCode(podMatch[1]);
  }
  if (!polCode && !podCode) portCode = findPortCode(t);
  result.pol = polCode; result.pod = podCode; result.portAny = portCode;

  // 구역
  if (/갑판|데크|deck/i.test(t)) result.zone = 'deck';   // V7.91-02: '데크' 한글 추가
  else if (/창내|선창|hold|홀드/i.test(t)) result.zone = 'hold';

  // V8.03-01 (오답 [5]): "24번 홀드/데크"처럼 짝수 베이 + 구역을 함께 물으면
  //   23·24·25 트리오 전체를 뜻한다(검수사 메모). 홀수(23·25)는 진짜 개별 홀드.
  //   짝수 베이 + zone 명시일 때만 트리오로 확장. (단순 끝4자리 조회와 충돌 없음)
  if (result.bay && result.zone) {
    const b = parseInt(result.bay, 10);
    if (Number.isFinite(b) && b % 2 === 0) {
      result.bayTrio = [String(b - 1).padStart(2, '0'), result.bay, String(b + 1).padStart(2, '0')];
    }
  }

  // DG 클래스 / UN
  const clsMatch = t.match(/(?:클래스|class|급)\s*(\d(?:\.\d)?)/i);
  if (clsMatch) {
    result.dgClass = clsMatch[1];
    if (!result.type) result.type = 'dg';
  }
  const unMatch = t.match(/(?:un|유엔)\s*(\d{3,4})/i);
  if (unMatch) {
    result.un = unMatch[1];
    if (!result.type) result.type = 'dg';
  }

  // M3.3: 용량/수용 (mode 무시)
  // 1.26: **"몇 대까지 선적이 가능한가요?" 가 안 걸렸다.** 종전 패턴은 '적재 가능' 처럼
  //   낱말이 붙어 있어야 했고, 검수사 문장은 '선적이 ... 가능한' 이라 사이가 벌어져 있었다.
  //   그래서 465 가 컨번호 끝자리로 잡혀 "선적 끝네자리 465: 0대" 가 나갔다(오답 리포트 2026-08-07).
  const isCapacityQ = /실을\s*수\s*있|싣을\s*수|적재\s*가능|수용|용량|최대\s*적재|얼마나\s*실|몇\s*(개|대)\s*실/i.test(t)
    || /몇\s*(대|개)\s*까지/.test(t)
    || /(선적|적재|양하)[가-힣\s]{0,6}(가능|할\s*수|될\s*수)/.test(t)
    || /선복|적재\s*능력|최대\s*몇/.test(t);
  if (isCapacityQ) {
    result.capacityQuery = true;
    result.digits = null;   // 1.26: '465대' 의 465 가 컨번호 끝자리로 잡히던 것 차단
  }

  // V8.00: 인수인계 — "인수인계", "인계 자료", "다음 검수사에게 넘겨", "교대"
  //   남은 작업 + (양하 남으면)신고할 것 + 특이사항을 한 화면에. customs보다 먼저.
  if (/인수\s*인계|인계\s*(?:자료|서|할|해|준비|내용)|넘겨야|넘겨\s*줘|교대|다음\s*검수사|다음\s*사람|작업\s*마무리\s*못/i.test(t)) {
    result.handoverQuery = true;
  }

  // V7.99-16: 양하신고 점검 — "양하신고할까?", "신고할까", "세관 신고", "이상 건"
  //   그날 발생한 이상(누락/초과/바뀜/리씰/실오류)을 모아 신고서 작성용으로 정리.
  if (/양하\s*신고|신고\s*(?:할|하|준비|점검|목록|항목)|세관\s*(?:신고|보고)|이상\s*(?:건|사항|있|발생)|특이\s*(?:사항|점|건)\s*(?:있|없|뭐|정리|알려)?|문제\s*(?:있|발생|생긴)|신고\s*리스트|신고서/i.test(t)) {
    result.customsReportQuery = true;
  }

  // V7.99-15: 완료 예정 시각 — "몇 시에 끝나?", "언제 끝나?", "이 속도면 얼마나?"
  //   시간·완료시각 의도가 분명할 때만 (그냥 "몇 개 남았어"는 progress='pending'로 둠).
  //  ★ 3.24 — **«시간당 몇 개 했어?»** 를 알아듣는다. 검수사 2026-09-07 «미르는 오답을 주었습니다,
  //    오늘 작업한것 즉 260대에서 시간별 몇대를 했냐고 물었는데 엉뚱한 대답을 했습니다».
  //    페이스 계산(paceFromRecords)은 3.6-01 부터 있었는데 **«몇 시에 끝나?»로만 부를 수 있었다** —
  //    «시간당»은 아무도 안 봐서 대수 질문(progressQuery)으로 떨어져 «작업한 대수 260/260» 을 답했다.
  //  ⚠ etaQuery 보다 **먼저** 본다 — «시간당 몇개 했어»에 «했» 이 있어 대수로 먼저 잡히던 자리다.
  if (/시간\s*당|시간\s*별|시간\s*마다|한\s*시간에|per\s*hour|속도|얼마나\s*빨리|페이스/i.test(t)) {
    result.paceQuery = true;
    result.progressQuery = null;   // 대수 질문으로 새지 않게(이 판의 오답이 정확히 그것이었다)
  }
  //   진행 페이스(완료 타임스탬프)로 남은 시간·완료 시각을 계산해 대화체로 답한다.
  if (/몇\s*시(?:에|쯤|까지|쯤에|즈음)*\s*(?:끝|완료|마|종료)|몇\s*시(?:에|쯤|까지|쯤에|즈음)*\s*(?:(?:이\s*)?작업|일|양하|선적)\S{0,2}\s*(?:다\s*)?(?:끝|완료|마치|마쳐|마칠|종료)|몇\s*시(?:에|쯤|까지|쯤에|즈음)*\s*다\s*(?:끝|완료|마치|마쳐)|언제\s*(?:끝|완료|마치|마쳐|마칠|마무리|다\s*돼|다\s*해)|다\s*(?:하면|끝내면|마치면)\s*몇\s*시|끝나(?:는|나|려|)\s*(?:시간|시각|시|때)?|완료\s*(?:예상|예정|시각|시간)|이\s*(?:속도|페이스)|얼마나\s*(?:걸|남았.*끝|더.*걸)|몇\s*시간\s*(?:남|걸|더)|예상\s*(?:완료|종료|시간)|퇴근|점심.*(?:전|까지).*(?:끝|돼)|집에?\s*(?:몇\s*시|언제)|(?:몇\s*시|언제).{0,6}집에?\s*(?:가|갈|들어)/i.test(t)) {
    result.etaQuery = true;
    result.timeQuery = false;   // V8.03-01: "끝/완료" 의도면 현재 시각이 아니라 종료 추정으로 (오답 [4])
  }
  //  ★ 4.40-01 (검수사 2026-10-20 20:07 «몇시에 끝나 같은 질문을 검수앱과 콘앱에 하면 답변이 틀리게») — «이 속도면 언제 끝나» 는 끝나는 시각을 묻는 말이다.
  //    속도 말(«속도·페이스·얼마나 빨리») 때문에 paceQuery 가 먼저 받아 시간대별 속도 표를 냈다(그 표는 두 앱이 세는 행이 달라 갈렸다 — 2차 시뮬).
  //    «시간당·시간별·한 시간에» 처럼 속도 자체를 묻는 말은 그대로 속도 답이다.
  if (result.etaQuery && result.paceQuery && /언제|몇\s*시(?!간)/.test(t) && /끝|완료|마치|마쳐|마칠|마무리|종료/.test(t) && !/시간\s*(?:당|별|마다)|한\s*시간에/.test(t)) result.paceQuery = false;

  // M3.3: 진행 상황
  if (/들어갔|들어간|들어가\s*있|실었|실은|올라\s*간|올라간|쌓은|쌓았|쌓았지|완료\s*된|완료된|완료\s*몇|완료\s*된\s*거|완료\s*컨|끝낸|끝난|마친|마쳤|내렸|내린\s*거|다\s*했|다\s*됐|다\s*끝/i.test(t)) {   // V7.91-02: 내렸·다 했 추가
    result.progressQuery = 'done';
  } else if (/남았|남은|안\s*한|안한|더\s*해야|더\s*들어가|더\s*실어|더\s*해|얼마나\s*남|할\s*일|미완료|남아|남나/i.test(t)) {
    result.progressQuery = 'pending';
  } else if (/몇\s*(개|대|건)|갯수|개수|대수|수량/i.test(t) && /작업\s*한|작업\s*했|처리\s*한|처리\s*했|했어|했나|했지|했습니|했는지|한\s*거/i.test(t)
             && !/씰|실번호|봉인|트윈|커버|해치|시프팅|사진|데미지|메모|오답|무게|중량|온도/i.test(t)) {
    // ★ 2.55: 검수사 표준 표현 «작업한 갯수» · «몇 대 했어» 가 **하나도 안 걸리고 있었다**(실데이터 실측 — 답 자체가 안 나왔다).
    //   윗줄 규칙에는 «다 했» 만 있어 «했어» 단독은 통과했다.
    //   ⚠ «했어» 는 흔한 말이라 단독으로 쓰면 «어디 했어» 같은 위치 질문을 가로챈다(2.47 에서 겪은 병).
    //   그래서 **대수를 묻는 맥락(몇 대·갯수·개수·대수·수량)일 때만** 진행 질문으로 본다.
    result.progressQuery = 'done';
  }

  // M3.3: 단수
  if (/몇\s*(단|층)|단수|층수|몇\s*(단|층)\s*까지/i.test(t)) result.tierStackQuery = true;

  // M3.3: 바닥/꼭대기
  if (/(?<!발)바닥|맨\s*아래|제일\s*아래|최저\s*단|최저단/i.test(t)) result.bottomQuery = true;   // 4.67: «발바닥»(족저근막염 파스)의 «바닥» 을 컨테이너 바닥 칸 조회로 읽어 298대를 답했다(검수사 2026-11-06 14:41 화면)
  if (/꼭대기|맨\s*위|제일\s*위|최상\s*단|최상단/i.test(t)) result.topQuery = true;

  // M3.3: 빈자리
  if (/빈\s*자리|빈자리|빈\s*슬롯|빈\s*위치|빈\s*칸|비어\s*있|비어있|비\s*어\s*있|empty\s*slot/i.test(t)) {
    result.vacantQuery = true;
  }

  // 베이별 분포
  if (/베이별|베이\s*마다|베이\s*분포|각\s*베이/i.test(t)) result.bayBreakdown = true;

  // 양하/선적 모드 (capacity/vacant 질문에서는 무시)
  if (!result.capacityQuery && !result.vacantQuery) {
    if (/양하|discharge|내리는|내릴|언로딩/i.test(t)) result.mode = 'discharge';
    else if (/선적|loading|싣는|로딩/i.test(t)) result.mode = 'loading';
    else if (/실을|실은|실었/i.test(t) && !result.progressQuery) {
      result.mode = 'loading';
    }
  }

  // 무게
  const wtGteMatch = t.match(/(\d+(?:\.\d+)?)\s*(?:톤|t|ton)\s*(?:이상|넘는|초과|over)/i);
  if (wtGteMatch) result.weightMin = parseFloat(wtGteMatch[1]) * 1000;
  const wtLteMatch = t.match(/(\d+(?:\.\d+)?)\s*(?:톤|t|ton)\s*(?:이하|미만|under|below)/i);
  if (wtLteMatch) result.weightMax = parseFloat(wtLteMatch[1]) * 1000;
  if (/무게\s*합|총중량|총\s*무게|중량\s*합/i.test(t)) result.weightSum = true;

  // 위치/리스트 의도
  // V7.99-10 (메모6 수동): "홀드/데크" 개수 질문 — "에" 유무로 의미가 갈림.
  //   "홀드에 몇 개" = 현재 작업 중인 단의 컨 수 (tierInContextQuery, 맥락 의존)
  //   "홀드 몇 개"   = 작업 남은 단이 몇 곳인지 + 베이 나열 (tierPlaceCountQuery)
  //   먼저 평가해 bayDist/isStat 등 다른 의도보다 우선. 숫자 베이 명시("20번 홀드")는 제외(기존 처리).
  if (!/\d+\s*번/.test(t) && /(개|군데|곳)/.test(t) && /(남았|남은|남아|남나)/.test(t)) {
    if (/홀드에|홀드\s*에|선창에/.test(t)) result.tierInContextQuery = 'hold';
    else if (/데크에|데크\s*에|갑판에/.test(t)) result.tierInContextQuery = 'deck';
    else if (/홀드|선창/.test(t)) result.tierPlaceCountQuery = 'hold';
    else if (/데크|갑판/.test(t)) result.tierPlaceCountQuery = 'deck';
  }
  // V7.90-02: 베이 분포 질문 — "리퍼가 몇 번 베이에 있어?" / "어디 어디에 있어?" (사용자 현장 제보)
  if (/몇\s*번\s*베이|어느\s*베이|무슨\s*베이|어떤\s*베이|어디\s*어디|베이\s*별/i.test(t)) result.bayDistQuery = true;   // V7.91-02: 어떤 베이
  // TallyOne 1.18: "상황 어때"·"어떻게 돼가"·"진행 어디까지" 도 브리핑으로. 현장에서 실제로 쓰는 말이다.
  if (/브리핑|브리핑\s*해|요약\s*해|작업\s*요약|상황\s*(?:어때|어떻|알려|보고)|어떻게\s*(?:돼|되)\s*가|진행\s*(?:상황|어디|어때|얼마)|어디까지\s*(?:했|왔|됐)/i.test(t)) result.briefingQuery = true;
  //  ★ 2.62: 조(근무조) 단위 갱 배분 — «갱 배분»·«N갱이면»·«내 갱 (오늘) 얼마나».
  //    계산은 chiefAnswers.buildGangShift 한 벌(순환 import 회피 — 화면이 ctx.gangShift 로 함수를 싣는다).
  {
    //  ★ 2.68 (검수사 «SWTD 갱배분은 3갱으로 하시면 편할듯 합니다»): 갱 수를 **이 항차에 기억**시킨다.
    //    «3갱으로 기억해»·«3갱으로 해»·«이 배 3갱이야» → 저장 명령. 저장 뒤 계산도 그 수로 나온다.
    const _gset = t.match(/([1-4])\s*갱\s*(?:으로|로)?\s*(?:기억|고정|정해|해줘|해|설정)/) || t.match(/(?:이\s*배|이\s*항차)\s*([1-4])\s*갱/);
    if (_gset) {
      //  ★ 2.69: 조를 붙여 말하면 **그 조에만** 기억한다 — «내일 주간 2갱으로 기억해».
      //    조를 안 붙이면 이 항차 기본값(종전 2.68 동작).
      const _dwg = dateWordOf(t);   // 4.12-02: 날짜 말 한 벌 — «어제 야간 2갱으로 기억해» 가 오늘 밤에 저장되던 것(dayOff null)
      const _day = _dwg ? _dwg.off : /이번/.test(t) ? 0 : null;
      const _sh = /야간|밤/.test(t) ? '야간' : /주간|낮/.test(t) ? '주간' : null;
      result.gangSet = { n: parseInt(_gset[1], 10), dayOff: _day, shift: _sh };
    }
    //  ★ 2.69-01 (검수사): «내 작업량» 도 같은 질문이다. 그리고 «2갱인데 내 작업량»·«2갱 갱배분» 처럼
    //    문장 **어디에 있든** N갱 을 수로 받는다(종전엔 «N갱이면/으로/기준» 꼴만 알아들었다).
    const _gm = t.match(/([1-4])\s*갱/);
    const _isGangQ = /갱\s*배분|배분\s*계획|내\s*갱|내\s*작업량|작업\s*량/.test(t);
    //  ★ 2.70-02 (검수사 실측): 되물었을 때 «2갱» 한마디로 답한다 — 그것만 치면 종전엔 답이 없었다.
    const _bareGang = /^\s*[1-4]\s*갱\s*(?:이요|입니다|이야|요|다)?\s*[.!]?\s*$/.test(t);
    //  ★ 2.73 (검수사 «아직 작업시작을 안했는데 19:00부터 계산함 — 22:00시 부터 재계산 해달라»):
    //    **시작 시각을 말로 알린다.** «22:00부터 재계산»·«22시부터»·«22시에 시작»·«작업 22시 시작».
    //    ⚠ 도선·입항·출항 시각 이야기는 아니다(그건 다른 답) — 그 낱말이 있으면 안 잡는다.
    if (!/도선|입항|출항|접안|파일럿/.test(t)) {
      const _reCalc = /재\s*계산|다시\s*계산|계산\s*다시/.test(t);
      //  ⚠ «몇 시 시작이야»·«언제 시작» 은 **묻는 말**이다 — 알림이 아니다.
      //  3.60-03 (진단 T3): «10시부터 몇 대 했어»·«8시부터 12시까지 몇 대» 는 **진행을 묻는 말**인데 «N시 … 부터» 에 걸려
      //    startSet 이 서고 화면이 fbSetVoyageWorkStart 로 항차 시작 시각을 덮었다(실측). 대수·진행 어미가 있으면 묻는 말이다.
      const _asking = /몇\s*시|언제|몇\s*(?:대|개|건|컨)|얼마나|남았|남아|어디까지|퍼센트|%/.test(t);
      //  ★ 5.29-04 — «15:45 4호기 작업중단 강풍대기» 의 «작업» 이 시작 낱말로 잡혀 STMJ 2675E 작업 시작이 15:45 로 덮였다(실측 2026-11-28 17:27 — 실제 시작 10:30).
      //    멈춤·대기·정지·끝 낱말이 든 말은 시작 알림이 아니다(«시작» 이라는 낱말이 따로 있어도 «중단 후 재시작» 같은 말은 작업보고가 받는다).
      //  5.29-04 재감사 5 — «점심 끝나고 13시부터 작업»·«휴식 후 22시부터 작업»·«대기 풀려서 15시부터 작업» 은 쉼이 끝났다는 말이다(멈춤 알림 아님).
      //    쉼 끝 말(_brkCue)은 멈춤 낱말 판정에서 빼고, startSet 에 afterBreak 표시를 달아 이미 적힌 항차 시작을 덮지 않게 한다(firebase.fbSetVoyageWorkStart).
      const _brkCue = /(?:[가-힣]+\s*)?(?:끝나고|끝나서|끝난\s*(?:뒤|후|다음)|풀려서|풀리고|풀린\s*(?:뒤|후)|해제\s*(?:되고|돼서|된\s*(?:뒤|후)))|(?:휴식|점심|식사|대기|중단|중식|석식|야식|티\s*타임|교대|식사\s*시간|쉬는\s*시간)\s*(?:후|뒤)에?/g;
      const _afterBreak = /(?:끝나고|끝나서|끝난\s*(?:뒤|후|다음)|풀려서|풀리고|풀린\s*(?:뒤|후)|해제\s*(?:되고|돼서|된\s*(?:뒤|후)))|(?:휴식|점심|식사|대기|중단|중식|석식|야식|티\s*타임|교대|식사\s*시간|쉬는\s*시간)\s*(?:후|뒤)/.test(t);
      const _stopWord = /중단|멈|정지|스톱|스탑|대기|쉬(?!프)|휴식|끝|완료|종료|철수/.test(t.replace(_brkCue, ' '));
      //  감사 상 1·상 2 — «시작» 낱말이 있으면 멈춤 낱말이 있어도 시작 알림(«강풍대기 끝나고 15시 작업 시작»·«1호기 22시 쉬프팅 작업 시작») · 재계산 말은 그대로.
      //    «재개»·«다시 시작» 은 항차 작업 시작이 아니다(호기 재개 작업보고가 받는다 — «16:30 3호기 4호기 작업 재개»).
      const _resumeWord = /재개|다시\s*시작/.test(t);
      const _startWord = !_asking && !_resumeWord && (/시작/.test(t) || (!_stopWord && /작업/.test(t)));
      const _hasTime = /(\d{1,2}\s*:\s*\d{2}|\d{1,2}\s*시(?!간))/.test(t);
      //  ★ 2.74 (검수사 실측 «미르야 2호기는 23:15 3호기는 23:20 4호기는 23:25 에 시작했어»):
      //    호기마다 시각을 대면 그 자체가 시작 알림이다 — 호기+시각 짝이 둘 이상이면 «시작» 이란
      //    낱말이 없어도 잡는다(검수사 실제 말투). 하나뿐이면 종전대로 시작·재계산 낱말을 요구한다.
      const _cr = parseCraneStarts(t);
      if ((_stopWord || _resumeWord) && !_reCalc && !_startWord) { /* 멈춤·재개 말 — 시작 알림 아님(5.29-04) */ } else
      if (!_asking && (_cr.length >= 2 || (_cr.length === 1 && (_reCalc || _startWord)))) {
        result.startSet = { raw: t, cranes: _cr, ...(_afterBreak ? { afterBreak: true } : {}) };
      } else if (!_asking && _hasTime && (_reCalc || _startWord || /(\d{1,2}\s*시(\s*\d{1,2}\s*분|\s*반)?|\d{1,2}\s*:\s*\d{2})\s*부터/.test(t))) {
        result.startSet = { raw: t, cranes: [], ...(_afterBreak ? { afterBreak: true } : {}) };
      }
    }
    //  5.68 — «22:16 1호기 선적 시작» 은 그 호기의 시작 보고, «1호기 04:21 철수하고 2호기 시작» 의 04:21 은 철수 시각이다(작업 시작 시각으로 적지 않는다).
    if (result.startSet && ((result.workRep && (result.workRep.kind === 'many' || (result.workRep.verb === 'start' && result.workRep.at))) || (result.pauseSet && result.pauseSet.at))) result.startSet = null;
    if (result.startSet && result.moveSet && result.moveSet.at) {   // «1호기 04:21 철수 2호기 04:30 시작» — 시작 시각은 시작에 붙은 시각만, 철수한 호기는 뺀다
      const _cr = (result.startSet.cranes || []).filter((c) => `${c.no}호기` !== result.moveSet.equip);
      result.startSet = _cr.length && /(?:\d\s*:\s*\d{2}|\d\s*시(?:\s*\d{1,2}\s*분|\s*반)?)\s*(?:에|부터|쯤)?\s*(?:작업\s*|선적\s*|양하\s*)?(?:시작|개시)/.test(t) ? { ...result.startSet, cranes: _cr } : null;
    }
    if (_isGangQ || _gset || _bareGang || result.startSet || (_gm && /배분|작업량/.test(t))) {
      result.gangQuery = { n: _gm ? parseInt(_gm[1], 10) : null };
    }
  }
  //  ★ 3.8 (검수사 2026-09-05 «미르에게 “OWBH 1호기 이인철 3호기 최관식” 이렇게 불러주면 앱에 등록해주기 —
  //    그래야 누가 몇개나 작업 했는지 알수 있고 어디까지 작업한걸 알수가 있음»):
  //    ① 등록 — «(주간|야간) N호기 이름 …» → crewSet(파서는 utils.parseCraneCrew 한 벌 — 이름은 명단에 있는 것만).
  //    ② 조회 — «N호기 누구야»·«김성일 몇 개 했어»·«누가 몇 개 했어»·«1호기 어디까지 했어» → crewQuery.
  //    ⚠ «1호기 이인철 3호기 최관식» 의 숫자 1·3 이 끝 4자리(«13»)로 잡혀 컨 조회로 새던 것(실측 09-04 22:11 김성일 문장이
  //      miss 로도 안 남고 «끝네자리 13» 으로 흘렀다) — 여기서 digits 를 지운다.
  {
    //  ★ 5.16 호기 공동 담당 — «OBWH 공동 김성일 이형출 고종웅» · «공동 해제». 호기 등록(crewSet) 통로에 pool 로 싣는다 —
    //    미르가 «적는 말» 로 알아보는 판정(crewSet)은 그대로 쓰고, 저장하는 자리가 pool 이면 fbSetCrewPool 로 간다.
    //  ★ 5.22 시각이 붙은 교대(«12:30 박진우 1호기 이형출과 교대» · «1호기 12:30부터 박진우») — crewTimed.js 한 벌. 기록 자리는 crewPoolLog.
    //    «1호 12:30부터 박진우» 는 시작 알림(startSet)으로 먼저 잡히지만, «시작» 이라는 말 없이 명단 이름이 붙은 교대면 교대가 이긴다(실측 2026-11-23 14:16 다섯 번 실패).
    //  5.68 — 보고에 이름을 말했다고 조 등록을 바꾸지 않는다(«홍길동 1호기 철수»). 등록은 «1호기 홍길동»·교대만.
    const _said = !!(result.moveSet || result.workRep);
    let _timed = _said || (result.startSet && /시작/.test(t)) ? null : parseTimedCrew(t, _names);
    if (_timed && result.startSet) result.startSet = null;
    const _pool = (_said || result.startSet || _timed) ? null : parseCrewPool(t);
    const _noSwap = /교대/.test(t) && /^(?:ask|neg|heard)$/.test(notDoneOf(readReportWords(t, _names).core));   // «2호기 김철수 홍길동 교대 안 했어»·«교대했나요» 는 등록도 아니다
    const _crew = (_said || result.startSet || _pool || _timed || _noSwap) ? null : parseCraneCrew(t);
    const _cs = dropShip(String(text)), _csShip = _cs.ship ? { ship: _cs.ship, voy: _cs.voy } : {};   // 5.68: 등록·교대 말에 붙은 배 이름 — 열린 배와 다르면 적지 않는다(utils.otherShipAsk)
    if (_timed) {
      result.crewSet = { ..._csShip, raw: String(text), shift: null, dayOff: 0, dayWord: '', crew: [], unknown: [], needPos: [], timed: _timed };
      result.digits = null; result.briefingQuery = false; result.posQuery = false;
    } else   // «1호기 김성일 22시부터 시작했어» 는 시작 알림(2.74)이다
    if (_pool) {
      result.crewSet = { ..._csShip, raw: String(text), shift: null, dayOff: 0, dayWord: '', crew: [], unknown: [], needPos: [], pool: { names: _pool.names, unknown: _pool.unknown, clear: !!_pool.clear } };
      result.digits = null; result.briefingQuery = false; result.posQuery = false;
    } else if (_crew) {
      //  3.21: «선미 김판석 선수 이종부» 는 여기서 호기를 모른다 — needPos 로 실어 보내고 **저장하는 자리**가
      //    그 배의 실적으로 유도한다(utils.resolveCrewSides 한 벌). 검수사 «처음에 호기를 이야기 안한 이유입니다».
      result.crewSet = { ..._csShip, raw: String(text), shift: _crew.shift, dayOff: _crew.dayOff || 0, dayWord: _crew.dayWord || '', crew: _crew.crew, unknown: _crew.unknown, needPos: _crew.needPos || [] };
      result.digits = null; result.briefingQuery = false; result.posQuery = false;
    } else if (!result.startSet && /교대\s*(?:표|순서표|시간표)|공동\s*(?:담당\s*)?교대/.test(t) && !/브리핑|인수|인계/.test(t)) {
      //  5.16: «OBWH 교대표»·«다음 교대 언제» — 호기 공동 담당의 한 시간 순환을 시작 보고 시각부터 짠다(검수사 2026-11-20 «실제 시간표는 시작보고를 한후부터 이조건을 그래로 시간만 바꿔서 적용하면됩니다»).
      //    공동 담당이 없는 배면 답이 null 을 내고 본체(조 교대 등)로 넘어간다.
      result.crewQuery = { kind: 'poolPlan', next: /다음|언제|몇\s*시/.test(t) };   // «다음 교대 언제» 같은 예사말은 조 교대와 섞이므로 받지 않는다(감사)
      result.digits = null; result.briefingQuery = false; result.posQuery = false;
    } else if (!result.startSet && /호기/.test(t) && /취소|빼\s*줘|빼줘|빼라|지워|지우|삭제/.test(t) && (_staffInText(t) || /검수원|검수사|이름|등록/.test(t))) {
      result.crewQuery = { kind: 'cancel' };   // 지우기는 아직 없다 — 조용히 등록으로 삼키지 않고 말한다(«2호기 양하 취소» 같은 딴 말은 안 잡는다 — 이름·검수원이 있을 때만)
      result.digits = null;
    } else if (!result.startSet && (/호기|검수원|근무자|근무조|누가\s*(?:몇|얼마|제일|가장|근무|일\s*(?:했|하|해))/.test(t) || _staffInText(t))) {
      const _eq = t.match(/(\d)\s*호기/);
      const _nm = _staffInText(t);
      const _timeish = /\d{1,2}\s*:\s*\d{2}|\d{1,2}\s*시|몇\s*시|언제/.test(t);   // «몇 시에 시작했어»·«언제 끝나» 는 시각 질문
      const _cargo = /리퍼|냉동|\bfr\b|\bot\b|\bdg\b|위험|엠티|공컨|풀컨|피트|\bft\b|\bhc\b|씰|실번호|봉인|무게|중량|온도|베이|홀드|데크|트윈|해치|커버|시프팅/i.test(t);
      //  «남았어·남은» 은 잔여 질문(progressQuery pending)이다 — 한 개수로 답하면 뜻이 뒤집힌다(2차 시뮬 지적)
      const _remain = /남았|남은|남아|남나|더\s*해야|미완료/.test(t);
      const _cnt = !_remain && /몇\s*(?:개|대|건)|갯수|개수|대수|작업량|실적|얼마나|어디까지|했어|했나|했지|했습니|했는지|한\s*거/.test(t);
      const _who = /누구|누가|담당|검수원|검수사|사람|맞아|맞나|맞지|맞습|아니야|아닌가|아니지/.test(t);   // «1호기 박진우 맞아?» 는 되묻기 — 지금 등록을 답한다
      if (_eq && _who && !_timeish && !_cargo) {
        result.crewQuery = { kind: 'who', no: +_eq[1] };   // «1호기 (검수원) 누구야» — 호기를 댔으면 그 호기
      } else if ((/호기\s*(?:별|마다)|검수원\s*(?:별|마다)|누가\s*(?:몇|얼마|제일|가장)|(?:검수원|호기)\s*(?:배정|등록)|검수원\s*(?:누구|누가|현황|목록)/.test(t) || (!/인수|인계|교대|넘겨/.test(t) && /(?:근무자|근무조)\s*(?:누구|누가|현황|목록|알려|이름|명단|등록)|누가\s*(?:근무|일)\s*(?:했|하|해)/.test(t))) && !_cargo && !_remain) {   // «교대 근무자 알려줘» 는 종전대로 인수인계 갈래
        result.crewQuery = { kind: 'all' };
      } else if (_nm && _cnt && !_cargo && !_timeish) {
        result.crewQuery = { kind: 'name', name: _nm };   // «김성일 몇 시에 시작했어» 는 시각 질문이다
      } else if (_eq && _cnt && !_timeish && !_cargo) {
        result.crewQuery = { kind: 'crane', no: +_eq[1] };
      }
      if (result.crewQuery) {
        //  4.12-02: «어제 야간 근무자 누구야»·«그제 김성일 몇 개 했어» — 날짜 말·조를 답이 거를 수 있게 싣는다(종전엔 날짜 말을 버리고 항차 전체로 답했다).
        const _qd = dateWordOf(t);
        const _qs = /야간|밤/.test(t) ? '야간' : /주간|낮/.test(t) ? '주간' : null;
        if (_qd) { result.crewQuery.dayOff = _qd.off; result.crewQuery.dayWord = _qd.word; }
        if (_qs) result.crewQuery.shift = _qs;
        //  «이인철 어디까지 했어» 가 브리핑·위치 갈래(briefingQuery·posQuery)로 새어 항차 화면에서 브리핑을 내던 것(감사 실측) — 사람·호기 답 한 갈래로
        result.digits = null; result.progressQuery = null; result.briefingQuery = false; result.posQuery = false; result.etaQuery = false;
        //  «김성일 작업량»·«1호기 작업량» — 사람·호기를 댔으면 갱 배분이 아니라 그 사람·호기 답이다
        if (result.crewQuery.kind !== 'all') result.gangQuery = null;
      }
    }
  }
  // 2.05-01 (검수사 «데미지·OOG도 버튼을 눌러 확인하게 — 재질문 감소»): 브리핑 후속 버튼용 로컬 인텐트 3종.
  //  3.43-02: 씰·봉인의 파손·손상은 데미지(컨 손상)가 아니라 씰 대처법(mirKnowledge)이다 — «씰 파손 대처법» 이 «등록된 데미지 없음» 으로 답했다(검수사 실측).
  //    씰 창만 지우고 나머지를 본다 — «컨테이너 파손됐고 씰도 잘렸어» 는 데미지다(감사: 통째로 지우면 데미지를 잃었다).
  const _tNoSeal = t.replace(/(씰|봉인|(?:^|[^가-힣])실)[^]{0,10}(파손|손상|잘[려렸림린]|끊[겼어긴김]|절단|훼손)/g, '');
  if (/데미지|파손|손상/.test(_tNoSeal)) result.dmgQuery = true;
  if (/수화물/.test(t)) result.luggQuery = true;
  if (/긴급|최우선/.test(t) && !/긴급수화물/.test(t)) result.urgentQuery = true;
  // 1.89 (검수사 예시 «이번 SWSP 관련선사는 몇군데이고 각각 몇대씩이고 담당자가 누구지?»)
  if (/관련\s*선사|선사\s*(?:몇|현황|분포|별로)|담당자/i.test(t)) result.carrierQuery = true;
  // V7.92: 챗봇형 질문 — 자기소개·시간·날씨·입출항 (사용자 요청: "넌 뭐야"에 답하기)
  if (/(?:^|\s)(?:넌|너는|네가|니가|너|당신|당신이)\s*(?:뭐|누구|하는\s*일|할\s*수|어떤\s*일)|누구세요|누구냐|누구니|누구야|자기\s*소개|소개\s*해|무슨\s*(?:일|기능)|뭐\s*(?:하는|할\s*수)|어떤\s*(?:일|기능|걸\s*할)/i.test(t)) result.introQuery = true;
  // ★ 3.69 야드 상황 (검수사 2026-09-29 «미르에게 질문 야드 바빠(뻐)?, 야드 복잡해?,왜 차 안와? 반입 반출 차량등 확인하고 알려주기» ·
  //   «야드 상황을 알고 작업이 느린 이유 설명등») — 답은 src/mir.js [mirYard] answerYard 한 벌(수집기 yard_status 재료). 갈래 하나만 세운다.
  //   ⚠ «반입후검사»(세관 X-RAY 화물구분)·«반입시각/일시»(터미널 실적)·«반출입 구분»(카토스 시프팅)은 야드 질문이 아니다.
  //   2차 시뮬(3·4·10): «수집기/앱/화면/미르/N호기/크레인/갱 왜 느려» 는 야드가 아니다(수석 답·인사) · «2차 없어» 의 «차» 는 차량이 아니다 · «왜차안와» 도 받는다.
  if (!/반입\s*후|반입\s*(?:시각|일시)|반출입\s*구분/.test(t)) {
    const _notYard = /수집기|하트비트|메일|mailpilot|(?:^|\s)(?:앱|화면|미르|미르야|폰|인터넷|와이파이|업데이트|다운로드|사진|로딩|서버|등록|저장|수석|케빈|배터리|카톡|엑셀)(?:이|가|는|은|도)?\s|\d\s*호기|크레인|(?:^|\s)갱(?:이|은|는|도)?\s|(?:^|\s)배(?:가|는|도)?\s*(?:왜\s*)?늦/i.test(t);   // 감사 5: 주어가 야드 밖이면 아니다
    const _truck = /(?:^|[^가-힣\d]|왜)(?:차|차량|트럭|샤시|샷시|셔틀|YT|와이티)(?:들|가|는|이|도)?\s*(?:왜\s*)?(?:안\s*[와오왔옴]|안와|안\s*들어|안\s*나[와오왔]|안\s*붙|늦|없|끊[겼기]|언제\s*[와오])/i;
    const _slow = /(?:작업|양하|선적|하역|진행)\s*(?:이|은|가|는)?\s*(?:왜\s*|이렇게\s*|자꾸\s*)*(?:느[려리]|더[디뎌]|늦[어지]|안\s*나가|안\s*빠)|^(?:[a-z]{4}\s+)?(?:지금\s*|오늘\s*)?(?:왜|어째서)\s*(?:이렇게|이리|이리도|자꾸)?\s*(?:느[려리]|더[디뎌]|안\s*나가)|(?:느린|늦는|더딘)\s*이유/;   // 주어 없는 «왜 느려» 는 문두(배 코드 접두 허용)일 때만(감사 5·재감사 2)
    const _yardWord = /야드/.test(t);
    const _meaning = /뭐야|뭐예요|뭐죠|무슨\s*뜻|뜻이|이란|정의/.test(t);
    //   «미르야 왜 이렇게 느려» — 부름을 뗀 뒤 «왜 느려» 홀말만 남으면 미르 이야기다(3.68 과 같이 인사 갈래로, 2차 시뮬 4) — 작업·차량 낱말이 있어야 야드.
    const _bareSlow = result.mirCalled && !/작업|양하|선적|하역|진행|야드|차|트럭|샤시|셔틀|YT/i.test(t);
    if (_yardWord && /왜|이유/.test(t)) result.yardQuery = 'why';
    else if (!_notYard && !_bareSlow && (_truck.test(t) || _slow.test(t))) result.yardQuery = 'why';
    else if (_yardWord && /블록|장비|(?:^|[^A-Z])RT(?![A-Z])|어디\s*(?:서|에서)?\s*(?:받|작업)/i.test(t)) result.yardQuery = 'block';
    else if (_yardWord && /추이|앞으로|이따|나중|[\d몇]\s*시간\s*(?:뒤|후)|좋아[지져]|풀[리려]|나아[지져]|더\s*바빠|더\s*밀[리려]|예정|예상|전망/.test(t)) result.yardQuery = 'trend';
    else if (/(?:반입|반출|반출입|반입반출|반입\s*반출)\s*(?:차량|차|트럭)?\s*(?:이|은|가|는|만|도|등)?\s*(?:몇\s*대|대수|얼마나|현황|몇\s*이|몇\s*개|몇\s*[?]?$|확인|알려|봐\s*줘|봐줘|체크|어때)|(?:차량|트럭)\s*(?:이|은|가|는)?\s*(?:몇\s*대|대수)|회전\s*시간|(?:야드|게이트)\s*(?:차|차량|트럭)\s*몇|야드\s*대기/.test(t)) result.yardQuery = 'count';
    else if (_yardWord && /바[빠쁘뻐쁜쁨]|복잡|혼잡|적체|정체|어[때떄]|어떻|상황|현황|괜찮|한가|널널|막[혀히혔]|밀[려리렸]|여유|원활|양호|상태|꽉|터졌|빡세|문제|돌아가|확인|알려|봐\s*줘|봐줘|체크/.test(t)) result.yardQuery = 'busy';
    else if (_yardWord && !_meaning && /^(?:미르야?\s*)?야드\s*(?:는|은|요|이요)?\s*[?？!.~]*$/.test(t)) result.yardQuery = 'busy';   // «야드», «야드는?» 홀말
  }
  // TallyOne 1.22: 도선·접안·작업개시 — "도선이 08시 30분인데 작업시간이 08시 30분 가능한가요?"
  //   도선 시각은 **입항 시각**이라 그 시각에 작업을 시작할 수 없다. 부두별 소요를 더해 작업개시를 답한다.
  //  4.35-02: «도선이 뭐야»·«도선사란» 은 시각 질문이 아니라 뜻 질문이다 — 시각·작업 낱말이 없고 뜻을 묻는 꼴이면 도선 시각 갈래로 보내지 않는다(실측: 배 이름을 되물었다).
  const _pilotDefQ = /도선/.test(t) && !/접안|작업|출항|입항|몇\s*시|언제|시각|가능/.test(t) && /뭐야|뭐예요|뭐에요|뭐죠|뭐지|뭔데|무슨\s*뜻|(?:이란|란)\s*[?？!.~]*$/.test(t);
  //  4.40-01 (2차 시뮬 — 실입력 «몇시에 작업이 끝날거 같니?» 콘 10-04 · «KkAK 작업시간 몇시간 걸릴거같아?» 콘 10-15): 작업이 **끝나는**·**걸리는** 시간을 물은 말은 도선·작업개시 갈래가 아니다
  //    (종전엔 «몇 시에 작업» · «작업시간 몇» 이 걸려 «도선 예보가 아직 없습니다» 를 답하고 약한 답으로 모델에 넘어가 «남은 대수만» 답했다). 도선·접안·시작·개시가 들면 종전대로.
  const _endAsk = /끝|완료|마치|마쳐|마칠|마무리|종료|걸리|걸릴|걸려|걸린대/.test(t) && !/도선|파일럿|접안|시작|개시|예정/.test(t);
  if (!_pilotDefQ && !_endAsk && /도선|파일럿|접안|작업\s*(?:시작|개시|예정)|몇\s*시(?:부터|에)?\s*작업|작업\s*(?:시간|시각)\s*(?:이|은|는)?\s*(?:몇|언제|가능)|언제\s*작업/i.test(t)) {
    result.pilotQuery = true;
  }
  // TallyOne 1.21: 기상·출근 시각 — "몇 시에 일어나야 하지"는 **현재 시각 질문이 아니다**(오답 1786028593439).
  //   검수사 규칙: 출근 = 작업시작 40분 전, 준비+운전 1시간 → 기상 = 작업시작 2시간 전.
  //   ⚠ timeQuery보다 먼저 판정하고 timeQuery를 끈다 — "몇 시에"가 둘 다에 걸린다.
  if (/일어\s*나|일어날|일어남|깨워|깨우|기상\s*(?:시간|시각|몇|해야|하나)|몇\s*시\s*(?:에\s*)?(?:일어|기상)|알람|출근\s*(?:몇|시간|언제|해야)|몇\s*시(?:에|까지)?\s*출근/i.test(t) || (/몇\s*시에\s*나가/.test(t) && !/배|선박|출항|입항/.test(t))) {   // 3.60-05: «배 몇 시에 나가» 는 출항 질문(진단 M21)
    result.wakeQuery = true;
  }
  // 1.69-05: «몇 시에 들어와»는 **입항 질문이다** (검수사 신고 2026-08-14 — "HAYN 몇시에 들어와 → 답이 현재시간").
  //   "몇 시"가 timeQuery에 먼저 먹혀 현재 시각을 답했다. wakeQuery와 같은 순서 게이트 —
  //   timeQuery보다 먼저 판정하고 timeQuery를 끈다. 순수 시계 질문("지금 몇 시야")은 그대로 시계로.
  if (/몇\s*시\s*(?:에|쯤|경|께)?\s*(?:들어\s*[오와]|입항|접안|도착)/i.test(t)
      || /(?:들어\s*[오와][가-힣]*|입항|접안|도착)\s*(?:이|은|는|가|을|를)?\s*몇\s*시/i.test(t)) {
    result.schedQuery = true;
  }
  if (!result.etaQuery && !result.wakeQuery && !result.pilotQuery && !result.schedQuery && !(/몇\s*시\s*(?:판|자료|기준|버전)|어느\s*자료/.test(t) && /몇\s*대|대수|셌|세었|센\b|리퍼|위험물|양하|선적|피트/.test(t)) && /몇\s*시(?!간)|지금\s*시간|현재\s*시간|시간\s*알려|시간\s*좀|오늘\s*며칠|며칠이야|며칠인가|무슨\s*요일|오늘\s*날짜|날짜\s*알려|오늘\s*무슨\s*날/i.test(t)) result.timeQuery = true;   // TallyOne 1.18: 며칠인가·시간 좀 추가 · 1.69-05: schedQuery 게이트
  // V8.60: 맛집/식사 추천 — "점심 뭐 먹을까"·"저녁 먹으러 어디 가지"·"야식 추천" → 돌림판.
  //   ⚠ etaQuery("점심까지 끝나?")와 충돌 금지 — 끝/완료/까지 들어간 문장은 제외.
  // TallyOne 1.18: 출출·허기·요기·시켜먹 등 실제로 쓰는 말 추가 (검수사: 「출출한데 뭘 먹을까」 는 이미 됐다)
  if (!result.etaQuery && /뭐\s*먹|먹을\s*까|먹으러|먹으면|먹고\s*싶|맛집|식당\s*추천|배\s*고프|배고파|출출|허기|요기|끼니|메뉴\s*추천|시켜\s*먹|뭐\s*시킬|야식\s*추천|아침\s*추천|점심\s*추천|저녁\s*추천/i.test(t) && !/끝|완료|까지|남/.test(t) && !isPastEatOnly(t)) {   // 3.61-04: 지난 끼니를 물은 말은 돌림판이 아니다(SearchPanel 1379 화면 자동 이동까지 같이 막힌다)
    result.foodQuery = /야식|밤참|심야/.test(t) ? 'night'
      : /저녁|디너/.test(t) ? 'dinner'
      : /아침|조식/.test(t) ? 'breakfast'
      : /점심|런치/.test(t) ? 'lunch' : 'any';
  }
  // TallyOne 1.18: **말길 넓히기** (검수사 지시 2026-08-06 — "앱이 할 수 있는 건 다 해줄 수 있으면 됩니다.
  //   우산은 날씨를 물어본 거고"). 오답 실측: 「우산이 필요할까?」 가 unanswered 로 떨어졌다.
  //   앱은 날씨를 **이미 받고 있다**(평택 좌표·강수확률까지). 질문을 못 알아들었을 뿐이다.
  //   ⚠ '온도'는 넣지 않는다 — **리퍼 온도**와 충돌한다. '기온'만 쓴다.
  //   ⚠ 컨테이너 문맥(컨·베이·리퍼·양하·선적·실번호)이 있으면 날씨로 보지 않는다.
  const _cargoCtx = /컨테이너|컨번호|베이|리퍼|양하|선적|실\s*번호|씰|화물|본선/i.test(t);
  if (!_cargoCtx && (
        /날씨|기온|일기\s*예보|예보\s*어때/i.test(t) ||
        /우산|우비|장화|비옷/i.test(t) ||
        /비\s*(와|오나|올까|온대|와요|omen)/i.test(t) || /눈\s*(와|오나|올까|온대)/i.test(t) ||
        /젖을까|젖겠|맞을까/i.test(t) ||
        /(추|더)울까|(춥|덥)(?:나|니|다던|겠|어)/i.test(t) ||
        /바람\s*(어때|세|쎄|많이|불|강)/i.test(t) ||
        /습하|습한|후덥|무덥|찜통|쌀쌀|선선|포근/i.test(t) ||
        /옷\s*(?:차림|뭐)|겉옷|외투|점퍼\s*(?:필요|입)/i.test(t)
      )) result.weatherQuery = true;
  // V9.18: 선박 소개·이름 유래 — "이 배 뭐야", "선박 소개", "배 이름 뜻/유래", "무슨 배야"
  if (/이\s*배\s*(?:가|는)?\s*(뭐|무슨|어떤|소개)|선박\s*소개|배\s*소개|(?:배|선박)\s*이름\s*(?:뜻|유래|의미)|무슨\s*배|어떤\s*배(?:야|에요|예요|인가)/i.test(t)) result.shipIntroQuery = true;   // 2.57: «이 배가 뭐야»(조사) 허용 — 종전엔 놓쳐 뜻 갈래로 오판
  if (/입출항|입항|출항(?!지)|접안|배\s*언제|언제\s*들어[오와]|언제\s*나가/i.test(t) || /(?:배|선박)[^?]*몇\s*시에?\s*나가/.test(t)) result.schedQuery = true;   // 1.69-05: "언제 들어와"도 입항 질문
  // V7.93: 트윈 작업 가능 질문 — "20번 베이 트윈 가능해" / "트윈 무게 확인"
  if (/트윈/.test(t) && /가능|되나|되니|돼|될까|불가|체크|점검|확인|문제|무게/i.test(t)) result.twinCheckQuery = true;
  if (/(실\s*번호|씰|실)\s*(점검|검사|오류|확인|체크)|리스트\s*(점검|검사|확인|체크)|점검\s*(?:해|좀|줘|할까)/i.test(t)) result.sealAuditQuery = true;
  // 1.69-01: «N건» 후속이 실·씰·점검 문맥이면 실 점검 상세로 — "점검 필요 83건이 뭐야"(검수사 신고).
  if (!result.sealAuditQuery && hasCountFollowCtx && /실\s*번호|씰|(?:^|\s)실|점검/.test(t)) result.sealAuditQuery = true;
  // TallyOne 1.50: **"어디 갔어?"는 현재 위치가 아니라 경로를 묻는 말이다.**
  //   검수사 확정 2026-08-11 — *"특정 컨테이너가 여기에 있어야 하는데 어디로 갔지 하고 물으면
  //   어디 선적때 어떤 컨테이너로 바뀌어서 어디로 이동 시켰습니다 라고 알려 줘야 합니다."*
  //   ⚠ posQuery(현재 위치)보다 **먼저** 잡는다 — "어디 갔어"가 "어디"에 먹히면 옛 답이 나온다.
  // TallyOne 1.65: **"그 기능 어디서 하지?"는 컨테이너 질문이 아니라 기능 위치 질문이다.**
  //   검수사 지적 2026-08-13 — *"자연어가 설명만 했더라면 그 자리에서 해결할 일을 클로드에게 물었습니다."*
  //   실측: "컨테이너 위치 수정 어디서 하지?"가 posQuery 에 먹혀 **전 컨테이너 베이 분포표**를 답하고 있었다.
  //   ⚠ movePathQuery·posQuery 보다 **먼저** 잡고, 잡히면 그 둘을 끈다(아래 두 줄에 !howToQuery 가드도 같이 있다).
  //   ⚠ 단독 '어디'는 절대 안 잡는다 — "4777 어디" "엑스레이 어디" 는 종전대로 컨 조회다.
  //      동작 동사와 붙은 '어디서/어디에/어떻게' 만 받고, 컨번호(digits)가 잡히면 무조건 끈다.
  const _actV = '하|해|찾|눌|바꾸|바꿔|고치|고쳐|수정|등록|설정|지정|켜|끄|보|봐|뽑|만들|만드|쓰|써|넣|입력|적|치|찍|사용|확인|남기|남겨|올리|올려|지우|지워|불러|열|골라|고르|인쇄|출력|나와|나오|시작|가|저장|업로드';   // 4.37-02: 저장·업로드 (붙이·붙여는 넣지 않는다 — «DG 라벨 어디다 붙여» 는 현장 질문, 감사 A-3)
  const _strong = new RegExp(`도움말|사용법|사용\\s*방법|매뉴얼|대처\\s*(?:법|방법)|처리\\s*(?:법|방법)|조치\\s*(?:법|방법)|어떻게\\s*(?:대처|조치|처리|해야|하나|하지|하죠|할까)|무슨\\s*버튼|어느\\s*버튼|버튼\\s*(?:어디|어느)|(?:어디서|어디에서|어디에)\\s*(?:${_actV})|어떻게\\s*(?:${_actV})|보는\\s*법|하는\\s*법|쓰는\\s*법`);
  // 약한 신호("○○ 어디 있어")는 **컨테이너 조건이 하나도 없을 때만** 기능 질문으로 본다.
  //   "리퍼 어디 있어"는 컨 조회이고 "돌림판 어디 있어"는 기능 질문이다 — 가르는 것은 컨 조건의 유무다.
  //   1.66-03: 검수사 실측 — `플랜편집 기능어디에` 가 안 걸려 컨 2,727대가 나왔다.
  //   ① `어디에`·`어디` 로 **문장이 끝나는** 물음 ② `기능·메뉴·버튼·화면` 이 들어간 물음도 받는다.
  //   둘 다 컨 조건이 없을 때만이라 `4777 어디` 같은 조회는 그대로 간다.
  //   1.68: 뜻 질문("시프팅이 뭐야"·"VGM이 무슨 뜻")도 약한 신호로 받는다 — 용어집이 색인에 들어갔다.
  //     못 찾으면 generateHowToAnswer 가 null 을 돌려 종전 경로로 흘러가므로 오탐 피해가 없다.
  const _weak = /어디\s*있|어디\s*(?:냐|야|지|에요|인가)|어디\s*나(?:와|오)|어디에?\s*$|어디\s*(?:올리|올려|넣|등록|입력|저장|업로드)|어느\s*(?:화면|탭|메뉴)|어느\s*쪽|기능|메뉴|버튼|화면\s*(?:어디|어느)|(?:이|가|은|는)?\s*뭐(?:야|예요|에요|죠|지)\s*\??\s*$|무슨\s*뜻|뜻이?\s*뭐/;
  //   4.37-02(검수사 2026-10-19 16:56 «일조나 연태 예보는 어디다 올려야 하지?» — 미르가 엉뚱한 답): 입말 «어디다 올려»(= 어디에다)와
  //     조사 없는 «어디 올려/넣어» 는 약한 신호(컨 조건 없을 때만)로 받는다(아래 _weakPut). 항구·배 별명(«연태»)이 든 말은 느슨한 기능 관문(featureHelpLoose)이 받는다.
  //   ⚠ 1.66-03: 컨 조건뿐 아니라 **컨 관련 인텐트가 하나라도 켜져 있으면 약한 신호는 안 받는다.**
  //     실측 — `빈자리 어디` 가 기능 설명(「베이 분석」)에 뺏겼다. 그건 작업 질문이다.
  const _noContCond = !result.digits && !result.size && !result.fe && !result.type && result.temp === null
                  && result.bay == null && !result.pol && !result.pod && !result.zone
                  && !result.dgClass && !result.un
                  && !result.vacantQuery && !result.capacityQuery && !result.bayBreakdown
                  && !result.tierStackQuery && !result.progressQuery && !result.bottomQuery
                  && !result.topQuery && !result.weightSum && !result.dupL4Query
                  && !result.shiftingQuery && !result.tierPlaceCountQuery && !result.tierInContextQuery;
  const _noCond = _noContCond && !result.portAny;
  //  4.37-02: 항구 이름을 뺀 컨 조건 — 느슨한 기능 관문(featureHelpLoose)이 같은 판정을 쓴다(한 벌).
  //    항구를 빼는 까닭 — «일조나 연태 예보는 어디다 올려» 의 «연태» 가 항구(CNYAT)로 잡힌다. 배 별명이지 컨 조건이 아니다.
  result.contCond = !_noContCond;
  //  4.22-04 (감사 하 5 — 작업 시작 탭의 통합 검색 창을 뺀 판): «통합 검색 창이 없어졌어»·«버튼이 사라졌어» — 화면 요소가 없어졌다는 말도
  //    그 기능이 어디 갔느냐는 물음이다. 약한 신호와 같이 컨 조건이 없을 때만 받는다(별칭만으로는 기능 색인까지 못 갔다 — «못 배웠어요» 로 샜다).
  const _gone = /(?:검색\s*창|조회\s*창|입력\s*창|통합\s*검색|버튼|단추|메뉴|탭)\s*(?:이|가|은|는)?\s*(?:없어졌|사라졌|안\s*보(?:여|이))/;
  //   입말 «어디다(가)·어디에다 + 동사» 는 약한 신호다 — 컨 조건이 있으면(«FR 어디다 넣어» — FR 11대 — 베이 9…) 종전 자료 답(감사 A-1·A-3).
  //     동사 «가» 는 빼고 본다(«리퍼 어디다가 실어» 의 «가» 는 조사).
  const _weakPut = new RegExp(`어디(?:에)?다가?\\s*(?:${_actV.split('|').filter((v) => v !== '가').join('|')})`);
  if (!result.digits && (_strong.test(t) || ((_weak.test(t) || _weakPut.test(t) || _gone.test(t)) && _noCond))) {
    result.howToQuery = true;
  }
  // 1.69: **뜻 질문은 용어집이 먼저다.** "리퍼가 뭐예요"의 '리퍼'가 컨 조건으로 잡혀
  //   _noCond 가드에 막히고 컨 조회로 빠졌다(인계함 「소소한 한계」). 순수한 뜻 물음
  //   ("~가 뭐야"·"~ 무슨 뜻")이면 컨 조건이 있어도 용어집을 먼저 시도한다.
  //   못 찾으면 generateHowToAnswer 가 null 을 돌려 종전 컨 조회로 흘러가므로 오탐 피해가 없다.
  //   ⚠ 집계·진행 등 작업 인텐트가 이미 잡힌 문장("남은 거 뭐야")은 뜻 질문으로 보지 않는다.
  const _termQ = /무슨\s*뜻|뜻이?\s*(?:뭐|무엇)|(?:이|가)\s*뭐(?:야|예요|에요|죠|지|냐|니)\s*\??\s*$|(?:이|가)\s*무엇/;
  if (!result.digits && _termQ.test(t)
      && !result.isStat && !result.progressQuery && result.bay == null && !result.listQuery
      && !result.vacantQuery && !result.capacityQuery && !result.etaQuery && !result.weightSum) {
    result.termQuery = true;
    result.howToQuery = true;
  }
  // ⚠ howToQuery 여도 아래 둘을 **끄지 않는다.** 기능 색인에서 못 찾으면(null) 종전 경로가 답해야 하기 때문이다.
  //    순서만 SearchPanel 에서 howTo 를 먼저 시도하는 것으로 정한다.
  if (/어디\s*(?:로)?\s*(?:갔|간|감|옮|이동|보냈|치웠)|왜\s*(?:옮|이동|바뀌|바꿨)|경로|이동\s*(?:이력|기록|경로)|무빙|어떻게\s*(?:옮|이동)/i.test(t)) result.movePathQuery = true;
  if (/(?<!스)위치|어디(?!랑|와)|어딨|where/i.test(t)) result.posQuery = true;   // 2.59: «스위치 카고»의 위치 오탐 차단(자격 기출 채점 실측)
  // TallyOne 1.17: **끝 4자리 중복 조회** (검수사 오답 신고 2026-08-06 — "끝자리 4자리 중복인거 알려줘").
  //   종전엔 listQuery 하나로만 잡혀 '중복'을 못 읽고 전체를 나열했다.
  //   끝 4자리는 컨번호 조회의 기준이라, 겹치는 것이 있으면 반드시 짚어야 조회를 믿을 수 있다.
  //   listQuery 판정보다 **먼저** 본다 — "중복인 거 알려줘"의 '알려줘'가 목록 질문으로 먹히기 때문.
  if (/중복|겹치|겹쳐|같은\s*(?:번호|끝자리|끝\s*자리)|duplicate|dup\b/i.test(t)) result.dupL4Query = true;
  if (!result.howToQuery && /리스트|목록|(보여|알려)\s*(줘|주세요|달라|다오)|불러\s*줘|뽑아\s*(줘|줄|주)|(?:베이|갑판|홀드|데크|덱|로우|칸|자리).{0,12}뭐(가)?\s*(실려|실렸|들어\s*있|올라\s*가?\s*있)|list/i.test(t) && !(/뽑아\s*줄|뭐(가)?\s*(실려|실렸|들어)/.test(t) && (/몇\s*대|몇대/.test(t) || /[a-z]{4}\s*\d{6,7}/i.test(t)))) result.listQuery = true;   // 감사 하 — 컨번호·«몇 대» 가 있으면 넓힌 말로는 목록으로 안 바꾼다   // ★ 5.28-05: «베이 22 갑판 위에 뭐 실려 있어요?» · «뽑아줄래요» 는 목록(대수 요약만 하던 것)   // V7.91-02: 주세요·달라·불러줘 등 · 1.65: 기능 위치 질문("리스트 어디서 뽑아")은 제외

  // 전체 / 통계
  // V7.91-02: 일상 동의어 확장 — "전체"만 되고 "전부/다/모두"는 안 되던 것 (사용자 요청).
  //   단독 "다"는 토큰으로만 매칭(앞뒤 공백/문장 경계) — "남았다" 속 '다' 오인 방지.
  const allWords = /전체|전부|모두|몽땅|싹\s*다|죄다|도합|통틀어|합쳐서|합치면|다\s*해서|다\s*합(?:쳐|치)|(?:^|\s)다(?=\s|$|[?.!,])/;
  if (/컨테이너|container|all|총\s*개수|총\s*대수|총\s*몇/i.test(t) || allWords.test(t)) result.isAll = true;
  if (/몇\s*(개|대|건)|얼마나|몇\s*이나|개수|대수|수량|총\s*몇/i.test(t)) result.isStat = true;
  // TallyOne 1.27(검수사 신고 2026-08-08): 「시프팅이 몇 개야」가 인식조차 안 됐다.
  if (/시프팅|쉬프팅|시프트|쉬프트|재적|restow|shifting/i.test(t)) result.shiftingQuery = true;

  // 온도
  if (hasTempCtx) {
    let tempMatch = null;
    let m = t.match(/(?:영하|마이너스|minus)\s*(\d+(?:\.\d+)?)/);
    if (m) tempMatch = -parseFloat(m[1]);
    if (tempMatch === null) {
      m = t.match(/-\s*(\d+(?:\.\d+)?)\s*도?/);
      if (m) tempMatch = -parseFloat(m[1]);
    }
    if (tempMatch === null) {
      m = t.match(/(?:영상|플러스|plus)\s*(\d+(?:\.\d+)?)/);
      if (m) tempMatch = parseFloat(m[1]);
      else {
        m = t.match(/\+\s*(\d+(?:\.\d+)?)\s*도?/);
        if (m) tempMatch = parseFloat(m[1]);
      }
    }
    if (tempMatch === null) {
      m = t.match(/(\d+(?:\.\d+)?)\s*도/);
      if (m) tempMatch = parseFloat(m[1]);
    }
    if (tempMatch !== null && Number.isFinite(tempMatch)) {
      result.temp = tempMatch;
      if (!result.type) result.type = 'rf';
    }
  }

  //  ══ 2.40 미르 조작 (밝기·소리) ═══════════════════════════════════
  //    ⛔ 가장 중요한 것은 «거는 것»이 아니라 **«안 거는 것»**이다.
  //      컨 조회를 가로채면 현장이 멈춘다 — 업무 문맥이면 무조건 종전 답변으로 보낸다.
  {
    const RE_SCREEN  = /(화면|밝기|스크린|눈이?\s*아프|눈\s*피로|침침|캄캄)/;
    const RE_UP      = /(밝게|밝혀|환하게|더\s*밝|밝은\s*쪽)/;
    const RE_DOWN    = /(어둡게|어둡혀|눈부(시|셔|신)|너무\s*밝|원래대로|기본으로)/;
    const RE_MAX     = /(제일|가장|최대|끝까지)/;
    const RE_MIN     = /(제일|가장|최소|원래대로|기본)/;
    const RE_SOUND   = /(소리|볼륨|음량|목소리|조용히|말\s*하지\s*마)/;
    const RE_SND_UP  = /(크게|키워|올려|높여)/;
    const RE_SND_DN  = /(작게|줄여|낮춰|조용)/;
    const RE_SND_OFF = /(꺼|끄|음소거|조용히\s*해|말\s*하지\s*마)/;
    //  업무 낱말 — 이게 있으면 조작이 아니다. «밝은 색 컨테이너»·«봉인자 어떻게 등록해» 같은 말을 지킨다.
    const RE_WORK = /\d{4}|컨테이너|리퍼|엑스레이|x-?ray|베이|양하|선적|트윈|씰|실번호|봉인|어디서\s*(하|보)|어떻게\s*(하|해)/i;
    /*  ★ 2.41-01: «화면» 이라는 낱말 하나로는 조작이 아니다 — **밝기를 어떻게 하라는 의도**가 있어야 한다.
        2.40 은 업무 게이트를 hasScreen 으로 껐다. 그래서 「베이 화면 어디야」·「홈 화면으로 어떻게 가」·
        「수석 화면 볼 수 있어?」 같은 **매뉴얼 질문이 전부 밝기 되묻기로 덮였다.**
        덮인다는 말 그대로다 — GlobalSearchPage 의 localAnswer 는 devAnswer 가 먼저라 매뉴얼 답을 가리고,
        _mirDontKnow 도 deviceCmd 가 있으면 false 라 **무응답 신고조차 안 나간다**(조용히 틀린 답 = 3금지-③).
        ⇒ 의도어(밝게/어둡게/호소)를 조작의 입장권으로 삼는다. */
    const RE_BR_CRY = /(어두운|어두워|어둡다|어둡네|어둡습|침침|캄캄|안\s*보여|눈부(시|셔|신))/;
    //  ⚠ 활용형까지 받는다 — `아프` 로만 잡으면 **«눈이 아파»·«눈이 아픈데» 를 놓친다**(2.40 부터 있던 구멍).
    //    2.40 은 hasScreen 폴백이 우연히 「화면 때문에 눈이 아파」를 받아 줘 가려져 있었다.
    const RE_EYE    = /(눈이?\s*(아프|아파|아퍼|아픈)|눈이?\s*(피로|시려|시린|뻑뻑))/;
    /*  ★ 4.23 글자 두 모드 — «글자 크게»·«글씨가 작아 안 보여»·«글자 보통으로». **«글자/글씨» 낱말 + 크기 의도**가 같이 있어야 조작이다.
        «글자 크기 어떻게 바꿔» 같은 방법 질문(어떻게 해)·업무 낱말이 섞이면 조작이 아니다 — 매뉴얼(기능 색인)이 답한다.
        ⚠ 타이핑 중에도 판정이 돈다 — «글자 작» 처럼 반쯤 친 말은 어느 쪽에도 안 걸린다(작게 = 보통, 작아·작다 = 호소라 크게). */
    /*  ★ 4.23 2차(감사 반례) —
          ① 질문은 조작이 아니다 — «기본 글자 크기가 뭐야» 가 글자를 바꿨다. 질문어(뭐야·뭐지·인가요·몇·어떻게·어디·얼마)가 있으면 매뉴얼이 답한다.
          ② 인쇄물(인쇄·출력·프린트·덱플랜·카고플랜·종이·PDF·엑셀)은 글자 모드와 무관하다 — 바꾸지 않고 «무관합니다» 라고 답한다(print).
             «인쇄 글자 작아» 에 «바꿨어요» 는 거짓 안내였다.
          ③ 컨번호·마킹처럼 **실물에 적힌 글자**가 안 보이는 말은 화면 글자가 아니다 — «컨번호 글자 안 보여».
          ④ «X 말고 Y» 는 뒤 것이 뜻이고, 뜻 낱말이 여럿이면 **마지막 것**이 뜻이다 — «글자 작게 말고 크게» 는 크게(종전 보통).
          ⑤ 밝기·소리와 같이 시키면 둘 다 한다 — «소리 크게 글자도 크게» · «화면 밝게 하고 글자 크게»(종전 글자만).
             글자 마디(«글자…크게»)를 떼어 낸 나머지로 아래 밝기·소리 판정을 다시 본다. 글자 마디는 조작이 아니어도 떼어 낸다
             («글자 원래대로 하는 법 뭐야» 의 «원래대로» 가 밝기를 바꾸지 않게). */
    const RE_TEXT  = /(글자|글씨|폰트|활자)/;
    const RE_TX_ANY = /(작게|줄여|보통|원래대로|기본|크게|키워|확대|더\s*크|잘\s*안\s*보|안\s*보|작아|작다|작네)/g;
    const RE_TX_DNW = /^(작게|줄여|보통|원래대로|기본)$/;
    const RE_TX_Q   = /(뭐야|뭐지|뭔가|뭐예요|뭐에요|뭡니까|무엇|무슨|인가요|인가\s*[?？]|몇|어떻게|어디|얼마)/;
    const RE_TX_PRINT = /(인쇄|출력|프린트|덱\s*플랜|카고\s*플랜|디스차(?:징|지)\s*플랜|스토우지?\s*플랜|DISCHARGING\s*PLAN|STOWAGE\s*(?:PLAN|INSTRUCTION)|종이|pdf|엑셀)/i;   // 4.88-01 카스피 말도
    const RE_TX_REAL  = /(컨\s*번호|컨번|번호판|마킹|도색|페인트|레터링|라벨|스티커)/;
    let txCmd = null;
    let tDev = t;   // 밝기·소리 판정에 쓸 말 — 글자 마디를 뗀 것
    const mTx = RE_TEXT.exec(t);
    if (mTx) {
      const neg = /(말고|아니고|아니라)/.exec(t);
      const hits = [...t.matchAll(RE_TX_ANY)];
      //  글자 마디 — 글자 낱말부터 그 뒤 첫 뜻 낱말까지(«말고» 가 있으면 마지막 뜻 낱말까지). 뒤에 없으면 앞의 마지막 뜻 낱말부터 글자 낱말까지.
      const after = hits.filter((h) => h.index > mTx.index);
      const before = hits.filter((h) => h.index < mTx.index);
      let a = mTx.index, b = mTx.index + mTx[0].length;
      if (after.length) {
        //  붙어 이어진 뜻 낱말까지 한 마디 — «글자가 작아서 안 보여» 의 «안 보여» 가 밝기 호소로 새지 않게(사이가 3자 이하 · 소리/화면 낱말 없음)
        let end = neg ? after[after.length - 1] : after[0];
        if (!neg) {
          for (let i = 1; i < after.length; i++) {
            const gap = t.slice(after[i - 1].index + after[i - 1][0].length, after[i].index);
            if (gap.length <= 3 && !RE_SOUND.test(gap) && !RE_SCREEN.test(gap)) end = after[i]; else break;
          }
        }
        b = end.index + end[0].length;
      }
      else if (before.length) { a = before[before.length - 1].index; }
      tDev = t.slice(0, a) + ' ' + t.slice(b);
      //  글자의 뜻은 **글자 마디 안**의 마지막 뜻 낱말(«말고» 뒤) — «글자 크게 하고 소리 줄여» 의 «줄여» 는 소리 몫이다
      const clause = t.slice(a, b);
      const negC = /(말고|아니고|아니라)/.exec(clause);
      const last = [...(negC ? clause.slice(negC.index + negC[0].length) : clause).matchAll(RE_TX_ANY)].pop();
      if (last && !RE_WORK.test(t) && !RE_TX_Q.test(t) && !RE_TX_REAL.test(t)) {
        txCmd = RE_TX_PRINT.test(t) ? { kind: 'text', print: true } : { kind: 'text', to: RE_TX_DNW.test(last[1].replace(/\s+/g, '')) ? 1 : 2 };
      }
    }
    //  아래 밝기·소리 판정은 글자 마디를 뗀 말(tDev)로 — 글자 낱말이 없으면 tDev === t 라 종전과 같다
    const hasScreen = RE_SCREEN.test(tDev);
    const hasSound = RE_SOUND.test(tDev);
    const brIntent  = RE_UP.test(tDev) || RE_DOWN.test(tDev) || RE_BR_CRY.test(tDev) || RE_EYE.test(tDev);
    let devCmd = null;
    if (RE_WORK.test(tDev) && !brIntent && !hasSound) {
      /* 업무 문맥 — 조작으로 보지 않는다 */
    } else if (hasSound) {
      if (RE_SND_OFF.test(tDev)) devCmd = { kind: 'volume', to: 'off' };
      else if (RE_SND_UP.test(tDev)) devCmd = { kind: 'volume', dir: +1 };
      else if (RE_SND_DN.test(tDev)) devCmd = { kind: 'volume', dir: -1 };
    } else if (RE_UP.test(tDev) && (hasScreen || !RE_WORK.test(tDev))) {
      devCmd = RE_MAX.test(tDev) ? { kind: 'bright', to: 4 } : { kind: 'bright', dir: +1 };
    } else if (RE_DOWN.test(tDev) && (hasScreen || !RE_WORK.test(tDev))) {
      devCmd = RE_MIN.test(tDev) ? { kind: 'bright', to: 1 } : { kind: 'bright', dir: -1 };
    } else if (hasScreen && RE_BR_CRY.test(tDev)) {
      //  검수사 원문이 이 형태다 — *«미르야 화면이 어두운데?»*. 되묻지 말고 한 단계 올린다.
      //  ⚠ 2.40-01: 여기를 «어두» 로 넓게 잡으면 안 된다 — 검수사가 「화면 어둡게」를 **치는 도중**
      //    「화면 어두」 에서 걸려 **반대로 밝아진다.** 서술형(어두운·어두워)만 받고 명령형은 위 RE_DOWN 이 받는다.
      devCmd = { kind: 'bright', dir: +1 };
    } else if (RE_EYE.test(tDev)) {
      //  ⚠ «눈이 아프다»는 **어두워서인지 눈부셔서인지 모른다.** 지어내지 말고 되묻는다(2-0-D).
      //  ⛔ 2.41-01: 여기에 hasScreen 을 다시 넣지 마라 — 「화면」이 든 매뉴얼 질문이 통째로 여기로 샌다.
      devCmd = { kind: 'bright', ask: true };
    }
    //  4.23 2차 ⑤: 글자 + 밝기·소리를 같이 시키면 둘 다(utils.runDeviceCmd 가 차례로 하고 답을 이어 말한다)
    result.deviceCmd = (txCmd && devCmd) ? { kind: 'multi', cmds: [devCmd, txCmd] } : (txCmd || devCmd);
  }

  //  ══ 2.41 미르 — 선박 연락처(이메일) ═══════════════════════════════
  //    검수사 원문 — «우리는 선박에 자료를 주고 확답을 받아야 합니다»(본선 일항사와 메일로 컨펌) ·
  //    «수석이 PCSZ 이메일이 뭐지 물으면 답만 해주면 됩니다»(미르는 답만, 발송·추적은 범위 밖) ·
  //    «어떤이유로든 연관이 있으니까 그 주소가 있을것이니까»(본선 아닌 연락처도 버리지 않는다).
  //    ⛔ 업무 질문 가로채기 0 — "이메일/메일주소"가 뚜렷하지 않으면 절대 안 건드린다.
  {
    const RE_CONTACT_STRONG = /(이메일|메일\s?주소|email)/i;
    const RE_ONBOARD = /(본선|일항사|선장)/;
    //  업무 낱말 — 있으면(수치·컨/리퍼/베이/양하/선적 등) 연락처 조회로 보지 않는다. 2.40 RE_WORK와 같은 목적.
    const RE_CONTACT_GATE = /\d{4}|컨테이너|리퍼|엑스레이|x-?ray|베이|양하|선적|트윈|씰|실번호|봉인/i;
    const hasContactStrong = RE_CONTACT_STRONG.test(t);
    const hasOnboardWord = RE_ONBOARD.test(t);
    //  "본선 메일"처럼 "이메일/메일주소"가 아닌 낱말 "메일"만 있는 경우(온보드 낱말과 붙었을 때만 받는다).
    const hasBareMail = !hasContactStrong && /메일/.test(t);
    if ((hasContactStrong || (hasOnboardWord && hasBareMail)) && !RE_CONTACT_GATE.test(t)) {
      const onboardOnly = hasOnboardWord;
      //  트리거·잡동사를 걷어내고 남는 토큰을 선박 코드/풀네임 후보로 — 최종 판정(voyages 대조)은 화면(shipCtx)이 한다.
      const cand = t
        .replace(RE_CONTACT_STRONG, ' ')
        .replace(RE_ONBOARD, ' ')
        .replace(/메일/g, ' ')
        .replace(/이\s*배|찾기|찾아\s*줘?|찾아|알려\s*줘?|알려|가르쳐\s*줘?|가르쳐|주소|뭐(?:야|지|예요|에요|길래)?|좀|줘|해\s*줘?|무엇|인가요?|일까요?|일까|있(?:어|나|니)|보내\s*줘?|보내|줄래/g, ' ')
        .replace(/[?!.,]/g, ' ')
        .trim()
        .replace(/\s+/g, ' ');
      result.contactQuery = { code: cand ? cand.toUpperCase() : null, onboardOnly };
    }
  }

  // ★★★ 2.57: 갈래 판정 한 벌 — «무엇을 묻는가»를 마지막에 가린다 (검수사 확정 화법 규칙 2
  //   «묻는 것에 답한다» — 같은 낱말이라도 ~이 뭐야/이란 = 뜻, 어디 = 위치, 몇 대 = 개수).
  //   왜 여기냐 — 152~430 의 인텐트가 전부 확정된 뒤라야 «이미 잡힌 업무 인텐트»를 다 볼 수 있다.
  //   종전 _weak(1.68)·_termQ(1.69) 가드가 dupL4Query(:420)·shiftingQuery(:430)·listQuery(:421)·isStat(:428)
  //   **선언 전에** 검사해 한 번도 작동한 적 없던 자리다(2.57 전수 조사 실측).
  //   ⚠ 갈래는 def(뜻) 하나만 새로 가린다 — 위치·개수·목록은 posQuery·isStat·listQuery 가 이미 그 역할이다.
  {
    //  뜻 어미 — «이란?» 은 지금까지 nlSearch 어디에도 없었다(mirKnowledge 게이트에만 있어 화면 따라 갈렸다).
    const _defTail = /(?:이|가)?\s*(?:뭐야|뭐예요|뭐에요|뭐죠|뭐지|뭐냐|뭐니|뭔데|뭐임)\s*\?*\s*$|(?:이란|란)\s*\?*\s*$|무슨\s*뜻|뜻\s*이?\s*(?:뭐|무엇)|무슨\s*말|(?:이|가)\s*무엇|(?:홀수|짝수)\s*(?:야|이야|인가요?|예요)|몇\s*(?:인치|센티|cm|미터)|(?:종류|부위|명칭)(?:\s*(?:이름|명칭))?\s*(?:이|가|은|는)?\s*(?:뭐|무엇|알려|있)|기준\s*(?:이|가)?\s*(?:야|이야|예요|뭐|인가)|색(?:깔)?(?:으로|로)?[^]{0,8}(?:구분|알\s*수|뭐)|타레[^]{0,8}몇\s*(?:키로|킬로|kg|톤)|몇\s*도\s*(?:가|이)?\s*기준|뭘\s*(?:보|봐)|무엇을\s*(?:보|봐)|(?:포인트|항목|체크\s*리스트)\s*(?:가|는|를|좀)?\s*(?:뭐|알려|있)/;   // 2.59: 홀짝·단위 · 2.60: 지식 신호(종류·부위·기준·라벨 색·타레 몇 키로) — 검수사 «클로드의 지식으로 넣어준게 무엇이» 후속: 지식을 부어도 어미가 못 받으면 없는 것과 같다
    //  업무 인텐트가 이미 잡혔으면 뜻이 아니다 — «남은 거 뭐야»(진행)·«83건이 뭐야»(후속)·«중복이 뭐야»(중복 조회)
    //  «빈자리가 뭐야»(빈자리) 류가 뜻으로 오판되면 기존 기능을 뺏는다(가로채기 0 이 최우선).
    //  ★ 2.58: dmgQuery 는 뺐다 — «씰 파손이 뭐야»·«웻 데미지가 뭐야»·«데미지가 뭐야»는 뜻이 정답인데
    //    /데미지|파손|손상/ 한 낱말 판정이 전부 이력 조회로 끌고 갔다(검수사 실측 — 초보티 목록 1번).
    //    이력을 정말 물을 때(«데미지 이력·기록·보여줘»)만 조회가 이긴다.
    const _histWord = /이력|내역|기록|보여|목록|건\s|사진/.test(t);
    //  ★ 2.59: isAll 도 뺐다 — «리퍼 컨테이너가 뭐야»·«컨테이너에 물이…» 의 «컨테이너» 가 isAll 로
    //    오판돼 뜻을 막았다(자격 기출 채점 실측). «전체 보여줘/몇 대» 는 listQuery·isStat 이 지킨다.
    const _busy = !!(result.digits || result.bay || hasCountFollowCtx || result.isStat
      || result.progressQuery || result.vacantQuery || result.capacityQuery || result.etaQuery
      || result.weightSum || (result.listQuery && !/종류|부위|명칭|포인트|항목|체크|검수|절차|과정|자재|흐름/.test(t)) || result.bayDistQuery   /* 2.60: «종류 알려줘»의 «알려줘»가 listQuery 를 켜 지식 답을 막았다 — 종류·부위·명칭이 있으면 지식 질문이다(«FR 목록»엔 이 낱말이 없어 목록 유지) */
      || result.bayBreakdown || result.tierStackQuery || result.tierPlaceCountQuery || result.tierInContextQuery
      || result.bottomQuery || result.topQuery || result.dupL4Query || result.sealAuditQuery
      || result.customsReportQuery || result.briefingQuery || result.handoverQuery || result.carrierQuery
      || result.twinCheckQuery || result.movePathQuery || result.contactQuery || result.schedQuery
      || result.timeQuery || result.wakeQuery || result.pilotQuery || result.foodQuery || result.weatherQuery || result.yardQuery   // 3.69: 야드 질문은 자료 답
      || result.introQuery || result.shipIntroQuery || (result.dmgQuery && _histWord) || result.luggQuery || result.urgentQuery
      || result.mirHello || result.deviceCmd);
    //  ⚠ shiftingQuery·mode·type 은 일부러 안 막는다 — «시프팅이 뭐야»·«양하가 뭐야»·«FR이 뭐야»는 뜻이 정답
    //    (검수사 실측 신고가 정확히 «FR이 뭐야 하니 위치를 알려준다» 였다).
    //  ★ 2.58: «어떻게(방법)» 갈래 — 검수사 실측 «물이 새는데 데미지 어떻게 잡아야 해» 에 세 화면이
    //    제각각(전체 이력·이 항차 사진·없음)으로 답했다. 방법을 물으면 방법이 답이다 — 실무 지식(원장) →
    //    기능 방법(매뉴얼) 순서로 본체 한 벌이 답하고, 못 찾으면 종전 경로로 흘려보낸다(조회 기능 안 막음).
    const _howTail = /어떻게|어떡|어찌|무슨\s*방법|방법(?:이|을|은|으로|좀)?(?:\s|\?|$)|절차|과정|(?:읽|보|하)는\s*법|도\s*(?:돼|되나|될까)(?:요)?\s*\?*\s*$|언제\s*(?:해|하는|봐|보는)/;   // 2.59: «셀 넘버 읽는 법» 류 · 2.60-01: 허가 질문(«40 위에 20 올려도 돼») — 물리 규칙·판단 답이 how 몫. bay 붙은 «커버 열어도 돼»는 _howBusy(bay)가 지켜 종전 경로(mirEyes 단계·제동) 유지
    //  ⚠ isAll 은 넣지 않는다 — «컨테이너에 물이 새는데…» 의 «컨테이너» 가 isAll 로 오판돼
    //    방법 갈래를 막았다(검수사 실측 문장 그대로). «전체 어떻게 봐» 도 방법 답이 자연스럽다.
    //  ⚠ listQuery 도 뺐다 — «셀 넘버 읽는 법 알려줘» 의 «알려줘» 가 목록 판정을 켜 방법을 막았다.
    //    «FR 목록» 류는 how 어미가 없어 그대로 목록으로 간다(시험 ②가 지킨다).
    const _howBusy = !!(result.digits || result.bay || hasCountFollowCtx || result.isStat
      || result.posQuery || result.bayDistQuery || result.progressQuery
      || result.contactQuery || result.schedQuery || result.timeQuery || result.mirHello || result.deviceCmd);
    result.asking = (!_busy && _defTail.test(t)) ? 'def'
      : ((!_howBusy && _howTail.test(t)) ? 'how' : null);
  }

  //  ★ 3.0 미르 자체 학습 (검수사 «한번 답 못한 걸 다음에는 반복 안 하게») — **못 알아듣는 말일 때만** 배운 사전으로
  //    되써서 한 번 더 읽는다. 알아듣는 말은 한 글자도 안 건드린다(폴백). 되쓴 결과도 못 알아들으면 원문 결과를 돌려준다.
  //    실측 — «MCSC 카고플랜»(못 알아들음) → «MCSC 양하 카고플랜»(답함)이 세 번 반복됐다(activity_log 08-29).
  //  ★ 3.8: 사람·호기 답은 **한 갈래**다 — 위(디지트·진행)뿐 아니라 아래에서 켜진 위치(«어디까지»)·통계(«몇 개»)·소개(«누구야»)·갱 배분 갈래도 끈다.
  //    안 끄면 «1호기 누구야» 가 미르 자기소개로, «이인철 어디까지 했어» 가 위치·브리핑으로 샌다(감사 실측 — 항차 화면 브리핑).
  if (result.crewQuery || result.crewSet) {
    result.posQuery = false; result.isStat = false; result.introQuery = false; result.briefingQuery = false; result.etaQuery = false; result.progressQuery = null; result.digits = null;
    result.gangQuery = null;
  }
  //  ★ 3.41 미르 창구 15건 (검수사 «어떤 질문이 들어 올지는 저도 모릅니다 … 적당한 답을») —
  //    개체 창구는 «끝네자리 + 무엇을 묻는지», 항차 창구는 끝네자리 없이 사실을 묻는 말. 답은 mir.js([mirFacts] 절) 가 낸다.
  //    ⚠ 기존 갈래를 끄지 않는다 — 여기서 정한 것은 mirAnswer 가 **본체보다 먼저** 볼 뿐이다.
  if (result.digits && !result.crewQuery && !result.crewSet) {
    const _A = [
      [/온도|몇\s*도|영하|영상|리퍼\s*(?:온도|세팅|실측)|세팅/, 'temp'],
      [/실\s*번호|실번|씰|seal|커트/i, 'seal'],
      [/중량|무게|몇\s*(?:kg|키로|킬로|톤)|vgm/i, 'weight'],
      [/다음\s*(?:항|양하항|기항)|환적|최종\s*(?:목적|양하)|목적지|어디\s*(?:가|로\s*가)|행\s*(?:이야|인가|이니)?$/, 'route'],
      [/비\s*엘|b\s*\/?\s*l\b|송하인|화주|shipper|품명/i, 'bl'],
      [/치수|규격\s*초과|oog|오버|튀어|돌출/i, 'dims'],
      [/x\s*-?\s*ray|엑스\s*레이|검사\s*대상|세관\s*검사/i, 'xray'],
      [/보류|수화물|완료\s*(?:했|됐|됨|이야|야|인가)|끝났|상태|특수\s*제작|제작\s*컨|창고|긴급|양하야|선적이야|양하\s*(?:인가|이야|야)|선적\s*(?:인가|이야)/, 'status'],
      [/규격|사이즈|몇\s*피트|피트야|풀이야|엠티야|풀\s*인가|엠티\s*인가|뭔\s*컨|무슨\s*컨/, 'spec'],
    ];
    for (const [re, k] of _A) { if (re.test(t)) { result.entityAttr = k; break; } }
  }
  //  ⚠ «마감텔리 어디서 만들어»·«엠티실 어디서 등록해»는 기능 위치 질문(howTo)이다 — 창구가 가로채면 안 된다(감사 지적).
  if (!result.digits && !result.crewQuery && !result.crewSet && !result.deviceCmd && !result.asking && !result.howToQuery) {
    const _F = [
      [/마감\s*텔리|마감\s*수치|텔리\s*수치|파이널\s*(?:텔리|워크)|마감\s*집계/i, 'tally'],
      [/해치\s*커버|해치|커버\s*(?:열|닫|상태|몇)/, 'hatch'],
      [/현측|우현|좌현|접안\s*(?:방향|쪽|현)|어느\s*쪽\s*(?:접안|으로\s*붙)/, 'berthSide'],
      [/(?:몇\s*시|언제|시각|시간).{0,8}(?:시작했|시작됐|끝났|종료했|종료됐|마쳤|완료됐|완료했)|(?:시작했|끝났|종료했|마쳤|완료됐).{0,4}(?:몇\s*시|언제|시각)|(?:실제|실적)\s*(?:시작|종료|끝)\s*(?:시각|시간)?/, 'workTimes'],
      [/규격\s*초과|oog\s*(?:치수|몇|있|목록|리스트)|오버\s*(?:사이즈|치수|하이|와이드)|치수/i, 'oog'],
      [/엠티\s*실|엠티실|e\s*-?\s*seal|이씰/i, 'eseal'],
      [/특수\s*제작|제작\s*컨|마크\s*콘|32\s*ft|34\s*ft|32\s*피트|34\s*피트/i, 'mkcon'],
      [/임시\s*창고|창고/, 'storage'],
      [/커트\s*씰|커트씰|컷\s*씰|봉인자|(?:x\s*-?\s*ray|엑스\s*레이)\s*(?:실|씰)\s*(?:점검|확인|중복|문제|이상|번호|목록|기록)/i, 'cutSeal'],   // 4.88: «X-RAY 실 점검·중복» 도 커트씰 창구(xraySealCheckOf 한 벌)
      [/보류/, 'held'],
      [/수화물\s*(?:확인|확정|체크)/, 'lugg'],
      [/환적|다음\s*(?:양하)?항|최종\s*목적/, 'transship'],
    ];
    for (const [re, k] of _F) { if (re.test(t)) { result.factQuery = k; break; } }
  }
  if (!_mirDepth && !result.mirHello && !result.deviceCmd && !result.asking && !hasAnyCondition(result)) {
    const _rw = mirRewrite(text);
    if (_rw && _rw !== String(text)) {
      _mirDepth = 1;
      let r2 = null;
      try { r2 = parseNaturalQuery(_rw, opt); } finally { _mirDepth = 0; }
      //  ★ 5.14 — 모델이 스스로 배운 별칭(auto)으로 되쓴 말이 «기록을 남기는 말»이면 되쓰지 않는다(그 말은 사람이 그대로 말해야 적는다).
      if (r2 && isWriteParse(r2) && mirRewriteIsAuto(text)) { /* 되쓰지 않음 */ }
      else if (r2 && (r2.asking || r2.mirHello || r2.deviceCmd || hasAnyCondition(r2))) { r2._learnedFrom = String(text); r2._raw0 = String(text); return r2; }
    }
    const _def = mirLearnedDef(text);
    if (_def) { result.asking = 'def'; result._learnedDef = _def; }
  }
  return result;
}
let _mirDepth = 0;   // 되쓰기 재귀 가드(A→B, B→A)

// ─── 필터 적용 ───
export function applyNLFilter(containers, parsed) {
  let r = containers;
  if (parsed.digits) {
    const d = parsed.digits;
    r = r.filter(c => {
      const last4 = c.l4 || c.cn?.slice(-4) || '';
      if (d.length === 4) return last4 === d;
      return last4.endsWith(d);
    });
  }
  if (parsed.size === '20') r = r.filter(c => /^2[25]/.test(c.iso || '') || (isoToLabel(c.iso) || '').startsWith('20'));
  else if (parsed.size === '40') r = r.filter(c => /^4/.test(c.iso || '') || (isoToLabel(c.iso) || '').startsWith('40'));
  // V7.53 fix: ISO '45xx'는 45피트가 아니라 40ft 하이큐브(첫자리 4=40ft, 둘째 5=9'6").
  //   진짜 45피트는 L5xx (cargoPlanCore 주석: 45GP→40HC, L5G1→45HC). label 기준이 정답.
  else if (parsed.size === '45') r = r.filter(c => (/^L5/i.test(c.iso || '') && isLen45Iso(c.iso)) || (isoToLabel(c.iso) || '').startsWith('45'));   // 4.25-01: L5U0(오픈탑)은 40피트(utils.isLen45Iso) — 40·45 에 겹쳐 세지 않는다
  if (parsed.fe) r = r.filter(c => c.fe === parsed.fe);
  if (parsed.type === 'rf') {
    // 1.86 (검수사 확정): «리퍼» = 풀이 기본 — 엠티는 «리퍼 엠티»로 물을 때만. 전면에 엠티가 섞이면 헷갈린다.
    //  ★ 4.15 (검수사 2026-10-09 §7.8-⑪ «리퍼 몇대라는 질문은 풀을 이야기 한것»): 풀 리퍼 한 벌(utils.isFullReefer) — 리퍼드라이·제작컨도 세지 않는다.
    r = r.filter(c => (parsed.fe === 'E' ? isEmptyReefer(c) : isFullReefer(c)));   // 3.60-10: 리퍼 판정 한 벌 · 4.15-01: «리퍼 엠티» 는 엠티 리퍼 한 벌(isEmptyReefer)
  } else if (parsed.type === 'dg') r = r.filter(c => c.dg);
  else if (parsed.type === 'xray') r = r.filter(c => c._xray);
  else if (parsed.type === 'lolo') r = r.filter(c => c.lolo);       // V9.56: 갠트리(落地) 분
  else if (parsed.type === 'dbl') r = r.filter(c => c.dbl);         // V9.56: 双背(2단)
  else if (parsed.type === 'tk') r = r.filter(c => c.tk || /TK$/.test(isoToLabel(c.iso) || ''));
  else if (parsed.type === 'fr') r = r.filter(c => c.fr || /FR$/.test(isoToLabel(c.iso) || ''));
  else if (parsed.type === 'ot') r = r.filter(c => c.ot || /OT$/.test(isoToLabel(c.iso) || ''));
  else if (parsed.type === 'oog') r = r.filter(c => c.oog || c.fr || c.ot);

  if (parsed.bayTrio && parsed.bayTrio.length) {
    const set = new Set(parsed.bayTrio.map(b => normalizeBay(b)));
    r = r.filter(c => set.has(normalizeBay(c.bay)));   // V8.03-01: 짝수 홀드/데크 = 트리오 전체
  } else if (parsed.bay) {
    r = r.filter(c => normalizeBay(c.bay) === parsed.bay);
  }

  const portMatch = (cVal, code) => {
    if (!cVal || !code) return false;
    const v = String(cVal).toUpperCase();
    const k = String(code).toUpperCase();
    if (v === k) return true;
    if (k.length === 3) return v.endsWith(k);
    if (k.length === 5) return v === k || v.endsWith(k.slice(-3));
    return false;
  };
  if (parsed.pol) r = r.filter(c => portMatch(c.pol, parsed.pol));
  if (parsed.pod) r = r.filter(c => portMatch(c.pod, parsed.pod));
  if (parsed.portAny) r = r.filter(c => portMatch(c.pol, parsed.portAny) || portMatch(c.pod, parsed.portAny));

  if (parsed.zone === 'deck') r = r.filter(c => parseInt(c.tier, 10) >= 80);
  else if (parsed.zone === 'hold') r = r.filter(c => {
    const t = parseInt(c.tier, 10);
    return !isNaN(t) && t < 80;
  });

  if (parsed.dgClass) r = r.filter(c => c.dg && String(c.dgc || '').startsWith(parsed.dgClass));
  if (parsed.un) r = r.filter(c => c.dg && String(c.un || '') === parsed.un);
  if (parsed.mode) r = r.filter(c => c._mode === parsed.mode);

  if (parsed.weightMin !== null) r = r.filter(c => (parseInt(c.wt, 10) || 0) >= parsed.weightMin);
  if (parsed.weightMax !== null) r = r.filter(c => (parseInt(c.wt, 10) || 0) <= parsed.weightMax);

  // M3.3 진행 상황
  if (parsed.progressQuery === 'done') r = r.filter(c => !!c._comp);
  else if (parsed.progressQuery === 'pending') r = r.filter(c => !c._comp);

  // M3.3 바닥/꼭대기
  if (parsed.bottomQuery || parsed.topQuery) {
    const groupMap = {};
    r.forEach(c => {
      if (!c.bay || !c.row || !c.tier) return;
      const tn = parseInt(c.tier, 10);
      if (isNaN(tn)) return;
      const zone = tn >= 80 ? 'deck' : 'hold';
      const key = `${normalizeBay(c.bay)}-${c.row}-${zone}`;
      if (!groupMap[key]) groupMap[key] = { min: tn, max: tn };
      else {
        if (tn < groupMap[key].min) groupMap[key].min = tn;
        if (tn > groupMap[key].max) groupMap[key].max = tn;
      }
    });
    if (parsed.bottomQuery) {
      r = r.filter(c => {
        const tn = parseInt(c.tier, 10);
        if (isNaN(tn)) return false;
        const zone = tn >= 80 ? 'deck' : 'hold';
        return groupMap[`${normalizeBay(c.bay)}-${c.row}-${zone}`]?.min === tn;
      });
    } else if (parsed.topQuery) {
      r = r.filter(c => {
        const tn = parseInt(c.tier, 10);
        if (isNaN(tn)) return false;
        const zone = tn >= 80 ? 'deck' : 'hold';
        return groupMap[`${normalizeBay(c.bay)}-${c.row}-${zone}`]?.max === tn;
      });
    }
  }

  // 온도 정확 일치
  if (parsed.temp !== null && Number.isFinite(parsed.temp)) {
    r = r.filter(c => {
      if (!c.tmp) return false;
      const ctmp = parseFloat(String(c.tmp).replace(/[^\d.\-+]/g, ''));
      if (!Number.isFinite(ctmp)) return false;
      return Math.abs(ctmp - parsed.temp) < 0.5;
    });
  }
  return r;
}

// ─── 한국어 설명 ───
export function describeQuery(parsed) {
  const desc = [];
  if (parsed.bay) desc.push(`${parsed.bay}번 베이`);
  if (parsed.zone === 'deck') desc.push('갑판');
  if (parsed.zone === 'hold') desc.push('홀드');
  if (parsed.bottomQuery) desc.push('바닥');
  if (parsed.topQuery) desc.push('꼭대기');
  if (parsed.pol) desc.push(`${portToKr(parsed.pol)}발`);
  if (parsed.pod) desc.push(`${portToKr(parsed.pod)}행`);
  if (parsed.portAny) desc.push(portToKr(parsed.portAny));
  if (parsed.size) desc.push(`${parsed.size}피트`);
  if (parsed.fe === 'F') desc.push('풀');
  if (parsed.fe === 'E') desc.push('엠티');
  if (parsed.type === 'rf') desc.push('리퍼');
  if (parsed.type === 'dg') desc.push('위험물');
  if (parsed.dgClass) desc.push(`클래스 ${parsed.dgClass}`);
  if (parsed.un) desc.push(`UN${parsed.un}`);
  if (parsed.type === 'xray') desc.push('X-RAY');
  if (parsed.type === 'lolo') desc.push('갠트리(落地)');
  if (parsed.type === 'dbl') desc.push('双背 2단');
  if (parsed.type === 'tk') desc.push('탱크');
  if (parsed.type === 'fr') desc.push('FR');
  if (parsed.type === 'ot') desc.push('OT');
  if (parsed.type === 'oog') desc.push('OOG');
  if (parsed.mode === 'discharge') desc.push('양하');
  if (parsed.mode === 'loading') desc.push('선적');
  if (parsed.progressQuery === 'done') desc.push('완료');
  if (parsed.progressQuery === 'pending') desc.push('남은');
  if (parsed.weightMin !== null) desc.push(`${parsed.weightMin / 1000}톤 이상`);
  if (parsed.weightMax !== null) desc.push(`${parsed.weightMax / 1000}톤 이하`);
  if (parsed.temp !== null) {
    if (parsed.temp < 0) desc.push(`영하 ${Math.abs(parsed.temp)}도`);
    else if (parsed.temp > 0) desc.push(`영상 ${parsed.temp}도`);
    else desc.push('0도');
  }
  if (parsed.digits) desc.push(`끝네자리 ${parsed.digits}`);
  if (desc.length === 0 && parsed.isAll) return '전체';
  return desc.join(' ') || '전체';
}

export function hasAnyCondition(parsed) {
  return !!(parsed.crewSet || parsed.crewQuery ||   // 3.8: 호기–검수원 등록·조회
            parsed.shiftingQuery ||   // TallyOne 1.27
            parsed.gangQuery ||   // 2.62-02: 갱 배분 — 이게 빠져 본체 도달 전에 null 로 잘렸다(라이브 실측: 질문 접수만 찍히고 무응답)
            parsed.digits || parsed.size || parsed.fe || parsed.type ||
            parsed.bay || parsed.pol || parsed.pod || parsed.portAny ||
            parsed.zone || parsed.dgClass || parsed.un || parsed.mode ||
            parsed.weightMin !== null || parsed.weightMax !== null ||
            parsed.isAll || parsed.temp !== null ||
            parsed.capacityQuery || parsed.bayBreakdown ||
            parsed.progressQuery || parsed.tierStackQuery ||
            parsed.bottomQuery || parsed.topQuery || parsed.vacantQuery ||
            parsed.weightSum || parsed.posQuery || parsed.listQuery || parsed.bayDistQuery ||
            parsed.tierPlaceCountQuery || parsed.tierInContextQuery || parsed.etaQuery || parsed.customsReportQuery || parsed.handoverQuery ||
            parsed.paceQuery ||   // 3.41-01: «작업 속도» 홀로는 조건이 아니어서 본체에 못 닿아 null 이었다(3.24 부터 — 판 B 시뮬 실측)
            // V9.14: 챗봇형 의도도 '조건 있음'으로 — 통합검색 무응답·SearchPanel의 8종 수동 나열(구조적 부채) 해소
            parsed.briefingQuery || parsed.sealAuditQuery || parsed.carrierQuery || parsed.mirHello || parsed.introQuery || parsed.timeQuery || parsed.wakeQuery || parsed.pilotQuery ||
            parsed.dmgQuery || parsed.luggQuery || parsed.urgentQuery ||   // 2.05-01
            parsed.weatherQuery || parsed.schedQuery || parsed.twinCheckQuery || parsed.foodQuery || parsed.shipIntroQuery ||
            parsed.howToQuery || parsed.contactQuery || parsed.yardQuery);   // 1.65 · 2.41: 선박 연락처 질의도 '조건 있음' · 3.69: 야드
}

// ─── TallyOne 1.65: 기능 위치 답변 ────────────────────────────────────────
//   검수사 지시 — *"앱이 할 수 있는 건 다 설명할 수 있어야 합니다."*
//   지식원은 두 곳이다. featureIndex(574개 전수, 화면 글자 그대로) + helpData(사람이 읽는 매뉴얼).
//   둘을 같이 뒤져 가장 맞는 것을 낸다. 매뉴얼이 충실해질수록 이 답도 좋아진다.

// 조사·어미를 떼고 뜻있는 낱말만 남긴다. 질문투 낱말은 버린다.
const _HT_STOP = /^(어디서|어디에|어디|어떻게|보는법|보는|하지|하나|해요|하는|한다|되나|보나|봐|줘|좀|것|수|때|왜|무슨|어느|방법|사용법|기능|메뉴|버튼|화면|설명|알려|알려줘|알려주세요|가르쳐|가르쳐줘|합니까|합니꺼|하죠|하나요|도움말|매뉴얼|쓰는법|하는법)$/;
// 한 글자여도 현장에서 그대로 쓰는 말은 살린다 — "씰 어떻게 넣어" 가 통째로 버려지던 것을 막는다.
const _HT_KEEP1 = new Set(['씰', '실', '갱', '콘', '홀', '단', '열', '판', '컨']);
function _htToks(s) {
  return String(s || '').replace(/[^가-힣A-Za-z0-9]+/g, ' ').split(' ')
    .map(w => w.replace(/(을|를|이|가|은|는|에|의|로|으로|에서|와|과|도|만|까지|부터)$/, ''))
    .filter(w => (w.length > 1 || _HT_KEEP1.has(w)) && !_HT_STOP.test(w));
}
// 같은 뜻 다른 말을 한 줄에 세운다 — 검수사: "말은 다 틀리지만 맥락은 같음"
function _htExpand(toks) {
  const out = new Set(toks);
  for (const w of toks) {
    for (const group of FEATURE_SYNONYMS) {
      if (group.some(g => g.replace(/\s/g, '') === w.replace(/\s/g, ''))) group.forEach(g => out.add(g));
    }
  }
  return [...out];
}
// 매뉴얼(helpData)을 색인과 같은 모양으로 눕힌다.
let _htManual = null;
function _htManualIndex() {
  if (_htManual) return _htManual;
  const out = [];
  //  2.30: **블록 원본(b)을 그대로 달고 다닌다** — 종전엔 제목·자리·머리글만 답에 썼고
  //    순서(dos)·경고(warns)는 검색용 blob 에만 넣어 **답에는 한 줄도 안 나갔다.**
  //    검수사 지시 «메뉴얼 만들면서 생긴 지식을 미르에게 인식 시켜 주세요 미르가 교관이 될수 있도록».
  //    매뉴얼이 **단일 소스**다 — 여기에 지식을 따로 복사해 두지 않는다.
  const push = (r) => (b) => out.push({
    l: b.title || '', w: b.where || '', d: b.lead || '', r, a: b.keys || [], b,
    blob: [b.title, b.where, b.lead, ...(b.dos || []), ...(b.warns || []),
           ...(b.why || []), ...(b.never || []),
           ...((b.says || []).flatMap(s => [s.in, s.out]))].filter(Boolean).join(' '),
  });
  try {
    for (const arr of Object.values(HELP_DATA?.usage || {})) (arr || []).forEach(push('t'));
    (HELP_COURSE || []).forEach(push('t'));
    //  수석 권 — 검수원에게는 «있다»고만 알리고 하는 법은 안 가르친다(권한 처리는 아래 답 만들 때).
    for (const arr of Object.values(HELP_DATA_CHIEF?.usage || {})) (arr || []).forEach(push('c'));
    // TallyOne 1.68: 용어집(terms)도 색인한다 — 18항목이 앱에 있는데 자연어가 못 읽고 있었다.
    //   검수사 지적 2026-08-13: "있는것도 많은것을 모릅니다." 신참의 "시프팅이 뭐야"가 이걸로 즉답된다.
    (HELP_DATA?.terms || []).forEach((t) => out.push({
      l: t.term || '', w: '용어집', d: t.desc || '', r: 't', a: [], k: 'term',   // 1.69: 뜻 질문 우선용 표식
      blob: [t.term, t.desc].filter(Boolean).join(' '),
    }));
  } catch (e) { /* 매뉴얼이 없어도 색인만으로 답한다 */ }
  _htManual = out;
  return out;
}

//  2.30: 매뉴얼 한 장을 **가르치는 말투로** 편다.
//    답은 whitespace-pre-wrap 로 그대로 찍히므로 «**» 는 걷어낸다(안 그러면 별표가 그대로 읽힌다).
const _clean = (x) => String(x || '').replace(/\*\*/g, '');
function _teachLines(b, { canDo = true } = {}) {
  const L = [];
  if (b.lead) L.push('', _clean(b.lead));
  const why = (b.why || []).slice(0, 3);
  if (why.length) { L.push('', '왜 이렇게 하나'); why.forEach((w) => L.push(`  · ${_clean(w)}`)); }
  if (canDo) {
    const dos = (b.dos || []).slice(0, 6);
    if (dos.length) { L.push('', '이렇게 합니다'); dos.forEach((d, i) => L.push(`  ${i + 1}. ${_clean(d)}`)); }
    const says = (b.says || []).slice(0, 4);
    if (says.length) { L.push('', '이렇게 물으면 됩니다'); says.forEach((x) => L.push(`  · ${_clean(x.in)} → ${_clean(x.out)}`)); }
  }
  const warns = (b.warns || []).slice(0, 3);
  if (warns.length) { L.push('', '조심할 것'); warns.forEach((w) => L.push(`  ⚠ ${_clean(w)}`)); }
  const never = (b.never || []).slice(0, 3);
  if (never.length) {
    L.push('', _clean(b.neverTitle || '⛔ 한 번 잘못 누르면 잃는 것'));
    never.forEach((w) => L.push(`  ✕ ${_clean(w)}`));
  }
  return L;
}

let _howTopRef = null;
/** 기능 위치 답변 — 못 찾으면 null (그러면 종전 경로로 넘어간다) */
export function generateHowToAnswer(query, parsed, opts = {}) {
  // 1.69: 육공 — 검수사 확정 원문 *"육공은 저도 모름"*. 지어내지 않는다.
  if (/육공/.test(String(query || ''))) return '「육공」은 확인된 용어가 아닙니다.';
  _howTopRef = null;
  const T0 = _htToks(query);                     // 사용자가 **실제로 한 말**
  const T = _htExpand(T0);                       // + 같은 뜻 다른 말
  //  2.30: 동의어는 **절반만** 센다.
  //    실측 — «리퍼 온도 어떻게 넣어» 가 「리퍼 (냉동·냉장)」로 갔다.
  //    사용자는 «냉동»·«냉장» 을 말한 적이 없는데 그 두 낱말이 제목에 있어 +20 을 벌었다.
  //    실제로 한 말이 제목에 있는 쪽이 먼저다.
  const _said = new Set(T0.map((x) => String(x).replace(/\s+/g, '')));
  const isChief = !!opts.isChief;
  //  «어떻게 해»·«왜 그래»·«조심할 것» — 자리가 아니라 방법을 묻는 물음
  const _asksHow = /어떻게|어떡|방법|하는\s*법|쓰는\s*법|왜|어째|조심|주의|순서|절차|해야|하나요|합니까/.test(String(query || ''));
  // 1.69: 뜻 질문("~가 뭐야")이면 용어집 항목에 가점 — usage 색인(기능 위치)보다 정의가 먼저다.
  const termFirst = !!(opts.termFirst || (parsed && parsed.termQuery));
  // "사용법 알려줘"처럼 대상 낱말이 없는 물음 — 매뉴얼 자체로 안내한다.
  if (!T.length) {
    return ['📍 사용 매뉴얼',
      '   헤더 ⋮ 메뉴 → [사용 매뉴얼] · 보조기능 → [사용 매뉴얼]',
      '',
      '하루 작업 순서 10단계와 기능 사전, 검수 용어·회화가 들어 있습니다.',
      '',
      '찾는 기능 이름을 같이 넣어 물으시면 그 자리를 바로 알려 드립니다.',
      '  예) 양하/선적 PLAN 어디서 뽑아 · 리퍼 온도 어디에 넣어 · 해치커버 어떻게 보고해',
    ].join('\n');
  }

  const pool = [
    ...FEATURE_INDEX.map(f => ({ ...f, blob: [f.l, f.w, f.d, ...(f.a || [])].join(' ') })),
    ..._htManualIndex(),
  ];
  // 1.66-03: **띄어쓰기 차이로 못 찾던 것을 없앤다.**
  //   검수사 실측 — `플랜편집` 이 색인의 `플랜 편집` 과 안 맞아 답을 못 냈다.
  //   현장에서는 붙여 쓰기도 하고 띄어 쓰기도 한다. 비교할 때 공백을 지운다.
  const _sq = (x) => String(x || '').replace(/\s+/g, '');
  const score = (it) => {
    let s = 0;
    const l = _sq(it.l), w = _sq(it.w), d = _sq(it.d), al = _sq((it.a || []).join(' ')), blob = _sq(it.blob);
    for (const t0 of T) {
      const t = _sq(t0);
      if (!t) continue;
      const k = _said.has(t) ? 1 : 0.5;           // 동의어는 절반
      if (l.includes(t)) s += 10 * k;
      if (al.includes(t)) s += 9 * k;
      if (w.includes(t)) s += 6 * k;
      if (d.includes(t)) s += 4 * k;
      else if (blob.includes(t)) s += 2 * k;
    }
    if (termFirst && it.k === 'term' && s > 0) s += 12;   // 1.69: 뜻 질문은 용어집 우선
    //  2.30: «어떻게·왜·조심» 을 물으면 **매뉴얼이 먼저**다 — 색인은 «어디 있나»에 답하는 것이라
    //    라벨이 짧아 늘 이겼고, 그래서 방법을 물어도 자리만 알려 주고 끝났다.
    if (it.b && s > 0 && _asksHow) s += 8;
    //  2.30: 검수원이 물었는데 **수석 항목이 답을 뺏지 않게** 한다 — 찾히기는 하되 뒤에 선다.
    //    실측 — «완료가 안 눌려» 가 「완료 보관소(복원)」(수석)로 갔다. 검수원에게 쓸모없는 답이다.
    if (it.r === 'c' && !isChief && s > 0) s -= 8;
    return s;
  };
  let hits = pool.map(it => ({ it, s: score(it) })).filter(x => x.s >= 9)
    .sort((a, b) => b.s - a.s);
  if (!hits.length) return null;
  // 1.69: 뜻 질문이면 용어집 히트를 맨 위로 — 동의어 확장 점수가 기능 색인을 밀어 올려도 정의가 먼저다.
  //   용어집에 없으면 종전대로 기능 색인이 답한다(예: "돌림판이 뭐야").
  if (termFirst) {
    const th = hits.filter((h) => h.it.k === 'term');
    if (th.length) hits = [...th, ...hits.filter((h) => h.it.k !== 'term')];
  }

  const top = hits[0].it;
  _howTopRef = top;   // 4.35-02: featureHelpExact 가 «맨 위로 뽑힌 항목이 질문 속 그 이름인가» 를 본다
  const lines = [];
  // 첫 줄이 음성으로 읽히므로 여기에 핵심을 놓는다.
  lines.push(`📍 ${top.l}`);
  if (top.w) lines.push(`   ${_clean(top.w)}`);

  //  2.30: 매뉴얼 항목이면 **가르친다** — 머리글만 읽어 주고 마는 것이 아니라 왜·순서·조심할 것까지.
  //    수석 권 항목을 검수원이 물으면 «있다»까지만 알리고 하는 법은 펴지 않는다.
  if (top.b) {
    const canDo = !(top.r === 'c' && !isChief);
    lines.push(..._teachLines(top.b, { canDo }));
  } else {
    if (top.d) lines.push('', _clean(top.d));
    //  2.30: 색인이 이겼어도(«어디 있나» 라벨이 짧아 늘 이긴다) **매뉴얼이 있으면 이어서 가르친다.**
    //    자리는 색인이, 방법은 매뉴얼이 답한다 — 검수사 지시 «미르가 교관이 될수 있도록».
    const mh = hits.find((h) => h.it.b && h.s >= 9);
    if (mh) {
      const canDo = !(mh.it.r === 'c' && !isChief);
      lines.push('', `— ${mh.it.l}`);
      lines.push(..._teachLines(mh.it.b, { canDo }));
    }
  }

  // 권한 — 검수사 확정: "있다고 말하되 수석 기능임을 밝힌다"
  if (top.r === 'c' && !isChief) lines.push('', '🔒 수석 검수사 화면의 기능입니다. 수석에게 요청하십시오.');
  else if (top.r === 'o') lines.push('', '🔒 소유자 전용 기능입니다.');
  else if (top.r === 'm') lines.push('', '🔒 관리자 전용 기능입니다.');
  else if (top.r === 'a') lines.push('', '🧰 보조기능 화면에 있습니다 — 모든 검수사가 쓸 수 있습니다.');

  const others = hits.slice(1, 4).filter(h => h.it.l && h.it.l !== top.l);
  if (others.length) {
    lines.push('', '이것도 찾으셨나요');
    others.forEach(h => lines.push(`  · ${h.it.l}${h.it.w ? ` — ${h.it.w}` : ''}`));
  }
  lines.push('', '더 자세히는 [사용 매뉴얼]에서 볼 수 있습니다.');
  return lines.join('\n');
}

// ─── 4.35-02: 기능 이름이 질문에 그대로 들어 있으면 어느 화면에서든 같은 매뉴얼 답 ──────────────────────
//   검수사 2026-10-19 «메뉴얼에 있는데 질문 위치가 어디냐에 따라 답을 하기도 하고 못하기도 합니다».
//   항차를 열면 진행·콜사인 같은 데이터 인텐트가 매뉴얼보다 먼저 답했고, 홈에서는 조건이 붙은 말(LOLO 탭·풀 리퍼 사진 촬영)을 놓쳤다.
//   기능 색인·매뉴얼의 이름(또는 별칭)이 질문 속에 **통째로** 들어 있고 «어디/어떻게/사용법» 을 물을 때만 답한다 — 이름 없는 데이터 질문(FR 어디 있어)은 건드리지 않는다.
const _FH_ASK = /어디|어느|어떻게|사용법|사용\s*방법|매뉴얼|도움말|쓰는\s*법|하는\s*법|보는\s*법|설명/;
const _FH_UI = /탭|메뉴|버튼|카드|칩|모달|화면|기능|사용법|사용\s*방법|매뉴얼|도움말|어떻게|쓰는\s*법|하는\s*법|보는\s*법|설명/;
const _fhNorm = (x) => String(x || '').replace(/\([^)]*\)/g, '').replace(/[^가-힣A-Za-z0-9]+/g, '').toLowerCase();
const _fhKeyOf = (name) => _fhNorm(name).replace(/(탭|버튼|카드|메뉴|화면|기능)$/, '');
let _fhKeys = null;
function _fhKeyList() {
  if (_fhKeys) return _fhKeys;
  const out = [];
  const add = (name) => { const k = _fhKeyOf(name); if (k.length >= 3) out.push(k); };
  FEATURE_INDEX.forEach((f) => { add(f.l); (f.a || []).forEach(add); });
  _htManualIndex().forEach((m) => { add(m.l); (m.a || []).forEach(add); });
  _fhKeys = [...new Set(out)].sort((a, b) => b.length - a.length);
  return _fhKeys;
}
export function featureHelpExact(query, opts = {}) {
  const raw = String(query || '');
  if (!_FH_ASK.test(raw)) return null;
  const qs = _fhNorm(raw);
  const found = _fhKeyList().filter((k) => qs.includes(k));
  if (!found.length) return null;
  const ans = generateHowToAnswer(raw, null, opts);
  const top = _howTopRef;
  if (!ans || !top) return null;
  //  맨 위로 뽑힌 항목의 이름(또는 별칭)이 질문 속에 통째로 들어 있을 때만 — 엉뚱한 항목이면 종전 경로
  const topKeys = [top.l].concat(top.a || []).map(_fhKeyOf);
  const key = found.find((k) => topKeys.includes(k));
  if (!key) return null;
  if (!_FH_UI.test(raw) && key.length < 5) return null;   // «X 어디 있어» 만으로는 이름이 충분히 길 때(다섯 글자 이상)만 — «FR 어디 있어»·«X-RAY 어디 있어» 는 컨 조회다
  return ans;
}

//  ★ 4.37-02 — **느슨한 관문**: «어디·어디다·어디에·어떻게 + 올려·넣어·붙여·등록·입력·저장» 으로 기능 자리를 물을 때
//    ① 세 글자·네 글자 이름(«카톡 예보»)도 화면 낱말 없이 받고 ② 두 글자 이름(«예보»)은 **낱말 그대로**(조사만 뗀다) 맨 위 항목의 이름·별칭과 같을 때 받는다.
//    검수사 2026-10-19 16:56 «일조나 연태 예보는 어디다 올려야 하지?» — 세 글자 미만 이름은 엄격한 관문(featureHelpExact)의 열쇠에서 빠져 지나쳤다.
//    ⚠ 엄격한 관문과 달리 **종전 답보다 앞서지 않는다** — 미르(answerOneRaw)가 종전 길을 먼저 돌려 강한 답(자료 답 «FR 11대 — 베이 9…»)이면 그것을 쓰고,
//      없거나 약할 때만 이 답을 쓴다(감사 A-1: «FR·DG·보류·XRAY 어디다 넣어» 를 가로챘다).
//    ⚠ 질문에 맨 위가 아닌 다른 기능의 한글 이름(세 글자 이상) 또는 다른 기능의 두 글자 이름이 같이 있으면 두 글자 구제를 하지 않는다
//      (감사 A-2: «장비 보고 어디다 올려» 가 «장비 번호 선택», «날씨 예보» 가 물량 예보로 갔다). 영문 낱말(«RZOR»)은 배 코드라 보지 않는다.
const _FH_PUT = /(?:어디서|어디에서|어디에다|어디에|어디다|어디|어떻게)\s*(?:올리|올려|넣|붙이|붙여|등록|입력|저장|업로드)/;
const _fhTok2 = (raw) => String(raw || '').replace(/\([^)]*\)/g, ' ').split(/[^가-힣A-Za-z0-9]+/)
  .map((w) => w.toLowerCase().replace(/(?:은|는|이|가|을|를|도|만|의|에|로|좀)$/, '')).filter((w) => w.length === 2);
let _fh2Map = null;
function _fhKey2Map() {   // 두 글자 이름·별칭 → 그 이름을 가진 항목 이름들
  if (_fh2Map) return _fh2Map;
  const m = new Map();
  const add = (name, l) => { const k = _fhKeyOf(name); if (k.length === 2) { if (!m.has(k)) m.set(k, new Set()); m.get(k).add(l); } };
  FEATURE_INDEX.forEach((f) => { add(f.l, f.l); (f.a || []).forEach((x) => add(x, f.l)); });
  _htManualIndex().forEach((it) => { add(it.l, it.l); (it.a || []).forEach((x) => add(x, it.l)); });
  _fh2Map = m;
  return m;
}
export function featureHelpLoose(query, opts = {}) {
  const raw = String(query || '');
  if (!_FH_ASK.test(raw) || !_FH_PUT.test(raw)) return null;
  //  컨 번호·컨 조건(규격·풀/엠티·종류·위험물·베이…)이 든 말은 자료 질문일 수 있다 — 종전 길로 둔다(감사 A-1 «FR·DG 어디다 넣어»).
  //  다른 일 인텐트(도선·날씨…)가 잡힌 말도 마찬가지다(감사 A-2 «도선 예보»·«일기 예보»). 위치·뜻·목록 신호는 기능 질문에도 붙는다.
  let pq = null; try { pq = parseNaturalQuery(raw); } catch (e) { pq = null; }
  if (!pq || pq.digits || pq.contCond) return null;
  if (Object.keys(pq).some((k) => /Query$/.test(k) && pq[k] === true && !/^(howTo|pos|term|list)Query$/.test(k))) return null;
  const qs = _fhNorm(raw);
  const found = _fhKeyList().filter((k) => qs.includes(k));
  const tok2 = _fhTok2(raw);
  if (!found.length && !tok2.length) return null;
  const ans = generateHowToAnswer(raw, null, opts);
  const top = _howTopRef;
  if (!ans || !top) return null;
  const topKeys = [top.l].concat(top.a || []).map(_fhKeyOf);
  //  맨 위 항목이 «무엇을 넣고·올리고·붙이는» 기능일 때만 — «마감텔리 어디다 올려» 의 📑 마감 텔리(엑셀을 만든다)·«보류 어디다 넣어» 의 보류는 올리는 기능이 아니다(감사 A-1·A-2).
  if (!/붙여|붙이|올리|올려|업로드|넣|입력|등록|저장/.test(`${top.l} ${top.w || ''}`)) return null;   // 이름·자리만 본다(설명 속 «저장» 같은 곁말은 보지 않는다)
  if (found.some((k) => k.length >= 4 && topKeys.includes(k))) return ans;   // ① 네 글자 이상 이름(«카톡 예보»·«물량 예보») + 올려·넣어
  //  ② 두 글자 이름 — 질문에 한글 이름(세 글자 이상, «리스트»·«장비보고»)이 하나라도 같이 있으면 하지 않는다(감사 A-2 «취소 리스트»·«장비 보고»). 영문(«RZOR»)은 배 코드라 보지 않는다.
  if (found.some((k) => /[가-힣]/.test(k))) return null;
  //  두 글자 이름은 «어디·어떻게» 바로 앞 낱말일 때만(조사는 붙어도 된다) — «취소 리스트 어디다 올려» 의 «취소» 는 꾸밈말이다(감사 A-2).
  const _esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (!tok2.some((k) => topKeys.includes(k) && new RegExp(`(?:^|[^가-힣A-Za-z0-9])${_esc(k)}(?:은|는|이|가|을|를|도|만|의|에|로|좀)?\\s*(?:어디|어떻게)`, 'i').test(raw))) return null;
  const m2 = _fhKey2Map();
  if (tok2.some((k) => !topKeys.includes(k) && m2.has(k) && ![...m2.get(k)].includes(top.l))) return null;   // 다른 기능의 두 글자 이름이 같이 있다(«날씨 예보»)
  return ans;
}

// ─── 베이별 슬롯 맵 (재사용) ───
function buildBaySlotMap(allContainers) {
  const map = {};  // bayN → { cons: [...], slots: Set }
  allContainers.forEach(c => {
    const bn = parseInt(normalizeBay(c.bay), 10);
    if (isNaN(bn)) return;
    if (!map[bn]) map[bn] = { cons: [], slots: new Set() };
    map[bn].cons.push(c);
    if (c.row && c.tier) map[bn].slots.add(`${c.row}-${c.tier}`);
  });
  return map;
}

// ─── 답변 생성기 ───
/**
 * 경고 문장을 그대로 물었을 때 그 경고를 설명한다. — TallyOne 1.23
 *
 * 왜 — 검수사가 화면의 경고 문구를 복사해 물었더니 **검색어로 처리돼 엉뚱한 답**이 나왔다.
 *   `무게 큰 차이 12건 (5톤 이상 - 풀/엠티 구분 확인 필요)` 에서
 *   `풀` 한 글자가 `fe='F'` 로, `5톤 이상` 이 `weightMin=5000` 으로 잡혀
 *   **"풀 5톤 이상 98대"** 를 답했다(오답 리포트 2건, 2026-08-07).
 *   `경고`·`진단` 이라는 낱말은 nlSearch 어디에도 없었다 — 의도 자체가 비어 있었다.
 *
 * 어떻게 — 숫자·괄호·기호를 걷어낸 뒤 **지금 이 항차에 실제로 떠 있는 경고**의 문구와 맞춰 본다.
 *   경고 목록(diagAlerts)을 그대로 쓰므로 문구가 바뀌어도 따로 손볼 데가 없다.
 *   맞으면 그 경고의 상세(details)까지 붙여 답한다. 못 맞추면 null 을 돌려 기존 경로로 넘긴다.
 */
const _WHY_BY_CODE = {
  keep_onboard:  '선사가 메일로 평택에서 내리지 말라고 한 컨입니다(본선 잔류). 예정이라 평택 양하 대수는 리스트·EDI 자료대로 셉니다 — 양하 EDI·리스트 수정본이 오면 그 자료대로 바뀌고, 플래너가 확정하면 시프팅 확정(파란 ◆)으로 바뀝니다.',   // 4.48-03   // 4.48-01 · 감사(하-2) — 자료마다 어떤지는 단정하지 않는다
  fe_conflict:   'EDI 와 리스트의 풀/엠티 표기가 서로 다릅니다. 실물을 확인하세요.',
  iso_ot_check:  ISO_OT_CHECK_WHY,   // 4.27-01: 오픈탑 높이 갈림 «점검요망»(검수사 2026-10-15 14:31) — 진단 패널과 같은 말
  iso_conflict:  ISO_CONFLICT_WHY,   // 4.25-01: 진단 패널과 같은 말 한 벌(utils) — «확인 전에는 터미널(EDI) 규격을 따릅니다»
  reefer_no_temp:'풀 리퍼인데 온도가 없습니다. 현장에서 온도를 확인해 입력하세요.',
  unknown_iso:   '규격 표기를 앱이 해석하지 못했습니다. 사진을 찍고 1항사에게 확인하세요.',
  dg_no_class:   '위험물인데 클래스 정보가 없습니다.',
  dg_no_un:      '위험물인데 UN 번호가 없습니다.',
  imdg_violation:'같은 자리에 격리해야 할 위험물 클래스가 함께 있습니다. 즉시 확인하세요.',
  dg8_hold:      '고려해운 규정입니다 — 클래스 8(부식성)은 홀드에 실으면 안 되고 갑판 적재입니다(2026-09-03 공문). 선적 계획에서 그 자리를 빼고 선사·본선에 확인하세요.',
  list_short:    'EDI 실번호보다 리스트가 모자랍니다. 리스트가 덜 왔거나 컨번호가 어긋난 것입니다.',
  list_extra:    '리스트에는 있는데 EDI 평택분에 없는 컨입니다. 통과화물이거나 타선박 자료일 수 있습니다.',
  empty_confirmed:'실 컨과 엠티 확정분을 더한 수입니다. 이상이 아니라 집계입니다.',
  seal_diff:     'EDI 와 리스트의 실번호가 다릅니다.',
  seal_error:    '신고 실이 실물과 다른 것으로 확정한 컨입니다. 검수원이 고친 기록이 있거나, 신고 실에서 글자가 빠졌거나, 머스크 실이 여섯 자리인 경우입니다. 세관 신고를 바로잡을 대상입니다.',
  seal_format:   '리스트 씰 번호의 모양이 같은 계열(같은 접두) 씰보다 숫자 자릿수가 모자라거나, 컨번호가 그대로 들어 있습니다. 실물 씰을 확인해 맞는 번호를 입력하세요. (선사별 모양은 이 항차 리스트에서 학습한 값입니다.)',
  seal_kind:     '리스트 씰 번호의 모양이 이 선사 대표 씰과 다른 계열입니다 — 화주 씰·다른 지역 선사 씰처럼 씰 종류가 다르면 번호 형식도 다를 수 있어(검수사 2026-10-24 «씰 모양이 다르면 실번호 형식도 다를수 있습니다») 자릿수 부족과 따로 참고로 보입니다. 실물 씰이 이 번호와 같은지 보세요.',
  xray_no_location:'X-RAY 대상인데 EDI 에서 위치를 못 찾았습니다.',
  empty_seal_pending:'엠티 실 부착·확인이 남았습니다.',
  bundle_doc:    '터미널이 보낸 묶음 목록(BUNDLE LIST) 서류와 앱의 컨 목록이 다릅니다 — 서류 묶음에 있는 컨이 앱 목록에 없거나, 한 묶음의 컨들이 같은 칸·같은 규격의 엠티가 아닙니다. 서류와 앱 중 어느 쪽이 틀렸는지 현장 기록과 EDI 로 확인하세요.',   // 4.55
  weight_diff:   '무게 대조 경고는 1.23 에서 없앴습니다. 무게가 벌어지는 이유가 여럿이라 원인을 가릴 수 없습니다.',
};
// 경고별 핵심 낱말 — **묶음마다 하나씩** 질문에 들어 있어야 그 경고로 본다(AND of ORs).
//   경고를 새로 만들면 여기에 한 줄 추가한다. 없으면 문구 그대로 물었을 때만 잡힌다.
const _ALERT_TERMS = {
  fe_conflict:       [['풀', 'F/E', 'FE'], ['엠티', '공컨', '빈컨'], ['다름', '다르', '불일치', '차이', '충돌']],
  iso_conflict:      [['규격', '사이즈', '타입'], ['다름', '다르', '불일치', '차이', '충돌']],
  iso_ot_check:      [['오픈탑', '높이', '점검요망', '규격'], ['다름', '다르', '불일치', '차이', '충돌', '점검']],   // 4.27-01
  reefer_no_temp:    [['리퍼', '냉동'], ['온도'], ['미입력', '없', '누락', '안']],
  unknown_iso:       [['규격', '표기'], ['알수없', '알 수 없', '모르', '미상', '이상']],
  dg_no_class:       [['위험물', 'DG'], ['클래스', '급']],
  dg_no_un:          [['위험물', 'DG'], ['UN', '유엔']],
  imdg_violation:    [['IMDG', '격리']],
  //  ⚠ _alertNorm 이 숫자를 지운다 — «클래스 8» 은 «클래스» 로만 남는다. 그래서 낱말에 숫자를 넣지 않는다.
  //  ⚠ 감사 지적(3.4-01): 묶음1에 «급», 묶음2에 «홀드·갑판·데크» 만 두면 «홀드 작업 급해»·«데크 취급 주의» 같은
  //    평범한 말을 이 경고가 삼킨다(answerAboutAlert 는 검색 파서보다 먼저 돈다). 묶음1을 **이 경고에만 쓰는 말**로 좁힌다.
  dg8_hold:          [['클래스', '부식', 'CLASS', '고려해운', '규정'], ['홀드', '선창', '갑판', '데크', '위반', '경고', 'KMTC']],
  list_short:        [['리스트'], ['부족', '모자', '매칭', '안맞', '적']],
  list_extra:        [['리스트'], ['매칭', '없', '남', '더']],
  keep_onboard:      [['본선잔류', '메일수정'], ['뭐', '무슨', '왜', '건']],   // 4.48-01 감사(하-2) — «본선 잔류 뭐야»·«메일 수정 2건 뭐야»
  seal_diff:         [['실번호', '씰', '실'], ['다름', '다르', '불일치', '차이']],
  seal_format:       [['예상실오류', '자릿수'], ['실', '씰', '오류', '부족']],   // 4.36 · 4.45-02 «씰모양·실모양» 은 seal_kind 로
  seal_kind:         [['씰모양', '실모양'], ['다름', '다르', '뭐', '무슨']],   // 4.45-02 (감사 — «실 종류별로»·«씰 계열» 같은 말은 안 삼킨다)
  xray_no_location:  [['XRAY', 'X-RAY', '엑스레이'], ['매칭', '위치', '없']],
  empty_seal_pending:[['엠티', '공컨'], ['실', '씰'], ['부착', '확인', '미']],
  empty_confirmed:   [['확정'], ['엠티', '실']],
  weight_diff:       [['무게', '중량'], ['차이', '다름', '다르']],
  bundle_doc:        [['묶음'], ['서류', '목록', '문서'], ['안맞', '맞지', '다름', '다르', '어긋', '불일치', '차이']],   // 4.55 — «묶음 서류 안 맞아»
};
const _alertNorm = (s) => String(s || '')
  .replace(/[0-9]+/g, ' ')
  .replace(/[()[\]{}·:,.\-—~!?"'`/+]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

export function answerAboutAlert(query, alerts) {
  if (!query || !Array.isArray(alerts) || !alerts.length) return null;
  const q = _alertNorm(query);
  if (q.length < 4) return null;
  let hit = null;
  for (const a of alerts) {
    const m = _alertNorm(a?.msg);
    if (!m) continue;
    // 문구를 통째로 붙여 넣었거나(포함), 앞부분만 옮겨 적었어도(역포함) 잡는다.
    if (q === m || q.includes(m) || (m.includes(q) && q.length >= Math.min(10, m.length * 0.5))) { hit = a; break; }
  }
  // 핵심 낱말표 — 현장에서는 문구를 그대로 옮기지 않는다.
  //   "풀엠티 다름 이거 뭐죠" · "규격이 다르다는게 무슨 말이야" 처럼 붙여 쓰고 말꼬리를 바꾼다.
  //   ⚠ 문장 유사도로 재려다 실패했다(2026-08-07) — 한국어 어미 변화 때문에 임계값을 아무리 만져도
  //   "리퍼 온도 알려줘"(평범한 조회)까지 삼키거나 진짜 질문을 놓쳤다. **표가 예측 가능하다.**
  //   규칙: 묶음마다 하나씩은 들어 있어야 그 경고로 본다(AND of ORs).
  //   그래서 "리퍼 온도 알려줘" 는 '미입력' 묶음이 비어 안 걸리고, "리퍼 온도 미입력" 은 걸린다.
  if (!hit) {
    const qFlat = q.replace(/\s/g, '');
    const has = (arr) => arr.some(w => qFlat.includes(w));
    //  4.45-02 (감사 하1): 여러 경고가 다 맞으면 맞은 낱말이 더 긴(더 구체적인) 쪽 — «씰 모양 다름 뭐야» 는 seal_diff(«씰»+«다름»)보다
    //    seal_kind(«씰모양»+«다름»). 같으면 종전대로 먼저 든 경고.
    let best = -1;
    for (const a of alerts) {
      //  4.48-01 재감사(하-4): 자료별 대조 한 줄이 «선사 메일 수정 N건» 을 담으면 «본선 잔류 뭐야»·«메일 수정 2건 뭐야» 로도 찾는다(터미널이 아직 수정 전이면 정보 줄 없이 이 줄만 선다).
      const groups = _ALERT_TERMS[a?.code === 'source_recon' && /선사 메일 수정 \d+건/.test(String(a?.msg || '')) ? 'keep_onboard' : a?.code];
      if (!groups || !groups.length) continue;
      if (!groups.every(has)) continue;
      const score = groups.reduce((t, arr) => t + Math.max(...arr.filter((w) => qFlat.includes(w)).map((w) => w.length)), 0);
      if (score > best) { best = score; hit = a; }
    }
  }
  if (!hit) return null;
  const icon = hit.level === 'critical' ? '🔴' : hit.level === 'warning' ? '🟡' : '🔵';
  const lines = [`${icon} ${hit.msg}`];
  const why = _WHY_BY_CODE[hit.code] || (hit.code === 'source_recon' && /선사 메일 수정 \d+건/.test(String(hit.msg || '')) ? _WHY_BY_CODE.keep_onboard : '');   // 4.48-01 재감사(하-4)
  if (why) lines.push('', why);
  const d = hit.details;
  if (Array.isArray(d) && d.length) {
    lines.push('', `해당 ${hit.count ?? d.length}건`);
    d.slice(0, 12).forEach((x, i) => {
      if (typeof x === 'string') { lines.push(`${i + 1}. ${x}`); return; }
      const pos = x.bay ? ` @ ${x.bay}-${x.row}-${x.tier}` : '';
      const extra =
        (x.ediFe && x.lrFe) ? ` · EDI ${x.ediFe} / 리스트 ${x.lrFe}` :
        ((hit.code === 'iso_conflict' || hit.code === 'iso_ot_check') && (x.srcs || x.ediIso)) ? ` · ${isoConflictText(x)}` :
        (x.ediSl && x.lrSl) ? ` · EDI ${x.ediSl} / 리스트 ${x.lrSl}` :
        (x.iso ? ` · ${isoShown(x.iso)}` : '');
      lines.push(`${i + 1}. ${x.cn || x.location || ''}${pos}${extra}`);
    });
    if (d.length > 12) lines.push(`… 외 ${d.length - 12}건`);
  }
  //  ★ 4.27-01 — 규격 갈림 둘(🔵 iso_conflict «규격이 자료마다 다름» · 🟡 iso_ot_check «점검요망 — 오픈탑 높이»)은 한 물음에 같이 말한다.
  //    처음 맞는 경고 하나만 답하므로 «규격이 다르다는게 뭐야» 에 한쪽이 빠졌다(감사 지적). 다른 쪽은 머리 한 줄만 덧붙인다.
  const _pairCode = { iso_conflict: 'iso_ot_check', iso_ot_check: 'iso_conflict' }[hit.code];
  const _pair = _pairCode ? alerts.find((a) => a && a.code === _pairCode) : null;
  if (_pair) lines.push('', `${_pair.level === 'critical' ? '🔴' : _pair.level === 'warning' ? '🟡' : '🔵'} ${_pair.msg}`);
  return lines.join('\n');
}

// TallyOne 1.27: 시프팅 답변. ctx.shiftMap 은 VoyagePage 와 같은 값(확정 대조 우선, 없으면 예측).
function formatShifting(ctx) {
  const map = (ctx && ctx.shiftMap) || null;
  const cns0 = map ? Object.keys(map) : [];
  //  ★ 4.48 — 선사 지시 본선 잔류의 시프팅 예보(노란 ◆)는 확정·예측 대수와 따로 말한다(확정이 아니다 — 플래너가 확정하면 위 목록으로 들어간다).
  const keepCns = cns0.filter((cn) => map[cn] && map[cn]._forecast === 'keep');
  const cns = cns0.filter((cn) => !keepCns.includes(cn));
  //  ★ 4.53 — 선적 EDI 가 확정한 선사 지시 본선 잔류(_keepConf — 파란 ◆)는 확정 목록에 들지만 서류·배정표 근거 몫은 아니다 — 근거 대수(shiftEvid.count)는 그것을 뺀 수다.
  const keepConfCns = cns.filter((cn) => map[cn] && map[cn]._keepConf);
  const _kcN = keepConfCns.length;
  const keepTail = keepCns.length ? '\n\n🟡 시프팅 예보 ' + keepCns.length + '대 — 선사 지시 본선 잔류(평택에서 안 내림 · 확정 아님, 플래너가 확정하면 위 목록으로 갑니다)\n' +
    keepCns.map((cn) => { const v = map[cn] || {}; return `${cn}  ${v.pos || v.from || ''}  ${isoShown(v.iso) || ''} POD ${v.pod || (v._keep && v._keep.pod) || ''}${v._why ? ` — ${v._why}` : ''}`.trimEnd(); }).join('\n') : '';
  // 1.69-07: 판정 근거 한 줄 — 예측(_meta 있음)일 때만. 확정 대조 맵은 근거 표기 불필요.
  //   검수사 확정(2026-08-14, KKLC 인천 선행): 기항 순서를 모르면 모른다고 말한다.
  const meta = map && map._meta;
  //  ★ 3.53-02: 배정표가 사전 제외를 되돌렸으면 그것부터 말한다 — 검수앱과 콘앱의 답은 같아야 한다.
  const _rv = meta && meta.exReverted;
  //  4.13: 선사 서류(source:'carrier')가 정본이면 항로 추정(로테이션)과 무관하다 — «로테이션 미확인» 을 달면 근거(메일)와 어긋난 말이 된다. 근거 한 줄이 대신 말한다.
  const basis = (!meta || meta.source === 'carrier') ? '' :
    _rv ? `\n↩ 항로 사전은 ${_rv.ports.join('·')} 을(를) 평택 앞이라 해서 양하 ${_rv.n}대를 뺐고 그러면 ${_rv.nEx}대입니다. 그런데 배정표 이적은 ${_rv.truth}대이고 제외를 풀면 ${_rv.nAll}대로 맞습니다.\n⇒ 이 항차에서 ${_rv.ports.join('·')} 은(는) 평택 다음 기항이고 그 화물은 배에 실려 있습니다. 배정표가 정본이라 그쪽을 따랐습니다.${
      (meta.excludedCnt > 0 && meta.excluded && meta.excluded.length)
        ? `\n↘ 다만 ${meta.excluded.join('·')} 양하 ${meta.excludedCnt}대는 계속 뺍니다 — 이 배 EDI 가 다음 기항으로 직접 적은 항입니다.` : ''}` :
    (meta.rot === 'direct') ? `\n${meta.origin || '출항지'} 출항본 기준 — 다음 기항이 평택(EDI)이라 도착 전 하선 없음.` :
    (meta.excluded && meta.excluded.length) ? `\n평택 전 기항(${meta.excluded.join('·')}) 양하 ${meta.excludedCnt}대는 평택 도착 전에 내려 제외했습니다${meta.rot === 'edi' ? ' (다음 기항 EDI 실측)' : ' (항로 사전)'}.` :
    '\n⚠ 로테이션 미확인 — 평택 전 기항 양하분이 섞여 있을 수 있습니다.';
  if (!cns.length) {
    return '🔄 시프팅 0대\n홀드 양하분 위(커버 여는 현측)에 얹힌 통과화물이 없습니다.' + basis + keepTail;
  }
  const posOf = (v) => {
    if (v && v.pos) return v.pos;                       // 예측값
    const p = String((v && v.from) || '');               // 확정 대조값
    return p.length >= 7 ? `${Number(p.slice(0, 3))}-${p.slice(3, 5)}-${p.slice(5, 7)}` : p;
  };
  //  ★ 4.13 — 상태(미확정·확정·불일치)와 근거 한 줄. 검수사 2026-10-09 «시프팅건은 근거를 앱에 제시 하여야 한다는것입니다. 메일이 존재한다는것.»
  const _ev = ctx && ctx.shiftEvid && ctx.shiftEvid.count + _kcN === cns.length ? ctx.shiftEvid : null;
  //  4.13 감사: 배정표가 아직이거나 다르면 «배정목록 표기로는 N» 이 근거 줄(배정표 이적 0모브…)과 부딪친다 — 그때는 대수를 이적으로 환산한 값이라고 말한다.
  const _moveTail = (_ev && _ev.label && _ev.label !== '확정') ? `대수를 이적(모브)으로 환산하면 ${cns.length * 2} — 양하 1 + 재선적 1` : `배정목록 표기로는 ${(cns.length - _kcN) * 2}${_kcN ? ` + 본선 잔류 확정 ${_kcN * 2}` : ''} — 양하 1 + 재선적 1`;
  const lines = [`🔄 시프팅 ${cns.length}대${_ev && shiftWordOf(_ev.label) ? ` [${shiftWordOf(_ev.label)}]` : ''} (${_moveTail})`];   // 5.23-05: 화면과 같은 말 한 벌(확정이면 말 없음 · 예정 · 불일치)
  const sorted = cns.slice().sort((a, b) => String(posOf(map[a])).localeCompare(String(posOf(map[b]))));
  for (const cn of sorted) {
    const v = map[cn] || {};
    const to = v.to ? ` → ${String(v.to).length >= 7 ? `${Number(String(v.to).slice(0, 3))}-${String(v.to).slice(3, 5)}-${String(v.to).slice(5, 7)}` : v.to}` : '';
    lines.push(`${cn}  ${posOf(v)}${to}  ${isoShown(v.iso) || ''} ${v.pod ? 'POD ' + v.pod : ''}${v._keepConf ? ' — 🔵 본선 잔류 확정(선적 EDI)' : ''}`.trimEnd());
  }
  if (_ev && _ev.line) {
    lines.push('', `근거 — ${_ev.line}`);
    if (_ev.label === '예정') lines.push('아직 확정이 아닙니다 — 예정입니다. 양하·선적 플랜을 비교한 뒤 확정됩니다.');   // 5.23
    if (_ev.label === '미확정' || _ev.label === '예측') lines.push(_ev.keepMatch ? '아직 확정이 아닙니다 — 터미널은 선사 메일(본선 잔류)을 반영했고, 선사 시프팅 목록 수정본(또는 EDI 수정본)이 오면 확정으로 바뀝니다.' : '아직 확정이 아닙니다 — 터미널이 작업을 시작해 배정표 이적이 나오면 확정(또는 불일치)으로 바뀝니다.');   // 4.48-03 감사(하-3)
  }
  lines.push('', '커버를 열려면 치워야 하는 통과화물입니다 — 평택 양하분은 세지 않습니다.');
  if (_kcN) lines.push(`🔵 본선 잔류 확정 ${_kcN}대는 선사 지시(평택에서 안 내림)로 선적 EDI 에 실려 있어 양하 대수에서 빼고 시프팅으로 셉니다.`);
  return lines.join('\n') + basis + keepTail;
}

// TallyOne 1.50: "○○ 어디 갔어?" — 지나온 자리를 문장으로.
//   경로가 없으면(옛 컨) buildMovePath 가 orig·actual·현재 세 점으로 복원한다.
function formatMovePathAnswer(results, allContainers, ctx) {
  const pool = (results && results.length ? results : []);
  const cand = pool.filter(c => c && c.cn);
  if (!cand.length) return null;
  if (cand.length > 3) return null;                  // 너무 많으면 경로 답변이 아니다
  return cand.map(c => describeMovePath(c, !!c._comp)).join('\n\n');
}

/** 2.26-10 (검수사 확정 2026-08-24) — *«EDI 보충되면 자동으로 보이는거니 … 다만 누가 미르에게
 *  물으면 EDI가 도착하지 않아서 위치 조회가 안된다는 답은 해줘야 합니다»*
 *
 *  경보로 띄우는 것과 물었을 때 답하는 것은 다르다. 적부도가 늦는 것은 흔한 일이라 경보에서는
 *  뺐지만(diagnostics 2.26-10), **물었는데 빈칸만 주는 것**은 «앱이 모르는 건지 화물이 없는 건지»
 *  를 검수사가 알 수 없게 만든다.
 *  ⇒ 답을 내보내기 전에 한 번 본다. 화물은 있는데 **어느 것도 자리를 모르면** 적부도가 안 온 것이다.
 *  ⚠ 출구가 스무 곳이 넘어 각 자리에 붙이지 않는다 — 내보내는 문 하나를 감싼다. */
function _localAnswerCore(parsed, results, allContainers, ctx = null) {
  // 1.91: «미르야» 단독 호출 — 네, 하고 대답한다(검수사 확정).
  if (parsed.mirHello) return '네, 미르예요 🐱 무엇을 확인해 드릴까요?\n(예: "미르야 이번 선적 계획 어떻게 진행 될것 같아" · "리퍼 몇개" · "브리핑")';
  // ★★★ 2.57: 뜻을 물으면 뜻으로 답한다 — 화법 규칙 2 (검수사 확정 «답을 말하는 방법을 가르쳐 달라»).
  //   종전엔 이 본체에 뜻 분기가 0건이라, 뜻 답안지(mirKnowledge 240선·용어집)를 바깥 겹으로 단
  //   화면(통합검색·작업창)만 뜻이 나오고 양하·선적 탭은 «FR이 뭐야»에 위치를 답했다(검수사 실측).
  //   본체에 넣으면 세 화면이 자동으로 같은 답을 낸다 — 화법 규칙 4 «어디서 물어도 같은 답».
  if (parsed.asking === 'def') {
    let d = parsed._learnedDef || null;   // 3.0: 클로드가 결산으로 써 준 뜻풀이(mir_lexicon def)가 먼저 — 없으면 종전 답안지
    if (!d) { try { d = mirLearnedDef(parsed._raw || ''); } catch (e) { d = null; } }
    if (!d) { try { d = mirKnowledge(parsed._raw || ''); } catch (e) { console.warn('[2.57] 실무지식 답안지 실패:', e); } }
    if (!d) { try { d = generateHowToAnswer(parsed._raw || '', parsed); } catch (e) { console.warn('[2.57] 용어집 답안지 실패:', e); } }
    if (d) {
      //  ★ 2.58 전문가 화법 — 정의에 «지금 이 화면 현황» 한 줄을 얹는다(검수사 «전문지식을 갖고 있는데
      //    초보티를 냅니다» — 전문가는 뜻을 답하며 지금 이 배 이야기로 잇는다). 데이터가 있을 때만 — 지어내지 않는다.
      if (parsed.type && Array.isArray(results) && results.length > 0) {
        const _lbl = ({ fr: 'FR', rf: '리퍼', dg: '위험물', ot: 'OT', tk: '탱크', xray: 'X-RAY', lolo: 'LOLO' })[parsed.type] || String(parsed.type).toUpperCase();
        d += `\n\n(지금 이 화면에 ${_lbl} ${results.length}대가 있습니다 — «${_lbl} 어디»라고 물으시면 자리를 불러드려요)`;
      }
      return d;
    }
    //  화법 규칙 6 — 모르면 모른다고 하고, 지어내지 않는다.
    return '그 말은 아직 못 배웠습니다 😿 지어내지 않을게요.\n뜻을 물으실 땐 «시프팅이 뭐야»처럼, 자리는 «FR 어디», 대수는 «리퍼 몇 대»처럼 말씀해 주시면 압니다.';
  }
  //  ★ 2.58: 방법을 물으면 방법으로 — 실무 지식(상황 문답) → 기능 방법(매뉴얼) → 못 찾으면 종전 경로.
  //  ★ 2.59-01: 답 한 벌을 answerHowCore 로 분리 — 통합검색(홈)도 같은 것을 부른다(화법 규칙 4).
  if (parsed.asking === 'how') {
    const h = answerHowCore(parsed);
    if (h) return h;
    //  방법을 못 찾으면 고백하지 않고 흘려보낸다 — 아래 조회 인텐트가 답할 기회를 남긴다.
  }
  if (!hasAnyCondition(parsed)) return null;
  const desc = describeQuery(parsed);

  // TallyOne 1.27: 시프팅 — 배정목록의 'N' 은 무브 수(양하 1 + 재선적 1)라 컨 대수의 2배다.
  // 2.05-01: 브리핑 후속 버튼 3종 — 수화물·긴급·데미지 (그 자리 즉답, 인라인 카드는 사진 썸네일 동반)
  //  ★ 3.8: 호기–검수원 — 등록 문장은 확인 글(쓰기는 화면 effect), 조회는 ctx.crewAnswer(화면이 항차를 감싼 클로저 — gangShift 와 같은 방식). 갱 배분보다 앞 — «김성일 작업량» 은 사람 답이다.
  {
    const _canCrew = !!(ctx && typeof ctx.crewAnswer === 'function');
    //  ⚠ 저장은 화면 effect 가 한다 — crewAnswer 가 없는 자리(콘앱 mirCore·홈 폴백)는 저장 배선도 없으므로 «기억할게요» 라고 말하면 거짓이다(감사 실측 콘앱)
    if (parsed.crewSet) return _canCrew ? crewSetText(resolveCrewSides(parsed.crewSet, ctx && (ctx.bowStern || ctx.voyage))   /* 3.21 감사: 항차를 통째로 못 싣는 화면(InlineAnswerCard)은 {bow,stern} 만 준다 — 화면 글과 저장부가 같은 재료를 봐야 한다 */, (ctx && (ctx.vslFull || ctx.vsl)) || '', Date.now(), (ctx && ((ctx.voyage && ctx.voyage.info) || ctx.info)) || null, (ctx && ctx.voyage) || null) : '호기별 검수원 등록은 검수앱에서 해 주세요 — 항차 화면(양하·선적 탭)에서 «주간 1호기 홍길동 2호기 김철수», 홈에서는 배 이름을 붙여서요.';
    if (parsed.crewQuery) {
      if (parsed.crewQuery.kind === 'cancel') return '호기 검수원 지우기는 아직 없어요 — 다른 이름으로 다시 말하면 그 조·그 호기가 덮어써져요(«1호기 홍길동»).';
      if (_canCrew) { try { const _ca = ctx.crewAnswer(parsed.crewQuery); if (_ca) return _ca; } catch (e) { console.warn('[3.8] 호기 검수원 답 실패:', e); } }
      if (parsed.crewQuery.kind !== 'poolPlan') return '호기별 검수원은 검수앱 항차 화면(양하·선적 탭)이나 홈에서 배 이름을 붙여 물어봐 주세요 — 예: «SWMM 1호기 누구야».';   // 5.16: 교대표 답이 없으면 아래 갈래로
    }
  }
  //  ★ 2.62: 갱 배분 — 조 단위 «내 작업량». ctx.gangShift 는 화면이 싣는 계산 함수(재료: 베이사전·완료·터미널).
  if (parsed.gangQuery && ctx && typeof ctx.gangShift === 'function') {
    try { const _ga = ctx.gangShift(parsed.gangQuery.n || null); if (_ga) return _ga; } catch (e) { console.warn('[2.62] 갱 배분 실패:', e); }
    return '갱 배분을 내려면 베이사전이 필요해요 — 이 배의 베이 매트릭스가 아직 없습니다.';
  }
  if (parsed.luggQuery && !parsed.digits) {
    const lug = (allContainers || []).filter((c) => c.lugg);
    if (!lug.length) return '🧳 이 항차에 수화물 컨 등록이 없습니다 (선사 메일 기준)';
    const L = [`🧳 수화물 컨 ${lug.length}대 — 여객 수하물, **이적(시프팅) 대상이 아닙니다**`];
    lug.forEach((c) => L.push(`  ${c.cn} — ${posWordOf(c)}${c.luggSeal ? ` · 씰 ${c.luggSeal}` : ''}${c.fe ? ` [${c.fe}]` : ''}`));
    L.push('목록에서 보라 박스로 표시됩니다. 씰·컨번호 사진이 있으면 아래에 뜹니다.');
    return L.join('\n');
  }
  if (parsed.urgentQuery && !parsed.digits) {
    const urg = (allContainers || []).filter((c) => c.urgent);
    if (!urg.length) return '⚡ 이 항차에 긴급 하역 등록이 없습니다 (선사 메일·긴급 리스트 기준)';
    const L = [`⚡ 긴급 하역 ${urg.length}대 — 긴급블럭 최우선`];
    urg.forEach((c) => L.push(`  ${c.cn} — ${posWordOf(c)}${c.rf ? ' ❄' : ''}${c.fe ? ` [${c.fe}]` : ''}`));
    return L.join('\n');
  }
  if (parsed.dmgQuery && !parsed.digits) {
    const ph = ctx && ctx.photos ? Object.values(ctx.photos).filter((p) => p && p.type === 'damage' && p.cn) : [];
    if (!ph.length) return '📷 이 항차에 등록된 데미지가 없습니다 (앱 보고·예약 기준)';
    const byCn = new Map();
    const posOf = new Map((allContainers || []).map((c) => [String(c.cn || '').toUpperCase(), c]));
    ph.forEach((p) => { const C = String(p.cn).toUpperCase(); if (!byCn.has(C)) byCn.set(C, []); byCn.get(C).push(p); });
    const L = [`📷 데미지 등록 ${byCn.size}대 — 실물 확인하세요`];
    for (const [C, arr] of byCn) {
      const c = posOf.get(C);
      const kinds = [...new Set(arr.flatMap((p) => p.damageTypes || []))].join('·');
      L.push(`  ${C} — ${c ? posWordOf(c) : '위치 자료 대기'}${kinds ? ` · ${kinds}` : ''}${arr.some((p) => p.promotedFrom) ? ' (예약분)' : ''}`);
    }
    L.push('사진은 아래 썸네일(작업 탭은 끝4 조회 카드)에서 봅니다.');
    return L.join('\n');
  }
  // 1.89: 관련 선사·담당자 — 결과가 조건에 안 걸렸으면 항차 전체 기준.
  if (parsed.carrierQuery) return formatCarriers(results && results.length ? results : (allContainers || []), ctx);
  if (parsed.shiftingQuery) return formatShifting(ctx);


  // TallyOne 1.50: 경로 답변 — 컨을 특정할 수 있을 때만. 최우선(현재 위치 답보다 먼저).
  if (parsed.movePathQuery) {
    const ans = formatMovePathAnswer(results, allContainers, ctx);
    if (ans) return ans;
  }

  // V7.99-16: 양하신고 점검 — 그날 이상 건 정리. 최우선.
  if (parsed.customsReportQuery) {
    return formatCustomsReport(parsed, allContainers, ctx);
  }

  //  ★ 3.24 — «시간당 몇 개 했어?» — 페이스 한 벌(paceFromRecords)로 답하고 시간대별로 펼친다.
  if (parsed.paceQuery) {
    return formatPace(parsed, allContainers, ctx);
  }

  // V7.99-15: 완료 예정 시각 — 진행 페이스로 계산해 대화체로. progress보다 먼저.
  if (parsed.etaQuery) {
    return formatEta(parsed, allContainers, ctx);
  }

  // V7.99-10 (메모6 수동): 홀드/데크 개수 질문 2종.
  //   tierPlaceCountQuery = "홀드 몇 개 남았어" → 작업 남은 단이 몇 곳인지 + 베이 번호 한 번에.
  //   tierInContextQuery  = "홀드에 몇 개 남았어" → 현재 작업 중인(선택한) 단의 컨 수.
  if (parsed.tierPlaceCountQuery) {
    return formatTierPlaceCount(parsed.tierPlaceCountQuery, allContainers, ctx);
  }
  if (parsed.tierInContextQuery) {
    return formatTierInContext(parsed.tierInContextQuery, allContainers, ctx);
  }

  // M3.3 우선순위
  if (parsed.capacityQuery)  return formatCapacity(parsed, allContainers, ctx);
  if (parsed.vacantQuery)    return formatVacant(parsed, allContainers);
  if (parsed.bayBreakdown)   return formatBayBreakdown(parsed, allContainers);
  if (parsed.tierStackQuery) return formatStack(parsed, allContainers);
  if (parsed.progressQuery)  return formatProgress(parsed, results, allContainers, ctx);   // 2.55: 두 숫자(실제·앱)

  // 무게 합계
  if (parsed.weightSum) {
    const totalKg = results.reduce((s, c) => s + (parseInt(c.wt, 10) || 0), 0);
    const lines = [`📊 ${desc} 총 ${results.length}대`,
                   `⚖️ 총중량: ${formatWt(totalKg)} (${totalKg.toLocaleString()}kg)`];
    if (results.length > 0 && results.length <= 30) {
      lines.push('', '컨별 무게:');
      results.slice(0, 30).forEach(c => {
        lines.push(`  • ${c.cn || '?'} (${posWordOf(c)}): ${formatWt(c.wt || 0)}`);
      });
    }
    return lines.join('\n');
  }

  // V7.90-02: 베이 분포 — 명시 질문이거나, 위치 질문인데 결과가 많으면(개별 나열 무의미) 분포로
  if (parsed.bayDistQuery || (parsed.posQuery && results.length > 5)) return formatBayDist(desc, results, parsed);
  if (parsed.dupL4Query) return formatDupL4(desc, results);   // TallyOne 1.17: 중복 질문은 목록보다 먼저
  // 1.85-07 (검수사 확정 «양하는 볼수 있습니다. 선적은 작업시 볼수 없습니다. 그래서 전체 리스트를 보여 줘야 합니다»):
  //   LOLO 질의 — 양하는 덱플랜 지정(갠트리)만, **선적은 자리 지정이 없으므로 전체 리스트**가 곧 작업 대상.
  if (parsed.type === 'lolo' && ctx?.mode === 'loading') {
    const all = (allContainers || []).filter(c => (c._mode ? c._mode === 'loading' : true));
    if (!all.length) return '📭 선적 리스트가 아직 없습니다';
    return formatLocationList('LOLO 선적 — 자리 지정 없이 전체가 대상', all, parsed);
  }
  if (parsed.posQuery || parsed.listQuery) {
    // 1.85-05: «LOLO 리스트는?» — '리스트'가 listQuery 로 먼저 잡혀 0건이 «없음»으로만 나왔다. 사정을 말한다.
    if (parsed.type === 'lolo' && !results.length) return '🏗 갠트리(낙지) 지정 자료가 아직 없습니다 — 선사 덱플랜이 오면 대상이 여기 잡힙니다. 지금은 리스트 전체가 검수 대상입니다.';
    return splitByModeAnswer(results, parsed, (rs) => formatLocationList(desc, rs, parsed));
  }
  if (parsed.isStat) return formatStats(desc, results, parsed);   // 4.15-01: parsed — «리퍼 엠티» 를 콕 집어 물으면 구분 표기 없이

  // 베이 단독 → 베이 통계
  if (parsed.bay) {
    if (results.length === 0) return `📭 ${parsed.bay}번 베이 없음`;
    return formatBayStats(parsed.bay, results);
  }

  // 강한 조건 자동 위치 리스트
  const hasStrong = parsed.pol || parsed.pod || parsed.portAny ||
                    parsed.dgClass || parsed.un || parsed.zone ||
                    (parsed.temp !== null) || parsed.mode ||
                    parsed.weightMin !== null || parsed.weightMax !== null ||
                    (parsed.type && parsed.type !== 'rf');
  // 1.85-01 (검수사 확정 «브리핑 자료 답변 버튼은 컨번호나 실번호를 볼려고 하는것 보다 그것들의 정보를 보고자 함»):
  //   특수화물 타입(리퍼·X-RAY 포함)은 대수와 무관하게 **정보 답**을 낸다 — 종전엔 리퍼가 null 로 떨어져
  //   작업 카드(실번호·양하확인)가 떴다(검수사 실측). 다대는 베이 분포(온도·클래스 집계), ≤5 는 나열+컨별 상세.
  if (SPECIAL_TYPES.includes(parsed.type)) {
    if (!results.length) {
      // 1.85-05: 0건도 즉답 — 종전엔 null 로 떨어져 작업 카드가 떴다. LOLO 는 «지정 자료 미도착»을 구분해 말한다.
      if (parsed.type === 'lolo') return '🏗 갠트리(낙지) 지정 자료가 아직 없습니다 — 선사 덱플랜이 오면 대상이 여기 잡힙니다. 지금은 리스트 전체가 검수 대상입니다.';
      return `📭 ${desc} 없음`;
    }
    const _sp = splitByModeAnswer(results, parsed,
      (rs) => (rs.length > 5 ? formatBayDist(desc, rs, parsed) : formatLocationList(desc, rs, parsed)));
    //  ★ 2.57 화법 규칙 3 — 갈래 표시 없는 특수화물 한 낱말(«FR»)은 요약이 나간다. 전체가 필요하면
    //    «목록» 한 마디면 된다(listQuery 가 이미 «목록»을 알아듣는다 — 상태 저장 없이 후속이 선다).
    if (_sp && results.length > 5 && !parsed.listQuery && !parsed.posQuery && !parsed.bayDistQuery && !parsed.isStat) {
      return _sp + '\n\n(전체 목록이 필요하면 «' + String(parsed.type || '').toUpperCase() + ' 목록» 이라고 말씀해 주세요)';
    }
    return _sp;
  }
  if (hasStrong && results.length >= 2) return formatLocationList(desc, results, parsed);

  return null;
}

// ─── 헬퍼 함수들 ───

//  ★ 4.20 후속·감사 (Fable 판정 ④-4 · 중-5 · 규범 §4-4): 평택분 행 판정 한 벌 — 양하는 행에 찍힌 평택 표식(_ptk — 미르 펼치기·_normalize·콘앱이 utils.ptkDischargeUnitsOf 한 벌로 찍는다)을 먼저 본다.
//    «양하 몇 대» 와 브리핑 «양하 평택 N대»·단(갑판·홀드)별 남은 수가 같은 집합(세관 목록 + 추가분 − 시프팅)을 센다. 표식이 없는 행만 종전 POD 판정. 선적은 종전 그대로(POL).
const _ptkRow = (c, mode) => (mode === 'discharge' ? (typeof c._ptk === 'boolean' ? c._ptk : isPyeongtaekPort(c.pod)) : isPyeongtaekPort(c.pol));
export const ptkRowOf = _ptkRow;   // 4.39-01: 미르 «작업 분석» 이 브리핑과 같은 평택분 판정을 쓴다

// V7.99-10 (메모6 수동): "홀드 몇 개 남았어" — 작업 남은 단(홀드/데크)이 몇 곳인지 + 베이 번호 한 번에.
//   되묻지 않게 곳수와 베이를 같이: "4, 12, 20 3곳입니다".
function formatTierPlaceCount(tier, allContainers, ctx) {
  const mode = ctx?.mode || 'discharge';
  const bayPairs = ctx?.bayPairs || {};
  const groupCenterOf = (bayStr) => {
    const b = parseInt(bayStr, 10);
    if (!Number.isFinite(b)) return null;
    if (b % 2 === 0) return b;
    const p = bayPairs?.[String(b)];
    if (p) return (b + parseInt(p, 10)) / 2;
    return b;
  };
  const isDeck = (c) => parseInt(c.tier, 10) >= 80;
  const isPtk = (c) => _ptkRow(c, mode);   // 4.20 감사: 평택분 행 판정 한 벌
  // 작업 남은(미완료·평택분) 컨 중 해당 단에 있는 것 → 그룹(center)별로 모음
  const centers = new Set();
  allContainers.forEach(c => {
    if (!isPtk(c) || c._comp) return;
    if (tier === 'deck' ? !isDeck(c) : isDeck(c)) return;
    const ctr = groupCenterOf(c.bay);
    if (ctr != null) centers.add(ctr);
  });
  const label = tier === 'deck' ? '데크' : '홀드';
  const sorted = [...centers].sort((a, b) => a - b);
  if (sorted.length === 0) return `작업할 ${label}가 남지 않았습니다.`;
  const bayList = sorted.map(c => String(c)).join(', ');
  return `${bayList} ${sorted.length}곳입니다.`;
}

// V7.99-10 (메모6 수동): "홀드에 몇 개 남았어" — 현재 작업 중인(선택한) 단의 남은 컨 수.
//   ctx.selectedGroup·selectedTier 없으면 어느 단인지 안내.
function formatTierInContext(tier, allContainers, ctx) {
  const label = tier === 'deck' ? '데크' : '홀드';
  if (ctx?.selectedGroup == null) {
    return `먼저 작업할 베이와 ${label}를 선택하세요. 그러면 그 ${label}에 남은 개수를 알려드립니다.`;
  }
  const mode = ctx?.mode || 'discharge';
  const bayPairs = ctx?.bayPairs || {};
  const selectedGroup = ctx.selectedGroup;
  const groupCenterOf = (bayStr) => {
    const b = parseInt(bayStr, 10);
    if (!Number.isFinite(b)) return null;
    if (b % 2 === 0) return b;
    const p = bayPairs?.[String(b)];
    if (p) return (b + parseInt(p, 10)) / 2;
    return b;
  };
  const isDeck = (c) => parseInt(c.tier, 10) >= 80;
  const isPtk = (c) => _ptkRow(c, mode);   // 4.20 감사: 평택분 행 판정 한 벌
  const remain = allContainers.filter(c =>
    isPtk(c) && !c._comp && groupCenterOf(c.bay) === selectedGroup &&
    (tier === 'deck' ? isDeck(c) : !isDeck(c))
  );
  // 베이 라벨
  const bays = [...new Set(remain.map(c => parseInt(c.bay, 10)))].sort((a, b) => a - b);
  const bayLbl = bays.length ? bays.join('·') + '번' : String(selectedGroup) + '번';
  return `${bayLbl} ${label}에 ${remain.length}개 남았습니다.`;
}

function formatStats(desc, results0, parsed = null) {
  const results = dropFilledBookingSlots(results0);   // 3.26: 부킹 자리(예상 EDI)와 그 자리를 채운 실번호를 두 번 세지 않는다(항차·모드별)
  if (results.length === 0) return `📊 ${desc}: 0대`;
  const fCount = results.filter(c => c.fe === 'F').length;
  const eCount = results.filter(c => c.fe === 'E').length;
  const dCount = results.filter(c => c._mode === 'discharge').length;
  const lCount = results.filter(c => c._mode === 'loading').length;
  const deckCount = results.filter(c => parseInt(c.tier, 10) >= 80).length;
  const holdCount = results.filter(c => {
    const t = parseInt(c.tier, 10);
    return !isNaN(t) && t < 80;
  }).length;
  const lines = [`📊 ${desc}: ${results.length}대`];
  const sub = [];
  //  ★ 4.15-01 (검수사 2026-10-09 15:37 «40앰티중 리퍼 엠티가 섞여 있다면 총엠티 몇개 일반 몇개 리퍼엠티 몇개를 구분해서 표기»): 리퍼 엠티가 있으면 «Empty 43(일반 2 · 리퍼 엠티 41)».
  //    «리퍼 엠티 몇 대» 처럼 리퍼를 콕 집어 물으면(parsed.type rf) 답이 곧 리퍼 엠티 수라 «일반 0» 구분을 붙이지 않는다(Fable 판정 2026-10-09) — 구분은 엠티 전체를 물을 때만.
  const eRfCount = (parsed && parsed.type === 'rf') ? 0 : results.filter(c => c.fe === 'E' && isEmptyReefer(c)).length;
  if (fCount + eCount > 0) sub.push(`Full ${fCount} / ${emptySplitLabel(eCount, eRfCount, 'Empty')}`);
  if (dCount + lCount > 0) sub.push(`양하 ${dCount} / 선적 ${lCount}`);
  if (deckCount + holdCount > 0) sub.push(`갑판 ${deckCount} / 홀드 ${holdCount}`);
  if (sub.length > 0) lines.push(sub.join(' · '));
  //  ★ 4.20 (검수사 2026-10-10 00:02 «그 추가분은 세관에 목록에 없지만 실제 양하된 컨테이너로 신고 대상입니다»): 양하 평택분 안의 추가분(utils.ptkDischargeUnitsOf 가 찍은 _extraOfList)을 한 토막 밝힌다.
  const _ex = results.filter((c) => c._extraOfList && c._mode === 'discharge');
  if (_ex.length) lines.push(extraOfListNote(_ex.length, _ex[0]._extraBasis));
  //  ★ 4.58 — MFN(터미널엔 있고 메일 양하 리스트엔 없는 컨 · utils.ptkDischargeUnitsOf 가 찍은 _mfn) — 양하 총계 옆에 «(리스트 234 + MFN 44)» 한 토막.
  const _mf = results.filter((c) => c._mfn && c._mode === 'discharge');
  if (_mf.length) lines.push(mfnNote(_mf.length, results.filter((c) => c._mode === 'discharge').length, _ex.length) + ' — MFN 은 화물은 있으나 양하 리스트(적하목록)에 없는 컨입니다.');
  return lines.join('\n');
}

function formatBayStats(bay, results) {
  const fCount = results.filter(c => c.fe === 'F').length;
  const eCount = results.filter(c => c.fe === 'E').length;
  const deckCount = results.filter(c => parseInt(c.tier, 10) >= 80).length;
  const holdCount = results.filter(c => {
    const t = parseInt(c.tier, 10);
    return !isNaN(t) && t < 80;
  }).length;
  const totalKg = results.reduce((s, c) => s + (parseInt(c.wt, 10) || 0), 0);
  const rfCount = results.filter(c => isFullReefer(c)).length;   // 4.15 (§7.8-⑪): 답 속 «리퍼 N» 은 풀 리퍼 한 벌
  const dgCount = results.filter(c => c.dg).length;
  const compCount = results.filter(c => c._comp).length;

  const lines = [`📊 ${bay}번 베이: 총 ${results.length}대`];
  const eRfCount = results.filter(c => c.fe === 'E' && isEmptyReefer(c)).length;   // 4.15-01: 엠티 구분(리퍼 엠티) — 아래 «특수: 리퍼» 에는 안 더한다
  lines.push(`Full ${fCount} / ${emptySplitLabel(eCount, eRfCount, 'Empty')} · 갑판 ${deckCount} / 홀드 ${holdCount}`);
  lines.push(`⚖️ 총중량 ${formatWt(totalKg)}`);
  if (compCount > 0) lines.push(`✅ 완료 ${compCount}/${results.length} (${Math.round(compCount/results.length*100)}%)`);
  if (rfCount > 0 || dgCount > 0) {
    const sp = [];
    if (rfCount > 0) sp.push(`리퍼 ${rfCount}`);
    if (dgCount > 0) sp.push(`위험물 ${dgCount}`);
    lines.push(`특수: ${sp.join(' / ')}`);
  }
  return lines.join('\n');
}

// V7.90-02: 베이 분포 답변 — "리퍼가 몇 번 베이에 있어?" 첫 줄은 음성으로 읽히므로 베이 나열.
// 2.06-05 (검수사 메모 «브리핑에서 실오류 내용이 없던데 모르는 대답을 하네요?»): auditSeals 는
//   형식 점검(중복·혼입·자리수)만 보고 **실오류(sl_history 수정 기록)·실번호 불일치(sl_conflict)** 를
//   안 봤다 — 불일치가 있어도 «이상 없음»이라 답하던 원인. ContainerList(1.8-03·2.05-06)와 같은 판정.
// 2.06-06 (검수사 확정 «리스트끼리 다름이면 혼동 — 리스트의 출처도 알려줘야 합니다. 신고리스트와 틀리면
//   실오류, 선사리스트끼리 틀리고 신고리스트와 맞는게 있다면 관심 대상»): 불일치는 출처와 등급으로 말한다.
//   신고리스트(세관) 식별은 파일명 — 적하목록·CDL·세관·MANIFEST·신고 (STMJ 2643E 실증: 세관 CDL 도 리스트로 업로드됨).
// 2.06-08 (검수사 확정 «Excel_YYYYMMDDHHMMSS.xls 이것이 세관리스트 입니다. 파일명 형식과 내용을 보면
//   일관될것입니다» — 실측: 2719E·8/1자 두 파일 모두 헤더 MSN·M-B/L·화물구분·Seal No 1/2/3 동일):
//   세관 조회본 파일명 패턴 `Excel_숫자14자리`도 세관리스트로 인식한다.
const _isCustomsSrc = isCustomsSrc;   // 4.49: utils 한 벌(firebase 저장 문지기와 같은 식)
// 2.06-06 (검수사 최종 단순화 «세관리스트와 다르면 실오류 의심으로 표기. 자료중 세관리스트가 빠진 선박은
//   세관리스트를 첨부해 주세요 라고 알림»): 판정은 두 가지뿐 —
//   suspect = 선사 값이 세관(신고)값과 다름 → 실오류 의심
//   pending = 선사 리스트끼리 다른데 세관리스트가 아직 없음 → 세관리스트 도착 시 판정
//   그리고 «선사 자료 부족을 세관리스트로 보충한 컨(선사 값 없음)»은 비교 제외 — 어차피 세관자료(검수사 확정).
//   hasCustoms: 이 항차 자료에 세관리스트가 하나라도 있는가 — 없으면 첨부 요청 알림을 띄운다.
export function sealIssuesOf(containers) {
  const errs = [], confs = [];
  let hasCustoms = false;
  for (const c of containers || []) {
    if (_isCustomsSrc(c._source) || _isCustomsSrc(c.sl_src)) hasCustoms = true;   // 2.06-11: 채택 씰 출처(sl_src)도 근거 — 세관 올린 뒤 선사 리스트가 _source 를 덮어도 유지
    const hist = sealConflictOf(c);   // 4.49-02: RF CONTAINER LIST 실은 뺀다(검수사 «실번호는 본리스트»)
    if (hist.some((h) => _isCustomsSrc(h.src) || (Array.isArray(h.alsoSrc) && h.alsoSrc.some(_isCustomsSrc)))) hasCustoms = true;
    //  4.49: 실오류는 한 벌(utils.sealCheckOf) — 검수원이 고친 기록이 있고 실물이 알려진 실 어느 것과도 다를 때(하나만 맞으면 맞음) · 신고 끝자리 잘림(안 고쳐도 실오류).
    const _sk = sealCheckOf(c);
    if (_sk.error) { errs.push({ cn: c.cn, kind: sealErrKind(_sk), from: _sk.from, to: _sk.actual, trunc: _sk.trunc || _sk.short, zero: _sk.zero, edited: _sk.edited, miss: !!(_sk.mark || _sk.unknown), text: sealErrText(_sk, c.sl) }); continue; }
    if (_sk.edited) continue;   // 고쳤지만 알려진 실 가운데 하나와 맞다 — 실오류 아님(리스트끼리 다름도 실물로 풀렸다)
    const seen = new Map();   // 값 → 출처들 (값은 문자 그대로 — 정규화 금지)
    for (const h of hist) {
      const v = String(h.sl || '').trim().toUpperCase();
      if (!v) continue;
      if (!seen.has(v)) seen.set(v, []);
      for (const src of [h.src, ...(Array.isArray(h.alsoSrc) ? h.alsoSrc : [])].map((x) => String(x || '').trim())) if (src && !seen.get(v).includes(src)) seen.get(v).push(src);   // 4.87: 알파벳만 빠진 짝의 출처(alsoSrc)도 이 실의 근거
    }
    if (seen.size < 2) continue;
    const entries = [...seen.entries()].map(([v, srcs]) => ({ v, srcs,
      customs: srcs.some(_isCustomsSrc),
      carrier: srcs.length === 0 || srcs.some(x => !_isCustomsSrc(x)) }));
    const carrierVals = entries.filter(e => e.carrier);
    const customsVals = entries.filter(e => e.customs);
    if (!carrierVals.length) continue;   // 세관자료로 보충된 값뿐 — 비교 대상 아님
    if (customsVals.length) {
      if (carrierVals.some(e => customsVals.every(cv => cv.v !== e.v)))
        confs.push({ cn: c.cn, vals: entries.map(e => e.v), entries, grade: 'suspect', note: '세관리스트와 다름 — 실오류 의심' });
      // 선사 값이 전부 세관값과 일치하면 문제 없음 — 표기 안 함
    } else {
      confs.push({ cn: c.cn, vals: entries.map(e => e.v), entries, grade: 'pending', note: '선사 리스트끼리 다름 — 세관리스트 도착 시 판정' });
    }
  }
  return { errs, confs, hasCustoms };
}

// V7.90-05: 실번호 점검 전용 답변 ("실번호 점검" 질문)
//  ★ 4.39-02 — 예상 실오류(주의 박스 4.36 과 같은 판정 utils.sealFormatAnomalies 한 벌). 검수사 2026-10-20 16:37 «미르야 실오류 하나 있었는데 왜 안알려줬어?» ·
//    16:46 «같은 패턴실이 많았는데 그중 하나만 자릿수 부족 이상하다고 안봄» — 미르 «실번호 점검»·브리핑·작업 분석이 주의 박스의 예상 실오류를 보지 않았다.
//    리스트(records)를 받으면 그것으로(주의 박스와 같은 표본 · 두 앱 같은 수), 없으면 컨 행으로 센다. 넘겨받은 컨에 든 것만 돌려준다. 검수원이 고친 컨은 빠진다(고친 뒤는 «실오류» 로).
export function sealPredictOf(containers, recordsList, ediList) {
  try {
    const cnSet = new Set((containers || []).map((c) => String((c && c.cn) || '').toUpperCase()).filter(Boolean));
    const lists = (Array.isArray(recordsList) ? recordsList : [recordsList]).filter((r) => r && typeof r === 'object' && Object.keys(r).length);
    //  EDI 실 — 항차 EDI(검수앱)가 있으면 그것, 없으면 행의 slEdi(콘앱 행 — cone.html _ediRowOf 가 EDI 실을 싣는다). 같은 짧은 실을 EDI 도 말하면 새 «자릿수 부족» 갈래에서 뺀다(utils 주석).
    const edi = {};
    for (const e of (Array.isArray(ediList) ? ediList : [ediList])) Object.assign(edi, ediSealMapOf(e && typeof e === 'object' ? e : {}));
    for (const c of containers || []) { const cn = String((c && c.cn) || '').toUpperCase(); if (cn && !edi[cn] && c.slEdi) edi[cn] = String(c.slEdi); }
    let out = [];
    if (lists.length) { for (const r of lists) out = out.concat(sealFormatAnomalies(r, { edi })); }
    else { const recs = {}; for (const c of containers || []) if (c && c.cn) recs[c.cn] = { sl: c.sl, sl_orig: c.sl_orig, sl_history: c.sl_history, sl_src: c.sl_src, sl_conflict: c.sl_conflict, op: c.op }; out = sealFormatAnomalies(recs, { edi }); }   // 4.49 감사(하-4): 고친 기록·다른 자료 실도 넘겨야 «이미 고친 컨·이미 실오류인 컨 제외» 가 이 길에서도 먹는다
    const seen = new Set();
    //  미르는 검수사가 정한 두 꼴만 말한다 — «자릿수 부족실»(숫자 자릿수가 그 선사 대표 모양보다 모자람 — MCAP 639N MLPH+6 ↔ PH+7) · «컨넘버랑 동일한 실»(검수사 2026-10-19 «알림은 자릿수 부족실 2 컨넘버랑 동일한 실 1»).
    //    접두가 다른 씰(다른 회사 씰 — RZOR R106E 선적 LYG·HS·SKR·LF·ES·BHGJ 10건)은 주의 박스에만 남기고 말·브리핑으로 늘어놓지 않는다(소리 브리핑이 시끄러워진다).
    return out.filter((x) => x && (x.kind === 'cn' || x.short) && cnSet.has(x.cn) && !seen.has(x.cn) && seen.add(x.cn));
  } catch (e) { console.warn('[실번호] 예상 실오류 판정 실패 — 이 줄만 뺍니다:', e && e.message); return []; }
}
//  4.39-02 (감사 E1) — 콘앱 행(cone.html _ediRowOf)에는 실 칸(sl·sl_orig·sl_history…)이 없어 실번호 점검이 «점검할 실번호 데이터가 없습니다» 로 갈렸다.
//    리스트(records)를 받으면 행에 없는 실 칸만 리스트 값으로 채운다(있는 칸은 그대로 — 검수앱 행은 바뀌지 않는다).
const _SEAL_KEYS = ['sl', 'sl_orig', 'sl_history', 'sl_src', 'sl_conflict', '_source', 'eseal', 'eseal_orig', 'sl_alt'];   // 4.49 감사(중-3): 보조실(sl_alt)도
function _withRecordSeals(cs, recordsList) {
  const lists = (Array.isArray(recordsList) ? recordsList : [recordsList]).filter((r) => r && typeof r === 'object' && Object.keys(r).length);
  if (!lists.length) return cs || [];
  const byCn = {};
  for (const r of lists) for (const [cn, rec] of Object.entries(r)) if (rec && typeof rec === 'object') byCn[String(rec.cn || cn).toUpperCase()] = rec;
  return (cs || []).map((c) => {
    const rec = c && c.cn ? byCn[String(c.cn).toUpperCase()] : null;
    if (!rec) return c;
    let o = null;
    for (const k of _SEAL_KEYS) if ((c[k] === undefined || c[k] === null) && rec[k] !== undefined && rec[k] !== null) (o || (o = { ...c }))[k] = rec[k];
    return o || c;
  });
}
export function generateSealAuditAnswer(containers0, modeLabel, recordsList = null, ediList = null) {
  const containers = _withRecordSeals(containers0, recordsList);   // 4.39-02 감사 E1: 콘앱 행에 리스트 실 칸을 채운다
  const audit = auditSeals(containers || []);
  const { errs, confs, hasCustoms } = sealIssuesOf(containers);   // 2.06-05·06: 실오류·불일치 합류(세관 기준)
  //  4.39-02: 예상 실오류 — auditSeals 가 이미 올린 컨(컨번호 혼입 등)은 겹쳐 세지 않는다
  const pre = sealPredictOf(containers, recordsList, ediList).filter((x) => !audit.items.some((it) => String(it.cn || '').includes(x.cn)) && !errs.some((e) => String(e.cn || '').toUpperCase() === x.cn));   // 5.84-01: 실오류로 센 컨은 예상에서 뺀다
  if (!audit.checked && !errs.length && !confs.length && !pre.length) return `📭 ${modeLabel} — 점검할 실번호 데이터가 없습니다 (양하리스트 업로드 필요)`;
  //  4.87-02 (검수사 2026-11-11 04:36 «형식이 다른 17개를 보여 달라고 했을때도 같은 대답을 했습니다»): 알파벳만 빠져 같은 실로 본 컨도 숨기지 않고 한 줄로 적는다(실오류는 아니다).
  const _drop = sealAlphaDropOf(containers).filter((d) => !errs.some((e) => e.cn === d.cn));
  const _dropLine = _drop.length ? `ℹ 알파벳만 빠진 실 ${_drop.length}대(${_drop.map((d) => String(d.cn || '')).join('·')}) — 같은 실로 봅니다 (예 「${_drop[0].full}」 ↔ 「${_drop[0].short}」)` : '';
  if (!audit.items.length && !errs.length && !confs.length && !pre.length) return `✅ ${modeLabel} 실번호 점검 — ${audit.checked}건 모두 이상 없음 (실오류·불일치 기록도 없음)` + (_dropLine ? `\n${_dropLine}` : '');
  //  4.49-04 (검수사 2026-10-25 12:49 «자릿수 하나 부족한건 실오류가 맞는데 의심대상은 너무 많습니다. 그런건 한마디면 족합니다. 실 패턴이 틀리니 유의해야한다고 건건마다 불러주면 보기도 힘들고 듣기도 힘듭니다»):
  //    실오류·예상 실오류(자릿수 부족)·형식 점검은 한 대씩, «세관 실과 모양이 다른 의심»·«선사 리스트끼리 다름» 은 한마디로(MAMP 641N 머스크 Shipper Seal 18대가 한 대씩 18줄로 나오던 것).
  const _listed = audit.items.length + errs.length + pre.length;
  const lines = [_listed ? `🔍 ${modeLabel} 실번호 주의 ${_listed}건 (점검 ${audit.checked}건 중)` : `🔍 ${modeLabel} 실번호 점검 — 확정할 실오류 없음 (점검 ${audit.checked}건 중)`];
  for (const e of errs) lines.push(e.miss ? `• ${e.cn} — ⚠ 실오류: ${e.text} (세관 신고 사안)` : `• ${e.cn} — ⚠ 실오류: 리스트 「${e.from}」 → 실물 「${e.to}」 (세관 신고 사안)`);
  for (const x of pre) lines.push(`• ${x.cn} — 🔎 예상 실오류: 리스트 「${x.seal}」 — ${x.why} · 실물 확인`);
  const _l4 = (arr) => arr.map((f) => String(f.cn || '')).join('·');   // 4.87: 대수를 말했으면 그 컨을 전부 적는다(검수사 2026-11-10 20:25 «17개가 형식이 틀리다고 하면서 17개를 보여주지 않는 것도 문제») — 한 줄에 끝 4자리만
  const _inPre = (f) => pre.some((x) => x.cn === f.cn);   // 예상 실오류로 이미 한 대씩 말한 컨은 한마디 줄에 또 세지 않는다(4.49-04 감사)
  const _sus = confs.filter((f) => f.grade === 'suspect' && !_inPre(f)), _pen = confs.filter((f) => f.grade !== 'suspect' && !_inPre(f));
  if (_sus.length) lines.push(`🔎 리스트 실이 세관 실과 모양이 다른 컨 ${_sus.length}대(${_l4(_sus)}) — 실 패턴이 달라 보이니 유의하세요 · 실물 확인`);
  if (_pen.length) lines.push(`🔎 선사 리스트끼리 실이 다른 컨 ${_pen.length}대(${_l4(_pen)}) — 세관리스트가 오면 판정합니다`);
  if (!hasCustoms && confs.length) lines.push('📋 이 항차 자료에 세관리스트가 없습니다 — **세관리스트를 첨부해 주세요.** 실오류 판정은 세관리스트 기준입니다.');
  for (const it of audit.items) lines.push(`• ${it.cn} 「${it.seal}」 — ${it.reason}`);
  if (_dropLine) lines.push(_dropLine);
  return lines.join('\n');
}

//  ★ 4.87-02 — 알파벳만 통째로 빠져 같은 실로 본 컨(utils.sealConflictOf 가 숫자뿐인 짝을 흡수하며 alsoSrc 를 남긴 것). 실오류가 아니라 알림용이다.
export function sealAlphaDropOf(containers) {
  const out = [];
  for (const c of containers || []) {
    const h = sealConflictOf(c).find((x) => x.alphaDrop && Array.isArray(x.alsoSrc) && x.alsoSrc.length);
    if (!h) continue;
    const full = String(h.sl || '').trim().toUpperCase();
    out.push({ cn: c.cn, full, short: full.replace(/^[A-Z]+/, '') });
  }
  return out;
}

//  ★ 4.87-02 — 실번호 점검 답 뒤의 후속 물음(«형식이 다른 17개 보여줘»·«그 3대 뭐야»)에 내는 상세 — 점검 답이 한마디로 줄인 것까지 한 대씩 두 값을 적는다.
//    검수사 2026-11-11 04:37 «문제를 찾아서 알려는 주는데 후속 질문에 답을 못한다는것입니다». 판정은 점검 답과 같은 함수(sealIssuesOf·sealPredictOf·auditSeals) 한 벌이다.
export function generateSealDetailAnswer(containers0, modeLabel, recordsList = null, ediList = null) {
  const containers = _withRecordSeals(containers0, recordsList);
  const audit = auditSeals(containers || []);
  const { errs, confs } = sealIssuesOf(containers);
  const pre = sealPredictOf(containers, recordsList, ediList).filter((x) => !audit.items.some((it) => String(it.cn || '').includes(x.cn)) && !errs.some((e) => String(e.cn || '').toUpperCase() === x.cn));   // 5.84-01: 실오류로 센 컨은 예상에서 뺀다
  const drop = sealAlphaDropOf(containers).filter((d) => !errs.some((e) => e.cn === d.cn));
  const lines = [];
  for (const e of errs) lines.push(e.miss ? `• ${e.cn} — ⚠ 실오류: ${e.text}` : `• ${e.cn} — ⚠ 실오류: 리스트 「${e.from}」 → 실물 「${e.to}」`);
  for (const x of pre) lines.push(`• ${x.cn} — 🔎 예상 실오류: 리스트 「${x.seal}」 — ${x.why}`);
  for (const f of confs) {
    if (pre.some((x) => x.cn === f.cn)) continue;
    lines.push(`• ${f.cn} — ${f.grade === 'suspect' ? '세관 실과 모양이 다름' : '선사 리스트끼리 다름'}: ${f.entries.map((e) => `「${e.v}」(${e.customs ? '세관' : '선사'})`).join(' ↔ ')}`);
  }
  for (const d of drop) lines.push(`• ${d.cn} — 알파벳만 빠짐(같은 실): 「${d.full}」 ↔ 「${d.short}」`);
  for (const it of audit.items) lines.push(`• ${it.cn} 「${it.seal}」 — ${it.reason}`);
  if (!lines.length) return `✅ ${modeLabel} — 따로 보여드릴 실번호가 없습니다 (실오류·불일치·형식 다름 0대)`;
  return [`📋 ${modeLabel} 실번호 상세 ${lines.length}대`, ...lines].join('\n');
}

//  ★ 4.87-03 — 문제를 알렸으면 «해결 방법»과 «해결됐나»까지 답한다(검수사 2026-11-11 06:32 «문제를 알리고는 후속 질문에 답하는게 아직도 부족합니다» · 04:37 «문제 알림 문제상세보기 해결방법제시 해결 결과 유무등 문제를 제시 했으면 해결까지 미르는 답을 할줄 알아야 합니다»).
//    판정은 점검 답·상세 답과 같은 함수(sealIssuesOf·sealPredictOf·auditSeals·sealAlphaDropOf) 한 벌 — 여기는 그 결과를 {cn, kind} 목록으로 줄여 «처음»과 «지금»을 견준다.
//    kind — err 실오류(trunc 는 신고 끝자리 잘림·여섯 자리, zero 는 앞자리 0 빠짐 — 둘 다 검수원이 고친 기록이 없을 때) · pre 예상 실오류 · sus 세관 실과 모양 다름 · pen 선사 리스트끼리 다름 · audit 중복·혼입·형식 · drop 알파벳만 빠짐(실오류 아님 — 견주지 않는다).
export function sealProblemListOf(containers0, recordsList = null, ediList = null) {
  const containers = _withRecordSeals(containers0, recordsList);
  const audit = auditSeals(containers || []);
  const { errs, confs } = sealIssuesOf(containers);
  const pre = sealPredictOf(containers, recordsList, ediList).filter((x) => !audit.items.some((it) => String(it.cn || '').includes(x.cn)) && !errs.some((e) => String(e.cn || '').toUpperCase() === x.cn));   // 5.84-01: 실오류로 센 컨은 예상에서 뺀다
  const drop = sealAlphaDropOf(containers).filter((d) => !errs.some((e) => e.cn === d.cn));
  const out = [];
  for (const e of errs) out.push({ cn: String(e.cn || ''), kind: 'err', trunc: !!e.trunc && !e.edited, zero: !!e.zero && !e.edited });
  for (const x of pre) out.push({ cn: String(x.cn || ''), kind: 'pre' });
  for (const f of confs) { if (pre.some((x) => x.cn === f.cn)) continue; out.push({ cn: String(f.cn || ''), kind: f.grade === 'suspect' ? 'sus' : 'pen' }); }
  for (const it of audit.items) out.push({ cn: String(it.cn || ''), kind: 'audit' });
  for (const d of drop) out.push({ cn: String(d.cn || ''), kind: 'drop' });
  return out;
}
const _SEAL_KIND_KR = { err: '실오류', pre: '예상 실오류', sus: '세관 실과 모양 다름', pen: '선사 리스트끼리 다름', audit: '중복·혼입·형식' };
//  끝 4자리로 줄이되, 점검 답이 이미 «1234·5678»(중복 쌍)·«외 N대» 로 적은 이름표는 그대로 둔다
const _l4s = (arr) => arr.map((x) => { const c = String(x.cn || ''); return /[·\s외]/.test(c) ? c : c; }).join('·');
/** «어떻게 해결해» — 점검에 걸린 종류마다 할 일을 적는다(앱 매뉴얼의 「실번호 넣기·고치기」 그대로 — 새 절차를 지어내지 않는다). */
export function generateSealRemedyAnswer(list, modeLabel) {
  const by = (k) => (list || []).filter((x) => x.kind === k);
  const lines = [];
  const e = by('err'), p = by('pre'), s = by('sus'), n = by('pen'), a = by('audit'), d = by('drop');
  const eTr = e.filter((x) => x.trunc), eZr = e.filter((x) => x.zero), eFix = e.filter((x) => !x.trunc && !x.zero);   // 고친 기록이 있는 것만 «이미 고친 건»
  if (eFix.length) lines.push(`⚠ 실오류 ${eFix.length}대(${_l4s(eFix)}) — 실물 번호로 이미 고친 건이라 신고 정정만 남았습니다. 세관 신고 사안이라 세관리스트·실물과 한 번 더 맞춰 보고, 컨 상세의 「수정 이력」에 남았는지 확인하세요.`);
  if (eTr.length) lines.push(`⚠ 신고 끝자리가 잘린 실오류 ${eTr.length}대(${_l4s(eTr)}) — 신고본 실이 실물보다 짧습니다. 안 고쳐도 실오류로 남으니 실물 번호를 확인해 컨 상세 「실번호」에 맞는 번호를 넣고, 세관 신고를 바로잡을 사안인지 수석과 확인하세요.`);
  if (eZr.length) lines.push(`⚠ 신고 실의 앞자리 0 이 빠진 실오류 ${eZr.length}대(${_l4s(eZr)}) — 신고본 실이 실물보다 짧습니다. 안 고쳐도 실오류로 남으니 실물 번호를 확인해 컨 상세 「실번호」에 맞는 번호를 넣고, 세관 신고를 바로잡을 사안인지 수석과 확인하세요.`);
  if (p.length) lines.push(`🔎 예상 실오류 ${p.length}대(${_l4s(p)}) — 같은 계열 실과 자릿수가 다르거나 앞자리 0 이 없습니다(엑셀에서 0 이 잘린 경우가 많습니다). 실물 실번호를 눈으로 보고 맞으면 그대로 두고, 다르면 컨 카드 실번호 칸이나 컨 상세 「실번호」에서 고치세요. 고친 이력은 남습니다.`);
  if (s.length) lines.push(`🔎 세관 실과 모양이 다른 컨 ${s.length}대(${_l4s(s)}) — 실물을 보고 맞는 번호로 컨 상세 「실번호」를 고치세요. 모양이 달라 보일 뿐 실물이 리스트와 같으면 그대로 둡니다.`);
  if (n.length) lines.push(`🔎 선사 리스트끼리 실이 다른 컨 ${n.length}대(${_l4s(n)}) — 세관리스트가 오면 앱이 판정합니다. 세관리스트가 아직 없으면 첨부하고, 급하면 실물 번호로 고치세요.`);
  if (a.length) lines.push(`🔒 중복·혼입·형식 ${a.length}건(${_l4s(a)}) — 같은 실번호가 두 컨에 있으면 서로 바뀐 것일 수 있으니 양쪽 모두 실물을 보세요. 실이 모자라 같은 번호를 써야 하면 0000 으로 넣으면 중복에서 빠집니다.`);
  if (d.length) lines.push(`ℹ 알파벳만 빠진 실 ${d.length}대(${_l4s(d)}) — 같은 실로 보므로 실오류가 아니고 고칠 것도 없습니다(선사 리스트에 알파벳이 없을 뿐). 풀림 여부도 세지 않습니다.`);
  if (!e.length && !p.length && !s.length && !n.length && !a.length) return d.length ? `✅ ${modeLabel} — 풀어야 할 실번호 문제는 없습니다.\n${lines[0]}` : `✅ ${modeLabel} — 지금은 풀어야 할 실번호 문제가 없습니다.`;
  return [`🛠 ${modeLabel} 실번호 해결 방법`, ...lines, '고친 뒤에 «해결됐어?» 하고 물으시면 다시 점검해서 처음과 견주어 드려요.'].join('\n');
}
/** «해결됐어?» — 처음 알린 목록(before)과 지금 다시 센 목록(now)을 견준다. 알파벳 빠진 실(drop)은 실오류가 아니라 세지 않는다.
 *  실물 확인은 앱이 알 수 없어, 판정이 사라진 것만 «풀림»으로 센다. 짝은 컨 이름표로 맞춘다(세관리스트가 들어와 종류만 바뀐 컨은 «남은 것»). */
export function generateSealResultAnswer(before, now, modeLabel) {
  const real = (arr) => { const seen = new Set(); return (arr || []).filter((x) => x.kind !== 'drop' && !seen.has(x.cn) && seen.add(x.cn)); };   // 같은 컨이 두 종류로 걸려도 한 건으로 센다
  const nowR = real(now);
  const dropN = (now || []).filter((x) => x.kind === 'drop').length;
  const dropLine = dropN ? `ℹ 알파벳만 빠진 실 ${dropN}대는 실오류가 아니라 풀림 여부를 세지 않습니다.` : '';
  const withDrop = (lines) => (dropLine ? [...lines, dropLine] : lines).join('\n');
  if (!Array.isArray(before)) {
    if (!nowR.length) return withDrop([`✅ ${modeLabel} — 지금 다시 점검했더니 실번호 문제가 없습니다. (처음 알린 목록은 기억에 없습니다)`]);
    return withDrop([`🔍 ${modeLabel} — 처음 알린 목록은 기억에 없어 지금 상태만 말씀드려요. 실번호 주의 ${nowR.length}건(${_l4s(nowR)})이 남아 있습니다.`]);
  }
  const bef = real(before);
  const nowKeys = new Set(nowR.map((x) => x.cn));
  const befKeys = new Set(bef.map((x) => x.cn));
  const solved = bef.filter((x) => !nowKeys.has(x.cn));
  const left = nowR.filter((x) => befKeys.has(x.cn));
  const fresh = nowR.filter((x) => !befKeys.has(x.cn));
  if (!bef.length && !fresh.length) return withDrop([`✅ ${modeLabel} — 처음에도 지금도 실번호 문제가 없습니다.`]);
  const kinds = (arr) => [...new Set(arr.map((x) => _SEAL_KIND_KR[x.kind]))].join('·');
  const lines = [`🔍 ${modeLabel} 실번호 다시 점검 — 처음 ${bef.length}건 → 지금 ${nowR.length}건`];
  if (solved.length) lines.push(`✅ 풀린 것 ${solved.length}건(${_l4s(solved)})`);
  if (left.length) lines.push(`⏳ 아직 남은 것 ${left.length}건(${_l4s(left)}) — ${kinds(left)}`);
  if (fresh.length) lines.push(`🆕 새로 걸린 것 ${fresh.length}건(${_l4s(fresh)}) — ${kinds(fresh)}`);
  if (left.length || fresh.length) lines.push('실물을 보고 맞다고 확인만 하셨다면 앱은 그것을 알 수 없어 «남은 것»으로 셉니다. 번호를 고치거나 세관리스트가 들어와 판정이 사라져야 «풀린 것»이 됩니다.');
  else lines.push('모두 풀렸습니다.');
  return withDrop(lines);
}

// V7.90-05: 실번호(씰) 오류 사전 점검 (사용자 요청 — 리스트 단계에서 미리 잡기)
//   ① 중복: 다른 컨테이너인데 같은 실번호  ② 혼입: 실번호 칸에 컨테이너 번호
//   ③ 형식 특이: 특수문자·비정상 짧음  ④ 자리수 부족: 같은 접두 그룹의 다수 길이보다 짧음(엑셀 0 잘림 등)
export function auditSeals(containers) {
  const items = [];   // {cn, seal, field, reason}
  const norm = (s) => String(s || '').toUpperCase().replace(/[\s\-]/g, '');
  const entries = [];
  for (const c of containers || []) {
    for (const [field, label] of [['sl', '풀씰'], ['eseal', '엠티실']]) {
      const raw = c[field];
      if (raw == null || String(raw).trim() === '') continue;
      entries.push({ c, field: label, raw: String(raw).trim(), n: norm(raw) });
    }
  }
  if (!entries.length) return { items, checked: 0 };
  // ① 중복 (같은 정규화 씰, 서로 다른 컨)
  //   1.76-05: 판정을 utils.dupSealMap 한 벌로 모았다 — 목록 배지·가이드 카드·이 답변이 같은 것을 본다.
  //   ⚠ 종전 이 자리의 자체 구현은 '0000'(실 부족 표기)을 중복으로 셌다. dupSealMap 은 제외한다
  //     (손입력 차단 dupSealOwner 가 처음부터 제외해 온 규칙 — 두 기준이 갈려 있던 것을 맞춘다).
  const rawOf = {};
  for (const e of entries) if (!rawOf[e.n]) rawOf[e.n] = e.raw;
  for (const [n, cns] of dupSealMap(containers || [])) {
    items.push({ cn: cns.map(x => (x || '')).join('·'), seal: rawOf[n] || n, reason: `같은 실번호가 ${cns.length}개 컨테이너에 — 서로 바뀌어 있을 가능성, 양쪽 모두 실물 확인` });
  }
  // ②③④ 개별 점검
  const allCns = new Set((containers || []).map(c => norm(c.cn)).filter(Boolean));
  // 1.85-04 (검수사 실측 — SDYT079831·YTZL2458967 등 9건 오탐): 4문자+숫자는 **실 브랜드**(SDYT·YTZL·BHGJ…)에도
  //   흔한 형식이다. «일반적인 것에서 벗어난 것»만 올린다(검수사 원칙) —
  //   ① 같은 접두 실이 그 배에 3개 이상이면 그 배의 실 형식으로 인정(통과)
  //   ② 접두가 그 항차 컨테이너 소유코드(컨번호 앞 4자)와 일치할 때만 컨번호 혼입 의심
  //   ③ 이 항차 컨번호와 정확히 같으면 무조건 의심
  const ownerCodes = new Set([...allCns].map(cn => cn.slice(0, 4)));
  const prefCnt = {};
  for (const e of entries) {
    const m4 = e.n.match(/^([A-Z]{4})\d+$/);
    if (m4) prefCnt[m4[1]] = (prefCnt[m4[1]] || 0) + 1;
  }
  const seen = new Set();
  for (const e of entries) {
    const key = (e.c.cn || '') + '|' + e.n;
    if (seen.has(key)) continue; seen.add(key);
    const last4 = (e.c.cn || '');   // 5.34: 전체 번호(이름은 종전대로)
    // ② 컨번호 혼입 — 1.85-04: 형식만으로 판정하지 않는다
    if (/^[A-Z]{4}\d{6,7}$/.test(e.n)) {
      const pre = e.n.slice(0, 4);
      if (allCns.has(e.n)) {
        items.push({ cn: last4, seal: e.raw, reason: `${e.field}이 이 항차 컨테이너 번호(${e.n})와 동일` }); continue;
      }
      if (ownerCodes.has(pre) && (prefCnt[pre] || 0) < 3) {
        items.push({ cn: last4, seal: e.raw, reason: `${e.field}이 컨테이너 번호 형식(${pre} — 이 배 컨 소유코드)` }); continue;
      }
      // 실 브랜드(같은 접두 다수 또는 소유코드 아님) — 정상 통과
    }
    const cnDigits = norm(e.c.cn).slice(4);
    if (cnDigits.length >= 6 && e.n.includes(cnDigits)) {
      items.push({ cn: last4, seal: e.raw, reason: `${e.field}에 자기 컨번호 숫자 포함` }); continue;
    }
    let hit = null;
    if (e.n.length >= 10) { for (const cn of allCns) { if (cn && e.n.includes(cn)) { hit = cn; break; } } }
    if (hit) { items.push({ cn: last4, seal: e.raw, reason: `${e.field}에 컨테이너 번호(${hit}) 포함` }); continue; }
    // ③ 형식 특이 — 1.85-03 (검수사 확정): **자릿수 판정 전면 제거.** «실번호4자리 인 경우도 있습니다.
    //   알림은 자릿수 기준이 아니라 일반적인것에서 벗어난것» — 종전 절대 자릿수(<4)·그룹 최빈 길이 비교가
    //   4자리 실번호 등 정상 실을 의심으로 올렸다(RZOR 실측 «실번호 의심 9건» 오탐).
    if (/[^A-Z0-9]/.test(e.n)) { items.push({ cn: last4, seal: e.raw, reason: `${e.field}에 특수문자` }); continue; }
  }
  // ⑤ 1.85-03 (검수사 확정): **풀(F)인데 실번호가 없는 것** — 실을 주는 배(실이 하나라도 있는 항차)에서만.
  const noSeal = (containers || []).filter(c =>
    c.fe === 'F' && (c.sl == null || String(c.sl).trim() === '') && c.cn);
  if (noSeal.length && noSeal.length <= (containers || []).length * 0.5) {   // 절반 넘게 없으면 자료 자체가 무실 — 오탐 방지
    for (const c of noSeal.slice(0, 15)) {
      items.push({ cn: (c.cn || ''), seal: '(없음)', reason: '풀(F)인데 실번호 없음 — 실물 확인' });
    }
    if (noSeal.length > 15) items.push({ cn: `외 ${noSeal.length - 15}대`, seal: '(없음)', reason: '풀(F)인데 실번호 없음' });
  }
  return { items, checked: entries.length };
}

// V7.90-04: 작업 브리핑 (사용자 요청) — 검수 시작·중간에 현재 작업 핵심을 한눈에.
//   첫 줄은 음성으로 읽히는 한 문장 요약. 이후 화면용 상세.
//  ★ 2.65 (검수사 확정 «브리핑은 한번은 정확히 들어야 합니다. 보는것만으로는 지나칠수 있습니다»):
//    브리핑을 **음성용으로** 정리한다. 화면 글(generateBriefing 결과)은 한 글자도 안 바꾼다.
//    종전엔 화면 답의 **첫 줄 하나만** 읽고 끝나서(SearchPanel·VoyagePage 둘 다) 머리에 안 실린
//    주의사항은 소리로는 존재조차 없었다 — 실측 PCSZ 2625E: 탱크 2대·OOG 11대를 못 듣는다.
//    ⚠ 컨번호 나열은 읽지 않는다(끝 4자리 여덟 개면 숫자만 30초다) — «번호는 화면에».
const _bvBays = (n) => n.split(',').map((x) => x.trim()).filter(Boolean).map((x) => x + '번').join(', ') + ' 베이';
export function briefingVoiceLines(txt) {
  const out = [];
  for (const raw of String(txt || '').split('\n')) {
    let s = raw;
    if (!s.trim() || /상세 확인\s*$/.test(s.trim())) continue;   // 화면 유도 줄은 안 읽는다(«갱 배분»으로 상세 확인 포함)
    if (/피드\s*\d+분 전 갱신/.test(s)) continue;                  // 자료 신선도는 화면 것 — 소리로는 군더더기
    //  ★ 갱 배분 줄은 도달점(«(16)17 데크→(12)13 데크(13/27대째)»)을 빼고 읽는다 —
    //    괄호·화살표를 소리로 옮기면 «16 17 데크 13 27대째» 처럼 뭉개진다. 상세는 «갱 배분»으로 화면에서.
    if (/갱\)/.test(s) || /갱\s*\)/.test(s) || /번 갱\(/.test(s)) {
      const head = (s.match(/([가-힣]+조)\(([^)]*)\)/) || []);
      const gangs = [...s.matchAll(/(\d+)번 갱\((\d+)~(\d+)\)[\s\S]*?약 (\d+)대(\(([^)]*)\))?/g)]
        .map((m) => `${m[1]}번 갱 ${parseInt(m[2], 10)}번에서 ${parseInt(m[3], 10)}번, 약 ${m[4]}대${m[6] ? `, ${m[6]}` : ''}`);
      if (gangs.length) {
        const line = `${head[1] || '이번 조'} ${(head[2] || '').replace(/·/g, ', ')}. ${gangs.join('. ')}`
          .replace(/(\d{1,2}):(\d{2})/g, '$1시 $2분')
          .replace(/(\d+시 \d+분) 시작~(\d+시 \d+분)/, '$1 시작, $2까지')
          .replace(/~/g, '에서 ').replace(/\s+/g, ' ').trim();
        out.push(line); continue;
      }
    }
    s = s.replace(/(\d+)대\s*\/\s*(\d+)대/, '$1대 완료, 전체 $2대');   // 「32대 / 351대」 — 슬래시가 걷히기 전에
    s = s.replace(/(\d{1,2}):(\d{2})/g, '$1시 $2분');                    // 「14:20」 → 「14시 20분」
    //  ⚠ 컨번호 나열 축약은 **기호를 걷기 전에** 한다 — 먼저 걷으면 앞의 「—」가 사라져 규칙이 안 걸린다.
    s = s.replace(/[—-]\s*([A-Z]{4}\d{7}|\d{4})(\s*,\s*(?:[A-Z]{4}\d{7}|\d{4}))+/g, ', 번호는 화면에');
    s = s.replace(/\p{Extended_Pictographic}/gu, ' ')
         .replace(/[^\p{Script=Hangul}\p{L}\p{N}\s.,:~%\-]/gu, ' ');   // ⊞ △ ☣ 같은 기호 걷기
    s = s.replace(/베이\s*(\d+)\s*~\s*(\d+)\s*,?\s*(\d+)?개?/g,
      (m, a, b, n) => '@@B@@ ' + a + '번에서 ' + b + '번까지' + (n ? ', ' + n + '개' : ''));
    s = s.replace(/베이\s*(\d+(?:\s*,\s*\d+)*)/g, (m, n) => _bvBays(n));
    s = s.replace(/@@B@@/g, '베이');
    s = s.replace(/O\s*T\b/g, '오티').replace(/X\s*-?\s*RAY/gi, '엑스레이').replace(/cl\.?\s*(\d)/gi, '클래스 $1');
    s = s.replace(/(\d+)\s*ft\s*(\d+)/gi, '$1피트 $2대');
    s = s.replace(/Full\s*(\d+)\s*Empty\s*0\b/i, '전부 풀')
         .replace(/Full\s*(\d+)/i, '풀 $1대').replace(/Empty\s*(\d+)/i, '엠티 $1대');
    s = s.replace(/갑판\s*(\d+)\s*홀드\s*(\d+)/, '갑판 $1대, 홀드 $2대');

    s = s.replace(/작업\s*:\s*\d+대/, '')
         .replace(/\s*-\s*/g, ', ').replace(/\s+/g, ' ').replace(/(,\s*)+/g, ', ')
         .replace(/^,\s*|,\s*$/g, '').replace(/\s+\.$/, '.').trim();
    if (s) out.push(s);
  }
  //  «주의사항» 홀로 선 줄에 건수를 실어 준다 — 소리로는 몇 개가 오는지 먼저 알아야 센다.
  const i = out.indexOf('주의사항');
  if (i >= 0) { const m = (out[0] || '').match(/주의 (\d+)건/); out[i] = m ? `주의사항 ${m[1]}건` : '주의사항'; }
  return out;
}

//  ★ 4.39-01: 브리핑과 미르 «작업 분석» 이 같은 판정으로 센다(규범 §4-4 한 벌) — 규격·풀/엠티·갑판/홀드·리퍼(풀만)·위험물·X-RAY·FR·OT·탱크·OOG.
export function briefCountsOf(cs) {
  const szOf = (c) => {
    return sizeLenKnown(c) || '?';   // 4.88: 규격 길이 한 벌(모르면 ?) — 종전 라벨이 못 읽는 것만 첫 글자로 따로 갈랐다(L2G1 이 45)
  };
  const sz = {}; let F = 0, E = 0, ERf = 0, deck = 0, hold = 0;   // 4.15-01: ERf — 엠티 중 리퍼 엠티(엠티 구분 표기)
  const rf = [], dg = [], xr = [], fr = [], ot = [], tk = [], oog = [], noTmp = [];
  const bays = new Set();
  for (const c of cs) {
    const s = szOf(c); sz[s] = (sz[s] || 0) + 1;
    if (c.fe === 'E') { E++; if (isEmptyReefer(c)) ERf++; } else F++;
    const b = parseInt(c.bay, 10); if (Number.isFinite(b)) bays.add(b);
    const t = parseInt(c.tier, 10);
    if (Number.isFinite(t)) { if (t >= 80) deck++; else hold++; }
    if (isFullReefer(c)) { rf.push(c); if (reeferTempOf(c).state === 'A') noTmp.push(c); }   // 4.15 (§7.8-⑪): 풀 리퍼 한 벌(엠티·리퍼드라이·제작컨 빼고)   // 3.25: 판정 한 벌(규범 §4-4)   // 1.86: 리퍼 전면 표시는 풀만(검수사 확정)
    if (c.dg) dg.push(c);
    if (c._xray) xr.push(c);
    if (c.fr || /FR$/.test(isoToLabel(c.iso) || '')) fr.push(c);
    if (c.ot || /OT$/.test(isoToLabel(c.iso) || '')) ot.push(c);
    if (c.tk || /TK$/.test(isoToLabel(c.iso) || '')) tk.push(c);
    if (c.oog) oog.push(c);
  }
  return { sz, F, E, ERf, deck, hold, rf, dg, xr, fr, ot, tk, oog, noTmp, bays };
}
export function generateBriefing(containers, modeLabel, mode = 'discharge', pairsMap = null, pier = '', opts = null) {   // V7.93: pairsMap·pier — 트윈 무게 예견 · 1.86: opts.rfSkip(머스크류 — 리퍼 체크 안 함)
  // V7.90-07 재구성 (사용자 피드백): ① 평택분(작업 대상)만 집계 — 통과화물 포함 금지(7.1)
  //   ② 일반 통계 나열 대신 "검수원이 인지해야 할 특이사항" 중심, 행동 지향 문구.
  //  ★ 2.66 (검수사 확정): 배정목록이 «그 쪽 0» 이라고 말하면 리스트가 남아 있어도 **일이 없는 것**이다.
  //    PCSZ 2626W 전량 캔슬 실측 — 캔슬 통보 메일에 붙어 온 리스트 때문에 선적 63대를 브리핑하고 있었다.
  if (opts && opts.cancelled) {
    const nList = (containers || []).filter((c) => (mode === 'discharge' ? isPyeongtaekPort(c.pod) : isPyeongtaekPort(c.pol))).length;
    return `⛔ ${modeLabel} 없음 — 배정목록 ${modeLabel} 0대 (전량 캔슬)`
      + (nList ? `\n📌 받은 리스트 ${nList}대는 실리지 않습니다 — 자료는 참고로 남겨 둡니다` : '');
  }
  let all = containers || [];
  if (opts && opts.records) all = _withRecordSeals(all, opts.records);   // 4.39-02 감사 E1: 콘앱 행에 리스트 실 칸(실오류·불일치·실번호 의심)을 채운다 — 검수앱 행은 그대로
  //  2.55: 항차 화면은 완료를 `opts.compMap` 으로 따로 넘긴다(generateLocalAnswer 와 같은 구멍) —
  //  안 입히면 브리핑 진행 줄이 «완료 0» 이 된다.
  if (opts && opts.compMap && all.length && !all.some((c) => c && c._comp)) {
    all = all.map((c) => (c && !c._comp && opts.compMap[c.cn] ? { ...c, _comp: opts.compMap[c.cn] } : c));
  }
  //  ★ 4.20 후속 (Fable 판정 ④-4 · 규범 §4-4): 양하는 행에 찍힌 평택 표식을 먼저 본다(_ptkRow 한 벌) — «양하 몇 대» 와 브리핑 «양하 평택 N대» 가 같은 수.
  const isPtk = (c) => _ptkRow(c, mode);
  const cs = all.filter(isPtk);
  const transit = all.filter(c => !isPtk(c));
  if (!cs.length) return `📋 ${modeLabel} 브리핑 — 평택분 컨테이너가 없습니다`;
  const total = cs.length;
  const done = cs.filter(c => c._comp).length;
  const { sz, F, E, ERf, deck, hold, rf, dg, xr, fr, ot, tk, oog, noTmp, bays } = briefCountsOf(cs);   // 4.39-01: 미르 «작업 분석» 과 한 벌
  const bayArr = [...bays].sort((a, b) => a - b);
  const baysOf = (arr) => {
    const bs = [...new Set(arr.map(c => parseInt(c.bay, 10)).filter(Number.isFinite))].sort((a, b) => a - b);
    return bs.length ? `베이 ${bs.join(', ')}` : '';
  };
  const baysP = (arr) => { const b = baysOf(arr); return b ? ` (${b})` : ''; };   // 5.33-01: 자리가 없으면(EDI 대기) 빈 괄호 «()» 를 찍지 않는다
  // ── 주의사항 수집 (일반적이지 않은 것만)
  const warns = [];
  // 2.05-01 (검수사 확정 «이번 브리핑이 중요합니다. 아까 데미지 이슈부터 FR 수화물을 몰라서 이적으로
  //   인식할수도 있었습니다») — 수화물·긴급·사전 데미지를 브리핑 맨 앞 주의로.
  const _lug = cs.filter((c) => c.lugg);
  if (_lug.length) {
    warns.push({ k: `수화물 ${_lug.length}`, line: `🧳 수화물 컨 ${_lug.length}대 — ${_lug.map((c) => `${c.cn}${c.luggSeal ? `(씰 ${c.luggSeal})` : ''}`).join(', ')}\n     여객 수하물입니다 — **이적(시프팅) 대상이 아닙니다.** 목록에 보라 박스로 표시됩니다` });
  }
  const _urg = cs.filter((c) => c.urgent);
  if (_urg.length) {
    warns.push({ k: `긴급 ${_urg.length}`, line: `⚡ 긴급 하역 ${_urg.length}대 — 긴급블럭 최우선 (${baysOf(_urg) || '위치 자료 대기'}) · 목록은 «긴급» 조회` });
  }
  if (opts?.photos) {
    try {
      const _cns = new Set(cs.map((c) => String(c.cn || '').toUpperCase()));
      const _dmg = [...new Set(Object.values(opts.photos).filter((p) => p && p.type === 'damage' && _cns.has(String(p.cn || '').toUpperCase())).map((p) => String(p.cn).toUpperCase()))];
      if (_dmg.length) warns.push({ k: `데미지 ${_dmg.length}`, line: `📷 데미지 등록 ${_dmg.length}대 — ${_dmg.join(', ')} · 실물 확인, 끝4 조회로 사진 확인` });
    } catch (e) { /* 사진 집계 실패는 브리핑을 막지 않는다 */ }
  }
  // 1.87 (검수사 확정 — ATPR·WEIHAI): 엠티실 부착 배는 브리핑에 부착 대상 베이별·규격별 분포와 실 현황을 붙인다.
  //   «그부분도 베이별 규격별 설명도 첨부 … 엠티실 갯수도 알려줘야»
  if (opts?.eseal && opts.eseal.n > 0) {
    const es = opts.eseal;
    const bl = Object.keys(es.byBay || {}).filter(k => k !== '?').map(Number).sort((a, b) => a - b)
      .map(b => { const v = es.byBay[b]; const p = [v.s20 ? `20×${v.s20}` : null, v.s40 ? `40×${v.s40}` : null].filter(Boolean).join(' '); return `${b}(${p})`; });
    const blTxt = bl.length > 10 ? bl.slice(0, 10).join(' · ') + ` 외 ${bl.length - 10}베이` : bl.join(' · ');
    let tail;
    if (es.ranges && es.ranges.length) {
      tail = `실 ${es.ranges.map(r => `${r.from}~${r.to}`).join(' · ')} — 배정 ${es.poolN} · 부착 ${es.usedN} · 잔여 ${es.remainN}`;
    } else {
      tail = '⚠ 실 범위 미입력 — 선적 목록 화면의 🔖 카드에 «몇 번부터 몇 번까지» 넣어 주세요';
    }
    warns.push({ k: `엠티실 ${es.n}`, line: `🔖 엠티실 부착 ${es.n}대 — 베이 ${blTxt}\n     ${tail}` });
  }
  // 1.86 (검수사 확정): rfSkip 배(머스크류 — 리퍼 다수)는 리퍼 주의 줄 자체를 생략 — «리퍼 체크를 하지 않습니다».
  if (rf.length && !opts?.rfSkip) {
    //  3.25: 상태 셋을 그대로 말한다 — «기준이 없다»와 «아직 안 쟀다»는 할 일이 다르다.
    const _s = reeferTempSummary(rf);
    const tail = _s.nNoBase ? ` · ⚠ 기준(세팅)온도 없음 ${_s.nNoBase}대 — 선사 리스트를 기다립니다`
      : _s.nUnverified ? ` · ⚠ 실물온도 미확인 ${_s.nUnverified}대 — 재고 사진으로 올리십시오`
      : _s.nGaps ? ` · ⚠ 세팅과 차이 ${_s.nGaps}대 (${_s.gaps.slice(0, 3).map(r => `${r.cn} ${r.set}→${r.act}`).join(' · ')})`
      : ' — 온도 전부 확인됨';
    warns.push({ k: `리퍼 ${rf.length}`, line: `❄ 리퍼 ${rf.length}대${baysP(rf)}${tail}` });
  }
  if (dg.length) {
    const cls = {};
    for (const c of dg) { const cl = c.dgc || '?'; (cls[cl] = cls[cl] || []).push(parseInt(c.bay, 10)); }
    const detail = Object.keys(cls).sort().map(cl => { const _b = [...new Set(cls[cl])].filter(Number.isFinite).sort((a,b)=>a-b).join('·'); return `cl.${cl}${_b ? ` 베이${_b}` : ''}`; }).join(' / ');   // 5.33-01: 자리가 없으면 «베이» 낱말만 남지 않게
    warns.push({ k: `위험물 ${dg.length}`, line: `☣ 위험물 ${dg.length}대 — ${detail} — 별도 취급` });
  }
  if (xr.length && mode === 'discharge') {
    warns.push({ k: `엑스레이 ${xr.length}`, line: `🩻 X-RAY 대상 ${xr.length}대${baysP(xr)} — ${xr.slice(0, 8).map(c => c.cn).join(', ')} — 양하 후 별도 처리` });
  }
  if (fr.length) warns.push({ k: `FR ${fr.length}`, line: `⊞ FR ${fr.length}대${baysP(fr)} — 치수·고박 확인` });
  if (ot.length) warns.push({ k: `OT ${ot.length}`, line: `△ O/T ${ot.length}대${baysP(ot)} — 상부 확인` });
  if (tk.length) warns.push({ k: `탱크 ${tk.length}`, line: `🛢 탱크 ${tk.length}대${baysP(tk)}` });
  if (oog.length) warns.push({ k: `OOG ${oog.length}`, line: `📐 OOG ${oog.length}대${baysP(oog)} — 규격 외 치수 확인` });
  // V7.93: 트윈 무게 예견 — 합계 55톤 초과(불가)·무게 불균형(수평 주의). pairsMap 있을 때만.
  if (pairsMap) {
    const limit = twinDiffLimit(pier);
    const tw = analyzeTwinPairs(buildTwinPairs(cs, pairsMap), limit);
    const posOf = (arr) => arr.slice(0, 6).map(p => `${fmtPos(p.a)}↔${fmtPos(p.b)}`).join(', ') + (arr.length > 6 ? ' 외' : '');
    //  4.08-02: 경보뿐이다 — «싱글 권유, 들 수 있으면 트윈»(검수사 2026-10-07). 막거나 «불가»라고 하지 않는다.
    if (tw.over.length) warns.push({ k: `트윈초과 ${tw.over.length}`, line: `🏗 트윈 총중량(EDI) 합계 55톤 초과 ${tw.over.length}쌍: ${posOf(tw.over)} — 싱글 작업 권유 (들 수 있으면 트윈)` });
    if (tw.diff.length) warns.push({ k: `트윈무게차 ${tw.diff.length}`, line: `⚖ 트윈 총중량(EDI) 무게차 ${tw.diff.length}쌍 (한계 ${(limit / 1000)}톤↑): ${posOf(tw.diff)} — 수평 주의, 싱글 작업 권유` });
  }
  const audit = auditSeals(cs);
  // 2.06-05: 실오류(수정 기록)·실번호 불일치(sl_conflict)도 브리핑에 — 검수사 «브리핑에서 실오류 내용이 없던데»
  const _si = sealIssuesOf(cs);
  if (_si.errs.length || _si.confs.length) {
    // 2.06-06 (검수사 단순화): 세관리스트와 다름=실오류 의심 / 세관리스트 없으면 도착 시 판정
    const _cs2 = _si.confs.filter(f => f.grade === 'suspect'), _cp = _si.confs.filter(f => f.grade === 'pending');
    const parts = [];
    for (const [kd, nm] of [['field', '실오류(현장 수정)'], ['decl', '실오류(신고에서 빠짐)']]) {
      const g = _si.errs.filter(e => e.kind === kd);
      if (g.length) parts.push(`${nm} ${g.length}건(${g.slice(0, 3).map(e => e.cn).join(', ')})`);
    }
    if (_cs2.length) parts.push(`🔴 실오류 의심(세관리스트와 다름) ${_cs2.length}건(${_cs2.map(f => f.cn).join(', ')})`);
    if (_cp.length) parts.push(`선사 리스트끼리 다름 ${_cp.length}건(${_cp.slice(0, 3).map(f => f.cn).join(', ')}) — 세관리스트 도착 시 판정`);
    warns.push({ k: `실번호 ${_si.errs.length + _si.confs.length}건`, line: `⚠ ${parts.join(' · ')} — "실번호 점검"으로 출처까지 상세 확인` });
  }
  if (!_si.hasCustoms && _si.confs.length) {
    warns.push({ k: null, line: `📋 이 항차 자료에 세관리스트가 없습니다 — **세관리스트를 첨부해 주세요.** 실오류 판정은 세관리스트 기준입니다.` });
  }
  //  4.39-02: 예상 실오류(주의 박스와 같은 판정) — 미르가 브리핑에서 말하지 않았다(검수사 2026-10-20 «왜 안알려줬어»)
  const _sp = sealPredictOf(cs, opts && opts.records, opts && opts.edi).filter((x) => !audit.items.some((it) => String(it.cn || '').includes(x.cn)));
  if (_sp.length) warns.push({ k: `예상 실오류 ${_sp.length}건`, line: `🔎 예상 실오류 ${_sp.length}건 (${_sp.slice(0, 3).map((x) => `${x.cn} 「${x.seal}」`).join(', ')}${_sp.length > 3 ? ' 등' : ''}) — 같은 선사 실과 자릿수·모양이 다름, 실물 확인 · "실번호 점검"으로 상세` });
  if (audit.items.length) {
    const kinds = [...new Set(audit.items.map(it => it.reason.split(' — ')[0].replace(/^(풀씰|엠티실)\s*/, '')))].slice(0, 2).join(', ');
    warns.push({ k: `실번호 ${audit.items.length}건`, line: `🔍 실번호 의심 ${audit.items.length}건 (${kinds}${audit.items.length > 2 ? ' 등' : ''}) — "실번호 점검"으로 상세 확인` });
  }
  if (transit.length) {
    const tb = [...new Set(transit.map(c => parseInt(c.bay, 10)).filter(b => Number.isFinite(b) && bays.has(b)))].sort((a, b) => a - b);
    if (tb.length) warns.push({ k: null, line: `🔁 통과화물이 작업 베이(${tb.join(', ')})에 혼재 — ${mode === 'discharge' ? '내리지 말 것' : '자리 주의'}` });
  }
  // V8.06-02: RORO/LOLO 혼용선(셀 좌표 없는 IFCSUM) 리스트 검증 — 작업 시작 전 확인 메시지.
  //   추측·자동변환 대신 검수사가 현장에서 직접 확인하도록 브리핑에 띄운다(사용자 원칙: 데이터·사람이 확정).
  //  ★ 5.33-01 — 자리가 하나도 없다고 다 LOLO 배가 아니다. 일반 선박이 선적 리스트만 오고 EDI 가 아직이면(DXQD 2647W 선적 321대 · 검수사 2026-12-01 «일반 선박에 왜 LOLO용어가 쓰이는지?»)
  //    자리가 없는 것은 «EDI 대기» 다. 부른 쪽이 opts.lolo 로 그 배가 덱플랜 배인지 알려 주면 그 값을 따르고(false 면 LOLO 라 적지 않는다), 안 알려 주면 종전대로.
  const noPosBrief = cs.length > 0 && cs.every(c => !c.bay && !c.row && !c.tier);
  const isLoloBrief = noPosBrief && !(opts && opts.lolo === false);
  if (isLoloBrief) {
    // ① 45HC 규격 확인 — 45HC는 진짜 45피트(L5)이나 표기/해석이 40HC로 흔들릴 수 있음.
    const hc45 = cs.filter(c => {
      const e = String(c.ediIso || '').toUpperCase();
      const lbl = isoToLabel(c.iso) || '';
      return e === '45HC' || /^45/.test(lbl);
    });
    if (hc45.length) {
      // V8.07: 부드러운 음성 안내 — 컨번호 끝4자리를 한 글자씩(공백 구분) 읽도록.
      const cnList = hc45.map(c => (c.cn || '')).join(', ');
      warns.push({ k: `45피트 ${hc45.length}`, line: `📏 45피트가 ${hc45.length}대 실려 있습니다. 컨넘버 ${cnList} 규격을 확인해 주세요.` });
    }
    // ② 실번호 형식 비정상 — 여러 실번호 연결/과다 길이(컨테이너 화물 등). 매칭 시 주의.
    const weirdSeal = cs.filter(c => c.fe !== 'E' && c.sl && c.sl.replace(/\s/g, '').length > 15);
    if (weirdSeal.length) {
      const cnList = weirdSeal.slice(0, 4).map(c => (c.cn || '')).join(', ');
      warns.push({ k: `실번호확인 ${weirdSeal.length}`, line: `🔖 실번호가 특이한 컨테이너가 ${weirdSeal.length}대 있습니다. 컨넘버 ${cnList} 세관 리스트와 대조해 주세요.` });
    }
  }
  // ── 음성 첫 줄: 평택분 + 주의 핵심
  const keyWarns = warns.filter(w => w.k).map(w => w.k).slice(0, 3);
  const head = `📋 ${modeLabel} 평택 ${total}대` +
    (warns.length ? ` — 주의 ${warns.length}건${keyWarns.length ? ' (' + keyWarns.join(', ') + ')' : ''}` : ' — 특이사항 없음') +
    (done > 0 ? `, 잔여 ${total - done}` : '');
  const szStr = ['20', '40', '45'].filter(s => sz[s]).map(s => `${s}ft ${sz[s]}`).join(', ');
  const lines = [head];
  // V8.06-02: RORO/LOLO 혼용선(셀 좌표 없음)은 베이/갑판/홀드 표기 생략 — undefined·0 표시 방지.
  if (isLoloBrief) {
    lines.push(`📌 작업: ${total}대 (Full ${F} / ${emptySplitLabel(E, ERf, 'Empty')} · ${szStr}) · LOLO(리스트 검수)`);   // 4.15-01: 엠티 구분
  } else if (noPosBrief) {
    lines.push(`📌 작업: ${total}대 (Full ${F} / ${emptySplitLabel(E, ERf, 'Empty')} · ${szStr}) · EDI 대기 — 자리는 EDI 가 온 뒤에 나옵니다`);   // 5.33-01
  } else {
    lines.push(`📌 작업: ${total}대 (Full ${F} / ${emptySplitLabel(E, ERf, 'Empty')} · ${szStr}) · 베이 ${bayArr[0]}~${bayArr[bayArr.length - 1]} (${bayArr.length}개) · 갑판 ${deck} / 홀드 ${hold}`);
  }
  //  3.53-12: 진행 줄은 **완료 기록 한 숫자**다 — 외부 합계는 쓰지 않는다(검수사 2026-09-15·09-21). 완료 기록에 터미널 컨별 실적(src:'term')이 이미 들어 있다.
  if (done > 0) lines.push(`📈 진행: 완료 ${done} / 잔여 ${total - done} (${Math.round(done / total * 100)}%)`);
    //  ★ 2.62 (검수사 확정 «제가 듣고싶은 브리핑은 출근시간부터 퇴근시까지의 작업할 내용입니다»):
    //    조 단위 갱 배분 줄 — 호출부가 chiefAnswers.gangBriefLines 결과를 opts.gang 으로 싣는다.
    //    물을 때마다 «지금» 기준 재계산이라 일이 끝나가면 남은 것만 말한다(«일이 끝나가도 답은 같았습니다» 해소).
    if (opts && Array.isArray(opts.gang) && opts.gang.length) { opts.gang.forEach((g) => lines.push(g)); }
  if (warns.length) {
    lines.push(`⚠ 주의사항`);
    for (const w of warns) lines.push(`  ${w.line}`);
    // 2.05-02 (검수사 확정 «브리핑 후 추가 자료가 있는 항목은 버튼을 만들어 보여주는 방식으로»):
    //   주의로 뜬 항목 전부를 기존 규격("라벨"로 상세 확인 — 1.84-03 렌더러가 자동 버튼화)으로 심는다.
    //   warns.k 의 첫 단어 → 조회 가능한 라벨 매핑. 새 warn 을 추가하면 여기 매핑도 한 줄 넣는다(같은 파일).
    const BTN_Q = { '리퍼': '리퍼', '위험물': '위험물', '엑스레이': '엑스레이', 'FR': 'FR', 'OT': 'OT', '탱크': '탱크', 'OOG': 'OOG',
      '데미지': '데미지', '수화물': '수화물', '긴급': '긴급', '45피트': '45피트',
      '트윈초과': '트윈 점검', '트윈무게차': '트윈 점검', '실번호': '실번호 점검', '실번호확인': '실번호 점검' };
    const _btns = [...new Set(warns.map((w) => BTN_Q[String(w.k || '').split(' ')[0]]).filter(Boolean))];
    if (_btns.length) lines.push('', _btns.map((q) => `"${q}"로 상세 확인`).join(' · '));
  } else {
    lines.push(`✅ 특이사항 없음 — 일반 화물만`);
  }
  return lines.join('\n');
}

// V7.90-03: 베이 분포 상세 확장 (사용자 요청 — 검수 실무 정보 전반)
//   공통: 규격(20/40/45)·갑판/홀드. 리퍼: 온도 분포. XRAY: 컨번호 끝4. DG: 클래스.
function formatBayDist(desc, results, parsed = {}) {
  if (results.length === 0) return `📭 ${desc} 없음`;
  const byBay = {};
  //  ★ 일괄수리(2026-11-10): 규격 길이 한 벌(tallyReport.sizeLenOf — 마감텔리 칸을 20·40·45 로 접은 것). 알아보는 규격(라벨 20·40·45 또는 첫 자리 2·4·L·9 — 종전과 같은 범위)만 세고 그 밖은 «?» 그대로.
  const sizeOf = (c) => {
    return sizeLenKnown(c) || '?';   // 4.88: 규격 길이 한 벌(모르면 ?)
  };
  for (const c of results) {
    const b = parseInt(c.bay, 10);
    const k = Number.isFinite(b) ? b : '?';
    const v = byBay[k] = byBay[k] || { n: 0, deck: 0, hold: 0, sz: {}, temps: {}, l4: [], dgc: {} };
    v.n++;
    const t = parseInt(c.tier, 10);
    if (Number.isFinite(t)) { if (t >= 80) v.deck++; else v.hold++; }
    const s = sizeOf(c); v.sz[s] = (v.sz[s] || 0) + 1;
    if (c.rf || parsed.type === 'rf') {
      const tp = (c.tmp != null && String(c.tmp).trim() !== '') ? String(c.tmp).trim() : '미입력';
      v.temps[tp] = (v.temps[tp] || 0) + 1;
    }
    if (parsed.type === 'xray' || parsed.type === 'dg' || parsed.type === 'fr' || parsed.type === 'ot' || parsed.type === 'tk') {
      v.l4.push(c.cn ? c.cn : '?');
    }
    if (c.dg) { const cl = c.dgc || '?'; v.dgc[cl] = (v.dgc[cl] || 0) + 1; }
  }
  const bays = Object.keys(byBay).filter(k => k !== '?').map(Number).sort((a, b) => a - b);
  const head = bays.length <= 8
    ? `📍 ${desc} ${results.length}대 — 베이 ${bays.join(', ')}`
    : `📍 ${desc} ${results.length}대 — ${bays.length}개 베이`;
  const lines = [head];
  const fmtSz = (sz) => ['20', '40', '45'].filter(s => sz[s]).map(s => `${s}ft ${sz[s]}`).join('/');
  for (const b of bays) {
    const v = byBay[b];
    const parts = [];
    if (v.deck + v.hold > 0) parts.push(`갑판 ${v.deck}/홀드 ${v.hold}`);
    const szs = fmtSz(v.sz); if (szs) parts.push(szs);
    const tk = Object.keys(v.temps);
    if (tk.length) parts.push(tk.sort().map(tp => `${tp === '미입력' ? '온도미입력' : degText(tp)}×${v.temps[tp]}`).join(' '));
    const dk = Object.keys(v.dgc);
    if (dk.length) parts.push(dk.sort().map(cl => `cl.${cl}×${v.dgc[cl]}`).join(' '));
    if (v.l4.length && v.l4.length <= 6) parts.push(v.l4.join(', '));
    lines.push(`${String(b).padStart(2, '0')}번 베이 ${v.n}대${parts.length ? ' · ' + parts.join(' · ') : ''}`);
  }
  // 1.85: 컨별 상세 줄은 헬퍼(specialDetailLines) — 나열 답(formatLocationList)과 공유.
  lines.push(...specialDetailLines(results, parsed));
  if (byBay['?']) lines.push(`위치미상 ${byBay['?'].n}대`);
  return lines.join('\n');
}

/**
 * TallyOne 1.17: 끝 4자리가 겹치는 컨을 짝지어 답한다.
 *   왜 — 검수사는 컨을 끝 4자리로 부른다. 겹치는 것이 있으면 그 번호로는 특정이 안 된다.
 *   **같은 방향(양하끼리/선적끼리) 겹친 것을 위로** 올린다 — 그게 실제로 헷갈리는 것이다.
 *   양하-선적으로 갈린 것은 작업 자체가 달라 혼동이 적으므로 아래에 요약만 둔다.
 */
function formatDupL4(desc, results) {
  const groups = new Map();
  for (const c of results) {
    const cn = String(c.cn || '').toUpperCase();
    if (cn.length !== 11) continue;             // 실번호 없는 자리(__SLOT_ 등) 제외
    const k = c.l4 || cn.slice(-4);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(c);
  }
  const dups = [...groups.entries()].filter(([, v]) => v.length > 1).sort((a, b) => a[0].localeCompare(b[0]));
  if (dups.length === 0) return `✅ ${desc} — 끝 4자리 중복 없음 (${results.length}대 확인)`;

  const sameDir = dups.filter(([, v]) => new Set(v.map(c => c._mode)).size === 1);
  const crossDir = dups.filter(([, v]) => new Set(v.map(c => c._mode)).size > 1);
  const total = dups.reduce((t, [, v]) => t + v.length, 0);
  const lines = [`⚠️ ${desc} — 끝 4자리 겹침 ${dups.length}쌍 (${total}대)`];
  const dirLabel = (m) => (m === 'discharge' ? '양하' : m === 'loading' ? '선적' : '');

  const put = (list, head) => {
    if (!list.length) return;
    lines.push('', head);
    for (const [k, v] of list) {
      const one = v.map(c => `${c.cn} ${posWordOf(c)}`).join(' │ ');
      const dirs = [...new Set(v.map(c => dirLabel(c._mode)).filter(Boolean))];
      lines.push(`  ${k}  ${one}${dirs.length === 1 && dirs[0] ? `  (둘 다 ${dirs[0]})` : ''}`);
    }
  };
  put(sameDir, `같은 방향끼리 겹침 — 조회가 실제로 갈립니다 (${sameDir.length}쌍)`);
  if (crossDir.length) {
    lines.push('', `양하·선적으로 갈림 — 혼동은 적음 (${crossDir.length}쌍)`);
    lines.push(`  ${crossDir.map(([k]) => k).join(' · ')}`);
  }
  // 같은 베이 안에서 겹친 것은 따로 짚는다 — 현장에서 가장 위험하다.
  const sameBay = dups.filter(([, v]) => {
    const bays = new Set(v.map(c => String(parseInt(c.bay, 10))));
    return bays.size === 1 && !bays.has('NaN');
  });
  if (sameBay.length) {
    lines.push('', `🔴 같은 베이 안에서 겹침 — ${sameBay.map(([k, v]) => `${k}(${parseInt(v[0].bay, 10)}번 베이)`).join(' · ')}`);
  }
  return lines.join('\n');
}

// 1.85 (검수사 확정 — 1.84-04 확장): FR·OOG·OT 는 치수, DG 는 UN 번호까지 «설명이 있어야 합니다».
//   1.84-04 는 베이 분포 답(formatBayDist)에만 있어 **나열 답·1대 답에서는 안 보였다**(검수사 실측).
//   ① 화물 자체 치수(cg* — 수집기 1.8이 선사 치수 엑셀 BH2717YP063货物尺寸 류를 ediContainers 에 patch)
//   ② EDI DIM 초과 치수(ov*) ③ DG 는 cl./UN/PG. 대수가 적을 때만(≤12) — 많으면 집계가 답이다.
// 1.89 (검수사 확정 — 통합검색 답변 담당이 두 앱 데이터를 응용): 관련 선사 분포 + 담당자(carrierContacts).
export function formatCarriers(cs, ctx = null) {
  if (!cs || !cs.length) return '📭 컨테이너 자료가 아직 없어 선사 분포를 셀 수 없습니다 (리스트/EDI 도착 후 다시 물어보세요)';
  const by = {};
  for (const c of cs) {
    const op = String(c.op || '?').toUpperCase();
    const v = by[op] = by[op] || { n: 0, d: 0, l: 0 };
    v.n++; if (c._mode === 'loading') v.l++; else v.d++;
  }
  const ccFail = !!ctx?.carrierContacts?.__error;   // 못 읽음 — «담당자 미등록» 이라고 말하지 않는다
  const cc = ccFail ? null : (ctx?.carrierContacts || null);
  const ks = Object.keys(by).sort((a, b) => by[b].n - by[a].n);
  const named = ks.filter(k => k !== '?');
  const lines = [`📦 관련 선사 ${named.length}곳 — 총 ${cs.length}대`];
  ks.forEach((k, i) => {
    const v = by[k];
    const ent = cc && cc[k];
    const label = k === '?' ? '(선사 미기재)' : (ent?.label ? `${k}(${ent.label})` : k);
    const md = (v.d && v.l) ? ` (양하 ${v.d} / 선적 ${v.l})` : '';
    const who = k === '?' ? '' : (ent && Array.isArray(ent.contacts) && ent.contacts.length
      ? ' — 담당 ' + ent.contacts.map(x => x.name || x.email).filter(Boolean).join('·')
      : (cc ? ' — 담당자 미등록' : ''));
    lines.push(`${i + 1}. ${label} ${v.n}대${md}${who}`);
  });
  if (ccFail) lines.push('(담당자 명부를 읽지 못했습니다. 잠시 뒤 다시 물어 주세요.)');
  else if (!cc) lines.push('(담당자 명부가 아직 안 올라왔습니다 — 수집기 업로드 후 이름이 붙습니다)');
  return lines.join('\n');
}

// 1.91-02 (검수사 확정 «리퍼 어디에 있어? → 양하인가요 선적인가요? 하고 되묻고 둘다 답»):
//   모드 미명시 조회에 양하·선적이 섞여 있으면 되묻는 말과 함께 갈라서 답한다.
export function needsModeChoice(parsed, results) {
  if (!parsed || parsed.mode) return false;
  if (!(SPECIAL_TYPES.includes(parsed.type) || parsed.posQuery || parsed.listQuery)) return false;
  const hasD = (results || []).some(c => c._mode !== 'loading');
  const hasL = (results || []).some(c => c._mode === 'loading');
  return hasD && hasL;
}

function splitByModeAnswer(results, parsed, fmt) {
  if (parsed?.mode) return fmt(results);   // «양하 리퍼» 처럼 명시하면 종전대로
  const d = results.filter(c => c._mode !== 'loading');
  const l = results.filter(c => c._mode === 'loading');
  if (!d.length || !l.length) return fmt(results);   // 한쪽뿐이면 그대로
  return '양하인가요, 선적인가요? 🐱 둘 다 말씀드릴게요.\n\n【양하 — 여기 있어요】\n' + fmt(d)
    + '\n\n【선적 — 여기에 실릴 거예요】\n' + fmt(l);
}

const SPECIAL_TYPES = ['fr', 'ot', 'oog', 'dg', 'tk', 'rf', 'xray', 'lolo'];   // 1.85-01: 리퍼·X-RAY 도 정보 답 · 1.85-05: LOLO(갠트리)도
function specialDetailLines(results, parsed) {
  if (!SPECIAL_TYPES.includes(parsed?.type) || !results.length || results.length > 12) return [];
  const lines = [''];
  for (const c of results) {
    const bits = [];
    //  3.70-01: 온도 대상이 아닌 리퍼(리퍼드라이·제작컨·수화물)는 «온도 미입력» 이 아니다 — 판정은 utils.reeferTempExempt 한 벌
    const _rx = c.rf ? reeferTempExempt(c) : '';
    if (c.rf) bits.push(c.tmp != null && String(c.tmp).trim() !== '' ? `설정 ${degText(c.tmp)}` : _rx ? `${{ rfdry: '리퍼드라이', mkcon: '제작컨', lugg: '수화물' }[_rx]} (온도 대상 아님)` : '온도 미입력');
    if (c._xray) bits.push('X-RAY 대상');
    if (c.dg) bits.push(`cl.${c.dgc || '?'}${c.un ? ` UN${c.un}` : ' (UN 미기재)'}${c.pg ? ` PG ${c.pg}` : ''}`);
    if (c.cgL || c.cgW || c.cgH) {
      bits.push(`화물 ${c.cgL || '?'}×${c.cgW || '?'}×${c.cgH || '?'}mm${c.cgWt ? ` ${(Number(c.cgWt) / 1000).toFixed(1)}t` : ''}${c.cgPcs ? ` ×${c.cgPcs}건` : ''}`);
    }
    const dims = [];
    if (c.ovh) dims.push(`높이+${c.ovh}cm`);
    if (c.ovw) dims.push(`폭+${c.ovw}cm`);
    if (c.ovl) dims.push(`길이+${c.ovl}cm`);
    if (dims.length) bits.push(`선사 신고 ${dims.join(' ')}`);
    /* ★ 2.25 (검수사 정의 2026-08-23): *«초과치수는 폭 길이 높이 셋중에 하나라도 FR범위를 벗어나면
       초과치수인데 사진을 보더라도 높이에서 걸리는데 왜 초과치수 없음인지?»* — 맞다.
       종전엔 판정이 없었다. `ovh/ovw/ovl` 은 **선사가 EDI DIM 에 적어 보낸** 값일 뿐이고,
       그것이 없으면 실치수를 갖고 있으면서도 «초과 치수 기재 없음» 이라고만 했다.
       이제 실치수가 있으면 **앱이 대본다** — 걸리는 것이 무엇인지까지 말한다. */
    const _od = overDims(c);
    if (_od && _od.over) bits.push(`⚠ 규격 초과 ${_od.parts.join(' · ')}`);
    else if (_od) bits.push('규격 안');
    else if (['fr', 'oog', 'ot'].includes(parsed?.type) && !c.dg && !dims.length) bits.push('치수 자료 없음');
    if (c.sl) bits.push(`씰 ${c.sl}`);   // 2.05 (검수사 «FR 실 어디에 있어» — 씰 질문에 씰번호가 답에 있어야)
    if (c.wt) bits.push(`${(Number(c.wt) / 1000).toFixed(1)}t`);
    lines.push(`  ${c.cn || '?'} — ${posWordOf(c)}${bits.length ? ' · ' + bits.join(' · ') : ''}`);
  }
  return lines;
}

function formatLocationList(desc, results, parsed = null) {
  if (results.length === 0) return `📭 ${desc} 없음`;
  const lines = [`📍 ${desc} 총 ${results.length}대`];
  if (results.length > 5) {
    const fCount = results.filter(c => c.fe === 'F').length;
    const eCount = results.filter(c => c.fe === 'E').length;
    const dCount = results.filter(c => c._mode === 'discharge').length;
    const lCount = results.filter(c => c._mode === 'loading').length;
    const sub = [];
    if (fCount + eCount > 0) sub.push(`F ${fCount} / E ${eCount}`);
    if (dCount + lCount > 0) sub.push(`양하 ${dCount} / 선적 ${lCount}`);
    if (sub.length > 0) lines.push(sub.join(' · '));
  }
  const max = 50;
  const list = results.slice(0, max);
  list.forEach((c, i) => {
    const tag = [];
    if (c.fe) tag.push(c.fe);
    if (c.rf && c.tmp) tag.push(degText(c.tmp));
    if (c.dg) tag.push(`DG${c.dgc || ''}${c.un ? ' UN' + c.un : ''}`);
    if (c._xray) tag.push('X-RAY');
    if (c.lolo) tag.push('🏗갠트리');
    if (c.dbl) tag.push('⇅2단');
    if (c._comp) tag.push('✅');
    const tagStr = tag.length ? ` [${tag.join(' ')}]` : '';
    lines.push(`${i + 1}. ${c.cn || '?'} @ ${posWordOf(c) || '위치미상'}${tagStr}`);   // 4.23-01 3차: 규격 다른 맞교환은 «자리 미정(앱 짐작 …)» — 머리줄(entityHead)과 같은 말
  });
  if (results.length > max) lines.push(`(${results.length - max}대 더 있음)`);
  lines.push(...specialDetailLines(results, parsed));   // 1.85: 나열 답에도 특수화물 상세
  return lines.join('\n');
}

// M3.3: 베이 용량/짝꿍 분석
function formatCapacity(parsed, allContainers, ctx = null) {
  const baySlot = buildBaySlotMap(allContainers);
  if (parsed.bay) {
    const bayN = parseInt(parsed.bay, 10);
    if (isNaN(bayN)) return `📭 베이 인식 실패`;
    const isEven = bayN % 2 === 0;
    const sizeLabel = isEven ? '40피트' : '20피트';
    const pairBays = isEven ? [bayN - 1, bayN + 1].filter(n => n > 0) : [];

    const main = baySlot[bayN] || { cons: [], slots: new Set() };
    const mainCur = main.cons.length;
    const mainCap = main.slots.size;
    const mainFree = Math.max(0, mainCap - mainCur);

    const lines = [`📊 ${bayN}번 베이 (${sizeLabel}) 적재 분석`];
    lines.push(`현재 적재: ${mainCur}대`);
    if (mainCap > 0) {
      lines.push(`관측 슬롯: ${mainCap}개 (이번 항차 기준)`);
      lines.push(`빈 슬롯: ${mainFree}개`);
    } else {
      lines.push(`(이번 항차에 ${bayN}번 베이 데이터 없음)`);
    }
    const dC = main.cons.filter(c => c._mode === 'discharge').length;
    const lC = main.cons.filter(c => c._mode === 'loading').length;
    if (dC + lC > 0) lines.push(`└ 양하 ${dC} / 선적 ${lC}`);

    if (pairBays.length > 0) {
      lines.push('', `🔗 짝꿍 베이 (트윈 가능):`);
      let totalCur = mainCur, totalCap = mainCap;
      pairBays.forEach(pn => {
        const p = baySlot[pn] || { cons: [], slots: new Set() };
        const pCur = p.cons.length, pCap = p.slots.size, pFree = Math.max(0, pCap - pCur);
        totalCur += pCur; totalCap += pCap;
        if (pCur > 0 || pCap > 0) {
          lines.push(`  • ${pn}번 (20피트): 현재 ${pCur}대 / 슬롯 ${pCap} / 빈 ${pFree}`);
        } else {
          lines.push(`  • ${pn}번 (20피트): 데이터 없음 (통로일 가능성)`);
        }
      });
      lines.push(`📦 합산 (${bayN}+${pairBays.join('/')}): 현재 ${totalCur} / 슬롯 ${totalCap} / 빈 ${Math.max(0, totalCap - totalCur)}`);
    }
    lines.push('', `※ 슬롯 수는 이번 항차에 컨이 있는 위치 기준`,
                   `   실제 선박 최대 용량은 도면 참고`);
    return lines.join('\n');
  }

  // 1.26: **베이를 안 짚었으면 배 전체를 묻는 것이다** — 본선 구조와 실적으로 답한다.
  //   종전엔 이번 항차에 컨이 놓인 자리(관측 슬롯)만 셌다. 그건 "지금 몇 자리 찼나" 이지
  //   "이 배에 몇 대까지 싣나" 가 아니다. 검수사 질문은 후자였다(오답 리포트 2026-08-07).
  //   근거: ships/{키}/structure (베이·페어·슬롯) + stats (항차수·양하/선적 누계).
  //   ⚠ 여기서 낸 수는 **관측치**다. 도면상 선복이 아니다 — 그 사실을 문장으로 밝힌다.
  const st = ctx?.shipLib?.structure, sx = ctx?.shipLib?.stats;
  if (st || sx) {
    const lines = ['📊 이 배에 몇 대까지 싣나'];
    if (st) {
      const bc = st.bay_count ?? (st.bays?.length || 0);
      const pr = st.pairs ? Object.keys(st.pairs).length / 2 : 0;
      lines.push(`🚢 본선 구조: ${bc}베이${pr ? ` · 페어 ${pr}쌍` : ''}` +
                 `${st.has_deck ? ' · 덱' : ''}${st.has_hold ? '/홀드' : ''}`);
      if (st.total_slots) lines.push(`   관측 슬롯 ${st.total_slots.toLocaleString()}개`);
    }
    if (sx?.total_voyages > 0) {
      const avgL = Math.round((sx.total_loading || 0) / sx.total_voyages);
      const avgD = Math.round((sx.total_discharge || 0) / sx.total_voyages);
      lines.push(`📈 실적 ${sx.total_voyages}항차 — 선적 평균 ${avgL}대 · 양하 평균 ${avgD}대`);
      lines.push(`   누계 선적 ${(sx.total_loading || 0).toLocaleString()} · 양하 ${(sx.total_discharge || 0).toLocaleString()}`);
    }
    // 이번 항차 현재
    const nowL = allContainers.filter(c => c._mode === 'loading').length;
    const nowD = allContainers.filter(c => c._mode === 'discharge').length;
    if (nowL || nowD) lines.push(`📦 이번 항차 현재: 선적 ${nowL}대 · 양하 ${nowD}대`);
    lines.push('', '※ 위 수는 지난 항차에서 실제로 관측된 값입니다.',
                   '   도면상 최대 선복이 아니며, 확정 수량은 선적 기준 EDI 가 와야 정해집니다.');
    return lines.join('\n');
  }

  // 전체 빈 슬롯 분포 (본선 구조가 없을 때)
  let totalCons = 0, totalSlots = 0;
  const free = [];
  Object.entries(baySlot).forEach(([bn, v]) => {
    totalCons += v.cons.length;
    totalSlots += v.slots.size;
    const f = v.slots.size - v.cons.length;
    if (f > 0) free.push({ bay: parseInt(bn, 10), free: f });
  });
  const lines = [`📊 전체 적재 분석`,
                 `현재 ${totalCons}대 / 관측 슬롯 ${totalSlots}개`,
                 `빈 슬롯 합계: ${Math.max(0, totalSlots - totalCons)}개`];
  if (free.length > 0) {
    free.sort((a, b) => b.free - a.free);
    lines.push('', `🟢 빈 슬롯 많은 베이 TOP 10:`);
    free.slice(0, 10).forEach(({ bay, free: f }) => lines.push(`  • ${bay}번: ${f}개`));
  }
  lines.push('', `※ 정확한 베이별: "[베이번호]번 베이 실을 수 있어"`);
  return lines.join('\n');
}

// M3.3: 빈자리 (= 슬롯 - 적재)
function formatVacant(parsed, allContainers) {
  // capacity와 같은 원리지만 빈자리 위주로
  const baySlot = buildBaySlotMap(allContainers);
  if (parsed.bay) {
    const bayN = parseInt(parsed.bay, 10);
    const v = baySlot[bayN] || { cons: [], slots: new Set() };
    //  ★ 5.28-05 — 종전 «빈 슬롯 0개 / 현재 적재 60대 / 관측 슬롯 45개» 는 양하·선적을 한데 세어 모순이었다(2026-11-27 클로드2 시험 14베이).
    //    «관측 슬롯» 은 이 항차 컨이 놓인 칸뿐이라 빈칸 수를 셀 수 없다 — 모드별로 차지한 칸 수만 말하고, 빈칸 전체는 베이 그림에서 보라고 한다.
    const _occ = (m) => new Set(v.cons.filter((c) => (m === 'loading') === (c._mode === 'loading')).filter((c) => c.row && c.tier).map((c) => `${c.row}-${c.tier}`)).size;
    const dOcc = _occ('discharge'), lOcc = _occ('loading');
    const lines = [`📊 ${bayN}번 베이 — 양하 ${dOcc}칸 · 선적 ${lOcc}칸에 이번 항차 컨이 있어요(양하·선적 합쳐 ${v.slots.size}칸).`];
    lines.push('빈칸 수는 그 베이 칸 전체(베이 그림)가 있어야 셀 수 있어요 — 특정 칸은 «14베이 홀드 03로우 비었어?» 처럼 로우를 붙여 물으면 그 줄을 보여 드려요.');
    return lines.join('\n');
  }
  // 바닥 빈자리 (zone+bottom 결합 시 row별 최저 tier가 비어있는 곳)
  if (parsed.bottomQuery) {
    return formatBottomVacant(parsed, allContainers);
  }
  // 전체 빈자리
  let totalCons = 0, totalSlots = 0;
  const free = [];
  Object.entries(baySlot).forEach(([bn, v]) => {
    totalCons += v.cons.length;
    totalSlots += v.slots.size;
    const f = v.slots.size - v.cons.length;
    if (f > 0) free.push({ bay: parseInt(bn, 10), free: f });
  });
  const lines = [`📊 전체 빈 슬롯: ${Math.max(0, totalSlots - totalCons)}개`];
  if (free.length > 0) {
    free.sort((a, b) => b.free - a.free);
    lines.push('', `빈 슬롯 많은 베이 TOP 10:`);
    free.slice(0, 10).forEach(({ bay, free: f }) => lines.push(`  • ${bay}번: ${f}개`));
  }
  return lines.join('\n');
}

// M3.3: 바닥 빈자리 — row별 최저 tier가 비어있는 위치
function formatBottomVacant(parsed, allContainers) {
  // row별로 그 row에 등장한 모든 tier를 수집 → 그 row의 최저 tier가 적재되지 않은 경우
  const rowTiers = {};  // "bay-row-zone" → Set of tiers
  allContainers.forEach(c => {
    if (!c.bay || !c.row || !c.tier) return;
    const tn = parseInt(c.tier, 10);
    if (isNaN(tn)) return;
    if (parsed.zone === 'deck' && tn < 80) return;
    if (parsed.zone === 'hold' && tn >= 80) return;
    if (parsed.bay && normalizeBay(c.bay) !== parsed.bay) return;
    const zone = tn >= 80 ? 'deck' : 'hold';
    const key = `${normalizeBay(c.bay)}-${c.row}-${zone}`;
    if (!rowTiers[key]) rowTiers[key] = new Set();
    rowTiers[key].add(tn);
  });
  // 각 row의 최저 tier
  const occupiedAtBottom = new Set();
  allContainers.forEach(c => {
    if (!c.bay || !c.row || !c.tier) return;
    const tn = parseInt(c.tier, 10);
    if (isNaN(tn)) return;
    const zone = tn >= 80 ? 'deck' : 'hold';
    const key = `${normalizeBay(c.bay)}-${c.row}-${zone}`;
    if (!rowTiers[key]) return;
    const minTier = Math.min(...rowTiers[key]);
    if (tn === minTier) occupiedAtBottom.add(`${key}-${tn}`);
  });
  // 비어있는 바닥 = rowTiers에는 있지만 occupiedAtBottom에 없는 row의 최저 tier
  const vacantBottoms = [];
  Object.entries(rowTiers).forEach(([key, tiers]) => {
    const minTier = Math.min(...tiers);
    if (!occupiedAtBottom.has(`${key}-${minTier}`)) {
      const [bay, row, zone] = key.split('-');
      vacantBottoms.push({ bay, row, tier: String(minTier).padStart(2, '0'), zone });
    }
  });

  const desc = (parsed.zone === 'hold' ? '홀드 ' : parsed.zone === 'deck' ? '갑판 ' : '') + '바닥';
  const lines = [`📊 ${desc} 빈자리: ${vacantBottoms.length}개`];
  if (vacantBottoms.length > 0) {
    // 베이별로 정리
    const byBay = {};
    vacantBottoms.forEach(v => {
      if (!byBay[v.bay]) byBay[v.bay] = [];
      byBay[v.bay].push(v);
    });
    Object.entries(byBay)
      .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
      .slice(0, 30)
      .forEach(([bay, list]) => {
        const positions = list.map(v => `row${v.row}-t${v.tier}`).join(', ');
        lines.push(`  • ${bay}번 베이 (${list.length}개): ${positions}`);
      });
  }
  lines.push('', `※ 바닥 = 각 row의 최저 tier 위치`);
  return lines.join('\n');
}

// M3.3: 베이별 분포
function formatBayBreakdown(parsed, allContainers) {
  // 다른 조건이 있으면 먼저 필터
  let filtered = allContainers;
  const tmpParsed = { ...parsed, bayBreakdown: false, isStat: false };
  if (parsed.fe || parsed.type || parsed.mode || parsed.zone ||
      parsed.dgClass || parsed.un || parsed.weightMin !== null || parsed.weightMax !== null) {
    filtered = applyNLFilter(allContainers, tmpParsed);
  }
  const map = {};
  filtered.forEach(c => {
    const bn = parseInt(normalizeBay(c.bay), 10);
    if (isNaN(bn)) return;
    if (!map[bn]) map[bn] = { total: 0, F: 0, E: 0, comp: 0 };
    map[bn].total++;
    if (c.fe === 'F') map[bn].F++;
    else if (c.fe === 'E') map[bn].E++;
    if (c._comp) map[bn].comp++;
  });
  const desc = describeQuery({ ...parsed, bayBreakdown: false, isStat: false });
  const lines = [`📊 ${desc || '전체'} 베이별 분포 (총 ${filtered.length}대)`];
  const sorted = Object.entries(map).sort((a, b) => parseInt(a[0]) - parseInt(b[0]));
  sorted.forEach(([bn, v]) => {
    const compStr = v.comp > 0 ? ` ✅${v.comp}` : '';
    lines.push(`  • ${bn}번: ${v.total}대 (F${v.F}/E${v.E})${compStr}`);
  });
  if (sorted.length === 0) lines.push('  (데이터 없음)');
  return lines.join('\n');
}

// M3.3: 단수 분석 (progress 무시 — 모든 컨 기준)
function formatStack(parsed, allContainers) {
  let filtered = allContainers;
  if (parsed.bay || parsed.zone) {
    // progressQuery / tierStackQuery / isStat 모두 빼고 베이/구역만 적용
    const tmpParsed = {
      ...parsed,
      tierStackQuery: false, isStat: false, progressQuery: null,
      capacityQuery: false, vacantQuery: false, posQuery: false, listQuery: false,
    };
    filtered = applyNLFilter(allContainers, tmpParsed);
  }
  // 베이+row별 tier 종류 = 단수
  const stackMap = {};  // "bay-row" → Set of tiers
  filtered.forEach(c => {
    if (!c.bay || !c.row || !c.tier) return;
    const tn = parseInt(c.tier, 10);
    if (isNaN(tn)) return;
    const key = `${normalizeBay(c.bay)}-${c.row}`;
    if (!stackMap[key]) stackMap[key] = new Set();
    stackMap[key].add(tn);
  });
  // 베이별 평균 단수
  const bayStacks = {};  // bay → [stackCount per row]
  Object.entries(stackMap).forEach(([key, tiers]) => {
    const [bay] = key.split('-');
    if (!bayStacks[bay]) bayStacks[bay] = [];
    bayStacks[bay].push(tiers.size);
  });

  const lines = [];
  if (parsed.bay) {
    const stacks = bayStacks[parsed.bay] || [];
    if (stacks.length === 0) return `📭 ${parsed.bay}번 베이 단수 데이터 없음`;
    const max = Math.max(...stacks);
    const min = Math.min(...stacks);
    const avg = (stacks.reduce((a, b) => a + b, 0) / stacks.length).toFixed(1);
    // 가장 높이 쌓인 tier
    const allTiers = [];
    Object.entries(stackMap).forEach(([key, tiers]) => {
      if (key.startsWith(`${parsed.bay}-`)) tiers.forEach(t => allTiers.push(t));
    });
    const highestTier = allTiers.length > 0 ? Math.max(...allTiers) : 0;
    lines.push(`📊 ${parsed.bay}번 베이 단수`);
    lines.push(`row별 단수: 최소 ${min} / 최대 ${max} / 평균 ${avg}단`);
    lines.push(`가장 높이 쌓인 tier: ${String(highestTier).padStart(2, '0')}`);
    return lines.join('\n');
  }

  // 전체 베이의 단수 분포
  const overall = Object.values(bayStacks).flat();
  if (overall.length === 0) return `📭 단수 데이터 없음`;
  const maxStack = Math.max(...overall);
  const avgStack = (overall.reduce((a, b) => a + b, 0) / overall.length).toFixed(1);
  lines.push(`📊 전체 단수 분석`);
  lines.push(`평균 ${avgStack}단 / 최대 ${maxStack}단`);
  lines.push('', `베이별 최대 단수 TOP 10:`);
  Object.entries(bayStacks)
    .map(([bn, arr]) => ({ bay: parseInt(bn), max: Math.max(...arr) }))
    .sort((a, b) => b.max - a.max)
    .slice(0, 10)
    .forEach(({ bay, max }) => lines.push(`  • ${bay}번: ${max}단`));
  return lines.join('\n');
}

// M3.3: 진행 상황
function formatProgress(parsed, results, allContainers, ctx = null) {
  // 진행 상황 자체는 desc에서 빼고 깔끔하게
  const baseDesc = describeQuery({ ...parsed, progressQuery: null }) || '전체';

  const baseParsed = { ...parsed, progressQuery: null };
  const baseResults = applyNLFilter(allContainers, baseParsed);
  //  3.60-18 (M7·다수결 V5 — 검수사 Q3 «잔여 분모 = 리스트»): 조건 없는 «얼마나 남았어» 는 호출부(mir.js voyageCountsOf)가 센 **리스트 기준** 대수를 그대로 답한다 —
  //    홈 카드·수석 보드(progressOf)와 같은 수. 넘겨받은 컨(EDI∪리스트)을 다시 세면 라이브 MCSN 637N 이 홈 127 / 미르 287 로 갈렸다. 조건(베이·규격·모드 밖)이 붙으면 종전대로 넘겨받은 컨을 센다.
  const _vc0 = ctx && ctx.voyageCounts && Number(ctx.voyageCounts.total) > 0 ? ctx.voyageCounts : null;
  const _plain0 = !parsed.bay && !parsed.size && !parsed.fe && !parsed.type && !parsed.temp && !parsed.zone && !parsed.dgClass && !parsed.un && !parsed.pod && !parsed.pol
    && !parsed.portAny && !parsed.digits && !parsed.bayTrio && parsed.weightMin == null && parsed.weightMax == null;
  //    넘겨받은 컨이 한 모드뿐(양하선적 탭 카드)이면 그 모드의 수를 본문으로, 항차 전체는 아래 덧줄로(3.53-12 모양 유지).
  const _modesIn = new Set((Array.isArray(allContainers) ? allContainers : []).map((c) => (c && c._mode === 'loading' ? 'loading' : 'discharge')));
  //  5.77-01: 묻는 말에 양하·선적이 없고 배에 두 방향이 있으면 배 전체다 — 선적 컨이 아직 없는 화면에서 «남은 0대» 라 하지 않는다.
  const _vcAll = (ctx && ctx.voyageCounts) || null;
  const _bm0 = _vcAll && _vcAll.byMode;
  const _both = !!(_bm0 && _bm0.discharge && _bm0.loading && ((_bm0.discharge.total > 0 && _bm0.loading.total > 0) || (_vcAll.unknown || []).length));
  const _H = _plain0 && _vcAll && (_vc0 || (_vcAll.unknown || []).length) ? remainHeadOf(_vcAll, parsed.mode || null) : null;
  if (_H && _H.unknown) {
    return withShipNotes(`${_H.text}\n배정목록과 앱에 ${_H.unknown} 대수가 아직 없어서 남은 대수는 다 말씀드리지 못해요.${parsed.progressQuery === 'done' ? `\n✅ 지금까지 완료 ${_vcAll.done}대` : ''}`, _vcAll, parsed.craneAsked);
  }
  const _mainMode = parsed.mode || (!_both && _modesIn.size === 1 ? [..._modesIn][0] : null);
  const _vcMain = (_vc0 && _plain0) ? (_mainMode ? ((_vc0.byMode || {})[_mainMode] || null) : _vc0) : null;
  const _HL = _H && parsed.progressQuery !== 'done' ? _H : null;   // 남은 대수를 물은 말 — 첫 문장과 아랫줄이 같은 방향을 센다
  const totalCount = _HL ? _HL.total : _vcMain && Number(_vcMain.total) > 0 ? Number(_vcMain.total) : baseResults.length;
  const doneCount = _HL ? _HL.done : _vcMain && Number(_vcMain.total) > 0 ? (Number(_vcMain.done) || 0) : baseResults.filter(c => c._comp).length;
  const pendingCount = totalCount - doneCount;
  const pct = totalCount > 0 ? Math.round(doneCount / totalCount * 100) : 0;

  //  ★ 5.28-05 — 대상이 0대면 «완료 0대 / 전체 0대 (0%) / 남은 작업 0대» 대신 없다고 말한다(2026-11-27 클로드2 시험 «OOG 데크 최상단 아닌 데 들어간 거 있어»).
  //    감사 중 5 — 모드 말고 다른 거르기 조건이 있고, 그 모드 자료는 있을 때만(자료 수집 전 배의 «선적 몇 대 남았어» 는 종전 답).
  const _otherCond = !!(parsed.bay || parsed.size || parsed.fe || parsed.type || parsed.temp != null || parsed.zone || parsed.dgClass || parsed.un || parsed.pod || parsed.pol || parsed.portAny || parsed.digits || parsed.topQuery || parsed.bottomQuery || parsed.weightMin != null || parsed.weightMax != null);
  const _modeRows = (Array.isArray(allContainers) ? allContainers : []).filter((c) => c && (!parsed.mode || (parsed.mode === 'loading') === (c._mode === 'loading')));
  if (totalCount === 0 && _otherCond && _modeRows.length && parsed.bay && !_modeRows.some((c) => Number(c.bay) > 0)) return `📭 ${baseDesc} — 이 자료에는 아직 위치(베이)가 없어요. 위치가 들어오면 베이별로 셀 수 있어요.`;   // 감사 재판정 하 2
  if (totalCount === 0 && _otherCond && _modeRows.length) return `📭 ${baseDesc} 없음 — 이 항차 자료(EDI·리스트)에 해당 컨이 없어요.`;
  const lines = [];
  //  3.53-12: 대수는 **완료 기록 한 숫자**로 답한다 — 외부 합계(«실제(터미널)» 줄)는 떼어 냈다(검수사 2026-09-15 «사용안하기로 했습니다» · 09-21).
  if (parsed.progressQuery === 'done') {
    lines.push(`✅ ${baseDesc} 완료: ${doneCount}대 / 전체 ${totalCount}대 (${pct}%)`);
    lines.push(`남은 작업: ${pendingCount}대`);
  } else {
    if (_HL) lines.push(_HL.text);
    lines.push(`⏳ ${_HL && !parsed.mode && _HL.dirs.length === 1 ? _SIDE_KO[_HL.dirs[0]] : baseDesc} 남은 작업: ${pendingCount}대 / 전체 ${totalCount}대`);
    lines.push(`완료: ${doneCount}대 (${pct}%)`);
    // 1.93 (검수사 확정): 애매한 «얼마나 남았어»는 기본 답(이해 차원)만 주고,
    //   «질문 방식을 바꿔 달라고 사용자에게 어필» — 유도 문구는 1.84-03 패턴이라 자동으로 버튼이 된다.
    lines.push('');
    lines.push('더 자세히 물으실 수 있어요 — "지금 홀드 몇 개 남았어"로 상세 확인 · "몇 시에 끝나"로 상세 확인 · "몇 시간 걸릴까"로 상세 확인');
  }

  //  3.53-12: 열린 탭만 넘겨받은 화면(양하선적 탭 카드)은 위 숫자가 그 탭 것이다 — «몇 시에 끝나»·«작업 속도» 는 항차 전체 잔여로 답하므로
  //    조건 없는 질문이면 항차 전체 잔여를 한 줄 덧붙여 두 답이 같은 수를 말하게 한다(2차 시뮬 지적: DJCT 양하 탭 33대 ↔ 293대).
  {
    const vc = ctx && ctx.voyageCounts;
    const plain = !parsed.bay && !parsed.size && !parsed.fe && !parsed.type && !parsed.temp && !parsed.zone && !parsed.dgClass && !parsed.un && !parsed.pod && !parsed.pol
      && !parsed.portAny && !parsed.digits && !parsed.bayTrio && parsed.weightMin == null && parsed.weightMax == null;
    //  5.77-01: 남은 것이 선적뿐이면 선적만 말한다 — 끝난 양하가 섞인 «항차 전체» 줄을 덧붙이지 않는다.
    const _lodOnly = _HL && _HL.dirs.length === 1 && _HL.dirs[0] === 'loading' && !(_bm0.discharge.total - _bm0.discharge.done > 0);
    if (plain && !_lodOnly && vc && Number(vc.total) > 0 && (Number(vc.total) !== totalCount || Number(vc.done) !== doneCount)) {
      const bm = vc.byMode || {};
      const seg = ['discharge', 'loading'].filter((m) => bm[m] && bm[m].total > 0).map((m) => `${m === 'loading' ? '선적' : '양하'} ${bm[m].total - bm[m].done}`).join(' · ');
      lines.splice(_HL ? 3 : 2, 0, `항차 전체로는 남은 ${vc.total - vc.done}대${seg ? ` (${seg})` : ''} · 완료 ${vc.done} / 전체 ${vc.total}`);
    }
  }

  //  2.55: 표본은 **baseResults 에서 다시 뽑는다.** 넘겨받은 results 는 완료가 입혀지기 전에 걸러진 것이라
  //   항차 화면에서 «완료된 컨» 목록이 통째로 비어 있었다(숫자와 목록이 어긋난다).
  //  3.74: 터미널 본선현황으로 센 항차 전체 숫자(_vcMain.term)면 컨 표본을 안 붙인다 — 숫자는 터미널, 표본은 앱 완료 기록이라 둘이 어긋나 보인다.
  if (_vcMain && _vc0 && _vc0.term) lines.push(termBasisLine(_vc0, _HL ? _HL.dirs : null, false));
  const shown = (_vcMain && _vc0 && _vc0.term) ? [] : baseResults.filter((c) => (parsed.progressQuery === 'done' ? !!c._comp : !c._comp));
  if (shown.length > 0 && shown.length <= 50) {
    lines.push('', `${parsed.progressQuery === 'done' ? '완료된' : '남은'} 컨 (${Math.min(shown.length, 10)}대):`);
    shown.slice(0, 10).forEach((c, i) => {
      const tag = [];
      if (c.fe) tag.push(c.fe);
      if (c.rf && c.tmp) tag.push(degText(c.tmp));
      if (c.dg) tag.push(`DG${c.dgc || ''}`);
      lines.push(`  ${i + 1}. ${c.cn || '?'} @ ${posWordOf(c) || '?'}${tag.length ? ' [' + tag.join(' ') + ']' : ''}`);
    });
    if (shown.length > 10) lines.push(`  ... 외 ${shown.length - 10}대`);
  }
  return _vc0 ? withShipNotes(lines.join('\n'), _vc0, parsed.craneAsked) : lines.join('\n');
}

// ─── TallyOne 1.69-02: 진행 질문 두 갈래 — 근본 하나 (검수사 확정 2026-08-14) ───
//   "그냥 진행 상태를 질문하면 앱대상이 맞고, 실제 진행 상황을 물으면 수석대쉬보드에
//    실시간 작업보드처럼 알려줘야 함. 현 진행 상황은/실제 진행 상황은 — 2가지 다른 답이 나와야 함."
//   항차 화면(SearchPanel)과 통합검색(GlobalSearchPage)이 이 함수들을 함께 쓴다 — 답의 근본은 하나.
//   각 답 끝에 반대쪽 안내 한 줄을 붙여 두 갈래가 서로를 가리킨다.
// ─── ★ 2.55 — 대수를 물으면 **두 숫자로 답한다** (검수사 확정 2026-08-26) ───
//   *«이제 작업한 갯수를 물어보거나 남은갯수를 물어보면 두가지 답이 나와야 합니다.
//     실제로 작업한거와 앱에 기록된거»* · *«당분간은 그렇게 가야합니다 앱으로 전부 작업할때까지는»*
//
//   ★ 왜 — 검수사 말고는 앱에 완료를 거의 안 찍는다. 실측(STSE 2665E · 08-26 10:00):
//     터미널 실적 **181대**인데 앱 기록 **116대** — 65대가 안 찍혀 있다.
//     한 숫자만 내면 어느 쪽을 내도 틀린 답이 된다. 그래서 둘 다 내고 **차이까지 말한다.**
//   ⚠ 이것은 1.69-02(«실제» 라고 말해야 터미널 답이 나오는 두 갈래)를 **대체한다.**
//     그때는 검수사가 «실제 진행 상황» 이라고 물어야 터미널 수를 봤다 — 그 말을 모르면 앱 수만 봤다.
//     이제 묻는 말과 상관없이 둘 다 나온다. 두 갈래 함수는 남기되 서로의 숫자를 한 줄씩 싣는다.
//   ⛔ 판정을 두 벌로 만들지 않는다 — 진행 답·앱 갈래·터미널 갈래·브리핑이 **전부 이 함수**를 부른다.
//  ★ 3.8: 등록 문장에 화면이 내는 확인 글 — 실제 쓰기는 화면(SearchPanel·VoyagePage·GlobalSearchPage)의 effect 가
//    fbSetVoyageCraneCrew 로 하고, 성공하면 음성으로 «…로 기억했어요» 를 붙인다. 여기서는 **무엇을 어디에 적는지**만 말한다.
export function crewSetText(cs, shipLabel = '', nowMs = Date.now(), info = null, voyage = null) {
  if (cs && cs.timed) return timedCrewText(cs.timed, shipLabel, nowMs, info, voyage);   // 5.22 — 그 배 info(조 등록·교대 기록)를 같이 봐야 저장부와 같은 판정이 된다
  //  ★ 5.16 공동 담당 — 등록·해제 확인 글. 이름이 둘 미만이면 적지 않았다고 말한다(저장하는 자리도 둘 미만이면 안 적는다 — fbSetCrewPool).
  if (cs && cs.pool) {
    const P = cs.pool; const sl = shipLabel ? shipLabel + ' ' : '';
    const unk = (Array.isArray(P.unknown) && P.unknown.length) ? `\n⚠ «${P.unknown.join('» · «')}» 은 검수원 명단에 없어 못 적었어요 — 명단에 있는 이름으로 다시 말해 주세요.` : '';
    if (P.clear) return `📝 ${sl}호기 공동 담당을 풀었어요. 이제 다시 한 호기에 한 사람으로 적습니다(바꾼 시각 기록은 남겨 둡니다).`;
    if (!Array.isArray(P.names) || P.names.length < 2) return `🤔 ${sl}공동 담당은 명단에 있는 이름이 두 사람 이상이어야 적어요.${unk}`;
    return `📝 ${sl}호기 공동 담당 — ${P.names.join(' · ')} 로 기억할게요.\n이 분들끼리는 호기를 막지 않아요. 바꿔 주러 간 사람이 그 호기만 누르면 바로 넘어가고, 바꾼 시각을 남겨 터미널 실적도 그때 사람 이름으로 붙입니다.${P.names.length >= 3 ? '\n«교대표» 라고 물으시면 시작 보고 시각부터 한 시간마다 바꿀 순서를 짜 드려요.' : ''}${unk}`;
  }
  //  3.21: «선수·선미» 로 말했는데 그 배 실적이 아직 없어 못 가린 경우 — **조용히 버리지 않고 되묻는다**(§4-3).
  //    유도는 저장하는 자리에서 `utils.resolveCrewSides` 가 한다(한 벌). 여기 needPos 가 남아 있으면 못 가린 것이다.
  const _need = (cs && Array.isArray(cs.needPos)) ? cs.needPos : [];
  const _hasCrew = !!(cs && Array.isArray(cs.crew) && cs.crew.length);
  if (_need.length && !_hasCrew) {
    const who = _need.map((q) => `${q.side} ${q.name}`).join(' · ');
    let out = `🤔 ${shipLabel ? shipLabel + ' ' : ''}${who} 로 들었는데, **이 배는 아직 작업 기록이 없어 어느 호기가 선수·선미인지 못 가려요.**\n`
      + `작업이 시작되면 내려놓은 베이로 제가 알아서 가립니다. 지금은 «${cs.shift || '야간'} 1호기 ${_need[0].name}» 처럼 호기로 알려 주세요.`;
    if (Array.isArray(cs.unknown) && cs.unknown.length) {
      out += `\n⚠ «${cs.unknown.map((u) => u.tok).join('» · «')}» 은 검수원 명단에 없어 못 적었어요.`;   // 3.21 감사: 유도 실패 경로에서도 이 말을 살린다
    }
    return out;
  }
  if (!cs || !Array.isArray(cs.crew) || !cs.crew.length) return null;
  const k = crewShiftKey(cs.shift, nowMs, cs.dayOff || 0);
  const who = cs.crew.map((c) => `${c.no}호기 ${c.name}`).join(' · ');
  //  4.12-02: 날짜 말을 했으면 «어제 야간 → 10-07 야간조» 처럼 어느 날로 알아들었는지 보인다 — 잘못 알아들으면 사람이 바로 본다(07:15 PCSZ 사고).
  const _dwEcho = cs.dayWord ? `«${cs.dayWord}${cs.shift ? ' ' + cs.shift : ''}» → ` : '';
  let out = `📝 ${shipLabel ? shipLabel + ' ' : ''}${_dwEcho}${k.key}조 — ${koJosa(who, '으로')} 기억할게요.`;
  //  3.21: 선수·선미로 말한 것을 실적으로 가렸으면 그 근거를 밝힌다 — 사람이 «맞나» 를 눈으로 볼 수 있게.
  if (cs._sideFrom && cs._sideFrom.bow) out += `\n(선수 ${cs._sideFrom.bow}호기 · 선미 ${cs._sideFrom.stern}호기 — 지금까지 내려놓은 베이로 가렸어요)`;
  if (Array.isArray(cs.unknown) && cs.unknown.length) {
    out += `\n⚠ ${cs.unknown.map((u) => `${u.no}호기 «${u.tok}»`).join(' · ')} 은 검수원 명단에 없어 못 적었어요 — 명단에 있는 이름으로 다시 말해 주세요.`;
  }
  //  3.21 감사: **부분 성공도 밝힌다** — 호기와 쪽을 섞어 말했는데 쪽만 못 가린 경우, 그 사람이
  //    말에서도 저장에서도 소리 없이 사라지던 것(«1호기 김판석 선미 이종부» 실측).
  if (_need.length) {
    out += `\n⚠ ${_need.map((q) => `${q.side} ${q.name}`).join(' · ')} 은 **어느 호기인지 못 가려 아직 못 적었어요** — 작업 기록이 쌓이면 가려지고, 지금은 호기로 알려 주시면 됩니다.`;
  }
  out += `\n(«홍길동 몇 개 했어» · «1호기 누구야» · «누가 몇 개 했어» 로 물으시면 이 등록으로 답해요)`;
  return out;
}

//  ★ 3.8: **누가 몇 개 · 어디까지** — 집계는 utils.crewWorkStats 한 벌. 여기서는 말로만 바꾼다.
//    카토스 배는 컨별(호기+시각+자리)이라 조별·자리까지, 동방 배는 QC 합계라 «조별로는 못 나눠요»를 사실대로 말한다.
const _hm = (ms) => { if (!ms || !isFinite(ms)) return ''; const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
//  날이 바뀌면 날짜를 붙인다 — «23:28~23:10» 처럼 끝이 시작보다 앞으로 보이던 것(감사 실측 SWTD)
const _hmRange = (a, b) => { if (!a || !b) return ''; const da = new Date(a), db = new Date(b); const same = da.getMonth() === db.getMonth() && da.getDate() === db.getDate(); const md = (d) => `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} `; return same ? `${_hm(a)}~${_hm(b)}` : `${md(da)}${_hm(a)}~${md(db)}${_hm(b)}`; };
//  ★ 4.26-01 (감사 하-1): 터미널 본선현황 자료 시각은 한국 시각으로 — 오늘이면 HH:MM, 다른 날이면 MM-DD HH:MM(수석 보드 본선현황 표의 받은 시각 글자와 같은 꼴 · 폰 지역 설정과 무관).
const _kstAt = (ms, now) => {
  if (!ms || !isFinite(ms)) return '';
  const k = (t) => new Date(Number(t) + 9 * 3600000), p2 = (x) => String(x).padStart(2, '0');
  const a = k(ms), b = k(now || Date.now());
  const hm = `${p2(a.getUTCHours())}:${p2(a.getUTCMinutes())}`;
  return a.getUTCFullYear() === b.getUTCFullYear() && a.getUTCMonth() === b.getUTCMonth() && a.getUTCDate() === b.getUTCDate() ? hm : `${p2(a.getUTCMonth() + 1)}-${p2(a.getUTCDate())} ${hm}`;
};
//  ★ 4.26-01 (감사 중-1): 앱 완료가 있는 PCTC 배 — 호기별 답은 종전대로 앱 기록이고, 터미널 본선현황 GC 합계를 한 줄로 덧붙인다(crewWorkStats.gcRef — 합이 본선현황과 맞을 때만).
const _gcRefLine = (g, now, only = 0) => {
  if (!g || !g.byNo) return '';
  const parts = Object.keys(g.byNo).map(Number).sort((a, b) => a - b).filter((no) => !only || no === only)
    .map((no) => { const v = g.byNo[no]; return `${no}호기 ${v.dis + v.lod}대${v.dis && v.lod ? `(양하 ${v.dis}·선적 ${v.lod})` : ''}`; });
  return parts.length ? `\n(터미널 본선현황 GC 합계 ${_kstAt(g.at, now)} — ${parts.join(' · ')} · 앱 입력 대수와 다를 수 있어요)` : '';
};
const _posKo = (pos) => { const p = parseCatosPos(pos); return p ? `${p.bay}번 베이 ${p.row}열 ${p.tier}단` : ''; };
/** ★ 5.16 — **호기 공동 담당 교대표.** 검수사 2026-11-20 규칙 —
 *  «냉동을 체크하는 사람은 냉동을 보고나서 식사시간 까지 쉽니다. 그리고나서 2호기를 바꿔줍니다. 2호기에 있던 사람은 1시간안에 식사하고 쉬었자가 1호기 인원을 바꿔줍니다. 1호기에 있던 사람도 같은 시간안에 식사와 휴식을 하고 2호기를 다시 바꿔줍니다.»
 *  «14시에 고종웅이 2호기를 교대해야 합니다»(13시 시작) · «실제 시간표는 시작보고를 한후부터 이조건을 그래로 시간만 바꿔서 적용하면됩니다».
 *  ⇒ 시작(시작 보고 → 없으면 선석배정 접안 예정) + 1시간마다, 쉬던 사람이 **가장 오래 선 호기**를 바꾼다(처음엔 둘 다 같으니 번호 큰 호기 = 2호기).
 *  시작 때 호기 사람은 바꾼 기록(crewPoolLog)·조 등록으로 읽는다. 끝은 선석배정 끝 시각(없으면 10시간).
 *  @returns {{startMs, endMs, src, cranes:[no], rows:[{at, no, name, from}], rest0} | null} */
export function poolRotationPlan(voyage, nowMs = Date.now()) {
  const info = (voyage && voyage.info) || {};
  const names = (info.crewPool && Array.isArray(info.crewPool.names)) ? info.crewPool.names.filter(Boolean) : [];
  if (names.length < 3) return null;
  const tsOf = (x) => { const m = String(x || '').match(/(\d{4})-(\d{2})-(\d{2})\s+(\d{1,2}):(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).getTime() : 0; };
  const pb = String(info.planBerth || '');
  const pbParts = pb.split('~');
  let startMs = 0, src = '';
  try { const sp = voyageReportSpan(voyage); if (sp && sp.reportStartAt > 0) { startMs = sp.reportStartAt; src = '시작 보고'; } } catch (e) { console.warn('[5.16] 시작 보고 읽기 실패', e); }
  if (!startMs) { startMs = tsOf(pbParts[0]); if (startMs) src = '선석배정 예정'; }
  if (!startMs) return null;
  let endMs = tsOf(pbParts[1]);
  if (!(endMs > startMs)) endMs = startMs + 10 * 3600000;
  const log = crewPoolLogOf(info);
  const at0 = startMs + 60000;
  const cur = {};
  const craneNos = new Set(log.map((e) => e.no));
  Object.values(info.craneCrew || {}).forEach((sh) => { if (sh && typeof sh === 'object') Object.keys(sh).forEach((k) => { const n = parseInt(k, 10); if (n > 0) craneNos.add(n); }); });
  for (const no of [...craneNos].sort((a, b) => a - b)) { const nm = crewNameAt(info, Math.max(at0, log.length ? Math.min(at0, log[0].at + 60000) : at0), `${no}호기`); if (nm && names.includes(nm)) cur[no] = nm; }
  //  시작 때 기록이 아직 없으면 첫 두 기록(아침에 처음 고른 호기)으로 본다
  if (Object.keys(cur).length < 2) for (const e of log) { if (Object.keys(cur).length >= 2) break; if (!cur[e.no] && !Object.values(cur).includes(e.name)) cur[e.no] = e.name; }
  const cranes = Object.keys(cur).map(Number).sort((a, b) => a - b);
  if (cranes.length !== 2) return null;
  const rest = names.filter((n) => !Object.values(cur).includes(n));
  if (rest.length !== 1) return null;
  const since = {}; cranes.forEach((n) => { since[n] = startMs; });
  let resting = rest[0];
  const rows = [];
  const rest0 = resting;
  for (let t = startMs + 3600000; t < endMs && rows.length < 24; t += 3600000) {
    const no = cranes.slice().sort((a, b) => (since[a] - since[b]) || (b - a))[0];
    const from = cur[no];
    rows.push({ at: t, no, name: resting, from });
    cur[no] = resting; since[no] = t; resting = from;
  }
  return { startMs, endMs, src, cranes, rows, rest0, names };
}

export function poolPlanText(voyage, nowMs = Date.now(), nextOnly = false) {
  const pl = poolRotationPlan(voyage, nowMs);
  const info = (voyage && voyage.info) || {};
  const ship = info.vslFull || info.vsl || '';
  if (!pl) {
    const _pn = (info.crewPool && Array.isArray(info.crewPool.names)) ? info.crewPool.names.filter(Boolean) : [];
    return _pn.length >= 3 ? `🔁 ${ship} 교대표는 두 분이 호기를 고른 뒤에 짭니다 — 공동 담당 ${_pn.join(' · ')}.` : null;
  }
  const hm = (ms) => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  if (nextOnly) {
    const nx = pl.rows.find((r) => r.at > nowMs);
    if (!nx) return `🔁 ${ship} 남은 교대가 없어요 — 끝 ${hm(pl.endMs)}(${pl.src} 기준).`;
    return `🔁 ${ship} 다음 교대 ${hm(nx.at)} — ${nx.name} 님이 ${nx.no}호기를 ${nx.from} 님과 바꿉니다(${pl.src} ${hm(pl.startMs)} 기준, 한 시간마다).`;
  }
  const lines = pl.rows.map((r) => `${hm(r.at)} ${r.name} → ${r.no}호기 · ${r.from} 휴식`);
  return `🔁 ${ship} 교대표 — ${pl.src} ${hm(pl.startMs)} 기준, 한 시간마다\n`
    + `${hm(pl.startMs)} 시작 · ${pl.rest0} 휴식\n` + lines.join('\n') + `\n${hm(pl.endMs)} 끝`
    + (pl.src === '시작 보고' ? '' : '\n(시작 보고를 하면 그 시각으로 다시 짭니다)');
}

export function answerCraneCrew(voyage, cq, nowMs = Date.now()) {
  if (!voyage || !cq) return null;
  if (cq.kind === 'poolPlan') return poolPlanText(voyage, nowMs, !!cq.next);   // 5.16
  const st = crewWorkStats(voyage);
  const info = voyage.info || {};
  const ship = info.vslFull || info.vsl || '';
  const hint = '\n(등록은 «주간 1호기 홍길동 2호기 김철수» 처럼 말해 주세요 — 조를 안 대면 지금 조예요)';
  //  4.12-02: **날짜 말을 댔을 때만** 그 날 조 기록으로 거른다(어제·그제·내일… 또는 «오늘 야간»). 날짜만 대면 그날 주간·야간 둘 다.
  //    날짜 말이 없는 «야간 1호기 누구야»·«오늘 몇 개 했어» 는 종전처럼 항차 전체로 답한다(앱 완료 기록은 조 표시가 없어 날 단위로 못 가른다 — 감사 실측).
  let keyOk = null, keyLbl = '';
  if (cq.dayWord && ((cq.dayOff || 0) !== 0 || cq.shift)) {
    const _off = cq.dayOff || 0;
    const _ks = cq.shift ? [crewShiftKey(cq.shift, nowMs, _off).key] : ['주간', '야간'].map((sh) => crewShiftKey(sh, nowMs, _off).key);
    keyOk = (k) => _ks.includes(k);
    keyLbl = `${[cq.dayWord, cq.shift].filter(Boolean).join(' ')} → ${_ks.join(' · ')}`;
  }
  //  거르는 중이면 조 표시가 없는 기록(앱으로 직접 찍은 완료)은 그 날에 넣을 수 없다 — 조용히 빼지 않고 몇 대인지 밝힌다.
  const _unkN = (pred) => (keyOk ? st.rows.filter((r) => !r.key && pred(r)).reduce((a, r) => a + (r.n || 0), 0) : 0);
  const _unkTxt = (n) => (n > 0 ? `\n(조 표시가 없는 앱 완료 기록 ${n}대는 이 조에 넣지 못했어요)` : '');
  if (keyOk && st.qcOnly && cq.kind !== 'who') return `${ship} ${keyLbl} — ${st.aggSrc === 'gc' ? '이 배는 터미널 본선현황 GC 합계라' : '동방 배는 QC 합계라'} 날짜·조별로는 못 나눠요. 날짜를 빼고 물으면 합계로 답해요.`;   // 4.26-01
  const rowLine = (r) => {
    const parts = [`${r.no ? r.no + '호기 ' : ''}${r.name || '(검수원 미등록)'} — ${r.n}대`];
    if (r.dis && r.lod) parts.push(`양하 ${r.dis}·선적 ${r.lod}`);
    if (r.src === 'cn' && r.firstAt && r.lastAt) parts.push(_hmRange(r.firstAt, r.lastAt));
    const pk = r.lastPos ? _posKo(r.lastPos) : '';
    if (pk) parts.push(`마지막 ${pk}`);
    if (r.src === 'qc' && r.appN) parts.push(`앱으로 직접 찍은 것 ${r.appN}대`);
    return parts.join(' · ');
  };
  //  4.26-01: PCTC 컨별 실적이 안 오는 배는 본선현황 GC 합계(자료 시각을 붙인다 — 1분마다 오는 표라 «언제 숫자인가» 가 같이 가야 한다)
  const src = (st.qcOnly ? (st.aggSrc === 'gc' ? `PCTC 본선현황 GC 합계${st.aggAt ? ' ' + _kstAt(st.aggAt, nowMs) : ''} — 조별로는 못 나눠요, 자리도 안 와요` : '동방 QC 합계 — 조별로는 못 나눠요, 자리도 안 와요') : '터미널 컨별 기록 + 앱 완료')
    + (st.outside ? ` · 등록된 조 밖 ${st.outside}대는 «조 미상» — 그 시각 조 등록이 없어요` : '');   // 5.24-01: 앞 조가 빈 경우도 여기 온다(«다음 조» 는 틀린 말)
  //  ★ 4.26-01 (2차 시뮬 중-1·하-1): PCTC 본선현황 GC 합계만 있는 배(앱 완료·컨별 실적 없음) — 대수는 호기 **항차 누계**뿐이라 조·사람으로 못 나눈다.
  //    등록은 등록대로(조마다 한 줄) 보이고, 대수는 «항차 누계» 한 줄로 말한다 — 조 아래·사람 이름 아래 넣지 않는다(«(아직 잡힌 작업 없음)» · «조 미상» 이 섞이지 않게).
  if (st.aggSrc === 'gc' && !keyOk && cq.kind !== 'who') {
    const nos = Object.keys(st.byCrane).map(Number).sort((a, b) => a - b);
    const cnt = (no) => { const c = st.byCrane[no]; return c ? `${c.n}대${c.dis && c.lod ? ` (양하 ${c.dis}·선적 ${c.lod})` : ''}` : ''; };
    const regOf = (no) => st.shifts.filter((s) => s.cranes[no]).map((s) => `${s.key} ${s.cranes[no]}`);
    if (cq.kind === 'crane') {
      if (!st.byCrane[cq.no]) return `${ship} ${cq.no}호기 — 터미널 본선현황에 이 호기 대수가 없어요.\n(${src})`;
      const rg = regOf(cq.no);
      return [`${ship} ${cq.no}호기 — 항차 누계 ${cnt(cq.no)}`, ...(rg.length ? [`등록 ${rg.join(' · ')}`] : []), `(${src})`].join('\n');
    }
    if (cq.kind === 'name') {
      const regs = [];
      for (const s of st.shifts) for (const no of Object.keys(s.cranes)) if (s.cranes[no] === cq.name) regs.push({ key: s.key, no: Number(no) });
      if (!regs.length) return `${koJosa(cq.name, '은')} 이 항차에 등록이 없고 앱 완료 기록도 없어요 😿${hint}`;
      const crs = [...new Set(regs.map((r) => r.no))].sort((a, b) => a - b);
      return [`${ship} ${cq.name} — ${regs.map((r) => `${r.key} ${r.no}호기`).join(' · ')} 등록`,
        `터미널 본선현황은 호기 누계만 줘서 사람별로는 못 나눠요 — ${crs.map((no) => `${no}호기 항차 누계 ${cnt(no) || '0대'}`).join(' · ')}`, `(${src})`].join('\n');
    }
    const L = [`👷 ${ship} 호기별 검수원·작업량`];
    for (const s of st.shifts) L.push(`${s.key} — ${Object.keys(s.cranes).map(Number).sort((a, b) => a - b).map((n) => `${n}호기 ${s.cranes[n]}`).join(' · ')}`);
    L.push(`항차 누계 — ${nos.map((no) => `${no}호기 ${cnt(no)}`).join(' · ')}`);
    L.push(`(${src})`);
    return L.join('\n');
  }
  if (cq.kind === 'who') {
    const no = cq.no;
    const hits = st.shifts.filter((s) => s.cranes[no] && (!keyOk || keyOk(s.key)));
    if (!hits.length && keyOk) return `${ship} ${keyLbl} — ${no}호기 등록이 없어요 😿${hint}`;
    if (!hits.length) {
      //  등록은 없어도 앱 완료 기록(by+equip)이 있으면 그것으로 답한다 — 지어내지 않고 «기록으로는» 이라고 밝힌다.
      const c = st.byCrane[no];
      if (c && c.names.length) return `${ship} ${no}호기는 등록이 없지만 앱 완료 기록으로는 ${koJosa(c.names.join('·'), '이')} ${c.n}대 찍었어요.${hint}`;
      return `${ship} ${no}호기 검수원이 아직 등록 안 됐어요 😿${hint}`;
    }
    const cur = crewShiftKey(null, nowMs).key;
    const now = hits.find((s) => s.key === cur);
    const L = hits.map((s) => `${s.key} ${s.cranes[no]}${s.key === cur ? ' (지금 조)' : ''}`);
    const head = now ? `${ship} ${no}호기는 지금 ${koJosa(now.cranes[no], '이에요')} 🐱` : `${ship} ${no}호기 등록`;
    return `${head}\n${L.join('\n')}`;
  }
  if (cq.kind === 'name' && keyOk) {
    const rr = st.rows.filter((r) => r.name === cq.name && keyOk(r.key));
    const _u = _unkN((r) => r.name === cq.name);
    if (!rr.length) return `${ship} ${keyLbl} — ${cq.name} 몫으로 잡힌 작업이 없어요.${_unkTxt(_u)}${st.registered ? '' : hint}`;
    const tot = rr.reduce((a, r) => a + (r.n || 0), 0);
    return [`${ship} ${keyLbl} — ${cq.name} ${tot}대`, ...rr.map((r) => `  ${r.key} ${rowLine(r)}`), `(${src})`].join('\n') + _unkTxt(_u);
  }
  if (cq.kind === 'crane' && keyOk) {
    const rr = st.rows.filter((r) => r.no === cq.no && keyOk(r.key));
    const _u = _unkN((r) => r.no === cq.no);
    if (!rr.length) return `${ship} ${keyLbl} — ${cq.no}호기로 잡힌 작업이 없어요.${_unkTxt(_u)}${st.registered ? '' : hint}`;
    const tot = rr.reduce((a, r) => a + (r.n || 0), 0);
    return [`${ship} ${keyLbl} — ${cq.no}호기 ${tot}대`, ...rr.map((r) => `  ${r.key} ${rowLine(r)}`), `(${src})`].join('\n') + _unkTxt(_u);
  }
  if (cq.kind === 'name') {
    const b = st.byName[cq.name];
    if (!b) {
      const reg = st.shifts.some((s) => Object.values(s.cranes).includes(cq.name));
      return reg ? `${cq.name} 몫으로 잡힌 작업이 아직 없어요 — 등록은 돼 있어요(${st.shifts.filter((s) => Object.values(s.cranes).includes(cq.name)).map((s) => `${s.key} ${Object.keys(s.cranes).find((k) => s.cranes[k] === cq.name)}호기`).join(' · ')}).`
        : `${koJosa(cq.name, '은')} 이 항차에 등록이 없고 앱 완료 기록도 없어요 😿${hint}`;
    }
    const rows = st.rows.filter((r) => r.name === cq.name);
    const L = [`${ship} ${cq.name} — ${b.n}대${b.dis && b.lod ? ` (양하 ${b.dis}·선적 ${b.lod})` : ''}${b.cranes.length ? ` · ${b.cranes.map((n) => n + '호기').join('·')}` : ''}`];
    if (rows.length > 1) rows.forEach((r) => L.push(`  ${r.key || '조 미상'} ${rowLine(r)}`));
    else if (rows.length === 1) { const r = rows[0]; const ex = [r.key, r.src === 'cn' && r.firstAt && r.lastAt ? _hmRange(r.firstAt, r.lastAt) : '', r.lastPos ? `마지막 ${_posKo(r.lastPos)}` : '', r.src === 'qc' && r.appN ? `앱으로 직접 찍은 것 ${r.appN}대` : ''].filter(Boolean); if (ex.length) L.push(`  ${ex.join(' · ')}`); }
    L.push(`(${src})`);
    return L.join('\n');
  }
  if (cq.kind === 'crane') {
    const c = st.byCrane[cq.no];
    if (!c) return `${ship} ${cq.no}호기로 잡힌 작업이 아직 없어요.${st.registered ? '' : hint}${_gcRefLine(st.gcRef, nowMs, cq.no)}`;   // 4.26-01: 앱 기록은 없어도 터미널 합계는 말한다
    const rows = st.rows.filter((r) => r.no === cq.no);
    const L = [`${ship} ${cq.no}호기 — ${c.n}대${c.dis && c.lod ? ` (양하 ${c.dis}·선적 ${c.lod})` : ''}${c.lastPos ? ` · 마지막 ${_posKo(c.lastPos)} ${_hm(c.lastAt)}` : c.lastAt ? ` · 마지막 ${_hm(c.lastAt)}` : ''}`];
    rows.forEach((r) => L.push(`  ${r.key || '조 미상'} ${r.name || '(검수원 미등록)'} ${r.n}대${r.src === 'cn' && r.firstAt ? ` · ${_hmRange(r.firstAt, r.lastAt)}` : ''}${r.src === 'qc' && r.appN ? ` · 앱으로 직접 찍은 것 ${r.appN}대` : ''}`));
    L.push(`(${src})`);
    return L.join('\n') + _gcRefLine(st.gcRef, nowMs, cq.no);   // 4.26-01
  }
  //  all — 조별로 호기·사람·대수
  if (!st.rows.length && !st.registered) return `${ship} 호기별 검수원 등록이 아직 없어요 😿${hint}`;
  const L = [`👷 ${ship} 호기별 검수원·작업량${keyOk ? ` — ${keyLbl}` : ''}`];
  const keys = [...new Set([...st.shifts.map((s) => s.key), ...st.rows.map((r) => r.key)])].filter((k) => !keyOk || keyOk(k));
  if (keyOk && !keys.length) return `${ship} ${keyLbl} — 그 조 등록이 없어요 😿${_unkTxt(_unkN(() => true))}${hint}`;
  for (const k of keys) {
    const sh = st.shifts.find((s) => s.key === k);
    const rs = st.rows.filter((r) => r.key === k);
    const names = sh ? Object.keys(sh.cranes).map(Number).sort((a, b) => a - b).map((n) => `${n}호기 ${sh.cranes[n]}`) : [];
    L.push(`${k || '조 미상'}${names.length ? ' — ' + names.join(' · ') : ''}`);
    rs.forEach((r) => L.push(`  ${rowLine(r)}`));
    if (sh && !rs.length) L.push('  (아직 잡힌 작업 없음)');
  }
  L.push(`(${src})`);
  return L.join('\n') + _unkTxt(_unkN(() => true)) + (keyOk ? '' : _gcRefLine(st.gcRef, nowMs));   // 4.26-01: 날짜로 거른 답에는 안 붙인다(GC 합계는 조로 못 나눈다)
}

//  3.53-12 — 외부 합계 피드(옛 합계 노드)를 읽던 자리(옛 함수 넷)는 없앴다.
//    검수사 2026-09-15 «외부 합계는 … 실시간으로 부적합하고 또 필요성이 없어서 사용안하기로 했습니다» · 2026-09-21 «삭제시킨 외부 합계 자료가 나왔기 때문입니다».
//    대수·잔여·페이스의 기준은 **완료 기록(`completed/{cn}`)** 하나다 — 검수원 입력과 터미널 컨별 실적 반영(src:'term' — 동방 직결·카토스)이 거기 같이 들어 있다.

// 앱 검수 기록 답 — completed/전체 · % · 검수사별(기록에 by 가 있으면). 평택분 기준(7.1).
export function formatAppTallyAnswer(ship, containers, info = null, counts = null) {   // 3.16: info — 완료자 표기 한 벌에 쓰는 조 등록   // 2.55: 터미널 실적도 같이   // 3.60-18: counts — 리스트 분모(voyageCountsOf)
  const pool = (containers || []).filter((c) => c._ptk);
  const done = pool.filter((c) => c._comp);
  //  3.60-18 (감사 M1): 대수·완료 수는 호출부가 준 분모(counts.byMode — 리스트 기준, 홈 카드와 같은 수)로 말한다. 완료자별 집계만 풀에서.
  const _bm = counts && counts.byMode && Number(counts.total) > 0 ? counts.byMode : null;
  const _tot = _bm ? Number(counts.total) : pool.length, _dn = _bm ? (Number(counts.done) || 0) : done.length;
  //  5.77-01: 첫 문장은 «몇 시에 끝나»·«얼마나 남았어» 와 같은 한 벌. 총 대수를 모르는 방향은 비율을 내지 않는다.
  const _unk = (_bm && counts.unknown) || [];
  const _H = _bm && (_unk.length || _dn < _tot || counts.noLoad) ? remainHeadOf(counts) : null;
  if (!_dn && !done.length) {
    if (_H) return withShipNotes(`${_H.text}\n${ship} — 아직 완료 기록이 없습니다.`, counts);
    return withShipNotes(`${ship} — 아직 완료 기록이 없습니다(평택분 ${_tot}대).`, _bm ? counts : null);
  }
  const seg = [];
  [['discharge', '양하'], ['loading', '선적']].filter(([md]) => !_unk.includes(md)).forEach(([md, kr]) => {
    const p = pool.filter((c) => c._mode === md);
    const t = _bm && _bm[md] ? Number(_bm[md].total) : p.length;
    if (!t) return;
    const d = _bm && _bm[md] ? (Number(_bm[md].done) || 0) : p.filter((c) => c._comp).length;
    seg.push(`${kr} ${d}/${t} (${Math.round(d / t * 100)}%)`);
  });
  const out = [];
  // 1.69-06: 평택분 전량 완료면 **결론부터** — «완료» + 종료 시각(마지막 completed.at, 앱 기록 기준).
  if (_tot && _dn === _tot && !_unk.length) {
    let _last = 0;
    done.forEach((c) => { const t = c._comp && c._comp.at; if (t && t > _last) _last = t; });
    const d = _last ? new Date(_last) : null;
    const _f = d ? `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : '';
    out.push(`✅ ${ship} — ${_bm && counts.noLoad ? '양하' : '작업'} 완료${_f ? ` · 종료 ${_f}` : ''} — 완료 기록(마지막 완료 시각) 기준`);
  }
  out.push(`${ship} — ${counts && counts.term ? '본선현황' : '완료 기록'} 기준 ${seg.join(' · ')}`);
  const by = {};
  done.forEach((c) => { const n = completedByLabel(c._comp, info); if (n) by[n] = (by[n] || 0) + 1; });   // 3.16: 업체 글자를 음성으로 읽지 않는다 — 조 등록 근무자, 없으면 «터미널 반영»
  const names = Object.entries(by).sort((a, b) => b[1] - a[1]);
  if (names.length) out.push(`검수사별 — ${names.map(([n, k]) => `${n} ${k}대`).join(' · ')}`);
  {
    const left = _tot - _dn;
    if (left > 0 && !_unk.length) out.push(`남은 ${left}대`);
  }
  if (_bm && counts.term) out.push(termBasisLine(counts, null, false));
  if (_H) out.unshift(_H.text);
  return withShipNotes(out.join('\n'), _bm ? counts : null);
}

// ─── V7.99-15: 완료 예정 시각 (대화체) ───
//   데이터에 이미 있는 완료 타임스탬프(c._comp.at)로 실제 작업 페이스를 직접 계산한다.
//   사용자가 속도를 말해줄 필요 없음. AI도 필요 없음 — 순수 로컬 계산.
//   검수사가 종일 단조로운 작업 중이라, 숫자만 던지지 않고 동료처럼 한마디 거든다.
// ─── TallyOne 1.68: 터미널별 근무시간표 (검수사 확정 2026-08-13) ───
//   "오전 근무는 08:00~17:30 중간에 12:00-13:00 중식" · 야간(PCTC) 19~24시·야식·01~03:30·티타임·04~06:30
//   PNCT 주간 08~11:30·중식~13·13~17:30 / 야간 19~23:30·야식~01·01~05:30.
//   자정 기준 분(minute) 창 목록 — ETA 계산은 이 창 안의 시간만 센다(중식·야식·티타임·조간 공백 제외).
//  5.43-01 02d — 근무표(WORK_SHIFTS)·실근무 분(workMinutesBetween)·휴게 없는 배(isNoRestShip)는 workShift.js 로 옮겼다(utils 의 맞바꿈 의심 «멈춘 15분» 이 같은 한 벌을 쓰려고 — utils 는 이 파일을 import 하지 못한다). 여기서는 다시 내보내기만 한다.
export { isNoRestShip, WORK_SHIFTS, workMinutesBetween } from './workShift.js';

// ── ★ 3.6-01 — **앱 완료 기록으로 페이스를 재는 단 한 벌. 분모는 «배가 일한 시간»이다.**
//
//  ⛔ 3.6 이 여기서 틀렸다. 검수사 정정 2026-09-03 —
//     *«이건 회피입니다. 1초에 몰아 찍건 정확히 실시간으로 입력하든 총 걸린 작업시간은 같습니다.
//       1시간에 800개를 해도 10시간을 일했으면 시간당 80개입니다.»*
//     3.6 은 분모를 «첫 완료 ~ 마지막 완료»로 잡았다. 그것은 **검수원이 앱을 처음 누른 때부터
//     마지막으로 누른 때까지**일 뿐, 배가 일한 시간이 아니다. 몰아 찍으면 그 구간이 쪼그라들어
//     값이 튀고, 그래서 «몰아 입력이라 못 잰다»는 **회피**를 붙였다. 분모를 제대로 잡으면 그럴 일이 없다.
//
//  ⇒ **분모 = 작업 시작 ~ 작업 끝(또는 지금) 의 실작업 시간**(터미널 근무시간표로 쉬는 시간 제외).
//     시작·끝은 항차 자료에 이미 있다 — `workStartAt` · `atbActual`(접안) · `atdActual`(이안).
//     실측 NSDC 2608N — 접안 09-02 22:00 ~ 이안 09-03 04:40 = 실작업 310분.
//       양하 124 + 선적 114 = 238대 → **시간당 46.1대(2갱이면 갱당 23.0대)**.
//       몰아 찍은 이종부 90대도 그대로 잰다 → 시간당 17.4대. 김성일 136대 → 26.3대.
//       (3.6 은 192분으로 나눠 35.6대를 냈고, 이종부는 아예 «못 잼»이라 했다.)
//
//  ★ 그래서 터미널 실시간 조회가 있는 것이다 (검수사) — 앱 기록은 «찍은 시각»이라 몰아 입력이 섞이지만
//    터미널 실적은 시작 시각과 처리 대수를 그대로 준다. **1순위는 언제나 `speedFromTerminal` 이고,**
//    이 함수는 터미널 자료가 아직 없을 때 쓰는 폴백이다.
//
//  ⚠ 상한은 «무브»가 아니라 «컨테이너 대수» 기준이다 — 20피트 트윈은 한 무브에 두 대가 올라간다.
//    마감텔리 23항차 실측 정상범위가 8~45무브/크레인h 이므로, 대수로는 그 두 배까지 정상일 수 있다.
export const MAX_BOXES_PER_CRANE_HOUR = 90;   // 45무브 × 트윈 2대
//  ⚠ 부두는 여기서 고른다 — 문지기 자리다. 호출부는 «PNCT 13번 선석» 처럼 지저분한 값을 주거나 아예 비운다.
//    완전일치로 찾으면 조용히 PCTC 표로 떨어져 같은 자료가 36대 → 42대(+18%)로 부푼다(감사 실측).
//    ★ 재감사 지적 — `info.pier` 가 비고 `berth` 만 있는 상태가 실제로 만들어진다(VoyagePage 가 그렇게 저장한다).
//      그 폴백을 화면마다 따로 붙이면 또 갈린다 ⇒ **문지기 안에서 선석까지 본다.**
export function normPier(pier, berth) {
  return voyagePierOf({ pier, berth });   // ★ 일괄수리(2026-11-10): 부두 판정 한 벌(utils.voyagePierOf — pier → 선석 → '') · 결과는 종전과 같다
}
/** 항차의 «일한 구간»을 뽑는다. [시작ms, 끝ms] · 못 구하면 [0,0].
 *
 *  ★ 3.6-01(감사 정정) — **1순위는 터미널 실적의 `startAt`·`endAt` 이다.**
 *    `atbActual`·`atdActual`(접안·이안)은 수집기가 **배가 떠난 뒤에야** 채운다
 *    (`collector/pnctpull.py:209` — `atd` 나 상태 D 가 아니면 그 블록에 못 간다).
 *    그래서 그것만 믿으면 **검수사가 실제로 보는 «작업 중»에는 분모가 없다** — 감사가 잡았다.
 *    터미널 실적은 작업 중에도 `startAt` 이 살아 있다(실측 SMYA 13:15 · endAt 빈 채).
 *    이것이 검수사가 말한 «그이유로 터미널 실시간 조회를 하는것입니다» 다.
 *
 *  시작 — 터미널 `startAt` → `atbActual`(접안) → `workStartAt`.
 *  끝  — 터미널 `endAt` → `atdActual`(이안) → 지금(단, 마지막 완료에서 하루 넘게 지났으면 마지막 완료).
 *  ⚠ 시작이 마지막 완료보다 뒤면 버린다 — 다음 기항 값이 들어 있는 경우가 있다
 *    (실측 NSDC 2608N: `workStartAt` 09-03 22:00 인데 작업은 09-03 04:40 에 끝났다). */
export function workWindowOf(info, lastAtMs) {
  //  ⚠ 끝은 **그 항차의** 마지막 완료다 — 사람별로 자른 배열의 마지막을 쓰면 분모가 사람마다 갈린다
  //    (실측: 김성일 286분 vs 이종부 312분). 호출부가 `info.paceTo` 로 항차 마지막을 준다.
  const last = Number((info && info.paceTo) || lastAtMs) || 0;
  const sane = (t) => (t > 0 && last > 0 && t < last && last - t < 30 * 24 * 3600000 ? t : 0);
  //  ★ 3.24 — **검수 시작이 첫째다**(검수사 «작업 시작 시간은 검수 시작이 시작입니다»).
  //    종전 첫째였던 터미널 `startAt` 과 둘째 `atbActual`(접안)은 실측에서 둘 다 틀렸다 —
  //    ATPR 2640E 는 외부 합계 23:15 · 접안 00:00 인데 검수는 **20:45** 에 시작했다(작업 보고).
  //    접안을 시작으로 삼으면 «시작 3시간 전에 66대를 내린 것»이 되고 페이스가 2배 넘게 부푼다.
  //  3.53-12 — 둘째였던 외부 합계 `startAt` 자리는 **그 항차의 첫 완료 시각**(`info.firstDoneAt` — 호출부가 항차 전체 완료에서 뽑아 준다)이 맡는다.
  //    터미널 컨별 실적이 완료 기록에 제 시각(COM_DATE)으로 들어오므로 첫 완료가 곧 크레인이 움직이기 시작한 때다.
  //    접안(`atbActual`)은 배가 떠난 뒤에야 오므로 작업 중에는 이것 말고 분모를 세울 자료가 없다(3.6-01 감사 P1-A 가 지키던 자리).
  const st = sane(_tsOf(info && info.reportStartAt))
    || sane(Number(info && info.firstDoneAt) || 0)
    || sane(_tsOf(info && info.atbActual))
    || sane(_tsOf(info && info.workStartAt));
  if (!st) return [0, 0];
  //  끝이 없으면 «지금»이다(작업 중). 다만 **끝났다고 표시된 배**는 마지막 완료에서 멈춘다 —
  //  안 그러면 떠난 배의 분모가 시계를 따라 계속 늘어 페이스가 점점 낮아진다(감사 P2 · 실측 310분 → 772분).
  //  «끝났다»는 추측하지 않고 자료로 본다 — 터미널이 떠났다고 하거나, 양하·선적이 둘 다 마감됐거나, 진척 100%.
  //  ⚠ `pct>=100` 에는 신선도 걸쇠를 건다 — 지난 기항 피드가 100 인 채로 남아 있을 수 있다
  //    (2.99-01·BUG-2026-008 과 같은 계열). 미래 시각은 «신선»이 아니다.
  //  ★ «끝났다» 판정(속도 분모를 멈추는 문)은 `dischargeDone || loadingDone || inspectorDone` (OR) 한 벌이다
  //    (4.55-01 전까지는 ChiefDashboard 마감 텔리 목록도 같은 OR 였고 지금은 utils.inspectorAllDone 이다 —
  //    그 목록은 «수석 완료 저장을 기다리나» 를 말하고, 여기는 «한쪽이라도 끝났으면 분모를 멈춘다» 라 일부러 다르다). 여기만 AND 로 두면
  //    양하 전용선·선적 전용선이 안 걸려 **떠난 배의 분모가 시계를 따라 계속 늘어난다**
  //    (감사 실측 — 마지막 완료 1주 뒤 46대/h 가 1.9대/h 로 내려앉는다).
  const over = !!(info && (String(info.terminalStatus || '').trim().toLowerCase() === 'departed'
    || info.dischargeDone || info.loadingDone || info.inspectorDone || info.workEndAt));
  //  끝 시각 후보 — 터미널 endAt · 이안(PNCT 는 떠난 뒤에야 온다) · workEndAt(PCTC 작업완료 정본).
  //  ★ 3.24 — 끝도 «검수 완료» 보고가 첫째다(`*_done`). 없으면 종전 순서.
  const done = _tsOf(info && info.reportEndAt) || _tsOf(info && info.atdActual) || _tsOf(info && info.workEndAt);
  //  그래도 표시를 못 찾으면, **마지막 완료에서 하루 넘게 지났으면 끝난 것으로 본다**
  //  (2665 주석이 약속했는데 구현에 없던 걸쇠 — 감사 P2-B).
  const stale = last > 0 && Date.now() - last > 24 * 3600000;
  const ed = done || (over || stale ? last : Math.max(last, Date.now()));
  return ed > st ? [st, ed] : [0, 0];
}

/** 항차의 **양하+선적** 완료 시각을 모두 모은다(3.6-01).
 *  왜 합치나 — 분모가 «접안~이안 전체 작업 시간»이므로 분자도 그 시간에 처리한 전부여야 앞뒤가 맞는다.
 *  크레인 한 대가 양하도 하고 선적도 한다. 한쪽만 세면 그 시간에 딴 일을 안 한 것처럼 보인다.
 *  터미널 실적을 쓰는 `speedFromTerminal` 도 `disDone + lodDone` 으로 같이 센다 — 잣대를 맞춘다. */
/** ★ 3.24 — **작업 시작은 «검수 시작»이다.** 검수사 확정 2026-09-07 «작업 시작 시간은 검수 시작이 시작입니다».
 *  검수원이 앱에서 「작업 시작」을 누르면 `voyages/{키}/reports/{ts}` 에 `action:'discharge_start'` 로 남는다.
 *  실측 ATPR 2640E — 20:45:33 `discharge_start` · 03:26:36 `discharge_done` 이 검수사 카톡 보고와 초까지 같다.
 *  ⚠ 그런데 페이스는 그 기록을 **한 번도 안 봤다** — `workWindowOf` 가 접안시각(`atbActual`)을 시작으로 썼고,
 *    ATPR 은 그것이 00:00 이라 분모가 3.5시간이 돼 **74대/시간**(실제 32~39대)으로 1.9~2.3배 부풀었다.
 *  ⇒ 여기서 뽑아 `workWindowOf` 가 **맨 먼저** 본다. 보고가 없는 항차는 종전 폴백 그대로다.
 *  ⚠ 호기가 여럿이면 **가장 이른 시작**과 **가장 늦은 완료**다(한 호기가 먼저 끝나도 배는 아직 일한다).
 *  @returns {{reportStartAt:number, reportEndAt:number}} 없으면 0. */
//  3.53-12 — 그 항차의 **첫 터미널 반영 완료 시각**(없으면 0). 외부 합계 `startAt` 을 뗀 자리에서 «크레인이 움직이기 시작한 때»의 대역으로 쓴다.
//    검수원이 몰아 찍은 기록은 제 시각이 아니라서 안 쓴다 — 터미널 컨별 실적(src:'term')은 터미널이 적은 시각 그대로 온다.
export function voyageFirstTermAt(voyage) {
  let t = 0;
  for (const m of ['discharge', 'loading']) {
    const comp = (voyage && voyage[m] && voyage[m].completed) || null;
    if (!comp) continue;
    for (const k of Object.keys(comp)) { const r = comp[k]; const at = r && r.at; if (typeof at === 'number' && at > 0 && isTermApplied(r) && (!t || at < t)) t = at; }
  }
  return t;
}

export function voyageReportSpan(voyage) {
  const rp = (voyage && voyage.reports) || null;
  let st = 0, ed = 0;
  if (rp && typeof rp === 'object') {
    for (const k of Object.keys(rp)) {
      const r = rp[k];
      if (!r || typeof r !== 'object') continue;
      const a = String(r.action || '');
      const ts = Number(r.saidAt) || Number(r.ts) || Number(k) || 0;   // 5.29-04: 미르에게 «HH:MM 중단» 이라 말한 보고는 그 시각(saidAt)
      if (!(ts > 0)) continue;
      if (/_start$/.test(a)) { if (!st || ts < st) st = ts; }
      else if (/_done$/.test(a)) { if (ts > ed) ed = ts; }
    }
  }
  return { reportStartAt: st, reportEndAt: ed };
}

/** ★ 3.24 — «시간당 몇 개 했어?»의 답. 검수사 2026-09-07 «260대에서 시간별 몇대를 했냐».
 *  ⚠ 숫자는 **페이스 한 벌**(paceFromRecords)에서 온다 — 여기서 따로 계산하면 통계탭과 갈린다(규범 §4-4).
 *    분모는 3.24 부터 «검수 시작~완료»(작업 보고)이고 쉬는 시간을 뺀 실작업 시간이다.
 *  그 위에 **시간대별 분포**를 얹는다 — 검수사가 물은 것이 «시간별 몇 대»였다.
 *  ⚠ 못 재면 지어내지 않는다 — 왜 못 재는지 말한다. */
function formatPace(parsed, allContainers, ctx) {
  const md = parsed.mode || (ctx && ctx.mode) || 'discharge';
  const modeK = md === 'loading' ? '선적' : '양하';
  const pool = (Array.isArray(allContainers) ? allContainers : []).filter((c) => c && c._ptk !== false && (c._mode || 'discharge') === md);
  //  ⚠ 2.55 가 짚은 자리 — **완료가 오는 길이 화면마다 다르다.** 통합검색은 `_comp` 가 붙어 오는데
  //    항차 화면(VoyagePage)은 `ctx.compMap` 으로 따로 온다. 둘 다 본다(안 그러면 «완료 0» 이 된다).
  const cm = (ctx && ctx.compMap) || null;
  const compOf = (c) => (c && c._comp) || (cm && c && c.cn ? cm[c.cn] : null) || null;
  const doneAts = pool.map(compOf).filter((r) => r && r.at > 0).map((r) => r.at).sort((a, b) => a - b);
  const ats = (Array.isArray(ctx && ctx.voyageDoneAts) && ctx.voyageDoneAts.length) ? ctx.voyageDoneAts : doneAts;
  if (!ats.length) return `아직 ${modeK} 완료 기록이 없어요. 몇 대 진행되면 시간당 몇 개인지 알려드릴게요.`;
  const info = _infoOf(ctx);
  const P = paceNowOf(ats, info, ctx && ctx.voyage);   // 4.76: «시간당 몇 대»도 «몇 시에 끝나»와 같은 갱 수·속도(지금 일하는 호기 × 최근 120 실작업분)
  const L = [];
  //  ⚠ 시간대는 **작업 순서대로** 세운다. 자정을 넘기는 야간 작업이라 «시» 문자열로 정렬하면
  //    01·02·20·21·22 처럼 뒤죽박죽이 된다 — 첫 완료를 기준으로 몇 시간째인지로 줄 세운다.
  const hh = (ms) => { const d = new Date(ms); return String(d.getHours()).padStart(2, '0') + '시'; };
  if (P.ok) {
    const h = Math.floor(P.mins / 60), m = P.mins % 60;
    L.push(`⚡ 시간당 ${P.perHour.toFixed(1)}대 — 갱당 ${P.perGangHour.toFixed(1)}대 (갱 ${P.gangs}대 기준)`);
    if (P.recent) L.push(`   ${recentPaceLine(P.recent)}`);
    else L.push(`   ${P.n}대를 ${h ? h + '시간 ' : ''}${m}분 동안 했어요${P.basis === 'work' ? '(쉬는 시간 뺀 실작업)' : '(완료 기록 구간)'}.`);
    if (P.from && !P.recent) L.push(`   잰 구간: ${new Date(P.from).toTimeString().slice(0, 5)} ~ ${new Date(P.to || Date.now()).toTimeString().slice(0, 5)}`);
  } else {
    L.push(P.why === 'few' ? `아직 ${ats.length}대라 시간당을 재기엔 이릅니다.`
      : P.why === 'short' ? '아직 잰 시간이 짧아 시간당이 흔들립니다.'
      : '완료 시각 기록이 고르지 않아 시간당을 못 재요.');
  }
  //  시간대별 — 검수사가 물은 «시간별 몇 대». 앱 기록과 터미널 반영분을 갈라 보인다.
  const byH = new Map();
  let _ediSkip = 0;
  for (const c of pool) {
    const r = compOf(c); if (!r || !(r.at > 0)) continue;
    if (isEdiApplied(r)) { _ediSkip++; continue; }   // 4.12: 마감 EDI 적용은 «작업 끝 시각» 한 점에 몰려 있다 — 시간대별 분포에 넣으면 끝 시간대가 거짓으로 솟는다
    const k = hh(r.at); const o = byH.get(k) || { n: 0, app: 0 };
    o.n++; if (r.by) o.app++; byH.set(k, o);
  }
  //  화면이 컨 목록을 안 줬으면(통합검색 밖) 시각 배열만으로라도 시간대별을 낸다 — 빈손으로 돌려보내지 않는다.
  if (!byH.size && !_ediSkip) for (const at of ats) { const k = hh(at); const o = byH.get(k) || { n: 0, app: 0 }; o.n++; byH.set(k, o); }
  if (byH.size) {
    L.push('');
    L.push(`🕐 시간대별 ${modeK}`);
    const mx = Math.max(...[...byH.values()].map((o) => o.n)) || 1;
    const t0 = ats[0];
    const rank = (k) => { const h = parseInt(k, 10); const d0 = new Date(t0).getHours(); return (h - d0 + 24) % 24; };
    for (const [k, o] of [...byH.entries()].sort((a, b) => rank(a[0]) - rank(b[0]))) {
      const bar = '█'.repeat(Math.max(1, Math.round((o.n / mx) * 10)));
      L.push(`   ${k} ${String(o.n).padStart(3)}대 ${bar}${o.app ? `  (앱 ${o.app})` : ''}`);
    }
  }
  return L.join('\n');
}

export function voyageDoneAts(voyage) {
  const out = [];
  for (const m of ['discharge', 'loading']) {
    const comp = (voyage && voyage[m] && voyage[m].completed) || null;
    if (!comp) continue;
    for (const k of Object.keys(comp)) {
      const at = comp[k] && comp[k].at;
      if (typeof at === 'number' && at > 0) out.push(at);
    }
  }
  return out.sort((a, b) => a - b);
}

//  ★ 5.03 건7 — «나 오늘» 집계 창의 시작. 종전엔 오늘 0시로 잘라 야간조가 자정에 한 배를 둘로 쪼갰다
//    (전날 19:00~24:00 기록이 빠져 배 하나가 반토막). 이제 «오늘 0시» 와 «지금 조의 시작» 중 이른 쪽부터 센다.
//    주간조(08:00~)는 0시가 더 이르므로 종전과 같고, 야간조 새벽(00:00~06:30)에는 전날 19:00 부터다.
export function myTodayWindowStart(now = Date.now()) {
  const d = new Date(now); d.setHours(0, 0, 0, 0);
  let sh = 0;
  try { sh = Number(currentShift(now).startMs) || 0; } catch (e) { console.warn('[나 오늘] 조 시작을 못 구했다 — 오늘 0시로 센다', e); }
  return sh > 0 ? Math.min(d.getTime(), sh) : d.getTime();
}

//  ★ 5.01 — 홈 «나 오늘» 배별 세분화. 이 검수원 이름(by)으로 찍은 완료만, t0(오늘 자정) 이후 것만 배·양하/선적으로 센다.
//    왜 있는가 — 검수사 2026-11-13 21:09 «총댓수만 보여주고 그곳을 누르면 세분화 해서 … 양하 선적을 다 보여줘야 합니다 (PCSZ 96 · STMJ 39)».
//    진행 중 항차(voyages)와 오늘 보관소로 넘어간 항차(archive 줄임본)를 같은 모양으로 받는다 — 판정은 한 벌.
//    5.03: 총합 count 는 이 배별 합 **하나**다(computeMyToday 가 ships 합으로 낸다) — 날짜로 따로 세지 않는다(smoke_mytoday501 이 잰다).
export function myTodayByShip(voyages, inspector, t0, now = Date.now()) {
  const ships = [];
  if (!inspector) return ships;
  for (const [key, v] of Object.entries(voyages || {})) {
    const info = (v && v.info) || {};
    const o = { key, vsl: String(info.vsl || String(key).split('_')[0] || ''), voy: String(info.voy_d || info.voy || ''), dis: 0, lod: 0, equips: [], firstAt: 0, lastAt: 0, ats: [] };
    for (const m of ['discharge', 'loading']) {
      const comp = (v && v[m] && v[m].completed) || {};
      for (const r of Object.values(comp)) {
        if (!(r && r.by === inspector && typeof r.at === 'number' && r.at >= t0 && r.at <= now)) continue;
        if (m === 'discharge') o.dis += 1; else o.lod += 1;
        o.ats.push(r.at);   // 5.03: 시간당 계산용 — 총합은 배별 합 하나로 통일
        if (r.equip && !o.equips.includes(String(r.equip))) o.equips.push(String(r.equip));
        if (!o.firstAt || r.at < o.firstAt) o.firstAt = r.at;
        if (r.at > o.lastAt) o.lastAt = r.at;
      }
    }
    if (o.dis + o.lod > 0) ships.push(o);
  }
  return ships.sort((a, b) => a.firstAt - b.firstAt);   // 오늘 먼저 한 배부터
}

//  ★ 재감사 지적 — 두 번째 인자는 **항차 info 를 통째로** 받는다(문자열도 받는다).
//    부두·선석·갱 수를 화면마다 따로 뽑아 넘기게 두면 반드시 하나를 빠뜨린다 — 실제로 그랬다
//    (통계탭·미르는 선석 폴백이 없어 +18.5%, 「질문 답변」 패널은 갱 수가 안 닿아 몰아 입력이 통과했다).
export function paceFromRecords(doneAts, src, gangs) {
  const info = (src && typeof src === 'object') ? src : { pier: src };
  const src0 = Array.isArray(doneAts) ? doneAts : [];   // 3.6: 배열이 아니면 던지던 것(감사 P2-6)
  const raw = src0.length;
  const ats = src0.filter((n) => typeof n === 'number' && n > 0 && Number.isFinite(n)).sort((a, b) => a - b);
  if (ats.length < 3) return { ok: false, why: 'few', n: ats.length };
  //  절반 넘게 버려졌으면 그 기록으로 자신 있게 숫자를 내지 않는다(감사 지적 — 살아남은 3건으로 답하던 길).
  if (raw >= 3 && ats.length < raw * 0.5) return { ok: false, why: 'dirty', n: ats.length, raw };
  const last = ats[ats.length - 1];
  //  기록이 통째로 망가진 경우 — 한 기항이 30일을 넘을 수는 없다(초 단위 시각이 섞이면 이렇게 된다).
  if ((last - ats[0]) / 60000 > 30 * 24 * 60) return { ok: false, why: 'dirty', n: ats.length };
  const pierN = normPier(info.pier, info.berth);
  //  ★ 3.53-12 — 갱 수는 **조마다** 다를 수 있다(2.69 `info.gangsShift['MM-DD 주간|야간']` → 항차 기본 `info.gangs` → 2). 갱 배분(chiefAnswers)과 같은 순서다.
  //    `gangs` 를 호출부가 못 박아 주면(홈 「오늘의 나」= 1) 그것을 쓴다.
  const _gOf = (ms) => Math.min(4, Math.max(1, Number(gangs != null ? gangs : gangsOfShift(info, ms).n) || 2));   // 5.00-01: 갱 수 한 벌(말한 수 → 이 조 호기 등록 수 → 항차 기본)
  const g = _gOf(Date.now());   // 지금 조의 갱 수 — 남은 시간을 나눌 때 쓴다
  //  ★ 3.6-01 — 분모는 **배가 일한 시간**이다. 검수원이 앱을 누른 구간이 아니다.
  //    작업 구간을 알면 그것으로, 모르면 그때만 완료 기록 구간으로 잰다(그 사실을 `basis` 로 알린다).
  const [ws, we] = workWindowOf(info, last);
  const basis = ws ? 'work' : 'records';
  //  분자가 자른 구간(예: 홈 「오늘의 나」는 오늘 것만 센다)이면 분모도 같이 잘라야 한다 —
  //  안 그러면 어제 접안부터 나눠 값이 낮게 나온다(감사 P1-B).
  const floor = Number(info.paceFrom) || 0;
  const from = Math.max(ws || ats[0], floor);
  //  ⚠ 끝은 «이안»까지다 — 이안 뒤에 몰아 찍은 기록으로 분모를 늘리면 사람마다 값이 갈린다
  //    (실측 NSDC: 이종부의 마지막 입력이 이안 04:40 보다 16분 늦어 327분 vs 310분으로 어긋났다).
  const to = ws ? we : last;
  const _nr = { noRest: isNoRestShip(info) };   // ★ 일괄수리(2026-11-10): 휴게 없는 배(OBWH·RZOR)는 쉬는 창을 빼지 않는다 — 끝나는 시각(addWorkMinutes)과 같은 잣대
  let mins = workMinutesBetween(from, to, pierN, _nr);
  //  쉬는 시간 안에만 든 짧은 구간은 실작업 0분이 된다 — 그때만 벽시계로 잰다.
  if (!(mins > 0)) mins = (to - from) / 60000;
  if (!(mins > 0)) return { ok: false, why: 'short', n: ats.length, mins: 0, basis, pier: pierN };
  const perHour = ats.length / (mins / 60);
  //  갱당 시간당 = 처리 대수 ÷ 갱·시간. 잰 구간이 조를 넘나들면 조마다 그 조의 갱 수를 곱해 더한다 — 그래야 «야간 3갱으로 잰 페이스»를 «주간 2갱»에 옮겨 쓸 수 있다.
  let gangMin = 0;
  for (let a = from, guard = 0; a < to && guard < 100; guard++) { const sh = currentShift(a); const b = Math.min(to, Math.max(a + 60000, sh.endMs || to)); gangMin += Math.max(0, workMinutesBetween(a, b, pierN, _nr)) * _gOf(a); a = b; }
  if (!(gangMin > 0)) gangMin = mins * g;
  const perGangHour = ats.length / (gangMin / 60);
  //  ⚠ 3.6 의 «몰아 입력이라 못 잼»은 없앴다 — 검수사 정정. 분모가 작업 시간이면 몰아 찍어도 안 튄다.
  //    남은 것은 «자료가 망가졌을 때»뿐이고, 그때만 숫자를 안 낸다.
  if (perHour > MAX_BOXES_PER_CRANE_HOUR * g * 3) return { ok: false, why: 'dirty', n: ats.length, mins: Math.round(mins), perHour, basis, pier: pierN };
  if (perHour < 0.05) return { ok: false, why: 'dirty', n: ats.length, mins: Math.round(mins), perHour, basis, pier: pierN };
  if (mins < 30) return { ok: false, why: 'short', n: ats.length, mins: Math.round(mins), basis, pier: pierN };
  return { ok: true, perHour, perGangHour, mins: Math.round(mins), workedMin: Math.round(mins), gangs: g, n: ats.length, basis, pier: pierN, from, to };
}

// ── ★ 3.53-12 — **그날 페이스를 재는 단 한 벌 — 완료 기록으로.** (종전 `speedFromTerminal` 은 외부 합계 피드였고 없앴다)
//  검수사 2026-09-21 «총 잔여갯수를 그날 시간당 처리갯수와 갱수로 나눠서 답해야 한다.»
//   ⇒ 남은 시간 = 총 잔여(양하+선적 평택분) ÷ (갱당 시간당 처리 대수 × 갱 수).
//      갱당 시간당 = 이 배 완료 기록(검수원 입력 + 터미널 컨별 반영) ÷ 실작업 시간(쉬는 시간 뺌) ÷ 갱 수.
//  `counts` = { total, done } — 항차 전체 평택분(호출부가 mir.js voyageCountsOf 로 센다). 없으면 left·plan 은 null.
//    4.16: total 은 양하 평택 + 선적 평택 + 2×시프팅(작업량 — 크레인이 드는 횟수)이다. 시프팅도 갱이 드는 일이라 남은 시간에 든다(Fable 판정 ④).
// ── ★ 3.74 — **터미널 본선현황으로 센다**(검수사 2026-10-03 12:41 «지금 부터 미르는 언제끝나 라는 질문과 작업계산은 각 터미널 본선현황보고 계산하도록하세요»).
//  PCTC = 본선작업현황의 작업량·완료량·잔여량(수집기 vesselstatus.py → info.termStat), 동방 = 본선 작업 현황의 QC별 완료·잔여(수집기 pnctpull → info.qcWork).
//  두 모양을 한 모양 {total, done, rest, byMode, startMs}로 읽는다 — 호출부(mir.js)는 이것으로 voyageCounts 를 갈아 끼운다.
//  자료가 없으면(예정 항차·수집 전) null. **읽기만 한다** — 전체 대수·5% 문지기·낡음 문지기는 아래 workTotalsOf 한 벌이 정한다(5.77-01).
export function termProgressOf(info) {
  if (!info || typeof info !== 'object') return null;
  let dis = null, lod = null, src = '', at = 0, startMs = 0;
  const n = (x) => Math.max(0, Number(x) || 0);
  const ts = info.termStat;
  if (ts && typeof ts === 'object' && ts.dis && ts.lod) {
    dis = { total: n(ts.dis.tot), done: n(ts.dis.done) }; lod = { total: n(ts.lod.tot), done: n(ts.lod.done) };
    src = 'PCTC'; at = Number(ts.at) || 0; startMs = _tsOf(ts.atw) || _tsOf(info.workStartAt);
  } else if (info.qcWork && typeof info.qcWork === 'object') {
    const rows = Object.values(info.qcWork).filter((q) => q && typeof q === 'object');
    if (!rows.length) return null;
    const sum = (k) => rows.reduce((a, q) => a + n(q[k]), 0);
    dis = { total: sum('disDone') + sum('disRest'), done: sum('disDone') };
    lod = { total: sum('lodDone') + sum('lodRest'), done: sum('lodDone') };
    src = 'PNCT'; startMs = _tsOf(info.workStartAt);
  } else return null;
  //  시작 시각은 workWindowOf 와 같은 차례(검수 시작 → 접안 → 작업 시작)로 — 페이스 분모와 균등 시각표 시작이 한 점이 되게.
  startMs = _tsOf(info.reportStartAt) || _tsOf(info.atbActual) || startMs;
  return { src, startMs, at, byMode: { discharge: dis, loading: lod } };
}
//  ★ 5.77-01 — **작업 전체·남은 대수 한 벌**(검수사 2026-12-10 14:27 «선석배정목록의 총개수에서 완료한 갯수를 빼야 맞습니다» · 12-25 «야드에서 준비된 수를 갖고 계산 합니다»).
//    `app` = mir.js voyageCountsOf 의 답(앱 평택분). 방향(양하·선적)마다
//      전체 = 선석배정 대수(info.planDis·planLod), 비었으면 앱 평택분 + 시프팅(이적 모브 ÷ 2, 없으면 앱 시프팅 대수). 완료 = 본선현황, 없거나 낡았으면 앱 완료.
//    **본선현황의 작업량(완료+잔여)은 야드에서 준비된 몫이라 전체로 쓰지 않는다.** 배정도 앱 대수도 없는데 터미널에 그 방향 일이 있으면 unknown.
//    **배정이 덜 찼으면**(선사 리스트 대수가 캔슬 확정분을 뺀 배정보다 5% 넘게 많으면) 터미널 표가 있든 없든 앱을 따른다. 5% 안쪽이면 배정이다. 캔슬 확정분이 «배정 − 앱» 과 딱 맞아도 앱 대수. 총 대수가 배정이면 완료는 리스트 밖에 찍힌 것까지 센다.
//    전체도 모름도 없으면 null.
const PLAN_TOL = 1.05;   // 5% — 배정과 리스트가 이 안쪽으로 다르면 배정 · 터미널 합이 이를 넘게 크면 평택분이 아니다(같은 수)
export function workTotalsOf(info, app, now = Date.now()) {
  if (!info || typeof info !== 'object') return null;
  const T = termProgressOf(info);
  const A = (app && app.byMode) || {};
  const appSh = (app && app.shift) || {};
  const shiftN = Math.round((Number(info.berthShift) || 0) / 2) || Number(appSh.n) || 0;
  const cxl = info.amend && Array.isArray(info.amend.cancelDone) ? info.amend.cancelDone.length : 0;
  const plan = {}, base = {}, from = {}, appN = {}, follow = {};
  for (const [m, k] of [['discharge', 'planDis'], ['loading', 'planLod']]) {
    const a = Number(A[m] && A[m].total) || 0, p = Number(info[k]) || 0, c = m === 'loading' ? cxl : 0;
    //  배정이 덜 찬 수 — 캔슬 확정분을 뺀 배정보다 선사 리스트(없으면 앱 평택분)가 많으면 앱을 따른다(부두·터미널 표와 상관없이).
    //    앱이 시프팅을 갈라 세지 못했으면 그 수에 시프팅이 섞여 있을 수 있어 시프팅만큼은 넘어야 한다. 완료로 더해진 추가분은 견주지 않는다(맞바뀐 컨이 두 번 센다 — MCSN 647N).
    const listN = Math.min(Number(app && app.listN && app.listN[m]) || a, a), mixed = Number(appSh.n) > 0 ? 0 : shiftN;
    follow[m] = p > 0 && listN - mixed > (p - c) * PLAN_TOL;
    const cancelFit = c > 0 && a > 0 && a === p - c;
    appN[m] = a;
    plan[m] = follow[m] ? listN - mixed : cancelFit ? a : p;
    base[m] = plan[m] > 0 ? plan[m] : a;
    from[m] = plan[m] > 0 ? (plan[m] === p ? 'plan' : 'app') : a > 0 ? 'app' : '';
  }
  //  동방 크레인별 합은 배 전체일 수 있다(3.22 실측 ATPR 2640E 376 ↔ 평택 계획 260). 배정(앱을 따랐거나 배정이 없으면 앱 대수 + 시프팅)을 5% 넘게 웃돌면 평택분이 아니므로 쓰지 않는다 — 앱 완료로.
  let term = T;
  if (T && T.src === 'PNCT') for (const m of ['discharge', 'loading']) {
    const ref = from[m] === 'plan' ? plan[m] : appN[m] > 0 ? appN[m] + shiftN : 0;
    if (ref > 0 && T.byMode[m].total > ref * PLAN_TOL) term = null;
  }
  const unknown = T ? ['discharge', 'loading'].filter((m) => !sideCancelled(info, m) && !(base[m] > 0) && T.byMode[m].total > 0) : [];
  const count = (t) => {
    const byMode = {};
    for (const m of ['discharge', 'loading']) {
      if (sideCancelled(info, m)) { byMode[m] = { total: 0, done: 0 }; continue; }
      //  총 대수가 배정이면 완료도 리스트 밖에 찍힌 것까지 센다 — 총 대수와 완료를 같은 잣대로(5.77-01).
      const extra = from[m] === 'plan' ? Number(app && app.extraDone && app.extraDone[m]) || 0 : 0;
      const appDone = (Number(A[m] && A[m].done) || 0) + (Number(appSh.doneBy && appSh.doneBy[m]) || 0) + extra;
      //  배정이 덜 차 앱 대수를 따른 방향은 터미널 완료가 배정분까지만일 수 있다(PCSZ 2637E 리스트 476 · 터미널 437) — 앱 완료가 더 크면 그것.
      const done = !t ? appDone : follow[m] ? Math.max(t.byMode[m].done, appDone) : t.byMode[m].done;
      const want = base[m] > 0 || (shiftN > 0 && !unknown.includes(m)) ? base[m] + shiftN : 0;
      byMode[m] = { total: Math.max(want, done), done };
    }
    const total = byMode.discharge.total + byMode.loading.total, done = byMode.discharge.done + byMode.loading.done;
    return { total, done, rest: Math.max(0, total - done), byMode };
  };
  let C = count(term);
  if (term && term.src === 'PCTC' && C.rest > 0 && term.at > 0 && now - term.at > 3 * 3600 * 1000) { term = null; C = count(null); }   // 수집이 멎은 채 낡은 숫자로 «언제 끝나» 를 말하지 않는다
  if (!(C.total > 0) && !unknown.length) return null;
  //  동방 배 — 선적이 배정·앱·야드 어디에도 없다(없는 배인지 아직 안 잡힌 것인지 모른다). 답에 빼고 셌다고 붙인다.
  const noLoad = ((T && T.src === 'PNCT') || voyagePierOf(info) === 'PNCT') && !sideCancelled(info, 'loading') && !(base.loading > 0) && !unknown.includes('loading')
    && !(C.byMode.loading.done > 0) && C.byMode.discharge.total > 0;
  return { ...C, term: term ? term.src : '', startMs: term ? term.startMs : 0, src: from, unknown, shiftN, noLoad };
}
const _SIDE_KO = { discharge: '양하', loading: '선적' };
//  ★ 5.77-01 — **남은 대수 첫 문장 한 벌**(«몇 시에 끝나» · «얼마나 남았어» · 작업 속도 · 진행률). 검수사 2026-12-25 — 양하가 끝났으면 선적만, 양하 중이면 양하 남은 것과 선적량.
//    vc = workTotalsOf 모양 · mode 를 주면 그 방향만. 돌려주는 값 { text, unknown('' | 모르는 방향 말), total, done, remain, split, dirs }.
export function remainHeadOf(vc, mode = null) {
  const bm = vc && vc.byMode;
  if (!bm || !bm.discharge || !bm.loading) return null;
  const D = bm.discharge, Lo = bm.loading, dr = D.total - D.done, lr = Lo.total - Lo.done;
  const all = vc.unknown || [];
  const un = all.filter((m) => !mode || m === mode);
  const pick = (dirs) => ({
    dirs, total: dirs.reduce((t, m) => t + bm[m].total, 0), done: dirs.reduce((t, m) => t + bm[m].done, 0),
    remain: dirs.reduce((t, m) => t + bm[m].total - bm[m].done, 0),
    split: dirs.map((m) => `${_SIDE_KO[m]} ${bm[m].total - bm[m].done}`).join(' · '),
  });
  if (un.length) {
    const name = un.map((m) => _SIDE_KO[m]).join('·');
    const known = mode ? null : ['discharge', 'loading'].find((m) => !all.includes(m) && bm[m].total - bm[m].done > 0);
    const tail = known ? `${_SIDE_KO[known]}${known === 'loading' ? '은' : '는'} ${bm[known].total - bm[known].done}대 남았어요.`
      : `지금까지 ${name} ${un.reduce((t, m) => t + bm[m].done, 0)}대 했어요.`;
    return { ...pick(['discharge', 'loading'].filter((m) => !all.includes(m) && bm[m].total > 0)), unknown: name, text: `${name} 총 대수를 아직 몰라요. ${tail}` };
  }
  if (mode && !(bm[mode] && bm[mode].total > 0)) return null;   // 그 방향 일이 없다(선적 없는 배 · 캔슬) — 부른 쪽의 종전 답
  let sh = vc.shiftN > 0 ? `(시프팅 ${vc.shiftN}대 포함)` : '';
  const tag = () => { const t = sh; sh = ''; return t; };   // 시프팅 말은 먼저 부르는 대수에 한 번만
  const one = (m) => (bm[m].done > 0 ? `${_SIDE_KO[m]} ${bm[m].total}대${tag()} 중 ${bm[m].total - bm[m].done}대 남았어요.` : `${_SIDE_KO[m]} ${bm[m].total}대${tag()}가 남았어요.`);
  const both = ['discharge', 'loading'].filter((m) => bm[m].total > 0);
  let text, dirs;
  if (vc.noLoad && mode !== 'loading' && D.total > 0 && !(dr > 0)) { dirs = ['discharge']; text = `선적 자료가 아직 없어요. 양하 ${D.total}대${tag()}는 다 했어요.`; }
  else if (mode) { dirs = [mode]; text = bm[mode].total > 0 && bm[mode].total === bm[mode].done ? `${_SIDE_KO[mode]} ${bm[mode].total}대${tag()} 다 했어요.` : one(mode); }
  else if (!(dr > 0) && !(lr > 0)) { dirs = both; text = `남은 작업이 없어요. 모두 ${D.total + Lo.total}대${tag()} 다 했어요.`; }
  else if (Lo.total > 0 && !(dr > 0)) { dirs = ['loading']; text = one('loading'); }
  else if (lr > 0 && dr > 0) {
    dirs = both;
    text = `양하 ${dr}대 남았고 ${Lo.done > 0 ? `선적은 ${Lo.total}대${tag()} 중 ${lr}대 남았어요.` : `선적 ${Lo.total}대${tag()}가 있어요.`} 모두 ${dr + lr}대예요.`;
  } else { dirs = both; text = one('discharge'); }
  return { ...pick(dirs), unknown: '', text };
}
//  첫 문장 아랫줄에 붙이는 말 — 호기를 집어 물었을 때 · 동방 배에 선적 자료가 없을 때.
export function withShipNotes(text, vc, craneAsked = false) {
  const notes = [];
  if (craneAsked) notes.push('호기별 총 대수는 몰라서 배 전체로 답해요.');
  if (vc && vc.noLoad && !String(text).includes('선적 자료가 아직 없어요')) notes.push('선적은 아직 자료가 없어 빼고 셌어요.');
  if (!notes.length) return text;
  const L = String(text).split('\n');
  L.splice(1, 0, ...notes);
  return L.join('\n');
}
//  «📡 …» 근거 글 — 총 대수와 완료가 어디서 왔는지 나눠 적는다. dirs 를 주면 그 방향만, counts 가 참이면 방향별 완료/전체를 뒤에 붙인다.
export function termBasisLine(vc, dirs = null, counts = true) {
  if (!vc || !vc.term) return '';
  const ds = (dirs || ['discharge', 'loading']).filter((m) => vc.byMode[m] && vc.byMode[m].total > 0 && !(vc.unknown || []).includes(m));
  const W = { plan: '선석배정목록', app: '앱 평택분' };
  const used = ds.filter((m) => vc.src && vc.src[m]);
  const kinds = [...new Set(used.map((m) => vc.src[m]))];
  const src = kinds.length === 1 ? `총 대수는 ${W[kinds[0]]} · ` : kinds.length ? `총 대수는 ${used.map((m) => `${_SIDE_KO[m]} ${W[vc.src[m]]}`).join(' · ')} · ` : '';
  const nums = counts && ds.length ? ` — ${ds.map((m) => `${_SIDE_KO[m]} ${vc.byMode[m].done}/${vc.byMode[m].total}`).join(' · ')}` : '';
  return `📡 ${src}완료는 ${vc.term} 본선현황${nums}`;
}
//  페이스 재료 — 터미널은 컨별 완료 시각을 안 준다. 작업 시작~지금 사이에 완료 대수를 고르게 놓은 시각표를 만들어
//  종전 paceFromRecords(쉬는 시간 빼기·조별 갱 수·이안 끝)를 **그대로** 타게 한다(계산식이 두 벌이 되지 않게). 시작 시각을 모르면 빈 배열(= 페이스 못 잼).
export function termDoneAts(T, now = Date.now()) {
  if (!T || !(T.done >= 3) || !(T.startMs > 0) || !(now > T.startMs)) return [];
  const n = T.done, a = T.startMs, b = now;
  return Array.from({ length: n }, (_, i) => Math.round(a + ((b - a) * i) / (n - 1)));
}
export function speedFromRecords(voyage, counts) {
  if (!voyage) return null;
  const info = voyage.info || {};
  //  3.60-18 (다수결 V5): 호출부가 분모(counts)를 주면 그 분모 안의 완료 시각(counts.doneAts)으로 잰다 — «시간당 몇 대»·«작업 속도»·«몇 시에 끝나» 가 같은 수.
  const _ats = (counts && Array.isArray(counts.doneAts) && counts.doneAts.length) ? counts.doneAts : voyageDoneAts(voyage);
  const P = paceNowOf(_ats, info, voyage);   // 4.76: 지금 일하는 호기 수·최근 속도
  //  완료 몇 건으로 잰 페이스는 잡음이다(감사 실측 — 3건·40분이면 갱당 2.25대, 2갱 몫이 19대로 나온다). 10건이 안 되면 «아직 못 잼»으로 두고 호출부가 계획·과거 평균으로 간다.
  if (!P || !P.ok || !(P.perGangHour > 0) || P.n < 10) return null;
  const plan = counts && Number(counts.total) > 0 ? Number(counts.total) : null;
  const done = counts && plan != null ? Number(counts.done) || 0 : P.n;
  return { done, plan, left: plan != null ? Math.max(0, plan - done) : null, workedMin: P.workedMin, perHour: P.perHour, perGangHour: P.perGangHour,
    gangs: P.gangs, pier: P.pier || voyagePierOf(info) || 'PCTC', basis: P.basis, from: P.from, n: P.n, recent: P.recent || null };   // ★ 일괄수리(2026-11-10): 부두 판정 한 벌(모르면 PCTC 는 그대로)
}
function _tsOf(v) {
  if (!v) return 0;
  if (typeof v === 'number') return v;
  //  3.6-01: 접안·이안 시각(`atbActual`)은 «2026/09/02 22:00» 처럼 **슬래시**로 온다 —
  //    종전엔 이 형식을 못 읽고 0 을 돌려줘, 작업 구간을 아는데도 못 쓰던 길이 있었다(실측).
  const s = String(v).trim().replace(/\//g, '-').replace(' ', 'T');
  const t = Date.parse(s.length <= 16 ? s + ':00+09:00' : s);
  return Number.isFinite(t) ? t : 0;
}

// startMs 시점부터 workMin(작업분)을 근무 창만 세며 전진해 끝나는 시각을 돌려준다.
//  ★ 일괄수리(2026-11-10): opts.noRest 가 참이면 쉬는 창을 건너뛰지 않고 그대로 더한다(휴게 없는 카페리 OBWH·RZOR — isNoRestShip). 안 넘기면 종전 그대로.
export function addWorkMinutes(startMs, workMin, pier, opts) {
  if (opts && opts.noRest) return new Date(new Date(startMs).getTime() + Math.max(0, Number(workMin) || 0) * 60000);
  const wins = WORK_SHIFTS[String(pier || '').toUpperCase()] || WORK_SHIFTS.PCTC;
  let t = new Date(startMs); let left = workMin; let guard = 0;
  while (left > 0 && guard++ < 20000) {
    const m = t.getHours() * 60 + t.getMinutes();
    const win = wins.find(([a, b]) => m >= a && m < b);
    if (win) {
      const usable = Math.min(left, win[1] - m);
      t = new Date(t.getTime() + usable * 60000); left -= usable;
    } else {
      const next = wins.map(([a]) => a).filter((a) => a > m).sort((a, b) => a - b)[0];
      if (next != null) t = new Date(t.getTime() + (next - m) * 60000);
      else { t = new Date(t.getTime() + (1440 - m) * 60000); }
    }
  }
  return t;
}

// ── ★ 4.76 — 지금 일하는 호기 수와 갱당 속도 — «최근 120 실작업분» 한 벌.
//  검수사 2026-11-08 «1호기 철수 라고 했으며 원갱이라고 이야기 했는데 2갱기준으로 잡는듯».
//  KKLC 2610N(2026-11-07 밤) — 1호기 철수 뒤 한 갱뿐인데 앱은 info.gangs 기본 2 와 밤새 평균 속도로 22:57 에 01:43 쯤 끝난다 했다(실제 04:24, −161분).
//  갱 수 = 최근 15 실작업분 안에 완료가 찍힌 호기(+ 시작·재개 보고가 있고 그 뒤 중단·종료 보고가 없는 호기).
//  갱당 속도 = 최근 120 실작업분(쉬는 시간·장비 고장 구간 제외)의 완료 수 ÷ 갱·시간. 쉬는 시간이면 쉬기 직전 속도를 이어 쓴다.
//  RORO(105호기)·호기를 모르는 기록(다른 수석 담당 3호기 LOLO)은 갱에 세지 않는다. 선석 번호로 호기를 막지 않는다.
//  호기 기록이 모자라면 null — 부르는 쪽이 종전 계산으로 간다.
export { gangEquipNo };   // 5.68: 정의는 utils.js 로 옮김(호기 이동 보고 모듈이 미르 전체를 끌고 다니지 않게 — 수집기 카톡 묶음)
export function recentPaceOf(voyage, now = Date.now()) {
  if (!voyage) return null;
  //  4.77-01: 같은 분(分) 안에서 부른 답은 **한 글자도 안 다르다** — 10분 칸을 «지금(ms)» 에 맞춰 자르면 몇 초 차이로 갱당 20.6 ↔ 20.4 가 흔들렸다(검수사 실측). 분 단위로 내린다.
  now = Math.floor(Number(now) / 60000) * 60000;
  const info = voyage.info || {};
  const pier = normPier(info.pier, info.berth);
  const rows = [];
  const eye = pnctCraneEyeOf(voyage), spans = craneLeftSpansOf(voyage);   // 5.68: 동방 짐작 호기 · 빠져 있던 때
  for (const m of ['discharge', 'loading']) {
    const comp = (voyage[m] && voyage[m].completed) || null;
    if (!comp || typeof comp !== 'object') continue;
    for (const k of Object.keys(comp)) {
      const c = comp[k]; const at = c && Number(c.at); let eq = c && gangEquipNo(c.equip);
      if (eye && at > 0 && isTermApplied(c)) { const no = crewCraneNo(eq), n1 = eye.of(no, at); if (n1 !== no) eq = n1 ? `${n1}호기` : eye.left(no, at) ? '' : eq; if (at <= now + 60000 && eq === '') { rows.push({ at, eq }); continue; } }   // 철수한 호기로 짐작해 붙은 실적 — 실제로 일한 호기로, 모르면 대수만 센다
      if (at > 0 && at <= now + 60000 && eq) rows.push({ at, eq });
    }
  }
  if (rows.length < 10) return null;
  rows.sort((a, b) => a.at - b.at);
  //  ★ 5.49 무브로도 잰다(검수사 2026-12-10 07:57 «대수가 아니고 무브수로 계산 해야 합니다») — 같은 호기가 20초 안에 끝낸 두 대는 트윈 한 무브.
  { const lastAt = {}; for (const r of rows) { if (!r.eq) continue; const p = lastAt[r.eq]; if (p && !p.tw && r.at - p.at <= 20000) r.tw = true; lastAt[r.eq] = r; } }
  const reps = [];
  const rp = voyage.reports;
  if (rp && typeof rp === 'object') for (const k of Object.keys(rp)) {
    const r = rp[k]; if (!r || typeof r !== 'object') continue;
    const ts = Number(r.saidAt) || Number(r.ts) || Number(k) || 0; if (!ts || ts > now + 60000) continue;   // 5.29-04: 말한 시각(saidAt) 우선
    //  4.76 호기 이동 보고(type 'crane_move') — 철수 = 그 호기 멈춤 · 복귀·이동 도착 = 그 호기 시작. 배 전체 «작업 중단»이 아니라 호기 하나의 일이다.
    if (r.type === 'crane_move') continue;   // 5.68: 아래에서 craneMoveEventsOf 한 벌로 읽는다
    const act = String(r.action || '');
    const isExt = r.type === 'external_pause';
    if (!(isExt || (r.type === 'work_status' && /(^|_)(start|pause|resume|done)$/.test(act)))) continue;
    const eq = gangEquipNo(r.equip);
    reps.push({ ts, verb: isExt ? 'pause' : act.replace(/^.*_/, ''), eq, allEq: isExt && !eq });
  }
  for (const e of craneMoveEventsOf(voyage)) { const eq = gangEquipNo(`${e.no}호기`); if (eq && e.at <= now + 60000) reps.push({ ts: e.at + e.seq, verb: e.state === 'left' ? 'pause' : e.kind === 'arrive' ? 'start' : 'resume', eq, allEq: false }); }
  reps.sort((a, b) => a.ts - b.ts);
  const downs = [];
  for (const r of reps) {
    if (!(r.allEq && r.verb === 'pause')) continue;
    let hi = r.ts + 3 * 3600000;
    const nx = reps.find((x) => x.ts > r.ts && (x.verb === 'start' || x.verb === 'resume'));
    if (nx) hi = Math.min(hi, nx.ts);
    const nd = rows.find((x) => x.at > r.ts); if (nd) hi = Math.min(hi, nd.at);
    if (hi > r.ts) downs.push([r.ts, hi]);
  }
  const inDown = (t) => downs.some(([a, b]) => t >= a && t < b);
  const wmin = (a, b) => workMinutesBetween(a, b, pier, { noRest: isNoRestShip(info) });   // ★ 일괄수리(2026-11-10): 휴게 없는 배는 쉬는 창을 빼지 않는다
  let ref = now;
  for (let g = 0; g < 200 && (wmin(ref - 300000, ref) === 0 || inDown(ref - 60000)); g++) ref -= 300000;
  const first = rows[0].at;
  if (ref <= first) return null;
  const activeAt = (t, win = 15) => {
    const set = new Set(); const lastDone = {};
    for (const r of rows) { if (r.eq && r.at <= t) lastDone[r.eq] = r.at; }
    for (const eq of Object.keys(lastDone)) {
      const ld = lastDone[eq]; if (wmin(ld, t) > win) continue;
      const stop = reps.find((x) => x.ts > ld && x.ts <= t && (x.verb === 'pause' || x.verb === 'done') && !x.allEq && x.eq === eq);
      if (!stop) set.add(eq);
    }
    for (const r of reps) {
      if (!r.eq || r.ts > t || !(r.verb === 'start' || r.verb === 'resume') || wmin(r.ts, t) > win) continue;
      const stop = reps.find((x) => x.ts > r.ts && x.ts <= t && (x.verb === 'pause' || x.verb === 'done') && x.eq === r.eq);
      if (!stop) set.add(r.eq);
    }
    for (const x of spans) if (t >= x.from && t < x.until) set.delete(`${x.no}호기`);   // 5.68: 철수해 있던 때는 일하는 호기가 아니다(상황판과 같은 구간)
    return set;
  };
  //  쉬는 시간이면 쉬기 직전 일하던 호기를 센다 — 마지막 컨 뒤 해치커버를 닫느라 쉬기 전 마지막 완료가 15분 넘게 앞서는 일이 흔해 40 실작업분까지 본다(KKLC 23:11 마지막 완료 → 23:30 야식).
  const gangsNow = activeAt(ref, ref !== now ? 40 : 15);
  if (!gangsNow.size) return null;
  const BIN = 600000; let wsum = 0, n = 0, gh = 0, mv = 0;
  for (let hi = ref, bins = 0; hi > first && wsum < 120 && bins < 90; hi -= BIN, bins++) {
    const lo = hi - BIN; const w = wmin(lo, hi);
    if (w < 8 || inDown(lo + 60000)) continue;
    const inBin = rows.filter((r) => r.at > lo && r.at <= hi);
    const eqs = new Set(inBin.map((r) => r.eq).filter(Boolean)); activeAt(hi).forEach((e) => eqs.add(e));
    if (!eqs.size) continue;
    n += inBin.length; mv += inBin.filter((r) => !r.tw).length; gh += (eqs.size * Math.min(w, 10)) / 60; wsum += Math.min(w, 10);
  }
  if (!(gh > 0) || n < 10) return null;
  const perGangHour = n / gh;
  if (!(perGangHour > 0.5)) return null;
  return { gangs: gangsNow.size, equips: [...gangsNow].sort(), perGangHour, perGangMoveHour: mv > 0 ? mv / gh : 0, mv, windowMin: Math.round(wsum), n, ref, inBreak: ref !== now, pier };
}
// 페이스에 «최근 120분·지금 일하는 호기 수»를 덧씌운다. 못 구하면 받은 페이스 그대로.
export function withRecentPace(P, voyage, now = Date.now()) {
  if (!P || !P.ok) return P;
  let R = null;
  try { R = recentPaceOf(voyage, now); } catch (e) { console.warn('[4.76] 최근 속도를 못 재 종전 계산으로 갑니다:', e); }
  if (!R) {   // 5.68: 최근 속도를 못 재도 사람이 알린 철수는 갱 수에 들어간다(상황판에 남은 호기 수)
    const L = craneLeftNowOf(voyage, now), g = L ? Math.min(P.gangs, L.active) : 0;
    return g > 0 && g < P.gangs ? { ...P, gangs: g, perHour: P.perGangHour * g } : P;
  }
  return { ...P, perGangHour: R.perGangHour, gangs: R.gangs, perHour: R.perGangHour * R.gangs, recent: R };
}
// ★ 4.77-01 — 페이스 한 벌. «몇 시에 끝나»(formatEta)·«시간당 몇 대»(formatPace)·«작업 속도»(speedFromRecords)·통계탭(StatsTab)이 **이 함수 하나**로 잰다.
//   종전엔 formatPace 만 info 에 작업 보고 구간(voyageReportSpan)·첫 터미널 완료(voyageFirstTermAt)를 안 얹어, 최근 속도를 못 잴 때(호기 기록 모자람) «시간당 몇 대» 와 «몇 시에 끝나» 의 분모가 갈렸다.
export function paceNowOf(doneAts, info, voyage, now = Date.now()) {
  const src = { ...(info || {}), ...(voyage ? { ...voyageReportSpan(voyage), firstDoneAt: voyageFirstTermAt(voyage) } : null) };
  return withRecentPace(paceFromRecords(doneAts, src), voyage, now);
}
// 답에 붙일 근거 한 줄. 창 길이(windowMin)는 10분 칸을 120 실작업분이 넘을 때까지 모은 값이라 120~129분이다(쉬는 시간 둘레의 8~9분 칸) — 실제로 잰 분을 그대로 적는다.
export function recentPaceLine(R) {
  if (!R) return '';
  const eq = R.equips && R.equips.length ? `(${R.equips.join('·')})` : '';
  return `최근 실작업 ${R.windowMin}분(쉬는 시간 뺀 시간) 기준 — 지금 ${R.gangs}갱${eq} · 갱당 시간당 ${R.perGangHour.toFixed(1)}대${R.inBreak ? ' · 지금은 쉬는 시간이라 쉬기 직전 속도' : ''}. 끝나는 시각은 쉬는 시간을 넣어 센 것이라 몇 분 차이날 수 있어요.`;
}

/** ctx 에서 항차 info 를 복원한다 (3.6-01).
 *  ⚠ 키를 골라 리터럴을 짜지 마라 — 감사가 두 번 잡았다. 고를 때마다 하나씩 빠뜨려
 *    통계탭과 미르가 다른 답을 냈다(43.7 vs 17.8, 2.46배). info 를 통째로 깔고 평평한 키로 덮는다. */
function _infoOf(ctx) {
  const out = { ...((ctx && ctx.info) || {}) };
  const KEYS = ['pier', 'berth', 'gangs', 'workStartAt', 'atbActual', 'atdActual', 'planDate',
    'terminalStatus', 'dischargeDone', 'loadingDone', 'vsl', 'vslFull'];
  for (const k of KEYS) if (ctx && ctx[k] != null && out[k] == null) out[k] = ctx[k];
  return out;
}


//  ★ 5.49-03 주간·야간 갱 수 — 검수사 2026-12-10 14:25 «주간은 3갱이지만 야간은 2갱입니다» · 14:32 «몇시에 끝나하고 물으면 미르는 지금은 3갱인데 야간도 3갱인가요? 2갱인가요? 또는 계속3갱인가요? 하고 되물어야 합니다. 사용자가 답을 해주면 그걸로 계산하면 됩니다.»
//    근무 창의 시작이 07:00~18:00 이면 주간, 아니면 야간. 남은 무브를 근무 창마다 그 근무의 갱 수 × 갱당 시간당 무브로 덜어 낸다(쉬는 시간은 근무표대로 건너뜀).
//    지금 근무 안에 다 못 끝내고 다음 근무의 갱 수를 모르면 { ask } — 미르가 되묻는다. 순수 함수.
export function shiftKindOf(winStartMin) { return winStartMin >= 420 && winStartMin < 1080 ? 'day' : 'night'; }
export function shiftEtaOf(startMs, moves, perGangHour, pier, g0, plan) {
  const wins = WORK_SHIFTS[String(pier || '').toUpperCase()] || WORK_SHIFTS.PCTC;
  const P = plan || {};
  let t = new Date(startMs); let left = Math.max(0, Number(moves) || 0); let workMin = 0; let guard = 0; let curKind = null; const used = {};
  while (left > 0.0001 && guard++ < 400) {
    const m = t.getHours() * 60 + t.getMinutes();
    const win = wins.find(([a, b]) => m >= a && m < b);
    if (!win) {
      const next = wins.map(([a]) => a).filter((a) => a > m).sort((a, b) => a - b)[0];
      const d = new Date(t); d.setSeconds(0, 0);
      if (next != null) { d.setHours(Math.floor(next / 60), next % 60); } else { d.setDate(d.getDate() + 1); d.setHours(Math.floor(wins[0][0] / 60), wins[0][0] % 60); }
      t = d; continue;
    }
    const kind = shiftKindOf(win[0]);
    if (!curKind) curKind = kind;
    const g = Number(P[kind]) > 0 ? Number(P[kind]) : (kind === curKind ? g0 : 0);
    if (!(g > 0)) return { ask: kind, curKind, g0, workMin };
    used[kind] = g;
    const perMin = (g * perGangHour) / 60;
    const room = win[1] - m - t.getSeconds() / 60;
    const need = left / perMin;
    const take = Math.min(room, need);
    t = new Date(t.getTime() + take * 60000); left -= take * perMin; workMin += take;
    if (take >= room) { const d = new Date(t); d.setSeconds(0, 0); t = d; }
  }
  return { eta: t, workMin: Math.round(workMin), curKind, used };
}
/** PCTC 본선현황에서 잔여가 걸린 호기 수(터미널이 배정한 갱) — 없으면 0. 5.68: 항차를 주면 사람이 철수를 알린 호기는 뺀다. */
export function termGangsOf(info, voyage = null) {
  const gc = info && info.termStat && info.termStat.gc;
  if (!gc || typeof gc !== 'object') return 0;
  const L = voyage ? craneLeftNowOf(voyage) : null;
  return Object.entries(gc).filter(([k, g]) => g && (Number(g.disRest) || 0) + (Number(g.lodRest) || 0) > 0 && !(L && L.left.has(crewCraneNo(g.qc || g.gc || k)))).length;
}
//  ★ «몇 시에 끝나» 의 셈 — 미르 답(formatEta)과 수석 상황판(mir.voyageEtaOf)이 같이 부른다. 글은 만들지 않는다.
//    kind: 'unknown'(총 대수를 모름) · 'eta'(시각이 나옴) · 'ask'(다음 근무 갱 수를 물어야 함 — askKind) · 'done' · 'early'(시작 전·기록 2건 미만 — stage) · 'none'(페이스를 못 잼).
//    ctx.etaNow 를 주면 그 시각으로 센다(안 주면 지금).
export function etaCoreOf(allContainers, ctx) {
  const _now = () => Number(ctx && ctx.etaNow) || Date.now();
  // allContainers는 호출부에서 이미 평택분만 넘어옴(SearchPanel _ptk 필터).
  //   반환은 다른 답변과 동일하게 '문자열' — 첫 줄이 음성으로 읽히므로 첫 줄에 대화체 한 문장.
  //  3.53-12 (검수사 «총 잔여갯수를 그날 시간당 처리갯수와 갱수로 나눠서») — 잔여는 **항차 전체(양하+선적 평택분)** 다.
  //    호출부(mir.js)가 `ctx.voyageCounts` 로 실어 준다. 못 받은 옛 호출은 넘겨받은 컨으로 센다.
  const _vc = (ctx && ctx.voyageCounts && Number(ctx.voyageCounts.total) > 0) ? ctx.voyageCounts : null;
  const total = _vc ? Number(_vc.total) : allContainers.length;
  const doneAts = allContainers
    .map(c => (c._comp && typeof c._comp === 'object' ? c._comp.at : null))
    .filter(at => typeof at === 'number' && at > 0)
    .sort((a, b) => a - b);
  const doneCount = _vc ? (Number(_vc.done) || 0) : allContainers.filter(c => !!c._comp).length;
  const remain = Math.max(0, total - doneCount);
  const _split = _vc && _vc.byMode ? ['discharge', 'loading'].filter((m) => _vc.byMode[m] && _vc.byMode[m].total > 0)
    .map((m) => `${m === 'loading' ? '선적' : '양하'} ${_vc.byMode[m].total - _vc.byMode[m].done}`).join(' · ') : '';

  const base = { total, doneCount, remain, split: _split, vc: _vc };
  //  5.77-01: 총 대수를 모르는 방향이 있으면 «다 끝났어요» 도 시각도 말하지 않는다.
  const _uv = ctx && ctx.voyageCounts && (ctx.voyageCounts.unknown || []).length ? ctx.voyageCounts : null;
  if (_uv) return { kind: 'unknown', ...base, vc: _uv };
  if (total > 0 && remain === 0) return { kind: 'done', ...base };
  if (doneCount === 0) return { kind: 'early', stage: 'start', ...base };
  //  3.53-12: 페이스 재료는 항차 전체 완료 시각이다 — 열린 탭(예: 선적 0대)만 보고 «기록 부족»이라 하지 않는다.
  const _atsAll = (Array.isArray(ctx?.voyageDoneAts) && ctx.voyageDoneAts.length) ? ctx.voyageDoneAts : doneAts;
  if (_atsAll.length < 2) return { kind: 'early', stage: 'few', ...base };

  //  ★ 3.6 — 최근 20대 «간격»이 아니라 **전체 실작업 시간**으로 잰다(몰아 입력 방어). 위 paceFromRecords 참조.
  //  3.6-01: 페이스는 **이 배 전체**(양하+선적)로 잰다 — 분모가 접안~이안이므로 분자도 그래야 한다.
  //    항차 전체 완료를 못 받았으면(옛 호출) 이 화면 것으로라도 잰다.
  const _paceAts = _atsAll;
  //  ⚠ 여기서 **키를 골라 리터럴을 짜지 마라.** 감사가 두 번 잡은 자리다 —
  //    고를 때마다 하나씩 빠뜨려 통계탭과 미르가 다른 답을 냈다(43.7 vs 17.8, 2.46배).
  //    항차 info 를 통째로 깔고 ctx 의 평평한 키로 덮는다. 그러면 새 키가 늘어도 저절로 따라온다.
  const _info = _infoOf(ctx);   // 3.53-12: 작업 속도(speedFromRecords)와 같은 분모 — 보고 구간·첫 터미널 완료는 paceNowOf 가 얹는다
  const _P = paceNowOf(_paceAts, _info, ctx && ctx.voyage, _now());   // 3.6: 부두·선석·갱 수를 한 덩어리로 / 4.76: 지금 일하는 호기 수·최근 120 실작업분 속도로 덮는다
  if (!_P.ok) return { kind: 'none', ...base, P: _P, info: _info };
  //  갱당 시간당 × **지금 조의** 갱 수 — 잰 구간의 갱 수(조마다 gangsShift)와 지금 갱 수가 다르면 여기서 갈린다(같으면 perHour 와 같다).
  const perHour = _P.perGangHour * _P.gangs;
  //  ★ 5.49 끝나는 시각은 **무브**로 센다(검수사 2026-12-10 07:57 «대수가 아니고 무브수로») — 남은 무브 = 남은 대수 − 남은 트윈 쌍(mir.js 가 twinSplitOf 한 벌로 ctx.etaMoves 에 실음).
  //    갱당 시간당 무브 = 미르 규칙 25·30(gangRateOf — 검수사 2026-10-04 «정상적인 작업일때 무브수로 계산해서 1시간당 갱당 30무브»). 최근 실측 무브는 참고로만 보인다
  //    (양하 풀컨 실측으로 트윈 엠티 선적을 재면 크게 늦게 나온다 — PCSZ 2637E 실측 13.5 ↔ 규칙 30). 쉬는 시간은 종전대로 근무표로 건너뛴다.
  const _EM = (ctx && ctx.etaMoves && ctx.etaMoves.remainMoves > 0 && remain > 0) ? ctx.etaMoves : null;
  const _mvGang = _EM ? _EM.ruleRate : 0;
  //  5.49-03 주간·야간 갱 수 — 지금 근무 안에 못 끝나면 다음 근무 갱 수를 되묻고(ctx.gangPlan 이 없을 때), 답을 받으면 근무마다 그 갱 수로 센다.
  const _KO = { day: '주간', night: '야간' };
  let _SH = null;
  const _g0 = _EM ? Math.max(_P.gangs, termGangsOf(_info, ctx && ctx.voyage)) : _P.gangs;
  if (_EM && !isNoRestShip(_info)) {
    try { _SH = shiftEtaOf(_now(), Math.min(_EM.remainMoves, remain), _mvGang, _P.pier || ctx?.pier, _g0, (ctx && ctx.gangPlan) || null); } catch (e) { console.warn('[미르] 근무별 갱 수 계산 실패 — 지금 갱 수로 셉니다:', e); _SH = null; }
  }
  if (_SH && _SH.ask) {
    return { kind: 'ask', askKind: _SH.ask, ...base, moves: Math.min(_EM.remainMoves, remain), gangs: _P.gangs, recent: _P.recent || null, P: _P, EM: _EM, mvGang: _mvGang, SH: _SH, g0: _g0, info: _info };
  }
  const remainMin = _SH && _SH.eta ? _SH.workMin : _EM ? Math.round((Math.min(_EM.remainMoves, remain) / (_mvGang * _P.gangs)) * 60) : Math.round((remain / perHour) * 60);
  // 1.68: 중식·야식·티타임·조 사이 공백을 건너뛰어 계산한다(터미널별 근무시간표 — 검수사 확정).
  const eta = _SH && _SH.eta ? _SH.eta : addWorkMinutes(_now(), remainMin, _P.pier || ctx?.pier, { noRest: isNoRestShip(_info) });
  const _gangWord = _SH && _SH.used ? ['day', 'night'].filter((k) => _SH.used[k]).map((k) => `${_KO[k]} ${_SH.used[k]}갱`).join(' → ') : '';   // ★ 일괄수리(2026-11-10): 휴게 없는 배(OBWH·RZOR)는 쉬는 창을 건너뛰지 않는다   // 3.6: 잰 부두와 그리는 부두를 같게(재감사 P2-1)
  return { kind: 'eta', etaMs: eta.getTime(), workMin: remainMin, ...base, moves: _EM ? Math.min(_EM.remainMoves, remain) : remain, gangs: _P.gangs, recent: _P.recent || null,
    P: _P, EM: _EM, mvGang: _mvGang, gangWord: _gangWord, perHour, info: _info };
}

function formatEta(parsed, allContainers, ctx) {
  //  ★ 4.40-01 (검수사 2026-10-20 20:07 «몇시에 끝나 같은 질문을 검수앱과 콘앱에 하면 답변이 틀리게 나옵니다 검수앱은 자세히 시간 설명까지 콘앱은 남은 갯수만») —
  //    이 답이 나갔다는 표식을 부른 쪽 ctx 에 남긴다. 미르(mir.js)는 이것과 «끝나는 시각을 묻는 말»(ETA_ASK_RE)을 함께 보고 강한 답(via 'eta')으로 친다 —
  //    «몇 시쯤 끝나»·«끝날까»·«끝날 것 같아» 처럼 사전에 없는 낱말이 붙었다고 모델로 보내면, 모델 답이 앱마다 달라졌다(콘앱 «남은 대수만»).
  if (ctx && typeof ctx === 'object') { try { ctx._etaAnswered = true; } catch (e) { /* 얼린 ctx 면 표식 없이 — 답은 그대로 */ } }
  const C = etaCoreOf(allContainers, ctx);
  return withShipNotes(_etaTextOfCore(C, ctx), C.vc, parsed && parsed.craneAsked);
}
function _etaTextOfCore(C, ctx) {
  const { vc: _vc } = C;
  //  5.77-01: 첫 문장·아랫줄의 전체·완료는 remainHeadOf 한 벌 — 양하가 끝났으면 선적만 센다(남은 대수는 같다).
  const _H = _vc ? remainHeadOf(_vc) : null;
  if (C.kind === 'unknown') return `${_H.text}\n배정목록과 앱에 ${_H.unknown} 대수가 아직 없어서 끝나는 시각은 말씀드리지 못해요.`;
  const total = _H ? _H.total : C.total, doneCount = _H ? _H.done : C.doneCount, remain = _H ? _H.remain : C.remain;
  const _split = _H ? _H.split : C.split;
  const HEAD = _H ? _H.text : `${remain}대 남았어요.`;
  const _basis = _vc && _vc.term ? `\n${termBasisLine(_vc, _H && _H.dirs)}` : '';
  if (C.kind === 'done') {
    if (_vc && _vc.noLoad) return `선적 자료가 아직 없어요. 양하는 다 끝났어요.\n🎉 양하 ${total}대를 완료했어요.`;
    return `작업 다 끝났어요. 수고 많으셨습니다.\n🎉 평택분 ${total}대 전부 완료했어요.`;
  }
  // 1.93-01 (검수사 실측 «미르야 얼마나 걸릴까?» 가 «몇 대 진행되면…»으로 끝남): 시작 전·페이스 부족이면
  //   실측 평균(shipSpeed, 1.92)으로 먼저 예측한다 — 진행되면 페이스 기반이 자동으로 이어받는다.
  const _speedGuess = (label) => {
    const sp = ctx?.shipSpeed; const vsl = String(ctx?.vsl || '').toUpperCase();
    if (!sp || sp.__error || !vsl || !remain) return null;
    const pier = voyagePierOf({ pier: ctx?.pier || ctx?.info?.pier, berth: ctx?.berth || ctx?.info?.berth }) || null;   // ★ 일괄수리(2026-11-10): 부두 판정 한 벌 — pier 가 비고 선석만 있는 항차도 알아본다
    let rec = (pier && sp[`${vsl}_${pier}`]) || sp[`${vsl}_PNCT`] || sp[`${vsl}_PCTC`] || null;
    let src_ = rec ? `${rec.vsl}(${rec.pier}) 평균` : '';
    if (!rec) {
      // 1.93-01: 이 배 기록이 없으면 같은 부두 평균으로(1.92 answerShipSpeed 와 같은 폴백)
      const same = Object.values(sp).filter((v) => v && typeof v === 'object' && v.pier && (!pier || v.pier === pier));
      if (same.length) {
        const mvS = same.reduce((s, v) => s + v.moves, 0); const hS = same.reduce((s, v) => s + v.craneHours, 0);
        if (hS > 0) { rec = { movesPerCraneHour: +(mvS / hS).toFixed(1), avgCranes: 1.5 }; src_ = `${pier || '부두'} 전체 평균(이 배 기록 없음)`; }
      }
    }
    if (!rec || !rec.movesPerCraneHour) return null;
    const cr = Math.max(1, Math.round(rec.avgCranes || 1));
    const hrs = remain / (rec.movesPerCraneHour * cr);
    const hh = Math.floor(hrs); const mm = Math.round((hrs - hh) * 60);
    const hrs1 = remain / rec.movesPerCraneHour;
    const h1 = Math.floor(hrs1); const m1 = Math.round((hrs1 - h1) * 60);
    return `${label} 크레인 ${cr}대가 같이 하면 약 ${hh ? hh + '시간 ' : ''}${mm}분 예상이에요.${cr > 1 ? ` (1대면 약 ${h1}시간 ${m1}분)` : ''}\n${src_} ${rec.movesPerCraneHour}무브/크레인h · ${remain}대=무브로 계산(트윈 미반영 — 20피트 트윈이 많으면 실제는 더 빨라요) · 해치커버·식사 별도`;
  };
  const _spFail = ctx?.shipSpeed?.__error ? '\n작업 속도 자료는 읽지 못했습니다.' : '';
  if (C.kind === 'early' && C.stage === 'start') {
    const g = _speedGuess(_H ? `아직 시작 전이에요. ${HEAD}` : '아직 시작 전인데,');
    if (g) return g;
    return `아직 시작 전이에요. ${_H ? HEAD : `평택분 ${total}대 남았어요.`}\n몇 대 진행되면 페이스를 보고 완료 시각을 알려드릴게요.${_spFail}`;
  }
  if (C.kind === 'early') {
    const g = _speedGuess(HEAD);
    if (g) return g;
    return `${HEAD} 조금 더 진행되면 끝날 시각을 알려드릴게요.\n완료 ${doneCount}대 · 남은 ${remain}대 — 아직 페이스를 잴 기록이 부족해요.${_spFail}`;
  }

  if (C.kind === 'none') {
    const _P = C.P;
    const why = _P.why === 'dirty'
      ? '완료 시각 기록이 고르지 않아 페이스를 못 재요.'
      : '아직 페이스를 잴 만큼 시간이 안 지났어요. 조금 더 진행되면 다시 물어봐 주세요.';
    return `${HEAD}\n${why}\n완료 ${doneCount} / 전체 ${total}`;
  }
  if (C.kind === 'ask') {
    const { EM: _EM, mvGang: _mvGang, SH: _SH, g0: _g0 } = C;
    const _KO = { day: '주간', night: '야간' };
    const k = _KO[_SH.ask], g0 = (ctx && ctx.gangPlan && ctx.gangPlan[_SH.curKind]) || _g0, alt = g0 >= 3 ? g0 - 1 : g0 + 1;
    return (
      `${HEAD} 트윈 ${_EM.twinPairs}쌍을 빼면 ${Math.min(_EM.remainMoves, remain)}무브예요. 지금은 ${g0}갱인데 ${k}도 ${g0}갱인가요? ${alt}갱인가요? 또는 계속 ${g0}갱인가요?\n` +
      `🐱 ${k} 갱 수를 알려 주시면 끝나는 시각을 바로 셀게요.\n` +
      `남은 작업: ${remain}대${_split ? ` (${_split})` : ''} · 완료 ${doneCount} / 전체 ${total}\n` +
      `무브: 트윈 ${_EM.twinPairs}쌍을 빼면 ${Math.min(_EM.remainMoves, remain)}무브 · 갱당 시간당 ${_mvGang}무브(규칙 — ${_EM.ruleRate === 30 ? '트윈이 있는 작업' : '싱글이 많은 작업'})\n` +
      (ctx && ctx.yardLine ? `${ctx.yardLine}\n` : '')
      + _basis
    ).replace(/\n$/, '');
  }
  const { P: _P, EM: _EM, mvGang: _mvGang, gangWord: _gangWord, perHour, workMin: remainMin } = C;
  const eta = new Date(C.etaMs);
  const hh = eta.getHours(), mm = eta.getMinutes();
  const ampm = hh < 12 ? '오전' : '오후';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  const etaStr = `${ampm} ${h12}시 ${String(mm).padStart(2, '0')}분`;
  const etaShort = mm === 0 ? `${h12}시` : `${h12}시 ${String(mm).padStart(2, '0')}분`;
  const rate = Math.round(perHour);

  const hPart = Math.floor(remainMin / 60), mPart = remainMin % 60;
  let durKo = hPart > 0 && mPart > 0 ? `약 ${hPart}시간 ${mPart}분`
            : hPart > 0 ? `약 ${hPart}시간` : `약 ${mPart}분`;

  let cheer = '';
  if (remain <= 10) cheer = ' 거의 다 왔어요.';
  else if (remain <= total * 0.25) cheer = ' 막바지네요, 조금만 더.';
  else if (remain >= total * 0.75) cheer = ' 차근차근 가요.';

  // 첫 줄 = 음성용 대화 문장. 이후 = 화면 상세.
  return (
    `${HEAD} 지금 페이스면 ${durKo}, ${etaShort}쯤 끝나겠네요.${cheer}\n` +
    `⏱ 예상 완료: ${etaStr}쯤\n` +
    `남은 작업: ${remain}대${_split ? ` (${_split})` : ''} · 완료 ${doneCount} / 전체 ${total}\n` +
    (_EM ? `무브: 트윈 ${_EM.twinPairs}쌍을 빼면 ${Math.min(_EM.remainMoves, remain)}무브 · ${_gangWord || `${_P.gangs}갱`} × 갱당 시간당 ${_mvGang}무브(규칙 — ${_EM.ruleRate === 30 ? '트윈이 있는 작업' : '싱글이 많은 작업'})${(_P.recent && _P.recent.perGangMoveHour > 0.5) ? ` · 최근 실측 갱당 ${_P.recent.perGangMoveHour.toFixed(1)}무브` : ''}\n` : '') +
    (ctx && ctx.yardLine ? `${ctx.yardLine}\n` : '') +
    (_P.recent ? `기준: ${recentPaceLine(_P.recent)}\n` : '') +
    `오늘 페이스: 시간당 약 ${rate}대 — ${_P.gangs}갱 기준 갱당 ${_P.perGangHour.toFixed(1)}대 (${_P.recent ? `최근 실작업 ${_P.recent.windowMin}분의 완료 ${_P.recent.n}대 ÷ 갱·시간 ${(_P.recent.n / _P.recent.perGangHour).toFixed(1)} — 쉬는 시간 뺀 것` : `완료 기록 양하+선적 ${_P.n}대 ÷ ${_P.basis === 'work' ? '작업 시작부터의 ' : ''}실작업 ${Math.floor(_P.mins / 60)}시간 ${_P.mins % 60}분 — 쉬는 시간 뺀 것${_P.basis === 'work' ? '' : ' · 작업 시각을 몰라 완료 기록 구간으로 쟀어요'}`})\n` +
    `남은 시간: ${durKo}`
    + _basis
  );
}

// ─── V7.99-16: 양하신고 점검 ───
//   "양하신고할까?" → 그날 발생한 이상 건을 신고 리스트(세관 신고) 기준으로 정리.
//   판별(데이터 기반, 추측 없음):
//     누락 = flag 'missing'(선박에 없어 완료) + 보조: 리스트에 있으나 미완료(작업 종료 시 안 내려진 것)
//     초과 = flag 'extra'(리스트에 없는데 내림) + 보조: _src==='edi'(리스트 밖)인데 완료된 것
//     바뀜 = flag 'swapped'(다른 번호가 옴)
//     리씰 = sl_orig ≠ 현재 sl (현장에서 실을 다시 단 것)
//     실오류 = auditSeals (중복·혼입·자리수)
//   allContainers는 평택분(SearchPanel _ptk 필터). 각 컨은 _comp(={at,flag,note}|null), _src, sl, sl_orig 보유.
function formatCustomsReport(parsed, allContainers, ctx) {
  const cs = allContainers || [];
  const compInfo = (c) => (c._comp && typeof c._comp === 'object') ? c._comp : (c._comp ? {} : null);
  const last4 = (c) => (c.cn || '').slice(-4) || '?';
  const onList = (c) => c._src === 'list' || c._src === 'both';  // 신고 리스트에 있음

  // 1) 누락 — 명시 flag + 보조(리스트에 있는데 미완료)
  const missingFlagged = cs.filter(c => compInfo(c)?.flag === 'missing');
  const pendingOnList = cs.filter(c => onList(c) && !c._comp);  // 작업 종료 전이면 정상, 종료 후면 누락 의심
  // 2) 초과 — 명시 flag + 보조(리스트 밖인데 완료)
  const extraFlagged = cs.filter(c => compInfo(c)?.flag === 'extra');
  const extraImplied = cs.filter(c => c._src === 'edi' && c._comp && compInfo(c)?.flag !== 'extra');
  // 3) 바뀜
  const swapped = cs.filter(c => compInfo(c)?.flag === 'swapped');
  // 4) 리씰 (원본 실번호와 현재가 다름)
  //  4.49: 리씰(현장에서 실번호가 신고와 다름 — 신고서 반영) = 실오류 판정 한 벌(utils.isSealError). 고친 기록 없는 sl ≠ sl_orig(병합 흔적)는 리씰이 아니다.
  //  5.84-01 — 리씰은 검수원이 실을 바꾼 기록만. 신고에서 글자가 빠진 것은 «실오류»로 따로 센다.
  const reseal = cs.filter(c => sealErrKind(sealCheckOf(c)) === 'field');
  const declErr = cs.filter(c => sealErrKind(sealCheckOf(c)) === 'decl');
  // 5) 실오류
  const audit = auditSeals(cs);
  const sealErrs = audit.items || [];

  // 중복 제거 헬퍼
  const uniq = (arr) => { const seen = new Set(); return arr.filter(c => { if (seen.has(c.cn)) return false; seen.add(c.cn); return true; }); };
  const missing = uniq(missingFlagged);
  const extra = uniq([...extraFlagged, ...extraImplied]);

  const totalIssues = missing.length + extra.length + swapped.length + reseal.length + declErr.length + sealErrs.length;

  // 음성용 첫 줄 (요약 한 문장)
  const sumParts = [];
  if (missing.length) sumParts.push(`누락 ${missing.length}건`);
  if (extra.length) sumParts.push(`초과 ${extra.length}건`);
  if (swapped.length) sumParts.push(`바뀜 ${swapped.length}건`);
  if (reseal.length) sumParts.push(`리씰 ${reseal.length}건`);
  if (declErr.length) sumParts.push(`실오류 ${declErr.length}건`);
  if (sealErrs.length) sumParts.push(`실번호 점검 ${sealErrs.length}건`);

  const lines = [];
  if (totalIssues === 0) {
    lines.push('이상 건 없습니다. 신고 리스트 그대로 신고하시면 돼요.');
    lines.push('📋 양하신고 점검 — 이상 없음');
    if (pendingOnList.length) {
      lines.push('', `※ 아직 완료 안 된 컨 ${pendingOnList.length}대 있어요. 작업이 끝난 게 맞다면 누락일 수 있으니 확인하세요.`);
    }
    return lines.join('\n');
  }

  lines.push(`신고 전 확인하세요. 이상 ${totalIssues}건 — ${sumParts.join(', ')}.`);
  lines.push('📋 양하신고 점검 결과');

  if (missing.length) {
    lines.push('', `🚫 누락 ${missing.length}건 (선박에 없음 / 신고 리스트에서 빼거나 사고 보고):`);
    missing.slice(0, 20).forEach((c, i) => {
      const n = compInfo(c)?.note;
      lines.push(`  ${i + 1}. ${last4(c)}  ${c.cn || ''}${n ? ' — ' + n : ''}`);
    });
  }
  if (extra.length) {
    lines.push('', `➕ 초과 ${extra.length}건 (리스트에 없는데 내려짐 / 신고에 추가):`);
    extra.slice(0, 20).forEach((c, i) => {
      const n = compInfo(c)?.note;
      lines.push(`  ${i + 1}. ${last4(c)}  ${c.cn || ''} @ ${posWordOf(c) || '위치미상'}${n ? ' — ' + n : ''}`);
    });
  }
  if (swapped.length) {
    lines.push('', `🔄 컨테이너 바뀜 ${swapped.length}건 (신고 번호와 다른 컨이 옴):`);
    swapped.slice(0, 20).forEach((c, i) => {
      const n = compInfo(c)?.note;
      lines.push(`  ${i + 1}. 실제 ${last4(c)}  ${c.cn || ''}${n ? ' (신고: ' + n + ')' : ''}`);
    });
  }
  if (declErr.length) {
    lines.push('', `🚨 실오류 ${declErr.length}건 (신고 → 온전한 번호 · 신고 정정 대상):`);
    declErr.slice(0, 20).forEach((c, i) => lines.push(`  ${i + 1}. ${c.cn || '?'}  ${sealErrText(sealCheckOf(c), c.sl)}`));
  }
  if (reseal.length) {
    lines.push('', `🔒 리씰 ${reseal.length}건 (현장에서 실번호 변경 — 신고서 실번호 반영):`);
    reseal.slice(0, 20).forEach((c, i) => {
      { const _k = sealCheckOf(c); lines.push(`  ${i + 1}. ${c.cn || '?'}  ${_k.from} → ${_k.unknown ? '끝자리 확인' : (_k.actual || c.sl)}`); }
    });
  }
  if (sealErrs.length) {
    lines.push('', `⚠ 실번호 오류 ${sealErrs.length}건 (점검 권장):`);
    sealErrs.slice(0, 20).forEach((e, i) => {
      lines.push(`  ${i + 1}. ${e.cn}  ${e.seal || ''} — ${e.reason}`);
    });
  }
  if (pendingOnList.length) {
    lines.push('', `※ 아직 완료 안 된 컨 ${pendingOnList.length}대. 작업이 끝났다면 누락 여부 확인하세요.`);
  }
  return lines.join('\n');
}

// ─── V8.00: 인수인계서 생성 ───
//   "인수인계 자료 만들어줘" → 남은 작업 + (양하 남으면)양하신고할 것 + 특이사항을 한 화면에.
//   2단계 대화: SearchPanel이 이 함수로 초안 생성 → 검수사에게 "특이사항/더 전달할 것" 되물음 →
//   답을 extraNote로 받아 다시 호출하면 메모가 합쳐진 최종본.
//   allContainers는 평택분(_ptk). 양하·선적 둘 다 _mode로 구분해 집계.
//   handoverInfo: { byInspector, voyageLabel, shipName, extraNote } (선택)
export function generateHandover(allContainers, handoverInfo = {}) {
  const cs = allContainers || [];
  const compInfo = (c) => (c._comp && typeof c._comp === 'object') ? c._comp : (c._comp ? {} : null);
  const last4 = (c) => c.cn || '?';   // 5.34: 전체 번호(이름은 종전대로)

  const disch = cs.filter(c => c._mode === 'discharge');
  const load = cs.filter(c => c._mode === 'loading');
  const dischDone = disch.filter(c => c._comp).length;
  const loadDone = load.filter(c => c._comp).length;
  const dischPend = disch.length - dischDone;
  const loadPend = load.length - loadDone;

  const lines = [];
  const now = new Date();
  const hh = now.getHours(), mm = now.getMinutes();
  const ts = `${now.getMonth() + 1}/${now.getDate()} ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;

  // 헤더
  lines.push(`📋 인수인계서  (${ts} 작성${handoverInfo.byInspector ? ' · ' + handoverInfo.byInspector : ''})`);
  if (handoverInfo.shipName || handoverInfo.voyageLabel) {
    lines.push(`선박/항차: ${handoverInfo.shipName || ''} ${handoverInfo.voyageLabel || ''}`.trim());
  }

  // 1) 남은 작업
  lines.push('', '━━ 남은 작업 ━━');
  if (disch.length) {
    lines.push(`⬇ 양하: 남은 ${dischPend}대 / 전체 ${disch.length}대 (완료 ${dischDone})`);
  }
  //  ★ 4.17 (검수사 §7.8-⑫ «자료 수집중») — 선적이 리스트뿐이고 아직 안 실은 배는 선적 잔여를 수로 내지 않는다(판정은 호출부 mir.js 가 dataReadiness.loadingCollecting 한 벌로).
  if (handoverInfo.loadCollecting) {
    lines.push('⬆ 선적: 자료 수집중 (리스트만 왔고 EDI 는 아직 · 실은 컨 없음)');
  } else if (load.length) {
    lines.push(`⬆ 선적: 남은 ${loadPend}대 / 전체 ${load.length}대 (완료 ${loadDone})`);
  }
  if (!disch.length && !load.length && !handoverInfo.loadCollecting) lines.push('작업 데이터 없음.');

  // 남은 작업 베이 분포 (어디가 남았는지 한눈에)
  const pendBays = (arr) => {
    const set = new Set();
    arr.forEach(c => { if (!c._comp && c.bay != null) { const b = parseInt(normalizeBay(c.bay), 10); if (!isNaN(b)) set.add(b); } });
    return [...set].sort((a, b) => a - b);
  };
  if (dischPend > 0) {
    const bs = pendBays(disch);
    if (bs.length) lines.push(`  · 양하 남은 베이: ${bs.join(', ')}`);
  }
  if (loadPend > 0) {
    const bs = pendBays(load);
    if (bs.length) lines.push(`  · 선적 남은 베이: ${bs.join(', ')}`);
  }

  // 2) 양하신고할 것 (양하분이 있으면) — formatCustomsReport와 같은 판별
  if (disch.length) {
    const onList = (c) => c._src === 'list' || c._src === 'both';
    const missing = disch.filter(c => compInfo(c)?.flag === 'missing');
    const extra = disch.filter(c => compInfo(c)?.flag === 'extra' || (c._src === 'edi' && c._comp));
    const swapped = disch.filter(c => compInfo(c)?.flag === 'swapped');
    const reseal = disch.filter(c => sealErrKind(sealCheckOf(c)) === 'field');   // 4.49·5.84: 양하신고와 같은 판정 한 벌
    const declErr = disch.filter(c => sealErrKind(sealCheckOf(c)) === 'decl');
    const audit = auditSeals(disch);
    const sealErrs = audit.items || [];
    const uniq = (arr) => { const s = new Set(); return arr.filter(c => { if (s.has(c.cn)) return false; s.add(c.cn); return true; }); };
    const mU = uniq(missing), eU = uniq(extra);
    const totalIssues = mU.length + eU.length + swapped.length + reseal.length + declErr.length + sealErrs.length;

    lines.push('', '━━ 양하신고 (인계 시 처리/공유) ━━');
    if (totalIssues === 0) {
      lines.push('이상 건 없음.');
    } else {
      if (mU.length) lines.push(`🚫 누락 ${mU.length}: ${mU.slice(0, 10).map(last4).join(', ')}`);
      if (eU.length) lines.push(`➕ 초과 ${eU.length}: ${eU.slice(0, 10).map(last4).join(', ')}`);
      if (swapped.length) lines.push(`🔄 바뀜 ${swapped.length}: ${swapped.slice(0, 10).map(last4).join(', ')}`);
      if (declErr.length) lines.push(`🚨 실오류 ${declErr.length}건: ${declErr.slice(0, 10).map(c => `${c.cn || '?'}(${sealErrText(sealCheckOf(c), c.sl)})`).join(', ')}`);
      if (reseal.length) lines.push(`🔒 리씰 ${reseal.length}: ${reseal.slice(0, 10).map(c => { const _k = sealCheckOf(c); return `${c.cn || '?'}(${_k.from}→${_k.unknown ? '끝자리 확인' : (_k.actual || c.sl)})`; }).join(', ')}`);
      if (sealErrs.length) lines.push(`⚠ 실번호 점검 ${sealErrs.length}: ${sealErrs.slice(0, 10).map(e => e.cn).join(', ')}`);
    }
  }

  //  5.28 건의(11·37 · 2차 11) — 이 항차 데미지 보고를 인계에 싣는다(사진 보고 색인 photoIndex type damage — 다음 조가 선측 확인·사진을 이어서 챙긴다)
  if (Array.isArray(handoverInfo.damage) && handoverInfo.damage.length) {
    const dm = handoverInfo.damage.slice().sort((a, b) => (a.ts || 0) - (b.ts || 0));
    lines.push('', '━━ 데미지 보고 ━━');
    lines.push(`📷 ${dm.length}건: ${dm.slice(0, 10).map((x) => `${String(x.cn || '') || '?'}${x.damageTypes && x.damageTypes.length ? `(${[].concat(x.damageTypes).join('·')})` : ''}`).join(', ')}${dm.length > 10 ? ' …' : ''}`);
  }

  // 3) 특이사항 — 데이터로 잡히는 것 (리퍼 온도 미입력, 위험물, XRAY 미처리 등)
  const special = [];
  const reefers = cs.filter(c => isReeferContainer(c) && !c._comp);
  //  3.25: 인계에는 «기준 없음»과 «아직 안 잼»을 둘 다 적는다 — 다음 조가 무엇을 해야 하는지 다르다.
  const _rfS = reeferTempSummary(reefers);
  const reeferNoTmp = _rfS.noBase;
  const reeferUnverified = _rfS.unverified;
  // 1.86 (검수사 확정 «머스크는 리퍼가 다수입니다. 그래서 리퍼 체크를 하지 않습니다»): rfSkip 배는 온도 경고 억제.
  //  🔴 2.40 수리 — 여기 `opts` 는 **이 함수에 없는 변수**였다(generateBriefing 의 인자를 복사해 온 흔적).
  //    옵셔널 체이닝이라도 **선언 자체가 없으면 ReferenceError** 다 — 즉 「인계 알려줘」를 물었을 때
  //    리퍼 온도 미입력이 1대라도 있으면 그 자리에서 앱이 터진다. babel 스코프 검사로 잡았다.
  //    이 함수의 인자는 handoverInfo 다. rfSkip 을 받을 자리를 그쪽으로 옮긴다.
  if (reeferNoTmp.length && !handoverInfo?.rfSkip) special.push(`냉동 기준(세팅)온도 없음 ${reeferNoTmp.length}대 — 선사 리스트 대기`);
  if (reeferUnverified.length && !handoverInfo?.rfSkip) special.push(`냉동 실물온도 미확인 ${reeferUnverified.length}대 — 재고 사진으로 올릴 것`);
  const dg = cs.filter(c => c.dg && !c._comp);
  if (dg.length) special.push(`위험물 ${dg.length}대 — 별도 취급`);
  const fr = cs.filter(c => (c.fr || c.ot) && !c._comp);
  if (fr.length) special.push(`FR/OT ${fr.length}대 — 적재 제약 주의`);
  const mk = cs.filter(c => c.mkcon && !c._comp);
  if (mk.length) special.push(`제작컨테이너 ${mk.length}대 — 컨 자체가 상품(빈 컨), 온도 없음 정상`);
  if (special.length) {
    lines.push('', '━━ 특이사항 ━━');
    special.forEach(s => lines.push(`· ${s}`));
  }

  // 4) 검수사 직접 메모 (되묻기로 받은 것)
  if (handoverInfo.extraNote && handoverInfo.extraNote.trim()) {
    lines.push('', '━━ 인계 메모 (검수사 직접 전달) ━━');
    lines.push(handoverInfo.extraNote.trim());
  }

  return lines.join('\n');
}
export function generateIntroAnswer(shipName) {
  const ship = shipName ? `지금은 ${shipName} 작업 자료로 답하고 있습니다.` : '작업 선박을 선택하면 그 자료로 답합니다.';
  return [
    `저는 탤리맨 마스터, 평택항 컨테이너 검수 도우미입니다.`,
    `${ship} (${shortVer(APP_VERSION)})`,
    '',
    '이렇게 물어보세요.',
    '  • "리퍼 몇 대" / "5번 베이" / "엑스레이 어디"',
    '  • "브리핑" / "실번호 점검" / "남은 거 몇 대"',
    '  • "입항 언제" / "지금 몇 시" / "날씨"',
  ].join('\n');
}

export function generateTimeAnswer(now, text = '') {
  const d = now instanceof Date ? now : new Date();
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  //  4.12-02: «내일 며칠이야»·«어제 무슨 요일이야» — 날짜 말이 있으면 그 날의 날짜·요일로 답한다(종전엔 말을 무시하고 오늘 시각을 말했다).
  const _dw = dateWordOf(text);
  if (_dw && _dw.off !== 0) {
    const t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + _dw.off);
    return `${koJosa(_dw.word, '은')} ${t.getMonth() + 1}월 ${t.getDate()}일 ${days[t.getDay()]}요일입니다.`;
  }
  const h24 = d.getHours();
  const ampm = h24 < 12 ? '오전' : '오후';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `지금은 ${d.getMonth() + 1}월 ${d.getDate()}일 ${days[d.getDay()]}요일, ${ampm} ${h12}시 ${d.getMinutes()}분입니다.`;
}

// ─── TallyOne 1.21: 기상 시각 (검수사 규칙 2026-08-07, 오답 1786028593439) ───
//   출근 = 작업시작 40분 전, 준비+운전 1시간 → **기상 = 작업시작 2시간 전**(정시 내림).
//   기준 작업시작은 ① 그 선박 일정(planDate 시작)이 아직 미래면 그것,
//   ② 이미 지났거나 없으면 다음 근무조 시작(주간 08시 / 야간 19시).
//   ⚠ 새벽엔 주간·야간을 앱이 알 수 없다 → 주간 기준으로 답하고 야간 기준을 한 줄 덧붙인다.
export const WAKE_LEAD_H = 2;          // 작업시작 − 2시간 = 기상
export const SHIFT_DAY_H = 8;          // 주간 근무 시작
export const SHIFT_NIGHT_H = 19;       // 야간 교대 시작

function _planStartDate(planDate) {
  const m = String(planDate || '').match(/(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/);
  if (!m) return null;
  return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], 0, 0);
}
function _wakeFrom(start) {
  const w = new Date(start.getTime() - WAKE_LEAD_H * 3600 * 1000);
  w.setMinutes(0, 0, 0);   // 정시 내림 — "06시에 일어나셔야 합니다"
  return w;
}
const _hLabel = (d) => `${String(d.getHours()).padStart(2, '0')}시`;   // 검수사 표기: 08시·06시

export function generateWakeAnswer(info = {}, now) {
  const d = now instanceof Date ? now : new Date();
  const ship = info.vslFull || info.vsl || '';
  const shipLabel = ship ? `${ship}는` : '이 배는';

  // ① 선박 일정이 미래면 그 시각이 기준 (예: 13시 시작 → 11시 기상 / 21시 시작 → 19시 기상)
  //   TallyOne 1.22: 도선 일정(planSrc='pilot')이면 입항 시각이 아니라 **작업개시**(입항+부두별 소요)를 쓴다.
  const planStart = planWorkStart(info).start || _planStartDate(info.planDate);
  if (planStart && planStart.getTime() - d.getTime() > WAKE_LEAD_H * 3600 * 1000) {
    const w = _wakeFrom(planStart);
    return `${shipLabel} ${_hLabel(planStart)} 작업시작이니 ${_hLabel(w)}에 일어나셔야 합니다. 알람을 켜드릴까요?`;
  }

  // ② 일정이 지났거나 없으면 다음 근무조 기준
  const dayStart = new Date(d); dayStart.setHours(SHIFT_DAY_H, 0, 0, 0);
  if (dayStart.getTime() - d.getTime() <= WAKE_LEAD_H * 3600 * 1000) dayStart.setDate(dayStart.getDate() + 1);
  const nightStart = new Date(d); nightStart.setHours(SHIFT_NIGHT_H, 0, 0, 0);
  if (nightStart.getTime() - d.getTime() <= WAKE_LEAD_H * 3600 * 1000) nightStart.setDate(nightStart.getDate() + 1);

  const dayWake = _wakeFrom(dayStart), nightWake = _wakeFrom(nightStart);
  const H = d.getHours();
  // 주간이 먼저 오면 주간을 본문으로 — 21시 이후·새벽 질문이 여기 해당(다음은 아침 8시).
  const dayFirst = dayStart.getTime() <= nightStart.getTime();
  const main = dayFirst
    ? `${shipLabel} ${_hLabel(dayStart)} 작업시작이니 ${_hLabel(dayWake)}에 일어나셔야 합니다. 알람을 켜드릴까요?`
    : `${shipLabel} ${_hLabel(nightStart)} 작업시작이니 ${_hLabel(nightWake)}에 일어나셔야 합니다. 알람을 켜드릴까요?`;
  // 새벽·심야엔 주간/야간을 앱이 가릴 수 없다 → 반대 조도 한 줄로.
  const ambiguous = (H >= 21 || H < 6);
  if (!ambiguous) return main;
  return dayFirst
    ? `${main}\n야간 근무시면 ${_hLabel(nightStart)} 교대라 ${_hLabel(nightWake)} 기상입니다.`
    : `${main}\n주간 근무시면 ${_hLabel(dayStart)} 작업시작이라 ${_hLabel(dayWake)} 기상입니다.`;
}

// ─── TallyOne 1.22: 도선 → 작업개시 (검수사 확정 2026-08-07: PCTC 90분 · PNCT 120분) ───
//   ⚠ 도선 시각은 입항 시각이다. 그 시각에 작업을 시작할 수 없다 — 접안·갱웨이·크레인 세팅이 남는다.
export function generatePilotAnswer(info = {}, pf = null) {
  const ship = info.vslFull || info.vsl || '이 배';
  const pier = info.pier || getPierFromBerth(info.berth) || '';
  // 1.40-01: 도선 **입항 원본** 시각은 예보에서 가져온다(planDate 앞자리는 이미 작업시작이라
  //   거기서 역산하면 안 된다). pf 가 없으면 arr 도 없고, 아래에서 '예보 없음'으로 답한다.
  const w = planWorkStart(info, pier, pf?.nextArr);
  const fmt = (d) => d ? `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : '';
  const hm = (d) => d ? `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : '';
  const row = (pf?.rows || []).find(r => r.dir === '입항');
  const lines = [];

  if (!w.arr) {
    return `${ship} — 도선 예보가 아직 없습니다.\n도선사협회 예보가 올라오면 입항 시각에 부두별 소요(PCTC 1시간 30분 · PNCT 2시간)를 더해 작업개시 예정을 알려 드립니다.`;
  }
  const lead = w.leadMin, leadTxt = lead % 60 === 0 ? `${lead / 60}시간` : `${Math.floor(lead / 60)}시간 ${lead % 60}분`;
  if (w.basis === 'pilot') {
    lines.push(`⚓ ${ship} — 도선 입항 ${fmt(w.arr)}${row?.side ? ` · ${row.side}` : ''}${row?.berth || info.berth ? ` · ${row?.berth || info.berth}` : ''}`);
    // 1.40-01: 소요는 실제 차이(작업시작 − 도선입항)다. 0 이하면 문구를 만들지 않는다.
    lines.push(lead > 0
      ? `🛠 작업개시 예정 ${hm(w.start)} — ${pier || '부두 미상'}은 접안 후 ${leadTxt} 걸립니다.`
      : `🛠 작업개시 예정 ${hm(w.start)}`);
    lines.push(`⚠ ${hm(w.arr)}은 도선(입항) 시각입니다. 그 시각에 작업을 시작할 수는 없습니다.`);
  } else {
    lines.push(`🛠 ${ship} — 작업 예정 ${fmt(w.start)}${info.berth ? ` · ${info.berth}` : ''}`);
    lines.push('(도선 예보가 아니라 신고·배정 일정 기준입니다.)');
  }
  if (pf?.nextDep) lines.push(`⚓ 출항 예정 ${String(pf.nextDep).slice(5)}`);
  return lines.join('\n');
}

// ─── V7.93: 트윈 작업 무게 점검 (사용자 도메인: 합계 55톤 초과 = 싱글 권유) ───
//   불균형 기준(TWIN_DIFF_WARN_KG)은 임시 10톤 — 크레인 실제 기준 확정 시 이 상수만 변경.
//   짝 규칙은 twin.js getBayPairs(pairsMap)를 주입받음 — 트윈 작업 화면과 동일 규칙 보장.
//   ★ 4.08-02 (검수사 2026-10-07 «무게가 55톤을 초과하면 싱글 작업을 권유 하되 들수 있으면 트윈작업을 합니다» ·
//     «강제 싱글 전환은 안됩니다» · «경보알림만으로 충분 합니다»): 55톤 초과는 **경보와 싱글 권유 문구**일 뿐 완료를 막지 않는다.
//     장비가 이미 트윈을 든 뒤에 잠겨 있으면 싱글 두 번으로 기록해야 하고, 완료 시각이 어긋나고 무브수·시간 계산도 틀어진다
//     (STSE 2677E 실측 — 트윈 후보 79쌍 중 실제로 든 60쌍 가운데 32쌍이 15초 안에 «싱글 두 번»으로 기록됐다).
//     경보 단계 — 50톤 이하 정상 · 50~55톤 «주의(한계 근처)» · 55톤 초과 «싱글 권유». 모두 경보뿐이다.
//     ★ 5.11 (검수사 2026-11-18 «기본적으로 장비들은 50톤을 기준으로 트윈과 싱글을 정합니다. 하지만 기사의 능력에 따라 55톤까지도 처리 할수 있습니다»):
//       50~55톤도 «싱글 권유(55톤까지 트윈 가능)» 로 말한다. 상수·이동수 셈(55톤 초과만 싱글 두 무브)은 그대로 — 기사가 들 수 있는 선이 55톤이다.
export const TWIN_MAX_TOTAL_KG = 55000;
export const TWIN_CAUTION_TOTAL_KG = 50000;   // 4.08-02: 이 수를 넘고 55톤 이하면 «주의» — 싱글 한 대 한도 근처
//   ★ 4.08-02 — **트윈 판정에 쓰는 무게 한 벌.** 갱이 드는 것은 컨테이너 총중량(화물+자중)이다. EDI(BAPLIE MEA+WT)가 총중량이고,
//     리스트 무게는 순중량(SIT·EAS·WDG)·B/L 합계(SITC `Weight`)가 섞여 있다(STSE 2677E 498대 중 EDI 총중량과 같은 값은 20대뿐 — 순중량 381대 ·
//     B/L 합계 81대). «무게는 리스트가 기준»(1.23)은 화면에 보이는 무게의 규칙이라 그대로 두고, 트윈 판정만 총중량(`wtEdi`)을 먼저 본다.
//     `wtEdi` 가 없는 컨(EDI 에 없는 리스트 전용 컨 · 콘앱이 넘긴 컨)은 종전대로 `wt` 를 쓴다.
export function twinWtOf(c) {
  if (!c) return 0;
  const e = parseInt(c.wtEdi, 10) || 0;
  if (e > 0) return e;
  return parseInt(c.wt, 10) || 0;
}
// V7.93-02: 무게차 한계는 부두별 (사용자 확정) — 동방아이포트(PNCT) 14톤, 평택컨테이너터미널(PCTC) 20톤.
//   차이 초과 = 수평이 안 맞으니 싱글 작업을 권하는 경보다(4.08-02 — 막지 않는다. 들 수 있으면 트윈). 부두 미상이면 보수적으로 14톤.
export const TWIN_DIFF_LIMITS = { PNCT: 14000, PCTC: 20000 };
export function twinDiffLimit(pier) {
  return TWIN_DIFF_LIMITS[String(pier || '').toUpperCase().trim()] || 14000;
}

function is20ft(c) {
  return sizeLenKnown({ iso: c.iso }) === '20';   // 4.88: 규격 길이 한 벌(자리 판정 — 규격만)
}

// 20ft 컨테이너들을 트윈 쌍으로 묶기 — 홀수 베이 + pairsMap 짝꿍 베이 + 같은 row/tier/모드
export function buildTwinPairs(containers, pairsMap) {
  const c20 = containers.filter(c => is20ft(c) && c.bay && c.row && c.tier);
  const byPos = new Map();
  c20.forEach(c => byPos.set(`${c._mode}|${parseInt(c.bay, 10)}|${c.row}|${c.tier}`, c));
  const used = new Set();
  const out = [];
  c20.forEach(a => {
    if (used.has(a.cn)) return;
    const b1 = parseInt(a.bay, 10);
    if (!Number.isFinite(b1) || b1 % 2 === 0) return;
    const pb = pairsMap?.[String(b1)];
    if (!pb) return;
    const b = byPos.get(`${a._mode}|${parseInt(pb, 10)}|${a.row}|${a.tier}`);
    if (!b || used.has(b.cn) || b.cn === a.cn) return;
    used.add(a.cn); used.add(b.cn);
    out.push([a, b]);
  });
  return out;
}

// 쌍 분석: ok(heavy=50~55톤 주의 포함) / over(55톤 초과·싱글 권유) / diff(차이 큼·수평 주의) / noWt(무게 미상)
export function analyzeTwinPairs(pairs, diffLimitKg = 14000) {
  const r = { ok: [], over: [], diff: [], noWt: [] };
  for (const [a, b] of pairs) {
    const wa = twinWtOf(a), wb = twinWtOf(b);   // 4.08-02: 총중량 먼저
    if (!wa || !wb) { r.noWt.push({ a, b, wa, wb }); continue; }
    const total = wa + wb, diff = Math.abs(wa - wb);
    if (total > TWIN_MAX_TOTAL_KG) r.over.push({ a, b, wa, wb, total, diff });
    else if (diff > diffLimitKg) r.diff.push({ a, b, wa, wb, total, diff });
    else r.ok.push({ a, b, wa, wb, total, diff, heavy: total > TWIN_CAUTION_TOTAL_KG });
  }
  return r;
}

const t1 = (kg) => (kg / 1000).toFixed(1).replace(/\.0$/, '');
const pairPos = (p) => `${fmtPos(p.a)} ↔ ${fmtPos(p.b)}`;
const pairCn = (p) => `${p.a.cn || '?'}·${p.b.cn || '?'}`;

export function generateTwinCheckAnswer(parsed, containers, pairsMap, pier = '') {
  // 베이 지정: "20번 베이 트윈" — 짝수로 물어도 양옆 홀수 쌍 포함 (N-1·N·N+1)
  let pool = containers;
  let scope = '전체';
  if (parsed.bay) {
    const n = parseInt(parsed.bay, 10);
    pool = containers.filter(c => Math.abs(parseInt(c.bay, 10) - n) <= 1);
    scope = `${n}번 베이`;
  }
  const pairs = buildTwinPairs(pool, pairsMap);
  if (!pairs.length) return `${scope} 트윈 쌍이 없습니다. (단독 베이이거나 같은 열·단의 20피트 짝이 없음)`;
  const limit = twinDiffLimit(pier);
  const pierLabel = TWIN_DIFF_LIMITS[String(pier || '').toUpperCase().trim()] ? String(pier).toUpperCase() : '부두 미상·보수 기준';
  const r = analyzeTwinPairs(pairs, limit);
  const bad = r.over.length + r.diff.length;
  const lines = [];
  // 첫 줄 = 음성용 한 문장 — 4.08-02: «불가»가 아니라 «싱글 권유»(들 수 있으면 트윈) — 검수사 2026-10-07
  if (bad) lines.push(`${scope} 트윈 경보 ${bad}쌍 — ${[r.over.length ? '총중량(EDI) 합계 55톤 초과' : null, r.diff.length ? '총중량(EDI) 무게차 초과' : null].filter(Boolean).join('·')}. 싱글 작업을 권합니다. 들 수 있으면 트윈으로 하십시오.`);
  else if (r.noWt.length && !r.ok.length) lines.push(`${scope} 트윈 ${pairs.length}쌍 — 무게 정보가 없어 판단 불가.`);
  else lines.push(`${scope} 트윈 ${pairs.length}쌍 모두 가능합니다.`);
  if (r.over.length) {
    lines.push('', `⚠ 총중량(EDI) 합계 55톤 초과 — 싱글 작업 권유 (들 수 있으면 트윈):`);
    r.over.forEach(p => lines.push(`  • ${pairPos(p)} — 합계 ${t1(p.total)}톤 (${t1(p.wa)}+${t1(p.wb)}) ${pairCn(p)}`));
  }
  if (r.diff.length) {
    lines.push('', `⚠ 총중량(EDI) 무게차 초과 (${pierLabel} 한계 ${t1(limit)}톤↑) — 수평 주의, 싱글 작업 권유:`);
    r.diff.forEach(p => lines.push(`  • ${pairPos(p)} — 차이 ${t1(p.diff)}톤 (${t1(p.wa)}/${t1(p.wb)}) ${pairCn(p)}`));
  }
  if (r.noWt.length) {
    lines.push('', `❓ 무게 미상 ${r.noWt.length}쌍 — EDI 무게 확인 필요:`);
    r.noWt.slice(0, 6).forEach(p => lines.push(`  • ${pairPos(p)} ${pairCn(p)}`));
  }
  if (r.ok.length) {
    const maxOk = Math.max(...r.ok.map(p => p.total));
    const nHeavy = r.ok.filter(p => p.heavy).length;
    lines.push('', `✅ 가능 ${r.ok.length}쌍 (최대 합계 ${t1(maxOk)}톤)${nHeavy ? ` — 이 중 합계 50~55톤 ${nHeavy}쌍은 싱글 권유(55톤까지 트윈 가능)입니다` : ''}`);   // ★ 5.11 — 50톤이 장비 기준(검수사 2026-11-18)
  }
  return lines.join('\n');
}


// TallyOne 2.41: 미르 — 선박 연락처(이메일). RTDB shipContacts/{code} = { onboard:[{email,name,last}], contacts:[{email,name,last}] }.
//   검수사 원문 «우리는 선박에 자료를 주고 확답을 받아야 합니다»(본선 일항사와 메일로 컨펌) ·
//   «수석이 PCSZ 이메일이 뭐지 물으면 답만 해주면 됩니다»(미르는 답만 — 발송·확답 추적은 범위 밖) ·
//   «어떤이유로든 연관이 있으니까 그 주소가 있을것이니까»(본선 아닌 연락처도 버리지 않는다).
//   ⛔ 모르면 모른다 — 주소를 지어내지 않는다(일항사에게 보내는 주소라 틀리면 남의 배로 간다).
export function generateContactAnswer(entry, shipLabel, onboardOnly = false) {
  const label = shipLabel || '그 배';
  const onboard = Array.isArray(entry?.onboard) ? entry.onboard.filter((x) => x && x.email) : [];
  const contacts = Array.isArray(entry?.contacts) ? entry.contacts.filter((x) => x && x.email) : [];
  const fmt = (x) => `  • ${x.email}${x.name ? ` (${x.name})` : ''}${x.last ? ` — 최근 ${x.last}` : ''}`;
  if (!entry || (!onboard.length && !contacts.length)) {
    return `${label} 연락처를 아직 모릅니다 — 수집기가 메일에서 확인하는 대로 답해 드리겠습니다.`;
  }
  if (onboardOnly) {
    if (!onboard.length) return `${label} 본선 주소는 아직 모릅니다. ("${label} 이메일"이라고 물으면 다른 연락처는 있는지 확인해 드립니다)`;
    return [`📧 ${label} 본선`, ...onboard.map(fmt)].join('\n');
  }
  const L = [];
  if (onboard.length) L.push(`📧 ${label} 본선`, ...onboard.map(fmt));
  if (contacts.length) { if (L.length) L.push(''); L.push(`✉ ${label} 관련 연락처`, ...contacts.map(fmt)); }
  return L.join('\n');
}

// V8.60: 맛집 돌림판 안내 답변 — 첫 줄은 음성으로 읽힌다.
export function generateFoodAnswer(slot) {
  const label = { breakfast: '아침', lunch: '점심', dinner: '저녁', night: '야식', any: '식사' }[slot] || '식사';
  return `🎰 ${label} 뭐 먹을지 돌림판으로 정해 드릴게요!\n\n음성이면 잠시 후 돌림판이 자동으로 열립니다. 아래 버튼으로 바로 돌릴 수도 있어요.\n(홈 화면 🍽 맛집 메뉴에서 식당 추가·별점도 가능합니다.)`;
}


//  ★ 2.59-01: 방법(how) 답 한 벌 — 본체(_localAnswerCore)와 통합검색(홈)이 같은 것을 부른다.
//    검수사 실측 «천정에 구멍이 뚫렸다고 하는데 어떻게 처리해야 하지» — 홈은 how 배선이 없어
//    답 없이 카드 100+대만 쏟아졌다(화법 규칙 3 위반). 실무 지식(원장) → 기능 방법(매뉴얼) 순.
export function answerHowCore(parsed) {
  const raw = parsed._raw || '';
  let h = null;
  try { h = mirKnowledge(raw); } catch (e) { console.warn('[2.58] 실무지식(방법) 실패:', e); }
  //  ★ 2.60-01 (클로드 주관 시험 실측): 상황 서술(«문이 안 잠겨 있는데 어떻게»)에 원장이 없으면
  //    기능 색인이 아무 낱말로 가로채 오답을 냈다(«문» → 화면 밝기, «크레인» → 장비 번호,
  //    «남는데» → 이름 고르기 — 30문 시험에서 색인 오답 다수). 상황 서술 + 원장 침묵이면 색인으로
  //    흘리지 않고 null 로 고백까지 흘려보낸다 — 고백은 mir_unanswered 로 신고돼 가르침의 관에 잡힌다.
  //    기능 질문(«양하확인 어떻게 해»)은 상황 서술 어미가 없어 색인이 종전대로 답한다.
  //    앱·화면 상황(«화면이 어두운데»)은 색인이 정답이라 예외 — 앱 낱말이 있으면 색인을 살린다.
  const _situ = /(?:는데|은데|인데)\s/.test(raw)
    && !/화면|버튼|앱|글씨|글자|소리|카메라|로그인|배너|메뉴|입력|검색|카드/.test(raw);
  if (!h && !_situ) { try { h = generateHowToAnswer(raw, parsed); } catch (e) { console.warn('[2.58] 기능방법 실패:', e); } }
  return h;
}

export function generateLocalAnswer(parsed, results, allContainers, ctx = null) {
  // ★ 2.55: **완료가 오는 길이 화면마다 다르다.** 통합검색(SearchPanel)의 컨에는 `_comp` 가 붙어 오는데,
  //   항차 화면(VoyagePage)의 `containers` 에는 없고 완료는 `ctx.compMap` 으로 **따로** 온다.
  //   2.52-01 은 이 구멍을 `mirEyes` 에서만 메웠다 — `nlSearch` 안에는 `compMap` 참조가 **0건**이라,
  //   검수사가 실제로 쓰는 양하 탭에서 진행·잔여·페이스가 전부 «완료 0» 으로 나왔다
  //   (실측 STSE 2665E — 앱에 116대가 찍혀 있는데 «완료 0대 / 남은 449대» 라고 답했다).
  //   ⇒ **여기서 한 번만** 입혀 내린다. 그러면 formatProgress·generateBriefing·formatEta 가 같은 값을 본다.
  const _cm = ctx && ctx.compMap;
  if (_cm && Array.isArray(allContainers) && allContainers.length && !allContainers.some((c) => c && c._comp)) {
    const _wear = (c) => (c && !c._comp && _cm[c.cn] ? { ...c, _comp: _cm[c.cn] } : c);
    allContainers = allContainers.map(_wear);
    if (Array.isArray(results)) results = results.map(_wear);
  }
  let out = _localAnswerCore(parsed, results, allContainers, ctx);
  //  ★ 3.6 — 온전한 컨번호(영문4+숫자7)를 물었는데 못 찾았으면 **검산으로 오타를 짚는다.**
  //    화면(SearchPanel)과 같은 말을 해야 한다 — 판정이 두 벌이면 반드시 갈린다.
  //    막지 않는다. 규칙을 안 지킨 번호도 드물게 오므로 «다시 보시라»까지만 한다.
  try {
    if ((!results || results.length === 0) && typeof out === 'string') {
      const _q = String((parsed && (parsed._raw0 || parsed._raw)) || '').toUpperCase().replace(/[\s-]/g, '');
      const _m = _q.match(/[A-Z]{4}\d{7}/);
      if (_m && isoCheckDigit(_m[0]) === false) {
        const _fix = isoFixLastDigit(_m[0]);
        out += `\n\n⚠ 그 번호는 검산(ISO 6346)이 안 맞아요 — 한 글자 잘못 치신 것일 수 있어요.`
          + (_fix ? ` 마지막 자리가 ${_fix.slice(-1)} 이면 맞습니다 — ${_fix}` : '')
          + `\n실물이 그 번호가 맞으면 리스트에 없는 컨(초과분)일 수 있어요.`;
      }
    }
  } catch (e) { /* 검산은 곁다리다 — 답을 막지 않는다 */ }
  //  ★ 3.0 미르 자체 학습 — 내보내는 문 하나에서 «알아들었나»를 보고, 못 알아들은 말은 기억·기록하고,
  //    이어진 말이 답을 얻으면 앞말을 배운다(mirLearn.mirObserve). 배우면 답 끝에 한 줄 붙인다.
  try {
    const _q0 = (parsed && (parsed._raw0 || parsed._raw)) || '';
    let _understood = !!(parsed && (parsed.mirHello || parsed.deviceCmd || parsed.asking || hasAnyCondition(parsed)));
    //  ★ 3.7-06 (검수사 정정 2026-09-04) — **잡담이 받은 말은 못 알아들은 말이 아니다.**
    //    종전엔 여기서 조회 조건만 보고 «못 알아들었다»고 적었다. 그래서 미르가 화면에는 멀쩡히 답을 내놓고도
    //    (mirSmallTalk 은 이 함수 바깥 mirCore.entry ③-C 에서 답한다) 뒤로는 miss 로 기록했고,
    //    3분 안에 이어진 말과 엮여 **엉뚱한 자동 별칭**을 만들었다.
    //    실측 260903 — «점심 먹었어»(제 끼니를 묻는 말)가 miss 로 적히고 다음 말 «점심 먹으러 가자»(맛집 돌림판)와
    //    짝지어져 사전에 굳었다. 검수사 «이건 명백한 오류 입니다 … 순수하게 미르에게 묻는것입니다».
    //    잡담 판정은 mirChat 한 벌을 그대로 부른다 — 두 벌로 만들면 반드시 갈린다(규범 §4-4).
    //    ⚠ 그런데 **항차 화면은 잡담을 아예 안 불렀다**(SearchPanel·VoyagePage 에 mirSmallTalk 참조 0건 — 감사 실측).
    //      검수사가 «점심 먹었어»를 물은 자리가 바로 거기다(miss 기록의 route = #/voyage/NSDC_2608N/discharge).
    //      그래서 그 자리에서는 **답이 아예 없었고**, 그 무응답이 다음 말과 엮여 엉뚱한 별칭이 굳었다.
    //      ⇒ 잡담 답을 여기서 실어 준다 — 네 화면(홈·항차 둘·콘앱)이 **한 벌로** 같은 말을 한다.
    //      업무 질문은 mirSmallTalk 의 WORK 게이트가 물러서므로 조회를 가로채지 않는다.
    //      ⚠ 답을 캐시하지 않는다 — 캐시하면 호칭이 바뀌어도 옛 이름으로 부르고(검수원 교대), 되묻기 3분 창도 얼어붙는다(감사 실측).
    //        같은 질문에 같은 문장이 나오는 것은 mirChat 이 **질문으로 대본을 고르는** 방식으로 푼다(낭독 키가 «질문+답 길이»다).
    let _st = null;
    if (!_understood) { try { _st = mirSmallTalk(_q0) || null; } catch (e) { /* 잡담이 막혀도 결산 기록은 계속된다 */ } }
    if (_st) { _understood = true; if (!out) out = _st; }
    const _missed = !_understood || /못 배웠습니다/.test(String(out || ''));
    const _note = mirObserve(_q0, _missed, { who: (ctx && (ctx.who || ctx.inspector)) || '', mode: (ctx && ctx.mode) || '', voyageKey: (ctx && (ctx.voyageKey || (ctx.info && ctx.info.key))) || '', smallTalk: !!_st });
    if (_note && typeof out === 'string') out = out + '\n' + _note;
    else if (_note && !out) out = _note;
  } catch (e) { console.warn('[3.0 미르 학습] 관찰 실패', e); }
  if (!out || typeof out !== 'string') return out;
  //  위치를 묻는 갈래에서만 본다 — 대수·온도 질문에까지 붙이면 잔소리가 된다.
  const asksPos = !!(parsed && (parsed.posQuery || parsed.digits || parsed.listQuery || parsed.bayDistQuery));
  if (!asksPos) return out;
  const all = allContainers || [];
  //  화물은 있는데 **한 대도** 자리를 모른다 = 적부도(EDI)가 아직 안 왔다.
  //  (한두 대만 비는 것은 다른 사정이므로 여기서 말하지 않는다.)
  if (!all.length || all.some((c) => c && (c.pos || c.bay))) return out;
  return out + '\n\n⚠ 양하 EDI(적부도)가 아직 안 와서 **선내 위치를 모릅니다.**\n   지금 보이는 목록은 양하 리스트 것이고, EDI 가 도착하면 위치가 저절로 채워집니다.';
}
