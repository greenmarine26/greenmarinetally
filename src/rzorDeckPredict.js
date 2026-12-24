// 3.67: RZOR 선적 덱플랜 자동 생성 — 실은 순번(5.70: rzorSeqSourceOf — 터미널 실적, 없으면 완료 기록)과 규칙표(rzorDeckRules)로 컨마다 «예측 자리»를 놓고,
//   검수원이 확정한 자리(stowagePlan/assign)와 합쳐 DeckPlanView 가 그리는 stowagePlan 모양을 만든다.
//   · 순번 = 터미널 완료 시각(at) 오름차순, 같은 분은 터미널 단(tier) 오름·열(row) 내림(크레인 순번이 그 순서다).
//   · 크레인(터미널 베이 22, 드물게 14 — rzorCraneBayOf) → craneSlots(N) 길 · 섀시 40·45 → C덱 선수 41 → D덱 양끝 → 풀은 D 1~2줄 18~21·C덱 중간, 엠티는 D 여분
//   · 20피트 → 20피트 길 · 확정 자리(assign)에 있는 컨은 예측에서 빼고, 그 자리는 길에서 뺀다.
//   · 자리 키(slot.key)는 «덱-줄-위치»(D-1-15) — 한 키 = 한 자리. 그림 좌표(ri·ci·span)는 다 놓은 뒤에 정한다.
//     (2차 시뮬 지적 — 종전 «덱-ri-ci» 키는 40피트 두 칸과 그 옆 칸이 같은 키라 예측 칸을 확정하면 한 칸 옆에 놓였다.)
//   결과 slots: 확정 = {cn, sure:true} · 예측 = {cn, pred:true} · 빈자리 = {empty:true}. 좌표는 검수사 양식(위치 1=선수, numbering 'bow').
import { RZOR_PATH_CBOW, RZOR_PATH_DALT, RZOR_PATH_DSTERN2, RZOR_PATH_CMID, RZOR_PATH_DEXTRA, RZOR_PATH_TWENTY,
         RZOR_DECK_SLOTS, craneSlots, craneSlotsFE, RZOR_CRANE_BAY, RZOR_CRANE_BAY_ALT, RZOR_CBOW_CAP, RZOR_FULL_TO_CMID_AFTER } from './data/rzorDeckRules.js';
import { isReeferIso, isoFeet } from './utils.js';   // 리퍼·크기 판정 한 벌(3.60-10 lint — 자체 정규식 금지)

const DECK_TIER = { U: '84', C: '86', D: '88' };
const N_POS = 26;

/** 컨 규격에서 크기('20'|'40'|'45')와 리퍼 여부 */
export function rzorSizeOf(c) {
  const iso = String(c?.iso || c?.iso_edi || c?.ediIso || '').toUpperCase().replace(/\s/g, '');
  const sz = String(isoFeet(iso));   // utils 한 벌(L·M·N·9 → 45)
  const rf = !!c?.rf || isReeferIso(iso);
  return { sz, rf };
}

/** 자리 키 — 덱·줄·위치(1=선수) */
export const rzorSlotKey = (deck, line, pos) => `${deck}-${line}-${pos}`;

/**
 * ★ 5.70 — 순번 재료 한 벌. 수집기는 2026-10-03부터 termWork 를 쓰지 않는다(TERM_FETCH 잠금). 같은 자료가 완료 기록(completed.at)과 실제 자리(records.*_actual)에 있다.
 *   컨마다 termWork 에 시각이 있으면 그것, 없으면 완료 시각 + 실제 자리(«베이열단» 두 자리씩). 실제 자리가 없거나 임시 자리(__)·반쪽이면 시각만 넣는다.
 *   사람이 터미널 완료를 덮으면(예측 칸 [이 칸에 선적]) 완료 시각이 누른 때로 바뀐다. 그 컨은 터미널이 본 시각(termSeen.at)을 순번으로 써서 나머지 예측이 안 밀리게 한다.
 *   누락 표식(flag 'missing')은 실은 컨이 아니라 뺀다.
 * @param {object} sec voyages/{키}/loading
 * @returns {{map: Object<string,{at:number,pos:string}>, from: ''|'termWork'|'completed'|'mixed'}} map 은 termWork 와 같은 모양이다(rzorLoadSequence·craneCnSet 이 그대로 읽는다)
 */
