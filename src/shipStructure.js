// 선박 구조 분석 (M2.6 → M3.90 베이사전 통합)
// EDI BAPLIE에서 선박 정보 + 베이 구조 추출
// IMO 번호로 식별 (전 세계 유일, 절대 안 변함)
//
// M3.90 추가: CASP SHIP DEFINE FILE 베이사전 통합
//   - .def 파일에서 추출한 11척 베이 데이터를 코드에 임베드
//   - EDI 업로드 시 IMO/코드로 자동 매칭
//   - 베이 골격(가용 슬롯, 리퍼 위치 등) 보강
//   - 컨테이너 데이터는 기존 EDI 흐름 유지 (변경 없음)

import { lookupBayDict } from './data/shipBayDict.js';
import { lookupBayDictV2Enhanced } from './data/shipBayDict_v2.js';
import { isUserOwnedBayDict } from './utils.js';   // TallyOne 1.11-01: 정본 판정 단일 소스
// M6.55: v5 — .def 매트릭스 디코드 자동 추출
//   - supplement: v2에 없는 13척 (DAP, DBM, DHA, ESTM, FN7, FSR, HAHM, HECN, MDB, MEB, ORT, PCBS, WBC)
//   - matrix: 311척의 row 폭/cells_per_row 정보 (v2 verified 데이터에 보조 첨부)
import { lookupBayDictV5SupplementEnhanced } from './data/shipBayDict_v5_supplement.js';
import { getMatrixV5 } from './data/shipBayDict_v5_matrix.js';
// M6.57: 베이사전 자동 보정 — verified 보존, 비어있는 필드만 다단계 fallback으로 채움
import { enrichBayDef } from './bayDictAutoEnrich.js';


// M4.5: 사전(임베드 v2 + v1 + userBayDict) 통합 퍼지 조회
//   1) IMO 정확 매칭 (가장 신뢰)
//   2) code 정확 매칭
//   3) 정규화된 선박명 부분 매칭 (양방향) — "TJ TEN JUPITER" ↔ "TEN JUPITER"
//   4) 모두 실패 시 null
//
// 동작 우선순위:
//   M5.88: Firebase 베이사전(window.__fbShipBayDict) > userBayDict (localStorage) > V2 (109척) > V1 (11척)
//   Firebase = 모든 검수원 공유 (def/EDI 업로드 시 자동 동기화)
//
// M5.11: v2에 대해 lookupBayDictV2Enhanced 사용 — IMO/callsign/code/이름 4가지 매칭
//   기존 fuzzy 매칭이 prefix 4글자 + garbage 콜사인 때문에 자주 실패하던 문제 해결
// V7.94-07: Firebase 베이사전 접근 헬퍼 — window.__fbShipBayDict가 비어 있으면
//   메인 앱이 미러해 둔 localStorage 캐시(gm_fb_baydict_cache)를 읽는다.
//   목적: 콘앱(cone-cargoplan.js)처럼 Firebase를 로드하지 않는 같은-오리진 환경에서도
//   Firebase 전용 선박(예: STMJ)의 카고플랜 조회가 가능하게.
let _fbCacheParsed = null;
export function getFbBayDict() {   // 4.19: dictMissing.js 가 «사전을 받았나» 를 같은 길로 본다
  try {
    if (typeof window !== 'undefined' && window.__fbShipBayDict && Object.keys(window.__fbShipBayDict).length > 0) {
      return window.__fbShipBayDict;
    }
  } catch (e) { /* fallthrough */ }
  try {
    if (_fbCacheParsed) return _fbCacheParsed;
    const raw = localStorage.getItem('gm_fb_baydict_cache');
    if (raw) { _fbCacheParsed = JSON.parse(raw) || {}; return _fbCacheParsed; }
  } catch (e) { /* skip */ }
  return {};
}

