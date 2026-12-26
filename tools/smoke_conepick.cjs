// 콘앱 선박 선택 접기 연막검사 — ConeOne 2.4 (검수사 지시 2026-08-29)
//   *«선박을 선택하면 그선박위주로 나와야 하는데 그 자료를 볼려면 다른 선박들을 다 위로 스크롤 해야
//     맨밑쪽에서 볼수가 있습니다»* · *«다른 선박을 볼려면 선박선택화면을 클릭하면 볼수있게»*
//
//   ⛔ 「코드가 그럴듯하다」로 끝내지 않는다 — 목록을 그리는 규칙을 **실제로 돌려** 카드 수를 센다.
const path = require('path');
const fs = require('fs');

(() => {
  let fail = 0;
  const ok = (c, m) => { console.log((c ? '  PASS ' : '  FAIL ') + m); if (!c) fail++; };
  const src = fs.readFileSync(path.resolve('public/cone.html'), 'utf8');

  console.log('[1] 배선');
  //  3.13: 목록은 «배 고르는 판»에만 있다. 2.4 의 뜻(고른 배만 남는다 · 눌러서 다른 배)은 판 닫기/머리 단추가 지킨다.
  ok(/P\.pick\.hidden = !\(state\.voyPickOpen \|\| !state\.voyageKey\);/.test(src), '배를 골랐으면 목록 판이 닫혀 있다');
  ok(/colA=P\.pick|const colA=P\.pick/.test(src), '작업 목록은 고르는 판 안에만 그린다');
  ok(/id="voyPickOpen"/.test(src) && (src.match(/id="voyPickOpen"/g) || []).length === 1, '머리의 배 이름 단추(하나)가 있다');
  ok(/e\.target\.closest\('#voyPickOpen'\)\)\{ state\.voyPickOpen=true;/.test(src), '배 이름을 누르면 목록이 펼쳐진다(검수사 «선박선택화면을 클릭하면»)');
  ok(/state\.voyPickOpen=false;/.test(src), '배를 고르면 다시 닫힌다');
  ok(/id="cxPickX"/.test(src), '고른 배가 있으면 판을 그냥 닫을 수 있다(✕)');
  //  ⚠ 버전을 숫자로 박지 않는다 — 다음 판마다 이 검사가 막힌다(2.5 올릴 때 실제로 걸렸다).
  //    이 기능이 들어간 2.4 **이상**이면 통과. 폰 캐시 갱신은 build.sh 가 __CONEV 로 처리한다.
  {
    //  ⚠ 2026-08-29: 빌드 번호(-01)를 안 받아 «2.9-01» 에서 통째로 막혔다.
    //     버그픽스마다 이 검사가 배포를 막는다 — 접미는 있어도 되고 없어도 된다.
    const m = src.match(/window\.__CONEV='ConeOne (\d+)\.(\d+)(?:-\d+)?'/);
    const okv = !!m && (Number(m[1]) > 2 || (Number(m[1]) === 2 && Number(m[2]) >= 4));
    ok(okv, `콘앱 버전이 2.4 이상 (${m ? m[1] + '.' + m[2] : '못 읽음'})`);
  }

  console.log('[1-B] 2.6~2.7 — 콘 계산과 시프팅의 관계를 화면이 말하는가');
  //   검수사 물음 «콘앱에 콘 계산도 시프팅 갯수도 포함되는게 맞는지요» → 맞다.
  //   2.6 은 «빠졌다»고 알리기만 했고, **2.7 이 실제로 합쳤다.** 화면은 그 사실을 말해야 한다.
  ok(/function computeConeShiftInfo\(\)/.test(src), '시프팅 요약 함수가 있다');
  ok(/window\.__coneShiftInfo = computeConeShiftInfo\(\);/.test(src), '계산 결과를 그릴 때 요약을 채운다');
  //  ⚠ 2.7 에서 «안 들어갔다» → «포함됐다» 로 바뀌었다. 낡은 문구를 그대로 검사하면 여기서 막힌다.
  //    (2.6 은 계산 엔진을 안 건드리고 안내만 했고, 2.7 이 실제로 합쳤다.)
  ok(/다시 싣는 자리는 갑판/.test(src), '다시 놓는 자리(갑판/홀드)를 알려 준다');
  ok(/berthShift: _(v|sh)\.berthShift/.test(src) && (src.match(/berthShift: _(v|sh)\.berthShift/g) || []).length >= 2,   // 4.13: 카고플랜은 새로 읽은 값(_sh)
     '요약도 배정표 정본을 쓴다(카고플랜과 같은 수를 말한다)');

  console.log('[1-C] 2.7 — 시프팅이 내림·실음 **양쪽에** 들어가는가');
  //   검수사 확정 «콘앱 양하는 279+95 선적은 213+95 양하374/선적308개로 기록되어야 맞는데»
  //   근거 «콘앱은 양하분인지 선적분인지 구분 하지 않습니다. 내리고 실고 두가지뿐이지요»
  ok(/내리는 것 = 평택 양하\(POD 평택\) \+ \*\*시프팅\*\*/.test(src), '규칙이 주석에 못 박혀 있다(내림=평택양하+시프팅)');
  ok(/sd\.ediRows\.push\(Object\.assign\(\{\}, row, \{ _shift:true \}\)\)/.test(src),
     '시프팅 컨을 ediRows 에 합친다(콘 계산이 자리째 센다)');
  ok(/if\(have\.has\(cn\)\) continue;/.test(src), '이미 있으면 두 번 세지 않는다');
  ok(/if\(!row \|\| row\.bay==null \|\| row\.tier==null\) continue;/.test(src), '자리 없는 것은 안 넣는다(자리를 지어내지 않는다)');
  ok(/const nD=_add\(state\.disch,_dAll,'양하'\), nL=_add\(state\.stow,_lAll,'선적'\);/.test(src),
     '양하는 «내린 자리(from)» · 선적은 «실은 자리(to)» 로 각각 합친다');
  ok(/포함<\/span>돼 있습니다/.test(src), '결과 화면이 «포함됐다»고 말한다(2.6 의 «안 들어갔다»를 갱신)');
  // 5.82: 상태줄의 대수가 검수앱 홈 대수(시프팅 따로)가 되어 «평택 A + 시프팅 B» 에서 «N/N · 시프팅 B 따로» 로 뜻이 바뀌었다.
  ok(/시프팅 \$\{_sa\.disch\} 따로/.test(src) && /시프팅 \$\{_sa\.stow\} 따로/.test(src), '상태줄이 «시프팅 95 따로» 로 내역을 밝힌다');

  console.log('[1-D] 이중 계산이 없는가 — 콘앱이 합친 것이 카고플랜에 또 더해지지 않는다');
  //   콘앱은 콘 계산용 `ediRows` 에 시프팅을 합친다(2.7). 카고플랜은 **`ediRowsAll`(전체)** 를 넘기므로
  //   서로 다른 배열이다. 게다가 카고플랜의 평택분 카운트(matchPodC)는 pod/pol 평택으로 세니
  //   통과화물인 시프팅은 애초에 안 걸린다 — «양하 279 · 쉬프팅 95 · 작업분 374» 가 그대로 나온다.
  //   ⚠ 여기가 깨지면 화면이 «양하 374 · 쉬프팅 95 · 작업분 469» 로 두 번 센다.
  ok(/const rows = sd && \(sd\.ediRowsAll && sd\.ediRowsAll\.length \? sd\.ediRowsAll : sd\.ediRows\);/.test(src),
     '콘앱 카고플랜은 ediRowsAll(전체)을 넘긴다 — 합친 ediRows 가 아니다');
  {
    const cpv2 = fs.readFileSync(path.resolve('src/components/PrintableCargoPlanV2.jsx'), 'utf8');
    ok(/const _ptkCount = \(containers \|\| \[\]\)\.filter\(\(c\) => c && matchPodC\(c\)\)\.length;/.test(cpv2),
       '카고플랜 평택분은 matchPodC(pod/pol 평택)로만 센다 — 시프팅은 안 걸린다');
    // 4.48-03: 작업분은 _workN(= 평택분 + 시프팅 − 양하분이면서 예보 칸) — 본선 잔류 예보 칸을 두 번 세지 않는다.
    ok(/const _workN = _ptkCount \+ shiftCount - _keepPtkN;/.test(cpv2) && /작업분 \{_workN\}/.test(cpv2), '검수앱 문구는 «작업분»(검수사 확정)');
  }

  console.log('[2] 실제로 그려 센다 — 15척에서 몇 장이 그려지는가');
  //   화면의 목록 그리는 소스 토막(작업 중 가르기 → 카드 루프)과 판을 여는 식을 그대로 꺼내 돌린다.
  const loop = src.match(/const _busy = v =>[\s\S]*?listHtml\+='<\/div>';/);
  const openExpr = src.match(/P\.pick\.hidden = !\((.*)\);/);
  const ended = src.match(/function cxEnded\(v\)\{[\s\S]*?\n\}/);
  ok(!!(loop && openExpr && ended), '목록 그리는 토막·판 여는 식·끝난 배 판정을 소스에서 꺼냈다');
  if (loop && openExpr && ended) {
    const voyages = [...Array(15)].map((_, i) => ({ key: `SHIP${i}_100${i}E`, vsl: `SHIP${i}`, hasD: true, noEdi: i >= 13, planDate: '', ediD: 1, ediL: 1 }));
    const draw = (state) => {
      const html = new Function('state', '_planMs', '_planEnd', '_pfShort', ended[0] + '\nlet listHtml="";\n' + loop[0] + '\nreturn listHtml;')(state, () => null, () => null, (x) => x);
      const shown = !(!new Function('state', 'return !(' + openExpr[1] + ');')(state));
      return { n: (html.match(/data-vk="/g) || []).length, hidden: shown, html };
    };
    const a0 = draw({ voyages, voyageKey: null, voyPickOpen: false, pilotForecast: {} });
    ok(!a0.hidden && a0.n === 15, `아직 안 골랐으면 판이 열리고 15장 전부 (${a0.n})`);
    ok(/EDI 없는 배 2척/.test(a0.html), 'EDI 없는 배 2척은 아래로 접는다');
    const a1 = draw({ voyages, voyageKey: 'SHIP7_1007E', voyPickOpen: false, pilotForecast: {} });
    ok(a1.hidden, '골랐으면 판이 닫혀 14장을 굴리지 않는다');
    const a2 = draw({ voyages, voyageKey: 'SHIP7_1007E', voyPickOpen: true, pilotForecast: {} });
    ok(!a2.hidden && a2.n === 15 && (a2.html.match(/voy-item sel/g) || []).length === 1, `머리 단추를 누르면 다시 15장 · 고른 배 하나만 표시 (${a2.n})`);
  }
  ok(/const cur=\(state\.voyages\|\|\[\]\)\.find\(x=>x\.key===L\.k\);[\s\S]{0,160}cxDropShip\(\)/.test(src), '기억한 배가 목록에 없으면 고르는 판으로 — 빈 화면이 되지 않는다');

  console.log('[3] 대수 재현 — MCSC 633N 모양에서 374 / 308 이 되는가');
  {
    //   실측 2026-08-29: 평택 양하 279 · 평택 선적 213 · 시프팅 95(전부 자리 있음)
    const mkRows = (n, tag) => [...Array(n)].map((_, i) => ({ cn: `${tag}${String(1000000 + i)}`, bay: '22', tier: '82' }));
    const ptkD = mkRows(279, 'PTKD'), ptkL = mkRows(213, 'PTKL');
    const shiftCns = [...Array(95)].map((_, i) => `SHFT${String(1000000 + i)}`);
    const dAll = {}, lAll = {};
    for (const cn of shiftCns) { dAll[cn] = { cn, bay: '18', tier: '90' }; lAll[cn] = { cn, bay: '34', tier: '84' }; }
    const add = (rows, allMap) => {
      const have = new Set(rows.map(r => r.cn));
      let n = 0;
      for (const cn of shiftCns) {
        if (have.has(cn)) continue;
        const row = allMap[cn];
        if (!row || row.bay == null || row.tier == null) continue;
        rows.push({ ...row, _shift: true }); n++;
      }
      return n;
    };
    const nD = add(ptkD, dAll), nL = add(ptkL, lAll);
    ok(ptkD.length === 374 && nD === 95, `내림 279 + 시프팅 95 = ${ptkD.length} (더한 ${nD})`);
    ok(ptkL.length === 308 && nL === 95, `실음 213 + 시프팅 95 = ${ptkL.length} (더한 ${nL})`);
    //  두 번 돌려도 늘지 않는다(중복 방지)
    const again = add(ptkD, dAll);
    ok(again === 0 && ptkD.length === 374, `다시 합쳐도 그대로 374 (더한 ${again})`);
  }

  console.log(fail ? `\n✗ 실패 ${fail}건` : '\n✓ 전부 통과');
  process.exit(fail ? 1 : 0);
})();
