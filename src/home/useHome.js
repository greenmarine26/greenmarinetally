// 홈의 속 — 자료 구독·저장(새 항차·예보·완료·되돌리기·삭제·지금 처리)·목록 셈. 그림은 없다. 옛 홈(src/old/HomeOld.jsx)·새 홈(src/new/HomeNew.jsx)이 같은 값과 같은 함수를 쓴다.
import { logWork } from '../activityLog.js';   // 5.66 «한 일»
import { useState, useMemo, useEffect, useRef } from 'react';
import { fbGetMyArchivedToday, fbSubscribeLaneInfo, fbSubscribeFeedback, fbCreateVoyage, fbDeleteVoyage, fbDeleteSection, fbSubscribePierCoords, fbUpdateVoyageInfo, fbArchiveVoyageBeforeDelete, fbRequestProcessNow, fbSubscribeProcessDone, fbSaveSectionData } from '../firebase.js';   // 1.42: 예보가 선적칸을 만든다
import { fbSubscribeShipPolicies } from '../shipPolicies.js';   // 1.83: 선박 실 정책 판 · 4.25: 상세에 그 배 정책 한 줄(matchShipPolicy)
import { db as _fbdb } from '../firebase.js';
import { shownBerthOf } from '../portMisCore.js';   // 5.69: 항차에 적힌 선석을 보여도 되는가(판정 한 벌)
import { lookPortMis } from '../portMisMatch.js';   // 2.78: PORT-MIS 호출 한 벌(베이매트릭스 신원)
import { forecastMatchOf } from '../utils.js';   // 4.87-10: 항차 핵심번호 비교 한 벌(지역 _voyCore 대체)
import { detectPierByGps, getPierFromBerth, isValidBerth, isPyeongtaekPort, ownDirCns, parsePortMisDateTime, parseCargoForecast, pilotToWorkMin, laneRouteOf, dayDiff, dayLabel, isWorkingNow, sideCancelled, bookingFillOfSec, planIsPast, planIsLive, planEndCompare, planDelayedLive, inspectorAllDone} from '../utils.js';   // 1.77-02: 도선→작업시작 환산 · 2.24: 평택 다음 항
import { myTodayWindowStart } from '../nlSearch.js';   // 5.31-03: termProgressOf 는 자동 완료에서 뺐다
import { isViewOnlyNow } from '../workChoice.js';   // 3.55-01: 조회만이면 쓰는 버튼을 아예 안 그린다   // 3.6-01: 페이스 한 벌 — 분모는 배가 일한 시간
import { healthSummary, heartbeatState } from '../health.js';  // V8.40: 항차 건강 요약
import { notePrevPortFleet } from '../prevPort.js';   // 5.81: 앞 항구 걸리는 시간을 빌릴 전체 항차
import { chiefDeskOf } from '../equipHold.js';   // 4.73 · 5.44-02: 호기 없는 수석은 «(수석)»
import { canOpenChief, isVisibleStaff, isTester, HIDDEN_STAFF } from '../staffList.js';   // 1.41: 수석 대시보드 버튼 노출 판정 단일화
import { isOwnerName } from '../adminGuard.js';   // TallyOne 1.19: 오답 미회신 줄은 소유자에게만   // V9.44: 수석 대시보드 버튼은 수석에게만  // V9.38: 배지 판정 단일 규칙(콘앱과 공용)
import { isOpenVoyage, lastWorkAt, completeFieldsOf, computeMyToday } from './homeCore.js';

//  ⚡ 지금 처리 — 옛 상세와 새 홈이 같은 함수를 부른다. voys = processVoysOf(voyage, modeDone) · zapSt = { zap, setZap, setZapMsg }.
export async function runProcessNow(voyage, _voys, inspector, { zap, setZap, setZapMsg }) {
  const _vsl = voyage?.info?.vsl || '';
  if (!_vsl || !_voys.length) return;
  const busy = zap === 'run';
  if (busy) return;
  setZap('run'); setZapMsg('요청 보냄');
  try {
    const _res = {};
    for (const _v of _voys) {
      const k = await fbRequestProcessNow(_vsl, _v, inspector || '');
      logWork('지금 처리하기', { voyageKey: voyage.key, mode: '' });
      const off = fbSubscribeProcessDone(k, (r) => {
        if (!r) return;
        _res[_v] = r;
        try { off && off(); } catch (offErr) { console.warn('[지금 처리] 구독 해제 실패', offErr); }
        if (Object.keys(_res).length < _voys.length) return;
        const _ok = _voys.every((x) => _res[x] && _res[x].ok);
        const _m = _voys.map((x) => (_voys.length > 1 ? `${x} ` : '') + (_res[x].msg || '')).join(' / ');
        setZap(_ok ? 'ok' : 'fail');
        setZapMsg(_ok ? `✅ ${_m}` : `❌ ${_m}`);
        setTimeout(() => { setZap(''); setZapMsg(''); }, 20000);
      });
    }
    setTimeout(() => setZap((s) => (s === 'run' ? 'timeout' : s)), 180000);
  } catch (err) {
    setZap('fail'); setZapMsg('❌ 요청 실패');
  }
}

