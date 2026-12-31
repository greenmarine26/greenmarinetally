// 베이뷰 덮개의 속 — 훅·판정·자리 기억 한 벌(옛 화면과 새 화면이 같이 쓴다). 그림은 src/old/BayOld.jsx · src/new/BayNew.jsx.
import { layoutScales, pickLayout } from '../bayLayoutPick.js';
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useOwnerDoor } from '../components/OwnerOver.jsx';
import { adminCranePick } from '../adminCrane.js';   // 5.85-01
import { equipHolderOf, blockingHolderOf, crewPoolNamesOf } from '../equipHold.js';
import { myShiftNow, canRecordWorkNow, craneGoesToView, lookCrane, canViewCranes } from '../workChoice.js';
import { viewCraneNow, viewCraneEndWhy } from '../viewCrane.js';
import { useViewCrane } from '../useViewCrane.js';
import { useKeyInfo } from '../components/KeySlotNotice.jsx';
import { bayViewOverlayOf, bayViewFollowOf, getEquipNumber, setEquipNumber, equipNumbersForPier, getPierFromBerth } from '../utils.js';
import { getShipBayDictData } from '../shipStructure.js';
import { buildBayPagesFromSummary, hatchEvenOf, ediBayPagesOf } from '../cargoPlanCore.js';
import { useBackHandler } from '../backHandler.js';
import { usePinchZoom } from '../usePinchZoom.js';
import { bayModeOkFor, bayPickRequest, bayModeCellsOf, bayModeStepOf, bayModeTierOf, bayModeAutoTierOf, bayModeFollowOf, bayModeHatchesOf } from '../bayMode.js';
import useIsWide from '../useIsWide.js';
import { bayLastKey, spotUsable, readBaySpot, writeBaySpot } from '../lastPlace.js';
import { isScreenOn } from '../screenPick.js';
import { bayShort } from '../find2/findCore.js';
import { setWorkNew } from '../work2/workPick.js';
import { mirGotoFinished } from '../guideGoto.js';

