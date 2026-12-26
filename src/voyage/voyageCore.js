// 항차 화면의 셈(속) — 검증 상자에 넘길 사본(vbListsOf)과 «알릴 것» 줄(noticeOf). 문패가 주의 상자 다음에 부른다(departInfo).
import { keySuspectsOf } from '../keySlots.js';
import { shiftSplitOf } from '../utils.js';
import { validationRowsOf, planCompareOf } from '../components/ValidationBox.jsx';
import { bookingFillOfSec, keepOnboardOf } from '../utils.js';
import { mfnItemsOf } from '../utils.js';
import { forecastLegendOf } from '../utils.js';
import { liveHoldOf, ckBadOf, termFixOf, madeOnlyLeftOf, cancelSuspOf } from '../utils.js';
import { diagListRowCount } from '../diagnostics.js';
import { shipOpMapper } from '../data/tallyFormats.js';
import { noticesOf } from '../find2/noticeCore.js';
import { voyageSummaryOf } from '../components/VoyageSummaryCard.jsx';

//  검증 상자에 넘길 EDI·리스트 사본(배별 선사 별칭) — 검수 목록과 «알릴 것» 판이 같이 쓴다.
export function vbListsOf(ediMap, recMap, vsl) {
  const edi = Object.values(ediMap), rec = Object.values(recMap);
  const sp = shipOpMapper(String(vsl || '').toUpperCase(), [...edi.map((c) => c && c.op), ...rec.map((r) => r && r.op)]);
  const list = (arr) => arr.map((c) => {
    if (!c || !c.op) return c;
    const o = sp(c.op);
    return o === c.op ? c : { ...c, op: o };
  });
  return { edi: list(edi), rec: list(rec) };
}

export function noticeOf(v, departInfo) {
  const { voyageKey, voyage, mode, findUi, _sideCanc, sec, recMap, shiftingList, containers, rfSummary, rfSkipShip, esealInfo, diagAlerts, bundleRestCns } = v;
  //  «알릴 것» — 상자와 같은 판정 함수의 값을 noticesOf 한 벌에 넣는다. 끈 화면에서는 부르지 않는다.
  let notice = null, findValid = null;
  if (findUi) {
    try {
      const sum = voyageSummaryOf(voyage, mode, shiftSplitOf(voyageKey || voyage?.info?.vsl || '', voyage));
      const lh = liveHoldOf(voyage, mode);
      const keys = mode === 'discharge' ? keySuspectsOf(voyage) : null;
      const recs = Object.values(recMap);
      if (containers.length || (mode === 'loading' && voyage?.catosPlan?.load)) {   // 컨 자료가 없어도 «선적 예정 ↔ 리스트» 대조는 판에 보여야 줄의 대수가 열린다
        const ls = vbListsOf(sec.ediContainers || {}, recMap, voyage?.info?.vsl);
        findValid = ls;
      }
      const v = findValid && validationRowsOf({ ediContainers: findValid.edi, records: findValid.rec, mode, shiftingList, dischargeEdi: voyage?.discharge?.ediContainers || null,
        bookingFill: bookingFillOfSec(sec, mode), keepOnboard: mode === 'discharge' ? keepOnboardOf(voyage) : null, mfnCns: mode === 'discharge' ? Object.keys(mfnItemsOf(voyage)) : null, bundleRestCns });
      const pc = planCompareOf(mode, mode === 'loading' ? (voyage?.catosPlan?.load || null) : null, recs);
      const pp = mode === 'loading' ? voyage?.loading?.prePlan?.state : '';
      const fc = voyage?.info?.forecast;
      const hasFc = !!fc && (fc.mode || 'loading') === mode && !Object.keys(sec.ediContainers || {}).length;
      notice = noticesOf({
        cancelled: _sideCanc, hasData: containers.length > 0, summary: sum, depart: departInfo,
        keySuspectN: keys ? keys.suspects.size : 0, keyDoubtN: keys && lh ? [...keys.doubts].filter((cn) => lh.cns.includes(cn)).length : 0,
        liveHold: lh, ckBad: ckBadOf(voyage, mode), madeLeft: madeOnlyLeftOf(voyage, mode), cancelSusp: cancelSuspOf(voyage, mode), termFix: termFixOf(voyage, mode),
        prePlan: pp === 'pending' || pp === 'pending_pdf', rf: rfSummary.total > 0 ? rfSummary : null, rfSkip: rfSkipShip, alerts: diagAlerts,
        valid: v || pc ? { missing: v ? v.missingCount : 0, extra: v ? v.extraCount : 0, listOnly: pc ? pc.listOnly.length : 0, planOnly: pc ? pc.planOnly.length : 0 } : null,
        esealMissing: mode === 'loading' && !!esealInfo && !esealInfo.ranges.length, lugN: containers.filter((c) => c._deckOnly).length,
        mfnN: mode === 'discharge' ? containers.filter((c) => c._mfn).length : 0, forecastN: hasFc ? (forecastLegendOf(voyage, mode)?.n || 0) : null,
      });
      if (notice.line === '알릴 것 없음' && containers.length && !diagListRowCount(recMap)) notice = { ...notice, line: '알릴 것 없음 · 비교할 리스트 없음' };
    } catch (e) { console.warn('[5.73] 알릴 것 셈 실패', e); }
  }
  return { notice, findValid };
}
