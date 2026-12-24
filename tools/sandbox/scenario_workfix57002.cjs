// 5.70-02 시험장 시나리오 — 검수원 작업 화면 수리 일곱을 번호마다 실제로 누르고 사진을 남긴다. STEP=1|1b|2|3|4|6|8|9|12 · V(항차)·M(양하·선적) 은 run.cjs 와 같이 준다. RAW=1 로 연다.
//   고정본 응답 파일(FIX · 기본 /home/claude/w/sbx/fix.cjs)이 실 DB 주소의 요청을 보관 자료로 답한다. 없으면 돌지 않는다(실 DB 를 읽지 않으려고).
const lib = require('./lib.cjs');
const FIX = process.env.FIX || '/home/claude/w/sbx/fix.cjs';
const KEY = process.env.V, MODE = process.env.M, STEP = process.env.STEP || '1';
const PORT_IN = MODE === 'discharge' ? ['pod'] : ['pol'];

//  보관본을 «작업 중» 상태로 손본다 — done(cn,c) 가 참인 컨만 완료로 남긴다.
const stateOf = (done, extra) => (v) => {
  delete v.reports;
  for (const k of Object.keys(v)) if (k.startsWith('_arch')) delete v[k];
  for (const m of ['discharge', 'loading']) {
    if (!v[m]) continue; delete v[m].held; delete v[m].termWork;
    for (const r of Object.values(v[m].records || {})) for (const k of ['bay_actual', 'row_actual', 'tier_actual', 'actual_at', 'actual_by', 'moves']) delete r[k];
  }
  const i = v.info; for (const k of ['dischargeDone', 'dischargeDoneAt', 'loadingDone', 'loadingDoneAt', 'hatchDone', 'workOrder', 'craneCrew', 'equipTrack', 'activeEquip', 'departBadgeAt', 'workEndAt']) delete i[k];
  i.terminalStatus = 'working'; i.sandbox = true;
  const E = (v[MODE] && v[MODE].ediContainers) || {};
  const comp = {};
  for (const [cn, c] of Object.entries(E)) if (c[PORT_IN[0]] === 'PTK' || c[PORT_IN[0]] === 'KRPTK') { const d = done(cn, c); if (d) comp[cn] = { at: Date.now() - 20 * 60000, by: '클로드', equip: '1호기', ...(d === true ? {} : d) }; }
  v[MODE].completed = comp;
  if (extra) extra(v, comp);
  return v;
};
const B = (c) => parseInt(c.bay, 10), HOLD = (c) => parseInt(c.tier, 10) < 80;

