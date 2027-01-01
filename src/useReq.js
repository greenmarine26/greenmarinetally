// 사용 요청(막힌 사람·막힌 폰이 관리자에게 보내는 요청서)의 글·상태·대기 목록 판정 한 벌 — 검수앱 막힌 화면·관리앱 «출입»·헤더 👑 숫자·콘앱 문지기(cone-usereq.js 번들)·연막검사가 같이 쓴다
//   검수사 2026-12-06 17:46 «꾸준히 사용할것을 약속하겠다는 글을쓴 검수원 명단과 콘앱인력의 고유코드와 똑같이 꾸준히 사용약속같은것이 있어야 열어 줄수 있습니다. 검수사에게 글남기기가 아니고 관리자에게 사용요청하기» ·
//   17:50 «요청화면에 승인 거부 버튼을 만들어주세요» · 17:51 «승인하면 바로 사용 가능 거부하면 다시 요청서를 작성할수 있게» · 17:52 «거부 문구는 사용량 제한 때문이라고 둘러 말해주세요» · 17:55 «네 지금 문구도 좋습니다.»
//   저장 자리 — use_req/tally/{이름} · use_req/cone/{기기} = { kind, id, promise:true, memo, at, st:'wait'|'no', role?, dev?, ver?, doneAt?, doneBy? }
//     · 한 사람·한 기기에 칸이 하나라 요청이 두 건이 될 수 없다. 승인하면 칸을 지운다(다시 막히면 새로 쓸 수 있다). 거부하면 st:'no' 로 남겨 그 화면이 거부 글을 보인다.
//   ⚠ 이 파일은 순수 함수뿐이다(React·firebase 를 부르지 않는다) — build.sh 가 이 파일을 public/cone-usereq.js 로 묶어 콘앱 문지기가 같은 글·같은 판정을 쓴다.
import { isConeDevId, normConeDevInput, fmtConeDev } from './coneAllow.js';   // 기기 번호 꼴·표기 한 벌

export const USE_REQ_NODE = 'use_req';
export const USE_REQ_MEMO_MAX = 200;   // 하고 싶은 말 — 이보다 길면 자른다

//  화면 글 한 벌 — 검수앱 막힌 화면과 콘앱 막힌 화면이 같은 글을 쓴다(검수사가 «이대로»라고 한 그림의 글).
export const USE_REQ_TEXT = {
  title: '관리자에게 사용 요청하기',
  promise: '열어 주시면 꾸준히 사용할 것을 약속합니다',
  memoLabel: '하고 싶은 말 (안 적어도 됩니다)',
  send: '사용 요청하기',
  sending: '보내는 중…',
  hint: '약속에 표시해야 요청할 수 있습니다. 요청은 관리자만 봅니다.',
  sent: '사용 요청을 보냈습니다. 관리자가 열어 주면 이 화면이 바로 걷힙니다.',
  sentSub: '요청은 한 번이면 됩니다. 다시 보내지 않아도 관리자 화면에 남아 있습니다.',
  noHead: '이번에는 열어 드리지 못했습니다.',
  noBody: '이 앱은 쓰는 만큼 자료 사용 요금이 나옵니다. 그래서 한 번에 쓸 수 있는 인원을 정해 두고, 자리가 나는 대로 차례로 열어 드리고 있습니다. 요청서는 다시 써서 보낼 수 있습니다.',
  again: '다시 요청서 쓰기',
  checking: '요청 상태를 확인하고 있습니다…',
  readFail: '요청 상태를 읽지 못했습니다. 연결을 확인해 주십시오. 요청서는 지금 써서 보낼 수 있습니다.',
  sendFail: '요청을 보내지 못했습니다',
  sendRetry: '요청을 보내지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요.',   // 까닭이 영어이거나 같은 말뿐일 때
  needPromise: '약속에 표시해야 요청할 수 있습니다.',
  whoTally: '요청하는 사람 (자동)',
  whoCone: '이 폰의 기기인식번호 (자동)',
  promised: '꾸준히 사용 약속함',
  none: '들어온 사용 요청이 없습니다.',
  //  5.44 — 결과 알림(검수사 2026-12-07 03:46 «둘다 요청서를 보낸다는 자체가 허락한다는것이니까요»). [사용 요청하기] 누름이 곧 알림 허락 요청이다.
  notifyOn: '결과를 이 폰으로 알려 드립니다.',
  notifyOff: '이 폰은 알림을 받을 수 없습니다. 앱을 다시 열어 결과를 확인하세요.',
  //  5.44 — 처리한 요청 판(관리앱 «출입») · 다시 막을 때 약속 기록(검수사 03:49 «그것이 약속근거라 보관이 되어야 합니다» · 03:51 «약속위반이라 막았다는 증거»)
  history: '처리한 요청',
  historyNone: '처리한 요청이 아직 없습니다.',
  cutAsk: '이 사람은 꾸준히 사용하기로 약속한 요청서로 열렸습니다.',
  cutAskCone: '이 기기는 꾸준히 사용하기로 약속한 요청서로 열렸습니다.',
  cutPromise: '약속 위반으로 막기',
  cutPlain: '그냥 막기',
  cutShown: '다시 막힌 까닭',
  //  5.75 — 거둔(막은) 폰의 막힌 화면(검수앱 DbReqScreen·콘앱 문지기가 같이 쓴다)
  cutAgain: '다시 요청할 수 있습니다.',
  cutRefLabel: '그때 보내신 요청서',
};

//  5.44 — 결과 알림을 못 받게 된 까닭 한 줄(보낸 바로 그때만 보인다 — 앱을 다시 열면 notifyOff 한 줄만)
export const USE_REQ_NOTIFY_WHY = {
  denied: '알림을 허락하지 않으셨습니다.',
  tally: '이 폰은 검수앱 알림을 쓰고 있어 콘앱 알림은 켜지 않습니다.',   // 3.19: 콘앱이 번호를 받으면 검수앱 알림이 끊길 수 있어 묻지 않는다
  unsupported: '이 폰은 알림을 지원하지 않습니다. 아이폰은 홈 화면에 추가한 앱에서만 알림을 받을 수 있습니다.',
  timeout: '알림 허락에 답이 없어 알림 없이 보냈습니다.',
  nogrant: '알림 허락을 받지 못했습니다.',
  fail: '알림 등록을 하지 못했습니다.',
};

