// 새 작업 화면의 «무엇을 보일지» 한 벌 — 장면 · 확인 단추 · 작은 단추 · 경고 줄 · 상태 줄. 값만 받는 순수 함수다(화면·저장을 모른다).
//   누르면 무엇이 도는지는 여기서 정하지 않는다. {kind} 만 돌려주고 Work2Body 의 표 하나가 지금 함수에 잇는다(설계 1-8·2절).

import { doneTextOf, splitTextOf, tierHeadOf, shipHeadOf, leftWordOf } from '../remainCount.js';

const verbOf = (mode) => (mode === 'loading' ? '선적' : '양하');
const last4 = (cn) => String(cn || '').slice(-4);
const tierKo = (t) => (t === 'hold' ? '홀드' : '데크');
const otherKo = (t) => (t === 'hold' ? '데크' : '홀드');

//  5.85-03 — 화면에 보일 수. x.show(Work2Body) 는 글자만 바꾼다 — 장면·단추 판정은 x 의 종전 값이다. 선적 모드에서만 쓰고(양하 글은 그대로), x.show 가 없으면 종전 글.
const wordOf = (x, key, n) => (x.mode === 'loading' && x.show ? leftWordOf(x.show[key]) : `${n}대`);
//  loadN 은 선적 행의 수라 모드와 상관없이 show.load 를 쓴다
const loadShowOf = (x) => (x.show && x.show.load) || { n: x.loadN, p: 0 };

//  장면 차례(설계 2-2) — 위에서부터 처음 맞는 하나
function idOf(x) {
  if (x.equipStep) return 'equip';
  if (x.needBerth) return 'berth';
  if (x.listOnly) return 'listOnly';
  if (x.noGroup) return 'noBay';
  if (x.restN > 0 && x.restN === x.unassignedN) return 'onlyNoPos';
  if (x.deckD) return 'deckD';
  if (x.holdL) return 'holdL';
  if (x.hasCard) return 'card';
  if (x.noTier) return 'noTier';
  if (x.closeD) return 'closeD';
  //  5.76(02g 1): 배의 양하가 다 끝났거나 내 호기가 끝난 것이 분명하면 «끝» 장면이 «바로 선적»보다 먼저다(바로 선적은 작은 단추). 모를 때는 바로 선적이 먼저다.
  if (x.loadNext && x.restN > 0 && x.mineEnd && x.mineEnd.mine === true) return 'mineEnd';
  if (x.loadNext && !(x.restN === 0 && x.shipDone > 0)) return 'loadNext';
  if (x.otherN > 0) return 'otherTier';
  if (x.groupLeftN > 0) return 'heldOnly';
  if (x.restN === 0) return x.shipDone > 0 ? 'shipEnd' : 'none';
  if (x.mineEnd && x.mineEnd.mine === true) return 'mineEnd';
  return 'bayEnd';
}

//  끝 장면(14·15)에서 카톡이 나가는가 — 설계 3-2 표. 장면 작은 글과 확인 단추가 같이 쓴다.
function endOf(x) {
  const v = verbOf(x.mode);
  const me = x.myEquip || '';
  if (x.api === false) return { note: x.viewing ? '보기만입니다' : '조회만입니다', text: `${v} 완료 보고`, kind: 'none', on: false, tone: 'gray' };
  if (!me) return { note: '내 호기를 모릅니다', text: '보고 창 열기', kind: 'openReport' };
  if (x.rep) {
    const go = x.mode !== 'loading' && x.lwBusy;
    return { note: `${me} ${v} 완료 보고를 보냈습니다.`, text: go ? '선적으로' : '보고 창 열기', kind: go ? 'goLoading' : 'openReport' };
  }
  const shipEnd = x.restN === 0;
  const withStart = shipEnd && x.mode !== 'loading' && !!x.hasLoading && !x.lwBusy;
  const what = withStart ? `${me} 양하 완료 · ${me} 선적 시작` : `${me} ${v} 완료`;
  let note = `카톡 ${withStart ? '두' : '한'} 건 — ${what}`;
  if (shipEnd && x.mode !== 'loading' && x.hasLoading && x.lwBusy) note = `${me} 선적은 이미 시작했습니다. ${note}`;
  let text = withStart ? '양하 완료 보고하고 선적 시작' : `${shipEnd ? '' : `${me} `}${v} 완료 보고`;
  if (x.armed) { note = `한 번 더 누르면 카톡이 나갑니다. ${what}`; text = '한 번 더 누르면 보냅니다'; }
  return { note, text, kind: 'twoTap', send: { withStart, mode: x.mode === 'loading' ? 'loading' : 'discharge' }, tone: x.armed ? 'orange' : 'green' };
}

