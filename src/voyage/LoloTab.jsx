// LOLO(덱플랜 배) 탭(옛·새가 함께 씀) — 그대로 옮김.
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { fbSaveTimedCrew } from '../firebase.js';
import { timedCrewText } from '../crewTimed.js';
import { mirThreadAlive } from '../mir.js';
import { sizeLenOf } from '../tallyReport.js';
import { speakContainer, parseSpokenDigits, pickSpeechAlternative, speak } from '../voice.js';
import { parseNaturalQuery } from '../nlSearch.js';
import { summonMirIfCalled } from '../faceDock.js';
import { Search as SearchIcon, X } from 'lucide-react';
import { isoToLabel, dupSealMap, isSentenceQuery, gangKeyFromWords, parseSpokenTimeMs } from '../utils.js';
import { fbSetVoyageGangs, fbSetVoyageWorkStart, fbSetVoyageCraneCrew, fbSetCrewPool } from '../firebase.js';
import ContainerList from '../components/ContainerList.jsx';
import { crewShiftKey, resolveCrewSides, koJosa } from '../utils.js';
import { logQuerySettled } from '../activityLog.js';
import InlineAnswerCard from './InlineAnswerCard.jsx';

export default function LoloTab({ onOpenPlan = null, bowStern = null, voyageKey, mode, containers, compMap, xrayMap, xraySeals, inspector, onOpenContainer, onAsk, vsl = '', pier = '', briefCtx = null, voyageInfo = null }) {   // 3.9: voyageInfo — X-RAY 봉인자
  //  ★ 2.68: «3갱으로 기억해» — 이 탭에서 물어도 같은 한 벌로 이 항차에 저장한다(SearchPanel 과 동일).
  //    ⚠ 이 파일은 컴포넌트가 여럿이다 — `ask` 를 가진 **이 컴포넌트 안**에 둔다(2.50-01·2.66-01 교훈).
  const gangSetRef = useRef('');   // 2.01: briefCtx — 인라인 브리핑 재료
  // 1.85-03 (검수사 실측 «여기는 그대로 입니다»): ListTab 1.84와 같은 게이트 — 기본 미선택, 칩·검색 시에만 목록.
  const [filter, setFilter] = useState(null); // null(숨김) | all | done(누적) | undone
  const [search, setSearch] = useState('');
  // 1.85-02 (검수사 실측 «RZOR은 화면이 안바뀌었습니다. LOLO라 빠트리신듯» «검색창도 같이 바꿔 주세요»):
  //   ListTab 1.84-01 통합검색줄을 LOLO에도. ⚠ ListTab 과 복제 두 벌 — 공용 추출은 인계함.
  const [ask, setAsk] = useState(null);   // 1.85-05: 인라인 즉답
  useEffect(() => {
    const q = String(ask?.q || '').trim();
    if (!q || !voyageKey) return;
    let g = null;
    try { g = parseNaturalQuery(q).gangSet; } catch (e) { g = null; }
    if (!g) return;
    const key = `${voyageKey}|${g.n}|${q}`;
    if (gangSetRef.current === key) return;
    gangSetRef.current = key;
    fbSetVoyageGangs(voyageKey, g.n, inspector || '', gangKeyFromWords(g.dayOff, g.shift)).catch((e) => console.warn('[2.68] 갱 수 저장 실패', e));
  }, [ask, voyageKey, inspector]);
  //  ★ 2.73: «22:00부터 재계산» — 말로 알린 시작 시각도 같은 자리에서 항차에 적는다.
  const startSetRef = useRef('');
  useEffect(() => {
    const q = String(ask?.q || '').trim();
    if (!q || !voyageKey) return;
    let ss = null;
    try { ss = parseNaturalQuery(q).startSet; } catch (e) { ss = null; }
    if (!ss) return;
    //  ★ 2.74: «2호기는 23:15 3호기는 23:20» — 호기별 시작도 같은 자리에서 적는다.
    const cr = ss.cranes || [];
    const ms = cr.length ? Math.min(...cr.map((c) => c.ms)) : parseSpokenTimeMs(q);
    if (!ms) return;
    const key = `${voyageKey}|${ms}|${q}`;
    if (startSetRef.current === key) return;
    startSetRef.current = key;
    fbSetVoyageWorkStart(voyageKey, ms, inspector || '', cr, { afterBreak: !!ss.afterBreak }).catch((e) => console.warn('[2.74] 시작 시각 저장 실패', e));   // 5.29-04 쉼 끝 말은 앞선 시작을 덮지 않음
  }, [ask, voyageKey, inspector]);
  //  ★ 3.8: «주간 1호기 김판석 2호기 송제욱» — 호기–검수원을 이 항차의 그 조에 적는다(확인 글은 인라인 카드 본체가 낸다).
  const crewSetRef = useRef('');
  const [swapSaid, setSwapSaid] = useState(null);   // 5.68: 교대 말 하나의 저장 결과 { at 접수 표, text }
  useEffect(() => {
    const q = String(ask?.q || '').trim();
    if (!q || !voyageKey) return;
    let cs = null;
    try { cs = resolveCrewSides(parseNaturalQuery(q).crewSet, bowStern, voyageKey); } catch (e) { cs = null; }   // 3.21: «선수·선미» 유도 한 벌(상위가 구해 내린 값)
    if (cs && cs.timed && voyageKey) {   // 5.22: «12:30 박진우 1호기 이형출과 교대» — 시각이 붙은 교대(crewTimed 판정 · crewPoolLog)
      const tk = `timed|${voyageKey}|${cs.timed.swaps.map((x) => `${x.hh}${x.mm}${x.no}${x.name}`).join(',')}`;
      if (crewSetRef.current === tk) return; crewSetRef.current = tk;
      const _at = ask.at;   // 5.68: 답 글은 저장 결과로 — 나중에 실적이 들어와 답을 다시 그려도 적은 그대로다. 못 적었으면 화면에도 말한다
      fbSaveTimedCrew(voyageKey, cs.timed)
        .then((pl) => { if (pl) setSwapSaid({ at: _at, text: timedCrewText(cs.timed, vsl, Date.now(), null, null, pl) }); })
        .catch((e) => { console.warn('[5.22] 교대 기록 실패', e); crewSetRef.current = ''; setSwapSaid({ at: _at, text: '⚠ 교대 기록이 안 됐어요 — 다시 말해 주세요.' }); try { speak('교대 기록이 안 됐어요 — 다시 말씀해 주세요'); } catch (e2) { /* 소리 꺼짐 */ } });
      return;
    }
    if (cs && cs.pool) {   // 5.16: «OBWH 공동 이름 이름 이름» — 호기 공동 담당 등록·해제
      const pk = `pool|${voyageKey}|${cs.pool.clear ? 'clear' : cs.pool.names.join(',')}`;
      if (crewSetRef.current === pk) return; crewSetRef.current = pk;
      fbSetCrewPool(voyageKey, cs.pool)
        .then((r) => { if (r == null) return; try { speak(cs.pool.clear ? '호기 공동 담당을 풀었어요' : `${''} 호기 공동 담당 ${r} 기억했어요`, { conversational: true }); } catch (e) { /* 소리 꺼짐 */ } })
        .catch((e) => { console.warn('[5.16] 공동 담당 저장 실패', e); crewSetRef.current = ''; try { speak('공동 담당 저장이 안 됐어요 — 다시 말해 주세요'); } catch (e2) { /* 소리 꺼짐 */ } });
      return;
    }
    if (!cs || !Array.isArray(cs.crew) || !cs.crew.length) return;
    const sk = crewShiftKey(cs.shift, Date.now(), cs.dayOff || 0);
    const key = `${voyageKey}|${sk.key}|${cs.crew.map((c) => c.no + ':' + c.name).join(',')}`;
    if (crewSetRef.current === key) return;
    crewSetRef.current = key;
    fbSetVoyageCraneCrew(voyageKey, sk.key, cs.crew)
      .then((txt) => { try { speak(`${sk.key}조 ${koJosa(String(txt), '으로')} 기억했어요`, { conversational: true }); } catch (e) { /* 소리 꺼짐 */ } })
      .catch((e) => { console.warn('[3.8] 호기 검수원 저장 실패', e); crewSetRef.current = ''; try { speak('호기 검수원 저장이 안 됐어요 — 다시 말해 주세요'); } catch (e2) { /* 소리 꺼짐 */ } });
  }, [ask, voyageKey]);
  const [kb, setKb] = useState('numeric');
  const [listening, setListening] = useState(false);
  const [autoRead, setAutoRead] = useState(true);
  const searchRef = useRef(null);
  const srRef = useRef(null);
  const toggleListen = () => {
    if (listening) { try { srRef.current?.stop(); } catch (e) { /* 무시 */ } return; }
    const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SR) { speak('이 기기는 음성 입력이 안 됩니다'); return; }
    const r = new SR();
    r.lang = 'ko-KR'; r.continuous = false; r.interimResults = false; r.maxAlternatives = 5;
    r.onresult = (e) => {
      const last = e.results[e.results.length - 1];
      const alts = []; for (let i = 0; i < last.length; i++) alts.push(last[i].transcript);
      const t = pickSpeechAlternative(alts).trim();
      if (summonMirIfCalled(t, parseNaturalQuery(t), 'voyage-mic')) return;   // 4.89: «미르야 …» — 미르 시트로
      const digits = parseSpokenDigits(t);
      if (digits && digits.length >= 2) setSearch(digits);
      else if (t.length >= 2 || mirThreadAlive({ voyageKey, inspector })) setAsk({ q: t, stack: [], at: Date.now() });   // 3.68: 대화 중 «응» 은 한 글자여도 · at = 접수 표   // 1.85-05: 문장 = 이 화면에서 바로 답
      else speak('인식 실패');
    };
    r.onend = () => setListening(false);
    r.onerror = (e) => { setListening(false); if (e.error === 'not-allowed') speak('마이크 권한 필요'); };
    srRef.current = r; setListening(true);
    try { r.start(); } catch (e) { setListening(false); }
  };

  // TallyOne 1.3: 조회 기록 — ListTab과 같은 기준(타이핑 멈춤 = 조회 확정 1회)
  useEffect(() => { logQuerySettled('lookup', search, { voyageKey, mode }); }, [search, voyageKey, mode]);

  // 1.85-08 (검수사 확정): 양하 LOLO 탭의 기준은 **덱플랜 갠트리 지정분**(RZOR R089E = 49) — 목록·통계·칩 전부.
  //   «LOLO 49개 리스트에서 조회가 안되면 이번항차 203개 안에서 조회가 되어야» — 검색만 항차 전체로 폴백.
  //   덱플랜에 없는 컨이 실물로 나오면 상대 항구 선적 과실 후보라, 폴백 결과에 그 경고를 붙인다.
  //   선적 모드·지정 0(덱플랜 미도착)은 종전대로 전체가 기준.
  const base = useMemo(() => {
    if (mode === 'discharge' && containers.some(c => c.lolo)) return containers.filter(c => c.lolo);
    return containers;
  }, [containers, mode]);
  const { filtered, searchFallback } = useMemo(() => {
    if (!filter && !search) return { filtered: [], searchFallback: false };   // 1.85-03: 기본 숨김
    let arr = base;
    if (filter === 'done') arr = arr.filter(c => compMap[c.cn]);
    else if (filter === 'undone') arr = arr.filter(c => !compMap[c.cn]);
    //  ★ 2.55-01: **문장은 치는 중에 거르지 않는다.** «FR» 이 컨번호로 잡혀 100대를 뿌리고 있었다
    //    (검수사 신고 · activity_log 260826 12:34~35 에 8단계가 그대로 찍혀 있다).
    //    숫자·컨번호는 종전대로 즉답 — 갑판에서 쓰는 빠른 길이라 막지 않는다.
    if (search && !isSentenceQuery(search)) {
      const q = search.toUpperCase();
      const match = (c) => c.cn?.includes(q) || c.l4?.includes(q);
      const hit = arr.filter(match);
      // 1.85-08: 갠트리 지정(base)에서 못 찾으면 이번 항차 전체에서 — 상대 항구 선적 과실 확인용
      if (!hit.length && base !== containers) {
        const whole = containers.filter(match);
        if (whole.length) return { filtered: whole, searchFallback: true };
      }
      return { filtered: hit, searchFallback: false };
    }
    return { filtered: arr, searchFallback: false };
  }, [base, containers, filter, search, compMap]);

  // 1.85-02: 자동 읽기 — 끝4자리 조회 결과 1건이면 위치 낭독 (ListTab 1.84-01과 같은 기준)
  const readRef = useRef('');
  useEffect(() => {
    if (!autoRead || !search || search.trim().length < 4) { readRef.current = ''; return; }
    if (filtered.length !== 1) return;
    const c = filtered[0];
    if (readRef.current === c.cn + search) return;
    readRef.current = c.cn + search;
    try { speakContainer(c, { xray: !!xrayMap[c.cn] }); } catch (e) { /* 낭독 실패는 조용히 */ }
  }, [filtered, search, autoRead, xrayMap]);

  // 1.76-05: 실번호 중복 — LOLO 탭도 같은 벌을 쓴다(ListTab 만 고치고 여기를 빠뜨리던 사고 방지).
  const dupSeals = useMemo(() => dupSealMap(containers), [containers]);

  const stats = useMemo(() => ({
    total: base.length,
    done: base.filter(c => compMap[c.cn]).length,
  }), [base, compMap]);

  // 규격별 누적 집계 (제출 양식 하단 합계와 동일 기준)
  const sizeStats = useMemo(() => {
    const acc = { '20': 0, '40': 0, '45': 0 };
    base.filter(c => compMap[c.cn]).forEach(c => {
      const lbl = isoToLabel(c.iso) || '';
      const _len = /^(20|40|45)/.test(lbl) ? sizeLenOf(c) : '40';   // 4.86-02: 규격 길이 한 벌(마감텔리 칸) — 못 읽는 규격은 종전대로 40
      acc[_len]++;
    });
    return acc;
  }, [base, compMap]);

  return (
    <div className="space-y-3">
      <div className="bg-cyan-950/40 border border-cyan-800/40 rounded-pill px-3 py-2 text-xs2 text-cyan-200">
        <b>LOLO 검수</b> — 베이 없이 리스트로 작업합니다. 컨테이너를 조회해 실체크·데미지·확인하면 누적분에 모입니다.
        <div className="mt-1 text-cyan-300/80">
          누적 {stats.done} / 전체 {stats.total}
          <span className="ml-2 text-cyan-400/70">(20′ {sizeStats['20']} · 40′ {sizeStats['40']} · 45′ {sizeStats['45']})</span>
        </div>
      </div>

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
            placeholder={kb === 'numeric' ? '🎤 / 4777 / 컨번호 — ⌨로 질문' : '자유 질문 — Enter로 전송'}
            autoComplete="off"
            className="w-full h-12 sm:h-11 bg-ink-900 border border-line rounded-pill pl-9 pr-9 text-base mono font-black text-amber-200 text-center tracking-wider focus:outline-none focus:bg-ink-800 focus:border-cyan-500"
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
      </div>

      {ask && <InlineAnswerCard ask={ask} setAsk={setAsk} containers={containers} xrayMap={xrayMap} mode={mode} onFallback={onAsk} onOpenPlan={onOpenPlan} vsl={vsl} pier={pier} briefCtx={{ ...(briefCtx || {}), bowStern, swapSaid }} />}   {/* 3.21: 선수·선미 유도 재료 */}

      <div className="flex gap-1.5 flex-wrap text-xs2 sm:text-xxs">
        {[
          { k: 'all', t: `전체 ${stats.total}` },
          { k: 'undone', t: `미처리 ${stats.total - stats.done}` },
          { k: 'done', t: `누적(처리) ${stats.done}` },
        ].map(({ k, t }) => (
          <button key={k} onClick={() => setFilter(f => (f === k ? null : k))}
            className={`chip-v2 ${filter === k ? 'is-on is-cyan' : ''}`}>{t}</button>
        ))}
      </div>

      {searchFallback && (
        <div className="bg-amber-950/50 border border-amber-700/60 rounded-pill px-3 py-2 text-xs2 text-amber-200">
          ⚠ <b>갠트리(덱플랜) 지정에 없는 컨</b> — 이번 항차 전체에서 찾았습니다.
          배에는 실었는데 지정 자리에 없는 경우 = <b>상대 항구 선적 과실</b>입니다. 실물 위치를 기록해 두세요.
        </div>
      )}
      {/* ★ 2.57: 다 듣고 말한다(화법 규칙 1) — 문장을 치는 동안 전량 목록을 뿌리지 않는다. 숫자·컨번호 즉답과 칩·전송된 답(ask)은 그대로 */}
      {(filter || (search && !isSentenceQuery(search))) ? (
      <ContainerList
        list={filtered}
        compMap={compMap}
        xrayMap={xrayMap}
        xraySeals={xraySeals}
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
    </div>
  );
}
