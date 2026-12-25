// ============================================================
// Tallyman Master · Cargo Plan Core (M6.81 Universal 포팅)
// ============================================================
// M6.81 build_cargo_plan_universal.py의 핵심 4함수를 JS로 그대로 포팅.
// 검증된 정답 알고리즘 (STSE 2631E 525 컨테이너 검증 완료).
//
// 베이사전 = 절대 기준. 각 베이의 cells 배열로 hull 단면 결정.
// STANDARD_DECK [94,92,90,88,86,84,82] + STANDARD_HOLD [10,8,6,4,2] tier 자리 통일.
// 각 베이의 실제 deck_t/hold_t는 그 베이의 cells 분포로 결정.
// 페이지 폭 통일 (globalRowRange/pageDeckUnion) 절대 사용 금지.
//
// M6.93.0: STANDARD_HOLD에 tier 10 추가 (마스터플랜 비교 결과 hold 가장 위 tier 10 누락 버그 fix).
// ============================================================

// M6.93.12 표준: 6 deck + 5 hold tier 자리 통일. 박스 간 정렬 보장.
//   STANDARD_DECK [94,92,90,88,86,84,82] + STANDARD_HOLD [10,8,6,4,2].
//   M6.94.24: tier 80 추가. deck/hold 경계(>=80=deck)의 최하단 deck 단.
//     일부 선박이 deck 최하단을 80으로 표기 → 매트릭스 deckTiers에 80 입력해도
//     STANDARD_DECK.map 루프 밖이라 카고플랜에 안 그려지던 버그 fix
//     (과거 STANDARD_HOLD 14/12 누락과 동일 패턴). 80 없는 배는 invisible row로 자리만 유지.
//   M6.81 검증된 표준 (build_cargo_plan_universal.py 참조).
export const STANDARD_DECK = [94, 92, 90, 88, 86, 84, 82, 80];
// M6.94.24: 베이 정보 없을 때 fallback용 기본 deck 6단. 80 제외(기존 동작 보존).
//   STANDARD_DECK에 80을 추가하면서 slice(1)이 7단이 되어 fallback에 80이
//   끼던 문제 방지 → 명시 상수로 고정.
const FALLBACK_DECK6 = [92, 90, 88, 86, 84, 82];
// M6.94.5: STANDARD_HOLD에 tier 12, 14 추가. BERO, MARS, KMTC 같은 큰 배(7-tier hold)에서
// holdTiers에 14,12 입력해도 STANDARD_HOLD에 없어서 시뮬레이션에 안 그려지던 버그 fix.
export const STANDARD_HOLD = [14, 12, 10, 8, 6, 4, 2];

// ------------------------------------------------------------
// 1. 베이 자동 페어링 (auto_pair_bays)
// ------------------------------------------------------------
// matrixBays: [{ bayNum, cells, rows, hasHold, ... }, ...]
// 반환: { trios: [[topKey, pairKey], ...], singles: [oddKey, ...], orphanEvens: [evenNum, ...] }
export function autoPairBays(matrixBays) {
  const byNum = new Map();
  matrixBays.forEach(b => byNum.set(b.bayNum, b));
  const evens = matrixBays.map(b => b.bayNum).filter(n => n % 2 === 0).sort((a, b) => a - b);
  const odds = matrixBays.map(b => b.bayNum).filter(n => n % 2 === 1).sort((a, b) => a - b);

  const trios = [];
  const usedOdds = new Set();
  const usedEvens = new Set();

  for (const e of evens) {
    //  ★ 2.55-02 — **이미 남의 짝인 홀수는 다시 쓰지 않는다.**
    //    종전엔 양옆 홀수가 «있는가»만 보고 «비어 있는가»를 안 봐서 한 홀수가 두 트리오에 들어갔다.
    //    실측 SWTD 9012E — 31 이 (30)31 과 (32)33 양쪽에 쓰여 **화면에 BAY 31 이 두 번** 그려지고,
    //    선미의 32·33·34 가 각각 단독인데 (32)33 으로 붙었다.
    //    근거는 CASP 도면(선사 적부 프로그램, 같은 .def 를 읽는다) — 01 · (02)03 … 29 · (30)31 · 32 · 33 · 34.
    //    검수사 — *«32단독 33단독 34단독인데 31 32 33 으로 붙습니다»* · *«단독이라는 개념을 정확하게 적용은 안해서»*
    //    ⚠ 전 선박 39척 전후 대조 — **바뀌는 배는 SWTD 하나뿐**(중복이 있던 배도 그 하나).
    //      선박 전용 로직이 아니라 빠져 있던 가드다(3금지 ②).
    if (byNum.has(e - 1) && byNum.has(e + 1) && !usedOdds.has(e - 1) && !usedOdds.has(e + 1)) {
      const topKey = String(e - 1).padStart(2, '0');
      const pairKey = `(${String(e).padStart(2, '0')})${String(e + 1).padStart(2, '0')}`;
      trios.push([topKey, pairKey]);
      usedOdds.add(e - 1);
      usedOdds.add(e + 1);
      usedEvens.add(e);
    }
  }

  // V7.98-11: pairEven 기반 페어 — 짝수 베이가 별도 엔트리로 없고 홀수 entry의 pairEven으로만
  //   묶인 경우(매트릭스 빌더 저장 방식: (04)05를 홀수 05에 pairEven='04'로, 04 키 없음)도 트리오 형성.
  //   detectMissingBays(M6.94.36)는 이미 같은 보정을 받았는데 여기만 빠져, 짝수가 matrixBays에
  //   없으면 트리오가 붕괴해 홀수 둘이 단독으로 떨어지던 버그("3 (4)5" → "3 5", 같은 배에서 들쭉날쭉).
  for (const o of odds) {
    if (usedOdds.has(o)) continue;
    const e = parseInt(byNum.get(o)?.pairEven, 10);
    if (!Number.isFinite(e) || e <= 0 || usedEvens.has(e)) continue; // pairEven 없음/이미 별도 처리
    const topOdd = e - 1; // (e)o 짝의 반대편 홀수 = 짝수-1 (예: (04)05 → top 03)
    if (byNum.has(topOdd) && !usedOdds.has(topOdd)) {
      const pairKey = `(${String(e).padStart(2, '0')})${String(o).padStart(2, '0')}`;
      trios.push([String(topOdd).padStart(2, '0'), pairKey]);
      usedOdds.add(topOdd);
      usedOdds.add(o);
      usedEvens.add(e);
    }
    // topOdd(반대편 홀수)가 없으면 기존 동작 보존 — o는 단독으로 남김(autoPageLayout 키 안전).
  }

  // M6.94.8: orphanEvens(trio에 못 묶인 짝수 단독 베이)를 singles에 합침.
  // 이전: orphanEvens를 반환만 하고 호출처가 안 받아서 카고플랜에 통째로 누락
  //   (일부 베이/마지막 베이 안 나오던 버그 — 짝수 단독 베이가 있는 선박 다수).
  const unusedOdds = odds.filter(o => !usedOdds.has(o));
  const orphanEvens = evens.filter(e => !usedEvens.has(e));
  const singles = [...unusedOdds, ...orphanEvens]
    .sort((a, b) => a - b)
    .map(n => String(n).padStart(2, '0'));

  return { trios, singles, orphanEvens };
}

// ------------------------------------------------------------
// 2. 표준 PDF_BAYS 자동 생성 (generate_pdf_bays)
// ------------------------------------------------------------
// 각 박스의 deck_t / hold_t / has_zero 자동 결정 (v5 매트릭스 cells 기반)
export function generatePdfBays(matrixBays, trios, singles) {
  const baysByNum = new Map();
  matrixBays.forEach(b => baysByNum.set(b.bayNum, b));
  const pdfBays = {};

  const getKeyToOdd = (key) => {
    if (key.startsWith('(')) {
      const m = key.replace('(', '').replace(')', '');
      return parseInt(m.slice(2), 10);
    }
    return parseInt(key, 10);
  };

  const allKeys = [];
  trios.forEach(([top, pair]) => { allKeys.push(top); allKeys.push(pair); });
  singles.forEach(s => allKeys.push(s));

  for (const key of allKeys) {
    const oddNum = getKeyToOdd(key);
    const bay = baysByNum.get(oddNum);
    if (!bay) {
      pdfBays[key] = { deck_t: [...FALLBACK_DECK6], hold_t: [...STANDARD_HOLD], has_zero: false };
      continue;
    }

    // cells는 매트릭스 정의 순서대로 들어있음. M6.81 Python은 reversed() 사용 → tier 위→아래.
    // 검수앱 baysSummary의 cells는 stse_v5.json과 동일하게 들어있으므로 동일 처리.
    const cells = [...(bay.cells || [])].reverse(); // tier 위→아래
    const nTotal = cells.length;
    if (nTotal === 0) {
      pdfBays[key] = { deck_t: [...FALLBACK_DECK6], hold_t: [...STANDARD_HOLD], has_zero: false };
      continue;
    }

    const hasHold = bay.hasHold !== undefined ? bay.hasHold : true;
    let nHold, nDeck;
    if (hasHold) {
      // V9.57: 홀드 상한 4 고정 → STANDARD_HOLD 길이(7)까지 허용 — 큰 배(5~7단 홀드)에서
      //   홀드 단이 4로 잘려 데크로 밀리던 결함 교정. nTotal ≤ 8인 배(홀드 4단 이하)는
      //   nTotal-4 ≤ 4라 기존 출력 불변(시뮬 확인). nTotal 기반 추정 로직 자체는 유지.
      nHold = Math.min(STANDARD_HOLD.length, Math.max(0, nTotal - 4));
      nDeck = nTotal - nHold;
    } else {
      nHold = 0;
      nDeck = nTotal;
    }

    // deck_t: STANDARD_DECK에서 아래부터 nDeck개
    const deck_t = nDeck > 0 ? STANDARD_DECK.slice(-nDeck) : [];
    // hold_t: STANDARD_HOLD에서 위부터 nHold개
    const hold_t = nHold > 0 ? STANDARD_HOLD.slice(0, nHold) : [];

    // has_zero: deck_max가 홀수면 00 row 있음 (좌우 대칭 + 가운데 00)
    const deckCells = cells.slice(0, nDeck);
    const deckMax = deckCells.length > 0 ? Math.max(...deckCells) : 0;
    const has_zero = deckMax % 2 === 1;

    pdfBays[key] = { deck_t, hold_t, has_zero };
  }

  return pdfBays;
}

// ------------------------------------------------------------
// 3. 페이지 layout 자동 결정 (auto_page_layout)
// ------------------------------------------------------------
// 베이 번호 큰 것이 좌측 (선미가 좌측), 작은 번호=위 줄(선수쪽), 큰 번호=아래 줄(선미쪽)
// M6.86.8.11: 사용자 약속 layout 규칙 (확정)
//   상단 박스 수 = ⌈(N+1)/2⌉, 하단 박스 수 = N - 상단
//   별첨 자리 = 상단 - 하단 (짝수 N → 2자리, 홀수 N → 1자리)
//   예시: N=10 → 6+4 (별첨 2), N=11 → 6+5 (별첨 1), N=12 → 7+5 (별첨 2)
//   배치 원칙: 작은 번호(선수쪽) → 위 줄, 큰 번호(선미쪽) → 아래 줄
//             각 행 안에서 큰 번호 좌측 (카스피 정답 양식)
/* ★ TallyOne 2.90 (검수사 2026-08-31) — **칸 글자 크기는 셀 폭이 정한다.**
     검수사 원문: *«카고플랜 출력에서 MCSC처럼 큰배는 RF / RE 등 두글자는 깨져 보인다.
     셀수에 따라서 동적 크기 변환을 해야 한다»*

   ── 왜 깨졌나 (실측)
   `--mf` 가 **9.6px 고정**이었다. 칸은 flex 로 균등분할되므로 열이 많을수록 좁아지는데 글자는 안 줄었다.
   두 글자 마크(DG·RF·RE·FR·TK)는 공백이 없어 min-content 가 두 글자 폭이라, 칸보다 넓으면
   가운데 정렬 상태로 **좌우가 동시에 잘린다**. 한 글자는 안 잘린다 — 검수사가 본 그대로다.
   MCSC(12열·줄당 7박스) 인쇄 칸 안쪽 8.89px 인데 DG 는 14.4px — 162% 다.
   39척 중 **21척(11열 이상)** 이 같은 증상이었다. 2.38-03 이 DXQD(8열·28.5px) 하나로만 재고 굳혔다.

   ── 기준
   · 폭은 **인쇄 기준**(277mm = 1046.93px)으로 잡는다. 화면은 min-width:1200px 라 더 넓어 저절로 안전하다.
   · 가장 넓은 두 글자 **DG**(Arial Bold 어드밴스 722+778 = 1.5em)가 들어가야 한다.
   · vw·clamp(vw) 금지 — 인쇄 뷰포트에서 최솟값으로 떨어진다(2.38-03 이 그 함정에 빠졌다).
   · 하한 6.0px — 그보다 작으면 종이에서 사람이 못 읽는다. 상한은 종전 9.6px(작은 배 불변). */
