// 관리앱 화면(#/owner) — 소유자 전용. 아래 탭 «출입 · 인원 관리 · 활동 · 비용 · 기타»(«인원 관리»는 쓰던 창을 위에 띄운다). 첫 화면 «출입»은 맨 위 [검수앱 사람 | 콘앱 기기] 전환 — 각 쪽에 그 앱의 사용 요청(승인·거부)·사용자(사용 기기) 칩·급할 때 직접 열기
//   4.63 — 수석 화면·검수 화면과 분리된 «👑 소유자 메뉴»(교대 시각 · 활동 로그 · AI 비용 · 인원 관리 · 위험 구역).
//   5.42 — 검수사 2026-12-06 17:07 «제가 관리하는 인원관리 활동관리 접속기록등 차단.허용.막기.열기 한눈에 들어 오지 않습니다.» · 17:35 스크롤 없는 한 화면 ·
//          17:46 «제가 막아논 사람들은 안보여줘도 됩니다. 사용자만 보여주시고» · 17:50 «요청화면에 승인 거부 버튼을 만들어주세요» · «급한일이 있을때 열어주어야 할 경우도 있을것입니다».
//   5.43 — 검수사 2026-12-06 23:56 «콘앱도 지금 관리처럼 해주시고 검수앱에 고현석 안용준은 퇴사자 입니다. 그런데 퇴사자 명단에도 안보입니다. 그외 활동탭과 비용탭 기타탭도 바뀐게 없는듯 합니다.» ·
//          00:10 «활동에서 막힌뒤 들오려고 한사람은 없어도 됩니다. … 콘앱도 검수앱 사용자의 누가 썼나처럼 … 선박별인원을 표기 합니다. 비용은 지금 보여주신대로 . 기타는 위험구역은 없애 주세요» ·
//          00:11 «바뀐뒤 들러올려고 하는사람은 이제 요청서로 대신합니다.» · 00:14 «시험자료삭제는 이제 없어도 됩니다. 클로드의 시험장이 대신 합니다.»
//          없앤 것 — 위험 구역(모든 작업 보고 삭제 단추·확인창 · firebase 함수는 남김) · 활동의 막힌 뒤 시도 · 콘앱 많이 연 배 막대 · 화면의 시도 횟수 · 관리앱에서 인원 관리 창을 여는 길(5.55 에 아래 탭 줄로 되돌렸다).
//          «출입»의 말은 열림/막힘 · [열기]/[막기] · [승인]/[거부] 뿐이다. 요청 판정은 useReq.js 한 벌(헤더 👑 숫자와 같은 답), 기기·활동 집계는 ownerBoard.js 한 벌, 권한·막기·인원 저장은 useStaffActions 한 벌.
//   5.44 — 요청 기록 보관(use_req_log): 대기 줄에 «N번째 요청 · 거부 M번» · 요청 칸 아래 «처리한 요청 N건» 판 · 승인받았던 사람·기기를 [막기] 하면 그때의 요청서를 보이고
//          [약속 위반으로 막기]·[그냥 막기](검수사 2026-12-07 03:49·03:51). 기록은 «출입»을 열 때 한 번 읽는다(구독 없음 · 처리·막기 뒤 다시 한 번).
//          5.43 검수 다음 판 후보 — ① 허가 목록을 못 읽었으면 막힌 기기 목록·[열기]를 잠근다 ⑥ 자정을 넘겨 [새로 고침]하면 날 창을 다시 잡는다.
//   5.55 — 검수사 2026-12-14 «인원관리를 그곳에서 빼서 관리앱안에 넣어 주시면 됩니다» — 헤더 ⋮ 메뉴의 [인원 관리]를 아래 탭 줄로 옮겼다. 작업 화면 위에 덮어 띄울 때(over)는
//          [🚢 검수앱] 자리가 [✕ 작업으로]가 되고 앱 본문 여백(data-owner-fill)을 건드리지 않는다. 폰 뒤로가기는 맨 위 판 하나만 닫는다(backHandler.useBackLayer).
//   읽기 — 첫 화면(검수앱 사람)은 요청 목록 구독 하나와 콘앱 허가 목록 한 번 읽기뿐. 접속 기록(30일)은 «콘앱 기기»·«활동»·«비용»을 처음 열 때 한 번, 활동 기록(7일)은 «활동»을 처음 열 때 한 번(구독 없음).
import React, { useMemo, useState, useEffect, useCallback, useLayoutEffect, useRef } from 'react';
import { fbGetActivityDays, fbCleanupActivityLog, fbGetAccessLog, fbCleanupAccessLog, fbSubscribeUseReqs, fbApproveUseReq, fbRejectUseReq, fbGetConeAllow, fbGetUseReqLog, fbCutUseReq, fbRetryUseReqLogFix } from '../firebase.js';
import { isOwnerName, isAdminName } from '../adminGuard.js';
import { allStaffNames, compareStaff, displayRole, isChief, isTester, HIDDEN_STAFF } from '../staffList.js';
import { USE_REQ_TEXT, pendingUseReqs, gatePeople, retiredPeople, useReqCountsOf, useReqCountText, useReqHistory, lastOkUseReq, useReqWasCutText } from '../useReq.js';   // 5.42: 사용 요청 판정 한 벌 · 5.43 퇴사자 목록 · 5.44 요청 기록
import { UseReqHistorySheet, BlockAskSheet } from '../components/UseReqHistory.jsx';   // 5.44: 처리한 요청 판 · 다시 막기 판
import { fmtConeDev } from '../coneAllow.js';
import { coneDevBoard, ownerDayKeys, OWNER_LOG_DAYS, OWNER_ACT_DAYS, fmtDayMD } from '../ownerBoard.js';   // 5.43: 콘앱 기기·활동 집계 한 벌
import { summarizeUsage, usageKindLabel, fmtBytes } from '../accessLog.js';   // 5.08 다운로드 사용량 요약(비용 탭 막대)
import useStaffActions from '../useStaffActions.js';   // 5.42: 막기·열기·권한·퇴사·인원 저장 한 벌(인원 관리 창과 같이 쓴다)
import AiCostPanel from '../components/AiCostPanel.jsx';   // AI 비용 — 큰 숫자 카드 · [설명 보기] 뒤에 표·Console 맞대기
import ConeAllowAsk from '../components/ConeAllowAsk.jsx';   // 5.38: 콘앱 막힌 화면 QR 을 소유자 폰으로 찍으면 맨 위에 뜨는 «이 폰을 열까요?» 카드
import ConeDevList, { ConeChip, ConeDevSheet, useConeDevSave } from '../components/ConeDevList.jsx';   // 5.43: 콘앱 기기 칩·판·급할 때 막힌 기기
import DbReqPanel from '../components/DbReqPanel.jsx';   // 5.56 DB 출입증 사용 요청
import GoogleOwnerBar from '../components/GoogleOwnerBar.jsx';   // 5.57 관리앱 입구 — 주인 일은 검수사 구글 계정으로만
import OwnerActivity from '../components/OwnerActivity.jsx';   // 5.43: «활동» 세 칸
import OwnerEtc, { RetiredSheet } from '../components/OwnerEtc.jsx';   // 5.43: «기타» 타일 여섯 · 퇴사자 판
import { C, BTN_LINE, BackLayer, GateNotice, Seg, Head } from '../components/ownerUi.jsx';
import { useBackLayer } from '../backHandler.js';
import { lazyScreen } from '../lazyScreen.jsx';
const StaffManagerModal = lazyScreen('인원 관리', () => import('../components/StaffManagerModal.jsx'));   // 4.89: 처음 열 때 받는다 · 5.55: App 에서 옮겨 옴

