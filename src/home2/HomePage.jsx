import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Anchor,
  ArrowDown,
  ArrowUp,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardPaste,
  FolderOpen,
  Hourglass,
  LocateFixed,
  MapPin,
  Plus,
  RefreshCw,
  Ship,
  User,
} from 'lucide-react';

import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { FilterChip, StatusChip } from '../components/ui/Chip.jsx';
import { Header } from '../components/ui/Header.jsx';
import { MenuRow, MenuTabs } from '../components/ui/MenuRow.jsx';
import { agoText, cx, dayDiff, dayLabel, useWide, voyPair } from './homeShared.js';
import { FoldBar, ShipRow } from './HomeShipRow.jsx';
import { HomeShipDetail } from './HomeShipDetail.jsx';
import { HomeShipPolicyPanel } from './HomeShipPolicyPanel.jsx';
import { HomeNewVoyageModal } from './HomeNewVoyageModal.jsx';
import { HomeForecastModal } from './HomeForecastModal.jsx';
import { HomeCompleteModal, HomeDeleteVoyageModal } from './HomeConfirmModals.jsx';

/* ============================================================================
   TallyOne — 검수원 «항차 홈» (의뢰 20261219-01 · 미르 독자안 · 교체본 -2)

   교체본 -2 에서 바뀐 것
   - 홈 안에 든 창을 모두 별도 파일로 나눴다 (이 파일은 «목록 · 상태 띠 ·
     부두 거르기 · 상단 조작 · 창 연결» 만 한다).
       HomeShipRow.jsx        배 목록 한 줄(ShipRow) · 접힘 줄(FoldBar) · 진행 막대(RowBar)
       HomeShipDetail.jsx     배 상세(베이별 진행 표 · 양하/선적 칸 · 동작 단추)
       HomeShipPolicyPanel.jsx 선박 실 정책 입구 · 미리보기 판
       HomeNewVoyageModal.jsx 새 항차 창
       HomeForecastModal.jsx  물량 예보 붙여넣기 창
       HomeConfirmModals.jsx  완료 확인 창 · 항차 삭제 창
       HomeDemo.jsx           가짜 자료(mock) · 미리보기(Demo — 아래 접히는 데모 바)
       homeShared.js          날짜 · 글자 · 배 자료 도움 함수
   - 머리줄(ui/Header)은 앱 이름 «TallyOne» 과 ⋮ 메뉴 단추만 한 줄에 둔다.
     테마 · 글자 칩은 ⋮ 메뉴(HeaderMenu 시트) 안으로 옮겨, 폰 360~400px 에서도
     앱 이름이 «Tally…» 로 잘리지 않는다.
   - 데모 조작 단추(테마 전환 · 수석 입구 숨김 · 콜백 기록)는 Demo 래퍼 안,
     화면 맨 아래 접히는 데모 바에만 있다.

   지키는 것
   - React 함수 컴포넌트 + Tailwind CSS + lucide-react 만 쓴다.
   - 자료는 props 로만 받는다. 서버 · Firebase · fetch · 저장 · 로그인 없음.
   - 단추는 넘겨받은 콜백만 부른다 (onOpenVoyage, onCreateVoyage, onComplete …).
   - 색 · 글자 크기 · 간격 · 둥근 모서리는 tailwind.config.js theme 의 «t1» 이름만 쓴다.
     (색 값 직접 표기 없음)
   - 모든 조작 단추는 최소 높이 48px (min-h-[48px]). 칸이 좁으면 flex-wrap.
   - 상태(완료·진행·남음·오류)는 색 + 글자 + 아이콘(StatusChip)을 함께 쓴다.
   - 검수원은 로그인 뒤 «항차 홈» 과 «자료 센터» 두 곳만 본다(MenuTabs).
     수석 전용 입구(수석 상황판 · 소유자 오답 칩)는 canOpenChief / isOwner 가 참일 때만 그린다.
   - 미르 얼굴은 평소에 없다. 머리줄 검색줄의 마이크로 부를 때만 검색줄 아래에 나타나고,
     화면 위에 겹치지 않아 작업 단추를 가리지 않는다.
   - 작업 순서는 지금 그대로: 배 줄 누름 → 배 상세 펼침 → 양하 열기 · 선적 열기 →
     양하 완료 · 선적 완료 · 지금 처리 · 삭제.

   props (모두 화면 그리기용 자료 · 콜백 — 교체본 -1 과 같은 이름)
   ─────────────────────────────────────────────────────────────────────────
   inspector            로그인한 검수원 이름 (문자열)
   canOpenChief         수석 상황판 입구를 보일지 (false = 검수원 화면에서 숨김)
   isOwner              소유자 «오답 N» 칩을 보일지
   viewOnly             조회만 — 새 항차 · 완료 · 삭제 · 지금 처리 · 정책 수정 입구를 감춘다
   activeTab            'home' | 'data'        onChangeTab(id)
   now                  기준 시각(ms) — 날짜 묶음 · 경과 계산의 기준
   theme / textSize     'dark'|'light' / 'normal'|'large'  (⋮ 메뉴의 테마·글자 표시)
   onThemeChange(theme) / onTextSizeChange(size)  ⋮ 메뉴에서 테마·글자를 고를 때 (선택 — 새 prop)
   voyages              배 목록 (HomeDemo.jsx 의 mock.voyages 모양)
   activeInspectors     { [key]: [{ name, bay, tier, no, agoMin }] }
   standbyNames         { [key]: string[] }
   chiefNames           { [key]: string[] }
   pierFilter           'auto' | 'PCTC' | 'PNCT' | 'all'    currentPier  { code } | null
   gpsState             'idle'|'loading'|'ok'|'far'|'denied'
   onPierFilterChange(id)        onMeasureGps()
   heartbeat            { state:'ok'|'down'|'none', ageMin, cycleMin, version } | null
   healthIssueCount     검증 필요 건수 (0 = 자료 정상)
   onOpenAux()          수집기 상태 칩 → 보조기능
   meToday              { count, perHour, paceNote, lastAgoMin, archivedFailed,
                          ships:[{ key, vsl, voy, equips, dis, lod }] } | null
   refreshing           데이터 새로고침 중인지     refreshedAtLabel  '3분 전' 같은 글
   onRefreshData()
   onOpenVoyage(voyageKey, mode?)   mode:'discharge'|'loading'|생략
   onOpenChiefDashboard()           onOpenMenu()  (머리줄 ⋮)
   onSearchSubmit(text)             onMic()       (마이크로 미르 부름)
   mirText / mirSource / mirArt     미르 패널 글 (마이크로 부를 때만 보임)
   onCreateVoyage({ mode, vsl, voy })
   onSaveForecast({ key, mode, text, imageName })
   parseForecast(text)              앱의 기존 예보 파서를 넘겨주면 미리보기를 그린다
   onRequestProcessNow(voyage)      «지금 처리» — 반영 상태는 voyage.zapState 로 돌려받는다
   onComplete(voyageKey, mode)      onUndoComplete(voyageKey, mode)
   onDeleteVoyage(voyageKey, scope) scope: 'discharge'|'loading'|'all'
   onEditShipPolicy(policy)         shipPolicies [{ vsl, code, combo }]
   feedbackCount                    소유자 미회신 오답 수 (isOwner 와 함께)
   ─────────────────────────────────────────────────────────────────────────
   voyage 모양은 HomeDemo.jsx 의 mock.voyages 참고 (교체본 -1 설명 그대로).
   ========================================================================== */