//  5.44 — 수집기(MailPilot 2.59 collector/usereqpush.py)가 보내는 알림 글. 파이썬이 이 파일을 부를 수 없어 같은 글을 그쪽에도 적었고,
//    tools/smoke_usereqpush.py 가 이 파일과 글자가 같은지 본다(한 벌 검사). 누르면 그 앱이 열린다.
export const USE_REQ_PUSH = {
  tally: { title: '검수앱 사용 요청 결과', url: './' },
  cone: { title: '콘앱 사용 요청 결과', url: './cone.html' },
  ok: '사용 요청이 승인되었습니다. 앱을 열면 바로 쓸 수 있습니다.',
  no: '이번에는 열어 드리지 못했습니다. 앱에서 까닭을 보고 요청서를 다시 보낼 수 있습니다.',
};
export const USE_REQ_LOG_NODE = 'use_req_log';   // 5.44 — 요청 기록 보관 자리(덮어쓰지 않고 쌓는다 · 저절로 지우지 않는다)

/** 보내기 실패 때 화면에 낼 글 — 한글로 된 까닭은 붙이고, 영어이거나 «보내지 못했습니다» 를 되풀이할 뿐이면 다시 누르라는 글만. 원래 까닭은 부른 쪽이 console.warn 에 남긴다. */
export function useReqSendFailText(reason) {
  const why = String((reason && reason.message) || reason || '').trim()
    .replace(/^(?:(?:요청을 )?보내지 못했습니다\s*(?:[—–:.-])?\s*)+/, '').trim();
  return /[가-힣]/.test(why) ? `${USE_REQ_TEXT.sendFail} — ${why}` : USE_REQ_TEXT.sendRetry;
}

/** 막힌 화면 머리 두 줄 — 검수앱은 이름을 넣고, 콘앱은 «이 폰» */
export function useReqHead(kind, name) {
  if (kind === 'cone') return { head: '이 폰은 지금 콘앱을 쓸 수 없습니다', sub: '관리자가 이 폰을 열어 주어야 쓸 수 있습니다' };
  return { head: `${String(name || '').trim()} 님은 지금 검수앱을 쓸 수 없습니다`, sub: '관리자가 열어 주어야 쓸 수 있습니다' };
}

/** 요청서에 적는 이름 꼴 — 인원 추가(useStaffActions.handleAddStaff)와 같은 한글·영문·숫자 2~10자. RTDB 키로 못 쓰는 글자를 여기서 막는다 */
export function isUseReqName(s) {
  return /^[가-힣a-zA-Z0-9]{2,10}$/.test(String(s || ''));
}

/** 종류와 대상 값을 정리한다 — 꼴이 아니면 id 가 '' */
export function useReqId(kind, id) {
  if (kind === 'cone') { const d = normConeDevInput(id); return isConeDevId(d) ? d : ''; }
  if (kind === 'tally') { const n = String(id || '').trim(); return isUseReqName(n) ? n : ''; }
  return '';
}

//  5.56 — 콘앱 막힌 화면 맨 위 안내(검수사 2026-12-15 11:33 «콘앱 사용자에게 일일 사용만 허락하고 막는 이유를 솔직하게 설명» · 글은 검수사 클로드가 준 그대로, 줄바꿈 유지 · 셋째 줄은 기간을 고를 수 있게 되어 바꿈 — 검수사 2026-12-31 19:59 «네»).
//    18시간은 CONE_TTL_HOURS 한 곳에서 읽는다 — 창구(server/claude-proxy/admit.js CONE_TTL_MS)와 같은 값인지 smoke_dbpass556 이 본다.
//    만료로 다시 막힌 기기(창구 답 code 'expired')는 첫 줄만 닫힌 때 — expired 는 false · true(때 모름) · 닫힌 때(ms)
export const CONE_TTL_HOURS = 18;
export function coneNoticeLines(expired) {
  const h = `${CONE_TTL_HOURS}시간`;
  return [
    typeof expired === 'number' && expired ? `${coneDateTime(expired)}에 닫혔습니다.` : expired ? '사용 승인 시간이 지났습니다.' : '콘앱 사용 방식이 바뀌었습니다.',
    '12월 14일 밤, 허락받지 않은 곳에서 앱 자료를 한꺼번에 대량으로 내려받아 하룻밤 사이 큰 요금이 나왔습니다. 현장 자료를 지키고 같은 일이 다시 생기지 않도록, 이제 콘앱은 신청서로 승인받은 분만 쓸 수 있습니다.',
    `승인은 ${h}이 기본입니다. 더 길게 쓰시려면 이름과 연락처를 함께 보내 주세요. 시간이 지나면 신청서를 다시 보내 주세요.`,
    '불편을 드려 죄송합니다. 아래 신청서를 보내 주시면 확인 후 열어 드리겠습니다.',
  ];
}

//  ── 콘앱 사용 시간(검수사 2026-12-31) — 때의 글과 보내기 전 판정. 한도와 거절 글은 창구 admit.js 와 같다(smoke_coneterm 이 견준다)
const DAY_MS = 86400e3, KST_MS = 9 * 3600e3;
export const CONE_WHO_MODES = [
  ['general', '일반', '적을 것이 없습니다. 18시간, 길면 3일'],
  ['contact', '이름·연락처 적기', '1주일 이상 쓰실 때'],
  ['term', '터미널 근무자', '이름, 연락처, 터미널을 적습니다'],
];
export const CONE_SEND_LATER = '지금은 보낼 수 없습니다. 잠시 뒤 다시 보내 주세요.';
const CONE_ASK = { general: ['이름과 연락처가 없는 폰', 3, '3일'], contact: ['이름과 연락처가 있는 폰', 92, '석 달'], term: ['터미널 근무자 폰', 92, '석 달'] };
const p2 = (n) => String(n).padStart(2, '0');
const kstOf = (t) => new Date(Number(t) + KST_MS);
const hmOf = (d) => `${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`;
const mdOf = (d) => `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`;

