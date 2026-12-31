// M5.1 G: 작업 마감 체크리스트
//   배 내리기 전 마지막 점검 — 미완 항목을 한 화면에 모아서 보여줌
//   각 항목 클릭 시 모달 닫고 해당 탭/필터로 점프 (onJump 콜백)
//   모두 0이면 큰 ✅ 화면 (마감 가능)
//   5.61 — 이상 없으면 맨 위 «이상 없음 — 마감 점검 끝» 카드 + [카톡 보고] 한 단추(확인한 것을 한 줄씩 · DB 기록 없음) · 이상 있으면 그 항목을 위로 올리고 카드는 숨긴다
import React, { useMemo } from 'react';
import { X, AlertTriangle, CheckCircle2, ChevronRight, Snowflake, Camera, Shield, Hash, Construction } from 'lucide-react';   // TallyOne 1.55: 갱(호기) 보고 점검
import { bundleKeyOf, bundleDocFor } from '../tallyReport.js';   // 4.54: 빈 FR 묶음은 «한 칸에 두 대» 사고가 아니다 — 묶음 판정 한 벌
import { foldKeySuspects } from '../keySlots.js';   // 5.64
import { shareText } from '../kakaoShare.js';   // 5.61 — 마감 점검 끝 카톡 보고(기존 공유 함수 한 벌 · 기록은 안 남긴다)
import { foldBbCargo, frCountText } from '../bbCargo.js';   // 5.67
import { isFrPhotoMissing, isReeferContainer, reeferTempSummary, isISO403, isISO403PhotoTaken, isPyeongtaekPort, dropFilledBookingSlots , applySpecialMarks, isNoRegReport, ptkDischargeUnitsOf, ediByUnitCn, loadedSlotClaims } from '../utils.js';   // 4.23-01: 한 칸에 두 대 판정 한 벌

