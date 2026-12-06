// 인원 권한·접근·퇴사 저장 처리기 한 벌 — 인원 관리 창(StaffManagerModal)과 관리앱 «출입» 화면(OwnerPage)이 같이 쓴다. 저장·확인 순서·금지 규칙은 한 벌이고, 확인창 글만 화면에 따라 두 벌(words)이다
//   5.42 — 인원 관리 창 안에 있던 처리기(개발용·매트릭스·테스터·접근·관리자 권한·퇴사·복구·접속 기록 제거)를 뜻을 바꾸지 않고 여기로 옮겼다.
//   words 'modal' = 인원 관리 창의 종전 글 그대로 · 'gate' = «출입» 화면 글(열림/막힘·[열기]/[막기] 로만 말한다 — 검수사 2026-12-06 17:07 «차단.허용.막기.열기 한눈에 들어 오지 않습니다»).
//   notify 를 주면 alert 대신 그 함수로 알린다(화면 안 알림 줄).
import React, { useState } from 'react';
import { getStaffRole, isTester, splitRole } from './staffList.js';
import { fbDeleteStaff, fbDeleteInspector, fbMarkDeletedStaff, fbUnmarkDeletedStaff, fbGetAdminGuard, fbUpdateAdminGuard, fbSubscribeDevAccess, fbSetDevAccess, fbSubscribeMatrixEditors, fbSetMatrixEditors, fbSetStaffRole, fbSubscribeStaffOff, fbSetStaffOff } from './firebase.js';
import { getAdminNames, isAdminName, ADMIN_NAME, OWNER_NAME, isOwnerName, canRevokeAdmin } from './adminGuard.js';

