// M5.26: 검수 리스트 (M3.86에서 작업했던 inspectionList.js 복구)
// 양식 명세 (메모리):
//   - A4 세로, 여백 상하좌우 0.4cm
//   - 좌우 2단, 페이지당 140대 (단당 70줄)
//   - 컬럼: 순번/컨번호/실번호/규격/F/E/비고
//   - 정렬: 단계 20 → 20HC → 40 → 40HC → 45HC, 각 단계 안에서 풀 → 엠티 → 특수 (4.86)
//   - 색상: 흰 바탕 한 벌(3.70-02 규격색 없음 — 검수사 «바탕색은 없애 주세요») · X-RAY 대상 줄만 노랑(#ffe066)
//   - 시트1=전체, 시트2=특수화물 별첨

import { logOutput } from './activityLog.js';   // 5.66 «한 일»
import { shipOpMapper } from './data/tallyFormats.js';
import { ymdKST } from './meToday.js';   // 4.88: 화면·인쇄·파일 이름 날짜는 KST 한 벌
import { tallySizeCol } from './tallyReport.js';   // 4.85-02: 마감텔리 규격 칸 한 벌
import { isoToLabel, isoToCustomsSpec, isFlatRackContainer, overDims, isReeferIso, normPortCode, fmtShiftPos, fmtShiftTime, fmtShiftAct, isMadeUnitCn, splitJoinedSeals, MADE_UNIT_LABEL } from './utils.js';   // 2.07: VGM 리스트 TYPE 표기
import { isoShown, isoConflictOf } from './utils.js';   // 4.21: 내부 풀·엠티 표식을 정본 규격 글자로 보여 준다
import { reeferPosOf, reeferOrderKey, reeferSetOf, temp1 } from './reeferList.js';   // 4.80: 별첨 리퍼 구역 — 베이 순서·셋팅 온도는 리퍼 온도 리스트와 한 벌
import { inspectionSealOf } from './utils.js';   // 4.25-02: 실번호 칸 한 벌 — 엠티는 엠티실(eseal)도 본다(종이·CSV)
const COLOR = {
  //  ★ 3.45 — X-RAY 대상 줄은 노랗게(검수사 2026-09-14 «xray 실번호가 입력되면 검수리스트에 기입해주고
  //    그대상컨테이너 줄을 노란색으로 색칠해 주세요» · 확정 «X-RAY 대상 줄 전부» · «노랑이 기존 색을 이긴다»).
  //    OT 연노랑(#fff3cd)보다 진하게 — 흑백 인쇄에서도 갈린다.
  xray: '#ffe066',
  full: '#ffffff',
  //  ★ 3.70-02 (검수사 2026-09-30 «바탕색은 없애 주세요») — 엠티 회색·리퍼 파랑·FR 초록·OT 연노랑·탱크 살구 규격색을 뺐다. 종이는 흰 바탕이고 규격은 «규격» 칸이 말한다.
  //    X-RAY 노랑은 2026-09-14 확정(«그대상컨테이너 줄을 노란색으로») 그대로 — «지금 할 일» 표시라 규격색이 아니다.
};

// 컨테이너 타입 판별 (ISO 6346 표준)
//   ISO 4글자 코드: [크기][높이][종류1][종류2]
//   예: 22G1 = 20' 일반 GP, 42G1 = 40' 일반, 22R1 = 20' 리퍼, 45R1 = 45' 리퍼
//        42PF = 40' 플랫폼(FR), 22UT = 20' Open Top, 22T0 = 20' Tank
//   첫 자리 = 길이: 1/2=20', 3=30', 4=40', 9=45'(40ft 슬롯)
//   셋째 자리 = 종류: G=GP(일반) / R=리퍼 / P=Platform(FR) / U=OT / T=Tank / B=Bulk / S=Special
// ⚠️ M5.28 fix: iso.includes('P')는 GP의 P까지 잡아서 22GP/42GP 일반 컨테이너를 FR로 오분류함
// M5.59: 선사 매핑 통일 (voucher와 동일) — LIST/BL/EDI 코드 → voucher 약어
const CARRIER_MAP = {
  'DJSC': 'DJS', 'NSSL': 'NSL', 'HASL': 'HAS', 'SNKO': 'SKR',
  'HSLI': 'HSL', 'JEON': 'HSL',
  // M5.68 — 4자 → 3자 (voucher와 동일)
  'DWIC': 'DWS', 'EASK': 'EAS', 'TJMS': 'TJM', 'WDFC': 'WDF', 'SCLK': 'SIT',
};
function normalizeCarrier(c) {
  // M5.68 — 3자 강제 (voucher와 통일)
  const to3 = (s) => String(s || '').slice(0, 3).toUpperCase();

  // M5.79: 부킹 슬롯 가드
  const isBooking = c.isBooking === true || c.pendingCn === true ||
                    (typeof c.cn === 'string' && c.cn.startsWith('__BOOK_'));

  if (c.op) {
    const op = String(c.op).toUpperCase().trim();
    if (CARRIER_MAP[op]) return CARRIER_MAP[op];
    if (op) return to3(op);
  }
  if (c.bl && c.bl.length >= 4) {
    const blp = String(c.bl).slice(0, 4).toUpperCase();
    if (CARRIER_MAP[blp]) return CARRIER_MAP[blp];
  }
  if (!isBooking && c.cn && c.cn.length >= 3) return c.cn.slice(0, 3).toUpperCase();
  return '?';
}


//  isoToLabel 이 내는 라벨 끝 두 자 → 종류. VH(통풍컨)는 터미널이 DC 로 다룬다(utils 주석).
const _LABEL_TYPE = { DC: 'normal', HC: 'normal', VH: 'normal', RF: 'reefer', RH: 'reefer', FR: 'fr', OT: 'ot', TK: 'tk' };
//  ★ 4.85-01 — 앱이 이미 아는 «규격이 자료마다 다릅니다»(utils.isoConflictOf — 컨 상세·작업카드·진단과 같은 한 벌)를 비고에 «규격불일치» 로 단다.
//    검수사 2026-11-10 «앱에서 그걸 알고 있습니다» — 리스트용 판정을 따로 만들지 않는다.
function _specMismatch(c) {
  return !!(c && isoConflictOf(c.iso_edi || '', c));
}
function getContainerCategory(c) {
  const iso = String(c.iso || '').toUpperCase().trim();
  const third = iso[2] || '';

  // 길이: 규격 라벨(isoToLabel 한 벌)이 먼저다 — 45피트는 40 묶음(3.60 «45 는 40»).
  //  ★ 3.60-04 (진단 M4): 종전엔 첫 자리가 4·9·1·2 가 아니면(L5G1·DCHC·빈 ISO) **컨번호 체크디짓**(cn[10])으로 20/40 을 골라
  //    같은 45피트가 20풀·40풀로 갈렸다(OBWH 2731E 45피트 30대 중 14대가 20피트 묶음 — 감사 실측). 체크디짓은 크기와 무관하다.
  //    라벨도 첫 자리도 모르면(빈 ISO) 20 으로 둔다 — 규격 칸도 같은 값(«20»)을 적어 종이 안에서 어긋나지 않는다.
  //  ★ 4.85-01 — 세관 신고가 우선이다(검수사 2026-11-10 «세관리스트가 우선 해야 합니다. 그러므로 42HQ뒤에 45GP로 놓고 문제가 있음을 알려야 합니다. 규격불일치»).
  //    세관 원문(iso_customs)의 길이로 묶음을 정한다. 세관과 EDI/선사의 길이가 갈리면 비고에 «규격불일치»(_specMismatch).
  //  ★ 4.85-02 — **마감텔리와 같은 규격 칸**(tallySizeCol — 20·40·HC·45)으로 묶는다. 검수사 2026-11-10 11:31 «검수리스트는 반드시 마감텔리에서 선박별로 만들어진 리스트 규격으로 적용»
  //    · 11:33 «30여척의 마감텔리를 수집후 규격리스트를 만드시고 그걸 적용». 마감텔리 칸 규칙은 정본 마감텔리 대조(3.31 · 233건)로 굳은 한 벌이라 여기서 새로 만들지 않는다.
  //    세관 원문과 길이가 갈리면 묶음은 마감텔리를 따르고 비고에 «규격불일치»(_specMismatch)만 단다(4.85-01 의 세관 우선 묶음은 이 판에서 거둔다).
  const _col = tallySizeCol(c);
  const _labLen = _col === '45' ? '45' : _col === '20' ? '20' : '40';
  const len = _labLen === '20' ? 20 : 40;
  //  ★ 4.86 (검수사 2026-11-10 14:07 «검수리스트는 20 20HC 40 40HC 45HC 단계로 합니다 다만 실제 화물이 있을때만 적용합니다 일반적인건 20 40HC 45HC 이고 가끔 40 이나 20HC가 들어 갈수 있씁니다»):
  //    묶음은 다섯 단계(tier) — 20 · 20HC · 40 · 40HC · 45HC. 마감텔리 칸(20·40·HC·45)은 그대로 쓰고, 20' 칸만 하이큐(20HC)를 한 번 더 가른다.
  //    20HC = 규격 라벨이 20HC(2280·228E·2600·20HC·22HC 류)이거나 ISO 25xx(둘째 자리 5 = 9'6" 하이큐 — 라벨은 20DC fallback 이라 따로 본다). 마감텔리는 20HC 를 20' 칸에 세므로 단계는 칸 하나로만 간다.
  //    화물이 있는 단계만 줄이 생긴다(없는 단계는 빈 묶음도 경계선도 없다 — inspNumber·inspEdges 가 묶음이 바뀔 때만 본다).
  const _lab20 = String(isoToLabel(iso) || '');
  const is20HC = _col === '20' && (/^20.*HC$/.test(_lab20) || /^25[A-Z0-9]{2}$/.test(iso.replace(/\s+/g, '')));
  const ti = _col === '45' ? 4 : _col === '20' ? (is20HC ? 1 : 0) : _col === '40' ? 2 : 3;
  const tier = ['20', '20HC', '40', '40HC', '45HC'][ti];

  //  ★ 3.45 — 종류도 **규격 칸과 같은 해석기**(isoToLabel)를 쓴다.
  //    ⚠ 종전엔 ISO 셋째 글자만 봐서 숫자 ISO 를 못 읽었다 — 4530·453E(40피트 HC 리퍼)와
  //      2270(탱크)이 «일반» 이었다. 3.45 가 규격 칸에 «45RE»·«22TN» 이라고 적기 시작하면서
  //      같은 종이에 «리퍼다»(규격)와 «리퍼가 아니다»(흰 줄·특수화물 별첨 없음)가 나란히 찍혔다(재감사 실측 94대).
  //    셋째 글자 규칙은 해석기가 모르는 표기(DC20 류)에서만 물러서서 쓴다.
  const _lab2 = String(isoToLabel(iso) || '').slice(-2);
  let type = _LABEL_TYPE[_lab2]
          || (third === 'R' ? 'reefer' : third === 'P' ? 'fr' : third === 'U' ? 'ot' : third === 'T' ? 'tk' : 'normal');
  //  ★ 3.45 — FR 판정은 저장소의 **한 벌**(3.43-03 utils.isFlatRackContainer)을 따른다.
  //    ⚠ 그것이 FR 이라고 답하는 4261·4363·436E 를 검수 리스트만 «42GP»(일반) 라고 적고
  //      흰 줄에 특수화물 별첨에서도 뺐다(4차 감사 실측 9대). 3.44 는 «40» 이라 GP 라고 주장하지는 않았다.
  if (type !== 'fr' && isFlatRackContainer(c)) type = 'fr';

  // 리퍼 우선 판별 (EDI에 리퍼 플래그/실제 온도값 있으면 ISO와 무관하게 reefer)
  const hasTmpVal = (c.tmp != null && String(c.tmp).trim() !== '') || (c.temp != null && String(c.temp).trim() !== '');
  if (c.reefer === true || (c.rf === true && !c.iso_pick) || hasTmpVal || isReeferIso(iso)) type = 'reefer';   // 3.60-11: 한 벌이 리퍼라 하는 규격(L5R1 등 — 라벨은 45HC)도 리퍼(3.60-10 감사)   // 3.60-04: 검수사가 규격을 고른 컨(iso_pick)은 그 규격이 말한다   // 3.60-04: 파서가 쓰는 표식은 `rf` 다(감사 지적 — `reefer` 만 보면 규격이 드라이로 적힌 리퍼를 놓친다)

  const fe = String(c.fe || '').toUpperCase() === 'F' ? 'F' : 'E';
  return { len, type, fe, ti, tier };   // 4.86: 단계(ti 0~4 · tier 20/20HC/40/40HC/45HC) — 묶음 순서
}

