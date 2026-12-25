// smoke_board2 의 셈 검사 진입점 — 미르 끝나는 시각 · 새 화면의 셈(boardVm · boardFit · bayLayoutPick)을 한 묶음으로.
export * from '../src/mir.js';
export * from '../src/board2/boardVm.js';
export * from '../src/board2/boardFit.js';
export * from '../src/bayLayoutPick.js';
export { computeStats, craneViewOf } from '../src/boardCore.js';
export { shiftSplitOf, craneBoardOf, craneBoardSplit, termFinishedCranesOf, craneMoveStateOf } from '../src/utils.js';