function fuzzyLookupAcrossDicts(imo, vesselNameOrCode) {
  // ★ TallyOne 1.58 — 정본은 보관소 하나다 (검수사 확정 2026-08-13).
  //   검수사 원문: *"사전도 통일합니다. 하나로. 베이메트릭스 단 하나만이 정본이며,
  //     아무리 많은 선박의 정보를 갖고 있더라도 사본입니다. **사본이 정본을 고칠 수 없습니다.**"*
  //
  //   폐기한 것 둘 — 이 자리에 있던 코드가 정확히 그 원칙을 어기고 있었다.
  //     ① M6.93.12 "userBayDict가 최우선(절대 보호)" — 브라우저 localStorage 개인 사본이 1순위였다.
  //        그래서 크롬 프로필·엣지·폰마다 같은 배가 다르게 그려졌다. 검수사 원문:
  //        *"보이는것도 같아야 합니다. 무엇으로 보든 틀리면 안됩니다."*
  //     ② M6.62 "v2-verified-newer" — 코드에 박힌 v2 사본의 parsedAt 이 보관소보다 최신이면
  //        **v2 가 보관소를 이겼다.** 사본이 정본을 가리는 경로다.
  //   남은 규칙: 정본(보관소)에 bayDef 가 있으면 거기서 끝난다. 사본은 정본이 없을 때만 빌려 쓴다.
  //   ⚠ 로컬 개인 사본(master_user_bay_dict_v1)은 조회 경로에서 완전히 빠졌다.
  //     그것은 이제 '아직 보관소에 못 올린 편집분'을 담아 두는 곳일 뿐이고,
  //     App.jsx 가 앱 시작 때 보관소에 없는 것만 올린다(덮어쓰기 없음).

  // M5.88: 0. Firebase 베이사전 (최우선 — 모든 검수원 공유)
  try {
    const fbDict = getFbBayDict();
    if (Object.keys(fbDict).length > 0) {
      const search = String(vesselNameOrCode || '').toUpperCase().replace(/\s+/g, '');
      // 1) code 정확 매칭 — TallyOne 1.45-02: **bayDef 가 있는 엔트리만** 채택한다.
      //   EDI 자동 등록(source:'edi-auto')은 선박코드 키에 식별자만 써 둔다(bayDef 키 자체가 없음).
      //   검수사가 매트릭스 빌더로 만든 정본은 콜사인 앞4자 키에 들어간다.
      //   실측 2026-08-10 — 껍데기 9척(OBWH·SWSP·MCAT·MAMP·KKAK·KKLC·CNFM·MCSC·RZOR)이
      //   전부 코드 키에 있고, 정본은 D5MO·V7A6·5LRE·3E47·3EHZ·D5MP·3E34·9VMY 에 있었다.
      //   껍데기를 먼저 잡으면 아래 3) fb-exact(이름 완전일치)가 정본을 찾을 기회를 잃고
      //   자동 골격(v5 임베드)이 대신 그려진다 — MAMP 26베이(정본 36) · SWSP 21(정본 28) ·
      //   KKLC 22(정본 30) 로 **틀린 골격이 화면에 나오고 있었다.**
      //   ⚠ 판정은 `bayDef` 존재까지만 본다 — 콘앱 cone.html `lookupBayDef` 와 같은 기준.
      //   더 좁게(실제 베이 값까지) 재면 enrich 로 살아나던 40척이 같이 죽는다(시뮬 실측).
      if (search && fbDict[search] && fbDict[search].bayDef) {
        return { source: 'firebase', data: fbDict[search], matchedBy: 'fb-code' };
      }
      // 2) IMO 매칭 — 같은 이유로 껍데기 제외(1)과 같은 기준).
      if (imo) {
        const entry = Object.values(fbDict).find(e => e && e.imo === imo && e.bayDef);
        if (entry) return { source: 'firebase', data: entry, matchedBy: 'fb-imo' };
      }
      // 3) name·callsign — **완전 일치만.**
      //   TallyOne 1.14: 검수사 확정 2026-08-06 — "베이 매트릭스는 검수의 근본 중 하나다.
      //   100% 딱 맞지 않으면 불러올 수가 없어야 한다. 앞 4자리 코드로 읽어 들인다는 자체가 오류다."
      //   구 3)은 이름 5글자 겹침, 구 4)는 콜사인 접두 매칭이었다.
      //   구 4) 때문에 NSFR(V7A2845)이 SWAT(V7A281)을 물어왔다.
      if (search && search.length >= 4) {
        const entry = Object.values(fbDict).find(e => {
          if (!e || !e.bayDef) return false;   // 1.45-02: 껍데기 제외 — 1)·2)와 같은 기준
          const en = String(e.name || '').toUpperCase().replace(/\s+/g, '');
          const ec = String(e.callsign || '').toUpperCase().replace(/\s+/g, '');
          return (en && en === search) || (ec && ec === search);
        });
        if (entry) return { source: 'firebase', data: entry, matchedBy: 'fb-exact' };
      }
    }
  } catch (e) { /* fallthrough */ }

  // 1.58: user 사전(localStorage) 조회 제거 — 기기마다 다른 유일한 사전이었다.
  //   여기 있으면 "무엇으로 보든 같다"가 성립하지 않는다. 아래는 전부 코드 내장이라 기기 간 동일하다.

  // 2. v2 사전 — 강화된 매칭 (IMO + callsign + code + name 4가지 시도)
  //   M6.55: 정확 매칭(code/IMO/callsign)과 fuzzy(name-fuzzy) 분리.
  //          정확 매칭 v2 > 정확 매칭 v5 > fuzzy v2 > fuzzy v5 순.
  //          이전엔 v2 fuzzy가 v5 정확보다 먼저라 DHA → CNGS 같은 오매칭 발생.
  const v2Enhanced = lookupBayDictV2Enhanced(imo, vesselNameOrCode);
  // 2a. v2 정확 매칭 (code/IMO/callsign) — 즉시 사용
  if (v2Enhanced && !v2Enhanced.matchedBy.startsWith('name-fuzzy')) {
    return { source: 'v2', data: v2Enhanced.entry, matchedBy: v2Enhanced.matchedBy };
  }

  // 2b. M6.55: v5 supplement 정확 코드 매칭 — v2 fuzzy보다 우선 (정확 > 추측)
  const v5Result = lookupBayDictV5SupplementEnhanced(imo, vesselNameOrCode);
  if (v5Result && v5Result.matchedBy === 'v5-code') {
    return { source: 'v5-supplement', data: v5Result.entry, matchedBy: v5Result.matchedBy };
  }

  // 2c. TallyOne 1.14: **v2 fuzzy(name-fuzzy) 폐지** — 정확 매칭이 아니면 쓰지 않는다.

  // 2d. TallyOne 1.14: **v5 supplement fuzzy 폐지** — 정확 코드 매칭(2b)만 남긴다.

  // 3. v1 사전 (legacy 폴백)
  const v1Result = lookupBayDict(imo, vesselNameOrCode);
  if (v1Result) return { source: 'v1', data: v1Result, matchedBy: 'v1-lookup' };

  return null;
}

