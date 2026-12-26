// 수석 상황판 대기 화면의 재료 — 예정 선박마다 자료 모집 상태·특이사항·미르 브리핑을 한 벌로 만든다(화면은 components/ChiefIdleBoard.jsx).
//   ★ 5.33 (검수사 2026-12-01 «작업이 없을때는 로그인 화면과 상관없이 다음 선박들의 자료모집상태를 보여주고 특이상항(실오류, 규격불일치, 시프팅등)이 많은 선박들은
//     번갈아 선택되면서 미르가 브리핑 하는 화면을 구현해주세요. 일반적인 선박은 자료 상태만 보여주면 됩니다.»)
//   판정은 새로 만들지 않는다 — 자료 상태 = dataReadiness.judgeMode · 실번호 = nlSearch.sealIssuesOf · 시프팅 = utils.shiftSplitOf ·
//   규격 불일치 = diagnostics(iso_conflict·fe_conflict) · 브리핑 글 = 미르(mir.answerOne — 미르에게 그 배의 «브리핑» 을 물었을 때의 답. 갱 배분·트윈 무게 예견처럼 항차 화면만 아는 줄은 없다).
import { judgeMode } from './dataReadiness.js';
import { sealIssuesOf, briefCountsOf } from './nlSearch.js';
import { runDiagnostics } from './diagnostics.js';
import { shiftSplitOf, sideCancelled, overDims, keepOnboardOf, thruCnSetOf, listTypoTwins, dropFilledBookingSlots, shipLuggageCount, diagLuggageCnsOf } from './utils.js';
import { answerOne, flattenVoyages, voyageCountsOf } from './mir.js';

const MODES = [['discharge', '양하'], ['loading', '선적']];
const _n = (x) => (Array.isArray(x) ? x.length : 0);

//  한 모드의 자료 상태 — 전량 캔슬·배정 0 은 «없음», 그 밖은 judgeMode 라벨 그대로.
export function idleModeState(v, mode) {
  const info = (v && v.info) || {};
  const plan = Number(mode === 'discharge' ? info.planDis : info.planLod) || 0;
  if (sideCancelled(info, mode)) return { state: 'none', label: '캔슬', edi: 0, list: 0, plan };
  const j = judgeMode(v && v[mode]);
  if (!j.edi && !j.list) return plan > 0
    ? { state: 'noEdi', label: '자료 미도착', edi: 0, list: 0, plan }
    : { state: 'none', label: '자료 없음', edi: 0, list: 0, plan };
  return { state: j.state, label: j.label, edi: j.edi, list: j.list, plan };
}

