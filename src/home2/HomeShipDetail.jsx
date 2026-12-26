import React, { useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Anchor,
  ArrowDown,
  ArrowUp,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardPaste,
  FileText,
  Hourglass,
  Lock,
  MapPin,
  RefreshCw,
  Ship,
  Trash2,
  Users,
  Zap,
} from 'lucide-react';

import { Button } from '../components/ui/Button.jsx';
import { FilterChip, StatusChip } from '../components/ui/Chip.jsx';
import { BayProgressTable, ProgressBar } from '../components/ui/Table.jsx';
import { agoText, cx, dayDiff, dayLabel, fmtCn, hasSide, hm, mdhm, pad2, sideVoy, srcMark, voyPair } from './homeShared.js';
import PrevPortNote, { LateMark } from '../components/PrevPortNote.jsx';

/* ============================================================================
   TallyOne — 홈 «배 상세» 조각 (의뢰 20261219-01 · 미르 독자안 · 교체본 -2)

   HomePage.jsx 안에 있던 배 상세 창(펼침)을 따로 나눈 파일이다.
     HomeShipDetail : 머리 · 딱지 · 항로 · 예보 · 양하/선적 칸 · 접속 현황 ·
                      실 정책 입구 · 베이별 진행 표 · 자료 대수 · 동작 단추
     SideBox        : 양하 · 선적 칸 (누르면 그 작업 열기)
     CancelledSide  : 전량 캔슬 안내
     MissingSideNote: 자료 미도착 · 없음 안내

   - 폰에서는 배 줄 아래에 펼치고, 1024px 이상에서는 오른쪽 칸에 그린다(HomePage).
   - 단추는 넘겨받은 콜백만 부른다 (onOpenVoyage · onRequestProcessNow ·
     onCompleteRequest · onUndoComplete · onDeleteRequest · onEditShipPolicy).
   - 색 하드코딩 없음 — tailwind.config.js theme 의 t1 이름만.
   ========================================================================== */

