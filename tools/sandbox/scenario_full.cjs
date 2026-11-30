// 시험장 전체 시나리오 — 자동 가이드로 베이·단을 차례로 골라 «확인» 을 남은 대수가 0 이 될 때까지 누른다. 막히면 그 화면을 찍고 멈춘다.
//   환경변수 V=항차키 M=discharge|loading ROW=land|sea(선택) PREF=«20부터» 같은 조건 단추 글(선택) LO=«로우 순서»·«포트 블록»(선적 묶음, 선택) CAP=최대 초(기본 480)
module.exports = async (p, shot) => {
  const B = (re) => p.locator('button:visible:enabled').filter({ hasText: re }).first();
  const body = async () => p.locator('body').innerText();
  const head = async () => (await body()).match(/(양하|선적) (\d+)\/(\d+)/);
  const M = process.env.M || 'discharge'; const ko = M === 'loading' ? '선적' : '양하'; const CAP = (Number(process.env.CAP) || 480) * 1000; const t0 = Date.now();
  await p.goto('http://127.0.0.1:' + (process.env.PORT||8765) + '/local.html?v=' + (process.env.V || 'PCSZ_2635E') + '&m=' + M, { waitUntil: 'load' });
  await p.waitForTimeout(9000);
  await p.getByRole('tab', { name: /작업 시작/ }).click(); await p.waitForTimeout(700);
  await B(/자동 가이드/).click(); await p.waitForTimeout(400); await B(/1호기/).click(); await p.waitForTimeout(700);
  if (process.env.ROW || process.env.PREF || process.env.LO) {
    await p.locator('[data-gw-order-btn]:visible').first().click(); await p.waitForTimeout(500);
    if (process.env.ROW) await p.locator(`[data-gw-row-pick="${process.env.ROW}"]:visible`).first().click();
    if (process.env.LO) await B(new RegExp('^' + process.env.LO)).click();
    for (const pf of String(process.env.PREF || '').split(',').filter(Boolean)) { await B(new RegExp('^' + pf)).click(); await p.waitForTimeout(250); }
    await p.waitForTimeout(400); await shot(`${ko}_전체_00_순서설정`);
    await p.locator('button:visible').filter({ hasText: /^닫기$/ }).first().click().catch(() => {}); await p.waitForTimeout(300);
  }
  let clicks = 0, stuck = 0, last = -1, bays = 0, order = [];
  while (Date.now() - t0 < CAP) {
    const h = await head(); const done = h ? Number(h[2]) : -1; const tot = h ? Number(h[3]) : 0;
    if (h && done >= tot) break;
    const c = B(new RegExp(ko + '확인|한 번에'));
    if (await c.count()) {
      if (order.length < 400) { const cn = (await body()).match(/\b[A-Z]{4}\s?\d{3}\s?\d{4}\b/); if (cn) order.push(cn[0].replace(/\s/g, '')); }
      await c.click(); clicks += 1; await p.waitForTimeout(260);
      const y = B(/^(예|확인|네|계속|그래도 진행)$/); if (await y.count()) { await y.click(); await p.waitForTimeout(200); }
    } else {
      const t = B(/(데크|홀드) ?\d+개/); const b = B(/^B\d[\d·]*(?! ?변경)(?=빈| |$)/);
      if (await t.count()) { await t.click(); await p.waitForTimeout(500); }
      else if (await b.count()) { await b.click(); bays += 1; await p.waitForTimeout(500); }
      else { const bk = B(/전 화면|◀/); if (await bk.count()) { await bk.click(); await p.waitForTimeout(500); } else { await p.waitForTimeout(400); } }
    }
    if (done === last) { stuck += 1; if (stuck > 40) { console.log('막힘 — 대수가 안 오른다'); const bt = (await p.locator('button:visible').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' ‖ '); console.log('단추', bt.slice(-900)); await shot(`${ko}_전체_막힘`); break; } } else { stuck = 0; last = done; }
  }
  const h = await head(); await shot(`${ko}_전체_끝`);
  console.log(`결과 ${ko} ${h ? h[2] + '/' + h[3] : '?'} · 확인 누름 ${clicks} · 베이 고름 ${bays} · ${Math.round((Date.now() - t0) / 1000)}초 · 메모리 기록 ${await p.evaluate(() => window.__sbx.log.length)}`);
  console.log('처음 12대', order.slice(0, 12).join(' '));
  require('fs').writeFileSync(`/tmp/gm_sandbox/order_${M}_${process.env.TAG || 'base'}.json`, JSON.stringify(order));
  if (!h || Number(h[2]) < Number(h[3])) throw new Error('끝까지 못 갔다 — ' + (h ? h[0] : '?'));
};
