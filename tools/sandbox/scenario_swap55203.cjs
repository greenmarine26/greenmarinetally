// 5.52-03 시험장 — 양하 자동 가이드(4호기)에서 [다른 컨]을 연달아 골라 확인하고, 고른 컨이 카드 칸에 배치되는지·다음 카드가 같은 칸을 다시 가리키지 않는지 본다. 끝에 «40부터»를 눌러 카드가 바뀌는지 본다.
module.exports = async (p, shot) => {
  const B = (re) => p.locator('button:visible:enabled').filter({ hasText: re }).first();
  const V = process.env.V || 'DPRT_2614N';
  p.on('console', (m) => { const t = m.text(); if (/맞교환|추정|터미널 자리|반영 실패/.test(t)) console.log('콘솔', m.type(), t.slice(0, 400)); });
  await p.goto('http://127.0.0.1:' + (process.env.PORT || 8765) + '/local.html?v=' + V + '&m=discharge', { waitUntil: 'load' });
  await p.waitForTimeout(9000);
  await p.getByRole('tab', { name: /작업 시작/ }).click(); await p.waitForTimeout(800);
  await B(/자동 가이드/).click(); await p.waitForTimeout(500); await B(/4호기/).click().catch((e) => console.log('호기', e.message.slice(0,60))); await p.waitForTimeout(800);
  await shot('swap_000_호기뒤'); console.log('단추', (await p.locator('button:visible').allInnerTexts()).map((t)=>t.replace(/\s+/g,' ').trim()).filter(Boolean).join(' ‖ ').slice(0,700));
  await B(new RegExp(process.env.BAY || 'B?26')).click({ timeout: 4000 }).catch((e) => console.log('베이 단추', e.message.slice(0, 80)));
  await p.waitForTimeout(800);
  await B(/^(🔵 )?데크|데크 \d+/).click({ timeout: 4000 }).catch((e) => console.log('단 단추', e.message.slice(0, 80)));
  await p.waitForTimeout(1200); await shot('swap_00_시작');
  const mem = () => p.evaluate((v) => { const d = window.__sbx.db.voyages[v].discharge; return { rec: d.records || {}, comp: Object.keys(d.completed || {}) }; }, V);
  const cardOf = async () => p.evaluate(() => { const t = document.body.innerText; const m = t.match(/([A-Z]{4})\s*(\d{3})\s*(\d{4})\s*\n?\s*(\d{2})-(\d{2})-(\d{2})/); return m ? { cn: m[1] + m[2] + m[3], pos: `${m[4]}-${m[5]}-${m[6]}` } : null; });
  let prevSlot = null; const res = [];
  for (let i = 0; i < Number(process.env.N || 4); i += 1) {
    const card = await cardOf(); if (!card) { console.log('카드 못 읽음'); break; }
    if (prevSlot && card.pos === prevSlot) res.push(`✘ ${i} 같은 칸 다시 ${card.pos}`);
    { const k = B(/^자동 그대로$/); if (await k.count()) { await k.click(); await p.waitForTimeout(500); res.push(`   (창 «순서가 3번 연속 달랐습니다» → 자동 그대로)`); } }
    if (process.env.ALT && i > 0 && i % 2 === Number(process.env.ALT) % 2) {
      await B(/^✓?\s*양하확인$|양하확인$/).click({ timeout: 4000 }); await p.waitForTimeout(1800);
      const m2 = await mem(); const r = m2.rec[card.cn] || {};
      res.push(`${i + 1}. 카드 그대로 ${card.cn} ${card.pos} → 적힌 자리 ${r.bay_actual ? String(r.bay_actual).padStart(2, '0') + '-' + r.row_actual + '-' + r.tier_actual : '없음'}`);
      prevSlot = card.pos; continue;
    }
    await B(/^다른 컨$/).click({ timeout: 4000 }); await p.waitForTimeout(700);
    const picks = p.locator('button:visible:enabled').filter({ hasText: /^[A-Z]{4}\s*\d{3}\s*\d{4}[\s\S]*\d{2}-\d{2}-\d{2}/ });
    const n = await picks.count(); let picked = null; const top = card.pos.slice(-2);
    for (const want of [top, '']) { for (let k = 0; k < n && !picked; k += 1) { const t = (await picks.nth(k).innerText()).replace(/\s+/g, ' '); if (!t.replace(/\s/g, '').includes(card.cn) && t.trim().endsWith(want)) { await picks.nth(k).click(); picked = t.slice(0, 60); } } if (picked) break; }
    await p.waitForTimeout(700); await shot(`swap_${i + 1}_고름`);
    const go = B(/양하확인/); await go.click({ timeout: 4000 }); await p.waitForTimeout(600);
    const yes = B(/^(예|확인|그래도 넣는다)$/); if (await yes.count()) { await yes.click(); await p.waitForTimeout(600); }
    await p.waitForTimeout(1200); await shot(`swap_${i + 1}_뒤`);
    const m = await mem(); const done = m.comp.filter((c) => c !== card.cn);
    const pk = Object.entries(m.rec).filter(([cn, r]) => r && r.bay_actual && r.actual_by).map(([cn, r]) => `${cn}@${String(r.bay_actual).padStart(2, '0')}-${r.row_actual}-${r.tier_actual}`);
    res.push(`${i + 1}. 카드 ${card.cn} ${card.pos} · 고름 ${picked} · 사람이 적은 자리 ${pk.join(', ') || '없음'}`);
    prevSlot = card.pos;
  }
  { const k = B(/^자동 그대로$/); if (await k.count()) { await k.click(); await p.waitForTimeout(500); } }
  if (process.env.PROBE) { await B(/^다른 컨$/).click(); await p.waitForTimeout(500); await p.locator('input:visible').last().fill(process.env.PROBE); await p.waitForTimeout(1200); await shot('swap_probe'); require('fs').writeFileSync('/home/claude/sim/sbxdump.json', JSON.stringify(await p.evaluate(() => window.__sbx.db.voyages.DPRT_2614N))); console.log('찾기', (await p.locator('body').innerText()).split('\n').filter((l) => l.includes(process.env.PROBE.slice(-4)) || /자리|미정|창고/.test(l)).slice(0, 12).join(' | ')); return; }
  const before = await cardOf();
  await p.locator('[data-gw-order-row]:visible,[data-gw-order-btn]:visible').first().click({ timeout: 4000 }).catch(() => {});
  await p.waitForTimeout(600); await B(/^20부터/).click({ timeout: 3000 }).catch((e) => console.log('20부터', e.message.slice(0, 60)));
  await p.locator('button:visible').filter({ hasText: /^닫기$/ }).first().click().catch(() => {}); await p.waitForTimeout(1200);
  const after = await cardOf(); await shot('swap_9_20부터');
  res.push(`조건 «20부터» 누름 — 카드 ${before && before.cn} → ${after && after.cn}`);
  console.log(res.join('\n'));
};
