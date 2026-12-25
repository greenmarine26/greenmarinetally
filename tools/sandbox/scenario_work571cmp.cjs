// 5.76 새 작업 화면 시험 ③ — 지금 화면(SCREEN=old)과 새 화면(SCREEN=new)을 같은 «누름 뜻»으로 끝까지 눌러 쓰기를 파일로 남긴다(설계 11절 아래). 견주기는 cmp_work571.cjs.
//   뜻: 확인 · 해치 열기/닫기 · 다음 베이 · 다른 컨 · 보류와 풀기 · 되돌리기 · 한 대씩 · 앞뒤 바꿈 · X-RAY 번호 · 양하 완료와 선적 시작. 시각은 누름마다 3초씩 못 박는다.
//   실 DB 로는 GET 도 나가지 않는다(항차 사본 W571_REF 로 답하고 그 밖의 바깥 요청은 막고 실패). 카톡(navigator.share)은 갈아 끼워 열지 않는다.
//   쓰는 법: SCREEN=old V=STSE_2699E M=discharge OUT=/tmp/x.json W571_REF=/home/claude/w/ref/d NODE_PATH=/opt/npm-tools/node_modules node tools/sandbox/run.cjs /tmp/gm_sandbox tools/sandbox/scenario_work571cmp.cjs
const fs = require('fs');