/** «12월 30일 06:30» (한국 시각) */
export function coneDateTime(t) { const d = kstOf(t); return `${mdOf(d)} ${hmOf(d)}`; }
/** 지금에서 본 때 — 오늘 «02:23» · 내일 «내일 02:23» · 그 밖 «1월 5일 17:50» */
export function coneWhen(t, now) {
  const gap = Math.floor((Number(t) + KST_MS) / DAY_MS) - Math.floor((Number(now) + KST_MS) / DAY_MS);
  return gap === 0 ? hmOf(kstOf(t)) : gap === 1 ? `내일 ${hmOf(kstOf(t))}` : coneDateTime(t);
}
export function coneLeft(ms) {
  if (!(ms > 0)) return '닫히는 때를 확인하고 있습니다';   // 폰 시계가 앞서 있거나 때를 넘겨 답을 못 받은 폰
  const m = Math.max(1, Math.floor(ms / 60e3)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60);
  return `${[d && `${d}일`, h && `${h}시간`, !d && m % 60 && `${m % 60}분`].filter(Boolean).join(' ')} 남았습니다`;
}
/** 날짜·시각 칸의 값 «YYYY-MM-DDTHH:MM» — 폰 설정과 무관하게 한국 시각으로 읽고 쓴다 */
export function coneToInput(t) { return new Date(Number(t) + KST_MS).toISOString().slice(0, 16); }
export function coneFromInput(s) {
  const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(String(s || ''));
  return m ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]) - KST_MS : 0;
}
/** 칸에 보이는 글 — full «12월 31일 (목) 오전 06:30» · day «12월 30일 (수)» · time «06:30» */
export function coneInputText(t) {
  const d = kstOf(t), day = `${mdOf(d)} (${'일월화수목금토'[d.getUTCDay()]})`, h = d.getUTCHours();
  return { day, time: hmOf(d), full: `${day} ${h < 12 ? '오전' : '오후'} ${p2(h % 12 || 12)}:${p2(d.getUTCMinutes())}` };
}
/** 연락처 칸 — 숫자만 받고 줄표는 앱이 넣는다 */
export function conePhone(v) {
  const d = String(v || '').replace(/\D/g, '').replace(/^820?10/, '010').slice(0, 11);   // +82 10 을 붙여넣은 번호
  return d.length < 4 ? d : d.length < 8 ? `${d.slice(0, 3)}-${d.slice(3)}` : `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
}
/** 요청 칸의 who 로 정하는 모드(폰이 읽은 칸은 번호 대신 hasPh) */
export function coneModeOf(who) { return !who || !who.nm || !(who.ph || who.hasPh) ? 'general' : who.mode === 'term' && who.tm ? 'term' : 'contact'; }
/** 이름·연락처 칸 {mode, nm, ph, tm, tmEtc} → 보낼 who. 틀리면 까닭 */
export function coneWho(f) {
  const text = (x) => String(x || '').normalize('NFC').trim(), nm = text(f.nm), ph = String(f.ph || '').replace(/\D/g, ''), tm = text(f.tm === 'etc' ? f.tmEtc : f.tm);
  if (nm.length < 2 || nm.length > 20 || !/^[가-힣a-zA-Z0-9 ]+$/.test(nm) || nm.replace(/\D/g, '').length > 7) return { ok: false, why: '이름은 한글·영문·숫자 2~20자로, 전화번호 없이 적어 주십시오.' };
  if (!/^010\d{8}$/.test(ph)) return { ok: false, why: '휴대폰 번호는 010으로 시작하는 11자리로 적어 주십시오.' };
  if (f.mode === 'term' && (tm.length > 20 || !/[가-힣a-zA-Z0-9]/.test(tm) || /[\u0000-\u001f]/.test(tm) || tm.replace(/\P{Nd}/gu, '').length > 7)) return { ok: false, why: '터미널 이름을 1~20자로 적어 주십시오.' };
  return { ok: true, who: { mode: f.mode, nm, ph, ...(f.mode === 'term' ? { tm } : {}) } };
}
/** 폰이 청할 수 있는 위쪽 끝 — { to:'3일'|'석 달', until } */
export function coneLimit(mode, now) { const m = CONE_ASK[mode]; return { to: m[2], until: Number(now) + m[1] * DAY_MS }; }
/** «언제까지» 판정 — after = 지금 닫히는 때(닫힌 폰은 now). 맞으면 '' */
export function coneUntilWhy(v, after, mode, now) {
  if (!v) return '언제까지인지 골라 주십시오.';
  if (v <= after) return after > now ? '지금 닫히는 때보다 뒤로 골라 주십시오.' : '이미 지난 때입니다. 다시 골라 주십시오.';
  const m = CONE_ASK[mode];
  return v > now + m[1] * DAY_MS + 600e3 ? `${m[0]}은 ${m[2]}까지 청할 수 있습니다.` : '';
}

/** 저장 자리 — use_req/tally/{이름} · use_req/cone/{기기}. 꼴이 아니면 '' */
export function useReqPath(kind, id) {
  const v = useReqId(kind, id);
  return v ? `${USE_REQ_NODE}/${kind}/${v}` : '';
}

/** 요청 칸의 상태 — 'none'(요청 없음) · 'wait'(대기) · 'no'(거부됨). 약속 표시가 없는 칸은 요청으로 치지 않는다 */
export function useReqState(rec) {
  if (!rec || typeof rec !== 'object' || rec.promise !== true) return 'none';
  if (rec.st === 'wait') return 'wait';
  if (rec.st === 'no') return 'no';
  return 'none';
}

/** 막힌 화면이 지금 보일 모습 — 'check'(내 칸을 아직 못 읽음 · rec 가 undefined) · 'form'(요청서) · 'sent'(보냄 · 대기) · 'no'(거부됨). again = 거부 뒤 [다시 요청서 쓰기]를 눌렀다 */
export function useReqView(rec, again) {
  if (rec === undefined) return 'check';
  const st = useReqState(rec);
  return st === 'wait' ? 'sent' : (st === 'no' && !again) ? 'no' : 'form';
}

/** 요청서를 (다시) 쓸 수 있는가 — 대기 중이면 못 쓴다(두 건이 되지 않게). 요청 없음·거부됨이면 쓴다 */
export function canWriteUseReq(rec) {
  return useReqState(rec) !== 'wait';
}

/**
 * 요청서 한 장을 만든다. 약속에 표시하지 않았으면 만들지 않는다.
 * @returns {{ok:true, path:string, rec:object} | {ok:false, reason:string}}
 */
export function buildUseReq(input, now) {
  const o = input || {};
  const kind = o.kind === 'cone' ? 'cone' : o.kind === 'tally' ? 'tally' : '';
  const id = useReqId(kind, o.id);
  if (!kind || !id) return { ok: false, reason: kind === 'cone' ? '기기인식번호가 올바르지 않습니다.' : '이름이 올바르지 않습니다.' };
  if (o.promise !== true) return { ok: false, reason: USE_REQ_TEXT.needPromise };
  const rec = { kind, id, promise: true, memo: String(o.memo || '').replace(/\s+/g, ' ').trim().slice(0, USE_REQ_MEMO_MAX), at: Number(now) || Date.now(), st: 'wait' };
  if (kind === 'tally' && o.role) rec.role = String(o.role).slice(0, 20);
  if (kind === 'tally' && o.dev) rec.dev = String(o.dev).slice(0, 24);
  if (o.ver) rec.ver = String(o.ver).slice(0, 30);
  if (isPushTok(o.tok)) rec.tok = String(o.tok);   // 5.44: 결과 알림을 받을 이 폰의 FCM 토큰(허락한 폰만)
  if (o.lk && isRtdbKey(o.lk)) rec.lk = String(o.lk);   // 5.44: 이 요청서의 보관 기록 줄 열쇠(use_req_log/{kind}/{id}/{lk})
  const cut = cleanCut(o.cut);
  if (cut) rec.cut = cut;   // 5.44(02b-3): 약속 위반으로 막혔던 사람의 새 요청서 — 막힌 화면 안내·관리 화면 표시가 대기 중에도 남게 그때의 근거를 싣는다
  return { ok: true, path: `${USE_REQ_NODE}/${kind}/${id}`, rec };
}

/** 거부 — 칸을 지우지 않고 st:'no' 로 남긴다(그 화면이 거부 글을 보이고, 다시 써서 보내면 대기로 덮인다) */
export function rejectUseReq(rec, by, now) {
  return { ...noPushMarks(rec), st: 'no', doneAt: Number(now) || Date.now(), doneBy: String(by || '').trim() };
}
//  5.44 — 수집기 알림 표시(pushAt·pushTry·pushGone·pushFail)는 새 결과에 옮기지 않는다(새 결과는 새 알림 1통)
function noPushMarks(rec) {
  const o = { ...(rec || {}) };
  delete o.pushAt; delete o.pushTry; delete o.pushGone; delete o.pushFail;
  return o;
}

/** 요청 시각 표기 — 한국 시각 «12-06 05:02» (기기 시간대와 무관) */
export function fmtUseReqAt(at) {
  const t = Number(at) || 0;
  if (!t) return '';
  const d = new Date(t + 9 * 3600000);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
}

/** 관리 화면 요청 한 줄의 글 — 검수원은 «이름 · 직책 · 검수앱», 콘앱은 «콘앱 기기 <코드>» */
export function useReqLine(rec, roleOf) {
  const r = rec || {};
  const sub = `${USE_REQ_TEXT.promised} · ${fmtUseReqAt(r.at)}`;
  if (r.kind === 'cone') return { title: `콘앱 기기 ${fmtConeDev(r.id)}`, name: '', tag: '', sub, memo: String(r.memo || ''), dev: '' };
  const role = (typeof roleOf === 'function' ? roleOf(r.id) : '') || r.role || '';
  //  5.43 — 요청을 보낸 폰의 고유 코드 앞 넉 자(대문자 · 콘앱 기기 칩과 같은 꼴). 남의 이름으로 보낸 요청을 가려 보는 데 쓴다(5.42 검수 결함 ⑥).
  return { title: String(r.id || ''), name: String(r.id || ''), tag: [role, '검수앱'].filter(Boolean).join(' · '), sub, memo: String(r.memo || ''), dev: coneDevShort(r.dev) };
}

/** 기기 고유 코드 앞 넉 자를 대문자로(«TT98») — 콘앱 기기 칩·검수앱 요청 줄이 같이 쓴다. 꼴이 아니면 '' */
export function coneDevShort(d) {
  const v = normConeDevInput(d);
  return v.length >= 4 ? v.slice(0, 4).toUpperCase() : '';
}

/** RTDB 열쇠로 쓸 수 있는 글자인가(. # $ [ ] / 와 제어 글자가 없고 비지 않음) */
export function isRtdbKey(k) {
  const s = String(k == null ? '' : k);
  return s.length > 0 && s.length <= 700 && !/[.#$\[\]\/\u0000-\u001f\u007f]/.test(s);
}

/** 요청 칸이 실제로 놓인 자리 — 손으로 쓴 꼴 다른 열쇠(대문자·띄움 등)도 그 자리 그대로 지우고 고치게 한다(5.42 검수 결함 ④). 뜻을 못 읽는 열쇠면 '' */
export function useReqRawPath(kind, key) {
  if (kind !== 'tally' && kind !== 'cone') return '';
  if (!isRtdbKey(key) || !useReqId(kind, key)) return '';
  return `${USE_REQ_NODE}/${kind}/${key}`;
}

/** 접근 막힘 명단(staffOff 원본 또는 App 이 고른 {이름:true})을 이름 집합으로 — 값에 name 이 있으면 그것을 쓴다(staffList.setStaffOff 와 같은 읽기) */
export function offNameSet(map) {
  const out = new Set();
  for (const [k, v] of Object.entries(map && typeof map === 'object' ? map : {})) {
    const name = String((v && typeof v === 'object' && v.name) || k).trim();
    if (name && v) out.add(name);
  }
  return out;
}

/**
 * 대기 중인 요청 목록 — 관리 화면과 헤더 숫자가 같이 쓴다.
 *   tree = use_req 전체({ tally:{이름:칸}, cone:{기기:칸} }) · opt.staffOff = 막힘 명단(주면 «지금 막혀 있는 사람»의 요청만 센다 — 이미 열린 사람의 묵은 칸은 뺀다) ·
 *   opt.skip = 빼는 이름(소유자·숨김 계정) · opt.roleOf = 직책 표기 함수 · opt.deleted = 퇴사 표시(5.43 — 퇴사자 요청은 뺀다) ·
 *   opt.coneAllow = 콘앱 허가 목록(5.43 — 주면 이미 열린 기기의 요청은 뺀다) · 줄마다 rawKey = 칸이 실제로 놓인 열쇠(꼴 다른 열쇠도 지울 수 있게)
 *   순서 — 검수앱 요청 먼저, 그 안에서 늦게 온 것이 위.
 */
export function pendingUseReqs(tree, opt) {
  const t = tree && typeof tree === 'object' ? tree : {};
  const o = opt || {};
  const skip = new Set((o.skip || []).map((s) => String(s).trim()));
  const off = o.staffOff ? offNameSet(o.staffOff) : null;
  const deleted = o.deleted && typeof o.deleted === 'object' ? o.deleted : null;
  const allow = o.coneAllow && typeof o.coneAllow === 'object' ? o.coneAllow : null;
  const out = [];
  for (const kind of ['tally', 'cone']) {
    const part = t[kind] && typeof t[kind] === 'object' ? t[kind] : {};
    const rows = [];
    const seen = new Set();
    for (const [key, rec] of Object.entries(part)) {
      if (useReqState(rec) !== 'wait') continue;
      const id = useReqId(kind, key);
      if (!id || seen.has(id)) continue;   // 꼴 다른 열쇠 둘이 같은 사람·기기를 가리키면 한 줄로 센다
      if (kind === 'tally' && (skip.has(id) || (off && !off.has(id)) || (deleted && deleted[id]))) continue;   // 5.43: 퇴사자의 요청은 대기로 세지 않는다(퇴사자 판에서 [복구])
      if (kind === 'cone' && allow && allow[id] && typeof allow[id] === 'object') continue;   // 5.43: 이미 열린 기기의 요청은 대기로 세지 않는다(5.42 검수 결함 ①)
      seen.add(id);
      const r = { ...rec, kind, id };
      rows.push({ key: `${kind}/${id}`, kind, id, rawKey: key, at: Number(rec.at) || 0, rec: r, ...useReqLine(r, o.roleOf) });
    }
    rows.sort((a, b) => b.at - a.at || (a.id < b.id ? -1 : 1));
    out.push(...rows);
  }
  return out;
}

export function pendingUseReqCount(tree, opt) {
  return pendingUseReqs(tree, opt).length;
}

/**
 * 관리 화면 «출입»의 사람 두 묶음 — open(지금 쓸 수 있는 사람 · 소유자 포함) · blocked(막힌 사람).
 *   names = 명단 이름 전부(정렬된 순서 그대로 쓴다) · staffOff = 막힘 명단 · opt.owner = 소유자 이름(막힘 명단에 있어도 늘 열림) ·
 *   opt.hidden = 숨김 계정(두 묶음 모두에서 뺀다) · opt.deleted = 퇴사 표시({이름:…} — 사용자 묶음과 막힌 묶음 둘 다에서 뺀다 · 5.43)
 *   막힘 명단에만 있고 명단에 없는 이름은 blocked 에 inList:false 로 넣는다(화면이 «명단에 없음»이라 적는다).
 */
export function gatePeople(names, staffOff, opt) {
  const o = opt || {};
  const hidden = new Set((o.hidden || []).map((s) => String(s).trim()));
  const deleted = o.deleted && typeof o.deleted === 'object' ? o.deleted : {};
  const owner = String(o.owner || '').trim();
  const off = offNameSet(staffOff);
  if (owner) off.delete(owner);
  const list = [...new Set((Array.isArray(names) ? names : []).map((n) => String(n || '').trim()).filter(Boolean))].filter((n) => !hidden.has(n));
  const open = list.filter((n) => !off.has(n) && (n === owner || !deleted[n])).map((n) => ({ name: n, owner: n === owner, inList: true }));
  //  5.43 — 퇴사자는 막힌 목록에서도 뺀다(명단 밖 이름 포함 · 5.42 검수 결함 ⑤). 퇴사자는 관리앱 «기타 › 퇴사자»(retiredPeople)에만 나온다.
  const blocked = list.filter((n) => off.has(n) && !deleted[n]).map((n) => ({ name: n, owner: false, inList: true }));
  const known = new Set(list);
  for (const n of [...off].sort((a, b) => a.localeCompare(b, 'ko'))) if (!known.has(n) && !hidden.has(n) && !deleted[n]) blocked.push({ name: n, owner: false, inList: false });
  return { open, blocked };
}

/**
 * 퇴사자 목록 — 퇴사 표시(deletedStaff) 전부를 퇴사한 날 늦은 순으로. 명단에서 지워진 이름(고현석·안용준처럼 서버 명단에 없는 이름)도 나온다.
 *   검수사 2026-12-06 23:56 «검수앱에 고현석 안용준은 퇴사자 입니다. 그런데 퇴사자 명단에도 안보입니다.»
 *   opt.hidden = 숨김 계정(뺀다) · opt.owner = 소유자(퇴사 표시가 있어도 늘 열림이라 뺀다)
 *   돌려주는 줄 — { name, at(퇴사한 시각 · 없으면 0), inList(명단에 있는 이름인가) }
 */
export function retiredPeople(deletedMap, names, opt) {
  const o = opt || {};
  const hidden = new Set((o.hidden || []).map((s) => String(s).trim()));
  const owner = String(o.owner || '').trim();
  const known = new Set((Array.isArray(names) ? names : []).map((n) => String(n || '').trim()));
  const out = [];
  for (const [k, v] of Object.entries(deletedMap && typeof deletedMap === 'object' ? deletedMap : {})) {
    if (!v) continue;
    const name = String((v && typeof v === 'object' && v.name) || k).trim();
    if (!name || hidden.has(name) || name === owner) continue;
    out.push({ name, key: k, at: Number(v && typeof v === 'object' && v.deletedAt) || 0, inList: known.has(name) });
  }
  return out.sort((a, b) => b.at - a.at || a.name.localeCompare(b.name, 'ko'));
}

// ═══════════════════════ 5.44 — 결과 알림 · 요청 기록 보관 · 약속 위반으로 다시 막기 ═══════════════════════
//   검수사 2026-12-07 03:42 «승인을 하면 그기기에 신호를 앱을 열어야만 알수있는거죠» · 03:46 «권장안을 따르겠습니다» ·
//   03:47 «받은 요청서를 승인이나 거부후에 어디에 저장되는지요?» · 03:49 «그것이 약속근거라 보관이 되어야 합니다 … 여러번 신청한다는것은 사용의지가 있다고 볼수도» ·
//   03:51 «제가 나중에 막아도 요청서를 보여주고 약속위반이라 막았다는 증거 입니다.»
//   저장 모양
//     use_req/{kind}/{id}       — 지금 칸(종전대로 하나). 5.44 에 tok(FCM 토큰) · lk(기록 줄 열쇠)가 붙는다.
//                                  승인 때 tok 이 있으면 칸을 지우지 않고 st:'ok' 로 남긴다 → 수집기가 알림 1통 뒤 칸을 지운다.
//                                  거부 칸(st:'no')은 수집기가 알림 뒤 pushAt 을 적는다(두 번 보내지 않게).
//                                  약속 위반으로 다시 막으면 st:'cut'·why:'promise'·ref(그 요청서) 칸을 남겨 막힌 화면이 까닭을 보인다.
//     use_req_log/{kind}/{id}/{열쇠} — 보관 기록(쌓기만). 요청 줄 {t:'req', at, promise, memo, dev, ver, role?, res?, doneAt?, doneBy?}
//                                  · 막은 줄 {t:'cut', at, by, why:'promise'|'plain', ref:<요청 줄 열쇠>}

/** 결과(수집기가 알림을 보낼 결과) — 'ok'(승인) · 'no'(거부) · ''(아직·요청 아님). useReqState 는 종전 뜻 그대로(ok·cut 은 'none' — 막힌 화면은 새 요청서) */
export function useReqResult(rec) {
  if (!rec || typeof rec !== 'object' || rec.promise !== true) return '';
  return rec.st === 'ok' ? 'ok' : rec.st === 'no' ? 'no' : '';
}

/** 승인 칸 — 토큰이 있는 요청만 이 꼴로 남긴다(수집기가 알림 뒤 지운다) */
export function approveUseReq(rec, by, now) {
  return { ...noPushMarks(rec), st: 'ok', doneAt: Number(now) || Date.now(), doneBy: String(by || '').trim() };
}

/** FCM 토큰 꼴 — 글자·숫자·:_- 만, 20~4096자 */
export function isPushTok(t) {
  return typeof t === 'string' && t.length >= 20 && t.length <= 4096 && /^[A-Za-z0-9:_\-]+$/.test(t);
}

/** 알림 허락 묻기 — [사용 요청하기] 누름 안에서 **기다리지 않고 먼저** 부른다(폰이 누름 안에서만 허락 창을 띄운다). 이미 정해졌으면 묻지 않는다. N = window.Notification */
export function askNotifyPerm(N) {
  if (!N || typeof N.requestPermission !== 'function') return Promise.resolve('unsupported');
  if (N.permission === 'granted' || N.permission === 'denied') return Promise.resolve(N.permission);
  return new Promise((res) => {
    try {
      const p = N.requestPermission((v) => res(v));   // 옛 사파리는 콜백 꼴
      if (p && typeof p.then === 'function') p.then(res, () => res('default'));
    } catch (e) { res('error:' + String((e && e.message) || e)); }
  });
}

function withLimit(p, ms, tag) {
  let t;
  return Promise.race([Promise.resolve(p), new Promise((_, rej) => { t = setTimeout(() => rej(new Error(tag)), ms); })]).finally(() => clearTimeout(t));
}

/**
 * 알림 허락 → 이 폰의 토큰. 실패해도 요청은 막지 않는다(부른 쪽이 tok '' 로 요청을 보낸다).
 *   permP = askNotifyPerm 의 약속 · getTok = 토큰을 받는 함수(검수앱 push.js · 콘앱 cone-push.js)
 * @returns {Promise<{tok:string, why:'ok'|'denied'|'unsupported'|'timeout'|'nogrant'|'fail', err?:string}>}
 */
export async function useReqPushToken({ permP, getTok, permMs = 30000, tokMs = 10000 } = {}) {
  let perm = '';
  try { perm = await withLimit(permP, permMs, 'timeout'); } catch (e) { return { tok: '', why: 'timeout' }; }
  if (perm === 'unsupported') return { tok: '', why: 'unsupported' };
  if (perm === 'denied') return { tok: '', why: 'denied' };
  if (perm !== 'granted') return { tok: '', why: 'nogrant', err: String(perm || '') };
  if (typeof getTok !== 'function') return { tok: '', why: 'unsupported' };
  try {
    const tok = await withLimit(getTok(), tokMs, '토큰 받기 시간 초과');
    if (tok === 'unsupported') return { tok: '', why: 'unsupported' };
    return isPushTok(tok) ? { tok, why: 'ok' } : { tok: '', why: 'fail', err: '토큰 꼴이 아닙니다' };
  } catch (e) { return { tok: '', why: 'fail', err: String((e && e.message) || e) }; }
}

/** 5.70-03 잠근 판 — 요청서를 먼저 보낸 뒤 주소를 붙이므로 허락 창의 답을 오래 기다려도 요청이 늦지 않는다 */
export const REQ_PERM_MS = 10 * 60e3;
/** 5.70-03 주소가 나오면 put 으로 보낸 요청서에 붙인다. tokP = useReqPushToken 의 약속 · 돌려줌 { tok, why, err } — tok 은 칸에 붙은 때만 */
export async function useReqAttachTok(tokP, put) {
  const pt = await tokP;
  if (pt.why !== 'ok') return pt;
  try {
    const r = await put(pt.tok);
    return r && r.ok ? pt : { tok: '', why: 'fail', err: String((r && r.reason) || '') };
  } catch (e) { return { tok: '', why: 'fail', err: String((e && e.message) || e) }; }
}

/** 보낸 뒤 화면의 알림 한 줄 — 칸에 토큰이 있으면 «알려 드립니다», 없으면 «받을 수 없습니다»(+ 방금 보낸 때만 까닭 한 줄) */
export function useReqNotifyNote(rec, why) {
  const on = !!(rec && isPushTok(rec.tok));
  return { on, text: on ? USE_REQ_TEXT.notifyOn : USE_REQ_TEXT.notifyOff, why: on ? '' : (USE_REQ_NOTIFY_WHY[why] || '') };
}

/** 보관 기록 자리 — use_req_log/{kind}/{id}. 꼴이 아니면 '' */
export function useReqLogPath(kind, id) {
  const v = useReqId(kind, id);
  return v ? `${USE_REQ_LOG_NODE}/${kind}/${v}` : '';
}

/** 요청서 → 보관 기록 요청 줄(누가는 열쇠 · 보낸 때 · 약속 · 남긴 말 · 기기 코드 · 앱 판) */
export function useReqLogLine(rec) {
  const r = rec || {};
  const line = { t: 'req', at: Number(r.at) || 0, promise: r.promise === true, memo: String(r.memo || '') };
  const dev = r.kind === 'cone' ? r.id : r.dev;
  if (dev) line.dev = String(dev).slice(0, 24);
  if (r.ver) line.ver = String(r.ver).slice(0, 30);
  if (r.role) line.role = String(r.role).slice(0, 20);
  return line;
}

/** 처리 표시 — res 'ok'(승인) · 'no'(거부) · 'direct'(급할 때 직접 열기) */
export function useReqDone(res, by, now) {
  return { res, doneAt: Number(now) || Date.now(), doneBy: String(by || '').trim() };
}

/** 막은 줄 — why 'promise'(약속 위반) · 'plain'(그냥) · ref = 근거 요청 줄 열쇠 */
export function buildUseReqCut(by, why, ref, now) {
  const line = { t: 'cut', at: Number(now) || Date.now(), by: String(by || '').trim(), why: why === 'promise' ? 'promise' : 'plain' };
  if (ref && isRtdbKey(ref)) line.ref = String(ref);
  return line;
}

function logLines(logTree, kind, id) {
  const part = logTree && typeof logTree === 'object' && logTree[kind] && typeof logTree[kind] === 'object' ? logTree[kind] : {};
  const out = [];
  for (const [k, sub] of Object.entries(part)) {
    if (useReqId(kind, k) !== id || !sub || typeof sub !== 'object') continue;
    for (const [lk, ln] of Object.entries(sub)) if (ln && typeof ln === 'object') out.push({ key: lk, ...ln });
  }
  return out;
}

/** 대기 줄의 «N번째 요청 · 거부 M번» — 그 사람·기기의 보관 기록으로 센다. 지금 요청(curLk)이 기록에 없으면(옛 칸·기록 실패) 하나 더 센다 */
//   02b-C — 실제로 관리자에게 닿아 처리된 줄(승인·거부·직접 열기·막기로 정리)만 센다. 처리 결과가 없는 줄은 지금 대기 중인 이 요청이거나
//   칸에 닿지 못한 고아 줄(보낸 뒤 칸 저장 실패·시간 초과 · 'void' 로 닫힌 줄)이라 세지 않고, 지금 요청 하나를 더한다(curLk 는 뜻을 바꾸지 않으려 받기만 한다).
export const USE_REQ_REACHED = ['ok', 'no', 'direct', 'drop'];
export function useReqCountsOf(logTree, kind, id, curLk) {   // eslint-disable-line no-unused-vars
  const v = useReqId(kind, id);
  const reached = v ? logLines(logTree, kind, v).filter((l) => l.t === 'req' && USE_REQ_REACHED.includes(l.res)) : [];
  return { nth: reached.length + 1, no: reached.filter((l) => l.res === 'no').length };
}
export function useReqCountText(c) {
  const o = c || {};
  if (!(o.nth > 1) && !(o.no > 0)) return '';   // 첫 요청이면 생략
  return [`${o.nth}번째 요청`, o.no > 0 ? `거부 ${o.no}번` : ''].filter(Boolean).join(' · ');
}

/** 그 사람·기기의 마지막 승인된 요청 줄(처리한 때 늦은 것) — 없으면 null */
export function lastOkUseReq(logTree, kind, id) {
  const v = useReqId(kind, id);
  if (!v) return null;
  const oks = logLines(logTree, kind, v).filter((l) => l.t === 'req' && (l.res === 'ok' || l.res === 'direct'));   // 02b-2: 대기 중이던 요청서를 «직접 열기»로 연 것도 약속한 요청서다
  oks.sort((a, b) => (Number(b.doneAt) || 0) - (Number(a.doneAt) || 0) || (Number(b.at) || 0) - (Number(a.at) || 0));
  return oks[0] || null;
}

/** 한국 날짜 «12월 6일» */
export function fmtUseReqMD(at) {
  const t = Number(at) || 0;
  if (!t) return '';
  const d = new Date(t + 9 * 3600000);
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`;
}