//  카드 큰 글 · 작은 글. 카드가 있는 장면은 컨 카드를 그리므로 빈 글이다.
export function sceneOf(x) {
  const id = idOf(x);
  const v = verbOf(x.mode);
  const out = (big, small = '', tone = '') => ({ id, big, small, tone });
  //  끝 글의 수는 글에 적힌 단의 것이다(02g 2) — 지금 고른 단이 아니다
  const doneLine = (where, t) => { const n = (x.byTier && x.byTier[t]) || { done: x.tierDone, all: x.tierAll }; return `${where} ${n.done} / ${x.mode === 'loading' && x.show ? n.done + x.show[t].n : n.all} 끝`; };
  const shipLeft = () => wordOf(x, 'ship', x.restN);
  const loadWhat = () => { const s = loadShowOf(x); return s.n > 0 || !s.p ? `실을 컨 ${s.n}대` : `시프팅 예정 ${s.p}대`; };
  const gateBig = () => `옆 베이 데크 ${x.gate.n}대가 남았습니다`;
  switch (id) {
    case 'equip': return out('호기를 고르세요', '고른 호기로 완료와 보고가 남습니다');
    case 'berth': return out('접안 방향이 맞습니까', `자료가 없어 ${x.berthGuess === 'port' ? '좌현' : '우현'} 접안으로 정했습니다`);
    case 'listOnly': return out(x.listOnlyBay ? `베이 ${x.listOnlyBay} · 빈 베이` : '빈 베이를 고르세요', `선적 자료가 아직 없습니다. 자리 모르는 컨 ${x.noPosN}대`);
    case 'noBay': { const w = shipLeft(); return out('베이를 고르세요', `${w.startsWith('시프팅') ? w : `남은 컨 ${w}`} · 베이 ${x.groupsN}곳`); }
    case 'onlyNoPos': return out(`자리 없는 컨 ${x.unassignedN}대만 남았습니다`, `${x.mode === 'loading' ? '실은' : '내린'} 자리를 넣어 주세요`);
    case 'deckD': return out(doneLine('이 데크', 'deck'), `홀드에 ${wordOf(x, 'hold', x.holdN)} 남았습니다. 커버를 열었다고 카톡으로 보고합니다.`);
    case 'holdL': return out(doneLine('이 홀드', 'hold'), x.deckN > 0 ? `데크에 ${wordOf(x, 'deck', x.deckN)} 남았습니다. 커버를 닫았다고 카톡으로 보고합니다.` : '커버를 닫았다고 카톡으로 보고합니다.');
    case 'card': return out('', '');
    case 'noTier': return x.gate ? out(gateBig()) : out('데크와 홀드 가운데 고르세요', '위 데크·홀드 단추를 누르세요');
    case 'closeD': return out(doneLine('이 홀드', 'hold'), '커버를 닫았다고 카톡으로 보고합니다.');
    case 'loadNext': return out(doneLine('이 홀드', 'hold'), x.mineEnd && x.mineEnd.mine === null && x.restN > 0 ? `배에는 ${shipLeft()} 남았습니다. 커버는 닫지 않습니다.` : `이 홀드에 ${loadWhat()}가 있어 커버를 닫지 않습니다.`);
    case 'otherTier': return out(doneLine(`이 ${tierKo(x.tier)}`, x.tier === 'hold' ? 'hold' : 'deck'), x.gate ? gateBig() : `${x.heldMineN > 0 ? `보류 ${x.heldMineN}대 · ` : ''}${otherKo(x.tier)}에 ${wordOf(x, 'other', x.otherN)} 남았습니다.`);
    case 'heldOnly': return out(`보류 ${x.heldMineN || x.groupLeftN}대가 남았습니다`, x.blockedN > 0 ? `그 아래 ${x.blockedN}대는 보류를 풀어야 ${x.mode === 'loading' ? '싣습니다' : '내립니다'}.` : '');
    case 'shipEnd': return out(`${v} ${x.shipDone} / ${x.shipAll} 끝`, endOf(x).note);
    case 'mineEnd': {
      const me = x.myEquip || x.equip;
      const others = (x.mineEnd && x.mineEnd.others) || [];
      const left = `배에는 ${shipLeft()} 남았습니다.${others.length ? ` ${others.join('·')}가 ${x.mode === 'loading' ? '싣는' : '내리는'} 중입니다.` : ''}`;
      return out(`${me} ${v} 끝`, x.armed || x.rep || x.api === false || !x.myEquip ? endOf(x).note : left);
    }
    case 'bayEnd': return out(`이 베이 ${x.bayDone} / ${x.mode === 'loading' && x.show ? x.bayDone + x.show.bay.n : x.bayAll} 끝`, `배에는 ${shipLeft()} 남았습니다.`);
    default: return out(`남은 ${v} 작업이 없습니다`);
  }
}