export function rzorSeqSourceOf(sec) {
  const tw = (sec && sec.termWork) || {}, comp = (sec && sec.completed) || {}, recs = (sec && sec.records) || {}, seen = (sec && sec.termSeen) || {};
  const map = {};
  let nTerm = 0, nDone = 0;
  for (const [cn, t] of Object.entries(tw)) if (t && Number(t.at) > 0) { map[cn] = t; nTerm += 1; }
  const two = (x) => { const s = String(x ?? '').trim(); return /^\d{1,2}$/.test(s) ? s.padStart(2, '0') : ''; };
  for (const [cn, w] of Object.entries(comp)) {
    if (map[cn] || !w || !(Number(w.at) > 0) || w.flag === 'missing') continue;
    const r = recs[cn] || {};
    const p = [two(r.bay_actual), two(r.row_actual), two(r.tier_actual)];
    map[cn] = { at: Number((seen[cn] || {}).at) || Number(w.at), pos: p.every(Boolean) ? p.join('') : '' };
    nDone += 1;
  }
  return { map, from: nTerm && nDone ? 'mixed' : nTerm ? 'termWork' : nDone ? 'completed' : '' };
}

/**
 * ★ 5.70 — 이 항차의 크레인(LO/LO) 터미널 베이 한 벌. ① 22번에 실은 컨이 있으면 22 ② 없고 14번에 실은 컨이 모두 예보 LO LO 와 같은 부류(예보가 전부 엠티면 모두 엠티)면 14 ③ 아니면 22.
 *   대수로는 가르지 않는다 — 싣는 중에는 아직 모자란다. 예보가 없거나 풀·엠티가 섞였으면 부류로 가를 수 없으므로 22 로 둔다.
 *   실측 — R138W·R140W 는 14번 엠티 45·39대가 크레인, R142W 는 14번이 먼저 시작했지만 풀 43대라 섀시이고 크레인은 뒤에 시작한 22번이었다.
 * @param {object} sec      voyages/{키}/loading
 * @param {object} forecast utils._foreLoloOf 결과({n, full}) 또는 예보 통째(info.forecast — lolo 를 읽는다)
 */
export function rzorCraneBayOf(sec, forecast) {
  const rows = rzorLoadSequence(rzorSeqSourceOf(sec).map);
  if (rows.some((x) => x.bay === RZOR_CRANE_BAY)) return RZOR_CRANE_BAY;
  const alt = rows.filter((x) => x.bay === RZOR_CRANE_BAY_ALT);
  const lolo = (forecast && forecast.lolo) || forecast || {};
  const nAll = Number(lolo.n) || 0, nFull = Number(lolo.full) || 0;
  const want = nAll <= 0 ? '' : nFull <= 0 ? 'E' : nFull >= nAll ? 'F' : '';
  if (!alt.length || !want) return RZOR_CRANE_BAY;
  const feOf = (cn) => ((sec.records || {})[cn] || {}).fe || ((sec.ediContainers || {})[cn] || {}).fe || '';
  return alt.every((x) => feOf(x.cn) === want) ? RZOR_CRANE_BAY_ALT : RZOR_CRANE_BAY;
}

/** 실적 순번 — [{cn, at, bay, row, tier}] 시각 오름, 같은 분은 단 오름·열 내림 */
export function rzorLoadSequence(termWork) {
  const out = [];
  for (const [cn, t] of Object.entries(termWork || {})) {
    if (!t || !t.at) continue;
    const p = String(t.pos || '').replace(/\D/g, '');
    out.push({ cn, at: Number(t.at) || 0, bay: p.length === 6 ? p.slice(0, 2) : '', row: p.length === 6 ? parseInt(p.slice(2, 4), 10) : 0, tier: p.length === 6 ? parseInt(p.slice(4, 6), 10) : 0 });
  }
  out.sort((a, b) => (a.at - b.at) || (a.tier - b.tier) || (b.row - a.row) || (a.cn < b.cn ? -1 : 1));
  return out;
}

