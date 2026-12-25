// 수석 상황판 새 화면의 뿌리 — 한 줄 머리와 배 칸 목록(tiles — 숫자판·그림판). 작업 중인 배가 없으면 지금 화면의 예정 배 판이 그대로 남는다. 그리다 죽으면 대신 받은 지금 상태 줄과 한 줄 안내를 보인다.
import React from 'react';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import HeadBar from './HeadBar.jsx';
import TileBoard from './TileBoard.jsx';

export default function Board2({ head, tiles = null, fallback, onFail }) {
  return (
    <ErrorBoundary name="수석 상황판 새 화면" onError={onFail} fallback={(
      <>
        <div className="text-xs font-bold text-amber-300 px-1" data-board2-failed="1">새 화면을 그리지 못해 지금 화면으로 보입니다.</div>
        {fallback}
      </>
    )}>
      <HeadBar head={head} />
      {tiles && <TileBoard o={tiles} />}
    </ErrorBoundary>
  );
}