export const pad2 = (x) => String(x ?? '').padStart(2, '0');
export const fmtT = (ms) => { if (!ms) return ''; const d = new Date(ms); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
export const RATIO_KEY = 'gm_bayview_ratio';
export const RATIO_DEF = 1 / 3;
export const BM_RATIO = 0.5;   // 4.80 베이모드 — 넓은 화면(좌우 분할)에서 카드 칸 폭. 4.80-01: 폰(위/아래)은 이 비율 대신 «위 칸 = 카드 높이만큼, 나머지 = 베이 그림»(아래 bmTopMax)
export const BM_MIN_BOTTOM = 300;   // 4.80-01 폰 베이모드 — 베이 그림 칸이 최소 이만큼은 남는다(두 베이 그룹 데크+홀드가 한 화면). 화면이 크면 화면 높이의 38%
export const readRatio = () => { try { const v = parseFloat(localStorage.getItem(RATIO_KEY)); return (v >= 0.2 && v <= 0.7) ? v : RATIO_DEF; } catch (e) { return RATIO_DEF; } };
export const lastKey = bayLastKey;   // 5.73: 칸 이름은 lastPlace.js 한 벌
export const readLast = (voyageKey, mode) => { try { const v = JSON.parse(localStorage.getItem(lastKey(voyageKey, mode)) || 'null'); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } };
export const writeLast = (voyageKey, mode, v) => { if (viewCraneNow()) return; try {   // 5.76: 보는 동안의 자리는 폰에 남기지 않는다
 localStorage.setItem(lastKey(voyageKey, mode), JSON.stringify(v)); } catch (e) { /* 저장소 없음 — 다음에 다시 묻는다 */ } };
//  장 이름 — 판정(어느 장인가)은 cargoPlanCore.hatchEvenOf 한 벌, 여기서는 «BAY (20)21» 꼴로 적기만 한다(BayPlan 제목과 같은 꼴).
export function hatchTitleOf(bay, pages) {
  const b = parseInt(bay, 10); if (!(b > 0)) return '';
  const E = hatchEvenOf(b, pages) ?? b;
  const p = (pages || []).find((x) => x && x.even === E);
  if (p) return p.odd != null ? `BAY (${pad2(p.even)})${pad2(p.odd)}` : `BAY ${pad2(p.even)}`;
  return `BAY ${pad2(b)}`;
}
//  5.73 — 새 작업 화면의 장 이름(머리줄·장 판·«다음 베이»가 같은 글). 그림이 올리는 제목과 같은 셈 — 한 해치(짝수-1·짝수·짝수+1)의 장을 모두 적는다.
export function hatchNameOf(bay, dictPages, bays) {
  const b = parseInt(bay, 10); if (!(b > 0)) return '';
  const pages = dictPages && dictPages.length ? dictPages : ediBayPagesOf(bays);   // 사전이 없으면 그림과 같은 EDI 짝
  const E = hatchEvenOf(b, pages) ?? b;
  const hit = (pages || []).filter((p) => p && [p.even, p.odd].some((x) => x != null && Math.abs(Number(x) - E) <= 1))
    .sort((a, z) => Number(a.odd ?? a.even) - Number(z.odd ?? z.even));
  return hit.length ? hit.map((p) => (p.odd != null && p.even != null ? `(${pad2(p.even)})${pad2(p.odd)}` : pad2(p.even ?? p.odd))).join(' · ') : pad2(b);
}

export function useBayView({ voyage, voyageKey, inspector, inspectors = null, mode, allEdiContainers, xrayMap, xraySeals, shiftingMap, preGoneInfo = null,
  onOpenContainer, onClose, onOpenReport = null, autoOpen = false, onAutoOpened = null, searchPanelProps = {}, listPlace = null, resume = null, onResumed = null, mirGoto = null, work2Page = null, workOn = false, tabStand = false }) {
   // 5.73 resume — [작업 이어서]: 고르기 화면 없이 하던 베이·단으로   // 5.29-01 listPlace — 리스트만 선적(선적 EDI 아직 없음): 아래 그림 빈 칸 ＋ · 그릴 베이가 없으면 사전 장 칩   // 4.63-02: onOpenReport — 베이뷰를 닫지 않고 작업 보고 창을 연다
  const sec = (voyage && voyage[mode]) || {};
  const info = (voyage && voyage.info) || {};
  const keyInfo = useKeyInfo(voyage);   // 5.64: 비어 있는 키자리 «키»
  //  5.62 — 시작 보고를 마치고 저절로 열린 베이뷰(autoOpen)면 고르기 화면을 건너뛰고 자동 가이드로. 지난번 이 배에서 따라가기·수동을 골랐거나 조회만이면 종전 고르기 화면.
  const [autoStart] = useState(() => {
    if (!autoOpen || !bayModeOkFor(mode) || !canRecordWorkNow() || !getEquipNumber()) return false;
    const sv = readLast(voyageKey, mode);
    return !(sv && (sv.follow || sv.guide === false));
  });
  //  5.73 [작업 이어서] — 지난번 베이·단·방식 그대로 연다(«돌아오기와 찾기» 새 화면에서만 넘어온다). 한 번 쓰면 끝.
  const [back] = useState(() => (resume && resume.bay != null ? resume : null));
  useEffect(() => { if (resume && onResumed) onResumed(); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  //  5.73 — 새 작업 화면(설정 → 화면)에는 고르기 화면이 없다. 켜져 있으면 곧바로 자동 가이드로.
  const workNew = workOn;   // 2단 — 문패가 준 값(고르기는 src/components/faces.js)
  const [newStart] = useState(() => workOn && bayModeOkFor(mode));
  //  덮개가 [작업 시작] 탭 대신 선 때(tabStand) — 탭 기억(gm_wctx)으로 연다. 덮개를 연 때에 한 번 정한다(옛 «베이뷰 작업»에서 켠 것은 해당 없음).
  const [stand] = useState(() => workOn && tabStand);
  const [memo] = useState(() => {
    if (!stand || back || autoStart || !voyageKey || !inspector || !bayModeOkFor(mode)) return null;
    let sv = null;
    try { sv = JSON.parse(sessionStorage.getItem(`gm_wctx|${voyageKey}|${inspector}|${mode}`) || 'null'); } catch (e) { sv = null; }
    if (!sv || typeof sv !== 'object') return null;
    const bay = Number.isFinite(sv.bay) && sv.bay > 0 ? sv.bay : null;
    return { bay, tier: bay != null && (sv.tier === 'hold' || sv.tier === 'deck') ? sv.tier : null, guide: sv.guide !== false };
  });
  const everNew = useRef(false); if (workOn) everNew.current = true;   // 새 화면을 거친 덮개는 끈 뒤에도 자리를 탭 기억에 적는다(기존 방식 탭·다시 열기가 지금 자리를 본다)
  const memoTier = useRef(memo && memo.guide ? memo : null);   // 베이모드로 들 때 그 장의 단은 하던 단 — 한 번
  const [step, setStep] = useState(autoStart || back || newStart ? 'view' : 'pick');                    // 'pick' | 'view'
  const [follow, setFollow] = useState(!!(back && back.follow));                 // 터미널 따라가기
  const [preset, setPreset] = useState(() => (autoStart ? { seq: 1, bay: null, tier: null, guide: true, twin: null }
    : (back && !back.follow ? { seq: 1, bay: back.bay, tier: back.tier || null, guide: back.guide !== false, twin: back.twin == null ? null : !!back.twin } : (memo ? { seq: 1, bay: memo.bay, tier: memo.tier, guide: memo.guide, twin: null, memo: true }
      : (newStart ? { seq: 1, bay: null, tier: null, guide: true, twin: null } : null)))));                  // SearchPanel 에 넣는 초기값 {seq,bay,tier,guide,twin}
  const [live, setLive] = useState({ bay: null, tier: null, guide: false, twin: false, noWorkLeft: false });   // SearchPanel 이 올리는 지금 맥락
  const [titles, setTitles] = useState([]);
  const [ratio, setRatio] = useState(readRatio);
  const [zoom, setZoom] = useState(1);
  const [showConf, setShowConf] = useState(false);
  //  4.80 베이모드 양하 — {bay, saved}: 고정한 베이와 해제 때 되돌릴 원래 화면. bayPick = 자동 가이드에 보내는 «이 컨을 카드로» 요청. cardCns = 지금 카드의 컨(그림에 보라 테두리).
  const [bayMode, setBayMode] = useState(null);
  const [bayPick, setBayPick] = useState(null);
  const [cardCns, setCardCns] = useState([]);
  const onCardCns = useCallback((a) => setCardCns((o) => (o.length === a.length && o.every((x, i) => x === a[i])) ? o : a), []);
  //  5.17 베이모드 베이 옮기기 — 남은 컨이 있는 장 목록(자동 가이드가 알려 줌) · 목록 펼침
  const [bmBays, setBmBays] = useState([]);
  const onBmBays = useCallback((a) => setBmBays((o) => (JSON.stringify(o) === JSON.stringify(a) ? o : a)), []);
  const [bmDone, setBmDone] = useState([]);   // 5.85-02: 묶음마다 데크·홀드 완료 수(자동 가이드가 준다)
  const onBmDone = useCallback((a) => setBmDone((o) => (JSON.stringify(o) === JSON.stringify(a) ? o : a)), []);
  const [autoPick, setAutoPick] = useState(memo ? memo.guide : autoStart || (newStart && !(back && back.guide === false)) || !!(back && back.bayMode));   // 5.62 — 장이 정해지면 바로 베이모드(하나뿐이면 저절로, 여럿이면 한 번 고름). 한 번 쓰면 끝
  const _guideSeen = useRef(false);
  const autoWait = useRef(false);   // 2단 — 새 수동에서 [자동으로]: 위 칸이 자동이 된 뒤에 베이모드를 켠다(그 전에 켜면 «해제 때 돌아갈 화면» 이 수동으로 적힌다)
  useEffect(() => { if (autoOpen && onAutoOpened) onAutoOpened(); }, []);   // eslint-disable-line react-hooks/exhaustive-deps   // 5.62 — 한 번 쓰고 끝: 탭을 다녀와도 저절로 다시 켜지지 않는다
  const [bmList, setBmList] = useState(false);
  const [vh, setVh] = useState(() => (typeof window !== 'undefined' && window.innerHeight) || 800);
  useEffect(() => { const h = () => setVh(window.innerHeight || 800); window.addEventListener('resize', h); return () => window.removeEventListener('resize', h); }, []);   // 4.80-01: 폰 베이모드 위 칸 높이 상한을 화면 높이로 계산
  const ownerDoor = useOwnerDoor();   // 5.55
  const isWide = useIsWide();   // 3.49: 검수사 «폰화면은 수직 화면 이지만 컴은 수평화면으로 … 컴은 좌측에 컨테이너 자료가 우측에 베이»
  const [ownEquip, setEquip] = useState(getEquipNumber());
  const viewEq = useViewCrane(); const equip = viewEq || ownEquip;   // 5.76: 보는 호기가 있으면 그 호기 자리를 따라간다
  useEffect(() => {
    const h = (e) => setEquip((e && e.detail) || getEquipNumber());
    window.addEventListener('equipChanged', h);
    return () => window.removeEventListener('equipChanged', h);
  }, []);
  //  안드로이드 뒤로가기 = 덮개 닫기(항차를 떠나지 않는다).
  //  ⚠ onBack 은 **고정**이어야 한다 — useBackHandler 는 deps 가 바뀔 때마다 history.pushState 를 또 하므로(App B-6 «가짜 엔트리 무한 누적»과 같은 병)
  //    부모가 매 렌더 새 onClose 를 주면 30초 활동 tick 마다 가짜 항목이 쌓여 뒤로가기가 죽는다(감사 실측 재렌더 10회에 +10). 값은 ref 로 본다.
  const stepRef = useRef(step); stepRef.current = step;
  const closeRef = useRef(onClose); closeRef.current = onClose;
  const releaseRef = useRef(null); const bayModeRef = useRef(null);
  const handHoldRef = useRef(null);   // 5.73: 새 화면에서 사람이 [홀드]를 누른 장(해치 번호). 다른 장으로 가면 지운다
  const w2Ref = useRef(false);   // 5.73: 새 작업 화면이면 뒤로가기 = 작업 화면을 나감(고르기 화면이 없다)
  const onBack = useCallback(() => { if (w2Ref.current) { if (closeRef.current) closeRef.current(); return; } if (bayModeRef.current && releaseRef.current) releaseRef.current(); else if (stepRef.current === 'view') setStep('pick'); else if (closeRef.current) closeRef.current(); }, []);   // 4.80: 베이모드 중 뒤로가기 = 해제
  useBackHandler(onBack, true);

  //  장 목록 — 보드·BayPlan 과 같은 길(getShipBayDictData → buildBayPagesFromSummary)
  const pages = useMemo(() => {
    const imo = info.imo, nm = info.vsl;
    if (!imo && !nm) return null;
    try {
      const dict = getShipBayDictData(imo, nm, { vslCode: String(voyageKey || '').split('_')[0], callsign: info.callsign || '', vslFull: info.vslFull || nm || '' });
      if (!dict || !dict.bayDef || !dict.bayDef.baysSummary) return null;
      return buildBayPagesFromSummary(dict.bayDef) || null;
    } catch (e) { console.warn('[베이뷰] 베이사전 장 목록 실패 — 해치 묶기는 폴백으로', e); return null; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [info.imo, info.vsl, voyageKey]);

  //  완료 지도(앱 ∪ 터미널)·불일치 — 한 벌
  const overlay = useMemo(() => bayViewOverlayOf(sec), [sec]);
  //  따라가기 자리 — 수석 보드와 같은 판정
  const fol = useMemo(() => bayViewFollowOf(voyage, equip, pages, mode), [voyage, equip, pages, mode]);

  //  따라가기 중이면 터미널 자리가 바뀔 때 위 칸(SearchPanel)에 새 베이·단을 넣는다. 같은 값이면 안 건드린다.
  const folKey = `${fol.bay}|${fol.tier}`;
  useEffect(() => {
    if (step !== 'view' || !follow || fol.bay == null) return;
    setPreset((p) => ({ seq: ((p && p.seq) || 0) + 1, bay: fol.bay, tier: fol.tier || (p && p.tier) || 'deck', guide: true, twin: null }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [folKey, step, follow]);

  //  5.76 관리자 호기 보기 — 고르는 순간 그 호기의 베이로, 보기를 끝내면 하던 장·단·베이모드로. 위 따라가기 효과 뒤에 둔다(차례가 바뀌면 옛 자리로 못 간다).
  const wasView = useRef(''); const keepRef = useRef(null); const [settle, setSettle] = useState(false);
  useEffect(() => {
    const was = wasView.current; wasView.current = viewEq;
    if (was === viewEq) return undefined;
    if (viewEq) {
      setSettle(false);
      setRegEnd('');
      if (!was && !keepRef.current) keepRef.current = { step, follow, bayMode, ratio, zoom, ctx: { ...live } };
      if (bayMode) { setRatio(bayMode.saved.ratio); setZoom(bayMode.saved.zoom); }
      setBayMode(null); setBayPick(null); setCardCns([]); setAutoPick(false); setFollow(true); setStep('view');
      setPreset((p) => ({ seq: ((p && p.seq) || 0) + 1, bay: fol.bay ?? null, tier: fol.tier || 'deck', guide: true, twin: null }));
      if (fol.bay == null && fol.why) window.dispatchEvent(new CustomEvent('writeNotice', { detail: { message: fol.why } }));
      return undefined;
    }
    if (!keepRef.current) return undefined;
    //  5.76(02h 1): 등록으로 끝났으면 옛 자리로 되돌리기 전에 등록이 서는지 본다(작업 선택·기기 호기는 한 박자 뒤에 온다). 아래 효과가 잇는다.
    if (viewCraneEndWhy() === 'reg') { setSettle(true); setRegEnd(was); return undefined; }
    return restoreView();
  }, [viewEq]);   // eslint-disable-line react-hooks/exhaustive-deps

  //  보기를 끝냈다 — 하던 장·단·베이모드로
  const restoreView = () => {
    const k = keepRef.current; keepRef.current = null;
    if (!k) return undefined;
    setFollow(k.follow); setBayMode(k.bayMode); setRatio(k.ratio); setZoom(k.zoom); setBayPick(null); setCardCns([]); setStep(k.step);
    setPreset((p) => ({ seq: ((p && p.seq) || 0) + 1, bay: k.bayMode ? k.bayMode.bay : (k.ctx.bay ?? null), tier: k.ctx.tier || null, guide: !!k.ctx.guide, twin: !!k.ctx.twin }));
    setSettle(true);
    const t = setTimeout(() => setSettle(false), 1000);
    return () => clearTimeout(t);
  };
  //  5.76(02h 1): 보는 중에 [작업 등록]을 마쳤으면 그 호기로 곧바로 잇는다 — 보던 호기면 그 카드 자리에, 다른 호기면 그 호기의 베이로. 1.5초 안에 등록이 안 서면(관리자로 돌아감·조 바뀜) 하던 자리로.
  const [regEnd, setRegEnd] = useState('');
  const regNow = useRef(null);
  regNow.current = (was, last) => {
    const eq = getEquipNumber();
    if (!(canRecordWorkNow() && eq)) { if (!last) return false; setRegEnd(''); restoreView(); return true; }
    keepRef.current = null; setRegEnd(''); setSettle(false); setEquip(eq); setFollow(false); setStep('view');
    if (eq !== was) {
      const f = bayViewFollowOf(voyage, eq, pages, mode);
      setPreset((p) => ({ seq: ((p && p.seq) || 0) + 1, bay: f.bay ?? null, tier: f.tier || 'deck', guide: true, twin: null }));
    }
    return true;
  };
  useEffect(() => {
    if (!regEnd) return undefined;
    let n = 0;
    const id = setInterval(() => { n += 1; if (regNow.current(regEnd, n >= 15)) clearInterval(id); }, 100);
    return () => clearInterval(id);
  }, [regEnd]);

  const onCtx = useCallback((c) => setLive((o) => (o.bay === c.bay && o.tier === c.tier && o.guide === c.guide && o.twin === c.twin && o.noWorkLeft === c.noWorkLeft) ? o : c), []);

  const enter = (opts) => {
    //  opts = { follow, bay, tier, guide, twin }
    const f = !!opts.follow;
    setFollow(f);
    const folBay = fol.bay != null ? fol.bay : (((fol.cranes || [])[0] || {}).bay ?? null);   // 3.49-02: 호기 비었고 일하는 호기 하나 → 그 자리(다음 렌더에서 fol 이 그 호기로 다시 잡힌다)
    setPreset({ seq: 1, bay: f ? folBay : (opts.bay === undefined ? null : opts.bay), tier: f ? (fol.tier || 'deck') : (opts.tier === undefined ? null : opts.tier), guide: f ? true : !!opts.guide, twin: opts.twin == null ? null : !!opts.twin });
    writeLast(voyageKey, mode, { ...(isScreenOn('find') ? readLast(voyageKey, mode) : null), follow: f, guide: f ? true : !!opts.guide, twin: !!opts.twin });   // 5.73: 켠 폰은 적어 둔 자리(bay·tier)를 지우지 않는다
    setShowConf(false); setAutoPick(false);
    setStep('view');
  };
  const last = readLast(voyageKey, mode);
  const pier = getPierFromBerth(info.berth || '');
  const equipList = equipNumbersForPier(pier);

  //  아래 칸이 그릴 베이 — 위 칸이 고른 묶음(center)이 먼저, 없으면 따라가기 자리(터미널)
  const gridBay = bayMode ? bayMode.bay : (live.bay != null && live.bay > 0 ? live.bay : (fol.bay != null ? fol.bay : null));   // 4.80: 베이모드는 고정한 베이만
  const bright = live.tier === 'deck' || live.tier === 'hold' ? live.tier : (fol.tier || null);
  const gridContainers = useMemo(() => allEdiContainers || [], [allEdiContainers]);
  const cnMap = useMemo(() => { const m = {}; for (const c of gridContainers) if (c && c.cn) m[c.cn] = c; return m; }, [gridContainers]);
  const modeLabel = mode === 'loading' ? '선적' : '양하';
  //  4.80 베이모드 — 켜기: 지금 보는 베이를 고정하고 자동 가이드로(카드가 뜨는 자리) · 해제: 원래 화면(따라가기·칸 비율·배율·위 칸의 자동/수동·베이·단)으로.
  bayModeRef.current = bayMode;
  //    5.62: 켜는 길은 하나 — 🎯 단추 · 시작 보고 뒤 저절로 · 장을 한 번 고름. 단은 bayModeTierOf 한 벌, 판정이 없을 때만(잠김·목록에 없음) 보던 단.
  const enterBayModeFor = (center) => {
    if (center == null || bayMode || !bayModeOkFor(mode)) return;
    const kept = memoTier.current; memoTier.current = null;
    //  손으로 연 홀드(데크가 남은 채)로 떠났다 왔으면 그 뜻도 잇는다 — 그림의 홀드 칸이 카드로 온다
    if (kept && kept.tier === 'hold' && String(kept.bay) === String(center) && bmBays.some((x) => String(x.center) === String(center) && x.deck > 0)) handHoldRef.current = bmHatchOf(center);
    const t = (kept && kept.tier && String(kept.bay) === String(center) ? kept.tier : null)
      || (workNew ? bayModeTierOf : bayModeAutoTierOf)(bmBays.find((x) => String(x.center) === String(center)) || null, mode);
    setBayMode({ bay: center, saved: { follow, ratio, zoom, ctx: { bay: live.bay, tier: live.tier || (live.bay == null ? null : t), guide: live.guide, twin: live.twin } } });   // 단이 정해지기 전에 켰으면 정한 단으로 돌아간다
    setFollow(false); setRatio(BM_RATIO); setZoom(1); setShowConf(false); setBayPick(null); setCardCns([]); setAutoPick(false);
    setPreset((p) => ({ seq: ((p && p.seq) || 0) + 1, bay: center, tier: t || live.tier || undefined, guide: true, twin: null }));
  };
  const enterBayMode = () => enterBayModeFor(gridBay);
  const releaseBayMode = () => {
    const b = bayModeRef.current; if (!b) return;
    const sv = b.saved;
    setBayMode(null); setBayPick(null); setCardCns([]);
    setFollow(sv.follow); setRatio(sv.ratio); setZoom(sv.zoom);
    setPreset((p) => ({ seq: ((p && p.seq) || 0) + 1, bay: sv.ctx.bay == null ? null : sv.ctx.bay, tier: sv.ctx.tier || null, guide: !!sv.ctx.guide, twin: sv.ctx.twin == null ? null : !!sv.ctx.twin }));
  };
  releaseRef.current = releaseBayMode;
  //  5.62 — 시작 보고 뒤: 남은 장이 하나면 그 장으로, 여럿이면 위 칸에서 장을 고르는 순간 베이모드로. 고르기 화면(◀)으로 나가면 거둔다.
  useEffect(() => {
    if (!autoPick || bayMode) return;
    if (live.guide) _guideSeen.current = true;
    if (autoWait.current) { if (!live.guide) return; autoWait.current = false; }
    if (step !== 'view' || (_guideSeen.current && !live.guide)) { setAutoPick(false); return; }   // ◀ 로 나가거나 [수동]으로 바꾸면 거둔다
    if (live.bay != null && bmBays.some((x) => String(x.center) === String(live.bay))) enterBayModeFor(live.bay);
    else if (live.bay == null && bmHatches.length === 1) enterBayModeFor(Number((bmBays.find((x) => (mode === 'loading' ? x.hold : x.deck) > 0) || bmBays[0]).center));   // 한 그림에 장이 둘(짝 없는 장)이어도 하나로 본다
  }, [autoPick, bayMode, step, live.bay, live.guide, bmBays]);   // eslint-disable-line react-hooks/exhaustive-deps
  //  5.17: 베이모드를 켠 채 다른 장으로 — 해제했다 다시 켜지 않는다. 고정 장만 바꾸고 해제 때 돌아갈 원래 화면(saved)은 그대로 둔다.
  //    검수사 2026-11-20 «검수앱 자동모드 베이모드에서 베이이동시 선택 방법은?» → «넣어 주세요».
  const moveBayMode = (center) => {
    if (!bayModeRef.current || center == null || String(center) === String(bayModeRef.current.bay) || bmHatchOf(center) === bmHatchOf(bayModeRef.current.bay)) { setBmList(false); return; }   // 5.21-01: 같은 그림(해치)이면 옮기지 않는다
    const g = bmHatches.find((x) => String(x.center) === String(center)) || bmBays.find((x) => String(x.center) === String(center));   // 5.21-01: 해치로 합친 칩의 대수
    _moveTo(center, bayModeTierOf(g, mode));   // 데크 남음 → 데크 · 데크 0·홀드 열림 → 홀드 · 이웃 데크로 잠김 → 단 고르기 화면(거기서 «같은 해치 데크» 안내)
  };
  //  5.73 — 옮기는 두 줄만 따로(새 작업 화면의 goBay 도 이것을 부른다). 문지기는 moveBayMode 것 그대로.
  const _moveTo = (center, tier) => {
    setBayMode((b) => (b ? { ...b, bay: center } : b)); setBayPick(null); setCardCns([]); setBmList(false);
    setPreset((p) => ({ seq: ((p && p.seq) || 0) + 1, bay: center, tier, guide: true, twin: null }));
  };
  //  5.21-01: 베이모드에서 위 칸(자동 가이드)이 장을 바꾸면 아래 그림도 그 장으로 — 검수사 2026-11-23 09:21 «베이모드 베이를 바꿨는데 컨테이너 카드만 바뀌고 베이는 그대로임».
  //    실근거 TNJP 26378E — 26 장(25·27) 을 다 내리고 가이드의 [다음 22 로 →] 를 누르니 카드는 CKFU9241231(22-05-06) 인데 그림·띠는 26 그대로였다.
  //    가이드 안에서 고른 장(다음 장 단추·베이 목록·베이 변경)을 고정 장으로 받는다. 비우면(목록 화면) 그림은 그대로 둔다. 해제 때 돌아갈 원래 화면(saved)은 건드리지 않는다.
  useEffect(() => {
    const b = bayModeRef.current;
    const to = b ? bayModeFollowOf(b.bay, live.bay) : null;
    if (to == null) return;
    setBayMode((o) => (o ? { ...o, bay: to } : o)); setBmList(false);   // bayPick 은 그대로 — 컨을 눌러 가이드가 이웃 장으로 옮긴 경우 그 요청(단 맞추기·카드·데크 먼저 알림)을 가이드가 끝내야 한다(감사 5.21-01)   // 카드(cardCns)는 가이드가 이미 새 장 카드를 올렸으니 지우지 않는다
  }, [live.bay]);   // eslint-disable-line react-hooks/exhaustive-deps — 가이드가 장을 바꿀 때만. 띠의 [◀ 장]·[장 ▶]·목록은 moveBayMode 가 두 쪽을 같이 바꾼다.
  //  5.21-01: 띠의 장 이동·목록은 그림(해치) 단위 — 같은 그림 안의 장으로는 옮기지 않는다(감사 — TNJP 21·22). 해치 판정은 cargoPlanCore.hatchEvenOf 한 벌.
  const bmHatchOf = useCallback((b) => { const h = hatchEvenOf(parseInt(b, 10), pages); return h == null ? parseInt(b, 10) : h; }, [pages]);
  const bmHatches = useMemo(() => bayModeHatchesOf(bmBays, bmHatchOf, mode), [bmBays, bmHatchOf, mode]);
  const bmPrev = bayMode ? bayModeStepOf(bmBays, bayMode.bay, -1, bmHatchOf, mode) : null, bmNext = bayMode ? bayModeStepOf(bmBays, bayMode.bay, 1, bmHatchOf, mode) : null;
  //  베이 그림에서 컨을 눌렀을 때 — 남은 양하 컨이면 상세 카드가 아니라 자동 가이드의 작은 카드로(요청만 보낸다, 판정·기록은 자동 가이드 것). 이미 완료된 컨은 종전대로 상세.
  //  5.73 — 새 화면에서 사람이 [홀드]를 누른 장은 데크가 남아도 그림의 홀드 칸을 고를 수 있다(02b 2). 저절로는 열지 않는다.
  const withHandHold = (req) => {
    if (req && w2Ref.current && live.tier === 'hold' && handHoldRef.current != null && gridBay != null && handHoldRef.current === bmHatchOf(gridBay)) req.openHold = true;
    return req;
  };
  const onBayCellTap = (c) => {
    if (!c) return;
    if ((overlay.compMap && overlay.compMap[c.cn]) || !c.cn) { if (onOpenContainer) onOpenContainer(c); return; }
    //  5.30 감사 중2 — 선적 «📝 컨번호 대기» 칸(__SLOT_·예약·번호 대기)은 카드로 올릴 컨이 아니다 — 종전대로 상세(입력 대기 안내)를 연다.
    if (/^__SLOT_/.test(String(c.cn)) || c.isBooking || c.pendingCn) { if (onOpenContainer) onOpenContainer(c); return; }
    setBayPick(withHandHold(bayPickRequest(c.cn)));
  };
  //  고른 카드가 위 칸 머리글(설정·갈림·다음 예측) 아래에 있어 잘려 보이므로, 카드가 바뀌면 위 칸을 그 카드 띠까지 민다(종전 compact 배치 그대로 — 스크롤만).
  const cardKey = cardCns.join('|');
  useEffect(() => {
    if (!bayMode || !cardKey) return;
    const top = boxRef.current && boxRef.current.querySelector('[data-bayview-top]'); if (!top) return;
    const el = top.querySelector('[data-gw-pulled]') || top.querySelector('[data-gw-card]'); if (!el) return;
    try { top.scrollTop += el.getBoundingClientRect().top - top.getBoundingClientRect().top - 4; } catch (e) { console.warn('[베이모드] 카드 위치로 못 밀었다:', e); }
  }, [bayMode, cardKey, bayPick && bayPick.seq]);
  const gridWarn = useMemo(() => (bayMode ? bayModeCellsOf(cardCns, gridContainers, overlay.warnCells) : overlay.warnCells), [bayMode, cardCns, gridContainers, overlay.warnCells]);
  useEffect(() => { if (gridBay == null) setTitles([]); }, [gridBay]);   // 그림이 내려가면 옛 제목도 내린다
  const bayLabel = titles.length ? titles.join(' ') : (gridBay != null ? hatchTitleOf(gridBay, pages) : '베이 미정');
  //  5.73 «돌아오기와 찾기»를 켠 폰 — 베이·단·베이모드가 바뀔 때마다 적는다(30분 자동 로그아웃 뒤 [작업 이어서]가 이것을 읽는다). 끈 폰은 종전 세 칸(follow·guide·twin)만 그대로.
  const spotBay = bayMode ? bayMode.bay : (live.bay != null && live.bay > 0 ? live.bay : null);
  const spotLabel = titles.length ? bayShort(titles) : (spotBay != null ? bayShort(hatchTitleOf(spotBay, pages)) : '');
  useEffect(() => {
    if (settle) return;   // 5.76: 보기를 끝낸 직후의 자리는 남기지 않는다
    if (step !== 'view' || spotBay == null || !spotUsable(inspector)) return;   // 공용 PC 는 비밀번호를 거친 사람의 칸에만
    const cur = readBaySpot(voyageKey, mode) || {};
    //  순서 고른 것(stream·bayFirst)은 그 사람이 그 장·단에서 고른 것만 — 사람·장·단이 달라지면 지운다.
    const { stream, bayFirst, ...rest } = cur;
    const same = cur.by === inspector && (cur.tier || null) === (live.tier || null) && (cur.label && spotLabel ? cur.label === spotLabel : cur.bay === spotBay);
    if (!viewCraneNow()) writeBaySpot(voyageKey, mode, { ...rest, ...(same ? { stream, bayFirst } : null), by: inspector, follow, guide: bayMode ? cur.guide !== false : !!live.guide, twin: !!live.twin, bay: spotBay, tier: live.tier || null, label: spotLabel, bayMode: !!bayMode, at: Date.now() });
  }, [step, spotBay, spotLabel, live.tier, live.guide, live.twin, follow, !!bayMode, settle]);   // eslint-disable-line react-hooks/exhaustive-deps
  //  5.73 순서 고른 것(부류 칩·«N번 베이 먼저») — 같은 칸에 적고, [작업 이어서]면 자동 가이드가 한 번 되살린다. 끈 폰·공용 PC 에는 넘기지 않는다.
  const orderOn = spotUsable(inspector);
  const orderUsed = useRef(false);   // 되살린 것은 한 번 — 남겨 두면 딴 장에서 고른 순서를 적지 않는다
  const orderMemo = useMemo(() => (!orderOn ? null : {
    get restore() { return !orderUsed.current && back && (back.stream || back.bayFirst != null) ? { bay: back.bay, tier: back.tier || null, stream: back.stream || null, bayFirst: back.bayFirst ?? null } : null; },
    done: () => { orderUsed.current = true; },
    onChange: ({ stream, bayFirst }) => { const cur = readBaySpot(voyageKey, mode); if (cur && cur.by === inspector && !viewCraneNow()) writeBaySpot(voyageKey, mode, { ...cur, stream: stream || null, bayFirst: bayFirst ?? null }); },
  }), [orderOn, voyageKey, mode, inspector]);   // eslint-disable-line react-hooks/exhaustive-deps
  //  5.73: 그새 그 장을 다 내렸으면 띠가 그렇게 말한다.
  const _goneSaid = useRef(false);
  useEffect(() => {
    if (_goneSaid.current || !back || !back.bayMode || !bmBays.length || bmBays.some((x) => String(x.center) === String(back.bay))) return;
    _goneSaid.current = true;
    window.dispatchEvent(new CustomEvent('t1-resume-gone'));
  }, [bmBays]);   // eslint-disable-line react-hooks/exhaustive-deps
  const nConf = overlay.conflicts.filter((c) => c.type !== 'noterm').length, nNoTerm = overlay.conflicts.length - nConf;

  //  칸 경계 끌기 — 폰에 기억. 두 번 두드리면 1/3 로.
  const boxRef = useRef(null); const dragRef = useRef(null);
  const bottomRef = useRef(null);   // 3.49-01: 아래(우) 칸 바닥 — FitBox 가 폭뿐 아니라 이 높이에도 맞춘다
  //  4.80: 베이 그림 칸에서 두 손가락으로 키우고 줄인다 — 아래 −/＋ 단추와 같은 배율(0.7~2.2). 이 칸에는 종전에 핀치 처리가 없어 브라우저가 페이지째 확대했다(베이플랜·베이 상세와 같은 공용 한 벌).
  const zoomNow = useRef(zoom); zoomNow.current = zoom;
  usePinchZoom(bottomRef, () => zoomNow.current, setZoom, { min: 0.7, max: 2.2 });
  //  3.49-01 장 배치(세로 쌓기 col / 가로 나란히 row) — **더 크게 그려지는 쪽**을 고른다. 감사 실측: 1280×800 노트북은 col+높이 맞춤 0.72 vs row 0.60(밑 58% 빈칸),
  //    초광폭(2560×1080)이나 손잡이를 끌어 베이 칸을 넓히면 row 가 이긴다. 검수사가 여백을 두 번 지적한 자리(FitBox 머리말)라 자동으로 재서 정한다.
  //    장의 자연 크기(offsetWidth/Height — transform 무관)로 두 배치의 맞춤 배율을 계산한다. col 에선 장 폭이 min-w-full 로 늘어나 있어 row 폭은 «최대 폭 × 장 수»(상한)로 잡는다 —
  //    그래서 col→row 로 바꾼 뒤 정확한 폭으로 다시 재도 row 가 더 커질 뿐이라 왔다갔다 하지 않는다. 폰(좁은 화면)은 늘 col.
  const [layoutPick, setLayoutPick] = useState('col');
  useEffect(() => {
    //  폰과 베이모드는 늘 위아래 — 검수사 «17 / (18)19 처럼요». 베이모드는 종전에 «1배로 위아래 놓인 그림 폭» 을 칸 폭으로 견줘 옆이 이기지 못했다. 그 배치를 확대·장 바꿈과 상관없이 고정한다.
    if (!isWide || bayMode) { setLayoutPick('col'); return undefined; }
    const pane = bottomRef.current; if (!pane) return undefined;
    const calc = () => {
      const lay = pane.querySelector('[data-only-layout]'); if (!lay) return;
      const kids = [...lay.children]; if (!kids.length) return;
      const box = lay.closest('[data-fit-box]'); if (!box) return;   // 칸 폭은 FitBox 의 바깥 칸으로 — 안쪽 가운데 상자는 «지금 그림 폭 × 배율» 이다
      const ws = kids.map((k) => k.offsetWidth), hs = kids.map((k) => k.offsetHeight);
      const bw = box.clientWidth; const bh = Math.floor(pane.getBoundingClientRect().bottom - box.getBoundingClientRect().top) - 6 - (pane.scrollTop || 0);
      const pick = pickLayout(layoutScales({ ws, hs, bw, bh, nowRow: lay.getAttribute('data-only-layout') === 'row' }));
      if (pick) setLayoutPick(pick);
    };
    calc();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(calc) : null;
    if (ro) { ro.observe(pane); const lay = pane.querySelector('[data-only-layout]'); if (lay) ro.observe(lay); }
    return () => { if (ro) ro.disconnect(); };
    //  titles — BayPlan 이 사전을 읽어 장을 그린 뒤(onTitles) 다시 잰다. 첫 커밋엔 장이 아직 없어 calc 가 빈손으로 돌아온다(실렌더 2560 에서 col 에 머문 원인).
  }, [isWide, bayMode, gridBay, ratio, titles, gridContainers.length, bayMode ? vh : 0, bayMode ? cardKey : '']);   // gridContainers.length — 자료가 늦게 와 «자료 없음» 뒤에 장이 생기는 갈래(감사)
  const onHandleDown = (e) => { const box = boxRef.current; if (!box) return; const rc = box.getBoundingClientRect(); dragRef.current = isWide ? { left: rc.left, w: box.clientWidth } : { top: rc.top + 40, h: box.clientHeight - 40 }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* 캡처 못 해도 끌린다 */ } };
  const onHandleMove = (e) => { const d = dragRef.current; if (!d) return; const r = d.w > 0 ? (e.clientX - d.left) / d.w : (d.h > 0 ? (e.clientY - d.top) / d.h : null); if (r == null) return; setRatio(Math.min(0.7, Math.max(0.2, r))); };
  const onHandleUp = () => { if (!dragRef.current) return; dragRef.current = null; try { localStorage.setItem(RATIO_KEY, String(ratio)); } catch (e) { /* 저장 못 해도 화면은 그대로 */ } };
  const resetRatio = () => { setRatio(RATIO_DEF); try { localStorage.setItem(RATIO_KEY, String(RATIO_DEF)); } catch (e) { /* */ } };

  //  4.80-01 폰 베이모드 — 위 칸은 카드 내용 높이만큼(단추까지 보이게), 아래 칸은 나머지(두 베이 그룹 데크+홀드). 위 칸 상한 = 화면 − 머리 줄 40 − 손잡이 14 − 베이 그림 최소 칸.
  const bmPhone = !!bayMode && !isWide;
  const bmTopMax = Math.max(200, vh - 40 - 14 - (canViewCranes() ? 32 : 0) - Math.max(BM_MIN_BOTTOM, Math.round(vh * 0.38)));
  const chip = (cls) => `px-2 py-0.5 rounded-pill text-xxs font-black ${cls}`;

  //  5.73 — 고르기 화면 안에 있던 두 줄을 글자 그대로 위로(두 화면이 한 벌)
  const heldBy = (n) => (craneGoesToView() ? '' : blockingHolderOf(inspectors, info, voyageKey, n, inspector, undefined, myShiftNow()));   // 5.16: 공동 담당끼리는 막지 않는다 · 5.76: 보기만 할 때는 남이 쥔 호기도 연다   // 4.74: 다른 검수원이 로그아웃 없이 쥔 호기는 내 호기로 못 가진다
  const assignEquip = (no) => { if (craneGoesToView()) { if (no) lookCrane(voyageKey, `${no}호기`); return; } const n = `${no}호기`; if (!no || equip === n || heldBy(n)) return; if (adminCranePick(voyageKey, n)) return; /* 5.85-01 */ const _pn = crewPoolNamesOf(info); if (_pn.includes(inspector) && voyageKey && canRecordWorkNow()) { const _from = equipHolderOf(inspectors, voyageKey, n, inspector, undefined, myShiftNow()); window.dispatchEvent(new CustomEvent('poolTakeCrane', { detail: { voyageKey, equip: n, me: inspector, from: _from, names: _pn } })); /* 5.16: 기록은 머리띠가 한다(베이뷰는 요청만 — 4.80 원칙) */ } setEquipNumber(n, { voyageKey, by: inspector }); setEquip(n); window.dispatchEvent(new CustomEvent('equipChanged', { detail: n })); };

  //  5.73 — 새 작업 화면이 뜨는가(정하는 자리는 여기 하나). 2단부터 수동도 새 화면이다(manualOn = 새 수동).
  const guideOnce = useRef(false); if (live.guide) guideOnce.current = true;
  const w2On = workNew && step === 'view';
  const manualOn = w2On && !live.guide && (!!(preset && preset.guide === false) || guideOnce.current);
  w2Ref.current = w2On;
  //  일하는 도중에 켠 때 — 고르기 화면이면 자동 가이드로 들어가고, 이미 자동이면 장이 정해진 대로 베이모드로.
  useEffect(() => {
    if (!workNew || !bayModeOkFor(mode)) return;
    if (step === 'pick') { setPreset((p) => ({ seq: ((p && p.seq) || 0) + 1, bay: null, tier: null, guide: true, twin: null })); setAutoPick(true); setStep('view'); }
    else if (live.guide && !bayMode && !follow && live.bay != null) {
      if (live.tier) memoTier.current = { bay: live.bay, tier: live.tier };   // 켜기 전에 보던 단 그대로 든다(홀드를 보던 중이면 홀드)
      setAutoPick(true);
    }
  }, [workNew]);   // eslint-disable-line react-hooks/exhaustive-deps
  //  5.73 — 새 화면에는 «🎯 베이모드» 단추가 없다. 장이 정해지는 길이 무엇이든(장 판·저절로·미르 이동·모드 바뀜) 베이모드로 든다.
  //    안 들면 지금 카드 칸의 보라 테두리(가120)와 그림 칸 누름이 안 된다. 켜는 일은 위 autoPick 한 벌이다.
  useEffect(() => {
    if (w2On && !bayMode && !follow && !autoPick && live.guide && !(preset && preset.guide === false) && live.bay != null && bmBays.some((x) => String(x.center) === String(live.bay))) setAutoPick(true);
  }, [w2On, bayMode, follow, live.bay, live.guide, bmBays]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (handHoldRef.current != null && gridBay != null && handHoldRef.current !== bmHatchOf(gridBay)) handHoldRef.current = null; }, [gridBay, bmHatchOf]);
  const [w2Sheet, setW2Sheet] = useState({ name: '', arg: null });

  //  5.76: 관리자에게만 «보기만» 줄이 선다 — 그만큼 아래 칸 높이를 줄인다
  const barOn = canViewCranes();

    const goBay = (center, tier = null) => {
    if (center == null) return;
    setW2Sheet({ name: '', arg: null });
    if (follow) setFollow(false);
    if (!bayMode) { enterBayModeFor(Number(center)); return; }
    if (String(live.bay) === String(center) && !tier) return;
    const g = bmHatches.find((x) => String(x.center) === String(center)) || bmBays.find((x) => String(x.center) === String(center));
    _moveTo(center, tier || bayModeTierOf(g, mode));
  };
  const bmAfter = (center) => {
    const h = bmHatchOf(center);
    const same = bmBays.find((x) => bmHatchOf(x.center) === h && String(x.center) !== String(center) && x.deck + x.hold > 0);
    const to = same ? same.center : (bayModeStepOf(bmBays, center, 1, bmHatchOf, mode) ?? bayModeStepOf(bmBays, center, -1, bmHatchOf, mode));
    return to == null || String(to) === String(center) ? null : to;
  };
  const curHatch = gridBay != null ? bmHatches.find((h) => h.hatch === bmHatchOf(gridBay)) : null;
  //  5.85-02: 해치마다 보일 수 — {deck,hold} 남음 · {deckPlan,holdPlan} 선적 시프팅 예정 · {deckWork,holdWork} 완료
  const showOf = (h) => {
    const rows = bmDone.filter((x) => bmHatchOf(x.center) === h);
    const sum = (k) => rows.reduce((a, x) => a + x[k], 0);
    return rows.length ? { deck: sum('dn'), hold: sum('hn'), deckPlan: sum('dp'), holdPlan: sum('hp'), deckWork: sum('dw'), holdWork: sum('hw') } : null;
  };
  const curShow = gridBay == null ? null : showOf(bmHatchOf(gridBay));
  const shownHatches = bmHatches.map((g) => ({ ...g, show: showOf(g.hatch) || { deck: g.deck, hold: g.hold, deckPlan: 0, holdPlan: 0 } }));
  const titleOf = (b) => hatchNameOf(b, pages, gridContainers.map((c) => parseInt(c.bay, 10)));
  const craneRows = fol.cranes || [];
  const canFollow = fol.bay != null || (!equip && craneRows.length === 1 && craneRows[0].bay != null);
  const startFollow = () => {
    setBayMode(null); setBayPick(null); setCardCns([]); setAutoPick(false);
    if (!equip && craneRows.length === 1) assignEquip(craneRows[0].no);
    setFollow(true);
    setPreset((p) => ({ seq: ((p && p.seq) || 0) + 1, bay: fol.bay != null ? fol.bay : ((craneRows[0] || {}).bay ?? null), tier: fol.tier || 'deck', guide: true, twin: null }));
    writeLast(voyageKey, mode, { ...(isScreenOn('find') ? readLast(voyageKey, mode) : null), follow: true, guide: true, twin: false });
    setW2Sheet({ name: '', arg: null });
  };
  const stopFollow = () => { setFollow(false); enterBayModeFor(gridBay); setW2Sheet({ name: '', arg: null }); };
  const toManual = () => {
    autoWait.current = false;
    setBayMode(null); setBayPick(null); setCardCns([]); setAutoPick(false); setFollow(false); setW2Sheet({ name: '', arg: null });
    setPreset((p) => ({ seq: ((p && p.seq) || 0) + 1, bay: undefined, tier: undefined, guide: false, twin: false }));
    writeLast(voyageKey, mode, { ...(isScreenOn('find') ? readLast(voyageKey, mode) : null), follow: false, guide: false, twin: false });
  };
  //  2단 — 새 수동에서 자동으로. 고른 장은 그대로 들고 간다.
  const toAuto = () => {
    autoWait.current = true; setW2Sheet({ name: '', arg: null });
    setPreset((p) => ({ seq: ((p && p.seq) || 0) + 1, bay: live.bay > 0 ? live.bay : null, tier: null, guide: true, twin: null }));
    setAutoPick(true);
    writeLast(voyageKey, mode, { ...(isScreenOn('find') ? readLast(voyageKey, mode) : null), follow: false, guide: true, twin: !!live.twin });
  };
  const w2 = w2On ? {
    sheet: w2Sheet, openSheet: (name, arg = null) => setW2Sheet({ name, arg }), closeSheet: () => setW2Sheet({ name: '', arg: null }),
    isWide,
    bay: { label: bayLabel, hatches: shownHatches, curHatch: gridBay != null ? bmHatchOf(gridBay) : null, hatchOf: bmHatchOf, titleOf, go: goBay, after: bmAfter,
      prev: gridBay != null ? bayModeStepOf(bmBays, gridBay, -1, bmHatchOf, mode) : null, next: gridBay != null ? bayModeStepOf(bmBays, gridBay, 1, bmHatchOf, mode) : null },
    crane: { rows: fol.cranes, no: fol.no, why: fol.why, follow, heldBy, assign: assignEquip, equipList, canFollow, startFollow, stopFollow, unfollow: () => setFollow(false),
      followNote: canFollow ? '' : (fol.why || '따라갈 자리가 아직 없습니다') },
    toManual, toAuto,
    conf: { rows: overlay.conflicts, nConf, nNoTerm, open: (c) => { const x = cnMap[c.cn] || cnMap[c.term]; if (x && onOpenContainer) onOpenContainer(x); } },
    toClassic: onClose, toOldScreen: () => setWorkNew(false), openReport: onOpenReport, page: work2Page,
  } : null;
  const setTierTo = (tier) => setPreset((p) => ({ seq: ((p && p.seq) || 0) + 1, bay: undefined, tier, guide: null, twin: null }));
  const pressTier = (tier) => {
    handHoldRef.current = tier === 'hold' && gridBay != null ? bmHatchOf(gridBay) : null;
    const parts = tier === 'hold' ? (bmHatches.find((x) => x.hatch === handHoldRef.current)?.parts || []) : [];
    const mine = parts.find((x) => String(x.center) === String(gridBay));
    const other = mine && !mine.hold ? parts.find((x) => x.hold > 0) : null;
    if (other && manualOn) setPreset((p) => ({ seq: ((p && p.seq) || 0) + 1, bay: other.center, tier: 'hold', guide: null, twin: null }));   // 새 수동은 자동으로 바꾸지 않고 장·단만
    else if (other) goBay(other.center, 'hold'); else setTierTo(tier);
  };
  const ending = !viewEq && !!keepRef.current;
  const bayViewProps = { work2: w2, presetCtx: preset, onWorkCtxChange: onCtx, compact: true, suppressBayActivity: follow || !!viewEq || ending || settle, follow: ending ? keepRef.current.follow : follow, wctx: everNew.current, bayPick: bayMode ? bayPick : null, onCardCns, onBays: onBmBays, onDone: onBmDone, hatchOf: bmHatchOf, mini: !!bayMode, order: orderMemo };

  //  2단 — 새 수동에 있을 때 미르 [이동]이 오면 덮개의 «수동» 프리셋도 풀어 둔다(안 풀면 위 칸은 자동이 되어도 베이모드에 안 든다). 장·단은 이동이 정한다.
  const mirSeen = useRef(mirGoto && mirGotoFinished(mirGoto.seq) ? mirGoto.seq : 0);
  useEffect(() => {
    const seq = (mirGoto && mirGoto.seq) || 0;
    if (!seq || seq === mirSeen.current) return;
    mirSeen.current = seq;
    if (manualOn) setPreset((p) => ({ seq: ((p && p.seq) || 0) + 1, bay: undefined, tier: undefined, guide: true, twin: null }));
  }, [mirGoto && mirGoto.seq]);   // eslint-disable-line react-hooks/exhaustive-deps

  return {
    voyage, voyageKey, inspector, mode, xrayMap, xraySeals, shiftingMap, onOpenContainer, onClose, preGoneInfo, onOpenReport, searchPanelProps, listPlace,
    mirGoto, info, keyInfo, workNew, step, setStep, follow, setPreset, live, titles, setTitles, ratio, zoom, setZoom, showConf, setShowConf, bayMode,
    bmList, setBmList, ownerDoor, isWide, setEquip, viewEq, equip, pages, overlay, fol, enter, last, pier, equipList, gridBay, bright, gridContainers,
    cnMap, modeLabel, enterBayMode, releaseBayMode, moveBayMode, bmHatchOf, bmHatches, bmPrev, bmNext, onBayCellTap, gridWarn, bayLabel, nConf, nNoTerm,
    boxRef, bottomRef, layoutPick, onHandleDown, onHandleMove, onHandleUp, resetRatio, bmPhone, bmTopMax, chip, heldBy, assignEquip, w2On, manualOn, setW2Sheet,
    barOn, curHatch, curShow, shownHatches, titleOf, pressTier, bayViewProps,
  };
}
