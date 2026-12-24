// PORT-MIS 레코드 매칭의 본체 — 신원(_id: code·callsign·imo·name)을 밖에서 받는다. 베이사전을 안 읽어 콘앱 번들(mir-core)에도 실린다.
//   3.60-18 / ConeOne 2.55-01 (진단 M28 · 다수결 V2): 종전 portMisMatch.matchPortMis 의 규칙을 글자 그대로 옮겼다(판정 한 벌 — 검수앱은 portMisMatch 가
//   베이매트릭스 신원(shipIdentityOf)을 얹어 이 함수를 부르고, 콘앱은 항차 info 의 신원만으로 부른다).
import { parsePortMisDateTime } from './utils.js';
import { WINDOW_H } from './badgeRule.js';

//  5.69: 신고 자료를 안 받았을 때의 빈 값 한 벌. 화면 인자의 기본값을 «= {}» 로 쓰면 그릴 때마다 새 객체라 useMemo 조건에 들면 매번 다시 돈다 — 기본값은 이것을 쓴다.
export const NO_PORTMIS = Object.freeze({});

//  항차 info 만으로 만드는 신원 — 베이사전이 없는 자리(콘앱)용. 검수앱은 shipIdentityOf(베이사전 포함)를 쓴다.
export function shipIdentityLite(info) {
  const code = String(info?.vsl || '').toUpperCase().trim();
  const cs = String(info?.callsign || '').toUpperCase().trim();
  const imo = String(info?.imo || '').replace(/[\s\u3000]/g, '');
  const name = String(info?.vslFull || '').replace(/[\u3000]/g, ' ').trim();
  return { code, callsign: cs, imo, name };
}

//  ★ 5.69 — **이 신고가 이 항차 것인가. 판정은 이 함수 한 벌이다.** port_mis_data 는 배마다 한 건이라 지난 기항·다음 기항 신고가 그대로 들어 있다.
//    2026-12-24 실측 — RZOR R143E(12-28 작업)에 R142E 신고(12-23 18:00 · 14번선석 · 26HTFR142EI)가 붙어 선석·MRN·신고도착이 지난 것으로 보였다.
//    잣대는 «지금» 이 아니라 그 항차의 작업 예정(planDate 시작 ~ 끝)이다. 신고 출항(없으면 입항)이 작업 시작 12시간 전보다 앞이면 지난 기항,
//    신고 입항(없으면 출항)이 작업 끝(없으면 시작) 24시간 뒤보다 늦으면 다음 기항. 작업이 끝났는지(terminalStatus)는 묻지 않는다 — 믿을 수 없는 칸이다.
//    작업 예정을 못 읽으면 종전 잣대(지금 기준 12시간), 신고 시각이 둘 다 없으면 종전대로 통과.
const HOUR = 3600000;
export const PORTMIS_NEXT_H = 24;   // 작업 끝에서 이만큼 뒤까지의 입항 신고는 이번 기항으로 본다
const _planOf = (info) => {
  const s = String((info && info.planDate) || '').split('~');
  return { start: parsePortMisDateTime(s[0]), end: parsePortMisDateTime(s[1]) };
};
function _judge(p, info) {   // { why: 'ok' | 'past' | 'next', gap: 작업 예정에서 벗어난 시간(ms) }
  const eta = parsePortMisDateTime(p && p.eta), etd = parsePortMisDateTime(p && p.etd);
  const out = etd ?? eta, inn = eta ?? etd;
  if (out == null) return { why: 'ok', gap: 0 };
  const { start, end } = _planOf(info);
  if (start == null) { const gap = Date.now() - out; return gap > WINDOW_H * HOUR ? { why: 'past', gap } : { why: 'ok', gap: 0 }; }
  if (out < start - WINDOW_H * HOUR) return { why: 'past', gap: start - out };
  if (inn > (end ?? start) + PORTMIS_NEXT_H * HOUR) return { why: 'next', gap: inn - (end ?? start) };
  return { why: 'ok', gap: 0 };
}
/** 신고 한 건이 이 항차 것인가 — 'ok' | 'past'(지난 기항) | 'next'(다음 기항). */
export function portMisFitOf(p, info) { return _judge(p, info).why; }

