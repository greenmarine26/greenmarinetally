// 폰 알림 토큰을 앱이 열릴 때마다 스스로 갱신하는 순수 논리 — 죽은 토큰(UNREGISTERED)을 사람이 「폰 알림 켜기」로 되살리지 않게 한다
//   검수사 2026-11-03 23:10 «폰알림 켜기는 소용이 없습니다. 제가 없어도 스스로 돌아야 합니다. 매번 제가 해줄수는 없기 때문입니다»
//   뿌리 — 토큰은 한 번 등록하고 끝이라(push.js enablePush) 8월 등록분 둘이 11월에 실제 발송에서 UNREGISTERED 로 죽었는데도
//   앱 화면은 계속 «켜짐» 이었고 수집기의 «로그인 풀림» 폰 알림은 5시간 한 대도 못 닿았다. 외부 모듈을 쓰지 않는 함수라 연막검사가 그대로 돌린다.
//   검수사 2026-12-24 20:09 «폰도 이미 알림으로 켜져 있습니다. 다만 앱이 작동을 안하는것이니 제가 만질게 아니고 클로드가 고쳐야 될 지점입니다.»
//   뿌리 둘째 — Firebase 웹 SDK 는 받은 번호를 기기(IndexedDB)에 넣어 두고 7일까지 서버에 묻지 않고 그대로 돌려준다. 그래서 4.63-03 은 앱을 열 때마다 죽은 번호를 다시 적었다.
//     → 서버 명단에 이 기기 번호가 남아 있는지 먼저 본다(수집기가 죽은 번호를 지운다). 없으면 구독을 끊고 새 번호를 받는다. 못 읽었으면 아무것도 다시 적지 않는다.

export const PUSH_CHECK_MS = 6 * 3600e3;    // 켜 둔 앱을 다시 볼 때 번호까지 확인하는 간격(무거운 확인)
export const PUSH_PEEK_MS = 5 * 60e3;       // 그사이에는 이 간격으로 서버 명단의 내 칸 하나만 읽는다(가벼운 확인)
export const PUSH_RETRY_MS = 30 * 60e3;     // 확인이 안 됐으면 이만큼 뒤에 다시 볼 때 한 번 더
export const PUSH_WHY_MS = 24 * 3600e3;     // 같은 까닭은 하루 한 번만 서버에 남긴다
export const PUSH_LIMIT = { pass: 10000, read: 15000, issue: 20000, fresh: 40000, save: 15000 };   // 단계마다 제한 시간(ms) — 응답이 없어도 다음 확인이 막히지 않게(연막이 줄여 쓴다)

/** 제한 시간 — 응답이 없으면 던진다 */
export function within(p, ms, what) {
  let t;
  return Promise.race([p, new Promise((_, rej) => { t = setTimeout(() => rej(new Error(`${what} ${Math.round(ms / 1000)}초 안에 답이 없음`)), ms); })]).finally(() => clearTimeout(t));
}

const msg = (e) => String((e && e.message) || e);
/** ko = 화면·활동 기록에 보이는 말 · why = 원래 오류 글(기록의 err 칸) · cut = 알림이 정말 끊겼다(아니면 확인을 못 했을 뿐) · again = 다음에 볼 때 바로 다시 */
const fail = (ko, why, more) => ({ action: 'fail', ko, why, ...more });