module.exports = async (p, shot) => {
  const fix = require(FIX);
  const txt = async () => (await p.locator('body').innerText()).replace(/\s+/g, ' ');
  const btn = (re) => p.locator('button:visible:enabled').filter({ hasText: re }).first();
  const tap = async (re, ms = 700) => { const b = btn(re); if (!(await b.count())) { console.log('  (단추 없음)', re); return false; } await b.click(); await p.waitForTimeout(ms); return true; };
  const cards = () => p.locator('[data-gw-card]:visible').evaluateAll((a) => a.map((e) => `${e.getAttribute('data-gw-cn')}`));
  const poses = () => p.locator('[data-gw-card]:visible').allInnerTexts().then((a) => a.map((t) => t.replace(/\s+/g, ' ').slice(0, 60)));
  const comp = () => p.evaluate(([k, m]) => Object.keys(((window.__sbx.db.voyages || {})[k] || {})[m]?.completed || {}).length, [KEY, MODE]);
  const reports = () => p.evaluate((k) => Object.values(((window.__sbx.db.voyages || {})[k] || {}).reports || {}).map((r) => `${r.type}:${r.action || ''}:${r.equip || ''}`), KEY);
  //  작업 보고 창에서 1호기를 눌러 등록하고 머리의 ✕ 로 닫는다
  const register = async () => {
    await tap(/작업 보고/, 900);
    if (await btn(/^1호기$/).count()) await tap(/^1호기$/, 1200);
    for (let k = 0; k < 3 && await p.getByText('교대 인계').count(); k++) { await p.getByText('작업 보고', { exact: true }).last().locator('xpath=ancestor::div[.//button][1]').locator('button').last().click(); await p.waitForTimeout(600); }
  };
  const openAuto = async (chip) => {
    await register();
    await p.getByRole('tab', { name: /작업 시작/ }).click(); await p.waitForTimeout(600);
    await tap(/^🤖\s*자동 가이드$/, 900);
    if (await btn(/^좌(현|측) 접안/).count() && !/작업할 베이를 선택하세요/.test(await txt())) { await tap(/^좌(현|측) 접안/); await tap(/^맞습니다$/); }
    if (chip) await tap(chip, 900);
    if (await btn(/호기 그대로$/).count()) await tap(/호기 그대로$/);
  };
  const tier = async (re) => { if (!(await cards()).length) await tap(re, 900); };
  const hatchOk = async (name) => {
    const m = p.locator('[data-hatch-confirm]'); await m.waitFor({ timeout: 4000 }); await shot(name);
    if (await m.locator('[data-hatch-ok]').isDisabled()) await m.locator('[data-hatch-count="1"]').click();
    await m.locator('[data-hatch-ok]').click(); await p.waitForTimeout(1500);
  };
  const confirm = () => p.locator('button:visible:enabled').filter({ hasText: /^(트윈 한 번에 )?(양하|선적)확인/ }).first();
  const enter = async (edit) => { await fix(p, edit); await lib.enter(p, KEY, MODE); };

  //  묶음 — STSE B7·8·9 / B3·4·5, OBWH B5·6·7
  const GRP = { STSE: { a: [7, 8, 9], chipA: /^B7·8·9|^B7/, b: [3, 4, 5], chipB: /^B3·4·5|^B3/ }, OBWH: { a: [5, 6, 7], chipA: /^B5·6·7|^B5/ } };
  const vsl = KEY.split('_')[0];
  const almostHold = (bays) => { let left = null; return stateOf((cn, c) => { if (!bays.includes(B(c)) || !HOLD(c)) return false; if (!left && B(c) % 2 === 0) { left = cn; return false; } return true; }); };

  if (STEP === '1' || STEP === '1b') {
    const g = GRP[vsl], bays = STEP === '1' ? g.a : g.b, chip = STEP === '1' ? g.chipA : g.chipB;
    await enter(almostHold(bays)); await openAuto(chip); await tier(/^홀드|🟠\s*홀드/);
    console.log('홀드 카드', await poses()); await shot(`${STEP}-1_hold_last`);
    await confirm().click(); await p.waitForTimeout(1800);
    console.log('확인 뒤', (await txt()).slice(0, 700)); await shot(`${STEP}-2_close_ask`);
    await tap(/해치커버 클로즈/, 900); await hatchOk(`${STEP}-3_count`);
    console.log('보고', await reports(), '카드', await poses()); await shot(`${STEP}-4_after_close`);
  }
  if (STEP === '2') {
    const g = GRP[vsl];
    await enter(almostHold(g.a)); await openAuto(g.chipA); await tier(/^홀드|🟠\s*홀드/);
    console.log('홀드 카드', await poses()); await shot('2-1_hold_last');
    await confirm().click(); await p.waitForTimeout(2000);
    console.log('확인 뒤 카드', await poses(), '보고', await reports()); await shot('2-2_after');
  }
  if (STEP === '3') {
    await enter(stateOf(() => false)); await openAuto(null);
    const chips = await p.locator('button:visible').filter({ hasText: /^B\d/ }).allInnerTexts(); console.log('장', chips.slice(0, 6));
    await tap(/^B\d/, 900); if (await btn(/호기 그대로$/).count()) await tap(/호기 그대로$/); await tier(/데크/);
    console.log('첫 카드', await poses()); await shot('3-1_first');
    const bb = await confirm().boundingBox(); const at = [bb.x + bb.width / 2, bb.y + bb.height / 2];
    const before = await comp();
    await p.mouse.click(...at); await p.waitForTimeout(300);
    const under = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); const b = e && e.closest('button'); return b ? `${b.getAttribute('data-gw-seal') !== null ? '실번호 ' : ''}${b.innerText.replace(/\s+/g, ' ').slice(0, 40)}` : (e && e.tagName); }, at);
    console.log('0.3초 뒤 그 자리에 있는 것 =', under);
    await p.mouse.click(...at); await p.waitForTimeout(1200);
    const sealOpen = await p.locator('input[placeholder="실번호 입력"]:visible').count();
    console.log(`완료 ${before} → ${await comp()} · 실번호 칸 ${sealOpen ? '열림' : '안 열림'}`); await shot('3-2_double');
    await p.locator('[data-gw-seal]:visible').first().click(); await p.waitForTimeout(500);
    console.log('1초 뒤 실번호 단추', (await p.locator('input[placeholder="실번호 입력"]:visible').count()) ? '듣는다' : '안 듣는다'); await shot('3-3_seal');
  }
  if (STEP === '4') {
    //  2호기가 일부 내린 장을 1호기로 고른다
    const seen = new Map(); const want = vsl === 'OBWH' ? [6, 14] : [8, 16];
    await enter(stateOf((cn, c) => { const k = B(c); if (HOLD(c) || !want.includes(k)) return false; const n = seen.get(k) || 0; if (n >= 3) return false; seen.set(k, n + 1); return { equip: '2호기', by: '김철수', at: Date.now() - 3 * 60000 }; }, (v, comp2) => {
      const E = v.discharge.ediContainers; v.discharge.termWork = {};
      for (const [cn, x] of Object.entries(comp2)) v.discharge.termWork[cn] = { at: x.at, equip: '2호기', pos: `${String(B(E[cn])).padStart(2, '0')}${String(E[cn].row).padStart(2, '0')}${String(E[cn].tier).padStart(2, '0')}` };
    }));
    await register(); await p.getByRole('tab', { name: /작업 시작/ }).click(); await p.waitForTimeout(600);
    await tap(/^🤖\s*자동 가이드$/, 900);
    if (await btn(/^좌(현|측) 접안/).count() && !/작업할 베이를 선택하세요/.test(await txt())) { await tap(/^좌(현|측) 접안/); await tap(/^맞습니다$/); }
    const chipOf = (bay) => p.locator('button:visible:enabled').filter({ hasText: new RegExp(`^B(\\d+·)*${bay}(·|\\D|$)`) }).first();
    await chipOf(want[0]).click(); await p.waitForTimeout(900);
    console.log('첫 장', want[0], '갱 물음', /다른 갱도/.test(await txt())); await shot('4-1_gang');
    await tap(/^1호기 그대로$/); await tier(/데크/);
    const c0 = await comp(); await confirm().click(); await p.waitForTimeout(1800);
    console.log('첫 확인 — 호기 물음', await p.locator('[data-crane-ask]').count(), '완료', c0, '→', await comp()); await shot('4-2_first_confirm');
    await chipOf(want[1]).click(); await p.waitForTimeout(900);
    console.log('다른 장', want[1], '갱 물음', /다른 갱도/.test(await txt())); await shot('4-3_other');
    await tap(/^1호기 그대로$/); await tier(/데크/);
    await confirm().click(); await p.waitForTimeout(1800);
    console.log('다른 장 첫 확인 — 호기 물음', await p.locator('[data-crane-ask]').count()); await shot('4-4_other_confirm');
  }
  if (STEP === '6') {
    await enter(stateOf(() => false, (v) => { const ts = Date.now() - 30 * 60000; v.reports = { [ts]: { ts, by: '클로드', type: 'work_status', action: 'discharge_pause', mode: 'discharge', equip: '1호기', reason: '장비 고장' } }; }));
    await openAuto(/^B\d/); await tier(/데크/);
    console.log('확인 전 띠', await p.locator('[data-resume-missing]:visible').count()); await shot('6-1_before');
    await confirm().click(); await p.waitForTimeout(1800);
    console.log('확인 뒤 띠', await p.locator('[data-resume-missing]:visible').count(), await p.locator('[data-resume-missing]').first().innerText().catch(() => '')); await shot('6-2_band');
    await p.locator('[data-resume-report]:visible').first().click(); await p.waitForTimeout(1200);
    console.log('재개 화면', (await txt()).includes('수동 보고'), '보고', await reports()); await shot('6-3_resume_view');
    await p.locator('button:visible:enabled:not([data-resume-report])').filter({ hasText: /^재개 보고$/ }).first().click(); await p.waitForTimeout(2000);
    await shot('6-4_sent');
    for (const re of [/^닫기$/]) if (await btn(re).count()) await tap(re);
    console.log('보고 뒤', await reports(), '띠', await p.locator('[data-resume-missing]:visible').count()); await shot('6-5_after');
  }
  if (STEP === '9') {
    await enter(stateOf(() => false));
    await register(); await p.getByRole('tab', { name: /작업 시작/ }).click(); await p.waitForTimeout(600);
    await tap(/베이뷰 작업 — |^베이뷰$/, 1200);
    if (await btn(/자동 가이드/).count()) await tap(/자동 가이드/, 1000);
    if (await btn(/^좌(현|측) 접안/).count() && !/작업할 베이를 선택하세요/.test(await txt())) { await tap(/^좌(현|측) 접안/); await tap(/^맞습니다$/); }
    await tap(/^B\d/, 900); if (await btn(/호기 그대로$/).count()) await tap(/호기 그대로$/); await tier(/데크/);
    console.log('카드', await cards(), '테두리(전)', await p.locator('.ring-violet-400').count()); await shot('9-1_before');
    await tap(/🎯 베이모드/, 1500);
    console.log('베이모드', await p.locator('[data-bayview-baymode]').count(), '카드', await cards(), '테두리', await p.locator('.ring-violet-400').count(), '완료', await comp()); await shot('9-2_baymode');
  }
  if (STEP === '8') {
    let one = null;
    await enter(stateOf((cn, c) => { if (!one && !HOLD(c)) { one = cn; return true; } return false; }));
    //  리스트 탭 → 완료한 컨 카드를 눌러 상세 창 → [양하확인 취소]
    await register(); await p.getByRole('tab', { name: /📋|^양하$/ }).first().click(); await p.waitForTimeout(1200);
    const card = p.getByText(one.slice(-4), { exact: false }).first();
    console.log('컨', one, '카드', await card.count());
    const s1 = p.locator('input:not([type="file"]):visible').first();   // 리스트 검색 칸
    if (await s1.count()) { await s1.fill(one.slice(-4)); await p.waitForTimeout(1000); }
    await p.getByText(one.slice(-4), { exact: false }).locator('visible=true').first().click(); await p.waitForTimeout(1500); await shot('8-0_card');
    if (!(await tap(/양하확인 취소/, 900))) console.log('버튼', await lib.btns(p, 600));
    console.log('물음', await p.locator('div.fixed:visible').filter({ hasText: /컨을 배에서/ }).last().innerText().catch(() => '(없음)')); await shot('8-1_cancel_ask');
    await tap(/^닫기$/, 600); console.log('닫은 뒤 완료', await comp()); await shot('8-2_closed');
  }
  if (STEP === '12') {
    p.on('dialog', (d) => { console.log('  물음 —', d.message().replace(/\s+/g, ' ').slice(0, 140)); d.accept(); });
    //  베이뷰 양하 — 확인 → 완료 취소(안 내렸다) → 컨 맞교환 → 다시 확인 몇 대. 카드 자리와 그림 칸 자리를 견준다.
    await enter(stateOf(() => false));
    await register(); await p.getByRole('tab', { name: /작업 시작/ }).click(); await p.waitForTimeout(600);
    await tap(/베이뷰 작업/, 1200); await tap(/자동 가이드/, 1200);
    if (await btn(/^좌(현|측) 접안/).count() && !/작업할 베이를 선택하세요/.test(await txt())) { await tap(/^좌(현|측) 접안/); await tap(/^맞습니다$/); }
    if (process.env.BAY) await tap(new RegExp(process.env.BAY), 1200); if (await btn(/호기 그대로$/).count()) await tap(/호기 그대로$/); await tier(/데크/);
    const card = () => p.evaluate(() => { const e = document.querySelector('[data-gw-card]'); if (!e) return null; const m = e.textContent.match(/(\d{1,2})-(\d\d)-(\d\d)/); const cn = e.getAttribute('data-gw-cn'); const t = e.textContent.replace(cn.slice(0, 4), '').replace(cn.slice(4), ''); const m2 = t.match(/(\d{1,2})-(\d\d)-(\d\d)/) || m; return { cn, pos: m2 ? `${Number(m2[1])}-${m2[2]}-${m2[3]}` : '?' }; });
    //  그림 칸의 로우·단 — 컨 끝 4자리가 적힌 칸과 같은 세로줄의 로우 번호, 같은 가로줄의 단 번호를 읽는다
    const gridPos = (cn) => p.evaluate((tail) => {
      const root = document.querySelector('[data-bayview-bottom]') || document.body;
      //  X-RAY 칸은 별표가 자식으로 붙어 있다 — 글에서 숫자만 남겨 본다
      //  X-RAY 칸은 별표가 자식으로 붙어 있다 — 글에서 숫자 4자리만 남겨 본다
      const star = (t) => /^[★*]?\s*\d{4}\s*[★*]?$/.test(t);
      const leaf = [...root.querySelectorAll('*')].filter((e) => e.getClientRects().length && (!e.children.length || star(e.textContent.trim()))).map((e) => { const r = e.getBoundingClientRect(); const t = e.textContent.trim(); return { t: star(t) ? t.replace(/[^\d]/g, '') : t, x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
      const cell = leaf.find((l) => l.t === tail); if (!cell) return null;
      const row = leaf.filter((l) => /^\d\d$/.test(l.t) && Math.abs(l.x - cell.x) < 12 && l.y < cell.y && +l.t <= 20).sort((a, b) => b.y - a.y)[0];
      const tier = leaf.filter((l) => /^\d{1,2}$/.test(l.t) && Math.abs(l.y - cell.y) < 10 && l.x < cell.x).sort((a, b) => a.x - b.x)[0];
      return `${row ? row.t : '?'}-${tier ? tier.t.padStart(2, '0') : '?'}`;
    }, cn.slice(-4));
    const g4 = (cn) => p.locator('[data-bayview-bottom] button:visible').filter({ hasText: new RegExp(cn.slice(-4)) }).first();
    const goOne = async () => { await confirm().click(); await p.waitForTimeout(1500); };
    const A = await card();
    const B2 = await p.evaluate(([k, cn]) => { const e = window.__sbx.db.voyages[k].discharge.ediContainers; const a = e[cn]; const c = Object.values(e).filter((x) => x.cn !== cn && String(x.bay) === String(a.bay) && x.tier === a.tier && ['iso', 'pol', 'pod', 'fe'].every((f) => x[f] === a[f])).sort((x, y) => Math.abs(x.row - a.row) - Math.abs(y.row - a.row)); return c[0] && { cn: c[0].cn }; }, [KEY, A.cn]);
    console.log('A', A.cn, A.pos, '· 맞교환 상대', B2.cn);
    await goOne(); await shot('12-1_confirm');
    await g4(A.cn).click(); await p.waitForTimeout(900);
    if (!(await btn(/양하확인 취소/).count()) && await btn(/상세/).count()) await tap(/상세/, 800);
    await tap(/양하확인 취소/, 800); await tap(/안 내렸다/, 1500); await shot('12-2_cancel');
    if (!(await btn(/컨 맞교환/).count())) { await g4(A.cn).click(); await p.waitForTimeout(900); if (!(await btn(/컨 맞교환/).count())) await tap(/상세/, 800); }
    if (!(await btn(/컨 맞교환/).count())) { await p.locator('[data-gw-card] button:visible').first().click(); await p.waitForTimeout(900); }
    await tap(/컨 맞교환/, 2000);
    const other = p.getByText(B2.cn.slice(-4), { exact: true }).locator('visible=true').first(); await other.scrollIntoViewIfNeeded(); await other.click(); await p.waitForTimeout(1500);
    console.log('swapFix', JSON.stringify(await p.evaluate((k) => Object.values(window.__sbx.db.voyages[k].swapFix || {}).map((x) => `${x.a}↔${x.b}`), KEY)));
    await shot('12-3_swapped');
    await p.getByRole('tab', { name: /작업 시작/ }).click(); await p.waitForTimeout(1000);
    if (!(await p.locator('[data-bayview]:visible').count())) await tap(/베이뷰 작업/, 1000);
    if (await btn(/이 장으로/).count()) await tap(/이 장으로/, 1200);
    if (!(await card())) { if (await btn(/자동 가이드/).count()) await tap(/자동 가이드/, 1000); if (process.env.BAY) await tap(new RegExp(process.env.BAY), 1200); if (await btn(/호기 그대로$/).count()) await tap(/호기 그대로$/); await tier(/데크/); }
    if (!(await p.locator('[data-bayview-baymode]:visible').count())) await tap(/🎯 베이모드/, 1500);
    let lost = 0, diff = 0;
    for (let i = 1; i <= 10; i++) {
      const c = await card(); if (!c) { console.log('카드 없음'); break; }
      const g = await gridPos(c.cn); const want = c.pos.split('-').slice(1).join('-');
      if (g !== want) diff++; if (/자리 없음/.test(await txt())) lost++;
      console.log(`${i}. ${c.cn} 카드 ${c.pos} · 그림 ${g}`); if (i <= 3 || c.cn === A.cn || c.cn === B2.cn) await shot(`12-4_${i}`);
      await goOne();
    }
    console.log(`자리 없음 화면 ${lost} · 카드≠그림 ${diff} · 완료 ${await comp()}`); await shot('12-5_end');
  }

};
