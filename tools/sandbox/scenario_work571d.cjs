// 5.76 새 작업 화면 시험 ④ — 안 눌러 본 배: PART=rzor(LOLO, 베이뷰 쪽 HTML 을 남긴다) · key(OBWH 키자리 컨마다 경고 줄) · view(조회만 쓰기 0) · list(리스트만 선적) · mine(1호기만 끝) · wide(1280×800).
//   실 DB 로는 GET 도 나가지 않는다(항차 사본 W571_REF). 쓰는 법: PART=key V=OBWH_2825E M=discharge W571_REF=… node tools/sandbox/run.cjs <번들> tools/sandbox/scenario_work571d.cjs
const fs = require('fs');

module.exports = async (p, shot) => {
  const REF = process.env.W571_REF; if (!REF) throw new Error('W571_REF(항차 사본 폴더)가 없다 — 실 DB 로는 나가지 않는다');
  const V = process.env.V, M = process.env.M || 'discharge', PART = process.env.PART, OUT = process.env.OUT;
  const outside = [], bad = [];
  const check = (ok, what) => { console.log(ok ? '  ✔' : '  ✘', what); if (!ok) bad.push(what); };
  await p.route((u) => u.hostname !== '127.0.0.1', async (route) => {
    const r = route.request(); const u = new URL(r.url());
    if (!/firebasedatabase\.app$/.test(u.hostname) || r.method() !== 'GET') { outside.push(r.method() + ' ' + u.hostname); return route.abort(); }
    const path = decodeURIComponent(u.pathname).replace(/^\//, '').replace(/\.json$/, '');
    const m = path.match(/^archive\/([\w-]+)$/);
    const f = m ? `${REF}/voy/${m[1]}.json` : (/^\w+$/.test(path) ? `${REF}/${path}.json` : null);
    return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: f && fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : 'null' });
  });
  await p.clock.setFixedTime(Date.parse('2026-12-25T10:00:00+09:00'));
  await p.addInitScript((view) => {
    localStorage.setItem('gm_equip_no', '1호기');
    if (view) {
      const ymd = '2026-12-25';
      for (const s of [localStorage, sessionStorage]) { s.setItem('tallyone_work_choice', JSON.stringify({ name: '클로드', ymd, mode: 'view', voyageKey: '', equip: '', at: 1 })); }
      window.__viewName = ymd;
    }
    Object.defineProperty(navigator, 'share', { configurable: true, value: async () => {} });
  }, PART === 'view');
  if (PART === 'view') await p.addInitScript(() => { const K = Object.keys; try { for (const k of ['gm_me_today', 'tallyone_me_today']) localStorage.setItem(k, JSON.stringify({ name: '클로드', ymd: '2026-12-25' })); } catch (e) { console.warn(e); } return K; });
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8765}/local.html?v=${V}&m=${M}`, { waitUntil: 'load' });
  await p.waitForTimeout(6000);
  const wait = (ms = 700) => p.waitForTimeout(ms);
  const vis = (re) => p.locator('button:visible:enabled').filter({ hasText: re }).first();
  const tap = async (l, ms = 700) => { if (!(await l.count())) return false; await l.click({ timeout: 4000 }).catch((e) => console.warn('못 누름', e.message.split('\n')[0])); await wait(ms); return true; };
  const policy = async () => { if (!(await p.getByText('선박 실 정책').count())) return; const b = p.locator('button:visible:enabled').filter({ hasText: /^\s*(저장|저장하기|취소|닫기|나중에)\s*$/ }).last(); if (await b.count()) await b.click(); else await p.keyboard.press('Escape'); await wait(500); };
  const setNew = async () => { await p.evaluate(() => { localStorage.setItem('t1_scr_work', '1'); window.dispatchEvent(new Event('t1-screen')); }); await wait(1500); };
  const poke = (fn, arg) => p.evaluate(([src, a]) => { const S = window.__sbx; const v = S.db.voyages[window.__sbxKey]; new Function('v', 'a', src)(v, a); for (const s of S.subs) { try { s.cb(window.__sbxSnap(s.path)); } catch (e) { console.error(e); } } }, [fn, arg]);
  const body = () => p.evaluate(() => { const b = document.querySelector('[data-w2-body]'); return b ? { scene: b.getAttribute('data-w2-body'), text: b.innerText.replace(/\n+/g, ' / '), go: b.querySelector('[data-w2-go]')?.textContent || '', off: !!b.querySelector('[data-w2-go]')?.disabled, warn: b.querySelector('[data-w2-warn]')?.textContent || '', cns: [...b.querySelectorAll('[data-w2-cn]')].map((e) => e.getAttribute('data-w2-cn')) } : null; });
  const writes = () => p.evaluate(() => window.__sbx.log.filter((x) => /^voyages|^activeWork/.test(x.path) || x.path === '').map((x) => x.op + ' ' + x.path));
  if (PART === 'list') {
    //  선적 EDI 를 지우고 리스트 줄(자리 없음)만 남긴다
    await poke(`const L = v.loading; const rec = {}; for (const [cn, c] of Object.entries(L.ediContainers)) rec[cn] = { cn, fe: c.fe || 'F', iso: c.iso || '22G1', pol: 'PTK', pod: c.pod || '', sl: c.sl || '', _source: 'list' }; L.records = rec; delete L.ediContainers; delete L.raw; delete L.prePlan;`);
    await wait(1500);
  }
  await policy();
  await p.getByRole('tab', { name: /작업 시작/ }).click(); await wait(900);
  if (PART === 'rzor') {
    await setNew();
    const html = await p.evaluate(() => document.getElementById('root').innerHTML.replace(/<[^>]*sbx[^>]*>/g, ''));
    fs.writeFileSync(OUT, html);
    check((await p.locator('[data-w2-head], [data-w2-body]').count()) === 0, `LOLO 배에는 새 화면이 뜨지 않는다 · HTML ${html.length}글자`);
    await shot(`d_rzor_${M}`);
  } else {
    await tap(vis(/베이뷰 작업/), 1500);
    await tap(vis(/자동 가이드/), 900);
    await policy();
    await setNew(); await policy();
  }
  const pickChip = async (i = 0) => { if (!(await p.locator('[data-w2-sheet]:not([hidden])').count())) await tap(p.locator('[data-w2-head] .w2-title').first()); return tap(p.locator('[data-w2-chip]:visible').nth(i), 1200); };
  if (PART === 'key') {
    await pickChip(0);
    const list = await p.evaluate(() => Object.values(window.__sbx.db.voyages[window.__sbxKey].discharge.ediContainers).map((c) => [c.cn || '', c.bay, c.row, c.tier]));
    const SLOTS = ['07-03-02', '07-04-02', '07-05-04', '07-06-04', '11-05-02', '11-06-02', '11-07-04', '11-08-04', '15-07-02', '15-08-02'];
    const two = (v) => String(parseInt(v, 10)).padStart(2, '0');
    const keys = await p.evaluate(() => Object.keys(window.__sbx.db.voyages[window.__sbxKey].discharge.ediContainers));
    const at = list.map((x, i) => ({ cn: keys[i], b: parseInt(x[1], 10), r: two(x[2]), t: parseInt(x[3], 10) }));
    let cells = 0, cns = 0;
    for (const s of SLOTS) {
      const [b, r, t] = s.split('-'); const B = +b;
      //  그 칸 바로 위 한 단 — 20피트(같은 베이) 또는 40피트(이웃 짝수 베이)
      const above = at.filter((c) => c.r === r && c.t === +t + 2 && (c.b === B || (c.b % 2 === 0 && Math.abs(c.b - B) === 1)));
      if (!above.length) { console.log('  — 키자리', s, '바로 위에 자료의 컨이 없다'); continue; }
      cells += 1;
      for (const c of above) {
        //  그 컨을 카드로 — 장을 고르고, 홀드 칸을 그림에서 누른다
        const g = await p.evaluate(() => [...document.querySelectorAll('[data-w2-chip]')].map((e) => e.getAttribute('data-w2-chip')));
        if (!g.length) await tap(p.locator('[data-w2-head] .w2-title').first());
        const centers = await p.evaluate(() => [...document.querySelectorAll('[data-w2-chip]')].map((e) => Number(e.getAttribute('data-w2-chip'))));
        const near = centers.sort((x, y) => Math.abs(x - c.b) - Math.abs(y - c.b))[0];
        await tap(p.locator(`[data-w2-chip="${near}"]:visible`).first(), 900);
        await tap(p.locator('[data-w2-tier="hold"]:visible:enabled').first(), 900);
        let now = await body();
        if (!now || !now.cns.includes(c.cn)) { await tap(p.getByText(c.cn.slice(-4), { exact: true }).locator('visible=true').last(), 900); now = await body(); }
        if (!now || !now.cns.includes(c.cn)) {   // 그림 누름으로 카드에 안 오면 그 장의 다른 홀드 컨을 모두 내린 것으로 넣어 그 컨만 남긴다
          await poke(`const E = v.discharge.ediContainers; const b = parseInt(E[a].bay, 10); v.discharge.completed = v.discharge.completed || {}; for (const [cn, x] of Object.entries(E)) if (cn !== a && Math.abs(parseInt(x.bay, 10) - b) <= 1 && parseInt(x.tier, 10) < 80) v.discharge.completed[cn] = { at: Date.now() - 600000, by: '클로드', equip: '1호기' };`, c.cn);
          await wait(2000); now = await body(); console.log('  — 그 장 홀드에 이 컨만 남기고 다시', c.cn, now && now.scene);
        }
        cns += 1;
        check(!!now && now.cns.includes(c.cn) && /^((앞|뒤) )?🔑 아래는 키자리/.test(now.warn.trim()), `키자리 ${s} 위 ${c.cn} — 카드 ${now && now.cns.join('+')} · 경고 줄 «${now && now.warn}»`);
        if (cns === 1) await shot('d_key');
        if (!now || !now.cns.includes(c.cn)) await shot(`d_key_못고름_${c.cn}`);
        if (await p.locator('[data-w2-close]:visible').count()) await tap(p.locator('[data-w2-close]:visible').first(), 400);
      }
    }
    console.log('키자리 칸', cells, '/ 10 · 위 컨', cns);
  }
  if (PART === 'view') {
    if ((await body())?.scene === 'noBay') await pickChip(0);
    if (await p.locator('[data-w2-close]:visible').count()) await tap(p.locator('[data-w2-close]:visible').first(), 400);
    const before = (await writes()).length;
    const b = await body();
    check(!!b && /조회만/.test(await p.evaluate(() => document.querySelector('[data-w2-head]').innerText)), `머리에 «조회만» · 장면 ${b && b.scene} · ${b && b.go}`);
    await shot('d_view');
    for (const sel of ['[data-w2-go]', '[data-w2-small="other"]', '[data-w2-small="hold"]', '[data-w2-small="undo"]', '[data-w2-go]']) {
      await tap(p.locator(`${sel}:visible:enabled`).first(), 900);
      for (const re of [/^(확인|닫기|예|네)$/]) if (await vis(re).count()) await tap(vis(re), 500);
    }
    const w = (await writes()).slice(before);
    check(w.length === 0, `조회만에서 눌러도 항차·작업 표에 쓰기 ${w.length}건 ${w.slice(0, 3).join(' | ')}`);
  }
  if (PART === 'list') {
    console.log('지금 화면 뼈대 — 장 칩', await p.locator('[data-gw-group]').count(), '· 빈 베이 칩', await p.locator('[data-list-only-chip]').count(), '· 사전', await p.evaluate(() => Object.keys(window.__fbShipBayDict || {}).length));
    if (process.env.BASEONLY) { await shot('d_list_base'); return; }
    const b = await body();
    check(!!b, `리스트만 선적 — 새 화면 장면 ${b && b.scene} · ${b && b.text}`);
    await shot('d_list_1');
    if (await p.locator('[data-w2-chip]:visible').count()) { await tap(p.locator('[data-w2-chip]:visible').first(), 1500); const c = await body(); check(!!c && c.scene === 'listOnly' && /빈 베이/.test(c.text), `빈 베이를 고르면 ${c && c.scene} · ${c && c.text}`); await shot('d_list_2'); check((await p.locator('[data-w2-head]').count()) === 1 && (await p.getByText('＋').locator('visible=true').count()) > 0, '그림에 빈 칸 ＋ 가 있다'); }
    else check(false, '장 판에 빈 베이 칩이 없다');
  }
  if (PART === 'mine') {
    //  2호기 몫(STSE 뒤쪽 절반)만 남기고 1호기 몫을 완료로 넣는다 · 터미널 호기 표도 같은 수로
    await pickChip(0);
    const got = await p.evaluate(() => [...document.querySelectorAll('[data-w2-head] .w2-title')].map((e) => e.innerText));
    await poke(`delete v.loading; const E = v[a].ediContainers; const all = Object.entries(E).filter(([cn, c]) => /PTK/.test(a === 'loading' ? c.pol : c.pod)); const rest = all.filter(([cn, c]) => parseInt(c.bay, 10) >= 14); const done = all.filter(([cn, c]) => parseInt(c.bay, 10) < 14); v[a].completed = {}; for (const [cn] of done) v[a].completed[cn] = { at: Date.now() - 600000, by: '클로드', equip: '1호기' }; const lod = a === 'loading'; v.info.termStat = { at: Date.now() - 60000, src: 'PCTC', gc: { '101': { disTot: lod ? 0 : done.length, disRest: 0, lodTot: lod ? done.length : 0, lodRest: 0 }, '102': { disTot: lod ? 0 : rest.length, disRest: lod ? 0 : rest.length, lodTot: lod ? rest.length : 0, lodRest: lod ? rest.length : 0 } } };`, M);
    await wait(2500);
    if (await p.locator('[data-w2-close]:visible').count()) await tap(p.locator('[data-w2-close]:visible').first(), 400);
    const b = await body();
    console.log('처음 장', got.join(), '| 장면', b && b.scene, '|', b && b.text);
    check(!!b && b.scene === 'mineEnd' && /1호기 (양하|선적) 끝/.test(b.text) && /배에는 \d+대 남았습니다\. 2호기가 (내리|싣)는 중입니다\./.test(b.text), `1호기만 끝났을 때 «${b && b.text}»`);
    await shot('d_mine');
  }
  if (PART === 'wide') {
    await p.setViewportSize({ width: 1280, height: 800 }); await wait(600);
    await pickChip(0); await wait(600);
    const got = await p.evaluate(() => {
      const R = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
      return { head: R('[data-w2-head]'), body: R('[data-w2-body]'), go: R('[data-w2-go]'), over: document.documentElement.scrollWidth };
    });
    console.log('넓은 화면', JSON.stringify(got));
    check(!!got.go && got.go[0] >= 0 && got.go[0] + got.go[2] <= 1280 && got.go[1] + got.go[3] <= 800 && got.over <= 1280, `1280×800 확인 단추가 화면 안 · 가로 넘침 없음 ${JSON.stringify(got)}`);
    await shot('d_wide_어두운');
    await tap(p.locator('[data-w2-small="more"]:visible').first()); await shot('d_wide_더보기');
    const s = await p.evaluate(() => { const e = document.querySelector('[data-w2-sheet]:not([hidden])'); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; });
    check(!!s && s[0] >= 0 && s[0] + s[2] <= 1280 && s[1] + s[3] <= 800, `판이 화면 안 ${JSON.stringify(s)}`);
    await tap(p.locator('[data-w2-close]:visible').first(), 400);
  }
  console.log('결과', PART, V, M, '| 실패', bad.length, '| 바깥 요청', outside.length);
  if (outside.length) throw new Error('사본 밖으로 나가려 한 요청이 있다 ' + outside.length);
  if (bad.length) throw new Error('실패 ' + bad.length + ' — ' + bad.join(' / '));
};