export default function WorkClosingChecklist({ open, voyage: voyage0, mode, onClose, onJump, rfSkip = false }) {   // 3.72-02: rfSkip — 리퍼 체크 안 하는 배는 온도·사진 항목을 세지 않는다
  const voyage = useMemo(() => foldBbCargo(foldKeySuspects(voyage0)), [voyage0]);   // 5.64: 키자리 의심은 완료 대수에 안 든다(구독 손질본이면 그대로)
  const items = useMemo(() => {
    if (!voyage) return [];
    const sec = voyage[mode] || {};
    //  ★ 4.20 (Fable 판정 ④): 양하 분모 = 평택 양하분 한 벌(세관 목록 + 추가분) — 마감텔리·홈 카드와 같은 집합. EDI 는 유닛 컨번호로 건다(제작컨 자리표시 키를 두 줄로 안 센다).
    const _dU = mode === 'discharge' ? ptkDischargeUnitsOf(voyage) : null;
    const _useDU = !!(_dU && _dU.basis !== 'edi');
    const ediMap = _useDU ? ediByUnitCn(sec.ediContainers || {}) : (sec.ediContainers || {});
    const recMap = sec.records || {};
    const compMap = sec.completed || {};
    const xrayMap = sec.xrayList || {};
    const xraySeals = sec.xraySeals || {};

    const allCnSet = new Set([...Object.keys(ediMap), ...Object.keys(recMap), ...(_useDU ? _dU.set : [])]);
    //  3.26: 부킹 자리를 실번호가 다 채웠으면 자리는 세지 않는다(utils 한 벌 — 현황요약·검수 리스트와 같은 수).
    const containersRaw = dropFilledBookingSlots([...allCnSet].map(cn => {
      const e = ediMap[cn] || {};
      const r = recMap[cn] || {};
      // V8.20-01 fix: POL/POD는 EDI가 단일 진실(7.1). 리스트 POL이 EDI 평택 POL을 덮어
      //   isPyeongtaekPort 탈락 → 마감점검 total이 354 대신 265로 적게 나오던 버그(현황요약과 동일).
      const rEnrich = Object.fromEntries(
        Object.entries(r).filter(([k, vv]) => vv !== '' && vv != null && k !== 'pol' && k !== 'pod')
      );
      const merged = { ...e, ...rEnrich, cn };
      if (!merged.pol && r.pol) merged.pol = r.pol;
      if (!merged.pod && r.pod) merged.pod = r.pod;
      //  3.53: **검수사·수석이 고른 POD 는 EDI 를 이긴다** — 이 화면의 분모(평택분 대수)가
      //    마감텔리·검수 리스트와 같아야 한다(검수사 «갯수가 변경되어야만 계획과 맞습니다»).
      if (r.pod_pick && r.pod) merged.pod = r.pod;
      return merged;
    }).filter(c => (_useDU ? _dU.set.has(c.cn) : (mode === 'discharge' ? isPyeongtaekPort(c.pod) : isPyeongtaekPort(c.pol)))), { ediMap, recMap, mode });   // V7.93-02: 평택분만 (7.1) · 4.20: 양하는 유닛 한 벌
    //  ★ 3.37(감사 실측) — 마감 점검은 화면 목록을 안 쓰고 **제 목록을 따로 만든다.**
    //    특수제작컨 표시(`mkcon`)를 여기서도 찍어야 리퍼 온도·사진 셈이 화면·진단과 갈리지 않는다(규범 §4-4).
    const containers = applySpecialMarks(voyage, containersRaw);

    const total = containers.length;
    const undone = containers.filter(c => !compMap[c.cn]);

    /*  3.25: 리퍼 온도 — 판정 한 벌(utils.reeferTempSummary · 규범 §4-4).
        검수사 확정 2026-09-07 «완료시 다시 한번 묻는걸로 대치» — 묻는 자리가 여기다.
        시작할 때는 안 막는다(컨이 배 위에 있어 잴 수가 없다). 다 내려온 지금 묻는다. */
    const reefers = containers.filter(isReeferContainer);
    const rfSum = reeferTempSummary(rfSkip ? [] : containers);   // 3.72-02: 리퍼 체크 안 하는 배는 0 (판정은 utils.isReeferCheckSkipped)

    // ISO403 사진 미촬영
    const iso403Pending = rfSkip ? [] : containers.filter(c => isISO403(c) && !isISO403PhotoTaken(c));

    //  5.67: 사진이 필요한 FR(풀 FR · BB 화물로 등록한 FR) 중 사진 없는 것 — 알리기만 한다(이 점검은 아무것도 막지 않는다)
    const frPhotoPending = containers.filter(isFrPhotoMissing);

    // X-RAY 미처리 (양하 모드만)
    const xrayPending = mode === 'discharge'
      ? Object.keys(xrayMap).filter(cn => !xraySeals[cn]?.seal)
      : [];

    // ── TallyOne 1.55: 칸(방)은 안 없어지고 이름표도 안 변한다 ──────────────
    //   검수사 확정 2026-08-12 — *"이름만 빌려줬다고 이야기 한걸 잊으면 안됩니다.
    //   그자리는 빈자리라고 분명히 이야길 했습니다."*
    //   1.55 에서 firebase 가 `ediContainers.bay` 덮어쓰기를 그만두면서 `c.bay` 는 진짜 계획이 됐다.
    //   그래서 **이름표가 내려온 상태(계획 칸을 다른 컨이 쓰는 것)는 사고가 아니라 정상**이다.
    //   ⚠ 그리고 `bay_actual` 은 더 이상 "실렸다"는 뜻이 아니다 — 검수원이 지정한 자리일 뿐이다.
    //     실렸는지는 `completed/{cn}` 하나로만 판단한다.
    // 1) 그 칸에 **실물이 있다**고 말하는 컨 — 기준은 `completed` 하나다.
    //    `bay_actual` 은 검수원이 지정한 자리일 뿐 "실렸다"는 뜻이 아니다(1.55 로 깨진 옛 암묵 규칙).
    //    계획 이름표만 걸린 컨은 여기 안 들어온다 — 그 자리는 빈자리다.
    // 2) 사고 — 한 칸에 실물이 둘. 이것만 경고다(STSE 2658W 사고와 같은 계열).
    //  ★ 4.23-01: 판정은 utils.loadedSlotClaims 한 벌(항차 요약 카드와 같은 함수). 자리 기록이 없는 완료가 계획 칸으로 추정돼
    //    자리 기록이 있는 컨과 겹치면 사고가 아니라 «자리 모름»(unknownPos)으로 따로 센다(보관본 MCAP 639N 5곳 실측).
    const bdoc = bundleDocFor(voyage, containers);
    const { dup: dupPos, unknown: unknownPos } = loadedSlotClaims(containers, (c) => !!compMap[c.cn], (c) => bundleKeyOf(c, mode, bdoc));   // 4.55: 터미널 묶음 목록 서류가 이 방향 컨에 닿으면 서류 묶음이 묶음이다(아니면 자리 규칙) · 4.54: 같은 선사·항구·규격 빈 플랫랙 묶음은 사고가 아니다(검수사 2026-10-26 19:14)

    /* ⛔ 2.94-07: nameOnly(이름표 내려온 컨) 계산·항목 제거 (검수사 확정 2026-08-31)
       원문 — *"야적장 표기도 필요 없는거고 20대든 18대든 목록이 필요 없는것입니다"*
       아직 안 실은 컨은 전부 야적장에 있다. 그중 이름표를 내준 것만 따로 세면 두 번 세는 것이고,
       정상 상태가 사고처럼 보인다. 「선적 대기 N대」가 이미 그 말이다. */

    // ── TallyOne 1.55: 갱(호기) 보고 유무 — **인건비 근거** ────────────────
    //   검수사 원문 — *"장비를 바꿔서 해야 하는데 4호기로 다함. 이걸로 제출하면
    //   2호기에서 작업한 인원은 그날 인건비를 받지 못함."*
    //   실사고: 335대를 다 실었는데 그 항차 `reports` 의 선적 갱 기록이 0건인데도 마감 점검이 통과했다.
    //   근거는 둘뿐이다 — ① `voyages/{key}/reports` 의 `equip`(모드 일치) ② `completed/{cn}.equip`.
    const _repMode = (r) => {
      const act = String(r?.action || '');
      if (act.startsWith('discharge')) return 'discharge';
      if (act.startsWith('loading')) return 'loading';
      return r?.mode || '';
    };
    const equipReports = new Map();                   // 갱 → 보고 건수
    Object.values(voyage?.reports || {}).forEach(r => {
      if (r?.type === 'hold_event') return;           // 4.78: 보류 기록은 그 호기가 일했다는 근거가 아니다
      if (isNoRegReport(r)) return;                   // 등록 없는 관리자가 고른 호기도 근거가 아니다
      const eq = String(r?.equip || '').trim();
      if (!eq) return;
      const rm = _repMode(r);
      if (rm && rm !== mode) return;                  // 모드가 적힌 보고는 모드가 맞아야 한다
      equipReports.set(eq, (equipReports.get(eq) || 0) + 1);
    });
    const equipDone = new Map();                      // 갱 → 완료 대수
    let doneNoEquip = 0;
    Object.keys(compMap).forEach(cn => {
      const eq = String(compMap[cn]?.equip || '').trim();
      if (eq) equipDone.set(eq, (equipDone.get(eq) || 0) + 1);
      else doneNoEquip += 1;
    });
    const doneN = Object.keys(compMap).length;
    const gangs = [...new Set([...equipReports.keys(), ...equipDone.keys()])].sort();
    // 갱이 여럿이면 **갱별 완료 대수**를 같이 보여 준다 — 인건비 산정의 근거가 되는 숫자다.
    const gangDoneTxt = gangs.map(g => `${g} ${equipDone.get(g) || 0}대`).join(' / ');

    // 실 미입력 (선적 — 풀씰)
    const sealMissingFull = mode === 'loading'
      ? containers.filter(c => c.fe === 'F' && !c.sl)
      : [];

    return [
      {
        id: 'undone',
        icon: Hash,
        label: '미완료 컨',
        count: undone.length,
        desc: `${total}대 중 ${undone.length}대 양/선적확인 안 됨`,
        color: undone.length > 0 ? 'amber' : 'emerald',
        jumpTo: { tab: 'list', filter: 'undone' },
      },
      {
        //  3.25: 한 항목에 상태 셋을 다 담는다 — «기준 없음»과 «검증 안 됨»은 다른 일이다.
        id: 'reefer',
        icon: Snowflake,
        label: rfSum.nNoBase ? '리퍼 기준 온도 없음'
             : rfSum.nUnverified ? '리퍼 실물 온도 미확인'
             : '리퍼 온도 확인',
        count: rfSum.nNoBase + rfSum.nUnverified,
        desc: rfSkip ? '리퍼 체크 안 함 — 이 배는 리퍼 온도를 확인하지 않습니다(머스크 계열·선박 정책)'
          : rfSum.total === 0 ? '리퍼 없음'
          : rfSum.nNoBase && rfSum.nUnverified ? `리퍼 ${rfSum.total}대 중 기준온도 없음 ${rfSum.nNoBase}대 · 아직 안 잰 것 ${rfSum.nUnverified}대 — 선사 리스트가 오면 기준온도가 채워지고, 안 잰 것은 수기 리스트를 사진으로 올리십시오`   // 5.70 — 가5: 둘 다 있으면 한쪽만 말하지 않고 두 수를 함께 적는다(숫자 count 는 그대로 합)
          : rfSum.nNoBase ? `리퍼 ${rfSum.total}대 중 ${rfSum.nNoBase}대에 기준(세팅)온도가 없습니다 — 선사 리스트가 오면 채워집니다`
          : rfSum.nUnverified ? `리퍼 ${rfSum.total}대 중 ${rfSum.nUnverified}대를 아직 안 쟀습니다 — 검수 수기 리스트를 사진으로 올리십시오`
          : rfSum.nGaps ? `리퍼 ${rfSum.total}대 확인 · 세팅과 차이 나는 것 ${rfSum.nGaps}대 (${rfSum.gaps.slice(0,3).map(r => `${r.cn} ${r.set}→${r.act}`).join(' · ')})`
          : `리퍼 ${rfSum.total}대 전부 확인 · 세팅과 차이 없음`,
        color: (rfSum.nNoBase + rfSum.nUnverified) > 0 ? 'red' : rfSum.nGaps ? 'amber' : 'emerald',
        /*  3.25: **차이만 남았을 때도 마감 화면에 보여야 한다.** count 는 «막는 수»라
            A·B 가 0 이면 0 이 되는데, 그러면 pending 에서 빠지고 «✅ 마감 가능» 화면은
            info 항목만 그리므로 항목이 통째로 사라진다 — 오늘 RZOR 의 +3.2 가 그렇게 사라졌다.
            차이는 «막을 일»이 아니라 «알릴 일»이므로 info 로 남긴다(마감은 막지 않는다). */
        info: (rfSum.nNoBase + rfSum.nUnverified) === 0 && rfSum.nGaps > 0 ? true : undefined,
        infoCount: rfSum.nGaps,
        jumpTo: { tab: 'list', filter: 'reeferTemp' },
      },
      {
        id: 'iso403',
        icon: Camera,
        label: '풀 리퍼 사진 미촬영',
        count: iso403Pending.length,
        desc: iso403Pending.length > 0
          ? `의무 대상 중 ${iso403Pending.length}대 사진 X`
          : '모두 촬영 완료',
        color: iso403Pending.length > 0 ? 'blue' : 'emerald',
        jumpTo: { tab: 'bay' },  // 베이 탭의 ISO403 패널로
      },
      ...(frPhotoPending.length > 0 ? [{
        id: 'frPhoto',
        icon: Camera,
        label: 'FR 사진이 필요합니다',
        count: frPhotoPending.length,
        desc: `${frPhotoPending.slice(0, 6).map(c => `${c.cn}(${frCountText(c.fr_shots)})`).join(' · ')}${frPhotoPending.length > 6 ? ` 외 ${frPhotoPending.length - 6}대` : ''} — 컨 상세에서 사진을 붙이면 사라집니다`,
        color: 'amber',
        info: true,   // 알림만 — «이상 없음»·[카톡 보고]를 막지 않는다(검수사 2026-12-23 «막으면 안됩니다 … 알려주면됩니다»)
        jumpTo: { tab: 'list' },
      }] : []),
      ...(mode === 'discharge' ? [{
        id: 'xray',
        icon: Shield,
        label: 'X-RAY 미처리',
        count: xrayPending.length,
        desc: Object.keys(xrayMap).length > 0
          ? `${Object.keys(xrayMap).length}대 중 ${xrayPending.length}대 처리 X`
          : 'X-RAY 없음',
        color: xrayPending.length > 0 ? 'purple' : 'emerald',
        jumpTo: { tab: 'list', filter: 'xray' },
      }] : []),
      ...(dupPos.length > 0 ? [{
        id: 'dupPos',
        icon: AlertTriangle,
        // 1.55: 한 칸에 **실물이 둘**일 때만 뜬다. 이름표만 걸린 컨은 여기 안 들어온다.
        label: '🔴 한 칸에 두 대 — 즉시 정리',
        count: dupPos.length,
        desc: dupPos.slice(0, 3).map(([k, v]) => `${k.replace(/-/g, '/')}: ${v.join(' · ')}`).join('  |  ') + (dupPos.length > 3 ? ` 외 ${dupPos.length - 3}곳` : ''),
        color: 'red',
        jumpTo: { tab: 'bay' },
      }] : []),
      //  ★ 4.23-01: 자리 기록 없이 완료된 컨(터미널 스냅샷 적용·자리 없이 완료 등)이 계획 칸으로 추정됐는데 그 칸엔 자리 기록이 있는 다른 컨이 실렸다.
      //    실물 둘이 아니다(보관본 MCAP 639N — 4호기 PDA 4대는 마감텔리로 38번) — 빨강 사고가 아니라 «그 컨이 어디 실렸는지 모른다»는 알림이다(마감을 막지 않는다).
      ...(unknownPos.length > 0 ? [{
        id: 'unknownPos',
        icon: AlertTriangle,
        label: '📍 자리 없이 완료 — 계획 칸엔 다른 컨',
        count: unknownPos.reduce((a, [, v]) => a + v.cns.length, 0),
        desc: unknownPos.slice(0, 3).map(([k, v]) => `${v.cns.join(' · ')} (계획 ${k.replace(/-/g, '/')} 엔 ${v.at})`).join('  |  ') + (unknownPos.length > 3 ? ` 외 ${unknownPos.length - 3}곳` : '') + ' — 실린 자리를 알면 위치 지정으로 넣으십시오',
        color: 'amber',
        info: true,
        jumpTo: { tab: 'bay' },
      }] : []),
      ...(doneN > 0 ? [{
        // 1.55: 갱(호기) 근거가 없으면 그날 인건비 근거가 통째로 사라진다 — 반드시 띄운다.
        id: 'equipReport',
        icon: Construction,
        // 1.56: 보고만 있고 **완료 대수에 갱이 하나도 안 붙었으면** 그것도 빨간불이다 —
        //   "4호기 보고 하나"로 2호기 몫 0대인 채 마감이 통과하던 구멍(독립 재검증 P1-8⑤).
        label: gangs.length === 0
          ? '🔴 갱(호기) 기록 없음 — 갱별 대수 근거'
          : (equipDone.size === 0 ? '🔴 완료 대수에 갱이 없음 — 갱별 대수 근거' : '갱(호기)별 작업 대수'),
        //  5.29-05 — 갱별 대수가 있어도 갱이 안 적힌 완료가 있으면 그 대수를 주의로 센다(종전엔 0 · 초록이라 «갱 미기록 11대» 가 정상처럼 보였다 — TNJP 실측). 마감은 막지 않는다(info).
        count: gangs.length === 0 ? doneN : (equipDone.size === 0 ? doneN : doneNoEquip),
        desc: gangs.length === 0
          ? `${doneN}대 완료인데 ${mode === 'discharge' ? '양하' : '선적'} 갱 기록이 0건입니다. 이대로 제출하면 그 갱의 작업 기록이 통째로 빠집니다(아주 중요한 값) — [작업 보고]에서 남기세요.`
          : (equipDone.size > 0
            ? `${gangDoneTxt}${doneNoEquip > 0 ? ` · 갱 미기록 ${doneNoEquip}대` : ''}`
            : `${gangs.join(' · ')} 작업 보고 있음 · 완료 ${doneN}대는 갱이 안 적혀 있습니다 — 갱별 몇 대인지 근거가 없습니다`),
        color: (gangs.length === 0 || equipDone.size === 0) ? 'red' : (doneNoEquip > 0 ? 'amber' : 'emerald'),
        info: gangs.length > 0 && equipDone.size > 0,   // 갱별 대수까지 있으면 알림만 — 마감을 막지 않는다
        jumpTo: { tab: 'report' },
      }] : []),
      ...(mode === 'loading' ? [
        /* ⛔ 2.94-07: 「계획 자리를 내준 컨」 항목 제거 (검수사 확정 2026-08-31)
           원문 — *"야적장 표기도 필요 없는거고 20대든 18대든 목록이 필요 없는것입니다"*
           아직 안 실은 컨은 **전부** 야적장에 있다. 그중 이름표를 내준 것만 따로 세는 것은
           같은 것을 두 번 세는 일이고, 정상 상태를 사고처럼 보이게 한다.
           「선적 대기 N대」가 이미 그 말이다. */
        {
          id: 'sealMissing',
          icon: Shield,
          label: '풀씰 미입력',
          count: sealMissingFull.length,
          desc: sealMissingFull.length > 0
            ? `Full ${sealMissingFull.length}대 실번호 X`
            : '모두 입력됨',
          color: sealMissingFull.length > 0 ? 'amber' : 'emerald',
          jumpTo: { tab: 'list', filter: 'undone' },
        },
      ] : []),
    ];
  }, [voyage, mode, rfSkip]);

  if (!open) return null;

  // 1.55: `info` 항목(이름표가 내려온 컨 · 갱별 대수)은 **알림**이지 미해결이 아니다 — 마감을 막지 않는다.
  const pending = items.filter(it => it.count > 0 && !it.info);
  const allClear = pending.length === 0;
  //  5.61 — 이상 있는 항목(막는 항목)을 맨 위로, 그다음 알림(info) 중 셀 것이 있는 항목, 나머지는 원래 순서 그대로(계산은 안 바꾸고 보이는 차례만).
  const _rank = (it) => (it.count > 0 && !it.info ? 0 : it.count > 0 ? 1 : 2);   // 5.61 — 0 이상 · 1 알림 · 2 이상 없음
  const sortedItems = items.map((it, i) => [it, i]).sort((a, b) => (_rank(a[0]) - _rank(b[0])) || (a[1] - b[1])).map(([it]) => it);   // 5.61 — 같은 등급은 원래 차례(안정 정렬)
  //  5.61 — 카톡 보고 글 — 배 이름은 props 에 없으니 voyage.info 에서 꺼낸다(EmptySealReport 와 같은 꼴).
  const _vsl = voyage?.info?.vsl || '-';   // 5.61 — 배 이름
  const _voy = mode === 'discharge' ? (voyage?.info?.voy_d || voyage?.info?.voy || '') : (voyage?.info?.voy_l || voyage?.info?.voy || '');   // 5.61 — 그 방향 항차
  const closingMsg = [   // 5.61 — 무엇을 확인했는지 한 줄씩(항목 이름 + 설명 그대로)
    `🏁 마감 점검 끝 — 이상 없음`,
    `${_vsl}${_voy ? ` ${_voy}` : ''} · ${mode === 'discharge' ? '양하' : '선적'}`,
    ...items.map(it => ((it.count > 0 || it.infoCount > 0) ? `ℹ ${it.label} — ${it.desc}`   // 알림(마감을 막지 않는 것)은 «이상 없음»으로 적지 않는다
      : it.id === 'equipReport' ? `✅ ${it.label} — ${it.desc}`
      : it.id === 'reefer' ? `✅ ${it.desc}` : `✅ ${it.label} 0대`)),
  ].join('\n');
  const shareClosing = async () => {   // 5.61 — 단추 한 번에 공유 창 한 번 · DB 쓰기 없음
    try { await shareText(closingMsg, '마감 점검'); } catch (e) { console.warn('[5.61] 마감 점검 카톡 공유 실패', e); }   // 5.61 — 공유 실패는 화면을 막지 않는다
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 flex items-end sm:items-center justify-center p-2 sm:p-4">
      <div className="bg-ink-900 border border-line rounded-card w-full sm:max-w-lg max-h-[92vh] flex flex-col overflow-hidden">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-line bg-ink-950">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏁</span>
            <div>
              <div className="text-lg font-black text-amber-300">작업 마감 점검</div>
              <div className="text-xxs text-dim-300">
                {mode === 'discharge' ? '양하' : '선적'} · 배 내리기 전 마지막 점검
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-ink-750 rounded-pill">
            <X className="w-5 h-5 text-dim-200"/>
          </button>
        </div>

        {/* 본문 */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {allClear ? (
            <>
            {/* 5.61 — 맨 위 큰 카드 «이상 없음 — 마감 점검 끝» + [카톡 보고] 한 단추(이상 없을 때만 · allClear 안에서만 그린다) */}
            <div data-closing-clear="1" className="bg-emerald-900/30 border-2 border-emerald-600 rounded-btn p-6 text-center">
              <div className="text-7xl mb-3">✅</div>
              <div className="text-2xl font-black text-emerald-200 mb-2">이상 없음 — 마감 점검 끝</div>
              <div className="text-sm text-emerald-300/80 leading-relaxed mb-4">
                모든 점검 항목이 완료되었습니다.<br/>
                안전하게 작업을 마무리하세요.
              </div>
              {/* 5.61 — 단추 높이 48px 이상(min-h-[48px] · py-3) · 누르면 공유 창만 연다 */}
              <button data-closing-share="1" onClick={shareClosing}
                className="w-full min-h-[48px] py-3 rounded-btn bg-yellow-400 text-black text-lg font-black active:scale-[0.98]">
                💬 카톡 보고
              </button>
            </div>
            {/* 1.55: 마감이 가능해도 갱별 대수·이름표 안내는 계속 보인다 — 인건비 근거는 눈으로 확인해야 한다. */}
            {items.filter(it => it.info && (it.count > 0 || it.id === 'equipReport')).map(it => (
              <ChecklistItem key={it.id} item={it} onJump={onJump} onClose={onClose}/>
            ))}
            </>
          ) : (
            <>
              <div className="bg-amber-950/40 border border-amber-700/40 rounded-pill p-3 flex items-start gap-2 mb-3">
                <AlertTriangle className="w-5 h-5 text-amber-300 flex-shrink-0 mt-0.5"/>
                <div className="text-sm text-amber-100 font-bold">
                  {pending.length}개 항목 미해결 — 항목을 누르면 해당 화면으로 이동합니다.
                </div>
              </div>
              {sortedItems.map(it => (   /* 5.61 — 이상 있는 항목이 위로 */
                <ChecklistItem key={it.id} item={it} onJump={onJump} onClose={onClose}/>
              ))}
            </>
          )}
        </div>

        {/* 푸터 */}
        <div className="px-4 py-2 border-t border-line bg-ink-950 text-2xs text-dim-400 text-center">
          검수 종료 전 최종 점검용 — 항목별 카운트는 실시간 갱신됩니다
        </div>
      </div>
    </div>
  );
}

function ChecklistItem({ item, onJump, onClose }) {
  const Icon = item.icon;
  const colorMap = {
    emerald: { bg: 'bg-emerald-950/30', border: 'border-emerald-700/40', text: 'text-emerald-200', count: 'text-emerald-300' },
    amber:   { bg: 'bg-amber-950/40',   border: 'border-amber-700/50',   text: 'text-amber-200',   count: 'text-amber-300' },
    red:     { bg: 'bg-red-950/40',     border: 'border-red-700/50',     text: 'text-red-200',     count: 'text-red-300' },
    blue:    { bg: 'bg-blue-950/40',    border: 'border-blue-700/50',    text: 'text-blue-200',    count: 'text-blue-300' },
    purple:  { bg: 'bg-purple-950/40',  border: 'border-purple-700/50',  text: 'text-purple-200',  count: 'text-purple-300' },
    orange:  { bg: 'bg-orange-950/40',  border: 'border-orange-700/50',  text: 'text-orange-200',  count: 'text-orange-300' },
  };
  const c = colorMap[item.color] || colorMap.amber;
  const clickable = item.count > 0;

  const handleClick = () => {
    if (!clickable) return;
    onJump?.(item.jumpTo);
    onClose?.();
  };

  return (
    <button
      onClick={handleClick}
      disabled={!clickable}
      className={`w-full text-left ${c.bg} border-2 ${c.border} rounded-btn p-3 flex items-center gap-3 transition ${
        clickable ? 'hover:brightness-125 active:scale-[0.98] cursor-pointer' : 'opacity-60 cursor-default'
      }`}
    >
      <div className={`w-10 h-10 rounded-full bg-ink-900/60 flex items-center justify-center flex-shrink-0 ${c.text}`}>
        {item.count === 0 ? <CheckCircle2 className="w-6 h-6"/> : <Icon className="w-5 h-5"/>}
      </div>
      <div className="flex-1 min-w-0">
        <div className={`font-black text-sm ${c.text}`}>{item.label}</div>
        <div className="text-xxs text-dim-300 leading-tight mt-0.5">{item.desc}</div>
      </div>
      <div className="flex items-center gap-1 flex-shrink-0">
        <span className={`text-2xl font-black mono ${c.count}`}>{item.count}</span>
        {clickable && <ChevronRight className={`w-5 h-5 ${c.text} opacity-60`}/>}
      </div>
    </button>
  );
}