//  2.90-04 (검수사 인쇄 실물 «카고플랜 우측에 1CM의 공백이 있습니다») —
//    A4 가로 297mm − @page margin 6mm×2 = **인쇄 가능 폭 285mm** 인데 페이지가 277mm 였다.
//    남는 8mm 가 통째로 오른쪽에 남아 «1cm 공백»으로 보였다(축소가 아니라 덜 쓴 것).
//    277 은 옛 참고본(ref.html) 값을 그대로 받은 것이고 실제 지면과 맞춰 본 적이 없다.
//    ⇒ 285mm 로 되찾는다. 칸이 2.9% 넓어져 같은 여백에서 글자도 조금 커진다.
export const CPV2_PAGE_W_MM = 285;
export const CPV2_PAGE_W_PRINT = CPV2_PAGE_W_MM * 96 / 25.4;   // = 1077.17px @96dpi
export const CPV2_PAGE_PAD = 4 * 96 / 25.4 * 2;   // padding 4mm 좌우 = 30.236px (2.90-01 교정 — 8px 은 mm→px 환산 누락이었다. 주석 실측 «MCSC 안쪽 8.89px»·«DXQD 28.5px» 가 이 값으로만 재현된다)
export const CPV2_BOX_GAP = 3;              // 박스 사이 gap
export const CPV2_BOX_CHROME = 20;          // 박스 테두리2 + 섹션패딩4 + gap2 + 단라벨12 (5.15: 16→12 — 줄인 폭을 칸에 준다)
export const CPV2_MARK_FONT_MAX = 9.6;
export const CPV2_MARK_FONT_MIN = 4.6;      // 2.90-03 — 여백을 준 뒤의 하한(12열 배가 4.8px). 종전 5.9 는 «꽉 참» 기준이었다
// 2.90-01 검수사 확정 «2 잘 보이기만 하면 됩니다» — 여섯 마크(DG·RE·OT·RF·FR·TK) 전부 들어가는 하한
//   2.98-10: OT 편입(1.445em) — 검수사 «특수화물은 두글자 표기입니다». 가장 넓은 것은 여전히 DG 1.5em.
export const CPV2_WIDEST_MARK_EM = 1.5;     // 'DG'
//  2.90-03 (검수사 인쇄 실물 «폰트가 좀더 작아져야 합니다. 구분은 되지만 부담을 줍니다 너무 꽉차서»)
//    칸에 «겨우 들어가는» 크기는 종이에서 답답하다. 좌우로 숨 쉴 틈을 두고 그 안에 맞춘다.
export const CPV2_MARK_BREATH = 1.6;        // 칸 안쪽에서 좌우로 비워 둘 폭(px 합계)
//  ★ 3.7 칸 가로:세로 — **카스피 실측**이 기준이다(검수사 «카스피가 권장안입니다»).
//    같은 항차 ASC 로 대조한 값 — 머스크 8.8×6.6pt(1:0.75) · MCAP/MAMP 8.8×7.1(1:0.81) ·
//    TMPZ 22.7×8.9(1:0.39) · DXQD 22.7×10.6(1:0.47) · ATPR 22.7×9.6(1:0.42).
//    카스피는 배마다 다르지만 **언제나 가로가 더 넓다.** 그 중 가장 촘촘한 0.75 를 상한으로 쓴다 —
//    이보다 납작하게 그리는 것은 자리가 남을 때뿐이고, 자리가 모자라면 CSS 가 알아서 더 줄인다.
export const CPV2_CELL_ASPECT = 0.75;

//  ★ 3.7-05 별첨 글자 크기 — **표가 몇 줄인지**로 정한다(검수사 «선사가 많거나 포트가 많거나
//    특수 화물이 많으면 겹칩이 일어납니다. 최대 발생조건을 생각하셔야 합니다»).
//    종전 식은 «한 줄에 박스 몇 개냐»만 봤고 줄 수는 아예 없었다 — 포트 다섯인 항차에서 별첨2·3 이 잘렸다.
export const CPV2_PAGE_H_PRINT = 195 * 96 / 25.4;   // = 737.01px (A4 가로 195mm)
const _LG_HDR = 30;      // 머리글(제목 한 줄 + 밑줄 + 여백)
const _LG_FTR = 26;      // 바닥글(두 줄까지 + 테두리 + 여백)
const _LG_BOX = 10;      // 상자 테두리 2 + 안쪽 여백 8
const _LG_GAP = 5;       // 별첨끼리 사이
//  한 줄·한 제목이 차지하는 높이 — 글자 크기 f 에 대해 «기울기 × f + 상수». 넉넉히 잡아 안 넘치게 한다.
const _LG_TITLE_K = 1.5, _LG_TITLE_C = 7;
const _LG_ROW_K = 1.6, _LG_ROW_C = 1;

/** 별첨 상자에 표 legends 개·모두 rows 줄이 들어갈 때 넘치지 않는 글자 크기(px).
 *  pageRows 는 페이지가 몇 줄로 나뉘는지(보통 2). 계산이므로 시험으로 잴 수 있다 —
 *  실제 렌더 오차는 fitLegend.js 가 브라우저에 물어 한 번 더 줄인다(안전망). */
/** 별첨 상자를 한 칸으로 쓸지 두 칸으로 나눌지. 두 칸이면 높이 요구가 «합»이 아니라 «둘 중 큰 쪽»이 된다.
 *  실측 최대(2026-09-04, 활성+보관 항차) — 목적지 5 · 선사 10 · 화물 종류 5 ⇒ 24줄.
 *  여유를 얹어 36줄까지 한 상자에서 버티게 한다. */
export function legendTwoCols(rowsLeft, rowsRight, pageRows) {
  return legendFontFor(rowsLeft + rowsRight, 3, pageRows) < 6.5;
}

export function legendFontFor(rows, legends, pageRows) {
  const L = Math.max(1, Number(legends) || 1);
  const N = Math.max(0, Number(rows) || 0);
  const R = Math.max(1, Number(pageRows) || 1);
  const avail = (CPV2_PAGE_H_PRINT - CPV2_PAGE_PAD - _LG_HDR - _LG_FTR - 3 * (R - 1)) / R
    - _LG_BOX - _LG_GAP * (L - 1);
  const f = (avail - _LG_TITLE_C * L - _LG_ROW_C * N) / (_LG_TITLE_K * L + _LG_ROW_K * N);
  return Math.min(9.5, Math.max(4.6, Math.floor(f * 10) / 10));
}

/** 셀 폭(px) → 두 글자가 들어가는 글자 크기(px). 화면·인쇄·콘앱 공용 한 벌. */
export function markFontForCellW(cellW) {
  const w = Number(cellW);
  if (!Number.isFinite(w) || w <= 0) return { font: CPV2_MARK_FONT_MAX, fits: false, need: 0 };
  const inner = Math.max(0, w - 1);                      // 테두리 0.5×2
  //  ⚠ 맞춤 계산은 **내림**이다(2.90-01). 반올림하면 0.005px 초과로 두 글자가 잘린다(11열 16척 실측).
  const need = Math.floor((Math.max(0, inner - CPV2_MARK_BREATH) / CPV2_WIDEST_MARK_EM) * 10) / 10;
  const font = Math.max(CPV2_MARK_FONT_MIN, Math.min(CPV2_MARK_FONT_MAX, need));
  //  fits=false 는 «하한으로 눌렀지만 두 글자가 안 들어간다» — 조용히 삼키지 않는다(3금지 ③).
  return { font, fits: font * CPV2_WIDEST_MARK_EM <= inner, need };
}

/** 격자 크기 한 벌 — 열 수·줄당 박스 수로 칸 폭과 글자 크기를 낸다. */
export function cargoPlanMetrics(gridCols, boxesPerRow, pageW) {
  const _n = (v, d) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : d);
  const cols = Math.max(1, Math.floor(_n(gridCols, 1)));
  const per = Math.max(1, Math.floor(_n(boxesPerRow, 1)));
  const W = _n(pageW, CPV2_PAGE_W_PRINT);
  const boxW = Math.max(0, (W - CPV2_PAGE_PAD - CPV2_BOX_GAP * (per - 1)) / per);
  const cellW = Math.max(0, (boxW - CPV2_BOX_CHROME) / cols);
  //  2.90-03 (검수사 «격자가 삐뚤뺴뚤입니다 억지로 껴 맞출려고 하는게 보입니다») —
  //    flex 균등분할은 남는 소수 픽셀을 칸마다 다르게 나눠 준다(테두리 0.5px 가 그 어긋남을 드러낸다).
  //    베이상세 인쇄가 쓰는 «고정 셀 폭»(fixedCellVar) 한 벌을 카고플랜도 쓴다 — 칸을 0.01px 단위로
  //    못박고 남는 폭은 줄 전체를 가운데로 민다. 열 적은 줄의 여백도 칸 폭 × 칸수로 정확히 맞는다.
  const cellFix = Math.floor(cellW * 100) / 100;
  const m = markFontForCellW(cellFix);
  //  3.7: 칸 세로는 가로에 묶인다 — 남는 세로는 늘려 쓰지 않고 비워 둔다(카스피 방식).
  const cellH = Math.floor(cellFix * CPV2_CELL_ASPECT * 100) / 100;
  return { boxW, cellW, cellFix, cellH, markFont: m.font, fits: m.fits, need: m.need };
}

export function autoPageLayout(trios, singles, colsPerRow = 5, deckOnlyKeys = null) {
  const allBoxes = [];
  trios.forEach(([topKey, pairKey]) => {
    const oddNum = parseInt(topKey, 10);
    allBoxes.push({ type: 'trio', oddNum, topKey, pairKey });
  });
  singles.forEach(s => {
    allBoxes.push({ type: 'single', oddNum: parseInt(s, 10), topKey: s, pairKey: null });
  });

  const n = allBoxes.length;
  if (n === 0) return [];

  // 사용자 약속: 상단 = ⌈(N+1)/2⌉
  const topCount = Math.ceil((n + 1) / 2);
  // 작은 번호(선수)→위 줄, 큰 번호(선미)→아래 줄
  const sortedAsc = [...allBoxes].sort((a, b) => a.oddNum - b.oddNum);
  let topBoxes = sortedAsc.slice(0, topCount);
  let bottomBoxes = sortedAsc.slice(topCount);

  // V7.38: deck-only 하단배치 자리바꿈 규칙 제거 (2026-06-09 확정 사항 재적용).
  //   hold 유무와 상관없이 베이 번호 순서가 절대 우선 — deck-only라고 순서를 깨고 내리면
  //   BAY 01이 하단으로 밀리는 버그(TMPZ 재현, .def 사전 적용 후 KSKM 등에서 재발).
  //   SWRG의 33·35·38이 하단인 것은 번호가 커서이지 deck-only라서가 아님 (과잉 일반화였음).
  //   deckOnlyKeys 인자는 호환을 위해 받기만 하고 무시.

  // 각 행 내부: 큰 번호 좌측 (카스피 정답)
  topBoxes.sort((a, b) => b.oddNum - a.oddNum);
  bottomBoxes.sort((a, b) => b.oddNum - a.oddNum);
  return bottomBoxes.length > 0 ? [topBoxes, bottomBoxes] : [topBoxes];
}

// ------------------------------------------------------------
// 4. row 위치 / active cols 단면 (get_row_positions, get_active_cols_symmetric)
// ------------------------------------------------------------
// M6.86.8.24: row label 생성. EDI 실데이터 기준 정확한 라벨.
//   - has_zero=true: evens + ['00'] + odds (가운데 00)
//   - has_zero=false: evens + odds (00 없음)
//   - cell_count 홀수 + has_zero=false: 홀수 row가 1개 더 (예: 7개 = evens[06,04,02] + odds[01,03,05,07])
//   - cell_count 짝수 + has_zero=false: evens = odds 동수 (예: 8개 = [08..02] + [01..07])
export function getRowPositions(cellCount, hasZero) {
  if (cellCount <= 0) return [];
  const pad = (n) => String(n).padStart(2, '0');
  if (hasZero) {
    // ★ 2.56-01: cellCount 짝수 + 00 포함이면 짝수(좌현) 쪽이 하나 더 많다 — 종전 half 대칭 가정은
    //   라벨을 cellCount-1 개만 만들어 좌현 끝 열이 증발했다(실측 SWTD 34베이: CASP 실물이
    //   10 08 06 04 02 00 01 03 05 07 인데 앱은 10 열이 없어 그 열 실컨 4대가 안 그려졌다).
    //   짝수 우선은 BayPlan 의 flex 폴백(buildGridRowsFromCells: leftCount=ceil)이 이미 쓰던 규약과 같다.
    //   cellCount 홀수(대칭 배)는 종전과 동일 — 39척 전수에서 바뀌는 곳은 SWTD 34 · NSFR 3·4·5 뿐.
    const nonZero = cellCount - 1;
    const nEvens = Math.ceil(nonZero / 2);
    const nOdds = nonZero - nEvens;
    const evens = [];
    for (let n = nEvens * 2; n > 0; n -= 2) evens.push(pad(n));
    const odds = [];
    for (let n = 1; n <= nOdds * 2 - 1; n += 2) odds.push(pad(n));
    return [...evens, '00', ...odds];
  } else {
    // has_zero=false: 홀수 cellCount면 odds가 1개 더, 짝수면 동수
    const halfEvens = Math.floor(cellCount / 2);
    const halfOdds = cellCount - halfEvens;
    const evens = [];
    for (let n = halfEvens * 2; n > 0; n -= 2) evens.push(pad(n));
    const odds = [];
    for (let n = 1; n <= halfOdds * 2 - 1; n += 2) odds.push(pad(n));
    return [...evens, ...odds];
  }
}

