// 미르에게 «플랜 보여줘» 라고 한 것인지 가려내는 한 벌 — 검수앱·콘앱이 함께 쓴다
/* ★ 2.87-02 (검수사 2026-08-29 «여기를 꼭 거쳐야 하나요? 창을 닫으면 여기에 있네요»)

   ── 왜 파일로 뺐나
   같은 판정이 **세 군데**에 복사돼 있었다 — mirCore.entry.js(콘앱) · GlobalSearchPage(통합검색)
   · SearchPanel(항차 화면). 오늘 하루에만 «한 곳 고치고 쌍둥이를 놓친» 일이 다섯 번 났다
   (작업표준 §2-2-S). 홈 검색창까지 네 번째 사본을 만들 자리라서, 그 전에 한 벌로 모은다.

   ── 이것은 «답»이 아니라 «화면을 열어라»다
   그래서 여기서는 해석만 하고 **열지 않는다.** 화면 구조는 앱마다 다르니 여는 일은 각 앱이 한다.
   nlSearch.js 가 deviceCmd·startSet 을 다루는 방식 그대로다. */
import { shipCodeFixOf, knownShipCodes, narrowCalls } from './utils.js';   // 4.17 (§7.8-⑧): 없는 선박코드 → 가장 가까운 코드 한 벌

/**
 * 반환 { mode:'discharge'|'loading'|null, bay:number|null, what:'bay'|'cargo' } · 명령이 아니면 null.
 * ⚠ mode 를 못 정하면 null 을 준다 — 부르는 쪽이 «그 화면에서 보고 있던 쪽»으로 고르라는 뜻이다.
 *   검수사 «양하자리에 있으면 양하 베이플랜 카고플랜을 열게 하면 되고 선적자리에서 말하면 선적꺼».
 */