// EDI 텍스트에서 선박 정보 추출
// 표준: TDT+20+2622E+++SKR:172:20+++9388417:146:11:ATLANTIC PIONEER
//                                     ↑ IMO        ↑ 선박명
// 변형: TDT+20+2608S+++CMA:172:20+++3E8980:103::SUNNY KALMIA
//                                   ↑ Lloyd's 번호 (영숫자)
//
// M3.4 버그 수정:
//   1) parts[7]만 보던 버그 → 끝에서부터 비어있지 않은 part 찾기 (보통 parts[8])
//   2) IMO를 7자리 숫자로만 받던 제한 → 영숫자 5-9자리 허용 (Lloyd's 등)
export function extractShipInfo(ediText) {
  if (!ediText) return null;
  const segs = ediText.replace(/[\r\n]/g, '').split("'");
  for (const s of segs) {
    if (!s.startsWith('TDT+')) continue;
    const parts = s.split('+');
    // M7.14: IMO 키 분열 방지 — 7자리 숫자 IMO를 절대 우선.
    //   기존 버그: parts 뒤에서부터 영숫자 5-9자리를 IMO로 잡아 콜사인(V7A576 등)이
    //   IMO 자리에 들어가 같은 배가 ships/{진짜IMO} + ships/{콜사인} 둘로 갈라졌음.
    //   해결: 같은 TDT에서 (a)7자리 숫자 IMO와 (b)콜사인 후보를 모두 수집,
    //         imo는 항상 7자리 숫자 우선, 없을 때만 콜사인 fallback. callsign은 별도 보존.
    let numericImo = '';
    let fallbackId = '';
    let name = '';
    let callsign = '';
    for (let i = parts.length - 1; i >= 6; i--) {
      if (!parts[i]) continue;
      const tokens = parts[i].split(':');
      if (tokens.length < 2) continue;
      const id = tokens[0].trim();
      // 선박명은 어느 토큰 그룹이든 4번째 이후에서 한 번 잡으면 유지
      if (!name && tokens.length >= 4) {
        const cand = tokens.slice(3).filter(t => t).join(':').trim();
        if (cand) name = cand;
      }
      if (/^[0-9]{7}$/.test(id)) {
        numericImo = id;                      // 표준 7자리 IMO
      } else if (/^[A-Z0-9]{4,9}$/i.test(id)) {
        if (!fallbackId) fallbackId = id.toUpperCase();   // 콜사인/Q코드 등
        if (!callsign && /[A-Z]/i.test(id)) callsign = id.toUpperCase();
      }
    }
    const imo = numericImo || fallbackId;
    if (imo) {
      return {
        imo: imo.toUpperCase(),
        name,
        voyage: parts[2] || '',
        callsign,
        imoIsNumeric: !!numericImo,   // 진짜 IMO인지 여부 (콜사인 fallback 식별용)
      };
    }
  }
  return null;
}

// 컨테이너 배열에서 베이 구조 분석
// 출력:
//   bays: [001, 002, 003, ...] (정렬됨)
//   pairs: { "001": "003", "003": "001", ... }
//   singles: ["028"] (짝꿍 없는 단독 베이)
//   slots: { "002": ["006","008",...], ... } (각 짝수 베이의 row-tier 슬롯)
export function analyzeShipStructure(containers) {
  const bays = new Set();
  const bayContents = {}; // bay → [{row, tier, iso, fe, ...}]

  for (const c of containers) {
    if (!c.bay) continue;
    bays.add(c.bay);
    if (!bayContents[c.bay]) bayContents[c.bay] = [];
    bayContents[c.bay].push({ row: c.row, tier: c.tier, iso: c.iso });
  }

  const baysArr = Array.from(bays).sort();
  const bayInts = baysArr.map(b => parseInt(b)).filter(n => Number.isFinite(n)).sort((a, b) => a - b);
  const baySet = new Set(bayInts);

  // 짝꿍 페어링: 사용자 알고리즘 ("통로 = 짝수 슬롯 없음")
  const pairs = {};
  const singles = [];
  for (const b of bayInts) {
    if (b % 2 === 0) continue; // 짝수(40ft 슬롯)는 짝꿍 대상 X
    const bStr = String(b).padStart(3, '0');
    const evenLeft = b - 1;
    const evenRight = b + 1;
    const pairCandidate = baySet.has(evenRight) && baySet.has(b + 2)
      ? String(b + 2).padStart(3, '0')
      : (baySet.has(evenLeft) && baySet.has(b - 2) ? String(b - 2).padStart(3, '0') : null);
    if (pairCandidate) pairs[bStr] = pairCandidate;
    else singles.push(bStr);
  }

  // 각 베이의 row/tier 분포
  const slots = {};
  for (const [bay, contents] of Object.entries(bayContents)) {
    const positions = new Set();
    for (const c of contents) {
      if (c.row && c.tier) positions.add(`${c.row}-${c.tier}`);
    }
    slots[bay] = Array.from(positions).sort();
  }

  // 통계
  const total_slots = Object.values(slots).reduce((sum, arr) => sum + arr.length, 0);
  const has_deck = baysArr.some(b => bayContents[b].some(c => parseInt(c.tier) >= 80));
  const has_hold = baysArr.some(b => bayContents[b].some(c => parseInt(c.tier) < 80));

  return {
    bays: baysArr,
    bay_count: baysArr.length,
    pairs,
    singles,
    slots,
    total_slots,
    has_deck,
    has_hold,
    odd_bays: bayInts.filter(b => b % 2 === 1).map(b => String(b).padStart(3, '0')),
    even_bays: bayInts.filter(b => b % 2 === 0).map(b => String(b).padStart(3, '0')),
  };
}

// 두 구조 비교 (변경 사항 감지)
export function compareStructures(oldStruct, newStruct) {
  if (!oldStruct) return { isFirst: true, changes: [] };
  const changes = [];
  const oldBays = new Set(oldStruct.bays || []);
  const newBays = new Set(newStruct.bays || []);
  const added = newStruct.bays.filter(b => !oldBays.has(b));
  const removed = (oldStruct.bays || []).filter(b => !newBays.has(b));
  if (added.length) changes.push(`새 베이 ${added.length}개 추가: ${added.join(', ')}`);
  if (removed.length) changes.push(`베이 ${removed.length}개 사라짐: ${removed.join(', ')}`);

  // 페어링 변화
  const oldPairs = oldStruct.pairs || {};
  const newPairs = newStruct.pairs || {};
  const pairChanges = [];
  for (const [bay, pair] of Object.entries(newPairs)) {
    if (oldPairs[bay] && oldPairs[bay] !== pair) {
      pairChanges.push(`${bay}↔${pair} (이전 ${bay}↔${oldPairs[bay]})`);
    }
  }
  if (pairChanges.length) changes.push(`짝꿍 변경: ${pairChanges.join(', ')}`);

  return { isFirst: false, changes, hasChanges: changes.length > 0 };
}

// ─────────────────────────────────────────────────────────
// M3.90: 베이사전 통합 (CASP SHIP DEFINE FILE 기반)
// ─────────────────────────────────────────────────────────

/**
 * 베이사전에서 선박 구조 보강 데이터 가져오기
 * @param {string} imo - IMO 번호
 * @param {string} code - CASP 코드 또는 선박명 (둘 다 시도)
 * @returns {object|null}
 *
 * M4.5: fuzzyLookupAcrossDicts 사용 — userBayDict > v2(109척) > v1(11척, 폴백) + 정규화 부분매칭
 */
