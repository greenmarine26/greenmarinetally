// 호기 이동 말(철수·이동·복귀·장비교체·철수 취소·다른 배로 옮김)을 읽는 한 벌 — nlSearch 의 4.76·5.14 문법을 옮기고 시각·이름·사유를 붙여 읽는다(5.68). 순수 모듈
//   검수사 2026-11-08 «장비교체 철수 같은것들을 앱에서 바꿀수 있어야 합니다» · 2026-12-24 09:31 «미르에게 시간에 철수호기를 알리면 앱에 적용이 되게 해야 할것입니다».
//   돌려주는 것 { kind:'withdraw'|'move'|'return'|'cancel'|'ship'|'roro'|'range', equip, equips?(여럿), all?(전 호기), to, raw, at?, name?, names?, unknown?, reason?, ship?(말한 배) } — 기록은 화면이 crane_move 보고로 적는다(craneMove.js).
import { readReportWords, dropUnknown, dropShip, withoutNames, reasonBefore, reasonAfter, isReasonWord, notDoneOf, craneListsOf, WHOLE_RE } from './reportWords.js';

//  호기 번호는 앞 글자가 숫자가 아닌 1~9 한 자리만 — «105호기»·«15호기»가 5호기로 읽히지 않게(독립 감사). 105호기는 RORO 램프라 갱이 아니다(kind 'roro' — 기록하지 않고 미르가 그렇게 답한다).
const NO = '(?<!\\d)(\\d{1,3})\\s*호기';
const okNo = (d) => /^[1-4]$/.test(d);   // 평택 크레인은 1~4호기 — 5~9호기는 기록하지 않고 미르가 «1~4호기만 압니다» 라고 답한다(kind 'range')
const badNo = (d) => /^[5-9]$/.test(d) || d === '105';
const N = (x) => `${x}호기`;
//  «철수 취소»·«철수 아니야»·«철수 안 했어» — 적힌 철수를 거두는 말(4.76). 그 밖의 부정·물음·예정·남의 말은 reportWords.notDoneOf 한 벌이 거른다.
const CANCEL = /철수\s*(?:보고\s*)?(?:를\s*|는\s*)?(?:취소|아니|안\s*(?:했|함|한)|하지\s*않|한\s*(?:거|건|게)\s*아니|한\s*거\s*아냐)|철수\s*(?:한|했)(?:거|건|게|것)\s*아니/;
//  «1호기 복귀 취소» — 적힌 복귀를 거둔다(다시 철수해 있는 호기).
const CANCEL_BACK = /복귀\s*(?:보고\s*)?(?:를|는)?\s*(?:취소|지워)/;
const RX = {
  no: new RegExp(NO),
  swap: new RegExp(`${NO}\\s*(?:에서|는|가|를|가\\s*)?\\s*(?:장비\\s*)?(?:교체|이동|옮)\\S*\\s*${NO}`),
  fromTo: new RegExp(`${NO}\\s*에서\\s*${NO}\\s*(?:로|으로)`),
  out: new RegExp(`${NO}\\s*(?:는|가|를|도)?\\s*철수`),
  outTo: new RegExp(`${NO}\\s*(?:로|으로)\\s*(?:이동|옮|갔|가|넘어|바꿔)`),
  ship: new RegExp(`${NO}\\s*(?:(\\d{1,2})\\s*(?::|시)\\s*(\\d{1,2}|반)?\\s*분?\\s*(?:에|부터|쯤)?\\s*)?([A-Za-z]{4})(?:\\s*\\d{3,5}[A-Za-z]?)?\\s*(?:으로|로|에)\\s*(?:이동\\s*(?:했|함|됐|됨|완료)|이동(?=\\s*(?:맞|$|[.!~])|\\s*$)|옮겼|넘어갔|갔(?:어|다|음|습니다|어요|네)?(?=\\s*(?:맞|$|[.!~]))|투입\\s*(?:했|됐|함|됨)|붙었)`),
  to: new RegExp(`${NO}\\s*(?:로|으로)\\s*(?:이동|옮겼|갔|넘어|바꿨|바꿔)`),
  back: new RegExp(`${NO}\\s*(?:복귀|재투입|다시\\s*투입|다시\\s*들어)`),
};
/** 4.76·5.14 문법 그대로 — 글 하나에서 호기 이동 하나. */
function wordsOf(mt) {
  const badSet = (d) => (d === '105' ? { kind: 'roro', equip: '105호기', to: '', raw: mt } : { kind: 'range', equip: `${d}호기`, to: '', raw: mt });
  const pick = (d, set) => (okNo(d) ? set() : badNo(d) ? badSet(d) : null);
  let m;
  if (CANCEL.test(mt) || CANCEL_BACK.test(mt)) {
    //  부정문·취소 — 철수가 아니다. «3호기 철수 취소» 처럼 호기를 말하면 그 호기만.
    const e = RX.no.exec(mt);
    return { kind: 'cancel', ...(CANCEL.test(mt) ? {} : { of: 'return' }), equip: e && okNo(e[1]) ? N(e[1]) : '', to: '', raw: mt };
  }
  if ((m = RX.swap.exec(mt)) || (m = RX.fromTo.exec(mt))) return okNo(m[1]) && okNo(m[2]) ? { kind: 'move', equip: N(m[1]), to: N(m[2]), raw: mt } : badNo(m[1]) ? badSet(m[1]) : badNo(m[2]) ? badSet(m[2]) : null;
  if ((m = RX.out.exec(mt))) return pick(m[1], () => { const to = RX.outTo.exec(mt); return { kind: 'withdraw', equip: N(m[1]), to: to && okNo(to[1]) ? N(to[1]) : '', raw: mt }; });
  if ((m = RX.ship.exec(mt))) {
    //  5.14 «2호기 04:00 KSKM으로 이동» — 호기가 다른 배로 옮김(검수사 2026-11-19 07:28). 판정·답·기록은 craneShipMove.js 한 벌.
    //    지난 일·보고 꼴만 받는다(감사 상1) — «가야 돼»·«가지마»·«옮길게»·«이동해»·«넘어갈 거야»·«붙일까» 는 기록 말이 아니다.
    const neg = /안\s*맞|아니|틀려|틀렸|틀린/.test(mt);
    return pick(m[1], () => ({ kind: 'ship', equip: N(m[1]), to: '', toShip: m[4].toUpperCase(), hh: m[2] == null ? '' : m[2], mm: m[3] == null ? '' : (m[3] === '반' ? '30' : m[3]), force: !neg && /맞아|맞다|맞습니다|맞아요|확실/.test(mt), raw: mt }));
  }
  if ((m = RX.to.exec(mt))) return pick(m[1], () => ({ kind: 'move', equip: '', to: N(m[1]), raw: mt }));
  if ((m = RX.back.exec(mt))) return pick(m[1], () => ({ kind: 'return', equip: N(m[1]), to: '', raw: mt }));
  return null;
}

