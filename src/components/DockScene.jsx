// 밤 부두 그림 한 벌 — 이름 고르는 화면과 로그아웃 마침 화면이 같이 쓴다. 다리·배·크레인, 그 아래 등 줄. 꾸밈이라 읽어 주지 않는다.
import React, { useId } from 'react';

const PAL = {
  night:   { hull: '#1D3350', edge: '#4B6688', far: '#22304A', crane: '#B9743A', dark: '#6E4528', tint: 0.72, sea: '#13233B' },
  dawn:    { hull: '#1E3452', edge: '#C88D6A', far: '#4C506C', crane: '#C9793C', dark: '#7A4A2C', tint: 0.9,  sea: '#7C6570' },
  day:     { hull: '#1F3F60', edge: '#9DBACB', far: '#5D8299', crane: '#D9843B', dark: '#8A5430', tint: 1,    sea: '#4A7489' },
  evening: { hull: '#1C2C48', edge: '#8A6674', far: '#3F3550', crane: '#C0733A', dark: '#70422B', tint: 0.8,  sea: '#4A3A50' },
  wet:     { hull: '#1B3046', edge: '#56718C', far: '#3A4E62', crane: '#B9743A', dark: '#6E4528', tint: 0.72, sea: '#22374A' },
};
const BOX = ['#9A4B3A', '#34608C', '#A8813C', '#3F7565', '#7C8796', '#8A3F4A', '#2F5273'];
const STACKS = [2, 3, 4, 4, 3, 4, 5, 4, 3, 4, 2, 3];
const CX = 268;   // 크레인 가운데
const width = (t) => [...t].reduce((a, c) => a + (c === ' ' ? 0.3 : c.charCodeAt(0) > 255 ? 1 : 0.66), 0);

