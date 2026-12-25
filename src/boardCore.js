// 수석 상황판의 셈·판정 한 벌 — 지금 화면(ChiefDashboard)과 새 화면이 같이 부른다. ChiefDashboard.jsx 에서 내용을 바꾸지 않고 옮겼다.
import { keepInShiftOf, mfnInPtkOf, isPyeongtaekPort, ownDirCns, bookingFillOfSec, isShiftOffPtk, progressOf, isWorkingNow, boardBaysOf } from './utils.js';
import { clockText } from './spokenClock.js';
import { CRANE_MOVE_KO } from './utils.js';
import { hasTermBoard } from './components/TermBoardPanel.jsx';
export function computeStats(section, mode, shiftSet, keepOnboard) {   // 2.89-06 · 4.48 keepOnboard · 4.53: 연막검사가 동작으로 재도록 내보낸다(HomePage.computeStats 와 같은 사정)
  // V7.40: 평택분 판정을 모드별로 정확히 (지침 7.1 — 양하=POD평택, 선적=POL평택).
  //   이전: POL∨POD 평택이면 카운트 → 양하 EDI에서 평택발 타항행 컨까지 평택분으로 잡혀 과대 집계.
  //  ★ 4.24 (NaN 수리) — 구역이 없을 때도 아래 끝 줄과 **같은 모양**을 돌려준다. 종전엔 workTotal·workDone 이 없어
  //    voyageStats 의 totalDone·totalAll 이 undefined + 수 = NaN 이 됐다(한쪽 구역 없는 항차 — 사본 17항차 중 11항차):
  //    「전체 확인」 «NaN / NaN대» · 보드 카드 하단 «NaN /NaN (0%)». 합산하는 쪽(voyageStats·total·LiveShipCard)은 이 값만 더한다 — 판정은 여기 한 곳.
  if (!section) return { total: 0, done: 0, workTotal: 0, workDone: 0, extra: 0, ptk: 0, matched: 0, missing: 0, forecastEdi: false, planSlots: 0 };
  const ediContainers = section.ediContainers || {};
  const records = section.records || {};
  const completed = section.completed || {};
  const ediValues = Object.values(ediContainers);
  const ptkCns = new Set();
  // V9.37-02: 홈 카드(HomePage.computeStats)와 **같은 규칙**. 플랜 가상 EDI는 cn 이 없어(확답 ④)
  //   c.cn 으로 넣으면 undefined 가 Set에서 1개로 합쳐진다(TMPZ 370 → 1). 키를 폴백 식별자로.
  Object.entries(ediContainers).forEach(([key, c]) => {
    if (!c) return;
    const isPtk = mode === 'discharge' ? isPyeongtaekPort(c.pod)
      : mode === 'loading' ? isPyeongtaekPort(c.pol)
      : (isPyeongtaekPort(c.pol) || isPyeongtaekPort(c.pod));
    if (isPtk) ptkCns.add(c.cn || key);
  });
  // TallyOne 1.11: 모수에서 **반대 방향 리스트**를 뺀다. 항차번호가 방향까지 같은 배(N_N 타입)는
  //   메일함 폴더가 하나라 양하·선적 리스트가 섞여 들어와, 양하 카드가 두 리스트를 합산해
  //   `평택 778`(= 양하 371 + 선적 407) 로 나왔다(SWSP 2606N, 2026-08-06 실측).
  //   POL/POD 로 확정된 것만 뺀다 — 근거 없는 레코드는 그대로 센다.
  const recordCns = new Set(ownDirCns(records, mode).filter((cn) => !isShiftOffPtk(shiftSet, records, mode, cn)));   // 2.89-06 · 4.16: 문지기 한 벌
  //  3.26: 부킹 자리를 실번호가 다 채운 모드 — 자리를 빼고 실번호를 EDI 평택 대상으로(홈 카드 HomePage.computeStats 와 같은 규칙).
  const _bfill = bookingFillOfSec(section, mode);
  if (_bfill && _bfill.filled) {
    [...ptkCns].filter(cn => String(cn).startsWith('__')).forEach(cn => ptkCns.delete(cn));
    recordCns.forEach(cn => ptkCns.add(cn));
  }
  //  ★ 4.53 — 선적 EDI 가 확정한 본선 잔류(시프팅 집합에 든 지시 컨)는 EDI 평택분에서 뺀다(홈 computeStats 와 같은 한 벌 — 안 빼면 보드에 «누락 2»).
  if (mode === 'discharge') for (const cn of keepInShiftOf(keepOnboard, shiftSet)) ptkCns.delete(cn);
  //  4.48-03: 선사 지시 본선 잔류는 예정 — 평택분 합계에서 빼지 않는다(홈 computeStats 와 같은 한 벌
  const _mfnPtk = mode === 'discharge' ? mfnInPtkOf(section, ptkCns) : new Set();   // 4.62-05: MFN 은 매칭도 누락도 아니다 — 홈 카드와 같은 함수 한 벌(검수사 2026-11-01 19:17 «44와 43» · 19:25 «매칭 234 → 235»)
  const matched = [...ptkCns].filter(cn => recordCns.has(cn) && !_mfnPtk.has(cn)).length;
  // V9.37-02: 플랜 슬롯(자리)은 누락이 아니다 — 컨번호는 NOLIST 담당. 3.26: 부킹 자리 `__BOOK_` 도 자리다.
  const planSlots = [...ptkCns].filter(cn => String(cn).startsWith('__')).length;
  const missing = Math.max(0, ptkCns.size - matched - planSlots - _mfnPtk.size);
  //  2.89-07: 작업량·완료는 progressOf 한 벌(홈 카드·현황 요약과 같은 숫자) —
  //    작업량 = 리스트+시프팅 · 완료 = 리스트완료+이 모드 모브 · extra = 분모 밖 완료(V9.57 I4 유지).
  const prog = progressOf(section, mode, shiftSet, ptkCns, keepOnboard);   // 4.48: 본선 잔류(양하만 쓴다)
  //  ★ 4.16: 막대 = 평택분(홈 카드와 같은 한 벌). 작업량(평택분 + 이 모드 모브)은 workTotal·workDone — 보드 전체 % 가 쓴다.
  const total = prog.ptk.total;
  const done = prog.ptk.done;
  const workTotal = prog.total, workDone = prog.done;
  const extra = prog.extra;
  // V8.90: 예상 EDI 판정(홈 카드와 동일 규칙) — 리스트가 있는데 매칭 0이면 예상(프리스토우) EDI.
  const virtual = ediValues.some(c => c && (c._virtualFromList || c._virtualFromPlan));
  const forecastEdi = !virtual && ptkCns.size > 0 && recordCns.size > 0 && matched === 0;
  return { total, done, workTotal, workDone, extra, ptk: ptkCns.size, matched, missing, forecastEdi, planSlots };  // V9.57(I4): extra 추가 · 4.16: 작업량
}

