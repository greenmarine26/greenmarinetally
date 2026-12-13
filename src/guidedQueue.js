// 가이드 양하/선적 예측 큐 생성 — 베이·모드·접안방향 기준 크레인 순서 정렬
// 규칙 (사용자 확정 2026-06-11):
//   양하: 데크→홀드, 맨 위 티어부터, 같은 티어는 육상→해상 로우 순.
//     ★ 3.3 (김성일 메모 2026-09-03 «양하순서 추가 해상부터»): 항차 info.seqRowFrom='sea' 면 같은 티어 안 로우를 해상→육상으로.
//       케빈(크레인 기사)이 해상부터 내리는 날 자동 가이드가 그 순서를 따라가게 — 종전엔 수동으로밖에 못 썼다. 선적은 무관.
//   선적: 홀드→데크, 맨 아래 티어부터, 같은 티어는 해상→육상 로우 순.
//   로우 육상/해상 = 접안 방향 (우현 접안 = 짝수 로우가 해상쪽).
//   트윈: 홀수베이 짝(findTwinCandidate) 한 카드로 묶음. 40ft는 일반 작업.
//   싱글모드: 짝 없는 20ft — 양하는 맨 마지막, 선적은 맨 처음 (크레인 모드 전환 1회).
//     단, 적재 종속 예외: 싱글 아래에 일반 작업분이 있으면(위에 얹힌 싱글) 층 순서 유지.
//   FR(플랫랙) 특수화물: 우선 양하 / 마지막 선적 (사용자 확정 2026-06-12). 5.11 — 양하는 오버하이 OT 도 FR 처럼 먼저.
//   V7.94-08 선적 추가 규칙 (사용자 메모 확정 2026-06-12):
//     ① 선적 마지막 단계는 FR + OT (양하는 기존대로 FR만 우선).
//     ② 혼재 베이 선적: 20ft 트윈을 같은 로우 스택 단위로 바닥부터 연속으로 쌓고(로우는 해상→육상),
//        트윈 아래 깔린 40ft가 있으면 그 40ft를 먼저 끌어와 적재 종속을 지킨 뒤, 남은 40ft는 층 순서.
//     단, 물리 제약 예외 — 같은 줄 위에 다른 작업분이 있거나 홀드 FR인데 데크 작업이 남아 있으면
//     양하 우선 불가(층 순서 유지). 선적은 FR 위에 실릴 작업분이 있으면 마지막 불가(층 순서 유지).
//   40ft/20ft 혼재 시 40ft 먼저: 별도 규칙이 아니라 층 단위 정렬에서 자연 충족
//     (양하: 트윈 위 40ft가 위층 차례에 먼저 / 선적: 바닥 40ft가 아래층 차례에 먼저).
//   시프팅: 1.76-05 부터 **작업 카드로 큐에 들어온다**(구 «가이드 모드에서 감지하지 않음» 폐기).
//     검수사 확정 2026-08-16 — *"앱에서 양하처리 되어야 합니다."* 시프팅은 크레인이 두 번 드는
//     실작업(양하 1 + 재선적 1)이라 «보여주기»가 아니라 완료 체크가 되는 작업 항목이어야 한다.
//     카드는 둘 — 양하 모드 `_shift:'out'`(내림), 선적 모드 `_shift:'in'`(실음).
//     순서는 여기서 따로 손대지 않는다: 시프팅 컨은 걸린 화물 **위**에 있으므로 «위 티어부터»가
//     알아서 먼저 내보낸다(MAMP 631N 실측 — TCLU9762509 30-10-86 이 B30 데크 큐 1번째, 같은 스택
//     평택분 30-10-84·30-10-82 는 5·15번째). 큐 입력(GuidedWorkPanel.remaining)만 넓히면 된다.
//     ⚠ 카운트는 섞지 않는다 — `_shift` 는 진행률·마감텔리 총계에서 빼고 별도 칸으로 센다.
//   V8.50 (사용자 확정 2026-07-06 — 양하 우선순위 협의):
//     ① 기본 순서는 층(티어) 단위 절대 유지 — V8.09-04의 스택 통째 배치(로우 단위 붕괴) 폐기.
//        (실증: 625N bay26 위엠티/풀리퍼/바닥엠티 홀드에서 로우 단위로 파고들던 문제.)
//     ③ 갈림(지금 내릴 수 있는 카드에 부류 혼재) 시 검수사 선택 = streamPref('F'|'E'|'RF'|'GEN'|'40'|'20').
//        선택 부류를 물리 종속을 지키며 앞당겨 연속 제시(내리던 흐름 계속), 막히면 기본 순서 잔류.
//     ④ 예측과 다른 컨이 내려오면 그 부류로 자동 재앵커(무언 적응 — GuidedWorkPanel에서 처리).
//   ★ TallyOne 1.57 (검수사 확정 2026-08-13) — 부류 우선을 '고정 규칙'에서 '감지'로 옮긴다.
//     검수사 원문: "일단 모든 컨테이너를 기본 컨테이너 취급을 하고 같은 순서로 선적하거나 양하를 합니다.
//                   그렇게 하다가 혼재 되어 있을때 연속으로 리퍼(또는 20피트) 먼저 양하를 하는것 같으면
//                   그 순서를 감지 하고 방식을 바꿉니다."
//     ⓐ 기본 순서에서 부류 가산점을 전부 뺀다 — 폐기: V8.50②(풀일반→풀리퍼→엠티) ·
//        V7.99-6/V8.09-03(같은 층 40ft 먼저 · 40ft 모아 먼저) · 선적 '트윈 전부 → 40ft 전부'.
//        남는 것은 순수 물리 순서(데크/홀드 → 층 → 로우)뿐이다.
//     ⓑ 선적 20싱글 우선은 유지하되 **아래 단이 안 채워졌으면 못 당긴다**(허공 적재 금지).
//        검수사 원문: "20피트 트윈은 40피트 한개랑 같습니다. 그래서 40피트가 먼저 선적되면 40피트부터,
//                      20피트 트윈이 먼저 실리면 20피트 트윈부터."
//     ⓒ 흐름 감지(streamPref)를 **선적에도** 건다. 종전엔 양하 전용이었다.
//     ⓓ 리퍼는 **풀일 때만** 리퍼로 센다. 검수사 원문: "리퍼 엠티는 일반 엠티랑 같습니다."
//        실증(DJCF 0149N 선적): 리퍼 15대가 전부 엠티인데 종전 「리퍼 흐름」이 15대를 다 끌어왔다.
//     ⓔ EDI 순번(`eseq`)대로 연속 진행 중이면 흐름 전환을 하지 않는다 — GuidedWorkPanel 에서 판정.
//        검수사 원문: "단 연속으로 EDI대로 선적할때는 그게 우선입니다."