/** 번호를 서버에 적고 되읽는다. 맞을 때만 이 기기 것으로 삼고 옛 번호를 지운다. names = 이 기기를 적어 둔 이름들 — 새 번호는 모두에게 적는다(앞사람 알림이 끊기지 않게) */
async function putToken(d, tok, names = [d.name]) {
  if (tok === d.stored) {   // 산 번호를 다시 적는 것 — «등록 시각» 만 새로
    try { await d.save(d.name, tok); } catch (e) { return fail('서버에 적지 못했어요', `서버 등록 실패 - ${msg(e)}`, { alive: true, again: true }); }
    return { action: 'same', names };
  }
  try { await Promise.all(names.map((n) => d.save(n, tok))); } catch (e) { return fail('서버에 적지 못했어요', `서버 등록 실패 - ${msg(e)}`, { cut: true, again: true }); }
  if (d.has) {
    let back = [];
    try { back = await Promise.all(names.map((n) => d.has(n, tok))); } catch (e) { /* 되읽기를 못 했을 뿐이다 — 적기는 서버가 받았다고 답했다 */ }
    if (back.includes(false)) return fail('서버에 적은 것이 안 보여요', '되읽기 불일치', { cut: true, again: true });
  }
  d.setStored(tok);
  if (d.stored) { try { await Promise.all(names.map((n) => d.remove(n, d.stored))); } catch (e) { /* 옛 토큰 정리는 수집기가 UNREGISTERED 를 만나면 하므로 여기서 막히지 않는다 */ } }
  return { action: 'renewed', names };
}

/** 7일마다 하는 번호 갱신이 «그런 번호가 없다» 고 거절됐는가 — 답이 분명할 때만. 애매하면(신호·서버 오류·빈 답) 산 등록을 끊지 않는다: 정말 죽은 것이면 수집기가 명단에서 지우고, 지워진 것을 보고 산다 */
export function isDeadTokenErr(e) {
  return /token-update-failed/.test(String((e && e.code) || '')) && /requested entity was not found|not_found|unregistered/i.test(msg(e));
}

/**
 * 앱이 열릴 때·다시 볼 때 한 번.
 * @param {{name:string, perm:string, stored:string, getTok:()=>Promise<string>, save:(n:string,t:string)=>Promise<any>,
 *          remove:(n:string,t:string)=>Promise<any>, setStored:(t:string)=>void,
 *          look?:()=>Promise<{alive:boolean, names:string[]}>, has?:(n:string,t:string)=>Promise<boolean>, fresh?:(dead:string)=>Promise<string>}} d
 *   look = 가진 번호가 서버 명단에 남아 있나 · 누구 이름으로 · has = 이 이름 칸에 이 번호가 있나 · fresh = 구독을 끊고 새 번호
 * @returns {Promise<{action:'skip'|'same'|'renewed'|'fail', lost?:boolean, cut?:boolean, alive?:boolean, again?:boolean, names?:string[], ko?:string, why?:string}>}
 *   lost = 켜 둔 기기인데 허락이 거둬졌다 · alive = 산 등록인 것은 확인됐다
 */
export async function runPushRefresh(d) {
  if (!d || !d.name || !d.stored) return { action: 'skip' };   // 알림을 켠 적 없으면 건드리지 않는다
  if (d.perm !== 'granted') return { action: 'skip', lost: true, cut: true, ko: d.perm === 'denied' ? '기기에서 알림이 막혀 있어요' : '알림 허락이 풀렸어요', why: `permission ${d.perm}` };
  let on = { alive: true, names: [d.name] };
  if (d.look) {
    try { on = await d.look(); } catch (e) { return fail('서버 명단을 읽지 못했어요', `명단 읽기 실패 - ${msg(e)}`); }   // 모르면 손대지 않는다 — 죽은 번호를 다시 적으면 수집기가 지운 것을 되돌려 놓는다
  }
  let tok = '', err = null, dead = !on.alive;
  try { tok = await d.getTok(); } catch (e) { err = e; dead = dead || isDeadTokenErr(e); }
  if (d.fresh && dead && (!tok || tok === d.stored)) {
    err = null;
    try { tok = await d.fresh(d.stored); } catch (e) { tok = ''; err = e; }
    if (tok && tok === d.stored) return fail('새 알림 번호를 받지 못했어요', '죽은 번호가 그대로 돌아옴', { cut: true });
  }
  if (!tok) return fail('새 알림 번호를 받지 못했어요', err ? `토큰 발급 실패 - ${msg(err)}` : '토큰을 받지 못했습니다', dead ? { cut: true } : { alive: true });
  return putToken(d, tok, on.names);
}

