// 수집기 자동 항차 등록용 페이로드 빌더 — 파싱·분류는 검수앱 파서가 소유(수집기는 파일만 전달, 쓰기는 수집기 REST).
// V8.32: window.GMautoPayload(files, {vslCode, voy, mode}) → { key, info, ediContainers, ediRaw, records, counts }
//   - ediContainers 분류는 VoyagePage 재처리 로직과 동일(평택 POD/POL → discharge/loading, 그 외 transit).
//   - records는 원시 파싱 결과만 반환(먼저 온 값 유지 + 빈칸 채움). 기존 records와의 병합·보존은 수집기 측 보수 머지 담당.
//   - Firebase 쓰기는 여기서 하지 않는다 — 순수 함수라 시뮬·헬퍼 재사용이 쉽다.
import { ascNoSpecNote, parseBAPLIE, parseAscFile, parseListExcel, isPyeongtaekPort, isOppositeDirRecord, loadSheetJS, cancelListKind, listTypoTwins } from './utils.js';   // 3.50-02: cancelListKind — 캔슬(·추가 혼합) 리스트는 등록 재료가 아니다
import { APP_VERSION, CONTAINER_WT_MAX_KG } from './utils.js';   // 4.08-02: 컨 하나 40톤 상한
import { cnChangeOf, applyCnChange, ckGate, ckBadCns, ckBadRecord, termEdiFix, cancelSuspRecord, virtualPassOf } from './utils.js';   // 5.39: 검산 틀린 번호 문지기(§5.3-B) 한 벌   // 5.38-01: 선사 컨번호 변경 — 합본 PrevCn 으로 EDI 칸을 잇는다(판정 한 벌은 utils.cnChangePairs)
import { isRfListSrc } from './utils.js';   // 4.49-02: RF CONTAINER LIST 판별 한 벌(실번호 판정과 같은 함수)
import { isCustomsSrc, mergeUploadSeal, normSeal, sealCheckOf } from './utils.js';   // MailPilot 2.64-02: 세관 실·선사 실 맞대기 — 판정·병합은 utils 한 벌
import { opFromListFileName } from './data/tallyFormats.js';   // 3.60-21: 파일 이름이 선사
import { shipCodesWith } from './shipPolicyCore.js';   // ★ 일괄수리(2026-11-10): 선박 코드 목록 한 곳
import { listRevisionDrops } from './listRevision.js';   // 3.61-02: 같은 기본이름 리스트는 새 판만(선적 합본과 같은 판정 한 벌)

// 5.65: ASC 내용 머리(«$60…»)인가 — classifyTallyFile 과 자료 탭 EDI 칸(VoyagePage)이 같이 쓴다. 두 곳이 다르면 EDI 칸으로 보낸 ASC 를 거기서 못 읽는다.
export const isAscHead = (head) => String(head || '').trimStart().startsWith('$60');

// V9.57(G5): 파일 분류기 단일화 — mergeApi.classify와 이 _kind가 서로 달라(cdl 허용·.txt 지원·
//   merged 지원) 같은 파일이 경로마다 다르게 처리됐다. 이제 이 함수 하나를 양쪽
//   (buildAutoPayload·mergeApi.mergeFolder)이 임포트한다. 확장자가 아니라 내용(head) 기준 판정 유지.
//   반환: 'edi' | 'asc' | 'ifcsum' | 'merged' | 'xray' | 'list' | 'skip'
export function classifyTallyFile(name, head) {
  const n = (name || '').toLowerCase();
  const e = n.split('.').pop();
  if (e === 'edi') return 'edi';
  if (e === 'asc') return 'asc';
  if (e === 'txt') {
    // RZOR 등 EDI/ASC/매니페스트가 .txt로 오는 경우 — 내용 머리로 판정.
    const h = (head || '').trimStart();
    if (h.startsWith('UNB') || h.startsWith('UNH')) return 'edi';
    if (isAscHead(h)) return 'asc';
    if (h.startsWith('00:IFCSUM')) return 'ifcsum';   // V8.33: LOLO(RZOR) 매니페스트 — 가상 EDI 재료
    // V9.57(G4): .txt + 00:BAPLIE(숫자코드)도 EDI로 — parseBAPLIE가 숫자형 라우팅을 내장하므로
    //   종전처럼 skip으로 버리지 않는다.
    if (h.startsWith('00:')) return 'edi';
    return 'skip';
  }
  if (e === 'xls' || e === 'xlsx') {
    if (cancelListKind(n)) return 'skip';             // 3.50-02: 캔슬(·추가 혼합) 리스트는 «빼라는 목록» — 더하는 재료가 아니다(수집기 2.18 도 제외한다)
    if (/loadlist\.xlsx$/.test(n)) return 'merged';   // V8.32-01: 수집기 합본(평택 기준 검증본) — 전용 매핑으로 읽음
    if (/xray|x-ray/.test(n)) return 'xray';          // V9.57(G5): mergeApi가 쓰는 xray 분류 편입
    // V8.89: cdl 제외 해제 — CDL(양하 리스트)만 먼저 온 항차가 "인식된 자료 없음"으로 등록조차 안 되던
    //   문제(STSE 2653E 사건 2026-07-13). CDL은 양하 검수 리스트이므로 records로 등록한다.
    if (/recap|cbf|memo/.test(n)) return 'skip';
    return 'list';
  }
  return 'skip';
}
const _kind = classifyTallyFile;   // 파일 내 기존 호출부 호환 별칭

async function _asText(f) {
  const ab = f.arrayBuffer ? await f.arrayBuffer() : (f.buffer || f);
  // V9.57(G9): 디코드 실패를 조용히 삼키지 않는다 — ''를 돌려주면 그 파일이 skip으로 사라져
  //   원인이 증상에서 멀어진다. 경고 로그를 남기고 호출부 perFile에 0건으로 드러나게 한다.
  try { return new TextDecoder('latin1').decode(new Uint8Array(ab)); }
  catch (e) { console.warn('[autoRegApi] 파일 텍스트 디코드 실패:', f && f.name, e); return ''; }
}
async function _asU8(f) {
  const ab = f.arrayBuffer ? await f.arrayBuffer() : (f.buffer || f);
  return new Uint8Array(ab);
}

// V9.57(G4): 약식 parseIfcsum 제거 — utils.parseNumericIFCSUM(parseBAPLIE 라우팅 경유)으로 통합.
//   약식 파서는 ISO 텍스트('40HC' 등)를 정규화하지 않고 B/L split(같은 컨 여러 51 세그먼트)을
//   병합하지 않아 중복·규격 불일치를 만들었다. 정식 파서가 둘 다 처리한다.

// 가상 선적 EDI 대상 — 선적 EDI가 늦거나(OBWH) 안 오는(RZOR) 선박. 리스트로 선적 카운트를 채운다(사용자 확정 2026-07-04).
const VIRTUAL_LOAD_SHIPS = new Set(shipCodesWith('virtualLoad'));   // ★ 일괄수리(2026-11-10): 선박 성질표 한 곳에서 — RZOR · OBWH

