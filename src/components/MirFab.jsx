// 떠 있는 미르 — 검수앱 어느 화면에서든 오른쪽 아래 얼굴을 누르면 시트가 올라와 모든 질문을 받는다(콘앱 bindMirFab 과 같은 꼴).
/* ★ TallyOne 3.41 (검수사 2026-09-10 «미르를 앱 어디에든 항상 띄워서 모든 질문을 받을수 있게 해주세요»)
   - 답은 `mirAnswer.answerOne` 한 벌 — 작업창·양하선적 탭·홈·콘앱과 같은 함수다.
   - 재료: 항차 화면이 열려 있으면 그 화면이 `publishMirCtx` 로 놓아 둔 것(컨·완료·시프팅·트윈 짝…)을 읽고,
     아니면 질문 속 배 이름으로 항차를 고른다(홈 통합검색 pickShipCtx 와 같은 규칙). 배가 없으면 전 항차 재료로 답한다.
   - 플랜 명령(«KBTR 카고플랜 보여줘»)은 App 의 mirPlan 덮개를 연다(홈과 같은 길).
   - 못 답하거나 약하게 답하면(3.42 판 B) mirModel.askMir 가 모델을 부른다 — ①미르 말로 번역해 규칙 재실행 ②자료 실어 문장 답(AI 표시).
     그래도 없으면 «못 배웠어요» + 받은함 자동 신고(mir_unanswered, 홈과 같은 규칙).
   - 자리: 오른쪽 아래, TOP 버튼(ScrollTopButton bottom-5 right-4) 바로 위. 콘앱 미르 얼굴·마이크·목소리와 같은 벌.
   ★ 3.41-01 (검수사 라이브 신고 2026-09-10) — ①«질문은 하고나면 그 질문이 계속 남아 있음» → 묻고 나면 칸을 비우고
     물은 말은 답 위에 작게 남긴다. ②«답변이 화면을 연 후에 한참 있다가 말을 함» → 말하기 전에 쌓인 발화를 전부 끊고(stopSpeak),
     플랜 명령은 말부터 하고 화면을 열며 시트를 내린다(플랜 위에 시트가 남지 않는다). ③«작업중인 선박 언제 끝나 하면 선박명을
     쳐달라고 함» → 이름 대신 «작업중인 배» 라고 부르면 지금 일하는 배(utils.isWorkingNow 한 벌)로 답하고, 여럿이면 «어느 배?» 하고 되묻는다.
   ★ 3.56 (검수사 2026-09-22 «미르에게 에니메이션을 추가») — 얼굴이 기분을 보인다. 판정은 `mir.js` [mirMood] 절 한 벌(콘앱과 같은 규칙)이고
     여기는 ①20초마다·재료가 바뀔 때 다시 재고 ②질문(noteMirAsk)·열람(noteMirOpen)·못 답함(missed)·완료 대수 증가(workDone)·
     작업 선박 선택(workPick)을 그 벌에 알리고 ③얼굴 버튼에 `mir-mood-<key>` 클래스와 작은 표시를 얹을 뿐이다. 그림은 검수사 그림 그대로다. */
import React, { useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo } from 'react';
import { isScreenOn } from '../screenPick.js';
import { X } from 'lucide-react';   // 5.23-04: 닫기 단추 그림
import { currentMirMood, subscribeMirMood, noteMirAsk, noteMirOpen, mirMoodEvent, MIR_MOODS, YARD_SPEAK } from '../mir.js';   // 3.56: 기분 한 벌([mirMood] 절)
import MirFace from './MirFace.jsx';   // 4.07: 실사 미르 얼굴(기분별 사진 한 칸 + 몸짓)
import { mirHeroSrc, mirPhotoKey, ensureMirPhotoCss } from './mirPhotoArt.js';   // 4.07: 시트 위에 서 있는 전신 미르
import { shipMovePlanOf, spokenTimeMs, shipMoveWritable } from '../craneShipMove.js';   // 5.14 호기가 다른 배로 옮김 — 엔진 답과 같은 판정
import { planMirWorkReport, mirReportOf, mirReportTurn, mirDoneText, mirFailText, mirUndoText } from '../workReportPlan.js';   // 5.13: 미르 작업보고 전달 계획 한 벌
import { answerOneRaw, workPauseOf, mirDoneUpWhy } from '../mir.js';   // 4.42-02: mirDoneUpWhy — 기쁨 이유에 배 이름
import { askMir } from '../mir.js';   // 3.42 판 B: 규칙 → (약하면) 모델 번역·자료 답 한 함수
import { mirTone } from '../mir.js';
import { RZOR_LEARN_RE } from '../mir.js';   // 4.44: «RZOR 학습 현황» — 물었을 때만 rzor_learn/summary 1회
import { mirThreadCommit, mirThreadAlive, mirThreadResolve } from '../mir.js';   // 3.68 [mirThread]: 답 뒤 한 마디 더 · «응/아니/됐어» 는 직전 답에 이어서
import { parseNaturalQuery } from '../nlSearch.js';
import { parseViewCommand } from '../planCommand.js';
import { flattenVoyages, readMirCtx, subscribeMirCtx, pickShipCtx, workingShipCtx, WORKING_SHIP_RE, shipPickChips } from '../mir.js';
import { isBayTidyAsk } from '../nlSearch.js';   // 4.81-01: «N번 베이 정리해줘» 도 일하는 배 규칙
import { computeTallyData } from '../tallyReport.js';
import { NO_PORTMIS } from '../portMisCore.js';
import { matchPortMis, lookPortMis } from '../portMisMatch.js';
import { getBayPairs } from '../twin.js';
import { speak, stopSpeak, speakLong, parseSpokenDigits, pickSpeechAlternative, fixSpeechDomain, spokenDigitsInText } from '../voice.js';
import { logQuerySettled } from '../activityLog.js';
import { fbMirCraneShipMove, fbSaveTimedCrew } from '../firebase.js';   // 5.14 · 5.22
import { fbAddClaudeMemo, fbGetSimple, fbListArchive, fbSetVoyageCraneCrew, fbSetCrewPool, fbSetVoyageGangs, fbSetVoyageWorkStart, fbPeekMirWorkCtx, fbApplyMirWorkWrites, fbUndoMirWorkWrites } from '../firebase.js';
import { fetchWeatherText } from '../weatherText.js';   // 3.41: 날씨 문장 한 벌(작업창과 공용)
import { resolveCrewSides, crewShiftKey, gangKeyFromWords, koJosa, parseSpokenTimeMs, crewNamesOf } from '../utils.js';
import { mirWorkCtx } from '../workChoice.js';   // 4.38: 작업 중 사담 미루기 — 내 작업 표지(작업자·작업 선박·호기)
import { mirGotoRequest } from '../guideGoto.js';   // 4.40: 미르 [이동] — 자동 가이드를 그 베이로
import { useCarrierContacts, useShipSpeed, useEdiPattern, readWithin } from '../useCarrierContacts.js';
import { isSpeedQuery } from '../chiefAnswers.js';
import DamageHistoryCard, { damageHistoryQueryOf } from './DamageHistoryCard.jsx';
import MirDockButton from './MirDockButton.jsx';   // 4.89: 화면에는 얼굴 단추가 없다(검색줄 «미르야» 로 부른다) — 이 단추는 혼자 그리는 연막 렌더(soloButton)에서만 제자리에 선다
import { setMirDock, setMirOpener, setMirSummoner } from '../faceDock.js';   // 4.89: 기분·생각 중·열림을 단추에 나눠 준다   // 4.22-04: 데미지 이력 카드·판정 한 벌(통합검색 화면과 공용)

