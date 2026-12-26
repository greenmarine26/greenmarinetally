// 자동 진단/경고 시스템 (M3.5.4)
// 자료 업로드 후 자동 호출 → 이상 징후 검출 → 경고 객체 배열 반환
//
// 경고 종류:
//   🔴 critical: 리퍼 온도 미입력, 위험물 정보 누락, IMDG 격리 위반, 클래스 8 홀드 선적(고려해운 규정 — 3.4)
//   🟡 warning:  카운트 차이, 풀/엠티 불일치, 규격 불일치
//   🔵 info:     실번호 불일치, X-RAY 매칭 안됨
//
// 결과 형식:
//   [
//     { level: 'critical'|'warning'|'info', code, msg, voice, count, details },
//     ...
//   ]

import { bundleRepsOf, isoOtHeightConflict, sealFormatAnomalies, ediSealMapOf, sealCheckOf, sealErrText, mfnItemsOf, cancelReqSetOf, mgnWord } from './utils.js';   // 4.27-01: 40피트 오픈탑 높이 갈림 = 점검요망(검수사 2026-10-15 14:31)
import { isoToLabel, isUnknownIso, isoConflictOf, isReeferContainer, isVirtualCn, isLuggageCn, isHoldTier, isPtkResolved, podConflictOf, isListOriginRecord } from './utils.js';   // 3.4: isHoldTier — 클래스 8 홀드 판정 한 벌
import { reconcileSources, reconBundleText, reconTermNum, reconUnknownText, reconTermLabel } from './sourceRecon.js';   // 4.22: 자료별 대조 한 벌
import { keySuspectText } from './keySlots.js';   // 5.64: 키자리
import { frBundlesOf, bundleDocOffText } from './tallyReport.js';   // 4.55: 터미널 묶음 목록(서류)과 앱 목록이 어긋나는 곳을 따로 알린다(양하·선적 모두)

// 평택 화물만 필터 (KRPTK 양하 또는 선적)
//  ★ 3.53 — **POD 확정을 반영한다**(utils 한 벌 `isPtkResolved`). 2차 시뮬 지적 2026-09-16 —
//    진단은 화면 목록을 안 쓰고 제 목록을 만드는데 raw `ediContainers.pod` 만 봤다. 그래서 수석이
//    확정해도 «리스트에 EDI 평택과 매칭 안되는 컨 1개» 가 그대로 떠, 검수사에게는
//    «눌렀는데 아무 일도 안 일어났다» 로 보였다(검수사 «갯수가 변경되어야만 계획과 맞습니다»).
function filterPyeongtaek(containers, mode, listRecords) {
  const _r = listRecords || {};
  return Object.values(containers).filter(c => {
    if (mode !== 'discharge' && mode !== 'loading') return true;
    const rec = _r[c.cn] || _r[String(c.cn || '').toUpperCase()] || null;
    return isPtkResolved(c, rec, mode);
  });
}

// 리퍼 컨테이너 추출 (rf 플래그 또는 ISO에 R)
//  ★ 3.47 — **검수사가 실물을 보고 확정한 컨은 그 확정이 이긴다.**
//    감사 실측 2026-09-14 — 확정은 `records` 에 들어가는데 진단은 `ediContainers` 를 **직접** 읽는다
//    (VoyagePage 가 진단용 목록을 따로 만들면서 온도·F/E 만 보강하고 특수화물 표시는 안 건드린다).
//    그래서 세관 42GP(드라이)로 확정해도 EDI 노드의 `rf:true` 가 남아 «풀 리퍼 온도 미입력» 이
//    계속 떴다 — 화면은 드라이인데 진단은 리퍼다(§4-4 갈림). 끌 방법이 없었다.
//    ⚠ 이 함수가 «화면 목록을 안 쓰는» 탓에 물린 것은 3.37(mkcon) 에 이어 **두 번째**다.
//      새 표시를 만들면 여기도 보는지 반드시 확인할 것.
function extractReefers(containers, listRecords) {
  return containers.filter(c => {
    const lr = (listRecords || {})[c.cn] || (listRecords || {})[String(c.cn).toUpperCase()] || null;
    if (lr && lr.iso_pick) return isReeferContainer({ ...c, iso: lr.iso, rf: lr.rf });
    return isReeferContainer(c);
  });
}

// 위험물 컨테이너 추출
function extractDg(containers) {
  return containers.filter(c => c.dg);
}

// ─── 메인 진단 함수 ───
// 인자:
//   ediContainers: { cn → {...} }  (EDI 파싱 결과, 평택 분만 필터된 상태 추천)
//   listRecords:   { cn → {sl, wt, eseal, ...} }
//   xrayList:      { cn → {} }
//   mode:          'discharge' | 'loading'
//   carrier:       선사 코드 (TDT에서)
//   sealPolicy:    선박 엠티 실 정책 (matchShipPolicy 결과) — M3.5.5
//   dg8HoldRule:   이 배에 «클래스 8 홀드 선적 금지» 규정이 걸리는가 (3.4 — 고려해운). **선박 이름은 여기서 알지 않는다** —
//                  판정은 utils.isKmtcShip 한 벌이 하고 부르는 쪽(VoyagePage)이 결과만 넣는다(sealPolicy·lugCns 와 같은 방식).
// 결과: 경고 배열
//  ★ 3.47 — 규격 불일치 한 줄 문구는 **한 벌**이다.
//    진단 패널·미르 답변이 각자 만들면 반드시 갈린다(규범 §4-4).
//    옛 자료(3.46 이하 저장분)는 `srcs` 가 없으므로 종전 두 칸으로 푼다.
export const isoConflictText = (w) => {
  if (!w) return '';
  if (Array.isArray(w.srcs) && w.srcs.length) {
    const t = w.srcs.map(x => `${x.name} ${x.spec || x.label}`).join(' / ');
    return isoOtHeightConflict(w.srcs) ? `점검요망 — ${t}` : t;   // 4.27-01: 오픈탑 높이 갈림
  }
  return (w.ediIso && w.lrIso) ? `EDI ${w.ediIso} / 리스트 ${w.lrIso}` : '';
};