import { isReeferContainer, isoToLabel, isOpenTopIso, isDgContainer } from './utils.js';   // 3.60-10: 리퍼 판정 한 벌 · 3.60-12: 길이도 라벨로(장비코드 DC20·DCHC)
import { sizeLenKnown } from './tallyReport.js';   // 4.88: 규격 길이 한 벌
import { bayGroupCenter } from './swapGrade.js';   // ★ 5.53 크기 블록: 20피트 베이(홀수)와 40피트 베이(짝수)를 한 장으로 — 화면 장 묶음·해치 판정과 같은 한 벌
const isDeckTier = (t) => parseInt(t, 10) >= 80;
//  ★ 5.11 — 오버하이 오픈탑(높이 초과 cm 가 있는 OT). 일반 높이 OT 는 일반 컨과 같은 순서다(포맨·기사가 정한다).
//    OT 판정은 표식(c.ot) 또는 utils.isOpenTopIso 한 벌(EDI 만 있는 V코드·20HT 도), 높이 초과는 파서가 채우는 ovh(BAPLIE DIM · ASC 같은 뜻) 한 벌.
const otHighOf = (c) => !!c && !c.fr && (!!c.ot || isOpenTopIso(c.iso)) && Number(c.ovh || 0) > 0;
//  3.60-12 (진단 M5 감사): 장비코드(DC20·DCHC)는 첫 글자가 길이가 아니다 — 라벨(isoToLabel 이 이제 푼다)도 본다.
//  ★ 4.88 — 규격 길이 한 벌(tallyReport.sizeLenKnown — 모르면 둘 다 아님). 종전 첫 글자·라벨·tp 를 따로 봐 «L2G1» 이 40(마감텔리 HC)인데 45 로, «45HC» 가 40 으로 읽혔다.
const is20ft = (c) => sizeLenKnown(c) === '20';   // 4.88
const is40ft = (c) => { const k = sizeLenKnown(c); return k === '40' || k === '45'; };   // 4.88

// 같은 티어 안 로우 정렬 순위 (작을수록 먼저)
function rowRank(rowStr, { evenRowsSeaSide, landToSea }) {
  const r = parseInt(rowStr, 10);
  let seaToLand;
  if (r === 0) seaToLand = 1000;
  else if (evenRowsSeaSide ? r % 2 === 0 : r % 2 === 1) seaToLand = 1000 - r;
  else seaToLand = 1000 + r;
  return landToSea ? -seaToLand : seaToLand;
}

//  ★ 2.75 — **해제한 컨을 바로 앞 순서로.** 검수사 확정: *«콘문제 해결후 양하불가 해제를 누르면
//    바로 앞순서로 진행 이어가면 되게»*. ⚠ 순서 규칙은 한 줄도 안 건드린다 — 이미 정해진 큐에서
//    그 컨이 든 카드만 맨 앞으로 끌어올릴 뿐이다(나머지 상대 순서는 그대로).
function _frontFirst(cards, frontCns) {
  if (!frontCns || !frontCns.length) return cards;
  const want = new Set(frontCns.map((x) => String(x || '').toUpperCase()));
  const hit = [], rest = [];
  for (const c of cards) {
    const mine = want.has(String(c.main?.cn || '').toUpperCase())
      || (c.twin && want.has(String(c.twin.cn || '').toUpperCase()));
    (mine ? hit : rest).push(c);
  }
  return hit.length ? [...hit, ...rest] : cards;
}