const SAVE_FAIL = '저장 실패 — 네트워크를 확인하세요.';
const SAY = {
  modal: {
    devOn: (name) => `개발용 접근 부여: ${name}\n\n수석 대시보드 화면을 볼 수 있게 됩니다.\n· 직급은 바뀌지 않습니다.\n· 비밀번호 잠금은 걸리지 않습니다.\n· 마감 텔리 생성·복원·최종 저장은 여전히 수석만 가능합니다.`,
    devOff: (name) => `개발용 접근 회수: ${name}`,
    devNotAdmin: '관리자만 개발용 접근을 주고 뺄 수 있습니다.',
    mxOn: (name) => `매트릭스 편집 권한 부여: ${name}\n\n베이 매트릭스(베이사전)를 만들고 고칠 수 있게 됩니다.\n· 매트릭스는 배 구조의 정본입니다 — 잘못 고치면 전 화면이 틀어집니다.`,
    mxOff: (name) => `매트릭스 편집 권한 회수: ${name}`,
    mxLast: '마지막 권한자는 회수할 수 없습니다(잠금 방지).',
    mxNotAuth: '관리자 또는 기존 권한자만 매트릭스 권한을 주고 뺄 수 있습니다.',
    testerOn: (name, cur, next) => `테스터 부여: ${name}\n\n직책이 «${cur || '검수'}» → «${next}» 로 바뀝니다.\n· 수석 대시보드·마감텔리까지 전 기능을 쓸 수 있습니다(소유자 고유만 제외).\n· 첫 로그인 때 본인 비밀번호(4자 이상)를 정하는 창이 뜹니다.`,
    testerOff: (name, next) => `테스터 회수: ${name} — 직책이 «${next}» 로 돌아갑니다.`,
    offConfirm: (name) => `접근 차단(오프): ${name}\n\n· 이 사람 화면은 자물쇠 그림만 보이고 아무것도 쓸 수 없습니다.\n· 지금 로그인해 있어도 바로 자물쇠로 덮입니다.\n· 직책·관리자 권한·기록은 그대로입니다. 온으로 돌리면 메뉴가 바로 정상으로 보입니다.`,
    offNotAdmin: '관리자만 접근을 켜고 끌 수 있습니다.',
    offOwner: `${OWNER_NAME} 님은 앱 소유자라 접근을 막을 수 없습니다.`,
    offSelf: '본인은 끌 수 없습니다(잠금 방지).',
    grantConfirm: (name) => `"${name}" 님에게 관리자 권한을 주시겠습니까?\n\n· 인원 관리 · 항차 삭제 · 기기 관리를 할 수 있게 됩니다.\n· 비밀번호는 본인이 첫 선택 때 직접 정합니다(내 비밀번호는 알려주지 않아도 됩니다).\n· 언제든 회수할 수 있고, 퇴사 처리하면 권한도 함께 사라집니다.`,
    grantDone: (name) => `✅ "${name}" 관리자 권한 부여 완료.\n그 분이 검수원 선택에서 자기 이름을 고르면 비밀번호를 정하게 됩니다.`,
    revokeOwner: `${OWNER_NAME} 님은 앱 소유자입니다.\n관리자 권한을 회수할 수 없습니다.`,
    revokeLast: '마지막 관리자는 회수할 수 없습니다.\n먼저 다른 사람에게 권한을 준 뒤 회수하세요.',
    revokeConfirm: (name) => `"${name}" 님의 관리자 권한을 회수하시겠습니까?`,
    revokeDone: (name) => `"${name}" 관리자 권한을 회수했습니다.`,
    delAdmin: (name) => `"${name}" — 퇴사 처리하시겠습니까?\n\n⚠ 관리자 권한도 함께 삭제됩니다.\n(접속 차단 + 명단 숨김. 복구해도 권한은 다시 부여해야 합니다)`,
    delPlain: (name) => `"${name}" — 퇴사 처리하시겠습니까?\n(접속 차단 + 명단 숨김. 복구 가능)`,
  },
  gate: {
    devOn: (name) => `개발용 권한을 줍니다: ${name}\n\n수석 대시보드 화면을 볼 수 있게 됩니다.\n· 직급은 바뀌지 않습니다.\n· 비밀번호 잠금은 걸리지 않습니다.\n· 마감 텔리 생성·복원·최종 저장은 여전히 수석만 가능합니다.`,
    devOff: (name) => `개발용 권한을 거둡니다: ${name}`,
    devNotAdmin: '관리자만 개발용 권한을 주고 거둘 수 있습니다.',
    mxOn: (name) => `매트릭스 편집 권한을 줍니다: ${name}\n\n베이 매트릭스(베이사전)를 만들고 고칠 수 있게 됩니다.\n· 매트릭스는 배 구조의 정본입니다 — 잘못 고치면 전 화면이 틀어집니다.`,
    mxOff: (name) => `매트릭스 편집 권한을 거둡니다: ${name}`,
    mxLast: '마지막 권한자의 권한은 거둘 수 없습니다(잠금 방지).',
    mxNotAuth: '관리자 또는 기존 권한자만 매트릭스 권한을 주고 거둘 수 있습니다.',
    testerOn: (name, cur, next) => `테스터 권한을 줍니다: ${name}\n\n직책이 «${cur || '검수'}» → «${next}» 로 바뀝니다.\n· 수석 대시보드·마감텔리까지 전 기능을 쓸 수 있습니다(소유자 고유만 제외).\n· 첫 로그인 때 본인 비밀번호(4자 이상)를 정하는 창이 뜹니다.`,
    testerOff: (name, next) => `테스터 권한을 거둡니다: ${name} — 직책이 «${next}» 로 돌아갑니다.`,
    offConfirm: (name) => `${name} 님을 막습니다.\n\n· 이 사람 화면은 자물쇠와 사용 요청서만 보이고 아무것도 쓸 수 없습니다.\n· 지금 로그인해 있어도 바로 자물쇠로 덮입니다.\n· 직책·관리자 권한·기록은 그대로입니다. 다시 열면 메뉴가 바로 정상으로 보입니다.`,
    offNotAdmin: '관리자만 사람을 막고 열 수 있습니다.',
    offOwner: `${OWNER_NAME} 님은 앱 소유자라 막을 수 없습니다.`,
    offSelf: '본인은 막을 수 없습니다(잠금 방지).',
    grantConfirm: (name) => `"${name}" 님에게 관리자 권한을 주시겠습니까?\n\n· 인원 관리 · 항차 삭제 · 기기 관리를 할 수 있게 됩니다.\n· 비밀번호는 본인이 첫 선택 때 직접 정합니다(내 비밀번호는 알려주지 않아도 됩니다).\n· 언제든 거둘 수 있고, 퇴사 처리하면 권한도 함께 사라집니다.`,
    grantDone: (name) => `✅ "${name}" 님에게 관리자 권한을 주었습니다.\n그 분이 검수원 선택에서 자기 이름을 고르면 비밀번호를 정하게 됩니다.`,
    revokeOwner: `${OWNER_NAME} 님은 앱 소유자입니다.\n관리자 권한을 거둘 수 없습니다.`,
    revokeLast: '마지막 관리자의 권한은 거둘 수 없습니다.\n먼저 다른 사람에게 권한을 준 뒤 거두세요.',
    revokeConfirm: (name) => `"${name}" 님의 관리자 권한을 거두시겠습니까?`,
    revokeDone: (name) => `"${name}" 님의 관리자 권한을 거두었습니다.`,
    delAdmin: (name) => `"${name}" — 퇴사 처리하시겠습니까?\n\n⚠ 관리자 권한도 함께 삭제됩니다.\n(로그인 못 함 + 명단 숨김. 복구해도 권한은 다시 주어야 합니다)`,
    delPlain: (name) => `"${name}" — 퇴사 처리하시겠습니까?\n(로그인 못 함 + 명단 숨김. 복구 가능)`,
  },
};