export function parseViewCommand(query) {
  /* ★ 4.87-09 (검수사 2026-11-11 «스테이지 : 카고플랜 , 스토우플랜을 말함»)
       «스테이지»는 «플랜»과 같은 말이다 — 양하면 카고플랜, 선적이면 스토우플랜(= 선적 카고플랜). 한 벌로 여기서 바꿔 읽는다. */
  const _stage = /스테이지/.test(String(query || ''));   // 4.87-09 감사 — 스테이지는 남는 낱말이 없을 때만 «열어라»(«스테이지 몇 개 보여줘» 는 조회)
  /* ★ 4.88-01 (검수사 2026-11-12 «검수앱의 카고플랜 용어를 전부 없애고 공통용어를 사용하게» · «미르는 전부 알아 들어야 합니다 카고플랜 까지도»)
       카스피 말(CARGO DISCHARGING PLAN · STOWAGE INSTRUCTION)과 새 단추 이름(양하(DISCHARGING)PLAN · 선적(STOWAGE)PLAN)을
       옛 말(양하/선적 카고플랜)로 바꿔 읽는다 — 판정은 종전 한 벌 그대로. 양하플랜·선적플랜도 같은 말이다. */
  const _q48801 = String(query || '')
    .replace(/양하\s*\(\s*(?:CARGO\s*)?DISCHARG(?:ING|E)\s*\)\s*(?:PLAN|플[랜렌])/gi, '양하 카고플랜')
    .replace(/선적\s*\(\s*STOWAGE\s*\)\s*(?:PLAN|플[랜렌])/gi, '선적 카고플랜')
    .replace(/(?:CARGO\s*)?DISCHARGING\s*PLAN/gi, '양하 카고플랜')
    .replace(/STOWAGE\s*(?:INSTRUCTION|PLAN)/gi, '선적 카고플랜')
    .replace(/(?:카고\s*)?디스차(?:징|지)\s*플[랜렌]/g, '양하 카고플랜')
    .replace(/스토우지\s*(?:플[랜렌]|인스트럭션)/g, '선적 카고플랜')
    .replace(/(양하|선적)\s*플([랜렌])/g, '$1 카고플$2')
    .replace(/(양하|선적)\s+\1/g, '$1');   // «양하 양하 카고플랜» 겹침 정리
  const t = _q48801.trim().replace(/스테이지/g, '플랜').replace(/스토우\s*플([랜렌])/g, '선적 카고플$1');
  if (!t) return null;
  /* ★ 2.87-03 (검수사 2026-08-29 «MCSC LOADING 카고플랜 보여줘 미르가 영어를 몰라요»)
       현장 서류는 전부 영어다 — LOADING PLAN · CARGO PLAN · DISCHARGE. 종이에 적힌 말로 물었는데
       «일치 없음» 이 나왔다(실측 «KSKM LOADING PLAN»). 그래서 영어도 같이 알아듣는다.
     ⚠ 영어는 PLAN 한 낱말만 있어도 «열어라»로 본다 — 한글의 «플랜»은 조회일 수 있지만
       («5번 베이 플랜에 뭐 있어»), 영어로 PLAN 을 치는 자리는 도면을 볼 때뿐이다. */
  const T = t.toUpperCase();
  /* ★ 3.2-01 (받은함 08-29 «MCSC 카고플랜»×4 · «MCSC 633N 양하 카고 플랜» — 미르 무응답 6건)
       검수사는 동사 없이 «MCSC 카고플랜» 이라고만 친다. 배·항차·양하/선적·카고플랜/베이플랜 말고 아무것도
       없는 말은 «열어라»다 — 남는 낱말이 하나라도 있으면(«5번 베이 플랜에 뭐 있어») 종전대로 조회로 둔다.
       ⚠ 여기서는 «카고플랜·베이플랜» 만 받는다. 맨 «플랜»은 조회일 수 있다. */
  /* ★ 3.53-04 (검수사 2026-09-17 «일반적 플랜은 카고플랜이며 양하중이면 양하 카고 플랜 선적중이면 선적 카고플랜»)
       맨 «플랜»(«플랜»·«MCSC 플랜»·«미르야 플랜»)도 «열어라»다 — 종전 «맨 플랜은 조회일 수 있다» 는 접었다.
       받은함 09-10 «플랜»(떠 있는 미르) 무응답이 그 자리다. 무엇을 여는가는 카고플랜, 양하/선적은 부르는 쪽의 현재 모드(mode null). */
  const _bare = T
    .replace(/카고\s*플[랜렌]|베이\s*플[랜렌]|\bCARGO\s*PLAN\b|\bBAY\s*PLAN\b/g, ' ')
    .replace(/(?<![가-힣])플[랜렌](?![가-힣])/g, ' ')
    .replace(/양하|선적|\b(LOADING|DISCHARGE|DIS|LDG)\b/g, ' ')
    .replace(/\b[A-Z]?\d{3,4}[NSEW]\b/g, ' ')           // 항차번호 633N·2608N (글자 없는 «0320 카고플랜»은 조회 — 재감사 P2-B)
    .replace(/\bB?\d{1,2}\s*번?/g, ' ')            // 베이 번호 «5번»·«22»·«B22» (bay 는 아래서 따로 읽는다)
    .replace(/\b[A-Z]{3,8}\b/g, ' ')                // 선박 약자·이름 토큰
    .replace(/미르야?|좀|의|을|를|은|는|[\s?？.!'"]/g, '');
  const bareCmd0 = /카고\s*플[랜렌]|베이\s*플[랜렌]|\bCARGO\s*PLAN\b|\bBAY\s*PLAN\b|(?<![가-힣])플[랜렌](?![가-힣])/.test(T);
  const bareCmd = _bare === '' && /카고\s*플[랜렌]|베이\s*플[랜렌]|\bCARGO\s*PLAN\b|\bBAY\s*PLAN\b|(?<![가-힣])플[랜렌](?![가-힣])/.test(T);
  const _stageOpen = _bare.replace(/보여\s*줘?요?|보여\s*주세요|열어\s*줘?요?|띄워\s*줘?요?|펼쳐\s*줘?요?|보자|주세요|줘/g, '') === '' && bareCmd0;
  const isCmd = _stage ? _stageOpen : bareCmd
    || /보여|보자|열어|띄워|가\s*자|이동|가\s*줘|펼쳐/.test(t)
    || /\b(SHOW|OPEN|VIEW|DISPLAY)\b/.test(T)
    || /\bPLANS?\b/.test(T)
    || /\bPLANS?\b/i.test(String(query || '').replace(/[()]/g, ' '));   // 4.88-01 감사 — 영어 PLAN(«선적(STOWAGE)PLAN 출력해줘»·«STOWAGE PLAN 5번 베이»)은 바꿔 읽기 전 글자로도 «열어라»(2.87-03)
  if (!isCmd) return null;

  const mode = (/선적|싣|적하|로딩/.test(t) || /\b(LOADING|LOAD|LDG|LOA)\b/.test(T)) ? 'loading'
    : ((/양하|내림|내리|디스차지/.test(t) || /\b(DISCHARGE|DISCH|DSCH|DIS|UNLOAD)\b/.test(T)) ? 'discharge' : null);

  //  3.53-04 감사 지적 — «5번 플랜»·«22 플랜»·«B22 플랜» 은 번호를 버리고 배 전체 카고플랜을 열면 안 된다. 번호+플랜은 그 베이의 베이플랜.
  const m = t.match(/(\d{1,3})\s*(?:번)?\s*베이|베이\s*(\d{1,3})/) || T.match(/\bBAY\s*(\d{1,3})\b/) || T.match(/\bB?(\d{1,2})\s*번?\s*(?=플[랜렌])/);
  const bay = m ? parseInt(m[1] || m[2] || m[3], 10) : null;

  //  어느 화면을 여는가 — 카고플랜은 «전체 화물 비교», 베이플랜은 «양하·선적 비교»다.
  //  ★ 3.53-04 — «베이플랜»·베이 번호가 없는 맨 «플랜» 은 카고플랜이다(검수사 확정). 베이 번호가 붙으면 종전대로 베이플랜.
  const what = (/카고\s*플랜|카고플렌|적하도|화물\s*플랜/.test(t) || /\bCARGO\b/.test(T)) ? 'cargo'
    : ((/베이\s*플랜|베이플렌|도면|계획도/.test(t) || /\bBAY\s*PLANS?\b/.test(T) || bay != null) ? 'bay'
    : ((/플랜|플렌/.test(t) || /\bPLANS?\b/.test(T)) ? 'cargo' : null));
  if (!what) return null;
  return { mode, bay, what };
}

/**
 * 질문에서 «어느 배냐»를 고른다. 검수앱은 항차 객체, 콘앱은 항차 배열이라 모양이 다르니
 * **키 목록만** 받는다 — 그래야 두 앱이 같은 규칙으로 고른다.
 *
 * ★ 2.87-04 (검수사 2026-08-29 «콘앱도 선박명으로 메인에서 볼수있게 되겠져?»)
 *   콘앱은 배를 먼저 손으로 고르지 않으면 «어느 배인지 먼저 골라 주세요» 로 끝났다.
 *   검수앱 홈은 2.87-02 부터 질문 속 배 이름으로 찾아 여는데, 콘앱만 못 하면 쌍둥이 앱이 갈린다.
 *
 * @param keys   ['MCSC_635S', 'KSKM_2616N', ...]
 * @param nameOf (key) => 선박명. 없어도 된다(약자로만 찾는다).
 * @param infoOf (key) => 항차 info. 있으면 같은 배 두 기항에서 끝나지 않은 쪽을 고른다.
 * @return 하나로 좁혀지면 그 키, 아니면 null — 엉뚱한 배를 여느니 안 여는 편이 낫다.
 */
export function pickVoyageKey(query, keys, nameOf, infoOf) {
  const t = String(query || '').toUpperCase();
  const ks = (keys || []).map(String);
  //  약자(키 앞부분) 먼저 — MCSC_635S 의 MCSC. 그다음 선박명.
  let hit = ks.filter((k) => t.includes(k.split('_')[0].toUpperCase()));
  if (!hit.length && typeof nameOf === 'function') {
    hit = ks.filter((k) => {
      const n = String(nameOf(k) || '').toUpperCase();
      return n.length >= 3 && t.includes(n);
    });
  }
  //  ★ 4.17 (검수사 §7.8-⑧ «2») — 없는 선박코드(«OWBH»)는 가장 가까운 코드(OBWH)의 항차로 옮긴다(utils.shipCodeFixOf 한 벌 — 미르 답이
  //    «OBWH 로 답했어요» 한 줄을 붙인다). 같은 거리에 둘 이상이면 고르지 않는다(null) — 미르가 «… 중 어느 배요?» 로 되묻는다.
  //    아는 코드 = 이 키들의 약자·선박명 + 베이사전(utils.knownShipCodes) — 사전에만 있는 배가 더 가까우면 엉뚱한 항차로 옮기지 않는다.
  if (!hit.length) {
    const own = ks.map((k) => k.split('_')[0].toUpperCase()).concat(typeof nameOf === 'function' ? ks.map((k) => String(nameOf(k) || '').toUpperCase()) : []);
    const fx = shipCodeFixOf(query, [...new Set(own.concat(knownShipCodes()))]);
    if (!fx.ambiguous) {
      for (const f of fx.fixes) {
        hit = ks.filter((k) => k.split('_')[0].toUpperCase() === f.code || (typeof nameOf === 'function' && String(nameOf(k) || '').toUpperCase() === f.code));
        if (hit.length) break;
      }
    }
  }
  //  같은 약자로 두 항차가 열려 있으면(실측 TMPZ_2026E·TMPZ_2027E) 항차번호로 좁힌다.
  if (hit.length > 1) {
    const nar = hit.filter((k) => {
      const p = k.split('_')[1];
      return p && t.includes(p.toUpperCase());
    });
    if (nar.length === 1) hit = nar;
  }
  //  5.85-05: 위에서 정해지면 그대로 쓴다(앞 판과 같게). 그래도 여럿이고 한 배일 때만 utils.narrowCalls 로 좁힌다.
  if (hit.length > 1 && typeof infoOf === 'function' && new Set(hit.map((k) => k.split('_')[0])).size === 1) hit = narrowCalls(query, hit, infoOf);
  return hit.length === 1 ? hit[0] : null;
}
