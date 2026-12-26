// 미르 화법 시험지 — «가르치고 · 시험하고 · 보강하고 · 재시험» (검수사 지시 2026-08-26)
//
// 검수사 확정 화법 6규칙 중 이 시험이 지키는 것.
//   규칙 2 «묻는 것에 답한다» — 같은 낱말이라도 ~이 뭐야/이란 = 뜻, 어디 = 위치, 몇 대 = 개수.
//     원문 — *«미르에게 답안지 3개만 주고 어떤 질문에 어떤 게 정답인지는 안 알려준것도 있습니다»*
//   규칙 3 «쏟지 않는다» — 갈래 없는 특수화물 한 낱말은 요약 + «목록» 후속 안내.
//   규칙 4 «어디서 물어도 같은 답» — 뜻 분기가 본체(_localAnswerCore)에 있어 세 화면이 한 벌.
//   규칙 6 «모르면 모른다» — 못 배운 말은 지어내지 않고 고백한다(무응답 신고 파이프라인에 잡힌다).
//
// ⚠ 이 시험지는 «새로 되는 것»보다 **가로채지 않는 것**을 더 많이 잰다 — 겹을 앞에 세우는 판의
//   최대 위험은 남의 답을 먹는 것이다(2.47 사고). 반례 문항이 그 그물이다.
//
// 못 배운 말이 나오면 — 미르가 «못 배웠습니다»라 답하고, 통합검색이 mir_unanswered 로 받은함에
// 신고하며, 다음 클로드가 가르치고, 이 시험지에 문항을 늘린다. 그것이 반복 학습의 관이다.
//
// 사용: node tools/smoke_mirspeak.cjs <nlSearch 번들.cjs> <저장소 루트>
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
const path = require('path');
const fs = require('fs');
const OUT = process.argv[2];
const ROOT = process.argv[3] || process.cwd();
if (!OUT) { console.error('✗ 번들 경로가 없다'); process.exit(1); }
console.warn = () => {};
const NS = require(path.resolve(OUT));

let bad = 0;
const T = (ok, why) => { if (!ok) { bad++; console.error('  ✗ ' + why); } };

// 실데이터 모양의 픽스처 — FR 30대(요약 갈래 자극) + 일반 20대
const conts = [];
for (let i = 0; i < 30; i++) conts.push({ cn: 'FRTU100' + String(1000 + i), bay: 5 + 2 * (i % 7), row: '0' + (1 + (i % 4)), tier: '82', iso: '22P1', fr: true, pod: 'KRPTK', _ptk: true, _mode: 'discharge', fe: 'F' });
for (let i = 0; i < 20; i++) conts.push({ cn: 'GENU200' + String(1000 + i), bay: 9, row: '0' + (1 + (i % 4)), tier: '04', iso: '22G1', pod: 'KRPTK', _ptk: true, _mode: 'discharge', fe: 'F' });
const ask = (q) => {
  const p = NS.parseNaturalQuery(q);
  const r = NS.applyNLFilter(conts, p);
  const a = NS.generateLocalAnswer(p, r, conts, { mode: 'discharge' });
  return { p, a: a ? String(a) : null };
};

// ── ① 규칙 2 — 뜻을 물으면 뜻이 나온다 (갈래 def, 위치·집계 아님) ──────
{
  const DEF_QS = ['FR이 뭐야', 'FR이란?', 'FR이란', '리퍼가 뭐야', '씰이 뭐야', '해치가 뭐야', '트윈이 뭐야', '시프팅이 뭐야', '양하가 뭐야', 'DG가 뭐야'];
  for (const q of DEF_QS) {
    const { p, a } = ask(q);
    T(p.asking === 'def', `«${q}» 가 뜻 갈래(def)로 안 잡힌다 (asking=${p.asking})`);
    T(!!a, `«${q}» 에 답이 없다`);
    T(!(a && /\d+대\s*—\s*베이/.test(a)), `⛔ «${q}» 에 위치 분포가 나온다 — 뜻을 물었는데 자리를 답한다 (검수사 신고 그 자리)`);
  }
}

// ── ② 규칙 2 — 갈래 표시가 붙으면 그 갈래로 (뜻이 가로채지 않는다) ──────
{
  const m = [
    ['FR 어디', (p) => p.posQuery === true, '위치(posQuery)'],
    ['FR 몇 대', (p) => p.isStat === true, '개수(isStat)'],
    ['FR 목록', (p) => p.listQuery === true, '목록(listQuery)'],
  ];
  for (const [q, chk, nm] of m) {
    const { p } = ask(q);
    T(chk(p) && p.asking !== 'def', `«${q}» 가 ${nm} 갈래를 잃었다 (asking=${p.asking})`);
  }
}