//  확인 단추 하나(한 대씩이면 split 둘). on:false 는 눌러도 아무것도 안 한다. disabled 는 저장 중.
function cardPrimary(x) {
  const v = verbOf(x.mode);
  const tw = x.twin ? '트윈 ' : '';
  if (x.twin && x.singleMode) {
    const cns = x.splitCns || [];
    return { text: '', kind: 'split', split: ['main', 'twin'].map((k, i) => ({ text: `${i ? '뒤' : '앞'} ${last4(cns[i])} ${x.splitUnknown && x.splitUnknown[i] ? '칸 지정' : '확인'}`, kind: `confirmOne:${k}` })) };
  }
  //  5.76(02g 8): 고른 컨이 X-RAY 인데 번호가 없으면 누를 때 같은 함수가 번호 칸을 연다(막음은 그 함수 그대로)
  if (x.picked && x.pickXrayMissing) return { text: 'X-RAY 번호 넣기', kind: x.picked === 'twin' ? 'applyTwin' : 'applySingle', tone: 'purple' };
  if (x.picked) return { text: `고른 컨으로 ${v} 확인`, kind: x.picked === 'twin' ? 'applyTwin' : 'applySingle' };
  if (x.xrayMissing) return { text: 'X-RAY 번호 넣기', kind: 'openCardXray', tone: 'purple' };
  if (x.posUnknownCn) return { text: `실린 칸 지정 ${last4(x.posUnknownCn)}`, kind: 'slotAssign', tone: 'orange' };
  if (x.hatch) return { text: `${tw}${v} 확인 · 해치 ${x.hatch === 'open' ? '열기' : '닫기'}`, kind: 'confirmHatch', size: 'long' };
  return { text: `${tw}${v} 확인`, kind: 'confirm' };
}

export function primaryOf(x, id = sceneOf(x).id) {
  const p = (text, kind, more = {}) => ({ text, kind, on: true, tone: 'green', ...more });
  let r;
  switch (id) {
    case 'equip': r = p('호기 고르기', 'openEquip'); break;
    case 'berth': r = p(`${x.berthGuess === 'port' ? '좌현' : '우현'} 접안 맞습니다`, 'pickBerth'); break;
    case 'listOnly': r = p('그림에서 빈 칸을 누르세요', 'none', { on: false, tone: 'gray' }); break;
    case 'noBay': r = p('베이 고르기', 'openBay'); break;
    case 'onlyNoPos': r = p('자리 없음 보기', 'openNoPos'); break;
    case 'deckD': r = p('해치커버 열고 홀드로', 'openThenHold'); break;
    case 'holdL': r = p(x.deckN > 0 ? '해치커버 닫고 데크로' : '해치커버 닫기', 'closeThenDeck'); break;
    case 'card': r = p('', 'confirm', cardPrimary(x)); break;
    case 'noTier': r = x.gate ? p(`${x.gate.label} 데크로`, 'goBayGate') : p(x.holdN > 0 && !(x.tierPick === 'deck') ? `홀드 ${wordOf(x, 'hold', x.holdN)}로` : `데크 ${wordOf(x, 'deck', x.deckN)}로`, 'setTier'); break;
    case 'closeD': r = p('해치커버 닫기', 'closeHoldD'); break;
    case 'loadNext': r = p(`이 홀드 바로 선적 (${leftWordOf(loadShowOf(x))})`, 'goLoadHoldHere'); break;
    case 'otherTier': r = x.gate ? p(`${x.gate.label} 데크로`, 'goBayGate') : p(`${otherKo(x.tier)} ${wordOf(x, 'other', x.otherN)}로`, 'setOtherTier'); break;
    case 'heldOnly': r = p('보류 보기', 'openHeld'); break;
    case 'shipEnd': case 'mineEnd': {
      const e = endOf(x);
      r = p(e.text, e.kind, { on: e.on !== false, tone: e.tone || 'green', ...(e.send ? { send: e.send } : {}) });
      break;
    }
    case 'bayEnd': r = x.next ? p(`다음 베이 ${x.next.label}`, 'goBayNext') : p('베이 고르기', 'openBay'); break;
    default: r = p('보고 창 열기', 'openReport');
  }
  if (r.text.length > 12 && !r.size) r.size = 'long';
  if (!r.on) r.disabled = true;
  //  조회만 — 글은 그대로 회색. 누르면 지금 함수가 스스로 막는 글을 낸다(관리자 호기 창 때문에 여기서 막지 않는다).
  if (x.viewOnly && (id === 'card' || id === 'equip' || id === 'berth')) { r.tone = 'gray'; r.note = x.viewing ? '보기만' : '조회만'; }
  //  5.76(02h 3): 보는 동안에는 해치·보고 확인 단추도 회색 «보기만» — 누를 수 없어 장수를 묻지 않는다.
  if (x.viewing && ['deckD', 'holdL', 'closeD', 'shipEnd', 'mineEnd'].includes(id)) { r.tone = 'gray'; r.note = '보기만'; r.disabled = true; delete r.send; }
  if (x.busy) { r.disabled = true; r.busy = true; }
  return r;
}

