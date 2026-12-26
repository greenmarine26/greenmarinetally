// 질문한 자리에서 바로 답하는 카드(옛·새가 함께 씀) — 그대로 옮김.
import React, { useState, useEffect, useMemo, useRef } from 'react';
import CnText from '../components/CnText';
import { parseViewCommand } from '../planCommand.js';
import { mirThreadCommit } from '../mir.js';
import { mirGotoRequest } from '../guideGoto.js';
import { answerOneRaw } from '../mir.js';
import { computeTallyData } from '../tallyReport.js';
import { speak, speakLong, stopSpeak } from '../voice.js';
import { parseNaturalQuery, applyNLFilter, briefingVoiceLines } from '../nlSearch.js';
import GangStrip from '../components/GangStrip.jsx';
import { matchPortMis, lookPortMis } from '../portMisMatch.js';
import { mirSee } from '../mir.js';
import { mirTone } from '../mir.js';
import { useCarrierContacts, useShipSpeed } from '../useCarrierContacts.js';

// 1.85-05 (검수사 확정 «양하화면에서 조회했는데 답은 작업시작 화면에서 나옴»): 질문한 탭에서 바로 답.
//   ListTab·LoloTab 공용 — 로컬 즉답만(AI 폴백·오답 신고는 ▶ 작업 시작 탭). 후속 버튼·«← 이전 답으로» 는
//   SearchPanel 1.84-03 과 같은 규칙(검수사: «브리핑에서 누른 버튼은 반드시 되돌아 가기 버튼»).
export default function InlineAnswerCard({ ask, setAsk, containers: rawContainers, xrayMap = null, mode, onFallback, onOpenPlan, vsl = '', pier = '', briefCtx = null }) {   // 2.01: briefCtx
  const carrierContacts = useCarrierContacts(`${ask?.at || 0}|${ask?.q || ''}`);   // 1.89: «관련 선사·담당자» 즉답용
  const shipSpeed = useShipSpeed(`${ask?.at || 0}|${ask?.q || ''}`);   // 1.93-01: 시작 전 «얼마나 걸릴까» 실측 예측
  /* 5.23-04 — 검색줄 미르의 X-RAY 셈. 이 카드의 컨에는 X-RAY 표식(_xray)이 없어 «X-RAY 몇대» 가 0대로 답했다(XTPG 550E — 필터 칩은 xrayMap 으로 1대).
       칩과 같은 xrayMap 한 벌로 양하 컨에만 표식을 붙인다(SearchPanel·flattenVoyages 와 같은 규칙). */
  const containers = useMemo(() => {
    if (mode !== 'discharge' || !xrayMap || !Object.keys(xrayMap).length) return rawContainers || [];
    return (rawContainers || []).map((c) => (c && xrayMap[c.cn] && !c._xray ? { ...c, _xray: true } : c));
  }, [rawContainers, xrayMap, mode]);
  const q = ask?.q || '';
  const parsed = useMemo(() => { try { return parseNaturalQuery(q); } catch (e) { return null; } }, [q]);

  /* ★ 2.85-01 (검수사 실측) — *«미르야 베이플랜/카고플랜 보여줘»* 를 **여기서** 받는다.
       2.85 는 `SearchPanel` 에만 넣었는데, 양하·선적 탭의 질문은 이 카드가 먼저 답한다.
       못 답할 때만 «작업 시작» 탭으로 넘어가므로(onFallback) 거기까지 안 왔다 — 실측으로 확인.
     검수사 — *«양하자리에 있으면 양하 것, 선적자리에서 말하면 선적 것»* — `mode` 가 곧 그 자리다.
     ⚠ 화면은 부모가 연다(`onOpenPlan`). 여기서 탭을 직접 만지지 않는다. */
  const planRanRef = useRef('');
  useEffect(() => {
    const t = (q || '').trim();
    if (!t || !onOpenPlan) return;
    if (planRanRef.current === t) return;
    /* 2.87-02: 판정은 src/planCommand.js 한 벌 — 다섯 번째 사본이던 자리다. */
    const cmd = parseViewCommand(t);
    if (!cmd) return;
    planRanRef.current = t;
    try { onOpenPlan({ what: cmd.what, bay: cmd.bay, mode: cmd.mode || mode }); }
    catch (e) { console.warn('[미르] 플랜 열기 실패:', e); }
  }, [q, onOpenPlan, mode]);
  const results = useMemo(() => { try { return parsed ? applyNLFilter(containers, parsed) : []; } catch (e) { return []; } },
    [containers, parsed]);
  //  2.63: «갱 배분» 답에는 카고플랜 조감 스트립을 같이 그린다 — 인계가 그림 하나로 선다.
  const gangGs = useMemo(() => {
    try { return (parsed?.gangQuery && briefCtx?.gangShiftData) ? briefCtx.gangShiftData(parsed.gangQuery.n || null) : null; } catch (e) { return null; }
  }, [parsed, briefCtx, q]);
  const traceRef = useRef({});   // 3.68: 규칙이 어느 길에서 답했는지(얼버무림 판정 재료)
  const rawRef = useRef(null);   // 3.68: 말투 입히기 전 규칙 답(대화 기록에 넣는 것)
  const answer = useMemo(() => {
    traceRef.current = {}; rawRef.current = null;   // 3.68(감사 3): 이른 return(플랜 명령·미르의 눈)에서도 옛 답·옛 길이 남지 않게 맨 위에서 비운다
    try {
      //  3.2-01: 플랜 명령이면 «열었어요» 한 줄 — 위 useEffect 가 연다. 종전엔 답 자리에 컨 목록이 통째로 나왔다(통합검색과 한 벌).
      const _pc = onOpenPlan ? parseViewCommand(q || '') : null;
      if (_pc) {
        const _md = _pc.mode || mode;
        const _what = _pc.what === 'cargo' ? (_md === 'loading' ? '선적(STOWAGE)PLAN' : '양하(DISCHARGING)PLAN') : `${_md === 'loading' ? '선적' : '양하'} ${_pc.bay != null ? `${_pc.bay}번 베이플랜` : '베이플랜'}`;   // 4.88-01 카스피 이름
        rawRef.current = `🗺 ${vsl || ''} ${_what}을 열었어요.`;
        return rawRef.current;
      }
      //  ★ 2.50-01 — **여기가 검수사가 실제로 쓰는 검색줄이다.**
      //    2.50 은 `SearchPanel`(수동 모드 안쪽)과 통합검색에만 겹을 붙였는데, 양하 탭 검색줄은
      //    이 자리(VoyagePage:2495)가 직접 답한다. 그래서 «미르야 순서대로 양하하자» 를 쳐도
      //    옛 미르가 140대를 통째로 나열했다 — **화면에서 눌러 보고서야 알았다.**
      //    ⚠ 배선을 붙일 때 «어느 화면이 그 답을 내는가»를 먼저 확인한다. 파일이 있다고 걸리는 것이 아니다.
      const _eyes = mirSee(q, { containers, info: briefCtx?.info || null, mode, compMap: briefCtx?.comp || null,
        bayPairs: briefCtx?.pairs || null });
      if (_eyes) { rawRef.current = _eyes; return _eyes; }
      /* ★ 3.41 — 답 고르기는 `mirAnswer.answerOneRaw` 한 벌(검수사 «미르를 하나로»). 종전 브리핑·실 점검·본체 세 갈래를 그리로 옮겼다.
           이 카드의 컨은 현재 탭(mode) 병합본이고 완료는 briefCtx.comp 로 따로 오므로(2.52-01) 여기서 `_comp` 를 입혀 넘긴다.
           답이 없으면 종전대로 null → «▶ 작업 시작 탭» 릴레이. */
      const _cs = (briefCtx && briefCtx.comp) ? containers.map((c) => (briefCtx.comp[c.cn] ? { ...c, _comp: briefCtx.comp[c.cn] } : c)) : containers;
      if (briefCtx?.swapSaid && ask && briefCtx.swapSaid.at === ask.at && parsed?.crewSet?.timed) { rawRef.current = briefCtx.swapSaid.text; traceRef.current.via = 'crewSet'; return rawRef.current; }   // 5.68: 교대는 저장한 그대로 되읽는다
      const _raw = answerOneRaw(q, {
        app: 'tally', smallTalkLast: true, workOnly: true,   /* 4.89: 검색줄은 작업용 — 잡담·생활회화는 «미르야» 안내 한 줄 */ execDevice: false, modeChoice: 'both', _trace: traceRef.current,
        _utterAt: (ask && ask.at) || 0,   // 3.68 [mirThread]: 접수 표 — 같은 접수를 다시 그려도 «응» 이 같은 제안으로 풀린다
        limited: true,   // 이 카드가 못 싣는 재료(연락처·날씨·인계 메모)가 필요한 갈래는 null → 종전대로 «▶ 작업 시작 탭» 릴레이
        isChief: !!(briefCtx && briefCtx.isChief),   // 수석 통계 게이트(«마감 텔리 안 나간 거»)를 카드도 지난다
        portMisData: briefCtx?.portMisData || {}, pilotForecast: briefCtx?.pilotForecast || {}, inspector: briefCtx?.inspector || '', matchPortMis, lookPortMis,
        voyage: briefCtx?.voyage || null, voyageKey: briefCtx?.voyageKey || '', info: briefCtx?.info || null, mode,
        containers: _cs, compMap: briefCtx?.comp || null, shiftMap: briefCtx?.shiftMap || null, bayPairs: briefCtx?.pairs || null,
        rfSkip: !!briefCtx?.rfSkip, esealBrief: mode === 'loading' ? (briefCtx?.eseal || null) : null, photos: briefCtx?.photos || null,
        voyageDoneAts: briefCtx?.doneAtsAll || null,
        gangShift: briefCtx?.gangShift || null, gangBrief: briefCtx?.gangBrief || null, crewAnswer: briefCtx?.crewAnswer || null, bowStern: briefCtx?.bowStern || null,
        vsl, vslFull: briefCtx?.info?.vslFull, pier, carrierContacts, shipSpeed, computeTallyData,
      });
      rawRef.current = _raw || null;
      return _raw ? mirTone(_raw) : null;
    } catch (e) { return null; }
  }, [parsed, results, containers, mode, carrierContacts, shipSpeed, vsl, pier, briefCtx, q, onOpenPlan, ask]);   // 3.2-01: onOpenPlan · 3.68: ask(접수 표)
  const readRef = useRef('');
  useEffect(() => {
    //  ⚠ 2.65-02 (라이브 실측): 브리핑은 **물을 때마다 지금 기준으로 다시 계산**된다(2.62) —
    //    갱 몫이 33대→32대로 바뀌는 순간 답 문자열이 달라져 낭독이 **처음부터 다시** 시작됐다
    //    (검수사 크롬에서 13토막이 두 번 큐에 쌓인 것을 잡았다). 브리핑의 「한 번」은 **질문 기준**이다.
    //  🔴 2.70-03 (검수사 실측 크래시 «Cannot read properties of null (reading 'length')»):
    //    2.65-02 가 `_readKey` 를 **null 검사보다 먼저** 계산해서, 답이 없는 질문마다(«2갱»·
    //    «22:00부터 재계산 해줄래?» 등) `answer.length` 가 터져 **앱 전체가 죽었다.**
    //    종전 코드는 `!answer ||` 가 앞에 있어 단락됐다 — 순서를 되돌린다. **null 검사가 먼저다.**
    if (!answer) return;
    const _readKey = parsed?.briefingQuery ? `brief:${q}` : q + answer.length;
    if (readRef.current === _readKey) return;
    readRef.current = _readKey;
    //  ★ 2.65: 브리핑은 끝까지 읽는다(SearchPanel:1272 와 같은 한 벌 — 화면마다 다르면 안 된다).
    if (parsed?.briefingQuery) {
      try { speakLong(briefingVoiceLines(answer)); } catch (e) { /* 낭독 실패 무시 */ }
      return;
    }
    const first = (answer.split('\n').find(l => l.trim()) || '').replace(/\p{Extended_Pictographic}/gu, '').replace(/[•·⏱«»]/g, ' ').replace(/\s+/g, ' ').trim();   // 1.92-02: 이모지 벗겨 읽기
    if (first) { try { speak(first); } catch (e) { /* 낭독 실패 무시 */ } }
  }, [answer, q, parsed]);   // 2.65: parsed — 브리핑 갈래를 봐야 낭독으로 간다
  /* ★ 3.68 [mirThread] — 접수된 말 하나에 **한 번** 기록(이 카드는 모델을 안 부르니 규칙 답이 곧 최종). 한 마디 {line, chips, confirm} 를 답 밑에 그리고
       (칩은 setAsk 로 그 말을 그대로 접수 — «← 이전 답으로» 는 종전 stack) 답 첫 줄 뒤에 이어 읽는다(append). 작업창·통합검색과 같은 배선. */
  const [mirFollow, setMirFollow] = useState(null);
  const followKeyRef = useRef('');
  useEffect(() => {
    if (!ask || !q) { if (mirFollow) setMirFollow(null); return; }
    const key = `${ask.at || 0}|${q}`;
    if (followKeyRef.current === key) return;
    followKeyRef.current = key;
    let fo = null;
    try { fo = mirThreadCommit(q, rawRef.current || (answer ? String(answer) : null), (traceRef.current && traceRef.current.via) || '', { voyageKey: briefCtx?.voyageKey || '', inspector: briefCtx?.inspector || '', _utterAt: ask.at || 0 }); }
    catch (e) { console.warn('[미르 대화] 기록 실패:', e); fo = null; }
    if (fo && fo.kind === 'act' && fo.act) mirGotoRequest(fo.act);   // 4.40: 미르 [이동] — 자동 가이드를 그 베이로(이 화면 위 VoyagePage 가 꺼내 간다)
    const show = (fo && (fo.line || fo.confirm || (fo.chips && fo.chips.length))) ? fo : null;
    setMirFollow(show);
    if (show && !parsed?.briefingQuery) {
      const more = show.confirm || show.line;
      if (more) { try { speak(String(more).replace(/\p{Extended_Pictographic}/gu, '').replace(/[«»]/g, ' ').trim(), { conversational: true, append: true }); } catch (e) { /* 소리 꺼짐 */ } }
    }
  }, [answer, q, ask]);   // eslint-disable-line react-hooks/exhaustive-deps — 접수 하나에 한 번
  // 2.05 (검수사 «제질문은 FR 실위치를 물어봤습니다» · «그냥 FR 정보 알려줘 하면 다알려주고»):
  //   결과 컨(≤12)의 사진(데미지·메일 사진 — 씰 위치·FR 고정 등)을 답 아래 썸네일로. 탭하면 크게.
  const [photoView, setPhotoView] = useState(null);
  const resultPhotos = useMemo(() => {
    try {
      const ph = briefCtx?.photos; if (!ph) return [];
      // 2.05-01: 데미지·수화물 버튼 답은 결과(results)가 아니라 항차 전체 기준 — 그 컨들 사진을 띄운다
      let cns;
      if (parsed?.dmgQuery) cns = new Set(Object.values(ph).filter((p) => p && p.type === 'damage' && p.cn).map((p) => String(p.cn).toUpperCase()));
      else if (parsed?.luggQuery) cns = new Set(containers.filter((c) => c.lugg).map((c) => String(c.cn || '').toUpperCase()));
      else {
        if (!results.length || results.length > 12) return [];
        cns = new Set(results.map((c) => String(c.cn || '').toUpperCase()).filter(Boolean));
      }
      if (!cns.size) return [];
      return Object.values(ph).filter((p) => p && (p.type === 'damage' || p.type === 'mailPhoto') && cns.has(String(p.cn || '').toUpperCase()))
        .sort((a, b) => (a.ts || 0) - (b.ts || 0));
    } catch (e) { return []; }
  }, [briefCtx, results, parsed, containers]);
  if (!ask) return null;
  const hints = [];
  if (answer) {
    hints.push(...[...String(answer).matchAll(/"([^"]{2,14})"\s*[으로]*로?\s*상세 확인/g)].map(m => m[1]));
    [['❄', '리퍼'], ['🩻', '엑스레이'], ['☣', '위험물'], ['⊞', 'FR'], ['△', 'OT'], ['🛢', '탱크'], ['📐', 'OOG'], ['📷', '데미지'], ['🧳', '수화물'], ['⚡', '긴급']]   // 2.05-01
      .forEach(([emo, h]) => { if (String(answer).includes(emo + ' ')) hints.push(h); });
  }
  const uniq = [...new Set(hints)];
  return (
    <div className="bg-ink-900 border border-emerald-700/60 rounded-btn p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div className="text-xxs text-emerald-300 font-bold">💬 «{q}»</div>
        <button onClick={() => setAsk(null)} className="text-dim-400 hover:text-dim-200 text-xxs font-bold">✕ 닫기</button>
      </div>
      {answer ? (
        <>
        <div className="text-sm text-dim-100 whitespace-pre-wrap leading-relaxed mono">{answer}</div>
        {/* 3.68 [mirThread]: 답 뒤 한 마디 — 얼버무린 답이면 확인 질문, 강한 답이면 다음 제안 + 칩(누르면 그 말을 그대로 접수). 끝은 검수사가. */}
        {mirFollow && (
          <div className="pt-2 border-t border-emerald-800/60" data-mir-follow="1">
            {(mirFollow.confirm || mirFollow.line) ? <div className={`text-sm ${mirFollow.confirm ? 'text-amber-200' : 'text-emerald-200'}`}>{mirFollow.confirm ? '❓ ' : '🐱 '}{mirFollow.confirm || mirFollow.line}</div> : null}
            {mirFollow.chips && mirFollow.chips.length > 0 && (
              <div className="mt-1.5 flex gap-1.5 flex-wrap">
                {mirFollow.chips.map((ch) => (
                  <button key={ch} type="button" onClick={() => { try { stopSpeak(); } catch (e) { /* */ } setAsk(a => ({ q: ch, stack: [...(a?.stack || []), a?.q].filter(Boolean), at: Date.now() })); }} className="px-3 py-1.5 rounded-pill bg-emerald-900/60 border border-emerald-600 text-emerald-100 text-sm font-bold">{ch}</button>
                ))}
              </div>
            )}
          </div>
        )}
        {gangGs ? <GangStrip gs={gangGs} /> : null}
        {resultPhotos.length > 0 && (
          <div className="pt-1">
            <div className="text-2xs font-black text-orange-300 mb-1">📷 사진 {resultPhotos.length}장 — 탭하면 크게 (씰 위치·고정 상태 등)</div>
            <div className="flex gap-1.5 flex-wrap">
              {resultPhotos.map((p) => (
                <button key={p.ts} onClick={() => setPhotoView(p)} className="text-left">
                  <img src={p.data} alt="" className="w-16 h-16 object-cover rounded border border-orange-700" />
                  <div className="text-3xs text-dim-300 w-16 truncate">{p.label || (p.type === 'damage' ? '데미지' : '메일')}</div>
                </button>
              ))}
            </div>
          </div>
        )}
        {photoView && (
          <div className="fixed inset-0 z-[200] bg-black/90 flex flex-col items-center justify-center p-3 gap-2" onClick={() => setPhotoView(null)}>
            {[photoView.data, photoView.detailPhoto].filter(Boolean).map((src, i) => (
              <img key={i} src={src} alt="" className="max-h-[70vh] max-w-full rounded-pill border border-line-strong" />
            ))}
            <div className="fixed-white text-xs2 font-bold text-center"><CnText cn={photoView.cn}/> — {photoView.label || ''}<br/>화면을 누르면 닫힙니다</div>
          </div>
        )}
        </>
      ) : onFallback ? (
        // ★ 2.57: 릴레이 안내가 뜨는 조건(onFallback 있음)은 종전 그대로 — 새 갈래는 그 조건이 아닌 null 에만
        <div className="text-xs2 text-dim-300">
          이 질문은 여기서 바로 못 냅니다 — 아래 버튼으로 🚀 작업 시작 탭에서 이어집니다.
          <button onClick={() => { const _q = q; setAsk(null); onFallback(_q); }}
            className="mt-2 w-full py-2.5 rounded-pill bg-amber-700 hover:bg-amber-600 text-amber-100 font-bold text-sm">
            🚀 작업 시작 탭에서 답 보기
          </button>
        </div>
      ) : (
        // ★ 2.57: 모르면 모른다고 한다(화법 규칙 6) — 릴레이 대상도 아닌 null 은 빈 카드 대신 묻는 법을 알려준다
        <div className="text-xs2 text-dim-300">
          무슨 뜻인지 못 알아들었습니다 😿 «FR이 뭐야»(뜻) · «FR 어디»(자리) · «리퍼 몇 대»(대수)처럼 물어봐 주세요
        </div>
      )}
      {(uniq.length > 0 || (ask.stack || []).length > 0) && (
        <div className="flex gap-2 flex-wrap">
          {uniq.map(h => (
            <button key={h} onClick={() => setAsk(a => ({ q: h, stack: [...(a?.stack || []), a?.q].filter(Boolean), at: Date.now() }))}
              className="flex-1 min-w-[110px] py-2.5 rounded-pill bg-amber-700 hover:bg-amber-600 text-amber-100 font-bold text-sm">
              🔍 {h} 보기
            </button>
          ))}
          {(ask.stack || []).length > 0 && (
            <button onClick={() => setAsk(a => {
              const s = [...(a?.stack || [])]; const prev = s.pop();
              return prev ? { q: prev, stack: s, at: Date.now() } : null;
            })}
              className="flex-1 min-w-[110px] py-2.5 rounded-pill bg-ink-800 hover:bg-ink-750 text-dim-100 font-bold text-sm border border-line-strong">
              ← 이전 답으로
            </button>
          )}
        </div>
      )}
    </div>
  );
}
