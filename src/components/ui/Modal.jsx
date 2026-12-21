import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { IconButton } from './Button.jsx';

/* ============================================================================
   TallyOne ui/Modal — 창(모달) (의뢰 20261219-01 · 미르 독자안)

   쓰는 곳: 물량 예보 붙여넣기 · 새 항차(양하/선적) · 완료 확인 · 삭제 확인 · 선박 실 정책
   - 폰에서는 아래에서 올라오는 시트, 넓은 화면에서는 가운데 창.
   - 머리줄(제목 + 닫기 — 닫기 단추는 48×48) · 본문(넘치면 안에서 스크롤) · 바닥줄(단추).
   - Esc 로 닫기. 바깥 가림막을 누르면 닫기.
   - 설정 창이 작업 단추를 가리지 않도록, 이 창은 열 때만 그린다.
   ========================================================================== */

const cx = (...parts) => parts.filter(Boolean).join(' ');

const TONE = {
  neutral: { border: 'border-t1-line', icon: 'text-t1-ink-2', iconBox: 'border-t1-line bg-t1-panel-2 text-t1-ink-2' },
  accent: { border: 'border-t1-accent', icon: 'text-t1-accent-hi', iconBox: 'border-t1-accent bg-t1-accent-soft text-t1-accent-hi' },
  dis: { border: 'border-t1-dis', icon: 'text-t1-dis-hi', iconBox: 'border-t1-dis bg-t1-dis-soft text-t1-dis-hi' },
  lod: { border: 'border-t1-lod', icon: 'text-t1-lod-hi', iconBox: 'border-t1-lod bg-t1-lod-soft text-t1-lod-hi' },
  ok: { border: 'border-t1-ok', icon: 'text-t1-ok-hi', iconBox: 'border-t1-ok bg-t1-ok-soft text-t1-ok-hi' },
  warn: { border: 'border-t1-warn', icon: 'text-t1-warn-hi', iconBox: 'border-t1-warn bg-t1-warn-soft text-t1-warn-hi' },
  danger: { border: 'border-t1-danger', icon: 'text-t1-danger-hi', iconBox: 'border-t1-danger bg-t1-danger-soft text-t1-danger-hi' },
  chief: { border: 'border-t1-chief', icon: 'text-t1-chief-hi', iconBox: 'border-t1-chief bg-t1-chief-soft text-t1-chief-hi' },
};

export function Modal({
  open,
  title,
  icon: Icon,
  tone = 'neutral',
  size = 'md',
  onClose,
  children,
  footer,
  className = '',
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose && onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const t = TONE[tone] || TONE.neutral;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-t1-scrim p-t1-2 sm:items-center sm:p-t1-4"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : undefined}
        onClick={(e) => e.stopPropagation()}
        className={cx(
          'flex max-h-[92vh] w-full min-w-0 flex-col overflow-hidden rounded-t1-sheet border-2 bg-t1-panel shadow-t1-sheet sm:rounded-t1-card',
          size === 'lg' ? 'max-w-t1-sheet' : 'max-w-t1-modal',
          t.border,
          className,
        )}
      >
        <div className="flex min-w-0 items-center gap-t1-2 border-b border-t1-line px-t1-4 py-t1-3">
          {Icon ? (
            <span
              className={cx(
                'inline-flex h-t1-7 w-t1-7 shrink-0 items-center justify-center rounded-t1-chip border',
                t.iconBox,
              )}
            >
              <Icon aria-hidden="true" strokeWidth={2.25} className="h-t1-5 w-t1-5" />
            </span>
          ) : null}
          <h2 className="min-w-0 flex-1 text-t1-xl font-bold break-keep text-t1-ink">{title}</h2>
          <IconButton icon={X} label="닫기" variant="ghost" onClick={onClose} />
        </div>

        <div className="min-h-0 flex-1 space-y-t1-3 overflow-y-auto px-t1-4 py-t1-4">
          {children}
        </div>

        {footer ? (
          <div className="border-t border-t1-line bg-t1-panel-2 px-t1-4 py-t1-3">{footer}</div>
        ) : null}
      </div>
    </div>
  );
}

export default Modal;