// TallyOne 1.48: 열(row) 표기 정렬 순서 — 위 getRowPositions 와 **같은 규약**을 비교자로 옮긴 것.
//   짝수는 큰 수부터(06 04 02) → 00 → 홀수는 작은 수부터(01 03 05 07). 종이 베이플랜의 가로 배치 그대로다.
//   판정을 두 벌로 만들지 않으려고 여기(같은 파일)에 둔다.
export function rowOrderRank(rowStr) {
  const n = parseInt(rowStr, 10);
  if (!Number.isFinite(n)) return 999;
  if (n === 0) return 0;
  return (n % 2 === 0) ? -n : n;
}

export function getActiveColsSymmetric(cellCount, nTotal) {
  const active = new Set();
  if (cellCount >= nTotal) {
    for (let i = 0; i < nTotal; i++) active.add(i);
    return active;
  }
  if (cellCount <= 0) return active;

  const center = Math.floor(nTotal / 2);
  if (nTotal % 2 === 1) {
    if (cellCount % 2 === 1) {
      const half = Math.floor((cellCount - 1) / 2);
      for (let i = center - half; i <= center + half; i++) active.add(i);
    } else {
      // M6.92.7: 짝수 cellCount + 홀수 nTotal (hasZero=true). row 라벨 [10,08,...,00,01,...,07,09]
      //   row 00은 idx=center, row 01은 idx=center+1. PDF 정답: 가운데 row 00,01 + 좌우 대칭 채움.
      //   cellCount=2 → {center, center+1} (row 00,01)
      //   cellCount=8 → {center-3..center+4} (row 06,04,02,00,01,03,05,07)
      const half = cellCount / 2;
      for (let i = center - half + 1; i <= center + half; i++) active.add(i);
    }
  } else {
    const half = Math.floor(cellCount / 2);
    for (let i = center - half; i < center; i++) active.add(i);
    for (let i = center; i < center + half; i++) active.add(i);
    if (cellCount % 2 === 1) {
      const extra = center + half;
      if (extra < nTotal) active.add(extra);
    }
  }
  return active;
}

// ------------------------------------------------------------
// 5. 마크 빌드 (build_bay_marks)
// ------------------------------------------------------------
// containers: [{ bay, row, tier, pod, iso, dg, awk, oog, ... }, ...]
// posMap: Map("bay|tier" → Map(rowLbl → container))
// getSelfMarkFn: (container, pod) => 'o'|'RF'|'RE'|'DG'|'FR'|'TK'|'OT'|'F'|'e'|'E'|'X' 등 (2.98-10: 특수화물은 두 글자)
//   (검수앱 자체 마크 로직을 호출자가 주입 — AWK, OOG 등 검수앱 고유 마크 보존)
export function buildPosMap(containers) {
  // bay/tier는 string("01") or number(1) 양쪽 케이스 안전 처리 — Number로 통일
  const posMap = new Map();
  for (const c of containers) {
    const bay = Number(c.bay);
    const tier = Number(c.tier);
    if (!Number.isFinite(bay) || !Number.isFinite(tier)) continue;
    const rowLbl = String(c.row).padStart(2, '0');
    const key = `${bay}|${tier}`;
    if (!posMap.has(key)) posMap.set(key, new Map());
    posMap.get(key).set(rowLbl, c);
  }
  return posMap;
}

// 페어 키 형식: "(EE)OO" — 짝수 EE + 홀수 OO 데이터를 합쳐 그림.
// 단독 키 형식: "OO" — 홀수 OO 자체 + 양옆 짝수 shadow X.
// xrayMap: { cn: true } 형태. 해당 컨테이너 위치에 xray 플래그 표시.
// getColorKeyFn(c): 컨테이너의 컬러 매핑 key 반환 (양하: 선사코드, 선적: POD 3자). 평택분 외엔 null.
// isThroughFn(c): 통과화물 판정. 회색 셀 처리용.
export function buildBayMarks(bayKey, posMap, pod, getSelfMarkFn, xrayMap, getColorKeyFn, isThroughFn, shiftMap, coveredBays, blockedSets) {
  const marks = new Map();
  const xrays = new Map();
  const shifts = new Map();  // V8.98: 쉬프팅(재적부) 컨테이너 위치 플래그
  const urgents = new Map(); // V9.03: 긴급 화물 (예보의 긴급리스트 — c.urgent 플래그)
  const luggs = new Map();   // V9.03: 수화물 컨테이너 (c.lugg 플래그)
  const colors = new Map();
  const throughs = new Map();
  const shadow20s = new Map(); // M6.86.8.19: 양옆 짝수 20ft 자리 = 회색 표시
  // 2.38-01 검수사 확정: 칠은 «리스트가 풀이냐»로 정한다. 마크가 F냐로 보면
  //   DG·TK·FR·OT는 풀인데도 제 글자를 달고 있어 칠에서 빠져 엠티처럼 보인다
  //   («DG TK FR OT로 표기되면 풀로 안보일수 있으니까요»).
  //   ⚠ 자기 셀에만 단다 — 옆 짝수 40피트가 차지한 홀수 자리(X)는 그 자리 화물이 아니라
  //   40피트가 풀이어도 칠하지 않는다(«풀이라고 해도 홀수베이에는 셀색을 넣지 않습니다»).
  const fulls = new Map();
  //  ★ 5.15 (검수사 2026-11-19 «간단히» 플랜) — 40피트 이상이면 칸에 사선을 긋는다(카스피 방식). 자기 칸에만 단다.
  const bigs = new Map();
  // ── TallyOne 2.97: **OOG 는 방향만 그린다.** (검수사 확정 2026-08-31) ──
  //   원문 — *"플랜은 간단하게 높이 화물이며 좌우폭이 오버 여부만 보여 주면 됩니다.
  //           너무 깊이 안들어 가도 됩니다"* · *"치수도 플랜에 있어서는 안됩니다.
  //           이유는 검수사의 눈으로 실측해서 기록합니다"*
  //   종이 베이플랜은 셀 위 사각형(높이 초과) · 좌우 삼각형(폭 초과)으로 그린다.
  //   우리는 같은 뜻을 **셀 테두리 굵은 선**으로 낸다 — 숫자는 넣지 않는다.
  const oogs = new Map();
  const ensureOogTier = (tier) => { if (!oogs.has(tier)) oogs.set(tier, new Map()); return oogs.get(tier); };
  const ensureTier = (tier) => {
    if (!marks.has(tier)) marks.set(tier, new Map());
    return marks.get(tier);
  };
  const ensureXrayTier = (tier) => {
    if (!xrays.has(tier)) xrays.set(tier, new Map());
    return xrays.get(tier);
  };
  const ensureShiftTier = (tier) => {
    if (!shifts.has(tier)) shifts.set(tier, new Map());
    return shifts.get(tier);
  };
  const ensureColorTier = (tier) => {
    if (!colors.has(tier)) colors.set(tier, new Map());
    return colors.get(tier);
  };
  const ensureThroughTier = (tier) => {
    if (!throughs.has(tier)) throughs.set(tier, new Map());
    return throughs.get(tier);
  };
  const ensureShadow20Tier = (tier) => {
    if (!shadow20s.has(tier)) shadow20s.set(tier, new Map());
    return shadow20s.get(tier);
  };
  const tagXray = (c, tier, rowLbl) => {
    if (xrayMap && c.cn && xrayMap[c.cn]) {
      ensureXrayTier(tier).set(rowLbl, true);
    }
  };
  const tagShift = (c, tier, rowLbl) => {
    if (shiftMap && c.cn && shiftMap[c.cn]) {
      ensureShiftTier(tier).set(rowLbl, isKeepShift(shiftMap[c.cn]) ? 'keep' : isPredShift(shiftMap[c.cn]) ? 'pred' : true);   // 4.16: 예측은 'pred'(칸 ◇ — 확정 아님) · 4.48: 선사 지시 본선 잔류 예보는 'keep'(노란 ◆)
    }
  };
  const ensureUrgentTier = (tier) => { if (!urgents.has(tier)) urgents.set(tier, new Map()); return urgents.get(tier); };
  const ensureLuggTier = (tier) => { if (!luggs.has(tier)) luggs.set(tier, new Map()); return luggs.get(tier); };
  //  2.97: OOG 방향 — 높이(ovh) / 좌우폭(ovw·oogL·oogR). 값이 아니라 **여부**만 남긴다.
  const tagOog = (c, tier, rowLbl) => {
    if (!c) return;
    const h = Number(c.ovh || 0) > 0;
    const w = Number(c.ovw || 0) > 0 || Number(c.oogL || 0) > 0 || Number(c.oogR || 0) > 0;
    if (h || w) ensureOogTier(tier).set(rowLbl, (h ? 'H' : '') + (w ? 'W' : ''));
  };
  const tagUrgentLugg = (c, tier, rowLbl) => {   // V9.03: 컨테이너 플래그 기반 (예보 저장 시 태깅)
    if (c && c.urgent) ensureUrgentTier(tier).set(rowLbl, true);
    if (c && c.lugg) ensureLuggTier(tier).set(rowLbl, true);
    tagOog(c, tier, rowLbl);   // 2.97: 같은 자리에서 함께 태깅 — 호출부를 늘리지 않는다
  };
  const ensureFullTier = (tier) => { if (!fulls.has(tier)) fulls.set(tier, new Map()); return fulls.get(tier); };
  const tagFull = (c, tier, rowLbl) => {
    if (c && String(c.fe || '').toUpperCase() !== 'E') ensureFullTier(tier).set(rowLbl, true);
  };
  //  40피트 이상인가 — ISO 6346 정규화 라벨(45GP→40HC 등)로. 사선(tagBig)과 X 표시가 같이 쓴다.
  const is40OrMoreOf = (c) => { const lbl = isoToLabel(c && c.iso) || ''; return lbl.startsWith('40') || lbl.startsWith('45'); };
  const tagBig = (c, tier, rowLbl, bb) => {
    if (!c) return;
    //  40피트 판정은 아래 X(옆 자리 차지) 판정과 한 벌 — is40OrMoreOf. 규격이 비면 어느 쪽도 40피트로 보지 않는다.
    if (is40OrMoreOf(c)) { if (!bigs.has(tier)) bigs.set(tier, new Map()); bigs.get(tier).set(rowLbl, true); }
  };
  const tagColor = (c, tier, rowLbl) => {
    if (getColorKeyFn) {
      const k = getColorKeyFn(c);
      if (k) ensureColorTier(tier).set(rowLbl, k);
    }
  };
  const tagThrough = (c, tier, rowLbl) => {
    if (isThroughFn && isThroughFn(c)) {
      ensureThroughTier(tier).set(rowLbl, true);
    }
  };

  if (bayKey.startsWith('(')) {
    const m = bayKey.replace('(', '').replace(')', '');
    const even = parseInt(m.slice(0, 2), 10);
    const odd = parseInt(m.slice(2), 10);
    for (const b of [even, odd]) {
      for (const [key, rowMap] of posMap.entries()) {
        const [bb, tier] = key.split('|').map(Number);
        if (bb === b) {
          const tierMap = ensureTier(tier);
          for (const [rowLbl, c] of rowMap.entries()) {
            // V9.57: 짝수·홀수 베이가 같은 tier·row를 주장하면 조용히 덮어쓰지 않는다 —
            //   단독 분기(아래 tierMap.has 가드)와 동일하게 먼저 그린 셀 유지 + 충돌을 경고로 드러냄
            //   (물리적으로 같은 슬롯에 2대 = 데이터 이상. 무음 덮어쓰기는 표에서 1대를 증발시킨다).
            if (tierMap.has(rowLbl)) {
              console.warn(`[cargoPlanCore] 페어 ${bayKey} 좌표 충돌: bay ${b} tier ${tier} row ${rowLbl} — ${(c && c.cn) || '?'} 표시 생략(먼저 그린 셀 유지)`);
              continue;
            }
            tierMap.set(rowLbl, getSelfMarkFn(c, pod));
            tagXray(c, tier, rowLbl);
            tagShift(c, tier, rowLbl);
            tagUrgentLugg(c, tier, rowLbl);
            tagColor(c, tier, rowLbl);
            tagFull(c, tier, rowLbl);
            tagBig(c, tier, rowLbl, b);
            tagThrough(c, tier, rowLbl);
          }
        }
      }
    }
  } else {
    const odd = parseInt(bayKey, 10);
    for (const [key, rowMap] of posMap.entries()) {
      const [bb, tier] = key.split('|').map(Number);
      if (bb === odd) {
        const tierMap = ensureTier(tier);
        for (const [rowLbl, c] of rowMap.entries()) {
          tierMap.set(rowLbl, getSelfMarkFn(c, pod));
          tagXray(c, tier, rowLbl);
          tagShift(c, tier, rowLbl);
          tagUrgentLugg(c, tier, rowLbl);
          tagColor(c, tier, rowLbl);
          tagFull(c, tier, rowLbl);
          tagBig(c, tier, rowLbl, odd);
          tagThrough(c, tier, rowLbl);
        }
      }
    }
    for (const adjEven of [odd - 1, odd + 1]) {
      if (adjEven > 0) {
        for (const [key, rowMap] of posMap.entries()) {
          const [bb, tier] = key.split('|').map(Number);
          if (bb === adjEven) {
            const tierMap = ensureTier(tier);
            for (const [rowLbl, c] of rowMap.entries()) {
              // ★ 2.56-02: 차단칸(선박 구조상 없는 자리)에는 **이웃 베이의 그림자를 그리지 않는다.**
              //   실측 SWTD 33베이 — 09열 한 줄만 있는 베이인데 이웃 32·34의 40피트 44+40대가
              //   차단열 10칸에 X 로 찍혔다(검수사 «왜 잔재가 보여야 하는지»). CASP 실물은 X 없음.
              //   자기 베이 실컨이 차단칸을 뚫는 안전장치(사전 오설정 증거)는 그대로다 — 여기는
              //   «남의 베이 컨의 그림자»라 자리가 없으면 그리지 않는 것이 물리적으로 맞다.
              if (blockedSets) {
                const _bSet = tier >= 80 ? blockedSets.deck : blockedSets.hold;
                if (_bSet && _bSet.has(`${tier}-${rowLbl}`)) continue;
              }
              // M6.91.2: ISO 6346 표준 사이즈 판정.
              //   isoToLabel로 정규화 (45GP → 40HC, L5G1 → 45HC, 45R1 → 40RF 등)
              //   → 양하/선적이 다른 표기로 들어와도 일관 분류.
              const is40OrMore = is40OrMoreOf(c);
              if (tierMap.has(rowLbl)) continue;
              if (is40OrMore) {
                tierMap.set(rowLbl, 'X');
                // V8.89: 인접 40ft 점유 표시(X) 셀에도 색·통과 태그 상속 — 같은 통과 컨이
                //   쌍 박스에선 회색인데 단독 박스에선 흰 배경 검정 X로 갈라지던 비일관(사용자 보고 2026-07-13).
                //   평택분 X는 선사/포트 색 글자, 통과분 X는 회색 배경(쌍 박스와 동일 규칙).
                tagColor(c, tier, rowLbl);
                tagThrough(c, tier, rowLbl);
                // V8.98: 자기 박스가 없는 베이(골격 밖, 예: MAMP 27번)의 쉬프팅 컨은
                //   이 인접 점유 셀이 유일한 표시 자리 — 여기에만 ◆ (자기 박스 있으면 중복 방지 위해 생략)
                if (coveredBays && !coveredBays.has(bb)) tagShift(c, tier, rowLbl);
              } else {
                // 20ft 짝수: 셀 자리 차지 + 회색 (마크 없음)
                ensureShadow20Tier(tier).set(rowLbl, true);
                if (coveredBays && !coveredBays.has(bb)) tagShift(c, tier, rowLbl);   // V8.98: 위와 동일 원칙
              }
            }
          }
        }
      }
    }
  }
  return { marks, xrays, shifts, urgents, luggs, colors, throughs, shadow20s, fulls, oogs, bigs };
}

