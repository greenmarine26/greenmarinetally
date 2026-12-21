import React from 'react';
import { MoreVertical, Moon, Sun, Type } from 'lucide-react';

import { FilterChip } from './Chip.jsx';
import { Modal } from './Modal.jsx';

/* ============================================================================
   TallyOne ui/HeaderMenu — ⋮ 메뉴 시트 (교체본 -2)

   - 교체본 -2: 머리줄에 늘 떠 있던 «테마 · 글자» 칩을 이 ⋮ 메뉴 안으로 옮겼다.
     그래서 폰 360~400px 에서도 앱 이름 «TallyOne» 이 «Tally…» 로 잘리지 않는다.
   - 첫 두 묶음:
       화면 테마 — 어두운 화면 / 밝은 화면   → onThemeChange('dark' | 'light')
       글자 크기 — 글자 보통 / 글자 크게    → onTextSizeChange('normal' | 'large')
     실제 값은 <html data-t1-theme> · <html data-t1-text> 가 바꾼다.
   - 앱의 나머지 메뉴 항목(사용 매뉴얼 · 개발 요청 등)은 children 으로 아래에 이어 넣는다.

   props
     open, onClose
     theme: 'dark' | 'light'      textSize: 'normal' | 'large'
     onThemeChange(theme)         onTextSizeChange(size)
     children                     앱 메뉴 항목 (선택)
   ========================================================================== */

export function HeaderMenu({
  open,
  onClose,
  theme = 'dark',
  textSize = 'normal',
  onThemeChange,
  onTextSizeChange,
  children,
}) {
  return (
    <Modal open={open} title="메뉴" icon={MoreVertical} tone="neutral" onClose={onClose}>
      <section className="min-w-0 space-y-t1-2">
        <h3 className="text-t1-sm font-semibold text-t1-ink-2">화면 테마</h3>
        <div className="grid min-w-0 grid-cols-1 gap-t1-2 sm:grid-cols-2" role="group" aria-label="화면 테마">
          <FilterChip
            active={theme === 'dark'}
            tone="accent"
            icon={Moon}
            onClick={() => onThemeChange && onThemeChange('dark')}
            className="w-full"
          >
            어두운 화면
          </FilterChip>
          <FilterChip
            active={theme === 'light'}
            tone="accent"
            icon={Sun}
            onClick={() => onThemeChange && onThemeChange('light')}
            className="w-full"
          >
            밝은 화면
          </FilterChip>
        </div>
      </section>

      <section className="min-w-0 space-y-t1-2">
        <h3 className="text-t1-sm font-semibold text-t1-ink-2">글자 크기</h3>
        <div className="grid min-w-0 grid-cols-1 gap-t1-2 sm:grid-cols-2" role="group" aria-label="글자 크기">
          <FilterChip
            active={textSize !== 'large'}
            tone="accent"
            icon={Type}
            onClick={() => onTextSizeChange && onTextSizeChange('normal')}
            className="w-full"
          >
            글자 보통
          </FilterChip>
          <FilterChip
            active={textSize === 'large'}
            tone="accent"
            icon={Type}
            onClick={() => onTextSizeChange && onTextSizeChange('large')}
            className="w-full"
          >
            글자 크게
          </FilterChip>
        </div>
      </section>

      <p className="text-t1-xs break-keep text-t1-ink-3">
        지금: {theme === 'light' ? '밝은 화면' : '어두운 화면'} · {textSize === 'large' ? '글자 크게' : '글자 보통'}
        {' '}— 바꾸면 바로 적용됩니다.
      </p>

      {children ? (
        <div className="min-w-0 space-y-t1-2 border-t border-t1-line pt-t1-3">{children}</div>
      ) : null}
    </Modal>
  );
}

export default HeaderMenu;