// V8.84-02: 플랜(프리스토우 격자 엑셀) 가상 선적 EDI 대상 — 선적 EDI가 안 오고 두우 표준 배치 플랜만 오는 선박.
//   자리(베이/로우/단)만 계획 슬롯으로 등록하고 컨번호는 배정하지 않는다(사용자 확정 2026-07-11 — 임의 배정 금지).
//   컨번호는 NOLIST 리스트(records)가 담당. 마커: e=20MT · E=40HQ MT · 2=20F · 4=40HQ F.
const PLAN_VIRTUAL_SHIPS = new Set(shipCodesWith('planVirtual'));   // ★ 일괄수리(2026-11-10): 선박 성질표 한 곳에서 — TMPZ
// 플랜 시트명 → POD (평택 선적분 시트 = 목적항별, 사용자 확정 2026-07-11)
const PLAN_POD_SHEETS = { SHANGHAI: 'CNSHA', SHA: 'CNSHA', BUSAN: 'KRPUS', PUSAN: 'KRPUS', NINGBO: 'CNNGB', NGB: 'CNNGB' };

// V8.84-02: TMPZ 프리스토우 플랜 격자 파서 — 실파일(TIANHAI PINGZE.xls) SHANGHAI 시트 자체 집계표
//   (20F 1 · 20E 99 · HQ F 7 · HQ E 52 · 218TEU)와 100% 일치 검증(2026-07-11).
//   격자 구조: 밴드(가로 4블록)마다 [베이라벨 행] 위 + [로우라벨 행(08 06 04 02 01 03 05 07)] +
//   블록 오른쪽 1~3칸에 단(tier) 라벨 열(92~82=데크, 08~02=홀드). 마커는 (단라벨 행 × 로우라벨 열) 교차 셀.
export function parsePlanGrid(wb, XLSX) {
  const ROWLBL = new Set(Array.from({ length: 11 }, (_, i) => String(i).padStart(2, '0')));
  const TIER = /^(0[2468]|1[02468]|8[02468]|9[02468])$/;
  const BAYRE = /^\((\d{1,2})\)(\d{1,2})$|^(\d{1,2})$/;
  const slots = {};                              // (bay_row_tier) → slot (시트 간 겹침은 1회만 — 표준 패턴 중복 표기)
  const bySheet = {};
  for (const sn of wb.SheetNames) {
    const pod = PLAN_POD_SHEETS[String(sn).trim().toUpperCase()];
    if (!pod) continue;
    const ws = wb.Sheets[sn];
    if (!ws || !ws['!ref']) continue;
    const rg = XLSX.utils.decode_range(ws['!ref']);
    const nr = rg.e.r + 1, nc = rg.e.c + 1;
    const val = (r, c) => {
      if (r < 0 || c < 0 || r >= nr || c >= nc) return '';
      const cell = ws[XLSX.utils.encode_cell({ r, c })];
      if (!cell || cell.v == null) return '';
      const v = cell.v;
      if (typeof v === 'number' && v === Math.floor(v)) {
        return (v >= 0 && v < 100) ? String(v).padStart(2, '0') : String(v);
      }
      return String(v).trim();
    };
    // 1) 로우라벨 런(블록 헤더) 수집
    const hdr = {};                              // r → [ [cols...], ... ]
    for (let r = 0; r < nr; r++) {
      const cols = [];
      for (let c = 0; c < nc; c++) if (ROWLBL.has(val(r, c))) cols.push(c);
      if (cols.length < 4) continue;
      const runs = []; let cur = [cols[0]];
      for (const c of cols.slice(1)) {
        if (c - cur[cur.length - 1] <= 2) cur.push(c); else { runs.push(cur); cur = [c]; }
      }
      runs.push(cur);
      const keep = runs.filter(x => x.length >= 3);
      if (keep.length) hdr[r] = keep;
    }
    const hrows = Object.keys(hdr).map(Number).sort((a, b) => a - b);
    let cnt = 0;
    for (let i = 0; i < hrows.length; i++) {
      const r = hrows[i];
      const rend = i + 1 < hrows.length ? hrows[i + 1] - 1 : Math.min(nr - 1, r + 13);
      for (const cols of hdr[r]) {
        // 2) 베이 라벨: 헤더 위 1~3행(다른 헤더행 만나면 중단) — '13' 또는 '(14)15'
        let bayOdd = null, bayEven = null;
        for (let rr = r - 1; rr >= Math.max(0, r - 3) && bayOdd == null; rr--) {
          if (hdr[rr]) break;                    // 하단 미러 로우라벨 행은 베이라벨 아님
          for (let c = Math.min(...cols) - 1; c <= Math.max(...cols) + 1; c++) {
            const m = BAYRE.exec(val(rr, c));
            if (m) {
              if (m[3] != null) { bayOdd = parseInt(m[3], 10); bayEven = bayOdd - 1; }
              else { bayEven = parseInt(m[1], 10); bayOdd = parseInt(m[2], 10); }
              break;
            }
          }
        }
        if (bayOdd == null) continue;            // 베이라벨 없는 런(하단 미러) — 블록 아님
        // 3) 단 라벨 열: 런 오른쪽 1~3칸 중 단 패턴이 2개 이상인 첫 열
        let tcol = null;
        for (let c = Math.max(...cols) + 1; c <= Math.min(nc - 1, Math.max(...cols) + 3); c++) {
          let hits = 0;
          for (let rr = r + 1; rr <= rend; rr++) if (TIER.test(val(rr, c))) hits++;
          if (hits >= 2) { tcol = c; break; }
        }
        if (tcol == null) continue;
        // 4) 마커 읽기
        for (let rr = r + 1; rr <= rend; rr++) {
          const t = val(rr, tcol);
          if (!TIER.test(t)) continue;
          for (const c of cols) {
            const cell = ws[XLSX.utils.encode_cell({ r: rr, c })];
            if (!cell || cell.v == null) continue;
            let mk = typeof cell.v === 'number' && (cell.v === 2 || cell.v === 4) ? String(cell.v) : String(cell.v).trim();
            let size = '', fe = '';
            if (mk === 'e') { size = '20'; fe = 'E'; }
            else if (mk === '2') { size = '20'; fe = 'F'; }
            else if (mk === 'E') { size = '40'; fe = 'E'; }
            else if (mk === '4') { size = '40'; fe = 'F'; }
            else continue;
            const bay = String(size === '20' ? bayOdd : bayEven);   // parseBAPLIE와 동일: 앞 0 없는 베이
            const row = val(r, c), tier = t;
            const k = `${bay}_${row}_${tier}`;
            if (!slots[k]) { slots[k] = { bay, row, tier, size, fe, pod }; cnt++; }
          }
        }
      }
    }
    bySheet[sn] = cnt;
  }
  return { slots: Object.values(slots), bySheet };
}

