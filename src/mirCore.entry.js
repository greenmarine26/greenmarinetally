// 미르 한 벌 — 검수앱 엔진에 콘 지식을 얹어 콘앱에도 상주시키는 번들 진입점
/* ★ ConeOne 2.13 / 미르 이식 1단계 (검수사 확정 2026-08-29)
     *«검수앱 미르에게 콘앱지식을 이식한후에 미르를 콘앱에 상주 시키는 방법이 좋다고 생각합니다.
       어차피 둘다 한곳에 있는 데이터를 사용할테니까요»*
     *«다만 어떤앱에서 질문을 받았느냐는것이 관건이죠?
       검수앱에서 브리핑해줘 하면 검수자료를 콘앱에서 브리핑해줘 하면 콘앱 자료를»*

   ── 왜 이 파일이 필요한가
   미르 엔진(`nlSearch.js`)은 질문을 **알아듣기는 하는데 답을 고르지는 않는다.**
   답을 고르는 판단이 검수앱 화면(`GlobalSearchPage` 79분기)에 흩어져 있어서,
   화면이 없는 콘앱은 그 판단을 통째로 쓸 수 없었다.
   실측 — «MCSC 콘 작업 브리핑 해줘» → `briefingQuery=true` 로 알아듣고도 답은 (없음).
          `generateBriefing` 을 직접 부르면 답은 멀쩡히 나온다. 끊긴 것은 **배선**이다.
   → 그 배선을 화면에서 **엔진 쪽으로 내린다**. 그것이 `answerOne()` 이다.

   ── 판정 두 벌 금지
   콘앱의 옛 `coneQaAnswer` 는 폴백으로만 남는다(번들 미로드 시). 정본은 `coneKnowledge.js` 한 벌이다.
   ★ 3.41 / 2.48 — 2단계 완성: 검수앱 세 화면·떠 있는 미르·콘앱이 전부 `src/mir.js`([mirAnswer] 절) 의 `answerOne()` 을 부른다.

   ── 크기
   ⛔ `export * from utils.js` 로 싸면 **xlsx 엑셀 라이브러리 1,219KB** 가 딸려온다(실측).
     미르와 아무 상관 없다. 그래서 **쓰는 것만 골라 내보낸다.** 633KB → gzip 160KB.
     (지금 콘앱이 이미 받고 있는 카고플랜 번들이 1,781KB다.) */

import { parseNaturalQuery, applyNLFilter, generateLocalAnswer, generateBriefing } from './nlSearch.js';
import { mirKnowledge } from './data/mirKnowledge.js';
import { mirTone, mirSmallTalk } from './mir.js';
/* ★ 2.17 — 미르 목소리. 검수사 *«콘앱의 미르는 말을 못합니다. 검수앱의 미르 목소리도 이쁜데»*
     ⛔ 새로 만들지 않는다 — 새로 만들면 **목소리가 달라진다.** 검수앱과 같은 voice.js 한 벌을 싣는다.
     (ko-KR · pitch 1.08 — «살짝 높여 덜 무뚝뚝하게» 가 그 파일에 적힌 뜻이다.) */
import { speak, stopSpeak } from './voice.js';
/* ★ 2.19 — 화면 밝기 4단계·소리. 검수사 *«미르는 화면 밝기도 4단계로 조절도 할줄 압니다»*
     ⛔ 새로 만들지 않는다 — 검수앱과 **같은 runDeviceCmd 한 벌**을 쓴다(단계·문구가 갈리면 안 된다). */
import { runDeviceCmd } from './utils.js';
import { coneAnswer, coneBriefing, isConeQuery, CONE_QA_HELP } from './coneKnowledge.js';
import { parseViewCommand, pickVoyageKey } from './planCommand.js';
import { withDeckPos } from './rzorPlan.js';   // 2.61-01: RZOR 선내위치 «C_8_21» — 콘앱 미르도 검수앱과 같은 좌표(rzorPlan 은 import 가 없어 번들이 가볍다)

/* 2.87-02: parseViewCommand 는 src/planCommand.js 한 벌로 옮겼다 — 검수앱 화면들과 같은 판정을 쓰기 위해서다.
   콘앱 번들은 여기서 그대로 다시 내보낸다(부르는 이름은 그대로). */

/** 콘앱 행 → 미르가 읽는 컨테이너 모양. 콘앱은 `reefer/temp`, 엔진은 `rf/tmp` 를 본다. */
export function toMirContainers(rows, mode, plan) {
  const out = (rows || []).map((c) => {
    const o = Object.assign({}, c);
    if (o.rf == null && c.reefer != null) o.rf = c.reefer ? 1 : 0;
    if (o.tmp == null && c.temp != null) o.tmp = c.temp;
    if (!o._mode && mode) o._mode = mode;
    return o;
  });
  return plan ? withDeckPos(out, plan) : out;   // 2.61-01: 덱플랜(stowagePlan)을 주면 «덱_줄_칸» 좌표(deckPos)를 붙인다 — 미르 posOf 가 먼저 읽는다
}

