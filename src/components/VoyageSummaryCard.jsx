// M5.0: 항차 요약 카드
//   진입 시 즉시 상황 파악 가능 — 통계 탭 가지 않아도 보임
//   표시: 모드별 진행률 / 리퍼·X-RAY·ISO403·자리뺏긴 등 주의 항목
//   각 항목은 클릭 시 해당 탭/필터로 점프 (옵션 — 일단 V1은 표시만)
import React, { useMemo } from 'react';
import { rzorSeqPlanOfVoyage } from '../rzorLoad.js';   // 5.37: RZOR 수석 선적 입력
import { CheckCircle2, AlertTriangle, Snowflake } from 'lucide-react';   // 1.24: Camera 제거 — 풀 리퍼 사진 칩 삭제로 미사용
import { bundleKeyOf, bundleDocFor, emptyFrBundlesOf } from '../tallyReport.js';   // 4.54: 빈 FR 묶음 판정 한 벌 — «한 칸에 두 대» 에서 묶음을 빼고 «빈 FR 묶음» 칩으로 밝힌다
import { isPtk as _isPtkOne, isFullReefer, reeferTempSummary, isISO403, isISO403PhotoTaken, isPyeongtaekPort, shiftSplitOf, isShiftOffPtk, progressOf, dropFilledBookingSlots, isSlotEntry , applySpecialMarks, ptkDischargeUnitsOf, ediByUnitCn, loadedSlotClaims } from '../utils.js';   // 4.23-01: 한 칸에 두 대 판정 한 벌

