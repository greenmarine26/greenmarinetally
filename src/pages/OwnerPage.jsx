// 관리앱 화면(#/owner) — 소유자 전용. 첫 화면 «출입»(사용 요청 승인·거부 · 사용자 칩 · 콘앱 사용 기기 · 급할 때 직접 열기)과 아래 탭 넷 «출입 · 활동 · 비용 · 기타»
//   4.63 — 수석 화면·검수 화면과 분리된 «👑 소유자 메뉴»(교대 시각 · 활동 로그 · AI 비용 · 인원 관리 · 위험 구역).
//   5.42 — 검수사 2026-12-06 17:07 «제가 관리하는 인원관리 활동관리 접속기록등 차단.허용.막기.열기 한눈에 들어 오지 않습니다.» · 17:35 스크롤 없는 한 화면 ·
//          17:46 «제가 막아논 사람들은 안보여줘도 됩니다. 사용자만 보여주시고» · 17:50 «요청화면에 승인 거부 버튼을 만들어주세요» · «급한일이 있을때 열어주어야 할 경우도 있을것입니다».
//          있던 기능은 자리만 옮겼다 — 활동 = 활동 로그 + 접속 기록 통계 · 비용 = AI 비용 + 다운로드 사용량 · 기타 = 교대 시각 + 인원 관리 창(인원 추가·비밀번호·복구 코드·신뢰 기기·백업) + 위험 구역.
//          «출입» 화면의 말은 열림/막힘 · [열기]/[막기] · [승인]/[거부] 뿐이다. 요청 판정은 useReq.js 한 벌(헤더 👑 숫자와 같은 답), 권한·막기 저장은 useStaffActions 한 벌(인원 관리 창과 같은 저장).
import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { Trash2 } from 'lucide-react';
import { fbSubscribeAllReports, fbClearAllReportsAllVoyages, fbClearAllActiveWork, fbGetActivityDays, fbCleanupActivityLog, fbSubscribeUseReqs, fbApproveUseReq, fbRejectUseReq, fbGetConeAllow } from '../firebase.js';
import { isOwnerName, isAdminName } from '../adminGuard.js';
import { completedByLabel } from '../utils.js';
import { allStaffNames, compareStaff, displayRole, isChief, isTester, HIDDEN_STAFF } from '../staffList.js';
import { USE_REQ_TEXT, pendingUseReqs, gatePeople } from '../useReq.js';   // 5.42: 사용 요청 판정 한 벌
import useStaffActions from '../useStaffActions.js';   // 5.42: 막기·열기·권한·퇴사 저장 한 벌(인원 관리 창과 같이 쓴다)
import ConfirmModal, { useConfirm } from '../components/ConfirmModal.jsx';
import ShiftSnapPanel from '../components/ShiftSnapPanel.jsx';   // 교대 시각(06:30·17:30) 터미널 기준
import AccessLogPanel from '../components/AccessLogPanel.jsx';   // 접속 기록 통계 — 막힌 뒤 접속시도·콘앱 사용빈도(4.69) · 다운로드 사용량(5.08)
import AiCostPanel from '../components/AiCostPanel.jsx';   // AI 비용 — 미르·사진 읽기 클로드 비용과 Console 숫자
import ConeAllowAsk from '../components/ConeAllowAsk.jsx';   // 5.38: 콘앱 막힌 화면 QR 을 소유자 폰으로 찍으면 맨 위에 뜨는 카드
import ConeDevList from '../components/ConeDevList.jsx';   // 5.42: 콘앱 사용 기기 [목록]
import { Fold, InlineNotice } from './ChiefDashboard.jsx';

const DANGER_MSG = '전 항차의 작업 보고와 사진을 지우는 테스트 정리용 단추입니다.\n현장 보고가 통째로 사라지고 되돌릴 수 없습니다.\n\n그래도 진행할까요? 다음 창에서 한 번 더 묻습니다.';

