// 홈 두 벌 시험 — 옛 홈과 새 홈에서 같은 단추를 눌러 메모리 DB 에 남는 쓰기(path·val, 시각 값 제외)가 같은지 견준다. 저절로 나가는 쓰기도 고치기 전 묶음과 견준다.
//   쓰는 법: REF=<사본 폴더> NODE_PATH=/opt/npm-tools/node_modules node tools/sandbox/scenario_splithome.cjs <지금 시험장 번들> [고치기 전 번들]
//   로그인·자료 넣는 법은 shots_split.cjs 를 따랐다. 실 DB 로 나가지 않는다(바깥 요청은 REF 로 답하고 쓰기는 막는다).
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const NEW = path.resolve(process.argv[2]), BASE = process.argv[3] ? path.resolve(process.argv[3]) : null;
const REF = process.env.REF; if (!REF) throw new Error('REF(항차 사본 폴더)가 없다');
const NOW = Date.parse(process.env.NOW || '2026-12-24T17:30:00+09:00');
const WIDTH = Number(process.env.WIDTH || 1366), ME = '시험수석';   // 테스터·숨김 계정이 아니어야 자동 완료가 나간다. 수석급이라야 작업선박 고르기 없이 홈에 전 선박이 뜬다

const tops = JSON.parse(fs.readFileSync(REF + '/tops.json', 'utf8'));
tops.staffList = { ...(tops.staffList || {}), [ME]: { name: ME, role: '수석검수', addedAt: 1786000000000 } };
const all = JSON.parse(fs.readFileSync(REF + '/voy/_live.json', 'utf8'));
const keyOf = (vsl) => Object.keys(all).find((k) => k.startsWith(vsl + '_'));
const K = { auto: keyOf('YKTD'), stale: keyOf('XTPG'), depart: keyOf('TNJP'), act: keyOf('KSKM'), del: keyOf('NSDC') };
for (const [n, k] of Object.entries(K)) if (!k) throw new Error('사본에 항차가 없다: ' + n);
{ //  저절로 나가는 쓰기가 나오도록 사본을 손본다 — ① 양하를 다 끝낸 배 ② 한참 남은 배에 옛 출항값 ③ 터미널이 출항 처리한 배
  const d = all[K.auto].discharge; d.completed = {};
  for (const [key, c] of [...Object.entries(d.ediContainers || {}), ...Object.entries(d.records || {})]) { const cn = (c && c.cn) || key; d.completed[cn] = { at: NOW - 3600e3, by: '아무' }; }
  all[K.stale].info.departBadgeAt = NOW - 1e7;
  all[K.depart].info.terminalStatus = 'departed';
}

const serve = (dir) => new Promise((res) => { const s = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'page.html'); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html; charset=utf-8' }); r.end(b); }); }); s.listen(0, '127.0.0.1', () => res(s)); });

//  시각·난수 열쇠는 지운다
const norm = (v) => {
  if (typeof v === 'number') return v > 1.5e12 ? '시각' : v;
  if (typeof v === 'string') return /^\d{4}-\d\d-\d\d[T ]\d\d:\d\d/.test(v) ? '시각' : v;
  if (Array.isArray(v)) return v.map(norm);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [normPath(k), norm(v[k])]));
  return v;
};
const normPath = (p) => String(p).replace(/^(activity_log\/[^/]+)\/.+$/, '$1/*').replace(/-[A-Za-z0-9_-]{6,}|\bk\d{6,}[a-z0-9]*|\d{13}[_a-z0-9-]*/g, '*').replace(/\d{4}-?\d\d-?\d\d(?=\/|$)/g, '날짜');
const WATCH = /^(voyages|activity_log|ship_policies|shipPolicies|ship_policy|process|collector)/;