const TABS = [['gate', '출입'], ['staff', '인원 관리'], ['act', '활동'], ['cost', '비용'], ['etc', '기타']];   // staff 는 탭이 아니라 창을 여는 문 — 보던 탭은 그대로 남는다
const okText = (m) => /^✅|주었습니다|거두었습니다/.test(String(m));

export default function OwnerPage(props) {
  const { inspector, onGoHome } = props;
  const owner = isOwnerName(inspector);   // 소유자가 아니면 아무것도 읽지 않고 안내만 그린다
  if (!owner) {
    return (
      <div className="max-w-3xl mx-auto px-3 py-16 text-center text-dim-400" data-owner-denied="1">
        <div className="text-5xl mb-4">🔒</div>
        <div className="text-lg font-bold text-dim-100 mb-1">소유자 전용</div>
        <div className="text-sm mb-5">관리앱은 소유자만 열 수 있습니다.</div>
        <button onClick={onGoHome} className="px-4 py-2 bg-ink-800 hover:bg-ink-750 rounded text-dim-100 font-bold">홈으로</button>
      </div>
    );
  }
  return <OwnerBody {...props} />;
}

//  이름 칩 — 한 줄 네 명. 소유자는 금색, 열린 사람은 초록, 막힌 사람은 빨강
function NameChip({ p, blocked, onPick }) {
  const line = p.owner ? C.Y : blocked ? C.R : C.G;
  const bg = p.owner ? C.YB : blocked ? C.RB : C.GB;
  return (
    <button type="button" onClick={() => onPick(p.name)} data-gate-chip={p.name} data-gate-state={p.owner ? 'owner' : blocked ? 'blocked' : 'open'}
      style={{ height: 44, borderRadius: 10, border: `2px solid ${line}`, background: bg, color: '#ffffff', fontSize: 16, fontWeight: 700, padding: 0, minWidth: 0, overflow: 'hidden', whiteSpace: 'nowrap' }}>{p.name}</button>
  );
}

//  권한 스위치 한 줄 — 누르는 자리는 44px, 보이는 스위치는 34px
function PermRow({ label, on, fixed, note, busy, onFlip }) {
  return (
    <div className="flex items-center" style={{ minHeight: 46, gap: 10, borderTop: `1px solid ${C.SEP}` }} data-gate-perm={label}>
      <div className="flex-1 min-w-0" style={{ fontSize: 15, color: C.FG }}>{label}{note ? <span style={{ fontSize: 12, color: C.DIM }}> · {note}</span> : null}</div>
      <button type="button" role="switch" aria-checked={!!on} aria-label={`${label} 권한 바꾸기`} disabled={fixed || busy} onClick={onFlip}
        style={{ flex: 'none', width: 56, height: 44, border: 0, padding: 0, background: 'transparent', display: 'flex', alignItems: 'center', opacity: fixed || busy ? 0.5 : 1 }}>
        <span aria-hidden="true" style={{ display: 'block', width: 56, height: 34, borderRadius: 17, position: 'relative', background: on ? '#4c9aff' : C.LINE }}>
          <span style={{ position: 'absolute', top: 2, left: on ? 24 : 2, width: 30, height: 30, borderRadius: 15, background: '#ffffff' }} />
        </span>
      </button>
    </div>
  );
}