/** 요약 셈 한 벌 — 카드와 «돌아오기와 찾기»의 «알릴 것»이 같이 쓴다(5.73). shSp = shiftSplitOf 의 답. */
export function voyageSummaryOf(voyage, mode, shSp) {
  const _shSp = shSp, _shiftSet = shSp.set;
  const sec = voyage?.[mode] || {};
  const ediMap = sec.ediContainers || {};
  // 1.24: 이 항차의 덱플랜(비셀형 선박)에 실제 자리가 잡힌 컨 — 위치 판정에 쓴다.
  const deckPosCns = new Set();
  let _pl = sec.stowagePlan;
  if (mode === 'loading') { try { _pl = rzorSeqPlanOfVoyage(voyage) || _pl; } catch (e) { console.warn('[5.37] 수석 선적 입력 덱플랜 실패', e); } }   // 5.37: 수석 입력이 정본
  for (const d of (_pl?.decks || [])) {
    for (const sl of (d?.slots || [])) if (sl?.cn) deckPosCns.add(sl.cn);
  }
  const recMap = sec.records || {};
  const compMap = sec.completed || {};
  const xrayMap = sec.xrayList || {};

  //  ★ 4.20 (Fable 판정 ④): 양하 평택분 = 유닛 한 벌(세관 목록 + 추가분 — 막대 분모 progressOf 와 같은 집합). EDI 는 유닛 컨번호로 건다(제작컨 자리표시 키를 두 줄로 안 센다).
  const _dU = mode === 'discharge' ? ptkDischargeUnitsOf(voyage) : null;
  const _useDU = !!(_dU && _dU.basis !== 'edi');
  const _ediU = _useDU ? ediByUnitCn(ediMap) : ediMap;
  // 머지 로직 (VoyagePage와 동일)
  const allCnSet = new Set([...Object.keys(_ediU), ...Object.keys(recMap), ...(_useDU ? _dU.set : [])]);
  // V7.93-02: 평택분만 (7.1 — 양하=POD평택, 선적=POL평택). 현황 요약이 EDI 전체(통과화물 포함)를
  //   세어 목록(403)과 헤더(909)가 다르던 버그 (사용자 스크린샷 제보).
  //  3.26: 부킹 자리(`__BOOK_`·cn 빈 자리)를 실번호가 다 채웠으면 자리는 세지 않는다(utils 한 벌 — SWBT 2614N 316+316=632 사건).
  const containersRaw = dropFilledBookingSlots([...allCnSet].map(cn => {
    const e = _ediU[cn] || {};
    const r = recMap[cn] || {};
    // V8.20-01 fix: 리스트(records)는 실번호/무게 등 보강만. POL/POD(항구)는 EDI가 단일 진실(7.1).
    //   리스트 POL이 EDI 평택 POL을 덮어 isPyeongtaekPort에서 탈락 → 현황요약 분모가 354 대신 265로 적게 나오던 버그.
    const rEnrich = Object.fromEntries(
      Object.entries(r).filter(([k, vv]) => vv !== '' && vv != null && k !== 'pol' && k !== 'pod')
    );
    const merged = { ...e, ...rEnrich, cn };
    if (!merged.pol && r.pol) merged.pol = r.pol;   // EDI에 POL 없을 때만 리스트 보강
    if (!merged.pod && r.pod) merged.pod = r.pod;
    //  3.53: **검수사·수석이 고른 POD 는 EDI 를 이긴다** — 이 화면의 분모(평택분 대수)가
    //    마감텔리·검수 리스트와 같아야 한다(검수사 «갯수가 변경되어야만 계획과 맞습니다»).
    if (r.pod_pick && r.pod) merged.pod = r.pod;
    return merged;
  }).filter(c => {
    if (isShiftOffPtk(_shiftSet, recMap, mode, c.cn)) return false;   // 2.89-06: 시프팅은 자기 칸에서 센다 · 4.16: 문지기 한 벌(선사 리스트에 실려 온 시프팅은 평택분에도)
    if (_useDU) return _dU.set.has(c.cn);   // 4.20: 양하는 유닛 한 벌
    // 3.60-19 (다수결 V1): utils.isPtk 한 벌 — 리스트 등재(_inList)라도 EDI 통과화물이면 제외(3.14), 선적 탭·수석 보드와 같은 수
    return _isPtkOne({ ...c, _inList: c._inList != null ? c._inList : !!recMap[c.cn] }, mode);
  }), { ediMap: _ediU, recMap, mode });
  //  ★ 3.37(감사 실측) — 현황 요약도 제 목록을 따로 만든다. 특수제작컨 표시를 여기서도 찍어야
  //    «온도 미입력»·«제작컨» 셈이 화면·진단·마감 점검과 갈리지 않는다(규범 §4-4 — 입구마다 같은 문지기).
  const containers = applySpecialMarks(voyage, containersRaw);

  // V8.86: 컨번호 없는 EDI '실제 자리'(터미널 PRE)는 항차수(분모)의 기준 — 자리수와 실컨수 중 큰 쪽.
  //   (자리는 배열 인덱스 키라 위 컨번호 병합에서 각각 세어지지만, 실컨과 이중계산되지 않게 분모를 재정의)
  const _slotN = Object.values(ediMap).filter(c => c && !c.cn &&
    (mode === 'discharge' ? isPyeongtaekPort(c.pod) : isPyeongtaekPort(c.pol))).length;
  const _realN = containers.filter(c => !isSlotEntry(c)).length;   // 자리 제외한 실컨(리스트) 수 — 3.26: 자리 판정 한 벌(자리가 이미 빠진 목록에서 _slotN 을 또 빼지 않게)
  //  2.89-07: 분모 고정 — 리스트가 있으면 (리스트+시프팅)/(리스트완료+모브)를 progressOf 한 벌로.
  //    리스트 전(EDI·플랜 슬롯만)이면 종전 계산을 유지하되 시프팅·모브를 같은 규칙으로 더한다.
  //  ★ 4.16 (§7.8-① · Fable 판정 ①): 막대·대수 = **평택분**. 시프팅은 아래 «◆ 시프팅 N — 내림 x/N · 실음 y/N» 줄이 따로 센다(작업량 «279+95» 는 화면 막대에 안 섞는다).
  const _prog = progressOf(sec, mode, _shiftSet, undefined, voyage && voyage.keepOnboard);   // 4.48 감사(상 1): 본선 잔류 뺌
  const _base0 = _slotN > 0 ? Math.max(_slotN, _realN) : containers.length;
  const _done0 = Object.keys(compMap).filter((cn) => !(_dU && _dU.keySus && _dU.keySus.has(cn)) && !isShiftOffPtk(_shiftSet, recMap, mode, cn)).length;
  const total = _prog.listTotal > 0 ? _prog.ptk.total : _base0;
  const done = _prog.listTotal > 0 ? _prog.ptk.done : _done0;
  // 2.08-02 (검수사 «전에 한번 수정한건 같습니다. 리퍼 엠티 알림건» — OBWH 선적 실측: 엠티 리퍼 26대가
  //   «리퍼 26대 · 위치미상26» 빨간 알림으로): 1.85-04 정책 «리퍼 전면 표시는 풀만»이 이 요약 카드에는
  //   빠져 있었다. 카운트·위치미상·온도X 전부 풀 리퍼 기준(F 또는 F/E 미상 — 조회·브리핑과 동일 판정).
  const reefers = containers.filter(isFullReefer);   // 4.15 (§7.8-⑪ Fable 판정 — §4-4 한 벌): 풀 리퍼 한 벌(엠티·리퍼드라이·제작컨 빼고) — 드라이·제작컨은 아래 칩이 따로 센다
  //  3.25: 판정 한 벌 — utils.reeferTempSummary (규범 §4-4). 종전엔 여기서 따로 셌다.
  //    «미입력»은 곧 «기준(세팅)이 없다»는 뜻이다. 실측이 없는 것은 «검증 안 됨»으로 따로 센다.
  const rfSum = reeferTempSummary(containers);
  const reeferTempMissing = rfSum.noBase;
  // V7.94-03: X-RAY 카운트 기준 통일 (사용자 제보 — 상단 0/3 vs 리스트 2 불일치)
  //   원인: 여기는 xrayList 원본 키 전부, 리스트(ListTab stats.xray)는 현재 컨테이너와 매칭분만.
  //   매칭 안 되는 키(오타/다른 항차 잔존)는 숨기지 않고 ⚠미매칭으로 드러냄 — 검사 누락 방지.
  const cnSet = new Set(containers.map(c => c.cn));
  const xrayKeys = mode === 'discharge' ? Object.keys(xrayMap) : [];
  const xrayCount = xrayKeys.filter(cn => cnSet.has(cn)).length;
  const xrayUnmatched = xrayKeys.filter(cn => !cnSet.has(cn));
  const xraySealed = mode === 'discharge'
    ? Object.entries(sec.xraySeals || {}).filter(([cn, v]) => v?.seal && cnSet.has(cn)).length
    : 0;
  const iso403Targets = containers.filter(isISO403);
  const iso403Pending = iso403Targets.filter(c => !isISO403PhotoTaken(c));

  // ── TallyOne 1.55: 칸(방)은 안 없어지고 이름표도 안 변한다 ──────────────
  //   검수사 확정 2026-08-12 — *"이름만 빌려줬다고 이야기 한걸 잊으면 안됩니다. 그자리는 빈자리입니다."*
  //   `c.bay` 가 진짜 계획이 된 뒤로 **계획 칸을 다른 컨이 쓰는 것은 정상**이다.
  //   ⚠ `bay_actual` 은 "실렸다"가 아니다 — 실렸는지는 `completed/{cn}` 하나로만 판단한다.
  //   (마감 점검 WorkClosingChecklist 와 같은 규칙 — 두 화면이 같은 숫자를 말해야 한다.)
  // 그 칸에 **실물이 있다**고 말하는 컨 — 기준은 `completed` 하나다.
  //   `bay_actual` 은 검수원이 지정한 자리일 뿐 "실렸다"가 아니다. 이름표만 걸린 컨은 자리를 주장하지 않는다.
  // 사고 — 한 칸에 실물이 둘 (STSE 2658W 계열). 이것만 빨강이다.
  //  ★ 4.23-01: 판정은 utils.loadedSlotClaims 한 벌(마감 점검과 같은 함수) — 자리 기록 없는 완료가 계획 칸으로 추정돼 겹친 것은 «자리 모름»(빨강 아님).
  //  ★ 4.54: 같은 선사·항구·규격 빈 플랫랙이 한 칸에 모인 것은 «묶음» — 사고(빨강)가 아니라 따로 밝힌다(검수사 2026-10-26 19:14 «알림을 붉은색으로 보여줄 필요도 없는것입니다»).
  const bdoc = bundleDocFor(voyage, containers);
  const { dup: dupPos, unknown: unknownPos } = loadedSlotClaims(containers, (c) => !!compMap[c.cn], (c) => bundleKeyOf(c, mode, bdoc));   // 4.55: 터미널 묶음 목록 서류가 이 방향 컨에 닿으면 서류 묶음이 묶음이다(아니면 자리 규칙)
  const frBundles = emptyFrBundlesOf(containers, mode, voyage);

  /* ⛔ 2.94-07: nameOnly(이름표 내려온 컨) 계산 제거 — 화면이 안 쓴다.
     검수사 확정 2026-08-31 *"20대든 18대든 목록이 필요 없는것입니다"* */
  return {
    total, done,
    pct: total ? Math.round(done / total * 100) : 0,
    shift: { n: _shSp.n, out: _shSp.out.done, in: _shSp.in.done, fc: (_shSp.forecast && _shSp.forecast.n) || 0 },   // 4.16: 시프팅 줄 · 4.48: 본선 잔류 예보(노란 ◆)
    reeferTotal: reefers.length,
    reeferTempMissing: reeferTempMissing.length,
    rfSum,   // 3.25: 리퍼 온도 판정 한 벌 — 칩이 이것을 본다(규범 §4-4)
    reeferDry: containers.filter(c => c.rfdry && isFullReefer({ ...c, rfdry: false })).length,   // V9.20-03: 리퍼드라이(넌플러그) · 4.15: 풀 리퍼 수에서 빠진 드라이를 칩이 따로 센다
    // V9.28-08: EDI에 위치가 없는 리퍼 (TMPZ 2023E 실측 — 선사 EDI가 리퍼 6대 누락, 냉동리스트에만 존재.
    //   카고플랜에 못 그리는 건 어쩔 수 없지만 숨기면 안 된다 — 검수원이 위치 미상임을 알아야 현장에서 찾는다)
    // 1.24: **덱플랜 위치도 위치다.** 비셀형(RZOR 등)은 bay/row/tier 를 안 쓰고
    //   `{mode}/stowagePlan` 의 덱 좌표(`D덱 2줄 20칸`)를 쓴다. 그걸 안 보고 `!c.bay` 로만 재서
    //   **덱에 다 있는 리퍼를 통째로 "위치미상" 으로 표시**했다(RZOR R084E 실측 16/16).
    //   검수사 지적 2026-08-07 — "위치도 덱 위치도 보면 알고 있습니다."
    reeferNoPos: reefers.filter(c => !c.bay && !c.bay_actual && !deckPosCns.has(c.cn)).length,
    madeCon: containers.filter(c => c.mkcon).length,  // V9.23: 제작컨테이너(컨 자체가 상품)
    xrayCount, xraySealed, xrayUnmatched,
    iso403Total: iso403Targets.length,
    iso403Pending: iso403Pending.length,
    dupPos,   // V9.24: [[자리키, [cn,...]], ...]
    frBundles,   // 4.54: [{ n, cns, pos, sz, op }] — 빈 FR 묶음(터미널·마감텔리는 1대로 센다 · 컨 대수는 낱개 그대로)
    unknownPos,   // 4.23-01: [[자리키, { at, cns }], ...] — 자리 기록 없는 완료가 남이 실린 계획 칸으로 추정된 것
  };
}

