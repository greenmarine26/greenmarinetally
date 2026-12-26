// 홈의 셈·판정 한 벌(그림 없음) — 항차 목록·배 한 척의 재료(shipViewOf)·평택분 대수(computeStats)·자동 완료 판정·«나 오늘». 옛 홈·새 홈이 같이 쓴다.
import { shownBerthOf } from '../portMisCore.js';
import { isValidBerth, getPierFromBerth, pilotToWorkMin } from '../utils.js';   // 5.82: 일정 한 벌(scheduleOf)
import { policyComboLabel, shipPolicyListOf } from '../shipPolicyCore.js';   // 1.83: 선박 실 정책 판 · 4.25: 상세에 그 배 정책 한 줄(matchShipPolicy)
import { crewHeadOf } from '../utils.js';   // 5.37-02: 항차 목록 «본선 작업중 검수원 N명» — 로그인 현황판·수석 상황판과 같은 한 벌(검수사 2026-12-04 05:58)
import { mfnInPtkOf, planBayIndexOf } from '../utils.js';   // 4.58: 홈 카드 총계 옆 «(리스트 234 + MFN 44)»
import { resolvedPod, podConflictOf } from '../utils.js';   // 3.53: POD 확정 반영 · 자료 갈림 판정 한 벌
import { liveHoldOf, ckBadOf, termFixOf, madeOnlyLeftOf, cancelSuspOf, isPyeongtaekPort, ownDirCns, computeShiftingMapCached, shiftEvidenceOf, parsePortMisDateTime, isVirtualCn, isLuggageCn, shipLuggageCount, dayDiff, dayLabel, isWorkingNow, sideCancelled, shiftCnSetOf, keepInShiftOf, progressOf, bookingFillOfSec, isShiftOffPtk, planDelayedLive, hasLoadingSide } from '../utils.js';   // 1.77-02: 도선→작업시작 환산 · 2.24: 평택 다음 항
import { frBundlesOf, bundleExplainOf, bundleDocExpect, bundleDocOffText, bundleDocSrc } from '../tallyReport.js';   // 4.54: 터미널은 빈 FR 묶음을 1대로 센다 — «배정 276(+6)» 설명(마감텔리와 같은 묶음 판정 한 벌)
import { termAggOf } from '../termBoard.js';   // 4.05: 항차 카드에 터미널 본선 집계(완료·잔여)를 참고 숫자로 — 숫자는 termBoardOf 한 벌
import { paceFromRecords, voyageDoneAts, voyageFirstTermAt, myTodayByShip, myTodayWindowStart } from '../nlSearch.js';   // 5.31-03: termProgressOf 는 자동 완료에서 뺐다
import { decideBadge, departOk } from '../badgeRule.js';   // V9.57: ±12h 창 가드 단일화(inWindow)

// 항차의 마지막 작업 활동 시각(ms). 활동 증거가 하나도 없으면 0 반환 → 자동삭제 대상 제외.
//   V8.01: 자동삭제 기준을 createdAt → 작업 활동 시각으로 바꾸기 위한 공용 헬퍼.
//   HomePage(삭제 판정)와 VoyageCard("곧 자동삭제" 표시) 양쪽에서 동일 기준으로 쓴다.

// V9.36: 작업 마무리 판정 기준(터미널 합계 진행률 %). 이 값 이상이면 카드가 '출항시간'으로 바뀐다.
//   기준을 바꿔야 하면 이 한 줄만 고친다 (사용자 확정 2026-08-01: 터미널 진행률 기준).
// V9.38: 출항 전환 기준은 badgeRule.js 로 이관 — 퍼센트가 아니라 **남은 개수**(사용자 확답 2026-08-02).
//   "600개의 10%는 60개, 2갱이면 한 시간 이상 / 100개의 10%면 10개, 2갱이면 5분이면 끝남."
//   같은 10%가 한 시간도 5분도 되므로 준비 시간 확보에 쓸 수 없다. → DEPART_REMAIN_MAX(=20)
// ── 2.09: 날짜 라벨 한 벌 (검수사 확정 2026-08-23 «작업중인 선박과 당일 명일 최대 3일치») ──
//   종전엔 같은 식이 VoyageCard 안에 두 벌 복제돼 있었다. 접기 판정까지 쓰면 세 벌이 된다 — 여기로 올린다.
//   2.10: dayDiff/dayLabel 은 utils 로 승격(LoginPage 공용). 여기선 import 해 쓴다.
export const _two = (n) => String(n).padStart(2, '0');

export function isOpenVoyage(v) {
  //  2.40-02: 종전엔 터미널 상태만 보고 **시각을 안 봤다** — 시작 전 배가 종일 «작업중»으로 펼쳐졌다.
  if (isWorkingNow(v)) return true;
  //  4.55-01: 시작 날짜는 어제 이전인데 계획 끝이 아직 안 지난 배(작업 배정이 뒤로 밀렸거나 양하만 끝나고 선적을 기다리는 배 — DXQD 2642E)는 «그 밖의 배» 가 아니다. 로그인 현황판과 한 벌(utils.planDelayedLive).
  if (planDelayedLive(v?._etaMs, v?._etdMs, v)) return true;
  const n = dayDiff(v?._etaMs ?? v?._etdMs ?? null);
  //  ★ 2.82-01 (검수사가 이유를 밝혀 줌 2026-08-29) —
  //    *«이렇게 바꾼이유는 **내일 아님 모레 작업이 있는 선박**인데 그밖의 선박을 눌러야만 보여서였습니다»*
  //    2.82 는 «기본 6개»로만 막았는데, 실측에서 **모레(D+2) 5척 중 2척(TNJP·XTPG)이 6개에 잘려**
  //    여전히 접혔다. 같은 날 작업인데 셋만 보이고 둘은 눌러야 보이는 꼴이었다.
  //    ⇒ 숫자가 아니라 **날짜로 연다** — 당일·명일·**모레**까지. 6개 하한은 그 아래 보험으로 남긴다.
  return n === 0 || n === 1 || n === 2;
}

export function lastWorkAt(v) {
  let last = 0;
  const scanAt = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    for (const rec of Object.values(obj)) {
      const t = rec && typeof rec === 'object' ? rec.at : null;
      if (typeof t === 'number' && t > last) last = t;
    }
  };
  scanAt(v?.discharge?.completed);   // 양하 완료 기록 = 실제 검수 활동 증거
  scanAt(v?.loading?.completed);     // 선적 완료 기록
  const scanActual = (recs) => {     // 선적 실체 위치 입력도 활동으로 인정
    if (!recs || typeof recs !== 'object') return;
    for (const r of Object.values(recs)) {
      const t = r && typeof r === 'object' ? r.actual_at : null;
      if (typeof t === 'number' && t > last) last = t;
    }
  };
  scanActual(v?.loading?.records);
  const la = v?.info?.lastActive;    // 검수원 활동 핑
  if (typeof la === 'number' && la > last) last = la;
  //  ★ 3.60-14: 보관소에서 복원한 시각도 센다(firebase fbRestoreVoyageFromArchive 가 남긴다).
  //    종전엔 복원한 옛 항차가 홈이 열리는 순간 «마지막 작업 7일 경과»로 다시 보관·삭제됐다
  //    (검수사 «복원 시켰는데 자동으로 사라지는 버그» — 5~6번 복원). 복원 뒤 7일은 자동 정리가 건드리지 않는다.
  const rs = v?.info?.restoredAt;
  if (typeof rs === 'number' && rs > last) last = rs;
  return last;
}

