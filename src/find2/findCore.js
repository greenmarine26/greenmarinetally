// «돌아오기와 찾기» 새 화면의 순수 판정(5.73) — 베이 짧은 이름 · 작업 시작 단추 글 · 찾은 결과 꼴. «알릴 것»은 noticeCore.js. 화면·저장은 여기서 하지 않는다.

/** 'BAY (08)09' → '(8)9' · ['BAY 07','BAY (08)09'] → '7 · (8)9' */
export function bayShort(titles) {
  return [].concat(titles || []).map((t) => String(t || '').replace(/^BAY\s*/i, '')
    .replace(/\((\d+)\)\s*(\d+)/, (a, e, o) => `(${Number(e)})${Number(o)}`)
    .replace(/^0+(?=\d)/, '')).filter(Boolean).join(' · ');
}
export const tierKo = (t) => (t === 'deck' ? '데크' : t === 'hold' ? '홀드' : '');
/** «7 · (8)9 데크» — 베이가 없으면 ''. */
export function spotText(last) {
  if (!last || last.bay == null) return '';
  const b = last.label || String(last.bay);
  return [b, tierKo(last.tier)].filter(Boolean).join(' ');
}

/**
 * [작업 시작/이어서] 단추. o: { last(베이뷰 칸), eta('5시간 20분'), hasData, lolo, cancelled }
 *   kind: 'none'(전량 캔슬 — 단추를 뺀다) · 'wait' · 'resume' · 'start'
 */
export function startButtonOf(o = {}) {
  if (o.cancelled) return { kind: 'none', text: '' };
  if (!o.hasData) return { kind: 'wait', text: '자료를 기다립니다' };
  const spot = spotText(o.last);
  if (spot) return { kind: 'resume', text: `작업 이어서 베이 ${spot}` };
  return { kind: 'start', text: o.eta ? `작업 시작 — 예상 ${o.eta}` : '작업 시작' };
}

/** 검수 목록·새 찾기 장이 같이 쓰는 컨 번호 일치(끝 4자리 · 전체 번호 · 베이). */
export const cnSearchOf = (c, q) => !!(c && (c.cn?.includes(q) || c.l4?.includes(q) || c.bay?.includes(q)));

/** 숫자 네 자리는 끝 네 자리가 같은 컨만(가운데만 맞은 컨은 결과가 아니다 — 확인을 잘못 누르지 않게). 다섯 자리 이상·베이 번호·글은 위 한 줄 그대로. */
const findMatchOf = (c, q) => (/^\d{4}$/.test(q) ? String((c && c.cn) || '').endsWith(q) : cnSearchOf(c, q));
/** 찾은 컨 — 번호가 그 글로 «끝나는» 컨을 앞에 둔다. */
export const findHitsOf = (containers, q) => (containers || []).filter((c) => findMatchOf(c, q)).sort((a, b) => (String(b.cn || '').endsWith(q) ? 1 : 0) - (String(a.cn || '').endsWith(q) ? 1 : 0));
/** 반대 모드(양하↔선적)의 컨 번호에서 맞은 수 — 같은 잣대. */
export const findOtherOf = (cns, q) => (String(q || '').length >= 4 ? (cns || []).filter((cn) => (/^\d{4}$/.test(q) ? String(cn).endsWith(q) : String(cn).includes(q))).length : 0);

/**
 * 찾은 결과 꼴. o: { q, hits(이 모드에서 맞은 컨), isDone(c), otherHits(다른 모드에서 맞은 수) }
 *   'idle' · 'one' · 'done' · 'many' · 'other' · 'none'
 */
export function resultShapeOf(o = {}) {
  const q = String(o.q || '').trim();
  if (q.length < 2) return 'idle';
  const hits = o.hits || [];
  if (hits.length === 1) return o.isDone && o.isDone(hits[0]) ? 'done' : 'one';
  if (hits.length > 1) return 'many';
  if (q.length < 4) return 'idle';
  return o.otherHits ? 'other' : 'none';
}
