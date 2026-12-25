// 5.76 관리자 호기 보기 시험 — 관리자로 1→2→3호기를 지금 화면·새 화면에서 오가며 사진을 찍는다(360·390·1280).
//   실 DB 로는 GET 도 나가지 않는다(항차 사본 W571_REF). 쓰는 법: V=STSE_2699E M=discharge W571_REF=… node tools/sandbox/run.cjs <local 아닌 번들> tools/sandbox/scenario_adminview576.cjs
const fs = require('fs');
const lib = require('./lib.cjs');

module.exports = async (p, shot) => {
  const REF = process.env.W571_REF; if (!REF) throw new Error('W571_REF(항차 사본 폴더)가 없다 — 실 DB 로는 나가지 않는다');
  const V = process.env.V || 'STSE_2699E', M = process.env.M || 'discharge';
  const bad = [];
  const check = (ok, what) => { console.log(ok ? '  ✔' : '  ✘', what); if (!ok) bad.push(what); };
  await p.route((u) => u.hostname !== '127.0.0.1', async (route) => {
    const r = route.request(); const u = new URL(r.url());
    if (!/firebasedatabase\.app$/.test(u.hostname) || r.method() !== 'GET') return route.abort();
    const path = decodeURIComponent(u.pathname).replace(/^\//, '').replace(/\.json$/, '');
    const m = path.match(/^archive\/([\w-]+)$/);
    const f = m ? `${REF}/voy/${m[1]}.json` : (/^\w+$/.test(path) ? `${REF}/${path}.json` : null);
    return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: f && fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : 'null' });
  });
  await p.clock.setFixedTime(Date.parse('2026-12-25T10:00:00+09:00'));
  const wait = (ms = 900) => p.waitForTimeout(ms);
  await lib.enter(p, V, M);
  //  터미널 실적 — 세 호기가 서로 다른 데크 베이에서 일한 것처럼 메모리에만 넣는다
  const bays = await p.evaluate((m) => {
    const S = window.__sbx, v = S.db.voyages[window.__sbxKey], E = v[m].ediContainers;
    v.info.berthSide = 'starboard';
    const by = {};
    for (const [cn, c] of Object.entries(E)) if (parseInt(c.tier, 10) >= 80) { const b = parseInt(c.bay, 10); (by[b] = by[b] || []).push(cn); }
    const top = Object.keys(by).map(Number).sort((a, b) => by[b].length - by[a].length).slice(0, 3).sort((a, b) => a - b);
    v[m].termWork = {};
    top.forEach((b, i) => { const cn = by[b][by[b].length - 1], c = E[cn]; v[m].termWork[cn] = { at: Date.now() - (3 - i) * 60000, equip: `${i + 1}호기`, pos: `${String(b).padStart(2, '0')}${c.row}${c.tier}` }; });
    for (const s of S.subs) { try { s.cb(window.__sbxSnap(s.path)); } catch (e) { console.error(e); } }
    return top;
  }, M);
  console.log('호기별 베이', JSON.stringify(bays));
  await wait(2500);
  const writes = () => p.evaluate(() => window.__sbx.log.filter((x) => /^voyages|^activeWork/.test(x.path) || x.path === '').map((x) => x.op + ' ' + x.path));
  const w0 = (await writes()).length;
  const device = () => p.evaluate(() => JSON.stringify(['gm_equip_no', 'gm_equip_picks'].map((k) => localStorage.getItem(k))));
  const dev0 = await device();
  const crane = async (n) => { await p.locator(`[data-view-crane="${n}호기"]:visible`).last().click({ timeout: 5000 }); await wait(2500); };
  const text = (sel) => p.evaluate((s) => (document.querySelector(s)?.innerText || '').replace(/\s+/g, ' ').trim(), sel);
  const W = [[390, 800], [360, 740], [1280, 800]];
  const shots = async (name) => { for (const [w, h] of W) { await p.setViewportSize({ width: w, height: h }); await wait(700); await shot(`av_${name}_${w}`); } await p.setViewportSize({ width: 390, height: 800 }); await wait(500); };

  await shots('0_작업시작');
  check((await p.locator('[data-view-bar]:visible').count()) > 0, '작업 시작에 «보기만» 줄이 있다');
  for (const n of [1, 2, 3]) {
    await crane(n);
    const chip = await text('[data-bayview-follow]'), title = await text('[data-bayview-title]');
    check(chip.includes(`${n}호기`), `지금 화면 ${n}호기 — 따라가기 «${chip}» · «${title}» · 머리띠 «${await text('[data-equip-btn]')}»`);
    await shots(`1_지금화면_${n}호기`);
  }
  await p.locator('[data-view-end]:visible').last().click(); await wait(2000);
  check((await p.locator('[data-view-end]:visible').count()) === 0, '지금 화면 [보기 끝]');
  await shot('av_2_지금화면_보기끝_390');
  await p.evaluate(() => { localStorage.setItem('t1_scr_work', '1'); window.dispatchEvent(new Event('t1-screen')); });
  await wait(1500);
  if (!(await p.locator('[data-w2-head]:visible').count())) { const b = p.locator('button:visible').filter({ hasText: /베이뷰 작업/ }).first(); if (await b.count()) { await b.click(); await wait(1800); } }
  for (const n of [1, 2, 3]) {
    await crane(n);
    const head = await text('[data-w2-head]');
    check(head.includes(`${n}호기`) && head.includes('보기만'), `새 화면 ${n}호기 — «${head}»`);
    await shots(`3_새화면_${n}호기`);
  }
  //  장 고르기 판이 «보기만» 줄을 가리지 않는가
  await p.locator('[data-w2-head] .w2-title').first().click(); await wait(900);
  await shots('4_새화면_장고르기판');
  await p.keyboard.press('Escape'); await wait(500);
  check((await writes()).length === w0, `항차·작업 표 쓰기 ${(await writes()).length - w0}`);
  check((await device()) === dev0, `기기 호기·고른 기록 그대로 ${dev0} → ${await device()}`);
  console.log(bad.length ? `✗ 실패 ${bad.length}` : '✓ 전부 통과');
};
