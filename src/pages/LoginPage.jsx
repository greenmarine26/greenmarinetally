// TallyOne 1.0 (판2 K1): 로그인 전용 전체 화면
//   구 InspectorModal(V9.45)의 자산 — 이름 선택·직책 표기·상태 배지·직접 입력·
//   비밀번호 게이트 3모드(setup/verify/owner)·잠금 판정 — 을 전부 흡수해 승격했다.
//   InspectorModal.jsx는 삭제됨 (중복 두 벌 금지 — 이 파일이 유일한 로그인 진입점).
//   앱 시작은 항상 이 화면(자동 로그인 없음). 로그인 성공 시 App이 역할별 해시로 보낸다.
import React, { useState, useEffect, useCallback, useSyncExternalStore } from 'react';
import WorkTimeline from '../components/WorkTimeline.jsx';   // 2.64: PC 로그인 하단 작업 타임라인(검수사 확정 자리)
import { UserPlus, LogIn, ChevronLeft } from 'lucide-react';
//  2.29-02: 로그인 화면 로고 — 검수사 «지금도 구버전 띄우셨네요».
//    2.29 는 헤더만 바꿔서, **앱을 열면 제일 먼저 보는 이 화면**이 옛 닻 그대로였다.
import logoUrl from '../assets/logo-tallyone.png';
import { equipHolderOf, blockingHolderOf, crewPoolNamesOf, isShiftOver } from '../equipHold.js';   // 5.16: 공동 담당끼리는 막지 않는다
import ShiftPick from '../components/ShiftPick.jsx';   // 4.79: 주간조/야간조 고르기
import { shiftRequiredFor, resolveShift, isShiftExempt } from '../workChoice.js';
import { shiftLabel, shiftWindowText, nowShift, serverNow } from '../workShift.js';   // 5.73 serverNow   // 4.72: 로그아웃 안 한 사람이 쥔 호기는 못 고르게
import { getStaffRole, isChief, STAFF_NAMES, displayRole, isHiddenStaff, isStaffOff, isExecOnly, staffRolesReady } from '../staffList.js';   // 1.71: 직책 표시 단일 소스
import { inspectorStatus, WORKING_WINDOW_MS } from '../inspectorStatus.js';   // 2.4x: 인원 0 경고 - 판정은 이 상수 한 벌(새로 안 만든다)
import { rememberMe, getMeToday } from '../meToday.js';   // 2.22: 오늘 로그인한 본인은 목록에 남는다
import { NO_PORTMIS } from '../portMisCore.js';
import { isScreenOn, subscribeScreens } from '../screenPick.js';   // 5.73 «돌아오기와 찾기»
import { readLastPlace, readBayLast, resumeVerdict, seenText, setPlaceWho } from '../lastPlace.js';
import { choiceForResume } from '../resumeChoice.js';
import { useMinuteNow } from '../minuteClock.js';
import { spotText } from '../find2/findCore.js';
import { shownInfo } from '../portMisMatch.js';   // 5.69: 선석을 보여도 되는가(판정 한 벌)
import { dayDiff, dayLabel, voyagePlanMs, voyagePlanEndMs, planIsLive, planEndCompare, planDelayedLive, isWorkingNow, isoFeet, isFullReefer, isEmptyReefer, emptySplitLabel, sideCancelled, voyagePierOf, equipNumbersForPier, crewHeadOf, APP_VERSION, koJosa } from '../utils.js';   // 4.16: 머리 판 이름(크게)   // 3.50: 작업 선박 선택 — 부두별 호기
import { isFreeRoamer, readWorkChoice, isAdminUser, reshiftChoice, adminWorkOf } from '../workChoice.js';   // 3.50: 로그인 뒤 «작업자 / 조회만» 선택   // 2.67: 끝 시각 — 타임라인 작업 구간   // 2.10: PC 좌측 현황판 · 2.4x: 수량 배지(20FT·리퍼)
import {
  MAX_TRUSTED_DEVICES,
  getAdminDeviceId, hashPassword, makeSalt, deviceLabel,
  getAdminNames, isTrustedDeviceFor, isOwnerName, OWNER_NAME,
  verifyPasswordFor, needsPasswordSetup, hasSessionPassFor, setSessionPassFor,
  isLockedName, isGeneralLockName, isNameOnlyOnSharedPc, lockEntry, lockPath, ownerCanUnlock,
  hasRecoveryCode, verifyRecoveryCode,   // 2.53: 복구 코드 — 소유자가 잠겼을 때의 유일한 길
  recoveryMadeAtText,                   // 2.77: 복구 코드를 언제 만든 것인지 알려 준다
} from '../adminGuard.js';
import { fbGetAdminGuard, fbUpdateAdminGuard, fbFetchVoyageBoxCounts, fbPoolTakeCrane } from '../firebase.js';   // 4.08-01: 선택 화면 «N대» — 본문 없이 키만 센다
import { guardLastWhy } from '../guardApi.js';   // 5.57-b(B5): 창구가 거절한 까닭(«구글 로그인이 필요합니다» 등)을 실패 글에
import { useBackHandler } from '../backHandler.js';
import { isSharedPc, sharedPcName, onSharedPc } from '../sharedPc.js';   // 5.58-02: 회사 공용 PC
import { shortVer } from '../verShort.js';

//  초록 단추로 무엇이 되어 열리는지 — 누르기 전에 보인다.
const roleText = (c) => (!c ? '' : c.mode === 'view' ? '조회만' : c.mode === 'admin' ? '관리자' : c.equip ? `작업자 · ${c.equip}` : '작업자');

//  ★ 4.16 — 제목 줄 판 이름 «TallyOne 4.16»(이름은 제목색 · 번호는 강조색, 글자 전체 = 줄인 APP_VERSION). 로그인 화면 두 머리(PC·폰)가 같이 쓴다.
function AppVerTitle() {
  const shown = shortVer(APP_VERSION);
  const m = shown.match(/^(.*?)\s*([0-9][0-9.\-]*)$/);
  if (!m) return <>{shown}</>;
  return <>{m[1]} <span className="text-act-soft">{m[2]}</span></>;
}

