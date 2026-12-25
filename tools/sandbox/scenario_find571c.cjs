// 5.73 돌려보냄 1 시험장 — 끝 네 자리(5850·8069·9612·5398·9999·선적 1321)를 실제로 누르고, 수석 이름으로 «조회만이 작업자로» · «다음 날 이어 열기» 를 되밟는다. CASE=num · chiefview · chiefday.
//   고정본 응답 파일(FIX)이 없으면 돌지 않는다(실 DB 를 읽지 않으려고).
const lib = require('./lib.cjs');
const FIX = process.env.FIX || '/home/claude/w/sbx/fix.cjs';
const KEY = 'STSE_2699E', PORT = process.env.PORT || 8765, CASE = process.env.CASE || 'num';

module.exports = async (p, shot) => {
  const seen = await require(FIX)(p, { keys: [KEY] });
  //  실 앱의 접속 명단은 비어 있지 않다 — 비면 판정이 «자료를 받는 중» 에 머문다.
  await p.context().route((u) => /firebasedatabase\.app\/inspectors\.json/.test(u.toString()), (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ '김현덕': { name: '김현덕' } }) }));
  await p.clock.install({ time: new Date('2026-12-25T10:00:00+09:00') });
  const wait = (ms) => p.waitForTimeout(ms);
  const btn = (re) => p.locator('button:visible:enabled').filter({ hasText: re }).first();
  const tap = async (re, ms = 700) => { const b = btn(re); if (!(await b.count())) return false; await b.click(); await wait(ms); return true; };
  const inner = (sel) => p.locator(sel).first().innerText({ timeout: 1500 }).then((t) => t.replace(/\s+/g, ' ')).catch(() => '');
  const ok = (name, c, extra = '') => console.log(c ? '  ✔' : '  ✘', `[${CASE}]`, name, extra ? `· ${extra}` : '');
  const snap = async (n) => { await p.evaluate(() => { for (const e of document.querySelectorAll('body > div')) if (/^시험장 —/.test(e.textContent || '')) e.style.visibility = 'hidden'; }); await shot(`r1_${CASE}_${n}`); };
  const chief = CASE !== 'num';
  const WHO = chief ? '이현규' : '장문영';
  await p.addInitScript(({ CASE, KEY }) => {
    const G = {};
    window.__GM_GUARD_LOCAL__ = async (b) => {
      if (b.op === 'get') return { ok: true, guard: JSON.parse(JSON.stringify(G)) };
      if (b.op === 'verify') return { ok: true, token: 'T' };
      if (b.patch) for (const [k, v] of Object.entries(b.patch)) { const ps = k.split('/'); let c = G; for (const x of ps.slice(0, -1)) c = c[x] = c[x] || {}; if (v === null) delete c[ps[ps.length - 1]]; else c[ps[ps.length - 1]] = v; }
      return { ok: true };
    };
    if (CASE === 'num') return;
    const at = Date.parse(CASE === 'chiefday' ? '2026-12-24T21:00:00+09:00' : '2026-12-25T09:30:00+09:00');
    localStorage.setItem('t1_scr_find', '1');
    localStorage.setItem('t1_lastPlace', JSON.stringify({ name: '이현규', voyageKey: KEY, mode: 'discharge', screen: 'list', vsl: 'STSE', at, choice: { mode: 'work', voyageKey: KEY, equip: '1호기', shift: 'day', offShift: false } }));
    //  오늘 «조회만» 을 골랐다(배가 달라도 조회만이어야 한다) — 조회만 기억은 배를 들지 않는다.
    if (CASE === 'chiefview') localStorage.setItem('tallyone_work_choice', JSON.stringify({ name: '이현규', ymd: '2026-12-25', mode: 'view', voyageKey: '', equip: '', shift: '', offShift: false, at }));
  }, { CASE, KEY });
  await p.goto(`http://127.0.0.1:${PORT}/page.html?v=${KEY}`, { waitUntil: 'load' }); await wait(3500);
  await p.evaluate((w) => { window.__sbxGateOk = w; localStorage.setItem('t1_scr_find', '1'); localStorage.setItem('master_skin_v1', '1'); window.dispatchEvent(new CustomEvent('t1-screen')); }, WHO);
  await wait(2000);
  const pw = async () => { const f = p.locator('input[type=password]'); const n = await f.count(); if (n) { for (let i = 0; i < n; i += 1) await f.nth(i).fill('1234'); await tap(/^(확인|설정|저장|설정하고 시작)$/, 1500); } };

  if (chief) {
    const go = p.locator('[data-login-resume-go]');
    const t = await inner('[data-login-resume-go]');
    await snap('01_login');
    if (CASE === 'chiefday') { ok('수석 — 어제 자리는 초록 단추가 없다(역할부터)', (await go.count()) === 0, t); return; }
    ok('초록 단추 둘째 줄에 «조회만»', (await go.count()) === 1 && /조회만/.test(t) && !/1호기/.test(t), t);
    await go.click(); await wait(800); await pw(); await wait(3500); await snap('02_in');
    const ch = await p.evaluate(() => localStorage.getItem('tallyone_work_choice'));
    ok('눌러도 작업자가 되지 않는다', /"mode":"view"/.test(ch || ''), ch);
    return;
  }

  const row = btn(new RegExp(WHO));
  if (await row.count()) { await row.click(); await wait(400); } else { await p.locator('input').first().fill(WHO); await tap(/^선택$/, 500); }
  await tap(/님으로 시작/, 1200); await pw(); await wait(2500);
  if (!/#\/voyage\//.test(p.url())) { await tap(/STSE/, 900); await tap(/주간조/, 900); await tap(/1호기/, 700); await tap(/작업 시작/, 3000); }
  await tap(/^시작하기$/, 900);
  await wait(1000);
  const input = p.locator('[data-find-input]').first();
  const press = async (q) => {
    await input.fill(''); await wait(300); await input.fill(q); await wait(900);
    const shape = await p.locator('[data-find-result]').first().getAttribute('data-find-result', { timeout: 1500 }).catch(() => '');
    const cns = await p.locator('[data-find-actions]').evaluateAll((a) => a.map((e) => e.getAttribute('data-find-actions')));
    const text = await inner('[data-find-result]');
    await snap(q);
    return { shape, cns, text };
  };
  const r = {};
  for (const q of ['5850', '8069', '9612', '5398', '9999']) { r[q] = await press(q); console.log('  ', q, r[q].shape, r[q].cns.join(), '|', r[q].text.slice(0, 110)); }
  ok('5850 — SITU2765850 한 대', r['5850'].cns.join() === 'SITU2765850');
  ok('8069 — 양하에는 없고 «선적으로 가서 보기»', r['8069'].shape === 'other' && !r['8069'].cns.length && /선적으로 가서 보기/.test(r['8069'].text));
  ok('9999 — 결과 컨 없음', !r['9999'].cns.length && ['none', 'other'].includes(r['9999'].shape), r['9999'].shape);
  for (const q of ['9612', '5398']) ok(`${q} — 나온 컨은 모두 끝이 ${q}`, r[q].cns.every((c) => c.endsWith(q)), `${r[q].shape} ${r[q].cns.join()}`);
  await input.fill('8069'); await wait(700); await tap(/선적으로 가서 보기/, 1500);
  const l8 = await press('8069'); ok('선적에서 8069 — BEAU2698069', l8.cns.join() === 'BEAU2698069', `${l8.shape} ${l8.cns.join()}`);
  const l1 = await press('1321'); ok('선적 1321 — 나온 컨은 모두 끝이 1321', l1.cns.every((c) => c.endsWith('1321')) && l1.shape !== 'idle', `${l1.shape} ${l1.cns.join()} ${l1.text.slice(0, 80)}`);
  const l5 = await press('5850'); ok('선적에서 5850 — «양하로 가서 보기»', l5.shape === 'other' && /양하로 가서 보기|양하으로 가서 보기/.test(l5.text), l5.text.slice(0, 80));
  console.log('  실 DB 로 나간 요청 답한 것', seen.answered.length, '· GET 아닌 것', seen.answered.filter((x) => !x.startsWith('GET')).length);
};