//  ★ 3.60: 검수 리스트 정렬·순번 한 벌 — 종이·CSV 가 같은 순서를 쓴다.
//    검수사 2026-09-24 «선사를 없애고 규격 f/e 일반/특수알파벳순» · «넘버링은 20풀 따로 20엠티 따로 특수화물 따로 40도 마찬가지»
//    묶음 = 4.86 단계(20 / 20HC / 40 / 40HC / 45HC) × [일반 풀 · 일반 엠티 · 특수]. 묶음 안에서는 규격 → F/E → 컨번호 알파벳순. 순번은 묶음마다 1부터.
//  특수 묶음 = 리퍼·FR·OT·탱크(4.86-01: 위험물·규격초과는 특수 묶음이 아니다 — _isSpecialGroup). 별첨(시트2)의 특수 판정은 _isSpecialCargo(위험물·규격초과 포함).
function _isSpecialCargo(c) {
  const { type } = getContainerCategory(c);
  //  ★ 3.60-04 (검수사 2026-09-24 «엠티는 엠티이다, 그래도 따로 구분은 한다»): 엠티 리퍼는 엠티 묶음으로 세고 별첨(특수)에 넣지 않는다.
  //    구분은 규격 칸(RE·RH)이 한다(3.70-02 부터 줄 바탕색 없음). 위험물·규격초과·FR·OT·탱크 표식이 있으면 여전히 특수다.
  //    F/E 를 모르면(빈칸) 종전대로 특수로 둔다 — 풀 리퍼를 엠티로 잘못 보내지 않는다.
  if (type === 'reefer' && String(c.fe || '').toUpperCase() === 'E' && !(c.dg || c.oog || c.fr || c.ot || c.tk)) return false;
  return type !== 'normal' || !!(c.dg || c.oog || c.fr || c.ot || c.tk);
}
//  ★ 4.86-01 (검수사 2026-11-10 «D/G를 분리했는데 분리할필요가 없습니다. 특수컨이 아니기때문입니다» · «일반에 알파벳순서에 맞추고 DG표기만 해주면 됩니다» · «특수컨은 T/K OT FR RF등 일반컨테이너가 아닌것») —
//    특수 묶음 = 컨테이너 종류가 일반이 아닌 것(리퍼·FR·OT·탱크)만이다. 위험물(DG)·규격초과(OOG)는 화물 표식이라 특수 묶음으로 빼지 않고 일반 풀·엠티 묶음의 컨번호 순서에 넣는다
//    (비고의 붉은 «클래스/UN»·OOG 표기는 그대로). 별첨(시트2)의 특수 판정은 위 _isSpecialCargo(위험물·규격초과 포함) 그대로라 별첨에는 남는다.
function _isSpecialGroup(c) {
  const { type } = getContainerCategory(c);
  if (type === 'reefer' && String(c.fe || '').toUpperCase() === 'E' && !(c.fr || c.ot || c.tk)) return false;   // 엠티 리퍼는 엠티 묶음(3.60-04)
  return type !== 'normal' || !!(c.fr || c.ot || c.tk);
}
function _inspGroup(c) {
  const { fe, ti } = getContainerCategory(c);
  const k = _isSpecialGroup(c) ? 2 : (fe === 'F' ? 0 : 1);
  //  ★ 4.85 (검수사 2026-11-10 «45HC(L5)를 리스트 마지막에 위치하도록 20-40-45순입니다») — 45피트는 40 묶음에서 떼어 맨 끝 묶음으로(순번도 따로, 20↔40 처럼 두 줄 경계).
  //  ★ 4.86 — 20 → 20HC → 40 → 40HC → 45HC 다섯 단계(ti). 묶음 = 단계 × [일반 풀 · 일반 엠티 · 특수] (단계 십의 자리 · 종류 일의 자리).
  //  ★ 5.19 (검수사 2026-11-22 07:21 «검수리스트를 만들떈 세관 신고 201개 뒤에 MFN 리스트를 이어서 만들어야 합니다») — MFN(_mfn · 화물은 있으나 적하목록 없음)은
  //    세관 신고분 묶음을 다 지난 뒤 따로 묶는다(백의 자리 1). 순번은 MFN 묶음마다 1부터 · 경계는 두 줄 · 앞에 «MFN» 막대 줄(_rowsOf). 정렬·CSV·장 나누기가 이 한 벌을 쓴다.
  return (c && c._mfn ? 100 : 0) + ti * 10 + k;
}
function inspSortCmp(a, b) {
  const ga = _inspGroup(a), gb = _inspGroup(b);
  if (ga !== gb) return ga - gb;
  const sa = _specOf(a), sb = _specOf(b);
  if (sa !== sb) return sa < sb ? -1 : 1;
  const fa = String(a.fe || '').toUpperCase() === 'F' ? 0 : 1, fb = String(b.fe || '').toUpperCase() === 'F' ? 0 : 1;
  if (fa !== fb) return fa - fb;
  return String(a.cn || '').localeCompare(String(b.cn || ''));
}
//  정렬된 목록에 묶음별 순번을 매긴다.
//  ★ 4.87 (검수사 2026-11-10 «출력물에서 조건을 하나 더 추가 합니다. 선사별을 추가 합니다. 포트별 앞에 선사별을 넣어주시고 방식은 이어서 방식입니다») —
//    선사별 정렬 한 벌. 선사 = c.op(withShipOp 가 채운다) · 대수 많은 선사부터(같으면 이름순) · 선사 미상은 맨 뒤. 선사 안에서는 inspSortCmp(단계 → 풀/엠티/특수 → 규격 → 컨번호) 그대로.
const _carOf = (c) => (c && c._opGuess ? '' : String((c && c.op) || '').trim()) || '선사 미상';   // 컨번호로 짐작한 값은 선사가 아니다
//  5.19 — 선사별 판의 블록 키 한 벌: MFN 은 선사와 따로 «MFN — …» 한 블록(맨 뒤). 순서·대수·쪽 머리줄·블록이 모두 이것을 쓴다(감사 재판정).
const _carBlockOf = (c) => (c && c._mfn ? MFN_BLOCK : _carOf(c));
function inspCarrierOrder(list) {
  const m = new Map(); for (const c of list) { const k = _carBlockOf(c); m.set(k, (m.get(k) || 0) + 1); }
  const unk = (k) => (k === MFN_BLOCK ? 2 : k === '선사 미상' ? 1 : 0);
  return [...m.entries()].sort((a, b) => (unk(a[0]) - unk(b[0])) || (b[1] - a[1]) || (a[0] < b[0] ? -1 : 1)).map((x) => x[0]);
}
function inspCarrierSort(list) {
  const ix = new Map(inspCarrierOrder(list).map((k, i) => [k, i]));
  //  5.19 감사(중1) — MFN 은 선사 블록 안에 섞지 않고 모든 선사 뒤 한 블록(«세관 신고분 뒤에 MFN»).
  return [...list].sort((a, b) => (ix.get(_carBlockOf(a)) - ix.get(_carBlockOf(b))) || inspSortCmp(a, b));   // 5.19: MFN 블록은 순서표 맨 뒤
}
function inspNumber(sorted) {
  let g = null, n = 0;
  return sorted.map(c => { const k = _inspGroup(c); if (k !== g) { g = k; n = 0; } return ++n; });
}
//  ★ 3.62 (검수사 2026-09-27 «경계선을 만들어 주셔야 합니다. 20풀에서 20엠티로 바뀔때 20에서 40으로 넘어갈때 일반에서 특수로 넘어 갈때 두줄 경계선이라든지 굵은선 처리»)
//    정렬된 목록에서 묶음이 바뀌는 첫 줄에 표식을 단다 — 단계(20·20HC·40·40HC·45HC)가 바뀌면 두 줄(gb2), 같은 단계 안의 풀→엠티·일반→특수는 굵은 줄(gb1). 목록 첫 줄은 표식 없음.
function inspEdges(sorted) {
  let g = null;
  return sorted.map(c => {
    const k = _inspGroup(c); const e = g === null || k === g ? '' : (Math.floor(k / 10) !== Math.floor(g / 10) ? 'gb2' : 'gb1');
    g = k; return e;
  });
}
//  ★ 4.86-01 — 별첨(시트2)의 정렬·경계는 **종전 판정 그대로**다(검수사 «위험물은 특수화물엔 포함되지만…» — 별첨은 바꾸지 않는다).
//    별첨은 전 행이 특수화물이라 묶음은 단계(ti)뿐이다. 본문의 새 묶음(_inspGroup)으로 줄을 그으면 별첨 안에 «위험물 일반 컨 → 탱크·FR·OT» 굵은 줄이
//    새로 생긴다(독립 감사, PCSZ 2622W 실측) — 그래서 별첨 전용 정렬·경계를 따로 둔다. 단계 안은 inspSortCmp 와 같이 규격 → F/E → 컨번호.
function _apxCmp(a, b) {
  const ta = getContainerCategory(a).ti, tb = getContainerCategory(b).ti;
  if (ta !== tb) return ta - tb;
  const sa = _specOf(a), sb = _specOf(b);
  if (sa !== sb) return sa < sb ? -1 : 1;
  const fa = String(a.fe || '').toUpperCase() === 'F' ? 0 : 1, fb = String(b.fe || '').toUpperCase() === 'F' ? 0 : 1;
  if (fa !== fb) return fa - fb;
  return String(a.cn || '').localeCompare(String(b.cn || ''));
}
function _apxEdges(sorted) {
  let t = null;
  return sorted.map(c => { const ti = getContainerCategory(c).ti; const e = t === null || ti === t ? '' : 'gb2'; t = ti; return e; });
}


function getRowColor(c, noFlag) {
  //  ★ 3.45 — X-RAY 가 규격색을 이긴다. 규격은 «규격» 칸에서 보고, 색은 «지금 할 일»을 가리킨다.
  //    별첨(noFlag)은 성질만 적는 표라 여기서도 뺀다(★XRAY 표기를 빼는 것과 같은 규칙 2.92-01).
  if (c && c._xray && !noFlag) return COLOR.xray;
  return COLOR.full;   // 3.70-02: 규격·F/E 바탕색 없음(위 COLOR 주석)
}

//  ★ 3.45 — 이스케이프 한 벌. 종전엔 봉인번호만 «꺾쇠를 지우는» 방식이라
//    실봉인 «A&B-123» 이 «AB-123» 으로 찍혔다 — 없는 번호를 적는 셈이다(§5-3 신원 칸은 지어내지 않는다).
const _esc = (v) => String(v == null ? '' : v)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

//  ★ 3.45 — **비고 폭 셈법 한 벌.** 화면 축소 등급과 페이지 배분이 같은 자를 쓴다.
//    ⚠ 초판은 등급을 `_plain.length`(한글도 1자)로 매겨, 60줄 아래 _noteWeight 의 «한글 두 폭» 셈법과 갈렸다.
//    ⚠ 초판은 m4 를 넘는 비고를 nowrap+overflow:hidden 으로 **조용히 잘랐다** —
//      검수사 2026-09-14 «DG와 중복이 될경우 동적 축소로 둘다 표기 되어야 합니다» 를 정면으로 깬다.
//      그래서 m4 로도 안 되면 m5(줄바꿈)로 넘겨 **한 글자도 잃지 않고**, 늘어난 줄은 배분기가 센다.
//  ⚠ × (U+00D7) 은 0x2000 아래인데 한글 글꼴에서 **전각**으로 그려진다 — 실치수 «10914×3340×3150mm» 가
//    이것 때문에 좁게 계산돼 잘렸다(재감사 크로뮴 실측). 별·마름모·℃ 는 0x2000 위라 이미 전각이다.
//  ⚠ 전각은 반각의 **두 배가 아니라 1.5배**다(크로뮴 A4 실측 — 비고 칸 36.8mm 에 7pt 로 ASCII 21자 · 한글 14자).
//    그래서 반각 2 · 전각 3 으로 센다. 종전 1:2 셈법은 ASCII 를 7폭이나 낙관해 두 줄 될 것을 한 줄로 봤다.
const _memoW = (txt) => { let w = 0; for (const ch of txt) { const c = ch.charCodeAt(0); w += (c > 0x2000 || c === 0xD7) ? 3 : 2; } return w; };
//  한 줄에 드는 폭단위 — 7pt(기본) · 6pt(m2). 비고 칸 35% ≈ 35.3mm 에서 크로뮴 **A4 실폭(763px)** 실측.
//  ⚠ 1280px 기본 뷰포트로 재면 1.68배 넓은 자가 된다(4차 감사 — 그 때문에 실번호 41칸 침범을 «0» 이라고 봤다).
//  ⚠ **6pt 아래로는 안 줄인다.** 이 저장소는 X-RAY 확인서에서 «6pt 는 선내 조명에 장갑 낀 손으로 못 읽는다» 고
//    확정했다(generateXrayListHTML 주석). 더 줄이는 대신 **줄을 바꾼다** — 작게 만드는 것보다 낫다.
const ROW_MM = 5.2;   // 3.60-01: 행 높이 — CSS table.ilist td height 와 같은 값
const MEMO_FIT = [13, 16];   // 3.60: 세 단(비고 18%)에서 크로뮴 A4 실측 — 7pt 한 줄 13폭단위(«-20.0℃»=13 한 줄) · 6pt 16(«치수 미신고»=17 은 6pt 에서도 두 줄)
//  ★ 3.69-03 — 여러 줄 비고는 한 줄 폭(16)으로 나누면 모자란다. 좌우 여백을 7mm 로 넓혀 칸이 3% 좁아지자
//    낱말 단위 줄바꿈 손실이 드러나 «오버 H+121 W+90cm 9/3480 PG2 수화물 ◆시프팅» 이 예상 5줄 · 실제 7줄이 됐다
//    (PCSZ 실항차 연막 실측). 한 줄 판정(MEMO_FIT)은 그대로 두고, 여러 줄 셈만 13폭단위로 센다 — 예상이 실제보다 적으면
//    단이 넘쳐 종이가 한 장 더 나온다. 남는 것은 빈 칸일 뿐이다.
const MEMO_WRAP = 13;
const _memoFit = (plain) => {
  const w = _memoW(plain);
  for (let i = 0; i < MEMO_FIT.length; i++) if (w <= MEMO_FIT[i]) return { cls: i ? ` m${i + 1}` : '', lines: 1 };
  return { cls: ' m2', lines: Math.max(1, Math.ceil(w / MEMO_WRAP)) };
};
//  연막검사가 «내가 예상한 줄수» 와 «브라우저가 그린 줄수» 를 맞대 볼 수 있게 내보낸다 —
//  이 예상이 틀리면 단·페이지 배분이 어긋나 종이가 한 장 더 나온다.
export const memoFitOf = (plain) => _memoFit(String(plain || ''));

//  ★ 3.45 — **규격은 이 함수 한 곳에서만 정한다.** 종이와 인쇄창 CSV 가 각자 계산하면 반드시 갈린다 —
//    재감사 실측에서 폴백 행(빈 ISO·DCHC 류)이 종이 «40» · 엑셀 «빈칸» 으로 어긋났다.
//  ★ 3.60-15 — **검수리스트 규격 칸은 세관에 신고된 유형이 우선이다.** 검수사 2026-09-25 «규격은 항상 세관에 신고된 유형이 우선입니다» ·
//    «검수리스트를 말하는것입니다. 나머지는 선박별 마감 텔리를 기준으로 합니다» · «XRAY표기는 그대로 표기합니다. 검수리스트와 별개로» ·
//    «검수리스트와 XRAY 리스트는 다를수 있다는것입니다».
//    ① 세관 적하목록 원문(iso_customs — parseCustomsSheet 가 3.47 부터 남긴다)을 모양을 따지지 않고 적힌 그대로 ② 없으면 EDI 규격을 세관꼴로(종전 그대로).
//    XRAY 목록 글자(_xrayIso)는 검수리스트에 쓰지 않는다 — XRAY 리스트(generateXrayListHTML)가 제 글자를 그대로 쓴다.
//    종전엔 ①을 안 읽고 XRAY 목록 글자만 세관 원문으로 넘겼고, 그마저 ISO 종류군 꼴(isCustomsSpec)만 받아 세관이 쓴 45HC·40HT 를 버렸다 —
//    OBWH 2749E 세관 246대 중 103대가 원문과 다른 글자로 찍혔다(44GP→45GP 97 · 45HC→L5GP 5 · 40HT→42VH 1).
//    ⚠ 판정(묶음 20/40·특수·대수)은 이 글자가 아니라 라벨(getContainerCategory)로 한다 — 글자만 세관을 따른다.
const _specOf = (c) => {
  if (c && (c._madeUnit || isMadeUnitCn(c.cn))) return MADE_UNIT_LABEL;   // ★ 4.20 (검수사 2026-10-10 00:02 «제작컨일것입니다 … 규격엔 없습니다»): 제작컨은 ISO 규격 코드가 없다 — 세관 셀의 45HC 도 적지 않는다
  const _cus = String((c && c.iso_customs) || '').trim();
  if (_cus) return _cus;
  const s0 = isoToCustomsSpec(c && c.iso, '');
  //  ⚠ 규격이 «일반(GP)» 이라는데 FR 한 벌이 «FR» 이라고 하면 규격을 고쳐 적지 않는다 —
  //    같은 종이에 «일반» 과 «특수화물 별첨» 이 같이 나가면 검수사가 둘 중 뭘 믿어야 할지 모른다.
  if (s0) return (/GP$/.test(s0) && isFlatRackContainer(c)) ? s0.slice(0, 2) + 'PF' : s0;
  const { len, type } = getContainerCategory(c);
  return `${len}${type === 'normal' ? '' : type === 'reefer' ? 'R' : type === 'fr' ? 'F' : type === 'ot' ? 'O' : 'T'}`;
};

//  ★ 3.60: FR·OT 비고 한 벌(종이·CSV) — 초과치수가 있으면 «오버 L+… cm», 실치수가 있고 초과가 없으면 «인게이지»,
//    치수가 하나도 없으면 «치수 미신고»(모르는 것을 인게이지라고 지어내지 않는다).
function _shapeNote(c) {
  const _d = [];
  if (c.ovl) _d.push(`L+${c.ovl}`);
  if (c.ovw) _d.push(`W+${c.ovw}`);
  if (c.ovh) _d.push(`H+${c.ovh}`);
  if (!_d.length) { const _o = overDims(c); if (_o && _o.over) _d.push(..._o.short); }
  if (_d.length) return `오버 ${_d.join(' ')}cm`;
  if (c.cgL || c.cgW || c.cgH) return '인게이지';
  return '치수 미신고';
}

//  ★ 3.60 (검수사 2026-09-24 «그냥 20.0 온도기호») — 온도는 숫자 소수 한 자리 + ℃ 로만(예 -20.0℃). «T-20C» 같은 원문 표기를 그대로 찍지 않는다.
//    숫자를 못 읽으면 원문을 그대로 둔다(지어내지 않는다).
function _fmtTemp(v) {
  //  감사 지적 — 유니코드 마이너스(−)·대시(–—)와 «- 20» 처럼 띄운 부호도 영하로 읽는다(부호를 잃으면 냉동 리퍼가 +20℃ 로 나간다).
  const t = String(v == null ? '' : v).trim().replace(/[\u2212\u2012\u2013\u2014\uFE63\uFF0D]/g, '-');
  if (!t) return '';
  const m0 = t.match(/([-+])?\s*(\d+(?:\.\d+)?)/);
  const m = m0 ? [`${m0[1] === '-' ? '-' : ''}${m0[2]}`] : null;
  if (!m) return t;
  return `${Number(m[0]).toFixed(1)}℃`;
}

