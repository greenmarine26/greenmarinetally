// 평택항(포승) 주변 맛집 시드·시간대·돌림판 로직 — 맛집 페이지와 음성 추천이 공용으로 쓴다.
// 시드는 2026-07 웹 조사 기반(실존 확인분만). 전화·영업시간은 현장 확인 후 수정 가능.
import { FOOD_EDIT_KEYS } from './foodEditKeys.js';   // 5.41: 수정 칸 목록 한 벌

export const FOOD_SEEDS = [
  { id: 'seed01', name: '일품양평해장국 평택포승점', cat: '해장국·국밥', tel: '031-684-4312', area: '만호리(평택항로 7)', tags: ['아침', '점심', '저녁'], note: '06~21시 · 주차 넓음' },
  { id: 'seed02', name: '국수집', cat: '국수·김밥', tel: '031-684-1102', area: '만호리 311-11', tags: ['점심'], note: '잔치국수 양 많음 · 김밥 맛집' },
  { id: 'seed03', name: '홍두깨식당', cat: '칼국수·만두', tel: '031-682-5397', area: '만호리(연암길 92)', tags: ['점심', '저녁'], note: '해물칼국수 · 모듬만두' },
  { id: 'seed04', name: '호성식당', cat: '꽃게탕·해물', tel: '', area: '만호리', tags: ['점심', '저녁'], note: '꽃게탕' },
  { id: 'seed05', name: '메인스트리트', cat: '수제버거', tel: '', area: '만호리', tags: ['점심', '저녁'], note: '수제버거' },
  { id: 'seed06', name: '보리밭 한식&분식', cat: '한식·분식', tel: '', area: '포승', tags: ['점심'], note: '보리비빔밥·나물' },
  { id: 'seed07', name: '본가참순대', cat: '순대국', tel: '', area: '도곡리', tags: ['점심', '저녁'], note: '순대국 ★4.1' },
  { id: 'seed08', name: '송탄최네집부대찌개', cat: '부대찌개', tel: '', area: '도곡리', tags: ['점심', '저녁'], note: '부대찌개 ★4.7' },
  { id: 'seed09', name: '몬테비안코', cat: '이탈리안', tel: '', area: '마린센터 15층', tags: ['점심', '저녁'], note: '360도 회전 전망 · 특별한 날' },
  { id: 'seed10', name: '신화기사식당', cat: '백반·기사식당', tel: '', area: '포승', tags: ['아침', '점심', '저녁'], note: '기사식당 백반' },
  { id: 'seed11', name: 'CU 포승평택항로점', cat: '편의점', tel: '', area: '만호리', tags: ['야식', '24시'], note: '24시간 · 야식·간편식' },
  { id: 'seed12', name: '세븐일레븐 평택대교낚시점', cat: '편의점', tel: '', area: '만호리', tags: ['야식', '24시'], note: '24시간' },
];

// 시드 2차(V8.61) — 노걸대~다온다 구간 보강(사용자 요청 2026-07-07, 카카오맵 실측: 전화·영업시간·별점 확인).
export const FOOD_SEEDS_W2 = [
  { id: 'seed13', name: '다온다감자탕 포승점', cat: '감자탕', tel: '031-683-0755', area: '만호리(서동대로 782-6)', tags: ['아침', '점심', '저녁'], note: '06~22시 · 카카오 ★5.0' },
  { id: 'seed14', name: '자매홍어우렁쌈밥', cat: '홍어·우렁쌈밥', tel: '031-686-8885', area: '만호리(서동대로 780)', tags: ['점심', '저녁'], note: '홍어자매 · 홍어찜' },
  { id: 'seed15', name: '행랑채', cat: '한식', tel: '031-683-5392', area: '만호리(하만호길 2)', tags: ['점심', '저녁'], note: '09~21시 · 휴게 15:20~16:20' },
  { id: 'seed16', name: '노걸대감자탕&짜글이 포승점', cat: '감자탕·짜글이', tel: '031-684-3330', area: '도곡리(여술2길 43)', tags: ['아침', '점심', '저녁', '야식', '24시'], note: '24시간 영업' },
  { id: 'seed17', name: '양자강 포승점', cat: '중국요리', tel: '031-684-3090', area: '만호리(연암길 29)', tags: ['점심', '저녁'], note: '월~금 09~20시 · 카카오 ★4.2' },
  { id: 'seed18', name: '전망대', cat: '회·해물', tel: '031-681-8333', area: '만호리(서동대로 794)', tags: ['점심', '저녁'], note: '10:30~20시 · 카카오 ★4.6' },
  { id: 'seed19', name: '다룡짬뽕 포승직영점', cat: '중식·짬뽕', tel: '031-686-9963', area: '만호리(서동대로 804)', tags: ['점심'], note: '월~토 10:30~14:30 (점심만)' },
  { id: 'seed20', name: '북경', cat: '중국요리', tel: '031-681-8688', area: '만호리(하만호길 6)', tags: ['점심', '저녁'], note: '카카오 ★5.0' },
  { id: 'seed21', name: '장모님', cat: '닭요리', tel: '031-681-4796', area: '만호리(서동대로 804)', tags: ['점심', '저녁'], note: '월~토 09~22시 · 카카오 ★4.8' },
];