// V9.57: 항차 핵심번호 비교 — 방향 접미사(E/W/N/S)·앞0·구분자 무시. utils voyCore 승격(팀F) 전까지 지역 헬퍼.
// ── TallyOne 1.42: 예보 그림 축소 → base64 ───────────────────────────────────
//   카톡에서 온 덱 그림·물량표 사진을 예보에 함께 담는다(검수사 확정 2026-08-10).
//   ⚠ RTDB 에 base64 로 들어가므로 **반드시 줄인다.** 원본 그대로 넣으면 10~20MB 쓰기가 되어
//     연결이 끊긴다(2026-08-05 STMJ 사진 보고에서 실제로 겪은 일 — 같은 축소기를 쓴다).
//   실패하면 조용히 넘기지 않고 null 을 돌려 호출부가 알리게 한다(3금지③).
export async function shrinkToBase64(file) {
  try {
    const { compressForReport } = await import('../mixerUpload.js');
    const { normalizeReportPhoto } = await import('../kakaoShare.js');   // 5.03: 폰 카메라앱 사진(HEIC·MIME 빔)도 JPEG 로 먼저 정리
    const small = await compressForReport(await normalizeReportPhoto(file), 1400);
    return await new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result || ''));
      r.onerror = () => rej(new Error('read fail'));
      r.readAsDataURL(small || file);
    });
  } catch (e) {
    console.error('[예보 그림] 축소·변환 실패', e);
    return null;
  }
}