export function runDiagnostics({ nowMs = 0, keepCns = [], ediContainers, listRecords, xrayList, mode, carrier, sealPolicy, lugCount = 0, lugCns = [], thruCns = [], shiftCns = [], dg8HoldRule = false, cancelReq = [], rfSkip = false, voyage = null, voyageKey = '', typoTwins = null }) {   // 4.22: voyage — 자료별 대조(항차 통째) · typoTwins — 리스트 번호 오타 짝(utils.listTypoTwins 결과, 호출부가 넘긴다)
  const alerts = [];
  // 1.56-03: 수화물 판정 한 벌 — 알려진 번호(LUGGAGE_CNS) + 이 항차에서 판정된 번호(lugCns, 양하 리스트-EDI 차이).
  //   수화물은 어느 검사에서도 검증 대상이 아니다(검수사 확정).
  const _lugSet = new Set((lugCns || []).map(c => String(c || '').trim().toUpperCase()));
  const _isLug = (cn) => isLuggageCn(cn) || _lugSet.has(String(cn || '').trim().toUpperCase());
  // ── TallyOne 2.94-01: **통과화물은 «EDI에 없는 컨»이 아니다.** (검수사 지적 2026-08-31) ──
  //   MCSC 635S 실측 — 「리스트에 EDI 평택과 매칭 안되는 컨 17개」 경고의 17대는 전부
  //   양하 EDI에 있고 POD 가 CNTXG(톈진)인 통과화물이었다. 26·34번에서 38번 데크로 옮겨 싣는
  //   재적부(시프팅)라 **선적 EDI 에 있을 수 없다.** 수화물과 같은 자리에서 뺀다.
  const _thruSet = new Set((thruCns || []).map(c => String(c || '').trim().toUpperCase()));
  const _isThru = (cn) => _thruSet.has(String(cn || '').trim().toUpperCase());
  //  ★ 4.34-03 — 시프팅 대상이 양하 리스트에 섞여 들어온 경우(MCAT 640N MRSU7262992 · 검수사 2026-10-18 «가끔 시프팅 대상이 양하리스트에 추가되는 경우»).
  //    시프팅 목록(utils.shiftingListOf — 리스트 ◆ 박스와 같은 한 벌)에 있는 컨은 «EDI 밖 추가»가 아니라 시프팅이다. 통과화물과 같은 자리에서 뺀다.
  const _shiftSet = new Set((shiftCns || []).map(c => String(c || '').trim().toUpperCase()));
  const _isShift = (cn) => _shiftSet.has(String(cn || '').trim().toUpperCase());
  //  ★ 4.48-01 — 선사 지시 본선 잔류(voyage.keepOnboard — utils.keepOnboardOf)는 «EDI 평택과 매칭 안 되는 컨» 이 아니다. 검수사 2026-10-24 17:05 «선사리스트와 EDI는 맞습니다.
  //    세관리스트와 틀린거죠 그걸 명시해야 합니다» · 17:06 «EDI 317 선사리스트 317 세관리스트 315 메일 수정 2건 변경 적용하면 315». 평택 양하분(EDI 평택 목록)이 두 대를 빼는데 리스트에는 남아 2개로 떴다.
  const _keepSet = new Set((keepCns || []).map(c => String(c || '').trim().toUpperCase()));
  const _isKeep = (cn) => _keepSet.has(String(cn || '').trim().toUpperCase());
  //  ★ 3.50-02: **선사 취소 요청분(수집기 info/amend.cancelReq)은 «EDI에 없는 컨» 이 아니다** — 빼야 할 컨이 아직 리스트에 남은 것이다.
  //    실측 SWSP 2609S — 캔슬 리스트 13대가 앱 리스트에 더해져 경고 13개. 경고 대신 «취소 요청 N대 리스트에 남아 있음» 안내로 가른다.
  const _cancSet = cancelReqSetOf(cancelReq || []);   // 5.43-01 02d: 취소 요청 집합 한 벌(utils)
  const _isCanc = (cn) => _cancSet.has(String(cn || '').replace(/[\s-]/g, '').toUpperCase());
  const ediArr = Object.values(ediContainers || {});
  const ediPtk = filterPyeongtaek(ediContainers || {}, mode, listRecords);   // 3.53: 확정 반영
  //  3.53: 그 컨이 «POD 를 고를 수 있는» 것인가 — 판정은 utils 한 벌(컨 상세와 같은 답).
  const _podAsk = (cn) => {
    const c = (ediContainers || {})[cn] || (ediContainers || {})[String(cn || '').toUpperCase()];
    const r = (listRecords || {})[cn] || (listRecords || {})[String(cn || '').toUpperCase()];
    return !!(c && r && podConflictOf(c.pod, r));
  };
  const ediCount = ediPtk.length;
  const listCount = Object.keys(listRecords || {}).length;
  const carrierLabel = carrier ? `${carrier}` : '';

  // ─── 🔴 1. 리퍼 온도 미입력 (양하 모드의 풀 리퍼만) ───
  // M3.71: 선적 모드는 검사 제외 (적재 전이라 온도 정보 없는 게 정상)
  // M3.73: 무게 추정 제거 - fe='F' 명시된 리퍼만 검사
  //   3.72-02: 리퍼 체크 안 하는 배(머스크 계열 · 선박 정책 «리퍼 체크 안 함»)는 이 알람을 만들지 않는다 — 판정은 utils.isReeferCheckSkipped 한 벌.
  if (mode === 'discharge' && !rfSkip) {
    const reefers = extractReefers(ediPtk, listRecords);   // 3.47: 확정 컨은 확정이 이긴다
    // 풀 리퍼만 추출 - fe='F'로 명시된 것만
    const fullReefers = reefers.filter(c => c.fe === 'F');
    if (fullReefers.length > 0) {
      const missingTmp = fullReefers.filter(c => {
        // M8.07: EDI에 온도 없으면(IFCSUM 등) 리스트(records)의 온도를 참조.
        //   RIZHAO처럼 온도가 검수용 엑셀에만 있는 선박 대응.
        const lr = (listRecords || {})[c.cn] || (listRecords || {})[String(c.cn).toUpperCase()] || {};
        const ediT = String(c.tmp || '').trim();
        const listT = String(lr.tmp || '').trim();
        const listMissing = lr.tmp_missing === true;
        // V9.20-04: 리퍼드라이(넌플러그) — 전원 안 꽂는 리퍼는 온도 자체가 없다 (PCSZ 2622E 실측)
        if (c.rfdry || lr.rfdry) return false;
        // V9.23: 제작컨테이너 — 컨 자체가 상품(빈 컨), 온도 없음이 정상 (RZOR R080E HSAP 실측)
        if (c.mkcon || lr.mkcon) return false;
        // 3.70-01: 수화물 — 온도 대상이 아니다(RZOR CICU9635360 42항차 온도 기록 0, 검수사 2026-09-30). 판정은 위 _isLug 한 벌.
        if (c.lugg || lr.lugg || _isLug(c.cn)) return false;
        // EDI·리스트 어느 쪽이든 유효 온도가 있으면 입력된 것으로 인정.
        if (ediT && !c.tmp_missing) return false;
        if (listT && !listMissing) return false;
        return true;  // 양쪽 다 없을 때만 미입력.
      });
      if (missingTmp.length > 0) {
        alerts.push({
          level: 'critical',
          code: 'reefer_no_temp',
          msg: `풀 리퍼 ${fullReefers.length}대 중 ${missingTmp.length}대 온도 미입력`,
          voice: `풀 리퍼 ${missingTmp.length}대 온도 미입력입니다. 현장 확인 필요`,
          count: missingTmp.length,
          details: missingTmp.map(c => ({ cn: c.cn, bay: c.bay, row: c.row, tier: c.tier })),
        });
      }
    }
  }
  // 선적 모드는 리퍼 온도 검사 X (현장에서 입력 단계)

  // ─── 🔴 1.5. M3.6: 알 수 없는 ISO 표기 검출 ───
  // 검수원이 사진 찍어 증거 남기고 1항사 확인 필요
  // M6.36: 진단 시점에도 listRecords로 ISO 보강 (베이 그리드 M6.21과 동일 정책)
  //   원인: 통과(transit) 컨테이너는 EDI에 ISO가 'XXXX' 또는 비표준으로 들어오는데
  //         LIST(PORT-MIS)에 정확한 ISO 있음 → 베이 그리드는 LIST 우선 보강 후 정상 표시
  //         그러나 diagnostics는 raw EDI만 봐서 unknown으로 잘못 카운트 (67대 경고)
  //   해결: 진단 전에 listRecords의 iso로 보강
  const ediPtkBoosted = ediPtk.map(c => {
    const r = (listRecords || {})[c.cn];
    if (r && r.iso) return { ...c, iso: r.iso };
    return c;
  });
  const unknownIsoConts = ediPtkBoosted.filter(c => isUnknownIso(c.iso));
  if (unknownIsoConts.length > 0) {
    alerts.push({
      level: 'critical',
      code: 'unknown_iso',
      msg: `알 수 없는 규격 표기 ${unknownIsoConts.length}대 - 사진 촬영 + 현장 확인 필요`,
      voice: `알 수 없는 규격 표기 ${unknownIsoConts.length}대 발견. 사진 촬영하고 1항사 확인 부탁드립니다`,
      count: unknownIsoConts.length,
      details: unknownIsoConts.map(c => ({
        cn: c.cn, bay: c.bay, row: c.row, tier: c.tier,
        iso: c.iso, label: isoToLabel(c.iso)
      })),
    });
  }

  // ─── 🔴 2. 위험물 정보 누락 ───
  const dgs = extractDg(ediPtk);
  if (dgs.length > 0) {
    const noClass = dgs.filter(c => !c.dgc);
    const noUn = dgs.filter(c => !c.un);
    if (noClass.length > 0) {
      alerts.push({
        level: 'critical',
        code: 'dg_no_class',
        msg: `위험물 ${dgs.length}대 중 ${noClass.length}대 클래스 정보 없음`,
        voice: `위험물 ${noClass.length}대 클래스 정보 누락입니다. 확인 필요`,
        count: noClass.length,
        details: noClass.map(c => ({ cn: c.cn, bay: c.bay, row: c.row, tier: c.tier })),
      });
    }
    if (noUn.length > 0) {
      alerts.push({
        level: 'warning',
        code: 'dg_no_un',
        msg: `위험물 ${noUn.length}대 UN 번호 미입력`,
        voice: `위험물 ${noUn.length}대 UN 번호 미입력입니다`,
        count: noUn.length,
        details: noUn.map(c => ({ cn: c.cn })),
      });
    }
  }

  // ─── 🔴 3. IMDG 격리 위반 (간이 검사) ───
  // 같은 슬롯/인접 슬롯에 격리 필요 클래스가 있는지
  // 격리 규정: 1↔여러, 4.1↔5, 5.1↔3 등 — 단순 동일 베이 내 클래스 3+5 인접만 검사
  if (dgs.length >= 2) {
    const baySlots = {};
    dgs.forEach(c => {
      const key = `${c.bay}-${c.row}`;
      if (!baySlots[key]) baySlots[key] = [];
      baySlots[key].push(c);
    });
    const violations = [];
    Object.entries(baySlots).forEach(([key, list]) => {
      if (list.length < 2) return;
      const classes = new Set(list.map(c => String(c.dgc || '').split('.')[0]));
      // 위험한 조합 (간이): 1+others, 3+5, 4+5, 3+4
      const hasDangerous =
        (classes.has('1') && classes.size > 1) ||
        (classes.has('3') && classes.has('5')) ||
        (classes.has('4') && classes.has('5')) ||
        (classes.has('3') && classes.has('4'));
      if (hasDangerous) {
        violations.push({ key, classes: [...classes].join('+'), list });
      }
    });
    if (violations.length > 0) {
      alerts.push({
        level: 'critical',
        code: 'imdg_violation',
        msg: `IMDG 격리 의심: ${violations.length}건`,
        voice: `위험물 격리 위반 의심 ${violations.length}건. 즉시 확인 필요`,
        count: violations.length,
        details: violations.map(v => ({
          location: v.key,
          classes: v.classes,
          containers: v.list.map(c => c.cn),
        })),
      });
    }
  }

  /* ─── 🔴 3-B. 클래스 8 홀드 선적 (선사 규정 — 3.4) ────────────────────────────────
       검수사 지시 2026-09-03(고려해운 공문 «평택 기항 선박 위험물(DG) 적재 및 S/I, PN 작성 업무 협조 요청»,
       09:44 접수) — *«고려선사는 홀드에 클래스 8이 선적이 되면 안된다는 말을 한것입니다.
       그러므로 고려선박만 알림을 띄워 주세요»*.
     ⚠ **선적 계획에만 건다.** 규정이 «실으면 안 된다»이고, 이미 실려 온 양하분은 우리가 바꿀 수 없다.
     ⚠ 모수는 `dgs`(c.dg)가 아니라 **클래스 표기(dgc)** 로 따로 고른다 — EDI 에 dg 플래그가 없고 dgc 만 오는 자료가 있다.
     ⚠ 기존 `imdg_violation`(위 3번)은 키가 `bay-row` 라 tier 를 안 본다. 거기에 얹지 않고 **별도 코드**로 세운다. */
  if (dg8HoldRule && mode === 'loading') {
    const hold8 = ediPtk.filter((c) => String(c.dgc || '').startsWith('8') && isHoldTier(c.tier));
    if (hold8.length > 0) {
      alerts.push({
        level: 'critical',
        code: 'dg8_hold',
        msg: `고려해운 규정 위반 — 클래스 8 홀드 선적 ${hold8.length}대`,
        voice: `클래스 8 위험물 ${hold8.length}대가 홀드에 잡혀 있습니다. 고려해운은 갑판 적재입니다. 즉시 확인 필요`,
        count: hold8.length,
        details: hold8.map((c) => ({
          cn: c.cn, bay: c.bay, row: c.row, tier: c.tier,
          un: c.un || '', dgc: c.dgc || '', pod: c.pod || '',
        })),
      });
    }
  }

  // ─── 🟡 3-C. 자료별 대조 (4.22) ───
  //  ★ 검수사 2026-10-10 07:52 «4개의 컨테이너가 무었인지 앱에 알림표기를 해주세요 부족한건 앱에서 보여주면서 넘치는건 안보여줌» ·
  //    07:53 «넘치거나 부족한거나 둘다 앱에 알림표기를 해야 주의 깊게 볼수있습니다. 컨넘버와 관련선사 표기 출발 항구등» ·
  //    08:08 «EDI와 선사요구메일 세관 터미널 등이 다 적용되어야 합니다. 자료없음, 어느쪽에 라도 있으면 표기를 알림표기 박스에 보여주세요».
  //    대조는 sourceRecon.reconcileSources 한 벌. 수화물·통과화물·선사 취소 요청분은 아래 4번과 같은 판정으로 뺀다(검증 대상이 아니거나 따로 안내한다).
  //    ⚠ 양하만 알린다 — 선적은 예약 자리·가상 E·CLL 부분본 규칙이 얽혀 홈 카드와 다른 수가 나온다(KBTR 2609W 실측 — 카드 «배정 272 ✓» 인데 리스트 207).
  //    아래 list_short·list_extra·cancel_pending 은 그대로 둔다(소리·수·연막이 걸려 있다) — 패널이 그 목록을 «자료별 대조 참고» 로 접는다.
  //    음성 — 같은 수를 리스트 부족·EDI 밖 경고가 이미 말하면 «어긋남 N대» 는 한 번만(그쪽)이다(맨 아래 정렬 앞에서 지운다).
  //    count 는 음성 서명(패널 code:count)용 — «완료·실적에만»(g5)은 작업이 진행되면 늘어나므로 뺀 수 + «번호 없음» 대수.
  let _recon = null;
  const _mgnSet = new Set();   // 5.28-04 — 자료별 대조가 MGN(목록엔 있으나 화물 없음) 신고 대상으로 본 컨 — «EDI에 없는 컨번호» 목록에도 같은 표기
  let _docOffTxt = '';   // 4.55 — 서류 기준 «터미널은 앱 − 서류 묶음 몫 이어야 한다» 와 실제가 다르면 그 문장(차이 0 이라 자료별 대조 줄이 안 서도 아래 bundle_doc 이 쓴다)
  if (voyage && mode === 'discharge') {
    const R = reconcileSources(voyage, mode, { nowMs, voyageKey, lug: _isLug, skip: (cn) => _isLug(cn) || _isThru(cn) || _isCanc(cn) || (mode === 'discharge' && _isShift(cn)) });
    //  ★ 5.64 — 키자리 의심(자료에 없는 20피트 빈 컨을 내림). 대수·MFN·신고 어디에도 안 들고 번호만 알린다 — 다시 실어야 한다(검수사 2026-12-22).
    if (R.keySus && R.keySus.length) alerts.push({ level: 'critical', code: 'key_suspect', msg: `🔑 ${keySuspectText(R.keySus.length)} · ${R.keySus.map((x) => x.cn).join(' · ')}`, voice: `키자리 의심 ${R.keySus.length}대, 다시 실어야 합니다`, count: R.keySus.length, details: R.keySus });
    _docOffTxt = (R.doc && R.doc.off) ? bundleDocOffText(R.doc, R.app, R.term.n) : '';
    (R.groups || []).forEach((g) => { if (g && g.code === 'MGN') (g.items || []).forEach((x) => { if (x && x.mgn) _mgnSet.add(String(x.cn || '').toUpperCase()); }); });
    //  ★ 4.54 — 앱 − 터미널 차이에서 «빈 FR 묶음»(터미널은 1대로 센다)이 설명하는 만큼은 어긋남이 아니다. gapOn 은 묶음으로 설명하고 남은 차이(gapRest)가 있을 때만 켠다.
    //    검수사 2026-10-26 19:17 «검수리스트는 182개가 맞는거고 동방은 176(+6)으로 표기하고 FR묶음 설명을 붙이면 됩니다»(282·276 의 오타로 읽음).
    const _bTxt = reconBundleText(R);
    const _bOn = !!_bTxt;
    const _gR = R.gapRest != null ? R.gapRest : R.gap;
    const gapOn = _gR != null && _gR !== 0;
    //  4.48-03 — 본선 잔류 지시는 예정이라 앱 수(R.app)는 자료대로(지시 컨 포함)다. 터미널과 차이가 없어도 지시가 있으면 자료별 대조 줄을 세운다(검수사 17:05 «세관리스트와 틀린거죠 그걸 명시해야 합니다»).
    const _hasKeep = (R.ref || []).some((x) => x && x.keep);
    const _kcN = (R.refConf || []).length;   // 4.53 — 선적 EDI 가 확정한 본선 잔류(평택 양하분에서 이미 빠짐 — 앱 수는 그만큼 터미널 배정표보다 적다)
    const _mfnN = (R.mfn && R.mfn.n) || 0;   // 4.58: MFN(화물은 있으나 적하목록 없음) — 앱 수(R.app)에 이미 든 것. 어긋남 수·번호 없음에는 섞지 않고 한 토막으로만 알린다
    if (R.total > 0 || gapOn || _hasKeep || _kcN > 0 || _bOn || _mfnN > 0) {
      const S = R.sources;
      const part = (label, x) => (x.has ? `${label} ${x.n}` : `${label} 자료 없음`);
      const carPart = R.carrierPartial ? `선사 리스트 일부 ${S.carrier.n}/${S.customs.n}` : part('선사 리스트', S.carrier);
      const gapTxt = gapOn ? `앱 ${R.app} (${_gR > 0 ? '+' : ''}${_gR})` : '';
      const unkTxt = reconUnknownText(R);
      const g5n = ((R.groups.find((g) => g.key === 'g5') || {}).items || []).length;
      const vTotal = R.total ? `자료별 대조 어긋남 ${R.total}대` : '';
      const vGap = gapOn ? `터미널과 ${Math.abs(_gR)}대 차이` : '';
      _recon = { R, vGap };
      //  ★ 4.48-01 — 선사 메일 수정(본선 잔류)이 들어간 항차는 자료마다 몇 대인지와 «메일 수정 N건 적용하면 앱 수» 를 밝힌다(검수사 17:06 원문 그대로의 꼴 · 17:07 «터미널에서 아직 선사메일을 보지 않았고 수정전»).
      //    감사(중-1) — 지시 아닌 참고(사람이 고른 POD 평택 아님)가 같이 있으면 그 수를 «적용하면» 앞에 따로 밝힌다(EDI 317 − 지시 2 − 참고 1 = 314 가 맞게 읽히게).
      //    감사(중-2) — 터미널 숫자와 앱 수 차이가 지시 대수와 다르면 «터미널 배정 318 · 앱 315 (-3)»(종전 꼴 — 부호는 앱 − 터미널)로 적는다.
      const _kRef = (R.ref || []).filter((x) => x && x.keep);
      const _oRefN = (R.ref || []).length - _kRef.length;
      const _kPods = [...new Set(_kRef.map((x) => String(x.pick || '').split(' · ')[0]).filter(Boolean))].join('·');
      const _kMail = `선사 메일 수정 ${_kRef.length}건(본선 잔류${_kPods ? ' ' + _kPods : ''} — 평택에서 안 내림)`;
      //  4.48-03 — 앱 수(R.app)는 자료대로(지시 컨 포함 — 예정). «적용하면» 수는 앱 수에서 앱 안의 지시 컨·참고 컨을 뺀 앱 예상(_kApp)이다.
      const _kInApp = (R.ref || []).filter((x) => x && x.inApp).length;
      const _kApp = R.app - _kInApp;
      const _kTN = (R.term && R.term.n) || 0;
      const _kTermPre = !!(_kRef.length && _kTN && _kInApp > 0 && _kTN === R.app + _kcN);       // 터미널 = 자료(선사 메일 수정 전 숫자 그대로)
      const _kTermApplied = !!(_kRef.length && _kTN && _kInApp > 0 && _kTN === _kApp);   // 터미널이 먼저 선사 메일을 반영 — EDI·리스트 수정본 대기
      const _kTerm = _kTermPre ? ` · ${reconTermLabel(R.term.basis)} ${R.term.n}(터미널은 아직 선사 메일 수정 전)`
        : _kTermApplied ? ` · ${reconTermLabel(R.term.basis)} ${R.term.n}(터미널은 선사 메일 반영 — EDI·리스트 수정본 대기)`
        : gapOn ? ` · ${reconTermLabel(R.term.basis)} ${reconTermNum(R)} · 앱 ${R.app} (${_gR > 0 ? '+' : ''}${_gR})` : '';
      //  ★ 4.53 — 선적 EDI 가 확정한 본선 잔류 — «적용해 앱 N» 은 이미 확정이 빠진 수다. 터미널 배정이 앱 + 확정 대수면 «아직 반영 전».
      const _kcMail = _kcN ? `선사 지시 본선 잔류 확정 ${_kcN}건(선적 EDI 에 실림 — 평택에서 안 내림)` : '';
      const _kcTermPre = !!(_kcN && _kTN && _kTN === R.app + _kcN);
      const _kcTerm = _kcTermPre ? ` · ${reconTermLabel(R.term.basis)} ${R.term.n}(터미널은 아직 반영 전)` : '';
      const _kcOnly = !!(_kcN && !_kRef.length);
      const _kcTxt = _kcOnly ? `${part('EDI', S.edi)} · ${part('선사 리스트', S.carrier)} · ${part('세관 리스트', S.customs)} · ${_kcMail}${_oRefN ? ` · POD 확정 평택 아님 ${_oRefN}대` : ''} 적용해 앱 ${R.app}${_kcTerm || (gapOn ? ` · ${reconTermLabel(R.term.basis)} ${reconTermNum(R)} · 앱 ${R.app} (${_gR > 0 ? '+' : ''}${_gR})` : '')}` : '';
      const _kTxt = _kRef.length
        ? `${part('EDI', S.edi)} · ${part('선사 리스트', S.carrier)} · ${part('세관 리스트', S.customs)} · ${_kMail}${_oRefN ? ` · POD 확정 평택 아님 ${_oRefN}대` : ''}${_kcN ? ` · ${_kcMail}` : ''} 적용하면 ${_kApp}${_kTerm}`
        : _kcTxt;
      if (_kTermPre) _recon.vGap = `선사 메일 수정 ${_kRef.length}건, 터미널은 아직 수정 전`;
      else if (_kcOnly && _kcTermPre) _recon.vGap = `선사 지시 본선 잔류 확정 ${_kcN}건, 터미널은 아직 반영 전`;
      else if (_kTermApplied) _recon.vGap = `선사 메일 수정 ${_kRef.length}건, 터미널은 반영, 자료 수정본 대기`;
      //  감사(하-1) — 다른 어긋남이 같이 있으면 종전 머리줄 · 어긋남 N대 뒤에 «메일 수정 N건 … 적용하면 앱 N» 을 앱 수 앞에 붙인다(«적용» 으로 끝나 흐리던 꼴).
      const _kTot = _kRef.length
        ? ` · ${_kMail}${_oRefN ? ` · POD 확정 평택 아님 ${_oRefN}대` : ''}${_kcN ? ` · ${_kcMail}` : ''} 적용하면 앱 ${_kApp}${_kTerm}`
        : (_kcN ? ` · ${_kcMail}${_kcTerm || (gapTxt ? ` · ${gapTxt}` : '')}` : (gapTxt ? ` · ${gapTxt}` : ''));
      //  ★ 4.54 — 빈 FR 묶음: «터미널 배정 276(+6) = 앱 282 · 빈 FR 4대 한 묶음 2곳 — 터미널은 한 묶음을 1대로 세어 6대 적게 셈 (…)». 묶음만으로 차이가 설명되고 다른 어긋남·본선 잔류가 없으면 경고가 아니라 정보(경고 표시 없음 · 묶음 몫의 부분합으로 맞아떨어지는 차이만).
      const _swN = (R.swap || []).length;   // 5.43-01: 맞바꿈 의심(MFN ↔ MGN 후보)이 있으면 정보가 아니라 경고
      const _bOnly = (_bOn || _mfnN > 0) && !gapOn && R.total === 0 && !_hasKeep && !_kcN && !(R.mfn && R.mfn.china) && !_swN;   // 4.58: MFN 만 있고 중국행이 없으면 정보
      //  ★ 4.58 — MFN 토막: «MFN 44대(중국행 34 · 평택행 10 · 재적재 1) — 앱 278 = 리스트 234 + MFN 44». 중국행이 있으면 경고(주의 대상 — 확정되면 정상 양하로), 없으면 정보.
      const _mfnTxt = _mfnN ? `MFN ${_mfnN}대(화물은 있으나 양하 리스트에 없음${R.mfn.china ? ` · 중국행 ${R.mfn.china}대 주의` : ''}${R.mfn.reloadOut ? ` · 재적재 ${R.mfn.reloadOut}대는 양하에서 뺌` : ''}${R.mfn.reload ? ` · 재적재 예정 ${R.mfn.reload}대 포함(양하 확인 전)` : ''}) — 앱 ${R.app} = 리스트 ${R.mfn.listN}${R.mfn.extraN > 0 ? ` + 추가분 ${R.mfn.extraN}` : ''} + MFN ${_mfnN}` : '';
      const _swTxt = _swN ? `${R.swap.every((p) => p.confirmed) ? '맞바꿈' : '맞바꿈 의심'} ${_swN}건(${R.swap.map((p) => (p.mfn ? `${mgnWord(p)} ${p.mgn} ↔ MFN ${p.mfn} · 베이 ${p.label}` : `${mgnWord(p)} ${p.mgn}(터미널 양하 계획에 없음) · 베이 ${p.label}`)).join(' / ')})` : '';   // 02f-3: 확정 뒤 «후보» 안 씀   // 5.43-01
      const _bTail = (_bOn ? ` · ${_bTxt}` : '') + (_mfnTxt ? ` · ${_mfnTxt}` : '') + (_swTxt ? ` · ${_swTxt}` : '');
      const _plainTxt = (_bOn || (_mfnN > 0 && !gapOn))
        ? (R.term.basis ? `${reconTermLabel(R.term.basis)} ${reconTermNum(R)}${gapOn ? ` · ${gapTxt}` : ` = 앱 ${R.app}`}` : `앱 ${R.app}`)
        : `${reconTermLabel(R.term.basis)} ${R.term.n} · ${gapTxt}`;
      alerts.push({
        level: _bOnly ? 'info' : 'warning',
        code: 'source_recon',
        msg: R.total > 0
          ? `자료별 대조 — ${[part('터미널 배정', S.plan), part('본선현황', S.qc), part('EDI', S.edi), part('세관', S.customs), carPart, `실적 ${S.term.n}`].join(' · ')} — 어긋남 ${R.total}대${_kTot}${_bTail}${unkTxt ? ` · ${unkTxt}` : ''}`
          : _kTxt ? `자료별 대조 — ${_kTxt}${_bTail}${unkTxt ? ` · ${unkTxt}` : ''}`
          : `${_plainTxt}${_bTail}${unkTxt ? ` · ${unkTxt}` : ''}`,
        voice: _bOnly ? '' : [vTotal, _recon.vGap, (R.mfn && R.mfn.china) ? `MFN 중국행 ${R.mfn.china}대 주의` : '', _swN ? `${R.swap.every((p) => p.confirmed) ? '맞바꿈' : '맞바꿈 의심'} ${_swN}건` : ''].filter(Boolean).join(', '),   // 02f-3
        count: (R.total - g5n) + R.unknown + _swN,   // 5.43-01: 맞바꿈 의심 건수
        details: R,
      });
    }
    //  5.35-01 — 벌크 화물(R.bulk — 컨테이너 아님, 수석 마감텔리 Bulk 줄)은 알림을 만들지 않는다. 정보 알림 하나만 있어도 «이상없음» 줄이 가려지고 «정보 확인» 음성이 매 항차 나와
    //    «매번 뜨는 알림을 없앤다» 는 이번 판의 뜻과 어긋난다(감사 중-1). 자료는 R.bulk 에 남는다.
  }

  // ─── 🟡 4. EDI vs 리스트 카운트 차이 ───
  // M3.5.4-fix2: 평택 EDI 기준으로만 비교
  //   - listCount = 리스트 전체가 아니라, 진짜 컨번호만 카운트
  //   - 매칭된 컨테이너 (EDI 평택 ∩ 리스트) 기준
  if (ediCount > 0) {
    // 진짜 컨번호만 (4자영문+7자숫자) — 단, EDI에 실제 존재하는 컨번호는
    // 비표준(SOC 자가번호 SAWTBP004 등)이어도 노이즈가 아닌 실 컨테이너이므로 포함.
    // M8.07: EDI는 비표준 컨번호도 세는데(ediCount) 리스트만 표준형으로 거르면
    //   같은 컨이 한쪽에만 잡혀 "1개 부족" 오탐 발생. EDI 매칭분은 형식 무관 인정.
    // M8.07: 컨번호 정규화(공백제거·대문자)로 비교 — 미세 표기차로 인한 매칭 오탐 방지.
    const normCn = (s) => String(s || '').replace(/[\s\-]/g, '').toUpperCase();
    const ediPtkCnSet = new Set(ediPtk.map(c => normCn(c.cn)));
    const validListCns = Object.keys(listRecords || {}).filter(cn =>
      /^[A-Z]{4}\d{7}$/i.test(cn) || ediPtkCnSet.has(normCn(cn)));
    const realListCount = validListCns.length;
    const matchedCount = validListCns.filter(cn => ediPtkCnSet.has(normCn(cn))).length;
    // V9.04-02: 가상(더미) 컨번호 분리 — MCSN 629S 사건 2026-07-18 (isVirtualCn = ISO 6346 규칙).
    //   EDI의 엠티 예약자리(DUME·CASP 더미)는 '리스트 부족' 대상이 아니고,
    //   리스트의 엠티 실번호(E확정)가 그 자리를 채우는 짝 — 부족·불일치 경고에서 제외.
    const virtualEdiCount = ediPtk.filter(c => isVirtualCn(c.cn)).length;
    const realEdiCount = ediCount - virtualEdiCount;

    //  4.59-03 — MFN(터미널이 내리라는 지시는 있으나 메일 양하 리스트에 없는 컨)는 «리스트 부족» 이 아니라 이미 아는 MFN 이다.
    //    검수사 2026-10-31 18:33 «MFN 44개가 전부 엠티라고 하지 않았나요? 알면서도 이런 메시지를?» — 642N 은 EDI 278 − 매칭 234 = «44개 부족» 이 떴다(그 44대가 mfnList 와 같은 컨).
    //    MFN 은 자료별 대조 줄(source_recon)이 따로 말한다. 여기서는 MFN 컨을 부족 수·목록에서 뺀다(양하만 — mfnList 는 양하 노드).
    const _mfnCn = new Set(mode === 'discharge' ? Object.keys(mfnItemsOf(voyage)).map(normCn) : []);
    const _mfnMiss = _mfnCn.size
      ? ediPtk.filter((c) => !isVirtualCn(c.cn) && _mfnCn.has(normCn(c.cn)) && !validListCns.some((l) => normCn(l) === normCn(c.cn))).length
      : 0;
    if (realListCount > 0) {
      const diff = realEdiCount - matchedCount - _mfnMiss;
      const carrierStr = carrierLabel ? ` ${carrierLabel}` : '';
      if (diff > 0) {
        // M8.07: 어떤 컨번호가 부족한지 명시 — EDI 평택엔 있는데 리스트에 없는 컨.
        //   기존엔 카운트만 알려줘 검수사·디버깅 모두 어떤 컨인지 못 찾음.
        const listCnSet = new Set(validListCns.map(cn => normCn(cn)));
        // V9.04-02: 가상 자리는 부족 목록에서 제외 (CASP0000001… 77대가 '부족'으로 뜨던 오탐)
        const missingCns = ediPtk
          .filter(c => !isVirtualCn(c.cn) && !listCnSet.has(normCn(c.cn)) && !_mfnCn.has(normCn(c.cn)))
          .map(c => ({ cn: c.cn, iso: c.iso || '', fe: c.fe || '', sl: c.sl || '' }));
        const missingPreview = missingCns.slice(0, 10).map(m => m.cn).join(', ');
        alerts.push({
          level: 'warning',
          code: 'list_short',
          msg: `EDI 실번호 ${realEdiCount}대 중 리스트 매칭 ${matchedCount}대 (${diff}개 부족)${missingPreview ? ` — ${missingPreview}` : ''}`,
          voice: `${carrierStr ? carrierStr + ' ' : ''}EDI 실번호 ${realEdiCount}개인데 리스트 매칭 ${matchedCount}개입니다. ${diff}개 부족합니다. 리스트 보완 필요`,
          count: diff,
          details: { ediCount, realEdiCount, virtualEdiCount, listCount: realListCount, matchedCount, diff, missing: missingCns, mfnExcluded: _mfnMiss },
        });
      }
      // 리스트에는 있는데 EDI 평택에 없는 컨 (통과화물이거나 다른 항차)
      let extraCns = validListCns.filter(cn => !ediPtkCnSet.has(cn.toUpperCase()));
      //  ★ 3.50-02: **취소 요청분을 맨 먼저 가른다** — 가상 E 자리(아래 empty_confirmed)가 fe≠F 인 EDI 밖 리스트분을 «E확정» 으로 삼키므로,
      //    엠티 캔슬 리스트(전부 fe=E)가 그 뒤에 서면 취소분이 총 대수를 부풀리고 안내가 안 뜬다(감사 실측). 경고가 아니라 «아직 남아 있음» 안내다.
      const cancFound = extraCns.filter(cn => _isCanc(cn));
      extraCns = extraCns.filter(cn => !_isCanc(cn));
      if (cancFound.length > 0) {
        alerts.push({
          level: 'info',
          code: 'cancel_pending',
          msg: `선사 취소 요청 ${cancFound.length}대가 리스트에 남아 있음 — 캔슬 리스트를 올리면 빠집니다`,
          voice: '',
          count: cancFound.length,
          details: { cancelCns: cancFound, ediCount, realEdiCount, listCount: realListCount, matchedCount },   // 4.22: 전부 싣는다 — 패널이 10건 뒤를 «나머지 보기» 로 펼친다
        });
      }
      //  4.48-01: 선사 지시 본선 잔류 — 평택 양하분에서 뺀 컨이 리스트에 남아 있는 것이다. 재감사(하-1) — 취소 요청분처럼 가상 E 확정보다 먼저 가른다(RZOR R064E 꼴 — 지시 컨이 «E확정»으로 먹혔다). «매칭 안 되는 컨» 이 아니다(자료별 대조가 밝힌다).
      const keepFound = mode === 'discharge' ? extraCns.filter(cn => _isKeep(cn) && !_isShift(cn)) : [];   // 3차 감사(하-1): 플래너가 확정해 시프팅에 든 지시 컨은 아래 «시프팅으로 셈» 줄로(4.48 과 같은 말 · 검수사 13:09 «플래너가 확정하면 그떄 같이 바뀌게»)
      extraCns = extraCns.filter(cn => !keepFound.includes(cn));
      if (keepFound.length > 0 && !(_recon && _recon.R && (_recon.R.ref || []).some((x) => x && x.keep))) {
        alerts.push({
          level: 'info',
          code: 'keep_onboard',
          msg: `선사 메일 수정 ${keepFound.length}건 — 본선 잔류 예정(평택에서 안 내림 · 확정 아님) · 평택 양하 대수는 자료대로`,   // 4.48-03: 예정 — 빼지 않는다   // 감사(하-2) — 자료마다 어떤지는 단정하지 않는다(EDI 가 이미 고쳐 올 수 있다)
          voice: '',
          count: keepFound.length,
          details: { keepCns: keepFound },
        });
      }
      // V9.04-02: 가상 자리(virtualEdiCount>0)가 있으면, EDI밖 리스트분 중 fe≠'F'는
      //   그 자리를 채우는 엠티 확정분(E확정) — 경고가 아니라 info로 분리 (629S: 187개 이중 경고 소멸).
      let emptyConfirmedCount = 0;
      if (virtualEdiCount > 0) {
        const isE = (cn) => String(listRecords?.[cn]?.fe || '').toUpperCase() !== 'F';
        emptyConfirmedCount = extraCns.filter(isE).length;
        extraCns = extraCns.filter(cn => !isE(cn));
        alerts.push({
          level: 'info',
          code: 'empty_confirmed',
          msg: `실 ${realEdiCount} + E확정 ${emptyConfirmedCount} = 총 ${realEdiCount + emptyConfirmedCount}` + (emptyConfirmedCount ? '' : ` (가상E 예약 ${virtualEdiCount}자리 — 확정 대기)`),
          voice: '',
          count: emptyConfirmedCount,
          details: { virtualEdiCount, emptyConfirmedCount, realEdiCount },
        });
      }
      // ── 1.56-02: **수화물(LUGGAGE)은 검증 대상이 아니다** (검수사 확정 2026-08-12 —
      //   "수화물 컨테이너라고 어제도 설명 드렸고 이미 양하리스트에도 별도 1개를 표시하고 있습니다.
      //    그러므로 선적에도 같이 별도 1개를 표기하고 저 메시지는 없어야 할것입니다.")
      //   EDI로 오지 않는 것이 정상 — 경고에서 빼고 info 로 따로 센다. 번호는 항차마다 바뀌므로
      //   ① 알려진 번호(isLuggageCn) ② 선박 상시 대수(lugCount) 이내의 잔여 — 두 겹으로 잡는다.
      const thruFound = extraCns.filter(cn => _isThru(cn));
      extraCns = extraCns.filter(cn => !_isThru(cn));       // 2.94-01: 통과화물 먼저 뺀다
      const shiftFound = mode === 'discharge' ? extraCns.filter(cn => _isShift(cn)) : [];   // 4.34-03: 시프팅 대상 — 양하 리스트에 섞여 든 것
      extraCns = extraCns.filter(cn => !shiftFound.includes(cn));
      if (shiftFound.length > 0) {
        alerts.push({
          level: 'info',
          code: 'shift_in_list',
          msg: `시프팅 대상 ${shiftFound.length}대가 양하 리스트에도 있음 — 시프팅으로 셈`,
          voice: '',
          count: shiftFound.length,
          details: { shiftCns: shiftFound },
        });
      }
      //  ★ 5.47 — 빈 FR 묶음 나머지는 «EDI 밖 리스트분» 이 아니다. 터미널 EDI 는 묶음마다 대표번호 한 대만 싣고(PCSZ 2637E 13묶음 · EDI 437 · 세관 476)
      //    나머지는 대표번호와 함께 내린다 — 검수사 2026-12-08 23:30 «일단 리스트건부터 수정하고 양하완료 처리 수정 바랍니다».
      //    판정은 utils.bundleRepsOf 한 벌(묶음 목록에서 그 방향 EDI 에 한 대만 든 묶음의 나머지). 경고가 아니라 안내다.
      let bundleOthers = [];
      try {
        const _bo = new Set();
        for (const b of bundleRepsOf(voyage, mode)) for (const cn of b.others) _bo.add(cn);
        bundleOthers = extraCns.filter(cn => _bo.has(String(cn || '').toUpperCase()));
      } catch (e) { console.warn('[빈 FR 묶음 나머지] 판정 실패(경고 그대로):', e && e.message); }
      if (bundleOthers.length > 0) {
        extraCns = extraCns.filter(cn => !bundleOthers.includes(cn));
        const _bn = (() => { try { return bundleRepsOf(voyage, mode).length; } catch (e) { return 0; } })();
        alerts.push({
          level: 'info',
          code: 'bundle_member',
          msg: `빈 FR 묶음 ${_bn}곳 — EDI 는 대표번호 한 대씩, 나머지 ${bundleOthers.length}대는 대표번호를 완료하면 함께 완료`,
          voice: '',
          count: bundleOthers.length,
          details: { bundleCns: bundleOthers },
        });
      }
      let lugFound = extraCns.filter(cn => _isLug(cn));
      extraCns = extraCns.filter(cn => !_isLug(cn));
      const lugRemain = Math.max(0, (lugCount || 0) - lugFound.length);
      if (lugRemain > 0 && extraCns.length > 0 && extraCns.length <= lugRemain) {
        lugFound = [...lugFound, ...extraCns];
        extraCns = [];
      }
      if (lugFound.length > 0) {
        alerts.push({
          level: 'info',
          code: 'luggage',
          msg: `수화물 컨 ${lugFound.length}대 별도 — EDI 미포함이 정상`,
          voice: '',
          count: lugFound.length,
          details: { lugCns: lugFound },
        });
      }
      // ⛔ 2.94-02: **통과화물 대수를 화면에 세지 않는다.** (검수사 지적 2026-08-31)
      //   원문 — *"통과화물 17대는 보여서 안되는것입니다 … 17대라는것은 근거가?"*
      //   실측 MCSC 635S — 이 배의 통과화물은 **880대**다(양하 EDI 1,159 중 POD≠평택).
      //   시프팅 95도 그 880 안에 있다. 선적 records 에 어쩌다 섞여 든 17대만 골라
      //   「통과화물 17대」라 부르면 **거짓 숫자**다. 평택 선적이 아니니 조용히 빼기만 한다.
      if (extraCns.length > 0) {
        alerts.push({
          level: 'warning',
          code: 'list_extra',
          msg: `리스트에 EDI 평택과 매칭 안되는 컨 ${extraCns.length}개`,
          voice: `리스트에 EDI에 없는 컨테이너가 ${extraCns.length}개 있습니다. 확인 필요`,
          count: extraCns.length,
          //  ★ 3.53 — **POD 가 갈리는 컨을 맨 앞으로 올린다.** 재감사 실측 2026-09-16 —
          //    KSKM 2617N 의 `extraCns` 는 59건이고 앞 10건에 정작 그 컨(`SEGU2430571`)이 없어,
          //    검수사가 말한 «둘 중 한 군데» 의 한쪽이 그 건에 못 닿았다. **순서**를 바꿔 갈리는 컨을 앞 10줄에 둔다.
          //    (4.22 — 20 자르기는 없앴다. 패널이 10줄 뒤를 «… 외 N건 — 나머지 보기» 로 펼친다.)
          details: { extraCns: [...extraCns].sort((a, b) => (_podAsk(b) ? 1 : 0) - (_podAsk(a) ? 1 : 0)),   // 4.22: 20 자르기 없앰 — 패널이 «나머지 보기» 로 펼친다
            podAskCns: extraCns.filter(_podAsk),   // 눌러서 고칠 수 있는 것만 따로 — 패널이 라벨을 가른다
            mgnCns: extraCns.filter((cn) => _mgnSet.has(String(cn || '').toUpperCase())),   // 5.28-04 MGN 신고 대상(작업 시작 뒤 완료·실적 없음)
            ediCount, realEdiCount, listCount: realListCount, matchedCount },   // 3.50-02: 패널의 «EDI ?대 / 리스트 ?대» 가 이 셋을 읽는다
        });
      }
    }
  }

  // ─── 🟡 5. EDI ↔ 리스트 대조 — TallyOne 1.23: **풀/엠티와 규격만 본다** ───
  //
  // 무게 대조는 없앴다(검수사 확정 2026-08-07 — "그냥 쉽게 가죠. EDI와 리스트 무게 비교를
  //   하지 마세요. 그냥 풀 엠티만 비교해주세요"). 종전 `무게 큰 차이 N건 (5톤 이상 -
  //   풀/엠티 구분 확인 필요)` 은 실 자료 17항차에서 **한 번도 맞은 적이 없었다** — 72건 전부
  //   양쪽 다 F 였다. 무게가 벌어지는 이유는 여럿이고(선사 서류 방식·신고중량·톤 표기) 그 중
  //   무엇인지 자료만으로는 못 가린다. 원인을 지어내면 검수사가 매번 되물어야 한다(오답 2건).
  //
  // ⛔ 되살리지 마라 — 무게 차이 자체는 이상이 아니다.
  //   **20ft 도 30톤까지 싣고, 20ft 가 40ft 보다 무거울 수도 있다**(40ft 에 부피만 큰 가벼운
  //   화물을 넣기도 한다). 같은 B/L 에서 규격이 섞였는데 무게가 같은 것도 정상이다.
  //
  // ⚠ 무게 비교가 살아 있는 곳은 따로 있다 — **트윈 작업 가능 여부**(nlSearch.js
  //   `TWIN_MAX_TOTAL_KG` 합 55톤 · `TWIN_DIFF_LIMITS` 차이 PNCT 14톤/PCTC 20톤).
  //   그건 두 컨테이너끼리 비교하는 것이라 성격이 다르다. 건드리지 마라.
  const feOf = (x) => {
    const v = String(x?.fe ?? x?.st ?? '').trim().toUpperCase().slice(0, 1);
    return (v === 'F' || v === 'E') ? v : '';
  };
  // 규격은 사람이 읽는 라벨로 맞춰 본다 — `43DC`·`45GP`·`40HC` 처럼 표기가 제각각이라
  //   원문 문자열끼리 비교하면 멀쩡한 것도 다르다고 나온다.
  const isoKey = (x) => {
    if (!x || isUnknownIso(x)) return '';
    return String(isoToLabel(x) || '').replace(/\s/g, '').toUpperCase();
  };
  const feConf = [], isoConf = [];
  //  ★ 3.47 — 규격은 **EDI · 선사리스트 · 세관리스트 세 곳**을 나란히 본다.
  //    검수사 2026-09-14 «확인대상이 EDI : 선사리스트 : 세관리스트 3곳입니다. 만약 불일치가
  //    나온다면 이들은 실물을 보기전에는 확정할수 없습니다.»
  //    ⚠ 종전에는 EDI ↔ `lr.iso` 두 자리만 봤는데, `lr.iso` 는 **셋이 돌려쓰는 한 칸**이라
  //      세관 규격이 빈칸으로 들어오면 그 자리가 EDI 값으로 메워져 **EDI 와 EDI 를 비교**했다.
  //      그래서 ATPR 2641E 에서 세관이 «40HC» 라 한 10대가 «불일치 0» 으로 지나갔다.
  //    이제 출처마다 제 칸이 있다 — 선사 `iso_carrier` · 세관 `iso_customs` (utils.js 파서).
  //    ⛔ 옛 항차(3.46 이하 저장분)는 제 칸이 없어 **EDI 한 자리뿐이라 알림이 안 뜬다.**
  //      세관·선사 파일을 다시 올리면 뜬다(검수사에게 통보함 2026-09-14). `lr.iso` 로 메우지 않는다 —
  //      그 칸이 누가 쓴 값인지 모르는 것이 이 사고의 뿌리였다.
  ediPtk.forEach(c => {
    const lr = listRecords?.[c.cn];
    if (!lr) return;
    //  ★ 5.35-01 — 수화물은 풀/엠티·규격 대조 대상이 아니다. 수석 마감텔리는 수화물을 «(Lug)» 줄에 따로 센다 — OBWH 는 양하 «20ft Full CNTR (Lug)»·선적 «20ft Empty CNTR (Lug)»
    //    (2691E·2785E·2795E~2805E 일곱 항차 같음 — 양하 EDI F · 세관 E 중량 0). 매 항차 SPSU2042317/2042322 가 «풀/엠티 불일치 1» 로 떴다(검수사 2026-12-02 «매번 생기는 수화물건»).
    if (_isLug(c.cn)) return;
    const base = { cn: c.cn, bay: c.bay, row: c.row, tier: c.tier };
    const fe1 = feOf(c), fe2 = feOf(lr);
    if (fe1 && fe2 && fe1 !== fe2) feConf.push({ ...base, ediFe: fe1, lrFe: fe2 });

    //  (고른 컨은 isoConflictOf 가 걸러 낸다 — 문지기는 거기 한 곳이다.)
    //  ⚠ EDI 자리는 **제 칸(`iso_edi`)만** 본다 — 화면 둘과 **같은 규칙**이어야 한다.
    //    감사 지적 2026-09-14: 여기만 `c.iso` 로 메웠더니 제 칸 없는 항차에서 «진단은 10건인데
    //    카드엔 고르기 0» 이 됐다. 여기서 `c.iso` 가 EDI 인 것은 사실이지만, **화면이 못 따라오는
    //    사실은 알림으로 쓰면 안 된다.** 셋이 같은 것을 보는 것이 먼저다.
    const srcs = isoConflictOf(c.iso_edi, lr);   // utils 한 벌 — 작업카드·컨 상세도 같은 것을 부른다
    if (!srcs) return;
    //  옛 칸(ediIso·lrIso)에는 EDI 와 **실제로 다른** 출처를 담는다 — 같은 값 둘을 담으면
    //    그 칸을 읽는 옛 화면이 «EDI 42GP / 리스트 42GP» 라는 말이 안 되는 줄을 낸다(2차 시뮬 지적).
    const _e = srcs.find(x => x.k === 'edi');
    const _ca = srcs.find(x => x.k !== 'edi' && (!_e || x.spec !== _e.spec)) || srcs.find(x => x.k !== 'edi') || srcs[0];
    isoConf.push({
      ...base,
      srcs,
      // 종전 화면이 읽던 칸 — 지우지 않는다(미르 답변·옛 저장분이 부른다).
      ediIso: c.iso_edi || c.iso || c.tp, lrIso: _ca.raw,
      ediLabel: isoKey(c.iso_edi || c.iso || c.tp), lrLabel: _ca.label,   // 옛 칸은 있는 대로 채운다(표시용)
    });
  });
  if (feConf.length > 0) {
    alerts.push({
      level: 'warning',
      code: 'fe_conflict',
      msg: `풀/엠티가 EDI 와 리스트에서 다름 ${feConf.length}건`,
      voice: `풀 엠티 불일치 ${feConf.length}건. 실물 확인 필요`,
      count: feConf.length,
      details: feConf,   // 4.22: 자르지 않는다 — 패널이 «나머지 보기» 로 펼친다
    });
  }
  //  ★ 4.27-01 — 40피트 오픈탑 **높이** 갈림(8'6" 42UT·40OT ↔ 9'6" 45UT·40OH)은 따로 🟡 «점검요망» 으로 적는다(검수사 2026-10-15 14:31
  //    «세관은 42UT이고 선사나 터미널이 40OH 45U1이라고 하면 그떄는 점검요망이라고 표기 바랍니다»). 셈은 종전대로 터미널(EDI) 규격이다.
  const otCheck = isoConf.filter(w => isoOtHeightConflict(w.srcs));
  if (otCheck.length > 0) {
    for (let i = isoConf.length - 1; i >= 0; i--) if (isoOtHeightConflict(isoConf[i].srcs)) isoConf.splice(i, 1);
    alerts.push({
      level: 'warning',
      code: 'iso_ot_check',
      msg: `점검요망 — 오픈탑 높이가 자료마다 다름 ${otCheck.length}건`,
      voice: '',
      count: otCheck.length,
      details: otCheck,
    });
  }
  if (isoConf.length > 0) {
    //  4.25-01 (검수사 2026-10-14 06:27 «뭔가 확인이 안될떄는 터미널의 규격을 따릅니다»): 확인 전에는 터미널(EDI) 규격으로 센다 — 할 일이 아니라 알림이라 🔵 정보(음성 없음).
    //    종전(3.47)은 🟡 «실물 보고 확정». 고르기 단추(작업카드·컨 상세)는 그대로다 — 실물이 다르면 고른다.
    alerts.push({
      level: 'info',
      code: 'iso_conflict',
      msg: `규격이 자료마다 다름 ${isoConf.length}건 — 터미널(EDI) 규격을 따름`,
      voice: '',
      count: isoConf.length,
      details: isoConf,   // 4.22: 자르지 않는다 — 패널이 «나머지 보기» 로 펼친다
    });
  }

  // ─── 🔵 6. 실번호 불일치 ───
  const slDiffs = [];
  ediPtk.forEach(c => {
    const lr = listRecords?.[c.cn];
    if (!lr || !lr.sl || !c.sl) return;
    if (String(c.sl).trim() !== String(lr.sl).trim()) {
      slDiffs.push({ cn: c.cn, ediSl: c.sl, lrSl: lr.sl });
    }
  });
  if (slDiffs.length > 0) {
    alerts.push({
      level: 'info',
      code: 'seal_diff',
      msg: `실번호 불일치 ${slDiffs.length}건`,
      voice: '',  // info 레벨은 음성 없음
      count: slDiffs.length,
      details: slDiffs,   // 4.22: 자르지 않는다 — 패널이 «나머지 보기» 로 펼친다
    });
  }

  // ─── 🔵 6-B. 리스트 번호 오타 짝 (4.22) ───
  //  ★ 검수사 09:37 «여러 조건이 발생될때 마다 해당하는 알림에 표기» — 세관 코드 CND(컨테이너번호 다름) 후보.
  //    판정은 utils.listTypoTwins 한 벌(같은 실번호를 딱 둘이 갖고 한쪽만 검산이 틀림 — 실측 RZOR R106W 선적 WKIU5243987 → WIKU5243987).
  //    호출부(VoyagePage)가 이 방향 리스트로 구해 넘긴다. 저장할 때 오타 쪽은 빼지만(3.66-04) 완료 기록·실 EDI 가 붙잡아 남은 짝은 여기서 알린다.
  if (Array.isArray(typoTwins) && typoTwins.length > 0) {
    alerts.push({
      level: 'info',
      code: 'cn_typo',
      msg: `리스트 번호 오타 짝 ${typoTwins.length}건 — 같은 실번호 · 검산이 틀린 쪽 (세관 코드 CND 후보)`,
      voice: '',
      count: typoTwins.length,
      details: typoTwins.map((t) => ({ cn: t.typo, typo: t.typo, real: t.real, seal: t.seal })),
    });
  }

  //  ★ 4.36 예상 실오류 — 리스트 씰 번호의 모양이 그 선사의 학습된 모양과 다르거나 컨번호를 품은 것(utils.sealFormatAnomalies 한 벌).
  //    검수사 2026-10-19 MCAP 639N 마감텔리 실오류 보고서가 정답지 — «자릿수 부족실 2 · 컨넘버랑 동일한 실 1». 고쳐진 컨은 빠진다.
  //  ★ 4.45-02 — 검수사 2026-10-24 06:28 «씰모양이 다른거랑 실번호 즉 실오류 와는 다른 관점으로 봐야 합니다. 말대로 씰 모양이 다르면 실번호 형식도 다를수 있습니다.
  //    이는 같은 실번호에서 자리수가 안맞는거랑은 틀린 것입니다». MAMP 641N 양하 «예상 실오류 28건» 은 전부 다른 씰 계열이었다(화주 씰 숫자 8자리 18 ·
  //    인도네시아 머스크 씰 ID+7 9 · MLPH+7 1 — 이 선사 대표 PH+7). 그래서 «예상 실오류»(주의)는 자릿수 부족(short)·컨번호와 같은 씰(cn)만 세고,
  //    대표 모양과 다른 계열은 «씰 모양 다름»(참고) 줄로 따로 보인다 — 지우지 않고 «실오류 아님»으로 단정하지도 않는다(독립 감사 — 보관 MCSC 633N MLPH057895 → MLPH0578959 처럼
  //    그 항차에 같은 계열 표본이 없어 자릿수 부족으로 못 가린 실오류가 여기 남는다). 판정은 utils.sealFormatAnomalies 한 벌 그대로 — 미르(sealPredictOf)도 short·cn 만 말한다.
  try {
    const _edi = ediSealMapOf(ediContainers);
    //  5.84-01 — 확정 실오류(판정 한 벌 utils.sealCheckOf)는 «실오류» 줄에 한 번만. 예상에서는 뺀다.
    const errs = [];
    for (const [k, r] of Object.entries(listRecords || {})) {
      if (!r || typeof r !== 'object') continue;
      const cn = String(r.cn || k).toUpperCase();
      const e = (ediContainers || {})[k] || (ediContainers || {})[cn] || {};
      const chk = sealCheckOf({ ...r, cn, op: r.op || e.op }, _edi[cn]);
      if (chk.error) errs.push({ cn, seal: chk.from, why: sealErrText(chk, r.sl) });
    }
    if (errs.length > 0) alerts.push({ level: 'warning', code: 'seal_error', msg: `실오류 ${errs.length}건 (세관 신고 대상)`, voice: '', count: errs.length, details: errs });
    const _errCns = new Set(errs.map((x) => x.cn));
    const sa = sealFormatAnomalies(listRecords || {}, { edi: _edi }).filter((x) => !_errCns.has(x.cn));   // 4.39-02: EDI 실이 같으면 새 «자릿수 부족» 갈래에서 뺀다
    const saShort = sa.filter((x) => x.kind === 'shape' && x.short), saCn = sa.filter((x) => x.kind === 'cn');
    const saErr = sa.filter((x) => x.kind === 'cn' || (x.kind === 'shape' && x.short));
    const saKind = sa.filter((x) => x.kind === 'shape' && !x.short);
    if (saErr.length > 0) {
      alerts.push({
        level: 'warning',
        code: 'seal_format',
        msg: `예상 실오류 ${saErr.length}건 — ` + [[['자릿수 부족', (x) => !/자릿수 많음|앞자리 0 없음/.test(x.why || '')], ['자릿수 많음', (x) => /자릿수 많음/.test(x.why || '')], ['앞자리 0 없음', (x) => /앞자리 0 없음/.test(x.why || '')]].map(([w, f]) => { const k = saShort.filter(f).length; return k ? `${w} ${k}` : ''; }).filter(Boolean).join(' · '), saCn.length ? `컨번호와 같은 씰 ${saCn.length}` : ''].filter(Boolean).join(' · '),
        voice: '',
        count: saErr.length,
        details: saErr,
      });
    }
    if (saKind.length > 0) {
      //  모양별 대수 — «숫자 8자리 18 · ID+7 9 · MLPH+7 1». 대표 모양은 판정 이유(why «이 선사는 PH+7자리가 87%»)에서 읽는다.
      const shapeLabel = (s) => { const m = /^([A-Z]*)(\d+)$/.exec(String(s || '')); return m ? (m[1] ? `${m[1]}+${m[2].length}` : `숫자 ${m[2].length}자리`) : String(s || ''); };
      const groups = {};
      for (const x of saKind) { const k = shapeLabel(x.seal); groups[k] = (groups[k] || 0) + 1; }
      const reps = [...new Set(saKind.map((x) => { const m = /이 선사는 ([A-Z]*)\+(\d+)자리/.exec(x.why || ''); return m ? (m[1] ? `${m[1]}+${m[2]}` : `숫자 ${m[2]}자리`) : ''; }).filter(Boolean))];
      alerts.push({
        level: 'info',
        code: 'seal_kind',
        msg: `씰 모양 다름 ${saKind.length}건(참고)` + (reps.length ? ` · 대표 ${reps.join('·')}` : '') + ' · ' + Object.entries(groups).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(' · '),
        voice: '',
        count: saKind.length,
        details: saKind,
      });
    }
  } catch (e) { console.warn('[진단] 예상 실오류 판정 실패:', e && e.message); }

  // ─── 🔵 7. X-RAY 매칭 (양하만) ───
  if (mode === 'discharge' && xrayList && Object.keys(xrayList).length > 0) {
    // M3.5.4-fix2: 진짜 컨테이너 번호만 카운트 (4자 영문 + 7자 숫자)
    const xrayCns = Object.keys(xrayList).filter(cn => /^[A-Z]{4}\d{7}$/i.test(cn));
    if (xrayCns.length > 0) {
      /* ★ 2.26-10 (검수사 확정 2026-08-24) — *«그건 경보거리가 안됩니다. EDI 보충되면 자동으로
         보이는거니»* → **양하 EDI 가 아직 안 온 배는 경보를 띄우지 않는다.**
         실측 DXQD 2633E — `records` 237대만 있고 `ediContainers`·`raw/edi` 는 아예 없다.
         적부도가 늦게 오는 것은 흔한 일이고, 오면 위치가 저절로 채워진다. 기다리면 되는 일에
         경보를 띄우면 **진짜 경보가 묻힌다.**
         ⚠ 다만 «묻지도 않았는데 조용한 것»과 «물었는데 안 알려주는 것»은 다르다 —
           위치를 물으면 미르가 «EDI 가 아직 안 와서 위치를 모른다» 고 답한다(nlSearch 2.26-10).
         ⚠ 대조가 한쪽만 정규화하고 있었다(EDI 쪽 raw · X-RAY 쪽 toUpperCase). 202행과 같은 벌로 맞춘다 —
           컨번호에 공백이 섞이면 조용히 어긋난다. */
      const _nc = (v) => String(v || '').replace(/[\s\-]/g, '').toUpperCase();
      const ediPtkCns = new Set(ediPtk.map((c) => _nc(c.cn)));
      const noLocation = xrayCns.filter((cn) => !ediPtkCns.has(_nc(cn)));
      if (noLocation.length > 0 && ediPtk.length > 0) {
        alerts.push({
          level: 'info',
          code: 'xray_no_location',
          msg: `X-RAY ${xrayCns.length}대 중 ${noLocation.length}대가 EDI 에 없음`,
          voice: '',
          count: noLocation.length,
          details: noLocation,
        });
      }
    }
  }

  // ─── 8. ISO 규격 검사 (M3.6.1: 위 1.5번 unknown_iso로 통일됨, 중복 제거) ───
  // (기존 코드 제거 - isUnknownIso 함수가 위에서 검사)

  // ─── 🔴 9. 엠티 실 부착/확인 누락 (M3.5.5) ───
  // 1.83: «일반» 정책은 실 작업이 없다 — 경고 대상 아님(종전엔 존재만 보고 전 엠티를 미확인으로 세었다).
  if (sealPolicy && sealPolicy.mode && sealPolicy.mode !== 'none') {
    // 정책 적용 대상 컨테이너 추출
    const targetContainers = ediPtk.filter(c => {
      const fe = String(c.fe || '').toUpperCase();
      if (fe !== 'E') return false;
      // 1.56-03: 수화물은 실 확인 대상이 아니다 — RZOR SPSU2019220 「114대 중 1대 미확인」 실사고(검수사 확정).
      if (_isLug(c.cn)) return false;
      if (sealPolicy.target === 'all_empty') return true;
      if (sealPolicy.target === 'empty_with_pod') {
        const pod = String(c.pod || '').toUpperCase();
        const targetPods = (sealPolicy.pod || []).map(p => p.toUpperCase());
        return targetPods.includes(pod);
      }
      return false;
    });

    if (targetContainers.length > 0) {
      // 부착/확인 진행 상황
      const missing = targetContainers.filter(c => {
        const lr = listRecords?.[c.cn] || {};
        const eseal = String(lr.eseal || c.eseal || '').trim();
        return !eseal;
      });

      if (missing.length > 0) {
        const isAttach = sealPolicy.mode === 'attach';
        const action = isAttach ? '부착' : '확인';
        const podStr = sealPolicy.pod && sealPolicy.pod.length > 0 ? `${sealPolicy.pod.join('/')}행 ` : '';
        alerts.push({
          level: 'critical',
          code: 'empty_seal_pending',
          msg: `${podStr}엠티 실 ${action}: ${targetContainers.length}대 중 ${missing.length}대 미${action}`,
          voice: `${sealPolicy.name || '선박'} ${podStr}엠티 ${targetContainers.length}대 중 ${missing.length}대 실 ${action} 남음. 작업 필요`,
          count: missing.length,
          details: missing.map(c => ({   // 4.22: 30 자르기 없앰 — 패널이 «나머지 보기» 로 펼친다
            cn: c.cn,
            iso: c.iso || '?',
            pod: c.pod || '?',
            bay: c.bay, row: c.row, tier: c.tier,
            sealMode: sealPolicy.mode,
          })),
        });
      }
    }
  }

  //  ★ 4.55 — 터미널이 보낸 «BUNDLE LIST»(묶음 목록) 서류가 이 방향 컨에 닿는데 앱 목록과 어긋나면 따로 알린다(양하·선적 모두 — 차이가 0 이어도).
  //    서류에는 있는데 앱 목록에 없는 컨 · 한 묶음 안에 자리·규격이 다르거나 엠티가 아닌 컨이 섞인 곳. 검수사 2026-10-26 21:09 «재가동보다 정확한 데이터가 더 중요합니다.»
  //    서류가 닿지 않는 방향·서류 없는 항차는 조용하다(종전 자리 규칙 그대로). 판정 실패는 경고를 빼고 진행하되 로그를 남긴다.
  if (voyage && (mode === 'discharge' || mode === 'loading')) {
    let _bl = [];
    try { _bl = frBundlesOf(voyage, mode); } catch (e) { console.warn('[묶음 서류 대조] 판정 실패(경고 없이 진행):', e && e.message); }
    const _dm = (_bl && _bl.doc && _bl.doc.missing) || [];
    const _dx = (_bl || []).filter((b) => b && b.src === 'doc' && b.mixed);
    const _dw = (_bl && _bl.docWhy) ? String(_bl.docWhy) : '';   // 서류가 있는데 못 씀 — 자리로 짐작한 묶음이 0곳이어도 말한다(독립 감사 3차 중-3)
    //  서류 기준 «터미널은 앱 − 서류 묶음 몫 이어야 한다» 와 터미널 실제 수량이 다름 — 차이가 0 이어도(터미널이 서류 묶음을 낱개로 셈) 말한다(중-4). 터미널 수량을 맞대는 양하만(source_recon 과 같은 자리).
    const _dd = mode === 'discharge' ? _docOffTxt : '';
    if (_dm.length || _dx.length || _dw || _dd) {
      const _parts = [];
      if (_dw) _parts.push(`묶음 서류가 있으나 쓰지 못함(${_dw})${(_bl || []).length > 0 ? ` — 빈 FR 묶음 ${_bl.length}곳은 자리로 짐작 중` : ''}`);
      if (_dd) _parts.push(_dd);
      if (_dm.length) _parts.push(`서류에는 있는데 앱 목록에 없는 컨 ${_dm.length}대(${_dm.slice(0, 4).join('·')}${_dm.length > 4 ? ` 외 ${_dm.length - 4}` : ''})`);
      if (_dx.length) _parts.push(`한 묶음 안에 자리·규격이 다르거나 엠티 플랫랙이 아닌 컨이 섞인 곳 ${_dx.length}곳(${_dx.slice(0, 3).map((b) => String(b.pos || '').replace(/-/g, '/')).join(' · ')}${_dx.length > 3 ? ` 외 ${_dx.length - 3}곳` : ''})`);
      alerts.push({
        level: 'warning',
        code: 'bundle_doc',
        msg: `터미널 묶음 목록(서류)과 앱 목록이 맞지 않음 — ${_parts.join(' · ')}`,
        voice: '터미널 묶음 목록과 앱 목록이 맞지 않습니다. 화면에서 확인',
        count: _dm.length + _dx.length + (_dw ? 1 : 0) + (_dd ? 1 : 0),
      });
    }
  }

  //  4.22 감사 — 자료별 대조의 «어긋남 N대» 를 리스트 부족·EDI 밖 경고가 같은 수로 이미 말하면 대조 음성은 터미널 차이만 남긴다(같은 말을 두 번 하지 않게).
  if (_recon && _recon.R.total > 0 && alerts.some((a) => (a.code === 'list_short' || a.code === 'list_extra') && a.count === _recon.R.total)) {
    const a = alerts.find((x) => x.code === 'source_recon');
    if (a) a.voice = _recon.vGap;
  }

  // 정렬: critical → warning → info
  const order = { critical: 0, warning: 1, info: 2 };
  alerts.sort((a, b) => (order[a.level] - order[b.level]));

  return alerts;
}

