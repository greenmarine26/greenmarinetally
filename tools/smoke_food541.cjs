// 5.41 연막검사 — 맛집 수첩 «수정». ① 입력 꼴·저장 꼴·영업시간 미리보기(foodSpots.js 순수 함수, 실데이터 고정본 50곳) ② 진짜 firebase.js 의 fbEditFoodSpot 을 메모리 DB(시험장 memfb)에 붙여 PATCH 가 다른 칸을 지우지 않는지 ③ FoodPage 를 jsdom 에 그려 [✏ 수정] 창을 실제로 누른다 ④ 버전·매뉴얼·APP_NOTE.
//   실행 — node tools/smoke_food541.cjs <repoRoot> [--bundle-out <파일>]. 실패하면 빌드를 세운다. 번들이 안 되면 그것도 실패다(건너뜀 없음). 실 Firebase 에는 닿지 않는다.
const { verGe, curVer } = require('./verGe.cjs');   // 판 번호 견주기 한 벌
process.env.TZ = 'Asia/Seoul';
const path = require('path');
const fs = require('fs');
const root = path.resolve(process.argv[2] || process.cwd());
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const noCmt = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');
let n = 0, bad = 0;
const ok = (c, m, d) => { n++; console.log((c ? '  PASS ' : '  FAIL ') + m + (!c && d !== undefined ? ' — ' + (typeof d === 'string' ? d : JSON.stringify(d)) : '')); if (!c) bad++; };

const esb = require(path.join(root, 'node_modules/esbuild'));
const FIX = JSON.parse(rd('tools/fixtures/food539_foodSpots.json'));
const spots = Object.entries(FIX).filter(([k, v]) => !k.startsWith('_') && v && typeof v === 'object').map(([id, s]) => ({ ...s, id }));
const by = (name) => spots.find((s) => s.name === name);
const at = (y, mo, d, h, mi) => new Date(y, mo - 1, d, h, mi);
const NOW = at(2026, 12, 5, 13, 2);   // 고정본을 뜬 시각(토요일 13:02 KST) — 5.40 연막과 같은 «지금»
const EDIT_AT = at(2026, 12, 6, 7, 15).getTime();
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