//  까닭 글 한 벌 — 이 항차 신고가 없을 때 화면과 미르가 하는 말. 끝난 배처럼 신고가 이미 다음 기항 것으로 덮였으면 «아직 없다 · 올라오면 붙는다» 가 거짓이라 가른다.
const _mdhm = (x) => { const m = String(x || '').match(/\d{4}-(\d{1,2})-(\d{1,2})\s+(\d{1,2}):(\d{2})/); return m ? `${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')} ${m[3].padStart(2, '0')}:${m[4]}` : '미정'; };
const _isNext = (look) => !!(look && !look.rec && look.why === 'next');
/** «PORT-MIS에 이 항차 신고가 아직 없습니다 (있는 것은 지난 기항 신고 12-20 10:00 ~ 12-21 05:00)» · «PORT-MIS가 다음 기항 신고로 바뀌었습니다 (12-28 17:00 ~ 12-31 12:00)».
 *  no — 그 어긋난 신고의 번호도 보일 때(X-RAY 탭: 일정이 밀린 자기 신고일 수 있어 사람이 보고 넣는다) · short — 미르 답 꼬리(괄호 안)에 쓰는 짧은 말. */
export function portMisMissText(look, { short = false, no = null } = {}) {
  const next = _isNext(look), p = look && !look.rec && look.near;
  if (short) return next ? 'PORT-MIS는 다음 기항 신고로 바뀌었습니다' : 'PORT-MIS 신고는 아직';
  const gap = p ? ` (${next ? '' : '있는 것은 지난 기항 신고 '}${_mdhm(p.eta)} ~ ${_mdhm(p.etd)}${no == null ? '' : ` · 번호 ${no || '없음'}`})` : '';
  return (next ? 'PORT-MIS가 다음 기항 신고로 바뀌었습니다' : 'PORT-MIS에 이 항차 신고가 아직 없습니다') + gap;
}
/** 그 뒤에 어떻게 되는지 한마디. */
export function portMisMissHow(look) {
  return _isNext(look) ? '이 항차 신고는 저절로 붙지 않습니다.' : '이번 신고가 올라오면 저절로 붙습니다.';
}
/** 신고 번호(MRN «26HTFR142EI»)의 3~6째 글자 = 신고한 선사 부호. 선사는 기항이 달라도 같으니 다른 기항 신고의 번호에서도 읽는다. 없으면 ''. */
export function portMisCarrierOf(p) {
  for (const n of [p && p.mrnIn, p && p.mrnOut, p && p.mrn]) { const m = String(n || '').trim().toUpperCase().match(/^\d{2}([A-Z]{4})/); if (m) return m[1]; }
  return '';
}

/** 이 항차 신고 찾기 — 맞는 것이 없으면 null(지난 것이라도 돌려주는 길은 없다). */
export function matchPortMisById(portMisData, info, _id) { return lookPortMisById(portMisData, info, _id).rec; }

/** 찾기와 까닭 — { rec: 이 항차 신고 | null, why: 'ok' | 'none'(이 배 신고가 아예 없음) | 'past' | 'next'(있는데 다른 기항 것), near: 그 어긋난 신고 | null, pasts: 뺀 신고 가운데 지난 기항 것 전부 } */
export function lookPortMisById(portMisData, info, _id) {
  const pasts = new Set();
  let near = null;   // 이 배 것인데 다른 기항이라 뺀 신고 가운데 작업 예정에 가장 가까운 것
  const fits = (p) => { const j = _judge(p, info); if (j.why !== 'ok') { if (j.why === 'past') pasts.add(p); if (!near || j.gap < near.gap) near = { p, ...j }; } return j.why === 'ok'; };
  const rec = _find(portMisData, info, _id, fits);
  return { rec, why: rec ? 'ok' : near ? near.why : 'none', near: !rec && near ? near.p : null, pasts: [...pasts] };
}

