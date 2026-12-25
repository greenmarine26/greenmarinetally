// 화면 고르기(세 안)·밝기·소리 크기·글자 크기를 그 기기에서만 바꾸는 설정 모달 (TallyOne 2.40 · 4.23 글자 두 모드 · 5.00 화면 고르기)
//
//   검수사 확정 2026-08-25 —
//     «앱을 다른 사무실 컴에서 사용해보니 앱이 너무 어둡고 캄캄합니다.»
//     «컴화면을 조정해도 되긴 하는데 검수앱 하나때문에 전체 화면을 바꾸기는 어렵습니다.»
//     «쉽게 컴에선 한다는건 일반 업무용과 같으면 됩니다. 더 바라는건 없습니다.»
//
//   ⚠ 설정은 **기기마다 따로**다(localStorage). 사무실 컴은 밝게, 배에서 쓰는 폰은 어둡게 —
//     같은 사람이라도 기기가 다르면 답이 다르다. 계정에 묶으면 폰까지 같이 밝아진다.
//   ⚠ 값은 여기서 만들지 않는다. utils 의 BRIGHT_STEPS·VOLUME_STEPS·TEXT_STEPS 가 단일 소스다.
//   4.23 — 글자 «보통 / 크게»(검수사 2026-10-12 «수석들이 노안이 심한 사람이 많습니다. 두가지 모드로 했으면 합니다.»). 밝기처럼 기기마다 따로.
import React, { useState, useEffect } from 'react';
import { X, Sun, Volume2, Type } from 'lucide-react';
import {
  BRIGHT_STEPS, VOLUME_STEPS, TEXT_STEPS,
  getBrightness, applyBrightness, getVolumeStep, setVolumeStep, getTextSize, applyTextSize,
} from '../utils.js';
import { speak, cnSpoken, cnRate, cnRateStep, setCnRateStep, CN_RATES } from '../voice.js';
import { SKINS, getSkin, applySkin } from '../skin.js';   // 5.00 화면 고르기
import { markSkinChosen } from './SkinIntro.jsx';
import { isNewHomeOn, setNewHomeOn } from '../home2/newHomeSwitch.js';   // 5.59 새 화면 스위치
import { isNewXrayOn, setNewXrayOn } from '../xray2/xrayPick.js';   // X-RAY 봉인 화면 고르기

