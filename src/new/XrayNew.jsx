// X-RAY 새 그림의 값 잇기 — MRN 칸·검수예정 칸을 만들어 새 화면(src/xray2)에 값과 함수를 넘긴다. 저장·판정은 src/xray/useXray.js 한 벌.
import React from 'react';
import Xray2 from '../xray2/Xray2.jsx';

export default function XrayNew(v) {
  const {
    voyageKey, mode, inspector, containers, onOpenContainer, onBack, info, head, rows, shown, rowsRef, counts,
    kinds, kindFilter, setKindFilter, q, setQ, sealedCount, pages, printList, writeXray, posOf, canEdit,
    viewOnly, exec, canWork, myName, partner, setPartner, partner2, setPartner2, restRows, mineCount, bulk,
    setBulk, onRestClick, registerRest, sealerChoices, mrnEdit, setMrnEdit, mrnBusy, saveMrn, mrnWarn, mrnField,
    uploadInspectCheck, icMsg,
  } = v;

  const mrnBlock = !!rows.length && (mrnEdit !== null ? (
        <div className="rounded-pill border border-amber-500/40 bg-amber-500/10 px-3 py-2 space-y-1.5">
          <div className="text-xxs font-bold text-amber-200">
            MRN {mode === 'loading' ? '(출항 · E 로 끝남)' : '(입항 · I 로 끝남)'} — 서류 머리표에 찍힙니다
          </div>
          <div className="flex items-center gap-2">
            <input autoFocus value={mrnEdit} disabled={mrnBusy}
              onChange={(e) => setMrnEdit(e.target.value.toUpperCase())}
              onKeyDown={(e) => { if (e.key === 'Enter') saveMrn(mrnEdit); if (e.key === 'Escape') setMrnEdit(null); }}
              placeholder="예: 26SNKO3084I"
              className="flex-1 bg-ink-800 border border-amber-500 rounded px-2 py-1.5 mono text-amber-100 outline-none"/>
            <button onClick={() => saveMrn(mrnEdit)} disabled={mrnBusy}
              className="px-3 py-1.5 rounded-pill text-xs font-bold bg-amber-700 hover:bg-amber-600 disabled:opacity-50 text-white">저장</button>
            <button onClick={() => setMrnEdit(null)} disabled={mrnBusy}
              className="px-2 py-1.5 rounded-pill text-xs bg-ink-800 text-dim-300">취소</button>
          </div>
          {!!mrnWarn(mrnEdit) && <div className="text-2xs text-rose-300">⚠ {mrnWarn(mrnEdit)}</div>}
        </div>
      ) : !head.mrn ? (
        /* ★ 2.90 — «없다»고 단정하지 않는다(§0-Y-2). 어디를 봤는지·왜 못 찾았는지·무엇을 하면 되는지. */
        /*  ⚠ 2.90-01 (코드 감사 지적) — 찾은 값을 **입력칸에 미리 채우지 않는다.**
            cand 는 레그가 어긋나 버린 값(예: 양하 서류인데 출항 E 번호)이고, 손입력은 레그 검사를
            일부러 안 건다(2.77). 미리 채우면 경고 한 줄을 지나쳐 저장 → 세관 서류에 반대 레그가 나간다
            (2.71 이 고친 그 병). 보여는 주되 넣는 것은 검수사가 직접 친다. */
        <button onClick={() => setMrnEdit('')} disabled={!voyageKey}
          className="w-full text-left rounded-pill border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xxs text-amber-200 disabled:opacity-60 space-y-0.5">
          <div className="font-bold">⚠ MRN 을 못 찾았습니다 — {head.mrnDiag?.why || '어디에도 없습니다'}</div>
          {!!head.mrnDiag?.cand && (
            <div className="text-amber-100">찾은 값: <b className="mono">{head.mrnDiag.cand}</b> — 이 서류의 번호가 아닙니다. 맞는 번호를 직접 쳐 넣으십시오.</div>
          )}
          <div className="text-amber-300/90">{head.mrnDiag?.how || '여기를 눌러 적어 넣으십시오.'}</div>
          <div className="text-2xs text-amber-400/70">본 곳: {head.mrnDiag?.looked || 'PORT-MIS · 항차 손입력'}</div>
        </button>
      ) : (
        <div className="flex items-center gap-2 text-xxs text-dim-300">
          <span>MRN <b className="mono text-dim-100">{head.mrn}</b></span>
          {!!info[mrnField] && <span className="text-2xs text-amber-300">· 손으로 적은 값{info[`${mrnField}By`] ? ` (${info[`${mrnField}By`]})` : ''}</span>}
          <button onClick={() => setMrnEdit(head.mrn || '')} disabled={!voyageKey}
            className="px-2 py-0.5 rounded-pill bg-ink-800 hover:bg-ink-700 text-dim-200 disabled:opacity-50">고치기 ✏</button>
        </div>
      ));
  const icBlock = mode === 'discharge' && (
        <div className="text-2xs text-dim-300 space-y-0.5">
          {head.mrn && <div>번호 출처: {head.mrnSrc === 'hand' ? '손으로 적은 값' : head.mrnSrc === 'list' ? '세관 검수예정 목록' : 'PORT-MIS'}{head.mrnConflict ? <span className="text-rose-300"> · ⚠ PORT-MIS 번호({head.mrnConflict})와 다릅니다</span> : ''}</div>}
          {head.icStatus && <div className="text-sky-200">서류 상태: {head.icStatus}</div>}
          {canWork && (   /* 조회만은 쓰는 단추를 안 그린다(3.55-01) */
            <label className="inline-flex items-center gap-1 px-2 py-1 rounded-pill bg-ink-800 border border-sky-600 text-sky-200 font-bold cursor-pointer">
              📥 검수예정 목록 올리기(xls)
              <input type="file" accept=".xls,.xlsx" className="hidden" onChange={uploadInspectCheck} />
            </label>
          )}
          {icMsg && <span className="ml-2 text-amber-200">{icMsg}</span>}
        </div>
      );
  return (
    <Xray2 voyageKey={voyageKey} mode={mode} info={info} head={head} rows={rows} shown={shown} rowsRef={rowsRef}
      counts={counts} kinds={kinds} kindFilter={kindFilter} setKindFilter={setKindFilter} q={q} setQ={setQ}
      sealedCount={sealedCount} pages={pages.length} printList={printList} writeXray={writeXray} posOf={posOf}
      canEdit={canEdit} viewOnly={viewOnly} exec={exec} inspector={inspector} myName={myName}
      partner={partner} setPartner={setPartner} partner2={partner2} setPartner2={setPartner2}
      restRows={restRows} mineCount={mineCount} bulk={bulk} setBulk={setBulk} onRestClick={onRestClick} registerRest={registerRest}
      sealerChoices={sealerChoices} mrnBlock={mrnBlock} icBlock={icBlock} onBack={onBack}
      onOpenContainer={onOpenContainer && ((cn) => onOpenContainer(containers.find((c) => c.cn === cn) || { cn, _mode: mode }))} />
  );
}