//  ★ 5.69 — **항차에 적힌 선석(info.berth)을 화면에 보이거나 말해도 되는가. 판정은 이 함수 한 벌이다.**
//    그 칸은 터미널 배정이 아니라 항차 화면이 PORT-MIS 선석을 저장해 둔 값이라, 5.69 앞 판이 붙인 지난 기항 선석이 남아 있다(2026-12-24 TMPZ 2044E «15번선석» = 2043E 신고).
//    이 항차 신고가 없고 **지난 기항** 신고의 선석과 같으면 지난 것이다 → 빈 글(화면은 «선석 모름» 꼴). 맞는 신고가 있거나, 지난 기항 신고가 없거나, 선석이 다르면 적힌 그대로.
//    다음 기항 신고와 같은 것은 그대로 보인다 — 배는 늘 같은 선석에 붙어, 작업을 마친 배의 맞는 선석이 다음 신고가 오르는 순간 지워진다(총괄 판정 2026-12-24 · 끝난 항차 33척 중 17척).
//    저장된 값은 건드리지 않는다. 터미널 배정(berthNo · termStat.berth)도 이 판정과 상관없다.
export function shownBerthOf(info, look) {
  const b = String((info && info.berth) || '').trim();
  if (!b || !look || look.rec) return b;
  const k = (x) => String(x || '').replace(/\s/g, '');
  return (look.pasts || []).some((p) => k(p && p.berth) === k(b)) ? '' : b;
}
/** 선석을 보이는 화면·답에 넘길 항차 정보 — 지난 기항 선석이면 berth 만 비운 사본, 아니면 받은 것 그대로. look: 찾기 결과를 주는 함수(콘앱은 신원 lite, 검수앱은 portMisMatch.shownInfo). */
export function infoWithShownBerth(info, look) {
  if (!info || !info.berth) return info;
  return shownBerthOf(info, look(info)) ? info : { ...info, berth: '' };
}
/** 베이사전 없는 자리(콘앱)용. */
export function shownInfoLite(portMisData, info) {
  return infoWithShownBerth(info, (i) => lookPortMisById(portMisData, i, shipIdentityLite(i)));
}

