// ============================================================
// PrintableCargoPlanV2 — M6.81 Universal 알고리즘 정확 포팅 (M6.86.8)
// ============================================================
// M6.86.5~M6.86.7 회귀 (globalRowRange 페이지 통일, STD baseline 폐기 등) 폐기.
// M6.81 Python 검증 알고리즘 (cargoPlanCore.js) 그대로 사용.
//
// 보존: 검수앱 고유 마크 (OOG/오픈탑='OT', Empty='E', Reefer 빈='RE'), POD 컬러
// 미통합 (다음 패치 예정): 선사별 별첨, 화물 종류별 별첨, 선적 모드 POD 컬러 매핑
// ============================================================
import { KeyX } from './KeyX.jsx';   // 5.64: 막힌 키자리 그림 한 벌
import React, { useMemo, useRef, useState, useEffect, useLayoutEffect } from 'react';
import { sizeLenKnown } from '../tallyReport.js';   // 4.88: 규격 길이 한 벌
import { ymdKST } from '../meToday.js';   // 4.88: 화면·인쇄·파일 이름 날짜는 KST 한 벌
import { usePinchZoom } from '../usePinchZoom.js';   // 4.80: 핀치 확대 한 벌
import { createPortal } from 'react-dom';
import { getShipBayDictData } from '../shipStructure.js';
import { extractShipMetaFromVoyage } from '../shipMatrixBuilder.js';
import { enrichBayDef } from '../bayDictAutoEnrich.js';
import { shiftWordOf, crewSegments, crewSegmentAt, isUserOwnedBayDict, podFeStyle, isPtk as _isPtkOne, isPredShift, isKeepShift, keepOnboardOf } from '../utils.js';   // TallyOne 1.11-01: 정본 판정 단일 소스   // 3.60-19 (다수결 V1 · 진단 M1): 평택분 판정은 utils.isPtk 한 벌 — 3.14 «EDI 가 통과화물이라 하면 리스트 등재라도 평택 아님»(DJCF 0151S 24대: 종전 62 ↔ 화면 38)
import { WorkerPrintDialog, WorkerHeadMark, installClonePrint } from '../workerPrint.jsx';   // 4.32: 머리줄 «# ___ , 이름» + 인쇄 직전 짝 이름 질문 + 한 장 더
import CargoDuoPills from './CargoDuoPills.jsx';   // 콘앱 첫 화면(양하|선적) 전환 단추 — duo 를 받을 때만 그린다
import { sizeLenOf } from '../tallyReport.js';   // ★ 일괄수리(2026-11-10): 규격 길이 한 벌
import { fitLegendBoxes } from '../fitLegend.js';   // 3.7-05: 별첨이 넘치면 브라우저가 재서 글자를 줄인다
import { podBgOf, podCodeLen, isReeferContainer, isFlatRackContainer, getContainerColorKey, buildContainerColorMap, isPyeongtaekPort, hatchSegCols, legendItemsOf, normPortCode, legendCargoCatOf, isEmptyReefer, emptySplitLabel, isAlphaOpenTopIso } from '../utils.js';   // 4.15-01: 별첨 화물 종류·엠티 구분 한 벌 · 2.98-14: 커버 막대 경계
import {
  autoPairBays,
  generatePdfBays,
  autoPageLayout,
  buildPosMap,
  computeBayRenderData,
  STANDARD_DECK,
  STANDARD_HOLD,
  cargoPlanMetrics,   // 2.90: 칸 글자 크기 한 벌
  legendFontFor,       // 3.7-05: 별첨 글자 크기 — 표 줄 수로 정한다
  legendTwoCols,       // 3.7-05: 줄이 많으면 상자를 두 칸으로 — 높이 요구가 «합»이 아니라 «큰 쪽»이 된다
  CPV2_PAGE_W_PRINT,   // 3.7: 인쇄 폭 — 코드가 종이에서 몇 pt 로 찍히는지 재는 데 쓴다
  widenBayDefForDrawing,   // 5.24 넓혀 그리기 한 벌
} from '../cargoPlanCore.js';

// ------------------------------------------------------------
// 검수앱 마크 규칙 (M6.91.5 사용자 확정):
//   - 일반 Full = 'F', Empty = 'E'
//   - 리퍼 Full = 'RF', Empty = 'RE'   ← 2.38-01 검수사 «RE RF»
//     그림 칸에서만 슬래시를 뺀다. 슬래시는 풀/엠티를 가르려고 있던 것인데
//     이제 «칠했나»가 그 일을 한다 — 검수사 «엠티이니 색이 없으나 풀로 오해 안함».
//     세 글자가 두 글자가 되면서 좁은 배(MCSC 한 줄 12칸 = 칸 17px)에서도 글자를 키울 수 있다.
//     ⚠ 리스트·서류 표기는 R/F·R/E·R/D 그대로다(2026-08-04 확정, utils.js 2226행).
//   - 특수화물은 **전부 두 글자** (검수사 확정 2026-09-01): DG · RF/RE · FR · TK · OT
//   - 양하/선적 동일 마크. 색만 다름 (양하=선사별, 선적=POD별).
//   - PTK = 컬러 배경 + 글자. 통과 = 회색 + 빈(일반) / 글자(특수).

// V8.88: 20피트 판정 — iso 앞자리(2x=20ft), 없으면 베이 홀수 폴백. 2.38부터 엠티 e/E 분기용.
function _is20ft(c) {
  const iso = String(c.iso || '').trim();
  if (iso) return sizeLenKnown({ iso }) === '20';   // 4.88: 규격 길이 한 벌(종전 첫 글자 2 — «DC20» 을 40 으로)
  const b = parseInt(c.bay, 10);
  return Number.isFinite(b) ? (b % 2 === 1) : false;
}



