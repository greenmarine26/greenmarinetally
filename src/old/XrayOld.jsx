// X-RAY 옛 그림 — 그리기만 한다. 머리 계산·저장·봉인자 등록·출력·검수예정 올리기는 src/xray/useXray.js 한 벌.
import React from 'react';
import { setPartnerName, partnerChoices, setPartnerName2 } from '../workerPrint.jsx';
import CnText, { CnInline } from '../components/CnText.jsx';
import { Search as SearchIcon, X, Printer } from 'lucide-react';
import { isoShown } from '../utils.js';

export default function XrayOld(v) {
  const {
    voyageKey, mode, inspector, info, head, rows, shown, counts, kinds: KINDS, kindFilter, setKindFilter, q,
    setQ, sealedCount, pages, title, printList, saveXray, toggleRegister, posOf, canEdit, viewOnly, canBulk,
    canWork, viewingCrane, myName, partner, setPartner, partner2, setPartner2, restRows, mineCount, noNumCount,
    xCk, bulk, setBulk, onRestClick, registerRest, sealerChoices, edit, setEdit, busy, mrnEdit, setMrnEdit,
    mrnBusy, saveMrn, mrnWarn, mrnField, uploadInspectCheck, icMsg,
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
  if (mode !== 'discharge' && !rows.length) {
    return <div className="p-6 text-center text-sm2 text-dim-400">X-RAY 목록은 양하에서 봅니다.</div>;
  }

  return (
    <div className="space-y-3">
      <style>{`
        /*  2.26-02: 인쇄 CSS 는 여기 없다 — 인쇄는 별도 문서로 연다(inspectionList.generateXrayListHTML).
            2.26 은 앱 화면 안에 인쇄 블록을 두고 @media print 로 형제를 가렸는데, 그 블록이
            body 직계가 아니라 #root 안이라 **부모가 숨으면 같이 숨어** 미리보기가 새까맣게 나왔다. */
      `}</style>

      {/* ── 조회 ── */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
        {/* 첫 장이 «X-RAY 대상 전체» 다 — 뒤 넷은 그 안의 검사 유형 구분이지 대상 여부가 아니다. */}
        {[{ k: '', t: 'X-RAY 대상', n: counts._all, c: 'text-dim-100', bg: 'bg-ink-800/60 border-line' },
          ...KINDS.map((x) => ({ k: x.k, t: x.k, n: counts[x.k] || 0, c: x.c, bg: x.bg }))].map((x) => (
          <button key={x.k || 'all'} onClick={() => setKindFilter(x.k)}
            className={`rounded-btn border p-3 text-left ${x.bg} ${kindFilter === x.k ? 'ring-2 ring-amber-400' : ''}`}>
            <div className="text-2xs text-dim-300">{x.t}</div>
            <div className={`text-2xl font-black leading-none mt-1 ${x.c}`}>{x.n}</div>
          </button>
        ))}
      </div>

      {/*  2.26-05: MRN 이 비면 **왜 비었는지** 말한다 — 조용히 빈칸으로 두지 않는다(3금지 ③).
           PORT-MIS 엑셀을 2.26 이후에 다시 올려야 MRN 이 담긴다(그 전 레코드엔 필드가 없다). */}
      {/*  ★ 2.77 — MRN 을 이 자리에서 적는다. 종전엔 «엑셀을 다시 올리세요» 라고만 했는데,
           PORT-MIS 에 등록이 없는 배(SWTD 등)는 몇 번을 올려도 안 채워진다 — 원천이 없다.
           그때 검수사가 스스로 넣을 길이 없어 클로드가 DB 에 직접 넣어 주고 있었다. */}
      {mrnBlock}
      {/* ★ 3.59: 세관 검수예정 목록 — 올리는 곳·출처·서류 상태 한 줄. 한 번 올리면 모든 항차에 적용된다. */}
      {icBlock}
      {/* 4.32 — 짝 이름: 한 번만 적어 두면 봉인자 칸에 «짝 이름» 단추가 생긴다(짝이 자기 이름으로 로그인하지 않아도 된다).
          4.50 — 같은 이름 칸을 두 단계 카드로 올렸다. ① 내 몫(표의 체크칸) → ② 파트너 몫(남은 컨 전부를 한 번에). 표를 옆으로 밀지 않아도 보인다. */}
      <div className="bg-ink-900 border border-line rounded-btn p-3 space-y-2 text-xs2" data-testid="xray-sealer-card">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-bold">① 내 몫 — {myName || '로그인 이름 없음'}</span>
          <span className="text-dim-300 whitespace-nowrap">{mineCount}대 등록</span>
        </div>
        <div className="text-2xs text-dim-400">내가 봉인할 컨은 아래 표에서 번호를 넣고 체크칸을 눌러 등록합니다.</div>
        <div className="flex items-baseline justify-between gap-2 pt-1">
          <span className="font-bold">② 파트너 몫 <span className="font-normal text-dim-400">— 같이 작업하는 분</span></span>
          <span className="text-dim-300 whitespace-nowrap">남은 {restRows.length}대</span>
        </div>
        <input value={partner} list="xray-partner-list" aria-label="파트너 이름"
          onChange={(e) => { setPartner(e.target.value); if (bulk.ask || bulk.msg) setBulk({ run: false, ask: false, msg: '' }); }}
          onBlur={() => setPartnerName(partner)} placeholder="파트너 이름 (한 번만 입력)"
          className="w-full min-w-0 bg-ink-800 border border-line rounded-pill px-3 h-10 outline-none"/>
        <datalist id="xray-partner-list">{partnerChoices(inspector).map((n) => <option key={n} value={n}/>)}</datalist>
        {/* ★ 5.29-03 — 봉인자 칸(미등록·등록자 고치기)에서 고르는 목록 — 이 항차 조 등록 근무자 먼저, 그다음 검수원 전체(나 포함). 목록에 없으면 이름을 친다.
             검수사 2026-11-28 17:22 «제가 봉인자를 선택할수 있게 검수사 선택또는 이름을 할수 있게 만들어 주시면 됩니다». */}
        <datalist id="xray-sealer-list">{sealerChoices.map((n) => <option key={n} value={n}/>)}</datalist>
        <button type="button" data-testid="xray-rest-btn" onClick={onRestClick}
          disabled={!canBulk || bulk.run || bulk.ask || !partner.trim() || !restRows.length}
          title={!canEdit ? '양하 화면에서만 등록할 수 있습니다' : viewOnly ? (viewingCrane ? '호기를 보기만 하고 있습니다. 보기를 끝내면 고칠 수 있습니다' : '조회만 로그인에서는 등록할 수 없습니다') : !partner.trim() ? '파트너 이름을 먼저 넣으십시오' : !restRows.length ? '봉인번호가 입력됐고 봉인자가 비어 있는 컨이 없습니다' : bulk.ask ? '아래 확인 상자에서 고르십시오' : ''}
          className="w-full min-h-10 px-4 py-2 rounded-pill bg-emerald-500 text-ink-950 font-bold disabled:opacity-40">
          {partner.trim() ? `남은 ${restRows.length}대를 ${partner.trim()} 몫으로 등록` : `남은 ${restRows.length}대 등록 (파트너 이름 먼저)`}
        </button>
        {/* 4.64 — 3갱이면 셋째 분: 남은 컨을 두 파트너가 나눠 맡을 수 있게 같은 길을 한 번 더 둔다(번호를 넣은 컨 가운데 봉인자가 없는 것만, 먼저 등록된 칸은 건드리지 않는다). */}
        <input value={partner2} list="xray-partner-list" aria-label="셋째 파트너 이름"
          onChange={(e) => { setPartner2(e.target.value); if (bulk.ask || bulk.msg) setBulk({ run: false, ask: false, msg: '' }); }}
          onBlur={() => setPartnerName2(partner2)} placeholder="3갱이면 셋째 파트너 이름 (없으면 비워 둠)"
          className="w-full min-w-0 bg-ink-800 border border-line rounded-pill px-3 h-10 outline-none" data-testid="xray-partner2"/>
        {partner2.trim() && (
          <button type="button" data-testid="xray-rest-btn2" onClick={() => onRestClick(partner2)}
            disabled={!canBulk || bulk.run || bulk.ask || !restRows.length}
            className="w-full min-h-10 px-4 py-2 rounded-pill bg-emerald-500 text-ink-950 font-bold disabled:opacity-40">
            {`남은 ${restRows.length}대를 ${partner2.trim()} 몫으로 등록`}
          </button>
        )}
        {bulk.ask && (
          <div className="rounded-btn border border-amber-500/40 bg-amber-500/10 text-amber-200 p-2 space-y-2" data-testid="xray-rest-ask">
            <div>내 몫을 아직 등록하지 않았습니다. 그래도 남은 {restRows.length}대를 전부 {bulk.who || partner.trim()} 몫으로 등록할까요?</div>
            <div className="flex gap-2">
              <button type="button" onClick={() => registerRest(bulk.who)} className="px-3 h-9 rounded-pill border border-amber-400 font-bold">그래도 등록</button>
              <button type="button" onClick={() => setBulk({ run: false, ask: false, msg: '' })} className="px-3 h-9 rounded-pill border border-line text-dim-300">취소</button>
            </div>
          </div>
        )}
        {viewOnly && <div className="text-2xs text-dim-400" data-testid="xray-rest-viewonly">{viewingCrane ? '호기를 보기만 하고 있습니다. 보기를 끝내면 고칠 수 있습니다.' : '조회만으로 들어와 있어 등록할 수 없습니다. 작업자로 다시 들어오십시오.'}</div>}
        {bulk.msg && <div className="text-2xs text-emerald-300" data-testid="xray-rest-msg"><CnInline text={bulk.msg} /></div>}
        {noNumCount > 0 && <div className="text-2xs text-dim-400">봉인번호가 아직 없는 {noNumCount}대는 번호를 넣은 뒤 등록됩니다.</div>}
      </div>
      <div className="flex items-center gap-2">
        <div className="flex-1 min-w-0 flex items-center gap-2 bg-ink-900 border border-line rounded-pill px-3 h-11">
          <SearchIcon className="w-4 h-4 text-dim-400"/>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="컨번호 · 씰번호"
            className="flex-1 min-w-0 bg-transparent text-sm2 outline-none"/>
          {q && <button onClick={() => setQ('')}><X className="w-4 h-4 text-dim-400"/></button>}
        </div>
        {/* 조회의 필터·검색이 그대로 인쇄로 간다(시안 «연계» — 같은 `shown` 을 넘긴다).
            머리 부제는 그 결과를 밝힌다 — «전체 N대 · X-RAY M대», 필터가 걸렸으면 그것도. */}
        <button onClick={printList}
          disabled={!shown.length}
          className="h-11 px-4 rounded-pill bg-amber-500 text-ink-950 font-bold text-sm2 flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-40">
          <Printer className="w-4 h-4"/>출력 {pages.length > 1 ? `(${pages.length}장)` : ''}
        </button>
      </div>

      <div className="bg-ink-900 border border-line rounded-btn overflow-hidden">
        <div className="px-4 py-2.5 border-b border-line text-xs2 text-dim-300">
          {title} · X-RAY 대상 {rows.length}대{kindFilter ? ` 중 ${kindFilter} ${shown.length}대` : ''} · 베이별순 + 우선양하순
          {/*  2.39: 이 종이가 «사무실 제출본»인지 «인계본»인지 화면에서 먼저 보인다. */}
          {!!rows.length && (
            <span className={`ml-2 px-2 py-0.5 rounded-pill text-2xs font-bold ${
              sealedCount === rows.length ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                          : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'}`}>
              봉인 {sealedCount}/{rows.length}{sealedCount === rows.length ? ' 완료 · 사무실 제출 가능' : ' · 인계용'}
            </span>
          )}
          {/*  4.88: X-RAY 실 점검 — 중복·앞 세 자리(다수와 다름)·자릿수(6자리 아님)만. 문제가 없으면 줄이 없다. */}
          {!!xCk.issues && (
            <div data-xray-seal-check="1" className="mt-1 text-2xs text-rose-300 font-bold">
              X-RAY 실 확인 {xCk.issues}대 — {[xCk.dup.length ? `중복 ${xCk.dup.length}건` : '', xCk.prefix.length ? `앞 세 자리 다름 ${xCk.prefix.length}대` : '', xCk.digits.length ? `자릿수 확인 ${xCk.digits.length}대` : ''].filter(Boolean).join(' · ')}{xCk.major ? ` (이 배 X-RAY 실 다수 ${xCk.major}…)` : ''}
            </div>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs2">
            <thead className="text-2xs text-dim-400">
              <tr className="border-b border-line">
                {/* 열 이름은 **기존 출력물 그대로** — 「SEAL NO」가 아니라 「선사SEAL NO」다 */}
                {['No.', '컨테이너번호', '선사SEAL NO', '화물구분', '규격', '선내위치', '부착 세관봉인번호', '봉인자'].map((h) => (
                  <th key={h} className="px-2 py-2 text-left whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((r, i) => (
                <tr key={r.cn} className="border-b border-line-soft">
                  <td className="px-2 py-2 text-dim-400">{i + 1}</td>
                  <td className="px-2 py-2 mono font-bold"><CnText cn={r.cn} /></td>
                  <td className="px-2 py-2 mono text-dim-200">{r.seal || '—'}</td>
                  <td className={`px-2 py-2 ${(KINDS.find((k) => k.k === r.kind) || {}).c || 'text-dim-300'}`}>{r.kind || '—'}</td>
                  <td className="px-2 py-2 mono text-dim-300">{isoShown(r.iso) || '—'}</td>
                  <td className="px-2 py-2 mono text-dim-200">{posOf(r) || <span className="text-rose-400">위치 미상</span>}</td>
                  {/* ── 2.39 부착 세관봉인번호 — 그 자리에서 친다 ──
                       검수사 확정 *«사무실에서 직접 지정하고 출력물을 인쇄해서 나가야»* ·
                       *«앱에서 컨번호를 조회하면 실번호와 XRAY번호를 둘다 볼수 있기 때문»*.
                       컨을 하나씩 열게 하면 그 목적이 사라진다. */}
                  <td className="px-2 py-2 mono">
                    {edit && edit.cn === r.cn && edit.field === 'seal' ? (
                      <input autoFocus value={edit.val} disabled={busy === r.cn}
                        onChange={(e) => setEdit({ ...edit, val: e.target.value.toUpperCase() })}
                        onKeyDown={(e) => { if (e.key === 'Enter') saveXray(r.cn, edit.val, r.eseal);
                                            if (e.key === 'Escape') setEdit(null); }}
                        onBlur={() => saveXray(r.cn, edit.val, r.eseal)}
                        placeholder="세관봉인번호"
                        className="w-36 bg-ink-800 border border-purple-500 rounded px-2 py-1 mono text-purple-200 outline-none"/>
                    ) : (
                      <button disabled={!canEdit || bulk.run} onClick={() => setEdit({ cn: r.cn, field: 'seal', val: r.cSeal })}
                        className="text-left disabled:cursor-default">
                        {r.cSeal
                          ? <span className={xCk.byCn[r.cn] ? 'text-rose-300 font-bold' : 'text-purple-200'}>{r.cSeal}</span>
                          : <span className="text-dim-500 italic">{canEdit ? '입력 ✏' : '미입력'}</span>}
                        {r.cSeal && xCk.byCn[r.cn] && <div className="text-2xs text-rose-300">{xCk.byCn[r.cn].text}</div>}
                      </button>
                    )}
                  </td>
                  {/* ── 2.39 봉인자 ──
                       검수사 확정 *«봉인자 등록여부 체크칸… 번호는 입력했더라도 현장에서 봉인을
                       다 못할수도 있기 때문»*. 체크해야 출력물에 이름이 찍힌다.
                       ⛔ 자리를 없애지 않는다 — 못 누르는 이유를 남긴다(작업표준 2-0-D). */}
                  <td className="px-2 py-2">
                    <div className="flex items-center gap-2">
                      <input type="checkbox" checked={!!r.sealer}
                        disabled={!canEdit || bulk.run || busy === r.cn || (!r.sealer && !r.cSeal)}
                        onChange={() => toggleRegister(r)}
                        title={!r.cSeal && !r.sealer ? '봉인번호를 먼저 입력하십시오' : '봉인자 등록'}
                        className="w-4 h-4 accent-emerald-500 disabled:opacity-30"/>
                      {edit && edit.cn === r.cn && edit.field === 'sealer' ? (
                        <input autoFocus value={edit.val} disabled={busy === r.cn}
                          onChange={(e) => setEdit({ ...edit, val: e.target.value })}
                          onKeyDown={(e) => { if (e.key === 'Enter') saveXray(r.cn, r.cSeal, r.eseal, { sealer: edit.val });
                                              if (e.key === 'Escape') setEdit(null); }}
                          onBlur={() => saveXray(r.cn, r.cSeal, r.eseal, { sealer: edit.val })}
                          placeholder="봉인자" list="xray-sealer-list" data-testid="xray-sealer-input"
                          className="w-24 bg-ink-800 border border-emerald-500 rounded px-2 py-1 text-emerald-200 outline-none"/>
                      ) : r.sealer ? (
                        <button disabled={!canEdit || bulk.run} onClick={() => setEdit({ cn: r.cn, field: 'sealer', val: r.sealer })}
                          className="text-emerald-300 font-bold disabled:cursor-default">{r.sealer}</button>
                      ) : (
                        <>
                          {/* ★ 5.29-03 — 봉인번호가 있으면 «미등록» 도 눌러 이름을 바로 친다(등록자가 있을 때 이름을 눌러 고치는 것과 같은 칸).
                               검수사 2026-11-28 17:20 «실번호가 들어가 있을떄 수정할수 있게 해주세요 미등록이든 등록자가 있던 수정 가능하게» ·
                               사건 STMJ 2675E FFAU7280605 — 해제가 저장돼 빈칸이 굳었는데 파트너 이름을 넣기 전엔 이름을 넣을 길이 안 보였다. */}
                          {canEdit && r.cSeal ? (
                            <button disabled={bulk.run || busy === r.cn} data-testid="xray-sealer-blank"
                              onClick={() => setEdit({ cn: r.cn, field: 'sealer', val: '' })}
                              title="눌러서 봉인자 이름 입력"
                              className="text-dim-400 italic whitespace-nowrap underline decoration-dotted disabled:cursor-default">미등록 ✏</button>
                          ) : (
                            <span className="text-dim-500 italic whitespace-nowrap">미등록</span>
                          )}
                          {partner.trim() && (
                            <button disabled={!canEdit || bulk.run || busy === r.cn || !r.cSeal}
                              title={!r.cSeal ? '봉인번호를 먼저 입력하십시오' : `${partner.trim()} 이름으로 봉인자 등록`}
                              onClick={() => saveXray(r.cn, r.cSeal, r.eseal, { sealer: partner.trim() })}
                              className="px-2 py-0.5 rounded-pill border border-emerald-500 text-emerald-300 text-xs2 disabled:opacity-30 whitespace-nowrap">{partner.trim()}</button>
                          )}
                          {partner2.trim() && (
                            <button disabled={!canEdit || bulk.run || busy === r.cn || !r.cSeal}
                              title={!r.cSeal ? '봉인번호를 먼저 입력하십시오' : `${partner2.trim()} 이름으로 봉인자 등록`}
                              onClick={() => saveXray(r.cn, r.cSeal, r.eseal, { sealer: partner2.trim() })}
                              className="px-2 py-0.5 rounded-pill border border-emerald-500 text-emerald-300 text-xs2 disabled:opacity-30 whitespace-nowrap">{partner2.trim()}</button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!shown.length && (
                <tr><td colSpan={8} className="px-4 py-10 text-center text-xs2 text-dim-500">
                  세관 X-RAY 목록이 없습니다 — 업로드 탭에서 「검수업체컨테이너목록조회」 파일을 올려 주세요.
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
