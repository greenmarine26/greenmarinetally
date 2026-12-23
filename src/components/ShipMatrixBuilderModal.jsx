// src/components/ShipMatrixBuilderModal.jsx — M6.94.0
// 베이사전 빌더 (사용자 원칙):
//   - 좌측: 베이 편집 (선박 메타 + 베이별 tier/cells/padding)
//   - 우측: 선택한 베이 시뮬레이션 (= 베이플랜, 빈 카고플랜 박스)
//   - 사용자 저장 후 AI 절대 수정 금지 (M6.94.0)
//   - 베이 복사 기능 (같은 사이즈 베이 일괄 적용)

import { logWork } from '../activityLog.js';   // 5.66 «한 일»
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { toEnglishUpper as toEngU, ENG_INPUT_PROPS, NUM_INPUT_PROPS } from '../inputUtils.js';
import { hasHatchCovers, lookupHatchCovers } from '../data/hatchCovers.js';
import {
  buildMatrixFromEdi,
  augmentMatrixFromBayDict,
  augmentMatrixFromPdf,
  matrixToBayDictEntry,
  bayDictEntryToMatrix,
  extractShipMetaFromVoyage,
  summarizeMatrix,
  createEmptyBayEntry,
  detectMissingBays,
  fillEmptyBaysSequential,
  augmentMatrixFromDef,
} from '../shipMatrixBuilder.js';
import { findSimilarShips, verifyMatrixFit, detectBlockedCells } from '../shipMatchFinder.js';
//  4.87-10: pdfBayParser(pdfjs-dist)는 PDF 를 올릴 때만 동적 import — 첫 화면 본체에서 뺀다(handlePdfUpload).
import { parseDefSections } from '../defSectionParser.js';
import { addToUserBayDict, lookupUserBayDict, loadUserBayDict, removeFromUserBayDict } from '../data/userBayDict.js';
import {
  fbSubscribeMatrixEditors, fbSetMatrixEditors, fbSaveShipBayDict,
  fbBatchSaveShipBayDict, fbDeleteShipBayDict, fbIsTrashedShipBayDict,   // 3.8-01: 실패 사유가 휴지통이면 그렇게 말한다
} from '../firebase.js';
import { _storage, SK, hatchSpansToRows, hatchRowsToSpans } from '../utils.js';   // 2.99: 해치 줄 커버 폭 ↔ 경계 한 벌
// M6.94.0: 빈 카고플랜 박스 시각 미리보기 (베이플랜)
import { BayBoxV2, CARGO_V2_CSS } from './PrintableCargoPlanV2.jsx';
import { buildEmptyBayRenderData } from '../cargoPlanCore.js';

// ★ TallyOne 1.62: 비교·복제 후보는 **보관소(정본)** 에서 읽는다.
//   검수사 지시 2026-08-13: *"PDF를 올리면 **기존 30척과 비교**해서 가까운것을 보여 줘야 합니다."*
//   종전엔 `loadUserBayDict()`(브라우저 로컬)를 읽어 화면에 **55척**이 떴다 — 보관소는 30척인데
//   로컬에 옛 허상·자동본이 남아 있었기 때문이다. 정본만 본다.
function masterDict() {
  try {
    const fb = (typeof window !== 'undefined' && window.__fbShipBayDict) || {};
    const out = {};
    for (const [k, e] of Object.entries(fb)) {
      // 1.66-02: 베이 수는 실제 목록을 센다 — `recordCount` 는 자동생성본에서 슬롯 수를 담는다(DPRT 2112).
      const n = (e?.bayDef?.baysSummary || []).length || e?.bayDef?.recordCount || 0;
      if (n > 0) out[k] = e;      // 빈 껍데기는 비교 대상이 아니다
    }
    return out;
  } catch (e) { return {}; }
}

