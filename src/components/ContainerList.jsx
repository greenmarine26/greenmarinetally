// V37 DischargeListTab 패턴 100% 이식
//  - cargoFilter (10+ 필터: F/E/20DC/40DC/40HC/RF/FR/OT/TK/X-RAY/DG)
//  - 좌측 색깔 띠 (화물 종류별)
//  - 카드에 POD 도시명, 리퍼 온도 강조
//  - 실번호/X-RAY 봉인 인라인 편집
//  - 실오류 (원본 ≠ 실제) 빨강 강조
import React, { useState, useMemo, useRef } from 'react';
import { equipGateText, canWorkNow, workGateText, canRecordWorkNow, recordGateText } from '../workChoice.js';   // 3.51: 호기 없음 안내 + «조회만은 보기만» 게이트
import { askRecordSwitch } from '../modeSwitch.js';   // 5.26: 관리자로 막힌 자리에서 그 자리 작업자 바꾸기(검수사 본인)
import { Check, Edit3, Snowflake, AlertTriangle, AlertOctagon, X } from 'lucide-react';
import { fbCompleteContainer, fbCancelComplete, fbToggleXray, fbUpdateRecordSeal, fbSetXraySeal, fbSetLuggConfirm, fbCancelLuggConfirm } from '../firebase.js';
import { cancelFailNotice, doneCancelAskOf } from '../utils.js';   // 5.38-01 (02d)
import { completedByLabel, isSealError, sealCheckOf, sealConflictOf, xraySealCheckOf, degText } from '../utils.js';   // 4.88: xraySealCheckOf — X-RAY 실 점검 한 벌 · 4.49: 실오류 판정 한 벌(칩·필터·카드 같은 답)
import { SealMarked } from './SealNo.jsx';
import SealKnownLine from './SealKnownLine.jsx';   // 4.49: 다른 자료 실 · 세관 잘림 한 줄   // ★ 3.16: 완료자 표기 한 벌
import { isoToLabel, formatWt, fmtPos, isReeferContainer, isFullReefer, isBookingSlot, getEquipNumber, dupSealPartners, xraySealerOf, loadingNoPosAsk, withAssignOf, loadingSlotOf } from '../utils.js';   // TallyOne 1.55: 갱(호기)은 완료 기록에 같이 남긴다   // 1.76-05: 실번호 중복 배지
import { speakDone } from '../voice.js';
import ConfirmModal, { useConfirm } from './ConfirmModal.jsx';
import ChoiceModal, { useChoice } from './ChoiceModal.jsx';   // TallyOne 1.53: 취소는 뜻이 둘 — 갈래를 고르게 한다.
import CnText from './CnText.jsx';   // 5.00 컨 번호 한 벌

// 필터 정의 (V37 cargoFilter 그대로 + 다크 매핑)
const FILTERS = [
  { key: 'all', label: '모두', color: 'bg-ink-700' },
  { key: 'remaining', label: '미완', color: 'bg-amber-700' },
  { key: 'completed', label: '완료', color: 'bg-emerald-700' },
  { key: 'full', label: 'F (적컨)', color: 'bg-emerald-600' },
  { key: 'empty', label: 'E (공컨)', color: 'bg-dim-500' },
  { key: 'feUnknown', label: '? (미정)', color: 'bg-amber-600' },
  // 2.08-05: 규격 칩(20DC/40DC/40HC/45HC)은 F줄/E줄 동적 그룹으로 이동
  // 2.08-05 (검수사 확정 «풀은 풀대로 엠티는 엠티대로 총계 후 규격별 갯수. 너무 난잡합니다»):
  //   규격 칩은 아래 F줄/E줄 동적 그룹으로 이동 — FILTERS 에는 안 둔다.
  { key: 'fr20', label: '▱ 20FR', color: 'bg-yellow-600' },
  { key: 'fr40', label: '▱ 40FR', color: 'bg-yellow-600' },
  { key: 'fr45', label: '▱ 45FR', color: 'bg-yellow-600' },
  { key: 'ot20', label: '△ 20OT', color: 'bg-pink-600' },
  { key: 'ot40', label: '△ 40OT', color: 'bg-pink-600' },
  { key: 'ot45', label: '△ 45OT', color: 'bg-pink-600' },
  { key: 'tk20', label: '⬛ 20TK', color: 'bg-orange-600' },
  { key: 'tk40', label: '⬛ 40TK', color: 'bg-orange-600' },
  { key: 'rf', label: '❄ 리퍼(F+온도)', color: 'bg-cyan-600' },
  { key: 'dg', label: '🔥 DG', color: 'bg-red-600' },
  { key: 'oog', label: '📐 OOG', color: 'bg-fuchsia-600' },
  { key: 'xray', label: '🔍 X-RAY', color: 'bg-purple-600' },
  { key: 'sealerr', label: '🚨 실오류', color: 'bg-red-700' },
  { key: 'isoOther', label: '⚠️ 기타 ISO', color: 'bg-amber-700' },
];

// 1.76-05: 시프팅 자리 문자열 → 사람 말. 확정 대조는 7자리(`0301086` = bay030 row10 tier86),
//   예측 경로는 이미 `34-01-82` 꼴이라 둘 다 받는다(둘 중 하나만 처리하면 한쪽이 조용히 빈칸이 된다).
function shiftPosLabel(p) {
  const s = String(p || '').trim();
  if (!s) return '';
  if (s.includes('-')) return s;
  if (s.length !== 7) return s;
  return `${parseInt(s.slice(0, 3), 10)}-${s.slice(3, 5)}-${s.slice(5, 7)}`;
}