// 시드 3차(V8.62) — 부근 편의점 전체(사용자 요청 2026-07-07, 카카오맵 실측). 편의점은 야식·24시 전용 후보.
export const FOOD_SEEDS_W3 = [
  { id: 'seed22', name: 'GS25 포승친오애점', cat: '편의점', tel: '080-999-5425', area: '만호리(서동대로 782-9)', tags: ['야식', '24시'], note: '카카오 ★5.0' },
  { id: 'seed23', name: 'GS25 평택라마다점', cat: '편의점', tel: '080-999-5425', area: '만호리(평택항로184번길 3-24)', tags: ['야식', '24시'], note: '00~24시' },
  { id: 'seed24', name: 'GS25 뉴평택스마트점', cat: '편의점', tel: '', area: '만호리(평택항로184번길 7)', tags: ['야식', '24시'], note: '스마트뷰오1차상가' },
  { id: 'seed25', name: 'GS25 한온시스템점', cat: '편의점', tel: '', area: '만호리(하만호길 32-1)', tags: ['야식', '24시'], note: '' },
  { id: 'seed26', name: 'CU 평택포승만호점', cat: '편의점', tel: '031-681-2450', area: '만호리(평택항로 174)', tags: ['야식', '24시'], note: '' },
  { id: 'seed27', name: 'CU 메트로하임점', cat: '편의점', tel: '', area: '만호리 668', tags: ['야식', '24시'], note: '' },
  { id: 'seed28', name: 'CU 포승2공단점', cat: '편의점', tel: '', area: '만호리(포승산단로13번길 9)', tags: ['야식', '24시'], note: '' },
];

// 지금 시각의 식사 슬롯. 05~10:30 아침 / ~15시 점심 / ~20:30 저녁 / 그 외 야식.
export function mealSlotNow(d = new Date()) {
  const m = d.getHours() * 60 + d.getMinutes();
  if (m >= 300 && m < 630) return 'breakfast';
  if (m >= 630 && m < 900) return 'lunch';
  if (m >= 900 && m < 1230) return 'dinner';
  return 'night';
}

export const SLOT_LABEL = { breakfast: '아침', lunch: '점심', dinner: '저녁', night: '야식', any: '식사' };

// 슬롯별 후보 — 야식=야식·24시 태그만, 아침=아침·24시, 점심/저녁=편의점 제외. 비면 전체 폴백.
export function filterBySlot(spots, slot) {
  const arr = (spots || []).filter(Boolean);
  let out;
  if (slot === 'night') out = arr.filter(s => (s.tags || []).some(t => t === '야식' || t === '24시'));
  else if (slot === 'breakfast') out = arr.filter(s => (s.tags || []).some(t => t === '아침' || t === '24시'));
  else if (slot === 'lunch' || slot === 'dinner') out = arr.filter(s => s.cat !== '편의점');
  else out = arr.slice();
  return out.length ? out : arr;
}

// 평균 별점 (ratings = {검수사: 1~5}). 없으면 null.
export function avgRating(spot) {
  const r = spot && spot.ratings ? Object.values(spot.ratings).map(Number).filter(x => x >= 1 && x <= 5) : [];
  if (!r.length) return null;
  return Math.round((r.reduce((a, b) => a + b, 0) / r.length) * 10) / 10;
}

// V8.62: 돌림판 정합 수정 — 배치는 모달 열릴 때 1회 고정, 회전은 절대각도로.
//   (기존 spinPick: 스핀마다 재셔플 + 회전각 누적 합산 → 두 번째 스핀부터 바늘·당첨 불일치. 사용자 보고 2026-07-07.)
// 돌림판 후보 뽑기 — 무작위로 섞어 최대 10곳. 모달이 열릴 때 한 번만 호출해 배치를 고정한다.
export function pickWheelList(spots, rnd = Math.random) {
  const list = (spots || []).slice();
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list.slice(0, 10);
}

// 당첨 조각(winIdx)의 중앙이 바늘(12시)에 오는 절대 방향각(0~360).
export function wheelTargetOf(winIdx, n) {
  const seg = 360 / n;
  return (360 - (winIdx * seg + seg / 2)) % 360;
}

// 다음 회전각 — 현재 각도에서 최소 5바퀴 이상 앞으로 돌아 정확히 target 방향에 멈춘다.
export function nextRotation(currentRot, target) {
  return (Math.floor(currentRot / 360) + 5) * 360 + target;
}

// 카카오맵 검색 링크.
export function mapUrlOf(spot) {
  return 'https://map.kakao.com/link/search/' + encodeURIComponent(`${spot.name} 평택 포승`);
}

// ───────────────────────────────────────── 5.40 맛집 수첩 «한눈에 보기» — 판정 한 벌(순수 함수 · «지금»은 인자로 받는다)
//   검수사 2026-12-05 «맛집수첩이 무슨 논문 같습니다 … 한눈에 들어오게» · «한지역 식당이 다보이게 … 소 지역별».
//   화면(FoodPage)·연막검사(smoke_food539)가 이 함수들만 쓴다 — 화면에 같은 판정을 따로 두지 않는다.

const _DOW = '일월화수목금토';
const _NTH = { 첫째: 1, 둘째: 2, 셋째: 3, 넷째: 4, 다섯째: 5 };
const _hhmm = (m) => { const x = m > 1440 ? m - 1440 : m; return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };

// 요일 글(«매일»·«평일»·«주말»·«월~금»·«화~토»·«토»·«토·일»·«일요일») → 요일 번호 배열(일=0). 못 읽으면 null.
function _daysOf(txt) {
  const t = String(txt || '').replace(/요일/g, '').replace(/\s+/g, '');
  if (!t || t === '매일') return [0, 1, 2, 3, 4, 5, 6];
  if (t === '평일') return [1, 2, 3, 4, 5];
  if (t === '주말') return [6, 0];
  let m = t.match(/^([일월화수목금토])~([일월화수목금토])$/);
  if (m) { const a = _DOW.indexOf(m[1]), b = _DOW.indexOf(m[2]); const out = []; for (let d = a; ; d = (d + 1) % 7) { out.push(d); if (d === b) break; } return out; }
  m = t.match(/^[일월화수목금토](?:[·,][일월화수목금토])*$/);
  if (m) return t.split(/[·,]/).map(c => _DOW.indexOf(c));
  return null;
}