//  «출입» 화면 색 — 검수사가 «이대로»라고 한 그림의 값(열림 초록 · 막힘 빨강 · 소유자 금색 · 요청 줄 누런 바탕)
//    ⚠ «출입»은 화면 고르기(1안·2안·3안)와 무관하게 이 어두운 판 한 벌로 그린다(막힌 화면과 같은 색) — 밝은 안에서 초록·노랑 글자가 흐려지지 않게 바탕까지 같이 고정한다.
const C = { G: '#3ddc84', GB: '#12301f', R: '#ff6b6b', RB: '#3a1719', Y: '#f0c040', YB: '#33290c', REQ: '#221c0c', REQL: '#6b5514', LINE: '#3a4552', BG: '#0d1318', FG: '#e8edf2', DIM: '#9aa7b4', BOX: '#161d25', SHEET: '#18212a', SEP: '#27313b' };
const BTN_LINE = { minHeight: 44, padding: '0 16px', borderRadius: 10, border: `1px solid ${C.LINE}`, background: 'transparent', color: C.FG, fontSize: 14 };

//  «출입» 안 알림 줄 — 승인·거부·막기 결과와 실패를 화면에 알린다(어두운 판 고정색)
function GateNotice({ notice, onClose }) {
  if (!notice) return null;
  const ok = notice.kind !== 'err';
  return (
    <div role="status" data-gate-notice={ok ? 'ok' : 'err'} className="flex items-center" style={{ gap: 8, borderRadius: 10, border: `1px solid ${ok ? C.G : C.R}`, background: ok ? C.GB : C.RB, color: ok ? C.G : '#ff9a9a', padding: '4px 4px 4px 12px', marginBottom: 6, fontSize: 14 }}>
      <span className="flex-1 min-w-0 whitespace-pre-line" style={{ wordBreak: 'keep-all' }}>{notice.text}</span>
      <button type="button" onClick={onClose} style={{ ...BTN_LINE, flex: 'none', padding: '0 12px', color: 'inherit', borderColor: 'currentColor' }}>확인</button>
    </div>
  );
}
const TABS = [['gate', '출입'], ['act', '활동'], ['cost', '비용'], ['etc', '기타']];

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
function PersonSheet({ p, blocked, act, onClose }) {
  const n = p.name;
  const isAdm = isAdminName(act.guardInfo, n);
  const isDev = !!act.devAccess[n];
  const isMx = act.matrixEditors.includes(n);
  const isTst = isTester(n);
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
          <button type="button" disabled={act.offBusy === n} onClick={() => act.handleToggleOff(n)} data-gate-toggle={blocked ? 'open' : 'block'}
            style={{ minHeight: 56, borderRadius: 12, border: `1px solid ${blocked ? C.G : C.R}`, background: blocked ? C.GB : C.RB, color: blocked ? C.G : C.R, fontSize: 18, fontWeight: 900, opacity: act.offBusy === n ? 0.5 : 1 }}>
            {act.offBusy === n ? '저장 중…' : blocked ? '열기' : '막기'}
          </button>
        )}
        {p.inList && (
          <>
            <PermRow label="관리자" on={isAdm} fixed={p.owner} note={p.owner ? '소유자 고정' : ''} onFlip={() => (isAdm ? act.handleRevokeAdmin(n) : act.handleGrantAdmin(n))} />
            <PermRow label="개발용" on={isDev} fixed={p.owner} busy={act.devBusy === n} onFlip={() => act.handleToggleDev(n, !isDev)} />
            <PermRow label="매트릭스" on={isMx} busy={act.mxBusy === n} onFlip={() => act.handleToggleMatrix(n, !isMx)} />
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

function OwnerBody({ inspector, voyages, onGoHome, onGoChief = null, onOpenStaffManager = null, inspectors = {}, extraStaff = {}, deletedStaff = {} }) {
  const [tab, setTab] = useState('gate');
  const [openSecs, setOpenSecs] = useState({});
  const toggleSec = (id) => setOpenSecs(o => ({ ...o, [id]: !o[id] }));
  const [hasReports, setHasReports] = useState(false);   // 위험 구역 — 지울 작업 보고가 있는지만 본다
  const [repNotice, setRepNotice] = useState(null);
  const [confirmState, askConfirm] = useConfirm();
  const [dangerState, askDanger] = useConfirm();
  useEffect(() => {
    if (tab !== 'etc') return undefined;   // 5.42: 위험 구역이 있는 «기타» 탭을 열었을 때만 본다(첫 화면이 읽는 양을 늘리지 않는다)
    const u = fbSubscribeAllReports((list) => setHasReports((list || []).length > 0), 30);
    return () => u();
  }, [tab]);

  // ── 5.42 «출입» ────────────────────────────────────────────────────────────
  //  «출입»은 폰 세로 한 화면이다(검수사 2026-12-06 17:35 스크롤 없는 한 화면) — 그 탭일 때만 앱 본문 아래 여백(pb-20)·바닥글을 접는다(index.css data-owner-fill · 수석 상황판 data-chief-fill 과 같은 방식).
  useEffect(() => {
    const el = document.documentElement;
    if (tab === 'gate') el.setAttribute('data-owner-fill', '1'); else el.removeAttribute('data-owner-fill');
    return () => el.removeAttribute('data-owner-fill');
  }, [tab]);
  const [gateNotice, setGateNotice] = useState(null);
  const notify = useCallback((m) => setGateNotice({ kind: /^✅|주었습니다|거두었습니다/.test(String(m)) ? 'ok' : 'err', text: String(m) }), []);
  const act = useStaffActions({ current: inspector, extraStaff, inspectors, words: 'gate', notify });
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
    catch (e) { console.warn('[콘앱 기기] 수 읽기 실패', e); setConeErr(String((e && e.message) || e)); }
  }, [inspector]);
  useEffect(() => { loadCone(); }, [loadCone]);
  const [busyReq, setBusyReq] = useState('');
  const [sel, setSel] = useState('');           // 판을 띄운 이름
  const [showOff, setShowOff] = useState(false);   // «급할 때» 막힌 사람 목록
  const [showCone, setShowCone] = useState(false); // 콘앱 사용 기기 [목록]

  const names = [...allStaffNames()].sort(compareStaff);
  const people = gatePeople(names, act.staffOff, { owner: inspector, hidden: HIDDEN_STAFF, deleted: deletedStaff });
  const reqs = pendingUseReqs(reqTree, { staffOff: act.staffOff, skip: [inspector, ...HIDDEN_STAFF], roleOf: displayRole });
  const selP = sel ? (people.open.find((p) => p.name === sel) || people.blocked.find((p) => p.name === sel) || null) : null;
  const selBlocked = !!(selP && people.blocked.some((p) => p.name === sel));
  const coneN = coneAllow ? Object.keys(coneAllow).filter((d) => coneAllow[d] && typeof coneAllow[d] === 'object').length : null;

  const decide = async (q, ok) => {
    if (busyReq) return;
    setBusyReq(q.key); setGateNotice(null);
    try {
      const r = ok ? await fbApproveUseReq(inspector, q.kind, q.id) : await fbRejectUseReq(inspector, q.kind, q.id);
      if (!r || !r.ok) setGateNotice({ kind: 'err', text: `${q.title} — ${ok ? '승인' : '거부'}하지 못했습니다. ${(r && r.reason) || '저장 실패'}` });
      else setGateNotice({ kind: 'ok', text: ok ? `${q.title} — 승인했습니다. 지금부터 쓸 수 있습니다.` : `${q.title} — 거부했습니다. 요청서는 다시 써서 보낼 수 있습니다.` });
      if (ok && q.kind === 'cone') await loadCone();
    } catch (e) {
      console.warn('[사용 요청] 처리 실패', e);
      setGateNotice({ kind: 'err', text: `${q.title} — ${ok ? '승인' : '거부'}하지 못했습니다. ${String((e && e.message) || e)}` });
    }
    setBusyReq('');
  };

  //  모든 작업 보고 삭제 — 확인창 문구·처리기는 수석 화면에 있던 그대로(자리만 관리앱으로)
  const askClearAllReports = () => askConfirm({
    title: '⚠️ 모든 작업 보고 삭제',
    message: '모든 항차의 작업 보고와 사진을 삭제합니다.\n테스트 데이터 정리용입니다.\n\n되돌릴 수 없습니다. 계속하시겠습니까?',
    confirmLabel: '모두 삭제',
    cancelLabel: '취소',
    danger: true,
    onConfirm: async () => {
      try {
        await fbClearAllReportsAllVoyages();
        await fbClearAllActiveWork();
        setRepNotice({ kind: 'ok', text: '✅ 모든 작업 보고가 삭제되었습니다' });
      } catch (e) { setRepNotice({ kind: 'err', text: '삭제 실패: ' + e.message }); }
    },
  });
  const askClearAllDanger = () => askDanger({
    title: '⚠️ 위험 구역 — 모든 작업 보고 삭제',
    message: DANGER_MSG,
    confirmLabel: '다음',
    cancelLabel: '취소',
    danger: true,
    onConfirm: () => askClearAllReports(),
  });

  return (
    <div className="px-2 pt-2 space-y-2 max-w-3xl mx-auto" style={{ paddingBottom: tab === 'gate' ? 'calc(60px + env(safe-area-inset-bottom, 0px))' : 0 }} data-owner-root="1" data-owner-tab={tab}>
      <div className="flex items-center gap-2 px-1">
        <div className="text-base font-black text-dim-100">👑 관리앱</div>
        <span className="text-2xs text-fuchsia-300/70 truncate">소유자 전용</span>
        <div className="ml-auto flex items-center gap-1.5">
          <button onClick={onGoHome} data-owner-go="inspect" className="px-3 rounded-btn border bg-ink-900 border-line hover:border-line-strong text-sm2 font-bold text-dim-100" style={{ minHeight: 44 }}>🚢 검수앱</button>
          {onGoChief && <button onClick={onGoChief} data-owner-go="chief" className="px-3 rounded-btn border bg-ink-900 border-line hover:border-line-strong text-sm2 font-bold text-dim-100" style={{ minHeight: 44 }}>📊 수석앱</button>}
        </div>
      </div>

      {tab === 'gate' && (
        <div data-owner-gate="1">
          <ConeAllowAsk by={inspector} />
          <div data-gate-body="1" style={{ background: C.BG, color: C.FG, borderRadius: 12, padding: '6px 10px 8px' }}>
            <GateNotice notice={gateNotice} onClose={() => setGateNotice(null)} />
            <div className="flex items-baseline" style={{ gap: 8, padding: '0 2px 6px' }}>
              <div style={{ fontSize: 15, fontWeight: 900, color: C.Y }} data-gate-reqn={reqs.length}>사용 요청 {reqs.length}건</div>
              <div style={{ fontSize: 12, color: C.DIM }}>약속한 사람만 여기에 뜹니다</div>
            </div>
            {reqErr && <div style={{ fontSize: 13, color: '#ff9a9a', padding: '0 4px 6px' }} data-gate-reqerr="1">사용 요청 목록을 읽지 못했습니다 — {reqErr}</div>}
            <div className="flex flex-col" style={{ gap: 6 }}>
              {reqs.map((q) => (
                <div key={q.key} className="flex items-center" data-gate-req={q.key}
                  style={{ gap: 10, background: C.REQ, border: `1px solid ${C.REQL}`, borderRadius: 10, padding: '6px 8px 6px 12px', minHeight: 60 }}>
                  <div className="flex-1 min-w-0">
                    <div className="truncate" style={{ fontSize: 16, fontWeight: 700, lineHeight: '20px' }}>{q.title}{q.tag ? <span style={{ fontSize: 12, fontWeight: 500, color: C.DIM }}> {q.tag}</span> : null}</div>
                    <div className="truncate" style={{ fontSize: 12, lineHeight: '16px', color: C.Y }}>{q.sub}</div>
                    {q.memo ? <div className="truncate" style={{ fontSize: 12, lineHeight: '16px', color: '#c3ccd6' }} data-gate-req-memo="1">💬 {q.memo}</div> : null}
                  </div>
                  <div className="flex" style={{ flex: 'none', gap: 6 }}>
                    <button type="button" disabled={!!busyReq} onClick={() => decide(q, true)} data-gate-ok={q.key}
                      style={{ minHeight: 48, padding: '0 14px', borderRadius: 10, border: `1px solid ${C.G}`, background: C.GB, color: C.G, fontSize: 16, fontWeight: 700, opacity: busyReq ? 0.5 : 1 }}>승인</button>
                    <button type="button" disabled={!!busyReq} onClick={() => decide(q, false)} data-gate-no={q.key}
                      style={{ minHeight: 48, padding: '0 14px', borderRadius: 10, border: `1px solid ${C.R}`, background: C.RB, color: C.R, fontSize: 16, fontWeight: 700, opacity: busyReq ? 0.5 : 1 }}>거부</button>
                  </div>
                </div>
              ))}
              {reqs.length === 0 && <div style={{ fontSize: 14, color: C.DIM, padding: '10px 4px' }} data-gate-noreq="1">{USE_REQ_TEXT.none}</div>}
            </div>

            <div className="flex items-baseline" style={{ gap: 8, padding: '10px 2px 6px' }}>
              <div style={{ fontSize: 15, fontWeight: 900, color: C.G }} data-gate-openn={people.open.length}>사용자 {people.open.length}명</div>
              <div style={{ fontSize: 12, color: C.DIM }}>이름을 누르면 막기 · 권한</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 }} data-gate-open="1">
              {people.open.map((p) => <NameChip key={p.name} p={p} blocked={false} onPick={setSel} />)}
            </div>

            <div className="flex items-center" style={{ marginTop: 8, gap: 10, background: C.BOX, borderRadius: 10, padding: '0 8px 0 12px', minHeight: 52 }} data-gate-cone="1">
              <div className="flex-1 min-w-0">
                <div style={{ fontSize: 15, fontWeight: 700 }}>콘앱 사용 기기</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: coneN == null && coneErr ? '#ff9a9a' : C.G }} data-gate-conen={coneN == null ? '' : coneN}>{coneN != null ? `${coneN}대` : coneErr ? `못 읽음 — ${coneErr}` : '읽는 중…'}</div>
              </div>
              <button type="button" onClick={() => setShowCone(true)} data-gate-conelist="1" style={{ ...BTN_LINE, flex: 'none', padding: '0 14px' }}>목록</button>
            </div>
            <button type="button" onClick={() => setShowOff(true)} data-gate-urgent="1" className="w-full"
              style={{ marginTop: 8, minHeight: 44, borderRadius: 10, border: `1px dashed ${C.LINE}`, background: 'transparent', color: C.DIM, fontSize: 14 }}>급할 때 — 요청 없이 직접 열기 (막힌 사람 {people.blocked.length}명)</button>
          </div>
        </div>
      )}

      {(tab === 'act' || tab === 'cost') && (
        <div className="space-y-2" data-owner-pane={tab}>
          {tab === 'act' && <ActivityLogSection key="actlog" voyages={voyages} />}
          {tab === 'cost' && (
            <div key="aicost" className="space-y-1">
              <div className="text-sm2 font-bold text-dim-100 px-1">💳 AI 비용 (클로드 · 제미나이)</div>
              <AiCostPanel by={inspector} />
            </div>
          )}
          <div key="acc" className="space-y-1">
            <div className="text-sm2 font-bold text-dim-100 px-1">{tab === 'act' ? '🚪 접속 기록 (막힌 뒤 시도 · 콘앱 사용)' : '📡 다운로드 사용량'}</div>
            <AccessLogPanel by={inspector} show={tab === 'act' ? 'stats' : 'usage'} />
          </div>
        </div>
      )}

      {tab === 'etc' && (
        <div className="space-y-2" data-owner-menu="1">
          <Fold id="shiftsnap" title="🕰 교대 시각 터미널 기준 (06:30 · 17:30)" open={!!openSecs.shiftsnap} onToggle={() => toggleSec('shiftsnap')}>
            <ShiftSnapPanel voyages={voyages} by={inspector} />
          </Fold>
          {onOpenStaffManager && (
            <button onClick={onOpenStaffManager}
              className="w-full flex items-center justify-between px-3 rounded-btn border bg-ink-900 border-line hover:border-line-strong text-left"
              style={{ minHeight: 44 }}>
              <span className="text-sm2 font-bold text-dim-100">👥 인원 관리 <span className="text-xs font-normal text-dim-400">인원 추가 · 비밀번호 · 복구 코드 · 신뢰 기기 · 백업</span></span>
              <span className="text-dim-400 text-xs shrink-0 ml-2">창 열기 ▶</span>
            </button>
          )}
          <div className="rounded-btn border-2 border-red-700/70 bg-red-950/20 p-2 space-y-2" data-danger-zone="1">
            <div className="text-sm2 font-black text-red-200">⚠ 위험 구역 — 되돌릴 수 없습니다 · 누르면 한 번 더 묻습니다</div>
            {hasReports ? (
              <button type="button" onClick={askClearAllDanger} data-danger="clear-reports"
                className="w-full flex items-center justify-between gap-2 px-3 rounded-btn border-2 border-red-700/70 bg-red-950/30 hover:bg-red-900/40 text-left"
                style={{ minHeight: 44 }}>
                <span className="text-sm2 font-bold text-red-200 flex items-center gap-1.5"><Trash2 className="w-4 h-4"/> 모든 작업 보고 삭제 (테스트용) — 위험</span>
                <span className="text-xs text-red-300 shrink-0">전 항차 보고·사진</span>
              </button>
            ) : (
              <div className="text-xs text-dim-400 px-1" data-danger="clear-reports-none">🗑 모든 작업 보고 삭제 (테스트용) — 지울 작업 보고가 없습니다</div>
            )}
            <InlineNotice notice={repNotice} onClose={() => setRepNotice(null)} />
          </div>
        </div>
      )}

      {/* «급할 때» — 막힌 사람 목록. 이름을 누르면 판이 올라오고 [열기]가 나온다 */}
      {showOff && (
        <div className="fixed inset-0 z-[45] overflow-y-auto" style={{ background: C.BG, color: C.FG }} data-gate-offlist="1">
          <div className="max-w-3xl mx-auto flex flex-col" style={{ padding: '16px 12px', gap: 10 }}>
            <div className="flex items-center" style={{ gap: 8 }}>
              <div className="flex-1 min-w-0">
                <div style={{ fontSize: 18, fontWeight: 900, color: C.R }} data-gate-offn={people.blocked.length}>막힌 사람 {people.blocked.length}명</div>
                <div style={{ fontSize: 12, color: C.DIM }}>급할 때만 씁니다 · 이름을 누르면 [열기]가 나옵니다</div>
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
      )}
      {showCone && <ConeDevList by={inspector} onClose={() => setShowCone(false)} onAllow={setConeAllow} />}
      {selP && <PersonSheet p={selP} blocked={selBlocked} act={act} onClose={() => setSel('')} />}

      {/* 아래 탭 넷 — 출입 · 활동 · 비용 · 기타 */}
      <div className="fixed inset-x-0 bottom-0 z-30 bg-ink-900 border-t border-line" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }} data-owner-tabs="1">
        <div className="max-w-3xl mx-auto" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
          {TABS.map(([k, t]) => (
            <button key={k} type="button" onClick={() => setTab(k)} data-owner-tabbtn={k} aria-pressed={tab === k}
              className={tab === k ? 'text-dim-100' : 'text-dim-400'}
              style={{ minHeight: 56, border: 0, borderTop: `3px solid ${tab === k ? 'currentColor' : 'transparent'}`, background: 'transparent', fontSize: 15, fontWeight: tab === k ? 900 : 400 }}>{t}</button>
          ))}
        </div>
      </div>
      <ConfirmModal {...confirmState} />
      <ConfirmModal {...dangerState} />
    </div>
  );
}

