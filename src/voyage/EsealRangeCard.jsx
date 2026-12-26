// 엠티실 구간 카드(옛·새가 함께 씀) — 그대로 옮김.
import React, { useState } from 'react';
import { fbSetSimple } from '../firebase.js';
import { canWorkNow, activeChoiceName } from '../workChoice.js';
import EsealPhotoModal from '../components/EsealPhotoModal.jsx';
import { esealSheetHTML } from '../esealSheet.js';
import { downloadEsealSheetXlsx } from '../components/EmptySealReport.jsx';
import { isExecOnly } from '../staffList.js';
import { logWork, logOutput } from '../activityLog.js';

// 옛 BayTab 제거 (BayPlan 컴포넌트로 대체됨)

// === LOLO 탭 (V8.06) ===
// RIZHAO ORIENT 등 RORO/LOLO 혼용선 전용. 베이 그림 없이 리스트로 검수.
//   기존 ContainerList·ContainerDetailModal·firebase 함수를 그대로 재사용.
//   "조회·실체크한 것만 누적" — 검수사가 실제 처리(완료)한 컨만 누적분으로 모음.
// 1.87 (검수사 확정): 엠티실 범위 카드 — ATPR(WEIHAI 부착) 선적에서 «이번 항차 엠티실은 몇 번 실부터
//   ~ 몇 번 실까지입니까?» 를 묻고 구간(복수)을 저장한다. 입력되면 부착 현황·잔여 실 정리를 보여준다.
export default function EsealRangeCard({ voyageKey, info, inspector, voyInfo }) {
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
  return (
    <div className="bg-teal-950/40 border border-teal-700/50 rounded-pill p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div className="text-xs2 font-bold text-teal-200">🔖 엠티실 부착 — 대상 {info.targets.length}대</div>
        {has && !edit && !isExecOnly(activeChoiceName()) && (   /* 5.54 임원진은 구간을 고치지 않는다 */
          <button onClick={() => { setRows(info.ranges.map(r => ({ ...r }))); setEdit(true); }}
            className="text-2xs text-teal-400 underline">수정</button>
        )}
      </div>
      <div className="text-xxs text-teal-300/90">베이별: {dist || '위치 미상'}</div>
      {(!has || edit) ? (
        <div className="space-y-1.5">
          <div className="text-xs2 text-teal-100 font-bold">이번 항차 엠티실은 몇 번 실부터 ~ 몇 번 실까지입니까?</div>
          <div className="text-2xs text-teal-400/80">실은 6자리 — 100개가 넘어 앞 세 자리가 바뀌면 [+ 구간 추가]로 나눠 넣으세요.</div>
          {rows.map((r, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <input value={r.from} inputMode="numeric" placeholder="036601"
                onChange={e => setRows(a => a.map((x, j) => (j === i ? { ...x, from: e.target.value.replace(/\D/g, '') } : x)))}
                className="flex-1 bg-ink-800 border border-line rounded px-2 py-1.5 text-sm mono text-center text-teal-100"/>
              <span className="text-teal-400">~</span>
              <input value={r.to} inputMode="numeric" placeholder="036700"
                onChange={e => setRows(a => a.map((x, j) => (j === i ? { ...x, to: e.target.value.replace(/\D/g, '') } : x)))}
                className="flex-1 bg-ink-800 border border-line rounded px-2 py-1.5 text-sm mono text-center text-teal-100"/>
              {rows.length > 1 && (
                <button onClick={() => setRows(a => a.filter((_, j) => j !== i))} className="text-red-400 text-xs px-1">✕</button>
              )}
            </div>
          ))}
          <div className="flex gap-2">
            <button onClick={() => setRows(a => [...a, { from: '', to: '' }])}
              className="flex-1 py-2 rounded bg-ink-800 border border-line-strong text-dim-200 text-xs font-bold">+ 구간 추가</button>
            <button onClick={save} disabled={saving}
              className="flex-1 py-2 rounded bg-teal-700 hover:bg-teal-600 text-white text-xs font-bold">{saving ? '저장 중…' : '저장'}</button>
          </div>
        </div>
      ) : (
        <div className="space-y-1.5">
          <div className="text-xxs mono text-teal-100">
            실 {info.ranges.map(r => `${r.from}~${r.to}`).join(' · ')} — 배정 {info.pool.length}개
          </div>
          <div className="text-xxs text-teal-300">
            부착 {info.usedPairs.length} / 대상 {info.targets.length} · <b>잔여 실 {info.remain.length}개</b>
          </div>
          {canWorkNow() && (
            <button onClick={() => setShowPhoto(true)}
              className="w-full py-2 rounded bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold">📷 엠티실 기록지 사진으로 넣기</button>
          )}
          {(() => {
            //  3.60-01 (검수사 2026-09-24 «엠티실 양식없이 단순 정리 리스트만 보여줍니다» · «수기로 기록한 양식처럼 만들어서 엑셀파일도 받을수 있게») — 현장 종이 양식 그대로 실을 채워 인쇄·엑셀
            const sheetArgs = () => {
              const sealOf = {}; for (const u of info.usedPairs) sealOf[u.cn] = u.seal;
              const pods = {}; for (const c of info.targets) { const p = String(c.pod || '').toUpperCase(); if (p) pods[p] = (pods[p] || 0) + 1; }
              const pod = Object.entries(pods).sort((a, b) => b[1] - a[1]).map(([p]) => p)[0] || '';
              const d = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
              return { vsl: String(voyInfo?.vslFull || voyInfo?.vsl || '').toUpperCase(), voy: voyInfo?.voy_l || voyInfo?.voy || '', pod, date: d,
                rows: info.targets.map(c => ({ cn: c.cn, iso: c.iso, seal: sealOf[c.cn] || '' })), remain: [] };   // 검수사 2026-09-24 «엠티실에서 잔여실은 표기 안합니다»
            };
            return (
              <div className="flex gap-2">
                <button onClick={() => {
                    const w = window.open('', '_blank', 'width=900,height=1200');
                    if (!w) { alert('팝업 차단을 해제해주세요'); return; }
                    w.document.write(esealSheetHTML(sheetArgs())); w.document.close();
                    logOutput('씰체결 작업 리스트', { voyageKey, mode: 'loading' }, '인쇄');
                  }}
                  className="flex-1 py-2 rounded bg-teal-800/70 hover:bg-teal-700 text-teal-100 text-xs font-bold">🖨 씰체결 작업 리스트 인쇄</button>
                <button onClick={async () => { try { await downloadEsealSheetXlsx(sheetArgs()); logOutput('씰체결 작업 리스트', { voyageKey, mode: 'loading' }, '엑셀'); } catch (e) { alert('엑셀 만들기 실패: ' + (e?.message || e)); } }}
                  className="flex-1 py-2 rounded bg-teal-800/70 hover:bg-teal-700 text-teal-100 text-xs font-bold">📥 같은 양식 엑셀</button>
              </div>
            );
          })()}
          {showPhoto && <EsealPhotoModal voyageKey={voyageKey} info={info} inspector={inspector} onClose={() => setShowPhoto(false)} />}
          <button onClick={() => setShowList(v => !v)}
            className="w-full py-2 rounded bg-teal-800/70 hover:bg-teal-700 text-teal-100 text-xs font-bold">
            {showList ? '접기' : '🔖 엠티실 정리 리스트 (제출용)'}
          </button>
          {showList && (() => {
            const usedTxt = info.usedPairs
              .slice().sort((a, b) => a.seal.localeCompare(b.seal))
              .map(u => `${u.seal}  ${u.cn}`).join('\n');
            const remainTxt = info.remain.join('\n');
            const full = `【엠티실 정리 — 부착 ${info.usedPairs.length} / 배정 ${info.pool.length}】\n${usedTxt}\n\n【잔여 실 ${info.remain.length}개】\n${remainTxt}`;
            return (
              <div className="space-y-1.5">
                <textarea readOnly value={full} rows={10}
                  className="w-full bg-ink-950 border border-line rounded p-2 text-2xs mono text-dim-100"/>
                <button onClick={() => { try { navigator.clipboard.writeText(full); alert('복사됐습니다'); } catch (e) { /* 무시 */ } }}
                  className="w-full py-2 rounded bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold">📋 복사 (카톡 제출용)</button>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
