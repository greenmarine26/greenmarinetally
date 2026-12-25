import React from 'react';
import { Activity, CheckCircle2, Clock3 } from 'lucide-react';
import { StatusChip } from './Chip.jsx';

/* ============================================================================
   TallyOne ui/Table — 표 조각 (의뢰 20261219-01 · 미르 독자안)

   ProgressBar      : 진행 막대 (색 + 글자 숫자는 옆에 함께 적는다)
   Table            : 열 정의(columns) · 줄(rows) 로 그리는 표.
                      좁은 화면에서 넘치면 표 안에서만 옆으로 밀린다(가로 스크롤).
   BayProgressTable : «베이별 진행» 표 — 베이 | 진행 | 남음 | 상태
                      상태는 색 + 글자 + 아이콘(완료 · 작업 중 · 남음)
   ========================================================================== */

const cx = (...parts) => parts.filter(Boolean).join(' ');

const BAR_TONE = {
  accent: 'bg-t1-accent',
  dis: 'bg-t1-dis',
  lod: 'bg-t1-lod',
  ok: 'bg-t1-ok',
  warn: 'bg-t1-warn',
  danger: 'bg-t1-danger',
  chief: 'bg-t1-chief',
  info: 'bg-t1-info',
};

export function ProgressBar({ value = 0, max = 0, tone = 'accent', size = 'md', label }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0;
  return (
    <span
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={Number(max) || 0}
      aria-valuenow={Number(value) || 0}
      aria-label={label}
      className={cx(
        'block w-full min-w-0 overflow-hidden rounded-t1-pill bg-t1-panel-3',
        size === 'sm' ? 'h-t1-2' : 'h-t1-3',
      )}
    >
      <span
        className={cx('block h-full rounded-t1-pill transition-all duration-t1', BAR_TONE[tone] || BAR_TONE.accent)}
        style={{ width: `${pct}%` }}
      />
    </span>
  );
}

