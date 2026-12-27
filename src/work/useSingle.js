// 싱글 조회창의 속 — 훅·판정·저장 한 벌(옛 화면과 새 화면이 같이 쓴다). 그림은 src/old/SingleOld.jsx · src/new/SingleNew.jsx, 문패는 src/components/searchParts.jsx.
import { fbSaveTimedCrew } from '../firebase.js';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { mirWorkCtx } from '../workChoice.js';
import { parseViewCommand } from '../planCommand.js';
import { parseSpokenDigits, speak, speakLong, stopSpeak, pickSpeechAlternative, spokenDigitsInText } from '../voice.js';
import { isoToLabel, shiftingMapForDisplay, effectivePos, formatWt, isSentenceQuery, gangKeyFromWords, parseSpokenTimeMs, crewShiftKey, resolveCrewSides, koJosa } from '../utils.js';
import { parseNaturalQuery, applyNLFilter, describeQuery, hasAnyCondition, briefingVoiceLines, needsModeChoice, voyageDoneAts } from '../nlSearch.js';
import { summonMirIfCalled } from '../faceDock.js';
import { needRead, readFailed, readView } from '../readMemo.js';
import { useCarrierContacts, useShipSpeed } from '../useCarrierContacts.js';
import { isChief as _isChiefName } from '../staffList.js';
import { NO_PORTMIS } from '../portMisCore.js';
import { matchPortMis, lookPortMis } from '../portMisMatch.js';
import { askMirModel, isWeakAnswer, mirThreadCommit, mirThreadAlive, YARD_SPEAK, mirIsDeferred } from '../mir.js';
import { mirGotoRequest } from '../guideGoto.js';
import { askGemini } from '../gemini.js';
import { findTwinCandidate, getBayPairs } from '../twin.js';
import { crewNamesOf } from '../utils.js';
import { isSwapSlot } from '../utils.js';
import { fbGetSimple, fbSetVoyageGangs, fbSetVoyageWorkStart, fbSetCrewPool, fbSetVoyageCraneCrew, fbPeekMirWorkCtx, fbApplyMirWorkWrites, fbUndoMirWorkWrites } from '../firebase.js';
import { logQuerySettled } from '../activityLog.js';
import { mirTone } from '../mir.js';
import { planMirWorkReport, mirReportOf, mirReportTurn, mirDoneText, mirFailText, mirUndoText } from '../workReportPlan.js';
import { answerOneRaw, workPauseOf } from '../mir.js';
import { fetchWeatherText } from '../weatherText.js';
import { computeTallyData } from '../tallyReport.js';
import { mirKnowledge } from '../data/mirKnowledge.js';
import { mirSee } from '../mir.js';
import { useKeyInfo, keyBelowSayOnce } from '../components/KeySlotNotice.jsx';
import { keyUnknownOf, KEY_UNKNOWN_SAY } from '../keySlots.js';
import { runDeviceCmd, deviceCmdWaitsForSubmit } from '../utils.js';
import { narrowByFullCn, announceContainer } from './equipNo.js';

// TallyOne 1.53: **싱글로 하려 할 때 트윈이 되는지 먼저 알린다 — 막지는 않는다.**
//   검수사 원문 2026-08-12 — *"일반 사용자가 싱글로 작업을 하려고 했을 때 경고를 했을 것입니다.
//   트윈 가능 작업이 가능합니다. 싱글 작업을 계속하실 건가요?"*
//   *"다만 특수한 상황엔 싱글 작업을 할 수 있습니다. 무겁다 · 포트가 틀리다 · 규격이 틀리다."*
//   그래서 강제 모달로 흐름을 끊지 않고 한 줄로 띄우고, 다른 항목(무게·목적지·규격)을 눈에 띄게 한다.
//   판정은 새로 만들지 않는다 — 「✋ 싱글 먼저」 배지와 트윈 화면이 쓰는 findTwinCandidate 그 벌을 그대로 쓰고,
//   위치는 effectivePos 하나로 본다(계획 자리와 실체 자리가 갈리면 안내가 엉뚱한 자리를 가리킨다).
//  ★ 4.23-01 2차 — **선적에서 아직 안 실린 컨이 맞교환 자리(3.13 — 계획 칸을 남이 차지해 옮겨 보이는 자리)인가.** 트윈 두 화면(TwinSearch · ManualTwinLoad)이
//    이 컨을 앞으로 받으면 뒤 컨을 칸으로 짐작하지 않는다 — 그 칸 옆 계획 주인은 같은 트윈으로 오는 컨이 아니다(2차 시뮬 OBWH 0468 거짓 완료).
//    (4.23-01 3차: 판정은 utils.isSwapSlot 한 벌 — 자동 가이드·미르도 같이 부른다)

function twinHintOf(c, allContainers, shipImo, shipName) {
  if (!c || c._comp || c._mode !== 'loading') return null;
  if (isSwapSlot(c)) return null;   // 4.23-01 3차(재감사 하-2): 맞교환 자리 컨은 칸 옆 계획 주인과 «트윈 가능» 이라 말하지 않는다(트윈 조회·자동 가이드와 같은 한 벌)
  const p = effectivePos(c);
  if (!p.bay || !p.row || !p.tier) return null;
  const mate = findTwinCandidate({ ...c, bay: p.bay, row: p.row, tier: p.tier }, allContainers, new Set(), shipImo, shipName);
  if (!mate || mate._comp) return null;   // 짝 자리가 비었거나 이미 실었으면 트윈이 아니다.
  if (isSwapSlot(mate)) return null;   // 4.23-01 3차: 찾은 짝이 맞교환 자리여도 같다
  const mp = effectivePos(mate);
  const pos = mp.bay ? `${String(parseInt(mp.bay, 10)).padStart(2, '0')}-${mp.row}-${mp.tier}` : '자리 없음';
  const samePod = String(c.pod || '') === String(mate.pod || '');
  const sameIso = isoToLabel(c.iso) === isoToLabel(mate.iso);
  return {
    mate, pos, samePod, sameIso,
    l4: String(mate.cn || '') || mate.l4,   // 5.34: 문구에 전체 번호
    wt: formatWt(mate.wt),
    podText: samePod ? '목적지 같음' : `목적지 다름 (이 컨 ${c.pod || '-'} · 짝 ${mate.pod || '-'})`,
    isoText: sameIso ? '규격 같음' : `규격 다름 (이 컨 ${isoToLabel(c.iso) || '-'} · 짝 ${isoToLabel(mate.iso) || '-'})`,
  };
}