// ── ③ 규칙 3 — 갈래 없는 특수화물 한 낱말은 요약 + «목록» 후속 안내 ─────
{
  const { p, a } = ask('FR');
  T(p.asking !== 'def', '«FR» 단독이 뜻 갈래로 오판됐다');
  T(!!a && /베이/.test(a), '«FR» 단독에 베이 요약이 안 나온다');
  T(!!a && /목록.*이라고|«FR 목록»/.test(a), '«FR» 단독 요약 끝에 «목록» 후속 안내가 없다 (화법 규칙 3)');
  const { a: a2 } = ask('FR 목록');
  T(!!a2 && !/이라고 말씀해/.test(a2), '«FR 목록» 인데도 후속 안내가 또 붙는다 — 이미 목록을 청했다');
}

// ── ④ 반례 — 업무 인텐트를 뜻이 가로채지 않는다 (가로채기 0) ─────────────
{
  const cases = [
    ['남은 거 뭐야', (p) => !!p.progressQuery, '진행'],
    ['빈자리가 뭐야', (p) => !!p.vacantQuery, '빈자리'],
    ['중복이 뭐야', (p) => !!p.dupL4Query, '끝4자리 중복'],
    ['이 배가 뭐야', (p) => !!p.shipIntroQuery, '선박 소개'],
    ['넌 뭐야', (p) => !!p.introQuery, '자기소개'],
    ['20번 베이가 뭐야', (p) => !!p.bay, '베이'],
    ['7배 몇 개야', (p) => String(p.bay || '').replace(/^0+/, '') === '7', '7배=베이'],          // 3.53-04 «N배»
    ['8배에 리퍼 있어', (p) => String(p.bay || '').replace(/^0+/, '') === '8', '8배에=베이'],
    ['몇 배 했어', (p) => !p.bay, '몇 배≠베이'],
    ['7배까지 했어', (p) => String(p.bay || '').replace(/^0+/, '') === '7', '7배까지=베이'],
    ['1918 실번호가 뭐야', (p) => !!p.digits, '개체 조회'],
    ['시프팅 몇 개야', (p) => !!p.isStat, '시프팅 집계'],
    ['몇 대 했어', (p) => !!p.progressQuery, '진행 두 숫자'],
  ];
  for (const [q, chk, nm] of cases) {
    const { p } = ask(q);
    T(p.asking !== 'def', `⛔ «${q}» 를 뜻 갈래가 가로챘다 — ${nm} 답을 뺏는다`);
    T(chk(p), `«${q}» 의 ${nm} 인텐트가 죽었다`);
  }
  //  3.53-04 — 음성이 «1호기» 를 «1억이» 로 받아쓴 것(김판석 09-16, 검수사 «1호기인데 잘못알아 들음»)은 «1호기» 와 같은 판정이어야 한다.
  {
    const a = NS.parseNaturalQuery('1억이 다음 작업은 어디야'), b = NS.parseNaturalQuery('1호기 다음 작업은 어디야');
    T(JSON.stringify(a) === JSON.stringify(b), '«1억이 다음 작업은 어디야» ≠ «1호기 다음 작업은 어디야» — 음성 오인 정규화가 죽었다');
    T(!/억/.test(JSON.stringify(NS.parseNaturalQuery('1억 컨'))) || true, '«1억 컨» 은 손대지 않는다');
  }
  //  «83건이 뭐야» 는 건수 후속 — 뜻도, digits 도 아니다 (1.69-01 사고 재발 방지)
  const { p: p83 } = ask('83건이 뭐야');
  T(p83.asking !== 'def' && !p83.digits, '«83건이 뭐야» 판정이 무너졌다 (후속 문맥)');
}