// 영업시간 글(hours) 읽기 — 요일별 규칙표로 바꾼다.
//   돌려주는 것 { ok, days[7], nthOff[], unsure }
//     days[요일] = null(그 요일은 모름) | 'off'(휴무) | { open, close, breaks[[a,b]], all24 } (분 단위 · 자정을 넘기면 close 가 1440 보다 크다)
//     nthOff = [{ dow, nths }] «첫째·셋째 주 일요일 휴무» 같은 격주 휴무
//     closeOnly = { m, early } 마감 시각만 아는 글(«새벽 02:00까지») · early 는 자정을 넘긴 새벽 마감
//     unsure = 글에 «확인 필요»·«확인 전»·«미표기»가 있다(읽은 시각이 확정이 아니다)
//   ⚠ 읽지 못한 토막·괄호 글이 하나라도 있으면 ok=false — 틀린 «영업 중»보다 «시간 확인»이 낫다. «명절 휴무»는 달력을 모르므로 판정에 쓰지 않는다.
// 영업 여부를 바꾸지 않는다고 아는 괄호 글 — 조각 전체가 이 꼴일 때만 넘긴다(고정본 hours 괄호 글 전수에서 뽑음). 여기 없는 글은 «시간 확인».
const _HOURS_INFO_RES = [
  /^(?:라스트\s*오더|주문\s*마감|L\.?O\.?)\s*\d{1,2}:\d{2}$/,            // 라스트오더 20:30 · 주문마감 19:00
  /^마감\s*(?:\d{1,2}:\d{2}|\d{1,2}시)$/,                                 // 마감 02시(본문 시각을 다시 적은 글)
  /^(?:[가-힣]{2,6}\s*)?확인\s*\d{4}-\d{2}-\d{2}$/,                       // 검수사 확인 2026-12-05
  /^(?:⚠\s*)?(?:(?:여는|닫는)\s*시각|영업\s*시간|시각)?\s*(?:확인\s*(?:필요|전)|재확인\s*필요|미확인)$/,   // 확인 필요 · 여는 시각 확인 전
  /^이전\s*전\s*지도\s*값$/,
  /^정확한\s*개폐점\s*미표기$/,
  /^(?:아침·)?점심·저녁\s*영업$/,
  /^점심만$/,
  /^매일$/,
];
export function parseFoodHours(text) {
  const src = String(text || '').trim();
  const out = { ok: false, days: [null, null, null, null, null, null, null], nthOff: [], offExcept: [], closeOnly: null, unsure: /확인\s*(필요|전)|미확인|미표기/.test(src) };
  if (!src) return out;
  // 괄호 밖의 « · »에서만 토막을 나눈다(«첫째·셋째»처럼 붙은 가운뎃점·괄호 안 가운뎃점은 나누지 않는다).
  const segs = []; let depth = 0, cur = '';
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    if (ch === '·' && depth === 0 && /\s/.test(src[i - 1] || '') && /\s/.test(src[i + 1] || '')) { segs.push(cur); cur = ''; continue; }
    cur += ch;
  }
  segs.push(cur);
  let ok = true, base = null; const byDay = {}, offs = [];
  const T = '(\\d{1,2}):(\\d{2})';
  const NTH_RE = /^(?:매월\s*)?((?:첫째|둘째|셋째|넷째|다섯째)(?:[·,]\s*(?:첫째|둘째|셋째|넷째|다섯째))*)\s*(?:주\s*)?([일월화수목금토])요일\s*휴무$/;
  const nthOf = (t) => { const m = t.match(NTH_RE); return m ? { dow: _DOW.indexOf(m[2]), nths: m[1].split(/[·,]\s*/).map(x => _NTH[x]) } : null; };
  const offDaysOf = (t) => { const m = t.match(/^(?:매주\s*)?(.+?)\s*(?:은|는)?\s*(?:정기\s*)?휴무$/); return m && !/^매일$/.test(m[1].trim()) ? _daysOf(m[1]) : null; };
  for (const raw of segs) {
    const parens = []; const main = raw.replace(/\(([^()]*)\)/g, (_, p) => { parens.push(p); return ' '; }).replace(/연중\s*무휴/g, ' ').replace(/\s+/g, ' ').trim();
    // 괄호 안 글도 한 조각씩 읽는다 — 읽은 것(휴무·휴게·계절 예외)은 판정에 쓰고, 영업 여부와 상관없다고 아는 글(_HOURS_INFO_RES)은 넘기고,
    //   그 밖의 글은 무엇이든 전체를 모름으로 둔다(돌려보냄 2회 1 — «(일 17:00부터)»·«(일요일은 저녁만)»·«(공사 중 임시 휴업)»·«(월요일 문 닫음)»).
    const breaks = []; let except = null;
    for (const piece of parens.flatMap(p => p.split(/\s+[·—]\s+|,\s*/)).map(x => x.trim()).filter(Boolean)) {
      const rng = piece.match(new RegExp(T + '\\s*~\\s*' + T));
      if (/휴게|브레이크|휴식|쉬는\s*시간/.test(piece)) { if (rng) breaks.push([Number(rng[1]) * 60 + Number(rng[2]), Number(rng[3]) * 60 + Number(rng[4])]); else ok = false; continue; }
      const e = piece.match(/^(\d{1,2})\s*~\s*(\d{1,2})월\s*[일월화수목금토]요일\s*정상\s*영업$/);
      if (e) { except = [Number(e[1]), Number(e[2])]; continue; }
      const nth = nthOf(piece); if (nth) { out.nthOff.push(nth); continue; }
      if (/^명절\s*(당일\s*)?휴무$/.test(piece)) continue;
      const od = /휴무$/.test(piece) ? offDaysOf(piece) : null; if (od) { offs.push({ days: od, except: null }); continue; }
      if (!_HOURS_INFO_RES.some(re => re.test(piece))) ok = false;   // 영업 여부와 상관없다고 아는 글이 아니다 — 읽지 못한 글은 전체를 모름으로(낱말을 보태 막는 식이 아니라 아는 글만 넘긴다)
    }
    if (!main) { if (breaks.length) ok = false; continue; }
    if (/^명절\s*(당일\s*)?휴무$/.test(main)) continue;
    const nthMain = nthOf(main);
    if (nthMain) { out.nthOff.push(nthMain); if (breaks.length) ok = false; continue; }
    if (/휴무$/.test(main)) {
      const ds = offDaysOf(main);
      if (!ds || breaks.length) { ok = false; continue; }
      offs.push({ days: ds, except });   // «토 휴무 (5~9월 토요일 정상영업)» — 그 달에는 쉬지 않는다
      continue;
    }
    // «새벽 02:00까지» — 마감 시각만 안다(여는 시각 모름). 요일 규칙을 만들지 않고 closeOnly 로만 남긴다(돌려보냄 2).
    let m = main.match(new RegExp('^(새벽|밤|오전|오후|익일)?\\s*' + T + '\\s*까지$'));
    if (m && !breaks.length && Number(m[2]) <= 24 && Number(m[3]) <= 59) {
      let c = Number(m[2]) * 60 + Number(m[3]);
      if ((m[1] === '오후' || m[1] === '밤') && c < 720) c += 720;
      out.closeOnly = { m: c, early: m[1] === '새벽' || m[1] === '익일' || c <= 360 };
      continue;
    }
    let rule = null, ds = null;
    m = main.match(/^(.*?)\s*24시간(?:\s*영업)?$/);
    if (m) { ds = _daysOf(m[1]); rule = { open: 0, close: 1440, breaks: [], all24: true }; if (breaks.length) rule = null; }
    else {
      m = main.match(new RegExp('^(.*?)\\s*' + T + '\\s*~\\s*(익일\\s*)?' + T + '$'));
      if (m) {
        ds = _daysOf(m[1]);
        const open = Number(m[2]) * 60 + Number(m[3]); let close = Number(m[5]) * 60 + Number(m[6]);
        if (m[4] || close <= open) close += 1440;
        rule = { open, close, breaks: [] };
        if (Number(m[2]) > 24 || Number(m[5]) > 24 || Number(m[3]) > 59 || Number(m[6]) > 59 || close - open > 1440) rule = null;
        for (let [a, z] of breaks) { if (!rule) break; if (a < open) { a += 1440; z += 1440; } if (z <= a) z += 1440; if (z > close) { rule = null; break; } rule.breaks.push([a, z]); }
      }
    }
    if (!rule || !ds) { ok = false; continue; }
    if (ds.length === 7 && !/[일월화수목금토]\s*~|평일|주말/.test(main)) base = rule;
    else for (const d of ds) byDay[d] = rule;
  }
  if (!ok) { out.closeOnly = null; return out; }   // 읽지 못한 토막이 있다 — 격주 휴무(nthOff)만 남기고 시각은 모름으로 둔다
  for (let d = 0; d < 7; d++) out.days[d] = byDay[d] || base || null;
  for (const o of offs) for (const d of o.days) { if (o.except) out.offExcept.push({ dow: d, m1: o.except[0], m2: o.except[1], rule: byDay[d] || base || null }); out.days[d] = 'off'; }
  out.ok = out.days.some(Boolean);
  return out;
}