// V7.01: 같은 계열 선박 대체.
//   정확한 베이사전이 없을 때, 같은 계열(코드 앞 2글자 공유)의 베이 데이터 있는 사전을 빌려 씀.
//   같은 선사/계열은 구조가 거의 같으므로(SWAT/SWAL, STSE/STSI/STTC) 미세 차이만 있음.
//   후보 중 베이 수가 ediBayCount와 가장 가까운 것을 선택.
//   userBayDict + Firebase 사전 모두 후보. 반환 시 _substituted 정보 첨부.
function _realBayCount(entry) {
  const bs = entry?.bayDef?.baysSummary;
  if (!Array.isArray(bs)) return 0;
  return bs.filter(b => {
    const v = (b && b.bay != null) ? String(b.bay).trim() : '';
    return v !== '' && Number.isFinite(parseInt(v, 10));
  }).length;
}

function findSeriesSubstitute(code, ediBayCount) {
  // TallyOne 1.14: **계열 대체 폐지** (검수사 확정 2026-08-06).
  //   앞 2글자가 같다는 이유로 **다른 배의 베이 구조를 빌려 그리던** 기능이다.
  //   "베이 매트릭스는 검수의 근본 중 하나다. 100% 딱 맞지 않으면 불러올 수가 없어야 한다."
  //   → 사전이 없으면 없다고 해야 한다. 남의 배 골격을 그려 주면 검수사가 그걸 믿는다.
  //   (함수는 남겨 둔다 — 호출부·배너 문구가 _substituted 를 참조하므로 형태만 유지하고 항상 null.)
  return null;
  /* eslint-disable no-unreachable */
  const codeU = String(code || '').trim().toUpperCase();
  if (codeU.length < 2) return null;
  const prefix2 = codeU.slice(0, 2);

  // 후보 수집: userBayDict + Firebase 사전
  // 1.58: 후보 풀에서 로컬 개인 사본 제거 — 계열 대체 결과까지 기기마다 달라지면 안 된다.
  const pools = [];
  try { const _fb = getFbBayDict(); if (Object.keys(_fb).length > 0) pools.push(_fb); } catch (e) { /* skip */ }

  const candidates = [];
  for (const pool of pools) {
    for (const k of Object.keys(pool)) {
      const e = pool[k];
      const ec = String(e?.code || k || '').trim().toUpperCase();
      if (ec === codeU) continue;            // 자기 자신 제외
      if (ec.slice(0, 2) !== prefix2) continue; // 계열(앞 2글자) 아니면 제외
      const cnt = _realBayCount(e);
      if (cnt <= 0) continue;                // 빈 깡통 제외
      candidates.push({ key: k, code: ec, name: e?.name || '', entry: e, bayCount: cnt });
    }
  }
  if (candidates.length === 0) return null;

  // 베이 수가 ediBayCount와 가장 가까운 것 선택 (ediBayCount 없으면 베이 수 최대)
  const target = Number.isFinite(ediBayCount) && ediBayCount > 0 ? ediBayCount : null;
  candidates.sort((a, b) => {
    if (target != null) {
      const da = Math.abs(a.bayCount - target), db = Math.abs(b.bayCount - target);
      if (da !== db) return da - db;
    }
    return b.bayCount - a.bayCount; // 동률이면 베이 많은 쪽
  });
  return candidates[0];
}

// V7.01: 같은 배가 여러 벌(빈 깡통 + 알맹이, 또는 구조 다른 알맹이 둘) 저장된 경우,
//   EDI 실제 베이 수와 가장 가까운 알맹이 벌을 고른다. (사용자 확인: EDI 베이수 가까운 게 맞음)
//   매칭된 result가 빈 깡통이거나 베이 수가 EDI와 동떨어진 경우, 더 나은 벌로 교체.
//   같은 배 판정: IMO / 콜사인 / 정규화 선박명 일치.
function _normShip(s) { return String(s || '').toUpperCase().replace(/\s+/g, ''); }
function pickBestVariant(matchedData, imo, ediBayCount) {
  if (!matchedData) return null;
  const target = Number.isFinite(ediBayCount) && ediBayCount > 0 ? ediBayCount : null;
  if (target == null) return matchedData; // EDI 베이수 모르면 기존 매칭 유지

  const imoU = _normShip(imo);
  const csU = _normShip(matchedData.callsign);
  const nameU = _normShip(matchedData.name);
  const codeU = _normShip(matchedData.code);

  const sameShip = (e) => {
    if (!e) return false;
    if (imoU && _normShip(e.imo) === imoU) return true;
    if (csU && _normShip(e.callsign) === csU) return true;
    if (codeU && _normShip(e.code) === codeU) return true;
    if (nameU && nameU.length >= 4) {
      const en = _normShip(e.name);
      if (en && en === nameU) return true;   // TallyOne 1.14: 완전 일치만 (prefix 매칭 폐지)
    }
    return false;
  };

  // 후보 수집: localStorage + Firebase
  // 1.58: 후보 풀에서 로컬 개인 사본 제거 — 계열 대체 결과까지 기기마다 달라지면 안 된다.
  const pools = [];
  try { const _fb = getFbBayDict(); if (Object.keys(_fb).length > 0) pools.push(_fb); } catch (e) { /* skip */ }

  const variants = [];
  for (const pool of pools) {
    for (const k of Object.keys(pool)) {
      const e = pool[k];
      if (!sameShip(e)) continue;
      const cnt = _realBayCount(e);
      if (cnt <= 0) continue; // 빈 깡통 제외
      variants.push({ entry: e, bayCount: cnt });
    }
  }
  // 현재 매칭된 것도 후보에 포함 (알맹이면)
  const matchedCnt = _realBayCount(matchedData);
  if (matchedCnt > 0) variants.push({ entry: matchedData, bayCount: matchedCnt });

  if (variants.length === 0) return matchedData; // 알맹이 후보 없음 → 기존 유지

  // EDI 베이수에 가장 가까운 것 (동률이면 베이 많은 쪽)
  variants.sort((a, b) => {
    const da = Math.abs(a.bayCount - target), db = Math.abs(b.bayCount - target);
    if (da !== db) return da - db;
    return b.bayCount - a.bayCount;
  });
  return variants[0].entry;
}

