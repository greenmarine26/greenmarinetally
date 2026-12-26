// 5.70-04 연막검사 — 컨 맞교환(swapFix)을 얹은 자리를 카드·베이 그림·미르·선적확인 저장이 똑같이 말하는가. 메모리 DB 로 실제 저장 함수와 실제 화면 계산(SearchPanel·VoyagePage·미르 펼치기)을 돌린다.
//   실 Firebase 로 나가는 통로는 없다. 실행 — node tools/smoke_swapfix571.cjs [repoRoot] (ONLY=이름조각 · V=1 자세히)
'use strict';
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const HERE = path.join(__dirname, '..');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clone = (o) => JSON.parse(JSON.stringify(o));
let n = 0, bad = 0;
const ok = (m, c, d) => { n++; if (!c) bad++; if (!c || process.env.V) console.log(`  ${c ? '✔' : '✘'} ${m}${c || d === undefined ? '' : ' — ' + JSON.stringify(d).slice(0, 600)}`); };
const FX = JSON.parse(fs.readFileSync(path.join(HERE, 'tools/fixtures/swapfix571.json'), 'utf8'));
const ME = '홍길동';

(async () => {
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'sf571_'));
  process.on('exit', () => fs.rmSync(TMP, { recursive: true, force: true }));
  const esb = require(path.join(ROOT, 'node_modules/esbuild'));
  const store = {}, notices = [];
  const LS = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; }, key: () => null, length: 0 };
  global.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent: (e) => { if (e.detail && e.detail.message) notices.push(e.detail.message); return true; }, localStorage: LS, sessionStorage: LS, location: { hash: '', search: '' }, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }), innerWidth: 400, innerHeight: 800 };
  global.localStorage = LS; global.sessionStorage = LS; global.CustomEvent = class { constructor(t, o) { this.type = t; this.detail = o && o.detail; } };
  global.document = { addEventListener() {}, removeEventListener() {}, createElement: () => ({ style: {}, getContext: () => null }), documentElement: { style: {}, classList: { add() {}, remove() {}, contains: () => false } }, body: { classList: { add() {}, remove() {}, contains: () => false }, style: {} }, querySelector: () => null };
  LS.setItem('gm_equip_no', '1호기'); LS.setItem('master_active_inspector_v1', ME);
  //  화면이 실제로 셈한 목록을 그대로 꺼낸다(계산은 손대지 않는다)
  const spliced = {};
  const tap = { name: 'tap', setup(b) {
    //  화면을 가르면 표지는 속(useSearchPane·useVoyage)에 있다 — 표지가 든 파일에 끼운다
    b.onLoad({ filter: /[\\/](SearchPanel|VoyagePage|useSearchPane|useVoyage)\.jsx?$/ }, (a) => {
      let s = (fs.readFileSync.real || fs.readFileSync)(a.path, 'utf8');
      for (const [anchor, line, name] of [['  //  ★ 4.48-03 — «작업 시작» 패널의 작업 화면', 'globalThis.__cards = allContainersData;', 'cards'], ['  // V9.03: 베이플랜/카고플랜용 목록에 긴급/수화물 마커 주입', 'globalThis.__draw = allEdiContainersBase;', 'draw']]) {
        if (s.includes(anchor)) { s = s.replace(anchor, `  ${line}\n${anchor}`); spliced[name] = (spliced[name] || 0) + 1; }
      }
      return { contents: s, loader: 'jsx' };
    });
  } };
  const stub = path.join(ROOT, 'tools/stub_fbdb_mem.js');
  await esb.build({ stdin: { contents: `export * as F from "./src/firebase.js"; export * as U from "./src/utils.js"; export * as M from "./src/mir.js";
      import React from "react"; import { renderToStaticMarkup } from "react-dom/server";
      import SearchPanel from "./src/components/SearchPanel.jsx"; import VoyagePage from "./src/pages/VoyagePage.jsx";
      export const cardsOf = (k, voyage) => { globalThis.__cards = null; renderToStaticMarkup(<SearchPanel voyage={voyage} voyageKey={k} inspector="${ME}" onOpenContainer={() => {}} />); return globalThis.__cards; };
      export const drawOf = (k, voyage, mode) => { globalThis.__draw = null; renderToStaticMarkup(<VoyagePage voyageKey={k} voyage={voyage} inspector="${ME}" inspectors={{}} portMisData={{}} pilotForecast={{}} onGoHome={() => {}} onModeChange={() => {}} initModeOverride={mode} />); return globalThis.__draw; };`,
      resolveDir: ROOT, loader: 'jsx' }, bundle: true, platform: 'node', format: 'cjs', outfile: path.join(TMP, 'm.cjs'), logLevel: 'error', plugins: [tap],
    loader: { '.js': 'jsx', '.jsx': 'jsx', '.png': 'dataurl', '.json': 'json', '.webp': 'dataurl' }, jsx: 'automatic', define: { 'import.meta.env': '{}', 'process.env.NODE_ENV': '"production"' },
    alias: { 'firebase/app': stub, 'firebase/database': stub, 'firebase/storage': stub }, nodePaths: [path.join(ROOT, 'node_modules')], external: ['fs', 'path', 'url'] });
  if (spliced.cards !== 1 || spliced.draw !== 1) throw new Error('꺼낼 자리를 못 찾음 ' + JSON.stringify(spliced));
  const cw = console.warn, ci = console.info, cl = console.log, ce = console.error;
  console.warn = () => {}; console.info = () => {}; console.error = () => {};
  const { F, U, M, cardsOf, drawOf } = require(path.join(TMP, 'm.cjs'));

  const posOf = (c) => { const p = U.effectivePos(c); return p.bay ? `${parseInt(p.bay, 10)}-${String(p.row).padStart(2, '0')}-${String(p.tier).padStart(2, '0')}` : ''; };
  const mk = (name) => {
    const fx = FX[name], K = fx.key, mode = fx.mode, E = fx.sec.ediContainers, cns = Object.keys(E);
    const H = { K, mode, E, cns, max: {}, log: [] };
    H.reset = (edit) => { const v = { info: clone(fx.info), [mode]: clone(fx.sec) }; if (edit) edit(v); global.__memdb = { voyages: { [K]: v } }; global.__memlog = []; global.__memfail = null; notices.length = 0; H.max = {}; H.log = []; };
    H.db = () => global.__memdb.voyages[K];
    H.view = () => { let out; F.fbSubscribeVoyages((v) => { out = v[K]; }); return { ...out, key: K }; };
    H.look = () => {
      const v = H.view();
      const cards = Object.fromEntries((cardsOf(K, v) || []).filter((c) => c._mode === mode && cns.includes(c.cn)).map((c) => [c.cn, c]));
      const draw = Object.fromEntries((drawOf(K, v, mode) || []).filter((c) => cns.includes(c.cn)).map((c) => [c.cn, c]));
      const mir = Object.fromEntries(M.flattenVoyages({ [K]: v }).filter((c) => c._mode === mode && cns.includes(c.cn)).map((c) => [c.cn, c]));
      //  «자리 없음» — GuidedWorkPanel 의 잣대(완료 실물이 찬 칸의 다른 컨) 그대로 utils 한 벌로 센다
      const occ = U.buildOccupancy(Object.values(cards), (c) => !!c._comp);
      const blocked = Object.values(cards).filter((c) => !c._comp && (!posOf(c) || ((o) => !!(o && o.done && o.cn !== c.cn))(occ.get(U.posKey(c))))).map((c) => c.cn);
      return { v, cards, draw, mir, blocked };
    };
    H.measure = (tag) => {
      const s = H.look();
      const slots = cns.map((c) => posOf(E[c])), at = cns.map((c) => (s.draw[c] ? posOf(s.draw[c]) : '')).filter(Boolean);
      const m = {
        자리없음: s.blocked.length,
        카드그림: cns.filter((c) => !s.cards[c] || !s.draw[c] || posOf(s.cards[c]) !== posOf(s.draw[c])).length,
        겹침: at.length - new Set(at).size,
        빈칸: slots.filter((x) => !at.includes(x)).length,
        미르카드: cns.filter((c) => !s.cards[c] || !s.mir[c] || posOf(s.cards[c]) !== posOf(s.mir[c])).length,
      };
      for (const [k, x] of Object.entries(m)) H.max[k] = Math.max(H.max[k] || 0, x);
      H.log.push([tag, m]);
      return s;
    };
    H.saved = 0;
    H.confirm = async (list) => {
      const s = H.look(); const want = list.map((c) => posOf(s.cards[c]));
      if (list.length > 1) await F.fbCompleteContainersAtomic(K, mode, list, ME, '1호기'); else await F.fbCompleteContainer(K, mode, list[0], ME, 'normal', '', '1호기');
      await sleep(15);
      if (mode === 'loading') list.forEach((c, i) => { const r = H.db()[mode].records[c] || {}; const got = r.bay_actual ? `${parseInt(r.bay_actual, 10)}-${r.row_actual}-${r.tier_actual}` : ''; if (got !== want[i]) { H.saved++; H.log.push(['저장≠카드', c, want[i], got]); } });
      H.measure('확인 ' + list.join(','));
    };
    H.cancel = async (c, opts) => { await F.fbCancelComplete(K, mode, c, opts || {}); await sleep(5); H.measure('취소 ' + c); };
    H.swap = async (a, b) => { await F.fbAddSwapFix(K, a, b, ME); H.measure(`맞교환 ${a}↔${b}`); };
    H.unswap = async () => { for (const id of Object.keys(H.db().swapFix || {})) await F.fbRemoveSwapFix(K, id, ME); H.measure('맞교환 풀기'); };
    //  그 층을 끝까지 — 남은 카드 가운데 순서에서 안 빠진 것을 양하는 윗단부터, 선적은 아랫단부터
    H.run = async () => {
      for (let i = 0; i < cns.length + 2; i++) {
        const s = H.look();
        const next = Object.values(s.cards).filter((c) => !c._comp && !s.blocked.includes(c.cn))
          .sort((x, y) => (mode === 'discharge' ? +U.effectivePos(y).tier - +U.effectivePos(x).tier : +U.effectivePos(x).tier - +U.effectivePos(y).tier) || posOf(x).localeCompare(posOf(y)))[0];
        if (!next) break;
        await H.confirm([next.cn]);
      }
      H.max.남음 = cns.filter((c) => !(H.db()[mode].completed || {})[c]).length;
      if (mode === 'loading') H.max.저장카드 = H.saved; H.saved = 0;
    };
    return H;
  };
  //  A·B = 같은 단 옆 컨(맨 윗단) · C = 다른 줄의 바로 아랫단 · C2 = 다른 줄의 두 단 아래
  const pick = (name) => {
    const E = FX[name].sec.ediContainers, l = Object.values(E).sort((x, y) => +y.tier - +x.tier || (x.row < y.row ? -1 : 1));
    const tiers = [...new Set(l.map((c) => +c.tier))];
    const same = (x, y) => x.iso === y.iso && x.fe === y.fe && x.pol === y.pol && x.pod === y.pod;
    const top = tiers.find((t) => l.filter((c) => +c.tier === t && same(c, l[0])).length >= 2);
    const [A, B] = l.filter((c) => +c.tier === top && same(c, l[0]));
    const below = (k) => l.find((c) => +c.tier === tiers[tiers.indexOf(top) + k] && c.row !== A.row && same(c, A));
    return { A: A.cn, B: B.cn, C: (below(1) || below(2)).cn, C2: (below(2) || below(1)).cn };
  };
  const planPos = (H, c) => [String(parseInt(H.E[c].bay, 10)), H.E[c].row, H.E[c].tier];
  const SC = {
    '0 아무것도 안 함': async () => {},
    '1 맞교환만(같은 단 옆 컨)': async (H, x) => { await H.swap(x.A, x.B); },
    '2 확인→취소→맞교환': async (H, x) => { await H.confirm([x.A]); await H.cancel(x.A); await H.swap(x.A, x.B); },
    '2r 같은 길 · 반대로 등록': async (H, x) => { await H.confirm([x.A]); await H.cancel(x.A); await H.swap(x.B, x.A); },
    '3 확인→취소(맞교환 없음)': async (H, x) => { await H.confirm([x.A]); await H.cancel(x.A); },
    '4 맞교환→확인→취소': async (H, x) => { await H.swap(x.A, x.B); await H.confirm([x.A]); await H.cancel(x.A); },
    '6 자리 고침→확인→취소→A·C 맞교환': async (H, x) => { await F.fbReassignContainerPosition(H.K, H.mode, x.A, ...planPos(H, x.B), ME); await H.confirm([x.A]); await H.cancel(x.A); H.max = {}; H.log = []; await H.swap(x.A, x.C); },   // 맞교환 전 «확인 전 자리 고침» 구간의 겹침은 맞교환과 무관한 종전 일(원인 보고 4절 ④)이라 재지 않는다
    '7 맞교환만(다른 줄·다른 단)': async (H, x) => { await H.swap(x.A, x.C); },
    '7b 맞교환만(두 단 아래)': async (H, x) => { await H.swap(x.A, x.C2); },
    '8 둘 다 확인→취소→맞교환': async (H, x) => { await H.confirm([x.A]); await H.confirm([x.B]); await H.cancel(x.A); await H.cancel(x.B); await H.swap(x.A, x.B); },
    '9 자리만 틀림 취소→맞교환': async (H, x) => { await H.confirm([x.A]); await H.cancel(x.A, { reason: 'wrongSlot' }); await H.cancel(x.A); await H.swap(x.A, x.B); },
    '10 확인→취소→새 EDI 가 자리를 바꿔 옴(맞교환 없음)': async (H, x) => { await H.confirm([x.A]); await H.cancel(x.A); const e = H.db()[H.mode].ediContainers, a = e[x.A], b = e[x.B]; for (const k of ['bay', 'row', 'tier']) { const t = a[k]; a[k] = b[k]; b[k] = t; } H.max = {}; H.measure('새 EDI'); },
    '11 대조 — 확인→취소 뒤 기록의 세 칸만 지우고 맞교환': async (H, x) => { await H.confirm([x.A]); await H.cancel(x.A); const r = H.db()[H.mode].records[x.A]; if (r) for (const k of ['bay', 'row', 'tier']) delete r[k]; await H.swap(x.A, x.B); },
    '12 취소 없이 기록 자리=계획 뒤 맞교환': async (H, x) => { const r = H.db()[H.mode].records; r[x.A] = { ...(r[x.A] || { cn: x.A }), bay: H.E[x.A].bay, row: H.E[x.A].row, tier: H.E[x.A].tier }; await H.swap(x.A, x.B); },
    '13 둘 한 번에 확인→하나 취소→다른 줄 컨과 맞교환': async (H, x) => { await H.confirm([x.A, x.B]); await H.cancel(x.A); await H.swap(x.A, x.C); },
    '14 확인→취소→맞교환→확인→취소': async (H, x) => { await H.confirm([x.A]); await H.cancel(x.A); await H.swap(x.A, x.B); await H.confirm([x.A]); await H.cancel(x.A); },
    '15 꼬리를 무는 맞교환 A↔B·B↔C': async (H, x) => { await H.swap(x.A, x.B); await H.swap(x.B, x.C); },
    '16 맞교환→확인→취소→다시 확인': async (H, x) => { await H.swap(x.A, x.B); await H.confirm([x.A]); await H.cancel(x.A); await H.confirm([x.A]); },
    '17 맞교환 뒤 둘 한 번에 확인': async (H, x) => { await H.swap(x.A, x.B); await H.confirm([x.A, x.B]); },
    '18 맞교환→풀기': async (H, x) => { await H.swap(x.A, x.B); await H.unswap(); },
    '19 한 대 실은 뒤 등록': async (H, x) => { await H.confirm([x.A]); await H.swap(x.A, x.B); },
    '20 둘 다 실은 뒤 등록': async (H, x) => { await H.confirm([x.A]); await H.confirm([x.B]); await H.swap(x.A, x.B); },
    '21 같은 짝 두 번 등록': async (H, x) => { await H.swap(x.A, x.B); await H.swap(x.A, x.B); },
    '22 확인 A→맞교환→확인 B→취소 B→풀기→다시 확인 B': async (H, x) => { await H.confirm([x.A]); await H.swap(x.A, x.B); await H.confirm([x.B]); await H.cancel(x.B); await H.unswap(); await H.confirm([x.B]); },
  };
  //  ── 정답 글자 — «네 곳이 같음»만 보면 넷이 같이 틀려도 지난다. 컨과 자리를 손으로 적어 둔다(고정본의 계획 칸).
  const WHO = {
    STSE_d: { A: ['FCIU6633449', '3-00-08'], B: ['CAAU2879599', '3-01-08'], C: ['TRHU2319043', '3-01-06'] },
    STSE_l: { A: ['SITU2509524', '9-07-06'], B: ['SITU2427766', '9-08-06'], C: ['TLLU3246967', '9-01-04'] },
    OBWH_d: { A: ['SPSU2022265', '5-07-08'], B: ['SPSU2026419', '5-08-08'], C: ['SPSU2021227', '5-01-04'] },
    OBWH_l: { A: ['SPSU2020869', '9-01-06'], B: ['SPSU2009242', '9-02-06'], C: ['SPSU2026390', '9-02-04'] },
  };
  //  갈래 → 끝났을 때 A·B·C 가 있어야 할 «누구의 계획 칸». 선적에서 맞교환보다 먼저 실은 컨은 실은 칸이 남는다.
  const AB = { A: 'B', B: 'A' }, SAME = { A: 'A', B: 'B' };
  const GOLD = { '1 ': AB, '2 ': AB, '2r ': AB, '4 ': AB, '7 ': { A: 'C', C: 'A' }, '15 ': { A: 'B', B: 'C', C: 'A' }, '16 ': AB, '17 ': AB,
    '18 ': SAME, '19 ': { d: AB, l: SAME }, '20 ': { d: AB, l: SAME }, '21 ': SAME, '22 ': SAME };
  const table = [];
  for (const name of Object.keys(FX).filter((k) => !k.startsWith('_'))) {
    const H = mk(name), x = pick(name);
    for (const [sn, fn] of Object.entries(SC)) {
      if (process.env.ONLY && !`${name} ${sn}`.includes(process.env.ONLY)) continue;
      //  선적 10번은 맞교환이 없는 갈래 — 맞교환이 없는 선적은 지금과 똑같이 두는 것이 지시라 재지 않는다.
      if (H.mode === 'loading' && sn.startsWith('10 ')) continue;
      H.reset(); H.saved = 0;
      try { H.measure('처음'); await fn(H, x); await H.run(); }
      catch (e) { ok(`${name} ${sn} — 던짐`, false, String(e && e.stack || e).slice(0, 400)); continue; }
      const m = H.max, worst = Object.entries(m).filter(([, v]) => v);
      table.push([name, sn, ['자리없음', '카드그림', '겹침', '빈칸', '미르카드', '저장카드', '남음'].map((k) => (m[k] === undefined ? '-' : m[k])).join('/')]);
      ok(`${name} ${sn} — 자리 없음·카드≠그림·겹침·빈칸·미르≠카드·저장≠카드·남음 0`, !worst.length, { worst: Object.fromEntries(worst), log: H.log.filter((r) => r[0] === '저장≠카드' || Object.values(r[1] || {}).some(Boolean)).slice(0, 3) });
      let g = GOLD[Object.keys(GOLD).find((k) => sn.startsWith(k))];
      if (g && g.d) g = H.mode === 'loading' ? g.l : g.d;
      if (g) {
        const s = H.look(), who = WHO[name], want = {}, got = {};
        for (const [k, at] of Object.entries(g)) {
          const cn = who[k][0], r = (H.db()[H.mode].records || {})[cn] || {};
          want[cn] = who[at][1];
          //  선적은 저장된 실자리, 양하는 카드와 그림(저장하는 자리가 없다)
          got[cn] = H.mode === 'loading' ? (r.bay_actual ? `${parseInt(r.bay_actual, 10)}-${r.row_actual}-${r.tier_actual}` : '') : (posOf(s.cards[cn]) === posOf(s.draw[cn]) ? posOf(s.cards[cn]) : `카드 ${posOf(s.cards[cn])} 그림 ${posOf(s.draw[cn])}`);
        }
        ok(`${name} ${sn} — 정답 자리 ${JSON.stringify(want)}`, Object.keys(want).every((c) => want[c] === got[c]) && Object.values(who).every(([c]) => H.cns.includes(c)), got);
      }
    }
  }
  if (process.env.TABLE) { console.log = cl; for (const r of table) console.log(r.join(' | ')); }

  if (!process.env.ONLY) {
    //  ── 지킬 것 — 맞교환에 안 든 컨 · 못 읽음 · 사람 자리 · MGN
    for (const name of ['STSE_l', 'OBWH_l']) {
      const H = mk(name), x = pick(name), other = H.cns.find((c) => ![x.A, x.B, x.C, x.C2].includes(c));
      const odd = { bay: '35', row: '02', tier: '02' };
      for (const sw of [false, true]) {   // 계획과 다른 records.bay 를 가진 컨 — 배에 맞교환이 있어도 그 컨이 안 들었으면 종전대로
        H.reset((v) => { Object.assign(v.loading.records[other], odd); }); if (sw) await F.fbAddSwapFix(H.K, x.A, x.B, ME);
        const s = H.look(); ok(`${name} 맞교환 ${sw ? '있는' : '없는'} 배 · 안 든 컨의 records.bay 는 카드에 그대로`, posOf(s.cards[other]) === '35-02-02' && posOf(s.mir[other]) === '35-02-02', [posOf(s.cards[other]), posOf(s.mir[other])]);
        await F.fbCompleteContainer(H.K, 'loading', other, ME, 'normal', '', '1호기'); await sleep(15);
        const r = H.db().loading.records[other]; ok(`${name} … 저장도 records.bay 그대로`, r.bay_actual === '35' && r.row_actual === '02' && r.tier_actual === '02' && r.bay === '35', r);
      }
      const rec = () => H.db().loading.records, done = (c) => !!(H.db().loading.completed || {})[c];
      H.reset(); await F.fbAddSwapFix(H.K, x.A, x.B, ME); global.__memfail = (p) => /swapFix$/.test(p);
      await F.fbCompleteContainer(H.K, 'loading', x.A, ME, 'normal', '', '1호기'); await sleep(25); global.__memfail = null;
      ok(`${name} 맞교환 줄을 못 읽음 — 완료는 저장 · 자리는 안 적음 · 알림`, done(x.A) && !(rec()[x.A] || {}).bay_actual && notices.some((t) => t.includes(x.A) && /자리는 적지 못했습니다/.test(t)), [rec()[x.A], notices]);
      H.reset((v) => { Object.assign(v.loading.records[x.A], { bay_assign: '35', row_assign: '02', tier_assign: '02', assign_by: ME }); }); global.__memfail = (p) => /swapFix$/.test(p);
      await F.fbCompleteContainer(H.K, 'loading', x.A, ME, 'normal', '', '1호기'); await sleep(25); global.__memfail = null;
      ok(`${name} 못 읽어도 사람이 정한 자리는 그대로 적는다`, rec()[x.A].bay_actual === '35' && !notices.some((t) => /적지 못했습니다/.test(t)), [rec()[x.A], notices]);
      H.reset((v) => { Object.assign(v.loading.records[x.A], { bay_assign: '35', row_assign: '02', tier_assign: '02', assign_by: ME }); }); await F.fbAddSwapFix(H.K, x.A, x.B, ME);
      let s = H.look(); await F.fbCompleteContainer(H.K, 'loading', x.A, ME, 'normal', '', '1호기'); await sleep(15);
      ok(`${name} 맞교환에 든 컨도 사람이 정한 자리가 이긴다`, posOf(s.cards[x.A]) === '35-02-02' && rec()[x.A].bay_actual === '35', [posOf(s.cards[x.A]), rec()[x.A]]);
      //  한쪽이 선적 EDI 에 없는 맞교환 — 자리가 상대에게 넘어간다(카드·저장이 같은 칸)
      const gone = 'ZZZU0000001';
      H.reset((v) => { v.loading.records[gone] = { cn: gone, l4: '0001', iso: H.E[x.A].iso, fe: 'E', pol: 'KRPTK', pod: H.E[x.A].pod }; }); await F.fbAddSwapFix(H.K, x.A, gone, ME);
      s = H.look(); const g = (cardsOf(H.K, s.v) || []).find((c) => c.cn === gone && c._mode === 'loading');
      await F.fbCompleteContainer(H.K, 'loading', gone, ME, 'normal', '', '1호기'); await sleep(15);
      const gr = rec()[gone];
      ok(`${name} EDI 에 없는 상대 — 카드 자리 = 저장 자리`, !!g && posOf(g) === posOf(H.E[x.A]) && `${parseInt(gr.bay_actual, 10)}-${gr.row_actual}-${gr.tier_actual}` === posOf(g), [g && posOf(g), gr]);
    }
    //  ── 실자료 STSE 2699E 4번 데크 — 02b ②: 맞교환을 풀고 다시 확인해도 원래 칸이 저장된다
    {
      const fx = FX._STSE_l4, K = fx.key, A = 'TIIU7614345', B = 'CAAU4838259';
      const H = mk('_STSE_l4'), at = (c) => { const r = H.db().loading.records[c] || {}; return r.bay_actual ? `${parseInt(r.bay_actual, 10)}-${r.row_actual}-${r.tier_actual}` : ''; };
      for (const un of [true, false]) {
        H.reset();
        await H.confirm([A]); await H.swap(A, B); await H.confirm([B]); await H.cancel(B); if (un) await H.unswap(); await H.confirm([B]);
        ok(`STSE 04번 데크 ${un ? '풀고' : '맞교환을 둔 채'} 다시 확인 — ${A} 4-02-84 · ${B} 4-03-84 저장`, at(A) === '4-02-84' && at(B) === '4-03-84' && posOf(H.look().cards[B]) === at(B) && !notices.some((t) => /적지 못했습니다/.test(t)), [at(A), at(B), posOf(H.look().cards[B]), notices]);
      }
      H.reset(); await H.confirm([A]); await H.swap(A, B); await H.confirm([B]);
      const rb = H.db().loading.records[B];
      ok('처음 계획(bay_orig)은 맞교환을 얹지 않은 칸 4-03-84', `${parseInt(rb.bay_orig, 10)}-${rb.row_orig}-${rb.tier_orig}` === '4-03-84', rb);
    }
    //  ── 실자료 MCSN 647N 44-01 데크 — 02b ①: MGN↔MFN 확정 뒤에도 다섯 칸에 한 대씩, MFN 은 터미널 자리 44-01-86
    {
      const F40 = JSON.parse(fs.readFileSync(path.join(HERE, 'tools/fixtures/mgnpick545_mcsn647n_1040.json'), 'utf8'));
      const K = 'MCSN_647N', MGN = 'MRKU5996799', MFN = 'MRKU3624581';
      const five = { MNBU4551303: '44-01-80', TLLU4741733: '44-01-82', MSKU9163832: '44-01-84', [MFN]: '44-01-86', MRKU6309372: '44-01-88' };
      const RealNow = Date.now, T = Math.max(...Object.values(F40.discharge.completed).map((w) => +(w && w.at) || 0)) + 3600000; Date.now = () => T;
      const at = (c) => { if (!c) return ''; const p = U.effectivePos(c); return p.bay ? `${String(p.bay).padStart(2, '0')}-${p.row}-${p.tier}` : ''; };
      //  한 층 다시 맞춤(5.06) — 사람이 01열 컨을 02열 칸에 찍어 열별 추정으로는 못 푸는 겹침·빈칸이 생긴 판
      const human = { MSKU9163832: { bay_actual: '44', row_actual: '02', tier_actual: '84', actual_by: ME, actual_at: T } };
      //  빈칸·겹침 0 의 잣대 — 맞교환 전 화면의 44번 데크 칸 모음
      const deckOf = (list) => list.filter((c) => String(c.bay) === '44' && +c.tier >= 80).map(at).sort();
      global.__memdb = { voyages: { [K]: clone(F40) } };
      let v00; F.fbSubscribeVoyages((x) => { v00 = x[K]; }); v00 = { ...v00, key: K };
      const slots0 = deckOf(U.swapSuspectRowsOf(drawOf(K, v00, 'discharge') || [], U.mfnSwapSuspectsOf(v00, null, T)));
      for (const [tag, a, b, edit, want] of [
        ['수석 확정', MGN, MFN, null, five], ['뒤집은 순서', MFN, MGN, null, five],
        ['한 층 다시 맞춤', MGN, MFN, human, { [MFN]: '44-01-86', MSKU9163832: '44-02-84' }],
      ]) {
        const v0 = clone(F40); v0.swapFix = { ['mgn_' + MGN]: { a, b, at: T, by: ME } }; Object.assign(v0.discharge.records[MGN], { mgn_pick: 'swap', mgn_pick_mfn: MFN });
        for (const [c, r] of Object.entries(edit || {})) v0.discharge.records[c] = { ...(v0.discharge.records[c] || { cn: c }), ...r };
        global.__memdb = { voyages: { [K]: v0 } };
        let v; F.fbSubscribeVoyages((x) => { v = x[K]; }); v = { ...v, key: K };
        const cards = (cardsOf(K, v) || []).filter((c) => c._mode === 'discharge'), draw = U.swapSuspectRowsOf(drawOf(K, v, 'discharge') || [], U.mfnSwapSuspectsOf(v, null, T)), mir = M.flattenVoyages({ [K]: v }).filter((c) => c._mode === 'discharge');
        const got = {};
        for (const [n2, list] of [['카드', cards], ['그림', draw], ['미르', mir]]) for (const [c, p] of Object.entries(want)) { const g = at(list.find((z) => z.cn === c)); if (g !== p) got[`${n2} ${c}`] = g; }
        const deck = deckOf(draw);
        ok(`MCSN 647N 44-01 ${tag} — 카드·그림·미르가 ${Object.entries(want).map(([c, p]) => c.slice(-4) + ' ' + p.slice(-2)).join(' · ')} · 데크 겹침·빈칸 0`, !Object.keys(got).length && slots0.length > 30 && new Set(slots0).size === slots0.length && deck.join() === slots0.join(), { got, n: deck.length, uniq: new Set(deck).size, n0: slots0.length, 빠짐: slots0.filter((x) => !deck.includes(x)), 더함: deck.filter((x) => !slots0.includes(x)) });
      }
      Date.now = RealNow;
    }
    //  MGN(목록·EDI) ↔ MFN(EDI 에 없음) 맞교환 확정 — 대수·그림
    for (const name of ['STSE_d', 'OBWH_d']) {
      const H = mk(name), x = pick(name), mfn = 'ZZZU0000001';
      for (const mgn of [x.A, x.C, x.C2]) {
        H.reset();
        const n0 = U.ptkDischargeUnitsOf(H.view()).set.size;
        await F.fbAddSwapFix(H.K, mgn, mfn, ME);
        H.db().discharge.records[mgn] = { ...H.db().discharge.records[mgn], mgn_pick: 'swap', mgn_pick_mfn: mfn };   // fbConfirmSwapPair 가 적는 모양
        const order = H.cns.filter((c) => c !== mgn).sort((a, b) => +H.E[b].tier - +H.E[a].tier || (H.E[a].row < H.E[b].row ? -1 : 1));
        const at = order.findIndex((c) => +H.E[c].tier < +H.E[mgn].tier); order.splice(at < 0 ? order.length : at, 0, mfn);
        for (const c of order) { await F.fbCompleteContainer(H.K, 'discharge', c, ME, 'normal', '', '1호기'); await sleep(2); }
        const v = H.view(), draw = (drawOf(H.K, v, 'discharge') || []).filter((c) => c.cn === mfn || H.cns.includes(c.cn)), at2 = draw.map(posOf).filter(Boolean);
        const units = U.ptkDischargeUnitsOf(v).set.size;
        ok(`${name} MGN ${mgn.slice(-4)}↔MFN 끝까지 — 그림 겹침 0 · MFN 이 MGN 칸 · 대수 = 목록 + MFN`, at2.length === new Set(at2).size && !!draw.find((c) => c.cn === mfn) && posOf(draw.find((c) => c.cn === mfn)) === posOf(H.E[mgn]) && units === n0 + 1, { at: draw.map((c) => c.cn.slice(-4) + ' ' + posOf(c)), n0, units });
      }
    }
  }
  console.log = cl; console.warn = cw; console.info = ci; console.error = ce;
  console.log(`[5.70-04 맞교환 자리] ${n - bad}/${n} 통과`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { process.stderr.write(String(e && e.stack || e) + '\n'); process.exit(1); });
