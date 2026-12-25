// 관리앱 «활동» 탭 — [검수앱 | 콘앱] 전환 · 각 쪽 같은 세 칸(누가 썼나 · 몇 시에 쓰나 · 선박별 인원) · 검수앱 쪽 맨 위 «한 일» · 이름(기기 코드)을 누르면 그 사람(기기) 시간순 기록 판
//   5.66 — «한 일»: 출력까지 앱에서 사람이 한 일 전체(activityLog.logWork 가 남긴 줄 + 5.65 이력을 inputBoard 가 한 목록으로) · [전체 | 입력 | 출력]. 검수사 2026-12-23 «출력 작업은 표기가 안되나요?».
//   5.65 — «입력한 일»: 관리앱이 이미 들고 있는 지금 항차(voyages)의 입력 이력을 ownerBoard.inputBoard 한 벌로 묶어 보인다(읽기·쓰기 없음). 검수사 2026-12-23 «송제욱 23:53 DXQD XRAY 입력 정도만 알아도 돼요».
//   5.43 — 검수사 2026-12-07 00:10 «활동에서 막힌뒤 들오려고 한사람은 없어도 됩니다. 콘앱에서 많이 연배를 보여주는게 아니고 콘앱도 검수앱 사용자의 누가 썼나처럼 보여줘야 합니다.그리고 선박별인원을 표기 합니다.»
//          00:11 «바뀐뒤 들러올려고 하는사람은 이제 요청서로 대신합니다.» — 막힌 뒤 시도 칸·콘앱 많이 연 배 막대는 없앴다(기록은 뒤에서 그대로 쌓인다 · 시도 횟수는 화면 어디에도 내지 않는다).
//   집계는 ownerBoard.activityBoard 한 벌. 읽기는 관리앱이 탭을 열 때 한 번(검수앱 activity_log 7일 · 콘앱 access_log 30일 — 구독 없음) 읽어 넘긴다. 소유자·숨김 계정·내 기기는 빼고 센다.
//   타임라인 한 줄 글(formatActivityLine)은 4.63 활동 로그의 것을 그대로 옮겼다(TallyOne 1.3 — 사용자 확정 2026-08-03 «검수원들이 로그인만 하고 뭘 보는지»).
import React, { useMemo, useState } from 'react';
import { completedByLabel } from '../utils.js';
import { activityBoard, inputBoard, coneDevTimeline, tallyPersonSum, fmtDayD, fmtHM, fmtDayMD, cellTone, CONE_GRID_MAX } from '../ownerBoard.js';
import { fmtConeDev } from '../coneAllow.js';
import { C, TONE, Seg, Sheet, Head } from './ownerUi.jsx';

// 타임라인 한 줄 문구 — 순수 함수(노드 시뮬 검증 겸 단일 소스)
const _ACT_ROUTE_KO = { home: '홈', chief: '수석 대시보드', owner: '관리앱', search: '통합 검색', health: '항차 건강', food: '맛집', aux: '보조기능' };
const _ACT_TAB_KO = { list: '검수', search: '작업 시작', bay: '베이', lolo: 'LOLO', stats: '통계', report: '결과', data: '자료' };   // 2.03-01: 자연어 → 실제 탭 이름
export function formatActivityLine(r, voyages) {
  if (!r) return '?';
  if (r.type === 'input') return r.text;   // 한 일 — 글은 ownerBoard.inputBoard 가 만든다
  if (r.type === 'login') return '로그인';
  if (r.type === 'logout') return r.via === 'idle' ? '자동 로그아웃' : '로그아웃';
  if (r.type === 'view') {
    if (r.route === 'voyage') {
      const info = voyages?.[r.voyageKey]?.info;
      const vsl = info?.vsl || String(r.voyageKey || '').split('_')[0] || '';
      const voy = (r.mode === 'loading' ? info?.voy_l : info?.voy_d) || info?.voy || '';
      const modeKo = r.mode === 'loading' ? '선적' : r.mode === 'discharge' ? '양하' : '';
      const head = [vsl, voy, modeKo].filter(Boolean).join(' ');
      const tabKo = _ACT_TAB_KO[r.tab] ? `${_ACT_TAB_KO[r.tab]}탭 ` : '';
      return `${head || '항차'} · ${tabKo}열람`;
    }
    return `${_ACT_ROUTE_KO[r.route] || r.route || '?'} 열람`;
  }
  if (r.type === 'lookup') return `조회 '${r.q || ''}'`;
  if (r.type === 'nls') return `질문 '${r.q || ''}'`;
  if (r.type === 'push') return `${r.dev || '폰'} 알림 ${r.cut ? '끊김' : '확인 못 함'} — ${r.why || '까닭 모름'}`;   // push.js 가 되살리지 못했을 때 한 줄
  return r.type || '?';
}
// 타입별 색 — 열람은 무채색, 조회·질문은 눈에 띄게(뭘 찾으러 왔는지가 핵심 데이터)
const _ACT_COLOR = { input: C.SHIP, login: '#6ee7b7', logout: '#fcd34d', view: C.SUB, lookup: '#67e8f9', nls: '#d8b4fe' };

