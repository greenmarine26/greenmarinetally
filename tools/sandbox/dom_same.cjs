// 옛 화면 DOM 대조 — 바탕 묶음과 새 묶음에서 옛 화면을 같은 차례로 눌러 화면 글(DOM)과 메모리 DB 쓰기가 같은지 본다. 실 DB 로 나가지 않는다.
//   쓰는 법: REF=<사본 폴더> NODE_PATH=/opt/npm-tools/node_modules node tools/sandbox/dom_same.cjs <바탕 묶음> <새 묶음> [--part work|voyage] [--only <이름 일부>] [--fresh] [--dump <폴더>] [--new] [--pieces]
//   --new = 같은 장면을 «검수원 작업»·«돌아오기와 찾기» 새 화면을 켠 채로 걷고 조회창 장면을 더한다(바탕의 새 화면과 견준다). --pieces = 지금 화면으로 조회창 장면만 더한다.
//     둘 다 주지 않으면 종전 그대로다.
//   바탕의 결과는 한 번 떠서 /tmp/dom_same_base 에 두고 다시 쓴다(바탕 묶음이나 이 파일이 바뀌면 새로 뜬다). --fresh 는 무조건 새로.
//   화면 고르기(t1_*)는 모두 끈 채다. 묶음은 panel/mkbox.sh(= tools/sandbox/bundle.mjs)로 만든 page.html 판.
'use strict';
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); if (i < 0) return ''; const v = args[i + 1]; args.splice(i, 2); return v || ''; };
const flag = (name) => { const i = args.indexOf(name); if (i < 0) return false; args.splice(i, 1); return true; };
const PART = opt('--part'), ONLY = opt('--only'), DUMP = opt('--dump'), FRESH = flag('--fresh');
const NEW = flag('--new'), PIECES = flag('--pieces') || NEW;
if (args.length < 2) { console.error('쓰는 법: dom_same.cjs <바탕 묶음> <새 묶음> [--part work|voyage] [--only 이름] [--fresh] [--dump 폴더]'); process.exit(2); }
const BASE_DIR = path.resolve(args[0]), NEW_DIR = path.resolve(args[1]);
const REF = process.env.REF; if (!REF) throw new Error('REF(항차 사본 폴더)가 없다');
const NOW = Date.parse(process.env.NOW || '2026-12-24T17:30:00+09:00');
const SIZES = (process.env.SIZES || '390x844,1366x768').split(',').map((s) => s.split('x').map(Number));
const tops = JSON.parse(fs.readFileSync(REF + '/tops.json', 'utf8'));

