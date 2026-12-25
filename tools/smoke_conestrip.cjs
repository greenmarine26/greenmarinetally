// 콘앱 위 고정 띠·카드 접기(2.38) 연막검사 — 소스에서 CT 블록을 **그대로** 꺼내 ctRender 를 돌려 화면 글을 본다.
//
// 왜 있는가.
//   2.38 이 고친 둘은 «계산»이 아니라 **화면에 남는 글자**다. 계산 검사(smoke_conetiming)로는 안 걸린다.
//     ① 띠에서 베이 번호가 «…»로 잘렸다 — 동방은 호기가 없어 c.eq 자체가 «베이 18»이라 «베이 18 베이02»로 겹쳤고,
//        CSS 가 왼쪽만 줄이게 돼 있어 정작 중요한 베이 번호가 사라졌다(검수사 폰 실화면).
//     ② 멈춘 호기 카드 13장이 지금 도는 것과 같은 크기로 서서 화면을 먹었다.
//   ⇒ 다음 클로드가 CSS 한 줄을 되돌리거나 접기를 지우면 여기서 선다.
//
// 쓰는 법:  node tools/smoke_conestrip.cjs
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.resolve(__dirname, '..', 'public', 'cone.html');
const html = fs.readFileSync(SRC, 'utf8');
let bad = 0; const T = (ok, why) => { console.log((ok ? '  ✓ ' : '  ✗ ') + why); if (!ok) bad++; };

console.log('콘앱 신호 카드·지나간 베이 접기 (2.38 → 3.13)');

