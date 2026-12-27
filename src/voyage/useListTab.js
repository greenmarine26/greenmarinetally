// 검수 목록 탭의 속 — 상태·훅·판정·저장 한 벌(옛·새 그림이 함께 씀). 그림은 문패(pages/voyageParts.jsx)가 고른다.
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { speakContainer } from '../voice.js';
import { dupSealMap, isSentenceQuery } from '../utils.js';
import { reeferTempOf } from '../utils.js';
import { isFullReefer } from '../utils.js';
import { logQuerySettled, logOutput } from '../activityLog.js';
import { exportSectionToCSV } from '../components/CSVExport.jsx';
import { cnSearchOf } from '../find2/findCore.js';
import { useAskSaves, useVoiceAsk } from './useAsk.js';
import { vbListsOf } from './voyageCore.js';

export default function useListTab({ onOpenPlan = null, bowStern = null, voyageKey, mode, containers, ediMap, recMap, xrayMap, xraySeals, compMap, inspector, onOpenContainer, externalFilter, shiftingList = [], shiftInfo = null, onAsk = null , vsl = '', pier = '', briefCtx = null, detailPanel = null, dischargeEdi = null, voyageInfo = null, bookingFill = null, keepOnboard = null, mfnCns = null, bundleRestCns = null, mgnCandN = 0, loadingEdi = null, shiftCands = [], planLoad = null, voyageForKey = null, initialSearch = '' }) {   // 5.23: planLoad — 선적 예정 대조 · 4.83: loadingEdi·shiftCands — 선적 화면 시프팅 추가 · 4.59-04: mfnCns — MFN 컨번호 목록 · 4.48-02: keepOnboard — 선사 지시 본선 잔류(메일 근거) · 3.9: voyageInfo — X-RAY 봉인자를 조 등록으로(voyage 통째는 안 받는다, 1.98 교훈) · 3.26: bookingFill — 부킹 자리 채움
  //  4.48-02: 시프팅 목록 머리는 확정 시프팅만 배정표·서류와 맞댄다 — 선사 지시 본선 잔류 예보(노란 ◆)는 따로(항차 화면이 넘긴 shiftInfo.confN · 없으면 목록에서 센다)
  const _shKeepN = shiftInfo && shiftInfo.keepN != null ? shiftInfo.keepN : (shiftingList || []).filter((x) => x && x.keep).length;
  const _shConfN = shiftInfo && shiftInfo.confN != null ? shiftInfo.confN : (shiftingList || []).length - _shKeepN;
  //  4.53: 확정 시프팅 중 선적 EDI 가 확정한 본선 잔류(파란 ◆) — 서류·배정표와 맞대는 수(_shPureN)는 그것을 뺀다.
  const _shConfKeepN = shiftInfo && shiftInfo.confKeepN != null ? shiftInfo.confKeepN : (shiftingList || []).filter((x) => x && x.confKeep).length;
  const _shPureN = _shConfN - _shConfKeepN;
  const [filter, setFilter] = useState(null); // 1.84: null=목록 닫힘 — 평소엔 안 보여주고 필요할 때만(검수사 확정)
  /* ★ 2.92 (검수사 «이렇게 강제적으로 화면을 띄우면 사용자는 불편해 합니다. 한번은 그렇다고 하더라도
       반복해서 보이면 짜증납니다. 강조문구와 볼려면 클릭하게 만들어 주세요») —
     시프팅 목록 95줄이 늘 펼쳐져 있어 그 아래 것을 보려면 매번 지나쳐야 했다. 접어 두고 눌러서 연다.
     ⚠ 이 파일은 컴포넌트가 여럿이다 — 이 목록을 그리는 **ListTab 안**에 둔다(위 filter 와 같은 자리). */
  //  ★ 4.13 — 미확정·불일치인 작은 목록(10대 이하)은 처음부터 펼쳐 위치를 보인다(검수사 «미확정이면 위치도 보여줘야 합니다»).
  //    2.92 의 «큰 목록(95줄)을 강제로 펼치지 않는다» 는 그대로 — 11대 이상은 접어 두고 눌러서 연다. 사용자가 한 번 누르면 그 뜻을 따른다(null = 자동).
  const [shiftOpenUser, setShiftOpen] = useState(null);
  const _ev0 = shiftInfo && shiftInfo.evid;
  const shiftOpen = shiftOpenUser !== null ? shiftOpenUser
    : !!(_ev0 && (_ev0.status === '미확정' || _ev0.status === '불일치') && _ev0.count > 0 && _ev0.count <= 10);
  // 1.84-01: 통합검색줄 상태 — 숫자판/문자 자판, 음성, 자동 읽기
  const [ask, setAsk] = useState(null);           // 1.85-05: 인라인 즉답 {q, stack[]} — 질문한 탭에서 바로 답
  const swapSaid = useAskSaves({ ask, voyageKey, inspector, bowStern, vsl });   // 2.68 갱 수 · 2.73 시작 시각 · 3.8 호기 검수원 · 5.22 교대
  const [kb, setKb] = useState('numeric');        // 폰 자판: 작업(숫자) 기본, ⌨로 질문(문자)
  const [autoRead, setAutoRead] = useState(true);  // 조회 결과 1건이면 위치를 읽어준다
  const searchRef = useRef(null);
  const [search, setSearch] = useState(initialSearch);
  const { listening, toggleListen } = useVoiceAsk({ voyageKey, inspector, setSearch, setAsk });

  // M5.1: 외부 filter (마감 체크리스트 점프) 동기화
  useEffect(() => {
    if (externalFilter && externalFilter !== filter) setFilter(externalFilter);
  }, [externalFilter]);

  // TallyOne 1.3: 조회 기록 — 이 검색창은 라이브 필터라 확정 버튼이 없다.
  //   타이핑 멈춤을 확정으로 본다(판정·중복 생략은 activityLog가 담당, 타이핑마다 기록 아님).
  useEffect(() => { logQuerySettled('lookup', search, { voyageKey, mode }); }, [search, voyageKey, mode]);

  //  ★ 4.16 (§7.8-① «양하리스트와 분리 시프팅 리스트 별도 관리»): 칩(전체·미완·완료·X-RAY)은 양하·선적 리스트(평택분)만, «◆ 시프팅» 칩은 시프팅 리스트만 연다.
  //    종전 «전체 223» 칩은 시프팅 5행을 섞어 228행을 보였다(MCAP 639N). 끝4자리·컨번호 검색은 둘 다 찾는다(현장 조회).
  //    선사 리스트에 실려 온 시프팅(Fable 판정 ⑤)은 리스트 행이면서 시프팅 칩에도 든다.
  const _shCnL = useMemo(() => new Set((shiftingList || []).map((x) => x.cn)), [shiftingList]);
  const _isShiftRow = (c) => !!(c && !c._keep && (c._shift || _shCnL.has(c.cn)));   // 4.48 감사(하 3): 본선 잔류 예보는 작업 항목이 아니다 — «◆ 시프팅 내림 x/62» 는 확정만, 두 대는 «🟡 본선 잔류» 칩
  const filtered = useMemo(() => {
    if (!filter && !search) return [];   // 1.84: 칩 미선택·검색어 없음 = 목록 안 연다
    let arr = filter === 'shift' || filter === 'keep' || filter === 'keepconf' ? containers : (filter ? containers.filter(c => !c._shift) : containers);   // 4.48-03: 본선 잔류 지시는 예정 — 양하 리스트 칩 안(자료대로)
    if (filter === 'done') arr = arr.filter(c => compMap[c.cn]);
    else if (filter === 'undone') arr = arr.filter(c => !compMap[c.cn]);
    else if (filter === 'xray') arr = arr.filter(c => xrayMap[c.cn]);
    else if (filter === 'reefer') arr = arr.filter(isFullReefer);   // 5.73: 새 찾기 장 «리퍼» 칩 — 풀 리퍼 한 벌
    else if (filter === 'shift') arr = arr.filter(_isShiftRow);   // 1.76-05: 시프팅만 보기 · 4.16: 시프팅 리스트(내림·실음 완료는 여기서)
    else if (filter === 'lugg') arr = arr.filter(c => c._deckOnly || c.lugg);   // 2.06-04: 수화물(미정)만 보기
    else if (filter === 'mfn') arr = arr.filter(c => c._mfn);   // 4.58: MFN 만 보기
    else if (filter === 'keep') arr = arr.filter(c => c._keep);   // 4.48: 선사 지시 본선 잔류만 보기
    else if (filter === 'keepconf') arr = arr.filter(c => c._keepConf);   // 4.53: 선적 EDI 가 확정한 본선 잔류만 보기
    /*  마감 점검 「리퍼」 항목 점프용 — 3.25: **판정 한 벌**(규범 §4-4).
        종전엔 여기서 `!c.tmp` 만 봐서 B(기준은 있고 안 잰 것)를 하나도 못 담았다 —
        마감이 «미확인 74대»라 해도 목록은 0대였다(감사 실측 OBWH 29·STSE 69·SWBT 74·DXQD 19 전부 0). */
    else if (filter === 'reeferTemp') arr = arr.filter(c => {
      const st = reeferTempOf(c).state; return st === 'A' || st === 'B';
    });
    //  ★ 2.55-01: **문장은 치는 중에 거르지 않는다.** «FR» 이 컨번호로 잡혀 100대를 뿌리고 있었다
    //    (검수사 신고 · activity_log 260826 12:34~35 에 8단계가 그대로 찍혀 있다).
    //    숫자·컨번호는 종전대로 즉답 — 갑판에서 쓰는 빠른 길이라 막지 않는다.
    if (search && !isSentenceQuery(search)) {
      const q = search.toUpperCase();
      arr = arr.filter(c => cnSearchOf(c, q));   // 5.73: 컨 번호 일치 한 벌(찾기 장과 같이)
    }
    return arr;
  }, [containers, filter, search, compMap, xrayMap, _shCnL]);

  // 1.84-01: 자동 읽기 — 끝4자리 조회 결과가 딱 1건이면 위치를 말해준다(장갑 낀 손, 화면 안 봐도 되게).
  const readRef = useRef('');
  useEffect(() => {
    if (!autoRead || !search || search.trim().length < 4) { readRef.current = ''; return; }
    if (filtered.length !== 1) return;
    const c = filtered[0];
    if (readRef.current === c.cn + search) return;   // 같은 결과 반복 낭독 방지
    readRef.current = c.cn + search;
    try { speakContainer(c, { xray: !!xrayMap[c.cn] }); } catch (e) { /* 낭독 실패는 조용히 — 조회는 화면에 있다 */ }
  }, [autoRead, search, filtered, xrayMap]);

  // 1.76-05: 실번호 중복(두 컨에 한 실) — **거른 목록이 아니라 `containers` 전체**로 판정한다.
  const dupSeals = useMemo(() => dupSealMap(containers), [containers]);

  // 1.76-05: 시프팅은 **총계에 섞지 않는다**(검수사 확정 2026-08-16 «별도 칸으로 따로»).
  //   리스트 진행률은 선사 양하리스트 대수 그대로 두고, 시프팅은 자기 칸에서 센다.
  //   그래야 «리스트 190대 중 N대 완료»가 선사·터미널 숫자와 계속 맞는다.
  const stats = useMemo(() => {
    // 2.06-04 (검수사 확정 «실려 있는건 209개가 맞는거죠 내리는거 확정은 208이고» + «LUG는 미정으로 노면 됩니다»):
    //   덱 전용 수화물(_deckOnly — EDI·리스트에 없고 덱플랜에만, 내릴지 미정)은 시프팅(1.76-05)처럼
    //   총계에 섞지 않고 자기 칸(미정)에서 센다. 전체=확정분(선사·터미널 숫자와 일치) 유지.
    const base = containers.filter(c => !c._shift && !c._deckOnly);   // 4.48-03: 본선 잔류 지시는 예정이라 총계 안(자료대로 317 — 홈 카드·마감텔리와 같은 수) · «🟡 본선 잔류 N» 칩은 그 안의 몇 대
    const sh = containers.filter(_isShiftRow);   // 4.16: 선사 리스트에 실려 온 시프팅도 시프팅 리스트에 든다
    const lg = containers.filter(c => c._deckOnly);
    return {
      total: base.length,
      done: base.filter(c => compMap[c.cn]).length,
      xray: mode === 'discharge' ? base.filter(c => xrayMap[c.cn]).length : 0,
      shift: sh.length,
      shiftDone: sh.filter(c => compMap[c.cn]).length,
      lug: lg.length,
      lugDone: lg.filter(c => compMap[c.cn]).length,
      keep: containers.filter(c => c._keep).length,   // 4.48
      keepConf: containers.filter(c => c._keepConf).length,   // 4.53
      mfn: mode === 'discharge' ? base.filter(c => c._mfn).length : 0,
      mfnExtra: mode === 'discharge' ? base.filter(c => c._extraOfList && !c._mfn).length : 0,   // 4.59-01   // 4.58: MFN — 총계 안(자료대로 센다 · 278 = 리스트 234 + MFN 44)
    };
  }, [containers, compMap, xrayMap, mode, _shCnL]);

  const handleExport = () => {
    exportSectionToCSV(voyageKey, mode, containers, compMap, xrayMap, xraySeals, voyageInfo); logOutput('검수 보고서', { voyageKey, mode }, 'CSV');   // 3.16: 완료자 표기 한 벌에 조 등록을 넘긴다(ListTab 이 이미 받는 props)
  };

  //  3.51-02: 자료 점검 상자에 넘길 목록에 배별 선사 별칭을 씌운다(사본으로 — 원본 맵은 대조에 쓰인다).
  //    ⚠ ListTab 은 `voyage` 를 통째로 안 받는다(1.98 교훈, 이 파일 2296행 주석) — 이미 받는 `vsl`·`voyageInfo` 를 쓴다.
  //    ⚠ 매퍼는 **EDI ∪ 리스트 합집합으로 한 번만** 만든다(재감사 지적). 목록마다 따로 만들면
  //      `opAliasNeeds`(CSC 가 있어야 DWS→DSL) 가 한쪽에만 걸려 두 표가 같은 선사를 다르게 적는다.
  //      다른 호출부(tallyReport:58 · mirCtx:29 · ChiefDashboard:2271 · 이 파일 885)도 전부 합집합 한 벌이다.
  const _vb = vbListsOf(ediMap, recMap, vsl || voyageInfo?.vsl);
  return { voyageKey, mode, containers, recMap, xrayMap, xraySeals, compMap, inspector, onOpenContainer, onOpenPlan, bowStern, shiftingList, shiftInfo, onAsk, vsl, pier, briefCtx, detailPanel, dischargeEdi, voyageInfo, bookingFill, keepOnboard, mfnCns, bundleRestCns, mgnCandN, loadingEdi, shiftCands, planLoad, voyageForKey, _shKeepN, _shConfN, _shConfKeepN, _shPureN, filter, setFilter, setShiftOpen, shiftOpen, ask, setAsk, swapSaid, kb, setKb, autoRead, setAutoRead, searchRef, search, setSearch, listening, toggleListen, filtered, dupSeals, stats, handleExport, _vb };
}