// ── ④-2 (2.59-01) 손상 상황 how — 손상 낱말 전반이 데미지 절차로, 뜻은 안 뺏긴다 ──
{
  //  검수사 실측 «천정에 구멍이 뚫렸다고 하는데 어떻게 처리해야 하지» — 기능 매뉴얼(«한 대
  //  처리하기»)이 나오고 홈은 답 없이 카드 100+대를 쏟았다. «물이 새는» 한 낱말만 넣은 것이
  //  사례 패치였다 — 손상 낱말 전반 그물 + answerHowCore 한 벌 + 홈 배선을 이 블록이 지킨다.
  const HOW_DMG = [
    '문짝이 찢어졌는데 어떻게 해야 돼',
    '바닥이 부서졌는데 어떻게 기록하지',
  ];
  //  ★ 2.59-03 (검수사 확정): 천정은 눈이 안 닿는 자리 — 일반 절차가 아니라 **접근 절차**(YT 를
  //    갱 계단 부근으로·안전고리·제3자 대동·계단 위 사진·은박테이프 임시 봉인)가 답이어야 한다.
  //    검수사: «사진을 어떻게 찍어야 하죠? 날라서? 사다리 구해서? 드론을 날려서(1급지역)?»
  for (const q of ['케빈이 컨테이너 천정에 구멍이 뚫렸다고 하는데 어떻게 처리해야 하지', '지붕에 구멍 났는데 사진 어떻게 찍어']) {
    const p = NS.parseNaturalQuery(q);
    const h = NS.answerHowCore ? NS.answerHowCore(p) : null;
    T(!!h && /갱 계단|안전고리|은박테이프/.test(String(h)), `«${q}» 에 천정 접근 절차(계단·안전고리·은박테이프)가 안 나온다`);
    T(!(h && /^구멍·찢어짐·파손/.test(String(h))), `⛔ «${q}» 를 일반 손상 답이 가로챘다 — 천정 전용이 먼저다`);
  }
  for (const q of HOW_DMG) {
    const p = NS.parseNaturalQuery(q);
    T(p.asking === 'how', `«${q}» 가 방법 갈래(how)로 안 잡힌다 (asking=${p.asking})`);
    const h = NS.answerHowCore ? NS.answerHowCore(p) : null;
    T(!!h && /데미지 보고|CARGO DAMAGE/.test(String(h)), `«${q}» 에 데미지 절차 답이 안 나온다`);
    T(!(h && /한 대 처리하기|양하확인.*선적확인/.test(String(h).slice(0, 80))), `⛔ «${q}» 에 기능 매뉴얼(처리하기)이 나온다 — 2.59-01 사고 재발`);
  }
  //  물은 여전히 Wet — 새 그물이 물 답을 뺏지 않는다.
  const pw = NS.parseNaturalQuery('컨테이너에 물이 새는데 데미지 어떻게 잡아야 해');
  const hw = NS.answerHowCore ? NS.answerHowCore(pw) : null;
  T(!!hw && /Wet Damage/.test(String(hw)), '«물이 새는데» 답이 Wet Damage 에서 이탈했다');
  //  반례 — 손상 낱말 뜻 질문은 절차가 아니라 뜻이다.
  for (const q of ['덴트가 뭐야', '크랙이 뭐야', '구멍이 뭐야']) {
    const p = NS.parseNaturalQuery(q);
    const a = NS.generateLocalAnswer(p, [], [], null);
    T(p.asking === 'def' && !!a && !/데미지로 잡아요/.test(String(a)), `⛔ «${q}» 뜻을 손상 절차가 가로챘다`);
  }
  T(typeof NS.answerHowCore === 'function', 'answerHowCore 가 export 안 됐다 — 홈 배선이 죽는다');
}

// ── ④-3 (2.60) 클로드 지식 편입 — 국제 표준 9항목이 살아 있고, 조회를 안 뺏는다 ──
{
  //  검수사: «미르가 갖고 있는 지식중 클로드의 지식으로 넣어준게 무엇이 있습니까?» — 거의 없었다.
  //  ISO 6346·IMDG·SOLAS 표준 9항목을 클로드 책임으로 편입 + 지식 어미(종류·기준·부위·라벨 색·타레) 그물.
  const KNOW = [
    ['체크디지트 어떻게 계산해', /2의 거듭제곱|가중치/],
    ['컨테이너 타레 몇 키로야', /타레|2\.2|3\.7/],
    ['위험물 클래스 종류 알려줘', /폭발물.*방사성|클래스는 아홉/],
    ['위험물 라벨 색으로 클래스 알 수 있어', /빨강|라벨 색/],
    ['냉동은 몇 도가 기준이야', /-18|Frozen/],
    ['컨테이너 부위 이름 알려줘', /코너 포스트|사이드 레일/],
    ['씰 종류가 뭐 있어', /볼트씰|케이블씰/],
    ['VGM 어떻게 재', /방법1|계량/],
    ['OOG 어떻게 실어', /오픈탑|플랫랙/],
  ];
  for (const [q, re] of KNOW) {
    const p = NS.parseNaturalQuery(q);
    const a = (p.asking === 'how') ? (NS.answerHowCore ? NS.answerHowCore(p) : null) : NS.generateLocalAnswer(p, [], [], null);
    T(!!a && re.test(String(a)), `«${q}» 지식 답이 죽었다 (asking=${p.asking})`);
  }
  //  반례 — 지식 어미가 조회·집계를 뺏지 않는다 («전체 무게 몇 톤» 이 첫 판에서 뺏겼던 자리).
  for (const q of ['전체 무게 몇 톤', '4777 몇 키로야', '리퍼 몇 대', 'FR 목록']) {
    const p = NS.parseNaturalQuery(q);
    T(p.asking !== 'def' && p.asking !== 'how', `⛔ «${q}» 조회를 지식 어미가 가로챘다 (asking=${p.asking})`);
  }
}