// 그 날짜의 규칙 — 격주 휴무·계절 예외를 얹는다. null(모름) | 'off' | 규칙.
function _foodRuleOn(p, date) {
  const dow = date.getDay();
  if (p.nthOff.some(n => n.dow === dow && n.nths.includes(Math.ceil(date.getDate() / 7)))) return 'off';
  if (!p.ok) return null;
  const ex = p.offExcept.find(e => e.dow === dow);
  if (ex) { const mo = date.getMonth() + 1; if (mo >= ex.m1 && mo <= ex.m2) return ex.rule; }
  return p.days[dow];
}

// 영업 상태 한 벌 — 지금 시각과 hours 글로.
//   state  open(영업 중·24시간) | break(쉬는 시간) | closed(지금 닫음) | off(오늘 휴무) | gone(폐업 추정) | unknown(시간 확인)
//   rank   정렬 순위 0 여는 곳 · 1 시간 확인 · 2 닫은 곳
//   unsure 읽은 시각이 확정이 아니다(hours 글에 «확인 필요»·«확인 전») — 화면이 «확인 전» 표를 붙인다
export function foodOpenState(spot, now = new Date()) {
  const s = spot || {};
  if (s.status === 'closed') return { state: 'gone', label: '폐업 추정', rank: 2, unsure: false };
  const UNK = { state: 'unknown', label: '시간 확인', rank: 1, unsure: false };
  const h = String(s.hours || '').trim();
  if (!h) return (s.tags || []).includes('24시') ? { state: 'open', label: '24시간', rank: 0, unsure: false, all24: true } : UNK;
  const p = parseFoodHours(h);
  const unsure = !!p.unsure;
  const min = now.getHours() * 60 + now.getMinutes();
  const day = (off) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + off);
  const openOf = (r, m) => {
    if (r.all24) return { state: 'open', label: '24시간', rank: 0, unsure, all24: true };
    const br = r.breaks.find(b => m >= b[0] && m < b[1]);
    if (br) return { state: 'break', label: `쉬는 시간 · ${_hhmm(br[1])}까지`, rank: 2, unsure };
    const nextBr = r.breaks.filter(b => b[0] > m && b[0] < r.close).sort((a, b) => a[0] - b[0])[0];
    return { state: 'open', label: `영업 중 · ${_hhmm(nextBr ? nextBr[0] : r.close)}까지`, rank: 0, unsure };
  };
  // ① 어제 문을 열어 자정을 넘긴 영업이 아직 안 끝났는가(«16:00~02:00»의 새벽 1시).
  const ry = _foodRuleOn(p, day(-1));
  if (ry && ry !== 'off' && ry.close > 1440 && min + 1440 < ry.close) return openOf(ry, min + 1440);
  // ①-2 마감 시각만 아는 새벽 마감(«새벽 02:00까지») — 자정~마감 사이는 어제 연 영업이다. 그 글이 곧 «지금 연다»는 사실이라 «영업 중 · 02:00까지»(어제가 휴무면 아니다).
  const c = p.closeOnly;
  if (c && c.early && min < c.m && !ry) return { state: 'open', label: `영업 중 · ${_hhmm(c.m)}까지`, rank: 0, unsure };
  // ② 오늘 규칙.
  const rt = _foodRuleOn(p, now);
  if (rt === 'off') return { state: 'off', label: '오늘 휴무', rank: 2, unsure: false };
  if (!rt) {
    // 마감 시각만 아는 곳(«새벽 02:00까지») — 마감은 늘 알약에 보인다. 여는 시각을 모르므로 낮에는 «영업 중»이라 하지 않는다.
    //   낮 마감(«21:00까지»)을 지났으면 «지금 닫음». 그 밖에는 «02:00까지 · 여는 시각 확인»(정렬은 시간 확인 자리).
    if (!c) return UNK;
    if (!c.early && min >= c.m) return { state: 'closed', label: '지금 닫음', rank: 2, unsure };
    return { state: 'unknown', label: `${_hhmm(c.m)}까지 · 여는 시각 확인`, rank: 1, unsure: false };
  }
  if (rt.all24 || (min >= rt.open && min < rt.close)) return openOf(rt, min);
  if (min < rt.open) return { state: 'closed', label: `지금 닫음 · ${_hhmm(rt.open)}에 엶`, rank: 2, unsure };
  // ③ 오늘 영업이 끝났다 — 내일 여는 시각을 알면 붙인다.
  const rn = _foodRuleOn(p, day(1));
  if (rn && rn !== 'off' && !rn.all24) return { state: 'closed', label: `지금 닫음 · 내일 ${_hhmm(rn.open)}에 엶`, rank: 2, unsure };
  return { state: 'closed', label: rn === 'off' ? '지금 닫음 · 내일 휴무' : '지금 닫음', rank: 2, unsure };
}

