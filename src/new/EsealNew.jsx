// 엠티실 구간 카드의 새 그림 — 훅·저장이 없다. 값은 문패(pages/voyageParts.jsx)가 속(voyage/useEseal.js)에서 받아 준다.
import React from 'react';
import { canWorkNow, activeChoiceName } from '../workChoice.js';
import EsealPhotoModal from '../components/EsealPhotoModal.jsx';
import { esealSheetHTML } from '../esealSheet.js';
import { downloadEsealSheetXlsx } from '../components/EmptySealReport.jsx';
import { isExecOnly } from '../staffList.js';
import { logOutput } from '../activityLog.js';

export default function EsealNew({ voyageKey, info, inspector, has, edit, setEdit, rows, setRows, showList, setShowList, showPhoto, setShowPhoto, saving, save, dist, esealSheetArgs }) {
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
            const sheetArgs = esealSheetArgs;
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