/**
 * 선적 덱플랜 생성.
 * @param {object} p
 * @param {Array}  p.containers  선적 컨 목록(ediContainers·records 합본) — cn·iso·fe·rf·wt
 * @param {object} p.termWork    순번 재료 {cn:{at,pos}} — rzorSeqSourceOf(sec).map 을 넘긴다(5.70)
 * @param {string} p.craneBay    크레인 터미널 베이 — rzorCraneBayOf(sec, 예보) 를 넘긴다(5.70 · 없으면 22)
 * @param {object} p.bayWork     voyages/{키}/loading/bayWork (크레인 대수 N 추정용, 없어도 됨)
 * @param {object} p.assign      stowagePlan/assign — {slotKey(덱-줄-위치):{cn,by,at}}
 * @param {string} p.voy         항차(표시용)
 * @param {number} p.foreLoloFull 4.30: 예보 크레인 풀 대수 — 풀 칸 수가 항차 끝까지 흔들리지 않게 한다(없으면 실적에 보인 풀 수)
 * @param {number} p.foreLolo    4.30: 예보 «LO LO N» 의 N(크레인 대수) — 있으면 크레인 길의 N 으로 쓴다(터미널 대수보다 먼저 정해지고 항차 끝까지 변하지 않는다)
 */
export function buildRzorLoadingDeckPlan({ containers = [], termWork = {}, craneBay = RZOR_CRANE_BAY, bayWork = null, assign = null, voy = '', foreLolo = 0, foreLoloFull = 0 } = {}) {
  const byCn = {};
  for (const c of containers) if (c && c.cn) byCn[c.cn] = c;
  // 템플릿 자리(36항차 실물) — 키 → {deck,line,pos,sz}
  const tpl = {};
  for (const [deck, line, pos, sz, w] of RZOR_DECK_SLOTS) tpl[rzorSlotKey(deck, line, pos)] = { deck, line, pos, sz, w: Number(w) === 2 ? 2 : 1 };   // 3.70: w = 그림 칸수(검수사가 옆 칸에 X 를 적는 자리만 2)
  // 확정 자리 — 슬롯키 → cn, cn → 슬롯키. 템플릿에 없는 키(옛 그림 좌표 키 등)는 무시하고 그 컨은 예측으로 돌린다 — 조용히 사라지지 않게.
  const sureBySlot = {}, sureByCn = {}, badAssign = [];
  for (const [k, v] of Object.entries(assign || {})) {
    const cn = v && v.cn ? String(v.cn) : '';
    if (!cn) continue;
    if (!tpl[k]) { badAssign.push(k); continue; }
    sureBySlot[k] = cn; sureByCn[cn] = k;
  }
  const taken = new Set(Object.keys(sureBySlot));
  // 길 항목 형식: 규칙표의 구역 길은 [deck,line,pos], 크레인 길은 [line,pos](D덱)
  const pickFrom = (arr, deckFixed) => {
    for (const it of arr) {
      const deck = deckFixed || it[0]; const line = deckFixed ? it[0] : it[1]; const pos = deckFixed ? it[1] : it[2];
      const key = rzorSlotKey(deck, line, pos);
      if (taken.has(key)) continue;
      taken.add(key);
      return { deck, line, pos, key };
    }
    return null;
  };
  const seq = rzorLoadSequence(termWork);
  const craneSeq = seq.filter((s) => s.bay === craneBay);
  const bw = bayWork && bayWork[craneBay];
  const craneN = Math.max(craneSeq.length, bw ? ((Number(bw.deck) || 0) + (Number(bw.hold) || 0)) : 0, Math.round(Number(foreLolo) || 0), 0);
  //  5.70: craneN(예보·터미널 베이 대수)은 길 계산에만 쓴다. 화면 글의 «크레인 N대» 는 지금까지 실은 대수(craneSeqN)다.
  // 크레인 길 — 4.30: 풀은 줄 번호 낮은 칸(미리 정해진 자리), 엠티는 나머지를 craneSlots 순서로. N 칸 뒤에 넘침 칸(craneSlots(99) 의 나머지)을 이어 둔다.
  //   확정 자리가 길 안에 있어 칸이 모자라도 컨이 사라지지 않는다.
  const _craneFull = Math.max(craneSeq.filter((x) => (byCn[x.cn] || {}).fe !== 'E').length, Math.round(Number(foreLoloFull) || 0));
  const _fe = craneSlotsFE(craneN || 45, _craneFull);
  const _rest = craneSlotsFE(99, 0).empty;
  const _tail = (path) => { const seen = new Set(path.map((x) => x.join('-'))); return path.concat(_rest.filter((x) => !seen.has(x.join('-')) && !_fe.full.some((y) => y.join('-') === x.join('-')))); };
  const cranePathF = _tail(_fe.full), cranePathE = _tail(_fe.empty);
  const pred = {};   // cn → {deck,line,pos,key,zone}
  const unplaced = [];   // 자리를 못 받은 컨(템플릿까지 다 찼을 때만) — 화면이 알린다
  const used = { CBOW: 0, DALT: 0, DSTERN2: 0, CMID: 0, DEXTRA: 0, TWENTY: 0, CRANE: 0, CRANE_F: 0, CRANE_E: 0 };
  // 2차 시뮬 지적 — 확정 컨을 순번 걷기에서 그냥 건너뛰면 구역 문턱(C덱 선수 41·D덱 40)이 한 칸씩 어긋나 나머지 예측이
  //   탭마다 움직였다(189경우 중 87경우, 최대 30대). 그래서 확정 컨도 예측과 똑같이 구역을 정해 그 수에 세고, 놓기만 건너뛴다.
  //   예측 자리 그대로 확정하면 길의 상태가 예측 때와 같아 나머지 예측이 안 움직인다.
  for (const s of seq) {
    const c = byCn[s.cn] || { cn: s.cn };
    const { sz } = rzorSizeOf(c);
    const fe = (c.fe === 'E') ? 'E' : 'F';
    let z;
    if (s.bay === craneBay) z = 'CRANE';
    else if (sz === '20') z = 'TWENTY';
    else if (used.CBOW < RZOR_CBOW_CAP) z = 'CBOW';
    else if (fe === 'F' && used.DALT >= RZOR_FULL_TO_CMID_AFTER) z = used.DSTERN2 < RZOR_PATH_DSTERN2.length ? 'DSTERN2' : (used.CMID < RZOR_PATH_CMID.length ? 'CMID' : (used.DALT < RZOR_PATH_DALT.length ? 'DALT' : 'DEXTRA'));
    else z = used.DALT < RZOR_PATH_DALT.length ? 'DALT' : (fe === 'E' ? 'DEXTRA' : (used.DSTERN2 < RZOR_PATH_DSTERN2.length ? 'DSTERN2' : (used.CMID < RZOR_PATH_CMID.length ? 'CMID' : 'DEXTRA')));
    const off = used[z]; used[z] += 1;
    const offC = z === 'CRANE' ? used[fe === 'F' ? 'CRANE_F' : 'CRANE_E']++ : 0;   // 4.30: 크레인은 풀·엠티 길을 따로 걷는다
    if (sureByCn[s.cn]) continue;   // 확정 컨 — 구역 수에는 셌고, 자리는 이미 taken 에 있다
    let slot = null;
    if (z === 'CRANE') slot = pickFrom((fe === 'F' ? cranePathF : cranePathE).slice(offC), 'D');
    else if (z === 'TWENTY') slot = pickFrom(RZOR_PATH_TWENTY, null);
    else {
      // 섀시 40·45: C덱 선수 → D덱 양끝 → (풀·D 40대 뒤) D 1~2줄 18~21 → C덱 중간 · (엠티) D 여분
      const path = { CBOW: RZOR_PATH_CBOW, DALT: RZOR_PATH_DALT, DSTERN2: RZOR_PATH_DSTERN2, CMID: RZOR_PATH_CMID, DEXTRA: RZOR_PATH_DEXTRA }[z];
      slot = pickFrom(path, null);
      if (!slot) { for (const alt of [RZOR_PATH_DALT, RZOR_PATH_DEXTRA, RZOR_PATH_CMID, RZOR_PATH_CBOW]) { slot = pickFrom(alt, null); if (slot) break; } }
    }
    if (!slot) {   // 길이 다 찼다 — 템플릿 빈자리(같은 크기 먼저, 없으면 아무 크기). 조용히 빠뜨리지 않는다(§4-3).
      for (const pass of [sz, null]) {
        for (const [key, t] of Object.entries(tpl)) { if ((pass && t.sz !== pass) || taken.has(key)) continue; taken.add(key); slot = { ...t, key }; break; }
        if (slot) break;
      }
    }
    if (slot) pred[s.cn] = { ...slot, zone: z };   // sz·rf 는 놓을 때 rzorSizeOf 로 다시 본다
    else unplaced.push(s.cn);
  }
  //  4.04-05: 크레인(터미널 베이 craneBay) 몫으로 놓인 자리 키 — D덱 10~15칸 밖으로 넘친 크레인 칸(45대 초과)도 «crane» 로 표시해 출력 샤시 대수에서 뺀다.
  const craneKeys = new Set();
  for (const [cn, sl] of Object.entries(pred)) if (sl.zone === 'CRANE') craneKeys.add(sl.key);
  for (const s of craneSeq) if (sureByCn[s.cn]) craneKeys.add(sureByCn[s.cn]);
  // 덱별 슬롯 — 컨(확정·예측)을 줄·위치에 놓고, 그림 좌표는 그 뒤에 정한다(3.70 — 40·45 는 두 칸 자리(w 2)에서 옆 위치 p+1 이 비었을 때만 두 칸.
  //   옆이 템플릿 자리면 두 칸 대신 한 칸 + «X 칸»(검수사 양식의 X) — 빈자리로 세지 않고, 누르면 조회창이 X 칸이라고 알린다)
  const decks = [];
  for (const deck of ['D', 'C', 'U']) {
    const occ = {};   // line → pos → {cn, sure, sz, rf, c}
    const putC = (t, cn, sure) => {
      const c = byCn[cn] || { cn };
      const { sz, rf } = rzorSizeOf(c);
      if (!occ[t.line]) occ[t.line] = {};
      occ[t.line][t.pos] = { cn, sure, sz, rf, c };
    };
    for (const [k, cn] of Object.entries(sureBySlot)) { const t = tpl[k]; if (t && t.deck === deck) putC(t, cn, true); }
    for (const [cn, sl] of Object.entries(pred)) if (sl.deck === deck) putC(sl, cn, false);
    const slots = [];
    const base = (line, pos, span) => ({
      ri: line - 1, ci: Math.max(0, N_POS - pos - (span - 1)), span, flags: [], dbl: false,
      lolo: deck === 'D' && pos >= 10 && pos <= 15,
      line, col: pos, tier: DECK_TIER[deck], row: String(line).padStart(2, '0'), bay: String(pos).padStart(2, '0'),
      pos: `${deck}덱 ${line}줄 ${pos}칸`, key: rzorSlotKey(deck, line, pos),
    });
    const covered = new Set();   // 두 칸 컨이 덮는 옆 위치(빈자리로 그리지 않는다)
    const xOf = {};              // 3.70: X 칸 키 → 그 X 를 만든 40피트 자리(«D덱 3줄 5칸»)
    for (const line of Object.keys(occ).map(Number)) {
      for (const pos of Object.keys(occ[line]).map(Number)) {
        const o = occ[line][pos];
        //  ★ 3.70 — 두 칸은 템플릿 그림 칸수(w)가 2 인 자리에서만(검수사 양식에서 옆 칸에 X 를 적는 자리). 종전(3.67)은 칸수를 버리고
        //    «옆이 비면 두 칸» 이라 크레인 구역(D 9~20칸, 40피트 한 칸 자리)의 옆 빈자리를 덮었다 — 빈자리 단추가 사라져 «빈곳을 클릭»(3.70)을
        //    못 했다(2차 시뮬 — R106W 실적 순서 재연 189걸음 중 41걸음 불가). 두 칸 자리의 옆이 템플릿 자리이면(주로 20피트 자리) 두 칸 대신
        //    한 칸 + X 칸으로 그린다 — 실물 R106W·R079W 에서 그 옆 칸은 94번 중 92번 X(덮임)였고 2번은 20피트가 실렸다(감사·2차 시뮬 실측).
        const t0 = tpl[rzorSlotKey(deck, line, pos)];
        const nk = rzorSlotKey(deck, line, pos + 1);
        const wide = o.sz !== '20' && pos < N_POS && !occ[line][pos + 1] && (!t0 || t0.w === 2);
        const span = wide && !tpl[nk] ? 2 : 1;
        if (span === 2) covered.add(nk);
        else if (wide) xOf[nk] = `${deck}덱 ${line}줄 ${pos}칸`;
        slots.push({ ...base(line, pos, span), cn: o.cn, empty: false,
                     wt: o.c.wt != null ? Math.round(Number(o.c.wt)) || null : null,
                     iso: `${o.sz} ${o.rf ? 'RH' : (o.sz === '20' ? 'GP' : 'HC')}`, fe: o.c.fe === 'E' ? 'E' : 'F',
                     flags: o.c.lugg ? ['LUG'] : [], sure: !!o.sure, pred: !o.sure,
                     ...(craneKeys.has(rzorSlotKey(deck, line, pos)) ? { crane: true } : {}) });
      }
    }
    for (const [key, t] of Object.entries(tpl)) {
      if (t.deck !== deck || covered.has(key) || (occ[t.line] && occ[t.line][t.pos])) continue;
      slots.push({ ...base(t.line, t.pos, 1), cn: '', empty: true, wt: null, iso: '', fe: '', sz: t.sz,   // 3.70: 빈자리 조회창이 «40피트 자리» 로 보여 준다
                   ...(xOf[key] ? { xcell: true, xOf: xOf[key] } : {}) });   // 3.70: 옆 40피트의 X 칸 — 빈자리로 세지 않는다
    }
    slots.sort((a, b) => (a.ri - b.ri) || (a.ci - b.ci));
    const lines = Math.max(1, ...slots.map((s) => s.line));
    decks.push({ deck, name: `${deck === 'U' ? 'UNDER' : deck}-DECK`, cols: N_POS, rows: lines, slots, tier: DECK_TIER[deck], lines, colsN: N_POS,
                 lolo: slots.filter((x) => x.lolo && !x.empty).length, dbl: 0, numbering: 'bow' });
  }
  const total = decks.reduce((a, d) => a + d.slots.filter((s) => !s.empty).length, 0);
  return { voy, decks, total, lolo: decks.reduce((a, d) => a + (d.lolo || 0), 0), dbl: 0, _fmt: 'predict', _gen: true,
           assign: assign || null, craneN, craneSeqN: craneSeq.length, seqN: seq.length, sureN: Object.keys(sureBySlot).length, predN: Object.keys(pred).length, unplaced, badAssign };
}