// 지역 묶음 — 주소(area)의 길 이름·번지로 나눈다. 순서가 곧 화면 순서다.
export const FOOD_AREAS = [
  { key: 'daonda', label: '다온다 상가 부근', hint: '서동대로 780~789' },
  { key: 'jangmo', label: '장모님·순창식당 줄', hint: '서동대로 790~820' },
  { key: 'pctc', label: 'PCTC 앞', hint: '평택항로184번길 · 평택항로 170~185' },
  { key: 'entry', label: '평택항로 입구', hint: '평택항로 1~99' },
  { key: 'yeonam', label: '연암길·하만호길', hint: '' },
  { key: 'sandan', label: '포승산단로·마린센터', hint: '포승산단로 · 평택항만길' },
  { key: 'nogeoldae', label: '노걸대 부근', hint: '여술2길' },
  { key: 'boribat', label: '보리밭·서해국수 부근', hint: '여술1길' },
  { key: 'yeosul', label: '여술3길·4길·여술로', hint: '' },
  { key: 'etc', label: '그 외', hint: '' },
];
export function foodAreaOf(spot) {
  const a = String((spot && spot.area) || '');
  let m = a.match(/서동대로\s*(\d+)/);
  if (m) { const n = Number(m[1]); if (n >= 780 && n <= 789) return 'daonda'; if (n >= 790 && n <= 820) return 'jangmo'; }
  if (/평택항로\s*184번길|메트로하임|PCTC|조이분식|평택옥/.test(a)) return 'pctc';
  m = a.match(/평택항로\s*(\d+)(?!\d|번길)/);
  if (m) { const n = Number(m[1]); if (n >= 170 && n <= 185) return 'pctc'; if (n >= 1 && n <= 99) return 'entry'; }
  if (/연암길|하만호길/.test(a)) return 'yeonam';
  if (/포승산단로|평택항만길|만호리\s*697-13/.test(a)) return 'sandan';
  if (/여술\s*2길/.test(a)) return 'nogeoldae';
  if (/여술\s*1길/.test(a)) return 'boribat';
  if (/여술\s*[34]길|여술로/.test(a)) return 'yeosul';
  return 'etc';
}

// 음식 종류 — 그림 타일. 종류(cat)의 앞 토막부터 보고, 못 가리면 이름으로 본다.
export const FOOD_KINDS = [
  { key: 'soup', label: '국밥·탕', icon: '🍲' },
  { key: 'noodle', label: '면·중식', icon: '🍜' },
  { key: 'rice', label: '백반·뷔페', icon: '🍚' },
  { key: 'meat', label: '고기', icon: '🥩' },
  { key: 'sea', label: '해물', icon: '🦀' },
  { key: 'chicken', label: '치킨·족발', icon: '🍗' },
  { key: 'snack', label: '분식·돈까스', icon: '🍙' },
  { key: 'west', label: '양식', icon: '🍝' },
  { key: 'cvs', label: '편의점', icon: '🏪' },
  { key: 'etc', label: '기타', icon: '🍽' },
];
const _KIND_RULES = [
  ['cvs', /편의점|GS25|CU\s|세븐일레븐/],
  ['chicken', /치킨|족발|보쌈|통닭/],
  ['snack', /분식|돈까스|돈가스|김밥/],
  ['noodle', /중국|중식|짬뽕|짜장|마라|국수|반점|차이나|쌀국수/],
  ['west', /버거|파스타|스테이크|레스토랑|이탈리안|피자|양식/],
  ['meat', /구이|고깃집|고기|냉삼|삼겹|갈비(?!탕)|불고기/],
  ['sea', /홍어|회|해물|꽃게|코다리|생선|조개|횟집/],
  ['soup', /해장국|국밥|감자탕|설렁탕|곰탕|순대국|찌개|짜글이|갈비탕|탕/],
  ['rice', /뷔페|부페|백반|한식|기사식당|닭요리|쌈밥|정식/],
];
const _kindOfText = (t) => { for (const [k, re] of _KIND_RULES) if (re.test(t)) return k; return null; };
export function foodKindOf(spot) {
  const s = spot || {};
  for (const tok of String(s.cat || '').split(/[·,/]/).map(x => x.trim()).filter(Boolean)) { const k = _kindOfText(tok); if (k) return k; }
  return _kindOfText(String(s.name || '')) || 'etc';
}
export const foodKindInfo = (key) => FOOD_KINDS.find(k => k.key === key) || FOOD_KINDS[FOOD_KINDS.length - 1];
// 종류 보기에서 그 식당 주변으로 가는 단추 글 — 묶음 이름이 이미 자리를 말한다(«부근»·«앞»·«줄»·«입구»), 덧붙이지 않는다. «그 외»와 한 곳뿐인 묶음은 단추가 없다(빈 글).
export function foodAreaJumpText(areaKey, count) {
  const a = FOOD_AREAS.find(x => x.key === areaKey);
  if (!a || a.key === 'etc' || !(count > 1)) return '';
  return `${a.label} 식당 ${count}곳 모두 보기`;
}
export const foodAreaInfo = (key) => FOOD_AREAS.find(a => a.key === key) || FOOD_AREAS[FOOD_AREAS.length - 1];