/**
 * TallyOne 1.13-02: 코드로 잡은 사전 항목이 **다른 배 것인가**.
 *   콜사인이 양쪽 다 있고 서로 접두 관계도 아니면 다른 배로 본다.
 *   (콜사인이 한쪽이라도 없으면 판단 근거가 없으므로 통과시킨다 — 근거 없이 버리면 사전이 통째로 안 잡힌다.)
 */
function _dictIdentityConflict(entry, opts) {
  const _n = x => String(x || '').toUpperCase().replace(/[\s\-_.]/g, '');
  const my = _n(opts?.vslCode);
  if (!my || !entry) return false;                       // 근거 없음 → 통과
  // TallyOne 1.14: 근거도 **완전 일치**만 인정한다 (부분 일치 폐지 — 검수사 확정 2026-08-06).
  const ec = _n(entry.code), en = _n(entry.name);
  if (ec === my || en === my) return false;              // 코드/이름이 항차 선박코드와 같다
  const full = _n(opts?.vslFull);
  if (full && en && full === en) return false;           // 풀네임 완전 일치
  const a = _n(entry.callsign), b = _n(opts?.callsign);
  if (a && b && a === b) return false;                   // 콜사인 완전 일치
  const ei = String(entry.imo || '').trim(), oi = String(opts?.imo || '').trim();
  if (ei && oi && ei === oi) return false;               // IMO 일치
  return true;                                           // 아무 근거도 못 찾음 → 다른 배
}

/** 베이 매트릭스가 없어도 **신원(선박명·콜사인·IMO)** 은 돌려준다 — 2.23.
 *
 *  왜 따로 두는가 (검수사 «이 문제도 해결한 거 같은데 또 나오고») —
 *  `getShipBayDictData` 는 «베이 구조»를 주는 함수라, 구조가 없는 항목(껍데기)을 일부러 버린다.
 *      const _byCode = (_fb[_key] && _fb[_key].bayDef) ? _fb[_key] : null;   // 껍데기 제외
 *  그래서 **RZOR(RIZHAO ORIENT)** 처럼 RORO/LOLO 혼용선이라 셀 베이 매트릭스가 애초에 없는 배는
 *  사전에 콜사인(HOAG)이 멀쩡히 있는데도 조회가 **언제나 null** 이었다.
 *  PORT-MIS 카드는 콜사인만 있으면 되는데 구조 조회에 얹혀 있어서 매번 «콜사인: 없음» 이 떴다.
 *  실측 2026-08-23: 사전 39척 중 껍데기는 RZOR **한 척**, 그 한 척이 계속 안 잡히던 배다.
 *
 *  ⚠ 구조를 주지 않는다. 베이 그림·카고플랜은 계속 `getShipBayDictData` 를 쓴다.
 *  ⚠ 계열 대체(series-substitute)를 하지 않는다 — 남의 배 콜사인을 빌려 오면
 *     PORT-MIS 가 엉뚱한 배에 매칭된다(V7.26 에서 이미 한 번 겪었다).
 */
export function getShipIdentity(imo, code) {
  try {
    const fb = getFbBayDict() || {};
    const key = String(code || '').toUpperCase().replace(/\s+/g, '');
    const vals = Object.values(fb).filter(v => v && typeof v === 'object');
    let hit = (key && fb[key]) ? fb[key] : null;
    if (!hit && imo) hit = vals.find(v => String(v.imo || '') && String(v.imo || '') === String(imo)) || null;
    if (!hit && key) hit = vals.find(v =>
      String(v.callsign || '').toUpperCase() === key ||
      String(v.code || '').toUpperCase() === key) || null;
    if (!hit) return null;
    const name = hit.name || hit.bayDef?.name || '';
    const callsign = hit.callsign || hit.bayDef?.callsign || '';
    const vimo = hit.imo || hit.bayDef?.imo || '';
    if (!name && !callsign && !vimo) return null;
    return { name, callsign, imo: vimo, hasBayDef: !!(hit.bayDef || hit.baysSummary) };
  } catch (e) { return null; }
}

