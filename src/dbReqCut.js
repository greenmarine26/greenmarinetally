// 막힌 폰이 자기 처리 기록(db_req_log/{이 폰의 출입 번호})에서 «약속 위반으로 막았습니다»와 그때 요청서를 찾는 손 — 검수앱 막힌 화면(DbReqScreen)이 쓴다. 콘앱도 같은 판정을 쓸 수 있게 firebase·React 를 부르지 않는다
//   검수사 2026-12-07 03:51 «제가 나중에 막아도 요청서를 보여주고 약속위반이라 막았다는 증거 입니다.» — 까닭은 창구 2.0 이 막을 때 d 줄(why 'promise' · reqAt · memo)로 남긴다. 규칙은 자기 번호의 줄만 읽게 한다.
import { FB_CONFIG } from './fbConfig.js';
import { tmoSignal } from './fetchTimeout.js';
import { dbPassUid } from './dbPass.js';
import { fmtUseReqAt } from './useReq.js';

/**
 * 보일 까닭 — log = 내 기록 칸 · rec = 지금 내 요청 칸. 돌려줌 { title, sent(그 요청을 보낸 때), memo } 또는 null.
 *   지금 칸이 «막음»이고, 이 앱의 마지막 창구 줄이 바로 이 요청(reqAt === rec.at)을 약속 위반으로 막은 줄일 때만. 새로 요청했거나, 그냥 막았거나, 그 뒤 다른 처리가 있었거나, 이번 막음의 줄이 안 남았으면 null 이다(옛 막음을 이번 것처럼 보이지 않는다).
 */
export function cutNoticeOf(log, app, rec) {
  if (!rec || rec.st !== 'revoked' || !(Number(rec.at) > 0)) return null;
  const last = Object.entries(log && typeof log === 'object' ? log : {}).filter(([k, l]) => /^d\d+$/.test(k) && l && l.t === 'done' && l.app === app).sort((a, b) => Number(b[1].at) - Number(a[1].at) || Number(b[0].slice(1)) - Number(a[0].slice(1))).map(([, l]) => l)[0];
  if (!last || last.act !== 'revoke' || last.why !== 'promise' || last.reqAt !== rec.at) return null;
  const memo = String(last.memo || '');
  return { title: '약속 위반으로 막았습니다.', sent: fmtUseReqAt(last.reqAt), memo: /^\[(자동|공용 PC)\]/.test(memo) ? '' : memo };   // 앱이 붙인 표시는 본인이 쓴 말이 아니다
}
/** 내 기록을 읽어 까닭을 찾는다 — 못 읽으면 예외(부른 쪽이 다음에 다시). 창구는 폰을 막은 뒤에 줄을 적으므로(3초까지) 처음에는 없을 수 있다 */
export async function readMyCut(app, rec, fetchImpl) {
  const f = fetchImpl || ((u, o) => fetch(u, { signal: tmoSignal(10000), ...o }));
  const uid = dbPassUid();
  if (!uid || !rec || rec.st !== 'revoked') return null;
  const r = await f(`${FB_CONFIG.databaseURL}/db_req_log/${uid}.json?_ck=${Date.now()}`, { cache: 'no-store', signal: tmoSignal(10000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const log = await r.json();
  return dbPassUid() === uid ? cutNoticeOf(log, app, rec) : null;   // 읽는 사이 출입 번호가 바뀌었으면 남의 기록이다
}