export function buildGuidedQueue({ containers, mode, evenRowsSeaSide, findTwin = null, streamPref = null, frontCns = null, rowFrom = null, planAll = null, bayFirst = null, orderPrefs = null, loadOrder = 'pod', bayPairs = null }) {
  //  3.3: 양하 «해상부터»면 해상→육상 · ★ 5.32: 선적도 고른다 — 기본 해상→육상(종전 고정값), «육상부터»(rowFrom 'land')면 육상→해상.
  //    검수사 2026-11-30 «포트가 나뉘어 있는 베이들 때문입니다 … 한쪽 3로우를 전티어를 선적하고 다른걸 선적하고 하는 경우가 있습니다».
  const landToSea = mode === 'discharge' ? rowFrom !== 'sea' : rowFrom === 'land';
  //  4.42: «베이 먼저» 는 베이 하나(3.77·미르 [이동]) 또는 베이사전 한 쪽의 베이들(«(24)25번» 단추 — 24 40피트와 25 20피트를 같이)
  const bfSet = bayFirst == null ? null : new Set([].concat(bayFirst).map((b) => parseInt(b, 10)).filter((b) => b > 0));
  const topFirst = mode === 'discharge';

  // V7.94-23: 선적 시 같은 베이 안에서 POD(목적항)별로 묶어 제시 (현장: 포트별 선적).
  //   베이 순서·물리 적재순서(데크/홀드·티어)는 유지하고, 같은 베이+같은 단 안에서 POD가 같은 것끼리 인접.
  //   POD 우선순위 = 그 베이·그 단(데크/홀드) 안에서 ① **가장 낮은 티어(바닥 칸)를 가진 POD 가 먼저**,
  //     ② 같으면 **다른 POD 의 칸 밑에 깔린 쪽이 먼저**(같은 열에서 남의 칸 위에 얹힌 수 − 남이 내 칸 위에 얹힌 수 가 작은 쪽), ③ 그래도 같으면 POD 코드 순 (베이별 독립).
  //   ★ 3.72-01 (검수사 2026-09-30 ATPR 2644W «28베이 작업시작을 누르면 6585부터 나온다 — WEI 가 바닥인데 DLC 부터»):
  //     종전 순위는 «배열에서 먼저 나온 POD» 라 보관소 키(컨번호 알파벳) 순서가 정했다 — 28베이는 첫 컨이 BMOU6075098(DLC)이라 DLC 11대가
  //     티어 80~86 의 WEI 리퍼 24대보다 앞에 섰고, 같은 열에서 88단 DLC 가 그 아래 WEI 보다 먼저 나왔다(20쌍 — 허공 적재).
  //     바닥 칸을 가진 묶음을 먼저 세우고, 그래도 남는 종속 위반은 아래 enforceBelowFirst 가 끊는다.
  //     ② 는 두 POD 가 다 티어 80 에 칸이 있을 때(ATPR 2633E·2640W 28베이 — WEI 리퍼 위에 DLC 가 얹힘) «밑에 깔린 WEI» 를 먼저 세운다.
  //       POD 코드 순만으로 정하면 DLC 가 먼저 서서 위 칸이 아래 칸을 기다리며 두 POD 가 번갈아 나온다(감사 실측 — 전환 1회 → 8회).
  //   ⚠ 순위는 **완료한 컨을 포함한 그 베이·단 전체 계획(planAll)** 으로 잰다. 화면은 카드를 하나 끝낼 때마다 «남은 컨»으로 큐를 다시 만드는데,
  //     남은 컨으로 재면 바닥 묶음이 비는 순간 순위가 뒤집혀 WEI→DLC→WEI 로 묶음이 쪼개진다(감사 실측 — 28베이 진행 시뮬 POD 전환 6회).
  //     planAll 을 안 주면(호출부가 전체를 못 줄 때) containers 로 잰다 — 이 경우 진행 중 순위가 흔들릴 수 있다.
  const blockByBay = Object.create(null);   // ★ 5.32 포트 블록 — `${베이}|${d|h}` → { 로우: 블록 번호 }
  const podOrderByBay = Object.create(null);   // 키가 자료값(POD 코드)이라 프로토타입 없는 객체로 — constructor 같은 이름이 와도 안 깨지게
  //  ★ 5.53 크기 블록(loadOrder 'size') — 포트 블록과 같되 로우의 주인을 «규격(20/40) + 도착항» 으로 본다. 검수사 2026-12-13 STMJ 2680W 22번 데크
  //    «40피트를 해상쪽 세 로우 부터 4단까지 선적후에 20피트를 모두 순서대로 선적하고 마지막에 40피트를 선적하는 방식 이방식은 또 포트(목적지)마다 적용할수도 있습니다».
  //    그래서 ① 칸 무리를 베이 번호가 아니라 장(bayGroupCenter — 21·22·23 한 무리)으로 나눈다. 짝 사전이 없으면 bayGroupCenter 기본(홀수는 제 번호)을 따른다.
  //    ② 로우 주인은 TEU 로 센다(40피트 2 · 20피트 1 — 트윈 한 쌍과 40피트 한 대가 같은 칸). 다른 세 모드는 한 줄도 바뀌지 않는다(연막 smoke_sizeblock553 이 5.52-05 결과와 견준다).
  const sizeMode = mode === 'loading' && loadOrder === 'size';
  const blockMode = loadOrder === 'block' || sizeMode;
  const slotKeyOf = (c) => `${sizeMode ? bayGroupCenter(c.bay, bayPairs || {}) : parseInt(c.bay, 10)}|${isDeckTier(c.tier) ? 'd' : 'h'}`;
  const ownerOf = (c) => (sizeMode ? `${is20ft(c) ? '20' : is40ft(c) ? '40' : '?'}|${c.pod || ''}` : (c.pod || ''));
  const teuOf = (c) => (sizeMode && !is20ft(c) ? 2 : 1);
  if (mode === 'loading') {
    const seen = new Set();
    const cell = Object.create(null);   // `${베이}|${d|h}` → { POD: { low: 가장 낮은 티어, cells: [[열, 티어], …] } }
    for (const c of [...(Array.isArray(planAll) ? planAll : []), ...containers]) {
      if (!c || c.bay == null || c.tier == null || seen.has(c.cn || c)) continue;   // planAll 과 containers 가 겹쳐도 한 번만 센다
      seen.add(c.cn || c);
      const k = slotKeyOf(c);   // 5.53: 크기 블록은 장 단위 — 그 밖은 종전 그대로 베이 번호
      const pod = ownerOf(c);   // 5.53: 크기 블록은 «규격|도착항» — 그 밖은 종전 그대로 도착항
      const t = parseInt(c.tier, 10), low = Number.isFinite(t) ? t : 9999;
      cell[k] ||= Object.create(null);
      const e = (cell[k][pod] ||= { low, cells: [] });
      if (low < e.low) e.low = low;
      if (Number.isFinite(t)) e.cells.push([String(c.row), t, teuOf(c)]);
    }
    for (const k of Object.keys(cell)) {
      const pods = Object.keys(cell[k]);
      //  열(로우)마다 서로 다른 POD 의 칸을 견주어 «누가 누구 위에 얹혔나» 를 센다 — over[p] = p 의 칸이 남의 칸 위에 얹힌 수, under[p] = 남의 칸이 p 의 칸 위에 얹힌 수
      const over = Object.create(null), under = Object.create(null), byRow = {};
      for (const p of pods) { over[p] = 0; under[p] = 0; for (const [r, t] of cell[k][p].cells) (byRow[r] ||= []).push([p, t]); }
      for (const list of Object.values(byRow)) for (const [pa, ta] of list) for (const [pb, tb] of list) if (pa !== pb && ta > tb) { over[pa]++; under[pb]++; }
      const cover = (p) => over[p] - under[p];
      pods.sort((x, y) => (cell[k][x].low - cell[k][y].low) || (cover(x) - cover(y)) || (x < y ? -1 : x > y ? 1 : 0));
      podOrderByBay[k] = Object.create(null);
      pods.forEach((p, i) => { podOrderByBay[k][p] = i; });
      //  ★ 5.32 포트 블록 — 로우마다 가장 많은 도착항을 그 로우의 주인으로 보고, 로우 순서(지금 로우 방향)대로 늘어놓아 주인이 같은 이웃 로우를 한 블록으로 묶는다.
      //    예: 10·08·06 DLC | 04·02·01·03 WEI | 05·07·09 DLC → 블록 0·1·2. 블록 하나를 바닥부터 맨 위까지 다 싣고 다음 블록(검수사 2026-11-30 «블록별로 싣는경우는 야적상태에 따라 바뀝니다»).
      //  ★ 5.53 크기 블록도 같은 길 — 주인 열쇠가 «규격|도착항» 이고 TEU 로 센다(위 ownerOf·teuOf). 포트 블록은 teuOf 가 1 이라 종전과 같다.
      if (blockMode) {
        const rowPods = Object.create(null);
        for (const p of pods) for (const [r, , w] of cell[k][p].cells) { (rowPods[r] ||= Object.create(null))[p] = (rowPods[r][p] || 0) + w; }
        const rows = Object.keys(rowPods).sort((x, y) => rowRank(x, { evenRowsSeaSide, landToSea }) - rowRank(y, { evenRowsSeaSide, landToSea }));
        const owner = (r) => { const m = rowPods[r]; return Object.keys(m).sort((x, y) => (m[y] - m[x]) || ((podOrderByBay[k][x] ?? 99) - (podOrderByBay[k][y] ?? 99)))[0]; };
        blockByBay[k] = Object.create(null);
        let id = -1, last = null;
        for (const r of rows) { const o = owner(r); if (o !== last) { id += 1; last = o; } blockByBay[k][r] = id; }
      }
    }
  }
  const podRank = (c) => {
    if (mode !== 'loading') return 0;
    return podOrderByBay[slotKeyOf(c)]?.[ownerOf(c)] ?? 99;   // 5.53: 크기 블록은 이 순위를 쓰지 않는다(블록 → 단 → 물리 순서) — 다른 모드는 종전 키 그대로
  };

  //  ★ 3.72-01 — 정렬을 «물리 총순서» 와 «도착항 묶음 후처리» 둘로 갈랐다.
  //    종전 cmp 는 같은 베이끼리는 POD 순위를 먼저, 다른 베이끼리는 티어를 먼저 견줘 비교가 순환(A<C<B<A)할 수 있었고,
  //    그러면 정렬 결과가 자료 배열 순서에 좌우된다(감사 실측 — 여러 베이가 섞인 혼합 무리 2%). 이제
  //      ① physCmp = 단(데크/홀드) → 티어 → 로우 → 베이(→ 선적은 컨번호) 의 **총순서** — 배열 순서와 무관.
  //      ② podGroup = 그 순서에서 «같은 베이·같은 단» 카드들이 차지한 자리는 그대로 두고, 그 자리들 안에서만 도착항 순위(같으면 물리 순서)로 다시 채운다.
  //    → 베이 사이 순서는 물리 순서가 정하고, 도착항 묶음은 같은 베이 안에서만 작용한다(V7.94-23 그대로). 한 베이만 있는 무리는 종전 결과와 같다.
  const physCmp = (a, b) => {
    const aDeck = isDeckTier(a.tier), bDeck = isDeckTier(b.tier);
    if (aDeck !== bDeck) return (mode === 'discharge') === aDeck ? -1 : 1;
    const at = parseInt(a.tier, 10), bt = parseInt(b.tier, 10);
    if (at !== bt) return topFirst ? bt - at : at - bt;
    // 1.57: 같은 층 안 부류 가산점(40ft 먼저 · 풀일반→풀리퍼→엠티) 전부 제거.
    //   기본은 순수 물리 순서다. 부류를 앞당기는 것은 흐름 감지(streamPref)가 맡는다.
    const ar = rowRank(a.row, { evenRowsSeaSide, landToSea });
    const br = rowRank(b.row, { evenRowsSeaSide, landToSea });
    if (ar !== br) return ar - br;
    const ab = parseInt(a.bay, 10), bb = parseInt(b.bay, 10);
    if (ab !== bb) return ab - bb; // 같은 슬롯은 낮은 베이(앞) 먼저
    if (mode === 'loading') { const x = String(a.cn || ''), y = String(b.cn || ''); if (x !== y) return x < y ? -1 : 1; }   // 같은 자리 중복 자료도 배열 순서와 무관하게
    return 0;
  };
  const podGroup = (arr, keyOf) => {
    if (mode !== 'loading' || arr.length < 2) return arr;
    const slots = {};   // `${베이}|${d|h}` → 그 무리가 차지한 자리(배열 인덱스, 물리 순서)
    arr.forEach((x, i) => { (slots[slotKeyOf(keyOf(x))] ||= []).push(i); });   // 5.53: 크기 블록은 장(21·22·23) 한 무리
    const out = arr.slice();
    for (const idxs of Object.values(slots)) {
      if (idxs.length < 2) continue;
      //  ★ 5.31 — 선적 순서 «로우 순서»(loadOrder 'row'): 같은 단(티어) 안에서는 도착항 묶음을 걸지 않고 물리 순서(로우)대로. 단이 다르면 아래 단 먼저(physCmp)라
      //    남의 칸 위에 얹히는 일은 없다. 도착항 순위는 같은 단·같은 순번일 때만 가른다. 검수사 2026-11-29 NSFR 2623S 16번 데크 82단 — 현장 09→07→05→03, 앱은 하이퐁 묶음이라 09 다음 03.
      //    기본 'pod' 는 3.72-01 그대로(ATPR 2644W 28베이 «WEI 가 바닥인데 DLC 부터» — 바닥 도착항 묶음 먼저).
      const tierOf = (x) => { const t = parseInt(keyOf(x).tier, 10); return Number.isFinite(t) ? t : 9999; };
      const blockOf = (x) => { const c = keyOf(x); return blockByBay[slotKeyOf(c)]?.[String(c.row)] ?? 99; };
      //  ★ 5.32 포트 블록 — 블록 → 아래 단 → 물리 순서. 같은 열(로우)은 한 블록 안이라 아래 칸이 늘 먼저다(허공 적재 없음, enforceBelowFirst 가 한 번 더 본다).
      const ranked = blockMode   // 5.53: 크기 블록도 블록 → 아래 단 → 물리 순서
        ? idxs.map((i, n) => [arr[i], n]).sort((p, q) => (blockOf(p[0]) - blockOf(q[0])) || (tierOf(p[0]) - tierOf(q[0])) || (p[1] - q[1]))
        : loadOrder === 'row'
        ? idxs.map((i, n) => [arr[i], n]).sort((p, q) => (tierOf(p[0]) - tierOf(q[0])) || (p[1] - q[1]) || (podRank(keyOf(p[0])) - podRank(keyOf(q[0]))))
        : idxs.map((i, n) => [arr[i], n]).sort((p, q) => (podRank(keyOf(p[0])) - podRank(keyOf(q[0]))) || (p[1] - q[1]));
      idxs.forEach((i, n) => { out[i] = ranked[n][0]; });
    }
    return out;
  };
  const orderBy = (arr, keyOf = (x) => x) => podGroup([...arr].sort((a, b) => physCmp(keyOf(a), keyOf(b))), keyOf);

  const sorted = [...containers].sort(physCmp);   // 트윈 짝짓기 순서 — 도착항과 무관(짝은 같은 티어·로우의 옆 베이라 도착항 묶음이 끼어들 일이 없다)

  // 1차: 트윈 짝짓기 → 카드화 + 싱글모드(짝 없는 20ft)·FR 식별
  const used = new Set();
  const normal = [], singles = [], frs = [];
  const bfSplitCns = new Set();   // 4.42: «베이 먼저» 로 쪼갠 트윈의 두 컨 — 선적에선 진짜 20싱글이 아니라 트윈 자리 그대로 둔다(아래)
  for (const c of sorted) {
    if (used.has(c.cn)) continue;
    used.add(c.cn);
    let twin = null;
    if (findTwin && is20ft(c)) {
      twin = findTwin(c, containers, used);
      //  ★ 3.77 — 양하·선적 «베이 먼저»: 고른 베이가 낀 트윈 짝은 짝짓지 않고 한 대씩 카드로 낸다(아래 pullBayForward 가 그 베이를 먼저 세운다).
      if (twin && bfSet && (bfSet.has(parseInt(c.bay, 10)) || bfSet.has(parseInt(twin.bay, 10)))) { bfSplitCns.add(c.cn); bfSplitCns.add(twin.cn); twin = null; }
      if (twin) used.add(twin.cn);
    }
    const card = { kind: 'work', main: c, twin, pos: `${c.bay}-${c.row}-${c.tier}`, single: false, fr: false };
    //  ★ 4.42 — 선적: 쪼갠 짝은 «20싱글 먼저»(아래 singles · buildStageOrder 20SINGLE) 에 넣지 않는다 — 트윈은 40피트 한 개와 같다(검수사 2026-08-13).
    //    쪼갠 짝을 싱글로 당기면 «(02)03번» 을 눌렀을 때 3-02-82 한 대가 그 쪽 40피트 전부보다 앞에 섰다(2차 시뮬 2026-10-21 KBTR 2606E · OBWH 2762W 선적 — 28걸음 23 → 0).
    if (mode === 'loading' && bfSplitCns.has(c.cn)) card.bfSplit = true;
    const isSpecialLast = mode === 'loading'
      ? (c.fr || c.ot || c.oog || twin?.fr || twin?.ot || twin?.oog)   // 선적: FR+OT 마지막 (V7.94-15: oog 필드 누락 — SWRG 오픈탑 ISO 2261이 oog만 참)
      : (c.fr || twin?.fr || otHighOf(c) || otHighOf(twin));   // 양하: FR 우선 · 5.11 OT 는 오버하이일 때만 FR 처럼 먼저(검수사 2026-11-18 «같은 OT라도 오버하이가 있으면 FR처럼 먼저 내립니다. 일반컨과 같은 높이라면 포맨이나 케빈의 생각이 적용됩니다»)
    if (isSpecialLast) { card.fr = true; frs.push(card); }
    //  5.32 시험(2026-11-30) — «20싱글 먼저» 를 키자리(40피트가 못 들어가는 20피트 전용 칸)만으로 좁혀 카토스 실적 17,327시점과 견줬더니 81.3% → 80.4% 로 덜 맞았다.
    //    현장은 키자리가 아닌 짝 없는 홀드 20피트도 먼저 싣는다 — 그래서 종전(짝 없는 홀드 20피트 전부)을 그대로 둔다.
    else if (is20ft(c) && !twin && !isDeckTier(c.tier) && !card.bfSplit) { card.single = true; singles.push(card); }
    else if (card.bfSplit && is20ft(c) && !isDeckTier(c.tier)) { card.single = true; normal.push(card); }   // 4.42: 쪼갠 짝 — «싱글모드 구간» 표시는 종전대로, 자리는 트윈 자리(감사 권고 2026-10-21)
    else normal.push(card);
  }

  // 같은 줄(로우) 비교 헬퍼
  const sameRow = (card, row) => card.main.row === row || card.twin?.row === row;

  // 적재 종속 예외 ①: 싱글 '아래'에 일반/FR 작업분이 있으면 단계 분리 불가 → 층 순서 유지
  const slotCards = [...normal, ...frs].filter(card => !isDeckTier(card.main.tier));
  const keepInFlow = [];
  let pureSingles = [];
  for (const s of singles) {
    const st = parseInt(s.main.tier, 10), srow = s.main.row;
    const conflict = slotCards.some(card => {
      if (!sameRow(card, srow)) return false;
      return parseInt(card.main.tier, 10) < st;
    });
    (conflict ? keepInFlow : pureSingles).push(s);
  }
  pureSingles = podGroup(pureSingles, (card) => card.main);   // 물리 순서로 쌓여 있으므로 도착항 묶음만 후처리

  // 적재 종속 예외 ②: FR 우선양하/마지막선적의 물리 제약
  //   양하 우선 불가: 같은 줄 '위'에 비FR 작업분 존재, 또는 홀드 FR인데 데크 작업이 남음
  //   선적 마지막 불가: 같은 줄 '위'에 비FR 작업분 존재(FR 위에 실어야 함), 또는 홀드 FR인데 데크 작업이 남음
  const nonFr = [...normal, ...singles];
  const deckWorkExists = nonFr.some(card => isDeckTier(card.main.tier));
  let pureFrs = [];
  for (const f of frs) {
    const ft = parseInt(f.main.tier, 10), frow = f.main.row;
    const frIsHold = !isDeckTier(f.main.tier);
    const aboveExists = nonFr.some(card => {
      if (!sameRow(card, frow)) return false;
      if (isDeckTier(card.main.tier) !== !frIsHold && frIsHold) return false; // 홀드 FR과 데크 컨은 위아래 비교 대신 deckWorkExists로 처리
      if (isDeckTier(card.main.tier) !== isDeckTier(f.main.tier)) return false;
      return parseInt(card.main.tier, 10) > ft;
    });
    const conflict = aboveExists || (frIsHold && deckWorkExists);
    (conflict ? keepInFlow : pureFrs).push(f);
  }
  pureFrs = orderBy(pureFrs, (card) => card.main);

  // 최종 순서:
  //   양하 = FR(우선) → 일반(+예외 병합) → 순수 싱글
  //   선적 = 순수 싱글 → 트윈(같은 로우 스택 연속, 아래 깔린 40ft 종속 끌어오기) → 남은 40ft(층 순서) → FR·OT(마지막)
  const flow = orderBy([...normal, ...keepInFlow], (card) => card.main);
  if (mode === 'discharge') {
    // ★ 양하 순서 규칙 — 목적은 «순서»가 아니라 **스프레더 전환 횟수 최소화**다.
    //
    //   검수사 확정 원문 (2026-08-16): *"40피트 작업중 20피트로 바꾸면 장비 모드 변환을 해야 함으로
    //   그 횟수를 늘리면 안된다."* 40ft 모드에서 20ft 트윈 하나를 끼우면 40→20→40 **전환 2회**,
    //   즉 크레인이 두 번 멈춘다. 얻는 것은 20ft 2대뿐이다.
    //
    //   ⛔ 「40ft 먼저」는 목적이 아니라 결과다. 목적(전환 최소화)을 적어 두지 않았더니
    //     1.57 이 이 규칙을 «고정이라 현장이 반대로 갈 때 밀어붙인다»는 이유로 감지로 갈아치웠다.
    //     이유가 코드에 없으면 다음 판에서 또 갈아치워진다 — 이 문단을 지우지 마라.
    //
    //   물리 근거: **40ft 위에 20ft 는 못 올린다(콘 홀 없음).** 그래서 같은 스택이면 40ft 가 항상 위이고,
    //     위에서부터 내리는 양하는 40ft 를 먼저 칠 수밖에 없다. 다른 스택끼리는 순서가 자유롭다.
    //     → 40ft 를 앞으로 모아도 적재 종속을 깨뜨릴 수 없다. 종속 검사가 필요 없는 이유다.
    //
    //   ⚠ 현장이 반대로 가는 날은 streamPref 가 이긴다 — 20 흐름이 감지되거나 검수사가 「20피트」 칩을
    //     누르면 아래 pullStreamForward 가 20ft 를 앞으로 당긴다. 40ft 우선은 기본값일 뿐이다.
    //
    //   ★ 1.76-05 재작성 — 1.76-03 의 복원판은 **한 대도 재정렬하지 못했다**(라이브에서 무효).
    //     그 판의 rowsBlock 은 «40ft 위에 20ft 가 얹힌 로우»를 예외로 빼려 했는데,
    //     ① 그 적재는 물리적으로 존재할 수 없고 ② 판정에 **베이 비교가 빠져** 로우 번호만 봤다.
    //     그래서 9번 베이 20ft(티어 04)와 14번 베이 40ft(티어 02)처럼 **다른 스택**이 종속으로 잡혔다.
    //     MAMP 631N 실데이터(양하 977대) 실측 — **20개 로우 전부 차단** → 전량 blocked → 재정렬 0건.
    //     게다가 꺼져도 화면에 아무 표시가 없어 검수사가 현장에서 순서를 볼 때까지 아무도 몰랐다.
    const base = [...pureFrs, ...reorder40FirstForDischarge(flow), ...pureSingles];
    // V8.50 ③: 고른 부류를 물리 종속 지키며 앞당김. FR 우선 양하는 그대로 고정.
    //  ★ 3.77 (검수사 2026-10-03 DPRT 2611N 3호기 — «무게가 초과되는 게 많을 때는 33번 베이 먼저 또는 35번 베이 먼저»):
    //    실측 — 33/35 베이 24대 중 55t 초과는 4쌍뿐이었는데 기사는 35번 11대를 먼저 싱글로 내린 뒤 33번을 내렸다.
    //    종전 큐는 싱글 한 대를 내릴 때마다 짝(33)을 다음 카드로 내보내 35번 구간에서 가이드가 계속 다른 베이를 가리켰다. 고른 베이를 물리 종속을 지키며 먼저 세운다.
    //  ★ 4.09 (검수사 2026-10-07 «양하 방법을 해상 부터 육상부터 20부터 40부터 리퍼부터 이런조건들을 다 적용할수 있게 해주세요» · «장비 기사의 작업 방법이 틀려서 입니다»):
    //    orderPrefs = 호기별로 기억한 부류 조건 목록(workOrder.js). 먼저 적힌 조건이 우선이다 — 뒤 조건부터 차례로 당기면 앞 조건이 맨 앞에 선다.
    //    데크와 홀드는 따로 당긴다(홀드 카드가 데크 카드보다 앞서지 않게 — 해치커버 순서). 위에 남은 카드가 있는 칸은 못 당긴다(pullStreamForward 그대로).
    //    비어 있으면 아래 코드는 종전과 한 줄도 다르지 않다(시험 smoke_workorder409 가 실데이터로 대조).
    let body = base.slice(pureFrs.length);
    if (orderPrefs && orderPrefs.length) {
      const applyAll = (arr) => { let a = arr; for (let i = orderPrefs.length - 1; i >= 0; i--) a = pullStreamForward(a, orderPrefs[i]); return a; };
      body = [...applyAll(body.filter((c) => isDeckTier(c.main.tier))), ...applyAll(body.filter((c) => !isDeckTier(c.main.tier)))];
    }
    //  V8.50 ③ 갈림 칩·3대 연속 감지(streamPref)는 그 위에 한 번 더 — 지금 흐름이 조건보다 앞선다.
    if (streamPref) body = pullStreamForward(body, streamPref);
    let ordered = [...pureFrs, ...body];
    if (bfSet) ordered = [...pureFrs, ...pullBayForward(ordered.slice(pureFrs.length), bfSet)];
    return _frontFirst(ordered, frontCns);
  }
  // ── 선적 (1.57 개편). 단 사이 순서는 종전대로 홀드 먼저 → 데크. ──
  //   폐기: "단 내부 = 20싱글 → 트윈 → 40ft" 고정.
  //     검수사 확정 2026-08-13 — "20피트 트윈은 40피트 한개랑 같습니다."
  //     트윈과 40ft 는 같은 크기의 자리를 먹으므로 둘 사이에 고정 순서가 성립하지 않는다.
  //     어느 쪽을 먼저 싣는지는 그날 현장이 정하고, 앱은 그것을 감지해 따라간다.
  //   남기는 것: 20싱글 우선. 단 **아래 단이 아직 안 실린 싱글은 못 당긴다**(허공 적재 금지).
  //     종전엔 이 검사가 홀드에만 있어(`singles` 수집 조건이 `!isDeckTier`) 데크 20싱글이
  //     아래 단 트윈보다 먼저 갔다 — DJCF 0149N `7-07-84` 싱글이 `7-07-82` 트윈보다 앞선 실증.
  //  ★ 5.53 크기 블록 — 20싱글 당기기는 제 블록 안에서만. 블록을 넘어 당기면 «해상 40피트 블록을 다 싣고 20피트» 가 깨진다(실자료 STMJ 22번 데크에서 23-00-82 를 빼 본 연막 ⑦).
  //    블록은 로우 단위라 같은 열의 아래 칸은 같은 블록이고, enforceBelowFirst 뒤라 늘 앞자리에 있다 — 앞 토막에 있는 아래 칸은 이미 실린 것이고 같은 토막 안은 blockedByBelow 가 본다(허공 적재 없음).
  const blockRunKey = (card) => { const k = slotKeyOf(card.main); return `${k}|${blockByBay[k]?.[String(card.main.row)] ?? 99}`; };
  const pullSinglesByBlock = (arr) => {
    const out = []; let run = [];
    const flush = () => { if (run.length) out.push(...pullStreamForward(run, '20SINGLE', 'below')); run = []; };
    arr.forEach((card, i) => { if (i && blockRunKey(card) !== blockRunKey(arr[i - 1])) flush(); run.push(card); });
    flush();
    return out;
  };
  const buildStageOrder = (cards) => {
    const ordered = orderBy(cards, (card) => card.main);   // 층 → 로우(같은 베이는 도착항 묶음이 앞선다)
    if (sizeMode) return pullSinglesByBlock(enforceBelowFirst(ordered));   // 5.53
    return pullStreamForward(enforceBelowFirst(ordered), '20SINGLE', 'below');   // 3.72-01: POD 묶음이 같은 열 종속을 깨지 않게 → 20싱글을 종속 지키며 앞으로   // 3.72-01: POD 묶음이 같은 열 종속을 깨지 않게 → 20싱글을 종속 지키며 앞으로
  };
  const holdOrdered = buildStageOrder(flow.filter(card => !isDeckTier(card.main.tier)));
  const deckOrdered = buildStageOrder(flow.filter(card => isDeckTier(card.main.tier)));
  // 1.57: 흐름 감지를 선적에도 건다(종전엔 양하 전용이라 선적은 고정 순서만 나왔다).
  //   FR·OT 마지막 선적은 그대로 고정 — 검수사 확정 "FR/OT는 그대로".
  //  ★ 5.32 선적 부류 조건(orderPrefs — 호기별 «20부터·위험물부터…», 양하와 같은 열쇠) — 홀드·데크 따로, 아래 칸이 안 실린 카드는 못 당긴다('below').
  //    검수사 2026-11-30 «선적과 양하에서만 되는기능만 빼고 나머지는 둘다 적용». 비어 있으면 종전과 한 줄도 다르지 않다.
  const applyPrefs = (arr) => { let a = arr; if (orderPrefs && orderPrefs.length) for (let i = orderPrefs.length - 1; i >= 0; i--) a = pullStreamForward(a, orderPrefs[i], 'below'); return a; };
  let body = [...applyPrefs(holdOrdered), ...applyPrefs(deckOrdered)];
  if (streamPref) body = pullStreamForward(body, streamPref, 'below');
  // pureSingles(홀드 짝없는 20ft) → 홀드 → 데크 → FR·OT(마지막)
  //   3.72-01: 싱글·FR/OT 무리도 POD 묶음이 같은 열 종속을 깨지 않게 같은 보정을 건다(실데이터 250항목 중 싱글 3무리에서 위 싱글이 아래 싱글보다 먼저 나왔다).
  //  ★ 3.77 — 선적 «베이 먼저» (검수사 2026-10-03 «선적도 같은 기능이 있어야 합니다»): 고른 베이를 아래 단이 안 실린 칸은 못 당기는 종속을 지키며 앞으로.
  let front = [...enforceBelowFirst(pureSingles), ...body];
  if (bfSet) front = pullBayForward(front, bfSet, 'below');
  return _frontFirst([...front, ...enforceBelowFirst(pureFrs)], frontCns);
}