module.exports = async (p, shot) => {
  const REF = process.env.W571_REF; if (!REF) throw new Error('W571_REF(항차 사본 폴더)가 없다 — 실 DB 로는 나가지 않는다');
  const V = process.env.V || 'STSE_2699E', M = process.env.M || 'discharge', NEW = process.env.SCREEN === 'new', OUT = process.env.OUT;
  const MAX = Number(process.env.MAX || 1500);
  const outside = [];
  await p.route((u) => u.hostname !== '127.0.0.1', async (route) => {
    const r = route.request(); const u = new URL(r.url());
    if (!/firebasedatabase\.app$/.test(u.hostname) || r.method() !== 'GET') { outside.push(r.method() + ' ' + u.hostname); return route.abort(); }
    const path = decodeURIComponent(u.pathname).replace(/^\//, '').replace(/\.json$/, '');
    const m = path.match(/^archive\/([\w-]+)$/);
    const f = m ? `${REF}/voy/${m[1]}.json` : (/^\w+$/.test(path) ? `${REF}/${path}.json` : null);
    return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: f && fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : 'null' });
  });
  let T = Date.parse('2026-12-25T10:00:00+09:00');
  await p.clock.setFixedTime(T);
  const tick = async (ms = 3000) => { T += ms; await p.clock.setFixedTime(T); };
  await p.addInitScript(() => {
    localStorage.setItem('gm_equip_no', '1호기');
    window.__shared = []; Object.defineProperty(navigator, 'share', { configurable: true, value: async (d) => { window.__shared.push(String((d && d.text) || '')); } });
    let n = 0; Math.random = () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
  });
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8765}/local.html?v=${V}&m=${M}`, { waitUntil: 'load' });
  await p.waitForTimeout(6000);
  const wait = (ms = 200) => p.waitForTimeout(ms);
  const vis = (re) => p.locator('button:visible:enabled').filter({ hasText: re }).first();
  const has = async (l) => (await l.count()) > 0;
  const click = async (l) => { try { await l.click({ timeout: 3000 }); return true; } catch (e) { console.warn('[견주기] 못 누름', e.message.split('\n')[0]); return false; } };
  const press = async (l, ms = 220) => { if (!(await has(l))) return false; await tick(); if (!(await click(l))) return false; await wait(ms); return true; };
  const nav = async (l, ms = 220) => { if (!(await has(l))) return false; await p.clock.setFixedTime(T + 1500); const ok = await click(l); await wait(ms); await p.clock.setFixedTime(T); return ok; };
  const policy = async () => { if (!(await p.getByText('선박 실 정책').count())) return; const b = p.locator('button:visible:enabled').filter({ hasText: /^\s*(저장|저장하기|취소|닫기|나중에)\s*$/ }).last(); if (await b.count()) await b.click(); else await p.keyboard.press('Escape'); await wait(500); };
  await policy();
  //  X-RAY 대상 하나의 번호를 비워 둔다 — 두 화면에서 같은 자리에서 번호를 친다
  const blank = await p.evaluate((m) => {
    const S = window.__sbx; const k = window.__sbxKey; const sec = S.db.voyages[k][m]; if (!sec || !sec.xrayList || !sec.xraySeals) return '';
    const c = Object.keys(sec.xrayList).sort().find((x) => sec.xraySeals[x]) || ''; if (c) delete sec.xraySeals[c];
    for (const s of S.subs) { try { s.cb(window.__sbxSnap(s.path)); } catch (e) { console.error(e); } }
    return c;
  }, M);
  await p.getByRole('tab', { name: /작업 시작/ }).click(); await wait(800);
  await press(vis(/베이뷰 작업/), 1500);
  await press(vis(/자동 가이드/), 900);
  await policy();
  const centers = await p.evaluate(() => [...document.querySelectorAll('[data-gw-group]')].map((e) => e.getAttribute('data-gw-group')).sort((a, b) => a - b));
  if (!centers.length) throw new Error('장 칩이 없다');
  await press(p.locator(`[data-gw-group="${centers[0]}"]`).first(), 900);
  if (NEW) { await p.evaluate(() => { localStorage.setItem('t1_scr_work', '1'); window.dispatchEvent(new Event('t1-screen')); }); await wait(1500); }

  const acts = [], questions = [];
  const data = () => p.evaluate((m) => { const v = window.__sbx.db.voyages[window.__sbxKey] || {}; const s = v[m] || {}; return { done: Object.keys(s.completed || {}), xl: Object.keys(s.xrayList || {}), xs: Object.keys(s.xraySeals || {}), sheet: document.querySelector('[data-w2-sheet]:not([hidden])')?.getAttribute('data-w2-sheet') || '' }; }, M);
  const cardCns = () => p.evaluate((n) => [...document.querySelectorAll(n ? '[data-w2-cn]' : '[data-gw-cn]')].filter((e) => e.getClientRects().length).map((e) => e.getAttribute(n ? 'data-w2-cn' : 'data-gw-cn')), NEW);
  const closeSheet = async () => { if (NEW && (await data()).sheet) await nav(p.locator('[data-w2-close]:visible').first()); };
  const kindNow = () => p.evaluate((n) => {
    const on = (e) => e && e.getClientRects().length > 0;
    if (n) { const g = [...document.querySelectorAll('[data-w2-go]')].find(on); return g ? (g.disabled ? 'wait' : g.getAttribute('data-w2-go')) : ''; }
    const bs = [...document.querySelectorAll('button')].filter((b) => on(b));
    const t = (re) => bs.some((b) => re.test(b.textContent));
    if (t(/해치커버 오픈 → 홀드 진행/)) return 'openThenHold';
    if (t(/해치커버 클로즈 → 데크 계속|🔒 해치커버 클로즈/)) return 'closeHatch';
    const go = bs.find((b) => b.classList.contains('gw-go')); if (go) return go.disabled ? 'wait' : 'confirm';
    if (/(데크|홀드)에서 지금 할 컨이 없습니다/.test(document.body.textContent) && t(/⇄/)) return 'oldOtherTier';
    return t(/(데크|홀드) \d+개/) ? 'setTier' : '';   // 지금 화면은 단을 사람이 고르는 때가 있다
  }, NEW);
  //  창(해치 장수 · 물음)은 두 화면이 같은 것을 띄운다
  const modal = async () => {
    //  «위치 수정» 창(계획 칸을 다른 컨이 쓴 컨의 «실린 칸 지정») — 비어 있는 칸(«지금»)을 누른다. 두 화면이 같은 창이다
    if (await p.getByText('위치 수정', { exact: true }).locator('visible=true').count()) {
      for (const [what, re] of [['변경 확정', /변경 확정/], ['다음', /^\s*다음 →\s*$/], ['빈 칸', /^\s*\d\d\s*지금\s*$/]]) {
        const bt = vis(re); if (await has(bt)) { await press(bt, 900); questions.push('위치 수정 — ' + what); return true; }
      }
    }
    if (await p.locator('[data-hatch-confirm]:visible').count()) {
      const ok = p.locator('[data-hatch-ok]:visible').first();
      if (await ok.isDisabled()) await p.locator('[data-hatch-count="1"]:visible').first().click();
      await press(ok); questions.push('해치 장수'); return true;
    }
    for (const re of [/맞바꾼다$/, /그래도 넣는다$/, /(안 내렸다|실물 안 실림)/, /그대로/, /^(예|네|확인|계속)$/]) {
      const b = vis(re); if (await b.count()) { const t = (await b.innerText()).replace(/\s+/g, ' '); questions.push(t); await press(b); return true; }
    }
    return false;
  };
  const goNew = (k) => p.locator(k ? `[data-w2-go="${k}"]:visible:enabled` : '[data-w2-go]:visible:enabled').first();
  const confirmPress = () => press(NEW ? goNew() : p.locator('button.gw-go:visible:enabled').first());
  let bayAt = 0, dry = 0;
  const nextBay = async () => {
    await closeSheet();
    const cur = await p.evaluate(() => document.querySelector('[data-gw-cur]')?.getAttribute('data-gw-group') || '');
    for (let i = 0; i < centers.length; i += 1) {
      bayAt = (bayAt + 1) % centers.length; const c = centers[bayAt];
      if (NEW) {
        if (!(await data()).sheet) await nav(p.locator('[data-w2-head] .w2-title').first());
        const chip = p.locator(`[data-w2-chip="${c}"]:visible:enabled`).first();
        if (c === cur || !(await chip.count())) continue;
        await nav(chip, 700);
      } else {
        const chip = p.locator(`[data-gw-group="${c}"]:visible:enabled`).first();
        //  «이 베이 완료» 화면에는 장 칩이 없다 — [다른 베이 선택]을 눌러 나온다
        if (!(await p.locator('[data-gw-group]:visible').count()) && (await vis(/다른 베이 (선택|홀드)|^\s*◀?\s*베이\s*$/).count())) await nav(vis(/다른 베이 (선택|홀드)|^\s*◀?\s*베이\s*$/), 700);
        if (c === cur || !(await chip.count())) continue;
        await nav(chip, 700);
      }
      acts.push('베이 ' + c); await closeSheet(); return true;
    }
    await closeSheet(); return false;
  };
  const undoOf = async (cn) => {
    if (NEW) {
      if (!(await nav(p.locator('[data-w2-small="undo"]:visible:enabled').first(), 500))) return false;
      if ((await data()).sheet === 'undo') await nav(p.locator('[data-w2-undo="back"]:visible:enabled, [data-w2-undo="one"]:visible:enabled').first(), 500);
    } else {
      //  지금 화면(베이뷰 안)에는 끝 4자리 조회 칸이 없다 — 그림의 완료 칸을 눌러 상세를 연다
      const cell = p.getByText(cn.slice(-4), { exact: true }).locator('visible=true').last();
      if (!(await nav(cell, 800))) return false;
      await nav(vis(/(양하|선적)확인 취소$/), 600);
    }
    await press(vis(/(안 내렸다|실물 안 실림)/), 900);
    if (!NEW) await nav(p.locator('button:has(svg.lucide-x):visible').last(), 500);   // 지금 화면은 취소 뒤에도 상세 창이 남는다 — ✕ 로 닫는다
    return !(await data()).done.includes(cn);
  };
  //  사이에 섞는 것 — 확인 몇 번째에 할지. 조건이 안 맞으면 다음 카드로 미룬다.
  const todo = [['other', 3], ['hold', 6], ['undo', 9], ['single', 12], ['swap', 15], ['undo', 24], ['hold', 40], ['other', 55], ['single', 70], ['swap', 85]];
  const did = []; let confirms = 0, last = '', same = 0, lastConfirmed = [], sent = false;
  const total = Number(process.env.TOTAL || 0);
  for (let step = 0; step < MAX; step += 1) {
    if (process.env.STOPAT && acts.length >= Number(process.env.STOPAT)) { await wait(600); await shot(`cmp_${NEW ? 'new' : 'old'}_${M}_멈춘곳`); console.log('멈춘 곳', await kindNow(), (await cardCns()).join('+')); break; }
    if (await modal()) continue;
    const d = await data(); const kind = await kindNow(); const cns = await cardCns();
    if (total && d.done.length >= total) {
      if (M === 'discharge' && !sent) {
        await closeSheet();
        //  보고의 시각(ts)까지 같게 — 보내는 누름이 두 화면에서 같은 시각(END)이 되게 맞춘다
        const END = Date.parse('2026-12-25T18:00:00+09:00');
        if (NEW && (await has(goNew('twoTap')))) { T = END - 4500; const b = goNew('twoTap'); if (await has(b)) { await press(b, 300); await tick(1500); await b.click({ timeout: 3000 }).catch((e) => console.warn(e.message)); await wait(2500); sent = true; } }
        else {
          if (NEW) acts.push('새 화면만 — 배 끝에 두 번 누름 단추가 없어 머리줄 [보고]');
          //  지금 화면 — 머리줄 [📤 보고] → 내 호기의 [양하 완료] → [양하 완료하고 1호기 선적 시작](새 화면의 두 번 누름이 부르는 그 함수 runDoneNext(true))
          if (await nav(p.locator(NEW ? '[data-w2-report]:visible' : '[data-bayview-report]:visible').first(), 900)) {
            await press(vis(/양하 ?완료/), 900);
            if (!(await has(p.locator('[data-done-next-start]:visible')))) await press(vis(/완료 보고/), 900);
            T = END - 3000; sent = await press(p.locator('[data-done-next-start]:visible:enabled').first(), 2500);
            if (!sent) console.log('보고 창 단추', (await p.locator('button:visible').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ')).join(' | ').slice(0, 600));
          }
        }
        acts.push(`양하 완료·선적 시작 ${sent ? '보냄' : '못 보냄'}`);
        if (!sent) await shot(`cmp_${NEW ? 'new' : 'old'}_못보냄`);
      }
      break;
    }
    const key = kind + '|' + cns.join('+'); same = key === last ? same + 1 : 0; last = key;
    //  조건(단독·트윈·되돌릴 컨)이 맞는 것 가운데 가장 앞의 것. 트윈이 필요한 것이 앞에서 기다려도 뒤의 것은 섞는다.
    //  되돌리기는 그 컨의 칸이 그림에 그려져 있을 때만 — 지금 화면은 그림의 완료 칸으로만 상세를 연다. 시험장에 묶인 베이 사전에 없는 칸(STSE 1·3번 홀드 2단)은 두 화면 모두 안 그려진다
    const cellOn = lastConfirmed.length > 0 && (await p.getByText(lastConfirmed[lastConfirmed.length - 1].slice(-4), { exact: true }).locator('visible=true').count()) > 0;
    const fits = { other: cns.length === 1, hold: true, undo: cellOn, single: cns.length === 2, swap: cns.length === 2 };
    const due = todo.find((x) => x[1] <= confirms && fits[x[0]]);
    if (due && (kind === 'confirm' || kind === 'confirmHatch')) {
      const [what] = due; let ok = false;
      if (what === 'other') {
        await nav(NEW ? p.locator('[data-w2-small="other"]:visible:enabled').first() : p.locator('[data-gw-ex="fix"]:visible:enabled').first(), 700);
        const panel = p.locator('div:has(> input[placeholder="예: 1234 또는 SKLU1972626"]) button.w-full:visible:enabled').filter({ hasText: /\d{4}/ }).first();
        if (await has(panel)) { const t = (await panel.innerText()).replace(/\s+/g, ' '); await nav(panel, 700); ok = await confirmPress(); await wait(500); lastConfirmed = []; acts.push(`다른 컨 ${cns[0]} 자리에 «${t.slice(0, 40)}» ${ok}`); }
      } else if (what === 'hold') {
        await nav(NEW ? (await has(p.locator('[data-w2-small="hold"]:visible:enabled')) ? p.locator('[data-w2-small="hold"]:visible:enabled').first() : p.locator('[data-w2-small="more"]:visible:enabled').first()) : p.locator('[data-gw-ex="hold"]:visible:enabled').first(), 600);
        if (NEW && (await data()).sheet === 'more') await nav(p.locator('[data-w2-sheet]:not([hidden]) button:visible:enabled').filter({ hasText: /^\s*(⏸ )?보류\s*$/ }).first(), 600);
        const r = p.locator('button:visible:enabled').filter({ hasText: /^\s*콘 ?잠김|콘/ }).first();
        if (await press(r, 1200)) {
          const c1 = await cardCns(); acts.push(`보류 ${cns.join('+')} → ${c1.join('+')}`);
          if (NEW) await nav(p.locator('[data-w2-small="more"]:visible:enabled').first(), 600);
          const row = p.locator('[data-held-row="mine"] button:visible:enabled').filter({ hasText: '해제' }).first();
          if (!(await has(row))) await nav(p.locator('[data-held-strip] > button:visible').first(), 500);   // 보류 줄은 접혀 있다 — 한 번 편다
          ok = await press(row, 1200);
          await closeSheet(); acts.push(`보류 풀기 ${ok} → ${(await cardCns()).join('+')}`);
        }
      } else if (what === 'undo') {
        const cn = lastConfirmed[lastConfirmed.length - 1];
        ok = await undoOf(cn); acts.push(`되돌리기 ${cn} ${ok}`); lastConfirmed = [];
        if (!ok) await shot(`cmp_${NEW ? 'new' : 'old'}_${M}_되돌리기_실패`);
      } else if (what === 'single') {
        await nav(NEW ? p.locator('[data-w2-small="single"]:visible:enabled').first() : p.locator('[data-gw-ex="single"]:visible:enabled').first(), 600);
        ok = await press(NEW ? goNew('confirmOne:main') : p.locator('button:visible:enabled').filter({ hasText: /이것부터/ }).first(), 900);
        acts.push(`한 대씩 ${cns[0]} ${ok}`); if (ok) lastConfirmed = [cns[0]];   // 새 화면의 [되돌리기]는 맨 뒤 완료를 잡는다 — 지금 화면도 같은 컨을 고른다
      } else if (what === 'swap') {
        ok = await press(NEW ? p.locator('[data-w2-swap]:visible:enabled').first() : vis(/앞뒤 맞교환/), 700);
        await modal(); await wait(900); lastConfirmed = []; acts.push(`앞뒤 바꿈 ${cns.join('+')} → ${(await cardCns()).join('+')}`);
      }
      if (ok) { todo.splice(todo.indexOf(due), 1); did.push(what); continue; }
      if (what === 'hold' || what === 'undo') { if (await has(p.locator('[data-w2-close]:visible'))) await closeSheet(); }
    }
    const xrayNow = M === 'discharge' && cns.some((c) => d.xl.includes(c) && !d.xs.includes(c));
    if (xrayNow) {
      await nav(NEW ? goNew('openCardXray') : p.locator('[data-gw-ex="xray"]:visible:enabled').first(), 700);
      const inp = p.locator('input[placeholder="XRAY 실번호"]:visible').first();
      if (await has(inp)) { await inp.fill('123456'); await press(vis(/^XRAY 저장$/), 900); await closeSheet(); acts.push('X-RAY 번호 ' + cns.join('+')); continue; }
    }
    if (same < 6 && (kind === 'confirm' || kind === 'confirmHatch' || kind === 'slotAssign' || /^apply|^confirmOne/.test(kind))) {
      if (await confirmPress()) { confirms += 1; dry = 0; lastConfirmed = cns; acts.push('확인 ' + cns.join('+')); }
      continue;
    }
    if (same < 6 && (kind === 'openThenHold' || kind === 'closeThenDeck' || kind === 'closeHoldD' || kind === 'closeHatch')) {
      acts.push(kind === 'openThenHold' ? '해치 열기' : '해치 닫기');
      await press(NEW ? goNew(kind) : vis(/해치커버 오픈 → 홀드 진행|해치커버 클로즈 → 데크 계속|🔒 해치커버 클로즈/), 900); continue;
    }
    if (kind === 'wait' && same < 20) { await wait(300); continue; }
    if (NEW && (kind === 'setTier' || kind === 'setOtherTier') && same < 3) { await nav(goNew(kind), 500); continue; }
    //  새 화면의 bayModeTierOf 와 같은 쪽(선적은 홀드 먼저 · 양하는 데크 먼저)
    //  «데크에서 지금 할 컨이 없습니다» — 지금 화면은 머리의 [데크⇄]로 단을 바꾼다(새 화면은 [홀드 N대로])
    //  새 화면만의 «이 홀드 바로 선적»(지금 베이뷰에는 없다)은 누르지 않는다. 데크가 남았으면 지금 화면의 [데크⇄]와 같은 뜻인 머리줄 [데크]를 누른다
    if (NEW && kind === 'goLoadHoldHere' && same < 3) { const dk = p.locator('[data-w2-tier="deck"]:visible:enabled').first(); if ((await has(dk)) && !/(^|\D)0$/.test((await dk.innerText()).trim())) { acts.push('새 화면만 «이 홀드 바로 선적» — 누르지 않고 데크로'); await nav(dk, 700); continue; } }
    if (!NEW && kind === 'oldOtherTier' && same < 3) { await nav(vis(/(데크|홀드)\s*⇄/), 700); continue; }
    if (!NEW && kind === 'setTier' && same < 3) { const h = vis(/홀드 \d+개/), dk = vis(/데크 \d+개/); const first = M === 'loading' ? h : dk; await nav((await has(first)) ? first : (M === 'loading' ? dk : h), 500); continue; }
    dry += 1;
    if (dry > centers.length + 3) { console.log('더 갈 곳이 없다', kind, cns.join()); await shot(`cmp_${NEW ? 'new' : 'old'}_${M}_막힘`); break; }
    same = 0;
    lastConfirmed = [];   // 지금 화면은 다른 장의 완료 칸을 누를 수 없다 — 장을 옮긴 뒤에는 되돌리기를 다음 확인까지 미룬다(두 화면 같게)
    if (!(await nextBay())) { console.log('다른 베이가 없다', kind, cns.join()); await shot(`cmp_${NEW ? 'new' : 'old'}_${M}_막힘`); break; }
  }
  await wait(2000);
  const got = await p.evaluate((m) => {
    const S = window.__sbx; const k = window.__sbxKey; const v = S.db.voyages[k] || {};
    return { key: k, log: S.log.map((x) => ({ op: x.op, path: x.path, val: x.val === undefined ? null : x.val })), shared: window.__shared,
      final: { discharge: { completed: v.discharge?.completed || {}, records: v.discharge?.records || {}, held: v.discharge?.held || {} }, loading: { completed: v.loading?.completed || {}, records: v.loading?.records || {}, held: v.loading?.held || {} }, reports: v.reports || {}, hatchDone: v.info?.hatchDone || {} }, done: Object.keys(v[m]?.completed || {}).length };
  }, M);
  if (OUT) fs.writeFileSync(OUT, JSON.stringify({ ...got, acts, questions }, null, 0));
  console.log('결과', NEW ? 'new' : 'old', V, M, '| 완료', got.done, '| 확인', confirms, '| 섞은 것', did.join(','), '| 못 섞은 것', todo.map((x) => x[0]).join(',') || '없음', '| X-RAY 비움', blank, '| 쓰기', got.log.length, '| 카톡 글', got.shared.length, '| 바깥 요청', outside.length);
  if (outside.length) throw new Error('사본 밖으로 나가려 한 요청이 있다 ' + outside.length);
};