export default function DisplaySettingsModal({ open, onClose }) {
  const [bright, setBright] = useState(getBrightness);
  const [vol, setVol] = useState(getVolumeStep);
  const [txt, setTxt] = useState(getTextSize);
  const [skin, setSkin] = useState(getSkin);
  const [cnStep, setCnStep] = useState(cnRateStep);
  const [newHome, setNewHome] = useState(isNewHomeOn);   // 5.59
  const [newXray, setNewXray] = useState(isNewXrayOn);
  useEffect(() => { const h = () => setCnStep(cnRateStep()); window.addEventListener('gm-cn-rate', h); return () => window.removeEventListener('gm-cn-rate', h); }, []);   // 5.35: 컨번호 부르는 속도(자동 가이드 [속도] 단추와 같은 값)
  if (!open) return null;

  //  누르는 즉시 화면이 바뀐다 — 「적용」 버튼을 따로 두지 않는다.
  //  되돌리기가 그 자리에서 되는 조작이라 확인을 붙이면 잔소리가 된다(작업표준 2-0-B 4번).
  //  5.00 — 화면 고르기. 밝기·글자는 그 안 위에 다시 건다(2안은 흰 바탕 고정, 3안은 큰 글자 고정이라 그 줄을 감춘다).
  const pickSkin = (n) => { setSkin(applySkin(n)); markSkinChosen(); };
  const pickBright = (n) => { setBright(applyBrightness(n)); applySkin(skin); };
  const pickText = (n) => { setTxt(applyTextSize(n)); applySkin(skin); };   // 4.23: 누르는 즉시 글자가 바뀐다(밝기와 같다)
  const pickVol = (n) => {
    setVol(setVolumeStep(n));
    //  소리는 귀로 확인해야 정해진다. 고른 즉시 그 크기로 한 마디 들려준다.
    if (n > 0) setTimeout(() => speak('소리 크기 이 정도예요.', { conversational: true }), 60);
  };

  //  5.35 — 속도도 귀로 정한다. 고르면 그 속도로 예시 번호를 한 번 부른다.
  const pickCnRate = (i) => { setCnStep(setCnRateStep(i)); setTimeout(() => speak(cnSpoken('ABCU1234567'), { rate: cnRate() }), 60); };

  return (
    <>
      <div className="fixed inset-0 z-[60] bg-black/60" onClick={onClose}/>
      <div className="fixed inset-x-3 top-16 z-[61] mx-auto max-w-md bg-ink-850 border border-line-strong rounded-card shadow-lg overflow-y-auto" style={{ maxHeight: 'calc(100dvh - 5rem)' }}>
        <div className="flex items-center gap-2 px-4 py-3 border-b border-line">
          <Sun className="w-5 h-5 text-st-lodHi"/>
          <span className="text-sm2 text-dim-100 font-bold">화면 고르기 · 소리 · 글자</span>
          <button onClick={onClose} aria-label="닫기" className="ml-auto p-1 -mr-1">
            <X className="w-5 h-5 text-dim-300"/>
          </button>
        </div>

        {/* 5.00 화면 고르기 — 세 안. 이 기기에서만 바뀐다(밝기·글자와 같다). */}
        <div className="px-4 py-3" data-skin-row="1">
          <div className="text-2xs text-dim-300 mb-2">화면 고르기 — 이 기기에서만 바뀝니다</div>
          <div className="grid grid-cols-1 gap-2">
            {SKINS.map((s) => (
              <button key={s.n} onClick={() => pickSkin(s.n)} aria-pressed={skin === s.n} data-skin-step={s.n}
                className={`rounded-btn border px-3 py-2.5 text-left flex items-center gap-3 ${
                  skin === s.n ? 'border-act bg-act/10' : 'border-line-strong bg-ink-800'}`} style={{ minHeight: 'var(--tap)' }}>
                <span className="flex gap-1 shrink-0" aria-hidden="true">{s.sw.map((c, i) => <span key={i} className="inline-block w-4 h-4 rounded-full border border-line-strong" style={{ background: c }}/>)}</span>
                <span className="min-w-0">
                  <span className={`block text-sm2 font-bold ${skin === s.n ? 'text-act' : 'text-dim-100'}`}>{s.label}{skin === s.n ? ' ✓' : ''}</span>
                  <span className="block text-3xs text-dim-400 mt-0.5">{s.hint}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 5.59 새 화면 — 검수앱 화면 개편을 미리 써 본다(이 기기에서만 · 기본 꺼짐). 이번 판은 항차 홈만 바뀐다. */}
        <div className="px-4 py-3 border-t border-line" data-ds-newhome="1">
          <div className="text-2xs text-dim-300 mb-2">새 화면 — 화면 개편 미리 쓰기(이 기기에서만 · 지금은 항차 홈만)</div>
          <div className="grid grid-cols-2 gap-2">
            {[[false, '옛 화면'], [true, '새 화면']].map(([on, label]) => (
              <button key={label} onClick={() => setNewHome(setNewHomeOn(on))} aria-pressed={newHome === on} data-ds-newhome-pick={on ? '1' : '0'}
                className={`rounded-btn border px-3 py-2.5 text-sm2 font-bold ${newHome === on ? 'border-act bg-act/10 text-act' : 'border-line-strong bg-ink-800 text-dim-100'}`} style={{ minHeight: 'var(--tap)' }}>
                {label}{newHome === on ? ' ✓' : ''}
              </button>
            ))}
          </div>
        </div>

        {/* X-RAY 봉인 — 지금 화면 / 새 화면(이 기기에서만 · 기본은 지금 화면). 저장과 출력은 같다. */}
        <div className="px-4 py-3 border-t border-line" data-ds-newxray="1">
          <div className="text-2xs text-dim-300 mb-2">X-RAY 봉인 — 이 기기에서만 바뀝니다</div>
          <div className="grid grid-cols-2 gap-2">
            {[[false, '지금 화면'], [true, '새 화면']].map(([on, label]) => (
              <button key={label} onClick={() => setNewXray(setNewXrayOn(on))} aria-pressed={newXray === on} data-ds-newxray-pick={on ? '1' : '0'}
                className={`rounded-btn border px-3 py-2.5 text-sm2 font-bold ${newXray === on ? 'border-act bg-act/10 text-act' : 'border-line-strong bg-ink-800 text-dim-100'}`} style={{ minHeight: 'var(--tap)' }}>
                {label}{newXray === on ? ' ✓' : ''}
              </button>
            ))}
          </div>
        </div>

        {skin === 1 && (
        <div className="px-4 py-3 border-t border-line">
          <div className="text-2xs text-dim-300 mb-2">화면 밝기 — 이 기기에서만 바뀝니다 (흰 바탕은 2안)</div>
          <div className="grid grid-cols-3 gap-2">
            {BRIGHT_STEPS.filter((s) => s.n <= 3).map((s) => (
              <button key={s.n} onClick={() => pickBright(s.n)}
                className={`rounded-btn border px-3 py-2.5 text-left ${
                  bright === s.n ? 'border-act bg-act/10' : 'border-line-faint bg-ink-800'}`}>
                <div className={`text-sm2 font-bold ${bright === s.n ? 'text-act' : 'text-dim-100'}`}>{s.label}</div>
                <div className="text-3xs text-dim-400 mt-0.5">{s.hint}</div>
              </button>
            ))}
          </div>
        </div>
        )}

        {/* 4.23 글자 두 모드 — 보통(기본 크기) / 크게(글자 +2 · 단추 48). 이 기기에서만. */}
        {skin === 3 ? (
        <div className="px-4 pb-3 pt-3 border-t border-line text-2xs text-dim-300" data-text-size-row="1">3안은 글자가 «크게»보다 한 단계 더 큽니다.</div>
        ) : (
        <div className="px-4 pb-3 pt-1 border-t border-line" data-text-size-row="1">
          <div className="text-2xs text-dim-300 mb-2 mt-2 flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5"/>글자 크기 — 이 기기에서만 바뀝니다
          </div>
          <div className="grid grid-cols-2 gap-2">
            {TEXT_STEPS.map((s) => (
              <button key={s.n} onClick={() => pickText(s.n)} aria-pressed={txt === s.n} data-text-step={s.n}
                className={`rounded-btn border px-3 py-2.5 text-left ${
                  txt === s.n ? 'border-act bg-act/10' : 'border-line-faint bg-ink-800'}`} style={{ minHeight: 'var(--tap)' }}>
                <div className={`font-bold ${s.n === 2 ? 'text-lg' : 'text-sm2'} ${txt === s.n ? 'text-act' : 'text-dim-100'}`}>{s.label}</div>
                <div className="text-3xs text-dim-400 mt-0.5">{s.hint}</div>
              </button>
            ))}
          </div>
        </div>
        )}

        <div className="px-4 pb-4 pt-1 border-t border-line">
          <div className="text-2xs text-dim-300 mb-2 mt-2 flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5"/>소리 크기
          </div>
          <div className="grid grid-cols-4 gap-2">
            {VOLUME_STEPS.map((s) => (
              <button key={s.n} onClick={() => pickVol(s.n)}
                className={`rounded-btn border px-2 py-2 text-center text-xs2 font-bold ${
                  vol === s.n ? 'border-act bg-act/10 text-act' : 'border-line-faint bg-ink-800 text-dim-200'}`}>
                {s.label}
              </button>
            ))}
          </div>
          <div className="text-2xs text-dim-300 mb-2 mt-3 flex items-center gap-1.5" data-ds-cnrate-head="1">
            <Volume2 className="w-3.5 h-3.5"/>컨번호 속도
          </div>
          <div className="grid grid-cols-4 gap-2">
            {CN_RATES.map(([label], i) => (
              <button key={label} onClick={() => pickCnRate(i)} data-ds-cnrate={i}
                className={`rounded-btn border px-2 py-2 text-center text-xs2 font-bold ${
                  cnStep === i ? 'border-act bg-act/10 text-act' : 'border-line-faint bg-ink-800 text-dim-200'}`}>
                {label}
              </button>
            ))}
          </div>
          <div className="text-3xs text-dim-400 mt-2">
            미르에게 말로도 됩니다 — 「화면 밝게」 · 「소리 줄여줘」 · 「조용히 해」 · 「글자 크게」
          </div>
        </div>
      </div>
    </>
  );
}
