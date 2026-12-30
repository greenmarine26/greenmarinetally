// «끝난 배» 새 화면의 뿌리 — 머리줄 · 지금 마감할 배 · 찾기와 기간 · 결과 줄 · 표(컴) 또는 카드(폰). 그리다 죽으면 지금 화면을 대신 보인다.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import { setScreenOn } from '../screenPick.js';
import { isTallyboxSupported } from '../tallyboxFs.js';
import { presentChiefsOf } from '../utils.js';
import { isRealChief } from '../autoClose.js';
import { completeVoyage, makeTally, cleanupArchive } from '../doneCore.js';
import { buildDoneRows, findRows, inPeriod, loadText, periodsOf, shipTotalOf } from './doneRows.js';
import { closeRowsOf } from './closeRows.js';
import { readChiefSpot, writeChiefSpot } from '../chiefSpot.js';
import { usePending, useShipStatus, useArchiveDoc } from './useDoneData.js';
import DoneDetail from './DoneDetail.jsx';
import KakaoLogImportModal from '../components/KakaoLogImportModal.jsx';
import CloseStrip from './CloseStrip.jsx';
import DoneTable from './DoneTable.jsx';
import DoneCards from './DoneCards.jsx';
import { num } from './rowParts.jsx';

const PAGE = 100;
const CHIP = 'px-3 rounded-pill text-xs2 font-bold whitespace-nowrap border';