//  ★ MailPilot 2.64-02 — 검수사 «선사 실번호와 세관실번호를 비교해서» · «큰 글씨 실은 세관 값». 양하 등록에서 종전에는 먼저 읽은 파일의 실만 남아 견줄 값이 없었다.
//    세관 원본(Excel_YYYYMMDDhhmmss)이 있으면 그중 가장 새 것이 세관 값이고 옛 원본의 값은 버린다(세관이 고쳐 다시 보낸 것). 원본이 없으면 다른 세관 출처(CDL 등)의 가장 새 값.
//    다른 값이 있을 때만 sl·sl_orig·sl_src·sl_conflict 를 만든다(병합은 utils.mergeUploadSeal). 값이 같으면 아무 칸도 안 건드린다.
const _sealRank = (name) => (isRfListSrc(name) || !isCustomsSrc(name) ? 0 : /^Excel_\d{14}/i.test(name) ? 2 : 1);   // 2 = 세관 원본 엑셀 · 1 = 그 밖의 세관 출처
function _pairSeals(records, obs) {
  const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  const stamp = (n) => (_sealRank(n) === 2 ? n.slice(6, 20) : '');
  const out = {};
  for (const [cn, all] of Object.entries(obs)) {
    const rec = records[cn], cnN = normSeal(cn);
    const list = all.filter((o) => { const n = normSeal(o.v); return !(n.length >= 8 && cnN.startsWith(n)); });   // 실 칸에 적힌 컨번호(앞 8자 이상)는 실이 아니다(sealCheckOf 와 같은 뜻)
    const top = Math.max(0, ...list.map((o) => _sealRank(o.src)));
    if (!rec || !top) continue;
    const pick = list.filter((o) => _sealRank(o.src) === top)
      .sort((a, b) => cmp(stamp(a.src), stamp(b.src)) || a.mtime - b.mtime || cmp(a.src, b.src) || cmp(a.v, b.v)).pop();
    const others = list.filter((o) => o !== pick && !(top === 2 && _sealRank(o.src) === 2) && normSeal(o.v) !== normSeal(pick.v))
      .sort((a, b) => cmp(a.src, b.src) || cmp(a.v, b.v));
    let m = { sl: pick.v, sl_orig: pick.v, sl_src: pick.src };
    //  큰 실은 pick 이다. 다른 세관 출처(CDL 등)는 병합에 «세관 아닌 이름»으로 넣어 pick 을 못 이기게 하고, 출처 이름은 끝에 되돌려 적는다. 이어 붙은 긴 씰은 mergeUploadSeal 뜻 그대로.
    const srcOf = { [normSeal(pick.v)]: pick.src };
    for (const o of others) {
      const n = normSeal(o.v);
      if (!srcOf[n] || (_sealRank(o.src) && !_sealRank(srcOf[n]))) srcOf[n] = o.src;
      m = { ...m, ...mergeUploadSeal({ ...m, sl_src: pick.src }, { sl: o.v }, _sealRank(o.src) ? '' : o.src) };
    }
    m.sl_src = srcOf[normSeal(m.sl)] || pick.src;
    if (m.sl_conflict) m.sl_conflict = m.sl_conflict.map((h) => ({ ...h, src: srcOf[normSeal(h.sl)] || h.src }));
    if (others.length || normSeal(rec.sl) !== normSeal(pick.v)) Object.assign(rec, m);
    out[cn] = { sl: m.sl, src: m.sl_src, rank: top };
  }
  return out;
}