// ------------------------------------------------------------
// 6. 한 베이의 모든 렌더 데이터를 한 번에 계산 (편의 함수)
// ------------------------------------------------------------
// 컴포넌트는 이 함수가 반환하는 객체를 그대로 JSX로 렌더.
import { getBayOverride } from './data/shipBayDict_pdf_override.js';
import { isoToLabel, isReeferIso, isAlphaOpenTopIso } from './utils.js';   // 3.60-10: isReeferIso — 리퍼 판정 한 벌

// M6.91.0: PDF STOWAGE INSTRUCTION에서 추출한 베이별 정답 데이터 사용 (DJCT/SWAT 우선).
//   override가 있으면 추측 안 함. 없으면 베이사전 기본 fallback.

// ★ 2.56 (검수사 확정 2026-08-26): «자료만 받고 그림은 베이매트릭스대로.»
//   격자(구조) 계산을 computeBayGridSpec 한 벌로 분리 — 카고플랜(computeBayRenderData)은 이 스펙 위에
//   마크만 얹고, 베이플랜·베이상세·콘앱은 buildBayGrid 로 같은 스펙을 받아 그린다.
//   짝 박스 (EE)OO 의 entry 는 여기서 홀수 키로 정규화해 찾는다(매트릭스는 페어를 홀수 키에 저장,
//   짝수 키는 pairEven 으로만 존재 — shipMatrixBuilder.js:350 delete byBay[evenStr]).
//   격자 규칙 수정은 이 파일 한 곳이다. 세 화면 동일성은 tools/smoke_baygrid.cjs 가 매 빌드 지킨다.
export function computeBayGridSpec(bayKey, pdfBays, matrixBays, posMap, shipBayDef, shipCode) {
  // V8.98: 레이아웃이 자기 박스로 커버하는 베이 번호 집합 — "(EE)OO"는 EE·OO 둘 다, "NN"은 NN.
  const coveredBays = new Set();
  for (const k of Object.keys(pdfBays || {})) {
    const mm = String(k).match(/^\((\d+)\)(\d+)$/);
    if (mm) { coveredBays.add(parseInt(mm[1], 10)); coveredBays.add(parseInt(mm[2], 10)); }
    else { const n = parseInt(k, 10); if (Number.isFinite(n)) coveredBays.add(n); }
  }
  const pdf = pdfBays[bayKey];
  if (!pdf) return null;

  // M6.94.0 사용자 원칙: shipBayDef.source==='user' 또는 entry에 _userOwned 마크 있으면
  //   AI 자동 보강/추론/union 모두 차단. 사용자 입력 그대로 사용.
  const isUserSource = shipBayDef?.source === 'user' || shipBayDef?._userOwned === true;

  const isPair = bayKey.startsWith('(');
  let oddNum;
  if (isPair) {
    oddNum = parseInt(bayKey.replace('(', '').replace(')', '').slice(2), 10);
  } else {
    oddNum = parseInt(bayKey, 10);
  }
  const bayData = matrixBays.find(b => b.bayNum === oddNum);

  // M6.93.10: 사용자가 매트릭스 빌더로 저장한 cells 우선 사용.
  //   bayData는 v5 matrixBays라 사용자 수정 cells 무시됨 (사용자 보고).
  //   shipBayDef.baysSummary에서 직접 lookup. 필드명 호환 (bayNo 2자리 / bay 3자리).
  //   ★ 2.56: 짝 박스도 이 홀수 키 lookup 이 정본이다 — 짝수 키로 찾으면 매트릭스 빌더본에서
  //     entry 를 놓쳐 폴백 격자가 그려진다(베이플랜·베이상세가 갈리던 근본 원인).
  const oddKey2 = String(oddNum).padStart(2, '0');
  const oddKey3 = String(oddNum).padStart(3, '0');
  const userBay = shipBayDef?.baysSummary?.find(b =>
    b.bayNo === oddKey2 || b.bay === oddKey3 || b.bay === oddKey2
  );
  // V9.04: 사용불가 셀(blockedCells — 선박 구조상 없는 자리) 조회 세트.
  //   XTPG BAY25 80티어처럼 한 티어에 로우가 부분 부분만 있는 구조를 카고플랜에도 반영
  //   (기존엔 buildEmptyBayRenderData(베이플랜·미리보기)만 지원 → 82티어가 허공에 뜬 그림).
  //   페어 박스면 짝수 베이 entry의 blockedCells도 합친다.
  const _evenNumForBlk = isPair ? parseInt(bayKey.replace('(', '').replace(')', '').slice(0, 2), 10) : null;
  const _evenBayForBlk = (_evenNumForBlk != null) ? shipBayDef?.baysSummary?.find(b =>
    b.bayNo === String(_evenNumForBlk).padStart(2, '0') || b.bay === String(_evenNumForBlk).padStart(3, '0') || b.bay === String(_evenNumForBlk).padStart(2, '0')
  ) : null;
  const _blkDeckC = new Set();
  const _blkHoldC = new Set();
  for (const _bsrc of [userBay, _evenBayForBlk]) {
    if (!_bsrc || !_bsrc.blockedCells) continue;
    (_bsrc.blockedCells.deckBlocked || []).forEach(x => _blkDeckC.add(`${Number(x.tier)}-${String(x.row).padStart(2, '0')}`));
    (_bsrc.blockedCells.holdBlocked || []).forEach(x => _blkHoldC.add(`${Number(x.tier)}-${String(x.row).padStart(2, '0')}`));
  }

  // M6.91.0: PDF override가 있으면 그대로 사용 (베이마다 다른 row 구조 정확히)
  // M6.93.12 fix #2 (지침서 §6.2): userBay > override 우선순위 역전.
  //   사용자가 매트릭스 빌더에서 직접 입력한 정답이 개발자가 박은 PDF override보다 우선.
  //   rowCount, hasZero, deckTiers, holdTiers, deckCells, holdCells 모두 사용자 우선.
  const override = getBayOverride(shipCode, oddNum);
  const rowMaxOdd = shipBayDef?.rowMaxOdd;
  const rowMaxEven = shipBayDef?.rowMaxEven;
  // M6.93.12 fix #9 → M6.94.0 수정:
  //   사용자 데이터 보호 원칙: userBay 있으면 (사용자가 입력한 베이) rowCount + 사전 통일값만 사용.
  //   다른 베이 cells max로 추론(inferredMax)은 AI 임시 베이사전일 때만 적용.
  //   사용자가 BAY 11에 rowCount=8 입력 + BAY 23에 rowCount=10 입력하면, BAY 11은 8 그대로 (BAY 23의 10으로 추론 X).
  const userRowCount = (typeof userBay?.rowCount === 'number' && userBay.rowCount > 0) ? userBay.rowCount : null;
  const allBays = shipBayDef?.baysSummary || [];
  const allDeckCells = allBays.flatMap(b => Array.isArray(b.deckCells) ? b.deckCells : []).filter(c => c > 0);
  const allHoldCells = allBays.flatMap(b => Array.isArray(b.holdCells) ? b.holdCells : []).filter(c => c > 0);
  const inferredDeckMax = allDeckCells.length > 0 ? Math.max(...allDeckCells) : null;
  const inferredHoldMax = allHoldCells.length > 0 ? Math.max(...allHoldCells) : null;

  // 사용자 데이터 보호 (M6.94.9 강화): user dict면 inferredMax 차단.
  // 이전 isUserOwnedBay(=isUserSource && userBay)는 userBay 베이번호 매칭 실패 시 보호 풀림.
  // → isUserSource(dict 전체 user)로 넓혀 매칭 실패해도 절대 보호.
  // V7.38: 지침 5.1 정합 — user 아닐 때 override(.def/PDF, 검증된 설계값)가
  //   자동 사전(rowMax/inferred)보다 우선. (이전: 자동값이 override를 가려
  //   .def 정답 4행 베이가 v5의 8행으로 그려지는 버그 — KSKM bay01)
  const ovDeckRow = (!isUserSource && override && typeof override.rowCount === 'number' && override.rowCount > 0)
    ? override.rowCount : null;
  // .def는 홀드 폭을 holdCells로 따로 가짐 (데크보다 좁은 홀드 — NBTD bay01)
  const ovHoldRow = (!isUserSource && override)
    ? ((override.defSource && override.holdCells?.length > 0) ? override.holdCells[0] : ovDeckRow)
    : null;
  const deckRowMax = userRowCount
    || ovDeckRow
    || (rowMaxEven && rowMaxEven > 0 ? rowMaxEven : null)
    || (isUserSource ? null : inferredDeckMax)
    || (override ? override.rowCount : 10);
  const holdRowMax = userRowCount
    || ovHoldRow
    || (rowMaxOdd && rowMaxOdd > 0 ? rowMaxOdd : null)
    || (isUserSource ? null : inferredHoldMax)
    || (override ? override.rowCount : 9);
  let hasZero;
  let deckHasZero, holdHasZero;
  // EDI 실데이터로 데크/홀드 00 + 구역 유무 먼저 계산 (단일 진실)
  const bayNumsToCheck = isPair
    ? [parseInt(bayKey.replace('(', '').replace(')', '').slice(0, 2), 10), oddNum]
    : [oddNum];
  const ediRows = new Set();
  let ediDeckHas0 = false, ediHoldHas0 = false, ediHasDeck = false, ediHasHold = false;
  for (const [key, rowMap] of posMap.entries()) {
    const [bb, tt] = key.split('|').map(Number);
    if (bayNumsToCheck.includes(bb)) {
      const isDeck = tt >= 80;
      if (isDeck) ediHasDeck = true; else ediHasHold = true;
      for (const [rowLbl] of rowMap.entries()) {
        const rn = Number(rowLbl);
        ediRows.add(rn);
        if (rn === 0) { if (isDeck) ediDeckHas0 = true; else ediHoldHas0 = true; }
      }
    }
  }
  hasZero = ediRows.has(0);
  // 사전값 폴백 (EDI에 해당 구역 컨테이너가 없을 때만)
  // V7.38: user 아닐 때 override hasZero가 자동 사전보다 우선 (지침 5.1)
  const dictHasZero = (isUserSource && typeof userBay?.hasZero === 'boolean') ? userBay.hasZero
    : (override && typeof override.hasZero === 'boolean') ? override.hasZero
    : (typeof userBay?.hasZero === 'boolean') ? userBay.hasZero : false;
  const dictDeckZero = (isUserSource && userBay?.deckHasZero != null) ? userBay.deckHasZero
    : (override?.deckHasZero != null) ? override.deckHasZero
    : (userBay?.deckHasZero != null) ? userBay.deckHasZero : dictHasZero;
  const dictHoldZero = (isUserSource && userBay?.holdHasZero != null) ? userBay.holdHasZero
    : (override?.holdHasZero != null) ? override.holdHasZero
    : (userBay?.holdHasZero != null) ? userBay.holdHasZero : dictHasZero;
  // 베이매트릭스가 기본(진실): 매트릭스 명시값(null 아님) 우선 → 없을 때만 EDI 판정.
  //   사용자가 데크00 체크 → EDI에 00 화물 없어도(선적 등) 09 안 생김.
  deckHasZero = (dictDeckZero != null) ? dictDeckZero : (ediHasDeck ? ediDeckHas0 : false);
  holdHasZero = (dictHoldZero != null) ? dictHoldZero : (ediHasHold ? ediHoldHas0 : false);

  // M6.93.12 fix #2: userBay tiers > override tiers > bayData > pdf
  // M6.94.14: isUserSource면 user가 비운 tier(빈 배열)를 그대로 존중 — pdf 자동 채움 금지.
  //   증상: 매트릭스에서 hold 없는 베이인데 카고플랜에 hold가 pdf.hold_t로 채워져 그려짐.
  let deckTiers, holdTiers;
  if (isUserSource && userBay) {
    deckTiers = (userBay.deckTiers?.length > 0) ? userBay.deckTiers
      : (userBay.deckTiersLocal?.length > 0) ? userBay.deckTiersLocal : [];
    holdTiers = (userBay.holdTiers?.length > 0) ? userBay.holdTiers
      : (userBay.holdTiersLocal?.length > 0) ? userBay.holdTiersLocal : [];
  } else if (override) {
    // V7.38: override(.def/PDF)가 있으면 자동 사전(baysSummary/v5)보다 우선 (지침 5.1).
    //   빈 holdTiers=[]도 "홀드 없음"으로 그대로 존중 — 자동값이 유령 홀드를 채우던 버그 제거 (KSKM bay27).
    deckTiers = override.deckTiers || [];
    holdTiers = override.holdTiers || [];
  } else {
    deckTiers = (userBay?.deckTiers && userBay.deckTiers.length > 0 ? userBay.deckTiers : null)
      || (userBay?.deckTiersLocal && userBay.deckTiersLocal.length > 0 ? userBay.deckTiersLocal : null)
      || (bayData?.deckTiers && bayData.deckTiers.length > 0 ? bayData.deckTiers : pdf.deck_t);
    holdTiers = (userBay?.holdTiers && userBay.holdTiers.length > 0 ? userBay.holdTiers : null)
      || (userBay?.holdTiersLocal && userBay.holdTiersLocal.length > 0 ? userBay.holdTiersLocal : null)
      || (bayData?.holdTiers && bayData.holdTiers.length > 0 ? bayData.holdTiers : pdf.hold_t);
  }

  // M6.93.12 fix #10 → M6.94.0 수정:
  //   사용자 데이터 보호 원칙: userBay (사용자가 입력한 베이)는 EDI union 절대 안 함.
  //   사용자가 빈 배열 [] 입력했어도 그대로 (의도 존중).
  //   AI 임시 베이사전 (user source 아님)일 때만 EDI 새 tier union (컨테이너 누락 방지).
  const ediHoldSet = new Set();
  const ediDeckSet = new Set();
  const bayNumsForTier = isPair
    ? [parseInt(bayKey.replace('(', '').replace(')', '').slice(0, 2), 10), oddNum]
    : [oddNum, oddNum - 1, oddNum + 1].filter(b => b > 0);
  for (const [key] of posMap.entries()) {
    const [bb, t] = key.split('|').map(Number);
    if (bayNumsForTier.includes(bb) && Number.isFinite(t) && t > 0) {
      if (t >= 80) ediDeckSet.add(t);
      else ediHoldSet.add(t);
    }
  }
  // M6.94.9: user dict면 EDI tier union 절대 차단 (isUserSource 기준).
  //   이전 (!isUserOwnedBay): userBay 베이번호 매칭 실패 시 union 적용되어
  //   저장 직후엔 맞다가 나중에 EDI 로드하면 user tier에 EDI tier가 합쳐지던 버그.
  //   사용자 명시: 수정한 매트릭스는 절대 불변. AI 임시 사전(user 아님)만 EDI union.
  if (!isUserSource && deckTiers && Array.isArray(deckTiers)) {
    const merged = new Set([...deckTiers.map(Number), ...ediDeckSet]);
    deckTiers = [...merged].sort((a, b) => b - a);
  }
  if (!isUserSource && holdTiers && Array.isArray(holdTiers)) {
    const merged = new Set([...holdTiers.map(Number), ...ediHoldSet]);
    holdTiers = [...merged].sort((a, b) => b - a);
  }

  const nDeck = deckTiers.length;
  const nHold = holdTiers.length;


  // M6.93.12 fix #2: cells 우선순위 — userBay > override > v5 cells > v5 deckCells > fallback
  let deckCells, holdCells;
  // V7.38: .def override(defSource)는 무추측 원칙 — 명시 cells 또는 영역 가득(rowMax).
  //   v5 cells 추정이 .def 직사각을 피라미드로 왜곡하던 버그 제거 (KSKM bay01).
  //   PDF override(수기, cells 없음)는 기존 폴백 유지 (DJCT/SWAT 회귀 방지).
  const defStrict = !isUserSource && !!override?.defSource;
  if (!defStrict && userBay?.deckCells && userBay.deckCells.length > 0) {
    deckCells = userBay.deckCells.slice(0, nDeck);
  } else if (override?.deckCells && override.deckCells.length > 0) {
    deckCells = override.deckCells;
  } else if (defStrict) {
    deckCells = new Array(nDeck).fill(deckRowMax);
  } else if (bayData?.cells && bayData.cells.length > 0) {
    deckCells = bayData.cells.slice(0, nDeck);
  } else if (bayData?.deckCells && bayData.deckCells.length > 0) {
    deckCells = bayData.deckCells.slice(0, nDeck);
  } else {
    deckCells = new Array(nDeck).fill(deckRowMax);
  }
  if (!defStrict && userBay?.holdCells && userBay.holdCells.length > 0) {
    holdCells = userBay.holdCells.slice(0, nHold);
  } else if (override?.holdCells && override.holdCells.length > 0) {
    holdCells = override.holdCells;
  } else if (defStrict) {
    holdCells = new Array(nHold).fill(holdRowMax);
  } else if (bayData?.cells && bayData.cells.length > 0) {
    holdCells = bayData.cells.slice(nDeck, nDeck + nHold);
  } else if (bayData?.holdCells && bayData.holdCells.length > 0) {
    holdCells = bayData.holdCells.slice(0, nHold);
  } else {
    holdCells = new Array(nHold).fill(holdRowMax);
  }
  // 길이 보정 (cells 부족하면 rowMax로 채움)
  if (deckCells.length < nDeck) deckCells = [...deckCells, ...new Array(nDeck - deckCells.length).fill(deckRowMax)];
  if (holdCells.length < nHold) holdCells = [...holdCells, ...new Array(nHold - holdCells.length).fill(holdRowMax)];

  // M6.94.1: deck/hold 그리드 통일 (사용자 정정 모델 — BayPlan의 pageBayDictGrid와 동일 정신)
  // M6.94.7: deck/hold 폭 모두 cells 실제 max 기반 (rowCount/rowMax 아님 — 사용자 확정 원칙).
  const _deckCellsMax = deckCells.map(Number).filter(v => v > 0).length ? Math.max(...deckCells.map(Number).filter(v => v > 0)) : deckRowMax;
  const _holdCellsMax = holdCells.map(Number).filter(v => v > 0).length ? Math.max(...holdCells.map(Number).filter(v => v > 0)) : holdRowMax;
  // V7.01 원본 방식 복원: cells_max가 곧 최종 폭(00 포함). +1 중복 금지(셀 늘어남 회귀).
  //   데크/홀드 hasZero만 따로 적용.
  const deckRowPos = getRowPositions(_deckCellsMax, deckHasZero);
  const holdRowPos = getRowPositions(_holdCellsMax, holdHasZero);
  const nDeckCols = deckRowPos.length;
  const nHoldCols = Math.min(holdRowPos.length, nDeckCols);

  return {
    bayKey,
    isPair,
    oddNum,
    coveredBays,
    hasEntry: !!(userBay || _evenBayForBlk),
    deckTiers, holdTiers, nDeck, nHold,
    hasZero, deckHasZero, holdHasZero,
    deckCells, holdCells,
    deckRowPos, holdRowPos, nDeckCols, nHoldCols,
    blkDeck: _blkDeckC, blkHold: _blkHoldC,
    // M6.94.0 사용자 시각 정렬/padding (BayBox에서 우선 적용)
    deckAlign: userBay?.deckAlign || 'center',
    deckPadLeft: typeof userBay?.deckPadLeft === 'number' ? userBay.deckPadLeft : 0,
    deckPadRight: typeof userBay?.deckPadRight === 'number' ? userBay.deckPadRight : 0,
    holdAlign: userBay?.holdAlign || 'center',
    holdPadLeft: typeof userBay?.holdPadLeft === 'number' ? userBay.holdPadLeft : 0,
    holdPadRight: typeof userBay?.holdPadRight === 'number' ? userBay.holdPadRight : 0,
    // V7.57: 해치커버 수 복구. M6.94.15: 페어는 짝수(even) 베이 우선, 없으면 홀수(odd). M6.94.44: 0 허용, 홀드 없으면 0.
    // 2.98-14: 같은 원천에서 실측 커버 경계(hatchRows)도 함께 싣는다 — 막대를 등분이 아니라 경계 열수로 그린다.
    ...(() => {
      const findBay = (n) => {
        if (n == null || Number.isNaN(n)) return null;
        const k2 = String(n).padStart(2, '0');
        const k3 = String(n).padStart(3, '0');
        return shipBayDef?.baysSummary?.find(b => b.bayNo === k2 || b.bay === k3 || b.bay === k2) || null;
      };
      const evenNum = isPair ? parseInt(bayKey.replace('(', '').replace(')', '').slice(0, 2), 10) : null;
      let src = null;
      for (const n of [evenNum, oddNum]) {
        const e = findBay(n);
        if (e && typeof e.hatchCount === 'number') { src = e; break; }
      }
      let hrSrc = (src && Array.isArray(src.hatchRows)) ? src : null;
      if (!hrSrc) for (const n of [evenNum, oddNum]) {
        const e = findBay(n);
        if (e && Array.isArray(e.hatchRows)) { hrSrc = e; break; }
      }
      return {
        hatchCount: Math.max(0, Math.min(3, (typeof src?.hatchCount === 'number') ? src.hatchCount : ((holdTiers && holdTiers.length > 0) ? 1 : 0))),
        hatchRows: hrSrc ? hrSrc.hatchRows : null,
      };
    })(),
  };
}