//  5.68 — 옛 문법이 못 받던 꼴. 시각·이름을 걷어 낸 글(core)만 받는다.
const END = '(?:\\s*(?:했어요|했어|했음|했습니다|했다|하였음|하였습니다|함|됨|됐어요|됐어|됐습니다|완료|입니다|이에요|이야|예요|요|해\\s*줘|적어\\s*줘|기록(?:해\\s*줘)?|보고))*\\s*$';
const SWAP1 = new RegExp(`^(.*?)(?:장비|크레인)\\s*교체${END}`);                                                  // «1호기 장비교체» — 호기 하나
const SWAP2 = new RegExp(`${NO}\\s*(?:에서|을|를|는|가|이)?\\s*${NO}\\s*(?:로|으로)\\s*(?:장비\\s*|크레인\\s*)?(?:교체|변경|대체)`);
const TAKE = new RegExp(`${NO}\\s*(?:에서|는|이|가|를|을|도)?\\s*(.{0,24}?)\\s*(철수|복귀|재투입)(?=\\s|$|[하했함됐됨])`);        // 호기와 동사 사이에 사유·이름 꼴이 낀 말
const BARE = new RegExp(`^(.{0,24}?)\\s*(철수|복귀)${END}`);                                                       // 호기 없이 이름·시각만 — «홍길동 04:21 철수»
const SWAPPED = new RegExp(`^(.*?)(?:장비|크레인)\\s*교체\\s*(?:작업\\s*)?(?:이|가|를|을|은|는|도)?\\s*(?:다\\s*)?(?:완료|종료|끝(?:났|남|냈|냄)?|마쳤|마침|됐|했으니\\s*복귀)(?:어요|어|음|습니다|다)?${END}`);   // «1호기 장비교체 완료» — 갈아 끼우고 다시 일한다(복귀)
const FIRST = /^(?:.{0,24}?\s)?(철수|복귀|(?:장비|크레인)\s*교체)(?:했어요|했어|했음|했습니다|함)?\s+(?=[1-9])/;                          // «철수 1호기 04:21» — 동사가 앞에 온 말
const ALL = new RegExp(`^\\s*${WHOLE_RE.source}\\s*(?:다\\s*)?(?:는|은|가|이|를|을|도)?\\s*(철수|복귀)${END}`);                              // «전 호기 철수»
const DOING = /(?:끝나고|끝내고|마치고|완료하고|종료하고|중단하고|하고)\s*$/;
function looseOf(core, W) {
  let m;
  if ((m = SWAP2.exec(core))) return okNo(m[1]) && okNo(m[2]) ? { kind: 'move', equip: N(m[1]), to: N(m[2]), reason: '장비교체' } : null;
  const W1 = (x) => dropUnknown(x, W.unknown).replace(new RegExp(NO, 'g'), ' ').replace(/[가-힣]*(?:에서|는|이|가|를|을|도)(?=\s|$)|\s/g, '');
  if (/(?:장비|크레인)\s*교체/.test(core) && !/중단|중지|철수/.test(core) && (m = SWAPPED.exec(core)) && !W1(m[1])) {
    const no = (craneListsOf(m[1])[0] || { nos: [] }).nos[0];
    return !no ? (W.names.length ? { kind: 'return', equip: '', to: '', reason: '장비교체 완료' } : null) : okNo(no) ? { kind: 'return', equip: N(no), to: '', reason: '장비교체 완료' } : null;
  }
  if (/(?:장비|크레인)\s*교체/.test(core) && !/중단|중지|철수|복귀/.test(core) && (m = SWAP1.exec(core))) {
    const nos = [...m[1].matchAll(new RegExp(NO, 'g'))].map((x) => x[1]);
    const left = dropUnknown(m[1], W.unknown).replace(new RegExp(NO, 'g'), ' ').replace(/[가-힣]*(?:에서|는|이|가|를|을|도)(?=\s|$)|\s/g, '');
    if (nos.length === 1 && (!left || isReasonWord(left))) return okNo(nos[0]) ? { kind: 'withdraw', equip: N(nos[0]), to: '', reason: '장비교체' } : { kind: nos[0] === '105' ? 'roro' : 'range', equip: `${nos[0]}호기`, to: '' };
    if (!nos.length && !left && W.names.length) return { kind: 'withdraw', equip: '', to: '', reason: '장비교체' };
  }
  if ((m = FIRST.exec(core)) && !/호기/.test(m[0])) {
    const L = craneListsOf(core)[0];
    if (L && L.i === m[0].length) { const kind = m[1] === '복귀' ? 'return' : 'withdraw'; return okNo(L.nos[0]) ? { kind, equip: N(L.nos[0]), to: '', ...(/교체/.test(m[1]) ? { reason: '장비교체' } : {}) } : badNo(L.nos[0]) ? { kind: 'range', equip: N(L.nos[0]), to: '' } : null; }
  }
  if ((m = ALL.exec(core))) return { kind: m[1] === '철수' ? 'withdraw' : 'return', equip: '', to: '', all: true };
  if ((m = TAKE.exec(core)) && !/호기/.test(m[2])) {
    const mid = dropUnknown(m[2], W.unknown), why = DOING.test(mid) ? mid.replace(/하고\s*$|고\s*$/, '').trim() : reasonBefore(mid);
    if (!mid || why) { const kind = m[3] === '철수' ? 'withdraw' : 'return'; return okNo(m[1]) ? { kind, equip: N(m[1]), to: '', ...(why && kind === 'withdraw' ? { reason: why } : {}) } : badNo(m[1]) ? { kind: m[1] === '105' ? 'roro' : 'range', equip: `${m[1]}호기`, to: '' } : null; }
  }
  if (!/호기/.test(core) && (W.names.length || W.at) && (m = BARE.exec(core))) {
    const why = reasonBefore(dropUnknown(m[1], W.unknown));
    if (!m[1].trim() || why || (W.unknown && !dropUnknown(m[1], W.unknown))) return { kind: m[2] === '철수' ? 'withdraw' : 'return', equip: '', to: '', ...(why ? { reason: why } : {}) };
  }
  return null;
}

