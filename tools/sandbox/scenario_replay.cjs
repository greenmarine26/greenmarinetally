// 시험장 재생 시나리오 — 터미널이 실제로 채운 자리 순서(보관 항차 선적 기록의 시각·호기·실제 자리)대로 앱 자동 가이드에서 한 호기를 눌러 본다.
//   검수사 2026-11-30 «이항차 카토스 자료를 받아서 순서대로 선적해보는것입니다. 앱으로» · «계획대로 실리지 않았을것입니다».
//   보는 것 — ① 앱 카드가 가리키는 자리가 터미널이 다음에 채운 자리인가 ② 그 자리에 계획과 다른 컨이 실렸을 때 «자리 확인 방식»으로 막힘 없이 들어가는가.
//   내 호기(EQ)의 컨은 화면에서 누르고, 다른 호기의 컨은 그 시각에 터미널 실적이 들어온 것처럼 메모리에 넣는다.
//   환경변수 V=항차키 EQ=3호기 N=최대 걸음 CAP=최대 초 ROW·LO·PREF=순서 조건 TAG=결과 파일 꼬리
const L = require('./lib.cjs'); const fs = require('fs');
const norm = (b, r, t) => `${parseInt(b, 10)}-${String(r).padStart(2, '0')}-${String(parseInt(t, 10)).padStart(2, '0')}`;
module.exports = async (p, shot) => {
  const B = L.B(p); const M = 'loading'; const KEY = process.env.V || 'PCSZ_2635E'; const EQ = process.env.EQ || '3호기';
  const N = Number(process.env.N) || 9999; const CAP = (Number(process.env.CAP) || 420) * 1000; const t0 = Date.now();
  await L.enter(p, KEY, M); await L.register(p, EQ);
  const data = await p.evaluate(([k]) => { const v0 = window.__sbxActualFull; const a = window.__sbxActual.loading || {}; const rec = v0.records || {}; const e = (window.__sbx.db.voyages[k].loading || {}).ediContainers || {};
    return { seq: Object.entries(a).map(([cn, r]) => ({ cn, at: r.at || 0, eq: r.equip || '', src: r.src || '', ab: (rec[cn] || {}).bay_actual, ar: (rec[cn] || {}).row_actual, at2: (rec[cn] || {}).tier_actual })).sort((x, y) => x.at - y.at || (x.cn < y.cn ? -1 : 1)),
      plan: Object.fromEntries(Object.entries(e).map(([cn, c]) => [cn, [c.bay, c.row, c.tier]])) }; }, [KEY]);
  for (const s of data.seq) { s.slot = s.ab != null && s.ab !== '' ? norm(s.ab, s.ar, s.at2) : null; const pl = data.plan[s.cn]; s.plan = pl ? norm(pl[0], pl[1], pl[2]) : null; }
  const mine = data.seq.filter((s) => s.eq === EQ);
  console.log(`실제 기록 ${data.seq.length}대 · ${EQ} ${mine.length}대 · 그중 계획과 다른 자리 ${mine.filter((s) => s.slot !== s.plan).length}대`);
  await B(/자동 가이드/).click(); await p.waitForTimeout(600);
  if (await p.locator('text=작업 장비(호기)를 선택하세요').count()) { await p.locator('button:visible').filter({ hasText: new RegExp(EQ) }).last().click(); await p.waitForTimeout(600); }
  { const bs = p.locator('button:visible:enabled').filter({ hasText: /앱이 정한 방향/ }).first(); if (await bs.count()) { await bs.click({timeout:4000}).catch(()=>{}); await p.waitForTimeout(500); const yes = p.locator('button:visible:enabled').filter({ hasText: /^맞습니다$/ }).first(); if (await yes.count()) { await yes.click({timeout:4000}).catch(()=>{}); await p.waitForTimeout(700); } global.__berthAsked = 1; } }
  if (process.env.ROW || process.env.PREF || process.env.LO) {
    await p.locator('[data-gw-order-btn]:visible').first().click(); await p.waitForTimeout(500);
    if (process.env.ROW) await p.locator(`[data-gw-row-pick="${process.env.ROW}"]:visible`).first().click();
    if (process.env.LO) await B(new RegExp('^' + process.env.LO)).click();
    for (const pf of String(process.env.PREF || '').split(',').filter(Boolean)) { await B(new RegExp('^' + pf)).click(); await p.waitForTimeout(250); }
    await p.waitForTimeout(400); await shot('재생_순서설정'); await p.locator('button:visible').filter({ hasText: /^닫기$/ }).first().click().catch(() => {}); await p.waitForTimeout(300);
  }
  //  다른 호기 실적 — 완료 기록과 실제 자리를 함께 넣는다(터미널 실적이 들어온 모양)
  const inject = (rows) => p.evaluate(([k, rs]) => { const S = window.__sbx; const v = S.db.voyages[k].loading; v.completed = v.completed || {}; v.records = v.records || {}; const full = window.__sbxActualFull.records || {};
    for (const r of rs) { v.completed[r.cn] = { at: r.at, by: '', equip: r.eq, src: 'term' }; if (full[r.cn]) v.records[r.cn] = Object.assign({}, v.records[r.cn] || {}, full[r.cn]); }
    for (const s of S.subs.slice()) if (!s.dead && (`voyages/${k}`.startsWith(s.path) || s.path.startsWith(`voyages/${k}`))) { try { s.cb(window.__sbxSnap(s.path)); } catch (e) { console.error(e); } } }, [KEY, rows]);
  const isDone = (cn) => p.evaluate(([k, c]) => !!(((window.__sbx.db.voyages[k].loading || {}).completed || {})[c]), [KEY, cn]);
  const read = async () => { const t = (await p.locator('body').innerText()).replace(/\n+/g, '|'); const i = t.indexOf('전 화면'); const j = t.search(/선적확인|한 번에/); const seg = i >= 0 && j > i ? t.slice(i, j) : '';
    const cns = seg.match(/[A-Z]{4}\d{7}/g) || []; const slots = (seg.match(/\b\d{1,2}-\d{2}-\d{2}\b/g) || []).map((x) => { const a = x.split('-'); return norm(a[0], a[1], a[2]); });
    const k = t.indexOf('다음 예정'); const nx = k >= 0 ? t.slice(k, k + 600) : ''; const next = []; const re = /([A-Z]{4}\d{7})[^|]*\|(\d{1,2}-\d{2}-\d{2})/g; let m; while ((m = re.exec(nx))) { const a = m[2].split('-'); next.push({ cn: m[1], slot: norm(a[0], a[1], a[2]) }); }
    return { cns, slots, next, has: j > i && i >= 0, slotMode: /계획대로 확인하는 방식으로 돌아가기/.test(t) }; };
  const gotoBay = async (slot) => { const bay = parseInt(slot.split('-')[0], 10); const want = parseInt(slot.split('-')[2], 10) >= 80 ? '데크' : '홀드';
    const tierPick = async () => { const t = p.locator('button:visible:enabled').filter({ hasText: new RegExp(want + ' ?\\d+개') }).first(); if (await t.count()) { await t.click({timeout:4000}).catch(()=>{}); await p.waitForTimeout(600); return true; } return false; }; if (await tierPick()) return 'tierpick'; const chips = p.locator('button:visible:enabled').filter({ hasText: /^B\d[\d·]*/ }); const n = await chips.count(); let target = null, cur = null;
    for (let i = 0; i < n; i += 1) { const tx = (await chips.nth(i).innerText()).replace(/\s+/g, ' '); if (/변경/.test(tx)) continue; const m = tx.match(/^B([\d·]+)/); if (!m) continue; const nums = m[1].split('·').map(Number); if (bay >= Math.min(...nums) && bay <= Math.max(...nums)) { if (/⇄/.test(tx)) cur = { i, tx }; else target = { i, tx }; } }
    if (!cur && target) { { let ok=true; await chips.nth(target.i).click({timeout:4000}).catch(()=>{ok=false;}); if(!ok) return 'nav-fail'; } await p.waitForTimeout(500); await guard(); if (await tierPick()) {} else { const c2 = p.locator('button:visible:enabled').filter({ hasText: /^B\d[\d·]* (데크|홀드) ⇄/ }).first(); if (await c2.count() && !(await c2.innerText()).includes(want)) { await c2.click(); await p.waitForTimeout(600); } } return 'bay'; }
    if (cur && !cur.tx.includes(want)) { await chips.nth(cur.i).click({timeout:4000}).catch(()=>{}); await p.waitForTimeout(600); return 'tier'; }
    return cur ? 'same' : 'none'; };
  p.setDefaultTimeout(6000); const out = { asked: 0, consec3: 0, slotOk: 0, nextOk: 0, slotMiss: 0, cnSame: 0, cnDiffIn: 0, cnDiffFail: 0, twinLift: 0, sideEffect: 0 }; const log = []; const done = new Set(); let gi = 0; let steps = 0;
  const partner = (slot) => { const a = slot.split('-'); return [`${Number(a[0]) - 2}-${a[1]}-${a[2]}`, `${Number(a[0]) + 2}-${a[1]}-${a[2]}`]; };
  //  앱이 «이 자리 화물이 아닙니다 — 다른 갱 화물» 이라고 물으면, 터미널이 실제로 거기 실은 것이므로 [그래도 넣는다]로 간다(몇 번 물었는지 센다)
  const guard = async () => { let n = 0; { const bs = p.locator('button:visible:enabled').filter({ hasText: /앱이 정한 방향/ }).first(); if (await bs.count()) { await bs.click({timeout:4000}).catch(()=>{}); await p.waitForTimeout(500); out.berthAsk = (out.berthAsk||0) + 1;  const yes = p.locator('button:visible:enabled').filter({ hasText: /^맞습니다$/ }).first(); if (await yes.count()) { await yes.click({timeout:4000}).catch(()=>{}); await p.waitForTimeout(600); } } } { const og = p.locator('button:visible:enabled').filter({ hasText: /^\d호기 그대로$/ }).first(); if (await og.count()) { await og.click({timeout:4000}).catch(()=>{}); await p.waitForTimeout(450); out.otherGang = (out.otherGang||0) + 1; } } for (let k = 0; k < 3; k += 1) { const g = p.locator('button:visible:enabled').filter({ hasText: /^그래도 넣는다$/ }).first(); if (!(await g.count())) break; await g.click(); await p.waitForTimeout(450); n += 1; } out.asked += n; const k3 = p.locator('button:visible:enabled').filter({ hasText: /^자동 그대로$/ }).first(); if (await k3.count()) { await k3.click(); await p.waitForTimeout(350); out.consec3 += 1; } return n; };
  const pick = async (input, cn) => { await input.fill(cn); await p.waitForTimeout(550); const cand = p.locator('button:visible:enabled').filter({ hasText: new RegExp(cn) }).filter({ hasNotText: /먼저/ }).first(); if (!(await cand.count())) return false; await cand.click(); await p.waitForTimeout(450); await guard(); return true; };
  //  카드(한 대)가 그 자리를 가리킬 때 — 같은 컨이면 확인, 다른 컨이면 자리 확인 방식으로
  const placeSingle = async (s, c) => {
    if (c.cns[0] === s.cn) { await B(/선적확인/).click(); await p.waitForTimeout(350); await guard(); return (await isDone(s.cn)) ? 'same' : 'fail-confirm'; }
    if (!c.slotMode) { const sm = B(/자리 확인 방식/); if (await sm.count()) { await sm.click(); await p.waitForTimeout(500); } else return 'no-slotmode'; }
    const inp = p.locator('input[placeholder="끝 4자리"]:visible').first(); if (!(await inp.count())) return 'no-input';
    if (!(await pick(inp, s.cn.slice(-4)))) { await inp.fill(''); return 'no-candidate'; }
    //  고른 뒤 «선적확인 — 4245 를 23-08-82 에» 를 눌러야 들어간다
    const fin = p.locator('button:visible:enabled').filter({ hasText: new RegExp('선적확인 — ' + s.cn.slice(-4)) }).first(); if (await fin.count()) { await fin.click(); await p.waitForTimeout(450); await guard(); }
    else { const cx = p.locator('button:visible:enabled').filter({ hasText: /고르기 취소/ }).first(); if (await cx.count()) await cx.click(); }
    return (await isDone(s.cn)) ? 'diff-in' : 'diff-fail'; };
  //  트윈 카드 — 두 자리가 한 번에 왔으면(짝이 3분 안) 한 번에, 한 대만 왔으면 싱글로
  const placeTwin = async (s, c, m) => {
    const idx = c.slots.indexOf(s.slot); const res = {};
    if (m) { const act = [null, null]; act[idx] = s.cn; act[1 - idx] = m.cn;
      if (act[0] === c.cns[0] && act[1] === c.cns[1]) { await B(/트윈 한 번에 선적확인/).click(); await p.waitForTimeout(400); await guard(); res[s.cn] = (await isDone(s.cn)) ? 'same' : 'fail-confirm'; res[m.cn] = (await isDone(m.cn)) ? 'same' : 'fail-confirm'; return res; }
      await B(/^둘 다 다름$/).click(); await p.waitForTimeout(500);
      const ok0 = await pick(p.locator('input[placeholder^="실제 온 컨"]:visible').first(), act[0]); const rest = p.locator('input[placeholder^="실제 온 컨"]:visible'); const ok1 = (await rest.count()) ? await pick(rest.last(), act[1]) : false;
      const go = B(/고른 컨으로 선적확인/); if (ok0 && ok1 && await go.count()) { await go.click(); await p.waitForTimeout(500); await guard(); }
      else { const x = p.locator('button:visible:enabled').filter({ hasText: /^닫기$/ }).first(); if (await x.count()) await x.click(); }
      for (const k of [0, 1]) { const cn = act[k]; const d = await isDone(cn); res[cn] = d ? (cn === c.cns[k] ? 'same' : 'diff-in') : (ok0 && ok1 ? 'diff-fail' : 'no-candidate'); }
      return res; }
    //  한 대만 — 싱글로 열어 온 쪽을 누른다. 계획과 다른 컨이면 그쪽만 다름
    const other = c.cns[1 - idx]; const otherBefore = await isDone(other);
    if (s.cn === c.cns[idx]) { if (!/싱글 — 한 대씩/.test(await p.locator('body').innerText())) { await B(/싱글로 한 대씩/).click(); await p.waitForTimeout(450); } const b = p.locator('button:visible:enabled').filter({ hasText: /^이것부터$/ }); if ((await b.count()) > idx) { await b.nth(idx).click(); await p.waitForTimeout(450); } res[s.cn] = (await isDone(s.cn)) ? 'same' : 'fail-confirm'; }
    else { await B(idx === 0 ? /^앞만 다름$/ : /^뒤만 다름$/).click(); await p.waitForTimeout(500); const ok = await pick(p.locator('input[placeholder^="실제 온 컨"]:visible').first(), s.cn); const go = B(/고른 컨으로 선적확인/); if (ok && await go.count()) { await go.click(); await p.waitForTimeout(500); await guard(); } res[s.cn] = (await isDone(s.cn)) ? 'diff-in' : (ok ? 'diff-fail' : 'no-candidate'); }
    if (!otherBefore && await isDone(other)) { out.sideEffect += 1; res.__side = other; }   // 안 온 짝까지 완료로 찍혔다
    return res; };
  //  STATE=끝4자리,끝4자리 — 화면으로 누르지 않고 그 컨들만 빼고 전부 실제 자리로 넣은 상태를 만들어 베이 그림만 찍는다(SHOTS=자리,자리)
  if (process.env.STATE) { const skip = process.env.STATE.split(','); await inject(data.seq.filter((s) => s.slot && !skip.some((t) => s.cn.endsWith(t)))); await p.waitForTimeout(1500);
    for (const sl of (process.env.VIEW || '').split(',').filter(Boolean)) { try { const nav = await gotoBay(sl); await p.waitForTimeout(900); await p.screenshot({ path: `${process.env.SHOTS || '/tmp'}/상태_${sl}.png`, fullPage: true }); console.log('상태 사진', sl, nav); } catch (e) { console.log('상태 사진 실패', sl, String(e.message).slice(0, 100)); } }
    const names = await p.locator('button:visible').evaluateAll((bs) => bs.map((b) => (b.innerText || '').replace(/\s+/g, ' ').trim()).filter((t) => t && t.length < 30));
    console.log('단추', JSON.stringify(names));
    if (process.env.CLICK) { for (const lab of process.env.CLICK.split('|')) { const b = p.locator('button:visible').filter({ hasText: new RegExp(lab) }).first(); if (await b.count()) { await b.click({ timeout: 4000 }).catch((e) => console.log('누름 실패', lab)); await p.waitForTimeout(1200); await p.screenshot({ path: `${process.env.SHOTS || '/tmp'}/누름_${lab.replace(/[^가-힣A-Za-z0-9]/g, '')}.png`, fullPage: true }); console.log('누름 사진', lab); } else console.log('단추 없음', lab); } }
    if (process.env.BAYS) { await p.setViewportSize({ width: 1100, height: 1500 }); await p.waitForTimeout(600);
      await p.evaluate(() => { for (const e of document.querySelectorAll('div')) { if (/^시험장 — 정본 아님/.test((e.innerText || '').trim()) && getComputedStyle(e).position === 'fixed') e.style.display = 'none'; } });
      for (let i = 0; i < Number(process.env.PLUS || 4); i++) { const plus = p.locator('button:visible').filter({ hasText: /^[+＋]$/ }).first(); if (await plus.count()) { await plus.click().catch(() => {}); await p.waitForTimeout(200); } }
      const opts = await p.locator('select:visible').first().evaluate((el) => [...el.options].map((o) => [o.value, o.text]));
      console.log('베이 목록', JSON.stringify(opts.map((o) => o[1])));
      for (const b of process.env.BAYS.split(',')) { const o = opts.find((x) => new RegExp(`(^|\\D)${b}(\\D|$)`).test(x[1])); if (!o) { console.log('베이 없음', b); continue; }
        await p.locator('select:visible').first().selectOption(o[0]); await p.waitForTimeout(1200);
        const h = p.getByText(new RegExp(`^BAY .*${b}`)).first(); let box = null; if (await h.count()) { await h.scrollIntoViewIfNeeded().catch(() => {}); await p.waitForTimeout(400); box = await h.boundingBox(); }
        const vp = p.viewportSize(); const y = box ? Math.max(0, box.y - 20) : 0;
        await p.screenshot({ path: `${process.env.SHOTS || '/tmp'}/베이_${b}.png`, clip: { x: 0, y, width: vp.width, height: Math.min(Number(process.env.CLIPH || 900), vp.height - y) } }); console.log('베이 사진', b, o[1], JSON.stringify(box)); } }
    return; }
  for (const s of mine) {
    if (steps >= N || Date.now() - t0 > CAP) break; if (done.has(s.cn)) continue;
    const pre = []; while (gi < data.seq.length && data.seq[gi].at <= s.at) { const o = data.seq[gi]; if (o.eq !== EQ && !done.has(o.cn)) { pre.push(o); done.add(o.cn); } gi += 1; }
    if (pre.length) { await inject(pre); await p.waitForTimeout(250); }
    steps += 1; done.add(s.cn);
    if (await isDone(s.cn)) { log.push({ n: steps, cn: s.cn, r: 'already' }); continue; }
    if (!s.slot) { out.slotMiss += 1; log.push({ n: steps, cn: s.cn, r: '실제 자리 기록 없음' }); await inject([s]); continue; }
    try {
    await guard(); const nav = await gotoBay(s.slot); await guard(); let c = await read(); let via = 'card';
    if (!c.slots.includes(s.slot)) { const ps = partner(s.slot); const k = c.next.findIndex((x) => x.slot === s.slot || ps.includes(x.slot)); if (k >= 0) { const row = p.locator('button:visible:enabled').filter({ hasText: new RegExp(c.next[k].cn) }).filter({ hasText: /먼저/ }).first(); if (await row.count()) { await row.click(); await p.waitForTimeout(450); c = await read(); via = 'next'; } } }
    if (!c.slots.includes(s.slot)) { out.slotMiss += 1; if (out.slotMiss <= 2) await shot(`재생_자리빗나감_${out.slotMiss}`); log.push({ n: steps, cn: s.cn, slot: s.slot, plan: s.plan, nav, r: 'slot-miss', card: c.cns.map((x, i) => `${x}@${c.slots[i]}`).join('+') || '-', next: c.next.slice(0, 4).map((x) => x.slot).join(',') }); await inject([s]); await p.waitForTimeout(200); continue; }
    let res;
    if (c.cns.length > 1) { const os = c.slots[1 - c.slots.indexOf(s.slot)]; const m = mine.find((x) => !done.has(x.cn) && x.slot === os && Math.abs(x.at - s.at) < 180000); if (m) { done.add(m.cn); steps += 1; out.twinLift += 1; } res = await placeTwin(s, c, m); }
    else res = { [s.cn]: await placeSingle(s, c) };
    for (const [cn, r] of Object.entries(res)) { if (cn === '__side') continue; if (via === 'card') out.slotOk += 1; else out.nextOk += 1;
      if (r === 'same') out.cnSame += 1; else if (r === 'diff-in') out.cnDiffIn += 1; else { out.cnDiffFail += 1; if (out.cnDiffFail <= 3) await shot(`재생_못넣음_${out.cnDiffFail}`); const o = data.seq.find((x) => x.cn === cn); if (o) await inject([o]); const x = p.locator('button:visible:enabled').filter({ hasText: /^닫기$/ }).first(); if (await x.count()) await x.click().catch(() => {}); }
      const o = data.seq.find((x) => x.cn === cn) || {}; log.push({ n: steps, cn, slot: o.slot, plan: o.plan, via, r, side: res.__side }); }
    } catch (e) { out.scriptErr = (out.scriptErr||0) + 1; log.push({ n: steps, cn: s.cn, slot: s.slot, plan: s.plan, r: 'script-err', msg: String(e.message).slice(0, 120) }); await p.keyboard.press('Escape').catch(()=>{}); for (const re of [/^닫기$/, /고르기 취소/, /계획대로 확인하는 방식으로 돌아가기/]) { const x = p.locator('button:visible:enabled').filter({ hasText: re }).first(); if (await x.count()) await x.click({timeout:2000}).catch(()=>{}); } await inject([s]); await p.waitForTimeout(200); }
  }
  await shot('재생_끝');
  //  유령 자리 점검 — 끝난 뒤 앱(메모리) 기록의 자리와 터미널 실제 자리를 전수 대조한다
  const ghost = await p.evaluate(([k]) => { const L = window.__sbx.db.voyages[k].loading || {}; const edi = L.ediContainers || {}; const rec = L.records || {}; const truth = (window.__sbxActualFull.records) || {}; const done = L.completed || {};
    const nb = (x) => String(parseInt(x, 10) || 0).padStart(2, '0'); const key = (b, r, t) => (b && b !== '__STG__') ? `${nb(b)}-${nb(r)}-${nb(t)}` : '';
    const cns = new Set([...Object.keys(edi), ...Object.keys(rec)]); const bySlot = {}; const pos = {}; let stg = 0, nopos = 0;
    for (const cn of cns) { const c = Object.assign({}, edi[cn] || {}, rec[cn] || {}); if (c.bay_actual === '__STG__') { stg += 1; continue; } const s = c.bay_actual ? key(c.bay_actual, c.row_actual, c.tier_actual) : key(c.bay, c.row, c.tier); if (!s) { nopos += 1; continue; } pos[cn] = s; (bySlot[s] = bySlot[s] || []).push(cn); }
    const tSlot = {}; for (const cn of Object.keys(truth)) { const t = truth[cn] || {}; const s = key(t.bay_actual, t.row_actual, t.tier_actual); if (s) tSlot[s] = cn; }
    const dup = Object.entries(bySlot).filter(([, v]) => v.length > 1).map(([s2, v]) => `${s2}=${v.map((x) => x.slice(-4)).join('/')}`);
    const extra = Object.keys(bySlot).filter((s2) => !tSlot[s2]); const hole = Object.keys(tSlot).filter((s2) => !bySlot[s2]);
    const wrong = Object.keys(truth).filter((cn) => { const t = truth[cn]; const s2 = key(t.bay_actual, t.row_actual, t.tier_actual); return s2 && pos[cn] && pos[cn] !== s2; });
    return { total: cns.size, done: Object.keys(done).length, stg, nopos, dup, extra, hole, wrong: wrong.map((cn) => `${cn.slice(-4)}:${pos[cn]}≠실제`).slice(0, 12), wrongN: wrong.length, wrongDone: wrong.filter((cn) => done[cn]).length, notDone: [...cns].filter((cn) => !done[cn]).map((cn) => cn.slice(-4)), dupDone: Object.entries(bySlot).filter(([, v]) => v.filter((cn) => done[cn]).length > 1).map(([s2, v]) => `${s2}=${v.map((x) => x.slice(-4)).join('/')}`) }; }, [KEY]);
  out.ghost = ghost;
  console.log(`  유령 자리 점검 — 컨 ${ghost.total} · 완료 ${ghost.done} · 한 자리에 두 대 ${ghost.dup.length} · 실제에 없는 자리를 차지 ${ghost.extra.length} · 실제 자리인데 빈 칸 ${ghost.hole.length} · 실제와 다른 자리에 적힌 컨 ${ghost.wrongN} · 창고 ${ghost.stg} · 자리 없음 ${ghost.nopos}`);
  console.log(`    그중 완료된 컨끼리 한 자리에 두 대 ${ghost.dupDone.length} ${ghost.dupDone.slice(0,8).join(' , ')} · 완료됐는데 실제와 다른 자리 ${ghost.wrongDone} · 아직 완료 안 된 컨 ${ghost.notDone.length} (${ghost.notDone.slice(0,10).join(' ')})`);
  if (ghost.dup.length) console.log('    두 대 — ' + ghost.dup.slice(0, 10).join(' , '));
  if (ghost.extra.length) console.log('    없는 자리 — ' + ghost.extra.slice(0, 12).join(' '));
  if (ghost.hole.length) console.log('    빈 칸 — ' + ghost.hole.slice(0, 12).join(' '));
  if (ghost.wrong.length) console.log('    다른 자리 — ' + ghost.wrong.join(' '));
  const tot = out.slotOk + out.nextOk + out.slotMiss + (out.scriptErr||0); const pc = (x) => (tot ? Math.round(x * 1000 / tot) / 10 : 0);
  console.log(`재생 선적 ${EQ} — ${tot}대 · ${Math.round((Date.now() - t0) / 1000)}초 · 트윈으로 온 쌍 ${out.twinLift}`);
  console.log(`  자리 순서 — 카드가 그 자리 ${out.slotOk}(${pc(out.slotOk)}%) · «다음 예정»에 있음 ${out.nextOk}(${pc(out.nextOk)}%) · 둘 다 아님 ${out.slotMiss}(${pc(out.slotMiss)}%)`);
  console.log(`  그 자리에 넣기 — 계획과 같은 컨 ${out.cnSame} · 다른 컨을 넣음 ${out.cnDiffIn} · 다른 컨을 못 넣음 ${out.cnDiffFail} · 안 온 짝까지 완료로 찍힘 ${out.sideEffect} · «이 자리 화물이 아닙니다» 물음 ${out.asked}번 · «순서가 3번 연속 달랐습니다» ${out.consec3}번 · «이 베이는 다른 갱도 작업했습니다» ${out.otherGang||0}번 · 접안 확인 ${(out.berthAsk||0) + (global.__berthAsked||0)}번 · 스크립트 오류 ${out.scriptErr||0}건`);
  console.log('  못 넣은 것', JSON.stringify(log.filter((x) => /fail|no-/.test(x.r)).slice(0, 6)));
  console.log('  자리 빗나간 것', JSON.stringify(log.filter((x) => x.r === 'slot-miss').slice(0, 6)));
  fs.writeFileSync(`/tmp/gm_sandbox/replay_${EQ}_${process.env.TAG || 'base'}.json`, JSON.stringify({ out, log }, null, 1));
};