export default function VoyageSummaryCard({ voyage, mode, voyageKey = '', reeferCheck = null, rfSkip = false }) {   // 3.72-02: rfSkip — 리퍼 체크 안 하는 배는 리퍼 칩이 빨갛게 깜빡이지 않는다
  //  2.89-06: 시프팅은 평택 축에서 뺀다 — 재선적 기록이 리스트 등록 조건(recMap)에 걸려 총계·완료를 부풀렸다.
  //  4.16: 시프팅 분리 한 벌(utils.shiftSplitOf) — 막대는 평택분, 시프팅은 «내림 x/N · 실음 y/N» 줄로 따로(§7.8-①).
  const _shSp = shiftSplitOf(voyageKey || (voyage?.info?.vsl || ''), voyage);
  const summary = useMemo(() => voyageSummaryOf(voyage, mode, _shSp), [voyage, mode]);   // eslint-disable-line react-hooks/exhaustive-deps

  if (summary.total === 0 && !(summary.shift && (summary.shift.n > 0 || summary.shift.fc > 0))) return null;

  const modeLabel = mode === 'discharge' ? '양하' : '선적';
  const modeColor = mode === 'discharge' ? 'blue' : 'amber';

  return (
    <div className={`mb-4 hero-card ${mode === 'discharge' ? 'hero-dis' : 'hero-lod'}`}>
      {/* 진행률 바 — ★ 4.00: 게임의 경험치 막대(10칸 눈금)처럼. 글자(«양하 0/323 (0%)»)는 종전 그대로다. */}
      <div className="px-4 pt-3 pb-3">
        <div className="flex items-center justify-between mb-2.5 gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-wrap">
            <span className="text-2xl leading-none" aria-hidden="true">{mode === 'discharge' ? '🚢' : '⚓'}</span>
            <span className={`font-black text-2xl ${mode === 'discharge' ? 'text-blue-100' : 'text-amber-100'}`}>
              {modeLabel} {summary.done}/{summary.total}
            </span>
            <span className={`sticker text-sm ${mode === 'discharge' ? 'text-blue-300' : 'text-amber-300'}`}>
              ({summary.pct}%)
            </span>
            {summary.pct === 100 && <span className="text-2xl leading-none" aria-hidden="true">🎉</span>}
          </div>
          <span className="text-2xs text-dim-300 font-bold uppercase shrink-0">현황 요약</span>
        </div>
        <div className="xp-bar">
          <div className={`xp-fill ${
            summary.pct === 100 ? 'xp-done' : (mode === 'discharge' ? 'xp-dis' : 'xp-lod')
          }`}
            style={{ width: `${summary.pct}%` }}/>
        </div>
        {/*  ★ 4.16 — 시프팅은 막대에 안 섞고 이 줄에서 따로 센다(검수사 «양하리스트와 분리 시프팅 리스트 별도 관리»). 내림 = 양하 때 내린 것 · 실음 = 다시 실은 것. */}
        {summary.shift && summary.shift.n > 0 && (
          <div className="mt-1.5 text-xs2 font-bold text-sky-300" data-shift-line={summary.shift.n}>
            ◆ 시프팅 {summary.shift.n} — 내림 {summary.shift.out}/{summary.shift.n} · 실음 {summary.shift.in}/{summary.shift.n}
            {summary.shift.fc > 0 && <span className="text-yellow-300" data-shift-keep={summary.shift.fc}> · ◆ 예보 {summary.shift.fc}(선사 지시 본선 잔류)</span>}
          </div>
        )}
        {summary.shift && !(summary.shift.n > 0) && summary.shift.fc > 0 && (
          <div className="mt-1.5 text-xs2 font-bold text-yellow-300" data-shift-keep={summary.shift.fc}>◆ 시프팅 예보 {summary.shift.fc}(선사 지시 본선 잔류 · 확정 아님)</div>
        )}
      </div>

      {/* 주의 항목 칩 — 0이면 숨김 */}
      <div className="px-3 py-2 flex flex-wrap gap-1.5">
        {summary.reeferTotal > 0 && (
          <Chip
            icon={Snowflake}
            color={(!rfSkip && summary.reeferTempMissing > 0) || summary.reeferNoPos > 0 ? 'red' : 'cyan'}   /* 3.72-02: 체크 안 하는 배는 온도X 로 빨갛게 안 한다(위치미상은 자리 문제라 그대로) */
            label="리퍼"
            value={`${summary.reeferTotal}대${summary.reeferDry > 0 ? ` · 🔌드라이${summary.reeferDry}` : ''}${summary.madeCon > 0 ? ` · 🏭제작컨${summary.madeCon}` : ''}${summary.reeferNoPos > 0 ? ` · 📍위치미상${summary.reeferNoPos}` : ''}${!rfSkip && summary.reeferTempMissing > 0 ? ` · ⚠${summary.reeferTempMissing} 온도X` : ''}`}
          />
        )}
        {/* 1.24: **풀 리퍼 사진 칩 삭제** — 바로 옆 「리퍼 확인」 칩과 같은 것을 두 번 말한다.
            검수사 지시 2026-08-07 — "사진찍는 문제는 옆에 확인 알림과 중복입니다. 사진 알림을 삭제 바랍니다."
            ⚠ 기능은 그대로다 — 촬영은 컨 상세의 [📷 풀 리퍼 사진 촬영] 에서 하고,
            빠뜨린 건 마감 점검(WorkClosingChecklist '풀 리퍼 사진 미촬영')이 잡는다. 요약줄에서만 뺀다. */}
        {/* TallyOne 1.15: **리퍼 온도 확인 유무** — 검수사 지시 2026-08-06 "풀리퍼 옆에 표기".
            리퍼는 선박을 고르면 앱이 확인 모달을 띄운다. 그때 확인을 했는지 여기서 바로 보이게 한다.
            누르면 다시 열린다 — 위에 있던 중복 배너를 지운 대신 이 칩이 진입점이다. */}
        {reeferCheck && (
          <Chip
            icon={Snowflake}
            /*  3.25: 칩도 판정 한 벌을 본다. 종전엔 `rfCheckedAt`(누가 «확인 완료»를 눌렀나)만 봐서
                잰 적 없는 19대에도 «완료 19대 ✓» 초록이 떴다 — 그 착시가 2026-09-07 사고였다. */
            color={rfSkip ? 'cyan' : (summary.rfSum.nNoBase + summary.rfSum.nUnverified) > 0 ? 'red' : summary.rfSum.nGaps ? 'amber' : 'emerald'}
            label="리퍼 확인"
            value={rfSkip ? `${summary.rfSum.total}대 · 체크 안 함`   /* 3.72-02: 진입점은 남기고 경고색·미확인 숫자는 뺀다 */
                 : summary.rfSum.nNoBase ? `기준없음 ${summary.rfSum.nNoBase}/${summary.rfSum.total}`
                 : summary.rfSum.nUnverified ? `검증안됨 ${summary.rfSum.nUnverified}/${summary.rfSum.total}`
                 : summary.rfSum.nGaps ? `확인 ${summary.rfSum.total}대 · 차이 ${summary.rfSum.nGaps}`
                 : `확인 ${summary.rfSum.total}대 ✓`}
            onClick={reeferCheck.onOpen}
          />
        )}
        {summary.dupPos?.length > 0 && (
          <Chip
            icon={AlertTriangle}
            color="red"
            label="🔴 한 칸에 두 대"
            value={`${summary.dupPos.length}곳 — ${summary.dupPos.slice(0, 2).map(([k, v]) => `${k.replace(/-/g, '/')} ${v.join('·')}`).join(', ')}${summary.dupPos.length > 2 ? ' 외' : ''}`}
          />
        )}
        {/* ★ 4.54: 빈 FR 묶음 — 같은 칸의 빈 플랫랙 2대 이상. 터미널(동방 본선현황·배정)과 수석 Final Work 는 한 묶음을 1대로 센다 — 앱 컨 대수는 낱개 그대로(검수 리스트·진행 숫자). 빨강 아님. */}
        {summary.frBundles?.length > 0 && (
          <Chip
            icon={CheckCircle2}
            color="cyan"
            label="🔗 빈 FR 묶음"
            value={`${(() => { const ns = [...new Set(summary.frBundles.map((b) => b.n))]; return ns.length === 1 ? `${ns[0]}대 한 묶음 ${summary.frBundles.length}곳` : `${summary.frBundles.length}곳(${summary.frBundles.map((b) => b.n + '대').join('·')})`; })()} — 터미널은 1대로 셈 · ${summary.frBundles.slice(0, 2).map((b) => `${b.pos.replace(/-/g, '/')} ${b.cns[0]}${b.n > 1 ? ' 외 ' + (b.n - 1) : ''}`).join(', ')}${summary.frBundles.length > 2 ? ' 외' : ''}${summary.frBundles.some((b) => b.src === 'doc') ? ' · 터미널 묶음 서류 기준' : ''}`}
          />
        )}
        {/* ★ 4.23-01: 자리 기록 없이 완료된 컨이 남이 실린 계획 칸으로 추정된 것 — 실물 둘이 아니므로 빨강이 아니다(마감 점검 «📍 자리 없이 완료» 와 같은 판정 utils.loadedSlotClaims). */}
        {summary.unknownPos?.length > 0 && (
          <Chip
            icon={AlertTriangle}
            color="orange"
            label="📍 자리 없이 완료"
            value={`${summary.unknownPos.reduce((a, [, v]) => a + v.cns.length, 0)}대 — ${summary.unknownPos.slice(0, 2).map(([k, v]) => `${v.cns.join('·')}(계획 ${k.replace(/-/g, '/')})`).join(', ')}${summary.unknownPos.length > 2 ? ' 외' : ''}`}
          />
        )}
        {/* 1.55: 「자리 뺏김」이 아니다 — 이름만 빌려준 것이고 그 자리는 빈자리다.
            실물은 아직 부두에서 차례를 기다린다 → 경고색(orange)이 아니라 정보색(blue). */}
        {/* ⛔ 2.94-07: 「계획 자리를 내준 컨」 칩 제거 — 아직 안 실은 컨은 전부 야적장에 있다.
            검수사 확정 2026-08-31 *"20대든 18대든 목록이 필요 없는것입니다"* */}
        {summary.reeferTotal === 0 && summary.xrayCount === 0 && (   /* 1.24: iso403 칩 삭제분 제외 */
          <span className="text-xxs text-dim-400 px-2 py-1">특이 항목 없음</span>
        )}
      </div>
    </div>
  );
}