/** 약속 위반으로 막을 때 지금 칸에 남기는 꼴 — 막힌 화면이 자기 칸 하나만 읽고 까닭을 보인다(promise 표시가 없어 요청으로 세지 않는다) */
export function useReqCutRow(kind, id, okLine, by, now) {
  const l = okLine || {};
  return { kind, id, st: 'cut', why: 'promise', cutAt: Number(now) || Date.now(), cutBy: String(by || '').trim(),
    ref: { at: Number(l.at) || 0, promise: l.promise === true, memo: String(l.memo || ''), okAt: Number(l.doneAt) || 0 } };
}

function cleanCut(c) {
  if (!c || typeof c !== 'object' || !c.ref || typeof c.ref !== 'object') return null;
  return { cutAt: Number(c.cutAt) || 0, cutBy: String(c.cutBy || '').slice(0, 20),
    ref: { at: Number(c.ref.at) || 0, promise: c.ref.promise === true, memo: String(c.ref.memo || '').slice(0, USE_REQ_MEMO_MAX), okAt: Number(c.ref.okAt) || 0 } };
}
/** 02b-3 — 지금 칸에서 약속 위반 근거를 꺼낸다(다시 막힌 칸이면 그 근거 · 새 요청서·거부 칸이면 실어 둔 근거). 없으면 null. 새 요청서를 쓸 때 이것을 싣는다 */
export function useReqCarryCut(rec) {
  if (!rec || typeof rec !== 'object') return null;
  if (rec.st === 'cut' && rec.why === 'promise') return cleanCut(rec);
  return cleanCut(rec.cut);
}
/** 막힌 화면 위쪽 안내 — 약속 위반으로 다시 막힌 사람일 때(새 요청서를 보내 대기 중이거나 거부된 뒤에도). 그 밖은 null(지금 화면 그대로) */
export function useReqCutNotice(rec) {
  const c = useReqCarryCut(rec);
  if (!c) return null;
  const at = Number(c.ref.at) || 0;
  return {
    text: `${at ? fmtUseReqMD(at) + '에 ' : ''}보내신 사용 요청서에서 꾸준히 사용하기로 약속하셨으나, 사용이 이어지지 않아 다시 막혔습니다.`,
    at: fmtUseReqAt(at), promise: c.ref.promise === true ? USE_REQ_TEXT.promised : '', memo: String(c.ref.memo || ''), cutAt: c.cutAt,
  };
}
/** 02b-3 — 관리 화면 대기 줄의 «약속 위반으로 막혔던 사람» 한 줄 — 칸에 실린 근거가 먼저, 없으면 보관 기록의 마지막 약속 위반 줄. 없으면 '' */
export function useReqWasCutText(logTree, kind, id, rec) {
  const c = useReqCarryCut(rec);
  let at = c ? c.cutAt : 0;
  if (!c) {
    const v = useReqId(kind, id);
    const cuts = v ? logLines(logTree, kind, v).filter((l) => l.t === 'cut' && l.why === 'promise') : [];
    if (!cuts.length) return '';
    at = Math.max(...cuts.map((l) => Number(l.at) || 0));
  }
  return `약속 위반으로 막혔던 사람${at ? ` · ${fmtUseReqMD(at)} 다시 막힘` : ''}`;
}

