// EDI 가 오기 전 예보 카드의 새 그림 — 훅·저장이 없다. 값은 문패(pages/voyageParts.jsx)가 속(voyage/useForecast.js)에서 받아 준다.
import React from 'react';
import { canSeeKakaoRoom } from '../kakaoLive.js';

export default function ForecastNew({ mode, inspector, zoom, setZoom, f, lg, sizes, th, td, sz, feT, catT }) {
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