/* ── 메인: HomePage ───────────────────────────────────────────────────────── */
export default function HomePage({
  inspector = '',
  canOpenChief = false,
  isOwner = false,
  viewOnly = false,
  activeTab = 'home',
  onChangeTab,
  now = Date.now(),
  theme = 'dark',
  textSize = 'normal',
  onThemeChange,
  onTextSizeChange,
  voyages = [],
  activeInspectors = {},
  standbyNames = {},
  chiefNames = {},
  pierFilter = 'auto',
  currentPier = null,
  gpsState = 'idle',
  onPierFilterChange,
  onMeasureGps,
  heartbeat = null,
  healthIssueCount = 0,
  onOpenAux,
  meToday = null,
  refreshing = false,
  refreshedAtLabel = '',
  onRefreshData,
  onOpenVoyage,
  onOpenChiefDashboard,
  onOpenMenu,
  onSearchSubmit,
  onMic,
  mirText = '',
  mirSource = '',
  mirArt = '',
  onCreateVoyage,
  onSaveForecast,
  parseForecast,
  forecastInitialText = '',
  readImage,
  policyReadOnly,
  onRequestProcessNow,
  onComplete,
  onUndoComplete,
  onDeleteVoyage,
  onEditShipPolicy,
  shipPolicies = [],
  feedbackCount = 0,
  embedded = false,   // 5.59: 앱 안에 붙일 때 — 앱 머리줄이 위에 있으니 이 화면 머리줄은 그리지 않는다
}) {
  const wide = useWide(1024);

  /* 화면만 여는 상태 (서버 · 저장 없음) */
  const [query, setQuery] = useState('');
  const [openKey, setOpenKey] = useState('');
  const [selKey, setSelKey] = useState('');
  const [meOpen, setMeOpen] = useState(false);
  const [pierOpen, setPierOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [otherOpen, setOtherOpen] = useState(false);
  const [waitOpen, setWaitOpen] = useState(false);
  const [mirOpen, setMirOpen] = useState(false);
  const [createMode, setCreateMode] = useState(null);
  const [forecastOpen, setForecastOpen] = useState(false);
  const [completeTarget, setCompleteTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  /* 컴 화면(1024px 이상) — 화면 한 장. 두 칸 높이를 «칸 위 끝 → 화면 바닥 − 28px» 로 잰다(바닥에 붙는 띠가 단추를 가리지 않게).
     위 띠가 줄거나 늘 수 있어 창 크기·본문 크기·1초마다 다시 잰다(옛 홈과 같은 수법). 앱 본문 아래 여백·바닥글은 그때만 접는다(data-home-fill). */
  const panesRef = useRef(null);
  const [paneH, setPaneH] = useState(0);
  useEffect(() => {
    if (!wide) return undefined;
    const root = document.documentElement;
    root.setAttribute('data-home-fill', '1');
    const fit = () => {
      const el = panesRef.current; if (!el) return;
      const h = Math.floor(window.innerHeight - Math.max(0, el.getBoundingClientRect().top) - 28);
      if (h > 240) setPaneH((old) => (Math.abs(h - old) > 1 ? h : old));
    };
    fit();
    const iv = setInterval(fit, 1000);
    window.addEventListener('resize', fit);
    let ro = null;
    try {
      if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(fit); ro.observe(document.body); }
    } catch (e) { console.warn('[새 홈] 칸 높이 관찰자를 못 걸었다 — 창 크기·1초마다로만 다시 잽니다', e); }
    return () => { clearInterval(iv); window.removeEventListener('resize', fit); if (ro) ro.disconnect(); root.removeAttribute('data-home-fill'); };
  }, [wide]);

  /* 부두 거르기 — 'auto' 이고 현 부두를 알면 그 부두만 */
  const visible = useMemo(() => {
    const list = voyages || [];
    if (pierFilter === 'all' || pierFilter === 'auto') {
      if (pierFilter === 'auto' && currentPier && currentPier.code) {
        //  5.59: 옛 홈과 같이 «지금 부두 먼저» — 거르지 않고 앞으로 올린다(다른 부두 배가 사라지지 않게).
        const here = list.filter((v) => v.pier === currentPier.code);
        return [...here, ...list.filter((v) => v.pier !== currentPier.code)];
      }
      return list;
    }
    return list.filter((v) => v.pier === pierFilter);
  }, [voyages, pierFilter, currentPier]);

  const mainRows = useMemo(() => visible.filter((v) => v.hasData !== false), [visible]);
  const waitList = useMemo(() => visible.filter((v) => v.hasData === false), [visible]);
  const workCount = useMemo(() => mainRows.filter((v) => v.workingNow).length, [mainRows]);

  /* 날짜 묶음 — 작업 중 · 오늘 · 내일 · 날짜 · 일정 미상 · 그 밖의 배 */
  const groups = useMemo(() => {
    const out = new Map();
    const groupOf = (v) => {
      if (v.workingNow) return { id: 'work', rank: -100, icon: Anchor, label: '작업 중' };
      if (v.delayedToday) return { id: 'd0', rank: 0, icon: CalendarDays, label: '오늘' };   // 5.81: 판정은 homeVm(utils.planDelayedLive)
      if (v.eta == null && v.etd == null) return { id: 'nodate', rank: 9999, icon: CalendarDays, label: '일정 미상' };
      const t = v.eta != null ? v.eta : v.etd;
      const n = dayDiff(t, now);
      if (n < 0 || n > 7) return { id: 'other', rank: 10000, icon: CalendarDays, label: '그 밖의 배' };
      return { id: `d${n}`, rank: n, icon: CalendarDays, label: n === 0 ? '오늘' : n === 1 ? '내일' : dayLabel(t, now) };
    };
    mainRows.forEach((v) => {
      const g = groupOf(v);
      const cur = out.get(g.id) || { ...g, rows: [] };
      cur.rows.push(v);
      out.set(g.id, cur);
    });
    const list = [...out.values()].sort((a, b) => a.rank - b.rank);
    list.forEach((g) => {
      g.rows.sort((a, b) => {
        const ea = a.eta != null ? a.eta : 9999999999999;
        const eb = b.eta != null ? b.eta : 9999999999999;
        if (ea !== eb) return ea - eb;
        return String(a.vsl).localeCompare(String(b.vsl));
      });
    });
    return list;
  }, [mainRows, now]);

  const orderKeys = useMemo(() => {
    const keys = [];
    groups.forEach((g) => {
      if (g.id === 'other' && !wide && !otherOpen) return;
      g.rows.forEach((v) => keys.push(v.key));
    });
    if (waitOpen) waitList.forEach((v) => keys.push(v.key));
    return keys;
  }, [groups, waitList, wide, otherOpen, waitOpen]);

  const byKey = useMemo(() => Object.fromEntries(visible.map((v) => [v.key, v])), [visible]);
  const detailKey = wide ? (selKey && byKey[selKey] ? selKey : orderKeys[0] || '') : openKey;
  const detailV = detailKey && byKey[detailKey] ? byKey[detailKey] : null;

  const crewOf = (v) => ({
    activeList: activeInspectors[v.key] || [],
    activeNames: (activeInspectors[v.key] || []).map((a) => a.name),
    standbyNames: standbyNames[v.key] || [],
    chiefNames: chiefNames[v.key] || [],
  });

  /* ── 머리줄 ── */
  const autoLabel = currentPier && currentPier.code
    ? `자동·${currentPier.code}`
    : gpsState === 'loading'
      ? '자동…'
      : gpsState === 'far'
        ? '자동·외부'
        : gpsState === 'denied'
          ? '자동·위치꺼짐'
          : '자동';
  const pierCur =
    pierFilter === 'auto' ? autoLabel : pierFilter === 'all' ? '전체' : pierFilter;
  const pierTone = pierFilter === 'PCTC' ? 'dis' : pierFilter === 'PNCT' ? 'chief' : 'accent';
  const pierOptions = [
    { id: 'auto', label: autoLabel },
    { id: 'PCTC', label: 'PCTC' },
    { id: 'PNCT', label: 'PNCT' },
    { id: 'all', label: '전체' },
  ];

  const tabs = (
    <MenuTabs
      ariaLabel="화면 전환"
      value={activeTab}
      onChange={(id) => onChangeTab && onChangeTab(id)}
      items={[
        { id: 'home', label: '항차 홈', icon: Ship },
        { id: 'data', label: '자료 센터', icon: FolderOpen },
      ]}
    />
  );

  /* ── 상태 띠 (수집기 · 오늘 나 · 오답 · 수석 상황판) ── */
  const hb = heartbeat || { state: 'none', ageMin: 0 };
  const hbText =
    hb.state === 'ok'
      ? `수집기 ${hb.ageMin}분 전`
      : hb.state === 'down'
        ? `수집기 끊김 ${hb.ageMin}분 — 숫자 갱신 정지`
        : '수집기 자료 없음';
  const hbDot = hb.state === 'ok' ? 'bg-t1-ok' : hb.state === 'down' ? 'bg-t1-danger' : 'bg-t1-line-strong';
  const hbTitle =
    hb.state === 'none'
      ? '수집기 상태 자료 없음 — 눌러서 보조기능(항차 건강 점검 · 맛집 수첩 …)'
      : `수집기 ${hb.version ? `v${hb.version} · ` : ''}${hb.ageMin}분 전 갱신 · 주기 ${hb.cycleMin || 5}분 — 눌러서 보조기능`;

  const meChip =
    meToday && meToday.count > 0 ? (
      <button
        type="button"
        onClick={() => setMeOpen((o) => !o)}
        aria-expanded={meOpen}
        title="오늘 내 처리량 — 누르면 배별 양하·선적 · 시간당 · 마지막 완료"
        className="max-sm:grow max-sm:justify-center inline-flex min-h-[48px] max-w-full min-w-0 flex-wrap items-center gap-x-t1-2 gap-y-t1-0 rounded-t1-btn border-2 border-t1-ok bg-t1-panel px-t1-3 py-t1-1 text-t1-sm font-semibold text-t1-ink hover:bg-t1-panel-2"
      >
        <User aria-hidden="true" strokeWidth={2.25} className="h-t1-4 w-t1-4 shrink-0 text-t1-ok-hi" />
        <span className="whitespace-nowrap">
          나 오늘 <b className="text-t1-md tabular-nums text-t1-ok-hi">{meToday.count}</b>대
        </span>
        {meToday.archivedFailed > 0 ? (
          <AlertTriangle aria-hidden="true" strokeWidth={2.25} className="h-t1-4 w-t1-4 shrink-0 text-t1-warn-hi" />
        ) : null}
        {meOpen ? (
          <ChevronDown aria-hidden="true" strokeWidth={2.25} className="h-t1-4 w-t1-4 shrink-0 text-t1-ink-3" />
        ) : (
          <ChevronRight aria-hidden="true" strokeWidth={2.25} className="h-t1-4 w-t1-4 shrink-0 text-t1-ink-3" />
        )}
      </button>
    ) : null;

  const mePanel =
    meOpen && meToday && meToday.count > 0 ? (
      <Card tone="sunken" className="space-y-t1-2">
        <div className="flex min-w-0 flex-wrap items-center gap-x-t1-3 gap-y-t1-1">
          <span className="inline-flex h-t1-7 w-t1-7 shrink-0 items-center justify-center rounded-t1-pill bg-t1-ok-soft text-t1-md font-bold text-t1-ok-hi">
            {inspector ? inspector[0] : '나'}
          </span>
          <span className="text-t1-sm text-t1-ink-2">
            오늘 <b className="text-t1-lg tabular-nums text-t1-ok-hi">{meToday.count}</b>대
          </span>
          {meToday.perHour != null ? (
            <span className="text-t1-sm text-t1-ink-2">
              시간당 <b className="tabular-nums text-t1-ok-hi">{meToday.perHour}</b>대{' '}
              <span className="text-t1-ink-3">(내 몫)</span>
            </span>
          ) : meToday.paceNote ? (
            <span className="text-t1-xs text-t1-ink-3">페이스 못 잼 · {meToday.paceNote}</span>
          ) : null}
          {meToday.lastAgoMin != null ? (
            <span className="text-t1-xs text-t1-ink-3">마지막 완료 {agoText(meToday.lastAgoMin)}</span>
          ) : null}
        </div>
        {(meToday.ships || []).length ? (
          <ul className="space-y-t1-1">
            {meToday.ships.map((s) => (
              <li key={s.key || `${s.vsl}-${s.voy}`} className="flex min-w-0 flex-wrap items-baseline gap-x-t1-2 gap-y-t1-0 text-t1-xs">
                <b className="text-t1-sm text-t1-ink">
                  {s.vsl} {s.voy}
                </b>
                {(s.equips || []).length ? <span className="text-t1-ink-3">{(s.equips || []).join('·')}</span> : null}
                <span className="text-t1-ink-2">
                  양하 <b className="tabular-nums text-t1-ok-hi">{s.dis}</b> · 선적{' '}
                  <b className="tabular-nums text-t1-ok-hi">{s.lod}</b>
                </span>
                <span className="text-t1-ink-3">
                  = <b className="tabular-nums text-t1-ink">{(s.dis || 0) + (s.lod || 0)}</b>대
                </span>
              </li>
            ))}
            {meToday.ships.length > 1 ? (
              <li className="border-t border-t1-line pt-t1-1 text-t1-xs text-t1-ink-2">
                합계 양하{' '}
                <b className="tabular-nums text-t1-ink">
                  {meToday.ships.reduce((a, s) => a + (s.dis || 0), 0)}
                </b>{' '}
                · 선적{' '}
                <b className="tabular-nums text-t1-ink">
                  {meToday.ships.reduce((a, s) => a + (s.lod || 0), 0)}
                </b>{' '}
                = <b className="tabular-nums text-t1-ink">{meToday.count}</b>대
              </li>
            ) : null}
          </ul>
        ) : null}
        {meToday.archivedFailed > 0 ? (
          <div className="flex items-center gap-t1-1 text-t1-xs font-semibold text-t1-warn-hi">
            <AlertTriangle aria-hidden="true" strokeWidth={2.25} className="h-t1-4 w-t1-4 shrink-0" />
            <span className="break-keep">보관소로 넘어간 배 {meToday.archivedFailed}건을 못 읽어 빠졌을 수 있습니다</span>
          </div>
        ) : null}
      </Card>
    ) : null;

  /* ── 배 줄 · 상세 그리기 ── */
  const renderDetail = (v) => (
    <HomeShipDetail
      v={v}
      crew={crewOf(v)}
      now={now}
      viewOnly={viewOnly}
      onOpenVoyage={onOpenVoyage}
      onRequestProcessNow={onRequestProcessNow}
      onCompleteRequest={(voy, mode) =>
        setCompleteTarget({
          key: voy.key,
          vsl: voy.vsl,
          voy: voyPair(voy),
          mode,
          count:
            mode === 'discharge'
              ? (voy.discharge && voy.discharge.total) || 0
              : (voy.loading && voy.loading.total) || 0,
        })
      }
      onUndoComplete={onUndoComplete}
      onDeleteRequest={(voy) => setDeleteTarget(voy)}
      onEditShipPolicy={onEditShipPolicy}
      pinActs={wide}
    />
  );

  const rowBlock = (v) => {
    const isOpen = !wide && openKey === v.key;
    return (
      <div key={v.key} className="min-w-0">
        <ShipRow
          v={v}
          crew={crewOf(v)}
          now={now}
          selected={wide ? detailKey === v.key : false}
          expanded={isOpen}
          onSelect={() => {
            if (wide) setSelKey(v.key);
            else setOpenKey((k) => (k === v.key ? '' : v.key));
          }}
        />
        {isOpen ? (
          <Card className="mt-t1-2 border-t1-accent" tone="sunken">
            {renderDetail(v)}
          </Card>
        ) : null}
      </div>
    );
  };

  const listBody = (
    <div className="min-w-0 space-y-t1-3">
      {/* 날짜 묶음 */}
      {groups.map((g) => {
        const Icon = g.icon;
        const isOther = g.id === 'other';
        if (isOther && !wide) {
          return (
            <div key={g.id} className="min-w-0 space-y-t1-2">
              <FoldBar
                icon={Icon}
                title={`${g.label} ${g.rows.length}척`}
                sub={g.rows.map((v) => v.vsl).join(' · ')}
                open={otherOpen}
                onClick={() => setOtherOpen((o) => !o)}
              />
              {otherOpen ? <div className="space-y-t1-3">{g.rows.map(rowBlock)}</div> : null}
            </div>
          );
        }
        return (
          <div key={g.id} className="min-w-0 space-y-t1-2">
            <div className="flex items-center gap-t1-1 px-t1-1 text-t1-xs font-semibold text-t1-ink-3">
              <Icon aria-hidden="true" strokeWidth={2.25} className="h-t1-4 w-t1-4 shrink-0" />
              <span className="break-keep">
                {g.label} {g.rows.length}
              </span>
            </div>
            <div className="space-y-t1-3">{g.rows.map(rowBlock)}</div>
          </div>
        );
      })}

      {/* 빈 화면 */}
      {groups.length === 0 && waitList.length === 0 ? (
        <Card padded={false} className="p-t1-8 text-center">
          <div className="text-t1-md text-t1-ink-2">진행 중인 항차가 없습니다</div>
          {!viewOnly ? (
            <div className="mt-t1-2 text-t1-xs text-t1-ink-3">위 [＋ 새 항차] 버튼으로 새 항차를 만드세요</div>
          ) : null}
        </Card>
      ) : null}

      {/* 자료 대기 N척 */}
      {waitList.length > 0 ? (
        <div className="min-w-0 space-y-t1-2">
          <FoldBar
            icon={Hourglass}
            iconTone="text-t1-warn-hi"
            title={`자료 대기 ${waitList.length}척`}
            sub={waitList.map((v) => v.vsl).join(' · ')}
            open={waitOpen}
            onClick={() => setWaitOpen((o) => !o)}
          />
          {waitOpen ? <div className="space-y-t1-3">{waitList.map(rowBlock)}</div> : null}
        </div>
      ) : null}

      {/* 선박 실 정책 입구 · 미리보기 판 (HomeShipPolicyPanel.jsx) */}
      <HomeShipPolicyPanel shipPolicies={shipPolicies} viewOnly={policyReadOnly != null ? policyReadOnly : viewOnly} onEditShipPolicy={onEditShipPolicy} />
    </div>
  );

  /* ── 상태 띠 조각 · 조작 단추 조각 — 컴은 한 줄, 폰은 두 줄 ── */
  const statusItems = (
    <>
      <button
        type="button"
        onClick={() => onOpenAux && onOpenAux()}
        title={hbTitle}
        className="max-sm:w-full max-sm:justify-center inline-flex min-h-[48px] max-w-full min-w-0 flex-wrap items-center gap-x-t1-2 gap-y-t1-0 rounded-t1-btn border-2 border-t1-line bg-t1-panel px-t1-3 py-t1-1 text-t1-sm font-semibold text-t1-ink-2 hover:bg-t1-panel-2"
      >
        <span aria-hidden="true" className={cx('inline-block h-t1-2 w-t1-2 shrink-0 rounded-t1-pill', hbDot)} />
        <span className={cx('break-keep', hb.state === 'down' ? 'text-t1-danger-hi' : hb.state === 'none' ? 'text-t1-ink-3' : '')}>
          {hbText}
        </span>
        <span className="text-t1-ink-3">·</span>
        <span className={cx('inline-flex items-center gap-t1-1 break-keep', healthIssueCount > 0 ? 'text-t1-warn-hi' : 'text-t1-ok-hi')}>
          {healthIssueCount > 0 ? (
            <>
              <AlertTriangle aria-hidden="true" strokeWidth={2.25} className="h-t1-4 w-t1-4 shrink-0" />검증 필요 {healthIssueCount}건
            </>
          ) : (
            <>
              <CheckCircle2 aria-hidden="true" strokeWidth={2.25} className="h-t1-4 w-t1-4 shrink-0" />
              자료 정상
            </>
          )}
        </span>
      </button>

      <StatusChip
        tone="neutral"
        icon={Ship}
        label={`항차 ${visible.length} · 작업 중 ${workCount}`}
        className="max-sm:grow max-sm:justify-center"
        title={`자료 있는 항차 ${mainRows.length} · 자료 대기 ${waitList.length}`}
      />

      {meChip}

      {isOwner && feedbackCount > 0 ? (
        <button
          type="button"
          onClick={() => onOpenChiefDashboard && onOpenChiefDashboard()}
          title={`오답 ${feedbackCount}건 — 아직 회신 안 함 · 눌러서 보기`}
          className="max-sm:grow max-sm:justify-center inline-flex min-h-[48px] items-center gap-t1-1 rounded-t1-btn border-2 border-t1-danger bg-t1-danger-soft px-t1-3 text-t1-sm font-semibold text-t1-danger-hi hover:bg-t1-panel-3"
        >
          <AlertCircle aria-hidden="true" strokeWidth={2.25} className="h-t1-4 w-t1-4 shrink-0" />
          <span className="whitespace-nowrap">
            오답 <b className="tabular-nums">{feedbackCount}</b>
          </span>
        </button>
      ) : null}

      {canOpenChief ? (
        <Button
          variant="chief"
          icon={BarChart3}
          className="ml-auto max-sm:ml-0 max-sm:grow"
          onClick={() => onOpenChiefDashboard && onOpenChiefDashboard()}
          title="수석 상황판 — 전체 검수원 진행률·통계"
        >
          수석 상황판
        </Button>
      ) : null}
    </>
  );
  const ctrlItems = (
    <>
      <button
        type="button"
        onClick={() => {
          setPierOpen((o) => !o);
          setNewOpen(false);
        }}
        aria-expanded={pierOpen}
        aria-haspopup="menu"
        title="부두 거르기 — 자동 · PCTC · PNCT · 전체"
        className={cx(
          'max-sm:grow max-sm:basis-1/3 max-sm:py-t1-1 max-sm:px-t1-2 max-sm:gap-t1-1 inline-flex min-h-[48px] max-w-full min-w-0 items-center justify-center gap-t1-2 rounded-t1-btn border-2 px-t1-3 py-t1-2 text-t1-md font-semibold transition-colors duration-t1',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-t1-accent',
          pierTone === 'dis'
            ? 'border-t1-dis bg-t1-dis-soft text-t1-dis-hi'
            : pierTone === 'chief'
              ? 'border-t1-chief bg-t1-chief-soft text-t1-chief-hi'
              : 'border-t1-accent bg-t1-accent-soft text-t1-accent-hi',
        )}
      >
        <MapPin aria-hidden="true" strokeWidth={2.25} className="h-t1-5 w-t1-5 shrink-0 max-[430px]:hidden" />
        <span className="min-w-0 break-keep">{pierCur}</span>
        <ChevronDown
          aria-hidden="true"
          strokeWidth={2.25}
          className={cx('h-t1-4 w-t1-4 shrink-0 transition-transform duration-t1', pierOpen && 'rotate-180')}
        />
      </button>

      {!viewOnly ? (
        <Button
          variant="primary"
          size="lg"
          icon={Plus}
          iconRight={ChevronDown}
          onClick={() => {
            setNewOpen((o) => !o);
            setPierOpen(false);
          }}
          aria-expanded={newOpen}
          aria-haspopup="menu"
          className="min-w-0 max-sm:grow max-sm:basis-1/3 max-sm:px-t1-2 max-sm:gap-t1-1 max-sm:min-h-[48px] max-sm:py-t1-1 max-[430px]:[&>svg:first-child]:hidden"
        >
          새 항차
        </Button>
      ) : null}

      <Button
        variant="secondary"
        icon={RefreshCw}
        disabled={refreshing}
        onClick={() => onRefreshData && onRefreshData()}
        aria-label={refreshing ? '새로고침 중…' : `데이터 새로고침${refreshedAtLabel ? ` (${refreshedAtLabel})` : ''}`}
        title={refreshing ? '새로고침 중…' : `데이터 새로고침${refreshedAtLabel ? ` (${refreshedAtLabel})` : ''} — 로그인이 풀리지 않습니다`}
        className="ml-auto px-t1-3 max-sm:ml-0 max-sm:shrink-0 max-sm:px-t1-3"
      />
    </>
  );
  const popups = (
    <>
    {/* 부두 거르기 펼침 */}
    {pierOpen ? (
      <Card tone="sunken" className="space-y-t1-2">
        <div className="flex flex-wrap items-center gap-t1-2">
          {pierOptions.map((b) => (
            <FilterChip
              key={b.id}
              active={pierFilter === b.id}
              tone={b.id === 'PCTC' ? 'dis' : b.id === 'PNCT' ? 'chief' : 'accent'}
              onClick={() => {
                if (onPierFilterChange) onPierFilterChange(b.id);
                setPierOpen(false);
              }}
            >
              {b.label}
            </FilterChip>
          ))}
        </div>
        <MenuRow
          icon={LocateFixed}
          label="위치 다시 재기"
          sub="현재 부두를 다시 확인해 «자동» 거르기에 반영"
          onClick={() => {
            if (onMeasureGps) onMeasureGps();
            if (onPierFilterChange) onPierFilterChange('auto');
            setPierOpen(false);
          }}
        />
      </Card>
    ) : null}

    {/* 새 항차 펼침 — 양하 항차 · 선적 항차 · 물량 예보 붙여넣기 */}
    {newOpen && !viewOnly ? (
      <Card tone="sunken" className="space-y-t1-2">
        <MenuRow
          tone="dis"
          icon={ArrowDown}
          label="양하 항차"
          sub="선박명 · 항차를 넣어 양하 항차를 만든다"
          onClick={() => {
            setNewOpen(false);
            setCreateMode('discharge');
          }}
        />
        <MenuRow
          tone="lod"
          icon={ArrowUp}
          label="선적 항차"
          sub="선박명 · 항차를 넣어 선적 항차를 만든다"
          onClick={() => {
            setNewOpen(false);
            setCreateMode('loading');
          }}
        />
        <MenuRow
          tone="warn"
          icon={ClipboardPaste}
          label="물량 예보 붙여넣기"
          sub="카톡으로 받은 물량 예보 — EDI 도착 전 개수 먼저 등록"
          onClick={() => {
            setNewOpen(false);
            setForecastOpen(true);
          }}
        />
      </Card>
    ) : null}
    </>
  );

  return (
    <div
      className={cx('w-full min-w-0 font-t1 text-t1-md text-t1-ink', wide ? 'px-4' : 'mx-auto max-w-t1-wide px-t1-3 pb-t1-8')}
      data-t1-home="1"
    >
      {/* 머리줄 — 앱 안에서는(embedded) 앱 머리줄을 쓴다 */}
      {!embedded && (
      <Header
        title="TallyOne"
        subtitle="평택항 컨테이너 검수"
        theme={theme}
        textSize={textSize}
        onThemeChange={onThemeChange}
        onTextSizeChange={onTextSizeChange}
        tabs={tabs}
        onOpenMenu={onOpenMenu}
        searchValue={query}
        onSearchChange={setQuery}
        onSearchSubmit={(text) => {
          if (text && text.trim() && onSearchSubmit) onSearchSubmit(text.trim());
        }}
        onMic={() => {
          setMirOpen((o) => {
            const next = !o;
            if (next && onMic) onMic();
            return next;
          });
        }}
        micActive={mirOpen}
        mirOpen={mirOpen}
        mirText={mirText}
        mirSource={mirSource}
        mirArt={mirArt}
      />
      )}

      {wide ? (
        /* 컴 — 상태 띠와 조작 줄을 한 줄로 */
        <div className="mt-t1-2 min-w-0 space-y-t1-2">
          <div className="flex min-w-0 flex-wrap items-center gap-t1-2" data-home2-strip="pc">
            {statusItems}
            <span className="flex-1" />
            {ctrlItems}
          </div>
          {mePanel}
          {popups}
        </div>
      ) : (
        <>
          {/* 상태 띠 */}
          <div className="mt-t1-3 min-w-0 space-y-t1-2">
            <div className="flex min-w-0 flex-wrap items-center gap-t1-2 max-sm:items-stretch">
              {statusItems}
            </div>

            {mePanel}
          </div>

          {/* 조작 줄 — 부두 거르기 · 새 항차 · 새로고침 */}
          <div className="mt-t1-3 min-w-0 space-y-t1-2">
            <div className="flex min-w-0 flex-wrap items-stretch gap-t1-2 max-sm:flex-nowrap">
              {ctrlItems}
            </div>
            {popups}
          </div>
        </>
      )}

      {/* 목록 + (넓은 화면) 오른쪽 상세 */}
      <div className={wide ? 'mt-t1-2' : 'mt-t1-4'}>
        {wide ? (
          <div
            ref={panesRef}
            className="grid min-w-0 grid-cols-[minmax(340px,420px)_minmax(0,1fr)] grid-rows-[minmax(0,1fr)] gap-t1-4"
            style={{ height: paneH ? `${paneH}px` : 'calc(100vh - 12rem)' }}
            data-home2-panes="1"
          >
            <div className="min-h-0 min-w-0 overflow-y-auto" style={{ scrollbarWidth: 'thin' }} data-home2-list="1">{listBody}</div>
            <div className="min-h-0 min-w-0">
              {detailV ? (
                <Card key={detailKey} className="flex h-full min-h-0 flex-col p-t1-4">{renderDetail(detailV)}</Card>
              ) : (
                <Card padded={false} className="p-t1-8 text-center text-t1-sm text-t1-ink-2">
                  배를 고르면 여기에 자세히 나옵니다
                </Card>
              )}
            </div>
          </div>
        ) : (
          listBody
        )}
      </div>

      {/* 창(모달)들 — 각각 별도 파일 (HomeNewVoyageModal · HomeForecastModal · HomeConfirmModals) */}
      <HomeNewVoyageModal
        open={createMode != null}
        mode={createMode || 'discharge'}
        onClose={() => setCreateMode(null)}
        onCreate={onCreateVoyage}
      />
      <HomeForecastModal
        open={forecastOpen}
        onClose={() => setForecastOpen(false)}
        onSave={onSaveForecast}
        parseForecast={parseForecast}
        readImage={readImage}
        initialText={forecastInitialText}
      />
      <HomeCompleteModal
        target={completeTarget}
        onClose={() => setCompleteTarget(null)}
        onConfirm={(mode) => {
          if (completeTarget && onComplete) onComplete(completeTarget.key, mode);
          setCompleteTarget(null);
        }}
      />
      <HomeDeleteVoyageModal
        target={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={(scope) => {
          if (deleteTarget && onDeleteVoyage) onDeleteVoyage(deleteTarget.key, scope);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

/* 호환용 — 교체본 -1 에서 HomePage.jsx 가 함께 내보내던 미리보기·가짜 자료.
   이제 본체는 HomeDemo.jsx 에 있다 (같은 이름을 그대로 다시 내보낸다). */
