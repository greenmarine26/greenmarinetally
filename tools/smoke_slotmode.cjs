// 자리 확인 모드 — jsdom 으로 실제 렌더하고 눌러 본다. 실패하면 빌드를 세운다.
const { JSDOM } = require('jsdom');
const fs = require('fs');
const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>',
  { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
const errs = [];
dom.window.addEventListener('error', (e) => errs.push(e.message));
console.error = (...a) => { const s = a.map(String).join(' '); if (/Error/.test(s)) errs.push(s.split('\n')[0].slice(0, 200)); };
try { dom.window.eval(fs.readFileSync(process.argv[2], 'utf8')); }
catch (e) { errs.push('THROW: ' + e.message); }
const clickBy = (dom, doc, re) => {
  const b = [...doc.querySelectorAll('button')].find(x => re.test(x.textContent || ''));
  if (!b) return false;
  b.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
  return true;
};
const wait = (ms) => new Promise(r => setTimeout(r, ms));

(async () => {
  await wait(600);
  const doc = dom.window.document;
  const fail = (m) => { console.log('✗ ' + m); process.exit(1); };
  const uniq = [...new Set(errs)];
  if (uniq.length) { console.log('✗ 렌더 중 오류 ' + uniq.length + '건'); uniq.slice(0, 3).forEach(e => console.log('   ' + e)); process.exit(1); }
  //  실제 검수원 순서 그대로 눌러 들어간다 — 호기 → (접안) → 베이 → 단.
  clickBy(dom, doc, /4호기/); await wait(300);
  clickBy(dom, doc, /^우현 접안|^좌현 접안/); await wait(300);
  clickBy(dom, doc, /^B24/); await wait(300);
  if (/작업할 단을 선택하세요/.test(doc.body.textContent)) { clickBy(dom, doc, /데크/); await wait(400); }   // 5.62 — 데크만 남은 장은 단을 묻지 않는다
  const t1 = doc.body.textContent || '';
  if (t1.length < 200) fail('작업 화면이 안 열렸다 (' + t1.length + '자): ' + t1.slice(0, 80));
  //  5.10: 엠티 카드여도 자리 확인 칸은 스스로 열리지 않는다 — 검수원이 [📍 자리 확인 방식으로] 를 눌러야 열린다(검수사 2026-11-18 «맞게 오는데 수정칸이 열리면 오류를 유발시키는 것입니다»).
  if (/이 자리에 실제로 실은 컨테이너/.test(t1)) fail('자리 확인 칸이 스스로 열렸다 — 5.10 부터는 단추를 눌러야만 열린다. 화면: ' + t1.slice(0, 120));
  if (!/📍 자리 확인 방식으로/.test(t1)) fail('[📍 자리 확인 방식으로] 단추가 없다 — 엠티 카드에서 직접 여는 길이 있어야 한다');
  if (!/선적확인/.test(t1)) fail('계획대로 [선적확인] 단추가 없다');
  clickBy(dom, doc, /^📍 자리 확인 방식으로/); await wait(400);
  const t1b = doc.body.textContent || '';
  if (!/이 자리에 실제로 실은 컨테이너/.test(t1b)) fail('단추를 눌렀는데 자리 확인 칸이 안 열렸다. 화면: ' + t1b.slice(0, 120));
  if (!/이 컨이 아니어도 그냥 넣으세요/.test(t1b)) fail('계획 컨 안내 문구가 없다');
  const input = [...doc.querySelectorAll('input')].find(i2 => (i2.placeholder || '').includes('끝 4자리'));
  if (!input) fail('끝4자리 입력칸이 없다');
  const setVal = dom.window.Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, 'value').set;
  setVal.call(input, '7719');
  input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  await wait(300);
  const t2 = doc.body.textContent || '';
  if (!/BEAU2977719/.test(t2)) fail('끝4자리 7719 를 쳤는데 후보(BEAU2977719)가 안 뜬다');
  if (!/TEMU4477719/.test(t2)) fail('끝4자리가 겹치는 다른 컨(TEMU4477719)이 목록에 없다 — 오선적 위험');
  if (!/규격 다름/.test(t2)) fail('규격 다른 후보에 «규격 다름» 경고가 없다');
  if (!/끝자리 같은 컨 2대/.test(t2)) fail('끝4 중복 경고가 없다');
  if (!/계획대로 확인하는 방식으로 돌아가기/.test(t2)) fail('종전 방식으로 돌아가는 길이 없다');
  //  ★ 여기서 멈추지 않는다 — **실제로 눌러 본다.** (검수사 지적 2026-08-28:
  //    «클로드들이 실 테스트를 안하고 코드르만 확인합니다. 열어 놓고 그냥 닫습니다 이론상은 가능하니»)
  //    2.80 이 그래서 사고를 냈다 — 화면은 떴는데, 눌렀을 때 밀려난 계획 컨이 창고로 갔다.
  //    이제 «무엇이 어떤 인자로 불렸는지»까지 본다. firebase 는 스텁이라 실제 쓰기는 없다.
  const planned = ((t2.match(/계획:\s*([A-Z]{4}\d{7})/) || [])[1]) || '';
  const slot = ((t2.match(/이 자리에 실제로 실은 컨테이너\s*(\d{2}-\d{2}-\d{2})/) || [])[1]) || '';
  if (!planned) fail('화면에서 계획 컨 번호를 못 읽었다');
  if (!slot) fail('화면에서 자리를 못 읽었다');
  const cand = [...doc.querySelectorAll('button')].find(x => /BEAU2977719/.test(x.textContent || ''));
  if (!cand) fail('후보 버튼을 못 찾았다');
  cand.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
  await wait(400);
  //  4.29-03: 후보를 누르면 «이 컨으로 처리합니까» 확인 창이 먼저 뜬다 — 확인 단추까지 눌러야 재배정이 불린다.
  //  5.25: 물음창 대신 카드 칸에 «고른 컨» 이 보이고 큰 확인 단추(data-gw-pick-go)가 «선적확인 — 7719 를 …»로 바뀐다 — 그 단추를 눌러야 재배정이 불린다.
  { const pg = doc.querySelector('[data-gw-pick="single"] [data-gw-pick-go="1"]');
    if (!pg) fail('후보를 눌렀는데 «고른 컨» 확인 단추가 안 떴다');
    if (!/7719/.test(pg.textContent || '')) fail('확인 단추에 고른 컨 번호가 없다: ' + pg.textContent);
    if ([...doc.querySelectorAll('div.fixed.inset-0')].some(x => /이 컨으로 처리합니까/.test(x.textContent || ''))) fail('옛 물음창이 아직 뜬다');
    if (!doc.querySelector('[data-gw-pick="single"] [data-gw-pick-pos="1"]')) fail('위치 수정 단추가 없다');
    pg.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true })); }
  await wait(700);
  const calls = dom.window.__calls || [];
  const re = calls.find(c => c.fn === 'reassign');
  if (!re) fail('눌렀는데 재배정이 안 불렸다');
  if (re.cn !== 'BEAU2977719') fail('엉뚱한 컨을 옮긴다: ' + re.cn);
  if (re.to !== slot) fail('화면이 부른 자리(' + slot + ')가 아니라 ' + re.to + ' 로 간다');
  if (!re.opts || re.opts.swapWith !== planned)
    fail('맞바꿈(swapWith=' + planned + ')이 안 넘어갔다 → 계획 컨이 창고로 뜬다. opts=' + JSON.stringify(re.opts));
  if (!re.opts.actualWork) fail('actualWork 가 없다 — 계획만 있는 자리를 못 밀어낸다');
  if (!calls.find(c => c.fn === 'complete' && c.cn === 'BEAU2977719')) fail('선적확인이 안 찍혔다');
  console.log('✅ 자리 확인 모드 연막검사 통과 — 단추로 열림(자동 열림 없음) · 후보 2대 · 규격/중복 경고 · 되돌아가기');
  console.log('   눌러 본 결과: ' + re.cn + ' → ' + re.to + ' · 맞바꿈 상대 ' + planned + ' · 선적확인 찍힘');
  process.exit(0);
})();
