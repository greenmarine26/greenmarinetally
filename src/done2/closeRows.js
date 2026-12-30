// «지금 마감할 배» 고르기 — 다 끝난 열린 항차와, 덜 끝난 채 내려간 항차. 판정은 새로 만들지 않고 있는 한 벌을 부른다. 순수 함수다.
import { inspectorAllDone, autoCloseTimingOf, lastDoneAtOf } from '../utils.js';
import { isIdleGone } from '../chiefIdle.js';
import { lastCompletedAt } from '../boardCore.js';

const LEFT_WAIT_MS = 2 * 3600000;   // 밥 시간에 켜지지 않게 — 마지막 완료 뒤 두 시간(출항 표식이 있으면 바로)
const two = (x) => String(x).padStart(2, '0');
export function timeText(ts, now = Date.now()) {
  if (!ts) return '';
  const d = new Date(ts + 9 * 3600000), n = new Date(now + 9 * 3600000);
  const hm = `${two(d.getUTCHours())}:${two(d.getUTCMinutes())}`;
  return d.toISOString().slice(0, 10) === n.toISOString().slice(0, 10) ? hm : `${d.getUTCMonth() + 1}-${d.getUTCDate()} ${hm}`;
}

//  5.85-05 — 마감 텔리와 맞댄 결과의 글. 새 «끝난 배» 화면과 지금 화면(진행 줄)이 같은 말을 쓴다.
function diffText(tm) {
  const sides = [['양하', tm.d], ['선적', tm.l]]
    .filter(([, s]) => s && s.a != null && s.t != null && Number(s.a) !== Number(s.t))
    .map(([label, s]) => `${label} 앱 ${s.a} / 텔리 ${s.t}`);
  return `마감텔리와 다름 — ${sides.join(', ') || tm.why || '내용 확인 중'} · 자료를 찾는 중`;
}
const tallyWaitText = (t, now) => `마감텔리를 기다립니다 · 늦어도 ${timeText(t.dueAt, now)} 저절로 보관`;
/** 지금 화면의 진행 줄에 덧붙일 한 줄. 맞대는 중이 아니거나 저절로 보관과 상관없는 배면 빈 글. */
export function tallyLineOf(info, { now = Date.now(), hb = null, voyage = null } = {}) {
  const t = autoCloseTimingOf(info, { now, hb, lastAt: lastDoneAtOf(voyage) });
  if (t.why === 'tallyWait') return tallyWaitText(t, now);
  if (t.why === 'tallyDiff') return diffText(info.tallyMatch);
  return t.tallyOk ? '마감텔리와 같음' : '';
}

function doneText(info, chiefs, now, hb, lastAt) {
  const t = autoCloseTimingOf(info, { chiefs, now, hb, lastAt });
  const done = t.doneAt ? `${info.dischargeDoneAuto || info.loadingDoneAuto ? `앱이 ${timeText(t.doneAt, now)} 끝냄` : `${timeText(t.doneAt, now)} 검수 완료`}` : '';
  const head = t.tallyOk ? `${done} · 마감텔리와 같음` : done;
  switch (t.why) {
    case 'tallyWait': return `${head} · ${tallyWaitText(t, now)}`;
    case 'tallyDiff': return `${head} · ${diffText(info.tallyMatch)}`;
    case 'wait': return `${head} · 이대로 두면 ${timeText(t.dueAt, now)} 저절로 보관`;
    case 'due': return `${head} · 곧 저절로 보관`;
    case 'restored': return '되살린 배 · 저절로 보관되지 않습니다';
    case 'loadingVoyNotDone': return `선적 ${info.voy_l} 완료 표시가 없습니다 · 저절로 보관되지 않습니다`;
    case 'old': return '끝난 지 36시간이 지났습니다 · 저절로 보관되지 않습니다';
    default: return '끝난 때를 모릅니다 · 저절로 보관되지 않습니다';
  }
}

function leftText(v, st, last, now) {
  const data = ['discharge', 'loading'].some((m) => ['ediContainers', 'records', 'completed'].some((k) => Object.keys((v[m] && v[m][k]) || {}).length));
  if (!data) return '받은 자료 없음';
  if (!last) return '앱에서 확인한 것 없음';
  const left = [], seen = [['양하', st && st.dis], ['선적', st && st.loa]];
  for (const [label, s] of seen) if (s && s.total - s.done > 0) left.push(`${label} ${s.total - s.done}대 남음`);
  if (!left.length) {
    const shift = seen.reduce((n, [, s]) => n + (s ? Math.max(0, (s.workTotal - s.workDone) - (s.total - s.done)) : 0), 0);
    left.push(shift > 0 ? `시프팅 ${shift}대 남음` : '남은 컨 없음 · 완료 표시 없음');
  }
  return `${left.join(' · ')} · 마지막 확인 ${timeText(last, now)}`;
}

/** countOf(key, v) = 진행 줄의 대수 셈(progressCountsOf) · stats = 수석 화면의 voyageStats · boardKeys = 상황판에 있는 항차 · schedOf(info) = 일정. 다 끝난 배가 먼저다. */
export function closeRowsOf({ voyages, stats = [], boardKeys = [], chiefs = [], now = Date.now(), schedOf = null, countOf = null, hb = null }) {
  const onBoard = new Set(boardKeys);
  const byKey = new Map(stats.map((s) => [s.key, s]));
  const done = [], left = [];
  for (const [key, v] of Object.entries(voyages || {})) {
    const info = v && v.info;
    if (!info || !info.vsl) continue;
    const st = byKey.get(key);
    //  대수는 줄에 넣기로 한 항차만 센다(세는 값이 비싸다).
    const sidesOf = () => {
      const counts = countOf ? countOf(key, v) : null;   // 앞 판 진행 줄·표·마감텔리와 같은 수
      return [['discharge', '양하', counts ? counts.dis : st && st.dis && st.dis.total], ['loading', '선적', counts ? counts.lod : st && st.loa && st.loa.total]]
        .filter(([, , n]) => n > 0)
        .map(([mode, label, n]) => ({ mode, label, n, doneAt: info[`${mode}Done`] ? info[`${mode}DoneAt`] || 0 : 0 }));
    };
    const voy = [info.voy_d, info.voy_l].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).join('/') || info.voy || key.split('_').slice(1).join('_');
    const base = { key, vsl: info.vsl, voy };
    if (inspectorAllDone(v)) { done.push({ ...base, sides: sidesOf(), kind: 'done', text: doneText(info, chiefs, now, hb, lastDoneAtOf(v)), at: Math.max(info.dischargeDoneAt || 0, info.loadingDoneAt || 0, info.inspectorDoneAt || 0) }); continue; }
    if (onBoard.has(key)) continue;
    let sched = {};
    try { sched = (schedOf && schedOf(info)) || {}; } catch (e) { console.warn('[끝난 배] 일정 읽기 실패', key, e); }
    const last = lastCompletedAt(v);
    if (!(isIdleGone(info, sched, now) || (last && now - last >= LEFT_WAIT_MS))) continue;
    left.push({ ...base, sides: sidesOf(), kind: 'left', text: leftText(v, st, last, now), at: last });
  }
  const order = (a, b) => b.at - a.at || a.key.localeCompare(b.key);
  return [...done.sort(order), ...left.sort(order)];
}
