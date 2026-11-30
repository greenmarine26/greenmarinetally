// 시험장 시나리오 공용 — «클로드»로 로그인해 항차 작업 화면까지 들어가는 길과 자주 쓰는 도우미
exports.enter = async (p, key, mode) => {
  await p.goto(`http://127.0.0.1:${process.env.PORT||8765}/page.html?v=${key}&as=클로드${process.env.RAW ? '&raw=1' : ''}`, { waitUntil: 'load' }); await p.waitForTimeout(8000);
  await p.locator('input').first().fill('클로드'); await p.waitForTimeout(300);
  await p.getByText('선택', { exact: true }).first().click(); await p.waitForTimeout(400);
  await p.locator('button').filter({ hasText: /님으로 시작/ }).last().click(); await p.waitForTimeout(2500);
  await p.evaluate(([k, m]) => { location.hash = `#/voyage/${k}/${m}`; }, [key, mode]); await p.waitForTimeout(2500);
  const go = p.locator('button:visible').filter({ hasText: /^시작하기$/ }).first(); if (await go.count()) { await go.click(); await p.waitForTimeout(500); }
  await p.getByRole('tab', { name: /작업 시작/ }).click(); await p.waitForTimeout(800);
};
exports.B = (p) => (re) => p.locator('button:visible:enabled').filter({ hasText: re }).first();
exports.btns = async (p, n = 900) => (await p.locator('button:visible').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' ‖ ').slice(-n);
/** 관리자(테스터)는 그 배에 작업자로 등록해야 확인이 이름·호기로 남는다 — 작업 보고 창에서 호기를 눌러 등록한다(앱이 정한 길 그대로). */
exports.register = async (p, eq) => {
  await exports.B(p)(/작업 보고/).click(); await p.waitForTimeout(900);
  const b = p.locator('button:visible:enabled').filter({ hasText: new RegExp('^' + eq + '$') }).first();
  if (await b.count()) { await b.click(); await p.waitForTimeout(1200); }
  const c = p.locator('button:visible:enabled').filter({ hasText: /^닫기$/ }).first(); if (await c.count()) { await c.click(); await p.waitForTimeout(400); }
  //  등록하면 작업 보고 창이 이어서 뜬다 — 글자 없는 ✕ 단추라 창 머리의 마지막 단추를 누른다
  const head = p.locator('div:visible').filter({ has: p.locator('text=새 작업 시작') }).last();
  if (await p.locator('text=새 작업 시작').count()) { const x = p.locator('button:visible').filter({ has: p.locator('svg') }).filter({ hasNotText: /./ }); const n = await x.count(); for (let i = n - 1; i >= 0; i -= 1) { const bb = await x.nth(i).boundingBox(); if (bb && bb.y > 300) { await x.nth(i).click(); break; } } await p.waitForTimeout(500); }
  if (await p.locator('text=새 작업 시작').count()) { await p.keyboard.press('Escape'); await p.waitForTimeout(400); }
};