/* ── 상세 안의 양하 · 선적 칸 (누르면 그 작업 열기) ───────────────────────── */
function SideBox({ v, mode, side, onOpen }) {
  const lod = mode === 'loading';
  const label = lod ? (side.prePlan ? '선적 예정' : '선적') : '양하';
  /* 이 칸의 항차번호 — 양하 칸에는 양하 항차, 선적 칸에는 선적 항차만 (교체본 1-A) */
  const voyage = sideVoy(v, mode);
  const pct = side.total > 0 ? Math.round((side.done / side.total) * 100) : 0;

  const summary = (() => {
    if (side.summaryMode === 'planOnly') {
      return (
        <>
          <span className="text-t1-xs text-t1-ink-2">
            평택 <b className="text-t1-ok-hi">{side.planSlots}</b>자리
          </span>
          <span className="text-t1-ink-3">·</span>
          <span className="text-t1-xs text-t1-ink-2">
            리스트 <b className={side.recCount > 0 ? 'text-t1-ok-hi' : 'text-t1-warn-hi'}>{side.recCount}</b>
          </span>
          <StatusChip tone="chief" label="컨펌전" />
        </>
      );
    }
    if (side.summaryMode === 'forecastEdi') {
      return (
        <>
          <span className="text-t1-xs text-t1-ink-2">
            평택 <b className="text-t1-ok-hi">{side.recCount}</b>
          </span>
          <span className="text-t1-ink-3">·</span>
          <span className="text-t1-xs text-t1-ink-3">예상EDI {side.ptk}</span>
          <StatusChip tone="warn" label="예상 EDI · 확정 대기" />
        </>
      );
    }
    if (side.summaryMode === 'listOnly') {
      return (
        <>
          <span className="text-t1-xs text-t1-ink-2">
            평택 <b className="text-t1-ok-hi">{side.recCount}</b>
          </span>
          <StatusChip tone="info" label="리스트만 · EDI 대기" />
        </>
      );
    }
    if (side.summaryMode === 'partialEdi') {
      return (
        <>
          <span className="text-t1-xs text-t1-ink-2">
            평택 <b className="text-t1-ok-hi">{side.recCount}</b>
          </span>
          <span className="text-t1-ink-3">·</span>
          <span className="text-t1-xs text-t1-ink-3">매칭 {side.matched}</span>
          <StatusChip tone="warn" label={`부분 EDI ${side.ptk}`} />
        </>
      );
    }
    return (
      <>
        <span className="text-t1-xs text-t1-ink-2">
          평택 <b className={side.matched > 0 ? 'text-t1-ok-hi' : 'text-t1-warn-hi'}>{side.ptk}</b>
        </span>
        <span className="text-t1-ink-3">·</span>
        <span className="text-t1-xs text-t1-ink-2">
          매칭 <b className={side.matched > 0 ? 'text-t1-ok-hi' : ''}>{side.matched}</b>
        </span>
        {side.luggage > 0 ? <StatusChip tone="info" label={`LUGGAGE ${side.luggage}`} /> : null}
        {!(side.forecastEdi || side.listOnly || side.partialEdi) && side.missing > 0 ? (
          <span className="text-t1-xs font-semibold text-t1-danger-hi">누락 {side.missing}</span>
        ) : null}
        {side.dummyE > 0 || side.emptyConfirmed > 0 ? (
          <span className="text-t1-xs font-semibold text-t1-chief-hi">
            실 {side.ptk - (side.dummyE || 0)}
            {side.dummyE > 0 && !(side.emptyConfirmed > 0) ? `+가상E${side.dummyE}` : ''}
            {side.emptyConfirmed > 0
              ? side.emptyConfirmedAdd > 0
                ? ` + E확정 ${side.emptyConfirmed} = 총 ${side.ptk - side.dummyE + side.emptyConfirmedAdd}`
                : ` + E확정 ${side.emptyConfirmed} · EDI반영`
              : ''}
          </span>
        ) : null}
        {side.shiftCount > 0 ? (
          <span className="text-t1-xs font-semibold text-t1-info-hi">
            쉬프팅 {side.shiftCount}
            {side.shiftState === 'planned' ? ' 예정' : side.shiftState === 'mismatch' ? ' 불일치' : ''}
            {(side.shiftMoves || 0) > 0
              ? ` (${side.shiftMoveLabel || '모브'} ${side.shiftMoves}/${side.shiftCount})`
              : ''}
          </span>
        ) : null}
        {side.virtualFromList ? <StatusChip tone="chief" label="가상/리스트" /> : null}
      </>
    );
  })();

  const big =
    side.total === 0 && side.forecastN != null ? (
      <span className="flex flex-wrap items-baseline gap-x-t1-2 gap-y-t1-1">
        <span className="text-t1-md font-bold text-t1-warn-hi">예상</span>
        <span className="text-t1-num font-bold leading-none tabular-nums text-t1-warn-hi">{side.forecastN}</span>
        <span className="text-t1-md font-bold text-t1-warn-hi">대</span>
        <span className="text-t1-xs break-keep text-t1-ink-2">
          카톡 예보 · 풀 {side.forecastFull || 0} · 엠티 {side.forecastEmpty || 0}
        </span>
      </span>
    ) : (
      <span className="flex flex-wrap items-baseline gap-x-t1-2 gap-y-t1-1">
        <span className="text-t1-2xl font-bold leading-none tabular-nums text-t1-ink">{side.done}</span>
        <span className="text-t1-md font-bold tabular-nums text-t1-ink-2">/ {side.total}</span>
        <span className={cx('text-t1-md font-bold', lod ? 'text-t1-lod-hi' : 'text-t1-dis-hi')}>{pct}%</span>
        {!lod && side.mfn > 0 ? (
          <span className="text-t1-xs font-semibold break-keep text-t1-warn-hi">
            {side.mfnNote || `MFN ${side.mfn}`}
          </span>
        ) : null}
      </span>
    );

  return (
    <button
      type="button"
      onClick={() => onOpen && onOpen(mode)}
      title={`눌러서 ${label}${voyage ? ` ${voyage}` : ''} 열기`}
      className={cx(
        'flex min-h-[48px] w-full min-w-0 flex-col gap-t1-2 rounded-t1-card border-2 bg-t1-panel p-t1-3 text-left shadow-t1-card transition-colors duration-t1 hover:bg-t1-panel-2',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-t1-accent',
        lod ? 'border-t1-lod' : 'border-t1-dis',
      )}
    >
      <span className="flex min-w-0 flex-wrap items-center gap-x-t1-2 gap-y-t1-1">
        <span
          className={cx(
            'inline-flex shrink-0 items-center rounded-t1-xs px-t1-2 py-t1-1 text-t1-sm font-bold leading-none',
            lod ? 'bg-t1-lod-soft text-t1-lod-hi' : 'bg-t1-dis-soft text-t1-dis-hi',
          )}
        >
          {label}
        </span>
        {voyage ? (
          <span
            data-side-voy={mode}
            className="shrink-0 whitespace-nowrap text-t1-sm font-bold tabular-nums text-t1-ink-2"
          >
            {voyage}
          </span>
        ) : null}
        {summary}
      </span>

      {big}

      <ProgressBar
        value={side.done}
        max={side.total}
        tone={pct >= 100 ? 'ok' : lod ? 'lod' : 'dis'}
        label={`${label} 진행`}
      />

      <span className="flex min-w-0 flex-wrap items-center gap-x-t1-2 gap-y-t1-1">
        {side.rem != null ? (
          <StatusChip
            tone={side.rem > 0 ? 'warn' : 'ok'}
            title={`남은 대수 — ${side.rem > 0 ? '아직 남음' : '다 끝남'}`}
            label={
              <>
                남음 <b className="text-t1-md tabular-nums">{side.rem}</b>
                {side.rem > 0 && !lod && side.mgnN > 0 ? (
                  <span className="font-normal text-t1-info-hi"> · {side.mgnNote || `MGN 후보 ${side.mgnN}`}</span>
                ) : null}
              </>
            }
          />
        ) : null}
        {side.term ? (
          <StatusChip
            tone="info"
            title={`터미널 본선 작업 현황(호기 합계) — 검수원이 앱에서 누른 완료와는 별개이며 다를 수 있습니다.${side.termOver ? ' 계획보다 커서 타 항 하역분이 섞였을 수 있습니다.' : ''}`}
            label={
              <>
                본선 <b className="tabular-nums">{side.term.done}</b>/
                <span className="tabular-nums">{side.term.done + side.term.rest}</span>
                {side.termOver ? ' 확인' : ''}
              </>
            }
          />
        ) : null}
        {side.liveHold ? (
          <StatusChip
            tone="warn"
            icon={AlertTriangle}
            label={`터미널 ${side.liveHold.n}대 반영 보류${side.liveHold.whole ? ' (터미널 자료 전체)' : ''}`}
          />
        ) : null}
        {side.ckBad ? (
          <StatusChip
            tone="danger"
            icon={AlertCircle}
            label={`검산 틀림 ${side.ckBad.n}대 — ${(side.ckBad.cns || []).slice(0, 3).map(fmtCn).join(' ')}${side.ckBad.n > 3 ? ' …' : ''}`}
          />
        ) : null}
        {side.cancelSusp ? (
          <StatusChip
            tone="warn"
            icon={AlertTriangle}
            label={`계획·리스트에 없음(캔슬 의심) ${side.cancelSusp.n}대 — ${(side.cancelSusp.cns || []).slice(0, 3).map(fmtCn).join(' ')}${side.cancelSusp.n > 3 ? ' …' : ''}`}
          />
        ) : null}
        {side.madeLeft ? (
          <StatusChip tone="warn" icon={AlertTriangle} label={`제작컨 ${side.madeLeft.n}대 — 터미널 기록 없음, 수기 확인`} />
        ) : null}
        {side.termFix ? (
          <StatusChip
            tone="info"
            icon={RefreshCw}
            label={`터미널 자료로 EDI 고침 ${side.termFix.n}대${side.termFix.moved ? ` · 터미널 자리로 ${side.termFix.moved}칸` : ''}`}
          />
        ) : null}
        {side.planQty != null ? (
          <StatusChip
            tone={side.planGap && side.planGap !== 0 ? 'warn' : 'neutral'}
            title="터미널 배정 수량과 앱 수집량 대조 — 배정 수량은 예정치가 섞일 수 있어 참고치입니다."
            label={
              <>
                배정 {side.planQty}
                {side.planFrExtra > 0 ? `(+${side.planFrExtra})` : ''}
                {side.planGap === 0 ? ' ✓' : side.planGap ? ` (앱 ${side.planGap > 0 ? '+' : ''}${side.planGap})` : ''}
                {side.planDocWarn ? ' · 서류 확인' : ''}
                {side.planDocOffExpect != null ? ` · 서류 ${side.planDocOffExpect}` : ''}
              </>
            }
          />
        ) : null}
        {side.lastDoneAgoMin != null ? (
          <span className="text-t1-xs text-t1-ink-3">마지막 {agoText(side.lastDoneAgoMin)}</span>
        ) : null}
      </span>
    </button>
  );
}

