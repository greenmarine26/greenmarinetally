// 실번호 한 칸 — 신고에서 빠진 글자는 온전한 번호에 적색·굵게·밑줄로 칠하고 짧은 글을 붙인다(TallyOne 5.84-01). 판정은 utils.sealCheckOf 한 벌.
import React from 'react';
import { sealCheckOf, inspectionSealOf } from '../utils.js';

export function SealMarked({ mark, note = true }) {
  if (!mark) return null;
  const { full, s, e, unknown, customs } = mark;
  return (
    <span data-seal-mark={full}>
      <span className="mono">{full.slice(0, s)}{e > s ? <b className="seal-miss" data-seal-miss="1">{full.slice(s, e)}</b> : null}{full.slice(e)}</span>
      {note && <span className="seal-note">{unknown ? '끝자리 확인' : customs ? '세관 신고에 빠짐' : '신고에 빠짐'}</span>}
    </span>
  );
}

//  빠진 글자 표시가 있는 컨인가 — 줄 자름(truncate)은 이때만 푼다.
export function hasSealMark(c) { try { return !!sealCheckOf(c).mark; } catch (e) { console.warn('[실번호] 표시 판정 실패 — 종전대로 자릅니다:', c && c.cn, e); return false; } }

//  k 를 넘기면 그 판정을 쓰고, 없으면 여기서 판정한다. 빠진 글자가 없으면 종전 글 그대로(검수리스트 실번호 칸과 같은 값).
export default function SealNo({ c, k, fallback = '-', note = true }) {
  let chk = k || null;
  if (!chk) { try { chk = sealCheckOf(c); } catch (e) { console.warn('[실번호] 빠진 글자 판정 실패 — 번호만 보입니다:', c && c.cn, e); } }
  if (chk && chk.mark) return <SealMarked mark={chk.mark} note={note} />;
  return <>{inspectionSealOf(c) || fallback}</>;
}