// ── TallyOne 1.3: 활동 로그 뷰어 — 소유자 전용 ─────────────────────────────
//   "검수원들이 로그인만 하고 뭘 보는지"를 시간순으로 보여준다(사용자 확정 2026-08-03).
//   완료 건수는 archive까지 합산하면 무거워 현재 voyages의 completed만 센다(캡션에 명시).

// 타임라인 한 줄 문구 — 순수 함수(노드 시뮬 검증 겸 단일 소스)
const _ACT_ROUTE_KO = { home: '홈', chief: '수석 대시보드', owner: '관리앱', search: '통합 검색', health: '항차 건강', food: '맛집', aux: '보조기능' };
const _ACT_TAB_KO = { list: '검수', search: '작업 시작', bay: '베이', lolo: 'LOLO', stats: '통계', report: '결과', data: '자료' };   // 2.03-01: 자연어 → 실제 탭 이름
export function formatActivityLine(r, voyages) {
  if (!r) return '?';
  if (r.type === 'login') return '로그인';
  if (r.type === 'logout') return r.via === 'idle' ? '자동 로그아웃' : '로그아웃';
  if (r.type === 'view') {
    if (r.route === 'voyage') {
      const info = voyages?.[r.voyageKey]?.info;
      const vsl = info?.vsl || String(r.voyageKey || '').split('_')[0] || '';
      const voy = (r.mode === 'loading' ? info?.voy_l : info?.voy_d) || info?.voy || '';
      const modeKo = r.mode === 'loading' ? '선적' : r.mode === 'discharge' ? '양하' : '';
      const head = [vsl, voy, modeKo].filter(Boolean).join(' ');
      const tabKo = _ACT_TAB_KO[r.tab] ? `${_ACT_TAB_KO[r.tab]}탭 ` : '';
      return `${head || '항차'} · ${tabKo}열람`;
    }
    return `${_ACT_ROUTE_KO[r.route] || r.route || '?'} 열람`;
  }
  if (r.type === 'lookup') return `조회 '${r.q || ''}'`;
  if (r.type === 'nls') return `질문 '${r.q || ''}'`;
  return r.type || '?';
}

