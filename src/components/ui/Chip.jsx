import React from 'react';

/* ============================================================================
   TallyOne ui/Chip — 상태 칩(StatusChip)과 거르기 칩(FilterChip)

   원칙
   - 상태(완료·진행·남음·오류)는 색만으로 구분하지 않는다. 색 + 글자 + 아이콘.
   - 상태 칩은 «연한 바탕 + 진한 글자 + 같은 색 테두리».
   - 거르기 칩은 누를 수 있는 조작 단추이므로 최소 높이 48px (min-h-[48px]).
   - 색 이름(tone): neutral · accent · dis(양하) · lod(선적) · ok(완료) ·
                  warn(주의) · danger(오류) · info(안내) · chief(수석)
   ========================================================================== */

const cx = (...parts) => parts.filter(Boolean).join(' ');

const SOFT = {
  neutral: 'border-t1-line bg-t1-panel-2 text-t1-ink-2',
  accent: 'border-t1-accent bg-t1-accent-soft text-t1-accent-hi',
  dis: 'border-t1-dis bg-t1-dis-soft text-t1-dis-hi',
  lod: 'border-t1-lod bg-t1-lod-soft text-t1-lod-hi',
  ok: 'border-t1-ok bg-t1-ok-soft text-t1-ok-hi',
  warn: 'border-t1-warn bg-t1-warn-soft text-t1-warn-hi',
  danger: 'border-t1-danger bg-t1-danger-soft text-t1-danger-hi',
  info: 'border-t1-info bg-t1-info-soft text-t1-info-hi',
  chief: 'border-t1-chief bg-t1-chief-soft text-t1-chief-hi',
};

const SOLID = {
  accent: 'border-t1-accent bg-t1-accent text-t1-accent-on',
  dis: 'border-t1-dis bg-t1-dis text-t1-dis-on',
  lod: 'border-t1-lod bg-t1-lod text-t1-lod-on',
  ok: 'border-t1-ok bg-t1-ok text-t1-ok-on',
  warn: 'border-t1-warn bg-t1-warn text-t1-warn-on',
  danger: 'border-t1-danger bg-t1-danger text-t1-danger-on',
  info: 'border-t1-info bg-t1-info text-t1-info-on',
  chief: 'border-t1-chief bg-t1-chief text-t1-chief-on',
};

/** 상태 · 딱지 — 읽기 전용 표시 (누를 수 없는 것). */
export function StatusChip({ tone = 'neutral', icon: Icon, label, children, className = '', title }) {
  return (
    <span
      title={title}
      className={cx(
        'inline-flex max-w-full min-w-0 items-center gap-t1-1 rounded-t1-chip border px-t1-2 py-t1-1 text-t1-xs font-semibold leading-tight',
        SOFT[tone] || SOFT.neutral,
        className,
      )}
    >
      {Icon ? (
        <Icon aria-hidden="true" strokeWidth={2.25} className="h-t1-4 w-t1-4 shrink-0" />
      ) : null}
      <span className="min-w-0 break-keep">{children ?? label}</span>
    </span>
  );
}

/** 거르기 · 고르기 칩 — 누르는 단추 (최소 높이 48px). */
export function FilterChip({
  active = false,
  tone = 'accent',
  icon: Icon,
  count,
  onClick,
  children,
  className = '',
  type = 'button',
  ...rest
}) {
  const activeCls = active
    ? SOLID[tone] || SOLID.accent
    : 'border-t1-line bg-t1-panel-2 text-t1-ink-2 hover:bg-t1-panel-3';
  return (
    <button
      type={type}
      onClick={onClick}
      aria-pressed={active}
      className={cx(
        'inline-flex max-w-full min-h-[48px] min-w-0 items-center justify-center gap-t1-2 rounded-t1-chip border-2 px-t1-4 py-t1-2 text-t1-md font-semibold leading-tight break-keep transition-colors duration-t1',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-t1-accent disabled:cursor-not-allowed disabled:opacity-50',
        activeCls,
        className,
      )}
      {...rest}
    >
      {Icon ? (
        <Icon aria-hidden="true" strokeWidth={2.25} className="h-t1-5 w-t1-5 shrink-0" />
      ) : null}
      <span className="min-w-0">{children}</span>
      {count != null ? (
        <span className="shrink-0 rounded-t1-pill bg-t1-panel-3 px-t1-2 py-t1-0 text-t1-xs font-bold tabular-nums text-t1-ink">
          {count}
        </span>
      ) : null}
    </button>
  );
}

export default StatusChip;
