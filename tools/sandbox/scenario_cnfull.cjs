// 시험장 시나리오 — 컨번호 전체 표기·호출(5.34). 자동 가이드 카드에서 앱이 실제로 부르는 말을 잡아 적고, 화면에 끝 네 자리만 적힌 알림이 없는지 본다.
module.exports = async (p, shot) => {
  const B = (re) => p.locator('button:visible').filter({ hasText: re }).first();
  const M = process.env.M || 'loading'; const ko = M === 'loading' ? '선적' : '양하';
  await p.addInitScript(() => { window.__said = []; const S = window.speechSynthesis; if (S) { S.speak = (u) => { window.__said.push(String(u && u.text)); try { u.onend && u.onend(); } catch (e) { console.warn(e); } }; S.cancel = () => {}; } try { localStorage.setItem('gm_voice_on', '1'); } catch (e) { console.warn(e); } });
  await p.setViewportSize({ width: Number(process.env.W) || 430, height: 900 });
  await p.goto('http://127.0.0.1:' + (process.env.PORT || 8765) + '/local.html?v=' + (process.env.V || 'PCSZ_2635E') + '&m=' + M, { waitUntil: 'load' });
  await p.waitForTimeout(9000);
  await p.getByRole('tab', { name: /작업 시작/ }).click(); await p.waitForTimeout(800);
  await B(/자동 가이드/).click(); await p.waitForTimeout(500); await B(new RegExp(process.env.EQ || '1호기')).click(); await p.waitForTimeout(900);
  await B(/^B\d/).click({ timeout: 4000 }).catch((e) => console.log('베이 단추 없음', e.message.slice(0, 60))); await p.waitForTimeout(900);
  await B(/^(🔵 )?데크|^(🟤 )?홀드|데크 \d+|홀드 \d+/).click({ timeout: 4000 }).catch((e) => console.log('단 단추 없음', e.message.slice(0, 60))); await p.waitForTimeout(1500);
  const v = p.locator('button:visible').filter({ hasText: /🔇|🔊|음성|소리/ }).first(); console.log('소리 단추', await v.count() ? (await v.innerText()).replace(/\s+/g, ' ').slice(0, 30) : '없음');
  await shot('cnfull_1_카드');
  for (let i = 0; i < 3; i += 1) { const b = B(new RegExp(ko + '확인|한 번에')); if (!(await b.count())) break; await b.click(); await p.waitForTimeout(900); const y = B(/^(예|확인|네|계속|그래도 넣는다|자동 그대로)$/); if (await y.count()) { await y.click(); await p.waitForTimeout(500); } }
  await shot('cnfull_2_확인뒤');
  const ex = B(/위치 틀림/); if (await ex.count()) { await ex.click(); await p.waitForTimeout(900); await shot('cnfull_3_위치틀림'); console.log('위치 틀림 단추들', (await p.locator('button:visible').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim()).filter((t) => /^(앞|뒤) /.test(t)).join(' ‖ ')); }
  console.log('부른 말', JSON.stringify(await p.evaluate(() => window.__said.slice(0, 12)), null, 0));
};