// ── 1. CSS — 베이 번호는 잘리지 않는다 (3.13: 위 고정 띠 → 신호 탭 호기 카드) ────────
//  카드 첫 줄이 «N호기 · 베이 NN», 둘째 줄이 할 일이다. 띠 시절의 뜻(베이 번호가 «…»로 사라지지 않는다)을 카드 첫 줄에서 지킨다.
const css1 = /\.cx-card \.c1\{([^}]*)\}/.exec(html);
T(!!css1 && /white-space:\s*nowrap/.test(css1[1]), '카드 첫 줄(베이)은 한 줄이다 — nowrap');
T(!/class="ct-strip"|ctStrip\(/.test(html), '위 고정 띠는 없다(카드와 두 벌이 되지 않는다)');
T(/\.ct-old\{/.test(html) && /\.ct-old > summary\{/.test(html), '접기 상자 CSS(.ct-old · summary)가 있다');
T(/\.ct-old > summary\{[^}]*min-height:\s*44px/.test(html), '접기 손잡이가 장갑 낀 손에 맞는다(44px)');

// ── 2. ctRender 를 실제로 돌린다 ──────────────────────────────────────
const ct = html.match(/const CT = \{[\s\S]*?\nfunction ctCountLine\([\s\S]*?\n\}\n/);
if (ct) ct[0] = (html.match(/function coneSize\(iso, tp\)\{[\s\S]*?\n\}\n/) || [''])[0] + ct[0];   // 4.88 / ConeOne 2.78: 행 크기는 coneSize(규격 길이 한 벌) — 같이 꺼낸다
const rnd = html.match(/\nfunction ctDoneHtml\(r\)[\s\S]*?\n  el\.innerHTML = html;[\s\S]*?\n\}\n/);
T(!!ct && !!rnd, 'CT 블록과 ctRender 를 소스에서 꺼냈다(베껴 적지 않는다)');
if (!ct || !rnd) { console.log('✗ 띠·접기 연막검사 실패'); process.exit(1); }

const NOW = Date.now();
function fakeEl(id) {
  return { id, innerHTML: '', hidden: false, offsetHeight: 30, style: { setProperty: () => {} },
           className: '', querySelector: () => null, addEventListener: () => {} };
}
function render(cranes, opts) {
  opts = opts || {};
  const card = fakeEl('ct-card');
  const ctx = {
    console: { warn: () => {}, log: () => {} }, Date, Math, Set, Map, Object, Array, String, Number, parseInt, JSON, RegExp,
    setInterval: () => 1, clearInterval: () => {},
    document: { addEventListener: () => {}, createElement: () => fakeEl(''), querySelector: () => null,
      getElementById: (id) => (id === 'ct-card' ? card : null),
      documentElement: { style: { setProperty: () => {} } } },
    window: {}, state: { shipType: 'container', disch: { ediRows: [] }, stow: { ediRows: [] } },
    fbFetch: async () => ({ ok: false, status: 0 }), ensureConeBayDict: async () => {},
  };
  vm.createContext(ctx);
  vm.runInContext(ct[0] + '\n' + rnd[0] + '\nthis.__CT = CT; this.__render = ctRender;', ctx, { filename: 'cone.html' });
  ctx.__CT.key = 'X_1N'; ctx.__CT.pier = 'PCTC'; ctx.__CT.at = NOW; ctx.__CT.vsl = 'TEST';
  ctx.__CT._oldOpen = !!opts.open;
  vm.runInContext('ctCompute = () => (' + JSON.stringify({
    cranes, count: { discharge: { n: 0, byEq: {}, deck: 0, deck1: 0, hold: 0, hold0: 0, holdB: 0, holdCones: 0 },
                     loading: { n: 0, byEq: {}, deck: 0, deck1: 0, hold: 0, hold0: 0, holdB: 0, holdCones: 0 } },
    lastAt: NOW, noPos: 0, finished: false, done: { discharge: 0, loading: 0 }, total: { discharge: 0, loading: 0 },
  }) + ');', ctx);
  ctx.__render();
  return { card: card.innerHTML };
}
const crane = (o) => Object.assign({ eq: '1호기', mode: 'discharge', bay: 2, tier: 84, row: '01', at: NOW, cn: 'TEST1234567',
  src: 'term', cls: 'act', sig: '데크 2단(84) 내리는 중 — 데크콘 빼기', sub: '베이 02 · 01열', filled: 0, p1: 0, t1: 82,
  rows1: [], tiers: {}, pair: 2, stale: false, n: 14, size: '20', below: true, holdCone: 1 }, o);

// ── 3. 신호 카드 첫 줄 — 베이 번호가 살아 있다 ──────────────────────────
const line1 = (cranes) => {
  const ctx = { console: { warn() {}, log() {} }, Date, Math, Set, Map, Object, Array, String, Number, parseInt, JSON, RegExp,
    setInterval: () => 1, clearInterval() {}, document: { addEventListener() {}, getElementById: () => null }, window: {}, state: {} };
  vm.createContext(ctx);
  vm.runInContext(ct[0] + '\nthis.__f = (cs, now) => cxCardList(cs).map(c => cxCard(c, now, "container").line1);', ctx);
  return ctx.__f(cranes, NOW);
};
const pctc = line1([crane({ eq: '1호기', bay: 2 })]);
T(pctc.length === 1 && pctc[0] === '1호기 · 베이 02', 'PCTC — «1호기 · 베이 02»: ' + pctc[0]);
const pnct = line1([crane({ eq: '베이 18', bay: 18 })]);
T(pnct[0] === '베이 18', '★ 동방 — 베이를 두 번 안 쓴다: ' + pnct[0]);
//  ★ 감사 2026-09-07 — 한 갱은 짝 베이 둘(24+25)을 함께 한다. «마지막 컨의 베이»를 쓰면
//    30초마다 24↔25 로 흔들린다. 갱 이름(ctPair 로 고정)을 그대로 써야 한다.
const wob = line1([crane({ eq: '베이 24', bay: 25 })]);
T(wob[0] === '베이 24', '★ 갱이 짝 베이 둘을 해도 번호가 안 흔들린다: ' + wob[0]);

// ── 4. 카드 — 지나간 베이는 접힌다 ────────────────────────────────────
const mixed = render([crane({ eq: '1호기', bay: 2, stale: false }),
                      crane({ eq: '2호기', bay: 18, stale: true, at: NOW - 40 * 60000, cls: 'keep', sig: '40분째 기록 없음' }),
                      crane({ eq: '3호기', bay: 20, stale: true, at: NOW - 85 * 60000, cls: 'keep', sig: '85분째 기록 없음' })]).card;
const OLD = '<details class="ct-old"';   // 3.13: «작업 순서»도 접는 상자라 지나간 베이 상자만 갈라 본다
const before = mixed.split(OLD)[0], inside = (mixed.split(OLD)[1] || '');
T(/<details class="ct-old"/.test(mixed), '멈춘 호기가 접기 상자에 들어간다');
T(/1호기/.test(before) && !/1호기/.test(inside), '지금 도는 1호기는 접히지 않는다');
T(!/2호기|3호기/.test(before) && /2호기/.test(inside) && /3호기/.test(inside), '멈춘 2·3호기는 접힌다');
T(/지나간 베이 2곳/.test(mixed) && /베이 18 · 20/.test(mixed),
  '접힌 채로도 어느 베이였는지 보인다 — ' + ((/<summary>(지나간[^<]*)</.exec(mixed) || [])[1] || ''));

// ── 5. 다 멈춘 때 — 화면이 비지 않는다 ────────────────────────────────
const allStale = render([crane({ eq: '1호기', bay: 2, stale: true, at: NOW - 40 * 60000 }),
                         crane({ eq: '2호기', bay: 18, stale: true, at: NOW - 85 * 60000 })]).card;
const b2 = allStale.split(OLD)[0];
T(/1호기/.test(b2), '★ 다 멈춰도 가장 최근 하나는 펼쳐 둔다(빈 화면 금지)');
T(/지나간 베이 1곳/.test(allStale), '나머지만 접힌다');

// ── 6. 펼침 상태를 기억한다 ───────────────────────────────────────────
const opened = render([crane({ stale: false }), crane({ eq: '2호기', bay: 18, stale: true, at: NOW - 40 * 60000 })], { open: true }).card;
T(/<details class="ct-old" open>/.test(opened), '펼쳐 뒀으면 30초 갱신 뒤에도 펼쳐진다(CT._oldOpen)');
T(/_oldOpen:false/.test(html) && /CT\._oldOpen = _d\.open/.test(html), '펼침 상태가 CT 에 붙어 있고 toggle 로 갱신된다');

// ── 6-b. 요약이 길어도 한 줄이다 (감사 — 13곳이면 116자라 폰에서 세 줄이 됐다) ──
const many = render([crane({ eq: '1호기', bay: 2, stale: false })].concat(
  [4, 6, 8, 10, 12, 14, 16, 18].map((b, i) => crane({ eq: (i + 2) + '호기', bay: b, stale: true, at: NOW - (30 + i) * 60000 })))).card;
const sm = (/<summary>(지나간[^<]*)</.exec(many) || [])[1] || '';
T(/외 5곳/.test(sm) && sm.length <= 40, '★ 접힌 곳이 많으면 셋까지만 적고 «외 N곳»으로 줄인다(' + sm.length + '자) — ' + sm);
T(/\.ct-old > summary\{[^}]*white-space:\s*nowrap/.test(html) && /\.ct-old > summary\{[^}]*text-overflow:\s*ellipsis/.test(html),
  '요약 줄은 CSS 로도 한 줄에 묶인다');
T(/\.cx-card\{[^}]*overflow:\s*hidden/.test(html), '카드 글이 넘쳐도 이웃 카드를 침범하지 않는다');

// ── 7. 살아있는 호기만 있으면 접기 상자가 아예 없다 ───────────────────
const liveOnly = render([crane({ stale: false })]).card;
T(!/<details class="ct-old"/.test(liveOnly), '접을 것이 없으면 상자를 안 만든다');

console.log(bad ? `✗ 띠·접기 연막검사 실패 ${bad}건` : '✓ 콘앱 위 띠·카드 접기 연막검사 통과');
process.exit(bad ? 1 : 0);
