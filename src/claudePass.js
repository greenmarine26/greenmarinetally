// 클로드 창구 부름의 머리글 한 벌 — 이 기기의 Firebase 로그인 증표를 x-api-key 에 싣는다(열쇠가 아니다. 열쇠는 창구에만 있다)
//   못 얻으면 증표 없이 보낸다(던지지 않는다 — 부른 쪽은 창구 답을 보고 제미나이로 간다). 아무것도 import 하지 않는다(콘앱 mir-core 에 출입증 코드가 딸려 오지 않게).
let _src = null;                                   // 검수앱은 dbPassSdk 가 건다 · 콘앱은 window.DbPass
export function setClaudeTokenSource(fn) { _src = typeof fn === 'function' ? fn : null; }
export async function claudeHeaders() {
  const h = { 'Content-Type': 'application/json' }; let timer;
  try {
    const P = typeof window !== 'undefined' ? window.DbPass : null, ask = _src || (P && P.token ? () => P.token() : null);
    const t = ask ? await Promise.race([ask(), new Promise((r) => { timer = setTimeout(() => r(''), 5000); })]) : '';
    if (/^[\w-]+\.[\w-]+\.[\w-]+$/.test(t || '')) h['x-api-key'] = t;
  } catch (e) { console.warn('[클로드 증표] 못 얻음 — 증표 없이 보냅니다', e && (e.code || e.name)); }   // 오류 글은 적지 않는다(증표가 섞일 수 있다)
  finally { clearTimeout(timer); }
  return h;
}
