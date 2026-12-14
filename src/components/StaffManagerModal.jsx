// M5.73: 인원 관리 전용 모달 (김성일만 진입)
//   5.55 — 관리앱 아래 탭 줄에서 연다(종전 헤더 ⋮ 메뉴). 단추가 늘어 폰에서 이름을 덮던 줄을 «이름 줄 + 단추 줄»로 접히게 했다.
//   InspectorModal과 분리 — 선택과 관리를 명확히 구분
import React, { useState } from 'react';
import { ymdKST } from '../meToday.js';   // 4.88: 화면 날짜는 KST 한 벌(백업 파일 이름 시각은 useStaffActions 로 옮김 — 5.43)
import { inspectorStatus } from '../inspectorStatus.js';
import { X, UserPlus, Trash2, Shield, RefreshCw, Download } from 'lucide-react';
import { STAFF_LIST, STAFF_NAMES, displayRole, compareStaff, isVisibleStaff, isChief, isTester } from '../staffList.js';   // 1.71: 직책 표시·정렬 단일 소스
import { getAdminDeviceId, MAX_TRUSTED_DEVICES, getAdminNames, isAdminName, adminEntry, OWNER_NAME, isOwnerName, hasRecoveryCode } from '../adminGuard.js';   // V9.05 · V9.09 다중 관리자 · V9.10 소유자 고정 · 2.53 복구 코드
import useStaffActions, { composeStaffRole, shownStaffRole, STAFF_RANKS, STAFF_DUTIES } from '../useStaffActions.js';   // 5.42: 권한·접근·퇴사 저장 처리기 한 벌 · 5.43 직급·직책 꼴 한 벌

