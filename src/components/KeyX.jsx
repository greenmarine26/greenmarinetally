// 선적의 막힌 키자리 그림(5.64) — X 두 줄 + «키». 화면 베이 그림·자리 창·수석 편집기·선적 플랜 인쇄가 같이 쓴다(그림만 — 판정은 keySlots.js)
import React from 'react';

/** 막힌 칸 그림 — X 두 줄 + «키»(화면 베이 그림·자리 창·선적 플랜 인쇄가 같이 쓴다). 선은 배경이 아니라 SVG 라 «배경 그래픽» 을 끈 인쇄에도 나온다. 감싸는 칸은 position:relative 여야 한다. */
export function KeyX({ size = null, bg = '#fff', center = false }) {   // center: 칸 한가운데에 놓는다(칸의 글자 배치가 가운데가 아닌 인쇄·수석 편집기)
  if (center) return <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><KeyX size={size} bg={bg} /></span>;
  return (
    <>
      <svg viewBox="0 0 10 10" preserveAspectRatio="none" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        <path d="M0 0L10 10M10 0L0 10" stroke="#111" strokeWidth="1.4" vectorEffect="non-scaling-stroke" fill="none" />
      </svg>
      <b style={{ position: 'relative', background: bg, color: '#111', padding: '0 1px', lineHeight: 1, fontWeight: 900, ...(size ? { fontSize: size } : {}) }}>키</b>
    </>
  );
}