//  찾는 길 다섯(0~4) — 길마다 «그 배인가» 만 보고, «이 항차 것인가» 는 모두 fits 하나로 거른다. 한 길에서 떨어지면 다음 길을 본다.
function _find(portMisData, info, _id, fits) {
  const entries = Object.values(portMisData || {}).filter(p => p && (p.eta || p.etd));
  if (!entries.length) return null;
  //  ⚠ 사전 이름에 탭·전각공백이 섞여 오는 실물이 있다(MCSC = «\tSEASPAN CALICANTO») — 같이 걷는다.
  const norm = (x) => String(x || '').toUpperCase().replace(/[\s\u3000\-_.]/g, '');
  const myName = norm(_id.name || info?.vslFull || info?.vsl);
  //  ⛔ 2.78: **앞 5자 슬라이스 금지.** SAWASDEE 시리즈 10척이 «SAWAS» 로 뭉개져 서로 걸린다
  //    (2.5-02 가 그 병을 고쳤는데 이 가드에는 남아 있었다). 통째 포함만 본다.
  const nameOk = (p) => {
    const pn = norm(p.vesselName);
    if (!myName || myName.length < 5 || !pn || pn.length < 5) return true; // 검증 불가 → 통과
    return myName.includes(pn) || pn.includes(myName);
  };
  //  후보 가운데 이 항차 것만 남기고, 둘 이상이면 가장 늦게 저장된 신고.
  const latest = (arr) => arr.filter(fits).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0] || null;
  const _noPlan = _planOf(info).start == null;

  // 1) 콜사인 (정확 + prefix 양방향) + 선박명 가드
  //  ★ 2.78: 콜사인은 **항차에 없으면 베이매트릭스에서** 가져온다(실측 16개 중 15개가 항차엔 없다).
  const cs = _id.callsign;
  //  0) 콜사인이 곧 RTDB 키인 레코드(수집기가 그렇게 저장한다) — 값 스캔보다 먼저·정확하다.
  if (cs && portMisData && portMisData[cs] && nameOk(portMisData[cs]) && fits(portMisData[cs])) return portMisData[cs];
  if (cs && cs.length >= 4) {
    const hit = entries.filter(p => {
      const pc = String(p.callsign || '').toUpperCase().trim();
      return pc && (pc === cs || pc.startsWith(cs) || cs.startsWith(pc)) && nameOk(p);
    });
    const m = latest(hit);
    if (m) return m;
  }
  // 2) 선박명 — 2.63-02: 앞 5자 매칭이 자매선(SAWASDEE 시리즈)을 오매칭(SWTD 에 SHANGHAI 6/11 울산)
  //    → 양방향 통째 포함만 + 콜사인 상호 배제(+ 작업 예정을 모를 때만 7일 신선도).
  if (myName && myName.length >= 5) {
    const hit = entries.filter(p => {
      const pn = norm(p.vesselName);
      if (pn.length < 5 || !(myName.includes(pn) || pn.includes(myName))) return false;
      //  ★ 2.78: **이름이 통째로 같으면 콜사인이 달라도 그 배다.**
      //    실측 — STMJ 는 사전 VRKS6 인데 PORT-MIS 는 VRKS5(한 글자), ATPR 은 사전 D5RR5 인데
      //    PORT-MIS 는 9V7919(완전히 다름). 둘 다 선명은 «SITC MOJI»·«ATLANTIC PIONEER» 로
      //    글자 하나 안 틀리고 평택 신고다. 콜사인 배제가 그 둘을 버려 «등록 없음» 이 됐다.
      //    ⚠ 자매선은 이름이 다르다(SAWASDEE THAILAND ≠ SHANGHAI · SEASPAN CALICANTO ≠ LINGUE) —
      //      그래서 «통째로 같을 때만» 푼다. 부분 포함(SUNNY KALMIA ⊃ SUNNY)은 종전대로 배제한다.
      const exact = pn === myName;
      const pc = String(p.callsign || '').toUpperCase().trim();
      if (!exact && cs && pc && cs !== pc && !pc.startsWith(cs) && !cs.startsWith(pc)) return false;
      //  5.69: 7일 신선도는 지난 기항을 빼려던 대용 잣대다 — 작업 예정을 알면 fits 가 바로 재므로 모를 때만 쓴다(수집기는 바뀐 배만 새로 적어, 맞는 신고도 저장한 지 7일이 넘을 수 있다).
      if (_noPlan && p.updatedAt && Date.now() - p.updatedAt > 7 * 86400000) { fits(p); return false; }   // 붙이지는 않되 까닭(지난 기항 것만 있음)에는 남긴다
      return true;
    });
    //  이름이 통째로 같은 것을 먼저 — 부분 포함보다 앞선다.
    const exacts = hit.filter(p => norm(p.vesselName) === myName);
    const m = latest(exacts.length ? exacts : hit);
    if (m) return m;
  }
  //  3) ★ 2.78 IMO — 콜사인이 서로 다르게 적힌 배(ATPR·KSKM 실측)를 이것으로 잡는다.
  if (_id.imo && /^\d{7}$/.test(_id.imo)) {
    const m = latest(entries.filter((p) => String(p.imo || '').trim() === _id.imo && nameOk(p)));
    if (m) return m;
  }
  //  4) ★ 2.78 선박코드가 곧 키인 레코드 — 콜사인 칸이 비어 선명·코드로 저장된 것(firebase:2503).
  if (_id.code && portMisData && portMisData[_id.code] && nameOk(portMisData[_id.code]) && fits(portMisData[_id.code])) return portMisData[_id.code];
  return null;
}