/** ship = 뱃머리 이름 · plate = 크레인 판 글(«3호기 양하») — 비면 적지 않는다. lampOn = 크레인 불 */
export default function DockScene({ sky = 'night', wet = false, ship = '', plate = '', lampOn = false }) {
  const p = PAL[wet ? 'wet' : sky] || PAL.night;
  //  그림이 두 장(이름 화면 위에 마침 화면) 있어도 물감 이름이 겹치지 않게 — 겹치면 접혀 숨은 앞 그림의 것을 가리켜 불빛이 안 칠해진다
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const glow = `gm-glow-${uid}`, beam = `gm-beam-${uid}`;
  const plateW = plate ? Math.max(70, width(plate) * 14 + 12) : 0;
  const nameRoom = (plate ? CX - plateW / 2 : CX - 40) - 30;
  const nameSize = ship ? Math.max(14, Math.min(17, nameRoom / width(ship))) : 0;
  return (
    <svg className="gm-scene" viewBox="0 0 360 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={glow}><stop offset="0" stopColor="#FFE2A8" stopOpacity=".95"/><stop offset=".25" stopColor="#FFC76E" stopOpacity=".45"/><stop offset="1" stopColor="#FFC76E" stopOpacity="0"/></radialGradient>
        <linearGradient id={beam} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE9BE" stopOpacity=".5"/><stop offset="1" stopColor="#FFE9BE" stopOpacity="0"/></linearGradient>
      </defs>
      {/* 바다와 먼 다리 */}
      <rect x="-800" y="151" width="2000" height="19" fill={p.sea}/>
      <rect x="-800" y="142" width="2000" height="1.8" fill={p.far}/>
      {[70, 196].map((x) => (
        <g key={x}>
          {[1, 2, 3, 4, 5, 6].map((j) => <path key={j} d={`M${x} ${89 + (6 - j) * 3}L${x - 10 * j} 142M${x} ${89 + (6 - j) * 3}L${x + 10 * j} 142`} stroke={p.far} strokeWidth=".7" opacity=".75"/>)}
          <path d={`M${x - 1.6} 85h3.2l1.6 66h-6.4z`} fill={p.far}/>
          <circle cx={x} cy="85" r="1.3" fill="#FF6B6B"/>
        </g>
      ))}
      {/* 배 */}
      {STACKS.map((n, b) => Array.from({ length: n }, (_, j) => (
        <rect key={`${b}-${j}`} x={58 + 47 * b} y={130 - 10 * (j + 1)} width="44" height="9.4" fill={BOX[(b * 3 + j * 2 + ((j * b) % 3)) % 7]} opacity={p.tint}/>
      )))}
      <path d="M-2 127L44 130L50 138H900L894 170H20C12 156 10 142 -2 127Z" fill={p.hull}/>
      <path d="M-2 127.4L44 130.4L50 138.4H900" fill="none" stroke={p.edge} strokeWidth="1.1"/>
      <path d="M17 165H896V170H18Z" fill="#7E3A34"/>
      <path d="M8 127V112M4 117H12" stroke={p.edge} strokeWidth="1.1" fill="none"/>
      {/* 크레인 불빛 */}
      {lampOn && <path d={`M${CX - 20} 76L${CX - 44} 162H${CX + 44}L${CX + 20} 76Z`} fill={`url(#${beam})`} opacity=".34"/>}
      <path d={`M${CX - 9} 71L${CX - 15} 77M${CX + 9} 71L${CX + 15} 77`} stroke="#D7DEE8" strokeWidth=".8"/>
      <rect x={CX - 21} y="77" width="42" height="2" fill="#E0B04A"/>
      <rect x={CX - 22} y="79.4" width="44" height="9.4" fill="#B85A3E"/>
      <path d={`M${CX - 34} 68L${CX - 9} 34H${CX + 9}L${CX + 34} 68`} fill="none" stroke={p.dark} strokeWidth="2.4"/>
      <rect x={CX - 7} y="44" width="14" height="24" fill={p.dark}/>
      <rect x={CX - 36} y="66" width="4.6" height="101" fill={p.crane}/>
      <rect x={CX + 31.4} y="66" width="4.6" height="101" fill={p.crane}/>
      <rect x={CX - 39} y="64" width="78" height="6" fill={p.crane}/>
      <rect x={CX - 17} y="53" width="34" height="11" fill="#A4B0C0"/>
      <rect x={CX + 14} y="71" width="8" height="7" fill="#DCE6F0"/>
      <circle cx={CX} cy="32" r="1.6" fill="#FF6B6B"/>
      {[-27, -20, 26].map((u) => (
        <g key={u}>
          {lampOn && <circle cx={CX + u} cy="71" r="9" fill={`url(#${glow})`}/>}
          <circle cx={CX + u} cy="71" r="1.7" fill={lampOn ? '#FFF6DF' : '#8D98A8'}/>
        </g>
      ))}
      {plate && (
        <g data-scene-plate="1">
          <rect x={CX - plateW / 2} y="143" width={plateW} height="21" rx="2" fill="#F2C14E"/>
          <text x={CX} y="158.6" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1A1405">{plate}</text>
        </g>
      )}
      {ship && (
        <text data-scene-ship="1" x="27" y="157" fontSize={nameSize} fontWeight="800" fill="#F3F7FD"
          {...(nameSize * width(ship) > nameRoom ? { textLength: nameRoom, lengthAdjust: 'spacingAndGlyphs' } : {})}>{ship}</text>
      )}
      <rect x="-800" y="168" width="2000" height="2.4" fill={p.edge} opacity=".8"/>
    </svg>
  );
}

/** 등 줄 — count 개 가운데 앞에서 lit 개가 켜진다 */
export function Lamps({ count = 8, lit = 0 }) {
  return (
    <div className="gm-lamps" aria-hidden="true" data-lamps={count} data-lit={lit}>
      {Array.from({ length: count }, (_, i) => <i key={i} className={i < lit ? 'gm-lamp gm-lit' : 'gm-lamp'}/>)}
    </div>
  );
}