export const moreTextOf = (x) => { const n = alarmsOf(x).length; return n ? `더보기 ${n}` : '더보기'; };

//  작은 단추 넷 — null 은 빈 칸. 되돌리기는 늘 넷째 칸.
export function smallsOf(x, id = sceneOf(x).id) {
  const b = (bid, text, more = {}) => ({ id: bid, text, ...more });
  const moreB = b('more', x.alarmN != null ? (x.alarmN ? `더보기 ${x.alarmN}` : '더보기') : moreTextOf(x));
  const cns = x.lastCns || [];
  const undo = b('undo', cns.length === 1 ? `${last4(cns[0])} 되돌리기` : cns.length > 1 ? `${cns.length}대 되돌리기` : '되돌리기');
  const bay = b('bay', '다른 베이');
  let row;
  if (id === 'card') {
    const other = b('other', '다른 컨');
    if (x.picked) {
      row = [other, x.mode === 'loading' ? b('otherSlot', '다른 칸에') : (x.picked === 'single' ? b('detail', '상세') : null), moreB, b('cancelPick', '고르기 취소')];
    } else {
      const second = x.twin ? (x.singleMode ? b('twin', '트윈으로') : b('single', '한 대씩')) : b('hold', '보류', x.viewOnly ? { disabled: true } : {});
      row = [other, second, moreB, x.viewOnly ? { ...undo, disabled: true } : undo];
    }
  } else if (id === 'berth') {
    row = [b('berthOther', `${x.berthGuess === 'port' ? '우현' : '좌현'}입니다`), moreB, null, null];
  } else if (id === 'bayEnd') {
    row = [bay, b('report', '보고 창'), moreB, undo];
  } else {
    //  5.76: «끝» 장면에서도 그 홀드에 실을 것이 있으면 작은 단추로 남긴다
    row = [bay, moreB, (id === 'shipEnd' || id === 'mineEnd') && x.loadNext ? b('loadHere', '이 홀드 바로 선적') : null, undo];
  }
  return x.busy ? row.map((s) => (s ? { ...s, disabled: true } : null)) : row;
}