// 스펙 + 마크 → tier별 셀 배열. marksBundle 이 null 이면 빈 격자(마크 없음 — 베이플랜·베이상세·콘앱용).
export function assembleBayRows(spec, marksBundle) {
  const _mb = marksBundle || {};
  const bayMarks = _mb.marks || new Map();
  const bayXrays = _mb.xrays || new Map();
  const bayShifts = _mb.shifts || new Map();
  const bayUrgents = _mb.urgents || new Map();
  const bayLuggs = _mb.luggs || new Map();
  const bayColors = _mb.colors || new Map();
  const bayThroughs = _mb.throughs || new Map();
  const bayShadow20s = _mb.shadow20s || new Map();
  const bayFulls = _mb.fulls || new Map();
  const bayBigs = _mb.bigs || new Map();   // 5.15: 40피트 사선
  const bayOogs = _mb.oogs || new Map();   // 2.97: OOG 방향(H/W)
  const { deckTiers, holdTiers, deckCells, holdCells, deckRowPos, holdRowPos, nDeckCols, nHoldCols } = spec;
  const _blkDeckC = spec.blkDeck || new Set();
  const _blkHoldC = spec.blkHold || new Set();

  // deck tier별 셀 배열 (자리 통일: STANDARD_DECK 6 tier 모두 렌더)
  const deckRows = STANDARD_DECK.map((stdT) => {
    if (deckTiers.includes(stdT)) {
      const idx = deckTiers.indexOf(stdT);
      const cc = idx < deckCells.length ? deckCells[idx] : 0;
      const activeSet = getActiveColsSymmetric(cc, nDeckCols);
      const rowMarks = bayMarks.get(stdT) || new Map();
      const rowXrays = bayXrays.get(stdT) || new Map();
      const rowShifts = bayShifts.get(stdT) || new Map();
      const rowUrgents = bayUrgents.get(stdT) || new Map();
      const rowLuggs = bayLuggs.get(stdT) || new Map();
      const rowColors = bayColors.get(stdT) || new Map();
      const rowThroughs = bayThroughs.get(stdT) || new Map();
      const rowShadow20 = bayShadow20s.get(stdT) || new Map();
      const rowFulls = bayFulls.get(stdT) || new Map();
      const rowBigs = bayBigs.get(stdT) || new Map();
      const rowOogs = bayOogs.get(stdT) || new Map();   // 2.97: OOG 방향
      const cells = [];
      for (let c = 0; c < nDeckCols; c++) {
        const rowLbl = deckRowPos[c];
        const inActive = activeSet.has(c);
        const mark = rowLbl ? (rowMarks.get(rowLbl) || null) : null;
        const isShadow20 = rowLbl ? !!rowShadow20.get(rowLbl) : false;
        // V9.04: 사용불가 셀(구조상 없는 자리)은 빈칸으로 — 단 실데이터(mark)가 있으면 데이터 우선(사전 오설정 안전장치).
        if (inActive && !mark && rowLbl && _blkDeckC.has(`${stdT}-${rowLbl}`)) {
          cells.push({ active: false, blocked: true, rowLbl: null, mark: null, isXray: false, colorKey: null, isThrough: false, isShadow20: false });
          continue;
        }
        if (inActive) {
          // M6.90.3: hull 단면 안쪽만 active. 바깥은 cell-empty (visibility:hidden) — 사용 못하는 셀 안 보임.
          cells.push({ active: true, rowLbl, mark, isXray: rowLbl ? !!rowXrays.get(rowLbl) : false, isShift: rowLbl ? (rowShifts.get(rowLbl) || false) : false, isUrgent: rowLbl ? !!rowUrgents.get(rowLbl) : false, isLugg: rowLbl ? !!rowLuggs.get(rowLbl) : false, colorKey: rowLbl ? (rowColors.get(rowLbl) || null) : null, isThrough: rowLbl ? !!rowThroughs.get(rowLbl) : false, isShadow20, isFull: rowLbl ? !!rowFulls.get(rowLbl) : false, isBig: rowLbl ? !!rowBigs.get(rowLbl) : false, oog: rowLbl ? (rowOogs.get(rowLbl) || '') : '' });
        } else {
          cells.push({ active: false, rowLbl: null, mark: null, isXray: false, colorKey: null, isThrough: false, isShadow20: false });
        }
      }
      return { tier: stdT, invisible: false, cells };
    } else {
      const cells = new Array(nDeckCols).fill(null).map(() => ({ active: false, rowLbl: null, mark: null, isXray: false, colorKey: null, isThrough: false, isShadow20: false }));
      return { tier: stdT, invisible: true, cells };
    }
  });

  // M6.94.6: hold cells를 nHoldCols 폭으로만 생성 (active 가운데). 정수 offsetHold 제거.
  // deck 안에서의 좌우 위치는 BayBoxV2가 holdPadStyle(% DOM padding)으로 처리 → 0.5칸 여백 가능 → center 정중앙.
  const holdRows = STANDARD_HOLD.map((stdT) => {
    if (holdTiers.includes(stdT)) {
      const idx = holdTiers.indexOf(stdT);
      const cc = idx < holdCells.length ? holdCells[idx] : 0;
      const activeInHold = getActiveColsSymmetric(cc, nHoldCols);
      const rowMarks = bayMarks.get(stdT) || new Map();
      const rowXrays = bayXrays.get(stdT) || new Map();
      const rowShifts = bayShifts.get(stdT) || new Map();
      const rowUrgents = bayUrgents.get(stdT) || new Map();
      const rowLuggs = bayLuggs.get(stdT) || new Map();
      const rowColors = bayColors.get(stdT) || new Map();
      const rowThroughs = bayThroughs.get(stdT) || new Map();
      const rowShadow20 = bayShadow20s.get(stdT) || new Map();
      const rowFulls = bayFulls.get(stdT) || new Map();
      const rowBigs = bayBigs.get(stdT) || new Map();
      const rowOogs = bayOogs.get(stdT) || new Map();   // 2.97: OOG 방향
      const cells = [];
      for (let c = 0; c < nHoldCols; c++) {
        const inActive = activeInHold.has(c);
        if (inActive) {
          const rowLbl = (c >= 0 && c < nHoldCols) ? holdRowPos[c] : null;
          const mark = rowLbl ? (rowMarks.get(rowLbl) || null) : null;
          const isShadow20 = rowLbl ? !!rowShadow20.get(rowLbl) : false;
          // V9.04: 사용불가 셀 — 실데이터(mark) 없을 때만 빈칸 처리(데이터 우선 안전장치).
          if (!mark && rowLbl && _blkHoldC.has(`${stdT}-${rowLbl}`)) {
            cells.push({ active: false, blocked: true, rowLbl: null, mark: null, isXray: false, colorKey: null, isThrough: false, isShadow20: false });
            continue;
          }
          cells.push({ active: true, rowLbl, mark, isXray: rowLbl ? !!rowXrays.get(rowLbl) : false, isShift: rowLbl ? (rowShifts.get(rowLbl) || false) : false, isUrgent: rowLbl ? !!rowUrgents.get(rowLbl) : false, isLugg: rowLbl ? !!rowLuggs.get(rowLbl) : false, colorKey: rowLbl ? (rowColors.get(rowLbl) || null) : null, isThrough: rowLbl ? !!rowThroughs.get(rowLbl) : false, isShadow20, isFull: rowLbl ? !!rowFulls.get(rowLbl) : false, isBig: rowLbl ? !!rowBigs.get(rowLbl) : false, oog: rowLbl ? (rowOogs.get(rowLbl) || '') : '' });
        } else {
          cells.push({ active: false, rowLbl: null, mark: null, isXray: false, colorKey: null, isThrough: false, isShadow20: false });
        }
      }
      return { tier: stdT, invisible: false, cells };
    } else {
      const cells = new Array(nHoldCols).fill(null).map(() => ({ active: false, rowLbl: null, mark: null, isXray: false, colorKey: null, isThrough: false, isShadow20: false }));
      return { tier: stdT, invisible: true, cells };
    }
  });

  return { deckRows, holdRows };
}

