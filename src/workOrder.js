// 양하·선적 작업 순서 조건 한 벌(4.09 양하 · 5.32 선적) — 호기별로 기억한 로우 방향·부류 조건(풀·엠티·일반·리퍼·20·40·트윈·싱글·위험물부터)·선적 묶음을 읽고 고른다 (자동 가이드·미르·시험이 같이 쓴다)
//
//  검수사 2026-10-07 «양하 방법을 해상 부터 육상부터 20부터 40부터 리퍼부터 이런조건들을 다 적용할수 있게 해주세요» ·
//  «장비 기사의 작업 방법이 틀려서 입니다» · «리퍼부터 일반부터등등».
//  저장 자리 — 항차 info.workOrder/{N호기} = { rowFrom:'land'|'sea', prefs:'RF,20', loadRowFrom?:'land', loadPrefs?:'20,DG', loadOrder?:'row'|'block'|'size', at, by } (5.32 선적 칸은 기본값이면 안 둔다).
//    호기를 모르는 기기는 '전체' 칸에 쓴다. 읽을 때는 그 호기 칸 → '전체' 칸 → 옛 항차 info.seqRowFrom(로우 방향만) 순서다.
//  prefs 는 «먼저 고른 것이 우선» 인 순서 목록이다. 서로 어긋나는 조건은 한 번에 못 건다(togglePref).
//  ⚠ 이 파일은 순수 함수만 둔다(firebase·utils 를 부르지 않는다) — guidedQueue·mir·firebase 어디서 불러도 순환이 안 생긴다.

export const ORDER_PREF_KEYS = ['F', 'E', 'GEN', 'RF', '20', '40', 'TW', 'SG', 'DG'];   // 4.78: 트윈부터(TW)·싱글부터(SG) 추가 · 5.32: 위험물부터(DG)
export const ORDER_PREF_LABEL = { F: '풀', E: '엠티', GEN: '일반', RF: '리퍼', '20': '20', '40': '40', TW: '트윈', SG: '싱글', DG: '위험물' };   // «○부터» 앞 글자
export const ALL_EQUIP_KEY = '전체';
//  ★ 5.53 — 선적 묶음 값 한 벌(단추 순서 그대로). 읽기·쓰기·기본 판정·화면 단추가 이 목록으로 가린다 — 모르는 값은 기본(도착항 묶음).
export const LOAD_ORDER_KEYS = ['pod', 'row', 'block', 'size'];
export function loadOrderOf(v) { return LOAD_ORDER_KEYS.includes(v) ? v : 'pod'; }

//  함께 걸 수 없는 조건 — 새로 누른 쪽이 이긴다. 엠티는 «풀 일반·풀 리퍼» 와 모순이고(1.57 «리퍼 엠티는 일반 엠티와 같다»), 20↔40·일반↔리퍼·트윈↔싱글도 한 가지만.
const CLASH = { F: ['E'], E: ['F', 'GEN', 'RF'], GEN: ['RF', 'E'], RF: ['GEN', 'E'], '20': ['40'], '40': ['20'], TW: ['SG'], SG: ['TW'] };

export function normalizePrefs(v) {
  const list = Array.isArray(v) ? v : String(v == null ? '' : v).split(',');
  const out = [];
  for (const x of list) { const k = String(x).trim(); if (ORDER_PREF_KEYS.includes(k) && !out.includes(k)) out.push(k); }
  return out;
}

//  누르면 켜고(맨 뒤 우선순위로), 다시 누르면 끈다. 어긋나는 것은 빼고 켠다.
export function togglePref(list, key) {
  const cur = normalizePrefs(list);
  if (!ORDER_PREF_KEYS.includes(key)) return cur;
  if (cur.includes(key)) return cur.filter((k) => k !== key);
  return [...cur.filter((k) => !(CLASH[key] || []).includes(k)), key];
}

