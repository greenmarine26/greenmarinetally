// adminCrane 의 화면 쪽 자리 — 지금 항차·명단을 넘겨 주고, 남의 호기면 물음 창(CraneDupAsk)을 띄운다. App 에 하나만 선다
import React, { useEffect, useRef, useState } from 'react';
import CraneDupAsk from './CraneDupAsk.jsx';
import { registerAdminCrane } from '../adminCrane.js';

export default function AdminCraneHost({ voyages, inspector, inspectors = null }) {
  const [ask, setAsk] = useState(null);
  const data = useRef({}); data.current = { voyages, inspectors };
  const done = useRef(null);
  const answer = (why) => { const f = done.current; done.current = null; setAsk(null); if (f) f(why); };
  useEffect(() => registerAdminCrane({ data: () => data.current, ask: (a) => new Promise((res) => { done.current = res; setAsk(a); }) }), []);
  useEffect(() => { answer('cancel'); }, [inspector]);   // eslint-disable-line react-hooks/exhaustive-deps — 이름이 바뀌면 묻던 것은 버린다
  return <CraneDupAsk ask={ask} onPick={answer} z="z-[10020]" />;
}
