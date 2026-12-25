// 역할: 한 번 읽어 기억하는 화면 값의 «못 읽음» 규칙 한 벌 — 못 읽은 것은 기억하지 않고 다음에 물으면 다시 읽는다(순수 함수).
//   못 읽은 값은 { __error: true, askKey } 로 둔다. askKey = 그때의 물음(접수 시각|글). 같은 물음 안에서는 다시 읽지 않아 렌더마다 도는 고리가 없다.
export const readFailed = (askKey) => ({ __error: true, askKey });
/** 지금 물음에 읽어야 하는가 — 아직 안 읽었거나, 다른(앞) 물음에서 못 읽은 것 */
export const needRead = (cur, askKey) => cur === undefined || !!(cur && cur.__error && cur.askKey !== askKey);
/** 답에 넘길 값 — 앞 물음의 «못 읽음»은 «아직 안 읽음»으로 보인다(새 물음의 첫 화면에 옛 실패 글이 뜨지 않게) */
export const readView = (cur, askKey) => (cur && cur.__error && cur.askKey !== askKey ? undefined : cur);
export const readViewAll = (obj, askKey) => Object.fromEntries(Object.entries(obj || {}).map(([k, v]) => [k, readView(v, askKey)]));
