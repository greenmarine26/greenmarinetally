import React from 'react';

/* ============================================================================
   TallyOne ui/Button — 단추 (의뢰 20261219-01 · 미르 독자안)

   원칙
   - 모든 조작 단추는 최소 높이 48px (min-h-[48px]) · 큰 단추는 56px.
   - 글자가 «크게»여도 칸을 넘지 않게 whitespace-normal · break-keep · min-w-0.
   - 변형(variant)
       primary    큰 단추 — 그 화면의 첫 행동 (청록)
       secondary  보통 단추 — 보조 행동 (면 위 테두리)
       danger     위험 단추 — 되돌릴 수 없는 행동 (빨강 채움)
       dangerSoft 위험(연함) — 삭제 열기 같은 첫 누름
       dis        양하 행동 (파랑 연한 바탕)
       disSolid   양하 행동 (파랑 채움)
       lod        선적 행동 (호박 연한 바탕)
       lodSolid   선적 행동 (호박 채움)
       ok         완료 행동 (초록 연한 바탕)
       okSolid    완료 행동 (초록 채움)
       warn       요청 · 주의 행동 (주황 연한 바탕)
       ghost      테두리 없는 보조
   - 크기(size): 'md' (높이 48px, 기본) | 'lg' (높이 56px)
   ========================================================================== */

const cx = (...parts) => parts.filter(Boolean).join(' ');

const VARIANT = {
  primary:
    'border-t1-accent bg-t1-accent text-t1-accent-on hover:bg-t1-accent-hi focus-visible:outline-t1-accent',
  secondary:
    'border-t1-line-strong bg-t1-panel-2 text-t1-ink hover:bg-t1-panel-3 focus-visible:outline-t1-accent',
  danger:
    'border-t1-danger bg-t1-danger text-t1-danger-on hover:bg-t1-danger-hi focus-visible:outline-t1-danger',
  dangerSoft:
    'border-t1-danger bg-t1-danger-soft text-t1-danger-hi hover:bg-t1-panel-3 focus-visible:outline-t1-danger',
  dis:
    'border-t1-dis bg-t1-dis-soft text-t1-dis-hi hover:bg-t1-panel-3 focus-visible:outline-t1-dis',
  disSolid:
    'border-t1-dis bg-t1-dis text-t1-dis-on hover:bg-t1-dis-hi focus-visible:outline-t1-dis',
  lod:
    'border-t1-lod bg-t1-lod-soft text-t1-lod-hi hover:bg-t1-panel-3 focus-visible:outline-t1-lod',
  lodSolid:
    'border-t1-lod bg-t1-lod text-t1-lod-on hover:bg-t1-lod-hi focus-visible:outline-t1-lod',
  ok:
    'border-t1-ok bg-t1-ok-soft text-t1-ok-hi hover:bg-t1-panel-3 focus-visible:outline-t1-ok',
  okSolid:
    'border-t1-ok bg-t1-ok text-t1-ok-on hover:bg-t1-ok-hi focus-visible:outline-t1-ok',
  warn:
    'border-t1-warn bg-t1-warn-soft text-t1-warn-hi hover:bg-t1-panel-3 focus-visible:outline-t1-warn',
  chief:
    'border-t1-chief bg-t1-chief-soft text-t1-chief-hi hover:bg-t1-panel-3 focus-visible:outline-t1-chief',
  ghost:
    'border-transparent bg-transparent text-t1-ink-2 hover:bg-t1-panel-2 focus-visible:outline-t1-accent',
};

const SIZE = {
  md: 'min-h-[48px] px-t1-4 py-t1-2 text-t1-md rounded-t1-btn gap-t1-2',
  lg: 'min-h-[56px] px-t1-5 py-t1-3 text-t1-lg rounded-t1-btn gap-t1-2',
};

const BASE =
  'inline-flex max-w-full min-w-0 items-center justify-center border-2 text-center font-semibold leading-tight break-keep whitespace-normal transition-colors duration-t1 ' +
  'select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ' +
  'disabled:cursor-not-allowed disabled:opacity-50';

/** 보통 단추 · 큰 단추 · 위험 단추가 한 벌로 동작한다. */
export function Button({
  variant = 'secondary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  full = false,
  className = '',
  children,
  type = 'button',
  ...rest
}) {
  return (
    <button
      type={type}
      className={cx(
        BASE,
        SIZE[size] || SIZE.md,
        VARIANT[variant] || VARIANT.secondary,
        full && 'w-full',
        className,
      )}
      {...rest}
    >
      {Icon ? (
        <Icon aria-hidden="true" strokeWidth={2.25} className="h-t1-5 w-t1-5 shrink-0" />
      ) : null}
      {children != null ? <span className="min-w-0">{children}</span> : null}
      {IconRight ? (
        <IconRight aria-hidden="true" strokeWidth={2.25} className="h-t1-5 w-t1-5 shrink-0" />
      ) : null}
    </button>
  );
}

/** 아이콘만 있는 단추 — 누를 수 있는 넓이가 48×48px 이상. label 은 화면 읽기용 이름. */
export function IconButton({
  icon: Icon,
  label,
  variant = 'secondary',
  size = 'md',
  className = '',
  type = 'button',
  ...rest
}) {
  const box = size === 'lg' ? 'min-h-[56px] min-w-[56px]' : 'min-h-[48px] min-w-[48px]';
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cx(
        'inline-flex shrink-0 items-center justify-center border-2 rounded-t1-btn px-t1-2 py-t1-2 transition-colors duration-t1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        box,
        VARIANT[variant] || VARIANT.secondary,
        className,
      )}
      {...rest}
    >
      <Icon aria-hidden="true" strokeWidth={2.25} className="h-t1-5 w-t1-5 shrink-0" />
    </button>
  );
}

/** 단추 묶음 — 좁은 화면에서 넘치면 다음 줄로 내려간다. */
export function ButtonRow({ align = 'start', className = '', children }) {
  return (
    <div
      className={cx(
        'flex min-w-0 flex-wrap items-center gap-t1-2',
        align === 'end' && 'justify-end',
        align === 'between' && 'justify-between',
        align === 'center' && 'justify-center',
        className,
      )}
    >
      {children}
    </div>
  );
}

export default Button;