export function Table({
  columns = [],
  rows = [],
  rowKey = 'id',
  emptyText = '표시할 자료가 없습니다',
  caption,
  footer,
  onRowClick,
  className = '',
}) {
  const keyOf = (row, i) => {
    if (!rowKey) return i;
    if (typeof rowKey === 'function') return rowKey(row);
    return row[rowKey] != null ? row[rowKey] : i;
  };

  return (
    <div
      className={cx(
        'min-w-0 overflow-x-auto rounded-t1-card border border-t1-line bg-t1-panel',
        className,
      )}
    >
      <table className="w-full min-w-full border-collapse text-left">
        {caption ? (
          <caption className="px-t1-3 pt-t1-3 text-left text-t1-sm break-keep text-t1-ink-2">
            {caption}
          </caption>
        ) : null}
        <thead>
          <tr className="bg-t1-panel-2">
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                className={cx(
                  'border-b border-t1-line px-t1-3 py-t1-2 text-t1-xs font-semibold text-t1-ink-3',
                  c.align === 'right' && 'text-right',
                  c.align === 'center' && 'text-center',
                  c.nowrap !== false && 'whitespace-nowrap',
                  c.headClassName,
                )}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length || 1}
                className="px-t1-4 py-t1-6 text-center text-t1-sm break-keep text-t1-ink-2"
              >
                {emptyText}
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr
                key={keyOf(row, i)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cx(
                  'border-b border-t1-line last:border-b-0',
                  onRowClick && 'cursor-pointer hover:bg-t1-panel-2',
                )}
              >
                {columns.map((c) => (
                  <td
                    key={c.key}
                    className={cx(
                      'px-t1-3 py-t1-2 align-middle text-t1-sm break-keep text-t1-ink',
                      c.align === 'right' && 'text-right',
                      c.align === 'center' && 'text-center',
                      c.nowrap === true && 'whitespace-nowrap',
                      c.className,
                    )}
                  >
                    {c.render ? c.render(row) : row[c.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
      {footer ? (
        <div className="border-t border-t1-line bg-t1-panel-2 px-t1-3 py-t1-2 text-t1-xs break-keep text-t1-ink-2">
          {footer}
        </div>
      ) : null}
    </div>
  );
}

/**
 * 베이별 진행 표
 * rows: [{ id, label, members, done, total, twinText, mfn, mgn, swapWord, working:{no,tier,agoMin} }]
 */
export function BayProgressTable({ rows = [], mode = 'discharge', className = '', footer }) {
  const lod = mode === 'loading';
  const tone = lod ? 'lod' : 'dis';
  const sideLabel = lod ? '선적' : '양하';

  const columns = [
    {
      key: 'bay',
      label: '베이',
      render: (r) => (
        <div className="min-w-0 space-y-t1-1">
          <div className="whitespace-nowrap text-t1-md font-semibold text-t1-ink">{r.label}</div>
          {r.members ? (
            <div className="whitespace-nowrap text-t1-xs break-keep text-t1-ink-2">{r.members}</div>
          ) : null}
          {r.twinText ? (
            <div className="text-t1-xs break-keep text-t1-ink-2">{r.twinText}</div>
          ) : null}
          {r.mfn || r.mgn || r.swapWord ? (
            <div className="flex flex-wrap gap-t1-1">
              {r.mfn ? <StatusChip tone="warn" label={`MFN +${r.mfn}`} /> : null}
              {r.mgn ? <StatusChip tone="info" label={`MGN −${r.mgn}`} /> : null}
              {r.swapWord ? <StatusChip tone="danger" label={r.swapWord} /> : null}
            </div>
          ) : null}
        </div>
      ),
    },
    {
      key: 'progress',
      label: '진행',
      render: (r) => {
        const pct = r.total > 0 ? Math.round((r.done / r.total) * 100) : 0;
        return (
          <div className="min-w-[120px] space-y-t1-1">
            <ProgressBar
              value={r.done}
              max={r.total}
              tone={r.done >= r.total ? 'ok' : tone}
              label={`${r.label} ${sideLabel} 진행`}
            />
            <div className="whitespace-nowrap text-t1-xs tabular-nums text-t1-ink-2">
              {r.done}/{r.total} · {pct}%
            </div>
          </div>
        );
      },
    },
    {
      key: 'remain',
      label: '남음',
      align: 'right',
      render: (r) => {
        const rem = Math.max(0, r.total - r.done);
        return (
          <span
            className={cx(
              'whitespace-nowrap text-t1-md font-bold tabular-nums',
              rem > 0 ? 'text-t1-warn-hi' : 'text-t1-ok-hi',
            )}
          >
            {rem}대
          </span>
        );
      },
    },
    {
      key: 'state',
      label: '상태',
      render: (r) => {
        const done = r.done >= r.total && r.total > 0;
        return (
          <div className="min-w-0 space-y-t1-1">
            {done ? (
              <StatusChip tone="ok" icon={CheckCircle2} label="완료" />
            ) : r.working ? (
              <StatusChip tone="ok" icon={Activity} label="작업 중" />
            ) : (
              <StatusChip tone={tone} icon={Clock3} label="남음" />
            )}
            {r.working ? (
              <div className="text-t1-xs break-keep text-t1-ink-2">
                {[r.working.no, r.working.tier].filter(Boolean).join(' ')}
                {r.working.agoMin != null ? ` · ${r.working.agoMin}분 전` : ''}
              </div>
            ) : null}
          </div>
        );
      },
    },
  ];

  //  폰 폭에서는 칸 좌우 여백을 좁힌다 — 표가 테두리보다 넓어 오른쪽이 잘리고 바닥 줄 끝이 표와 어긋나던 것(총괄 지시 #19)
  const narrow = 'max-sm:px-t1-1';
  return (
    <Table
      className={className}
      columns={columns.map((c) => ({ ...c, className: [c.className, narrow].filter(Boolean).join(' '), headClassName: [c.headClassName, narrow].filter(Boolean).join(' ') }))}
      rows={rows}
      rowKey={(r) => r.id || r.label}
      caption={`베이별 진행 (${sideLabel})`}
      footer={footer}
      emptyText="아직 베이 자료가 없습니다"
    />
  );
}

export default Table;
