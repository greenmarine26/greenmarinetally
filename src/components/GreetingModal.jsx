// 로그인 인사 모달 (M3.6) — 로그아웃 화면은 27.01.006 부터 FarewellScreen 이 맡는다.
import React, { useEffect, useState } from 'react';
import { useBackHandler } from '../backHandler.js';   // TallyOne 1.0 (K3): 안드로이드 뒤로가기 = 닫기

export default function GreetingModal({ lines, workForecast, onClose }) {
  // 자동 닫힘 카운트다운
  const totalSec = 12;
  const [remaining, setRemaining] = useState(totalSec);

  // TallyOne 1.0 (K3): 폰 뒤로가기로도 인사 모달을 닫는다 (앱 이탈 방지)
  useBackHandler(onClose, true);

  useEffect(() => {
    if (remaining <= 0) {
      onClose();
      return;
    }
    const id = setTimeout(() => setRemaining(r => r - 1), 1000);
    return () => clearTimeout(id);
  }, [remaining, onClose]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-gradient-to-br from-emerald-900 via-teal-900 to-blue-900 border-2 border-emerald-500 rounded-card w-full max-w-md p-6 shadow-card max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="text-xs font-bold text-emerald-300 mb-3 uppercase tracking-wider">
          ✨ 환영합니다
        </div>

        <div className="space-y-3 mb-4">
          {lines.map((line, i) => (
            <div
              key={i}
              className={`${i === 0 ? 'text-2xl font-black text-white' : 'text-base text-dim-100'} leading-snug`}
            >
              {line}
            </div>
          ))}
        </div>

        {/* M3.68: 근무 시간대 예보 */}
        {workForecast && workForecast.length > 0 && (
          <div className="mb-4 p-3 bg-ink-900/50 border border-line-strong rounded-pill">
            <div className="text-2xs font-bold text-dim-300 mb-2 uppercase">근무 시간 예보</div>
            <div className="space-y-1.5">
              {workForecast.map((line, i) => (
                <div key={i} className="text-sm font-mono text-dim-100">
                  {line}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 mb-3 text-xxs text-dim-300">
          <div className="flex-1 bg-ink-800 rounded-full h-1 overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-1000"
              style={{ width: `${(remaining / totalSec) * 100}%` }}
            />
          </div>
          <span className="font-mono">{remaining}s</span>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 rounded-pill font-bold text-base bg-emerald-600 hover:bg-emerald-500 text-white"
        >
          시작하기
        </button>
      </div>
    </div>
  );
}
