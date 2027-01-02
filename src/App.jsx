// 그린마린 평택항 검수 — Master V1.1
// TallyOne 1.0 (판2 팀K): 로그인 화면 강제 · 역할 게이트 · 해시 라우팅 수리(B-1/6/8/12)
import { clearViewCrane } from './viewCrane.js';   // 5.76
import React, { useState, useEffect, useCallback, useMemo, useRef, useSyncExternalStore } from 'react';   // 1.41: useMemo — 접근 판정
import { notePrevPortFleet, needsPrevPortFleet } from './prevPort.js';
import { watchPrevPortFleet } from './prevPortFleet.js';   // 5.81: body 범위에서 다른 배의 걸리는 시간 읽기
import { parseViewCommand, pickVoyageKey } from './planCommand.js';   // 2.87-02: 플랜 명령 판정 한 벌
import { APP_VERSION, _storage, SK , setLaneRoutes, setEquipNumber, getEquipNumber, equipPickOf, myCraneOf } from './utils.js';   // 3.50: 로그인 선택의 호기를 앱 호기로
import { readWorkChoice, saveWorkChoice, clearWorkChoice, setActiveWorkChoice, isFreeRoamer, visibleVoyagesOf, canSeeVoyage, voyagesScopeOf, ownVoyageOf, needsShiftAsk, resolveShift, reshiftChoice, isOffShiftView, markHandLogin, handLoginAt, adminWorkOf, effectiveWorkChoice, inspectorsSeenBy, setAdminWorkReg, isAdminUser, isShiftExempt } from './workChoice.js';   // 3.50: «작업자 / 조회만» 한 벌
import {
  fbSubscribeVoyages, fbSubscribeVoyageBody, fbSubscribeVoyageInfos, fbSubscribeInspectors, fbSetInspector, fbSetInspectorChoice, fbWatchServerOffset,   // 3.50: 작업자/조회만 선택을 명단에 적는다
  fbSubscribeConnection, fbSetInspectorActivity, fbLogoutInspector, fbSubscribePortMis, fbSubscribePilotForecast,
  fbSubscribeStaffList, fbSubscribeDeletedStaff, fbSubscribeDevAccess, fbSubscribeExecView, fbSubscribeStaffOff, fbSubscribeUseReqs, fbSubscribeShipBayDict, fbSubscribeHeartbeat, fbSubscribeYardStatus,
  fbSubscribeMatrixEditors, fbGetAdminGuard, fbReconnect, fbGetConeAllow
, fbSubscribeLaneRoutes, fbSubscribeMirLexicon, fbWriteMirLexicon, fbLogMirMiss } from './firebase.js';   // 3.0: 미르 자체 학습 사전·결산 기록
import { logDeniedAttempt, markSkipDevice } from './accessLog.js';   // 4.69: 막힌 이름의 접속시도를 센다
import AccessLockScreen from './components/AccessLockScreen.jsx';   // 3.76: 접근 오프 자물쇠 화면 · 5.42: 사용 요청서
import { DB_GATE_ENFORCE, dbPassState, onDbPass, dbPassReAdmitNow } from './dbPass.js';
import DbReqScreen from './components/DbReqScreen.jsx';   // 5.56(02c) 잠근 판의 사용 요청서   // 5.56 DB 출입증(1단계는 DB_GATE_ENFORCE=false — 화면을 막지 않는다)
import { useGateNew, isGateNewOn } from './gateSwitch.js';   // 5.71 «출입» 새 장을 고른 기기
import useGateCrown from './useGateCrown.js';
import { pendingUseReqCount } from './useReq.js';   // 5.42: 대기 중인 사용 요청 수(헤더 👑 숫자) — 관리앱 «출입»과 같은 판정 한 벌
import { isOwnerName, isTrustedDeviceFor, lockEntry, OWNER_NAME } from './adminGuard.js';   // V9.11: 관리자 판정 + TallyOne 1.0: 소유자 판정(라우트 게이트)
import { isChief, noIdleLogout, setServerRoles, setDevAccess, setExecView, isExecOnly, canOpenChief, setStaffOff, isStaffOff, lockedNameOf, HIDDEN_STAFF, displayRole } from './staffList.js';     // TallyOne 1.0: 역할 게이트 + 서버 직책 캐시(B-4 선행분 연결) // 1.41: 개발용 접근
import { IDLE_LOGOUT_MS, isIdleLogout } from './inspectorStatus.js';   // V9.13: 30분 무조작 자동 로그아웃
import { parseHash, exitApp, closeHomeSheetIfOpen, setPendingDo } from './backHandler.js';        // TallyOne 1.0: 해시 파서 단일 소스 + 홈 뒤로가기 종료(B-6) · 4.25: 폰 홈 시트가 열려 있으면 뒤로가기는 시트만 닫는다
import { setActivityUser, logActivity, logView, logWork, activityUserName } from './activityLog.js';   // TallyOne 1.3: 활동 로그(로그인·로그아웃·화면 열람)
import HomePage from './pages/HomePage.jsx';
import VoyagePage from './pages/VoyagePage.jsx';
import Ferry1700Alert from './components/Ferry1700Alert.jsx';   // 3.63: 카페리 17시 갱별 주간 작업보고 — 작업 중 검수원 폰
import { isSharedPc, onSharedPc, dropSharedLogin } from './sharedPc.js';   // 5.58-02: 회사 공용 PC
import { dropGuardTokens } from './guardApi.js';
import { readLastPlace, writeLastPlace, clearLastPlace, shutLastPlace, openLastPlace, touchLastPlace, placeHash, resumeVerdict, setPlaceWho, restorePlaceWho, readRelievedSeen, writeRelievedSeen, sweepRelievedSeen } from './lastPlace.js';   // 5.73 마지막 자리(이 폰에만)
import { choiceForResume } from './resumeChoice.js';
import { blockingHolderOf } from './equipHold.js';   // 5.73: 새 판 뒤 자동 재로그인의 호기 판정
import { serverNow } from './workShift.js';
import { isScreenOn, subscribeScreens } from './screenPick.js';
import ResumeBand from './find2/ResumeBand.jsx';
import { consumeUpdateResume, setLiveLogin } from './updateResume.js';   // 3.7-04: 업데이트 새로고침이면 로그인·화면을 되살린다
import LoginPage from './pages/LoginPage.jsx';     // TallyOne 1.0: 로그인 전용 화면 (구 InspectorModal 승격)
import Header from './components/Header.jsx';
import { FrPhotoHost } from './components/BbFrBox.jsx';   // 5.67
import { KeySlotHost } from './components/KeySlotNotice.jsx';   // 5.64: 키자리 한 벌
import AdminCraneHost from './components/AdminCraneHost.jsx';   // 5.85-01
import ModeSwitchSheet from './components/ModeSwitchSheet.jsx';   // 5.26: 관리자로 막힌 자리에서 그 자리 작업자 바꾸기(검수사 본인)
import { canSwitchHere, openModeSwitch } from './modeSwitch.js';
import MirFab from './components/MirFab.jsx';   // 3.41: 떠 있는 미르 — 어느 화면에서든 모든 질문(검수사 2026-09-10)
import { mirMoodEvent, setMirYard } from './mir.js';   // 3.56: 작업 선박을 새로 고르면 미르가 기뻐한다(확정 자리에서 알린다) · 3.69: 야드 상황 재료
import BroadcastMarquee from './components/BroadcastMarquee.jsx';
import GreetingModal from './components/GreetingModal.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { cardIdAt } from './card/cardPeriod.js';   // 5.84 연말 인사 카드 — 기간만 본체가 들고, 판정·화면(card/CardHost)은 필요할 때 받는다
import { fetchPyeongtaekWeather, buildGreetingMessage, saveLoginTime, getLoginTime, clearLoginTime } from './greeting.js';
import FarewellScreen from './components/FarewellScreen.jsx';   // 27.01.006: 로그아웃 마침 화면
import { farewellSnapshot } from './farewell.js';
import { portShowReady } from './portShow.js';
import ContainerDetailModal from './components/ContainerDetailModal.jsx';
import UpdatePrompt from './components/UpdatePrompt.jsx';
import { useAutoCloseVoyages, useChiefInputStamp } from './autoClose.js';   // 5.09: 수석 부재 즉시·수석 접속 시 30분 뒤 앱이 스스로 완료 저장
import ShiftPick from './components/ShiftPick.jsx';   // 4.79: 옛 로그인(조 값 없음)에게 한 번 묻는 창
import { MIR_GOTO_EVENT } from './guideGoto.js';   // 4.40: 미르 [이동] — 다른 화면에서 눌렀으면 그 항차 작업 화면으로
import OwnerOver, { OwnerDoorCtx, useOwnerOver } from './components/OwnerOver.jsx';   // 5.55: 작업 화면 위에 덮는 관리앱 · 작업 줄 👑 의 문
import { lazyScreen, LazyLoading } from './lazyScreen.jsx';   // 4.89 판 C: 화면별 지연 받기
const DataCenterPage = lazyScreen('자료 센터', () => import('./pages/DataCenterPage.jsx'));   // 4.34: 자료 센터 · 4.89: 처음 열 때 받는다
const GlobalSearchPage = lazyScreen('통합검색', () => import('./pages/GlobalSearchPage.jsx'));   // 4.89: 처음 열 때 받는다
const ChiefDashboard = lazyScreen('수석 상황판', () => import('./pages/ChiefDashboard.jsx'));   // 4.89: 처음 열 때 받는다(베이매트릭스·선박 매트릭스 만들기 창도 이 조각에)
const OwnerPage = lazyScreen('관리앱', () => import('./pages/OwnerPage.jsx'));   // 4.63: 관리앱(소유자 전용 화면) · 4.89: 처음 열 때 받는다
const HealthPage = lazyScreen('건강 점검', () => import('./pages/HealthPage.jsx'));  // V8.40: 항차 건강 점검 · 4.89: 처음 열 때 받는다
const FoodPage = lazyScreen('맛집', () => import('./pages/FoodPage.jsx'));       // V8.60: 맛집 수첩+돌림판 · 4.89: 처음 열 때 받는다
//  5.84 — 카드 때의 손 로그인에서만 카드 조각을 받는다. { id, Host } 또는 null. 못 받아도(신호·옛 판 파일) 로그인은 그대로이고 다음 로그인에 다시 본다.
const CARD_CHUNK_MS = 4000;
function seasonCardFor(name) {
  if (!cardIdAt(serverNow())) return Promise.resolve(null);
  let tm;
  const got = import('./card/CardHost.jsx').then(async (m) => { clearTimeout(tm); const id = await m.loginCard(name); return id ? { id, Host: m.default } : null; });
  const late = new Promise((_, no) => { tm = setTimeout(() => no(new Error(`카드 조각을 ${CARD_CHUNK_MS / 1000}초 안에 받지 못함`)), CARD_CHUNK_MS); });
  return Promise.race([got, late]).catch((e) => { clearTimeout(tm); console.warn('[인사 카드] 띄우지 못함:', e && e.message); return null; });
}
const AuxPage = lazyScreen('보조기능', () => import('./pages/AuxPage.jsx'));         // TallyOne 1.0: 보조기능 화면(#/aux — 팀M 구현) · 4.89: 처음 열 때 받는다

// TallyOne 1.0 (K2): 수석 전용 라우트(#/chief·#/search) 접근 차단 안내 화면
function DeniedChiefOnly({ onGoHome }) {
  return (
    <div className="max-w-3xl mx-auto px-3 py-16 text-center text-dim-400">
      <div className="text-5xl mb-4">🔒</div>
      <div className="text-lg font-bold text-dim-100 mb-1">수석 검수사 전용</div>
      <div className="text-sm mb-5">이 화면은 수석·부수석 검수사와 소유자만 열 수 있습니다.</div>
      <button onClick={onGoHome} className="px-4 py-2 bg-ink-800 hover:bg-ink-750 rounded text-dim-100 font-bold">홈으로</button>
    </div>
  );
}

//  4.08: 아직 어느 범위로도 받은 것이 없다(또는 범위가 바뀌어 옛 것을 못 쓴다) — scope '' 는 어떤 voyScope 와도 다르다.
const NO_VOY = Object.freeze({ scope: '', all: Object.freeze({}), keys: new Set(), loaded: false });