//  한 일(5.65 입력 · 5.66 출력까지) — «송제욱 23:53 DXQD XRAY 입력 10대» 한 줄씩 · 최신이 위 · 오늘이 아닌 날은 날짜 줄로 가른다 · 많으면 열 줄만 보이고 [더보기]
const INPUT_FOLD = 10;
function InputLines({ rows, today, empty, onPick }) {
  const [all, setAll] = useState(false);
  if (!rows.length) return <div style={{ fontSize: 13, color: C.DIM, padding: '6px 2px' }} data-act-inputempty="1">{empty}</div>;
  const shown = all ? rows : rows.slice(0, INPUT_FOLD);
  return (
    <div className="flex flex-col" data-act-inputs={rows.length}>
      {shown.map((r, i) => (
        <React.Fragment key={r.id}>
          {r.day !== (i ? shown[i - 1].day : today) && <div style={{ fontSize: 11, fontWeight: 700, color: C.DIM, padding: '6px 0 2px' }} data-act-inputday={r.day}>{fmtDayMD(r.day)}</div>}
          <div className="flex items-center" style={{ gap: 8, fontSize: 14, borderTop: `1px solid ${C.SEP}`, minHeight: 34 }} data-act-input={r.id}>
            <button type="button" onClick={() => onPick(r.who)} data-act-inputwho={r.who}
              style={{ minHeight: 34, border: 0, background: 'transparent', color: C.FG, fontSize: 14, fontWeight: 700, padding: 0, flex: 'none', whiteSpace: 'nowrap', textDecoration: 'underline', textDecorationColor: C.LINE, textUnderlineOffset: 3 }}>{r.who}</button>{' '}
            <span style={{ color: C.DIM, flex: 'none', fontVariantNumeric: 'tabular-nums' }}>{fmtHM(r.at)}</span>{' '}
            <span className="min-w-0" style={{ color: _ACT_COLOR.input }}>{r.text}</span>
          </div>
        </React.Fragment>
      ))}
      {rows.length > INPUT_FOLD && (
        <button type="button" onClick={() => setAll((x) => !x)} data-act-inputmore="1"
          style={{ marginTop: 6, minHeight: 44, borderRadius: 10, border: `1px solid ${C.LINE}`, background: 'transparent', color: C.FG, fontSize: 14 }}>{all ? '접기' : `더보기 (${rows.length - INPUT_FOLD}줄 남음)`}</button>
      )}
    </div>
  );
}