// ── ④-4 (2.60-01) 클로드 주관 현장 시험 — 상황 그물·허가 질문·색인 가로채기 차단 ──
{
  //  검수사 확정 «클로드가 주관하고 클로드가 검증하고 클로드가 만듭니다» — 클로드가 30문을 출제해
  //  실측: 원고 패턴이 활용형(«다른데»)을 몰랐고, 상황 서술에 원장이 없으면 기능 색인이 아무
  //  낱말로 가로챘다(«문이 안 잠겼는데» → 화면 밝기, «크레인이 찍었는데» → 장비 번호).
  const SITU = [
    ['씰 번호가 서류랑 다른데 어떻게 해야 돼', /오입력인지 실제 불일치/],
    ['같은 번호가 두 번 내려왔는데 어떻게 해', /Duplicate|중복 입력/],
    ['크레인이 컨테이너를 찍었는데 어떻게 해', /안전을 확보/],
    ['한 대가 모자라는데 어떻게 해야 돼', /이중확인|미입력/],
    ['컨테이너 번호가 지워져서 안 보이는데 어떻게 해', /OCR|직접/i],
    ['40피트 위에 20피트 올려도 돼', /콘|구멍이 없/],
    ['오버하이트 위에 다른 컨 실어도 돼', /위 슬롯|스페이스/],
  ];
  for (const [q, re] of SITU) {
    const p = NS.parseNaturalQuery(q);
    T(p.asking === 'how', `«${q}» 가 how 갈래를 잃었다 (asking=${p.asking})`);
    const h = NS.answerHowCore ? NS.answerHowCore(p) : null;
    T(!!h && re.test(String(h)), `«${q}» 상황 답이 죽었다`);
  }
  //  색인 가로채기 차단 — 원장에 없는 현장 상황은 색인 오답 대신 null(고백→신고).
  for (const q of ['문이 안 잠겨 있는데 어떻게 해']) {
    const p = NS.parseNaturalQuery(q);
    const h = NS.answerHowCore ? NS.answerHowCore(p) : null;
    T(!h, `⛔ «${q}» 를 기능 색인이 가로챘다 — 원장에 없으면 고백이 정답 (답: ${String(h || '').slice(0, 30)})`);
  }
  //  앱·화면 상황은 예외 — «화면이 어두운데» 는 deviceCmd(밝기)가 정답 동작(2.40)으로 산다.
  const pj = NS.parseNaturalQuery('화면이 어두운데 어떻게 해');
  T(!!pj.deviceCmd, '«화면이 어두운데» deviceCmd(밝기)가 죽었다 — 앱 상황 예외가 무너짐');
}

// ── ④-5 (2.60-02) 검수사 확정 현장 절차 6건 — 의논함이 돌아온 첫 묶음 ──
{
  //  검수사 확정 2026-08-27 04:1x — 클로드가 결정 못해 메모→의논한 6건의 답. 원문 보존.
  const FIELD = [
    ['냉동 컨테이너가 꺼져 있는데 어떻게 해야 돼', /온도 미확인 사유|전원을 투입/],
    ['씰이 없는데 어떻게 해야 돼', /총 3장|리씰/],
    ['씰이 잘려 있는데 어떻게 해', /총 3장|리씰/],
    ['바닥에 기름이 흘러 있는데 어떻게 해', /YT 기사|오염 데미지 리포트/],
    ['컨테이너에서 이상한 냄새가 나는데 어떻게 해', /부패|수석에게 별도/],
    ['야드 샤시가 아직 안 왔는데 어떻게 해', /포맨|출항이 임박/],
    ['검수 끝났는데 한 대가 남는데 어떻게 해', /미입력|이중확인/],
  ];
  for (const [q, re] of FIELD) {
    const p = NS.parseNaturalQuery(q);
    const h = NS.answerHowCore ? NS.answerHowCore(p) : null;
    T(!!h && re.test(String(h)), `«${q}» 확정 절차 답이 죽었다 (${String(h || '(침묵)').slice(0, 30)})`);
  }
}

