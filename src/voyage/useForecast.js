// EDI 가 오기 전 예보 카드의 속 — 상태·훅·판정·저장 한 벌(옛·새 그림이 함께 씀). 그림은 문패(pages/voyageParts.jsx)가 고른다.
import React, { useState } from 'react';
import { forecastLegendOf } from '../utils.js';

// ── TallyOne 1.42: 예보 카드 (항차 상세 · 리스트 탭) ─────────────────────────
//   EDI 가 오기 전까지 카톡 예보를 **리스트 형식**으로 보여주고, 같이 온 그림을 붙인다.
//   EDI(ediContainers)가 하나라도 들어오면 스스로 사라진다 — 예보는 실자료를 이기지 않는다.
//   ⚠ '자료 도착' 판정은 ediContainers 로만 한다. _created 같은 메타 키를 도착으로 오인하면
//     예보가 영영 안 보인다(V9.02-01 에서 RZOR_R075E 로 겪은 일).
export default function useForecast({ voyage, mode, inspector = '' }) {
  const [zoom, setZoom] = useState(false);
  const f = voyage?.info?.forecast;
  if (!f) return null;
  if ((f.mode || 'loading') !== mode) return null;
  const sec = voyage?.[mode];
  if (sec && Object.keys(sec.ediContainers || {}).length) return null;

  //  ★ 5.12 (검수사 2026-11-18 «저렇게 보면 한눈에 들어 오지 않습니다. 플랜에 별첨3처럼 보여주고 옆에 별첨2처럼 화물종류별로 보여줘야합니다»):
  //    종전 «구분·규격·대수» 아홉 줄 목록을 플랜 별첨과 같은 두 표로 — 왼쪽 별첨3(규격별 F/E), 오른쪽 별첨2(화물 종류별). 접기는 utils.forecastLegendOf 한 벌(홈 «예상 N대» 와 같은 수).
  const lg = forecastLegendOf(voyage, mode);
  if (!lg && !f.image) return null;
  const sizes = ['20', '40', '45'];
  const th = 'py-1 px-1.5 font-bold text-dim-300 border border-line text-center';
  const td = 'py-1 px-1.5 border border-line text-center mono';
  const sz = (k) => `${k}'`;
  const feT = lg ? sizes.reduce((a, k) => ({ F: a.F + lg.fe[k].F, E: a.E + lg.fe[k].E }), { F: 0, E: 0 }) : null;
  const catT = lg ? sizes.reduce((a, k) => ({ ...a, [k]: lg.cargos.reduce((t, [, r]) => t + r[k], 0) }), {}) : null;
  return { mode, inspector, zoom, setZoom, f, lg, sizes, th, td, sz, feT, catT };
}