let bad = 0;
async function run(dir, side, extras) {
  const srv = await serve(dir); const br = await chromium.launch(); const out = {};
  const ctx = await br.newContext({ viewport: { width: WIDTH, height: 800 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  await ctx.route((u) => u.hostname !== '127.0.0.1', async (route) => {
    const r = route.request(), u = new URL(r.url());
    if (!/firebasedatabase\.app$/.test(u.hostname) || r.method() !== 'GET') { if (r.method() !== 'GET') { bad++; console.log('✘ 바깥 쓰기', r.method(), r.url().slice(0, 100)); } return route.abort(); }
    const p = decodeURIComponent(u.pathname).replace(/^\//, '').replace(/\.json$/, '');
    const m = p.match(/^(?:archive|voyages)\/(.+)$/); const j = p === 'voyages' ? all : m ? all[m[1]] || null : tops[p] === undefined ? null : tops[p];
    return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(j) });
  });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 300)));
  await p.clock.setSystemTime(NOW);
  await p.addInitScript(([me, isNew]) => { window.__sbxGateOk = me; sessionStorage.setItem('gm_admin_session_ok:' + me, '1');   // 시험 계정의 비밀번호 창 건너뛰기
    if (isNew) localStorage.setItem('t1_newHome', '1'); else localStorage.removeItem('t1_newHome'); window.__alerts = []; window.alert = (t) => window.__alerts.push(String(t)); }, [ME, side === 'new']);
  await p.goto(`http://127.0.0.1:${srv.address().port}/page.html?all=1`, { waitUntil: 'load' });
  const wait = (n) => p.waitForTimeout(n); const vis = (re) => p.locator('button:visible:enabled').filter({ hasText: re });
  await p.locator('input').first().waitFor({ timeout: 60000 }); await wait(1500);
  if (await vis(new RegExp(ME)).count()) await vis(new RegExp(ME)).first().click(); else { await p.locator('input').first().fill(ME); await wait(300); await p.getByText('선택', { exact: true }).first().click().catch(() => {}); }
  p.on('dialog', (d) => { console.log('창', d.type(), d.message().slice(0, 100)); d.accept().catch(() => {}); });
  await wait(600); const go = vis(/님으로 시작/); if (await go.count()) await go.last().click(); await wait(2500);
  //  «작업자» → 배 고르기 → 시작 (수석급은 고른 뒤에도 전 선박이 보인다)
  if (await p.locator('[data-choice-role=work]').count()) { await p.locator('[data-choice-role=work]').click(); await wait(600); }
  if (await p.locator(`[data-choice-voyage="${K.act}"]`).count()) {
    await p.locator(`[data-choice-voyage="${K.act}"]`).click(); await wait(600);
    const day = vis(/^\s*주간조/); if (await day.count()) { await day.first().click(); await wait(400); }
    await vis(/(시작|들어가기)/).last().click(); await wait(2500);
  }
  for (let i = 0; i < 3; i++) { const b = vis(/^\s*(시작하기|닫기|나중에)\s*$/); if (!(await b.count()) || !(await p.locator('.fixed.inset-0:visible').count())) break; await b.last().click().catch(() => {}); await wait(400); }
  //  수석급은 로그인 뒤 상황판(#/chief)으로 간다 — 홈이 뜰 때까지 주소를 홈으로
  for (let i = 0; i < 10 && !(await p.locator('[data-home-root],[data-home-layout="new"]').count()); i++) { await p.evaluate(() => { window.location.hash = '#/'; }); await wait(1500); }
  await p.locator(`[data-ship-row="${K.act}"]`).first().waitFor({ timeout: 30000 }); await wait(3000);
  const logs = async (from) => (await p.evaluate((n) => window.__sbx.log.slice(n).map((e) => ({ op: e.op, path: e.path, val: e.val })), from)).filter((e) => WATCH.test(e.path)).map((e) => JSON.stringify([e.op, normPath(e.path), norm(e.val)]));
  const len = () => p.evaluate(() => window.__sbx.log.length);
  out['저절로'] = (await logs(0)).sort();
  const isNewScreen = !!(await p.locator('[data-home-layout="new"]').count());
  if (isNewScreen !== (side === 'new')) throw new Error(`고른 화면이 아니다(${side})`);
  const detail = () => p.locator(side === 'new' ? '[data-t1-home] [data-home2-detail]' : '[data-home-detail]').first();
  const act = (oldSel, newText) => (side === 'new' ? detail().locator('button:visible').filter({ hasText: newText }).first() : detail().locator(oldSel).first());
  const pick = async (k) => { await p.locator(`[data-ship-row="${k}"]:visible`).first().click(); await wait(600); };
  const step = async (name, fn) => { const n = await len(); try { await fn(); await wait(900); } catch (e) { bad++; console.log('✘', side, name, e.message.split('\n')[0]); } out[name] = await logs(n); };

  await pick(K.act);
  for (const [mode, word] of [['discharge', '양하'], ['loading', '선적']]) {
    await step(`${word} 완료`, async () => { await act(`[data-act=done-${mode}]`, `${word} 완료`).click(); await wait(400); await vis(new RegExp(`^\\s*${word} 완료( 표시)?\\s*$`)).last().click(); });
    await step(`${word} 완료 되돌리기`, async () => { await act(`[data-act=undo-${mode}]`, `${word} 완료`).click(); });
  }
  const openNew = async (item) => {
    if (side === 'new') await vis(/^\s*새 항차\s*$/).first().click(); else await p.locator('[data-home-menu=new] > button').first().click();
    await wait(300); await vis(item).first().click(); await wait(300);
  };
  if (extras) {
    await step('예보 저장', async () => {
      await openNew(/물량 예보 붙여넣기/);
      const vsl = all[K.act].info.vsl, voy = all[K.act].info.voy_l || all[K.act].info.voy;
      await p.locator('textarea:visible').last().fill(`${vsl} ${voy} 선적\nFULL 20GPX3 + 40HQX2\nEMPTY 40HQX1`);
      const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP8z8DAwMDAxAADDAwMAAAbBgED8bkN4QAAAABJRU5ErkJggg==', 'base64');
      await p.locator('input[type=file][accept="image/*"]').last().setInputFiles({ name: 'deck.png', mimeType: 'image/png', buffer: png }); await wait(1500);
      await vis(/^\s*예보 저장\s*$/).last().click(); await wait(600);
    });
    //  그림은 줄인 결과가 화면마다 같은지까지만 — 길이 대신 앞머리를 남긴다
    out['예보 저장'] = out['예보 저장'].map((s) => s.replace(/"data:image\/(\w+);base64,[^"]*"/g, '"그림($1)"'));
    await pick(K.act);
    await step('지금 처리', async () => { await act('[data-act=zap]', /지금 처리/).click(); });
    await step('실 정책 저장', async () => { await act('[data-act=policy]', /실 정책/).click(); await wait(500); await vis(/저장/).last().click(); await wait(600); });
  }
  await pick(K.del);
  await step('항차 전체 삭제', async () => { await act('[data-act=delete]', /^\s*삭제\s*$/).click(); await wait(300); await vis(/항차 전체 삭제/).last().click(); await wait(300); await vis(/^\s*삭제\s*$/).last().click(); await wait(1200); });
  await step('새 항차', async () => {
    await openNew(/^\s*선적 항차/);
    const inputs = p.locator('.fixed input[type=text]:visible, [role=dialog] input[type=text]:visible');
    await inputs.nth(0).fill('test star'); await inputs.nth(1).fill('v001w'); await vis(/만들기/).last().click(); await wait(1200);
  });
  const alerts = await p.evaluate(() => window.__alerts);
  if (alerts.length) console.log('알림 글', side, alerts.join(' | '));
  if (errs.length) { bad++; console.log('✘ 화면 오류', side, errs.join(' | ')); }
  await br.close(); srv.close(); return out;
}