// 카드의 대표 규격이 40ft인지 (트윈 카드는 20ft 짝이므로 20ft 취급)
function cardIs40(card) {
  if (card.twin) return false;            // 트윈 = 20ft 두 개
  return is40ft(card.main);
}

// 40ft 베이(짝수 b)는 20ft 베이 b-1·b+1 을 물리적으로 덮는다 — 같은 스택인지 판정.
//   ⛔ 베이를 안 보고 로우 번호만 비교하면 전혀 다른 스택이 «위아래»로 잡힌다(1.76-03 사고).
function sameStack40vs20(c40, c20) {
  if (String(c40.row ?? '') !== String(c20.row ?? '')) return false;
  const b40 = parseInt(c40.bay, 10), b20 = parseInt(c20.bay, 10);
  if (!Number.isFinite(b40) || !Number.isFinite(b20)) return false;
  return b20 === b40 || b20 === b40 - 1 || b20 === b40 + 1;
}

// 1.76-05: 양하 40ft 모아 먼저 — 스프레더 전환 횟수를 줄인다(호출부 = buildGuidedQueue 양하 분기).
//   단(데크/홀드) 사이 순서는 건드리지 않는다. 단 안에서 40ft 를 앞으로 모으고, 각 무리 내부는
//   기존 cmp 순서를 그대로 둔다(stable). 40ft 위에 20ft 가 없으므로 종속 예외는 두지 않는다.
function reorder40FirstForDischarge(flow) {
  const withinTier = (cards) => {
    const c40 = cards.filter(cardIs40);
    const c20 = cards.filter((card) => !cardIs40(card));
    if (!c40.length || !c20.length) return cards;
    // 물리 점검 — 40ft 위의 20ft 는 존재할 수 없다. 데이터에 있으면 EDI·파싱이 틀린 것이다.
    //   조용히 넘기지 않는다(빈 catch 금지와 같은 원칙). 근거가 흔들리면 순서를 손대지 않는다.
    const bad = [];
    for (const s of c20) {
      const st = parseInt(s.main.tier, 10);
      if (!Number.isFinite(st)) continue;
      const under = c40.find((f) => parseInt(f.main.tier, 10) < st && sameStack40vs20(f.main, s.main));
      if (under) bad.push(`${s.main.cn || '?'} ${s.main.bay}-${s.main.row}-${s.main.tier} 아래 40ft ${under.main.bay}-${under.main.row}-${under.main.tier}`);
    }
    if (bad.length) {
      console.warn('[guidedQueue] 40ft 위에 20ft — 물리적으로 불가능한 적재다. EDI 확인 필요:', bad);
      return cards;   // 자료가 틀렸으므로 재정렬하지 않고 층 순서 그대로 둔다
    }
    return [...c40, ...c20];
  };
  const deck = flow.filter((card) => isDeckTier(card.main.tier));
  const hold = flow.filter((card) => !isDeckTier(card.main.tier));
  return [...withinTier(deck), ...withinTier(hold)];
}