//  ★ 4.07 — 시트 위쪽 가장자리에 두 발로 서 있는 미르(전신 사진). 장식이라 파일을 못 받으면 조용히 안 보일 뿐이다.
//  기분이 바뀌면 자세가 바뀌고(key=src 로 새로 그려 통통 나타남), 여러 자세가 있는 기분은 시트를 열 때마다 하나를 고른다(seed).
function MirHero({ mood, seed }) {
  const src = mirHeroSrc(mood, seed);
  useMemo(() => { ensureMirPhotoCss(); }, []);
  return (
    <div data-mir-hero="1" aria-hidden="true" style={{ position: 'absolute', right: 10, bottom: '100%', marginBottom: -2, lineHeight: 0, pointerEvents: 'none' }}>
      <img key={src} className={`mirp-hero mood-${mirPhotoKey(mood)}`} src={src} alt="" draggable={false} style={{ height: 160 }} onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />
    </div>
  );
}

//  4.89: 답을 다 말한 뒤 이만큼 아무 입력이 없으면 시트가 닫힌다(검수사 «미르를 숨기는것»)
export const MIR_IDLE_CLOSE_MS = 20000;

const CLEAN_RE = /[📋📌⚠↩·❄🔁📊📦📖🐱🐟😺😻🎵📍⏳⏱🗺🚢✅📝🧳🌤📈]/g;
//  5.28 — «🗂 근거»(EDI 시각·파일 이름)·«📣 보고 문장» 줄은 화면용이라 읽지 않는다(감사 2026-11-27).
const _speakable = (x) => String(x || '').split('\n').filter((l) => !/^\s*(?:🗂|📣)/.test(l)).join('\n');

