// 관리앱 덮개 한 벌(5.55) — 작업 화면 위에 관리앱을 띄우는 판(OwnerOver)과, 작업 줄에 서는 👑 단추(OwnerDoorChip)
//   검수사 2026-12-14 «검수작업을 하다가 관리앱을 보려면 작업모드에서 나와야 하고 또다시 작업모드 설정을 해야 되는 불편함 때문이야» — 작업 화면을 내리지 않고 위에 덮는다(주소 그대로).
//   ⚠ 문(OwnerDoorCtx)은 App 이 소유자일 때만 채운다 — 비어 있으면 단추도 덮개도 없고 작업 줄은 5.54 와 같다.
//   ⚠ 뒤로가기는 backHandler 의 겹 한 벌(useBackLayer)만 쓴다. 닫는 단추는 상태만 바꾸고 history 를 직접 만지지 않는다.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useBackLayer, AFTER_CLOSE_MS } from '../backHandler.js';
import { isOwnerName } from '../adminGuard.js';

/** 관리앱 문 — { open(), n(대기 중인 사용 요청 수), err(숫자를 못 읽은 까닭) } 또는 null(소유자가 아님) */
export const OwnerDoorCtx = createContext(null);
export const useOwnerDoor = () => useContext(OwnerDoorCtx);

/** 관리앱 문을 만드는 자리 한 벌 — App 과 연막(smoke_ownerover555)이 같이 쓴다. 소유자가 아니면 door·openOwner 가 null 이고 ownerOver 는 늘 거짓이다.
 *   항차 화면이면 주소를 옮기지 않고 작업 화면 위에 덮는다(작업 화면은 내려가지 않는다). 그 밖의 화면은 종전대로 #/owner. */
export function useOwnerOver({ inspector, route, navigate, n = 0, err = '' }) {
  const ownerHere = isOwnerName(inspector);
  const [on, setOn] = useState(false);
  const at = useRef(''); at.current = route.name;
  const closeOwner = useCallback(() => setOn(false), []);
  const open = useCallback(() => { if (at.current === 'voyage') setOn(true); else navigate('owner'); }, [navigate]);
  const ownerDoor = useMemo(() => (ownerHere ? { open, n, err } : null), [ownerHere, open, n, err]);
  useEffect(() => { setOn(false); }, [route.name, route.voyageKey, inspector]);   // 다른 화면·다른 항차·로그아웃으로 옮겨 가면 걷는다(돌아왔을 때 되살아나지 않게)
  return { ownerDoor, openOwner: ownerHere ? open : null, closeOwner, ownerOver: on && ownerHere && route.name === 'voyage' };
}

const DOT = { position: 'absolute', top: -3, right: -5, minWidth: 18, height: 18, boxSizing: 'border-box', padding: '0 4px', borderRadius: 9, fontSize: 11, fontWeight: 900, lineHeight: '18px', textAlign: 'center' };
/** 작업 줄의 👑 — 숫자는 헤더 👑 와 같은 값(0이면 없음 · 못 읽었으면 노란 «!»). 숫자가 떠도 단추 폭은 그대로라 옆 글자를 밀지 않는다. */
export function OwnerDoorChip({ where = '1', cls = '', box = null }) {   // 5.85-01 cls·box — 새 작업 화면 머리줄은 옆 단추 크기로
  const d = useOwnerDoor();
  if (!d) return null;
  const n = Number(d.n) || 0;
  return (
    <button type="button" onClick={(e) => { e.stopPropagation(); d.open(); }} data-owner-door={where} title="관리앱 — 작업 화면은 그대로 둡니다"
      aria-label={d.err ? '관리앱 열기 — 사용 요청 숫자를 읽지 못했습니다' : n > 0 ? `관리앱 열기 — 사용 요청 ${n}건` : '관리앱 열기'}
      className={`relative shrink-0 inline-flex items-center justify-center rounded-pill bg-ink-800 border border-fuchsia-700 text-fuchsia-200 text-sm font-bold${cls ? ` ${cls}` : ''}`} style={box || { width: 34, height: 32 }}>
      <span aria-hidden="true">👑</span>
      {d.err ? <span data-owner-door-err="1" aria-hidden="true" style={{ ...DOT, background: '#f0c040', color: '#1a1300' }}>!</span>
        : n > 0 ? <span data-owner-door-n={n} aria-hidden="true" style={{ ...DOT, background: '#e5342b', color: '#ffffff' }}>{n > 99 ? '99+' : n}</span> : null}
    </button>
  );
}

//  덮개가 걷힌 자리에는 작업 줄 [◀ 전 화면]이 있다 — 닫기를 두 번 빨리 누른 둘째 손가락이 작업 화면을 닫지 않게 잠깐 먹는다.
function swallowClicks() {
  const stop = (e) => { e.stopPropagation(); e.preventDefault(); };
  window.addEventListener('click', stop, true);
  setTimeout(() => window.removeEventListener('click', stop, true), AFTER_CLOSE_MS);
}

/** 덮개 — 밑의 화면은 내려가지 않는다(언마운트 없음). 열린 동안 밑 화면 스크롤을 잠그고, 닫히면 그대로 푼다. */
export default function OwnerOver({ onClose, children }) {
  useBackLayer(onClose, { base: true });
  useEffect(() => {
    const st = document.body.style, was = st.overflow;
    st.overflow = 'hidden';
    return () => { st.overflow = was; swallowClicks(); };
  }, []);
  return (
    <div role="dialog" aria-modal="true" aria-label="관리앱" data-owner-over="1" className="fixed inset-0 z-[80] overflow-y-auto bg-ink-950 text-dim-100"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)', overscrollBehavior: 'contain' }}>{children}</div>
  );
}
