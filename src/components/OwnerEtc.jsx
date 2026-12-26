// 관리앱 «기타» 탭 — 자주 안 쓰는 것 타일 여덟(2열): 교대 시각 · 인원 추가 · 비밀번호 · 신뢰 기기 · 퇴사자 · 백업 · AI 검색 키 · 인사 카드(5.84, 소유자만). 누르면 각자 작은 판이 열린다
//   5.43 — 검수사 2026-12-07 00:10 «기타는 위험구역은 없애 주세요» · 00:14 «시험자료삭제는 이제 없어도 됩니다. 클로드의 시험장이 대신 합니다.» ·
//          23:56 «고현석 안용준은 퇴사자 입니다. 그런데 퇴사자 명단에도 안보입니다.» — 위험 구역(모든 작업 보고 삭제)은 관리앱에서 없앴고,
//          인원 관리 창은 관리앱에서 걷어 내고 그 기능을 타일로 나눴다(처리기는 useStaffActions 한 벌).
//   5.55 — 검수사 2026-12-14 «AI 검색키도 뺴야 합니다.» — 헤더 ⋮ 메뉴·보조기능에 있던 AI 검색 키 창을 이 탭 타일로 옮겼다(창은 쓰던 GeminiKeyModal 그대로). 인원 관리는 아래 탭 줄에 있다(OwnerStaff).
//   화면 말은 열기·막기 / 켜기·끄기 / 빼기. 퇴사자는 5.63 부터 이 탭의 타일(RetiredSheet)에서만 보고 복구한다. 인원 추가 판(AddSheet)은 «인원 관리»의 [+ 인원 추가]와 같은 부품이다.
import React, { useEffect, useState } from 'react';
import { getAdminDeviceId, adminEntry, MAX_TRUSTED_DEVICES, hasRecoveryCode, isOwnerName } from '../adminGuard.js';
import { ymdKST } from '../meToday.js';
import { STAFF_RANKS, STAFF_DUTIES, composeStaffRole, shownStaffRole } from '../useStaffActions.js';
import { fmtYMD } from '../ownerBoard.js';
import ShiftSnapPanel from './ShiftSnapPanel.jsx';   // 교대 시각(06:30·17:30) 터미널 기준
import GeminiKeyModal from './GeminiKeyModal.jsx';   // 5.55: AI 검색 키 창
import { useBackLayer } from '../backHandler.js';
import CardHost from '../card/CardHost.jsx';   // 5.84 인사 카드 미리보기
import ErrorBoundary from './ErrorBoundary.jsx';
import { C, BTN_LINE, Sheet, BackLayer, GateNotice, Head } from './ownerUi.jsx';

const ICON = {
  shift: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  add: <><circle cx="10" cy="8" r="4" /><path d="M3 20c1-4 4-6 7-6s6 2 7 6M19 8v6M16 11h6" /></>,
  pw: <><circle cx="8" cy="15" r="4" /><path d="M11 12l9-9M17 6l3 3" /></>,
  dev: <><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 18h2" /></>,
  ret: <><circle cx="12" cy="8" r="4" /><path d="M4 20c1-4 4-6 8-6s7 2 8 6M3 3l18 18" /></>,
  bak: <path d="M12 3v12M7 10l5 5 5-5M4 21h16" />,
  card: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  key: <><circle cx="12" cy="12" r="3" /><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2" /></>,
};
function Tile({ k, title, sub, onOpen }) {
  return (
    <button type="button" onClick={() => onOpen(k)} data-etc-tile={k}
      style={{ minHeight: 104, borderRadius: 14, border: `1px solid ${C.LINE}`, background: C.BOX, color: C.FG, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, padding: 6, minWidth: 0 }}>
      <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={C.SUB} strokeWidth="2">{ICON[k]}</svg>
      <div style={{ fontSize: 16, fontWeight: 800 }}>{title}</div>
      <div style={{ fontSize: 11, color: C.DIM, textAlign: 'center' }}>{sub}</div>
    </button>
  );
}
const bigBtn = (tone) => ({ minHeight: 52, borderRadius: 12, border: `1px solid ${tone === 'g' ? C.G : tone === 'r' ? C.R : C.LINE}`, background: tone === 'g' ? C.GB : tone === 'r' ? C.RB : 'transparent', color: tone === 'g' ? C.G : tone === 'r' ? C.R : C.FG, fontSize: 17, fontWeight: 900, width: '100%' });
const field = { minHeight: 44, borderRadius: 10, border: `1px solid ${C.LINE}`, background: C.BG, color: C.FG, padding: '0 10px', fontSize: 15, minWidth: 0 };