// ── 화면 글을 다듬는다 — 시각·난수처럼 돌 때마다 달라지는 것만 ─────────
const clean = (s) => String(s)
  .replace(/127\.0\.0\.1:\d+/g, 'HOST').replace(/blob:[^"')\s]+/g, 'blob:X')
  .replace(/-Sbx[0-9a-z]+/g, '-Sbx').replace(/:r[0-9a-z]+:/g, ':r:')
  .replace(/\d{4}-\d\d-\d\dT[\d:.]+(Z|\+\d\d:\d\d)?/g, 'ISO').replace(/\b1[6-9]\d{11}\b/g, 'EPOCH')
  .replace(/(?<![\d-])([01]?\d|2[0-3]):[0-5]\d(:[0-5]\d)?(?!\d)/g, 'HH:MM')
  .replace(/\d+\s*(초|분|시간) (전|째|지남)/g, 'N$1 $2')
  .replace(/메모리 기록 \d+건/g, '메모리 기록 N건');
const norm = (x) => { if (typeof x === 'number') return x > 1e12 ? 'EPOCH' : x; if (typeof x === 'string') return clean(x); if (Array.isArray(x)) return x.map(norm); if (x && typeof x === 'object') return Object.fromEntries(Object.keys(x).sort().map((k) => [norm(k), norm(x[k])])); return x; };
//  들여다본 흔적(접속·활동 기록)은 누른 것과 상관없이 때가 달라진다 — 뺀다
const NOISE = /^(access_log|activity_log|presence|inspectors|push_tokens|usage|dbUsage|db_usage|diag|somi_requests)(\/|$)/;

// ── 장면 ─────────────────────────────────────────────────
//  h.tab(글) 아래 탭 · h.btn(글) 보이는 단추 · h.css(선택자) · h.close() 뜬 창 닫기 · h.snap(이름) 화면 적기 · h.type(선택자, 글)
const confirmRe = /^(양하|선적)확인$/, bayRe = /^B\d[\s\S]*남은 컨 [1-9]/, tierRe = /(데크|홀드) \d+개/;
async function guideWalk(h) {
  await h.tab(/작업 시작/); await h.snap('작업시작');
  await h.btn(/자동 가이드/); await h.snap('자동');
  await h.btn(bayRe); await h.snap('베이');
  await h.btn(tierRe); await h.snap('카드');
  await h.css('[data-gw-ex]'); await h.snap('다른컨'); await h.css('[data-gw-ex]');
  await h.btn(confirmRe); await h.snap('확인1');
  await h.btn(confirmRe); await h.snap('확인2');
  await h.btn(/⏸ 보류/); await h.snap('보류판');
  await h.btn(/콘 잠김/); await h.snap('보류뒤');
  await h.btn(/바꾸기 ⚙|양하 순서|선적 순서/); await h.snap('순서판'); await h.btn(/바꾸기 ⚙|양하 순서|선적 순서/);
  await h.btn(/수동 모드로 전환/); await h.snap('수동전환');
}
async function manualWalk(h) {
  await h.tab(/작업 시작/); await h.btn(/✋ 수동/); await h.snap('수동');
  await h.btn(/✓ 완료/); await h.snap('완료조회'); await h.btn(/작업으로 돌아가기|✓ 완료/);
  await h.btn(/➕ 초과 컨 추가/); await h.snap('초과창'); await h.close();
  await h.btn(bayRe); await h.snap('수동베이'); await h.btn(tierRe); await h.snap('수동단');
  const cn = await h.someCn(); await h.type('input[placeholder*="4777"]', cn.slice(-4)); await h.snap('수동조회');
  await h.btn(confirmRe); await h.snap('수동확인');
  await h.btn(/^트윈$/); await h.snap('트윈');
}
async function bayViewWalk(h) {
  await h.tab(/작업 시작/); await h.btn(/베이뷰 작업/); await h.snap('덮개');
  await h.btn(/자동 가이드/); await h.btn(bayRe); await h.btn(tierRe); await h.snap('덮개카드');
  await h.btn(confirmRe); await h.snap('덮개확인');
  await h.btn(/🎯 베이모드/); await h.snap('베이모드');
  await h.btn(confirmRe); await h.snap('베이모드확인');
  await h.btn(/▾/); await h.snap('장목록'); await h.btn(/▾/);
  await h.btn(/장 ▶/); await h.snap('다음장');
  await h.btn(/🎯 해제/); await h.snap('해제');
  await h.btn(/^◀$/); await h.snap('고르기');
  await h.btn(/✋ 수동 · 싱글/); await h.snap('덮개수동');
  await h.btn(bayRe); await h.btn(tierRe); await h.snap('덮개수동단');
  const cn = await h.someCn(); await h.type('input[placeholder*="4777"]', cn.slice(-4)); await h.snap('덮개수동조회');
  await h.btn(confirmRe); await h.snap('덮개수동확인');
  await h.btn(/^◀$/); await h.snap('수동에서뒤로'); await h.btn(/✋ 수동 · 트윈/); await h.snap('덮개트윈');
  await h.btn(/^◀$/); await h.btn(/✕ 기존 방식으로/); await h.snap('나감');
}
const rowSel = 'div.cursor-pointer:has(.cn-row)';
async function listSaveWalk(h) {   // 항차 화면에서 누르는 저장 — 목록의 ✓(완료·취소)와 상세
  await h.btn(/^전체 \d+$/); await h.snap('목록'); await h.css(`${rowSel} button`); await h.snap('목록확인'); await h.css(`${rowSel} button`); await h.snap('목록확인취소');
  await h.css(rowSel); await h.snap('상세'); await h.close(); await h.tab(/베이/); await h.snap('베이탭');
}
async function tabWalk(h) {
  await h.snap('첫화면');
  await h.btn(/^전체 \d+$/); await h.snap('목록전체'); await h.css(rowSel); await h.snap('상세'); await h.close();
  await h.btn(/^미완 \d+$/); await h.snap('목록미완'); await h.btn(/^완료 \d+$/); await h.snap('목록완료'); await h.btn(/X-RAY \d+$/); await h.snap('목록XRAY');
  await h.tab(/작업 시작/); await h.snap('작업탭'); await h.btn(/✓ 완료/); await h.snap('완료조회'); await h.btn(/작업으로 돌아가기|✓ 완료/);
  await h.tab(/베이/); await h.snap('베이탭');
  await h.tab(/출력/); await h.snap('출력창'); await h.close();
  await h.tab(/업로드/); await h.snap('업로드');
  //  더보기 탭은 고른 화면 이름으로 글이 바뀌므로 차례(여섯째)로 누른다
  for (const [re, name] of [[/📊 통계/, '통계'], [/📋 결과/, '결과'], [/🔍 X-RAY$/, 'XRAY']]) { await h.css('[role="tab"]:nth-child(6)'); await h.snap(`더보기_${name}`); await h.btn(re); await h.snap(name); }
  await h.btn(/📤 작업 보고/); await h.snap('작업보고창'); await h.close();
  await h.btn(/🏁 마감 점검/); await h.snap('마감점검창'); await h.close();
  await h.btn(/이 배는\?/); await h.snap('배소개');
}
const scenes = [];
for (const [w, hh] of SIZES) {
  for (const mode of ['discharge', 'loading']) {
    scenes.push({ part: 'work', name: `가이드_${mode}_${w}`, key: 'STSE_2699E', mode, size: [w, hh], worker: true, run: guideWalk });
    scenes.push({ part: 'work', name: `수동_${mode}_${w}`, key: 'STSE_2699E', mode, size: [w, hh], worker: true, run: manualWalk });
    scenes.push({ part: 'work', name: `덮개_${mode}_${w}`, key: 'STSE_2699E', mode, size: [w, hh], worker: true, run: bayViewWalk });
  }
  scenes.push({ part: 'work', name: `LOLO_discharge_${w}`, key: 'RZOR_R142E', mode: 'discharge', size: [w, hh], worker: true, run: async (h) => { await h.tab(/작업 시작/); await h.snap('LOLO작업'); await h.btn(/✓ 완료/); await h.snap('LOLO완료'); } });
  //  항차 탭 — 보관된 그대로(raw) 열어 주의 상자·완료 목록이 있는 배로 잰다
  for (const [key, mode] of [['STSE_2699E', 'discharge'], ['STSE_2699E', 'loading'], ['DXQD_2649E', 'discharge'], ['MCAP_649N', 'discharge'], ['RZOR_R142E', 'loading']]) {
    scenes.push({ part: 'voyage', name: `탭_${key}_${mode}_${w}`, key, mode, size: [w, hh], raw: true, run: tabWalk });
  }
  scenes.push({ part: 'voyage', name: `탭_새항차_${w}`, key: 'STSE_2699E', mode: 'discharge', size: [w, hh], run: tabWalk });
  scenes.push({ part: 'voyage', name: `목록저장_${w}`, key: 'STSE_2699E', mode: 'discharge', size: [w, hh], worker: true, run: listSaveWalk });
}

//  ── 조회창 장면(--new · --pieces) — 싱글·트윈·위치 지정 트윈 조회창을 수동에서 깊게 눌러 본다. 새 화면은 장 판의 [수동으로]로 들어간다.
async function enterManual(h) {
  await h.tab(/작업 시작/);
  if (NEW) { await h.css('[data-w2-head] .w2-title'); await h.btn(/^수동으로$/); await h.snap('새수동'); } else await h.btn(/✋ 수동/);
  await h.btn(bayRe); await h.btn(tierRe); await h.snap('수동단');
}
async function singleWalk(h) {
  await enterManual(h);
  const box = 'input[placeholder*="4777"]';
  const cn = await h.someCn();
  await h.type(box, cn.slice(-4)); await h.snap('끝4'); await h.type(box, cn); await h.snap('전체번호');
  await h.btn(confirmRe); await h.snap('확인'); await h.type(box, '0000'); await h.snap('없는번호');
  await h.type(box, '리퍼 몇 대 남았어'); await h.key('Enter'); await h.snap('문장');
  await h.type(box, '남은 컨 목록'); await h.css('[title="질문 전송"]'); await h.snap('문장2');
  await h.emit('gm-handover-open'); await h.snap('인계');
}
async function twinWalk(h) {
  await enterManual(h);
  await h.btn(/^트윈$/); await h.snap('트윈');
  const box = 'input[placeholder^="끝 4자리"]';
  const [a, b] = await h.pair();
  await h.typeAt(box, 0, a.slice(-4)); await h.snap('앞');
  if (NEW) {   // 새 화면의 수동은 덮개 안이라 한 화면 틀이 아니다 — 앞을 넣고 짝이 안 따라오면 «뒤» 칸에서 고른다
    const mate = async () => { await h.type('input[placeholder="끝 4자리"]', b.slice(-4)); await h.btn(new RegExp(b.slice(-4))); };
    await mate(); await h.snap('짝고름');
    await h.btn(/앞뒤 맞교환/); await h.snap('맞교환물음'); await h.btn(/^맞바꾸기$/); await h.snap('맞교환');
    await h.btn(/뒤 컨 짝꿍 변경/); await h.snap('짝변경'); await mate();
    await h.btn(/트윈 한 번에 (양하|선적)확인 \(두 대\)/); await h.snap('트윈확인'); await h.snap('트윈확인뒤');
    return;
  }
  await h.typeAt(box, 1, b.slice(-4)); await h.snap('뒤');
  await h.css('[data-twin-go="next"]'); await h.snap('카드두장');
  await h.css('[data-twin-ex="hold"]'); await h.snap('보류판'); await h.css('[data-twin-ex="hold"]');
  await h.css('[data-twin-ex="single"]'); await h.snap('한대씩'); await h.css('[data-twin-ex="single"]');
  await h.css('[data-twin-ex="pos"]'); await h.snap('위치판'); await h.css('[data-twin-ex="pos"]');
  await h.css('[data-twin-ex="hold"]'); await h.btn(/콘 잠김/); await h.snap('보류뒤');
  const [c, d] = await h.pair(1);
  await h.typeAt(box, 0, c.slice(-4)); await h.typeAt(box, 1, d.slice(-4)); await h.css('[data-twin-go="next"]'); await h.css('[data-twin-go="both"]'); await h.snap('트윈확인'); await h.snap('트윈확인뒤');
}
async function manualTwinWalk(h) {
  await enterManual(h);
  await h.btn(/^트윈$/); if (NEW) await h.css('summary'); await h.btn(/위치 지정 방식으로/); await h.snap('위치지정');
  const box = 'input[placeholder="끝 4자리 또는 컨번호"]';
  const [a, b] = await h.pair(2);
  await h.typeAt(box, 0, a.slice(-4)); await h.snap('앞'); await h.typeAt(box, 0, b.slice(-4)); await h.snap('뒤');
  await h.btn(/지정 자리 그대로/); await h.snap('그대로확인');
  const [c, d] = await h.pair(3);
  await h.typeAt(box, 0, c.slice(-4)); await h.typeAt(box, 0, d.slice(-4)); await h.snap('둘째');
  await h.css('summary'); await h.btn(/계획에 없는 칸에 실렸습니다|수동 배정 확인|실제로 맞바뀌어/); await h.snap('자리고르기');
  await h.btn(/트윈 선적확인/); await h.snap('자리선적'); await h.btn(/^계속$/); await h.btn(/^계속$/); await h.snap('자리선적뒤'); await h.btn(/조회 방식으로 돌아가기/); await h.snap('돌아감');
}
async function loloWalk(h) {
  await h.tab(/작업 시작/); await h.snap('LOLO');
  const cn = await h.someCn(); await h.type('input[placeholder*="4777"]', cn.slice(-4)); await h.snap('LOLO조회'); await h.btn(confirmRe); await h.snap('LOLO확인');
}
if (PIECES) for (const [w, hh] of SIZES) {
  for (const mode of ['discharge', 'loading']) {
    scenes.push({ part: 'work', name: `조회_싱글_${mode}_${w}`, key: 'STSE_2699E', mode, size: [w, hh], worker: true, run: singleWalk });
    scenes.push({ part: 'work', name: `조회_트윈_${mode}_${w}`, key: 'STSE_2699E', mode, size: [w, hh], worker: true, run: twinWalk });
  }
  scenes.push({ part: 'work', name: `조회_위치지정_loading_${w}`, key: 'STSE_2699E', mode: 'loading', size: [w, hh], worker: true, run: manualTwinWalk });
  scenes.push({ part: 'work', name: `조회_LOLO_discharge_${w}`, key: 'RZOR_R142E', mode: 'discharge', size: [w, hh], worker: true, run: loloWalk });
}

// ── 돌리기 ───────────────────────────────────────────────
function serve(dir) {
  const srv = http.createServer((q, s) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'page.html'); fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html; charset=utf-8' }); s.end(b); }); });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r(srv)));
}
async function runScene(br, port, sc) {
  const [width, height] = sc.size; const out = { snaps: [], writes: [], misses: [], errs: [], outside: 0 };
  const ctx = await br.newContext({ viewport: { width, height }, timezoneId: 'Asia/Seoul', locale: 'ko-KR', reducedMotion: 'reduce' });
  try {
    await ctx.route((u) => u.hostname !== '127.0.0.1', async (route) => {
      const r = route.request(), u = new URL(r.url());
      if (!/firebasedatabase\.app$/.test(u.hostname) || r.method() !== 'GET') { if (r.method() !== 'GET') out.outside++; return route.abort(); }
      const p = decodeURIComponent(u.pathname).replace(/^\//, '').replace(/\.json$/, '');
      const m = p.match(/^(?:archive|voyages)\/([\w-]+)$/);
      const f = m ? `${REF}/voy/${m[1]}.json` : /^\w+$/.test(p) ? `${REF}/${p}.json` : null;
      const body = f && fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : JSON.stringify(tops[p] === undefined ? null : tops[p]);
      return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body });
    });
    if (NEW) await ctx.addInitScript(() => { localStorage.setItem('t1_scr_work', '1'); localStorage.setItem('t1_scr_find', '1'); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => out.errs.push(String(e).slice(0, 300)));
    let said = [];
    p.on('dialog', (d) => { said.push('창 ' + d.message()); d.accept().catch(() => {}); });
    await p.clock.setSystemTime(NOW);
    await p.addInitScript(() => {
      localStorage.setItem('gm_equip_no', '1호기');
      let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      window.__toasts = [];   // 알림(토스트)은 잠깐 떴다 사라지므로 뜨는 때 적어 둔다
      new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.hasAttribute('data-toast')) window.__toasts.push(n.textContent); }).observe(document, { childList: true, subtree: true });
    });
    const wait = (n) => p.waitForTimeout(n);
    const read = () => p.evaluate(() => {
      const body = document.body.cloneNode(true);
      body.querySelectorAll('script, style, #sbx-band, [data-toast-root]').forEach((e) => e.remove());
      const vals = [...document.querySelectorAll('input, textarea, select')].map((e) => `${e.placeholder || e.name || e.type}=${e.type === 'checkbox' || e.type === 'radio' ? e.checked : e.value}`);
      return body.innerHTML + '\n<<값>> ' + vals.join(' | ') + '\n<<주소>> ' + location.hash;
    });
    const settle = async () => { let last = '', same = 0; for (let i = 0; i < 30; i++) { const s = clean(await read()); if (s === last) { if (++same >= 2) return s; } else same = 0; last = s; await wait(220); } return last; };
    const vis = (re) => p.locator('button:visible:enabled').filter({ hasText: re });
    const press = async (loc, label) => {
      if (!(await loc.count())) { out.misses.push(label); return false; }
      await loc.first().evaluate((e) => e.click()); await wait(350); await settle(); return true;
    };
    const h = {
      p,
      btn: (re) => press(vis(re), String(re)),
      css: (sel) => press(p.locator(sel).filter({ visible: true }), sel),
      //  새 «돌아오기와 찾기» 화면(--new)의 [작업 시작]은 탭이 아니라 위의 시작 단추다
      tab: async (re) => { const t = p.getByRole('tab', { name: re }).filter({ visible: true }); const start = p.locator('[data-find-start]').filter({ visible: true });
        return press(NEW && re.source === '작업 시작' && !(await t.count()) && (await start.count()) ? start : t, 'tab ' + re); },
      close: async () => {   // 뜬 창 닫기 — [닫기] 표지 → 창의 ✕ 그림 단추 → 닫기 글 → 창의 바깥 어두운 자리. 창이 실제로 줄 때까지 다음 길을 쓴다
        const over = p.locator('div.fixed.inset-0:visible'); const n = await over.count();
        if (!n) return false;   // 뜬 창이 없다(넓은 화면은 상세가 옆 칸에 열린다)
        for (const l of [p.locator('[aria-label="닫기"]:visible'), p.locator('div.fixed.inset-0 button:has(svg.lucide-x):visible'), vis(/^\s*(✕|닫기|취소)\s*$/), over]) {
          if (!(await l.count())) continue;
          await press(l.last(), '닫기'); if ((await over.count()) < n) return true;
        }
        out.misses.push('닫기'); return false; },
      type: async (sel, text) => { const l = p.locator(sel).filter({ visible: true }).first(); if (!(await l.count())) { out.misses.push(sel); return false; } await l.fill(text); await wait(500); await settle(); return true; },
      someCn: async () => p.evaluate(([k, m]) => { const v = window.__sbx.db.voyages[k]; const s = v[m] || {}; const done = s.completed || {}; return Object.keys(s.ediContainers || {}).sort().find((c) => !done[c] && s.records && s.records[c]) || Object.keys(s.ediContainers || {}).sort()[0] || 'XXXX0000000'; }, [sc.key, sc.mode]),
      typeAt: async (sel, i, text) => { const l = p.locator(sel).filter({ visible: true }).nth(i); if (!(await l.count())) { out.misses.push(`${sel}[${i}]`); return false; } await l.fill(text); await wait(500); await settle(); return true; },
      key: async (k) => { await p.keyboard.press(k); await wait(600); await settle(); },
      emit: async (name) => { await p.evaluate((n) => window.dispatchEvent(new CustomEvent(n)), name); await wait(900); await settle(); },
      pair: async (skip = 0) => p.evaluate(([k, m, n]) => {   // 트윈 한 쌍(홀수 베이 b·b+2 의 같은 열·단, 아직 안 한 것) — n 째
        const s = window.__sbx.db.voyages[k][m] || {}; const done = s.completed || {}; const hold = s.holds || {};
        const at = {}; for (const [cn, c] of Object.entries(s.ediContainers || {})) if (!done[cn] && !hold[cn] && s.records && s.records[cn] && +c.bay % 2 === 1) at[`${+c.bay}/${c.row}/${c.tier}`] = cn;
        const out = []; const used = new Set();
        for (const key of Object.keys(at).sort()) { const [b, r, t] = key.split('/'); const o = `${+b + 2}/${r}/${t}`; if (at[o] && !used.has(at[key]) && !used.has(at[o])) { out.push([at[key], at[o]]); used.add(at[key]); used.add(at[o]); } }
        return out[n] || ['XXXX0000000', 'XXXX0000001']; }, [sc.key, sc.mode, skip]),
      snap: async (name) => {
        const dom = await settle();
        const got = await p.evaluate((k) => { const t = window.__toasts.splice(0); const w = window.__sbx.log.slice(window.__mark || 0).map((x) => ({ op: x.op, path: x.path, val: x.val === undefined ? null : x.val })); window.__mark = window.__sbx.log.length; return { t, w }; });
        out.snaps.push([name, dom, clean([...said.splice(0), ...got.t].join('\n'))]);
        for (const w of got.w) if (!NOISE.test(w.path)) out.writes.push([name, clean(`${w.op} ${w.path}`), norm(w.val)]);
      },
    };
    await p.goto(`http://127.0.0.1:${port}/page.html?v=${sc.key}&as=클로드${sc.raw ? '&raw=1' : ''}`, { waitUntil: 'load' });
    await p.locator('input').first().waitFor({ timeout: 60000 }); await wait(800);
    if (await vis(/클로드/).count()) await vis(/클로드/).first().click(); else { await p.locator('input').first().fill('클로드'); await wait(300); await p.getByText('선택', { exact: true }).first().click(); }
    await wait(500); const go = vis(/님으로 시작/); if (await go.count()) await go.last().click(); await wait(1500);
    const hash = `#/voyage/${sc.key}/${sc.mode}`;
    const dismiss = async () => { for (let i = 0; i < 3; i++) { const b = vis(/^\s*(시작하기|나중에|저장하기|저장|닫기)\s*$/); if (!(await p.locator('.fixed.inset-0:visible').count()) || !(await b.count())) break; await b.last().evaluate((e) => e.click()); await wait(400); } };
    await p.evaluate((x) => { location.hash = x; }, hash); await wait(2000); await dismiss();
    if (sc.worker) {   // 관리자(테스터)는 그 배에 호기로 등록해야 누른 것이 기록된다 — 작업 보고 창의 호기 단추(앱이 정한 길)
      if (await vis(/📤 작업 보고/).count()) { await vis(/📤 작업 보고/).first().evaluate((e) => e.click()); await wait(700); const b = vis(/^1호기$/); if (await b.count()) { await b.last().evaluate((e) => e.click()); await wait(1200); } }
      await p.evaluate(() => { location.hash = '#/home'; }); await wait(800); await p.evaluate((x) => { location.hash = x; }, hash); await wait(1500); await dismiss();
    }
    await p.evaluate(() => { window.__toasts.length = 0; window.__mark = window.__sbx.log.length; }); said = [];
    await sc.run(h);
  } catch (e) { out.errs.push('장면 중단 — ' + e.message.split('\n')[0].slice(0, 300)); }
  await ctx.close();
  return out;
}