// 리퍼 판정 — 3.60-10 (진단 M6): utils 한 벌(isReeferContainer). 종전 로컬 헬퍼는 숫자 리퍼(4530·2230)·42HR 을 놓쳤다.
function cardIsReefer(c) {
  return isReeferContainer(c);
}

// ── V8.50: 부류·물리 종속 헬퍼 (V8.09-04 reorderFullReeferLast 대체) ──
// 컨테이너 부류 — 패널의 갈림 감지·무언 적응과 공용.
export function conClassOf(c) {
  return { size: is40ft(c) ? '40' : '20', fe: c.fe === 'E' ? 'E' : 'F', rf: cardIsReefer(c) };
}
// 1.57: conClassRank(풀일반0→풀리퍼1→엠티2) 삭제 — 기본 순서에서 부류 가산점을 뺐다(호출부 0).
// 카드가 선호 부류에 맞는지.
export function cardMatchesPref(card, pref) {
  const c = card.main;
  if (pref === 'F') return c.fe !== 'E';
  if (pref === 'E') return c.fe === 'E';
  // 1.57: 리퍼는 풀일 때만. 엠티 리퍼는 일반 엠티와 같다(검수사 확정 2026-08-13).
  //   종전 `cardIsReefer(c)` 만 보던 식이 엠티 리퍼까지 「리퍼 흐름」으로 끌어왔다.
  //   화면 칩 개수(GuidedWorkPanel forkChips)는 처음부터 풀 기준이라 표시와 동작이 어긋나 있었다.
  if (pref === 'RF') return c.fe !== 'E' && cardIsReefer(c);
  if (pref === 'GEN') return c.fe !== 'E' && !cardIsReefer(c);
  if (pref === '40') return cardIs40(card);
  if (pref === '20') return !cardIs40(card);
  // 1.57: 선적 20싱글 우선 — 물리 종속을 지키며 당기기 위해 내부 전용 키로 둔다.
  if (pref === '20SINGLE') return !card.twin && !cardIs40(card) && !card.bfSplit;   // 4.42: «베이 먼저» 로 쪼갠 짝은 20싱글이 아니다
  //  4.78: 갈림 칩 «트윈부터»(TW)·«싱글부터»(SG) — 검수사 2026-11-07 KKLC 2610N 마지막 데크 «트윈으로 갈 방법이 없었습니다 … 보류 내용에 트윈모드라고 하고 보류 시키니 트윈모드가 켜졌습니다».
  //    TW = 짝이 있는 카드(트윈) · SG = 위 20SINGLE 과 같은 판정 한 벌(짝 없는 20피트, 40피트·«베이 먼저» 로 쪼갠 짝은 제외).
  if (pref === 'TW') return !!card.twin;
  //  ★ 5.32 «위험물부터»(DG) — 평소엔 따로 순서를 두지 않지만 야적에 따라 모아 싣는 날(검수사 2026-11-30). 판정은 utils.isDgContainer 한 벌, 트윈은 짝 한쪽이라도.
  if (pref === 'DG') return isDgContainer(c) || (!!card.twin && isDgContainer(card.twin));
  if (pref === 'SG') return cardMatchesPref(card, '20SINGLE');
  return true;
}
// 같은 수직 스택 판정 — 같은 로우 + (같은 베이거나 한쪽이 짝수베이 40(양쪽 20슬롯에 걸침)).
function sameStackPos(a, b) {
  if (a.row !== b.row) return false;
  const ab = parseInt(a.bay, 10), bb = parseInt(b.bay, 10);
  if (ab === bb) return true;
  return ab % 2 === 0 || bb % 2 === 0;
}
function cardPositions(card) { return card.twin ? [card.main, card.twin] : [card.main]; }
// 남은 카드들 중 이 카드 '위'(같은 스택·더 높은 티어)에 안 내린 게 있는지. 단(데크/홀드)이 다르면 비교 안 함.
function blockedByAbove(card, cards) {
  const poss = cardPositions(card);
  return cards.some(o => {
    if (o === card) return false;
    if (isDeckTier(o.main.tier) !== isDeckTier(card.main.tier)) return false;
    return cardPositions(o).some(op => poss.some(p =>
      sameStackPos(op, p) && parseInt(op.tier, 10) > parseInt(p.tier, 10)));
  });
}
// 지금 바로 할 수 있는 카드들 — 패널의 갈림 감지용.
//   ★ 4.26-04: dir='below' = 선적(아래 칸이 안 실렸으면 못 한다) · 'above' = 양하(위가 안 내려갔으면 못 한다) — pullStreamForward 와 같은 판정.
//     종전엔 선적도 양하 판정(blockedByAbove)이라 각 열 맨 위(가장 나중에 실을 칸)만 남아 «풀부터/엠티부터» 칩이 거의 안 떴고,
//     칩이 없으니 3대 연속 흐름 감지(1.57)도 멈췄다 — STMJ 2664W 3호기 2026-10-15 03:58 18홀드 02단 풀 트윈 3쌍·엠티 4쌍(칩 «풀 3 / 엠티 4» 이어야 했다).
//     검수사 08:53 «선적시 풀먼저 엠티먼저 선택이 있었던거 같은 데 오늘은 안보였습니다. 그것때문에 자동이 막혔씁니다».
export function availableCardsOf(queue, dir = 'above') {
  const blocked = dir === 'below' ? blockedByBelow : blockedByAbove;
  return queue.filter(card => !blocked(card, queue));
}
// 1.57: 선적은 '아래 단이 아직 안 실렸으면' 못 당긴다 — 양하의 blockedByAbove 와 대칭.
//   이것이 없으면 20싱글 우선이 아래 단을 건너뛰고 허공에 얹는다(DJCF 0149N 선적 `7-07-84` 실증).
//   검수사 교정 2026-08-11: "2단이 비었는데 3단 즉 허공에 띄웠습니다."
function blockedByBelow(card, cards) {
  const poss = cardPositions(card);
  return cards.some(o => {
    if (o === card) return false;
    if (isDeckTier(o.main.tier) !== isDeckTier(card.main.tier)) return false;
    return cardPositions(o).some(op => poss.some(p =>
      sameStackPos(op, p) && parseInt(op.tier, 10) < parseInt(p.tier, 10)));
  });
}
// ★ 3.72-01: 선적 종속 보정 — 같은 열(스택)에서 아래 칸이 먼저 나가야 위 칸이 나온다(허공 적재 금지).
//   POD 묶음(V7.94-23)이 층 순서보다 앞서다 보니 다른 POD 가 깔린 열에서 위 칸이 먼저 나오는 일이 있었다(ATPR 2644W 28베이 — 88단 DLC 가 80~86단 WEI 보다 앞, 20쌍).
//   입력 순서를 최대한 지킨다 — 막히지 않은 첫 카드부터 차례로 내고, 막힌 카드는 아래 칸이 다 나간 직후 자리로 온다. 종속 위반이 없으면 입력 그대로다.
//   종속 판정은 blockedByBelow 와 같다(같은 단·sameStackPos·더 낮은 티어) — 로우가 같은 카드끼리만 견주므로 느리지 않다.
function enforceBelowFirst(cards) {
  const n = cards.length;
  if (n < 2) return cards;
  const byRow = {};
  cards.forEach((card, i) => { for (const p of cardPositions(card)) (byRow[String(p.row)] ||= new Set()).add(i); });
  const deps = cards.map((card, i) => {
    const need = new Set();
    const poss = cardPositions(card);
    const cand = new Set();
    for (const p of poss) for (const j of (byRow[String(p.row)] || [])) cand.add(j);
    for (const j of cand) {
      if (j === i) continue;
      const o = cards[j];
      if (isDeckTier(o.main.tier) !== isDeckTier(card.main.tier)) continue;
      if (cardPositions(o).some(op => poss.some(p => sameStackPos(op, p) && parseInt(op.tier, 10) < parseInt(p.tier, 10)))) need.add(j);
    }
    return need;
  });
  if (!deps.some(s => s.size)) return cards;
  const done = new Array(n).fill(false);
  const out = [];
  let first = 0;
  while (out.length < n) {
    while (first < n && done[first]) first++;
    let pick = -1;
    for (let i = first; i < n; i++) {
      if (done[i]) continue;
      let ok = true;
      for (const j of deps[i]) if (!done[j]) { ok = false; break; }
      if (ok) { pick = i; break; }
    }
    if (pick === -1) { for (let i = 0; i < n; i++) if (!done[i]) out.push(cards[i]); break; }   // 방어 — 종속은 티어가 엄격히 낮아지는 관계라 순환이 없다
    done[pick] = true; out.push(cards[pick]);
  }
  return out;
}
// 선호 부류를 물리 종속 지키며 앞으로 — 막힌 카드는 못 당기고, 못 당긴 것은 기본 순서에 남는다.
//   dir='above' = 양하(위가 안 내려갔으면 못 당김) · dir='below' = 선적(아래가 안 실렸으면 못 당김).
function pullStreamForward(cards, pref, dir = 'above') {
  const blocked = dir === 'below' ? blockedByBelow : blockedByAbove;
  const rest = [...cards];
  const out = [];
  for (;;) {
    const idx = rest.findIndex(card => cardMatchesPref(card, pref) && !blocked(card, rest));
    if (idx === -1) break;
    out.push(...rest.splice(idx, 1));
  }
  return [...out, ...rest];
}

// ★ 3.77 — 고른 베이의 카드를 앞으로 당긴다. 양하는 위에 안 내린 카드가 있으면(blockedByAbove)·선적은 아래가 안 실렸으면(blockedByBelow) 못 당기고, 지금 작업하는 단(데크/홀드)과 같은 단만 당긴다
//   — 단 순서를 뒤집지 않는다. 못 당긴 카드는 기본 순서에 남는다.
function pullBayForward(cards, bays, dir = 'above') {   // bays — 베이 번호 Set(4.42 — 한 쪽의 베이들도 한 번에)
  const blocked = dir === 'below' ? blockedByBelow : blockedByAbove;
  const rest = [...cards];
  const out = [];
  while (rest.length) {
    const deckNow = isDeckTier(rest[0].main.tier);
    const idx = rest.findIndex(card => cardPositions(card).some(p => bays.has(parseInt(p.bay, 10)))
      && isDeckTier(card.main.tier) === deckNow && !blocked(card, rest));
    if (idx === -1) break;
    out.push(...rest.splice(idx, 1));
  }
  return [...out, ...rest];
}

// V9.57: resolveBayGroup 삭제 — 저장소 전체 grep 참조 0 (베이 그룹 선택 UI가 쓰지 않는 잔재).
