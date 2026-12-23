// 5.37: RZOR 선적 입력(수석) — 수석이 쓰던 엑셀 LOAD.xlsm 을 검수앱 LOLO 탭으로 옮긴 입력 상자. 판정은 src/rzorLoad.js 한 벌.
//   검수사 2026-12-03 20:51 «지금 수석들이 사용하는것입니다» · «그걸 이용하여 우리 검수앱에 흡수하는 방안을 검토바랍니다» · «새로운 앱을 만드는게 아닙니다».
//   순서는 엑셀과 같다 — 끝자리 → 컨 고르기(20+20 이면 둘째도) → 덱·칸·줄 → 온샤시/그라운드 → [넣기]. 넣은 줄은 STOWAGE PLAN 그림·엑셀이 된다.
import { logOutput } from '../activityLog.js';   // 5.66 «한 일»
import React, { useMemo, useRef, useState } from 'react';
import { fbRzorSeqAdd, fbRzorSeqRemove, fbRzorListSet } from '../firebase.js';
import { loadSheetJS } from '../utils.js';
import { canWorkNow, workGateText } from '../workChoice.js';
import { rzorSeqList, rzorFindCns, rzorCheckAdd, rzorBuildEntries, rzorNextSeqNo, rzorParsePos, rzorPosCode, rzorSzTpOf,
         parseRzorLoadingList, buildRzorSeqWorkbook, RZOR_MARKS, RZOR_POS_N, RZOR_LINE_N } from '../rzorLoad.js';
import { downloadXlsxBytes } from '../xlsxPrintSetup.js';
import CnText from './CnText.jsx';

const BTN = { padding: '6px 10px', borderRadius: 8, border: '1px solid #475569', background: '#1e293b', color: '#e2e8f0', fontSize: 14, cursor: 'pointer' };
const ON = { ...BTN, background: '#0369a1', borderColor: '#0ea5e9', color: '#fff', fontWeight: 700 };
const MARK_LABEL = { CS20: "C/S 20'", CS40: "C/S 40'", BK40: 'BULK 샤시', BK90: 'BULK 그라운드' };