// 단일 줄 HTML
function renderRow(c, idx, opts) {
  const _noFlag = !!(opts && opts.noFlag);   // 2.92-01: 별첨 — 성질 아닌 표기(X-RAY·긴급) 제외
  const bg = getRowColor(c, _noFlag);
  const { len, type } = getContainerCategory(c);
  //  ★ 3.45 — 규격은 **세관 리스트와 같은 표기**(검수사 2026-09-14 «규격은 세관리스트껄로 맞추시면 될듯합니다»).
  //    세관 리스트 실측 — 45GP · 22GP · 44GP · 42RE 처럼 **ISO 4자리 그대로**다(검수업체컨테이너목록조회).
  //    ⚠ 3.60-15: 원문은 **세관 적하목록**(iso_customs)이다 — XRAY 목록 글자는 쓰지 않는다(_specOf 주석).
  //    종전 자체 계산은 45GP(40피트 하이큐빅)와 42GP(40피트 일반)를 둘 다 «40» 으로 찍어 구분이 사라졌다.
  //    ISO 가 없거나 4자리가 아닌 행(부킹 자리·숫자 ISO 등)만 종전 계산으로 물러선다.
  //    ⚠ 초판은 문을 «4자리에 글자 하나» 로 열어 내부 공컨 마커(220E·450E·453E·45GE)와
//      선사 약어(40HE)가 종이로 샜다 — 문은 utils.isoToCustomsSpec 한 벌이 지킨다.
  const spec = _specOf(c);
  const fe = (c.fe || '').toUpperCase() === 'F' ? 'F' : 'E';
  //  ★ 3.53-10 — **실번호를 자르지 않는다.** 검수사 2026-09-21 «검수리스트에서 셀 자리수 부족으로 실번호 잘림현상 해결바람»
  //    (ATPR 2642E — 실번호 SINOKOR011526 이 종이에 «SINOKOR011» 로 나갔다). M5.52 가 선사 칸 공간을 위해 10자로 잘랐는데
  //    검수는 실번호로 실물을 맞추는 일이라 뒷자리를 잃으면 종이가 거짓이 된다. 칸을 넓히고(실번호 16→18%, 컨번호 19→17%) 10자 넘으면 6pt 로 줄인다 — 줄바꿈은 장당 줄수를 깨므로 안 쓴다.
  const sl = (c._madeUnit || isMadeUnitCn(c.cn)) ? splitJoinedSeals(inspectionSealOf(c) || c.sl).join(' ') : inspectionSealOf(c);   // 4.49 재감사(중-2): 제작컨도 큰 실(세관이 20자 컷이면 이어 붙은 긴 값)에서 가른다   // 4.20: 제작컨은 세관 셀에 붙어 온 씰을 전부 갈라 적는다(일반 컨 씰은 그대로)
  const _slCls = _sealCls(sl);   // 3.60: 9~10자 7.5pt · 11자부터 6pt   // 3.60: 세 단 — 9자부터 6pt(10자 실번호가 8pt 로 칸을 넘었다, 크로뮴 실측)
  // M5.79: 부킹 슬롯이면 컨번호 빈 칸 (검수원이 손으로 채울 자리)
  const isBooking = c.isBooking === true || c.pendingCn === true ||
                    (typeof c.cn === 'string' && c.cn.startsWith('__BOOK_'));
  const cn = isBooking ? '' : (c.cn || '');
  // 비고: X-RAY ★ + 리퍼 온도 + 기타 표시
  const notes = [];
  if (isBooking) notes.push('<span style="color:#b45309;font-weight:bold">📝대기</span>');
  //  ★ 3.45 — 세관봉인 실번호를 ★XRAY 옆에 적는다(검수사 확정 «비고 칸에 ★XRAY 옆에»).
  //    번호가 아직 없으면 표식만 — 없는 것을 지어내지 않는다.
  if (c._xray && !_noFlag) {
    //  ⚠ 이름은 _xraySealNo — SearchPanel·mirCtx 는 같은 이름 _xraySeal 에 **레코드 객체**를 담는다.
//      거기에 문자열을 넣으면 mirFacts 의 x.seal.seal 이 undefined 가 되어 «커트씰 없음» 이라고 거짓말한다.
    const _xs = _esc(String(c._xraySealNo || '').trim());
    notes.push(`<span style="color:#dc2626;font-weight:bold">★XRAY${_xs ? ' ' + _xs : ''}</span>`);
  }
  if (c._mfn) notes.push('<span style="font-weight:bold">MFN</span>');   // 5.19: MFN 묶음 줄 — 장을 나눠 막대와 떨어져도 줄마다 보이게
  if (_specMismatch(c)) notes.push(`<span style="color:#c2410c;font-weight:bold">규격불일치</span>`);   // 4.85-01: 세관 규격 우선 · 선사/EDI 규격과 길이가 다름
  // M6.94.18: 온도 필드는 c.tmp (CSVExport·diagnostics와 동일). 기존 c.temp는 비어서 표기 안 됐음.
  //   XRAY 대상이 리퍼면 ★XRAY + 온도 둘 다 비고에 표기 (선상 체크용).
  //   c.tmp는 소스에 따라 "-18"(단위 없음) 또는 "-18.0℃"(단위 포함) → 중복 방지.
  let reeferTmp = (c.tmp != null && String(c.tmp).trim() !== '') ? String(c.tmp).trim()
                : (c.temp != null && String(c.temp).trim() !== '') ? String(c.temp).trim() : null;
  if (type === 'reefer' && !(opts && opts.rf) && (reeferTmp != null || (fe === 'F' && !c._noRfCheck))) notes.push(reeferTmp != null ? _fmtTemp(reeferTmp) : '온도 미신고');   // 3.60-02: 엠티 리퍼는 온도가 없는 게 정상 — «리퍼는 풀일 때만 리퍼»(앱지침 §11)   // 3.60: 온도가 없으면 «치수 미신고» 처럼 없다고 적는다(감사 지적 — 빈칸이면 리퍼인지도 눈에 안 띈다)
  /* ★ 2.91 (검수사 «FR 폭 길이 높이 다 표기 해줘야 함») — FR 은 치수가 곧 작업 정보다.
       초과분(DIM)만 적던 것을 **폭·길이·높이 세 칸**으로 바꾼다. 없는 값은 «-» 로 자리를 남긴다
       (§2-0-D — 조용히 없애지 않는다). 치수가 하나도 없으면 «치수 미신고»라고 말한다(§0-Y-2). */
  //  ★ 3.60 (검수사 2026-09-24 «규격에 42ut 이렇게 표시하면 비고에 ot라고 표시 안해도 됩니다. 리퍼도 마찬가지 온도만 표기
  //    fr도 마찬가지 오버 또는 인게이지») — 종류는 규격 칸이 말한다. 비고엔 FR·OT 는 오버(초과치수)/인게이지만, 리퍼는 온도만, TK 는 없음.
  if (type === 'fr' || c.fr || type === 'ot' || c.ot) {
    notes.push(`<span style="color:#166534;font-weight:bold">${_shapeNote(c)}</span>`);
  }
  // TallyOne 2.00 (검수사 지시 2026-08-20 «검수용 리스트에 DG(클래스·유엔넘버)·리퍼온도·OOG(높이 폭)·특수화물 다 기록»):
  //   DG — 클래스·UN·포장등급 (nlSearch specialDetailLines 와 같은 필드 dgc/un/pg. TNJP 26360E 실측: cl.9 UN3480)
  // TallyOne 2.00-03 (검수사 지시 «DG 표기는 */**** 형식으로»): 클래스/UN 만 — 예 «9/3480». 번호 없으면 DG 로 폴백
  if (c.dg) notes.push(`<span style="color:#b91c1c;font-weight:bold">${(c.dgc || c.un) ? [c.dgc, c.un].filter(Boolean).join('/') : 'DG'}${c.pg ? ' PG' + c.pg : ''}</span>`);
  //   OOG — EDI DIM 초과 치수(cm, 1.84-04 가 담은 ovh/ovw/ovl), 없으면 치수 엑셀 실치수 폭×높이(mm)
  /*  2.91-03: OOG 는 **FR·OT 가 아닌 컨**이 규격을 넘겼을 때만 적는다(검수사 확정 — FR·OT 자체가
      규격외 표기라 같이 적으면 이중표기다). FR·OT 는 위에서 제 치수를 이미 달고 나갔다. */
  const _isSpecShape = (type === 'fr' || c.fr || type === 'ot' || c.ot);
  if (!_isSpecShape) {
    const _ov = [];
    if (c.ovh) _ov.push(`H+${c.ovh}`);
    if (c.ovw) _ov.push(`W+${c.ovw}`);
    if (c.ovl) _ov.push(`L+${c.ovl}`);
    //  2.25: 선사가 DIM 을 안 적어도 실치수가 있으면 앱이 판정한다(단위 cm — 위 신고분과 같게).
    if (!_ov.length) { const _o = overDims(c); if (_o && _o.over) _ov.push(..._o.short); }
    if (_ov.length) notes.push(`<span style="color:#92400e;font-weight:bold">OOG ${_ov.join(' ')}cm</span>`);
    else if (c.oog && type === 'normal') notes.push('<span style="color:#92400e;font-weight:bold">OOG</span>');
  }
  if ((c.cgW || c.cgH) && !_isSpecShape) notes.push(`${c.cgW || '?'}×${c.cgH || '?'}mm`);   // 2.91-03: FR·OT 는 제 줄에 이미 치수가 있다
  /* ★ 2.91 (검수사 «긴급화물등 특수 표기 빠진게 보임») — 긴급(▲)·수화물은 카고플랜·베이플랜에는
       그려지는데 **검수용 리스트에만 없었다.** 자료에 있는 것을 안 적은 것이다(§0-Y-2). */
  if ((c._urgent || c.urgent) && !_noFlag) notes.push('<span style="color:#b91c1c;font-weight:bold">▲긴급</span>');
  if (c._lugg || c.lugg) notes.push('<span style="color:#6d28d9;font-weight:bold">수화물</span>');
  if (c._shift) notes.push('<span style="color:#1d4ed8;font-weight:bold">◆시프팅</span>');
  //  ★ 4.75 — «제출용»에서만: 작업한 컨은 비고 맨 앞에 ✔호기 번호, 실오류·데미지가 있었으면 빨간 글자로(색 바탕은 쓰지 않는다 — 3.70-02). 작업용(mark 없음)은 한 글자도 안 바뀐다.
  const _mk = opts && opts.mark;
  if (_mk) {
    const _fl = (_mk.flags || []).map((f) => `<span style="color:#b91c1c;font-weight:bold">${f}</span>`);
    notes.unshift(...(_mk.flagOnly ? [] : [`<span style="font-weight:bold">✔${_mk.no || ''}</span>`]), ..._fl);   // flagOnly — 실오류·데미지만 있고 검수 입력은 없는 컨
  }
  const note = notes.join(' ');
  //  ★ 3.45 — 글자 수(태그 뺀 실제 길이)로 축소 등급. DG·XRAY·OOG 가 겹쳐도 둘 다 남는다.
  const _plain = note.replace(/<[^>]*>/g, '').replace(/&[a-z]+;/g, ' ');
  const _memoCls = _memoFit(_plain).cls;
  const _edge = opts && opts.edge ? ` class="${opts.edge}"` : '';   // 3.62: 묶음 경계선(inspEdges) — style 뒤에 둔다(연막검사들이 «<tr style=» 로 행을 읽는다)
  if (opts && opts.rf) {   // 4.80: 별첨 리퍼 구역 — 위치·셋팅 온도 칸과 손으로 적는 «실제 온도» 빈칸(온도는 비고에서 뺀다)
    const _st = temp1(reeferSetOf(c));
    return `<tr style="background:${bg}">
    <td class="no">${idx}</td>
    <td class="cn">${cn}</td>
    <td class="sl${_slCls}">${_esc(sl)}</td>
    <td>${_esc(spec)}</td>
    <td>${fe}</td>
    <td class="pos">${_esc(reeferPosOf(c))}</td>
    <td class="set">${_st ? _esc(_st) : '-'}</td>
    <td class="act"></td>
    <td class="memo${_memoCls}">${note}</td>
  </tr>`;
  }
  return `<tr style="background:${bg}"${_edge}>
    <td class="no">${idx}</td>
    <td class="cn">${cn}</td>
    <td class="sl${_slCls}">${_esc(sl)}</td>
    <td>${_esc(spec)}</td>
    <td>${fe}</td>
    <td class="memo${_memoCls}">${note}</td>
  </tr>`;
}

const PER_COL = 50;   // 3.60: 좌·중·우 세 단 × 50줄(검수사 2026-09-24 «50줄로 3단화면이면 어떤가요?») — 종전 좌·우 두 단 × 75줄
const COLS_PER_PAGE = 3;
//  3.29: PER_PAGE(150 고정)와 옛 renderPage(75/75 고정 자르기)는 걷어 냈다 —
//    renderPage 는 3.28 에서도 호출부가 0 이었고, 남겨 두면 옛 규칙이 파일에 있는 채로
//    «150 고정 자르기가 남지 않았다» 검사가 통과한다. 단 배분은 아래 packCols 한 벌이다.