const around = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return `${i}째 글자부터\n      바탕: …${a.slice(Math.max(0, i - 120), i + 160)}…\n      새  : …${b.slice(Math.max(0, i - 120), i + 160)}…`; };
function compare(base, neu) {
  const bad = [];
  const n = Math.max(base.snaps.length, neu.snaps.length);
  for (let i = 0; i < n; i++) {
    const a = base.snaps[i], b = neu.snaps[i];
    if (!a || !b || a[0] !== b[0]) { bad.push(`화면 차례가 다르다 ${a && a[0]} / ${b && b[0]}`); break; }
    if (a[1] !== b[1]) bad.push(`[${a[0]}] DOM 다름 — ${around(a[1], b[1])}`);
    if (a[2] !== b[2]) bad.push(`[${a[0]}] 알림·창 글 다름 — ${around(a[2], b[2])}`);
  }
  const wa = JSON.stringify(base.writes), wb = JSON.stringify(neu.writes);
  if (wa !== wb) bad.push(`DB 쓰기 다름(${base.writes.length}/${neu.writes.length}건) — ${around(wa, wb)}`);
  if (JSON.stringify(base.misses) !== JSON.stringify(neu.misses)) bad.push(`못 누른 자리가 다르다 — 바탕 ${base.misses.join(', ')} / 새 ${neu.misses.join(', ')}`);
  return bad;
}