function Body({ voyages, stats, boardKeys, inspectors, inspector, chief, shipLib, shipStatus, onRetryShips, now, schedOf, boxRoot, onPickBox, resolveBox, onOpenVoyage, wide, oldList, oldCount, refreshedAt, onArchiveChanged, recount, countOf, detailOf, collectorHb = null }) {
  const pend = usePending(refreshedAt);
  const status = useShipStatus(shipStatus, shipLib);
  const cache = useRef(new Map());
  const tick = Math.floor(now / 600000) * 600000;   // 표의 «지난 7일» 경계는 10분 눈금 — 30초 시계에 표를 다시 그리지 않는다
  const built = useMemo(() => buildDoneRows({ ships: shipLib, pending: pend.list, live: voyages, now: tick, cache: cache.current }), [shipLib, pend.list, voyages, tick]);
  const [spot0] = useState(() => readChiefSpot(inspector) || {});   // 보던 자리 — [항차]를 갔다 와도 그대로
  const [query, setQuery] = useState(spot0.q || '');
  const [period, setPeriod] = useState(spot0.period || '7d');
  const [limit, setLimit] = useState(PAGE);
  const [result, setResult] = useState(null);   // { bad, text }
  const [busyKey, setBusyKey] = useState('');
  const [savingKey, setSavingKey] = useState(null);
  const [savedKeys, setSavedKeys] = useState([]);
  const [showOld, setShowOld] = useState(false);
  const [boxNote, setBoxNote] = useState('');

  const arc = useArchiveDoc();
  const [kakao, setKakao] = useState(null);   // { key, doc } — 줄이 접히거나 다시 정렬돼도 창은 남는다
  const openKeyRef = useRef('');
  openKeyRef.current = arc.key;
  const onOpen = useCallback((key) => arc.load(openKeyRef.current === key ? '' : key), [arc.load]);

  useEffect(() => { if (spot0.open) arc.load(spot0.open); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { writeChiefSpot(inspector, { q: query, period, open: arc.key }); }, [inspector, query, period, arc.key]);
  const top = useRef(spot0.top || 0);
  const scrolled = useRef(false);
  useEffect(() => {
    if (status !== 'ok' || scrolled.current) return;
    scrolled.current = true;
    if (top.current) window.scrollTo(0, top.current);
  }, [status]);
  useEffect(() => {
    const on = () => { top.current = window.scrollY; };
    window.addEventListener('scroll', on, { passive: true });
    return () => { window.removeEventListener('scroll', on); writeChiefSpot(inspector, { top: top.current }); };
  }, [inspector]);

  //  색인에 없는 새 줄이 생기면 한 번 다시 읽는다(키마다 한 번).
  const asked = useRef(new Set());
  useEffect(() => {
    const miss = built.rows.filter((r) => r.state === 'noindex' && !asked.current.has(r.key));
    if (!miss.length) return;
    miss.forEach((r) => asked.current.add(r.key));
    pend.reload();
  }, [built, pend.reload]);

  const periods = useMemo(() => periodsOf(built.rows, tick), [built, tick]);
  const curPeriod = periods.some((p) => p.id === period) ? period : '7d';
  const searching = !!query.trim();
  const found = useMemo(() => (searching ? findRows(built.rows, query) : inPeriod(built.rows, periods, curPeriod, tick)), [built, periods, curPeriod, query, searching, tick]);
  const total = searching ? shipTotalOf(found, query) : null;
  const shown = found.length > limit ? found.slice(0, limit) : found;
  //  항차마다 한 번만 센다 — 찾기 글자나 시계에는 다시 세지 않고, 항차 자료가 바뀌면 새로 센다.
  const countOnce = useMemo(() => {
    const seen = new Map();
    return countOf && ((key, v) => { if (!seen.has(key)) seen.set(key, countOf(key, v)); return seen.get(key); });
  }, [voyages, countOf]);
  const closing = closeRowsOf({ voyages, stats, boardKeys, chiefs: presentChiefsOf(inspectors, isRealChief, now), now, schedOf, countOf: countOnce, hb: collectorHb });
  const saved = built.rows.filter((r) => savedKeys.includes(r.key) && !r.madeAt && !(voyages || {})[r.key]);

  //  줄에 넘기는 누름은 늘 같은 함수다(줄 memo 가 깨지지 않게).
  const live = useRef({});
  live.current = { chief, resolveBox, onArchiveChanged, reload: pend.reload };
  const onMake = useCallback(async (r) => {
    const c = live.current;
    setResult(null);
    await makeTally({ key: r.key, vsl: r.vsl, voy: [r.voyD, r.voyL].filter(Boolean).join(' & '), state: 'ready' }, {
      chief: c.chief, resolveBox: c.resolveBox,
      setMsg: (text) => { if (text) setResult({ bad: !text.startsWith('✅'), text }); },
      setBusy: setBusyKey,
      onArchiveChanged: () => { c.reload(); if (c.onArchiveChanged) c.onArchiveChanged(); },
    });
  }, []);
  const onSave = async (it) => {
    const info = (voyages[it.key] || {}).info || {};
    let kind = '';
    await completeVoyage({ key: it.key, vsl: it.vsl, imo: info.imo || '' }, {
      chief, inspector, voyages, setBusy: setSavingKey, clearConfirm: () => {},
      setNotice: (x) => { kind = x.kind; setResult({ bad: x.kind !== 'ok', text: x.text }); },
    });
    if (kind === 'ok') { setSavedKeys((a) => [...a, it.key]); pend.reload(); if (onArchiveChanged) onArchiveChanged(); }
  };
  const onDenied = () => alert('⚠️ 완료 저장 권한이 없습니다.\n\n항차 완료 저장은 수석검수사만 할 수 있습니다.\n(현재 로그인: ' + (inspector || '미상') + ')\n\n수석검수사에게 완료 저장을 요청하세요.');
  const pickBox = async () => {
    try { await onPickBox(); setBoxNote(''); }
    catch (e) { if (e?.name !== 'AbortError') setBoxNote(`폴더 지정 실패: ${e?.message || e}`); }
  };

  const openRow = arc.key ? built.rows.find((r) => r.key === arc.key) : null;
  const detail = openRow ? (
    <DoneDetail key={openRow.key} row={openRow} arc={arc} chief={chief} voyages={voyages} resolveBox={resolveBox} recount={recount} onOpenVoyage={onOpenVoyage}
      onReload={() => arc.load(openRow.key)} onKakao={() => setKakao({ key: openRow.key, doc: arc.doc })} onResult={setResult} />
  ) : null;

  const listReady = status === 'ok';
  const nothing = searching ? `«${query.trim()}»로 찾은 배나 항차가 없습니다.` : '이 기간에 보관한 배가 없습니다.';

  return (
    <div className="space-y-2" data-done2="1">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1" style={{ minHeight: 44 }}>
        <span className="text-lg font-black text-dim-100">끝난 배</span>
        <span className="text-sm2 text-dim-300" data-done-counts="1">{listReady ? `${built.counts.ships}척 · ${num(built.counts.rows)}항차` : '—'}</span>
        <span className="text-sm2 text-amber-300" data-done-closecount={closing.length}>{closing.length ? `지금 마감할 배 ${closing.length}척` : '지금 마감할 배 없음'}</span>
        <span className="flex-1" />
        <button type="button" data-done-old="1" onClick={() => setScreenOn('done', false)} className={`${CHIP} bg-ink-800 border-line text-dim-200`} style={{ minHeight: 36 }}>지금 화면으로</button>
      </div>
      <CloseStrip items={closing} saved={saved} chief={chief} savingKey={savingKey} busyKey={busyKey} now={now} onOpenVoyage={onOpenVoyage} onSave={onSave} onDenied={onDenied} onMake={onMake} detailOf={detailOf} />
      <div className="flex flex-wrap items-center gap-2">
        <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(PAGE); }} placeholder="배나 항차" aria-label="배나 항차 찾기" data-done-search="1"
          className="w-full min-[700px]:w-[260px] px-3 rounded-btn bg-ink-800 border border-line text-dim-100 text-sm2" style={{ minHeight: 44 }} />
        {/* 단추의 넓힌 누름 자리(index.css --hit)가 아래로 14px 까지 나가 가로 밀기 상자에 세로 스크롤이 생겼다 — 그만큼 안을 늘리고 밖은 당겨 둔다 */}
        <div className={`flex gap-1 overflow-x-auto max-w-full pb-3.5 -mb-3.5 ${searching ? 'opacity-40' : ''}`}>
          {listReady && periods.map((p) => (
            <button key={p.id} type="button" data-done-period={p.id} aria-pressed={curPeriod === p.id} disabled={searching} onClick={() => { setPeriod(p.id); setLimit(PAGE); }}
              className={`${CHIP} ${curPeriod === p.id ? 'bg-ink-750 border-line-strong text-dim-100' : 'bg-ink-900 border-line text-dim-300'}`} style={{ minHeight: 40 }}>{p.label} {p.n}</button>
          ))}
        </div>
        {wide && (
          <span className="ml-auto text-xs" data-done-box="1">
            {boxRoot ? <span className="text-emerald-300">저장 폴더 연결됨</span>
              : isTallyboxSupported() ? <button type="button" onClick={pickBox} className={`${CHIP} bg-sky-800 border-line text-sky-100`} style={{ minHeight: 40 }}>저장 폴더 고르기</button>
              : <span className="text-dim-400">내려받기로 저장</span>}
          </span>
        )}
      </div>
      {!wide && <div className="text-xs text-dim-400">폰에서는 내려받기로 저장합니다.</div>}
      {boxNote && <div className="text-xs text-red-300">{boxNote}</div>}
      {result && (
        <div className={`flex items-start gap-2 px-3 py-2 rounded-btn border text-sm2 whitespace-pre-wrap ${result.bad ? 'border-red-700/70 text-red-300' : 'border-emerald-800/60 text-emerald-200'}`} data-done-result={result.bad ? 'bad' : 'ok'}>
          <span className="flex-1 break-all">{result.text}</span>
          {result.voyageKey && <button type="button" data-done-voyage={result.voyageKey} onClick={() => onOpenVoyage && onOpenVoyage(result.voyageKey)} className={`${CHIP} bg-ink-750 border-line text-dim-100`} style={{ minHeight: 36 }}>항차</button>}
          <button type="button" onClick={() => setResult(null)} aria-label="닫기" className="px-2 text-dim-300">✕</button>
        </div>
      )}
      {pend.failed && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300" data-done-pendfail="1">
          만든 때를 읽지 못했습니다. 이미 만든 서류인지 확인하고 누르세요.
          <button type="button" onClick={pend.reload} className={`${CHIP} bg-ink-800 border-line text-dim-100`} style={{ minHeight: 36 }}>다시 읽기</button>
        </div>
      )}
      {total && <div className="text-sm2 font-bold text-dim-100" data-done-total="1">{total.ship} {total.n}항차 · 양하 {num(total.dis)} · 선적 {num(total.lod)}</div>}
      {!listReady ? (
        <div className="text-center py-6 text-sm2 text-dim-300" data-done-status={status}>
          {loadText(status)}
          {(status === 'slow' || status === 'fail') && <button type="button" onClick={onRetryShips} className={`${CHIP} ml-2 bg-ink-800 border-line text-dim-100`} style={{ minHeight: 40 }}>다시 받기</button>}
        </div>
      ) : !found.length ? (
        <div className="text-center py-6 text-sm2 text-dim-400" data-done-none="1">
          {nothing}
          {searching && <button type="button" onClick={() => setQuery('')} className={`${CHIP} ml-2 bg-ink-800 border-line text-dim-100`} style={{ minHeight: 40 }}>지우기</button>}
        </div>
      ) : wide ? <DoneTable rows={shown} chief={chief} busyKey={busyKey} onMake={onMake} onOpen={onOpen} openKey={arc.key} detail={detail} />
        : <DoneCards rows={shown} chief={chief} busyKey={busyKey} onMake={onMake} onOpen={onOpen} openKey={arc.key} detail={detail} />}
      {listReady && found.length > shown.length && (
        <button type="button" data-done-more="1" onClick={() => setLimit((n) => n + PAGE)} className={`${CHIP} w-full bg-ink-900 border-line text-dim-200`} style={{ minHeight: 44 }}>100줄 더 (모두 {num(found.length)}줄)</button>
      )}
      <button type="button" data-done-oldfold="1" aria-expanded={showOld} onClick={() => setShowOld((x) => !x)} className="w-full text-left px-3 rounded-btn border bg-ink-900 border-line text-sm2 font-bold text-dim-200" style={{ minHeight: 44 }}>
        작업 중 · 예정 배 {oldCount}척 — 서류와 일정 {showOld ? '▲' : '▼'}
      </button>
      {showOld && oldList}
      {kakao && (
        <KakaoLogImportModal voyage={kakao.doc} voyageKey={kakao.key} base={`archive/${kakao.key}`} onClose={() => setKakao(null)}
          onDone={() => { if (onArchiveChanged) onArchiveChanged(); if (openKeyRef.current === kakao.key) arc.load(kakao.key); }} />
      )}
    </div>
  );
}

