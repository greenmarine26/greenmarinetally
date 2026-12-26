// 콘앱 3.12-03 연막검사 — 밝은 화면(4단계)에서 콘 타이밍 카드·위 띠·배 목록 글이 읽히는지 실제 cone.html 을 크로뮴으로 그려 대비를 잰다. 1~3단계 색은 그대로여야 한다.
//   카드·띠·목록은 콘앱 자기 함수(ctRender · render)로 그리고, 자료는 ATPR 2646E 실자료(fixtures/conelive27003.json)와 신호 네 갈래(경고·행동·확인·보통)를 쓴다. 네트워크는 전부 막는다.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const CHROME = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium/chrome-linux/chrome'].find((p) => { try { return fs.existsSync(p); } catch (e) { return false; } });
let n = 0, bad = 0;
const ok = (m, c, d = '') => { n += 1; if (c) console.log(`  ✔ ${m}`); else { bad += 1; console.log(`  ✘ ${m}${d ? ' — ' + String(d).slice(0, 900) : ''}`); } };
const FX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/conelive27003.json'), 'utf8'));

(async () => {
  let pw; try { pw = require(path.join(ROOT, 'node_modules/playwright')); } catch (e) { try { pw = require('playwright'); } catch (e2) { console.log('  ✘ playwright 가 없다 — 대비를 잴 수 없으면 올리지 않는다'); process.exit(1); } }
  const b = await pw.chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), args: ['--no-sandbox'] });
  try {
    const ctx = await b.newContext({ viewport: { width: 400, height: 860 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR', serviceWorkers: 'block' });
    await ctx.route(/^https?:/, (r) => r.abort());
    const pg = await ctx.newPage(); pg.on('dialog', (d) => d.dismiss().catch(() => {}));
    await pg.goto('file://' + path.join(ROOT, 'public/cone.html'), { waitUntil: 'domcontentloaded' });
    await pg.waitForTimeout(500);
    //  콘앱 자기 함수로 그린다 — 배 목록(작업 예정·대수 어긋남·출항·도선 줄이 다 나오게) + 콘 타이밍(실자료 → 신호 네 갈래 → 작업 완료)
    const shot = await pg.evaluate((fx) => {
      const KST = (s) => Date.parse(s + ':00+09:00'), at = KST('2026-10-20 13:40'), v = fx.ATPR_2646E;
      const rowsOf = (sec) => (sec.edi || []).map(([cn, bay, row, tier, size]) => ({ cn, bay: String(bay).padStart(2, '0'), row: String(row).padStart(2, '0'), tier: String(tier).padStart(2, '0'), size }));
      const cut = (o) => { const r = {}; for (const k in (o || {})) if (o[k] && o[k].at <= at) r[k] = o[k]; return r; };
      const out = document.createElement('div'); out.id = 'zz-lab';
      const keep = (id, html) => { const d = document.createElement('div'); d.setAttribute('data-lab', id); d.innerHTML = html; out.appendChild(d); };
      const box = (o) => Object.assign({ vsl: 'ATPR', voy: '2646E', planDate: '2026-10-20 08:00 ~ 2026-10-20 23:00', hasD: true, hasL: true, ediD: 10, ediL: 5, planDis: 12, planLod: 5 }, o);
      state.voyages = [box({ key: 'A' }), box({ key: 'B', vsl: 'KSKM', planDis: 10 }), box({ key: 'C', vsl: 'TNJP', departBadgeAt: 1 }), box({ key: 'D', vsl: 'RZOR', noEdi: true, hasD: false, hasL: false })];
      state.pilotForecast = { ATPR: { nextArr: '2026-10-20 06:00', nextDep: '2026-10-20 23:00' }, TNJP: { nextDep: '2026-10-20 22:00' } };
      state.disch = { ediRows: rowsOf(v.discharge) }; state.stow = { ediRows: rowsOf(v.loading) };
      //  5.82: 대수 줄은 목록을 그린 뒤에 채운다(cxDayPaint) — 여기서는 센 값을 넣고 콘앱 자기 함수(cxAppLine)로 채운다. D 는 아직 «세는 중» 모양.
      for (const o of state.voyages.slice(0, 3)) _cxCnt[o.key] = { st: 'ok', c: { discharge: { total: 10, noPos: 0, units: [] }, loading: { total: 5, noPos: 0, units: [] }, departBadge: null } };
      const fill = () => document.querySelectorAll('.voy-list [data-app]').forEach((e) => { const o = state.voyages.find((x) => x.key === e.dataset.app); e.innerHTML = cxAppLine(o); e.hidden = false; });
      const grab = (id) => { fill(); const l = document.querySelector('.voy-list'); if (l) keep(id, l.outerHTML); };
      state.loadingVoyages = false; state.voyErr = '';
      state.voyageKey = ''; render(); grab('목록');
      state.voyageKey = 'A'; state.voyPickOpen = false; render(); grab('목록 — 고른 배');
      const now0 = Date.now; Date.now = () => at;
      let card = document.getElementById('ct-card');
      if (!card) { card = ctCard(); document.body.appendChild(card); }
      //  3.13: 위 고정 띠 자리는 신호 탭 호기 카드(cxCardsHtml)가 대신한다 — 지나간 베이·작업량·창고 줄은 다른 탭 칸(cx-old·cx-count)에 그려지므로 함께 담는다
      const side = () => ['cx-old', 'cx-count', 'cx-stg'].map((i) => { const e = document.getElementById(i); return e ? e.innerHTML : ''; }).join('');
      const cards = (r) => '<div>' + cxCardsHtml(r) + '</div>';
      state.shipType = 'container'; state.voyageKey = 'ATPR_2646E';
      CT.tw = { discharge: {}, loading: {} }; CT.comp = { discharge: cut(v.discharge.completed), loading: cut(v.loading.completed) }; CT.rec = { discharge: v.discharge.records || {}, loading: v.loading.records || {} };
      CT.pier = 'PNCT'; CT.key = 'ATPR_2646E'; CT.code = 'ATPR'; CT.vsl = 'ATPR'; CT.voy = '2646E'; CT._oldOpen = true;
      ctRender(); keep('실자료', cards(ctCompute()) + card.outerHTML + side());
      const real = ctCompute, r0 = real(), c0 = r0.cranes[0];
      //  터미널 실적만 있는 칸(점선)도 나오게 — 완료 셋을 터미널 실적으로 옮긴다
      const cns = Object.keys(CT.comp.discharge).slice(-3); for (const cn of cns) { CT.tw.discharge[cn] = { at }; delete CT.comp.discharge[cn]; }
      ctCompute = () => ({ ...r0, finished: false, needReload: [], cranes: [...['warn', 'act', 'ok', 'keep'].map((cls, i) => ({ ...c0, eq: (i + 1) + '호기', cls, stale: false, trio: null })), { ...c0, eq: '5호기', cls: 'keep', stale: true }] });
      ctRender(); keep('신호 네 갈래', cards(ctCompute()) + card.outerHTML + side());
      ctCompute = () => ({ ...r0, finished: true, needReload: [], have: ['discharge'] });
      ctRender(); keep('작업 완료', cards(ctCompute()) + card.outerHTML);
      ctCompute = real; Date.now = now0;
      keep('빈칸 모양', '<div class="ct-card"><div class="ct-crane"><div class="ct-row"><div class="ct-slot x">11</div><div class="ct-slot none"></div><div class="ct-slot void"></div><div class="ct-slot">3</div><div class="ct-slot on">5</div><div class="ct-slot term">7</div></div></div></div>');
      //  그려 둔 사본은 앱의 30초 갱신이 다시 그리지 못하게 이름표를 떼고 시계를 멈춘다
      out.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id')); CT.key = ''; for (let i = setTimeout(() => {}, 0); i > 0; i -= 1) { clearTimeout(i); clearInterval(i); }
      document.body.innerHTML = ''; document.body.appendChild(out);
      const st = document.createElement('style'); st.textContent = '*{transition:none !important;animation:none !important}'; document.head.appendChild(st);   // 색이 바뀌는 중간 값을 재지 않는다
      const q = (s) => out.querySelectorAll(s).length;
      return { list: q('.voy-item'), sel: q('.voy-item.sel'), crane: q('.ct-crane'), slot: q('.ct-slot.on'), strip: q('.cx-card'), done: q('.ct-done-w'), term: q('.ct-slot.term'), big: q('.ct-big'), old: q('.ct-old .ct-crane'), now: q('.ct-tlab.now'), raw: [...out.querySelectorAll('.voy-item [style]')].map((x) => x.getAttribute('style')).filter((x, i, a) => a.indexOf(x) === i) };
    }, FX);
    ok('콘앱 자기 함수로 목록·고른 배·호기 카드·띠·지나간 베이·완료 화면이 모두 그려졌다', shot.list >= 5 && shot.sel >= 1 && shot.crane >= 6 && shot.slot >= 2 && shot.strip >= 5 && shot.done >= 1 && shot.term >= 2 && shot.big >= 1 && shot.old >= 1 && shot.now >= 1, JSON.stringify(shot));
    //  인라인 색 선택자([style*="#c4b5fd"])가 브라우저에서 실제로 걸리는가 — 글자로 그린 속성은 소문자 hex 그대로 남는다
    //  5.82: 도선 줄이 검수앱 홈과 같은 글 한 줄(#7dd3fc)이 되어 입항 시각 초록(#34d399)은 목록에 없다.
    const COLORS = ['#c4b5fd', '#7dd3fc', '#a3a3a3', '#94a3b8', '#fbbf24', '#4ade80'];
    const hit = await pg.evaluate((cs) => cs.map((c) => [c, document.querySelectorAll(`.voy-item [style*="${c}"]`).length]), COLORS);
    ok('배 목록의 인라인 색 여섯 가지가 소문자 hex 그대로라 선택자에 걸린다', hit.every(([, k]) => k > 0), JSON.stringify(hit) + JSON.stringify(shot.raw));

    //  글자마다 색·바탕(겹친 투명도 포함)·대비
    const measure = (br) => pg.evaluate((br) => {
      const de = document.documentElement; de.removeAttribute('data-skin'); if (br) de.setAttribute('data-bright', br); else de.removeAttribute('data-bright');
      const P = (s) => { const m = String(s).match(/rgba?\(([^)]+)\)/); const a = m ? m[1].split(/[ ,/]+/).map(Number) : [0, 0, 0, 0]; return [a[0], a[1], a[2], a.length > 3 ? a[3] : 1]; };
      const over = (f, b) => [0, 1, 2].map((i) => f[i] * f[3] + b[i] * (1 - f[3])).concat(1);
      const L = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
      const rows = [], style = [];
      for (const el of document.querySelectorAll('#zz-lab *')) {
        const cs = getComputedStyle(el); style.push([cs.color, cs.backgroundColor, cs.borderTopColor, cs.borderLeftColor, cs.opacity].join('|'));
        const t = [...el.childNodes].filter((x) => x.nodeType === 3 && x.textContent.trim()).map((x) => x.textContent.trim()).join(' '); if (!t) continue;
        const fg = P(cs.color); if (fg[3] === 0) continue;
        //  바깥 상자부터 그려 내려온다 — 상자마다 바탕을 얹고, 흐리게(opacity) 한 상자 안의 글과 바탕은 그 상자 뒤 바탕과 다시 섞는다
        const chain = []; for (let e = el; e; e = e.parentElement) chain.unshift(getComputedStyle(e));
        const paint = (i, back) => { if (i === chain.length) return [over(fg, back), back]; const inn = paint(i + 1, over(P(chain[i].backgroundColor), back)); const o = Number(chain[i].opacity); return inn.map((c) => over([c[0], c[1], c[2], o], back)); };
        const [f, bg] = paint(0, [255, 255, 255, 1]); const a = L(f), z = L(bg);
        const cls = (() => { let e = el, s = ''; while (e && e.id !== 'zz-lab' && !s) { s = e.className && String(e.className); e = e.parentElement; } return s; })();
        rows.push({ lab: el.closest('[data-lab]').getAttribute('data-lab'), cls, style: el.getAttribute('style') || '', t: t.slice(0, 24), r: Math.round((Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05) * 100) / 100, fg: cs.color, bg: bg.slice(0, 3).map(Math.round).join() });
      }
      return { rows, style };
    }, br);
    const four = await measure('4');
    //  없는 칸(none)은 어느 단계에서도 안 그린다 · 평택분 없는 단(void)은 4단계에서도 옅은 테두리로 모양만
    const slot = {}; for (const br of ['', '2', '3', '4']) slot[br || '1'] = await pg.evaluate((br) => { const de = document.documentElement; if (br) de.setAttribute('data-bright', br); else de.removeAttribute('data-bright'); const g = (c) => { const e = document.querySelector('#zz-lab .ct-slot.' + c); if (!e) return '없음'; const s = getComputedStyle(e); return [s.borderTopColor, s.backgroundColor, s.color].join(' ').replace(/, /g, ','); }; return { none: g('none'), void: g('void') }; }, br);
    const T0 = 'rgba(0,0,0,0) rgba(0,0,0,0) rgba(0,0,0,0)';
    ok('없는 칸(none)은 1~4단계 모두 테두리·바탕·글이 투명 · 빈 단 칸(void)은 4단계 옅은 테두리', ['1', '2', '3', '4'].every((k) => slot[k].none === T0) && slot['4'].void === 'rgb(213,221,232) rgba(0,0,0,0) rgba(0,0,0,0)', JSON.stringify(slot));
    const key = (r) => `${r.lab}/${r.cls}/${r.style}`;
    const uniq = (rs) => { const m = new Map(); for (const r of rs) if (!m.has(key(r)) || m.get(key(r)).r > r.r) m.set(key(r), r); return [...m.values()]; };
    const low = uniq(four.rows.filter((r) => r.r < 4.5));
    ok(`4단계 — 글 ${four.rows.length}곳(모양 ${uniq(four.rows).length}가지) 대비가 모두 4.5 이상(가장 낮은 것 ${Math.min(...four.rows.map((r) => r.r))})`, four.rows.length > 60 && !low.length, low.map((r) => `${r.cls} «${r.t}» ${r.r} ${r.fg} / ${r.bg}`).join(' · '));
    //  규칙을 떼면 실제로 안 보이던 것이었나(검사가 재고 있다는 증거) + 1~3단계는 떼나 붙이나 같은가
    const before = {}; for (const br of ['', '2', '3']) before[br || '1'] = await measure(br);
    const cutN = await pg.evaluate(() => { let k = 0; for (const s of document.styleSheets) { let rs; try { rs = s.cssRules; } catch (e) { continue; } for (let i = rs.length - 1; i >= 0; i -= 1) { const x = rs[i].selectorText || ''; if (/^:root\[data-bright="4"\] \.(ct-|voy-item)/.test(x)) { s.deleteRule(i); k += 1; } } } return k; });
    ok('3.12-03 줄을 모두 찾아 뗐다', cutN >= 24, String(cutN));
    const old4 = await measure('4');
    ok('(대조) 그 줄을 떼면 4단계에서 안 보이는 글이 다시 생긴다', old4.rows.filter((r) => r.r < 4.5).length >= 10, String(old4.rows.filter((r) => r.r < 4.5).length));
    for (const br of ['1', '2', '3']) { const now = await measure(br === '1' ? '' : br); const d = now.style.filter((s, i) => s !== before[br].style[i]).length;
      ok(`${br}단계 — 글·바탕·테두리 색 ${now.style.length}곳이 떼나 붙이나 똑같다`, now.style.length === before[br].style.length && now.style.length > 200 && d === 0, `다른 곳 ${d}`); }
    //  1~3단계 못 박은 값 — 종전 색 그대로
    const pin = await (async () => { const o = {}; for (const br of ['', '2', '3']) o[br || '1'] = await pg.evaluate((br) => { const de = document.documentElement; if (br) de.setAttribute('data-bright', br); else de.removeAttribute('data-bright'); const g = (s, p) => { const e = document.querySelector('#zz-lab ' + s); return e ? getComputedStyle(e)[p] : '없음'; };
      return [g('.ct-crane.warn', 'backgroundColor'), g('.ct-crane.act', 'backgroundColor'), g('.ct-crane.ok', 'backgroundColor'), g('.ct-crane.act .ct-l2', 'color'), g('.ct-count', 'backgroundColor'), g('.voy-item.sel', 'backgroundColor'), g('.voy-item [style*="#c4b5fd"]', 'color')].join(' ').replace(/, /g, ','); }, br); return o; })();
    const WANT = 'rgb(42,36,16) rgb(43,18,32) rgb(15,42,34) rgb(251,113,133) rgb(11,18,34) rgb(42,36,16) rgb(196,181,253)';
    ok('1~3단계 — 경고·행동·확인 바탕, 신호 글, 고른 배 바탕, 작업 예정 글이 종전 색', ['1', '2', '3'].every((k) => pin[k] === WANT), JSON.stringify(pin));
  } finally { await b.close(); }
  console.log(`\n${bad ? '✘' : '✔'} 콘앱 3.12-03 밝은 화면 연막검사 — ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✘ 밝은 화면 연막검사가 죽었다 —', e && e.stack || e); process.exit(1); });
