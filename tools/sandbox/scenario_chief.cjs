// 시험장 시나리오 — 수석 상황판. 등록된 항차 전부(?all=1)를 올려 «클로드»로 들어가 상황판을 컴·폰 크기로 찍는다.
//   환경값 IDLE=1(작업 중 표식을 지워 대기 화면으로) · KEEP=키,…(IDLE 이어도 그대로 둘 배) · PANEL=1([📋 자료·브리핑] 단추를 눌러 옆 칸을 연다) · VOICE=1(스피커 단추를 눌러 본다) · TAG=이름
module.exports = async (p, shot) => {
  const E = process.env; const tag = E.TAG || (E.IDLE ? 'idle' : 'live');
  p.on('console', (m) => { if (/대기 화면/.test(m.text())) console.log('경고', m.text().slice(0, 300)); });
  await p.setViewportSize({ width: Number(E.W) || 1600, height: Number(E.H) || 900 });
  await p.goto(`http://127.0.0.1:${E.PORT || 8765}/page.html?all=1&as=클로드${E.IDLE ? '&idle=1' : ''}${E.KEEP ? '&keep=' + E.KEEP : ''}`, { waitUntil: 'load' }); await p.waitForTimeout(12000);
  await p.locator('input').first().fill('클로드'); await p.waitForTimeout(300);
  await p.getByText('선택', { exact: true }).first().click(); await p.waitForTimeout(400);
  await p.locator('button').filter({ hasText: /님으로 시작/ }).last().click(); await p.waitForTimeout(2500);
  await p.evaluate(() => { location.hash = '#/chief'; }); await p.waitForTimeout(5000);
  const go = p.locator('button:visible').filter({ hasText: /^시작하기$/ }).first(); if (await go.count()) { await go.click(); await p.waitForTimeout(1200); }
  const info = async () => p.evaluate(() => ({ idle: (document.querySelector('[data-chief-idle]') || {}).dataset ? document.querySelector('[data-chief-idle]').dataset.chiefIdle : null,
    rows: document.querySelectorAll('[data-idle-row]').length, special: document.querySelectorAll('[data-idle-special="1"]').length,
    brief: (document.querySelector('[data-idle-brief]') || { dataset: {} }).dataset.idleBrief || null, text: ((document.querySelector('[data-idle-brief-text]') || {}).innerText || '').slice(0, 200),
    board: document.querySelectorAll('[data-board-row]').length, toggle: !!document.querySelector('[data-chief-idle-toggle]'), voice: (document.querySelector('[data-idle-voice]') || { dataset: {} }).dataset.idleVoice || null,
    scroll: document.documentElement.scrollHeight - window.innerHeight }));
  console.log('처음', JSON.stringify(await info()));
  if (E.PANEL) { const b = p.locator('[data-chief-idle-toggle]').first(); if (await b.count()) { await b.click(); await p.waitForTimeout(2500); console.log('옆 칸 엶', JSON.stringify(await info())); } else console.log('✗ [자료·브리핑] 단추가 없다'); }
  if (E.PANEL && E.PICK) { const sc = p.locator('[data-idle-scroll]').first(); await sc.evaluate((el) => { el.scrollTop = el.scrollHeight; }); await p.waitForTimeout(400);
    await p.locator('[data-idle-row="' + E.PICK + '"]').first().click(); await p.waitForTimeout(1500);
    console.log('아래 줄 누름', E.PICK, JSON.stringify({ top: await sc.evaluate((el) => el.scrollTop), brief: (await info()).brief })); }
  await shot(`chief_${tag}_pc`);
  const first = (await info()).brief;
  if (E.ROTATE) { await p.waitForTimeout(22000); const n = (await info()).brief; console.log('22초 뒤', first, '→', n, first !== n ? '넘어감' : '그대로'); await shot(`chief_${tag}_pc_2`); }
  if (E.VOICE) { await p.locator('[data-idle-voice]').first().click(); await p.waitForTimeout(800); console.log('스피커', JSON.stringify(await info())); await shot(`chief_${tag}_pc_voice`); await p.locator('[data-idle-voice]').first().click(); await p.waitForTimeout(300); }
  if (E.PANEL && E.CLOSE) { await p.locator('[data-idle-close]').first().click(); await p.waitForTimeout(1500); console.log('닫음', JSON.stringify(await info())); await shot(`chief_${tag}_pc_closed`); await p.locator('[data-chief-idle-toggle]').first().click(); await p.waitForTimeout(1500); }
  await p.setViewportSize({ width: 390, height: 800 }); await p.waitForTimeout(3000);
  console.log('폰', JSON.stringify(await info()));
  await p.screenshot({ path: `${E.SHOTS || '/tmp/gm_sandbox/shots'}/chief_${tag}_phone.png`, fullPage: true }); console.log('찍음', `chief_${tag}_phone`);
};