// 1.69-05: HH:MM 표기 — «질문 접수»·«다시 확인했습니다» 공용
export const _hm = (ts) => { const d = new Date(ts); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

//  «트윈 가능» 안내 한 줄의 셈 — 그림(옛·새)의 TwinPossibleHint 가 쓴다
export function useTwinHint({ c, allContainers, voyage }) {

  const h = useMemo(() => twinHintOf(c, allContainers, voyage?.info?.imo || '', voyage?.info?.vsl || ''),
                    [c, allContainers, voyage]);
  

  return {
    h,
  };
}


export function useSingle({ onOpenPlan, voyage, voyageKey, inspector, allContainers, allContainersData = null, workFilter = 'discharge', onOpenContainer, portMisData = NO_PORTMIS, pilotForecast = {}, diagAlerts = [], manualCtx = null, relayQuery = '', rfSkip = false, esealBrief = null, handoverOpenSeq = 0 }) {
   // 1.98: rfSkip·esealBrief — 부모 prop인데 여기서 참조해 «rfSkip is not defined» 전체 크래시(검수사 실측)   // V7.92 / V7.99-10 manualCtx / 1.22 pilotForecast / 1.23 diagAlerts   // 5.61 — handoverOpenSeq: 작업 보고 창의 교대 인계 이벤트로 연 횟수
  const [query, setQuery] = useState('');
  // TallyOne 1.22: **문장은 다 쓴 뒤에 답한다** (검수사 메모 2026-08-07 —
  //   "숫자가 아닌 텍스트가 입력이 될때는 대기 하고 전송키로 전송을 누르면 질문에 답을 해주게").
  //   종전엔 글자마다 즉답을 만들어 "…컨테이너가 없습니다"가 타이핑 중에 튀어나왔다.
  //   ⚠ 숫자(끝 4자리)와 음성은 종전대로 즉답 — 현장 조회 속도를 늦추지 않는다.
  const [draft, setDraft] = useState('');
  // 1.84-01: 양하 탭 통합검색줄에서 문장이 넘어오면 음성 입력과 같은 규칙으로 즉시 답한다.
  const relayRef = useRef('');
  // 1.84-03 (검수사 확정 2026-08-19): 답변 속 «"실번호 점검"으로 상세 확인» 류 안내를 **버튼**으로.
  //   누르면 그 질문을 바로 제출해 상세를 보여주고, 「← 이전 답으로」 를 누르면 원래 답(브리핑)으로 돌아온다.
  // 1.91-02 (검수사 확정: 되묻고 기다린다 — 양하/선적 선택 시간을 주고, 답 없으면 둘 다):
  const [modeChoice, setModeChoice] = useState(null);   // null(되묻는 중)|'discharge'|'loading'|'both'
  useEffect(() => { setModeChoice(null); }, [query]);
  const [askStack, setAskStack] = useState([]);
  // 1.84-04: **모든 프로그램적 질문은 음성 입력과 같은 제출 경로를 탄다.**
  //   1.84-03 은 setDraft+setQuery 만 해서 askedAt·reasked·낭독 리셋이 빠졌고,
  //   «← 이전 답으로»가 브리핑을 못 되살렸다(검수사: "이전 화면으로 가지 않고 작업시작 화면으로").
  const askProgrammatic = (q) => {
    setReasked(q === lastAskRef.current);
    lastSpokenRef.current = null;
    setAskedAt(Date.now());
    setDraft(q); setQuery(q); logQuerySettled('nls', q, { voyageKey });
  };
  const followUp = (q) => {
    const cur = (draft || query || '').trim();
    if (cur) setAskStack(st => [...st, cur]);
    askProgrammatic(q);
  };
  const backAnswer = () => {
    const prev = askStack[askStack.length - 1];
    setAskStack(st => st.slice(0, -1));   // 부작용은 updater 밖에서 (StrictMode 이중 호출 안전)
    if (prev) askProgrammatic(prev);
  };
  useEffect(() => {
    const q = String(relayQuery || '').trim();
    if (!q || q === relayRef.current) return;
    relayRef.current = q;
    askProgrammatic(q);   // 1.84-04: 릴레이도 같은 제출 경로
  }, [relayQuery]);
  // TallyOne 1.55: 전체 컨번호(DWSU3000276)는 **문장이 아니다.**
  //   종전엔 글자가 섞였다는 이유로 문장으로 갈려, 다 치고 전송키를 누르기 전까지 아무것도 안 나왔다.
  const isSentence = (v) => isSentenceQuery(v);   // 2.55-01: 세 창이 같은 판정을 쓴다(utils 한 벌)
  // 1.69-05: 같은 질문 두 번 — 종전엔 setQuery(같은 문자열)가 무반응이었다(검수사 신고 2026-08-14
  //   "같은 질문 두 번 하면 반응 없음. 엔터 기능이 없어서 전달되었는지 모름").
  //   재제출이면 lastSpokenRef를 풀어 다시 말하고, 답 박스에 «다시 확인했습니다» 한 줄로 갱신을 보여준다.
  const submitDraft = () => {
    const v = draft.trim(); if (!v) return;
    if (summonMirIfCalled(v, parseNaturalQuery(v), 'search-type')) { setDraft(''); return; }   // 4.89: 글로 «미르야» 도 미르 시트로
    setReasked(v === lastAskRef.current);
    lastSpokenRef.current = null;
    setAskedAt(Date.now());
    setQuery(v); logQuerySettled('nls', v, { voyageKey });
  };
  const [askedAt, setAskedAt] = useState(null);   // 1.69-05: 질문 접수 시각 — «질문 접수 HH:MM» + 재발화 트리거
  const carrierContacts = useCarrierContacts(askedAt);   // 1.89: 담당자 명부(1회 로드, 모듈 캐시)
  const shipSpeed = useShipSpeed(askedAt);   // 1.92: 선박별 작업 속도
  const [reasked, setReasked] = useState(false);  // 1.69-05: 같은 질문 재제출 표시
  const lastAskRef = useRef('');                  // 1.69-05: 직전 질문 — 재질문 판정
  const [weatherText, setWeatherText] = useState(null);   // V7.92: 날씨 질문 비동기 답변
  const voiceQueryRef = useRef('');   // V7.80: 음성으로 들어온 질문 추적
  const lastTopicRef = useRef(null);  // 1.69-01: 직전 답 주제 — "83건이 뭐야"류 후속 연결용(간단 캐시)
  const traceRef = useRef({});        // 3.42: 규칙이 어느 길에서 답했는지(mirAnswer _trace) — 약한 답 판정 재료
  const [modelState, setModelState] = useState({ q: '', pending: false, text: null, via: null });   // 3.42: 모델 답(번역→규칙 / 자료)
  const [showOthers, setShowOthers] = useState(false);  // V7.90: 반대 모드·완료분 접이식
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(true);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [handoverNote, setHandoverNote] = useState('');     // V8.00: 인계 되묻기 — 검수사 직접 메모
  const [handoverFinalized, setHandoverFinalized] = useState(false); // V8.00: 메모 반영 완료
  const [handoverSharing, setHandoverSharing] = useState(false);   // 5.61 — ⑧ 카톡으로 보내기 두 번 누름 방지
  const [aiAnswer, setAiAnswer] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [wrongOpen, setWrongOpen] = useState(false);
  const [wrongPayload, setWrongPayload] = useState(null);
  // M5.80: 멀티턴 대화 state
  const [chatMessages, setChatMessages] = useState([]);  // [{role:'user'|'model', content, ragInfo?}]
  const [followupQuery, setFollowupQuery] = useState('');
  const [ragInfo, setRagInfo] = useState(null);
  const recognitionRef = useRef(null);
  const lastSpokenRef = useRef(null);

  const _crewNames = crewNamesOf(voyage && voyage.info).join('|');   // 5.68: 직원 명단에 없어도 그 배 조 등록에 있는 이름은 알아본다
  const parsed = useMemo(() => parseNaturalQuery(query, { names: _crewNames ? _crewNames.split('|') : [] }), [query, _crewNames]);
  const keyInfo = useKeyInfo(voyage);   // 5.64: 키자리
  // TallyOne 2.41: 미르 — 선박 연락처(RTDB shipContacts). 물었을 때만 1회 GET하고 세션 캐시(GlobalSearchPage와 같은 방식).
  const [shipContacts, setShipContacts] = useState(undefined);   // undefined=아직 안 물음, null=읽는 중
  const contactKey = `${askedAt || 0}|${query}`;   // 못 읽은 것은 다음 물음에 다시 읽는다 — readMemo 한 벌
  useEffect(() => {
    if (!parsed.contactQuery) return;
    if (!needRead(shipContacts, contactKey)) return;
    setShipContacts(null);
    fbGetSimple('shipContacts').then((v) => setShipContacts(v || {})).catch((e) => { console.warn('[작업 시작] 연락처 읽기 실패 —', e); setShipContacts(readFailed(contactKey)); });
  }, [parsed.contactQuery, shipContacts, contactKey]);
  // 1.69-05: 방금 물은 질문 기억 — 같은 질문 재제출(엔터·전송·음성) 판정용
  useEffect(() => { if (query.trim().length >= 2) lastAskRef.current = query.trim(); }, [query]);
  // V8.00: 인계 질문이 아니게 되면 메모 상태 리셋 (다른 질문으로 넘어갈 때)
  useEffect(() => {
    if (!parsed.handoverQuery) { setHandoverFinalized(false); }
  }, [parsed.handoverQuery]);
  const _hoSeqRef = useRef(0);
  // 5.61 — ⑧ gm-handover-open 으로 열렸으면(handoverOpenSeq) 인계서 초안을 바로 연다.
  //   맨 처음 열릴 때는 위 relayQuery 효과가 이미 «인계서» 를 접수한다 — 두 번 접수하지 않고, 다시 받은 이벤트는 «완성» 상태만 초안으로 돌린다.
  useEffect(() => {
    if (!handoverOpenSeq) return;
    setHandoverFinalized(false);
    //  같은 칸에서 다른 질문을 한 뒤 다시 눌러도 인계서를 연다(첫 마운트는 위 릴레이가 이미 물었다)
    if (relayRef.current === '인계서' && !_hoSeqRef.current) { _hoSeqRef.current = handoverOpenSeq; return; }
    _hoSeqRef.current = handoverOpenSeq; relayRef.current = '인계서'; askProgrammatic('인계서');
  }, [handoverOpenSeq]);
  //  ★ V7.99-10 → 3.23: **지금 고른 베이·단인가** — 한 벌로 올린다.
  //    종전엔 `results` useMemo 안에 갇혀 «우선 정렬»에만 쓰였다. 3.23 이 큰 카드 판정에서도 같은 잣대를
  //    써야 해서 밖으로 뺀다(같은 판정이 두 벌이 되면 화면과 카드가 갈린다 — 규범 §4-4).
  //    ⚠ 베이·단을 아직 안 골랐으면 언제나 false — 그때는 종전대로 여럿을 나란히 보인다.
  const inManualTier = React.useCallback((c) => {
    if (!manualCtx || manualCtx.selectedGroup == null || !manualCtx.selectedTier) return false;
    if (manualCtx.selectedGroup === -1) return !c.bay || !!(manualCtx.noBayCns && manualCtx.noBayCns.has(c.cn));   // V9.23-08: 자리 미지정 묶음 · 4.23-01: 묶음이 센 명단도(계획 칸을 내준 컨)
    const bp = manualCtx.bayPairs || {};
    const gc = (bs) => { const b = parseInt(bs, 10); if (!Number.isFinite(b)) return null; if (b % 2 === 0) return b; const p = bp[String(b)]; return p ? (b + parseInt(p, 10)) / 2 * 2 - (b % 2 === 0 ? 0 : 1) : b - 1; };
    if (gc(c.bay) !== manualCtx.selectedGroup) return false;
    return manualCtx.selectedTier === 'deck' ? parseInt(c.tier, 10) >= 80 : parseInt(c.tier, 10) < 80;
  }, [manualCtx]);

  const results = useMemo(() => {
    if (!query || query.length < 2) return [];
    if (!hasAnyCondition(parsed)) return [];
    // V7.53: 전체 자료에서 검색하되 현재 작업 모드(미완료) 우선 정렬.
    //   (구) 탭 필터 데이터만 검색 → 완료·반대 모드 컨테이너는 "없습니다" — 있는 자료를 못 알려주던 원인.
    let r = applyNLFilter(allContainers, parsed);
    // TallyOne 1.55: 전체 컨번호(또는 숫자부)를 넣었으면 그 한 대로 좁힌다.
    //   applyNLFilter 는 끝 4자리로만 거른다 — 끝 4자리가 겹치는 배에서는 두 대가 함께 떴다.
    r = narrowByFullCn(r, query);
    // V7.92-02: 집계·조건 검색은 평택분만 (7.1) — 양하 탭 숫자와 챗봇 답이 달랐던 원인
    //   (allContainers는 EDI 전체 = 통과화물 포함). 단, 컨번호(digits) 단건 조회는 전체 유지
    //   — 통과화물을 스캔했을 때 "없습니다"가 아니라 찾아서 알려줘야 함 (V7.53 회귀 방지).
    if (!parsed.digits) r = r.filter(c => c._ptk);
    const rank = (c) => {
      if (parsed.digits && inManualTier(c)) return -1;  // 현재 단 최우선
      return c._comp ? 2 : (c._mode === workFilter ? 0 : 1);
    };
    return [...r].sort((a, b) => rank(a) - rank(b));
  }, [allContainers, query, parsed, workFilter, manualCtx, inManualTier]);

  // M3.2: 로컬 답변 (AI 의존 없이 즉답)
  // 베이/POL/POD/구역/무게합/위치 질문은 모두 여기서 처리
  // 단, 단순 컨번호 검색(digits만)이거나 결과가 단 1개면 BigResultCard 우선
  // 1.92-01: 되묻기 무응답 타이머 — ⚠ parsed·results 선언 **뒤**에 둔다(useEffect deps 는 렌더 중 즉시 평가,
  //   1.86-01 TDZ 크래시와 같은 유형이 1.91-02 에서 재발 — «작업시작 누르면 오류뜸» 검수사 실측).
  useEffect(() => {
    if (!(needsModeChoice(parsed, results) && modeChoice === null)) return undefined;
    const tm = setTimeout(() => setModeChoice('both'), 8000);   // 선택 시간 8초 — 답 없으면 둘 다
    return () => clearTimeout(tm);
  }, [parsed, results, modeChoice]);

  const _localAnswerRaw = useMemo(() => {
    traceRef.current = {};   // 3.68(감사): 플랜 명령·이른 return 에서도 옛 길(via)이 남지 않게 맨 위에서 비운다
    if (!query || (query.length < 2 && !mirThreadAlive({ voyageKey, inspector }))) return null;   // 3.68: 한 글자(«응»)는 대화 중일 때만
    //  3.2-01: 플랜 명령이면 «열었어요» 한 줄 — 위 useEffect 가 연다. 셋째 쌍둥이(통합검색·양하탭과 한 벌, 감사 P2-2).
    {
      const _pc = onOpenPlan ? parseViewCommand(query) : null;
      if (_pc) {
        const _md = _pc.mode || workFilter;
        const _what = _pc.what === 'cargo' ? (_md === 'loading' ? '선적(STOWAGE)PLAN' : '양하(DISCHARGING)PLAN') : `${_md === 'loading' ? '선적' : '양하'} ${_pc.bay != null ? `${_pc.bay}번 베이플랜` : '베이플랜'}`;   // 4.88-01 카스피 이름
        return `🗺 ${voyage?.info?.vsl || ''} ${_what}을 열었어요.`;
      }
    }
    /* ★ 3.41 — 답 고르기는 `mirAnswer.answerOne` **한 벌**이다(검수사 «미르를 하나로»). 종전 이 자리의 200여 줄(경고문·연락처·
         진행·실점검·기능·자료현황·인계·맛집·소개·입출항·도선·기상·시각·날씨·트윈·속도·전망·자료도착·브리핑·본체)은 전부 그리로 옮겼다.
         여기 남는 것은 **화면 결정** 둘뿐이다 — ① 끝네자리만 쳤으면 큰 카드(BigResultCard)가 답이다(문장 아님)
         ② 재료(ctx)를 싣는 일. 판정을 여기서 다시 세우지 않는다(§4-4). */
    const onlyDigits = parsed.digits && !parsed.entityAttr && !parsed.bay && !parsed.pol && !parsed.pod &&
                       !parsed.portAny && !parsed.zone && !parsed.dgClass && !parsed.un &&
                       !parsed.size && !parsed.fe && !parsed.type && !parsed.weightSum &&
                       !parsed.posQuery && !parsed.listQuery && !parsed.bayDistQuery && !parsed.isStat;
    if (onlyDigits) return null;
    traceRef.current = {};
    return answerOneRaw(query, {
      moveRecorder: true, app: 'tally', smallTalkLast: true, workOnly: true,   /* 4.89: 검색줄은 작업용 — 잡담·생활회화는 «미르야» 안내 한 줄 */ execDevice: false, modeChoice, _trace: traceRef.current,
      _utterAt: askedAt || 0,   // 3.68 [mirThread]: 접수 표 — 같은 접수를 다시 그려도 «응» 이 같은 제안으로 풀린다(기록 뒤에도)
      voyageKey, voyage, info: (manualCtx && manualCtx.info) || voyage?.info || null, mode: workFilter,
      containers: allContainersData || allContainers, photos: voyage?.photos || null,   // 4.48-03: 미르 대수는 자료대로(부모가 넘긴 유닛 기준 목록)
      shiftMap: shiftingMapForDisplay(voyageKey, voyage),   // V7.92-02 · 2.08-15: 확정 이적 0이면 허수 제외(한 벌)
      bayPairs: (manualCtx && manualCtx.bayPairs) || getBayPairs(allContainers, voyage?.info?.imo || '', voyage?.info?.vsl || ''),
      rfSkip, esealBrief, portMisData, pilotForecast, weatherText, shipSpeed, carrierContacts, shipContacts: readView(shipContacts, contactKey), diagAlerts,
      inspector, isChief: _isChiefName(inspector), handover: { note: handoverNote, finalized: handoverFinalized }, lastTopic: lastTopicRef.current,
      manualCtx, selectedGroup: manualCtx?.selectedGroup, selectedTier: manualCtx?.selectedTier, shipLib: manualCtx?.shipLib || null,
      voyageDoneAts: (manualCtx && manualCtx.voyageDoneAts) || voyageDoneAts(voyage),
      computeTallyData, matchPortMis, lookPortMis,   // 콘앱 번들을 무겁게 하지 않으려고 화면이 싣는 두 함수
    });
  }, [parsed, results, allContainers, allContainersData, query, workFilter, weatherText, portMisData, voyage, manualCtx, handoverNote, handoverFinalized, inspector, diagAlerts, carrierContacts, modeChoice, shipSpeed, shipContacts, contactKey, onOpenPlan, askedAt]);   // 2.41: 선박 연락처 · 3.2-01: onOpenPlan · 3.68: askedAt(접수 표)
  //  3.42: 모델이 «미르 말»로 바꾼 문장을 같은 재료로 규칙에 다시 돌린다(위 _localAnswerRaw 와 같은 ctx — 두 벌이 되면 안 된다).
  const _rulesFor = (cq) => answerOneRaw(cq, {
    moveRecorder: true, app: 'tally', smallTalkLast: true, workOnly: true,   /* 4.89: 검색줄은 작업용 — 잡담·생활회화는 «미르야» 안내 한 줄 */ execDevice: false, modeChoice: modeChoice === null ? 'both' : modeChoice,
    voyageKey, voyage, info: (manualCtx && manualCtx.info) || voyage?.info || null, mode: workFilter,
    containers: allContainersData || allContainers, photos: voyage?.photos || null,   // 4.48-03: 미르 대수는 자료대로(부모가 넘긴 유닛 기준 목록)
    shiftMap: shiftingMapForDisplay(voyageKey, voyage),
    bayPairs: (manualCtx && manualCtx.bayPairs) || getBayPairs(allContainers, voyage?.info?.imo || '', voyage?.info?.vsl || ''),
    rfSkip, esealBrief, portMisData, pilotForecast, weatherText, shipSpeed, carrierContacts, shipContacts: readView(shipContacts, contactKey), diagAlerts,
    inspector, isChief: _isChiefName(inspector), handover: { note: handoverNote, finalized: handoverFinalized }, lastTopic: lastTopicRef.current,
    manualCtx, selectedGroup: manualCtx?.selectedGroup, selectedTier: manualCtx?.selectedTier, shipLib: manualCtx?.shipLib || null,
    voyageDoneAts: (manualCtx && manualCtx.voyageDoneAts) || voyageDoneAts(voyage),
    computeTallyData, matchPortMis, lookPortMis,
  });
  const _mirAnswer = useMemo(() => {   // 2.33: 말투 출구 한 겹 · 2.34: 기본 지식 결합 · 2.47: 미르의 눈
    const raw = mirTone(_localAnswerRaw);
    //  ★ 2.47 — **한 대를 묻는 말은 새 겹이 먼저 본다.** 못 보면 null 이라 옛 미르가 그대로 답한다.
    //    검수사 확정 «원본은 놔두고 사본을 이용하는것이 젤 좋다» — nlSearch·mirKnowledge 는 한 줄도 안 건드렸다.
    //    ⚠ 터져도 앱은 안 멈춘다. 다만 조용히 넘기지 않고 콘솔에 남긴다(3금지 ③).
    let eyes = null;
    try {
      //  🔴 2.48-01 — 여기는 **SingleSearch 안**이다. `manualBayPairs`·`shipLib` 은 부모(SearchPanel) 지역 변수라
      //    이 스코프에 없다. 2.48 이 그것을 그대로 참조해 **앱 전체 크래시**를 냈다(`manualBayPairs is not defined`).
      //    ⚠ 이 함수 머리에 **같은 사고가 이미 적혀 있었다** — «1.98: rfSkip·esealBrief — 부모 prop인데 여기서 참조해
      //      «rfSkip is not defined» 전체 크래시». 같은 자리에서 같은 실수를 반복했다.
      //    ⇒ 부모가 내려주는 `manualCtx` 안에 그 둘이 이미 들어 있다(SearchPanel:372). 그것을 쓴다.
      eyes = mirSee(query, { containers: allContainers, bayPairs: manualCtx?.bayPairs || {},
        info: voyage?.info || null, shipLib: manualCtx?.shipLib || null, mode: workFilter });
    }
    catch (e) { console.warn('[미르의 눈] 실패 — 옛 미르로 넘깁니다:', e); }
    if (eyes) return eyes;
    //  ★ 2.57: 뜻 갈래(asking=def)는 본체(_localAnswerCore)가 이미 지식으로 답했다 — 여기서 또 붙이면 두 번 나온다.
    const know = (parsed && parsed.asking) ? null : mirKnowledge(query);   /* 2.59-01: def 만 거르니 how 가 새서 본체 답과 겹으로 두 번 나왔다(라이브 실측) — asking 갈래(def·how)는 본체가 답하므로 겹은 물러난다 */
    if (know && raw && raw !== know && mirTone(know) !== raw) return know + '\n\n────────\n' + raw;   // 3.41: 한 벌 엔진이 지식으로 답한 것을 또 붙이지 않는다
    return know || raw;
  }, [_localAnswerRaw, query, allContainers, manualCtx, voyage, workFilter, parsed]);
  /*  ★ 2.40 미르 조작 — 밝기·소리. **접수된 질문에서만** 실행한다(타이핑 중에 화면이 바뀌면 안 된다).
      실행은 utils.runDeviceCmd 한 벌이 한다(두 검색 화면이 같은 답을 낸다).
      ⚠ 같은 접수를 두 번 실행하지 않게 키로 막는다 — 재렌더마다 밝기가 계속 올라가면 안 된다. */
  const [devAnswer, setDevAnswer] = useState(null);   // 3.68(3차 감사 1): { key(접수 표|문장), msg } — 대화 기록이 «이 접수의» 조작 문구만 적게(ref/state 어긋남 없이)
  const _devMsg = devAnswer ? devAnswer.msg : null;
  const devRanRef = useRef('');
  //  3.68 [mirThread]: 대화 중 «응» 이 조작 칩(«밝게»)으로 풀리면 되쓴 말(_trace.rq)의 명령을 본다 — 원문 «응» 에는 deviceCmd 가 없다(감사 6)
  const _rqDeviceCmd = (() => { try { const rq = traceRef.current && traceRef.current.rq; return rq ? (parseNaturalQuery(rq).deviceCmd || null) : null; } catch (e) { return null; } })();
  useEffect(() => {
    const cmd = parsed.deviceCmd || _rqDeviceCmd;
    if (!cmd) { return; }
    if (!askedAt && deviceCmdWaitsForSubmit(cmd)) return;   // 4.23 2차: 글자 크기는 전송(엔터·질문·음성) 때만 — 치는 중에 입력칸까지 커지면 거슬린다(밝기·소리는 종전대로 치는 중에도)
    //  ⚠ 2.40-01: 종전엔 `askedAt`(전송 누름)을 요구했다. 그래서 검수사가 「미르야 화면이 너무 밝아」를
    //    **치기만 하고** 전송을 안 누르자 아무 일도 안 일어났다 — 다른 조회는 치기만 해도 답이 나오는데.
    //    ⇒ 디바운스된 질의로 곧장 실행한다. 같은 문장을 두 번 실행하지 않게 **질의+명령**을 키로 잠근다.
    //  3.68(재감사 B): 키에 접수 표(askedAt)를 넣는다 — 대화 중 «응»·같은 칩을 두 번 누른 것은 같은 문장·같은 명령이라도 **다른 접수**라 다시 실행한다
    const key = `${askedAt || 0}|${String(query || '').trim()}|${JSON.stringify(cmd)}`;
    if (devRanRef.current === key) return;
    devRanRef.current = key;
    let msg = null;
    try { msg = runDeviceCmd(cmd); }
    catch (e) { console.warn('[미르 조작] 실패', e); msg = '그건 지금 바꾸지 못했어요.'; }
    if (msg) { setDevAnswer({ key: `${askedAt || 0}|${String(query || '').trim()}`, msg }); try { speak(msg, { conversational: true }); } catch { /* 소리 꺼짐 */ } }
  }, [parsed.deviceCmd, _rqDeviceCmd, query, askedAt]);
  //  조작이 아닌 새 질문이 오면 조작 답을 걷는다.
  useEffect(() => { if (!parsed.deviceCmd && !_rqDeviceCmd) setDevAnswer(null); }, [parsed.deviceCmd, _rqDeviceCmd, query]);

  //  ★ 2.68 (검수사 «SWTD 갱배분은 3갱으로 하시면 편할듯 합니다»): «3갱으로 기억해» 를 이 항차에 저장.
  //    저장만 하고 답은 갱 배분 본체가 낸다 — 저장 뒤 계산이 그 수로 나오는지 바로 보인다.
  //  ★ 2.73: «22:00부터 재계산»·«22시 시작» — 말로 알린 작업 시작 시각을 이 항차에 적어 둔다.
  const startSetRef = useRef('');
  useEffect(() => {
    if (!parsed.startSet || !voyageKey) return;
    //  ★ 2.74: 호기별로 대면 호기마다 적는다(가장 이른 것이 항차 시작). 없으면 종전 한 시각.
    const cr = parsed.startSet.cranes || [];
    const ms = cr.length ? Math.min(...cr.map((c) => c.ms)) : parseSpokenTimeMs(parsed.startSet.raw || query || '');
    if (!ms) return;
    const key = `${voyageKey}|${ms}|${cr.map((c) => c.no + ':' + c.ms).join(',')}`;
    if (startSetRef.current === key) return;
    startSetRef.current = key;
    fbSetVoyageWorkStart(voyageKey, ms, inspector || '', cr, { afterBreak: !!parsed.startSet.afterBreak })   // 5.29-04 쉼 끝 말은 앞선 시작을 덮지 않음(null)
      .then((txt) => { if (!txt) return; try { speak(cr.length ? `${String(txt)} 시작으로 다시 계산했어요` : `${String(txt).slice(11)} 시작으로 다시 계산했어요`, { conversational: true }); } catch { /* 소리 꺼짐 */ } })
      .catch((e) => console.warn('[2.74] 시작 시각 저장 실패', e));
  }, [parsed.startSet, voyageKey, inspector, query]);

  //  ★ 5.13 «미르야 2호기 양하 완료» — 작업보고 전달. MirFab 과 같은 계획(planMirWorkReport)·같은 쓰기(fbApplyMirWorkWrites). 미르를 불렀을 때만. 결과(되읽기·되묻기)가 답 자리에 선다.
  //    5.68: 호기 이동(4.76 철수·이동·복귀·장비교체)·배 전체 멈춤(4.34-02)도 이 길로 적는다(mirReportOf) — 시각·검수원을 같은 규칙으로 읽고, 되읽고, 실패하면 말한다.
  const [wrAnswer, setWrAnswer] = useState(null);
  const _mirRep = useMemo(() => mirReportOf(parsed), [parsed]);
  const wrKeyRef = useRef('');
  const wrSameRef = useRef({ raw: '', at: 0, msg: '', typed: false });
  const wrUndoRef = useRef(null);
  useEffect(() => {
    const wr = _mirRep;
    if (!wr || !parsed.mirCalled || !voyageKey) return;
    const qk = `${askedAt || 0}|${String(query || '').trim()}`;
    if (wrKeyRef.current === qk) return;
    wrKeyRef.current = qk;
    mirReportTurn(async () => {
      let msg = '';
      try {
        if (wr.kind === 'cancel') {
          const u = wrUndoRef.current;
          if (!u || Date.now() - u.at > 30 * 60000) msg = '↩ 되돌릴 미르 작업보고가 없어요(이 기기에서 30분 안에 적은 것만 되돌려요) 🐱';
          else { const r = await fbUndoMirWorkWrites(u, inspector || ''); wrUndoRef.current = null; wrSameRef.current = { raw: '', at: 0 }; msg = mirUndoText(r); }
        } else {
          //  MirFab 과 같은 규칙 — 같은 말 1분 안 되풀이는 다시 적지 않는다(다시 물어도 · 감사 하1)
          const raw = `${voyageKey}|${wr.raw}`, now = Date.now();
          if (wrSameRef.current.raw === raw && now - wrSameRef.current.at < 60000 && wrSameRef.current.typed && askedAt) { msg = wrSameRef.current.msg; wrSameRef.current.typed = false; }   // 5.68: 치는 동안 이미 적은 말을 전송한 것 — 되읽기를 그대로 다시 보인다
          else if (wrSameRef.current.raw === raw && now - wrSameRef.current.at < 60000) msg = '같은 보고를 방금 적었어요 🐱 다시 적지 않았어요. 틀렸으면 «보고 취소» 라고 하세요.';
          else {
            wrSameRef.current = { raw, at: now, msg: '', typed: !askedAt };
            const cx = await fbPeekMirWorkCtx(voyageKey, wr);
            const vNow = cx.reports ? { ...voyage, reports: cx.reports } : voyage;
            const plan = planMirWorkReport(wr, { voyageKey, voyage, activeWork: cx.activeWork, inspectors: cx.inspectors, relayBy: inspector || '', nowMs: Date.now(), reports: cx.reports, paused: wr.kind === 'stop' && vNow ? workPauseOf(vNow, Date.now()) : null });
            if (!plan.writes) { msg = plan.ask || ''; wrSameRef.current = { raw: '', at: 0 }; }
            else { wrUndoRef.current = null; wrUndoRef.current = await fbApplyMirWorkWrites(voyageKey, plan.writes, cx.activeWork, (voyage && voyage.info && voyage.info.hatchDone) || {}); msg = mirDoneText(plan, wrUndoRef.current); wrSameRef.current.msg = msg; }
          }
        }
      } catch (e) { console.warn('[5.13] 미르 작업보고 실패', wr, e); wrSameRef.current = { raw: '', at: 0 }; msg = mirFailText(e); }
      setWrAnswer({ key: qk, msg });
      if (msg) try { speak(msg.replace(/^[📝⚠↩🕓]\s*/u, '').split(' — ')[0], { conversational: true }); } catch { /* 소리 꺼짐 */ }
    });
  }, [_mirRep, parsed.mirCalled, voyageKey, inspector, askedAt, query]);
  useEffect(() => { if (!_mirRep) setWrAnswer(null); }, [_mirRep, query]);

  const gangSetRef = useRef('');
  useEffect(() => {
    const g = parsed.gangSet;
    if (!g || !voyageKey) return;
    const key = `${voyageKey}|${g.n}|${g.dayOff == null ? '' : g.dayOff}|${g.shift || ''}`;   // 4.12-02: «어제 야간 2갱» 뒤 «오늘 야간 2갱» 이 같은 키로 막히지 않게 날짜·조를 키에 넣는다
    if (gangSetRef.current === key) return;
    gangSetRef.current = key;
    fbSetVoyageGangs(voyageKey, g.n, inspector || '', gangKeyFromWords(g.dayOff, g.shift))
      .then(() => { try { speak(`이 항차 ${g.n}갱으로 기억했어요`, { conversational: true }); } catch { /* 소리 꺼짐 */ } })
      .catch((e) => console.warn('[2.68] 갱 수 저장 실패', e));
  }, [parsed.gangSet, voyageKey, inspector]);
  //  ★ 3.8 (검수사 2026-09-05): «주간 1호기 김판석 2호기 송제욱» — 호기–검수원을 이 항차의 그 조에 적는다.
  //    확인 글은 본체(crewSetText)가 내고, 여기서는 저장 뒤 음성으로 «기억했어요» 를 붙인다. 실패는 말과 콘솔로 드러낸다.
  const crewSetRef = useRef('');
  const [crewErr, setCrewErr] = useState('');   // 5.68: 교대 저장 실패를 화면에도(종전엔 소리만 — 떠 있는 미르와 같게)
  useEffect(() => { setCrewErr(''); }, [query]);
  useEffect(() => {
    const cs = resolveCrewSides(parsed.crewSet, voyage, voyageKey);   // 3.21: «선미 김판석» → 이 배 실적으로 호기 번호를 가린다
    if (cs && cs.timed && voyageKey) {   // 5.22: «12:30 박진우 1호기 이형출과 교대» — 시각이 붙은 교대(crewTimed 판정 · crewPoolLog)
      const tk = `timed|${voyageKey}|${cs.timed.swaps.map((x) => `${x.hh}${x.mm}${x.no}${x.name}`).join(',')}`;
      if (crewSetRef.current === tk) return; crewSetRef.current = tk;
      fbSaveTimedCrew(voyageKey, cs.timed)
        .catch((e) => { console.warn('[5.22] 교대 기록 실패', e); crewSetRef.current = ''; setCrewErr('⚠ 교대 기록이 안 됐어요 — 다시 말해 주세요.'); try { speak('교대 기록이 안 됐어요 — 다시 말씀해 주세요'); } catch (e2) { /* 소리 꺼짐 */ } });
      return;
    }
    if (cs && cs.pool && voyageKey) {   // 5.16: «OBWH 공동 이름 이름 이름» — 호기 공동 담당 등록·해제
      const pk = `pool|${voyageKey}|${cs.pool.clear ? 'clear' : cs.pool.names.join(',')}`;
      if (crewSetRef.current === pk) return; crewSetRef.current = pk;
      fbSetCrewPool(voyageKey, cs.pool)
        .then((r) => { if (r == null) return; try { speak(cs.pool.clear ? '호기 공동 담당을 풀었어요' : `${''} 호기 공동 담당 ${r} 기억했어요`, { conversational: true }); } catch (e) { /* 소리 꺼짐 */ } })
        .catch((e) => { console.warn('[5.16] 공동 담당 저장 실패', e); crewSetRef.current = ''; try { speak('공동 담당 저장이 안 됐어요 — 다시 말해 주세요'); } catch (e2) { /* 소리 꺼짐 */ } });
      return;
    }
    if (!cs || !voyageKey || !Array.isArray(cs.crew) || !cs.crew.length) return;
    const sk = crewShiftKey(cs.shift, Date.now(), cs.dayOff || 0);
    const key = `${voyageKey}|${sk.key}|${cs.crew.map((c) => c.no + ':' + c.name).join(',')}`;
    if (crewSetRef.current === key) return;
    crewSetRef.current = key;
    fbSetVoyageCraneCrew(voyageKey, sk.key, cs.crew)
      .then((txt) => { try { speak(`${sk.key}조 ${koJosa(String(txt), '으로')} 기억했어요`, { conversational: true }); } catch { /* 소리 꺼짐 */ } })
      .catch((e) => { console.warn('[3.8] 호기 검수원 저장 실패', e); crewSetRef.current = ''; try { speak('호기 검수원 저장이 안 됐어요 — 다시 말해 주세요'); } catch { /* 소리 꺼짐 */ } });
  }, [parsed.crewSet, voyageKey]);
  //  조작 답이 있으면 그것이 먼저다 — 방금 누른 결과를 보여 줘야 한다.
  //  3.42: 모델이 받은 답(번역→규칙 / 자료 답)이 있으면 약한 규칙 답 대신 그것이다. 말투는 규칙 답과 같은 한 겹.
  const _modelAnswer = (modelState.q === query.trim() && modelState.text) ? mirTone(modelState.text) : null;
  const _wrMsg = (wrAnswer && wrAnswer.msg && _mirRep) ? (parsed.workRep ? wrAnswer.msg : `${_mirAnswer && !/에는 안 적었어요/.test(_mirAnswer) ? `${_mirAnswer}\n` : ''}${wrAnswer.msg}`) : null;   // 5.13: 미르 작업보고 결과가 답이다 · 5.68: 호기 이동·멈춤은 엔진 답 밑에 붙인다(떠 있는 미르와 같게)
  const _ans0 = _devMsg || _wrMsg || _modelAnswer || _mirAnswer;
  const localAnswer = crewErr && parsed.crewSet ? `${_ans0 ? `${_ans0}\n` : ''}${crewErr}` : _ans0;
  //  3.42: 렌더 시점에 «이 문장은 모델로 간다»를 미리 안다 — effect 가 pending 을 세우기 전 첫 커밋에 발화·신고가 먼저 나가던 것(감사 jsdom 실측)
  const _willAskModel = !!(askedAt && query.trim().length >= 4 && !/^[0-9\s]+$/.test(query.trim()) && !(parsed.deviceCmd || parsed.crewSet || parsed.startSet || parsed.gangSet || parsed.workRep || parsed.moveSet) && isWeakAnswer(query.trim(), _localAnswerRaw, traceRef.current));
  const _modelWait = _willAskModel && !(modelState.q === query.trim() && !modelState.pending);

  /* ★ 2.85 (검수사 지시 2026-08-29) — *«미르야 베이플랜/카고플랜 보여줘»*
       검수사 — *«검수앱은 간단 할것입니다. 양하자리에 있으면 양하 베이플랜 카고플랜을 열게 하면 되고
       선적자리에서 말하면 선적꺼 올리면 되니까여»* — 지금 보고 있는 탭 것을 열면 되니 양/선을 말로 가릴 필요가 없다.
     ⚠ **여기서 화면을 직접 열지 않는다.** 이 자리는 `SingleSearch` 안이라 탭·인쇄 상태가 없다
       (그 스코프를 착각해 전체 크래시가 두 번 났다 — `rfSkip` · `manualBayPairs`).
       부모가 내려준 `onOpenPlan` 만 부른다.
     ⚠ **접수된 질문에서만** 연다(밝기와 같은 원칙) — 타이핑 중에 화면이 바뀌면 안 된다. */
  const planRanRef = useRef('');
  useEffect(() => {
    const q = (query || '').trim();
    if (!q || !onOpenPlan) return;
    if (planRanRef.current === q) return;          // 같은 질문으로 두 번 열지 않는다
    /* 2.87-02: 판정은 src/planCommand.js 한 벌이다 — 사본을 두면 홈·통합검색과 갈린다. */
    const cmd = parseViewCommand(q);
    if (!cmd) return;
    planRanRef.current = q;
    //  여기서는 «보고 있던 쪽»이 기본이다 — 검수사 «양하자리에 있으면 양하…선적자리에서 말하면 선적꺼».
    try { onOpenPlan({ what: cmd.what, bay: cmd.bay, mode: cmd.mode || workFilter }); }
    catch (e) { console.warn('[미르] 플랜 열기 실패:', e); }
  }, [query, onOpenPlan, workFilter]);


  // 1.69-01: 직전 답 주제 캐시 — 브리핑·실 점검을 답했으면 기억해 둔다("N건이 뭐야" 후속용).
  useEffect(() => {
    if (!localAnswer) return;
    if (parsed.sealAuditQuery) lastTopicRef.current = 'seal';
    else if (parsed.briefingQuery) lastTopicRef.current = 'briefing';
  }, [localAnswer, parsed]);

  // V7.92: 날씨 질문 — Open-Meteo(무키) 평택항 좌표. 실패 시 조용히 안내문.
  //   3.41: 문장 만들기는 src/weatherText.js 한 벌(떠 있는 미르와 공용) — 종전 인라인 fetch 를 그리로 옮겼다.
  useEffect(() => {
    if (!parsed.weatherQuery) { setWeatherText(null); return; }
    let alive = true;
    fetchWeatherText().then((t) => { if (alive) setWeatherText(t); });
    return () => { alive = false; };
  }, [parsed.weatherQuery]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setVoiceSupported(false); return; }
    const r = new SR();
    r.lang = 'ko-KR'; r.continuous = false; r.interimResults = true; r.maxAlternatives = 5;
    r.onresult = (e) => {
      const last = e.results[e.results.length - 1];
      const text = last[0].transcript;
      setTranscript(text);
      if (last.isFinal) {
        // V7.56: 후보 전체에서 항만 용어가 든 것을 채택 + 오인식 교정(양아→양하 등).
        //   "양하"를 6번 말해야 인식되던 문제 — STT가 일반어로 받아 적는 것을 사전으로 보정.
        const alts = []; for (let i = 0; i < last.length; i++) alts.push(last[i].transcript);
        const t = spokenDigitsInText(pickSpeechAlternative(alts).trim());   // 5.28: 말 속 한글 숫자 낱말을 숫자로
        setTranscript(t);
        if (summonMirIfCalled(t, parseNaturalQuery(t), 'search-mic')) { setTranscript(''); return; }   // 4.89: «미르야 …» — 미르 시트로
        if (t.length >= 2 || mirThreadAlive({ voyageKey, inspector })) { voiceQueryRef.current = t; setReasked(t === lastAskRef.current); lastSpokenRef.current = null; setAskedAt(Date.now()); setDraft(t); setQuery(t); logQuerySettled('nls', t, { voyageKey }); }   // 1.22: 음성은 종전대로 즉답   // TallyOne 1.3: 음성 조회 기록   // 1.69-05: 같은 질문 다시 말해도 답한다
        else {
          const digits = parseSpokenDigits(text);
          if (digits && digits.length >= 2) { setReasked(digits === lastAskRef.current); lastSpokenRef.current = null; setAskedAt(Date.now()); setDraft(digits); setQuery(digits); logQuerySettled('lookup', digits, { voyageKey }); }
          else speak('인식 실패');
        }
      }
    };
    r.onend = () => setIsListening(false);
    r.onerror = (e) => { setIsListening(false); if (e.error === 'not-allowed') speak('마이크 권한 필요'); };
    recognitionRef.current = r;
    return () => { try { r.abort(); } catch(_) { /* 음성 인식 중단 실패는 무해 */ } };
  }, []);

  /* ★ 3.42 (판 B) — **약한 답일 때만 모델.** 종전 V7.80 «음성 질문 자동 복원»(fixQuestionWithAI, 음성만·개인 키·문장 교정만)을
       mirModel.askMirModel 한 함수로 바꿨다 — 타이핑도 받고, 공용 키(검수사 부담)로, ①미르 말로 번역해 규칙을 다시 돌리고 ②없으면 자료를 실어 답한다.
       «약한 답» = 규칙 null · 잡아채는 길(사용법 매뉴얼·현재 시각·베이사전 타령·진행 잡답…, traceRef) · 모르는 낱말이 남음. 강한 규칙 답에는 모델이 끼지 않는다.
       ⚠ 접수된 질문(askedAt — 엔터·전송·음성)만. 타이핑 중엔 부르지 않는다(모델 호출 한 번 = 값). 같은 문장은 mirModel 이 한 번만 부른다. */
  useEffect(() => {
    const q = query.trim();
    const _dq = (traceRef.current && traceRef.current.rq && mirIsDeferred(traceRef.current.rq, Date.now(), inspector || '')) ? traceRef.current.rq : (mirIsDeferred(q, Date.now(), inspector || '') ? q : '');   // 4.38: 미뤄 둔 질문(단추·«응») 은 짧아도 모델로(감사 M1·M2)
    if (!q || (q.length < 4 && !_dq) || !askedAt) { setModelState((m) => (m.q === q ? m : { q, pending: false, text: null, via: null })); return undefined; }
    if (/^[0-9\s]+$/.test(q)) return undefined;                 // 숫자(끝4자리)는 화면 카드가 답한다
    if (parsed.deviceCmd || parsed.crewSet || parsed.startSet || parsed.gangSet || parsed.workRep || parsed.moveSet) return undefined;   // 조작·적는 말은 규칙이 다 한다 · 5.29-04 라이브: 작업보고·호기 이동 말도 모델 번역에 안 보낸다(«중단» 을 «시작» 으로 번역)
    if (!isWeakAnswer(q, _localAnswerRaw, traceRef.current)) { setModelState((m) => (m.q === q && !m.pending ? m : { q, pending: false, text: null, via: null })); return undefined; }
    let alive = true;
    setModelState({ q, pending: true, text: null, via: null });
    const ctx = { app: 'tally', voyageKey, voyage, info: (manualCtx && manualCtx.info) || voyage?.info || null, mode: workFilter, containers: allContainersData || allContainers, inspector, work: mirWorkCtx(), workOnly: !(parsed && parsed.mirCalled) };   /* 4.89 감사 막음 2: 부름말 없는 검색줄은 모델 길도 작업용 */   // 4.48-03: 모델 재료도 자료대로   // 4.38: work — 작업 중 사담 미루기
    askMirModel(_dq || q, ctx, (cq) => _rulesFor(cq), { who: inspector || '', weakText: _localAnswerRaw, weakVia: traceRef.current && traceRef.current.via })
      .then((m) => { if (!alive) return; setModelState({ q, pending: false, text: (m && m.text) ? m.text : null, via: (m && m.via) || null }); if (m && m.text) logQuerySettled('nls', q, { voyageKey, via: m.via }); })
      .catch((e) => { console.warn('[미르 모델] 실패:', e && e.message); if (alive) setModelState({ q, pending: false, text: null, via: null }); });
    return () => { alive = false; };
  }, [query, askedAt]);   // eslint-disable-line react-hooks/exhaustive-deps — 접수된 문장 하나에 한 번

  // V8.60: 음성으로 식사 질문("점심 뭐 먹을까") → 맛집 돌림판 자동 오픈. 타이핑은 답변 카드의 버튼으로.
  useEffect(() => {
    if (!parsed.foodQuery) return;
    if (voiceQueryRef.current !== query.trim()) return;   // 음성으로 들어온 질문만 자동 이동
    const t = setTimeout(() => { window.location.hash = `#/food?spin=${parsed.foodQuery}`; }, 1500);
    return () => clearTimeout(t);
  }, [parsed.foodQuery, query]);

  // 자동 음성 안내
  useEffect(() => {
    if (!autoSpeak) return;
    if (!query || (query.length < 2 && !localAnswer)) return;   // 3.68: 대화 중 «응» 의 답은 읽는다(감사 6)
    if (aiLoading || aiAnswer) return; // AI 답변 중엔 안내 X
    if (chatMessages.length > 0) return;  // M5.80: 대화 중에도 안내 X (AI 답변에 자동 발음됨)
    //  2.65: 브리핑만 askedAt 을 섞는다 — 같은 «브리핑» 을 다시 말하면 처음부터 다시 읽어 준다(다시 듣기).
    if (_modelWait) return;   // 3.42: 모델로 갈 문장은 결과가 올 때까지 읽지 않는다(약한 답을 먼저 읽고 또 읽던 것 — 감사 실측)
    const sig = `${query}-${results.length}-${parsed.isStat}-${results[0]?.cn || 'none'}-${localAnswer ? '1' : '0'}${parsed.briefingQuery ? `-${askedAt}` : ''}-${modelState.q === query.trim() ? (modelState.via || 'r') : 'r'}`;
    if (lastSpokenRef.current === sig) return;
    lastSpokenRef.current = sig;

    // V7.80: 음성 답변 간결화 — 핵심 한 문장만 (상세는 화면). 0대면 "~없습니다" (사용자 확정 형식).
    if (localAnswer) {
      //  ★ 2.65 (검수사 확정 «브리핑은 한번은 정확히 들어야 합니다. 보는것만으로는 지나칠수 있습니다»):
      //    브리핑은 첫 줄만이 아니라 **끝까지** 읽는다. 머리에 안 실린 주의사항(탱크·OOG 등)은
      //    종전엔 소리로는 존재조차 없었다(실측 PCSZ 2625E).
      if (parsed.briefingQuery) {
        try { speakLong(briefingVoiceLines(localAnswer)); } catch (e) { /* 낭독 실패 무시 */ }
        return;
      }
      // 1.92-02 (검수사: «미르야 하면 답변이 이상하게 들립니다») — 인사는 짧게, 이모지는 전부 벗겨 읽는다.
      const first = parsed.mirHello ? '네, 말씀하세요'
        : (localAnswer.split('\n').find(l => l.trim()) || '').replace(/\p{Extended_Pictographic}/gu, '').replace(/[•·⏱«»]/g, ' ').replace(/\s+/g, ' ').trim();
      const zm = first.match(/^(.+?):\s*0대/);
      if (zm) speak(`${zm[1].trim()} 없어요`);   // 2.33: 미르 말투
      else if (first) speak(first.replace(/:\s*/, ' '), parsed.yardQuery ? YARD_SPEAK : (parsed.etaQuery || parsed.handoverQuery || parsed.customsReportQuery) ? { conversational: true } : {});   // 3.69-01: 야드 답은 천천히  // V7.99-15/V8.00: 대화형 답변은 부드럽게
      return;
    }

    if (parsed.isStat) {
      const n = results.length;
      speak(n === 0 ? `${describeQuery(parsed)} 없어요` : `${describeQuery(parsed)} ${n}대`);   // 2.33
      return;
    }
    if (results.length === 0 && hasAnyCondition(parsed)) {
      speak(`${describeQuery(parsed)} 없어요${workFilter !== 'loading' && keyUnknownOf(voyage, query, parsed.digits) ? `. ${KEY_UNKNOWN_SAY}` : ''}`);   // 2.33 · 5.64: 자료에 없는 번호면 키자리 안내까지 한 번에
    } else if (results.length === 1) {
      announceContainer(results[0], results[0]._mode === 'discharge' && !results[0]._comp ? keyBelowSayOnce(keyInfo, voyageKey, [results[0]]) : '');
    } else if (results.length <= 5) {
      speak(`${results.length}개 일치`);
    } else {
      speak(`${results.length}개 일치, 더 자세히`);
    }
  }, [results, query, parsed, autoSpeak, aiLoading, aiAnswer, localAnswer, askedAt, modelState, _modelWait]);   // 1.69-05: 재제출 시 재발화 · 3.42: 모델 결과

  /* ★ 3.68 [mirThread] — 접수된 말 하나에 **한 번** 기록(답이 정해진 뒤 — 모델로 갈 문장은 결과가 온 뒤). 돌려받은 한 마디 {line, chips, confirm} 를
       답 밑에 그리고(칩은 누르면 followUp 으로 그 말을 그대로 접수) 답 첫 줄 뒤에 이어 읽는다(append — 끊지 않는다). 풀기는 위 _localAnswerRaw 가
       answerOneRaw 머리에서 이미 했다(순수) — 여기서 기억을 바꾸면 «응» 이 다음 그림에서 다른 답이 되므로 접수 표(askedAt)로 한 번만. */
  const [mirFollow, setMirFollow] = useState(null);
  const followKeyRef = useRef('');
  useEffect(() => {
    const q = query.trim();
    if (!q || !askedAt) { if (mirFollow) setMirFollow(null); return; }
    if (_modelWait) return;
    if ((parsed.deviceCmd || _rqDeviceCmd) && !(devAnswer && devAnswer.key === `${askedAt || 0}|${q}`)) return;   // 이 접수의 조작 답이 놓일 때까지(직전 명령 문구를 적지 않는다)   // 조작 답은 실행 effect 가 다음 커밋에 놓는다 — 그때 한 번(키를 아직 잠그지 않는다, 감사 6)
    const key = `${askedAt}|${q}`;
    if (followKeyRef.current === key) return;
    followKeyRef.current = key;
    const _m = (modelState.q === q && modelState.text) ? modelState : null;
    const text = _devMsg || (_m ? _m.text : _localAnswerRaw);
    const via = _devMsg ? '' : (_m ? (_m.via || 'model') : ((traceRef.current && traceRef.current.via) || ''));
    let fo = null;
    try { fo = mirThreadCommit(q, text, via, { voyageKey, voyage, inspector, _utterAt: askedAt, work: mirWorkCtx() }); } catch (e) { console.warn('[미르 대화] 기록 실패:', e); fo = null; }   // 4.38: voyage·work — 쉬는 틈의 미룬 질문 단추
    if (fo && fo.kind === 'act' && fo.act) mirGotoRequest(fo.act);   // 4.40: 미르 [이동] — 자동 가이드를 그 베이로(mirGoto 한 벌)
    const show = (fo && (fo.line || fo.confirm || (fo.chips && fo.chips.length))) ? fo : null;
    setMirFollow(show);
    if (show && autoSpeak && !parsed.briefingQuery && chatMessages.length === 0) {
      const more = show.confirm || show.line;
      if (more) { try { speak(String(more).replace(/\p{Extended_Pictographic}/gu, '').replace(/[«»]/g, ' ').trim(), { conversational: true, append: true }); } catch (e) { /* 소리 꺼짐 */ } }
    }
  }, [askedAt, query, _modelWait, modelState, _localAnswerRaw, devAnswer, _rqDeviceCmd]);   // eslint-disable-line react-hooks/exhaustive-deps — 접수 하나에 한 번

  const startListening = () => {
    if (!recognitionRef.current) return;
    setTranscript(''); setIsListening(true); stopSpeak();
    setAiAnswer(null);
    try { recognitionRef.current.start(); } catch (e) { setIsListening(false); }
  };
  const stopListening = () => {
    try { recognitionRef.current?.stop(); } catch (e) { console.warn('[V9.57] 음성인식 stop 실패(무해)', e); }  // V9.57(I15): 빈 catch 로그
    setIsListening(false);
  };

  // M5.80: AI 자유 질문 — 멀티턴 + RAG
  //   첫 질문: chatMessages 비어있음 → 새 대화 시작
  //   후속 질문 (followupQuery): chatMessages에 누적된 history 전달
  const handleAskAI = async (questionOverride = null) => {
    const q = questionOverride || query;
    if (!q) return;
    setAiLoading(true);
    setAiAnswer(null);
    stopSpeak();

    // 멀티턴 히스토리 구성 (chatMessages → askGemini용 history)
    const history = chatMessages.map(m => ({ role: m.role, content: m.content }));

    try {
      const res = await askGemini(q, voyage, allContainers, {
        history,
        parsedQuery: questionOverride ? parseNaturalQuery(q) : parsed,
        // shipLib 옵션은 SearchPanel props로 받으면 여기 추가
      });
      if (res.ok) {
        setAiAnswer(res.answer);
        setRagInfo(res.ragInfo);
        // 대화 히스토리에 추가
        setChatMessages(prev => [
          ...prev,
          { role: 'user', content: q },
          { role: 'model', content: res.answer, ragInfo: res.ragInfo },
        ]);
        if (autoSpeak) speak(mirTone(res.answer));   // 2.33: AI 답도 같은 말투
      } else {
        // V9.14: 실패 시 aiAnswer를 세우지 않는다 — aiAnswer는 렌더되지 않는 게이트 변수라
        //   '오류:' 문자열을 넣으면 오류도 안 보이고 기존 검색 결과까지 사라졌다(지침서 V9.11 기록).
        alert(`AI 호출 실패: ${res.error}\n검색 결과는 그대로 유지됩니다.`);
      }
    } catch (e) {
      alert(`AI 호출 실패: ${e.message}\n검색 결과는 그대로 유지됩니다.`);
    } finally {
      setAiLoading(false);
      setFollowupQuery('');
    }
  };

  // M5.80: 새 대화 시작 (대화 히스토리 초기화)
  const handleNewChat = () => {
    setChatMessages([]);
    setAiAnswer(null);
    setRagInfo(null);
    setFollowupQuery('');
    stopSpeak();
  };

  // M5.80: 후속 질문 보내기
  const handleSendFollowup = () => {
    const q = followupQuery.trim();
    if (!q) return;
    handleAskAI(q);
  };

  const showAIButton = query.length >= 4 && !parsed.isStat;

  

  return {
    onOpenPlan, voyage, voyageKey, inspector, allContainers, onOpenContainer, allContainersData, workFilter, manualCtx, query, setQuery, draft, setDraft,
    modeChoice, setModeChoice, askStack, followUp, backAnswer, isSentence, submitDraft, askedAt, setAskedAt, reasked, setReasked, showOthers,
    setShowOthers, transcript, isListening, voiceSupported, autoSpeak, setAutoSpeak, handoverNote, setHandoverNote, handoverFinalized,
    setHandoverFinalized, handoverSharing, setHandoverSharing, aiAnswer, aiLoading, helpOpen, setHelpOpen, wrongOpen, setWrongOpen, wrongPayload,
    setWrongPayload, chatMessages, followupQuery, setFollowupQuery, ragInfo, lastSpokenRef, parsed, inManualTier, results, localAnswer, _modelWait,
    mirFollow, startListening, stopListening, handleAskAI, handleNewChat, handleSendFollowup, showAIButton,
  };
}