//  이름 칩을 누르면 아래에서 올라오는 판 — 큰 [막기]/[열기] · 권한 스위치 넷 · 퇴사 처리 · 접속 기록 지우기
function PersonSheet({ p, blocked, act, onClose, onBlock }) {   // 5.44 onBlock = 열린 사람 [막기] — 승인받았던 사람이면 관리앱이 그때의 요청서를 먼저 보인다
  useBackLayer(onClose);
  const n = p.name;
  const isAdm = isAdminName(act.guardInfo, n);
  const isDev = !!act.devAccess[n];
  const isMx = act.matrixEditors.includes(n);
  const isTst = isTester(n);
  const isExe = !!(act.execView && act.execView[n]);   // 5.54 임원진 자격
  const line = p.owner ? C.Y : blocked ? C.R : C.G;
  const online = !!act.inspectorMap[n];
  return (
    <div className="fixed inset-0 z-[46] flex flex-col justify-end" style={{ background: 'rgba(0,0,0,0.55)' }} data-gate-sheet={n} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="w-full max-w-3xl mx-auto flex flex-col" style={{ background: C.SHEET, color: C.FG, borderRadius: '18px 18px 0 0', borderTop: `4px solid ${line}`, padding: '14px 16px 18px', gap: 6, maxHeight: '92vh', overflowY: 'auto' }}>
        <div className="flex items-center" style={{ gap: 8 }}>
          <div className="flex-1 min-w-0">
            <div style={{ fontSize: 20, fontWeight: 900 }}>{n}</div>
            <div style={{ fontSize: 13, color: C.DIM }} data-gate-sheet-state={p.owner ? 'owner' : blocked ? 'blocked' : 'open'}>{p.inList ? displayRole(n) : '명단에 없음'} · {p.owner ? '소유자' : blocked ? '막힘' : '열림'}</div>
          </div>
          <button type="button" onClick={onClose} data-gate-sheet-close="1" style={BTN_LINE}>닫기</button>
        </div>
        {p.owner ? (
          <div style={{ fontSize: 14, color: C.DIM, padding: '8px 0' }} data-gate-owner-fixed="1">소유자는 늘 열려 있습니다. 막을 수 없습니다.</div>
        ) : (
          <button type="button" disabled={act.offBusy === n} onClick={() => (blocked || !onBlock ? act.handleToggleOff(n) : onBlock(n))} data-gate-toggle={blocked ? 'open' : 'block'}
            style={{ minHeight: 56, borderRadius: 12, border: `1px solid ${blocked ? C.G : C.R}`, background: blocked ? C.GB : C.RB, color: blocked ? C.G : C.R, fontSize: 18, fontWeight: 900, opacity: act.offBusy === n ? 0.5 : 1 }}>
            {act.offBusy === n ? '저장 중…' : blocked ? '열기' : '막기'}
          </button>
        )}
        {p.inList && (
          <>
            <PermRow label="관리자" on={isAdm} fixed={p.owner} note={p.owner ? '소유자 고정' : ''} onFlip={() => (isAdm ? act.handleRevokeAdmin(n) : act.handleGrantAdmin(n))} />
            <PermRow label="개발용" on={isDev} fixed={p.owner} busy={act.devBusy === n} onFlip={() => act.handleToggleDev(n, !isDev)} />
            <PermRow label="매트릭스" on={isMx} busy={act.mxBusy === n} onFlip={() => act.handleToggleMatrix(n, !isMx)} />
            <PermRow label="임원진" on={isExe} fixed={p.owner} note={p.owner ? '' : '조회·출력만 · 관리 화면 없음'} busy={act.execBusy === n} onFlip={() => act.handleToggleExec(n, !isExe)} />
            <PermRow label="테스터" on={isTst} fixed={p.owner || (!isTst && isChief(n))} note={!p.owner && !isTst && isChief(n) ? '수석 권한이 이미 있음' : ''} busy={act.testerBusy === n} onFlip={() => act.handleToggleTester(n)} />
            <div className="flex" style={{ gap: 8, paddingTop: 8, borderTop: `1px solid ${C.SEP}` }}>
              <button type="button" onClick={() => act.handleDeleteStaff(n)} data-gate-retire="1"
                style={{ flex: 1, minHeight: 44, borderRadius: 10, border: '1px solid #5a2a2d', background: 'transparent', color: '#ff9a9a', fontSize: 14 }}>퇴사 처리</button>
              <button type="button" disabled={!online || p.owner} onClick={() => act.handleKickInspector(n)} data-gate-kick="1"
                style={{ flex: 1, minHeight: 44, borderRadius: 10, border: `1px solid ${C.LINE}`, background: 'transparent', color: '#c3ccd6', fontSize: 14, opacity: !online || p.owner ? 0.4 : 1 }}>접속 기록 지우기</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

//  비용 탭 «Firebase 받은 양» — 접속 기록의 usage 줄(5.08)을 날마다 많이 받은 순 막대로. 날 칩으로 고른다(기본 가장 최근 날)
function UsageBars({ acc }) {
  const days = useMemo(() => summarizeUsage(acc.rows || []).slice(0, 7), [acc.rows]);
  const [pick, setPick] = useState('');
  const d = days.find((x) => x.day === pick) || days[0] || null;
  const max = d ? Math.max(1, ...d.top.map((w) => w.bytes)) : 1;
  const box = { background: C.BOX, borderRadius: 12, padding: '10px 12px', color: C.FG };
  return (
    <div className="space-y-2" data-accesslog-usage="1">
      <Head title="Firebase 받은 양" sub="구글 청구서가 정본 · 많이 받은 순" />
      {acc.err && <div style={{ fontSize: 13, color: '#ff9a9a' }}>접속 기록을 읽지 못했습니다 — {acc.err}</div>}
      {acc.rows === null && !acc.err && <div style={{ ...box, fontSize: 13, color: C.DIM }}>읽는 중…</div>}
      {acc.rows !== null && !d && <div style={{ ...box, fontSize: 13, color: C.DIM }}>아직 기록이 없습니다. 5.08 을 받은 기기와 수집기가 받은 양을 5분마다 올립니다.</div>}
      {d && (
        <div style={box}>
          <div className="flex flex-wrap" style={{ gap: 6, marginBottom: 8 }}>
            {days.map((x) => (
              <button key={x.day} type="button" onClick={() => setPick(x.day)} aria-pressed={x.day === d.day} data-accesslog-usageday={x.day}
                style={{ minHeight: 36, padding: '0 10px', borderRadius: 18, border: `1px solid ${x.day === d.day ? C.G : C.LINE}`, background: x.day === d.day ? C.GB : 'transparent', color: x.day === d.day ? C.G : C.SUB, fontSize: 13 }}>{fmtDayMD(x.day)}</button>
            ))}
          </div>
          <div style={{ fontSize: 13, color: C.SUB, marginBottom: 6 }}>{fmtDayMD(d.day)} 합계 <b style={{ color: C.FG }}>{fmtBytes(d.total)}</b> · {d.kinds.map((k) => `${usageKindLabel(k.kind)} ${fmtBytes(k.bytes)}${k.kind === 'collector' ? '' : ` (기기 ${k.devices}대)`}`).join(' · ')}</div>
          <div className="flex flex-col" style={{ gap: 5 }}>
            {d.top.map((w) => (
              <div key={w.who + w.kind} className="flex items-center" style={{ gap: 8 }} data-accesslog-usagekind={w.kind}>
                <div style={{ width: 96, fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 'none' }}>{w.who}</div>
                <div style={{ flex: 1, height: 14, background: C.CELL, borderRadius: 7, minWidth: 30 }}><div style={{ width: `${Math.max(2, Math.round((w.bytes / max) * 100))}%`, height: 14, background: C.BARHI, borderRadius: 7 }} /></div>
                <div style={{ width: 70, fontSize: 12, textAlign: 'right', flex: 'none' }}>{fmtBytes(w.bytes)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
const USAGE_NOTE = (
  <div className="rounded-btn border border-line bg-ink-900 px-3 py-2 text-xs2 text-dim-300">Firebase 받은 양은 받은 본문 바이트를 센 값이라 구글 청구서보다 조금 적습니다. 어느 쪽이 큰지 가리는 용도입니다. 기록은 5.08 을 받은 기기부터 쌓이고 수집기는 합계만 올립니다. 막대는 그날 많이 받은 열 곳까지입니다.</div>
);

//  «출입» 한 화면 높이 — 앱 머리부터 아래 탭 줄 위까지. 칩·목록이 넘치면 그 칸 안에서만 스크롤한다(전환·탭은 늘 보인다).
function useFillHeight(on) {
  const ref = useRef(null);
  const [h, setH] = useState(0);
  useLayoutEffect(() => {
    if (!on) return undefined;
    const calc = () => {
      const el = ref.current;
      if (!el) return;
      const tabs = document.querySelector('[data-owner-tabs]');
      const over = el.closest('[data-owner-over]');   // 5.55: 덮개면 덮개 안 스크롤로 잰다(밑 화면 스크롤은 상관없다)
      const top = el.getBoundingClientRect().top + (over ? over.scrollTop : window.scrollY || 0);
      const v = Math.round((window.innerHeight || 0) - top - (tabs ? tabs.offsetHeight : 56) - 6);
      setH(Math.max(420, v));
    };
    calc();
    window.addEventListener('resize', calc);
    return () => window.removeEventListener('resize', calc);
  }, [on]);
  return [ref, h];
}

//  칩 칸 — 남은 높이를 차지하고, 넘치면 그 칸 안에서만 스크롤한다. 칸 높이는 칩 줄 높이의 배수로 맞춰 반쯤 잘린 칩(가장자리가 아래 단추에 먹히는 칩)이 생기지 않게 한다.
function RowFit({ tag, count, children }) {
  const outer = useRef(null), inner = useRef(null);
  const [h, setH] = useState(null);
  useLayoutEffect(() => {
    const calc = () => {
      const o = outer.current, i = inner.current;
      const grid = i && i.firstElementChild, first = grid && grid.firstElementChild;
      if (!o || !first) { setH(null); return; }
      const gap = 6, pitch = first.offsetHeight + gap, avail = o.clientHeight;
      if (!pitch || !avail || grid.scrollHeight <= avail) { setH(null); return; }
      const rows = Math.max(1, Math.floor((avail + gap) / pitch));
      setH(rows * pitch - gap);
    };
    calc();
    window.addEventListener('resize', calc);
    return () => window.removeEventListener('resize', calc);
  }, [count]);
  return (
    <div ref={outer} className="flex flex-col" style={{ flex: '1 1 auto', minHeight: 50 }}>
      <div ref={inner} data-gate-scroll={tag} style={{ height: h == null ? undefined : h, maxHeight: h == null ? '100%' : undefined, overflowY: 'auto', overscrollBehavior: 'contain' }}>{children}</div>
    </div>
  );
}

function OwnerBody({ over = false, inspector, voyages, onGoHome, onGoChief = null, inspectors = {}, extraStaff = {}, deletedStaff = {} }) {
  const [tab, setTab] = useState('gate');
  const [gateSide, setGateSide] = useState('tally');   // 5.43: [검수앱 사람 | 콘앱 기기]
  const [actSide, setActSide] = useState('tally');     // 5.43: [검수앱 | 콘앱]

  //  «출입»은 폰 세로 한 화면이다 — 그 탭일 때만 앱 본문 아래 여백(pb-20)·바닥글을 접는다(index.css data-owner-fill · 수석 상황판 data-chief-fill 과 같은 방식).
  useEffect(() => {
    if (over) return undefined;   // 5.55: 덮개일 때는 밑에 깔린 작업 화면의 여백을 바꾸지 않는다
    const el = document.documentElement;
    if (tab === 'gate') el.setAttribute('data-owner-fill', '1'); else el.removeAttribute('data-owner-fill');
    return () => el.removeAttribute('data-owner-fill');
  }, [tab, over]);
  const [gateRef, gateH] = useFillHeight(tab === 'gate');
  const [gateNotice, setGateNotice] = useState(null);
  const notify = useCallback((m) => setGateNotice({ kind: okText(m) ? 'ok' : 'err', text: String(m) }), []);
  const act = useStaffActions({ current: inspector, extraStaff, inspectors, words: 'gate', notify });
  const [showStaff, setShowStaff] = useState(false);   // 5.55: 인원 관리 창
  const closeStaff = () => { setShowStaff(false); act.reloadGuard(); };
  const [reqTree, setReqTree] = useState({});
  const [reqErr, setReqErr] = useState('');
  useEffect(() => {
    try { return fbSubscribeUseReqs(inspector, (t) => { setReqTree(t); setReqErr(''); }, (e) => setReqErr(String((e && e.message) || e))); }
    catch (e) { console.warn('[사용 요청] 목록 구독 실패', e); setReqErr(String((e && e.message) || e)); return undefined; }
  }, [inspector]);
  const [coneAllow, setConeAllow] = useState(null);   // null = 아직 못 읽음(빈 목록으로 속이지 않는다)
  const [coneErr, setConeErr] = useState('');
  const loadCone = useCallback(async () => {
    try { setConeAllow(await fbGetConeAllow(inspector)); setConeErr(''); }
    catch (e) { console.warn('[콘앱 기기] 목록 읽기 실패', e); setConeErr(String((e && e.message) || e)); }
  }, [inspector]);
  useEffect(() => { loadCone(); }, [loadCone]);
  //  5.44 — 사용 요청 기록(use_req_log) — «출입»을 열 때 한 번 · 승인·거부·다시 막기 뒤·«처리한 요청» 판을 열 때 다시(구독 없음 · 소유자만)
  const [reqLog, setReqLog] = useState({ tree: null, err: '', busy: false });
  const loadLog = useCallback(async () => {
    setReqLog((x) => ({ ...x, busy: true }));
    try {
      //  02c-3 — 지난번에 못 적은 처리 결과를 먼저 다시 적는다(횟수가 맞게) · 실패는 콘솔(목록에 남아 다음에 또)
      try { const fx = await fbRetryUseReqLogFix(inspector); if (fx.done || fx.left) console.warn(`[사용 요청] 못 적었던 처리 결과 다시 적기 — 적음 ${fx.done} · 남음 ${fx.left}`); }
      catch (e2) { console.warn('[사용 요청] 못 적었던 처리 결과 다시 적기 실패', e2); }
      const tree = await fbGetUseReqLog(inspector); setReqLog({ tree, err: '', busy: false }); return tree;
    }
    catch (e) { console.warn('[사용 요청] 기록 읽기 실패', e); setReqLog((x) => ({ tree: x.tree, err: String((e && e.message) || e), busy: false })); return null; }
  }, [inspector]);
  const logAsked = useRef(false);
  useEffect(() => { if (tab === 'gate' && !logAsked.current) { logAsked.current = true; loadLog(); } }, [tab, loadLog]);

  //  접속 기록 30일 — «콘앱 기기»·«활동»·«비용» 중 처음 여는 곳에서 한 번 읽고 같이 쓴다(구독 없음 · [새로 고침]으로만 다시)
  const [acc, setAcc] = useState({ rows: null, err: '' });
  const [accBusy, setAccBusy] = useState(false);
  const accAsked = useRef(false);
  const loadAcc = useCallback(async (force) => {
    if (accAsked.current && !force) return;
    accAsked.current = true;
    setAccBusy(true);
    try {
      const rows = await fbGetAccessLog(ownerDayKeys(OWNER_LOG_DAYS), inspector);
      setAcc({ rows, err: '' });
      fbCleanupAccessLog(60).catch((e) => console.warn('[접속기록] 정리 실패(무해)', e));
    } catch (e) {
      console.warn('[접속기록] 읽기 실패', e);
      setAcc((a) => ({ rows: a.rows, err: String((e && e.message) || e) }));
    }
    setAccBusy(false);
  }, [inspector]);
  //  활동 기록 7일 — «활동»을 처음 열 때 한 번
  const [actLog, setActLog] = useState({ rows: null, err: '' });
  const [actBusy, setActBusy] = useState(false);
  const actAsked = useRef(false);
  const loadActLog = useCallback(async (force) => {
    if (actAsked.current && !force) return;
    if (!actAsked.current) fbCleanupActivityLog(30);   // 처음 한 번 — 30일 지난 버킷 정리(실패 무해 · fb 함수가 경고 한 줄)
    actAsked.current = true;
    setActBusy(true);
    try { setActLog({ rows: await fbGetActivityDays(OWNER_ACT_DAYS), err: '' }); }
    catch (e) { console.warn('[활동 기록] 읽기 실패', e); setActLog((a) => ({ rows: a.rows, err: String((e && e.message) || e) })); }
    setActBusy(false);
  }, []);
  useEffect(() => {
    if ((tab === 'gate' && gateSide === 'cone') || tab === 'act' || tab === 'cost') loadAcc(false);
    if (tab === 'act') loadActLog(false);
  }, [tab, gateSide, loadAcc, loadActLog]);

  const [busyReq, setBusyReq] = useState('');
  const [sel, setSel] = useState('');           // 판을 띄운 이름
  const [showOff, setShowOff] = useState(false);   // «급할 때» 막힌 사람 목록
  const [showRet, setShowRet] = useState(false);   // 5.43: 퇴사자 판
  const [selDev, setSelDev] = useState('');        // 5.43: 콘앱 기기 판
  const [showHist, setShowHist] = useState(false);   // 5.44: «처리한 요청» 판
  const [blockAsk, setBlockAsk] = useState(null);     // 5.44: 다시 막기 판 { kind, id, line }
  const [blockBusy, setBlockBusy] = useState(false);
  const [showConeOff, setShowConeOff] = useState(false);   // 5.43: «급할 때» 막힌 기기 목록
  const cone = useConeDevSave({ by: inspector, onAllow: setConeAllow, notify: setGateNotice });

  const names = [...allStaffNames()].sort(compareStaff);
  const people = gatePeople(names, act.staffOff, { owner: inspector, hidden: HIDDEN_STAFF, deleted: deletedStaff });
  const retired = retiredPeople(deletedStaff, names, { hidden: HIDDEN_STAFF, owner: inspector });
  const reqs = pendingUseReqs(reqTree, { staffOff: act.staffOff, skip: [inspector, ...HIDDEN_STAFF], roleOf: displayRole, deleted: deletedStaff, coneAllow: coneAllow || undefined });
  const reqT = reqs.filter((q) => q.kind === 'tally'), reqC = reqs.filter((q) => q.kind === 'cone');
  const sideReqs = gateSide === 'cone' ? reqC : reqT;
  const selP = sel ? (people.open.find((p) => p.name === sel) || people.blocked.find((p) => p.name === sel) || null) : null;
  const selBlocked = !!(selP && people.blocked.some((p) => p.name === sel));
  const board = useMemo(() => coneDevBoard(coneAllow || {}, acc.rows || []), [coneAllow, acc.rows]);
  const coneN = coneAllow ? board.allowed.length : null;
  const selDevO = selDev ? board.allowed.find((o) => o.dev === selDev) || null : null;
  const [dayTick, setDayTick] = useState(0);   // 5.44: [새로 고침]마다 날 창을 다시 잡는다 — 화면을 연 채 자정을 넘기면 어제까지의 창에 머물던 것(5.43 검수 ⑥)
  const actDays = useMemo(() => ownerDayKeys(OWNER_ACT_DAYS).slice().reverse(), [dayTick]);   // eslint-disable-line react-hooks/exhaustive-deps
  //  02b-6 — 탭에 들어올 때와 날이 바뀐 것을 알았을 때도 날 창을 다시 잡는다(오늘 포함 그대로). 날이 바뀌면 이미 읽어 둔 접속·활동 기록도 새 창으로 다시 읽는다.
  useEffect(() => { setDayTick((x) => x + 1); }, [tab]);
  const dayKeyRef = useRef(ownerDayKeys(1)[0]);
  useEffect(() => {
    const iv = setInterval(() => {
      const k = ownerDayKeys(1)[0];
      if (k === dayKeyRef.current) return;
      dayKeyRef.current = k;
      setDayTick((x) => x + 1);
      if (accAsked.current) loadAcc(true);
      if (actAsked.current) loadActLog(true);
    }, 60000);
    return () => clearInterval(iv);
  }, [loadAcc, loadActLog]);
  const curLks = useMemo(() => { const out = new Set(); for (const part of Object.values(reqTree || {})) for (const r of Object.values(part || {})) if (r && r.st === 'wait' && r.lk) out.add(r.lk); return out; }, [reqTree]);   // 02b-C: 지금 대기 칸의 기록 줄(그 밖의 결과 없는 줄은 닿지 않은 고아 줄)
  const hist = useMemo(() => (reqLog.tree ? useReqHistory(reqLog.tree, gateSide, { skip: [inspector, ...HIDDEN_STAFF], curLks }) : null), [reqLog.tree, gateSide, inspector, curLks]);
  const actSkip = useMemo(() => [inspector, ...HIDDEN_STAFF], [inspector]);

  const decide = async (q, ok) => {
    if (busyReq) return;
    setBusyReq(q.key); setGateNotice(null);
    try {
      const r = ok ? await fbApproveUseReq(inspector, q.kind, q.id, q.rawKey) : await fbRejectUseReq(inspector, q.kind, q.id, q.rawKey);
      if (!r || !r.ok) setGateNotice({ kind: 'err', text: `${q.title} — ${ok ? '승인' : '거부'}하지 못했습니다. ${(r && r.reason) || '저장 실패'}` });
      else setGateNotice({ kind: 'ok', text: ok ? `${q.title} — 승인했습니다. 지금부터 쓸 수 있습니다.` : `${q.title} — 거부했습니다. 요청서는 다시 써서 보낼 수 있습니다.` });
      if (r && r.ok && (r.logLeft || r.pushLeft)) setGateNotice({ kind: 'err', text: `${q.title} — ${ok ? '승인' : '거부'}했습니다. 다만 ${r.logLeft ? '요청 기록에 결과를 적지 못했습니다' : ''}${r.logLeft && r.pushLeft ? ' · ' : ''}${r.pushLeft ? '결과 알림 표시를 남기지 못해 그 폰에 알림이 가지 않습니다' : ''} — 네트워크를 확인하십시오.` });
      if (ok && q.kind === 'cone') await loadCone();
      await loadLog();   // 5.44: 처리한 요청 판·횟수를 새로
    } catch (e) {
      console.warn('[사용 요청] 처리 실패', e);
      setGateNotice({ kind: 'err', text: `${q.title} — ${ok ? '승인' : '거부'}하지 못했습니다. ${String((e && e.message) || e)}` });
    }
    setBusyReq('');
  };

  //  5.44 — 열린 사람·기기를 [막기] — 승인받았던 요청서가 있으면 그것을 보이고 [약속 위반으로 막기]·[그냥 막기], 없으면 종전대로 한 번 묻고 막는다
  const askBlock = async (kind, id) => {
    setGateNotice(null);
    const tree = await loadLog();
    if (!tree) setGateNotice({ kind: 'err', text: '요청 기록을 읽지 못해 승인받았던 요청서를 확인하지 못했습니다 — 종전대로 [막기]만 묻습니다.' });
    const line = tree ? lastOkUseReq(tree, kind, id) : null;
    if (line) { setBlockAsk({ kind, id, line }); return; }
    if (kind === 'tally') await act.handleToggleOff(id);
    else if (await cone.save(id, false)) setSelDev('');
  };
  const doCut = async (why) => {
    const b = blockAsk;
    if (!b || blockBusy) return;
    setBlockBusy(true);
    const title = b.kind === 'cone' ? `콘앱 기기 ${fmtConeDev(b.id)}` : b.id;
    let done = false;
    try {
      if (b.kind === 'tally') { const r = await act.handleToggleOff(b.id, { noAsk: true }); done = !!(r && r.ok); }
      else done = await cone.save(b.id, false, 'code', { noAsk: true });
      if (done) {
        const c = await fbCutUseReq(inspector, b.kind, b.id, why, b.line.key, b.line);
        setGateNotice(c && c.ok
          ? { kind: 'ok', text: why === 'promise' ? `${title} — 약속 위반으로 다시 막았습니다. 그 화면 위쪽에 그때의 요청서와 까닭이 보입니다. 요청 기록에 남겼습니다.` : `${title} — 막았습니다. 요청 기록에 남겼습니다.` }
          : { kind: 'err', text: `${title} — 막기는 저장했지만 요청 기록에 남기지 못했습니다. ${(c && c.reason) || ''}` });
      }
    } catch (e) {
      console.warn('[사용 요청] 다시 막은 일 기록 실패', e);
      setGateNotice({ kind: 'err', text: `${title} — ${done ? '막기는 저장했지만 요청 기록에 남기지 못했습니다' : '막지 못했습니다'} — ${String((e && e.message) || e)}` });
    }
    setBlockBusy(false);
    if (done) { setBlockAsk(null); setSelDev(''); await loadLog(); }   // 사람 판은 그대로 둔다(막힘 · [열기]로 바뀐 모습)
  };

  const isT = gateSide === 'tally';
  return (
    <div className="px-2 pt-2 space-y-2 max-w-3xl mx-auto" data-owner-root="1" data-owner-tab={tab} style={over && tab !== 'gate' ? { paddingBottom: '5rem' } : undefined}>
      <div className="flex items-center gap-2 px-1">
        <div className="text-base font-black text-dim-100">👑 관리앱</div>
        <span className="text-2xs text-fuchsia-300/70 truncate">소유자 전용</span>
        <div className="ml-auto flex items-center gap-1.5">
          <button onClick={onGoHome} data-owner-go="inspect" className="px-3 rounded-btn border bg-ink-900 border-line hover:border-line-strong text-sm2 font-bold text-dim-100" style={{ minHeight: 44 }}>{over ? '✕ 작업으로' : '🚢 검수앱'}</button>
          {onGoChief && <button onClick={onGoChief} data-owner-go="chief" className="px-3 rounded-btn border bg-ink-900 border-line hover:border-line-strong text-sm2 font-bold text-dim-100" style={{ minHeight: 44 }}>📊 수석앱</button>}
        </div>
      </div>

      <GoogleOwnerBar compact />   {/* 5.57 «검수사 구글 계정으로 들어가기» — 모든 탭 맨 위(들어와 있으면 한 줄) */}

      {tab === 'gate' && (
        <div data-owner-gate="1" ref={gateRef} className="flex flex-col" style={{ height: gateH || undefined, gap: 6 }}>
          <ConeAllowAsk by={inspector} />
          <DbReqPanel />   {/* 5.56 DB 출입증 사용 요청(익명 uid) — 접힌 한 줄 · 창구로 목록·승인 */}
          <div data-gate-body="1" data-gate-side={gateSide} className="flex flex-col" style={{ flex: '1 1 auto', minHeight: 0, gap: 8, background: C.BG, color: C.FG, borderRadius: 12, padding: '6px 10px 8px' }}>
            <Seg name="gate" items={[['tally', `검수앱 사람${reqT.length ? ` · 요청 ${reqT.length}` : ''}`], ['cone', `콘앱 기기${reqC.length ? ` · 요청 ${reqC.length}` : ''}`]]} value={gateSide} onChange={(k) => { setGateSide(k); setGateNotice(null); }} />
            <GateNotice notice={gateNotice} onClose={() => setGateNotice(null)} />
            <div className="flex items-baseline" style={{ gap: 8, padding: '0 2px', flex: 'none' }}>
              <div style={{ fontSize: 15, fontWeight: 900, color: C.Y }} data-gate-reqn={sideReqs.length} data-gate-reqall={reqs.length}>사용 요청 {sideReqs.length}건</div>
              <div style={{ fontSize: 12, color: C.DIM }}>{isT ? '약속한 사람만 · [승인] [거부]' : '콘앱 기기는 고유 코드로 뜹니다'}</div>
            </div>
            {reqErr && <div style={{ fontSize: 13, color: '#ff9a9a', padding: '0 4px', flex: 'none' }} data-gate-reqerr="1">사용 요청 목록을 읽지 못했습니다 — {reqErr}</div>}
            <div className="flex flex-col" style={{ gap: 6, flex: '0 1 auto', maxHeight: '38%', minHeight: sideReqs.length ? 66 : 0, overflowY: 'auto', overscrollBehavior: 'contain' }} data-gate-reqs="1">
              {sideReqs.map((q) => (
                <div key={q.key} className="flex items-center" data-gate-req={q.key}
                  style={{ gap: 10, background: C.REQ, border: `1px solid ${C.REQL}`, borderRadius: 10, padding: '6px 8px 6px 12px', minHeight: 60, flex: 'none' }}>
                  <div className="flex-1 min-w-0">
                    <div className="truncate" style={{ fontSize: 16, fontWeight: 700, lineHeight: '20px' }}>{q.title}{q.tag ? <span style={{ fontSize: 12, fontWeight: 500, color: C.DIM }}> {q.tag}</span> : null}{q.dev ? <span style={{ fontSize: 11, fontWeight: 500, color: C.DIM2, letterSpacing: 1 }} data-gate-req-dev={q.dev}> · 기기 {q.dev}</span> : null}</div>
                    <div className="truncate" style={{ fontSize: 12, lineHeight: '16px', color: C.Y }}>{q.sub}</div>
                    {(() => { const ct = reqLog.tree ? useReqCountText(useReqCountsOf(reqLog.tree, q.kind, q.id, q.rec && q.rec.lk)) : ''; return ct ? <div className="truncate" style={{ fontSize: 12, lineHeight: '16px', color: C.SUB, fontWeight: 700 }} data-gate-req-count={ct}>🔁 {ct}</div> : null; })()}
                    {(() => { const wc = useReqWasCutText(reqLog.tree || {}, q.kind, q.id, q.rec); return wc ? <div className="truncate" style={{ fontSize: 12, lineHeight: '16px', color: C.R, fontWeight: 700 }} data-gate-req-wascut="1">⚠ {wc}</div> : null; })()}
                    {q.memo ? <div className="truncate" style={{ fontSize: 12, lineHeight: '16px', color: C.SUB }} data-gate-req-memo="1">💬 {q.memo}</div> : null}
                  </div>
                  <div className="flex" style={{ flex: 'none', gap: 6 }}>
                    <button type="button" disabled={!!busyReq} onClick={() => decide(q, true)} data-gate-ok={q.key}
                      style={{ minHeight: 48, padding: '0 14px', borderRadius: 10, border: `1px solid ${C.G}`, background: C.GB, color: C.G, fontSize: 16, fontWeight: 700, opacity: busyReq ? 0.5 : 1 }}>승인</button>
                    <button type="button" disabled={!!busyReq} onClick={() => decide(q, false)} data-gate-no={q.key}
                      style={{ minHeight: 48, padding: '0 14px', borderRadius: 10, border: `1px solid ${C.R}`, background: C.RB, color: C.R, fontSize: 16, fontWeight: 700, opacity: busyReq ? 0.5 : 1 }}>거부</button>
                  </div>
                </div>
              ))}
              {sideReqs.length === 0 && <div style={{ fontSize: 14, color: C.DIM, padding: '2px 4px' }} data-gate-noreq="1">{USE_REQ_TEXT.none}</div>}
            </div>
            <button type="button" onClick={() => { setShowHist(true); loadLog(); }} data-gate-history={hist ? hist.done : ''}
              style={{ minHeight: 44, borderRadius: 10, border: `1px solid ${C.LINE}`, background: 'transparent', color: C.SUB, fontSize: 14, textAlign: 'left', padding: '0 14px', flex: 'none' }}>
              {USE_REQ_TEXT.history} {hist ? `${hist.done}건` : reqLog.err ? '— 기록 못 읽음' : '…'} <span style={{ color: C.DIM, fontSize: 12 }}>— 눌러서 보기 · 사람별 요청·승인·거부</span>
            </button>

            {isT ? (
              <>
                <div className="flex items-baseline" style={{ gap: 8, padding: '4px 2px 0', flex: 'none' }}>
                  <div style={{ fontSize: 15, fontWeight: 900, color: C.G }} data-gate-openn={people.open.length}>사용자 {people.open.length}명</div>
                  <div style={{ fontSize: 12, color: C.DIM }}>퇴사자는 빠졌습니다 · 이름을 누르면 막기 · 권한</div>
                </div>
                <RowFit tag="tally" count={people.open.length + ':' + gateH + ':' + sideReqs.length}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 }} data-gate-open="1">
                    {people.open.map((p) => <NameChip key={p.name} p={p} blocked={false} onPick={setSel} />)}
                  </div>
                </RowFit>
                <button type="button" onClick={() => setShowRet(true)} data-gate-retired={retired.length}
                  style={{ minHeight: 48, borderRadius: 10, border: `1px solid ${C.LINE}`, background: C.BOX, color: C.SUB, fontSize: 15, textAlign: 'left', padding: '0 14px', flex: 'none' }}>퇴사자 {retired.length}명 <span style={{ color: C.DIM, fontSize: 13 }}>— 눌러서 보기 · 복구</span></button>
                <button type="button" onClick={() => setShowOff(true)} data-gate-urgent="1" className="w-full"
                  style={{ minHeight: 44, borderRadius: 10, border: `1px dashed ${C.LINE}`, background: 'transparent', color: C.DIM, fontSize: 14, flex: 'none' }}>급할 때 — 요청 없이 직접 열기 (막힌 사람 {people.blocked.length}명)</button>
              </>
            ) : (
              <>
                <div className="flex items-baseline" style={{ gap: 8, padding: '4px 2px 0', flex: 'none' }}>
                  <div style={{ fontSize: 15, fontWeight: 900, color: coneN == null && coneErr ? '#ff9a9a' : C.G }} data-gate-conen={coneN == null ? '' : coneN}>{coneN != null ? `사용 기기 ${coneN}대` : coneErr ? `사용 기기 — 못 읽음 · ${coneErr}` : '사용 기기 — 읽는 중…'}</div>
                  <div className="min-w-0 truncate" style={{ fontSize: 12, color: C.DIM }}>{acc.rows === null && !acc.err ? '쓴 날 읽는 중…' : '최근 30일 쓴 날 · 마지막 날 · 진할수록 자주'}</div>
                </div>
                {acc.err && <div style={{ fontSize: 13, color: '#ff9a9a', flex: 'none' }} data-gate-accerr="1">접속 기록을 읽지 못해 쓴 날이 비어 있습니다 — {acc.err}</div>}
                <RowFit tag="cone" count={board.allowed.length + ':' + gateH + ':' + sideReqs.length}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 }} data-gate-cone="1">
                    {board.allowed.map((o) => <ConeChip key={o.dev} o={o} onPick={setSelDev} />)}
                  </div>
                </RowFit>
                <button type="button" onClick={() => { setShowConeOff(true); setGateNotice(null); }} data-gate-coneurgent={coneAllow === null ? '' : board.blocked.length} className="w-full"
                  style={{ minHeight: 44, borderRadius: 10, border: `1px dashed ${C.LINE}`, background: 'transparent', color: C.DIM, fontSize: 14, flex: 'none' }}>급할 때 — 요청 없이 직접 열기 (막힌 기기 {acc.rows === null || coneAllow === null ? '…' : board.blocked.length}대)</button>
              </>
            )}
          </div>
        </div>
      )}

      {tab === 'act' && (
        <div data-owner-pane="act">
          <OwnerActivity side={actSide} onSide={setActSide} voyages={voyages} days={actDays} tally={actLog} cone={acc} coneAllow={coneAllow} skip={actSkip}
            busy={actBusy || accBusy} onReload={() => { setDayTick((x) => x + 1); loadActLog(true); loadAcc(true); }} />
        </div>
      )}
      {tab === 'cost' && (
        <div data-owner-pane="cost" style={{ background: C.BG, borderRadius: 12, padding: '8px 10px 10px' }}>
          <AiCostPanel by={inspector} middle={<UsageBars acc={acc} />} moreNote={USAGE_NOTE} />
        </div>
      )}
      {tab === 'etc' && <OwnerEtc act={act} me={inspector} voyages={voyages} retired={retired} notice={gateNotice} onNotice={setGateNotice} />}

      {/* «급할 때» — 막힌 사람 목록(퇴사자 제외). 이름을 누르면 판이 올라오고 [열기]가 나온다 */}
      {showOff && (<BackLayer onClose={() => { setShowOff(false); setSel(''); }}>
        <div className="fixed inset-0 z-[45] overflow-y-auto" style={{ background: C.BG, color: C.FG }} data-gate-offlist="1">
          <div className="max-w-3xl mx-auto flex flex-col" style={{ padding: '16px 12px', gap: 10 }}>
            <div className="flex items-center" style={{ gap: 8 }}>
              <div className="flex-1 min-w-0">
                <div style={{ fontSize: 18, fontWeight: 900, color: C.R }} data-gate-offn={people.blocked.length}>막힌 사람 {people.blocked.length}명</div>
                <div style={{ fontSize: 12, color: C.DIM }}>급할 때만 씁니다 · 퇴사자는 빠졌습니다 · 이름을 누르면 [열기]가 나옵니다</div>
              </div>
              <button type="button" onClick={() => { setShowOff(false); setSel(''); }} data-gate-offclose="1" style={BTN_LINE}>닫기</button>
            </div>
            <GateNotice notice={gateNotice} onClose={() => setGateNotice(null)} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 }}>
              {people.blocked.map((p) => <NameChip key={p.name} p={p} blocked onPick={setSel} />)}
            </div>
            {people.blocked.length === 0 && <div style={{ fontSize: 14, color: C.DIM }}>막힌 사람이 없습니다.</div>}
          </div>
        </div>
      </BackLayer>)}
      {showConeOff && <ConeDevList board={board} rowsErr={acc.err} notice={gateNotice} onNotice={setGateNotice} onClose={() => setShowConeOff(false)} save={cone.save} busy={cone.busy} ready={coneAllow !== null} allowErr={coneErr} onReload={loadCone} />}
      {showRet && <RetiredSheet list={retired} act={act} notice={gateNotice} onNotice={setGateNotice} onClose={() => setShowRet(false)} />}
      {selP && <PersonSheet p={selP} blocked={selBlocked} act={act} onClose={() => setSel('')} onBlock={(n) => askBlock('tally', n)} />}
      {selDevO && <ConeDevSheet o={selDevO} blocked={false} busy={cone.busy} onSave={(dev) => askBlock('cone', dev)} onClose={() => setSelDev('')} />}
      {showHist && <UseReqHistorySheet hist={hist} side={gateSide} err={reqLog.err} loading={reqLog.busy} onReload={loadLog} onClose={() => setShowHist(false)} />}
      {blockAsk && <BlockAskSheet kind={blockAsk.kind} id={blockAsk.id} line={blockAsk.line} busy={blockBusy} notice={gateNotice} onNotice={setGateNotice} onPick={doCut} onClose={() => setBlockAsk(null)} />}
      {showStaff && (<BackLayer onClose={closeStaff}><React.Suspense fallback={null}>
        <StaffManagerModal current={inspector} inspectors={inspectors} extraStaff={extraStaff} deletedStaff={deletedStaff} onClose={closeStaff} />
      </React.Suspense></BackLayer>)}

      {/* 아래 탭 줄 — 출입 · 인원 관리(창) · 활동 · 비용 · 기타 */}
      <div className="fixed inset-x-0 bottom-0 z-30 bg-ink-900 border-t border-line" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }} data-owner-tabs="1">
        <div className="max-w-3xl mx-auto" style={{ display: 'grid', gridTemplateColumns: `repeat(${TABS.length}, minmax(0, 1fr))` }}>
          {TABS.map(([k, t]) => (
            <button key={k} type="button" onClick={() => { if (k === 'staff') { setShowStaff(true); return; } setTab(k); setGateNotice(null); }} data-owner-tabbtn={k} aria-pressed={k === 'staff' ? undefined : tab === k} aria-haspopup={k === 'staff' ? 'dialog' : undefined}
              className={tab === k ? 'text-dim-100' : 'text-dim-400'}
              style={{ minHeight: 56, border: 0, borderTop: `3px solid ${tab === k ? 'currentColor' : 'transparent'}`, background: 'transparent', padding: 0, whiteSpace: 'nowrap', fontSize: 15, fontWeight: tab === k ? 900 : 400 }}>{t}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