export function computeBayRenderData(bayKey, pdfBays, matrixBays, posMap, pod, getSelfMarkFn, xrayMap, getColorKeyFn, isThroughFn, shipBayDef, shipCode, shiftMap) {
  const spec = computeBayGridSpec(bayKey, pdfBays, matrixBays, posMap, shipBayDef, shipCode);
  if (!spec) return null;

  const marksBundle = buildBayMarks(bayKey, posMap, pod, getSelfMarkFn, xrayMap, getColorKeyFn, isThroughFn, shiftMap, spec.coveredBays, { deck: spec.blkDeck, hold: spec.blkHold });
  const { deckRows, holdRows } = assembleBayRows(spec, marksBundle);

  return {
    bayKey,
    isPair: bayKey.startsWith('('),
    deckTiers: spec.deckTiers, holdTiers: spec.holdTiers, nDeck: spec.nDeck, nHold: spec.nHold, hasZero: spec.hasZero,
    deckRowPos: spec.deckRowPos, holdRowPos: spec.holdRowPos, nDeckCols: spec.nDeckCols, nHoldCols: spec.nHoldCols,
    deckRows, holdRows,
    deckAlign: spec.deckAlign,
    deckPadLeft: spec.deckPadLeft,
    deckPadRight: spec.deckPadRight,
    holdAlign: spec.holdAlign,
    holdPadLeft: spec.holdPadLeft,
    holdPadRight: spec.holdPadRight,
    hatchCount: spec.hatchCount,
    hatchRows: spec.hatchRows || null,   // 2.98-14: 막대 경계용
  };
}

// ------------------------------------------------------------
// 6-B. ★ 2.56: 소비 화면용 격자 한 벌 — «자료만 받고 그림은 베이매트릭스대로»
//   베이플랜(BayPlan)·베이상세(PrintableBayDetail)·콘앱(coneCargoPlan)이 부른다.
//   사전 entry 가 없는 베이는 null — 호출자가 EDI 폴백(신선박·매트릭스 미등록)을 유지한다.
// ------------------------------------------------------------

// baysSummary → autoPairBays/generatePdfBays 가 먹는 matrixBays 모양.
//   PrintableCargoPlanV2 의 «v5 없음 → baysSummary 폴백» 파생과 같은 규칙(요약본이 정답).
export function summaryToMatrixBays(shipBayDef) {
  const deckTiersAll = shipBayDef?.deckTiers || [];
  const holdTiersAll = shipBayDef?.holdTiers || [];
  const baysSummary = shipBayDef?.baysSummary || [];
  return baysSummary.map((s) => {
    const bayNum = Number(s.bayNo != null ? s.bayNo : s.bay);
    const hasDeck = s.hasDeck !== false;
    const hasHold = !!s.hasHold;
    const summaryDeck = (s.deckTiers && s.deckTiers.length > 0) ? s.deckTiers
      : ((s.deckTiersLocal && s.deckTiersLocal.length > 0) ? s.deckTiersLocal : null);
    const summaryHold = (s.holdTiers && s.holdTiers.length > 0) ? s.holdTiers
      : ((s.holdTiersLocal && s.holdTiersLocal.length > 0) ? s.holdTiersLocal : null);
    const deckTiers = hasDeck ? (summaryDeck ? summaryDeck.map(Number) : deckTiersAll) : [];
    const holdTiers = hasHold ? (summaryHold ? summaryHold.map(Number) : holdTiersAll) : [];
    const deckCells = (s.deckCells && s.deckCells.length > 0) ? s.deckCells.slice(0, deckTiers.length).map(Number) : [];
    const holdCells = (s.holdCells && s.holdCells.length > 0) ? s.holdCells.slice(0, holdTiers.length).map(Number) : [];
    return {
      bayNum, cells: [], hasDeck, hasHold,
      deckCells, holdCells, deckTiers, holdTiers,
      pairEven: s.pairEven || null,
      isStandalone: !!s.isStandalone,
    };
  }).filter(b => Number.isFinite(b.bayNum) && b.bayNum > 0);
}

// 페이지(그리는 베이 목록 + 짝) — 짝 짓기는 autoPairBays 한 벌뿐이다.
//   반환 [{ even, odd, bayKey, isStandalone }] (even/odd 는 정수 또는 null), 사전 없으면 null.
//  ★ 3.15: **한 베이가 «어느 장(해치)»에 그려지는가 — 판정 한 벌.**
//    BayPlan `onlyBay` 가 제 안에 들고 있던 규칙을 여기로 올렸다. 장은 `[E-1, E, E+1]` 셋이므로 그 대표 E 를 돌려준다.
//  ⚠ 감사 지적(2026-09-06) — 보드가 «짝수+뒤홀수»만 묶어 세면(01→0 · 02·03→2) **한 장에 그려지는 01·(02)03 이 두 묶음으로 갈려
//    두 칸이 같은 그림**이 된다. 실측 OBWH 2731E 470대 — 완료 시각마다 재굴려 2갱 7.4%(23/311) · 3갱 41.8%(130/311) 이 겹쳤다.
//    사전 있는 63척 중 62척이 같은 구조라 선박 예외가 아니다. 그래서 세는 쪽(보드)과 그리는 쪽(BayPlan)이 이 함수 하나를 같이 쓴다.
//    `pages` 는 `buildBayPagesFromSummary` 가 준 장 목록이다. 사전이 없으면 홀로 선 앞홀수로 본다(그림도 같은 답을 낸다).
//  ★ 4.16 (§7.8-② «그래야 준비 할수 있음(대신 확정아님 표기)») — 예측 시프팅 항목인가.
//    선적 자리(to)도 선사 서류 표식(_doc)도 없으면 앱 예측이다(utils.shiftingMapForDisplay 의 예측 갈래 — 양하 EDI 하나로 커버 위를 본 것).
//    대수가 배정표로 확정이어도 자리가 예측이면 예측이다(Fable 판정 ⑥). 칸은 ◇ — 확정(선사 서류·EDI 대조)은 종전대로 ◆.
export function isPredShift(e) {
  return !!(e && typeof e === 'object' && !e.to && !e._doc && e._forecast !== 'keep');
}
//  ★ 4.48 — 선사 지시 «본선 잔류»의 시프팅 예보 항목인가(utils.keepShiftForecastOf 가 _forecast:'keep' 로 표시). 칸은 노란 ◆ — 확정 파란 ◆ · 앱 예측 ◇ 와 따로 그린다.
export function isKeepShift(e) {
  return !!(e && typeof e === 'object' && e._forecast === 'keep');
}
export function hatchEvenOf(bayNo, pages) {
  const b = parseInt(bayNo, 10);
  if (!(b > 0)) return null;
  if (b % 2 === 0) return b;
  //  ⚠ 장 목록의 모양이 둘이다 — 이 파일이 만드는 `{even, odd}`(숫자)와 BayPlan 이 화면용으로 바꾼 `{evenBay, oddBay}`(문자열).
  //    둘 다 받는다. 한쪽만 받으면 «짝이 없다»로 읽혀 앞홀수·뒤홀수가 통째로 뒤바뀐다(실측으로 잡았다).
  const paired = (pages || []).some((p) => {
    if (!p) return false;
    const odd = p.oddBay != null ? p.oddBay : p.odd;
    const even = p.evenBay != null ? p.evenBay : p.even;
    return odd != null && parseInt(odd, 10) === b && even != null;
  });
  return paired ? b - 1 : b + 1;
}