/** 퇴사자 판 — 퇴사한 날 늦은 순 전부(명단 밖 이름 포함) · 이름마다 [복구] */
function RetiredSheet({ list, act, notice, onNotice, onClose }) {
  return (
    <Sheet title={`퇴사자 ${list.length}명`} sub="퇴사한 날 순 · 명단에서 지워진 이름도 여기 나옵니다 · 사용자·막힌 사람 어디에도 안 나옵니다" onClose={onClose} tag="retired">
      <GateNotice notice={notice} onClose={() => onNotice(null)} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }} data-retired-list="1">
        {list.map((r) => (
          <div key={r.key} className="flex items-center" style={{ gap: 6, background: C.BOX, borderRadius: 10, padding: '0 6px 0 10px', minHeight: 48, minWidth: 0 }} data-retired={r.name}>
            <div className="flex-1 min-w-0" style={{ fontSize: 14, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}><b>{r.name}</b> <span style={{ color: C.DIM, fontSize: 11 }}>{r.at ? fmtYMD(r.at) : '날짜 없음'}</span></div>
            <button type="button" onClick={() => act.handleRestore(r.name, { inList: r.inList, key: r.key })} data-retired-restore={r.name}
              style={{ minHeight: 44, padding: '0 10px', borderRadius: 8, border: `1px solid ${C.LINE}`, background: 'transparent', color: C.SUB, fontSize: 13, flex: 'none' }}>복구</button>
          </div>
        ))}
      </div>
      {list.length === 0 && <div style={{ fontSize: 14, color: C.DIM }}>퇴사자가 없습니다.</div>}
    </Sheet>
  );
}

export function AddSheet({ act, notice, onNotice, onClose }) {
  const [name, setName] = useState('');
  const [rank, setRank] = useState('');
  const [duty, setDuty] = useState('검수');
  return (
    <Sheet title="인원 추가" sub="이름만 넣고 [추가]를 누르면 직책 «검수»로 들어갑니다" onClose={onClose} tag="add">
      <GateNotice notice={notice} onClose={() => onNotice(null)} />
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="이름" data-etc-add-name="1" style={field} />
      <div className="flex" style={{ gap: 8 }}>
        <label className="flex-1 flex flex-col" style={{ fontSize: 12, color: C.DIM, gap: 2, minWidth: 0 }}>직급
          <select value={rank} onChange={(e) => setRank(e.target.value)} data-etc-add-rank="1" style={field}>
            <option value="">없음</option>
            {STAFF_RANKS.map((r) => <option key={r}>{r}</option>)}
          </select>
        </label>
        <label className="flex-1 flex flex-col" style={{ fontSize: 12, color: C.DIM, gap: 2, minWidth: 0 }}>직책
          <select value={duty} onChange={(e) => setDuty(e.target.value)} data-etc-add-duty="1" style={field}>
            {STAFF_DUTIES.map((d) => <option key={d}>{d}</option>)}
          </select>
        </label>
      </div>
      <div style={{ fontSize: 12, color: C.DIM }}>저장되는 값 <b style={{ color: C.FG }}>{composeStaffRole(rank, duty)}</b> · 화면 표기 <b style={{ color: C.Y }}>{shownStaffRole(rank, duty)}</b></div>
      <button type="button" onClick={async () => { if (await act.handleAddStaff(name, rank, duty)) { setName(''); setRank(''); setDuty('검수'); } }} data-etc-add-go="1" style={bigBtn('g')}>추가</button>
    </Sheet>
  );
}