//  ★ 3.29 — **«75행/단»은 비고가 한 줄일 때만 참이다.**
//    비고 칸은 31%(≈31.1mm)인데 FR 은 최악 «FR L+120 W+80 H+150cm 12192×2438×2896mm 9/3480 PG2 ▲긴급 ◆시프팅»
//    처럼 길어져 7pt 로 세 줄이 된다(행 3.4mm → 7.4mm). 특수화물 별첨은 **전 행이 특수화물**이라
//    75행이 평균 두 줄 = 가용의 1.57배였다(2026-09-08 실측).
//  ⇒ 단을 «행 수»가 아니라 **«차지하는 줄 수»**로 채운다. 한 줄도 안 자르고, 넘치면 페이지가 늘어난다.
//  ★ 4.87 (검수사 2026-11-10 20:07 «컨번호 , 실번호가 짤리는 일은 없어야 합니다» · 20:08 «다른 출력물은 동적으로 출력이 될것입니다. 12자리 13자리 지금은 짤릴듯합니다»)
//    실번호 글자 크기를 **글자 수가 아니라 실제 폭**으로 고른다. 종전엔 11~13자를 무조건 6pt 한 줄로 찍어, W·M 처럼 넓은 글자가 많은 12~13자
//    (WWWW88888888 — 크로뮴 실측 61px, 칸 60px)는 괘선을 넘었다. 글자 폭은 Arial 계열 폭표(em)로 세고, 6pt 한 줄에도 안 들어가면 14자 이상처럼 두 줄(s3)로 찍는다.
//    글자 수 단계(9자 7.5pt · 11자 6pt · 14자 두 줄)는 그대로 최소 단계다 — 지금 맞게 나가는 실번호의 모양은 바뀌지 않는다.
const _SL_EM = { A: 0.667, B: 0.667, C: 0.722, D: 0.722, E: 0.667, F: 0.611, G: 0.778, H: 0.722, I: 0.278, J: 0.5, K: 0.667, L: 0.556, M: 0.833, N: 0.722, O: 0.778, P: 0.667, Q: 0.778, R: 0.722, S: 0.667, T: 0.611, U: 0.722, V: 0.667, W: 0.944, X: 0.667, Y: 0.667, Z: 0.611, ' ': 0.278 };
const _SL_CELL_PX = 59;   // 세 단 실번호 칸 60px(196mm 폭 · 25%) — 왼쪽 여백 1px 을 남긴다
const _SL_STEPS = [['', 12, -0.2], [' s1', 10, -0.4], [' s2', 8, -0.4]];   // [클래스, 글자 px(9·7.5·6pt), 자간 px] — CSS td.sl 과 같은 값
export function _sealWidthPx(sl, px, ls) {
  let em = 0; for (const ch of String(sl || '')) em += /[0-9]/.test(ch) ? 0.556 : (_SL_EM[ch.toUpperCase()] || 0.6);
  return em * px + String(sl || '').length * ls;
}
export function _sealCls(sl) {
  const t = String(sl || ''), n = t.length;
  const byLen = n > 13 ? 3 : n > 10 ? 2 : n > 8 ? 1 : 0;
  let byFit = _SL_STEPS.findIndex(([, px, ls]) => _sealWidthPx(t, px, ls) <= _SL_CELL_PX);
  if (byFit < 0) byFit = 3;
  const k = Math.max(byLen, byFit);
  return k >= 3 ? ' s3' : _SL_STEPS[k][0];
}
const _noteWeight = (rowHtml, rowMm = ROW_MM, noteIdx = 5, tight = false) => {
  const tds = String(rowHtml).match(/<td[^>]*>[\s\S]*?<\/td>/g) || [];
  //  ★ 3.45 — F/E 가 한 칸이 되어 비고는 **6번째**다(tds[5]). 초판은 tds[6](선사)를 세고 있었다.
  const note = tds[noteIdx] || '';
  const txt = note.replace(/<[^>]*>/g, '').replace(/&[a-z]+;/g, ' ').trim();
  const f = _memoFit(txt);                                     // 축소 등급과 같은 자로 센다
  //  ★ 3.60-01 (검수사 2026-09-24 «160개 이하라면 한장으로 뽑을수도 있을텐데 2장으로 뽑히는것») — 줄 수가 아니라 **행이 실제로 늘어나는 높이**로 센다.
  //    세 단은 행 높이 5.2mm 라 7pt 두 줄(4.9mm)·6pt 두 줄(4.2mm)은 행 안에 들어가 행이 안 늘어난다. 종전엔 두 줄 비고를 두 행으로 쳐서
  //    한 단이 25줄에서 끊기고 끝 8줄이 한 장을 따로 먹었다(ATPR 2643W 선적 403대 실측 5장). 비고 줄 높이 = 글자 pt × 0.3528mm(line-height 1.0).
  //  4.87: tight — 선사별 단 높이 맞춤 전용. 여러 줄 셈을 6pt 한 줄 폭(MEMO_FIT[1])으로 세어 실제 줄 수에 가깝게 본다(상한 확인은 늘 보수 셈).
  const lines = tight && f.cls ? Math.max(1, Math.ceil(_memoW(txt) / MEMO_FIT[1])) : f.lines;
  const lineMm = (f.cls ? 6 : 7) * 0.3528;
  //  감사 지적 — 14자↑ 실번호(s3)는 6pt 두 줄로 접힌다. 60줄(4.33mm)부터는 행보다 커지므로(66줄 3.94mm 에서 4.23mm) 그 높이도 같이 센다.
  const slMm = /class="sl s3"/.test(String(rowHtml)) ? 2 * 6 * 0.3528 : 0;
  //  ★ 3.62 (감사·2차 시뮬 지적): 묶음 경계선은 두꺼워진 만큼 그 줄 칸 높이를 CSS 에서 줄여(tr.gb1·gb2 height calc) 행 높이가 안 는다 —
  //    그래서 한 줄짜리 행은 무게 1 그대로다(종전 배치와 같다 · 무게를 더하면 180대가 두 장이 됐다). 글이 길어 행이 늘어나는 줄만 경계선 두께가 위에 얹히므로 그만큼 센다.
  const edgeMm = /class="gb2"/.test(String(rowHtml)) ? 0.706 : (/class="gb1"/.test(String(rowHtml)) ? 0.353 : 0);
  const w = (Math.max(lines * lineMm, slMm) + 0.3) / rowMm;
  return edgeMm && w > 1 - edgeMm / rowMm ? Math.max(1, w + edgeMm / rowMm) : Math.max(1, w);
};
const packCols = (rows, perCol = PER_COL, rowMm = ROW_MM, noteIdx = 5) => {
  const cols = []; let cur = [], w = 0;
  for (const r of rows) {
    const L = _noteWeight(r, rowMm, noteIdx);
    if (w + L > perCol && cur.length) { cols.push(cur); cur = []; w = 0; }
    cur.push(r); w += L;
  }
  if (cur.length) cols.push(cur);
  return cols;
};
const packPages = (rows, perCol = PER_COL, rowMm = ROW_MM) => {
  const cols = packCols(rows, perCol, rowMm); const pages = [];
  for (let i = 0; i < cols.length; i += COLS_PER_PAGE) pages.push(Array.from({ length: COLS_PER_PAGE }, (_, k) => cols[i + k] || []));
  return pages;
};
//  ★ 3.60-01 (검수사 2026-09-24 «160개 이하라면 한장으로 뽑을수도 있을텐데 2장으로 뽑히는것» · SWTD 9014E 선적 152대가 150+2 로 두 장) —
//    끝 장이 조금 넘치면 행 높이를 줄여 한 단에 66줄까지 받는다(행 3.94mm · 글자 9pt 그대로). 장 수가 줄어드는 가장 작은 줄 수를 고른다. 단 높이(줄 수 × 행 높이)는 늘 50 × 5.2mm 그대로.
//  ★ 3.70-02 (검수사 2026-09-30 «ATPR 이번 항차 선적건인데 잘꾸미면 2장 출력이면 될듯 한데 4장 출력 … 포트별 출력에서 63줄로 뽑으면 포트별 1장씩 나올듯한데 … 제가 지정한 60줄 제한 때문인지 아니면 최적화 출력이 될수있게») —
//    상한 60 → 66. ATPR 2644W 선적 372대(CNDLC 187·CNWEI 185)가 상한 60 에서는 포트마다 7·5대가 넘쳐 두 장 → 20/40 재분할 → 4장이었다. 63줄이면 포트마다 한 장(63+63+61 · 62+62+61), «이어서» 도 2장.
//    글자는 9pt 그대로이고 행만 줄며, 장이 줄어들 때만 줄인다(50줄 기본은 그대로). 크로뮴 A4 인쇄 실측 4장 → 2장(tools/smoke_ilistsplit ④).
const PER_COL_MAX = 66;   // 검수사 2026-09-24 «한장으로 뽑을수 있으면 한장으로 뽑는걸 원칙 … 무리하게 한장으로 뽑으면 글자 크기가 작아지니 … 50개 3단 ~ 60개 3단» → 3.70-02 66줄(행 3.94mm, 9pt 그대로)
const packFit = (rows) => {
  let best = null;
  for (let p = PER_COL; p <= PER_COL_MAX; p++) {
    const rowMm = +(PER_COL * ROW_MM / p).toFixed(3);
    const pages = packPages(rows, p, rowMm);
    if (!best || pages.length < best.pages.length) best = { pages, rowMm };
  }
  return best;
};
//  ★ 3.62 (검수사 2026-09-27 «어차피 한포트가 2장 들어가면 보기좋게 나누었으면 좋겠습니다. 한쪽 공백이 심하지 않게») —
//    장을 나눈 조각이 두 장 이상이면 장 수는 packFit 그대로 두고 단마다 줄 수를 가장 적게(고르게) 채운다.
//    187대 두 장이 180 + 7 이 아니라 여섯 단에 32줄 안팎. 50줄 이하는 기본 행 높이 그대로, 그 위는 packFit 과 같은 줄임.
const packBal = (rows) => {
  const f = packFit(rows);
  if (f.pages.length < 2) return f;
  for (let p = 1; p <= PER_COL_MAX; p++) {
    const rowMm = p <= PER_COL ? ROW_MM : +(PER_COL * ROW_MM / p).toFixed(3);
    const pages = packPages(rows, p, rowMm);
    if (pages.length <= f.pages.length) return { pages, rowMm };
  }
  return f;
};

//  ★ 4.87 — 선사별 배치(검수사 2026-11-10 «SKR만 우측에 따로 놓고 좌측하단을 채우겠습니다») —
//    선사마다 **새 단에서 시작**해 선사 경계가 단 경계에 놓이고, 한 선사의 단들은 같은 높이로 채운다(앞 선사 끝 단에 다음 선사가 끼지 않는다). 쪽은 세 단씩 끊는다.
//    행 높이 줄임(50→66줄)은 packFit 과 같은 규칙 — 쪽 수가 가장 적은 줄 수 중 가장 작은 것. 행·막대에 data-car(선사명 URL 부호화)를 달아 쪽 머리줄에 선사를 적는다.
const _carKey = (r) => { const m = /data-car="([^"]*)"/.exec(String(r)); return m ? decodeURIComponent(m[1]) : null; };
const _carTag = (name) => ` data-car="${encodeURIComponent(name)}"`;
const _carBarHtml = (name, cnt) => cnt == null
  ? `<tr class="carbar cont"${_carTag(name)}><td colspan="6">${_esc(name)} · 계속</td></tr>`
  : `<tr class="carbar"${_carTag(name)}><td colspan="4">${_esc(name)}</td><td colspan="2">${cnt}대</td></tr>`;
//  ★ 5.19 — MFN 막대(세관 신고분 뒤 · 선사 막대와 같은 모양). n = 이 조각의 MFN 대수 · before = 그 앞 세관 신고분 대수.
const MFN_BLOCK = 'MFN — 화물 있으나 적하목록 없음';   // 5.19: 선사별 판의 MFN 블록 이름(선사 막대 자리에 선다)
const _mfnBarHtml = (n, before) => `<tr class="carbar mfnbar"><td colspan="4">MFN — 화물 있으나 적하목록 없음${before ? ` (세관 신고 ${before}대 뒤)` : ''}</td><td colspan="2">${n}대</td></tr>`;
//  한 선사(맨 앞이 막대)를 단 상한 p 로 가득 채워 자른 자리 [[시작,끝),…]. 이어지는 단은 머리에 «계속» 막대 한 줄을 먹는다.
const _carGreedy = (R, p, rowMm, tight = false) => {
  const cuts = []; let a = 0, w = 0;
  for (let i = 0; i < R.length; i++) {
    const L = _noteWeight(R[i], rowMm, 5, tight);
    if (i > a && w + L > p) { cuts.push([a, i]); a = i; w = 1; }
    w += L;
  }
  cuts.push([a, R.length]); return cuts;
};
//  ★ 4.87 — 선사별 단 채우기. 검수사 2026-11-10 15:43 «SKR만 우측에 따로 놓고 좌측하단을 채우겠습니다» · 19:39 «첫장 … 65줄로 가고 두번째장 3단중 1째단은 앞장과 같이 …
//    2번째단은 적으면 적은대로 하고 3단은 다른선사이므로 그대로» — 한 선사의 단은 위에서부터 가득 채우고 그 선사의 마지막 단만 짧다. 다음 선사는 새 단에서 시작한다.
//    다만 작은 선사가 여럿인 배(검수사 2026-11-10 20:39 «선사가 많은 선박은 XTPG입니다» — 실 XTPG 548E 양하 118대·선적 157대, 선사 10곳)에서 종이가 흩어지지 않게,
//    **작은 선사(반 단 이하)는 앞 단에 남은 자리에 통째로 들어가면 그 단에 이어 붙인다**(선사 막대가 경계다). 반 단을 넘는 선사는 늘 새 단에서 시작한다 —
//    DXQD 2644E 양하(DWS 234 · SKR 40)·TMPZ 2038E 양하(TJM 306 · EAS 49)는 검수사가 본 모습 그대로다. XTPG 548E 선적은 이어서 판과 같은 한 장(59줄)이 된다.
//    ★ 선사가 여럿이고 **한 장에 다 들어갈 때**는 큰 선사 셋을 세 단 맨 위에 하나씩 놓고, 나머지 작은 선사를 가장 짧은 단 아래에 차례로 붙여 세 단 높이를 맞춘다
//      (검수사 2026-11-10 20:44 «빈공간 활용도가 떨어집니다. 저같으면 많은곳 3곳을 1 2 3 윗쪽에 놓고 적은 선사들로 비율을 맞출듯합니다» — XTPG 548E 선적 157대 선사 10곳).
//      한 선사가 한 단을 넘거나 한 장에 안 들어가면 아래의 차례대로 채우기(검수사가 본 DXQD·TMPZ 모습)로 간다.
const _carBalanced = (blocks, p, rowMm) => {
  const wOf = (rows) => rows.reduce((a, r) => a + _noteWeight(r, rowMm, 5, true), 0);
  const ws = blocks.map((b) => wOf(b.rows));
  if (blocks.length < 2 || ws.some((x) => x > p) || ws.reduce((a, x) => a + x, 0) > p * COLS_PER_PAGE) return null;
  const cols = Array.from({ length: Math.min(COLS_PER_PAGE, blocks.length) }, () => []), h = cols.map(() => 0);
  blocks.forEach((b, i) => {
    let k = i < cols.length ? i : -1;   // 큰 선사부터 단 머리에 하나씩
    if (k < 0) { for (let j = 0; j < cols.length; j++) if (h[j] + ws[i] <= p && (k < 0 || h[j] < h[k])) k = j; }   // 그다음은 들어가는 단 가운데 가장 짧은 단
    if (k < 0) { h[0] = Infinity; return; }
    cols[k].push(...b.rows); h[k] += ws[i];
  });
  return h.some((x) => x === Infinity) ? null : cols;
};
const _carCols = (blocks, p, rowMm) => {
  const bal = _carBalanced(blocks, p, rowMm);
  if (bal) { bal.balanced = true; return bal; }
  const cols = []; let w = 0;   // w = 마지막 단에 찬 높이(줄 수 셈)
  const wOf = (rows) => rows.reduce((a, r) => a + _noteWeight(r, rowMm, 5, true), 0);
  for (const b of blocks) {
    const all = wOf(b.rows), isSmall = all <= p / 2;
    if (cols.length && isSmall && w + all <= p) { cols[cols.length - 1].push(...b.rows); w += all; continue; }
    for (const [a, c] of _carGreedy(b.rows, p, rowMm, true)) {
      const col = b.rows.slice(a, c); if (a > 0) col.unshift(_carBarHtml(b.name, null));
      cols.push(col); w = wOf(col);
    }
  }
  return cols;
};
const packCarrier = (blocks) => {
  let best = null;
  for (let p = PER_COL; p <= PER_COL_MAX; p++) {
    const rowMm = +(PER_COL * ROW_MM / p).toFixed(3);
    const cols = _carCols(blocks, p, rowMm), pages = Math.ceil(cols.length / COLS_PER_PAGE), bal = cols.balanced ? 1 : 0;
    //  쪽 수가 가장 적은 것 → 같으면 세 단 높이를 맞춘 배치 → 같으면 줄을 덜 좁힌 것(작은 p). 쪽 수가 같을 때 차례대로 채우기가 두세 줄짜리 단을 남기는 것을 피한다(2차 독립 감사 — 37·50·2줄).
    if (!best || pages < best.pages || (pages === best.pages && bal > best.bal)) best = { p, rowMm, pages, cols, bal };
  }
  const cols = best.cols;
  const pages = []; for (let i = 0; i < cols.length; i += COLS_PER_PAGE) pages.push(Array.from({ length: COLS_PER_PAGE }, (_, k) => cols[i + k] || []));
  return { pages, rowMm: best.rowMm };
};