export default function StaffManagerModal({ current, inspectors, extraStaff = {}, deletedStaff = {}, onClose }) {
  // ── 5.42: 권한·접근·퇴사 저장 처리기는 useStaffActions 한 벌 — 관리앱 «출입» 화면과 같이 쓴다(여기는 종전 글 그대로 · words 기본값 'modal').
  //   옮긴 것 — 관리자 보호 정보(guardInfo) · 개발용 접근(1.41) · 매트릭스 편집 권한(1.80) · 테스터(1.81) · 접근 온오프(3.76) · 관리자 권한(V9.09) · 퇴사·복구·접속 기록 제거(V9.10·M5.74).
  //   5.43 — 신뢰 기기 해제·비밀번호 변경·복구 코드·백업·신규 직원 추가 처리기도 같은 한 벌로 옮겼다(관리앱 «기타» 타일과 같이 쓴다 · 이 창의 글·확인은 종전 그대로).
  const { guardInfo, adminNames, devAccess, devBusy, handleToggleDev, execView, execBusy, handleToggleExec, matrixEditors, mxBusy, handleToggleMatrix, testerBusy, handleToggleTester,
    staffOff, offBusy, handleToggleOff, handleGrantAdmin, handleRevokeAdmin, handleDeleteStaff, handleRestore, handleKickInspector,
    handleAddStaff, handleRemoveDevice, handleChangePw, handleMakeRecovery, recoveryShown, setRecoveryShown, downloadBackup, backupBusy } = useStaffActions({ current, extraStaff, inspectors });

  const [newName, setNewName] = useState('');
  // TallyOne 1.74: 직급·직책 두 칸 (검수사 확정 2026-08-15)
  //   *"직급 직책 칸을 보여주시고 직책에 검수를 기본으로 넣어 주면 전 이름만 넣고 저장 누르면 되게끔"*
  //   저장 형식은 명단 규약 그대로 「직급(직책)」 한 덩어리. 직책이 '검수'면 괄호 없이 직급만/검수만 쓴다.
  const [newRank, setNewRank] = useState('');     // 직급 — 없으면 빈칸
  const [newDuty, setNewDuty] = useState('검수'); // 직책 — 기본 검수
  const composedRole = composeStaffRole(newRank, newDuty);   // 5.43: 저장 꼴은 useStaffActions 한 벌
  const [filter, setFilter] = useState('all'); // all | inspectors | staff

  // 관리자 아니면 차단
  if (!isAdminName(guardInfo, current)) {
    return (
      <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-3">
        <div className="bg-ink-900 border border-red-700 rounded-btn p-6 max-w-sm text-center">
          <div className="text-red-300 font-bold mb-2">⛔ 권한 없음</div>
          <div className="text-dim-200 text-sm mb-4">인원 관리는 관리자(<b>{getAdminNames(guardInfo).join(', ')}</b>)만 가능합니다.</div>
          <button onClick={onClose} className="bg-ink-750 px-4 py-2 rounded text-white">확인</button>
        </div>
      </div>
    );
  }

  // 전체 명단: STAFF_LIST (기본) + extraStaff (Firebase 동적) 합침
  const extraList = Object.values(extraStaff || {}).filter(s => s && s.name);
  const allStaff = [
    ...STAFF_LIST,
    ...extraList.filter(s => !STAFF_NAMES.includes(s.name)),
  ];

  // 현재 접속 중인 검수원 (Firebase inspectors)
  const inspectorList = Object.values(inspectors || {}).filter(i => i && i.name);
  const inspectorMap = Object.fromEntries(inspectorList.map(i => [i.name, i]));

  // 필터링 (퇴사자 제외 기본 / 별도 보기 가능)
  const isDeleted = (name) => !!deletedStaff[name];
  let filtered;
  if (filter === 'inspectors') filtered = allStaff.filter(s => inspectorMap[s.name] && !isDeleted(s.name));
  else if (filter === 'deleted') filtered = allStaff.filter(s => isDeleted(s.name));
  else filtered = allStaff.filter(s => !isDeleted(s.name));
  // TallyOne 1.71: 직책 1차 · 직급 2차 정렬(검수사 확정 2026-08-15). 직급은 순서에만 쓰고 화면엔 안 보인다.
  // TallyOne 1.73: 개발·시험 계정은 소유자에게만 보인다.
  filtered = [...filtered].filter(s => isVisibleStaff(s.name, isOwnerName(current))).sort(compareStaff);

  const handleAdd = async () => {   // 5.43: 검사·확인·저장은 useStaffActions.handleAddStaff 한 벌(관리앱 «기타 › 인원 추가»와 같음)
    if (await handleAddStaff(newName, newRank, newDuty)) { setNewName(''); setNewRank(''); setNewDuty('검수'); }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-3">
      <div className="bg-ink-900 border border-amber-700 rounded-btn w-full max-w-md max-h-[90vh] flex flex-col">
        {/* 헤더 */}
        <div className="flex items-center justify-between p-4 border-b border-line">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-amber-400" />
            <div>
              <div className="font-bold text-amber-200">인원 관리</div>
              <div className="text-2xs text-dim-300">관리자: {adminNames.join(', ')}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={downloadBackup} disabled={backupBusy}
              className="px-2.5 py-1.5 bg-emerald-700 hover:bg-emerald-600 disabled:bg-ink-750 disabled:text-dim-400 text-white rounded text-xs font-bold flex items-center gap-1"
              title="Firebase 전체 데이터 JSON 백업">
              <Download className="w-3.5 h-3.5"/>
              {backupBusy ? '백업 중...' : '백업'}
            </button>
            <button onClick={onClose} className="p-1 hover:bg-ink-750 rounded">
              <X className="w-5 h-5 text-dim-300" />
            </button>
          </div>
        </div>

        {/* V9.05: 관리자 이름 보호 — 신뢰 기기 관리 */}
        <div className="px-4 py-2 border-b border-line bg-ink-800/40">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <div className="text-xxs font-bold text-amber-300">🔐 {current} 보호 — 신뢰 기기 {Object.keys(adminEntry(guardInfo, current)?.devices || {}).length}/{MAX_TRUSTED_DEVICES}</div>
            <div className="flex items-center gap-1">
              {/* ★ 2.53: 복구 코드 — 소유자에게만. 잠기면 아무도 못 열어 주기 때문이다(adminGuard.ownerCanUnlock 참조). */}
              {isOwnerName(current) && (
                <button onClick={handleMakeRecovery}
                  title="잠겼을 때 쓸 코드를 만들어 파일로 저장합니다. 화면에 한 번만 보여 줍니다."
                  className={`text-2xs px-2 py-1 rounded ${hasRecoveryCode(guardInfo, current)
                    ? 'bg-ink-750 hover:bg-ink-700 text-dim-100' : 'bg-amber-600/80 hover:bg-amber-600 text-white font-bold'}`}>
                  {hasRecoveryCode(guardInfo, current) ? '🔑 복구 코드 다시 만들기' : '🔑 복구 코드 만들기'}
                </button>
              )}
              <button onClick={handleChangePw} className="text-2xs px-2 py-1 bg-ink-750 hover:bg-ink-700 rounded text-dim-100">
                {adminEntry(guardInfo, current)?.pwHash ? '비밀번호 변경' : '비밀번호 미설정'}
              </button>
            </div>
          </div>
          {/* ★ 2.53: 만든 코드는 여기 한 번만 뜬다. 창을 닫으면 다시 못 본다. */}
          {recoveryShown && (
            <div className="mt-2 p-2 rounded border border-amber-500/60 bg-amber-500/10">
              <div className="text-xxs font-bold text-amber-300">🔑 복구 코드 — 지금 적어 두십시오. 다시 보여주지 않습니다.</div>
              <div className="my-1 text-center text-sm font-bold tracking-widest text-white select-all mono">{recoveryShown}</div>
              <div className="text-3xs text-dim-200 leading-relaxed">
                파일로도 저장했습니다(다운로드 폴더). 인쇄하거나 안전한 곳에 두십시오.<br />
                한 번 쓰면 소멸합니다 — 쓰고 나면 새로 만드십시오.<br />
                잠겼을 때 로그인 화면의 「복구 코드로 열기」에서 씁니다.
              </div>
              <button onClick={() => setRecoveryShown('')}
                className="mt-1 w-full text-3xs py-1 bg-ink-750 hover:bg-ink-700 rounded text-dim-100">
                적었습니다 — 닫기
              </button>
            </div>
          )}
          {Object.entries(adminEntry(guardInfo, current)?.devices || {}).map(([devId, d]) => (
            <div key={devId} className="flex items-center justify-between mt-1 text-xxs text-dim-200">
              <span>
                {d?.label || devId}{devId === getAdminDeviceId() && <span className="text-emerald-400"> (현재 기기)</span>}
                {d?.addedAt ? <span className="text-dim-400"> · {ymdKST(d.addedAt)}</span> : null}
              </span>
              <button onClick={() => handleRemoveDevice(devId, d?.label)} className="text-red-400 hover:text-red-300 px-1.5">해제</button>
            </div>
          ))}
          {Object.keys(adminEntry(guardInfo, current)?.devices || {}).length === 0 && (
            <div className="text-2xs text-dim-400 mt-1">등록된 신뢰 기기 없음 — 검수원 선택에서 {current} 클릭 시 설정됩니다.</div>
          )}
        </div>

        {/* 필터 탭 */}
        <div className="flex gap-1 p-2 border-b border-line">
          <button onClick={() => setFilter('all')}
            className={`flex-1 py-2 text-xs rounded ${filter === 'all' ? 'bg-amber-700 text-white' : 'bg-ink-800 text-dim-200'}`}>
            재직 ({allStaff.filter(s => !deletedStaff[s.name]).length})
          </button>
          <button onClick={() => setFilter('inspectors')}
            className={`flex-1 py-2 text-xs rounded ${filter === 'inspectors' ? 'bg-emerald-700 text-white' : 'bg-ink-800 text-dim-200'}`}>
            접속 ({inspectorList.filter(i => !deletedStaff[i.name]).length})
          </button>
          <button onClick={() => setFilter('deleted')}
            className={`flex-1 py-2 text-xs rounded ${filter === 'deleted' ? 'bg-red-800 text-white' : 'bg-ink-800 text-dim-200'}`}>
            퇴사 ({Object.keys(deletedStaff).length})
          </button>
        </div>

        {/* 신규 추가 폼 */}
        <div className="p-3 border-b border-line bg-ink-800/30">
          <div className="text-xs text-dim-300 mb-2 flex items-center gap-1"><UserPlus className="w-3 h-3"/> 신규 직원 추가</div>
          {/* TallyOne 1.74: 이름만 넣고 저장 — 직책은 «검수»가 기본. 직급·직책 있는 사람이 오면 그때 고른다. */}
          <div className="flex gap-2">
            <input type="text" value={newName} onChange={e => setNewName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleAdd(); }}
              placeholder="이름" className="flex-1 min-w-0 bg-ink-900 border border-line-strong rounded px-2 py-1.5 text-sm text-dim-100"/>
            <button onClick={handleAdd}
              className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded text-sm font-bold">저장</button>
          </div>
          <div className="flex gap-2 mt-1.5 items-center">
            <label className="text-2xs text-dim-400 w-7 shrink-0">직급</label>
            <select value={newRank} onChange={e => setNewRank(e.target.value)}
              className="flex-1 min-w-0 bg-ink-900 border border-line-strong rounded px-2 py-1.5 text-sm text-dim-100">
              <option value="">없음</option>
              {STAFF_RANKS.map((r) => <option key={r}>{r}</option>)}
            </select>
            <label className="text-2xs text-dim-400 w-7 shrink-0 text-right">직책</label>
            <select value={newDuty} onChange={e => setNewDuty(e.target.value)}
              className="flex-1 min-w-0 bg-ink-900 border border-line-strong rounded px-2 py-1.5 text-sm text-dim-100">
              {STAFF_DUTIES.map((d) => <option key={d}>{d}</option>)}{/* 1.79: 테스터 — 수석과 동일 권한 + 비번 잠금, 소유자 고유만 제외 */}
            </select>
          </div>
          <div className="mt-1 text-2xs text-dim-400">
            저장되는 값 <span className="text-dim-200 font-bold">{composedRole}</span>
            <span className="ml-1">· 화면 표기 <span className="text-amber-300 font-bold">{shownStaffRole(newRank, newDuty)}</span></span>
          </div>
        </div>

        {/* 명단 리스트 */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filtered.map(s => {
            const _st = inspectorStatus(inspectorMap[s.name]);   // V7.94-14: 공용 판정
            const isActive = _st === 'working';
            const isLoggedIn = _st === 'online';
            const isOnline = !!inspectorMap[s.name];
            const isDynamic = !STAFF_NAMES.includes(s.name);  // Firebase에 동적 추가된 직원
            return (
              <div key={s.name} className="flex flex-wrap items-center gap-2 px-2 py-1.5 bg-ink-800/50 border border-line rounded" data-staff-row={s.name}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  isAdminName(guardInfo, s.name) ? 'bg-amber-500 text-ink-950' : 'bg-ink-700 text-dim-100'
                }`}>{s.name[0]}</span>
                <div className="min-w-0" style={{ flex: '1 1 calc(100% - 2.5rem)' }} data-staff-name="1">{/* 5.55: 이름이 첫 줄을 다 쓰고 단추는 다음 줄로 내려간다 */}
                  <div className="flex flex-wrap items-center gap-1 text-sm font-bold text-dim-100">
                    {s.name}
                    {isOwnerName(s.name)
                      ? <span className="text-3xs bg-amber-600 text-ink-950 px-1 rounded font-black">소유자</span>
                      : isAdminName(guardInfo, s.name) && <span className="text-3xs bg-amber-900 text-amber-300 px-1 rounded">관리자</span>}
                    {isDynamic && <span className="text-3xs bg-purple-900 text-purple-300 px-1 rounded">추가됨</span>}
                    {devAccess[s.name] && <span className="text-3xs bg-cyan-900 text-cyan-300 px-1 rounded" title={`개발용 접근 — ${devAccess[s.name].grantedBy || ''} 부여`}>🛠 개발용</span>}
                    {execView && execView[s.name] && <span className="text-3xs bg-teal-900 text-teal-300 px-1 rounded" title={`임원진 — 조회·출력만 · ${execView[s.name].grantedBy || ''} 부여`}>👔 임원진</span>}
                    {matrixEditors.includes(s.name) && <span className="text-3xs bg-indigo-900 text-indigo-300 px-1 rounded" title="베이 매트릭스(베이사전) 편집 권한">📐 매트릭스</span>}
                    {isDeleted(s.name) && <span className="text-3xs bg-red-900 text-red-300 px-1 rounded">퇴사</span>}
                    {staffOff[s.name] && <span className="text-3xs bg-rose-900 text-rose-200 px-1 rounded font-bold" title={`접근 차단 — ${staffOff[s.name].by || ''} 설정`}>🚫 접근차단</span>}
                  </div>
                  {/* TallyOne 1.71: 이사급 이상만 직급, 그 아래는 직책. 직책 없으면 «검수». */}
                  <div className="text-2xs text-dim-300">{displayRole(s.name)}</div>
                </div>
                {isActive && <span className="text-3xs bg-emerald-700/40 text-emerald-300 px-1.5 py-0.5 rounded font-bold">●작업중</span>}
                {isLoggedIn && <span className="text-3xs bg-sky-900/50 text-sky-300 px-1.5 py-0.5 rounded font-bold">○로그인</span>}
                {isOnline && !isActive && !isLoggedIn && <span className="text-3xs bg-ink-750 text-dim-300 px-1.5 py-0.5 rounded">접속이력</span>}
                {/* 액션 버튼 */}
                {/* V9.09: 관리자 권한 부여·회수 — 인수인계 */}
                {!isDeleted(s.name) && (
                  isOwnerName(s.name) ? (
                    <span className="px-2 py-1 bg-ink-800 rounded text-amber-400/70 text-2xs font-bold" title="소유자 권한은 회수할 수 없습니다">
                      권한고정
                    </span>
                  ) : isAdminName(guardInfo, s.name) ? (
                    <button onClick={() => handleRevokeAdmin(s.name)}
                      className="px-2 py-1 bg-amber-800 hover:bg-amber-700 rounded text-amber-100 text-xs font-bold"
                      title={s.name === current ? '내 관리자 권한 내려놓기' : '관리자 권한 회수'}>
                      권한회수
                    </button>
                  ) : (
                    <button onClick={() => handleGrantAdmin(s.name)}
                      className="px-2 py-1 bg-ink-750 hover:bg-amber-800 rounded text-dim-100 hover:text-amber-100 text-xs font-bold"
                      title="관리자 권한 부여 — 비밀번호는 본인이 정합니다">
                      권한부여
                    </button>
                  )
                )}
                {/* 3.76: 접근 온오프 — 관리자에게만 보인다. 소유자·본인 행에는 단추를 두지 않는다(서버에서도 한 번 더 막는다). */}
                {!isDeleted(s.name) && isAdminName(guardInfo, current) && !isOwnerName(s.name) && s.name !== current && (
                  <button onClick={() => handleToggleOff(s.name)}
                    disabled={offBusy === s.name}
                    className={`px-2 py-1 rounded text-xs font-bold ${staffOff[s.name]
                      ? 'bg-rose-800 hover:bg-rose-700 text-rose-100'
                      : 'bg-emerald-800/70 hover:bg-emerald-700 text-emerald-100'} disabled:opacity-50`}
                    title={staffOff[s.name] ? '접근 차단 중 — 눌러서 켜면(온) 다시 들어올 수 있습니다' : '켜져 있음(온) — 눌러서 끄면(오프) 검수앱 접근이 막힙니다'}>
                    {offBusy === s.name ? '…' : (staffOff[s.name] ? 'OFF' : 'ON')}
                  </button>
                )}
                {/* 1.41: 개발용 접근 토글 — 관리자에게만 보인다(저장 시 서버에서 한 번 더 확인한다). */}
                {!isDeleted(s.name) && isAdminName(guardInfo, current) && !isOwnerName(s.name) && (
                  <button onClick={() => handleToggleDev(s.name, !devAccess[s.name])}
                    disabled={devBusy === s.name}
                    className={`px-2 py-1 rounded text-xs font-bold ${devAccess[s.name]
                      ? 'bg-cyan-800 hover:bg-cyan-700 text-cyan-100'
                      : 'bg-ink-750 hover:bg-cyan-900 text-dim-100 hover:text-cyan-100'} disabled:opacity-50`}
                    title={devAccess[s.name]
                      ? '개발용 접근 회수 — 수석 대시보드를 못 보게 됩니다'
                      : '개발용 접근 부여 — 수석 대시보드 화면만 열립니다(직급·비밀번호 변화 없음)'}>
                    {devBusy === s.name ? '…' : (devAccess[s.name] ? '개발회수' : '개발부여')}
                  </button>
                )}
                {/* 5.54: 임원진 자격 토글 — 관리자에게만 보인다(저장 때 서버에서 한 번 더 확인). 소유자 행에는 두지 않는다. */}
                {!isDeleted(s.name) && isAdminName(guardInfo, current) && !isOwnerName(s.name) && (
                  <button onClick={() => handleToggleExec(s.name, !(execView && execView[s.name]))}
                    disabled={execBusy === s.name}
                    className={`px-2 py-1 rounded text-xs font-bold ${execView && execView[s.name]
                      ? 'bg-teal-800 hover:bg-teal-700 text-teal-100'
                      : 'bg-ink-750 hover:bg-teal-900 text-dim-100 hover:text-teal-100'} disabled:opacity-50`}
                    title={execView && execView[s.name]
                      ? '임원진 자격 회수'
                      : '임원진 자격 부여 — 수석과 같은 범위를 보고 출력만(작업·관리 화면 없음)'}>
                    {execBusy === s.name ? '…' : (execView && execView[s.name] ? '임원회수' : '임원부여')}
                  </button>
                )}
                {/* 1.80: 매트릭스 편집 권한 토글 — 관리자에게만 보인다(저장 시 서버 판정 한 번 더). */}
                {!isDeleted(s.name) && isAdminName(guardInfo, current) && (
                  <button onClick={() => handleToggleMatrix(s.name, !matrixEditors.includes(s.name))}
                    disabled={mxBusy === s.name}
                    className={`px-2 py-1 rounded text-xs font-bold ${matrixEditors.includes(s.name)
                      ? 'bg-indigo-800 hover:bg-indigo-700 text-indigo-100'
                      : 'bg-ink-750 hover:bg-indigo-900 text-dim-100 hover:text-indigo-100'} disabled:opacity-50`}
                    title={matrixEditors.includes(s.name)
                      ? '매트릭스 편집 권한 회수'
                      : '매트릭스 편집 권한 부여 — 베이 매트릭스(베이사전)를 만들고 고칠 수 있습니다'}>
                    {mxBusy === s.name ? '…' : (matrixEditors.includes(s.name) ? '📐회수' : '📐부여')}
                  </button>
                )}
                {/* 1.81: 테스터 부여/회수 — 기존 인원의 직책에 (테스터)를 얹었다 뗐다 한다.
                    이미 수석검수·부수석인 사람은 얹을 게 없어 버튼을 숨긴다. */}
                {!isDeleted(s.name) && isAdminName(guardInfo, current) && !isOwnerName(s.name)
                  && (isTester(s.name) || !isChief(s.name)) && (
                  <button onClick={() => handleToggleTester(s.name)}
                    disabled={testerBusy === s.name}
                    className={`px-2 py-1 rounded text-xs font-bold ${isTester(s.name)
                      ? 'bg-purple-800 hover:bg-purple-700 text-purple-100'
                      : 'bg-ink-750 hover:bg-purple-900 text-dim-100 hover:text-purple-100'} disabled:opacity-50`}
                    title={isTester(s.name)
                      ? '테스터 회수 — 원래 직급으로 돌아갑니다'
                      : '테스터 부여 — 수석 기능까지 전부 사용(소유자 고유만 제외). 직급은 유지됩니다'}>
                    {testerBusy === s.name ? '…' : (isTester(s.name) ? '테스터회수' : '테스터부여')}
                  </button>
                )}
                {(
                  <div className="flex gap-1">
                    {isDeleted(s.name) ? (
                      <button onClick={() => handleRestore(s.name)}
                        className="px-2 py-1 bg-emerald-700 hover:bg-emerald-600 rounded text-white text-xs font-bold" title="복구 (재입사)">
                        복구
                      </button>
                    ) : (
                      <>
                        {isOnline && !isOwnerName(s.name) && (
                          <button onClick={() => handleKickInspector(s.name)}
                            className="p-1.5 hover:bg-orange-900/40 rounded text-orange-400" title="접속 기록 제거">
                            <RefreshCw className="w-3.5 h-3.5"/>
                          </button>
                        )}
                        <button onClick={() => handleDeleteStaff(s.name)}
                          className="p-1.5 hover:bg-red-900/40 rounded text-red-400" title="퇴사 처리">
                          <Trash2 className="w-3.5 h-3.5"/>
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="p-3 border-t border-line text-2xs text-dim-400">
          🗑 퇴사 처리 (접속 차단, 복구 가능 · 관리자면 권한도 함께 삭제) · 🔄 접속 기록만 제거 · 소유자({OWNER_NAME}) 권한은 고정
        </div>
      </div>
    </div>
  );
}
