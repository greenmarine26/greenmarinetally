// 5.76 검수 돌려보냄 확인 — PART=twin(트윈 카드의 자리·컨번호가 잘리지 않는가, 360·390 × 보통·크게 × 1·2·3안) · end(배 양하 끝·끝 카드의 수·항구 세 글자) · extra(안 막는 것 — 색·X-RAY 고르기·세 단추·뒤로가기·보내는 중) · resume([작업 이어서]로 들어오기·불일치 목록).
//   실 DB 로는 GET 도 나가지 않는다(항차 사본 W571_REF). 쓰는 법: PART=twin V=STSE_2699E M=loading W571_REF=… node tools/sandbox/run.cjs <local 번들> tools/sandbox/scenario_review576.cjs
const fs = require('fs');

module.exports = async (p, shot) => {
  const REF = process.env.W571_REF; if (!REF) throw new Error('W571_REF(항차 사본 폴더)가 없다 — 실 DB 로는 나가지 않는다');
  const V = process.env.V || 'STSE_2699E', M = process.env.M || 'loading', PART = process.env.PART || 'twin';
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
  await p.addInitScript(() => { localStorage.setItem('gm_equip_no', '1호기'); Object.defineProperty(navigator, 'share', { configurable: true, value: async () => {} }); });
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8765}/local.html?v=${V}&m=${M}`, { waitUntil: 'load' });
  const wait = (ms = 700) => p.waitForTimeout(ms);
  await p.waitForSelector('[role=tab]', { timeout: 60000 }); await wait(1500);
  const vis = (re) => p.locator('button:visible:enabled').filter({ hasText: re }).first();
  const tap = async (l, ms = 700) => { if (!(await l.count())) return false; await l.click({ timeout: 4000 }).catch((e) => console.warn('못 누름', e.message.split('\n')[0])); await wait(ms); return true; };
  const policy = async () => { if (!(await p.getByText('선박 실 정책').count())) return; const b = p.locator('button:visible:enabled').filter({ hasText: /^\s*(저장|저장하기|취소|닫기|나중에)\s*$/ }).last(); if (await b.count()) await b.click(); else await p.keyboard.press('Escape'); await wait(500); };
  const poke = (fn, arg) => p.evaluate(([src, a]) => { const S = window.__sbx; const v = S.db.voyages[window.__sbxKey]; new Function('v', 'a', src)(v, a); for (const s of S.subs) { try { s.cb(window.__sbxSnap(s.path)); } catch (e) { console.error(e); } } }, [fn, arg]);
  await policy();
  await p.getByRole('tab', { name: /작업 시작/ }).click(); await wait(900);
  await tap(vis(/베이뷰 작업/), 1500); await tap(vis(/자동 가이드/), 900); await policy();
  await p.evaluate(() => { localStorage.setItem('t1_scr_work', '1'); window.dispatchEvent(new Event('t1-screen')); }); await wait(1500); await policy();
  const chips = async () => { if (!(await p.locator('[data-w2-sheet]:not([hidden]) [data-w2-chip]').count())) await tap(p.locator('[data-w2-head] .w2-title').first()); return p.evaluate(() => [...document.querySelectorAll('[data-w2-chip]')].map((e) => Number(e.getAttribute('data-w2-chip')))); };
  const pick = async (c) => { await chips(); await tap(p.locator(`[data-w2-chip="${c}"]:visible`).first(), 1200); await policy(); };
  const body = () => p.evaluate(() => { const b = document.querySelector('[data-w2-body]'); return b ? { scene: b.getAttribute('data-w2-body'), text: b.innerText.replace(/\s*\n\s*/g, ' / '), big: b.querySelector('.w2-big')?.textContent || '', go: b.querySelector('[data-w2-go]')?.textContent || '' } : null; });

  if (PART === 'twin') {
    await pick(Number(process.env.CHIP || 12));
    check((await p.locator('[data-w2-card="twin"]').count()) === 1, '트윈 카드가 떠 있다');
    for (const [w, h] of [[360, 740], [390, 800]]) for (const skin of ['1', '2', '3']) for (const text of ['', 'large']) {
      await p.setViewportSize({ width: w, height: h });
      await p.evaluate(([s, t]) => { const d = document.documentElement; d.setAttribute('data-skin', s); if (t) d.setAttribute('data-text', t); else d.removeAttribute('data-text'); }, [skin, text]);
      //  글 맞춤(FitLine)은 폭이 바뀔 때 다시 잰다 — 실제 폰처럼 그 설정으로 처음 그린 꼴을 보려고 폭을 한 번 흔든다
      await wait(300); await p.setViewportSize({ width: w - 1, height: h }); await wait(300); await p.setViewportSize({ width: w, height: h }); await wait(700);
      const spec = await p.evaluate(() => [...document.querySelectorAll('.w2-twin-b')].map((e) => `${e.textContent}${e.scrollWidth > e.clientWidth + 0.5 ? ' [잘림]' : ''}`));
      console.log('    규격 줄', JSON.stringify(spec));
      const r = await p.evaluate(() => [...document.querySelectorAll('.w2-twin-a, .w2-row-a')].map((e) => {
        const pos = e.querySelector('.w2-pos'), cn = e.querySelector('.w2-cn'), B = e.getBoundingClientRect(), P = pos.getBoundingClientRect(), C = cn.getBoundingClientRect();
        return { pos: pos.textContent, cn: cn.textContent, over: Math.round((P.right - B.right) * 10) / 10, lap: Math.round((C.right - P.left) * 10) / 10, px: getComputedStyle(pos).fontSize };
      }));
      check(r.length > 0 && r.every((x) => x.over <= 0.5 && x.lap <= 0.5), `${w} ${skin}안${text ? ' 크게' : ''} — ${r.map((x) => `${x.cn} ${x.pos} 넘침 ${x.over} 겹침 ${x.lap} 글자 ${x.px}`).join(' / ')}`);
      await shot(`rv_twin_${w}_${skin}안${text ? '_크게' : ''}`);
    }
  } else if (PART === 'extra') {
    const ui = () => p.evaluate(() => { const g = (q) => document.querySelector(q); const go = g('[data-w2-go]'); return { w2: !!g('[data-w2-body]'), go: go?.textContent || '', dis: !!go?.disabled, sheet: g('[data-w2-sheet]:not([hidden])')?.getAttribute('data-w2-sheet') || '', cns: [...document.querySelectorAll('[data-w2-cn]')].map((e) => e.getAttribute('data-w2-cn')), done: Object.keys(window.__sbx.db.voyages[window.__sbxKey].discharge.completed || {}).length }; });
    const centers = await chips(); await tap(p.locator('[data-w2-close]'), 400);
    //  5 · 8 — X-RAY 컨의 번호를 지우고, 그 컨이 카드에 없는 장에서 [다른 컨]으로 고른다
    const X = await p.evaluate(() => Object.keys(window.__sbx.db.voyages[window.__sbxKey].discharge.xrayList || {}));
    await poke('delete v.discharge.xraySeals; for (const cn of Object.keys(v.discharge.completed || {})) if (a.includes(cn)) delete v.discharge.completed[cn]; v.discharge.completed = v.discharge.completed || {};', X);
    const where = await p.evaluate((x) => { const E = window.__sbx.db.voyages[window.__sbxKey].discharge.ediContainers; return x.filter((c) => E[c]).map((c) => ({ cn: c, bay: parseInt(E[c].bay, 10), tier: parseInt(E[c].tier, 10) })); }, X);
    const t = where.find((w) => w.tier >= 80) || where[0];
    const ctr = centers.find((c) => Math.abs(c - t.bay) <= 1);
    console.log('X-RAY', t.cn, '장', ctr, t.tier);
    await poke('const C = v.discharge.completed; for (const k of Object.keys(C)) delete C[k];', null); await wait(1000);
    await pick(ctr); await tap(vis(/호기 그대로$/), 900);
    if (t.tier < 80) await tap(p.locator('[data-w2-tier="hold"]'));
    let u = await ui();
    const before = u.cns.join();
    await tap(p.locator('[data-w2-small="other"]'), 900);
    if (u.cns.length === 2) await tap(p.locator('[data-w2-fixside="front"]'), 600);
    await p.locator('[data-w2-sheet]:not([hidden]) input:visible').first().fill(t.cn.slice(-4)); await wait(900);
    await tap(p.locator('[data-w2-sheet] button:visible:enabled').filter({ hasText: t.cn }).first(), 900);
    u = await ui();
    check(u.sheet === 'xray' && u.cns.includes(t.cn) && u.go === 'X-RAY 번호 넣기', `8 번호 없는 X-RAY 컨을 고르면 카드에 올라가고 계획 컨 확인이 아니다 — 판 ${u.sheet} · 카드 ${u.cns} (앞서 ${before}) · [${u.go}]`);
    const cover = await p.evaluate(() => { const b = [...document.querySelectorAll('[data-w2-sheet]:not([hidden]) button')].find((y) => y.textContent === 'XRAY 저장'); if (!b) return { no: true }; const r = b.getBoundingClientRect(); const pts = [[r.left + 4, r.top + 3], [r.left + r.width / 2, r.top + r.height / 2], [r.right - 4, r.bottom - 3], [r.right - 4, r.top + 3], [r.left + 4, r.bottom - 3]]; const tt = document.querySelector('[data-toast-root]'); const tr = tt?.firstElementChild?.getBoundingClientRect(); return { hit: pts.every(([x, y]) => { const e = document.elementFromPoint(x, y); return e === b; }), btn: [Math.round(r.top), Math.round(r.bottom)], toast: tr ? [Math.round(tr.top), Math.round(tr.bottom)] : null }; });
    check(!!cover.hit, `8 알림이 [XRAY 저장]을 덮지 않는다 — 단추 ${cover.btn} 알림 ${cover.toast}`);
    await shot('rv_xray_pick');
    await p.locator('[data-w2-sheet] input[placeholder="XRAY 실번호"]').fill('912345'); await tap(vis(/^XRAY 저장$/), 1200);
    u = await ui();
    check(u.go === '고른 컨으로 양하 확인' && u.done === 0, `8 번호를 넣으면 «고른 컨으로 …» — [${u.go}] 판 ${u.sheet} 완료 ${u.done}`);
    const xr = await p.evaluate(() => [...document.querySelectorAll('.w2-xray, .w2-warn[data-w2-warn]:not([data-w2-warn=""])')].map((e) => [e.textContent, getComputedStyle(e).color]));
    for (const skin of ['1', '3']) {
      await p.evaluate((k) => document.documentElement.setAttribute('data-skin', k), skin); await wait(400);
      const col = await p.evaluate(() => [...document.querySelectorAll('.w2-card .w2-xray, .w2-card button.w2-warn')].map((e) => [e.textContent, getComputedStyle(e).color, e.className]));
      const want = (c) => (/w2-xray-miss|w2-warn-red/.test(c) ? 'rgb(225, 29, 72)' : /w2-warn-amber/.test(c) ? 'rgb(217, 119, 6)' : /w2-warn-blue/.test(c) ? 'rgb(37, 99, 235)' : /w2-warn-key/.test(c) ? 'rgb(95, 55, 0)' : 'rgb(192, 38, 211)');
      check(col.length > 0 && col.every(([, c, k]) => c === want(k)), `5 ${skin}안 경고·X-RAY 색 — ${col.map(([a, c]) => `${a.slice(0, 14)} ${c}`).join(' / ')}`);
      await shot(`rv_color_${skin}안`);
    }
    await p.evaluate(() => document.documentElement.setAttribute('data-skin', '1'));
    await tap(p.locator('[data-w2-small="cancelPick"]'), 600);
    //  9 — 보고 창이 열린 채 뒤로가기
    await p.evaluate(() => window.dispatchEvent(new CustomEvent('gm-open-resume', { detail: { voyageKey: window.__sbxKey, mode: 'discharge', equip: '1호기' } }))); await wait(1500);
    const modal = () => p.getByText('작업 보고', { exact: true }).count();
    const m0 = await modal();
    await p.goBack().catch(() => {}); await wait(1200);
    u = await ui();
    check(m0 > 0 && (await modal()) === 0 && u.w2, `9 뒤로가기 — 창 ${m0}→${await modal()} · 작업 화면 ${u.w2}`);
    //  6 — 보내는 동안
    await poke('const C = (v.discharge.completed = v.discharge.completed || {}); for (const cn of Object.keys(v.discharge.ediContainers)) C[cn] = { at: Date.now() - 600000, by: "남", equip: "2호기" };', null); await wait(2000);
    await pick(centers[0]);
    await p.evaluate(() => { window.__hold = new Promise((r) => { window.__go = r; }); navigator.share = async () => window.__hold; Object.defineProperty(navigator, 'share', { configurable: true, value: async () => window.__hold }); });
    await tap(p.locator('[data-w2-go]'), 1100);
    const armed = (await ui()).go;
    await p.clock.setFixedTime(Date.parse('2026-12-25T10:00:02+09:00'));   // 시계를 멈춰 두었으므로 800ms 를 손으로 넘긴다
    await p.locator('[data-w2-go]').click({ timeout: 3000 }).catch(() => {}); await wait(900);
    u = await ui();
    check(u.go.includes('보내는 중') && u.dis, `6 보내는 동안 — 첫 누름 [${armed}] → [${u.go}] 잠김 ${u.dis}`);
    await shot('rv_sending');
    await p.evaluate(() => window.__go && window.__go()); await wait(1200);
    check(!(await ui()).go.includes('보내는 중'), `6 다 보내면 풀린다 — [${(await ui()).go}]`);
    //  10 — 트윈의 세 단추(선적)
  } else if (PART === 'sides') {
    const centers = await chips(); let found = null;
    for (const c of centers) { await pick(c); await tap(vis(/호기 그대로$/), 700); if (await p.locator('[data-w2-card="twin"]').count()) { found = c; break; } }
    check(found != null, `트윈 카드 — 장 ${found}`);
    await tap(p.locator('[data-w2-small="other"]'), 900);
    const state = () => p.evaluate(() => ({ labels: [...document.querySelectorAll('[data-w2-fixside]')].map((e) => e.textContent).join('·'), on: document.querySelector('[data-w2-fixside][aria-pressed="true"]')?.textContent || '', head: document.querySelector('[data-gw-fixhead]')?.getAttribute('data-gw-fixhead') || '', inputs: document.querySelectorAll('[data-w2-sheet]:not([hidden]) input').length }));
    let z = await state();
    check(z.labels === '앞만·뒤만·둘 다' && z.on === '둘 다' && z.head === 'both' && z.inputs === 2, `10 세 단추 — ${JSON.stringify(z)}`);
    for (const [k, name, n] of [['front', '앞만', 1], ['back', '뒤만', 1], ['both', '둘 다', 2], ['both', '둘 다', 2]]) {
      await tap(p.locator(`[data-w2-fixside="${k}"]`), 600); z = await state();
      check(z.head === k && z.on === name && z.inputs === n, `10 ${name} — ${JSON.stringify(z)}`);
    }
    await shot('rv_sides');
  } else if (PART === 'resume') {
    //  «돌아오기와 찾기» 새 화면을 켠 폰에서만 하던 자리를 적는다 — 일하기 전에 켠다
    await p.evaluate(() => { localStorage.setItem('t1_scr_find', '1'); window.dispatchEvent(new Event('t1-screen')); }); await wait(700);
    const centers = await chips(); await tap(p.locator('[data-w2-close]'), 400);
    await pick(centers[1]); await tap(vis(/호기 그대로$/), 700);
    await tap(p.locator('[data-w2-go]'), 1500);
    const at = await p.evaluate(() => document.querySelector('[data-w2-title]')?.textContent || '');
    //  나갔다가 [작업 이어서]
    await p.goBack(); await wait(1500);
    const rb = vis(/작업 이어서/);
    check((await rb.count()) === 1, `[작업 이어서] 단추 — ${(await rb.count()) ? await rb.textContent() : '없음'}`);
    await shot('rv_resume_find'); await tap(rb, 2500); await policy();
    const after = await p.evaluate(() => ({ w2: !!document.querySelector('[data-w2-body]'), title: document.querySelector('[data-w2-title]')?.textContent || '', scene: document.querySelector('[data-w2-body]')?.getAttribute('data-w2-body') || '', cns: [...document.querySelectorAll('[data-w2-cn]')].map((e) => e.getAttribute('data-w2-cn')).join(), sheet: document.querySelector('[data-w2-sheet]:not([hidden])')?.getAttribute('data-w2-sheet') || '' }));
    check(after.w2 && after.title === at && !after.sheet, `[작업 이어서]로 새 화면의 하던 장 — 앞 «${at}» · 뒤 ${JSON.stringify(after)}`);
    await shot('rv_resume_work');
    //  불일치 — 앱에만 있는 완료(20분 전, 터미널에 없음) 둘 · 터미널에만 있는 완료 둘 · 자리가 다른 것 하나
    const planted = await p.evaluate(() => { const v = window.__sbx.db.voyages[window.__sbxKey].discharge; const E = v.ediContainers; const done = v.completed || {}; const c = Object.keys(E).filter((k) => !done[k] && E[k].bay && E[k].row && E[k].tier).slice(0, 5); return c.map((cn) => ({ cn, bay: E[cn].bay, row: E[cn].row, tier: E[cn].tier })); });
    await poke(`const now = Date.now(); const d = v.discharge; d.completed = d.completed || {}; d.records = d.records || {}; d.termWork = {};
      const pos = (c) => String(parseInt(c.bay, 10)).padStart(2, '0') + String(c.row).padStart(2, '0') + String(c.tier).padStart(2, '0');
      d.completed[a[0].cn] = { at: now - 1500000, by: '클로드', equip: '1호기' }; d.completed[a[1].cn] = { at: now - 1500000, by: '클로드', equip: '1호기' };
      d.termWork[a[2].cn] = { at: now - 60000, pos: pos(a[2]) }; d.termWork[a[3].cn] = { at: now - 60000, pos: pos(a[3]) };
      d.completed[a[4].cn] = { at: now - 1500000, by: '클로드', equip: '1호기' }; d.termWork[a[4].cn] = { at: now - 60000, pos: pos(a[3]) };
      d.records[a[4].cn] = { bay_actual: String(parseInt(a[4].bay, 10)), row_actual: a[4].row, tier_actual: a[4].tier, moves: [{ why: 'actual', to: 'x' }] };`, planted);
    await wait(2500);
    const st = await p.evaluate(() => document.querySelector('[data-w2-status]')?.textContent || '');
    await tap(p.locator('[data-w2-status-left="alarm"]'), 1200);
    const conf = await p.evaluate(() => document.querySelector('[data-w2-conf]')?.innerText.replace(/\s*\n\s*/g, ' / ') || '');
    const flat = conf.replace(/\s+/g, '');   // 번호는 CnText 가 나눠 그린다
    const has = (cn) => flat.includes(cn);
    check(/불일치|터미널 미확인/.test(st) && has(planted[0].cn) && has(planted[1].cn) && !has(planted[2].cn) && /같은컨,자리다름/.test(flat) && !/·[A-Z]{4}\d{7}—터미널미확인/.test(flat), `불일치 — 상태 줄 «${st}» · 목록 «${conf}» · 앱에만 ${planted[0].cn},${planted[1].cn} · 터미널에만 ${planted[2].cn},${planted[3].cn} · 자리 다름 ${planted[4].cn}`);
    await shot('rv_conf');
    await tap(p.locator('[data-w2-conf] button').first(), 1200);
    check((await p.getByRole('button', { name: /컨 맞교환/ }).count()) > 0, '불일치 줄을 누르면 컨 상세');
    await shot('rv_conf_open');
  } else {
    const all = () => p.evaluate(([m]) => { const E = window.__sbx.db.voyages[window.__sbxKey][m].ediContainers; return Object.entries(E).map(([cn, c]) => ({ cn, bay: parseInt(c.bay, 10), deck: parseInt(c.tier, 10) >= 80, pol: c.pol, pod: c.pod })); }, [M]);
    const done = `const C = (v.discharge.completed = v.discharge.completed || {}); for (const cn of a) C[cn] = { at: Date.now() - 600000, by: '남', equip: '2호기' };`;
    const list = await all();
    const centers = await chips();
    console.log('장', centers.join(), '대수', list.length);
    //  항구 — 첫 카드의 규격 줄에 세 글자
    await pick(centers[0]);
    const cardText = (await body())?.text || '';
    const pols = [...new Set(list.map((c) => c.pol))];
    check(!/\b(CNT|CNY|VNS|KRP)\b/.test(cardText), `항구 세 글자 — 자료 ${pols.slice(0, 4).join()} · 카드 «${cardText.slice(0, 120)}»`);
    if (V === 'STSE_2699E') {
      //  데크를 남이 끝낸 장 — 데크의 수가 나온다
      const ctr = centers.find((c) => c === 8) || centers[2];
      const g = list.filter((c) => Math.abs(c.bay - ctr) <= 1);
      const nDeck = g.filter((c) => c.deck).length, nHold = g.length - nDeck;
      await poke(done, g.filter((c) => c.deck).map((c) => c.cn)); await wait(1500);
      //  «이 베이는 다른 갱도 작업했습니다» 물음은 답해야 장이 넘어간다
      const answer = () => tap(vis(/호기 그대로$/), 900);
      await answer(); await pick(ctr); await answer();
      const b = await body();
      check(!!b && b.big === `이 데크 ${nDeck} / ${nDeck} 끝`, `데크만 끝난 ${ctr}번 장(데크 ${nDeck} · 홀드 ${nHold}) — ${b && b.scene} «${b && b.big}» ${b && b.text.slice(0, 160)}`);
      await shot(`rv_end_deck_${V}`);
    }
    //  배 양하가 다 끝남 — 어느 장에서도 «양하 끝 보고» 가 «바로 선적» 보다 먼저
    await poke(done, (await all()).map((c) => c.cn)); await wait(2500);
    for (const c of centers) {
      await pick(c);
      const b = await body();
      check(!!b && b.scene === 'shipEnd' && /양하 완료 보고/.test(b.go), `${V} 전부 끝 · ${c}번 장 — ${b && b.scene} «${b && b.big}» [${b && b.go}]`);
    }
    await shot(`rv_end_all_${V}`);
  }
  console.log(bad.length ? `✗ 실패 ${bad.length}` : '✓ 전부 통과');
};
