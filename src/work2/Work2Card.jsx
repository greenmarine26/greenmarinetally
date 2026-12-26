// 새 작업 화면의 카드(정본 4번 · 설계 9절) — 높이 132 고정. 한 대 = 번호·자리 / 규격 / 실·X-RAY / 경고. 트윈 = 앞·뒤 두 줄 / 경고. 끝 장면 = 큰 글 / 작은 글 / 경고.
import SealNo from '../components/SealNo.jsx';
import React from 'react';
import FitLine from './FitLine.jsx';
import FitRow from './FitRow.jsx';

//  컨번호는 CnText 를 쓰지 않는다(«크게» 에서 자란다) — 앞 일곱 자와 끝 네 자를 나눠 그린다.
const Cn = ({ cn }) => {
  const s = String(cn || '');
  if (!/^[A-Z]{4}\d{7}$/.test(s)) return <span className="w2-cn"><b>{s}</b></span>;   // 열한 자가 아니면(예약·번호 대기) 자르지 않는다
  return <span className="w2-cn">{s.slice(0, 7)}<b>{s.slice(7)}</b></span>;
};

function Warn({ line, onOpen }) {
  if (!line) return <div className="w2-warn" data-w2-warn="" />;
  return (
    <button type="button" className={`w2-warn w2-warn-${line.tone || 'amber'}`} onClick={onOpen} data-w2-warn={line.id}>
      <FitLine min={14} parts={[{ k: line.id, node: line.text }]} />
      {line.more > 0 ? <span className="w2-more">외 {line.more}</span> : null}
    </button>
  );
}

const specParts = (r) => [
  { k: 'iso', node: r.iso }, { k: 'fe', node: r.fe },
  { k: 'port', node: r.port, drop: 2 }, { k: 'wt', node: r.heavy27 ? <span className="w2-heavy animate-pulse" data-heavy27="1">{r.wt}</span> : r.wt, drop: r.heavy27 ? undefined : 3 }, { k: 'opr', node: r.opr, drop: 1 },
  ...(r.marks || []).map((m, i) => ({ k: `m${i}`, node: <span className={`w2-mark w2-mark-${m.tone || 'plain'}`}>{m.text}</span>, drop: m.keep ? undefined : 4 })),
];
const posNode = (r, onOpen) => <span className={`w2-pos${r.posUnknown ? ' w2-pos-unknown' : ''}`} onClick={onOpen}>{r.pos}</span>;

//  5.84-01 — 신고에서 빠진 글자가 있는 컨은 온전한 번호에 빠진 글자만 적색(SealNo 한 벌).
const sealPart = (r) => (r.sealMark ? { k: 'seal', sig: `${r.cn}|${r.sealText}`, node: <>실 <SealNo c={r.sealMark} /></> }
  : r.sealTwo ? { k: 'seal', sig: `${r.cn}|two|${r.sealText}`, node: <span className="w2-sealtwo" data-w2-sealtwo=""><span>{r.sealTwo.customs} <small>세관</small></span><span>{r.sealTwo.others[0].v} <small>{r.sealTwo.others[0].src}{r.sealTwo.others.length > 1 ? ` 외 ${r.sealTwo.others.length - 1}` : ''}</small></span></span> }
    : { k: 'seal', node: r.sealText });
//  실 표시가 있는 컨은 실번호를 맨 앞에 둔다 — 줄이 넘치면 뒤 조각이 잘리게.
const sealFirst = (r, spec) => (!r.sealText ? spec : (r.sealMark || r.sealTwo) ? [sealPart(r), ...spec] : [...spec, sealPart(r)]);
const Eseal = ({ r, onClick }) => (r.eseal ? <button type="button" className={`w2-eseal${r.eseal.val ? '' : ' w2-eseal-miss'}`} onClick={onClick} data-w2-eseal={r.eseal.val || ''}>{r.eseal.val ? `엠티실 ${r.eseal.val}` : '엠티실 넣기'}</button> : null);

export default function Work2Card({ rows, scene, warn, onWarn, onOpen, onSwap, busy, picked, onEseal, onSeal, onXray }) {
  if (!rows || !rows.length) {
    return (
      <div className="w2-card w2-card-end" data-w2-card="end">
        <div className="w2-big"><FitLine min={17} parts={[{ k: 'big', node: scene.big }]} /></div>
        <div className="w2-small">{scene.small}</div>
        <Warn line={warn} onOpen={onWarn} />
      </div>
    );
  }
  if (rows.length > 1) {
    return (
      <div className={`w2-card w2-card-twin${picked ? ' w2-picked' : ''}`} data-w2-card="twin">
        <div className="w2-twin">
          <div className="w2-twin-rows">
            {rows.map((r) => (
              <button type="button" key={r.side} className="w2-twin-row" onClick={() => onOpen(r.c)} data-w2-cn={r.cn} data-w2-side={r.side}>
                <FitRow className="w2-twin-a" sig={`${r.cn}|${r.pos}`}><span className="w2-side">{r.side}</span><Cn cn={r.cn} />{posNode(r)}</FitRow>
                <FitLine className="w2-twin-b" min={13} parts={[...sealFirst(r, specParts(r)), ...(r.xrayText ? [{ k: 'xray', node: <span className={r.xrayMissing ? 'w2-xray w2-xray-miss' : 'w2-xray'}>{r.xrayText}</span> }] : [])]} />
              </button>
            ))}
          </div>
          <button type="button" className="w2-swap" onClick={onSwap} disabled={busy} data-w2-swap="1">앞뒤<br />바꿈</button>
          {rows.some((r) => r.eseal) ? <Eseal r={rows.find((r) => r.eseal && !r.eseal.val) || rows.find((r) => r.eseal)} onClick={onEseal} /> : null}
        </div>
        <Warn line={warn} onOpen={onWarn} />
      </div>
    );
  }
  const r = rows[0];
  return (
    <div className={`w2-card w2-card-one${picked ? ' w2-picked' : ''}`} data-w2-card="one">
      <FitRow as="button" type="button" className="w2-row-a" sig={`${r.cn}|${r.pos}|${picked ? 1 : 0}`} onClick={() => onOpen(r.c)} data-w2-cn={r.cn}>
        {picked ? <span className="w2-side">바꿈</span> : null}<Cn cn={r.cn} />{posNode(r)}
      </FitRow>
      <FitLine className="w2-row-b" min={13} parts={specParts(r)} />
      <div className="w2-row-c">
        <button type="button" className="w2-seal" onClick={() => onSeal(r.c)} data-w2-seal="1"><FitLine min={13} parts={[sealPart(r)]} /></button>
        {r.xrayText ? <button type="button" className={r.xrayMissing ? 'w2-xray w2-xray-miss' : 'w2-xray'} onClick={onXray} data-w2-xray="1">{r.xrayText}</button> : null}
        <Eseal r={r} onClick={onEseal} />
      </div>
      <Warn line={warn} onOpen={onWarn} />
    </div>
  );
}
