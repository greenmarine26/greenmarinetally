import React from 'react';

/* ============================================================================
   TallyOne ui/Card — 카드 조각 (의뢰 20261219-01 · 미르 독자안)

   - Card       : 화면의 기본 그릇. rounded-t1-card · bg-t1-panel · border-t1-line.
   - CardHeader : 아이콘 + 제목 + 보조글 + 오른쪽 슬롯 (한 줄, 좁으면 다음 줄).
   - Divider    : 안쪽 구분선.
   tone: panel(기본) · sunken(안쪽 면) · accent · dis · lod · ok · warn · danger · chief
   ========================================================================== */

const cx = (...parts) => parts.filter(Boolean).join(' ');

const CARD_TONE = {
  panel: 'border-t1-line bg-t1-panel',
  sunken: 'border-t1-line bg-t1-panel-2',
  accent: 'border-t1-accent bg-t1-panel',
  dis: 'border-t1-dis bg-t1-panel',
  lod: 'border-t1-lod bg-t1-panel',
  ok: 'border-t1-ok bg-t1-panel',
  warn: 'border-t1-warn bg-t1-panel',
  danger: 'border-t1-danger bg-t1-panel',
  chief: 'border-t1-chief bg-t1-panel',
};

const ICON_TONE = {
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

export function Card({
  as: Tag = 'div',
  tone = 'panel',
  padded = true,
  className = '',
  children,
  ...rest
}) {
  return (
    <Tag
      className={cx(
        'min-w-0 rounded-t1-card border shadow-t1-card',
        CARD_TONE[tone] || CARD_TONE.panel,
        padded && 'p-t1-4',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export function CardHeader({ icon: Icon, title, sub, right, tone = 'accent', level = 2, className = '' }) {
  const Heading = level === 3 ? 'h3' : 'h2';
  return (
    <div className={cx('flex min-w-0 flex-wrap items-center gap-x-t1-3 gap-y-t1-2', className)}>
      {Icon ? (
        <span
          className={cx(
            'inline-flex h-t1-7 w-t1-7 shrink-0 items-center justify-center rounded-t1-chip border',
            ICON_TONE[tone] || ICON_TONE.accent,
          )}
        >
          <Icon aria-hidden="true" strokeWidth={2.25} className="h-t1-5 w-t1-5" />
        </span>
      ) : null}
      <div className="min-w-0 flex-1">
        <Heading className="text-t1-lg font-bold break-keep text-t1-ink">{title}</Heading>
        {sub ? <div className="mt-t1-1 text-t1-sm break-keep text-t1-ink-2">{sub}</div> : null}
      </div>
      {right ? <div className="ml-auto min-w-0">{right}</div> : null}
    </div>
  );
}

export function Divider({ className = '' }) {
  return <hr className={cx('my-t1-3 border-0 border-t border-t1-line', className)} />;
}

export default Card;
