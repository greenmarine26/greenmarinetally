// 새 작업 화면의 몸(56~360) — 카드 · 확인 단추 · 작은 단추 넷 · 상태 줄. GuidedWorkPanel 이 준 지금 값(vm)을 그리기만 하고, 누르면 지금 함수를 부른다(설계 1-8 · 2절).
import { viewCraneNow } from '../viewCrane.js';
import React, { useEffect, useRef, useState } from 'react';
import Work2Card from './Work2Card.jsx';
import FitLine from './FitLine.jsx';
import { sceneOf, primaryOf, smallsOf, warnsOf, warnLineOf, statusOf, rightOf, coverWarnOf, failWarnOf, sheetNameOf, SHEET_TITLE } from './scene.js';
import { useTwoTap, sigOf } from './useTwoTap.js';
import Work2Sheet from './Work2Sheet.jsx';
import { BayPanel, EquipPanel, MoreTop, MoreBottom, WarnPanel, UndoPanel, BayFirstRow, FixSideRow } from './Work2Panels.jsx';
import { isAtprWeiEmpty } from '../esealVoice.js';
import { mineEndOf } from './craneEnd.js';
import ConflictText from '../components/ConflictText.jsx';
import { port3 } from '../tallyReport.js';   // 항구 세 글자 — 마감텔리와 같은 함수
import { lastDoneOf, floorOf, setFloor } from './lastDone.js';
import { keyBelowOf } from '../keySlots.js';
import { bayModeTierOf } from '../bayMode.js';
import { twinWtOf } from '../nlSearch.js';
import { mirGotoRequest } from '../guideGoto.js';
import { canWorkNow } from '../workChoice.js';
import { crewCraneNo, degText, formatWt, isFullReefer, isoShown, loadingSlotOf, sealCheckOf, sealOthersOf, inspectionSealOf, isoToLabel } from '../utils.js';

const HEAVY_BLINK_KG = 27000;   // GuidedWorkPanel 의 깜박임 기준과 같다(5.11 검수사 «27톤이상인 컨에 깜박임»)
const posOf = (c) => (c && c.bay ? `${parseInt(c.bay, 10)}-${c.row}-${c.tier}` : '자리 없음');
const last4 = (cn) => String(cn || '').slice(-4);

//  카드 한 줄에 적을 것 — 값은 모두 지금 판정(markOf · inspectionSealOf …)에서 온다
function rowOf(c, side, vm) {
  const m = vm.markOf(c) || c;
  const unknown = !!vm.warnOf({ main: c });
  const fe = String(c.fe || '').toUpperCase();
  const seal = inspectionSealOf(c);
  const marks = [];
  const temp = m.tmp ?? c.tmp;
  //  표시는 지금 화면 카드의 칩과 같은 조건(가39·가44~가50). 시프팅·본선 잔류는 경고 줄이 말한다.
  if (m.urgent || m._urgent) marks.push({ text: '긴급', tone: 'red', keep: true });
  if (String(temp ?? '').trim()) marks.push({ text: `❄${degText(temp)}`, tone: 'cold', keep: true });
  else if (isFullReefer(m)) marks.push({ text: '리퍼', tone: 'cold' });
  if (c.dg || m.dg) marks.push({ text: 'DG', tone: 'red', keep: true });
  if (c.fr) marks.push({ text: 'FR', keep: true });
  if (c.ot) marks.push({ text: 'O/T', keep: true });
  if (c.oog) marks.push({ text: 'OOG', tone: 'red', keep: true });
  if (m.lugg) marks.push({ text: '🧳 수화물', keep: true });
  if (m.mkcon) marks.push({ text: '제작컨' });
  if (c._extraOfList) marks.push({ text: '＋ 추가분' });
  const port = vm.mode === 'loading' ? (c.pod || c.pol) : (c.pol || c.pod);
  const xray = vm.mode === 'discharge' && c._xray;
  return {
    c, side, cn: c.cn, posUnknown: unknown, pos: unknown ? '자리 미정' : posOf(c),
    iso: c.tp || isoToLabel(c.iso) || isoShown(c.iso), fe: fe === 'E' ? '엠티' : fe === 'F' ? '풀' : '', port: port3(port), wt: c.wt ? formatWt(c.wt) : '', opr: c.op || c.opr || c.operator || '', marks,
    heavy27: !!(vm.card && vm.card.twin && !vm.singleMode && [vm.card.main?.cn, vm.card.twin?.cn].includes(c.cn) && twinWtOf(c) >= HEAVY_BLINK_KG),
    sealText: seal ? `실 ${seal}` : (fe === 'E' ? '엠티 · 실 없음' : '실 미입력'),
    sealMark: sealCheckOf(c).mark ? c : null,
    sealTwo: sealOthersOf(c),   // 5.84-01: 세관·선사 실이 완전히 다르면 둘 다
    eseal: vm.mode === 'loading' && isAtprWeiEmpty(vm.voyage?.info?.vsl || '', c) ? { val: String(vm.voyage?.loading?.records?.[c.cn]?.eseal || vm.voyage?.loading?.ediContainers?.[c.cn]?.eseal || c.eseal || '').trim() } : null,
    xrayMissing: !!vm.xraySealMissing(c),
    xrayText: xray ? (vm.xraySealMissing(c) ? '★ X-RAY 번호 없음' : `X-RAY ${String(c._xraySeal?.seal || '')}`) : '',
  };
}

