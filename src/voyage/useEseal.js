// 엠티실 구간 카드의 속 — 상태·훅·판정·저장 한 벌(옛·새 그림이 함께 씀). 그림은 문패(pages/voyageParts.jsx)가 고른다.
import React, { useState } from 'react';
import { fbSetSimple } from '../firebase.js';
import { logWork } from '../activityLog.js';

// 옛 BayTab 제거 (BayPlan 컴포넌트로 대체됨)

// === LOLO 탭 (V8.06) ===
// RIZHAO ORIENT 등 RORO/LOLO 혼용선 전용. 베이 그림 없이 리스트로 검수.
//   기존 ContainerList·ContainerDetailModal·firebase 함수를 그대로 재사용.
//   "조회·실체크한 것만 누적" — 검수사가 실제 처리(완료)한 컨만 누적분으로 모음.
// 1.87 (검수사 확정): 엠티실 범위 카드 — ATPR(WEIHAI 부착) 선적에서 «이번 항차 엠티실은 몇 번 실부터
//   ~ 몇 번 실까지입니까?» 를 묻고 구간(복수)을 저장한다. 입력되면 부착 현황·잔여 실 정리를 보여준다.
export default function useEseal({ voyageKey, info, inspector, voyInfo }) {
  const has = info.ranges.length > 0;
  const [edit, setEdit] = useState(false);
  const [rows, setRows] = useState(() => (has ? info.ranges.map(r => ({ ...r })) : [{ from: '', to: '' }]));
  const [showList, setShowList] = useState(false);
  const [showPhoto, setShowPhoto] = useState(false);   // 3.60: 엠티실 기록지 사진
  const [saving, setSaving] = useState(false);
  const save = async () => {
    const list = rows.map(r => ({ from: String(r.from).trim(), to: String(r.to).trim() }))
      .filter(r => /^\d{4,8}$/.test(r.from) && /^\d{4,8}$/.test(r.to) && parseInt(r.to, 10) >= parseInt(r.from, 10));
    if (!list.length) { alert('구간을 확인하세요 — 예: 521001 ~ 522000'); return; }
    //  3.60-19 (다수결 V7): 앞 0 이 있는 실(실측 ATPR 2643W 036601~036700)은 앞 0 까지 그대로 쳐야 기록 실과 맞는다 — from/to 자릿수가 다르면 앞 0 을 빠뜨린 것.
    const _mis = list.find(r => r.from.length !== r.to.length);
    if (_mis) { alert(`구간 ${_mis.from} ~ ${_mis.to} — 시작과 끝의 자릿수가 다릅니다. 실번호를 앞 0 까지 그대로 치세요(예: 036601 ~ 036700).`); return; }
    setSaving(true);
    try {
      //  3.60-06: fbSetSimple 은 실패를 false 로 돌려준다 — 종전엔 그 값을 안 봐 실패해도 «저장됨»으로 닫혔다.
      if (!(await fbSetSimple(`voyages/${voyageKey}/loading/esealRanges`, { list, by: inspector || '', at: Date.now() }))) throw new Error('저장이 안 됐어요 — 신호를 확인하고 다시 눌러 주세요');
      logWork('엠티실 구간 입력', { voyageKey, mode: 'loading' });
      setEdit(false);
    } catch (e) { alert('저장 실패: ' + (e?.message || e)); }
    setSaving(false);
  };
  const bays = Object.keys(info.byBay).filter(k => k !== '?').map(Number).sort((a, b) => a - b);
  const dist = bays.map(b => {
    const v = info.byBay[b];
    const p = [v.s20 ? `20×${v.s20}` : null, v.s40 ? `40×${v.s40}` : null].filter(Boolean).join(' ');
    return `${b}(${p})`;
  }).join(' · ');
  const esealSheetArgs = () => {
              const sealOf = {}; for (const u of info.usedPairs) sealOf[u.cn] = u.seal;
              const pods = {}; for (const c of info.targets) { const p = String(c.pod || '').toUpperCase(); if (p) pods[p] = (pods[p] || 0) + 1; }
              const pod = Object.entries(pods).sort((a, b) => b[1] - a[1]).map(([p]) => p)[0] || '';
              const d = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
              return { vsl: String(voyInfo?.vslFull || voyInfo?.vsl || '').toUpperCase(), voy: voyInfo?.voy_l || voyInfo?.voy || '', pod, date: d,
                rows: info.targets.map(c => ({ cn: c.cn, iso: c.iso, seal: sealOf[c.cn] || '' })), remain: [] };   // 검수사 2026-09-24 «엠티실에서 잔여실은 표기 안합니다»
            };
  return { voyageKey, info, inspector, has, edit, setEdit, rows, setRows, showList, setShowList, showPhoto, setShowPhoto, saving, save, dist, esealSheetArgs };
}