//  5.73 — 사전이 없는 배의 장 짝(EDI 베이 번호 기반). BayPlan 안에 있던 M3.89.1 규칙 그대로 옮긴 것 — 그림과 새 작업 화면의 장 이름이 이것 하나를 쓴다.
export function ediBayPagesOf(bayInts) {
  const list = (bayInts || []).filter((n) => Number.isFinite(n));
  if (!list.length) return [];
  const maxBay = Math.max(...list);
  const out = []; const usedOdd = new Set();
  for (let n = 1; n <= maxBay; n++) {
    if (n % 2 === 0) {
      const has = (n + 1) <= maxBay;
      out.push({ even: n, odd: has ? n + 1 : null });
      if (has) usedOdd.add(n + 1);
    } else if (!usedOdd.has(n)) out.push({ even: null, odd: n });
  }
  return out;
}

export function buildBayPagesFromSummary(shipBayDef) {
  const matrixBays = summaryToMatrixBays(shipBayDef);
  if (matrixBays.length === 0) return null;
  const byNum = new Set(matrixBays.map(b => b.bayNum));
  const { trios, singles } = autoPairBays(matrixBays);
  const pages = [];
  for (const [topKey, pairKey] of (trios || [])) {
    pages.push({ even: null, odd: parseInt(topKey, 10), bayKey: String(topKey), isStandalone: false });
    const mm = String(pairKey).match(/^\((\d+)\)(\d+)$/);
    if (mm) pages.push({ even: parseInt(mm[1], 10), odd: parseInt(mm[2], 10), bayKey: String(pairKey), isStandalone: false });
  }
  for (const s of (singles || [])) {
    const n = parseInt(s, 10);
    if (!Number.isFinite(n)) continue;
    if (n % 2 === 0) pages.push({ even: n, odd: null, bayKey: String(s), isStandalone: !byNum.has(n - 1) && !byNum.has(n + 1) });
    else pages.push({ even: null, odd: n, bayKey: String(s), isStandalone: false });
  }
  const prim = (p) => (p.even != null && p.odd != null) ? p.even : (p.even != null ? p.even : p.odd);
  pages.sort((a, b) => prim(a) - prim(b));
  return pages;
}

// 격자 한 벌 — 사전(shipBayDef)과 베이키만 주면 카고플랜과 같은 스펙으로 빈 격자를 그린다.
//   opts.posMap: EDI 좌표(buildPosMap 결과) — 매트릭스에 명시값 없는 00 판정 폴백에만 쓰인다.
//   opts.matrixBays / opts.pdfBays / opts.shipCode: 카고플랜 흐름에서 이미 있으면 재사용.
export function buildBayGrid(shipBayDef, bayKey, opts = {}) {
  if (!shipBayDef || !Array.isArray(shipBayDef.baysSummary) || shipBayDef.baysSummary.length === 0) return null;
  let matrixBays = opts.matrixBays;
  let pdfBays = opts.pdfBays;
  if (!matrixBays) matrixBays = summaryToMatrixBays(shipBayDef);
  if (!pdfBays) {
    const { trios, singles } = autoPairBays(matrixBays);
    pdfBays = generatePdfBays(matrixBays, trios, singles);
  }
  if (!pdfBays[bayKey]) {
    // 호출자가 만든 키가 자동 짝 목록에 없으면 기본 골격만 채워 스펙 계산을 살린다
    // (user 사전은 pdf 값을 쓰지 않으므로 그림에는 영향 없음 — entry 없으면 아래서 null).
    pdfBays = { ...pdfBays, [bayKey]: { deck_t: [...FALLBACK_DECK6], hold_t: [...STANDARD_HOLD], has_zero: false } };
  }
  const spec = computeBayGridSpec(bayKey, pdfBays, matrixBays, opts.posMap || new Map(), shipBayDef, opts.shipCode || shipBayDef.code || '');
  if (!spec || !spec.hasEntry) return null;   // 사전에 없는 베이 — 호출자 EDI 폴백
  const { deckRows, holdRows } = assembleBayRows(spec, null);
  return {
    bayKey,
    isPair: spec.isPair,
    deckTiers: spec.deckTiers, holdTiers: spec.holdTiers, nDeck: spec.nDeck, nHold: spec.nHold, hasZero: spec.hasZero,
    deckHasZero: spec.deckHasZero, holdHasZero: spec.holdHasZero,
    deckRowPos: spec.deckRowPos, holdRowPos: spec.holdRowPos, nDeckCols: spec.nDeckCols, nHoldCols: spec.nHoldCols,
    deckRows, holdRows,
    deckAlign: spec.deckAlign,
    deckPadLeft: spec.deckPadLeft,
    deckPadRight: spec.deckPadRight,
    holdAlign: spec.holdAlign,
    holdPadLeft: spec.holdPadLeft,
    holdPadRight: spec.holdPadRight,
    hatchCount: spec.hatchCount,
    hatchRows: spec.hatchRows || null,   // 2.98-14: 막대 경계용
  };
}

// ------------------------------------------------------------
// 7. 기본 get_self_mark (검수앱이 확장해서 주입)
// ------------------------------------------------------------
// M6.81 기본 마크 7종: o, R, D, P, U, T, X
export function defaultGetSelfMark(c, pod) {
  if (c.pod !== pod) return 'X';
  if (c.dg) return 'D';
  const iso = c.iso || '';
  const typeChar = iso.length >= 3 ? iso[2] : 'G';
  // V9.28-07: 비표준 리퍼 코드 보강 — YKTD 2612E 실측: EDI가 4530(40ft 리퍼 HC, 온도 동봉)으로
  //   보낸 12대가 iso[2]='3'이라 R마크를 못 받아 "인식은 되는데 카고플랜엔 안 보이는" 상태였다.
  //   rf 플래그·isoToLabel(4530→40RF)을 함께 본다 — 카운트·리스트·카고플랜 판정 통일.
  if (typeChar === 'R' || c.rf || isReeferIso(iso)) return 'R';   // 1.99: 40RH 포함 · 3.60-10 (진단 M6): 라벨 대신 리퍼 한 벌(isReeferIso — 라벨 RF·RE·RH 를 다 본다)
  if (typeChar === 'P') return 'P';
  if (typeChar === 'U' || isAlphaOpenTopIso(iso)) return 'U';   // 4.52: V코드·20HT·40HT·25OT 도 오픈탑 마크(utils 한 벌)
  if (typeChar === 'T') return 'T';
  return 'o';
}

// ------------------------------------------------------------
// M6.94.0: 매트릭스 빌더용 — 컨테이너 없는 빈 베이 박스 데이터 생성
//   사용자가 베이사전 만들 때 1개 베이씩 시각 미리보기 (베이플랜).
//   bayEntry: { rowCount, hasZero, deckTiers, holdTiers, deckCells, holdCells,
//              deckAlign, deckPadLeft, deckPadRight, holdAlign, holdPadLeft, holdPadRight }
//   bayKey: 단독 '11' 또는 페어 '(12)13'
// ------------------------------------------------------------
export function buildEmptyBayRenderData(bayEntry, bayKey, isPair = false) {
  if (!bayEntry) return null;
  const {
    rowCount = 9, hasZero = true,
    deckTiers = [], holdTiers = [],
    deckCells = [], holdCells = [],
    deckAlign = 'center', deckPadLeft = 0, deckPadRight = 0,
    holdAlign = 'center', holdPadLeft = 0, holdPadRight = 0,
    deckHasZero, holdHasZero,
    blockedCells,   // V7.99-4: 중력 위반 자동 탐지 사용불가 셀 { deckBlocked:[{row,tier}], holdBlocked:[{row,tier}] }
  } = bayEntry;

  // blockedCells를 빠른 조회용 Set으로. 키 "tier-rowLbl"(rowLbl은 2자리 문자열).
  const _blkDeck = new Set((blockedCells?.deckBlocked || []).map(x => `${x.tier}-${String(x.row).padStart(2, '0')}`));
  const _blkHold = new Set((blockedCells?.holdBlocked || []).map(x => `${x.tier}-${String(x.row).padStart(2, '0')}`));

  // V7.03: 데크/홀드 00(가운데 row) 유무를 따로 적용. 선박에 따라 데크는 00 없고 홀드만 00 있음
  //   (예: ATPR BAY1 데크 08~07 / 홀드 04,02,00,01,03). 분리값 없으면 기존 통합 hasZero로 폴백(회귀 없음).
  const _deckHasZero = (deckHasZero != null) ? deckHasZero : hasZero;
  const _holdHasZero = (holdHasZero != null) ? holdHasZero : hasZero;

  // M6.94.7: nDeckCols를 deckCells 실제 max 기반으로 계산 (rowCount 필드 아님).
  // 매트릭스 빌더에서 deck cells를 6으로 줄여도 rowCount 필드는 옛값(8)으로 남아
  // 미리보기가 8칸으로 그려지던 버그 (카고플랜은 deckCells 기준 6, 베이상세는 rowCount 기준 8 불일치).
  // 사용자 확정: deck 폭 기준 = 매트릭스 빌더에 입력한 deck cells.
  const _deckCellsNums = deckCells.map(Number).filter(v => !isNaN(v) && v > 0);
  const _deckCellsMax = _deckCellsNums.length > 0 ? Math.max(..._deckCellsNums) : 0;
  const _effDeckRows = _deckCellsMax > 0 ? _deckCellsMax : rowCount;
  // 사용자 매트릭스 입력 기준: cells = 00 포함 전체 칸 수.
  //   데크00 체크 = 그 단에 00 row 있음 = cells(9) 안에 이미 00 포함(08,06,04,02,00,01,03,05,07).
  //   → +1 하면 00을 두 번 세서 10칸이 되고 없는 09가 생김(버그). cells 그대로가 폭.
  const nDeckCols = _effDeckRows;
  // nHoldCols 강제 통일 해제. 실제 hold cells 최대값 기준으로 계산.
  // hold 폭이 deck보다 작은 게 정상 (선체 형태). 차이만큼 BayBoxV2가 % padding으로 가운데.
  const _holdCellsNums = holdCells.map(Number).filter(v => !isNaN(v) && v > 0);
  const _holdCellsMax = _holdCellsNums.length > 0 ? Math.max(..._holdCellsNums) : 0;
  const nHoldCols = _holdCellsMax > 0
    ? Math.min(_holdCellsMax, nDeckCols)
    : nDeckCols;
  const deckRowPos = getRowPositions(nDeckCols, _deckHasZero);
  const holdRowPos = getRowPositions(nHoldCols, _holdHasZero);
  const nDeck = deckTiers.length;
  const nHold = holdTiers.length;

  // deck rows: STANDARD_DECK 순서대로, deckTiers에 있으면 active cells 표시, 없으면 invisible row
  const deckRows = STANDARD_DECK.map((stdT) => {
    if (deckTiers.map(Number).includes(stdT)) {
      const idx = deckTiers.map(Number).indexOf(stdT);
      const cc = idx < deckCells.length ? deckCells[idx] : 0;
      // cells = 00 포함 개수 → 그 tier의 active 칸 수 그대로 (00 자리 추가 안 함).
      const ccEff = cc;
      const active = getActiveColsSymmetric(ccEff, nDeckCols);
      const cells = [];
      for (let c = 0; c < nDeckCols; c++) {
        if (active.has(c)) {
          const rowLbl = deckRowPos[c];
          // V7.99-4: 중력 위반 사용불가 셀이면 비활성(빈칸)으로.
          if (_blkDeck.has(`${stdT}-${rowLbl}`)) {
            cells.push({ active: false, blocked: true, rowLbl: null, mark: null, isXray: false, colorKey: null, isThrough: false, isShadow20: false });
          } else {
            cells.push({ active: true, rowLbl, mark: null, isXray: false, colorKey: null, isThrough: false, isShadow20: false });
          }
        } else {
          cells.push({ active: false, rowLbl: null, mark: null, isXray: false, colorKey: null, isThrough: false, isShadow20: false });
        }
      }
      return { tier: stdT, invisible: false, cells };
    } else {
      const cells = new Array(nDeckCols).fill(null).map(() => ({ active: false, rowLbl: null, mark: null, isXray: false, colorKey: null, isThrough: false, isShadow20: false }));
      return { tier: stdT, invisible: true, cells };
    }
  });

  // M6.94.5: hold cells는 nHoldCols 폭으로만 생성 (active 가운데 정렬).
  // deck(nDeckCols) 안에서의 좌우 위치는 BayBoxV2가 holdPadStyle(% DOM padding)으로 처리.
  // 이전 (M6.94.0~M6.94.5초안): cells를 nDeckCols 폭 + 정수 offsetHold로 이동시켜서
  // deck8/hold7 같은 1칸 차이를 0.5칸씩 못 나눠 center가 왼쪽 쏠림 → "중앙정렬 안 됨".
  const holdRows = STANDARD_HOLD.map((stdT) => {
    if (holdTiers.map(Number).includes(stdT)) {
      const idx = holdTiers.map(Number).indexOf(stdT);
      const cc = idx < holdCells.length ? holdCells[idx] : 0;
      // cells = 00 포함 개수 → 그대로. (홀드00 미체크면 00 없는 cells)
      const ccEff = cc;
      const activeInHold = getActiveColsSymmetric(ccEff, nHoldCols);
      const cells = [];
      for (let c = 0; c < nHoldCols; c++) {
        if (activeInHold.has(c)) {
          const rowLbl = (c >= 0 && c < nHoldCols) ? holdRowPos[c] : null;
          // V7.99-4: 중력 위반 사용불가 셀이면 비활성(빈칸)으로.
          if (rowLbl != null && _blkHold.has(`${stdT}-${rowLbl}`)) {
            cells.push({ active: false, blocked: true, rowLbl: null, mark: null, isXray: false, colorKey: null, isThrough: false, isShadow20: false });
          } else {
            cells.push({ active: true, rowLbl, mark: null, isXray: false, colorKey: null, isThrough: false, isShadow20: false });
          }
        } else {
          cells.push({ active: false, rowLbl: null, mark: null, isXray: false, colorKey: null, isThrough: false, isShadow20: false });
        }
      }
      return { tier: stdT, invisible: false, cells };
    } else {
      const cells = new Array(nHoldCols).fill(null).map(() => ({ active: false, rowLbl: null, mark: null, isXray: false, colorKey: null, isThrough: false, isShadow20: false }));
      return { tier: stdT, invisible: true, cells };
    }
  });

  return {
    bayKey,
    isPair,
    deckTiers: deckTiers.map(Number), holdTiers: holdTiers.map(Number),
    nDeck, nHold, hasZero,
    deckRowPos, holdRowPos, nDeckCols, nHoldCols,
    deckRows, holdRows,
    deckAlign, deckPadLeft, deckPadRight,
    holdAlign, holdPadLeft, holdPadRight,
    hatchCount: Math.max(0, Math.min(3, (typeof bayEntry?.hatchCount === 'number' ? bayEntry.hatchCount : ((holdTiers && holdTiers.length > 0) ? 1 : 0)))),  // M6.94.44: 0 허용. 홀드 없으면 0.
    hatchRows: Array.isArray(bayEntry?.hatchRows) ? bayEntry.hatchRows : null,   // 2.98-14: 막대 경계용
  };
}