// 1.76-05: dupSeals = utils.dupSealMap(그 모드 전체 컨) — **거른 목록이 아니라 전체**로 판정한다.
//   필터로 짝이 화면에서 빠져도 중복 배지가 사라지면 안 된다(조용히 실패하는 화면 금지).
export default function ContainerList({ list, compMap, xrayMap, xraySeals, mode, voyageKey, inspector, onOpenContainer, dupSeals = null, voyageInfo = null, recs = null }) {   // 4.23-01 2차: recs — 그 모드 기록(구독 · 3.13 맞교환은 메모리에만) — 줄이 «선적확인 한 번에 저장될 자리»를 말한다   // 3.9: voyageInfo — X-RAY 봉인자를 조 등록으로 계산
  const [cargoFilter, setCargoFilter] = useState('all');
  const [opFilter, setOpFilter] = useState('all'); // 검수업체 필터
  const [podFilter, setPodFilter] = useState('all'); // POD 도시 필터 (선적용)

  // 카운트 계산 (V37 cargoCounts 그대로)
  // 2.08-05 (검수사 확정 «풀은 풀대로 엠티는 엠티대로 총계 후 규격별 갯수. 너무 난잡합니다»):
  //   규격 칩을 F줄/E줄 두 그룹으로 — 각 줄 = 총계 헤더 + 규격별 칩. 리퍼 풀 칩엔 온도 현황.
  const chipLbl = (c) => {
    const lbl = isoToLabel(c.iso);
    if (lbl === '20HC') return '20HC';   // 2.08-06 (검수사 «20 HC?»): 하이큐 20피트는 별도 칩
    if (['20DC', '20GP', '20VH'].includes(lbl)) return '20DC';
    if (['40DC', '40GP', '40VH'].includes(lbl)) return '40DC';
    if (lbl === '40HC') return '40HC';
    if (lbl === '45HC') return '45HC';
    if (lbl === '20RF') return '20RF';
    if (lbl === '40RF' || lbl === '40RH') return '40RH';
    if (lbl === '45RF') return '45RF';
    return null;   // FR/OT/TK/기타는 기존 특수 칩으로
  };
  //  ★ 4.88 — X-RAY 실 점검 한 벌(utils.xraySealCheckOf) — 칩·필터·카드가 같은 답. 양하 X-RAY 실만(xraySeals 는 양하 노드).
  const xSealCk = useMemo(() => xraySealCheckOf(mode === 'discharge' ? (xraySeals || {}) : {}), [xraySeals, mode]);
  const feChips = useMemo(() => {
    const g = { F: new Map(), E: new Map() };
    for (const c of list) {
      const lbl = chipLbl(c);
      if (!lbl) continue;
      const fe = c.fe === 'E' ? 'E' : 'F';
      const e = g[fe].get(lbl) || { n: 0, t: 0 };
      e.n++;
      if (/RF|RH/.test(lbl) && c.tmp != null && String(c.tmp).trim() !== '') e.t++;
      g[fe].set(lbl, e);
    }
    const ORDER = ['20DC', '20HC', '40DC', '40HC', '45HC', '20RF', '40RH', '45RF'];
    const sortM = (m) => [...m.entries()].sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0]));
    return { F: sortM(g.F), E: sortM(g.E) };
  }, [list]);

  const counts = useMemo(() => {
    const k = {
      all: list.length,
      completed: 0, remaining: 0, full: 0, empty: 0, feUnknown: 0, xray: 0, dg: 0, rf: 0, tk: 0, oog: 0,
      hc: 0, dc20: 0, dc40: 0,
      rf20: 0, rf20f: 0, rf40f: 0, rf45f: 0, rf40: 0, rf45: 0,
      rf20e: 0, rf40e: 0, rf45e: 0, rf20ft: 0, rf40ft: 0, rf45ft: 0,   // 2.08-04: 리퍼 엠티·온도입력
      fr20: 0, fr40: 0, fr45: 0, ot20: 0, ot40: 0, ot45: 0, tk20: 0, tk40: 0,
      hc45: 0,
      isoOther: 0,
      isoOtherList: [],
      sealerr: 0,
    };
    list.forEach(c => {
      const isDone = !!compMap[c.cn];
      if (isDone) k.completed++;
      else k.remaining++;
      if (c.dg) k.dg++;
      if (xrayMap[c.cn]) k.xray++;
      const hasTmp = c.tmp != null && String(c.tmp).trim() !== '';
      if (isFullReefer(c) && hasTmp) k.rf++;   // 1.45-01: c.rf 원시 플래그 금지 — 통합 판정(43RF 사고) · 4.15-01: 칩 «리퍼(F+온도)» 는 풀 리퍼 한 벌
      if (c.tk) k.tk++;
      if (c.oog || c.fr) k.oog++;
      if (c.fe === 'F') k.full++;
      else if (c.fe === 'E') k.empty++;
      else k.feUnknown++;  // M3.5.6: F/E 미정 카운트

      const lbl = isoToLabel(c.iso);
      let knownLbl = false;
      if (lbl === '40HC') { k.hc++; knownLbl = true; }
      else if (lbl === '20DC' || lbl === '20GP' || lbl === '20VH' || lbl === '20HC') { k.dc20++; knownLbl = true; }   // 1.55-01: 20HC(26xx)도 20피트 칸에 — 별도 배지 없음, 종전 집계 유지
      else if (lbl === '40DC' || lbl === '40GP' || lbl === '40VH') { k.dc40++; knownLbl = true; }
      const _rfT = hasTmp ? 1 : 0;   // 2.08-04: 풀 리퍼 온도 입력 여부
      if (lbl === '20RF') { k.rf20++; if (c.fe === 'F') { k.rf20f++; k.rf20ft += _rfT; } else if (c.fe === 'E') k.rf20e++; knownLbl = true; }
      else if (lbl === '40RF' || lbl === '40RH') { k.rf40++; if (c.fe === 'F') { k.rf40f++; k.rf40ft += _rfT; } else if (c.fe === 'E') k.rf40e++; knownLbl = true; }
      if (lbl === '20FR') { k.fr20++; knownLbl = true; }
      else if (lbl === '40FR') { k.fr40++; knownLbl = true; }
      else if (lbl === '45FR') { k.fr45++; knownLbl = true; }
      if (lbl === '20OT') { k.ot20++; knownLbl = true; }
      else if (lbl === '40OT') { k.ot40++; knownLbl = true; }
      else if (lbl === '45OT') { k.ot45++; knownLbl = true; }
      if (lbl === '20TK') { k.tk20++; knownLbl = true; }
      else if (lbl === '40TK') { k.tk40++; knownLbl = true; }
      if (lbl === '45RF') { k.rf45++; if (c.fe === 'F') { k.rf45f++; k.rf45ft += (hasTmp ? 1 : 0); } else if (c.fe === 'E') k.rf45e++; knownLbl = true; }
      if (lbl === '45HC') { k.hc45++; knownLbl = true; }

      // M3.5.6: 알려진 카테고리에 없는 ISO 카운트 (검수원 확인 필요)
      if (!knownLbl) {
        k.isoOther++;
        if (k.isoOtherList.length < 50) {
          k.isoOtherList.push({ cn: c.cn, iso: c.iso, label: lbl });
        }
      }

      // 실오류 — 4.49: 판정 한 벌(utils.isSealError — 고친 기록이 있고 알려진 실 어느 것과도 다름 · 신고 끝자리 잘림). 종전엔 칩·필터가 고친 기록 없이 sl ≠ sl_orig 로 셌다(카드 배지와 갈렸다).
      if (isSealError(c)) k.sealerr++;
      if (xSealCk.byCn[c.cn]) k.sealerr++;   // 4.88: X-RAY 실 점검 한 벌(중복·앞 세 자리·자릿수)
    });
    return k;
  }, [list, compMap, xrayMap, xraySeals, xSealCk]);

  // 검수업체 목록
  const ops = useMemo(() => {
    const set = new Set();
    list.forEach(c => { if (c.op) set.add(c.op); });
    return Array.from(set).sort();
  }, [list]);

  // POD 도시 목록 (선적 모드용)
  const pods = useMemo(() => {
    if (mode !== 'loading') return [];
    const set = new Set();
    list.forEach(c => { if (c.pod) set.add(c.pod); });
    return Array.from(set).sort();
  }, [list, mode]);

  // 필터 적용
  const filtered = useMemo(() => {
    return list.filter(c => {
      const isDone = !!compMap[c.cn];
      // cargoFilter
      const f = cargoFilter;
      const lbl = isoToLabel(c.iso);
      if (f === 'completed' && !isDone) return false;
      if (f === 'remaining' && isDone) return false;
      if (f === 'full' && c.fe !== 'F') return false;
      if (f === 'empty' && c.fe !== 'E') return false;
      if (f === 'feUnknown' && (c.fe === 'F' || c.fe === 'E')) return false;
      if (f === 'isoOther') {
        const lbl = isoToLabel(c.iso);
        const known = ['20DC','20GP','20HC','40DC','40GP','40HC','45HC','20RF','40RF','40RH','45RF','20FR','40FR','45FR','20OT','40OT','45OT','20TK','40TK'];   // 1.55-01: 20HC 추가
        if (known.includes(lbl)) return false;
      }
      if (f === 'feUnknown' && (c.fe === 'F' || c.fe === 'E')) return false;
      if (f === 'isoOther') {
        const lbl = isoToLabel(c.iso);
        const known = ['40HC', '20DC', '20GP', '20HC', '40DC', '40GP', '20RF', '40RF', '40RH', '45RF', '20FR', '40FR', '45FR', '20OT', '40OT', '45OT', '20TK', '40TK', '45HC'];   // 1.55-01: 20HC 추가
        if (known.includes(lbl)) return false;
      }
      if (f === '20' && !['20DC','20GP','20HC'].includes(lbl)) return false;   // 1.55-01
      if (f === '40' && !['40DC','40GP'].includes(lbl)) return false;
      if (f === 'hc' && lbl !== '40HC') return false;
      if (f === 'rf20' && lbl !== '20RF') return false;
      if (f === 'rf40' && lbl !== '40RF' && lbl !== '40RH') return false;
      // 2.08-05: F줄/E줄 규격 칩 매칭 — 키 'fe:{라벨}|{F|E}'
      if (f && f.startsWith('fe:')) {
        const [gl, gfe] = f.slice(3).split('|');
        if (chipLbl(c) !== gl) return false;
        if ((c.fe === 'E' ? 'E' : 'F') !== gfe) return false;
      }
      if (f === 'fr20' && lbl !== '20FR') return false;
      if (f === 'fr40' && lbl !== '40FR') return false;
      if (f === 'fr45' && lbl !== '45FR') return false;
      if (f === 'ot20' && lbl !== '20OT') return false;
      if (f === 'ot40' && lbl !== '40OT') return false;
      if (f === 'ot45' && lbl !== '45OT') return false;
      if (f === 'rf45' && lbl !== '45RF') return false;
      if (f === 'hc45' && lbl !== '45HC') return false;
      if (f === 'tk20' && lbl !== '20TK') return false;
      if (f === 'tk40' && lbl !== '40TK') return false;
      if (f === 'rf') {
        const hasTmp = c.tmp != null && String(c.tmp).trim() !== '';
        if (!(isFullReefer(c) && hasTmp)) return false;   // 1.45-01: 통합 판정 · 4.15-01: 칩 숫자와 같은 풀 리퍼 한 벌
      }
      if (f === 'dg' && !c.dg) return false;
      if (f === 'tk' && !c.tk) return false;
      if (f === 'oog' && !(c.oog || c.fr)) return false;
      if (f === 'xray' && !xrayMap[c.cn]) return false;
      if (f === 'sealerr') {
        const slErr = isSealError(c);   // 4.49: 칩과 같은 판정
        const xErr = !!xSealCk.byCn[c.cn];   // 4.88: X-RAY 실 점검 한 벌
        if (!slErr && !xErr) return false;
      }
      // 검수업체 필터
      if (opFilter !== 'all' && c.op !== opFilter) return false;
      // POD 필터
      if (podFilter !== 'all' && c.pod !== podFilter) return false;
      return true;
    });
  }, [list, cargoFilter, opFilter, podFilter, compMap, xrayMap, xraySeals, xSealCk]);   // 4.88: xSealCk

  if (!list || list.length === 0) {
    return (
      <div className="bg-ink-900 border border-line rounded-pill p-8 text-center text-dim-400 text-sm">
        컨테이너 없음
      </div>
    );
  }

  // 화면에 표시할 필터 (count > 0인 것만)
  const visibleFilters = FILTERS.filter(f => {
    if (['all', 'remaining', 'completed', 'full', 'empty'].includes(f.key)) return true;
    if (f.key === 'feUnknown') return counts.feUnknown > 0;  // M3.5.6: F/E 미정 있을 때만
    if (f.key === 'isoOther') return counts.isoOther > 0;    // M3.5.6: 알 수 없는 ISO 있을 때만
    if (f.key === '20') return counts.dc20 > 0;
    if (f.key === '40') return counts.dc40 > 0;
    if (f.key === 'hc') return counts.hc > 0;
    return counts[f.key] > 0;
  });

  return (
    <div className="space-y-2">
      {/* 필터 버튼 */}
      <div className="bg-ink-900 border border-line rounded-pill p-2">
        <div className="text-2xs text-dim-400 font-bold uppercase mb-1.5">필터 ({filtered.length}/{list.length})</div>
        <div className="flex flex-wrap gap-1">
          {visibleFilters.map(f => {
            const cnt = f.key === 'all' ? list.length :
                        f.key === 'completed' ? counts.completed :
                        f.key === 'remaining' ? counts.remaining :
                        f.key === '20' ? counts.dc20 :
                        f.key === '40' ? counts.dc40 :
                        counts[f.key] || 0;
            return (
              <button key={f.key} onClick={() => setCargoFilter(f.key)}
                className={`px-2 py-1 rounded text-2xs font-bold ${
                  cargoFilter === f.key ? `${f.color} text-white` : 'bg-ink-800 text-dim-300 hover:bg-ink-750'
                }`}>
                {f.label} {cnt}
              </button>
            );
          })}
        </div>

        {/* 2.08-05 (검수사 확정 «풀은 풀대로 엠티는 엠티대로 총계 후 규격별 갯수»): F줄 / E줄 */}
        {(['F', 'E']).map((fe) => {
          const chips = feChips[fe];
          if (!chips.length) return null;
          const tot = chips.reduce((a, [, v]) => a + v.n, 0);
          return (
            <div key={fe} className="flex flex-wrap items-center gap-1 mt-1.5">
              <span className={`text-2xs font-black px-1.5 py-1 rounded ${fe === 'F' ? 'text-emerald-300 bg-emerald-950/60' : 'text-dim-200 bg-ink-800/80'}`}>
                {fe === 'F' ? `풀 ${tot}` : `엠티 ${tot}`}
              </span>
              {chips.map(([lbl, v]) => {
                const key = `fe:${lbl}|${fe}`;
                const isRfChip = /RF|RH/.test(lbl);
                const on = cargoFilter === key;
                return (
                  <button key={key} onClick={() => setCargoFilter(on ? 'all' : key)}
                    className={`px-2 py-1 rounded text-2xs font-bold ${
                      on ? (fe === 'F' ? 'bg-emerald-700 text-white' : 'bg-ink-700 text-white')
                         : 'bg-ink-800 text-dim-300 hover:bg-ink-750'}`}>
                    {isRfChip
                      ? <span className="inline-flex items-center gap-0.5">
                          <Snowflake className={`w-3 h-3 ${fe === 'F' ? 'text-cyan-300' : 'text-dim-400'}`}/>
                          {lbl} {v.n}
                          {fe === 'F' && <span className="text-cyan-200/80">({v.n - v.t > 0 ? `온도${v.t}·없음${v.n - v.t}` : `온도${v.t}`})</span>}
                        </span>
                      : <>{lbl} {v.n}</>}
                  </button>
                );
              })}
            </div>
          );
        })}

        {/* 검수업체 필터 + POD 필터 */}
        {(ops.length > 1 || pods.length > 1) && (
          <div className="mt-2 pt-2 border-t border-line flex items-center gap-2 flex-wrap">
            {ops.length > 1 && (
              <div className="flex items-center gap-1">
                <span className="text-2xs text-dim-400 font-bold">검수업체:</span>
                <select value={opFilter} onChange={e => setOpFilter(e.target.value)}
                  className="bg-ink-800 border border-line rounded text-xxs mono text-dim-100 px-1.5 py-0.5">
                  <option value="all">전체</option>
                  {ops.map(op => <option key={op} value={op}>{op}</option>)}
                </select>
              </div>
            )}
            {pods.length > 1 && (
              <div className="flex items-center gap-1">
                <span className="text-2xs text-dim-400 font-bold">목적지:</span>
                <select value={podFilter} onChange={e => setPodFilter(e.target.value)}
                  className="bg-ink-800 border border-line rounded text-xxs mono text-dim-100 px-1.5 py-0.5">
                  <option value="all">전체</option>
                  {pods.map(pod => <option key={pod} value={pod}>{pod}</option>)}
                </select>
              </div>
            )}
            {(opFilter !== 'all' || podFilter !== 'all') && (
              <button onClick={() => { setOpFilter('all'); setPodFilter('all'); }}
                className="text-2xs text-amber-400 hover:text-amber-300 flex items-center gap-0.5">
                <X className="w-2.5 h-2.5"/>해제
              </button>
            )}
          </div>
        )}
      </div>

      {/* 카드 리스트 */}
      <div className="space-y-1.5">
        {filtered.length === 0 && (
          <div className="bg-ink-900 border border-line rounded-pill p-6 text-center text-dim-400 text-sm">
            필터 조건에 맞는 컨테이너 없음
          </div>
        )}
        {filtered.map(c => (
          <ContainerCard
            key={c.cn}
            c={mode === 'loading' && !compMap[c.cn] ? withAssignOf(c, recs) : c}
            voyageInfo={voyageInfo}
            comp={compMap[c.cn]}
            isXray={mode === 'discharge' && !!xrayMap[c.cn]}
            xraySeal={xraySeals?.[c.cn] || null}
            xSealCk={xSealCk.byCn[c.cn] || null}   // 4.88: X-RAY 실 점검(중복·앞 세 자리·자릿수)
            mode={mode}
            voyageKey={voyageKey}
            inspector={inspector}
            onOpenContainer={onOpenContainer}
            dupSeals={dupSeals}
          />
        ))}
      </div>
    </div>
  );
}