// 메뉴 값 글 — 숫자는 «10,000», 글자 값(«40,000/45,000원»·«12,000원~»)은 그대로.
export function foodPriceText(p) {
  if (typeof p === 'number' && isFinite(p)) return p.toLocaleString('ko-KR');
  return p == null ? '' : String(p);
}

// 메뉴판 한 벌 — 깨진 줄(이름이 글자·숫자가 아닌 것, 빈 것)은 버리고 이름을 글자로 맞춘다. 화면·대표 메뉴가 이것만 쓴다(돌려보냄 4).
export function foodMenuOf(spot) {
  const raw = spot && spot.menu;
  const arr = Array.isArray(raw) ? raw : (raw && typeof raw === 'object' ? Object.values(raw) : []);
  return arr.filter(m => m && typeof m === 'object' && (typeof m.n === 'string' || typeof m.n === 'number') && String(m.n).trim())
    .map(m => ({ n: String(m.n).trim(), p: typeof m.p === 'number' || typeof m.p === 'string' ? m.p : '' }));
}

// 식당 한 곳 자료 다듬기(문지기) — RTDB 에서 온 칸이 글자·배열이 아니어도 화면이 죽지 않게 꼴을 맞춘다. 객체가 아니면 null.
export function foodSpotClean(raw, id) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const str = (v) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');
  const list = (v) => (Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.values(v) : []));
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  return { ...raw, id: id !== undefined ? id : raw.id, name: str(raw.name) || '(이름 없음)', cat: str(raw.cat), tel: str(raw.tel), area: str(raw.area), hours: str(raw.hours), note: str(raw.note),
    addedBy: str(raw.addedBy), tags: list(raw.tags).filter(t => typeof t === 'string'), menu: foodMenuOf(raw), ratings: obj(raw.ratings), comments: obj(raw.comments) };
}

// ───────────────────────────────────────── 5.41 맛집 수첩 «수정» — 입력 꼴 한 벌(추가 창·수정 창이 같이 쓴다 · 영업 판정은 위 foodOpenState 그대로)
//   검수사 2026-12-06 «맛집수첩을 보면 수정 기능이 안보입니다. 시간이나 메뉴추가 가격변경등» · 수정 권한 «검수원 누구나»(삭제는 지금대로 등록자·수석).
export const FOOD_TAGS = ['아침', '점심', '저녁', '야식', '24시', '배달'];
// 수정 창이 고치는 칸(FOOD_EDIT_KEYS)과 저장 문지기(foodPatchClean)는 foodEditKeys.js 한 벌 — firebase.js 도 같은 것을 쓴다(본체 번들에 시드를 끌어들이지 않게 작은 파일로 뗐다).
export { FOOD_EDIT_KEYS, foodPatchClean } from './foodEditKeys.js';
// 영업시간 쓰는 꼴 예시 — 셋 다 parseFoodHours 가 읽는 글이다(연막검사가 확인한다).
export const FOOD_HOURS_EXAMPLES = ['월~금 10:00~20:00 · 토 10:00~15:00 · 일 휴무', '16:00~익일 02:00', '24시간 연중무휴'];

// 값 칸 글 → 저장 값. «12,000»·«12000»·«12,000원»은 숫자, 그 밖의 글(«12,000원~»·«40,000/45,000원»·«시가»)은 글 그대로, 빈 칸은 ''.
export function foodPriceIn(t) {
  if (typeof t === 'number') return isFinite(t) ? t : '';
  const s = String(t == null ? '' : t).trim();
  if (!s) return '';
  const m = s.match(/^(\d{1,3}(?:,\d{3})+|\d+)\s*원?$/);
  return m ? Number(m[1].replace(/,/g, '')) : s;
}

// 식당 자료 → 입력 칸. 추가 창은 인자 없이 부른다(빈 칸). 값은 «12,000»처럼 보이는 글로 채운다.
export function foodFormOf(spot) {
  const s = spot ? foodSpotClean(spot, spot.id) : null;
  if (!s) return { name: '', cat: '', tel: '', area: '', hours: '', note: '', tags: [], menu: [] };
  return { name: s.name, cat: s.cat, tel: s.tel, area: s.area, hours: s.hours, note: s.note, tags: [...s.tags], menu: s.menu.map(m => ({ n: m.n, p: foodPriceText(m.p) })) };
}

