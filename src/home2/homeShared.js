import { useEffect, useState } from 'react';

/* ============================================================================
   TallyOne — 항차 홈 공용 도움 함수 (의뢰 20261219-01 · 미르 독자안 · 교체본 -2)

   HomePage 와 거기서 나눈 조각 파일들이 함께 쓰는 «작은 도움 함수»만 모았다.
     · 날짜·글자 : pad2 · hm · mdhm · dayLabel · hmDay · agoText · fmtCn · fmtSpec
     · 배 자료   : srcMark · hasSide · voyPair · sideVoy · scheduleText · crewLine
     · 화면 너비 : useWide(1024) — 넓으면 왼쪽 목록 + 오른쪽 상세

   - 색 · 모양 값은 넣지 않는다 (색은 tailwind.config.js theme 의 t1 이름만).
   - 서버 · 저장 · 로그인 없음. 넘어온 자료(props)만 읽는다.
   ========================================================================== */

/* ── 작은 도움 함수 (날짜 · 글자) ─────────────────────────────────────────── */
const cx = (...parts) => parts.filter(Boolean).join(' ');
const DAY_MS = 86400000;
const pad2 = (n) => String(n).padStart(2, '0');
const hm = (ms) => {
  const d = new Date(ms);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};
const mdhm = (ms) => {
  const d = new Date(ms);
  return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${hm(ms)}`;
};
const startOfDay = (ms) => {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
const dayDiff = (ms, now) => Math.round((startOfDay(ms) - startOfDay(now)) / DAY_MS);
const dayLabel = (ms, now) => {
  const n = dayDiff(ms, now);
  if (n === 0) return '오늘';
  if (n === 1) return '내일';
  if (n === -1) return '어제';
  const d = new Date(ms);
  return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} (${'일월화수목금토'[d.getDay()]})`;
};
const hmDay = (ms, now) => `${dayLabel(ms, now)} ${hm(ms)}`;
const agoText = (min) => {
  if (min == null) return '';
  if (min < 1) return '방금';
  if (min < 60) return `${min}분 전`;
  const h = Math.floor(min / 60);
  return h < 24 ? `${h}시간 ${min % 60}분 전` : `${Math.floor(h / 24)}일 전`;
};
/** 컨번호는 열한 자 전체를 보여 준다 (ABCU 123 4567). */
const fmtCn = (cn) => {
  const raw = String(cn || '').replace(/\s+/g, '').toUpperCase();
  return raw.length === 11 ? `${raw.slice(0, 4)} ${raw.slice(4, 7)} ${raw.slice(7)}` : String(cn || '');
};
const fmtSpec = (obj) =>
  Object.entries(obj || {})
    .map(([spec, n]) => `${spec}×${n}`)
    .join(' ');
const srcMark = (src) => ({ plan: '배정', pilot: '도선', portmis: '신고', mail: '메일' }[src] || '');
const hasSide = (v, mode) => !!(v && v[mode] && !v[mode].absent);
const voyPair = (v) => {
  const d = v.voy_d;
  const l = v.voy_l;
  if (d && l && d !== l) return `${d} / ${l}`;
  return d || l || v.voy || '';
};
/* 한 줄(양하·선적)의 항차번호 — 그 줄에만 붙는 번호만 고른다 (교체본 1-A).
   ① 줄 객체 자신의 항차(voy · voyage · voyNo · voyageNo)
   ② 화면 자료(v)의 그 쪽 항차(dischargeVoyage · discharge_voy · voy_d / loadingVoyage · loading_voy · voy_l)
   ③ 배 대표 항차(v.voy)는 «다른 쪽 항차가 없을 때»만 — 양하 번호를 선적 줄에, 선적 번호를 양하 줄에 복사하지 않는다. */
const sideVoy = (v, mode) => {
  if (!v) return '';
  const key = mode === 'loading' ? 'loading' : 'discharge';
  const side = v[key];
  const own = side && (side.voy || side.voyage || side.voyNo || side.voyageNo);
  if (own) return String(own).trim();
  const specific =
    key === 'loading'
      ? v.loadingVoyage || v.loading_voy || v.voy_l
      : v.dischargeVoyage || v.discharge_voy || v.voy_d;
  if (specific) return String(specific).trim();
  const other = key === 'loading' ? v.voy_d : v.voy_l;
  if (!other && v.voy) return String(v.voy).trim();
  return '';
};
const scheduleText = (v, now) => {
  const dep = v.departBadge;
  const s0 = v.eta;
  const e0 = dep ? dep.at : v.etd;
  if (s0 == null && e0 == null) return '일정 미상';
  const sTxt = s0 != null ? hmDay(s0, now) : '시작 미정';
  const eTxt =
    e0 != null
      ? s0 != null && dayDiff(e0, s0) === 0
        ? hm(e0)
        : hmDay(e0, now)
      : '종료 미정';
  return `${sTxt} ~ ${dep ? '출항 ' : ''}${eTxt}${dep && dep.delayed ? ' · 지연' : ''}`;
};

/* 화면 너비가 넓은지(1024px 이상) — 넓으면 왼쪽 목록 + 오른쪽 상세, 좁으면 줄 밑에 상세 펼침 */
function useWide(breakpoint = 1024) {
  const [wide, setWide] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= breakpoint : false,
  );
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia(`(min-width: ${breakpoint}px)`);
    const on = () => setWide(mq.matches);
    on();
    if (mq.addEventListener) mq.addEventListener('change', on);
    else if (mq.addListener) mq.addListener(on);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', on);
      else if (mq.removeListener) mq.removeListener(on);
    };
  }, [breakpoint]);
  return wide;
}

/* ── 줄 상태 글 (접속 검수원 > 완료 표시 > 본선 작업중) ───────────────────── */
function crewLine(v, crew) {
  const active = (crew && crew.activeNames) || [];
  const chief = (crew && crew.chiefNames) || [];
  const standby = (crew && crew.standbyNames) || [];
  if (active.length || chief.length) {
    const names = [...active, ...chief.map((n) => `${n}(수석)`)].join(', ');
    const cnt = v.termWorking
      ? ` · 검수원 ${Math.max(v.crewN || 1, active.length + standby.length + chief.length)}명`
      : '';
    return { text: `${names} 작업중${cnt}`, tone: 'text-t1-ok-hi', dot: 'bg-t1-ok' };
  }
  if (standby.length) {
    return {
      text: `${v.termWorking ? '본선 작업중 · ' : ''}${standby.join(', ')} 대기`,
      tone: 'text-t1-ink-2',
      dot: 'bg-t1-line-strong',
    };
  }
  if (v.inspectorDone) return { text: '검수 완료 · 수석 대기', tone: 'text-t1-warn-hi', dot: 'bg-t1-warn' };
  const doneTxt = [v.modeDone && v.modeDone.d ? '양하 완료' : '', v.modeDone && v.modeDone.l ? '선적 완료' : '']
    .filter(Boolean)
    .join(' · ');
  if (doneTxt) return { text: `${doneTxt} ✓`, tone: 'text-t1-warn-hi', dot: 'bg-t1-warn' };
  if (v.termWorking) {
    return { text: `본선 작업중 · 검수원 ${v.crewN || 1}명`, tone: 'text-t1-info-hi', dot: 'bg-t1-info' };
  }
  return null;
}

export {
  cx,
  DAY_MS,
  pad2,
  hm,
  mdhm,
  startOfDay,
  dayDiff,
  dayLabel,
  hmDay,
  agoText,
  fmtCn,
  fmtSpec,
  srcMark,
  hasSide,
  voyPair,
  sideVoy,
  scheduleText,
  useWide,
  crewLine,
};