//  ★ 4.22 — 주의 박스가 «이상없음 (세관 코드 OKY)» 를 말할 근거 — 비교한 리스트·세관 행 수(리스트 출신 행 · utils.isListOriginRecord 한 벌).
//    0 이면 비교한 것이 없으므로 OKY 가 아니라 «비교할 리스트 없음»(재감사 — NSFR 2619N 선적 EDI 104 · records 0 꼴).
export function diagListRowCount(listRecords) {
  return Object.entries(listRecords || {}).filter(([cn, r]) => cn && !String(cn).startsWith('_') && isListOriginRecord(r)).length;
}

// ─── 음성 안내문 빌드 ───
// 자동 음성용: critical + warning만 (info는 화면만)
// 짧고 우선순위순으로
export function buildVoiceMessage(alerts) {
  if (!alerts || alerts.length === 0) {
    return '데이터 정상 확인되었습니다';
  }
  const speakable = alerts.filter(a => a.voice && (a.level === 'critical' || a.level === 'warning'));
  if (speakable.length === 0) {
    // info만 있는 경우는 짧게
    return `${alerts.length}건 정보 확인. 화면에서 상세 보기`;
  }
  // 첫 3개까지만 음성 (그 이상은 화면 보라고)
  const lines = speakable.slice(0, 3).map(a => a.voice);
  if (speakable.length > 3) {
    lines.push(`그 외 ${speakable.length - 3}건은 화면에서 확인`);
  }
  return lines.join('. ');
}

// 경고 카운트 요약 (화면 배지용)
export function summarizeAlerts(alerts) {
  const summary = { critical: 0, warning: 0, info: 0 };
  (alerts || []).forEach(a => {
    summary[a.level] = (summary[a.level] || 0) + 1;
  });
  return summary;
}