function CancelledSide({ label, voyage }) {
  const head = voyage ? `${label} ${voyage}` : label;
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-t1-2 rounded-t1-card border-2 border-t1-danger bg-t1-panel p-t1-3">
      <StatusChip tone="danger" icon={AlertTriangle} label={`${head} 전량 캔슬`} />
      <span className="text-t1-xs break-keep text-t1-ink-2">배정목록 {label} 0대</span>
    </div>
  );
}

function MissingSideNote({ label, qty, forecastN, voyage }) {
  const head = voyage ? `${label} ${voyage}` : label;
  if (forecastN != null) {
    return (
      <div className="flex min-w-0 flex-wrap items-center gap-t1-2 rounded-t1-card border-2 border-t1-warn bg-t1-panel p-t1-3">
        <span className="text-t1-xs font-semibold break-keep text-t1-warn-hi">
          {head} 예상 <b className="text-t1-lg">{forecastN}</b>대
        </span>
        <span className="text-t1-xs text-t1-ink-3">· 카톡 예보 · 자료 대기</span>
      </div>
    );
  }
  const has = qty != null;
  const n = Number(qty) || 0;
  let chip;
  if (has && n > 0) chip = <StatusChip tone="warn" icon={Hourglass} label={`${head} 자료 미도착 — 배정 ${label} ${n}`} />;
  else if (has) chip = <StatusChip tone="neutral" label={`${head} 없음 — 배정에도 0 (정상)`} />;
  else chip = <StatusChip tone="neutral" label={`${head} 자료 없음 · 배정 수량 미상`} />;
  return <div className="flex min-w-0 flex-wrap items-center gap-t1-2 rounded-t1-card border border-t1-line bg-t1-panel p-t1-3">{chip}</div>;
}

