import React from 'react';
import { AlertCircle, AlertTriangle, CalendarDays, ChevronDown, ChevronRight } from 'lucide-react';

import { StatusChip } from '../components/ui/Chip.jsx';
import { ProgressBar } from '../components/ui/Table.jsx';
import { crewLine, cx, hasSide, sideVoy, voyPair } from './homeShared.js';
import PrevPortNote, { LateMark } from '../components/PrevPortNote.jsx';

/* ============================================================================
   TallyOne — 항차 홈 «배 목록» 조각 (의뢰 20261219-01 · 미르 독자안 · 교체본 -2)

   HomePage.jsx 안에 있던 목록 그리기 조각을 따로 나눈 파일이다.
     FoldBar : 접힘 줄 (그 밖의 배 · 자료 대기 · 선박 실 정책)
     RowBar  : 줄 안의 작은 진행 막대 (양하/선적) — 줄마다 그 줄의 항차번호
     ShipRow : 배 목록 한 줄 — 누르면 상세 펼침 (onSelect)

   - 넘어온 자료(v · crew · now)만 읽고, 누르면 onSelect 만 부른다.
   - 색 · 글자 크기 · 간격은 tailwind.config.js theme 의 t1 이름만 쓴다.
   - 조작 단추는 최소 높이 48px (min-h-[48px]).

   교체본 1-A (20261221-11) 에서 바뀐 것 — 양하·선적 줄마다 그 줄의 항차번호
   - RowBar 가 이름표(양하/선적) 옆에 그 줄의 항차번호(voyage)를 함께 보인다.
       양하 2649E 자료 없음 / 선적 2649W 0/49
   - 항차번호는 sideVoy(v, mode) 로 그 줄에만 붙는 번호만 고른다
     (다른 쪽 항차번호를 복사·재사용하지 않는다).
   - 그 쪽 자료가 아직 없어도(absent·없음) 항차번호가 있으면 줄을 그려 «자료 없음» 을 적는다.
   - 항차번호가 줄마다 붙으므로 머리 부제의 «voy_d / voy_l» 합친 글은 줄이 있을 때 뺀다.
     (줄이 하나도 없을 때만 예전처럼 voyPair 를 부제에 남긴다.)
   ========================================================================== */

/* ── 접힘 줄 (자료 대기 · 선박 실 정책 · 그 밖의 배) ───────────────────────── */
function FoldBar({ icon: Icon, iconTone = 'text-t1-ink-2', title, sub, open, onClick, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      className={cx(
        'flex min-h-[48px] w-full min-w-0 items-center gap-t1-2 rounded-t1-card border border-t1-line bg-t1-panel px-t1-3 py-t1-2 text-left transition-colors duration-t1 hover:bg-t1-panel-2',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-t1-accent',
        className,
      )}
    >
      <Icon aria-hidden="true" strokeWidth={2.25} className={cx('h-t1-5 w-t1-5 shrink-0', iconTone)} />
      <span className="shrink-0 whitespace-nowrap text-t1-md font-semibold text-t1-ink">{title}</span>
      {sub ? <span className="min-w-0 flex-1 truncate text-t1-xs text-t1-ink-3">{sub}</span> : <span className="flex-1" />}
      {open ? (
        <ChevronDown aria-hidden="true" strokeWidth={2.25} className="h-t1-5 w-t1-5 shrink-0 text-t1-ink-3" />
      ) : (
        <ChevronRight aria-hidden="true" strokeWidth={2.25} className="h-t1-5 w-t1-5 shrink-0 text-t1-ink-3" />
      )}
    </button>
  );
}

