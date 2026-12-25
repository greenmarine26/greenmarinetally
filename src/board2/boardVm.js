// 배 한 척의 자료를 수석 상황판 새 화면의 글로 옮긴다(설계 1-3). 순수 함수 — 세지 않고 있는 함수가 준 답을 옮기기만 한다.
import { voyPairOf, lastCompletedAt, stoppedTextOf, rampTextOf } from '../boardCore.js';
import { craneCountOf, reportFootText, mgnCountsOf } from '../utils.js';
import { shownInfo } from '../portMisMatch.js';
import { termAggOf } from '../termBoard.js';
import { workMinutesBetween, isNoRestShip } from '../workShift.js';

const KO = { discharge: '양하', loading: '선적' };
const hm = (t) => { if (!t) return ''; const d = new Date(t); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const minAgo = (t, now) => { const m = Math.floor((now - t) / 60000); return m < 1 ? '방금' : m < 60 ? `${m}분 전` : `${Math.floor(m / 60)}시간 전`; };

export function sideOf(mode, st, voyage) {
  const total = Number(st?.total) || 0, done = Number(st?.done) || 0, left = Math.max(0, total - done);
  return { mode, total, done, left, state: done === 0 ? 'wait' : left === 0 ? 'end' : 'run', endAt: left === 0 && total > 0 ? lastCompletedAt(voyage, mode) : 0,
    extra: Number(st?.extra) || 0, forecast: !!st?.forecastEdi, missing: st?.forecastEdi ? 0 : Number(st?.missing) || 0 };
}

//  «이 속도면 N시쯤» — 하나라도 걸리면 ''(설계 2-2의 일곱 조건). eta = mir.voyageEtaOf 의 답.
export function etaTextOf(eta, { sides = [], voyage = null, lastAt = 0, now = Date.now(), pier = '', termView = false, departed = false, collectorDown = false } = {}) {
  if (!eta || eta.kind !== 'eta') return '';   // 4 갱 수를 물어야 함 · 5 속도를 못 잼
  if (!(eta.workMin <= 120)) return '';   // 1 남은 시간 두 시간 초과
  if (sides.some((s) => s.total > 0 && s.state === 'wait')) return '';   // 2 시작하지 않은 방향
  if (!lastAt || workMinutesBetween(lastAt, now, pier || 'PCTC', { noRest: isNoRestShip(voyage?.info || {}) }) > 15) return '';   // 3 마지막 완료 뒤 실작업 15분
  if (!(eta.doneCount >= 10)) return '';   // 5
  if (eta.collecting || sides.some((s) => s.forecast)) return '';   // 6
  if (termView || departed || collectorDown) return '';   // 7
  const d = new Date(Math.round(eta.etaMs / 1800000) * 1800000);
  if (d.getTime() <= now) return '곧 끝남';   // 지난 시각은 말하지 않는다
  return `이 속도면 ${d.getHours()}시${d.getMinutes() ? ' 반' : ''}쯤`;
}

function cranesOf(list, now) {
  return (list || []).map((c) => {
    const k = craneCountOf(c);
    const rest = k.word === '작업' ? 0 : k.total - k.n;
    const live = c.src === 'live';
    return { no: c.no, name: c.name || '', ai: !c.name || !!c.nameAi, bay: c.bay && /\d/.test(String(c.bay)) ? String(Number(c.bay) || c.bay) : '', noPos: c.qc ? '자리 없음(동방)' : '베이 모름',
      ago: live ? '앱 접속' : c.lastAt ? minAgo(c.lastAt, now) : '', old: !live && now - (c.lastAt || 0) >= 10 * 60000,
      text: k.text, sub: rest > 0 ? `${k.word === '선적' ? '양하' : '선적'} ${rest}` : '',
      fold: (c.fold || []).map((f) => `${f.from}호기 ${f.n} 포함`).join(' '), relab: c.relab?.n > 0 ? `입력과 다름 ${c.relab.n}` : '' };
  });
}

//  o = { key, voyage, row(boardRows 한 줄), view(craneViewOf 답), stopped, ramp, portMisData, workers, standby, chiefs, aiCrew, showAi, crewHead,
//        lastReport, alerts, swap(mfnSwapSuspectsOf 답), keyCount(키자리 의심 수), eta(voyageEtaOf 답), pier, now, departed, collectorDown }
export function shipVmOf(o) {
  const { key, voyage, row, view = { kind: 'none', boxes: [], bays: [] }, now = Date.now() } = o;
  const info = row?.info || voyage?.info || {};
  const sides = [['discharge', row?.dis], ['loading', row?.loa]].map(([m, st]) => sideOf(m, st, voyage)).filter((s) => s.total > 0);
  const departed = !!(o.departed ?? row?._departed);
  const warns = [];
  const pairs = o.swap?.pairs || [];
  if (pairs.length) {   // 지금 화면 알림 첫 줄과 같은 갈래 — 확정 · 맞바꿈 · MGN 후보를 갈라 센다
    const c = mgnCountsOf(pairs);
    const text = [c.conf ? `MGN ${c.conf}대 확정` : '', c.swap ? `${c.conf ? '맞바꿈' : '맞바꿈 의심'} ${c.swap}건` : '', c.cand ? `MGN 후보 ${c.cand}` : ''].filter(Boolean).join(' · ');
    warns.push({ kind: 'swap', text, blink: true });
  }
  if (o.keyCount > 0) warns.push({ kind: 'key', text: `키자리 의심 ${o.keyCount}대${o.keyCns?.length ? ` ${o.keyCns.slice(0, 2).join(' · ')}` : ''}`, blink: false });
  const health = o.health || [];   // 지금 화면 «검증 필요» 와 같은 깃발(health.voyageHealth)
  if (health.length) warns.push({ kind: 'health', text: `검증 필요 — ${health[0]}${health.length > 1 ? ` 외 ${health.length - 1}` : ''}`, blink: false });
  const missing = sides.reduce((a, s) => a + s.missing, 0);
  if (missing > 0) warns.push({ kind: 'missing', text: `누락 ${missing}`, blink: false });
  if (sides.some((s) => s.forecast)) warns.push({ kind: 'forecast', text: '예상EDI', blink: false });
  const workers = o.workers || [], standby = o.standby || [], chiefs = o.chiefs || [];
  const names = [
    ...workers.map((w) => ({ name: w.name, tag: '' })),
    ...chiefs.map((n) => ({ name: n, tag: '수석' })),
    ...standby.map((n) => ({ name: n, tag: '대기' })),
    ...(o.showAi ? (o.aiCrew || []).filter((n) => !standby.includes(n) && !chiefs.includes(n) && !workers.some((w) => w.name === n)).map((n) => ({ name: n, tag: 'AI 대기' })) : []),
  ];
  const lastApp = view.lastApp || 0;
  const term = view.kind === 'term' ? termAggOf(info, now) : null;
  const note = view.kind === 'bays' ? '호기는 안 옴' : view.kind === 'term' ? (view.appStale && lastApp ? `앱 입력 ${minAgo(lastApp, now)}` : '') : view.kind === 'none' ? '아직 완료가 없습니다' : '';
  const lastAt = lastCompletedAt(voyage);
  const total = Number(row?.totalAll) || 0, done = Number(row?.totalDone) || 0;
  return {
    key, vsl: info.vsl || '', carrier: info.carrier || '', voyPair: voyPairOf(info), berth: shownInfo(o.portMisData || null, info)?.berth || '', departed,
    sides, shift: row?.shift && row.shift.n > 0 ? row.shift : null, warns,
    crew: { n: o.crewHead?.n || 0, names },
    view: { kind: view.kind, stale: !!view.appStale, note, cranes: view.kind === 'crane' ? cranesOf(view.boxes, now) : [],
      bays: view.kind === 'bays' ? view.bays.map((b) => ({ bay: b.bay, mode: b.mode, text: `${KO[b.mode] || ''} ${b.n}대`, ago: b.lastAt ? minAgo(b.lastAt, now) : '' })) : [],
      term: term ? `터미널 남은 양하 ${term.dis.rest} · 선적 ${term.lod.rest}` : '', lastApp },
    stopped: (o.stopped || []).map((c) => stoppedTextOf(c, now)), ramp: (o.ramp || []).map(rampTextOf),
    pace: { last60: Number(o.eta?.last60) || 0, eta: etaTextOf(o.eta, { sides, voyage, lastAt, now, pier: o.pier || info.pier, termView: view.kind === 'term', departed, collectorDown: !!o.collectorDown }) },
    foot: { done, all: total, pct: total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0, damage: o.alerts?.damage || 0, sealError: o.alerts?.sealError || 0,
      report: o.lastReport ? reportFootText(o.lastReport, now) : '' },
  };
}
//  오늘이 아닌 시각에는 날을 붙인다 — «어제 17:20» · 그보다 앞이면 «12/10 17:20». dayOf 는 날 말만(오늘이면 '').
export function dayOf(t, now) {
  if (!t) return '';
  const d = new Date(t), n = new Date(now);
  const days = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
  return days === 0 ? '' : days === 1 ? '어제' : `${d.getMonth() + 1}/${d.getDate()}`;
}
export const dayHm = (t, now) => (t ? [dayOf(t, now), hm(t)].filter(Boolean).join(' ') : '');
export const endTextOf = (s, now = Date.now(), word = '끝') => (s.state === 'end' ? `${KO[s.mode]} ${s.total} ${word}${s.endAt ? ` ${dayHm(s.endAt, now)}` : ''}${s.extra > 0 ? ` +${s.extra} 초과` : ''}` : '');
//  시프팅 실음이 남았으면 다 끝난 것이 아니다 — 평택분만 끝났다고 말한다.
export const endWordOf = (vm) => (vm.shift && vm.shift.in < vm.shift.n ? '평택분 끝' : '끝');
export const shiftTextOf = (vm) => (vm.shift ? `◆ 시프팅 ${vm.shift.n} — 내림 ${vm.shift.out}/${vm.shift.n} · 실음 ${vm.shift.in}/${vm.shift.n}` : '');
