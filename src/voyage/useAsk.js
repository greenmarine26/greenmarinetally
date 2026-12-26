// 검수 목록과 [찾기] 장이 같이 쓰는 두 훅(속) — 말·글 질문의 저장(갱·시작 시각·검수원 교대)과 음성 입력.
import { useState, useEffect, useRef } from 'react';
import { fbSaveTimedCrew } from '../firebase.js';
import { timedCrewText } from '../crewTimed.js';
import { mirThreadAlive } from '../mir.js';
import { parseSpokenDigits, pickSpeechAlternative, speak } from '../voice.js';
import { parseNaturalQuery } from '../nlSearch.js';
import { summonMirIfCalled } from '../faceDock.js';
import { gangKeyFromWords, parseSpokenTimeMs } from '../utils.js';
import { fbSetVoyageGangs, fbSetVoyageWorkStart, fbSetVoyageCraneCrew, fbSetCrewPool } from '../firebase.js';
import { crewShiftKey, resolveCrewSides, koJosa } from '../utils.js';

// === 리스트 탭 ===
//  ★ 5.73 — 검수 목록(ListTab)과 «돌아오기와 찾기» 장이 같이 쓰는 두 훅. 안의 저장·판정은 ListTab 에 있던 그대로다(한 벌).
export function useAskSaves({ ask, voyageKey, inspector, bowStern, vsl }) {
  //  ★ 2.68: «3갱으로 기억해» — 이 탭에서 물어도 같은 한 벌로 이 항차에 저장한다(SearchPanel 과 동일).
  //    ⚠ 이 파일은 컴포넌트가 여럿이다 — `ask` 를 가진 **이 컴포넌트 안**에 둔다(2.50-01·2.66-01 교훈).
  const gangSetRef = useRef('');   // 2.01: briefCtx — 인라인 브리핑 재료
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
  return swapSaid;
}

export function useVoiceAsk({ voyageKey, inspector, setSearch, setAsk }) {
  const [listening, setListening] = useState(false);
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
      if (digits && digits.length >= 2) setSearch(digits);          // 숫자 = 즉시 조회(종전 규칙)
      else if (t.length >= 2 || mirThreadAlive({ voyageKey, inspector })) setAsk({ q: t, stack: [], at: Date.now() });   // 3.68: 대화 중 «응» 은 한 글자여도 · at = 접수 표   // 1.85-05: 문장 = 이 화면에서 바로 답
      else speak('인식 실패');
    };
    r.onend = () => setListening(false);
    r.onerror = (e) => { setListening(false); if (e.error === 'not-allowed') speak('마이크 권한 필요'); };
    srRef.current = r; setListening(true);
    try { r.start(); } catch (e) { setListening(false); }
  };
  return { listening, toggleListen };
}