export function getShipBayDictData(imo, code, opts) {
  // ★ TallyOne 1.58: 코드(vslCode) 조회도 **정본(보관소)** 에서 한다.
  //   V8.23 이 이 자리에서 로컬 개인 사본(lookupUserBayDict)을 최우선으로 봤다 — 그 한 줄이
  //   "폰과 컴이 다르게 보인다"의 출발점이었다. 빌더가 코드로 저장하니 화면도 코드로 읽는다는
  //   원래 취지는 그대로 두고, 읽는 곳만 로컬 → 보관소로 옮긴다.
  let result = null;
  if (opts && opts.vslCode) {
    try {
      const _fb = getFbBayDict();
      const _key = String(opts.vslCode).toUpperCase().replace(/\s+/g, '');
      const _byCode = (_fb[_key] && _fb[_key].bayDef) ? _fb[_key] : null;   // 껍데기(bayDef 없음) 제외
      // TallyOne 1.13-02: **코드로 잡았어도 신원을 확인한다.**
      //   vslCode 는 콜사인 앞4자로 추론되기도 해서, 앞4자가 겹치는 다른 배의 매트릭스를 그대로 물어왔다
      //   (실측: NSFR 콜사인 V7A2845 → 코드 V7A2 → 사전 V7A2 = SWAT(V7A281) 매트릭스).
      //   규칙: 양쪽 콜사인이 다 있는데 **서로 접두 관계도 아니면 다른 배**다.
      if (_byCode && !_dictIdentityConflict(_byCode, opts)) {
        result = { source: 'firebase', data: _byCode, matchedBy: 'fb-vslcode' };
      } else if (_byCode) {
        console.warn('[베이사전] 코드는 맞지만 신원이 다른 항목을 버립니다 —',
          `조회코드 ${opts.vslCode}`, `정본 ${_byCode.code}/${_byCode.name}/${_byCode.callsign}`,
          `항차 ${opts.vslFull || ''}/${opts.callsign || ''}`);
      }
    } catch (e) { /* fallthrough */ }
  }
  if (!result) result = fuzzyLookupAcrossDicts(imo, code);

  // V7.31: 약자(code)로 조회 시 콜사인/IMO 경유로 엉뚱한 배가 매칭되는 오염 차단.
  //   증상: DJCT 약자로 조회했는데 항차 콜사인이 BSDU로 오염 → callsign 매칭으로 XTPG가 잡힘.
  //   (풀네임 조회는 정상 작동 = name 기준이 정확하다는 뜻. 약자 경로에만 선박명 검증 보강.)
  //   matchedBy가 callsign/imo 계열이고, 매칭된 사전의 선박명이 항차 선박명(vslFull)과
  //   명백히 다르면 그 매칭을 버림. (code 정확 매칭·user-dict·name 매칭은 신뢰 → 검증 생략.)
  if (result && opts && opts.vslFull) {
    const mb = String(result.matchedBy || '');
    const viaCsOrImo = /callsign|imo/i.test(mb) && !/name|code/i.test(mb);
    if (viaCsOrImo) {
      const _norm = s => String(s || '').toUpperCase().replace(/[\s\-_.]/g, '');
      const myName = _norm(opts.vslFull);
      const hitName = _norm(result.data?.name || result.data?.bayDef?.name);
      if (myName.length >= 5 && hitName.length >= 5
          && !myName.includes(hitName.slice(0, 5)) && !hitName.includes(myName.slice(0, 5))) {
        result = null; // 선박명 불일치 → 오염 매칭으로 보고 버림 (계열 대체로 진행)
      }
    }
  }

  let _substituted = null;
  if (!result) {
    // V7.01: 정확 매칭 실패 → 같은 계열 선박으로 대체 시도.
    //   대체 entry를 정상 result 형태로 만들어 이후 처리(enrich/v5)를 동일하게 탐.
    const ediBayCount = opts && Number.isFinite(opts.ediBayCount) ? opts.ediBayCount : null;
    const sub = findSeriesSubstitute(code, ediBayCount);
    if (!sub) return null;
    result = {
      source: sub.entry?.bayDef?.source || 'user',
      matchedBy: 'series-substitute',
      data: sub.entry,
    };
    _substituted = { fromCode: String(code || '').toUpperCase(), usedCode: sub.code, usedName: sub.name, bayCount: sub.bayCount };
  }

  let data = result.data;

  // V7.01: 같은 배가 여러 벌(빈 깡통/구조 다른 중복)이면 EDI 베이수 가까운 알맹이 벌로 보정.
  //   계열 대체(_substituted)는 이미 베이수로 골랐으므로 제외.
  // V8.23-01: vslCode(코드)로 찾은 user 매트릭스는 빌더가 편집하는 바로 그 엔트리이므로,
  //   콜사인 공유(예: BSDU를 DJCT/XTPG가 공유)로 인한 pickBestVariant 바꿔치기를 막는다.
  //   (양하/선적 베이수 차이로 양하만 엉뚱한 계열로 바뀌던 버그.)
  // ★ 1.58: 정본에서 온 것은 바꿔치기하지 않는다 — "사본이 정본을 고칠 수 없다"(검수사 확정).
  //   pickBestVariant 는 EDI 베이수에 가까운 '다른 벌'로 갈아끼우는 보정이다. 정본을 코드로
  //   정확히 찾았는데 베이수가 조금 다르다고 다른 벌로 바꾸면, 검수사가 저장한 매트릭스가 아닌
  //   것이 화면에 나온다. 종전 가드는 이름이 'user-dict-vslcode' 라 1.58 에서 안 걸렸다.
  const _fromMaster = result.source === 'firebase';
  if (!_substituted && !_fromMaster) {
    const ediBayCount = opts && Number.isFinite(opts.ediBayCount) ? opts.ediBayCount : null;
    if (ediBayCount != null) {
      const better = pickBestVariant(data, imo, ediBayCount);
      if (better && better !== data) {
        data = better;
        // 보정된 벌의 source 반영 (user 데이터 보호 판정 정확하게)
        if (better.bayDef?.source) result.source = better.bayDef.source;
        else if (better.bayDef?._userOwned) result.source = 'user';
        result.matchedBy = (result.matchedBy || '') + '+best-variant';
      }
    }
  }

  // user / v1 / v2 사전 형식이 약간 다름 — 정규화해서 반환
  const bayDef = data.bayDef || {};

  // bayList 추출 (v2: bayList, v1: bays.idx로 추정, user: bayList 또는 bays)
  let bayList = bayDef.bayList;
  if (!bayList && Array.isArray(bayDef.bays) && bayDef.bays.length > 0) {
    bayList = bayDef.bays
      .map(b => b.bayNo || (typeof b.idx === 'number' ? String(b.idx).padStart(2, '0') : null))
      .filter(Boolean);
  }

  // M6.25: v3(Firebase)/user 데이터에 v2 정밀 데이터 union 보완
  //   증상: 사용자가 STOWAGE PDF로 등록한 v3 데이터에서 Gemini가 일부 tier 누락 (예: BAY 25 80 tier).
  //         v2 임베드엔 수동 정밀 등록 데이터 있음.
  //         v3 우선이라 v2의 정확한 정보가 가려짐.
  //   해결: v3/user 데이터 사용 시 v2와 union — baysSummary의 deck/holdTiers 합쳐서 더 완전한 데이터
  //   M6.62: v3 baysSummary가 빈/없으면 v2를 강제 우선 (PCBJ 케이스 — Firebase에 빈 entry 있을 때)
  // M6.25: v3(Firebase) 데이터에 v2 정밀 데이터 union 보완
  //   증상: 사용자가 STOWAGE PDF로 등록한 v3 데이터에서 Gemini가 일부 tier 누락 (예: BAY 25 80 tier).
  //         v2 임베드엔 수동 정밀 등록 데이터 있음.
  //         v3 우선이라 v2의 정확한 정보가 가려짐.
  //   해결: v3 데이터 사용 시 v2와 union — baysSummary의 deck/holdTiers 합쳐서 더 완전한 데이터
  //   M6.62: v3 baysSummary가 빈/없으면 v2를 강제 우선 (PCBJ 케이스 — Firebase에 빈 entry 있을 때)
  //   M6.93.12 fix #3 (검수앱지침서 §6.2): user source는 v2 union 절대 금지.
  //         사용자가 매트릭스 빌더에서 직접 입력한 정답을 v2 사전이 덮어쓰는 것 방지.
  //         사용자가 명시적으로 제거한 tier도 v2 union으로 복원되는 사고 차단.
  let finalBayDef = { ...bayDef, bayList: bayList || [] };
  // TallyOne 1.11-01: **정본 판정을 조회 경로가 아니라 항목 안쪽으로.**
  //   종전 `result.source === 'firebase'` 는 *어디서 찾았나*만 봤다. 그래서 검수사가 만든 정본이
  //   Firebase 경유로 잡히면(= 그 브라우저 localStorage에 사본이 없으면) 아래 v2 union 보호를
  //   못 받아, v2 자동본(STOWAGE PDF 파싱)이 정본 위에 섞였다.
  //   실측(NSFR 2026-08-06): 엣지는 정본 22베이 그대로, 크롬은 v2 17베이본이 union 되어
  //   홀드 모양이 통째로 달랐다. 같은 배 같은 매트릭스인데 브라우저마다 그림이 갈렸다.
  const _isUserOwned = isUserOwnedBayDict({ source: result.source, bayDef });
  if (result.source === 'firebase' && !_isUserOwned) {
    try {
      //  ★ 4.88 — **이름 짐작(name-fuzzy) 결과는 백업 union 에 섞지 않는다.** TallyOne 1.14 가 본 조회(위 2c)에서 폐지한 fuzzy 가
      //    이 백업 자리에는 남아 있어 남의 배 구조가 정본 위에 섞였다(감사 실측 — HAB → KKLC · ANAS → MCAP). 정확 매칭(code·IMO·콜사인)만 쓴다.
      const _v2Raw = lookupBayDictV2Enhanced(imo, code);
      const v2Backup = (_v2Raw && !String(_v2Raw.matchedBy || '').startsWith('name-fuzzy')) ? _v2Raw : null;   // 4.88 문지기
      const v2HasData = v2Backup?.entry?.bayDef?.baysSummary && v2Backup.entry.bayDef.baysSummary.length > 0;
      const v3HasData = finalBayDef.baysSummary && finalBayDef.baysSummary.length > 0;
      if (v2HasData && !v3HasData) {
        // M6.62: Firebase entry가 baysSummary 빈 — v2 정밀 데이터로 완전 교체
        finalBayDef = { ...v2Backup.entry.bayDef, bayList: v2Backup.entry.bayDef.bayList || bayList || [] };
      } else if (v2HasData && v3HasData) {
        // 둘 다 있으면 union (기존 M6.25 동작)
        finalBayDef = mergeBayDef(finalBayDef, v2Backup.entry.bayDef);
      }
    } catch (e) { /* fallback: 기존 데이터 그대로 */ }
  }
  // user source는 위 분기에 안 들어옴 — 사용자 데이터 그대로 사용 (절대 보호)

  // M6.57: 자동 보정 — 베이별 비어있는 필드를 다단계 fallback으로 채움
  //   verified는 절대 덮어쓰지 않음. _enrichedFrom 메타로 출처 표시.
  //   원본 entry 미수정 (deep clone 후 보강).
  //   M6.93.12 fix #4: source='user'일 때 enrichBayDef가 EDI 자동 채움 차단.
  const matrixV5 = getMatrixV5(data.code);
  // TallyOne 1.11-01: 정본이면 'user'로 넘겨 자동 보강을 확실히 차단한다(위와 같은 이유).
  const wrappedEntry = enrichBayDef({ bayDef: finalBayDef }, matrixV5, null, _isUserOwned ? 'user' : result.source);
  const enrichedBayDef = wrappedEntry.bayDef;

  return {
    source: result.source,
    // TallyOne 1.11-01: 조회 경로와 무관한 **정본 여부**. 화면·카고플랜은 source가 아니라 이걸 본다.
    _userOwned: _isUserOwned,
    matchedBy: result.matchedBy || result.source,
    // V7.26: 계열 대체(series-substitute)면 베이 구조만 빌리고 신원(이름/콜사인)은 안 빌림.
    //   (이전: DJCT가 베이사전 없어 'DJ' 계열의 XIN TAI PING 구조를 빌렸는데, 그 콜사인 BSDU까지
    //    끌고 와 PORT-MIS 매칭에 써서 DJCT 항차에 XIN TAI PING이 표시되던 버그.
    //    앞 2글자만 같으면 계열로 보는 느슨한 대체라, 무관한 선박의 신원이 섞이면 안 됨.)
    name: _substituted ? '' : data.name,
    callsign: _substituted ? '' : data.callsign,
    specs: data.specs || {},
    code: data.code,
    // V7.27: 계열 대체면 bayDef 내부 신원(콜사인/선박명)도 제거.
    //   (최상위 callsign만 비우면 PORT-MIS가 dictData.bayDef.callsign으로 폴백해
    //    빌려온 선박 콜사인(BSDU)을 집어와 DJCT에 XIN TAI PING이 뜨던 버그. V7.26 반쪽수정 보완.)
    bayDef: _substituted
      ? { ...enrichedBayDef, callsign: '', name: '', vesselName: '' }
      : enrichedBayDef,
    verified: bayDef.verified || result.source === 'v2' || result.source === 'v2-fuzzy',
    // M6.40: STOWAGE PDF 메타 (Firebase 사전에서만 — v1/v2 임베드에는 없음)
    pdfUrl: data.pdfUrl || '',
    pdfName: data.pdfName || '',
    pdfPath: data.pdfPath || '',
    pdfUploadedAt: data.pdfUploadedAt || 0,
    // M6.55: v5 매트릭스 보강 (베이별 cells_per_row + rows + maxRow + hasHold)
    //   v2 verified 데이터를 override하지 않는 보조 정보
    //   카고플랜 표시에서 row 폭 default(8/7) 대신 실측값 사용 가능
    _v5Matrix: matrixV5,
    // M6.57: 자동 보정 메타 (디버그용 — _enrichMeta는 enrichedBayDef를 통해 접근)
    _enrichMeta: wrappedEntry._enrichMeta || null,
    // V7.01: 계열 대체 정보 (대체 안 했으면 null)
    _substituted,
  };
}

