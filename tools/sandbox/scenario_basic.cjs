// 시험장 기본 시나리오 — 자동 가이드로 호기 → 첫 베이 → 단을 골라 여섯 번 확인하고 순서 창에서 조건 하나를 켠다. 대수가 올라가야 통과.
module.exports = async (p, shot) => {
  const B = (re) => p.locator('button:visible').filter({ hasText: re }).first();
  const btns = async (n = 500) => (await p.locator('button:visible').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' ‖ ').slice(0, n);
  const head = async () => (await p.locator('body').innerText()).match(/(양하|선적) \d+\/\d+/)?.[0];
  const step = async (name, fn) => { try { await fn(); await p.waitForTimeout(1100); await shot(name); return true; } catch (e) { console.log('✘', name, e.message.split('\n')[0].slice(0, 140)); await shot(name + '_실패').catch(() => {}); return false; } };
  const M = process.env.M || 'discharge'; const ko = M === 'loading' ? '선적' : '양하';
  await p.goto('http://127.0.0.1:' + (process.env.PORT||8765) + '/local.html?v=' + (process.env.V || 'PCSZ_2635E') + '&m=' + M, { waitUntil: 'load' });
  await p.waitForTimeout(9000);
  await p.getByRole('tab', { name: /작업 시작/ }).click(); await p.waitForTimeout(800);
  await B(/자동 가이드/).click(); await p.waitForTimeout(500); await B(/1호기/).click(); await p.waitForTimeout(800);
  await step(ko + '_41_베이', async () => { await B(/^B\d/).click({ timeout: 4000 }); });
  console.log('베이 뒤', await btns(300));
  await step(ko + '_42_단', async () => { await B(/^(🔵 )?데크|^(🟤 )?홀드|데크 \d+|홀드 \d+/).click({ timeout: 4000 }); });
  console.log('단 뒤', await btns(400));
  let ok = 0; for (let i = 0; i < 6; i += 1) { const b = B(new RegExp(ko + '확인|한 번에')); if (!(await b.count())) break; await b.click(); await p.waitForTimeout(700); const y = B(/^(예|확인|네|계속)$/); if (await y.count()) { await y.click(); await p.waitForTimeout(400); } ok += 1; }
  await shot(ko + '_43_확인' + ok + '번'); console.log('확인', ok, '번 →', await head());
  await step(ko + '_44_순서창', async () => { await p.locator('[data-gw-order-row]:visible,[data-gw-order-btn]:visible').first().click({ timeout: 4000 }); });
  await step(ko + '_45_조건_20부터', async () => { await B(/^20부터/).click({ timeout: 3000 }); });
  await p.locator('button:visible').filter({ hasText: /^닫기$/ }).first().click().catch(() => {});
  const h = await head(); console.log('끝', h, '| 메모리 기록', await p.evaluate(() => window.__sbx.log.length));
  if (!h || !ok || /\b0\//.test(h)) throw new Error('대수가 올라가지 않았다 — ' + h);
};
