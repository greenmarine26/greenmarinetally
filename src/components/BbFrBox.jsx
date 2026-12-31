// BB 화물 등록·되돌리기와 «FR 사진이 필요합니다»(5.67) — 컨 상세 상자 하나와 확인 직후 짧은 알림. 판정은 utils.needsFrPhoto · bbCargo.js 한 벌, 어디서도 작업을 막지 않는다
import React, { useEffect, useMemo, useState } from 'react';
import { Camera, RotateCcw } from 'lucide-react';
import CnText from './CnText.jsx';
import ISO403PhotoModal from './ISO403PhotoModal.jsx';
import FrShotsSheet from './FrShotsSheet.jsx';
import { fbSetBbFull, fbClearBbFull } from '../firebase.js';
import { isFlatRackContainer, isValidCn, needsFrPhoto, isFrPhotoMissing, fmtPos } from '../utils.js';
import { bbMatesOf, bbPartnersOf, bbLive, frRowOf, frCountText } from '../bbCargo.js';

export const FR_PHOTO_TEXT = '📷 FR — 사진이 필요합니다';
const _when = (ts) => { if (!ts) return ''; const d = new Date(ts), p = (n) => String(n).padStart(2, '0'); return `${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };

export default function BbFrBox({ c, voyage, voyageKey, mode, inspector, askConfirm }) {
  const [open, setOpen] = useState('');        // '' | 'bb'(등록) | 'photo'(사진 붙이기)
  const [picked, setPicked] = useState([]);    // 같은 화물에 함께 쓴 다른 FR
  const [undoing, setUndoing] = useState(false);
  const sec = voyage && voyage[mode];
  const isFr = !!(c && isValidCn(c.cn) && isFlatRackContainer(c));
  const partners = useMemo(() => (isFr && mode === 'loading' ? bbPartnersOf(sec, c.cn) : []), [isFr, mode, sec, c]);
  if (!isFr) return null;
  const bb = c._bbOn || null;
  const canBb = mode === 'loading' && !bb && String(c.fe || '').toUpperCase() === 'E';
  const need = needsFrPhoto(c), missing = isFrPhotoMissing(c);
  if (!canBb && !bb && !need) return null;
  const mates = bb ? bb.cns.filter((x) => x !== c.cn) : [];
  const cns = [c.cn, ...picked.filter((x) => partners.some((p) => p.cn === x))];
  const start = (what) => { if (!inspector) { alert('검수원을 먼저 선택하세요'); return; } if (what === 'bb') setPicked(bbMatesOf(sec, c.cn)); setOpen(what); };
  const undo = () => {
    if (!inspector) { alert('검수원을 먼저 선택하세요'); return; }
    askConfirm({
      title: 'BB 화물 등록 되돌리기',
      message: `${[c.cn, ...mates].join('\n')}\n\n등록을 되돌리면 다시 엠티로 셉니다. 사진 원본과 등록 기록은 남습니다.`,
      confirmLabel: '되돌리기', cancelLabel: '그대로 두기', danger: true,
      onConfirm: async () => {
        setUndoing(true);
        try { await fbClearBbFull(voyageKey, c.cn, inspector, [c.cn, ...mates]); }
        catch (e) { console.warn('[5.67 BB 화물] 되돌리기 실패', c.cn, e); if (!e?.viewOnly) alert('되돌리지 못했습니다 — ' + (e?.message || e)); }
        finally { setUndoing(false); }
      },
    });
  };
  const spec = open === 'bb' ? {
    title: 'BB 화물 — 벌크 실림',
    guide: '벌크를 올린 사진을 붙여 주세요. 사진이 없어도 등록됩니다. 나중에 이 화면에서 붙일 수 있습니다.',
    photoOptional: true,
    save: (photo) => fbSetBbFull(voyageKey, cns, inspector, photo || ''),
    saveLabel: (has) => `${cns.length}대 풀로 등록${has ? '' : ' (사진 없이)'}`,
    extra: (
      <div data-bb-partners={partners.length} className="bg-ink-800 rounded-pill p-3 space-y-1.5">
        <div className="text-xs font-bold text-dim-100">이 화물에 함께 쓴 FR 을 골라 주세요</div>
        {partners.length === 0 && <div className="text-xs text-dim-300">다른 엠티 FR 이 없습니다.</div>}
        {partners.map((p) => {
          const on = picked.includes(p.cn);
          return (
            <button key={p.cn} type="button" data-bb-pick={p.cn} aria-pressed={on} onClick={() => setPicked((a) => (on ? a.filter((x) => x !== p.cn) : [...a, p.cn]))}
              className={`w-full px-3 py-2.5 rounded border text-left text-sm font-bold flex items-center justify-between gap-2 ${on ? 'bg-emerald-900 border-emerald-500 text-emerald-100' : 'bg-ink-900 border-line text-dim-100'}`}>
              <span>{on ? '☑' : '☐'} <CnText cn={p.cn}/></span>
              <span className="text-xs mono text-dim-300">{fmtPos(p) || '자리 없음'}</span>
            </button>
          );
        })}
      </div>
    ),
  } : null;
  return (
    <div data-bbfr={bb ? 'full' : canBb ? 'empty' : 'fr'} className="mt-3 space-y-2">
      {canBb && (
        <button data-bb-open="1" onClick={() => start('bb')}
          className="w-full min-h-[48px] py-2.5 bg-orange-700 hover:bg-orange-600 active:bg-orange-800 text-white rounded-pill font-bold text-sm">
          🏗 BB 화물 — 벌크 실림
        </button>
      )}
      {bb && (
        <div className="px-3 py-2 bg-emerald-950/30 border border-emerald-700/50 rounded-pill flex items-center justify-between gap-2">
          <div className="text-xs font-bold text-emerald-200 leading-snug break-keep">
            🏗 BB 화물 실림 — 풀로 셉니다
            <div className="text-2xs text-emerald-300/90">{bb.by} {_when(bb.at)}</div>
            {mates.length > 0 && <div className="text-2xs text-emerald-300/90">함께 쓴 FR {mates.map((x, i) => <React.Fragment key={x}>{i ? ' · ' : ''}<CnText cn={x}/></React.Fragment>)}</div>}
          </div>
          <button data-bb-undo="1" onClick={undo} disabled={undoing}
            className="flex-shrink-0 px-3 py-2 bg-ink-750 hover:bg-ink-700 text-dim-100 rounded text-xs font-bold flex items-center gap-1 disabled:opacity-50">
            <RotateCcw className="w-3 h-3"/>{undoing ? '되돌리는 중' : '되돌리기'}
          </button>
        </div>
      )}
      {missing && (
        <div data-fr-photo-need="1" className="px-3 py-2 bg-amber-950/50 border-2 border-amber-500 rounded-pill">
          <div className="text-sm font-black text-amber-200">{FR_PHOTO_TEXT}</div>
          <div data-fr-photo-count="1" className="text-xs font-bold text-amber-100 break-keep">{frCountText(c.fr_shots)}</div>
          <button data-fr-photo-open="1" onClick={() => start('photo')}
            className="mt-2 w-full min-h-[48px] py-2.5 bg-blue-700 hover:bg-blue-600 active:bg-blue-800 text-white rounded font-bold text-sm">📷 사진 붙이기</button>
        </div>
      )}
      {need && !missing && (
        <div className="px-3 py-2 bg-emerald-950/30 border border-emerald-700/50 rounded-pill flex items-center justify-between">
          <span className="text-xs font-bold text-emerald-200">✓ FR 사진 3장{c.fr_photo_by ? ` (${c.fr_photo_by} ${_when(c.fr_photo_ts)})` : ''}</span>
          <button data-fr-photo-open="1" onClick={() => start('photo')} className="px-2 py-1 bg-emerald-800 hover:bg-emerald-700 text-emerald-50 rounded text-2xs font-bold flex items-center gap-1"><Camera className="w-3 h-3"/>보기/다시 찍기</button>
        </div>
      )}
      {spec && <ISO403PhotoModal open c={{ ...c, iso403_photo_ts: 0 }} voyageKey={voyageKey} mode={mode} inspector={inspector} spec={spec} onClose={() => setOpen('')}/>}
      {open === 'photo' && <FrShotsSheet c={c} sec={sec} voyageKey={voyageKey} mode={mode} inspector={inspector} mates={mates} bb={!!bb} onClose={() => setOpen('')}/>}
    </div>
  );
}

const BAND_MS = 6000;
/** App 에 하나 — 양하·선적 확인을 적는 순간(firebase 가 쏘는 gm-container-done) 사진이 없는 풀 FR·BB 화물이면 잠깐 알린다. 누를 것이 없고 아래 화면을 막지 않는다. */
export function FrPhotoHost({ voyages }) {
  const ref = React.useRef(voyages); ref.current = voyages;
  const [band, setBand] = useState(null);
  useEffect(() => {
    const h = (e) => {
      const d = (e && e.detail) || {};
      try {
        const sec = ((ref.current || {})[d.voyageKey] || {})[d.mode]; if (!sec) return;
        const hit = [].concat(d.cns || []).map((cn) => [cn, bbLive(frRowOf(sec, cn), sec)]).filter(([, r]) => isFrPhotoMissing(r));
        if (hit.length) setBand({ at: Date.now(), cns: hit.map(([cn]) => cn), notes: hit.map(([, r]) => frCountText(r.fr_shots)) });
      } catch (x) { console.warn('[5.67 FR 사진] 확인 직후 알림 판정 실패:', x); }
    };
    window.addEventListener('gm-container-done', h);
    return () => window.removeEventListener('gm-container-done', h);
  }, []);
  useEffect(() => { if (!band) return undefined; const t = setTimeout(() => setBand(null), BAND_MS); return () => clearTimeout(t); }, [band]);
  if (!band) return null;
  return (
    <div role="status" data-fr-photo-band={band.cns.join(',')} className="fixed inset-x-0 z-[205] pointer-events-none flex justify-center px-2" style={{ bottom: 'calc(84px + env(safe-area-inset-bottom, 0px))' }}>
      <div className="w-full max-w-md rounded-card border-2 border-amber-300 bg-amber-900 text-amber-50 shadow-card px-3 py-2 text-sm font-black text-center break-keep">{FR_PHOTO_TEXT} <span>{band.cns.map((cn, i) => <React.Fragment key={cn}>{i ? ' · ' : ''}<span className="whitespace-nowrap"><CnText cn={cn}/></span></React.Fragment>)}</span>
        {band.notes.map((t, i) => <div key={i} className="text-xs font-bold">{band.cns.length > 1 && <CnText cn={band.cns[i]}/>} {t}</div>)}
      </div>
    </div>
  );
}