export default function ShipMatrixBuilderModal({ voyage, containers, onClose, onSaved }) {
  const [matrix, setMatrix] = useState(null);
  // 선박 메타 자동 채움 (voyage.info의 EDI 자동 추출 데이터)
  const autoMeta = useMemo(() => extractShipMetaFromVoyage(voyage), [voyage]);
  const [shipMeta, setShipMeta] = useState(autoMeta);
  const [editMeta, setEditMeta] = useState(false);
  const [pdfStatus, setPdfStatus] = useState('idle');
  const [defStatus, setDefStatus] = useState('idle');   // V7.36 .def 업로드
  const [defError, setDefError] = useState('');
  const defInputRef = useRef(null);
  // V7.99: 기존 선박 복제 — 등록된 베이사전에서 같은 구조 선박 골라 매트릭스 복제
  const [cloneOpen, setCloneOpen] = useState(false);
  const [cloneList, setCloneList] = useState([]);   // [{code, name, callsign, bayCount}]
  const [cloneFit, setCloneFit] = useState(null);   // V7.99-3: 복제본에 현재 EDI 얹은 수용률 검증
  const [pdfError, setPdfError] = useState('');
  const fileInputRef = useRef(null);
  const [savingMsg, setSavingMsg] = useState('');
  const [done, setDone] = useState(false);
  // 베이 추가 폼 상태
  const [addBayInput, setAddBayInput] = useState('');
  const [addPairInput, setAddPairInput] = useState('');

  // ── M6.94.20: 매트릭스 권한자 ──────────────────────────────────────────
  //   현재 검수자(activeInspector)가 Firebase 권한자 명단에 있어야 저장/명단수정 가능.
  const currentInspector = useMemo(
    () => String(_storage.get(SK.activeInspector) || '').trim(),
    []
  );
  const [editors, setEditors] = useState(null);     // null = 로딩중
  const [showEditorMgr, setShowEditorMgr] = useState(false);
  const [editorInput, setEditorInput] = useState('');
  const [editorMsg, setEditorMsg] = useState('');
  const [bulkSyncMsg, setBulkSyncMsg] = useState('');
  const [bulkSyncing, setBulkSyncing] = useState(false);

  useEffect(() => {
    const unsub = fbSubscribeMatrixEditors(list => setEditors(list || []));
    return () => { try { unsub && unsub(); } catch { /* noop */ } };
  }, []);

  // 권한 판정: 명단 로딩 전(null)에는 false로 취급 (안전).
  const canEdit = useMemo(() => {
    if (!Array.isArray(editors)) return false;
    return !!currentInspector && editors.includes(currentInspector);
  }, [editors, currentInspector]);

  const addBay = (bayNumRaw, pairEvenRaw) => {
    const n = parseInt(bayNumRaw);
    if (!Number.isFinite(n) || n < 1 || n > 999) {
      alert('베이 번호는 1~999 사이여야 합니다');
      return;
    }
    const bay = String(n).padStart(3, '0');
    if (matrix.byBay[bay]) {
      alert(`BAY ${bay}는 이미 존재합니다`);
      return;
    }
    const pairEven = pairEvenRaw && parseInt(pairEvenRaw) > 0
      ? String(parseInt(pairEvenRaw)).padStart(2, '0')
      : null;
    setMatrix(m => ({
      ...m,
      byBay: { ...m.byBay, [bay]: createEmptyBayEntry(bay, pairEven) },
    }));
    setAddBayInput('');
    setAddPairInput('');
  };

  const deleteBay = (bay) => {
    if (!confirm(`BAY ${bay} 삭제하시겠습니까?`)) return;
    setMatrix(m => {
      const cp = { ...m, byBay: { ...m.byBay } };
      delete cp.byBay[bay];
      return cp;
    });
  };

  // V9.04: 사용불가 셀(선박 구조상 없는 자리) 토글 — XTPG BAY25 80티어처럼 한 티어에
  //   로우가 부분 부분만 있는 구조를 표현. 저장은 기존 blockedCells 필드(V7.99-4) 재사용이라
  //   베이플랜·카고플랜·3D가 같은 데이터를 읽는다.
  const toggleBlockedCell = (bay, kind, tier, row) => {
    setMatrix(m => {
      const cp = { ...m, byBay: { ...m.byBay } };
      const entry = { ...cp.byBay[bay] };
      const key = kind === 'deck' ? 'deckBlocked' : 'holdBlocked';
      const bc = {
        deckBlocked: [...(entry.blockedCells?.deckBlocked || [])],
        holdBlocked: [...(entry.blockedCells?.holdBlocked || [])],
      };
      const rowP = String(row).padStart(2, '0');
      const idx = bc[key].findIndex(x => Number(x.tier) === Number(tier) && String(x.row).padStart(2, '0') === rowP);
      if (idx >= 0) bc[key].splice(idx, 1);
      else bc[key].push({ tier: Number(tier), row: rowP });
      if (!bc.deckBlocked.length && !bc.holdBlocked.length) delete entry.blockedCells;
      else entry.blockedCells = bc;
      cp.byBay[bay] = entry;
      return cp;
    });
  };

  const addTier = (bay, kind, tierValueRaw) => {
    const v = parseInt(tierValueRaw);
    if (!Number.isFinite(v) || v < 1 || v > 99) {
      alert('Tier 번호는 1~99 사이여야 합니다');
      return;
    }
    setMatrix(m => {
      const cp = { ...m, byBay: { ...m.byBay } };
      const entry = { ...cp.byBay[bay] };
      const tKey = kind === 'deck' ? 'deckTiers' : 'holdTiers';
      const cKey = kind === 'deck' ? 'deckCells' : 'holdCells';
      const tiers = [...(entry[tKey] || [])];
      if (tiers.includes(v)) {
        alert(`Tier ${v}은 이미 존재합니다`);
        return cp;
      }
      tiers.push(v);
      // 정렬: deck = 큰 수부터, hold = 큰 수부터 (배열 순서가 top→bottom)
      tiers.sort((a, b) => b - a);
      // cells 동기화: 동일 인덱스에 rowCount 값 채워넣기
      const cells = [...(entry[cKey] || [])];
      const newIdx = tiers.indexOf(v);
      cells.splice(newIdx, 0, entry.rowCount || 9);
      entry[tKey] = tiers;
      entry[cKey] = cells;
      cp.byBay[bay] = entry;
      return cp;
    });
  };

  const deleteTier = (bay, kind, idx) => {
    setMatrix(m => {
      const cp = { ...m, byBay: { ...m.byBay } };
      const entry = { ...cp.byBay[bay] };
      const tKey = kind === 'deck' ? 'deckTiers' : 'holdTiers';
      const cKey = kind === 'deck' ? 'deckCells' : 'holdCells';
      entry[tKey] = (entry[tKey] || []).filter((_, i) => i !== idx);
      entry[cKey] = (entry[cKey] || []).filter((_, i) => i !== idx);
      cp.byBay[bay] = entry;
      return cp;
    });
  };

  const updateTier = (bay, kind, idx, newVal) => {
    const v = parseInt(newVal);
    if (!Number.isFinite(v)) return;
    setMatrix(m => {
      const cp = { ...m, byBay: { ...m.byBay } };
      const entry = { ...cp.byBay[bay] };
      const tKey = kind === 'deck' ? 'deckTiers' : 'holdTiers';
      const tiers = [...(entry[tKey] || [])];
      tiers[idx] = v;
      entry[tKey] = tiers;
      cp.byBay[bay] = entry;
      return cp;
    });
  };

  // 초기 분석 (저장된 entry 우선 → 없으면 EDI + 베이사전) — 마운트 시 1회만
  const initAnalyzedRef = useRef(false);
  useEffect(() => {
    if (initAnalyzedRef.current) return;
    // ★ TallyOne 1.58-02: **보관소 정본을 먼저 읽는다.**
    //   종전엔 `lookupUserBayDict`(localStorage 전용) 하나만 봤다. 그래서 폰·엣지·사전을 지운 기기에서
    //   빌더를 열면 정본이 없는 것으로 보고 아래 2)로 내려가 **구사전(v2/v5/v1)으로 매트릭스를 조립**했고,
    //   그것을 저장하면 `updatedAt = Date.now()` 라 **보관소의 진짜 정본을 밀어냈다.**
    //   검수사 증언: *"베이메트릭스가 우선임을 알렸음에도 … 구버전 베이사전으로 베이메트릭스를 수정해왔다."*
    let saved = null;
    try {
      const fb = (typeof window !== 'undefined' && window.__fbShipBayDict) || {};
      const key = String(autoMeta.code || '').toUpperCase().replace(/\s+/g, '');
      if (key && fb[key]?.bayDef?.baysSummary?.length > 0) saved = fb[key];
    } catch (e) { /* 오프라인 등 — 아래 로컬 사본으로 */ }
    if (!saved) saved = lookupUserBayDict(autoMeta.imo, autoMeta.code);   // 오프라인 폴백
    if (saved?.bayDef?.baysSummary?.length > 0) {
      const restored = bayDictEntryToMatrix(saved);
      if (restored) {
        if (saved.provisional || saved.bayDef?.provisional) restored.provisional = true;   // V7.99-5: 보정중 복원
        // 1.59: **확정본일 때만** 잠근다. 보정중(provisional)이면 `.def`·PDF 보강을 계속 받는다 —
        //   신규 선박은 "디파인 → CASP PDF → 뼈대 → 매트릭스" 순서로 만들어야 하기 때문이다(검수사 확정).
        //   확정되는 순간부터 그 둘은 매트릭스에 영향을 주지 못한다.
        const _isProvisional = saved.provisional === true || saved.bayDef?.provisional === true;
        restored._confirmed = !_isProvisional;
        if (!_isProvisional) {
          for (const b of Object.values(restored.byBay || {})) { if (b) b._userConfirmed = true; }
        }
        setMatrix(restored);
        initAnalyzedRef.current = true;
        return;
      }
    }
    // 2) 저장 없으면 EDI 분석 + 1~max 자동 채움
    if (!containers || containers.length === 0) {
      setMatrix({ byBay: {}, _empty: true });
      initAnalyzedRef.current = true;
      return;
    }
    const m1 = buildMatrixFromEdi(containers);
    const m2 = augmentMatrixFromBayDict(m1, autoMeta.imo, autoMeta.code);
    const m3 = fillEmptyBaysSequential(m2);  // 1~max 추정 베이 자동 추가
    setMatrix(m3);
    initAnalyzedRef.current = true;
  }, [containers, autoMeta.imo, autoMeta.code]);

  const handlePdfUpload = async (file) => {
    if (!file) return;
    setPdfStatus('parsing'); setPdfError('');
    try {
      const { parsePdfStowage } = await import('../pdfBayParser.js');   // 4.87-10: 누를 때만 받는다(실패는 아래 catch 가 화면에 알린다)
      const result = await parsePdfStowage(file);
      if (result.shipName && !shipMeta.name) {
        setShipMeta(m => ({ ...m, name: result.shipName }));
      }
      if (matrix?._confirmed) {
        // 1.59: 확정된 매트릭스에는 CASP 플랜 PDF 도 반영하지 않는다 (검수사 확정 2026-08-13).
        alert('이 선박의 베이매트릭스는 이미 확정되어 있습니다.\n\n확정본은 도면 PDF·.def 로 바꿀 수 없습니다.\n고쳐야 하면 매트릭스에서 직접 수정하고 다시 저장하세요.');
        return;
      }
      // ★ 1.62: PDF 에서 베이를 한 개도 못 읽으면 **조용히 넘어가지 않는다**(3금지 3번).
      //   검수사 신고 2026-08-13: *"PDF 읽은후 아무 반응이 없습니다"* — 실제로는 앵커가 0개였고
      //   화면엔 「✓ 보강」만 떠서 성공처럼 보였다. 무엇이 안 됐는지 말해 준다.
      const gotBays = Array.isArray(result?.bays) ? result.bays.length : 0;
      if (gotBays === 0) {
        setPdfStatus('error');
        setPdfError('이 PDF에서 베이를 한 개도 읽지 못했습니다. 베이 표(Bay 01 (02) …)가 있는 페이지인지 확인해 주세요.');
        return;
      }
      let merged = augmentMatrixFromPdf({ ...matrix }, result);
      merged = fillEmptyBaysSequential(merged); // PDF 보강 후 1~max 다시 채움
      setMatrix(merged);
      setPdfStatus('done');
      // 1.62: 검수사 지시 — *"PDF를 올리면 기존 30척과 비교해서 가까운것을 보여 줘야 합니다."*
      //   읽자마자 정본 30척과 대조해 가까운 순으로 띄운다(복제 버튼을 따로 누를 필요가 없다).
      setTimeout(() => { try { openClone(merged); } catch (e) { console.warn('[빌더] 유사 선박 비교 실패', e); } }, 0);
    } catch (err) {
      console.error('[ShipMatrixBuilder] PDF parse error:', err);
      setPdfError(err.message || 'PDF 파싱 실패');
      setPdfStatus('error');
    }
  };

  // V7.36: .def(CASP) 업로드 → 단면 디코드 → 베이매트릭스 자동 생성
  const handleDefUpload = async (file) => {
    if (!file) return;
    setDefStatus('parsing'); setDefError('');
    try {
      const buf = await file.arrayBuffer();
      const result = parseDefSections(new Uint8Array(buf));
      if (result.error) throw new Error(`${result.error} (포맷 ${result.format || '?'})`);
      if (result.vesselName && !shipMeta.name) {
        setShipMeta(m => ({ ...m, name: result.vesselName }));
      }
      if (result.callsign && !shipMeta.callsign) {
        setShipMeta(m => ({ ...m, callsign: result.callsign }));
      }
      if (matrix?._confirmed) {
        // 1.59: 확정된 매트릭스에는 `.def` 를 반영하지 않는다 (검수사 확정 2026-08-13).
        alert('이 선박의 베이매트릭스는 이미 확정되어 있습니다.\n\n확정본은 .def·도면 PDF 로 바꿀 수 없습니다.\n고쳐야 하면 매트릭스에서 직접 수정하고 다시 저장하세요.');
        return;
      }
      let merged = augmentMatrixFromDef({ ...matrix }, result);
      merged = fillEmptyBaysSequential(merged);
      setMatrix(merged);
      setDefStatus('done');
    } catch (err) {
      console.error('[ShipMatrixBuilder] DEF parse error:', err);
      setDefError(err.message || '.def 파싱 실패');
      setDefStatus('error');
    }
  };

  // V7.99: 기존 선박 복제 패널 열기 — 등록된 베이사전 목록 로드
  //   같은 베이 구조의 선박(예: 자매선)을 골라 매트릭스만 복제, 선박 메타는 현재 입력값 유지.
  const openClone = (matrixOverride = null) => {
    const dict = masterDict();   // 1.62: 보관소 정본
    // V7.99: 현재 매트릭스 구조와 가장 비슷한 선박 자동 추천 (점수 내림차순).
    //   매트릭스가 있으면 findSimilarShips로 일치도 계산, 없으면 이름순 폴백.
    let list;
    const _m = matrixOverride || matrix;   // 1.62: PDF 직후엔 state 가 아직 옛것이라 인자로 받는다
    const hasMatrix = _m && _m.byBay && Object.keys(_m.byBay).length > 0;
    if (hasMatrix) {
      const ranked = findSimilarShips(_m, dict, { minBays: 1 });
      // V7.99-3: 각 후보에 현재 EDI를 얹은 실제 수용률도 미리 계산(있으면 정렬·표시에 활용).
      const hasEdi = containers && containers.length > 0;
      list = ranked.map(r => {
        let fitPct = null;
        if (hasEdi) {
          try {
            const fm = bayDictEntryToMatrix(dict[r.code]);
            const v = verifyMatrixFit(fm, containers);
            fitPct = v.total ? v.fit / v.total : null;
          } catch { fitPct = null; }
        }
        return {
          code: r.code, name: r.name, callsign: r.callsign,
          bayCount: r.bayCount, score: r.score, fitPct,
        };
      });
      // 정렬 원칙(중요): 수용률만으로 정렬 금지.
      //   더 큰 배는 작은 배 컨테이너를 다 받아 수용률↑이지만 빈 베이가 많아 카고플랜이 어긋남.
      //   "다 보임"은 필요조건일 뿐 — 구조(크기·프레임)가 맞는 후보 중에서 수용률 최고를 고름.
      //   → 종합 키 = 구조점수와 수용률을 함께 본다(구조 0.55 + 수용률 0.45).
      if (hasEdi) {
        list.sort((a, b) => {
          const ka = a.score * 0.55 + (a.fitPct ?? 0) * 0.45;
          const kb = b.score * 0.55 + (b.fitPct ?? 0) * 0.45;
          return kb - ka;
        });
      }
    } else {
      list = Object.entries(dict)
        .map(([code, e]) => {
          const bays = (e?.bayDef?.baysSummary || [])
            .filter(b => { const n = parseInt(b?.bay, 10); return Number.isFinite(n) && n > 0; });
          return { code, name: e?.name || '', callsign: e?.callsign || '', carrier: e?.carrier || '', bayCount: bays.length, score: null };
        })
        .filter(x => x.bayCount > 0)
        .sort((a, b) => (a.name || a.code).localeCompare(b.name || b.code));
    }
    setCloneList(list);
    setCloneOpen(true);
  };

  // V7.99: 선택한 선박의 베이 구조를 현재 매트릭스로 복제 (메타는 유지 → 신규 선박 정보 그대로).
  const handleCloneFrom = (code) => {
    if (!code) return;
    const dict = masterDict();   // 1.62: 보관소 정본
    const src = dict[code];
    if (!src) { alert('선택한 선박을 찾을 수 없습니다.'); return; }
    const restored = bayDictEntryToMatrix(src);
    if (!restored?.byBay || Object.keys(restored.byBay).length === 0) {
      alert('해당 선박에 복제할 베이 구조가 없습니다.');
      return;
    }
    // 복제 출처 표시 + 저장된 매트릭스 복원 플래그 해제(신규 저장 흐름으로).
    restored.fromSaved = false;
    restored.savedAt = '';
    restored.clonedFrom = src.name || src.callsign || code;
    restored.provisional = true;   // V7.99-5: 복제본은 "보정중" — 확정본과 구분 표시
    // V7.99-4: 4단계 파이프라인 ③ 중력 위반 자동 보정.
    //   현재 EDI를 얹어 "위는 찼는데 아래 빈" 사용불가 셀을 베이별로 탐지해 매트릭스에 주입.
    //   확실한 것(중력 제약)만 처리 — 위가 비면 손대지 않음.
    let blockedTotal = 0;
    if (containers && containers.length > 0) {
      try {
        const blk = detectBlockedCells(containers);
        blockedTotal = blk.totalBlocked;
        for (const [bayKey, b] of Object.entries(blk.byBay)) {
          if (restored.byBay[bayKey]) {
            restored.byBay[bayKey].blockedCells = b;
          }
        }
      } catch { /* noop */ }
    }
    setMatrix(restored);
    // ④ 100% 확인 — 보정 후 EDI 수용률 재검증, 사용자에게 제시(그대로/수정).
    if (containers && containers.length > 0) {
      try {
        const fit = verifyMatrixFit(restored, containers);
        setCloneFit({ ...fit, blockedTotal });
      } catch { setCloneFit(null); }
    } else {
      setCloneFit(null);
    }
    setCloneOpen(false);
  };

  const updateBay = (bay, field, value) => {
    setMatrix(m => {
      const cp = { ...m, byBay: { ...m.byBay } };
      cp.byBay[bay] = { ...cp.byBay[bay], [field]: value };
      return cp;
    });
  };

  // V7.94-19: 기존 베이 페어(짝수) 인라인 변경 — 베이 삭제 없이 지정/해제 가능.
  //   빈값 = 단독, 짝수 = 페어 짝꿍. (홀수 베이 입력 → 짝수 짝꿍 지정이 일반 케이스)
  const updatePairEven = (bay, raw) => {
    const v = String(raw || '').trim();
    if (v === '') {   // 페어 해제 → 단독
      updateBay(bay, 'pairEven', null);
      return;
    }
    const num = parseInt(v, 10);
    if (!Number.isFinite(num) || num < 1 || num > 99) {
      alert('페어 짝수는 1~99 사이여야 합니다 (비우면 단독)');
      return;
    }
    if (num % 2 !== 0) {
      alert('페어 짝꿍은 짝수여야 합니다 (예: 02, 04). 홀수 베이에 짝수 짝꿍을 지정하세요.');
      return;
    }
    updateBay(bay, 'pairEven', String(num).padStart(2, '0'));
  };

  const updateCells = (bay, kind, idx, value) => {
    setMatrix(m => {
      const cp = { ...m, byBay: { ...m.byBay } };
      const entry = { ...cp.byBay[bay] };
      const key = kind === 'deck' ? 'deckCells' : 'holdCells';
      entry[key] = [...(entry[key] || [])];
      entry[key][idx] = parseInt(value) || 0;
      cp.byBay[bay] = entry;
      return cp;
    });
  };

  // M6.94.0: padding/alignment 업데이트
  const updateAlignPad = (bay, field, value) => {
    setMatrix(m => {
      const cp = { ...m, byBay: { ...m.byBay } };
      const entry = { ...cp.byBay[bay] };
      entry[field] = value;
      cp.byBay[bay] = entry;
      return cp;
    });
  };

  // M6.94.0: 베이 구조 복사 (한 베이 → 선택한 여러 베이)
  //   소스 베이의 deckTiers/holdTiers/deckCells/holdCells/rowCount/hasZero/padding/align 복사.
  //   pairEven은 복사 안 함 (각 베이 고유). bay/bayNum도 안 바뀜.
  const copyBayStructure = (sourceBay, targetBays) => {
    if (!matrix?.byBay[sourceBay]) return;
    const src = matrix.byBay[sourceBay];
    const copyFields = [
      'rowCount', 'hasZero', 'deckHasZero', 'holdHasZero',
      'deckTiers', 'holdTiers', 'deckCells', 'holdCells',
      'deckAlign', 'deckPadLeft', 'deckPadRight',
      'holdAlign', 'holdPadLeft', 'holdPadRight',
    ];
    setMatrix(m => {
      const cp = { ...m, byBay: { ...m.byBay } };
      for (const tgt of targetBays) {
        if (tgt === sourceBay) continue;
        if (!cp.byBay[tgt]) continue;
        const entry = { ...cp.byBay[tgt] };
        for (const f of copyFields) {
          if (Array.isArray(src[f])) entry[f] = [...src[f]];
          else entry[f] = src[f];
        }
        cp.byBay[tgt] = entry;
      }
      return cp;
    });
  };

  // V7.94-25: 해치커버 수 일괄 적용 — 베이마다 select를 일일이 만지던 것을 한 번에.
  //   mode 'auto'   → hatchCount 미명시(null). 저장 시 홀드 유무로 자동(홀드 1 / 데크 0). 해치 자동 선박용.
  //   mode 'hold2'  → 홀드 있는 베이 = 2(기본값), 홀드 없는 데크전용 = 0. (일반 케이스: 1번 베이만 이후 예외 지정)
  //   firstBay      → 가장 앞 베이만 그 값(2 또는 3)으로. 보통 1번 베이만 다름.
  const hasHold = (en) => Array.isArray(en?.holdTiers) && en.holdTiers.length > 0;
  const applyHatchBulk = (mode) => {
    setMatrix(m => {
      const cp = { ...m, byBay: { ...m.byBay } };
      for (const bay of Object.keys(cp.byBay)) {
        const entry = { ...cp.byBay[bay] };
        if (mode === 'auto') entry.hatchCount = null;        // 자동(저장 시 홀드 유무로 결정)
        else if (mode === 'hold2') entry.hatchCount = hasHold(entry) ? 2 : 0;
        cp.byBay[bay] = entry;
      }
      return cp;
    });
  };
  const applyHatchFirstBay = (value) => {
    const first = Object.keys(matrix.byBay).sort()[0];
    if (!first) return;
    updateBay(first, 'hatchCount', value);
  };

  // TallyOne 1.28: 해치커버는 **해치(3베이 묶음)에 1벌**이다 — 베이마다 묻지 않는다.
  //   검수사 지적: "17 18 19면 어디에 입력을 해야 하나요?" → 답은 '해치 줄에 한 번'.
  //   묶음 규칙: 40ft(짝수) 베이 e 에 대해 [e-1, e, e+1] 이 한 해치. 짝 없는 홀수 베이는 단독 해치.
  //   (KBTR·MCSN .def 의 해치번호와 전 베이 일치 확인 2026-08-08)
  const hatchGroups = useMemo(() => {
    const keyOf = {};
    for (const k of Object.keys(matrix?.byBay || {})) {
      const n = parseInt(k, 10);
      if (Number.isFinite(n)) keyOf[n] = k;
    }
    const nums = Object.keys(keyOf).map(Number).sort((a, b) => a - b);
    const used = new Set(); const out = [];
    for (const n of nums) {
      if (n % 2 !== 0 || used.has(n)) continue;
      const g = [n - 1, n, n + 1].filter(v => keyOf[v] != null && !used.has(v));
      g.forEach(v => used.add(v));
      if (g.length) out.push(g);
    }
    for (const n of nums) if (!used.has(n)) { used.add(n); out.push([n]); }
    out.sort((a, b) => a[0] - b[0]);
    return out.map((g, i) => ({ no: i + 1, nums: g, keys: g.map(v => keyOf[v]),
                                label: g.map(v => String(v).padStart(2, '0')).join('·') }));
  }, [matrix]);

  const groupCovers = (g) => {
    for (const k of g.keys) { const e = matrix?.byBay?.[k]; if (typeof e?.hatchCount === 'number') return e.hatchCount; }
    return null;
  };
  const setGroupCovers = (g, v) => {
    setMatrix(m => {
      const cp = { ...m, byBay: { ...m.byBay } };
      g.keys.forEach(k => {
        if (!cp.byBay[k]) return;
        const e = cp.byBay[k];
        // 2.99: 장수를 경계(폭)와 다르게 바꾸면 경계는 지운다 — 장수 2인데 경계 3장이면 판정이 갈린다(hatchCount·hatchRows 두 벌 금지).
        if (Array.isArray(e.hatchRows) && e.hatchRows.length && e.hatchRows.length !== v) {
          const { hatchRows, hatchSpans, ...rest } = e; cp.byBay[k] = { ...rest, hatchCount: v };
        } else cp.byBay[k] = { ...e, hatchCount: v };
      });
      return cp;
    });
  };
  /* 2.99 (검수사 확정 2026-09-02 — «홀드10 3 4 3 · 홀드 7 3.5 3.5 이런식으로 넣을수 있게») — 해치 줄 «커버 폭».
     표시는 그 해치 첫 베이(짝수 우선)의 경계에서 나오고, 입력은 해치 3베이 전부에 각자 축으로 저장한다.
     오류는 그 자리에서 붉게 — 조용히 맞추지 않는다. */
  const [spanDraft, setSpanDraft] = useState({});
  const [spanErr, setSpanErr] = useState({});
  const groupEntries = (g) => g.keys.map(k => [k, matrix?.byBay?.[k]]).filter(([, e]) => e);
  const groupSpans = (g) => {
    const es = groupEntries(g).map(([, e]) => e);
    const ev = es.find(e => parseInt(e.bayNum, 10) % 2 === 0) || es[0];
    return ev && Array.isArray(ev.hatchRows) && ev.hatchRows.length ? hatchRowsToSpans(ev.hatchRows) : '';
  };
  const groupAxis = (g) => {
    const es = groupEntries(g).map(([, e]) => e);
    const ev = es.find(e => parseInt(e.bayNum, 10) % 2 === 0) || es[0];
    return ev ? (ev.rowCount || 0) : 0;
  };
  const applyGroupSpans = (g, text) => {
    const t = String(text || '').trim();
    const next = {}; let err = null;
    for (const [k, e] of groupEntries(g)) {
      if (!t) { next[k] = null; continue; }
      const r = hatchSpansToRows(t, e.rowCount, !!(e.holdHasZero != null ? e.holdHasZero : e.hasZero));
      if (r.err) { err = `베이 ${parseInt(k, 10)}: ${r.err}`; break; }
      next[k] = r.rows;
    }
    if (err) { setSpanErr(s => ({ ...s, [g.no]: err })); return; }
    setSpanErr(s => ({ ...s, [g.no]: null }));
    setMatrix(m => {
      const cp = { ...m, byBay: { ...m.byBay } };
      for (const [k, rows] of Object.entries(next)) {
        const e = cp.byBay[k]; if (!e) continue;
        if (!rows) { const { hatchRows, hatchSpans, ...rest } = e; cp.byBay[k] = rest; }
        else cp.byBay[k] = { ...e, hatchRows: rows, hatchSpans: t, hatchCount: rows.length };
      }
      return cp;
    });
  };
  // TallyOne 1.28-03: 배지 판정은 **하드코딩 사전만** 보면 안 된다.
  //   종전 `hasHatchCovers(code)` 는 src/data/hatchCovers.js(.def 105척)만 뒤졌다. 그래서 검수사가
  //   매트릭스 빌더로 **직접 저장해 둔 해치커버**가 화면에 그대로 떠 있는데도 "사전에 없는 선박입니다"
  //   주황 배지가 붙었다 — "저장했는데 없다고 한다"(검수사 신고 2026-08-08).
  //   값이 실제로 채워져 있으면 그것이 곧 "사전에 있다"이다.
  const coversDictKnown = hasHatchCovers(shipMeta?.code) || hatchGroups.some(g => groupCovers(g) != null);

  // 사전에 있는 선박이면 통과 — 자동으로 채운다. 없으면 비워 두고 아래에서 입력받는다.
  //   이미 값이 있는 베이는 건드리지 않는다(검수사가 손으로 고친 값 보호).
  useEffect(() => {
    if (!shipMeta?.code || !hatchGroups.length) return;
    setMatrix(m => {
      if (!m?.byBay) return m;
      const cp = { ...m, byBay: { ...m.byBay } }; let hit = false;
      hatchGroups.forEach(g => {
        const v = lookupHatchCovers(shipMeta.code, g.no, g.nums.map(n => String(n).padStart(2, '0')));
        if (v == null) return;
        g.keys.forEach(k => {
          const e = cp.byBay[k];
          if (e && typeof e.hatchCount !== 'number') { cp.byBay[k] = { ...e, hatchCount: v }; hit = true; }
        });
      });
      return hit ? cp : m;
    });
  }, [shipMeta?.code, hatchGroups.length]);   // eslint-disable-line react-hooks/exhaustive-deps

  // M6.94.0: 선택한 베이 (우측 시뮬에 표시)
  const [selectedBay, setSelectedBay] = useState(null);
  // M6.94.0: 베이 복사 모달 상태
  const [copyMode, setCopyMode] = useState(null); // null | { sourceBay, selectedTargets: Set }

  const handleSave = () => {
    if (!canEdit) {
      alert('매트릭스 저장 권한이 없습니다. 권한자에게 문의하세요.');
      return;
    }
    if (!shipMeta.code) {
      // 1.58-01: 약자를 앱이 지어내지 않는다(호출부호·선박명 폴백 폐기) — 여기서 사람에게 받는다.
      alert('선박 약자를 넣어 주세요.\n\n현장에서 부르는 약자 그대로 넣습니다 (예: YKTD · DXQD · XTPG).\n호출부호(V7A4986)나 선박명(YOKOHAMA TRADER)을 넣으면 사전이 갈라집니다.');
      return;
    }
    // M6.94.5: callsign을 인자로 직접 전달 (이전엔 사후 보강 → 단일 책임 어김)
    const entry = matrixToBayDictEntry(
      matrix,
      shipMeta.code,
      shipMeta.name,
      shipMeta.imo,
      shipMeta.callsign || '',
      shipMeta.carrier || ''      // 1.61: 선사
    );
    // M6.94.20: user 소스 + 편집자 + 시각 마킹 (Firebase 보호/충돌 판정 기준)
    const stamp = Date.now();
    entry.source = 'user';
    entry._userOwned = true;
    entry.editorName = currentInspector;
    entry.updatedAt = stamp;
    // ★★★ TallyOne 1.59: **보정중을 벗어나는 길을 만든다.**
    //   검수사 지적 2026-08-13: *"KBTR·MCSC·NSFR·SWAT·SWSP 보정중으로 표시 되어 있나요?
    //     **다 수정한줄 알았는데**"*
    //   실측 — `provisional` 을 **끄는 코드가 저장소 전체에 0건**이었다. 복제로 만들면 `:361` 에서
    //   켜지고, 복원할 때 `:214` 로 되살아나고, 저장할 때 여기서 다시 찍혔다. 영원한 순환이다.
    //   게다가 Firebase 병합은 `{...existing, ...entry}` 라 새 저장에 그 키가 없으면 옛 true 가 남는다.
    //   → 저장할 때 **확정할지 묻고**, 답을 항상 명시적으로(true/false) 기록한다.
    //   확정 = 이후 `.def`·CASP PDF·ASC·자동경로가 못 고친다(검수사 확정 규칙).
    let _provisional = matrix.provisional === true;
    if (_provisional) {
      _provisional = !window.confirm(
        `${shipMeta.code} 베이매트릭스를 **확정**할까요?\n\n` +
        `확정하면 이후 .def·도면 PDF·ASC 가 이 매트릭스를 고칠 수 없습니다.\n` +
        `(매트릭스에서 직접 고쳐 다시 저장하는 것은 계속 됩니다.)\n\n` +
        `확인 = 확정 · 취소 = 보정중으로 계속`);
    }
    entry.provisional = _provisional;                      // 1.59: 항상 명시 — 빠뜨리면 옛 값이 남는다
    if (entry.bayDef) entry.bayDef.provisional = _provisional;
    if (entry.bayDef) {
      entry.bayDef.source = 'user';
      entry.bayDef._userOwned = true;
    }
    const ok = addToUserBayDict(entry);
    if (ok) {
      setSavingMsg(`✅ ${shipMeta.code} (${shipMeta.name}) 베이사전 저장 완료 — ${entry.bayDef.recordCount}개 베이${_provisional ? ' · 🛠 보정중(계속 수정 가능)' : ' · 🔒 확정 — 이제 .def·PDF 가 못 고칩니다'}`);
      setDone(true);
      // 1.59: 확정본이면 그 자리에서 잠근다(모달을 닫지 않고 .def 를 올리는 경로 방어).
      setMatrix(m => ({ ...m, provisional: _provisional, _confirmed: !_provisional }));
      // 1.58: 보관소가 정본이다 — 여기 실패하면 **저장이 안 된 것**이다(화면도 옛것을 그린다).
      //   종전 문구 "이 기기에는 저장됨"은 로컬이 정본이던 시절 이야기라 이제 거짓이 된다.
      fbSaveShipBayDict(entry.code, {
        code: entry.code,
        name: entry.name,
        callsign: entry.callsign || '',
        imo: entry.imo || '',
        carrier: entry.carrier || '',   // 1.61: 선사도 보관소에 남긴다
        source: 'user',
        _userOwned: true,
        provisional: _provisional,        // 1.59: 항상 명시 — 없으면 Firebase merged 가 옛 true 를 남긴다
        bayDef: entry.bayDef,
        editorName: currentInspector,
        updatedAt: stamp,
        _inspector: currentInspector,
      }).then(r => {
        if (r) logWork(`${entry.code} 베이 고침`, { voyageKey: '' });
        if (r) setSavingMsg(s => s + ' · ☁ 보관소에 저장됨 (폰·엣지·다른 기기에서도 같이 보입니다)');
        else fbIsTrashedShipBayDict(entry.code).then(t => setSavingMsg(s => s + (t   // 3.8-01 감사: 원인이 휴지통인데 «인터넷 확인»이라고 거짓말하던 것
          ? ` · ⛔ ${entry.code} 는 휴지통에 있는 배라 보관소에 올리지 않았습니다 — 되살리려면 개발자에게 말씀하세요(휴지통에서 꺼내야 저장됩니다).`
          : ' · ⛔ 보관소 저장 실패 — 화면에는 반영되지 않습니다. 인터넷을 확인하고 다시 저장하세요.')));
        // ★ TallyOne 1.66-01: **약자를 바꿔 저장하면 옛 키를 지운다 — 저장은 「새로 만들기」가 아니라 「옮기기」다.**
        //   검수사 지적 2026-08-13 — *"3E34 = CNFM. CNFM 을 수정해서 만들었는데 3E34 가 없어지지 않는 이유는?"*
        //   종전엔 새 코드로 저장만 하고 옛 키를 그대로 뒀다. 그래서 한 배가 두 키로 갈라졌다
        //   — 아침에 정리한 108키가 불어난 것과 같은 뿌리다. 검수사 확정: **자동으로 지운다.**
        //   ⚠ 저장이 성공했을 때만 지운다. 실패했는데 옛 것을 지우면 둘 다 잃는다.
        const _oldCode = String(autoMeta?.code || '').toUpperCase().replace(/\s+/g, '');
        if (r && _oldCode && _oldCode !== entry.code) {
          fbDeleteShipBayDict(_oldCode)
            .then(() => setSavingMsg(s => s + ` · 🧹 옛 약자 ${_oldCode} 정리됨 (${_oldCode} → ${entry.code} 로 옮김)`))
            .catch((e) => {
              console.error('[매트릭스 빌더] 옛 키 정리 실패', e);
              setSavingMsg(s => s + ` · ⚠ 옛 약자 ${_oldCode} 가 남아 있습니다 — 목록에서 열어 [🗑 사전 삭제] 해 주세요.`);
            });
        }
      }).catch((e) => {
        console.error('[매트릭스 빌더] 보관소 저장 실패', e);
        setSavingMsg(s => s + ' · ⛔ 보관소 저장 실패 — 화면에는 반영되지 않습니다. 인터넷을 확인하고 다시 저장하세요.');
      });
      if (onSaved) onSaved(entry);
    } else {
      alert('저장 실패 — localStorage 용량 확인 필요');
    }
  };

  // V7.31: 이 선박 사전 삭제 (localStorage + Firebase 양쪽). 잘못 등록된 사전을 지우고 다시 등록할 때 사용.
  const handleDelete = async () => {
    if (!canEdit) {
      alert('삭제 권한이 없습니다. 권한자에게 문의하세요.');
      return;
    }
    const code = shipMeta.code;
    if (!code) {
      alert('삭제할 선박 코드가 없습니다.');
      return;
    }
    if (!confirm(`"${code}" (${shipMeta.name || '이름없음'}) 베이사전을 완전히 삭제할까요?\n\n이 기기와 Firebase(모든 기기)에서 지워집니다. 되돌릴 수 없습니다.`)) return;
    // localStorage에서 이 선박의 모든 키 삭제 (code 일치 또는 키 자체가 code)
    const dict = loadUserBayDict() || {};
    const codeU = String(code).toUpperCase();
    let localCount = 0;
    for (const k of Object.keys(dict)) {
      const e = dict[k];
      const ec = String(e?.code || '').toUpperCase();
      if (k.toUpperCase() === codeU || ec === codeU) {
        if (removeFromUserBayDict(k)) localCount++;
      }
    }
    let fbOk = false;
    try { fbOk = await fbDeleteShipBayDict(code); if (fbOk) logWork(`${code} 베이사전 지움`, { voyageKey: '' }); } catch (e) { console.error(e); }
    setSavingMsg(`🗑 ${code} 삭제 완료 — 이 기기 ${localCount}건${fbOk ? ' · ☁ Firebase에서도 삭제' : ' · ⚠ Firebase 삭제 실패'}. 새로 등록하려면 EDI/PDF를 다시 올리세요.`);
    setDone(true);
    if (onSaved) onSaved(null);
  };

  // M6.94.22: 일괄 동기화 — 이 기기 localStorage의 user 매트릭스 전부를 Firebase로 업로드.
  //   동기화 기능(M6.94.20) 이전에 만든 기존 매트릭스를 폰에서도 보이게 하기 위함.
  //   권한자만 실행 가능. bayDef 있는 것만 대상(빈 껍데기 제외).
  const handleBulkSync = async () => {
    if (!canEdit) {
      setBulkSyncMsg('권한이 없습니다.');
      return;
    }
    const dict = loadUserBayDict() || {};
    const stamp = Date.now();
    const payload = {};
    let skipped = 0;
    // ★ TallyOne 1.58-02: **자동본에 user 표식을 찍지 않는다** (검수사 증언 2026-08-13).
    //   검수사 원문: *"베이메트릭스가 우선임을 알렸음에도 불구하고 베이구조 문제만 발생되면
    //     클로드는 **구버전인 베이사전으로 베이메트릭스를 수정**해왔었습니다. 그게 오염의 원인입니다.
    //     그때도 베이메트릭스 하나가 정본이라고 했고 **수정불가**라고 했었음."*
    //
    //   종전 코드가 정확히 그 반대였다 — 로컬 사전 **전량**에 `source:'user'`·`_userOwned:true` 를
    //   덧씌워 올렸다. ASC·STOWAGE·`.def` 자동본이 전부 정본으로 위장하니
    //   `firebase.js:2426` 의 보호 분기(`existingIsUser && !entryIsUser`)가 **아예 진입하지 않았고**,
    //   자동본에는 `updatedAt` 이 없어 `Date.now()` 가 찍혀 타임스탬프 방어도 무조건 통과했다.
    //   → 검수사가 이 버튼을 한 번 누르면 자동본이 보관소 정본을 갈아엎었다. 2026-08-11 92건이 이것이다.
    //
    //   1.58-02: **user 매트릭스만 올린다.** 자동본은 표식을 위조하지 않고 아예 제외한다.
    //   (보관소에 없는 것을 올리는 일은 App.jsx 가 앱 시작 때 이미 한다 — 이 버튼은 보조다.)
    let autoSkipped = 0;
    for (const code of Object.keys(dict)) {
      const e = dict[code];
      if (!e || !e.bayDef) { skipped++; continue; }  // 빈 껍데기 제외
      const isUser = e.bayDef?.source === 'user' || e.bayDef?._userOwned === true
        || e.source === 'user' || e._userOwned === true;
      if (!isUser) { autoSkipped++; continue; }      // 1.58-02: 자동본(.def·ASC·PDF)은 올리지 않는다
      payload[code] = {
        code: e.code || code,
        name: e.name || '',
        callsign: e.callsign || '',
        imo: e.imo || '',
        source: 'user',
        _userOwned: true,
        bayDef: e.bayDef,                            // 1.58-02: 표식 덧씌우기 제거 — 원본 그대로
        editorName: currentInspector,
        // 기존 updatedAt 보존(있으면) → 다기기 충돌 시 최신 판정 정확.
        updatedAt: Number(e.updatedAt) || stamp,
        _inspector: currentInspector,
      };
    }
    const total = Object.keys(payload).length;
    if (total === 0) {
      setBulkSyncMsg(`동기화할 매트릭스가 없습니다${skipped ? ` (빈 항목 ${skipped}개 제외)` : ''}${autoSkipped ? ` (자동 생성본 ${autoSkipped}개 제외 — 정본이 아닙니다)` : ''}.`);
      return;
    }
    if (!confirm(`이 기기의 매트릭스 ${total}개를 전체 동기화할까요?\n(다른 기기에서도 보이게 됩니다)`)) return;
    setBulkSyncing(true);
    setBulkSyncMsg(`동기화 중... (0/${total})`);
    try {
      const res = await fbBatchSaveShipBayDict(payload);
      logWork('베이사전 한꺼번에 올리기', { voyageKey: '' });
      setBulkSyncMsg(
        `✅ 동기화 완료 — 성공 ${res.saved}개${res.failed ? `, 실패 ${res.failed}개` : ''}` +
        `${res.trashed ? ` (휴지통에 있는 배 ${res.trashed}척은 되살리지 않았습니다)` : ''}` +   // 3.8-01
        `${skipped ? ` (빈 항목 ${skipped}개 제외)` : ''}${autoSkipped ? ` (자동 생성본 ${autoSkipped}개 제외)` : ''}. 폰에서 새로고침하면 보입니다.`
      );
    } catch (err) {
      console.error('[handleBulkSync] 실패', err);
      setBulkSyncMsg('⚠ 동기화 실패 — 네트워크를 확인하세요.');
    } finally {
      setBulkSyncing(false);
    }
  };

  // M6.94.20: 권한자 추가
  const handleAddEditor = async () => {
    const name = String(editorInput || '').trim();
    if (!name) return;
    if (!Array.isArray(editors)) return;
    if (editors.includes(name)) {
      setEditorMsg(`이미 명단에 있습니다: ${name}`);
      return;
    }
    setEditorMsg('저장 중...');
    const res = await fbSetMatrixEditors(currentInspector, [...editors, name]);
    if (res.ok) {
      setEditorInput('');
      setEditorMsg(`✅ 추가됨: ${name}`);
    } else if (res.reason === 'not_authorized') {
      setEditorMsg('권한이 없어 명단을 수정할 수 없습니다.');
    } else {
      setEditorMsg('저장 실패 — 네트워크를 확인하세요.');
    }
  };

  // M6.94.20: 권한자 삭제
  const handleRemoveEditor = async (name) => {
    if (!Array.isArray(editors)) return;
    if (editors.length <= 1) {
      setEditorMsg('마지막 권한자는 삭제할 수 없습니다.');
      return;
    }
    if (!confirm(`권한자에서 "${name}"을(를) 삭제할까요?`)) return;
    setEditorMsg('저장 중...');
    const res = await fbSetMatrixEditors(
      currentInspector,
      editors.filter(e => e !== name)
    );
    if (res.ok) {
      setEditorMsg(`삭제됨: ${name}`);
    } else if (res.reason === 'not_authorized') {
      setEditorMsg('권한이 없어 명단을 수정할 수 없습니다.');
    } else {
      setEditorMsg('저장 실패 — 네트워크를 확인하세요.');
    }
  };

  if (!matrix) {
    return (
      <div className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center">
        <div className="bg-ink-900 p-6 rounded-pill text-white">
          <div>매트릭스 분석 중...</div>
        </div>
      </div>
    );
  }

  const summary = summarizeMatrix(matrix);
  const bayList = Object.keys(matrix.byBay).sort();

  return (
    <div className="fixed inset-0 z-[100] bg-black/70 flex items-start justify-center overflow-auto py-8">
      <div className="bg-ink-900 rounded-pill text-white w-full max-w-7xl mx-2 flex flex-col" style={{ maxHeight: '95vh' }}>
        {/* 헤더 */}
        <div className="p-4 border-b border-line-faint flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold">🚢 신규 선박 베이 매트릭스 빌더{matrix?.provisional && <span className="ml-2 text-xs px-2 py-0.5 bg-sky-600 rounded align-middle">🛠 보정중</span>}</h2>
            <div className="text-xs text-dim-400 mt-1">
              현재 항차의 EDI에서 선박 정보 자동 추출 + 베이 구조 분석
            </div>
          </div>
          <button onClick={onClose} className="text-dim-400 hover:text-white text-2xl px-2">×</button>
        </div>

        {/* 본문 */}
        <div className="flex-1 overflow-auto p-4">
          {/* === 자동 추출 선박 정보 (전체 폭) === */}
          <div className="bg-gradient-to-br from-blue-900/40 to-cyan-900/40 border border-blue-700/50 p-4 rounded mb-4">
            <div className="flex justify-between items-start mb-2">
              <div className="text-xs text-blue-300 font-bold">📡 EDI 자동 추출 선박 정보 (수정 가능)</div>
              <button
                onClick={() => setEditMeta(!editMeta)}
                className="text-xs px-2 py-0.5 bg-blue-700/50 hover:bg-blue-600 rounded"
              >
                {editMeta ? '✓ 적용' : '✏ 수정'}
              </button>
            </div>
            {!editMeta ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div>
                  <div className="text-2xs text-blue-300/70">선박명</div>
                  <div className="font-bold text-base">{shipMeta.name || <span className="text-dim-500">미상</span>}</div>
                </div>
                <div>
                  <div className="text-2xs text-blue-300/70">콜사인 (호출부호)</div>
                  <div className="font-mono font-bold">{shipMeta.callsign || <span className="text-dim-500">미상</span>}</div>
                </div>
                <div>
                  <div className="text-2xs text-blue-300/70">IMO</div>
                  <div className="font-mono">{shipMeta.imo || <span className="text-dim-500">미상</span>}</div>
                </div>
                <div>
                  <div className="text-2xs text-blue-300/70">선박 약자 (자동 추론)</div>
                  <div className="font-mono font-bold text-emerald-300">{shipMeta.code || <span className="text-red-400">없음 — 입력 필요</span>}</div>
                </div>
                <div>
                  <div className="text-2xs text-blue-300/70">선사</div>
                  <div className="font-mono font-bold text-sky-300">{shipMeta.carrier || <span className="text-dim-500">미상</span>}</div>
                </div>
                <div className="col-span-2">
                  <div className="text-2xs text-blue-300/70">항차</div>
                  <div className="font-mono text-xs">{shipMeta.voy || <span className="text-dim-500">—</span>}</div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <label>
                  <div className="text-2xs text-blue-300/70">선사 (예: SKR · MAE · DJS)</div>
                  <input value={shipMeta.carrier || ''} onChange={e => setShipMeta(m => ({ ...m, carrier: toEngU(e.target.value) }))} {...ENG_INPUT_PROPS}
                    className="w-full bg-ink-850 border border-line-strong rounded px-2 py-1 font-mono" />
                </label>
                <label>
                  <div className="text-2xs text-blue-300/70">선박명</div>
                  <input value={shipMeta.name || ''} onChange={e => setShipMeta(m => ({ ...m, name: toEngU(e.target.value) }))} {...ENG_INPUT_PROPS}
                         className="w-full mt-1 px-2 py-1 bg-ink-750 rounded" />
                </label>
                <label>
                  <div className="text-2xs text-blue-300/70">콜사인</div>
                  <input value={shipMeta.callsign || ''} onChange={e => setShipMeta(m => ({ ...m, callsign: toEngU(e.target.value) }))} {...ENG_INPUT_PROPS}
                         className="w-full mt-1 px-2 py-1 bg-ink-750 rounded font-mono" />
                </label>
                <label>
                  <div className="text-2xs text-blue-300/70">IMO</div>
                  <input value={shipMeta.imo || ''} onChange={e => setShipMeta(m => ({ ...m, imo: e.target.value }))} {...NUM_INPUT_PROPS}
                         className="w-full mt-1 px-2 py-1 bg-ink-750 rounded font-mono" />
                </label>
                <label>
                  <div className="text-2xs text-blue-300/70">선박 약자 *</div>
                  <input value={shipMeta.code || ''} onChange={e => setShipMeta(m => ({ ...m, code: toEngU(e.target.value) }))} {...ENG_INPUT_PROPS}
                         className="w-full mt-1 px-2 py-1 bg-ink-750 rounded font-mono font-bold" />
                </label>
              </div>
            )}
          </div>

          {/* === 베이 분석 상태 카드 === */}
          <div className="bg-ink-850 p-3 rounded mb-4">
            <div className="text-xs text-dim-400 font-bold mb-2">📊 베이 구조 분석 결과</div>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-2 text-center text-sm">
              <div className="bg-ink-900 rounded p-2">
                <div className="text-2xl font-bold text-emerald-400">{summary.totalBays}</div>
                <div className="text-2xs text-dim-400">총 베이</div>
              </div>
              <div className="bg-ink-900 rounded p-2">
                <div className="text-2xl font-bold text-blue-400">{summary.pairCount}</div>
                <div className="text-2xs text-dim-400">페어</div>
              </div>
              <div className="bg-ink-900 rounded p-2">
                <div className="text-2xl font-bold text-purple-400">{summary.singleCount}</div>
                <div className="text-2xs text-dim-400">단독</div>
              </div>
              <div className="bg-ink-900 rounded p-2">
                <div className="text-2xl font-bold text-cyan-400">{summary.hasHoldCount}</div>
                <div className="text-2xs text-dim-400">Hold 있음</div>
              </div>
              <div className="bg-ink-900 rounded p-2">
                <div className="text-2xl font-bold text-yellow-400">{summary.deckOnlyCount}</div>
                <div className="text-2xs text-dim-400">Deck only</div>
              </div>
              <div className="bg-ink-900 rounded p-2">
                <div className={`text-2xl font-bold ${summary.needReviewCount > 0 ? 'text-amber-400' : 'text-dim-500'}`}>
                  {summary.needReviewCount}
                </div>
                <div className="text-2xs text-dim-400">검토 필요</div>
              </div>
            </div>
            {summary.estimatedCount > 0 && (
              <div className="text-xxs text-dim-400 mt-2">
                ⚠ 추정 베이 {summary.estimatedCount}개 (EDI/PDF 발견 안 됨, 1~max 자동 채움). [×]로 삭제하거나 수정.
              </div>
            )}
            <div className="text-xxs text-dim-500 mt-2">
              출처: EDI ({matrix._empty ? '없음' : '✓'}) · 베이사전 ({matrix.bayDictUsed ? '✓ 매칭' : '없음'}) · .def ({matrix.defUsed ? '✓ 자동' : '미사용'}) · PDF ({matrix.pdfUsed ? '✓ 보강' : '미사용'})
              {matrix.bayDictMeta?.name && <span className="ml-2 text-cyan-400">(사전: {matrix.bayDictMeta.name})</span>}
              {matrix.bayDictRejected && (
                <span className="ml-2 text-amber-400 font-bold">
                  ⚠ 사전 미적용: {matrix.bayDictRejected.name?.split('\n').pop()} — {matrix.bayDictRejected.reason}
                </span>
              )}
            </div>
          </div>

          {/* === PDF 업로드 (옵션 보강) === */}
          <div className="bg-ink-850 p-3 rounded mb-4 flex justify-between items-center">
            <div className="text-xs text-dim-400">
              {matrix.fromSaved && (
                <span className="text-emerald-400">✓ 저장된 매트릭스 복원됨{matrix.savedAt && ` (${new Date(matrix.savedAt).toLocaleString('ko-KR')})`}</span>
              )}
              {!matrix.fromSaved && summary.needReviewCount > 0 && (
                <span className="text-amber-400">⚠ {summary.needReviewCount}개 베이 검토 필요. PDF 있으면 업로드해서 보강.</span>
              )}
              {!matrix.fromSaved && summary.needReviewCount === 0 && (
                <span>모든 베이 분석 완료. 필요 시 PDF로 추가 보강 가능.</span>
              )}
            </div>
            <div className="flex gap-2 items-center flex-wrap">
              {/* V7.99: 기존 선박 복제 — 같은 베이 구조(자매선) 골라 매트릭스 복제 */}
              <button onClick={openClone}
                      className="px-3 py-1.5 bg-violet-600 hover:bg-violet-500 rounded text-sm">
                🔁 기존 선박 복제
              </button>
              <input ref={defInputRef} type="file" accept=".def,.DEF" hidden
                     onChange={e => { handleDefUpload(e.target.files?.[0]); e.target.value = ''; }} />
              <button onClick={() => defInputRef.current?.click()}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 rounded text-sm">
                🚢 .def 업로드 (자동 생성)
              </button>
              {defStatus === 'parsing' && <span className="text-xs text-dim-400">.def 디코딩 중...</span>}
              {defStatus === 'done' && matrix.defStats && (
                <span className="text-xs text-emerald-400">
                  ✓ .def {matrix.defStats.format} — 신규 {matrix.defStats.added} / 보강 {matrix.defStats.augmented}
                  {matrix.defStats.unparsed > 0 && <span className="text-amber-400"> · 미확정 {matrix.defStats.unparsed}베이(검토 필요)</span>}
                </span>
              )}
              {defStatus === 'error' && <span className="text-xs text-red-400">{defError}</span>}
              <input ref={fileInputRef} type="file" accept=".pdf" hidden
                     onChange={e => handlePdfUpload(e.target.files?.[0])} />
              <button onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 rounded text-sm">
                📄 PDF 업로드 (선택)
              </button>
              {pdfStatus === 'parsing' && <span className="text-xs text-dim-400">파싱 중...</span>}
              {pdfStatus === 'done' && matrix.pdfStats && (
                <span className="text-xs text-emerald-400">
                  ✓ 신규 {matrix.pdfStats.added} / 보강 {matrix.pdfStats.augmented} (PDF {matrix.pdfStats.totalPdfBays}베이)
                </span>
              )}
              {pdfStatus === 'error' && <span className="text-xs text-red-400">{pdfError}</span>}
            </div>
          </div>

          {/* V7.99: 기존 선박 복제 선택 패널 (구조 자동 추천) */}
          {cloneOpen && (
            <div className="bg-ink-850 p-3 rounded mb-4 border border-violet-500/40">
              <div className="flex items-center justify-between mb-2">
                <div className="text-xs text-violet-300 font-bold">🔁 복제할 선박 선택 — 현재 베이 구조와 가까운 순으로 추천</div>
                <button onClick={() => setCloneOpen(false)} className="text-xs text-dim-400 hover:text-dim-200">닫기 ✕</button>
              </div>
              {cloneList.length === 0 ? (
                <div className="text-xs text-dim-500">등록된 베이사전 선박이 없습니다.</div>
              ) : (
                <>
                  {/* 상위 추천 3척 — 수용률%(있으면) 우선, 없으면 구조 일치도% 버튼 */}
                  {(cloneList[0]?.fitPct != null || cloneList[0]?.score != null) && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-2">
                      {cloneList.slice(0, 3).map((s, i) => {
                        const hasFit = s.fitPct != null;
                        const fitPct = hasFit ? Math.round(s.fitPct * 100) : null;
                        const strPct = s.score != null ? Math.round(s.score * 100) : null;
                        const mainPct = hasFit ? fitPct : strPct;
                        const top = i === 0;
                        return (
                          <button key={s.code} onClick={() => handleCloneFrom(s.code)}
                                  className={`text-left px-3 py-2 rounded border ${top ? 'bg-violet-700/40 border-violet-400' : 'bg-ink-750/60 border-line-strong hover:border-violet-400'}`}>
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-bold">{top ? '⭐ ' : ''}{s.name || s.code}</span>
                              <span className={`text-xs font-mono ${mainPct >= 95 ? 'text-emerald-400' : mainPct >= 80 ? 'text-yellow-400' : 'text-dim-400'}`}>{mainPct}%</span>
                            </div>
                            <div className="text-2xs text-dim-400 mt-0.5">
                              {hasFit ? `EDI 수용 ${fitPct}% · 구조 ${strPct}%` : `구조 일치 ${strPct}%`} · {s.code} · {s.bayCount}베이
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {/* ★ TallyOne 1.61: **같은 선사 배를 맨 위로.** 검수사 확정 2026-08-13 —
                      *"같은 선사 배는 구조가 비슷하다"* 가 복제의 첫 단서다. 종전엔 이름순이라
                      같은 선사가 목록 곳곳에 흩어져 있어 눈으로 찾아야 했다. */}
                  <div className="text-2xs text-dim-500 mb-1">
                    전체 목록에서 선택{cloneList[0]?.fitPct != null ? ' (% = 이번 EDI 수용률)' : ''}
                    {shipMeta.carrier ? ` · 같은 선사(${shipMeta.carrier}) 먼저` : ''}:
                  </div>
                  <select defaultValue="" onChange={e => handleCloneFrom(e.target.value)}
                          className="w-full px-2 py-1.5 bg-ink-750 rounded text-sm font-mono">
                    <option value="" disabled>— 선박 선택 ({cloneList.length}척) —</option>
                    {(() => {
                      const my = String(shipMeta.carrier || '').toUpperCase();
                      const same = my ? cloneList.filter(s => String(s.carrier || '').toUpperCase() === my) : [];
                      const rest = my ? cloneList.filter(s => String(s.carrier || '').toUpperCase() !== my) : cloneList;
                      const opt = (s) => {
                        const p = s.fitPct != null ? s.fitPct : s.score;
                        return (
                          <option key={s.code} value={s.code}>
                            {p != null ? `[${Math.round(p * 100)}%] ` : ''}{(s.name || '(이름없음)')}{s.carrier ? ` · ${s.carrier}` : ''}{s.callsign ? ` · ${s.callsign}` : ''} · {s.code} · {s.bayCount}베이
                          </option>
                        );
                      };
                      return (
                        <>
                          {same.length > 0 && <optgroup label={`같은 선사 ${my} — 구조가 비슷합니다`}>{same.map(opt)}</optgroup>}
                          {rest.length > 0 && <optgroup label={same.length ? '그 밖의 선박' : '전체'}>{rest.map(opt)}</optgroup>}
                        </>
                      );
                    })()}
                  </select>
                </>
              )}
            </div>
          )}
          {matrix.clonedFrom && (
            <div className="bg-violet-900/30 border border-violet-500/30 px-3 py-2 rounded mb-4 text-xs text-violet-200">
              🔁 <span className="font-bold">{matrix.clonedFrom}</span> 의 베이 구조를 복제했습니다. 위에서 선박 정보(선박명·콜사인·선박 약자)를 신규 선박으로 입력 후 저장하세요.
            </div>
          )}
          {/* V7.99-3/4: 복제본 적합성 검증 — 4단계 결과 제시(수용률 + 중력 보정 + 적용/수정) */}
          {cloneFit && (
            <div className={`px-3 py-2 rounded mb-4 text-xs border ${cloneFit.pass ? 'bg-emerald-900/30 border-emerald-500/40 text-emerald-200' : 'bg-amber-900/25 border-amber-500/40 text-amber-100'}`}>
              {cloneFit.blockedTotal > 0 && (
                <div className="text-xxs text-sky-300 mb-1">
                  🛠 중력 보정: 사용불가 셀 {cloneFit.blockedTotal}곳을 비활성 처리했습니다(위는 찼는데 아래 빈 자리).
                </div>
              )}
              {cloneFit.pass ? (
                <span>✅ <span className="font-bold">완전 적합</span> — 이번 항차 컨테이너 {cloneFit.total}대가 모두 이 매트릭스에 들어갑니다. 이대로 저장하거나, 베이를 수정한 뒤 저장하세요.</span>
              ) : (
                <>
                  <div className="font-bold mb-1">
                    ⚠ 수용 {cloneFit.fit}/{cloneFit.total}대 — {cloneFit.miss}대가 자리 없음(아래 베이의 단을 보정하세요)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {cloneFit.missByBay.map((m, i) => (
                      <span key={i} className="px-1.5 py-0.5 bg-amber-800/40 rounded font-mono text-xxs">
                        B{m.bay} {m.tier}단({m.kind === 'deck' ? '데크' : '홀드'}) ×{m.count}
                      </span>
                    ))}
                  </div>
                  <div className="text-2xs text-amber-200/70 mt-1">해당 베이의 데크/홀드 Tier에 빠진 단을 추가하면 100% 수용됩니다. 진본 .def 구하기 전까지 이 방식으로 보정 반복.</div>
                </>
              )}
            </div>
          )}

          {/* === 베이별 검증 폼 — 좌우 분할: 좌측 편집 + 우측 베이플랜 시뮬 === */}
          {/* M6.94.4: 모바일 반응형 — 좁은 폭(폰)에서는 세로 분할 (좌측 편집 위, 우측 시뮬 아래).
              이전: flex gap-3 (무조건 가로) → 모바일에서 우측(420px 고정)이 화면 다 차지 → 좌측 안 보임. */}
          {!done && (
            <div className="flex flex-col lg:flex-row gap-3" style={{ minHeight: '60vh' }}>
              {/* === 좌측: 베이 편집 영역 === */}
              <div className="flex-1 space-y-2 overflow-y-auto" style={{ maxHeight: '70vh' }}>
              {/* 베이 추가 폼 */}
              <div className="bg-ink-900/60 border border-line-faint rounded p-3 flex items-center gap-2 flex-wrap">
                <span className="text-sm font-bold text-emerald-300">➕ 베이 추가</span>
                <input
                  type="number" placeholder="BAY 번호 (예: 1)"
                  value={addBayInput}
                  onChange={e => setAddBayInput(e.target.value)}
                  className="w-32 px-2 py-1 bg-ink-750 rounded text-sm"
                  min="1" max="999"
                />
                <input
                  type="number" placeholder="페어 짝수 (옵션, 예: 2)"
                  value={addPairInput}
                  onChange={e => setAddPairInput(e.target.value)}
                  className="w-40 px-2 py-1 bg-ink-750 rounded text-sm"
                  min="2" max="998" step="2"
                />
                <button
                  onClick={() => addBay(addBayInput, addPairInput)}
                  disabled={!addBayInput}
                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 rounded text-sm disabled:opacity-50"
                >
                  추가
                </button>
                <span className="text-2xs text-dim-500">
                  ※ 페어 비우면 단독, 채우면 페어 (홀수 → 짝수 짝꿍)
                </span>
              </div>

              {/* 누락 베이 자동 제안 */}
              {(() => {
                const missing = detectMissingBays(matrix);
                if (missing.length === 0) return null;
                return (
                  <div className="bg-amber-900/30 border border-amber-700/50 rounded p-3">
                    <div className="text-xs text-amber-300 font-bold mb-1">⚠ 누락 의심 베이 (베이 번호 패턴 기반)</div>
                    <div className="flex flex-wrap gap-1">
                      {missing.map(s => (
                        <button
                          key={s.bayNum}
                          onClick={() => addBay(s.bayNum, null)}
                          className="px-2 py-0.5 bg-amber-800/40 hover:bg-amber-700 rounded text-xs"
                          title={s.reason}
                        >
                          BAY {s.bayNum} +
                        </button>
                      ))}
                    </div>
                    <div className="text-2xs text-amber-400/70 mt-1">클릭하면 단독 베이로 추가됩니다. 페어가 필요하면 위 폼 사용.</div>
                  </div>
                );
              })()}

              {bayList.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 mb-2 px-2 py-1.5 bg-ink-900/60 border border-line-faint rounded text-xs">
                  <span className="text-dim-400">⚓ 해치 일괄:</span>
                  <button onClick={() => applyHatchBulk('hold2')}
                    className="px-2 py-0.5 bg-ink-750 hover:bg-cyan-700 rounded"
                    title="홀드 있는 베이 전부 해치 2, 홀드 없는 데크전용 베이 0. 가장 흔한 패턴.">
                    홀드=2 · 데크=0
                  </button>
                  <button onClick={() => applyHatchBulk('auto')}
                    className="px-2 py-0.5 bg-ink-750 hover:bg-cyan-700 rounded"
                    title="해치 수를 자동으로(미명시). 저장 시 홀드 있으면 1·없으면 0. 해치가 자동인 선박용.">
                    전부 자동
                  </button>
                  <span className="text-dim-500 ml-1">1번 베이만:</span>
                  <button onClick={() => applyHatchFirstBay(2)}
                    className="px-2 py-0.5 bg-ink-750 hover:bg-amber-700 rounded" title="가장 앞 베이 해치 2">2</button>
                  <button onClick={() => applyHatchFirstBay(3)}
                    className="px-2 py-0.5 bg-ink-750 hover:bg-amber-700 rounded" title="가장 앞 베이 해치 3">3</button>
                  <span className="text-2xs text-dim-500">예외 베이는 아래 각 베이 ‘해치’에서 조정</span>
                </div>
              )}

              {/* TallyOne 1.28: 해치 줄 — 해치마다 한 번만 입력한다 */}
              {hatchGroups.length > 0 && (
                <div className="mb-2 px-2 py-2 bg-ink-900/60 border border-line-faint rounded text-xs">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="text-dim-200">⚓ 해치커버 — 해치마다 한 번만 넣습니다</span>
                    {coversDictKnown
                      ? <span className="px-1.5 py-0.5 bg-emerald-900/50 text-emerald-300 rounded">사전에 있는 선박 · 자동으로 채웠습니다</span>
                      : <span className="px-1.5 py-0.5 bg-amber-900/50 text-amber-300 rounded">사전에 없는 선박입니다 — 양하/선적 PLAN의 해치선 조각 수를 넣어 주세요</span>}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {hatchGroups.map(g => {
                      const v = groupCovers(g);
                      const miss = v == null;
                      return (
                        <label key={g.no}
                          className={`flex items-center gap-1 px-2 py-1 rounded border ${miss ? 'border-amber-500 bg-amber-950/30' : 'border-line-faint bg-ink-850'}`}
                          title={`해치 ${g.no} · 베이 ${g.label}`}>
                          <span className="text-dim-400">해치 {g.no}</span>
                          <span className="text-dim-300 mono">{g.label}</span>
                          <select value={miss ? '' : v}
                            onChange={ev => setGroupCovers(g, parseInt(ev.target.value, 10))}
                            className={`px-1 py-0.5 rounded text-center ${miss ? 'bg-amber-800 text-amber-100' : 'bg-ink-750'}`}>
                            {miss && <option value="">입력</option>}
                            <option value={0}>0</option>
                            <option value={1}>1</option>
                            <option value={2}>2</option>
                            <option value={3}>3</option>
                          </select>
                          {/* 2.99: 커버 폭 — 경계(hatchRows)를 현장에서 고친다 */}
                          <span className="text-dim-500">축 {groupAxis(g)}</span>
                          <input
                            value={spanDraft[g.no] != null ? spanDraft[g.no] : groupSpans(g)}
                            onChange={ev => setSpanDraft(s => ({ ...s, [g.no]: ev.target.value }))}
                            onBlur={ev => { applyGroupSpans(g, ev.target.value); setSpanDraft(s => { const c = { ...s }; delete c[g.no]; return c; }); }}
                            onKeyDown={ev => { if (ev.key === 'Enter') ev.currentTarget.blur(); }}
                            placeholder="폭 예: 3 4 3"
                            title="커버 폭(열 수) — 홀드 폭으로 적어도 됩니다(바깥 장이 데크 열까지 자동 확장). «3.5 3.5» = 00열이 두 장에 걸림(두 장 다 열어야). 비우면 경계 삭제(등분으로 돌아감)"
                            className={`w-24 px-1 py-0.5 rounded text-center mono ${spanErr[g.no] ? 'bg-red-900/60 text-red-100' : (groupSpans(g) ? 'bg-emerald-900/40 text-emerald-100' : 'bg-ink-750')}`} />
                          {spanErr[g.no] && <span className="text-2xs text-red-300">⚠ {spanErr[g.no]}</span>}
                        </label>
                      );
                    })}
                  </div>
                  <div className="text-2xs text-dim-500 mt-1">
                    0 = 홀드 없음(상시 개방). 커버는 현측마다 열리므로 보통 2장, 좁은 해치는 1장입니다.
                    폭은 왼쪽부터 «3 4 3»처럼 열 수로 — 홀드 열로 적으면 데크 열까지 자동 확장되고, «3.5 3.5»는 00열이 두 장에 걸린 배입니다. 초록 = 실측 경계 있음.
                  </div>
                </div>
              )}
              {bayList.length === 0 && (
                <div className="text-center py-8 text-dim-400">
                  EDI 데이터가 없습니다. 위에서 베이를 직접 추가하거나 PDF 업로드 후 진행하세요.
                </div>
              )}
              {bayList.map(bay => {
                const e = matrix.byBay[bay];
                const needsReview = !e.rowCount || e.rowCount < 5 || (!e.deckTiers?.length && !e.holdTiers?.length);
                const isEst = e.isEstimated;
                const isSelected = selectedBay === bay;
                return (
                  <div key={bay}
                    className={`border ${isSelected ? 'border-cyan-400 bg-cyan-950/30 ring-2 ring-cyan-500' : isEst ? 'border-line-faint bg-ink-900/40 opacity-70' : needsReview ? 'border-amber-600 bg-ink-850' : 'border-line-faint bg-ink-850'} rounded p-3 transition-colors`}>
                    <div className="flex items-center gap-3 mb-2 text-sm">
                      <button
                        onClick={() => setSelectedBay(isSelected ? null : bay)}
                        className={`px-2 py-1 rounded font-bold ${isSelected ? 'bg-cyan-500 text-white' : 'bg-ink-750 hover:bg-cyan-700'}`}
                        title="우측 미리보기 표시">
                        👁 BAY {bay}
                      </button>
                      {isSelected && <span className="text-2xs px-1.5 py-0.5 bg-cyan-600 rounded font-bold">미리보기 →</span>}
                      <label className="flex items-center gap-1 text-xxs text-dim-400" title="페어 짝수 짝꿍 (비우면 단독). 베이 삭제 없이 변경 가능.">
                        페어:
                        <input type="number" defaultValue={e.pairEven || ''} placeholder="단독"
                          key={`pair-${bay}-${e.pairEven || ''}`}
                          onBlur={ev => { if ((ev.target.value || '') !== (e.pairEven || '')) updatePairEven(bay, ev.target.value); }}
                          className="w-16 px-2 py-0.5 bg-ink-750 rounded text-center" min="0" max="99" step="2" />
                      </label>
                      {isEst && <span className="text-2xs px-2 py-0.5 bg-ink-750 text-dim-300 rounded">⚠ 추정 (EDI/PDF 없음)</span>}
                      {!isEst && <span className="text-2xs px-2 py-0.5 bg-ink-750 rounded">{e.source || '?'}</span>}
                      <label className="ml-auto flex items-center gap-1">
                        rowCount:
                        <input type="number" value={e.rowCount || ''} onChange={ev => updateBay(bay, 'rowCount', parseInt(ev.target.value) || 0)}
                               className="w-14 px-2 py-0.5 bg-ink-750 rounded text-center" min="0" max="20" />
                      </label>
                      <label className="flex items-center gap-1" title="해치커버 수 (deck/hold 경계 굵은선 등분). 0=해치 없음(상시 개방). 홀드 없는 베이는 0.">
                        해치:
                        <select value={(e.hatchCount ?? (e.holdTiers && e.holdTiers.length > 0 ? 1 : 0))} onChange={ev => updateBay(bay, 'hatchCount', parseInt(ev.target.value))}
                                className="px-1 py-0.5 bg-ink-750 rounded text-center">
                          <option value={0}>0</option>
                          <option value={1}>1</option>
                          <option value={2}>2</option>
                          <option value={3}>3</option>
                        </select>
                      </label>
                      <label className="flex items-center gap-1" title="데크에 00(가운데 row) 포함">
                        <input type="checkbox" checked={e.deckHasZero != null ? !!e.deckHasZero : !!e.hasZero}
                          onChange={ev => updateBay(bay, 'deckHasZero', ev.target.checked)} />
                        데크00
                      </label>
                      <label className="flex items-center gap-1" title="홀드에 00(가운데 row) 포함">
                        <input type="checkbox" checked={e.holdHasZero != null ? !!e.holdHasZero : !!e.hasZero}
                          onChange={ev => updateBay(bay, 'holdHasZero', ev.target.checked)} />
                        홀드00
                      </label>
                      <button
                        onClick={() => deleteBay(bay)}
                        className="px-2 py-0.5 bg-red-900/50 hover:bg-red-700 rounded text-xs"
                        title="이 베이 삭제"
                      >
                        ×
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      {/* Deck */}
                      <div className="bg-blue-950/20 rounded p-2">
                        <div className="text-blue-400 font-bold mb-1 flex items-center gap-2">
                          <span>Deck Tier ({e.deckTiers?.length || 0})</span>
                          <TierAddInline onAdd={(v) => addTier(bay, 'deck', v)} placeholder="예: 90" />
                        </div>
                        {(e.deckTiers || []).map((t, idx) => (
                          <div key={`d-${bay}-${idx}`} className="flex items-center gap-1 mb-0.5">
                            <span className="text-dim-400">D</span>
                            <input type="number" value={t}
                                   onChange={ev => updateTier(bay, 'deck', idx, ev.target.value)}
                                   className="w-12 px-1 py-0.5 bg-ink-750 rounded text-center font-mono" min="1" max="99" />
                            <span className="text-dim-500">cells</span>
                            <input type="number" value={e.deckCells?.[idx] || 0}
                                   onChange={ev => updateCells(bay, 'deck', idx, ev.target.value)}
                                   className="w-12 px-1 py-0.5 bg-ink-750 rounded text-center" min="0" max="20" />
                            <button onClick={() => deleteTier(bay, 'deck', idx)}
                                    className="ml-auto w-5 h-5 bg-red-900/50 hover:bg-red-700 rounded text-2xs"
                                    title="이 tier 삭제">×</button>
                          </div>
                        ))}
                        {(!e.deckTiers || e.deckTiers.length === 0) && (
                          <div className="text-dim-500 italic text-xxs">없음 — 위 [+ 추가] 사용</div>
                        )}
                      </div>
                      {/* Hold */}
                      <div className="bg-green-950/20 rounded p-2">
                        <div className="text-green-400 font-bold mb-1 flex items-center gap-2">
                          <span>Hold Tier ({e.holdTiers?.length || 0})</span>
                          <TierAddInline onAdd={(v) => addTier(bay, 'hold', v)} placeholder="예: 6" />
                        </div>
                        {(e.holdTiers || []).map((t, idx) => (
                          <div key={`h-${bay}-${idx}`} className="flex items-center gap-1 mb-0.5">
                            <span className="text-dim-400">H</span>
                            <input type="number" value={t}
                                   onChange={ev => updateTier(bay, 'hold', idx, ev.target.value)}
                                   className="w-12 px-1 py-0.5 bg-ink-750 rounded text-center font-mono" min="1" max="99" />
                            <span className="text-dim-500">cells</span>
                            <input type="number" value={e.holdCells?.[idx] || 0}
                                   onChange={ev => updateCells(bay, 'hold', idx, ev.target.value)}
                                   className="w-12 px-1 py-0.5 bg-ink-750 rounded text-center" min="0" max="20" />
                            <button onClick={() => deleteTier(bay, 'hold', idx)}
                                    className="ml-auto w-5 h-5 bg-red-900/50 hover:bg-red-700 rounded text-2xs"
                                    title="이 tier 삭제">×</button>
                          </div>
                        ))}
                        {(!e.holdTiers || e.holdTiers.length === 0) && (
                          <div className="text-dim-500 italic text-xxs">없음 — 위 [+ 추가] 사용</div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              </div>{/* /좌측 편집 영역 */}

              {/* === 우측: 베이플랜 시뮬레이션 (선택한 베이의 빈 카고플랜 박스) === */}
              {/* M6.94.4: 모바일은 풀폭(w-full), 데스크탑(lg)만 420px 고정. */}
              <div className="w-full lg:w-[420px] lg:flex-shrink-0">
                <style>{CARGO_V2_CSS}</style>
                <div className="sticky top-0 bg-ink-850 border border-line-strong rounded p-3" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                  <div className="text-sm font-bold text-cyan-300 mb-2 flex items-center justify-between">
                    <span>🎯 베이플랜 시뮬레이션</span>
                    {selectedBay && (
                      <span className="text-xs bg-cyan-900 px-2 py-0.5 rounded">BAY {selectedBay}</span>
                    )}
                  </div>
                  {!selectedBay ? (
                    <div className="text-center text-dim-500 text-sm py-12 italic">
                      ⬅ 좌측 베이를 클릭하면<br/>여기에 미리보기가 나옵니다
                    </div>
                  ) : (() => {
                    const e = matrix.byBay[selectedBay];
                    if (!e) return <div className="text-red-400">베이 없음</div>;
                    const bayKey = e.pairEven
                      ? `(${e.pairEven})${String(parseInt(selectedBay)).padStart(2, '0')}`
                      : String(parseInt(selectedBay)).padStart(2, '0');
                    const data = buildEmptyBayRenderData(e, bayKey, !!e.pairEven);
                    return (
                      <>
                        {/* 카고플랜 V2 스타일 박스 (BayBoxV2 재사용) */}
                        {/* M6.94.2 fix: cpv2-bay-box는 flex:1 1 0 기반이라 부모가 flex container이어야 그려짐.
                            매트릭스 빌더 시뮬은 일반 div 안이라 height가 0이 되어 빈 박스만 보이던 버그.
                            해결: 부모를 flex container로 + cpv2-bay-box에 명시적 height. */}
                        <div className="bg-white rounded p-2 mb-3" style={{ minHeight: '320px', display: 'flex', flexDirection: 'column' }}>
                          <div className="cpv2-bay-box" style={{ minWidth: '380px', height: '300px', flex: 'none' }}>
                            <BayBoxV2 data={data} count={null} colorMap={{}} />
                          </div>
                        </div>

                        {/* === V9.04: 사용불가 셀(구조상 없는 자리) 편집 — XTPG BAY25 80티어 부분 로우 === */}
                        {(() => {
                          const eNoBlk = { ...e };
                          delete eNoBlk.blockedCells;
                          const grid = buildEmptyBayRenderData(eNoBlk, 'blk', false);
                          if (!grid) return null;
                          const blkArr = (kind) => kind === 'deck' ? (e.blockedCells?.deckBlocked || []) : (e.blockedCells?.holdBlocked || []);
                          const isBlk = (kind, tier, rowLbl) =>
                            blkArr(kind).some(x => Number(x.tier) === tier && String(x.row).padStart(2, '0') === rowLbl);
                          const nBlk = blkArr('deck').length + blkArr('hold').length;
                          const renderRows = (rows, kind) => rows.filter(r => !r.invisible).map(r => (
                            <div key={`${kind}-${r.tier}`} className="flex items-center gap-0.5 mb-0.5">
                              <span className="w-6 text-3xs text-dim-500 text-right mr-1 font-mono">{String(r.tier).padStart(2, '0')}</span>
                              {r.cells.map((cell, i) => cell.rowLbl != null && (cell.active || cell.blocked) ? (
                                <button key={i}
                                  onClick={() => toggleBlockedCell(selectedBay, kind, r.tier, cell.rowLbl)}
                                  title={isBlk(kind, r.tier, cell.rowLbl) ? '사용불가 해제' : '이 자리를 사용불가(구조상 없음)로'}
                                  className={`w-7 h-6 rounded text-3xs font-mono font-bold ${
                                    isBlk(kind, r.tier, cell.rowLbl)
                                      ? 'bg-red-900/70 text-red-300 border border-red-600'
                                      : 'bg-ink-750 hover:bg-ink-700 text-dim-300'
                                  }`}>
                                  {isBlk(kind, r.tier, cell.rowLbl) ? '✕' : cell.rowLbl}
                                </button>
                              ) : <span key={i} className="w-7 h-6" />)}
                            </div>
                          ));
                          return (
                            <div className="bg-ink-900/50 rounded p-2 mb-2">
                              <div className="text-xs text-dim-300 font-bold mb-1">
                                🧱 사용불가 셀 <span className="font-normal text-dim-500">(선박 구조상 없는 자리 — 셀을 눌러 ✕ 지정)</span>
                                {nBlk > 0 && <span className="ml-2 px-1.5 py-0.5 bg-red-900/60 text-red-300 rounded text-2xs">{nBlk}곳</span>}
                              </div>
                              <div className="text-2xs text-dim-500 mb-2">
                                예: 80티어에 로우가 부분만 있는 베이 — 없는 자리를 ✕ 지정하면 베이플랜·양하/선적 PLAN·콘앱 그림에서 빈 자리로 빠집니다.
                              </div>
                              {grid.deckRows.some(r => !r.invisible) && (
                                <div className="mb-1">
                                  <div className="text-2xs text-blue-400 font-bold mb-0.5">Deck</div>
                                  {renderRows(grid.deckRows, 'deck')}
                                </div>
                              )}
                              {grid.holdRows.some(r => !r.invisible) && (
                                <div>
                                  <div className="text-2xs text-green-400 font-bold mb-0.5">Hold</div>
                                  {renderRows(grid.holdRows, 'hold')}
                                </div>
                              )}
                            </div>
                          );
                        })()}

                        {/* === Padding/Alignment 컨트롤 === */}
                        <div className="bg-ink-900/50 rounded p-2 mb-2">
                          <div className="text-xs text-dim-300 font-bold mb-2">📐 데크-홀드 정렬</div>
                          {/* Hold align */}
                          <div className="mb-2">
                            <div className="text-2xs text-dim-400 mb-1">Hold 정렬</div>
                            <div className="flex gap-1">
                              {['left', 'center', 'right'].map(a => (
                                <button key={a}
                                  onClick={() => updateAlignPad(selectedBay, 'holdAlign', a)}
                                  className={`flex-1 px-2 py-1 text-xs rounded ${e.holdAlign === a || (!e.holdAlign && a === 'center') ? 'bg-cyan-600 font-bold' : 'bg-ink-750 hover:bg-ink-700'}`}>
                                  {a === 'left' ? '← 좌' : a === 'center' ? '∙ 가운데' : '우 →'}
                                </button>
                              ))}
                            </div>
                          </div>
                          {/* Hold padding micro — M6.94.3: 0.5 단위 미세 조정 (사용자 요청) */}
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <label className="flex items-center gap-1">
                              <span className="text-dim-400">왼쪽 +</span>
                              <input type="number" min="0" max="20" step="0.5" value={e.holdPadLeft || 0}
                                onChange={ev => updateAlignPad(selectedBay, 'holdPadLeft', parseFloat(ev.target.value) || 0)}
                                className="w-14 px-1 py-0.5 bg-ink-750 rounded text-center" />
                            </label>
                            <label className="flex items-center gap-1">
                              <span className="text-dim-400">오른쪽 +</span>
                              <input type="number" min="0" max="20" step="0.5" value={e.holdPadRight || 0}
                                onChange={ev => updateAlignPad(selectedBay, 'holdPadRight', parseFloat(ev.target.value) || 0)}
                                className="w-14 px-1 py-0.5 bg-ink-750 rounded text-center" />
                            </label>
                          </div>
                          <div className="text-2xs text-dim-500 mt-1">cells 단위 미세 조정 (0.5 가능). 0이면 위 정렬 자동.</div>
                        </div>

                        {/* === 베이 복사 === */}
                        <div className="bg-amber-900/20 border border-amber-700/50 rounded p-2">
                          <div className="text-xs text-amber-300 font-bold mb-1">📋 베이 구조 복사</div>
                          <div className="text-2xs text-dim-400 mb-2">
                            이 베이 (BAY {selectedBay})의 tier/cells/정렬을 다른 베이에 복사
                          </div>
                          <button
                            onClick={() => setCopyMode({ sourceBay: selectedBay, selectedTargets: new Set() })}
                            className="w-full py-1.5 bg-amber-700 hover:bg-amber-600 rounded text-xs font-bold">
                            📋 다른 베이에 복사하기
                          </button>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>{/* /우측 시뮬 */}
            </div>
          )}

          {/* === 베이 복사 모달 (대상 베이 선택) === */}
          {copyMode && (
            <div className="fixed inset-0 z-[200] bg-black/80 flex items-center justify-center p-4"
                 onClick={() => setCopyMode(null)}>
              <div className="bg-ink-900 rounded-pill p-4 max-w-2xl w-full max-h-[80vh] overflow-auto"
                   onClick={e => e.stopPropagation()}>
                <div className="text-base font-bold mb-1">📋 BAY {copyMode.sourceBay} 구조를 복사할 대상 베이 선택</div>
                <div className="text-xs text-dim-400 mb-3">tier/cells/정렬/padding 모두 복사. 페어 짝수는 안 바뀜.</div>
                <div className="grid grid-cols-6 gap-2 mb-4">
                  {Object.keys(matrix.byBay).sort().map(bay => {
                    if (bay === copyMode.sourceBay) return null;
                    const checked = copyMode.selectedTargets.has(bay);
                    return (
                      <button key={bay}
                        onClick={() => {
                          const next = new Set(copyMode.selectedTargets);
                          if (checked) next.delete(bay); else next.add(bay);
                          setCopyMode({ ...copyMode, selectedTargets: next });
                        }}
                        className={`p-2 rounded text-sm font-bold ${checked ? 'bg-emerald-600' : 'bg-ink-750 hover:bg-ink-700'}`}>
                        BAY {bay}
                      </button>
                    );
                  })}
                </div>
                <div className="flex justify-between items-center">
                  <button onClick={() => setCopyMode({ ...copyMode, selectedTargets: new Set(Object.keys(matrix.byBay).filter(b => b !== copyMode.sourceBay)) })}
                    className="text-xs px-3 py-1 bg-ink-750 hover:bg-ink-700 rounded">전체 선택</button>
                  <div className="flex gap-2">
                    <button onClick={() => setCopyMode(null)}
                      className="px-4 py-2 bg-ink-750 rounded">취소</button>
                    <button
                      disabled={copyMode.selectedTargets.size === 0}
                      onClick={() => {
                        copyBayStructure(copyMode.sourceBay, [...copyMode.selectedTargets]);
                        setCopyMode(null);
                      }}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded font-bold disabled:opacity-30">
                      {copyMode.selectedTargets.size}개 베이에 복사
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {done && (
            <div className="text-center py-12">
              <div className="text-2xl mb-3">{savingMsg}</div>
              <div className="text-sm text-dim-400">이제 양하/선적 PLAN에서 이 선박이 정상 표시됩니다.</div>
            </div>
          )}
        </div>

        {/* 푸터 */}
        <div className="p-4 border-t border-line-faint flex justify-between items-center gap-2 flex-wrap">
          {/* 좌측: 권한자만 명단 관리 버튼 */}
          <div className="flex items-center gap-2">
            {canEdit && !done && (
              <button onClick={() => { setShowEditorMgr(v => !v); setEditorMsg(''); }}
                      className="px-3 py-2 bg-ink-750 hover:bg-ink-700 rounded text-xs">
                👤 권한자 관리{Array.isArray(editors) ? ` (${editors.length})` : ''}
              </button>
            )}
            {canEdit && !done && (
              <button onClick={handleBulkSync} disabled={bulkSyncing}
                      className="px-3 py-2 bg-indigo-700 hover:bg-indigo-600 rounded text-xs disabled:opacity-50">
                {bulkSyncing ? '동기화 중…' : '☁ 전체 동기화'}
              </button>
            )}
            {!canEdit && editors !== null && (
              <span className="text-xs text-amber-400">
                🔒 저장 권한 없음{currentInspector ? ` — 현재: ${currentInspector}` : ' — 검수자 미선택'}
              </span>
            )}
            {canEdit && bulkSyncMsg && (
              <span className="text-xxs text-indigo-300">{bulkSyncMsg}</span>
            )}
          </div>
          {/* 우측: 취소/저장 */}
          <div className="flex justify-end gap-2">
            {!done ? (
              <>
                <button onClick={onClose} className="px-4 py-2 bg-ink-750 hover:bg-ink-700 rounded text-sm">취소</button>
                {canEdit && shipMeta.code && (
                  <button onClick={handleDelete}
                          className="px-4 py-2 bg-red-700 hover:bg-red-600 rounded text-sm font-bold">
                    🗑 사전 삭제
                  </button>
                )}
                {canEdit && (
                  <button onClick={handleSave} disabled={!shipMeta.code || bayList.length === 0}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded text-sm font-bold disabled:opacity-50">
                    💾 베이사전 저장 ({shipMeta.code || '?'})
                  </button>
                )}
              </>
            ) : (
              <button onClick={onClose} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded text-sm">완료</button>
            )}
          </div>
        </div>

        {/* M6.94.20: 권한자 관리 패널 (권한자만) */}
        {canEdit && showEditorMgr && (
          <div className="px-4 pb-4 border-t border-line-faint pt-3">
            <div className="text-sm font-bold text-white mb-2">👤 매트릭스 권한자 명단</div>
            <div className="text-xxs text-dim-400 mb-2">
              명단에 있는 검수자만 매트릭스를 저장하고 이 명단을 수정할 수 있습니다. 일반 사용자는 자동으로 받아보기만 합니다.
            </div>
            <div className="flex flex-wrap gap-2 mb-3">
              {Array.isArray(editors) && editors.map(name => (
                <span key={name} className="inline-flex items-center gap-1 px-2 py-1 bg-ink-850 rounded text-xs text-white">
                  {name}
                  {editors.length > 1 && (
                    <button onClick={() => handleRemoveEditor(name)}
                            className="text-red-400 hover:text-red-300 ml-1">×</button>
                  )}
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={editorInput} onChange={e => setEditorInput(e.target.value)}
                     onKeyDown={e => { if (e.key === 'Enter') handleAddEditor(); }}
                     placeholder="검수자 이름 (예: 홍길동)"
                     className="flex-1 px-3 py-2 bg-ink-850 border border-line-strong rounded text-sm text-dim-100" />
              <button onClick={handleAddEditor}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded text-sm font-bold">추가</button>
            </div>
            {editorMsg && <div className="text-xs text-dim-300 mt-2">{editorMsg}</div>}
            <div className="text-2xs text-amber-400 mt-2">
              ⚠ 이름은 검수자 로그인 이름과 정확히 일치해야 합니다 (공백·철자 주의).
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Tier 추가용 inline mini-입력
function TierAddInline({ onAdd, placeholder }) {
  const [v, setV] = useState('');
  const submit = () => {
    if (!v) return;
    onAdd(v);
    setV('');
  };
  return (
    <span className="inline-flex items-center gap-1 ml-2">
      <input
        type="number"
        value={v}
        onChange={e => setV(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') submit(); }}
        placeholder={placeholder || 'tier'}
        className="w-14 px-1 py-0.5 bg-ink-750 rounded text-center text-xxs"
        min="1" max="99"
      />
      <button
        onClick={submit}
        disabled={!v}
        className="px-1.5 py-0.5 bg-emerald-700/60 hover:bg-emerald-600 rounded text-2xs disabled:opacity-30"
        title="tier 추가"
      >+ 추가</button>
    </span>
  );
}
