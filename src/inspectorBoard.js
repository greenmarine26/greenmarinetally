// 역할: 수석 상황판 «검수원 활동»의 셈 — 지금 항차에 오늘 보관소로 넘어간 항차를 더해 사람별 «오늘»·«지금 있는 배» 대수를 낸다(순수 함수).
//   «오늘» = 한국 시각 0시부터의 달력 하루. «지금 있는 배»(total·dis·loa) = 지금 항차만. 묶음 나머지(_bundleOf)는 뺀다.
//   이름은 utils.completedByLabel 한 벌. 그 답이 «터미널 반영»·«마감 EDI 적용»·빈 글이면 사람 줄에 넣지 않고 noName 으로 센다.
import { completedByLabel, TERM_DONE_LABEL, EDI_DONE_LABEL } from './utils.js';

const KST = 9 * 3600000;
/** 한국 시각 오늘 0시(ms) — 기기 시간대와 무관 */
export function kstDayStart(now = Date.now()) {
  return Math.floor((now + KST) / 86400000) * 86400000 - KST;
}

/** 지금 항차에서 사라진(보관된) 항차의 완료 기록만 쥐어 둔다. 다시 나타나면 놓는다. 바뀐 것이 없으면 gone 그대로. */
export function keepGoneVoyages(prev, next, gone) {
  const now = next || {};
  let out = gone || {};
  const own = () => { if (out === gone || !gone) out = { ...out }; };
  for (const [k, v] of Object.entries(prev || {})) {
    if (now[k] || !v) continue;
    own();
    out[k] = { info: v.info || {}, discharge: { completed: v.discharge?.completed || {} }, loading: { completed: v.loading?.completed || {} } };
  }
  for (const k of Object.keys(out)) if (now[k]) { own(); delete out[k]; }
  return out;
}

/** live = 지금 항차 · gone = 방금 사라진 항차 · archived = 오늘 보관소에서 읽은 항차. 같은 항차 열쇠는 한 번만 센다(지금 것 > 보관소 것 > 쥐고 있던 것). */
export function inspectorWorkOf({ live, gone, archived, now = Date.now() } = {}) {
  const day0 = kstDayStart(now);
  const people = {};
  const noName = { total: 0, today: 0 };
  const all = { ...(gone || {}), ...(archived || {}), ...(live || {}) };
  for (const [key, v] of Object.entries(all)) {
    const here = !!(live && live[key]);
    for (const mode of ['discharge', 'loading']) {
      for (const rec of Object.values(v?.[mode]?.completed || {})) {
        if (!rec || rec._bundleOf) continue;   // 5.47: 묶음 나머지(대표번호를 따라 보인 완료)는 뺀다 — 묶음 1대
        const at = Number(rec.at) || 0, today = at >= day0;
        if (!here && !today) continue;   // 보관한 항차는 «오늘» 에만 든다
        const name = completedByLabel(rec, v.info || null);
        if (!name || name === TERM_DONE_LABEL || name === EDI_DONE_LABEL) {
          if (here) noName.total++;
          if (today) noName.today++;
          continue;
        }
        const p = people[name] || (people[name] = { name, total: 0, today: 0, lastAt: 0, dis: 0, loa: 0 });
        if (here) { p.total++; if (mode === 'discharge') p.dis++; else p.loa++; }
        if (today) p.today++;
        if (at > p.lastAt) p.lastAt = at;
      }
    }
  }
  return { people, noName };
}
