// 관리앱 «인원 관리» 탭 — 재직 인원을 [쓰는 사람 | 막힌 사람] 두 칸으로 보이고, 이름을 누르면 «출입»과 같은 사람 판(막기·권한·퇴사 처리)이 열린다. 퇴사자는 여기 없다(«기타 › 퇴사자»)
import React, { useState } from 'react';
import { displayRole, isTester } from '../staffList.js';
import { isAdminName } from '../adminGuard.js';
import { inspectorStatus } from '../inspectorStatus.js';
import { C, BTN_LINE, Seg, Head, GateNotice } from './ownerUi.jsx';
import { AddSheet } from './OwnerEtc.jsx';

function Tag({ children, tone }) {
  return <span style={{ fontSize: 11, fontWeight: 700, lineHeight: '18px', padding: '0 6px', borderRadius: 6, border: `1px solid ${tone || C.LINE}`, color: tone || C.SUB, whiteSpace: 'nowrap' }}>{children}</span>;
}

function StaffRow({ p, blocked, act, onPick, phone = '' }) {
  const n = p.name;
  const st = inspectorStatus(act.inspectorMap[n]);
  const line = p.owner ? C.Y : blocked ? C.R : C.G;
  return (
    <button type="button" onClick={() => onPick(n)} data-staff-row={n} data-staff-state={p.owner ? 'owner' : blocked ? 'blocked' : 'open'} className="flex items-center"
      style={{ gap: 8, minHeight: 52, borderRadius: 10, border: `1px solid ${C.SEP}`, borderLeft: `4px solid ${line}`, background: C.BOX, color: C.FG, padding: '4px 10px', textAlign: 'left', minWidth: 0 }}>
      <span style={{ fontSize: 17, fontWeight: 800, flex: 'none' }}>{n}</span>
      <span style={{ fontSize: 13, color: C.DIM, flex: 'none' }}>{displayRole(n)}</span>
      <span className="flex flex-wrap flex-1 min-w-0" style={{ gap: 4, justifyContent: 'flex-end' }}>
        {st === 'working' && <Tag tone={C.G}>작업 중</Tag>}
        {st === 'online' && <Tag tone={C.BARHI}>로그인</Tag>}
        {p.owner ? <Tag tone={C.Y}>소유자</Tag> : isAdminName(act.guardInfo, n) && <Tag tone={C.Y}>관리자</Tag>}
        {act.execView && act.execView[n] && <Tag>임원진</Tag>}
        {act.devAccess[n] && <Tag>개발용</Tag>}
        {act.matrixEditors.includes(n) && <Tag>매트릭스</Tag>}
        {isTester(n) && <Tag>테스터</Tag>}
        {phone && <span data-staff-phone="1" style={{ display: 'contents' }}><Tag tone={phone.startsWith('폰') ? C.G : C.DIM}>{phone}</Tag></span>}
      </span>
      <span aria-hidden="true" style={{ color: C.DIM2, fontSize: 18, flex: 'none' }}>›</span>
    </button>
  );
}

export default function OwnerStaff({ people, act, over = false, notice, onNotice, onPick, phoneOf = null }) {   // phoneOf — 새 출입 장을 고른 기기만 «폰 N대»
  const [side, setSide] = useState('open');
  const [add, setAdd] = useState(false);
  const blocked = side === 'blocked';
  const list = blocked ? people.blocked : people.open;
  return (
    <div data-owner-pane="staff" className="flex flex-col" style={{ gap: 8, background: C.BG, color: C.FG, borderRadius: 12, padding: '6px 10px 10px' }}>
      <Seg name="staff" items={[['open', `쓰는 사람 ${people.open.length}`], ['blocked', `막힌 사람 ${people.blocked.length}`]]} value={side} onChange={(k) => { setSide(k); onNotice(null); }} />
      {/* 목록을 내려 둔 채 퇴사 처리해도 결과가 보이게 붙여 둔다 — 보통 화면은 앱 머리띠·공지 띠 높이 밑, 덮개는 그 덮개의 맨 위 */}
      {!add && notice && (
        <div data-staff-notice="1" style={{ position: 'sticky', top: over ? 'env(safe-area-inset-top, 0px)' : 'calc(var(--hdr-h, 52px) + var(--bc-h, 0px))', zIndex: 20, background: C.BG, paddingTop: 6 }}>
          <GateNotice notice={notice} onClose={() => onNotice(null)} />
        </div>
      )}
      <div className="flex items-center" style={{ gap: 8 }}>
        <div className="flex-1 min-w-0"><Head title={`재직 ${people.open.length + people.blocked.length}명`} sub="이름을 누르면 막기 · 권한 · 퇴사" /></div>
        <button type="button" onClick={() => { onNotice(null); setAdd(true); }} data-staff-add="1" style={{ ...BTN_LINE, flex: 'none', borderColor: C.G, color: C.G, fontWeight: 800 }}>+ 인원 추가</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 330px), 1fr))', gap: 6 }} data-staff-list={side}>
        {list.map((p) => <StaffRow key={p.name} p={p} blocked={blocked} act={act} onPick={onPick} phone={phoneOf ? phoneOf(p.name) : ''} />)}
      </div>
      {list.length === 0 && <div style={{ fontSize: 14, color: C.DIM }}>{blocked ? '막힌 사람이 없습니다.' : '쓰는 사람이 없습니다.'}</div>}
      {add && <AddSheet act={act} notice={notice} onNotice={onNotice} onClose={() => { setAdd(false); onNotice(null); }} />}
    </div>
  );
}
