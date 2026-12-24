// 호기 이동(철수·이동·복귀) 말을 crane_move 보고로 바꾸는 한 벌 — 미르 칸(MirFab)과 통합검색(SearchPanel)이 같이 쓴다
import { gangEquipNo, craneMoveEventsOf, craneLeftSpansOf } from './utils.js';
import { stampText } from './spokenClock.js';

/** 지금 철수 중인 호기 목록 — 마지막 보고가 철수·이동(떠남)인 호기. [{ equip, ts, key 그 보고 }] 늦은 순. 5.68: 읽기는 utils.craneMoveEventsOf 한 벌(말한 시각 순 · 시각을 다시 알린 보고가 대신한 옛 보고는 뺀다). */
export function withdrawnCranesOf(voyage) {
  const last = new Map();
  for (const e of craneMoveEventsOf(voyage)) last.set(e.no, e);
  return [...last.values()].filter((e) => e.state === 'left').map((e) => ({ equip: `${e.no}호기`, ts: e.at, key: e.key })).sort((a, b) => b.ts - a.ts);
}

/** 작업 보고 «호기 이동» 단추가 쓰는 한 벌 — 종류(withdraw·move·return)와 사유를 받아 crane_move 보고 하나를 만든다. 장비교체는 withdraw + 사유 «장비교체»(복귀 보고가 올 때까지 멈춤). */
export function craneMoveReportOf({ kind, equip = '', to = '', reason = '', vsl = '', inspector = '' }) {
  const ko = kind === 'withdraw' ? '철수' : kind === 'return' ? '복귀' : '이동';
  const why = String(reason || '').trim() || ko;
  const eq = gangEquipNo(equip) || ''; const dst = gangEquipNo(to) || '';
  return { type: 'crane_move', kind, equip: eq, to: dst, reason: why, via: 'button', by: inspector || '',
    message: `[호기 ${ko} 보고]\n선박: ${vsl}\n호기: ${eq}${dst ? ` → ${dst}` : ''}\n사유: ${why}` };
}

const KO = { withdraw: '철수', return: '복귀', move: '이동' };
/** 미르가 적는 호기 이동 보고의 글 — 시각(saidAt)·사유를 말했을 때만 그 줄이 붙는다(안 말했으면 종전 글 그대로). */
export function craneMoveMessageOf({ kind, equip = '', to = '', reason = '', saidAt = 0 }, { vsl = '', teller = '' } = {}) {
  return `[호기 ${KO[kind] || '이동'} 보고]\n선박: ${vsl}\n${equip ? `호기: ${equip}${to ? ` → ${to}` : ''}` : `이동: ${to}`}${saidAt ? `\n시각: ${stampText(saidAt)}` : ''}${reason && reason !== KO[kind] ? `\n사유: ${reason}` : ''}\n(미르에게 말로 알림${teller ? ` — ${teller}` : ''})`;
}

/** moveSet(parseNaturalQuery 결과) → 쓸 보고 목록. 철수 취소는 가장 최근 철수한 호기의 «취소» 보고다 — 모양은 복귀(kind return)이고 cancelOf 에 거둔 철수의 열쇠가 붙어, 읽는 곳은 둘 다 없던 것으로 본다(5.68). 적을 게 없으면 [] .
 *  5.68: x = { saidAt 말한 시각(ms), by 그 보고의 검수원(안 주면 말한 사람), cancelAt 거둘 보고의 시각(«22:40 1호기 철수 취소») } — 시각·검수원이 다르면 전한 사람은 relayBy 로 남는다. */
export function craneMoveReportsOf(moveSet, voyage, inspector = '', x = {}) {
  if (!moveSet) return [];
  const vsl = (voyage && voyage.info && voyage.info.vsl) || '', saidAt = Number(x.saidAt) || 0, by = x.by || inspector || '';
  const mk = (kind, equip, to) => {
    const r = { type: 'crane_move', kind, equip: equip || '', to: to || '', reason: moveSet.reason || KO[kind], via: 'mir', by, ...(saidAt ? { saidAt } : {}), ...(inspector && (saidAt || by !== inspector) ? { relayBy: inspector } : {}) };
    return { ...r, message: craneMoveMessageOf(r, { vsl, teller: inspector }) };
  };
  const eq = gangEquipNo(moveSet.equip) || ''; const to = gangEquipNo(moveSet.to) || '';
  if (moveSet.kind === 'cancel') {
    //  취소할 철수가 없으면 아무것도 적지 않는다. 호기를 말했으면(«3호기 철수 취소») 그 호기만.
    const mine = (q) => (!eq || `${q.no}호기` === eq) && (!x.cancelAt || Math.floor(q.at / 60000) === Math.floor(x.cancelAt / 60000));
    if (moveSet.of === 'return') {   // «1호기 복귀 취소» — 그 복귀는 없던 일이다(다시 철수해 있는 호기)
      const e = craneMoveEventsOf(voyage).filter((q) => q.kind === 'return' && mine(q)).pop(); if (!e) return [];
      const r = mk('withdraw', `${e.no}호기`, '');
      return [{ ...r, reason: '복귀 취소', cancelOf: String(e.key), message: r.message.replace('[호기 철수 보고]', '[호기 복귀 취소]') }];
    }
    const ws = withdrawnCranesOf(voyage), e0 = x.cancelAt ? craneMoveEventsOf(voyage).filter((q) => q.state === 'left' && mine(q)).pop() : null;
    const w = x.cancelAt ? e0 && { equip: `${e0.no}호기`, ts: e0.at, key: e0.key } : eq ? ws.find((q) => q.equip === eq) : ws[0];
    if (!w) return [];
    const sp = craneLeftSpansOf(voyage).find((q) => q.keys.includes(w.key)), keys = sp ? sp.keys : [w.key];   // 같은 철수를 여러 번 말했으면 그 모두
    const r = mk('return', w.equip, '');
    return [{ ...r, reason: '철수 취소', cancelOf: keys.join('|'), message: r.message.replace('[호기 복귀 보고]', '[호기 철수 취소]') }];
  }
  if (moveSet.kind === 'return') return eq ? [mk('return', eq, '')] : [];
  if (moveSet.kind === 'withdraw') return eq ? [mk('withdraw', eq, to)] : [];
  if (moveSet.kind === 'move') {
    //  «2호기로 이동» 만 말했으면 도착만 적는다(떠난 호기는 앞서 철수 보고로 이미 멈춤).
    return to ? [mk('move', eq, to)] : [];
  }
  return [];
}