export default function LoginPage({ current = '', inspectors, extraStaff = {}, deletedStaff = {}, notice = '', onSelect, onCancel = null, voyages = {}, voyagesLoaded = true, portMisData = NO_PORTMIS, pilotForecast = {}, choiceFor = '', onCancelChoice = null, onSharedRepick = null }) {   // 3.50 choiceFor — 이미 로그인한 사람이 «선박 변경» 으로 왔다: 이름 단계를 건너뛰고 선택 단계만   // 2.64: pilotForecast — 타임라인 도선 마커
  const [newName, setNewName] = useState('');
  // TallyOne 1.0: 목록에서 이름을 고르면 선택만 되고, 하단 [로그인] 버튼으로 확정한다.
  const [selected, setSelected] = useState('');
  // ── V9.05→V9.45 계승: 잠금 대상(관리자 + 수석검수·부수석) 비밀번호 게이트 ──
  const [guard, setGuard] = useState(null);          // admin_guard 노드 (null = 미설정/로딩전)
  const [guardLoaded, setGuardLoaded] = useState(false);
  const [gateMode, setGateMode] = useState(null);    // null | 'verify' | 'setup' | 'owner' | 'recovery'(2.53)
  const [gateName, setGateName] = useState('');      // 지금 인증 중인 이름
  const [pw1, setPw1] = useState('');
  const [pw2, setPw2] = useState('');
  const [regDevice, setRegDevice] = useState(false);
  const [gateBusy, setGateBusy] = useState(false);
  const shared = useSyncExternalStore(onSharedPc, isSharedPc);   // 5.58-02: 공용 PC — 비밀번호를 매번 묻고 신뢰 기기를 쓰지도 등록하지도 않는다
  const pcName = useSyncExternalStore(onSharedPc, sharedPcName);

  useEffect(() => {
    let alive = true;
    // V9.45 계승: 조회가 어떤 이유로 실패해도 guardLoaded는 반드시 세운다.
    //   안 세우면 로딩 검사(handlePick 첫 줄)에 걸려 아무도 로그인하지 못한다.
    fbGetAdminGuard()
      .then(g => { if (alive) setGuard(g); })
      .catch(e => { console.error('[guard] 조회 실패', e); })
      .finally(() => { if (alive) setGuardLoaded(true); });
    return () => { alive = false; };
  }, []);

  // V9.45 계승: 저장 직후 guard를 다시 읽는다. 안 읽으면 같은 화면에서 옛 값으로 판정한다.
  const refreshGuard = async () => {
    try { const g = await fbGetAdminGuard(); setGuard(g); } catch (e) { console.error('[guard] 재조회 실패', e); }
  };

  // TallyOne 1.0 (K3): 안드로이드 뒤로가기 = 비밀번호 게이트 닫기
  const closeGate = useCallback(() => {
    setGateMode(null); setPw1(''); setPw2(''); setRegDevice(false);
  }, []);
  useBackHandler(closeGate, !!gateMode);

  // 이름 확정 진입점 — 잠금 대상(관리자 + 수석검수·부수석)만 비밀번호 게이트를 거친다.
  // 2.22: 로그인이 확정되는 지점이 여섯 곳이다(일반·세션통과·신뢰기기·설정·검증·소유자).
  //   전부 이 한 줄을 거치게 해 «오늘의 본인»을 기억한다 — 한 곳이라도 빠지면
  //   그 경로로 들어온 사람만 다음에 또 이름을 쳐야 한다.
  //  ★ 3.50 «작업자 / 조회만» 선택 단계 — 검수사 2026-09-15 «로그인후 작업선박 선택후 앱 작동» · «로그인후 작업 선박을 선택 안하면 진입이 안된다는 문구를».
  //    이름이 확정된 뒤(비밀번호 게이트 통과 뒤) 이 단계가 선다. 오늘 이 기기에서 같은 이름이 이미 골랐으면(readWorkChoice) 건너뛴다 — 30분 자동 로그아웃 뒤 재로그인마다 다시 묻지 않는다.
  //    자유 열람(수석·부수석·테스터·소유자)은 «조회만 / 작업자» 부터, 일반 검수원은 곧장 선박(+호기) 목록.
  const [choiceName, setChoiceName] = useState(() => choiceFor || '');   // [변경] 으로 왔으면 첫 그림부터 선택 화면(이름 목록이 한 프레임 비치지 않게)
  const [choiceStage, setChoiceStage] = useState(() => (choiceFor && isFreeRoamer(choiceFor) ? 'role' : 'vessel'));   // 'role'(조회만/작업자) | 'vessel'(선박·호기)
  const [choiceVoyage, setChoiceVoyage] = useState('');
  const [choiceEquip, setChoiceEquip] = useState('');
  const [choiceShift, setChoiceShift] = useState('');   // 4.79: 'day' | 'night' — 선박을 고르면 묻는다(예외 인원·연태 OBWH·일조 RZOR 는 안 묻는다)
  const [roleDecided, setRoleDecided] = useState(false);   // 3.50-01: 자유 열람이 [작업자]를 눌러 선박 단계로 온 것(직책이 늦게 와도 역할 단계로 되돌리지 않는다)
  const openChoice = useCallback((name) => { setChoiceName(name); setChoiceStage(isFreeRoamer(name) ? 'role' : 'vessel'); setChoiceVoyage(''); setChoiceEquip(''); setChoiceShift(''); setRoleDecided(false); }, []);
  useEffect(() => { if (choiceFor) openChoice(choiceFor); }, [choiceFor, openChoice]);
  //  ★ 3.50-01 (라이브 실측 2026-09-15 18:1x — 업데이트 뒤 «클로드»(서버 직책 테스터)가 역할 단계 없이 선박 단계로 떨어졌다) —
  //    테스터·서버에서 준 직책은 staffList 구독(setServerRoles)이 온 뒤에야 isFreeRoamer 가 참이다. 업데이트 재개·첫 진입은 그보다 먼저 그리므로
  //    직책(extraStaff)이 도착했을 때 아직 아무것도 안 고른 자유 열람이면 역할 단계로 올린다. [작업자]를 눌렀거나 선박을 골랐으면 그대로 둔다.
  useEffect(() => {
    if (choiceName && choiceStage === 'vessel' && !roleDecided && !choiceVoyage && isFreeRoamer(choiceName)) setChoiceStage('role');
  }, [extraStaff, choiceName, choiceStage, roleDecided, choiceVoyage]);
  //  선택 화면을 띄운 채 30분 자동 로그아웃이 되면(current '' · choiceFor '') 이름 단계로 돌아간다 — 안 그러면 로그아웃 안내 없이 그 자리에서 «작업 시작» 이 재로그인이 된다(3.50 감사 지적).
  useEffect(() => { if (!current && !choiceFor) setChoiceName(''); }, [current, choiceFor]);
  //  ★ 4.08-01 — 선택 화면 «N대»(그 배의 EDI 컨 수). 일반 검수원은 항차 본문을 안 받으므로(전부 info 만) 컨 수를 REST shallow 로 따로 센다.
  //    본문이 하나라도 들어 있으면(수석·부수석·테스터·PC 전체 구독) 아래 board 가 종전처럼 직접 센다 — 이 값은 쓰지 않는다.
  //    ⚠ 훅이므로 아래 조기 반환(`if (choiceName)`)보다 위에 둔다.
  const [lightBoxes, setLightBoxes] = useState({});
  const voyKeyStr = JSON.stringify(Object.keys(voyages || {}).sort());   // 키 목록 문자열 — 안에 어떤 글자가 들어 있어도 되돌려 읽는다
  const lightOnly = Object.keys(voyages || {}).length > 0 && Object.values(voyages || {}).every((v) => v && !v.discharge && !v.loading);   // 전부 info 만 = 본문을 안 받는 범위
  //  선박 정보(info)는 한 척씩 도착하므로 «첫 한 벌이 다 온 뒤»(voyagesLoaded)에만 센다 — 도착 때마다 키 목록이 바뀌어 효과가 되풀이돼 받기가 늘던 것을 막는다(감사 4.08-01).
  //  늦게 올라온 새 항차는 키 목록이 바뀌어 다시 돌지만 센 항차는 firebase.js 가 기억해 새 항차만 받는다.
  useEffect(() => {
    if (!choiceName || choiceStage !== 'vessel' || !lightOnly || !voyagesLoaded) return undefined;
    let alive = true;
    fbFetchVoyageBoxCounts(JSON.parse(voyKeyStr)).then((c) => { if (alive) setLightBoxes(c || {}); }).catch((e) => console.warn('[4.08-01] 선택 화면 컨 수 실패', e));
    return () => { alive = false; };
  }, [choiceName, choiceStage, lightOnly, voyagesLoaded, voyKeyStr]);
  //  5.73 «돌아오기와 찾기» — 이 폰의 마지막 자리. 켠 폰에서만 읽는다(끄면 아래가 전부 없던 때와 같다). 판정은 lastPlace.resumeVerdict 한 벌.
  const findOn = useSyncExternalStore(subscribeScreens, () => isScreenOn('find'), () => false);
  const place = findOn && !shared ? readLastPlace() : null;
  useMinuteNow();   // 17:30 이 지나면 조가 바뀐다 — 1분마다 다시 판정한다
  const wantRef = React.useRef('');   // 'go'(하던 자리로) | 'change'(배나 호기 바꾸기) | 'admin'(이름 줄과 같이 관리자) | 'view' | 'work'(초록 단추 밑 고르기) — 비밀번호 창을 지나는 동안 남아 있는다
  const openingRef = React.useRef(false);   // 두 번 누름 막기(상태는 한 박자 늦다)
  const [opening, setOpening] = useState(false);
  const [openStuck, setOpenStuck] = useState(false);
  const frozenRef = React.useRef(null);   // 여는 동안은 마지막 판정을 얼린다(구독 범위가 바뀌어 목록이 잠깐 빈다)
  useEffect(() => {
    if (!opening) return undefined;
    const t = setTimeout(() => { openingRef.current = false; setOpening(false); setOpenStuck(true); }, 10000);
    return () => clearTimeout(t);
  }, [opening]);
  const [sharedSpot, setSharedSpot] = useState(null);   // 공용 PC — 비밀번호가 맞은 사람의 마지막 자리(고르기 화면 맨 위 단추)
  const judgeRef = React.useRef(null);
  judgeRef.current = (at, pwOk = false) => {
    const seat = at || place;   // at — 공용 PC 에서 비밀번호를 거친 뒤 읽은 자리
    if (!seat) return { kind: 'none', why: 'empty' };
    const n = seat.name;
    return resumeVerdict(seat, {
      on: findOn, shared: isSharedPc(), pwOk, now: serverNow(),
      blocked: (isStaffOff(n) && !isOwnerName(n)) || (!!deletedStaff[n] && !isOwnerName(n)),
      rolesReady: staffRolesReady(), voyagesLoaded, inspectorsLoaded: Object.keys(inspectors || {}).length > 0,
      hasVoyage: (k) => !!(voyages && voyages[k]),
      execOnly: isExecOnly(n) && !isAdminUser(n), exempt: isShiftExempt(n), reg: !!regWorkAt(seat),   // reg — 이 조의 호기 등록으로 일하는 관리자
      choice: choiceForResume(seat),
      holderOf: (vk, eq, sh) => blockingHolderOf(inspectors, ((voyages || {})[vk] || {}).info, vk, eq, n, serverNow(), sh),   // 공동 담당끼리는 막지 않는다
    });
  };
  //  호기를 등록해 «작업자이면서 관리자» 로 일하던 배 — 자리에 적힌 그때의 손 로그인 때로 같은 판정(adminWorkOf)을 한다.
  const regWorkAt = (p) => {
    const w = p && p.hand && p.choice && p.choice.mode === 'admin' ? adminWorkOf(p.name, voyages, serverNow(), p.hand) : null;
    return w && w.voyageKey === p.voyageKey ? w : null;
  };
  const commitSelect = (name, opts) => {
    rememberMe(name);
    const prev = readWorkChoice(name);
    const want = wantRef.current; wantRef.current = '';
    //  공용 PC — 본인 비밀번호를 확인한 때에만 읽는 문을 연다. 저절로 열지 않고 고르기 화면 맨 위에 단추를 둔다.
    setSharedSpot(null);
    setPlaceWho(isSharedPc() && opts && opts.pwOk ? name : '');
    if (findOn && isSharedPc() && opts && opts.pwOk && !(isExecOnly(name) && !isAdminUser(name))) {
      const p = readLastPlace();
      const v = p && p.name === name ? judgeRef.current(p, true) : null;
      if (v && ['go', 'held', 'view', 'shift'].includes(v.kind)) {
        setSharedSpot({ name, place: p }); openChoice(name);
        if (v.kind === 'shift') setChoiceVoyage(v.voyageKey);
        return;
      }
    }
    if (want === 'view') { onSelect(name, { mode: 'view' }); return; }
    if (want === 'work' && !(isExecOnly(name) && !isAdminUser(name))) { openChoice(name); setRoleDecided(true); setChoiceStage('vessel'); return; }
    if (findOn && !isSharedPc() && place && place.name === name) {
      if (want === 'change' && !(isExecOnly(name) && !isAdminUser(name))) { openChoice(name); return; }
      const v = judgeRef.current();   // 누른 때의 값으로 다시 판정(비밀번호 확인은 몇 초 걸린다)
      if (v.kind === 'shift') { openChoice(name); setChoiceVoyage(v.voyageKey); return; }   // 조가 바뀌었다 — 조부터 묻는다
      if (want === 'go' && (v.kind === 'go' || v.kind === 'held' || v.kind === 'view')) {
        if (openingRef.current) return;
        openingRef.current = true; frozenRef.current = v; setOpening(true); setOpenStuck(false);
        onSelect(name, v.choice, { kept: true, resume: { voyageKey: place.voyageKey, mode: place.mode, screen: v.kind === 'go' ? place.screen : 'list', kind: v.kind, equip: v.equip || '', heldBy: v.holder || '', hand: regWorkAt(place) ? place.hand : 0 } });   // hand — 새 로그인이 아니라 그때를 잇는다
        return;
      }
    }
    //  5.54 임원진은 고르지 않고 늘 «조회만» — 어제 작업자로 골라 둔 기억이 있어도 조회만으로 들어간다.
    if (isExecOnly(name) && !isAdminUser(name)) { onSelect(name, { mode: 'view' }); return; }
    //  4.30-03: 검수사·클로드는 선택 없이 곧바로 관리자. 오늘 작업자로 고른 기억이 있어도 이름 줄 로그인은 관리자다 — 작업자는 그때 새로 고른다.
    if (isAdminUser(name)) { onSelect(name, { mode: 'admin' }); return; }
    if (prev) { onSelect(name, reshiftChoice(prev), { kept: true }); return; }
    openChoice(name);
  };

  //  5.58-02 — 공용 PC 에서 이름을 고름. 로그인 화면을 오래 켜 두는 컴퓨터라 비밀번호가 있는지를 고를 때 다시 읽는다(그새 정한 사람이 이름만으로 열리지 않게). 못 읽으면 열지 않는다.
  const pickOnSharedPc = async (name) => {
    if (gateBusy) return;
    setGateBusy(true);
    let g = null;
    try { g = await fbGetAdminGuard(); } catch (e) { console.error('[guard] 조회 실패', e); } finally { setGateBusy(false); }
    if (!g) { alert('비밀번호 정보를 읽지 못했습니다 — 네트워크를 확인하고 다시 해 주세요.'); return; }
    setGuard(g);
    //  창구에 비밀번호가 있으면 명단과 상관없이 묻는다. 없으면 일반 검수원만 이름으로, 그 밖은 정하게 한다 — 직책은 명단을 받아야 알므로 그 전에는 열지 않는다.
    const hasPw = !!lockEntry(g, name)?.pwHash;
    if (!hasPw && !staffRolesReady()) { alert('직원 명단을 아직 받지 못했습니다 — 잠시 뒤 다시 해 주세요.'); return; }
    if (!hasPw && isNameOnlyOnSharedPc(g, name)) { commitSelect(name); return; }
    setGateName(name);
    setGateMode(hasPw ? 'verify' : 'setup');
  };

  //  5.73: 초록 단추(go)·[배나 호기 바꾸기](change)는 뜻을 먼저 적어 두고 같은 handlePick 으로 들어간다. 이름 줄은 뜻이 비어 있다.
  const nextWantRef = React.useRef('');
  const pickBack = (name, want) => { nextWantRef.current = want; handlePick(name); };
  const handlePick = (name) => {
    const want = nextWantRef.current; nextWantRef.current = '';
    // V9.45 계승: 로딩 검사를 맨 앞으로 — guard가 null인 사이에 잠금 대상을 고르면
    //   "미설정"으로 읽혀 남의 비밀번호 설정 화면이 뜨는 사고를 막는다.
    if (!guardLoaded) { alert('이름 보호 정보를 불러오는 중 — 잠시 후 다시 시도하세요.'); return; }
    wantRef.current = want;   // 5.73
    if (isSharedPc() && onSharedRepick) onSharedRepick();   // 5.58-02: 이름을 새로 고르는 순간 앞 사람은 나간다
    //  3.76: 접근 오프 — 비밀번호 창 앞에서 막는다(오프인 사람이 남의 잠금 화면을 보지 않게). 소유자는 막지 않는다.
    if (isStaffOff(name) && !isOwnerName(name)) { onSelect(name); return; }   // App 이 로그인 대신 자물쇠 화면을 띄운다
    if (isSharedPc()) { pickOnSharedPc(name); return; }              // 5.58-02: 공용 PC 는 아래 무비번 길(세션 통과·신뢰 기기·검수사 기기)을 타지 않는다
    if (!isLockedName(guard, name)) { commitSelect(name); return; }  // 일반 검수원은 그대로
    if (hasSessionPassFor(name)) { commitSelect(name); return; }     // 이 탭에서 이미 비번 통과
    //  4.43: 검수사(소유자) 신뢰 기기에서는 다른 사람 이름이 비밀번호 없이 열린다 — 검수사 2026-10-22 «저는 비번 없이 사용자들 것으로 접속할수 있게 해주세여».
    //    그 사람의 비밀번호는 건드리지 않는다(설정을 강요하지도, 신뢰 기기로 등록하지도 않는다).
    //    일반 검수원에게만 — 수석검수·부수석·관리자는 종전대로(검수사 «수석검수사는 대상이 아니고 일반 검수사들만 대상입니다»).
    if (isGeneralLockName(guard, name) && isTrustedDeviceFor(guard, OWNER_NAME)) { commitSelect(name); return; }
    setGateName(name);
    // 비번 미설정 = 아직 한 번도 안 정한 사람 → 본인이 직접 정한다
    if (needsPasswordSetup(guard, name)) { setGateMode('setup'); return; }
    if (isTrustedDeviceFor(guard, name)) { commitSelect(name); return; }   // 신뢰 기기
    setGateMode('verify');                                             // 그 외 기기 → 비밀번호
  };

  // 최초 설정: 비밀번호 등록 + 이 기기를 신뢰 기기 1호로
  const handleSetup = async () => {
    if (gateBusy) return;
    if (!pw1 || pw1.length < 4) { alert('비밀번호는 4자 이상으로 하세요.'); return; }
    if (pw1 !== pw2) { alert('비밀번호가 서로 다릅니다.'); return; }
    setGateBusy(true);
    try {
      const salt = makeSalt();
      const pwHash = await hashPassword(pw1, salt);
      const devId = getAdminDeviceId();
      // V9.45 계승: 관리자는 admins/, 수석검수·부수석은 locks/ — 노드를 나누지 않으면
      //   수석 비번을 저장하는 순간 admins에 키가 생겨 관리자 권한이 딸려 붙는다.
      const base = lockPath(guard, gateName);
      const ok = await fbUpdateAdminGuard({
        [`${base}/pwHash`]: pwHash,
        [`${base}/salt`]: salt,
        ...(isSharedPc() ? {} : { [`${base}/devices/${devId}`]: { label: `${deviceLabel()} (1호)`, addedAt: Date.now() } }),   // 5.58-02: 공용 PC 는 신뢰 기기로 등록하지 않는다
      });
      if (!ok) { alert('저장 실패 — 네트워크를 확인하세요.'); return; }
      setSessionPassFor(gateName);
      setGateMode(null); setPw1(''); setPw2('');
      alert(isSharedPc() ? `✅ ${gateName} 비밀번호 설정 완료 — 공용 PC 라 이 컴퓨터에서는 매번 비밀번호를 묻습니다.\n\n잊었을 때는 ${OWNER_NAME}에게 초기화를 요청하세요.`
        : `✅ ${gateName} 비밀번호 설정 완료 — 이 기기가 신뢰 기기 1호로 등록됐습니다.\n다른 기기에서는 비밀번호를 넣고 "기기 등록"을 체크하면 신뢰 기기(최대 ${MAX_TRUSTED_DEVICES}대)가 됩니다.\n\n잊었을 때는 ${OWNER_NAME}에게 초기화를 요청하세요.`);
      await refreshGuard();
      commitSelect(gateName);
    } finally {
      setGateBusy(false);
    }
  };

  // 비신뢰 기기: 비밀번호 검증 (+선택 시 신뢰 기기 등록)
  const handleVerify = async () => {
    if (gateBusy) return;
    setGateBusy(true);
    try {
      const pass = await verifyPasswordFor(guard, gateName, pw1);
      if (!pass) { alert('비밀번호가 틀립니다.'); setPw1(''); return; }
      setSessionPassFor(gateName);
      const devCount = Object.keys(lockEntry(guard, gateName)?.devices || {}).length;
      if (regDevice && !isSharedPc() && devCount < MAX_TRUSTED_DEVICES) {
        const devId = getAdminDeviceId();
        await fbUpdateAdminGuard({ [`${lockPath(guard, gateName)}/devices/${devId}`]: { label: `${deviceLabel()} (${devCount + 1}호)`, addedAt: Date.now() } });
        await refreshGuard();
      }
      setGateMode(null); setPw1(''); setRegDevice(false);
      commitSelect(gateName, { pwOk: true });
    } finally {
      setGateBusy(false);
    }
  };

  // V9.45 계승: 소유자 마스터 해제 — 본인이 비번을 잊었을 때 소유자가 열어준다.
  const handleOwnerUnlock = async () => {
    if (gateBusy) return;
    setGateBusy(true);
    try {
      const pass = await verifyPasswordFor(guard, OWNER_NAME, pw1);
      if (!pass) { alert(`${OWNER_NAME} 비밀번호가 틀립니다.`); setPw1(''); return; }
      const hadPw = !!lockEntry(guard, gateName)?.pwHash;
      if (hadPw && confirm(`${gateName} 의 비밀번호와 신뢰 기기를 초기화할까요?\n\n초기화하면 다음에 ${gateName} 님이 이름을 고를 때 본인이 새 비밀번호를 정합니다.\n[취소] 를 누르면 이번만 열고 기존 비밀번호는 그대로 둡니다.`)) {
        const base = lockPath(guard, gateName);
        const ok = await fbUpdateAdminGuard({ [`${base}/pwHash`]: null, [`${base}/salt`]: null, [`${base}/devices`]: null });
        if (!ok) { alert(`초기화 저장 실패 — ${guardLastWhy() || '네트워크를 확인하세요.'} 이번 접속만 열립니다.`); }
        else { await refreshGuard(); alert(`✅ ${gateName} 비밀번호 초기화 완료`); }
      }
      setSessionPassFor(gateName);
      setGateMode(null); setPw1(''); setPw2('');
      commitSelect(gateName);
    } finally {
      setGateBusy(false);
    }
  };

  // ── ★ 2.53 복구 코드로 열기 ───────────────────────────────────────────────
  //  왜 있는가 — 바로 위 `handleOwnerUnlock` 은 **소유자를 열어 주지 못한다**(adminGuard.ownerCanUnlock 이
  //  첫 줄에서 소유자를 제외한다). 수석·임원이 잠기면 소유자가 열어 주는데, 소유자가 잠기면 아무도 못 연다.
  //  검수사 2026-08-26 — *«수석 임원 그리고 저 비밀번호 분실시 접속할 방법이 없어요»*.
  //  ⚠ 이건 뒷문이 아니다 — 검수사가 **미리 만들어 자기가 보관한** 코드이고, 그것을 아는 사람만 쓸 수 있다.
  //  ⚠ 통과하면 비밀번호를 **바로 새로 정하게** 한다(setup 모드). 열어만 주고 끝내면 다음에 또 잠긴다.
  const handleRecovery = async () => {
    if (gateBusy) return;
    setGateBusy(true);
    try {
      const r = await verifyRecoveryCode(guard, gateName, pw1);
      if (!r.ok) { alert(r.why); setPw1(''); return; }
      //  ⛔ 코드를 먼저 소멸시킨다. 비밀번호를 새로 정하다가 창을 닫아도 그 코드는 이미 쓴 것이다
      //    — 한 번 쓴 코드가 남아 있으면 «한 번만»이 무너진다.
      const ok = await fbUpdateAdminGuard({ [`recovery/${gateName}/usedAt`]: Date.now() });
      if (!ok) { alert('저장 실패 — 네트워크를 확인하고 다시 해 주세요.'); return; }
      await refreshGuard();
      setPw1(''); setPw2('');
      setGateMode('setup');      // 이어서 새 비밀번호를 정한다
      alert('✅ 복구 코드 확인. 이어서 새 비밀번호를 정하십시오.\n\n⚠ 이 코드는 방금 소멸했습니다 — 나중에 👑 관리앱 → «기타» → [비밀번호]에서 새로 만들어 두십시오.');
    } finally {
      setGateBusy(false);
    }
  };

  // TallyOne 1.73: 개발·시험 계정은 로그인 목록에서 숨긴다(보는 사람을 알 수 없는 화면).
  //   「목록에 없으면 이름 직접 입력」으로는 그대로 들어간다 — 화이트리스트는 안 건드린다.
  const list = Object.values(inspectors || {})
    .filter(i => i && i.name && !isHiddenStaff(i.name))
    .sort((a, b) => (b.lastActive || 0) - (a.lastActive || 0));

  // ── 2.12-01 (검수사 확정 2026-08-23): *«**로그인한 작업자만** 보이게 하고 나머지는 분리해서
  //   선택해서 볼수 있게 하는게 폰엔 한페이지로 남을것 같습니다.»* → *«**로그인한 사람과 로그인 안된 사람**입니다.»*
  //   판정은 `inspectorStatus` 한 벌을 그대로 쓴다 — 그것이 이미 «로그아웃 없이 앱을 닫아
  //   loggedIn=true 가 영구 잔존하는 허상»을 30분 신선도로 걸러 준다(1.3-01).
  //   실측 2026-08-23 — loggedIn 플래그는 9명이 true 지만 신선도까지 보면 **로그인 1명**이다.
  const [showAll, setShowAll] = useState(false);
  const [, setClock] = useState(0);   // 30초마다 다시 그림 — 시각만 지나도 근무 끝난 사람의 «작업중» 이 내려간다
  React.useEffect(() => { const t = setInterval(() => setClock((x) => x + 1), 30000); return () => clearInterval(t); }, []);
  // ── 2.22 (검수사 확정 2026-08-23): *«한번 로그인하면 그날 하루는 **본인것은 지워지지 않게**
  //   매번 이름을 넣지 않게. **로그인중인 사람과 본인은 보이게** 해야 한다고.»*
  //   2.12-01 은 «지금 로그인한 사람»만 남겼는데, 본인이 로그아웃하거나 30분 신선도가 지나면
  //   **본인 이름까지 사라져** 다시 들어올 때마다 이름을 쳐야 했다.
  //   ⇒ 목록 = 지금 로그인한 사람 **∪ 오늘 이 기기에서 로그인한 본인**(날이 바뀌면 저절로 빠진다).
  const meName = getMeToday();
  const loggedList = (() => {
    const arr = list.filter(i => !!inspectorStatus(i) || (meName && i.name === meName));
    // 명단(inspectors)에 아직 안 올라온 이름으로 들어왔던 경우에도 본인은 보여 준다.
    if (meName && !arr.some(i => i.name === meName)) arr.push({ name: meName });
    //  5.22-02: 검수사 신뢰 기기(검수사 PC·폰·사무실 업무용 PC)면 오늘 처음이어도 검수사 이름을 보여 준다(남의 기기에는 안 보인다 — 5.20 관리자 투명 그대로). 다른 검수원이 로그인해 «검수원 변경»으로 온 화면(current 가 검수사 아님)에도 넣지 않는다(감사 지적).
    let _ownDev = false; try { _ownDev = (!current || current === OWNER_NAME) && isTrustedDeviceFor(guard, OWNER_NAME); } catch (e) { console.warn('[5.22-02] 소유자 기기 판정 실패', e); }
    if (_ownDev && !arr.some(i => i.name === OWNER_NAME)) arr.push({ name: OWNER_NAME });
    const _top = meName || (_ownDev ? OWNER_NAME : '');
    // 본인을 맨 앞으로 — 매번 고르는 줄이다.
    return arr.sort((a, b) => (a.name === _top ? -1 : b.name === _top ? 1 : 0));
  })();
  //   ⚠ 로그인 0명이어도 **전체를 펴지 않는다** — 검수사 확정: *«로그인 안했던 사람은 저는 보이고
  //   본인이름은 **입력해야 나오니 입력칸이 보이면 맞습니다**.»* 즉 명단이 아니라 **입력칸**이 그 길이다.
  //   전체를 자동으로 펴면 다시 스크롤이 생겨 «폰 한 페이지»가 깨진다.
  const shownList = showAll ? list : loggedList;
  //  5.73 큰 초록 단추의 글 — 판정 kind 마다 한 줄씩. 여는 중에는 누른 때의 판정을 그대로 둔다.
  const back = !place ? null : (opening && frozenRef.current ? frozenRef.current : judgeRef.current());
  const showBack = !!back && !shared && (!current || opening) && !choiceName && ['go', 'held', 'view', 'wait'].includes(back.kind);
  const backAlive = showBack && back.kind !== 'wait';
  const backVsl = place ? String(place.vsl || String(place.voyageKey).split('_')[0]) : '';
  const backShip = place ? `${backVsl} ${place.mode === 'loading' ? '선적' : '양하'}` : '';
  const backSpot = showBack ? spotText(readBayLast(place.voyageKey, place.mode, place.name)) : '';
  const backText = !showBack ? '' : back.kind === 'view' ? `보던 배로 — ${backShip}`
    : back.kind !== 'held' && backSpot ? `하던 자리로 — ${backShip}, ${backSpot}` : `하던 배로 — ${backShip}`;
  const backSub = !showBack ? '' : back.kind === 'held' ? `${back.equip}를 ${koJosa(back.holder, '이')} 쥐었습니다. 배까지만 엽니다.`
    : back.kind === 'wait' ? '자료를 받는 중입니다.'
    : back.kind === 'view' ? (back.offShift ? '근무시간 밖이라 조회만으로 엽니다.' : '')
    : place.doneAt ? `마지막 확인 ${seenText(place.doneAt)}` : '';
  //  단추 둘째 줄에 역할과 호기 — 누르면 무엇으로 열리는지 누르기 전에 보인다.
  const backReg = showBack ? regWorkAt(place) : null;
  const backRole = !showBack ? '' : roleText(backReg ? { mode: 'work', equip: backReg.equip } : back.choice);
  //  초록 단추 밑에 바로 보이는 고르기 — 관리자 · 수석(부수석·테스터) · 임원진(조회만뿐) · 일반 검수원(지금 단추)
  const backWho = !showBack ? '' : isAdminUser(place.name) ? 'admin' : isExecOnly(place.name) ? 'exec' : isFreeRoamer(place.name) ? 'free' : 'plain';
  const backNote = !place || current || choiceName || !back ? ''
    : back.kind === 'shift' ? '조가 바뀌었습니다. 이름을 누르고 조를 고르세요.'
    : back.why === 'stored' ? `하던 배 ${String(place.voyageKey).replace('_', ' ')} 는 끝났습니다.` : '';
  //  초록 단추가 떠도 그 이름은 명단에 남긴다(자정을 넘기면 «오늘의 본인» 이 비어 명단에 없으므로 넣는다).
  const nameList = showBack && !shownList.some((i) => i.name === place.name) ? [{ ...((inspectors || {})[place.name] || {}), name: place.name }, ...shownList] : shownList;

  const hiddenCount = Math.max(0, list.length - nameList.length);   // 2.22: 본인이 명단 밖 이름이면 음수가 될 수 있다

  // M5.61 계승: 이름 정규화 — 공백/콤마/특수문자 제거 후 비교
  const normalizeName = (s) => String(s || '')
    .trim()
    .replace(/[,\s\.\-_\/\\]/g, '')
    .toLowerCase();

  // 화이트리스트 (코드 명단 + Firebase 동적 명단 - 퇴사자 제외, 소유자는 항상 허용)
  const extraNames = Object.values(extraStaff || {}).map(s => s.name).filter(Boolean);
  const allWhitelist = [...new Set([...STAFF_NAMES, ...extraNames].filter(n => !deletedStaff[n] || isOwnerName(n)).concat(OWNER_NAME))];
  const isAllowed = (name) => allWhitelist.some(n => normalizeName(n) === normalizeName(name));

  // 직접 입력 — 검증 통과 시 선택 상태로 (로그인 버튼으로 확정)
  const handleDirect = () => {
    const raw = newName.trim();
    if (!raw) return;
    if (!/^[가-힣a-zA-Z0-9]{2,10}$/.test(raw)) {
      alert('이름은 한글/영문 2~10자만 가능합니다.');
      return;
    }
    if (!isAllowed(raw)) {
      const hint = allWhitelist.filter(n => n.includes(raw.slice(0, 2)) || raw.includes(n.slice(0, 2)));
      const hintTxt = hint.length > 0 ? `\n\n비슷한 이름: ${hint.slice(0, 5).join(', ')}` : '';
      alert(`"${raw}" — 그린마린 직원 명단에 없습니다.\n정확한 이름으로 입력하세요.${hintTxt}\n\n새 직원 등록은 관리자(${getAdminNames(guard).join(', ')})에게 요청하세요.`);
      return;
    }
    const norm = normalizeName(raw);
    const exactName = allWhitelist.find(n => normalizeName(n) === norm);
    setSelected(exactName);
    setNewName('');
  };

  const handleLogin = () => { if (selected) handlePick(selected); };

  const working = list.filter(i => inspectorStatus(i) === 'working');
  const online = list.filter(i => inspectorStatus(i) === 'online');
  // 직접 입력으로 고른 이름이 목록에 없는 경우 표시용
  const selectedInList = list.some(i => i.name === selected);

  // -- 2.4x (검수사 확정): 배별 "지금 활동 중인 검수원" 수. 판정은 inspectorStatus.js 의
  //   WORKING_WINDOW_MS 한 벌 그대로 쓴다(새로 만들지 않는다). i.lastVoyage(fbSetInspectorActivity 가
  //   심는 필드)가 board.ships[].key 와 같은 항차 키다. 명시 로그아웃(loggedIn===false)은 최근
  //   활동이어도 카운트하지 않는다 -- inspectorStatus 판정 기준과 동일하게 맞춘다.
  const activeByShip = (() => {
    const now = Date.now();
    const out = {};
    for (const i of list) {
      if (!i || !i.lastVoyage || !i.lastActive) continue;
      if (i.loggedIn === false) continue;
      if (now - i.lastActive >= WORKING_WINDOW_MS) continue;
      if (isShiftOver(i, now)) continue;
      out[i.lastVoyage] = (out[i.lastVoyage] || 0) + 1;
    }
    return out;
  })();

  // -- 2.10 (검수사 확정 2026-08-23, 시안 승인 "컴화면 마음에 듭니다") -- PC 좌측 현황판 --
  //   ⚠ 추가 조회 0. App.jsx:112 이 **로그인 전에도** voyages 를 구독하고 있어 그 값을 그대로 쓴다.
  //   ⚠ 폰은 종전 화면 그대로다("컴용 로그인 화면") -- lg 이상에서만 2단이 된다.
  const board = React.useMemo(() => {
    const vs = Object.entries(voyages || {}).map(([key, v]) => ({ key, ...v }));
    const now = Date.now();   // 4.51: 시작은 지났어도 끝이 안 지난 배를 가르는 한 시각
    let boxes = 0;
    // -- 2.4x (검수사 확정): KPI「검수 대상 컨테이너」터미널별 분해 -- info.pier 로 가른다.
    //   PCTC→평택컨테이너터미널 · PNCT→동방아이포트 · 그 외(빈 배 있음, 실측 OBWH·RZOR)→미상.
    const byPier = { PCTC: 0, PNCT: 0, unknown: 0 };
    const ships = [];
    for (const v of vs) {
      const d = v?.discharge?.ediContainers, l = v?.loading?.ediContainers;
      const vBoxes = (d ? Object.keys(d).length : 0) + (l ? Object.keys(l).length : 0);
      boxes += vBoxes;
      const pier = v?.info?.pier || '';
      if (pier === 'PCTC') byPier.PCTC += vBoxes;
      else if (pier === 'PNCT') byPier.PNCT += vBoxes;
      else byPier.unknown += vBoxes;
      const ms = voyagePlanMs(v);
      const msEnd = voyagePlanEndMs(v);   // 2.67: 배정 «13:00 ~ 23:00» 의 끝 — 타임라인이 구간으로 그린다
      const n = dayDiff(ms);
      //  2.40-02: 판정을 utils.isWorkingNow 한 벌로 옮겼다.
      //    종전 "시작이 2시간 이내면 작업중"(2.34-10)은 **시작 전 2시간을 통째로 작업중**으로 만들었다 --
      //    13시 시작인 배가 12시 30분에 "작업중"으로 떠서 담당자가 준비도 못 한 채 볼 뻔했다.
      //  ★ 2.82-01: rank 3 = **모레**. 검수사 *«내일 아님 모레 작업이 있는 선박인데 …눌러야만 보여서»*
      //    ⚠ 3 은 화면 목록에만 넣는다. 타임라인은 48시간 창이라 **rank<3 만** 받는다(아래 ships).
      //  ★ 4.51 (검수사 2026-10-26 06:47 «틀린 배정 순서 왜 일까요? 같은 앱인데 틀린 배정 화면?» · 07:33 «지난 배가 아니고 작업배정이 뒤로 밀린것입니다»)
      //    시작 날짜가 어제 이전이어도 **계획 끝이 아직 안 지난 배**(작업 배정이 뒤로 밀렸거나 아직 시작 전인 배)는 «지난 배» 가 아니다 — 홈은 그 배를 맨 위 «작업 중·예정»
      //    줄에 두는데(utils.planIsLive) 이 현황판은 rank 9(=«지난 배»)로 떨어뜨려 두 화면이 달랐다. «오늘» 줄(rank 1)에 올린다 — 화면에는 «어제 08:00» 처럼 날짜가 같이 붙는다.
      //    ⚠ 이미 떠났거나 터미널 작업이 끝난 배(utils.voyageHasLeft)는 계획 끝이 미래여도 올리지 않는다(일찍 떠난 다일 배).
      //    ⚠ 끝 시각을 모르는 배(msEnd 0)는 «밀렸다» 고 단정하지 않는다 — 종전 날짜 판정 그대로. 오늘 시작해 계획 끝이 이미 지난 배도 종전대로 «오늘» 줄이다(홈도 «오늘» 묶음 맨 끝에 둔다).
      //    ⚠ 작업중(isWorkingNow)은 그대로 rank 0.
      const delayedLive = planDelayedLive(ms, msEnd, v, now);   // 4.55-01: 판정은 utils.planDelayedLive 한 벌(홈 펼침·날짜 묶음 공용) — 종전 인라인 식과 같다
      const rank = isWorkingNow(v) ? 0 : n === 0 ? 1 : n === 1 ? 2 : n === 2 ? 3 : delayedLive ? 1 : 9;
      //  ★ 2.82 (검수사 지시 2026-08-29) — *«오늘 작업이 없으면 차순으로 기본 6대를 보여 주세요.
      //    화면이 비어 보입니다»*. 종전엔 `rank < 9`(작업중·오늘·내일)만 담아서, 실측 2026-08-29
      //    활성 15항차 중 화면에 뜨는 것이 **단 2척**이었다(나머지는 D+2 이후라 통째로 버려졌다).
      //    ⇒ 먼 배도 담되 **rank 9 로 갈라 둔다.** 타임라인·«오늘 N척 작업중» 문구는 종전대로
      //      `ships`(rank<9)만 쓰고, 화면 목록만 모자랄 때 `upcoming` 으로 채운다(아래 boardShown).
      {
        // ① 2.4x (검수사 확정): 선박 카드 수량 배지 -- 추가 통신 0. 이미 받은 ediContainers 의
        //   iso·fe·rf 를 그대로 센다(판정은 전부 기존 utils 헬퍼 -- isoFeet·fe==='E'·isReeferContainer,
        //   새로 만들지 않는다).
        let c20 = 0, mty = 0, mtyRf = 0, rf = 0;   // 4.15-01: mtyRf — MTY 중 리퍼 엠티(배지 «MTY 43(일반 2 · 리퍼 엠티 41)»)
        //  2.66: 배정목록이 0이라고 말하는 쪽(전량 캔슬)은 배지에서 뺀다 — 실측 PCSZ 2626W:
        //    «20FT 46» 중 28대·«MTY 1»·«리퍼 1» 이 전부 캔슬된 선적분이었다(양하는 엠티·리퍼 0).
        const _cancL = sideCancelled(v?.info, 'loading');
        const _cancD = sideCancelled(v?.info, 'discharge');
        const allC = [...((d && !_cancD) ? Object.values(d) : []), ...((l && !_cancL) ? Object.values(l) : [])];
        for (const c of allC) {
          if (isoFeet(c?.iso) === 20) c20++;
          if (c?.fe === 'E') { mty++; if (isEmptyReefer(c)) mtyRf++; }   // 4.15-01: 엠티 구분(리퍼 엠티) — 리퍼 배지에는 안 더한다
          if (isFullReefer(c)) rf++;   // 4.15 (§7.8-⑪ Fable 판정 — §4-4 한 벌): 배지 «리퍼» 도 풀 리퍼만
        }
        const xray = Object.keys(v?.discharge?.xrayList || {}).length;   // XRAY는 양하 전용
        //  2.82-01: boxes — 그 배의 컨 수. 목록에 안 보이는 나머지의 «일감»을 아래 한 줄로 말한다.
        ships.push({ vsl: v?.info?.vsl || v.key, rank, ms, msEnd, over: msEnd > 0 && !planIsLive(ms, msEnd, now) ? 1 : 0, key: v.key, c20, mty, mtyRf, rf, xray, boxes: vBoxes });
      }
    }
    //  4.51: 홈 목록과 같은 순서 규칙 한 벌(utils.planIsLive · planEndCompare) — ① 같은 줄(rank)에서 계획 끝이 이미 지난 배(over)는 안 끝난 배들 뒤로(홈 «끝난 배» 등급),
    //    끝난 배끼리는 나중에 끝난 배가 위 ② 안 끝난 배는 시작 순, 같은 시작이면 먼저 끝나는 배가 위(1.77-01). 종전엔 시작 순뿐이라 방금 끝난 배가 «오늘» 줄 맨 위에 올라 있고
    //    같은 시작이면 키 가나다순이었다(홈과 갈림). 숨기지는 않는다 — 순서만이다.
    ships.sort((a, b) => a.rank - b.rank || a.over - b.over || (a.over ? b.msEnd - a.msEnd : 0) || (a.ms || 9e15) - (b.ms || 9e15) || planEndCompare(a.msEnd, b.msEnd));
    //  2.82: 종전 소비처(타임라인·작업중 척수)는 rank<9 만 본다 — 그 뜻을 바꾸지 않는다.
    //    `upcoming` 은 화면이 빌 때만 쓰는 «차순» 이다(작업일시 가까운 순, 위 정렬 그대로).
    //  2.82-01: ships(rank<3) = 작업중·당일·명일 — **타임라인 48시간 창과 «오늘 N척 작업중» 이 쓰는 것.**
    //    soon(rank 3) = 모레 — 화면 목록에는 **항상** 넣는다(검수사가 눌러야 보인다고 한 그 배들).
    //    upcoming(rank 9) = 그 밖 — 6대에 모자랄 때만 채운다.
    return { total: vs.length, boxes, byPier,
             ships: ships.filter(s => s.rank < 3),
             soon: ships.filter(s => s.rank === 3),
             upcoming: ships.filter(s => s.rank === 9) };
  }, [voyages]);
  //  5.69: 선석은 따로 — 신고 자료가 새로 와도 현황판(board)과 컨 수를 다시 세지 않고 선석만 다시 가린다(판정 portMisCore.shownBerthOf 한 벌).
  const berthByKey = React.useMemo(() => {
    const out = {};
    for (const [k, v] of Object.entries(voyages || {})) if (v && v.info && v.info.berth) out[(v && v.key) || k] = shownInfo(portMisData, v.info).berth || '';
    return out;
  }, [voyages, portMisData]);
  //  2.82: 화면에 실제로 그릴 목록 — 오늘·내일이 6대에 못 미치면 차순으로 채운다.
  //    ⚠ 6대 이상이면 종전 그대로(채우지 않는다). 타임라인에는 넘기지 않는다 — 48시간 창이라 안 들어간다.
  //  2.82-01: 화면 목록 = 작업중·당일·명일 + **모레**. 그래도 6대에 못 미치면 차순으로 채운다.
  //    ⛔ «지난 배»는 채움에서 뺀다 — 앞으로 올 배를 보려는 것이지 지나간 배를 보려는 게 아니다.
  const MIN_SHOWN = 6;
  const MAX_CELLS = 12;   // 4.52-01: 현황판이 그리는 칸 수 — 그리는 쪽(slice)과 «그 밖 대기» 로 세는 쪽(boardRest)이 같은 수를 쓴다
  const boardShown = React.useMemo(() => {
    const base = [...board.ships, ...board.soon];
    if (base.length >= MIN_SHOWN) return base;
    const now = Date.now();
    const future = board.upcoming.filter(s => !(s.ms != null && s.ms < now));
    return [...base, ...future].slice(0, MIN_SHOWN);
  }, [board]);
  //  ★ 2.82-01 (검수사 2026-08-29) — *«이것을 근무 배치 하는 사람이 보면 이번에는
  //    **근무인원이 많이 필요 없는줄 압니다**»*. 목록이 짧으면 «일이 적다»로 읽힌다.
  //    KPI 에 총 항차·총 컨은 이미 있지만 **선박 목록의 인상이 그것을 이긴다.**
  //    ⇒ 목록 아래에 «안 보이는 나머지»를 숫자로 붙인다. 화면에 없는 일감이 있다는 것을 말한다.
  //    ★★ 검수사가 무게를 짚어 줬다 — *«그 이유로 검수사들의 휴가요청을 다 받아준다면
  //      그후의 일들은 **남은 검수사들이 고된 작업**을 하게 됩니다»*.
  //      이 화면은 **사람을 몇 명 부를지 정하는 자리**다. «몇 척·몇 개·언제까지»가 다 보여야 한다.
  //  ★ 5.36-02: 작업 중인 배의 검수원 수(utils.crewHeadOf 한 벌) — 그리는 칸(boardShown)의 작업 중 배만 센다. 실패하면 0 이 아니라 앱 접속 수 또는 1.
  const headByKey = React.useMemo(() => {
    const out = {}; const now = Date.now();
    for (const sp of boardShown) {
      if (sp.rank !== 0) continue;
      try { out[sp.key] = crewHeadOf({ key: sp.key, ...((voyages || {})[sp.key] || {}) }, now, activeByShip[sp.key] || 0); }
      catch (e) { console.warn('[5.36-02] 검수원 수 계산 실패 — 앱 접속 수 또는 1명으로', e); }
    }
    return out;
  }, [boardShown, voyages, list]);   // eslint-disable-line react-hooks/exhaustive-deps
  const boardRest = React.useMemo(() => {
    //  ★ 4.52-01 (4.51 독립 감사 중-2) — 화면은 MAX_CELLS 칸만 그리므로 «그려진 배» 는 앞 MAX_CELLS 척이다. 종전엔 boardShown 전부를 «그려진 배» 로 쳐서
    //    13번째 이후 배가 화면에도 «그 밖 대기» 에도 없이 사라졌다(밀린 배가 «오늘» 줄에 합류하면서 줄 서는 배가 늘어 걸릴 수 있었다). 조용한 실패 금지.
    const shownKeys = new Set(boardShown.slice(0, MAX_CELLS).map(s => s.key));
    const now = Date.now();
    //  ★ 4.52-01 (4.51 독립 감사 재판정) — «지난 배» 가름을 시작 시각(ms < now)으로만 재면, 줄 서는 배가 12척을 넘을 때 13번째 이후의 **이미 시작한 안 끝난 배**
    //    (작업중·오늘 일찍 시작·밀린 배)가 화면에도 «그 밖 대기» 에도 없이 사라진다. 시작이 지난 배는 계획 끝이 지났을 때(over)만, rank 9(먼 배·지난 배)는 그대로 뺀다 —
    //    작업중(rank 0)은 계획 끝이 지났어도 아직 끝나지 않은 일이라 센다. 시작이 아직 안 지난 배(계획 끝이 과거인 자료 오류 포함)는 종전처럼 센다(조용히 사라지게 하지 않는다).
    const rest = [...board.ships, ...board.soon, ...board.upcoming]
      .filter(s => !shownKeys.has(s.key))
      .filter(s => s.rank === 0 || !(s.ms != null && s.ms < now && (s.rank === 9 || s.over)));   // 끝난 배·지난 배는 «앞으로 올 일감»이 아니다
    const days = rest.map(s => s.ms).filter(Boolean).sort((a, b) => a - b);   // 계획 일시가 없는 배(ms 0)가 «1/1» 로 끼지 않게
    const md = (m) => `${new Date(m).getMonth() + 1}/${new Date(m).getDate()}`;
    return {
      n: rest.length,
      boxes: rest.reduce((a, s) => a + (s.boxes || 0), 0),
      span: days.length ? (md(days[0]) === md(days[days.length - 1]) ? md(days[0]) : `${md(days[0])}~${md(days[days.length - 1])}`) : '',
    };
  }, [board, boardShown]);
  const hhmm = (ms) => (ms ? `${String(new Date(ms).getHours()).padStart(2, '0')}:${String(new Date(ms).getMinutes()).padStart(2, '0')}` : '');
  const berthNo = (b) => { const m = String(b || '').match(/(\d+)\s*번/); return m ? `${m[1]}번` : ''; };

  //  ── 3.50 선택 단계 화면 ── (훅은 전부 위에서 돌았다 — 조기 반환은 여기서만)
  if (choiceName) {
    const free = isFreeRoamer(choiceName);
    const vlist = [...board.ships, ...board.soon, ...board.upcoming];
    const infoOf = (key) => (voyages && voyages[key] && voyages[key].info) || {};
    const boxesOf = (sh) => (lightOnly ? (lightBoxes[sh.key] || 0) : (sh.boxes || 0));   // 4.08-01: 본문이 있으면 board 가 센 값 그대로, 없으면(일반 검수원) 키만 센 값
    const pierOf = (key) => voyagePierOf(infoOf(key));   // 3.64-01: 부두 판정 한 벌(utils.voyagePierOf — 수석 대시보드 장비 보고 부두 줄과 같은 규칙)
    //  4.51: «오늘» 줄이지만 시작 날짜가 어제 이전인 배(작업이 뒤로 밀린 배)는 «오늘» 대신 «어제»·날짜로 — 시작이 오늘인 것처럼 읽히지 않게.
    const rankLabel = (r, ms) => (r === 0 ? '작업중' : r === 1 ? ((dayDiff(ms) ?? 0) < 0 ? dayLabel(ms) : '오늘') : r === 2 ? '내일' : r === 3 ? '모레' : '예정');
    const equips = choiceVoyage ? equipNumbersForPier(pierOf(choiceVoyage)) : [];
    const chosen = choiceVoyage ? infoOf(choiceVoyage) : null;
    //  4.79 — 호기 보유 키는 항차+호기+조. 조는 고른 값(예외 인원은 지금 서버 시각의 조, 연태·일조 배는 조 없음). 근무시간 밖이면 조회만이라 호기를 쥐지 않는다.
    const needShift = shiftRequiredFor(choiceName, choiceVoyage);
    const rs = resolveShift(choiceName, choiceVoyage, choiceShift);
    const heldBy = (n) => (rs.offShift ? '' : equipHolderOf(inspectors, choiceVoyage, n, choiceName, undefined, rs.shift));   // 4.72
    //  ★ 5.16 호기 공동 담당 — 공동 담당끼리는 막지 않는다(그 호기를 고르면 넘겨받는다). 막는 사람만 단추를 끈다.
    const poolNames = choiceVoyage ? crewPoolNamesOf(chosen) : [];
    const blockBy = (n) => (rs.offShift ? '' : blockingHolderOf(inspectors, chosen, choiceVoyage, n, choiceName, undefined, rs.shift));
    const shiftReady = !needShift || !!choiceShift;
    const start = () => {
      if (!choiceVoyage || !shiftReady) return;
      if (rs.offShift) { onSelect(choiceName, { mode: 'view', offShift: true, voyageKey: choiceVoyage, equip: '', shift: rs.shift }); return; }
      if (choiceEquip && blockBy(choiceEquip)) return;
      const _from = choiceEquip ? heldBy(choiceEquip) : '';
      const pool = !!choiceEquip && poolNames.includes(choiceName);   // 5.66: 공동 담당이면 «호기 넘겨받기» 한 줄만 남긴다
      onSelect(choiceName, { mode: 'work', voyageKey: choiceVoyage, equip: choiceEquip, shift: rs.shift }, { pool });
      //  5.16: 공동 담당이면 고른 호기를 넘겨받고 바뀐 시각을 남긴다(쥐고 있던 사람은 «교대 받음» 으로 호기를 놓는다).
      if (pool) {
        fbPoolTakeCrane(choiceVoyage, choiceEquip, choiceName, _from, poolNames)
          .catch((e) => { console.warn('[5.16] 공동 담당 넘겨받기 실패', choiceVoyage, choiceEquip, e); try { window.dispatchEvent(new CustomEvent('writeNotice', { detail: { message: `${choiceEquip} 넘겨받기를 서버에 못 적었습니다 — 머리의 호기를 다시 눌러 주세요.` } })); } catch (x) { console.warn('[5.16] 알림 실패', x); } });
      }
    };
    const back = () => { if (choiceFor && onCancelChoice) { onCancelChoice(); return; } setChoiceName(''); };
    //  ★ 3.52-02 — **이 판은 스스로 굴러야 한다.** (검수사 2026-09-16 «작업자를 선택하고 선박을 선택하고
    //    진입을 할려고 하는데 화면 스크롤이 안돼 진입 지점을 클릭하지 못합니다» · «폰은 되는듯 한데 컴이 안됨»)
    //    바깥 틀(App.jsx 508행)은 PC 에서 `lg:h-screen lg:overflow-hidden` 이다 — 2.64-01 검수사 확정
    //    («페이지 스크롤이 생기면 불편합니다 맞춤처럼 한화면에 보였으면»)이라 겉은 안 구른다.
    //    그 대신 **안쪽 판이 제 안에서 구르게** 해 두는 것이 그 설계의 짝인데, 3.50 이 새로 만든
    //    이 선택 판에는 그 짝이 안 붙어 있었다. 선박이 16척이 되자 목록이 화면보다 길어져
    //    맨 아래 «작업 시작» 단추가 잘려 나가고 손이 닿지 않았다(폰은 겉이 굴러서 멀쩡했다).
    //  ⚠ `lg:flex-1 lg:min-h-0` 이 있어야 `overflow-y-auto` 가 산다 — 바깥이 `lg:flex lg:flex-col` 이라
    //    높이를 안 주면 내용만큼 늘어나 다시 잘린다. 폰(lg 미만)은 종전 그대로 겉이 구른다.
    return (
      <div className="min-h-screen bg-ink-950 text-dim-100 px-3 py-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto" data-login-choice={choiceStage}>
        <div className="max-w-lg mx-auto space-y-3">
          <div className="flex items-center gap-2">
            <button onClick={back} className="px-2 py-1.5 rounded-pill bg-ink-800 border border-line text-dim-200 text-xs font-bold flex items-center gap-1"><ChevronLeft className="w-3.5 h-3.5"/>{choiceFor && onCancelChoice ? '그대로 두기' : '이름 다시 고르기'}</button>
            <div className="min-w-0">
              <div className="text-sm font-black text-dim-100 truncate">{choiceName} 님 · {getStaffRole(choiceName) || ''}</div>
              <div className="text-xxs text-dim-400">{choiceStage === 'role' ? '어떻게 들어오시겠습니까?' : '작업 선박 선택'}</div>
            </div>
          </div>
          {sharedSpot && sharedSpot.name === choiceName && (() => {
            const sp = sharedSpot.place, v = judgeRef.current(sp, true);
            if (!['go', 'held', 'view'].includes(v.kind)) return null;
            const reg = regWorkAt(sp);   // 개인 폰의 초록 단추와 같은 판정
            const ship = `${sp.vsl || String(sp.voyageKey).split('_')[0]} ${sp.mode === 'loading' ? '선적' : '양하'}`;
            const spot = spotText(readBayLast(sp.voyageKey, sp.mode, sp.name));
            return (
              <button type="button" data-login-shared-go="1" onClick={() => onSelect(choiceName, v.choice, { kept: true, resume: { voyageKey: sp.voyageKey, mode: sp.mode, screen: v.kind === 'go' ? sp.screen : 'list', kind: v.kind, equip: v.equip || '', heldBy: v.holder || '', hand: reg ? sp.hand : 0 } })}
                className="w-full mb-2 rounded-[18px] px-4 py-3 text-left text-base font-black bg-gradient-to-r from-act-dn to-act-hi text-act-on break-keep">
                {v.kind === 'view' ? `보던 배로 — ${ship}` : v.kind !== 'held' && spot ? `하던 자리로 — ${ship}, ${spot}` : `하던 배로 — ${ship}`}
                {(reg || (v.choice && v.choice.mode === 'work')) && <span className="block text-xs2 font-bold">{roleText(reg ? { mode: 'work', equip: reg.equip } : v.choice)}</span>}
              </button>
            );
          })()}
          {choiceStage === 'role' && free && (
            <div className="space-y-2">
              <div className="text-xs text-dim-300 bg-ink-900 border border-line rounded-pill p-3 leading-relaxed">
                <b className="text-dim-100">조회만</b>은 <b className="text-dim-100">보기만</b> 됩니다 — 모든 선박을 보고 호기도 지정해 자동 가이드·베이뷰까지 그대로 보지만, 완료·보고가 기록되지 않고 작업중으로 세지 않습니다. <b className="text-dim-100">작업자</b>는 선박·호기를 골라 검수(완료·보고)가 기록됩니다 — 그래도 모든 선박을 볼 수 있습니다.
              </div>
              {isAdminUser(choiceName) ? (
                <button onClick={() => onSelect(choiceName, { mode: 'admin' })} data-choice-role="admin"
                  className="w-full py-4 rounded-pill bg-ink-800 border-2 border-amber-600 text-amber-100 font-black text-base">🛠 관리자 — 제약 없이 수정·자료 등록 (작업량·호기 기록 없음)</button>
              ) : (
              <button onClick={() => onSelect(choiceName, { mode: 'view' })} data-choice-role="view"
                className="w-full py-4 rounded-pill bg-ink-800 border-2 border-sky-700 text-sky-100 font-black text-base">🔍 조회만 — 보기만 (완료·보고 기록 없음)</button>
              )}
              {!(isExecOnly(choiceName) && !isAdminUser(choiceName)) && (   /* 5.54 임원진은 작업자를 고를 수 없다(늘 조회만) */
              <button onClick={() => { setRoleDecided(true); setChoiceStage('vessel'); }} data-choice-role="work"
                className="w-full py-4 rounded-pill bg-violet-700 border-2 border-violet-400 text-white font-black text-base">🏗 작업자 — 선박·호기를 골라 검수</button>
              )}
            </div>
          )}
          {choiceStage === 'vessel' && (
            <div className="space-y-2">
              <div className="bg-amber-950/60 border-2 border-amber-600 rounded-pill p-3 text-xs text-amber-100 leading-relaxed" data-choice-notice="1">
                <div className="font-black text-sm text-amber-200">⚠ 작업 선박을 고르지 않으면 들어갈 수 없습니다.</div>
                오늘 작업할 선박을 고르세요. {free ? '수석·검수사는 고른 뒤에도 모든 선박을 볼 수 있습니다.' : '앱은 고른 선박 안에서만 돕니다(다른 선박은 보이지 않습니다).'} 호기를 같이 고르면 작업 시작 때 호기를 다시 묻지 않습니다. 선박을 바꾸려면 헤더의 [변경]을 누르세요.
              </div>
              {vlist.length === 0 && <div className="text-xs text-dim-400 text-center py-4">{!voyagesLoaded ? '항차 목록을 불러오는 중입니다…' : '등록된 항차가 없습니다 — 자료가 오면 다시 로그인하세요.'}</div>}
              <div className="space-y-1.5">
                {vlist.map((sh) => {
                  const inf = infoOf(sh.key); const on = choiceVoyage === sh.key;
                  const voyTxt = [inf.voy_d || inf.voy, inf.voy_l].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).join(' / ');
                  return (
                    <button key={sh.key} onClick={() => { setChoiceVoyage(sh.key); setChoiceEquip(''); }} data-choice-voyage={sh.key}
                      className={`w-full text-left rounded-pill px-3 py-2.5 border-2 ${on ? 'bg-violet-700 border-violet-300 text-white' : 'bg-ink-900 border-line text-dim-100'}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-black text-base truncate">{inf.vsl || sh.vsl || sh.key} <span className="font-bold text-sm opacity-80">{voyTxt}</span></span>
                        <span className={`text-xxs font-bold px-1.5 py-0.5 rounded ${sh.rank === 0 ? 'bg-emerald-700 text-white' : 'bg-ink-800 text-dim-300'}`}>{rankLabel(sh.rank, sh.ms)}</span>
                      </div>
                      <div className="text-xxs opacity-80">{pierOf(sh.key) || '부두 미상'}{berthByKey[sh.key] ? ` · ${berthByKey[sh.key]}` : ''}{boxesOf(sh) ? ` · ${boxesOf(sh)}대` : ''}{sh.ms ? ` · ${hhmm(sh.ms)}` : ''}</div>
                    </button>
                  );
                })}
              </div>
              {choiceVoyage && needShift && <ShiftPick value={choiceShift} onPick={(sh) => { setChoiceShift(sh); setChoiceEquip(''); }} />}
              {choiceVoyage && needShift && rs.offShift && (
                <div className="bg-sky-950/60 border-2 border-sky-600 rounded-pill p-3 text-xs text-sky-100 leading-relaxed" data-choice-offshift="1">
                  <div className="font-black text-sm text-sky-200">🔍 지금은 {shiftLabel(nowShift())} 시간({shiftWindowText(nowShift())})입니다.</div>
                  {shiftLabel(choiceShift)}이 지금 접속하면 보기만 하러 온 것으로 보고 <b>조회만</b>으로 들어갑니다 — 호기를 쥐지 않고 작업중·대기로 세지 않습니다. 들어간 뒤 헤더의 [작업자로 전환]으로 바꿀 수 있습니다.
                </div>
              )}
              {choiceVoyage && shiftReady && !rs.offShift && (
                <div className="bg-ink-900 border border-amber-700 rounded-pill p-2" data-choice-equips="1">
                  <div className="text-xxs font-bold text-amber-300 mb-1">호기(장비) — {pierOf(choiceVoyage) || '부두 미상'} · 선택하지 않아도 들어갈 수 있습니다</div>
                  <div className="flex flex-wrap gap-1.5">
                    {equips.map((n) => {
                      const held = blockBy(n);   // 4.72: 주야 각 1인이 한 크레인 — 다른 사람이 로그아웃 없이 쥔 호기(5.16: 공동 담당끼리는 안 막는다)
                      const mate = held ? '' : heldBy(n);   // 5.16: 공동 담당이 쥔 호기 — 고르면 넘겨받는다
                      return held ? (
                        <button key={n} type="button" disabled data-choice-equip={n} data-choice-held={held}
                          className="px-3 py-1.5 rounded-pill border text-xs font-bold bg-ink-900 border-line text-dim-500 opacity-70">🏗 {n} · {held} 작업 중</button>
                      ) : (
                      <button key={n} onClick={() => setChoiceEquip(choiceEquip === n ? '' : n)} data-choice-equip={n}
                        className={`px-3 py-1.5 rounded-pill border text-xs font-bold ${choiceEquip === n ? 'bg-amber-600 border-amber-300 text-white' : 'bg-ink-800 border-line text-amber-200'}`} data-choice-mate={mate || undefined}>🏗 {n}{mate ? ` · ${mate} → 넘겨받기` : ''}</button>
                      );
                    })}
                  </div>
                </div>
              )}
              <button onClick={start} disabled={!choiceVoyage || !shiftReady} data-choice-start="1"
                className="w-full py-3.5 rounded-pill bg-violet-600 disabled:bg-ink-800 disabled:text-dim-500 text-white font-black text-base">
                {!choiceVoyage ? '선박을 고르면 시작할 수 있습니다' : !shiftReady ? '주간조·야간조를 고르세요' : rs.offShift ? `${(chosen && chosen.vsl) || choiceVoyage} 조회만으로 들어가기` : `${(chosen && chosen.vsl) || choiceVoyage}${choiceEquip ? ` · ${choiceEquip}` : ''} 작업 시작`}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink-950 text-dim-100 lg:bg-ink-950 lg:px-6 lg:py-4 lg:min-h-0 lg:flex-1 lg:flex lg:flex-col lg:overflow-hidden">
      {/*  2.64-01: 위 칸(현황판·로그인)은 남는 높이를 먹고, 아래 칸(타임라인)은 제 키만.
          minmax(0,1fr) 이라야 안쪽 판이 넘칠 때 격자가 늘어나지 않고 판이 구른다. */}
      <div className="lg:grid lg:grid-cols-2 lg:gap-4 lg:max-w-[1500px] lg:mx-auto lg:w-full lg:flex-1 lg:min-h-0 lg:grid-rows-[minmax(0,1fr)_auto]">

      {/* == PC 전용 좌측 현황판 (폰에서는 숨김 -- 종전 화면 불변) == */}
      {/* 2.4x (검수사 확정 -- 시안 "구조"만 채용, 데이터는 실물): 헤더 한 줄 통합.
          이 패널은 배경 · 테두리를 반드시 토큰(bg-ink-950 / border-line)으로만 그린다 -- 시안처럼
          hex 그라디언트를 박아두면 밝기 4단계(2.40)에서 이 패널만 항상 어둡게 남는 "섬"이 된다. */}
      <div className="hidden lg:block rounded-card border border-line p-3 bg-ink-950 lg:min-h-0 lg:overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <img src={logoUrl} alt="TallyOne" draggable="false"
              className="w-[48px] h-[48px] rounded-card select-none shadow-[0_0_28px_rgba(212,175,55,0.22)]"/>
            <div>
              {/*  ★ 4.16 — 판 이름을 제목 줄에 제목과 같은 크기로(검수사 2026-10-09 17:30 «상기 화면에도 버전을 크게 표기 바랍니다»). 아래 작은 회색 꼬리는 그대로 둔다. */}
              <h1 className="text-[26px] leading-tight font-black tracking-tight text-dim-100" data-app-version="1"><AppVerTitle/></h1>
              <div className="text-sm2 text-dim-300 mt-0.5">
                평택항 컨테이너 검수 시스템 <span className="text-dim-500">·</span>{' '}
                <span className="text-2xs text-dim-500 tracking-[0.18em]">CONTROL CENTER EDITION</span>
              </div>
            </div>
          </div>
          {/* 헤더 우측 배지 -- 맥박 점은 모바일 히어로(위)와 동일한 act 토큰 패턴을 그대로 쓴다 */}
          <span className="inline-flex items-center gap-2 text-xxs text-act-soft bg-act/10 border border-act/30 rounded-full px-3 py-1.5 shrink-0">
            <span className="relative flex w-2 h-2">
              <span className="animate-ping absolute inline-flex w-full h-full rounded-full bg-act opacity-60"/>
              <span className="relative inline-flex w-2 h-2 rounded-full bg-act-hi"/>
            </span>
            그린마린 검수팀 전용
          </span>
        </div>

        <div className="mt-3 bg-ink-950/60 border border-line rounded-card p-2">
          {/* 2.82: 차순으로 채웠으면 제목이 그 사실을 말한다 — 없는 작업을 있다고 하지 않는다. */}
          <div className="text-2xs tracking-[0.16em] text-dim-300 mb-1.5 font-bold">
            {board.ships.length === 0
              ? '■ 다음 작업 예정 선박'
              : board.soon.length > 0 && boardShown.length > board.ships.length + board.soon.length
                ? '■ 오늘 · 내일 · 모레 작업 선박 + 다음 예정 — LIVE'
                : board.soon.length > 0
                  ? '■ 오늘 · 내일 · 모레 작업 선박 — LIVE'
                  : boardShown.length > board.ships.length
                    ? '■ 오늘 · 내일 작업 선박 + 다음 예정 — LIVE'
                    : '■ 오늘 · 내일 작업 선박 — LIVE'}
          </div>
          {boardShown.length === 0 ? (
            <div className="text-xs2 text-dim-500">{voyagesLoaded ? '등록된 항차가 없습니다' : '항차 목록을 불러오는 중…'}</div>
          ) : (
            // 2.4x (검수사 확정 -- 시안 구조): 선박 2열 카드 그리드. 좌측 코드 박스(작업중=act 초록 /
            //   예정=회색) · 우측 상태 2줄(1줄 작업중·번선석 또는 예정 시각 / 2줄 수량 배지 + 검수원 수 — 5.36-02).
            <div className="grid grid-cols-3 gap-1.5">
              {boardShown.slice(0, MAX_CELLS).map(sp => {
                const isWorking = sp.rank === 0;
                // ② 5.36-02: 작업 중인 배는 «검수원 0명» 빨간 경고 대신 지금 있는 검수원 수(앱을 안 써도 있다 — utils.crewHeadOf 한 벌).
                //   검수사 2026-12-03 21:30 «검수원 없이는 작업을 하지 못합니다. 검수원이 없는것이 아니고 검수원이 앱을 사용하지 않을뿐입니다».
                //   시작 전 배는 종전대로 아무것도 안 그린다(2026-08-25 NSFR).
                let head = null;
                if (isWorking) head = headByKey[sp.key] || { n: Math.max(1, activeByShip[sp.key] || 0), gangs: 0, app: activeByShip[sp.key] || 0, src: 'min' };
                return (
                  <div key={sp.key} className="flex items-stretch gap-2 rounded-btn border px-2 py-1 border-line bg-ink-950/60">
                    <div className={`shrink-0 w-14 rounded-[10px] flex items-center justify-center text-center px-1 py-1 font-black text-xs2 leading-tight break-words border ${
                      isWorking ? 'bg-act/20 text-act-hi border-act/40' : 'bg-ink-800 text-dim-400 border-line-faint'}`}>
                      {sp.vsl}
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-center gap-1 py-0.5">
                      <div className={`text-xs2 font-bold truncate ${isWorking ? 'text-act-hi' : 'text-dim-300'}`}>
                        {isWorking ? `작업중${berthNo(berthByKey[sp.key]) ? ` · ${berthNo(berthByKey[sp.key])}` : ''}` : `${dayLabel(sp.ms)} ${hhmm(sp.ms)}`}
                      </div>
                      {/* ① 2.4x (검수사 확정): 수량 배지 -- 0이면 안 그린다(빈 배지가 줄을 늘린다) */}
                      <div className="flex flex-wrap gap-1">
                        {sp.c20 > 0 && <span className="text-3xs font-bold px-1.5 py-0.5 rounded bg-st-dis/15 text-st-disHi border border-st-dis/30">20FT {sp.c20}</span>}
                        {sp.mty > 0 && <span className="text-3xs font-bold px-1.5 py-0.5 rounded bg-ink-800 text-dim-300 border border-line-faint">{emptySplitLabel(sp.mty, sp.mtyRf, 'MTY')}</span>}
                        {sp.rf > 0 && <span className="text-3xs font-bold px-1.5 py-0.5 rounded bg-st-chief/15 text-st-chief border border-st-chief/30">리퍼 {sp.rf}</span>}
                        {sp.xray > 0 && <span className="text-3xs font-bold px-1.5 py-0.5 rounded bg-st-lod/15 text-st-lodHi border border-st-lod/30">XRAY {sp.xray}</span>}
                        {head && <span data-crew-head={head.n} title={head.src === 'ferry' || head.src === 'roro' ? (sp.vsl === 'RZOR' ? (head.src === 'roro' ? '일조 — RORO 2명(3호기 LOLO 쉼)' : '일조 — RORO 2명 · LOLO(3호기) 1명') : '연태 — 검수원 3명') : `갱 ${head.gangs || head.n} · 갱당 1명${head.app ? ` · 앱 접속 ${head.app}명` : ''}`} className="text-3xs font-bold px-1.5 py-0.5 rounded bg-ink-800 text-dim-200 border border-line-faint">검수원 {head.n}명</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {/* ★ 2.82-01 (검수사 2026-08-29): 목록이 짧으면 «일이 적다»로 읽힌다 —
              *«이것을 근무 배치 하는 사람이 보면 이번에는 근무인원이 많이 필요 없는줄 압니다»*
              화면에 못 담은 나머지를 숫자로 붙여, **안 보이는 일감이 있다는 것**을 말한다. */}
          {boardRest.n > 0 && (
            <div className="mt-1.5 text-3xs text-dim-400 font-bold">
              그 밖 대기 {boardRest.n}척
              {boardRest.boxes > 0 && <span className="text-dim-500 font-normal"> · 컨 {boardRest.boxes.toLocaleString()}개</span>}
              {boardRest.span && <span className="text-dim-500 font-normal"> · {boardRest.span}</span>}
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 mt-2.5">
          {[
            { n: board.total, cap: '진행 중 항차', tag: '진행', tone: 'text-act-hi bg-act/15' },
            { n: board.boxes.toLocaleString(), cap: '검수 대상 컨테이너', tag: '대기', tone: 'text-st-lodHi bg-st-lod/15',
              // ③ 2.4x (검수사 확정): 이 KPI만 터미널별로 분해한다 -- info.pier 로 가른다.
              //   라벨은 검수사 확정 그대로: PCTC=평택컨테이너터미널 · PNCT=동방아이포트 · 그 외=미상. 0이면 칸을 안 그린다.
              breakdown: [
                board.byPier.PCTC > 0 ? ['평택컨테이너터미널', board.byPier.PCTC] : null,
                board.byPier.PNCT > 0 ? ['동방아이포트', board.byPier.PNCT] : null,
                board.byPier.unknown > 0 ? ['미상', board.byPier.unknown] : null,
              ].filter(Boolean) },
            //  5.37-02: 작업 중 검수원 = 작업 중인 배들의 검수원 수 합(앱 접속 수가 아니다 — 카드 «검수원 N명»과 같은 crewHeadOf). 검수사 2026-12-04 05:55 «모든 화면을 확인 바랍니다».
            { n: Math.max(Object.values(headByKey).reduce((a, h) => a + ((h && h.n) || 0), 0), working.length), cap: '작업 중 검수원', tag: 'LIVE', tone: 'text-st-disHi bg-st-dis/15' },
          ].map(st => (
            <div key={st.cap} className="relative bg-ink-950/60 border border-line rounded-btn p-2">
              <div className="absolute top-1.5 right-2">
                <span className={`text-3xs font-black px-1.5 py-0.5 rounded ${st.tone}`}>{st.tag}</span>
              </div>
              <div className="text-xl font-black text-dim-100">{st.n}</div>
              <div className="text-2xs text-dim-400 mt-0.5">{st.cap}</div>
              {st.breakdown && st.breakdown.length > 0 && (
                <div className="mt-1.5 pt-1.5 border-t border-line-faint flex flex-col gap-0.5">
                  {st.breakdown.map(([label, n]) => (
                    <div key={label} className="flex items-center justify-between text-2xs text-dim-400">
                      <span>{label}</span><span className="font-bold text-dim-200">{n.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="min-h-screen flex flex-col lg:min-h-0 lg:rounded-card lg:border lg:border-line lg:bg-ink-900/40 lg:p-5 lg:overflow-y-auto">
        {/* 2.10: PC 는 좌측 패널에 로고가 이미 크게 있다 — 시안대로 「작업자 선택」 제목으로 대체 */}
        <div className="hidden lg:block mb-3">
          <h2 className="text-2xl font-black text-dim-100">작업자 선택</h2>
          <div className="text-xs2 text-dim-400 mt-1">{list.length}명의 검수사 · 평택항 컨테이너 터미널</div>
        </div>

        {/* ── 2.11 폰 히어로 (검수사 시안 «폰용도 마음에 듭니다») — PC 는 좌측 패널이 대신한다 ── */}
        <div className="lg:hidden relative h-[150px] shrink-0 overflow-hidden">
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-[420px] h-[320px] rounded-full pointer-events-none"
               style={{ background: 'radial-gradient(closest-side, rgba(0,209,143,.20), transparent)' }}/>
          <div className="absolute top-4 right-7 w-[120px] h-[120px] rounded-full blur-[32px] opacity-60"
               style={{ background: 'radial-gradient(closest-side, rgba(56,189,248,.35), transparent)' }}/>
          <div className="relative z-10 flex flex-col items-center pt-5">
            <img src={logoUrl} alt="TallyOne" draggable="false"
                 className="w-[56px] h-[56px] rounded-[18px] select-none"
                 style={{ boxShadow: '0 12px 32px rgba(212,175,55,.26)' }}/>
            <div className="mt-2.5 text-2xl font-black tracking-tight text-white leading-none" data-app-version="1"><AppVerTitle/></div>
            <div className="mt-1 text-xxs font-medium text-dim-300">평택항 컨테이너 검수</div>
            <span className="mt-2.5 h-[26px] px-3 rounded-full inline-flex items-center gap-2 text-xxs font-semibold text-act-soft"
                  style={{ border: '1px solid rgba(0,209,143,.28)', background: 'rgba(0,209,143,.10)' }}>
              <span className="relative flex w-2 h-2">
                <span className="animate-ping absolute inline-flex w-full h-full rounded-full bg-act opacity-60"/>
                <span className="relative inline-flex w-2 h-2 rounded-full bg-act-hi"/>
              </span>
              그린마린 검수팀 · {board.ships.filter(x => x.rank === 0).length > 0
                ? `오늘 ${board.ships.filter(x => x.rank === 0).length}척 작업중` : `진행 ${board.total}항차`}
            </span>
          </div>
        </div>

        {/* ── 2.11 폰 바텀시트 — PC 에서는 껍데기만 남고 종전 흐름 그대로 ── */}
        <div className="flex-1 flex flex-col bg-ink-900 rounded-t-[32px] -mt-3 relative z-20 overflow-hidden border-t border-white/5 shadow-[0_-12px_40px_rgba(0,0,0,0.45)]
                        lg:bg-transparent lg:rounded-none lg:mt-0 lg:border-0 lg:overflow-visible lg:shadow-none lg:flex-1 lg:min-h-0">
          <div className="lg:hidden flex justify-center pt-3 pb-2 shrink-0"><div className="w-9 h-[5px] rounded-full bg-ink-750"/></div>
          <div className="lg:hidden px-5 pb-2.5 flex items-center justify-between shrink-0">
            <h2 className="text-lg font-bold tracking-tight text-white">작업자 선택</h2>
            <span className="text-xs2 font-semibold px-2.5 h-[22px] rounded-full bg-ink-850 text-dim-200 border border-line-faint flex items-center">{list.length}명</span>
          </div>
          {boardShown.length > 0 && (
            <div className="hidden mx-3.5 mb-2.5 bg-ink-900 border border-line-faint rounded-card px-3 py-2.5 shrink-0">
              <div className="text-2xs font-bold tracking-[0.12em] text-dim-400 mb-2">{board.ships.length === 0 ? '■ 다음 작업 예정 선박' : '■ 오늘 · 내일 작업 선박'}</div>
              <div className="flex flex-wrap gap-1.5">
                {boardShown.slice(0, 8).map(sp => (
                  <span key={sp.key} className={`rounded-pill px-2.5 py-1 text-xxs font-black tracking-wide border ${
                    sp.rank === 0 ? 'bg-emerald-500/15 text-act-soft border-emerald-500/35'
                    : sp.rank === 1 ? 'bg-st-dis/15 text-st-disHi border-st-dis/35'
                    : 'bg-ink-850 text-dim-300 border-line-faint'}`}>
                    {sp.vsl}<span className="text-3xs font-semibold opacity-75 ml-1">
                      {sp.rank === 0 ? (berthNo(berthByKey[sp.key]) || '작업중') : (sp.rank === 1 ? hhmm(sp.ms) : '내일')}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

        {/* 5.73 하던 자리로 — 이 폰의 마지막 자리(«돌아오기와 찾기»를 켠 폰만). 누르면 지금 로그인과 같은 문(handlePick → 비밀번호 판정)을 지난다. */}
        {showBack && (
          <div className="mx-3.5 lg:mx-0 mb-3 shrink-0" data-login-resume={back.kind}>
            <button type="button" onClick={() => pickBack(place.name, 'go')} data-login-resume-go="1" disabled={opening || back.kind === 'wait' || !guardLoaded}
              className="w-full rounded-[18px] px-4 py-3 text-left bg-gradient-to-r from-act-dn to-act-hi text-act-on shadow-[0_10px_24px_rgba(0,209,143,0.28)] active:scale-[0.99] disabled:opacity-55">
              <span className="block text-base font-black leading-snug break-keep">{opening ? '여는 중입니다' : backText}</span>
              <span className="block text-xs2 font-bold mt-0.5 break-keep">{[place.name, backRole, backSub].filter(Boolean).join(' · ')}</span>
            </button>
            {openStuck && <div className="text-xs2 font-bold text-amber-200 mt-1 px-1">인터넷을 확인하세요.</div>}
            {backWho === 'plain' ? (
              <button type="button" onClick={() => pickBack(place.name, 'change')} data-login-resume-change="1" disabled={opening}
                className="w-full h-11 mt-2 rounded-[14px] border border-line-faint bg-ink-850 text-sm2 font-bold text-dim-200">배나 호기 바꾸기</button>
            ) : (
              <div className={`grid gap-2 mt-2 ${backWho === 'exec' ? 'grid-cols-1' : 'grid-cols-2'}`} data-login-resume-pick={backWho}>
                <button type="button" onClick={() => pickBack(place.name, backWho === 'admin' ? 'admin' : 'view')} data-login-resume-role={backWho === 'admin' ? 'admin' : 'view'} disabled={opening || !guardLoaded}
                  className="min-h-11 px-2 py-1.5 rounded-[14px] border border-line-faint bg-ink-850 text-sm2 font-bold text-dim-200 leading-snug break-keep">{backWho === 'admin' ? '관리자로 들어가기' : '조회만'}</button>
                {backWho !== 'exec' && (
                  <button type="button" onClick={() => pickBack(place.name, 'work')} data-login-resume-role="work" disabled={opening || !guardLoaded}
                    className="min-h-11 px-2 py-1.5 rounded-[14px] border border-line-faint bg-ink-850 text-sm2 font-bold text-dim-200 leading-snug break-keep">작업자 — 배와 호기 고르기</button>
                )}
              </div>
            )}
          </div>
        )}
        {backNote && <div className="mx-3.5 lg:mx-0 mb-2 text-xs2 font-bold text-dim-200 break-keep shrink-0" data-login-resume-note="1">{backNote}</div>}

        {/* 5.58-02: 이 컴퓨터가 회사 공용 PC 임을 알린다 — 개인 기기에는 없다 */}
        {shared && (
          <div data-shared-pc="1" className="mx-3.5 lg:mx-0 mb-3 text-sm2 font-bold text-dim-100 bg-ink-850 border border-line rounded-pill px-3 py-2 shrink-0">
            🖥 공용 PC{pcName ? ` · ${pcName}` : ''}
          </div>
        )}

        {/* V9.13 계승: 자동 로그아웃 안내 */}
        {notice && !backAlive && (
          <div className="mb-3 text-xs2 text-amber-100 bg-amber-900/40 border border-amber-700/60 rounded-pill px-3 py-2 leading-relaxed">
            ⏱ {notice}
          </div>
        )}

        {/* 현재 작업중/로그인 인원 요약 */}
        {(working.length > 0 || online.length > 0) && (
          <div className="text-xxs mb-2 px-1">
            {working.length > 0 && <span className="text-emerald-300">● 앱으로 작업 {working.length}명: {working.map(a => a.name).join(', ')}</span>}{/* 5.37-02: «N명 작업중»은 앱 접속자만이라 위 «작업 중 검수원»(배 검수원 합)과 갈렸다 */}
            {working.length > 0 && online.length > 0 && <span className="text-dim-400"> · </span>}
            {online.length > 0 && <span className="text-sky-300">○ {online.length}명 로그인: {online.map(a => a.name).join(', ')}</span>}
          </div>
        )}

        {/* ── 검수원 목록 (역할 뱃지 — 수석/부수석 강조) ── */}
        {nameList.length === 0 && !showAll && (
          <div className="px-3.5 pb-2 shrink-0">
            <div className="rounded-card border border-dashed border-line-faint px-4 py-5 text-center">
              <div className="text-sm2 font-bold text-dim-200">오늘 이 기기에서 로그인한 사람이 없습니다</div>
              <div className="mt-1.5 text-xxs text-dim-400 leading-relaxed">아래에 이름을 입력해 시작하거나,<br/>«로그인 안 된 작업자»에서 고르세요.</div>
            </div>
          </div>
        )}
        {nameList.length > 0 && (
          <div className="flex-1 overflow-y-auto px-3.5 pb-1 space-y-2 lg:flex-1 lg:min-h-0 lg:min-h-[86px] lg:px-0 lg:space-y-0 lg:mb-3 lg:max-h-none lg:grid lg:grid-cols-2 lg:gap-2">
            {nameList.map(i => {
              const role = displayRole(i.name);   // 1.71: 이사급 이상만 직급, 그 아래는 직책(없으면 검수)
              const chief = isChief(i.name);
              const isSel = i.name === selected;
              return (
                <button
                  key={i.name}
                  onClick={() => setSelected(i.name)}
                  className={`relative w-full h-16 rounded-[16px] flex items-center gap-3 px-3 text-left border transition-all
                    lg:h-[62px] lg:px-3 lg:rounded-btn ${
                    isSel ? 'bg-act/15 border-act/45'
                          : 'bg-ink-800 border-line-faint hover:border-line-faint hover:bg-ink-850'}`}
                >
                  {isSel && <span className="absolute left-0 top-3 bottom-3 w-[3px] rounded-full bg-act"/>}
                  <span className={`w-[42px] h-[42px] rounded-full flex items-center justify-center text-base font-bold text-white flex-shrink-0
                    lg:w-10 lg:h-10 lg:text-sm bg-gradient-to-br ${
                    chief ? 'from-violet-400 to-violet-700' : 'from-amber-400 to-amber-700'}`}
                    style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,.18)' }}>
                    {i.name[0]}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold tracking-tight text-white truncate leading-none">{i.name}</span>
                      {/* 2.22: 본인 표시 — 로그인 중이 **아니어도** 오늘 하루는 목록에 남는다.
                          표가 없으면 «왜 이 사람만 남아 있지?» 가 된다. */}
                      {meName && i.name === meName && (
                        <span className="h-5 px-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-2xs font-bold flex items-center flex-shrink-0">나</span>
                      )}
                      {inspectorStatus(i) === 'working' && (
                        <span className="h-5 px-1.5 rounded-full text-2xs font-bold flex items-center flex-shrink-0"
                              style={{ background: 'rgb(var(--act) / .14)', border: '1px solid rgb(var(--act) / .28)', color: 'rgb(var(--act-soft))' }}>작업중</span>
                      )}
                      {inspectorStatus(i) === 'online' && (
                        <span className="h-5 px-1.5 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-300 text-2xs font-bold flex items-center flex-shrink-0">로그인</span>
                      )}
                      {/* 2.11: 비밀번호를 물을 이름은 **미리** 알려 준다 — 시안엔 없던 것.
                          모르고 누르면 «왜 비밀번호 창이 뜨지?» 가 된다. */}
                      {isLockedName(guard, i.name) && (
                        <span className="h-5 px-1.5 rounded-full bg-violet-500/15 border border-violet-400/30 text-violet-300 text-2xs font-bold flex items-center flex-shrink-0">🔒 보호</span>
                      )}
                    </div>
                    {role && (
                      <div className={`mt-1 text-xxs truncate leading-none ${chief ? 'text-violet-300 font-bold' : 'text-dim-200'}`}>
                        {chief && '👑 '}{role}
                      </div>
                    )}
                  </div>
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center border text-sm font-black flex-shrink-0 lg:hidden ${
                    isSel ? 'bg-act border-act text-act-on' : 'bg-ink-900 border-line-faint text-transparent'}`}>✓</span>
                </button>
              );
            })}
          </div>
        )}
        {/* 2.12-01: 로그인 안 된 사람은 접어 둔다 — 목록이 비어도 이 버튼은 보여야 길이 열린다. */}
        <div className="px-3.5 pb-2 shrink-0 lg:px-0">
          {hiddenCount > 0 && !showAll && (
            <button onClick={() => setShowAll(true)}
              className="w-full h-11 lg:h-9 rounded-[14px] border border-dashed border-line-faint text-xs2 font-bold text-dim-400 hover:text-dim-200 hover:border-line-strong">
              로그인 안 된 작업자 {hiddenCount}명 보기
            </button>
          )}
          {showAll && (
            <button onClick={() => setShowAll(false)}
              className="w-full h-11 lg:h-9 rounded-[14px] border border-dashed border-line-faint text-xs2 font-bold text-dim-400 hover:text-dim-200">
              로그인한 작업자만 보기
            </button>
          )}
        </div>

        {/* ── 직접 입력 + 로그인 — 2.11: 폰은 시트 하단에 고정(shrink-0), PC 는 종전 흐름 ── */}
        <div className="shrink-0 bg-ink-900 border-t border-line-faint px-3.5 pt-3.5 pb-3.5 shadow-[0_-8px_24px_rgba(0,0,0,0.25)]
                        lg:bg-transparent lg:border-line lg:px-0 lg:pb-0 lg:shadow-none lg:mb-2">
          <div className="hidden lg:block text-xxs text-dim-300 mb-1.5 font-bold">목록에 없으면 이름 직접 입력</div>
          <div className="flex gap-2.5 items-center">
            <input
              type="text"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleDirect()}
              placeholder="목록에 없으면 이름 입력"
              className="flex-1 min-w-0 h-14 bg-ink-800 border border-line-faint rounded-card px-3.5 text-base font-medium text-dim-100 placeholder:text-dim-500 focus:outline-none focus:border-act/60
                         lg:h-auto lg:rounded lg:py-2 lg:text-sm lg:bg-ink-800 lg:border-line"
              autoFocus={list.length === 0}
            />
            <button
              onClick={handleDirect}
              disabled={!newName.trim()}
              className="h-14 px-4 rounded-card bg-ink-700 hover:bg-ink-700 disabled:bg-ink-800 disabled:text-dim-500 text-sm font-bold text-dim-100 flex items-center gap-1 shrink-0
                         lg:h-auto lg:py-2 lg:rounded lg:bg-ink-750"
            >
              <UserPlus className="w-4 h-4"/>선택
            </button>
          </div>
          {selected && !selectedInList && (
            <div className="mt-2 text-xs2 text-emerald-200">선택됨: <b>{selected}</b>{displayRole(selected) ? ` · ${displayRole(selected)}` : ''}</div>
          )}

        {/* ── 로그인 버튼 ── */}
        <button
          onClick={handleLogin}
          disabled={!selected}
          className="w-full h-[60px] mt-3 rounded-[18px] font-black text-base flex items-center justify-center gap-2 transition-all active:scale-[0.99]
                     bg-gradient-to-r from-act-dn to-act-hi hover:brightness-110 shadow-[0_10px_24px_rgba(0,209,143,0.28)]
                     disabled:bg-none disabled:bg-ink-800 disabled:text-dim-500 disabled:shadow-none text-act-on lg:h-auto lg:py-2.5 lg:rounded-btn lg:mt-2 lg:sticky lg:bottom-0 lg:z-10"
        >
          <LogIn className="w-5 h-5"/>{selected ? `${selected} 님으로 시작` : '작업자를 선택해주세요'}
        </button>

        {/* 검수원 변경으로 들어온 경우(이미 로그인됨) — 돌아가기 */}
        {current && onCancel && !(shared && (!guard || lockEntry(guard, current)?.pwHash)) && (   /* 5.58-02: 공용 PC 에서 비밀번호가 있는 이름(못 읽었을 때 포함)은 비밀번호 없이 돌아가지 못한다 */
          <button onClick={onCancel} className="mt-3 w-full py-2 text-sm text-dim-300 hover:text-dim-100 flex items-center justify-center gap-1.5">
            <ChevronLeft className="w-4 h-4"/>{current} 그대로 돌아가기
          </button>
        )}
        <div className="lg:hidden mt-2 text-center text-2xs text-dim-500 font-medium">🔒 표시는 비밀번호를 한 번 확인합니다</div>
        </div>{/* 2.11: 하단 고정 바 닫기 */}
        </div>{/* 2.11: 폰 바텀시트 닫기 (PC 에서는 껍데기만) */}
      </div>

      {/* ── 2.64 (검수사 확정 «컴화면 로그인 화면에 공백이 있어 보입니다. 여기 밑부분을 정리하면 적당할듯»):
          PC 하단 전폭 작업 타임라인 — 폰은 안 그린다(«폰은 지금도 좋은거 같아요»). */}
      <div className="hidden lg:block lg:col-span-2">
        <WorkTimeline ships={board.ships} pilotForecast={pilotForecast} />
      </div>
      </div>{/* 2.10: lg 2단 래퍼 닫기 — 게이트 오버레이는 fixed 라 바깥에 둔다 */}

      {/* ── 비밀번호 게이트 (setup/verify/owner) — 전체 화면 오버레이 ── */}
      {gateMode && (
        <div className="fixed inset-0 z-50 bg-ink-950/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xs bg-ink-900 border border-amber-600/60 rounded-pill p-4">
            <div className="font-bold text-amber-200 text-sm mb-2">
              {gateMode === 'setup' ? `🔐 ${gateName} 비밀번호 설정`
                : gateMode === 'owner' ? `🔑 ${OWNER_NAME} 비밀번호로 ${gateName} 열기`
                : gateMode === 'recovery' ? `🔑 복구 코드로 ${gateName} 열기`
                : `🔐 ${gateName} 선택 — 비밀번호`}
            </div>
            {gateMode === 'setup' && (
              <div className="text-xxs text-dim-300 mb-2">
                <b className="text-amber-300">{displayRole(gateName) || '보호 대상'}</b> 이름은 본인만 쓸 수 있습니다. 처음 한 번 비밀번호를 정하세요.{' '}
                {shared ? '공용 PC에서는 이름을 고를 때마다 비밀번호를 묻습니다.'
                  : <>이 기기가 신뢰 기기 1호가 되고, 신뢰 기기(최대 {MAX_TRUSTED_DEVICES}대)에서는 다음부터 비밀번호 없이 선택됩니다.</>}
              </div>
            )}
            {gateMode === 'verify' && (
              <div className="text-xxs text-dim-300 mb-2">
                {shared ? <>공용 PC입니다. <b className="text-amber-300">{gateName}</b> 님 본인 비밀번호를 입력하세요(매번 묻습니다).</>
                  : <>이 기기는 <b className="text-amber-300">{gateName}</b> 님의 신뢰 기기가 아닙니다. 본인 비밀번호를 입력하세요.</>}
              </div>
            )}
            {gateMode === 'owner' && (
              <div className="text-xxs text-dim-300 mb-2">
                {gateName} 님이 비밀번호를 잊었을 때 씁니다. {OWNER_NAME} 비밀번호를 입력하면 이번 접속만 열립니다
                (이 기기는 신뢰 기기로 등록되지 않습니다).
              </div>
            )}
            {/* ★ 2.53 */}
            {gateMode === 'recovery' && (
              <div className="text-xxs text-dim-300 mb-2">
                미리 받아 두신 <b className="text-amber-300">복구 코드 파일</b>의 코드를 입력하세요.
                통과하면 <b className="text-amber-300">이어서 새 비밀번호를 정합니다.</b><br />
                소문자로 치셔도, 하이픈(-)을 빼고 치셔도 됩니다.
                <span className="text-amber-300"> ⚠ 이 코드는 한 번 쓰면 소멸합니다.</span>
                {/*  ★ 2.77 (검수사 «복구로 받은 비번이 적용이 안됩니다 몇번 시도하다 포기했습니다»):
                     파일을 여러 번 만들었으면 **옛 파일**을 보고 있을 수 있다. 지금 등록된 코드가
                     언제 만든 것인지 미리 알려 준다 — 틀린 뒤에 알려 주면 이미 몇 번 헛치고 난 뒤다. */}
                {(() => { const t = recoveryMadeAtText(guard, gateName);
                  return t ? <><br /><b className="text-emerald-300">지금 등록된 코드는 {t} 에 만든 것입니다</b> — 그때 받은 파일을 찾아 보십시오.</> : null; })()}
              </div>
            )}
            <input
              /*  ⚠ 2.53: 복구 코드는 가리지 않는다 — 종이·파일에서 옮겨 적는 값이라
                    안 보이면 오타를 못 잡는다. 비밀번호가 아니라 일회용 코드다. */
              type={gateMode === 'recovery' ? 'text' : 'password'} value={pw1} onChange={e => setPw1(e.target.value)}
              autoCapitalize={gateMode === 'recovery' ? 'characters' : 'off'}
              autoComplete={gateMode === 'recovery' ? 'off' : 'current-password'}
              onKeyDown={e => e.key === 'Enter' && (gateMode === 'setup' ? handleSetup()
                : gateMode === 'owner' ? handleOwnerUnlock()
                : gateMode === 'recovery' ? handleRecovery() : handleVerify())}
              placeholder={gateMode === 'owner' ? `${OWNER_NAME} 비밀번호`
                : gateMode === 'recovery' ? 'XXXX-XXXX-XXXX-XXXX' : '비밀번호'}
              className="w-full bg-ink-800 border border-line rounded px-3 py-2 text-sm text-dim-100 mb-2 focus:outline-none focus:border-amber-500"
              autoFocus
            />
            {gateMode === 'setup' && (
              <input
                type="password" value={pw2} onChange={e => setPw2(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSetup()}
                placeholder="비밀번호 확인"
                className="w-full bg-ink-800 border border-line rounded px-3 py-2 text-sm text-dim-100 mb-2 focus:outline-none focus:border-amber-500"
              />
            )}
            {/* V9.45 계승: 그 사람 기기 수 기준으로 신뢰 기기 등록 여부 노출 */}
            {gateMode === 'verify' && !shared && Object.keys(lockEntry(guard, gateName)?.devices || {}).length < MAX_TRUSTED_DEVICES && (
              <label className="flex items-center gap-2 text-xxs text-dim-200 mb-2 select-none">
                <input type="checkbox" checked={regDevice} onChange={e => setRegDevice(e.target.checked)}/>
                이 기기를 신뢰 기기로 등록 ({Object.keys(lockEntry(guard, gateName)?.devices || {}).length}/{MAX_TRUSTED_DEVICES})
              </label>
            )}
            <div className="flex gap-2">
              <button
                onClick={gateMode === 'setup' ? handleSetup
                  : gateMode === 'owner' ? handleOwnerUnlock
                  : gateMode === 'recovery' ? handleRecovery : handleVerify}
                disabled={gateBusy || !pw1}
                className="flex-1 bg-amber-700 hover:bg-amber-600 disabled:bg-ink-750 disabled:text-dim-400 px-3 py-2 rounded text-sm font-bold text-amber-100"
              >
                {gateBusy ? '확인 중…' : '확인'}
              </button>
              <button
                onClick={closeGate}
                className="px-3 py-2 rounded text-sm bg-ink-800 border border-line text-dim-200"
              >
                취소
              </button>
            </div>
            {/* 비밀번호를 잊었을 때의 출구 ① — 소유자가 열어준다(소유자 본인에게는 안 뜬다) */}
            {gateMode !== 'owner' && gateMode !== 'recovery' && ownerCanUnlock(guard, gateName) && (
              <button
                onClick={() => { setGateMode('owner'); setPw1(''); setPw2(''); }}
                className="mt-2 w-full text-xxs text-dim-300 hover:text-amber-300 underline underline-offset-2"
              >
                비밀번호를 잊으셨나요? — {OWNER_NAME} 비밀번호로 열기
              </button>
            )}
            {/* ★ 2.53 출구 ② — 복구 코드. **소유자에게는 이것이 유일한 길이다.**
                미리 만들어 둔 사람에게만 뜬다 — 없으면 뜨지 않는다(있는 척하지 않는다). */}
            {gateMode !== 'recovery' && hasRecoveryCode(guard, gateName) && (
              <button
                onClick={() => { setGateMode('recovery'); setPw1(''); setPw2(''); }}
                className="mt-2 w-full text-xxs text-dim-300 hover:text-amber-300 underline underline-offset-2"
              >
                🔑 복구 코드로 열기 — 미리 받아 둔 파일의 코드
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