export default function useStaffActions({ current, extraStaff = {}, inspectors = {}, words = 'modal', notify = null }) {
  const T = SAY[words] || SAY.modal;
  const tell = (m) => { if (typeof notify === 'function') notify(m); else window.alert(m); };
  const inspectorMap = Object.fromEntries(Object.values(inspectors || {}).filter(i => i && i.name).map(i => [i.name, i]));

  // ── V9.05: 관리자 이름 보호 — 신뢰 기기 관리 ────────────────────────────
  const [guardInfo, setGuardInfo] = useState(null);
  React.useEffect(() => {
    let alive = true;
    fbGetAdminGuard().then(g => { if (alive) setGuardInfo(g); });
    return () => { alive = false; };
  }, []);
  // ── TallyOne 1.41: 개발용 접근 (검수사 지시 2026-08-10) ──────────────────────
  //   *"클로드가 코드수정을 수월하게 하기 위해서 입니다. 직급은 없이 개발용으로 하면 됩니다."*
  //   수석 대시보드 **화면만** 열어 준다. 직급도 아니고 비밀번호 잠금 대상도 아니다.
  //   화면 안의 마감 텔리 생성·아카이브 복원·정리·최종 저장은 여전히 수석만 할 수 있다.
  const [devAccess, setDevAccessState] = useState({});
  React.useEffect(() => fbSubscribeDevAccess(setDevAccessState), []);
  const [devBusy, setDevBusy] = useState('');
  const handleToggleDev = async (name, on) => {
    if (on && !window.confirm(T.devOn(name))) return;
    if (!on && !window.confirm(T.devOff(name))) return;
    setDevBusy(name);
    const r = await fbSetDevAccess(current, name, on);
    setDevBusy('');
    if (!r.ok) {
      tell(r.reason === 'not_admin'
        ? T.devNotAdmin
        : SAVE_FAIL);
    }
  };

  // ── TallyOne 1.80: 매트릭스 편집 권한 (검수사 확정 2026-08-17) ──────────────
  //   *"베이 매트릭스 편집 이권한도 인원관리로 들어가야 할듯 합니다. 지금은 선박을 하나
  //    선택해야만 정할수 있게 되어 있습니다."*
  //   저장은 기존 matrix_editors 노드 그대로 — 빌더 안 「권한자 관리」 패널과 같은 명단을 본다.
  //   fbSetMatrixEditors 자격은 1.80 에서 «명단 포함 ∨ 관리자»로 넓혔다(인원관리는 관리자 전용 화면).
  const [matrixEditors, setMatrixEditors] = useState([]);
  React.useEffect(() => fbSubscribeMatrixEditors(setMatrixEditors), []);
  const [mxBusy, setMxBusy] = useState('');
  const handleToggleMatrix = async (name, on) => {
    if (on && !window.confirm(T.mxOn(name))) return;
    if (!on && !window.confirm(T.mxOff(name))) return;
    if (!on && matrixEditors.length <= 1) { tell(T.mxLast); return; }
    setMxBusy(name);
    const next = on ? [...matrixEditors, name] : matrixEditors.filter(e => e !== name);
    const r = await fbSetMatrixEditors(current, next);
    setMxBusy('');
    if (!r.ok) {
      tell(r.reason === 'not_authorized'
        ? T.mxNotAuth
        : r.reason === 'empty_not_allowed'
          ? T.mxLast
          : SAVE_FAIL);
    }
  };

  // ── TallyOne 1.81: 기존 인원 테스터 부여/회수 (검수사 확정 2026-08-17) ────────
  //   왜 — *"임원들에게 테스터 자격을 부여하고 앱 설명을 하기 위해서"* · *"임원 전체가 아니고 한두명".*
  //   임원은 전부 코드 명단의 기존 인원이라 «지웠다 재추가»가 불가능(중복 거부) — 행별 토글이 답이다.
  //   직급은 살리고 직책만 얹는다: 회장 → 회장(테스터), 회수하면 회장. 서버 role 이 코드 명단보다
  //   우선하므로 재배포 없이 반영된다. 테스터는 잠금 대상 — 첫 로그인 때 본인 비밀번호를 정한다.
  const [testerBusy, setTesterBusy] = useState('');
  const grantTesterRole = (role) => { const { rank } = splitRole(role); return rank && rank !== '검수' ? `${rank}(테스터)` : '테스터'; };
  const revokeTesterRole = (role) => { const { rank } = splitRole(role); return rank && rank !== '테스터' ? rank : '검수'; };
  const handleToggleTester = async (name) => {
    const cur = getStaffRole(name);
    const on = !isTester(name);
    const next = on ? grantTesterRole(cur) : revokeTesterRole(cur);
    if (on && !window.confirm(T.testerOn(name, cur, next))) return;
    if (!on && !window.confirm(T.testerOff(name, next))) return;
    setTesterBusy(name);
    const ok = await fbSetStaffRole(name, next);
    setTesterBusy('');
    if (!ok) tell(SAVE_FAIL);
  };

  // ── TallyOne 3.76: 접근 온오프 (검수사 지시 2026-10-03) ──────────────────────────
  //   *"인원관리에서 온오프 기능을 만들어서 주세요 오프하면 접근불허 메시지와 함께 사용을 못하게 막습니다."*
  //   퇴사 처리와 다르다 — 직책·관리자 권한·기록은 그대로이고, 온으로 되돌리면 바로 들어온다. 소유자·본인은 끌 수 없다.
  const [staffOff, setStaffOffState] = useState({});
  React.useEffect(() => fbSubscribeStaffOff(setStaffOffState), []);
  const [offBusy, setOffBusy] = useState('');
  const handleToggleOff = async (name) => {
    const turnOff = !staffOff[name];
    if (turnOff && !window.confirm(T.offConfirm(name))) return;
    setOffBusy(name);
    const r = await fbSetStaffOff(current, name, turnOff);
    setOffBusy('');
    if (!r.ok) {
      tell(r.reason === 'not_admin' ? T.offNotAdmin
        : r.reason === 'owner' ? T.offOwner
        : r.reason === 'self' ? T.offSelf
        : SAVE_FAIL);
    }
    return r;
  };

  // ── V9.09(2026-07-26): 관리자 권한 부여·회수 — 인수인계용 ─────────────────
  //   왜: 관리자 이름이 소스에 박혀 있어 담당자가 바뀌면 재배포해야만 넘길 수 있었다.
  //   원칙 — 비밀번호는 관리자마다 따로. 권한을 줘도 내 비밀번호를 알려줄 필요가 없고,
  //   받은 사람이 첫 선택 때 자기 것을 정한다. 마지막 1명은 회수 불가(잠김 방지).
  const adminNames = getAdminNames(guardInfo);
  const handleGrantAdmin = async (name) => {
    if (isAdminName(guardInfo, name)) return;
    if (!window.confirm(T.grantConfirm(name))) return;
    const ok = await fbUpdateAdminGuard({
      [`admins/${name}/grantedBy`]: current,
      [`admins/${name}/grantedAt`]: Date.now(),
      [`admins/${name}/revoked`]: null,
    });
    if (!ok) { tell(SAVE_FAIL); return; }
    // 구버전(단일 관리자) 상태였다면 현재 관리자도 admins 목록으로 옮겨 적는다(마이그레이션)
    if (!guardInfo?.admins && guardInfo?.pwHash) {
      await fbUpdateAdminGuard({
        [`admins/${ADMIN_NAME}/pwHash`]: guardInfo.pwHash,
        [`admins/${ADMIN_NAME}/salt`]: guardInfo.salt,
        [`admins/${ADMIN_NAME}/devices`]: guardInfo.devices || {},
        [`admins/${ADMIN_NAME}/grantedBy`]: '(초기)',
      });
    }
    const g = await fbGetAdminGuard(); setGuardInfo(g);
    tell(T.grantDone(name));
  };
  const handleRevokeAdmin = async (name) => {
    // V9.10: 소유자(개발·운영자) 권한은 회수 불가 — 앱이 쓰이는 한 유지돼야 버그를 고칠 수 있다.
    if (isOwnerName(name)) { tell(T.revokeOwner); return; }
    if (!canRevokeAdmin(guardInfo, name)) { tell(T.revokeLast); return; }
    if (name === current && !window.confirm(
      `본인 권한을 내려놓습니다.\n이후 관리 기능을 쓸 수 없게 됩니다. 계속할까요?`)) return;
    if (name !== current && !window.confirm(T.revokeConfirm(name))) return;
    const ok = await fbUpdateAdminGuard({ [`admins/${name}`]: null });
    if (!ok) { tell(SAVE_FAIL); return; }
    const g = await fbGetAdminGuard(); setGuardInfo(g);
    tell(T.revokeDone(name));
  };

  // V9.10(2026-07-26): 퇴사 처리 규칙 정리
  //   · 소유자 — 퇴사 처리해도 관리자 권한·접속은 그대로. 앱이 쓰이는 한 유지돼야 한다.
  //   · 그 외 관리자 — 퇴사 처리하면 관리자 권한이 함께 삭제된다(먼저 회수할 필요 없음).
  const handleDeleteStaff = async (name) => {
    const owner = isOwnerName(name);
    const wasAdmin = !owner && isAdminName(guardInfo, name);
    const msg = owner
      ? `"${name}" — 퇴사 처리하시겠습니까?\n\n소유자이므로 관리자 권한과 앱 접속은 그대로 유지됩니다.\n(명단에만 퇴사로 표시)`
      : wasAdmin
        ? T.delAdmin(name)
        : T.delPlain(name);
    if (!window.confirm(msg)) return;
    try {
      // 관리자였다면 권한 먼저 삭제 (소유자는 제외)
      if (wasAdmin) {
        const ok = await fbUpdateAdminGuard({ [`admins/${name}`]: null });
        if (!ok) { tell('관리자 권한 삭제 실패 — 네트워크를 확인하세요. 퇴사 처리를 중단합니다.'); return; }
      }
      // Firebase 동적 명단에 있으면 삭제
      if (extraStaff[name]) await fbDeleteStaff(name);
      // 검수원 활동 기록 삭제
      if (inspectorMap[name]) await fbDeleteInspector(name);
      // M5.74: 코드 명단도 deletedStaff 마커로 제외 (퇴사자 처리)
      await fbMarkDeletedStaff(name);
      if (wasAdmin) { const g = await fbGetAdminGuard(); setGuardInfo(g); }
    } catch (e) {
      tell('삭제 실패: ' + e.message);
    }
  };

  // M5.74: 퇴사 처리 복구
  const handleRestore = async (name) => {
    if (!window.confirm(`"${name}" — 복구하시겠습니까?\n(다시 접속 가능)`)) return;
    try {
      await fbUnmarkDeletedStaff(name);
    } catch (e) {
      tell('복구 실패: ' + e.message);
    }
  };

  const handleKickInspector = async (name) => {
    if (isOwnerName(name)) { tell(`${OWNER_NAME} 님은 앱 소유자입니다.\n접속 기록을 제거할 수 없습니다.`); return; }
    if (!window.confirm(`"${name}" 접속 기록을 제거하시겠습니까?\n(명단에는 남음, 다시 접속 가능)`)) return;
    try {
      await fbDeleteInspector(name);
    } catch (e) {
      tell('제거 실패: ' + e.message);
    }
  };

  return {
    guardInfo, setGuardInfo, adminNames, inspectorMap,
    devAccess, devBusy, handleToggleDev,
    matrixEditors, mxBusy, handleToggleMatrix,
    testerBusy, handleToggleTester,
    staffOff, offBusy, handleToggleOff,
    handleGrantAdmin, handleRevokeAdmin,
    handleDeleteStaff, handleRestore, handleKickInspector,
  };
}