export default function useHome({ voyages, inspectors, inspector, portMisData, pilotForecast, heartbeat }) {
  useMemo(() => notePrevPortFleet(voyages), [voyages]);   // 5.81: 그림이 줄을 그리기 전에 적어 둔다
  const [currentPier, setCurrentPier] = useState(null);    // { code, distance, name }
  const [gpsState, setGpsState] = useState('idle');         // 'idle' | 'loading' | 'denied' | 'ok' | 'far'
  const [pierFilter, setPierFilter] = useState('auto');     // 'auto' | 'PCTC' | 'PNCT' | 'all'
  // M6.17: 현재 GPS 좌표 (부두 좌표 등록용)
  // V8.35: 수집기 통보(신호) 기능 제거 — 자동 항차 등록이 대체(사용자 확정 2026-07-03).
  // 1주일(7일) 이상 지난 항차 자동 삭제. voyages 로드 후 1회 실행.
  //   V8.01: 기준을 createdAt → "마지막 작업 활동" 시각으로 변경 (사용자 확정 2026-06-16).
  //   배경: EDI를 작업 일주일 전에 미리 넣는 운영에서, createdAt 기준이면 작업 시작도 안 한
  //         항차가 7일 경과로 사라진다. 자동삭제는 실제 작업이 있었던 항차에만 적용해야 한다.
  //   안전장치 ①: 작업 활동(완료/실체위치 등)이 전혀 없는 항차는 절대 삭제하지 않음.
  //   안전장치 ②: createdAt 없는 옛 항차는 건드리지 않음(기존 보호 유지).
  const [autoCleanDone, setAutoCleanDone] = useState(false);
  useEffect(() => {
    if (autoCleanDone) return;
    //  3.60-18 (M16): 조회만 기기는 정본을 지우지 않는다(3.51 «조회만은 보기만») — 종전엔 모든 기기(조회만 폰 포함)가 이 정리를 돌려
    //    복원한 항차가 다른 폰에서 다시 지워지는 일(3.60-14 «복원 시켰는데 자동으로 사라지는 버그»)의 한 원인이었다. 조회만이면 1회 표식만 남기고 끝.
    if (isViewOnlyNow()) { setAutoCleanDone(true); return; }
    const entries = Object.entries(voyages || {});
    if (entries.length === 0) return;              // 아직 로드 전
    const WEEK = 7 * 86400000;
    const now = Date.now();
    const expired = entries.filter(([k, v]) => {
      const created = v?.info?.createdAt;
      if (typeof created !== 'number') return false;   // 안전장치 ②: createdAt 없는 옛 항차 보호
      const worked = lastWorkAt(v);
      if (worked === 0) return false;                  // 안전장치 ①: 작업 미시작 항차 절대 보호
      return (now - worked) > WEEK;                     // 마지막 작업 활동 기준 7일
    });
    setAutoCleanDone(true);                          // 1회만
    if (expired.length === 0) return;
    (async () => {
      for (const [key, v] of expired) {
        try {
          // 1주일 경과 = 작업 끝난 것으로 보고 archive 백업 → 성공 시에만 카드 삭제.
          //   M7.18b: 백업 실패 시 삭제 보류 — 다음 기회에 재시도(데이터 유실 방지).
          const ok = await fbArchiveVoyageBeforeDelete(v?.info?.imo, key, v);
          if (!ok) {
            console.warn(`[자동삭제] 백업 실패로 삭제 보류: ${key} (${v?.info?.vsl || ''})`);
            continue;
          }
          await fbDeleteVoyage(key, { archived: true });   // 3.60-19: 바로 위에서 보관소에 넣었다 — 휴지통 복사는 건너뜀
          console.log(`[자동삭제] 1주일 경과 항차 백업+삭제: ${key} (${v?.info?.vsl || ''})`);
        } catch (e) { console.error('[자동삭제] 실패:', key, e); }
      }
    })();
  }, [voyages, autoCleanDone]);

  // M6.17: Firebase 공유 부두 좌표 구독 — 다른 검수원이 등록한 좌표 자동 수신
  useEffect(() => {
    const unsub = fbSubscribePierCoords((coords) => {
      if (coords && Object.keys(coords).length > 0) {
        try {
          // Firebase 좌표를 localStorage에도 즉시 미러링 (detectPierByGps가 localStorage 봄)
          localStorage.setItem('master_pier_coords_v1', JSON.stringify(coords));
        } catch { /* 좌표를 기기에 못 남기면 다음에 다시 받는다 */ }
      }
    });
    return () => { if (typeof unsub === 'function') unsub(); };
  }, []);


  // M6.17: GPS 측정 함수 분리 (재측정 가능)
  const measureGps = (force = false) => {
    if (!navigator.geolocation) {
      setGpsState('denied');
      return;
    }
    if (!force) {
      try {
        const cached = localStorage.getItem('gm_current_pier');
        if (cached) {
          const { pier, timestamp } = JSON.parse(cached);
          if (Date.now() - timestamp < 5 * 60 * 1000) {
            setCurrentPier(pier);
            setGpsState(pier ? 'ok' : 'far');
            return;
          }
        }
      } catch (e) { /* 캐시를 못 읽으면 아래에서 GPS 를 새로 잰다 */ }
    }
    setGpsState('loading');
    navigator.geolocation.getCurrentPosition(
      pos => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const coord = { lat, lng };
        const pier = detectPierByGps(lat, lng);
        setCurrentPier(pier);
        setGpsState(pier ? 'ok' : 'far');
        try {
          localStorage.setItem('gm_current_pier', JSON.stringify({ pier, coord, timestamp: Date.now() }));
        } catch (e) { /* 위치 캐시를 못 남겨도 화면은 그대로 */ }
      },
      err => {
        console.warn('[HomePage] GPS 실패:', err.message);
        setGpsState('denied');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: force ? 0 : 300000 }
    );
  };

  // M5.82: GPS로 현 부두 판별 (한 번만)
  useEffect(() => {
    measureGps(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // M5.82: 항차마다 부두 정보 매칭
  //   M5.82 hotfix: PORT-MIS를 voyage.info보다 우선 (더 최신 데이터)
  //                 선박이 부두를 옮기면 PORT-MIS 갱신만으로 즉시 반영
  // V8.40: 항차 건강 요약(이상 건수) + 수집기 하트비트 상태 — 30초마다 경과 재계산.
  const [hbNow, setHbNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setHbNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);
  const healthIssueCount = useMemo(() => healthSummary(voyages).issueCount, [voyages]);
  const hbView = heartbeatState(heartbeat, hbNow);

  // ── 1.83 (검수사 확정 2026-08-19): 선박 실 정책 판 ──────────────────────────
  //   *"이미 지정한 선박은 선박메인 화면 한쪽에 보여주면 될듯합니다."*
  //   한번 정하면 거의 안 변하는 속성이라 조회가 목적 — 접이식, 탭하면 수정 모달(선박수정 모드).
  const [shipPols, setShipPols] = useState({});
  useEffect(() => {
    try { return fbSubscribeShipPolicies(_fbdb, setShipPols) || undefined; } catch (e) { return undefined; }
  }, []);

  // ── 2.09 (검수사 지시 2026-08-23): 각 선박 카드에 **항로 약자 + 항로 전체(기항 순서)** ──
  //   자료원은 수집기(MailPilot 2.0-05)가 올리는 `lane_info` — PCTC 「코드조회 › 서비스 Lane」 표.
  //   배정목록에는 항로 약자(info.lane)만 있고 기항 순서가 없다.
  //   ⛔ 시프팅 판정(portsBeforePtk)은 계속 lane_routes 를 쓴다 — 두 노드를 섞지 않는다.
  //   폴백은 lane_routes ∨ 내장 시드(laneRouteOf) — PNCT 전용 항로(KPX·PLS·PTLY·YTFF 등)는 터미널 표에 없다.
  const [laneInfo, setLaneInfo] = useState({});
  useEffect(() => {
    try { return fbSubscribeLaneInfo(setLaneInfo) || undefined; } catch (e) { return undefined; }
  }, []);
  const laneOf = useMemo(() => (lane) => {
    const k = String(lane || '').trim().toUpperCase();
    if (!k) return null;
    const e = laneInfo[k];
    if (e && Array.isArray(e.ports) && e.ports.length) {
      return { lane: k, name: e.name || '', ports: e.ports, src: e.src || '터미널 항로표' };
    }
    const r = laneRouteOf(k);
    if (r && Array.isArray(r.rotation) && r.rotation.length) {
      return { lane: k, name: '', ports: r.rotation, src: '앱 사전' };
    }
    return { lane: k, name: '', ports: [], src: '' };
  }, [laneInfo]);

  const voyagesWithPier = useMemo(() => {
    // ★ 1.77-02 — **선박 단위 값(도선 예보·PORT-MIS)을 아무 항차에나 붙이지 않는다.**
    //   검수사 지적 2026-08-17: *"089항차랑 088항차랑 같이 들어 오나요?"* — RZOR 한 배의 두 항차
    //   R088E·R089E 가 **둘 다 오늘 일정**으로 떴다. 오늘 도선은 한 번(09:30 입항 / 17:30 출항)뿐이고
    //   그건 배정표 현재 기항인 R088E 것이다.
    //   원인: `pilot_forecast[선박코드]` 는 **선박 단위**라 항차 구분이 없다. 수집기는 이미 이것을 알고
    //   배정과 대조해 «이 항차 것이 아니면 안 붙인다»(autoreg `_voy_scoped` H-11) — 그래서 R089E 에는
    //   planDate 가 없다. 그런데 **앱이 그 판정을 우회해** 선박 단위 값으로 직접 채웠다.
    //   → 같은 선박의 항차가 둘 이상이면, planDate 가 없는 쪽에는 선박 단위 값을 안 쓴다(일정 미상으로 둔다).
    const _voyCntByVsl = {};
    Object.values(voyages || {}).forEach((v) => {
      const s = String((v && v.info && v.info.vsl) || '').toUpperCase();
      if (s) _voyCntByVsl[s] = (_voyCntByVsl[s] || 0) + 1;
    });
    return Object.entries(voyages || {})
      .filter(([k, v]) => v && v.info)
      .map(([k, v]) => {
        const info = v.info || {};
        // PORT-MIS에서 매칭 시도 — 우선
        // 2.08-10 (검수사 «PORT-MIS 매칭 미확인 RZOR — 여러번 수정한거 같은데 어디를 수정?»):
        //   항차 화면(dictCallsign)은 베이사전 콜사인 폴백이 있는데 홈 카드는 info.callsign 만 봤다.
        //   RZOR 처럼 수집기가 콜사인을 못 싣는 배는 사전(ship_bay_dict_v3/{VSL}.callsign)이 정본.
        //  ★ 2.78 (검수사 «포트미스 호출 자료를 베이메트릭스 자료로 호출 바랍니다. 자꾸 틀리게
        //    호출하니 포트미스에 등록이 안되었다고 합니다» · «약자로 포트미스 조회하는 오류는
        //    없었으면 합니다. 선박 풀네임으로 조회하세요»):
        //    ⛔ 여기가 **4자 선박코드(info.vsl)를 선명과 앞 5자로 비교**하던 자리다 —
        //      SWTD 는 SAWASDEETHAILAND 와 영영 안 맞고 엉뚱한 배와 걸릴 수도 있었다.
        //    ⇒ 손매칭 4단계를 걷어내고 베이매트릭스 신원으로 찾는 공용 매처 한 벌을 부른다.
        const _look = lookPortMis(portMisData, info);
        const pm = _look.rec;
        // PORT-MIS 우선, 없으면 voyage.info 폴백
        // M6.18: 잘못된 berth 형식 (MBM 등) 필터링 — 표시 + 자동 정리
        const rawBerth = (pm && pm.berth) || shownBerthOf(info, _look);   // 5.69: 지난 기항 신고에서 저장된 선석이면 비운다(부두만 보인다)
        const berth = isValidBerth(rawBerth) ? rawBerth : '';
        const pier = (pm && pm.pier) || info.pier || getPierFromBerth(berth) || '';
        // V9.06-01: 예정작업일자(planDate — 수집기 예정 등록 "ETA ~ ETD") 폴백 (사용자 요청 2026-07-23)
        //   PORT-MIS 레코드가 없는 예정 항차가 '일정 미상'(④)으로 밀리던 것을 작업(예정)일자 순 정렬에 태움.
        //   PORT-MIS(신고·선석배정 기록)가 있으면 그대로 우선 — planDate는 없을 때만.
        const _pd = String(info.planDate || '');
        const _pdEta = _pd ? parsePortMisDateTime(_pd.split('~')[0].trim()) : null;
        const _pdEtd = _pd.includes('~') ? parsePortMisDateTime(_pd.split('~')[1].trim()) : null;
        // V9.34: 정렬 시각 선택 — '지나지 않은 일정'을 우선한다 (사용자 신고 2026-08-01, MCAP 629N).
        //   종전: PORT-MIS가 있으면 무조건 그것만 봤다(`pm ? pm.eta : null ?? planDate`).
        //   그래서 같은 콜사인의 '지난 기항' 레코드(MCAP V2EE9 = 6/28~6/29)가 남아 있으면,
        //   선석배정 planDate(08-02)와 도선 예보(08-02 04:30)가 미래를 가리켜도 '출항 지남'으로
        //   판정돼 홈 맨 아래로 밀렸다. 새 키(OBWH 2703E 등)는 PORT-MIS 매칭이 없어 정상이었고
        //   MCAP만 틀렸던 이유가 이것이다.
        //   규칙: 후보(도선예보 > 선석배정 > PORT-MIS) 중 ① 아직 안 끝난 것(etd 없음 또는 미래)을
        //   우선순위 높은 순으로 채택 ② 전부 지났으면 가장 최근 것. 세 출처가 다 없으면 종전대로 null.
        // V9.35: 작업일시의 진실은 **선석배정**이다 (사용자 확정 2026-08-01).
        //   "작업일시는 선석배정목록이 먼저 입니다. 도선만 해놓고 대기 하는 경우도 있으니까요."
        //   → 도선 예보는 도선사 배정일 뿐 작업 시작이 아니다. V9.34에서 도선을 1순위로 둔 것을 교정한다.
        //   출항 시각 표시(항차 상세의 ⚓ 도선 예보 줄)는 그대로 — 거기선 도선이 확정에 가깝다.
        // 1.77-02: 같은 선박 항차가 둘 이상인데 이 항차엔 planDate 가 없다 = 수집기가 «이 항차 것 아니다»로
        //   판정한 것이다. 그러면 선박 단위 값(도선·PORT-MIS)을 끌어오지 않는다.
        const _shipWide = !(_voyCntByVsl[(info.vsl || '').toUpperCase()] > 1 && _pdEta == null && _pdEtd == null);
        const _pfRec = _shipWide ? pilotForecast[(info.vsl || '').toUpperCase()] : null;
        const _pmRec = _shipWide ? pm : null;
        // 1.77-02: 도선 예보를 **직접** 쓸 때는 작업시작으로 환산한다(PNCT +120 · PCTC +90).
        //   ⚠ planDate 는 수집기가 이미 환산해 넣은 값이라 손대지 않는다(1.40-01 이중가산 사고).
        //     여기서 더하는 것은 planDate 가 없어 도선 원본을 그대로 쓰는 경우뿐이다.
        //     안 더하면 카드가 「09:30 ⚓도선」처럼 **도선 시각을 작업시작인 양** 보여준다
        //     (오답 1786057401908 «도선이 08시 30분인데 작업시간이 08시 30분 가능한가요?»의 뿌리).
        //   출항(nextDep)은 그대로 — 오프셋은 앞자리에만.
        const _pfArr = _pfRec ? parsePortMisDateTime(_pfRec.nextArr) : null;
        const _cands = [
          { p: 3, src: 'plan', eta: _pdEta, etd: _pdEtd },                        // ① 선석배정(작업일시의 기준)
          { p: 2, src: 'pilot', eta: _pfArr != null ? _pfArr + pilotToWorkMin(pier) * 60000 : null,
                  etd: _pfRec ? parsePortMisDateTime(_pfRec.nextDep) : null },     // ② 도선 예보(작업시작 환산)
          { p: 1, src: 'portmis', eta: _pmRec ? parsePortMisDateTime(_pmRec.eta) : null,
                  etd: _pmRec ? parsePortMisDateTime(_pmRec.etd) : null },         // ③ PORT-MIS 신고
        ].filter(c => c.eta != null || c.etd != null);
        const _now = Date.now();
        const _live = _cands.filter(c => (c.etd == null ? (c.eta == null || c.eta >= _now) : c.etd >= _now));
        const _pick = _live.length
          ? _live.sort((a, b) => b.p - a.p || (a.eta ?? a.etd) - (b.eta ?? b.etd))[0]
          : (_cands.sort((a, b) => (b.etd ?? b.eta ?? 0) - (a.etd ?? a.eta ?? 0))[0] || null);
        //  4.64-07 (검수사 2026-11-05 23:38 «시작예정 시간이 없는 항차») — 선석배정의 작업 끝이 지나면 «아직 안 끝난 후보» 는 도선 출항뿐이라 시작(eta)이 비었다
        //    (ATPR 2649E — 배정 11-05 00:00 ~ 11-06 03:00 · 도선 출항 07:00 → 줄이 «시작 미정»). 시작 예정은 지난 사실이므로 그 항차 자기 선석배정 값으로 채운다.
        const _planEta = _pick && _pick.eta == null ? _pdEta : null;
        // TallyOne 1.12: **자료 완성율** — 홈 목록 1차 정렬키 (검수사 확정 2026-08-06).
        //   "자료가 완성된 걸 맨 위에 올리고 완성율을 기준으로. 금일 작업 선박이라도 자료가 없으면
        //    자료 있는 선박 밑에 놓고, 자료가 올라오면 작업순서 순으로 위로."
        //   "양하/선적 둘 다 완성된 게 우선. 단 양하만·선적만 있는 것은 그에 해당하는 것이 완성되면 그것도 우선."(ATPR류)
        //   완성 = **EDI와 리스트가 맞아떨어짐** → 완성율 = 매칭 / 모수. 카드의 '매칭' 숫자와 같은 규칙을 쓴다
        //   (computeStats와 어긋나면 카드는 100%인데 순서는 아래인 일이 생긴다).
        const _readyOf = (sec, m) => {
          if (!sec) return null;                       // 섹션 자체가 없는 항차 — 계산에서 뺀다
          const _edi = sec.ediContainers || {};
          const _ptk = new Set();
          Object.entries(_edi).forEach(([key, c]) => {
            if (!c) return;
            if (m === 'discharge' ? isPyeongtaekPort(c.pod) : isPyeongtaekPort(c.pol)) _ptk.add(c.cn || key);
          });
          const _rec = new Set(ownDirCns(sec.records || {}, m));   // 1.11: 반대 방향 리스트 제외
          const matched = [...(_ptk)].filter(cn => _rec.has(cn)).length;
          // 플랜 슬롯(__SLOT_ — 컨번호 미배정 자리)은 매칭될 수 없으므로 모수에서 뺀다.
          const slots = [...(_ptk)].filter(cn => String(cn).startsWith('__')).length;   // 3.26: `__BOOK_` 도 자리
          //   모수는 EDI 평택분과 리스트 중 **큰 쪽**. 한쪽만 있으면 완성율이 낮게 나오고,
          //   둘 다 있고 맞아떨어져야 1.0 이 된다.
          //   3.26: 부킹 자리가 있으면 «자리를 채운 실번호 수»가 매칭에 더해지고 분모는 실번호 EDI + 자리(계획 전체)와 리스트 중 큰 쪽
          //     — 실번호 EDI 와 자리가 섞인 배(부분 부킹)에서도 실번호 매칭을 버리지 않는다(3차 감사).
          const _bf = bookingFillOfSec(sec, m);
          const matchedAll = matched + (_bf ? Math.min(_bf.real, _bf.slots) : 0);
          const den = Math.max(_ptk.size - slots + (_bf ? _bf.slots : 0), _rec.size);
          return den > 0 ? { matched: matchedAll, den } : null;    // 자료가 아예 없는 섹션
        };
        // TallyOne 1.13-01: **예정 섹션은 voy_d / voy_l 이 진실이다.** 섹션 노드 유무로 보면 안 된다.
        //   사건(검수사 신고 2026-08-06): 양하만 들어온 배가 `✅ 자료 확정`으로 떴다. 양하·선적을
        //   둘 다 하는 배인데도. 원인 — 선적 섹션 노드가 아직 없으니 계산에서 통째로 빠져
        //   "양하 하나만 100%" = 전체 100% 가 됐다.
        //   실측: TNJP 26356E(voy_d 26356E · voy_l 26356W) — discharge 만 존재. SWDN 2608N 도 같다.
        //   ATPR 2636E 처럼 voy_d 만 있는 배는 양하만으로 확정이 맞다(검수사: "ATPR은 양하만 선적만이 있으니").
        const _info = v.info || {};
        const _expect = [];
        if (_info.voy_d) _expect.push('discharge');
        if (_info.voy_l) _expect.push('loading');
        if (!_expect.length) _expect.push(_info.mode === 'loading' ? 'loading' : 'discharge');   // 옛 항차 폴백
        // 섹션마다 완성율을 따로 낸다. 자료가 아직 없는 예정 섹션은 0 — 몇 대일지 모르므로 가중치는 균등하다.
        const _srAll = _expect.map(m => {
          const r = _readyOf(m === 'discharge' ? v.discharge : v.loading, m);
          return { mode: m, ratio: r ? r.matched / r.den : 0, has: !!r };
        });
        // 1.93-03 (검수사 실측 SWSP — 터미널 «P/I, 양하 없음»·배정 0 인데 카드엔 «⏳ 양하자료 대기중»):
        //   배정목록에도 0 인 모드는 기다릴 자료가 아니다 — 예정 섹션에서 뺀다(자료가 실제로 오면 다시 포함).
        //   MissingSideNote(1.78)와 같은 판정: 배정 수량이 «확인된 0»(null 아님) && 그 모드 자료 없음.
        const _srKept = _srAll.filter(x => {
          const q = x.mode === 'discharge' ? _info.planDis : _info.planLod;
          //  2.67-02: 자료가 **와 있어도** 배정이 0 이면 기다릴 것이 아니다 — 전량 캔슬(PCSZ 2626W).
          //    종전 조건은 «자료 없음» 일 때만 걸러서 캔슬 항차에 «⏳ 선적자료 대기중» 이 남았다.
          if (sideCancelled(_info, x.mode)) return false;
          return !(q != null && Number(q) === 0 && !x.has);
        });
        const _sr = _srKept.length ? _srKept : _srAll;   // 전부 걸러지면 폴백(왜곡 방지)
        const _rDen = _sr.filter(x => x.has).length;   // 자료가 들어온 예정 섹션 수
        const _done = _sr.filter(x => x.ratio >= 0.9999);
        const _wait = _sr.filter(x => x.ratio < 0.9999);
        return { key: k, ...v, _berth: berth, _pier: pier, _rawBerth: rawBerth,
                 _pm: pm,   // 2.26: 「평택 다음」 판정용 — PORT-MIS 차항지가 1순위다
                 // 1.40-01: PORT-MIS **항 도착** 시각 원본 (검수사 확정 2026-08-10).
                 //   "포트미스는 항 도착시간이고 도선은 도선 시작입니다. 그리고 포트미스는 세관에 신고된
                 //    시간이기 때문에 따로 표기 해야 합니다."
                 //   → 작업시작으로 환산하지 않는다(+30분은 수집기가 planDate 에만 적용). 여기는 신고 원본.
                 _pmEta: (pm && pm.eta) || '',
                 // TallyOne 1.13-01: 예정 섹션들의 완성율 평균. 둘 다 해야 하는 배는 둘 다 채워야 1.0 이 된다.
                 _ready: _sr.length ? _sr.reduce((t, x) => t + x.ratio, 0) / _sr.length : 0,
                 _hasData: _rDen > 0,                     // TallyOne 1.12: 자료가 하나라도 있는가(EDI든 리스트든)
                 // 일부만 끝났으면 무엇을 기다리는지 카드에 적는다 — '선적자료 대기중'(검수사 요청 2026-08-06).
                 _waitFor: (_done.length > 0 && _wait.length > 0)
                   ? _wait.map(x => (x.mode === 'discharge' ? '양하' : '선적')).join('·') : '',
                 // 예정 섹션 중 **자료가 한 번도 안 들어온** 것이 있는가 — 확정 자격 판정에 쓴다.
                 _missingSection: _sr.some(x => !x.has),
                 // TallyOne 1.13: 자료가 마지막으로 들어온 시각. EDI·리스트만 본다(X-RAY 제외 — 확정 뒤 붙는 자료).
                 //   `{mode}/dataAt` 이 1.13 부터 기록된다. 그 전에 등록된 항차는 EDI 업로드 시각으로 폴백한다.
                 _dataAt: Math.max(
                   Number(v.discharge?.dataAt) || 0, Number(v.loading?.dataAt) || 0,
                   Number(v.discharge?.raw?.edi?.uploadedAt) || 0, Number(v.loading?.raw?.edi?.uploadedAt) || 0,
                 ),
                 _etaMs: _pick ? (_pick.eta ?? _planEta) : null,     // V9.01: 작업시간 근접 정렬용 · 4.64-07: 도선 출항만 남은 배도 시작 예정은 선석배정 값으로 채운다
                 _etdMs: _pick ? _pick.etd : null,
                 _etaSrc: _pick ? _pick.src : '' };    // V9.35: 작업일시 배지 출처 표기용
      })
      .sort((a, b) => {
        // ★ TallyOne 1.77 — **작업일시가 1순위다** (검수사 확정 2026-08-17: "선박 순서도 작업 일시순으로").
        //   종전(1.12)엔 ①자료 완성율 ②자료 유무가 앞에 있어 시간 순서가 통째로 깨졌다.
        //   그 규칙(검수사 원문 "금일 작업 선박이라도 자료가 없으면 자료 있는 선박 밑에 놓고")은
        //   **폐기가 아니라 동률 판정으로 내려왔다** — 검수사 확답: "작업일시 먼저, 같은 시간대면 자료 있는 배 위".
        //   08:00 처럼 같은 시각에 여러 배가 서는 일이 흔해서 그 동률 판정이 실제로 쓰인다.
        //   등급: ⓪작업 중·예정(작업시작 빠른 순 한 줄) ①출항 지남(최근 순) ②일정 미상(등록 최신순)
        //   ⚠ 종전엔 '작업 중'과 '입항 예정'이 다른 등급이라 두 덩어리로 갈렸다 — 그것도 시간순을 깨는 요인이었다.
        const now = Date.now();
        const rank = (v) => {
          const eta = v._etaMs, etd = v._etdMs;
          if (planIsLive(eta, etd, now)) return [0, eta];   // 4.51: 로그인 현황판과 한 벌(utils.planIsLive)
          // V9.36-01: 도선만 있는 항차(nextArr 없이 nextDep만 — "도선만 잡고 대기")가 미상으로
          //   떨어지던 결함. etd만 미래면 같은 급에 두고 그 시각으로 줄 세운다.
          if (eta == null && etd != null && etd >= now) return [0, etd];
          if (etd != null && etd < now) return [1, -etd];
          return [2, -(v.info.createdAt || 0)];
        };
        const ra = rank(a), rb = rank(b);
        if (ra[0] !== rb[0]) return ra[0] - rb[0];
        if (ra[1] !== rb[1]) return ra[1] - rb[1];
        // ── 여기부터는 작업시작이 **같을 때만** 갈린다 ──
        // 1.77-01 검수사 확정 2026-08-17: *"같은 시작시간이라고 끝나는 시간이 먼저인 걸 앞에 놓겠습니다.
        //   이유는 먼저 사라지기 때문입니다."* · *"같이 08시 시작이지만 하나는 16:00 하나는 중간
        //   하나는 그 다음날까지 갑니다."* → **끝나는 시각이 빠른 배가 위.** 종료 미상은 뒤로.
        {   // 4.51: 이 동률 규칙은 utils.planEndCompare 한 벌 — 로그인 현황판도 같은 함수로 잇는다
          const te = planEndCompare(a._etdMs, b._etdMs);
          if (te) return te;
        }
        if (!!b._hasData !== !!a._hasData) return (b._hasData ? 1 : 0) - (a._hasData ? 1 : 0);
        return (b._ready || 0) - (a._ready || 0);
      });
  }, [voyages, portMisData, pilotForecast]);

  // TallyOne 1.19: 미회신 오답 감시 — **소유자에게만.**
  //   검수사 지시 2026-08-06: 오답 리포트는 #/chief 안에 있어서 그 화면을 열어야만 보인다.
  //   전 검수원 방송(fbSetBroadcast)은 쓰지 않는다 — 현장 검수원이 할 수 있는 일이 아니라
  //   화면만 시끄러워진다. 권한 판정은 이미 있는 isOwnerName 을 그대로 쓴다.
  const [fbUnanswered, setFbUnanswered] = useState(0);
  useEffect(() => {
    if (!isOwnerName(inspector)) return;            // 소유자가 아니면 구독 자체를 안 건다
    return fbSubscribeFeedback((fb) => {
      const n = Object.values(fb || {}).filter(f =>
        f && (f.query || '').trim() && !f.claudeStatus && !f.resolved).length;
      setFbUnanswered(n);
    });
  }, [inspector]);

  // TallyOne 1.13: **자료 확정 시각 자동 기록** (검수사 확정 2026-08-06 — "앱이 자동으로").
  //   완성율(EDI·리스트 100% 매칭)이 처음 1.0 이 된 순간 `info.dataFixedAt` 을 남긴다.
  //   이 시각이 있어야 그 뒤 자료가 또 들어왔을 때 "수정본"으로 구분할 수 있다.
  //   이미 있으면 절대 덮지 않는다 — 확정은 한 번뿐이고, 덮으면 수정본 판정이 영영 안 뜬다.
  const _fixedWrote = useRef(new Set());
  useEffect(() => {
    for (const v of voyagesWithPier) {
      if (!v?.key || v._ready < 0.9999) continue;
      if (v.info?.dataFixedAt) continue;
      if (_fixedWrote.current.has(v.key)) continue;   // 같은 화면에서 중복 쓰기 방지
      _fixedWrote.current.add(v.key);
      fbUpdateVoyageInfo(v.key, { dataFixedAt: Date.now() })
        .catch(e => console.warn('[dataFixedAt] 자료 확정 시각 기록 실패 —', v.key, e));
    }
  }, [voyagesWithPier]);

  // TallyOne 1.13-01: **잘못 찍힌 확정 기록 자동 정리.**
  //   1.13 이 예정 섹션을 섹션 노드 유무로 봐서, 양하만 들어온 배(선적 예정)를 확정으로 기록해 버렸다
  //   (실측 2026-08-06 17:14 — TNJP 26356E · SWDN 2608N). 코드만 고치면 그 기록이 남아 계속 '확정'으로 뜬다.
  //   지우는 조건을 **좁게** 잡는다: 예정 섹션 중 **자료가 한 번도 안 들어온** 것이 있을 때만.
  //   정상적인 '수정본'(모든 섹션에 자료가 있는데 매칭이 잠깐 어긋난 상태)은 건드리지 않는다 —
  //   거기서 확정 기록을 지우면 수정본 표기가 사라진다.
  const _fixedCleared = useRef(new Set());
  useEffect(() => {
    for (const v of voyagesWithPier) {
      if (!v?.key || !v.info?.dataFixedAt) continue;
      if (!v._missingSection) continue;
      if (_fixedCleared.current.has(v.key)) continue;
      _fixedCleared.current.add(v.key);
      console.warn('[dataFixedAt] 자료 없는 예정 섹션이 있어 확정 기록을 지웁니다 —', v.key);
      fbUpdateVoyageInfo(v.key, { dataFixedAt: null })
        .catch(e => console.warn('[dataFixedAt] 확정 기록 정리 실패 —', v.key, e));
    }
  }, [voyagesWithPier]);

  // M6.18: 잘못된 berth가 voyage.info에 저장되어 있으면 백그라운드 자동 정리
  //   M6.13 자동 정리는 VoyagePage 진입 시에만 동작 — HomePage에서도 처리
  useEffect(() => {
    voyagesWithPier.forEach(v => {
      const info = v.info || {};
      const stored = info.berth || '';
      if (stored && !isValidBerth(stored)) {
        fbUpdateVoyageInfo(v.key, { berth: '', pier: '' }).catch(e =>
          console.warn('[M6.18] HomePage berth 자동 정리 실패:', v.key, e)
        );
      }
    });
  }, [voyagesWithPier]);

  // M5.82: 부두별 그룹화 + 현 부두 우선
  const _chiefBtn = canOpenChief(inspector, isOwnerName(inspector));
  const _viewOnly = isViewOnlyNow();   // 3.55-01   // 3.54: 수집기 줄 옆 절반 자리 — 보이는 사람에게만
  const effectivePier = pierFilter === 'auto' ? currentPier?.code : (pierFilter === 'all' ? null : pierFilter);
  // ★ 4.01(검수사 2026-10-04 «자료 없음 선박까지 보여줄 필요는 없다고 생각합니다. 자료가 들어 오면 그때 보여주는게 나을듯 합니다»):
  //   자료가 하나도 없는 항차(카드에 «자료 없음» 이 뜨는 것)는 목록에서 빼고 맨 아래 «자료 대기» 한 줄에 접어 둔다. 자료가 들어오면 저절로 위 목록으로 올라온다.
  //   판정은 카드 문구와 같은 `_hasData`(EDI든 리스트든 한쪽이라도) + 카톡 물량 예보(info.forecast) — 물량 예보가 있는 배는 자료가 있는 것으로 본다.
  //   ⚠ 아예 지우지 않는다 — 자료가 없는 배는 목록에서 열어야만 EDI 를 직접 올릴 수 있다(새로 만든 항차도 처음엔 자료가 없다).
  //   ⚠ 접은 줄도 언마운트하지 않는다(`hidden`) — VoyageCard 의 departBadgeAt sticky 기록이 죽으면 콘앱 출항 표시가 멈춘다.
  const _isWaitData = (v) => !v._hasData && !v.info?.forecast;
  //  이미 지난 배(출항 — 없으면 작업시작 — 이 지금보다 앞) · 2.82-01 채움에서 건너뛰는 배와 같은 판정 한 벌
  const _isPastVoy = (v, now) => planIsPast(v?._etaMs, v?._etdMs, now);   // 4.51: 판정은 utils.planIsPast 한 벌(로그인 현황판 공용)
  const _pierFirst = (arr) => {
    if (!effectivePier) return arr;
    const here = arr.filter(v => v._pier === effectivePier);   // 현 부두 위로
    const others = arr.filter(v => v._pier !== effectivePier);
    return [...here, ...others];
  };
  const list = useMemo(() => _pierFirst(voyagesWithPier.filter(v => !_isWaitData(v))), [voyagesWithPier, effectivePier]);
  const waitList = useMemo(() => _pierFirst(voyagesWithPier.filter(_isWaitData)), [voyagesWithPier, effectivePier]);

  const { openList, foldList } = useMemo(() => {
    const o = [], f = [];
    for (const v of list) (isOpenVoyage(v) ? o : f).push(v);
    //  ★ 2.82 (검수사 지시 2026-08-29) — *«검수앱 홈화면 항차 목록도 기본 6개는 보이게 해주세요.
    //    작업 일시 순으로»*. 실측 2026-08-29: 활성 15항차 중 펼쳐지는 것이 **2개**뿐이었다
    //    (나머지는 D+2 이후라 접힌 채였고, 화면이 비어 보였다).
    //    ⇒ 작업중·당일·명일이 6개에 못 미치면 **접힘 앞에서 끌어와** 6개를 채운다.
    //    `list` 는 이미 ①현 부두 우선(현장순) ②작업일시 순으로 서 있으므로 **앞에서 가져오면 순서가 맞다** —
    //    여기서 다시 정렬하지 않는다(정렬 두 벌 금지).
    //  ⛔ 2.82-01: 채울 때 **이미 지난 배는 건너뛴다.** 실측 — TMPZ 2027E(작업 08-18, 열흘 전)가
    //    채움에 끌려 목록 맨 위로 올라올 수 있었다. 검수사가 원한 것은 «앞으로 올 배»다.
    const MIN_OPEN = 6;
    const _now = Date.now();
    const _past = (v) => _isPastVoy(v, _now);   // 4.25 2차: 판정 한 벌 — 컴 날짜 묶음(아래 groups)도 같은 함수로 «그 밖의 배»를 고른다
    const _rest = [];
    while (o.length < MIN_OPEN && f.length) {
      const v = f.shift();
      if (_past(v)) { _rest.push(v); continue; }   // 지난 배는 접힘에 그대로 둔다
      o.push(v);
    }
    return { openList: o, foldList: [..._rest, ...f] };
  }, [list]);

  const activeInspectors = useMemo(() => {
    const out = {};
    Object.values(inspectors || {}).forEach(i => {
      if (!i || !i.lastVoyage || !i.lastActive) return;
      if (i.loggedIn === false) return;              // V7.94-14: 로그아웃 마킹 제외
      if (Date.now() - i.lastActive > 90000) return; // 90초 이내만
      if (!isVisibleStaff(i.name, isOwnerName(inspector))) return;   // 1.73: 개발·시험 계정은 소유자에게만
      if (chiefDeskOf(i, i.lastVoyage)) return;      // 5.44-02: 호기를 고르지 않은 수석은 chiefNames 가 «(수석)» 으로 한 번만 낸다
      if (!out[i.lastVoyage]) out[i.lastVoyage] = [];
      out[i.lastVoyage].push({ name: i.name, mode: i.lastMode });
    });
    return out;
  }, [inspectors, inspector]);

  //  ★ 새 항차 만들기 — 옛 홈·새 홈이 같은 함수를 부른다(저장 값 한 벌).
  const createVoyage = async (mode, vsl, voy) => {
    if (!vsl.trim() || !voy.trim()) return '';
    const key = `${vsl.trim().toUpperCase().replace(/\s+/g, '')}_${voy.trim().toUpperCase()}`;
    const upVoy = voy.trim().toUpperCase();
    // M6.46: mode별로 voy_d / voy_l 명시 저장 (EDI에 의존하지 않음)
    //   양하 항차 생성 → voy_d 정확. 선적 항차 생성 → voy_l 정확.
    //   "다른 mode 섹션 추가" 시 별도 voy 입력 받음 (VoyagePage)
    const info = {
      vsl: vsl.trim().toUpperCase(),
      voy: upVoy,
      mode,
      createdAt: Date.now(),
      createdBy: inspector || '',
    };
    if (mode === 'discharge') info.voy_d = upVoy;
    else if (mode === 'loading') info.voy_l = upVoy;
    await fbCreateVoyage(key, info);
    logWork('항차 등록', { voyageKey: key, mode });
    return key;
  };

  //  5.59: 새 화면 홈도 같은 삭제를 부른다(삭제 판정·잔재 정리 한 벌).
  const deleteVoyagePart = async (key, action) => {
    // V9.05-03: 섹션 삭제 시 해당 voy 필드도 함께 제거 — 한쪽만 지웠는데 info.voy_d/voy_l이
    //   남아 목록·검색(599행 some)·수집기 재등록 판정이 유령 항차를 계속 보던 버그.
    //   RTDB update에 null을 주면 그 키가 삭제된다.
    // V9.57: 잔재 정리 확대 — 해당 모드의 완료 표시({mode}Done/{mode}DoneAt)도 지우고,
    //   info.voy는 남은 쪽 항차(voy_l 또는 voy_d, 둘 다 없으면 null)로, info.mode도 남은 쪽으로 재기입.
    //   종전엔 삭제된 쪽의 voy·mode·완료 기록이 남아 목록 표기·검수완료 판정·재등록이 어긋났다.
    const v = voyages[key];
    if (action === 'discharge') {
      await fbDeleteSection(key, 'discharge');
      const hasL = !!(v?.loading && Object.keys(v.loading).length > 0);
      await fbUpdateVoyageInfo(key, {
        voy_d: null, dischargeDone: null, dischargeDoneAt: null, dischargeDoneAuto: null, dischargeDoneCancelled: null,
        voy: v?.info?.voy_l || null,
        mode: hasL ? 'loading' : null,
      });
    } else if (action === 'loading') {
      await fbDeleteSection(key, 'loading');
      const hasD = !!(v?.discharge && Object.keys(v.discharge).length > 0);
      await fbUpdateVoyageInfo(key, {
        voy_l: null, loadingDone: null, loadingDoneAt: null, loadingDoneAuto: null, loadingDoneCancelled: null,
        voy: v?.info?.voy_d || null,
        mode: hasD ? 'discharge' : null,
      });
    }
    else if (action === 'all') await fbDeleteVoyage(key);
    else return;
    logWork('항차 지움', { voyageKey: key, mode: action === 'all' ? '' : action });
  };

  // M7.23: 이중 확인 1단계 — 검수사가 항차에서 누르는 '완료'는 삭제가 아니라
  //   '검수 완료(수석 확인 대기)' 표시만. 실제 archive 백업+보관소 기록+삭제는
  //   수석이 대시보드 진행 상황에서 최종 '완료 저장'을 누를 때만 실행.
  //   (2명이 나눠 작업 중 한 명이 자기 자리 완료를 전체 완료로 잘못 눌러 삭제되는 사고 방지)
  // V7.90: 완료를 양하/선적으로 분리 — 작업시간 구분 + 콘앱 분리작업 자동 판정의 근거.
  //   mode='discharge'|'loading'. 보유 모드가 전부 완료되면 기존 "수석 대기" 상태가 됨.
  const completeVoyage = async (key, mode) => {
    try {
      await fbUpdateVoyageInfo(key, completeFieldsOf(mode, Date.now(), false));   // 5.03 건1: 자동 완료와 같은 함수 한 벌
      logWork('검수 완료', { voyageKey: key, mode });
    } catch (e) {
      console.error('[검수완료 표시] 실패:', key, e);
      alert('검수 완료 표시 중 오류가 발생했습니다.');
    }
  };
  // 검수사가 누른 모드별 완료를 수석 확인 전 되돌리기
  const undoInspectorDone = async (key, mode) => {
    try {
      //  5.03 건1: 사람이 취소한 항차는 앱이 다시 자동 완료로 되쓰지 않는다 — «…DoneCancelled» 표식을 남긴다.
      const f = mode === 'discharge'
        ? { dischargeDone: false, dischargeDoneAt: null, dischargeDoneCancelled: true }
        : { loadingDone: false, loadingDoneAt: null, loadingDoneCancelled: true };
      await fbUpdateVoyageInfo(key, f);
      logWork('검수 완료 취소', { voyageKey: key, mode });
    } catch (e) { console.error('[검수완료 취소] 실패:', key, e); }
  };
  // 보유 모드 전부 완료 여부 (구 inspectorDone 데이터 하위호환)
  const isAllDone = (v) => inspectorAllDone(v);   // 4.55-01: 판정은 utils.inspectorAllDone 한 벌 — 수석 대시보드 진행 줄·17시 보관·미르와 같다(선적 EDI 대기 배는 «선적 있음»)

  //  V9.02 카톡 물량 예보 — 읽기(항차 찾기 포함)와 저장. 옛 홈·새 홈이 같은 함수를 부른다.
  const readForecast = (fcText) => {
    const fc = fcText.trim() ? parseCargoForecast(fcText) : null;
    // V9.57: 항차 매칭에 voyCore 비교 적용 — 0패딩·방향 표기 차이(0529W vs 529W)로 예보가
    //   등록 항차를 못 찾던 문제. 정확 일치 → 핵심번호 일치 순으로 본다.
    // 1.43: 항차번호가 없는 예보(연태훼리 등)는 **담당자로 추정한 선박 + 그 날짜**로 찾는다.
    //   검수사 지적: "판단할 근거가 있습니다. 일자와 담당자입니다."
    //   순서 — ① 항차번호 정확·핵심 일치 ② 선박코드 일치 ③ 선박코드 + planDate 날짜 일치.
    //   ③은 같은 배가 여러 항차로 떠 있을 때 그날 것을 고르기 위한 것이다.
    const match = fc ? forecastMatchOf(voyagesWithPier, fc) : null;   // 5.29: 고르는 규칙은 utils.forecastMatchOf 한 벌(수집기 카톡 읽기와 같은 답)
    return { fc, match };
  };
  const saveForecast = async (fc, match, fcText, fcImage) => {
    if (!fc || !match) return false;
    // ── TallyOne 1.42: **예보가 자기 칸을 알아서 만든다** (검수사 확정 2026-08-10) ──
    //   검수사 신고: *"선적자료인데 맨밑에 보여주는곳은 양하 항차에 저장이라고 되어 있습니다."*
    //   저장 위치는 틀리지 않았다(이 앱은 항차 키 하나에 양하·선적 섹션이 같이 산다).
    //   진짜 문제는 **그 항차에 선적칸(voy_l)이 없었던 것**이고, 그래서 이런 일이 줄줄이 났다.
    //     voy_l 없음 → loading 섹션 없음 → 선적 탭 안 뜸 → 자료 넣을 곳이 없다(검수사 신고)
    //   직전 항차 R084E 에는 voy_l=R084W 가 있었다. 이번 R085E 만 손으로 만들며 빠졌다 —
    //   같은 날 아침에 고친 planDate 결측과 **같은 뿌리**(수동 생성 시 칸이 안 채워진다).
    //   ⛔ 값이 있는 칸은 덮지 않는다. 비어 있을 때만 원문 항차번호로 채운다.
    const _isL = (fc.mode || 'loading') === 'loading';
    const _slot = _isL ? 'voy_l' : 'voy_d';
    const _sec = _isL ? 'loading' : 'discharge';
    const _patch = {};
    if (fc.voy && !match.info[_slot]) _patch[_slot] = fc.voy;
    // ⚠ 1.43-01: **섹션 생성은 칸 채우기와 독립이다.**
    //   1.42 는 섹션 생성을 `칸이 비었을 때` 조건 **안에** 두었다. 그래서 OBWH 2709E 처럼
    //   `voy_l=2710W` 는 있는데 loading 섹션이 없는 항차에서 통째로 건너뛰었다 —
    //   예보는 저장됐는데 **선적 탭이 안 생겼다**(검수사 신고 2026-08-10).
    //   → 이 모드의 항차번호가 정해져 있으면(원래 있었든 방금 넣었든) 섹션이 없을 때 만든다.
    const _slotVoy = match.info[_slot] || _patch[_slot];
    if (_slotVoy && !match[_sec]) {
      try { await fbSaveSectionData(match.key, _sec, { _created: Date.now() }); }
      catch (e) { console.error('[예보] 섹션 생성 실패', match.key, _sec, e); }
    }
    await fbUpdateVoyageInfo(match.key, { ..._patch, forecast: {
      voy: fc.voy, mode: fc.mode || 'loading', full: fc.full, empty: fc.empty, luggage: fc.luggage,
      teu: fc.teu || null, calc: fc.calc, vans: fc.vans, summary: fc.summary || '',
      // V9.03: 긴급/수화물 컨번호 — 리스트·카고플랜 마커는 렌더 시점에 이 목록으로 주입
      //   (EDI가 예보보다 늦게 와도, EDI가 갱신돼도 마커 유지 — 연태훼리 CLL 메일)
      urgentCns: fc.urgentCns || [], luggageCns: fc.luggageCns || [], luggageSeals: fc.luggageSeals || {},
      ...(fc.lolo ? { lolo: fc.lolo } : {}),   // 4.30: 크레인(LO LO) 대수 — 덱플랜 자동 입력이 쓴다(개수 집계와 별개)
      // 1.42: 카톡으로 온 **그림**(덱 그림 등). 검수사 확정 — "덱플랜파일이 아니라 그림을 올리는것입니다."
      //   1600px JPEG 로 줄여 담는다(사진 보고와 같은 축소기). 없으면 기존 그림을 지우지 않는다.
      ...(fcImage ? { image: fcImage, imageAt: Date.now() } : {}),
      raw: fcText, at: Date.now(), by: inspector || '',
    } });
    logWork('예보 입력', { voyageKey: match.key, mode: _sec });
    return true;
  };

  // ── ★ 4.25 홈 배치(판 D) ─────────────────────────────────────────────────
  //   검수사 2026-10-12 19:42 «검수앱과 수석대쉬보드의 폰화면과 컴퓨터의 화면이 복잡하고 난해 합니다 … 간결하고 보기 좋게»
  //   · 불편 «한 화면에 항목이 너무 많다 · 글자가 작아 안 보인다 · 어디에 뭐가 있는지 찾기 어렵다» · 2026-10-13 00:53 «전부 클로드 안대로».
  //   컴(1024px 이상) — 상태 띠 한 줄 + 왼쪽 배 목록(묶음 작업 중 → 오늘 → 내일 → 날짜 → 그 밖의 배 · 맨 아래 접힘 둘) + 오른쪽 고른 배 상세
  //     (종전 카드 한 장의 내용 전부 + 베이별 진행 · 자료 대수). 페이지 스크롤 없음 — 목록·상세는 칸 안에서 구른다.
  //   폰 — 상태 띠 + 조작 줄(같은 높이 셋) + 배 줄. 줄을 누르면 그 배 전체화면 시트(컴 상세와 같은 내용 · [양하 열기][선적 열기]).
  //   처리기(새 항차·예보·삭제·완료·되돌리기·지금 처리·목적지 확인·실 정책)는 자리만 옮겼다 — 본문은 그대로다.
  const [wide, setWide] = useState(() => (typeof window === 'undefined' ? true : window.innerWidth >= 1024));
  useEffect(() => {
    const on = () => setWide(window.innerWidth >= 1024);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  //  ⚡ 지금 처리 상태 — 종전엔 카드마다 따로 있었다. 상세는 고른 배 하나라 배마다 여기 둔다(다른 배를 보고 와도 결과가 남는다).
  const [zapMap, setZapMap] = useState({});
  const zapOf = (key) => {
    const cur = zapMap[key] || {};
    const put = (field) => (val) => setZapMap((m) => {
      const c = m[key] || {};
      const nv = typeof val === 'function' ? val(c[field] || '') : val;
      return { ...m, [key]: { ...c, [field]: nv } };
    });
    return { zap: cur.zap || '', zapMsg: cur.zapMsg || '', setZap: put('zap'), setZapMsg: put('zapMsg') };
  };
  //  목록 묶음 — 종전 openList(작업중·당일·명일·모레 + 6개 채움 · 2.82)를 날짜로 묶는다. 묶음 순서는 날짜, 묶음 안 순서는 종전(현 부두 우선 → 작업일시).
  //    폰 — 그 밖의 배(foldList)는 접힘 한 줄(종전과 같다). 판정(isOpenVoyage·MIN_OPEN·자료 대기)은 위 그대로다 — 첫 화면에 서는 배가 4.24 와 같다.
  //    컴 — 4.25 2차(감사 하-1): 컴은 그 밖의 배까지 다 펴므로 목록 전체를 날짜로 묶는다(6개 채움은 폰 접힘용). 채움이 현 부두의 먼 배를 끌어와
  //      «10-17·10-18» 묶음이 다른 부두의 더 가까운 배(10-15·10-16 — «그 밖의 배» 묶음) 위에 서던 날짜 역전이 없어진다. 지난 배만 맨 아래 «🗓 그 밖의 배».
  const groups = useMemo(() => {
    const now = Date.now();
    const openSet = new Set(openList.map((v) => v.key));
    const out = new Map();
    const dateGroupOf = (v) => {
      if (isWorkingNow(v)) return { id: 'work', rank: -100, ico: '⚓', label: '작업 중' };
      if (planDelayedLive(v._etaMs, v._etdMs, v, now)) return { id: 'd0', rank: 0, ico: '📅', label: '오늘' };   // 4.55-01: 밀린 배는 «오늘» 묶음(줄에는 «10-26 19:00» 처럼 날짜가 같이 찍힌다) — 로그인 현황판과 한 벌
      const t = v._etaMs ?? v._etdMs ?? null;
      const n = dayDiff(t);
      return n == null ? { id: 'nodate', rank: 999, ico: '🗓', label: '일정 미상' }
        : n === 0 ? { id: 'd0', rank: 0, ico: '📅', label: '오늘' }
        : n === 1 ? { id: 'd1', rank: 1, ico: '📅', label: '내일' }
        : { id: `d${n}`, rank: n, ico: '📅', label: dayLabel(t) };
    };
    //  list 순서(현 부두 우선 → 작업일시)대로 넣는다 — 폰은 openList 만(종전과 같은 줄·같은 순서), 컴은 나머지도.
    for (const v of list) {
      let g;
      if (openSet.has(v.key)) g = dateGroupOf(v);
      else if (wide) g = _isPastVoy(v, now) ? { id: 'other', rank: 10000, ico: '🗓', label: '그 밖의 배' } : dateGroupOf(v);
      else continue;
      const e = out.get(g.id) || { ...g, rows: [] };
      e.rows.push(v);
      out.set(g.id, e);
    }
    return [...out.values()].sort((a, b) => a.rank - b.rank);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list, openList, wide, Math.floor(hbNow / 60000)]);
  //  그 밖의 배 이름(폰 접힘 줄) — 모두 앞으로 7일 안이면 «이번 주»(설계), 지난 배·먼 배가 섞이면 종전 이름 «그 밖의 배».
  const otherLabel = (() => {
    const now = Date.now();
    return foldList.length && foldList.every((v) => { const t = v._etaMs ?? v._etdMs; return t != null && t >= now && t - now < 7 * 86400000; }) ? '이번 주' : '그 밖의 배';
  })();
  const byKey = useMemo(() => Object.fromEntries(voyagesWithPier.map((v) => [v.key, v])), [voyagesWithPier]);
  const modeDoneOf = (v) => ({
    d: v.info?.inspectorDone || !!v.info?.dischargeDone,
    l: v.info?.inspectorDone || !!v.info?.loadingDone,
    hasD: !!(v.discharge && Object.keys(v.discharge).length),
    hasL: !!(v.loading && Object.keys(v.loading).length),
  });
  //  ★ 5.01 — «나 오늘» 은 진행 중 항차뿐 아니라 **오늘 보관소로 넘어간 항차**의 내 기록도 센다.
  //    검수사 2026-11-13 21:03 «나 오늘 39대 뭔가 이상하지 않나요» — PCSZ 2634E(96대)가 14:31 보관소로 넘어가며 헤더에서 빠졌다.
  //    진행 중 항차가 같은 키면 진행 중 것이 이긴다(복원된 항차). 못 읽은 항차는 failed 로 화면에 밝힌다.
  const [archMe, setArchMe] = useState({ voyages: {}, failed: [], at: 0 });
  const _liveSig = Object.keys(voyages || {}).sort().join('|');
  useEffect(() => {
    if (!inspector) return undefined;
    let alive = true;
    const run = async () => {
      const r = await fbGetMyArchivedToday(myTodayWindowStart(Date.now()), Object.keys(voyages || {}));   // 5.03: 오늘 0시 또는 지금 조 시작 중 이른 쪽부터 — 야간조 자정 컷 없음
      //  ⚠ 읽기가 일부라도 실패하면 앞서 잘 읽은 항차를 지우지 않는다 — 5분 갱신 한 번 실패로 헤더가 39대로 되돌아가지 않게(감사 2026-11-13).
      if (alive) setArchMe((prev) => ((r.failed && r.failed.length) ? { ...r, voyages: { ...(prev.voyages || {}), ...(r.voyages || {}) } } : r));
    };
    run();
    const id = setInterval(run, 5 * 60 * 1000);
    return () => { alive = false; clearInterval(id); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inspector, _liveSig]);
  const _meVoyages = useMemo(() => ({ ...(archMe.voyages || {}), ...(voyages || {}) }), [archMe, voyages]);
  const _me = computeMyToday(_meVoyages, inspector, Date.now());

  //  ShipEffects 가 쓰는 자동 완료 자격 — 조회만·시험·숨김 계정은 쓰지 않는다.
  const autoDone = !!inspector && !_viewOnly && !HIDDEN_STAFF.includes(inspector) && !isTester(inspector);

  return {
    currentPier, gpsState, pierFilter, setPierFilter, measureGps, hbNow,
    healthIssueCount, hbView, shipPols, laneOf, voyagesWithPier, fbUnanswered,
    _chiefBtn, _viewOnly, autoDone, list, waitList, openList,
    foldList, activeInspectors, isAllDone, createVoyage, deleteVoyagePart, completeVoyage,
    undoInspectorDone, readForecast, saveForecast, wide, zapOf, groups,
    otherLabel, byKey, modeDoneOf, archMe, _me,
  };
}