// 입력 칸 → 저장 꼴. 글 칸은 앞뒤 빈칸을 뗀다 · 이름 없는 메뉴 줄은 버린다 · 값은 foodPriceIn · 끼니 표시는 FOOD_TAGS 순서(모르는 표시는 뒤에 그대로).
export function foodSpotFromForm(f) {
  const x = f || {};
  const t = (v) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '').trim();
  const tags = [...new Set((Array.isArray(x.tags) ? x.tags : []).filter(g => typeof g === 'string' && g.trim()).map(g => g.trim()))];
  const rank = (g) => { const i = FOOD_TAGS.indexOf(g); return i < 0 ? FOOD_TAGS.length + tags.indexOf(g) : i; };
  return {
    name: t(x.name), cat: t(x.cat), tel: t(x.tel), area: t(x.area), hours: t(x.hours), note: t(x.note),
    tags: [...tags].sort((a, b) => rank(a) - rank(b)),
    menu: (Array.isArray(x.menu) ? x.menu : []).filter(r => r && typeof r === 'object').map(r => ({ n: t(r.n), p: foodPriceIn(r.p) })).filter(r => r.n),
  };
}

// 수정 저장 꼴 — spot(창을 연 때의 자료)과 견주어 바뀐 칸만 + editedBy(검수원 이름)·editedAt(epoch ms).
//   02b: spot 은 저장 순간의 최신 자료가 아니라 창을 연 때의 자료를 넘긴다 — 그 사이 남이 바꾼 칸을 옛 값으로 되돌리지 않게.
//   이름이 비면 { error } · 바뀐 칸이 없으면 { patch: null, changed: [] }(쓰지 않는다).
export function foodEditPatch(spot, form, by, at) {
  const next = foodSpotFromForm(form);
  if (!next.name) return { error: '식당 이름을 입력하세요', patch: null, changed: [] };
  const prev = foodSpotFromForm(foodFormOf(spot));
  const changed = FOOD_EDIT_KEYS.filter(k => JSON.stringify(prev[k]) !== JSON.stringify(next[k]));
  if (!changed.length) return { patch: null, changed };
  const patch = {};
  for (const k of changed) patch[k] = next[k];
  patch.editedBy = String(by || '');
  patch.editedAt = typeof at === 'number' && isFinite(at) ? at : Date.now();
  return { patch, changed };
}

// 영업시간 입력 미리보기 — 카드 겉면과 같은 foodOpenState 로 «지금 이 시간이면» 상태를 낸다(판정을 따로 두지 않는다).
//   warn 은 앱이 시각을 못 읽는 글일 때 한 줄(저장은 막지 않는다) · note 는 적히지 않은 요일이 있을 때 한 줄.
export function foodHoursPreview(hours, spot, now = new Date()) {
  const h = String(hours == null ? '' : hours).trim();
  const st = foodOpenState({ ...(spot || {}), hours: h }, now);
  if (!h) return { st, warn: '', note: st.state === 'unknown' ? '비워 두면 «시간 확인»으로 나옵니다.' : '' };
  const p = parseFoodHours(h);
  if (!p.ok) {
    if (p.closeOnly) return { st, warn: '문 닫는 시각만 읽었습니다. 여는 시각도 적어야 «영업 중»이 나옵니다.', note: '' };
    return { st, warn: '앱이 이 글에서 영업시간을 읽지 못합니다. 카드에 «시간 확인»으로 나옵니다(저장은 됩니다).', note: '' };
  }
  const miss = p.days.map((d, i) => (d === null ? _DOW[i] : '')).filter(Boolean);
  return { st, warn: '', note: miss.length ? `${miss.join('·')}요일은 적혀 있지 않아 그날은 «시간 확인»으로 나옵니다.` : '' };
}