const NOT_YET = /아직|거의|하는\s*중/;
const START_NEXT = /^\s*(?:작업\s*|선적\s*|양하\s*)?(?:시작|개시)/;   // «1호기 철수 2호기 04:30 시작» 의 04:30 은 시작 시각이다

//  «1호기→2호기 이동»·«1호기 2호기 이동»·«1호기 철수 → 2호기»(되읽기 꼴 그대로) · «0421 1호기 철수» — 호기 이동 말의 네 자리는 시각이다(컨번호를 말할 일이 없다 · 배 이름과 항차 번호는 먼저 걷었다)
const evenOut = (t) => t.replace(/(?<!\d)([1-9])\s*호기\s*(?:→|➡|->|=>)\s*([1-9])\s*호기(?!\s*(?:로|으로))/g, '$1호기에서 $2호기로').replace(/(철수\S*|이동\S*)\s*(?:→|➡|->|=>)\s*([1-9])\s*호기(?!\s*(?:로|으로))/g, '$1 $2호기로')
  .replace(/(?<!\d)([1-9])\s*호기\s+([1-9])\s*호기\s*이동/g, '$1호기에서 $2호기로 이동')
  .replace(/(?<![\d:.\-/])([01]\d|2[0-3])([0-5]\d)(?![\d:.\-/a-z])/i, (m, h, mm) => (/\d\s*[:：]\s*\d{2}|\d\s*시(?!간)/.test(t) ? m : `${h}:${mm}`));

