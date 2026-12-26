// EDI 가 오기 전 예보 카드(옛·새가 함께 씀) — 그대로 옮김.
import React, { useState } from 'react';
import { forecastLegendOf } from '../utils.js';
import { canSeeKakaoRoom } from '../kakaoLive.js';

// ── TallyOne 1.42: 예보 카드 (항차 상세 · 리스트 탭) ─────────────────────────
//   EDI 가 오기 전까지 카톡 예보를 **리스트 형식**으로 보여주고, 같이 온 그림을 붙인다.
//   EDI(ediContainers)가 하나라도 들어오면 스스로 사라진다 — 예보는 실자료를 이기지 않는다.
//   ⚠ '자료 도착' 판정은 ediContainers 로만 한다. _created 같은 메타 키를 도착으로 오인하면
//     예보가 영영 안 보인다(V9.02-01 에서 RZOR_R075E 로 겪은 일).
export default function ForecastCard({ voyage, mode, inspector = '' }) {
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

  return (
    <div className="bg-ink-900 border border-dashed border-orange-600/60 rounded-pill p-3 mb-3" data-forecast-card={mode}>
      <div className="flex items-center gap-2 flex-wrap mb-2">
        <span className="text-sm font-black text-orange-300">
          📋 {mode === 'loading' ? '선적' : '양하'} 예보{f.voy ? ` · ${f.voy}` : ''}
        </span>
        {lg && <span className="text-sm2 font-black text-orange-200" data-forecast-n={lg.n}>예상 {lg.n}대{lg.teu ? ` · ${lg.teu}TEU` : ''}</span>}
        <span className="text-2xs text-dim-400 ml-auto">
          리스트(EDI)가 오면 이 카드는 사라지고 실자료로 바뀝니다
        </span>
      </div>

      {lg && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div data-forecast-fe="1">
            <div className="text-xs2 font-black text-dim-200 text-center mb-1">별첨3 · 규격별 F/E</div>
            <table className="w-full text-xs2 border-collapse">
              <thead><tr><th className={th}>규격</th><th className={th}>Full</th><th className={th}>Empty</th><th className={th}>계</th></tr></thead>
              <tbody>
                {sizes.map((k) => (
                  <tr key={k}>
                    <td className={`${td} font-bold text-dim-200`}>{sz(k)}</td>
                    <td className={`${td} text-emerald-300`}>{lg.fe[k].F}</td>
                    <td className={`${td} text-sky-300`}>{lg.fe[k].E}</td>
                    <td className={`${td} font-bold text-dim-100`}>{lg.fe[k].F + lg.fe[k].E}</td>
                  </tr>
                ))}
                <tr className="bg-ink-800/70">
                  <td className={`${td} font-black text-dim-100`}>합계</td>
                  <td className={`${td} font-black text-emerald-300`}>{feT.F}</td>
                  <td className={`${td} font-black text-sky-300`}>{feT.E}</td>
                  <td className={`${td} font-black text-orange-200`}>{lg.n}</td>
                </tr>
              </tbody>
            </table>
            {lg.emptyRf > 0 && <div className="text-2xs text-dim-400 mt-1" data-forecast-emptyrf={lg.emptyRf}>엠티 {feT.E}(일반 {feT.E - lg.emptyRf} · 리퍼 엠티 {lg.emptyRf})</div>}
          </div>
          <div data-forecast-cargo="1">
            <div className="text-xs2 font-black text-dim-200 text-center mb-1">별첨2 · 화물 종류별</div>
            <table className="w-full text-xs2 border-collapse">
              <thead><tr><th className={th}>종류</th>{sizes.map((k) => <th key={k} className={th}>{sz(k)}</th>)}<th className={th}>합계</th></tr></thead>
              <tbody>
                {lg.cargos.map(([cat, r]) => (
                  <tr key={cat}>
                    <td className={`${td} font-bold text-dim-200`}>{cat}</td>
                    {sizes.map((k) => <td key={k} className={`${td} text-dim-100`}>{r[k]}</td>)}
                    <td className={`${td} font-bold text-dim-100`}>{r.total}</td>
                  </tr>
                ))}
                <tr className="bg-ink-800/70">
                  <td className={`${td} font-black text-dim-100`}>합계</td>
                  {sizes.map((k) => <td key={k} className={`${td} font-black text-dim-100`}>{catT[k]}</td>)}
                  <td className={`${td} font-black text-orange-200`}>{lg.n}</td>
                </tr>
              </tbody>
            </table>
            {lg.lug > 0 && <div className="text-2xs text-violet-300 mt-1">수화물 {lg.lug}대는 따로 — 대수에 넣지 않았습니다.</div>}
          </div>
        </div>
      )}

      {f.image && (
        <div className="mt-2">
          <img src={f.image} alt="예보 그림" onClick={() => setZoom(true)}
            className="w-full rounded-pill border border-line bg-ink-950 object-contain max-h-72 cursor-zoom-in"/>
          <div className="text-2xs text-dim-400 mt-0.5">그림을 누르면 크게 봅니다</div>
        </div>
      )}
      {zoom && f.image && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-2" onClick={() => setZoom(false)}>
          <img src={f.image} alt="예보 그림 크게" className="max-w-full max-h-full object-contain"/>
        </div>
      )}

      {/* ★ 5.35-01 — 예보 원문(카톡 방 글)은 소유자·클로드만(kakaoLive.canSeeKakaoRoom 한 벌 · 검수사 2026-12-02 06:17 «절대 노출이 되면 안됩니다»). */}
      {f.raw && canSeeKakaoRoom(inspector) && (
        <details className="mt-2">
          <summary className="text-2xs text-dim-400 cursor-pointer">카톡 원문 보기</summary>
          <pre className="text-2xs text-dim-300 whitespace-pre-wrap mt-1 leading-relaxed">{f.raw}</pre>
        </details>
      )}
    </div>
  );
}