//  누가 썼나 — 사람(기기) × 날 칸표. 칸 숫자 = 그날 연 화면 수, 진할수록 많이
function WhoGrid({ b, onPick, kind }) {
  if (!b.people.length) return <div style={{ fontSize: 13, color: C.DIM, padding: '6px 2px' }} data-act-empty="1">7일 동안 기록이 없습니다.</div>;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `64px repeat(${b.days.length}, minmax(0, 1fr))`, gap: 3, alignItems: 'center' }} data-act-grid={kind}>
      <div />
      {b.days.map((d) => <div key={d} style={{ fontSize: 11, color: C.DIM, textAlign: 'center' }}>{fmtDayD(d)}</div>)}
      {b.people.map((p) => (
        <React.Fragment key={p.id}>
          <button type="button" onClick={() => onPick(p.id)} data-act-who={p.id}
            style={{ minHeight: 30, border: 0, background: 'transparent', color: C.FG, fontSize: 14, fontWeight: 700, textAlign: 'left', padding: 0, overflow: 'hidden', whiteSpace: 'nowrap', letterSpacing: kind === 'cone' ? 1 : 0, textDecoration: 'underline', textDecorationColor: C.LINE, textUnderlineOffset: 3 }}>{p.label}</button>
          {b.days.map((d) => {
            const n = p.byDay[d] || 0;
            const dot = !n && p.seen && p.seen[d] ? '·' : '';   // 화면은 안 열고 기록만 있는 날
            return <div key={d} data-act-cell={`${p.id}|${d}`} data-n={n} style={{ height: 22, borderRadius: 6, background: TONE[cellTone(n)], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#ffffff' }}>{n || dot}</div>;
          })}
        </React.Fragment>
      ))}
    </div>
  );
}

//  몇 시에 쓰나 — 24칸 막대(7일 합 · 가장 많은 시각은 밝게)
function HourBars({ b }) {
  const max = Math.max(1, b.hourMax);
  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(24, minmax(0, 1fr))', gap: 2, alignItems: 'end', height: 48 }} data-act-hours={b.hours.join(',')}>
        {b.hours.map((n, h) => <div key={h} title={`${h}시 ${n}`} style={{ height: n ? Math.max(2, Math.round((n / max) * 46)) : 2, background: n && n === b.hourMax ? C.BARHI : C.BAR, borderRadius: 2, opacity: n ? 1 : 0.35 }} />)}
      </div>
      <div className="flex justify-between" style={{ fontSize: 11, color: C.DIM }}><span>0시</span><span>6시</span><span>12시</span><span>18시</span><span>23시</span></div>
    </>
  );
}