/* ── 줄 안의 작은 진행 막대 (양하/선적) ───────────────────────────────────── */
function RowBar({ label, mode, side, voyage }) {
  const lod = mode === 'loading';
  const voy = voyage ? String(voyage).trim() : '';
  const noData = !side || side.absent;
  const rowAttrs = { 'data-row-bar': mode, 'data-voy': voy || undefined };

  const badge = (
    <span
      className={cx(
        'inline-flex shrink-0 items-center rounded-t1-xs border px-t1-2 py-t1-0 text-t1-xs font-bold leading-tight',
        lod ? 'border-t1-lod bg-t1-lod-soft text-t1-lod-hi' : 'border-t1-dis bg-t1-dis-soft text-t1-dis-hi',
      )}
    >
      {label}
    </span>
  );
  const voyTag = voy ? (
    <span className="shrink-0 whitespace-nowrap text-t1-xs font-bold tabular-nums text-t1-ink">{voy}</span>
  ) : null;

  /* 그 쪽 자료가 아직 없다 — 항차번호만 있고 EDI·리스트·예보가 없으면 «자료 없음» */
  if (noData) {
    const fc = side && side.forecastN != null ? side.forecastN : null;
    return (
      <span
        {...rowAttrs}
        data-row-state={fc != null ? 'forecast' : 'none'}
        className="flex min-w-0 flex-wrap items-center gap-x-t1-2 gap-y-t1-1"
      >
        {badge}
        {voyTag}
        {fc != null ? (
          <span className="whitespace-nowrap text-t1-xs font-bold text-t1-warn-hi">예상 {fc}대</span>
        ) : (
          <span className="break-keep text-t1-xs font-semibold text-t1-ink-3">자료 없음</span>
        )}
      </span>
    );
  }

  if (side.cancelled) {
    return (
      <span
        {...rowAttrs}
        data-row-state="cancelled"
        className="flex min-w-0 flex-wrap items-center gap-x-t1-2 gap-y-t1-1"
      >
        {badge}
        {voyTag}
        <span className="flex min-w-0 items-center gap-t1-1 text-t1-xs font-semibold text-t1-danger-hi">
          <AlertTriangle aria-hidden="true" strokeWidth={2.25} className="h-t1-4 w-t1-4 shrink-0" />
          <span className="break-keep">전량 캔슬</span>
        </span>
      </span>
    );
  }

  const pct = side.total > 0 ? Math.round((side.done / side.total) * 100) : 0;
  const showForecast = side.total === 0 && side.forecastN != null;
  return (
    <span
      {...rowAttrs}
      data-row-state={showForecast ? 'forecast' : 'ready'}
      data-total={side.total}
      className="flex min-w-0 flex-wrap items-center gap-x-t1-2 gap-y-t1-1"
    >
      {badge}
      {voyTag}
      <span className="min-w-0 grow shrink basis-t1-6">
        <ProgressBar
          value={side.done}
          max={side.total}
          size="sm"
          tone={pct >= 100 ? 'ok' : lod ? 'lod' : 'dis'}
          label={`${label}${voy ? ` ${voy}` : ''} 진행`}
        />
      </span>
      <span
        className={cx(
          'shrink-0 whitespace-nowrap text-t1-xs font-bold tabular-nums',
          showForecast ? 'text-t1-warn-hi' : 'text-t1-ink',
        )}
      >
        {showForecast ? (
          `예상 ${side.forecastN}대`
        ) : (
          <>
            {side.done}
            <span className="text-t1-ink-3">/{side.total}</span>
          </>
        )}
      </span>
    </span>
  );
}