export default function MirFab({ voyages, inspector, isChief = false, portMisData = NO_PORTMIS, pilotForecast = {}, heartbeat = null, onOpenPlan = null, soloButton = true }) {   // 4.89: soloButton=false — 앱에는 단추가 없다(검색줄 «미르야»)
  const [open, setOpen] = useState(false);
  const [mood, setMood] = useState(() => ({ ...MIR_MOODS.basic, why: '' }));   // 3.56: 지금 기분(표시용 사본 — 판정은 mir.js [mirMood])
  const [q, setQ] = useState('');
  const [asked, setAsked] = useState('');   // 3.41-01: 방금 물은 말 — 칸은 비우고 이것을 답 위에 남긴다
  const [out, setOut] = useState('');
  const [follow, setFollow] = useState(null);   // 3.68: 답 뒤 한 마디 {line, chips, confirm} — 칩을 누르면 그 말을 그대로 묻는다
  //  ★ 4.22-04 — 데미지 이력 질문(«SPSU2041959 데미지»·«8월 17일 데미지»·«데미지 기록»)이면 엔진 답 아래에 데미지 이력 카드(보관 포함 · 📷 사진)를 같이 그린다(통합검색 화면과 같은 꼴).
  //    작업 시작 탭의 통합 검색 창을 빼면서 검수원이 잃을 뻔한 것(Fable 판정 — 2.36 «누구는 안다고 하고 누구는 모른다고 하면 안되니까요»). 카드가 그려질 때만 색인을 한 번 읽는다.
  const [dmg, setDmg] = useState({ q: null, n: 0 });   // q = damageHistoryQueryOf 결과 · n = 질문 번호(카드를 질문마다 새로 그려 못 읽은 색인을 다시 읽게)
  const [busy, setBusy] = useState(false);
  const heroSeed = useMemo(() => Math.floor(Math.random() * 1000), [open]);   // 4.07: 시트를 열 때마다 전신 자세를 하나 고른다(열려 있는 동안은 그대로)
  const [listening, setListening] = useState(false);
  const [live, setLive] = useState(() => readMirCtx());
  const lastRef = useRef('');
  const lastActRef = useRef(Date.now());   // 4.89: 마지막 입력 시각 — 20초 무입력이면 시트를 닫는다
  const reportedRef = useRef(new Set());
  const sideRef = useRef('');
  const chiefRef = useRef({});
  const askSeqRef = useRef(0);        // 물음 번호 — 기다리는 사이 새 물음(또는 새 부름)이 들어오면 앞 물음은 화면·말·단추·대화 기억을 건드리지 않는다
  //  말로 적은 일의 결과 줄(📝·↩·🕓 적었어요 / ⚠ 안 됐어요) — 다음 물음을 기다리는 사이 붙은 줄이 그 답에 덮여 소리 없이 사라지지 않게 쥐고 있다가 답 뒤에 잇는다.
  const notesRef = useRef([]);
  const pendingRef = useRef(false);   // 답이 아직 안 나온 물음이 있다
  const showAnswer = useCallback((a) => { pendingRef.current = false; setOut([a, ...notesRef.current].filter(Boolean).join('\n')); }, []);
  const addNote = useCallback((line) => { notesRef.current.push(line); setOut((o) => (o ? o + '\n' : '') + line); }, []);
  const contactsRef = useRef(null);   // 마지막으로 잘 읽은 선박 연락처 — 읽기가 늦을 때만 쓴다
  const carrierContacts = useCarrierContacts(`${open}|${dmg.n}`);
  const shipSpeed = useShipSpeed(`${open}|${dmg.n}`);
  const ediPattern = useEdiPattern(`${open}|${dmg.n}`);
  useEffect(() => subscribeMirCtx(setLive), []);
  const flat = useMemo(() => { try { return flattenVoyages(voyages); } catch (e) { console.warn('[미르] 전 항차 펼치기 실패:', e); return []; } }, [voyages]);

  //  ★ 3.56 — 기분. 20초마다, 그리고 재료(항차·하트비트)나 기억(질문·열람·순간 감정)이 바뀔 때 다시 잰다.
  const remood = useCallback(() => { try { setMood(currentMirMood(voyages, heartbeat)); } catch (e) { console.warn('[미르 기분] 판정 실패:', e); } }, [voyages, heartbeat]);
  useEffect(() => { remood(); const t = setInterval(remood, 20000); const off = subscribeMirMood(remood); return () => { clearInterval(t); off(); }; }, [remood]);
  //  기쁨 — 작업 완료. 완료를 쓰는 화면이 여섯 곳이라 호출부가 아니라 데이터에서 본다. **항차별** 완료 수를 기억해 «이미 보던 항차의 수가 늘었을 때»만 기쁨이다
  //  (감사 지적 — 켤 때 자료가 비어 있다가 도착하는 것, 새 항차가 목록에 붙는 것, 남의 항차 첫 등장은 완료가 아니다). 작업 선박 선택의 기쁨은 App.handleSelectInspector 가 알린다.
  const doneRef = useRef(null);
  useEffect(() => {
    const cur = {};
    for (const [k, v] of Object.entries(voyages || {})) { let n = 0; for (const m of ['discharge', 'loading']) { const c = v && v[m] && v[m].completed; if (c && typeof c === 'object') n += Object.keys(c).length; } cur[k] = n; }
    const prev = doneRef.current;
    if (prev) { const why = mirDoneUpWhy(prev, cur, voyages); if (why) mirMoodEvent('workDone', why); }   // 4.42-02: «DJCF 1대 완료했어요!» — 어느 배인지(검수사 2026-10-21 «그한대가 어느 선박인지 안알려줌»)
    if (prev || Object.keys(cur).length) doneRef.current = cur;   // 자료가 아직 비어 있으면 기준을 잡지 않는다
  }, [voyages]);

  //  수석 노드(feedback·tally_pending·archive)는 물었을 때 1회 — 홈 통합검색과 같은 절제(1.69: 자동 호출 금지).
  const ensureChiefData = useCallback(async (text, shipless) => {
    if (!isChief) return chiefRef.current;
    const want = [];
    if (/오답|미회신|피드백/.test(text) && chiefRef.current.feedback === undefined) want.push(['feedback', () => fbGetSimple('feedback')]);
    if (RZOR_LEARN_RE.test(text) && chiefRef.current.rzorLearn === undefined) want.push(['rzorLearn', () => fbGetSimple('rzor_learn/summary')]);   // 4.44: 작은 요약 노드만(항차 원자료는 안 읽는다)
    if (/마감|텔리/.test(text) && /(안\s*보|미발송|미생성|안\s*만|안\s*나간|빠진|남은|몇\s*건)/.test(text) && chiefRef.current.tallyPending === undefined) want.push(['tallyPending', () => fbGetSimple('tally_pending')]);
    //  감사 지적(중 9) — 보관소(월 통계·어제 실적·완료 배·«보관 몇 항차»)도 홈과 같은 규칙으로 1회 읽는다(1.6 사고 — 자동 호출 금지, 물었을 때만).
    if (/이번\s*달|지난\s*달|저번\s*달|월\s*(?:통계|실적|물량)|선사\s*순위|어제\s*실적|완료\s*(?:항차|된\s*배)|보관|몇\s*항차|최근\s*완료/.test(text) && chiefRef.current.archiveList === undefined) want.push(['archiveList', fbListArchive]);
    //  완료·보관된 배의 «진행» — 홈과 같이 **배를 못 찾았을 때만**(1.69-06) 보관소를 1회 읽는다.
    if (shipless && /진행|얼마나\s*(?:했|됐)|어디까지|다\s*했|몇\s*프로|퍼센트|끝났|몇\s*대\s*(?:했|됐)/.test(text) && !/자료/.test(text) && chiefRef.current.archiveList === undefined) want.push(['archiveList', fbListArchive]);
    //  못 읽은 것은 기억하지 않는다 — 이번 답에만 «못 읽음» 을 싣고, 다음에 물으면 다시 읽는다.
    const failed = {};
    for (const [k, fn] of want) {
      try { chiefRef.current[k] = (await fn()) ?? (k === 'archiveList' ? [] : {}); } catch (e) { console.warn('[미르] 수석 노드 읽기 실패 —', k, e); failed[k] = { __error: true }; }
    }
    return { ...chiefRef.current, ...failed };
  }, [isChief]);

  //  ★ 5.13 — 미르 작업보고 한 건을 읽고·계획하고·쓴다. 돌려주는 말은 되읽기(적었으면)·되묻기(안 적었으면)·실패 안내. 같은 말 1분 안 되풀이는 안 적는다.
  const wrUndoRef = useRef(null);
  const wrKeyRef = useRef({ raw: '', at: 0 });
  //    5.68: 호기 이동(철수·이동·복귀·장비교체)·배 전체 멈춤도 이 길로 적는다(mirReportOf) — 시각·검수원을 같은 규칙으로 읽고, 되읽고, 실패하면 말한다.
  const runMirWorkReport = useCallback((wr, voyageKey, voyage) => mirReportTurn(async () => {
    try {
      if (wr.kind === 'cancel') {
        const u = wrUndoRef.current;
        if (!u || Date.now() - u.at > 30 * 60000) return '↩ 되돌릴 미르 작업보고가 없어요(이 기기에서 30분 안에 적은 것만 되돌려요) 🐱';
        const r = await fbUndoMirWorkWrites(u, inspector || '');
        for (let x = u.also; x; x = x.also) { const y = await fbUndoMirWorkWrites(x, inspector || ''); r.n += y.n; r.back += y.back; r.kept.push(...y.kept); }   // 5.68: 한마디로 여러 배에 적은 멈춤
        wrUndoRef.current = null; wrKeyRef.current = { raw: '', at: 0 };   // 지운 뒤에 비운다 — 취소가 실패하면 다시 취소할 수 있게
        return mirUndoText(r);
      }
      if (!voyageKey || !voyage) return '';
      //  같은 말 1분 안 되풀이는 다시 적지 않는다 — 읽기 전에 잠근다(빠른 두 번 전송이 둘 다 쓰지 않게 · 감사 하1)
      const raw = `${voyageKey}|${wr.raw}`, now = Date.now();
      if (wrKeyRef.current.raw === raw && now - wrKeyRef.current.at < 60000) return '같은 보고를 방금 적었어요 🐱 다시 적지 않았어요. 틀렸으면 «보고 취소» 라고 하세요.';
      wrKeyRef.current = { raw, at: now };
      const cx = await fbPeekMirWorkCtx(voyageKey, wr);
      const vNow = cx.reports ? { ...voyage, reports: cx.reports } : voyage;   // 5.68: 앞서 적은 보고를 서버에서 새로 읽은 것
      const plan = planMirWorkReport(wr, { voyageKey, voyage, activeWork: cx.activeWork, inspectors: cx.inspectors, relayBy: inspector || '', nowMs: Date.now(), reports: cx.reports, paused: wr.kind === 'stop' ? workPauseOf(vNow, Date.now()) : null });
      if (!plan.writes) { wrKeyRef.current = { raw: '', at: 0 }; return plan.ask || ''; }
      const also = wr.kind === 'stop' && wrUndoRef.current && wrUndoRef.current.raw === wr.raw && now - wrUndoRef.current.at < 30000 ? wrUndoRef.current : null;
      wrUndoRef.current = null;   // 쓰기 전에 비운다 — 실패하면 앞 보고의 되돌리기 정보가 남아 엉뚱한 것을 지우지 않게(감사 중1)
      wrUndoRef.current = await fbApplyMirWorkWrites(voyageKey, plan.writes, cx.activeWork, (voyage.info && voyage.info.hatchDone) || {});
      Object.assign(wrUndoRef.current, { raw: wr.raw, also });
      return mirDoneText(plan, wrUndoRef.current);
    } catch (e) {
      console.warn('[5.13] 미르 작업보고 실패', wr, e);
      wrKeyRef.current = { raw: '', at: 0 };
      return mirFailText(e);
    }
  }), [inspector]);

  //  «1호기 김판석 2호기 이종부»·«3갱으로 기억해»·«22시 시작» — 작업창과 같은 저장(말만 하고 안 적으면 거짓말이다).
  const voyagesRef = useRef(voyages); voyagesRef.current = voyages;   // 5.14: 호기가 다른 배로 옮긴 말은 지금 화면 배와 상관없이 전 항차를 본다
  const applySideEffects = useCallback((parsed, voyageKey, voyage, text) => {
    //  ★ 5.14 «2호기 04:00 KSKM으로 이동» — 엔진 답과 같은 판정(craneShipMove.shipMovePlanOf)으로 적는다. 시각이 앱 자료와 어긋나면 엔진이 왜 다른지 묻고 여기서는 안 적는다.
    if (parsed && parsed.moveSet && parsed.moveSet.kind === 'ship') {
      const M = parsed.moveSet; const vs = voyagesRef.current || {};
      let tk = ''; try { const sc = pickShipCtx(M.toShip, vs, null); tk = (sc && sc.key) || ''; } catch (e) { console.warn('[미르] 옮긴 배 찾기 실패:', e); tk = ''; }
      if (!tk) return;
      const now = Date.now();
      const pl = shipMovePlanOf(vs, tk, Number(String(M.equip).replace(/\D/g, '')) || 0, spokenTimeMs(M.hh, M.mm, now), now, M.toShip);
      if (!shipMoveWritable(pl, M.force)) return;   // 엔진 답이 «적을게요» 가 아닐 때(어긋남·아직 안 온 시각·다른 배 이름·바꿀 것 없음)는 적지 않는다
      const key = `ship|${tk}|${pl.no}|${pl.ms}`;
      if (sideRef.current === key) return;
      sideRef.current = key;
      fbMirCraneShipMove(pl, inspector || '')
        .catch((e) => { console.warn('[5.14] 호기 이동 기록 실패', e); sideRef.current = ''; addNote('⚠ 호기 이동 기록이 안 됐어요 — 연결 문제예요. 다시 말씀해 주세요.'); });
      return;
    }
    if (!parsed || !voyageKey) return;
    try {
      const cs = resolveCrewSides(parsed.crewSet, voyage, voyageKey);
      if (cs && cs.timed) {   // 5.22: «12:30 박진우 1호기 이형출과 교대» — 시각이 붙은 교대(crewTimed 판정 · crewPoolLog)
        const tk = `timed|${voyageKey}|${cs.timed.swaps.map((x) => `${x.hh}${x.mm}${x.no}${x.name}`).join(',')}`;
        if (sideRef.current !== tk) {
          sideRef.current = tk;
          fbSaveTimedCrew(voyageKey, cs.timed, inspector || '')
            .catch((e) => { console.warn('[5.22] 교대 기록 실패', e); sideRef.current = ''; addNote('⚠ 교대 기록이 안 됐어요 — 다시 말해 주세요.'); });
        }
      } else if (cs && cs.pool) {   // 5.16: 호기 공동 담당 등록·해제
        const pk = `pool|${voyageKey}|${cs.pool.clear ? 'clear' : cs.pool.names.join(',')}`;
        if (sideRef.current !== pk) {
          sideRef.current = pk;
          fbSetCrewPool(voyageKey, cs.pool)
            .then((r) => { if (r == null) return; try { speak(cs.pool.clear ? '호기 공동 담당을 풀었어요' : `호기 공동 담당 ${r} 기억했어요`, { conversational: true }); } catch (e) { /* 소리 꺼짐 */ } })
            .catch((e) => { console.warn('[미르] 공동 담당 저장 실패', e); sideRef.current = ''; addNote('⚠ 공동 담당 저장이 안 됐어요 — 다시 말해 주세요.'); });
        }
      } else if (cs && Array.isArray(cs.crew) && cs.crew.length) {
        const sk = crewShiftKey(cs.shift, Date.now(), cs.dayOff || 0);
        const key = `crew|${voyageKey}|${sk.key}|${cs.crew.map((x) => x.no + ':' + x.name).join(',')}`;
        if (sideRef.current !== key) {
          sideRef.current = key;
          fbSetVoyageCraneCrew(voyageKey, sk.key, cs.crew)
            .then((txt) => { try { speak(`${sk.key}조 ${koJosa(String(txt), '으로')} 기억했어요`, { conversational: true }); } catch (e) { /* 소리 꺼짐 */ } })
            .catch((e) => { console.warn('[미르] 호기 검수원 저장 실패', e); sideRef.current = ''; addNote('⚠ 호기 검수원 저장이 안 됐어요 — 다시 말해 주세요.'); });
        }
      }
      if (parsed.gangSet && parsed.gangSet.n) {
        const key = `gang|${voyageKey}|${parsed.gangSet.n}|${parsed.gangSet.dayOff == null ? '' : parsed.gangSet.dayOff}|${parsed.gangSet.shift || ''}`;   // 4.12-02: 날짜·조가 다르면 다른 요청
        if (sideRef.current !== key) { sideRef.current = key; fbSetVoyageGangs(voyageKey, parsed.gangSet.n, inspector || '', gangKeyFromWords(parsed.gangSet.dayOff, parsed.gangSet.shift)).catch((e) => console.warn('[미르] 갱 수 저장 실패', e)); }
      }
      if (parsed.startSet) {
        const cr = parsed.startSet.cranes || [];
        const ms = cr.length ? Math.min(...cr.map((x) => x.ms)) : parseSpokenTimeMs(parsed.startSet.raw || text || '');
        if (ms) {
          const key = `start|${voyageKey}|${ms}|${cr.map((x) => x.no + ':' + x.ms).join(',')}`;
          if (sideRef.current !== key) { sideRef.current = key; fbSetVoyageWorkStart(voyageKey, ms, inspector || '', cr, { afterBreak: !!parsed.startSet.afterBreak }).catch((e) => console.warn('[미르] 시작 시각 저장 실패', e)); /* 5.29-04 쉼 끝 말은 앞선 시작을 덮지 않음 */ }
        }
      }
      //  ★ 5.13 작업보고 전달 — «2호기 양하 완료»·«14번 베이 해치 열었어»·«1호기 콘박스 20자 3개»·«취소». 바로 적고 되읽는다(검수사 «바로 적고 되읽기만»).
      //    4.76 호기 이동 «1호기 철수» · 4.34-02 배 전체 멈춤 «강풍대기 상태야» 도 5.68 부터 같은 길이다. 미르 칸에 치는 말은 부름말이 없어도 미르에게 하는 말이다.
      const _rep = mirReportOf(parsed);
      if (_rep) runMirWorkReport(_rep, voyageKey, voyage).then((msg) => { if (msg) { notesRef.current.push(msg); setOut((o) => (o && !/에는 안 적었어요/.test(o) ? o + '\n' : '') + msg); try { speak(msg.replace(/^[📝⚠↩🕓]\s*/u, '').split(' — ')[0], { conversational: true }); } catch (e) { /* 소리 꺼짐 */ } } });
    } catch (e) { console.warn('[미르] 저장 부작용 실패:', e); }
  }, [inspector]);

  const ask = useCallback(async (text) => {
    const t = String(text || '').trim();
    //  3.68: 한 글자(«응»)는 대화 중일 때만 받는다 — 문지기는 데이터가 들어오는 자리(§4-4)
    if (!t || (t.length < 2 && !mirThreadAlive({ voyageKey: (readMirCtx() || {}).voyageKey || '', inspector }))) return;
    lastActRef.current = Date.now();   // 4.89: 사라지기 시계
    const seq = ++askSeqRef.current;
    const stale = () => seq !== askSeqRef.current;   // await 뒤에 화면을 바꾸기 전에 반드시 본다(말로 적은 일은 앞 물음이어도 그대로 적는다)
    if (!pendingRef.current) notesRef.current = [];   // 앞 답과 함께 이미 보인 줄은 버린다
    pendingRef.current = true;
    setBusy(true); setOut('…'); setAsked(t); setQ(''); setFollow(null);   // 3.41-01: 칸은 비우고 물은 말은 위에 남긴다
    const dq = damageHistoryQueryOf(t, parseNaturalQuery(t));   // 4.22-04: 통합검색 화면과 같은 판정 한 벌
    setDmg((d) => ({ q: dq, n: d.n + 1 }));
    noteMirAsk();                                           // 3.56: 시키는 일이 있었다 — 심심함 시계를 되감는다
    try { stopSpeak(); } catch (e) { /* */ }              // 3.41-01: 쌓인 발화를 끊는다 — 새 답이 옛 말 뒤에 줄 서지 않게
    try {
      //  ① 플랜 명령 — 열어 준다(홈 _askGlobal 과 같은 길). 배를 못 찾으면 붙이라고 말한다.
      const cmd = parseViewCommand(t);
      const lv = readMirCtx();
      //  3.68 [mirThread](감사 5): «KBTR 몇 시에 끝나» 뒤의 «응» 은 배 이름이 없다 — 대화 층이 되쓴 말(«KBTR 남은 대수»)로 배를 고른다(엔진과 같은 배)
      let tq = t; try { const r0 = mirThreadResolve(t, { voyageKey: (lv && lv.voyageKey) || '', vsl: (lv && lv.info && lv.info.vsl) || '', inspector }); if (r0 && r0.q) tq = r0.q; } catch (e) { tq = t; }   // vsl — 열린 항차와 대화의 배가 다르면 되쓴 말에 배 코드가 붙는다(재감사 C)
      const sc = pickShipCtx(tq, voyages, lv && lv.voyageKey ? lv.voyageKey : null);
      //  3.41-01: «작업중인 배» 라고 불렀는데 지금 일하는 배가 여럿이면 고르지 않고 되묻는다
      if (!sc && !(lv && lv.voyageKey) && (WORKING_SHIP_RE.test(t) || isBayTidyAsk(t))) {
        const w = workingShipCtx(voyages);
        if (w && w.ambiguous && w.ambiguous.length > 1) {
          const a = `지금 작업 중인 배가 ${w.ambiguous.length}척이에요 — ${w.ambiguous.join(' · ')}. 어느 배인지 이름을 붙여 주세요 🐱`;
          lastRef.current = a; showAnswer(a); { const _pc = shipPickChips(a, t, voyages); if (_pc.length) setFollow({ line: '배 이름이 생각 안 나시면 아래에서 골라 주세요.', chips: _pc, confirm: '' }); }   try { speak(a.replace(CLEAN_RE, ' '), { conversational: true }); } catch (e) { /* */ }
          return;
        }
      }
      if (cmd && onOpenPlan) {
        const vk = (sc && sc.key) || (lv && lv.voyageKey) || null;
        if (vk) {
          const md = cmd.mode || (lv && lv.mode) || 'discharge';
          //  4.88-01: 카고플랜은 카스피 이름으로 답한다(양하(DISCHARGING)PLAN · 선적(STOWAGE)PLAN) — 알아듣기는 옛 말 그대로(planCommand)
          const what = cmd.what === 'cargo' ? (md === 'loading' ? '선적(STOWAGE)PLAN' : '양하(DISCHARGING)PLAN') : `${md === 'loading' ? '선적' : '양하'} ${cmd.bay != null ? `${cmd.bay}번 베이플랜` : '베이플랜'}`;
          const a = `🗺 ${(voyages[vk] && voyages[vk].info && voyages[vk].info.vsl) || ''} ${what}을 열었어요.`;
          //  3.41-01: 말부터 하고 연다 — 플랜 화면이 올리는 다른 발화 뒤에 줄 서지 않게. 시트는 내린다(플랜 위에 남아 있었다).
          lastRef.current = a; showAnswer(a); try { speak(a.replace(CLEAN_RE, ' '), { conversational: true }); } catch (e) { /* */ }
          onOpenPlan({ voyageKey: vk, mode: md, what: cmd.what, bay: cmd.bay });
          setOpen(false);
          logQuerySettled('nls', t, { voyageKey: vk, via: 'mir' });
          return;
        }
        const a = '어느 배의 플랜인지 못 찾았어요 😿 «KBTR 양하(DISCHARGING)PLAN» 처럼 배 이름을 붙여 주세요.';
        lastRef.current = a; showAnswer(a); { const _pc = shipPickChips(a, t, voyages); if (_pc.length) setFollow({ line: '배 이름이 생각 안 나시면 아래에서 골라 주세요.', chips: _pc, confirm: '' }); }   try { speak(a.replace(CLEAN_RE, ' '), { conversational: true }); } catch (e) { /* */ }
        return;
      }
      //  ② 재료 — 열린 항차(live) > 질문 속 배(shipCtx) > 전 항차(flat).
      const useLive = lv && lv.voyageKey && (!sc || sc.key === lv.voyageKey);
      const chiefData = { ...(await ensureChiefData(t, !useLive && !sc)), tallyRecentDays: isScreenOn('done') ? 7 : undefined };   // «끝난 배» 를 켠 기기만 지난 7일로 센다
      //  날씨는 물었을 때만 받는다(작업창과 같은 한 벌 fetchWeatherText).
      //  담당자·속도 표는 그것 없이는 답이 안 나오는 물음에만 기다린다(2.5초까지). 그 밖의 말은 쥔 값으로 바로 답하고 다시 읽기만 시작한다.
      const [ccNow, spNow, epNow] = await Promise.all([
        readWithin(useCarrierContacts.read, parseNaturalQuery(t).carrierQuery, carrierContacts),
        readWithin(useShipSpeed.read, isSpeedQuery(t), shipSpeed),
        readWithin(useEdiPattern.read, false, ediPattern),
      ]);
      let weatherText = null;
      if (parseNaturalQuery(t).weatherQuery) { try { weatherText = await fetchWeatherText(); } catch (e) { weatherText = null; } }
      const ctx = {
        work: mirWorkCtx(),   // 4.38: 작업 중 사담 미루기 · 쉬는 틈의 미룬 질문 단추
        moveRecorder: true,   // 4.76: 호기 이동 말을 crane_move 보고로 적는 손이 있는 화면(MirFab·SearchPanel)
        mirBox: true,   // 4.34-02: 미르 칸에 치는 말은 «미르야» 없이도 미르에게 하는 말이다(멈춤 알림 판정)
        app: 'tally', smallTalkLast: true, execDevice: true, modeChoice: 'both', countFallback: true, weatherText, accepted: true,   // 3.60-18: 전송된 질문 — 못 알아들으면 miss 기록
        inspector, isChief, chiefData, heartbeat, portMisData, pilotForecast,
        carrierContacts: ccNow, shipSpeed: spNow, ediPattern: epNow, voyages, flat,
        computeTallyData, matchPortMis, lookPortMis,
        ...(useLive ? lv : (sc ? { shipCtx: sc } : {})),
      };
      if (!useLive && sc && sc.v) {
        try { ctx.bayPairs = getBayPairs(flat.filter((x) => x.voyageKey === sc.key), String(sc.info.imo || ''), String(sc.info.vsl || '')); } catch (e) { /* 짝 없이 */ }
      }
      if (ctx.shipContacts === undefined && parseNaturalQuery(t).contactQuery) {
        const reading = () => fbGetSimple('shipContacts').then((v) => (contactsRef.current = v || {})).catch((e) => { console.warn('[미르] 연락처 읽기 실패 —', e); return { __error: true }; });
        ctx.shipContacts = await readWithin(reading, true, contactsRef.current);
      }
      let a = null, fo = null, r = null;   // 3.69-01: r 을 밖으로 — 야드 답 판정(_yardA)이 try 밖에서 본다
      try {
        //  4.22-04: 데미지 이력 카드가 같이 뜨는 질문은 모델(Gemini)을 부르지 않는다 — 엔진 답(answerOneRaw)만, 통합검색 화면처럼(«데미지 있어?» 의 이 항차 답은 그대로 · 감사 중 1).
        if (dq) { const tr = {}; r = { text: answerOneRaw(t, { ...ctx, _trace: tr }), via: 'rules', weak: false, trace: tr }; }
        else r = await askMir(t, ctx, (cq, trace) => answerOneRaw(cq, { ...ctx, _trace: trace }), { who: inspector || '' });
        a = (r && r.text != null) ? mirTone(r.text) : null;
        //  3.68 [mirThread]: 접수된 말 하나에 한 번 기록 — 답이 정해진 뒤(규칙이면 그 길 trace.via, 모델이면 r.via). 한 마디 {line, chips, confirm} 를 받는다.
        try { if (!stale()) fo = mirThreadCommit(t, r && r.text != null ? r.text : null, (r && r.via === 'rules') ? ((r.trace && r.trace.via) || '') : ((r && r.via) || ''), ctx); } catch (e) { console.warn('[미르 대화] 기록 실패:', e); fo = null; }
      } catch (e) { console.warn('[미르] 답 실패:', e); a = null; }
      const vk = useLive ? lv.voyageKey : (sc && sc.key) || null;
      const _vv = useLive ? lv.voyage : (sc && sc.v);
      const _pq = parseNaturalQuery(t, { names: crewNamesOf(_vv && _vv.info) });   // 5.68: 직원 명단에 없어도 그 배 조 등록에 있는 이름은 알아본다
      try { applySideEffects(_pq, vk, _vv, t); } catch (e) { /* */ }
      //  ★ 4.42-02 — 배 이름 없이 미르의 화남에 «아무래도 강풍대기 인듯 하네» 처럼 답했으면 화난 그 배들에 적는다(엔진이 pauseTargetsOf 로 고른 배).
      //    적는 대상은 엔진이 그 갈래로 답했을 때 넘긴 trace.pauseTargets 뿐이다 — 엔진이 다른 갈래로 답했으면(기능 설명·되묻기) 적지 않는다(감사 중-1).
      const _ptg = (r && r.via === 'rules' && r.trace && r.trace.via === 'workStop' && Array.isArray(r.trace.pauseTargets)) ? r.trace.pauseTargets : null;
      if (!vk && _pq && _pq.pauseSet && _ptg) {
        try { for (const key of _ptg) applySideEffects({ pauseSet: _pq.pauseSet }, key, voyages && voyages[key], t); }
        catch (e) { console.warn('[미르] 화난 배들에 중단 기록 실패:', e); }
      }
      if (!a && dq) a = '';   // 4.22-04: 엔진 답이 없어도 카드가 답한다 — «못 배웠어요»·무응답 신고를 하지 않는다(통합검색 화면 _mirDontKnow 의 !dmgQ 와 같은 뜻)
      if (!a && !dq) {
        a = '그건 아직 못 배웠어요 😿 지어내지 않을게요. 개발자에게 전달해 둘게요.';
        if (!stale()) mirMoodEvent('missed', `«${t}» 못 배웠어요`);   // 3.56: 슬픔 — 답을 못 줬다
        if (!reportedRef.current.has(t) && /[가-힣]{2,}/.test(t)) {
          reportedRef.current.add(t);
          fbAddClaudeMemo({ kind: 'mir_unanswered', status: 'new', at: Date.now(), inspector: '미르(자동)', text: `미르 무응답 질문 — "${t}" (떠 있는 미르${vk ? ' · ' + vk : ''}). 답할 수 있게 배워서 반영할 것.` }).catch(() => { /* 신고 실패는 무해 */ });
        }
      }
      if (stale()) return;   // 늦은 답 — 아래(답·말하기·되물음 단추·조회 기록·이동)는 마지막 물음의 것만. 조회 기록은 배마다 마지막 것을 남기는 방식이라 늦게 적으면 새 물음을 지운다.
      lastRef.current = a;
      showAnswer(a);
      const _fo = (fo && (fo.line || fo.confirm || (fo.chips && fo.chips.length))) ? fo : null;
      setFollow(_fo);
      logQuerySettled('nls', t, { voyageKey: vk || '', via: 'mir' });
      let _long = false;
      const _yardA = !!(r && r.via === 'rules' && r.trace && r.trace.via === 'yard');   // 3.69-01: 야드 답은 천천히(YARD_SPEAK 한 벌)
      try { const plain = _speakable(a).replace(CLEAN_RE, ' '); if (plain.length > 400 && speakLong) { _long = true; speakLong(plain); } else speak(plain.slice(0, 400), _yardA ? YARD_SPEAK : { conversational: true }); } catch (e) { /* 소리 꺼짐 */ }
      //  3.68: 한 마디는 답 뒤에 이어 읽는다(끊지 않고 append). 칩은 읽지 않는다. 긴 낭독(speakLong·브리핑)은 우선순위 보호가 있어 뒤에 붙이지 않는다(감사 6).
      try { const more = (_fo && !_long) ? (_fo.confirm || _fo.line) : ''; if (more) speak(String(more).replace(CLEAN_RE, ' ').replace(/[«»]/g, ' '), { conversational: true, append: true }); } catch (e) { /* 소리 꺼짐 */ }
      //  ★ 4.40: [이동] — 그 베이로 자동 가이드를 옮긴다(mirGoto 한 벌). 시트는 내려 가이드 첫 카드가 보이게 한다.
      if (fo && fo.kind === 'act' && fo.act && mirGotoRequest(fo.act)) setTimeout(() => setOpen(false), 900);
    } finally { if (!stale()) setBusy(false); }
  }, [voyages, flat, inspector, isChief, heartbeat, portMisData, pilotForecast, carrierContacts, shipSpeed, ediPattern, onOpenPlan, ensureChiefData, applySideEffects]);

  //  마이크 — 콘앱 질문바와 같은 교정(후보 5개 → 도메인 사전 → 숫자만이면 끝네자리).
  const recRef = useRef(null);
  const mic = useCallback(() => {
    if (listening) { try { recRef.current && recRef.current.stop(); } catch (e) { /* */ } setListening(false); return; }
    const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SR) { setOut('이 브라우저는 음성 인식을 지원하지 않아요.'); return; }
    try {
      const r = new SR(); r.lang = 'ko-KR'; r.continuous = false; r.interimResults = false; r.maxAlternatives = 5;
      r.onresult = (e) => {
        const res = e.results[e.results.length - 1];
        const alts = []; for (let i = 0; i < res.length; i++) alts.push(res[i].transcript);
        let text = '';
        try { text = pickSpeechAlternative ? pickSpeechAlternative(alts) : alts[0]; } catch (er) { text = alts[0] || ''; }
        try { text = fixSpeechDomain ? fixSpeechDomain(text) : text; } catch (er) { /* */ }
        text = String(text || '').trim();
        if (text.length < 2) { const d = parseSpokenDigits(alts[0] || ''); if (d && d.length >= 2) text = d; }
        text = spokenDigitsInText(text);   // 5.28: «사칠이일 어디» → «4721 어디»
        if (text) { setQ(text); ask(text); }
      };
      r.onend = () => setListening(false);
      r.onerror = () => setListening(false);
      recRef.current = r; r.start(); setListening(true); try { stopSpeak(); } catch (e) { /* */ }
    } catch (e) { setListening(false); setOut('마이크를 켜지 못했어요 — 브라우저 마이크 권한을 확인해 주세요.'); }
  }, [listening, ask]);

  //  ★ 4.89 — 얼굴 단추가 머리띠·틀 윗줄로 갔다. 여닫이를 맡기고(열 때 noteMirOpen — 종전 얼굴 단추와 같다), 기분·생각 중·열림을 단추에 놓는다.
  useEffect(() => {
    setMirOpener(() => { setOpen((o) => { if (!o) noteMirOpen(); else { try { stopSpeak(); } catch (e) { console.warn('[4.89 미르] 말 끊기 실패:', e); } } return !o; }); });
    return () => setMirOpener(null);
  }, []);
  useLayoutEffect(() => { setMirDock({ ready: !!inspector, open, busy, mood }); }, [inspector, open, busy, mood]);   // 4.89: 그리기 직후 바로(단추가 같은 박자로 바뀐다)
  useEffect(() => () => setMirDock({ ready: false, open: false, busy: false }), []);
  const closeSheet = useCallback(() => { setOpen(false); try { stopSpeak(); } catch (e) { console.warn('[4.89 미르] 말 끊기 실패:', e); } }, []);
  //  ★ 4.89 (검수사 2026-11-12 19:36 «미르를 숨기는것은 어떻습니까? … 마이크를 누르고 미르야 하면 알라딘에 요술램프 지니 처럼 무엇을 도와드릴까요 하며 나타나는것입니다»)
  //    얼굴 단추는 화면에 없다. 검색줄(🎤·⌨)이 호출어를 받으면 faceDock.summonMirIfCalled 가 여기를 부른다.
  //    호출어만 → 시트를 올리고 «무엇을 도와드릴까요?» 말한 뒤 바로 다시 듣는다 · 호출어 + 물음 → 인사 없이 바로 답한다(엔진이 호출어를 벗긴다 — 판정 한 벌).
  const askRef = useRef(null); askRef.current = ask;
  const micRef = useRef(null); micRef.current = mic;
  const listenRef = useRef(false); listenRef.current = listening;
  const inspRef = useRef(inspector); inspRef.current = inspector;   // 4.89 감사 권장 5: 로그인 전에는 부름을 받지 않는다(검색줄 입력을 먹지 않게)
  const helloTimerRef = useRef(null);   // 4.89 감사 권장 4: 인사 뒤 다시 듣기 시계 — 언마운트 때 정리
  useEffect(() => {
    setMirSummoner(({ text, hello }) => {
      if (!inspRef.current) return false;   // 로그인 전 — 부른 쪽은 종전 검색 길로 간다
      lastActRef.current = Date.now();
      setOpen((o) => { if (!o) noteMirOpen(); return true; });
      if (hello) {
        const g = '무엇을 도와드릴까요?';
        askSeqRef.current++; setBusy(false);   // 기다리던 앞 물음의 늦은 답이 인사를 덮지 않게
        setAsked(''); setFollow(null); setDmg((d) => ({ q: null, n: d.n })); if (pendingRef.current) showAnswer(g); else setOut(g); lastRef.current = g;
        try { stopSpeak(); speak(g, { conversational: true }); } catch (e) { console.warn('[4.89 미르] 인사 말하기 실패:', e); }
        if (helloTimerRef.current) clearTimeout(helloTimerRef.current);
        helloTimerRef.current = setTimeout(() => { helloTimerRef.current = null; if (!listenRef.current && micRef.current) micRef.current(); }, 1600);   // 인사 뒤 바로 다시 듣는다
      } else if (askRef.current) askRef.current(text);
    });
    return () => { setMirSummoner(null); if (helloTimerRef.current) { clearTimeout(helloTimerRef.current); helloTimerRef.current = null; } };
  }, []);
  //  사라지기 — 답을 다 말한 뒤 20초 아무 입력이 없으면 닫는다. 답을 만드는 중·듣는 중·말하는 중에는 닫지 않는다(시계를 되감는다).
  useEffect(() => {
    if (!open) return undefined;
    lastActRef.current = Date.now();
    const t = setInterval(() => {
      let speaking = false;
      try { speaking = !!(typeof window !== 'undefined' && window.speechSynthesis && window.speechSynthesis.speaking); } catch (e) { speaking = false; }
      if (busy || listenRef.current || speaking) { lastActRef.current = Date.now(); return; }
      if (Date.now() - lastActRef.current > MIR_IDLE_CLOSE_MS) closeSheet();
    }, 1000);
    return () => clearInterval(t);
  }, [open, busy, closeSheet]);
  if (!inspector) return null;   // 로그인 전에는 안 띄운다
  const ctxLabel = live && live.voyageKey ? `${(live.info && live.info.vsl) || live.voyageKey} · ${live.mode === 'loading' ? '선적' : '양하'} 자료로 답해요` : '배 이름을 붙이면 그 항차로 답해요';
  return (
    <>
      {/* 4.89: 떠 있는 얼굴(오른쪽 아래 fixed z 10001)은 없앴다 — 미르는 숨어 있다가 검색줄 🎤·⌨ 로 «미르야» 하면 나타난다(setMirSummoner). 단독 연막 렌더(soloButton)만 제자리 단추를 둔다(앱은 soloButton={false}). */}
      {soloButton && <MirDockButton where="solo" />}
      {open && (
        <>
        {/* 4.89: 시트 바깥(어두운 곳)을 누르면 닫힌다 — ✕ 와 같다(말도 끊는다) */}
        <div className="fixed inset-0 z-[10002] bg-black/50" data-mir-backdrop="1" aria-hidden="true" onClick={closeSheet} />
        <div className="fixed left-0 right-0 bottom-0 z-[10002]" data-mir-sheet="1">
          <MirHero mood={busy ? 'think' : mood.key} seed={heroSeed} />
          <div className="bg-ink-900 border-t-2 border-amber-500 rounded-t-2xl px-3 pt-3 pb-4 shadow-[0_-6px_24px_rgba(0,0,0,.5)]" style={{ maxHeight: '70vh', overflowY: 'auto', paddingBottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}>{/* 4.87-10: pb-4 + 아이폰 아래 막대 — 입력줄·답이 막대에 가리지 않게 */}
          <div className="flex items-center gap-2 mb-2">
            <MirFace mood={busy ? 'think' : mood.key} size={32} className="flex-none" style={{ borderRadius: '50%', overflow: 'hidden' }} />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-black text-white">미르에게 묻기{mood.key !== 'basic' && <span className="ml-1.5 text-amber-300 font-bold">{mood.badge} {mood.label}</span>}</div>
              {mood.why ? <div className="text-2xs text-amber-200 truncate">{mood.why}</div> : null}
              <div className="text-2xs text-dim-300 truncate">{ctxLabel} · "3426 온도" · "브리핑" · "접안 현측" · "마감텔리 수치"</div>
            </div>
            <button type="button" onClick={closeSheet} aria-label="미르 닫기" data-mir-close="1" className="w-9 h-9 rounded bg-ink-800 border border-line text-dim-100 flex items-center justify-center"><X className="w-5 h-5" strokeWidth={2.5} aria-hidden="true"/></button>   {/* 5.23-04: 글꼴에 없는 ✕ 대신 선 그림(다른 AI 진단 «빈 흰 사각형») */}
          </div>
          <div className="flex gap-1.5">
            <input id="mirFabIn" type="text" value={q} onChange={(e) => { setQ(e.target.value); lastActRef.current = Date.now(); }} onKeyDown={(e) => { if (e.key === 'Enter') ask(q); }}
              placeholder="예: 0230 실번호 · 엠티실 몇 대 남았어" className="flex-1 min-w-0 bg-ink-950 border border-line rounded px-2 py-2 text-sm text-dim-100" />
            <button type="button" onClick={mic} className={`w-11 rounded border border-line ${listening ? 'bg-red-700 text-white' : 'bg-ink-800 text-dim-100'}`} aria-label="말로 묻기">🎤</button>
            <button type="button" onClick={() => { try { stopSpeak(); const plain = _speakable(lastRef.current || out || '').replace(CLEAN_RE, ' '); if (plain) { if (plain.length > 400 && speakLong) speakLong(plain); else speak(plain, { conversational: true }); } } catch (e) { console.warn('[미르] 다시 읽기 실패:', e); } }} className="w-11 rounded border border-line bg-ink-800 text-dim-100" aria-label="다시 읽어 주기(답 전체)">🔊</button>
            <button type="button" onClick={() => ask(q)} disabled={busy} className="px-3 rounded bg-amber-500 text-[#1a1206] font-black text-sm disabled:opacity-60">질문</button>
          </div>
          {(out || dmg.q) && (
            <div className="mt-2 p-2.5 rounded bg-ink-950 select-text">
              {asked && <div className="text-2xs text-dim-300 mb-1 truncate">🗨 {asked}</div>}
              {out && <div className="text-base leading-relaxed font-semibold text-white whitespace-pre-line">{out}</div>}
              {/* 3.68 [mirThread]: 답 뒤 한 마디 — 얼버무린 답이면 확인 질문, 강한 답이면 다음 제안 + 칩(누르면 그 말을 그대로 묻는다). 끝은 검수사가(«됐어»·«고마워»). */}
              {follow && !busy && (
                <div className="mt-2 pt-2 border-t border-line/60" data-mir-follow="1">
                  {(follow.confirm || follow.line) ? <div className={`text-sm ${follow.confirm ? 'text-amber-200' : 'text-emerald-200'}`}>{follow.confirm ? '❓ ' : '🐱 '}{follow.confirm || follow.line}</div> : null}
                  {follow.chips && follow.chips.length > 0 && (
                    <div className="mt-1.5 flex gap-1.5 flex-wrap">
                      {follow.chips.map((ch) => (
                        <button key={ch} type="button" onClick={() => ask(ch)} className="px-3 py-1.5 rounded-pill bg-emerald-900/60 border border-emerald-600 text-emerald-100 text-sm font-bold">{ch}</button>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {dmg.q && <div className="mt-2"><DamageHistoryCard key={dmg.n} dmgQ={dmg.q} /></div>}   {/* 4.22-04: 엔진 답·한 마디 아래 — 데미지 이력 카드(보관 포함 · 📷 사진) */}
            </div>
          )}
          </div>
        </div>
        </>
      )}
    </>
  );
}
