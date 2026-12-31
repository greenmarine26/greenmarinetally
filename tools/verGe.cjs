// 판 번호를 숫자로 견주는 연막 도우미 한 벌 — 옛 «5.85-06»(큰.작은-수리)과 새 «27.01.001»(해.달.세자리)을 같이 견준다.
'use strict';
const RX = /^(?:TallyOne )?(\d+)\.(\d+)(?:-(\d+)|\.(\d{3}))?$/;

/** 'TallyOne 5.85-06' → [5,85,6] · '27.01.001' → [27,1,1] · 판 번호 꼴이 아니면 null */
function verParts(v) {
  const m = String(v == null ? '' : v).match(RX);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3] || m[4] || 0)] : null;
}

/** v 가 min 이상인가 — v 가 판 번호 꼴이 아니면 거짓. min 이 꼴이 아니면 연막이 잘못 적힌 것이라 던진다. */
function verGe(v, min) {
  const b = verParts(min);
  if (!b) throw new Error('verGe: 기준 판이 번호 꼴이 아니다 — ' + min);
  const a = verParts(v);
  if (!a) return false;
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return true;
}

/** utils.js 글에서 지금 판(APP_VERSION 줄)을 뽑는다. 앞 판 주석 줄은 안 읽는다. */
const curVer = (utilsText) => (String(utilsText).match(/^export const APP_VERSION = '([^']+)'/m) || [])[1] || '';

/** APP_NOTE 앞머리의 판 번호(표지 «[수석]»·«[관리]» 는 뗀다). 번호로 시작하지 않으면 ''. */
const noteVer = (note) => (String(note || '').match(/^(?:\[(?:수석|관리)\] )?(\d+\.\d+(?:-\d+|\.\d{3})?) /) || [])[1] || '';

module.exports = { verParts, verGe, curVer, noteVer };

/** APP_NOTE 가 새해 번호(27.01 이후)로 시작하는가 — 표지·판 이름을 판마다 새로 적어 넣지 않게. */
const yearNote = (note) => verGe(noteVer(note), '27.01');
module.exports.yearNote = yearNote;
