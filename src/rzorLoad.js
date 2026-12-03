// 5.37: RZOR(RIZHAO ORIENT) 선적 입력 — 수석이 쓰던 엑셀 «LOAD.xlsm»(Load·Llist·Lseq)과 «L_SP.xlsx»(STOWAGE PLAN)를 검수앱으로 옮긴 판정 한 벌.
//   검수사 2026-12-03 20:47 «이걸 앱으로 만들수 있나요?» · 20:51 «지금 수석들이 사용하는것입니다» · «그걸 이용하여 우리 검수앱에 흡수하는 방안을 검토바랍니다» ·
//   «새로운 앱을 만드는게 아닙니다». 무게 규칙은 그린마린 표인수이사 2026-12-03 13:22 «gross w/t 무시 plan w/t만 사용 · 샤시 비사용시 20' 2000kg, 40' 4000kg 빼서
//   stowage plan에 기재» · 13:45 «Wgt_id 1인경우 -2000, -4000 확인 바랍니다».
//   · 선사 LOADING LIST(LLIST.xls · 메일 «RD-Loading List(R133W)_FIIS.xls») 를 읽어 컨마다 PLAN W/T 를 잡는다(parseRzorLoadingList).
//   · 입력 한 줄 = 엑셀 Lseq 한 줄 — 순번·자리(«C0103» = 덱 + 칸 두 자리 + 줄 두 자리)·컨번호·규격(«40'H»)·F/E·샤시 코드(1·2 = 20' 둘 한 샤시, 3 = 20', 4 = 40', 5 = 45')·Wgt_id(0 온샤시 · 1 그라운드).
//   · 막는 것도 엑셀 매크로와 같다 — 이미 넣은 번호(«입력한 번호입니다») · 같은 자리(«중복되는 셀입니다») · 한 샤시에 20' 둘이 아닌 짝(«샤시 초과 물량 입니다»).
//   · 입력 줄로 검수사 STOWAGE PLAN 과 같은 모양(rzorPlan.parseCheckerPlanWorkbook 출력 · _fmt 'checker')을 만든다 — 화면 그림·출력·엑셀 내보내기는 있던 것을 그대로 쓴다.
//   실측(관문 4) — R133W 엑셀 Lseq 193줄을 이 규칙에 다시 넣어 순번·자리·규격·F/E·샤시 코드·무게(Llist Sp_wgt) 193/193 같음. 샤시표 D [4,55] · C [6,64] · U [15,0].

import { isoFeet, isReeferIso } from './utils.js';   // 크기·리퍼 판정 한 벌(자체 정규식 금지)

export const RZOR_DECKS = ['C', 'D', 'U'];
export const RZOR_POS_N = 26;      // 칸(위치) 1~26 — 1 이 선수(검수사 양식)
export const RZOR_LINE_N = 8;      // 줄 1~8
const DECK_TIER = { U: '84', C: '86', D: '88' };
const TYP_ISO = { H: 'HC', R: 'RH', D: 'GP', G: 'GP', L: 'GP', F: 'FR' };   // rzorPlan CHK_TYP_ISO 와 같은 값

/** 샤시를 안 쓰면(그라운드) 빼는 무게 — 20' 2000 · 40'·45' 4000 (표인수이사 2026-12-03 13:22) */
export function rzorChassisKg(sz) { return String(sz) === '20' ? 2000 : 4000; }

