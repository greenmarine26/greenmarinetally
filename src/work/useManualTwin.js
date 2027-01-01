// 위치 지정 트윈의 속 — 훅·판정·저장 한 벌(옛 화면과 새 화면이 같이 쓴다). 그림은 src/old/ManualTwinOld.jsx · src/new/ManualTwinNew.jsx, 문패는 src/components/searchParts.jsx.
import React, { useState, useEffect, useMemo } from 'react';
import { sizeLenKnown } from '../tallyReport.js';
import { equipGateText, canRecordWorkNow } from '../workChoice.js';
import { askRecordSwitch } from '../modeSwitch.js';
import { speakDoneMany } from '../voice.js';
import { canCompleteContainer } from '../utils.js';
import { seqFullConfirmText, buildSlotUniverse, buildOccupancy, getEquipNumber } from '../utils.js';
import { findTwinCandidate, getBayPairs } from '../twin.js';
import { unknownSlotAskOf, bayDefOfShipCode } from '../utils.js';
import { swapTwinBlocked } from '../utils.js';
import { fbReassignContainerPosition, fbCompleteContainersAtomic, fbUnassignContainer } from '../firebase.js';
import { moveThenDone } from '../activityLog.js';
import { useKeyInfo, keyLoadStop } from '../components/KeySlotNotice.jsx';
import { markKeyCells } from '../keySlots.js';
import { useConfirm } from '../components/ConfirmModal.jsx';
import { useEquipNo } from './equipNo.js';