/* ── 배 목록 한 줄 ───────────────────────────────────────────────────────── */
function ShipRow({ v, crew, now, selected, expanded, onSelect }) {
  const dis = hasSide(v, 'discharge') ? v.discharge : null;
  const loa = hasSide(v, 'loading') ? v.loading : null;
  /* 줄마다 그 줄의 항차번호 (양하 줄 = 양하 항차, 선적 줄 = 선적 항차) */
  const disVoy = sideVoy(v, 'discharge');
  const loaVoy = sideVoy(v, 'loading');
  /* 자료가 없어도(absent) 그 줄의 항차번호가 있으면 줄을 그린다 — «양하 2649E 자료 없음» */
  const showDis = !!(dis || disVoy);
  const showLoa = !!(loa || loaVoy);
  const hasLines = showDis || showLoa;
  const disSide = dis || (v.discharge && v.discharge.absent ? v.discharge : null);
  const loaSide = loa || (v.loading && v.loading.absent ? v.loading : null);
  const rail = v.pier === 'PCTC' ? 'bg-t1-dis' : v.pier === 'PNCT' ? 'bg-t1-chief' : 'bg-t1-line-strong';
  /* 항차번호는 양하·선적 줄이 각각 보인다 — 줄이 있을 때는 머리 부제에서 뺀다 */
  const sub = [hasLines ? '' : voyPair(v), v.berth, v.pier].filter(Boolean).join(' · ');
  const st = crewLine(v, crew);
  const sched = v.schedText || '';

  const alerts = [];
  if (v.podIssueCount > 0) {
    alerts.push(<StatusChip key="pod" tone="warn" icon={AlertTriangle} label={`목적지 확인 ${v.podIssueCount}`} />);
  }
  if (v.dictMissing) alerts.push(<StatusChip key="dict" tone="neutral" label="사전에 없음" />);
  [dis && ['discharge', '양하', dis], loa && ['loading', '선적', loa]].forEach((t) => {
    if (!t) return;
    const [mode, lbl, s] = t;
    if (!s.forecastEdi && !s.listOnly && !s.partialEdi && s.missing > 0) {
      alerts.push(<StatusChip key={`${mode}-miss`} tone="danger" icon={AlertCircle} label={`${lbl} 누락 ${s.missing}`} />);
    }
    if (s.planOnly || s.forecastEdi) {
      alerts.push(<StatusChip key={`${mode}-fc`} tone="warn" label={`${lbl} 예상`} />);
    }
  });

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-expanded={expanded}
      data-ship-row={v.key}
      className={cx(
        'flex min-h-[48px] w-full min-w-0 items-stretch gap-t1-3 rounded-t1-card border-2 p-t1-3 text-left shadow-t1-card transition-colors duration-t1',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-t1-accent',
        selected || expanded ? 'border-t1-accent bg-t1-panel' : 'border-t1-line bg-t1-panel hover:bg-t1-panel-2',
      )}
    >
      <span aria-hidden="true" className={cx('w-t1-1 shrink-0 rounded-t1-pill', rail)} />
      <span className="min-w-0 flex-1 space-y-t1-2">
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-t1-2 gap-y-t1-1">
          <span className="break-keep text-t1-xl font-bold leading-tight text-t1-ink">{v.vsl}</span>
          {sub ? <span className="break-keep text-t1-xs font-semibold text-t1-ink-2">{sub}</span> : null}
          {st ? (
            <span className={cx('ml-auto inline-flex min-w-0 items-center gap-t1-1 text-t1-xs font-semibold', st.tone)}>
              <span aria-hidden="true" className={cx('inline-block h-t1-2 w-t1-2 shrink-0 rounded-t1-pill', st.dot)} />
              <span className="break-keep">{st.text}</span>
            </span>
          ) : null}
        </span>

        <span className="flex min-w-0 flex-wrap items-center gap-t1-1 text-t1-xs text-t1-ink-3">
          <CalendarDays aria-hidden="true" strokeWidth={2.25} className="h-t1-4 w-t1-4 shrink-0" />
          <span className="break-keep" data-sched="1">{sched}</span>
          <LateMark note={v.prevPort} />
        </span>

 {v.pilotText ? <span className="block break-keep text-t1-xs font-semibold text-t1-info-hi" data-pilot="1">{v.pilotText}</span> : null}
        <PrevPortNote note={v.prevPort} as="span" className="block break-keep text-t1-xs font-semibold text-t1-info-hi" />

        {hasLines ? (
          <span className="block space-y-t1-2">
            {showDis ? <RowBar label="양하" mode="discharge" side={disSide} voyage={disVoy} /> : null}
            {showLoa ? <RowBar label="선적" mode="loading" side={loaSide} voyage={loaVoy} /> : null}
          </span>
        ) : v.forecast && v.forecast.n != null ? (
          <span className="block text-t1-xs font-semibold text-t1-warn-hi">
            {v.forecast.mode === 'discharge' ? '양하' : v.forecast.mode === 'loading' ? '선적' : ''} 예상{' '}
            {v.forecast.n}대
          </span>
        ) : (
          <span className="block text-t1-xs font-semibold text-t1-ink-3">자료 대기</span>
        )}

        {alerts.length ? <span className="flex flex-wrap items-center gap-t1-1">{alerts}</span> : null}
      </span>
    </button>
  );
}

export { FoldBar, RowBar, ShipRow };
export default ShipRow;