//  ★ 3.62 — 검수 리스트 장 나누기(검수사 2026-09-27 «버튼 선택이 좋을꺼 같습니다. 20/40 풀/엠티 포트별 TMPZ처럼 포트가 2개일때» ·
//    «1. 20/40 풀먼저 엠티뒤에 2.풀엠티 20먼저 40뒤에 3포트별 지금과 같은데 포트별로 나눔» · «20/40 적용이 좋을듯 합니다»(포트가 두 장일 때) ·
//    «최대한 기본 크기에서 보기좋게 한장으로 만들되 장수가 추가 되면 지금 처러 자동분리»).
//    조각(piece)마다 새 장에서 시작한다. 조각 안 순서·순번은 inspSortCmp·inspNumber 한 벌 그대로(20/40 은 풀→엠티→특수, 풀/엠티 는 20→40).
//    포트 = 선적 POD · 양하 POL. 한 포트가 두 장 이상이면 그 포트를 20피트·40피트로 한 번 더 나눈다 — 단 장 수가 늘면 나누지 않는다.
const _is20 = (c) => getContainerCategory(c).ti < 2;   // 4.86: 20·20HC 는 20피트 장 · 5.19: MFN 묶음(백의 자리)과 무관하게 단계(ti)로
const _isFullRow = (c) => getContainerCategory(c).fe === 'F';   // 종이 F/E 칸·묶음과 같은 한 벌(F 가 아니면 E)
const _portOfRow = (c, mode) => normPortCode(mode === 'loading' ? c.pod : c.pol);
function inspPieces(sorted, how, mode) {
  const two = (a, b) => [a, b].filter((x) => x[1].length);
  if (how === 'size') return two(['20피트', sorted.filter(_is20)], ['40피트', sorted.filter((c) => !_is20(c))]);
  if (how === 'fe') return two(['풀', sorted.filter(_isFullRow)], ['엠티', sorted.filter((c) => !_isFullRow(c))]);
  if (how === 'port') {
    const g = new Map();
    for (const c of sorted) { const k = _portOfRow(c, mode) || '포트 미상'; if (!g.has(k)) g.set(k, []); g.get(k).push(c); }
    //  대수 많은 포트부터(같으면 이름순) — «포트 미상» 은 늘 맨 뒤(감사 지적).
    const unk = (k) => (k === '포트 미상' ? 1 : 0);
    return [...g.entries()].sort((a, b) => (unk(a[0]) - unk(b[0])) || (b[1].length - a[1].length) || (a[0] < b[0] ? -1 : 1));
  }
  if (how === 'carrier') return [['', inspCarrierSort(sorted)]];   // 4.87: 선사별 — 선사가 바뀌어도 새 장을 시작하지 않고 이어진다(선사는 새 단에서 시작)
  return [['', sorted]];
}
//  5.23-04 — 출력 창 화면 맞춤. 창이 종이(A4) 폭보다 좁으면(폰·작은 팝업) 표 칸이 서로 겹쳐 컨번호·실번호를 못 읽었다(2026-11-25 실측 600px).
//    화면에서만 종이 폭을 지키고 창 폭에 맞게 줄여 보인다 — 인쇄는 원래 크기(@media print zoom 1).
const fitToWindowHtml = (sel, minW) => `<style>@media screen { ${sel} { min-width: ${minW}; } } @media print { ${sel} { zoom: 1 !important; } }</style>`
  + `<script>(function(){function f(){try{var c=document.querySelector('${sel}');if(!c)return;c.style.zoom='';var bs=getComputedStyle(document.body),need=c.scrollWidth,have=document.documentElement.clientWidth-(parseFloat(bs.paddingLeft)||0)-(parseFloat(bs.paddingRight)||0);if(need>have+1)c.style.zoom=(have/need).toFixed(3);}catch(e){console.warn('[출력 창] 화면 맞춤 실패',e);}}window.addEventListener('resize',f);window.addEventListener('load',f);setTimeout(f,0);})();<\/script>`;
const INSP_SPLITS = [['cont', '이어서'], ['size', '20/40'], ['fe', '풀/엠티'], ['carrier', '선사별'], ['port', '포트별']];

//  ★ 4.80 (검수사 2026-11-08 «검수 리스트 중에 맨뒤에 있는 리퍼리스트를 베이순으로 … 셋팅온도 옆에 실제 온도를 입력할수 있게 빈칸» · «별첨 특수화물에서 OT FR을 리퍼리스트를 위에 올리고 특수 화물은 리퍼 리스트 맨아래에 따로 표기»)
//  별첨에 리퍼가 있을 때의 쪽 배치 — 리퍼 구역(두 단, 칸이 넓다)이 위, 그 밖의 특수화물 구역(세 단, 종전 줄 형식)이 아래.
//  한 쪽 안에 두 구역이 같이 앉을 수 있다(높이를 mm 로 센다). 소제목 막대 뒤에는 최소 3줄(남은 줄이 그보다 적으면 그 줄 수)이 같이 앉아야 하고, 못 앉으면 새 쪽으로 넘긴다 — 소제목이 쪽 맨 아래 홀로 남지 않는다.
//  구역의 마지막 덩어리는 단 길이를 고르게 맞춘다(반쪽만 차서 높이를 낭비하지 않게).
const APX_PAGE_MM = 279;   // 쪽 머리줄을 뺀 사용 높이 — A4 289mm(여백 뺀 값) 중 머리줄 7mm·여유 3mm 를 뺀 값(크로뮴 실측)
const APX_ROW_MM = 5.5;    // 실제 그려지는 행 높이 — 행 5.2mm + 괘선(크로뮴 실측 5.46mm). 높이 셈은 이 값으로 한다
const APX_BAR_MM = 6;      // 구역 소제목 막대(위 여백 1mm 포함)
const APX_TH_MM = 4;       // 표 머리줄(table.ilist th 높이)
const APX_MIN_ROWS = 3;
function packAppendix(rfRows, otRows) {
  const pages = []; let cur = null; let left = 0;
  const newPage = () => { cur = []; pages.push(cur); left = APX_PAGE_MM; };
  const place = (kind, rows, ncol, noteIdx) => {
    let i = 0; let first = true;
    while (i < rows.length) {
      const rest = rows.slice(i);
      const need = APX_BAR_MM + APX_TH_MM + Math.min(APX_MIN_ROWS, rest.length) * APX_ROW_MM;
      if (!cur || left < need) newPage();
      const cap = Math.floor((left - APX_BAR_MM - APX_TH_MM) / APX_ROW_MM);
      const total = rest.reduce((a, r) => a + _noteWeight(r, ROW_MM, noteIdx), 0);
      let cols;
      if (total <= cap * ncol) {   // 이 쪽에 남은 줄이 다 들어간다 — 단 길이를 고르게
        let per = Math.max(1, Math.ceil(total / ncol));
        while ((cols = packCols(rest, per, ROW_MM, noteIdx)).length > ncol) per += 0.5;
        i = rows.length;
      } else {
        const all = packCols(rest, cap, ROW_MM, noteIdx);
        cols = all.slice(0, ncol);
        i += cols.reduce((a, c) => a + c.length, 0);
      }
      const used = Math.max(...cols.map((c) => c.reduce((a, r) => a + _noteWeight(r, ROW_MM, noteIdx), 0)));
      cur.push({ kind, cols: Array.from({ length: ncol }, (_, k) => cols[k] || []), cont: !first });
      left -= APX_BAR_MM + APX_TH_MM + used * APX_ROW_MM; first = false;
    }
  };
  place('rf', rfRows, 2, 8);
  if (otRows.length) place('ot', otRows, 3, 5);
  return pages;
}

// 메인: 검수 리스트 HTML 생성

/** 3.31: 배별 선사 별칭을 **입구에서 한 번** 씌워 c.op 에 박아 둔다.
 *  정렬·순번·인쇄·CSV 가 각자 normalizeCarrier 를 부르므로, 여기서 한 벌로 정해 두면
 *  아래 어느 경로로 가도 같은 선사가 나온다(규범 §4-4). normalizeCarrier 는 c.op 가
 *  있으면 그것을 쓰므로 두 번 돌려도 값이 안 바뀐다. */
function withShipOp(containers, voyageInfo) {
  const list = Array.isArray(containers) ? containers : Object.values(containers || {});
  const sp = shipOpMapper(String(voyageInfo?.vsl || '').toUpperCase(), list.map((c) => c && c.op));
  return list.map((c) => {
    const op = sp(normalizeCarrier(c));
    //  ★ 4.87 — 자료에 선사가 없어 컨번호 앞 세 글자로 채운 값(normalizeCarrier 마지막 갈래 · PHRU → «PHR»)은 선사가 아니라 컨 소유자 부호다.
    //    선사별 장 나누기는 그것을 선사로 치지 않는다(_opGuess → «선사 미상»). 실 TMPZ 2030W 선적 — 선사 칸이 빈 240대가 부호 23개로 갈려 «선사 24곳» 이 됐다.
    const _guess = !String((c && c.op) || '').trim() && !(c && c.bl && c.bl.length >= 4 && CARRIER_MAP[String(c.bl).slice(0, 4).toUpperCase()]);
    if (_guess) return { ...c, ...(op && op !== '?' ? { op } : {}), _opGuess: true };
    return (op && op !== '?' && op !== c.op) ? { ...c, op } : c;
  });
}