function PwSheet({ act, me, notice, onNotice, onClose }) {
  const clearCode = act.setRecoveryShown;
  useEffect(() => () => { if (clearCode) clearCode(''); }, [clearCode]);   // 5.44: 판이 내려가면(탭을 옮겨도) 보여 준 복구 코드를 지운다(5.43 검수 ⑤)
  const has = hasRecoveryCode(act.guardInfo, me);
  const hasPw = !!(adminEntry(act.guardInfo, me) || {}).pwHash;
  return (
    <Sheet title="비밀번호" sub={`${me} · ${hasPw ? '비밀번호 있음' : '비밀번호 아직 없음'} · 복구 코드 ${has ? '있음' : '없음'}`} onClose={onClose} tag="pw">
      <GateNotice notice={notice} onClose={() => onNotice(null)} />
      <button type="button" onClick={act.handleChangePw} data-etc-pw-change="1" style={bigBtn()}>내 비밀번호 바꾸기</button>
      {isOwnerName(me) && <button type="button" onClick={act.handleMakeRecovery} data-etc-pw-recovery="1" style={bigBtn(has ? '' : 'g')}>{has ? '복구 코드 다시 만들기' : '복구 코드 만들기'}</button>}
      <div style={{ fontSize: 12, color: C.DIM }}>복구 코드는 잠겼을 때 로그인 화면의 «복구 코드로 열기»에서 씁니다. 만들면 한 번만 보여 주고 파일로도 내려받습니다.</div>
      {act.recoveryShown && (
        <div style={{ border: `1px solid ${C.Y}`, borderRadius: 10, padding: 10, background: C.YB }} data-etc-recovery-shown="1">
          <div style={{ fontSize: 13, fontWeight: 800, color: C.Y }}>🔑 복구 코드 — 지금 적어 두십시오. 다시 보여주지 않습니다.</div>
          <div className="mono select-all" style={{ textAlign: 'center', fontSize: 18, fontWeight: 900, letterSpacing: 3, margin: '6px 0' }}>{act.recoveryShown}</div>
          <div style={{ fontSize: 12, color: C.SUB }}>파일로도 저장했습니다(다운로드 폴더). 한 번 쓰면 소멸합니다 — 쓰고 나면 새로 만드십시오.</div>
          <button type="button" onClick={() => act.setRecoveryShown('')} style={{ ...BTN_LINE, width: '100%', marginTop: 6 }}>적었습니다 — 닫기</button>
        </div>
      )}
    </Sheet>
  );
}

function DevSheet({ act, me, notice, onNotice, onClose }) {
  const devs = Object.entries((adminEntry(act.guardInfo, me) || {}).devices || {});
  const here = getAdminDeviceId();
  return (
    <Sheet title={`신뢰 기기 ${devs.length}/${MAX_TRUSTED_DEVICES}`} sub="비밀번호 없이 관리자로 들어오는 기기 · [빼기] 하면 그 기기는 다음부터 비밀번호를 묻습니다" onClose={onClose} tag="dev">
      <GateNotice notice={notice} onClose={() => onNotice(null)} />
      {devs.map(([id, d]) => (
        <div key={id} className="flex items-center" style={{ gap: 8, background: C.BOX, borderRadius: 10, padding: '0 6px 0 12px', minHeight: 52 }} data-etc-dev={id}>
          <div className="flex-1 min-w-0" style={{ fontSize: 15 }}>
            <b>{(d && d.label) || id}</b>{id === here && <span style={{ color: C.G, fontSize: 13 }} data-etc-dev-here="1"> · 이 기기</span>}
            {d && d.addedAt ? <div style={{ fontSize: 11, color: C.DIM }}>{ymdKST(d.addedAt)} 넣음</div> : null}
          </div>
          <button type="button" onClick={() => act.handleRemoveDevice(id, (d && d.label) || id)} data-etc-dev-out={id} style={{ ...BTN_LINE, flex: 'none', borderColor: C.R, color: C.R }}>빼기</button>
        </div>
      ))}
      {devs.length === 0 && <div style={{ fontSize: 14, color: C.DIM }}>신뢰 기기가 없습니다 — 로그인 화면에서 {me} 를 고르고 비밀번호를 넣으면 그 기기가 들어갑니다.</div>}
    </Sheet>
  );
}

function BackupSheet({ act, notice, onNotice, onClose }) {
  return (
    <Sheet title="백업" sub="Firebase 전체 자료를 JSON 파일 하나로 받습니다(수 초 ~ 수십 초)" onClose={onClose} tag="backup">
      <GateNotice notice={notice} onClose={() => onNotice(null)} />
      <button type="button" disabled={act.backupBusy} onClick={act.downloadBackup} data-etc-backup-go="1" style={{ ...bigBtn('g'), opacity: act.backupBusy ? 0.5 : 1 }}>{act.backupBusy ? '받는 중…' : '전체 자료 받기'}</button>
    </Sheet>
  );
}