/** «40'H» · «20'D» · «45G1» · «22G1» → { sz:'20'|'40'|'45', k:'H'|'R'|'D'|'F'|'L', txt:«40'H» } */
export function rzorSzTpOf(sztp, iso) {
  const t = String(sztp || '').toUpperCase().replace(/\s/g, '');
  const m = t.match(/^(20|40|45|48)'?([A-Z])?/);
  if (m) { const sz = m[1] === '48' ? '45' : m[1]; const k = m[2] || (sz === '20' ? 'D' : 'H'); return { sz, k, txt: `${m[1]}'${k}` }; }
  const i = String(iso || '').toUpperCase().replace(/\s/g, '');
  if (i) {
    const f = String(isoFeet(i));
    const sz = f === '20' ? '20' : f === '45' ? '45' : f === '40' ? '40' : '';
    if (sz) {
      const k = isReeferIso(i) ? 'R' : (/^\d{2}P/.test(i) || /FR$/.test(i)) ? 'F' : (/^\d5/.test(i) || /^L5/.test(i) || /HC$/.test(i)) ? 'H' : 'D';
      return { sz, k, txt: `${sz}'${k}` };
    }
  }
  return { sz: '', k: '', txt: '' };
}

/** 자리 코드 — 엑셀 Lseq «Pos» 꼴(덱 + 칸 두 자리 + 줄 두 자리). C·3칸·1줄 = «C0301» */
export function rzorPosCode(deck, pos, line) {
  return `${String(deck || '').toUpperCase()}${String(pos).padStart(2, '0')}${String(line).padStart(2, '0')}`;
}
/** «C0103» → { deck:'C', pos:1, line:3 } — 꼴이 아니면 null */
export function rzorParsePos(code) {
  const m = String(code || '').toUpperCase().match(/^([CDU])(\d{2})(\d{2})$/);
  if (!m) return null;
  const pos = Number(m[2]), line = Number(m[3]);
  if (pos < 1 || pos > RZOR_POS_N || line < 1 || line > RZOR_LINE_N) return null;
  return { deck: m[1], pos, line };
}

const _norm = (v) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().toUpperCase();
const _num = (v) => { const n = Number(String(v == null ? '' : v).replace(/[,\s]/g, '')); return Number.isFinite(n) ? n : null; };

/**
 * 선사 LOADING LIST(.xls) → { [컨번호]: { cn, seal, gross, planWt, sztp, fe, ts } }.
 * 머리줄 — «CONTAINER» 와 «PLAN W/T» 가 같은 줄에 있는 첫 줄(LLIST.xls 6행). 못 찾으면 null(조용히 빈 것을 돌려주지 않는다).
 * F/E 는 ITEM 칸이 «공컨테이너» 로 시작하면 E(엑셀 Get_Llist 매크로와 같은 규칙).
 * @param {Array<Array>} rows  시트 한 장을 줄 배열로(SheetJS sheet_to_json header:1)
 */
export function parseRzorLoadingList(rows) {
  if (!Array.isArray(rows)) return null;
  let hr = -1, col = null;
  for (let r = 0; r < Math.min(rows.length, 40); r++) {
    const row = (rows[r] || []).map(_norm);
    const cn = row.findIndex((x) => x === 'CONTAINER' || x === 'CONTAINER NO' || x === 'CONTAINER NO.');
    const pw = row.findIndex((x) => /^PLAN\s*W\/?T$/.test(x));
    if (cn < 0 || pw < 0) continue;
    hr = r;
    col = { cn, pw,
            seal: row.findIndex((x) => x === 'SEAL' || x === 'SEAL NO' || x === 'SEAL NO.'),
            gross: row.findIndex((x) => /^GROSS\s*W\/?T$/.test(x)),
            tysz: row.findIndex((x) => x === 'TY/SZ' || x === 'SZ/TY' || x === 'TYPE/SIZE'),
            item: row.findIndex((x) => x === 'ITEM'),
            ts: row.findIndex((x) => x === 'V') };
    break;
  }
  if (hr < 0) return null;
  const out = {};
  for (let r = hr + 1; r < rows.length; r++) {
    const row = rows[r] || [];
    const cn = String(row[col.cn] == null ? '' : row[col.cn]).replace(/\s/g, '').toUpperCase();
    if (!/^[A-Z]{4}\d{7}$/.test(cn)) continue;
    const item = col.item >= 0 ? String(row[col.item] == null ? '' : row[col.item]).trim() : '';
    out[cn] = { cn,
                seal: col.seal >= 0 ? String(row[col.seal] == null ? '' : row[col.seal]).trim() : '',
                gross: col.gross >= 0 ? _num(row[col.gross]) : null,
                planWt: _num(row[col.pw]),
                sztp: col.tysz >= 0 ? String(row[col.tysz] == null ? '' : row[col.tysz]).trim() : '',
                fe: /^공컨테이너/.test(item) ? 'E' : 'F',
                ts: col.ts >= 0 ? String(row[col.ts] == null ? '' : row[col.ts]).trim().toUpperCase() === 'V' : false };
  }
  return out;
}

/** 입력 종류 — 컨(cn) · 빈 샤시(C/S 20·40) · 벌크(샤시 위 40BK · 그라운드 90BK). 엑셀 Load 시트 S11~S15 표기 그대로 */
export const RZOR_MARKS = {
  CS20: { label: 'C/S', sztp: '20CS', code: 3, sz: '20', chassis: true },
  CS40: { label: 'C/S', sztp: '40CS', code: 4, sz: '40', chassis: true },
  BK40: { label: 'BULK', sztp: '40BK', code: 4, sz: '40', chassis: true },
  BK90: { label: 'BULK', sztp: '90BK', code: 4, sz: '40', chassis: false },
};

/**
 * 컨 한 대의 STOWAGE PLAN 무게 — PLAN W/T, 그라운드면 샤시 무게를 뺀다.
 * PLAN W/T 를 모르면 무게를 비운다(noPlan) — Gross·VGM 은 샤시·자체 무게가 빠진 값이라 대신 쓰면 2,000~7,900kg 적게 나온다(R133W 실측 PLAN W/T − GROSS = 7900·4300·4000·2000).
 * @returns {{ wt: number|null, noPlan: boolean }}
 */
export function rzorSlotWeight(listRow, container, ground, sz) {
  const pw = listRow && Number(listRow.planWt) > 0 ? Number(listRow.planWt) : null;
  if (pw == null) return { wt: null, noPlan: true };
  return { wt: Math.round((pw - (ground ? rzorChassisKg(sz) : 0)) * 1000) / 1000, noPlan: false };
}

/** 입력 목록(노드 값) → 순번대로 배열. 노드 = { [id]: {n, pos, cn, sztp, fe, code, gr, mark, by, at} } */
export function rzorSeqList(node) {
  const a = [];
  for (const [id, v] of Object.entries(node || {})) if (v && (v.cn || v.mark) && rzorParsePos(v.pos)) a.push({ ...v, id });
  a.sort((x, y) => (Number(x.n) || 0) - (Number(y.n) || 0) || (Number(x.at) || 0) - (Number(y.at) || 0) || (x.id < y.id ? -1 : 1));
  return a;
}

/** 다음 순번 — 지금 가장 큰 순번 + 1 */
export function rzorNextSeqNo(list) { return (list || []).reduce((m, x) => Math.max(m, Number(x.n) || 0), 0) + 1; }

/**
 * 넣기 전 확인 — 엑셀 매크로 문구 그대로. 막히면 문구, 되면 ''.
 * @param {Array} list    지금 입력(rzorSeqList)
 * @param {Array} items   넣을 것 [{cn|mark, pos, sz}] — 20+20 짝이면 둘
 */
export function rzorCheckAdd(list, items) {
  if (!Array.isArray(items) || !items.length) return '넣을 컨이 없습니다.';
  const usedCn = new Set((list || []).filter((x) => x.cn).map((x) => String(x.cn).toUpperCase()));
  const usedPos = new Set((list || []).map((x) => String(x.pos).toUpperCase()));
  const seen = new Set();
  if (items.length === 2 && !rzorParsePos(items[1].pos) && rzorParsePos(items[0].pos)) return `20' 둘째는 옆 칸(칸 + 1)으로 들어갑니다 — ${RZOR_POS_N}칸에는 짝을 넣을 수 없습니다.`;
  for (const it of items) {
    if (!rzorParsePos(it.pos)) return `자리를 다시 고르세요 — 덱 C·D·U, 칸 1~${RZOR_POS_N}, 줄 1~${RZOR_LINE_N}.`;
    const p = String(it.pos).toUpperCase();
    if (usedPos.has(p) || seen.has(p)) return `중복되는 셀입니다 — ${p} 에 이미 넣었습니다.`;
    seen.add(p);
    if (it.cn) {
      const cn = String(it.cn).toUpperCase();
      if (usedCn.has(cn)) return `입력한 번호입니다 — ${cn}.`;
    }
  }
  if (items.length === 2) {
    if (items.some((x) => !x.cn)) return '샤시 짝(20+20)은 컨 둘만 됩니다.';
    if (items.some((x) => String(x.sz) !== '20')) return '샤시 초과 물량 입니다 — 한 샤시에는 20\' 둘만 올립니다.';
    if (items[0].cn === items[1].cn) return '같은 컨을 두 번 골랐습니다.';
  }
  if (items.length > 2) return '샤시 초과 물량 입니다.';
  return '';
}

/**
 * 넣을 줄 만들기 — 첫 컨 자리(덱·칸·줄), 20+20 짝이면 둘째는 옆 칸(칸 + 1, 같은 줄 · 엑셀 Load E20 = E14 + 1).
 * @returns {Array} [{n, pos, cn, sztp, fe, code, gr, mark}]
 */
export function rzorBuildEntries({ list, deck, pos, line, ground, first, second, mark, n }) {
  const n0 = Number(n) > 0 ? Number(n) : rzorNextSeqNo(list);   // 지우고 다시 넣을 때 원래 순번을 줄 수 있다
  const gr = ground ? 1 : 0;
  if (mark) {
    const m = RZOR_MARKS[mark];
    if (!m) return [];
    return [{ n: n0, pos: rzorPosCode(deck, pos, line), cn: '', mark, sztp: m.sztp, fe: '', code: m.code, gr: m.chassis ? 0 : 1 }];
  }
  if (!first) return [];
  const t1 = rzorSzTpOf(first.sztp, first.iso);
  if (!second) {
    const code = t1.sz === '20' ? 3 : t1.sz === '45' ? 5 : 4;
    return [{ n: n0, pos: rzorPosCode(deck, pos, line), cn: first.cn, sztp: t1.txt, fe: first.fe || 'F', code, gr, mark: '' }];
  }
  const t2 = rzorSzTpOf(second.sztp, second.iso);
  return [
    { n: n0, pos: rzorPosCode(deck, pos, line), cn: first.cn, sztp: t1.txt, fe: first.fe || 'F', code: 1, gr, mark: '' },
    { n: n0 + 1, pos: rzorPosCode(deck, Number(pos) + 1, line), cn: second.cn, sztp: t2.txt, fe: second.fe || 'F', code: 2, gr, mark: '' },
  ];
}

/**
 * 끝자리(또는 일부)로 찾기 — 엑셀 «*번호*» 와 같은 포함 검색. 리스트(PLAN W/T 리스트)와 앱 선적 목록을 합친다.
 * @returns {Array} [{cn, sztp, iso, fe, planWt, done}] 최대 limit
 */
export function rzorFindCns({ q, listMap, containers, list, limit = 12 }) {
  const s = String(q || '').replace(/\s/g, '').toUpperCase();
  if (s.length < 2) return [];
  const used = new Set((list || []).filter((x) => x.cn).map((x) => String(x.cn).toUpperCase()));
  const all = {};
  for (const c of (containers || [])) if (c && c.cn && /^[A-Z]{4}\d{7}$/.test(String(c.cn))) all[c.cn] = { cn: c.cn, iso: c.iso || '', fe: c.fe || 'F', wt: c.wt };
  for (const [cn, r] of Object.entries(listMap || {})) all[cn] = { ...(all[cn] || { cn }), sztp: r.sztp, fe: r.fe || (all[cn] && all[cn].fe) || 'F', planWt: r.planWt };
  const out = [];
  for (const x of Object.values(all)) if (x.cn.includes(s)) out.push({ ...x, done: used.has(x.cn) });
  out.sort((a, b) => (a.done - b.done) || (a.cn < b.cn ? -1 : 1));
  return out.slice(0, limit);
}

/**
 * 입력 줄 → 검수사 STOWAGE PLAN 모양(parseCheckerPlanWorkbook 출력과 같은 칸) — 화면 그림·출력·엑셀 내보내기가 그대로 쓴다.
 * @param {Array}  list        rzorSeqList
 * @param {object} listMap     parseRzorLoadingList 결과(없어도 됨)
 * @param {Array}  containers  앱 선적 목록(무게 대신·규격 대신)
 * @param {string} voy         선적 항차(R133W)
 */
export function rzorSeqToPlan({ list, listMap = {}, containers = [], voy = '' }) {
  const byCn = {};
  for (const c of (containers || [])) if (c && c.cn) byCn[c.cn] = c;
  const decks = {};
  const deckOf = (d) => (decks[d] || (decks[d] = { slots: [], marks: [] }));
  let noPlan = 0;
  for (const e of (list || [])) {
    const p = rzorParsePos(e.pos);
    if (!p) continue;
    const dk = deckOf(p.deck);
    if (e.mark) {
      const m = RZOR_MARKS[e.mark] || {};
      dk.marks.push({ line: p.line, pos: p.pos, label: m.label || e.mark, sztp: m.sztp || e.sztp || '', code: m.code || 4, sz: m.sz || '40', chassis: !!m.chassis,
                      wt: m.label === 'C/S' ? rzorChassisKg(m.sz) : null, n: e.n });
      continue;
    }
    const cn = String(e.cn || '').toUpperCase();
    const lr = listMap[cn] || null;
    const c = byCn[cn] || null;
    const t = rzorSzTpOf(e.sztp || (lr && lr.sztp), c && c.iso);
    const w = rzorSlotWeight(lr, c, !!e.gr, t.sz);
    if (w.noPlan) noPlan += 1;
    dk.slots.push({ cn, wt: w.wt == null ? null : Math.round(w.wt), wtExact: w.wt, iso: t.sz ? `${t.sz} ${TYP_ISO[t.k] || 'GP'}` : '', fe: e.fe === 'E' ? 'E' : 'F',
                    flags: t.k === 'L' ? ['LUG'] : [], /* «20'L» = 수화물(rzorPlan 파서와 같은 표식 — 감사 중-1 SPSU2009664) */ empty: false, dbl: false, line: p.line, col: p.pos, chassis: Number(e.code) || null, ground: !!e.gr, seq: Number(e.n) || 0,
                    lolo: !!e.gr,   // 5.37-01: LOLO = 그라운드(Wgt_id 1) — 3호기(갠트리)가 실은 컨. 수석 마감텔리 R133W «LOAD GANTRY CRANE WORK 40' FULL 26 + EMPTY 21» = 그라운드 47 과 같다(자리 규칙 D덱 10~15칸은 37 이라 틀림)
                    tier: DECK_TIER[p.deck] || '', row: String(p.line).padStart(2, '0'), bay: String(p.pos).padStart(2, '0'),
                    pos: `${p.deck}덱 ${p.line}줄 ${p.pos}칸`, key: `${p.deck}-${p.line}-${p.pos}`, _sz: t.sz });
  }
  const out = [];
  for (const deck of ['D', 'C', 'U']) {
    const dk = decks[deck] || { slots: [], marks: [] };   // 덱 셋은 늘 그린다(3.70 «덱플랜은 항상 보여주는게» — 첫 줄을 넣어도 빈 덱이 사라지지 않게)
    const taken = new Set([...dk.slots, ...dk.marks].map((x) => `${x.line}-${x.col != null ? x.col : x.pos}`));
    for (const s of dk.slots) {
      //  그림 칸 수 — 40·45 는 옆 칸(위치 + 1)이 비었을 때만 두 칸(검수사 양식 «X»·«<45>» 표식과 같은 규칙)
      s.span = s._sz && s._sz !== '20' && s.col < RZOR_POS_N && !taken.has(`${s.line}-${s.col + 1}`) ? 2 : 1;   // 26칸(맨 끝)은 옆 칸이 없다
      s.ri = s.line - 1;
      s.ci = Math.max(0, RZOR_POS_N - s.col - (s.span - 1));
      delete s._sz;
    }
    //  샤시표(CHASSIS 20'·40') — 그라운드(샤시 없음)는 안 센다. 20+20 짝은 40' 샤시 하나(코드 1 만). 빈 샤시(C/S)·샤시 위 벌크도 샤시다.
    let ch20 = 0, ch40 = 0;
    for (const s of dk.slots) {
      if (s.ground) continue;
      const code = Number(s.chassis) || 0;
      if (code === 3) ch20 += 1; else if (code === 1) ch40 += 1; else if (code === 4 || code === 5) ch40 += 1;
    }
    for (const m of dk.marks) if (m.chassis) { if (m.sz === '20') ch20 += 1; else ch40 += 1; }
    const lines = Math.max(deck === 'U' ? 3 : RZOR_LINE_N, ...dk.slots.map((s) => s.line), ...dk.marks.map((m) => m.line));   // C·D 8줄 · UNDER 3줄(템플릿과 같게)
    out.push({ deck, name: `${deck === 'U' ? 'UNDER' : deck}-DECK`, cols: RZOR_POS_N, colsN: RZOR_POS_N, rows: lines, lines,
               slots: dk.slots.sort((a, b) => a.seq - b.seq), marks: dk.marks, tier: DECK_TIER[deck] || '',
               lolo: dk.slots.filter((x) => x.lolo).length, dbl: 0, capacity: [ch20, ch40], numbering: 'bow' });
  }
  return { voy, decks: out,
           total: out.reduce((a, d) => a + d.slots.length, 0),
           lolo: out.reduce((a, d) => a + d.lolo, 0),
           dbl: 0, _fmt: 'checker', _src: '앱 선적 입력(수석)', _seq: true, noPlan };
}

/** 엑셀 Lseq 와 같은 줄 — 시퀀스 시트 출력용 */
export function rzorSeqRows(list) {
  return (list || []).map((e) => ({ seq: Number(e.n) || 0, pos: String(e.pos || ''), cn: e.mark ? ((RZOR_MARKS[e.mark] || {}).label || e.mark) : String(e.cn || ''),
                                    sztp: e.mark ? ((RZOR_MARKS[e.mark] || {}).sztp || e.sztp || '') : (e.sztp || ''), fe: e.fe || '',
                                    code: Number(e.code) || '', remarks: e.remarks || '', wgtId: e.gr ? 1 : 0 }));
}

/**
 * SEQUENCE SHEET(LOADING) 워크북 — 엑셀 Lseq 시트와 같은 칸(A Seq · C Pos · D Cont No. · E SzTp · F F · G C · H Remarks · I Wgt_id).
 * 머리 — GREEN MARINE CO., LTD / SEQUENCE SHEET(LOADING) / M/V … · Voy No. · DATE, 오른쪽에 그라운드 20'·40' 대수(엑셀 N1~O3).
 */
export function buildRzorSeqWorkbook(XLSX, { list, vsl = 'RIZHAO ORIENT', voy = '', date = '' } = {}) {
  const rows = rzorSeqRows(list);
  const g20 = rows.filter((r) => r.wgtId === 1 && /^20/.test(r.sztp)).length;
  const g40 = rows.filter((r) => r.wgtId === 1 && /^(40|45|90)/.test(r.sztp)).length;
  const aoa = [
    ['GREEN MARINE CO., LTD', '', '', '', '', '', '', '', '', '', '', '', '', 'Grounding'],
    ['SEQUENCE SHEET(LOADING)', '', '', '', '', '', '', '', '', '', '', '', '', "20'", "40'"],
    [`M/V ${vsl}`, '', '', '', `Voy No.: ${voy}`, '', '', `DATE: ${date}`, '', '', '', '', '', g20, g40],
    [],
    ['Seq', '', 'Pos', 'Cont No.', 'SzTp', 'F', 'C', 'Remarks', 'Wgt_id'],
    ...rows.map((r) => [r.seq, '', r.pos, r.cn, r.sztp, r.fe, r.code, r.remarks, r.wgtId]),
  ];
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = [{ wch: 6 }, { wch: 2 }, { wch: 8 }, { wch: 14 }, { wch: 7 }, { wch: 4 }, { wch: 4 }, { wch: 14 }, { wch: 7 }];
  //  자리 칸은 글자(«C0103» 앞 0 이 지워지지 않게 — 엑셀 매크로 NumberFormat "@")
  for (let i = 0; i < rows.length; i++) { const a = XLSX.utils.encode_cell({ r: 5 + i, c: 2 }); if (ws[a]) { ws[a].t = 's'; ws[a].z = '@'; } }
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Lseq');
  return wb;
}

/** 항차 하나의 선적 덱플랜 정본 — 수석 입력(rzorSeq)이 있으면 그것, 없으면 null(부르는 쪽이 올린 PLAN·생성 플랜으로). 출력 허브·검색 패널·요약 카드가 같은 답을 쓰게 한 벌. */
export function rzorSeqPlanOfVoyage(voyage, containers) {
  const node = voyage && voyage.loading && voyage.loading.rzorSeq;
  if (!node || !Object.keys(node).length) return null;
  const list = rzorSeqList(node);
  if (!list.length) return null;
  const info = (voyage && voyage.info) || {};
  return rzorSeqToPlan({ list, listMap: (voyage.loading.rzorList && voyage.loading.rzorList.rows) || {}, containers: containers || [], voy: info.voy_l || info.voy || '' });
}
