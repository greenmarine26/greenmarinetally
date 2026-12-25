// 5.73 «돌아오기와 찾기» 시험장 시나리오 — 폰 390×800 에서 들어오기 → 작업 → 31분 뒤 → 이름 한 번 → 손 로그아웃 → 공용 PC → 남이 호기 → 찾기 네 꼴 → [가나] → «알릴 것» → 작업 보고 → 마감 점검을 실제로 누른다.
//   고정본 응답 파일(FIX · 기본 /home/claude/w/sbx/fix.cjs)이 실 DB 주소의 요청을 보관 자료로 답한다. 없으면 돌지 않는다(실 DB 를 읽지 않으려고).
//   환경변수 SKIN=2(밝은 화면) · OFF=1(스위치 끔 — 바탕 소스와 견주는 기록 /shots/off_*.json) · LOG=1(단추 글 찍기).
const fs = require('fs');
const lib = require('./lib.cjs');
const FIX = process.env.FIX || '/home/claude/w/sbx/fix.cjs';
const KEY = process.env.V || 'STSE_2699E', PORT = process.env.PORT || 8765;
const OFF = !!process.env.OFF, SKIN = process.env.SKIN || '';
const WHO = '장문영', OTHER = '최관식';

module.exports = async (p, shot) => {
  const seen = await require(FIX)(p);
  p.on('close', () => {});
  setTimeout(() => { if (process.env.LOG) console.log('  답한 요청', [...new Set(seen.answered)].join(' ‖ '), '끊은', seen.aborted.length); }, 12000);
  await p.clock.install({ time: new Date('2026-12-25T10:00:00+09:00') });
  const wait = (ms) => p.waitForTimeout(ms);
  const btn = (re) => p.locator('button:visible:enabled').filter({ hasText: re }).first();
  const tap = async (re, ms = 700) => { const b = btn(re); if (!(await b.count())) { console.log('  (단추 없음)', String(re)); return false; } await b.click(); await wait(ms); return true; };
  const txt = async () => (await p.locator('body').innerText()).replace(/\s+/g, ' ');
  const say = async (label) => { if (process.env.LOG) console.log('  «' + label + '» ' + (await lib.btns(p, 700))); };
  const snap = async (n) => { await p.evaluate(() => { for (const e of document.querySelectorAll('body > div')) if (/^시험장 —/.test(e.textContent || '')) e.style.visibility = 'hidden'; }); await shot((SKIN ? 'light_' : OFF ? 'off_' : '') + n); };
  const ok = (name, c, extra = '') => console.log(c ? '  ✔' : '  ✘', name, c ? '' : extra);

  //  비밀번호 창구(/guard)는 메모리 한 칸으로 답한다 — 바깥으로 안 나간다(앱이 연 손 __GM_GUARD_LOCAL__).
  await p.addInitScript(() => {
    const G = {};
    window.__GM_GUARD_LOCAL__ = async (b) => {
      if (b.op === 'get') return { ok: true, guard: JSON.parse(JSON.stringify(G)) };
      if (b.op === 'verify') return { ok: b.pw === '1234', token: 'T', why: '비밀번호가 다릅니다.' };
      if (b.patch) for (const [k, v] of Object.entries(b.patch)) { const ps = k.split('/'); let c = G; for (const x of ps.slice(0, -1)) c = c[x] = c[x] || {}; if (v === null) delete c[ps[ps.length - 1]]; else c[ps[ps.length - 1]] = v; }
      return { ok: true };
    };
  });
  await p.goto(`http://127.0.0.1:${PORT}/page.html?v=${KEY}`, { waitUntil: 'load' });
  await wait(3500);
  await p.evaluate(([w, off, skin]) => {
    window.__sbxGateOk = w;
    if (!off) localStorage.setItem('t1_scr_find', '1');
    localStorage.setItem('master_skin_v1', skin || '1');
    window.dispatchEvent(new CustomEvent('t1-screen'));
  }, [WHO, OFF, SKIN]);
  await p.evaluate((n) => { const de = document.documentElement; de.dataset.skin = n; if (n === '2') de.dataset.bright = '4'; else delete de.dataset.bright; }, SKIN || '1');
  await wait(1200);

  const pickName = async (name) => {
    const row = btn(new RegExp(name));
    if (await row.count()) { await row.click(); await wait(400); } else { await p.locator('input').first().fill(name); await tap(/^선택$/, 500); }
    await tap(/님으로 시작/, 1200);
    const pw = p.locator('input[type=password]');
    if (await pw.count()) { for (let i = 0; i < await pw.count(); i += 1) await pw.nth(i).fill('1234'); await tap(/^확인$/, 1500); }
  };
  if (OFF) {
    //  스위치 끔 — 같은 차례를 누르고 걸음마다 글·단추·저장소 칸·메모리 DB 쓰기를 적는다. 바탕 소스와 파일을 견준다.
    const trace = [];
    const mask = (v) => String(v).replace(/1798\d{9}/g, 'T').replace(/TallyOne 5\.\d+(-\d+)?/g, 'TallyOne V').replace(/\b5\.7[012](-\d+)?\b/g, 'V').replace(/-[A-Za-z0-9_]{19}\b/g, '-ID');
    let seenLog = 0;
    const note = async (label) => {
      const d = await p.evaluate((from) => {
        const dump = (st) => Object.fromEntries(Object.keys(st).sort().map((k) => [k, st.getItem(k)]));
        const ls = {}; for (let i = 0; i < localStorage.length; i += 1) { const k = localStorage.key(i); ls[k] = localStorage.getItem(k); }
        const ss = {}; for (let i = 0; i < sessionStorage.length; i += 1) { const k = sessionStorage.key(i); ss[k] = sessionStorage.getItem(k); }
        return { url: location.hash, text: [...document.body.children].filter((e) => !/^시험장 —/.test(e.textContent || '')).map((e) => e.innerText || '').join('\n'),
          ls, ss, writes: window.__sbx.log.slice(from).map((x) => `${x.op} ${x.path} ${JSON.stringify(String(x.path).split('/').filter(Boolean).reduce((o, k) => (o ? o[k] : o), window.__sbx.db) ?? null).slice(0, 2000)}`), n: window.__sbx.log.length };
      }, seenLog);
      seenLog = d.n; delete d.n;
      const buttons = await lib.btns(p, 100000);
      const sorted = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
      trace.push({ label, ...JSON.parse(mask(JSON.stringify({ ...d, ls: sorted(d.ls), ss: sorted(d.ss), buttons }))) });
      await snap(label);
    };
    await note('01_login_first');
    await pickName(WHO); await wait(3000); await note('02_after_name');
    await tap(/STSE/, 900); await tap(/주간조/, 900); await tap(/1호기/, 700); await note('03_pick');
    await tap(/작업 시작/, 3000); await tap(/^시작하기$/, 900); await note('04_voyage');
    await tap(/작업 시작/, 1500); await note('05_work');
    await tap(/베이뷰/, 1500); await tap(/자동 가이드/, 2000); await tap(/B7·8·9|7 · \(8\)9|BAY 07|\(08\)09/, 2000); await note('06_bay');
    await tap(/^양하확인$/, 2500); await note('07_confirm');
    await p.clock.fastForward('31:00'); await wait(2500); await note('08_auto_logout');
    await pickName(WHO); await wait(3500); await tap(/^시작하기$/, 900); await note('09_again');
    await p.locator('header button:visible').last().click(); await wait(700); await note('10_menu');
    await tap(/로그아웃/, 700); await tap(/^로그아웃$/, 2000); await note('11_bye');
    await tap(/^로그아웃 완료$/, 2000); await note('12_logged_out');
    fs.writeFileSync((process.env.SHOTS || '.') + '/off_trace.json', JSON.stringify(trace, null, 1));
    console.log('  걸음', trace.length, '쓰기', trace.reduce((a, x) => a + x.writes.length, 0));
    return;
  }
  await snap('01_login_first'); await say('로그인');
  await pickName(WHO); await say('이름 뒤'); await snap('02_after_name');
  await wait(3000);
  await tap(/STSE/, 900); await tap(/주간조/, 900); await tap(/1호기/, 700);
  await tap(/작업 시작/, 3000); await tap(/^시작하기$/, 900);
  await snap('03_find_home'); await say('찾기 장');
  if (process.env.UPTO === 'home') return;
  await p.locator('[data-find-start]').click(); await wait(1500); await say('작업 시작 뒤'); await snap('04_work');
  await tap(/베이뷰/, 1500); await say('베이뷰'); await snap('05_bayview');
  await tap(/자동 가이드/, 2000); await say('자동 가이드'); await snap('06_guide');
  await tap(/B7·8·9|7 · \(8\)9|BAY 07|\(08\)09/, 2000); await snap('07_bay');
  const card = () => p.evaluate(() => { const e = [...document.querySelectorAll('[data-gw-card]')].find((x) => x.offsetParent); return e ? e.getAttribute('data-gw-cn') : ''; });
  const before = await card(); console.log('  작업 카드', before);
  await tap(/^양하확인$/, 2500);
  const next = await card(); console.log('  다음 카드', next);
  await snap('08_after_confirm'); await say('확인 뒤');
  const store = () => p.evaluate(() => ({ bv: localStorage.getItem('gm_bayview_last:STSE_2699E:discharge'), lp: localStorage.getItem('t1_lastPlace') }));
  console.log('  저장', JSON.stringify(await store()));
  //  31분 무조작
  await p.clock.fastForward('31:00'); await wait(2500);
  await snap('09_login_resume'); await say('31분 뒤');
  ok('31분 뒤 로그인 화면에 초록 단추 하나', (await p.locator('[data-login-resume-go]').count()) === 1, (await txt()).slice(0, 300));
  console.log('  단추 글', (await p.locator('[data-login-resume-go]').innerText().catch(() => '')).replace(/\n/g, ' / '));
  console.log('  저장', JSON.stringify(await store()));
  await p.locator('[data-login-resume-go]').click(); await wait(3500);
  await snap('10_resumed'); await say('이어서');
  const after = await card(); ok('한 번 눌러 같은 자리 · 같은 컨', !!next && after === next, `${next} / ${after}`);
  console.log('  주소', p.url().split('#')[1]);
  console.log('  띠', JSON.stringify(await p.evaluate(() => { const e = document.querySelector('[data-resume-band]'); if (!e) return null; const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.x + 40, r.y + r.height / 2); return { y: r.y, h: r.height, z: getComputedStyle(e).zIndex, top: e.contains(t), over: t && t.className && String(t.className).slice(0, 80), text: e.innerText }; })));
  ok('인사 창 없음', !/시작하기/.test(await lib.btns(p, 3000)));
  await wait(8500); await snap('11_band_gone');
  //  ── 찾기 ──
  const closeToFind = async () => {
    for (let i = 0; i < 5; i += 1) {
      const x = p.locator('button:visible').filter({ has: p.locator('svg.lucide-x') }).filter({ hasNotText: /./ }).last();
      if (await x.count() && await p.locator('text=/새 작업 시작|마감 점검 항목|닫기/').count()) { await x.click().catch(() => {}); await wait(700); }
      const t = p.locator('[data-find-tab="find"]');
      if (await t.count()) { const hit = await t.evaluate((e) => { const r = e.getBoundingClientRect(); const x = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !x || e.contains(x) || /^시험장 —/.test(x.textContent || ''); }); if (hit) break; }
      if (!/#\/voyage\//.test(p.url())) break;
      await p.goBack().catch(() => {}); await wait(900);
    }
    await p.locator('[data-find-tab="find"]').click({ force: true }); await wait(900);
  };
  await closeToFind(); await snap('12_find_after');
  ok('뒤로가기로 찾기 장에 닿는다', (await p.locator('[data-find-home]').count()) === 1, p.url().split('#')[1]);
  console.log('  시작 단추', await p.locator('[data-find-start]').innerText().catch(() => '(없음)'));
  const closeWin = async () => { const x = p.locator('button:visible').filter({ has: p.locator('svg.lucide-x') }).last(); if (await x.count()) { await x.click().catch(() => {}); await wait(800); } };
  const input = p.locator('[data-find-input]');
  const find = async (q) => { await input.fill(q); await wait(1200); };
  const shape = () => p.locator('[data-find-result]').getAttribute('data-find-result');
  const rect = () => p.evaluate(() => { const c = document.querySelector('[data-find-result]'); const a = document.querySelector('[data-find-actions]'); const f = (e) => e && Math.round(e.getBoundingClientRect().y); return { result: f(c), actions: f(a), bottom: a && Math.round(a.getBoundingClientRect().bottom) }; });
  await find('2841'); await snap('13_one');
  ok('한 대 — 결과 카드와 [양하 확인][그림에서 보기]', (await shape()) === 'one' && (await p.locator('[data-find-confirm="do"]').count()) === 1 && (await p.locator('[data-find-show]').count()) === 1, await shape());
  const r = await rect(); ok('결과 카드 머리가 y 276 안', r.result !== undefined && r.result <= 276, JSON.stringify(r)); console.log('  자리', JSON.stringify(r));
  await p.locator('[data-find-confirm="do"]').click(); await wait(1800); await say('찾기 확인 뒤'); await snap('14_one_done');
  ok('확인하면 «양하 확인 취소» 로 바뀐다', (await p.locator('[data-find-confirm="cancel"]').count()) === 1, await shape());
  await find(''); await find('2841'); await snap('15_done');
  ok('이미 완료', (await shape()) === 'done' && (await p.locator('[data-find-confirm="cancel"]').count()) === 1, await shape());
  await find('4660'); await snap('16_many');
  ok('여러 대', (await shape()) === 'many' && (await p.locator('[data-find-many]').count()) === 2, await shape());
  await find('9999'); await snap('17_none');
  ok('없는 번호 «이 배에 없습니다»', (await shape()) === 'none' && /이 배에 없습니다/.test(await txt()), await shape());
  await find('2841'); await p.locator('[data-find-show]').click(); await wait(2000); await snap('18_show_in_bay'); await say('그림에서 보기');
  const shown = await p.evaluate(() => [...document.querySelectorAll('[id^=bay-page-]')].filter((e) => { const r = e.getBoundingClientRect(); return r.top < 420 && r.bottom > 200; }).map((e) => (e.innerText.match(/BAY[^\n]*/) || [''])[0]));
  ok('[그림에서 보기] — 그 컨의 베이(09) 장이 보인다', shown.some((t) => /(\(08\)|\b)09\b/.test(t)), JSON.stringify(shown)); console.log('  보이는 장', JSON.stringify(shown));
  await closeToFind();
  //  [가나]
  await find('');
  await p.locator('[data-find-kb]').click(); await wait(600);
  ok('[가나] 글자 자판 · 길이 제한 없음', (await input.getAttribute('data-find-input')) === 'text' && (await input.getAttribute('maxlength')) === null);
  await input.fill('3호기 김성일'); await input.press('Enter'); await wait(1500); await snap('19_kana_answer'); await say('가나 답');
  console.log('  가나 뒤 글', (await p.locator('[data-find-result]').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300));
  await p.locator('[data-find-kb]').click(); await wait(400);
  //  «알릴 것» · 작업 보고 · 마감 점검
  const nb = p.locator('[data-find-notice]');
  console.log('  알릴 것 줄', await nb.innerText().catch(() => '(없음)'), await nb.getAttribute('data-find-notice').catch(() => ''));
  await nb.click(); await wait(1200); await snap('20_notice'); ok('«알릴 것» 판', (await p.locator('[data-find-sheet="notice"]').count()) === 1);
  console.log('  판 글', (await p.locator('[data-find-sheet="notice"]').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 600));
  await p.goBack(); await wait(900);
  ok('뒤로가기는 판만 닫는다', (await p.locator('[data-find-sheet="notice"]').count()) === 0 && (await p.locator('[data-find-home]').count()) === 1);
  await p.locator('[data-find-report]').click(); await wait(1500); await snap('21_report'); await say('작업 보고'); await closeWin();
  await closeToFind();
  await p.locator('[data-find-closing]').click(); await wait(1500); await snap('22_closing'); await say('마감 점검'); await closeWin();
  await closeToFind();
  //  더보기 · 엑스레이 · 선적
  await p.locator('[data-find-tab="more"]').click(); await wait(1000); await snap('23_more');
  ok('더보기 판', (await p.locator('[data-find-more-menu]').count()) === 1);
  await p.locator('[data-find-tab="xray"]').click(); await wait(1000); await snap('24_xray');
  await closeToFind();
  await p.locator('.seg-btn').filter({ hasText: /선적/ }).first().click(); await wait(1500); await snap('25_loading');
  if (/실 정책/.test(await txt())) { await tap(/일반 \(실 작업 없음\)/, 900); await closeWin(); await snap('25_loading_b'); }
  console.log('  선적 장', (await txt()).slice(0, 260));
  await p.locator('.seg-btn').filter({ hasText: /양하/ }).first().click(); await wait(900);

  //  ── 손 로그아웃 ──
  const logout = async () => {
    await p.locator('header button:visible').last().click(); await wait(700);
    await tap(/로그아웃/, 700); await tap(/^로그아웃$/, 2000); await tap(/^로그아웃 완료$/, 2000);
  };
  await logout(); await snap('26_hand_logout'); await say('손 로그아웃');
  ok('손 로그아웃 뒤 지금 로그인 화면(초록 단추 없음·칸 지움)', (await p.locator('[data-login-resume-go]').count()) === 0 && (await p.evaluate(() => localStorage.getItem('t1_lastPlace'))) === null, JSON.stringify(await store()));

  //  ── 남이 호기를 쥠 ──
  const relogin = async () => {
    await pickName(WHO); await wait(2000);
    if (await btn(/STSE/).count() && !/#\/voyage\//.test(p.url())) { await tap(/STSE/, 900); await tap(/주간조/, 900); await tap(/1호기/, 700); await tap(/작업 시작/, 3000); }
    await tap(/^시작하기$/, 900);
  };
  await relogin(); await snap('27_again'); await say('다시 들어옴');
  console.log('  저장', JSON.stringify(await store()));
  await p.evaluate(([o, k]) => { const t = Date.now(); const S = window.__sbx; S.db.inspectors = S.db.inspectors || {}; S.db.inspectors[o] = { name: o, loggedIn: true, loginAt: t, lastActive: t + 31 * 60000, lastVoyage: k, assignVoyage: k, assignEquip: '1호기', assignAt: t, workMode: 'work', workShift: 'day', shift: 'day' }; }, [OTHER, KEY]);
  await p.clock.fastForward('31:00'); await wait(2500); await snap('28_held_login'); await say('남이 호기');
  const g = p.locator('[data-login-resume-go]');
  console.log('  단추 글', (await g.innerText().catch(() => '(없음)')).replace(/\n/g, ' / '), '|', (await p.locator('[data-login-resume-note]').innerText().catch(() => '')).replace(/\n/g, ' / '));
  if (await g.count()) { await g.click(); await wait(3500); await snap('29_held_in'); await say('남이 호기 들어옴');
    const h = await p.locator('[data-find-held]').innerText().catch(() => '');
    ok('«1호기를 최관식이 쥐었습니다»', /1호기를 .*쥐었습니다/.test(h), h); console.log('  줄', h, p.url().split('#')[1]); }

  //  ── 공용 PC ──
  await p.evaluate((o) => { delete window.__sbx.db.inspectors[o]; }, OTHER);
  await logout().catch((e) => console.log('  (로그아웃 실패)', e.message.slice(0, 200))); await snap('29b_after_logout'); await say('로그아웃 시도 뒤');
  await p.evaluate(() => { localStorage.setItem('gmSharedPc', JSON.stringify({ on: 1, name: '회사', uid: 'x' })); });
  await relogin(); await snap('30_shared_in');
  console.log('  공용 PC 저장', JSON.stringify(await store()));
  await p.clock.fastForward('31:00'); await wait(2500); await snap('31_shared_login'); await say('공용 PC 31분');
  ok('공용 PC 는 초록 단추 없음·마지막 자리 칸 없음', (await p.locator('[data-login-resume-go]').count()) === 0 && (await p.evaluate(() => localStorage.getItem('t1_lastPlace'))) === null);
};