/**
 * ★ 3.70 — 덱플랜 빈자리 조회 후보. 검수사 2026-09-30 «빈덱에서 빈곳을 클릭하면 컨번호 조회가 되게하고 조회후 컨을 선택할수 있게 하는게 더 빠를거 같습니다» ·
 *   «2대 이상 맞으면 맞는거 다 보여주고 고르게 해야 빠릅니다». 종전(3.67-01)은 브라우저 입력창에 끝 4자리를 넣고, 2대 이상 맞으면 «전체 번호로» 막았다
 *   (실데이터 R106W 190대 중 «9765» 가 SPSU2019765·LYGU4039765 두 대).
 * @param {object} p
 * @param {Array}  p.containers 선적 목록(화면이 쓰는 containers — 가상 자리 «__» 는 뺀다)
 * @param {string} p.q          입력 — 컨번호 끝자리(2자 이상). 전체 번호도 된다(끝이 같으면 그 자체).
 * @param {Set}    p.placed     후보에서 아예 뺄 컨(없으면 안 뺀다)
 * @param {object} p.placedAt   cn → {pos, how} 이미 자리가 있는 컨(자동 덱플랜의 확정 📌 'sure' · 올린 덱플랜의 칸 'plan' · 지정 'asg').
 *                              **빼지 않고 잠근 후보(locked)로 맨 뒤에 보인다** — «맞는거 다 보여주고»(감사 지적: 종전엔 조용히 빠져 «맞는 컨이 없습니다» 로 보였다).
 * @param {object} p.compMap    완료 지도 — 안 실은 컨을 먼저 보여 주려고
 * @param {object} p.predPos    cn → 예측 자리(«D덱 3줄 12칸») — 예측 컨도 후보다(그 자리가 아니라 여기라고 검수원이 고를 수 있다)
 * @returns {Array<{cn, c, sz, rf, fe, done, pred, locked, at}>} 고를 수 있는 것 먼저(안 실은 컨 → 실은 컨), 잠근 것 맨 뒤, 같은 무리는 컨번호 순
 */
export function rzorSlotCandidates({ containers = [], q = '', placed = null, placedAt = null, compMap = null, predPos = null } = {}) {
  const qq = String(q || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (qq.length < 2) return [];
  const out = [];
  const seen = new Set();
  for (const c of containers) {
    const cn = String((c && c.cn) || '').toUpperCase();
    if (!cn || cn.startsWith('__') || c._slot || seen.has(cn)) continue;
    if (!cn.endsWith(qq)) continue;
    if (placed && placed.has(cn)) continue;
    seen.add(cn);
    const { sz, rf } = rzorSizeOf(c);
    const at = (placedAt && placedAt[cn]) || null;
    out.push({ cn, c, sz, rf, fe: c.fe === 'E' ? 'E' : 'F', done: !!(compMap && compMap[cn]), pred: (predPos && predPos[cn]) || '', locked: !!at, at });
  }
  out.sort((a, b) => (Number(a.locked) - Number(b.locked)) || (Number(a.done) - Number(b.done)) || (a.cn < b.cn ? -1 : a.cn > b.cn ? 1 : 0));
  return out;
}