// M6.25: v3 + v2 baysSummary union
//   각 베이의 deckTiers/holdTiers는 두 소스의 union (더 완전한 데이터)
//   rowMaxEvenLocal/rowMaxOddLocal은 v3 우선 (사용자 등록 신뢰), v3에 없으면 v2
function mergeBayDef(v3BayDef, v2BayDef) {
  const merged = { ...v3BayDef };
  if (!v2BayDef?.baysSummary || !v3BayDef?.baysSummary) return merged;

  // 베이별 v2 맵
  const v2Map = {};
  v2BayDef.baysSummary.forEach(b => {
    v2Map[String(parseInt(b.bayNo, 10))] = b;
  });

  // v3 baysSummary 순회 — 각 베이별로 v2 정보 보완
  merged.baysSummary = v3BayDef.baysSummary.map(v3Bay => {
    const bayKey = String(parseInt(v3Bay.bayNo, 10));
    const v2Bay = v2Map[bayKey];
    if (!v2Bay) return v3Bay;

    // deck tier union (v2의 누락 tier 보완)
    const deckSet = new Set();
    (v3Bay.deckTiers || v3Bay.deckTiersLocal || []).forEach(t => deckSet.add(parseInt(t, 10)));
    (v2Bay.deckTiersLocal || v2Bay.deckTiers || []).forEach(t => deckSet.add(parseInt(t, 10)));
    const deckUnion = Array.from(deckSet).filter(Number.isFinite).sort((a,b)=>b-a);

    // hold tier union
    const holdSet = new Set();
    (v3Bay.holdTiers || v3Bay.holdTiersLocal || []).forEach(t => holdSet.add(parseInt(t, 10)));
    (v2Bay.holdTiersLocal || v2Bay.holdTiers || []).forEach(t => holdSet.add(parseInt(t, 10)));
    const holdUnion = Array.from(holdSet).filter(Number.isFinite).sort((a,b)=>b-a);

    return {
      ...v3Bay,
      deckTiers: deckUnion,
      holdTiers: holdUnion,
      deckTiersLocal: deckUnion,
      holdTiersLocal: holdUnion,
      // row 정보는 v3(사용자 등록) 우선, 없으면 v2(정밀)
      rowMaxEvenLocal: v3Bay.rowMaxEvenLocal ?? v3Bay.rowMaxEven ?? v2Bay.rowMaxEvenLocal ?? v2Bay.rowMaxEven,
      rowMaxOddLocal:  v3Bay.rowMaxOddLocal  ?? v3Bay.rowMaxOdd  ?? v2Bay.rowMaxOddLocal  ?? v2Bay.rowMaxOdd,
    };
  });

  // 선박 전역 tier도 union
  const allDeck = new Set();
  (v3BayDef.deckTiers || []).forEach(t => allDeck.add(parseInt(t, 10)));
  (v2BayDef.deckTiers || []).forEach(t => allDeck.add(parseInt(t, 10)));
  merged.deckTiers = Array.from(allDeck).filter(Number.isFinite).sort((a,b)=>b-a);

  const allHold = new Set();
  (v3BayDef.holdTiers || []).forEach(t => allHold.add(parseInt(t, 10)));
  (v2BayDef.holdTiers || []).forEach(t => allHold.add(parseInt(t, 10)));
  merged.holdTiers = Array.from(allHold).filter(Number.isFinite).sort((a,b)=>b-a);

  // 전역 rowMax도 v3 우선, 없으면 v2
  merged.rowMaxEven = v3BayDef.rowMaxEven ?? v2BayDef.rowMaxEven;
  merged.rowMaxOdd  = v3BayDef.rowMaxOdd  ?? v2BayDef.rowMaxOdd;

  return merged;
}