//  한 항차의 특이사항 — 수가 0 인 것은 내지 않는다.
//   ★ 검수사 2026-12-01 10:33 «리퍼 XRAY DG FR OT 이것도 특이사항에 안들어 갑니다» · «특이사항은 주의 메일이 오거나 불일치 자료들을 의미 합니다» ·
//     10:36 «씰오류 FR/OT에 규격이 표기 되지 않았을때 이런것들을 검수사에게 설명할수 있어야 합니다. 다른 특수화물들은 선박 선택시에 보이게 해주면 됩니다.»
//   ⇒ 특이사항 = ①실번호 오류 ②자료끼리 안 맞는 것(규격·풀엠티·대수·번호·X-RAY 자리·묶음 서류) ③선사 주의 메일(취소 요청·본선 잔류) ④시프팅
//      ⑤FR·OT 인데 치수 자료가 없는 컨 ⑥위험물인데 클래스·UN 이 없거나 격리·홀드 규정에 걸리는 것. 리퍼·X-RAY·위험물·FR·OT 가 «있다» 는 것만으로는 특이사항이 아니다.
//   줄마다 lines(설명)가 붙는다 — 화면이 브리핑 위에 그대로 적고 소리로도 읽는다.
const DIAG_LABEL = {
  fe_conflict: '풀·엠티 불일치', iso_conflict: '규격 불일치', iso_ot_check: '오픈탑 높이 점검', unknown_iso: '규격 표기 모름', cn_typo: '컨번호 오타 의심',
  list_short: '리스트 부족', list_extra: 'EDI 에 없는 컨', source_recon: '자료별 대수 불일치', shift_in_list: '시프팅이 양하 리스트에 있음', xray_no_location: 'X-RAY 자리 없음',
  bundle_doc: '묶음 서류 불일치', cancel_pending: '선사 취소 요청', keep_onboard: '선사 메일 — 본선 잔류', dg_no_class: '위험물 클래스 없음', dg_no_un: '위험물 UN 없음',
  imdg_violation: '위험물 격리 의심', dg8_hold: '클래스 8 홀드 선적',
};
const _cnsOf = (det) => (Array.isArray(det) ? det.map((x) => (typeof x === 'string' ? x : (x && x.cn) || '')).filter(Boolean) : []);
const _tail = (cns, cap = 8) => (cns.length ? ` — ${cns.slice(0, cap).join(', ')}${cns.length > cap ? ` 외 ${cns.length - cap}대` : ''}` : '');
const _hasDims = (c) => !!(c.ovh || c.ovw || c.ovl || c.cgL || c.cgW || c.cgH || overDims(c));
export function idleIssuesOf(key, v, flat = null) {
  const cs = flat || flattenVoyages({ [key]: v });
  const out = [];
  const add = (id, label, n, lines) => { if (n > 0) { const o = out.find((x) => x.id === id); if (o) { o.n += n; o.lines.push(...lines); } else out.push({ id, label, n, lines: [...lines] }); } };
  let shSet = new Set(), shN = 0;
  try { const sp = shiftSplitOf(key, v); shSet = sp.set || shSet; shN = Number(sp.n) || 0; } catch (e) { console.warn('[대기 화면] 시프팅 셈 실패', key, e); }
  for (const [m, kr] of MODES) {
    const pool = cs.filter((x) => x._mode === m && x._ptk !== false);
    if (!pool.length) continue;
    try {
      const errs = sealIssuesOf(pool).errs || [];
      add('seal', '실번호 오류', errs.length, errs.slice(0, 8).map((e) => (e.miss ? `${kr} ${e.cn} — ${e.text}` : `${kr} ${e.cn} — 신고 ${e.from || '없음'} → 실물 ${e.to || '?'}${e.trunc ? ' (끝자리 잘림)' : ''}`)));
    } catch (e) { console.warn('[대기 화면] 실번호 점검 실패', key, m, e); }
    try {
      const b = briefCountsOf(pool); const seen = new Set();
      const no = [...(b.fr || []), ...(b.ot || [])].filter((c) => !seen.has(c.cn) && seen.add(c.cn) && !_hasDims(c));
      add('nodim', 'FR·OT 치수 없음', no.length, no.length ? [`${kr} FR·OT ${no.length}대에 치수 자료가 없습니다${_tail(no.map((c) => c.cn))}`] : []);
    } catch (e) { console.warn('[대기 화면] FR·OT 치수 확인 실패', key, m, e); }
    try {
      const sec = (v && v[m]) || {}; const edi = {}, rec = {};
      pool.forEach((c) => { if ((sec.ediContainers || {})[c.cn]) edi[c.cn] = c; if ((sec.records || {})[c.cn]) rec[c.cn] = sec.records[c.cn]; });
      const alerts = runDiagnostics({
        ediContainers: edi, listRecords: rec, xrayList: sec.xrayList || {}, mode: m, carrier: (v.info || {}).carrier || '', voyage: v, voyageKey: key,
        keepCns: Object.keys(keepOnboardOf(v) || {}), shiftCns: [...shSet], cancelReq: ((v.info || {}).amend || {}).cancelReq || [],
        thruCns: [...thruCnSetOf(m, sec.records || {}, sec.ediContainers || {}, (v.discharge || {}).ediContainers || null)], typoTwins: listTypoTwins(sec.records || {}),
        //  5.35-01 — 수화물은 검증 대상이 아니다(항차 화면과 같은 한 벌). 종전엔 안 넘겨 OBWH 수화물이 «풀·엠티 불일치», RZOR 수화물이 «자료별 대수 불일치» 로 매 항차 떴다.
        lugCount: shipLuggageCount(key), lugCns: diagLuggageCnsOf(v, key),
      }) || [];
      for (const a of alerts) {
        const label = DIAG_LABEL[a.code]; if (!label) continue;
        if (a.level !== 'warning' && a.level !== 'critical') continue;
        const cns = _cnsOf(a.details);
        add(a.code, label, Number(a.count) || cns.length || 1, [`${kr} ${String(a.msg || label).trim()}${/\d{4}/.test(String(a.msg || '')) ? '' : _tail(cns, 6)}`]);
      }
    } catch (e) { console.warn('[대기 화면] 자료 대조 실패', key, m, e); }
  }
  add('shift', '시프팅', shN, shN ? [`시프팅 ${shN}대 — 내렸다가 다시 싣는 컨이 있습니다. 양하·선적 대수와 따로 셉니다.`] : []);
  return out;
}