/**
 * 질문 하나에 답한다. **어느 앱에서 물었는지가 답을 가른다.**
 *   ctx = { app:'cone'|'tally', containers, cone:{rows,dischRows,stowRows},
 *           mode, modeLabel, pier, opts, ... 나머지는 엔진 ctx 로 그대로 흘러간다 }
 * 답을 못 내면 null.
 *
 * ★ 3.41 / 2.48 — **2단계 완성.** 답 고르기는 `src/mir.js`([mirAnswer] 절) 한 벌로 옮겼다. 검수앱 세 화면·떠 있는 미르가
 *   같은 함수를 부르므로 «어디서 물어도 같은 답»이다(검수사 «미르를 하나로 만들고 싶습니다»). 이 파일은 콘앱 번들 진입점으로만 남는다.
 */
export { answerOne, answerOneRaw } from './mir.js';
export { etaExtrasOf } from './mir.js';   // 5.49 «언제 끝나» 무브·야드 재료(연막검사가 잰다)
export { askMir, askMirModel, getMirConfig, isWeakAnswer, mirLeftover, MIR_CATALOG } from './mir.js';   // 3.42 판 B: 콘앱도 같은 모델 창구(공용 키·문지기)
export { mirBusyNow, mirDeferredPending, mirIsDeferred, _mirDeferReset, MIR_DEFER_TEXT, MIR_BUSY_FREE_PER_HOUR } from './mir.js';   // 4.38: 작업 중 사담 미루기 — 콘앱도 같은 판정(연막검사도 이 번들로 잰다)
export { flattenVoyages, isChatCandidate, expectedWorkTimeOf, answerDischargeAccuracy } from './mir.js';   // 4.39-01: «작업 분석» 연막검사가 화면과 같은 병합 행·같은 예상 시간 계산으로 잰다
export { mirThreadResolve, mirThreadCommit, mirThreadAlive, _mirThreadReset } from './mir.js';   // 3.68 / 2.57 [mirThread]: 답 뒤 한 마디·응/아니/끝맺음 — 콘앱도 같은 대화 층
export { shipPickChips, shipPickCodes, isShipAskText, pickShipCtx, workingShipCtx } from './mir.js';   // 4.35-02: 배 이름을 못 떠올릴 때 일하는 배·곧 시작할 배 단추 · 4.37-01: pickShipCtx(엔진이 이미 부르는 배 고르기 — 연막검사가 같은 판정을 본다)
export { answerYard, setMirYard, readMirYard, YARD_SPEAK, workPauseOf, anxiousReasons, angryReasons, isUpcomingWork, pauseTargetsOf, mirDoneUpWhy } from './mir.js';   // 4.42-02: pauseTargetsOf·mirDoneUpWhy — 화난 배들에 멈춤 알림 · 기쁨 이유에 배 이름(연막검사가 같은 함수를 잰다)   // 3.69-01: 중단 보고 한 벌(연막·콘앱)   // 3.69 / 2.58 [mirYard]: 야드 상황 — 콘앱은 mirAsk 가 yard_status 를 GET 해 ctx.yard 로 넣는다