/* ── 배 상세 (접힘/펼침) ──────────────────────────────────────────────────── */
export function HomeShipDetail({
  v,
  crew,
  now,
  viewOnly,
  onOpenVoyage,
  onRequestProcessNow,
  onCompleteRequest,
  onUndoComplete,
  onDeleteRequest,
  onEditShipPolicy,
  pinActs = false,   // 컴 — 내용은 칸 안에서 내려가고 동작 단추 줄은 칸 아래에 붙박이
}) {
  const [bayPick, setBayPick] = useState('');
  const dis = hasSide(v, 'discharge') ? v.discharge : null;
  const loa = hasSide(v, 'loading') ? v.loading : null;
  const dep = v.departBadge;
  const pair = voyPair(v);

  /* ① 머리 — 배 이름(누르면 그 배 화면) · 정식 이름 · 항로 · 문제 알림 · 열기 단추 */
  const metaLine = [v.vslFull, pair, v.carrier].filter(Boolean).join(' · ');

  /* ② 딱지 — 부두 · 작업일시 · 배정 · 신고도착 · 출항 · 자동 · 자료 상태 · 자동삭제 */
  const tags = [];
  if (v.pier === 'PCTC') {
    tags.push(<StatusChip key="pier" tone="dis" icon={MapPin} label={`PCTC${v.berth ? ` · ${v.berth}` : ''}`} />);
  } else if (v.pier === 'PNCT') {
    tags.push(<StatusChip key="pier" tone="chief" icon={MapPin} label={`PNCT${v.berth ? ` · ${v.berth}` : ''}`} />);
  } else if (v.berth) {
    tags.push(<StatusChip key="pier" tone="neutral" icon={MapPin} label={v.berth} />);
  }

  if (dep) {
    const depTxt = `${
      v.eta != null ? `${dayLabel(v.eta, now)} ${hm(v.eta)} ~ ` : '시작 미정 ~ '
    }출항 ${dayLabel(dep.at, now)} ${hm(dep.at)} ${dep.src === 'pilot' ? '도선' : 'PORT-MIS'}`;
    tags.push(
      <StatusChip
        key="sched"
        tone={dep.at < now ? 'neutral' : 'lod'}
        icon={CalendarDays}
        label={`${depTxt}${dep.delayed ? ' · 지연' : ''}`}
        title="출항 배지 — 선적 잔여가 적어지면 출항 시각으로 바뀝니다."
      />,
    );
    tags.push(<LateMark key="late" note={v.prevPort} />);
  } else if (v.eta == null && v.etd == null) {
    tags.push(<StatusChip key="sched" tone="neutral" icon={CalendarDays} label="일정 미상" />);
  } else {
    const inSrc =
      v.planSrcIn && v.planSrcOut
        ? v.planSrcIn === v.planSrcOut
          ? srcMark(v.planSrcIn)
          : `${srcMark(v.planSrcIn)}~${srcMark(v.planSrcOut)}`
        : srcMark(v.etaSrc);
    const head = v.eta != null ? `${dayLabel(v.eta, now)} ${hm(v.eta)}` : '';
    const tail =
      v.etd != null
        ? v.eta != null && dayDiff(v.etd, v.eta) === 0
          ? hm(v.etd)
          : `${dayLabel(v.etd, now)} ${hm(v.etd)}`
        : '';
    const body = head && tail ? `${head} ~ ${tail}` : head || `~ ${tail}`;
    const past = v.etd != null && v.etd < now;
    tags.push(
      <StatusChip
        key="sched"
        tone={past ? 'neutral' : 'info'}
        icon={CalendarDays}
        label={`작업 ${body}${inSrc ? ` · ${inSrc}` : ''}${v.planAlt && v.planSrcIn === 'pilot' ? ' 확정' : ''}`}
        title={`작업 ${v.eta != null ? mdhm(v.eta) : '시작 미정'} ~ ${v.etd != null ? mdhm(v.etd) : '종료 미정'}`}
      />,
    );
    tags.push(<LateMark key="late" note={v.prevPort} />);
  }
  if (v.planAlt) {
    tags.push(
      <StatusChip
        key="alt"
        tone="chief"
        icon={ClipboardPaste}
        label={`배정 ${dayLabel(v.planAlt.at, now)} ${hm(v.planAlt.at)} ${v.planAlt.label}`}
        title={`터미널 선석배정이 정한 작업예정${v.planAlt.berth ? ` (${v.planAlt.berth})` : ''}`}
      />,
    );
  }
  if (v.pmEta != null) {
    tags.push(
      <StatusChip
        key="pm"
        tone="neutral"
        icon={Ship}
        label={`신고도착 ${dayLabel(v.pmEta, now) === '오늘' ? hm(v.pmEta) : mdhm(v.pmEta)}`}
        title="PORT-MIS 세관 신고 기준 항 도착시각입니다. 도선 시작·작업시작과는 다릅니다."
      />,
    );
  }
  if (!dep && v.pfDep != null) {
    tags.push(
      <StatusChip key="dep" tone="lod" icon={Anchor} label={`출항 ${dayLabel(v.pfDep, now)} ${hm(v.pfDep)} 도선`} />,
    );
  }
  if (v.autoRegistered) {
    tags.push(
      v.autoStatus === 'confirmed' ? (
        <StatusChip key="auto" tone="ok" label="자동(확정)" />
      ) : (
        <StatusChip key="auto" tone="warn" label="자동(수집중)" />
      ),
    );
  }
  if (v.dataFixedAt) {
    if (v.dataAt > v.dataFixedAt + 60000) {
      tags.push(<StatusChip key="data" tone="warn" icon={FileText} label={`수정본 ${mdhm(v.dataAt)}`} />);
    } else {
      tags.push(<StatusChip key="data" tone="ok" icon={CheckCircle2} label="자료 확정" />);
    }
  } else if (v.waitFor) {
    tags.push(
      <StatusChip
        key="data"
        tone="info"
        icon={Hourglass}
        label={`${v.waitFor}자료 대기중${v.dataAt ? ` · 갱신 ${mdhm(v.dataAt)}` : ''}`}
      />,
    );
  } else if (v.dataAt) {
    tags.push(<StatusChip key="data" tone="neutral" icon={FileText} label={`갱신 ${mdhm(v.dataAt)}`} />);
  } else if (v.hasData) {
    tags.push(<StatusChip key="data" tone="neutral" icon={FileText} label="갱신 —" />);
  } else {
    tags.push(<StatusChip key="data" tone="neutral" icon={FileText} label="자료 없음" />);
  }
  if (v.workDaysAgo >= 7) {
    tags.push(
      <StatusChip key="old" tone="warn" icon={AlertTriangle} label={`작업 ${v.workDaysAgo}일 전 (곧 자동삭제)`} />,
    );
  }

  /* ③ 항로(기항 순서 · 평택 다음) */
  const renderLane = () => {
    const lane = v.lane;
    if (!lane || !lane.code) return null;
    const ports = lane.ports || [];
    const nx = lane.nextPort;
    const pick = nx && nx.port;
    const basis = nx && nx.basis;
    return (
      <div className="min-w-0 text-t1-sm leading-snug break-keep text-t1-ink-2">
        <span className="text-t1-ink-3">항로 </span>
        <span className="font-semibold text-t1-info-hi">{lane.code}</span>
        {lane.name ? <span className="text-t1-ink-3"> · {lane.name}</span> : null}
        {ports.length ? (
          <span className="mt-t1-1 block text-t1-xs">
            {ports.map((pt, i) => {
              const isPtk = pt === '평택' || pt === 'PTK' || pt === 'KRPTK';
              const isNext = pick && pt === pick && !isPtk;
              return (
                <span key={`${pt}-${i}`}>
                  {i > 0 ? <span className="text-t1-ink-3"> › </span> : null}
                  <span className={isPtk ? 'font-semibold text-t1-ok-hi' : isNext ? 'font-semibold text-t1-lod-hi' : 'text-t1-ink-2'}>
                    {pt}
                  </span>
                </span>
              );
            })}
            {pick ? <span className="text-t1-lod-hi"> ← 평택 다음</span> : null}
            {basis === 'portmis' ? <span className="text-t1-ink-3"> · PORT-MIS 차항지</span> : null}
            {basis === 'cargo' ? (
              <span className="text-t1-ink-3">
                {' '}
                · 남는 화물 {nx.cnt}대{nx.hdrDisagree ? ` (자료 헤더는 ${nx.hdr})` : ''}
              </span>
            ) : null}
            {basis === 'header' ? <span className="text-t1-ink-3"> · 자료 헤더</span> : null}
            {!nx || basis === 'unsure' ? (
              <span className="text-t1-ink-3">
                {' '}
                · 항로표 기준
                {nx ? ` (화물로는 ${nx.cargo} ${nx.cnt} · ${nx.second} ${nx.secondCnt} — 못 가림)` : ''}
              </span>
            ) : null}
            {lane.src ? <span className="text-t1-ink-3"> · {lane.src}</span> : null}
          </span>
        ) : (
          <span className="text-t1-warn-hi"> · 기항 순서 미등록</span>
        )}
      </div>
    );
  };

  /* ④ 카톡 물량 예보 (EDI 도착 전에만) */
  const renderForecast = () => {
    const f = v.forecast;
    if (!f) return null;
    if (f.hasQty === false) {
      if (!f.urgentCount && !f.luggageCount) return null;
      return (
        <div className="flex flex-wrap gap-t1-2">
          {f.urgentCount ? <StatusChip tone="danger" icon={AlertTriangle} label={`긴급 ${f.urgentCount}대`} /> : null}
          {f.luggageCount ? <StatusChip tone="chief" icon={Lock} label={`수화물 컨 ${f.luggageCount}대`} /> : null}
        </div>
      );
    }
    return (
      <div className="min-w-0 space-y-t1-1 rounded-t1-card border-2 border-dashed border-t1-warn bg-t1-warn-soft p-t1-3">
        <div className="flex flex-wrap items-center gap-t1-2 text-t1-sm font-semibold text-t1-warn-hi">
          <ClipboardPaste aria-hidden="true" strokeWidth={2.25} className="h-t1-4 w-t1-4 shrink-0" />
          <span className="break-keep">
            {f.mode === 'loading' ? '선적' : '양하'} 예보 {f.voy || ''} · {f.totalTeu || 0}TEU
          </span>
          <span className="text-t1-xs font-normal text-t1-ink-2">(EDI 도착 시 자동 대체)</span>
        </div>
        {f.fullText ? (
          <div className="text-t1-xs break-keep text-t1-ink-2">
            <b className="text-t1-ink">FULL</b> {f.fullText}
          </div>
        ) : null}
        {f.emptyText ? (
          <div className="text-t1-xs break-keep text-t1-ink-2">
            <b className="text-t1-ink">EMPTY</b> {f.emptyText}
          </div>
        ) : null}
        {f.luggageText ? <div className="text-t1-xs break-keep text-t1-ink-3">수화물 {f.luggageText}</div> : null}
        {f.urgentCount || f.luggageCount ? (
          <div className="flex flex-wrap gap-t1-2">
            {f.urgentCount ? <StatusChip tone="danger" icon={AlertTriangle} label={`긴급 ${f.urgentCount}대`} /> : null}
            {f.luggageCount ? <StatusChip tone="chief" icon={Lock} label={`수화물 컨 ${f.luggageCount}대`} /> : null}
          </div>
        ) : null}
      </div>
    );
  };

  /* ⑤ 양하 · 선적 칸 — 지금 하는 쪽을 먼저 */
  const disDone = !!(dis && dis.total > 0 && dis.done >= dis.total);
  const loaFirst = !!(dis && loa && disDone && loa.total > 0 && loa.done < loa.total);
  const renderSide = (mode) => {
    const s = mode === 'discharge' ? v.discharge : v.loading;
    const label = mode === 'loading' ? '선적' : '양하';
    const voyage = sideVoy(v, mode);
    /* 쪽 개체가 아예 없어도 그 줄의 항차번호가 있으면 «양하 2649E 자료 없음» 안내를 그린다 */
    if (!s) {
      if (!voyage) return null;
      return <MissingSideNote key={mode} label={label} qty={null} forecastN={null} voyage={voyage} />;
    }
    if (s.absent) return <MissingSideNote key={mode} label={label} qty={s.absentQty != null ? s.absentQty : null} forecastN={s.forecastN} voyage={voyage} />;
    if (s.cancelled) return <CancelledSide key={mode} label={label} voyage={voyage} />;
    return <SideBox key={mode} v={v} mode={mode} side={s} onOpen={(m) => onOpenVoyage && onOpenVoyage(v.key, m)} />;
  };
  const bothPresent = !!(dis && loa);

  /* ⑥ 베이별 진행 */
  const bayModes = ['discharge', 'loading'].filter(
    (m) => v.bays && v.bays[m] && (v.bays[m].rows || []).length > 0,
  );
  const defaultBay = (() => {
    if (bayModes.includes('discharge') && bayModes.includes('loading') && disDone) return 'loading';
    if (bayModes.includes('discharge')) return 'discharge';
    return bayModes[0] || '';
  })();
  const bayMode = bayModes.includes(bayPick) ? bayPick : defaultBay;
  const bay = bayMode ? v.bays[bayMode] : null;

  /* ⑦ 자료 대수 */
  const renderDataCounts = () => {
    const dc = v.dataCounts;
    if (!dc) return null;
    const modes = ['discharge', 'loading'].filter((m) => dc[m]);
    if (!modes.length) return null;
    return (
      <div className="text-t1-xs break-keep text-t1-ink-2">
        <span className="text-t1-ink-3">자료 — </span>
        {modes.map((m, i) => {
          const c = dc[m] || {};
          return (
            <span key={m}>
              {i > 0 ? ' / ' : ''}
              {m === 'loading' ? '선적' : '양하'} EDI <b className="text-t1-ink">{c.edi || 0}</b>
              {c.customs > 0 ? (
                <>
                  {' '}
                  · 세관 목록 <b className="text-t1-ink">{c.customs}</b>
                </>
              ) : null}
              {' · '}리스트 <b className="text-t1-ink">{c.list || 0}</b>
              {c.otherPort > 0 ? <span className="text-t1-ink-3"> · 타항 {c.otherPort} 제외</span> : null}
            </span>
          );
        })}
      </div>
    );
  };

  /* ⑧ 동작 — 지금 처리 · 양하/선적 완료(되돌리기) · 삭제 */
  const zap = v.zapState || '';
  const zapLabel =
    zap === 'run'
      ? '처리 중…'
      : zap === 'timeout'
        ? '응답 없음'
        : zap === 'ok'
          ? v.zapMessage || '반영됨'
          : zap === 'fail'
            ? v.zapMessage || '요청 실패'
            : '지금 처리';
  const zapVariant =
    zap === 'ok' ? 'ok' : zap === 'fail' || zap === 'timeout' ? 'dangerSoft' : zap === 'run' ? 'secondary' : 'warn';

  /* ⑨ 접속 검수원 · 작업중 */
  const active = (crew && crew.activeNames) || [];
  const chief = (crew && crew.chiefNames) || [];
  const standby = (crew && crew.standbyNames) || [];

  const body = (
    <>
      {/* ① 머리 */}
      <div className="flex min-w-0 flex-wrap items-start gap-x-t1-3 gap-y-t1-2">
        <button
          type="button"
          onClick={() => onOpenVoyage && onOpenVoyage(v.key)}
          title="눌러서 이 항차 열기"
          className="inline-flex min-h-[48px] shrink-0 items-center text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-t1-accent"
        >
          <span className="text-t1-3xl font-bold leading-none text-t1-ink">{v.vsl}</span>
        </button>
        <div className="min-w-0 flex-1 space-y-t1-1">
          <div className="text-t1-sm break-keep text-t1-ink-2">{metaLine}</div>
          <div className="flex flex-wrap items-center gap-t1-2">
            {v.podIssueCount > 0 ? (
              <button
                type="button"
                onClick={() => onOpenVoyage && onOpenVoyage(v.key, 'discharge')}
                title="목적지(POD)가 자료마다 다른 컨이 있습니다 — 눌러서 확인·확정"
                className="inline-flex min-h-[48px] items-center gap-t1-1 rounded-t1-chip border-2 border-t1-warn bg-t1-warn-soft px-t1-3 py-t1-1 text-t1-md font-semibold text-t1-warn-hi hover:bg-t1-panel-3"
              >
                <AlertTriangle aria-hidden="true" strokeWidth={2.25} className="h-t1-4 w-t1-4 shrink-0" />
                <span className="break-keep">목적지 확인 {v.podIssueCount}</span>
              </button>
            ) : null}
            {v.dictMissing ? <StatusChip tone="neutral" label="사전에 없음" /> : null}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-t1-2 max-sm:w-full">
          {dis ? (
            <Button className="max-sm:grow max-sm:basis-1/3" variant="disSolid" icon={ArrowDown} onClick={() => onOpenVoyage && onOpenVoyage(v.key, 'discharge')}>
              양하 열기
            </Button>
          ) : null}
          {loa ? (
            <Button className="max-sm:grow max-sm:basis-1/3" variant="lodSolid" icon={ArrowUp} onClick={() => onOpenVoyage && onOpenVoyage(v.key, 'loading')}>
              선적 열기
            </Button>
          ) : null}
          {!dis && !loa ? (
            <Button className="max-sm:grow max-sm:basis-1/3" variant="secondary" iconRight={ChevronRight} onClick={() => onOpenVoyage && onOpenVoyage(v.key)}>
              항차 열기
            </Button>
          ) : null}
        </div>
      </div>

      {/* ② 딱지 */}
      <div className="flex min-w-0 flex-wrap items-center gap-t1-2" data-ship-tags="1">{tags}</div>

      {/* 앞 항구(인천) 출항 — 일정 줄 바로 아래. 글은 homeVm 이 prevPort.prevPortNotice 로 만든 것 그대로 */}
      <PrevPortNote note={v.prevPort} className="break-keep text-t1-sm font-semibold text-t1-info-hi" />

      {/* ③ 항로 */}
      {renderLane()}

      {/* ④ 예보 */}
      {renderForecast()}

      {/* ⑤ 양하 · 선적 */}
      {v.discharge || v.loading || sideVoy(v, 'discharge') || sideVoy(v, 'loading') ? (
        <div className={cx('grid min-w-0 gap-t1-2', bothPresent ? 'sm:grid-cols-2' : 'grid-cols-1')}>
          {loaFirst ? (
            <>
              {renderSide('loading')}
              {renderSide('discharge')}
            </>
          ) : (
            <>
              {renderSide('discharge')}
              {renderSide('loading')}
            </>
          )}
        </div>
      ) : (
        <div className="rounded-t1-card border border-dashed border-t1-line bg-t1-panel-2 p-t1-3 text-t1-sm break-keep text-t1-ink-2">
          아직 자료가 없습니다 — EDI·리스트·카톡 물량 예보가 들어오면 여기에 대수가 나옵니다. 직접 올리려면 [항차 열기].
        </div>
      )}

      {/* ⑥ 접속 검수원 · 작업중 · 실 정책 한 줄 */}
      <div className="flex min-w-0 flex-wrap items-center gap-x-t1-2 gap-y-t1-1 text-t1-sm text-t1-ink-2">
        <Users aria-hidden="true" strokeWidth={2.25} className="h-t1-4 w-t1-4 shrink-0 text-t1-ok-hi" />
        {active.length || chief.length ? (
          <>
            <span className="inline-flex min-w-0 items-center gap-t1-1 font-semibold text-t1-ok-hi">
              <span aria-hidden="true" className="inline-block h-t1-2 w-t1-2 shrink-0 rounded-t1-pill bg-t1-ok" />
              <span className="break-keep">{[...active, ...chief.map((n) => `${n}(수석)`)].join(', ')} 작업중</span>
            </span>
            {v.termWorking ? (
              <span className="text-t1-xs text-t1-ink-2">
                · 검수원 {Math.max(v.crewN || 1, active.length + standby.length + chief.length)}명
              </span>
            ) : null}
            {!active.length && standby.length ? (
              <span className="text-t1-xs break-keep text-t1-ink-3">· 대기 {standby.join(', ')} (입력 없음)</span>
            ) : null}
          </>
        ) : standby.length ? (
          <>
            {v.termWorking ? (
              <span className="font-semibold text-t1-info-hi">
                본선 작업중 · 검수원 {Math.max(v.crewN || 1, standby.length)}명
              </span>
            ) : null}
            <span className="text-t1-xs break-keep text-t1-ink-2">대기 {standby.join(', ')} (입력 없음)</span>
          </>
        ) : v.termWorking ? (
          <span className="font-semibold text-t1-info-hi">본선 작업중 · 검수원 {Math.max(v.crewN || 1, 0)}명</span>
        ) : (
          <span className="text-t1-ink-3">대기 중</span>
        )}
        {v.policy ? (
          <button
            type="button"
            onClick={() => onEditShipPolicy && onEditShipPolicy({ vsl: v.vsl, ...v.policy })}
            title="눌러서 이 배의 실 정책 고치기"
            className="ml-auto max-sm:grow max-sm:justify-center inline-flex min-h-[48px] items-center gap-t1-1 rounded-t1-btn border-2 border-t1-line bg-t1-panel-2 px-t1-3 text-t1-xs font-semibold text-t1-ink-2 hover:bg-t1-panel-3 disabled:opacity-60"
          >
            <Lock aria-hidden="true" strokeWidth={2.25} className="h-t1-4 w-t1-4 shrink-0" />
            <span className="break-keep">실 정책 · {v.policy.label || '일반'} ›</span>
          </button>
        ) : null}
      </div>

      {/* ⑦ 베이별 진행 */}
      {bay ? (
        <div className="min-w-0 space-y-t1-2">
          <div className="flex min-w-0 flex-wrap items-center gap-x-t1-2 gap-y-t1-1">
            <span className="text-t1-md font-semibold text-t1-ink">
              베이별 진행 ({bayMode === 'loading' ? '선적' : '양하'})
            </span>
            <span className="text-t1-xs break-keep text-t1-ink-2">
              평택분 {bay.total}대 · {(bay.rows || []).length}개 베이
            </span>
            {bayModes.length > 1 ? (
              <span className="ml-auto flex flex-wrap gap-t1-2 max-sm:ml-0 max-sm:w-full max-sm:[&>*]:flex-1">
                {bayModes.map((m) => (
                  <FilterChip
                    key={m}
                    active={bayMode === m}
                    tone={m === 'loading' ? 'lod' : 'dis'}
                    onClick={() => setBayPick(m)}
                  >
                    {m === 'loading' ? '선적' : '양하'}
                  </FilterChip>
                ))}
              </span>
            ) : null}
          </div>
          {(() => {
            const rows = bay.rows || [];
            const working = rows.filter((r) => r.working && r.done < r.total);
            return working.length ? (
              <div className="flex flex-wrap items-center gap-t1-2">
                {working.map((r) => (
                  <StatusChip
                    key={r.id || r.label}
                    tone="ok"
                    icon={Activity}
                    title="지금 작업 중인 호기"
                    label={`${r.working.no ? `${r.working.no} · ` : ''}B${
                      r.working.bay != null ? pad2(r.working.bay) : r.label
                    } ${r.working.tier || ''} · ${r.working.agoMin != null ? r.working.agoMin : 0}분 전`}
                  />
                ))}
              </div>
            ) : bay.lastBay ? (
              <div className="text-t1-xs break-keep text-t1-ink-2">
                지금 쉬는 중 · 마지막 작업{' '}
                <b className="text-t1-ink">
                  B{pad2(bay.lastBay.bay)} {bay.lastBay.tier || ''}
                </b>{' '}
                · {bay.lastBay.agoMin != null ? bay.lastBay.agoMin : 0}분 전
              </div>
            ) : null;
          })()}
          <BayProgressTable
            mode={bayMode}
            rows={bay.rows || []}
            footer={`끝난 베이 ${
              (bay.rows || []).filter((r) => r.total > 0 && r.done >= r.total).length
            }곳${bay.noPosCount ? ` · 자리 없음 ${bay.noPosCount}곳` : ''}`}
          />
        </div>
      ) : null}

      {/* ⑧ 자료 대수 */}
      {renderDataCounts()}
    </>
  );

  /* ⑨ 동작 */
  const acts = (
    <>
      {!viewOnly ? (
        <div className={cx('flex min-w-0 flex-wrap items-center gap-t1-2 border-t border-t1-line pt-t1-3', pinActs && 'pr-[4.5rem]')}>
          <Button
            variant={zapVariant}
            className="max-sm:grow max-sm:basis-1/3"
            icon={Zap}
            disabled={zap === 'run'}
            onClick={() => onRequestProcessNow && onRequestProcessNow(v)}
            title="수집기에 이 항차를 지금 처리하라고 요청 (메일박스 폴더에 자료를 넣은 직후 사용)"
          >
            {zapLabel}
          </Button>

          {v.inspectorDone ? (
            <StatusChip
              tone="ok"
              icon={CheckCircle2}
              label="검수 완료 · 수석 대기"
              className="max-sm:order-first max-sm:basis-full max-sm:justify-center"
              title="모든 작업 완료 — 수석검수사 최종 확인 대기 중"
            />
          ) : null}

          {v.modeDone && v.modeDone.hasD ? (
            v.modeDone.d ? (
              <Button
                variant="dis"
                className="max-sm:grow max-sm:basis-1/3"
                icon={CheckCircle2}
                onClick={() => onUndoComplete && onUndoComplete(v.key, 'discharge')}
                title="양하 완료됨 — 누르면 취소 (수석 확인 전까지)"
              >
                양하 완료
              </Button>
            ) : (
              <Button
                variant="dis"
                className="max-sm:grow max-sm:basis-1/3"
                icon={ArrowDown}
                onClick={() => onCompleteRequest && onCompleteRequest(v, 'discharge')}
                title="양하 작업 완료 표시 — 삭제 안 됨"
              >
                양하 완료
              </Button>
            )
          ) : null}

          {v.modeDone && v.modeDone.hasL ? (
            v.modeDone.l ? (
              <Button
                variant="lod"
                className="max-sm:grow max-sm:basis-1/3"
                icon={CheckCircle2}
                onClick={() => onUndoComplete && onUndoComplete(v.key, 'loading')}
                title="선적 완료됨 — 누르면 취소 (수석 확인 전까지)"
              >
                선적 완료
              </Button>
            ) : (
              <Button
                variant="lod"
                className="max-sm:grow max-sm:basis-1/3"
                icon={ArrowUp}
                onClick={() => onCompleteRequest && onCompleteRequest(v, 'loading')}
                title="선적 작업 완료 표시 — 삭제 안 됨"
              >
                선적 완료
              </Button>
            )
          ) : null}

          <Button
            variant="dangerSoft"
            icon={Trash2}
            className="ml-auto max-sm:ml-0 max-sm:grow max-sm:basis-1/3"
            onClick={() => onDeleteRequest && onDeleteRequest(v)}
            title="항차 삭제 (기록 없이 제거 — 양하만·선적만·전체를 고르고 한 번 더 묻습니다)"
          >
            삭제
          </Button>
        </div>
      ) : null}
    </>
  );

  if (pinActs) {
    return (
      <div className="flex h-full min-h-0 min-w-0 flex-col gap-t1-3" data-home2-detail={v.key}>
        <div className="min-h-0 flex-1 space-y-t1-3 overflow-y-auto pr-t1-1" style={{ scrollbarWidth: 'thin' }} data-home2-detail-body="1">{body}</div>
        {/* 오른쪽 아래 떠 있는 미르 얼굴이 [삭제]를 덮지 않게 오른쪽을 비운다 */}
        <div className="shrink-0" data-home2-acts="1">{acts}</div>
      </div>
    );
  }
  return (
    <div className="min-w-0 space-y-t1-3" data-home2-detail={v.key}>
      {body}
      {acts}
    </div>
  );
}

export default HomeShipDetail;