// 2.38-01 검수사 확정 — **글자는 언제나 진한 검정, 색은 «칠»이 혼자 말한다.**
//   «기존 특수화물에 고유색이 있지 않았나요?» → 있었는데 목적지/선사 색이 덮고 있었다.
//   «그러면 일반 풀만 하늘색으로 칠하면 될듯합니다» · «엠티든 풀이든 특수화물이든 글자색은 진한 검정».
//   그래서 칠에는 **연한 색**만 쓴다 — 진한 색(DG #b71c1c 같은) 위에서는 검정 글자가 안 읽힌다.
//   값은 별첨2 범례(Legend 의 cargoColors)의 bg 와 **같은 것**을 쓴다. 두 곳이 갈라지면 범례가 거짓말이 된다.
export const SPECIAL_FILL = {
  // 2.38-01 흑백 인쇄 대비 — 색조는 그대로 두고 **회색값만 190으로 맞췄다**.
  //   검수사 «흑백프린터로 인쇄하면 어떻게 나오느냐가 문제입니다. 구분이 되나 안되나».
  //   실측(Rec.601): 종전 값은 205~228에 몰려 흰 칸(255)과 27~50밖에 안 벌어졌고,
  //   특히 TK 연주황은 차이 27이라 흑백에서 «칠했나»가 안 보였다.
  //   흑백에서 색끼리 구분하는 건 어차피 불가능하다(여섯 색이 한 줄에 몰린다) —
  //   종류는 글자(DG·TK·FR·A·RF)가 말하므로 흑백에서도 안 잃는다.
  //   그래서 흑백이 지킬 것은 하나, «칠했나 안 칠했나 = 풀이냐 엠티냐»뿐이고
  //   여섯 칠을 모두 회색 190에 맞춰 흰 칸과 65만큼 벌렸다.
  'DG': '#ffa1aa',   // 위험물 = 빨강 계열
  'RF': '#75dbe8',   // 리퍼 풀 = 청록 계열
  'FR': '#9fd3a1',   // 플랫랙 = 초록 계열
  'OT': '#d8aae0',   // 오픈탑/OOG = 보라 계열 (2.98-10: 키를 'A'→'OT' 로. cell.mark 로 조회하므로 글자와 같아야 한다)
  'TK': '#ffb445',   // 탱크 = 주황 계열
};
//  ★ 3.7-02 — **붙이는 것은 «엠티일 때 E» 하나뿐이다.**
//    검수사 *«FR표기는 자체가 풀입니다. 그런데 FRF라고 보입니다.»*
//    3.7 은 넷 다 F·E 를 붙여 `FRF`·`DGF` 처럼 **당연한 것을 덧붙여** 읽기만 어지럽혔다.
//    선적 EDI 실측 — DG 400대 **전부 적(100%)** · FR 17 · OT(oog) 71 · TK 77.
//    ⇒ 규칙: 이 넷은 **글자만으로 풀**이고, 엠티일 때만 뒤에 `E` 를 붙인다(`FR` / `FRE`).
//    덤으로 흔한 경우가 두 글자로 돌아가 글자를 줄일 일도 없어진다 — 세 글자(`FRE`)일 때만 2/3 로 줄인다.
const FE_MARKS = new Set(['DG', 'FR', 'OT', 'TK']);
//  ★ 5.15 (검수사 2026-11-19) — 선적 PLAN «간단히» 칸.
//    검수원들 «기능은 좋은데 카스피 플랜보다 눈에 안 들어온다». 칸 하나에 글자·목적지·테두리가 겹쳐 무늬처럼 보였다.
//    검수사 확정 — 큰 글자 = 포트(목적지) · 특수화물은 포트에 첨자(«특수화물은 포트에 첨자를 더합니다», RIZHAO 리퍼 = Rᴿ)
//    · 풀 = 진한 칠 · 엠티 = 옅은 칠 · 40피트 = 사선 · 흑백은 진한 회색/옅은 회색.
//    색은 목적지 바탕색(POD_BG)의 색상만 따서 진하게/옅게 다시 칠한다(옅은 POD_BG 를 그대로 쓰면 빈 칸과 구분이 안 된다).
function _hexHsl(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(String(hex || '').trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
  if (d < 1e-6) return null;
  let h;
  if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
  return { h: Math.round(((h * 60) + 360) % 360), l };
}
//  같은 색 계열(청도·홍콩·연운항 = 청록)도 POD_BG 의 밝기 차이를 그대로 옮겨 서로 갈린다 — 밝은 바탕일수록 칠도 밝게.
export function podFillOf(podBg, isFull) {
  const c = _hexHsl(podBg);
  if (!c) return isFull ? 'hsl(215, 18%, 38%)' : 'hsl(215, 18%, 82%)';
  const t = Math.max(0, Math.min(1, (c.l - 0.72) / 0.22));   // POD_BG 밝기 0.72~0.94 → 0~1
  return isFull ? `hsl(${c.h}, 72%, ${Math.round(22 + t * 18)}%)` : `hsl(${c.h}, 68%, ${Math.round(70 + t * 14)}%)`;
}
//  첨자 — 특수화물 종류만. 리퍼는 풀/엠티 모두 R(칠이 풀/엠티를 말한다).
const POD_SUP = { RF: 'R', RE: 'R', DG: 'DG', FR: 'FR', OT: 'OT', TK: 'TK' };
//  ★ 3.7-01 목적지 코드 글자 크기 — 검수사 *«삼각형 있던 부분에 포트가 붙어야 하는데 화물 표기랑
//    붙어있어 헷갈립니다»* · *«포트 표기가 화물표기 보다 작아야 합니다.»*
//    3.7 은 «짧을수록 크게»라며 한 자를 0.95 배로 키웠는데, 그러면 ① 화물 표기와 크기가 거의 같아
//    한 덩어리로 읽히고(«DGF»+«D» → «DGFD») ② 코드 글자 상자가 **가운데 표기자의 세로 띠를 2.5px 파고든다**.
//    실측(ATPR 칸 28.4×21.1px · 표기자 대문자 높이 6.9px, 세로 띠 7.1~14.0px) —
//      0.95 배 ⛔ 2.5px 겹침 · 0.85 ⛔ 1.5 · 0.75 ⛔ 0.5 · **0.62 여유 0.8px** · 0.55 여유 1.5px.
//    ⇒ 검수사가 처음 보고 «세자표기가 확실하니»라고 한 그 크기(0.62 · 인쇄 4.5pt)로 되돌린다.
//    자릿수와 무관하게 한 크기다 — 코드는 «구석 표식»이지 표기자와 나란한 글이 아니다.
//  3.7-02: 0.62 → **0.70**. 종이 실측(ATPR 칸 7.79×5.84mm) — 0.62 는 대문자 높이 1.13mm 로
//    카스피 글자(1.68mm)보다 한참 작아 «사라진건지 안보입니다»(검수사). 0.70 이면 1.28mm 이고
//    글자 상자 아래끝 1.87mm 가 표기자 대문자 띠(1.88mm)에 **딱 안 닿는 최대치**다. 그 위는 겹친다.
const POD_CODE_SCALE = { 1: 0.70, 2: 0.70, 3: 0.70 };
const PLAIN_FULL_BG = '#7dd3fc';   // 일반 풀 = 하늘색
const MARK_FG = '#000';            // 글자는 전부 진한 검정 (검수사 확정)

function getMarkV2(c, pod, mode) {
  // M6.94.34: _inList(리스트=평택)는 선적 모드에서만. 양하는 pod 평택만 인정.
  //   (양하에서 _inList 인정 시 타항 양하분 PHDVO 등이 평택으로 잘못 조회됨)
  const ptk = _isPtkOne(c, mode);   // 3.60-19: 한 벌(통과화물 제외)

  const isEmpty = c.fe === 'E';

  // 특수화물 종류 우선 판정 (PTK든 통과든 같은 글자)
  let specialLetter = null;
  if (c.dg) specialLetter = 'DG';   // 2.38 (검수사): DG는 D가 아니라 DG 2글자
  else if (isReeferContainer(c)) specialLetter = isEmpty ? 'RE' : 'RF';   // 2.38-01: 그림은 RE·RF (리스트는 R/E·R/F 유지)
  else if (isFlatRackContainer(c)) specialLetter = 'FR';   // 3.43-03 (검수사 «SWTD 카고플랜에서 FR을 OT로 오류 표기»): ASC 로 들어온 FR 은 fr 없이 oog 만 있어 아래 OT 가지로 떨어졌다 — FR 판정 한 벌(utils)
  else if (c.tk) specialLetter = 'TK';   // 2.38 (검수사): 탱크도 TK 2글자
  else if (c.ot || c.oog || isAlphaOpenTopIso(c.iso)) specialLetter = 'OT';   // 4.52: EDI 만 있는 V코드·20HT·40HT·25OT 도 OT 표식(utils 한 벌) · 2.98-10 (검수사): «OT를 A로 표기하는데 OT로» · «특수화물은 두글자 표기입니다»

  // ★ 2.79-03 (검수사 확정 2026-08-28) — **통과화물은 글자를 안 쓴다. 회색 자리만 남긴다.**
  //   원문 둘을 같이 읽어야 뜻이 맞는다:
//     «타지역화물도 보여줘야 합니다. 선적시 빈곳을 찾기 위해서» → 자리(회색)는 그대로 둔다.
//     «전부 지운다 — 평택분만 그린다»                          → 남의 짐이 무엇인지는 안 그린다.
  //   즉 통과화물은 «차 있다»만 말하면 된다. 종전엔 DG·RF·FR·TK·A 글자를 그대로 찍어
  //   **평택분이 0 인 베이가 남의 위험물·리퍼 글자로 가득 찼다**(실측 MCSC 633N 카고플랜 —
  //   21칸 중 작업은 7칸인데 나머지 14칸이 DG·RF 로 덮여 있었다).
  if (!ptk) return '';
  // PTK: 특수면 특수글자, 일반이면 F / 엠티는 e(20ft)·E(40·45ft)
  //   2.38 검수사 확정: 동그라미(ⓐ 모양)를 없앴다 — «그냥 소문자 e로 40피트는 그냥 E로».
  //   E·F 오독은 이제 «칠했나 아닌가»가 막는다(풀=색 채움·엠티=글자만).
  return specialLetter || (isEmpty ? (_is20ft(c) ? 'e' : 'E') : 'F');
}

// ------------------------------------------------------------
// CSS (M6.81 HTML 그대로 — 셀 18×13px, tier-row 13px, cell-empty visibility:hidden)
// M6.94.0: export하여 매트릭스 빌더에서도 BayBoxV2와 함께 재사용 (베이플랜 시뮬레이션)
// ------------------------------------------------------------
export const CARGO_V2_CSS = `
.cpv2-overlay { position: fixed; inset: 0; z-index: 50; background: #475569; overflow: auto; padding: 8px; -webkit-overflow-scrolling: touch; }
.cpv2-page { width: 285mm; min-width: 1200px; height: 195mm; background: white; padding: 4mm; box-sizing: border-box; display: flex; flex-direction: column; font-family: Helvetica, Arial, sans-serif; color: #000; box-shadow: 0 0 8px rgba(0,0,0,0.3); margin: 0 auto; }
.cpv2-page-header { border-bottom: 1px solid #000; padding-bottom: 4px; margin-bottom: 6px; display: flex; justify-content: space-between; align-items: baseline; font-size: 10px; }
/*  5.15-02 — 제목을 **종이 정가운데**에. 검수사 2026-11-19 «양하와 선적을 표기 하는 문자가 중앙에 있지 않고 좌측으로 조금 기울었습니다».
    종전 flex 는 양옆 글 길이(왼쪽 VOY NO 짧음 · 오른쪽 선적 대수·사전·DATE 김)의 남는 폭 가운데에 제목을 둬서 왼쪽으로 밀렸다.
    양옆 칸을 같은 몫으로 출발시키면 제목이 가운데에 선다. */
.cpv2-page-header.cpv2-page-header > .col:first-child { flex: 1 1 0; min-width: min-content; }
.cpv2-page-header.cpv2-page-header > .title-center { flex: 0 0 auto; }
.cpv2-page-header .cpv2-head-right { flex: 1 1 0; min-width: max-content; padding-left: 16px; display: flex; justify-content: flex-end; align-items: baseline; }
.cpv2-page-header .cpv2-head-right > .col.col { white-space: nowrap; flex: 0 0 auto; }
/*  ↑ 평소엔 양옆이 같은 몫(1 1 0)이라 제목이 종이 정가운데. 쉬프팅·긴급·수화물로 오른쪽 글이 길면 오른쪽은 한 줄 그대로(max-content)
      자리를 더 가져가고 짧은 왼쪽 칸이 내준다(왼쪽도 제 글 폭 밑으로는 안 준다 — 줄어들면 제목에 닿았다 · 왼쪽 칸 좌우 여백 16px 만큼 오른쪽에도 16px) — 제목은 그만큼만 비켜서고 머리줄은 한 줄(3.7-03 «두줄 또는 세줄» 막음). 감사 실측으로 격자안 폐기. */
.cpv2-page-header .title-center { font-size: 14px; font-weight: bold; flex: 1 1 auto; text-align: center; white-space: nowrap; }   /* 2.91-01: 검수사 «PLAN 4자가 밑줄로 내려와 한줄을 차지함» — 줄바꿈 금지 */
.cpv2-page-header .col { padding: 0 8px; font-size: 9px; min-width: 0; }   /* 2.91-01: 제목이 먼저 자리를 잡게 옆 칸이 줄어든다 */
.cpv2-page-rows { display: flex; flex-direction: column; flex: 1 1 0; gap: 3px; min-height: 0; }
.cpv2-page-footer { flex: 0 0 auto; margin-top: 3px; padding-top: 2px; border-top: 0.5px solid #999; font-size: 7.5px; line-height: 1.25; color: #555; text-align: center; }
.cpv2-page-row { display: flex; flex-direction: row; flex: 1 1 0; gap: 3px; min-height: 0; }
.cpv2-bay-box { flex: 1 1 0; min-width: 95px; border: 1px solid #000; display: flex; flex-direction: column; background: white; overflow: hidden; }
.cpv2-single-box .cpv2-single-half { flex: 1 1 0; display: flex; flex-direction: column; }
.cpv2-single-box .cpv2-empty-half { flex: 1 1 0; }
.cpv2-bay-section { flex: 1 1 0; display: flex; flex-direction: column; padding: 2px 2px; min-height: 0; position: relative; }
.cpv2-trio-divider { border-top: 0.5px solid #999; }
.cpv2-bay-title-row { position: relative; width: 100%; text-align: center; font-weight: bold; font-size: clamp(10px, 0.85vw, 13px); padding: 0 4px; margin-bottom: 1px; box-sizing: border-box; flex-shrink: 0; }
/*  ★ 3.7-03 — 베이 번호는 **상자 정중앙**이다(검수사 «베이 넘버가 베이 마다 정 중앙에 위치 하여야 하는데 왼쪽으로 조금 치우쳐 있습니다»).
    종전 padding 0 50px 0 4px 는 오른쪽만 50px 이라 가운데가 (50-4)/2 = 23px 왼쪽으로 밀렸다.
    50px 은 오른쪽 대수 표시 자리를 비우려던 것인데, 그 표시는 position:absolute 라 애초에 흐름을 안 쓴다. */
.cpv2-bay-title { display: inline-block; }
.cpv2-bay-count { position: absolute; right: 4px; top: 1px; color: #555; font-size: clamp(8px, 0.65vw, 10px); font-weight: normal; white-space: nowrap; }
.cpv2-bay-content { display: flex; flex-direction: column; flex: 1 1 0; min-height: 0; width: 100%; justify-content: flex-start; }
/*  ★ 3.7 — 칸이 **늘어나지 않는다**(검수사 «가로폭이 줄면 세로폭도 줄어야 그림이 항상 같아 집니다»).
    종전엔 tier-row 가 flex:1 1 0 이라 남는 세로를 단 수로 나눠 가져 **무조건 페이지를 꽉 채웠다** —
    그래서 배마다 칸이 벽돌(ATPR 1:0.65)이 됐다 기둥(MCSC 1:1.87)이 됐다 했다.
    카스피는 칸 높이를 먼저 정하고 남는 자리를 그냥 비운다(MCAT 도면 왼쪽 아래가 비어 있다).
    실측 카스피 — 머스크 8.8×6.6pt(1:0.75) · 태창급 8.8×7.1(1:0.81) · TMPZ 22.7×8.9(1:0.39).
    그 중 가장 촘촘한 1:0.75 를 상한으로 잡는다. 자리가 모자라면 종전처럼 줄어들고(넘치지 않는다),
    남으면 그만큼 비워 둔다 — 남는 세로는 베이 상자 아래쪽 한 곳에 모인다. */
.cpv2-deck-area { flex: 1 1 0; display: flex; flex-direction: column; width: 100%; min-height: 0; }
.cpv2-hold-area { flex: 1 1 0; display: flex; flex-direction: column; width: 100%; min-height: 0; }
.cpv2-grid-row-wrap { display: flex; flex-direction: row; align-items: stretch; gap: 2px; flex: 1 1 0; min-height: 0; }
.cpv2-grid { display: flex; flex-direction: column; align-items: stretch; gap: 0; flex: 1 1 0; min-width: 0; }
.cpv2-tier-row { display: flex; gap: 0; flex: 1 1 0; min-height: 0; max-height: var(--cph, 999px); justify-content: center; --mk: calc(var(--mf, 9.6px) * 1.05); }   /* 2.91-02: 칸 모서리 표식(★◆▲)은 **한 크기**로 — 종전 1.15·0.95·0.95 로 제각각이라 «크기가 제 각각»으로 보였다(검수사) */   /* 2.90-03: 칸이 고정 폭이라 남는 폭은 줄을 가운데로 민다 */   /* 2.90: --mf 는 .cpv2-page 가 셀 폭으로 내려준다(var() 폴백 9.6px 유지) */
/* 2.38-03 «--mf» = 칸 마크 글자 크기의 단일 소스. **9.6px 고정**(원래 8px 의 1.2배).
   ⛔ 이 CSS 는 JS 템플릿 문자열 안이다 — 주석에도 백틱을 쓰지 마라(문자열이 끊겨 빌드가 죽는다, 실측 2026-08-25).

   ⛔ clamp(vw) 를 뺀 이유 — 2026-08-25 인쇄본 실측.
      종전 값은 clamp(7.2px, 0.66vw, 9.6px) 였는데 인쇄 뷰포트에서 **최솟값 7.2px 로 떨어졌다**
      (검수사가 보내 준 PDF 실측: 대문자 5.40pt = 7.2px). 즉 내가 시안으로 보여 준 9.6px 과 실제 인쇄가 달랐다.
      칸 폭은 .cpv2-page 의 min-width:1200px 로 정해져 뷰포트와 무관한데 글자만 vw 를 따라가 어긋난 것이다.
      고정값이 맞다. 최악 배 MCSC(가로 12칸·세로 13단 → 칸 17.0×15.7px)에서 가장 넓은 두 글자 DG 가
      14.4px, 글자 높이 11.0px 라 여유 있게 들어간다.

   ⛔ 칸 글자 크기를 여기서 갈라 쓰면 안 되는 이유 — 같은 날 잡은 다른 사고.
      칸 규칙 .cpv2-tier-row .cpv2-cell 과 e 규칙 .cpv2-cell.cpv2-mark-e 는 **명시도가 (0,2,0)로 같다.**
      그래서 나중에 선언된 e 규칙이 칸의 크기를 통째로 덮었고, 거기 쓴 1.1em 은
      «칸 글자의 1.1배»가 아니라 **부모(.cpv2-tier-row, font-size 미지정 → 기본 16px)의 1.1배**로 잡혀
      17.6px 로 나갔다. 인쇄본 실측 대문자 5.40pt 대 소문자 e 13.20pt = 2.4배.
      검수사가 «알파벳이 각자 폰트가 틀리게 보입니다» · «대문자가 소문자보다 작게 보입니다» 라고 한 것이
      전부 이 한 줄 때문이었다. em 은 폰트 크기를 정할 때 **자기 부모**를 본다. */
.cpv2-tier-row.cpv2-invisible-row { display: none; }
.cpv2-tier-row .cpv2-cell { flex: 0 0 var(--cpw, auto); width: var(--cpw, auto); min-width: 0; min-height: 0; border: 0.5px solid #555; box-sizing: border-box; background: #fff; font-size: var(--mf, 9.6px);   /* 2.38-02 마크 전부 1.2배 — 값은 .cpv2-tier-row 의 --mf 한 곳에서만 정한다(폴백은 같은 값) */ display: flex; align-items: center; justify-content: center; line-height: 1; font-weight: bold; color: #000; position: relative; overflow: hidden; }
.cpv2-tier-row .cpv2-cell-empty { flex: 0 0 var(--cpw, auto); width: var(--cpw, auto); min-width: 0; min-height: 0; visibility: hidden; }
.cpv2-row-labels { display: flex; flex: 0 0 auto; justify-content: center; font-size: calc(var(--mf, 9.6px) * 1.05)   /* 2.90-05: 칸 폭에 맞춘다 — 칸보다 라벨이 크면 겹친다 */; color: #444; gap: 0; margin: 1px 0; margin-right: 12px; }
.cpv2-row-labels > span { flex: 0 0 var(--cpw, auto); width: var(--cpw, auto); min-width: 0; text-align: center; line-height: 1.2; }   /* 2.90-03: 칸과 같은 고정 폭 — 라벨이 칸 위에 정확히 선다 */
/* ★ 5.15 — 로우 표기 줄은 높이를 못 박고(--rlb), 데크·홀드 영역은 그 높이를 «기본 몫»으로 먼저 받는다.
   그래야 남는 높이가 단 수(몫)대로만 나뉘어 데크 칸과 홀드 칸 높이가 같다. 3.36 까지는 두 몫이 늘 같아(maxSide) 드러나지 않았는데,
   5.15 에서 데크 5 : 홀드 4 처럼 몫이 갈리자 «로우 표기 한 줄»을 나눠 내는 몫이 달라 데크 칸이 홀드 칸보다 낮아졌다(STSE 시뮬 10.5 vs 11.7px). */
.cpv2-bay-content { --rlb: calc(var(--mf, 9.6px) * 1.26 + 2px); }
.cpv2-row-labels { height: calc(var(--rlb) - 2px); box-sizing: border-box; overflow: hidden; align-items: center; }
/* M6.94.19: XRAY는 ★ 별표만 표시, 배경은 선사 색 그대로 (연노랑 강제 제거) */
.cpv2-cell.cpv2-xray::after { content: '★'; position: absolute; bottom: 0; right: 0;   /* 3.7: 오른쪽 위는 목적지 3자 자리라 아래로 내렸다(◆ 좌상 · ▲ 좌하 · ★ 우하) */ line-height: 1;   /* 2.91-02: 칸 안으로 — top:-1px 로 내밀어 두면 overflow:hidden 에 잘리고, 행 높이가 소수라 칸마다 잘리는 양이 달라 «자리마다 크기가 달라» 보였다(검수사) */ font-size: var(--mk);   /* 2.91-02: 표식 한 크기 */ color: #dc2626; font-weight: bold; pointer-events: none; text-shadow: 0 0 1px #fff, 0 0 1px #fff, 0 0 1px #fff; }
/* V8.98: 쉬프팅(재적부) = 좌상단 파란 ◆ (XRAY ★는 우상단 — 동시 표기 가능) */
/* ★ 3.7: 목적지 3자 — 오른쪽 위 구석. 굵기 없이 크기로만 가운데 글자와 층을 가른다(검수사 «폰트를 굵게 하지 말아 주세요 겹쳐보입니다»). */
.cpv2-cell.cpv2-mark3 { font-size: calc(var(--mf, 9.6px) * 0.667); }   /* 3.7: 특수화물 세 글자(DGF·DGE…) — 세 글자 × 2/3 = 두 글자 폭 그대로 */
.cpv2-cell .cpv2-pod-1,
.cpv2-cell .cpv2-pod-2,
.cpv2-cell .cpv2-pod-3 { font-size: calc(var(--mf, 9.6px) * 0.70); }   /* 3.7-02: 자릿수와 무관하게 한 크기 — 겹치지 않는 최대치 */
/*  3.7-02: 세 글자 칸(FRE·OTE·TKE·DGE)은 표기자 자체가 0.667 로 줄어 있다.
    코드가 그보다 커지면 검수사 규칙 «포트 표기가 화물표기 보다 작아야 합니다»를 어기므로 같이 줄인다. */
.cpv2-cell.cpv2-mark3 .cpv2-pod { font-size: calc(var(--mf, 9.6px) * 0.55); }
.cpv2-cell .cpv2-pod { position: absolute; top: 0; right: 0.5px; line-height: 1.05; font-weight: normal; font-style: normal; color: #000; letter-spacing: -0.2px; pointer-events: none; }   /* 3.7-02: 흰 후광을 뺐다 — 4.5pt 글자에 3겹 후광을 씌우니 획이 먹혀 «사라진 것처럼» 보였다(검수사). 색도 진한 검정으로. */
/*  ★ 3.27 — **표기자를 왼쪽으로 비켜 세워 목적지 글자와 가로로 가른다**(검수사 확정 2026-09-08 «1안»).
    종전에는 표기자가 칸 «가운데», 코드가 «오른쪽 위» 라 칸이 좁아지면 둘이 한 덩어리로 읽혔다 —
    검수사 3.7-01 «삼각형 있던 부분에 포트가 붙어야 하는데 화물 표기랑 붙어있어 헷갈립니다».
    실측 여유가 ATPR 한 척만 +0.02px 이고 STSE 2669E −4.16 · SWBT 2614N −3.34 로,
    지금 작업 중인 배가 전부 붙어 있었다(3.7-02 의 배율 0.70 은 ATPR 한 척으로 정한 값이다).
    ⇒ **표기자만** 왼쪽으로 옮긴다. 코드 자리(오른쪽 위)는 한 글자도 안 건드린다 —
      그래야 ★ X-RAY(오른쪽 아래)와의 관계가 지금 그대로 남아 퇴행이 없다.
      실측 SWBT 2614N — 표기자 0~5.18px · 코드 8.93~11.95px 로 **3.75px 이 빈다.**
    **코드는 0.70em 그대로**이고 표기자만 한 글자 칸에서 1em 그대로·두 글자 칸에서 0.78em 이다 —
    어느 경우에도 코드가 더 작아 검수사 «포트 표기가 화물표기 보다 작아야 합니다»(3.7-02)를 지킨다.
    ⚠ 두 글자 표기(DG·RF·RE·FR·OT·TK)는 1.5em 이라 그대로 두면 코드와 부딪힌다 — 그 칸만 **0.78배**.
      **코드 배율은 0.70 그대로 둔다** — 그것이 인쇄 문턱(podLen 게이트, 아래 «3.0pt»)이 재는 바로 그 값이라,
      코드를 더 줄이면 게이트는 «적을 수 있다»고 통과시키고 실제로는 문턱 아래로 찍힌다(감사 실측 — 0.55 로 줄였더니
      SWBT 2614N 두 글자 칸이 2.970pt 였다). 게이트와 CSS 를 한 벌로 둔다(규범 §4-4).
      배율 0.78 은 **코드를 그리는 37조합 전수 실측**에서 정했다 — 가로 여유 최소 **+0.31px**(9열·줄당6·칸 16.44·mf 9.2),
      코드/표기자 비 **0.897** 로 «포트 표기가 화물표기 보다 작아야 합니다»(3.7-02)를 지킨다.
      ⚠ 그 «+0.31px» 는 **코드가 한 글자일 때**다. «podCodeLen» 이 2·3 을 내는 항차는 코드가 그만큼 넓어
        두 글자 칸에서 여전히 가로가 겹칠 수 있다(감사 실측 — 코드 2자면 최악 −2.51px). 그래도 3.7-02(표기자 가운데·1em)
        대비 어느 경우에도 **+3.86px 개선**이라 퇴행은 아니다. 자릿수까지 완전히 가르려면 코드 자릿수별 배율이 필요하고
        그것은 인쇄 문턱(3.0pt)과 한 벌로 다시 잡아야 하므로 **별도 판**이다 — 다음 클로드가 «다 갈렸다»고 읽지 않게 적어 둔다.
      (0.80 은 여유가 0.04px 로 아슬하고, 0.75 는 비가 0.933 이라 3.7-01 이 되돌린 «거의 같은 크기»에 가깝다.)
    ⚠ **칸 네 구석과 왼쪽 변이 이미 쓰인다** — ◆시프팅 좌상 · ▲긴급 좌하 · ★X-RAY 우하 · 목적지 우상(214행),
      그리고 왼쪽 **변**에는 수화물 2px 보라 띠(.cpv2-lugg)와 폭 초과 1px 검은 막대(.cpv2-oog-W/HW)가 그려진다.
      그래서 그 다섯 칸은 왼쪽을 비켜 주지 않는다(종전 가운데 그대로). 옮기면 표식·띠 위에 글자가 얹힌다 —
      2.98-10 에서 검수사가 «카고 플랜에 굵은 테두리 때문에 FR 글자 구분이 안됩니다»(2026-09-01)라 짚어
      3px→1px 로 되찾은 그 자리를 도로 내주는 셈이 된다.
      실측 활성 8모드 — 코드를 그리는 755칸 중 ◆·▲ 가 같이 있는 칸은 0개였다(다만 픽스처가 EDI 뿐이라
      시프팅·긴급 표식이 안 붙는 조건이었다. 그래서 «0» 을 믿지 않고 문을 세워 둔다).
    ⚠ 세 글자 표기(DGE 류)도 좌우로 **못 가른다** — 3자 × 0.667em 이 칸 폭을 거의 다 쓴다. 종전대로 가운데.  */
.cpv2-page.cpv2-podsplit .cpv2-cell:not(.cpv2-mark3):not(.cpv2-shift):not(.cpv2-urgent):not(.cpv2-lugg):not(.cpv2-oog-W):not(.cpv2-oog-HW):not(.cpv2-pc):not(.cpv2-px) { justify-content: flex-start; }
.cpv2-page.cpv2-podsplit .cpv2-cell.cpv2-mark2:not(.cpv2-shift):not(.cpv2-urgent):not(.cpv2-lugg):not(.cpv2-oog-W):not(.cpv2-oog-HW):not(.cpv2-pc):not(.cpv2-px) { font-size: calc(var(--mf, 9.6px) * 0.78); }
.cpv2-cell.cpv2-shift.cpv2-shift-pred::before { content: '◇'; font-weight: 900; -webkit-text-stroke: 0.7px currentColor; }   /* 5.23: 예측·예정 ◇ 가 흐려 안 보였다(검수사 2026-11-23 21:00 «흐려서 잘 보이지 않아서») — 확정 ◆ 와 같은 크기·굵기, 속 빈 모양으로만 가른다 */
.cpv2-cell.cpv2-shift.cpv2-shift-keep::before { color: #ca8a04; }   /* ★ 4.48: 선사 지시 본선 잔류의 시프팅 예보 — 노란 ◆(검수사 «메일 적용은 … 노란 다이아 몬드로») · 확정은 파란 ◆ */   /* ★ 4.16 (§7.8-②): 예측 시프팅(확정 아님) — 모양이 달라 흑백 인쇄에서도 갈린다 */
.cpv2-cell.cpv2-shift::before { content: '◆'; position: absolute; top: 0; left: 0; line-height: 1;   /* 2.91-02: 칸 안으로(잘림 방지) */ font-size: var(--mk);   /* 2.91-02: 표식 한 크기 */ color: #1d4ed8; font-weight: bold; pointer-events: none; text-shadow: 0 0 1px #fff, 0 0 1px #fff, 0 0 1px #fff; }
/* V9.03: 긴급 화물 = 좌하단 빨간 ▲ · 수화물 = 우하단 보라 ■ (쉬프팅◆·XRAY★와 동시 표기 가능)
   V9.06-03: ▲를 ::after → 실요소(.cpv2-um)로 — XRAY ★와 같은 ::after 채널이라 긴급∩XRAY 셀에서
   ★가 지워지던 충돌(사용자 지적 2026-07-23). 이제 ◆(before)·★(after)·▲(요소)·보라테두리 4종 완전 공존. */
.cpv2-cell .cpv2-um { position: absolute; bottom: 0; left: 0;   /* 2.91-02: 칸 안으로(잘림 방지) */ font-size: var(--mk);   /* 2.91-02: 표식 한 크기 */ color: #dc2626; font-weight: bold; pointer-events: none; text-shadow: 0 0 1px #fff, 0 0 1px #fff, 0 0 1px #fff; font-style: normal; line-height: 1; }
.cpv2-cell.cpv2-lugg { box-shadow: inset 0 0 0 2px #7c3aed; }
/* ── TallyOne 2.97: OOG 는 **방향만** 그린다 (검수사 확정 2026-08-31) ──
   *"플랜은 간단하게 높이 화물이며 좌우폭이 오버 여부만 보여 주면 됩니다"*
   *"치수도 플랜에 있어서는 안됩니다 — 검수사의 눈으로 실측해서 기록합니다"*
   종이 베이플랜의 «위 사각형 = 높이 초과 · 좌우 삼각형 = 폭 초과» 를 굵은 선으로 낸다.
   글자를 늘리지 않는다 — 셀 폭이 좁은 큰 배에서 마크가 깨진다(2.90 교훈). */
/*  ★ 2.98-10 — **치수 초과 표시가 글자를 덮던 것** (검수사 실물 보고 2026-09-01).
      원문 — «카고 플랜에 굵은 테두리 때문에 FR 글자 구분이 안됩니다.
              베이상세 처럼 직사각형 세로로 경계선에만 붙혀주세요» · «FR 풀만 적용합니다.
              FR 엠티는 그냥 FR로만 직사각형 추가 없이»
      종전 안쪽 굵은 선 3px 는 좌우로 6px 을 먹었다. 최악 칸(MCSC 12열·줄당 7박스)의 안쪽이 8.89px 이라
      두 글자 «FR» 에 2.9px 만 남아 못 읽었다(cargoPlanCore.js:182 실측).
      ⇒ 높이 초과(H)는 **위 경계선에 붙은 세로 직사각형** — 베이상세 PrintableBayDetail.jsx:444 의 그 모양
        (연장 스프레더를 쓰라는 뜻). 폭 초과(W)는 굵은 선을 3px→1px 로 얇게 해 글자 자리를 되찾는다.
      ⚠ FR 엠티는 손댈 것이 없다 — 실데이터 전수(FR 엠티 5대)가 **치수 초과 0건**이라 애초에 안 붙는다.
        도형은 «치수가 있는 것»에만 붙는다(tagOog, cargoPlanCore.js:435). FR 여부로 가르지 않는다. */
.cpv2-cell.cpv2-oog-W  { box-shadow: inset 1px 0 0 0 #000, inset -1px 0 0 0 #000; }
.cpv2-cell.cpv2-oog-HW { box-shadow: inset 1px 0 0 0 #000, inset -1px 0 0 0 #000; }
/*  ⚠ 직사각형은 칸 **안쪽이 아니라 경계선 바로 위 바깥**이다 (검수사 정정 2026-09-01 —
      «직사각형이 FR 안쪽으로 오는게 아니고 바로 위쪽으로»). 베이상세도 그렇다:
      PrintableBayDetail.jsx:444 의 rect 는 아래 끝(y=1.0)이 셀 윗변에 정확히 닿는다.
      그래서 «bottom: 100%» — 셀 밖으로 나가므로 그 칸만 overflow 를 풀고 z-index 를 올린다
      (베이상세 :929 와 같은 처리. 안 올리면 이웃 칸의 흰 배경이 나중에 그려져 도형을 덮는다 — 2.98-01 사고). */
.cpv2-cell.cpv2-oog-H, .cpv2-cell.cpv2-oog-HW { overflow: visible; z-index: 3; }
.cpv2-cell.cpv2-oog-H::after, .cpv2-cell.cpv2-oog-HW::after {
  content: ''; position: absolute; left: 50%; transform: translateX(-50%); bottom: 100%;
  width: 26%; height: 34%; border: 0.9px solid #000; border-bottom: none; background: #fff;
  box-sizing: border-box; pointer-events: none; }
.cpv2-cell.cpv2-mark-o { color: #000; }
.cpv2-cell.cpv2-mark-X { color: #000; }
.cpv2-cell.cpv2-mark-R { color: #006064; }
.cpv2-cell.cpv2-mark-r { color: #00838f; }
.cpv2-cell.cpv2-mark-DG { color: #b71c1c; }
.cpv2-cell.cpv2-mark-F { color: #1b5e20; }
.cpv2-cell.cpv2-mark-OT { color: #4a148c; }
.cpv2-cell.cpv2-mark-TK { color: #e65100; }
.cpv2-cell.cpv2-mark-E { color: #555; }
.cpv2-cell.cpv2-mark-e { color: #555; }
/* 2.38-01 (검수사 «소문자 e를 조금 더 크고 잘보이게 해주세요 적어서 안보임»):
   소문자 e는 x-height 만 차지해 같은 폰트 크기에서도 대문자 E보다 눈에 띄게 작다.
   글자를 키워 대문자와 비슷한 높이로 맞춘다 — 20ft/40ft 구분은 «모양»이 하지 «크기»가 하지 않는다. */
.cpv2-cell.cpv2-mark-e { font-size: calc(var(--mf, 9.6px) * 1.1); font-weight: 600; padding-bottom: 0.15em; }  /* 2.38-03: em 대신 **calc(var(--mf) * 1.1)** — 칸 글자 크기를 정확히 1.1배 한다.
     검수사 «1.1로 볼드를 조금만 주고» · 인쇄 기준으로 고른 안(레이저에서 얇은 획은 날아간다).
     가운데 보정: Arial 줄상자 가운데는 0.5em 인데 소문자 e 잉크 가운데는 0.587em 이라 처져 앉는다.
     칸이 flex 가운데 정렬이라 아래 여백을 주면 그 절반만큼 올라온다(padding 의 em 은 자기 크기 기준이라 맞다). */  /* 2.38-01 검수사 «e를 1.1 볼드 없이» + «가운데 보정». 소문자 e는 위로 뻗는 획이 없어 줄 아래쪽에 앉는다 —
     칸이 flex 가운데 정렬이라 아래 여백을 주면 그만큼 올라온다. box-sizing:border-box 라 칸 크기는 안 변한다. */
/* 2.38: 엠티 동그라미 폐지 — 20ft=e · 40/45ft=E 글자만 (검수사 확정) */
.cpv2-cell.cpv2-mark-L { color: #1565c0; }
.cpv2-cell.cpv2-mark-K { color: #0d47a1; }
.cpv2-cell.cpv2-mark-P { color: #6a1b9a; }
.cpv2-cell.cpv2-mark-S { color: #2e7d32; }
.cpv2-cell.cpv2-mark-M { color: #c62828; }
.cpv2-hatch-break { display: flex; gap: 4px; width: calc(100% - 18px); height: 0; margin: 3px 0; flex-shrink: 0; box-sizing: border-box; }
.cpv2-hatch-seg { flex: 1 1 0; border-top: 1.5px solid #000; height: 0; }
.cpv2-tier-labels { display: flex; flex-direction: column; align-items: flex-start; font-size: 9px; color: #444; width: 12px; }   /* 5.15: 16→12px — 두 자리 단 번호(9px)는 11px 안에 들어간다. 줄인 4px 는 칸 폭으로 간다(검수사 «셀넓이도 마찬가지»). CPV2_BOX_CHROME 과 짝 */
.cpv2-tier-labels > span { flex: 1 1 0; min-height: 0; max-height: var(--cph, 999px); display: flex; align-items: center; line-height: 1; }   /* 4.34: 글자 높이(9px)가 줄 높이보다 커도 줄을 밀어내지 않는다 — 단 표기가 셀 줄과 같은 칸에 선다 */
.cpv2-tier-labels > span.cpv2-invisible-label { display: none; }
.cpv2-banner { display: none; }
.cpv2-empty-slot { border: none; background: transparent; }
.cpv2-legend-box { border: 1px solid #000; background: white; padding: 4px; display: flex; flex-direction: column; overflow: hidden; }
.cpv2-legend { width: 100%; flex: 0 1 auto; min-height: 0; overflow: hidden; display: flex; flex-direction: column; }
/*  ★ 3.7-02 — 별첨은 **제 줄수만큼만** 자리를 갖는다(검수사 «세째 별첨이 중첩되어 잘려 보이는것도 있습니다»).
    종전 «height:100%» 는 상자 안에 표가 셋이면 셋 다 «상자 전체 높이»를 요구해 **똑같이 3분의 1씩** 나눠 가졌다.
    별첨1·2 는 네 줄이라 남고 별첨3 «규격별 F/E» 는 다섯 줄이라 모자라 «overflow:hidden» 에 잘렸다.
    이제 필요한 만큼만 쓰고 남는 세로는 상자 아래에 모인다 — 칸 비율(3.7)과 같은 «안 늘린다» 원칙이다. */
.cpv2-legend-title { font-size: calc(var(--lgf, 8px) * 1.12); font-weight: bold; text-align: center; padding: 2px 0; border-bottom: 0.5px solid #888; margin-bottom: 2px; color: #333; flex-shrink: 0; }
/* ★ TallyOne 1.63: 별첨 표를 비율로 짠다 (검수사 확정 2026-08-13).
   검수사 원문: "항상 크기는 A4수평 절반중 아래쪽입니다. 열과 폭 비율만 정하면 어떤 형태든
     맞출듯 합니다. 베이가 30개든 17개든"
   문제: 별첨 칸의 폭이 배마다 다르다 — 줄당 박스 수로 갈리기 때문이다(베이 30개면 줄당 15칸이라
     좁고, 17개면 9칸이라 넓다). 그런데 표는 width:14px, padding:1px 3px, font-size:8px 로
     전부 고정이라 칸이 좁아져도 안 줄어들고 그대로 넘쳐 글자와 열이 잘렸다.
   해법: 열 폭은 table-layout:fixed + colgroup 퍼센트로, 글자와 여백은 --lgf 한 변수에 묶어
     칸 폭에 따라 함께 줄인다. 베이가 몇 개든 비율이 같으므로 모양이 유지된다.
   (이 블록은 템플릿 문자열 안의 CSS 다 — 백틱을 쓰면 문자열이 끊긴다.) */
.cpv2-legend-table { width: 100%; border-collapse: collapse; table-layout: fixed;
  font-size: calc(var(--lgf, 8px)); }
.cpv2-legend-table th, .cpv2-legend-table td { padding: calc(var(--lgf, 8px) * 0.12) calc(var(--lgf, 8px) * 0.3);
  border: 0.3px solid #aaa; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.cpv2-legend-table th { background: #f5f5f5; font-size: calc(var(--lgf, 8px) * 0.88); font-weight: bold; }
.cpv2-legend-mark { text-align: center; font-weight: bold; font-size: calc(var(--lgf, 8px));
  padding-left: 0; padding-right: 0; text-overflow: clip; letter-spacing: -0.03em; }
/*  ★ 2.98-09 — **두 글자 마크(DG·TK)가 «D…» 로 잘리던 것** (검수사 실물 보고 2026-08-31, 별첨2 양하).
      마크 칸은 colgroup 9% 인데 위 공통 규칙의 좌우 패딩(--lgf*0.3 ×2)이 먹어
      줄당 9칸(--lgf 8px)에서 글자에 남는 폭이 6px 뿐이었다. 8px bold 「DG」는 11~12px 라 안 들어가고,
      공통 규칙의 «text-overflow: ellipsis» 가 그것을 «D…» 로 만들었다. 1글자(o·R·F·A)만 겨우 들어갔다.
      ⚠ 이 CSS 블록은 JS 템플릿 문자열이다 — 주석에도 백틱을 쓰면 문자열이 끊겨 빌드가 죽는다(실측).
      ⇒ 마크 칸만 패딩을 걷고, 두 글자는 글자를 줄인다. 잘려도 «…» 는 안 붙인다(점이 글자를 더 먹는다).
      최악 조건 검산 — --lgf 5.5px 바닥(줄당 13칸): 칸 7.5px vs 「DG」 5.7px, 여유 1.8px.
      ⚠ 이 표의 mark 는 그림(베이 박스)과 **같은 값**이어야 한다(2.38 검수사 확정 — 범례가 거짓말하면 안 된다).
        그러니 «DG→D» 로 줄이는 해법은 금지다. 글자는 그대로 두고 칸을 맞춘다. */
.cpv2-legend-mark2 { font-size: calc(var(--lgf, 8px) * 0.72); }
.cpv2-legend-nm { font-size: calc(var(--lgf, 8px)); font-weight: bold; text-align: center; }
.cpv2-legend-ct { font-size: calc(var(--lgf, 8px) * 0.94); text-align: center; }
.cpv2-legend-total { background: #f0f0f0; }
@media print {
  /* M6.86.8.21: M6.81 ref.html과 동일한 인쇄 처리.
     ref.html은 page height 195mm 고정 (A4 landscape - margin 6mm × 2). 
     V2는 화면에선 viewport 비례지만 인쇄에선 195mm로 강제. */
  html, body { background: white !important; background-color: white !important; margin: 0 !important; padding: 0 !important; }
  body > *:not(.cpv2-overlay):not(.bd-print-modal) { display: none !important; }
  .cpv2-overlay {
    position: static !important;
    inset: auto !important;
    background: white !important;
    padding: 0 !important;
    overflow: visible !important;
    display: block !important;
    width: auto !important;
    height: auto !important;
    box-shadow: none !important;
  }
  .cpv2-page {
    width: 285mm !important;   /* 2.90-04: 인쇄 가능 폭(297 − 6×2) 전부 — 우측 8mm 공백 회수 */
    min-width: 0 !important;
    height: 195mm !important;
    min-height: 195mm !important;
    max-height: 195mm !important;
    background: white !important;
    box-shadow: none !important;
    margin: 0 !important;
    padding: 4mm !important;
    page-break-inside: avoid !important;
    page-break-after: avoid !important;
    break-inside: avoid !important;
    break-after: avoid !important;
  }
  .cpv2-bay-box { min-width: 0 !important; }
  .cpv2-noprint { display: none !important; }
  .cpv2-cell, .cpv2-legend-mark, .cpv2-bay-box {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    color-adjust: exact !important;
  }
  .cpv2-cell.cpv2-shadow20 { background: #e5e7eb !important; color: transparent !important; }
  .cpv2-cell.cpv2-through { background: #d4d4d8 !important; }
  /*  3.7: 선적 플랜은 «구조 회색»을 목적지색 띠(명도 240~190) **밖으로** 내린다.
      종전 회색은 통과 212 · 그림자 231 이라 그 한가운데였다 — 흑백 레이저에서 남의 짐이
      연운항(210)·청도(230) 와 같은 농도로 찍힌다. 검수사 «표기가 틀리면 선적 오류를 유발 합니다».
      ⚠ 이 인쇄 규칙은 important 라 칸의 인라인 style 을 이긴다 — 화면만 고치면 종이는 안 바뀐다. */
  .cpv2-cell.cpv2-through.cpv2-load { background: #9aa0a6 !important; color: #18181b !important; }
  .cpv2-cell.cpv2-shadow20.cpv2-load { background: #b0b4b8 !important; }
  /* 5.15 «간단히» 칸 — 남의 짐·그림자는 우리 칸(진한·중간 칠)보다 늘 옅게. 위 important 규칙을 종이에서도 이긴다. */
  .cpv2-cell.cpv2-pthru.cpv2-pthru { background: #e5e7eb !important; color: transparent !important; }
  .cpv2-zoom-wrap { transform: none !important; width: auto !important; }
  @page { size: A4 landscape; margin: 6mm; }
}
/* ★ 3.73-02 — 흑백 인쇄 = 바탕색 없음 (검수사 2026-10-03 «흑백 출력시 바탕색은 지워주세요. 칼라프린터로 출력할때는 바탕색이 있어야 하며
   흑백으로 출력할때만 바탕색이 없어야 합니다. Xray표기만 양쪽다 색을 표기합니다»).
   브라우저는 프린터가 컬러인지 알 수 없다 — 그래서 도구줄의 «컬러/흑백» 단추로 고르고 화면에도 그대로 보인다(보이는 대로 인쇄).
   칸 바탕·글자색·표식(◆ ▲ 보라 테두리)·별첨 색을 모두 흰 바탕·검정으로 내리고 **★ X-RAY 만 빨강으로 남긴다.**
   통과·그림자 칸의 회색은 «목적지 색»이 아니라 «남의 짐이 있다»는 구조 표시라 남긴다 — 지우면 빈자리로 읽혀 선적 오류를 부른다(3.7). */
.cpv2-bw .cpv2-cell:not(.cpv2-through):not(.cpv2-shadow20) { background: #fff !important; color: #000 !important; }
.cpv2-bw .cpv2-cell.cpv2-through { color: #000 !important; }
.cpv2-bw .cpv2-cell.cpv2-shift::before { color: #000 !important; }
.cpv2-bw .cpv2-cell.cpv2-shift.cpv2-shift-keep::before { content: '◈'; }   /* 4.48: 흑백에서는 색이 안 갈리므로 모양으로(◈ = 예보) */
.cpv2-bw .cpv2-cell .cpv2-um { color: #000 !important; }
.cpv2-bw .cpv2-cell.cpv2-lugg:not(.cpv2-oog-W):not(.cpv2-oog-HW) { box-shadow: inset 0 0 0 2px #000 !important; }
.cpv2-bw .cpv2-cell.cpv2-xray::after { color: #dc2626 !important; }
.cpv2-bw .cpv2-legend-mark, .cpv2-bw .cpv2-legend-nm, .cpv2-bw .cpv2-legend-table th, .cpv2-bw .cpv2-legend-total { background: #fff !important; color: #000 !important; }
/* ★ 5.15 선적 «간단히» 칸 — 큰 글자=포트 · 첨자=특수화물 · 풀 진한 칠 · 엠티 옅은 칠 · 40피트 사선(검수사 2026-11-19) */
.cpv2-tier-row .cpv2-cell.cpv2-pc { background: var(--pbg); color: #000; font-weight: 500; }   /* 5.15-01: 800 → 500 (검수사 2026-11-19 «셀안에 폰트가 너무 두꺼운것 같습니다») */
.cpv2-tier-row .cpv2-cell.cpv2-pc.cpv2-pf { color: #fff; }
.cpv2-tier-row .cpv2-cell.cpv2-pcl-2 { font-size: calc(var(--mf, 9.6px) * 0.86); letter-spacing: -0.02em; }
.cpv2-tier-row .cpv2-cell.cpv2-pcl-3 { font-size: calc(var(--mf, 9.6px) * 0.70); letter-spacing: -0.03em; }
.cpv2-tier-row .cpv2-cell.cpv2-big { background-image: linear-gradient(to top right, transparent calc(50% - 0.5px), rgba(0,0,0,0.42) calc(50% - 0.5px), rgba(0,0,0,0.42) calc(50% + 0.5px), transparent calc(50% + 0.5px)); }
.cpv2-tier-row .cpv2-cell .cpv2-pt { display: block; line-height: 1; text-box: trim-both cap alphabetic; }   /* 5.15-01: 글자 몸통(대문자 높이) 기준으로 칸 정가운데 — 줄 상자 가운데는 글꼴 위아래 여유 때문에 글자가 위로 떴다(검수사 «셀안에 글자가 위로 치우칩니다 · 정확히 중심에 있어야 첨자도 잘 보일것입니다») */
@supports not (text-box: trim-both cap alphabetic) { .cpv2-tier-row .cpv2-cell .cpv2-pt { position: relative; top: 0.1em; } }   /* 옛 브라우저는 대략 내림 */
.cpv2-tier-row .cpv2-cell .cpv2-psup { position: absolute; top: 0; right: 1px; font-size: 0.6em; line-height: 1; font-weight: 600; vertical-align: baseline; }
.cpv2-tier-row .cpv2-cell .cpv2-psup-2 { font-size: 0.5em; right: 0.5px; letter-spacing: -0.04em; }
.cpv2-tier-row .cpv2-cell.cpv2-px { color: #9ca3af; font-weight: 700; }
.cpv2-tier-row .cpv2-cell.cpv2-pthru { background: #e5e7eb; }
.cpv2-tier-row .cpv2-cell.cpv2-pc.cpv2-hassup.cpv2-pcl-2, .cpv2-tier-row .cpv2-cell.cpv2-pc.cpv2-hassup.cpv2-pcl-3 { justify-content: flex-start; padding-left: 1px; }   /* 두세 글자 포트에 첨자가 붙으면 포트를 왼쪽에 붙여 첨자 자리를 비운다(좁은 배 MAMP 칸 10px) */
.cpv2-legend-table td.cpv2-legend-podcode { text-overflow: clip; overflow: visible; white-space: nowrap; padding-left: 0; padding-right: 0; }
.cpv2-bw .cpv2-cell.cpv2-pc.cpv2-pf.cpv2-pf { background-color: #7a7a7a !important; color: #000 !important; }
.cpv2-bw .cpv2-cell.cpv2-pc.cpv2-pe.cpv2-pe { background-color: #bdbdbd !important; color: #000 !important; }
.cpv2-bw .cpv2-cell.cpv2-pc.cpv2-big.cpv2-big { background-image: linear-gradient(to top right, transparent calc(50% - 0.5px), rgba(0,0,0,0.5) calc(50% - 0.5px), rgba(0,0,0,0.5) calc(50% + 0.5px), transparent calc(50% + 0.5px)) !important; }
.cpv2-bw .cpv2-cell.cpv2-px.cpv2-px { color: #888 !important; }
/*  5.15-03 — 양하 PLAN 의 X(옆 40피트가 차지)도 선적처럼 옅은 회색. 검수사 2026-11-19 «양하 플랜을 보니 X표가 너무 진하고 굵습니다.
    풀 엠티 표기보다 X가 눈에 뜁니다. 선적처럼 옅은 회색처리가 되어 있는지 알았습니다». 선적 .cpv2-px 와 같은 값(#9ca3af · 흑백 #888). */
.cpv2-tier-row .cpv2-cell.cpv2-mark-X { color: #9ca3af; font-weight: 700; }
.cpv2-bw .cpv2-cell.cpv2-mark-X.cpv2-mark-X { color: #888 !important; }
.cpv2-bw .cpv2-legend-mark.cpv2-legend-podcode.cpv2-legend-podcode { background: #7a7a7a !important; color: #000 !important; }
`;

// ------------------------------------------------------------
// BayBox 단일 베이 렌더
// M6.94.0: export하여 매트릭스 빌더에서도 재사용 (1개 베이 시각 미리보기)
// ------------------------------------------------------------
//  ★ 5.64 — 선적 플랜의 막힌 키자리(검수사 2026-12-23 «양하EDI에 양하대상에 그곳이 없을때에는 선적플랜에 그곳을 막아 놓습니다»). 연태배 선적 그림에서만 나온다 — 다른 배·양하 종이는 한 글자도 안 바뀐다.
const _keyRT = (tier, row) => `${parseInt(tier, 10)}-${String(row == null ? '' : row).padStart(2, '0')}`;
/** 상자(베이 열쇠 «07» · «(06)07» 또는 홀수 베이 번호) 안의 막힌 키자리 — 없으면 null. taken(«단-줄») 에 컨이 있으면 뺀다. */
export function keyCellsOf(keyInfo, bayKey, taken = null) {
  if (!keyInfo || !keyInfo.slots || !keyInfo.slots.length || bayKey == null) return null;
  const odd = parseInt(String(bayKey).replace(/^\(\d+\)/, ''), 10);
  const m = new Map();
  for (const s of keyInfo.slots) { const k = _keyRT(s.tier, s.row); if (parseInt(s.bay, 10) === odd && !(taken && taken(k))) m.set(k, s.key); }
  return m.size ? m : null;
}
function KeyCell({ name, big }) {
  return <span className="cpv2-cell" data-key-slot={name} style={{ position: 'relative', background: '#fff' }}><KeyX center size={big ? '11pt' : '0.8em'} /></span>;
}
export function BayBoxV2({ data, count, colorMap = {}, gridCols, applyHatch = true, globalMaxTier, globalHatch, renderCellContent, cellExtra, fixedCellVar = null, podMode = false, podLen = 0, podMain = 0, keyCells = null }) {   // 5.64 keyCells: 선적의 막힌 키자리 «단-줄» 집합(Map «단-줄»→칸 이름) — 없으면 종전 그대로
  //  5.15: podMain > 0 이면 선적 «간단히» 칸으로 그린다 — podMain = 목적지 글자 수(항차에서 갈리는 가장 짧은 길이).
  const _podCellSimple = (cell, ci) => {
    if (!podMain || !podMode) return null;
    //  모서리 표식(★ X-RAY · ◆◇ 시프팅 · ▲ 긴급 · 수화물·OOG 테두리)은 남의 짐·그림자 칸에도 그대로 단다 —
    //  선적에서 재적부(시프팅) 컨은 대개 이미 실린 «통과» 칸이고, 자기 상자가 없는 베이의 시프팅은 그림자 칸에만 표시된다(V8.98).
    const _corner = `${cell.isXray ? ' cpv2-xray' : ''}${cell.isShift ? (cell.isShift === 'keep' ? ' cpv2-shift cpv2-shift-keep' : cell.isShift === 'pred' ? ' cpv2-shift cpv2-shift-pred' : ' cpv2-shift') : ''}${cell.isUrgent ? ' cpv2-urgent' : ''}${cell.isLugg ? ' cpv2-lugg' : ''}${cell.oog ? ` cpv2-oog-${cell.oog}` : ''}`;
    const _um = cell.isUrgent ? <i className="cpv2-um">▲</i> : null;
    //  옆 짝수 베이 20피트가 차지한 자리(그림자)도 «남의 자리»라 통과화물과 같은 옅은 회색(종전 #b0b4b8 은 우리 엠티보다 진했다).
    if (cell.isShadow20) return <span key={ci} className={`cpv2-cell cpv2-shadow20 cpv2-pthru${_corner}`}>{_um}</span>;
    //  통과화물(남의 짐) — 자리만 옅은 회색으로(«타지역화물도 보여줘야 합니다. 선적시 빈곳을 찾기 위해서» 2.79-03 그대로).
    //    종전 진회색(#9aa0a6)은 흑백에서 우리 풀(진한 회색)과 같은 농도라 눈이 남의 짐으로 갔다 — 우리 칸보다 늘 옅게 둔다.
    if (cell.isThrough) return <span key={ci} className={`cpv2-cell cpv2-through cpv2-pthru${_corner}`}>{_um}</span>;
    if (cell.mark === 'X') {
      //  옆 짝수 40피트가 차지한 홀수 자리 — 내 칸이 아니므로 흐린 X
      return <span key={ci} className={`cpv2-cell cpv2-mark-X cpv2-px${_corner}`}><span className="cpv2-pt">X</span>{_um}</span>;
    }
    if (!cell.mark || !cell.colorKey) return null;
    const bg = podFillOf(podBgOf(cell.colorKey, 'loading'), !!cell.isFull);
    const sup = POD_SUP[cell.mark] || '';
    const code = String(cell.colorKey).slice(0, podMain);
    return (
      <span key={ci}
        className={`cpv2-cell cpv2-pc ${cell.isFull ? 'cpv2-pf' : 'cpv2-pe'}${cell.isBig ? ' cpv2-big' : ''}${sup ? ' cpv2-hassup' : ''} cpv2-pcl-${code.length}${_corner}`}
        style={{ '--pbg': bg }}>
        <span className="cpv2-pt">{code}</span>
        {sup && <sup className={`cpv2-psup cpv2-psup-${sup.length}`}>{sup}</sup>}
        {_um}
      </span>
    );
  };
  //  3.7 podMode — 선적 플랜이면 칸 바탕색이 «목적지» 하나만 뜻한다(화물 종류 칠을 안 한다).
  //      podLen — 목적지 코드를 몇 자로 적나(0=안 적음). 항차마다 갈리는 가장 짧은 길이다
  //      (검수사 «첫자가 중복이 안된면 한자로 아님 2자로 3일땐 크기 줄이고»).
  if (!data) return null;
  const {
    bayKey, deckTiers, holdTiers, nHold, nDeckCols, nHoldCols,
    deckRowPos, holdRowPos, deckRows, holdRows,
    deckAlign, deckPadLeft, deckPadRight,
    holdAlign, holdPadLeft, holdPadRight, hatchCount, hatchRows,
  } = data;

  // M6.94.14: 셀 폭 통일은 gridCols 기준 % padding으로 (정수 padCenter 폐기).
  //   M6.94.12 padCenter는 deck/hold 패딩 칸 홀짝이 다르면 중심이 0.5칸 어긋남(중앙정렬 풀림).
  //   deck/hold 모두 grid를 gridCols 기준 %로 가운데 → 셀 폭=박스폭/gridCols 통일 + 0.5칸 정중앙.
  const gc = Math.max(gridCols || 0, nDeckCols || 0, nHoldCols || 0, 1);

  // M6.94.0 padding 계산: 사용자 입력 > alignment > 자동 가운데 (fallback)
  function computePadding(align, padL, padR, smallerN, biggerN) {
    if (padL > 0 || padR > 0) {
      return {
        paddingLeft: `${(padL / biggerN) * 100}%`,
        paddingRight: `${(padR / biggerN) * 100}%`,
      };
    }
    const diff = biggerN - smallerN;
    if (diff <= 0) return { paddingLeft: '0', paddingRight: '0' };
    if (align === 'left') {
      return { paddingLeft: '0', paddingRight: `${(diff / biggerN) * 100}%` };
    }
    if (align === 'right') {
      return { paddingLeft: `${(diff / biggerN) * 100}%`, paddingRight: '0' };
    }
    // center (기본) — % 단위라 홀수 diff도 0.5칸씩 좌우 균등 = 진짜 정중앙
    return {
      paddingLeft: `${(diff / 2) / biggerN * 100}%`,
      paddingRight: `${(diff / 2) / biggerN * 100}%`,
    };
  }

  // deck/hold 둘 다 gridCols(gc) 기준 → 셀 폭 통일 + 중앙선 일치
  // V8.98-14: fixedCellVar(옵트인, 베이상세 인쇄) — 셀 폭이 CSS 변수 고정일 때 패딩도
  //   %(부모폭 기준, 라벨 16px 몫만큼 오차) 대신 '셀 폭 × 칸수' calc로 정확히.
  //   미전달(카고플랜 본체) 시 기존 % 패딩 그대로 (회귀 0).
  const _padCols = (align, padL, padR, smallerN) => {
    if (padL > 0 || padR > 0) return { l: padL, r: padR };
    const diff = gc - smallerN;
    if (diff <= 0) return { l: 0, r: 0 };
    if (align === 'left') return { l: 0, r: diff };
    if (align === 'right') return { l: diff, r: 0 };
    return { l: diff / 2, r: diff / 2 };
  };
  const _mkPad = (align, padL, padR, n) => {
    if (!fixedCellVar) return computePadding(align, padL, padR, n, gc);
    const pc = _padCols(align, padL, padR, n);
    return {
      paddingLeft: `calc(var(${fixedCellVar}) * ${pc.l})`,
      paddingRight: `calc(var(${fixedCellVar}) * ${pc.r})`,
    };
  };
  //  ★ 4.34 (검수사 2026-10-18 «데크만 있는 베이 셀높이 표기랑 셀이 맞지 않습니다 셀높이 표기대로 셀을 맞춰 주세요. 다른 선박도 데크만 있는 베이가 전반적으로 맞지 않습니다»)
  //    데크 전용 베이는 해치선 기준(maxSide)에서 빠져 있어, 단 수가 maxSide 보다 많으면(MCAT 41·43·44/45 = 8단 > 6) **8줄이 6칸 몫에 눌려** 셀이 옆 베이보다 낮고 단 표기와 어긋났다.
  //    ⇒ 이 베이는 **제 단 수만큼** 몫을 받고, 대신 비워 두는 아래 자리(홀드 몫)를 줄여 총 높이는 옆 베이와 같게 둔다(윗줄 정렬 유지).
  //  ★ 5.15 (검수사 2026-11-19 «항상그렇지만 규칙이 있어야 합니다. 젤 높고 젤 깊은 베이를 기준으로 해야 합니다. 그리고 단을 맞추면 됩니다»
  //    · «28번 베이는 단독 일단 놔두고 홀드와 데크가 있는 베이부터 맞춘후에 28번베이는 나중에 다른베이의 셀크기로 맞추면»)
  //    3.36 은 데크·홀드에 같은 몫(maxSide = 둘 중 큰 쪽)을 줘 해치선을 한가운데 두었다 — 그래서 홀드가 데크보다 얕은 배는
  //    홀드 바닥과 로우 번호 사이에 «한 단 높이» 빈 줄이 모든 상자에 남았다(STSE 2690W 실측 — 데크 5단·홀드 4단인데 5+5).
  //    ⇒ 몫은 **홀드 있는 베이 중 젤 높은 데크(maxDeck) · 젤 깊은 홀드(maxHold)** 그대로. 단은 상자끼리 같은 높이에 선다.
  //    데크만 있는 베이는 제 단 수(그보다 적으면 maxDeck)를 받고, 아래 빈 자리로 총 몫을 맞춰 칸 크기가 같다.
  const _hatchTotal = globalHatch ? (globalHatch.maxDeck + globalHatch.maxHold) : 0;
  const deckShare = globalHatch ? (nHold === 0 ? Math.max(globalHatch.maxDeck, deckTiers.length) : globalHatch.maxDeck) : Math.max(deckTiers.length, 1);
  const holdShareEmpty = globalHatch ? Math.max(0, _hatchTotal - deckShare) : 0;
  const deckPadStyle = _mkPad(deckAlign, deckPadLeft, deckPadRight, nDeckCols);
  const holdPadStyle = _mkPad(holdAlign, holdPadLeft, holdPadRight, nHoldCols);

  return (
    <div className="cpv2-bay-section">
      <div className="cpv2-bay-title-row">
        <span className="cpv2-bay-title">BAY {bayKey}</span>
        {count != null && <span className="cpv2-bay-count">{count}</span>}
      </div>
      {/*  ★ 3.36 — 남는 세로를 **위·아래로 나눈다**(종전 flex-start 는 전부 아래에 버려 그림이 위로 치우쳤다).
           데크 전용 베이도 위 «빈 홀드 자리» 덕에 총 높이가 같으므로 **같이 가운데**로 둔다 —
           그래야 옆 상자와 로우 표기 윗줄이 한 줄에 선다(검수사 확답 2026-09-09 «윗줄을 맞춘다»). */}
      <div className="cpv2-bay-content" style={{ justifyContent: 'center' }}>
        <div className="cpv2-deck-area" data-share={deckShare} style={{ flex: `${deckShare} 1 var(--rlb)`,
            //  3.7: 이 영역이 가질 수 있는 최대 높이 = 제 단 수 × 칸 높이. 넘게 늘어나지 않는다.
            //  5.15: 데크 몫=홀드 있는 베이 중 젤 높은 데크(maxDeck) · 홀드 몫=젤 깊은 홀드(maxHold) — 3.36 의 같은 몫(maxSide)은 접었다.
            maxHeight: `calc(var(--cph, 999px) * ${deckShare} + var(--rlb))` }}>
          {/*  ★ 3.7-03 — 로우 표기는 **언제나 맨 위**다(검수사 «상단/하단 로우 표기 위치가 일정해야 합니다.
              티어가 많고 적음에 따라 올라갔다 내려갔다 합니다. 항상 위치는 가장 높은것 과 가장 낮은것을 기준으로»).
              종전엔 라벨이 여백칸(spacer) **아래**에 있어 데크 단이 적은 베이는 라벨이 그만큼 내려왔다.
              라벨을 여백칸 위로 빼면 베이가 뭐든 같은 줄에 선다 — 카스피 도면이 그렇게 돼 있다. */}
          <div className="cpv2-row-labels" style={{ paddingLeft: deckPadStyle.paddingLeft, paddingRight: deckPadStyle.paddingRight }}>
            {deckRowPos.map((rl, i) => <span key={i}>{rl}</span>)}
          </div>
          {/* V7.58: 해치선 수평 — 데크는 아래(82)가 해치선에 붙음. 단수 부족분은 위 spacer */}
          {globalHatch && deckShare > deckTiers.length && (
            <div className="cpv2-tier-spacer" style={{ flex: `${deckShare - deckTiers.length} 1 0` }}></div>
          )}
          {/*  ⚠ 3.39-01 — **홀드 없는 베이에서 줄이 눌리던 자리.** 검수사 2026-09-09
              *«제눈에는 셀 높이가 다른베이보다 낮아 보입니다»* · *«38번은 4단인데 옆베이 3단 보다도 낮아 보입니다»*.
              종전 조건은 `nHold > 0 && globalHatch` 라 **데크 전용 베이만** 이 몫을 못 받고 CSS 기본 `flex: 1` 로 떨어졌다.
              그 옆에는 여백칸이 `flex: maxSide - 단수` 로 서 있으므로, 줄들이 받는 몫이
              `단수/maxSide` 가 아니라 `1/(1 + maxSide - 단수)` 로 줄어든다 — **단이 적을수록 더 눌린다.**
              홀드 쪽 감싸개(아래 `cpv2-hold-area` 안)는 처음부터 **무조건** 제 단수를 받고 있었다.
              그 짝을 맞춘다. 3.36 이 말단 여백칸에서 같은 모양(`nHold > 0 &&`)을 이미 한 번 걷어냈는데
              **이 자리를 놓쳤다** — 같은 실수를 두 번 한 것이라 검사로 잠근다(`smoke_hatchmid` 감싸개 항). */}
          <div className="cpv2-grid-row-wrap" style={{ flex: `${Math.max(deckTiers.length, 1)} 1 0` }}>
            <div className="cpv2-grid" style={{ paddingLeft: deckPadStyle.paddingLeft, paddingRight: deckPadStyle.paddingRight }}>
              {deckRows.map((row, ri) => (
                <div key={ri} className={`cpv2-tier-row${row.invisible ? ' cpv2-invisible-row' : ''}`}>
                  {row.cells.map((cell, ci) => {
                    if (!cell.active) return <span key={ci} className="cpv2-cell-empty"></span>;
                    if (keyCells && !cell.mark && !cell.isShadow20 && keyCells.has(_keyRT(row.tier, cell.rowLbl))) return <KeyCell key={ci} name={keyCells.get(_keyRT(row.tier, cell.rowLbl))} big={!!renderCellContent} />;   // 5.64
                    if (renderCellContent) {
                      return (
                        <span key={ci} {...(cellExtra ? cellExtra(cell, row.tier) : {})}
                          className={[`cpv2-cell${cell.isXray ? ' cpv2-xray' : ''}${cell.isShift ? (cell.isShift === 'keep' ? ' cpv2-shift cpv2-shift-keep' : cell.isShift === 'pred' ? ' cpv2-shift cpv2-shift-pred' : ' cpv2-shift') : ''}${cell.isUrgent ? ' cpv2-urgent' : ''}${cell.isLugg ? ' cpv2-lugg' : ''}${cell.oog ? ` cpv2-oog-${cell.oog}` : ''}`,
                                      (cellExtra ? (cellExtra(cell, row.tier) || {}).className : '')].filter(Boolean).join(' ')}>
                          {renderCellContent(cell, row.tier)}
                          {cell.isUrgent && <i className="cpv2-um">▲</i>}
                        </span>
                      );
                    }
                    { const _sc = _podCellSimple(cell, ci); if (_sc) return _sc; }
                    const bg = cell.colorKey && colorMap[cell.colorKey];
                    let style;
                    //  ★ 3.7 — 무늬를 버리고 **목적지 고정 바탕색**을 쓴다(검수사 «격자를 없앱니다… 목적지별 색으로»).
                    //    특수화물도 목적지색을 바탕에 깔고 종류는 가운데 글자가 말한다(«표기문자만 기록합니다»).
                    //    쓸 수 있는 칸인지는 여기서 한 번만 가른다 — 통과·그림자·X 는 제 회색이 뜻을 갖는다.
                    const _podCell = podMode && !cell.isShadow20 && !cell.isThrough && cell.mark !== 'X' && !!cell.colorKey;
                    const _podBg = _podCell ? podBgOf(cell.colorKey, 'loading') : '';
                    if (cell.isShadow20) {
                      // M6.86.8.19: 짝수 20ft shadow = 회색 빈 셀 (자리 차지, 글자 없음)
                      style = { background: podMode ? '#b0b4b8' : '#e5e7eb', color: 'transparent' };
                    } else if (cell.isThrough) {
                      //  3.7: 선적 플랜에서는 통과화물 회색을 **목적지색 띠 밖으로** 내린다.
                      //    목적지색은 명도 240~190 인데 종전 회색 #d4d4d8 은 명도 212 라 그 한가운데였다 —
                      //    흑백 레이저에서 «남의 짐»이 청도(230)·다바오(220) 와 같은 농도로 찍힌다.
                      //    검수사 «표기가 틀리면 선적 오류를 유발 합니다». 양하는 종전 그대로 둔다.
                      style = podMode
                        ? { background: '#9aa0a6', color: '#18181b' }   // 명도 159 — 목적지 최하 190 보다 31 낮다
                        : { background: '#d4d4d8', color: '#9ca3af' };  // 통과화물 = 회색 · 5.15-03: X 글자도 선적처럼 옅은 회색(검수사 «X표가 너무 진하고 굵습니다»)
                    } else if (bg) {  /* M6.94.35: 특수마크(엠티 리퍼 R/E 등)도 평택분이면 목적지 색 적용. 통과화물은 위 isThrough에서 회색 처리됨 */
                      // 2.38-01 검수사 확정 — **칠은 «리스트가 풀이냐»로 정하고, 색은 특수화물이 우선이다.**
                      //   ㉠ «카고플랜에서 F만이 아니고 리스트에서 F여야만 합니다. 이유는 DG TK FR OT로
                      //      표기되면 풀로 안보일수 있으니까요» → 마크가 아니라 isFull(fe 가 E 가 아님)로 가른다.
                      //   ㉡ «기존 특수화물에 고유색이 있지 않았나요?» → 있다. 별첨2 범례의 그 색을 그림에도 쓴다.
                      //      특수화물은 제 색(DG 빨강·리퍼 청록·FR 초록·OT 보라·TK 주황)으로 칠하고,
                      //      일반 화물만 목적지/선사 색을 쓴다. 범례와 그림이 같은 값을 본다.
                      //   ㉢ X(옆 짝수 40피트가 차지한 홀수 자리)는 자기 셀이 아니라 isFull이 안 붙어
                      //      40피트가 풀이어도 안 칠한다 — «풀이라고 해도 홀수베이에는 셀색을 넣지 않습니다».
                      // 칠은 풀에만, 글자는 언제나 검정. 특수화물은 제 연한 색, 일반 풀은 하늘색.
                      // 엠티·X는 안 칠하고 검정 글자만 남는다(X = 옆 짝수 40피트가 차지한 홀수 자리).
                      //  3.7: **엠티도 목적지색을 깐다.** 종전엔 «칠했나»가 풀/엠티를 갈랐지만
                      //    이제 가운데 글자(F · e · E)가 그것을 말하므로, 바탕색은 목적지 하나만 뜻한다.
                      //    목적지를 모르는 칸만 종전 규칙(풀=하늘색/특수색 · 엠티=흰)으로 돌아간다.
                      //  3.7: 선적 플랜에서 바탕색은 **목적지 하나만** 뜻한다.
                      //    종전 «풀=하늘색·특수화물=제 색» 칠은 목적지색과 같은 자리를 다투고,
                      //    별첨2 견본이 그림에 없는 색을 보이게 만들어 범례가 거짓말이 된다.
                      //    풀·엠티는 가운데 글자(F·e·E)가 이미 말하므로 칠이 필요 없다(검수사 «표기자로도 확인이 됩니다»).
                      //    양하(podMode 아님)는 종전 그대로다.
                      //  3.39: 선적도 «칠했나»가 풀·엠티를 말한다 — 칠한 칸=풀 · 테두리만=엠티(검수사 확정 «B»).
                      //    목적지색은 그대로 두 경우 다 쓰므로 목적지 구분을 잃지 않는다.
                      //    목적지를 모르는 칸은 종전 규칙(풀=하늘색/특수색 · 엠티=흰)으로 돌아간다.
                      style = podMode
                        ? { ...podFeStyle(_podBg, cell.isFull, SPECIAL_FILL[cell.mark] || PLAIN_FULL_BG), color: MARK_FG }
                        : (cell.isFull
                          ? { background: SPECIAL_FILL[cell.mark] || PLAIN_FULL_BG, color: MARK_FG }
                          : { color: MARK_FG });
                    }
                    //  5.15-03 — X(옆 40피트가 차지)는 칠·목적지와 상관없이 글자를 옅은 회색으로(검수사 «X표가 너무 진하고 굵습니다»).
                    //    위 갈래들이 X 칸에 인라인 color(MARK_FG 검정 등)를 직접 박아 CSS 를 이겼다 — 라이브 STSE 양하 306칸 실측.
                    if (cell.mark === 'X' && style) style = { ...style, color: '#9ca3af' };
                    const displayMark = cell.isShadow20 ? '' : (cell.mark || '');
                    //  3.7: DG·FR·OT·TK 는 종전에 «칠했나»로 풀/엠티를 말했는데 선적에서 그 칠을 없앴다.
                    //    검수사 «표기 크기를 조금 줄이면 안되나요?» — 세 글자(DGF·DGE…)로 적고 그 칸만 글자를 2/3 로 줄인다.
                    //    3자 × 0.75em × 2/3 = 1.5em 이라 **지금 DG 가 쓰는 폭과 똑같다** — 칸 자리 계산이 안 바뀐다.
                    //    리퍼는 이미 RF·RE 로 갈려 있어 그대로 둔다.
                    //  3.7-02: 엠티일 때만 E 를 붙인다 — 풀은 글자 그대로가 곧 풀이다.
                    const _mkE = podMode && FE_MARKS.has(displayMark) && !cell.isFull;
                    const _mk3 = _mkE;
                    //  3.27: 좌우 가르기에서 **두 글자 표기만** 0.78배로 줄여 오른쪽 코드 자리를 낸다.
                    //    한 글자(F·e·E·X)는 좁아 그대로 두고, 세 글자(DGE 류)는 폭이 없어 좌우로 못 가른다(아래 CSS).
                    const _mk2 = !_mkE && String(displayMark).length === 2;
                    return (
                      <span
                        key={ci}
                        className={`cpv2-cell${cell.mark && !cell.isShadow20 ? ` cpv2-mark-${cell.mark}` : ''}${_mk3 ? ' cpv2-mark3' : ''}${_mk2 ? ' cpv2-mark2' : ''}${cell.isXray ? ' cpv2-xray' : ''}${cell.isShift ? (cell.isShift === 'keep' ? ' cpv2-shift cpv2-shift-keep' : cell.isShift === 'pred' ? ' cpv2-shift cpv2-shift-pred' : ' cpv2-shift') : ''}${cell.isUrgent ? ' cpv2-urgent' : ''}${cell.isLugg ? ' cpv2-lugg' : ''}${cell.oog ? ` cpv2-oog-${cell.oog}` : ''}${cell.isThrough ? ' cpv2-through' : ''}${cell.isShadow20 ? ' cpv2-shadow20' : ''}${podMode && (cell.isThrough || cell.isShadow20) ? ' cpv2-load' : ''}`}
                        style={style}
                      >
                        {/* 2.38 (검수사): 엠티 동그라미 제거 — 20ft=e · 40ft=E 글자만 */}
                        {_mkE ? displayMark + 'E' : displayMark}
                        {/* 3.7 (검수사 «세자표기가 확실하니» · «3자가 구석에서 가운데로 가서 이상합니다»):
                            종류는 칸 가운데 그대로, 목적지 3자는 **오른쪽 위 구석**. 굵기는 안 쓴다(겹쳐 보인다). */}
                        {podLen > 0 && _podCell && <i className={`cpv2-pod cpv2-pod-${podLen}`}>{cell.colorKey.slice(0, podLen)}</i>}
                        {cell.isUrgent && <i className="cpv2-um">▲</i>}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="cpv2-tier-labels">
              {STANDARD_DECK.map((t) => (
                <span key={t} className={deckTiers.includes(t) ? '' : 'cpv2-invisible-label'}>
                  {String(t).padStart(2, '0')}
                </span>
              ))}
            </div>
          </div>
        </div>
        {/*  ★ 3.36 (검수사 확답 2026-09-09 «윗줄을 맞춘다») — **홀드 없는 데크 전용 베이도 «빈 홀드 자리»를 같이 잡는다.**
             안 그러면 그 상자만 총 높이가 절반이라, 가운데 정렬에서 **옆 상자와 로우 표기 윗줄이 갈린다**
             (감사 실측 — 63척 중 30척 · 평균 18.6px · 최대 38.9px). 검수사 3.7-03 «상단/하단 로우 표기 위치가 일정해야 합니다.
             티어가 많고 적음에 따라 올라갔다 내려갔다 합니다» 를 되돌리는 것이라 그대로 둘 수 없었다.
             ⇒ 빈 자리를 같이 잡으면 총 높이가 같아져 **윗줄이 한 줄**이고, 그림은 상자 위 반쪽에 놓이고 아래는 빈다.
             ⚠ 해치선은 안 그린다 — 그 베이에는 해치가 없다. */}
        {nHold === 0 && globalHatch && (<>
          {/*  해치선이 먹는 자리(높이 0 + 상하 여백 3px)도 같이 잡는다 — 안 그러면 3.1px 만큼 윗줄이 남는다. */}
          <div className="cpv2-hatch-break" aria-hidden="true" style={{ visibility: 'hidden' }}></div>
          <div className="cpv2-hold-area cpv2-hold-empty" aria-hidden="true" data-share={holdShareEmpty}
               style={{ flex: `${holdShareEmpty} 1 var(--rlb)`, maxHeight: `calc(var(--cph, 999px) * ${holdShareEmpty} + var(--rlb))`, justifyContent: 'flex-end' }}>
            {/*  ★ 5.15-02 — 데크만 있는 베이도 **칸 바로 아래에 로우 번호**를 단다. 검수사 2026-11-19 «28번 베이는 하단에 로우열 표기가 없습니다.
                만약 트윈 작업이 있을시 상세베이를 접을 경우 밑부분에 로우열이 없어서 실수 할수 있습니다» · «데크만 있는 베이는 홀드가 있는 베이랑 맞추기 힘듭니다».
                18:59 «하단표기를 홀드가 있는 그열에 맞춰주시면 됩니다» — 빈 홀드 자리 **맨 아래**(flex-end)에 둔다. 빈 자리 높이가 해치 베이와 같으므로
                옆 상자의 아래 로우 줄과 한 줄에 선다. 베이 상세(PrintableBayDetail)도 이 부품이라 같이 붙는다. */}
            <div className="cpv2-row-labels cpv2-row-labels-under" style={{ paddingLeft: deckPadStyle.paddingLeft, paddingRight: deckPadStyle.paddingRight }}>
              {deckRowPos.map((rl, i) => <span key={i}>{rl}</span>)}
            </div>
          </div>
        </>)}
        {/* M6.94.14: hold 없는 베이(nHold=0)는 hatch+hold-area 숨김 (deck만) */}
        {nHold > 0 && (<>
        {/* 2.98-14: 실측 경계(hatchRows)가 있으면 열수 비례 + 홀드 그리드와 같은 패딩으로 정렬 —
            등분 막대가 «커버 크기 4.5/4.5»로 읽혀 대량 시프팅 오판을 만들었다(검수사 «판단은 눈으로»). */}
        {(() => {
          const segs = applyHatch ? hatchSegCols(hatchRows, null) : null;
          if (segs) return (
            <div className="cpv2-hatch-break" style={{ paddingLeft: holdPadStyle.paddingLeft, paddingRight: holdPadStyle.paddingRight }}>
              {segs.map((n, i) => <div key={i} className="cpv2-hatch-seg" style={{ flex: `${n} 1 0` }}></div>)}
            </div>
          );
          return (
            <div className="cpv2-hatch-break">
              {Array.from({ length: applyHatch ? Math.max(0, Math.min(3, (typeof hatchCount === 'number' ? hatchCount : 1))) : 1 }).map((_, i) => (
                <div key={i} className="cpv2-hatch-seg"></div>
              ))}
            </div>
          );
        })()}
        <div className="cpv2-hold-area" data-share={globalHatch ? globalHatch.maxHold : Math.max(holdTiers.length, 1)} style={{ flex: `${globalHatch ? globalHatch.maxHold : Math.max(holdTiers.length, 1)} 1 var(--rlb)`,
            maxHeight: `calc(var(--cph, 999px) * ${globalHatch ? globalHatch.maxHold : Math.max(holdTiers.length, 1)} + var(--rlb))` }}>
          <div
            className="cpv2-grid-row-wrap"
            style={{ width: '100%', flex: `${Math.max(holdTiers.length, 1)} 1 0` }}
          >
            <div className="cpv2-grid" style={{ paddingLeft: holdPadStyle.paddingLeft, paddingRight: holdPadStyle.paddingRight }}>
              {holdRows.map((row, ri) => (
                <div key={ri} className={`cpv2-tier-row${row.invisible ? ' cpv2-invisible-row' : ''}`}>
                  {row.cells.map((cell, ci) => {
                    if (!cell.active) return <span key={ci} className="cpv2-cell-empty"></span>;
                    if (keyCells && !cell.mark && !cell.isShadow20 && keyCells.has(_keyRT(row.tier, cell.rowLbl))) return <KeyCell key={ci} name={keyCells.get(_keyRT(row.tier, cell.rowLbl))} big={!!renderCellContent} />;   // 5.64
                    if (renderCellContent) {
                      return (
                        <span key={ci} {...(cellExtra ? cellExtra(cell, row.tier) : {})}
                          className={[`cpv2-cell${cell.isXray ? ' cpv2-xray' : ''}${cell.isShift ? (cell.isShift === 'keep' ? ' cpv2-shift cpv2-shift-keep' : cell.isShift === 'pred' ? ' cpv2-shift cpv2-shift-pred' : ' cpv2-shift') : ''}${cell.isUrgent ? ' cpv2-urgent' : ''}${cell.isLugg ? ' cpv2-lugg' : ''}${cell.oog ? ` cpv2-oog-${cell.oog}` : ''}`,
                                      (cellExtra ? (cellExtra(cell, row.tier) || {}).className : '')].filter(Boolean).join(' ')}>
                          {renderCellContent(cell, row.tier)}
                          {cell.isUrgent && <i className="cpv2-um">▲</i>}
                        </span>
                      );
                    }
                    { const _sc = _podCellSimple(cell, ci); if (_sc) return _sc; }
                    const bg = cell.colorKey && colorMap[cell.colorKey];
                    let style;
                    //  ★ 3.7 — 무늬를 버리고 **목적지 고정 바탕색**을 쓴다(검수사 «격자를 없앱니다… 목적지별 색으로»).
                    //    특수화물도 목적지색을 바탕에 깔고 종류는 가운데 글자가 말한다(«표기문자만 기록합니다»).
                    //    쓸 수 있는 칸인지는 여기서 한 번만 가른다 — 통과·그림자·X 는 제 회색이 뜻을 갖는다.
                    const _podCell = podMode && !cell.isShadow20 && !cell.isThrough && cell.mark !== 'X' && !!cell.colorKey;
                    const _podBg = _podCell ? podBgOf(cell.colorKey, 'loading') : '';
                    if (cell.isShadow20) {
                      // M6.86.8.19: 짝수 20ft shadow = 회색 빈 셀 (자리 차지, 글자 없음)
                      style = { background: podMode ? '#b0b4b8' : '#e5e7eb', color: 'transparent' };
                    } else if (cell.isThrough) {
                      //  3.7: 선적 플랜에서는 통과화물 회색을 **목적지색 띠 밖으로** 내린다.
                      //    목적지색은 명도 240~190 인데 종전 회색 #d4d4d8 은 명도 212 라 그 한가운데였다 —
                      //    흑백 레이저에서 «남의 짐»이 청도(230)·다바오(220) 와 같은 농도로 찍힌다.
                      //    검수사 «표기가 틀리면 선적 오류를 유발 합니다». 양하는 종전 그대로 둔다.
                      style = podMode
                        ? { background: '#9aa0a6', color: '#18181b' }   // 명도 159 — 목적지 최하 190 보다 31 낮다
                        : { background: '#d4d4d8', color: '#9ca3af' };  // 통과화물 = 회색 · 5.15-03: X 글자도 선적처럼 옅은 회색(검수사 «X표가 너무 진하고 굵습니다»)
                    } else if (bg) {  /* M6.94.35: 특수마크(엠티 리퍼 R/E 등)도 평택분이면 목적지 색 적용. 통과화물은 위 isThrough에서 회색 처리됨 */
                      // 2.38-01 검수사 확정 — **칠은 «리스트가 풀이냐»로 정하고, 색은 특수화물이 우선이다.**
                      //   ㉠ «카고플랜에서 F만이 아니고 리스트에서 F여야만 합니다. 이유는 DG TK FR OT로
                      //      표기되면 풀로 안보일수 있으니까요» → 마크가 아니라 isFull(fe 가 E 가 아님)로 가른다.
                      //   ㉡ «기존 특수화물에 고유색이 있지 않았나요?» → 있다. 별첨2 범례의 그 색을 그림에도 쓴다.
                      //      특수화물은 제 색(DG 빨강·리퍼 청록·FR 초록·OT 보라·TK 주황)으로 칠하고,
                      //      일반 화물만 목적지/선사 색을 쓴다. 범례와 그림이 같은 값을 본다.
                      //   ㉢ X(옆 짝수 40피트가 차지한 홀수 자리)는 자기 셀이 아니라 isFull이 안 붙어
                      //      40피트가 풀이어도 안 칠한다 — «풀이라고 해도 홀수베이에는 셀색을 넣지 않습니다».
                      // 칠은 풀에만, 글자는 언제나 검정. 특수화물은 제 연한 색, 일반 풀은 하늘색.
                      // 엠티·X는 안 칠하고 검정 글자만 남는다(X = 옆 짝수 40피트가 차지한 홀수 자리).
                      //  3.7: **엠티도 목적지색을 깐다.** 종전엔 «칠했나»가 풀/엠티를 갈랐지만
                      //    이제 가운데 글자(F · e · E)가 그것을 말하므로, 바탕색은 목적지 하나만 뜻한다.
                      //    목적지를 모르는 칸만 종전 규칙(풀=하늘색/특수색 · 엠티=흰)으로 돌아간다.
                      //  3.7: 선적 플랜에서 바탕색은 **목적지 하나만** 뜻한다.
                      //    종전 «풀=하늘색·특수화물=제 색» 칠은 목적지색과 같은 자리를 다투고,
                      //    별첨2 견본이 그림에 없는 색을 보이게 만들어 범례가 거짓말이 된다.
                      //    풀·엠티는 가운데 글자(F·e·E)가 이미 말하므로 칠이 필요 없다(검수사 «표기자로도 확인이 됩니다»).
                      //    양하(podMode 아님)는 종전 그대로다.
                      //  3.39: 선적도 «칠했나»가 풀·엠티를 말한다 — 칠한 칸=풀 · 테두리만=엠티(검수사 확정 «B»).
                      //    목적지색은 그대로 두 경우 다 쓰므로 목적지 구분을 잃지 않는다.
                      //    목적지를 모르는 칸은 종전 규칙(풀=하늘색/특수색 · 엠티=흰)으로 돌아간다.
                      style = podMode
                        ? { ...podFeStyle(_podBg, cell.isFull, SPECIAL_FILL[cell.mark] || PLAIN_FULL_BG), color: MARK_FG }
                        : (cell.isFull
                          ? { background: SPECIAL_FILL[cell.mark] || PLAIN_FULL_BG, color: MARK_FG }
                          : { color: MARK_FG });
                    }
                    //  5.15-03 — X(옆 40피트가 차지)는 칠·목적지와 상관없이 글자를 옅은 회색으로(검수사 «X표가 너무 진하고 굵습니다»).
                    //    위 갈래들이 X 칸에 인라인 color(MARK_FG 검정 등)를 직접 박아 CSS 를 이겼다 — 라이브 STSE 양하 306칸 실측.
                    if (cell.mark === 'X' && style) style = { ...style, color: '#9ca3af' };
                    const displayMark = cell.isShadow20 ? '' : (cell.mark || '');
                    //  3.7: DG·FR·OT·TK 는 종전에 «칠했나»로 풀/엠티를 말했는데 선적에서 그 칠을 없앴다.
                    //    검수사 «표기 크기를 조금 줄이면 안되나요?» — 세 글자(DGF·DGE…)로 적고 그 칸만 글자를 2/3 로 줄인다.
                    //    3자 × 0.75em × 2/3 = 1.5em 이라 **지금 DG 가 쓰는 폭과 똑같다** — 칸 자리 계산이 안 바뀐다.
                    //    리퍼는 이미 RF·RE 로 갈려 있어 그대로 둔다.
                    //  3.7-02: 엠티일 때만 E 를 붙인다 — 풀은 글자 그대로가 곧 풀이다.
                    const _mkE = podMode && FE_MARKS.has(displayMark) && !cell.isFull;
                    const _mk3 = _mkE;
                    //  3.27: 좌우 가르기에서 **두 글자 표기만** 0.78배로 줄여 오른쪽 코드 자리를 낸다.
                    //    한 글자(F·e·E·X)는 좁아 그대로 두고, 세 글자(DGE 류)는 폭이 없어 좌우로 못 가른다(아래 CSS).
                    const _mk2 = !_mkE && String(displayMark).length === 2;
                    return (
                      <span
                        key={ci}
                        className={`cpv2-cell${cell.mark && !cell.isShadow20 ? ` cpv2-mark-${cell.mark}` : ''}${_mk3 ? ' cpv2-mark3' : ''}${_mk2 ? ' cpv2-mark2' : ''}${cell.isXray ? ' cpv2-xray' : ''}${cell.isShift ? (cell.isShift === 'keep' ? ' cpv2-shift cpv2-shift-keep' : cell.isShift === 'pred' ? ' cpv2-shift cpv2-shift-pred' : ' cpv2-shift') : ''}${cell.isUrgent ? ' cpv2-urgent' : ''}${cell.isLugg ? ' cpv2-lugg' : ''}${cell.oog ? ` cpv2-oog-${cell.oog}` : ''}${cell.isThrough ? ' cpv2-through' : ''}${cell.isShadow20 ? ' cpv2-shadow20' : ''}${podMode && (cell.isThrough || cell.isShadow20) ? ' cpv2-load' : ''}`}
                        style={style}
                      >
                        {/* 2.38 (검수사): 엠티 동그라미 제거 — 20ft=e · 40ft=E 글자만 */}
                        {_mkE ? displayMark + 'E' : displayMark}
                        {/* 3.7 (검수사 «세자표기가 확실하니» · «3자가 구석에서 가운데로 가서 이상합니다»):
                            종류는 칸 가운데 그대로, 목적지 3자는 **오른쪽 위 구석**. 굵기는 안 쓴다(겹쳐 보인다). */}
                        {podLen > 0 && _podCell && <i className={`cpv2-pod cpv2-pod-${podLen}`}>{cell.colorKey.slice(0, podLen)}</i>}
                        {cell.isUrgent && <i className="cpv2-um">▲</i>}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="cpv2-tier-labels">
              {STANDARD_HOLD.map((t) => (
                <span key={t} className={holdTiers.includes(t) ? '' : 'cpv2-invisible-label'}>
                  {String(t).padStart(2, '0')}
                </span>
              ))}
            </div>
          </div>
          {/* V7.58: 홀드는 위가 해치선에 붙음 — 단수 부족분은 아래 spacer */}
          {globalHatch && globalHatch.maxHold > holdTiers.length && (
            <div className="cpv2-tier-spacer" style={{ flex: `${globalHatch.maxHold - holdTiers.length} 1 0` }}></div>
          )}
          {/*  3.7-03: 아래 로우 표기도 여백칸 **밖**으로 — 홀드 단이 적어도 맨 아래 같은 줄에 선다. */}
          {nHold > 0 ? (
            <div className="cpv2-row-labels" style={{ paddingLeft: holdPadStyle.paddingLeft, paddingRight: holdPadStyle.paddingRight }}>
              {holdRowPos.map((rl, i) => <span key={i}>{rl}</span>)}
            </div>
          ) : (
            <div className="cpv2-row-labels" style={{ visibility: 'hidden' }}>
              {deckRowPos.map((rl, i) => <span key={i}>{rl}</span>)}
            </div>
          )}
        </div>
        </>)}
        {(() => {
          //  V7.58: 홀드 있는 베이는 maxDeck/maxHold spacer가 높이를 이미 통일 — 말단 spacer 불필요
          //  ★ 3.36(감사 실측) — **데크 전용 베이도 마찬가지다.** 종전엔 `nHold > 0` 일 때만 걸러서
          //    데크 전용 베이에만 이 말단 여백칸이 붙었고, 이 칸은 CSS 상한이 없어 `flex: sp 1 0` 로
          //    **남는 세로를 통째로 먹었다**. 그래서 남는 자리가 0 이 되어 `justifyContent: center` 가
          //    데크 전용 베이에서는 아무 일도 안 했고, 옆 해치 베이만 내려가 **윗줄이 갈렸다**
          //    (감사 실측 — 수리 전과 같은 30척 · 평균 19.2px · 최대 39.6px).
          //    이제 maxSide 몫이 두 영역의 높이를 이미 통일하므로 이 칸은 어느 쪽에도 필요 없다.
          if (globalHatch) return null;
          const used = deckTiers.length + (nHold > 0 ? holdTiers.length : 0);
          const sp = Math.max(0, (globalMaxTier || used) - used);
          return sp > 0 ? <div className="cpv2-tier-spacer" style={{ flex: `${sp} 1 0` }}></div> : null;
        })()}
      </div>
    </div>
  );
}

// ------------------------------------------------------------
// 메인 컴포넌트
// ------------------------------------------------------------
const IS_TOUCH_DEVICE = typeof window !== 'undefined' && (('ontouchstart' in window) || ((navigator.maxTouchPoints || 0) > 0));

//  5.03: 맞춤 배율 순수 계산 — 보이는 영역(visualViewport 우선, 브라우저 핀치 배율은 되돌려 레이아웃 크기로)과 도면 자연 크기만으로 정한다.
//   상한 1(넓은 화면에서 키우지 않음) · 폰 세로면 90도 돌려 맞춘다(2.11-01). 시험은 tools/smoke_b50300.cjs.
export function cpv2ViewSize(win) {
  const W = win || (typeof window !== 'undefined' ? window : null);
  if (!W) return { w: 1280, h: 800 };
  const vv = W.visualViewport;
  if (vv && vv.width > 0 && vv.height > 0) { const sc = vv.scale || 1; return { w: vv.width * sc, h: vv.height * sc }; }
  return { w: W.innerWidth, h: W.innerHeight };
}
export function cpv2FitScale(w, h, view, barH) {
  const availW = view.w - 16, availH = view.h - barH - 12;
  const rot = (view.h > view.w) && (w > h);
  const fit = rot ? Math.min(availH / w, availW / h) : Math.min(availW / w, availH / h);
  return { rot, fit: Math.max(0.15, Math.min(1, +fit.toFixed(3))) };
}

export default function PrintableCargoPlanV2({
  /*  ★ 3.33 — **콘앱 카고플랜은 줄을 통째로 거울에 비춘다 — 선수가 왼쪽으로 간다.**
      검수사 확정 2026-09-08 — «콘앱의 카고플랜을 뒤집어 주세요» · «검수앱의 카고플랜과 역방향으로» ·
      «콘앱은 검수 카고플랜을 뒤집은 형태» · «거울에 비친것 처럼» · «우측으로» · «낮은베이부터 높은베이로».
      이유 — «콘 인력이 보던 것이 검수앱과 반대였음».
      검수앱(`cargoPlanCore.autoPageLayout` — «각 행 내부: 큰 번호 좌측, 카스피 정답»)은 한 줄이
      21 (22)23 · 17 (18)19 · … · 01 (02)03 이라 **오른쪽에서 왼쪽으로** 읽는다.
      콘앱은 그 거울이므로 01 (02)03 · 05 (06)07 · … · 21 (22)23 — **왼쪽에서 오른쪽으로** 읽는다.
    ⇒ **줄 하나를 통째로 뒤집는다(별첨·빈 칸까지 함께).** 아래 render 의 `cpv2-page-row` 한 곳뿐이다.
    ⚠ 안 건드리는 것 — ①칸(열) 좌우(10 08 06 … 09 그대로) ②한 칸 안 위·아래(17 위 · (18)19 아래).
      둘 다 내가 한 번씩 잘못 손댔다가 검수사가 바로잡아 주신 자리다.
    ⚠ 별첨은 «배 그림이 아니라 표»지만 **줄 안의 한 칸**이라 같이 간다. 상자만 뒤집으면 별첨이
      아랫줄 왼쪽에 남아 배 그림이 1~2칸 들여쓰기 되고, 검수앱에서 «읽기가 끝나는 쪽»이던 자리가
      콘앱에서는 «읽기가 시작되는 쪽»이 된다 — 거울이 아니다(감사 실측, 두 줄짜리 배 전부).
    ⚠ 기본값 false — 검수앱 화면·인쇄는 한 픽셀도 안 바뀐다. 콘앱만 켠다. */
  flipBays = false,
  containers = [],
  structureContainers = null,
  legendContainers = null,   // V8.87: 별첨 전용 목록(리스트=검수 대상 기준). 없으면 containers 폴백(하위호환).
  shipImo,
  shipName,
  voyNo,
  voyageInfo,
  mode = 'discharge',
  xrayMap = {},
  shiftingMap = {},   // V8.98: 쉬프팅(재적부) { cn: {from,to} } — 셀 ◆ 마크 + 헤더 카운트
  keepOnboard = null,   // 4.48 감사(상 3): 선사 지시 본선 잔류(voyage.keepOnboard) — 양하 평택분(머리·베이 칸 수·별첨)에서 뺀다. 없으면 지도 안의 예보 칸(isKeepShift)만으로 뺀다.
  shiftStatus = '',   // 4.13: 시프팅 상태 말(미확정·확정·불일치·예측) — 머리 «쉬프팅 5 미확정». 없으면 종전 그대로(utils.shiftEvidenceOf 가 정한다)
  pod: explicitPod,
  inspector = '',   // 4.32: 머리줄에 찍을 로그인한 사람 이름(없으면 빈칸)
  keyInfo = null,   // 5.64: 막힌 키자리(keySlots.keySlotInfoOf) — 선적 플랜에만 X·«키»
  duo = null,   // ★ ConeOne 2.60 — 콘앱 첫 화면이 넘긴다 {mode, tabs:[{mode,label}], onPick}. 없으면(검수앱) 아무것도 안 그린다.
  onClose,
  onPrinted = null,
}) {
  // M6.94.26: mode별 항차 선택 (카고플랜1과 통일).
  //   선적 카고플랜인데 양하 항차(voy_d)가 표시되던 버그 fix.
  //   양하 → voy_d, 선적 → voy_l, 폴백 → voy. voyNo prop이 명시되면 그것 우선.
  const _voyD = voyageInfo?.voy_d || '';
  const _voyL = voyageInfo?.voy_l || '';
  const _voyGeneric = voyageInfo?.voy || '';
  let _voyByMode;
  if (mode === 'discharge') _voyByMode = _voyD || _voyGeneric;
  else if (mode === 'loading') _voyByMode = _voyL || _voyGeneric;
  else _voyByMode = (_voyD && _voyL && _voyD !== _voyL) ? `양하 ${_voyD} / 선적 ${_voyL}` : (_voyD || _voyL || _voyGeneric);
  const effVoyNo = voyNo || _voyByMode || '-';
  const shiftCount = Object.keys(shiftingMap || {}).length;   // V8.98
  //  ★ 4.16 (§7.8-② · Fable 판정 ⑥): 예측(확정 아님) 칸 수 — 머리 «쉬프팅 ◆N ◇M» · 바닥글 «◇ 예측(확정 아님)». 판정은 cargoPlanCore.isPredShift 한 벌.
  const shiftPredCount = Object.values(shiftingMap || {}).filter(isPredShift).length;
  //  ★ 4.48: 선사 지시 본선 잔류의 시프팅 예보(노란 ◆) — 확정·예측과 따로 센다(«쉬프팅 ◆62 예보◆2»). 작업분 합(평택분 + 시프팅)에는 들어간다.
  const shiftKeepCount = Object.values(shiftingMap || {}).filter(isKeepShift).length;
  const shiftConfCount = shiftCount - shiftPredCount - shiftKeepCount;
  //  ★ 2.83 (검수사 지시 2026-08-29) — *«카고플랜이던지 양하 선적등 갯수가 기록되는부분에
  //    시프팅 갯수도 포함시켜 주시기 바랍니다. 양하279 시프팅95 합 374개 이런식으로.
  //    그래야 **작업량 계산**도 편할것이고 **콘 작업하는 사람**도 콘계산 하는데 도움이 될것입니다»*
  //    종전엔 머리에 «쉬프팅 95» 만 따로 떠 있어 평택분과 더해 보려면 사람이 암산해야 했다.
  //    ⚠ 평택분 판정은 아래 matchPodC 와 **같은 규칙**이어야 한다 — 두 벌이 갈리면 합이 안 맞는다.
  //      그래서 여기서 세지 않고, matchPodC 가 정의된 뒤(_ptkCount) 계산한다.
  // V9.03: 긴급/수화물 카운트 — 컨테이너 플래그(c.urgent/c.lugg) 기반 (예보 저장 시 태깅됨)
  const urgentCount = (containers || []).filter(c => c && c.urgent).length;
  const luggCount = (containers || []).filter(c => c && c.lugg).length;
  // V8.45-02: 골격(구조) 판정 전용 컨 — 양하+선적 합본. 없으면 containers 폴백(하위호환).
  const structCont = (structureContainers && structureContainers.length) ? structureContainers : containers;
  // 베이사전 + v5 매트릭스 로딩
  const dictData = useMemo(() => {
    if (!shipImo && !shipName) return null;
    // V7.01: 계열 대체 시 베이 수 비교용으로 현재 EDI의 실제 베이 수를 넘김
    const ediBayCount = (() => {
      const s = new Set();
      for (const c of (structCont || [])) {
        const n = parseInt(c.bay, 10);
        if (Number.isFinite(n) && n > 0) s.add(n);
      }
      return s.size;
    })();
    // V8.22: 빌더와 동일한 코드 신원으로도 조회 → code≠선박명(DJCT 등) user 매트릭스 반영.
    const _vslCode = extractShipMetaFromVoyage({ info: voyageInfo })?.code || '';
    // TallyOne 1.13-02: 신원 검증용 — 코드가 콜사인 앞4자로 추론될 수 있어 사전 항목이 남의 배일 수 있다.
    const baseDict = getShipBayDictData(shipImo, shipName, {
      ediBayCount, vslCode: _vslCode,
      callsign: voyageInfo?.callsign || '', vslFull: voyageInfo?.vslFull || shipName || '',
    });
    if (!baseDict) return null;
    // M6.94.0 사용자 원칙 1: source='user'면 enrichBayDef가 즉시 entry 반환 (어떤 보강도 안 함).
    //   AI 임시 베이사전 (v2/v5/firebase 등)일 때만 EDI 자동 채움 등 보강 동작.
    // TallyOne 1.11-01: 정본 판정은 조회 경로(source)가 아니라 항목 안쪽(isUserOwnedBayDict). Firebase 경유 정본이 자동 사전 취급되던 결함.
    //   특히 아래 `_userOwned: baseDict.source === 'user'` 가 **항목의 정본 표식을 조회 경로로 덮어써**
    //   Firebase 경유일 때 cargoPlanCore의 isUserSource까지 false로 만들었다(NSFR 2026-08-06 실측).
    const _isUser = isUserOwnedBayDict(baseDict);
    const enrichedEntry = enrichBayDef({ bayDef: baseDict.bayDef }, baseDict._v5Matrix, structCont, _isUser ? 'user' : baseDict.source);
    let bayDefWithSource = { ...enrichedEntry.bayDef, source: baseDict.source, _userOwned: _isUser };
    //  ★ 5.24 매트릭스에 없는 칸의 EDI 컨은 그림용 사본만 넓혀 그린다(베이 그림과 같은 widenBayDefForDrawing 한 벌 · 정본 그대로).
    //    판정은 아래 computeBayRenderData 와 같은 코드(dictData.code)로 — 넓힌 사본에는 code 를 남기지 않는다(종전 꼴 그대로).
    try {
      const _w = widenBayDefForDrawing({ ...bayDefWithSource, code: baseDict.code || '' }, structCont || []);
      if (_w && _w.def !== undefined && _w.widened.size > 0) { const { code: _c, ...rest } = _w.def; bayDefWithSource = rest; }
    } catch (e) { console.warn('[5.24] PLAN 출력 넓혀 그리기 실패 — 정본 그대로', e); }
    return { ...baseDict, bayDef: bayDefWithSource, _userOwned: _isUser };
  }, [shipImo, shipName, structCont, voyageInfo]);
  /* ★ 4.89 (4.88-01 라이브 확인 — 출력 머리가 «PCSZ CARGO DISCHARGING PLAN» 처럼 선박코드로 찍혔다. 검수사가 정한 꼴은 «<선박명> CARGO DISCHARGING PLAN»)
       전체 선박명 — 항차 정보의 EDI 풀네임(info.vslFull) → 베이사전 항목 이름 → 넘겨받은 이름(대개 코드) 순. 자료에 있는 이름을 그대로 쓴다(선박명 임의 수정 금지).
       PDF 파일 이름은 이 값을 쓰지 않는다(코드 그대로). */
  const effShipName = String(voyageInfo?.vslFull || '').trim() || String((dictData && (dictData.name || (dictData.bayDef && dictData.bayDef.name))) || '').trim() || shipName || voyageInfo?.shipName || '';

  const matrixBays = useMemo(() => {
    const raw = dictData?._v5Matrix?.matrixBays || [];
    const v2Def = dictData?.bayDef || {};
    const deckTiersAll = v2Def.deckTiers || [];
    const holdTiersAll = v2Def.holdTiers || [];
    const baysSummary = v2Def.baysSummary || [];
    const summaryByBay = new Map();
    for (const s of baysSummary) {
      const n = Number(s.bayNo);
      if (Number.isFinite(n)) summaryByBay.set(n, s);
    }
    // EDI tier 검증
    const ediTiersByBay = new Map();
    for (const c of structCont) {
      const b = Number(c.bay);
      const t = Number(c.tier);
      if (!Number.isFinite(b) || !Number.isFinite(t)) continue;
      if (!ediTiersByBay.has(b)) ediTiersByBay.set(b, new Set());
      ediTiersByBay.get(b).add(t);
    }

    // M6.86.8.25: v5 매트릭스 없어도 v2.baysSummary로 fallback.
    //   v2.rowMaxOdd/Even으로 row 라벨 결정, cells는 비워서 hull 가득 그림.
    let bays = raw;
    if (bays.length === 0 && baysSummary.length > 0) {
      bays = baysSummary.map((s) => ({
        bayNum: Number(s.bayNo),
        cells: [], // 빈 cells → hull active 모두 가득
        hasHold: !!s.hasHold,
        hasDeck: s.hasDeck !== false,
        isStandalone: !!s.isStandalone,
      }));
    }
    // V7.00 fix: 사용자가 수정한 베이사전(baysSummary)이 있으면 그것이 정답.
    //   v5 raw에는 사용자가 베이사전에서 뺀 베이가 남아있을 수 있어(유령 베이),
    //   baysSummary에 없는 bayNum은 제외한다. (예: 4번 빼서 (4)5로 잘못 페어링되던 문제)
    //   userBayDict 보호 원칙: 사용자 정의 > v5 자동 추출.
    // V9.12: 이 보호는 '사용자가 직접 고친 사전'에만 적용한다.
    //   자동추출 사전(v2/v5/fuzzy)에서 v2.baysSummary가 v5보다 불완전한 경우가 있고
    //   (TEN JUPITER/LYTJ: v2 18베이·페어 0 vs v5 25베이·페어 8), 그때 v2로 거르면
    //   홀수 베이 3·7·11·15…가 전부 날아가 카고플랜 페어가 통째로 붕괴한다.
    //   → user 사전이면 종전대로 v2가 정답, 자동 사전이면 v5에만 있는 베이도 살린다.
    if (raw.length > 0 && baysSummary.length > 0) {
      if (isUserOwnedBayDict(dictData)) {   // TallyOne 1.11-01: 조회 경로가 아니라 정본 여부로 — v5 유령 베이 혼입 차단
        const allowed = new Set(baysSummary.map((s) => Number(s.bayNo)).filter(Number.isFinite));
        bays = raw.filter((b) => allowed.has(Number(b.bayNum)));
      } else {
        const have = new Set(raw.map((b) => Number(b.bayNum)));
        const extra = baysSummary
          .map((s) => Number(s.bayNo))
          .filter((n) => Number.isFinite(n) && n > 0 && !have.has(n))
          .map((n) => {
            const sm = summaryByBay.get(n);
            return { bayNum: n, cells: [], hasHold: !!sm?.hasHold, hasDeck: sm?.hasDeck !== false, isStandalone: !!sm?.isStandalone };
          });
        bays = [...raw, ...extra].sort((a, b) => Number(a.bayNum) - Number(b.bayNum));
      }
    }

    return bays.map((b) => {
      const summary = summaryByBay.get(b.bayNum);
      const hasDeckFromSummary = summary?.hasDeck;
      const hasHoldFromSummary = summary?.hasHold;
      const tiers = ediTiersByBay.get(b.bayNum);
      const ediTiers = tiers ? [...tiers] : [];
      const hasDeckFromEdi = ediTiers.some((t) => t >= 80);
      const hasHoldFromEdi = ediTiers.some((t) => t < 80);
      const hasDeck = hasDeckFromSummary !== undefined ? hasDeckFromSummary : (b.hasDeck !== false || hasDeckFromEdi);
      const hasHold = hasHoldFromSummary !== undefined ? hasHoldFromSummary : (b.hasHold || hasHoldFromEdi);
      const cells = b.cells ? [...b.cells].reverse() : []; // M6.90.2: cells는 아래→위 저장 → reverse로 위→아래 변환
      // M6.93.12 fix #5 (검수앱지침서 §6.2 fix #4): 베이별 summary.deckTiers/holdTiers 우선
      //   사용자가 베이별로 4단/3단 다르게 입력한 정답 보존.
      //   선박 전체 통일값(deckTiersAll/holdTiersAll)은 fallback으로만.
      const summaryDeck = (summary?.deckTiers && summary.deckTiers.length > 0)
        ? summary.deckTiers
        : (summary?.deckTiersLocal && summary.deckTiersLocal.length > 0 ? summary.deckTiersLocal : null);
      const summaryHold = (summary?.holdTiers && summary.holdTiers.length > 0)
        ? summary.holdTiers
        : (summary?.holdTiersLocal && summary.holdTiersLocal.length > 0 ? summary.holdTiersLocal : null);
      const deckTiers = hasDeck ? (summaryDeck ? summaryDeck.map(Number) : deckTiersAll) : [];
      const holdTiers = hasHold ? (summaryHold ? summaryHold.map(Number) : holdTiersAll) : [];
      const nDeck = deckTiers.length;
      const nHold = holdTiers.length;
      // M6.93.12 fix #5b: deck/hold cells도 summary 우선
      const summaryDeckCells = (summary?.deckCells && summary.deckCells.length > 0) ? summary.deckCells : null;
      const summaryHoldCells = (summary?.holdCells && summary.holdCells.length > 0) ? summary.holdCells : null;
      const deckCells = summaryDeckCells
        ? summaryDeckCells.slice(0, nDeck).map(Number)
        : (nDeck > 0 ? cells.slice(0, nDeck) : []);
      const holdCells = summaryHoldCells
        ? summaryHoldCells.slice(0, nHold).map(Number)
        : (nHold > 0 ? cells.slice(nDeck, nDeck + nHold) : []);
      return {
        ...b,
        hasDeck,
        hasHold,
        deckCells,
        holdCells,
        deckTiers,
        holdTiers,
        // V7.98-11: pairEven 전파 — autoPairBays가 짝수 별도 엔트리 없이 페어 인식하도록.
        //   baysSummary(matrixToBayDictEntry)엔 pairEven이 직렬화돼 있으나 여기서 누락돼,
        //   매트릭스 빌더로 만든 페어가 "3 (4)5" 대신 "3 5"로 붕괴하던 버그.
        pairEven: summary?.pairEven || b.pairEven || null,
        isStandalone: summary?.isStandalone || b.isStandalone || false,
      };
    });
  }, [dictData, containers]);

  // POD 추론 (양하 모드)
  const pod = useMemo(() => {
    if (explicitPod) return explicitPod;
    const counts = {};
    for (const c of containers) {
      const p = c.pod;
      if (p) counts[p] = (counts[p] || 0) + 1;
    }
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return sorted[0]?.[0] || 'KRPTK';
  }, [containers, explicitPod]);

  // M6.81 알고리즘 적용
  const { trios, singles } = useMemo(() => autoPairBays(matrixBays), [matrixBays]);
  const pdfBays = useMemo(() => generatePdfBays(matrixBays, trios, singles), [matrixBays, trios, singles]);
  // 지침서 4.5: deck-only(hold 없는) 단독 베이는 하단 배치 → autoPageLayout에 전달
  const deckOnlyKeys = useMemo(() => {
    const s = new Set();
    for (const [key, pb] of Object.entries(pdfBays || {})) {
      if (pb && (!pb.hold_t || pb.hold_t.length === 0)) {
        const m = key.startsWith('(') ? key.replace('(', '').replace(')', '').slice(2) : key;
        s.add(parseInt(m, 10));
        s.add(key);
      }
    }
    return s;
  }, [pdfBays]);
  const layout = useMemo(() => autoPageLayout(trios, singles, 5, deckOnlyKeys), [trios, singles, deckOnlyKeys]);
  const posMap = useMemo(() => buildPosMap(containers), [containers]);
  // ★ 1.63: 별첨 글자 크기를 **칸 폭에 맞춘다** (검수사 확정 — "열과 폭 비율만 정하면 어떤 형태든 맞을 것").
  //   별첨 칸 폭 = 페이지 폭 ÷ 줄당 박스 수. 박스가 많을수록 칸이 좁으니 글자도 같이 줄여야 한다.
  //   실측 기준점: 줄당 9칸(HAYN 17베이)에서 8px 가 지금 보기 좋다 → 9칸=8px 로 놓고 반비례.
  //   너무 작아지지 않게 5.5px 바닥, 너무 커지지 않게 9.5px 천장을 둔다.
  //  3.7-05: 그린 뒤 별첨 상자를 실제로 재서 맞춘다 — 계산만으로는 배마다 어긋난다.
  const pageRef = useRef(null);
  //  4.32 — 머리줄 작업자 이름 · 인쇄 직전 질문 창 · 짝 장 복제(인쇄할 때만). 훅은 아래 조기 return 보다 위에 둔다.
  const [wkDlg, setWkDlg] = useState(false);
  const [wkMe, setWkMe] = useState(String(inspector || ''));
  const wkNamesRef = useRef([]);
  //  4.64 — 지금 근무 조(주간·야간)에 등록된 호기별 근무자 이름을 호기 순으로. 등록이 없거나 지금이 등록된 조 밖이면 빈 목록.
  const wkCrewNow = (info) => {
    try {
      const segs = crewSegments(info || {});
      const now = Date.now();
      const sg = crewSegmentAt(segs, now);   // 5.26 감사 중1: 관리자로 돌아간 호기는 빼고(구간 판정 한 벌)
      return sg ? Object.keys(sg.cranes).map(Number).sort((a, b) => a - b).map((k) => sg.cranes[k]) : [];
    } catch (e) { console.warn('[4.64] 조 등록 근무자를 읽지 못했습니다', e); return []; }
  };
  useEffect(() => installClonePrint(() => (pageRef.current ? pageRef.current.closest('.cpv2-zoom-wrap') : null), () => wkNamesRef.current), []);
  //  ★ 3.27 — 별첨은 **평상시 크기로 한 칸에 안 들어갈 때만** 빈 칸으로 나눈다.
  //    검수사 확정 2026-09-08 — *«최대한 한곳에 모으되 넘치거나 잘림 겹침이 생기면 빈곳을 이용해
  //    보기 좋게 만든다»* · *«나눔건은 조건이 한칸에 표기 불가능할 경우만입니다»* ·
  //    *«축소기능 사용 안하고 평상시대로 사용하면서»* · *«오늘 본건 1칸 별첨 2개 2칸1개가 맞습니다»*.
  //    ⇒ 계산으로 미리 정하지 않는다(3.7-05 의 문턱 7.0 이 XTPG 539E 를 7.2px 로 «읽을 만하다» 판정해
  //      빈 칸을 옆에 두고도 한 칸에 몰아넣었고 별첨1 합계 줄이 잘렸다). 한 칸으로 그려 보고
  //      **줄이지 않은 크기로 넘치면** 그때 나눈다. 나눌 빈 칸이 없으면 그때만 줄인다(마지막 수단).
  const [legSplit, setLegSplit] = useState(false);
  const legEmptyRef = useRef(0);
  useLayoutEffect(() => {
    const r = fitLegendBoxes(pageRef.current) || {};
    if (!legSplit && r.tight > 0 && legEmptyRef.current >= 2) setLegSplit(true);
  });
  //  ⚠ voyNo 는 호출부 다섯 중 하나만 넘긴다(감사 실측) — 항차가 바뀌어도 안 움직인다.
  //    effVoyNo 는 항차에서 실제로 유도한 값이라 이것을 본다. 나눔 상태와 «빈 칸 수»를 같이 되돌린다.
  useEffect(() => { setLegSplit(false); legEmptyRef.current = 0; }, [effVoyNo, mode]);

  //  ★ 3.27 — 옛 legendFont(«줄당 박스 수»로 정하던 별첨 글자 크기)를 걷었다.
  //    쓰던 곳이 «단독 베이 아래 반쪽에 별첨3 을 또 그리는» 자리 하나뿐이었고 그 자리를 없앴다.
  //    별첨 글자 크기는 이제 legendFontFor(줄 수) 한 벌이다 — 두 벌이면 같은 표가 자리마다 다른 크기로 나온다(규범 §4-4).

  // 박스별 카운트 (M6.86.8.4: M6.81 정답 포맷)
  //   단독 베이 (single + trio top) = 총합 단일 숫자
  //   페어 박스 (trio pair) = "20피트 / 40피트 / 45피트"
  //   사이즈 판정: ISO 라벨 우선 (45XX → 45, 4XXX → 40, 그 외 → 20)
  // M6.90.1: ISO 6346 표준 사이즈 판정 — 첫 자가 사이즈 코드.
  //   ISO 4자리: [길이][높이][타입][변형]
  // M6.91.2: isoToLabel로 정규화 후 사이즈 결정.
  //   양하/선적이 다른 ISO 표기로 들어와도 (45GP vs L5G1 vs 4500) 일관 분류.
  //   isoToLabel: 45GP/45HC/45R1 → 40HC/40RF, L5G1 → 45HC, 22GP → 20DC 등 ISO 6346 표준 적용.
  // ★ 일괄수리(2026-11-10): 규격 길이 한 벌(tallyReport.sizeLenOf — 마감텔리 칸을 20·40·45 로 접은 것). 종전엔 라벨 앞 두 자리로 따로 갈라 L2G1·SKHU 600번대 22GP 가 마감텔리와 다른 칸에 섰다.
  const sizeOfC = sizeLenOf;
  // M6.86.8.7: 양하 별첨/카운트는 평택분(PTK)만 강제 (사용자 약속).
  //   양하 mode → POD가 PTK 포함된 것만
  //   선적 mode → POL이 PTK 포함된 것만
  // M6.94.29: 평택 판정 — 검수리스트와 동일 원칙으로 통일.
  //   "리스트에 등록(_inList)되면 무조건 평택" + EDI POL/POD가 평택이면 평택.
  //   원인: 엠티 선적 리스트는 항구 컬럼이 목적지(CNDLC 등)라 pol 인식 안 됨.
  //   하지만 EDI가 KRPTK로 증명하거나 검수 리스트에 등록돼 있으면 평택 선적분이 맞음.
  //   기존엔 pol만 봐서 엠티 285대가 별첨에서 누락됐다.
  // M6.94.34: _inList(리스트=평택)는 선적 모드에서만. 양하는 pod 평택만 인정.
  //   (양하에서 _inList 인정 시 타항 양하분 PHDVO 등이 평택으로 잘못 잡힘)
  //  ★ 4.48 감사(상 3) — 본선 잔류 컨은 평택에서 안 내린다. EDI POD 가 평택이어도 양하 평택분이 아니다(머리 «양하 317» 이 두 대를 양하와 시프팅 예보에 두 번 셌다 — 맞는 값 315 · 작업분 379).
  const _keepCns = (() => { const k = new Set(Object.keys(keepOnboardOf({ keepOnboard }))); for (const [cn, e] of Object.entries(shiftingMap || {})) if (isKeepShift(e)) k.add(String((e && e.cn) || cn)); return k; })();
  const _keepSig = [..._keepCns].sort().join(',');
  //  ★ 4.48-03 — 본선 잔류 지시는 «예정»이다(검수사 2026-10-24 20:07 «예정으로만 남겨도 되는걸 실제처럼 수정해서 그렇습니다») — 양하 평택분은 자료대로(EDI·리스트 317) 센다.
  //    노란 ◆ 예보 칸은 그대로 그리되, 그 칸이 양하분에도 들면 «작업분» 에서 한 번만 센다(_keepPtkN).
  //    플래너가 확정한 시프팅(파란 ◆ — 선사 시프팅 목록)은 양하 평택분이 아니다(유닛 한 벌 ptkDischargeUnitsOf 의 isShiftOffPtk 와 같은 답 — EDI POD 가 아직 평택이어도).
  const _confShiftCns = mode === 'discharge' ? new Set(Object.entries(shiftingMap || {}).filter(([k, e]) => k && !String(k).startsWith('_') && e && !isPredShift(e) && !isKeepShift(e)).map(([k, e]) => String((e && e.cn) || k))) : new Set();
  const matchPodC = (c) => _isPtkOne(c, mode) && !(c && _confShiftCns.has(c.cn));   // 3.60-19: 한 벌(선적 리스트 등재라도 EDI 통과화물이면 제외 — 별첨·머리 합계가 화면과 같은 수)
  const _confSig = [..._confShiftCns].sort().join(',');   // 4.48-03: 확정 시프팅이 바뀌면 칸 수도
  //  2.83: 머리 합계용 평택분 대수 — **별첨·베이 카운트와 같은 판정(matchPodC)** 을 쓴다.
  const _ptkCount = (containers || []).filter((c) => c && matchPodC(c)).length;
  const _keepPtkN = mode === 'discharge' ? (containers || []).filter((c) => c && matchPodC(c) && _keepCns.has(c.cn) && isKeepShift((shiftingMap || {})[c.cn])).length : 0;   // 4.48-03: 양하분이면서 예보 칸
  const _workN = _ptkCount + shiftCount - _keepPtkN;
  const boxCounts = useMemo(() => {
    const matchBay = (c, num) => Number(c.bay) === num;
    const byBay = new Map();
    for (const c of containers) {
      if (!matchPodC(c)) continue;
      const n = Number(c.bay);
      if (!Number.isFinite(n)) continue;
      if (!byBay.has(n)) byBay.set(n, { '20': 0, '40': 0, '45': 0 });
      byBay.get(n)[sizeOfC(c)]++;
    }
    const get = (n) => byBay.get(n) || { '20': 0, '40': 0, '45': 0 };
    const counts = {};
    trios.forEach(([top, pair]) => {
      const topOdd = parseInt(top, 10);
      const dt = get(topOdd);
      counts[top] = String(dt['20'] + dt['40'] + dt['45']);
      const m = pair.replace('(', '').replace(')', '');
      const even = parseInt(m.slice(0, 2), 10);
      const odd = parseInt(m.slice(2), 10);
      const de = get(even), doB = get(odd);
      counts[pair] = `${de['20'] + doB['20']} / ${de['40'] + doB['40']} / ${de['45'] + doB['45']}`;
    });
    singles.forEach((s) => {
      const d = get(parseInt(s, 10));
      counts[s] = String(d['20'] + d['40'] + d['45']);
    });
    return counts;
  }, [trios, singles, containers, pod, _keepSig, _confSig, mode]);   // 4.48: 본선 잔류가 바뀌면 칸 수도 · 4.48-03: 확정 시프팅도

  // M6.92.0: 공통 색 함수 (utils.js) 사용 — 베이플랜/카고플랜/베이상세 통일
  const colorMap = useMemo(() => buildContainerColorMap(containers, mode), [containers, mode]);
  const getColorKey = (c) => getContainerColorKey(c, mode);
  // 3.2: 목적지(POD)별 무늬 — 선적 평택분 POD 가 둘 이상일 때만(최다 POD 무늬 없음). 그림에 실린 컨(containers)으로 센다 — 칸과 범례가 같은 표를 본다.
  //  3.7: 목적지색은 선적 플랜에서만 나간다(문지기는 utils.podBgOf 안에도 한 벌 더 있다).
  const podMode = mode === 'loading';
  //  3.7: 세 글자를 칸에 적을 수 있는지 — 검수사가 보고 «세자표기가 확실하니»라고 한 칸이 --mf 9.6px 였다.
  //    넓은 배(MCSC 급)는 --mf 가 5px 까지 떨어져 코드가 2.3pt 로 찍히고 가운데 글자와 겹친다.
  //    그런 배는 코드를 접고 색과 별첨1 로만 읽는다 — 못 읽을 글자를 찍는 것이 더 나쁘다.
  // M6.86.8.14: 통과화물 판정 — 양하 mode에서 c.pod가 PTK 아니면 통과, 선적은 c.pol이 PTK 아니면 통과
  const getIsThrough = (c) => !matchPodC(c);

  // M6.86.8.6: 선사별 / 화물종류별 / POD별 카운트
  const legends = useMemo(() => {
    const carrierCounts = new Map();
    const cargoCounts = new Map();
    const podCounts = new Map();
    // V8.44: 별첨3 — 규격(20/40/45)별 Full/Empty 카운트 (평택분만, 기존 별첨 원칙 동일).
    const feCounts = { '20': { F: 0, E: 0 }, '40': { F: 0, E: 0 }, '45': { F: 0, E: 0 } };
    let emptyRf = 0;   // 4.15-01: 엠티 중 리퍼 엠티(isEmptyReefer) — 별첨3 아래 «엠티 N(일반 · 리퍼 엠티)» 한 줄. Reefer 줄에는 안 더한다
    const addTo = (map, key, size) => {
      if (!map.has(key)) map.set(key, { '20': 0, '40': 0, '45': 0, total: 0 });
      const e = map.get(key);
      e[size]++;
      e.total++;
    };
    // V8.87: 별첨은 리스트(검수 대상) 기준 — 카고플랜 그림(containers)은 베이 있는 컨만이라
    //   베이 미배정 리스트 컨(터미널 PRE 등)이 별첨에서 통째로 빠지던 문제 해결.
    //   legendContainers(검수앱 ptkContainers / 콘앱 records 합본)가 오면 그걸로 집계.
    //  3.26: 자리(부킹 `__BOOK_`·PRE `__SLOT_`)가 있으면 **자리(계획)가 별첨**이고, 그 자리를 채운 실번호는 자리 수만큼 뺀다(utils.legendItemsOf 한 벌).
    //    종전 V8.86 «자리는 별첨에서 제외»는 cn 이 `__BOOK_` 인 자리를 못 걸러 실번호와 두 번 세었고(SWBT 2614N 632),
    //    걸러도 리스트는 선사마다 POD·규격 칸이 비어(남성 POD 없음·동진 규격 없음) 칸(그림)과 다른 표가 됐다. 칸과 범례는 같은 표를 본다(3.2).
    const legendSrc = legendItemsOf((legendContainers && legendContainers.length) ? legendContainers : containers);
    for (const c of legendSrc) {
      if (!matchPodC(c)) continue;
      const size = sizeOfC(c);
      const carrier = (c.op && String(c.op).trim()) || 'UNK';
      addTo(carrierCounts, carrier, size);
      //  ★ 4.15-01 (검수사 2026-10-09 15:39 «리퍼 엠티 41 리퍼풀 2 -> 리퍼=2»): 화물 종류는 utils.legendCargoCatOf 한 벌 — Reefer 줄은 풀 리퍼만(isFullReefer).
      //    종전 isReeferContainer(규격) 는 4.15 에서 엠티 리퍼가 40HR 을 지키자 STSE 2669E 선적 별첨 Reefer 를 2 → 43 으로 세었다. 수석 보드 legendLiveOf 와 같은 함수.
      addTo(cargoCounts, legendCargoCatOf(c), size);
      // M6.94.29: POD 키 직접 추출 (이미 matchPodC 통과 = 평택 확정).
      //   getContainerColorKey는 pol 재검증을 하는데, 엠티는 pol이 목적지로 오염될 수 있어
      //   여기서 null이 나면 POD 별첨에서 누락됨 → POD 3자만 직접 뽑는다.
      feCounts[size][c.fe === 'E' ? 'E' : 'F']++;   // V8.44: 규격별 F/E
      if (isEmptyReefer(c)) emptyRf++;   // 4.15-01: 엠티 구분 — 총엠티 · 일반 · 리퍼 엠티
      //  3.60-11 (진단 M9): 자르기 전에 정규화(normPortCode) — 칸 색(getContainerColorKey)과 같은 목적지 글자. «NANTONG»→NTG · «PTK02»→평택(빼기).
      const podRaw = normPortCode(c.pod);
      const p3 = podRaw.length >= 5 ? podRaw.slice(2, 5) : podRaw.slice(0, 3);
      if (p3 && p3 !== 'PTK' && !isPyeongtaekPort(podRaw)) addTo(podCounts, p3, size);   // 3.60-11: 칸 색과 같은 평택 빼기(KRPYT 등)
    }
    const carriers = [...carrierCounts.entries()].sort((a, b) => b[1].total - a[1].total);
    const cargos = [...cargoCounts.entries()].sort((a, b) => {
      if (a[0] === '일반') return -1;
      if (b[0] === '일반') return 1;
      return b[1].total - a[1].total;
    });
    const pods = [...podCounts.entries()].sort((a, b) => b[1].total - a[1].total);
    return { carriers, cargos, pods, feCounts, emptyRf };
  }, [containers, legendContainers, pod, mode]);

  // 모든 베이의 렌더 데이터 미리 계산
  const renderDataMap = useMemo(() => {
    const map = {};
    const allKeys = [];
    trios.forEach(([t, p]) => {
      allKeys.push(t);
      allKeys.push(p);
    });
    singles.forEach((s) => allKeys.push(s));
    for (const key of allKeys) {
      map[key] = computeBayRenderData(key, pdfBays, matrixBays, posMap, pod, (c, p) => getMarkV2(c, p, mode), xrayMap, getColorKey, getIsThrough, dictData?.bayDef, dictData?.code, shiftingMap);
    }
    return map;
  }, [pdfBays, matrixBays, posMap, pod, mode, trios, singles]);

  // M6.94.12: 전체 베이 중 최대 칸 수 → 모든 베이 grid를 이 칸 수로 통일 (셀 폭 일치).
  //   박스 폭은 동일(flex 1), 칸 적은 베이는 빈 칸으로 채워 셀 하나 폭을 모든 베이에서 같게.
  const globalMaxCols = useMemo(() => {
    let m = 0;
    for (const d of Object.values(renderDataMap)) {
      if (d?.nDeckCols && d.nDeckCols > m) m = d.nDeckCols;
      if (d?.nHoldCols && d.nHoldCols > m) m = d.nHoldCols;
    }
    return Math.max(m, 1);
  }, [renderDataMap]);

  /*  ★ 2.90 — 칸 마크 글자 크기(--mf). 종전 9.6px 고정이라 11열 이상 배(39척 중 21척)에서
      두 글자 마크(DG·RF·RE·FR·TK)가 칸을 넘쳐 좌우가 잘렸다. 계산은 cargoPlanCore 한 벌.
      기준 폭은 **인쇄**(277mm) — 화면(min-width:1200px)은 더 넓으니 저절로 안전하다. */
  const cpMetrics = useMemo(
    () => cargoPlanMetrics(globalMaxCols, Math.max(layout[0]?.length || 1, 1)),
    [globalMaxCols, layout]);
  const markFont = cpMetrics.markFont;
  //  3.7: 목적지 코드를 몇 자로 적나 — 항차마다 갈리는 가장 짧은 길이(검수사 «동적반응으로…»).
  const _podLen0 = useMemo(() => podCodeLen(containers, mode), [containers, mode]);
  //  적을 수 있나 — **자리가 아니라 인쇄 크기**로 가른다.
  //    자리는 이미 증명돼 있다. 모서리 표식 ★◆▲ 가 모든 배에서 1.05em 으로 들어가므로(--mk),
  //    그보다 작은 코드는 어느 배에서도 모서리에 앉는다. 겹칠지 말지는 폭이 아니라 크기 문제다.
  //    자릿수가 짧을수록 크게 적는다 — 한 자면 크게 써도 자리가 남으니 좁은 배가 이것으로 산다.
  //    종이에서 3.0pt 아래로 떨어지면 못 읽으니 그때는 접고, **바닥글**에 접었다고 밝힌다(3.7-03 에서 머리글→바닥글).
  const podLen = useMemo(() => {
    if (!podMode || !_podLen0) return 0;
    const pt = markFont * POD_CODE_SCALE[_podLen0] * (285 / CPV2_PAGE_W_PRINT) / 25.4 * 72;
    //  3.7-02: 문턱 3.5 → 3.0pt. 3.7-01 이 배율을 0.95→0.62 로 내리면서 문턱은 그대로 둬,
    //    --mf 7.5px 아래 배들은 코드가 **통째로 사라졌다**(검수사 «사라진건지 안보입니다»).
        return pt >= 3.0 ? _podLen0 : 0;   // 0.70 배에서는 --mf 5.72px 부터 나온다 (3.0 ÷ 0.70 ÷ 0.75)
  }, [podMode, _podLen0, markFont]);

  // M6.94.16: 전체 베이 중 (deck tier + hold tier) 최대 → 셀 높이 고정 기준.
  //   홀드 없는 베이는 deck만 그리되 아래 spacer로 빈 공간 → deck 셀 높이를 다른 베이와 통일.
  const globalMaxTier = useMemo(() => {
    let m = 0;
    for (const d of Object.values(renderDataMap)) {
      const t = (d?.deckTiers?.length || 0) + (d?.holdTiers?.length || 0);
      if (t > m) m = t;
    }
    return Math.max(m, 1);
  }, [renderDataMap]);

  // V7.58: 해치커버 수평 정렬 기준 — 홀드가 있는 베이들의 최대 데크/홀드 단수 (사용자 확정).
  //   모든 해치 보유 베이의 deck:hold 영역을 maxDeck:maxHold 동일 비율로 → 해치선이 같은 수평선.
  //   데크는 아래(82)가 해치선에 붙으므로 부족분은 위 spacer, 홀드는 위가 붙으므로 아래 spacer.
  const globalHatch = useMemo(() => {
    let maxDeck = 0, maxHold = 0;
    for (const d of Object.values(renderDataMap)) {
      const nH = d?.holdTiers?.length || 0;
      if (nH <= 0) continue;  // deck-only 베이는 해치선이 없어 기준에서 제외
      maxDeck = Math.max(maxDeck, d?.deckTiers?.length || 0);
      maxHold = Math.max(maxHold, nH);
    }
    //  ★ 3.36 (검수사 2026-09-08 밤) — **해치커버가 세로 한가운데로.**
    //    *«여백이 좌우는 정렬이 되어 보이는데 상하가 정렬이 안되어 보입니다. 대체적으로 보면 위쪽으로 치우친거 같습니다.
    //      비율이라면 가장 큰배와 가장 작은배를 기준으로 맞춰 주시기 바랍니다»* ·
    //    *«그 적색선에 데크 와 홀드의 경계인 해치커버가 위치하면 대략 위아래 여백이 균등할듯 합니다»*
    //    종전엔 데크:홀드 = maxDeck:maxHold 라 해치선이 배마다 **16.8%~65.6%**(중앙 47.8%)로 흩어졌다(전 선단 63척 실측).
    //    ⇒ 두 몫을 **같게**(maxSide) 잡으면 어느 배든 해치가 그림의 정확히 한가운데다.
    //    감사 실측 — 해치선이 어느 배든 그림의 **정확히 50%** 가 된다(63척 전수 · 예외 0척 · 옛판은 9.1%~63.1%).
    //    ⚠ 칸 높이는 배마다 갈린다 — **작아지는 배가 25척**(최대 −25.5%)이다. 첫 기록의 «46척 → 11척»·«MAMP 6.30→7.68px» 은
    //      재현이 안 돼 지웠다(MAMP 는 maxDeck==maxHold==6 이라 이 판이 MAMP 에서는 아무것도 안 바꾼다).
    //  ★ 5.15 (검수사 2026-11-19 «젤 높고 젤 깊은 베이를 기준으로 해야 합니다. 그리고 단을 맞추면 됩니다») — 칸은 이제 maxDeck·maxHold 로 나눈다.
    //    maxSide 는 부르는 쪽 호환을 위해 남긴다(그림 몫에는 안 쓴다). 해치선은 다시 배마다 다른 자리에 온다 — 홀드 아래 빈 줄을 없애려는 뜻.
    const maxSide = Math.max(Math.max(maxDeck, 1), Math.max(maxHold, 1));
    return { maxDeck: Math.max(maxDeck, 1), maxHold: Math.max(maxHold, 1), maxSide };
  }, [renderDataMap]);

  // V8.25: 화면 핀치 줌 (인쇄 무관) — 카고플랜에 두 손가락 확대/축소 추가
  /* ★ ConeOne 2.11 (검수사 2026-08-29) — *«카고플랜 한장이 한 화면에 다 보이게»*
       종전: 100% 로 열고, 「맞춤」은 `setZoom(0.22)` 로 **숫자가 박혀** 있었다 —
             화면이 크든 작든 언제나 22%(폰 가로 실측 1200x737 → 264x162, 화면의 4분의 1도 못 썼다).
       ⛔ 게다가 － ＋ 「맞춤」 세 버튼은 `!IS_TOUCH_DEVICE` 라 **폰에서는 아예 안 보인다.**
          그래서 폰에서는 «열 때 저절로 맞는 것»이 유일한 길이다.
       ⚠ 이 컴포넌트는 콘앱만 쓰는 것이 아니다 — 검수앱 인쇄허브·베이플랜·선적플랜편집·플랜에디터가
          같이 쓴다. 네 곳의 「맞춤」도 함께 화면 기준으로 바뀐다(종전 22% 고정보다 낫다). */
  const [zoom, setZoom] = useState(1);  // V8.26-02: 100% 시작 → 2.11: 마운트 직후 화면에 맞춘다
  const zoomRef = useRef(1);
  zoomRef.current = zoom;
  const [rotated, setRotated] = useState(false);
  // 3.73-02: 컬러/흑백 인쇄 선택 — 기억해 두되(검수사 PC 한 대에 프린터 하나) 못 쓰는 환경이면 컬러.
  const [bw, setBw] = useState(() => { try { return localStorage.getItem('cpv2_bw') === '1'; } catch { return false; } });
  const toggleBw = () => setBw(v => { const n = !v; try { localStorage.setItem('cpv2_bw', n ? '1' : '0'); } catch { /* 저장 불가 환경 — 이번 화면에만 적용 */ } return n; });
  /* ⛔ 2.11-02 (검수사 실측 «잘 보였다가 화면이 바뀝니다») —
       **회전이 걸린 뒤에 다시 재면 가로·세로가 뒤바뀌어 잡힌다.**
       getBoundingClientRect() 는 «돌아간 뒤의 바깥 상자»를 주기 때문이다.
       그 값을 그대로 자연 크기로 쓰면 판정이 뒤집혀, 처음엔 제대로 나왔다가 250ms 뒤 틀어졌다.
       → 잴 때마다 «지금 돌아 있는가»를 보고 되돌려서 읽는다. */
  const rotRef = useRef(false);
  rotRef.current = rotated;
  //  5.05: 자연 크기는 offsetWidth/offsetHeight — 배치 크기라서 회전·배율(transform)에 영향을 안 받는다. 옛 셈(getBoundingClientRect ÷ 배율)은
  //   재는 순간의 배율·회전 상태가 어긋나면 값이 틀려(폰에서 도면이 오른쪽으로 밀려 잘림 — 검수사 2026-11-16 09:30) 이 값을 쓰는 이동 거리가 틀어졌다.
  const natSize = (pg, z) => {                 // 언제 재도 «안 돌아간 상태»의 크기를 준다
    if (pg.offsetWidth > 0 && pg.offsetHeight > 0) return { w: pg.offsetWidth, h: pg.offsetHeight };
    const r = pg.getBoundingClientRect();      // 배치 크기를 못 얻는 드문 경우만 종전 셈
    const rot = rotRef.current;
    return { w: (rot ? r.height : r.width) / z, h: (rot ? r.width : r.height) / z };
  };
  //  돌릴 때 밀어 줄 거리 = 문서의 «자연 높이». 상수로 박으면 CSS(.cpv2-page height)가 바뀔 때 어긋난다.
  const [natH, setNatH] = useState(737);
  //  5.05: 돌린 도면의 «실제 왼쪽 자리»를 눈으로 되재서 바로잡는 보정(px). 계산 이동거리가 어떤 이유로 어긋나도 도면이 왼쪽 8px(또는 가운데)에 서게 한다.
  const [dx, setDx] = useState(0);
  const [natW, setNatW] = useState(1200);   // 2.13-01: 회전 후 «세로 길이» = 자연 폭. 가운데 정렬에 쓴다
  //  화면이 세로인데 문서가 가로면 돌린다. 둘 다 세로거나 둘 다 가로면 그대로가 크다.
  const shouldRotate = (w, h) => cpv2FitScale(w, h, cpv2ViewSize(), 0).rot;
  const calcFit = () => {
    try {
      const pg = document.querySelector('.cpv2-overlay .cpv2-page');
      if (!pg) return null;
      const z = zoomRef.current || 1;
      const { w, h } = natSize(pg, z);              // scale·회전을 되돌린 «자연 크기»
      if (!(w > 0 && h > 0)) return null;
      const bar = document.querySelector('.cpv2-overlay .cpv2-noprint');
      const barH = bar ? bar.getBoundingClientRect().height + 12 : 44;
      //  5.03: 화면 크기는 visualViewport 기준(주소창·키보드로 줄어든 실제 보이는 영역) — 순수 계산은 cpv2FitScale 한 벌.
      return cpv2FitScale(w, h, cpv2ViewSize(), barH).fit;
    } catch (e) {
      console.warn('[카고플랜] 맞춤 배율 계산 실패 — 배율을 그대로 둡니다:', e);   // 조용히 죽지 않는다
      return null;
    }
  };
  /* ★ 2.11-01 (검수사 2026-08-29) — *«카고플랜은 전체모드로 보이긴 하는데 세로화면에서 보입니다.
       가로모드로 돌려주셨으면 합니다.»*
     한 장은 1200x737 로 **가로로 긴 문서**다. 폰 세로(375x812)에 그대로 넣으면 31% 까지 줄어든다.
     90도 돌리면 51% — 면적이 2.7배다. 그래서 «화면이 세로이고 문서가 가로면» 저절로 돌린다.
     ⚠ 사람이 폰을 눕히면(가로 화면) 돌리지 않는다 — 그때는 안 돌리는 쪽이 크다. */
  const fitRef = useRef(calcFit);
  fitRef.current = calcFit;
  //  5.03: 도면이 실제로 그려진 뒤에만 맞출 수 있다. 사전·매트릭스가 늦게 오면 처음엔 «없음» 화면이라 .cpv2-page 가 없어
  //   마운트 때 한 번 돌린 맞춤이 헛돌고 100% 로 남았다(폰에서 가로 일부만 보임) — 준비 여부를 의존성으로 걸어 도면이 생기면 다시 맞춘다.
  const planReady = !!dictData && matrixBays.length > 0;
  useEffect(() => {
    if (!planReady) return undefined;
    let raf2 = 0;
    const apply = () => {
      try {
        const pg = document.querySelector('.cpv2-overlay .cpv2-page');
        if (pg) {
          const z = zoomRef.current || 1;
          const { w, h } = natSize(pg, z);
          if (h > 0) setNatH(h);
          if (w > 0) setNatW(w);
          setRotated(shouldRotate(w, h));
        }
      } catch (e) { console.warn('[카고플랜] 회전 판정 실패 — 돌리지 않습니다:', e); }
      const f = fitRef.current(); if (f) setZoom(f);
    };
    const later = () => { cancelAnimationFrame(raf2); raf2 = requestAnimationFrame(apply); };   // 연달아 오는 크기 변화는 한 번으로
    const raf = requestAnimationFrame(apply);          // 첫 그림이 끝난 뒤 재야 크기가 나온다
    const t = setTimeout(apply, 250);                  // 글꼴·줄바꿈이 자리잡은 뒤 한 번 더
    const t2 = setTimeout(apply, 900);                 // 느린 폰: 글꼴·자료가 더 늦게 자리잡는 경우
    window.addEventListener('resize', later);
    window.addEventListener('orientationchange', later);
    const vv = window.visualViewport;
    if (vv && vv.addEventListener) vv.addEventListener('resize', later);
    let ro = null;
    try {
      if (typeof ResizeObserver === 'function') {
        ro = new ResizeObserver(later);               // 배치 크기(transform 은 안 잰다)가 바뀔 때만 — 배율을 바꿔도 되돌아 울리지 않는다
        const ov = document.querySelector('.cpv2-overlay'); const pg = document.querySelector('.cpv2-overlay .cpv2-page');
        if (ov) ro.observe(ov);
        if (pg) ro.observe(pg);
      }
    } catch (e) { console.warn('[카고플랜] 크기 관찰을 못 켭니다 — 창 크기 변화만 따라갑니다:', e); }
    return () => {
      cancelAnimationFrame(raf); cancelAnimationFrame(raf2); clearTimeout(t); clearTimeout(t2);
      window.removeEventListener('resize', later);
      window.removeEventListener('orientationchange', later);
      if (vv && vv.removeEventListener) vv.removeEventListener('resize', later);
      if (ro) ro.disconnect();
    };
  }, [planReady]);
  //  5.05: 회전·배율·크기가 바뀔 때마다 도면의 실제 왼쪽 위치를 재서 보정한다(스크롤로 옮긴 만큼은 되돌려 셈 — 사람이 민 것과 싸우지 않는다).
  useLayoutEffect(() => {
    if (!rotated) { if (dx !== 0) setDx(0); return; }
    try {
      const ov = document.querySelector('.cpv2-overlay'); const pg = document.querySelector('.cpv2-overlay .cpv2-page');
      if (!ov || !pg) return;
      const or = ov.getBoundingClientRect(); const r = pg.getBoundingClientRect();
      if (!(r.width > 0)) return;
      const contentLeft = r.left - or.left + ov.scrollLeft;
      const want = Math.max(8, (ov.clientWidth - r.width) / 2);
      const diff = want - contentLeft;
      if (Math.abs(diff) > 1.5) setDx((v) => Math.round((v + diff) * 10) / 10);
    } catch (e) { console.warn('[카고플랜] 왼쪽 자리 보정 실패 — 보정 없이 둡니다:', e); }
  }, [rotated, zoom, natH, natW, dx, planReady]);
  //  4.80: 핀치는 공용 한 벌(usePinchZoom) — React onTouchMove 는 passive 라 preventDefault 가 안 먹어 페이지 확대와 겹쳤다.
  const pinchZoomNow = useRef(zoom); pinchZoomNow.current = zoom;
  const pinchElRef = useRef(null);
  usePinchZoom(pinchElRef, () => pinchZoomNow.current, setZoom, { min: 0.15, max: 3 });

  // 2.13-01: 돌아가 있으면 버튼을 **아래 여백**으로 내린다 — 위에 두면 도면을 덮는다(검수사 실측).
  /* 4.02: 콘앱 «양하|선적» 두 쪽 보기(duo)에서는 자리를 따로 잡는다 — 콘앱 아래 줄에는 불편신고·새로고침(왼쪽)과
       미르 고양이(오른쪽 14~62px)가 항상 떠 있어 아래 오른쪽 구석이 가려진다(실측).
       가로 화면 → 도면 아래 여백(calcFit 이 막대 높이만큼 비워 둔다)의 고양이 왼쪽. 세로(돌아간) 화면 → 도면 위 여백. */
  const barPos = duo
    ? (rotated ? { top: 8, right: 8 } : { bottom: 8, right: 68 })
    : (rotated ? { bottom: 8, right: 8 } : { top: 8, right: 8 });
  const closeBtn = onClose ? (
    <div className="cpv2-noprint" style={{ position: 'fixed', ...barPos, zIndex: 10, display: 'flex', gap: 6, ...(duo ? { flexWrap: 'wrap', justifyContent: 'flex-end', maxWidth: rotated ? 'calc(100vw - 16px)' : 'calc(100vw - 280px)' } : null) }}>
      {duo && <CargoDuoPills duo={duo} />}
      {!IS_TOUCH_DEVICE && (<>
        <button onClick={() => setZoom(z => Math.max(0.15, +(z - 0.1).toFixed(2)))} style={{ padding: '6px 11px', background: '#37474f', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 15, fontWeight: 'bold' }}>−</button>
        <button onClick={() => setZoom(z => Math.min(3, +(z + 0.1).toFixed(2)))} style={{ padding: '6px 11px', background: '#37474f', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 15, fontWeight: 'bold' }}>＋</button>
        <button onClick={() => { const f = calcFit(); setZoom(f || 0.22); }} style={{ padding: '6px 10px', background: '#546e7a', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>맞춤</button>
      </>)}
      <button onClick={toggleBw} title="흑백 프린터는 흑백, 컬러 프린터는 컬러로 고른 뒤 인쇄합니다. ★ X-RAY 만 두 쪽 다 빨강입니다." style={{ padding: '6px 10px', background: bw ? '#fff' : '#f59e0b', color: bw ? '#111' : '#111', border: '1px solid #111', borderRadius: 4, cursor: 'pointer', fontSize: 12, fontWeight: 'bold' }}>{bw ? '◐ 흑백' : '● 컬러'}</button>
      <button onClick={() => setWkDlg(true)} style={{ padding: '6px 10px', background: '#1565c0', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>🖨 인쇄</button>
      <button onClick={onClose} style={{ padding: '6px 10px', background: '#37474f', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>✕ 닫기</button>
    </div>
  ) : null;

  if (!dictData) {
    // TallyOne 1.14: 사전이 없으면 **없다고 말한다.** 계열 대체(남의 배 골격 빌려 그리기)를 폐지했으므로
    //   여기 도달하는 항차가 늘어난다 — 개발자용 문구 대신 무엇을 해야 하는지 적는다.
    const _c = (() => { try { return extractShipMetaFromVoyage({ info: voyageInfo })?.code || ''; } catch { return ''; } })();
    return (
      <div className="cpv2-overlay-fallback" style={{ position: 'fixed', inset: 0, zIndex: 50, background: '#0f172a', color: '#fff', padding: 20 }}>
        {closeBtn}
        <div style={{ marginTop: 60, maxWidth: 560, lineHeight: 1.7 }}>
          <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 10 }}>베이 매트릭스가 없습니다</div>
          <div style={{ color: '#cbd5e1' }}>
            이 배(<b style={{ color: '#fff' }}>{_c || shipName || '선박코드 미상'}</b>)의 베이 구조가 사전에 등록돼 있지 않습니다.
          </div>
          <div style={{ color: '#94a3b8', marginTop: 12, fontSize: 13 }}>
            비슷한 배의 구조를 빌려 그리지 않습니다 — 틀린 그림은 검수를 그르칩니다.
            <br />매트릭스 빌더에서 이 배를 등록한 뒤 다시 열어 주세요.
          </div>
          <div style={{ color: '#64748b', marginTop: 12, fontSize: 11 }}>
            조회 키 — 코드 {_c || '(없음)'} · 선박명 {String(shipName || '(없음)')} · IMO {String(shipImo || '(없음)')}
          </div>
        </div>
      </div>
    );
  }
  if (matrixBays.length === 0) {
    return (
      <div className="cpv2-overlay-fallback" style={{ position: 'fixed', inset: 0, zIndex: 50, background: '#0f172a', color: '#fff', padding: 20 }}>
        {closeBtn}<div style={{ marginTop: 60 }}>이 선박은 v5 매트릭스가 등록되어 있지 않습니다. (베이사전 v2 entry는 있어도 cells 매트릭스 정보 없음)</div>
      </div>
    );
  }

  const today = ymdKST();   // 4.88: 한국(KST) 날짜 — UTC 로 자르면 KST 00:00~08:59 에 어제 날짜가 찍혔다
  const title =
    mode === 'discharge'
      ? `${(effShipName || '').toUpperCase()} CARGO DISCHARGING PLAN`
      : `${(effShipName || '').toUpperCase()} STOWAGE INSTRUCTION`;   // 4.88-01: 카스피(CASP) 선적 출력물 머리와 같은 말(검수사 2026-11-12 «출력물은 영어로»)
  //  4.88-01: 인쇄 창에서 PDF 로 저장할 때 파일 이름 — 배 약자_항차_카스피 이름(예 PCSZ_2634E_CARGO_DISCHARGING_PLAN). 인쇄가 끝나면 원래 제목으로 돌린다.
  const printFileTitle = [String(voyageInfo?.code || voyageInfo?.vsl || '').toUpperCase(), String(effVoyNo || '').replace(/[^A-Za-z0-9]/g, ''), mode === 'discharge' ? 'CARGO_DISCHARGING_PLAN' : 'STOWAGE_INSTRUCTION'].filter(Boolean).join('_');
  const printWithFileName = () => {
    if (onPrinted) onPrinted('출력');   // 5.66 «한 일» — 이 부품은 콘앱도 쓰므로 기록 함수를 직접 부르지 않는다
    const prev = document.title;
    document.title = printFileTitle;
    const back = () => { document.title = prev; window.removeEventListener('afterprint', back); };
    window.addEventListener('afterprint', back);
    try { window.print(); } finally { setTimeout(back, 1500); }
  };

  return createPortal(
    <div ref={pinchElRef} className="cpv2-overlay" onWheel={(e) => { if (e.ctrlKey) { e.preventDefault(); setZoom(z => Math.min(3, Math.max(0.15, +(z - e.deltaY * 0.002).toFixed(3)))); } }} >
      <style>{CARGO_V2_CSS}</style>
      {closeBtn}
      {wkDlg && (
        <WorkerPrintDialog me={wkMe} crew={wkCrewNow(voyageInfo)} onCancel={() => setWkDlg(false)}
          onDone={({ names }) => { wkNamesRef.current = names; setWkMe(names[0] || ''); setWkDlg(false); setTimeout(() => { printWithFileName(); wkNamesRef.current = []; }, 80); }} />
      )}
      <div
        className="cpv2-zoom-wrap"
        style={rotated
          /* top-left 기준으로 돌리면 콘텐츠가 위로 빠지므로 문서 높이만큼 오른쪽으로 밀고 돌린다
             (베이플랜 가로모드와 같은 셈법). 폭은 돌린 뒤의 가로폭을 준다. */
          /* ★ 2.13-01 (검수사 실측) — *«밑에 여백이 있는데도 불구하고 한쪽으로 치우쳐 버튼과 겹칩니다»*
               회전하면 도면 세로 길이 = 자연 «폭»(1200) × 배율. 폰 세로 812 에서 584 라 **220px 이 남는다.**
               도면 비율(1200:737)이 화면보다 덜 길쭉해서 그 여백은 못 채운다 — 대신 **가운데로 놓는다.**
               그러면 위아래로 갈라져 버튼과도 안 겹친다. */
          ? { transform: `translate(${natH * zoom + dx}px, ${Math.max(0, (cpv2ViewSize().h - natW * zoom) / 2)}px) rotate(90deg) scale(${zoom})`, transformOrigin: 'top left', width: 'max-content' }
          : { transform: `scale(${zoom})`, transformOrigin: 'top left', width: `${100 / zoom}%` }}
      >
      <div ref={pageRef} className={`cpv2-page${podLen > 0 ? ' cpv2-podsplit' : ''}${bw ? ' cpv2-bw' : ''}`} style={{ '--mf': `${markFont}px`, '--cpw': `${cpMetrics.cellFix}px`, '--cph': `${cpMetrics.cellH}px` }}>
        {/*  ★ 3.7-03 — 매번 같은 설명은 **바닥글**로 내렸다(검수사 «설명이 길어서 상단이 두줄 또는 세줄로
            되어 있습니다. 매번 같은 설명은 하단 아래 바닥글로 처리 바랍니다»). 머리글에는 이 항차의 것만 남는다. */}
        <div className="cpv2-page-header">
          <div className="col">VOY NO : {effVoyNo}<WorkerHeadMark name={wkMe} /></div>
          <div className="title-center">{title}</div>
          <div className="cpv2-head-right">{/* 5.15-02: 오른쪽 글을 한 칸에 묶어 제목이 종이 정가운데에 서게 한다 */}

          {/* 2.83 (검수사): «양하279 시프팅95 합 374개» — 작업량·콘 계산이 한눈에 서게 합을 적는다.
              시프팅이 0이면 종전대로 대수만(없는 줄을 만들지 않는다). */}
          <div className="col" style={{ fontSize: 9, color: '#111', fontWeight: 'bold' }} data-cp-count={`${_ptkCount}/${_workN}`}>
            {mode === 'discharge' ? '양하' : '선적'} {_ptkCount}
            {shiftCount > 0 && (
              <>
                <span style={{ color: '#1d4ed8' }} data-shift-head={`${shiftConfCount}/${shiftPredCount}`}> · 쉬프팅 {shiftPredCount > 0 ? `${shiftConfCount > 0 ? `◆${shiftConfCount} ` : ''}◇${shiftPredCount}` : shiftCount - shiftKeepCount}</span>{shiftKeepCount > 0 && <span style={{ color: '#ca8a04' }} data-shift-keep={shiftKeepCount}> 예보◆{shiftKeepCount}</span>}
                {/* ★ 5.23-05: 확정이면 대수만, 예정(미확정·예측)이면 «예정», 어긋나면 «불일치» — utils.shiftWordOf 한 벌(검수사 2026-11-25 08:00). */}
                {shiftWordOf(shiftStatus) && (
                  <span data-shift-status={shiftWordOf(shiftStatus)}
                    style={{ color: shiftWordOf(shiftStatus) === '불일치' ? '#dc2626' : '#b45309' }}> {shiftWordOf(shiftStatus)}</span>
                )}
                {/* 2.83-01 (검수사 문구 확정): «합»이 아니라 «작업분» —
                    *«검수앱은 기존에다 시프팅만 따로 표기 해주면 됩니다.
                      양하 279 시프팅 95 **작업분** 374 이런식으로»*
                    ⚠ 검수앱은 양하 대수(279)를 **그대로 둔다**. 검수 리스트가 그 수이기 때문이다.
                      시프팅을 대수에 **합치는 것은 콘앱만의 계산법**이다(내리고 싣는 것만 세므로). */}
                <span> · 작업분 {_workN}</span>{/* 4.48-03: 예보 칸이 양하분에도 들면 한 번만 */}
              </>
            )}
          </div>
          {urgentCount > 0 && <div className="col" style={{ fontSize: 9, color: '#dc2626', fontWeight: 'bold' }}>긴급 {urgentCount}</div>}
          {luggCount > 0 && <div className="col" style={{ fontSize: 9, color: '#7c3aed', fontWeight: 'bold' }}>수화물 {luggCount}</div>}
          {/*  5.15-03 — «사전:…» 표기는 머리줄에서 뺐다(V9.05 의 정상·경고 둘 다). 검수사 2026-11-19 «이부분은 저외에 다른 사용자들은 아무도 모르고
              알필요 없는 표기입니다. 이게 없다면 그공간을 사용하면 될듯합니다» · «베이사전이 잘못된다 하더라도 출력전에 알리게 되어 있을것입니다» —
              앱 머리의 «사전에 없음»(DictMissingChip, 4.19 §7.8-⑬)과 베이사전 확인 위젯이 출력 전에 알린다(4.31 «베이사전은 수석용입니다»). */}
          <div className="col">DATE : {today}</div>
          </div>
        </div>
        {dictData && dictData._substituted && (
          <div style={{ background: '#fef3c7', border: '1px solid #d97706', color: '#92400e', padding: '6px 10px', margin: '0 0 6px', fontSize: 12, borderRadius: 4 }}>
            ⚠ {dictData._substituted.fromCode} 베이정보가 없어 같은 계열 {dictData._substituted.usedName ? `${dictData._substituted.usedName}(${dictData._substituted.usedCode})` : dictData._substituted.usedCode}(으)로 대체했습니다. 구조가 미세하게 다를 수 있습니다.
          </div>
        )}
        <div className="cpv2-page-rows">
          {layout.map((row, ri) => {
            const isLast = ri === layout.length - 1;
            const isFirst = ri === 0;
            // M6.86.8.11: 별첨 자리 = 상단 박스 수 - 하단 박스 수
            //   짝수 N → 2자리 (별첨1 + 별첨2), 홀수 N → 1자리 (별첨1+2 통합)
            const topLen = layout[0]?.length || 0;
            const emptySlots = isLast && !isFirst ? Math.max(0, topLen - row.length) : 0;
            if (emptySlots) legEmptyRef.current = emptySlots;   // 3.27: 위 useLayoutEffect 가 «나눌 자리가 있나»를 본다
            // ★ 2.56-03 (검수사 확정 2026-08-26): 빈 칸이 하나뿐이면 별첨3 은 하단 줄의
            //   **첫 단독 박스 빈 아래 반쪽**(cpv2-empty-half — 데크 전용 단독 베이 밑 빈 곳)으로 옮긴다.
            //   원문 — «빈곳을 이용하라고 했는데 별첨 1과 2를 같이 놓고 3을 34번 베이 하단에 놓으면 보기 좋을텐데».
            //   1.63 확정 «빈곳이 있으면 별첨 하나를 옮기면 됩니다» 의 «빈곳»에 단독 박스 아래 반쪽을 포함.
            const slots = [];
            // M6.86.8.13: 별첨 구성 mode별
            //   양하: 별첨1(선사별 + 컬러), 별첨2(화물종류별, 흑백)
            //   선적: 별첨1(POD별 + 컬러), 별첨2(선사별, 흑백) — 사용자 요청 추가
            const isDischarge = mode === 'discharge';
            const leg1Title = isDischarge ? '별첨1 · 선사별 (양하)' : '별첨1 · POD별 (선적)';
            const leg1Rows = isDischarge ? legends.carriers : legends.pods;
            const leg1Kind = isDischarge ? 'carrier' : 'pod';
            const leg1Header = isDischarge ? '선사' : 'POD';
            // 2.38 (검수사 확정 «선적시 선사색은 표기안함»): 선적 별첨2를 선사 → **화물 종류**로 바꾼다.
            //   선적 셀 색은 원래 POD 전용인데(getContainerColorKey), 별첨2에 선사표가 남아 있어
            //   인쇄물에서 «선사 색도 있나» 하고 읽혔다. 선적은 POD 하나로만 구분한다.
            const leg2Title = isDischarge ? '별첨2 · 화물 종류별 (양하)' : '별첨2 · 화물 종류별 (선적)';
            const leg2Rows = legends.cargos;
            const leg2Kind = 'cargo';
            const leg2Header = '종류';
            // ★★★ TallyOne 1.63: 별첨은 **가로 한 칸**을 쓰고, 그 안에서 **위→아래 세 단**으로 놓는다.
            //   검수사 지적 2026-08-13(별첨이 잘려 보인다는 인쇄물 사진과 함께):
            //     *"별첨을 왜 두개를 나란히 놓았나요. **별첨을 좀더 크게하고 상 중 하 단으로** 놔도 될듯한데"*
            //   되물음이 정확했다 — 종전 코드가 실제로 한 칸을 좌우로 반씩 쪼개 놓고 있었다
            //   (`display:flex` 가로 + `flex:1` 둘). 그래서 표 두 개가 각각 칸 절반 폭에 눌려
            //   글자와 열이 잘렸다. 세로로 쌓으면 표 하나하나가 칸 폭을 통째로 쓴다.
            //
            //   자리 수 실측(2026-08-13) — 별첨 칸은 `상단 − 하단` 이고 `topCount=⌈(N+1)/2⌉` 이므로
            //     박스가 **홀수면 1칸**(HAYN 17개 · DXQD 19 · TNJP 25 · OBWH 15),
            //     **짝수면 2칸**(XTPG 20 · MAMP 36). 종전엔 이 1칸/2칸에 따라 배치가 통째로 달라져
            //     같은 서류가 배마다 다른 모양이었다.
            //   → 검수사 확정 "가로 1칸". 칸이 둘 이상 남아도 별첨은 한 칸만 쓰고 나머지는 비운다
            //     (빈 칸을 그대로 두어야 옆 베이 박스 폭이 안 늘어난다).
            // ★★★ TallyOne 1.63: 별첨은 **빈 칸이 있는 만큼 나눠 담는다.**
            //   검수사 확정 2026-08-13 — 처음 답은 *"빈 칸이 어디든 찾아 넣는다"* 였고,
            //   큰 배에서 글자가 5.5px 바닥에 걸린다는 보고에 이렇게 못 박았다:
            //     *"이 이유로 **빈곳이 있으면 별첨 하나를 옮기면** 됩니다."*
            //   즉 "가로 1칸"은 자리가 하나뿐일 때의 이야기지 고정 규칙이 아니다.
            //   빈 칸이 많을수록 표를 흩어 담아 **하나하나를 크게** 만든다.
            //     1칸 → [1+2+3] 한 칸에 세로 3단   (종전처럼, 다만 좌우 분할이 아니라 세로)
            //     2칸 → [1] · [2+3]
            //     3칸 이상 → [1] · [2] · [3]  — 각자 한 칸을 통째로 쓴다
            //   자리 수 실측: `상단 − 하단`, `topCount=⌈(N+1)/2⌉` 이므로 박스 홀수면 1칸·짝수면 2칸이다.
            //   3.27: 빈 칸이 셋 이상이어도 «별첨1·2 한 칸 · 별첨3 한 칸» 둘로만 나눈다 — 나머지는 그냥 비운다.
            if (emptySlots >= 1) {
              const legend1 = (
                <Legend podMode={podMode} podMain={podMode ? (_podLen0 || 3) : 0} title={leg1Title} headers={['', leg1Header, "20'", "40'", "45'", '합계']}
                  rows={leg1Rows} totalRow={true} kind={leg1Kind} colorMap={colorMap} />
              );
              const legend2 = (
                <Legend podMode={podMode} title={leg2Title} headers={['', leg2Header, "20'", "40'", "45'", '합계']}
                  rows={leg2Rows} totalRow={true} kind={leg2Kind} />
              );
              const legend3 = <FeLegend fe={legends.feCounts} emptyRf={legends.emptyRf} />;
              // 칸 하나를 세로로 채우는 껍데기 — 표가 여럿이면 높이를 나눠 갖는다.
              //  ★ 3.7-03 — 별첨 1·2·3 은 **언제나 한 상자에 붙여** 놓는다(검수사 «별첨 1, 2, 3은 중첩되지
              //    않아야 하며 최대한 같이 있어야 합니다. SWMM은 너무 각 각 떨어져 있으며 OWBH는 2, 3이 중첩되는 부분이 보입니다»).
              //    종전엔 빈 자리가 셋이면 셋을 **따로 흩어** 놓아(SWMM) 눈이 세 곳을 오갔고,
              //    한 상자에 넣을 때는 별첨3 만 `0 0 auto`, 1·2 는 `1 1 0` 이라 자리가 모자라면 3 이 상자 밖으로 밀려 잘렸다(OBWH).
              //    이제 셋 다 «제 줄수만큼»(0 1 auto)이라, 모자라면 셋이 같이 조금씩 줄고 남으면 아래를 비운다.
              //  ★ 3.7-05 — 자리 배정도 **줄 수**로 정한다(검수사 «선사가 많거나 포트가 많거나 특수 화물이
              //    많으면 겹칩이 일어납니다. 최대 발생조건을 생각하셔야 합니다»).
              //    ⚠ 3.27 정정 — 아래 «빈 자리가 셋이면 셋으로 흩는다» 는 3.7-03 에서 이미 폐기됐다.
              //      지금은 빈 칸이 몇이든 «별첨1·2 한 칸 · 별첨3 한 칸» 둘로만 나눈다(검수사 «1칸 별첨 2개 2칸1개»).
              //    ⚠ 3.27 에서 이 «문턱으로 미리 정하기»는 폐기했다 — 계산이 실제와 어긋나 XTPG 539E 가
              //    7.2px 로 «읽을 만하다» 판정을 받고도 잘렸다. 이제는 한 칸으로 그려 보고 넘치면 나눈다.
              //    나눌 자리가 없으면 그대로 두고 글자를 줄인다(하한 4.6px). 잘리는 것보다 낫다.
              const _r1 = leg1Rows.length + 2, _r2 = leg2Rows.length + 2, _r3 = 5 + (legends.emptyRf > 0 ? 1 : 0);   // 표마다 머리줄+합계줄 · 4.15-01: 엠티 구분 줄
              const _pr = Math.max(1, layout.length);
              const cell = (key, items, rows) => (
                <div key={key} className="cpv2-bay-box cpv2-legend-box"
                  data-lgf0={legendFontFor(rows, items.length, _pr)}
                  style={{ '--lgf': `${legendFontFor(rows, items.length, _pr)}px` }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', height: '100%' }}>
                    {items.map((it, k) => (
                      <div key={k} className="cpv2-legend-slot" style={{ flex: '0 1 auto', minHeight: 0, overflow: 'hidden' }}>
                        {it.node}
                      </div>
                    ))}
                  </div>
                </div>
              );
              //  ★ 3.27 — 나눌지 말지는 **그려 보고** 정한다(위 useLayoutEffect). 계산으로 미리 정하지 않는다.
              //    첫 그림은 언제나 한 칸이고(«최대한 한곳에 모으되»), 줄이지 않은 크기로 넘쳤을 때만
              //    다음 그림에서 «별첨1·2 한 칸 · 별첨3 둘째 칸 상단» 으로 나뉜다(검수사 «1칸 별첨 2개 2칸1개»).
              if (!legSplit || emptySlots < 2) {
                //  줄이 많아 한 칸으로는 글자가 너무 작아지면 **상자를 두 칸으로** 나눈다.
                //    왼쪽 별첨1 · 오른쪽 별첨2+3 — 높이 요구가 «셋의 합»이 아니라 «둘 중 큰 쪽»이라
                //    실측 최대(24줄)는 물론 그 1.5배까지도 읽을 수 있는 크기로 들어간다.
                //    자리를 옆으로 흩지 않으므로 «최대한 같이»도 지킨다.
                const two = legendTwoCols(_r1, _r2 + _r3, _pr);
                if (two) {
                  const fL = legendFontFor(_r1, 1, _pr), fR = legendFontFor(_r2 + _r3, 2, _pr);
                  slots.push(
                    <div key="leg123" className="cpv2-bay-box cpv2-legend-box"
                      data-lgf0={Math.min(fL, fR)}
                      style={{ '--lgf': `${Math.min(fL, fR)}px` }}>
                      <div style={{ display: 'flex', flexDirection: 'row', gap: '5px', height: '100%' }}>
                        <div className="cpv2-legend-slot" style={{ flex: '1 1 0', minWidth: 0, minHeight: 0, overflow: 'hidden' }}>{legend1}</div>
                        <div style={{ flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '5px' }}>
                          <div className="cpv2-legend-slot" style={{ flex: '0 1 auto', minHeight: 0, overflow: 'hidden' }}>{legend2}</div>
                          <div className="cpv2-legend-slot" style={{ flex: '0 1 auto', minHeight: 0, overflow: 'hidden' }}>{legend3}</div>
                        </div>
                      </div>
                    </div>
                  );
                } else {
                  slots.push(cell('leg123', [{ node: legend1 }, { node: legend2 }, { node: legend3 }], _r1 + _r2 + _r3));
                }
                for (let i = 1; i < emptySlots; i++) slots.push(<div key={`pad-${i}`} className="cpv2-bay-box cpv2-empty-slot"></div>);
              } else {
                //  빈 칸이 둘 이상 — 검수사 지시대로 별첨1·2 를 한 칸에, 별첨3 은 둘째 칸 «상단»에 둔다.
                //    (칸 안 항목이 `flex: 0 1 auto` 라 위에서부터 쌓이고 남는 자리는 아래로 비워진다.)
                //    빈 칸이 셋 이상이어도 셋으로 흩지 않는다 — 3.7-03 검수사 «최대한 같이 있어야 합니다».
                slots.push(cell('leg12', [{ node: legend1 }, { node: legend2 }], _r1 + _r2));
                slots.push(cell('leg3', [{ node: legend3 }], _r3));
                for (let i = 2; i < emptySlots; i++) slots.push(<div key={`pad-${i}`} className="cpv2-bay-box cpv2-empty-slot"></div>);
              }
            }
            // 그 다음 실제 박스들
            // M6.94.12: 박스 폭은 모두 동일(flex 1). 셀 폭 통일은 grid를 전체 최대 칸 수로
            //   맞추고 칸 적은 베이는 빈 칸으로 채워서 처리 (CASPI식). M6.94.11 박스 비례 폐기.
            row.forEach((box, bi) => {
              if (box.type === 'trio') {
                const topData = renderDataMap[box.topKey];
                const pairData = renderDataMap[box.pairKey];
                slots.push(
                  <div key={`box-${bi}`} className="cpv2-bay-box cpv2-trio-box">
                    <BayBoxV2 data={topData} count={boxCounts[box.topKey]} keyCells={mode === 'loading' ? keyCellsOf(keyInfo, box.topKey) : null} colorMap={colorMap} podMode={podMode} podLen={podLen} podMain={podMode ? (_podLen0 || 3) : 0} gridCols={globalMaxCols} fixedCellVar="--cpw" applyHatch={false} globalMaxTier={globalMaxTier} globalHatch={globalHatch} />
                    <div className="cpv2-trio-divider"></div>
                    <BayBoxV2 data={pairData} count={boxCounts[box.pairKey]} keyCells={mode === 'loading' ? keyCellsOf(keyInfo, box.pairKey) : null} colorMap={colorMap} podMode={podMode} podLen={podLen} podMain={podMode ? (_podLen0 || 3) : 0} gridCols={globalMaxCols} fixedCellVar="--cpw" applyHatch={true} globalMaxTier={globalMaxTier} globalHatch={globalHatch} />
                  </div>
                );
              } else {
                const sData = renderDataMap[box.topKey];
                slots.push(
                  <div key={`box-${bi}`} className="cpv2-bay-box cpv2-single-box">
                    <div className="cpv2-single-half">
                      <BayBoxV2 data={sData} count={boxCounts[box.topKey]} keyCells={mode === 'loading' ? keyCellsOf(keyInfo, box.topKey) : null} colorMap={colorMap} podMode={podMode} podLen={podLen} podMain={podMode ? (_podLen0 || 3) : 0} gridCols={globalMaxCols} fixedCellVar="--cpw" globalMaxTier={globalMaxTier} globalHatch={globalHatch} />
                    </div>
                    {/*  ★ 3.27 — 여기에 별첨3 을 또 그리던 것을 걷었다.
                        2.56-03 주석은 «별첨3 을 빈 아래 반쪽으로 **옮긴다**» 였는데 3.7-03 이 «언제나 한 상자»로
                        바꾸면서 옮기기의 반쪽만 지워, 빈 칸이 1개인 배에서는 별첨3 이 **한 장에 두 번** 나왔다
                        (실측 사전 35척 중 NBTD·NSFR·SWSP 셋). 검수사 «별첨 1, 2, 3은 **중첩되지 않아야** 하며
                        최대한 같이 있어야 합니다»(3.7-03) · «최대한 한곳에 모으되»(2026-09-08)를 정면으로 어긴다.
                        별첨은 언제나 별첨 상자 한 곳에만 있다. 이 반쪽은 그냥 비운다(카스피 도면도 그렇다). */}
                    <div className="cpv2-empty-half"></div>
                  </div>
                );
              }
            });
            //  ★ 3.33 — 콘앱이면 이 줄을 **통째로** 뒤집는다(별첨 상자·빈 칸까지 함께).
            //    상자 차례만 뒤집으면 거울이 아니다 — 별첨이 아랫줄 왼쪽에 남아 배가 들여쓰기 된다.
            //    상자 **안**(열 좌우·위아래)은 여기서 안 건드린다 — slots 밖의 일이다.
            return (
              <div key={ri} className="cpv2-page-row">{flipBays ? [...slots].reverse() : slots}</div>
            );
          })}
        </div>
        {/*  ★ 3.7-03 바닥글 — 매번 같은 설명은 여기 한 줄로. 머리글이 두세 줄로 부푸는 것을 막는다. */}
        <div className="cpv2-page-footer">{podMode
          ? `큰 글자=목적지(별첨1 앞 ${_podLen0 || 3}자) · 진한 칠=풀 · 옅은 칠=엠티(흑백은 진한 회색/중간 회색) · 사선=40피트 · 오른쪽 위 첨자=특수화물(R 리퍼 · DG 위험물 · FR 플랫랙 · OT 오픈탑 · TK 탱크 — 예 Rᴿ=그 항구행 리퍼)`
          : '칠한 칸=풀(하늘색=일반, 특수화물은 제 색·별첨2) · 안 칠한 칸=엠티 · 별첨1 ■ 색=선사 · 가운데 글자=종류(F 풀 · e 20ft엠티 · E 40ft엠티 · RF RE DG FR OT TK)'}
          {podMode ? ' · 흐린 X=옆 40피트가 차지 · 글자 없는 옅은 회색=통과(남의 짐)' : ' · X=옆 40ft가 차지 · 회색=통과'}{shiftConfCount > 0 ? ' · ◆=쉬프팅' : ''}{shiftPredCount > 0 ? ' · ◇=예측(확정 아님)' : ''}{shiftKeepCount > 0 ? ' · 노란◆(흑백 ◈)=시프팅 예보(선사 지시 본선 잔류 · 확정 아님)' : ''}{mode === 'loading' && keyInfo && keyInfo.slots && keyInfo.slots.length > 0 ? ' · X키=키자리(막아 놓은 칸)' : ''}{urgentCount > 0 ? ' · ▲=긴급' : ''}{luggCount > 0 ? ' · 보라테두리=수화물' : ''}
        </div>
      </div>
      </div>
    </div>,
    document.body
  );
}

// V8.44: 별첨3 렌더링 — 규격(20/40/45)별 Full/Empty 표 (흑백, 평택분).
function FeLegend({ fe, emptyRf = 0 }) {
  const sizes = ['20', '40', '45'];
  const totF = sizes.reduce((a, s) => a + fe[s].F, 0);
  const totE = sizes.reduce((a, s) => a + fe[s].E, 0);
  return (
    <div className="cpv2-legend">
      <div className="cpv2-legend-title">별첨3 · 규격별 F/E</div>
      <table className="cpv2-legend-table">
        <thead>
          <tr><th>규격</th><th>Full</th><th>Empty</th><th>계</th></tr>
        </thead>
        <tbody>
          {sizes.map((sz) => (
            <tr key={sz}>
              <td className="cpv2-legend-nm">{sz}'</td>
              <td className="cpv2-legend-ct">{fe[sz].F}</td>
              <td className="cpv2-legend-ct">{fe[sz].E}</td>
              <td className="cpv2-legend-ct"><b>{fe[sz].F + fe[sz].E}</b></td>
            </tr>
          ))}
          <tr className="cpv2-legend-total">
            <td className="cpv2-legend-nm"><b>합계</b></td>
            <td className="cpv2-legend-ct"><b>{totF}</b></td>
            <td className="cpv2-legend-ct"><b>{totE}</b></td>
            <td className="cpv2-legend-ct"><b>{totF + totE}</b></td>
          </tr>
          {/* 4.15-01 (검수사 2026-10-09 15:37 «총엠티 몇개 일반 몇개 리퍼엠티 몇개를 구분해서 표기 하지만 풀리퍼랑 합산 하면 안됨»): 리퍼 엠티가 있을 때만 한 줄 */}
          {emptyRf > 0 && (
            <tr><td className="cpv2-legend-ct" colSpan={4}>{emptySplitLabel(totE, emptyRf)}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

// 별첨 렌더링 (선사별 / 화물 종류별)
function Legend({ title, headers, rows, totalRow, kind, colorMap = {}, podMode = false, podMain = 0 }) {
  //  3.7: 선적 플랜은 칸 바탕색이 목적지 하나만 뜻하므로, 화물 종류 견본에 칠을 하면
  //    그림에 없는 색을 범례가 보이게 된다. 선적이면 글자만 남기고 칠은 뺀다.
  const cargoColors = {
    '일반': { bg: PLAIN_FULL_BG, fg: MARK_FG, mark: 'o' },   // 2.38-01: 일반 풀 = 하늘색 (그림과 같은 값)
    'Reefer': { bg: SPECIAL_FILL['RF'], fg: MARK_FG, mark: 'RF' },   // 2.98-10: 그림이 RF 라 범례도 RF
    'DG': { bg: SPECIAL_FILL['DG'], fg: MARK_FG, mark: 'DG' },   // 2.38: 그림이 DG 2글자라 범례도 DG
    'FR': { bg: SPECIAL_FILL['FR'], fg: MARK_FG, mark: 'FR' },   // 2.98-10: 그림이 FR 라 범례도 FR
    'OT': { bg: SPECIAL_FILL['OT'], fg: MARK_FG, mark: 'OT' },   // 2.98-10: 그림이 OT 라 범례도 OT
    'Tank': { bg: SPECIAL_FILL['TK'], fg: MARK_FG, mark: 'TK' },   // 2.38: 그림이 TK 2글자라 범례도 TK
  };
  // kind: 'carrier' / 'pod' = colorMap 사용 / 'cargo' = cargoColors / 'carrier-bw' = 흑백 (선사 표는 흑백 처리, 사용자 약속)
  const useColorMap = kind === 'carrier' || kind === 'pod';
  const useCargoColor = kind === 'cargo' && !podMode;
  const hasMarkColumn = useColorMap || useCargoColor;
  const tot = rows.reduce((acc, [, v]) => ({
    '20': acc['20'] + v['20'], '40': acc['40'] + v['40'], '45': acc['45'] + v['45'], total: acc.total + v.total,
  }), { '20': 0, '40': 0, '45': 0, total: 0 });
  // M6.94.x fix: carrier-bw(선사별 선적)는 mark 칼럼이 없음.
  //   헤더는 ['', 선사, 20',40',45',합] 6칸으로 들어오는데 본문은 mark 칸을 안 그려 5칸 → 글씨 밀림.
  //   → mark 칼럼 없으면 헤더 첫 빈 칸('')도 제거해 칸 수 일치.
  const effHeaders0 = hasMarkColumn ? headers : headers.filter((h, i) => !(i === 0 && h === ''));
  //  ★ 2.79-03 — **45' 이 한 대도 없으면 그 열을 안 그린다.**
  //    열이 여섯이면 숫자 칸이 15% 밖에 못 받아 세 자리(251·279)가 «2…» 로 잘렸다
  //    (실측 MCSC 633N 인쇄물 — 별첨1 «28 2… 0 2…» · 별첨2 Reefer «0 1… 0 1…»).
  //    45' 은 이 항만에서 드물다. 없으면 빼고 그 폭을 숫자 칸에 준다 — 숨기는 것이 아니라
  //    **없는 것을 안 그리는 것**이고, 있으면 종전대로 여섯 열로 나온다.
  const has45 = tot['45'] > 0;
  const effHeaders = has45 ? effHeaders0 : effHeaders0.filter((h) => h !== "45'");
  const numW = has45 ? '15%' : '20%';
  return (
    <div className="cpv2-legend">
      <div className="cpv2-legend-title">{title}</div>
      <table className="cpv2-legend-table">
        {/* 1.63: 열 폭을 퍼센트로 못 박는다 — 칸이 좁아도 넓어도 같은 비율로 나뉜다.
            마크 · 이름 · 20' · 40' · 45' · 합계 (마크 칸이 없는 표는 이름이 그만큼 넓어진다) */}
        <colgroup>
          {hasMarkColumn && <col style={{ width: '9%' }} />}
          <col style={{ width: hasMarkColumn ? '31%' : '40%' }} />
          <col style={{ width: numW }} />
          <col style={{ width: numW }} />
          {has45 && <col style={{ width: numW }} />}
          <col style={{ width: numW }} />
        </colgroup>
        <thead>
          <tr>{effHeaders.map((h, i) => <th key={i}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map(([name, v]) => {
            let markCell = null;
            let podRowBg = '';   // 3.7: 목적지 색 — 포트명 칸 바탕으로 들어간다
            if (useCargoColor) {
              const c = cargoColors[name] || cargoColors['일반'];
              markCell = <td className={'cpv2-legend-mark' + (String(c.mark || '').length > 1 ? ' cpv2-legend-mark2' : '')}
                style={{ background: c.bg, color: c.fg }}>{c.mark}</td>;   /* 2.98-09: 두 글자면 글자를 줄여 칸에 맞춘다 */
            } else if (useColorMap) {
              const bg = colorMap[name];
              //  ★ 3.7 (검수사 «색별첨은 원래 별첨 포트명에 입혀 주시고 따로 지금처럼 펼쳐주지 않아도 됩니다»)
              //    — 견본 칸을 따로 두지 않는다. **포트명 칸 자체를 그 목적지 색으로 칠한다.**
              //    무늬 견본(3.2)은 폐기. 목적지 색이 없으면 종전대로 색 글자 ■.
              const _pb = kind === 'pod' ? podBgOf(name, 'loading') : '';
              markCell = _pb
                ? null
                : <td className="cpv2-legend-mark" style={bg ? { color: bg } : undefined}>{bg ? '■' : ''}</td>;
              podRowBg = _pb;
              //  ★ 5.15 «간단히» — 견본 칸에 그림과 같은 진한 칠 + 큰 글자(포트 코드), 이름 칸은 엠티 옅은 칠.
              if (kind === 'pod' && podMain > 0) {
                const _code = String(name).slice(0, podMain);
                markCell = <td className={'cpv2-legend-mark cpv2-legend-podcode' + (_code.length > 1 ? ' cpv2-legend-mark2' : '')}
                  style={{ background: podFillOf(_pb, true), color: '#fff', ...(_code.length > 2 ? { fontSize: 'calc(var(--lgf, 8px) * 0.6)' } : {}) }}>{_code}</td>;
                podRowBg = podFillOf(_pb, false);
              }
            }
            return (
              <tr key={name}>
                {markCell}
                <td className="cpv2-legend-nm" colSpan={hasMarkColumn && !markCell ? 2 : 1}
                  style={podRowBg ? { background: podRowBg } : undefined}>{name}</td>
                <td className="cpv2-legend-ct">{v['20']}</td>
                <td className="cpv2-legend-ct">{v['40']}</td>
                {has45 && <td className="cpv2-legend-ct">{v['45']}</td>}
                <td className="cpv2-legend-ct"><b>{v.total}</b></td>
              </tr>
            );
          })}
          {totalRow && (
            <tr className="cpv2-legend-total">
              {hasMarkColumn && <td></td>}
              <td className="cpv2-legend-nm"><b>합계</b></td>
              <td className="cpv2-legend-ct"><b>{tot['20']}</b></td>
              <td className="cpv2-legend-ct"><b>{tot['40']}</b></td>
              {has45 && <td className="cpv2-legend-ct"><b>{tot['45']}</b></td>}
              <td className="cpv2-legend-ct"><b>{tot.total}</b></td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