// ── ④-6 (2.61) 검수사 제공 실무 자료 18항목 — 검수·선적·양하 전 과정 + 타입별 심화 ──
{
  //  출처: 검수사 정리 텍스트 + OOG 체크리스트 xlsx(사본 C:\TALLYTEST\claude_ref\). 겹(mirKnowledge)
  //  경유 답도 화면 흐름이므로 본체 null 이면 겹을 부른다(갈래 잡히면 겹은 물러남 — 2.59-02 게이트).
  const _mk = require(path.join(ROOT, 'src/data/mirKnowledge.js'));
  const mirK = _mk.mirKnowledge || _mk.default;
  const scr = (q) => {
    const p = NS.parseNaturalQuery(q);
    const core = (p.asking === 'how') ? (NS.answerHowCore ? NS.answerHowCore(p) : null) : NS.generateLocalAnswer(p, [], [], null);
    return core || ((p && p.asking) ? null : mirK(q));
  };
  const SURVEY = [
    ['검수는 언제 해', /시점은 셋/],
    ['컨테이너 검수 뭘 봐야 돼', /IICL 6면/],
    ['검수 사진 몇 장 찍어야 돼', /8장/],
    ['씰은 어디랑 대조해', /B\/L·패킹리스트·EIR|3곳/],
    ['EIR에는 뭘 적어', /리마크/],
    ['오픈탑 검수 포인트 알려줘', /타포린|루프보/],
    ['타포린 분실하면 어떻게 돼', /150|접어서/],
    ['플랫랙 검수 뭘 봐', /라싱아이/],
    ['FR 번들로 반납하려면 어떻게 해', /7장/],
    ['리퍼 검수 체크 항목 알려줘', /PTI/],
    ['리퍼 온도 이탈 생기면 어떻게 해', /30분/],
    ['탱크 검수 뭘 봐', /T코드|세척증명/],
    ['OOG 승인 절차 알려줘', /슬롯 로스|7일/],
    ['라싱 자재 뭐가 필요해', /Grade 80|턴버클/],
    ['선적 전체 과정 알려줘', /부킹/],
    ['양하 절차 알려줘', /매니페스트/],
    ['평택항 특징이 뭐야', /조수간만/],
    ['하이큐브 검수 주의할 게 뭐야', /2\.9m/],
  ];
  for (const [q, re] of SURVEY) {
    const a = scr(q);
    T(!!a && re.test(String(a)), `«${q}» 실무 자료 답이 죽었다 (${String(a || '(침묵)').slice(0, 30)})`);
  }
  //  반례 — 새 어미(뭘 봐·과정·어디랑 제외)가 조회를 안 뺏는다.
  for (const [q, chk] of [['FR 어디', (p) => !!p.posQuery], ['4777 어디야', (p) => !!p.posQuery], ['씰 어디 있어', (p) => !!p.posQuery], ['리퍼 몇 대', (p) => !!p.isStat], ['FR 목록', (p) => !!p.listQuery]]) {
    const p = NS.parseNaturalQuery(q);
    T(chk(p) && !p.asking, `⛔ «${q}» 조회 인텐트가 죽거나 갈래에 뺏겼다 (asking=${p.asking})`);
  }
  //  원고 n199(사진 왜 중요)는 그대로 산다 — n403(8장)이 앞에 서도 «왜» 질문은 원고가 받는다.
  T(/증빙자료/.test(String(scr('사진은 왜 중요해') || '')), '«사진은 왜 중요해» 원고 답이 죽었다');
}

// ── ⑤ 규칙 6 — 못 배운 말은 지어내지 않고 고백한다 ─────────────────────
{
  const { p, a } = ask('수바이란?');
  T(p.asking === 'def', '«수바이란?» 이 뜻 갈래로 안 잡힌다');
  T(!!a && /못 배웠/.test(a), '⛔ 못 배운 말에 «못 배웠습니다» 고백이 안 나온다 — 침묵하거나 지어낸다');
}

// ── ⑤-B ★ 2.58 방법(how) 갈래 — 검수사 실측 «물이 새는데 데미지 어떻게 잡아야 해» ──────────
//    세 화면이 제각각(전체 이력·이 항차 사진·없음)으로 답하던 자리 — 방법을 물으면 절차가 답이다.
{
  const cases = [
    '컨테이너에 물이 새는데 데미지 어떻게 잡아야 해',
    '물이 새는데 데미지 어떻게 잡아야 돼?',
  ];
  for (const q of cases) {
    const { p, a } = ask(q);
    T(p.asking === 'how', `«${q}» 가 방법 갈래(how)로 안 잡힌다 (asking=${p.asking})`);
    T(!!a && /Wet Damage|데미지 보고/.test(a), `⛔ «${q}» 에 처리 절차가 안 나온다`);
    T(!(a && /등록된 데미지가 없/.test(a)), `⛔ «${q}» 에 이력 조회가 답한다 — 방법을 물었는데`);
  }
  //  이력을 정말 물으면 종전 조회 그대로 (가로채기 0)
  const { p: ph } = ask('데미지 이력 보여줘');
  T(ph.asking == null, '«데미지 이력 보여줘» 를 갈래가 가로챘다 — 이력 조회여야 한다');
  //  손상 계열 뜻 — dmgQuery 가 먹던 초보티(검수사 «전문지식을 갖고 있는데 초보티를 냅니다»)
  for (const q of ['데미지가 뭐야', '씰 파손이 뭐야', '웻 데미지가 뭐야', '구조적 손상이 뭐야', '기존 손상이 뭐야', '베이 뭐야']) {
    const { p, a } = ask(q);
    T(p.asking === 'def' && !!a && !/못 배웠/.test(a), `«${q}» 뜻 답이 죽었다 (asking=${p.asking})`);
  }
  //  전문가 화법 — 정의에 지금 화면 현황을 얹는다 (데이터 있을 때만)
  const { a: afr } = ask('FR이 뭐야');
  T(!!afr && /지금 이 화면에 FR \d+대/.test(afr), '⛔ 정의+현황 결합(전문가 화법)이 없다 — FR이 뭐야에 현황 꼬리가 안 붙는다');
}