//  RTDB 키로 못 쓰는 글자(. # $ [ ] /)는 밑줄로 바꾼다. 호기 이름은 «3호기» 처럼 안전하지만 손으로 넣은 값을 막아 둔다.
export function workOrderKey(equip) {
  const k = String(equip || '').trim().replace(/[.#$[\]/]/g, '_');
  return k || ALL_EQUIP_KEY;
}

//  항차 info 와 이 기기의 호기로 지금 적용할 순서를 읽는다. 항상 { rowFrom, prefs, from, at, by } 를 돌려준다.
//   from = 'equip'(그 호기 칸) | 'all'('전체' 칸) | 'legacy'(옛 항차 seqRowFrom 만) | 'none'(아무 설정 없음)
export function workOrderOf(info, equip) {
  const w = info && typeof info === 'object' ? info.workOrder : null;
  const ek = workOrderKey(equip);
  let rec = null, from = 'none';
  if (w && typeof w === 'object') {
    if (equip && w[ek] && typeof w[ek] === 'object') { rec = w[ek]; from = 'equip'; }
    else if (w[ALL_EQUIP_KEY] && typeof w[ALL_EQUIP_KEY] === 'object') { rec = w[ALL_EQUIP_KEY]; from = 'all'; }
  }
  const legacy = info && info.seqRowFrom === 'sea' ? 'sea' : 'land';
  const own = rec && (rec.rowFrom === 'sea' || rec.rowFrom === 'land') ? rec.rowFrom : null;
  if (!rec && info && info.seqRowFrom === 'sea') from = 'legacy';
  //  5.31 — 선적 순서(loadOrder) — 'pod' 도착항 묶음(기본, 3.72-01) | 'row' 같은 단은 로우 순서. 검수사 2026-11-29 11:10 «아무리 바꿔도 순서대로가 안됨» → «여러모드로 놓아주면 됩니다».
  //  ★ 5.32 — 'block' 포트 블록(같은 도착항 로우 묶음을 바닥부터 맨 위까지, 검수사 2026-11-30 «포트별로 야적했는지 베이별로 야적했는지에 따라»).
  //  ★ 5.53 — 'size' 크기 블록(로우 주인 = 규격 20/40 + 도착항, 20·40 베이를 한 장으로). 값 가리기는 loadOrderOf 한 벌.
  const loadOrder = loadOrderOf(rec && rec.loadOrder);
  //  ★ 5.32 — 선적 로우 방향·부류 조건은 양하와 따로 적는다(loadRowFrom·loadPrefs). 선적 기본은 해상부터(종전 고정값) —
  //    검수사 2026-11-30 «육상 해상부터가 있으면 그걸 번갈아 선택하면서 육상과 해상쪽을 선적 할수 있고 나머지 중간은 순서대로 하면 실릴수 있을것입니다».
  const loadRowFrom = rec && rec.loadRowFrom === 'land' ? 'land' : 'sea';
  return { rowFrom: own || legacy, prefs: normalizePrefs(rec && rec.prefs), loadRowFrom, loadPrefs: normalizePrefs(rec && rec.loadPrefs), loadOrder, from, at: (rec && rec.at) || 0, by: (rec && rec.by) || '' };
}

//  ★ 5.32 — 이 모드(양하·선적)에 걸 순서 한 벌. 화면 큐·미르·단추가 같은 값을 쓴다.
export function modeOrderOf(wo, mode) {
  const w = wo || {};
  if (mode === 'loading') return { rowFrom: w.loadRowFrom === 'land' ? 'land' : 'sea', prefs: normalizePrefs(w.loadPrefs), loadOrder: loadOrderOf(w.loadOrder) };
  return { rowFrom: w.rowFrom === 'sea' ? 'sea' : 'land', prefs: normalizePrefs(w.prefs), loadOrder: 'pod' };
}
//  ★ 5.32 — 모드의 기본 로우 방향(양하 육상부터 · 선적 해상부터). 바꾼 값이 기본과 다르면 단추를 주황으로 칠한다.
export const DEFAULT_ROW_FROM = { discharge: 'land', loading: 'sea' };
//  ★ 5.32 — 저장할 칸(fbSetWorkOrder 가 그대로 적는다). 기본값은 칸을 두지 않는다 — 옛 판 앱이 읽어도 종전과 같다.
export function workOrderRecord(order, at, by) {
  if (!order) return null;
  const lp = normalizePrefs(order.loadPrefs);
  return {
    rowFrom: order.rowFrom === 'sea' ? 'sea' : 'land',
    prefs: normalizePrefs(order.prefs).join(','),
    ...(loadOrderOf(order.loadOrder) !== 'pod' ? { loadOrder: loadOrderOf(order.loadOrder) } : {}),   // 5.53: 기본(pod) 아닌 값만 — 크기 블록 포함
    ...(order.loadRowFrom === 'land' ? { loadRowFrom: 'land' } : {}),
    ...(lp.length ? { loadPrefs: lp.join(',') } : {}),
    at, by: by || '',
  };
}
//  ★ 5.32 — 그 모드 칸만 바꾼 새 순서(다른 모드 칸은 그대로). 모두 기본이면 null(그 호기 칸을 지운다).
export function nextWorkOrder(wo, mode, patch) {
  const cur = { rowFrom: wo.rowFrom, prefs: wo.prefs, loadRowFrom: wo.loadRowFrom, loadPrefs: wo.loadPrefs, loadOrder: wo.loadOrder };
  const p = patch || {};
  if (mode === 'loading') {
    if ('rowFrom' in p) cur.loadRowFrom = p.rowFrom;
    if ('prefs' in p) cur.loadPrefs = p.prefs;
    if ('loadOrder' in p) cur.loadOrder = p.loadOrder;
  } else {
    if ('rowFrom' in p) cur.rowFrom = p.rowFrom;
    if ('prefs' in p) cur.prefs = p.prefs;
  }
  return cur;
}
export function isDefaultWorkOrder(o) {
  return !o || ((o.rowFrom || 'land') === 'land' && !normalizePrefs(o.prefs).length && (o.loadRowFrom || 'sea') === 'sea' && !normalizePrefs(o.loadPrefs).length && loadOrderOf(o.loadOrder) === 'pod');
}

//  5.31 선적 순서 이름 — 화면 칩·미르가 같은 글을 쓴다.
export const LOAD_ORDER_LABEL = { pod: '도착항 묶음', row: '로우 순서', block: '포트 블록', size: '크기 블록' };   // 5.32: 포트 블록 · 5.53: 크기 블록

//  한 줄 문구 — «육상부터 · 리퍼 → 20부터». 화면 줄·미르 답이 같은 글을 쓴다.
//  ★ 5.32 — mode 를 주면 그 모드 칸(선적이면 loadRowFrom·loadPrefs·묶음)으로 쓴다. 안 주면 종전(양하) 그대로.
export function workOrderText(wo, mode) {
  const m = modeOrderOf(wo, mode === 'loading' ? 'loading' : 'discharge');
  const row = m.rowFrom === 'sea' ? '해상부터' : '육상부터';
  const head = mode === 'loading' ? `${row} · ${LOAD_ORDER_LABEL[m.loadOrder]}` : row;
  return m.prefs.length ? `${head} · ${m.prefs.map((k) => `${ORDER_PREF_LABEL[k]}부터`).join(' → ')}` : head;
}
