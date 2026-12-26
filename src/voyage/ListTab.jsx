// 검수 목록 탭(옛·새가 함께 씀) — 5.73 뒤의 ListTab 그대로. 두 벌 가르기는 2차.
import React, { useState, useEffect, useMemo, useRef } from 'react';
import CnText from '../components/CnText';
import { mirThreadAlive } from '../mir.js';
import { speakContainer } from '../voice.js';
import { KeySuspectLine, KeyUnknownBox } from '../components/KeySlotNotice.jsx';
import { parseNaturalQuery } from '../nlSearch.js';
import { summonMirIfCalled } from '../faceDock.js';
import { Search as SearchIcon, X, Download } from 'lucide-react';
import { dupSealMap, isSentenceQuery, fmtShiftPos, fmtShiftTime } from '../utils.js';
import ContainerList from '../components/ContainerList.jsx';
import ShiftAddBox from '../components/ShiftAddBox.jsx';
import ValidationBox from '../components/ValidationBox.jsx';
import { reeferTempOf } from '../utils.js';
import { isoShown } from '../utils.js';
import { mfnNote } from '../utils.js';
import { isFullReefer } from '../utils.js';
import { shiftWordOf } from '../utils.js';
import { logQuerySettled, logOutput } from '../activityLog.js';
import { exportSectionToCSV } from '../components/CSVExport.jsx';
import { cnSearchOf } from '../find2/findCore.js';
import { useAskSaves, useVoiceAsk } from './useAsk.js';
import { vbListsOf } from './voyageCore.js';
import InlineAnswerCard from './InlineAnswerCard.jsx';