//  경고 줄(설계 2-4) — 카드 한 장(트윈이면 두 대)의 것을 차례대로 모은다.
const WARN_ORDER = ['key', 'above', 'deckLeft', 'shift', 'posUnknown', 'weight', 'seal', 'iso', 'swap', 'picked'];
function sealTextOf(s) {
  if (!s) return '';
  if (s.error !== false && s.unknown) return '실 끝자리 확인 — 실오류';   // 5.84-01: 여섯 자리 신고
  if (s.error !== false && s.trunc) return '실 끝자리 빠짐';
  if (s.error !== false && s.zero) return '실 앞자리 0 빠짐';
  if (s.error) return `🚨 실오류 — 신고 실 ${s.big}`;
  if (s.dup) return `🔒 실번호가 ${s.dup} 와 같음`;
  return '';
}
function weightTextOf(w) {
  if (!w) return '';
  if (w.over) return `⚠ 합계 ${w.totalText} — 한 대씩 권합니다`;
  if (w.imbal) return `⚠ 무게차 ${w.diffText} — 수평 주의`;
  if (w.heavy) return `⚠ 합계 ${w.totalText} — 55t까지 트윈 가능`;
  return '';
}
function cardWarns(c, mode) {
  const out = [];
  const add = (id, text, tone) => { if (text) out.push({ id, text, tone }); };
  add('key', c.keyBelow && mode !== 'loading' ? '🔑 아래는 키자리 — 내리지 마세요' : '', 'key');
  add('above', c.above ? (mode === 'loading' ? '⚠ 아래에 안 실은 칸이 있음' : '⚠ 위에 안 내린 컨이 있음') : '', 'red');
  add('shift', c.shift ? '◆ 시프팅 — 다시 실을 컨' : (c.keep ? '🟡 평택에서 안 내립니다' : ''), 'amber');
  add('posUnknown', c.posUnknown ? '⚠ 계획 칸에 다른 컨 — 실린 칸을 지정하세요' : '', 'amber');
  add('seal', sealTextOf(c.seal), 'red');
  //  5.76(02g 11): 실오류와 중복이 겹치면 중복도 따로 센다(«외 N»)
  if (c.seal && c.seal.dup && !sealTextOf(c.seal).startsWith('🔒')) add('seal', `🔒 실번호가 ${c.seal.dup} 와 같음`, 'red');
  add('iso', c.isoDiff ? '⚠ 규격이 자료마다 다름 — 고르기' : '', 'amber');
  add('swap', c.swapSlot ? `🔄 맞교환 자리 — 계획 칸 ${c.swapSlot}` : '', 'blue');
  if (c.picked) add('picked', c.picked.otherBay ? `${c.picked.otherBay} 화물입니다` : `계획 ${c.picked.planned} 대신 · 원래 자리 ${c.picked.pos}`, 'blue');
  return out;
}
export function warnsOf(x) {
  const all = [];
  for (const c of x.cards || []) for (const w of cardWarns(c, x.mode)) all.push({ ...w, side: c.side || '' });
  if (x.deckLeft > 0) all.push({ id: 'deckLeft', text: `⚠ 데크 ${x.deckLeft}대 남음 — 홀드를 먼저 하는 중`, tone: 'amber', side: '' });
  const wt = weightTextOf(x.weight);
  if (wt) all.push({ id: 'weight', text: wt, tone: x.weight.over ? 'red' : 'amber', side: '' });
  //  두 대가 같은 글이면 하나로 세고 이름표를 뺀다
  const merged = [];
  for (const w of all) {
    const same = merged.find((m) => m.id === w.id && m.text === w.text);
    if (same) same.side = ''; else merged.push({ ...w });
  }
  const picked = merged.some((w) => w.id === 'picked');
  const rank = (id) => (picked && id === 'picked' ? 0.5 : WARN_ORDER.indexOf(id));
  return merged.sort((a, b) => rank(a.id) - rank(b.id)).map((w) => ({ ...w, text: w.side ? `${w.side} ${w.text}` : w.text }));
}
export const warnLineOf = (list) => (list && list.length ? { ...list[0], more: list.length - 1 } : null);

//  커버를 열기 전 통과화물 — 알리기만 한다(02b 5). 막지 않는다.
export function coverWarnOf(cv) {
  if (!cv || !cv.n) return null;
  const text = cv.kind === 'approx' ? `데크에 통과화물 ${cv.n}대 — 어느 장 위인지 모릅니다` : cv.kind === 'doubt' ? `커버 영역 확인 ${cv.n}대` : `⚠ 커버 위 ${cv.n}대 — 치워야 열립니다`;
  return { id: 'cover', text, tone: cv.kind === 'list' ? 'red' : 'amber' };
}
export const failWarnOf = () => ({ id: 'fail', text: '⚠ 보고를 저장하지 못했습니다. 다시 누르세요.', tone: 'red' });

