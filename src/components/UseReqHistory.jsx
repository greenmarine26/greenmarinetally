// 관리앱 «출입»의 사용 요청 기록 부품 — «처리한 요청» 판(사람·기기별 요약 + 최근 순 목록)과 승인받았던 사람·기기를 다시 막을 때의 판(그때의 요청서 · [약속 위반으로 막기] · [그냥 막기])
//   5.44 — 검수사 2026-12-07 03:49 «그것이 약속근거라 보관이 되어야 합니다. 그리고 거부자도 여러번 신청 할수도 있습니다 … 그걸 보고 승인여부도 결정할수 있으니까요» ·
//          03:51 «제가 나중에 막아도 요청서를 보여주고 약속위반이라 막았다는 증거 입니다.»
//   판정·글은 useReq.js 한 벌(useReqHistory · lastOkUseReq · fmtUseReqAt). 기록은 관리앱이 «출입»을 열 때 한 번 읽어 넘긴다(구독 없음). 화면 말은 열기·막기·승인·거부·다시 막힘뿐.
import React from 'react';
import { USE_REQ_TEXT as TX, fmtUseReqAt } from '../useReq.js';
import { fmtConeDev } from '../coneAllow.js';
import { C, Sheet, GateNotice } from './ownerUi.jsx';

const RES_COLOR = { ok: C.G, no: C.R, direct: C.Y };

/** «처리한 요청» 판 — hist = useReqHistory(...) 결과 · err = 기록 읽기 실패 글 · loading = 아직 읽는 중 */
export function UseReqHistorySheet({ hist, side, err, loading, onReload, onClose }) {
  const h = hist || { rows: [], people: [], done: 0 };
  return (
    <Sheet title={`${TX.history} ${loading && !hist ? '…' : `${h.done}건`}`} sub={`${side === 'cone' ? '콘앱 기기' : '검수앱 사람'} · 최근 순 · 요청서는 지우지 않고 보관합니다`} onClose={onClose} tag="usereq-history">
      {err && (
        <div data-usereq-histerr="1" style={{ fontSize: 13, color: '#ff9a9a' }}>요청 기록을 읽지 못했습니다 — {err}
          {onReload && <button type="button" onClick={onReload} style={{ marginLeft: 8, minHeight: 36, padding: '0 10px', borderRadius: 8, border: `1px solid ${C.LINE}`, background: 'transparent', color: C.FG }}>다시 읽기</button>}
        </div>
      )}
      {loading && !hist && <div style={{ fontSize: 13, color: C.DIM }}>읽는 중…</div>}
      {h.people.length > 0 && (
        <div data-usereq-people="1" style={{ background: C.BOX, borderRadius: 10, padding: '8px 10px' }}>
          <div style={{ fontSize: 13, fontWeight: 900, color: C.SUB, marginBottom: 4 }}>{side === 'cone' ? '기기별' : '사람별'}</div>
          <div className="flex flex-col" style={{ gap: 2 }}>
            {h.people.map((p) => (
              <div key={p.id} className="flex items-baseline" style={{ gap: 8, fontSize: 13 }} data-usereq-person={p.id}>
                <div className="min-w-0 truncate" style={{ flex: '1 1 auto', fontWeight: 700 }}>{p.title}</div>
                <div style={{ flex: 'none', color: C.SUB }}>요청 {p.req} · 승인 <b style={{ color: C.G }}>{p.ok}</b> · 거부 <b style={{ color: C.R }}>{p.no}</b>{p.cut ? <> · 다시 막힘 {p.cut}</> : null}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="flex flex-col" style={{ gap: 6 }} data-usereq-hist="1">
        {h.rows.map((r) => (
          <div key={r.key} data-usereq-histrow={r.key} style={{ background: C.BOX, borderRadius: 10, padding: '8px 10px', borderLeft: `4px solid ${RES_COLOR[r.res] || C.LINE}` }}>
            <div className="flex items-baseline" style={{ gap: 8 }}>
              <div className="min-w-0 truncate" style={{ flex: '1 1 auto', fontSize: 15, fontWeight: 800 }}>{r.title}</div>
              <div style={{ flex: 'none', fontSize: 12, color: C.DIM }}>보낸 때 {r.sent}</div>
            </div>
            {r.memo ? <div style={{ fontSize: 13, color: C.SUB, wordBreak: 'keep-all' }}>💬 {r.memo}</div> : null}
            <div style={{ fontSize: 13, color: RES_COLOR[r.res] || C.FG, marginTop: 2 }} data-usereq-chain="1">{r.promise ? `${TX.promised} · ` : ''}{r.chain}</div>
          </div>
        ))}
        {hist && h.rows.length === 0 && <div style={{ fontSize: 14, color: C.DIM }} data-usereq-histnone="1">{TX.historyNone}</div>}
      </div>
    </Sheet>
  );
}

/** 승인받았던 사람·기기를 다시 막는 판 — line = 마지막 승인된 요청 줄(lastOkUseReq) */
export function BlockAskSheet({ kind, id, line, busy, notice, onNotice, onPick, onClose }) {
  const title = kind === 'cone' ? `콘앱 기기 ${fmtConeDev(id)}` : id;
  return (
    <Sheet line={C.R} title={`${title} — 막기`} sub={kind === 'cone' ? TX.cutAskCone : TX.cutAsk} onClose={onClose} tag={`cutask:${kind}:${id}`} z={48}>
      <GateNotice notice={notice} onClose={() => onNotice(null)} />
      <div data-cutask-ref="1" style={{ background: C.BOX, borderRadius: 10, padding: '10px 12px', fontSize: 14, color: C.FG, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ fontSize: 12, color: C.DIM }}>그때의 사용 요청서</div>
        <div>보낸 때 <b>{fmtUseReqAt(line.at)}</b>{line.promise ? <span style={{ color: C.Y }}> · «{TX.promised}»</span> : null}</div>
        <div style={{ wordBreak: 'keep-all', color: C.SUB }}>{line.memo ? `💬 ${line.memo}` : '남긴 말 없음'}</div>
        <div>{line.res === 'direct' ? '직접 연 때' : '승인한 때'} <b>{fmtUseReqAt(line.doneAt)}</b>{line.doneBy ? ` · ${line.doneBy}` : ''}</div>   {/* 02b-2: 대기 중이던 요청서를 직접 열기로 연 것도 약속한 요청서 */}
      </div>
      <div style={{ fontSize: 12, color: C.DIM }}>약속 위반으로 막으면 그 화면 위쪽에 이 요청서와 다시 막힌 까닭이 보입니다. 요청서는 다시 보낼 수 있습니다. 어느 쪽이든 요청 기록에 남습니다.</div>
      <button type="button" disabled={!!busy} onClick={() => onPick('promise')} data-cutask-pick="promise"
        style={{ minHeight: 56, borderRadius: 12, border: `1px solid ${C.R}`, background: C.RB, color: C.R, fontSize: 18, fontWeight: 900, opacity: busy ? 0.5 : 1 }}>{busy ? '저장 중…' : TX.cutPromise}</button>
      <button type="button" disabled={!!busy} onClick={() => onPick('plain')} data-cutask-pick="plain"
        style={{ minHeight: 48, borderRadius: 12, border: `1px solid ${C.LINE}`, background: 'transparent', color: C.FG, fontSize: 16, fontWeight: 700, opacity: busy ? 0.5 : 1 }}>{TX.cutPlain}</button>
    </Sheet>
  );
}
