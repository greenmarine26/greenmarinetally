import React from 'react';
import { Check, ChevronRight } from 'lucide-react';

/* ============================================================================
   TallyOne ui/MenuRow — 메뉴 줄 · 화면 전환 줄 (의뢰 20261219-01 · 미르 독자안)

   MenuRow  : 「양하 항차 / 선적 항차 / 물량 예보 붙여넣기」 같은 메뉴 한 줄.
              누르는 단추 → 최소 높이 48px (min-h-[48px]).
   MenuTabs : 「항차 홈 | 자료 센터」 두 화면 전환 (로그인 뒤 검수원은 이 두 곳만).
   ========================================================================== */

const cx = (...parts) => parts.filter(Boolean).join(' ');

const ROW_TONE = {
  neutral: { box: 'border-t1-line bg-t1-panel-2 hover:bg-t1-panel-3', icon: 'text-t1-ink-2', active: 'border-t1-accent bg-t1-accent-soft' },
  accent: { box: 'border-t1-line bg-t1-panel-2 hover:bg-t1-panel-3', icon: 'text-t1-accent-hi', active: 'border-t1-accent bg-t1-accent-soft' },
  dis: { box: 'border-t1-line bg-t1-panel-2 hover:bg-t1-panel-3', icon: 'text-t1-dis-hi', active: 'border-t1-dis bg-t1-dis-soft' },
  lod: { box: 'border-t1-line bg-t1-panel-2 hover:bg-t1-panel-3', icon: 'text-t1-lod-hi', active: 'border-t1-lod bg-t1-lod-soft' },
  ok: { box: 'border-t1-line bg-t1-panel-2 hover:bg-t1-panel-3', icon: 'text-t1-ok-hi', active: 'border-t1-ok bg-t1-ok-soft' },
  warn: { box: 'border-t1-line bg-t1-panel-2 hover:bg-t1-panel-3', icon: 'text-t1-warn-hi', active: 'border-t1-warn bg-t1-warn-soft' },
  danger: { box: 'border-t1-danger bg-t1-danger-soft hover:bg-t1-panel-3', icon: 'text-t1-danger-hi', active: 'border-t1-danger bg-t1-danger-soft' },
  chief: { box: 'border-t1-line bg-t1-panel-2 hover:bg-t1-panel-3', icon: 'text-t1-chief-hi', active: 'border-t1-chief bg-t1-chief-soft' },
};

export function MenuRow({
  icon: Icon,
  label,
  sub,
  right,
  active = false,
  tone = 'neutral',
  onClick,
  disabled = false,
  className = '',
  ...rest
}) {
  const t = ROW_TONE[tone] || ROW_TONE.neutral;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={cx(
        'flex min-h-[48px] w-full min-w-0 items-center gap-t1-3 rounded-t1-btn border-2 px-t1-3 py-t1-2 text-left transition-colors duration-t1',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-t1-accent disabled:cursor-not-allowed disabled:opacity-50',
        active ? t.active : t.box,
        className,
      )}
      {...rest}
    >
      {Icon ? (
        <Icon aria-hidden="true" strokeWidth={2.25} className={cx('h-t1-5 w-t1-5 shrink-0', t.icon)} />
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block text-t1-md font-semibold break-keep text-t1-ink">{label}</span>
        {sub ? (
          <span className="mt-t1-1 block text-t1-xs font-normal break-keep text-t1-ink-2">{sub}</span>
        ) : null}
      </span>
      {right ? <span className="shrink-0 text-t1-sm text-t1-ink-2">{right}</span> : null}
      {active ? (
        <Check aria-hidden="true" strokeWidth={2.5} className="h-t1-5 w-t1-5 shrink-0 text-t1-accent-hi" />
      ) : (
        <ChevronRight aria-hidden="true" strokeWidth={2.25} className="h-t1-5 w-t1-5 shrink-0 text-t1-ink-3" />
      )}
    </button>
  );
}

/** 화면 전환 두 칸 — 항차 홈 · 자료 센터 */
export function MenuTabs({ items = [], value, onChange, ariaLabel = '화면 전환', className = '' }) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cx('grid auto-cols-fr grid-flow-col gap-t1-2', className)}
    >
      {items.map((it) => {
        const Icon = it.icon;
        const active = it.id === value;
        return (
          <button
            key={it.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange && onChange(it.id)}
            className={cx(
              'inline-flex min-h-[48px] min-w-0 items-center justify-center gap-t1-2 rounded-t1-btn border-2 px-t1-3 py-t1-2 text-t1-md font-semibold transition-colors duration-t1',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-t1-accent',
              active
                ? 'border-t1-accent bg-t1-accent text-t1-accent-on'
                : 'border-t1-line bg-t1-panel-2 text-t1-ink-2 hover:bg-t1-panel-3',
            )}
          >
            {Icon ? (
              <Icon aria-hidden="true" strokeWidth={2.25} className="h-t1-5 w-t1-5 shrink-0" />
            ) : null}
            <span className="min-w-0 break-keep">{it.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default MenuRow;