export default function Done2({ fallback, onFail, ...p }) {
  return (
    <ErrorBoundary name="끝난 배 새 화면" onError={onFail} fallback={(
      <>
        <div className="text-xs font-bold text-amber-300 px-1" data-done2-failed="1">새 화면을 그리지 못해 지금 화면으로 보입니다.</div>
        {fallback}
      </>
    )}>
      <Body {...p} />
    </ErrorBoundary>
  );
}

/** [도구] 자료 묶음의 «1년 지난 보관 항차 정리» — 확인창·권한은 지금 화면의 것 그대로, 결과는 그 자리에 적는다. */
export function CleanupDoor({ chief }) {
  const [state, setState] = useState({ busy: false, text: '' });
  const run = async () => {
    if (!chief) { alert('🔒 정리는 수석검수사만 가능합니다.'); return; }
    if (!window.confirm('1년(365일) 지난 보관 항차를 영구 삭제합니다.\n복구할 수 없습니다. 계속할까요?')) return;
    setState({ busy: true, text: '' });
    try { const n = await cleanupArchive(); setState({ busy: false, text: `🧹 ${n}건 정리 완료` }); }
    catch (e) { setState({ busy: false, text: '정리 실패: ' + (e?.message || e) }); }
  };
  return (
    <div>
      <button type="button" data-done-cleanup="1" onClick={run} disabled={state.busy} className="w-full text-left px-3 rounded-btn border bg-ink-900 border-line text-sm2 font-bold text-dim-100" style={{ minHeight: 44 }}>
        🧹 1년 지난 보관 항차 정리{!chief && ' — 🔒 수석 전용'}
      </button>
      {state.text && <div className="px-3 py-1 text-xs text-dim-200" data-done-cleanup-result="1">{state.text}</div>}
    </div>
  );
}