//  경고 줄 재료(2-4)
function warnCardOf(c, side, vm, picked) {
  const chk = sealCheckOf(c);
  const dup = (vm.sealDupWarn || []).find((d) => d.cn === c.cn);
  const ls = vm.mode === 'loading' ? loadingSlotOf(c) : null;
  const iso = vm.isoPickOf(c);
  return {
    side,
    keyBelow: vm.mode === 'discharge' && keyBelowOf(vm.keyInfo, c).length > 0,
    above: !!(vm.pulledOn && vm.pulledBay && !vm.availCards.includes(vm.card)),
    shift: !!c._shift, keep: !!c._keep,
    posUnknown: !!(ls && ls.kind === 'swapWarn'),
    seal: { error: !!(chk && chk.error), trunc: !!(chk && chk.trunc), zero: !!(chk && chk.zero), short: !!(chk && chk.short), unknown: !!(chk && chk.unknown), big: chk ? chk.big : '', dup: dup ? dup.partners.map(last4).join('·') : '' },
    isoDiff: !!iso,
    swapSlot: ls && ls.kind === 'swap' ? ls.plan : '',
    picked,
  };
}

export default function Work2Body({ vm }) {
  const { w2, mode, card, selectedGroup, selectedTier, remaining, unassigned, allContainers, equip, inspector, voyage } = vm;
  const viewOnly = !canWorkNow();
  const centerOfRow = (c) => vm.groupCenterOf(c.bay);
  const restN = remaining.length + unassigned.length;
  const shipDone = vm.doneN;
  const shipAll = shipDone + remaining.filter((c) => c._ptk).length + unassigned.filter((c) => c._ptk).length;
  const tierOk = (c) => (selectedTier === 'deck' ? parseInt(c.tier, 10) >= 80 : parseInt(c.tier, 10) < 80);
  const tierDone = selectedGroup == null || !selectedTier ? 0 : allContainers.filter((c) => c._mode === mode && c._ptk && c._comp && centerOfRow(c) === selectedGroup && tierOk(c)).length;
  const tierAll = tierDone + vm.tierRemainConts.length;
  const group = selectedGroup == null ? null : vm.groups.find((x) => x.center === selectedGroup);
  const inGroup = selectedGroup == null ? [] : remaining.filter((c) => centerOfRow(c) === selectedGroup);
  const deckN = inGroup.filter((c) => parseInt(c.tier, 10) >= 80).length;
  const holdN = inGroup.length - deckN;
  const lockOf = group && mode === 'discharge' ? vm.holdDeckGateOf(group.center) : null;
  const gate = lockOf && !lockOf.own ? { n: lockOf.n, center: lockOf.center, label: w2.bay.titleOf(lockOf.center) } : null;
  const listGroup = selectedGroup == null ? null : vm.pickGroups.find((x) => x.center === selectedGroup);
  const listOnly = !!(listGroup && listGroup.listOnly && !vm.groups.some((x) => x.center === selectedGroup));
  const hasCard = !!card && !vm.deckDonePromptD && !vm.holdDonePrompt;
  const noCard = !card;
  const closeD = noCard && !vm.hatchAuto && mode === 'discharge' && vm.holdWorkedD && !vm.hatchCloseDone && !vm.isHatchDoneSaved(selectedGroup, 'close');
  //  완료 보고는 보고 창(WorkReportModal)의 함수 그대로 — 창은 닫아 둔 채 apiRef 로 받는다. 호기도 그 창이 정한 내 호기다(머리의 호기가 아니다).
  const apiRef = w2.page?.reportApi;
  const api = apiRef?.current || null;
  const myEquip = api ? (api.myEquip || '') : '';
  const [, setApiTick] = useState(0);
  useEffect(() => {
    const h = () => setApiTick((n) => n + 1);
    h();
    window.addEventListener('t1-reportapi', h);
    return () => window.removeEventListener('t1-reportapi', h);
  }, []);
  const tap = useTwoTap([selectedGroup, selectedTier, restN, mode, card?.main?.cn || '', w2.sheet.name].join('|'));
  const [fail, setFail] = useState(false);
  const lw = api?.activeWork?.[myEquip]?.loading;
  const after = selectedGroup == null ? null : w2.bay.after(selectedGroup);
  const floorKey = `${vm.voyageKey}|${mode}|${inspector}`;
  const lastRows = lastDoneOf(allContainers, inspector, Date.now(), floorOf(floorKey), mode);
  const lineEquip = w2.crane.follow ? `${w2.crane.no}호기` : null;

  const picked = !card ? null : (card.twin ? (vm.fixOpen && (vm.fixPickFront || vm.fixPickBack) ? 'twin' : null) : (vm.fixPick ? 'single' : null));
  const posUnknown = hasCard ? vm.warnOf(card) : null;

  //  단마다의 완료/전체 — 고른 단은 위 셈 그대로, 다른 단은 남이 한 것까지 센 완료 + 남은 수
  const tierN = (t) => {
    if (selectedTier === t) return { done: tierDone, all: tierAll };
    const done = selectedGroup == null ? 0 : allContainers.filter((c) => c._mode === mode && c._ptk && c._comp && centerOfRow(c) === selectedGroup && (t === 'deck' ? parseInt(c.tier, 10) >= 80 : parseInt(c.tier, 10) < 80)).length;
    return { done, all: done + (t === 'deck' ? deckN : holdN) };
  };

  const x = {
    mode, equip, myEquip, api: api ? true : !viewOnly, rep: !!api?.myDone, hasLoading: !!api?.hasLoadingWork,
    lwBusy: !!(lw && (lw.status === 'running' || lw.status === 'paused')), armed: tap.armed,
    equipStep: vm.equipStep, needBerth: !vm.berthSide, berthGuess: vm.berthGuess,
    listOnly, listOnlyBay: listOnly ? String(selectedGroup) : '', noPosN: listOnly ? vm.listOnlyN : unassigned.length,
    noGroup: selectedGroup == null && vm.pickGroups.length > 0, groupsN: vm.pickGroups.length,
    restN, unassignedN: unassigned.length,
    deckD: vm.deckDonePromptD, holdL: vm.holdDonePrompt, holdN, deckN,
    hasCard, noTier: selectedGroup != null && selectedTier == null, gate, tier: selectedTier,
    closeD, loadNext: noCard && !closeD && vm.loadNextD, loadN: vm.loadHoldHere.n,
    otherN: noCard && selectedGroup != null ? vm.groupLeft.other : 0, groupLeftN: noCard && selectedGroup != null ? vm.groupLeft.n : 0, heldMineN: vm.groupLeft.held, blockedN: vm.groupLeft.under,
    tierDone, tierAll, byTier: { deck: tierN('deck'), hold: tierN('hold') }, shipDone, shipAll,
    //  5.85-02: 화면에 보이는 남은 수 — 머리줄과 같은 그림 해치(그려진 장, 없으면 고른 장)로 센다. 장면 판정 값은 위 그대로.
    left: vm.remainAt(w2.bay.curHatch ?? selectedGroup, selectedTier),
    mineEnd: restN > 0 && noCard ? mineEndOf({ info: voyage?.info, mode, equipNo: crewCraneNo(myEquip || equip), restN, now: Date.now() }) : null,
    bayDone: vm.groupDone, bayAll: vm.groupDone + inGroup.length,
    next: after == null ? null : { center: after, label: w2.bay.titleOf(after) },
    twin: !!card?.twin, singleMode: vm.singleMode, picked, viewOnly, busy: vm.busy,
    viewing: !!viewCraneNow(),
    xrayMissing: hasCard && (vm.xraySealMissing(card.main) || vm.xraySealMissing(card.twin)),
    pickXrayMissing: picked === 'single' ? vm.xraySealMissing({ ...vm.fixPick, _xraySeal: allContainers.find((y) => y.cn === vm.fixPick.cn && y._mode === mode)?._xraySeal }) : false,
    posUnknownCn: posUnknown ? posUnknown.cn : '',
    hatch: hasCard ? vm.hatchBundle : null,
    splitCns: card ? [card.main?.cn, card.twin?.cn] : [],
    splitUnknown: card ? [!!vm.warnOf({ main: card.main }), !!(card.twin && vm.warnOf({ main: card.twin }))] : [],
    lastCns: lastRows.map((c) => c.cn),
    noPosAlarm: unassigned.length,
    nConf: w2.conf.nConf, nNoTerm: w2.conf.nNoTerm, ownPause: !!vm.ownPause, resumeMissing: !!vm.resumeMissing,
    heldMine: vm.heldSplit.mine.length, heldOther: vm.heldSplit.other.length,
    hatchN: vm.w2Extra?.hatchN || 0, extraN: vm.w2Extra?.extraN || 0, follow: lineEquip,
    pulledOn: vm.pulledOn, bayFirstLab: vm.bayFirstLab, streamPref: vm.streamPref, prefLabel: vm.prefLabel, rowFrom: vm.rowFrom, nCond: vm.nCond,
  };
  //  5.85-03: 글에만 쓰는 수 — 선적 시프팅은 «예정» 으로(scene.js). 위의 판정 값은 그대로.
  x.show = { deck: vm.groupShow.deck, hold: vm.groupShow.hold, bay: vm.groupShow.all, other: vm.groupShow.other, load: vm.loadHoldHere.show, ship: { n: x.left.ship.n, p: x.left.planShift } };
  const scene = sceneOf(x);
  const sx = { ...x, noPosN: unassigned.length };   // 상태 줄의 «자리 없음» 은 빈 베이 카드의 수와 따로
  x.alarmN = undefined;
  const prim0 = primaryOf(x, scene.id);
  const prim = tap.sending ? { ...prim0, text: '보내는 중', size: null, disabled: true, busy: true, split: null } : prim0;
  const smalls = smallsOf(sx, scene.id);
  const status = statusOf(sx);
  const right = rightOf(x, scene.id);

  //  카드 줄 · 경고
  let rows = null, warn = null, warnList = [], shownCards = [];
  if (scene.id === 'card') {
    const sides = card.twin ? ['앞', '뒤'] : [''];
    const picks = card.twin ? (picked === 'twin' ? [vm.fixPickFront, vm.fixPickBack] : [null, null]) : [picked === 'single' ? vm.fixPick : null];
    const plan = card.twin ? [card.main, card.twin] : [card.main];
    //  고른 컨의 X-RAY 번호는 지금 자료에서 읽는다(고른 뒤에 넣으면 고른 때의 사본은 옛것이다)
    const fresh = (p) => (p ? { ...p, _xraySeal: allContainers.find((y) => y.cn === p.cn && y._mode === mode)?._xraySeal ?? p._xraySeal } : p);
    const shown = plan.map((c, i) => fresh(picks[i]) || c);
    rows = shown.map((c, i) => {
      const r = rowOf(c, sides[i], vm);
      //  한 대를 다른 컨으로 고르면 자리는 지금 카드의 칸이다
      if (picks[i] && !card.twin && mode === 'loading') { r.pos = card.pos; r.posUnknown = false; }
      return r;
    });
    const warnCards = shown.map((c, i) => warnCardOf(c, sides[i], vm, picks[i] ? {
      planned: last4(plan[i].cn), pos: posOf(picks[i]), otherBay: String(vm.otherBayNote(picks[i]) || '').replace(/ 화물입니다.*$/, ''),
    } : null));
    const wt = vm.twinWtWarn;
    shownCards = shown.map((c, i) => ({ side: sides[i], c }));
    const list = warnsOf({
      mode, cards: warnCards,
      deckLeft: mode === 'discharge' && selectedTier === 'hold' && lockOf ? lockOf.n : 0,
      weight: wt && !wt.noWt ? { over: !!wt.over, imbal: !!wt.imbal, heavy: !!wt.heavy, totalText: formatWt(wt.total), diffText: formatWt(wt.diff) } : null,
    });
    warn = warnLineOf(list); warnList = list;
  } else if (scene.id === 'deckD' && vm.coverInfo.list.length) {
    warnList = [coverWarnOf({ kind: vm.coverInfo.doubt ? 'doubt' : vm.coverInfo.approx ? 'approx' : 'list', n: vm.coverInfo.list.length })]; warn = warnLineOf(warnList);
  }

  if (fail && !tap.armed && (scene.id === 'shipEnd' || scene.id === 'mineEnd')) { warnList = [failWarnOf()]; warn = warnLineOf(warnList); }

  //  판(설계 7절) — 이름은 지금 상태에서 나온다. 고른 컨이 있는 «다른 컨» 판을 닫으면 고른 것을 두고 숨기기만 한다(fixHid).
  const sh = vm.sheet, sf = sh.fn;
  const [fixHid, setFixHid] = useState(false);
  const autoRef = useRef({});
  const hasPick = !!(vm.fixPick || vm.fixPickFront || vm.fixPickBack);
  const openSheet = (name, arg = null) => w2.openSheet(name, arg);
  const closeW2 = () => w2.closeSheet();
  //  BV 가 든 판(장·호기·더보기·경고·되돌리기)이 열리면 가이드의 칸들은 닫는다 — 머리줄의 장 이름처럼 가이드 밖에서 연 것까지.
  useEffect(() => {
    if (!w2.sheet.name) return;
    if (hasPick) setFixHid(true); else vm.fn.closeFix();
    vm.fn.setHoldOpen(false); sf.setOrderOpen(false); sf.setPosPick(false);
    if (w2.sheet.arg === 'nopos' || w2.sheet.arg === 'alarm') sf.setShowUnassigned(true);
    if (w2.sheet.arg === 'held' || w2.sheet.arg === 'alarm') sf.setHoldList(true);
  }, [w2.sheet.name]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!vm.fixOpen) setFixHid(false); }, [vm.fixOpen]);
  const cardCnsNow = card ? [card.main?.cn, card.twin?.cn] : [];
  const notPicked = !card ? false : !card.twin ? !vm.fixPick : sh.fixSide ? !(sh.fixSide === 'front' ? vm.fixPickFront : vm.fixPickBack) : !(vm.fixPickFront && vm.fixPickBack);
  const sheetName = sheetNameOf({
    editXCn: sh.editXCn && sh.els.xray && (cardCnsNow.includes(sh.editXCn) || vm.fixOpen || sh.slotMode),
    editSealCn: sh.editSealCn && cardCnsNow.includes(sh.editSealCn),
    ask: !!vm.w2Extra?.askEl, w2Sheet: w2.sheet.name,
    hold: sh.holdOpen && !!sh.els.hold, order: sh.orderOpen, posPick: sh.posPick && !!sh.els.pos,
    slot: sh.slotMode && !!card && !card.twin && !!sh.els.slot && !vm.fixPick, fix: vm.fixOpen && !!sh.els.fix && notPicked && !fixHid,
  });
  const CLOSE = {
    xray: () => { sf.setEditXCn(null); sf.setXVal(''); sf.setXEVal(''); },
    seal: () => { sf.setEditSealCn(null); sf.setSealVal(''); },
    ask: () => vm.w2Extra?.closeAsk?.(),
    hold: () => { vm.fn.setHoldOpen(false); sf.setHoldNote(''); },
    order: () => sf.setOrderOpen(false),
    pos: () => sf.setPosPick(false),
    slot: () => { sf.setSlotMode(false); sf.setFixQuery(''); sf.setFixPick(null); },
    fix: () => { if (hasPick) setFixHid(true); else vm.fn.closeFix(); },
  };
  const closeSheet = () => { if (CLOSE[sheetName]) CLOSE[sheetName](); if (w2.sheet.name) closeW2(); };

  //  다른 장으로 — 자동 가이드에 그 묶음이 있으면 지금 화면의 장 칩과 같은 pickGroup 으로 간다. 덮개 프리셋 길(w2.bay.go)은 짝을 양하·선적을 합쳐 세어
  //    묶음 번호가 갈리는 배(STSE 2699E 선적 19 ↔ 20)에서 제자리에 머문다. 판(⑤)에서 장을 고를 때도 이 함수를 쓴다.
  const goHatch = (center, tier) => {
    if (center == null) return;
    closeW2();
    const g = vm.groups.find((y) => Number(y.center) === Number(center)) || vm.groups.find((y) => y.bays && y.bays.has(Number(center)));
    if (g && w2.crane.follow) w2.crane.unfollow();
    if (!g) { w2.bay.go(center, tier); return; }
    Promise.resolve(vm.fn.pickGroup(g)).then(() => { if (tier && (tier === 'deck' ? g.deck : g.hold) > 0) vm.fn.setSelectedTier(tier); });
  };
  //  앞 단계에서 한 번 저절로 여는 판 — 호기를 모를 때 · 장이 안 정해졌을 때(설계 2-7)
  useEffect(() => {
    const want = scene.id === 'equip' ? 'equip' : scene.id === 'noBay' && !w2.isWide ? 'bay' : '';
    //  저절로 연 장 판은 장이 정해지면 저절로 닫는다 — 선적 첫 카드까지 옮겨 가는 [이동]이 뒤이어 오는 때(설계 3-5)
    if (autoRef.current.open === 'bay' && scene.id !== 'noBay') { autoRef.current.open = ''; if (w2.sheet.name === 'bay') closeW2(); }
    if (!want || autoRef.current[want]) return;
    autoRef.current[want] = true; autoRef.current.open = want;
    openSheet(want);
  }, [scene.id]);   // eslint-disable-line react-hooks/exhaustive-deps

  //  두 번 누름(설계 3절) — 첫 누름은 장전만. 둘째 누름의 이 자리에서 await 없이 바로 부른다(공유창은 누른 뒤 잠깐만 열린다).
  const sendTap = () => {
    const a = apiRef?.current;   // 누르는 순간의 내 호기 — 화면에 적힌 호기와 다르면 새 첫 누름이 된다
    if (!a || !prim.send) return;
    const { withStart, mode: sendMode } = prim.send;
    const equipNo = a.myEquip;
    setFail(false);
    tap.press(sigOf({ kind: withStart ? 'withStart' : 'done', equip: equipNo, mode: sendMode, voyageKey: vm.voyageKey, restN }), () => {
      const bay = withStart ? vm.loadBayHere() : null;   // 보내고 나면 양하 가이드가 사라진다 — 앞에서 잡아 둔다
      return Promise.resolve(a.runDoneNext(withStart, { equip: equipNo, mode: sendMode })).then((r) => {
        if (!r || r.ok === false) setFail(true);
        else if (r.started && bay != null) mirGotoRequest({ voyageKey: vm.voyageKey, mode: 'loading', bay, quiet: true });
      });
    }, { busy: vm.busy || a.busy, confirmedAt: vm.confirmedAtRef?.current || 0 });
  };

  //  되돌리기 — 취소가 끝나면 그 시각보다 앞의 컨으로는 넘어가지 않게 적는다(설계 5절)
  const undo = (cns) => {
    if (!cns.length) return;
    w2.page?.undo?.({ cns, onDone: (cn) => { const at = Number(lastRows.find((y) => y.cn === cn)?._comp?.at) || 0; if (at) setFloor(floorKey, at); } });
  };

  //  누르면 도는 것 — 표는 여기 하나
  const RUN = {
    confirm: () => vm.fn.handleConfirm(),
    slotAssign: () => vm.fn.handleConfirm(),
    confirmHatch: () => vm.fn.handleConfirmWithHatch(vm.hatchBundle),
    openCardXray: () => vm.fn.openCardXray(),
    applySingle: () => vm.fn.applySinglePick(),
    applyTwin: () => vm.fn.handleTwinFixApply(),
    'confirmOne:main': () => vm.fn.handleConfirmOne('main', { single: true }),
    'confirmOne:twin': () => vm.fn.handleConfirmOne('twin', { single: true }),
    openEquip: () => openSheet('equip'),
    pickBerth: () => vm.fn.pickBerth(vm.berthGuess),
    openBay: () => openSheet('bay'),
    openNoPos: () => openSheet('more', 'nopos'),
    openThenHold: () => vm.fn.openThenHold(),
    closeThenDeck: () => vm.fn.closeThenDeck(),
    closeHoldD: () => vm.fn.closeHoldD(),
    goLoadHoldHere: () => vm.fn.goLoadHoldHere(),
    goBayGate: () => goHatch(gate.center, 'deck'),
    setTier: () => vm.fn.setSelectedTier(bayModeTierOf(group, mode)),
    setOtherTier: () => vm.fn.setSelectedTier(selectedTier === 'deck' ? 'hold' : 'deck'),
    openHeld: () => openSheet('more', 'held'),
    goBayNext: () => goHatch(x.next.center),
    goLoading: () => mirGotoRequest({ voyageKey: vm.voyageKey, mode: 'loading', bay: vm.loadBayHere(), quiet: true }),
    openReport: () => w2.openReport && w2.openReport(),
    twoTap: () => sendTap(),
  };
  const run = (kind) => (RUN[kind] ? RUN[kind]() : undefined);

  const SMALL = {
    bay: () => openSheet('bay'),
    more: () => openSheet('more'),
    //  한 대면 바로 물음(두 번), 트윈 두 대면 어느 것인지 판에서 고른다(세 번)
    undo: () => (x.lastCns.length > 1 ? openSheet('undo') : undo(x.lastCns)),
    loadHere: () => vm.fn.goLoadHoldHere(),
    report: () => w2.openReport && w2.openReport(),
    //  판을 닫아 숨겨 둔 «다른 컨» 칸이 있으면 다시 편다(openFix 를 부르면 같은 단추라 닫힌다)
    other: () => { closeW2(); if (vm.fixOpen && fixHid) setFixHid(false); else vm.fn.openFix(null); },
    hold: () => { closeW2(); vm.fn.closeFix(); vm.fn.setSingleMode(false); vm.fn.setHoldOpen(true); },
    single: () => { closeW2(); vm.fn.closeFix(); vm.fn.setHoldOpen(false); vm.fn.setSingleMode(true); },
    twin: () => { closeW2(); vm.fn.setSingleMode(false); },
    detail: () => vm.fn.openContainer(vm.fixPick),
    otherSlot: () => { closeW2(); vm.fn.otherSlot(); },
    cancelPick: () => vm.fn.closeFix(),
    berthOther: () => vm.fn.pickBerth(vm.berthGuess === 'port' ? 'starboard' : 'port'),
  };
  const rightRun = { unpull: () => vm.fn.unpull(), releaseBayFirst: () => vm.fn.releaseBayFirst(), order: () => { closeW2(); vm.fn.openOrder(); } };
  const canUndo = x.lastCns.length > 0;

  //  판 내용
  const pvm = { ...vm, openSheet, closeSheet: closeW2 };
  const confEl = w2.conf.rows && (w2.conf.nConf > 0 || w2.conf.nNoTerm > 0) ? (
    <div className="w2-pg" data-w2-conf="1">
      <div className="w2-pt">{w2.conf.nConf > 0 ? `불일치 ${w2.conf.nConf}` : ''}{w2.conf.nConf > 0 && w2.conf.nNoTerm > 0 ? ' · ' : ''}{w2.conf.nNoTerm > 0 ? `터미널 미확인 ${w2.conf.nNoTerm}` : ''}</div>
      {w2.conf.rows.map((c) => (
        <button type="button" key={`${c.type}|${c.cn}|${c.key}`} className="w2-pb w2-pb-left" onClick={() => { closeW2(); w2.conf.open(c); }}>
          <ConflictText c={c} />
        </button>
      ))}
    </div>
  ) : null;
  const E = sh.els;
  const panel = {
    bay: () => <BayPanel vm={pvm} goHatch={goHatch} />,
    equip: () => <EquipPanel vm={pvm} />,
    more: () => <MoreBottom vm={pvm} />,
    warn: () => <WarnPanel vm={pvm} list={warnList} cover={vm.coverInfo.list} cardBySide={(side) => (shownCards.find((y) => y.side === (side || y.side)) || {}).c} />,
    undo: () => <UndoPanel cns={x.lastCns} onUndo={(cns) => { closeW2(); undo(cns); }} />,
    hold: () => E.hold, order: () => <><BayFirstRow vm={pvm} />{E.order}</>, pos: () => E.pos, slot: () => E.slot, fix: () => <>{card?.twin ? <FixSideRow vm={pvm} /> : null}{E.fix}</>,
    xray: () => E.xray, seal: () => E.seal, ask: () => vm.w2Extra?.askEl,
  };
  return (
    <>
    <div className="w2-body" data-w2-body={scene.id}>
      <Work2Card rows={rows} scene={scene} warn={warn} picked={!!picked} busy={vm.busy}
        onWarn={() => openSheet('warn')} onSeal={(c) => { closeW2(); sf.openSealEdit(c); }} onXray={() => { closeW2(); vm.fn.openCardXray(); }} onEseal={() => openSheet('eseal')} onOpen={(c) => vm.fn.openContainer(c)} onSwap={() => vm.fn.swapTwinPos()} />
      {prim.split ? (
        <div className="w2-go-split">
          {prim.split.map((b) => (
            <button type="button" key={b.kind} className={`w2-go w2-go-${prim.tone}`} disabled={prim.disabled} onClick={() => run(b.kind)} data-w2-go={b.kind}>{b.text}</button>
          ))}
        </div>
      ) : (
        <button type="button" className={`w2-go w2-go-${prim.tone}${prim.size === 'long' ? ' w2-go-long' : ''}`} disabled={!!prim.disabled} onClick={() => run(prim.kind)} data-w2-go={prim.kind}>
          {prim.busy ? <span className="w2-spin" aria-hidden="true" /> : null}
          <FitLine min={17} parts={[{ k: 'go', node: prim.text }]} />
          {prim.note ? <span className="w2-note">{prim.note}</span> : null}
        </button>
      )}
      <div className="w2-smalls">
        {smalls.map((b, i) => (b ? (
          <button type="button" key={b.id} className={`w2-sm${b.id === 'undo' ? ' w2-sm-undo' : ''}`} disabled={!!b.disabled || (b.id === 'undo' && !canUndo)} onClick={SMALL[b.id]} data-w2-small={b.id}>
            <FitLine min={12} parts={[{ k: b.id, node: b.text }]} />
          </button>
        ) : <span key={`blank${i}`} className={`w2-sm w2-sm-blank${i === 3 ? ' w2-sm-undo' : ''}`} />))}
      </div>
      <div className="w2-status" data-w2-status="1">
        <div className="w2-st-row">
        {status.alarm ? (
          <button type="button" className="w2-st-left" onClick={() => openSheet('more', 'alarm')} data-w2-status-left="alarm">
            <FitLine min={12} parts={status.left.map((a) => ({ k: a.id, node: <span className={`w2-al-${a.tone || 'amber'}`}>{a.text}</span> })).concat(status.more ? [{ k: 'more', node: `외 ${status.more}` }] : [])} />
          </button>
        ) : (
          <div className="w2-st-left" data-w2-status-left="count"><FitLine min={12} parts={status.parts} /></div>
        )}
        {right ? <button type="button" className="w2-st-right" onClick={rightRun[right.kind]} disabled={vm.busy} data-w2-right={right.kind}>{right.text}</button> : null}
        </div>
        <FitLine className="w2-st-sub" min={11} parts={status.sub} data-w2-st="tier" />
        <FitLine className="w2-st-sub" min={11} parts={status.ship} sep=" " data-w2-st="ship" />
      </div>
      {/* 판 — 소리를 내는 것(해치 알림 · 엠티실)은 늘 마운트해 두고 그 판에서만 보인다(설계 1-4) */}
      <Work2Sheet name={sheetName} title={SHEET_TITLE[sheetName]} onClose={closeSheet} isWide={w2.isWide}
        head={sheetName === 'more' ? <MoreTop vm={pvm} confEl={confEl} /> : null}
        keep={[{ at: 'more', node: vm.w2Extra?.hatchEl || null }, { at: 'eseal', node: vm.esealEl }]}>
        {panel[sheetName] ? panel[sheetName]() : null}
      </Work2Sheet>
      {vm.modalsEl}
    </div>
    {/* 2단 컴 — 상태 줄 아래에 늘 펴 두는 칸: 다음 예정 넷 → 자리 없음 → 보류 → 불일치. 판이 열리면 그 판이 덮는다. 폰에는 없다. */}
    {w2.isWide ? <div className="w2-wide" data-w2-wide="1">{E.next}{E.unassigned}{E.held}{confEl}</div> : null}
    </>
  );
}
