// 5.76 새 작업 화면 시험 ② — 판 · 다른 컨 · 보류 · X-RAY 입력 · 한 대씩 · 되돌리기 · 끝 장면(두 번 누름)을 실제로 눌러 사진을 남긴다.
//   실 DB 로는 GET 도 나가지 않는다(항차 사본 W571_REF 로 답하고 그 밖의 바깥 요청은 막고 실패). 카톡(navigator.share)은 갈아 끼워 열지 않는다.
//   쓰는 법: W571_REF=/home/claude/w/ref/d V=STSE_2699E M=discharge NODE_PATH=/opt/npm-tools/node_modules node tools/sandbox/run.cjs /tmp/gm_sandbox tools/sandbox/scenario_work571b.cjs
const fs = require('fs');

module.exports = async (p, shot) => {
  const REF = process.env.W571_REF; if (!REF) throw new Error('W571_REF(항차 사본 폴더)가 없다 — 실 DB 로는 나가지 않는다');
  const V = process.env.V || 'STSE_2699E', M = process.env.M || 'discharge';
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
  await p.addInitScript(() => {
    localStorage.setItem('gm_equip_no', '1호기');
    const real = Date.now.bind(Date); window.__skew = 0; Date.now = () => real() + window.__skew;
    window.__shared = []; Object.defineProperty(navigator, 'share', { configurable: true, value: async (d) => { window.__shared.push(String((d && d.text) || '')); } });
  });
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8765}/local.html?v=${V}&m=${M}`, { waitUntil: 'load' });
  await p.waitForTimeout(6000);
  const vis = (re) => p.locator('button:visible:enabled').filter({ hasText: re }).first();
  const q = (s) => p.locator(s).first();
  const wait = (ms = 700) => p.waitForTimeout(ms);
  const skip = () => p.evaluate(() => { window.__skew += 3000; });
  const tap = async (loc, ms = 700) => { if (!(await loc.count())) return false; await skip(); await loc.click({ timeout: 4000 }).catch((e) => console.warn('[5.76 시험] 못 누름', e.message.split('\n')[0])); await wait(ms); return true; };
  const skin = async (bright, w = 390, h = 800) => { await p.setViewportSize({ width: w, height: h }); await p.evaluate((b) => { const de = document.documentElement; de.setAttribute('data-skin', b ? '2' : '1'); if (b) de.setAttribute('data-bright', '4'); else de.removeAttribute('data-bright'); }, bright); await wait(400); };
  const photo = async (name) => { await skin(false); await shot(`b_${name}_어두운`); await skin(true); await shot(`b_${name}_밝은`); await skin(false); };
  const sheet = () => p.evaluate(() => document.querySelector('[data-w2-sheet]:not([hidden])')?.getAttribute('data-w2-sheet') || '');
  //  판이 열렸을 때 — 위 끝 328 · 확인 단추가 손가락에 잡힌다 · 판 안 첫 단추가 잡힌다
  const probe = async (name) => {
    const got = await p.evaluate(() => {
      const s = document.querySelector('[data-w2-sheet]:not([hidden])'); if (!s) return null;
      const hit = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && (t === e || e.contains(t)); };
      return { top: s.getBoundingClientRect().top, go: hit(document.querySelector('[data-w2-go]')), close: hit(s.querySelector('[data-w2-close]')) };
    });
    check(!!got && got.top === 328 && got.go && got.close, `${name} 판 위 ${got && got.top} · 확인 잡힘 ${got && got.go} · 닫기 잡힘 ${got && got.close}`);
  };
  //  판 안 손가락 크기 — 번호 넣는 판은 칸·단추 44 이상 · «닫기»는 하나 · 밝은 화면에서 단추 테두리가 판 바탕과 다르다
  const sizes = async (name) => {
    const got = await p.evaluate(() => {
      const s = document.querySelector('[data-w2-sheet]:not([hidden])'); if (!s) return null;
      const vis = (e) => e.getClientRects().length > 0;
      const low = [...s.querySelectorAll('.w2-sheet-body input, .w2-sheet-body button')].filter(vis).map((e) => Math.round(e.getBoundingClientRect().height));
      return { low: low.length ? Math.min(...low) : null, close: [...s.querySelectorAll('button')].filter((e) => vis(e) && e.textContent.trim() === '닫기').length };
    });
    check(got && got.close === 1, `${name} 판의 «닫기» ${got && got.close}개`);
    if (name === 'xray' || name === 'seal') check(got && got.low >= 44, `${name} 판의 칸·단추 가장 낮은 것 ${got && got.low}`);
    await skin(true);
    const edge = await p.evaluate(() => { const s = document.querySelector('[data-w2-sheet]:not([hidden])'); const b = s && s.querySelector('.w2-pb:not(.w2-pb-on), .w2-chip:not(.on)'); return b ? [getComputedStyle(b).borderTopColor, getComputedStyle(s).backgroundColor, getComputedStyle(b).borderTopWidth] : null; });
    if (edge) check(edge[0] !== edge[1] && parseFloat(edge[2]) >= 1, `${name} 판 밝은 화면 단추 테두리 ${edge[0]} · 바탕 ${edge[1]} · 굵기 ${edge[2]}`);
    await skin(false);
  };
  const openShut = async (sel, name) => {
    if (!(await tap(q(sel)))) { console.log('  — 단추 없음', name); return; }
    check((await sheet()) === name, `${name} 판이 열린다(${await sheet()})`);
    if ((await sheet()) === name) { await probe(name); await sizes(name); await photo(`판_${name}`); await tap(q('[data-w2-close]'), 400); }
  };
  const policy = async () => { if (!(await p.getByText('선박 실 정책').count())) return; const b = p.locator('button:visible:enabled').filter({ hasText: /^\s*(저장|저장하기|취소|닫기|나중에)\s*$/ }).last(); if (await b.count()) await b.click(); else await p.keyboard.press('Escape'); await wait(500); };
  await policy();
  await p.getByRole('tab', { name: /작업 시작/ }).click(); await wait(800);
  await tap(vis(/베이뷰 작업/), 1500);
  await tap(vis(/자동 가이드/), 900);
  await policy();
  await p.evaluate(() => { localStorage.setItem('t1_scr_work', '1'); window.dispatchEvent(new Event('t1-screen')); }); await wait(1500);
  check(await sheet() === 'bay', `장을 안 골랐으면 장 판이 저절로 열린다(${await sheet()})`);
  if (await sheet() === 'bay') { await probe('bay(저절로)').catch(() => {}); await photo('판_bay'); await tap(q('[data-w2-chip]'), 1200); }
  await policy();
  const body = () => p.evaluate(() => document.querySelector('[data-w2-body]')?.getAttribute('data-w2-body') || '');
  const goText = () => p.evaluate(() => document.querySelector('[data-w2-go]')?.textContent || '');
  const cn = () => p.evaluate(() => [...document.querySelectorAll('[data-w2-cn]')].map((e) => e.getAttribute('data-w2-cn')).join('+'));
  console.log('처음', await body(), await goText(), await cn());
  await photo('카드');
  await openShut('[data-w2-head] .w2-title', 'bay');
  await openShut('[data-w2-small="more"]', 'more');
  await openShut('[data-w2-small="hold"]', 'hold');
  await openShut('[data-w2-right="order"]', 'order');
  await openShut('button[data-w2-warn]', 'warn');
  //  다른 컨 — 첫 후보를 고른다
  await tap(q('[data-w2-small="other"]'));
  if (await sheet() === 'fix') {
    await probe('fix'); await photo('판_fix');
    const first = await cn();
    await tap(p.locator('[data-w2-sheet] button.w-full.flex').first(), 900);
    check(await sheet() === '' && /^고른 컨으로/.test(await goText()) && (await cn()) !== first, `다른 컨을 고르면 판이 닫히고 «${await goText()}»`);
    await photo('다른컨_고름');
    await tap(q('[data-w2-small="cancelPick"]'), 700);
  } else check(false, `다른 컨 판(${await sheet()})`);
  //  보류 — 사유 하나
  await tap(q('[data-w2-small="hold"]'));
  const held0 = await cn();
  await tap(p.locator('[data-w2-sheet] button').filter({ hasText: /콘/ }).first(), 1200);
  check(await sheet() === '' && (await cn()) !== held0, `보류를 걸면 다음 카드(${held0} → ${await cn()})`);
  await photo('보류_뒤');
  await openShut('[data-w2-status-left="alarm"]', 'more');
  //  X-RAY — 지금 카드의 컨을 X-RAY 대상으로 넣고(메모리 DB) 번호를 친다
  const target = (await cn()).split('+')[0];
  await p.evaluate(([m, c]) => {
    const S = window.__sbx; const sec = S.db.voyages[window.__sbxKey || new URLSearchParams(location.search).get('v')][m];
    sec.xrayList = { ...(sec.xrayList || {}), [c]: { cn: c } }; if (sec.xraySeals) delete sec.xraySeals[c];
    for (const s of S.subs) { try { s.cb(window.__sbxSnap(s.path)); } catch (e) { console.error(e); } }
  }, [M, target]).catch((e) => console.log('  — X-RAY 넣기 실패', e.message.split('\n')[0]));
  await wait(1200);
  if (M === 'discharge') {
    check(/X-RAY 번호 넣기/.test(await goText()), `X-RAY 대상 카드(${await goText()})`);
    await tap(q('[data-w2-go="openCardXray"]'));
    check(await sheet() === 'xray', `X-RAY 판(${await sheet()})`);
    if (await sheet() === 'xray') { await probe('xray'); await q('[data-w2-sheet] input[placeholder="XRAY 실번호"]').fill('123456'); await photo('판_xray'); await tap(p.locator('[data-w2-sheet] button').filter({ hasText: /^XRAY 저장$/ }).first(), 1500); check(await sheet() === '' && !/X-RAY 번호 넣기/.test(await goText()), `저장하면 판이 닫히고 확인 단추(${await goText()})`); await photo('xray_뒤'); }
  }
  //  경고 판 — 지금 카드의 실을 다른 컨과 같게 만든다(메모리 DB)
  const c1 = (await cn()).split('+')[0];
  await p.evaluate(([m, c]) => {
    const S = window.__sbx; const sec = S.db.voyages[window.__sbxKey || new URLSearchParams(location.search).get('v')][m];
    const other = Object.keys(sec.ediContainers).find((k) => k !== c && !(sec.completed || {})[k]);
    for (const k of [c, other]) { sec.ediContainers[k] = { ...sec.ediContainers[k], sl: 'SAMESEAL01' }; if (sec.records && sec.records[k]) sec.records[k] = { ...sec.records[k], sl: 'SAMESEAL01' }; }
    for (const s of S.subs) { try { s.cb(window.__sbxSnap(s.path)); } catch (e) { console.error(e); } }
  }, [M, c1]);
  await wait(1500);
  await openShut('button[data-w2-warn]', 'warn');
  await tap(q('button[data-w2-warn]'), 700);
  if (await sheet() === 'warn') { await tap(p.locator('[data-w2-sheet] button').filter({ hasText: /실번호 고치기/ }).first(), 900); check(await sheet() === 'seal', `[실번호 고치기] 는 실번호 판(${await sheet()})`); if (await sheet() === 'seal') { await probe('seal'); await photo('판_seal'); await tap(q('[data-w2-close]'), 500); } }
  //  한 대씩 — 트윈 카드가 있는 장을 찾는다
  for (let i = 0; i < 9 && !(await q('[data-w2-small="single"]').count()); i += 1) {
    await tap(q('[data-w2-head] .w2-title'), 600);
    const chips = p.locator('[data-w2-chip]'); if (i >= await chips.count()) { await tap(q('[data-w2-close]'), 400); break; }
    await tap(chips.nth(i), 1500); for (const re of [/그대로/]) if (await vis(re).count()) await tap(vis(re), 700);
  }
  console.log('  지금', await body(), await goText(), await cn());
  if (await q('[data-w2-small="single"]').count()) {
    await tap(q('[data-w2-small="single"]'), 900);
    check(await p.locator('[data-w2-go]').count() === 2, `한 대씩 — 확인 단추 둘(${await p.locator('[data-w2-go]').count()})`);
    await photo('한대씩'); await tap(q('[data-w2-small="twin"]'), 700);
    await photo('트윈');
    await tap(q('[data-w2-go]'), 1500); for (const re of [/그대로/]) if (await vis(re).count()) await tap(vis(re), 700);
    await tap(q('[data-w2-small="undo"]'), 900);
    check(await sheet() === 'undo', `트윈 되돌리기 판(${await sheet()})`);
    if (await sheet() === 'undo') { await probe('undo'); await photo('판_undo'); await tap(q('[data-w2-undo="both"]'), 900); await tap(vis(/안 내렸다|잘못 눌렀다/), 2500); check(/2대 되돌리기|되돌리기$/.test(await p.evaluate(() => document.querySelector('[data-w2-small="undo"]')?.textContent || '')), '두 대 모두 취소'); await photo('트윈_되돌린뒤'); console.log('  지금', await body(), await goText(), await cn()); }
  } else console.log('  — 지금 카드는 트윈이 아니다(한 대씩 건너뜀)');
  //  확인 → 되돌리기
  const before = await cn();
  await tap(q('[data-w2-go]'), 1500);
  for (const re of [/그대로/]) if (await vis(re).count()) await tap(vis(re), 700);
  await photo('확인_뒤');
  await tap(q('[data-w2-small="undo"]'), 900);
  if (await sheet() === 'undo') { await probe('undo'); await photo('판_undo'); await tap(q('[data-w2-undo="both"]'), 900); }
  const ask = vis(/안 내렸다|잘못 눌렀다/);
  check(await ask.count() > 0, '되돌리기를 누르면 취소 물음');
  await photo('되돌리기_물음');
  await tap(ask, 1800);
  check((await cn()) === before, `취소하면 그 카드가 다시 온다(${before} → ${await cn()})`);
  await photo('되돌리기_뒤');
  //  끝 장면 — 지금 장의 한 대만 남기고 모두 완료로(메모리 DB) 한 뒤 확인한다
  const left = (await cn()).split('+');
  await p.evaluate(([m, keepC]) => {
    const S = window.__sbx; const k = window.__sbxKey || new URLSearchParams(location.search).get('v'); const sec = S.db.voyages[k][m];
    sec.completed = sec.completed || {}; sec.held = {}; sec.xrayList = {};
    for (const c of Object.keys(sec.ediContainers)) if (!keepC.includes(c) && !sec.completed[c]) sec.completed[c] = { at: Date.now() - 3600000, by: '다른사람', equip: '2호기' };
    //  홀드에 실을 선적이 남아 있으면 «이 홀드 바로 선적»이 먼저다 — 배 끝 장면을 보려고 홀드 선적분을 실은 것으로 둔다
    const L = S.db.voyages[k].loading; if (m === 'discharge' && L) { L.completed = L.completed || {}; for (const [c, v] of Object.entries(L.ediContainers || {})) if (parseInt(v.tier, 10) < 80 && !L.completed[c]) L.completed[c] = { at: Date.now() - 3600000, by: '다른사람', equip: '2호기' }; }
    for (const s of S.subs) { try { s.cb(window.__sbxSnap(s.path)); } catch (e) { console.error(e); } }
  }, [M, left]);
  await wait(3000);
  for (let i = 0; i < 4 && (await body()) === 'card'; i += 1) { await tap(q('[data-w2-go]'), 1500); for (const re of [/그대로/]) if (await vis(re).count()) await tap(vis(re), 700); }
  console.log('끝', await body(), await goText(), '|', await p.evaluate(() => document.querySelector('.w2-card')?.innerText.replace(/\n/g, ' / ')));
  await photo('끝장면');
  await skin(false, 360, 740); await shot('b_끝장면_360'); await skin(false);
  if (await q('[data-w2-go="twoTap"]').count()) {
    const n0 = await p.evaluate(() => window.__sbx.log.length);
    await tap(q('[data-w2-go="twoTap"]'), 400);
    check(/한 번 더/.test(await goText()) && (await p.evaluate(() => window.__sbx.log.length)) === n0 && (await p.evaluate(() => window.__shared.length)) === 0, `한 번 누름 — 쓰기 0 · 공유 0 · «${await goText()}»`);
    await photo('끝장면_장전');
    await tap(q('[data-w2-go="twoTap"]'), 2500);
    console.log('  보낸 글', JSON.stringify(await p.evaluate(() => window.__shared)));
    check((await p.evaluate(() => window.__shared.length)) === 1, '둘째 누름 — 카톡 한 번');
    await wait(1500); console.log('보낸 뒤', await body(), await goText(), await cn(), await sheet());
    await photo('보낸뒤');
  } else console.log('  — 두 번 누름 장면이 아니다', await body(), await goText());
  await p.setViewportSize({ width: 390, height: 800 });
  console.log('결과', V, M, '| 실패', bad.length, '| 바깥 요청', outside.length, outside.slice(0, 5));
  if (outside.length) throw new Error('사본 밖으로 나가려 한 요청이 있다 ' + outside.length);
  if (bad.length) throw new Error('실패 ' + bad.length + ' — ' + bad.join(' / '));
};