function Chip({ icon: Icon, color, label, value, onClick = null }) {
  const colorMap = {
    cyan:    'bg-cyan-900/40 border-cyan-700/40 text-cyan-200',
    red:     'bg-red-900/40 border-red-700/50 text-red-200 animate-pulse',
    purple:  'bg-purple-900/40 border-purple-700/40 text-purple-200',
    blue:    'bg-blue-900/40 border-blue-700/40 text-blue-200',
    emerald: 'bg-emerald-900/40 border-emerald-700/40 text-emerald-200',
    orange:  'bg-orange-900/40 border-orange-700/50 text-orange-200',
  };
  const cls = `inline-flex items-center gap-1 px-2.5 py-1 rounded-full border-2 text-xxs font-bold ${colorMap[color] || colorMap.cyan}`;
  const body = (<>
    <Icon className="w-3 h-3"/>
    <span className="text-dim-200/80">{label}</span>
    <span className="mono">{value}</span>
  </>);
  // TallyOne 1.15: 누를 수 있는 칩 지원 — 리퍼 확인 칩이 온도 확인 화면을 다시 연다.
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`${cls} hover:brightness-125 active:scale-95 transition`}
        style={{ minHeight: 28 }}>{body}</button>
    );
  }
  return (
    <span className={cls}>{body}</span>
  );
}