export default function App() {
  // TallyOne 1.0 (B-8): 초기 라우트도 해시 파싱으로 — 홈 깜빡임 제거 (단 아래 로그인 강제가 우선)
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  // TallyOne 1.0: 로그인 전에 열려던 딥링크(#/voyage/... 등) — 로그인 후 그 화면으로 보낸다
  const pendingHashRef = React.useRef('');
  //  ★ 4.08 — 항차는 «받은 만큼»만 쥔다(일반 검수원은 뿌리 전체 3.6MB 를 연결마다 다시 받던 것을 끊었다 — 아래 voyScope).
  //    voyState = { scope, all, keys, loaded } — 한 구독이 한 번에 내놓는 한 벌. scope 는 «어느 범위로 받은 것인가» 라서,
  //    범위가 바뀐 렌더(예: [변경] 직후)에는 옛 범위의 것을 쓰지 않는다(아래 liveVoy) — 효과가 도는 사이 «항차를 찾을 수 없습니다» 가 한 프레임 비치던 것(4.08 감사 주의 1)을 같은 렌더에서 막는다.
  const [voyState, setVoyState] = useState(NO_VOY);
  const [inspectors, setInspectors] = useState({});
  const [extraStaff, setExtraStaff] = useState({});
  const [staffOffMap, setStaffOffMap] = useState({});   // 3.76: 접근 오프 명단(소유자는 걸러서 담는다)
  const [useReqTree, setUseReqTree] = useState({});      // 5.42: 사용 요청 목록 — 소유자일 때만 구독한다(헤더 👑 숫자)
  const [useReqErr, setUseReqErr] = useState('');        // 5.43: 그 구독이 실패하면 헤더 👑 에 «!»(조용히 멈추지 않게 — 5.42 검수 결함 ⑦)
  const [dbPassSt, setDbPassSt] = useState(() => dbPassState().state);   // 5.56 DB 출입증 상태(2단계 잠금 판에서 막힌 기기를 자물쇠 화면으로)
  useEffect(() => onDbPass((st) => setDbPassSt((p) => (p === 'blocked' && (st.state === 'login' || st.state === 'asking') ? p : st.state))), []);
  const sharedPc = useSyncExternalStore(onSharedPc, isSharedPc);   // 5.58-02: 회사 공용 PC 로 승인된 컴퓨터인가
  const [reqConeAllow, setReqConeAllow] = useState(null); // 5.43: 콘앱 요청이 대기 중일 때만 허가 목록을 한 번 읽어 이미 열린 기기의 요청을 숫자에서 뺀다(결함 ①)
  const [deniedName, setDeniedName] = useState('');       // 3.76: 오프인 이름으로 로그인을 시도한 사람 — 로그인은 시키지 않고 자물쇠 화면만 보인다
  const [deletedStaff, setDeletedStaff] = useState({});  // M5.74: 퇴사자 마커  // M5.62: 김성일이 추가한 동적 명단
  // V9.11: 관리자 가드 — 종전에는 `inspector === '김성일'` 하드코딩이라 V9.09에서 권한을 넘겨받은
  //   관리자에게 헤더 ⚙(인원 관리 — 지금은 관리앱 아래 탭) 버튼이 아예 안 보였다(인수인계가 실질적으로 반쪽).
  const [adminGuard, setAdminGuard] = useState(null);
  const [devAccessMap, setDevAccessMap] = useState({});   // 1.41: 개발용 접근 명단(렌더 갱신용 — 판정 자체는 staffList 모듈 캐시)
  // V9.13: 무조작 자동 로그아웃 — 마지막 화면 조작 시각(ref: 리렌더 없이 갱신) + 안내 문구
  const lastInputRef = React.useRef(Date.now());
  const [autoLogoutNotice, setAutoLogoutNotice] = useState('');
  const relievedSeenRef = React.useRef(0);   // 4.85: 교대 받음 표시를 이 화면에서 이미 처리한 시각
  //  ★ 3.51 — 조회만인데 쓰는 일을 눌렀을 때 «조용히 아무 일도 안 일어나는» 것을 막는 띠 한 벌.
  //    문지기(firebase.assertCanWork)가 던지기 직전에 이벤트를 쏘고, 호출부가 catch 를 안 하거나 «저장 실패» 로만 말해도 여기서 이유가 보인다.
  const [viewOnlyMsg, setViewOnlyMsg] = useState('');
  useEffect(() => {
    const h = (e) => {
      //  5.26: 쓰는 자리 문지기가 «관리자라서» 막았고 검수사 본인이 배 화면에 있으면 띠 대신 그 자리 호기 창(바꾼 뒤 한 번 더 누른다 — 하던 일은 화면 쪽에서 이미 끝났다).
      if (e && e.type === 'viewOnlyBlocked' && e.detail && e.detail.adminOnly && canSwitchHere()) { const w = e.detail.what || '작업'; Promise.resolve(openModeSwitch(w, { again: true })).then((ok) => { if (ok === true) setTimeout(() => setViewOnlyMsg(`🏗 작업자로 바꿨습니다 — «${w}» 은 아직 기록되지 않았습니다. 한 번 더 눌러 주세요.`), 50); else if (ok === null) setViewOnlyMsg(e.detail.message || ''); }); return; }
      setViewOnlyMsg((e && e.detail && e.detail.message) || '조회만으로 들어와 있습니다 — 보기만 됩니다.');
    };
    window.addEventListener('viewOnlyBlocked', h);
    window.addEventListener('writeNotice', h);   // 3.60-09: 쓰기 층 한 줄 알림(이미 완료된 컨 등)도 같은 띠
    return () => { window.removeEventListener('viewOnlyBlocked', h); window.removeEventListener('writeNotice', h); };
  }, []);
  useEffect(() => { if (!viewOnlyMsg) return undefined; const t = setTimeout(() => setViewOnlyMsg(''), 6000); return () => clearTimeout(t); }, [viewOnlyMsg]);
  // M5.21: PORT-MIS 입출항 데이터 (Chrome 확장이 저장 — 호출부호로 매칭)
  const [portMisData, setPortMisData] = useState({});
  // V9.33: 평택도선사회 도선 예보(수집기 기록) — 선박코드 키
  const [pilotForecast, setPilotForecast] = useState({});
  // V9.36: 터미널 작업 현황(진행률·출항 ETD) — 작업 마무리 시 출항시간 표기용
  /* ★ 2.87 (검수사 지시 2026-08-29) — 미르가 여는 플랜은 **덮개**다. 주소를 바꾸지 않는다.
       «사용자가 원하지 않았는데 위치이동이 됩니다. 홈화면에서 물었으면 홈화면에서 보여주고
         닫아도 홈화면이어야 합니다»
     {voyageKey, mode, what:'bay'|'cargo', bay} | null */
  const [mirPlan, setMirPlan] = useState(null);
  /* ★ 2.87-02 (검수사 2026-08-29) — «여기를 꼭 거쳐야 하나요? 창을 닫으면 여기에 있네요»
       홈 검색창은 무엇을 묻든 통합검색 화면(#/search)으로 **넘겨** 버렸다. 그래서 플랜을 물으면
       ① 화면이 통합검색으로 바뀌고 ② 거기서 컨테이너 목록까지 만들고 ③ 플랜을 닫으면 홈이 아니라
       통합검색에 남았다. 검수사가 «버그가 양하를 인식하고 양하 컨테이너 목록을 만드는것입니다»
       라고 한 것이 ②다 — 열어 달라고 했는데 찾기까지 한 것이다.
     ⇒ 플랜 명령이고 배를 찾을 수 있으면 **아무 데도 가지 않고** 그 자리에서 덮개만 띄운다.
     ⚠ 배를 못 찾으면 종전대로 통합검색으로 넘긴다 — 엉뚱한 배를 여는 것보다 낫다. */
  //   (_voyFromQuery·_askGlobal 은 3.50 부터 visibleVoyages 뒤에 선다 — 보이는 항차에서만 배를 고른다.)

  const [searchInitQ, setSearchInitQ] = useState('');   // 1.69-01: 홈 검색창 질문을 통합검색으로 들고 간다
  // M3.6: 자동 로그인 제거 - 매번 검수원 입력 (TallyOne 1.0: 모달 → 로그인 화면으로 승격)
  const [inspector, setInspector] = useState('');
  //  ★ 3.50 «작업자 / 조회만» — 로그인 뒤 고른 것. null 이면 아직 안 골랐다(선택 화면이 선다). 일반 검수원은 이것이 곧 «내 작업 선박».
  //    검수사 2026-09-15 «저와 수석 그리고 테스터를 제외하곤 모두 본인 작업 선박만 볼수있게 … 로그인후 작업선박 선택후 앱 작동».
  const [workChoice, setWorkChoice] = useState(null);
  const prevChoiceRef = useRef(null);   // 헤더 [변경] 으로 선택 화면을 다시 열었다가 «그대로 두기» 하면 되돌린다
  const rechoiceRef = useRef('');       // 3.50: [변경] 을 누른 사람 이름 — 같은 사람이 다시 고르면 로그인 절차를 다시 타지 않는다(handleSelectInspector 는 deps [] 라 state 를 못 본다)
  //  3.7-04: 업데이트 새로고침으로 되살릴 검수원 — handleSelectInspector 가 준비되면 그것으로 로그인한다.
  const resumeRef = useRef('');
  //  5.77: 오류 화면에서 다시 열 때 맡길 «지금 로그인해 있는 사람». 그리는 중에 적는다 — 자식이 죽는 그림에서도 남는다. 로그아웃을 확인하면 그때부터 없다.
  const loggingOutRef = useRef(false);
  setLiveLogin(loggingOutRef.current ? '' : inspector);
  const holdCheckRef = useRef('');   // 5.73: 새 판 뒤 자동 재로그인 — 접속 목록이 온 뒤 호기 판정을 한 번 거칠 이름
  const [resumeSpot, setResumeSpot] = useState(null);   // 5.73 하던 자리로 — VoyagePage 가 그 화면을 열고 띠가 한 번 뜬다
  const findOn = useSyncExternalStore(subscribeScreens, () => isScreenOn('find'), () => false);
  useEffect(() => { if (!findOn) { clearLastPlace(); setResumeSpot(null); } }, [findOn]);   // 5.73: 새 화면을 끄면 마지막 자리도 지운다
  const [online, setOnline] = useState(true);
  // TallyOne 1.5: 화면 데이터만 새로고침 — 페이지 리로드 없이 실시간 구독 재연결(로그인 유지).
  const [refreshing, setRefreshing] = useState(false);
  const [refreshedAt, setRefreshedAt] = useState(0);
  const handleRefreshData = async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      // TallyOne 1.8-12: 재연결 결과를 확인한다. 끊고 다시 붙이는 동작이라, 못 붙으면
      //   상단 배너가 '오프라인'에 멈춘 채 남는다(2026-08-05 실측). 그걸 조용히 넘기지 않는다.
      const r = await fbReconnect();
      setRefreshedAt(Date.now());
      if (r && r.online === false) {
        alert('데이터 새로고침 — 서버 재연결을 확인하지 못했습니다.\n\n상단에 오프라인 표시가 남아 있으면 화면을 새로고침(F5) 해 주세요.\n오프라인 표시가 남아 있는 동안 저장한 내용은 새로고침하면 사라질 수 있습니다 — 연결이 돌아온 뒤 새로고침해 주세요.');
      }
    } catch (e) {
      console.warn('[새로고침] 재연결 실패', e);   // 조용히 실패하지 않는다(3금지 3번)
      alert('데이터 새로고침 실패 — 네트워크를 확인해 주세요.');
    } finally {
      setRefreshing(false);
    }
  };
  const [globalDetail, setGlobalDetail] = useState(null);
  // M3.6: 인사 모달
  const [greeting, setGreeting] = useState(null);  // {type: 'login', lines, voice, ...}
  const [farewell, setFarewell] = useState(null);   // 27.01.006 마침 화면에 쓸 사본 — 지우기 전에 떠 둔 것만(저장하지 않는다)
  const [seasonCard, setSeasonCard] = useState(null);   // 5.84 연말 인사 카드 { id, name, Host } — 손으로 로그인한 그 사람에게만
  const loginSeqRef = useRef(0);   // 카드 답을 기다리는 사이 로그아웃·다른 로그인이 있었나
  const autoLoginRef = useRef(false);   // 새 판 뒤 자동 재로그인 표시 — handleSelectInspector 가 들어서자마자 거둔다
  const [weather, setWeather] = useState(null);
  const [heartbeat, setHeartbeat] = useState(null);  // V8.40: 수집기 하트비트
  // 1.58: 「오래됨」 배너 폐기(보관소가 정본이라 로컬과 대조할 이유가 없다).
  //   1.60-01: 업로드 결과 통지도 함께 폐기 — 자동 업로드 자체가 없어졌다.

  // TallyOne 1.0: 앱 시작은 항상 로그인 화면(자동 로그인 없음 — 사용자 확정 사양).
  //   원래 열려던 해시는 pendingHashRef에 보관 → 로그인 성공 시 권한 검사 후 그 해시로 진입.
  //   replaceState라 히스토리에 로그인 이전 엔트리가 쌓이지 않는다.
  useEffect(() => {
    //  ★ 3.7-04 — 업데이트가 **스스로** 일으킨 새로고침이면 로그인과 보던 화면을 되살린다.
    //    검수사 «업데이트 마다 자동 로그아웃이 됩니다… 작업중 업데이트 하면 로그인 부터 다 다시해야 합니다».
    //    원인은 캐시가 아니라 이 자리다 — inspector 가 화면 상태뿐이라 reload 한 번에 날아갔다.
    //    맡긴 자리는 sessionStorage(그 탭에서만·60초)라 **앱을 새로 켜면 종전대로 로그인 화면**이고,
    //    폰을 넘겨받은 다음 사람도 로그인부터 한다 — «자동 로그인 없음» 확정 사양은 그대로다.
    const resume = consumeUpdateResume();
    const h = window.location.hash;
    if (resume) {
      //  보던 화면을 pendingHash 에 넣어 두면, 아래 handleSelectInspector 가 종전 로그인 흐름
      //  (활동 로그·역할 게이트·라우팅)을 **그대로 타고** 그 화면으로 데려다 준다.
      const back = resume.hash && !resume.hash.startsWith('#/login') ? resume.hash : '';
      if (back) pendingHashRef.current = back;
      resumeRef.current = resume.inspector;
      return;   // 로그인 화면으로 밀지 않는다 — 아래 효과가 이어 받는다.
    }
    if (h && h !== '#' && h !== '#/' && !h.startsWith('#/login') && !(isSharedPc() && isScreenOn('find'))) pendingHashRef.current = h;   // 공용 PC 는 앞사람이 남긴 주소를 다음 사람에게 넘기지 않는다
    window.history.replaceState(null, '', '#/login');
    setRoute({ name: 'login' });
  }, []);

  useEffect(() => {
    const u2 = fbSubscribeInspectors(setInspectors);
    // TallyOne 1.0 (K5): 서버 직책을 staffList 모듈 캐시에 먼저 밀어 넣고(setServerRoles),
    //   그 다음 state 반영(setExtraStaff) — 순서가 바뀌면 첫 렌더가 옛 직책으로 판정한다.
    const unsub2 = fbSubscribeStaffList((m) => { setServerRoles(m); setExtraStaff(m); });
    // 1.41: 개발용 접근 명단 — 모듈 캐시(setDevAccess)에 밀어 넣고 state 도 갱신한다.
    //   K5 와 같은 이유로 **캐시 먼저**. 순서가 바뀌면 첫 렌더가 옛 명단으로 판정한다.
    const unsubDev = fbSubscribeDevAccess((m) => { setDevAccess(m); setDevAccessMap(m || {}); });
    //  5.54: 임원진 자격 명단 — 개발용과 같이 캐시 먼저(setExecView), 그다음 state(렌더 갱신은 devAccessMap 의존을 같이 탄다).
    const unsubExec = fbSubscribeExecView((m, failed) => { setExecView(m, failed); setDevAccessMap((o) => ({ ...(o || {}), __exec: m || {} })); });
    //  3.76: 접근 온오프 — 캐시 먼저(setStaffOff), 그다음 state. 소유자는 어떤 값이 와도 막지 않는다(잠금 방지).
    const unsubOff = fbSubscribeStaffOff((m) => {
      const clean = {};
      for (const [k, v] of Object.entries(m || {})) { const nm = String((v && v.name) || k).trim(); if (nm && v && !isOwnerName(nm)) clean[nm] = true; }
      setStaffOff(clean); setStaffOffMap(clean);
    });
    const unsub3 = fbSubscribeDeletedStaff(setDeletedStaff);
    const u3 = fbSubscribeConnection(setOnline);
    const u3s = fbWatchServerOffset();   // 4.79: 서버 시각 차이 — 주야 근무조 판정이 기기 시계를 믿지 않는다
    const u4 = fbSubscribePortMis(setPortMisData);  // M5.21: PORT-MIS 데이터
    const u4b = fbSubscribePilotForecast(setPilotForecast);  // V9.33: 도선 예보
    const u4d = fbSubscribeLaneRoutes(setLaneRoutes);       // 1.45: 항로 사전(utils 모듈 캐시)
    const u6 = fbSubscribeHeartbeat(setHeartbeat);  // V8.40: 수집기 하트비트
    const u6y = fbSubscribeYardStatus(setMirYard);   // 3.69: 야드 상황 — 미르 엔진 캐시로(화면 상태 아님 — 다섯 창구가 같은 재료를 본다)
    // M5.88: Firebase 베이사전 구독 — 전역 객체 window.__fbShipBayDict에 저장
    //   shipStructure.js가 이 데이터를 우선 조회 (베이사전 매칭 자동화)
    // M6.94.20: user 소스 매트릭스를 localStorage userBayDict에도 머지
    //   → PC에서 만든 user 매트릭스를 폰에서도 받아서 카고플랜 룩업 가능 (읽기 전용 수신).
    //   원칙 ① 보호: source==='user'(또는 _userOwned) entry만 머지하고,
    //   로컬에 이미 더 최신(updatedAt) user entry가 있으면 덮어쓰지 않는다.
    // V9.05: 베이사전 쓰기 게이트용 권한자 명단 캐시 (bayDictGuard.js가 참조)
    const u7 = fbSubscribeMatrixEditors(list => { window.__gmMatrixEditors = Array.isArray(list) ? list : []; });
    // 2.98-12: 구독이 오기 전 예측(시프팅)이 사전 없이 돌던 경합 제거 — 미러 캐시로 먼저 채운다.
    //   (NSDC 2608N 실측 — 사전에 커버 경계가 있는데도 부팅 직후 카고플랜이 유령 시프팅 16을 그렸다)
    try {
      if (!window.__fbShipBayDict || !Object.keys(window.__fbShipBayDict).length) {
        const _c = localStorage.getItem('gm_fb_baydict_cache');
        if (_c) window.__fbShipBayDict = JSON.parse(_c) || {};
      }
    } catch (e) { /* 캐시가 없으면 구독 도착까지 종전과 동일 — 조용한 실패 아님(아래 이벤트가 갱신을 보장) */ }
    //  ★ 3.0 미르 자체 학습 — 배운 사전을 부팅 즉시 로컬 사본으로 채우고(오프라인·홀드 안), RTDB 구독으로 전 기기 동기화.
    //    nlSearch 는 Firebase 를 모른다 — window.__mirLexicon(읽기) · window.__mirLexiconWrite(쓰기) 두 고리만 여기서 심는다.
    try {
      if (!window.__mirLexicon) { const _m = localStorage.getItem('gm_mir_lexicon'); window.__mirLexicon = _m ? (JSON.parse(_m) || {}) : {}; }
    } catch (e) { window.__mirLexicon = window.__mirLexicon || {}; }
    window.__mirLexiconWrite = (k, e) => { fbWriteMirLexicon(k, e).catch((err) => console.warn('[3.0 미르 학습] 사전 저장 실패', err)); };
    const u8 = fbSubscribeMirLexicon((data) => {
      window.__mirLexicon = data || {};
      try { localStorage.setItem('gm_mir_lexicon', JSON.stringify(data || {})); } catch (e) { /* 용량 — 다음 구독에 다시 */ }
    });
    //  못 알아들은 말 — 세 화면 어디서 물어도 한 벌로 mir_misses/{날짜} 에 남긴다(결산은 클로드가 매일).
    const _onMiss = (ev) => {
      const d = (ev && ev.detail) || {};
      fbLogMirMiss({ q: d.q, key: d.key, at: d.at, who: d.who || activityUserName(), mode: d.mode, voyageKey: d.voyageKey, route: (typeof location !== 'undefined' ? location.hash : '') })
        .catch((err) => console.warn('[3.0 미르 학습] 미학습 기록 실패', err));
    };
    window.addEventListener('gm-mir-miss', _onMiss); window.__mirMissListener = true;   // 3.42: mirModel 이 «리스너가 있다»를 보고 이벤트로 남긴다(없는 콘앱은 REST)
    const u5 = fbSubscribeShipBayDict(data => {
      window.__fbShipBayDict = data || {};
      try { window.dispatchEvent(new Event('gm-fbdict')); } catch (e) { /* 이벤트 미지원 브라우저 — 표시 갱신만 늦어진다 */ }
      // V7.94-07: 콘앱(Firebase 미로드, 같은 오리진)이 읽을 수 있게 localStorage에 미러.
      //   용량 초과(QuotaExceeded) 시 조용히 생략 — 메인 앱 동작에는 영향 없음.
      try { localStorage.setItem('gm_fb_baydict_cache', JSON.stringify(data || {})); } catch (e) { /* skip */ }
      // ── ★ TallyOne 1.58: 보관소가 정본이다 (검수사 확정 2026-08-13) ──
      //   검수사 원문: *"보관소가 정본입니다. 제가 폰으로 수정을 하든 컴으로 수정을 하든
      //     엣지로 하든 크롬으로 하든 모두 같아야 합니다. 보이는것도 같아야 합니다."*
      //
      //   종전 구조: 조회 1순위가 브라우저 localStorage(`master_user_bay_dict_v1`)였다.
      //     그래서 크롬 프로필·엣지·폰마다 사전이 따로였고, 같은 배가 기기마다 다르게 그려졌다.
      //     게다가 V9.05 「오래됨」 배너는 updatedAt 만 비교해 **내용이 같아도** 알렸고
      //     (2026-08-11 「전체 동기화」 한 번에 92건 도장 → 헛경고 96건),
      //     승인은 병합이 아니라 통째 교체라 그 기기에만 있던 수정이 사라졌다. 배너 자체가 오염 경로였다.
      //
      //   새 구조: 조회는 보관소(shipStructure.getFbBayDict)만 본다. 로컬은 오프라인 캐시로만 남는다.
      //   여기서 하는 일은 **유실 방지 한 가지**다 — 이 기기 사본 중 보관소에 **없는** 코드만 올린다.
      //     · 기존 보관소 항목은 건드리지 않는다(신규만, 덮어쓰기 없음).
      //     · 검수사는 폰·크롬·엣지를 한 번씩 열기만 하면 된다. 누를 것이 없다.
      //     · 편집 권한자는 검수사 한 사람뿐이라(bayDictGuard) 남의 사본이 섞일 위험이 없다.
      //   실패해도 조용히 넘기지 않는다 — 콘솔에 남기고 배너로 알린다.
      // ★ TallyOne 1.60-01: **로컬 사본 자동 업로드를 폐기한다** (2026-08-13 사고).
      //   1.58 에서 "유실 방지"로 넣었다 — 이 기기 사본 중 보관소에 없는 것만 올리는 장치였다.
      //   그런데 같은 날 보관소를 108키 → 30키로 정리하자, 로컬에 남아 있던 허상 키 72개를
      //   **그대로 되살렸다**(XINT·ATLA·STAR·DONG·PEGA…). 검수사 화면에 "72건을 보관소에 올렸습니다"가
      //   떴고 보관소는 102키로 되돌아갔다. 유실 방지 장치가 오염 복구 장치가 된 것이다.
      //
      //   근본은 이것이다 — **사본이 정본에 항목을 더하는 것도 정본을 고치는 일이다.**
      //   검수사 확정: *"베이메트릭스 단 하나만이 정본이며 … 사본이 정본을 고칠 수 없습니다."*
      //   새 매트릭스가 필요하면 수석 대시보드 「🧱 베이매트릭스」에서 사람이 만든다(1.60).
      //   그 길이 생겼으므로 자동 업로드는 존재 이유가 없다.
      //
      //   ⚠ 되살리지 마라. 로컬 사본에는 옛 허상·자동 생성본이 섞여 있고, 그것을 걸러낼 방법이
      //     기계에는 없다. 무엇이 정본인지는 검수사만 안다.
    });
    return () => { u2(); u3(); u3s(); u4(); u4b(); u5(); u6(); u6y(); u7(); u8(); window.removeEventListener('gm-mir-miss', _onMiss); unsub2(); unsub3(); unsubDev(); unsubExec(); unsubOff(); };
  }, []);

  //  ★ 4.08 — 이 사람이 서버에서 받을 범위(workChoice.voyagesScopeOf): 자유 열람(수석·부수석·테스터·소유자·개발 열람)은 뿌리 전체, 일반 검수원은 고른 선박 본문 하나, 선택 전에는 항차마다 info 만.
  //    로그인 전 PC(lg 이상)는 로그인 화면 현황판이 컨 수를 세므로 전체, 폰은 info 만. 범위는 문자열이라 호기만 바꿔 저장해도 다시 구독하지 않는다.
  //    직책이 늦게 오면(devAccessMap·extraStaff) 다시 센다 — visibleVoyages 와 같은 잣대.
  const [wideScreen, setWideScreen] = useState(() => { try { return window.matchMedia('(min-width: 1024px)').matches; } catch (e) { return true; } });
  useEffect(() => {
    let mq = null;
    try { mq = window.matchMedia('(min-width: 1024px)'); } catch (e) { return undefined; }
    const h = () => setWideScreen(mq.matches);
    if (mq.addEventListener) mq.addEventListener('change', h); else if (mq.addListener) mq.addListener(h);
    return () => { if (mq.removeEventListener) mq.removeEventListener('change', h); else if (mq.removeListener) mq.removeListener(h); };
  }, []);
  //  4.08-01: 헤더 «검수원 변경»(#/login) — 로그인해 있는 일반 검수원이 로그인 화면을 열면 이름이 없을 때와 같은 범위(모든 선박 목록)로 받는다.
  //    ⚠ 단 **로그인을 확정하는 동안**(loginPicking)은 적용하지 않는다 — handleSelectInspector 는 이름·선택을 먼저 세우고 쓰기 응답을 기다린 뒤에야 주소를 바꾸므로,
  //      그 사이 이 규칙이 남아 있으면 고른 선박 본문 받기가 쓰기 응답 뒤로 밀려 모든 로그인이 느려진다(독립 감사 3차 실측 +0.3초). 주소가 login 을 벗어나면 꺼진다.
  const [loginPicking, setLoginPicking] = useState(false);
  const onLoginRoute = route.name === 'login';
  useEffect(() => { if (!onLoginRoute) setLoginPicking(false); }, [onLoginRoute]);
  const voyScope = useMemo(() => voyagesScopeOf(inspector, workChoice, wideScreen, onLoginRoute && !loginPicking), [inspector, workChoice, wideScreen, onLoginRoute, loginPicking, devAccessMap, extraStaff]);
  useEffect(() => {
    //  콜백이 범위 이름표(voyScope)를 달아 내놓는다 — 이 효과는 범위가 바뀔 때만 다시 돌고 옛 구독은 먼저 끊긴다.
    const put = (all, keys, loaded) => setVoyState({ scope: voyScope, all, keys, loaded: !!loaded });
    if (voyScope === 'all') return fbSubscribeVoyages((v) => put(v, null, true));
    const sub = voyScope.startsWith('body:') ? fbSubscribeVoyageBody : (_k, cb) => fbSubscribeVoyageInfos(cb);
    return sub(voyScope.slice(5), put);
  }, [voyScope]);
  //  voyagesAll = 받은 것 전부(선택 화면 목록용 info 만 있는 항차 포함) → LoginPage·Header 만 본다.
  //  voyages    = 본문이 실제로 들어 있는 항차만(keys 가 null 이면 전부) — 홈·자동삭제·검색 같은 무거운 화면은 본문 없는 항차를 보면 안 된다.
  //  voyagesLoaded = 지금 범위의 첫 한 벌이 왔는가 — 딥링크 #310 가드(V8.27)와 «불러오는 중» 표시가 쓴다.
  const liveVoy = voyState.scope === voyScope ? voyState : NO_VOY;
  const voyagesAll = liveVoy.all;
  const voyagesLoaded = liveVoy.loaded;
  //  5.81: body 범위(고른 배 하나만 받음)는 그 배에 sailMin 이 없을 때만 다른 항차의 info/prevPort 를 읽는다. 도착하면 voyages 를 새로 내 화면을 다시 그린다.
  const [fleetRev, setFleetRev] = useState(0);
  const fleetKey = voyScope.startsWith('body:') && needsPrevPortFleet(liveVoy.all[voyScope.slice(5)]) ? voyScope.slice(5) : '';
  useEffect(() => (fleetKey ? watchPrevPortFleet(fleetKey, () => setFleetRev((x) => x + 1)) : undefined), [fleetKey]);
  const voyages = useMemo(() => {
    if (!liveVoy.keys) return liveVoy.all;
    const o = {};
    for (const k of liveVoy.keys) if (liveVoy.all[k]) o[k] = liveVoy.all[k];
    return o;
  }, [liveVoy, fleetRev]);
  //  5.80: 앞 항구(인천) 걸리는 시간을 빌릴 전체 항차 — 홈·항차 화면·미르가 같은 글을 내게(새 읽기 없음, 받아 둔 것).
  useMemo(() => notePrevPortFleet(liveVoy.all), [liveVoy]);

  //  5.46 미르 → 솜이 — 자유 열람 이름(isFreeRoamer)으로 로그인해 전체 항차를 받는 기기만(로그인 화면 제외) 10분마다 조용히 세관 자료 부탁(somiAsk.js · 판정 utils.somiNeedOf). 화면에는 아무것도 없다.
  const somiOn = !!inspector && isFreeRoamer(inspector) && !isExecOnly(inspector) && !onLoginRoute && voyScope === 'all' && voyagesLoaded;
  const somiVoyRef = useRef(null);
  useEffect(() => { somiVoyRef.current = somiOn ? voyagesAll : null; }, [somiOn, voyagesAll]);
  useEffect(() => {
    if (!somiOn) return undefined;
    let t = null;
    const tick = () => {
      const v = somiVoyRef.current;
      if (v) import('./somiAsk.js').then((m) => m.runSomiAsk(v)).catch((e) => console.warn('[미르→솜이] 모듈 못 불러옴', e && e.message));
    };
    const first = setTimeout(tick, 20000);                 // 첫 화면이 다 그려진 뒤에
    t = setInterval(tick, 10 * 60 * 1000);
    return () => { clearTimeout(first); clearInterval(t); };
  }, [somiOn]);

  useEffect(() => {
    let alive = true;
    fbGetAdminGuard().then(g => { if (alive) setAdminGuard(g); }).catch((e) => console.warn('[관리자 가드 읽기] 못 했어요(무해):', e && e.message));
    return () => { alive = false; };
  }, [inspector]);
  //  4.63-03 — 폰 알림을 켜 둔 기기는 로그인 뒤 토큰을 조용히 갱신한다(죽은 토큰을 사람이 되살리지 않게). 켠 적 없는 기기는 아무 일도 안 한다.
  //    앱을 닫지 않고 켜 둔 폰은 다시 볼 때·신호가 돌아올 때 확인한다(차례와 무게는 push.recheckPush 가 가린다).
  useEffect(() => {
    if (!inspector) return undefined;
    const no = (e) => console.warn('[push] 갱신 모듈 못 불러왔어요:', e && e.message);
    import('./push.js').then((m) => m.refreshPushIfOn(inspector)).catch(no);
    const seen = () => { if (document.visibilityState === 'visible') import('./push.js').then((m) => m.recheckPush(inspector)).catch(no); };
    document.addEventListener('visibilitychange', seen); window.addEventListener('online', seen);
    return () => { document.removeEventListener('visibilitychange', seen); window.removeEventListener('online', seen); };
  }, [inspector]);
  // TallyOne 1.0 (K2): 라우트 게이트 — 수석(부수석 포함) 또는 소유자만 #/chief·#/search
  // 1.41: 판정을 canOpenChief 한 곳으로 모았다(종전엔 네 곳이 각자 했고 서로 달랐다).
  //   devAccessMap 을 의존성에 넣어 명단이 바뀌면 다시 그린다 — 모듈 캐시만 바뀌면 렌더가 안 돈다.
  const chiefOrOwner = useMemo(
    () => canOpenChief(inspector, isOwnerName(inspector)),
    [inspector, devAccessMap, extraStaff],   // 3.50-01: 서버 직책(테스터)이 늦게 와도 다시 센다 — visibleVoyages 와 같은 잣대(감사 ⑪)
  );
  //  ★ 3.50 — 이 사람이 보는 항차: 자유 열람(수석·부수석·테스터·소유자)은 전부, 일반 검수원은 고른 선박 하나. 홈·통합검색·미르·건강점검·보조기능·항차 화면이 전부 이것을 받는다(한 자리).
  const visibleVoyages = useMemo(() => visibleVoyagesOf(workChoice, inspector, voyages), [workChoice, inspector, voyages, devAccessMap, extraStaff]);   // 3.50-01: 서버 직책(테스터 등)이 늦게 오면 다시 센다
  //  2.87-02 홈 검색창 플랜 명령 — 3.50: 배는 **보이는 항차**에서 고른다(검수원이 남의 배 플랜을 물으면 못 찾은 것으로 통합검색으로 넘어간다 — 조용히 무응답이 아니다).
  const _voyFromQuery = React.useCallback(
    (q) => pickVoyageKey(q, Object.keys(visibleVoyages || {}), (k) => visibleVoyages[k]?.info?.vsl, (k) => visibleVoyages[k]?.info),
    [visibleVoyages]);
  const _askGlobal = React.useCallback((q) => {
    const text = typeof q === 'string' ? q : '';
    const cmd = parseViewCommand(text);
    if (cmd) {
      const vk = _voyFromQuery(text);
      if (vk) { setMirPlan({ voyageKey: vk, mode: cmd.mode, what: cmd.what, bay: cmd.bay }); return; }
    }
    setSearchInitQ(text); navigate('search');
  }, [_voyFromQuery]);

  // 1.58: handleApproveBayDictSync 삭제 — 보관소가 정본이라 승인·반영 절차 자체가 없다.

  // TallyOne 1.0 (B-12): 해시 → 라우트 동기화는 parseHash 단일 파서만 쓴다
  useEffect(() => {
    const sync = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  // TallyOne 1.0 (B-6): 홈 뒤로가기 — 종전에는 홈 진입마다 pushState를 무조건 반복해
  //   가짜 엔트리가 무한 누적됐다. 이제 가드 엔트리(gmHomeGuard)를 1개만 유지하고,
  //   홈에서 뒤로가면 종료 확인 → 확인 시 exitApp, 취소 시 가드 재장전.
  useEffect(() => {
    if (route.name !== 'home' || !inspector) return;
    if (!(window.history.state && window.history.state.gmHomeGuard)) {
      window.history.pushState({ gmHomeGuard: true }, '', '#/');
    }
    const handler = () => {
      const h = window.location.hash;
      if (h && h !== '#' && h !== '#/') return;   // 다른 라우트로의 정상 이동은 통과
      //  4.25: 폰 홈의 배 전체화면 시트가 열려 있으면 뒤로가기는 시트만 닫는다(종료 확인을 띄우지 않고 가드만 다시 장전) — 4.24 홈엔 시트가 없었다.
      if (closeHomeSheetIfOpen()) { window.history.pushState({ gmHomeGuard: true }, '', '#/'); return; }
      const okExit = window.confirm('TallyOne 검수앱을 종료할까요?');
      if (okExit) exitApp();
      else window.history.pushState({ gmHomeGuard: true }, '', '#/');
    };
    window.addEventListener('popstate', handler);
    return () => window.removeEventListener('popstate', handler);
  }, [route.name, inspector]);

  //  ★ 3.50 — «조회만» 문지기(isViewOnlyNow)는 App 이 들고 있는 workChoice 를 1순위로 본다(모듈 캐시).
  //    localStorage 만 보면 KST 자정·[검수원 변경] 뒤 meToday 가 남으로 바뀐 경우·저장 실패에서 조회만이 작업자로 둔갑한다(3.50 감사 지적).
  //  ★ 5.20 관리자 작업 선박 — 관리자 본인이 이 조에 호기 검수원으로 등록된 배(adminWorkOf · craneCrew 한 벌)를 보고 있으면 작업자이면서 관리자(effChoice mode 'work').
  //    그 밖의 배는 관리자뿐. 문지기 캐시는 렌더 중에 바로 세운다 — 등록 직후 같은 렌더에서 보고 창이 막히지 않게(효과는 한 박자 늦다). 조가 바뀌는 것을 따라가려고 1분마다 다시 잰다.
  const [awTick, setAwTick] = useState(0);
  useEffect(() => { const id = setInterval(() => setAwTick((x) => x + 1), 60000); return () => clearInterval(id); }, []);
  const adminWork = useMemo(() => (workChoice && workChoice.mode === 'admin' ? adminWorkOf(inspector, voyagesAll) : null), [workChoice, inspector, voyagesAll, awTick]);   // eslint-disable-line react-hooks/exhaustive-deps
  const viewingKey = route.name === 'voyage' ? route.voyageKey : '';
  const effChoice = useMemo(() => effectiveWorkChoice(workChoice, adminWork, viewingKey), [workChoice, adminWork, viewingKey]);
  setActiveWorkChoice(effChoice); setAdminWorkReg(adminWork);
  useEffect(() => { setActiveWorkChoice(effChoice); setAdminWorkReg(adminWork); }, [effChoice, adminWork]);
  //  5.67-01: 작업 보고와 같은 답(utils.myCraneOf) — 등록한 뒤 이 배에서 다른 호기를 골랐으면 그 호기, 미리 적은 다음 조는 그 조가 시작하면 등록, 남에게 넘겨준 호기는 아니다
  const awEquip = useMemo(() => {
    if (!effChoice || !effChoice.adminWork) return '';
    const m = myCraneOf((voyagesAll[effChoice.voyageKey] || {}).info, inspector, equipPickOf(effChoice.voyageKey, inspector));
    return m.equip || (effChoice.equip !== m.gone ? effChoice.equip : '');
  }, [effChoice, voyagesAll, inspector, awTick]);   // eslint-disable-line react-hooks/exhaustive-deps — awTick: 조가 시작하는 시각을 따라간다
  const awEqSig = effChoice && effChoice.adminWork ? `${effChoice.voyageKey}|${awEquip}` : '';
  const adminRegSig = adminWork ? `${adminWork.voyageKey}|${adminWork.equip}|${adminWork.shift}` : '';
  useEffect(() => { clearViewCrane('reg'); }, [inspector, adminRegSig]);   // 5.76: 등록·관리자로 돌아가기·조·이름이 바뀌면 «호기 보기»를 끝낸다
  //  5.20: 작업 선박 화면에 들어오면 헤더·완료·보고가 쓰는 기기 호기를 등록된 호기로 맞춘다(다른 검수원이 호기를 고른 것과 같다).
  useEffect(() => {
    if (!effChoice || !effChoice.adminWork || !effChoice.equip) return;
    if (getEquipNumber() === awEquip) return;
    setEquipNumber(awEquip);
    try { window.dispatchEvent(new CustomEvent('equipChanged', { detail: awEquip })); } catch (e) { console.warn('[5.20] 호기 바뀜 알림 실패', e); }
  }, [awEqSig]);   // eslint-disable-line react-hooks/exhaustive-deps — 등록(배·호기)이 바뀔 때만 맞춘다. 남의 완료로 voyages 가 바뀔 때마다 헤더 호기 변경을 덮던 것(감사 5.20)
  //  5.20: 수석 상황판·작업자 명단 — 관리자가 작업 선박을 가진 조 동안은 그 배·그 호기 작업자로, 없으면 종전대로 관리자(작업중 아님). 바뀔 때만 적는다.
  const awSigRef = useRef('');
  useEffect(() => {
    if (!inspector || !workChoice || workChoice.mode !== 'admin') { awSigRef.current = ''; return; }
    const sig = adminWork ? `${adminWork.voyageKey}|${adminWork.equip}|${adminWork.shift}` : '-';
    if (awSigRef.current === sig) return;
    const prev = awSigRef.current; awSigRef.current = sig;
    if (!prev && sig === '-') return;   // 처음 들어와 작업 선박이 없으면 로그인 때 적은 관리자 그대로
    fbSetInspectorChoice(inspector, adminWork ? { mode: 'work', voyageKey: adminWork.voyageKey, equip: adminWork.equip, shift: adminWork.shift } : { mode: 'admin' })
      .catch((e) => { awSigRef.current = prev || '?'; console.warn('[5.20] 관리자 작업 선박 명단 기록 실패 — 1분 뒤 다시', e); });
  }, [inspector, workChoice, adminWork, awTick]);   // awTick — 실패했으면 1분 뒤 다시 적는다
  useEffect(() => { sweepRelievedSeen(); }, [sharedPc]);   // 공용 PC: 앞 판이 남긴·공용으로 바뀌며 남은 «본 표시» 이름 칸
  //  ★ 4.85 교대 받음 — 내 명단 줄에 다른 사람이 남긴 relievedAt 이 새것이고 내 기기 호기가 그 호기면 호기를 놓고 다시 고르라고 알린다.
  //    본 표시는 기기에 기억한다(같은 표시를 두 번 처리하지 않는다). 20분 넘은 표시는 낡은 것으로 보고 무시한다.
  useEffect(() => {
    const me = inspector && inspectors ? inspectors[inspector] : null;
    const at = Number(me && me.relievedAt) || 0;
    if (!at) return;
    //  5.67-01 (02b): 폰을 20분 넘게 닫아 뒀어도, 고른 뒤 그 호기를 넘겨준 것이 기록에 남아 있으면 처리한다
    if (Date.now() - at > 20 * 60000 && myCraneOf((voyagesAll[me.relievedVoyage] || {}).info, inspector, equipPickOf(me.relievedVoyage, inspector)).gone !== me.relievedEquip) return;
    if (me.relievedVoyage && workChoice && workChoice.voyageKey && me.relievedVoyage !== workChoice.voyageKey) return;   // 다른 항차에서 고른 호기는 건드리지 않는다
    let seen = relievedSeenRef.current;   // 저장소를 못 써도 이 화면이 열려 있는 동안은 같은 표시를 두 번 처리하지 않는다
    try { seen = Math.max(seen, readRelievedSeen(inspector)); } catch (e) { console.warn('[4.85] 교대 표시 기억 읽기 실패', e); }
    if (at <= seen) return;
    relievedSeenRef.current = at;
    try { writeRelievedSeen(inspector, at); } catch (e) { console.warn('[4.85] 교대 표시 기억 쓰기 실패', e); }
    if (getEquipNumber() !== me.relievedEquip) return;   // 이미 다른 호기를 골랐다 — 건드리지 않는다
    setEquipNumber('', { voyageKey: me.relievedVoyage, by: inspector, gone: true });   // 5.67-01: 고른 기록에도 넘겨줬다고 남긴다
    try { window.dispatchEvent(new CustomEvent('equipChanged', { detail: '' })); } catch (e) { console.warn('[4.85] 호기 바뀜 알림 실패', e); }
    //  5.23-03 — 헤더에서 남이 쥔 호기를 골라 이유를 고르면 그 이유대로 알린다(검수사 2026-11-25 05:25 «교대인지 장비교체인지 아니면 2호기 사용자가 잘못누르고 사용하는건지»).
    const _rb = me.relievedBy || '다른 검수원', _re = me.relievedEquip;
    setViewOnlyMsg(me.relievedWhy === 'swap' ? `${_rb} 님이 ${_re} 로 왔습니다(장비 교체). 지금 쓰는 호기를 다시 골라 주세요.`
      : me.relievedWhy === 'mistake' ? `${_rb} 님이 ${_re} 는 본인 호기라고 했습니다. 호기를 확인해 다시 골라 주세요.`
      : `${_rb} 님이 ${_re} 를 이어받았습니다. 호기를 다시 골라 주세요.`);
  }, [inspectors, inspector, workChoice]);
  //  ★ 5.67-01 (02b) 새로고침·재로그인 — 기억한 호기로 들어온 뒤 그 배 등록이 오면 작업 보고와 같은 판정(utils.myCraneOf)으로 한 번 맞춘다.
  //    그 사이 남에게 넘겨줬거나 등록이 더 늦으면 고른 호기로 되살리지 않는다. 고른 기록이 없거나 아직 살아 있으면 종전 그대로다.
  //    열려 있는 화면은 조가 바뀌어 미리 적은 등록이 이기는 때(m.turn)만, 그 작업 배를 보고 있을 때만 맞춘다 — 다른 배로 가서 고른 호기를 되돌리지 않는다. 돌아오면 그때 맞춘다.
  const backRef = useRef('');
  const backInfo = workChoice && workChoice.voyageKey ? (voyagesAll[workChoice.voyageKey] || {}).info : null;
  useEffect(() => {
    const vk = workChoice && workChoice.voyageKey;
    if (!inspector || !vk || !backInfo) return;
    const back = backRef.current === `${inspector}|${vk}`; backRef.current = '';
    const pick = equipPickOf(vk, inspector), m = myCraneOf(backInfo, inspector, pick);
    if (!pick || (!back && !(m.turn && viewingKey === vk)) || (!m.gone && (m.src !== 'reg' || m.equip === getEquipNumber()))) return;
    if (m.gone) setEquipNumber('', { voyageKey: vk, by: inspector, gone: true });
    const kept = m.equip ? null : readWorkChoice(inspector);
    const eq = m.equip || (kept && kept.voyageKey === vk && kept.equip) || '';   // 등록이 없으면 로그인 때 고른 호기
    setEquipNumber(eq);
    try { window.dispatchEvent(new CustomEvent('equipChanged', { detail: eq })); } catch (e) { console.warn('[5.67-01] 호기 바뀜 알림 실패', e); }
    const next = { ...workChoice, equip: eq }; setWorkChoice(next);
    fbSetInspectorChoice(inspector, next).catch((e) => console.warn('[5.67-01] 명단 호기 고침 실패', e));   // 들어올 때 옛 호기로 적은 명단 줄
  }, [inspector, workChoice, backInfo, awTick, viewingKey]);
  useEffect(() => {
    if (!inspector || !workChoice || staffOffMap[inspector]) return;   // 3.76: 접근 오프(자물쇠로 덮인 동안)는 «작업중» 으로 쓰지 않는다 — 온이 되면 이 효과가 다시 돌아 바로 적는다 // 3.50: 아직 작업자/조회만을 안 고른 사람(선택 화면)은 활동을 안 적는다 — 적으면 «작업중» 으로 센다
    const tick = () => {
      const voyageKey = route.name === 'voyage' ? route.voyageKey : null;
      const mode = route.name === 'voyage' ? (route.mode || null) : null;
      fbSetInspectorActivity(inspector, voyageKey, mode).catch((e) => console.warn('[작업 활동 기록] 못 했어요(무해):', e && e.message));
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, [inspector, workChoice, route, staffOffMap, adminRegSig]);   // 5.20: 관리자 작업 선박 등록이 바뀌면 바로 다시 적는다

  //  ★ 5.09: 수석 화면 조작 시각 기록 · 마친 항차 자동 완료 저장 — 판정은 utils.autoCloseTimingOf/autoCloseDecision 한 벌, 실행은 src/autoClose.js.
  useChiefInputStamp(inspector);
  useAutoCloseVoyages({ voyagesAll, inspectors, inspector, heartbeat });
  //  5.20 관리자 투명 — 다른 검수원 화면에는 호기를 넣지 않은 소유자 줄을 뺀 명단을 넘긴다(workChoice.inspectorsSeenBy 한 벌).
  const ownerDevice = useMemo(() => { try { return isTrustedDeviceFor(adminGuard, OWNER_NAME); } catch (e) { console.warn('[5.22-02] 소유자 기기 판정 실패', e); return false; } }, [adminGuard, sharedPc]);   // 5.22-02: 검수사 기기면 로그인 화면에 검수사 이름이 보인다
  const inspectorsView = useMemo(() => inspectorsSeenBy(inspectors, inspector, ownerDevice), [inspectors, inspector, ownerDevice]);

  // TallyOne 1.3: 화면 열람 기록 — 라우트 변경마다 1건(30초 중복 생략은 activityLog가 처리).
  //   voyage는 VoyagePage가 탭·모드까지 붙여 기록하므로 여기서 빼고(이중 기록 방지), login도 제외.
  useEffect(() => {
    if (!inspector || staffOffMap[inspector]) return;   // 3.76: 자물쇠로 덮인 동안은 열람 기록을 남기지 않는다
    if (route.name === 'login' || route.name === 'voyage') return;
    logView({ route: route.name });
  }, [inspector, route.name, staffOffMap]);

  //  3.76: 자물쇠로 덮이는 순간 읽던 음성을 끊는다(미르 화면이 내려가도 말이 이어지지 않게). 덮개가 걷히면 아무 일도 없다.
  useEffect(() => {
    if (!lockedNameOf(staffOffMap, inspector, deniedName)) return;
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { console.warn('[3.76] 음성 정지 실패', e); }
  }, [staffOffMap, inspector, deniedName]);

  // TallyOne 1.0: 로그인 화면 강제(자동 로그아웃·로그아웃 완료 시) — replaceState라 스택에 안 쌓임
  const forceLoginScreen = useCallback(() => {
    window.history.replaceState(null, '', '#/login');
    setRoute({ name: 'login' });
  }, []);

  // ── V9.13(2026-07-27): 30분 무조작 자동 로그아웃 (사용자 요청) ───────────────
  //   왜: 로그인해 두고 앱을 만지지 않아도 30초 하트비트 때문에 계속 '로그인/작업중'으로 남았다.
  //   기준은 화면 조작(터치·클릭·키·스크롤). 조작이 30분 없으면 그 기기에서 스스로 로그아웃하고
  //   로그인 화면을 띄운다. 작업 기록은 그대로 남는다(로그아웃 마킹만).
  useEffect(() => {
    if (!inspector) return;
    /*  3.25: 수석·부수석·테스터는 자동 로그아웃 대상이 아니다 — 검수사 확정 2026-09-07
        «이렇게 하면 됩니다. 일반 검수원들만 로그아웃되게» · «수석은 하루종일 화면만 볼텐데».
        활동으로 세는 것이 pointerdown·keydown·touchstart·wheel·scroll 다섯뿐이라
        보기만 하는 수석에게는 하나도 안 일어난다(2026-09-07 실검수 중 두 번 쫓겨났다).
        원 목적(«로그인해 두고 안 만져도 작업중으로 남는다»)은 inspectorStatus 의
        신선도 판정(1.3-01)이 이미 달성했다. 일반 검수원은 종전 그대로 둔다 —
        검수사 «검수원은 어차피 30분이상 작업안할때는 휴식시간이나 식사시간일테니». */
    if (noIdleLogout(inspector)) return;
    lastInputRef.current = Date.now();
    const mark = () => { lastInputRef.current = Date.now(); };
    const evs = ['pointerdown', 'keydown', 'touchstart', 'wheel', 'scroll'];
    evs.forEach(e => window.addEventListener(e, mark, { passive: true, capture: true }));
    const check = () => {
      if (!isIdleLogout(lastInputRef.current)) return;
      // TallyOne 1.3: 자동 로그아웃 기록 — 사용자 이름이 지워지기 전에 남긴다(fire-and-forget)
      loginSeqRef.current += 1;   // 27.01.006: 기다리던 로그인 답은 버린다
      logActivity('logout', { via: 'idle' });
      setActivityUser('');
      fbLogoutInspector(inspector).catch((e) => console.warn('[로그아웃 표시] 못 했어요(무해):', e && e.message));
      clearLoginTime();
      _storage.set(SK.activeInspector, '');
      touchLastPlace(lastInputRef.current); setPlaceWho(''); setResumeSpot(null);   // 5.73: 때는 마지막으로 만진 때
      setInspector('');
      prevChoiceRef.current = null; rechoiceRef.current = '';   // 3.50: 선택 화면을 띄운 채 잠들었어도 재로그인은 로그인이다(오늘 고른 선박은 localStorage 에 남아 다시 안 묻는다)
      setAutoLogoutNotice(`${Math.round(IDLE_LOGOUT_MS / 60000)}분 동안 사용이 없어 자동 로그아웃됐습니다. 이름을 다시 선택하세요.`);
      forceLoginScreen();   // TallyOne 1.0: 모달 대신 로그인 화면으로
    };
    const id = setInterval(check, 30000);
    // 폰이 잠겨 타이머가 멈췄다 돌아오는 경우 — 화면 복귀 즉시 한 번 더 검사
    const onVis = () => { if (document.visibilityState === 'visible') check(); };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      evs.forEach(e => window.removeEventListener(e, mark, { capture: true }));
      document.removeEventListener('visibilitychange', onVis);
      clearInterval(id);
    };
  }, [inspector, forceLoginScreen]);

  //  5.73: 새 판 뒤 자동 재로그인은 목록이 오기 전이라 호기 임자를 모른다 — 목록이 온 뒤 «하던 자리로» 와 같은 판정(blockingHolderOf)을 한 번 거친다.
  useEffect(() => {
    if (!holdCheckRef.current || !inspector || !workChoice || !voyagesLoaded || !Object.keys(inspectors || {}).length) return;
    const who = holdCheckRef.current; holdCheckRef.current = '';
    const vk = workChoice.voyageKey, eq = getEquipNumber();
    if (who !== inspector || workChoice.mode !== 'work' || !vk || !eq) return;
    const holder = blockingHolderOf(inspectors, ((voyages || {})[vk] || {}).info, vk, eq, inspector, serverNow(), workChoice.shift || '');
    if (!holder) return;
    setEquipNumber('', { voyageKey: vk, by: inspector, gone: true });
    window.dispatchEvent(new CustomEvent('equipChanged', { detail: '' }));
    const next = saveWorkChoice({ ...workChoice, equip: '' }) || { ...workChoice, equip: '' };
    setActiveWorkChoice(next); setWorkChoice(next);
    setResumeSpot((o) => (o ? { ...o, kind: 'held', equip: eq, heldBy: holder, band: false } : o));
    fbSetInspectorChoice(inspector, next).catch((e) => console.warn('[5.73] 명단 호기 고침 실패', e));
  }, [inspector, workChoice, voyagesLoaded, inspectors, voyages]);

  //  5.73: 앱이 숨거나 닫힐 때 마지막 자리의 때를 새로 적는다(자동 로그아웃 대상은 마지막으로 만진 때 · 수석은 지금).
  useEffect(() => {
    if (!inspector || !findOn) return undefined;
    const put = () => touchLastPlace(noIdleLogout(inspector) ? Date.now() : lastInputRef.current);
    const onHide = () => { if (document.visibilityState === 'hidden') put(); };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', put);
    return () => { document.removeEventListener('visibilitychange', onHide); window.removeEventListener('pagehide', put); };
  }, [inspector, findOn]);
  //  5.73: 배 화면이 «지금 여기» 를 알려 주면 고른 역할·작업 선박·호기를 붙여 이 폰에 적는다. 새 화면을 켠 폰에서만 VoyagePage 에 넘긴다.
  const onSpot = useCallback((sp) => {
    if (!inspector || !workChoice) return;
    writeLastPlace({ name: inspector, voyageKey: sp.voyageKey, mode: sp.mode, screen: sp.screen, vsl: sp.vsl || '', doneAt: sp.doneAt || 0,
      choice: { mode: workChoice.mode, voyageKey: workChoice.voyageKey || '', equip: getEquipNumber() || '', shift: workChoice.shift || '', offShift: !!workChoice.offShift }, ...(isAdminUser(inspector) ? { hand: handLoginAt() } : {}) });   // hand 는 관리자 이름만 쓴다
    setResumeSpot((o) => (o && o.band && sp.doneAt > o.seq ? { ...o, band: false } : o));   // 컨 한 대를 확인하면 띠를 닫는다
  }, [inspector, workChoice]);

  //  5.58-02 — 쓰는 도중 이 컴퓨터가 공용 PC 로 바뀌면 개인 기기일 때 열어 둔 로그인을 닫는다(비밀번호 없이 이어지지 않게). 처음부터 공용이면 아무 일도 안 한다.
  const closeSharedLogin = (via) => {   // 공용 PC 의 앞 로그인 닫기(여기와 로그인 화면에서 이름을 새로 고를 때)
    loginSeqRef.current += 1;   // 27.01.006: 기다리던 로그인 답은 버린다
    dropSharedLogin();
    touchLastPlace(lastInputRef.current); setPlaceWho('');   // 공용 PC: 앞사람 자리는 남기고 읽는 문만 닫는다
    setResumeSpot(null);
    if (!inspector) return;
    logActivity('logout', { via });
    setActivityUser('');
    fbLogoutInspector(inspector).catch((e) => console.warn('[로그아웃 표시] 못 했어요(무해):', e && e.message));
    setInspector(''); setActiveWorkChoice(null); setWorkChoice(null); prevChoiceRef.current = null; rechoiceRef.current = '';
  };
  //  공용 PC 에서 비밀번호가 있는 사람이 검수원 변경 화면(#/login)에 들어서면 그 순간 나간다 — 헤더 단추·주소·뒤로/앞으로 어느 길이든(뒤로 가도 앞 사람 화면이 열리지 않게).
  //    들어설 때만 본다 — 로그인하는 동안에도 주소는 #/login 이라 이름이 바뀔 때 보면 스스로 나가 버린다. 비밀번호 정보를 못 읽었으면 있는 것으로 본다.
  useEffect(() => {
    if (onLoginRoute && inspector && isSharedPc() && (!adminGuard || lockEntry(adminGuard, inspector)?.pwHash)) closeSharedLogin('loginScreen');
  }, [onLoginRoute]);   // eslint-disable-line react-hooks/exhaustive-deps
  const sharedWasRef = useRef(sharedPc);
  useEffect(() => {
    const was = sharedWasRef.current;
    sharedWasRef.current = sharedPc;
    if (sharedPc && !was) clearLastPlace();   // 5.73: 공용 PC 에는 마지막 자리를 남기지 않는다
    if (!sharedPc || was || !inspector) return;
    closeSharedLogin('sharedPc');
    setAutoLogoutNotice('이 컴퓨터가 공용 PC로 등록되어 로그아웃했습니다. 이름을 다시 선택하세요.');
    forceLoginScreen();
  }, [sharedPc]);   // eslint-disable-line react-hooks/exhaustive-deps

  //  ★ 3.76: 접근 오프 — 오프인 이름으로 로그인을 시도했던 사람은 온이 되면 자물쇠가 걷히고 로그인 화면으로 돌아온다.
  //    (로그인해 있던 사람은 로그아웃하지 않는다 — 오프 동안 자물쇠 화면이 덮고, 온이 되면 하던 화면이 그대로 보인다. 아래 early return 참조.)
  useEffect(() => {
    if (deniedName && !staffOffMap[deniedName]) setDeniedName('');
  }, [deniedName, staffOffMap]);

  //  ★ 5.42: 사용 요청 목록은 소유자만 구독한다(요금 — 다른 사람은 이 자리를 읽지 않는다). 헤더 👑 의 빨간 숫자가 이 목록을 센다.
  //    검수사 2026-12-06 17:57 «검수앱 관리자 마크에 알림수를 보여줄수 있나요?» · «요청이 있을때만 보여지게 처리하면 사라지고».
  useEffect(() => {
    if (!isOwnerName(inspector)) { setUseReqTree({}); setUseReqErr(''); return undefined; }
    try { return fbSubscribeUseReqs(inspector, (t) => { setUseReqTree(t); setUseReqErr(''); }, (e) => setUseReqErr(String((e && e.message) || e) || '구독 실패')); }
    catch (e) { console.warn('[5.42] 사용 요청 목록 구독 실패', e); setUseReqErr(String((e && e.message) || e) || '구독 실패'); return undefined; }
  }, [inspector]);
  //  5.43: 대기 중인 콘앱 요청 기기 목록이 바뀔 때만 허가 목록(cone_allow — 작다)을 한 번 읽는다. 못 읽으면 숫자는 요청을 다 센다(빼지 않는 쪽이 안전).
  const coneWaitKeys = isOwnerName(inspector) && !isGateNewOn() ? Object.keys((useReqTree && useReqTree.cone) || {}).filter((k) => useReqTree.cone[k] && useReqTree.cone[k].st === 'wait').sort().join(',') : '';
  useEffect(() => {
    if (!coneWaitKeys) { setReqConeAllow(null); return undefined; }
    let alive = true;
    fbGetConeAllow(inspector).then((m) => { if (alive) setReqConeAllow(m); }, (e) => { console.warn('[5.43] 콘앱 허가 목록 읽기 실패 — 헤더 숫자는 콘앱 요청을 다 센다', e); if (alive) setReqConeAllow(null); });
    return () => { alive = false; };
  }, [coneWaitKeys, inspector]);
  const oldReqCount = useMemo(
    () => (isOwnerName(inspector) ? pendingUseReqCount(useReqTree, { staffOff: staffOffMap, skip: [inspector, ...HIDDEN_STAFF], deleted: deletedStaff, coneAllow: reqConeAllow || undefined }) : 0),
    [inspector, useReqTree, staffOffMap, deletedStaff, reqConeAllow]);
  //  5.71 — 새 출입 장을 고른 소유자 기기만 👑 = 창구 waitN + 이름 요청(3분마다·돌아올 때). 그 밖은 위의 지금 셈 그대로
  const gateNew = useGateNew();
  const gateCrown = useGateCrown({ on: gateNew && isOwnerName(inspector), useTree: useReqTree, useErr: useReqErr, staffOff: staffOffMap, owner: inspector, deleted: deletedStaff });
  const ownerReqCount = gateNew ? (gateCrown.n || 0) : oldReqCount;
  const ownerReqErr = gateNew ? gateCrown.err : useReqErr;

  // M6.42: STOWAGE PDF는 영구 보관 — 시간 기반 자동 폐기 제거
  //   비용 분석: 300척 × 3MB = 900MB → 월 ₩25 (매우 적음)
  //   사용자 결정: 자동 폐기보다 라이브러리로 영구 보관이 더 가치 있음
  //   같은 선박 새 PDF 등록 시 이전 자동 삭제 (덮어쓰기) 정책은 유지 — fbUploadStowagePdf 내부 로직

  const handleSelectInspector = useCallback(async (name, choice = null, opts = null) => {   // 5.66 opts.pool — 공동 담당은 부른 쪽이 «호기 넘겨받기» 로 남긴다 · 5.67-01 opts.kept — 새로 고른 것이 아니라 기억한 선택
    const auto = autoLoginRef.current; autoLoginRef.current = false;   // 5.84
    //  3.76: 접근 오프 — 로그인 확정의 단일 입구에서 한 번 더 막는다(화면이 놓쳐도·업데이트 재개여도 여기서 걸린다).
    if (isStaffOff(name) && !isOwnerName(name)) { logDeniedAttempt(name); setDeniedName(name); return; }   // 로그인을 시키지 않는다 — 자물쇠 화면만 뜬다
    loggingOutRef.current = false;
    //  손 로그인의 때 — 이보다 앞선 호기 등록은 로그인만으로 작업이 되지 않는다(adminWorkOf). 헤더 [변경]으로 같은 사람이 다시 고른 것과 새 판 뒤 자동 재로그인은 때를 그대로 둔다.
    if (auto) { if (!handLoginAt()) markHandLogin(getLoginTime() || Date.now()); }
    else if (rechoiceRef.current !== name) { markHandLogin((opts && opts.resume && opts.resume.hand) || Date.now()); awSigRef.current = ''; }
    //  3.50: choice = { mode:'work', voyageKey, equip } | { mode:'view' } — LoginPage 선택 단계가 준다. 없으면(업데이트 재개 등) 오늘 기억한 것.
    const ch = choice ? saveWorkChoice({ ...choice, name }) : (() => { const r = readWorkChoice(name); const q = reshiftChoice(r); return (q && q !== r) ? saveWorkChoice(q) : r; })();   // 4.79-01: 기억한 선택도 지금 조로 다시 판정
    if (!ch) { setInspector(name); setWorkChoice(null); return; }   // 아직 안 골랐다 — 선택 화면이 선다(로그인 상태이지만 진입 전)
    const rechoice = !!choice && !(opts && opts.resume) && rechoiceRef.current === name;   // 헤더 [변경]/«선박 변경» 으로 같은 사람이 다시 고른 것 — 로그인이 아니다
    rechoiceRef.current = '';
    setActiveWorkChoice(ch);   // 문지기 캐시를 렌더보다 먼저 세운다(이 뒤의 setEquipNumber 가 곧바로 새 판정을 본다)
    setWorkChoice(ch);
    prevChoiceRef.current = null;
    const spot = opts && opts.resume ? opts.resume : null;   // 5.73 — 이 폰의 마지막 자리로. 로그인의 문은 이 함수 하나다(새 판 뒤 자동 재로그인도 같다).
    backRef.current = (!choice || (opts && opts.kept)) && ch.voyageKey && !(spot && spot.heldBy) ? `${name}|${ch.voyageKey}` : '';   // 5.67-01: 새로 고른 것이 아니라 기억으로 들어왔다
    //  3.56: 검수사가 작업(배)을 **새로 골랐다** = 미르 기쁨. 선택 화면을 거치면 MirFab 이 내렸다 다시 오르므로 화면이 아니라 여기(확정 자리)서 알린다(감사 지적). 기억으로 복원된 것(choice 없음)은 아니다.
    if (choice && ch.mode === 'work' && ch.voyageKey) { try { mirMoodEvent('workPick', `${String(ch.voyageKey).split('_')[0]} 작업 시작이에요!`)   /* useCallback([]) 안이라 voyages 는 stale — 항차키 앞이 선박코드다(재감사 지적) */; } catch (e) { console.warn('[미르 기분] 작업 선택 알림 실패:', e); } }
    if (spot && spot.heldBy) { setEquipNumber('', { voyageKey: ch.voyageKey, by: name, gone: true }); window.dispatchEvent(new CustomEvent('equipChanged', { detail: '' })); }   // 5.73: 남이 쥔 호기는 이 폰에서 내려놓고 배까지만 연다
    //  3.51: 조회만을 골라도 **호기를 지우지 않는다** — 화면을 그 호기 관점으로 보기 위한 것이다(검수사 «장비 지정등을 사용하게 해야만»). 기록은 쓰기 문지기가 막는다.
    if (ch.equip) { setEquipNumber(ch.equip, choice && !(opts && opts.kept) ? { voyageKey: ch.voyageKey, by: name } : null); window.dispatchEvent(new CustomEvent('equipChanged', { detail: ch.equip })); }
    fbSetInspectorChoice(name, ch).catch((e) => console.warn('[3.50] 작업자/조회 선택 기록 실패', e));
    const _logEquip = () => { if (choice && ch.mode === 'work' && ch.equip && !(opts && opts.pool)) logWork('호기 등록', { voyageKey: ch.voyageKey || '', mode: '' }); };   // 5.66: 선택 화면에서 호기를 고른 것(기억으로 되돌아온 것은 아니다)
    if (rechoice) {
      _logEquip();
      //  5.73: 헤더 [변경]으로 다시 고르면 마지막 자리의 역할도 바로 바뀐다(배 화면이 아닌 곳에서 바꾼 것도).
      const lastAt = readLastPlace();
      if (lastAt && lastAt.name === name) writeLastPlace({ ...lastAt, choice: { mode: ch.mode, voyageKey: ch.voyageKey || '', equip: ch.equip || '', shift: ch.shift || '', offShift: !!ch.offShift } });
      //  로그인 기록·로그인 시각·인사·#/chief 이동을 다시 하지 않는다. 일반 검수원이 다른 선박을 골랐으면 그 선박으로, 그 밖은 보던 자리 그대로.
      const cur = parseHash(window.location.hash);   // 선택 화면이 떠 있는 동안 주소는 그대로다
      if (!isFreeRoamer(name) && ownVoyageOf(ch) && !(cur.name === 'voyage' && cur.voyageKey === ch.voyageKey)) {
        const target = `#/voyage/${encodeURIComponent(ch.voyageKey)}`;
        window.history.replaceState(null, '', target);
        setRoute(parseHash(target));
      }
      return;
    }
    //  5.84 연말 인사 카드 — 손으로 로그인할 때만(이어서 열기 spot · 새 판 뒤 자동 재로그인 auto 는 아니다). 서버 확인은 로그인을 붙잡지 않고 옆에서 묻는다.
    const seq = ++loginSeqRef.current;
    setSeasonCard(null);
    const cardP = spot || auto ? Promise.resolve(null) : seasonCardFor(name);
    openLastPlace(name);   // 5.73: 손 로그아웃의 잠금은 다음 로그인에서 늘 풀린다(끈 폰은 읽고 쓰는 것이 없다) · 다른 이름이면 앞사람 자리를 지운다
    //  새 손 로그인은 자리의 로그인 때도 새로 — 배 화면을 다시 안 거치고 꺼져도 앞선 등록으로 «작업자» 가 되지 않게.
    const seat = !auto && isAdminUser(name) ? readLastPlace() : null;
    if (seat && seat.name === name && seat.hand) writeLastPlace({ ...seat, hand: handLoginAt() }, seat.at, seat.seen);
    //  5.73: 이름을 세우는 것과 같은 그림에서 함께 준다. 새 판 뒤 자동 재로그인은 주소가 이미 배 화면이라, 아래 서버 마킹을 기다린 뒤에 주면 배 화면이 먼저 떠 하던 화면·베이를 잃는다.
    setResumeSpot(spot ? { ...spot, seq: Date.now(), band: true } : null);
    if (parseHash(window.location.hash).name === 'login') setLoginPicking(true);   // 4.08-01: 로그인 확정 중 — 고른 선박 본문 받기를 곧바로 시작한다(위 voyScope 주석)
    setInspector(name);
    lastInputRef.current = Date.now();     // V9.13: 로그인 순간부터 무조작 시간 다시 셈
    setAutoLogoutNotice('');
    _storage.set(SK.activeInspector, name);
    if (isSharedPc()) {   // 5.58-02: 열어 준 사람(검수사) 비밀번호 표는 버리고, 창구에 «마지막 사용»을 남긴다 — 비밀번호 확인이나 앱 열기가 방금 물었으면 또 묻지 않는다(창구 제한 1분 6번)
      dropGuardTokens(name);
      setTimeout(() => { if (Date.now() - dbPassState().at > 60e3) dbPassReAdmitNow(); }, 3000);
    }
    // TallyOne 1.3: 로그인 기록 — 검수원 선택 성공이 유일한 로그인 경로(자동 로그인 없음)
    setActivityUser(name);
    markSkipDevice(name);   // 4.69: 소유자·클로드 기기는 접속 기록 집계에서 뺀다
    logActivity('login', { via: 'select' });
    _logEquip();
    // M3.6: 로그인 시각 저장 — 27.01.006: 서버 답을 기다리기 전에 적는다. 새 판 뒤 자동 재로그인(auto)은 같은 사람의 앞 시각을 지킨다.
    saveLoginTime(name, auto);
    await fbSetInspector(name);
    if (seq !== loginSeqRef.current) return;   // 27.01.006: 답을 기다리는 사이 로그아웃·다른 로그인이 있었다 — 늦은 답으로 주소·인사를 세우지 않는다
    // TallyOne 1.0: 역할별 진입 — 수석·소유자는 #/chief, 그 외 #/.
    //   로그인 전 딥링크(pendingHash)가 있으면 거기로(수석 전용 화면은 권한 통과 시에만).
    //   replaceState로 로그인 엔트리를 대체 — 뒤로가기 스택에 로그인 화면이 남지 않는다.
    const roleGate = canOpenChief(name, isOwnerName(name));   // 1.41: 위 게이트와 같은 판정을 쓴다
    let target = pendingHashRef.current || '';
    pendingHashRef.current = '';
    if (target) {
      const r = parseHash(target);
      if (r.name === 'login') target = '';
      else if (r.name === 'chief' && !roleGate) target = '';   // 1.69-01: #/search는 검수원도 연다(홈 검색 진입 복원)
    }
    //  3.50: 일반 검수원(자유 열람 아님)은 고른 선박으로 곧장 — 홈·다른 항차 딥링크는 그 선박으로 바꾼다.
    if (!isFreeRoamer(name) && ownVoyageOf(ch)) {
      const r = target ? parseHash(target) : null;
      if (!(r && r.name === 'voyage' && r.voyageKey === ch.voyageKey)) target = `#/voyage/${encodeURIComponent(ownVoyageOf(ch))}`;
    }
    if (spot && spot.voyageKey && !spot.keepHash) target = placeHash(spot);
    if (!target) target = roleGate ? '#/chief' : '#/';
    window.history.replaceState(null, '', target);
    setRoute(parseHash(target));
    // M3.6: 날씨 + 인사 (화면 전환 뒤에 조회 — 날씨 응답을 기다리며 로그인이 멈추지 않게)
    const weatherP = fetchPyeongtaekWeather();
    const card = await cardP;
    if (card && seq === loginSeqRef.current && !loggingOutRef.current) setSeasonCard({ ...card, name });
    const w = await weatherP;
    if (seq !== loginSeqRef.current) return;   // 27.01.006: 로그아웃한 사람 위에 «환영합니다» 창이 뜨지 않게
    setWeather(w);
    // M4.2: 인사말 하루 1회 — 같은 날(YYYY-MM-DD) 재로그인 시 인사말 스킵
    //   사용자 요청: 수시로 접속하는데 매번 인사가 나와서 보기 불편
    //   날짜가 바뀌면 다시 표시 (자정 지나면 새로 인사)
    const today = new Date().toISOString().slice(0, 10);
    const lastGreetingDay = _storage.get(SK.lastGreetingDay);
    if (card) _storage.set(SK.lastGreetingDay, today);   // 5.84: 카드가 뜬 로그인에는 그날 인사 창을 띄우지 않는다
    else if (lastGreetingDay !== today && !spot) {   // 5.73: 이어서 열 때는 인사 창을 띄우지 않는다
      const g = buildGreetingMessage(name, w);
      setGreeting({ type: 'login', ...g });
      _storage.set(SK.lastGreetingDay, today);
    }
    // M3.88: 로그인 인사 음성 제거 (호불호 많음 - 사용자 요청)
  }, []);

  //  ★ 3.7-04 — 업데이트가 스스로 새로고침했으면 그 검수원으로 **한 번만** 다시 로그인한다.
  //    종전 로그인 흐름(handleSelectInspector)을 그대로 타므로 활동 로그·역할 게이트·라우팅이 다 붙는다.
  //    맡긴 자리가 없으면(=앱을 새로 켰다) 아무 일도 안 한다 — 로그인 화면 그대로다.
  useEffect(() => {
    if (!resumeRef.current) return;
    const name = resumeRef.current;
    resumeRef.current = '';
    autoLoginRef.current = true;   // 5.84: 아래 부름은 손 로그인이 아니다(인사 카드 없음)
    //  5.73: 새 판 뒤 자동 재로그인도 «마지막 자리» 와 한 벌 — 보던 주소가 마지막 자리의 배면 그 화면까지 되살린다. 주소는 보던 것 그대로.
    const lp = isScreenOn('find') && (!isSharedPc() || restorePlaceWho(name)) ? readLastPlace() : null;
    const at = parseHash(pendingHashRef.current || '');
    if (!lp || lp.name !== name || at.name !== 'voyage' || at.voyageKey !== lp.voyageKey) { handleSelectInspector(name); return; }
    //  자정을 넘겨 오늘 기억이 빈 때만 — 같은 조이거나 조를 묻지 않는 사람·배면 마지막 자리의 역할로 기억을 채운다. 목록·명단이 아직 없는 때라 때·조만 본다(판정은 같은 함수).
    if (!readWorkChoice(name)) {
      const c = choiceForResume(lp);
      const v = resumeVerdict(lp, { on: true, shared: false, now: serverNow(), rolesReady: true, voyagesLoaded: true, inspectorsLoaded: true,
        hasVoyage: () => true, execOnly: isExecOnly(name) && !isAdminUser(name), exempt: isShiftExempt(name), live: true, choice: c, holderOf: () => '' });
      if (c && (v.kind === 'go' || v.kind === 'view')) saveWorkChoice(c);
    }
    holdCheckRef.current = name;
    handleSelectInspector(name, null, { resume: { voyageKey: lp.voyageKey, mode: at.mode || lp.mode, screen: lp.screen, kind: 'go', equip: '', heldBy: '', keepHash: true } });
  }, [handleSelectInspector]);

  // M3.6: 로그아웃 처리 — TallyOne 1.0 (B-7): 확인 단계는 Header(ConfirmModal)가 먼저 밟는다.
  //   여기 도달했다는 것은 사용자가 이미 [로그아웃]을 확인했다는 뜻 — 그때만 서버에 마킹한다.
  //  27.01.006 — 순서를 바꿨다: 화면에 쓸 것만 기억에 뜨고 → 서버 표시와 기기의 배·호기·마지막 자리·이름을 다 지우고 → 그 뒤에 마침 영상과 마침 화면.
  //    종전에는 인사 창을 닫아야 지워져, 그 사이 앱이 꺼지면 앞 사람의 이름·호기가 남았다. 날씨는 기다리지 않는다(마침 화면이 뒤에서 받는다).
  const handleLogout = useCallback(() => {
    if (!inspector || loggingOutRef.current) return;   // 두 번 눌러도 한 번
    // TallyOne 1.3: 수동 로그아웃 기록 — Header ConfirmModal 확인을 거쳐 여기 도달한 시점이 확정
    loggingOutRef.current = true; setLiveLogin('');
    loginSeqRef.current += 1; setSeasonCard(null);   // 5.84
    let bye = { name: inspector, role: '', ship: '', mode: '', equip: '', loginAt: 0, logoutAt: Date.now() };
    try { bye = farewellSnapshot({ name: inspector, role: displayRole(inspector), workChoice, route, voyages: voyagesAll, lastPlace: readLastPlace(), equip: getEquipNumber(), loginAt: getLoginTime() }); }
    catch (e) { console.warn('[27.01.006] 마침 화면에 쓸 사본을 못 뜸 — 이름만 적는다', e); }
    logActivity('logout', { via: 'manual' });
    shutLastPlace(inspector); setResumeSpot(null);   // 5.73: 손으로 로그아웃하면 마지막 자리를 지운다(자동 로그아웃·앱 닫힘에서는 남는다)
    fbLogoutInspector(inspector).catch((e) => console.warn('[로그아웃 표시] 못 했어요(무해):', e && e.message));   // V7.94-14: 서버에 로그아웃 즉시 마킹
    clearLoginTime();
    _storage.set(SK.activeInspector, '');
    setEquipNumber(''); try { window.dispatchEvent(new CustomEvent('equipChanged', { detail: '' })); } catch (e) { console.warn('[27.01.006] 호기 비움 알림 실패', e); }
    setInspector('');
    clearWorkChoice(); setWorkChoice(null); prevChoiceRef.current = null; rechoiceRef.current = '';   // 3.50: 다음 로그인 때 다시 고른다
    clearLastPlace();   // 5.73
    setActivityUser('');   // TallyOne 1.3: 로그아웃 완료 — 이후 열람은 기록하지 않는다
    setGreeting(null);
    forceLoginScreen();
    setFarewell(bye);
  }, [inspector, workChoice, route, voyagesAll, forceLoginScreen]);
  useEffect(() => { if (!inspector) loggingOutRef.current = false; else setFarewell(null); }, [inspector]);   // 다음 사람이 들어오면 앞 사람의 마침 화면은 버린다
  const closeFarewell = useCallback(() => setFarewell(null), []);
  //  27.01.006 — 자료(항차·접속 명단)를 다 읽었으면 시작 영상에 알린다(3초 이후 끝). 영상이 이미 걷혔으면 아무 일도 없다.
  const inspectorsAtStart = useRef(inspectors);
  const dataHere = voyagesLoaded && inspectors !== inspectorsAtStart.current;
  useEffect(() => { if (dataHere) portShowReady(); }, [dataHere]);

  const handleCloseGreeting = useCallback(() => setGreeting(null), []);

  const navigate = useCallback((target) => {
    if (target === 'home') window.location.hash = '#/';
    else if (target === 'search') window.location.hash = '#/search';
    else if (target === 'chief') window.location.hash = '#/chief';
    else if (target === 'health') window.location.hash = '#/health';  // V8.40
    else if (target === 'food') window.location.hash = '#/food';      // V8.60
    else if (target === 'owner') window.location.hash = '#/owner';    // 4.63: 관리앱
    else if (target === 'aux') window.location.hash = '#/aux';        // TallyOne 1.0: 보조기능
    else if (target === 'data') window.location.hash = '#/data';      // 4.34: 자료 센터
    else if (target === 'login') window.location.hash = '#/login';    // TallyOne 1.0: 검수원 변경
    // TallyOne 1.0 (B-1): 양하/선적 모드까지 해시에 인코딩 — #/voyage/KEY/discharge|loading
    else if (target.voyageKey) window.location.hash = `#/voyage/${encodeURIComponent(target.voyageKey)}${target.mode ? `/${target.mode}` : ''}`;
  }, []);
  //  ★ 5.31-04 — 없는 항차 주소로 들어오면(앱을 껐다 켤 때 옛 주소가 다시 열린 경우 등) 2초 기다렸다가 다시 보고, 그래도 없으면 첫 화면으로 옮긴다.
  //    실근거 2026-11-30 00:15 검수사(PC·폰) — 앱을 다시 켜고 로그인하면 가끔 #/voyage/TNJP_26334E(voyages·archive·archive_trash 어디에도 없음) «항차를 찾을 수 없습니다».
  //    검수사 «앱을 껏다가 다시 켜면 가끔 이렇습니다» · «폰도 마찬가지입니다». 받은 목록(voyagesAll — 본문 전 info 만 온 항차 포함)에 있으면 건드리지 않는다.
  const [missingVoyNote, setMissingVoyNote] = useState('');
  const _voyAllRef = React.useRef(voyagesAll);
  _voyAllRef.current = voyagesAll;
  const missingVoyKey = route.name === 'voyage' ? route.voyageKey : '';
  const missingVoyHas = !!(missingVoyKey && voyagesAll[missingVoyKey]);   // 의존성은 참거짓으로 — 쓰기마다 새 객체가 와도 타이머를 다시 시작하지 않게(감사 권고)
  useEffect(() => {
    if (!inspector || !missingVoyKey || !voyagesLoaded) return undefined;
    if (missingVoyHas || !canSeeVoyage(workChoice, inspector, missingVoyKey)) return undefined;   // 있거나 «내 작업 선박 아님» 화면이 따로 맡는다
    const key = missingVoyKey;
    const t = setTimeout(() => {
      const r = _routeRef.current || {};
      if (r.name !== 'voyage' || r.voyageKey !== key || _voyAllRef.current[key]) return;
      const target = canOpenChief(inspector, isOwnerName(inspector)) ? '#/chief' : '#/';
      console.warn('[5.31-04] 없는 항차 주소 — 첫 화면으로 옮김:', key);
      setMissingVoyNote(`${String(key).replace('_', ' ')} 항차는 지금 없어서 첫 화면으로 옮겼습니다.`);
      window.history.replaceState(null, '', target);
      setRoute(parseHash(target));
    }, 2000);
    return () => clearTimeout(t);
  }, [inspector, missingVoyKey, missingVoyHas, voyagesLoaded, workChoice]);
  useEffect(() => {
    if (!missingVoyNote) return undefined;
    const t = setTimeout(() => setMissingVoyNote(''), 8000);
    return () => clearTimeout(t);
  }, [missingVoyNote]);
  //  ★ 4.40 — 미르 [이동](guideGoto.js): 다른 화면(홈·수석·다른 항차)에서 눌렀으면 그 항차 작업 화면으로 옮긴다 — 화면이 열리면서 요청을 꺼내 간다(VoyagePage).
  //    그 항차 화면이 이미 열려 있으면 그 화면이 바로 꺼내 가므로 옮기지 않는다. 미르 플랜 덮개는 걷는다(가이드가 보이게).
  const _routeRef = React.useRef(route);
  _routeRef.current = route;
  useEffect(() => {
    const h = (e) => {
      const d = (e && e.detail) || {};
      if (!d.voyageKey) return;
      setMirPlan(null);
      const r = _routeRef.current || {};
      if (r.name === 'voyage' && r.voyageKey === d.voyageKey) return;
      navigate({ voyageKey: d.voyageKey, mode: d.mode });
    };
    window.addEventListener(MIR_GOTO_EVENT, h);
    return () => window.removeEventListener(MIR_GOTO_EVENT, h);
  }, [navigate]);

  //  ★ 5.55 관리앱 덮어 띄우기 — 항차 화면에서 👑를 누르면 주소를 옮기지 않고 작업 화면 위에 덮는다(작업 화면은 내려가지 않는다). 그 밖의 화면은 종전대로 #/owner.
  //    검수사 2026-12-14 «검수작업을 하다가 관리앱을 보려면 작업모드에서 나와야 하고 또다시 작업모드 설정을 해야 되는 불편함 때문이야».
  const { ownerDoor, openOwner, closeOwner, ownerOver } = useOwnerOver({ inspector, route, navigate, n: ownerReqCount, err: ownerReqErr });   // 소유자가 아니면 문도 덮개도 없다

  // ── TallyOne 1.0: 로그인 게이트 — 로그인 전에는 어떤 라우트도 렌더하지 않는다. ──
  //   로그인 상태에서 #/login에 오면 검수원 변경 화면(돌아가기 버튼 제공).
  //  3.50: 로그인은 됐는데 «작업자/조회만» 을 아직 안 골랐으면(workChoice null) 선택 화면이 선다 — 진입 전이다. 헤더 [변경] 도 이 길로 온다.
  const needChoice = !!inspector && !workChoice;
  //  ★ 4.79 — 근무시간 밖(조회만)으로 들어온 일반 검수원이 «작업자로 전환» 을 확인하면 같은 선박·같은 조로 작업자가 된다(시간 제한 없이 그 사람이 선택한 대로).
  //    호기는 비워 둔다(근무시간 밖이라 쥔 적이 없다) — 헤더 호기 단추로 고른다. 전환은 활동 문지기 캐시를 렌더보다 먼저 세우고 명단에 workMode 'work' 로 적는다.
  const handleSwitchToWorker = () => {
    const cur = workChoice;
    if (!inspector || !isOffShiftView(cur)) return;
    const ch = saveWorkChoice({ name: inspector, mode: 'work', voyageKey: cur.voyageKey, equip: '', shift: cur.shift });
    if (!ch) return;
    setActiveWorkChoice(ch); setWorkChoice(ch);
    fbSetInspectorChoice(inspector, { ...ch, offShift: true }).catch((e) => console.warn('[4.79] 작업자 전환 기록 실패', e));   // offShift true = 근무시간 밖에 전환했다는 표지(수석이 읽는다)
  };
  //  ★ 4.79 — 4.79 이전에 로그인해 조 값이 없는 작업자는 한 번만 묻는다(그 조로 호기 보유 키가 선다). 근무시간 밖이면 조회만으로 바뀐다.
  const askShift = needsShiftAsk(workChoice, inspector);
  const handleAnswerShift = (picked) => {
    const cur = workChoice;
    if (!inspector || !cur) return;
    const rs = resolveShift(inspector, cur.voyageKey, picked);
    const ch = saveWorkChoice(rs.offShift
      ? { name: inspector, mode: 'view', offShift: true, voyageKey: cur.voyageKey, equip: '', shift: rs.shift }
      : { name: inspector, mode: 'work', voyageKey: cur.voyageKey, equip: cur.equip, shift: rs.shift });
    if (!ch) return;
    setActiveWorkChoice(ch); setWorkChoice(ch);
    fbSetInspectorChoice(inspector, ch).catch((e) => console.warn('[4.79] 조 선택 기록 실패', e));
  };
  //  ★ 3.76: 접근 오프 — 자물쇠 그림 하나만 전체를 덮는다(메뉴 없음). 온이 되면 이 줄이 통과돼 화면이 그대로 돌아온다.
  const lockedName = lockedNameOf(staffOffMap, inspector, deniedName);
  if (lockedName && !isOwnerName(lockedName)) return <AccessLockScreen name={lockedName} />;   // 5.42: 자물쇠 + «관리자에게 사용 요청하기»(로그인해 있다 덮인 사람도 같은 화면)
  if (DB_GATE_ENFORCE && dbPassSt === 'blocked') return <DbReqScreen name={inspector || deniedName || ''} />;   // 5.56(02c): 잠근 판에서만 — 승인 안 된 uid 는 사용 요청서(uid 칸) · 1단계는 안 탄다
  if (!inspector || route.name === 'login' || needChoice) {
    //  2.64-01 (검수사 «페이지 스크롤이 생기면 불편합니다 맞춤처럼 한화면에 보였으면»):
    //    PC 는 화면 높이에 딱 맞춘다 — 겉은 절대 안 구르고(overflow-hidden), 화면이 짧으면
    //    안쪽 판이 스스로 구른다. 폰(lg 미만)은 손대지 않았다.
    return (
      <div className="gm-loginwrap min-h-screen bg-ink-950 text-dim-100 lg:h-screen lg:min-h-0 lg:overflow-hidden lg:flex lg:flex-col">
        <UpdatePrompt inspector={inspector}/>
        <LoginPage
          pilotForecast={pilotForecast}   // 2.64: 로그인 타임라인 도선 마커
          portMisData={portMisData}   // 5.69: 지난 기항 선석을 안 보이려고
          current={inspector}
          inspectors={inspectorsView}
          voyages={voyagesAll}   /* 4.08: 선택 화면 목록은 info 만 있는 항차도 본다 */
          voyagesLoaded={voyagesLoaded}
          extraStaff={extraStaff}
          deletedStaff={deletedStaff}
          notice={autoLogoutNotice}
          onSelect={handleSelectInspector}
          onSharedRepick={() => closeSharedLogin('repick')}   // 5.58-02: 공용 PC 에서만 부른다
          onCancel={inspector ? () => window.history.back() : null}
          choiceFor={needChoice ? inspector : ''}
          onCancelChoice={needChoice && prevChoiceRef.current ? () => { setActiveWorkChoice(prevChoiceRef.current); setWorkChoice(prevChoiceRef.current); prevChoiceRef.current = null; rechoiceRef.current = ''; } : null}   /* 캐시를 렌더보다 먼저 되돌린다 — 자식 효과(활동 기록)가 App 효과보다 먼저 돈다(감사 ⑩) */
        />
        {/* 27.01.006 로그아웃 마침 화면 — 지우기를 끝낸 뒤라 닫으면 이름 고르는 화면 그대로. 그림이 고장 나도 로그인 화면은 그대로 */}
        {farewell && !inspector && (
          <ErrorBoundary name="로그아웃 화면" fallback={null} onError={closeFarewell}>
            <FarewellScreen bye={farewell} onClose={closeFarewell} />
          </ErrorBoundary>
        )}
        {greeting && (
          <GreetingModal
            lines={greeting.lines}
            workForecast={greeting.workForecast}
            onClose={handleCloseGreeting}
          />
        )}
        {/* 4.23: 판 번호는 로그인 제목에 크게 한 번 — 바닥글에서는 뺐다(한 화면에 두 번이었다). */}
        <footer className="text-center text-xxs text-dim-500 pb-8 pt-2 leading-relaxed lg:pb-1.5 lg:pt-0.5 lg:shrink-0">
          © 2026 (주)그린마린(Green Marine) · 개발 연지아빠 · 저작권은 개발자 연지아빠에게 있습니다
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink-950 text-dim-100">
      {viewOnlyMsg && (
        <div className="fixed top-0 left-0 right-0 z-[95] bg-sky-900/95 border-b-2 border-sky-500 px-3 py-2.5 text-xs text-sky-100 leading-relaxed whitespace-pre-line shadow-lg" data-view-only-toast="1" onClick={() => setViewOnlyMsg('')}>
          {viewOnlyMsg}
          <span className="block text-2xs text-sky-300 mt-0.5">눌러서 닫기</span>
        </div>
      )}
      <UpdatePrompt inspector={inspector}/>
      <FrPhotoHost voyages={voyages}/>{/* 5.67: 풀 FR·BB 화물 확인 직후 «사진이 필요합니다» 짧은 알림 */}
      <KeySlotHost voyages={voyages}/>{/* 5.64: 키자리 — 완료 뒤 띠·선적 물음 창 하나 */}
      <ModeSwitchSheet voyages={voyages} inspector={inspector} inspectors={inspectorsView}/>
      <AdminCraneHost voyages={voyages} inspector={inspector} inspectors={inspectorsView}/>{/* 5.85-01: 작업자이면서 관리자의 호기 바꾸기 — 남의 호기면 묻는 창 */}
      {askShift && (
        <div className="fixed inset-0 z-[110] bg-black/85 flex items-center justify-center p-4" data-shift-ask="1">
          <div className="bg-ink-900 border border-line rounded-card w-full max-w-md p-3 space-y-2">
            <div className="font-black text-base text-dim-100">근무조를 한 번만 알려 주세요.</div>
            <div className="text-xs text-dim-300 leading-relaxed">호기는 주간조 한 명·야간조 한 명이 각각 한 크레인을 맡습니다. 어느 조입니까? 근무시간 밖에 접속했다면 조회만으로 바뀝니다.</div>
            <ShiftPick value="" onPick={handleAnswerShift} />
          </div>
        </div>
      )}
      <Header
        version={APP_VERSION}
        inspector={inspector}
        online={online}
        route={route}
        voyages={voyagesAll}   /* 4.08: 헤더는 info 만 읽는다 */
        workChoice={effChoice}   /* 5.20: 관리자 작업 선박이면 작업자와 같은 헤더 */
        inspectors={inspectorsView}   /* 4.85: 교대 단추가 같은 조에서 호기를 쥔 사람을 찾는다 */
        onSwitchWorker={isOffShiftView(workChoice) ? handleSwitchToWorker : null}   /* 4.79: 근무시간 밖 조회만 → 작업자로 전환(확인 한 번은 헤더가 묻는다) */
        onChangeWork={() => { prevChoiceRef.current = workChoice; rechoiceRef.current = inspector; setWorkChoice(null); }}   /* 3.50: 선박·호기 다시 고르기(조회만 ↔ 작업자 전환도 여기서) */
        onChangeInspector={() => { setAutoLogoutNotice(''); navigate('login'); }}
        onGoHome={() => navigate('home')}
        onOpenAux={() => navigate('aux')}
        onOpenOwner={openOwner}   /* 5.55: 항차 화면이면 덮어 띄운다 */
        ownerReqCount={ownerReqCount}   /* 5.42: 대기 중인 사용 요청 수 — 👑 오른쪽 위 빨간 숫자(0이면 없음) */
        ownerReqErr={isOwnerName(inspector) ? ownerReqErr : ''}   /* 5.43: 요청 목록 구독 실패 — 👑 오른쪽 위 «!» */
        onLogout={handleLogout}
      />

      <BroadcastMarquee inspector={inspector} />

      {/* 1.58: V9.05 「오래됨」 배너 철거 — 보관소가 정본이라 로컬과 대조할 일이 없다.
          1.60-01: 그 자리에 잠깐 있던 「이 기기 사본을 올렸습니다」 통지도 없앴다.
          자동 업로드가 지운 허상 72건을 되살린 사고(2026-08-13) 뒤 장치 자체를 폐기했다. */}
      <OwnerDoorCtx.Provider value={ownerDoor}>{/* 5.55: 작업 줄(WorkFrame·BayViewWork) 👑 의 문 — 소유자가 아니면 null */}
      <main className="pb-20" data-app-main="1">{/* 4.24: 수석 상황판(컴)이 화면 한 장일 때 아래 여백을 접는 표식(index.css data-chief-fill) */}
        {missingVoyNote && (
          <div className="max-w-3xl mx-auto mt-2 px-3" data-missing-voy="1">
            <button onClick={() => setMissingVoyNote('')} className="w-full text-left text-sm px-3 py-2 rounded bg-amber-900/60 border border-amber-500/60 text-amber-100">{missingVoyNote} <span className="text-amber-300/80">(닫기)</span></button>
          </div>
        )}
        <React.Suspense fallback={<LazyLoading />}>{/* 4.89: 지연 받는 화면(수석·관리앱·맛집·보조·건강·자료센터·통합검색)을 받는 동안 */}
        {/* 4.08: 범위가 바뀐 직후(폰에서 수석이 로그인해 뿌리 전체를 받는 중 등)에는 빈 홈·빈 대시보드 대신 «불러오는 중» — «오늘 항차가 없다» 로 읽히지 않게 */}
        {!voyagesLoaded && ['home', 'chief', 'data'].includes(route.name) && (
          <div className="max-w-3xl mx-auto px-3 py-16 text-center text-dim-400" data-voyages-loading="1">
            항차 불러오는 중…
            <div className="mt-3 text-xs text-dim-500">오래 걸리면 아래 단추로 서버 연결을 다시 잡아 보세요.</div>
            <div className="mt-2"><button onClick={handleRefreshData} disabled={refreshing} className="px-4 py-2 bg-ink-800 border border-line rounded-pill text-dim-100 font-bold disabled:opacity-50">{refreshing ? '다시 연결 중…' : '데이터 새로고침'}</button></div>
          </div>
        )}
        {/*  ★ 4.34 — 항차 홈 | 자료 센터 두 칸. 홈과 센터 두 화면 위에만 붙는다(항차 화면에서는 안 보인다). */}
        {(route.name === 'home' || route.name === 'data') && voyagesLoaded && (
          <div className="max-w-3xl mx-auto px-3 pt-2 flex gap-2" data-dc-tabs="1" role="group" aria-label="화면">
            <button data-dc-tab="home" aria-pressed={route.name === 'home'} onClick={() => navigate('home')}
              className={`flex-1 py-2 rounded-pill font-bold text-sm border ${route.name === 'home' ? 'bg-sky-700 border-sky-500 text-white' : 'bg-ink-800 border-line text-dim-300'}`}>항차 홈</button>
            <button data-dc-tab="data" aria-pressed={route.name === 'data'} onClick={() => navigate('data')}
              className={`flex-1 py-2 rounded-pill font-bold text-sm border ${route.name === 'data' ? 'bg-sky-700 border-sky-500 text-white' : 'bg-ink-800 border-line text-dim-300'}`}>자료 센터</button>
          </div>
        )}
        {route.name === 'data' && voyagesLoaded && (
          <DataCenterPage voyages={visibleVoyages}
            onDo={(action, voyageKey, mode) => { setPendingDo({ action, voyageKey, mode }); navigate({ voyageKey, mode }); }} />
        )}
        {route.name === 'home' && voyagesLoaded && (
          <HomePage
            voyages={visibleVoyages} inspectors={inspectorsView} inspector={inspector}
            portMisData={portMisData}
            pilotForecast={pilotForecast}
            onRefreshData={handleRefreshData} refreshing={refreshing} refreshedAt={refreshedAt}
            onOpenVoyage={(voyageKey, mode) => navigate(mode ? { voyageKey, mode } : { voyageKey })}
            onOpenChiefDashboard={() => navigate('chief')}
            heartbeat={heartbeat}
            onOpenAux={() => navigate('aux')}
          />
        )}
        {route.name === 'food' && (
          <FoodPage inspector={inspector} onGoHome={() => navigate('home')}/>
        )}
        {route.name === 'health' && (
          <HealthPage
            voyages={visibleVoyages} heartbeat={heartbeat}
            onOpenVoyage={(voyageKey, mode) => navigate(mode ? { voyageKey, mode } : { voyageKey })}
          />
        )}
        {/* TallyOne 1.0 (K2): 통합검색은 수석·소유자 전용이었다.
            1.69-01: 검수원에게도 연다(홈 검색 진입 복원 — 검수사: "통합검색이든 자연어 검색이든 검수앱
            홈화면에 넣어 달라"). 컨 조회·용어·기능 설명은 답하고, 수석 전용 통계는 GlobalSearchPage가
            isChief로 걸러 1.69 유도 문구를 답한다. */}
        {route.name === 'search' && (
          <GlobalSearchPage
            voyages={visibleVoyages}
            onOpenContainer={(c) => setGlobalDetail(c)}
            portMisData={portMisData}
            heartbeat={heartbeat}
            isChief={chiefOrOwner}
            initialQuery={searchInitQ}
            /* ★ 2.87 — 플랜은 **이동이 아니라 덮개**다 (검수사 지시 2026-08-29).
                 «사용자가 원하지 않았는데 위치이동이 됩니다 … 닫아도 홈화면이어야 합니다»
                 주소를 바꾸지 않으므로 뒤로가기 스택도, 이 화면의 검색 결과도 그대로 남는다. */
            onOpenPlan={(p) => setMirPlan(p)}
          />
        )}
        {/* TallyOne 1.0 (K2): 수석 대시보드 게이트 (ChiefDashboard 내부 가드와 이중 방어) */}
        {route.name === 'chief' && voyagesLoaded && (
          chiefOrOwner ? (
            <ChiefDashboard
              voyages={voyages} inspectors={inspectorsView} inspector={inspector}
              collectorHb={heartbeat}
              pilotForecast={pilotForecast}
              portMisData={portMisData}
              onRefreshData={handleRefreshData} refreshing={refreshing} refreshedAt={refreshedAt}
              onOpenVoyage={(voyageKey, mode) => navigate(mode ? { voyageKey, mode } : { voyageKey })}
              onGoHome={() => navigate('home')}
              onMirPlan={(pl) => setMirPlan(pl)}   /* 2.87: 플랜은 덮개 — 수석 화면 그대로 둔다 */
              onOpenGlobalSearch={_askGlobal}   /* 2.03-01: 대시보드 검색창 질문을 들고 간다 */
            />
          ) : (
            <DeniedChiefOnly onGoHome={() => navigate('home')}/>
          )
        )}
        {/* 4.63: 관리앱 (#/owner) — 소유자 전용. 수석·검수 화면과 분리(소유자 메뉴를 수석 대시보드에서 뺐다) */}
        {route.name === 'owner' && (
          <OwnerPage inspector={inspector} voyages={voyages} onGoHome={() => navigate('home')}
            inspectors={inspectorsView} extraStaff={extraStaff} deletedStaff={deletedStaff}   /* 5.42: «출입» 사용자 칩·퇴사 처리(접속 표시는 inspectorsView) · 5.43 퇴사자 판 */
            onGoChief={canOpenChief(inspector, isOwnerName(inspector)) ? () => navigate('chief') : null}/>   /* 5.55: 인원 관리는 관리앱 아래 탭 줄에만 있다(헤더 ⋮ 메뉴에서 뺐다 · 5.63 창이 아니라 탭 화면) */
        )}
        {/* TallyOne 1.0: 보조기능 화면 (#/aux — 구현은 팀M AuxPage) */}
        {route.name === 'aux' && (
          <AuxPage
            inspector={inspector}
            isChief={isChief(inspector)}
            isOwner={isOwnerName(inspector)}
            voyages={visibleVoyages}
            collectorHb={heartbeat}
          />
        )}
        {route.name === 'voyage' && (
          (voyagesLoaded && !canSeeVoyage(workChoice, inspector, route.voyageKey))   /* 4.08: 항차가 있는지는 보지 않는다(받은 뒤에만 가른다 — 직책이 늦게 오는 자유 열람자가 첫 렌더에 거부 화면을 보지 않게) — 일반 검수원은 고른 선박 밖 항차를 받지 않으므로 «있는지» 를 알 수 없고, 알 필요도 없다(자유 열람은 canSeeVoyage 가 늘 true) */ ? (
            /* 3.50: 일반 검수원이 고른 선박 밖 항차 — 주소 직접 입력·옛 딥링크·미르 플랜 등 */
            <div className="max-w-3xl mx-auto px-3 py-16 text-center text-dim-300 space-y-3" data-denied-voyage="1">
              <div className="font-bold text-dim-100">내 작업 선박이 아닙니다.</div>
              <div className="text-xs text-dim-400">로그인 때 고른 선박 안에서만 앱이 돕니다. 선박을 바꾸려면 헤더의 [변경]을 누르세요.</div>
              <div className="flex justify-center gap-2">
                <button onClick={() => navigate({ voyageKey: workChoice && workChoice.voyageKey })} className="px-4 py-2 bg-violet-700 rounded-pill text-white font-bold">내 작업 선박으로</button>
                <button onClick={() => { prevChoiceRef.current = workChoice; rechoiceRef.current = inspector; setWorkChoice(null); }} className="px-4 py-2 bg-ink-800 border border-line rounded-pill text-dim-100 font-bold">선박 변경</button>
              </div>
            </div>
          ) : voyages[route.voyageKey] ? (
          <VoyagePage
            key={route.voyageKey}
            /* 1.55-03: 항차를 바꿔 열면 앞 항차의 모드·탭 state 가 남았다(선적 전용 항차가 빈 양하 화면에 갇힘 — 독립 재검증 P1-9). 재마운트로 initModeOverride 가 다시 읽힌다. */
            initModeOverride={route.mode || null}
            resumeSpot={resumeSpot && resumeSpot.voyageKey === route.voyageKey ? resumeSpot : null}   /* 5.73 */
            onResumed={() => setResumeSpot((o) => (o ? { ...o, opened: true } : o))}
            onSpot={findOn ? onSpot : null}
            voyageKey={route.voyageKey}
            voyage={voyages[route.voyageKey]}
            inspector={inspector}
            inspectors={inspectorsView}
            portMisData={portMisData}
            pilotForecast={pilotForecast}
            onGoHome={() => navigate('home')}
            onModeChange={(mode) => {
              // TallyOne 1.0 (B-1/B-2): 모드를 해시에도 기록 — 새로고침·공유 시 모드 유지.
              //   replaceState라 모드 전환이 뒤로가기 스택에 쌓이지 않는다(hashchange 미발화 → setRoute 직접).
              const h = `#/voyage/${encodeURIComponent(route.voyageKey)}${mode ? `/${mode}` : ''}`;
              window.history.replaceState(window.history.state, '', h);
              setRoute(r => ({ ...r, mode }));
            }}
          />
          ) : voyagesLoaded ? (
            <div className="max-w-3xl mx-auto px-3 py-16 text-center text-dim-400">
              항차를 찾을 수 없습니다.
              <div className="mt-3"><button onClick={() => navigate('home')} className="px-4 py-2 bg-ink-800 rounded text-dim-100">홈으로</button></div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto px-3 py-16 text-center text-dim-400">항차 불러오는 중…</div>
          )
        )}
        </React.Suspense>
      </main>
      </OwnerDoorCtx.Provider>
      {ownerOver && (
        <OwnerOver onClose={closeOwner}><React.Suspense fallback={<LazyLoading label="관리앱" />}>
          <OwnerPage over inspector={inspector} voyages={voyages} onGoHome={closeOwner} inspectors={inspectorsView} extraStaff={extraStaff} deletedStaff={deletedStaff} />
        </React.Suspense></OwnerOver>
      )}

      {/* ★ 2.87 — 미르가 부른 플랜. 있던 화면은 **뒤에 그대로 살아 있다.**
           닫으면 이 덮개만 걷히므로 홈에서 물었으면 홈, 수석 화면에서 물었으면 수석 화면이다.
         ⚠ VoyagePage 는 주소(location.hash)를 전혀 쓰지 않는다(실측 0건). 그래서 이렇게 띄워도
           라우팅과 싸우지 않는다 — 이 방법을 고른 근거다. */}
      {mirPlan && visibleVoyages[mirPlan.voyageKey] && (
        /* ⛔ 여기에 덮개 div 를 두지 않는다 — 2.87 은 z-[65] 껍데기를 씌웠다가
             카고플랜(createPortal → body 직속 z-50)을 **그 껍데기가 가렸다.**
             VoyagePage 가 mirPlan 이면 플랜 하나만 돌려주므로 껍데기가 필요 없다. */
          <VoyagePage
            key={'mirplan-' + mirPlan.voyageKey + '-' + (mirPlan.mode || '')}
            mirPlan={mirPlan}
            onMirPlanClose={() => setMirPlan(null)}
            initModeOverride={mirPlan.mode || null}
            voyageKey={mirPlan.voyageKey}
            voyage={voyages[mirPlan.voyageKey]}
            inspector={inspector}
            inspectors={inspectorsView}
            portMisData={portMisData}
            pilotForecast={pilotForecast}
            onGoHome={() => setMirPlan(null)}
          />
      )}

      {/* ★ 3.41 — 떠 있는 미르. 어느 화면에서든 오른쪽 아래 얼굴을 누르면 시트가 올라온다(검수사 «앱 어디에든 항상 띄워서»).
           답은 mirAnswer.answerOne 한 벌(작업창·양하선적 탭·홈·콘앱과 같은 함수). 플랜 명령은 위 mirPlan 덮개를 연다. */}
      <MirFab voyages={visibleVoyages} inspector={inspector} isChief={chiefOrOwner} portMisData={portMisData}
        pilotForecast={pilotForecast} heartbeat={heartbeat} onOpenPlan={(p) => setMirPlan(p)} soloButton={false} />{/* 4.89: 얼굴 단추 없음 — 검색줄 🎤·⌨ 로 «미르야» 하면 시트가 올라온다(faceDock.summonMirIfCalled) */}

      {/* ★ 3.63 — 카페리(TNJP·OBWH·RZOR) 17:00 주간 작업보고. 작업자로 들어와 그 배를 고른 폰에만(조회만은 안 뜬다) — 어느 화면에서든.
           수석 대시보드를 보고 있으면 그쪽 창(모아 보기)이 뜨므로 여기서는 비킨다(두 창이 겹치지 않게). */}
      {route.name !== 'chief' && workChoice && workChoice.mode === 'work' && workChoice.voyageKey && (
        <Ferry1700Alert audience="inspector" voyages={voyages} voyageKey={workChoice.voyageKey} inspector={inspector} />
      )}

      {/* 4.23: 판 번호는 머리띠에 크게 한 번 — 바닥글에서는 뺐다(헤더·바닥글·⋮ 메뉴로 한 화면에 3~4번이었다). */}
      <footer className="text-center text-xxs text-dim-500 pb-24 pt-4 leading-relaxed" data-app-footer="1">{/* 4.24: 수석 상황판(컴) 화면 한 장일 때만 접힌다(index.css data-chief-fill) */}
        © 2026 (주)그린마린(Green Marine) · 개발 연지아빠 · 저작권은 개발자 연지아빠에게 있습니다
      </footer>

      {resumeSpot && resumeSpot.band && !resumeSpot.heldBy && route.name === 'voyage' && route.voyageKey === resumeSpot.voyageKey && (
        <ResumeBand spot={resumeSpot} onDone={() => setResumeSpot((o) => (o ? { ...o, band: false } : o))} />
      )}

      {/* M3.68: 로그인/로그아웃 인사 모달 + 근무 시간대 예보 */}
      {greeting && (
        <GreetingModal
          lines={greeting.lines}
          workForecast={greeting.workForecast}
          onClose={handleCloseGreeting}
        />
      )}

      {/* 5.84 연말 인사 카드 — 화면 전체를 덮는다. 카드가 고장 나도 앱은 그대로 */}
      {seasonCard && seasonCard.name === inspector && (
        <ErrorBoundary name="인사 카드" fallback={null} onError={() => setSeasonCard(null)}>
          <seasonCard.Host id={seasonCard.id} name={seasonCard.name} onDone={() => setSeasonCard(null)} />
        </ErrorBoundary>
      )}

      {globalDetail && (() => {
        const v = voyages[globalDetail.voyageKey];
        if (!v) return null;
        const sec = v[globalDetail.mode];
        const xrayMap = sec?.xrayList || {};
        const compMap = sec?.completed || {};
        const xraySeals = sec?.xraySeals || {};
        // M3.87: 위치 수정 충돌 검사용 - 같은 모드의 모든 컨테이너 (EDI + records 머지)
        const ediMap = sec?.ediContainers || {};
        const recMap = sec?.records || {};
        const allCnSet = new Set([...Object.keys(ediMap), ...Object.keys(recMap)]);
        const allContainers = [...allCnSet].map(cn => {
          const e = ediMap[cn] || {};
          const r = recMap[cn] || {};
          return { ...e, ...Object.fromEntries(Object.entries(r).filter(([k,vv]) => vv !== '' && vv != null)), cn, _comp: compMap[cn] || null };
        });
        return (
          <ContainerDetailModal
            c={globalDetail}
            comp={compMap[globalDetail.cn]}
            isXray={globalDetail.mode === 'discharge' && !!xrayMap[globalDetail.cn]}
            xraySeal={xraySeals[globalDetail.cn] || ''}
            xraySeals={xraySeals}   // 4.88: X-RAY 실 점검(중복·앞 세 자리)은 항차 실 전부로
            records={recMap}   /* 3.2-01: 통과분 문지기 재료 — 리스트 등재분은 작업분(재감사 P2-A) */
            mode={globalDetail.mode}
            voyageKey={globalDetail.voyageKey}
            voyageInfo={v.info}
            mfnList={v.discharge?.mfnList || null} mfnVoyage={v}   /* 4.58: MFN 컨이면 상자·출력 단추 */
            inspector={inspector}
            onClose={() => setGlobalDetail(null)}
            allContainers={allContainers}
          />
        );
      })()}
    </div>
  );
}