export function useManualTwin({ voyage, voyageKey, inspector, allContainers, onOpenContainer, onBackToAuto = null }) {

  // ── TallyOne 1.54: **이 컴포넌트에는 `askYN` 이 아예 없었다.** ──
  //   아래 두 곳(1.53 에서 네이티브 confirm 을 걷어낸 자리)이 `askYN` 을 부르는데, 그것은
  //   `TwinSearch` 안에 선언된 지역 상수라 여기서는 보이지 않는다 — **완료 기록이 있는 컨을 고르는 순간
  //   ReferenceError 로 손이 멈춘다.** 실오류가 나면 카메라까지 멈추므로 그냥 두면 안 된다.
  //   같은 모양(`useConfirm` + `ConfirmModal`)으로 이 컴포넌트에도 한 벌 둔다.
  const keyInfo = useKeyInfo(voyage);   // 5.64: 키자리
  const [confirmState, askConfirm] = useConfirm();
  const askYN = (title, message, confirmLabel = '계속', danger = true) => new Promise(r => askConfirm({   // 4.26-02: danger — «이번 항차 계획에 없는 칸»(베이매트릭스엔 있음)은 붉지 않게
    title, message, confirmLabel, danger, onConfirm: () => r(true), onCancel: () => r(false),
  }));
  const [q1, setQ1] = useState(''); const [q2, setQ2] = useState('');
  const [c1, setC1] = useState(null); const [c2, setC2] = useState(null);
  const [step, setStep] = useState('pick');   // 'pick' | 'pos'
  const [bay, setBay] = useState(''); const [row, setRow] = useState(''); const [tier, setTier] = useState('');
  const [busy, setBusy] = useState(false);
  const [pickBay, setPickBay] = useState(null);          // V8.83: 자리 선택 그리드 — 베이 먼저
  const [manualOpen, setManualOpen] = useState(false);   // V8.83: 직접 입력 접이식
  //  3.2-01(재감사 P1-A): 위치 지정 방식도 통과분(POL≠평택·리스트 미등재)은 후보가 아니다 — 선적 EDI(출항본)는 통과분 292/487(PCBJ 2609N)을 그대로 든다.
  const pool = useMemo(() => allContainers.filter(c => c._mode === 'loading' && canCompleteContainer(c, 'loading')), [allContainers]);
  const equipNo = useEquipNo();   // TallyOne 1.55: 완료 기록에 갱(호기)을 남긴다
  // V8.83: 자리 선택 그리드 — 20ft 계획 자리(완료=회색 선택불가). 위치수정 창과 같은 방식(사용자 확정).
  const is20 = (c) => sizeLenKnown({ iso: c.iso, tp: c.tp }) === '20';   // 4.88: 규격 길이 한 벌(자리 판정이라 규격·tp 만 — 컨번호 규칙 없음)   // 3.60-12: 장비코드 DC20 도
  // ── TallyOne 1.55: **칸은 컨이 아니다.** ──────────────────────────────
  //   검수사 확정 2026-08-12 — *"컨테이너가 빠져야 하는데 자리가 빠진 이유
  //   (손님이 나가야 하는데 방이 나가버린 상황). 카고플랜은 변함이 없어야 한다."*
  //   *"EDI가 실어라 한대로 실었습니다. 이게 액츄얼 작업입니다."* — 자리는 계획대로 전부 찬다.
  //   바뀌는 것은 그 칸에 걸린 번호뿐이다.
  //   종전 이 자리 그리드는 pool 의 **컨을 하나씩 자리 항목으로 push** 했다. 중복 제거가 없어
  //   ① 같은 칸이 두 번(`√01-02` 와 `01-02` 나란히) ② 다 찬 베이에 「남은 N자리」
  //   ③ 계획 주인이 옮겨 가면 **칸이 소멸** ④ remain===0 으로 **베이 잠김**
  //     (실측 DXQD 2631W: `B11 남은 0자리` 인데 실제로는 4칸이 비어 있었다)
  //   ⑤ 베이를 끝내도 화면이 안 넘어감 — 다섯 증상이 이 한 줄에서 나왔다.
  //   → 칸 목록은 buildSlotUniverse, 점유는 buildOccupancy(utils.js 한 벌)로 낸다.
  //   실측 검증 완료: DXQD 2631W 15개 베이 720건 대조 — 선사 원본 칸과 불일치 0.
  const slotUniverse = useMemo(() => {
    // 이 패널은 상위(allContainers)에서 실체 자리를 c.bay 로 승격시켜 놨다 — 계획 좌표는 _bay_planned 에 있다.
    //   계획 좌표를 _edi_* 로 되살려 같이 넘긴다. 그래야 컨이 옮겨 가도 **계획 칸이 남는다.**
    //   승격 전 원본(실제 실린 자리)도 함께 넘겨 계획에 없던 칸도 목록에서 빠지지 않게 한다.
    const planView = pool.map(c => (c._bay_planned
      ? { ...c, _edi_bay: c._bay_planned, _edi_row: c._row_planned, _edi_tier: c._tier_planned }
      : c));
    const uni = buildSlotUniverse([...pool, ...planView], is20);
    return markKeyCells(uni, keyInfo, true);   // 5.64: 막힌 키자리도 «키»로 보인다(고를 수 없다)
  }, [pool, keyInfo]);
  // 점유 — 그 칸에 지금 누가 있는가. 완료된 쪽이 이긴다(실물이 이름표를 이긴다).
  const slotOcc = useMemo(() => buildOccupancy(pool, c => !!c._comp), [pool]);
  // 칸의 상태는 **세 갈래**다.
  //   done  — 그 칸에 완료된 컨이 실제로 있다(선택 불가, ✓)
  //   named — 완료는 아니고 이름표만 걸려 있다(계획 주인이 아직 창고에 있다). **선택 가능**
  //   empty — 진짜 빈 칸. 선택 가능
  const slotsByBay = useMemo(() => {
    const out = {};
    Object.keys(slotUniverse).forEach(b => {
      out[b] = slotUniverse[b].map(sl => {
        const occ = slotOcc.get(`${b}/${sl.row}/${sl.tier}`);
        return {
          bay: b, row: sl.row, tier: sl.tier,
          cn: occ ? occ.cn : null,
          done: !!(occ && occ.done),
          named: !!(occ && !occ.done),
          key: !!sl.key && !(occ && occ.done),   // 5.64: 실물이 실린 칸이 아니면 막힌 칸
        };
      });
    });
    return out;
  }, [slotUniverse, slotOcc]);
  const findMatches = (q, excludeCn) => {
    if (!q || q.length < 2) return [];
    const Q = q.toUpperCase();
    return pool.filter(c => c.cn !== excludeCn && (() => {
      const l4 = c.l4 || c.cn?.slice(-4) || '';
      return Q.length === 4 ? l4 === Q : (l4.endsWith(Q) || c.cn?.includes(Q));
    })()).sort((a, b) => (!!a._comp) - (!!b._comp)).slice(0, 8);
  };
  const r1 = useMemo(() => findMatches(q1, c2?.cn), [q1, pool, c2]);
  const r2 = useMemo(() => findMatches(q2, c1?.cn), [q2, pool, c1]);
  useEffect(() => { if (r1.length === 1 && (!c1 || c1.cn !== r1[0].cn)) setC1(r1[0]); else if (r1.length === 0 && c1) setC1(null); }, [r1]);
  useEffect(() => { if (r2.length === 1 && (!c2 || c2.cn !== r2[0].cn)) setC2(r2[0]); else if (r2.length === 0 && c2) setC2(null); }, [r2]);

  // V9.48: 앞을 넣으면 **뒤(짝꿍)를 양하처럼 자동으로 불러온다**(사용자 요청 2026-08-03).
  //   근거: 선적이 자동화되면서 플랜 짝 자리 그대로 맞춰 오는 경우가 크게 늘었다.
  //   양하 트윈(TwinSearch)이 쓰는 findTwinCandidate 를 그대로 쓴다 — 판정을 두 벌로 만들지 않는다.
  //   ⚠ 뒤 칸을 검수사가 이미 채웠으면 건드리지 않는다(사람 입력이 우선).
  const shipImo = voyage?.info?.imo || '';
  const shipName = voyage?.info?.vsl || '';
  //  ★ 4.23-01 2차 — **앞 컨이 맞교환 자리(3.13 — 계획 칸을 남이 차지해 옮겨 보이는 자리)면 뒤 컨을 칸으로 짐작하지 않는다.**
  //    그 자리 옆 칸의 계획 주인은 이 컨과 같은 트윈으로 오는 컨이 아니다 — 2차 시뮬(OBWH 05 홀드) 앞 SPSU2027009 를 넣자 뒤가 계획 짝 3338 대신
  //    맞교환 자리 옆 칸 주인 0468 로 채워지고 «플랜 그대로 (짝 확인됨)» → 한 번 누르면 0468 거짓 완료. 뒤 번호는 검수원이 넣는다.
  //    찾은 뒤 컨이 맞교환 자리인 경우도 같다. 계획 짝을 대신 넣지도 않는다 — 앞 컨이 계획 칸에 안 실렸으니 계획 짝이 어디 실렸는지 앱은 모른다.
  //    판정은 utils.swapTwinBlocked 한 벌(트윈 조회 TwinSearch 와 같다). 27.01.004 — 앞뒤가 둘 다 밀려나 짝 칸으로 옮겨진 같은 속성 20피트는 채운다.
  useEffect(() => {
    if (!c1 || c2 || q2) return;
    const t = findTwinCandidate(c1, pool, new Set(), shipImo, shipName);
    if (t && !swapTwinBlocked(c1, t)) setC2(t);
  }, [c1, c2, q2, pool, shipImo, shipName]);

  const bayPairs = useMemo(() => {
    try { return getBayPairs(pool, voyage?.info?.imo || '', voyage?.info?.vsl || '') || {}; } catch { return {}; }
  }, [pool, voyage]);
  const pairBay = bay ? (bayPairs[String(parseInt(bay, 10))] || null) : null;
  const rowP = row ? String(row).padStart(2, '0') : '';
  const tierP = tier ? String(tier).padStart(2, '0') : '';
  const backPos = pairBay && rowP && tierP ? { bay: pairBay, row: rowP, tier: tierP } : null;
  // TallyOne 1.55: 짝꿍 자리가 **플랜에 있는가**는 컨이 아니라 **칸**에 물어야 한다.
  //   종전엔 "그 좌표에 지금 컨이 있나"로 봐서, 짝 자리 주인이 다른 데로 옮겨 가면
  //   멀쩡한 플랜 자리에 「⚠ 플랜에 없는 자리(싱글 자리)」 경고가 붙었다(칸 소멸 증상 ③).
  const pairSlotPlanned = backPos ? (slotUniverse[backPos.bay] || []).some(sl => sl.row === backPos.row && sl.tier === backPos.tier) : false;

  const resetAll = () => { setQ1(''); setQ2(''); setC1(null); setC2(null); setStep('pick'); setBay(''); setRow(''); setTier(''); setPickBay(null); setManualOpen(false); };

  // V9.48: **지정 자리가 우선이다**(사용자 확정 2026-08-03).
  //   종전엔 [수동 배정 확인]이 두 컨을 무조건 미배정시키고 자리를 다시 고르게 했다.
  //   플랜 짝 자리 그대로 실려 오는 경우가 늘었는데, 맞는 자리를 지우고 다시 찍는 건 헛일이고
  //   손으로 다시 고르다 틀릴 여지만 만든다. → 자리가 맞으면 **그대로 선적확인**,
  //   실제가 다를 때만 [위치 지정]으로 간다.
  const _bn = (v) => (v ? String(parseInt(v, 10)) : '');
  const planPair = useMemo(() => {
    if (!c1 || !c2) return null;
    const b1 = _bn(c1.bay), b2 = _bn(c2.bay);
    if (!b1 || !b2 || !c1.row || !c1.tier || !c2.row || !c2.tier) return null;
    if (c1.row !== c2.row || c1.tier !== c2.tier) return null;   // 같은 row·tier 여야 한 슬롯
    if (bayPairs[b1] !== b2 && bayPairs[b2] !== b1) return null;
    // 앞뒤: **작은 베이가 앞**(지침 — 방향은 규칙으로 고정, 데이터로 추론하지 않는다).
    //   실선박의 짝 맵은 양방향이라(19↔21) 맵만으로는 앞뒤를 가릴 수 없다 — 번호로 가른다.
    return { ok: true, swapped: parseInt(b1, 10) > parseInt(b2, 10) };
  }, [c1, c2, bayPairs]);

  const swapFrontBack = () => {
    const a = c1, b = c2, qa = q1, qb = q2;
    setC1(b); setC2(a); setQ1(qb); setQ2(qa);
  };

  // [지정 자리 그대로 트윈 선적확인] — 재배정 없이 확인만. 위치는 이미 플랜대로다.
  const completeAtPlan = async () => {
    if (busy) return;
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    // 1.56: 갱(호기) 없이 완료 금지 — 인건비 근거(검수사 확정).
    if (!canRecordWorkNow() && !(await askRecordSwitch('완료'))) return;   /* 5.26: 검수사 관리자면 그 자리 호기 창 */   // 3.51: 조회만은 보기만
    const _eqNow = getEquipNumber() || equipNo;   // 5.26 감사 상2: 그 자리에서 작업자로 바뀌면 새 호기
      if (!_eqNow) { alert(equipGateText()); return; }
    const done = [c1, c2].filter(c => c._comp);
    // 1.53: 네이티브 confirm() 제거 — 브라우저 확인창은 뜨는 순간 앱이 통째로 멈춘다(실측 2026-08-12).
    if (done.length && !(await askYN('이미 선적확인된 컨입니다',
      `${done.map(c => c.cn).join(', ')}는 이미 선적확인 기록이 있습니다(그 기록은 그대로 둡니다).\n나머지만 진행할까요?`))) return;
    {   //  3.2-01: 통과분 문지기 — 쓰는 자리 앞에서 한 번 더
      const _tr = [c1, c2].filter(c => !canCompleteContainer(c, 'loading'));
      if (_tr.length) { alert(`평택 선적 대상이 아닙니다 — 통과화물 ${_tr.map(c => `${c.cn}(${c.pol || '?'})`).join(', ')}은 선적확인할 수 없습니다.`); return; }
    }
    setBusy(true);
    try {
      // TallyOne 1.55: 마지막 인자 = 갱(호기). 갱이 안 남으면 갱별 대수를 되살릴 수 없다(인건비가 걸린 값).
      const _r = await fbCompleteContainersAtomic(voyageKey, 'loading', [c1.cn, c2.cn], inspector, _eqNow);
      speakDoneMany((_r && _r.done) || []);   // 4.86-02: 실제로 완료된 컨만 읽는다(이미 완료된 컨은 덮지 않는다)
      resetAll();
    } catch (e) {
      alert(`처리 실패 — 선적확인은 찍지 않았습니다. 다시 시도하세요.\n${e?.message || e}`);
    } finally { setBusy(false); }
  };

  // [수동 배정 확인] — 기존 위치를 보여준 상태에서 확인 = 두 컨 즉시 미배정 (사용자 확정)
  // 1.55-02: 프리필 기준 컨을 인자로 — 맞바뀜(⇄)에서는 앞 실물 = c2 의 계획 칸이다.
  //   종전엔 무조건 c1 계획 칸을 집어 줘서, 그대로 확정하면 맞바뀜의 반대(계획 그대로)가 기록됐다(독립 재검증 P0-2).
  const confirmManual = async (prefillC) => {
    const pf = (prefillC && prefillC.cn) ? prefillC : c1;
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    const done = [c1, c2].filter(c => c._comp);
    if (done.length && !(await askYN('이미 선적확인된 컨입니다',
      `${done.map(c => c.cn).join(', ')}는 이미 선적확인 기록이 있습니다.\n오선적 기록일 수 있습니다. 계속할까요?`))) return;
    setBusy(true);
    try {
      await fbUnassignContainer(voyageKey, 'loading', c1.cn, inspector);
      await fbUnassignContainer(voyageKey, 'loading', c2.cn, inspector);
      // TallyOne 1.55: **지금 작업 중인 칸이 기본값이어야 한다.**
      //   종전엔 자리 그리드가 빈 상태로 열려, 방금 화면에 떠 있던 그 칸을 검수원이 다시 골라야 했다
      //   (베이 한 번 + 칸 한 번 = 쌍마다 두 번의 헛클릭). 앞 컨의 계획 칸을 미리 집어 준다.
      const b0 = pf.bay ? String(parseInt(pf.bay, 10)) : '';
      if (b0 && pf.row && pf.tier) { setPickBay(b0); setBay(b0); setRow(pf.row); setTier(pf.tier); }
      setStep('pos');
    } catch (e) { alert(`자리 비우기 실패: ${e?.message || e}`); }
    finally { setBusy(false); }
  };

  // TallyOne 1.54: 자리 배정 한 번 — 시퀀스 항차에서 되물어야 하면 앱 안 모달로 묻고 다시 부른다.
  //   ⛔ 네이티브 confirm() 은 뜨는 순간 앱이 통째로 멈춘다(실측 30분 정지). 1.53 에서 전부 걷어냈다.
  //   실패(취소 포함)면 null 을 돌려준다 — 부르는 쪽이 선적확인을 찍지 않고 멈춘다.
  const _seqAsk = async (cn, b, r, t, halfNote = '') => {   // 4.26-03(감사 하-2): halfNote — 앞 컨은 이미 넣었는데 뒤 컨이 취소·실패하면 그 사실을 말한다
    let res = await fbReassignContainerPosition(voyageKey, 'loading', cn, b, r, t, inspector, { actualWork: true, quiet: true });
    if (res && res.ok === false && res.needConfirm === 'seqFull') {
      const ok = await askYN('시퀀스 자리입니다', seqFullConfirmText(res), '그래도 넣는다');
      if (!ok) { if (halfNote) alert(halfNote); return null; }
      res = await fbReassignContainerPosition(voyageKey, 'loading', cn, b, r, t, inspector,
        { actualWork: true, seqConfirmed: true, quiet: true });
    }
    if (!res || res.ok === false) {
      alert(`${cn} 자리를 배정하지 못했습니다 — 선적확인은 찍지 않았습니다.${halfNote ? `\n${halfNote}` : ''}`);
      return null;
    }
    return res;
  };

  // [트윈 선적확인] — 앞 지정 위치 + 뒤 짝꿍 자동, 재배정 후 완료 2건 원자 처리
  const completeBoth = async () => {
    if (busy) return;
    const bn = parseInt(bay, 10);
    if (!Number.isFinite(bn) || !rowP || !tierP) { alert('앞 컨 위치(Bay/Row/Tier)를 입력하세요'); return; }
    if (!backPos) { alert('짝꿍 베이가 없는 자리입니다 — 싱글 모드로 처리하세요'); return; }
    // 1.56: 갱(호기) 없이 완료 금지 — 갱 없는 완료는 인건비 근거가 없다(검수사 확정).
    if (!canRecordWorkNow() && !(await askRecordSwitch('완료'))) return;   /* 5.26: 검수사 관리자면 그 자리 호기 창 */   // 3.51: 조회만은 보기만
    const _eqNow = getEquipNumber() || equipNo;   // 5.26 감사 상2: 그 자리에서 작업자로 바뀌면 새 호기
    if (!_eqNow) { alert(equipGateText() + '\n갱이 없는 완료는 그 갱의 작업 기록이 남지 않습니다 — 아주 중요한 값입니다.'); return; }
    setBusy(true);
    try {
      // ── 1.56: **이 배 자료에 없는 자리 확인** (검수사 확정 — "들어갈 자리 자체가 없는데 선적이 된다는게
      //   컨테이너 하나 분실". TBJU2326007 19-08-06 실사고). 칸 우주(slotUniverse)에 없는 좌표면
      //   저장 전에 묻는다. 시프팅·특수 적재만 통과 — 이유 없이 계속하면 장부에서 분실된다.
      const _known = (b, r, t) => {
        const bb = String(parseInt(b, 10));
        return (slotUniverse[bb] || []).some(s => s.row === String(r) && s.tier === String(t));
      };
      const _rowsTxt = (b) => {
        const bb = String(parseInt(b, 10));
        return [...new Set((slotUniverse[bb] || []).map(s => s.row))].sort().join(' ');
      };
      //  4.26-02: 물음 글은 utils.unknownSlotAskOf 한 벌(위치 지정 창과 같은 말) — 베이매트릭스에 있는 칸이면 «이번 항차 계획에 없는 칸»(붉지 않음).
      const _bd = bayDefOfShipCode(voyage?.info?.vsl || String(voyageKey || '').split('_')[0]);
      if (keyLoadStop(keyInfo, [{ bay, row: rowP, tier: tierP }, backPos])) return;   // 5.64: 앞·뒤 어느 쪽이든 막힌 키자리면 저장하지 않는다(완료도 아직 안 찍었다 — 자리를 다시 고른다)
      for (const [lbl, b, r, t] of [['앞', bay, rowP, tierP], ['뒤', backPos.bay, backPos.row, backPos.tier]]) {
        if (_known(b, r, t)) continue;
        const _q = unknownSlotAskOf({ lbl, bay: b, row: r, tier: t, rowsText: _rowsTxt(b), bayDef: _bd });
        if (!(await askYN(_q.title, _q.message, _q.confirmLabel, _q.danger))) return;
      }
      // ── 1.56: **아래 단이 비어 있으면 허공 적재다** (검수사 확정 — "2단이 비었는데 3단 즉 허공에 띄웠습니다").
      //   홀드 02→04→06(→08), 데크 82→84→86 — 아래 칸이 이 배에 있고 아직 실물이 없으면 묻는다.
      const _belowEmpty = (b, r, t) => {
        const n = parseInt(t, 10);
        if (!Number.isFinite(n) || n <= 2 || n === 80 || n === 82) return null;
        const bt = String(n - 2).padStart(2, '0');
        if (!_known(b, r, bt)) return null;
        const o = slotOcc.get(`${parseInt(b, 10)}/${r}/${bt}`);
        return (o && o.done) ? null : bt;
      };
      for (const [lbl, b, r, t] of [['앞', bay, rowP, tierP], ['뒤', backPos.bay, backPos.row, backPos.tier]]) {
        const bt = _belowEmpty(b, r, t);
        if (bt && !(await askYN('아래 단이 비어 있습니다', `${lbl} 컨 자리 ${r}-${t} 아래(${r}-${bt})에 아직 실물이 없습니다.\n허공에 얹는 기록이 됩니다 — 아래부터가 순서입니다. 그래도 계속할까요?`))) return;
      }
      // 1.55-03: 이미 실물이 실린 칸이면 **배정 전에** 묻는다 — firebase 는 차단하지 않고 밀어내며,
      //   이 경로는 그 반환(displacedWasCompleted)을 안 읽어 조용히 지나갔다(독립 재검증 P1-11).
      const _occAt = (b, r, t) => { const n = parseInt(b, 10); const o = slotOcc.get(`${Number.isFinite(n) ? n : b}/${r}/${t}`); return (o && o.done) ? o : null; };
      const _hits = [_occAt(bay, rowP, tierP), _occAt(backPos.bay, backPos.row, backPos.tier)].filter(Boolean);
      if (_hits.length && !(await askYN('이미 실물이 실린 칸입니다',
        `${_hits.map(o => String(o.cn)).join(', ')} 가 그 칸에 이미 선적확인돼 있습니다.\n계속하면 그 기록이 밀려납니다. 계속할까요?`))) return;
      // V9.52: 자리 교환 — 밀려난 계획 컨은 이 컨의 옛 자리로 옮겨 대기(미배정 떠돌이 방지)
      // TallyOne 1.54: `actualWork` 는 **자연어 탭의 자동/수동 모드**에서 온 것이지 시퀀스 여부가 아니다.
      //   (앞선 판이 "자동=시퀀스, 수동=액츄얼"로 잘못 읽었다 — 검수사가 오늘 정정했다.
      //    시퀀스 여부는 항차 속성 `info.seqFull` 이고, firebase 가 그것으로 판정한다.)
      //   시퀀스 항차면 함수가 **아무것도 쓰지 않고** `needConfirm:'seqFull'` 로 돌아선다 —
      //   안 받으면 조용한 실패다(선적확인만 찍히고 자리는 그대로).
      const moved = { voyageKey, mode: 'loading', cns: [] };
      await moveThenDone(moved, async () => {   // 5.66: 자리 둘 + 완료가 한 줄 — 완료까지 못 가면 옮긴 자리를 남긴다
      const r1 = await _seqAsk(c1.cn, bay, rowP, tierP);
      if (!r1) return;
      moved.cns.push(c1.cn);
      const r2 = await _seqAsk(c2.cn, backPos.bay, backPos.row, backPos.tier,
        `앞 컨 ${c1.cn} 은(는) ${parseInt(bay, 10)}-${rowP}-${tierP} 에 넣었습니다.\n뒤 컨 ${c2.cn} 은(는) 넣지 않았고 선적확인은 두 대 모두 찍지 않았습니다.\n뒤 컨 자리를 다시 정하거나, 앞 컨을 조회 → 큰 카드 «📍 위치 지정» 으로 되돌리세요.`);
      if (!r2) return;
      moved.cns.push(c2.cn);
      {   //  3.2-01: 통과분 문지기
        const _tr = [c1, c2].filter(c => !canCompleteContainer(c, 'loading'));
        if (_tr.length) { alert(`평택 선적 대상이 아닙니다 — 통과화물 ${_tr.map(c => `${c.cn}(${c.pol || '?'})`).join(', ')}은 선적확인할 수 없습니다.`); return; }
      }
      await fbCompleteContainersAtomic(voyageKey, 'loading', [c1.cn, c2.cn], inspector, _eqNow);   // 1.55: 갱(호기)
      speakDoneMany([c1.cn, c2.cn]);   // 5.34: 한 번에 이어 부른다
      resetAll();
      });
    } catch (e) { alert(`처리 실패 — 선적확인은 찍지 않았습니다. 다시 시도하세요.\n${e?.message || e}`); }
    finally { setBusy(false); }
  };

  

  return {
    onBackToAuto, confirmState, q1, setQ1, q2, setQ2, c1, setC1, c2, setC2, step, setStep, bay, setBay, row, setRow, tier, setTier, busy, pickBay,
    setPickBay, manualOpen, setManualOpen, slotsByBay, r1, r2, rowP, tierP, backPos, pairSlotPlanned, _bn, planPair, swapFrontBack, completeAtPlan,
    confirmManual, completeBoth,
  };
}