const _actHHMM = (at) => {
  const d = new Date(at || 0);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
const _actMD = (at) => {
  const d = new Date(at || 0);
  return `${d.getMonth() + 1}/${d.getDate()}`;
};
// 타입별 색 — 열람은 무채색, 조회·질문은 눈에 띄게(뭘 찾으러 왔는지가 핵심 데이터)
const _ACT_COLOR = { login: 'text-emerald-300', logout: 'text-amber-300/80', view: 'text-dim-200', lookup: 'text-cyan-300', nls: 'text-purple-300' };

function ActivityLogSection({ voyages }) {
  const [period, setPeriod] = useState('today');   // today | yesterday | 7d
  const [who, setWho] = useState('');              // '' = 전체
  const [rows, setRows] = useState(null);          // null = 로딩 전·중
  const [error, setError] = useState('');
  const [limit, setLimit] = useState(300);

  // 섹션을 펼칠 때(마운트) 1회 — 30일 지난 버킷 정리. 실패 무해(fb 함수가 warn 1줄).
  useEffect(() => { fbCleanupActivityLog(30); }, []);

  // 기간 변경 시 조회 — 오늘 1일 / 어제 2일 / 7일 버킷 병합
  useEffect(() => {
    let alive = true;
    setRows(null); setError(''); setLimit(300);
    const days = period === 'today' ? 1 : period === 'yesterday' ? 2 : 7;
    fbGetActivityDays(days)
      .then(list => { if (alive) setRows(list); })
      .catch(e => { if (alive) { setRows([]); setError(String((e && e.message) || e)); } });
    return () => { alive = false; };
  }, [period]);

  // 기간 경계(로컬 자정 기준) — 버킷은 일 단위지만 '어제'는 어제 하루만 잘라 보여준다
  const range = useMemo(() => {
    const d0 = new Date(); d0.setHours(0, 0, 0, 0);
    const t0 = d0.getTime();
    if (period === 'today') return { from: t0, to: Infinity };
    if (period === 'yesterday') return { from: t0 - 86400000, to: t0 };
    return { from: t0 - 6 * 86400000, to: Infinity };
  }, [period]);

  const periodRows = useMemo(
    () => (rows || []).filter(r => (r.at || 0) >= range.from && (r.at || 0) < range.to),
    [rows, range]);
  const names = useMemo(() => [...new Set(periodRows.map(r => r.who).filter(Boolean))], [periodRows]);
  const view = useMemo(() => (who ? periodRows.filter(r => r.who === who) : periodRows), [periodRows, who]);

  // 검수원별 요약 — 로그인·열람·조회(lookup+nls)·완료(현재 voyages의 completed by 합산)
  const summary = useMemo(() => {
    const m = {};
    const ensure = (n) => (m[n] = m[n] || { login: 0, view: 0, lookup: 0, done: 0 });
    periodRows.forEach(r => {
      const s = ensure(r.who || '?');
      if (r.type === 'login') s.login++;
      else if (r.type === 'view') s.view++;
      else if (r.type === 'lookup' || r.type === 'nls') s.lookup++;
    });
    Object.values(voyages || {}).forEach(v => {
      ['discharge', 'loading'].forEach(md => {
        Object.values((v && v[md] && v[md].completed) || {}).forEach(c => {
          const _w = completedByLabel(c, (v && v.info) || null);   // 3.16: 터미널 반영분은 조 등록 근무자로
          if (_w && (c.at || 0) >= range.from && (c.at || 0) < range.to) ensure(_w).done++;
        });
      });
    });
    return Object.entries(m).sort((a, b) => (b[1].view + b[1].lookup) - (a[1].view + a[1].lookup));
  }, [periodRows, voyages, range]);

  const shown = view.slice(0, limit);
  return (
    <div className="bg-ink-900 border border-fuchsia-800/40 rounded-btn p-3">
      <div className="flex items-center gap-2 mb-1">
        <div className="text-sm font-bold text-dim-100">🕵️ 활동 로그</div>
        <span className="text-2xs text-fuchsia-300/70">소유자 전용 — 열람 자체를 기록</span>
      </div>
      <div className="text-2xs text-dim-400 mb-2">
        완료 건수는 현재 항차 기준(voyages의 completed만 합산 — 보관소로 넘어간 실적 제외)
      </div>

      {/* 기간 선택 + 검수원 필터 칩 */}
      <div className="flex gap-1 mb-2">
        {[['today', '오늘'], ['yesterday', '어제'], ['7d', '7일']].map(([k, t]) => (
          <button key={k} onClick={() => setPeriod(k)}
            className={`px-2.5 py-1 rounded text-xxs font-bold ${
              period === k ? 'bg-fuchsia-700 text-fuchsia-100' : 'bg-ink-800 text-dim-300 hover:bg-ink-750'}`}>
            {t}
          </button>
        ))}
      </div>
      <div className="flex gap-1 flex-wrap mb-2">
        <button onClick={() => setWho('')}
          className={`px-2 py-0.5 rounded text-xxs font-bold ${
            who === '' ? 'bg-amber-700 text-amber-100' : 'bg-ink-800 text-dim-300 hover:bg-ink-750'}`}>
          전체
        </button>
        {names.map(n => (
          <button key={n} onClick={() => setWho(n)}
            className={`px-2 py-0.5 rounded text-xxs font-bold ${
              who === n ? 'bg-amber-700 text-amber-100' : 'bg-ink-800 text-dim-300 hover:bg-ink-750'}`}>
            {n}
          </button>
        ))}
      </div>

      {/* 검수원별 요약 줄 */}
      {summary.length > 0 && (
        <div className="space-y-1 mb-2">
          {summary.map(([n, s]) => (
            <div key={n} className="text-xxs text-dim-200 bg-ink-950/60 border border-line rounded px-2 py-1">
              <b className="text-dim-100">{n}</b>
              <span className="text-dim-400"> — </span>
              로그인 {s.login}회 · 열람 {s.view}건 · 조회 {s.lookup}건 · <span className={s.done > 0 ? 'text-emerald-300' : 'text-dim-400'}>완료 {s.done}건</span>
            </div>
          ))}
        </div>
      )}

      {/* 타임라인 — 최신순, 300건 + 더보기 */}
      {rows === null ? (
        <div className="text-xs text-dim-400 text-center py-4">불러오는 중…</div>
      ) : error ? (
        <div className="text-xs text-red-300 text-center py-3">활동 로그 조회 실패 — {error}</div>
      ) : shown.length === 0 ? (
        <div className="text-xs text-dim-400 text-center py-4">이 기간의 활동 기록이 없습니다</div>
      ) : (
        <div className="bg-ink-950 rounded border border-line divide-y divide-line/60 max-h-[50vh] overflow-y-auto">
          {shown.map((r, i) => {
            const prev = shown[i - 1];
            const dayBreak = !prev || _actMD(prev.at) !== _actMD(r.at);
            return (
              <React.Fragment key={r.day + '_' + r.id}>
                {dayBreak && period !== 'today' && (
                  <div className="px-2 py-0.5 text-2xs font-bold text-dim-400 bg-ink-900/80">{_actMD(r.at)}</div>
                )}
                <div className="px-2 py-1 flex items-baseline gap-2 text-xxs">
                  <span className="mono text-dim-400 shrink-0">{_actHHMM(r.at)}</span>
                  <span className="font-bold text-dim-100 shrink-0">{r.who}</span>
                  <span className={`min-w-0 break-all ${_ACT_COLOR[r.type] || 'text-dim-200'}`}>{formatActivityLine(r, voyages)}</span>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      )}
      {view.length > limit && (
        <button onClick={() => setLimit(l => l + 300)}
          className="mt-2 w-full py-1.5 rounded bg-ink-800 hover:bg-ink-750 text-xxs font-bold text-dim-200">
          더보기 ({view.length - limit}건 남음)
        </button>
      )}
    </div>
  );
}