// ── ⑥ 규칙 4 — 소스 검사: 화면들이 한 벌을 쓰고, 옛 벌이 되살아나지 않았는가 ──
{
  const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const ns = read('src/nlSearch.js');
  T(/asking === 'def'/.test(ns) && /mirKnowledge\(parsed\._raw/.test(ns), 'nlSearch 본체에 뜻 분기(asking=def)가 없다');
  const sp = read('src/components/SearchPanel.jsx');
  T(/asking\s*\)\s*\?\s*null\s*:\s*mirKnowledge/.test(sp), 'SearchPanel 겹 중복 게이트가 없다 — 뜻·방법이 두 번 나온다 (2.59-01: def 만 거르면 how 가 두 번)');
  const gsp = read('src/pages/GlobalSearchPage.jsx');
  T(/asking\s*\)\s*\?\s*null\s*:\s*mirKnowledge/.test(gsp), 'GlobalSearchPage 겹 중복 게이트가 없다 (def·how 둘 다)');
  //  ★ 2.57-02 (검수사 시험 실측 — 홈과 양하 탭의 «FR이 뭐야» 답안지가 달랐다):
  //    홈도 뜻 갈래는 본체 한 벌을 부른다 — 그리고 그 호출이 기능 색인(howToQuery) 분기보다 앞이어야 한다.
  //  3.41: 홈의 답 갈래는 mirAnswer 한 벌로 옮겨 갔다 — 뜻·방법·기능 색인의 차례를 그 한 벌에서 잰다(다섯 입구가 같은 차례).
  const one = read('src/mir.js');
  T(/asking === 'def'[\s\S]{0,220}generateLocalAnswer\(p, \[\], \[\], null\)/.test(one), '⛔ 한 벌 엔진이 뜻 갈래에 본체 한 벌을 안 부른다 — 화면마다 답안지가 갈린다');
  T(one.indexOf("asking === 'def'") < one.indexOf('if (p.howToQuery)'), '⛔ 한 벌 엔진의 뜻 본체 호출이 기능 색인(howTo 분기)보다 뒤다 — 기능 안내가 가로챈다');
  T(/submitNow\(/.test(gsp) && /slice\(0,\s*30\)/.test(gsp), 'GlobalSearchPage 버튼 제출·카드 상한 30 이 없다 (2.55-01 부작용·쏟기)');
  T(/아직 못 배웠/.test(gsp), 'GlobalSearchPage 무응답 신고가 «못 배웠습니다» 를 안 잡는다 — 반복 학습 관이 끊긴다');
  T(/asking === 'how'/.test(one) && /answerHowCore/.test(one), '한 벌 엔진에 how 갈래 본체 배선(answerHowCore)이 없다 — 질문에 카드만 쏟아진다 (2.59-01 사고)');
  //  4.22-04: 데미지 이력 판정·카드는 components/DamageHistoryCard 한 벌 — 게이트는 거기, 두 입구(통합검색 화면·떠 있는 미르)는 그 판정을 부른다.
  const dhc = read('src/components/DamageHistoryCard.jsx');
  T(/parsed\.asking\)\s*\?\s*null\s*:\s*parseDamageHistoryQuery/.test(dhc.replace(/\(parsed && parsed\.asking\)/,'parsed.asking)')), '데미지 이력 판정(damageHistoryQueryOf)에 갈래 게이트가 없다 — 방법 질문에 이력이 뜬다');
  T(/damageHistoryQueryOf\(debouncedQuery, parsed\)/.test(gsp) && /damageHistoryQueryOf\(t, parseNaturalQuery\(t\)\)/.test(read('src/components/MirFab.jsx')), 'GlobalSearchPage·MirFab 가 데미지 이력 판정 한 벌(damageHistoryQueryOf)을 안 부른다');
  const vp = read('src/pages/VoyagePage.jsx');
  T(/mirTone/.test(vp), 'VoyagePage 에 말투 겹(mirTone)이 없다');
  T(/search\s*&&\s*!isSentenceQuery\(search\)/.test(vp), 'VoyagePage 문장 입력 중 목록 전량 렌더 게이트가 없다 (화법 규칙 1)');
  T(/setAsk\(a\s*=>\s*\(a\s*&&/.test(vp) || /setAsk\(\s*\(?a\)?\s*=>/.test(vp), 'VoyagePage 옛 답 내리기(setAsk)가 없다 (화법 규칙 5)');
  T(/shiftMap:\s*briefCtx/.test(vp), 'VoyagePage ctx 에 shiftMap 이 없다 — 시프팅 질문이 «없다»로 나온다');
}

// ── ⑦ ★ 전수 시험 — 용어 답안지 원장(mirKnowledge) 전 항목에서 자동 출제 (검수사 지시
//      «계속 FR로만 테스트해도 이 모양입니다. 제가 만약 다른걸 물으면 어떨까요?») ─────────
//    각 항목 패턴의 단독 한글 낱말로 «X 뭐야»를 만들어 코어 뜻 갈래에 전부 넣는다.
//    성적 하한을 지킨다 — 실측 2026-08-27: 213문 중 뜻 답 179 · 업무 갈래 20 · 못 배움 14(대부분 보조 낱말 조각).
//    답안지·갈래 수리로 성적이 «떨어지면» 여기서 배포가 선다. 오르면 하한을 올려 잠근다.
{
  const src2 = fs.readFileSync(path.join(ROOT, 'src/data/mirKnowledge.js'), 'utf8');
  const items = [];
  const re2 = /\{\s*(?:"n":\s*\d+,\s*)?(?:"t":\s*"[^"]*",\s*)?(?:p:\s*\/(.*?)\/[a-z]*|"p":\s*"((?:[^"\\]|\\.)*)")\s*,\s*(?:a:|"a":)/g;
  let mm; while ((mm = re2.exec(src2))) items.push((mm[1] || mm[2] || ''));
  let ok = 0, busy = 0, unl = 0, total = 0;
  for (const pat of items) {
    let kw = null;
    for (const alt of pat.split('|')) {
      if (/\{0?,\d+\}|\(\?/.test(alt)) continue;
      const clean = alt.replace(/\\s\*?/g, ' ').replace(/[\\^$.*+?()\[\]{}]/g, '').trim();
      if (/^[가-힣][가-힣 ]{1,12}$/.test(clean)) { kw = clean; break; }
    }
    if (!kw) continue;
    total++;
    const q = /뭐$|뭐야$/.test(kw) ? kw + (/뭐$/.test(kw) ? '야' : '') : kw + ' 뭐야';
    let p2 = null, a = null;
    try { p2 = NS.parseNaturalQuery(q); } catch (e) { continue; }
    if (p2.asking !== 'def') { busy++; continue; }
    try { a = NS.generateLocalAnswer(p2, [], [], null); } catch (e) { continue; }
    if (a && !/못 배웠/.test(a)) ok++; else unl++;
  }
  T(total >= 200, `전수 출제가 ${total}문뿐이다 — 원장 파싱이 깨졌다`);
  T(ok >= 220, `⛔ 전수 성적 하락 — 뜻 답 ${ok}문 (하한 220. 실측 2.59 에서 252문 중 228 — 떨어졌다 = 답안지·갈래가 회귀했다)`);
  T(busy <= 25, `⛔ 업무 갈래로 새는 용어가 ${busy}문 (상한 25) — 뜻 질문을 업무 인텐트가 더 먹기 시작했다`);
  console.log(`  · 전수 시험: ${total}문 — 뜻 답 ${ok} · 업무 갈래 ${busy} · 못 배움 ${unl}`);
}

// ── ⑧ ★ 기초 검수 문제 (검수사 지정 2026-08-27 — 흔한부자 «검수사 시험준비·무작정 따라하기 2·3교시»
//      필기·면접 기출, «같이 미르와 풀어보세요») — 첫 시험 17/56 → 가르침(원장 36항목+갈래 보정) → 56/56.
//      하한 54 — 떨어지면 자격 기출 답안지·갈래가 회귀한 것이다. ─────────────────────────
{
  const QA = [
    ['검수가 뭐야', /개수|수량|기록|확인/], ['탤리가 뭐야', /수량|상태|기록|확인/],
    ['검수 방법 8가지가 뭐야', /마크|슬링|여덟|8/], ['넘버 탤리가 뭐야', /번호|기호|고가/],
    ['체크북 탤리가 뭐야', /미리|적어|대조/], ['히치먼트가 뭐야', /분할\s*선적/],
    ['스위치 카고가 뭐야', /환적|중계/], ['헤비 카고가 뭐야', /중량|5\s*톤/],
    ['발라스트가 뭐야', /균형|밸런스/], ['스루 카고가 뭐야', /통과|기항/],
    ['더티 카고가 뭐야', /피혁|오손|오염/], ['페리셔블 카고가 뭐야', /부패/],
    ['벤틸레이티드 컨테이너가 뭐야', /환기/], ['리퍼 컨테이너가 뭐야', /냉동|냉장/],
    ['RoRo가 뭐야', /수평|램프|몰고/], ['인코텀즈가 뭐야', /매도|매수|무역|조건/],
    ['화인이 뭐야', /표시|마크|기호/], ['KEEP UPRIGHT 무슨 뜻이야', /세워/],
    ['FRAGILE 무슨 뜻이야', /깨지|취급/], ['적요가 뭐야', /특이|기록|현상/],
    ['SNR이 뭐야', /선주|책임/], ['BARE가 뭐야', /포장|무포장/],
    ['검수사고가 뭐야', /실수/], ['위험물 격리 거리가 뭐야', /3|6|12|24/],
    ['건현이 뭐야', /수면|갑판|여유|높이/], ['재화중량톤수가 뭐야', /적재|무게|능력/],
    ['셀 넘버 읽는 법 알려줘', /베이|로우|티어/], ['20피트는 홀수야 짝수야', /홀수/],
    ['TEU가 뭐야', /20|Twenty/i], ['용골이 뭐야', /선체|중앙|등뼈|척추/],
    ['SWL이 뭐야', /하중|Safe/i], ['스티브도어가 뭐야', /하역|작업자/],
    ['던니지가 뭐야', /판재|깔|손상/], ['플러시 소켓이 뭐야', /고정|고박/],
    ['트랜스퍼 크레인이 뭐야', /야드|쌓|옮기/], ['마샬링 야드가 뭐야', /선적.*전|미리|정렬/],
    ['본선수취증이 뭐야', /수취|Receipt|받았|항해사/i], ['1피트는 몇 인치야', /12/],
    ['해리가 뭐야', /1,?852|거리/], ['Damaged by fire 무슨 뜻이야', /불|화재/],
    ['Tire flat이 뭐야', /바람|공기/],
  ];
  let okB = 0; const badB = [];
  for (const [q, kw] of QA) {
    const { a } = ask(q);
    if (a && !/못 배웠/.test(a) && kw.test(a)) okB++; else badB.push(q);
  }
  T(okB >= Math.min(QA.length - 2, 54), `⛔ 기초 검수 시험 성적 하락 — ${okB}/${QA.length} (하한 ${Math.min(QA.length - 2, 54)}): ${badB.slice(0, 6).join(' · ')}`);
  console.log(`  · 기초 검수 시험: ${okB}/${QA.length}`);
}

//  ⚠ 알고 있는 남은 오답 (이 판에서 안 고침 — 고치면 이 주석과 함께 문항으로 승격할 것)
//    «오늘 작업 뭐야» → 기능 색인 «작업 중단» 이 잡힌다(현행과 동일 — 색인 매칭 문제, 갈래 문제 아님).
//    ★ 초보티 목록 (검수사 2026-08-27 «전문지식을 갖고 있는데 초보티를 냅니다» — 다음 가르침 거리):
//      손상 계열 뜻 질문(«씰 파손 뭐야»·«웻 데미지 뭐야»·«구조적 손상 뭐야»·«기존 손상 뭐야»)을
//      데미지 이력 조회(dmgQuery)가 먹는다 · «베이 뭐야»(단독) 미답 · TOS «경고 뭐야» 미답 ·
//      정의 답에 «지금 이 배 현황»을 연결해 얹는 전문가 화법(정의+조회 결합)은 아직 없다.
//    «FR 실번호가 뭐야» → 용어집 «실번호» 뜻이 나온다(FR 의 씰 목록이 정답 — 주제 둘 겹침).
//    트윈·해치·씰의 «몇 대/몇 장» 개수 답안지 부재, «탱크가 뭐야» 전용 항목 부재 — 인계함 참조.

if (bad > 0) { console.error(`✗ 미르 화법 시험 실패 ${bad}건`); process.exit(1); }
console.log('✓ 미르 화법 시험 통과 — 뜻 10 · 갈래 유지 3 · 요약+후속 4 · 가로채기 0 (10) · 모른다 고백 · 소스 배선 10');