//  선박별 인원 — 검수앱: «2명 · 이형출·최관식» / 콘앱: «9대 · 동방»
function ShipBars({ b, kind }) {
  if (!b.ships.length) return <div style={{ fontSize: 13, color: C.DIM }}>7일 동안 배를 연 기록이 없습니다.</div>;
  const max = Math.max(1, b.shipMax);
  return (
    <div className="flex flex-col" style={{ gap: 5 }} data-act-ships={kind}>
      {b.ships.map((s) => (
        <div key={s.vsl} className="flex items-center" style={{ gap: 8 }} data-act-ship={s.vsl} data-n={s.n}>
          <div style={{ width: 46, fontSize: 13, fontWeight: 700, flex: 'none' }}>{s.vsl}</div>
          <div style={{ flex: 1, height: 14, background: C.CELL, borderRadius: 7, minWidth: 30 }}><div style={{ width: `${Math.round((s.n / max) * 100)}%`, height: 14, background: C.SHIP, borderRadius: 7 }} /></div>
          <div style={{ minWidth: 74, maxWidth: '52%', fontSize: 12, textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {kind === 'cone' ? `${s.n}대${s.pier === 'PNCT' ? ' · 동방' : s.pier === 'PCTC' ? ' · PCTC' : ''}` : `${s.n}명 · ${s.names.join('·')}`}
          </div>
        </div>
      ))}
    </div>
  );
}

//  한 사람(검수앱) 시간순 기록 판 — 지금까지의 활동 로그 타임라인을 그 사람으로 거른 것(7일 · 최신순 · 300건 + 더보기)
function TallyPersonLog({ name, rows, inputs, voyages, from, onClose }) {
  const [limit, setLimit] = useState(300);
  //  한 일도 같은 줄로 섞는다(시간 순 · 색은 열람과 다르게)
  const mine = useMemo(() => [...(rows || []).filter((r) => r.who === name && r.type !== 'work'), ...(inputs || []).filter((r) => r.who === name).map((r) => ({ ...r, type: 'input' }))]
    .sort((a, b) => (b.at || 0) - (a.at || 0)), [rows, inputs, name]);
  const sum = useMemo(() => tallyPersonSum(rows, name, { doneOf: (n) => {
    let k = 0;
    Object.values(voyages || {}).forEach((v) => ['discharge', 'loading'].forEach((md) => Object.values((v && v[md] && v[md].completed) || {}).forEach((c) => {
      if (c && !c._bundleOf && completedByLabel(c, (v && v.info) || null) === n && (c.at || 0) >= from) k++;   // 5.47: 묶음 나머지는 세지 않는다   // 3.16: 터미널 반영분은 조 등록 근무자로
    })));
    return k;
  } }), [rows, name, voyages, from]);
  const shown = mine.slice(0, limit);
  return (
    <Sheet title={name} sub={`7일 · 로그인 ${sum.login}회 · 열람 ${sum.view}건 · 조회 ${sum.lookup}건 · 완료 ${sum.done}건(지금 항차 기준)`} onClose={onClose} tag={`act:${name}`}>
      <div className="flex flex-col" style={{ gap: 0 }} data-act-log={name}>
        {shown.map((r, i) => {
          const prev = shown[i - 1];
          const dayBreak = !prev || prev.day !== r.day;
          return (
            <React.Fragment key={r.day + '_' + r.id}>
              {dayBreak && <div style={{ fontSize: 11, fontWeight: 700, color: C.DIM, padding: '6px 0 2px' }}>{fmtDayMD(r.day)}</div>}
              <div className="flex items-baseline" style={{ gap: 8, fontSize: 13, borderTop: `1px solid ${C.SEP}`, padding: '3px 0' }} data-act-type={r.type}>
                <span style={{ color: C.DIM, flex: 'none', fontVariantNumeric: 'tabular-nums' }}>{fmtHM(r.at)}</span>
                <span className="min-w-0" style={{ color: _ACT_COLOR[r.type] || C.SUB, wordBreak: 'break-all' }}>{formatActivityLine(r, voyages)}</span>
              </div>
            </React.Fragment>
          );
        })}
        {mine.length === 0 && <div style={{ fontSize: 13, color: C.DIM }}>기록이 없습니다.</div>}
        {mine.length > limit && (
          <button type="button" onClick={() => setLimit((l) => l + 300)} style={{ marginTop: 6, minHeight: 44, borderRadius: 10, border: `1px solid ${C.LINE}`, background: 'transparent', color: C.FG }}>더보기 ({mine.length - limit}건 남음)</button>
        )}
      </div>
    </Sheet>
  );
}

//  콘앱 기기 한 대 시간순 기록 판
function ConeDevLog({ dev, rows, days, onClose }) {
  const list = useMemo(() => coneDevTimeline((rows || []).filter((r) => days.includes(String(r.day))), dev), [rows, dev, days]);
  return (
    <Sheet title={fmtConeDev(dev)} sub={`콘앱 기기 · 7일 · ${list.length}건`} onClose={onClose} tag={`act:${dev}`}>
      <div className="flex flex-col" data-act-log={dev}>
        {list.map((r, i) => (
          <React.Fragment key={i}>
            {(i === 0 || list[i - 1].day !== r.day) && <div style={{ fontSize: 11, fontWeight: 700, color: C.DIM, padding: '6px 0 2px' }}>{fmtDayMD(r.day)}</div>}
            <div className="flex items-baseline" style={{ gap: 8, fontSize: 13, borderTop: `1px solid ${C.SEP}`, padding: '3px 0' }}>
              <span style={{ color: C.DIM, flex: 'none' }}>{fmtHM(r.at)}</span><span style={{ color: C.SUB }}>{r.text}</span>
            </div>
          </React.Fragment>
        ))}
        {list.length === 0 && <div style={{ fontSize: 13, color: C.DIM }}>기록이 없습니다.</div>}
      </div>
    </Sheet>
  );
}

export default function OwnerActivity({ side, onSide, voyages, days, tally, cone, coneAllow, skip, onReload, busy }) {
  const [pick, setPick] = useState('');
  const tb = useMemo(() => activityBoard('tally', tally.rows || [], { days, skip, voyages }), [tally.rows, days, skip, voyages]);
  const inputs = useMemo(() => inputBoard(voyages, { days, skip, rows: tally.rows }), [voyages, days, skip, tally.rows]);   // 한 일 — 기록을 못 읽어도 지금 항차 이력(5.65)은 보인다
  const [only3, setOnly3] = useState('all');   // 전체 · 입력 · 출력
  const only = useMemo(() => new Set(Object.keys(coneAllow || {}).filter((k) => coneAllow[k] && typeof coneAllow[k] === 'object')), [coneAllow]);
  const cb = useMemo(() => activityBoard('cone', cone.rows || [], { days, only, max: CONE_GRID_MAX }), [cone.rows, days, only]);
  const isT = side === 'tally';
  const b = isT ? tb : cb;
  const src = isT ? tally : cone;
  const box = { background: C.BOX, borderRadius: 12, padding: '10px 12px' };
  const from = useMemo(() => { const d0 = new Date(); d0.setHours(0, 0, 0, 0); return d0.getTime() - 6 * 86400000; }, []);
  return (
    <div className="flex flex-col" style={{ gap: 8, background: C.BG, color: C.FG, borderRadius: 12, padding: '6px 10px 10px' }} data-owner-act={side}>
      <div style={{ position: 'sticky', top: 0, zIndex: 5, background: C.BG, paddingTop: 2, paddingBottom: 2 }}>
        <Seg name="act" items={[['tally', '검수앱'], ['cone', '콘앱']]} value={side} onChange={(k) => { setPick(''); onSide(k); }} />
      </div>
      {isT && (
        <>
          <Head title="한 일" sub="7일 · 출력과 입력" />
          <Seg name="act-only" items={[['all', '전체'], ['in', '입력'], ['out', '출력']]} value={only3} onChange={setOnly3} />
          <div style={box}><InputLines key={only3} rows={only3 === 'all' ? inputs : inputs.filter((r) => r.out === (only3 === 'out'))} today={String(days[days.length - 1] || '')} onPick={setPick}
            empty={tally.rows === null && !tally.err ? '읽는 중…' : Object.keys(voyages || {}).length ? '7일 동안 한 일이 없습니다.' : '지금 항차를 아직 받지 못했습니다.'} /></div>
        </>
      )}
      {src.err && <div style={{ fontSize: 13, color: '#ff9a9a' }} data-act-err="1">{isT ? '활동 기록' : '콘앱 접속 기록'}을 읽지 못했습니다 — {src.err}</div>}
      {src.rows === null && !src.err && <div style={{ fontSize: 13, color: C.DIM }}>읽는 중…</div>}
      {src.rows !== null && (
        <>
          <Head wrap title="누가 썼나" sub={isT ? '7일 · 칸 숫자 = 그날 연 화면 수 · 점(·)은 화면을 안 연 기록 · 이름을 누르면 기록' : `7일 쓴 기기 ${cb.total}대 중 많이 쓴 ${Math.min(cb.total, CONE_GRID_MAX)}대 · 기기인식번호${cb.fresh ? ` · 처음 쓴 기기 ${cb.fresh}대` : ''}`} />
          <div style={box}><WhoGrid b={b} kind={side} onPick={setPick} /></div>
          <Head title="몇 시에 쓰나" sub="7일 합" />
          <div style={box}><HourBars b={b} /></div>
          <Head title="선박별 인원" sub={isT ? '7일 · 그 배를 연 검수원' : '7일 · 그 배를 연 콘앱 기기 수'} />
          <div style={box}><ShipBars b={b} kind={side} /></div>
        </>
      )}
      <button type="button" onClick={onReload} disabled={busy} data-act-reload="1"
        style={{ minHeight: 44, borderRadius: 10, border: `1px solid ${C.LINE}`, background: 'transparent', color: C.SUB, fontSize: 14, opacity: busy ? 0.5 : 1 }}>{busy ? '읽는 중…' : '새로 고침'}</button>
      {pick && isT && <TallyPersonLog name={pick} rows={tally.rows} inputs={inputs} voyages={voyages} from={from} onClose={() => setPick('')} />}
      {pick && !isT && <ConeDevLog dev={pick} rows={cone.rows} days={days} onClose={() => setPick('')} />}
    </div>
  );
}