// V9.57: buildBayGrid3D·fillBayGrid3D·resolveBayEntry 체인 삭제 — 저장소 전체 grep 참조 0
//   (V7.95 3D 좌표 매핑 시도 잔재. 진실원 buildEmptyBayRenderData는 그대로 살아 있음).

// ════════════════════════════════════════════════════════════════════════════
//  ★ 5.24 베이매트릭스 대조 문지기 — 판정 한 벌(베이 그림 · PLAN 출력 · 콘앱 · 사전 편집기 · 기록이 같이 쓴다).
//    검수사 2026-11-25 14:11 «그럼 갯수가 맞지 않을텐데요» · 14:18 «그 문제를 수집기가 읽을수 있습니다. 그걸 어디다 기록을 합니다. 클로드가 보고 수정을 합니다»
//    · 14:21 «저랑 클로드가 없을때 문제가 발생되면?» — 사건 SWAL 2611N 14번 베이: 리스트·진행률엔 있는데 그림에서만 사라짐(EDI 212대가 칸 밖, 조용히 버림).
//  drawableKeysOf(def, posMap) — 베이 그림(buildBayPagesFromSummary 장 × buildBayGrid 칸)이 실제로 그리는 자리 «베이-단-열» 집합.
//  offGridOf(def, containers)  — 그 집합 밖의 컨 목록 [{ c, why: '베이 없음'|'칸 없음' }]. 보관(__) 자리·좌표 없는 컨은 셈하지 않는다.
//  widenBayDefForDrawing(def, containers) — 그림용 사본만 넓힌다(정본 ship_bay_dict_v3 는 그대로 · 검수사 «저 또는 제가 지정한 사람이외엔 만지지 못하게»).
//    칸 없음 → 그 단 칸 수를 열 번호까지 · 없는 단은 끼워 넣음 · 00열이면 00 켬. 짝 장((06)07)은 그 장을 그리는 홀수 항목과 짝수 항목을 같이 넓힌다.
//    베이 없음(장이 없는 베이)은 넓히지 않는다 — 남은 것은 offGrid 로 돌려준다. 넓힌 자리는 widened(«베이-단-열») — 그림이 점선으로 표시.
// ════════════════════════════════════════════════════════════════════════════
const _gk2 = (x) => String(parseInt(x, 10)).padStart(2, '0');
const _gkPos = (c) => {
  if (!c) return null;
  const bay = parseInt(c.bay, 10), tier = parseInt(c.tier, 10);
  if (!Number.isFinite(bay) || !Number.isFinite(tier) || bay <= 0) return null;
  if (String(c.bay).startsWith('__')) return null;
  const r = parseInt(c.row, 10);
  if (!Number.isFinite(r) || r < 0) return null;
  return { bay, tier, row: r, key: `${bay}-${_gk2(tier)}-${_gk2(r)}` };
};
export function drawableKeysOf(def, posMap = null) {
  const keys = new Set(), bayPage = new Map();
  let pages = null;
  try { pages = buildBayPagesFromSummary(def) || []; } catch (e) { console.warn('[5.24] 장 목록 실패', e); return { keys, bayPage, ok: false }; }
  const pm = posMap || new Map();
  for (const pg of pages) {
    let g = null;
    try { g = buildBayGrid(def, pg.bayKey, { posMap: pm }); } catch (e) { console.warn('[5.24] 격자 실패', pg.bayKey, e); g = null; }
    if (!g) continue;
    const bays = [pg.even, pg.odd].filter((x) => x != null);
    for (const b of bays) bayPage.set(b, pg);
    //  사용불가 칸(blocked)은 격자에선 rowLbl 이 비지만 실컨이 있으면 베이 그림이 그린다(BayPlan «데이터 우선») — 자리 이름을 rowPos 로 되찾아 «그리는 칸»에 넣는다(감사 4).
    for (const [rows, pos] of [[g.deckRows || [], g.deckRowPos || []], [g.holdRows || [], g.holdRowPos || []]]) {
      for (const r of rows) {
        (r.cells || []).forEach((cell, ci) => {
          if (!cell) return;
          const lbl = cell.active && cell.rowLbl ? cell.rowLbl : (cell.blocked ? pos[ci] : null);
          if (!lbl) return;
          for (const b of bays) keys.add(`${b}-${_gk2(r.tier)}-${lbl}`);
        });
      }
    }
  }
  return { keys, bayPage, ok: true };
}
export function offGridOf(def, containers) {
  if (!def || !Array.isArray(def.baysSummary) || !def.baysSummary.length) return { ok: false, off: [], total: 0 };
  const list = Array.isArray(containers) ? containers : [];
  const { keys, bayPage, ok } = drawableKeysOf(def, buildPosMap(list.filter((c) => _gkPos(c))));
  if (!ok) return { ok: false, off: [], total: 0 };
  const off = []; let total = 0;
  for (const c of list) {
    const p = _gkPos(c);
    if (!p) continue;
    total++;
    if (keys.has(p.key)) continue;
    off.push({ c, bay: p.bay, tier: p.tier, row: p.row, key: p.key, why: bayPage.has(p.bay) ? '칸 없음' : '베이 없음' });
  }
  return { ok: true, off, total };
}
function _gkWidenSec(e, deck, tier, row, bump = 0) {
  const tk = deck ? 'deckTiers' : 'holdTiers', ck = deck ? 'deckCells' : 'holdCells', zk = deck ? 'deckHasZero' : 'holdHasZero';
  //  단 목록은 그림과 같은 순서로 찾는다(summaryToMatrixBays — deckTiers 먼저, 없으면 deckTiersLocal · 감사 3). 넓힌 결과는 deckTiers 에 둔다.
  const tl = deck ? 'deckTiersLocal' : 'holdTiersLocal';
  const tsrc = (Array.isArray(e[tk]) && e[tk].length) ? e[tk] : ((Array.isArray(e[tl]) && e[tl].length) ? e[tl] : []);
  const tiers = tsrc.map(Number);
  const cells = (Array.isArray(e[ck]) ? e[ck] : []).slice(0, tiers.length).map(Number);
  const cmax = cells.length ? Math.max(...cells) : (Number(e.rowCount) || 0);
  while (cells.length < tiers.length) cells.push(cmax);   // 모자란 칸 수는 그 구역 최대로(computeBayGridSpec 의 채움과 같은 방향 · 감사 7)
  let i = tiers.indexOf(tier);
  if (i < 0) {   // 없는 단 — 높은 단이 앞(사전 순서와 같게)
    i = tiers.findIndex((t) => t < tier);
    if (i < 0) i = tiers.length;
    tiers.splice(i, 0, tier); cells.splice(i, 0, 0);
  }
  //  칸 수(cells)는 00열을 포함한 그 단의 칸 개수이고 가운데 맞춤이다(getRowPositions · getActiveColsSymmetric) — 열 r 이 들어가려면 최소 r(+00) 칸.
  //  모자라면 widenBayDefForDrawing 이 한 칸씩 더 넓혀 다시 잰다(최대 4번).
  const zero = !!(e[zk] !== undefined && e[zk] !== null ? e[zk] : e.hasZero);
  if (row === 0) { e[zk] = true; if (cells[i] < 1) cells[i] = 1; }
  const need = row + (zero || row === 0 ? 1 : 0) + bump;
  if (cells[i] < need) cells[i] = need;
  e[tk] = tiers; e[ck] = cells;
  if (deck) e.hasDeck = true; else e.hasHold = true;
  if (row > (Number(e.rowCount) || 0)) e.rowCount = row;
}
export function widenBayDefForDrawing(def, containers) {
  const first = offGridOf(def, containers);
  if (!first.ok || !first.off.length) return { def, widened: new Set(), widenedCns: new Set(), off: first.off, total: first.total, before: first.off.length };
  const nd = { ...def, baysSummary: def.baysSummary.map((e) => ({ ...e })) };
  const no = (x) => parseInt(x && (x.bayNo != null ? x.bayNo : x.bay), 10);
  const entOf = (n) => (n == null ? null : nd.baysSummary.find((x) => no(x) === n) || null);
  let pages = [];
  try { pages = buildBayPagesFromSummary(def) || []; } catch (e) { console.warn('[5.24] 장 목록 실패 — 넓히지 않음', e); pages = []; }
  const pageOf = (b) => pages.find((p) => p.even === b || p.odd === b) || null;
  let todo = first.off, after = first;
  for (let pass = 0; pass < 4 && todo.length; pass++) {
    for (const o of todo) {
      if (o.why !== '칸 없음') continue;
      const pg = pageOf(o.bay);
      if (!pg) continue;
      const deck = o.tier >= 80;
      for (const e of [entOf(pg.odd), entOf(pg.even)]) if (e) _gkWidenSec(e, deck, o.tier, o.row, pass);
    }
    after = offGridOf(nd, containers);
    todo = after.off;
  }
  //  안전장치(감사 2·7) — 넓혔더니 원래 그려지던 컨이 그림 밖으로 밀리면(홀드가 데크보다 넓어져 끝 열이 잘림 · 가운데 맞춤이 바뀜) 넓히지 않고 정본 그대로 그린다.
  const firstOff = new Set(first.off.map((x) => x.key));
  if (after.off.some((x) => !firstOff.has(x.key))) {
    console.warn('[5.24] 넓히면 원래 그리던 컨이 밀려나 정본 그대로 그림', after.off.filter((x) => !firstOff.has(x.key)).map((x) => x.key).slice(0, 5));
    return { def, widened: new Set(), widenedCns: new Set(), off: first.off, total: first.total, before: first.off.length };
  }
  const widened = new Set(), widenedCns = new Set();
  const left = new Set(after.off.map((x) => x.key));
  for (const o of first.off) if (!left.has(o.key)) { widened.add(o.key); if (o.c && o.c.cn) widenedCns.add(String(o.c.cn)); }
  return { def: nd, widened, widenedCns, off: after.off, total: first.total, before: first.off.length };
}
