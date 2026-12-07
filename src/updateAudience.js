// 업데이트 알림(배너) 대상 판정 — 판 설명(APP_NOTE) 맨 앞의 «[수석]» 표지가 있으면 부수석 이상에게만 알림을 보인다.
//   검수사 2026-11-16 22:02 «수석자료 수정시는 업데이트 알림을 부수석이상에게만 보이게 하세요».
//   표지는 build.sh 가 sw.js NOTE 로 그대로 옮기고, 배너(UpdatePrompt)가 여기서 떼어 읽는다. 앱은 알림 없이도 다음 접속 때 새 판을 받는다(네트워크 우선).
export const CHIEF_ONLY_MARK = '[수석]';
//  5.44(02c-2) — «[관리]» 표지는 소유자(관리앱) 몫인 판 — 소유자만 배너를 본다. 나머지(수석 포함)는 알림 없이 다음 접속 때 새 판을 받는다.
//    (02d) 5.44 자신은 «[수석]» 으로 올린다 — 배포 순간 배너를 판정하는 5.43 폰은 «[관리]» 를 몰라 모두에게 글자째 띄운다. 이 표지는 5.44 가 깔린 다음 판부터 쓴다.
//    규칙 «개발자·소유자 전용 수정은 배너에 내지 않는다». 막힌 사람은 막힌 화면이 배너보다 앞이라 원래 배너를 보지 않는다.
export const OWNER_ONLY_MARK = '[관리]';

/** APP_NOTE 한 줄을 { chiefOnly, ownerOnly, text } 로 가른다 — text 는 표지를 뗀 화면용 글. */
export function splitNoteAudience(note) {
  const s = String(note || '').trim();
  if (s.startsWith(CHIEF_ONLY_MARK)) return { chiefOnly: true, ownerOnly: false, text: s.slice(CHIEF_ONLY_MARK.length).trim() };
  if (s.startsWith(OWNER_ONLY_MARK)) return { chiefOnly: false, ownerOnly: true, text: s.slice(OWNER_ONLY_MARK.length).trim() };
  return { chiefOnly: false, ownerOnly: false, text: s };
}

/** 이 사람에게 그 알림을 보여도 되는가 — 수석 전용은 수석검수·부수석·테스터·소유자 · 관리 전용은 소유자만. isChief/isOwner 는 호출부가 넘긴다(순환 import 방지). */
export function canSeeUpdateNote(note, { isChief = false, isOwner = false } = {}) {
  const a = splitNoteAudience(note);
  if (a.ownerOnly) return !!isOwner;
  return !a.chiefOnly || !!isChief || !!isOwner;
}