//  미르 브리핑 글 — 컨 자료가 있는 쪽은 그 쪽 브리핑(미르 답 그대로), 없으면 개요 브리핑.
export function idleBriefOf(key, v, voyages, flat = null, issues = null) {
  const cs = flat || flattenVoyages({ [key]: v });
  const parts = [];
  const isl = (issues || []).flatMap((x) => x.lines || []);
  if (isl.length) parts.push(`⚠ 특이사항 ${issues.length}가지\n${isl.map((l) => '  · ' + l).join('\n')}`);
  for (const [m, kr] of MODES) {
    if (!cs.some((x) => x._mode === m && x._ptk !== false)) continue;
    //  ★ 5.35 — 작업이 시작된 쪽은 지금 상황으로 말한다(검수사 2026-12-01 21:01 «양하가 끝났는데 양하브리핑이 남아있고 선적이 거의 끝나가는데 기본 브리핑이 유지»).
    //    다 끝난 쪽은 한 줄로 줄이고, 하는 중인 쪽은 남은 컨만으로 브리핑을 만든다(완료 = 미르와 같은 _comp).
    //    대수는 미르 «얼마나 남았어» 와 같은 한 벌(voyageCountsOf — 예약 칸과 그 칸을 채운 실번호를 둘 다 세지 않는다 · 평택분만). 감사 2026-12-01.
    const base = dropFilledBookingSlots(cs.filter((x) => x._mode === m || x._mode === 'transit'));
    let tot = base.filter((x) => x._mode === m && x._ptk !== false).length; let doneN = base.filter((x) => x._mode === m && x._ptk !== false && !!x._comp).length;
    try { const bm = ((voyageCountsOf(v, cs) || {}).byMode || {})[m]; if (bm && Number(bm.total) > 0) { tot = Number(bm.total); doneN = Number(bm.done) || 0; } } catch (e) { console.warn('[대기 화면] 진행 대수 읽기 실패', key, m, e); }
    if (doneN > 0 && doneN >= tot) { parts.push(`【${kr}】 완료 — 평택분 ${tot}대를 모두 마쳤습니다.`); continue; }
    const rest = doneN > 0 ? base.filter((x) => !(x._mode === m && x._comp)) : cs;
    const head = doneN > 0 ? `【${kr} — 남은 ${tot - doneN}대 · 완료 ${doneN} / ${tot}대】\n(아래는 남은 컨 기준입니다)` : `【${kr}】`;
    try {
      const a = answerOne(`${kr} 브리핑`, { voyageKey: key, voyage: v, info: v.info, mode: m, containers: rest, voyages });
      if (a && /평택분 컨테이너가 없어요/.test(a)) { const st = idleModeState(v, m); parts.push(`${doneN > 0 ? `【${kr} — 남은 ${tot - doneN}대 · 완료 ${doneN} / ${tot}대】` : `【${kr}】`}\n리스트 ${st.list}대 · EDI 대기 — 적부 자리와 상세 브리핑은 EDI 가 온 뒤에 나옵니다.`); continue; }
      if (a) parts.push(`${head}\n${String(a).replace(/\n+"[^\n]*상세 확인\s*$/, '').replace(/\n[^\n]*갱 배분 — 몇 갱인지 알려주세요[^\n]*/, '').trim()}`);
    } catch (e) { console.warn('[대기 화면] 브리핑 실패', key, m, e); }
  }
  if (parts.length) return parts.join('\n\n');
  try { return String(answerOne(`${(v.info || {}).vsl || ''} ${(v.info || {}).voy || ''} 브리핑`, { voyages }) || '').replace(/\n\(컨테이너 상세 브리핑은[^\n]*$/, '').trim(); }
  catch (e) { console.warn('[대기 화면] 개요 브리핑 실패', key, e); return ''; }
}

//  나간 배 — 터미널이 출항·완료로 적었거나 출항 예정이 여섯 시간 넘게 지났다(표식이 안 바뀐 지난 항차). 예정 목록에서 빼는 조건이자 «지금 마감할 배» 가 받는 조건 — 한 벌.
export function isIdleGone(info, sched, now = Date.now()) {
  const ts = String((info && info.terminalStatus) || '').trim().toLowerCase();
  if (ts === 'departed' || ts === 'done') return true;
  return !!(sched && sched.etdMs && sched.etdMs < now - 6 * 3600000);
}

//  대기 화면의 줄 — 출항·완료한 배는 빼고 일정 순(일정 모르는 배는 끝). working 에 든 키는 «작업 중» 으로 맨 위.
export function buildIdleRows(voyages, { schedOf = null, workingKeys = [], now = Date.now(), infoOf = null } = {}) {   // 5.69: infoOf — 선석을 보여도 되는지 거른 항차 정보(portMisMatch.shownInfo)
  const wk = new Set(workingKeys || []);
  const rows = [];
  for (const [key, v] of Object.entries(voyages || {})) {
    if (!v || !v.info || !v.info.vsl) continue;   // 정보가 빈 껍데기 항차는 줄을 만들지 않는다
    const info = v.info;
    const working = wk.has(key);
    let sched = {};
    try { sched = (schedOf && schedOf(info)) || {}; } catch (e) { console.warn('[대기 화면] 일정 읽기 실패', key, e); }
    if (!working && isIdleGone(info, sched, now)) continue;
    const modes = { discharge: idleModeState(v, 'discharge'), loading: idleModeState(v, 'loading') };
    const hasCn = modes.discharge.edi + modes.discharge.list + modes.loading.edi + modes.loading.list > 0;
    let flat = null, issues = [];
    if (hasCn) { try { flat = flattenVoyages({ [key]: v }); issues = idleIssuesOf(key, v, flat); } catch (e) { console.warn('[대기 화면] 특이사항 읽기 실패', key, e); } }
    rows.push({ key, vsl: info.vsl || key.split('_')[0], name: info.vslFull || '', voyD: info.voy_d || info.voy || '', voyL: info.voy_l || '',
      pier: info.pier || '', berth: ((infoOf ? infoOf(info) : info) || {}).berth || '', etaMs: sched.etaMs || null, etdMs: sched.etdMs || null,
      modes, issues, special: issues.length > 0, heavy: issues.reduce((s, x) => s + x.n, 0), working, _flat: flat });
  }
  const t = (r) => (r.etaMs == null ? Infinity : r.etaMs);
  rows.sort((a, b) => (a.working === b.working ? t(a) - t(b) || a.key.localeCompare(b.key) : a.working ? -1 : 1));
  return rows;
}