// ── ★ 4.25 배 한 척의 재료 한 벌 — 줄(ShipRow)·상세(ShipDetail)·시트가 이것 하나를 부른다(종전 VoyageCard 본문의 계산을 그대로 옮겼다). ──
//   막대·대수 = computeStats(평택분 · progressOf 한 벌) · 터미널 본선 = termAggOf 한 벌 · 출항 배지 = badgeRule.decideBadge 한 벌.
//  ★ 4.54 — 터미널 배정 수량과 맞대는 «앱 수» 한 벌(SideBox 와 shipViewOf 가 같은 수를 쓴다) · 빈 FR 묶음이 그 차이를 얼마나 설명하는가.
//    검수사 2026-10-26 19:17 «검수리스트는 182개가 맞는거고 동방은 176(+6)으로 표기하고 FR묶음 설명을 붙이면 됩니다»(282·276 의 오타로 읽음) — 앱 수(282)는 낱개 그대로, 터미널 쪽에 «(+6)» 을 붙인다.
export function planCompareAppOf(stats) {
  return stats.planOnly ? stats.planSlots
    : (stats.forecastEdi || stats.listOnly || stats.partialEdi || stats.luggage > 0) ? stats.recCount
    : stats.ptk;
}
export function frBundleOf(voyage, mode, stats) {
  if (!stats || !(stats.planQty > 0)) return null;
  const app = Number(planCompareAppOf(stats)) || 0;
  const gap = app - stats.planQty;
  const b = frBundlesOf(voyage, mode);
  //  ★ 4.55 — 서류 기준 점검은 차이가 0 이어도 본다(독립 감사 3차 중-3·중-4). docWhy = 서류가 있는데 못 씀 · docOff = 서류 묶음 몫이 있는데 터미널 배정이 앱과 똑같음(차이 0 인데 «✓» 로 덮지 않는다 · sourceRecon 과 같은 bundleDocExpect 한 벌 · 감사 4차: 차이가 있으면 켜지 않는다).
  const dx = bundleDocExpect(b, app, stats.planQty);
  const docOff = dx.off ? { expect: dx.expect, sigma: dx.sigma, text: bundleDocOffText(dx, app, stats.planQty) } : null;
  const docWhy = b.docWhy || '';
  const explained = gap > 0 && b.length ? bundleExplainOf(b, gap) : 0;   // 앱이 많을 때만 — 터미널이 묶음을 1대로 센 만큼 · sourceRecon 과 같은 산식 한 벌(묶음으로 맞아떨어지는 차이만)
  if (!(explained > 0) && !docOff && !docWhy) return null;
  return { bundles: b.length, cns: b.reduce((a, x) => a + x.n, 0), diff: b.reduce((a, x) => a + x.n - 1, 0), explained, ns: [...new Set(b.map((x) => x.n))], doc: b.length > 0 && b.every((x) => x.src === 'doc'), docWhy, docOff, docSrc: bundleDocSrc(b) };   // doc: 터미널 묶음 서류 기준 · docSrc: 서류 파일·메일 시각
}
export function shipViewOf(voyage, pilotForecast = {}) {
  const dis = voyage.discharge;
  const loa = voyage.loading;

  const _shiftSet = shiftCnSetOf(voyage.key, voyage);   // 2.89-06: 평택 축에서 뺄 시프팅 컨
  const disStats = computeStats(dis, 'discharge', voyage.info, voyage.key, _shiftSet, voyage.keepOnboard);   // 4.48 감사(상 1): 선사 지시 본선 잔류를 평택 양하분에서 뺀다
  const loaStats = computeStats(loa, 'loading', voyage.info, voyage.key, _shiftSet);   // V9.03: info.emptyConfirmed(엠티 확정) 표시용
  // 1.82(검수사 요청 2026-08-17): *"항차목록에 터미널과 수집량을 비교할 수 있도록"*
  //   수집기 1.6 이 PCTC·PNCT 배정목록에서 HTTP 로 직접 받아 info.planDis/planLod 에 실어 온다
  //   (1.6 전에는 PCTC 만 왔다 — 이제 양쪽 다 온다). 앱이 모은 수와 나란히 놓아 눈으로 대조한다.
  //   ⚠ 이 값은 **대조용 참고치**다 — 카운트 기준으로 쓰지 않는다(예정 수량이 섞인다, 수집기 v2.17.26 교훈).
  disStats.planQty = voyage.info?.planDis != null ? Number(voyage.info.planDis) : null;
  loaStats.planQty = voyage.info?.planLod != null ? Number(voyage.info.planLod) : null;
  disStats.frBundle = frBundleOf(voyage, 'discharge', disStats);   // 4.54: «배정 276(+6)» — 빈 FR 묶음 설명(앱이 터미널보다 많을 때만 · 없으면 null)
  loaStats.frBundle = frBundleOf(voyage, 'loading', loaStats);
  //  ★ 5.23-05: 선적 플랜이 선사·일항사(C/O) 확인 전(수집기 loading/prePlan pending·pending_pdf)이면 카드 이름을 «선적 예정» 으로(검수사 2026-11-25 07:54 «선적플랜엔 선사나 일항사의 확인 메시지가 올떄까지는 선적예정 이라고 표기»).
  { const _pps = voyage.loading?.prePlan?.state; loaStats.prePlanPending = _pps === 'pending' || _pps === 'pending_pdf'; }
  disStats.liveHold = liveHoldOf(voyage, 'discharge'); loaStats.liveHold = liveHoldOf(voyage, 'loading');   // 5.23-06: 터미널 반영 보류(수집기 2.55-02)
  disStats.ckBad = ckBadOf(voyage, 'discharge'); loaStats.ckBad = ckBadOf(voyage, 'loading');   // 5.39: 검산 틀림(§5.3-B)
  disStats.cancelSusp = cancelSuspOf(voyage, 'discharge'); loaStats.cancelSusp = cancelSuspOf(voyage, 'loading');   // 5.39-01: 캔슬 의심
  disStats.madeLeft = madeOnlyLeftOf(voyage, 'discharge'); loaStats.madeLeft = madeOnlyLeftOf(voyage, 'loading');   // 5.39: 제작컨만 남음(수기 확인)
  disStats.termFix = termFixOf(voyage, 'discharge'); loaStats.termFix = termFixOf(voyage, 'loading');   // 5.39: 터미널 자료로 EDI 고침
  // V8.98-03: 쉬프팅(재적부) 개수 — 양하·선적 공통(같은 기항의 재적부 컨). 캐시라 스냅샷 틱에도 가벼움.
  const _shiftMap = computeShiftingMapCached(voyage.key, voyage) || {};
  const shiftCount = Object.keys(_shiftMap).length;
  if (shiftCount > 0) {
    disStats.shiftCount = shiftCount; loaStats.shiftCount = shiftCount;
    //  4.13: 항차 목록 카드에도 상태(미확정·확정·불일치) — «시프팅 5건»이 확정인지 모르는 채로 보이지 않게(검수사 2026-10-09). EDI 는 다시 파싱하지 않는다(light).
    try { const _se = shiftEvidenceOf(voyage.key, voyage, _shiftMap, { light: true }); disStats.shiftState = _se.label || ''; loaStats.shiftState = _se.label || ''; } catch (e) { console.warn('[4.13] 시프팅 상태 판정 실패 — 카드에 상태를 안 적습니다:', e); }
    // 1.78-01(인계함 2026-08-16): 모브 수를 «×2 고정»이 아니라 **실제 완료로** 센다.
    //  2.89-07 (검수사 «양하는 양하 선적은 선적이지») — 모브를 모드별로 가른다.
    //    양하 줄 = 내림(시프팅∩양하완료)만, 선적 줄 = 실음(시프팅∩선적완료)만.
    const _dc = voyage.discharge?.completed || {}, _lc = voyage.loading?.completed || {};
    let _mvIn = 0, _mvOut = 0;
    for (const _cn of Object.keys(_shiftMap)) { if (_dc[_cn]) _mvIn += 1; if (_lc[_cn]) _mvOut += 1; }
    disStats.shiftMoves = _mvIn; disStats.shiftMoveLabel = '내림';
    loaStats.shiftMoves = _mvOut; loaStats.shiftMoveLabel = '실음';
  }

  // M5.82: 부두 정보 (voyage._pier가 HomePage에서 채워짐)
  const pier = voyage._pier || '';
  const berth = voyage._berth || '';

  // V9.57: ±12h 창 검사 인라인 2벌 → badgeRule.inWindow(WINDOW_H) 한 곳으로 단일화.
  const pfDep = (() => {
    // V9.36-01: 도선 nextDep에도 같은 작업창 가드 — 도선 예보는 '다음 출항'으로 계속 갱신되므로
    //   이 항차 출항이 예보에서 빠지면 다음 기항 출항이 이번 카드에 붙는다.
    const r = pilotForecast[(voyage.info?.vsl || '').toUpperCase()];
    const t = r ? parsePortMisDateTime(r.nextDep) : null;
    return departOk(t, voyage._etaMs, voyage._etdMs) ? t : null;   // 5.17-01: 작업 시작보다 앞선 출항은 받지 않는다(판정 한 벌)
  })();
  //  3.53-13 (검수사 «출항 시간은 포트미스 도선협회 두곳자료로 사용합니다») — 도선 예보가 없으면 PORT-MIS 신고 출항. 같은 작업창(±12h) 가드.
  const pmDep = (() => { const t = voyage._pm && voyage._pm.etd ? parsePortMisDateTime(voyage._pm.etd) : null; return departOk(t, voyage._etaMs, voyage._etdMs) ? t : null; })();
  // V9.38: 판정은 badgeRule.decideBadge 한 곳에서. 잔여의 출처는 **검수앱 자신**(총−완료).
  const _hasLoad = !!(voyage.loading && (loaStats.total > 0 || loaStats.ptk > 0 || loaStats.workTotal > 0));
  const _rem = (st) => (st.total > 0 ? Math.max(0, st.total - st.done) : null);
  //  ★ 4.16: 출항 배지는 **작업량**(평택분 + 이 모드 시프팅 모브)이 남았는지로 판정한다 — 종전 값 그대로. 막대·«남음» 은 평택분(§7.8-①).
  const _remW = (st) => (st.workTotal > 0 ? Math.max(0, st.workTotal - st.workDone) : null);
  //  2.67-02: 캔슬된 쪽은 «남음» 도 없다 — 남은 일이 아니라 없는 일이다.
  const remD = sideCancelled(voyage.info, 'discharge') ? null : _rem(disStats);
  const remL = sideCancelled(voyage.info, 'loading') ? null : _rem(loaStats);
  //  ★ 4.05 (검수사 2026-10-05 «앱 항차목록은 작업중인지도 모르는 화면» · «1개 단위로 맞추긴 힘들지만 어느정도는 맞아야») —
  //    ① 터미널이 작업 중으로 알리면(isWorkingNow — 작업시작일시를 지난 것만) «본선 작업중».
  //    ② 터미널 호기 합계(termBoardOf)의 완료·잔여를 참고 숫자로 곁들인다. 완료 기록·남음 계산은 그대로.
  //    4.25: 같은 숫자를 한 번만 — 상세 칸 아래 «본선 n/전체» 한 자리(종전 청록 막대·글줄·오른쪽 패널 «본선 잔여» 는 그 한 자리로 모았다 · 설계 ⑥).
  const _termWorking = isWorkingNow(voyage);
  //  ★ 5.37-02 — 본선 작업 중이면 그 배 검수원 수(앱 접속과 무관 · utils.crewHeadOf 한 벌). 검수사 2026-12-04 05:58 «본선 작업중 · 접속 검수원 없음 >> 본선 작업중 검수원 2명».
  let _crewN = 0;
  if (_termWorking) { try { _crewN = crewHeadOf(voyage, Date.now(), 0).n; } catch (e) { console.warn('[5.37-02] 항차 목록 검수원 수 계산 실패 — 1명으로', e); _crewN = 1; } }
  const _tp = termAggOf(voyage.info);
  const _tpOf = (side) => (_tp && _tp[side] && (_tp[side].done + _tp[side].rest) > 0 ? _tp[side] : null);
  const _tpDis = _tpOf('dis'), _tpLod = _tpOf('lod');
  const departBadge = decideBadge({
    remainLoad: _remW(loaStats), remainDis: _remW(disStats), hasLoad: _hasLoad,
    terminalStatus: voyage.info?.terminalStatus || '',   // 판B(수집기)가 채우면 즉시 동작
    pfDep, pmDep, stickyAt: voyage.info?.departBadgeAt || null,
    eta: voyage._etaMs, etd: voyage._etdMs, src: voyage._etaSrc,
  });
  // ★ 4.01: 오늘 작업하는 배 — 작업일시 배지의 «오늘»과 같은 판정(dayLabel). 이미 끝났으면(출항 지남) 아니다. 줄 테두리만 밝힌다.
  const _isToday = (() => {
    const e = voyage._etaMs, t = voyage._etdMs;
    if (t != null && t < Date.now()) return false;
    return e != null ? (dayLabel(e) === '오늘' || e <= Date.now()) : (t != null && dayLabel(t) === '오늘');
  })();
  return { dis, loa, disStats, loaStats, pier, berth, pfDep, pmDep, remD, remL, _termWorking, _crewN, _tp, _tpDis, _tpLod, departBadge, _isToday };
}

