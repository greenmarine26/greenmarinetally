// 호기 번호·전체 컨번호 좁히기·컨 읽어 주기 — 검색 패널의 속과 조회창들이 같이 쓰는 도우미.
import React, { useState, useEffect } from 'react';
import { useViewCrane } from '../useViewCrane.js';
import { speak, spellKo, cnSpoken, cnRate } from '../voice.js';
import { getEquipNumber, fullContainerNo } from '../utils.js';
import { sealSpeakOf } from '../utils.js';

// ── TallyOne 1.55: 지금 어느 갱(호기)으로 작업 중인가 ───────────────────
//   검수사 원문 2026-08-12 — *"장비를 바꿔서 해야 하는데 4호기로 다함.
//   이걸로 제출하면 2호기에서 작업한 인원은 그날 인건비를 받지 못함."*
//   갱은 헤더(Header)·자동 가이드(GuidedWorkPanel)가 이미 localStorage 한 벌로 쓰고 있다.
//   같은 벌을 그대로 본다 — prop 으로 또 내리면 두 벌이 되어 서로 어긋난다.
export function useEquipNo() {
  const [equip, setEquip] = useState(() => getEquipNumber());
  useEffect(() => {
    const h = (e) => setEquip((e && e.detail) || getEquipNumber());
    window.addEventListener('equipChanged', h);
    return () => window.removeEventListener('equipChanged', h);
  }, []);
  const viewEq = useViewCrane();   // 5.76: 관리자가 보는 호기가 있으면 화면은 그 호기
  return viewEq || equip;
}

// ── TallyOne 1.55: 조회창은 **전체 컨번호**도 받는다 ────────────────────
//   검수사 실측 2026-08-12 — 싱글 조회창에 `DWSU3000276` 을 넣으면 아무것도 안 나왔다.
//   `0276` 은 나왔다. 트윈 입력칸은 전체 번호를 받는데 싱글만 규칙이 달랐다.
//   원인 둘 — ⓐ 글자가 섞였다는 이유로 '문장'으로 갈려 전송키를 눌러야만 답했고,
//   ⓑ 답도 끝 4자리로만 걸러 **끝 4자리가 겹치는 배에서는 두 대가 함께** 떴다.
//   끝 4자리 중복이 있는 배에서 유일하게 안전한 입력이 전체 번호다.
//   ⚠ 조회창은 숫자 패드다(inputUtils 확정) — 영문 4자리를 못 치는 화면이 있으므로
//     숫자부만(`3000276`) 쳐도 같은 한 대로 좁혀 준다.
//  2.55-01: 컨번호 정규식·판정은 utils 한 벌을 쓴다(여기 있던 사본을 걷어냈다).
const fullCnOf = (v) => fullContainerNo(v);   // 2.55-01: utils 한 벌로 이관

// 끝 4자리로 이미 좁혀진 목록을 **전체 번호(또는 숫자부)** 로 한 대까지 좁힌다.
//   못 찾으면 원래 목록을 그대로 돌려준다 — 오타로 "없습니다"가 되지 않게(회귀 방지).
export function narrowByFullCn(list, q) {
  const s = String(q || '').replace(/[\s-]/g, '').toUpperCase();
  const full = fullCnOf(s);
  if (full) {
    const hit = list.filter(c => String(c.cn || '').toUpperCase() === full);
    return hit.length ? hit : list;
  }
  const dg = s.replace(/\D/g, '');
  if (dg.length >= 5) {
    const hit = list.filter(c => String(c.cn || '').replace(/\D/g, '').endsWith(dg));
    return hit.length ? hit : list;
  }
  return list;
}

export function announceContainer(c, tail = '') {   // 5.64: tail — 키자리 위 컨이면 끝에 한 번 «아래는 키자리입니다»
  const parts = [cnSpoken(c.cn || c.l4 || '')];   // 5.34: 전체를 부른다
  if (c.sl) { const _v = sealSpeakOf(c); parts.push(`실번호 ${spellKo(_v.seal)}${_v.tail ? ', ' + _v.tail : ''}`); }   // 5.84-01   // 4.49 감사(하-7): 읽어 주는 실도 큰 실(세관 값) — 화면 카드와 같은 값
  else parts.push('실번호 미입력');
  if (c._xray) parts.push('엑스레이');
  if (tail) parts.push(tail);
  speak(parts.join(', '), { rate: cnRate() });   // 5.34-01
}