// 콘앱이 부르는 이름
export { parseNaturalQuery, applyNLFilter, generateLocalAnswer, generateBriefing };
export { parseViewCommand, pickVoyageKey };
export { narrowCalls } from './utils.js';   // 5.85-05: 같은 배 두 기항 좁히기 — 콘앱 mirShipFirst 도 같은 판정
export { coneAnswer, coneBriefing, isConeQuery, CONE_QA_HELP };
export { mirKnowledge, mirTone, mirSmallTalk };
export { speak, stopSpeak, runDeviceCmd };
export { prevPortNotice, notePrevPortFleet } from './prevPort.js';   // 5.81 / ConeOne 3.15: 늦는 배 알림 — 콘앱도 검수앱과 같은 판정·글 한 벌
export { appCountsOf, scheduleOf, schedPartsOf, pilotLineOf, pierBerthOf, shipCountOf } from './home/homeCore.js';   // 5.82 / ConeOne 3.16: 일정 글·도선 글·대수 — 검수앱 홈과 한 벌
export { lookPortMis } from './portMisMatch.js';
export { getSkin, applySkin, SKINS } from './skin.js';   // 5.00 / ConeOne 3.00: 화면 고르기 — 미르 밝기 명령(runDeviceCmd)이 콘앱에서도 같은 안으로 간다
export { mirMoodNow, currentMirMood, noteMirAsk, noteMirOpen, mirMoodEvent, subscribeMirMood, MIR_MOODS } from './mir.js';
export { isReeferContainer, isFullReefer, isEmptyReefer, isoPickOog } from './utils.js';   // 4.15-01 / ConeOne 2.67: 콘앱 행의 리퍼 판정도 검수앱 utils 한 벌(cone.html coneIsReefer — 정규식 사본 없음)
export { ptkDischargeUnitsOf, applyDischargeUnits, isMadeUnitCn, shiftSetForUnitsOf } from './utils.js';   // 4.48-04: shiftSetForUnitsOf — 평택 양하분에서 빼는 시프팅 집합(본선 잔류 예보 제외) 한 벌   // 4.20 / ConeOne 2.70: 평택 양하분 한 벌(세관 목록 + 추가분)·제작컨 판정 — 콘앱 미르 «양하 몇 대» 가 검수앱과 같은 집합(cone.html mirAsk)
export { shipCodeInQuery, knownShipCodes } from './utils.js';   // 4.18-01 / ConeOne 2.69: 질문 속 다른 배(정확·오타·옛 코드)를 콘앱이 검수앱과 같은 판정으로 가린다(cone.html mirShipFirst)
export { isWorkingNow, isPyeongtaekPort } from './utils.js';   // 4.06 / 2.62: 콘앱이 «일하는 배» 를 검수앱과 같은 판정으로 골라 화남 자료를 받는다(utils 에서 이름 하나만 — 엑셀 라이브러리는 딸려오지 않는다)   // 3.56 / 2.52   // 4.39-01: isPyeongtaekPort — 작업 분석 연막이 콘앱 평택분(EDI POD·POL)을 cone.html 처럼 가린다
export { sealFormatAnomalies, ediSealMapOf } from './utils.js';
export { sizeLenOf, sizeLenKnown } from './tallyReport.js';   // 4.88 / ConeOne 2.78: 규격 길이 한 벌 — 콘앱 행의 20·40(cone.html coneSize)이 검수앱과 같은 판정
export { sealPredictOf, isBayTidyAsk } from './nlSearch.js';   // 4.39-02: 미르가 말하는 예상 실오류(자릿수 부족·컨번호 같은 씰) — 연막검사가 같은 함수를 잰다   // 4.39-02: 예상 실오류 판정(주의 박스·미르 한 벌) — 연막검사가 같은 함수를 잰다
export { termProgressOf, workTotalsOf } from './nlSearch.js';   // 5.49-03 · 5.77-01: 남은 대수 = 선석배정(없으면 앱) − 터미널 완료 — 연막검사가 같은 함수를 잰다
export { shiftEtaOf, termGangsOf } from './nlSearch.js';   // 5.49-03 근무별 갱 수 — 연막검사가 같은 함수를 잰다
export { parseGangPlan, gangPlanOf, _gangPlanReset } from './mir.js';
export { mirPhotoHtml, mirHeroHtml, mirHeroSrc, mirPoseNo, mirPhotoKey, ensureMirPhotoCss, MIR_PHOTO_KEYS, MIR_POSES, MIR_PHOTO_CSS } from './components/mirPhotoArt.js';   // 4.07 / 2.63: 실사 미르 한 벌(얼굴 스프라이트·전신 자세·몸짓 CSS — React·이미지 파일을 import 하지 않는 순수 문자열). 3.57~4.06 의 그림 인형(mirFaceArt)은 걷었다 — 콘앱 얼굴도 같은 규칙으로 움직인다
export { gangStateOf, bayReportOf, bayTidyText, tidyBayAnswer, termHoldOpenAt, termOpenedCover, withRecordPositions } from './gangState.js';   // 4.81: 미르 «N번 베이 정리해줘» 판정 한 벌 — 연막검사가 같은 함수를 잰다(콘앱은 answerOne 이 안에서 부른다)
export { shownInfoLite } from './portMisCore.js';   // 5.69: 콘앱 본선 현황 표도 지난 기항 선석을 안 보인다(판정 한 벌)
export { termBoardOf, termBoardHtml, ensureTermBoardCss } from './termBoard.js';   // 4.03 / 2.61: 터미널 본선 현황 표 — 수석 실시간 보드와 콘앱 실시간 화면이 같은 값·같은 모양(검수사 2026-10-04)
export { foldVoyage } from './voyageFold.js';   // 5.82 검수앱 구독과 같은 항차 손질(SDK 없음)
