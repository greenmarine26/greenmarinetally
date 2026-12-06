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
  needPromise: '약속에 표시해야 요청할 수 있습니다.',
  whoTally: '요청하는 사람 (자동)',
  whoCone: '이 폰의 고유 코드 (자동)',
  promised: '꾸준히 사용 약속함',
  none: '들어온 사용 요청이 없습니다.',
};

/** 막힌 화면 머리 두 줄 — 검수앱은 이름을 넣고, 콘앱은 «이 폰» */
export function useReqHead(kind, name) {
  if (kind === 'cone') return { head: '이 폰은 지금 콘앱을 쓸 수 없습니다', sub: '관리자가 이 폰을 열어 주어야 쓸 수 있습니다' };
  return { head: `${String(name || '').trim()} 님은 지금 검수앱을 쓸 수 없습니다`, sub: '관리자가 열어 주어야 쓸 수 있습니다' };
}

/** 요청서에 적는 이름 꼴 — 인원 추가(StaffManagerModal)와 같은 한글·영문·숫자 2~10자. RTDB 키로 못 쓰는 글자를 여기서 막는다 */
export function isUseReqName(s) {
  return /^[가-힣a-zA-Z0-9]{2,10}$/.test(String(s || ''));
}

/** 종류와 대상 값을 정리한다 — 꼴이 아니면 id 가 '' */
export function useReqId(kind, id) {
  if (kind === 'cone') { const d = normConeDevInput(id); return isConeDevId(d) ? d : ''; }
  if (kind === 'tally') { const n = String(id || '').trim(); return isUseReqName(n) ? n : ''; }
  return '';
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
  if (!kind || !id) return { ok: false, reason: kind === 'cone' ? '기기 번호가 올바르지 않습니다.' : '이름이 올바르지 않습니다.' };
  if (o.promise !== true) return { ok: false, reason: USE_REQ_TEXT.needPromise };
  const rec = { kind, id, promise: true, memo: String(o.memo || '').replace(/\s+/g, ' ').trim().slice(0, USE_REQ_MEMO_MAX), at: Number(now) || Date.now(), st: 'wait' };
  if (kind === 'tally' && o.role) rec.role = String(o.role).slice(0, 20);
  if (kind === 'tally' && o.dev) rec.dev = String(o.dev).slice(0, 24);
  if (o.ver) rec.ver = String(o.ver).slice(0, 30);
  return { ok: true, path: `${USE_REQ_NODE}/${kind}/${id}`, rec };
}

/** 거부 — 칸을 지우지 않고 st:'no' 로 남긴다(그 화면이 거부 글을 보이고, 다시 써서 보내면 대기로 덮인다) */
export function rejectUseReq(rec, by, now) {
  return { ...(rec || {}), st: 'no', doneAt: Number(now) || Date.now(), doneBy: String(by || '').trim() };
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
  if (r.kind === 'cone') return { title: `콘앱 기기 ${fmtConeDev(r.id)}`, name: '', tag: '', sub, memo: String(r.memo || '') };
  const role = (typeof roleOf === 'function' ? roleOf(r.id) : '') || r.role || '';
  return { title: String(r.id || ''), name: String(r.id || ''), tag: [role, '검수앱'].filter(Boolean).join(' · '), sub, memo: String(r.memo || '') };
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
 *   opt.skip = 빼는 이름(소유자·숨김 계정) · opt.roleOf = 직책 표기 함수
 *   순서 — 검수앱 요청 먼저, 그 안에서 늦게 온 것이 위.
 */
export function pendingUseReqs(tree, opt) {
  const t = tree && typeof tree === 'object' ? tree : {};
  const o = opt || {};
  const skip = new Set((o.skip || []).map((s) => String(s).trim()));
  const off = o.staffOff ? offNameSet(o.staffOff) : null;
  const out = [];
  for (const kind of ['tally', 'cone']) {
    const part = t[kind] && typeof t[kind] === 'object' ? t[kind] : {};
    const rows = [];
    for (const [key, rec] of Object.entries(part)) {
      if (useReqState(rec) !== 'wait') continue;
      const id = useReqId(kind, key);
      if (!id) continue;
      if (kind === 'tally' && (skip.has(id) || (off && !off.has(id)))) continue;
      const r = { ...rec, kind, id };
      rows.push({ key: `${kind}/${id}`, kind, id, at: Number(rec.at) || 0, rec: r, ...useReqLine(r, o.roleOf) });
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
 *   opt.hidden = 숨김 계정(두 묶음 모두에서 뺀다) · opt.deleted = 퇴사 표시({이름:…} — 사용자 묶음에서 뺀다)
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
  const blocked = list.filter((n) => off.has(n)).map((n) => ({ name: n, owner: false, inList: true }));
  const known = new Set(list);
  for (const n of [...off].sort((a, b) => a.localeCompare(b, 'ko'))) if (!known.has(n) && !hidden.has(n)) blocked.push({ name: n, owner: false, inList: false });
  return { open, blocked };
}