export function ContainerCard({ c, comp, isXray, xraySeal, xSealCk = null, mode, voyageKey, inspector, onOpenContainer, dupSeals = null, voyageInfo = null, extraActions = null }) {   // 3.9
  const [editingSeal, setEditingSeal] = useState(false);
  const [editingXSeal, setEditingXSeal] = useState(false);
  const [sealVal, setSealVal] = useState(c.sl || '');
  const [xSealVal, setXSealVal] = useState(xraySeal?.seal || '');
  const [xEsealVal, setXEsealVal] = useState(xraySeal?.eseal || '');
  //  3.9 감사: 초기값은 **계산된 봉인자**(사람 등록 · 조 등록 근무자)다. 저장된 sealer 만 보면 조 근무자가 보이는 컨의 체크가 꺼져 있어,
  //    전자봉인만 고쳐 저장해도 register:false 가 나가 «어제 조를 오늘 등록하면 채워진다»가 그 컨에서 영영 깨진다(감사 실측).
  const xRegisterInit = !!xraySealerOf(xraySeal, comp, voyageInfo);
  const [xRegister, setXRegister] = useState(xRegisterInit);   // 2.39: 「봉인자 등록」
  const xRegTouched = useRef(false);   // 3.9 재감사: 사람이 체크를 눌렀을 때만 봉인자를 건드린다(조 등록이 뒤늦게 와도 저장이 봉인자를 안 지움)
  // M3.74: confirm() → ConfirmModal
  const [confirmState, askConfirm] = useConfirm();
  // TallyOne 1.53: 결과 알림도 앱 안에서 — 브라우저 alert/confirm 은 뜨는 순간 화면이 멈춘다(실측 2026-08-11).
  const notify = (title, message) => askConfirm({ title, message, confirmLabel: '확인', cancelLabel: '닫기', onConfirm: () => {} });
  const [choiceState, askChoice] = useChoice();

  const isDone = !!comp;
  const isReefer = isReeferContainer(c);
  const hasTmp = c.tmp != null && String(c.tmp).trim() !== '';
  const isReeferF = isReefer && hasTmp;   // 1.45-01: 통합 판정(위 isReefer = isReeferContainer)
  const isDG = c.dg;
  // M5.79: 평택 적재 부킹 슬롯 (컨번호 미입력)
  const isBooking = isBookingSlot(c);

  //  4.49: 판정 한 벌(utils.sealCheckOf) — slOrig 는 신고 실(세관 값이 있으면 세관 · 세관 잘림이면 세관 값)
  const _sealK = sealCheckOf(c);
  const slOrig = _sealK.from;
  // TallyOne 1.8-03: '실오류'와 '자료 불일치'를 가른다.
  //   실오류 = 검수원이 **실물 봉인을 보고** 다르다고 판정한 것. 세관 신고 대상이라 붉은색.
  //     판정 근거는 sl_history(수정 이력)다. 종전엔 `sl !== sl_orig` 만 봐서, 리스트끼리
  //     달라도 실오류로 떴다(2026-08-04 STMJ 2643E SKHU8912132 실측).
  //   자료 불일치 = 리스트끼리 안 맞음. **아무도 실물을 안 봤다.** 검수 전에 확인할 신호.
  const sealError = _sealK.error;   // 4.49: 고친 기록 · 알려진 실 어느 것과도 다름(하나만 맞으면 맞음)
  // 2.05-06 (검수사 도메인 확정 «035634↔0035634 이거라면 실오류 입니다» — 2.05-05 의 앞 0 정규화 억제는
  //   **오판이라 철회**): 씰번호는 문자 그대로가 번호다 — 자릿수(앞 0)까지 다르면 다른 번호이고 실오류 사안.
  //   세관 신고(적하목록 #B1)와 자릿수까지 대조해야 한다(2719E 실측 — 세관 0035634 / RF 리스트 035634).
  //   ★ 4.49-02 (검수사 2026-10-25 «RF CONTAINER LIST는 단순하게 보면 됩니다 … 실번호는 본리스트에 있는걸 사용합니다») — 그 RF 리스트 035634 는 엑셀 숫자 칸 잘림이라
  //     실 자료로 안 친다(sealConflictOf). 앞자리 0 실오류는 세관 신고 값 쪽이 0 이 빠졌을 때만(utils.sealCheckOf zero).
  const _slcVals = [...new Set(sealConflictOf(c).map((h) => String(h.sl || '').trim().toUpperCase()))];   // 4.49-02: RF CONTAINER LIST 실은 뺀다(검수사 «실번호는 본리스트»)
  const sealConflict = !sealError && _slcVals.length > 1;
  // 1.76-05: 실번호 중복 — **두 컨에 한 실**(sealConflict 는 «한 컨에 두 실»로 축이 다르다).
  //   검수사 신고 2026-08-16 MAMP 631N — PH0570668 이 두 대에 들어간 채 둘 다 완료됐다.
  //   ⛔ sealError·sealConflict 와 달리 게이트를 걸지 않는다. 세 배지는 서로 다른 사고이므로
  //     같이 떠야 한다(sealConflict 가 sealError 뒤에 가려지는 기존 문제와 같은 실수를 반복하지 않는다).
  const dupPartners = dupSealPartners(c, dupSeals);
  const xSeal = xraySeal?.seal || '';
  //  ★ 4.88 — X-RAY 실은 한 벌(utils.xraySealCheckOf)만 본다 — 중복·앞 세 자리(다수와 다름)·자릿수(6자리 아님). 종전엔 처음 적은 값과 글자 그대로 달라도 «실오류»였다.
  const xSealError = !!(xSealCk && xSealCk.text);

  // 좌측 색깔 띠 (V37 typeBar)
  let typeBar = 'bg-ink-750';
  if (isBooking) typeBar = 'bg-amber-500';   // M5.79: 부킹 슬롯
  else if (isDG) typeBar = 'bg-red-500';
  else if (isReefer) typeBar = 'bg-cyan-500';
  else if (c.tk) typeBar = 'bg-orange-500';
  else if (c.fr || c.oog) typeBar = 'bg-purple-500';
  else if (c.fe === 'F') typeBar = 'bg-emerald-500';
  else typeBar = 'bg-dim-500';

  const handleComplete = async (e) => {
    e.stopPropagation();
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    if (isDone) {
      // TallyOne 1.53: **취소에는 뜻이 둘인데 종전엔 하나만 물었다.**
      //   검수사 확정 2026-08-12 — *"트윈으로 두 대를 들었으면, 앞 컨 기록이 틀렸다고
      //   뒤 컨이 배에서 내려오지는 않는다. 실물은 실려 있다."*
      //   그런데 여기서는 무조건 미완료로 되돌려, **배에 실려 있는 컨이 마감에서 안 실린 것으로 세어졌다.**
      //   그리고 반환값을 통째로 버려 원자리 점유(origOccupied)·실패(ok:false)를 아무도 몰랐다.
      const verb = mode === 'discharge' ? '양하확인' : '선적확인';
      const pick = await askChoice(doneCancelAskOf(mode, c.cn));   // 5.70-02: 물음 글 한 벌(utils) — 양하·선적 글이 다르다
      if (!pick) return;
      if (!canWorkNow()) { alert(workGateText('완료 취소')); return; }   // 3.51: 조회만은 보기만 — 조용히 사라지지 않게 먼저 말한다
      const r = await fbCancelComplete(voyageKey, mode, c.cn, { reason: pick });
      if (!r || r.ok === false) {
        { const _m = cancelFailNotice(c.cn, r); notify(_m.title, _m.body); }   // 5.38-01 (02d): 기록이 없어 못 한 취소는 사실대로(신호 탓 아님) — utils 한 벌
      } else if (r.keptCompleted) {
        notify('자리만 비웠습니다', `${c.cn}\n${verb}은 그대로 둡니다(실물은 배에 있음).\n실제 자리를 지정해 주세요.`);
      } else if (r.origOccupied) {
        notify('자리를 비웠습니다', `원래 자리에 ${r.origOccupied}가 있어 자리를 비웠습니다.\n자리를 지정해 주세요.`);
      }
    } else {
      // V8.09-06: XRAY 대상은 XRAY 실번호(seal) 입력 전까지 양하확인 차단.
      if (mode === 'discharge' && isXray && !String(xraySeal?.seal || '').trim()) {
        alert(`XRAY 실번호를 먼저 입력하세요.\n${c.cn}은 XRAY 대상으로 실번호 입력 전까지 양하확인할 수 없습니다.`);
        return;
      }
      // TallyOne 1.55: 마지막 인자는 **갱(호기)**. 검수사 원문 — *"장비를 바꿔서 해야 하는데
      //   4호기로 다함. 이걸로 제출하면 2호기에서 작업한 인원은 그날 인건비를 받지 못함."*
      //   갱은 prop 이 아니라 localStorage 한 벌(`getEquipNumber`)에서 읽는다 —
      //   헤더·가이드 작업·자연어 탭이 이미 쓰는 그 값이다. 누를 때 읽으므로 항상 최신이다.
      // 1.56: 갱 없이 완료 금지 — 조용한 미기록이 인건비 사고의 뿌리다.
      if (!canRecordWorkNow() && !(await askRecordSwitch('완료'))) return;   /* 5.26: 검수사 관리자면 그 자리 호기 창 */   // 3.51: 조회만은 보기만
      if (!getEquipNumber()) { alert(equipGateText()); return; }
      { const _np = loadingNoPosAsk(c, mode); if (_np && !window.confirm(_np)) return; }   // 3.58-05: 자리 없는 선적 완료
      await fbCompleteContainer(voyageKey, mode, c.cn, inspector, 'normal', '', getEquipNumber());
      speakDone(c);
    }
  };

  const handleSaveSeal = async (e) => {
    e?.stopPropagation();
    await fbUpdateRecordSeal(voyageKey, mode, c.cn, sealVal.trim(), inspector);
    setEditingSeal(false);
  };

  const handleSaveXSeal = async (e) => {
    e?.stopPropagation();
    await fbSetXraySeal(voyageKey, c.cn, xSealVal.trim(), xEsealVal.trim(), inspector,
                        xRegTouched.current && xRegister !== xRegisterInit ? { register: xRegister } : undefined);   // 2.39 · 3.9: 사람이 체크를 눌러 바꿨을 때만 봉인자를 건드린다
    setEditingXSeal(false);
  };

  const handleToggleXray = async (e) => {
    e.stopPropagation();
    if (mode !== 'discharge') return;
    await fbToggleXray(voyageKey, c.cn);
  };

  const handleCardClick = () => {
    if (editingSeal || editingXSeal) return;
    onOpenContainer?.(c);
  };

  return (
    <div onClick={handleCardClick}
      className={`bg-ink-900 border rounded-pill overflow-hidden transition cursor-pointer hover:bg-ink-750/50 flex ${
        sealError || xSealError ? 'border-red-700/60 bg-red-950/30' :
        c.lugg ? 'border-violet-500 border-2 bg-violet-950/25' :   /* 2.05-01 검수사 확정 «보라였으면 보라 박스로 — 수화물은 이적대상으로 안보게 정확히 인지» */
        isDone ? 'border-emerald-700/40 bg-emerald-950/20' :
        isXray ? 'border-purple-700/40 bg-purple-950/20' :
        'border-line'
      }`}>
      {/* 좌측 색깔 띠 */}
      <div className={`w-1.5 ${typeBar} flex-shrink-0`}/>

      <div className="flex-1 p-3 sm:p-2.5 min-w-0 min-h-[72px] sm:min-h-[64px] flex flex-col justify-center">
        <div className="flex items-start gap-2">
          {/* 완료 버튼 */}
          <button onClick={handleComplete}
            className={`flex-shrink-0 w-11 h-11 sm:w-9 sm:h-9 rounded-pill flex items-center justify-center font-black ${
              isDone ? 'bg-emerald-700 text-emerald-100' : 'bg-ink-800 text-dim-400 hover:bg-ink-750'
            }`}>
            {isDone ? <Check className="w-6 h-6 sm:w-5 sm:h-5"/> : '✓'}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              {isBooking ? (
                <>
                  <span className="font-black text-sm text-amber-300 mono">📝 대기</span>
                  <span className="text-2xs text-amber-400/80 font-bold">컨번호 입력대기</span>
                </>
              ) : (
                <>
                  <CnText cn={c.cn} where="row" />
                </>
              )}
              {sealError && (
                <span className="bg-red-700/80 text-red-50 bdg font-black">
                  <AlertOctagon className="w-2.5 h-2.5"/>실오류
                </span>
              )}
              {xSealError && (
                <span className="bg-rose-700/80 text-rose-50 bdg font-black" title={xSealCk.text}>
                  <AlertOctagon className="w-2.5 h-2.5"/>X-RAY 실 확인
                </span>
              )}
              {/* 1.76-05: 시프팅 — 이 컨은 «양하 처리»가 되는 작업 항목이다(표시 전용이 아니다).
                    검수사 확정 2026-08-16: *"앱에서 양하처리 되어야 합니다."* 어디서 어디로 가는지 같이 보여 준다. */}
              {c._shift && (
                <span className="bg-sky-700/90 text-sky-50 bdg font-black"
                  title={`시프팅(재적부) — 크레인이 두 번 듭니다. ${c._shiftFrom || '?'} 에서 내려 ${c._shiftTo || '?'} 에 싣습니다. 양하·선적 대수에는 안 들고 시프팅 리스트에서 따로 셉니다(4.16).`}>
                  ◆ 시프팅 {c._shift === 'out' ? '내림' : '실음'}
                  {c._shiftFrom && c._shiftTo ? ` ${shiftPosLabel(c._shiftFrom)}→${shiftPosLabel(c._shiftTo)}` : ''}
                </span>
              )}
              {/* 4.48 — 선사 지시 본선 잔류(평택에서 안 내림) · 아래 평택 컨을 막으면 시프팅 예보(노란 ◆) */}
              {c._keep && (
                <span className="bg-yellow-500 text-ink-950 bdg font-black" data-keep-chip="1"
                  title={`선사 지시 — 본선 잔류(${c._keep.pod} 양하)${c._keep.mailAt ? ` · 선사 메일 ${c._keep.mailAt}` : ''} · 예정(확정 아님) — 평택 양하 대수는 자료대로`}>
                  🟡 본선 잔류 {c._keep.pod}
                </span>
              )}
              {dupPartners.length > 0 && (
                <span className="bg-rose-700/90 text-rose-50 bdg font-black"
                  title={`이 실번호가 다른 컨테이너에도 들어 있습니다 — ${dupPartners.join(' / ')}. 양쪽 모두 실물 확인.`}>
                  🔒 실번호 중복 {dupPartners.map(x => (x || '')).join('·')}
                </span>
              )}
              {sealConflict && (
                /* 4.23 2차: 실번호 둘이 길어 «크게»에서 칸 밖으로 잘렸다(390px 6px · 360px 36px) — 좁으면 두 줄로 */
                <span className="bg-amber-700/80 text-amber-50 bdg font-black max-w-full !h-auto min-h-[22px] sm:min-h-[20px] !py-0.5 !whitespace-normal !leading-tight break-words"
                  title={`리스트마다 실번호가 다릅니다 — ${sealConflictOf(c).map(h => h.sl + (h.src ? ` (${h.src})` : '')).join(' / ')}`}>
                  ⚠ 실번호 불일치 {_slcVals.join('↔')}
                </span>
              )}
              <span className={`bdg mono font-bold ${
                c.fe === 'F' ? 'bg-emerald-700 text-emerald-100' :
                c.fe === 'E' ? 'bg-ink-700 text-dim-100' :
                'bg-amber-800/60 text-amber-200 border border-amber-600/40'
              }`}>{c.fe || '⚠?'}</span>
              <span className="bdg mono font-bold bg-blue-900 text-blue-300">{isoToLabel(c.iso) || c.tp || ''}</span>
              {isXray && <span className="bg-purple-700/60 text-purple-100 bdg font-black">🔍 XRAY</span>}
              {/* V9.03: 긴급/수화물 — 예보(CLL 메일) 컨번호 마커. 카고플랜의 ▲·보라테두리와 짝. */}
              {c.urgent && <span className="bg-rose-600 text-rose-50 bdg font-black">▲ 긴급</span>}
              {c.lugg && <span className="bg-violet-700 text-violet-50 bdg font-black border border-violet-300/60">🧳 수화물 — 이적 아님{c.luggSeal ? ` · 실 ${c.luggSeal}` : ''}</span>}
              {/* 2.06-04 (검수사 «있기는 하되 내릴지는 모르는 미정상태 — 카톡이나 메시지가 오면 그때 확정»):
                  덱 전용 수화물은 미정 배지 + [양하 확정] 버튼. 확정하면 총계 편입, [미정으로]로 되돌림. */}
              {c._deckOnly && <span className="bg-ink-750 text-dim-100 bdg font-bold border border-line-strong">⏳ 내릴지 미정</span>}
              {c._deckOnly && (
                <button onClick={async (e) => { e.stopPropagation();
                    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
                    if (window.confirm(`${c.cn} — 양하 확정할까요? (카톡·메시지로 통보받은 경우)`))
                      await fbSetLuggConfirm(voyageKey, mode, c.cn, inspector); }}
                  className="bg-violet-800 hover:bg-violet-700 text-violet-100 bdg font-black border border-violet-400/60">양하 확정</button>
              )}
              {c._luggConfirmed && (
                <button onClick={async (e) => { e.stopPropagation();
                    if (window.confirm(`${c.cn} — 다시 미정으로 되돌릴까요?`))
                      await fbCancelLuggConfirm(voyageKey, mode, c.cn); }}
                  className="bg-ink-800 hover:bg-ink-750 text-dim-200 bdg font-bold border border-line-strong">✔ 양하 확정됨 · 미정으로</button>
              )}
              {isDG && <span className="bg-red-700/60 text-red-100 bdg font-black"><AlertTriangle className="w-2.5 h-2.5 inline mr-0.5"/>DG{c.un ? ` UN${c.un}` : ''}</span>}
              {/* 1.86 (검수사 확정 «풀만 눈꽃표시 색을 넣어주시고 엠티는 눈꽃을 회색 처리»):
                  엠티 리퍼는 전원을 안 꽂아 잴 것이 없다 — 회색 눈꽃으로 가라앉히고, 풀만 색(온도 뱃지). */}
              {isReefer && (c.fe === 'E'
                ? <span className="bg-ink-800 text-dim-400 bdg font-bold border border-line-strong"><Snowflake className="w-2.5 h-2.5"/>RF</span>
                : hasTmp
                  ? <span className="bg-cyan-600 text-cyan-50 text-2xs px-1.5 py-0.5 rounded font-black flex items-center gap-0.5"><Snowflake className="w-2.5 h-2.5"/>RF {degText(c.tmp)}</span>
                  : <span className="bg-cyan-900/70 text-cyan-300 bdg font-bold border border-cyan-700/50"><Snowflake className="w-2.5 h-2.5"/>RF</span>)}
              {c.fr && <span className="bg-orange-700/60 text-orange-100 bdg font-black">FR</span>}
              {c.ot && <span className="bg-yellow-700/60 text-yellow-100 bdg font-black">OT</span>}
              {c.tk && <span className="bg-pink-700/60 text-pink-100 bdg font-black">TK</span>}
            </div>

            {/* 위치 + 무게 + 검수업체 + POD 강조 */}
            <div className="flex items-center gap-2 mt-1 text-2xs mono flex-wrap">
              {(c.bay || c.deckPos) && <span className="text-amber-200 font-bold">{fmtPos(c)}</span>}
              {/* ★ 4.23-01 2차: 보이는 자리 = 저장되는 자리 — 줄의 자리는 계획 그대로 두고, [완료]가 다른 자리를 적으면 그 자리를 같은 낱말로 붙인다(가이드 카드·큰 카드·상세와 같다) */}
              {mode === 'loading' && !comp && c.bay_assign && (() => {
                const ls = loadingSlotOf(c);
                if (ls.kind === 'swap') return <span className="text-sky-300 font-bold">🔄 맞교환 자리 {ls.pos}</span>;
                if (ls.kind === 'assign') return <span className="text-sky-300 font-bold">지정 자리 {ls.pos}</span>;
                if (ls.kind === 'swapWarn') return <span className="text-orange-300 font-bold">⚠ 자리 미정 — 규격·풀엠티·항구가 다른 맞교환</span>;
                return null;
              })()}
              {c.wt > 0 && <span className="text-dim-300">{formatWt(c.wt)}</span>}
              {c.op && <span className="bg-ink-800 px-1 py-0.5 rounded text-dim-200 font-bold">{c.op}</span>}
              {c.pol && <span className="text-dim-400">POL <span className="text-dim-200">{c.pol}</span></span>}
              {c.pod && (
                <span className="text-dim-400">
                  POD <span className={mode === 'loading' ? 'text-amber-300 font-bold' : 'text-dim-200'}>{c.pod}</span>
                </span>
              )}
              {completedByLabel(comp, voyageInfo) && <span className="text-emerald-400">[{completedByLabel(comp, voyageInfo)}]</span>}   {/* 3.16: 완료자 표기 한 벌 */}
            </div>

            {/* 실번호 (원본 vs 실제) */}
            <div className="flex items-center gap-1 mt-1 flex-wrap">
              <span className="text-2xs text-dim-400">실:</span>
              {editingSeal ? (
                <div onClick={e => e.stopPropagation()} className="flex items-center gap-1">
                  <input type="text" value={sealVal}
                    onChange={e => setSealVal(e.target.value.toUpperCase())}
                    className="bg-ink-800 border border-amber-600 rounded px-1.5 py-0.5 text-xxs mono text-amber-200 w-32 focus:outline-none"
                    autoFocus
                    onKeyDown={e => e.key === 'Enter' && handleSaveSeal(e)}/>
                  <button onClick={handleSaveSeal} className="text-emerald-400 text-xs px-1">저장</button>
                  <button onClick={(e) => { e.stopPropagation(); setEditingSeal(false); setSealVal(c.sl || ''); }} className="text-dim-400 text-xs px-1">×</button>
                </div>
              ) : (
                <button onClick={(e) => { e.stopPropagation(); setEditingSeal(true); setSealVal(c.sl || ''); }} className="flex items-center gap-1 text-xxs mono">
                  {sealError && _sealK.mark && !_sealK.edited ? (
                    <span className="text-amber-200 font-bold"><SealMarked mark={_sealK.mark} /></span>
                  ) : sealError ? (
                    <>
                      <span className="text-dim-400 line-through">{slOrig}</span>
                      <span className="text-red-400 mx-0.5">→</span>
                      <span className="text-red-300 font-black">{_sealK.mark ? <SealMarked mark={_sealK.mark} /> : (_sealK.actual || c.sl)}</span>
                    </>
                  ) : (
                    // M3.88.1: 엠티 컨이고 sl이 짧으면(<5자) 의심값으로 무시 → "엠티" 표시
                    c.sl && (c.fe !== 'E' || c.sl.length >= 5) ? (
                      <span className="text-amber-200 font-bold">{_sealK.edited ? c.sl : (_sealK.big || c.sl)}</span>
                    ) : c.fe === 'E' ? (
                      <span className="text-dim-200">📦 엠티{c.sl && c.sl.length < 5 ? ` (sl="${c.sl}" 무시)` : ''}</span>
                    ) : (
                      <span className="text-dim-500 italic">미입력</span>
                    )
                  )}
                  <Edit3 className="w-3 h-3 text-dim-500"/>
                </button>
              )}
            </div>
            {!editingSeal && <SealKnownLine c={c} size="xs" asWritten />}

            {/* X-RAY 봉인 */}
            {mode === 'discharge' && isXray && (
              <div className="flex items-center gap-1 mt-1 flex-wrap">
                <span className="text-2xs text-purple-400">XRAY:</span>
                {editingXSeal ? (
                  <div onClick={e => e.stopPropagation()} className="flex items-center gap-1 flex-wrap">
                    <input type="text" value={xSealVal}
                      onChange={e => setXSealVal(e.target.value.toUpperCase())}
                      placeholder="세관"
                      className="bg-ink-800 border border-purple-600 rounded px-1.5 py-0.5 text-xxs mono text-purple-200 w-20 focus:outline-none"
                      autoFocus/>
                    <input type="text" value={xEsealVal}
                      onChange={e => setXEsealVal(e.target.value.toUpperCase())}
                      placeholder="전자"
                      className="bg-ink-800 border border-purple-600 rounded px-1.5 py-0.5 text-xxs mono text-purple-200 w-20 focus:outline-none"
                      onKeyDown={e => e.key === 'Enter' && handleSaveXSeal(e)}/>
                    {/*  2.39: 체크해야 출력물에 봉인자가 찍힌다(검수사 «봉인을 다 못할수도 있기 때문»). */}
                    <label className="flex items-center gap-1 cursor-pointer select-none">
                      <input type="checkbox" checked={xRegister} onChange={e => { xRegTouched.current = true; setXRegister(e.target.checked); }}
                        className="w-3.5 h-3.5 accent-emerald-500"/>
                      <span className="text-3xs text-dim-300">봉인자</span>
                    </label>
                    <button onClick={handleSaveXSeal} className="text-emerald-400 text-xs px-1">저장</button>
                    <button onClick={(e) => { e.stopPropagation(); setEditingXSeal(false); setXSealVal(xraySeal?.seal || ''); setXEsealVal(xraySeal?.eseal || ''); setXRegister(xRegisterInit); xRegTouched.current = false; }} className="text-dim-400 text-xs px-1">×</button>
                  </div>
                ) : (
                  <button onClick={(e) => { e.stopPropagation(); setEditingXSeal(true); setXSealVal(xraySeal?.seal || ''); setXEsealVal(xraySeal?.eseal || ''); setXRegister(xRegisterInit); xRegTouched.current = false; }} className="flex items-center gap-1 text-xxs mono">
                    {xSealError ? (
                      <>
                        <span className="text-red-300 font-black">{xSeal}</span>
                        <span className="text-red-400 ml-1">{xSealCk.text}</span>
                      </>
                    ) : (
                      <span className={xSeal ? 'text-purple-200 font-bold' : 'text-dim-500 italic'}>
                        {xSeal || '미입력'}
                        {xraySeal?.eseal && <span className="text-cyan-300"> / {xraySeal.eseal}</span>}
                        {xraySealerOf(xraySeal, comp, voyageInfo) && <span className="text-emerald-300"> · 봉인자 {xraySealerOf(xraySeal, comp, voyageInfo)}</span>}
                      </span>
                    )}
                    <Edit3 className="w-3 h-3 text-dim-500"/>
                  </button>
                )}
              </div>
            )}
          </div>

          {mode === 'discharge' && (
            <button onClick={handleToggleXray}
              className={`flex-shrink-0 px-2 py-1 rounded text-2xs font-black ${
                isXray ? 'bg-purple-700 text-purple-100' : 'bg-ink-800 text-dim-400 hover:bg-ink-750'
              }`}>
              🔍
            </button>
          )}
        </div>
        {extraActions && <div onClick={e => e.stopPropagation()}>{extraActions({ complete: handleComplete, isDone })}</div>}{/* 5.73: 새 찾기 장의 결과 카드 큰 단추 — 저장은 위 handleComplete 그대로 */}
      </div>

      {/* M3.74: confirm() → ConfirmModal
          TallyOne 1.53: 모달 클릭이 카드로 번져 상세창까지 같이 열리던 것을 여기서 막는다. */}
      <div onClick={e => e.stopPropagation()}>
        <ConfirmModal {...confirmState} />
        <ChoiceModal {...choiceState} />
      </div>
    </div>
  );
}
