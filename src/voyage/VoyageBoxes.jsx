// 항차 화면의 주의 상자 한 벌(옛·새가 함께 씀) — 옛 화면은 위 줄에, 새 화면은 «알릴 것» 판에 그린다. departInfo 는 출항 임박 상자가 채운다.
import React from 'react';
import { keySuspectsOf, KEY_DOUBT_TAG } from '../keySlots.js';
import { departAtOf } from '../badgeRule.js';
import { matchPortMis } from '../portMisMatch.js';
import { Thermometer } from 'lucide-react';
import { parsePortMisDateTime, isReeferContainer } from '../utils.js';
import { isChief } from '../staffList.js';
import { isOwnerName } from '../adminGuard.js';
import { reeferTempExempt } from '../utils.js';
import { liveHoldOf, ckBadOf, termFixOf, madeOnlyLeftOf, cancelSuspOf } from '../utils.js';
import DiagnosticsPanel from '../components/DiagnosticsPanel.jsx';
import { openMfnList } from '../mfnList.js';
import VoyageSummaryCard from '../components/VoyageSummaryCard.jsx';
import { diagListRowCount } from '../diagnostics.js';
import KakaoLiveBox from '../components/KakaoLiveBox.jsx';

export default function voyageBoxes(v) {
  const { voyageKey, voyage, inspector, portMisData, pilotForecast, mode, findUi, setNoticeOpen, setDetailC, setShowWorkReport, diagAutoSpeak, setDiagAutoSpeak, diagDismissed, setDiagDismissed, setClosingOpen, _sideCanc, recMap, xrayMap, xraySeals, compMap, containers, reefers, rfUnchecked, setShowReefer, rfSummary, rfSkipShip, diagAlerts, wideFind, markMade } = v;
  let departInfo = null;
   // 5.73: 출항 임박 상자가 채운다 — «알릴 것» 줄이 같은 판정을 쓴다
      /* ★ 5.23-06: 터미널 반영 보류 — 수집기(MailPilot 2.55-02)가 이 배 리스트·시프팅 목록·선박 EDI 어디에도 없는 컨을 완료에 쓰지 않고 남긴 것.
           시프팅 대신 내려온 컨이면 MCAP 634N(2026-09-06)처럼 시프팅 목록에서 맞바꿈으로 정리한다(양하 리스트에 넣지 않는다 — 앱지침서 §5-1B). */
  const boxLiveHold = (() => {
        const lh = liveHoldOf(voyage, mode);
        if (!lh) return null;
        const keyLeft = mode === 'discharge' ? [...keySuspectsOf(voyage).doubts].filter((cn) => lh.cns.includes(cn)) : [];   // 5.64: 규격을 몰라 아직 못 가린 컨
        return (
          <div className="w-full mb-2 px-3 py-2 rounded-pill border border-amber-500/70 bg-amber-950/40 text-left" data-live-hold={lh.n}>
            <div className="text-sm font-black text-amber-200">⚠ 터미널 완료 {lh.n}대 반영 보류{lh.whole ? ' — 터미널 자료 전체' : ''}</div>
            <div className="text-xxs text-amber-100/80 mt-0.5">
              {lh.whole
                ? `터미널 ${lh.total}대 가운데 이 배 컨이 거의 없어 다른 기항 자료로 보고 쓰지 않았습니다. 수집기 쪽 기항 고르기를 확인해야 합니다.`
                : `이 배 리스트·시프팅 목록·선박 EDI 어디에도 없는 컨이라 완료에 쓰지 않았습니다. 시프팅 대신 내려온 컨이면 시프팅 목록에서 맞바꿈으로 정리합니다(양하 리스트에는 넣지 않음).`}
            </div>
            {mode === 'discharge' && !lh.whole && keyLeft.length > 0 && <div className="text-xs text-yellow-200 mt-1 font-black break-keep" data-key-doubt={keyLeft.join(',')}>🔑 {KEY_DOUBT_TAG} — 자료에 없는 20피트 빈 컨이면 키자리 컨입니다. 다시 실어야 합니다. {keyLeft.join(' ')}</div>}{/* 5.64 */}
            {lh.cns.length > 0 && <div className="text-xxs text-amber-100 mt-0.5 font-mono break-all">{lh.cns.slice(0, 30).join(' ')}{lh.cns.length > 30 ? ` … 외 ${lh.cns.length - 30}대` : ''}</div>}
          </div>
        );
      })();
      /* ★ 5.39: 검산 틀림 — 리스트·EDI 가 들어올 때 검산(ISO 6346)이 틀린 번호는 세는 컨으로 받지 않았다(§5.3-B). 번호만 보이고 끝자리를 고친 번호는 보이지 않는다. */
  const boxCkBad = (() => {
        const cb = ckBadOf(voyage, mode);
        if (!cb) return null;
        return (
          <div className="w-full mb-2 px-3 py-2 rounded-pill border border-rose-500/70 bg-rose-950/40 text-left" data-ck-bad={cb.n}>
            <div className="text-sm font-black text-rose-200">⛔ 검산 틀림 {cb.n}대 — {cb.cns.slice(0, 6).join(' ')}{cb.n > 6 ? ` … 외 ${cb.n - 6}대` : ''}</div>
            <div className="text-xxs text-rose-100/80 mt-0.5">리스트·EDI 에 검산이 틀린 컨번호가 와서 세는 컨에서 뺐습니다. 그 자리에 실린 컨이 리스트에 있으면 그 컨이 맞는 컨입니다. 실물이 오갔으면 MGN·MFN 으로 처리합니다.</div>
            <div className="text-xxs text-rose-100 mt-0.5 font-mono break-all">{cb.rows.slice(0, 20).map((r) => `${r.cn}(${r.src || '자료'})`).join(' ')}</div>
          </div>
        );
      })();
      /* ★ 5.39: 제작컨만 남음 — 터미널 자료에 완료가 오지 않는 제작컨(SAWTBP…). 부수석 이상이 한 번 눌러 완료로 적는다(앱이 스스로 적지 않는다). */
  const boxMade = (() => {
        const mo = madeOnlyLeftOf(voyage, mode);
        if (!mo) return null;
        const canMark = isChief(inspector) || isOwnerName(inspector);
        const t = new Date(mo.lastAt), hm = `${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')} ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
        return (
          <div className="w-full mb-2 px-3 py-2 rounded-pill border border-amber-500/70 bg-amber-950/40 text-left" data-made-left={mo.n}>
            <div className="text-sm font-black text-amber-200">⚠ 제작컨 {mo.n}대 — 터미널 기록 없음, 수기 확인</div>
            <div className="text-xxs text-amber-100/80 mt-0.5">제작컨은 터미널 자료에 완료가 오지 않습니다. 남은 컨이 제작컨뿐입니다 — 수기 기록(기록지·마감텔리)으로 확인해 주세요.</div>
            <div className="text-xxs text-amber-100 mt-0.5 font-mono break-all">{mo.cns.join(' ')}</div>
            {canMark && (
              <button type="button" className="mt-1 px-3 py-1 rounded bg-amber-600 text-white text-xs font-black" data-made-mark={mo.n}
                onClick={() => markMade(mo, hm)}>수기 확인 — {mo.n}대 완료로 적기</button>
            )}
          </div>
        );
      })();
      /* ★ 5.39-01: 캔슬 의심 — 터미널 계획에도 최신 리스트에도 없는 옛 EDI 번호(대수에서 뺌 · 완료 기록 있는 번호는 남김). 검수사 2026-12-05 17:53. */
  const boxCancelSusp = (() => {
        const cs = cancelSuspOf(voyage, mode);
        if (!cs) return null;
        return (
          <div className="w-full mb-2 px-3 py-2 rounded-pill border border-amber-500/70 bg-amber-950/40 text-left" data-cancel-susp={cs.n}>
            <div className="text-sm font-black text-amber-200">⚠ 계획·리스트에 없음(캔슬 의심) {cs.n}대 — {cs.cns.slice(0, 6).join(' ')}{cs.n > 6 ? ` … 외 ${cs.n - 6}대` : ''}</div>
            <div className="text-xxs text-amber-100/80 mt-0.5">터미널 선적 계획과 최신 리스트 어디에도 없는 EDI 번호라 대수에서 뺐습니다. 실제로 실리면 MFN 으로 처리합니다.</div>
            <div className="text-xxs text-amber-100 mt-0.5 font-mono break-all">{cs.rows.slice(0, 20).map((r) => `${r.cn}${r.pos ? `(${r.pos})` : ''}`).join(' ')}</div>
          </div>
        );
      })();
      /* ★ 5.39: 터미널 자료로 EDI 고침 — 검수사 2026-12-05 09:49 «두터미널 자료로 EDI를 다시 생성합니다». 원래 EDI 번호를 같이 보인다. */
  const boxTermFix = (() => {
        const tf = termFixOf(voyage, mode);
        if (!tf) return null;
        return (
          <div className="w-full mb-2 px-3 py-2 rounded-pill border border-cyan-500/60 bg-cyan-950/30 text-left" data-term-fix={tf.n}>
            <div className="text-sm font-black text-cyan-200">🛠 터미널 자료로 EDI 고침 {tf.n}대{tf.moved ? ` · 터미널 자리로 ${tf.moved}칸` : ''}</div>
            <div className="text-xxs text-cyan-100 mt-0.5 font-mono break-all">{tf.rows.slice(0, 20).map((r) => `${r.from || '?'}→${r.cn}`).join(' ')}{tf.n > 20 ? ` … 외 ${tf.n - 20}대` : ''}</div>
          </div>
        );
      })();
      /* ★ 5.29: 카톡 방 글 — 수집기(MailPilot 2.56)가 열린 카톡 창에서 읽어 voyages/{키}/kakao 에 둔다. */
  const boxKakao = (
      <KakaoLiveBox voyage={voyage} inspector={inspector} />
      );
      /* ★ 5.18: 확정전 플랜 — 수집기(MailPilot 2.53)가 보낸메일함의 PRE PLAN 을 읽어 loading/prePlan 에 판정을 둔다.
           검수사 2026-11-21 «컨펌중인 플랜을 먼저 적용해서 예상을 할수있게 하고 받은 메일함에 확정 플랜이 오면 확정을 마무리» · «확정전으로 표기 바랍니다».
           pending = 사무실이 보낸 새 판을 지금 그린다(본선·터미널 확정 전) · pending_pdf = 고친 판이 PDF 뿐이라 플랜은 앞 판(재컨펌 요청 중) · confirmed = 표시 없음. */
  const boxPrePlan = mode === 'loading' && (() => {
        const pp = voyage?.loading?.prePlan;
        const stt = pp && pp.state;
        if (stt !== 'pending' && stt !== 'pending_pdf') return null;
        const d = pp.at ? new Date(pp.at) : null;
        const when = d ? `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : '';
        return (
          <div className="w-full mb-2 px-3 py-2 rounded-pill border border-amber-500/70 bg-amber-950/40 text-left" data-preplan={stt}>
            <div className="text-sm font-black text-amber-200">📝 선적 예정{stt === 'pending_pdf' ? ' — 재컨펌 요청 중' : ''}</div>
            <div className="text-xxs text-amber-100/80 mt-0.5">
              {stt === 'pending'
                ? `사무실이 보낸 «${pp.subj || 'PRE PLAN'}»(${when}) 판으로 그립니다. 선사나 일항사(C/O)의 확인 메일이 오면 «선적 예정» 표기가 없어집니다.`
                : `«${pp.subj || 'PRE PLAN'}»(${when}) 고친 판이 PDF 라 지금 플랜은 앞 판입니다. 터미널 확정 EDI 가 오면 바뀝니다.`}
            </div>
          </div>
        );
      })();
      /* V9.17: 출항 임박 마감 경고 — ETD 2시간 전인데 미완·X-RAY·리퍼 온도가 남아 있으면 붉은 배너.
          데이터(ETD·미완 판정)는 전부 있었는데 능동 경고가 0이었다(전면 점검 §6). */
  const boxDepart = (() => {
        try {
          const info = voyage?.info || {};
          //  ★ 2.78: 콜사인+IMO 손매칭 → 베이매트릭스 신원(공용 매처 한 벌).
          //    콜사인이 비면 여기도 조용히 null 이라 출항 임박 경고가 아예 안 떴다.
          //  ★ 5.17-01: 출항 시각은 홈 카드와 같은 한 벌(badgeRule.departAtOf) — 도선 예보 출항 → PORT-MIS 신고, 작업창 안·작업 시작 뒤만.
          //    PORT-MIS 만 보던 때는 최초 신고 출항(11-21 08:00)이 남아 작업 시작(10:00)도 전인 PCSZ 2635E 에 «출항 59분 전» 이 떴다.
          const pm = matchPortMis(portMisData, info);
          const pf = (pilotForecast || {})[String(info.vsl || '').toUpperCase()] || null;
          const _pd = String(info.planDate || '');
          const _pEta = _pd ? parsePortMisDateTime(_pd.split('~')[0].trim()) : null;
          const _pEtd = _pd.includes('~') ? parsePortMisDateTime(_pd.split('~')[1].trim()) : null;
          //  선석배정(작업일시)이 없는 항차는 띄우지 않는다 — 같은 선박 다른 항차(미리 등록된 다음 항차)에 지금 기항의 도선·PORT-MIS 출항이 붙는다(감사 지적).
          if (_pEta == null && _pEtd == null) return null;
          const dp = departAtOf({
            planEta: _pEta,
            planEtd: _pEtd,
            pfArr: pf ? parsePortMisDateTime(pf.nextArr) : null, pfDep: pf ? parsePortMisDateTime(pf.nextDep) : null,
            pmEta: pm ? parsePortMisDateTime(pm.eta) : null, pmEtd: pm ? parsePortMisDateTime(pm.etd) : null,
          });
          if (!dp) return null;
          const etd = dp.at;
          const left = etd - Date.now();
          if (left <= 0 || left > 2 * 3600000) return null;
          const undone = containers.filter(c => !compMap[c.cn]).length;
          const xrayPend = mode === 'discharge' ? Object.keys(xrayMap || {}).filter(cn => !(xraySeals || {})[cn]?.seal).length : 0;
          const rfMiss = rfSkipShip ? 0 : containers.filter(c => isReeferContainer(c) && !reeferTempExempt(c) &&   // 3.60-10: 리퍼 한 벌 · 3.70-01: 수화물도 뺀다(판정 한 벌)
            (c.fe === 'F' || !c.fe) && (!c.tmp || String(c.tmp).trim() === '')).length;
          if (!undone && !xrayPend && !rfMiss) return null;
          const mins = Math.round(left / 60000);
          const parts = [];
          if (undone) parts.push(`미완 ${undone}대`);
          if (xrayPend) parts.push(`X-RAY 미처리 ${xrayPend}대`);
          if (rfMiss) parts.push(`리퍼 온도 미입력 ${rfMiss}대`);
          departInfo = { mins, parts, line: `출항 ${mins >= 60 ? `${Math.floor(mins / 60)}시간 ${mins % 60}분` : `${mins}분`} 전 — ${parts.join(' · ')}` };
          return (
            <button onClick={() => setClosingOpen(true)}
              className="w-full mb-3 bg-red-950/70 border-2 border-red-600 rounded-pill px-3 py-2.5 text-left active:scale-[0.99]">
              <div className="text-sm2 font-black text-red-200">
                🚨 출항 {mins >= 60 ? `${Math.floor(mins / 60)}시간 ${mins % 60}분` : `${mins}분`} 전 — {parts.join(' · ')}
              </div>
              <div className="text-xxs text-red-300/80 mt-0.5">탭하면 마감 점검이 열립니다</div>
            </button>
          );
        } catch (e) { console.warn('[출항 임박 배너] 계산 실패', e); return null; }
      })();
      /*  3.25: 리퍼 온도 — **큰 화면 대신 상단 한 줄.** 검수사 확정 2026-09-07
           «상단에 리퍼 검수여부를 알림으로 작게 보여주고 완료시 다시 한번 묻는걸로 대치»
           작업을 막지 않는다. 누르면 그때 자세히 본다. */
  const boxReefer = !_sideCanc && !rfSkipShip && rfSummary.total > 0 && (
        <button onClick={() => setShowReefer(true)}
          className={'w-full mb-2 px-3 py-2 rounded-pill text-left flex items-center gap-2 border '
            + (rfSummary.tone === 'ok'  ? 'bg-emerald-900/25 border-emerald-700/40'
             : rfSummary.tone === 'gap' ? 'bg-amber-900/25 border-amber-600/40'
             :                            'bg-amber-900/30 border-amber-500/50')}
          style={{ minHeight: 40 }}>
          <Thermometer className={'w-4 h-4 shrink-0 ' + (rfSummary.tone === 'ok' ? 'text-emerald-300' : 'text-amber-300')} />
          <span className={'text-xs2 font-bold ' + (rfSummary.tone === 'ok' ? 'text-emerald-100' : 'text-amber-100')}>
            {rfSummary.headline}
          </span>
          {rfSummary.tone !== 'ok' && (
            <span className="text-xxs text-dim-300 ml-auto shrink-0">
              {rfSummary.nNoBase ? '리스트를 기다립니다' : rfSummary.nUnverified ? '작업 중에 채웁니다' : '눌러서 보기'}
            </span>
          )}
        </button>
      );
      /* M5.0: 항차 요약 카드 — 진입 시 즉시 상황 파악 */
  const boxSummary = <>{!_sideCanc && <VoyageSummaryCard voyage={voyage} mode={mode} voyageKey={voyageKey} rfSkip={rfSkipShip}
        reeferCheck={reefers.length > 0
          ? { total: reefers.length, unchecked: rfSkipShip ? 0 : rfUnchecked, onOpen: () => setShowReefer(true) }   // 1.86: rfSkip 배는 미확인 배지 끔
          : null} />}</>;
      /* M5.1 G: 작업 보고 + 마감 점검 두 큰 버튼 */
  const boxWork = (
      <div className="grid grid-cols-2 gap-3 mb-4">
        <button onClick={() => setShowWorkReport(true)}
          className="pop-btn pop-green">
          📤 작업 보고
        </button>
        <button onClick={() => setClosingOpen(true)}
          className="pop-btn pop-amber">
          🏁 마감 점검
        </button>
      </div>
      );
      /* V9.15: 진단 경고는 탭 바 위(눈에 띄어야 하는 경고) — PORT-MIS 카드는 탭 본문 아래로 내림(전면 점검 2-1) */
      /* M3.5.4: 자동 진단 경고 패널 */
  const boxDiag = (diagAlerts.length > 0 || (!diagDismissed && (containers || []).length > 0)) && (   /* 4.22: 경고가 없으면 «이상없음 (세관 코드 OKY)» 한 줄 */
        <div className="mb-3">
          <DiagnosticsPanel
            showOk
            listRows={diagListRowCount(recMap)}   /* 4.22: 비교한 리스트·세관 행 — 0 이면 OKY 대신 «비교할 리스트 없음» */
            alerts={diagAlerts}
            autoSpeak={diagAutoSpeak} onceKey={findUi ? `${voyageKey}|${mode}` : ''}
            onToggleSpeak={() => setDiagAutoSpeak(v => !v)}
            onDismiss={() => setDiagDismissed(true)}
            onOpenContainer={(cn) => {
              const c = (containers || []).find(x => x.cn === cn);
              if (c) { setDetailC(c); if (wideFind) setNoticeOpen(false); }   // 컴 [찾기]의 상세는 오른쪽 칸 — 판이 가리지 않게 닫는다
            }}
            onOpenMfnList={() => openMfnList(voyage.discharge?.mfnList, voyageKey, voyage.info, inspector, voyage)}   /* 4.58: 주의 박스 MFN 그룹의 «MFN 목록 출력» */
          />
        </div>
      );
  return { departInfo, boxLiveHold, boxCkBad, boxMade, boxCancelSusp, boxTermFix, boxKakao, boxPrePlan, boxDepart, boxReefer, boxSummary, boxWork, boxDiag };
}