/** 인사 카드 미리보기 — 날짜와 상관없이 두 장. [확인]은 표시를 남기지 않는다 */
function CardSheet({ notice, onNotice, onClose }) {
  const [id, setId] = useState('');
  return (
    <Sheet title="인사 카드 미리보기" sub="날짜와 상관없이 봅니다 · 여기서 [확인]을 눌러도 확인한 것으로 남지 않습니다" onClose={onClose} tag="card">
      <GateNotice notice={notice} onClose={() => onNotice(null)} />
      <button type="button" onClick={() => setId('bye2026')} data-etc-card="bye2026" style={bigBtn()}>송년 인사 보기</button>
      <button type="button" onClick={() => setId('new2027')} data-etc-card="new2027" style={bigBtn()}>신년 인사 보기</button>
      {id && <ErrorBoundary name="인사 카드" fallback={null} onError={() => setId('')}><CardHost id={id} preview onDone={() => setId('')} /></ErrorBoundary>}
    </Sheet>
  );
}

function ShiftSheet({ voyages, by, onClose }) {
  useBackLayer(onClose);
  return (
    <div className="fixed inset-0 z-[45] overflow-y-auto bg-ink-950" data-etc-shift="1">
      <div className="max-w-3xl mx-auto px-3 pt-3 pb-8 space-y-2">
        <div className="flex items-center gap-2">
          <div className="flex-1 min-w-0">
            <div className="text-lg font-black text-dim-100">교대 시각 터미널 기준</div>
            <div className="text-xs text-dim-400">06:30 · 17:30 터미널 실적과 앱 완료를 맞대 [승인]으로 넣습니다.</div>
          </div>
          <button type="button" onClick={onClose} data-owner-sheet-close="1" className="px-4 rounded-btn border border-line text-dim-100 text-sm" style={{ minHeight: 44 }}>닫기</button>
        </div>
        <ShiftSnapPanel voyages={voyages} by={by} />
      </div>
    </div>
  );
}

export default function OwnerEtc({ act, me, voyages, retired, notice, onNotice }) {
  const [open, setOpen] = useState('');
  const close = () => { setOpen(''); onNotice(null); if (act.setRecoveryShown) act.setRecoveryShown(''); };   // 5.44: 판을 닫으면 보여 준 복구 코드를 지운다(5.43 검수 ⑤)
  const props = { act, me, notice, onNotice, onClose: close };
  return (
    <div className="flex flex-col" style={{ gap: 10, background: C.BG, color: C.FG, borderRadius: 12, padding: '8px 10px 10px' }} data-owner-menu="1">
      <Head title="자주 안 쓰는 것" sub="누르면 그 창이 열립니다" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
        <Tile k="shift" title="교대 시각" sub="06:30 · 17:30" onOpen={setOpen} />
        <Tile k="add" title="인원 추가" sub="직급 · 직책" onOpen={setOpen} />
        <Tile k="pw" title="비밀번호" sub="복구 코드" onOpen={setOpen} />
        <Tile k="dev" title="신뢰 기기" sub="비번 없이 들어오는 기기" onOpen={setOpen} />
        <Tile k="ret" title="퇴사자" sub={`${retired.length}명 · 복구`} onOpen={setOpen} />
        <Tile k="bak" title="백업" sub="전체 자료 받기" onOpen={setOpen} />
        <Tile k="key" title="AI 검색 키" sub="Gemini 키 입력 · 시험" onOpen={setOpen} />
        {isOwnerName(me) && <Tile k="card" title="인사 카드" sub="두 장 미리보기" onOpen={setOpen} />}
      </div>
      {open === 'shift' && <ShiftSheet voyages={voyages} by={me} onClose={close} />}
      {open === 'add' && <AddSheet {...props} />}
      {open === 'pw' && <PwSheet {...props} />}
      {open === 'dev' && <DevSheet {...props} />}
      {open === 'ret' && <RetiredSheet list={retired} {...props} />}
      {open === 'bak' && <BackupSheet {...props} />}
      {open === 'card' && <CardSheet {...props} />}
      {open === 'key' && <BackLayer onClose={close}><GeminiKeyModal onClose={close} /></BackLayer>}
    </div>
  );
}