(async () => {
  // ───────────────────────── ① 순수 함수
  const out = esb.buildSync({ entryPoints: [path.join(root, 'src/foodSpots.js')], bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'error' });
  const mod = { exports: {} }; new Function('module', 'exports', 'require', out.outputFiles[0].text)(mod, mod.exports, require);
  const F = mod.exports;

  console.log('[1] 값 칸 · 입력 꼴');
  ok(same(['12,000', '12000', '12,000원', ' 9000 ', '1,500'].map(F.foodPriceIn), [12000, 12000, 12000, 9000, 1500]), '값 «12,000»·«12000»·«12,000원»은 숫자로 저장', ['12,000', '12000', '12,000원', ' 9000 ', '1,500'].map(F.foodPriceIn));
  ok(same(['12,000원~', '40,000/45,000원', '시가', '', null, '1,2,3'].map(F.foodPriceIn), ['12,000원~', '40,000/45,000원', '시가', '', '', '1,2,3']), '글자 값(«12,000원~»·«40,000/45,000원»·«시가»)은 글 그대로 · 빈 칸은 빈 값');
  const sp = F.foodSpotFromForm({ name: '  새집 ', cat: ' 국밥 ', tel: '', area: '', hours: ' 24시간 ', note: '', tags: ['배달', '점심', '아침', '점심'], menu: [{ n: '국밥', p: '9,000' }, { n: '  ', p: '1000' }, { n: '', p: '' }, { n: '수육', p: '시가' }] });
  ok(sp.name === '새집' && sp.cat === '국밥' && sp.hours === '24시간' && same(sp.tags, ['아침', '점심', '배달']) && same(sp.menu, [{ n: '국밥', p: 9000 }, { n: '수육', p: '시가' }]), '입력 → 저장 꼴 — 앞뒤 빈칸 뗌 · 이름 없는 메뉴 줄 버림 · 끼니 표시는 정해진 순서', sp);
  ok(same(F.foodFormOf(), { name: '', cat: '', tel: '', area: '', hours: '', note: '', tags: [], menu: [] }), '추가 창은 빈 칸으로 연다(foodFormOf 인자 없음)');
  const DA = by('다온다감자탕 포승점');
  const fDA = F.foodFormOf(DA);
  ok(fDA.name === DA.name && fDA.hours === DA.hours && fDA.area === DA.area && fDA.tel === DA.tel && fDA.note === DA.note && fDA.menu.length === 6 && fDA.menu[0].n === DA.menu[0].n && fDA.menu[0].p === F.foodPriceText(DA.menu[0].p) && /,/.test(fDA.menu[0].p), '수정 창은 지금 값이 채워진다(다온다 — 이름·영업시간·주소·전화·메모·메뉴 여섯 줄 · 값은 «11,000» 꼴)', fDA.menu.slice(0, 2));
  // 고치지 않고 저장하면 쓸 것이 없다 — 50곳 전부
  const spur = spots.filter((s) => F.foodEditPatch(s, F.foodFormOf(s), '클로드', EDIT_AT).patch !== null).map((s) => s.name);
  ok(spur.length === 0, '50곳 모두 — 아무것도 안 고치고 저장하면 바뀐 칸 0(쓰기 없음)', spur);
  ok(F.foodEditPatch(DA, { ...fDA, name: '   ' }, '클로드', EDIT_AT).error === '식당 이름을 입력하세요' && F.foodEditPatch(DA, { ...fDA, name: '' }, '클로드', EDIT_AT).patch === null, '식당 이름이 비면 저장 안 됨');

  console.log('[2] 수정 저장 꼴 — 바뀐 칸만');
  const fx = JSON.parse(JSON.stringify(fDA));
  fx.hours = '매일 06:00~23:00';
  fx.menu[0].p = '12000';                       // 값 고치기(숫자로)
  fx.menu.splice(1, 1);                          // 줄 지우기
  fx.menu.push({ n: '김치찌개', p: '9,000' });  // 줄 추가
  fx.menu.push({ n: '', p: '5,000' });          // 이름 없는 줄 — 버림
  const r1 = F.foodEditPatch(DA, fx, '클로드', EDIT_AT);
  ok(same(r1.changed, ['hours', 'menu']) && same(Object.keys(r1.patch).sort(), ['editedAt', 'editedBy', 'hours', 'menu']), '영업시간·메뉴만 고치면 그 두 칸 + editedBy·editedAt 만 쓴다', r1.patch && Object.keys(r1.patch));
  ok(r1.patch.editedBy === '클로드' && r1.patch.editedAt === EDIT_AT && r1.patch.hours === '매일 06:00~23:00', 'editedBy(검수원 이름)·editedAt(epoch ms)', [r1.patch.editedBy, r1.patch.editedAt]);
  ok(r1.patch.menu.length === 6 && r1.patch.menu[0].n === DA.menu[0].n && r1.patch.menu[0].p === 12000 && r1.patch.menu[5].n === '김치찌개' && r1.patch.menu[5].p === 9000 && !r1.patch.menu.some((m) => m.n === DA.menu[1].n) && r1.patch.menu.every((m) => m.n), '메뉴 — 값 12000 숫자 · 둘째 줄 지움 · 김치찌개 9000 추가 · 이름 없는 줄 버림', r1.patch.menu);
  const tel = F.foodEditPatch(DA, { ...fDA, tel: '031-000-0000' }, '클로드', EDIT_AT);
  ok(same(tel.changed, ['tel']), '전화만 고치면 tel 한 칸', tel.changed);
  const dirty = F.foodPatchClean({ ...r1.patch, ratings: {}, comments: null, addedBy: 'x', ts: 1, checkedAt: 2, status: 'closed', id: 'z' });
  ok(same(Object.keys(dirty).sort(), ['editedAt', 'editedBy', 'hours', 'menu']) && same(F.FOOD_EDIT_KEYS, ['name', 'cat', 'tel', 'area', 'hours', 'menu', 'tags', 'note']), '저장 문지기(foodPatchClean) — 별점·한줄평·등록자·ts·checkedAt·status 가 섞여 와도 버린다', Object.keys(dirty));
  ok(F.foodEditedText({ editedBy: '클로드', editedAt: EDIT_AT }) === '마지막 수정 클로드 · 12-06 07:15' && F.foodEditedText({}) === '' && F.foodEditedText({ editedAt: 'x' }) === '', '«마지막 수정 클로드 · 12-06 07:15» · 기록 없으면 빈 글', F.foodEditedText({ editedBy: '클로드', editedAt: EDIT_AT }));

  console.log('[3] 영업시간 미리보기 — 카드 겉면과 같은 함수');
  const SNAP = JSON.parse(rd('tools/fixtures/food539_states.json'));
  const pvBad = [];
  for (const s of spots) for (const t of SNAP.times) { const tm = at(t[0], t[1], t[2], t[3], t[4]); if (!same(F.foodHoursPreview(s.hours, { status: s.status, tags: s.tags }, tm).st, F.foodOpenState(s, tm))) pvBad.push(s.name + ' ' + t.join('-')); }
  ok(pvBad.length === 0, '고정본 50곳 × 여섯 시각 — 미리보기 상태가 카드 알약(foodOpenState)과 300/300 같다', pvBad.slice(0, 5));
  const exOk = F.FOOD_HOURS_EXAMPLES.map((h) => F.parseFoodHours(h).ok);
  ok(F.FOOD_HOURS_EXAMPLES.length === 3 && exOk.every(Boolean) && F.FOOD_HOURS_EXAMPLES.every((h) => !F.foodHoursPreview(h, {}, NOW).warn), '쓰는 꼴 예시 셋은 앱이 읽는 글이다(경고 없음)', exOk);
  const P = (h, t) => F.foodHoursPreview(h, {}, t || NOW);
  ok(P(F.FOOD_HOURS_EXAMPLES[0]).st.label === '영업 중 · 15:00까지' && P(F.FOOD_HOURS_EXAMPLES[0], at(2026, 12, 6, 12, 0)).st.label === '오늘 휴무' && P(F.FOOD_HOURS_EXAMPLES[1]).st.label === '지금 닫음 · 16:00에 엶' && P(F.FOOD_HOURS_EXAMPLES[1], at(2026, 12, 6, 1, 0)).st.label === '영업 중 · 02:00까지' && P(F.FOOD_HOURS_EXAMPLES[2]).st.label === '24시간', '예시 판정 — 토 13:02 «영업 중 · 15:00까지» · 일 «오늘 휴무» · 익일 새벽 «영업 중 · 02:00까지» · «24시간»');
  const unread = spots.filter((s) => String(s.hours || '').trim() && !F.parseFoodHours(s.hours).ok);
  ok(unread.length === 3 && unread.every((s) => P(s.hours).warn) && spots.filter((s) => String(s.hours || '').trim() && F.parseFoodHours(s.hours).ok).every((s) => !P(s.hours).warn), '고정본에서 앱이 시각을 못 읽는 셋에만 경고 한 줄 · 나머지 34곳은 경고 없음', unread.map((s) => s.name + ' ' + P(s.hours).warn));
  ok(/읽지 못합니다/.test(P('점심만 합니다').warn) && P('점심만 합니다').st.label === '시간 확인' && /닫는 시각만/.test(P('새벽 02:00까지').warn) && /일·토요일은 적혀 있지 않아/.test(P('월~금 10:00~20:00').note) && P('').warn === '' && /시간 확인/.test(P('').note), '못 읽는 글 «시간 확인» + 경고 · 마감만 아는 글 · 빠진 요일 안내 · 빈 칸', [P('점심만 합니다').warn, P('월~금 10:00~20:00').note]);

  // ───────────────────────── ② 진짜 firebase.js 의 fbEditFoodSpot — 메모리 DB(시험장 memfb)에 붙여 PATCH 를 본다
  console.log('[4] fbEditFoodSpot — 바뀐 칸만 update');
  const M = path.join(root, 'src/sandbox/memfb.js');
  const fbEntry = path.join(root, 'tools/smoke_food541_fbentry.js');
  const fbRes = await esb.build({ entryPoints: [fbEntry], bundle: true, platform: 'browser', format: 'iife', globalName: '__FB541', write: false, logLevel: 'error',
    loader: { '.js': 'jsx', '.jsx': 'jsx', '.png': 'dataurl', '.json': 'json' }, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' },
    alias: { 'firebase/app': M, 'firebase/database': M, 'firebase/storage': M, 'firebase/messaging': M } });
  const fbCode = fbRes.outputFiles[0].text;
  ok(!/firebaseio|googleapis\.com\/identitytoolkit/.test(fbCode.replace(/greenmarinetally-default-rtdb[^'"`]*/g, '')) && /sandbox/.test(fbCode), '시험 번들 — firebase SDK 를 메모리 DB 로 바꿔 끼웠다(실 DB 로 나가는 쓰기 통로 없음)');
  const { JSDOM } = require(path.join(root, 'node_modules/jsdom'));
  const dom0 = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', url: 'http://localhost/' });
  const netCalls = [];
  dom0.window.fetch = (...a) => { netCalls.push(String(a[0])); return Promise.reject(new Error('연막검사 — 네트워크 없음')); };
  dom0.window.__sbxRawFetch = dom0.window.fetch;
  let fbThrow = '';
  try { dom0.window.eval(fbCode); } catch (e) { fbThrow = String(e && e.message); }
  const FB = dom0.window.__FB541;
  ok(!fbThrow && FB && typeof FB.fbEditFoodSpot === 'function', 'firebase.js 를 메모리 DB 로 띄웠다', fbThrow);
  if (FB && typeof FB.fbEditFoodSpot === 'function') {
    const db0 = JSON.parse(JSON.stringify(FIX));
    db0[DA.id].ratings = { 홍길동: 5 }; db0[DA.id].comments = { c1: { by: '홍길동', text: '맛있음', ts: 1 } }; db0[DA.id].status = 'open';
    FB.sbx.setAt('foodSpots', db0); FB.sbx.markLoaded('foodSpots');
    const before = JSON.parse(JSON.stringify(FB.sbx.getAt('foodSpots')));
    const done = await FB.fbEditFoodSpot(DA.id, { ...r1.patch, ratings: null, addedBy: '나쁜값' });
    const after = FB.sbx.getAt('foodSpots');
    const a1 = after[DA.id], b1 = before[DA.id];
    const keep = ['ratings', 'comments', 'addedBy', 'ts', 'checkedAt', 'status', 'name', 'cat', 'tel', 'area', 'tags', 'note'];
    ok(done === true && keep.every((k) => same(a1[k], b1[k])), 'PATCH 뒤 별점·한줄평·등록자·ts·checkedAt·status 와 안 고친 칸이 그대로다(섞여 온 ratings·addedBy 는 버려졌다)', keep.filter((k) => !same(a1[k], b1[k])));
    ok(a1.hours === '매일 06:00~23:00' && same(a1.menu, r1.patch.menu) && a1.editedBy === '클로드' && a1.editedAt === EDIT_AT, '고친 칸(영업시간·메뉴)과 editedBy·editedAt 만 바뀌었다');
    const others = Object.keys(before).filter((k) => k !== DA.id && !same(after[k], before[k]));
    ok(others.length === 0 && Object.keys(after).length === Object.keys(before).length, '다른 식당 52칸(시드 표식 포함)은 한 글자도 안 바뀌었다', others);
    const log = FB.sbx.state.log.filter((l) => l.op !== 'get');
    ok(log.length === 1 && log[0].op === 'update' && log[0].path === 'foodSpots/' + DA.id, '쓰기는 foodSpots/{id} 에 update 한 번(set·remove 없음)', log);
    const gone = await FB.fbEditFoodSpot('없는식당', r1.patch), flag = await FB.fbEditFoodSpot('_seeded', r1.patch), empty = await FB.fbEditFoodSpot(DA.id, { ratings: {} });
    ok(gone === false && flag === false && empty === false && FB.sbx.state.log.length === log.length && !FB.sbx.getAt('foodSpots/없는식당'), '지워진 식당·시드 표식·고칠 칸 없는 patch 는 쓰지 않고 false(빈 식당을 새로 만들지 않는다)', { gone, flag, empty });
    ok(netCalls.length === 0, '네트워크 요청 0건', netCalls);
  }
  dom0.window.close();

  // ───────────────────────── ③ 화면 실제 렌더(jsdom · firebase 대역) — [✏ 수정] 창을 누른다
  console.log('[5] 화면 — 수정 창');
  const stub = path.join(root, 'tools/smoke_food539_fbstub.js');
  const res = await esb.build({
    entryPoints: [path.join(root, 'tools/smoke_food539_entry.jsx')], bundle: true, platform: 'browser', format: 'iife', write: false, logLevel: 'error',
    loader: { '.js': 'jsx', '.jsx': 'jsx', '.png': 'dataurl', '.json': 'json' }, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"development"' },
    //  5.66: 화면이 «한 일»(activityLog.js)을 부른다 — 그 안의 동적 import('./firebase.js') 도 대역으로
    plugins: [{ name: 'fbstub', setup(b) { b.onResolve({ filter: /(^|\/)firebase\.js$/ }, (a) => (/[\\/]src[\\/]pages$/.test(a.resolveDir) || /[\\/]src[\\/]activityLog\.js$/.test(a.importer) ? { path: stub } : null)); } }],
  });
  const bundle = res.outputFiles[0].text;
  const oi = process.argv.indexOf('--bundle-out'); if (oi > 0 && process.argv[oi + 1]) fs.writeFileSync(process.argv[oi + 1], bundle);
  ok(!/initializeApp\(/.test(bundle), '렌더 번들에 진짜 firebase 가 들어 있지 않다');
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/#/food' });
  const errs = [];
  dom.window.addEventListener('error', (e) => errs.push(e.message));
  const ce = console.error; console.error = (...a) => { const s = a.map(String).join(' '); if (/Error|Warning/.test(s)) errs.push(s.split('\n')[0].slice(0, 200)); };
  dom.window.eval(`(() => { const R = Date, T = ${NOW.getTime()}; class D extends R { constructor(...a) { if (a.length) super(...a); else super(T); } static now() { return ${EDIT_AT}; } } window.Date = D; })();`);
  const alerts = [];
  dom.window.alert = (m) => alerts.push(m); dom.window.confirm = () => false;
  dom.window.__FOOD = JSON.parse(JSON.stringify(FIX));
  try { dom.window.eval(bundle); } catch (e) { errs.push('THROW: ' + e.message); }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const doc = dom.window.document;
  const press = (el) => { if (!el) return false; el.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true })); return true; };
  const btn = (re, scope) => [...(scope || doc).querySelectorAll('button')].find((x) => re.test((x.textContent || '').trim()));
  const card = (nm) => doc.querySelector(`[data-food-card="${by(nm).id}"]`);
  // React 가 지켜보는 입력 칸에 글을 넣는다(값 설정기 + input 이벤트)
  const type = (el, v) => { const proto = el.tagName === 'TEXTAREA' ? dom.window.HTMLTextAreaElement.prototype : dom.window.HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v); el.dispatchEvent(new dom.window.Event('input', { bubbles: true })); };
  const cardTexts = () => Object.fromEntries([...doc.querySelectorAll('[data-food-card]')].map((c) => [c.getAttribute('data-food-card'), c.textContent]));
  const writes = () => dom.window.__fbWrites || [];

  // 로그인 없으면 단추 없음
  dom.window.__renderFood(''); await wait(250);
  press(btn(/^전체$/)); await wait(150);
  press(card('다온다감자탕 포승점').querySelector('[role="button"]')); await wait(150);
  ok(card('다온다감자탕 포승점').getAttribute('data-food-open') === '1' && !card('다온다감자탕 포승점').querySelector('[data-food-edit-btn]'), '로그인 없으면 펼친 카드에 [✏ 수정] 단추가 없다');
  // 로그인한 검수원 — 등록자가 아니어도 단추가 있다
  dom.window.__renderFood('클로드', true); await wait(250);
  press(btn(/^전체$/)); await wait(150);
  const texts0 = cardTexts();
  const pickNames = ['다온다감자탕 포승점', '순창식당', '우미관화로구이', '아대구해장국'];
  const btnOk = [];
  for (const nm of pickNames) { press(card(nm).querySelector('[role="button"]')); await wait(120); btnOk.push(!!card(nm).querySelector('[data-food-edit-btn]') && /✏ 수정/.test(card(nm).querySelector('[data-food-edit-btn]').textContent)); press(card(nm).querySelector('[role="button"]')); await wait(80); }
  ok(btnOk.every(Boolean) && by('순창식당').addedBy === '홍길동', '로그인한 검수원(클로드)에게는 남이 등록한 식당·시드 식당 모두 펼친 카드에 [✏ 수정]', btnOk);
  press(card('다온다감자탕 포승점').querySelector('[role="button"]'));
  await wait(120);
  const cDA = card('다온다감자탕 포승점');
  ok(!/삭제/.test(cDA.textContent) && !cDA.querySelector('[data-food-edited]'), '삭제 권한은 그대로(등록자·수석이 아니면 삭제 없음) · 고친 적 없으면 «마지막 수정» 없음');
  press(cDA.querySelector('[data-food-edit-btn]')); await wait(150);
  let M2 = doc.querySelector(`[data-food-edit="${DA.id}"]`);
  const val = (f, i) => [...M2.querySelectorAll(`[data-f="${f}"]`)][i || 0].value;
  ok(!!M2 && val('name') === DA.name && val('cat') === DA.cat && val('tel') === DA.tel && val('area') === DA.area && val('hours') === DA.hours && val('note') === DA.note && M2.querySelectorAll('[data-food-menu-row]').length === 6 && val('menu-n', 0) === DA.menu[0].n && val('menu-p', 0) === F.foodPriceText(DA.menu[0].p), '수정 창 — 이름·음식 종류·전화·주소·영업시간·메뉴 여섯 줄·메모가 지금 값으로 채워져 있다', M2 && [val('hours'), val('menu-p', 0)]);
  const tagOn = [...M2.querySelectorAll('[data-food-fields] button[aria-pressed]')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent.trim());
  ok(same(tagOn, F.foodSpotFromForm({ tags: DA.tags }).tags), '끼니 표시도 지금 값(눌린 칩)', tagOn);
  const pv = () => M2.querySelector('[data-food-hours-preview]').textContent.replace(/\s+/g, ' ').trim();
  ok(pv() === '지금 이 시간이면 →영업 중 · 22:00까지' && /쓰는 꼴 예시 — «월~금 10:00~20:00 · 토 10:00~15:00 · 일 휴무» · «16:00~익일 02:00» · «24시간 연중무휴»/.test(M2.querySelector('[data-food-hours-example]').textContent) && !M2.querySelector('[data-food-hours-warn]'), '영업시간 칸 아래 «지금 이 시간이면 → 영업 중 · 22:00까지»(카드 알약과 같은 글) · 쓰는 꼴 예시 한 줄', pv());
  type(M2.querySelector('[data-f="hours"]'), '16:00~익일 02:00'); await wait(80);
  const pv1 = pv();
  type(M2.querySelector('[data-f="hours"]'), '점심만 합니다'); await wait(80);
  const pv2 = pv(), warn2 = (M2.querySelector('[data-food-hours-warn]') || {}).textContent || '';
  type(M2.querySelector('[data-f="hours"]'), '월~토 10:00~20:00 · 일 휴무'); await wait(80);
  const pv3 = pv(), warn3 = !!M2.querySelector('[data-food-hours-warn]');
  ok(/지금 닫음 · 16:00에 엶/.test(pv1) && /시간 확인/.test(pv2) && /읽지 못합니다/.test(warn2) && /영업 중 · 20:00까지/.test(pv3) && !warn3, '입력하는 대로 판정이 바뀐다 — «16:00~익일 02:00» 지금 닫음 · 못 읽는 글은 «시간 확인» + 경고 · «월~토 10:00~20:00 · 일 휴무» 영업 중', [pv1, pv2, warn2, pv3]);
  // 메뉴 — 값 고치기 · 줄 지우기 · 줄 추가(쉼표 값) · 이름 없는 줄
  type(M2.querySelectorAll('[data-f="menu-p"]')[0], '12000'); await wait(50);
  press(M2.querySelectorAll('[data-food-menu-del]')[1]); await wait(80);
  press(M2.querySelector('[data-food-menu-add]')); await wait(80);
  press(M2.querySelector('[data-food-menu-add]')); await wait(80);
  const rows = M2.querySelectorAll('[data-food-menu-row]');
  type(rows[5].querySelector('[data-f="menu-n"]'), '김치찌개'); type(rows[5].querySelector('[data-f="menu-p"]'), '9,000');
  type(rows[6].querySelector('[data-f="menu-p"]'), '5,000'); await wait(80);
  ok(M2.querySelectorAll('[data-food-menu-row]').length === 7, '줄 지우기 한 번 · 줄 추가 두 번 → 일곱 줄(하나는 이름 없음)', M2.querySelectorAll('[data-food-menu-row]').length);
  // 이름을 비우면 저장 안 됨
  type(M2.querySelector('[data-f="name"]'), '  '); await wait(50);
  press(M2.querySelector('[data-food-edit-save]')); await wait(120);
  ok(writes().length === 0 && /식당 이름을 입력하세요/.test((M2.querySelector('[data-food-edit-msg]') || {}).textContent || ''), '식당 이름이 비면 저장 안 됨(쓰기 0 · «식당 이름을 입력하세요»)', writes());
  type(M2.querySelector('[data-f="name"]'), DA.name); await wait(50);
  press(M2.querySelector('[data-food-edit-save]')); await wait(250);
  const w = writes();
  ok(w.length === 1 && w[0][0] === 'edit' && w[0][1] === DA.id, '저장 — fbEditFoodSpot(id, patch) 한 번', w.map((x) => x.slice(0, 2)));
  const pt = (w[0] || [])[2] || {};
  ok(same(Object.keys(pt).sort(), ['editedAt', 'editedBy', 'hours', 'menu']) && pt.hours === '월~토 10:00~20:00 · 일 휴무' && pt.editedBy === '클로드' && pt.editedAt === EDIT_AT, '바뀐 칸(영업시간·메뉴)만 + editedBy·editedAt — 이름·전화·주소·메모·끼니 표시·별점·한줄평은 patch 에 없다', Object.keys(pt));
  ok(Array.isArray(pt.menu) && pt.menu.length === 6 && pt.menu[0].p === 12000 && !pt.menu.some((m) => m.n === DA.menu[1].n) && pt.menu[5].n === '김치찌개' && pt.menu[5].p === 9000 && pt.menu.every((m) => m.n), '화면에서 넣은 메뉴 — «12000»·«9,000»은 숫자 · 지운 줄 없음 · 이름 없는 줄 버림', pt.menu);
  ok(!doc.querySelector('[data-food-edit]'), '저장하면 수정 창이 닫힌다');
  const after = card('다온다감자탕 포승점');
  const edited = (after.querySelector('[data-food-edited]') || {}).textContent || '';
  ok(edited === '마지막 수정 클로드 · 12-06 07:15' && after.textContent.includes('월~토 10:00~20:00 · 일 휴무') && /김치찌개/.test(after.textContent) && /12,000원/.test(after.textContent) && /영업 중 · 20:00까지/.test(after.textContent), '펼친 카드에 «마지막 수정 클로드 · 12-06 07:15» · 새 영업시간·메뉴·값 · 알약도 새 판정', edited);
  const sav = dom.window.__FOOD[DA.id];
  ok(same(sav.ratings, FIX[DA.id].ratings) && sav.addedBy === FIX[DA.id].addedBy && sav.ts === FIX[DA.id].ts && sav.checkedAt === FIX[DA.id].checkedAt && sav.note === FIX[DA.id].note && sav.tel === FIX[DA.id].tel, '저장된 식당 — 등록자·ts·checkedAt·메모·전화가 그대로');
  // 고치지 않은 곳은 화면 불변
  press(after.querySelector('[role="button"]')); await wait(150);
  const texts1 = cardTexts();
  const changedCards = Object.keys(texts0).filter((id) => texts0[id] !== texts1[id]);
  ok(same(changedCards, [DA.id]) && Object.keys(texts1).length === 50, '고치지 않은 49곳은 카드 글이 한 글자도 안 바뀌었다(바뀐 곳은 다온다 하나)', changedCards);
  // 아무것도 안 고치고 저장 → 쓰기 없음
  press(card('순창식당').querySelector('[role="button"]')); await wait(120);
  press(card('순창식당').querySelector('[data-food-edit-btn]')); await wait(150);
  M2 = doc.querySelector(`[data-food-edit="${by('순창식당').id}"]`);
  ok(!!M2 && /확인 전/.test(M2.querySelector('[data-food-hours-preview]').textContent), '순창식당 수정 창 — «확인 필요» 영업시간은 미리보기에도 «확인 전»');
  press(M2.querySelector('[data-food-edit-save]')); await wait(120);
  ok(writes().length === 1 && /바뀐 칸이 없습니다/.test((M2.querySelector('[data-food-edit-msg]') || {}).textContent || ''), '아무것도 안 고치고 저장하면 쓰지 않고 «바뀐 칸이 없습니다»', writes().length);
  press(btn(/^취소$/, M2)); await wait(100);
  ok(!doc.querySelector('[data-food-edit]'), '취소로 닫힌다');
  // 02b — 창을 연 사이 다른 검수원(검수원B)이 같은 식당을 저장해도, 내가 손대지 않은 칸은 patch 에 들어가지 않는다(남의 수정을 되돌리지 않음) · 같은 칸은 나중 저장이 이긴다
  const YJ = by('유정찌개마을');
  press(card('유정찌개마을').querySelector('[role="button"]')); await wait(120);
  press(card('유정찌개마을').querySelector('[data-food-edit-btn]')); await wait(150);
  M2 = doc.querySelector(`[data-food-edit="${YJ.id}"]`);
  const nW = writes().length;
  const B_HOURS = '매일 11:00~23:00', B_TEL = '031-111-1111', A_TEL = '031-222-2222';
  dom.window.__FOOD = { ...dom.window.__FOOD, [YJ.id]: { ...dom.window.__FOOD[YJ.id], hours: B_HOURS, tel: B_TEL, editedBy: '검수원B', editedAt: 1 } };
  dom.window.__foodCb(Object.fromEntries(Object.entries(dom.window.__FOOD).filter(([k]) => !k.startsWith('_')))); await wait(150);
  M2 = doc.querySelector(`[data-food-edit="${YJ.id}"]`);
  ok(!!M2 && M2.querySelector('[data-f="hours"]').value === YJ.hours, '02b 준비 — 창을 연 사이 검수원B 가 영업시간·전화를 저장(구독으로 들어옴) · A 의 창은 연 때 값 그대로', M2 && M2.querySelector('[data-f="hours"]').value);
  type(M2.querySelectorAll('[data-f="menu-p"]')[0], '99000'); type(M2.querySelector('[data-f="tel"]'), A_TEL); await wait(80);
  press(M2.querySelector('[data-food-edit-save]')); await wait(250);
  const pB = (writes()[nW] || [])[2] || {};
  ok(writes().length === nW + 1 && same(Object.keys(pB).sort(), ['editedAt', 'editedBy', 'menu', 'tel']) && !('hours' in pB) && pB.tel === A_TEL && pB.menu[0].p === 99000, '02b — A 의 저장에는 A 가 창에서 바꾼 칸(메뉴·전화)만 · 손대지 않은 영업시간(옛 값)은 patch 에 없다', Object.keys(pB));
  const sB = dom.window.__FOOD[YJ.id];
  ok(sB.hours === B_HOURS && sB.tel === A_TEL && sB.menu[0].p === 99000 && sB.editedBy === '클로드', '02b — 검수원B 가 바꾼 영업시간은 그대로 남고 · 둘 다 바꾼 전화는 나중 저장(A)이 이긴다', { hours: sB.hours, tel: sB.tel });
  // «맛집 추가» 창 — 같은 입력 칸 한 벌
  press(btn(/맛집 추가$/)); await wait(150);
  const AF = doc.querySelector('[data-food-fields]');
  ok(!!AF && !!AF.querySelector('[data-f="hours"]') && !!AF.querySelector('[data-food-hours-preview]') && !!AF.querySelector('[data-food-menu-add]') && !!AF.querySelector('[data-food-hours-example]'), '«맛집 추가» 창에도 영업시간(미리보기·예시)·메뉴 칸 — 같은 입력 칸 한 벌');
  type(AF.querySelector('[data-f="name"]'), ' 새 국밥집 '); type(AF.querySelector('[data-f="hours"]'), '24시간 연중무휴');
  press(AF.querySelector('[data-food-menu-add]')); await wait(80);
  type(AF.querySelector('[data-f="menu-n"]'), '순대국'); type(AF.querySelector('[data-f="menu-p"]'), '10,000'); await wait(80);
  ok(/24시간/.test(AF.querySelector('[data-food-hours-preview]').textContent), '추가 창 미리보기 «24시간»');
  press(btn(/^등록$/)); await wait(200);
  const add = writes().find((x) => x[0] === 'add');
  ok(!!add && add[1].name === '새 국밥집' && add[1].hours === '24시간 연중무휴' && same(add[1].menu, [{ n: '순대국', p: 10000 }]) && add[2] === '클로드', '추가 저장 — 이름 앞뒤 빈칸 뗌 · 영업시간 · 메뉴 «10,000»은 숫자', add && add.slice(1));
  ok(errs.length === 0 && alerts.length === 0, '렌더 중 오류·경고 0건 · 알림창 0건', errs.slice(0, 4).concat(alerts));
  console.error = ce;
  dom.window.close();

  // ───────────────────────── ④ 소스·문서
  console.log('[6] 소스 · 버전 · 매뉴얼');
  const FP = noCmt(rd('src/pages/FoodPage.jsx'));
  ok(/foodHoursPreview/.test(FP) && !/parseFoodHours|getHours\(|getDay\(|휴무|익일/.test(FP), '화면에 영업 판정이 따로 없다(미리보기는 foodHoursPreview → foodOpenState 한 벌)');
  ok((FP.match(/<FoodSpotFields /g) || []).length === 2 && !/TAG_OPTS/.test(FP), '추가 창·수정 창이 FoodSpotFields 한 벌을 쓴다');
  ok(/!!inspector && <button data-food-edit-btn/.test(FP) && /const canDelete = \(s\) => !!inspector && \(s\.addedBy === inspector \|\| isChief\(inspector\)\)/.test(FP), '수정은 로그인한 검수원 누구나 · 삭제 권한은 종전 그대로(등록자·수석)');
  const FB0 = noCmt(rd('src/firebase.js'));
  const fbFn = (FB0.match(/export async function fbEditFoodSpot[\s\S]*?\n\}/) || [''])[0];
  ok(/foodPatchClean\(patch\)/.test(fbFn) && /update\(r, p\)/.test(fbFn) && !/\bset\(|remove\(/.test(fbFn) && /from '\.\/foodEditKeys\.js'/.test(FB0) && !/from '\.\/foodSpots\.js'/.test(FB0), 'fbEditFoodSpot 은 문지기 뒤 update 만(set·remove 없음) · 본체는 작은 foodEditKeys.js 만 가져온다(시드를 끌어들이지 않는다)', fbFn.slice(0, 200));
  ok(/export async function fbEditFoodSpot|export const fbEditFoodSpot/.test(rd('tools/fb_stub_search.js')) && /export async function update\(/.test(rd('src/sandbox/memfb.js')) && /export async function get\(/.test(rd('src/sandbox/memfb.js')), '가짜 firebase(fb_stub_search)에 fbEditFoodSpot · 시험장 memfb 에 update·get 이 있다');
  const U = rd('src/utils.js');
  ok(verGe(curVer(U), '5.41'), 'APP_VERSION TallyOne 5.41 이후');
  const note = (U.match(/export const APP_NOTE = '([^']*)'/) || [])[1] || '';
  ok(!/^5\.41 /.test(note) || (/맛집/.test(note) && /고칠/.test(note) && (note.match(/[.!?](\s|$)/g) || []).length <= 2 && !/['\/]/.test(note) && note.length < 120), 'APP_NOTE — 맛집 수정 · 두 문장 이내 · 작은따옴표·슬래시 없음 · 120자 미만(5.41 판일 때)', note);
  const HD = rd('src/data/helpData.js');
  ok(/title: '맛집 수첩 쓰는 법/.test(HD) && /\[✏ 수정\][^']*누구나/.test(HD) && /지금 이 시간이면/.test(HD) && /마지막 수정/.test(HD), '매뉴얼(helpData) 맛집 절에 [✏ 수정] 한 줄');
  ok(/평택항 맛집 수첩[^\n]*✏ 수정/.test(rd('src/data/featureIndex.js')), '기능 색인 맛집 수첩 설명에 [✏ 수정]');

  console.log(bad ? `\n✗ 5.41 맛집 수첩 수정 연막검사 — 통과 ${n - bad} · 실패 ${bad}` : `\n✓ 5.41 맛집 수첩 수정 연막검사 — 통과 ${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('  FAIL 연막검사가 던졌다 — ' + (e && e.stack || e)); process.exit(1); });
