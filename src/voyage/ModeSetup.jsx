// 자료가 하나도 없는 항차의 안내 한 칸(옛·새가 함께 씀).
import React from 'react';

export default function ModeSetup({ voyageKey }) {
  return (
    <div className="bg-amber-900/30 border border-amber-800 rounded-pill p-4 text-center mb-3">
      <div className="text-amber-200 text-sm mb-2">자료를 업로드해주세요</div>
      <div className="text-xxs text-amber-300/70">[업로드] 탭에서 EDI/ASC 파일부터 시작하세요</div>
    </div>
  );
}