/** 말 → 호기 이동 | null. text 는 «미르야» 를 뗀 글(소문자여도 된다). names — 알아볼 이름(안 주면 직원 명단). */
export function parseCraneMove(text, names = null) {
  const said = String(text || '');
  if (!said.trim()) return null;
  const S = dropShip(said), raw = (m) => (m ? { ...m, raw: said, ...(S.ship ? { ship: S.ship, voy: S.voy } : {}) } : m);
  //  5.14 다른 배로 옮김(«2호기 04:00 KSKM으로 이동»)은 말한 그대로 본다 — 시각이 호기 앞이나 말끝에 온 꼴만 그 시각을 채운다(판정은 craneShipMove 가 종전대로)
  const shipAt = (x, at) => (x.hh === '' && at && !at.bad && at.hh >= 0 ? { ...x, hh: String(at.hh).padStart(2, '0'), mm: String(at.mm).padStart(2, '0') } : x);
  const mt0 = evenOut(said), base0 = wordsOf(withoutNames(mt0, names));
  if (base0 && base0.kind === 'ship') return /[?？]|왜|몇|언제|어디|누구|무슨/.test(said) ? null : shipAt({ ...base0, raw: said }, readReportWords(mt0, names, START_NEXT).at);
  //  여기부터는 배 이름을 걷어 낸 글로 — 배 이름이 어디에 붙어도 같은 기록이다
  const mt = evenOut(S.text), noName = withoutNames(mt, names), nd = notDoneOf(noName);   // «김철수 아니고» 는 철수 취소가 아니다
  if (nd === 'ask') return null;
  const base = raw(wordsOf(noName));
  if (base && base.kind === 'cancel') { const w = readReportWords(mt, names, START_NEXT); return w.at ? { ...base, at: w.at } : base; }   // «22:40 1호기 철수 취소» — 그 시각의 철수를 거둔다
  if (nd || !/철수|이동|복귀|교체|변경|대체|옮|갔|넘어|바꿨|바꿔|투입|들어|붙었/.test(noName)) return null;
  const W = readReportWords(mt, names, START_NEXT);
  const core = evenOut(W.core).replace(/[,·;]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (NOT_YET.test(core)) return null;
  if (W.names.length > 1 && /교대/.test(core)) return null;   // 사람 교대는 crewTimed 가 받는다
  const bare = dropUnknown(core, W.unknown);
  let m = W.plain && !W.redo ? base || looseOf(bare, W) : wordsOf(bare) || looseOf(bare, W) || base;
  if (!m) return null;
  if (m.kind === 'ship') return W.at && !W.at.bad ? raw(shipAt(m, W.at)) : null;
  if (m.kind === 'cancel' || m.kind === 'roro' || m.kind === 'range') return raw(m);
  m = { ...m };
  //  «1호기 철수 2호기로 10번베이 1단 마무리»(카톡 2026-12-24 04:21) — 뒤에 «이동» 이 없어도 철수한 호기가 간 호기다. 그 뒤 말은 거기서 할 일이지 사유가 아니다. «2호기로 인해» 는 간 호기가 아니다.
  const went = m.kind === 'withdraw' ? /철수.*?(?<!\d)([1-4])\s*호기\s*(?:로|으로)(?!\s*인(?:해|한|하여))(?![가-힣])/.exec(bare) : null;
  if (went && !m.to && N(went[1]) !== m.equip) m.to = N(went[1]);
  if (!W.plain) {
    //  «1호기 04:21 2호기로 이동» — 떠난 호기
    if (m.kind === 'move' && !m.equip) { const d = /(?<!\d)([1-4])\s*호기(?:는|이|가|를|을)?\s+([1-4])\s*호기\s*(?:로|으로)/.exec(bare); if (d && N(d[2]) === m.to && d[1] !== d[2]) m.equip = N(d[1]); }
  }
  //  «1호기 고장이라 2호기로 옮겼어»·«2호기 선적 완료 후 1호기로 이동» — 앞에 말한 호기 하나가 떠난 호기다
  if (m.kind === 'move' && !m.equip) { const L = craneListsOf(bare.slice(0, bare.search(new RegExp(`${m.to[0]}\\s*호기\\s*(?:로|으로)`)))).flatMap((x) => x.nos).filter((d) => N(d) !== m.to); if (L.length === 1 && okNo(L[0])) { m.equip = N(L[0]); const w = /(?:선적|양하|작업)\s*(?:완료|종료|중단)/.exec(bare); if (w) m.reason = w[0].replace(/\s+/g, ' '); } }
  //  «1호기 2호기 철수»·«1,2호기 철수» — 함께 말한 호기 모두
  if (/^(?:withdraw|return)$/.test(m.kind) && m.equip) {
    const L = craneListsOf(bare).find((x) => x.nos.length > 1 && x.nos.includes(m.equip[0]));
    if (L) { const bad = L.nos.find((d) => !okNo(d)); if (bad) return raw({ kind: 'range', equip: N(bad), to: '' }); m.equip = N(L.nos[0]); m.equips = L.nos.map(N); if (m.equips.includes(m.to)) m.to = ''; }
  }
  if (!m.reason) {
    if (/(?:장비|크레인)\s*교체/.test(bare)) m.reason = '장비교체';
    else if (m.kind !== 'return') {
      const vi = bare.search(/철수|이동|옮겼|갔|넘어|바꿨|바꿔/), noC = (x) => x.replace(/(?<!\d)\d{1,3}\s*호기로\s*인(?:해서?|한|하여)/g, ' ').replace(/(?<!\d)\d{1,3}\s*호기(?:에서|으로|로|는|이|가|를|을|도)?/g, ' ');
      const why = reasonBefore(noC(bare.slice(0, vi))) || (went ? '' : (() => { const a = reasonAfter(noC(bare.slice(vi).replace(/^(?:철수|이동|옮겼|갔|넘어|바꿨|바꿔)\S*/, ''))); return (isReasonWord(a) || /(?:사유|이유|원인)(?:는|은|가)?\s*\S/.test(bare.slice(vi))) && !/마무리|이동|번\s*베이/.test(a) ? a : ''; })());
      if (why) m.reason = why;
    }
  }
  const nm = [...new Set(W.names.map((x) => x.name))];
  return { ...raw(m), ...(W.at ? { at: W.at } : {}), ...(nm.length ? { name: nm[0] } : {}), ...(nm.length > 1 ? { names: nm } : {}), ...(W.unknown ? { unknown: W.unknown } : {}), ...(W.redo ? { redo: true } : {}), ...(W.was ? { was: true } : {}) };
}
