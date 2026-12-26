// 5.84-01 연막 진입점 — 빠진 실 글자 적색 표시와 실오류 판정 한 벌을 판정·화면 그리기로 잰다.
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as U from '../src/utils.js';
import SealKnownLine from '../src/components/SealKnownLine.jsx';
import SealNo from '../src/components/SealNo.jsx';
import Work2Card from '../src/work2/Work2Card.jsx';
import { warnsOf } from '../src/work2/scene.js';
import { sealIssuesOf, generateSealAuditAnswer, sealProblemListOf, generateSealRemedyAnswer } from '../src/nlSearch.js';
export { sealProblemListOf, generateSealRemedyAnswer };
import { runDiagnostics } from '../src/diagnostics.js';
import { answerOneRaw, _mirThreadReset, sayCard } from '../src/mir.js';
import { hasSealMark } from '../src/components/SealNo.jsx';
export { answerOneRaw, _mirThreadReset, sayCard, hasSealMark };
export { U, sealIssuesOf, generateSealAuditAnswer, runDiagnostics, warnsOf };
const h = React.createElement;
export const line = (c, asWritten) => renderToStaticMarkup(h(SealKnownLine, { c, asWritten }));
export const no = (c) => renderToStaticMarkup(h(SealNo, { c }));
export const card = (r) => renderToStaticMarkup(h(Work2Card, { rows: [r], scene: {}, warn: null }));
