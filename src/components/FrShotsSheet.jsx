// FR 사진 세 칸 창 — 갱 넘을 때 · 차 위 측면 · 차 위 후면. 칸마다 찍기·앨범, 석 장 한 번에 고르기, 칸 바꾸기. 덜 찍어도 아무것도 막지 않는다
import React, { useEffect, useRef, useState } from 'react';
import { X, Camera, Loader } from 'lucide-react';
import CnText from './CnText.jsx';
import { compressPhoto } from './ISO403PhotoModal.jsx';
import { fbSaveFrPhoto, fbArrangeFrPhoto, fbGetDamagePhoto } from '../firebase.js';
import { normalizeReportPhoto } from '../kakaoShare.js';
import { FR_SLOTS, frShotViewsOf, frArrange, frCountText } from '../bbCargo.js';

const _empty = { extra: [] };

export default function FrShotsSheet({ c, sec, voyageKey, mode, inspector, mates = [], bb, onClose }) {
  const view = frShotViewsOf(sec).get(c.cn) || _empty;
  const latest = useRef(view); latest.current = view;
  const secRef = useRef(sec); secRef.current = sec;
  const [images, setImages] = useState({});   // ts → 사진 글 ('' = 못 읽음)
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [big, setBig] = useState(0);
  const cns = [c.cn, ...mates];
  const all = FR_SLOTS.map(([k]) => view[k]).concat(view.extra).filter(Boolean);
  const wanted = all.map((x) => x.ts).join(',');
  useEffect(() => {
    let off = false;
    for (const x of all) {
      if (images[x.ts]) continue;
      fbGetDamagePhoto(voyageKey, x.ts)
        .then((p) => { if (!off) setImages((m) => ({ ...m, [x.ts]: m[x.ts] || (p && p.data) || '' })); })
        .catch((e) => { console.warn('[FR 사진] 읽기 실패', x.ts, e); if (!off) setImages((m) => ({ ...m, [x.ts]: m[x.ts] || '' })); });
    }
    return () => { off = true; };
  }, [wanted, voyageKey]);   // eslint-disable-line react-hooks/exhaustive-deps

  const put = async (slot, file0) => {
    const data = await compressPhoto(await normalizeReportPhoto(file0));
    const ts = await fbSaveFrPhoto(voyageKey, mode, cns, data, inspector, bb ? 'bb' : 'fr', slot);
    setImages((m) => ({ ...m, [ts]: data }));
  };
  const pick = async (e, slot) => {
    const files = [...(e.target.files || [])];
    e.target.value = '';
    if (!files.length || busy) return;
    if (!inspector) { setError('검수원을 먼저 선택하세요'); return; }
    setError('');
    const used = new Set();
    let done = 0, left = 0;
    try {
      for (const file of files) {
        //  한 번에 고른 것은 빈 칸에 차례로 — 그 사이 다른 폰이 채운 칸은 건너뛴다.
        const to = slot || (FR_SLOTS.find(([k]) => !used.has(k) && !latest.current[k]) || [])[0];
        if (!to) { left += 1; continue; }
        used.add(to);
        setBusy(`${done + 1}번째 사진 저장 중…`);
        await put(to, file);
        done += 1;
      }
      if (left) setError(`빈 칸이 모자라 ${done}장만 넣었습니다(${left}장은 넣지 않았습니다).`);
    } catch (x) {
      console.warn('[FR 사진] 저장 실패', c.cn, x);
      setError(`저장 실패${done ? `(${done}장은 들어갔습니다)` : ''} — ${x?.message || x}`);
    } finally { setBusy(''); }
  };
  const move = async (ts, to) => {
    if (busy) return;
    if (!inspector) { setError('검수원을 먼저 선택하세요'); return; }
    setError(''); setBusy('칸 바꾸는 중…');
    try {
      const views = frShotViewsOf(secRef.current), moves = {};
      for (const cn of cns) Object.assign(moves, frArrange(cn, views.get(cn), ts, to) || {});
      await fbArrangeFrPhoto(voyageKey, mode, moves);
    } catch (x) { console.warn('[FR 사진] 칸 바꾸기 실패', c.cn, x); setError(`칸을 바꾸지 못했습니다 — ${x?.message || x}`); }
    finally { setBusy(''); }
  };

  const thumb = (x) => (images[x.ts]
    ? <button type="button" onClick={() => setBig(x.ts)} className="block w-full"><img src={images[x.ts]} alt="FR 사진" className="w-full h-40 object-contain bg-black rounded border border-line"/></button>
    : <div className="h-40 bg-ink-900 rounded flex items-center justify-center text-xs text-dim-300">{images[x.ts] === '' ? '사진을 못 읽었습니다' : <Loader className="w-6 h-6 animate-spin"/>}</div>);
  const moveRow = (x, from) => (
    <div className="flex items-center gap-1 flex-wrap">
      <span className="text-2xs text-dim-300">{from ? '칸 바꾸기' : '어느 칸'}</span>
      {FR_SLOTS.filter(([k]) => k !== from).map(([k, label]) => (
        <button key={k} type="button" data-fr-move={k} disabled={!!busy} onClick={() => move(x.ts, k)}
          className="min-h-[36px] px-2 py-1 bg-ink-750 hover:bg-ink-700 text-dim-100 rounded text-2xs font-bold disabled:opacity-50">{label} 로</button>
      ))}
    </div>
  );
  const who = (x) => (x.by ? <span className="text-2xs text-emerald-300/90">{x.by}</span> : null);

  return (
    <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center bg-black/85 p-0 md:p-4" onClick={onClose}>
      <div data-fr-shots={c.cn} className="bg-ink-900 border-2 border-blue-700 rounded-t-2xl md:rounded-card w-full max-w-lg md:max-w-4xl max-h-[95vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 z-10 bg-blue-950 border-b border-blue-800 px-4 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="font-black text-blue-100">📷 {bb ? 'BB 화물 사진' : 'FR 사진'} <CnText cn={c.cn}/></div>
            <div data-fr-shots-count="1" className="text-xs font-bold text-amber-200 break-keep">{frCountText(view)}</div>
          </div>
          <button onClick={onClose} aria-label="닫기" className="p-2 hover:bg-blue-900 rounded"><X className="w-5 h-5 text-blue-200"/></button>
        </div>
        <div className="p-3 space-y-3">
          {mates.length > 0 && <div className="text-xs text-dim-200 break-keep">사진과 칸은 {cns.join(' · ')} 에 함께 붙습니다.</div>}
          {error && <div role="alert" className="px-3 py-2 bg-red-950/50 border border-red-700/50 rounded text-xs text-red-200 font-bold">⚠️ {error}</div>}
          {busy && <div className="px-3 py-2 bg-blue-950/60 rounded text-xs text-blue-200 font-bold">{busy}</div>}
          {FR_SLOTS.some(([k]) => !view[k]) && (
            <label className={`block w-full min-h-[48px] py-3 text-center bg-ink-750 hover:bg-ink-700 text-dim-100 rounded-pill font-bold text-sm cursor-pointer ${busy ? 'opacity-50 pointer-events-none' : ''}`}>
              🖼 앨범에서 한 번에 고르기 (석 장까지)
              <input data-fr-pick="all" type="file" accept="image/*" multiple disabled={!!busy} onChange={(e) => pick(e, '')} className="hidden"/>
            </label>
          )}
          <div className="grid gap-3 md:grid-cols-3">
            {FR_SLOTS.map(([k, label]) => {
              const x = view[k];
              return (
                <div key={k} data-fr-slot={k} data-fr-slot-ts={x ? x.ts : ''} className={`rounded-pill p-2 space-y-2 border ${x ? 'bg-ink-800 border-emerald-700/60' : 'bg-ink-800 border-dashed border-amber-600/70'}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-black text-dim-100">{label}</span>
                    {x ? who(x) : <span className="text-2xs font-bold text-amber-300">없음</span>}
                  </div>
                  {x && thumb(x)}
                  <div className="flex gap-2">
                    <label className={`flex-1 min-h-[44px] py-2.5 text-center bg-blue-700 hover:bg-blue-600 text-white rounded font-bold text-sm cursor-pointer flex items-center justify-center gap-1 ${busy ? 'opacity-50 pointer-events-none' : ''}`}>
                      <Camera className="w-4 h-4"/>{x ? '다시 찍기' : '찍기'}
                      <input data-fr-pick={`cam-${k}`} type="file" accept="image/*" capture="environment" disabled={!!busy} onChange={(e) => pick(e, k)} className="hidden"/>
                    </label>
                    <label className={`flex-1 min-h-[44px] py-2.5 text-center bg-ink-750 hover:bg-ink-700 text-dim-100 rounded font-bold text-sm cursor-pointer flex items-center justify-center ${busy ? 'opacity-50 pointer-events-none' : ''}`}>
                      🖼 앨범
                      <input data-fr-pick={`album-${k}`} type="file" accept="image/*" disabled={!!busy} onChange={(e) => pick(e, k)} className="hidden"/>
                    </label>
                  </div>
                  {x && moveRow(x, k)}
                </div>
              );
            })}
          </div>
          {view.extra.length > 0 && (
            <div data-fr-loose={view.extra.length} className="space-y-2">
              <div className="text-xs font-bold text-dim-100">칸을 안 정한 사진 {view.extra.length}장</div>
              <div className="grid gap-3 md:grid-cols-3">
                {view.extra.map((x) => (
                  <div key={x.ts} className="bg-ink-800 rounded-pill p-2 space-y-2">{thumb(x)}{who(x)}{moveRow(x, '')}</div>
                ))}
              </div>
            </div>
          )}
          <div className="text-xxs text-dim-300 leading-relaxed break-keep">사진이 덜 있어도 확인·BB 등록·작업 보고·마감은 그대로 됩니다.{!inspector && <span className="block text-amber-400">⚠️ 검수원을 먼저 선택하세요.</span>}</div>
        </div>
        <div className="sticky bottom-0 bg-ink-900 border-t border-line p-3" style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))' }}>
          <button onClick={onClose} className="w-full py-3 bg-emerald-700 hover:bg-emerald-600 text-white rounded-pill font-bold">닫기</button>
        </div>
      </div>
      {big > 0 && images[big] && (
        <div className="fixed inset-0 z-[70] bg-black/95 flex items-center justify-center p-2" onClick={(e) => { e.stopPropagation(); setBig(0); }}>
          <img src={images[big]} alt="FR 사진 크게" className="max-w-full max-h-full object-contain"/>
        </div>
      )}
    </div>
  );
}