//  알림 종류 — [더보기 N] 의 N 이고 상태 줄 차례다(설계 2-5·2-6). 대수가 아니라 종류 수.
function alarmItems(x) {
  const out = [];
  const add = (id, text, tone = 'amber') => out.push({ id, text, tone });
  if (x.noPosN > 0) add('nopos', `자리 없음 ${x.noPosN}`, 'red');
  if (x.nConf > 0) add('conflict', `불일치 ${x.nConf}`, 'red'); else if (x.nNoTerm > 0) add('conflict', `터미널 미확인 ${x.nNoTerm}`);
  if (x.ownPause) add('pause', '작업 중단 중'); else if (x.resumeMissing) add('pause', '재개 보고 없음', 'red');
  if (x.heldMine > 0) add('held', `보류 ${x.heldMine}`); else if (x.heldOther > 0) add('held', `다른 베이 보류 ${x.heldOther}`);
  if (x.hatchN > 0) add('hatch', `해치 알림 ${x.hatchN}`);
  if (x.extraN > 0) add('extra', `초과분 ${x.extraN}`);
  return out;
}
export const alarmsOf = (x) => alarmItems(x).map((a) => a.id);

//  상태 줄 세 줄(5.85-02) — parts(첫 줄) · sub(둘째 줄) · ship(셋째 줄). 수는 x.left(remainCount 한 벌)의 것이다. 좁으면 괄호(drop)부터 버린다.
export function statusOf(x) {
  const L = x.left, items = alarmItems(x);
  const part = (k, node, drop) => (node ? { k, node, drop } : null);
  const tierHead = tierHeadOf(L), split = L && L.tier ? splitTextOf(L.tier) : '';
  const shipLine = [];
  if (L && (L.ship.n > 0 || L.ship.worked > 0 || L.planShift > 0)) {
    const rest = splitTextOf(L.ship, L.planShift), paren = doneTextOf(L.ship, L.mode);
    shipLine.push({ k: 'ship', node: shipHeadOf(L) });
    if (paren) shipLine.push({ k: 'shipPar', node: paren, drop: 1 });
    if (rest) shipLine.push({ k: 'shipSplit', node: `· ${rest}` });
  }
  const ship = shipLine;
  if (items.length) {
    const left = items.slice(0, 2), more = items.length - left.length;
    const sub = [part('tier', tierHead), part('split', split)].filter(Boolean);
    return { left, more, text: `${left.map((a) => a.text).join(' · ')}${more ? ` · 외 ${more}` : ''}`, parts: [], sub, ship, alarm: true };
  }
  const parts = [part('follow', x.follow ? `${x.follow} 따라가는 중` : '', 2), part('tier', tierHead),
    tierHead ? { ...part('par', doneTextOf(L.tier, L.mode), 1), k: 'par', sep: ' ' } : null].filter((p) => p && p.node);
  const text = parts.map((p, i) => `${i ? (p.sep ?? ' · ') : ''}${p.node}`).join('');
  return { left: [{ id: 'count', text, tone: '' }], more: 0, text, parts, sub: split ? [{ k: 'split', node: split }] : [], ship, alarm: false };
}

//  상태 줄 오른쪽 하나 — 카드와 «단을 고르세요» 에서만. 앞 단계와 끝 장면은 비운다.
export function rightOf(x, id = sceneOf(x).id) {
  if (id !== 'card' && id !== 'noTier') return null;
  if (x.pulledOn) return { kind: 'unpull', text: '원래 순서로' };
  if (x.bayFirstLab) return { kind: 'releaseBayFirst', text: `${x.bayFirstLab} 먼저 · 풀기` };
  if (x.streamPref) return { kind: 'order', text: `${x.prefLabel || x.streamPref}부터 ▾` };
  return { kind: 'order', text: `${x.rowFrom === 'sea' ? '해상부터' : '육상부터'} ${x.nCond ? `+${x.nCond} ` : ''}바꾸기` };
}

//  판 이름은 지금 상태에서 나온다(설계 7-1) — 위에서부터 처음 맞는 하나. w2 = BV 가 든 이름(bay·equip·more·warn·undo·eseal).
export const SHEET_TITLE = { bay: '장 고르기', equip: '호기 바꾸기', more: '더보기', warn: '경고', undo: '되돌리기', hold: '보류 사유', order: '순서', pos: '위치 틀림', slot: '자리 확인', fix: '다른 컨', xray: 'X-RAY 실번호', seal: '실번호', ask: '답', eseal: '엠티실' };
export function sheetNameOf(x) {
  if (x.editXCn) return 'xray';
  if (x.editSealCn) return 'seal';
  if (x.ask) return 'ask';
  if (x.w2Sheet && x.w2Sheet !== 'eseal') return x.w2Sheet;
  if (x.hold) return 'hold';
  if (x.order) return 'order';
  if (x.posPick) return 'pos';
  if (x.slot) return 'slot';
  if (x.fix) return 'fix';
  return x.w2Sheet || '';
}