export const _hm2 = (ms) => { const x = new Date(ms); return `${_two(x.getHours())}:${_two(x.getMinutes())}`; };
//  5.69: 신고도착 — 오늘이면 시각만, 오늘이 아니면 «MM-DD HH:MM»(시각만 적으면 며칠 앞 신고가 오늘 도착으로 읽힌다).
export const _mdHm = (ms) => { if (dayLabel(ms) === '오늘') return _hm2(ms); const x = new Date(ms); return `${_two(x.getMonth() + 1)}-${_two(x.getDate())} ${_hm2(ms)}`; };
//  줄 오른쪽 일정 글 — 오늘·내일·어제는 그 말로, 그 밖은 «10/15 08:00»(설계 줄 모양).
export const _dayShort = (ms) => { const d = dayLabel(ms); if (d === '오늘' || d === '내일' || d === '어제') return d; const x = new Date(ms); return `${x.getMonth() + 1}/${x.getDate()}`; };
export const _agoTxt = (t) => {
  const m = Math.max(0, Math.round((Date.now() - t) / 60000));
  if (m < 1) return '방금';
  if (m < 60) return `${m}분 전`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h}시간 ${m % 60}분 전` : `${Math.floor(h / 24)}일 전`;
};
export const _lastDoneAt = (sec) => { let t = 0; for (const r of Object.values(sec?.completed || {})) { const a = r && typeof r === 'object' ? Number(r.at) || 0 : 0; if (a > t) t = a; } return t; };

// ── ★ 5.03 건1 — 양하·선적이 다 끝나면 앱이 스스로 «검수 완료» 표식을 쓴다. ──
//   근거 — 실측 archive/TNJP_26376E: 마지막 선적 17:16·출항 17:30 인데 완료 표식은 18:21 사람이 일괄로 눌러서야 생겼다(사람 손만 있었다).
//   기록하는 함수는 수동(performComplete)과 한 벌이다 — 자동이면 «…DoneAuto» 표식만 더한다.
export function completeFieldsOf(mode, at = Date.now(), auto = false) {
  const f = mode === 'discharge'
    ? { dischargeDone: true, dischargeDoneAt: at }
    : { loadingDone: true, loadingDoneAt: at };
  if (auto) f[mode === 'discharge' ? 'dischargeDoneAuto' : 'loadingDoneAuto'] = true;
  return f;
}
//  자동으로 쓸 모드 목록 [{ mode, fields }] — 순수 함수(시험이 부른다). canWrite=false(조회만·테스터 계정)면 빈 목록.
//  ① 모드별 remD/remL===0(앱 자신의 완료 기록이 전부)일 때만. ★ 5.31-03 — 터미널 본선현황 합계(termProgressOf done>=total)로는 쓰지 않는다.
//     실근거 TNJP 26379W 2026-11-28 23:04:05 — 앱 282/283(B18 CKFU8260026 확인 전)인데 동방 QC 합계 283/283 이라 자동 완료, 23:05:20 보관소 이동.
//     검수사 2026-11-29 «마지막에 선적확인을 누르려고 했더니 앱이 스스로 완료 처리를 하고 마감처리가 된것입니다» → 규칙 «앱 잔여 0일 때만»(같은 날 선택). 남은 건 사람이 확인하거나 완료 단추로.
//  ② 사람이 취소한 항차(…DoneCancelled)·이미 자동으로 쓴 적 있는데 지금 표식이 없는 항차(수석 일괄 취소)는 되쓰지 않는다
//  ③ 선적 EDI 대기 배(선적 방향은 있는데 선적 자료가 없다 — hasLoadingSide)는 양하·선적 모두 쓰지 않는다. 캔슬된 쪽은 없는 일이다.
export function autoCompleteTargets(voyage, { remD = null, remL = null, canWrite = false, now = Date.now() } = {}) {
  if (!canWrite || !voyage) return [];
  const info = voyage.info || {};
  if (info.inspectorDone) return [];
  const has = (sec) => !!(sec && typeof sec === 'object' && Object.keys(sec).length);
  const hasD = has(voyage.discharge), hasL = has(voyage.loading);
  if (!hasD && !hasL) return [];
  if (hasLoadingSide(voyage) && !hasL) return [];   // 선적 EDI 대기 — 끝났다고 보지 않는다
  const out = [];
  for (const mode of ['discharge', 'loading']) {
    const pre = mode === 'discharge' ? 'discharge' : 'loading';
    if (!(mode === 'discharge' ? hasD : hasL)) continue;
    if (sideCancelled(info, mode)) continue;
    if (info[pre + 'Done']) continue;
    if (info[pre + 'DoneCancelled'] || info[pre + 'DoneAuto']) continue;
    const rem = mode === 'discharge' ? remD : remL;
    if (rem !== 0) continue;   // 5.31-03: 앱 잔여 0 일 때만(터미널 합계 완료로는 쓰지 않는다)
    //  완료 시각 — 그 모드 마지막 완료 기록(없으면 지금). 늦게 열린 화면이 쓰더라도 실제 끝난 때로 남는다.
    const last = Math.max(0, ...Object.values((voyage[mode] && voyage[mode].completed) || {}).map((r) => (r && typeof r === 'object' ? Number(r.at) || 0 : 0)));
    //  5.03 감사 수리: 마지막 완료 기록이 36시간 넘은 옛 항차는 자동으로 쓰지 않는다(배포 직후 옛 항차 일괄 기록 방지 — 수동 단추는 그대로).
    if (!(last > 0 && now - last <= 36 * 3600 * 1000)) continue;
    out.push({ mode, fields: completeFieldsOf(mode, last <= now ? last : now, true) });
  }
  return out;
}

//  4.25 베이별 진행 — 상세 칸의 «완료/전체» 와 같은 유닛 한 벌(computeStats.units = progressOf 의 분모 집합)을 계획 베이(EDI bay → 리스트 bay)로 나눈다.
//    자리를 모르는 유닛(리스트만 온 컨 등)은 «자리 없음» 한 칸 — 칸들의 합 = 상세 대수. 그림이 아니라 숫자 칸이다(그림은 항차 화면 베이 탭).
//    5.43-01: 베이 읽기는 utils.planBayIndexOf 한 벌(맞바꿈 의심 판정과 같은 규칙) — fb 는 터미널이 내린 MFN 의 터미널 양하 계획 자리(mfnSwapSuspectsOf.mfnPos).
export function bayProgressOf(section, units, fb = null) {
  const comp = section?.completed || {};
  const bayOf = planBayIndexOf(section, fb);
  const out = new Map();
  for (const cn of units || []) {
    const key = bayOf(cn);
    const e = out.get(key) || { bay: key, n: 0, done: 0 };
    e.n += 1;
    if (comp[cn]) e.done += 1;
    out.set(key, e);
  }
  return [...out.values()].sort((a, b) => ((a.bay < 0) - (b.bay < 0)) || (a.bay - b.bay));
}

export function computeStats(section, mode, info, voyageKey, shiftSet, keepOnboard) {   // 3.53: 연막검사가 **동작으로** 재도록 내보낸다(순수 함수)   // 2.89-06: 시프팅 제외 집합
  // V7.40: 평택분 판정 모드별 정확화 (지침 7.1 — 양하=POD평택, 선적=POL평택).
  //  ★ 4.25 (4.24 감사 기록 7 — 수석 상황판 computeStats 와 같은 수리): 구역이 없을 때도 아래 끝 줄과 **같은 모양**을 돌려준다.
  //    종전엔 workTotal·workDone 등이 없어 한쪽 구역만 있는 항차에서 합산하는 쪽이 undefined 를 더할 수 있었다(4.24 수석 보드 «NaN /NaN» 의 같은 뿌리).
  if (!section) return { total: 0, done: 0, workTotal: 0, workDone: 0, mfn: 0, mfnExtra: 0, ptk: 0, matched: 0, missing: 0, virtual: false, podIssueCns: [], virtualFromList: false, forecastEdi: false, listOnly: false, partialEdi: false, luggage: 0, recCount: 0, dummyE: 0, emptyConfirmed: 0, emptyConfirmedAdd: 0, planSlots: 0, planOnly: false, units: new Set() };
  const ediContainers = section.ediContainers || {};
  const records = section.records || {};
  const completed = section.completed || {};

  // PTK 평택 대상 (모드별)
  const ediValues = Object.values(ediContainers);
  const ptkCns = new Set();
  // V9.37-02: 식별자는 `cn || 키`. 플랜 가상 EDI(TMPZ 프리스토우)는 **cn 필드가 없다** —
  //   사용자 확답 2026-07-11 ④ "자리만 등록(__SLOT_ 키), 컨번호 임의 배정 금지".
  //   종전엔 c.cn(undefined) 370개가 Set에서 1개로 합쳐져 카드가 '선적 평택 1 · 매칭 0 · 누락 1'
  //   이었다(TMPZ 2023E 실측 2026-08-02, 슬롯 370 전부 pol=KRPTK).
  Object.entries(ediContainers).forEach(([key, c]) => {
    if (!c) return;
    //  ★ 3.53: **POD 확정을 반영한다**(utils 한 벌). 안 하면 홈 카드만 확정 전 숫자에 머문다.
    const _rec = records[c.cn] || records[key] || records[String(c.cn || '').toUpperCase()] || null;
    const isPtk = mode === 'discharge' ? isPyeongtaekPort(resolvedPod(c, _rec))
      : mode === 'loading' ? isPyeongtaekPort(c.pol)
      : (isPyeongtaekPort(c.pol) || isPyeongtaekPort(resolvedPod(c, _rec)));
    if (isPtk) ptkCns.add(c.cn || key);
  });
  // TallyOne 1.11: 모수에서 **반대 방향 리스트**를 뺀다. 항차번호가 방향까지 같은 배(N_N 타입)는
  //   메일함 폴더가 하나라 양하·선적 리스트가 섞여 들어와, 양하 카드가 두 리스트를 합산해
  //   `평택 778`(= 양하 371 + 선적 407) 로 나왔다(SWSP 2606N, 2026-08-06 실측).
  //   POL/POD 로 확정된 것만 뺀다 — 근거 없는 레코드는 그대로 센다.
  const recordCns = new Set(ownDirCns(records, mode).filter((cn) => !isShiftOffPtk(shiftSet, records, mode, cn)));   // 2.89-06 · 4.16: 문지기 한 벌(리스트에 실려 온 시프팅은 평택분에도)
  //  3.26: 부킹 자리를 실번호가 다 채운 모드 — 자리를 채운 실번호가 곧 EDI 평택 대상이다(자리는 빼고 실번호를 넣는다).
  //    종전엔 `__BOOK_` 316 이 전부 «누락»으로 섰다(SWBT 2614N). 부분 리스트면 자리를 두고 아래 planSlots 로 «누락» 에서만 뺀다.
  const _bfill = bookingFillOfSec(section, mode);
  if (_bfill && _bfill.filled) {
    [...ptkCns].filter(cn => String(cn).startsWith('__')).forEach(cn => ptkCns.delete(cn));
    recordCns.forEach(cn => ptkCns.add(cn));
  }
  //  ★ 4.53 — 선적 EDI 가 확정한 본선 잔류(시프팅 집합에 든 지시 컨)는 양하 EDI 가 아직 평택 POD 여도 평택 양하분이 아니다 — EDI 평택분에서 뺀다(안 빼면 «누락 2»). 예정은 그대로(4.48-03).
  if (mode === 'discharge') for (const cn of keepInShiftOf(keepOnboard, shiftSet)) ptkCns.delete(cn);
  //  ★ 4.48 감사(상 1) — 선사 지시 본선 잔류 컨은 평택에서 안 내린다. EDI 평택분(ptk — 홈 «완료 확인» 창의 평택분 작업량)에서도 뺀다(MAMP 641N 317 → 315).
  //  4.48-03: 선사 지시 본선 잔류는 예정 — 평택분 합계에서 빼지 않는다(자료대로 · 검수사 2026-10-24 20:07 «예정으로만 남겨도 되는걸 실제처럼 수정해서 그렇습니다»).
  const _mfnPtk = mode === 'discharge' ? mfnInPtkOf(section, ptkCns) : new Set();   // 4.62-05: 수석 상황판과 같은 함수 한 벌 — MFN 은 매칭도 누락도 아니다
  const matched = [...ptkCns].filter(cn => recordCns.has(cn) && !_mfnPtk.has(cn)).length;
  // V9.04-01: 가상(더미) 자리는 '누락' 대상이 아님 — 실번호 미배정 엠티 자리(가상E)로 별도 표기.
  //   (MCSN 629S: 가상 187이 전부 누락으로 잡혀 '누락 187' 허수. dummyE는 아래에서 계산 — 선적만.)
  const dummyECount = mode === 'loading' ? [...ptkCns].filter(cn => isVirtualCn(cn)).length : 0;
  // V9.37-02: 플랜 슬롯(자리)은 컨번호가 배정될 대상이지 '누락'이 아니다. 컨번호는 NOLIST 담당.
  const planSlots = [...ptkCns].filter(cn => String(cn).startsWith('__')).length;   // 3.26: 부킹 자리 `__BOOK_` 도 자리다(부분 리스트 때 «누락»이 아니다)
  //  4.59-04 — «누락» = EDI 평택인데 리스트에 없는 컨. MFN(터미널이 내리라는 지시는 있으나 메일 양하 리스트에 없는 컨)은 이미 «MFN N» 으로 센 컨이라 누락이 아니다.
  //    검수사 2026-10-31 19:15 «누락 44개가 있씁니다. 여기서 누락의 의미는 뭔가요?» — 642N 은 누락 44 = MFN 43 + EDI 에만 있는 1 이었다(MFN 이 «누락» 으로 한 번 더 셌다).
  const missing = Math.max(0, ptkCns.size - matched - dummyECount - planSlots - _mfnPtk.size);
  //  2.89-07 (검수사 «항차목록은 변치 않습니다 … 변하는건 작업내용이 실시간 카운트 될뿐») —
  //    작업량·완료는 progressOf 한 벌(작업량 = 리스트+시프팅 · 완료 = 리스트완료+이 모드 모브).
  //    recordCns(위)는 매칭·수화물 판정용으로 그대로 둔다 — 분모에는 안 쓴다.
  const prog = progressOf(section, mode, shiftSet, ptkCns, keepOnboard);   // 4.48: 본선 잔류(양하만 쓴다)
  //  ★ 4.16 (§7.8-① · Fable 판정 ①): 막대·대수 = **평택분**. 시프팅은 SectionBar 의 «쉬프팅 N (내림 x/N)» 줄이 따로 센다.
  //    작업량(평택분 + 이 모드 모브 — «279+95»)은 workTotal·workDone 으로 남겨 출항 배지가 쓴다.
  const total = prog.ptk.total;
  const done = prog.ptk.done;
  const workTotal = prog.total, workDone = prog.done;
  const virtual = ediValues.some(c => c && (c._virtualFromList || c._virtualFromPlan));   // V8.84-02: 플랜 가상도 배지
  // V9.37-03: 배지는 **출처별로** 나눈다(사용자 지적 2026-08-02 "가상/리스트?").
  //   '가상/리스트'는 리스트로 채운 가상(베이 없음)을 뜻하는데, 플랜 슬롯은 리스트가 아니라
  //   플랜에서 왔고 bay/row/tier 도 있다 — 문구와 툴팁이 둘 다 사실과 달랐다.
  //   플랜 가상은 '컨펌전' 배지가 이미 정확히 설명하므로 여기서는 리스트 가상만 남긴다.
  const virtualFromList = ediValues.some(c => c && c._virtualFromList);
  // V8.90: 예상 EDI 판정 — 리스트(실데이터)가 있는데 EDI 평택분과 컨번호가 하나도 안 겹치면
  //   그 EDI는 확정본이 아니라 예상(프리스토우)본(SWDN 2608S: EDI 293 vs 리스트 284, 매칭 0).
  //   가상 EDI(리스트 승격)는 리스트에서 만든 것이라 제외.
  const forecastEdi = !virtual && ptkCns.size > 0 && recordCns.size > 0 && matched === 0;
  // V8.91: 리스트만(EDI 0) — MAMP 628S 사건: 리스트 324가 올라와 있는데 카드가 '평택 0'으로 보임.
  //   리스트가 실데이터이므로 평택 자리에 리스트 개수를 보여준다(EDI 대기 배지).
  const listOnly = !virtual && ptkCns.size === 0 && recordCns.size > 0;
  // V8.91: 부분 EDI — TNJP 26349W 사건: EDI가 리스트 일부(한 선사분 46/313)만 커버.
  //   리스트가 기준 수치(녹색), EDI·매칭은 참고로 표기. 누락 표기는 무의미하므로 숨김.
  // TallyOne 1.51: **LUGGAGE 는 EDI로 오지 않는다** — 그 대수를 빼고 비교한다.
  //   검수사 확정 2026-08-11: 그 컨번호를 기억했다가 있으면 「매칭 정상 + LUGGAGE N」.
  //   ⚠ 뺀 나머지가 여전히 EDI보다 많으면 그때는 진짜 부분본이다(TNJP 26349W 46/313) — 그대로 잡힌다.
  //   1.52: 번호로 잡히면 그것으로, 아니면 **선박 상시 대수**로 잡는다(번호가 항차마다 바뀐다).
  //   양하만 — LUGGAGE 는 양하에 실려 오는 물건이다.
  const lugByCn = [...recordCns].filter(cn => isLuggageCn(cn) && !ptkCns.has(cn)).length;
  const gap = Math.max(0, recordCns.size - ptkCns.size);
  // 1.56-02: 게이트 제거 — 검수사 확정 "선적에도 같이 별도 1개를 표기". RZOR 는 양방향 모두 수화물 1대가 상시다.
  const lugCap = shipLuggageCount(voyageKey);
  // 1.56-02: 선적은 가상 EDI(리스트 승격)가 수화물을 품어 gap 이 0 이 된다 — 예보(카톡 물량예보)가
  //   이 항차의 수화물 대수를 이미 선언하고 있으면(calc.luggage) 그것으로 표기한다. 번호 기억(isLuggageCn)도 겹으로.
  // 2.08-08 (검수사 실화면 — OBWH 선적 줄만 LUG 배지 없음): forecast.mode 게이트가 여기에도 있었다.
  //   2.08-07 원칙 그대로 — 물량 선언(calc.luggage)은 mode 게이트 유지, **컨번호(luggageCns)는
  //   이 모드 자료(records·EDI)에 실재하는 컨만 세되 mode 무관**(수집기가 만든 mode 딱지에 안 걸리게).
  const _fcLugQty = (String(info?.forecast?.mode || 'loading') === mode)
    ? Number(info?.forecast?.calc?.luggage || 0) : 0;
  const _fcLugCns = (info?.forecast?.luggageCns || [])
    .filter(cn => recordCns.has(cn) || ptkCns.has(cn)).length;
  const fcLug = Math.max(_fcLugQty, _fcLugCns);   // 1.56-04: CLL 선언 번호 수도 근거
  const lugMarked = [...recordCns].filter(cn => isLuggageCn(cn)).length;
  const luggage = Math.max(lugByCn, Math.min(gap, lugCap), Math.min(Math.max(fcLug, lugMarked), Math.max(lugCap, fcLug)));
  const partialEdi = !virtual && matched > 0 && (recordCns.size - luggage) > ptkCns.size;
  // V9.03: 선적 가상엠티 분리 — MCSN 629S 사건(앱 212 vs PCTC 287).
  //   BAPLIE의 엠티 예약자리는 실번호가 없어 수집기(DUME…)나 선사 플래너(CASP69: CASP0000001…)가 더미번호로 채운다.
  //   실번호 개수와 섞이면 터미널 집계와 대조가 안 되므로 분리해 보여준다.
  //   V9.04-01: /^DUME/ 프리픽스 → isVirtualCn(ISO 6346 규칙) — CASP 77대 오집계(실 177·총 364) 수정.
  const dummyE = dummyECount;
  // V9.03: 엠티 확정 개수 — 선사가 EDI 대신 엑셀(MAE EMPTY LOAD LIST 등)로만 주는 최종 엠티 실번호 개수.
  //   수집기가 voyages/{key}/info.emptyConfirmed로 기록하면 "실번호+E확정" 총계로 터미널과 맞춰볼 수 있다.
  const emptyConfirmed = mode === 'loading' ? (parseInt(info?.emptyConfirmed, 10) || 0) : 0;
  // V9.04-03: E확정 중복가산 방지 — EDI에 엠티 '실번호'가 이미 있으면(카스피 LOAD EDI 등)
  //   그 엠티는 실 카운트에 포함돼 있으므로 E확정을 총계에 다시 더하지 않는다.
  //   (629S: 실번호 EDI 등록 시 실 287 + E확정 187 = 총 474 허수 방지. BAPLIE(가상만)면 realE=0 → 기존 총계 유지.)
  const realEPtk = mode === 'loading'
    ? ediValues.filter(c => isPyeongtaekPort(c.pol) && String(c.fe || '').toUpperCase() === 'E' && !isVirtualCn(c.cn)).length
    : 0;
  const emptyConfirmedAdd = Math.max(0, emptyConfirmed - realEPtk);
  // V9.37-02: 플랜 자리만 있는 상태(TMPZ) — 슬롯엔 컨번호가 없어 '매칭'이 성립하지 않는다.
  //   자리 수와 리스트 수를 나란히 보여주고 매칭·누락 표기는 숨긴다.
  // ★ V9.37-04 도메인(사용자 확답 2026-08-02): 이 플랜은 **컨펌전 플랜**이다.
  //   "그 자리에 컨번호만 배정하면 되는 자리. 일항사의 의지대로 컨펌하면 (규격)자리는 맞는데
  //    컨 위치만 바뀌는 거지요."
  //   → 자리의 **규격·개수는 신뢰**하되 **개별 컨의 위치는 확정이 아니다.**
  //     이 자료로 만든 위치를 확정처럼 다루면 안 된다(카고플랜·베이플랜 표기 시 주의).
  const planOnly = planSlots > 0 && matched === 0;
  //  ★ 3.53 — **자료가 갈리는 컨(POD 미확정)을 센다.** 검수사 «진행상황에서 선박명 옆빈곳에
  //    발생된 문제 알림을 주었으면 합니다». 판정은 utils 한 벌(`podConflictOf`) — 진단·컨 상세와 같은 답이다.
  const podIssueCns = [];
  if (mode === 'discharge') {
    for (const [key, c] of Object.entries(ediContainers)) {
      if (!c) continue;
      const _r = records[c.cn] || records[key] || records[String(c.cn || '').toUpperCase()] || null;
      if (_r && podConflictOf(c.pod, _r)) podIssueCns.push(c.cn || key);
    }
  }
  //  4.25: units = 막대 분모 집합 그대로(progressOf 한 벌) — 상세 «베이별 진행» 칸이 이것을 베이로 나눈다(칸 합 = 이 total).
  return { total, done, workTotal, workDone, ptk: ptkCns.size, matched, missing, virtual, podIssueCns, virtualFromList, forecastEdi, listOnly, partialEdi, luggage, recCount: recordCns.size, dummyE, emptyConfirmed, emptyConfirmedAdd, planSlots, planOnly, units: prog.set || new Set(), mfn: prog.mfnN || 0, mfnExtra: prog.mfnExtraN || 0 };
}

// ── V9.16(2026-07-27): "오늘의 나" — 검수원 개인 지표 (전면 점검 §3: 개인 화면 0이었다) ──
//   모든 항차의 completed에서 by=나·오늘 것만 센다.
//   ★ 3.6 — 페이스는 «최근 20건 간격»이 아니라 **첫 완료~마지막 완료 실작업 시간**으로 잰다.
//     몰아 입력(한 번에 여러 대 찍기)이 섞이면 간격은 시간당 수천 대를 낸다(NSDC 2608N 선적 실측).
//     한 사람은 크레인 한 대에 붙으므로 갱 수는 1로 본다.
//   ★ 3.6-01 — 분모는 «내가 앱을 누른 구간»이 아니라 **그 배가 일한 시간**(접안~이안, 쉬는 시간 뺀 것)이다.
//     검수사 정정 — «1초에 몰아 찍건 실시간으로 입력하든 총 걸린 작업시간은 같습니다».
export function computeMyToday(voyages, inspector, now = Date.now()) {
  if (!inspector) return null;
  //  ★ 5.03 건7 — 창 시작은 «오늘 0시» 와 «지금 조 시작» 중 이른 쪽(야간조가 자정에 한 배를 둘로 쪼개지 않는다).
  //    count 는 **배별 합 하나**다 — 날짜로 따로 세던 종전 count 와 배별 합이 어긋날 길이 없다.
  const t0 = myTodayWindowStart(now);
  const ships = myTodayByShip(voyages, inspector, t0, now);
  const count = ships.reduce((a, o) => a + o.dis + o.lod, 0);
  const mine = [];
  ships.forEach((o) => o.ats.forEach((t) => mine.push(t)));
  mine.sort((a, b) => a - b);
  //  오늘 내 기록이 가장 많은 항차의 작업 구간으로 잰다(두 배를 뛴 날은 그 배 기준 — 인계함에 적어 둔다).
  const top = ships.slice().sort((a, b) => (b.dis + b.lod) - (a.dis + a.lod))[0] || null;
  //  3.6-01: 분모는 «그 배가 일한 시간»(접안~이안, 쉬는 시간 뺀 것) — 분자는 창(t0) 안 기록뿐이라 분모도 창 시작부터 자른다(paceFrom, 감사 P1-B).
  //  분모의 끝은 «그 배의 마지막 완료»다 — 내 마지막으로 자르면 사람마다 분모가 갈린다(감사 실측).
  let topInfo = {};
  if (top) {
    const v = (voyages || {})[top.key];
    topInfo = { ...((v && v.info) || {}), paceFrom: t0, paceTo: 0 };
    const vAll = voyageDoneAts(v);
    if (vAll.length) { topInfo.paceTo = vAll[vAll.length - 1]; topInfo.firstDoneAt = voyageFirstTermAt(v); }   // 3.53-12
  }
  //  갱 수 1 — 한 사람은 크레인 한 대에 붙는다. 5.01: 분자도 그 배 기록만.
  const _P = paceFromRecords(top ? top.ats.slice().sort((a, b) => a - b) : [], topInfo, 1);
  //  ⚠ 개인 몫은 **배가 일한 시간을 알 때만** 낸다(감사 P1-A) — 모르면 «오늘 N대»만.
  const perHour = (_P.ok && _P.basis === 'work') ? Math.round(_P.perHour) : null;
  const paceNote = _P.why === 'dirty' ? '기록 고르지 않음' : '';
  const lastAt = count ? mine[mine.length - 1] : null;
  return { count, perHour, paceNote, lastAt, ships };
}

//  ⚡ 지금 처리에 보낼 항차번호 목록 — 선박코드가 없으면 빈 목록.
export function processVoysOf(voyage, modeDone) {
  const _vsl = voyage?.info?.vsl || '';
  //  5.31-02 (KKLC 2611N 2026-11-29 19:01 «합본 0대») — 종전엔 선적 항차(voy_l)를 먼저 골라, 양하만 있는 배에서도
  //    아직 자료 없는 선적 항차(2612S)를 처리시켰다. 자료가 있는 방향마다 그 방향 항차를 보낸다(양하 voy_d||voy · 선적 voy_l).
  const _dV = voyage?.info?.voy_d || voyage?.info?.voy || '';
  const _lV = voyage?.info?.voy_l || '';
  const _voys = [...new Set([modeDone?.hasD ? _dV : '', modeDone?.hasL ? _lV : ''].filter(Boolean).map((x) => x.toUpperCase()))];
  if (!_voys.length) { const _f = _dV || _lV || voyage?.info?.voy || ''; if (_f) _voys.push(_f.toUpperCase()); }
  return _vsl ? _voys : [];
}

//  선박 실 정책을 조합(LOLO+실확인)별로 — 순서 있는 조합 이름(keys)과 묶음(groups).
export function policyGroupsOf(shipPols) {
  const all = shipPolicyListOf(shipPols);   // 5.23-04: 코드·별칭으로 한 척(TNJP 중복)
  const groups = {};
  Object.entries(all).forEach(([k, pol]) => {
    const lbl = policyComboLabel(pol) || '일반';
    (groups[lbl] = groups[lbl] || []).push({ k, pol });
  });
  const order = ['일반', '엠티실 확인', '엠티실 부착', 'LOLO', 'LOLO+엠티실 확인', 'LOLO+엠티실 부착'];
  const keys = [...order.filter(o => groups[o]), ...Object.keys(groups).filter(g => !order.includes(g))];
  return { groups, keys };
}

//  카톡 예보가 어느 항차·칸에 저장되는가를 말하는 글 — 옛·새 예보 창 한 벌.
export function forecastTargetText(fc, match) {
  if (!match) return '연결할 항차를 못 찾음 — 수집기 등록 후 다시 시도하거나 항차를 먼저 만드세요';
  const isL = (fc.mode || 'loading') === 'loading';
  const slotVoy = isL ? match.info.voy_l : match.info.voy_d;
  const label = isL ? '선적' : '양하';
  return slotVoy
    ? `→ ${match.info.vsl} ${slotVoy} ${label}칸에 저장`
    : `→ ${match.info.vsl} 항차에 ${label}칸(${fc.voy || '항차번호 미인식'})을 만들고 저장합니다`;
}

// ── 5.82 / ConeOne 3.16 — 일정 글·도선 글·대수 한 벌. 검수앱 홈(옛·새)과 콘앱(mir-core.js 로 내보냄)이 같은 함수를 부른다(검수사 2026-12-26 «콘앱과 검수앱의 일정이 같아야 합니다»). ──

//  같은 배의 항차 수 — 둘 이상이면 planDate 없는 항차에 선박 단위 값(도선·PORT-MIS)을 붙이지 않는다(1.77-02).
export function shipCountOf(voyages) {
  const out = {};
  for (const v of Object.values(voyages || {})) {
    const s = String((v && (v.info || v._info) || {}).vsl || '').toUpperCase();
    if (s) out[s] = (out[s] || 0) + 1;
  }
  return out;
}

//  부두·선석 — PORT-MIS 신고(look = lookPortMis 결과)가 항차 값보다 먼저다(M5.82).
export function pierBerthOf(info, look) {
  const pm = (look && look.rec) || null;
  const raw = (pm && pm.berth) || shownBerthOf(info || {}, look);
  const berth = isValidBerth(raw) ? raw : '';
  return { pm, rawBerth: raw, berth, pier: (pm && pm.pier) || (info && info.pier) || getPierFromBerth(berth) || '' };
}

//  작업 시작·끝 한 벌(V9.34·V9.35·1.77-02·4.64-07 — useHome 에서 옮김). { etaMs, etdMs, src, shipWide }
export function scheduleOf({ info = {}, pier = '', pilotForecast = {}, pm = null, shipCount = {}, now = Date.now() } = {}) {
  const pd = String(info.planDate || '');
  const pdEta = pd ? parsePortMisDateTime(pd.split('~')[0].trim()) : null;
  const pdEtd = pd.includes('~') ? parsePortMisDateTime(pd.split('~')[1].trim()) : null;
  const vsl = String(info.vsl || '').toUpperCase();
  const shipWide = !(shipCount[vsl] > 1 && pdEta == null && pdEtd == null);
  const pf = shipWide ? (pilotForecast || {})[vsl] : null;
  const pmRec = shipWide ? pm : null;
  const pfArr = pf ? parsePortMisDateTime(pf.nextArr) : null;
  const cands = [
    { p: 3, src: 'plan', eta: pdEta, etd: pdEtd },
    { p: 2, src: 'pilot', eta: pfArr != null ? pfArr + pilotToWorkMin(pier) * 60000 : null, etd: pf ? parsePortMisDateTime(pf.nextDep) : null },
    { p: 1, src: 'portmis', eta: pmRec ? parsePortMisDateTime(pmRec.eta) : null, etd: pmRec ? parsePortMisDateTime(pmRec.etd) : null },
  ].filter((c) => c.eta != null || c.etd != null);
  const live = cands.filter((c) => (c.etd == null ? (c.eta == null || c.eta >= now) : c.etd >= now));
  const pick = live.length
    ? live.sort((a, b) => b.p - a.p || (a.eta ?? a.etd) - (b.eta ?? b.etd))[0]
    : (cands.sort((a, b) => (b.etd ?? b.eta ?? 0) - (a.etd ?? a.eta ?? 0))[0] || null);
  const planEta = pick && pick.eta == null ? pdEta : null;
  return { etaMs: pick ? (pick.eta ?? planEta) : null, etdMs: pick ? pick.etd : null, src: pick ? pick.src : '', shipWide };
}

const _whenTxt = (ms) => `${_dayShort(ms)} ${_hm2(ms)}`;   // «오늘 19:00» · «12/29 07:00» — 검수원이 익숙한 옛 홈 줄의 꼴

//  작업 시각 글 — 홈 줄과 콘앱 목록이 글자까지 같은 것. { start, end, text }
export function schedPartsOf(voyage, departBadge = null) {
  const dep = departBadge && departBadge.kind === 'depart' ? departBadge : null;
  const s0 = voyage?._etaMs ?? null;
  const e0 = dep ? dep.at : (voyage?._etdMs ?? null);
  if (s0 == null && e0 == null) return { start: '일정 미상', end: '', text: '일정 미상' };
  const start = s0 != null ? _whenTxt(s0) : '시작 미정';
  const end = `~ ${dep ? '출항 ' : ''}${e0 != null ? ((s0 != null && _dayShort(e0) === _dayShort(s0)) ? _hm2(e0) : _whenTxt(e0)) : '종료 미정'}${dep && dep.delayed ? ' · 지연' : ''}`;
  return { start, end, text: `${start} ${end}` };
}

//  도선 입출항 글 — 이 항차 것만. 입항은 작업 시작 48시간 전부터 작업 끝+12시간까지, 출항은 badgeRule.departOk(±12시간 · 작업 시작 뒤).
//    앞 항차의 출항 예보가 남은 배(OBWH 2829E·TNJP 26384E)는 빈 글. 작업 시각 글이 이미 «출항»을 말하면 출항은 되풀이하지 않는다.
export function pilotLineOf(voyage, pilotForecast = {}, departBadge = null) {
  if (!voyage || voyage._shipWide === false) return '';
  const r = (pilotForecast || {})[String((voyage.info || {}).vsl || '').toUpperCase()];
  const eta = voyage._etaMs ?? null, etd = voyage._etdMs ?? null;
  if (!r || (eta == null && etd == null)) return '';
  const arr = parsePortMisDateTime(r.nextArr), dep = parsePortMisDateTime(r.nextDep);
  const parts = [];
  if (arr != null && arr >= (eta ?? etd) - 48 * 3600000 && arr <= (etd ?? eta) + 12 * 3600000) parts.push(`입항 ${_whenTxt(arr)}`);
  if (!(departBadge && departBadge.kind === 'depart') && departOk(dep, eta, etd)) parts.push(`출항 ${_whenTxt(dep)}`);
  return parts.length ? `⚓ 도선 ${parts.join(' · ')}` : '';
}

//  자리를 모르는 평택분 컨 수 — 대수(units)에서 빼지 않고 따로 센다. 번호 없는 자리 그림(__SLOT_·가상번호)이 실번호 대신 서 있으면 그 수만큼은 자리가 온 것이다.
export function posMissingOf(section, mode, units) {
  if (!units || !units.size) return 0;
  const at = new Set(); let free = 0;
  for (const [k, c] of Object.entries(section?.ediContainers || {})) {
    if (!c || !c.bay || !c.tier || (c._mode && c._mode !== mode)) continue;
    const cn = c.cn || k;
    if (units.has(cn)) at.add(cn);
    else if ((String(cn).startsWith('__') || isVirtualCn(cn)) && isPyeongtaekPort(mode === 'discharge' ? c.pod : c.pol)) free += 1;
  }
  let miss = 0; for (const cn of units) if (!at.has(cn)) miss += 1;
  return Math.max(0, miss - free);
}

//  콘앱이 말하는 대수 — 홈과 같은 shipViewOf 한 벌의 막대 값(total·done)과 자리 모르는 수.
export function appCountsOf(voyage, pilotForecast = {}) {
  const sv = shipViewOf(voyage, pilotForecast);
  const side = (mode, st) => {
    if (sideCancelled(voyage.info, mode)) return { total: 0, done: 0, noPos: 0, units: [], cancelled: true };
    return { total: st.total, done: st.done, noPos: posMissingOf(voyage[mode], mode, st.units), units: [...(st.units || [])], cancelled: false };
  };
  return { discharge: side('discharge', sv.disStats), loading: side('loading', sv.loaStats), shift: sv.disStats.shiftCount || 0, departBadge: sv.departBadge };
}