const RES_WORD = { ok: '승인', no: '거부', direct: '직접 열기', drop: '막기로 정리' };
const CUT_WORD = { promise: '약속 위반으로 다시 막힘', plain: '그냥 다시 막힘' };

/**
 * «처리한 요청» 판 — 한쪽(kind)의 보관 기록을 처리된 요청 줄(최근 순)과 사람·기기별 요약으로.
 *   줄마다 결과 사슬(승인 → 약속 위반으로 다시 막힘). 막은 줄은 근거 요청 줄에 붙는다. opt.skip = 뺄 이름(소유자·숨김 계정)
 * @returns {{rows:Array, people:Array, done:number}}
 */
export function useReqHistory(logTree, kind, opt) {
  const o = opt || {};
  const skip = new Set((o.skip || []).map((s) => String(s).trim()));
  const part = logTree && typeof logTree === 'object' && logTree[kind] && typeof logTree[kind] === 'object' ? logTree[kind] : {};
  const ids = [...new Set(Object.keys(part).map((k) => useReqId(kind, k)).filter(Boolean))].filter((id) => !(kind === 'tally' && skip.has(id)));
  const rows = [], people = [];
  for (const id of ids) {
    const lines = logLines(logTree, kind, id);
    //  02b-C — 처리된 줄과 지금 대기 중인 줄만 요청으로 센다(고아 줄·'void' 는 뺀다). opt.curLks = 지금 대기 칸의 기록 열쇠들
    const curLks = o.curLks instanceof Set ? o.curLks : new Set(o.curLks || []);
    const reqs = lines.filter((l) => l.t === 'req' && (USE_REQ_REACHED.includes(l.res) || (!l.res && curLks.has(l.key))));
    const cuts = lines.filter((l) => l.t === 'cut');
    if (!reqs.length && !cuts.length) continue;
    const title = kind === 'cone' ? `콘앱 기기 ${fmtConeDev(id)}` : id;
    people.push({ id, title, req: reqs.length, ok: reqs.filter((l) => l.res === 'ok').length, no: reqs.filter((l) => l.res === 'no').length, cut: cuts.length,
      last: Math.max(0, ...lines.map((l) => Number(l.doneAt) || Number(l.at) || 0)) });
    for (const r of reqs) {
      if (!r.res) continue;   // 아직 대기 — 위 «사용 요청» 줄에 있다
      const myCuts = cuts.filter((c) => c.ref === r.key).sort((a, b) => (Number(a.at) || 0) - (Number(b.at) || 0));
      const chain = [`${RES_WORD[r.res] || r.res} ${fmtUseReqAt(r.doneAt)}`].concat(myCuts.map((c) => `${CUT_WORD[c.why] || CUT_WORD.plain} ${fmtUseReqAt(c.at)}`));
      rows.push({ key: `${kind}/${id}/${r.key}`, kind, id, title, at: Number(r.at) || 0, sent: fmtUseReqAt(r.at), memo: String(r.memo || ''), promise: r.promise === true,
        res: r.res, doneBy: String(r.doneBy || ''), chain: chain.join(' → '), cuts: myCuts.length, last: Math.max(Number(r.doneAt) || 0, ...myCuts.map((c) => Number(c.at) || 0)) });
    }
  }
  rows.sort((a, b) => b.last - a.last || b.at - a.at);
  people.sort((a, b) => b.req - a.req || b.last - a.last);
  return { rows, people, done: rows.length };
}