function same(title, a, b) {
  for (const k of Object.keys(b)) {
    if (!(k in a)) continue;
    const x = JSON.stringify(a[k]), y = JSON.stringify(b[k]);
    if (x === y) console.log('  ✓', title, '—', k, `(${b[k].length}건)`);
    else { bad++; console.log('  ✘', title, '—', k); console.log('     왼쪽  ', a[k].join('\n            ').slice(0, 1500)); console.log('     오른쪽', b[k].join('\n            ').slice(0, 1500)); }
  }
}

(async () => {
  const res = {};
  for (const side of ['old', 'new']) res['지금 ' + side] = await run(NEW, side, true);
  same('지금 묶음 옛 홈 = 새 홈', res['지금 old'], res['지금 new']);
  for (const [k, v] of Object.entries(res['지금 old'])) if (!v.length) { bad++; console.log('✘ 쓰기가 하나도 없다:', k); }
  console.log('저절로 나간 쓰기(옛 홈):\n  ' + res['지금 old']['저절로'].join('\n  '));
  if (BASE) for (const side of ['old', 'new']) {
    res['전 ' + side] = await run(BASE, side, false);
    same(`고치기 전 = 지금 (${side})`, { '저절로': res['전 ' + side]['저절로'] }, { '저절로': res['지금 ' + side]['저절로'] });
    //  새 항차·완료·삭제도 고치기 전 같은 화면과 견준다(지금 묶음만 예보·지금 처리·실 정책을 더 누른다)
    const pickKeys = Object.fromEntries(Object.entries(res['전 ' + side]).filter(([k]) => k !== '저절로'));
    same(`고치기 전 = 지금 (${side})`, pickKeys, res['지금 ' + side]);
  }
  console.log(bad ? `✘ 실패 ${bad}` : '✓ 모두 같음'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✘', e.stack || e.message); process.exit(1); });