(async () => {
  const todo = scenes.filter((s) => (!PART || s.part === PART) && (!ONLY || s.name.includes(ONLY)));
  const sig = crypto.createHash('sha1').update(fs.readFileSync(path.join(BASE_DIR, 'gm_sandbox.js'))).update(fs.readFileSync(path.join(BASE_DIR, 'app.css'))).update(fs.readFileSync(__filename)).update(`${REF}|${NOW}|${NEW}|${PIECES}`).digest('hex').slice(0, 16);
  const cache = `/tmp/dom_same_base/${sig}`; fs.mkdirSync(cache, { recursive: true });
  const baseSrv = await serve(BASE_DIR), newSrv = await serve(NEW_DIR);
  const br = await chromium.launch();
  let diff = 0, errs = 0, outside = 0, snaps = 0, writes = 0; const t0 = Date.now();
  for (const sc of todo) {
    const file = `${cache}/${sc.name}.json`;
    let base = !FRESH && fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
    if (!base) { base = await runScene(br, baseSrv.address().port, sc); if (!base.errs.some((e) => e.startsWith('장면 중단'))) fs.writeFileSync(file, JSON.stringify(base)); }
    const neu = await runScene(br, newSrv.address().port, sc);
    const bad = compare(base, neu);
    snaps += neu.snaps.length; writes += neu.writes.length; outside += neu.outside; errs += neu.errs.length;
    if (DUMP) { fs.mkdirSync(DUMP, { recursive: true }); fs.writeFileSync(`${DUMP}/${sc.name}.json`, JSON.stringify({ base, neu }, null, 1)); }
    diff += bad.length;
    console.log(`${bad.length || neu.errs.length ? '✗' : '✓'} ${sc.name} — 화면 ${neu.snaps.length} · 쓰기 ${neu.writes.length}${neu.misses.length ? ` · 없는 자리 ${neu.misses.join(', ')}` : ''}`);
    for (const b of bad.slice(0, 4)) console.log('    ' + b);
    for (const e of neu.errs.slice(0, 3)) console.log('    오류 ' + e);
  }
  await br.close(); baseSrv.close(); newSrv.close();
  console.log(`\n${diff || errs ? '✗' : '✓'} 장면 ${todo.length} · 화면 ${snaps} · 쓰기 ${writes} · 다름 ${diff} · 화면 오류 ${errs} · 바깥 쓰기 막음 ${outside} · ${Math.round((Date.now() - t0) / 1000)}초`);
  process.exit(diff || errs ? 1 : 0);
})().catch((e) => { console.error('✘', e.stack || e.message); process.exit(2); });
