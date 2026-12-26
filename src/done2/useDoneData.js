// 끝난 배 자료 — 마감 색인(tally_pending)의 받는 중·못 읽음·받음과 다시 읽기, ships 가 늦을 때의 표시. ships 구독은 수석 화면 것을 받는다.
import { useCallback, useEffect, useRef, useState } from 'react';
import { fbListTallyPending, fbGetArchiveVoyage } from '../firebase.js';

export function usePending(refreshedAt) {
  const [state, setState] = useState({ list: null, failed: false });
  const seq = useRef(0);
  const reload = useCallback(() => {
    const my = ++seq.current;
    fbListTallyPending().then((list) => { if (my === seq.current) setState({ list: list || [], failed: false }); })
      .catch((e) => { console.warn('[끝난 배] 만든 때를 못 읽었다', e); if (my === seq.current) setState((s) => ({ list: s.list, failed: true })); });
  }, []);
  useEffect(() => { reload(); }, [reload, refreshedAt]);
  return { ...state, reload };
}

/** 'loading' → 15초 뒤 'slow' · 'fail' · 'empty' · 'ok'. */
export function useShipStatus(shipStatus, shipLib) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (shipStatus !== 'loading') { setSlow(false); return undefined; }
    const t = setTimeout(() => setSlow(true), 15000);
    return () => clearTimeout(t);
  }, [shipStatus]);
  if (shipStatus === 'fail') return 'fail';
  if (shipStatus === 'loading') return slow ? 'slow' : 'loading';
  return Object.keys(shipLib || {}).length ? 'ok' : 'empty';
}

/** 펼친 보관본 하나만 쥔다 — 다른 줄을 펴면 앞의 것을 버리고, 늦게 온 답은 요청 번호로 버린다. 옛 사진은 받지 않는다. */
export function useArchiveDoc() {
  const [open, setOpen] = useState({ key: '', status: '', doc: null });
  const seq = useRef(0);
  const load = useCallback((key) => {
    const my = ++seq.current;
    if (!key) { setOpen({ key: '', status: '', doc: null }); return; }
    setOpen({ key, status: 'loading', doc: null });
    fbGetArchiveVoyage(key, { skip: ['photos'] }).then((doc) => { if (my === seq.current) setOpen({ key, status: doc ? 'ok' : 'none', doc }); })
      .catch((e) => { console.warn('[끝난 배] 보관본을 못 읽었다', key, e); if (my === seq.current) setOpen({ key, status: 'fail', doc: null }); });
  }, []);
  return { ...open, load };
}
