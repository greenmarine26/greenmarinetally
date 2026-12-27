// 트윈 조회창의 속 — 훅·판정·저장 한 벌(옛 화면과 새 화면이 같이 쓴다). 그림은 src/old/TwinOld.jsx · src/new/TwinNew.jsx, 문패는 src/components/searchParts.jsx.
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { sizeLenKnown } from '../tallyReport.js';
import { equipGateText, canRecordWorkNow } from '../workChoice.js';
import { askRecordSwitch } from '../modeSwitch.js';
import { speak } from '../voice.js';
import { canCompleteContainer } from '../utils.js';
import { getEquipNumber } from '../utils.js';
import { findTwinCandidate } from '../twin.js';
import { isSwapSlot } from '../utils.js';
import { fbSwapTwinPositions, fbCompleteContainersAtomic } from '../firebase.js';
import { fbHoldContainers } from '../firebase.js';
import { tellKeyBlocked } from '../components/KeySlotNotice.jsx';
import { useConfirm } from '../components/ConfirmModal.jsx';
import { useEquipNo } from './equipNo.js';

export function useTwin({ voyage, voyageKey, inspector, allContainers, workFilter, onOpenContainer, onManualMode = null, workGroup = null, workTier = null, slotSource = null, bayPairsIn = null,
  full = false, barInfo = null, onBack = null, onSwitchAuto = null, onSingleSearch = null }) {
   // ★ 4.27: full — 한 화면 틀(기존 수동 · 베이뷰 아님)
  const [confirmState, askConfirm] = useConfirm();   // 1.49: 맞교환 확인창 — 브라우저 confirm 대체
  // 1.53: 기다릴 수 있는 물음 — 네이티브 confirm() 은 렌더러를 멈춰 앱을 굳힌다.
  const askYN = (title, message) => new Promise(r => askConfirm({ title, message, confirmLabel: '계속', danger: true, onConfirm: () => r(true), onCancel: () => r(false) }));
  const [q1, setQ1] = useState('');
  const [c1, setC1] = useState(null); // 앞 컨테이너 (선택됨)
  const [c2, setC2] = useState(null); // 뒤 컨테이너 (선택됨, 자동 짝꿍)
  const autoTwin = true; // V9.57(I15): 죽은 토글 정리 — setAutoTwin 참조 0(전수 grep)·UI 토글 없음 → 상수화
  // V9.50: 검수사가 '실제 온 컨'으로 갈아 끼웠으면 자동 계산이 그걸 덮어쓰면 안 된다.
  const [replaced, setReplaced] = useState(false);
  const [twinBusy, setTwinBusy] = useState(false); // 통합 완료 처리 중
  //  ★ 4.27 한 화면 틀 — 검수사 2026-10-15 08:46 «수동은 카드 두장 전에 조회창 앞뒤 두개를 보여주고 2개다 컨번을 입력하면 카드 두장을 보여주고 자동과 같은 화면으로 전환» ·
  //    09:07 «2개 다 넣고 확인 버튼을 누르면 다음으로 넣어가게 해주세요 넣자마자 넘어가면 잘못입력했을 경우 수정을 할수가 없으니».
  //    stage 'input' = 앞·뒤 조회창 + [확인] · 'cards' = 카드 두 장 + [트윈 한 번에 확인] + 아래 칸(앞만/뒤만/둘 다 다름 · 싱글로 한 대씩 · 보류 · 위치 틀림/선박에 없음).
  //    뒤 칸은 자동으로 채우지 않는다(짝 후보 단추를 눌러야 들어간다) — 앞 번호만 넣고 넘어가지 않게.
  const [stage, setStage] = useState('input');
  const [q2, setQ2] = useState('');
  const [singleOnly, setSingleOnly] = useState(false);   // 앞 한 대만(짝 없음)
  const [panel, setPanel] = useState(null);              // 'single' | 'hold' | 'pos' | 'missing'
  const [holdNote, setHoldNote] = useState('');
  const frontRef = useRef(null), backRef = useRef(null);
  const equipNo = useEquipNo();   // TallyOne 1.55: 완료 기록에 갱(호기)을 남긴다

  // 이미 검수 완료된 컨번호 = 짝 후보에서 제외
  // 같은 트윈 작업으로 묶이지 않도록
  const r1 = useMemo(() => {
    if (!q1 || q1.length < 2) return [];
    const Q = q1.toUpperCase();
    //  3.2-01: 트윈 앞 컨 후보도 **작업분**(평택분·시프팅·초과)만 — 통과분이 «유일 후보»로 남아 자동 선택되던 자리(싱글과 한 벌).
    return allContainers.filter(c => {
      if (!canCompleteContainer(c, c._mode)) return false;
      const last4 = c.l4 || c.cn?.slice(-4) || '';
      if (Q.length === 4) return last4 === Q;
      return last4.endsWith(Q) || c.cn?.includes(Q);
    });
  }, [q1, allContainers]);

  // 앞 컨이 1개로 좁혀지면 자동 선택 + 짝꿍 찾기
  // M6.22: voyage.info의 imo/vsl 전달 → 베이사전 활용으로 매칭 정확도 향상
  //        (EDI에 짝수 베이 누락된 경우에도 짝꿍 매칭 보장)
  const shipImo = voyage?.info?.imo || '';
  const shipName = voyage?.info?.vsl || '';
  // TallyOne 1.55: 작업 모드 3갈래 — 'fullSeq' | 'fullOnlySeq' | 'allActual'.
  //   검수사 확정 2026-08-12 — *"EDI가 실어라 한대로 실었습니다. 이게 액츄얼 작업입니다."*
  //   액츄얼에서 검수원이 하는 일은 **칸의 번호를 바꾸는 것**이지 자리를 옮기는 것이 아니다.
  const seqMode = voyage?.info?.seqMode || '';
  //  ★ 4.23-01 2차 — 자동 짝꿍(칸 기준 findTwinCandidate)은 앞 컨이 맞교환 자리가 아닐 때만. 찾은 뒤 컨이 맞교환 자리여도 넣지 않는다(ManualTwinLoad 와 같은 판정 isSwapSlot).
  //    4.23-01 1차가 이 목록에 정해 준 자리를 올리면서, 앞 SPSU2027009(맞교환 자리)의 짝이 계획 짝 3338 대신 그 칸 옆 계획 주인 0468 로 바뀌었다 — 한 번 누르면 거짓 완료.
  const autoMate = (front) => {
    if (isSwapSlot(front)) return null;
    const t = findTwinCandidate(front, allContainers, new Set(), shipImo, shipName);
    return t && !isSwapSlot(t) ? t : null;
  };
  //  ★ 4.23-01 마무리 — 맞교환 자리(앱이 짐작한 칸)가 끼었는데 두 자리가 한 트윈 칸(짝 베이 · 같은 열·단)이 아니면 [트윈 한 번에] 를 내지 않는다.
  //    트윈 한 번 들기는 짝 베이 같은 열·단에 둘이 실린다 — 맞교환 자리 05-02-02 + 계획 07-01-02 처럼 짝이 아니면 적힐 자리 하나가 틀린 것이다(모의 작업장 twin3s 실측).
  //    짝이면 종전대로(속성 같은 맞교환 자리는 확인 한 번에 저장 — 4.23-01 2차 항목 1). 아니면 앞 카드 «📍 위치 지정»(뒤는 짝 칸으로 같이)으로 두 자리를 넣는다.
  const twinPairOk = (a, b) => {
    const bn = (v) => (v ? String(parseInt(v, 10)) : '');
    const p2 = (v) => String(v || '').padStart(2, '0');
    const b1 = bn(a && a.bay), b2 = bn(b && b.bay);
    if (!b1 || !b2 || p2(a.row) !== p2(b.row) || p2(a.tier) !== p2(b.tier)) return false;
    const bp = bayPairsIn || {};
    return bp[b1] === b2 || bp[b2] === b1;
  };
  const swapNoPair = !!(c1 && c2 && c1._mode === 'loading' && (isSwapSlot(c1) || isSwapSlot(c2)) && !twinPairOk(c1, c2));
  useEffect(() => {
    if (replaced) return;   // V9.50: 손으로 바꿔 놓은 카드를 자동 짝꿍이 되돌리지 않는다
    //  ★ 4.27 한 화면 틀 — 앞 칸은 앞 컨만 정한다(뒤는 뒤 칸이 정한다 · 자동으로 채우지 않는다). 카드 단계에서는 목록이 바뀌어도(완료로 빠짐) 카드를 바꾸지 않는다.
    if (full) {
      if (stage !== 'input') return;
      if (r1.length === 1) { if (!c1 || c1.cn !== r1[0].cn) setC1(r1[0]); }
      else if (r1.length === 0) { if (c1) setC1(null); }
      else if (c1 && !r1.some((x) => x.cn === c1.cn)) setC1(null);
      return;
    }
    if (r1.length === 1 && autoTwin) {
      const front = r1[0];
      // 증상2 수정: 같은 앞 컨이 이미 선택돼 있으면(완료로 인한 재실행 등)
      //   화면을 다시 계산해 갈아엎지 않고 현재 짝꿍을 유지한다.
      if (c1 && c1.cn === front.cn) return;
      setC1(front);
      // 짝꿍 탐색 시 완료된 컨도 후보에 포함(excludeCns 비움)해야
      //   앞을 먼저 완료해도 뒤 컨이 계속 보인다.
      const twin = autoMate(front);   // 4.23-01 2차: 앞(또는 찾은 뒤)이 맞교환 자리면 짐작하지 않는다 — 뒤 번호는 검수원이 넣는다(아래 ManualTwinPicker)
      setC2(twin && canCompleteContainer(twin, twin._mode) ? twin : null);   // 3.2-01: 통과분은 짝꿍이 못 된다(수동 지정으로)
    } else if (r1.length === 0) {
      setC1(null);
      setC2(null);
    } else if (r1.length > 1) {
      // V7.60: 끝4자리 중복 — 사용자가 선택 버튼으로 고른 컨이 후보 안에 있으면 유지.
      //   (구) 무조건 null → 버튼 클릭으로 선택해도 즉시 지워져 "선택이 안 됨" (메모 버그).
      if (!c1 || !r1.some(c => c.cn === c1.cn)) { setC1(null); setC2(null); }
    }
  }, [r1, autoTwin, allContainers, shipImo, shipName, c1, replaced, full, stage]);
  //  ★ 4.27 한 화면 틀 — 뒤 칸(끝 4자리 또는 컨번호). 앞 컨은 후보에서 뺀다(같은 컨 두 번 금지). 작업분만(3.2-01 — 앞 칸과 같은 문지기).
  const r2 = useMemo(() => {
    if (!full || !q2 || q2.length < 2) return [];
    const Q = q2.toUpperCase();
    return allContainers.filter((c) => {
      if (!canCompleteContainer(c, c._mode)) return false;
      if (c1 && c.cn === c1.cn) return false;
      const last4 = c.l4 || c.cn?.slice(-4) || '';
      if (Q.length === 4) return last4 === Q;
      return last4.endsWith(Q) || c.cn?.includes(Q);
    });
  }, [full, q2, allContainers, c1]);
  useEffect(() => {
    if (!full || stage !== 'input') return;
    if (r2.length === 1) { if (!c2 || c2.cn !== r2[0].cn) setC2(r2[0]); }
    else if (r2.length === 0) { if (c2) setC2(null); }
    else if (c2 && !r2.some((x) => x.cn === c2.cn)) setC2(null);
  }, [full, stage, r2]);   // eslint-disable-line react-hooks/exhaustive-deps

  //  ★ 4.27 감사 중-2 — 한 화면 틀의 카드는 [확인] 을 누른 때의 c1·c2 사본을 들고 있다. 컨 상세에서 넣은 XRAY 실번호·완료 여부를 보려면 지금 목록에서 다시 읽는다.
  //    같은 컨번호가 양하·선적 둘에 있을 수 있어(시프팅) 모드까지 맞춘다. slotSource 는 완료분까지 든 전체 풀이다.
  const liveOf = (x) => {
    if (!x) return null;
    const src = slotSource || allContainers || [];
    return src.find((y) => y && y.cn === x.cn && y._mode === x._mode) || null;
  };
  const is20 = (x) => !!x && sizeLenKnown({ iso: x.iso, tp: x.tp }) === '20';   // 4.88: 규격 길이 한 벌(자리 판정)

  // 증상3 수정: 옛 c1/c2 객체의 _comp는 갱신되지 않으므로,
  //   최신 allContainers에서 두 컨의 완료 여부를 다시 조회해 판단한다.
  const handleAfterComplete = () => {
    if (full) return;   // ★ 4.27 감사 하-A: 한 화면 틀은 아래 카드 단계 효과 한 벌이 조회창으로 돌린다(늦은 리셋이 다음 쌍 입력을 지우지 않게)
    if (!c1) return;
    const isComp = (cn) => {
      const live = allContainers.find(x => x.cn === cn);
      //  3.2-01: allContainers 는 완료분이 빠진 풀(filteredContainers)이라, 완료된 컨은 «없음»으로 온다 — 없으면 완료다.
      //    종전엔 undefined → false 라 q1 이 안 비워져, 남은 후보(통과분)로 카드가 말없이 갈아 끼워졌다.
      return !live || !!live._comp;
    };
    const c1Done = isComp(c1.cn);
    const c2Done = c2 ? isComp(c2.cn) : true; // 짝꿍 없으면 앞 컨만으로 판단
    if (c1Done && c2Done) {
      setReplaced(false); setQ1(''); setC1(null); setC2(null);
    }
  };

  // 통합 완료: 앞+뒤를 한 번에 처리
  const handleCompleteBoth = async () => {
    if (!c1 || !c2 || twinBusy) return;
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    // 1.56: 갱(호기) 없이 완료 금지 — 인건비 근거(검수사 확정).
    if (!canRecordWorkNow() && !(await askRecordSwitch('완료'))) return;   /* 5.26: 검수사 관리자면 그 자리 호기 창 */   // 3.51: 조회만은 보기만
    const _eqNow = getEquipNumber() || equipNo;   // 5.26 감사 상2: 그 자리에서 작업자로 바뀌면 새 호기
      if (!_eqNow) { alert(equipGateText()); return; }
    //  ★ 4.27 감사 중-2: 한 화면 틀은 지금 목록 값으로 본다(컨 상세에서 넣은 XRAY 실번호 · 이미 확인한 한 대).
    const _pair = full ? [c1, c2].map((x) => ({ ...x, ...(liveOf(x) || {}) })) : [c1, c2];
    //  3.2-01: 통과분은 완료할 수 없다(감사 P1-2 — 뒤 칸에 통과분이 남는 길).
    const _tr = _pair.filter(c => !c._comp && !canCompleteContainer(c, c._mode)).map(c => `${c.cn}(${c._mode === 'loading' ? c.pol : c.pod})`);
    if (_tr.length) { alert(`평택 작업 대상이 아닙니다 — 통과화물 ${_tr.join(', ')}은 확인할 수 없습니다.`); return; }
    // V8.09-06: XRAY 대상은 XRAY 실번호(seal) 입력 전까지 양하확인 차단.
    const xMiss = (c) => c._mode === 'discharge' && c._xray && !String(c._xraySeal?.seal || '').trim();
    const miss = _pair.filter(c => !c._comp && xMiss(c)).map(c => c.cn);
    if (miss.length) {
      alert(`XRAY 실번호를 먼저 입력하세요.\nXRAY 대상 (${miss.join(', ')})은 실번호 입력 전까지 양하확인할 수 없습니다.`);
      return;
    }
    setTwinBusy(true);
    try {
      // TallyOne 1.46: **둘 다 되거나 둘 다 안 되거나** — 순차 2회 write 를 원자 1회로.
      //   종전엔 fbCompleteContainer 를 한 건씩 두 번 불렀다. 앞이 반영되는 순간 그 컨이
      //   목록(filteredContainers)에서 빠져 카드가 통째로 사라지므로, 뒤가 실패해도
      //   화면에는 "처리된 것"처럼 보였다(catch 도 없어 조용히 묻혔다).
      //  ★ 4.27 한 화면 틀: 한 대를 먼저 확인했으면(싱글로 한 대씩·위치 틀림) 그 컨은 다시 찍지 않는다 — 카드의 c 는 옛 값이라 지금 목록으로 본다(완료분은 목록에서 빠진다).
      const _doneNow = (x) => (full ? (() => { const live = allContainers.find((y) => y.cn === x.cn); return !live || !!live._comp; })() : !!x._comp);
      const cns = [c1, c2].filter(c => !_doneNow(c)).map(c => c.cn);
      if (cns.length) await fbCompleteContainersAtomic(voyageKey, c1._mode, cns, inspector, _eqNow);   // 1.55: 갱(호기)
      //  ★ 4.27 감사 하-A: 한 화면 틀은 카드 단계 효과가 조회창으로 돌린다 — 여기 0.5초 타이머까지 두면, 서버 확인이 늦을 때 이미 넣기 시작한 다음 쌍 번호를 지운다.
      if (!full) setTimeout(() => { setReplaced(false); setQ1(''); setC1(null); setC2(null); }, 500);
    } catch (e) {
      alert('처리 실패 — 선적확인은 찍지 않았습니다. 다시 시도해 주세요.\n' + (e?.message || e));
    } finally {
      setTwinBusy(false);
    }
  };

  // V9.50: 번호 수정으로 '실제 온 컨'이 확정되면 그 카드를 갈아 끼운다.
  //   계획 컨은 그 자리에서 밀려나 **이 컨의 옛 계획 자리로** 옮겨진다(V9.52 자리 교환) — 화면도 그걸 따라간다.
  //   최신 상태(allContainers)가 이미 왔으면 그 값을 쓰고, 아직이면 방금 지정한 자리를 얹는다.
  const _freshen = (nc) => {
    const live = allContainers.find(x => x.cn === nc.cn);
    return { ...(live || {}), ...nc, _replaced: true };
  };
  const replaceFront = (nc) => { setReplaced(true); setC1(_freshen(nc)); };
  const replaceBack = (nc) => { setReplaced(true); setC2(_freshen(nc)); };
  //  TallyOne 3.75 (검수사 2026-10-03 «앞에껄 33-07-82를 지정하면 뒤컨테이너는 35-07-82로 자동으로 지정되게 하고 선적을 누르면 둘다 선적»):
  //    앞 카드 위치 수정에서 뒤 컨이 짝꿍 자리로 들어가면, 뒤 카드를 그 컨·그 자리로 갈아 끼운다(같은 컨이면 자리만).
  //    이걸 안 하면 [트윈 한 번에 선적확인]이 옛 뒤 컨을 찍는다 — 확인 버튼은 c1·c2 의 컨번호만 읽는다.
  const handleTwinSaved = ({ partner, slot, front, frontCn }) => {
    if (!partner || !slot) return;
    setReplaced(true);
    const live = allContainers.find(x => x.cn === partner.cn);
    setC2({ ...(live || {}), ...partner, bay: slot.bay, row: slot.row, tier: slot.tier, _replaced: partner.cn !== c2?.cn || !!c2?._replaced });
    if (front) setC1(prev => (prev && prev.cn === frontCn) ? { ...prev, bay: front.bay, row: front.row, tier: front.tier } : prev);
  };

  const handleSwapTwin = () => {
    setReplaced(false);
    setC2(null);
  };

  // V8.25: 트윈 앞뒤 위치 맞교환 — 다른 항에서 앞/뒤 자리를 바꿔 적재하고 미수정인 경우 한 번에 교정.
  //   완료 처리는 안 함.
  const handleSwapPos = () => {
    if (!c1 || !c2 || twinBusy) return;
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    // TallyOne 1.49: 브라우저 confirm() 은 렌더러를 통째로 멈춘다 — 검수원에게는 "앱이 굳은" 것으로 보인다.
    //   실측 2026-08-11: 이 버튼을 누르고 30초 무응답이 두 번. 화면이 멈춘 게 아니라 대화상자가 떠 있었다.
    askConfirm({
      title: '앞뒤 위치 맞바꾸기',
      message: `앞 ${c1.cn} ↔ 뒤 ${c2.cn}\n자리만 교환합니다. 완료 처리는 하지 않습니다.`,
      confirmLabel: '맞바꾸기',
      onConfirm: () => doSwapPos(),
    });
  };

  //  5.67-01: 저장은 자동 가이드와 한 벌(firebase.fbSwapTwinPositions). 자리는 누른 때의 사본이 아니라 지금 목록에서 읽는다.
  const liveRef = useRef(null); liveRef.current = liveOf;
  const doSwapPos = async () => {
    setTwinBusy(true);
    const put = (f) => { setC1((p) => (p && p.cn === c1.cn ? f(p) : p)); setC2((p) => (p && p.cn === c2.cn ? f(p) : p)); };
    try {
      const now = (x) => liveRef.current(x) || x;
      const r = await fbSwapTwinPositions(voyageKey, c1._mode, now(c1), now(c2), inspector);
      if (r.reason === 'key') { tellKeyBlocked(); return; }
      if (!r.ok) {
        if (r.reason === 'moved') put((p) => ({ ...p, ...now(p) }));   // 카드를 지금 자리로 다시 그린다
        if (r.message) alert(`맞바꾸지 못했습니다.\n${r.message}`);
        return;
      }
      put((p) => ({ ...p, ...r.pos[p.cn] }));
      speak('앞뒤 위치를 맞바꿨습니다');
    } finally { setTwinBusy(false); }
  };

  //  ★ 4.27 감사 중-1 — 카드 단계에서 그 쌍이 다 확인되면(싱글로 한 대씩 둘 다 · 40피트 · 앞 한 대만 · 📍 위치 틀림 · 🚫 배에 없음) 조회창으로 돌아간다.
  //    카드의 onAfterComplete(handleAfterComplete)는 누른 때의 목록을 보고, 위 앞 칸 효과는 카드 단계에서 쉰다 — 그래서 여기서 지금 목록으로 본다.
  //    0.5초 뒤(✓ 를 보이고) — [트윈 한 번에 확인] 과 같은 틈. 목록(allContainers)은 완료분이 빠진 풀이라 «없음» 이 곧 완료다.
  useEffect(() => {
    if (!full || stage !== 'cards' || !c1) return undefined;
    const gone = (x) => { const live = allContainers.find((y) => y.cn === x.cn); return !live || !!live._comp; };
    const need = (!singleOnly && is20(c1) && c2) ? [c1, c2] : [c1];
    if (!need.every(gone)) return undefined;
    const t = setTimeout(() => { setReplaced(false); setQ1(''); setC1(null); setQ2(''); setC2(null); setStage('input'); setPanel(null); setSingleOnly(false); }, 500);
    return () => clearTimeout(t);
  }, [full, stage, c1, c2, singleOnly, allContainers]);   // eslint-disable-line react-hooks/exhaustive-deps

  //  ★ 4.27 — 기존 수동 트윈 한 화면 틀(베이뷰 아님). 판정·저장은 종전 함수 그대로(handleCompleteBoth · 카드의 handleComplete·위치 수정 창·handleMissing · fbHoldContainers).
  const holdTwin = async (L1, L2, resetAll, reason) => {
      if (!reason || !L1) return;
      if (!canRecordWorkNow() && !(await askRecordSwitch('보류'))) return;   /* 5.26: 검수사 관리자면 그 자리 호기 창 */
      const cns = [L1, L2].filter((x) => x && !x._comp).map((x) => x.cn);
      if (!cns.length) return;
      const doneN = (slotSource || allContainers).filter((x) => x._mode === workFilter && x._ptk && x._comp).length;
      setTwinBusy(true);
      try {
        await fbHoldContainers(voyageKey, workFilter, cns, reason, inspector, getEquipNumber() || equipNo, doneN);   // 5.26 감사 상2
        try { speak(`${reason}. 보류했습니다.`, { conversational: true }); } catch (e) { /* 소리 꺼짐 */ }
        resetAll();
      } catch (e) {
        alert('보류하지 못했습니다 — ' + (e?.message || e));
      } finally { setTwinBusy(false); }
    };
  

  return {
    voyage, voyageKey, inspector, allContainers, workFilter, onOpenContainer, onManualMode, workGroup, workTier, slotSource, bayPairsIn, full, barInfo,
    onBack, onSwitchAuto, onSingleSearch, confirmState, q1, setQ1, c1, setC1, c2, setC2, setReplaced, twinBusy, stage, setStage, q2, setQ2, singleOnly,
    setSingleOnly, panel, setPanel, holdNote, setHoldNote, frontRef, backRef, r1, seqMode, autoMate, swapNoPair, r2, liveOf, is20, handleAfterComplete,
    handleCompleteBoth, replaceFront, replaceBack, handleTwinSaved, handleSwapTwin, handleSwapPos, holdTwin,
  };
}


//  «뒤 컨 손으로 고르기» 의 친 번호·후보 — 그림(옛·새)의 ManualTwinPicker 가 쓴다
export function useManualTwinPicker({ allContainers, c1, onPick, note = '' }) {
   // 4.23-01 2차: note — 앞 컨이 맞교환 자리라 짝을 안 찾은 이유
  const [q, setQ] = useState('');
  const matches = useMemo(() => {
    if (!q || q.length < 2) return [];
    const Q = q.toUpperCase();
    return allContainers.filter(c => {
      if (c.cn === c1.cn) return false;
      if (!canCompleteContainer(c, c._mode)) return false;   // 3.2-01: 통과분은 짝꿍 후보가 아니다
      const last4 = c.l4 || c.cn?.slice(-4) || '';
      if (Q.length === 4) return last4 === Q;
      // TallyOne 1.55: 전체 컨번호도 받는다 — 다른 입력칸과 규칙을 하나로.
      return last4.endsWith(Q) || (c.cn || '').toUpperCase().includes(Q);
    }).slice(0, 8);
  }, [q, allContainers, c1]);

  

  return {
    onPick, note, q, setQ, matches,
  };
}
