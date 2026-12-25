// 5.76 새 작업 화면 시험 — 항차 사본으로 열어 확인 단추를 끝까지 누르며 열두 벌(폭 2 × 밝기 2 × 글자 3)의 자리(확인 단추 위 204·높이 64 · 카드 132 · 머리줄 폭 안)를 잰다.
//   실 DB 로는 GET 도 나가지 않는다. 모든 바깥 요청을 가로채 항차 사본 폴더(W571_REF)의 파일로 답하고, 그 밖의 바깥 요청은 막고 실패로 친다.
//   쓰는 법: node tools/sandbox/bundle.mjs /tmp/gm_sandbox local
//            W571_REF=/home/claude/w/ref/d V=STSE_2699E M=discharge NODE_PATH=/opt/npm-tools/node_modules node tools/sandbox/run.cjs /tmp/gm_sandbox tools/sandbox/scenario_work571.cjs
const fs = require('fs');

module.exports = async (p, shot) => {
  const REF = process.env.W571_REF; if (!REF) throw new Error('W571_REF(항차 사본 폴더)가 없다 — 실 DB 로는 나가지 않는다');
  const V = process.env.V || 'STSE_2699E', M = process.env.M || 'discharge', MAX = Number(process.env.MAX || 900), ko = M === 'loading' ? '선적' : '양하';
  const outside = [];
  await p.route((u) => u.hostname !== '127.0.0.1', async (route) => {
    const r = route.request(); const u = new URL(r.url());
    if (!/firebasedatabase\.app$/.test(u.hostname) || r.method() !== 'GET') { outside.push(r.method() + ' ' + u.hostname); return route.abort(); }
    const path = decodeURIComponent(u.pathname).replace(/^\//, '').replace(/\.json$/, '');
    const m = path.match(/^archive\/([\w-]+)$/);
    const f = m ? `${REF}/voy/${m[1]}.json` : (/^\w+$/.test(path) ? `${REF}/${path}.json` : null);
    return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: f && fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : 'null' });
  });
  //  확인 잠금(연타 막기)을 넘기려고 시계를 걸음마다 앞으로 민다
  await p.addInitScript(() => { localStorage.setItem('gm_equip_no', '1호기'); const real = Date.now.bind(Date); window.__skew = 0; Date.now = () => real() + window.__skew; });
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8765}/local.html?v=${V}&m=${M}`, { waitUntil: 'load' });
  await p.waitForTimeout(6000);
  const vis = (re) => p.locator('button:visible:enabled').filter({ hasText: re }).first();
  const setNew = (on) => p.evaluate((v) => { if (v) localStorage.setItem('t1_scr_work', '1'); else localStorage.removeItem('t1_scr_work'); window.dispatchEvent(new Event('t1-screen')); }, on);
  //  선적에 처음 들어가면 «선박 실 정책» 창이 한 번 뜬다 — 기본(일반)으로 닫는다
  const policy = async () => { if (!(await p.getByText('선박 실 정책').count())) return false; const b = p.locator("button:visible:enabled").filter({ hasText: /^\s*(저장|저장하기|취소|닫기|나중에)\s*$/ }).last(); if (await b.count()) await b.click(); else { console.log("정책 창 단추", (await p.locator("button:visible").allInnerTexts()).slice(-8)); await p.keyboard.press("Escape"); } await p.waitForTimeout(500); return true; };
  await policy();
  await p.getByRole('tab', { name: /작업 시작/ }).click(); await p.waitForTimeout(800);
  await vis(/베이뷰 작업/).click(); await p.waitForTimeout(1500);
  await vis(/자동 가이드/).click(); await p.waitForTimeout(900);
  const chip = /^B\d[\s\S]*남은 컨 [1-9]/;
  await vis(chip).click(); await p.waitForTimeout(900);
  await policy();
  await setNew(true); await p.waitForTimeout(1200);

  const SKINS = [];
  for (const [bright, bn] of [[false, '어두운'], [true, '밝은']]) {
    SKINS.push({ name: `${bn}·보통`, a: { skin: bright ? '2' : '1', bright: bright ? '4' : null, text: null } });
    SKINS.push({ name: `${bn}·크게`, a: { skin: bright ? '2' : '1', bright: bright ? '4' : null, text: 'large' } });
    SKINS.push({ name: `${bn}·3안`, a: { skin: '3', bright: bright ? '4' : null, text: 'large' } });
  }
  const SIZES = [[360, 740], [390, 800]];
  const stat = { steps: 0, measured: 0, go: 0, bad: [], scenes: {}, detour: 0 };
  const skinTo = (a) => p.evaluate((x) => { const de = document.documentElement; for (const [k, v] of Object.entries(x)) { if (v == null) de.removeAttribute('data-' + k); else de.setAttribute('data-' + k, v); } }, a);
  const measure = async () => {
    for (const [w, h] of SIZES) {
      await p.setViewportSize({ width: w, height: h });
      const got = await p.evaluate((skins) => {
        const de = document.documentElement; const out = [];
        for (const s of skins) {
          for (const [k, v] of Object.entries(s.a)) { if (v == null) de.removeAttribute('data-' + k); else de.setAttribute('data-' + k, v); }
          const body = document.querySelector('[data-w2-body]'); if (!body) return null;
          const R = (e) => e.getBoundingClientRect(); const W = window.innerWidth; const bad = [];
          const gos = [...body.querySelectorAll('[data-w2-go]')];
          if (!gos.length) bad.push('확인 단추 없음');
          for (const g of gos) { const r = R(g); if (r.top !== 204 || r.height !== 64) bad.push(`확인 위 ${r.top} 높이 ${r.height}`); if (r.left < 0 || r.right > W) bad.push(`확인 폭 밖 ${r.left}~${r.right}`); }
          const card = body.querySelector('.w2-card'); if (!card || R(card).height !== 132) bad.push(`카드 높이 ${card ? R(card).height : '없음'}`);
          const hbs = [...document.querySelectorAll('[data-w2-head] .w2-hb')]; if (hbs.length < 5) bad.push(`머리줄 ${hbs.length}개`);
          for (const e of hbs) { const r = R(e); if (r.left < 0 || r.right > W) bad.push(`머리줄 폭 밖 ${e.textContent} ${r.left}~${r.right}`); }
          for (const e of body.querySelectorAll('.w2-sm, .w2-st-right')) { const r = R(e); if (r.left < 0 || r.right > W) bad.push(`작은 단추 폭 밖 ${e.textContent} ${r.right}`); }
          out.push({ n: s.name, bad });
        }
        return out;
      }, SKINS);
      if (!got) return false;
      for (const g of got) { stat.measured += 1; if (g.bad.length) stat.bad.push(`${w}×${h} ${g.n} 걸음 ${stat.steps} — ${g.bad.slice(0, 3).join(' / ')}`); }
    }
    return true;
  };
  const state = () => p.evaluate(() => {
    const b = document.querySelector('[data-w2-body]');
    return { scene: b && b.getAttribute('data-w2-body'), go: (b && b.querySelector('[data-w2-go]')?.textContent) || '', kind: (b && b.querySelector('[data-w2-go]')?.getAttribute('data-w2-go')) || '',
      key: b ? [...b.querySelectorAll('[data-w2-cn]')].map((e) => e.getAttribute('data-w2-cn')).join('+') + '|' + b.innerText : '', done: Object.keys((window.__sbxSnap && window.__sbxSnap(`voyages/${window.__sbxKey}`).val() || {})[new URLSearchParams(location.search).get('m')]?.completed || {}).length };
  });
  //  지금 화면의 창(해치 · 물음)이 떠 있으면 먼저 닫는다
  const modal = async () => {
    if (await p.locator('[data-hatch-confirm]:visible').count()) {
      const ok = p.locator('[data-hatch-ok]:visible').first();
      if (await ok.isDisabled()) await p.locator('[data-hatch-count="1"]:visible').first().click();
      await ok.click(); return '해치';
    }
    for (const re of [/그대로/, /^(예|네|확인|계속)$/]) { const b = vis(re); if (await b.count()) { const t = await b.innerText(); try { await b.click({ timeout: 1500 }); return '물음 ' + t.replace(/\s+/g, ' '); } catch (e) { console.warn('[5.76 시험] 물음 단추를 못 눌렀다', t); } } }
    return null;
  };
  await shot(`w571_${ko}_00_처음`);
  let last = '', same = 0, firstEnd = null;
  while (stat.steps < MAX) {
    const s = await state();
    if (!(await measure())) { console.log('새 화면이 사라졌다 — 걸음', stat.steps); await shot(`w571_${ko}_사라짐`); break; }
    stat.scenes[s.scene] = (stat.scenes[s.scene] || 0) + 1;
    if (stat.scenes[s.scene] === 1) { //  색 바뀜은 잠깐 번지므로 기다렸다 찍는다. 좁은 폰·큰 글자(3안) 한 장을 더 남긴다
      await skinTo(SKINS[0].a); await p.waitForTimeout(350); await shot(`w571_${ko}_장면_${s.scene}_어두운`); await skinTo(SKINS[3].a); await p.waitForTimeout(350); await shot(`w571_${ko}_장면_${s.scene}_밝은`);
      await p.setViewportSize({ width: 360, height: 740 }); await skinTo(SKINS[2].a); await p.waitForTimeout(350); await shot(`w571_${ko}_장면_${s.scene}_360_3안`); await p.setViewportSize({ width: 390, height: 800 }); }
    if (s.scene === 'shipEnd' || s.scene === 'none') { firstEnd = s; break; }
    same = s.key === last ? same + 1 : 0; last = s.key;
    //  베이 고르는 판은 ⑤ 에서 그린다 — 그때까지는 «지금 화면» 으로 잠깐 돌아가 다음 베이를 고른다
    //  «이 홀드 바로 선적»은 모드를 선적으로 바꾼다(미르 이동을 새 화면에 머물게 하는 것은 ⑨) — 양하를 끝까지 재려고 누르지 않고 다음 베이로 간다
    if (s.kind === 'openBay' || s.kind === 'openNoPos' || s.kind === 'goLoadHoldHere' || same >= 6) {
      if (s.kind === 'goBayNext') { console.log('⚠ «다음 베이» 를 눌러도 그대로', s.go, '|', await p.evaluate(() => (document.querySelector('[data-w2-head]').innerText + ' ‖ ' + document.querySelector('[data-w2-body]').innerText).replace(/\n/g, ' / '))); await shot(`w571_${ko}_다음베이_안감_${stat.detour}`); }
      stat.detour += 1; if (stat.detour > 30) { console.log('돌아가기 30번 넘음 — 멈춤', JSON.stringify(s).slice(0, 300)); break; }
      await setNew(false); await p.waitForTimeout(700);
      const c = vis(chip);
      //  지금 보던 베이에 남은 컨이 있으면(바로 선적을 건너뛴 홀드 베이) 그다음 칩을 고른다
      const skip = s.kind === 'goLoadHoldHere' ? p.locator('button:visible:enabled').filter({ hasText: chip }).nth(1) : null;
      const pick = skip && await skip.count() ? skip : c;
      if (await pick.count()) { console.log('돌아가기', stat.detour, s.scene, '→', (await pick.innerText()).replace(/\s+/g, ' ')); await pick.click(); }
      //  베이를 이미 고른 뒤라 장 칩이 없으면 지금 화면의 [장 ▶] 로 뒷 장에 간다
      else if (await vis(/장 ▶/).count()) { console.log('돌아가기', stat.detour, s.scene, '→ 장 ▶'); await vis(/장 ▶/).click(); }
      else {
        const t = (await p.locator('button:visible:enabled').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ')).join(' | ');
        console.log('지금 화면에 고를 베이가 없다 — 장면', s.scene, s.go, '|', t.slice(0, 500)); await shot(`w571_${ko}_막힘`); await setNew(true); break;
      }
      await p.waitForTimeout(700); await setNew(true); await p.waitForTimeout(900); same = 0; continue;
    }
    if (!(await modal())) {
      const go = p.locator('[data-w2-go]:visible:enabled').first();
      if (await go.count()) { await go.click({ timeout: 4000 }).catch((e) => console.warn('[5.76 시험] 확인 못 누름', e.message.split('\n')[0])); stat.go += 1; }
    }
    await p.evaluate(() => { window.__skew += 3000; });
    await p.waitForTimeout(90);
    stat.steps += 1;
    if (stat.steps % 100 === 0) console.log('걸음', stat.steps, s.scene, s.go, '완료', s.done, '어긋남', stat.bad.length);
  }
  await p.setViewportSize({ width: 390, height: 800 }); await skinTo(SKINS[0].a); await shot(`w571_${ko}_99_끝`);
  const end = await state();
  console.log('결과', ko, V, '| 걸음', stat.steps, '| 확인 누름', stat.go, '| 완료', end.done, '| 잰 벌 수', stat.measured, '| 어긋남', stat.bad.length, '| 돌아가기', stat.detour, '| 끝 장면', end.scene, end.go);
  console.log('장면별', JSON.stringify(stat.scenes)); console.log('어긋남 첫 10', stat.bad.slice(0, 10)); console.log('바깥 요청', outside.length, outside.slice(0, 5));
  if (stat.bad.length) throw new Error('자리 어긋남 ' + stat.bad.length);
  if (outside.length) throw new Error('사본 밖으로 나가려 한 요청이 있다 ' + outside.length);
  if (!firstEnd) throw new Error('끝 장면까지 못 갔다 — 장면 ' + end.scene);
};