/**
 * 사람이 [폰 알림]을 눌러 켤 때.
 *   켜 둔 적이 있으면(끊김·확인 못 함) 위와 같은 길 — 명단에 살아 있는 것이 확인되면 그대로 켜짐이고, 못 읽었으면 끊지 않는다.
 *   껐던 것·처음은 늘 새 번호를 받는다(기기에 남은 번호가 산 것인지 알 수 없다).
 */
export async function runPushEnable(d) {
  if (d.stored) { const r = await runPushRefresh(d); return r.alive ? { action: 'same' } : r; }
  let tok = '';
  try { tok = await d.fresh(''); } catch (e) { return fail('새 알림 번호를 받지 못했어요', `토큰 발급 실패 - ${msg(e)}`); }
  if (!tok) return fail('새 알림 번호를 받지 못했어요', '토큰을 받지 못했습니다');
  const r = await putToken(d, tok);
  if (r.action === 'fail') d.setStored(tok);   // 번호는 받았고 적기만 못 했다 — 켜려던 기기로 기억해 두면 신호가 돌아올 때 저절로 이어진다(명단에 없으니 «켜짐» 으로 보이지 않는다)
  return r;
}

/**
 * 켜 둔 앱을 다시 볼 때 무엇을 할 차례인가 — 'full'(번호까지) · 'peek'(명단의 내 칸 하나만) · ''(아직).
 *   last = 지난 확인 { at, ok, perm, peek } · sub = 이 기기에 구독이 남아 있나(모르면 null). 지난 확인이 없으면(켜기·적기 실패로 비웠으면) 바로 한다.
 */
export function pushDue(last, now, perm, sub = null) {
  if (!last || !last.at || now < last.at) return 'full';
  if (last.perm !== perm) return 'full';            // 폰 설정에서 허락을 바꾸고 돌아왔다
  if (last.ok && sub === false) return 'full';      // 허락을 껐다 켜면 브라우저가 구독을 버린다 — 기기 안만 보고 안다
  if (now - last.at >= (last.ok ? PUSH_CHECK_MS : PUSH_RETRY_MS)) return 'full';
  return perm === 'granted' && now - (last.peek || last.at) >= PUSH_PEEK_MS ? 'peek' : '';
}

/** 화면에 보일 상태 — off · on · lost(끊김) · unknown(서버를 못 읽음) · denied(켠 적 없고 막힘) · blocked(켜 두었는데 막힘) */
export function pushStateOf({ perm, stored, sub = null, alive = null }) {
  if (perm === 'denied') return stored ? 'blocked' : 'denied';
  if (!stored) return 'off';
  if (perm !== 'granted' || sub === false || alive === false) return 'lost';
  return alive === null ? 'unknown' : 'on';
}

/** 보조기능 «폰 알림» 칸의 글 — note = 방금 누른 결과 */
export function pushCard(st, note = '') {
  switch (st) {
    case 'on': return { on: true, title: '폰 알림 켜짐', sub: note || '누르면 끕니다' };
    case 'check': return { title: '폰 알림 확인 중…', sub: '잠시만 기다려 주세요', still: true };
    case 'lost': return { title: '폰 알림 끊김', sub: note || '누르면 다시 이어집니다' };
    case 'unknown': return { title: '폰 알림 확인 못 함', sub: note || '신호가 약합니다 · 누르면 다시 켭니다' };
    case 'blocked': return { title: '폰 알림 끊김', sub: note || '차단됨 — 사이트 설정에서 허용' };
    case 'denied': return { title: '폰 알림 켜기', sub: note || '차단됨 — 사이트 설정에서 허용' };
    case 'unsupported': return { title: '폰 알림 켜기', sub: '이 브라우저는 지원 안 함', still: true };
    default: return { title: '폰 알림 켜기', sub: note || '오답·긴급 알림을 폰으로' };
  }
}