/**
 * EDI 분석 결과를 베이사전 데이터로 보강
 * - 베이 골격 정보 추가 (gridShape, slotMatrix 등)
 * - 컨테이너 데이터는 건드리지 않음 (EDI 우선 원칙)
 * @param {object} structure - analyzeShipStructure() 결과
 * @param {string} imo - 선박 IMO
 * @param {string} code - 선박 코드 (옵션)
 * @returns {object} 보강된 structure (원본은 변경 없음)
 */
export function augmentStructureWithBayDict(structure, imo, code) {
  const dict = getShipBayDictData(imo, code);
  if (!dict) {
    return {
      ...structure,
      bayDictApplied: false,
      bayDictReason: 'NOT_FOUND',
    };
  }

  // 베이사전의 슬롯 매트릭스를 베이별로 매핑
  // ⚠️ 현재 v1.1: 인덱스 ↔ 베이번호 매핑 미검증
  // 추후 검증 후 정확한 매핑 함수로 교체 예정
  const bayDictGrid = {};
  for (const bay of dict.bayDef.bays || []) {   // 새 베이사전에는 bays 가 없다(baysSummary 만) — 없으면 건너뛰고 구조 저장은 한다
    // 임시: 레코드 인덱스를 베이 번호로 직접 사용
    // (검증 후 정확한 매핑으로 교체)
    const bayNo = String(bay.idx).padStart(3, '0');
    bayDictGrid[bayNo] = {
      idx: bay.idx,
      rows: bay.rows,
      slotStats: bay.stats,
    };
  }

  return {
    ...structure,
    bayDictApplied: true,
    bayDictSource: dict.source,
    bayDictVerified: dict.verified,
    bayDictGrid,
    shipMeta: {
      name: dict.name,
      callsign: dict.callsign,
      specs: dict.specs,
    },
  };
}


