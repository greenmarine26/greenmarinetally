import { logWork } from '../activityLog.js';   // 5.66 «한 일»
import React, { useState, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { setScreenOn } from '../screenPick.js';
import { getHdrSlot, subscribeHdrSlot } from '../board2/hdrSlot.js';   // 새 머리줄이 내준 자리가 있으면 단추를 그리로 옮겨 그린다
// TallyOne 1.0 (K4): 미사용 아이콘 임포트 제거(Cloud·RefreshCw·Power) + 보조기능 아이콘 추가
// TallyOne 1.1: 클로드에게 메모 아이콘(NotebookPen) 추가
import { CloudOff, Home, HelpCircle, Truck, LogOut, MoreVertical, Wrench, DoorOpen, Sun } from 'lucide-react';
import { exitApp } from '../backHandler.js';
import { isChief , isTester, isExecOnly } from '../staffList.js';   // 5.54 임원진 — 데미지 예약 숨김       // TallyOne 1.0: 상단 역할 표시(검수사/수석/소유자)
import { isOwnerName } from '../adminGuard.js';
import { APP_VERSION } from '../utils.js';   // 1.29-01: 헤더에 판 번호 상시 표시
import HelpModal from './HelpModal.jsx';
//  2.29: 앱 로고 — 검수사가 만들어 준 Tally_One 배지(흰 바탕 지우고 둥근 사각으로 잘라 낸 것).
//    src/assets 에 두고 import 하는 이유는 vite 가 해시를 붙여 주기 때문 —
//    판을 올리면 파일 이름이 바뀌어 **옛 로고가 캐시에 남지 않는다.**
import logoUrl from '../assets/logo-tallyone.png';
import ClaudeMemoModal from './ClaudeMemoModal.jsx';   // TallyOne 1.1: 클로드에게 메모 모달
import PendingDamageModal from './PendingDamageModal.jsx';   // TallyOne 2.03: 데미지 예약(자료 도착 전 사전 등록)
import ConfirmModal, { useConfirm } from './ConfirmModal.jsx';
import { getEquipNumber, setEquipNumber, getPierFromBerth, equipNumbersForPier } from '../utils.js';
import { crewShiftKey } from '../utils.js';   // 4.85: 교대 — 내 조의 조 등록 칸
import { equipHoldersOf, equipHolderOf, crewPoolNamesOf, blockingHolderOf } from '../equipHold.js';   // 4.85: 이 항차·내 조에서 호기를 쥔 사람들
import { fbRelieveCrane, fbPoolTakeCrane } from '../firebase.js';   // 4.85: 교대 기록
import { canWorkNow, canRecordWorkNow, isAdminNow, adminWorkRegNow, craneGoesToView, lookCrane } from '../workChoice.js';
import { useViewCrane } from '../useViewCrane.js';   // 5.76: 관리자 호기 보기
import { openModeSwitch } from '../modeSwitch.js';   // 5.26: 헤더 [🛠 관리자] → 그 자리 호기 창
import { fbLeaveCraneAsAdmin } from '../firebase.js';   // 5.26: [🏗 작업자] → 관리자로 돌아가기(그 조 내 칸에 떠난 표시)
import DisplaySettingsModal from './DisplaySettingsModal.jsx';   // 2.40: 화면 밝기·소리
import DictMissingChip from './DictMissingChip.jsx';   // 4.19: 베이사전에 없는 배 «사전에 없음»(§7.8-⑬)

//  4.23 2차 — 머리띠 칸 재기(useLayoutEffect · 서버 그리기에서는 useEffect)
const _useIsoLayout = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export default function Header({ version, inspector, online, route, voyages, onChangeInspector, onGoHome, onLogout, onOpenAux, onOpenOwner = null, ownerReqCount = 0, ownerReqErr = '', workChoice = null, onChangeWork = null, onSwitchWorker = null, inspectors = null }) {   // 3.50 workChoice — 로그인 뒤 고른 «작업자(선박·호기) / 조회만» · onChangeWork — 다시 고르기
  const cur = route.name === 'voyage' ? voyages[route.voyageKey] : null;
  const info = cur?.info;
  // V8.10: 현재 항차 부두 기준 장비 목록. 항차 없으면 1~5 전체.
  const equipNumbers = equipNumbersForPier(getPierFromBerth(info?.berth || ''));
  const [helpOpen, setHelpOpen] = useState(false);
  const [memoOpen, setMemoOpen] = useState(false); // TallyOne 1.1: 클로드에게 메모 모달 (HelpModal과 같은 Header 내부 state 패턴)
  const [dmgResvOpen, setDmgResvOpen] = useState(false); // TallyOne 2.03: 데미지 예약 모달
  // M5.0: 영어회화집은 HelpModal 안의 [영어회화] 탭으로 이동 (헤더에서 별도 버튼 제거)
  const [equipOpen, setEquipOpen] = useState(false);
  //  5.23-04: 장비 번호 선택 창 — Esc 로 닫는다
  useEffect(() => {
    if (!equipOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setEquipOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [equipOpen]);
  const [menuOpen, setMenuOpen] = useState(false);   // V9.15: 부가 버튼(도움말·종료)을 ⋯ 메뉴로 — 선박명 자리 확보
  const [dispOpen, setDispOpen] = useState(false);   // 2.40: 화면·소리 설정
  const [ownNo, setEquipNoState] = useState(getEquipNumber());
  const viewEq = useViewCrane(); const equipNo = (route.name === 'voyage' && viewEq) || ownNo;   // 5.76: 배 화면에서 관리자가 보는 호기
  //  수석 상황판 새 화면 — 자리(slot)가 있으면 이 머리 줄은 감추고(떼지 않는다 — 폭 재는 고리가 살아 있게) [이름] 쪽 단추만 그 자리에 그린다. 창·듣기는 여기 그대로다.
  const slot = useSyncExternalStore(subscribeHdrSlot, getHdrSlot, () => null);
  const [meOpen, setMeOpen] = useState(false);
  useEffect(() => { setMeOpen(false); setMenuOpen(false); }, [slot]);
  // M3.74: confirm() → ConfirmModal
  const [confirmState, askConfirm] = useConfirm();

  // TallyOne 1.0 (K3·B-7): 로그아웃/앱 종료 2메뉴 분리 — 둘 다 확인 단계를 먼저 밟는다.
  //   종전에는 onLogout이 확인 없이 곧장 서버에 로그아웃을 마킹했다(B-7).
  const handleLogoutClick = () => {
    askConfirm({
      title: '로그아웃',
      message: `${inspector || '검수원'} 님, 로그아웃할까요?\n\n작업 기록은 그대로 남습니다.`,
      confirmLabel: '로그아웃',
      cancelLabel: '취소',
      onConfirm: () => onLogout && onLogout(),
    });
  };
  const handleExitClick = () => {
    askConfirm({
      title: '앱 종료',
      message: 'TallyOne 검수앱을 종료하시겠습니까?\n\n(완전 종료는 폰 홈 버튼이나 앱 스위처에서 닫아주세요)',
      confirmLabel: '종료',
      cancelLabel: '취소',
      onConfirm: () => exitApp(),
    });
  };
  // TallyOne 1.0 (K4): 현재 역할 표시 — 소유자 > 수석 > 검수사
  const roleLabel = !inspector ? '' : isOwnerName(inspector) ? '소유자' : isTester(inspector) ? '테스터' : isChief(inspector) ? '수석' : isExecOnly(inspector) ? '임원진' : '검수사';   // 5.54 임원진 호칭   // 1.79: 테스터 호칭 분리

  //  ★ 3.36 (감사 지적) — **헤더 배지도 호기 바뀜을 듣는다.** 종전엔 첫 그림 때 한 번만 잡아,
  //    시작보고 창에서 호기를 고르면 컨에는 새 호기가 박히는데 **배지는 옛 호기 그대로**였다.
  //    (`GuidedWorkPanel`·`SearchPanel` 은 이미 듣고 있었다 — 셋째 값만 남아 있었던 것이다.)
  useEffect(() => {
    const onEq = (e) => setEquipNoState((e && e.detail) || getEquipNumber());
    window.addEventListener('equipChanged', onEq);
    return () => window.removeEventListener('equipChanged', onEq);
  }, []);

  //  ★ 4.85 교대 — 같은 항차·같은 조에서 다른 호기를 쥔 사람들 가운데 한 명을 골라 그 크레인을 이어받는다(3명이면 둘 중 하나).
  const relieveList = (route.name === 'voyage' && inspector && inspectors && canRecordWorkNow())   /* 5.12: 관리자는 교대 목록을 안 본다(작업으로 기록되지 않게) */
    ? equipHoldersOf(inspectors, route.voyageKey, inspector, Date.now(), workChoice?.shift || '')
    : [];
  const handleRelieve = (h) => {
    const word = workChoice?.shift === 'night' ? '야간' : workChoice?.shift === 'day' ? '주간' : undefined;
    const sk = crewShiftKey(word, Date.now(), 0).key;
    setEquipOpen(false);
    askConfirm({
      title: '교대',
      message: `${h.name} 님의 ${h.equip}를 이어받을까요?\n\n내 호기가 ${h.equip}로 바뀌고, ${h.name} 님은 호기를 다시 고르게 됩니다.`,
      confirmLabel: '교대',
      cancelLabel: '취소',
      onConfirm: () => {
        fbRelieveCrane(route.voyageKey, sk, h.equip, h.name, inspector)
          .then((eq) => { setEquipNoState(eq); })
          .catch((e) => { console.warn('[4.85] 교대 실패', h, e); try { window.dispatchEvent(new CustomEvent('writeNotice', { detail: { message: `교대를 못 했습니다 — ${e && e.message ? e.message : '다시 눌러 주세요.'}` } })); } catch (x) { /* 알릴 화면 없음 */ } });
      },
    });
  };

  //  5.16: 베이뷰 작업 화면이 보낸 «공동 담당 넘겨받기» 요청을 여기서 적는다(베이뷰는 기록 함수를 부르지 않는다 — 4.80).
  useEffect(() => {
    const onTake = (ev) => {
      const d = (ev && ev.detail) || {};
      if (!d.voyageKey || !d.equip || !d.me) return;
      fbPoolTakeCrane(d.voyageKey, d.equip, d.me, d.from || '', d.names || []).catch((e) => {
        console.warn('[5.16] 공동 담당 넘겨받기 기록 실패(베이뷰)', e);
        try { window.dispatchEvent(new CustomEvent('writeNotice', { detail: { message: '호기 넘겨받기 기록을 못 했습니다. 통신을 확인해 주세요.' } })); } catch (e2) { console.warn(e2); }
      });
    };
    window.addEventListener('poolTakeCrane', onTake);
    return () => window.removeEventListener('poolTakeCrane', onTake);
  }, []);
  //  ★ 5.23-03 호기 중복 — 같은 배·같은 조에서 남이 쥔 호기를 헤더에서 고르면 그대로 잡지 않고 묻는다(로그인·베이뷰는 이미 막는다 — 헤더만 검사가 없었다).
  //    검수사 2026-11-25 05:25 «같은날 같은 시간대에 한호기로 2명이 작업을 할수가 없는데 둘다 2호기로 등록될수도 있습니다» · 선택지 넷(교대·장비 교체·상대가 잘못 누름·내가 잘못 누름).
  const [dupAsk, setDupAsk] = useState(null);   // { num, holder }
  //  쥔 사람(표시용 — 관리자 화면에도 이름은 보인다) · 묻는 것은 작업자만(holderOfNum — 관리자·조회만은 점유하지 않는다)
  const shownHolderOf = (num) => (route.name === 'voyage' && route.voyageKey && inspector && num)
    ? blockingHolderOf(inspectors || {}, info, route.voyageKey, num, inspector, Date.now(), workChoice?.shift || '') : '';
  const holderOfNum = (num) => (canRecordWorkNow() ? shownHolderOf(num) : '');
  const resolveDup = (why) => {
    const d = dupAsk; setDupAsk(null);
    if (!d || why === 'cancel') return;
    const word = workChoice?.shift === 'night' ? '야간' : workChoice?.shift === 'day' ? '주간' : undefined;
    const sk = crewShiftKey(word, Date.now(), 0).key;
    fbRelieveCrane(route.voyageKey, sk, d.num, d.holder, inspector, why)
      .then((eq) => { setEquipNoState(eq); })
      .catch((e) => { console.warn('[5.23-03] 호기 중복 처리 실패', d, why, e); try { window.dispatchEvent(new CustomEvent('writeNotice', { detail: { message: `호기를 바꾸지 못했습니다 — ${e && e.message ? e.message : '다시 눌러 주세요.'}` } })); } catch (x) { console.warn(x); } });
  };
  const handleSelectEquip = (num) => {
    if (route.name === 'voyage' && craneGoesToView()) { lookCrane(route.voyageKey, num); setEquipOpen(false); return; }   // 5.76: 등록 없는 관리자는 «보기»
    const _holder = holderOfNum(num);
    if (_holder) { setEquipOpen(false); setDupAsk({ num, holder: _holder }); return; }
    //  5.67-01: 어느 배에서 고른 호기인지 — 보고 있는 배, 홈이면 내 작업 배
    setEquipNumber(num, { voyageKey: route.name === 'voyage' ? route.voyageKey : (workChoice?.voyageKey || adminWorkRegNow()?.voyageKey), by: inspector });
    setEquipNoState(num);
    setEquipOpen(false);
    window.dispatchEvent(new CustomEvent('equipChanged', { detail: num }));
    // 5.16: 호기 공동 담당이면 이 호기를 넘겨받았다고 적는다(바꾼 시각 · 앞사람에게 «교대 받음»).
    const pn = crewPoolNamesOf(info);
    if (inspector && canRecordWorkNow() && !pn.includes(inspector)) logWork(num ? '호기 등록' : '호기 풀기', { voyageKey: route.voyageKey || '', mode: '' });   // 5.66 조회만·관리자가 화면 관점으로 고른 것은 등록이 아니다 · 공동 담당은 아래 넘겨받기가 남긴다
    if (route.name === 'voyage' && route.voyageKey && inspector && num && pn.includes(inspector) && canRecordWorkNow()) {
      const from = equipHolderOf(inspectors || {}, route.voyageKey, num, inspector, Date.now(), workChoice?.shift || '');
      fbPoolTakeCrane(route.voyageKey, num, inspector, from, pn).catch((e) => {
        console.warn('[5.16] 공동 담당 넘겨받기 기록 실패', e);
        try { window.dispatchEvent(new CustomEvent('writeNotice', { detail: { message: '호기 넘겨받기 기록을 못 했습니다. 통신을 확인해 주세요.' } })); } catch (e2) { console.warn(e2); }
      });
    }
  };

  //  ★ 4.23 머리띠 — 폰과 컴은 **배치가 다르다**(검수사 A1 «항목이 다른게 아니고 디자인 구성 배치가 달라야 합니다» · A4 «폰은 아이콘 크기를 맞추면 한줄이면 될껄»).
  //    폰(<640px) — 로고 · [선박명 / 판 번호] · 같은 높이 단추(조회만 🔍 · 호기 🚛 · 변경 · 이름 · ⋮). «TallyOne» 글자·역할 줄은 숨기고(로고가 이름 역할),
  //      호기를 안 고르면 🚛 아이콘만(깜빡임), 이름은 줄여 쓴다. 판 번호는 **절대 안 잘린다**(제목 칸 최소 폭 = 판 번호 폭) — 4.22-04 까지는 폰 조회만 로그인에서 제목이 «T.» 로 잘렸다.
  //    컴 — 로고 · [선박명 항차 · 선사 / 판 번호](홈은 «TallyOne 4.23» / 그린마린 검수팀 전용) · 글자 단추 그대로.
  //    판 번호는 머리띠에 **한 번, 크게**(검수사 «버전 확인을 하려도 버튼을 누르는건 불편합니다» · «상기 화면에도 버전을 크게 표기 바랍니다»).
  //    ⋮ 메뉴 줄·바닥글에 따로 적던 판 번호는 뺐다(한 화면에 3~4번). 로그인 화면 제목의 큰 판 번호는 그대로다.
  //    단추 높이는 글자 모드를 따른다(--tap-chip: 보통 40 · 크게 44).
  const verShort = String(APP_VERSION || '').replace(/^TallyOne\s*/, '');
  const voyLabel = info ? String((route?.mode === 'loading' ? (info.voy_l || info.voy_d) : (info.voy_d || info.voy_l)) || info.voy || '') : '';   // V8.82: 모드 따라 항차 — 양하=voy_d, 선적=voy_l
  const verMinW = `calc(var(${info ? '--fs-xs2' : '--fs-base'}) * ${(Math.max(4, verShort.length) * 0.62).toFixed(2)})`;   // 판 번호(고정폭 글꼴)가 다 들어가는 폭
  //  4.23 2차 — 제목 칸 최소 폭 = «판 번호» 와 «선박 코드 4자» 중 큰 쪽(감사 — 360px 크게 조회만+호기에서 «K…» 로 잘렸다).
  //    선박 코드 폭은 그 글자를 직접 잰다(KBTR 49px · SWMM 66px — 크게 모드). 상한 3.7em = 가장 넓은 코드 SWMM(3.66em)이 들어가는 폭 —
  //    선박명이 코드가 아닌 긴 이름이면(실데이터 info.vsl 은 4자 코드다) 그 폭까지만 지키고 나머지는 «…».
  const vslRef = useRef(null);
  const [vslMinPx, setVslMinPx] = useState(0);   // 선박 코드가 다 들어가는 폭(잰 값 · 최대 3.7글자) — 재기 전에는 3.7em
  _useIsoLayout(() => {
    const vs = vslRef.current; if (!vs) return undefined;
    const put = () => { const px = Math.ceil(Math.min(vs.scrollWidth, (parseFloat(getComputedStyle(vs).fontSize) || 16) * 3.7)); setVslMinPx((v) => (v === px ? v : px)); };
    put();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(put); ro.observe(vs);
    return () => ro.disconnect();
  }, [info && info.vsl]);
  const titleMinW = info ? `max(${verMinW}, ${vslMinPx > 0 ? `${vslMinPx}px` : 'calc(var(--fs-base) * 3.7)'})` : verMinW;
  const chipH = 'h-[var(--tap-chip)] min-w-[var(--tap-chip)]';
  const whoLabel = `${inspector || '검수원'}${roleLabel ? ' · ' + roleLabel : ''} — 누르면 작업자 바꾸기`;
  //  4.23 2차(감사·2차 시뮬) — 폰 항차 번호는 **다 들어갈 때만** 보인다. 반쯤 줄인 «2…» 는 다른 번호로 읽힌다.
  //    판 번호 옆 남는 폭(줄 폭 − 판 번호 − 사이 6)과 항차 글자 폭을 직접 잰다(글자 모드·폭·선박마다 다르다).
  //    안 들어가면 폭 0 으로 접고 안 보이게 — 접어도 글자 폭(scrollWidth)은 잴 수 있어 자리가 생기면 다시 편다.
  const voyRef = useRef(null);
  const [voyFits, setVoyFits] = useState(true);
  _useIsoLayout(() => {
    const el = voyRef.current; const row = el && el.parentElement; if (!el || !row) return undefined;
    const check = () => {
      const ver = row.querySelector('[data-hdr-version]');
      if (!ver || getComputedStyle(el).display === 'none') return;   // 컴(sm 이상)은 첫 줄에 항차 · 선사
      const room = row.clientWidth - ver.getBoundingClientRect().width - 6;
      const f = el.scrollWidth <= room + 0.5;
      setVoyFits((v) => (v === f ? v : f));
    };
    check();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(check); ro.observe(row); ro.observe(el);
    return () => ro.disconnect();
  }, [voyLabel]);
  //  4.23 2차 — 이름도 «다 들어갈 때만»(400px 이상). 한 글자만 남긴 «클…» 은 동그라미(첫 글자)와 같은 말이라 쓸모가 없다.
  //    안 들어가면(또는 폰 항차 번호를 밀어내면) 이름 칸 폭을 0 으로 접어 동그라미만 남기고, 제목 칸에 그만큼 여유가 생기면 다시 편다
  //    (이름은 늘 title·aria-label 에). 우선순위 — 선박 코드·판 번호 > 항차 > 이름.
  const titleRef = useRef(null);
  const nameRef = useRef(null);
  const [nameOn, setNameOn] = useState(true);
  _useIsoLayout(() => {
    const tt = titleRef.current, nm = nameRef.current; if (!tt || !nm) return undefined;
    const check = () => {
      const wrap = nm.parentElement, btn = nm.closest('button');
      if (!wrap || !btn || getComputedStyle(wrap).display === 'none') { setNameOn(true); return; }   // 400px 미만 — CSS 가 이미 숨겼다
      const want = Math.min(nm.scrollWidth, (parseFloat(getComputedStyle(nm).fontSize) || 12) * 4.2);   // 이름 칸이 원래 가질 폭(최대 4.2글자)
      //  폰 항차 번호 칸(판 번호 옆) — 이름보다 먼저다(우선순위 «선박 코드·판 번호 > 항차 > 이름», 감사 권고). 컴은 첫 줄이라 무관.
      const voy = tt.querySelector('[data-hdr-voy]');
      const voyOn = !!(voy && (voy.textContent || '').trim() && getComputedStyle(voy).display !== 'none');
      if (!wrap.classList.contains('max-w-0')) {   // 펴져 있다 — 이름이 다 들어갔고 항차도 안 접혔나
        setNameOn(nm.clientWidth + 1 >= want && !(voyOn && voy.classList.contains('max-w-0')));
        return;
      }
      //  접혀 있다 — 펴면 단추가 «왼 4 + 동그라미 24 + 사이 6 + 이름 + 오른 8 + 테두리 2» 가 된다. 그만큼 제목 칸에 여유가 있어야 편다.
      const need = (44 + want) - btn.getBoundingClientRect().width;
      //  제목 칸 최소 폭 — 계산값이 px 로 안 풀리는 브라우저면 판 번호·선박 코드 칸을 직접 잰다(0 으로 두면 폈다 접었다를 되풀이한다)
      const mw = getComputedStyle(tt).minWidth;
      const ver = tt.querySelector('[data-hdr-version]'), vs = tt.querySelector('[data-hdr-vsl]');
      const minPx = /^[\d.]+px$/.test(mw) ? parseFloat(mw)
        : Math.max(ver ? ver.getBoundingClientRect().width : 0, vs ? Math.min(vs.scrollWidth, (parseFloat(getComputedStyle(vs).fontSize) || 16) * 3.7) : 0);
      let room = tt.clientWidth - minPx;   // 이름을 펴면 제목 칸이 내줄 수 있는 폭
      if (voyOn && ver) room = Math.min(room, tt.clientWidth - (ver.getBoundingClientRect().width + 6 + voy.scrollWidth));   // 펴도 항차 번호가 다 들어가야
      setNameOn(room >= need + 1);
    };
    check();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(check); ro.observe(tt); ro.observe(nm);
    const voyEl = tt.querySelector('[data-hdr-voy]'); if (voyEl) ro.observe(voyEl);   // 항차 칸이 접히면 이름이 물러난다
    return () => ro.disconnect();
  }, [inspector, voyLabel]);
  //  4.23 2차 — 머리띠 실제 높이를 --hdr-h 로 내보낸다. 항차 독·수석 공지 띠(sticky)가 이 높이 바로 밑에 붙는다
  //    (종전 top-[52px] 고정 — 4.23 머리띠는 보통 53 · 크게 57 · 컴 61 이고, 오프라인 띠가 붙으면 더 커진다).
  const hdrRef = useRef(null);
  _useIsoLayout(() => {
    const el = hdrRef.current; if (!el) return undefined;
    const put = () => { try { document.documentElement.style.setProperty('--hdr-h', `${Math.round(el.getBoundingClientRect().height)}px`); } catch (e) { /* 그리기만 못 맞춘다 — 기본 52px */ } };
    put();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(put); ro.observe(el);
    return () => ro.disconnect();
  }, []);

  //  아래 셋은 지금 머리와 새 머리줄의 [이름] 쪽이 같이 쓴다(글을 두 벌로 두지 않는다).
  const viewButtons = (
    <>
          {/*  ★ 3.51 (검수사 «조회만으로 로그인해도 모든 기능 장비 지정등을 사용하게 해야만») — 조회만도 **호기 단추를 그대로 쓴다**(화면을 그 호기 관점으로 보려고).
               그 앞에 [🔍 조회만] 칩이 서서 «보기만 된다» 를 알리고, 누르면 작업자(선박·호기)로 바꾼다. 작업자면 칩 없이 호기 단추 + 작은 [변경].
               4.23: 폰은 «🔍 조회» 로 줄인다(같은 칩·같은 동작). 2차: 360px 미만은 🔍 만(뜻은 title·aria-label). */}
          {workChoice && workChoice.mode === 'view' && (
            <button onClick={() => onChangeWork && onChangeWork()} title="조회만 — 보기만 됩니다(완료·보고가 기록되지 않습니다). 누르면 작업자(선박·호기)로 전환" data-work-mode="view"
              aria-label="조회만 — 누르면 작업자로 전환"
              className={`${chipH} shrink-0 px-1.5 sm:px-2.5 rounded-pill text-sm font-bold flex items-center justify-center gap-1 bg-ink-800 text-sky-200 border border-sky-700 whitespace-nowrap`}>
              <span aria-hidden="true">🔍</span><span className="sm:hidden max-[359px]:hidden" data-hdr-viewlabel="1">조회</span><span className="hidden sm:inline">조회만</span>
            </button>
          )}
          {workChoice && workChoice.mode === 'view' && workChoice.offShift && onSwitchWorker && (
            <button onClick={() => askConfirm({
              title: '작업자로 전환',
              message: `지금은 ${workChoice.shift === 'day' ? '야간' : '주간'}조 근무시간입니다. 고른 ${workChoice.shift === 'day' ? '주간조' : '야간조'}의 근무시간 밖에 접속해 조회만으로 들어와 있습니다.\n\n그래도 작업자로 전환하겠습니까?`,
              confirmLabel: '작업자로 전환', cancelLabel: '조회만 유지',
              onConfirm: () => { onSwitchWorker(); },
            })} title="근무시간 밖이라 조회만입니다 — 누르면 확인 뒤 작업자로 전환" data-shift-switch="1"
              className={`${chipH} shrink-0 px-1.5 sm:px-2.5 rounded-pill text-sm font-bold flex items-center justify-center gap-1 bg-amber-700 text-white border border-amber-400 whitespace-nowrap`}>
              <span className="sm:hidden" aria-hidden="true">작업</span><span className="hidden sm:inline">작업자로 전환</span>
            </button>
          )}
    </>
  );
  const ownerButton = (
    <>
          {onOpenOwner && (   /* 4.63: 관리앱 입구 — 소유자에게만(App 이 소유자일 때만 넘긴다) · 어느 화면에서든 한 번 */
            <button onClick={onOpenOwner} title="관리앱 — 소유자 메뉴" aria-label={ownerReqErr ? '관리앱 열기 — 사용 요청 숫자를 읽지 못했습니다' : ownerReqCount > 0 ? `관리앱 열기 — 사용 요청 ${ownerReqCount}건` : '관리앱 열기'} data-hdr-owner="1"
              className={`${chipH} relative shrink-0 px-1.5 sm:px-2.5 rounded-pill text-sm font-bold flex items-center justify-center gap-1 border whitespace-nowrap ${route.name === 'owner' ? 'bg-fuchsia-800 text-fuchsia-100 border-fuchsia-500' : 'bg-ink-800 text-fuchsia-200 border-fuchsia-700'}`}>
              <span aria-hidden="true">👑</span><span className="hidden sm:inline">관리앱</span>
              {ownerReqErr ? (   /* 5.43: 요청 목록 구독이 실패하면 숫자 대신 노란 «!»(조용히 멈추지 않게 — 5.42 검수 결함 ⑦) · 누르면 관리앱 «출입»이 같은 이유를 빨간 줄로 보인다 */
                <span data-hdr-owner-err="1" title={`사용 요청 숫자를 읽지 못했습니다 — ${ownerReqErr}`}
                  style={{ position: 'absolute', top: -6, right: -5, minWidth: 20, height: 20, boxSizing: 'border-box', padding: '0 5px', borderRadius: 10, background: '#f0c040', color: '#1a1300', fontSize: 13, fontWeight: 900, lineHeight: '20px', textAlign: 'center' }}>!</span>
              ) : ownerReqCount > 0 && (   /* 5.42: 대기 중인 사용 요청 수(검수앱+콘앱) — 있을 때만, 처리하면 사라진다(검수사 2026-12-06 17:57) */
                <span data-hdr-owner-n={ownerReqCount} aria-hidden="true"
                  style={{ position: 'absolute', top: -6, right: -5, minWidth: 20, height: 20, boxSizing: 'border-box', padding: '0 5px', borderRadius: 10, background: '#e5342b', color: '#ffffff', fontSize: 12, fontWeight: 900, lineHeight: '20px', textAlign: 'center' }}>{ownerReqCount > 99 ? '99+' : ownerReqCount}</span>
              )}
            </button>
          )}
    </>
  );
  const closeMenus = () => { setMenuOpen(false); setMeOpen(false); };
  const menuItems = (me) => (
    <>
                  <button data-me={me ? 'help' : undefined} onClick={() => { closeMenus(); setHelpOpen(true); }}
                    className="w-full flex items-center gap-3 px-4 text-left hover:bg-ink-750 active:bg-ink-700" style={{ minHeight: 48 }}>
                    <HelpCircle className="w-5 h-5 text-st-lodHi shrink-0"/>
                    <span className="text-sm text-dim-100 font-bold">사용 매뉴얼</span>
                  </button>
                  {/* 2.40: 화면 밝기·소리 — 검수사 «사무실 컴에서 너무 어둡고 캄캄합니다» · 4.23: 글자 «보통 / 크게»도 이 창에서(노안) */}
                  <button data-me={me ? 'display' : undefined} onClick={() => { closeMenus(); setDispOpen(true); }}
                    className="w-full flex items-center gap-3 px-4 text-left hover:bg-ink-750 active:bg-ink-700" style={{ minHeight: 48 }}>
                    <Sun className="w-5 h-5 text-st-lodHi shrink-0"/>
                    <span className="text-sm text-dim-100 font-bold">화면 · 소리 · 글자</span>
                  </button>
                  {/* 5.55: [AI 검색 키]·[인원 관리]는 관리앱 안으로 옮겼다(검수사 2026-12-14 «인원관리를 그곳에서 빼서 관리앱안에» · «AI 검색키도 뺴야 합니다») */}
                  {/* TallyOne 1.1: 클로드에게 메모 — 발견한 문제·요청을 claude_inbox로 보낸다 (전 화면 접근) */}
                  <button data-me={me ? 'memo' : undefined} onClick={() => { closeMenus(); setMemoOpen(true); }}
                    className="w-full flex items-center gap-3 px-4 text-left hover:bg-ink-750 active:bg-ink-700" style={{ minHeight: 48 }}>
                    <span className="text-sm text-dim-100 font-bold">📝 개발 요청 · 미르에게 원함</span>
                  </button>
                  {/* TallyOne 2.03: 데미지 예약 — 자료 도착 전 컨번호로 사전 등록 (전 화면 접근) */}
                  {!isExecOnly(inspector) && (
                  <button data-me={me ? 'damage' : undefined} onClick={() => { closeMenus(); setDmgResvOpen(true); }}
                    className="w-full flex items-center gap-3 px-4 text-left hover:bg-ink-750 active:bg-ink-700" style={{ minHeight: 48 }}>
                    <span className="text-sm text-dim-100 font-bold">📷 데미지 예약</span>
                  </button>
                  )}
                  {/* TallyOne 1.0 (K4): 보조기능(#/aux) 진입 — 건강 점검·맛집 수첩 등 */}
                  {onOpenAux && (
                    <button data-me={me ? 'aux' : undefined} onClick={() => { closeMenus(); onOpenAux(); }}
                      className="w-full flex items-center gap-3 px-4 text-left hover:bg-ink-750 active:bg-ink-700" style={{ minHeight: 48 }}>
                      <Wrench className="w-5 h-5 text-sky-300 shrink-0"/>
                      <span className="text-sm text-dim-100 font-bold">보조기능</span>
                    </button>
                  )}
                  <div className="border-t border-line"/>
                  {/* TallyOne 1.0 (K3): 로그아웃/앱 종료 2메뉴 분리 — 각각 확인 후 실행 */}
                  {onLogout && (
                    <button data-me={me ? 'logout' : undefined} onClick={() => { closeMenus(); handleLogoutClick(); }}
                      className="w-full flex items-center gap-3 px-4 text-left hover:bg-red-950/40 active:bg-red-950/60" style={{ minHeight: 48 }}>
                      <LogOut className="w-5 h-5 text-red-300 shrink-0"/>
                      <span className="text-sm text-red-200 font-bold">로그아웃</span>
                    </button>
                  )}
                  <button data-me={me ? 'exit' : undefined} onClick={() => { closeMenus(); handleExitClick(); }}
                    className="w-full flex items-center gap-3 px-4 text-left hover:bg-red-950/40 active:bg-red-950/60" style={{ minHeight: 48 }}>
                    <DoorOpen className="w-5 h-5 text-red-300 shrink-0"/>
                    <span className="text-sm text-red-200 font-bold">앱 종료</span>
                  </button>
    </>
  );
  const meRow = (key, label, run) => (
    <button data-me={key} onClick={() => { closeMenus(); run(); }} className="w-full flex items-center gap-3 px-4 text-left hover:bg-ink-750 active:bg-ink-700" style={{ minHeight: 48 }}>
      <span className="text-sm text-dim-100 font-bold">{label}</span>
    </button>
  );
  const slotButtons = slot && createPortal(
    <>
      {viewButtons}
      {ownerButton}
      <div className="relative shrink-0">
        <button type="button" onClick={() => setMeOpen((v) => !v)} aria-expanded={meOpen} title={whoLabel} data-hdr-me="1"
          className={`${chipH} px-3 rounded-pill text-sm font-bold text-dim-100 bg-ink-800 hover:bg-ink-750 border border-line-strong whitespace-nowrap`}>
          {inspector || '검수원'}{equipNo ? ` · ${equipNo}` : ''} ▾
        </button>
        {meOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setMeOpen(false)} />
            <div className="absolute right-0 top-full mt-1 z-50 w-[calc(var(--fs-sm)*16)] max-w-[calc(100vw-16px)] bg-ink-850 border border-line-strong rounded-card shadow-card overflow-y-auto" data-hdr-menu="1"
              ref={(el) => { if (el) el.style.maxHeight = `${Math.max(120, window.innerHeight - el.getBoundingClientRect().top - 8)}px`; }}>
              {meRow('home', '홈', () => onGoHome && onGoHome())}
              {meRow('name', '이름 바꾸기', () => onChangeInspector && onChangeInspector())}
              {meRow('equip', '호기 고르기', () => setEquipOpen(true))}
              {meRow('oldscreen', '지금 화면으로', () => setScreenOn('board', false))}{/* 5.77 — 이 판은 새 상황판에서만 뜬다 */}
              {workChoice && workChoice.mode === 'work' && onChangeWork && meRow('change', '선박·호기 변경', onChangeWork)}
              <div className="border-t border-line-strong" />
              {menuItems(true)}
            </div>
          </>
        )}
      </div>
    </>, slot);

  return (
    <header ref={hdrRef} className="bg-ink-900 border-b border-line sticky top-0 z-40" data-app-header="1" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>{/* 4.87-10: 아이폰 윗막대(viewport-fit=cover) 만큼 내린다 — 위 --hdr-h 측정이 이 여백까지 잰다 */}
      <div className="max-w-6xl mx-auto px-2 py-1.5 sm:px-3 sm:py-2 flex items-center gap-1 min-[400px]:gap-1.5 sm:gap-2" data-hdr-row="1" style={slot ? { display: 'none' } : undefined}>
        {/* 2.29-01: 로고를 **왼쪽 큰 자리**로 올린다 — 검수사 «너무 작아서 안보여요»
            → «로고를 홈화면 버튼으로 사용해주셔도 됩니다»(승인).
            ⇒ 홈이 아닐 때는 **그것이 곧 홈 버튼**이다(모서리에 🏠 배지). 4.23: 폰은 40px · 컴 44px. */}
        {route.name !== 'home' ? (
          <button onClick={onGoHome} title="홈으로 (항차 선택 화면)"
            className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-btn flex-shrink-0 hover:brightness-110 active:brightness-95 transition">
            <img src={logoUrl} alt="홈으로" draggable="false" className="w-10 h-10 sm:w-11 sm:h-11 rounded-btn select-none"/>
            <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-md bg-blue-600 border border-blue-300/60 flex items-center justify-center">
              <Home className="w-2.5 h-2.5 text-white"/>
            </span>
          </button>
        ) : (
          <img src={logoUrl} alt="TallyOne" draggable="false"
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-btn flex-shrink-0 select-none"/>
        )}

        <div ref={titleRef} className="min-w-0 flex-1" style={{ minWidth: titleMinW }} data-hdr-title="1" data-hdr-home={info ? undefined : '1'}>
          {info ? (
            <>
              {/* 작업 화면 — 선박명(크게) · 컴은 항차·선사를 옆에.
                  4.23 2차: «사전에 없음» 딱지는 컴에서만 — 폰 머리띠에서는 선박 코드를 밀어내 «K…» 로 만든다(같은 딱지가 항차 목록 카드·베이플랜 머리에 있다). */}
              <div className="flex items-center gap-1.5 min-w-0 leading-tight">
                <span ref={vslRef} className="font-black text-base leading-tight text-dim-100 truncate min-w-0" data-hdr-vsl="1">{info.vsl}</span>
                <span className="hidden sm:inline text-sm2 leading-tight font-bold text-dim-300 truncate min-w-0">{voyLabel}{info.carrier ? ` · ${info.carrier}` : ''}</span>
                <DictMissingChip info={info} className="shrink-0 hidden sm:inline" />
              </div>
              {/* 판 번호(안 잘림) · 폰은 그 뒤에 항차 — 다 들어갈 때만(반쯤 잘린 «2…» 는 숨긴다) */}
              <div className="flex items-baseline gap-1.5 min-w-0 leading-tight">
                <span className="mono font-black text-xs2 sm:text-sm2 leading-tight text-act-soft whitespace-nowrap shrink-0" data-hdr-version="1" title={APP_VERSION}>{verShort}</span>
                <span ref={voyRef} data-hdr-voy="1" aria-hidden={voyFits ? undefined : 'true'}
                  className={`sm:hidden text-2xs leading-tight font-bold text-dim-400 whitespace-nowrap overflow-hidden min-w-0 ${voyFits ? '' : 'invisible max-w-0'}`}>{voyLabel}</span>
              </div>
            </>
          ) : (
            <>
              <div className="font-black leading-tight whitespace-nowrap" data-hdr-version="1" title={APP_VERSION}>
                <span className="hidden sm:inline text-sm2 leading-tight text-dim-100">TallyOne </span>
                <span className="mono text-base sm:text-sm2 leading-tight text-act-soft">{verShort}</span>
              </div>
              <div className="hidden sm:block text-2xs text-dim-400 truncate leading-tight">그린마린 검수팀 전용</div>
            </>
          )}
        </div>

        {/* V9.15: 상시 노출은 호기·이름, 도움말·로그아웃은 ⋮ 메뉴로(키·인원 관리는 5.55 에 관리앱으로). 오프라인은 헤더 아래 빨간 띠(하단 렌더).
            4.23: 단추 높이 한 벌(--tap-chip) — 폰에서 한 줄에 같은 크기로 선다. 이름 단추만 줄어든다(판 번호 자리를 먼저 지킨다). */}
        <div className="flex items-center gap-1 min-[400px]:gap-1.5 min-w-0" data-hdr-right="1">
          {!slot && viewButtons}
          {/* 5.20: 관리자 칩은 뺐다 — 검수사 2026-11-22 15:06 «아 헤더에서 관리자는 뺴주세요» · «그냥 다른 검수원과 동일하게». 관리자의 작업은 그 배 호기 등록(미르·작업 보고 창)으로 시작한다. */}
          {!slot && ownerButton}
          {/*  ★ 5.26 관리자 ⇄ 작업자 그 자리 바꾸기 — 검수사(소유자) 본인 · 배 화면에서만. 검수사 2026-11-27 07:45 «제가 적업을 관리자 모드에서 작업자 모드로 상황에 따라 그자리에서 아무문제없이 바꿀수 있게» · 07:51 «네 이대로 해주세요»(미리보기).
               ⚠ 5.20 «헤더에서 관리자는 뺴주세요» 와 다르다 — 그때는 관리자를 늘 알리는 칩이었고, 이것은 검수사 본인에게만 보이는 바꾸기 단추다(다른 검수원 헤더는 그대로). */}
          {isOwnerName(inspector) && route.name === 'voyage' && workChoice && workChoice.mode === 'admin' && (
            <button onClick={() => { openModeSwitch('작업'); }} title="관리자 — 누르면 이 배 호기를 골라 작업자로" aria-label="관리자 — 누르면 작업자로" data-mode-chip="admin"
              className={`${chipH} shrink-0 px-1.5 sm:px-2 rounded-pill text-sm font-bold flex items-center justify-center gap-1 border border-violet-300 text-violet-200 bg-transparent whitespace-nowrap`}>
              <span aria-hidden="true">🛠</span><span className="hidden min-[400px]:inline">관리자</span>
            </button>
          )}
          {isOwnerName(inspector) && route.name === 'voyage' && workChoice && workChoice.adminWork && workChoice.shiftKey && (
            <button onClick={() => askConfirm({
              title: '관리자로 돌아갈까요?',
              message: `${(info && info.vsl) || ''} ${workChoice.equip || ''} 등록에 «떠남» 표시만 붙입니다.\n지금까지 한 완료·보고·봉인자 이름은 그대로 남고, ${workChoice.equip || '그 호기'}는 비어 다른 검수원이 등록할 수 있습니다.`,
              confirmLabel: '🛠 관리자로', cancelLabel: '취소',
              onConfirm: async () => {
                try { const n = await fbLeaveCraneAsAdmin(workChoice.voyageKey, workChoice.shiftKey, inspector); if (n) logWork('호기 풀기', { voyageKey: workChoice.voyageKey, mode: '' }); if (!n) alert('이 조에 내 호기 등록이 보이지 않습니다 — 이미 관리자로 돌아갔을 수 있습니다.'); }
                catch (e) { console.warn('[5.26] 관리자로 돌아가기 실패', e); alert(`관리자로 돌아가지 못했습니다 — ${(e && e.message) || e}`); }
              },
            })} title={`작업자(${workChoice.equip || ''}) — 누르면 관리자로`} aria-label="작업자 — 누르면 관리자로" data-mode-chip="work"
              className={`${chipH} shrink-0 px-1.5 sm:px-2 rounded-pill text-sm font-bold flex items-center justify-center gap-1 border border-amber-400 text-amber-200 bg-transparent whitespace-nowrap`}>
              <span aria-hidden="true">🏗</span><span className="hidden min-[400px]:inline">작업자</span>
            </button>
          )}
          {(
          /* M3.5.6: 장비 번호 빠른 변경 · 4.23: 호기를 안 골랐으면 폰은 🚛 아이콘만(깜빡임) · 2차: 400px 미만은 고른 호기면 «1호기» 글자만(🚛 빼고 — 선박 코드 자리를 지킨다) */
          <button
            onClick={() => setEquipOpen(true)}
            title={equipNo ? `장비 ${equipNo} — 누르면 바꿉니다` : '장비 번호 변경 — 아직 안 골랐습니다'}
            aria-label={equipNo ? `장비 ${equipNo}` : '장비 번호 고르기'}
            data-equip-btn="1"
            data-work-mode={workChoice && workChoice.mode === 'work' ? 'work' : ''}
            data-equip-admin={workChoice && workChoice.mode === 'admin' && equipNo ? '1' : undefined}
            className={`${chipH} shrink-0 rounded-pill text-sm font-bold flex items-center justify-center gap-1 whitespace-nowrap ${
              /* 5.23-03 — 관리자(검수사·클로드) 모드면 호기는 바탕 없이 글자만, 작업자(관리자가 그 배 호기로 등록한 때 포함)는 종전 노란색.
                 검수사 2026-11-25 05:17 «검수사들에게는 지금 사용하는 노란색이 익숙할테니 놔두고 클로드와 제 관리자 모드는 투명색에 호기만 보이게 하면 제가 관리자 모드인지 작업자 모드인지 구분 하기도 편할것입니다» */
              equipNo && workChoice && workChoice.mode === 'admin'
                ? 'px-2 bg-transparent text-dim-100 border border-transparent'
              : equipNo
                ? 'px-2 bg-st-lod text-ink-950 border border-st-lodHi'
                : 'px-0 sm:px-2 bg-ink-800 text-st-lodHi border border-st-lod/70 animate-pulse'
            }`}
          >
            <Truck className={`w-4 h-4 shrink-0 ${equipNo ? 'max-[399px]:hidden' : ''}`} data-hdr-truck={equipNo ? 'opt' : undefined}/>
            {equipNo ? <span>{equipNo}</span> : <span className="hidden sm:inline">장비?</span>}
          </button>
          )}
          {workChoice && workChoice.mode === 'work' && onChangeWork && (   /* 5.20: 관리자 작업 선박도 다른 검수원과 같은 헤더(검수사 2026-11-22 15:06 «그냥 다른 검수원과 동일하게») */
            <button onClick={onChangeWork} title={`작업 선박 ${(voyages && voyages[workChoice.voyageKey] && voyages[workChoice.voyageKey].info && voyages[workChoice.voyageKey].info.vsl) || workChoice.voyageKey || ''} — 누르면 선박·호기를 다시 고릅니다`}
              data-work-change="1" className="h-[var(--tap-chip)] shrink-0 px-1.5 rounded-pill text-2xs font-bold bg-ink-800 text-dim-300 border border-line whitespace-nowrap">변경</button>
          )}
          {/*  4.23 2차(감사 — 360px 에서 이름 «클로드» 가 단추 밖 ⋮ 밑으로 33px 흘러넘쳤다. 4.22-04 는 단추 안이었다):
               400px 미만 폰은 **이름 글자를 먼저 숨기고 동그라미(첫 글자)만** — 이름·역할은 title·aria-label 로. 그 이상은 이름이 단추 폭을 따라 «…» 로 준다. */}
          <button
            onClick={onChangeInspector}
            title={whoLabel}
            aria-label={whoLabel}
            data-hdr-namebtn="1"
            className={`h-[var(--tap-chip)] min-w-[var(--tap-chip)] max-[399px]:w-[var(--tap-chip)] max-[399px]:shrink-0 bg-ink-800 border border-line ${nameOn ? 'pl-1 pr-2' : 'px-0 shrink-0'} max-[399px]:px-0 rounded-pill text-xs flex items-center justify-center overflow-hidden active:bg-ink-750`}
          >
            <span className="w-6 h-6 shrink-0 bg-st-lodHi rounded-full flex items-center justify-center text-ink-950 text-xxs font-black" aria-hidden="true">
              {(inspector && inspector[0]) || '?'}
            </span>
            {/* TallyOne 1.0 (K4): 이름 아래 현재 역할 표시 · 4.23: 폰은 역할 줄을 숨긴다(이름 한 줄) */}
            <span className={`max-[399px]:hidden flex flex-col items-start leading-tight min-w-0 overflow-hidden ${nameOn ? 'ml-1.5 max-w-[4.2em]' : 'max-w-0'}`} aria-hidden="true">
              <span ref={nameRef} className="font-bold text-dim-100 max-w-full truncate" data-hdr-name="1">{inspector || '검수원'}</span>
              {roleLabel && <span className="hidden sm:block text-3xs text-dim-300 whitespace-nowrap">{roleLabel}</span>}
            </span>
          </button>
          <div className="relative shrink-0">
            <button
              onClick={() => setMenuOpen(v => !v)}
              title="메뉴 (도움말·설정)"
              aria-label="메뉴"
              className="w-[var(--tap-chip)] h-[var(--tap-chip)] flex items-center justify-center rounded-pill bg-ink-800 hover:bg-ink-750 active:bg-ink-700 border border-line-strong relative"
            >
              <MoreVertical className="w-5 h-5 text-dim-200"/>
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)}/>
                <div className="absolute right-0 top-full mt-1 z-50 w-[calc(var(--fs-sm)*16)] max-w-[calc(100vw-16px)] bg-ink-850 border border-line-strong rounded-card shadow-card overflow-hidden" data-hdr-menu="1">
                  {menuItems(false)}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      {slotButtons}
      {/* V9.15: 오프라인은 14px 아이콘 대신 놓칠 수 없는 띠로 */}
      {!online && (
        <div className="bg-st-bad/80 text-white text-xs2 font-bold text-center py-1">
          <CloudOff className="w-3.5 h-3.5 inline mr-1 -mt-0.5"/>오프라인 — 연결이 돌아올 때까지 이 화면을 닫거나 새로고침하지 마세요(저장이 사라집니다)
        </div>
      )}
      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} inspector={inspector}/>
      {/* TallyOne 1.1: 클로드에게 메모 — Header가 이미 받는 props로 자동 첨부 정보 구성 (route 없으면 모달이 해시 파싱 폴백) */}
      {memoOpen && (
        <ClaudeMemoModal
          inspector={inspector}
          route={route}
          appVersion={version}
          onClose={() => setMemoOpen(false)}
        />
      )}
      {/* TallyOne 2.03: 데미지 예약 */}
      {dmgResvOpen && <PendingDamageModal inspector={inspector} onClose={() => setDmgResvOpen(false)} />}
      {/* M5.0: ContainerPhrasebook은 HelpModal 안에서 호출됨 */}

      {/* 5.23-03: 호기 중복 — 어떻게 된 일인지 묻는다 */}
      {dupAsk && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4" data-equip-dup="1">
          <div className="bg-ink-900 border border-st-lod rounded-card shadow-card w-full max-w-sm p-4 space-y-2">
            <div className="font-black text-base text-st-lodHi">{dupAsk.num}는 지금 {dupAsk.holder} 님이 쓰고 있습니다.</div>
            <div className="text-sm text-dim-200 mb-1">어떻게 된 일입니까?</div>
            <button data-equip-dup-why="relieve" onClick={() => resolveDup('relieve')} className="w-full py-3 rounded-btn font-bold text-sm bg-st-lod text-ink-950 border border-st-lodHi">교대 — {dupAsk.holder} 님 대신 내가 {dupAsk.num}</button>
            <button data-equip-dup-why="swap" onClick={() => resolveDup('swap')} className="w-full py-3 rounded-btn font-bold text-sm bg-ink-800 text-dim-100 border border-line">장비 교체 — {dupAsk.holder} 님 갱이 다른 호기로 갔다</button>
            <button data-equip-dup-why="mistake" onClick={() => resolveDup('mistake')} className="w-full py-3 rounded-btn font-bold text-sm bg-ink-800 text-dim-100 border border-line">{dupAsk.holder} 님이 잘못 누름 — {dupAsk.num}는 내 호기</button>
            <button data-equip-dup-why="cancel" onClick={() => resolveDup('cancel')} className="w-full py-2 rounded-pill text-sm bg-ink-750 text-dim-200">내가 잘못 누름 — 그대로 둠</button>
            <div className="text-2xs text-dim-400">앞의 셋은 내가 {dupAsk.num}를 받고, {dupAsk.holder} 님 폰에는 호기를 다시 고르라는 알림이 갑니다.</div>
          </div>
        </div>
      )}
      {/* M3.5.6: 장비 번호 선택 모달 */}
      {equipOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setEquipOpen(false)}>
          <div className="bg-ink-900 border border-st-lod rounded-card shadow-card w-full max-w-sm p-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-2 mb-3">
              <Truck className="w-5 h-5 text-st-lod"/>
              <span className="font-bold text-st-lodHi">{route.name === 'voyage' && craneGoesToView() ? '볼 호기 고르기' : '장비 번호 선택'}</span>
            </div>
            <div className="text-xxs text-dim-300 mb-3">{route.name === 'voyage' && craneGoesToView() ? '보기만 합니다. 등록되지 않습니다.' : '현재 작업 중인 장비를 선택하세요. 작업 보고에 자동 포함됩니다.'}</div>
            <div className="grid grid-cols-2 gap-2">
              {equipNumbers.map(num => (
                <button key={num} onClick={() => handleSelectEquip(num)}
                  className={`py-4 rounded-btn font-black text-lg ${
                    equipNo === num ? 'bg-st-lod text-ink-950 border-2 border-st-lodHi' : 'bg-ink-800 text-dim-200 hover:bg-ink-750'
                  }`}>
                  {num}
                  {shownHolderOf(num) && <div className="text-2xs font-bold opacity-80 truncate" data-equip-holder={shownHolderOf(num)}>{shownHolderOf(num)} 사용 중</div>}
                </button>
              ))}
            </div>
            {relieveList.length > 0 && (
              <div className="mt-3 pt-3 border-t border-line" data-relieve-box="1">
                <div className="text-xxs text-dim-300 mb-2">교대 — 같은 조의 다른 검수원에게서 크레인을 이어받습니다.</div>
                <div className="grid grid-cols-1 gap-2">
                  {relieveList.map((h) => (
                    <button key={h.name} onClick={() => handleRelieve(h)} data-relieve-btn={h.name}
                      className="py-3 rounded-btn font-bold text-sm bg-ink-800 text-dim-100 hover:bg-ink-750 border border-line">
                      {h.name} 님과 교대 ({h.equip})
                    </button>
                  ))}
                </div>
              </div>
            )}
            {equipNo && (
              <button onClick={() => handleSelectEquip('')}
                className="w-full mt-2 py-2 bg-ink-750 hover:bg-ink-700 text-dim-200 rounded-pill text-xs">
                {route.name === 'voyage' && viewEq ? '보기 끝' : '장비 번호 해제'}
              </button>
            )}
            {/* 5.23-04: 닫기 단추 — 종전엔 바깥을 눌러야만 닫혔다(Esc 도 안 먹음) */}
            <button onClick={() => setEquipOpen(false)} data-equip-close="1"
              className="w-full mt-2 py-2 bg-ink-800 hover:bg-ink-750 text-dim-200 rounded-pill text-xs border border-line">
              닫기
            </button>
          </div>
        </div>
      )}

      {/* 2.40: 화면 밝기·소리 — 기기마다 따로 기억한다 */}
      <DisplaySettingsModal open={dispOpen} onClose={() => setDispOpen(false)} />

      {/* M3.74: confirm() → ConfirmModal */}
      <ConfirmModal {...confirmState} />
    </header>
  );
}
