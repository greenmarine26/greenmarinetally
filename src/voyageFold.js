// 항차 한 벌을 화면·셈에 내보내기 전 손질 — 검수앱 구독(firebase.js)과 콘앱 대수 셈(mir-core)이 같이 부르는 순수 함수(SDK 없음).
import { dropOtherVoyagePlan, dropOtherPortRecords, applyCatosPos, inferDischargePos, qcWorkLoloFix, applyAutoSwap, attachCatosPlanToSec, dropStaleRawEdi, foldCnChange, foldBundleDone } from './utils.js';
import { foldKeySuspects } from './keySlots.js';
import { foldBbCargo } from './bbCargo.js';

export function _fillRecordCn(voy) {
  for (const _m of ['discharge', 'loading']) {
    const _rs = voy && voy[_m] && voy[_m].records;
    if (_rs && typeof _rs === 'object') for (const _cn of Object.keys(_rs)) { const _r = _rs[_cn]; if (_r && typeof _r === 'object' && !_r.cn) _rs[_cn] = { ..._r, cn: _cn }; }
  }
  return voy;
}

//  4.08: 항차 한 벌을 화면에 내보내기 전 손질 — 전체 구독(fbSubscribeVoyages)과 «고른 선박 본문 구독»(fbSubscribeVoyageBody)이
//    **같은 한 벌**을 부른다(문지기는 들어오는 자리). 한 항차가 이상해도 나머지는 그대로 — 다만 조용히 넘기지 않는다(§4-3).
export function foldVoyage(k, v) {
  //  3.58-03: `cn` 칸이 빠진 기록(자리만 적힌 새 기록 — 3.58-01~02 기록지 사진 저장분 XTPG 541E 24대)은 키로 채운다.
  //    화면들이 기록을 `r.cn` 으로 찾으므로 빠지면 그 기록이 안 보이고 베이 그림이 옛 자리를 그렸다.
  _fillRecordCn(v);
  //  3.7-08: CATOS 가 보내 준 **실제 실린 자리**(termWork.pos)를 실적 자리로 얹는다.
  //    전 화면이 이 한 벌을 props 로 받으므로 여기 한 곳이면 베이플랜·베이상세·검수 리스트·
  //    텔리·검색이 같이 따라온다(카고플랜은 `_edi_*` 복원이 있어 계획 그대로다).
  //    자세한 이유는 utils.applyCatosPos 머리말 — 검수사 «실제 입력된 데이터로 고치라».
  try { v = dropStaleRawEdi(v); } catch (e) { console.warn('[다른 항차 EDI] 걸러내기 실패 —', k, e); }   // 4.37-02: 지난 항차 EDI 원문이 이번 항차에 합쳐지지 않게(문지기는 들어오는 자리)
  try { v = dropOtherVoyagePlan(v); } catch (e) { console.warn('[다른 항차 덱플랜] 걸러내기 실패 —', k, e); }
  try { v = dropOtherPortRecords(v); } catch (e) { console.warn('[타항 리스트] 걸러내기 실패 —', k, e); }   // 5.31-02: 배 전체 리스트의 타항분(인천·광양·부산…)은 읽을 때 가린다 — KKLC 2611N «앱스스로 평택것만 추출해서 읽어와야»   // 4.84-01: 양하 덱플랜이 선적에 잘못 올라와 있어도 선적 화면에는 그리지 않는다
  try { v = foldCnChange(v); } catch (e) { console.warn('[컨번호 변경] 같은 칸 맞추기 실패 —', k, e); }   // 5.38-01: 번호 변경(prevCn)·번호 오타 짝(termCn)의 옛 번호 완료·리스트 행을 새 번호 칸으로(진행 숫자 280/280) — 보관 때 restoreStaleRawEdi 가 되돌린다
  try { v = foldBundleDone(v); } catch (e) { console.warn('[빈 FR 묶음] 대표번호 완료 따라가기 실패 —', k, e); }   // 5.47: EDI 대표번호 완료면 묶음 나머지도 완료로 보인다(DB 에 쓰지 않음)
  try { v = foldKeySuspects(v); } catch (e) { console.warn('[5.64 키자리 의심] 가리기 실패 — 종전대로 셉니다:', k, e); }   // 5.64: 자료에 없는 20피트 빈 컨(키자리)을 내린 기록은 대수에서 가린다(메모리만 — DB·보관본은 그대로) · 리스트에 들어오면 저절로 정상 양하
  try { v = applyCatosPos(v); } catch (e) { console.warn('[터미널 자리] 반영 실패 —', k, e); }
  try { v = inferDischargePos(v); } catch (e) { console.warn('[양하 내린 칸 추정] 반영 실패 —', k, e); }   // 4.55-03: 양하 완료 순서로 먼저 나온 컨의 실제 칸 추정(메모리만) — 다음 줄 맞교환이 밀려난 컨을 보낸다
  try { v = applyAutoSwap(v); } catch (e) { console.warn('[자동 맞교환] 반영 실패 —', k, e); }   // 3.13: 밀려난 계획 컨 → 비운 자리
  try { v = foldBbCargo(v); } catch (e) { console.warn('[5.67 BB 화물] 풀 표시 얹기 실패 — 자료대로 엠티로 보입니다:', k, e); }   // 5.67: BB 화물로 등록한 FR 은 풀(메모리만 — 리스트·EDI 의 E 는 그대로) · 자리 맞교환(위)이 끝난 뒤에
  try { v = qcWorkLoloFix(v); } catch (e) { console.warn('[동방 3호기 LOLO 몫] 반영 실패 —', k, e); }   // 4.77: 동방 호기 표의 3호기(QC103)는 실 LOLO 물량만 — RORO(105) 몫이 섞여 나뉜 숫자를 바로잡는다
  try { v = attachCatosPlanToSec(v); } catch (e) { console.warn('[5.44-01 터미널 계획] 양하 묶음 잇기 실패 —', k, e); }   // 5.44-01: 진행 숫자(양하 묶음만 받음)도 터미널 계획에만 있는 양하 예정 MFN 을 센다 — 저장되지 않는 칸(utils.attachCatosPlanToSec)
  return v;
}