// 마지막 수정 표시 — «마지막 수정 홍길동 · 12-06 07:15». 기록이 없으면 빈 글.
export function foodEditedText(spot) {
  const s = spot || {};
  if (typeof s.editedAt !== 'number' || !isFinite(s.editedAt)) return '';
  const d = new Date(s.editedAt);
  const p2 = (v) => String(v).padStart(2, '0');
  const by = typeof s.editedBy === 'string' && s.editedBy.trim() ? s.editedBy.trim() : '이름 없음';
  return `마지막 수정 ${by} · ${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
}

// 메뉴 값의 숫자 — 글자 값(«12,000원~»·«38,000/46,000/54,000원»)은 첫 숫자. 못 읽으면 null.
function _priceNum(p) {
  if (typeof p === 'number') return isFinite(p) ? p : null;
  const man = String(p == null ? '' : p).match(/(\d+(?:\.\d+)?)\s*만\s*(\d)?\s*(?:천)?\s*원?/);   // «4만원»·«1만 5천원»
  if (man) return Math.round(Number(man[1]) * 10000) + (man[2] ? Number(man[2]) * 1000 : 0);
  const m = String(p == null ? '' : p).replace(/,/g, '').match(/\d{3,}/);
  return m ? Number(m[0]) : null;
}

// 대표 메뉴 — 혼자 먹는 한 끼 n개(맛집 수첩 범위 규칙 «기본 식대 15,000원 이하 · 일반적인 식사», 검수사 2026-12-05).
//   빼는 것 ① 곁들임(공기밥·사리·음료·주류·추가·마무리 볶음밥) ② 15,000원 넘는 것 ③ 여럿이 먹는 것(전골·소/중/대·2인 이상·한마리·반마리·그램으로 파는 구이·모듬)
//   ④ 철 메뉴(계절·여름한정 — 늘 되는 것이 아니다) · 값을 숫자로 못 읽는 것(«시가») · 마실 것 · 보통이 따로 있는 큰 그릇((특)·곱빼기) ⑤ 싼 쪽 값의 절반도 안 되는 것 ⑥ 종류에 만두가 없는 집의 만두.
//   고르는 순서 — 종류(cat)에 적힌 음식(«짬뽕»·«홍어»·«우렁쌈밥»)부터, 다음은 «1인» 메뉴, 밥·국·면 같은 끼니 이름, 나머지는 메뉴판 순서.
//   혼자 먹을 한 끼가 하나도 없으면 빈 배열 — 화면이 종류(cat)를 보인다(틀린 대표보다 낫다).
export const FOOD_MEAL_MAX = 15000;
const _SIDE_RE = /공기밥|공깃밥(?!\s*포함)|^밥\s*\(|사리|^(?:음료|탄산|콜라|사이다|소주|맥주|병?막걸리|하우스\s*와인|주류)|추가$|후식|^(?:미소)?장국|계란후라이|계란말이|볶음김치|무김치|스팸구이|누룽지|꽃빵|포장|껍질튀김/;
const _DUMPLING_RE = /만두(?!국|라면|전골)|교자/;
// 마실 것 — «치킨도시락+콜라»처럼 끼니에 딸린 것은 빼지 않는다(+ 앞쪽 이름만 본다).
const _DRINK_RE = /맥주|하이볼|소주|막걸리|와인|사케|위스키|칵테일|주류|커피|아메리카노|에스프레소|라떼|에이드|주스|스무디|음료|콜라|사이다|탄산|생수/;
// 큰 그릇 표식 — 같은 음식의 보통이 메뉴판에 있으면 보통이 대표다(«뼈해장국(특)»과 «뼈해장국»).
const _BIG_RE = /\s*(?:\((?:특|특대|대|곱빼기|L|XL)\)|곱빼기|특대?)$/;
const _SHARE_RE = /전골|\((?:소|중|대|특대)\/[^)]*\)|\((?:중|대|특대)\)|\s(?:소|중|대)$|[2-9]\s*인|한\s*마리|반\s*마리|\d+\s*마리|\d+\s*g\b|모듬|모둠|\d\s*조각|\d\s*대\)|백숙|볶음탕|세트\s*메뉴/;
const _SEASON_RE = /계절|여름|겨울|한정/;
const _MEAL_RE = /밥|국|탕|찌개|짜글이|면|국수|우동|모밀|소바|짜장|자장|짬뽕|정식|백반|도시락|까스|카츠|뷔페|부페|버거|파스타|리조또|라면|떡볶이|죽|불백|개장|덮밥|쌀국수|칼제비|수제비/;
export function foodTopMenu(spot, n = 2) {
  const s = spot || {};
  const cat = typeof s.cat === 'string' ? s.cat : '';
  // 큰 그릇((특)·곱빼기)은 같은 음식의 보통이 있으면 그 자리를 보통에게 내준다 — 메뉴판 맨 앞이 «뼈해장국(특)»이면 «뼈해장국»이 그 자리로 온다.
  const raw = foodMenuOf(s);
  const plainOf = (m) => (_BIG_RE.test(m.n) ? raw.find(x => x !== m && x.n.replace(/\s*\((?:보통|기본|M|일반)\)$/, '') === m.n.replace(_BIG_RE, '')) : null);
  const menu = [];
  for (const m of raw) { const pl = plainOf(m); const put = pl || m; if (!menu.includes(put)) menu.push(put); }
  let meals = menu.filter(m => {
    const pn = _priceNum(m.p);
    if (_SIDE_RE.test(m.n) || _DRINK_RE.test(m.n.split('+')[0]) || _SEASON_RE.test(m.n)) return false;
    if (_SHARE_RE.test(m.n.replace(_BIG_RE, ''))) return false;
    if (/볶음밥/.test(m.n) && pn !== null && pn < 6000) return false;   // 마무리 볶음밥(2,000~4,500) — 중식당 볶음밥(7,000~)은 끼니다
    return pn !== null && pn <= FOOD_MEAL_MAX;   // 값을 못 읽는 것(«시가»)은 한 끼 값인지 알 수 없다 — 대표가 아니다
  });
  if (!/만두/.test(cat)) meals = meals.filter(m => !_DUMPLING_RE.test(m.n));
  const nums = meals.map(m => _priceNum(m.p)).filter(p => p !== null).sort((a, b) => a - b);
  if (nums.length >= 3) { const q1 = nums[Math.floor(nums.length / 4)]; meals = meals.filter(m => { const pn = _priceNum(m.p); return pn === null || pn >= q1 * 0.5; }); }
  const pick = [];
  for (const tok of cat.split(/[·,/]/).map(x => x.trim()).filter(x => x.length >= 2)) {
    const hit = meals.find(m => m.n.includes(tok) && !pick.includes(m));
    if (hit && pick.length < n) pick.push(hit);
  }
  for (const m of [...meals.filter(x => /1\s*인/.test(x.n)), ...meals.filter(x => _MEAL_RE.test(x.n)), ...meals]) { if (pick.length >= n) break; if (!pick.includes(m)) pick.push(m); }
  return pick.slice(0, n);
}

// 확인 기록(note) 글자 수 — 접힌 카드에는 내지 않고 «확인 기록 N자»로만 알린다.
export const foodNoteLen = (spot) => String((spot && spot.note) || '').trim().length;

// 정렬 — 여는 곳 → 시간 확인 → 닫은 곳, 그 안에서 별점 → 이름.
export function sortFoodSpots(spots, now = new Date()) {
  return (spots || []).map(s => ({ s, st: foodOpenState(s, now) }))
    .sort((a, b) => a.st.rank - b.st.rank || (avgRating(b.s) || 0) - (avgRating(a.s) || 0) || String(a.s.name || '').localeCompare(String(b.s.name || ''), 'ko'))
    .map(x => x.s);
}

// 묶음 — mode 'area'(지역) | 'kind'(음식 종류). 빈 묶음은 빼고, 묶음마다 곳 수와 여는 곳 수.
export function foodGroupsOf(spots, mode = 'area', now = new Date()) {
  const defs = mode === 'kind' ? FOOD_KINDS : FOOD_AREAS;
  const keyOf = mode === 'kind' ? foodKindOf : foodAreaOf;
  const bag = {};
  for (const s of (spots || []).filter(Boolean)) (bag[keyOf(s)] = bag[keyOf(s)] || []).push(s);
  return defs.filter(d => (bag[d.key] || []).length).map(d => {
    const list = sortFoodSpots(bag[d.key], now);
    return { ...d, spots: list, openCount: list.filter(s => foodOpenState(s, now).state === 'open').length };
  });
}