export default function ListTab({ onOpenPlan = null, bowStern = null, voyageKey, mode, containers, ediMap, recMap, xrayMap, xraySeals, compMap, inspector, onOpenContainer, externalFilter, shiftingList = [], shiftInfo = null, onAsk = null , vsl = '', pier = '', briefCtx = null, detailPanel = null, dischargeEdi = null, voyageInfo = null, bookingFill = null, keepOnboard = null, mfnCns = null, bundleRestCns = null, mgnCandN = 0, loadingEdi = null, shiftCands = [], planLoad = null, voyageForKey = null, initialSearch = '' }) {   // 5.23: planLoad — 선적 예정 대조 · 4.83: loadingEdi·shiftCands — 선적 화면 시프팅 추가 · 4.59-04: mfnCns — MFN 컨번호 목록 · 4.48-02: keepOnboard — 선사 지시 본선 잔류(메일 근거) · 3.9: voyageInfo — X-RAY 봉인자를 조 등록으로(voyage 통째는 안 받는다, 1.98 교훈) · 3.26: bookingFill — 부킹 자리 채움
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

  return (
    /* 2.18 — **PC 는 2단, 폰은 1단.** 검수사 «컴용은 여백이 많은곳이 많다» 에 대한 답이다.
       컨을 고르면 오른쪽 340px 칼럼에 상세가 **붙어 있는다** — 종전엔 모달이 떴다 닫혔다 해서
       다음 컨으로 넘어갈 때마다 목록을 다시 찾아야 했다. 폰에는 이 칼럼이 없다(바텀시트로 간다). */
    <div className={detailPanel ? 'lg:flex lg:gap-5 lg:items-start' : ''}>
    <div className="space-y-3 lg:flex-1 lg:min-w-0">
      {mode === 'discharge' && <KeySuspectLine voyage={voyageForKey} where="list" className="text-xs" />}{/* 5.64 */}
      <ValidationBox
        /* 3.51-02: 자료 점검 상자의 «선사별 누락·추가» 도 같은 선사를 본다 — 여기만 원본을 받아 SOC 로 섰다(감사 지적). */
        ediContainers={_vb.edi}
        records={_vb.rec}
        bookingFill={bookingFill}
        mode={mode}
        shiftingList={shiftingList}
        voyageKey={voyageKey}
        dischargeEdi={dischargeEdi}   // 2.94: 통과화물 판정용(VoyagePage 에서 내려온 prop)
        keepOnboard={keepOnboard}   // 4.48-02: 앱 예상 줄의 메일 근거(메일 시각 · 메일 한 줄 · 양하항)
        mfnCns={mfnCns}   // 4.59-04: MFN 은 «리스트에 없음» 이 아니다
        bundleRestCns={bundleRestCns}   // 5.49-04: 빈 FR 묶음 나머지는 «EDI 추가 필요» 가 아니다
        planLoad={planLoad}   // 5.23: 선적 예정 대 리스트
      />

      {/* ★ 1.84-01 (검수사 확정 2026-08-19): **검색창은 통합검색 하나로.**
          *"작업전 선박화면에서 앞사진을 빼고 두번째 통합검색으로 바꾸자는 이야기. 마이크 스피커 키보드 csv 네개가 우측에."*
          숫자·컨번호·베이 = 종전 라이브 필터 그대로(기능 불변). 문장은 Enter/음성으로 「작업 시작」 탭에 릴레이.
          폰 자판은 **숫자판이 기본**(작업용), ⌨ 를 누르면 문자 키보드(질문용) — 검수사 확정. */}
      <div className="bg-ink-850 border border-line rounded-card p-2 flex items-center gap-1.5" data-vsearch="1">
        <div className="relative flex-1">
          <SearchIcon className="ico absolute left-2.5 top-1/2 -translate-y-1/2 text-dim-200"/>
          <input
            key={kb}
            ref={searchRef}
            type="text"
            value={search}
            inputMode={kb}
            onChange={e => {
              const v = e.target.value.toUpperCase();
              setSearch(v);
              // ★ 2.57: 고치면 다시 답한다(화법 규칙 5) — 새 입력이 보낸 질문과 다르면 옛 답 카드를 내린다(SearchPanel:1382 와 같은 정신)
              setAsk(a => (a && v !== a.q ? null : a));
            }}
            onKeyDown={e => {
              if (e.key === 'Enter' && (search.trim().length >= 2 || mirThreadAlive({ voyageKey, inspector })) && isSentenceQuery(search.trim())) {   // 2.55-01: 판정 한 벌 · 3.68: 대화 중 «응»
                e.preventDefault(); const q = search.trim(); setSearch(''); if (summonMirIfCalled(q, parseNaturalQuery(q), 'voyage-type')) return; setAsk({ q, stack: [], at: Date.now() });   // 4.89: 글로 «미르야» 도 미르 시트로   // 1.85-05 · 3.68: at = 접수 표
              }
            }}
            placeholder={kb === 'numeric' ? '🎤 / 4777 / 베이 — ⌨로 질문' : '자유 질문 — Enter로 전송'}
            autoComplete="off"
            className="w-full h-12 sm:h-11 bg-ink-900 border border-line rounded-pill pl-9 pr-9 text-base mono font-black text-amber-200 text-center tracking-wider focus:outline-none focus:bg-ink-800 focus:border-amber-500"
          />
          {search && <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-dim-400"><X className="w-4 h-4"/></button>}
        </div>
        <button onClick={toggleListen} title="음성 입력"
          className={`w-11 h-11 sm:w-9 sm:h-9 rounded-pill flex items-center justify-center flex-none ${listening ? 'bg-red-500 text-white animate-pulse' : 'bg-amber-500 hover:bg-amber-400 text-ink-950'}`}>
          🎤
        </button>
        <button onClick={() => setAutoRead(v => !v)} title="조회 결과 자동 읽기"
          className={`w-11 h-11 sm:w-9 sm:h-9 rounded-pill flex items-center justify-center flex-none text-[15px] ${autoRead ? 'bg-ink-750 text-amber-300' : 'bg-ink-800 text-dim-400'}`}>
          {autoRead ? '🔊' : '🔇'}
        </button>
        <button onClick={() => { setKb(k => (k === 'numeric' ? 'text' : 'numeric')); setTimeout(() => searchRef.current?.focus(), 50); }}
          title={kb === 'numeric' ? '문자 키보드로 (질문 입력)' : '숫자판으로 (작업 조회)'}
          className={`w-11 h-11 sm:w-9 sm:h-9 rounded-pill flex items-center justify-center flex-none text-[15px] ${kb === 'text' ? 'bg-ink-750 text-amber-300' : 'bg-ink-800 text-dim-300'}`}>
          ⌨
        </button>
        <button
          onClick={handleExport}
          className="h-11 sm:h-9 bg-emerald-900/50 hover:bg-emerald-800 border border-emerald-700/40 text-emerald-200 px-2.5 rounded-pill text-xs font-bold flex items-center gap-1 flex-none"
          title="CSV 내보내기"
        >
          <Download className="ico-s"/>CSV
        </button>
      </div>

      <KeyUnknownBox voyage={voyageForKey} q={isSentenceQuery(search) ? '' : search} mode={mode} say={autoRead} />{/* 5.64: 어느 자료에도 없는 번호 */}
      {ask && <InlineAnswerCard ask={ask} setAsk={setAsk} containers={containers} xrayMap={xrayMap} mode={mode} onFallback={onAsk} onOpenPlan={onOpenPlan} vsl={vsl} pier={pier} briefCtx={{ ...(briefCtx || {}), bowStern, swapSaid }} />}   {/* 3.21: 선수·선미 유도 재료 */}

      <div className="flex gap-2 flex-wrap">
        {[
          { k: 'all', t: `전체 ${stats.total}${stats.mfn > 0 ? ' ' + mfnNote(stats.mfn, stats.total, stats.mfnExtra, mode === 'discharge' ? mgnCandN : 0) : ''}` },
          { k: 'undone', t: `미완 ${stats.total - stats.done}` },
          { k: 'done', t: `완료 ${stats.done}` },
          ...(mode === 'discharge' ? [{ k: 'xray', t: `🔍 X-RAY ${stats.xray}` }] : []),
          // 1.76-05: 시프팅 별도 칸 — 총계에 안 섞고 따로 센다(검수사 확정). 탭하면 시프팅만 본다.
          //  4.16: 시프팅 리스트 — 양하 화면은 «내림», 선적 화면은 «실음» 완료를 센다(검수사 «양하리스트와 분리 시프팅 리스트 별도 관리»).
          ...(stats.shift > 0 ? [{ k: 'shift', t: `◆ 시프팅 ${mode === 'discharge' ? '내림' : '실음'} ${stats.shiftDone}/${stats.shift}` }] : []),
          // 2.06-04: 덱 전용 수화물 = 미정 칸 — 총계(확정분)에 안 섞는다 (검수사 «LUG는 미정으로 노면 됩니다»)
          ...(stats.lug > 0 ? [{ k: 'lugg', t: `🧳 수화물(미정) ${stats.lugDone}/${stats.lug}` }] : []),
          //  4.48: 선사 지시 본선 잔류 — 평택에서 안 내림(총계 밖). 아래 평택 컨을 막으면 ◆ 시프팅 칩에도 예보로 든다.
          ...(stats.mfn > 0 ? [{ k: 'mfn', t: `⚠ MFN ${stats.mfn}` }] : []),   // 4.58: 화물은 있으나 양하 리스트에 없는 컨(총계 안 몇 대) — 누르면 MFN 만 본다
          ...(stats.keep > 0 ? [{ k: 'keep', t: `🟡 본선 잔류 예정 ${stats.keep}` }] : []),
          //  4.53: 선적 EDI 에 실려 확정된 본선 잔류 — 양하 대수에서 빠지고 ◆ 시프팅으로 센다(위 «◆ 시프팅» 칩 안의 몇 대).
          ...(stats.keepConf > 0 ? [{ k: 'keepconf', t: `🔵 본선 잔류 확정 ${stats.keepConf}` }] : []),
        ].map(({ k, t }) => (
          <button key={k} onClick={() => setFilter(f => (f === k ? null : k))}
            className={`chip-v2 ${filter === k ? 'is-on' : ''}`}>{t}</button>
        ))}
      </div>

      {/* ★ 2.57: 다 듣고 말한다(화법 규칙 1) — 문장을 치는 동안 전량 목록을 뿌리지 않는다. 숫자·컨번호 즉답과 칩·전송된 답(ask)은 그대로 */}
      {(filter || (search && !isSentenceQuery(search))) ? (
            <ContainerList
        list={filtered}
        compMap={compMap}
        xrayMap={xrayMap}
        xraySeals={xraySeals}
        recs={recMap}   /* 4.23-01 2차: 줄이 «선적확인 한 번에 저장될 자리»(맞교환·지정 자리)를 말한다 */
        mode={mode}
        voyageKey={voyageKey}
        inspector={inspector}
        onOpenContainer={onOpenContainer}
        dupSeals={dupSeals}
        voyageInfo={voyageInfo}
      />
      ) : (
        <div className="text-center text-sm2 sm:text-xs2 text-dim-300 py-8 bg-ink-900/40 border border-line rounded-card">
          위 칩을 누르거나 검색하면 그 컨테이너만 보입니다
        </div>
      )}

      {/* ★ 4.83: 선적 화면 «＋ 시프팅 추가» — 양하하고 바로 같은 배에 실은 컨을 쉬프팅(재적부) 목록에 넣는다(수석·검수사). 양하 모드 컨 상세의 표기와 같은 저장. */}
      <ShiftAddBox voyageKey={voyageKey} inspector={inspector} mode={mode} dischargeEdi={dischargeEdi} loadingEdi={loadingEdi} cands={shiftCands} />

      {/* V8.98-05: 쉬프팅(재적부) 목록 — 통과화물이라 검수 완료 대상은 아니지만 크레인 작업 확인용 */}
      {(shiftingList.length > 0 || (shiftInfo?.restowExtra || []).length > 0 || shiftInfo?.loadEdiPending || (shiftInfo && (shiftInfo.berthShift != null || (shiftInfo.meta && (shiftInfo.meta.excludedCnt > 0 || (shiftInfo.meta.customsFixed || []).length > 0))))) && (
        <div className="mt-3 bg-ink-900 border border-blue-800/50 rounded-pill overflow-hidden">
          <button type="button" onClick={() => setShiftOpen(!shiftOpen)}
            className="w-full text-left px-3 py-2 bg-blue-950/60 hover:bg-blue-900/60 text-blue-200 text-xs2 font-black flex items-center gap-1.5 flex-wrap">
            <span className="text-blue-400">◆</span> 쉬프팅(재적부) {_shConfN}
            {/*  ★ 4.48-02 — 선사 지시 본선 잔류 예보(노란 ◆)는 따로 — 카고플랜 머리 «쉬프팅 62 예보◆2» 와 같은 말. 배정표와는 확정만 맞댄다. */}
            {_shKeepN > 0 && (
              <span className="text-yellow-300" data-shift-keep-head={_shKeepN}>· 예보◆{_shKeepN}(선사 메일 수정 — 본선 잔류)</span>
            )}
            {/*  ★ 4.53 — 선적 EDI 에 실려 확정된 선사 지시 본선 잔류(파란 ◆ — 위 쉬프팅 수에 든다). 서류·배정표와는 이 수를 뺀 몫으로 맞댄다. */}
            {_shConfKeepN > 0 && (
              <span className="text-blue-300" data-shift-keepconf-head={_shConfKeepN}>· 🔵 본선 잔류 확정 {_shConfKeepN}(선적 EDI에 실림)</span>
            )}
            {/*  ★ 4.16 — 시프팅 리스트 머리: 내림(양하 완료) · 실음(선적 완료). 양하·선적 대수에는 안 섞는다(§7.8-①). */}
            {shiftInfo?.split && shiftInfo.split.n > 0 && (
              <span className="text-blue-200" data-shift-split={`${shiftInfo.split.out}/${shiftInfo.split.in}/${shiftInfo.split.n}`}>· 내림 {shiftInfo.split.out}/{shiftInfo.split.n} · 실음 {shiftInfo.split.in}/{shiftInfo.split.n}</span>
            )}
            {/*  ★ 4.13 — 상태 딱지. 배정표 이적이 나오면(터미널 작업 시작) 미확정 → 확정 으로 저절로 바뀐다. */}
            {/*  ★ 5.23-05: 확정이면 딱지 없이 대수만, 예정(미확정·예측)이면 «예정», 어긋나면 «불일치» — utils.shiftWordOf 한 벌(검수사 2026-11-25 08:00 «예정일때만 예정 표기»). */}
            {shiftWordOf(shiftInfo?.evid?.label) && (
              <span data-shift-status={shiftWordOf(shiftInfo.evid.label)}
                className={`px-1.5 py-0.5 rounded-btn text-2xs font-black ${shiftWordOf(shiftInfo.evid.label) === '불일치' ? 'bg-rose-900/60 text-rose-200' : 'bg-amber-900/60 text-amber-200'}`}>
                {shiftWordOf(shiftInfo.evid.label)}
              </span>
            )}
            {/*  ★ 3.65 — 실제로 다시 실린 대수(검수사 «컨별 선적완료시 마다 추가»). 하나라도 실렸을 때만. */}
            {shiftingList.some((x) => x.act) && (
              <span className="text-emerald-300">· 실제 {shiftingList.filter((x) => x.act).length}/{shiftingList.length}</span>
            )}
            {/*  ★ 3.44 (검수사 2026-09-12 «둘 다 보이기») — 선사 서류가 정본이면 그것을 밝히고,
                 앱 추정과 다르면 차이도 같이 적는다. 어느 쪽이 틀렸는지 화면에서 바로 보이게. */}
            {shiftInfo?.meta?.source === 'carrier' && (
              <span className="text-emerald-300">
                · 선사 서류 정본
                {shiftInfo.meta.estN != null && shiftInfo.meta.estN !== _shPureN
                  ? ` · 앱 추정 ${shiftInfo.meta.estN} — 차이 ${Math.abs(_shPureN - shiftInfo.meta.estN)}` : ' · 앱 추정과 같음'}{/* 4.48-02: 서류·추정은 확정 시프팅끼리 · 4.53: 선적 EDI 확정 본선 잔류는 서류 몫이 아니라 뺀다 */}
              </span>
            )}
            {/*  ★ 3.44-01 — **배정표가 서류와 다르면 그것을 말한다.** 검수사 2026-09-12 «배정이 바뀌었는데 앱은 그대로».
                 배정목록 이적이 28 → 38 모브(14 → 19대)로 바뀌었는데 서류를 정본으로 쓰며 조용히 덮었다.
                 규범 «배정표가 확정이면 배정표가 정본» — 덮지 말고 둘 다 보이고, 큰 쪽을 먼저 의심하게 한다. */}
            {shiftInfo?.meta?.berthN != null && shiftInfo.meta.berthN !== _shPureN && !(shiftInfo?.truthChk && (shiftInfo.truthChk.keepMatch || shiftInfo.truthChk.confKeepIncl)) && (
              <span className="text-amber-300 font-bold">
                {` · ⚠ 배정표 ${shiftInfo.meta.berthN}대 — 차이 ${Math.abs(shiftInfo.meta.berthN - _shPureN)}`}{/* 4.48-02: 배정표와는 확정만 · 4.48-03: 예보 포함 같음이면 이 줄 대신 아래 */}
              </span>
            )}
            {/*  ⚠ 감사 지적(3.44) — 서류에 못 읽은 행이 있으면 조용히 모자란 대수가 정본이 된다. 화면이 밝힌다. */}
            {shiftInfo?.meta?.source === 'carrier' && (shiftInfo.meta.dropped > 0 || (shiftInfo.meta.docTotal != null && shiftInfo.meta.docTotal !== shiftInfo.meta.read)) && (
              <span className="text-amber-300">
                {` · ⚠ 서류 ${shiftInfo.meta.docTotal != null ? shiftInfo.meta.docTotal : '?'}대 중 ${shiftInfo.meta.read}대만 읽음`}
              </span>
            )}
            {/* 2.79 (검수사 확정 2026-08-28): 삼자 일치는 «불일치»가 아니라 **결론이 난 것**이다.
                *«선사 세관 항만(배정) 그러므르 시프팅은 없습니다»* — ⛔ 를 띄우면 안 된다. */}
            {/* ⛔ 2.82-03: «시프팅 없음»은 **실제로 0일 때만** 쓴다. 목록에 95대를 띄워 놓고
                그 옆에 «없음»을 적으면 검수사가 무엇을 믿어야 할지 모른다(2026-08-29 실물 보고). */}
            {!(shiftInfo?.restowExtra || []).length && shiftingList.length === 0 && shiftInfo?.truthChk?.srcAgree ? (
              <span className="text-emerald-300">
                · 선사·세관·배정 {shiftInfo.truthChk.srcs?.plan}대 <b>일치</b> ✓ 시프팅 없음
              </span>
            ) : shiftInfo?.berthShift != null && (
              <span className={shiftInfo?.truthChk?.pending ? 'text-dim-300'
                : (shiftInfo?.truthChk && !shiftInfo.truthChk.ok ? 'text-rose-300' : 'text-amber-300')}>
                {shiftInfo?.evid?.whyUnknown
                  ? <>· 시프팅 예상 {Number(shiftInfo.berthShift) % 2 === 0 ? `${Number(shiftInfo.berthShift) / 2}대 ` : ''}(터미널 배정 {shiftInfo.berthShift}모브)</>   /* 4.60: 작업 전 — 컨은 아직 모르고 대수만 안다. 판정은 shiftEvidenceCore 한 벌(whyUnknown) */
                  : <>· 배정표 이적 {shiftInfo.berthShift}모브</>}
                {shiftInfo?.truthChk?.pending ? (shiftInfo?.evid?.whyUnknown ? '' : ' (작업 전 — 대조 보류)')
                  : shiftInfo?.truthChk ? `(${shiftInfo.truthChk.truth}대)${shiftInfo.truthChk.confKeepIncl ? ` = ${_shPureN} + 본선 잔류 확정 ${_shConfKeepN} ✓ 일치` : shiftInfo.truthChk.keepMatch ? ` = 확정 ${_shPureN} + 예보◆${shiftInfo.truthChk.keepN} — 터미널은 선사 메일 반영 · 선사 시프팅 목록 수정본 대기` : shiftInfo.truthChk.ok ? ` ✓ 일치${shiftInfo.truthChk.confKeepN > 0 ? ` — 본선 잔류 확정 ${shiftInfo.truthChk.confKeepN}대는 터미널 반영 전` : ''}` : ' ⛔ 불일치'}` : '(정본)'}
              </span>
            )}
            <span className="ml-auto text-2xs font-normal text-dim-400">평택 작업에 걸려 옮기는 화물 — 1대 = 크레인 2모브</span>
            {(shiftingList.length > 0 || (shiftInfo?.restowExtra || []).length > 0) && (
              <span className="text-2xs font-bold text-blue-300">{shiftOpen ? '▲ 접기' : `▼ 목록 보기 (${shiftingList.length || (shiftInfo?.restowExtra || []).length}대)`}</span>
            )}
          </button>
          {/*  ★ 4.13 — 근거 한 줄(검수사 2026-10-09 «시프팅건은 근거를 앱에 제시 하여야 한다는것입니다. 메일이 존재한다는것.»).
               선사 서류면 메일 받은 시각·파일명·대수, 양하/선적 EDI 자리 일치, 배정표 이적. 화면에 근거를 늘어놓지 않는다(2.76) — 한 줄이다. */}
          {shiftInfo?.evid?.line && (
            <div data-shift-evid={shiftInfo.evid.label} className="px-3 py-1.5 text-xxs text-dim-100 bg-ink-950/60 border-b border-line">
              {shiftWordOf(shiftInfo.evid.label) && (<><b className={shiftWordOf(shiftInfo.evid.label) === '불일치' ? 'text-rose-300' : 'text-amber-300'}>{shiftWordOf(shiftInfo.evid.label)}</b>{' · '}</>)}
              {shiftInfo.evid.line}
              {/*  예정일 때만 왜 예정인지 한 줄(확정이면 아무 말도 붙이지 않는다 — 5.23-05). */}
              {shiftInfo.evid.label === '예정' && (<span className="text-dim-300"> — 양하·선적 플랜을 비교한 뒤 정해집니다.</span>)}
              {(shiftInfo.evid.label === '미확정' || shiftInfo.evid.label === '예측') && (
                <span className="text-dim-300">{shiftInfo.evid.keepMatch ? ' — 선사 시프팅 목록 수정본(또는 EDI 수정본)이 오면 저절로 확정으로 바뀝니다.' : ' — 터미널이 작업을 시작해 배정표 이적이 나오면 저절로 확정(또는 불일치)으로 바뀝니다.'}</span>
              )}
            </div>
          )}
          {/* TallyOne 1.76: 정답표 불일치 — 어느 한쪽이 틀렸다는 것을 화면이 말한다. */}
          {shiftInfo?.truthChk?.pending && !shiftInfo?.evid?.line && (
            <div className="px-3 py-1.5 text-xxs text-dim-200 bg-ink-950/60 border-b border-line">
              ⏳ 배정표 이적 대조 <b>보류</b> — 아직 작업 시작 전({shiftInfo.truthChk.terminalStatus})입니다.
              <span className="text-dim-300"> 이적 칸이 채워지기 전의 0은 «이적 없음»이 아니라 «아직 안 나온 것»이라 판정하지 않습니다.</span>
            </div>
          )}
          {/* ★ 2.08-15 (검수사 지시 2026-08-23 — *"그래도 의심은 지우지 말고 커버영역 알림을 띄워주세요."*)
              배정목록 이적이 확정 0이라 예측을 대수에서 뺐다. 그러나 **어느 커버 어느 자리를 의심했는지는 남긴다.** */}
          {shiftInfo?.meta?.truthZero > 0 && (
            <div className="px-3 py-1.5 text-xxs text-amber-100 bg-amber-950/40 border-b border-amber-800/50 space-y-0.5">
              {/* ⚠ 2.79-02 (검수사 2026-08-28): **삼자가 일치하면 이 칸 자체가 안 뜬다.**
                  *«MCSC에 기록한 시프팅 안내는 불필요 합니다. 혼란을 줍니다.»*
                  아래 문구는 삼자 대조가 안 되는 배(배정표 이적만 0인 경우)에만 남는다. */}
              <div>🔍 <b>커버 영역 확인 {shiftInfo.meta.truthZero}대</b> — 앱은 커버 위로 봤는데 <b>배정목록 이적은 확정 0모브</b>입니다. 작업 대수에서는 뺐습니다.</div>
              {(shiftInfo.meta.suspects || []).slice(0, 6).map(sp => (
                <div key={sp.cn} className="mono text-2xs text-amber-300">
                  · <CnText className="text-dim-100" cn={sp.cn}/> <b>{sp.pos || `${parseInt(sp.bay, 10)}-${sp.row}-${sp.tier}`}</b>
                  {sp.pod ? ` POD ${sp.pod}` : ''}{sp.why ? ` — ${sp.why}` : ''}
                </div>
              ))}
              {(shiftInfo.meta.suspects || []).length > 6 && <div className="text-2xs text-amber-400">… 외 {shiftInfo.meta.suspects.length - 6}대</div>}
              <div className="text-2xs text-amber-200/80">
                커버가 이 자리를 무는지 현장에서 봐 주십시오. 물면 그대로 시프팅이고, 안 물면
                <b> 베이매트릭스에 그 베이 커버 경계</b>를 저장해 주십시오 — 다음 항차부터 예측도 0이 됩니다.
              </div>
            </div>
          )}
          {/* ★ 2.21 (검수사 확정 2026-08-23) — **환적분을 시프팅에서 뺐다.** 뺀 이유를 남긴다.
              검수사: *«조회 해보니 인천짐으로 되어 있지만 이선박은 인천엔 가지 않습니다. 그리고
              세관리스트에는 평택짐으로 양하목록에 포함되어 있습니다. 제생각엔 평택에서 양하후에
              다른선박으로 환적할것 같습니다. 고로 시프팅은 없는듯 합니다.»* */}
          {/* ★ 2.76 (검수사 확정 2026-08-28) — **기본이 리스트다.** 양하 리스트에 실려 있으면 평택 양하로 본다.
              ⛔ 화면에 근거를 늘어놓지 않는다 — 검수사 확정: *«화면에 넣으면 안됩니다.»*
                 자료가 어떻게 어긋났는지(EDI 는 시프팅·배정표는 279·세관이 결론)는 **판단 근거이지 화면에 쓸 말이 아니다.**
                 검수사가 화면에서 알아야 하는 것은 «몇 대가 왜 빠졌나» 뿐이다. */}
          {/* ★ 2.76 (검수사 확정 2026-08-28) — **기본이 리스트다. 그리고 숫자 하나로 확인한다.**
              *«기본이 리스트입니다. 리스트 목록에 앱이 말한 쉬프팅 대상 컨테이너랑 매칭이 된다면
                시프팅 보다는 평택 양하가 맞다고 판단해야 할것입니다.»*
              *«양하갯수가 평택항에서 확정이 되었습니다. 지금 리스트와 평택항 양하 대상을 맞추시면
                됩니다. 그러면 바로 확인 가능 합니다.»* · *«47개만 비교하면 됩니다.»*
              ⇒ **배정표 확정 양하 − EDI 평택분 = 모자란 수**. 그 수와 리스트에서 되찾은 수가 같으면 확정이다.
                 MCSC 633N 실측: 279 − 232 = 47, 리스트에서 되찾은 것도 47 → 맞아떨어진다.
              ⛔ 화면에 근거를 늘어놓지 않는다 — *«화면에 넣으면 안됩니다»* · *«그러면 앱의 판단력을
                 믿지 않게 됩니다»*. 판단을 먼저 말하고 숫자 한 줄로 보인다. */}
          {(shiftInfo?.meta?.customsFixed || []).length > 0 && (() => {
            const cf = shiftInfo.meta.customsFixed;
            const lm = shiftInfo.meta.listMeta || {};
            const feTxt = Object.entries(lm.fe || {}).map(([k, v]) => `${k === 'E' ? '엠티' : k === 'F' ? '풀' : k} ${v}`).join(' · ');
            const cc = shiftInfo.meta.count || {};   // 2.76: 대조는 utils 한 벌(ptkCountCheck)이 한다
            const planDis = cc.plan || 0, ediPtk = cc.ediN || 0, gap = cc.gap || 0;
            const sure = !!cc.known && gap === cf.length;
            return (
              <div className={`px-3 py-1.5 text-xxs space-y-0.5 border-b ${sure ? 'text-emerald-100 bg-emerald-950/40 border-emerald-800/50' : 'text-cyan-100 bg-cyan-950/40 border-cyan-800/50'}`}>
                {sure ? (
                  <div>✅ <b>평택 양하 {cf.length}대</b>{feTxt ? ` (${feTxt})` : ''} — 시프팅에서 뺐습니다.</div>
                ) : (
                  <div>❓ <b>평택 양하로 보입니다 — {cf.length}대</b>{feTxt ? ` (${feTxt})` : ''} · 양하리스트 기준으로 시프팅에서 뺐습니다.</div>
                )}
                {planDis > 0 && ediPtk > 0 && (
                  <div className="text-2xs opacity-90">
                    배정표 {planDis} · EDI {ediPtk} — 모자란 {gap}대
                    {sure ? '가 리스트에 그대로 있습니다.' : `인데 리스트에서 ${cf.length}대를 찾았습니다 — ${Math.abs(gap - cf.length)}대가 안 맞습니다.`}
                  </div>
                )}
                {cf.slice(0, 6).map(x => (
                  <div key={x.cn} className="mono text-2xs opacity-80">
                    · <CnText className="text-dim-100" cn={x.cn}/> <b>{x.pos}</b> {isoShown(x.iso)} — EDI {x.ediPod} · 리스트 {x.recPod}
                  </div>
                ))}
                {cf.length > 6 && <div className="text-2xs">… 외 {cf.length - 6}대</div>}
              </div>
            );
          })()}
          {/* ★ 5.29-02 — 선사 시프팅 서류에 있으나 양하 리스트에 양하로 등록된 컨 = 양하분(재선적은 선적 확정 뒤). 검수사 2026-11-28 «양하리스트에 양하로 등록되어 있다면 양하분입니다. 추후 재선적 하더라도». */}
          {(shiftInfo?.meta?.reloadDis || []).length > 0 && (() => {
            const rd = shiftInfo.meta.reloadDis;
            return (
              <div className="px-3 py-1.5 text-xxs space-y-0.5 border-b text-amber-100 bg-amber-950/40 border-amber-800/50" data-shift-reload={rd.length}>
                <div>⚠ <b>선사 메일 불일치 {rd.length}대</b> — 선사 시프팅 목록은 시프팅인데 양하 리스트에는 양하로 등록돼 있습니다. 양하분으로 셉니다(재선적은 선적 확정 뒤).</div>
                {rd.slice(0, 6).map(x => (
                  <div key={x.cn} className="mono text-2xs opacity-80">
                    · <CnText className="text-dim-100" cn={x.cn}/> <b>{fmtShiftPos(x.from)}</b> → {fmtShiftPos(x.to)} (서류) {isoShown(x.iso)}
                  </div>
                ))}
                {rd.length > 6 && <div className="text-2xs">… 외 {rd.length - 6}대</div>}
              </div>
            );
          })()}
          {shiftInfo?.truthChk && !shiftInfo.truthChk.pending && !shiftInfo.truthChk.ok && (
            <div className="px-3 py-1.5 text-xxs text-rose-200 bg-rose-950/40 border-b border-rose-800/40">
              ⛔ <b>배정표 이적 {shiftInfo.truthChk.truth}대</b>({shiftInfo.truthChk.moves}모브)인데 앱은 <b>{shiftInfo.truthChk.pred}대</b>를 냈습니다 — 어느 한쪽이 틀립니다.
              {shiftInfo.hatchSolve && (
                shiftInfo.hatchSolve.best ? (
                  <div className="mt-1 text-emerald-200">
                    ↳ 해치커버를 <b className="mono">{shiftInfo.hatchSolve.best.map(p => p.map(r => String(r).padStart(2, '0')).join('·')).join(' | ')}</b>
                    {' '}({shiftInfo.hatchSolve.best.length}장)로 보면 정답과 맞습니다.
                    <span className="text-emerald-300/70"> 베이매트릭스에서 이 값으로 저장하면 이 배는 다음 항차부터 맞습니다.</span>
                  </div>
                ) : shiftInfo.hatchSolve.solutions?.length ? (
                  <div className="mt-1 text-dim-200">
                    ↳ 커버 분할 후보 {shiftInfo.hatchSolve.tried}가지 중 {shiftInfo.hatchSolve.solutions.length}가지가 정답과 맞습니다 — <b>아직 하나로 좁혀지지 않았습니다.</b>
                  </div>
                ) : (
                  <div className="mt-1 text-dim-200">
                    ↳ 커버 분할 {shiftInfo.hatchSolve.tried}가지를 전부 돌려도 정답이 안 나옵니다 — <b>커버 문제가 아닙니다.</b>
                    <span className="text-dim-300"> 항로 등록({shiftInfo.lane || '미상'})과 양하 EDI 정본 여부를 보십시오.</span>
                  </div>
                )
              )}
            </div>
          )}
          {/* TallyOne 1.69-10: 선적 EDI 미도착 — 조용히 0 으로 두지 않는다(검수사 확정 2026-08-15, SWBT 2614S). */}
          {shiftInfo?.loadEdiPending && (
            <div className="px-3 py-1.5 text-xxs text-amber-200 bg-amber-950/40 border-b border-amber-800/40">
              ⏳ 선적 EDI 미도착 — 지금 올라온 선적 자료는 <b>평택 도착 적부도</b>(평택에서 싣는 화물이 아직 0)입니다.
              <span className="text-amber-300/80"> 시프팅은 선적 EDI가 와야 확정됩니다.</span>
            </div>
          )}
          {(shiftInfo?.meta?.origin || shiftInfo?.meta?.nextPort) && (
            <div className="px-3 py-1 text-2xs text-dim-300 bg-ink-950/60 border-b border-line">
              {shiftInfo.lane ? `항로 ${shiftInfo.lane} · ` : ''}{shiftInfo.meta.origin || '출항지 미상'} 출항본 기준
              {shiftInfo.meta.rot === 'direct' ? ' — 다음 기항 평택(EDI): 도착 전 하선 없음'
                : shiftInfo.meta.exReverted ? ' — 항로 사전 제외를 배정표가 되돌렸습니다(아래)'
                : shiftInfo.meta.excluded ? ` — 평택 전 기항(${shiftInfo.meta.excluded.join('·')}) 양하 ${shiftInfo.meta.excludedCnt}대 제외${shiftInfo.meta.rot === 'edi' ? ' (다음 기항 EDI 실측)' : ' (항로 사전)'}`
                : ' — 로테이션 미확인: 평택 전 기항 양하분이 섞여 있을 수 있음'}
            </div>
          )}
          {/* ★ 3.53-02 — **불일치만 말하지 않는다. 왜 그런지 짚는다.**
              검수사 실물(KSKM 2617N): 사전이 인천분 299대를 뺐고 예측 0, 배정표는 이적 1대.
              제외를 풀면 1대가 나와 배정표와 맞는다 ⇒ 이 항차에서 인천은 평택 «다음» 이었다. */}
          {shiftInfo?.meta?.exReverted && (
            <div className="px-3 py-1.5 text-xxs text-amber-100 bg-amber-950/40 border-b border-amber-800/50 space-y-0.5">
              <div>↩ <b>항로 사전 제외를 되돌렸습니다</b> — 사전은 {shiftInfo.meta.exReverted.ports.join('·')} 을(를) 평택 앞이라 해서
                양하 <b>{shiftInfo.meta.exReverted.n}대</b>를 뺐고, 그러면 예측이 {shiftInfo.meta.exReverted.nEx}대입니다.
                그런데 <b>배정표 이적은 {shiftInfo.meta.exReverted.truth}대</b>이고 제외를 풀면 {shiftInfo.meta.exReverted.nAll}대로 <b>맞습니다</b>.</div>
              <div className="text-2xs text-amber-200/80">
                ⇒ 이 항차에서 {shiftInfo.meta.exReverted.ports.join('·')} 은(는) 평택 <b>다음</b> 기항입니다. 그 화물은 지금 배에 실려 있습니다.
                배정표가 정본이라 그쪽을 따랐습니다 — 사전은 고치지 않습니다(항차마다 달라집니다).
              </div>
              {/*  ★ 감사 지적(3.53-02) — 부분 되살림이면 **계속 빼는 쪽도 밝힌다.** EDI 가 직접 말한
                   다음 기항은 되살리지 않는데, 그 사실이 어디에도 안 나오면 대수가 안 맞아 보인다. */}
              {shiftInfo.meta.excludedCnt > 0 && shiftInfo.meta.excluded && shiftInfo.meta.excluded.length > 0 && (
                <div className="text-2xs text-amber-200/80">
                  ↘ 다만 {shiftInfo.meta.excluded.join('·')} 양하 <b>{shiftInfo.meta.excludedCnt}대</b>는 계속 뺍니다 —
                  사전이 아니라 이 배 EDI 가 «다음 기항»으로 직접 적은 항이라 그 말을 따릅니다.
                </div>
              )}
            </div>
          )}
          {shiftOpen && (
          <div className="divide-y divide-line" data-shift-list="1">
            {/*  ★ 3.65 — 검수사 2026-09-28 «시프팅 리스트에서 양하/선적/실제위치(컨별 선적완료시 마다 추가)되게 해주세요».
                 양하 = 내린 자리 · 선적 = 선사 계획 자리(RESTOW LIST — 없으면 예측) · 실제 = 실은 자리와 시각(카토스 또는 검수원).
                 실제는 컨이 실릴 때마다 채워진다(수집기 2.37 이 5분에 한 번 카토스 «컨테이너 조회»를 읽는다). */}
            <div className="px-3 py-1 grid grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))] gap-1 text-2xs text-dim-400">
              <span>컨테이너{shiftInfo?.evid?.kind === 'carrier' && <span className="text-dim-500"> (✓ EDI와 같은 자리)</span>}</span><span>양하</span><span>선적</span><span>실제</span>
            </div>
            {shiftingList.map(sc => (
              <div key={sc.cn} data-shift-cn={sc.cn} className="px-3 py-1.5 grid grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))] gap-1 items-start text-xs2">
                <span className="min-w-0">
                  <span className="mono font-bold text-dim-100 block truncate"><CnText className="text-dim-100" cn={sc.cn}/></span>
                  <span className="text-2xs text-dim-400">{[isoShown(sc.iso), sc.pod].filter(Boolean).join(' · ')}</span>
                </span>
                <span className="min-w-0">
                  <span className="mono text-blue-300" data-col="from">{fmtShiftPos(sc.from)}</span>
                  {shiftInfo?.evid?.per?.[sc.cn]?.arv === true && <span className="text-emerald-300" data-mark="arv"> ✓</span>}
                  {shiftInfo?.evid?.per?.[sc.cn]?.arv === false && <span className="block text-2xs text-amber-300" data-mark="arv">⚠ 양하 EDI {fmtShiftPos(shiftInfo.evid.per[sc.cn].arvPos)}</span>}
                </span>
                {/* 3.44: 제자리 재적재(도착 자리 = 선적 자리)는 «제자리» 라고 적는다 — 자리는 안 바뀌지만 크레인은 두 번 든다. */}
                <span className="min-w-0">
                  <span className="mono text-blue-300" data-col="to">{sc.same ? '제자리' : sc.to ? fmtShiftPos(sc.to) : <span className="text-dim-400">(예측)</span>}</span>
                  {shiftInfo?.evid?.per?.[sc.cn]?.dep === true && <span className="text-emerald-300" data-mark="dep"> ✓</span>}
                  {shiftInfo?.evid?.per?.[sc.cn]?.dep === false && <span className="block text-2xs text-amber-300" data-mark="dep">⚠ 선적 EDI {fmtShiftPos(shiftInfo.evid.per[sc.cn].depPos)}</span>}
                </span>
                <span className="mono" data-col="act">
                  {sc.act ? (
                    <>
                      <span className={sc.actDiff ? 'text-amber-300 font-bold' : 'text-emerald-300 font-bold'}>{fmtShiftPos(sc.act)}</span>
                      <span className="block text-2xs text-dim-400">
                        {fmtShiftTime(sc.actAt)}
                        {sc.actSrc === 'app' ? ' 검수원' : ' 터미널'}
                      </span>
                      {sc.actDiff && <span className="block text-2xs text-amber-300 whitespace-nowrap">⚠ 터미널 {fmtShiftPos(sc.actCatos)}</span>}
                    </>
                  ) : <span className="text-dim-500">—</span>}
                </span>
              </div>
            ))}
            {/*  3.65 — 카토스는 시프팅이라고 하는데 목록에 없는 컨. 목록(선사 서류·앱 추정)을 바꾸지 않고 따로 보인다. */}
            {(shiftInfo?.restowExtra || []).length > 0 && (
              <div className="px-3 py-1.5 text-2xs text-amber-200 bg-amber-950/30" data-shift-extra="1">
                <div className="font-bold">⚠ 터미널 시프팅 실적에만 있는 컨 {shiftInfo.restowExtra.length}대 — 목록에 없습니다</div>
                {shiftInfo.restowExtra.map((x) => (
                  <div key={x.cn} className="mono">
                    <CnText className="text-dim-100" cn={x.cn}/> · 양하 {fmtShiftPos(x.from) || '?'} → 실제 {fmtShiftPos(x.to)}
                    {x.at ? ` ${fmtShiftTime(x.at)}` : ''}
                  </div>
                ))}
              </div>
            )}
          </div>
          )}
        </div>
      )}
    </div>
    {detailPanel && (
      <div className="hidden lg:block lg:w-[340px] lg:shrink-0 lg:sticky lg:top-4">{detailPanel}</div>
    )}
    </div>
  );
}