export default function RzorSeqInput({ voyageKey, seqNode, listNode, containers = [], inspector = '', vsl = 'RIZHAO ORIENT', voy = '', date = '' }) {
  const list = useMemo(() => rzorSeqList(seqNode), [seqNode]);
  const listMap = (listNode && listNode.rows) || {};
  const [q, setQ] = useState('');
  const [first, setFirst] = useState(null);
  const [second, setSecond] = useState(null);
  const [mark, setMark] = useState('');
  const [deck, setDeck] = useState('D');
  const [pos, setPos] = useState('');
  const [line, setLine] = useState('');
  const [ground, setGround] = useState(false);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(true);
  const [all, setAll] = useState(false);   // 전체 줄 보기(앞 줄도 지우기)
  const [seqNo, setSeqNo] = useState('');   // 비우면 다음 순번 — 지우고 다시 넣을 때 원래 순번
  const fileRef = useRef(null);
  const hits = useMemo(() => rzorFindCns({ q, listMap, containers, list }), [q, listMap, containers, list]);
  const last = all ? [...list].reverse() : list.slice(-6).reverse();
  const noPlan = useMemo(() => list.filter((x) => x.cn && !(listMap[String(x.cn).toUpperCase()] && Number(listMap[String(x.cn).toUpperCase()].planWt) > 0)).map((x) => x.cn), [list, listMap]);
  const groundN = list.filter((x) => x.gr && !x.mark).length;
  const listN = Object.keys(listMap).length;

  const pick = (h) => {
    if (!h || h.done) { setMsg(`입력한 번호입니다 — ${h && h.cn}`); return; }
    if (first && h.cn === first.cn) { setMsg(`${h.cn} 은 이미 골랐습니다.`); return; }
    if (first && second) { setMsg('컨은 둘까지 고릅니다(20\' 둘 한 샤시) — ✕ 로 지우고 다시 고르세요.'); return; }
    if (!first) { setFirst(h); setMark(''); }
    else if (!second) {
      const s1 = rzorSzTpOf(first.sztp, first.iso).sz, s2 = rzorSzTpOf(h.sztp, h.iso).sz;
      if (s1 !== '20' || s2 !== '20') { setMsg('샤시 초과 물량 입니다 — 한 샤시에는 20\' 둘만 올립니다.'); setQ(''); return; }
      setSecond(h);
    }
    setQ(''); setMsg('');
  };
  const onKey = (e) => {
    if (e.key !== 'Enter') return;
    const free = hits.filter((h) => !h.done);
    if (free.length === 1) pick(free[0]);
    else if (!hits.length) setMsg('검색된 컨번호가 없습니다.');
    else if (!free.length) setMsg(`입력한 번호입니다 — ${hits.map((h) => h.cn).join(', ')}`);
    else setMsg(`${free.length}대가 찾아졌습니다 — 아래에서 고르세요.`);
  };
  const clearPick = () => { setFirst(null); setSecond(null); setMark(''); setQ(''); };

  const add = async () => {
    if (busy) return;
    if (!canWorkNow()) { setMsg(workGateText('선적 입력')); return; }
    const P = Number(pos), Ln = Number(line);
    const code = rzorPosCode(deck, P, Ln);
    if (!rzorParsePos(code)) { setMsg(`자리를 다시 고르세요 — 칸 1~${RZOR_POS_N}, 줄 1~${RZOR_LINE_N}.`); return; }
    const items = mark ? [{ mark, pos: code }]
      : [first && { cn: first.cn, pos: code, sz: rzorSzTpOf(first.sztp, first.iso).sz },
         second && { cn: second.cn, pos: rzorPosCode(deck, P + 1, Ln), sz: rzorSzTpOf(second.sztp, second.iso).sz }].filter(Boolean);
    if (!items.length) { setMsg('컨을 먼저 고르세요(끝자리 입력).'); return; }
    const why = rzorCheckAdd(list, items);
    if (why) { setMsg(why); return; }
    const nWant = Number(seqNo) || 0;
    if (nWant && list.some((x) => Number(x.n) === nWant || (items.length === 2 && Number(x.n) === nWant + 1))) { setMsg(`순번 ${nWant} 은 이미 있습니다 — 비우면 다음 순번으로 넣습니다.`); return; }
    const ent = rzorBuildEntries({ list, deck, pos: P, line: Ln, ground, first, second, mark, n: nWant });
    setBusy(true);
    try {
      await fbRzorSeqAdd(voyageKey, ent, inspector);
      setMsg(`넣었습니다 — ${ent.map((e) => `${e.n}. ${e.pos} ${e.cn || (RZOR_MARKS[e.mark] || {}).label}`).join(' · ')}`);
      clearPick(); setPos(''); setLine(''); setGround(false); setSeqNo('');
    } catch (e) { setMsg(`저장하지 못했습니다 — ${(e && e.message) || e}`); }
    setBusy(false);
  };
  const del = async (e) => {
    if (busy || !e) return;
    if (!window.confirm(`${e.n}. ${e.pos} ${e.cn || e.mark} 줄을 지웁니다.`)) return;
    setBusy(true);
    try { await fbRzorSeqRemove(voyageKey, [e.id]); setMsg(`지웠습니다 — ${e.n}. ${e.pos}`); }
    catch (x) { setMsg(`지우지 못했습니다 — ${(x && x.message) || x}`); }
    setBusy(false);
  };
  const upList = async (ev) => {
    const f = ev.target.files && ev.target.files[0]; ev.target.value = '';
    if (!f) return;
    setMsg('LOADING LIST 읽는 중…');
    try {
      const XLSX = await loadSheetJS();
      const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });
      let map = null;
      for (const n of wb.SheetNames) { map = parseRzorLoadingList(XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: '' })); if (map && Object.keys(map).length) break; }
      if (!map || !Object.keys(map).length) { setMsg('이 파일에서 «CONTAINER»·«PLAN W/T» 머리줄을 못 찾았습니다 — 선사 LOADING LIST 인지 보세요.'); return; }
      await fbRzorListSet(voyageKey, map, { file: f.name, by: inspector });
      const np = Object.values(map).filter((r) => Number(r.planWt) > 0).length;
      setMsg(`LOADING LIST ${Object.keys(map).length}대를 올렸습니다 — PLAN W/T ${np}대.`);
    } catch (e) { setMsg(`올리지 못했습니다 — ${(e && e.message) || e}`); }
  };
  const exportSeq = async () => {
    try {
      const XLSX = await loadSheetJS();
      const wb = buildRzorSeqWorkbook(XLSX, { list, vsl, voy, date });
      const bytes = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      downloadXlsxBytes(bytes, `SEQUENCE_${String(voy || 'RZOR').replace(/[^A-Za-z0-9_-]/g, '')}.xlsx`);
      logOutput('시퀀스 시트', { voyageKey, mode: 'loading' }, '엑셀');
    } catch (e) { setMsg(`시퀀스 시트를 만들지 못했습니다 — ${(e && e.message) || e}`); }
  };

  const chosen = mark ? MARK_LABEL[mark] : first ? `${first.cn}${second ? ` + ${second.cn}` : ''}` : '';
  return (
    <div data-rzor-seq="1" style={{ margin: '8px 0', padding: 10, border: '1px solid #0ea5e9', borderRadius: 12, background: '#0b1220', color: '#e2e8f0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" style={{ ...BTN, border: 'none', background: 'transparent', fontWeight: 700, fontSize: 16, padding: 0 }} onClick={() => setOpen(!open)}>
          {open ? '▾' : '▸'} 선적 입력(수석) — {list.filter((x) => !x.mark).length}대 · 그라운드 {groundN}
        </button>
        <span style={{ fontSize: 13, color: listN ? '#94a3b8' : '#fbbf24' }}>{listN ? `LOADING LIST ${listN}대(PLAN W/T)` : 'LOADING LIST 없음 — 올려야 무게(PLAN W/T)가 들어갑니다'}</span>
        {!!noPlan.length && <span data-rzor-noplan="1" style={{ fontSize: 13, color: '#f87171', fontWeight: 700 }} title={noPlan.join(' ')}>PLAN W/T 없음 {noPlan.length}대 — 무게 칸이 빕니다</span>}
        <span style={{ flex: 1 }} />
        <button type="button" style={BTN} onClick={() => fileRef.current && fileRef.current.click()}>LOADING LIST 올리기</button>
        <input ref={fileRef} type="file" accept=".xls,.xlsx" style={{ display: 'none' }} onChange={upList} />
        <button type="button" style={BTN} disabled={!list.length} onClick={exportSeq}>시퀀스 시트 엑셀</button>
      </div>
      {open && (
        <div style={{ marginTop: 8, display: 'grid', gap: 8 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder="컨번호 끝자리" inputMode="text"
                   style={{ width: 150, padding: '7px 9px', borderRadius: 8, border: '1px solid #475569', background: '#020617', color: '#fff', fontSize: 16 }} />
            {Object.keys(MARK_LABEL).map((m) => (
              <button key={m} type="button" style={mark === m ? ON : BTN} onClick={() => { setFirst(null); setSecond(null); setMark(mark === m ? '' : m); }}>{MARK_LABEL[m]}</button>
            ))}
            {chosen && <span style={{ fontWeight: 700, color: '#7dd3fc' }}>고름 {chosen} <button type="button" style={{ ...BTN, padding: '2px 8px' }} onClick={clearPick}>✕</button></span>}
            {first && !second && rzorSzTpOf(first.sztp, first.iso).sz === '20' && <span style={{ fontSize: 13, color: '#94a3b8' }}>20' 둘을 한 샤시에 올리면 둘째도 고르세요(옆 칸으로 들어갑니다)</span>}
          </div>
          {!!hits.length && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {hits.map((h) => (
                <button key={h.cn} type="button" disabled={h.done} style={{ ...BTN, opacity: h.done ? 0.45 : 1 }} onClick={() => pick(h)} title={h.done ? '이미 넣은 컨' : ''}>
                  <CnText cn={h.cn} /> <span style={{ fontSize: 12, color: '#94a3b8' }}>{rzorSzTpOf(h.sztp, h.iso).txt} {h.fe}{h.done ? ' · 넣음' : ''}</span>
                </button>
              ))}
            </div>
          )}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            {['C', 'D', 'U'].map((d) => <button key={d} type="button" style={deck === d ? ON : BTN} onClick={() => setDeck(d)}>{d === 'U' ? 'U(UNDER)' : d}덱</button>)}
            <label>칸 <input value={pos} onChange={(e) => setPos(e.target.value.replace(/\D/g, '').slice(0, 2))} inputMode="numeric" placeholder={`1~${RZOR_POS_N}`}
                   style={{ width: 64, padding: '7px', borderRadius: 8, border: '1px solid #475569', background: '#020617', color: '#fff', fontSize: 16 }} /></label>
            <label>줄 <input value={line} onChange={(e) => setLine(e.target.value.replace(/\D/g, '').slice(0, 1))} inputMode="numeric" placeholder={`1~${RZOR_LINE_N}`}
                   style={{ width: 54, padding: '7px', borderRadius: 8, border: '1px solid #475569', background: '#020617', color: '#fff', fontSize: 16 }} /></label>
            {!mark && <>
              <button type="button" style={!ground ? ON : BTN} onClick={() => setGround(false)}>온샤시</button>
              <button type="button" style={ground ? ON : BTN} onClick={() => setGround(true)}>그라운드</button>
            </>}
            <label style={{ fontSize: 13, color: '#94a3b8' }}>순번 <input value={seqNo} onChange={(e) => setSeqNo(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder={String(rzorNextSeqNo(list))}
                   style={{ width: 60, padding: '7px', borderRadius: 8, border: '1px solid #475569', background: '#020617', color: '#fff', fontSize: 15 }} /></label>
            <button type="button" style={{ ...ON, background: '#15803d', borderColor: '#22c55e' }} disabled={busy} onClick={add}>넣기</button>
          </div>
          {msg && <div data-rzor-seq-msg="1" style={{ fontSize: 14, color: /^(넣었습니다|지웠습니다|LOADING LIST \d|LOADING LIST 읽는)/.test(msg) ? '#86efac' : /고르세요$/.test(msg) ? '#e2e8f0' : '#fca5a5' }}>{msg}</div>}
          {!!last.length && (
            <div style={{ fontSize: 14 }}>
              {last.map((e) => (
                <div key={e.id} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '2px 0', borderBottom: '1px solid #1e293b' }}>
                  <span style={{ width: 40, textAlign: 'right', color: '#94a3b8' }}>{e.n}</span>
                  <span style={{ width: 60 }}>{e.pos}</span>
                  <span style={{ minWidth: 120 }}>{e.cn ? <CnText cn={e.cn} /> : (RZOR_MARKS[e.mark] || {}).label}</span>
                  <span style={{ width: 54 }}>{e.sztp}</span>
                  <span style={{ width: 20 }}>{e.fe}</span>
                  <span style={{ width: 24 }}>C{e.code}</span>
                  <span style={{ color: e.gr ? '#fbbf24' : '#94a3b8' }}>{e.mark ? '' : e.gr ? '그라운드' : '온샤시'}</span>
                  <span style={{ flex: 1 }} />
                  <button type="button" style={{ ...BTN, padding: '2px 8px' }} onClick={() => del(e)}>지우기</button>
                </div>
              ))}
              {list.length > 6 && <button type="button" style={{ ...BTN, marginTop: 4, padding: '3px 10px', fontSize: 13 }} onClick={() => setAll(!all)}>{all ? '최근 6줄만 보기' : `전체 ${list.length}줄 보기(앞 줄 지우기)`}</button>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