//  ★ 3.62 (감사 지적): 장 나누기 네 판은 **종이 글자에 넣지 않는다.** 넣으면 컨번호가 문서에 네다섯 번 나와
//    «종이에 몇 번 나오나»를 세는 연막검사(smoke_fix36004·36011·36012)가 깨지고 문서가 6배로 커진다.
//    buildInspectionListDoc 가 {html, splits} 를 내고, openInspectionListPrint 가 창에 installInspectionSplit 로 심는다.
export function generateInspectionListHTML(containers, mode, voyageInfo, shiftingList = []) {
  return buildInspectionListDoc(containers, mode, voyageInfo, shiftingList).html;
}
//  인쇄 창에 장 나누기를 심는다 — 단추(onclick=__pickSplit)가 #sheet1 본문을 그 판으로 바꾼다.
export function installInspectionSplit(w, splits) {
  if (!w || !splits) return;
  w.__ilSplit = splits;
  w.__pickSplit = function (k) {
    const h = w.__ilSplit && w.__ilSplit[k]; if (!h) return;
    const d = w.document; const box = d.getElementById('sheet1'); if (!box) return;
    box.innerHTML = h;
    d.querySelectorAll('.btn-split').forEach((b) => { b.className = 'btn-split' + (b.getAttribute('data-k') === k ? ' on' : ''); });
    try { w.scrollTo(0, 0); } catch (e) { /* 맨 위로 못 올려도 본문은 바뀌었다 */ }
  };
}
export function buildInspectionListDoc(containers, mode, voyageInfo, shiftingList = [], opts = {}) {   // 4.31: opts.appendix === false 면 특수화물 별첨(시트2)을 내지 않는다 — 별첨은 수석 자료(검수사 2026-10-17)
  //  ★ 5.19-01 (검수사 2026-11-22 08:41 «머스크는 리퍼가 다수 입니다. 따로 리퍼 리스트를 만들 필요 없습니다. 리퍼 온도 체크도 하지 않습니다» — 3.72-02 규칙):
  //    opts.noReefer(리퍼 체크 안 하는 배 — utils.isReeferCheckSkipped 한 벌)면 별첨에 리퍼 구역을 만들지 않고, 본문·CSV 비고에 «온도 미신고» 를 적지 않는다(신고된 셋팅 온도는 그대로 적는다).
  const list = opts.noReefer ? withShipOp(containers, voyageInfo).map((c) => ({ ...c, _noRfCheck: true })) : withShipOp(containers, voyageInfo);
  if (list.length === 0) return { html: '<p>컨테이너 없음</p>', splits: null };

  //  ★ 3.60 (검수사 2026-09-24 «규격별로 알파벳순» → «선사를 없애고 규격 f/e 일반/특수알파벳순» → «넘버링은 20풀 따로 20엠티 따로 특수화물 따로 40도 마찬가지»)
  //    정렬·순번은 inspSortCmp·inspNumber 한 벌(CSV 도 같은 것). 선사 칸은 종이에서 뺐다.
  list.sort(inspSortCmp);
  //  3.62: 순번은 조각마다 _rowsOf 가 inspNumber 로 매긴다(종전 c._lineIdx 는 걷어 냄).

  // 시트1: 전체 (페이지당 150대씩 — 좌 75 + 우 75)
  //  3.29: 150 고정으로 자르지 않는다 — 비고가 긴 행이 자리를 더 먹으므로 «줄 수»로 채운다.
  //  3.62: «이어서»(종전 그대로) 외에 20/40·풀/엠티·포트별로 장을 나눈 판을 같이 만든다 — 조립은 아래 renderPageWithHdr 뒤.
  const _marks = opts.submit && opts.marks ? opts.marks : null;   // 4.75: 제출용 — 작업 표기 한 벌(utils.inspectionMarksOf)
  //  4.87: 선사별 — 선사마다 {name, rows:[선사 막대(선사명·대수), …행]}. 순번·경계는 선사 안에서 묶음마다 1부터(막대가 경계 역할이라 선사 첫 줄에는 선을 따로 긋지 않는다).
  const _blocksCar = (l) => {
    const _bk = _carBlockOf;   // 5.19 감사(중1): MFN 은 선사와 따로 맨 뒤 한 블록
    const blocks = [], cnt = {}; for (const c of l) cnt[_bk(c)] = (cnt[_bk(c)] || 0) + 1;
    let b = null, g = null, n = 0;
    for (const c of l) {
      const k = _bk(c), gg = _inspGroup(c); let edge = '';
      if (!b || b.name !== k) { b = { name: k, rows: [_carBarHtml(k, cnt[k])] }; blocks.push(b); g = null; n = 0; }
      else if (gg !== g) edge = Math.floor(gg / 10) !== Math.floor(g / 10) ? 'gb2' : 'gb1';
      if (gg !== g) { g = gg; n = 0; }
      n += 1;
      b.rows.push(renderRow(c, n, { edge, mark: _marks ? _marks.byCn[String(c.cn || '').toUpperCase()] || _marks.byCn[c.cn] : null }).replace(/^<tr /, `<tr${_carTag(k)} `));
    }
    return blocks;
  };
  const _rowsOf = (l) => {
    const no = inspNumber(l), ed = inspEdges(l);
    const rows = l.map((c, i) => renderRow(c, no[i], { edge: ed[i], mark: _marks ? _marks.byCn[String(c.cn || '').toUpperCase()] || _marks.byCn[c.cn] : null }));
    //  ★ 5.19 — MFN 이 시작하는 줄 앞에 막대 한 줄(세관 신고분 N대 뒤에 MFN M대가 이어진다는 표시). 조각(20/40·풀/엠티·포트별)마다 그 조각의 MFN 대수.
    const i0 = l.findIndex((c) => c && c._mfn);
    if (i0 >= 0) rows.splice(i0, 0, _mfnBarHtml(l.length - i0, i0));
    return rows;
  };
  //  4.75: 제출용 머리 아래 한 줄 — 누가 몇 호기에서 몇 대(숫자는 표 안 ✔ 옆 호기 번호). **그 장 묶음(이어서·20/40·풀/엠티·포트별 조각)의 컨만 센다** — 머리줄의 «20피트 102대» 와 같은 범위다.
  //  장당 가용 높이에 19mm 여유가 있어 3mm 한 줄은 장수를 안 늘린다(ATPR 2646E 267대 실측 2장 그대로).
  const _legendOf = (l) => {
    if (!_marks) return '';
    const tm = {};
    for (const c of l) {
      const m = _marks.byCn[String(c.cn || '').toUpperCase()] || _marks.byCn[c.cn];
      if (m && !m.flagOnly) (tm[`${m.no}|${m.name}`] = tm[`${m.no}|${m.name}`] || { no: m.no, name: m.name, count: 0 }).count++;
    }
    const teams = Object.values(tm).sort((x, y) => ((x.no || 99) - (y.no || 99)) || String(x.name).localeCompare(String(y.name), 'ko'));
    if (!teams.length) return '';
    return `<div class="plegend">✔ 검수 표기 · ${teams.map((t) => `${t.no ? t.no + '호기' : '호기 미상'}${t.name && t.no ? ' ' + _esc(t.name) : ''} ${t.count}대`).join(' · ')}${teams.some((t) => t.no) ? ' · ✔ 옆 숫자는 호기' : ''}</div>`;
  };

  // 시트2 대상 필터: 리퍼/FR/OT/TK + X-RAY 대상 일반 화물
  const special = list.filter(c => {
    /* ★ 2.92-01 (검수사 확정 2026-08-31) — *«XRAY, 긴급화물은 특수 화물이 아닙니다.
         거기에 기록할 필요가 없습니다»* — 별첨은 **화물의 성질**이 특수한 것만 모은다
         (리퍼·FR·OT·탱크·위험물·규격초과). X-RAY 는 세관 검사 지정이고 긴급은 처리 순서라
         둘 다 성질이 아니다 — 각자 제 서류(X-RAY 확인서·긴급 안내)가 따로 있다.
       ⚠ 본문(시트1) 표기는 그대로 둔다 — 거기서는 알아야 할 정보다. */
    //  5.19-01: 리퍼 체크 안 하는 배(머스크)는 리퍼만으로는 별첨에 넣지 않는다 — 위험물·FR·OT·탱크·규격초과 표식이 같이 있으면 그대로 특수.
    if (opts.noReefer && getContainerCategory(c).type === 'reefer' && !(c.dg || c.oog || c.fr || c.ot || c.tk)) return false;
    return _isSpecialCargo(c);
  }).sort(_apxCmp);   // 4.86-01: 별첨은 종전 순서(단계 → 규격 → F/E → 컨번호) — 본문의 새 묶음 순서와 무관

  let sheet2Html = (special.length > 0 && opts.appendix !== false) ? 'PENDING' : '';  // 아래에서 헤더 있는 버전으로 생성

  const modeKo = mode === 'discharge' ? '양하' : '선적';
  const vsl = voyageInfo?.vsl || '';
  // V9.57: 항차 표기를 모드별 필드 우선으로 — 양하 인쇄는 voy_d, 선적 인쇄는 voy_l.
  //   한쪽 섹션 삭제 시 info.voy가 남은 쪽으로 재기입되는 수정(HomePage performDelete)과 정합.
  //   종전엔 info.voy(생성 당시 모드의 항차)가 먼저라 양하/선적 항차가 다른 배에서 반대쪽 번호가 찍혔다.
  const voy = (mode === 'discharge'
    ? (voyageInfo?.voy_d || voyageInfo?.voy || voyageInfo?.voy_l)
    : (voyageInfo?.voy_l || voyageInfo?.voy || voyageInfo?.voy_d)) || '';
  // 날짜: 2026.05.11 형식
  const d = new Date();
  const dateStr = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;

  // M5.29: 각 페이지 상단 헤더 (좌: 선박명 / 중: 항차 / 우: 날짜+페이지) — cover page 제거
  // 페이지 헤더 렌더링을 위해 renderPage에 정보 전달 필요 → 메인 함수에서 직접 조립
  const renderPageWithHdr = (pair, pageNum, totalPages, rowMm = ROW_MM, tag = '', legend = '') => {
    const colsOf = Array.isArray(pair[0]) ? pair : [pair.slice(0, PER_COL), pair.slice(PER_COL, PER_COL * 2), pair.slice(PER_COL * 2)];
    const col = (rs) => `<table class="ilist">
      <colgroup><col style="width:7%"><col style="width:31%"><col style="width:25%"><col style="width:14%"><col style="width:5%"><col style="width:18%"></colgroup><thead><tr><th>#</th><th>컨번호</th><th>실번호</th><th>규격</th><th style="font-size:5.5pt">F/E</th><th>비고</th></tr></thead>
      <tbody>${rs.join('')}</tbody>
    </table>`;
    return `<div class="ipage"${rowMm !== ROW_MM ? ` style="--rh:${rowMm}mm"` : ''}>
      <div class="phdr">
        <div class="phdr-l">${vsl}</div>
        <div class="phdr-c">${voy} <span class="modetag">${modeKo}${opts.submit ? ' 제출용' : ''}</span>${tag ? ` <b>${_esc(tag)}</b>` : ''}</div>
        <div class="phdr-r">${dateStr} <b class="ppage">${pageNum} / ${totalPages} 쪽</b></div>
      </div>${legend}
      <div class="icols">
        ${colsOf.map((rs) => `<div class="icol">${col(rs)}</div>`).join('')}
      </div>
    </div>`;
  };

  //  ★ 3.62 — 장 나누기 네 가지. 조각마다 packFit(한 장이면 종전 그대로) · 두 장 이상이면 packBal(고르게). «이어서» 는 종전과 같은 packFit.
  //    쪽 번호는 조각을 넘어 이어 매기고, 나눈 조각은 머리줄에 «20피트 102대» 처럼 이름을 단다.
  const _variants = {};
  for (const [how, label] of INSP_SPLITS) {
    const pieces = inspPieces(list, how, mode);
    const off = how === 'carrier' ? inspCarrierOrder(list).filter((k) => k !== MFN_BLOCK).length < 2 : how !== 'cont' && pieces.length < 2;   // 엠티가 없거나 포트가 하나면 누를 수 없다 · 선사가 하나여도 누를 수 없다
    const packed = [];
    for (const [tag, l] of pieces) {
      if (how === 'carrier') { packed.push({ tag: '', n: l.length, fit: packCarrier(_blocksCar(l)), legend: _legendOf(l), car: l }); continue; }
      const rows = _rowsOf(l);
      const fit = how === 'cont' ? packFit(rows) : packBal(rows);
      if (how === 'port' && fit.pages.length >= 2) {
        const sub = inspPieces(l, 'size', mode).map(([t, x]) => { const r = _rowsOf(x); return { tag: `${tag} ${t}`, n: x.length, fit: packBal(r), legend: _legendOf(x) }; });
        if (sub.length > 1 && sub.reduce((a, q) => a + q.fit.pages.length, 0) <= fit.pages.length) { packed.push(...sub); continue; }
      }
      packed.push({ tag, n: l.length, fit, legend: _legendOf(l) });
    }
    const total = packed.reduce((a, q) => a + q.fit.pages.length, 0);
    let pno = 0;
    //  4.87: 선사별은 쪽 머리줄에 그 쪽에 실린 선사와 선사 전체 대수(«DWS 234대 · SKR 40대»)
    const _carTagOf = (q, pg) => {
      const tot = {}; for (const c of q.car) tot[_carBlockOf(c)] = (tot[_carBlockOf(c)] || 0) + 1;   // 5.19: MFN 블록 키 한 벌
      const seen = []; for (const col of pg) for (const r of col) { const k = /class="carbar/.test(r) ? null : _carKey(r); if (k !== null && !seen.includes(k)) seen.push(k); }
      //  선사가 셋 이상이면 대수 많은 두 곳만 적고 «외 N곳»(셋을 다 적어도 글자 폭에 따라 두 줄로 접혔다 — 2차 독립 감사 «DWS 100대 · SKR 50대 · TJM 7대») — 쪽 머리줄이 한 줄을 넘으면 그만큼 본문이 밀려 종이를 넘는다(실 XTPG 548E 선적 선사 10곳 — 머리줄이 세 줄이 되어 끝 줄이 다음 장으로 넘어갔다). 선사마다의 대수는 단 안의 선사 막대에 있다.
      if (seen.length > 2) return `${[...seen].sort((x, y) => tot[y] - tot[x] || (x < y ? -1 : 1)).slice(0, 2).map((k) => `${k} ${tot[k]}대`).join(' · ')} 외 ${seen.length - 2}곳`;   // 대수 많은 두 곳
      return seen.map((k) => `${k} ${tot[k]}대`).join(' · ');
    };
    const html = packed.map((q) => q.fit.pages.map((rows) => renderPageWithHdr(rows, ++pno, total, q.fit.rowMm, q.car ? _carTagOf(q, rows) : (q.tag ? `${q.tag} ${q.n}대` : ''), q.legend)).join('')).join('');
    _variants[how] = { label, off, counts: packed.map((q) => q.fit.pages.length), html };
  }
  const sheet1Pages = _variants.cont.html;

  // 시트2 페이지도 헤더 포함 (전체 페이지 수는 시트1+시트2 합산하여 표기 가능하나, 별첨이라 별도 카운트)
  if (sheet2Html) {
    //  4.80: 리퍼는 별첨 맨 위 «리퍼 리스트» 구역(베이 순서 · 셋팅 온도 옆 실제 온도 빈칸), 나머지 특수화물은 그 아래 따로. 리퍼가 없으면 종전 그대로.
    const _isRfRow = (c) => getContainerCategory(c).type === 'reefer';
    const _rfList = special.filter(_isRfRow).sort((a, b) => reeferOrderKey(reeferPosOf(a), a.cn).localeCompare(reeferOrderKey(reeferPosOf(b), b.cn)));
    const _otList = special.filter((c) => !_isRfRow(c));
    const _apxTitle = `[별첨] 특수화물 ${special.length}대`;
    if (_rfList.length === 0) {
    //  3.29: 별첨은 **전 행이 특수화물**이라 비고가 길다 — 여기가 넘침이 가장 컸다.
    const _ed2 = _apxEdges(special);   // 3.62: 별첨도 20 → 40 경계선 (4.86-01: 별첨 전용 경계 — 단계가 바뀔 때만)
    const _fit2 = packFit(special.map((c, j) => renderRow(c, j + 1, { noFlag: true, edge: _ed2[j] })));
    const sheet2PagesList = _fit2.pages;   // 2.92-01: 별첨엔 X-RAY·긴급 안 적는다(검수사 «특수 화물이 아닙니다»)
    //  3.60-01: 별첨 제목을 장 머리줄 안에 넣는다 — 장 밖 제목 줄(ititle)만큼 A4 를 넘어 마지막 한 줄이 빈 장으로 밀렸다(ATPR 2643W 실측).
    sheet2Html = '<!--sheet2-->' + sheet2PagesList.map((rows, i) => renderPageWithHdr(rows, i + 1, sheet2PagesList.length, _fit2.rowMm, _apxTitle   /* 3.60-18: 2.92-01 부터 별첨은 특수만(X-RAY·긴급 제외)인데 제목 글자에 X-RAY 가 남아 있었다 */)).join('');
    } else {
      const _rfRows = _rfList.map((c, j) => renderRow(c, j + 1, { noFlag: true, rf: true }));
      const _edO = _apxEdges(_otList);   // 아래 구역은 경계선을 새로 시작한다 (4.86-01: 별첨 전용 경계)
      const _otRows = _otList.map((c, j) => renderRow(c, j + 1, { noFlag: true, edge: _edO[j] }));
      const apxPages = packAppendix(_rfRows, _otRows);
      const _colTbl = (kind, rs) => kind === 'rf'
        ? `<table class="ilist rflist"><colgroup><col style="width:4%"><col style="width:21%"><col style="width:15%"><col style="width:9%"><col style="width:4%"><col style="width:12%"><col style="width:10%"><col style="width:15%"><col style="width:10%"></colgroup><thead><tr><th>#</th><th>컨번호</th><th>실번호</th><th>규격</th><th style="font-size:5.5pt">F/E</th><th>위치</th><th style="font-size:6pt">셋팅온도</th><th style="font-size:6pt">실제온도</th><th>비고</th></tr></thead><tbody>${rs.join('')}</tbody></table>`
        : `<table class="ilist"><colgroup><col style="width:7%"><col style="width:31%"><col style="width:25%"><col style="width:14%"><col style="width:5%"><col style="width:18%"></colgroup><thead><tr><th>#</th><th>컨번호</th><th>실번호</th><th>규격</th><th style="font-size:5.5pt">F/E</th><th>비고</th></tr></thead><tbody>${rs.join('')}</tbody></table>`;
      sheet2Html = '<!--sheet2-->' + apxPages.map((blocks, pi) => `<div class="ipage">
      <div class="phdr">
        <div class="phdr-l">${vsl}</div>
        <div class="phdr-c">${voy} <span class="modetag">${modeKo}</span> <b>${_esc(_apxTitle)}</b></div>
        <div class="phdr-r">${dateStr} <b class="ppage">${pi + 1} / ${apxPages.length} 쪽</b></div>
      </div>${blocks.map((b) => `<div class="apxbar">${b.kind === 'rf'
        ? `리퍼 리스트 ${_rfList.length}대${b.cont ? ' (이어서)' : ''} — 베이 순서 · 실제 온도는 손으로 적습니다`
        : `그 밖의 특수화물 ${_otList.length}대${b.cont ? ' (이어서)' : ''} — FR·OT·탱크·위험물·규격초과`}</div>
      <div class="icols">${b.cols.slice(0, b.kind === 'rf' ? 2 : 3).map((rs) => `<div class="icol">${_colTbl(b.kind, rs)}</div>`).join('')}</div>`).join('')}
    </div>`).join('');
    }
  }

  // [별첨2] 시프팅(재적부) — **평택 작업에 방해가 되어 옮기는 화물**, 양하·선적 공통.
  //   1.76-05: 구 문구 «통과화물 위치 이동» 폐기 — 정의는 «통과화물이냐»가 아니라 «방해가 되느냐»다
  //   (검수사 확정 2026-08-15, 정본 ★앱_통합지침서.md §5-1B). 좌표만 달라진 통과화물은 서류 차이다.
  let shiftHtml = '';
  if (Array.isArray(shiftingList) && shiftingList.length > 0) {
    //  3.65: 검수사 «시프팅 리스트에서 양하/선적/실제위치(컨별 선적완료시 마다 추가)» — 종이에도 같은 세 칸(인쇄 시점까지 실린 것).
    //    자리 글자는 fmtShiftPos 한 벌(종전엔 7자리 날것 0180786 이 찍혔다).
    const rows = shiftingList.map((c, i) => `<tr>
      <td>${i + 1}</td><td class="cn">${c.cn || ''}</td><td>${isoShown(c.iso) || ''}</td><td>${c.pod || ''}</td>
      <td class="cn">${fmtShiftPos(c.from)}</td><td class="cn">${c.keep ? `예보(본선 잔류 ${c.keep.pod || ''})` : c.same ? '제자리' : fmtShiftPos(c.to)}</td><td class="cn">${c.act ? `${fmtShiftAct(c)} ${fmtShiftTime(c.actAt)}` : ''}</td><td></td></tr>`).join('');
    const _keepN = shiftingList.filter((c) => c && c.keep).length;   // 4.48: 선사 지시 본선 잔류 예보(확정 아님)
    shiftHtml = `<div class="ititle">[별첨2] ◆ 시프팅(재적부) ${shiftingList.length}대${_keepN ? `(예보 ${_keepN} — 선사 지시 본선 잔류, 확정 아님)` : ''} — 평택 작업에 걸려 옮기는 화물 (양하·선적 공통, 1대=크레인 2모브)</div>
      <div class="ipage"><table class="ilist" style="max-width:140mm;margin:0 auto;">
      <!--  ★ 3.45 — 이 표엔 colgroup 이 없어, table-layout:fixed 아래서 7칸이 **균등분할**돼
            컨테이너번호 칸이 30mm→17mm 로 줄었다(재감사 실측). 3.44 의 내용폭 비율을 그대로 적어 둔다. -->
      <colgroup><col style="width:5%"><col style="width:19%"><col style="width:8%"><col style="width:10%"><col style="width:15%"><col style="width:15%"><col style="width:22%"><col style="width:6%"></colgroup>
      <tr><th>No</th><th>컨테이너</th><th>규격</th><th>POD</th><th>양하 위치</th><th>선적 위치</th><th>실제 위치</th><th>확인</th></tr>
      ${rows}</table></div>`;
  }

  const _html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<title>검수 리스트 ${modeKo} - ${vsl} ${voy}</title>
<style>
@page { size: A4 portrait; margin: 0.4cm 0.7cm; }   /* 3.69-03: 좌우 7mm — 4mm 는 프린터가 표 바깥 세로줄을 못 찍었다(검수사 2026-09-29 «좌우 세로줄 부분이 안보였고»). 위아래·장당 줄 수는 그대로 */
body { font-family: 'Malgun Gothic', sans-serif; margin: 0; padding: 0; color: #000; font-size: 9pt; }
.actions { position: sticky; top: 0; background: #1e293b; padding: 8px; display: flex; flex-wrap: wrap; gap: 8px; z-index: 100; box-shadow: 0 2px 6px rgba(0,0,0,0.3); }
/* 3.62: 장 나누기 단추 줄 — 인쇄에는 안 나간다(.actions 가 통째로 숨음) */
.splitrow { flex-basis: 100%; display: flex; gap: 6px; align-items: center; }
.splitrow .lab { color: #cbd5e1; font-size: 12px; white-space: nowrap; }
.actions button.btn-split { flex: 1; padding: 6px 2px; font-size: 13px; background: #334155; color: #e2e8f0; line-height: 1.25; }
.actions button.btn-split small { display: block; font-size: 11px; font-weight: normal; opacity: .85; }
.actions button.btn-split.on { background: #0369a1; color: #fff; }
.actions button.btn-split:disabled { opacity: .35; cursor: not-allowed; }
.actions button { flex: 1; padding: 10px; font-size: 14px; font-weight: bold; border: none; border-radius: 6px; cursor: pointer; }
.btn-print { background: #0369a1; color: white; }
.btn-print:hover { background: #075985; }
.btn-excel { background: #15803d; color: white; }
.btn-excel:hover { background: #166534; }
.btn-close { background: #475569; color: white; }
.btn-close:hover { background: #334155; }
.content { padding: 4mm; }
/* M5.30: 페이지 헤더 컴팩트화 — 75행 보장 위해 padding 최소화 */
.phdr { display: flex; align-items: center; padding: 0.5mm 2mm; border-bottom: 1pt solid #333; margin-bottom: 1mm; font-size: 8.5pt; }
.phdr-l { flex: 1; font-weight: bold; font-size: 10pt; text-align: left; }
.phdr-c { flex: 1; font-weight: bold; font-size: 9pt; text-align: center; }
.phdr-r { flex: 1; text-align: right; font-size: 8pt; color: #555; }
.phdr-r .ppage { color: #000; font-size: 9pt; line-height: 1; margin-left: 2mm; }   /* 4.87: 쪽수는 날짜와 떼어 검게 — «그냥 날짜로 보였습니다»(검수사 2026-11-10) */
${opts.submit ? '.plegend { font-size: 7pt; padding: 0 2mm 0.6mm; color: #222; }   /* 4.75: 제출용 머리 아래 범례 */\n' : ''}.modetag { background: #fde68a; padding: 0px 5px; border-radius: 2px; font-size: 7.5pt; margin-left: 3px; }
.ititle { font-weight: bold; text-align: center; padding: 4px 0; font-size: 10pt; page-break-before: always; }
.ipage { page-break-after: always; }
.ipage:last-child { page-break-after: auto; }
#sheet1.more > .ipage:last-child { page-break-after: always; }   /* 3.62: 본문을 #sheet1 로 감쌌다 — 뒤에 별첨이 있으면 본문 끝 장도 넘긴다 */
.icols { display: flex; gap: 1.5mm; }
.icol { flex: 1; min-width: 0; }
/* M5.30: 행 컴팩트 — 75행/단 보장 (이전 7.5pt + 1px padding으로 72행만 들어감) */
table.ilist { width: 100%; border-collapse: collapse; font-size: 9pt; table-layout: fixed; }   /* 3.45: fixed 라야 colgroup 폭이 실제로 먹는다 */
table.ilist th, table.ilist td { border: 0.5pt solid #333; padding: 0 1px; text-align: center; line-height: 1.0; height: var(--rh, 5.2mm); }
/* 3.62: 묶음 경계선 — 단계(20·20HC·40·40HC·45HC)가 바뀌면 두 줄, 풀→엠티·일반→특수는 굵은 줄(inspEdges) */
/* 4.87: 선사별 — 선사가 시작하는 단 머리의 막대(선사명 왼쪽 · 대수 오른쪽)와 이어지는 단 머리의 «계속» 막대. 위아래 굵은 줄로 경계를 분명히 하고, 칸 높이는 행 높이와 같다 */
table.ilist tr.carbar td { background: #cfcfcf; font-weight: bold; font-size: 9pt; text-align: left; padding: 0 2mm; border-top: 1.5pt solid #000; border-bottom: 1.5pt solid #000; height: calc(var(--rh, 5.2mm) - 0.7mm); }
table.ilist tr.carbar td + td { text-align: right; }
table.ilist tr.carbar.cont td { background: #ececec; font-weight: normal; font-size: 8pt; }
table.ilist tr.gb1 td { border-top: 1.5pt solid #000; height: calc(var(--rh, 5.2mm) - 0.353mm); }   /* 두꺼워진 1pt 만큼 칸을 줄여 행 높이는 그대로 */
table.ilist tr.gb2 td { border-top: 2.5pt double #000; height: calc(var(--rh, 5.2mm) - 0.706mm); }   /* 두꺼워진 2pt 만큼 */
/* 4.80: 별첨 리퍼 구역 — 소제목 막대와 위치·셋팅·실제 온도 칸(실제 온도는 펜으로 적는 빈 박스) */
.apxbar { height: 5mm; line-height: 5mm; margin-top: 1mm; font-size: 8.5pt; font-weight: bold; border-bottom: 0.5pt solid #333; overflow: hidden; white-space: nowrap; }
table.rflist td.pos { font-family: monospace; font-size: 6.5pt; letter-spacing: -0.5px; white-space: nowrap; }
table.rflist td.set { font-family: monospace; font-size: 8pt; letter-spacing: -0.3px; }
table.rflist td.act { background: #fff; }
table.ilist th { background: #ddd; font-size: 7pt; font-weight: bold; height: 4mm; white-space: nowrap; letter-spacing: -0.3px; }
table.ilist td.no { font-size: 6.5pt; letter-spacing: -0.4px; }   /* 3.60: 순번이 세 자리(100~)가 되어도 칸 안에 */
table.ilist td.cn { font-family: monospace; font-size: 9pt; letter-spacing: -0.7px; }   /* 3.69-03: 좌우 여백 7mm 로 칸이 3% 좁아져 11자가 오른쪽 괘선에 닿았다(2차 감사) — 자간만 0.2px 좁혀 옛 틈(약 2px)을 되찾는다 */
/*  ★ 3.45 — 비고가 겹칠 때(검수사 2026-09-14 «DG와 중복이 될경우 동적 축소로 둘다 표기 되어야 합니다»).
    표식이 늘수록 글자만 줄여 **한 줄에 둘 다** 남긴다 — 줄바꿈이나 잘림으로 하나를 잃지 않는다. */
/*  ★ 3.45 — 비고는 **잘리지 않는다**(검수사 «DG와 중복이 될경우 동적 축소로 둘다 표기 되어야 합니다»).
    ⚠ nowrap+overflow:hidden 은 글자폭 모델이 조금만 낙관해도 뒤를 **조용히 지운다** —
      재감사 크로뮴 실측에서 OOG 실치수 6건이 m2 칸에서 15~24px 잘렸다. 그래서 숨기지 않고 줄을 바꾼다.
      등급(m2~m5)은 «한 줄에 담으려는 노력» 이고, 못 담으면 줄이 늘 뿐 한 글자도 안 잃는다. */
table.ilist td.memo { white-space: normal; overflow-wrap: anywhere; text-align: center; padding: 0 1.5px; font-size: 7pt; }   /* 3.60-02: 검수사 «모든 출력 양식중에 셀안에 있는것은 중앙정렬 … 특히 리스트중에 비고란이 좌측으로 치우쳐» */
table.ilist td.memo.m2 { font-size: 6pt; letter-spacing: -0.2px; }   /* 3.45: 바닥은 6pt — 더 줄이지 않고 줄을 바꾼다 */
/*  ★ 3.53-10 — 실번호도 잘리지 않는다. 10자 넘으면 6pt(바닥). 줄은 안 바꾼다(장당 줄수가 깨진다) — 15자까지 칸 안, 그보다 길면 숨기지 않고 옆 칸 위로 보인다(실측 최대 14자·보관 17자 1건). */
table.ilist td.sl { white-space: nowrap; letter-spacing: -0.2px; }   /* 줄을 바꾸면 장당 줄수(고정)가 깨져 A4 를 넘친다 — 칸을 넓히고(16→18%, 컨번호 19→17%) 글자를 줄인다 */
table.ilist td.sl.s1 { font-size: 7.5pt; letter-spacing: -0.4px; }
table.ilist td.sl.s2 { font-size: 6pt; letter-spacing: -0.4px; }
table.ilist td.sl.s3 { font-size: 6pt; letter-spacing: -0.4px; white-space: normal; word-break: break-all; }   /* 3.60: 14자 이상(SINOKOR01152612) — 6pt 아래로는 안 줄인다(X-RAY 확인서 규칙). 세 단은 줄 높이 5.2mm 에 6pt 두 줄이 들어가 줄을 바꿔도 행이 안 늘어난다 */
@media print {
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .actions { display: none; }
  .content { padding: 0; }
}
</style>
</head><body>
<div class="actions no-print">
  <button class="btn-print" onclick="window.print()">🖨 인쇄 / PDF 저장</button>
  <button class="btn-excel" onclick="window.__exportExcel()">📊 엑셀 다운로드</button>
  <button class="btn-close" onclick="window.close()">닫기</button>
  <div class="splitrow"><span class="lab">장 나누기</span>${INSP_SPLITS.map(([k]) => { const v = _variants[k]; return `<button type="button" class="btn-split${k === 'cont' ? ' on' : ''}" data-k="${k}" onclick="window.__pickSplit &amp;&amp; window.__pickSplit('${k}')"${v.off ? ' disabled' : ''}>${v.label}<small>${v.off ? '해당 없음' : v.counts.join('+') + '장'}</small></button>`; }).join('')}</div>
</div>
<div class="content">
<div id="sheet1"${(sheet2Html || shiftHtml) ? ' class="more"' : ''}>
${sheet1Pages}
</div>
${sheet2Html}
${shiftHtml}
</div>
${fitToWindowHtml('.content', '200mm')}
</body></html>`;
  //  «이어서» 는 이미 본문에 있으나 되돌아올 때 쓰려고 같이 둔다. 누를 수 없는 판은 null.
  return { html: _html, splits: Object.fromEntries(INSP_SPLITS.map(([k]) => [k, _variants[k].off ? null : _variants[k].html])) };
}

// 새 창에서 인쇄 가능한 HTML 열기
// TallyOne 2.07 (검수사 확정 2026-08-21 «선박별로 만들어 놨다가 요청시 제출할수 있게»):
//   본선(선장)이 마감 무렵 «Please provide the VGM list for {항차} KRPTK» 로 요구하는
//   평택 선적분 VGM(검증총중량) 리스트 — 실사례: SWSP SAWASDEE SPICA 2608S.
//   컨별 무게(wt — EDI/선사리스트 신고값, kg)로 영문 제출용 표를 만든다. 무게 없는 컨은 공란+경고.
export function generateVgmListHTML(containers, voyageInfo) {
  const vsl = String(voyageInfo?.vsl || '').toUpperCase();
  const voy = voyageInfo?.voy_l || voyageInfo?.voy || '';
  const today = ymdKST();   // 4.88: 한국(KST) 날짜 — UTC 로 자르면 KST 00:00~08:59 에 어제 날짜가 찍혔다
  const rows = [...containers].sort((a, b) => String(a.cn).localeCompare(String(b.cn)));
  let total = 0, missing = 0;
  const trs = rows.map((c, i) => {
    const w = parseInt(c.wt, 10);
    const ok = Number.isFinite(w) && w > 0;
    if (ok) total += w; else missing++;
    return `<tr><td>${i + 1}</td><td class="mono">${c.cn || ''}</td><td>${isoToLabel(c.iso) || c.iso || ''}</td>` +
      `<td>${c.fe || ''}</td><td class="num">${ok ? w.toLocaleString() : '<span class="warn">—</span>'}</td></tr>`;
  }).join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>VGM LIST ${vsl} ${voy}</title><style>
    body{font-family:'Malgun Gothic',sans-serif;font-size:11px;margin:24px;color:#111}
    h1{font-size:16px;margin:0 0 2px} .sub{color:#555;margin-bottom:12px}
    table{border-collapse:collapse;width:100%} th,td{border:1px solid #999;padding:3px 6px;text-align:center}
    th{background:#eee} .mono{font-family:Consolas,monospace} .num{text-align:center}
    .warn{color:#b91c1c;font-weight:bold} tfoot td{font-weight:bold;background:#f5f5f5}
    @media print{body{margin:8mm}}
  </style></head><body>
    <h1>VGM LIST — M/V ${vsl} VOY ${voy}</h1>
    <div class="sub">POL: KRPTK (PYEONGTAEK) · DATE: ${today} · TOTAL ${rows.length} UNITS` +
    (missing ? ` · <span class="warn">⚠ ${missing} unit(s) without VGM</span>` : '') + `</div>
    <table><thead><tr><th>NO</th><th>CONTAINER NO</th><th>TYPE</th><th>F/E</th><th>VGM (KG)</th></tr></thead>
    <tbody>${trs}</tbody>
    <tfoot><tr><td colspan="4">TOTAL ${rows.length} UNITS</td><td class="num">${total.toLocaleString()} KG</td></tr></tfoot>
    </table></body></html>`;
}
/** X-RAY 세관봉인 확인서 HTML — 2.26-02.
 *
 *  ⚠ **인쇄는 별도 문서로 연다.** 2.26 은 앱 화면 안에 `.xr-print` 를 두고
 *    `@media print { body > *:not(.xr-print){display:none} }` 로 가렸는데,
 *    그 블록은 body 직계가 아니라 React 트리(`#root`) 안이라 **부모가 숨으면 같이 숨는다.**
 *    미리보기가 통째로 **검은 화면**으로 나왔다(검수사 실측 2026-08-24).
 *    ★ 이 사고는 저장소에 이미 있었다 — planedit V9.12 «인쇄 백지 — CARGO_V2_CSS 의
 *      `body>*:not(.cpv2-overlay)` 규칙이 #root 를 숨기던 문제». 같은 함정을 새로 짜서 또 밟았다.
 *    ⇒ 검수 리스트·VGM 과 **같은 벌**을 쓴다 — 문자열로 문서를 만들어 새 창에 쓴다. 앱 CSS 와 안 싸운다.
 *
 *  머리 여섯 칸은 **기존 출력물 그대로다**(검수사 «출력물이 기존자료에서 빠진게 없어야 합니다»).
 *  값이 없는 칸은 손글씨용 밑줄로 — 백지로 뽑아 현장에서 적는 쓰임을 위해서다. */
export function generateXrayListHTML(rows, head = {}, perPage = 20) {
  const esc = _esc;   // 3.45: 이스케이프 규칙은 모듈 한 곳(_esc)에 있다 — 종전 지역 정의는 그 진부분집합이었다
  const n = Math.max(1, Math.ceil(rows.length / perPage));
  const per = Math.ceil(rows.length / n) || 1;          // 균등 분할 — 40대는 20+20
  //  ★ 폰트 자동조절 — 시안 표 그대로(10대 9.5pt/pad8 · 20대 8pt/pad5).
  //    시안의 «30대 6.5pt · 40대+ 6pt» 구간은 **쓰지 않는다** — 검수사 확정
  //    *«최소 크기가 넘어가면 2장이 되면 됩니다»* 로, 6pt 는 선내 조명에 장갑 낀 손으로 못 읽는다.
  //    한 장에 20대까지만 담으므로 여기 오는 `per` 는 언제나 20 이하다.
  //    ⚠ **장당 대수로 정한다** — 전체 대수로 하면 21대(11+10)에서 장마다 글씨가 달라진다.
  const cfg = per <= 10 ? { f: 9.5, p: 8 } : { f: 8, p: 5 };
  const pages = Array.from({ length: n }, (_, i) => rows.slice(i * per, (i + 1) * per));
  const BLANK = '<span class="bl"></span>';
  const body = pages.map((pg, pi) => `
    <div class="pg">
      <div class="ti"><b>${esc(head.name || '')} XRAY리스트</b><span class="pn">${
        esc(head.sub || '')}${head.sub && n > 1 ? ' · ' : ''}${n > 1 ? `${pi + 1} / ${n} 장` : ''}</span></div>
      <table class="hd">
        <tr><th>항차/항공편명</th><td>${esc(head.voy)}</td><th>운항선사</th><td colspan="3">${esc(head.carrier)}</td></tr>
        <tr><th>입항일자</th><td>${esc(head.eta)}</td><th>양륙항</th><td colspan="3">${esc(head.pod)}</td></tr>
        <tr><th>선박명</th><td>${esc(head.name)}</td><th>선박 호출부호</th><td>${esc(head.callsign)}</td><th>MRN</th><td>${esc(head.mrn) || '&nbsp;'}</td></tr>
      </table>
      <table class="ls">
        <thead><tr>
          <th class="w4">No.</th><th class="w15">컨테이너번호</th><th class="w13">선사SEAL NO</th>
          <th class="w12">화물구분</th><th class="w8">규격</th><th class="w12">선내위치</th>
          <th class="w20">부착 세관봉인번호</th><th class="w16">봉인자</th>
        </tr></thead>
        <tbody>${pg.map((r, i) => `<tr>
          <td>${pi * per + i + 1}</td><td class="b">${esc(r.cn)}</td><td>${esc(r.seal)}</td>
          <td>${esc(r.kind)}</td><td>${esc(r.iso)}</td><td>${esc(r.pos)}</td>
          <td>${r.cSeal ? esc(r.cSeal) : BLANK}</td><td>${r.sealer ? esc(r.sealer) : BLANK}</td>
        </tr>`).join('')}</tbody>
      </table>
      <div class="ft">GREEN MARINE CO., LTD.</div>
    </div>`).join('');
  return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8">
<title>${esc(head.name || '')} XRAY리스트</title><style>
/*  여백은 시안 기준 그대로 — 좌우 1.8cm · 상 1.9cm · 하 1cm (검수사 TXT·시안 @page 일치) */
@page { size: A4 landscape; margin-top:1.9cm; margin-left:1.8cm; margin-right:1.8cm; margin-bottom:1cm; }
body { font-family:'Malgun Gothic',sans-serif; margin:0; padding:12px; color:#000; background:#fff; font-size:${cfg.f}pt; }
/*  검수사 확정 2026-08-24 — 회사명은 **용지 맨 아래**에 붙어야 한다. 표 바로 밑에 두면
    행 수에 따라 위아래로 움직여 서류마다 자리가 달라진다(2대짜리와 20대짜리가 다르게 나온다).
    ⇒ 쪽마다 내용 높이를 확보하고 바닥글을 아래로 밀어붙인다.
      A4 가로 높이 21cm − 상 1.9cm − 하 1cm = **18.1cm** 가 한 쪽의 내용 높이다.
      세로 flex 에서 margin-top:auto 가 남는 공간을 전부 위로 밀어 바닥에 붙인다. */
.pg { page-break-after: always; min-height: 18.1cm; display: flex; flex-direction: column; }
.pg:last-child { page-break-after: auto; }
.ti { font-size:13pt; margin-bottom:5px; display:flex; justify-content:space-between; align-items:flex-end; }
.pn { font-size:8pt; font-weight:400; }
table { width:100%; border-collapse:collapse; }
/*  검수사 확정 2026-08-24 — 머리표에 MRN 이 너무 작아 보인다. 리스트와 같은 폭으로 늘려 놓으니
    여섯 칸이 균등하게 쪼개져 MRN 값칸이 눌렸다. 기존 샘플은 머리표가 리스트보다 좁다.
    ⇒ 폭을 줄이고 table-layout:auto 로 내용에 맞게 잡는다. 라벨은 줄바꿈 금지.
    ⚠ 이 주석은 템플릿 문자열 안이다 — 백틱을 쓰면 문자열이 끊긴다(지침서 2026-08-13 실측). */
.hd { width:64%; margin-bottom:6px; table-layout:auto; }
.hd th { white-space:nowrap; padding-left:8px; padding-right:8px; }
.hd td { white-space:nowrap; padding-left:10px; padding-right:10px; }
th,td { border:1px solid #333; padding:${cfg.p}px 3px; text-align:center; }
th { background:#eee; font-weight:700; }
/*  검수사 확정 2026-08-24: **출력양식은 전부 중앙정렬.** 머리 표 값칸도 예외 없다. */
.b { font-weight:700; }
.bl { display:block; min-height:13px; border-bottom:1px solid #999; }
/*  검수사 지시 2026-08-24 — 출력물 좌측 하단의 about:blank 자리를 회사명으로.
    ⚠ about:blank 은 **브라우저가 찍는 그 탭의 주소**다(내용이 아니라 주소). 새 창을 빈 주소로 열어
      문서를 써 넣는 방식이라 주소가 없고, 그래서 브라우저가 그렇게 적는다. 그 자리는 페이지에서 못 바꾼다.
    ⇒ 우리 바닥글을 쪽마다 직접 찍는다. 브라우저 머리글·바닥글은 인쇄 설정에서 끄면 사라진다. */
.ft { margin-top:auto; padding-top:6px; text-align:center; font-size:7pt; letter-spacing:0.06em; color:#333; }
.w4{width:4%}.w8{width:8%}.w12{width:12%}.w13{width:13%}.w15{width:15%}.w16{width:16%}.w20{width:20%}
/*  검수사 확정 2026-08-24 — 출력은 PDF 가 기본이지만 인쇄도 되고 엑셀로도 받아져야 한다.
    검수 리스트·VGM 과 같은 벌이다 — 새 창 위에 버튼을 두고, 인쇄할 때만 숨긴다. */
.actions { position:sticky; top:0; background:#1e293b; padding:8px; display:flex; gap:8px; z-index:100; margin:-12px -12px 10px; }
.actions button { flex:1; padding:10px; font-size:13px; font-weight:700; border:none; border-radius:6px; cursor:pointer; color:#fff; }
.btn-print { background:#0369a1; } .btn-excel { background:#15803d; } .btn-close { background:#475569; }
@media print { .no-print { display:none !important; }
  body { -webkit-print-color-adjust:exact; print-color-adjust:exact; padding:0; } }
</style></head><body>
<div class="actions no-print">
  <button class="btn-print" onclick="window.print()">PDF 저장 / 인쇄</button>
  <button class="btn-excel" onclick="window.__exportXrayXlsx &amp;&amp; window.__exportXrayXlsx()">📊 엑셀 받기</button>
  <button class="btn-close" onclick="window.close()">닫기</button>
</div><div class="fitwrap">${body}</div>${fitToWindowHtml('.fitwrap', '261mm')}</body></html>`;
}

export function openXrayListPrint(rows, head, perPage = 20) {
  const w = window.open('', '_blank', 'width=1200,height=900');
  if (!w) { alert('팝업 차단을 해제해주세요'); return; }
  w.document.write(generateXrayListHTML(rows, head, perPage));
  w.document.close();
  logOutput('X-RAY 리스트', { voyageKey: head.voyageKey, mode: 'discharge' });
  /*  ★ 2.41 — **진짜 엑셀(.xlsx)** 로 내보낸다.
      검수사 확정 *«진짜 엑셀로 받아져야 합니다. 양식이 중요 하니까요»* · *«폰트는 굴림체 10입니다»*
      종전 CSV 는 글자만 담는 텍스트라 폰트도 서식도 못 실었다 — 이름만 「엑셀」이었다.
      ⚠ 열 구성은 인쇄물과 **다르다**(검수사 실물 샘플 기준). tallyExcel.generateXrayExcel 주석 참조.
      ⚠ exceljs 는 1MB 라 **누를 때만** 동적 import 한다(마감 텔리와 같은 방식). */
  w.__exportXrayXlsx = async function () {
    try {
      const { generateXrayExcel } = await import('./tallyExcel.js');
      await generateXrayExcel(rows, head);
      logOutput('X-RAY 리스트', { voyageKey: head.voyageKey, mode: 'discharge' }, '엑셀');
    } catch (e) {
      //  조용히 실패하지 않는다(3금지 ③) — 눌렀는데 아무 일도 안 나면 검수사는 앱을 의심한다.
      try { w.alert('엑셀을 만들지 못했습니다 — ' + (e && e.message ? e.message : e)); }
      catch (e2) { alert('엑셀을 만들지 못했습니다 — ' + (e && e.message ? e.message : e)); }
    }
  };
}

export function openVgmListPrint(containers, voyageInfo, voyageKey) {
  const w = window.open('', '_blank', 'width=900,height=1200');
  if (!w) { alert('팝업 차단을 해제해주세요'); return; }
  w.document.write(generateVgmListHTML(containers, voyageInfo));
  w.document.close();
  logOutput('VGM 리스트', { voyageKey, mode: 'loading' });
}

export function openInspectionListPrint(containers, mode, voyageInfo, shiftingList = [], opts = {}) {
  containers = withShipOp(containers, voyageInfo);   // 3.31: CSV 도 화면과 같은 선사로
  const { html, splits } = buildInspectionListDoc(containers, mode, voyageInfo, shiftingList, opts);   // 3.62: 장 나누기 판은 창에 따로 심는다
  const w = window.open('', '_blank', 'width=900,height=1200');
  if (!w) {
    alert('팝업 차단을 해제해주세요');
    return;
  }
  w.document.write(html);
  w.document.close();
  const outName = opts.submit ? '검수 리스트 (제출용)' : '검수 리스트';
  logOutput(outName, { voyageKey: opts.voyageKey, mode });
  installInspectionSplit(w, splits);   // 3.62: 인쇄 창 위 장 나누기 단추
  // M6.71: 엑셀 export 함수 새 창에 주입
  const sortedConts = [...containers].sort(inspSortCmp);   // 3.60: 종이와 같은 순서(종전 비교식은 객체끼리 빼서 NaN — 사실상 정렬이 안 됐다)
  const vsl = voyageInfo?.vsl || voyageInfo?.vslFull || 'VESSEL';
  // V9.57: CSV 파일명 항차도 모드별 필드 우선(위 generateInspectionListHTML과 동일 기준)
  const voy = (mode === 'discharge'
    ? (voyageInfo?.voy_d || voyageInfo?.voy || voyageInfo?.voy_l)
    : (voyageInfo?.voy_l || voyageInfo?.voy || voyageInfo?.voy_d)) || '';
  const modeKo = mode === 'discharge' ? '양하' : '선적';
  const dateStr = ymdKST();   // 4.88: 한국(KST) 날짜 — UTC 로 자르면 KST 00:00~08:59 에 어제 날짜가 찍혔다
  w.__inspectionData = { containers: sortedConts, vsl, voy, modeKo, dateStr, marks: opts.submit && opts.marks ? opts.marks : null };   // 4.75: 제출용이면 CSV 에도 같은 표기
  w.__exportExcel = function() {
    const d = w.__inspectionData;
    // 엑셀 호환 양식 — CSV (UTF-8 BOM + 한글 헤더)
    let csv = '\uFEFF';
    csv += d.marks ? '순번,컨테이너번호,실번호,규격,F/E,선사,검수(호기 이름),비고\n' : '순번,컨테이너번호,실번호,규격,F/E,선사,비고\n';   // 4.75: 제출용은 «검수» 열이 하나 더
    const _no = inspNumber(d.containers);   // 3.60: 종이와 같은 묶음별 순번
    d.containers.forEach((c, i) => {
      const cn = (c.cn || '').replace(/,/g, '');
      const seal = String(inspectionSealOf(c) || c.seal || '').replace(/,/g, '');   // 4.25-02: 종이와 같은 실번호 칸 한 벌(엠티는 엠티실)   // TallyOne 2.00: 실번호 필드는 sl — seal 만 봐서 CSV 실번호가 늘 비었다
      //  ★ 3.45 — 종이와 같은 규격·F/E 를 쓴다. 종전엔 규격이 iso 날것(4510)이고
//    F/E 기본값이 종이(E)와 반대(F)여서 같은 배를 종이와 엑셀이 다르게 적었다.
      const iso = _specOf(c).replace(/,/g, '');
      const fe = (c.fe || '').toUpperCase() === 'F' ? 'F' : 'E';
      const op = normalizeCarrier(c);
      const cat = getContainerCategory(c);
      const memo = [];
      if (c.dg) memo.push(`${(c.dgc || c.un) ? [c.dgc, c.un].filter(Boolean).join('/') : 'DG'}${c.pg ? ' PG' + c.pg : ''}`);   // TallyOne 2.00-03: «9/3480» 형식(클래스/UN만)
      const _t = (c.tmp != null && String(c.tmp).trim() !== '') ? c.tmp : c.temp;   // TallyOne 2.00: 온도 필드는 tmp (temp 만 봐서 늘 비었다)
      if (cat.type === 'reefer' && ((_t != null && String(_t).trim() !== '') || (fe === 'F' && !opts.noReefer))) memo.push(_t != null && String(_t).trim() !== '' ? _fmtTemp(_t) : '온도 미신고');   // 3.60: 온도만(종이와 같은 표기)
      //  ★ 3.45 — 인쇄물과 같은 표기를 CSV 에도(한쪽만 고치면 종이와 엑셀이 갈린다).
      if (c._mfn) memo.push('MFN');   // 5.19 감사(경3): 엑셀(CSV) 비고도 종이와 같이
      if (c._xray) memo.push('XRAY' + (String(c._xraySealNo || '').trim() ? ' ' + String(c._xraySealNo).trim().replace(/,/g, '') : ''));
      if (_specMismatch(c)) memo.push('규격불일치');   // 4.85-01: 종이와 같은 표기
      const _ov = [];
      if (c.ovh) _ov.push('H+' + c.ovh);
      if (c.ovw) _ov.push('W+' + c.ovw);
      if (c.ovl) _ov.push('L+' + c.ovl);
      if (!_ov.length) { const _o = overDims(c); if (_o && _o.over) _ov.push(..._o.short); }   // 2.25
      const _shape = cat.type === 'fr' || c.fr || cat.type === 'ot' || c.ot;
      if (_shape) memo.push(_shapeNote(c));   // 3.60: 종이와 같은 오버/인게이지
      else if (_ov.length) memo.push('OOG ' + _ov.join(' ') + 'cm');   // TallyOne 2.00
      if (d.marks) {   // 4.75: 제출용 — 종이와 같은 표기(검수 열 + 비고에 실오류·데미지)
        const _m = d.marks.byCn[String(c.cn || '').toUpperCase()] || d.marks.byCn[c.cn];
        if (_m) memo.unshift(..._m.flags);
        const who = _m && !_m.flagOnly ? `${_m.no ? _m.no + '호기' : '호기 미상'}${_m.name ? ' ' + String(_m.name).replace(/,/g, '') : ''}` : '';
        csv += `${_no[i]},${cn},${seal},${iso},${fe},${op},${who ? '✔ ' + who : ''},${memo.join(' ')}\n`;
      } else
      csv += `${_no[i]},${cn},${seal},${iso},${fe},${op},${memo.join(' ')}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = w.document.createElement('a');
    a.href = url;
    a.download = `검수리스트${d.marks ? '_제출용' : ''}_${d.vsl}_${d.voy}_${d.modeKo}_${d.dateStr}.csv`;
    w.document.body.appendChild(a);
    a.click();
    w.document.body.removeChild(a);
    URL.revokeObjectURL(url);
    logOutput(outName, { voyageKey: opts.voyageKey, mode }, '엑셀');
  };
  // 자동 인쇄 시 사용자가 당황할 수 있어 자동 호출 X. 직접 Ctrl+P
}
const inspTierOf = (c) => getContainerCategory(c).tier;   // 4.86: 단계 글자(20·20HC·40·40HC·45HC) — 연막검사가 직접 본다
export { inspSortCmp, inspNumber, inspEdges, inspTierOf, inspCarrierOrder, inspCarrierSort };   // 4.85: 연막검사가 정렬·순번·경계를 직접 본다