export async function buildAutoPayload(files, opts) {
  const vslCode = String(opts?.vslCode || '').trim().toUpperCase();
  const voy = String(opts?.voy || '').trim().toUpperCase();
  if (!vslCode || !voy) return { ok: false, error: 'vslCode/voy 필요' };
  const mode = opts?.mode === 'loading' || opts?.mode === 'discharge'
    ? opts.mode
    : (/[WS]$/.test(voy) ? 'loading' : 'discharge');

  // [1] 파일 분류·파싱 — EDI 후보 중 실번호 최다(동수면 총수 최다) 1개 채택(mergeApi와 같은 정신).
  let best = null;                 // { name, text, containers, cnCount }
  let plan = null;                 // V8.84-02: 플랜 격자 파싱 결과 { name, slots } — 슬롯 최다 1개 채택
  const records = {};              // 리스트 원시 병합(먼저 온 값 유지 + 빈칸 채움)
  const perFile = [];
  //  ★ 3.61-02 — **같은 기본이름 리스트는 컨이 반 넘게 겹치면 새 판만 쓴다**(선적 합본 merge_entry.js 와 같은 판정 — src/listRevision.js 한 벌).
  //    검수사 2026-09-26 «새로운 자료를 적용을 안하고 전자료를 이용하는이유? 금일은 TMPZ새로운걸로 적용하면 305개 맞는데 그전 자료를 이용하면 307개가 됨»
  //    — 이 경로는 리스트를 전부 합쳐, 새 판 «CDL TMPZ EAS 2030E1.xlsx»(47대)에서 빠진 컨 2대가 옛 판 «…2030E.xlsx»(50대)에서 살아남았다.
  //    옛 판은 perFile 에 «list(구판 제외)» 로 남긴다(조용히 사라지지 않게). 읽기에 실패한 파일은 판정에서 빠지고 아래에서 종전대로 다시 읽는다.
  //  ★ 3.61-03 — **양하에만 쓴다.** 선적은 종전대로(합본이 있는 배는 합본이 이미 판정하고, 합본 없는 RZOR R###W 는 리스트를 합친다).
  //    실측 RZOR R105W(2026-09-26 완료 저장): 옛 «RD-Loading List(R105W)_FIIS.xls» 에만 있던 CICU9635360 이 새 판 «…FIIS1.xls»·
  //    «R105W_CLL Data 최종.xls»(둘 다 199대)에는 없었지만 **실제로는 13:25 5호기로 선적 완료**(검수사 기록) — 실선적 200 이 맞았다.
  //    3.61-02 는 이 경로를 양하·선적 가리지 않고 태워 199 로 줄였을 것이다(완료 저장이 먼저라 피해는 없었다).
  const _listParsed = {}, _listCns = {}, _listFiles = [];
  for (const f of (mode === 'discharge' ? (files || []) : [])) {   // 3.61-03: 양하만
    const name = f.name || '';
    if (!/\.(xls|xlsx)$/i.test(name) || _kind(name) !== 'list' || f.sealOnly) continue;
    try {
      const out = await parseListExcel(await _asU8(f));
      _listParsed[name] = out;
      const cs = new Set();
      ((out && out.records) || []).forEach(r => { const c = String(r.cn || '').toUpperCase(); if (c && !c.startsWith('__BOOK_')) cs.add(c); });
      _listCns[name] = cs;
    } catch (e) {
      console.warn('[autoRegApi] 구판 판정용 리스트 읽기 실패 — 이 파일은 판정에서 빠진다:', name, e);
      continue;
    }
    _listFiles.push({ name, mtime: Number(f.mtime) || 0 });
  }
  const _revDrop = listRevisionDrops(_listFiles, n => _listCns[n]);
  //  ★ 4.49-02 — **RF CONTAINER LIST 의 실번호는 본 리스트 실에 진다.** 리스트끼리는 먼저 읽은 값이 남고 뒤 파일은 빈칸만 채우는데,
  //    RF 리스트가 먼저 읽히면 그 실(엑셀 숫자 칸이라 앞자리 0 이 빠진 000930 등)이 실번호로 남았다(실측 OBWH 2719E 리퍼 5대 ·
  //    2689E·2695E 21대씩). 검수사 2026-10-25 «RF CONTAINER LIST는 단순하게 보면 됩니다. 리퍼갯수와 컨넘버로 실번호는 본리스트에
  //    있는걸 사용합니다». 실번호(sl·sl_orig)만 본 리스트 값으로 바꾸고 sl_src 에 그 파일을 적는다 — 무게·규격 등 나머지는 종전대로
  //    (파일 순서를 바꾸면 RF 리스트 무게가 빠진다 — 2719E 18대 실측). 앱 올리기 병합(utils.mergeUploadSeal)과 같은 규칙.
  const _slFromRf = new Set();
  const _sealObs = {}, _sealFiles = [], _sealEmpty = [];   // 2.64-02: 양하 — 컨마다 파일별 실(RF 리스트 제외) · 읽은 파일 · 한 대도 못 읽은 파일
  const _pairOn = mode === 'discharge' && !(opts && opts.noSealPair);
  const _noteSeal = (cn, r, f) => {
    const v = String(r.sl == null ? '' : r.sl).trim(), n = normSeal(v);
    if (!_pairOn || !n || n === '0000') return;
    if (/^\d+$/.test(n) && Number(n) === Number(r.wt)) return;   // 그 줄의 무게가 실로 읽힌 것(실 칸 없는 냉동 목록)
    (_sealObs[cn] = _sealObs[cn] || []).push({ v, src: f.name || '', mtime: Number(f.mtime) || 0 });
  };
  const _noteFile = (name, rs) => { (rs.some((r) => r && r.cn) ? _sealFiles : _sealEmpty).push(name); };
  for (const f of files || []) {
    const name = f.name || '';
    try {
      if (/\.(xls|xlsx)$/i.test(name)) {
        const xk = _kind(name);
        if (f.sealOnly) {   // 2.64-02: 실 견줌용 선사 양하 리스트 — 컨·다른 칸은 더하지 않고 실만 견준다
          if (!_pairOn || xk !== 'list') continue;
          const rs = ((await parseListExcel(await _asU8(f))) || {}).records || [];
          _noteFile(name, rs);
          for (const r of rs) if (r.cn) _noteSeal(String(r.cn).toUpperCase(), r, f);
          perFile.push({ name, kind: 'sealRef', count: rs.length });
          continue;
        }
        if (xk === 'merged') {
          // V8.32-01: 합본(MERGED 시트, 'Cntr No' 헤더) 전용 파싱 — parseListExcel은 이 형식을 못 읽음(0건).
          const XLSX = await loadSheetJS();
          const wb = XLSX.read(await _asU8(f), { type: 'array' });
          const ws = wb.Sheets['MERGED'] || wb.Sheets[wb.SheetNames[0]];
          let mc = 0;
          (XLSX.utils.sheet_to_json(ws) || []).forEach(row => {
            const cn = String(row['Cntr No'] || '').replace(/\s/g, '').toUpperCase();
            if (!/^[A-Z]{4}\d{7}$/.test(cn)) return;
            mc++;
            const rec = { cn, _source: name };
            if (row['Seal'] != null && row['Seal'] !== '') rec.sl = String(row['Seal']).trim();
            if (row['EmptySeal'] != null && row['EmptySeal'] !== '') rec.eseal = String(row['EmptySeal']).trim();
            const w = parseInt(row['Weight'], 10);
            if (w > 0 && w <= CONTAINER_WT_MAX_KG) rec.wt = w;   // 4.08-02: 컨 하나 40톤 초과(B/L 합계)는 무게 없음 — 들어오는 자리에서 거른다
            // V9.20-02: 합본에 있는 ISO/F/E/Line/POL/POD도 옮긴다 — 안 옮겨서 26353W 256대가
            //   전부 'F/E 미정 + 기타 ISO'로 등록되던 사건(2026-07-28 실측). 합본이 유일 리스트인 항차 보호.
            const feRaw = String(row['F/E'] || '').trim().toUpperCase();
            if (feRaw === 'F' || feRaw === 'E') rec.fe = feRaw;
            const isoRaw = String(row['ISO'] || '').trim().toUpperCase();
            if (isoRaw) rec.iso = isoRaw;
            const tmpRaw = String(row['Temp'] == null ? '' : row['Temp']).trim();
            if (tmpRaw !== '') { rec.tmp = tmpRaw; rec.rf = true; }   // 1.99-01: 합본 Temp 왕복
            if (row['Line'] != null && row['Line'] !== '') rec.op = String(row['Line']).trim().toUpperCase();
            if (row['POL'] != null && row['POL'] !== '') rec.pol = String(row['POL']).trim().toUpperCase();
            if (row['POD'] != null && row['POD'] !== '') rec.pod = String(row['POD']).trim().toUpperCase();
            const _pv = String(row['PrevCn'] || '').toUpperCase().split(/[,\s>]+/).filter((c) => /^[A-Z]{4}\d{7}$/.test(c) && c !== cn);   // 5.38-01: 합본이 찾은 선사 컨번호 변경(사슬의 옛 번호들)
            if (_pv.length) rec.prevCn = _pv.join(',');
            // 엠티인데 Seal만 있는 합본(엠티실을 Seal 열에 실는 수집기 포맷) → eseal로도 복사
            if (rec.fe === 'E' && rec.sl && !rec.eseal) rec.eseal = rec.sl;
            if (!records[cn]) { records[cn] = rec; return; }
            const prev = records[cn];
            for (const [k, v] of Object.entries(rec)) {
              if (prev[k] === '' || prev[k] == null) prev[k] = v;
            }
          });
          perFile.push({ name, kind: 'merged', count: mc });
          continue;
        }
        // V8.84-02: 플랜 대상 선박(TMPZ)이면 격자 플랜 워크북인지 먼저 확인 — 시트명이 목적항(PLAN_POD_SHEETS)이고
        //   격자 슬롯이 잡히면 플랜으로 처리(리스트 파싱 대상 아님). 아니면 기존 리스트 흐름으로.
        if (PLAN_VIRTUAL_SHIPS.has(vslCode)) {
          try {
            const XLSX = await loadSheetJS();
            const wb = XLSX.read(await _asU8(f), { type: 'array' });
            if (wb.SheetNames.some(sn => PLAN_POD_SHEETS[String(sn).trim().toUpperCase()])) {
              const pg = parsePlanGrid(wb, XLSX);
              if (pg.slots.length) {
                perFile.push({ name, kind: 'plan', count: pg.slots.length });
                if (!plan || pg.slots.length > plan.slots.length) plan = { name, slots: pg.slots };
                continue;
              }
            }
          } catch (e) {
            // V9.57(G9): 플랜 판별 실패는 리스트 흐름으로 계속하되 로그는 남긴다 — 조용한 실패 금지.
            console.warn('[autoRegApi] 플랜 격자 판별 실패 — 리스트로 처리:', name, e);
          }
        }
        if (xk !== 'list') { perFile.push({ name, kind: 'skip' }); continue; }
        if (_revDrop.has(name)) { _sealFiles.push(name); perFile.push({ name, kind: 'list(구판 제외)', count: 0 }); continue; }   // 3.61-02
        const out = (name in _listParsed) ? _listParsed[name] : await parseListExcel(await _asU8(f));
        const recs = (out && out.records) || [];
        const _isRfList = isRfListSrc(name);   // 4.49-02
        const _fop = opFromListFileName(name);   // 3.60-21 감사 M-1: 자동등록 경로에도 파일명 선사 규칙(빈 op 에만, 표시 _opFromFile)
        if (_pairOn && !_isRfList) _noteFile(name, recs);
        recs.forEach(r => {
          if (!r.cn) return;
          const cn = r.cn.toUpperCase();
          if (!_isRfList) _noteSeal(cn, r, f);
          if (_fop && !(r.op && String(r.op).trim())) { r.op = _fop; r._opFromFile = true; }
          if (!records[cn]) { records[cn] = { ...r, cn, _source: name }; if (_isRfList) _slFromRf.add(cn); return; }   // 감사(중-1): 실이 빈칸이어도 — 본 리스트 실이 오면 그 출처(sl_src)를 적는다
          const prev = records[cn];
          if (!_isRfList && _slFromRf.has(cn) && r.sl != null && String(r.sl).trim() !== '') {   // 4.49-02: RF 리스트 실 → 본 리스트 실
            prev.sl = r.sl; prev.sl_orig = (r.sl_orig != null && r.sl_orig !== '') ? r.sl_orig : r.sl; prev.sl_src = name; _slFromRf.delete(cn);
          }
          for (const [k, v] of Object.entries(r)) {
            if (v === '' || v == null) continue;
            if (k === 'op' && prev._opFromFile && !r._opFromFile) { prev.op = v; prev._opFromFile = false; continue; }   // 실제 선사 칸(세관 선사부호)이 파일명 선사를 이긴다
            if (k === '_opFromFile') continue;   // 표식은 op 와 같이만 움직인다(감사 N-6)
            if (prev[k] === '' || prev[k] == null) prev[k] = v;   // 빈칸만 채움
          }
        });
        perFile.push({ name, kind: 'list', count: recs.length });
      } else {
        const text = await _asText(f);
        const kind = _kind(name, text.slice(0, 12));
        if (kind !== 'edi' && kind !== 'asc' && kind !== 'ifcsum') { perFile.push({ name, kind: 'skip' }); continue; }
        // V9.57(G4): IFCSUM도 parseBAPLIE로 — 숫자형 라우팅 내장(00:IFCSUM→parseNumericIFCSUM,
        //   00:BAPLIE→parseNumericBAPLIE). ISO_MAP 정규화·B/L split 병합이 정식 파서에서 처리된다.
        const r = kind === 'asc' ? parseAscFile(text) : parseBAPLIE(text);
        const isVirtual = kind === 'ifcsum' || !!(r && r._virtualEdi);   // 가상 EDI(리스트 겸용) 표식 유지
        const cs = (r && r.containers) || [];
        //  5.84-01 — 실번호 대수에 가상번호(virtualPassOf)는 안 센다. 세면 실번호 EDI 뒤에 풀만 든 자료가 왔을 때 가상 BAPLIE 가 «실번호 최다»로 되돌아왔다.
        const virt = virtualPassOf(cs.map(c => c.cn));
        const cnCount = cs.filter(c => c.cn && c.cn.length === 11 && !virt(c.cn)).length;
        // V8.35-01: 동률이면 규격(iso) 보유 수가 많은 쪽 우선 — ASC(규격 일부 누락)가 알파벳순으로
        //   BAPLIE를 밀어내 카고플랜 규격 180대 누락(PCSZ 2619E 사건, 사용자 발견 2026-07-03).
        const isoCount = cs.filter(c => c.cn && c.iso).length;
        // ★ 2.08-16: **그 모드의 평택분이 있는 파일이 1순위다** (DJCT 0222E·XTPG 537E 실측 2026-08-23).
        //   양하 = POD 평택 · 선적 = POL 평택. 이 게이트가 없으면 같은 폴더에 남은 «타항 출항본»이
        //   실번호가 더 많다는 이유만으로 대표 EDI 로 당선되고, 수집기 방향필터(_edi_dir_filter)가
        //   그것을 전량 걸러 «⤫ EDI 업로드 생략»으로 **조용히** 끝난다(autoreg.py:1052).
        //   실측 — DJCT 0223W 폴더에 남은 인천 출항본 `DJCT0223WINC(FINAL69).ASC`(509대·평택 POL 0)가
        //   진짜 선적본 `REVISED)DJCT-0223W LOAD EDI FILE.EDI`(501대·평택 POL 197)를 509>501 로 이겨
        //   08-23 00:55 부터 매 사이클 선적 등록이 0 이었다. 검수사가 손으로 올려야 했다.
        //   ⚠ 구 helper(V8.84-05)에는 이 키가 있었다(`__PT`) — 1.8-06 helper 재생성 때 유실된 것을 복원한다.
        //     autoreg.py:1050 주석 «대표 EDI 선택 자체는 helper 가 '해당 모드 평택분'으로 교정(두 겹 안전)»이 그 근거다.
        //   게이트는 **있다/없다** 로만 건다 — 수를 1순위로 두면 PRE 가 FINAL 을 이기는 새 사고가 난다.
        const ptkCount = cs.filter(c => c.cn && (mode === 'discharge'
          ? isPyeongtaekPort(c.pod)
          : (c._inList || isPyeongtaekPort(c.pol)))).length;
        //  ★ 3.13(MailPilot 2.25 helper) — **다 같으면 나중에 받은 것(수신 시각 mtime)이 이긴다.**
        //    검수사 실측 2026-09-06 00:3x DJCT 0224W 선적 — 수정본이 넷(17:21 PRE1 REVISED.ASC · 20:32 FILE-1.EDI · 20:54 PRE2 REVISED.ASC ·
        //    21:12 FILE-3.EDI)인데 실번호·규격·총수가 전부 476 으로 같아 **먼저 온 순서**(ASC)가 남았고, 21:12 최신 EDI 가 등록되지 않았다.
        //    앱 베이플랜이 옛 계획(20:54)을 그려 «자리 버그»로 보였다(검수사 «자료는 수집하고 등록은 수정본으로 안한듯»).
        //    수집기는 v1.0-17 부터 mtime 을 helper 에 넘기고 있었는데(«나중에 받은 것 = 실적재도 · 선택 규칙의 마지막 근거») 여기서 안 쓰고 있었다.
        //    같은 종류(EDI끼리·ASC끼리)는 수집기 _newest_per_edi_kind 가 이미 최신만 남긴다 — 이 줄은 **이종(EDI↔ASC) 동률**에서만 작동한다.
        const mtime = Number(f.mtime) || 0;
        perFile.push({ name, kind, count: cs.length, cnCount, isoCount, ptkCount, mtime });
        const _noSpec = kind === 'asc' ? ascNoSpecNote(cs) : '';
        if (_noSpec) perFile.push({ name: `${_noSpec} (${name})`, kind: 'noSpec', count: cs.filter((c) => !c.iso).length });
        //  5.84-01 — 자리가 하나도 없는 파일(COPRAR)이 가상번호를 뺀 셈 «때문에만» 자리 있는 파일을 이기지 않는다(옛 셈 = 가상번호까지 센 것).
        const rawCount = cs.filter(c => c.cn && c.cn.length === 11).length;
        const hasPos = cs.some(c => Number(c.bay) > 0);
        const _has = ptkCount > 0, _bestHas = (best?.ptkCount || 0) > 0;
        const _beats = (n, o) => (n > o
          || (n === o && isoCount > (best.isoCount || 0))
          || (n === o && isoCount === (best.isoCount || 0) && cs.length > best.containers.length)
          || (n === o && isoCount === (best.isoCount || 0) && cs.length === best.containers.length && mtime > (best.mtime || 0)));
        let _win = !best || (_has !== _bestHas ? _has : _beats(cnCount, best.cnCount));
        if (best && _has === _bestHas && hasPos !== best.hasPos) {
          const _old = _beats(rawCount, best.rawCount);
          if (_win && !hasPos && !_old) _win = false;
          else if (!_win && hasPos && _old) _win = true;
        }
        if (_win) {
          best = { name, text, containers: cs, cnCount, rawCount, hasPos, isoCount, ptkCount, virtual: isVirtual, mtime };
        }
      }
    } catch (e) { perFile.push({ name, error: String(e && e.message || e) }); if (/\.(xls|xlsx)$/i.test(name)) _sealEmpty.push(name); }
  }

  // [2] ediContainers — VoyagePage 재처리와 동일 분류.
  let ediContainers = {};   // 5.38-01: 아래 컨번호 변경이 새 지도로 바꾼다
  if (best) {
    best.containers.forEach(c => {
      // V9.57(G6): 선적 평택 판정에 _inList(리스트 등록=평택) 반영 — 화면(BayPlan·카고플랜) 규칙과 통일.
      //   TODO: utils.isPtk(c, mode)가 export되면(팀F 추가 중) 이 인라인을 임포트로 교체.
      const podPtk = isPyeongtaekPort(c.pod);
      const polPtk = c._inList || isPyeongtaekPort(c.pol);
      const containerMode = mode === 'discharge' ? (podPtk ? 'discharge' : 'transit') : (polPtk ? 'loading' : 'transit');
      const key = c.cn && c.cn.length === 11 ? c.cn : `__SLOT_${c.bay}_${c.row}_${c.tier}`;
      //  ★ 3.47 — **EDI 가 말한 규격을 제 칸에 따로 남긴다.**
      //    감사 지적 2026-09-14 — 화면마다 병합 규칙이 달라(SearchPanel 은 EDI 보호, App·수석보드는
      //    평면 병합) `c.iso` 가 어느 자료의 값인지 화면이 알 수 없었다. 그래서 «EDI» 단추에
      //    EDI 가 아닌 값이 뜰 수 있었다. 셋을 나란히 보여 주려면 셋 다 제 칸이 있어야 한다.
      //    ⛔ 없으면 «없음»이다 — 지어내지 않는다(3.46 이하 EDI 는 이 칸이 없어 EDI 자리가 빈다).
      ediContainers[key] = { ...c, iso_edi: String(c.iso || '').toUpperCase().trim(), _slotKey: key, _mode: containerMode };
    });
  }

  //  ★ 5.38-01 — 선사 컨번호 변경. 합본(LOADLIST)이 새 번호 행에 PrevCn(옛 번호)을 달았으면 EDI 의 옛 번호 칸을 새 번호로 잇는다(prevCn 을 남김).
  //    옛 번호 리스트 행은 등록 재료에서 뺀다(새 번호가 그 컨이다). 보관소에 이미 있는 옛 행은 수집기 잔재 정리가 다룬다(완료 기록 있는 컨은 안 지운다).
  //    실측 OBWH 2810W — EDI DYSU0061696 · 2차 리스트 DSYU0061696. 조용히 바꾸지 않는다(perFile·콘솔).
  const _cnChg = cnChangeOf(records);
  if (Object.keys(_cnChg).length) {
    const _before = new Set(Object.keys(ediContainers));
    ediContainers = applyCnChange(ediContainers, _cnChg);
    const _done = Object.entries(_cnChg).filter(([o, n]) => _before.has(o) && ediContainers[n]);
    for (const [o] of Object.entries(_cnChg)) if (records[o]) delete records[o];
    if (_done.length) {
      perFile.push({ name: `컨번호 변경(${_done.map(([o, n]) => `${o}→${n}`).join(', ')})`, kind: 'cnChange', count: _done.length });
      console.warn(`[autoRegApi] ${mode} 선사 컨번호 변경 ${_done.length}대 — EDI 옛 번호 칸을 새 번호로 이음:`, _done.map(([o, n]) => `${o}→${n}`));
    }
  }

  // V8.33-01: 가상 EDI(IFCSUM)는 실번호·무게를 담고 있으므로 리스트(records)도 함께 생성 — 앱 매칭용.
  //   (리스트가 없으면 매칭 0으로 보이는 문제, 사용자 지적 2026-07-03.)
  if (best && best.virtual) {
    best.containers.forEach(c => {
      if (!c.cn || c.cn.length !== 11) return;
      const cn = c.cn.toUpperCase();
      const rec = { cn, _source: best.name };
      if (c.sl) rec.sl = c.sl;
      if (c.eseal) rec.eseal = c.eseal;   // V9.57(G4): 정식 IFCSUM 파서는 엠티실을 eseal로 분리해 담는다
      if (c.wt) rec.wt = c.wt;
      if (!records[cn]) { records[cn] = rec; return; }
      const prev = records[cn];
      for (const [k, v] of Object.entries(rec)) {
        if (prev[k] === '' || prev[k] == null) prev[k] = v;
      }
    });
  }

  // TallyOne 1.11: **반대 방향 리스트 배제** — 합산 오류의 유입 차단점.
  //   항차번호가 방향까지 같은 배(N_N 타입)는 메일함 폴더가 하나라 양하·선적 리스트가 같이 들어온다.
  //   그대로 두면 두 리스트가 이 mode 의 records 로 합산된다(SWSP 2606N: 371+407=778, 2026-08-06 실측).
  //   레코드 자신의 POL/POD 로 **반대 방향이라고 확정된 것만** 뺀다 — 근거 없는 레코드는 유지한다.
  //   조용히 버리지 않는다: 뺀 건수는 counts.recordsDropped·perFile 로 드러내고 콘솔에도 남긴다.
  const droppedCns = [];
  for (const cn of Object.keys(records)) {
    if (isOppositeDirRecord(records[cn], mode)) { droppedCns.push(cn); delete records[cn]; }
  }
  if (droppedCns.length) {
    perFile.push({ name: `반대 방향 리스트 제외(${mode === 'discharge' ? '선적분' : '양하분'})`, kind: 'dropped', count: droppedCns.length });
    console.warn(`[autoRegApi] ${mode} 등록에서 반대 방향 레코드 ${droppedCns.length}대 제외 — 같은 폴더에 양하·선적 리스트가 함께 있다:`, droppedCns.slice(0, 10));
  }

  //  ★ 3.66-04 — **리스트 번호 오타 짝은 오타 쪽을 뺀다**(utils.listTypoTwins 한 벌 — 같은 실번호를 딱 둘이 갖고, 한쪽만 검산이 틀리고,
  //    번호가 두 글자 이내로 다를 때만). 실측 RZOR R106W — CLL 2차·3차의 WKIU5243987 이 최종의 WIKU5243987 과 같이 남아
  //    «실번호 중복»·잔여 1대(검수사 2026-09-28 «오타 구별건까지 정리»). 판을 합치는 선적 경로(3.61-03)에서 생기는 일이라 여기서 거른다.
  //    완료 기록 보호는 수집기(autoreg.py 잔재 정리 — 완료 컨은 안 지운다)가 한다. 조용히 빼지 않는다(perFile·콘솔).
  const _typo = listTypoTwins(records, best ? new Set(Object.keys(ediContainers)) : null);   // 실 EDI(또는 가상 IFCSUM)가 그 번호를 담고 있으면 빼지 않는다 — 감사 지적
  for (const t of _typo) delete records[t.typo];
  if (_typo.length) {
    perFile.push({ name: `번호 오타 제외(${_typo.map((t) => `${t.typo}→${t.real}`).join(', ')})`, kind: 'dropped', count: _typo.length });
    console.warn(`[autoRegApi] ${mode} 리스트 번호 오타 ${_typo.length}대 제외(같은 실번호·검산 틀린 쪽):`, _typo.map((t) => `${t.typo}→${t.real}`));
  }

  //  ★ 5.39 — 터미널 자료로 EDI 고침(§5.3-C · utils.termEdiFix 한 벌). 수집기가 터미널 선적 계획(카토스 catosPlan.load · 동방 termPlan.load)을 opts.planLoad 로 넘기면
  //    리스트·EDI 가 어긋난 칸(번호 변경·검산 틀림)만 터미널 번호·자리로 다시 만든다. EDI 전체는 덮지 않는다. 고친 칸은 planCn(원래 EDI 번호)·termFix.
  //    검수사 2026-12-05 09:49 «다음부터 이런일이 발생되면 두터미널 자료로 EDI를 다시 생성합니다.» — 실 EDI 일 때만(가상 EDI 는 리스트가 곧 EDI).
  let termFixes = [], termMoved = 0, termClash = [], cancelSusp = {};
  if (best && !best.virtual && opts && opts.planLoad && typeof opts.planLoad === 'object') {
    const _keepTF = {}; for (const c of ((opts && opts.keepCns) || [])) _keepTF[String(c).replace(/[\s-]/g, '').toUpperCase()] = 1;
    //  완료 기록을 못 읽었으면(ckKeepUnknown) 캔슬 의심으로 빼지 않는다 — 모든 칸을 «완료 있음»으로 넘긴다.
    const _tf = termEdiFix(ediContainers, { plan: opts.planLoad, records, mode, completed: opts.ckKeepUnknown ? Object.fromEntries(Object.keys(ediContainers).map((k) => [k, 1])) : _keepTF });
    ediContainers = _tf.map; termFixes = _tf.fixes; termMoved = _tf.moved || 0; termClash = _tf.clash || [];
    //  5.39-01 — 캔슬 의심(계획·리스트에 없는 옛 EDI 번호)은 대수에서 빼고 payload.cancelSusp 로(수집기가 voyages/{키}/{모드}/cancelSusp 에 적는다). 완료 기록을 못 읽었으면 빼지 않는다.
    cancelSusp = opts.ckKeepUnknown ? {} : cancelSuspRecord(_tf.cancelSusp || []);
    if (Object.keys(cancelSusp).length) {
      perFile.push({ name: `계획·리스트에 없음(캔슬 의심 — ${Object.keys(cancelSusp).join(', ')})`, kind: 'cancelSusp', count: Object.keys(cancelSusp).length });
      console.warn(`[autoRegApi] ${mode} 계획·리스트에 없는 EDI 번호 ${Object.keys(cancelSusp).length}대 — 대수에서 뺌(캔슬 의심):`, Object.keys(cancelSusp));
    }
    if (termFixes.length) {
      perFile.push({ name: `터미널 자료로 EDI 고침(${termFixes.map((f) => `${f.from}→${f.to}${f.moved ? '·자리' : ''}`).join(', ')}) · 터미널 자리로 ${termMoved}칸${termClash.length ? ` · 겹침 ${termClash.length}칸` : ''}`, kind: 'termFix', count: termFixes.length });
      console.warn(`[autoRegApi] ${mode} 터미널 자료로 EDI 고침 ${termFixes.length}대:`, termFixes.map((f) => `${f.from}→${f.to}(${f.why}${f.moved ? '·자리' : ''})`));
    }
  }

  //  ★ 5.39 — 검산 틀린 번호는 세는 컨으로 받지 않는다(§5.3-B · utils.ckGate 한 벌). 번호 변경 잇기(위 applyCnChange)·오타 짝 뒤에 돈다 —
  //    새 판 리스트가 바른 번호를 보내 EDI 옛 칸을 이어받았으면 틀린 번호는 이미 없다(OBWH 2810W 2차 판 뒤 0대).
  //    빼지 않는 것 — 완료 기록이 있는 번호(opts.keepCns — 수집기가 completed 를 읽어 넘긴다). 완료 기록을 못 읽었으면(opts.ckKeepUnknown) 빼지 않고 알리기만 한다.
  //    뺀 번호는 payload.ckBad { 번호: { src, file, at } } — 수집기가 voyages/{키}/{모드}/ckBad 에 적고 폰으로 알린다(조용히 빼지 않는다 — perFile·콘솔).
  const _ckKeep = new Set(((opts && opts.keepCns) || []).map((c) => String(c).replace(/[\s-]/g, '').toUpperCase()));
  //    EDI 는 이 모드 평택분(_mode === mode)만 본다 — 통과화물 칸은 대수에 안 들고 그림(빈 칸 찾기)에 필요하다.
  const _ckKeepE = new Set(_ckKeep); for (const [k, c] of Object.entries(ediContainers)) if (!c || c._mode !== mode) _ckKeepE.add(k);
  let _ckE = [], _ckR = [];
  const _ckFile = {}; for (const k of ckBadCns(records, _ckKeep)) _ckFile[k] = (records[k] && records[k]._source) || '';
  if (opts && opts.ckKeepUnknown) {
    _ckE = ckBadCns(ediContainers, _ckKeepE); _ckR = ckBadCns(records, _ckKeep);
  } else {
    const _ge = ckGate(ediContainers, _ckKeepE); ediContainers = _ge.map; _ckE = _ge.dropped;
    const _gr = ckGate(records, _ckKeep); _ckR = _gr.dropped;
    for (const k of _ckR) delete records[k];
  }
  const ckBad = ckBadRecord(_ckE, _ckR, { ediFile: best ? best.name : '', listFile: _ckFile, at: Date.now() });
  if (Object.keys(ckBad).length) {
    perFile.push({ name: `검산 틀림(${Object.keys(ckBad).join(', ')})${opts && opts.ckKeepUnknown ? ' — 완료 기록을 못 읽어 빼지 않음' : ''}`, kind: 'ckBad', count: Object.keys(ckBad).length });
    console.warn(`[autoRegApi] ${mode} 검산 틀린 번호 ${Object.keys(ckBad).length}대 — 세는 컨에서 ${opts && opts.ckKeepUnknown ? '빼지 못함(완료 기록 모름)' : '뺌'}:`, Object.keys(ckBad));
  }

  //  2.64-02: 양하만. sealAux 는 수집기가 앱에 이미 있는 값과 맞댈 때 쓰는 보조 값(DB 에 올리지 않는다) — 세관 출처 판정은 여기서 정해 넘긴다.
  let sealAux = null, sealTrunc = null;
  if (_pairOn) {
    const cns = _pairSeals(records, _sealObs);
    const rank = {};
    for (const n of [..._sealFiles, ...((opts && opts.knownSrcs) || [])]) { const r = _sealRank(String(n)); if (r) rank[n] = r; }
    sealAux = { files: _sealFiles, rank, cns, empty: _sealEmpty };
    sealTrunc = [];
    for (const [cn, rec] of Object.entries(records)) {
      const k = sealCheckOf(rec, ediContainers[cn] && ediContainers[cn].sl);
      if (k.trunc) sealTrunc.push({ cn, from: k.from, to: k.truncLong });
    }
  }

  // 가상 선적 EDI(RZOR·OBWH) — 선적인데 진짜 EDI가 없으면(best 없음) 리스트를 선적 ediContainers로 승격한다.
  //   POL 평택으로 채워 대시보드 선적 카운트(_ptkCountOfSection·POL평택)에 잡히게. _virtualFromList로 '가상/리스트' 배지.
  //   RZOR는 선적 EDI가 안 와 이 가상이 최종. OBWH는 나중에 실 EDI가 오면 best로 잡혀 ediContainers를 덮어씀(자동 마무리).
  if (mode === 'loading' && !best && VIRTUAL_LOAD_SHIPS.has(vslCode) && Object.keys(records).length) {
    for (const cn of Object.keys(records)) {
      ediContainers[cn] = { ...records[cn], cn, pol: 'KRPTK', _slotKey: cn, _mode: 'loading', _virtualEdi: true, _virtualFromList: true };
    }
  }

  // V8.84-02: 플랜 가상 선적 EDI(TMPZ) — 선적인데 진짜 EDI가 없으면 플랜 격자 슬롯을 '자리만' 등록한다.
  //   컨번호 미배정(__SLOT_ 키) — 임의 배정 금지(사용자 확정 2026-07-11). 컨번호는 NOLIST 리스트(records)가 담당.
  //   나중에 실 EDI가 오면 best로 잡혀 이 블록은 건너뛰어 자동 대체된다.
  if (mode === 'loading' && !best && plan && plan.slots.length) {
    for (const s of plan.slots) {
      const key = `__SLOT_${s.bay}_${s.row}_${s.tier}`;
      ediContainers[key] = {
        bay: s.bay, row: s.row, tier: s.tier,
        iso: s.size === '20' ? '22G1' : '45G1', fe: s.fe,
        pol: 'KRPTK', pod: s.pod,
        _slotKey: key, _mode: 'loading', _virtualEdi: true, _virtualFromPlan: true, _source: plan.name,
      };
    }
  }

  // [3] 항차 info — HomePage 수동 생성(handleCreate)과 같은 스키마 + 자동 표시.
  const info = {
    vsl: vslCode, voy, mode,
    createdAt: Date.now(),
    createdBy: '자동등록(수집기)',
    autoRegistered: true,
    autoStatus: opts?.phase === 'confirm' ? 'confirmed' : 'collecting',
  };
  if (mode === 'discharge') info.voy_d = voy; else info.voy_l = voy;

  const counts = {
    edi: Object.keys(ediContainers).length,
    ediWithCn: Object.keys(ediContainers).filter(k => !k.startsWith('__SLOT')).length,
    ptk: Object.values(ediContainers).filter(c => c._mode === mode).length,
    records: Object.keys(records).length,
    recordsDropped: droppedCns.length,   // TallyOne 1.11: 반대 방향이라 뺀 리스트 레코드 수
  };
  return {
    ok: !!best || counts.records > 0 || counts.edi > 0,   // V8.84-02: 플랜만 있어도(리스트 아직) 등록 성공
    // TallyOne 1.13: 자료 갱신 시각 — 수집기가 이 payload를 그대로 쓰므로 자동등록분도 시각이 남는다.
    //   (앱 업로드 경로는 firebase.js `_touchDataAt` 이 담당. 수집기가 이 필드를 안 쓰면
    //    홈 카드는 raw/edi.uploadedAt 으로 폴백하므로 최소한 EDI 시각은 보인다.)
    dataAt: Date.now(),
    key: `${vslCode}_${voy}`, mode, info, ediContainers, records, counts, perFile,
    termFixes, termMoved, termClash, cancelSusp,   // 5.39 · 5.39-01 캔슬 의심 (13:28 터미널 자리로 다시 앉힌 칸 수 · 겹친 칸)
    // 5.39: 터미널 자료로 고친 EDI 칸 [{ from, to, why, moved }]
    ...(sealAux ? { sealAux, sealTrunc } : {}),   // MailPilot 2.64-02
    ckBad,   // 5.39: 검산 틀린 번호 — 항상 싣는다(빈 {} 이면 수집기가 옛 표시를 지운다)
    ediRaw: best ? { text: best.text, fileName: best.name, parserVersion: APP_VERSION } : null,
  };
}

if (typeof window !== 'undefined') { window.GMautoPayload = buildAutoPayload; }