// ── V9.17: 완료 보관소 (archive 노드) — 열람·복원·1년 정리. 수석 전용 조작. ──

//  막대 % 한 벌 — MiniBar(보드 행) · LiveShipCard 아래 합계 · 폰 카드가 같은 식으로 센다(100% 클램프 V9.57 I4).
export function pctOf(done, total) { return total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0; }
//  그 항차의 가장 늦은 완료 시각(양하·선적) — 보드에 올리는 «30분 안에 완료» 판정과 폰 카드 «최근 완료 N분 전» 이 같이 쓴다.
export function lastCompletedAt(voyage, mode) {   // mode 를 주면 그 방향만(5.76 — 새 화면의 «양하 181 끝 13:42»)
  let t = 0;
  for (const m of mode ? [mode] : ['discharge', 'loading']) for (const r of Object.values(voyage?.[m]?.completed || {})) if (r && r.at > t) t = r.at;
  return t;
}
//  항차 표기 «양하 / 선적» — 보드 카드 머리·폰 카드·폰 시트 머리 한 벌(종전 LiveShipCard 안 식 그대로).
export function voyPairOf(info) {
  const d = info?.voy_d, l = info?.voy_l, vv = info?.voy;
  if (d && l && d !== l) return `${d} / ${l}`;
  return d || l || vv || '';
}
//  칸이 몇이든 같은 자 — 호기 3대까지 24 · 4대 18 · 5대 이상 16px.
export const boardTitlePx = (n) => (n >= 5 ? 16 : n === 4 ? 18 : 24);
// V7.40: 실시간 작업 보드 카드 — 한 선박의 진행·작업자·최근 보고·경고를 한눈에
// TallyOne 1.0(L2): tw(터미널 실적, ±12h 창 가드 통과분)·departed(터미널 출항 상태) 추가 — 옵셔널
//  3.11: 별첨 칸 — 완료(오른맞춤)·/전체(왼맞춤) 두 td 라 «/» 가 한 세로줄(검수사 «/ 가 수직으로 같아야 합니다»). 모듈 수준(렌더마다 새 타입이면 td 가 전부 재마운트).
//  3.48: FitBox 는 components/FitBox.jsx 로 옮겼다(동작 무변경) — 베이뷰 작업이 같은 상자를 쓰는데, 대시보드에서 가져가면 VoyagePage 가 대시보드 모듈(pdf 파서까지)을 통째로 끌어 연막 번들이 깨진다.
//  ★ 5.37-02 — 작업 중인 배의 검수원 수 칩(utils.crewHeadOf 한 벌 — 로그인 현황판 5.36-02 와 같은 수). 앱을 안 써도 검수원은 있다.
//    검수사 2026-12-04 04:30 «앞과 뒤가 맞지 않는 이유 검수앱엔 검수사가 있고 수석앱엔 검수사가 없나요?» — 로그인 현황판은 «검수원 2명», 상황판은 «작업 중 검수원 없음».
//    작업 중(출항 아님 · 남은 대수 있음)일 때만 그린다. 다 끝난 배·출항한 배는 종전대로.
//    «작업 중» = 로그인 현황판 rank 0(utils.isWorkingNow — 터미널이 작업 중이라 적음) 이거나 남은 대수가 있는 배(출항 아님). 세 자리(칩·컴 카드·폰 카드) 한 벌.
export function boardWorkingOf(v, voyage, departed = false) {
  if (departed) return false;
  try { if (isWorkingNow(voyage)) return true; } catch (e) { console.warn('[5.37-02] isWorkingNow 실패 — 남은 대수로', e); }
  return (Number(v && v.totalAll) || 0) > (Number(v && v.totalDone) || 0);
}
//  ★ 4.05 (검수사 2026-10-05 «수석 대쉬보드 OBWH는 앱을 사용하다 멈췄으면 본선작업현황이라도 보여 줘야 하는데 몇시간째 멈춰있습니다») —
//    4.03 은 «베이 그림을 하나도 못 그릴 때»만 터미널 본선 현황 표를 냈다. 그런데 검수원이 몇 건 찍고 멈추면(실측 OBWH 2757E — 10:36 작업 시작, 앱 완료 2건이 2시간 전)
//    그 옛 베이 그림이 «지금 작업 중인 베이» 로 계속 남아 터미널 표는 영영 안 나왔다. 앱 입력이 이 시간 넘게 없고 접속 검수원도 없으면 그림 대신 터미널 표를 낸다.
//    시간이 한 곳이라 바꿀 때는 이 줄만 고친다(30분 — 갱 하나가 베이 하나를 도는 시간보다 길고, 점심·교대 사이 쉼보다 짧다).
export const BOARD_APP_STALE_MS = 30 * 60 * 1000;
//  ★ 호기 칸에 무엇을 낼지 — LiveShipCard 안에 있던 판정 그대로(순수 함수). kind: 'bays'(베이 묶음) · 'term'(터미널 표) · 'crane'(호기 칸) · 'none'.
//    open = «+N칸 더» 를 편 상태. pages = 그 배의 장(해치) 목록.
export function craneViewOf({ voyage = null, cranes = [], workers = [], pages = null, craneOpen = false }) {
  const shown = craneOpen ? cranes.slice(0, 5) : cranes.slice(0, 3);
  const more = cranes.length - shown.length;
  //  ★ 3.15: **컨별 자리가 안 오는 배(동방)도 그림을 낸다.** 검수사 2026-09-06 «그림도 보여주세요.
  //    양하는 맞게 내려오고 있고 선적도 계획된 선적이면 맞게 보일테이고 검수앱을 사용하면 맞게보이니까요».
  //    호기→베이를 이을 끈이 동방 자료엔 없으므로(적하목록에 pos·equip 없음) 칸을 **호기가 아니라 베이**로 세운다 —
  //    방금 완료된 컨들의 계획 자리를 해치로 묶은 것(utils.boardBaysOf). 호기별 대수는 머리줄에 그대로 둔다.
  //    ⚠ 게이트는 «동방이냐»가 아니라 «자리를 모르는 호기가 하나라도 있느냐»다(규범 §4-2 — 선박 전용 로직을 앞단에 두지 않는다 · 4.22-03 전에는 «호기 자리가 하나도 없느냐»).
  //    ⚠ 호기 자료(QC 합계)가 **아예 없을 때도** 그린다 — 동방 피드는 완료가 먼저 오고 QC 합계가 늦거나 안 올 수 있다
  //      (실측 ATPR 2640E — 양하 EDI 131대·자리 131, qcWork 아직 없음). 그때는 두 칸으로 본다(동방 기본 2갱).
  //  ★ 4.22-03 감사(중 1) — **호기별 그림은 일한 호기 줄 전부(QC 합계 줄 포함)에 숫자 베이가 있을 때만**(3.38 «전부 아니면 전무»). 하나라도 없으면 «베이로 묶음».
  //    4.22-03 부터 앱 완료가 있는 호기는 계획 EDI 자리를 얻지만 QC 합계만 있는 호기는 자리가 비어, «자리가 하나라도 있으면 호기별» 이던 종전 게이트로는
  //    보관 100척 2173점 중 29점에서 그림이 줄었다(ATPR 2644E 19:47 «양하 28·24» 두 장 → 2호기 24 한 장 + 1호기 «완료 기록이 와야 그림이 뜹니다»).
  //    «일한» = 대수가 있는 줄(done > 0). 호기를 찍은 완료가 터미널 실적에서 다른 호기로 세어져 대수 0 으로만 선 줄(실측 STMJ 2659E 3호기)은 자리를 모르는 «일한 호기» 가 아니다 —
  //    그 줄까지 세면 보관 재생 73점이 호기별에서 묶음으로 바뀌고 그중 1점은 1·2호기 두 장(터미널 자리)이 묶음 한 장으로 줄었다.
  const _hasPos = (c) => !!(c.bay && /\d/.test(String(c.bay)));
  const notAllCranePos = !cranes.some(_hasPos) || cranes.some((c) => c.done > 0 && !_hasPos(c));
  //  3.30: 펼치면 갱 수만큼 낸다 — 접혀 있을 때만 3칸으로 자른다(종전에는 언제나 3이라 4·5갱이 조용히 빠졌다).
  //  3.30: **총량을 먼저 뽑고 화면에서 자른다.** boardBaysOf 는 정렬 뒤 slice(0, want) 만 하므로
  //    크게 뽑아 뒤에서 자르는 것과 작게 뽑는 것이 같은 배열이다 — 접힘 결과가 3.29 와 한 글자도 안 달라진다.
  const bayCapShut = Math.min(3, Math.max(2, cranes.length));   // 감사: QC 가 한 대만 올라온 시점에도 두 갱을 본다(동방 기본 2갱)
  const allBays = notAllCranePos && voyage ? boardBaysOf(voyage, Math.max(2, cranes.length || 2), 30, pages) : [];
  const bays = craneOpen ? allBays : allBays.slice(0, bayCapShut);
  const bayMore = allBays.length - bays.length;
  //  ★ 4.05 — 앱 입력이 멈췄는가. 접속 검수원(workers)이 하나라도 있으면 아니다. 마지막 앱 완료 시각은 베이 묶음(lastAt)과 호기(lastAt·«앱 접속»)에서 가장 늦은 것.
  //    시각을 하나도 모르면(앱 완료 0건) 멈춤이 아니라 «아직 입력 없음» — 종전 분기(그림 없음 → 4.03 표)가 맡는다.
  //    ★ 감사(4.05): 호기를 안 고른 완료는 베이 묶음·호기 어느 쪽에도 안 잡힌다 — 항차 전체 완료의 가장 늦은 시각(boardRows 의 lastCompAt 과 같은 기준)을 같이 본다.
  const _lastComp = (() => { let t = 0; for (const m of ['discharge', 'loading']) for (const r of Object.values(voyage?.[m]?.completed || {})) { const a = Number(r && r.at) || 0; if (a > t) t = a; } return t; })();
  const _lastApp = Math.max(0, _lastComp, ...allBays.map((b) => Number(b.lastAt) || 0), ...cranes.map((c) => (c.src === 'live' ? Date.now() : Number(c.lastAt) || 0)));
  const _appStale = !(workers && workers.length) && _lastApp > 0 && (Date.now() - _lastApp) > BOARD_APP_STALE_MS && hasTermBoard(voyage?.info);
  //  ★ 4.03 — 이 줄까지 왔다 = 베이 묶음 그림(bays)이 없다. 호기 칸에도 그릴 자리가 하나도 없으면 터미널 본선 현황 표를 낸다.
  const _canDraw = (c) => !!(c.bay && /\d/.test(String(c.bay)) && voyage);
  const _termOnly = (!cranes.some(_canDraw) || _appStale) && hasTermBoard(voyage?.info);   // 접혀서 안 보이는 호기까지 본다 — 그림이 그려질 호기가 하나라도 있으면 종전 화면 그대로 · 4.05: 앱 입력이 멈췄으면 그림이 있어도 표
  const boxes = _appStale ? [] : _termOnly ? shown.filter((c) => !(c.qc && !_canDraw(c))) : shown;   // 4.05: 멈췄으면 옛 호기 그림을 치우고 표만
  const kind = bays.length && !_appStale ? 'bays' : _termOnly ? 'term' : boxes.length ? 'crane' : 'none';
  return { kind, shown, more, bays, bayMore, allBays, lastApp: _lastApp, appStale: _appStale, canDraw: _canDraw, termOnly: _termOnly, boxes };
}

//  멈춘 호기·램프 줄의 글 — 카드와 새 화면이 같은 말을 쓴다.
export function stoppedTextOf(c, now = Date.now()) {
  return c.withdrawn ? `${c.no}호기 ${c.done}대 · ${c.moveAt ? `${clockText(c.moveAt, now)} ` : ''}${CRANE_MOVE_KO[c.moveKind] || '철수'}` : c.finished ? `${c.no}호기 ${c.done}대 · 작업 끝 철수` : `${c.no}호기 ${c.done}대 · 작업 없음 ${c.idleMin}분`;
}
export function rampTextOf(c) { return `램프(105) ${c.done}대${c.name ? ' · ' + c.name : ''}`; }
