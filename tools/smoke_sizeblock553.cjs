// 5.53 선적 순서 «크기 블록» 연막검사 — 실소스 guidedQueue·workOrder·twin, 실자료 STMJ 2680W 22번 데크 44대(터미널 실적 시각)·DPRT 2614N·PCSZ 2637E 선적(보관소 GET 사본 tools/fixtures/sizeblock553.json).
//   검수사 2026-12-13 15:12 «40피트를 해상쪽 세 로우 부터 4단까지 선적후에 20피트를 모두 순서대로 선적하고 마지막에 40피트를 선적하는 방식 이방식은 또 포트(목적지)마다 적용할수도 있습니다».
//   보는 것 — ① 22번 데크 크기 블록 결과가 터미널 실적 순서와 카드 단위로 같다 ② 육상부터면 블록 순서가 반대 ③ 카드를 하나씩 끝내며 큐를 다시 만들어도 순서가 안 흔들린다(planAll)
//            ④ 허공 적재 없음·같은 컨 ⑤ 짝 없는 20피트가 제 블록을 벗어나 앞으로 오지 않는다 ⑥ 기존 세 모드(도착항 묶음·로우 순서·포트 블록)는 598bef89(5.52-05) 결과와 같다 ⑦ 저장 칸·화면·미르·설명.
//   종전 결과 만들기 — 앞 판 소스 폴더를 ROOT 로 주고 --make-base 를 붙이면 tools/fixtures/sizeblock553_base.json 을 쓴다(git archive 598bef89 로 푼 폴더).
'use strict';
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'); const path = require('path'); const os = require('os'); const crypto = require('crypto'); const { execSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const MAKE_BASE = process.argv.includes('--make-base');
const FXF = path.join(__dirname, 'fixtures', 'sizeblock553.json'), BASEF = path.join(__dirname, 'fixtures', 'sizeblock553_base.json');
let n = 0, bad = 0;
const ok = (name, cond, detail = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${detail ? ' — ' + String(detail).slice(0, 900) : ''}`); } };
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
try {
  const TMP = fs.mkdtempSync(path.join(fs.existsSync('/dev/shm/hometmp') ? '/dev/shm/hometmp' : os.tmpdir(), 'sb553_'));
  const ent = path.join(TMP, 'e.mjs'), out = path.join(TMP, 'b.cjs');
  fs.writeFileSync(ent, `export { buildGuidedQueue } from "${ROOT}/src/guidedQueue.js"; export { findTwinCandidate, getBayPairs } from "${ROOT}/src/twin.js"; export { guideTwinOf, berthSideOf } from "${ROOT}/src/utils.js"; export { bayGroupCenter } from "${ROOT}/src/swapGrade.js"; export * from "${ROOT}/src/workOrder.js";`);
  const stub = path.join(__dirname, 'stub_fbdb_mem.js');
  const esb = fs.existsSync(path.join(ROOT, 'node_modules/.bin/esbuild')) ? path.join(ROOT, 'node_modules/.bin/esbuild') : path.join(__dirname, '../node_modules/.bin/esbuild');
  execSync(`"${esb}" "${ent}" --bundle --platform=node --format=cjs --outfile="${out}" --loader:.js=jsx --jsx=automatic --alias:firebase/app=${stub} --alias:firebase/database=${stub} --alias:firebase/storage=${stub} --log-level=error`, { cwd: ROOT, stdio: 'pipe' });
  const U = require(out);
  const FX = JSON.parse(fs.readFileSync(FXF, 'utf8'));
  const T = (c) => parseInt(c.tier, 10), deckOf = (c) => T(c) >= 80;
  const is40 = (c) => /^4|^L/.test(String(c.iso || ''));
  const H = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 16);
  const sig = (q) => q.map((cd) => cd.main.cn + (cd.twin ? '+' + cd.twin.cn : '')).join(',');
  const cnsOf = (q) => q.flatMap((cd) => [cd.main.cn, cd.twin && cd.twin.cn]).filter(Boolean).sort().join(',');
  const rt = (cd) => `${cd.main.row}-${cd.main.tier}`;

  //  배 한 척 — 화면과 같은 재료(전체 계획 planAll · 짝 사전 getBayPairs · 접안 berthSideOf · 트윈 guideTwinOf(findTwinCandidate))
  const shipOf = (key) => {
    const S = FX[key];
    const vsl = (S.info && S.info.vsl) || String(S.key || key).split('_')[0].toUpperCase();
    const all = Object.values(S.edi).map((c) => ({ ...c, _mode: 'loading', _ptk: true }));
    const pairs = U.getBayPairs(all, '', vsl);
    const even = U.berthSideOf(S.info) === 'starboard';
    const center = (b) => U.bayGroupCenter(String(b), pairs);
    const groups = [...new Set(all.filter((c) => c.bay && c.tier).map((c) => `${center(c.bay)}|${deckOf(c) ? 'd' : 'h'}`))].sort();
    const targetsOf = (g, pool = all) => pool.filter((c) => c.bay && c.tier && `${center(c.bay)}|${deckOf(c) ? 'd' : 'h'}` === g);
    const build = (targets, opt = {}, remAll = all) => U.buildGuidedQueue({ containers: targets, mode: 'loading', evenRowsSeaSide: even, findTwin: U.guideTwinOf((t, a, used) => U.findTwinCandidate(t, a, used, '', vsl, remAll)), planAll: all, bayPairs: pairs, ...opt });
    return { key, vsl, all, pairs, even, center, groups, targetsOf, build };
  };
  const SHIPS = ['stmj', 'dprt', 'pcsz'].map(shipOf);
  const OLD = ['pod', 'row', 'block'], DIRS = ['sea', 'land'];

  //  종전 세 모드 결과(해시) — 장(짝 베이 묶음)·단마다
  const baseOf = () => {
    const b = {};
    for (const s of SHIPS) for (const g of s.groups) for (const lo of OLD) for (const rf of DIRS) b[`${s.key}|${g}|${lo}|${rf}`] = H(sig(s.build(s.targetsOf(g), { loadOrder: lo, rowFrom: rf })));
    return b;
  };
  if (MAKE_BASE) {
    const b = baseOf();
    fs.writeFileSync(BASEF, JSON.stringify({ _자료: `종전 세 모드 선적 큐 해시 — 소스 ${ROOT} (5.52-05 598bef89) · 장·단 × 도착항 묶음·로우 순서·포트 블록 × 해상부터·육상부터`, base: b }, null, 0));
    console.log(`종전 결과 ${Object.keys(b).length}건 → ${BASEF}`);
    process.exit(0);
  }

  //  ① 자료 — STMJ 2680W 22번 장 데크(21·22·23) 44대 = 검수사 확인 실례
  const ST = SHIPS[0];
  const d22 = ST.targetsOf('22|d');
  const real = FX.deck22.slice().sort((a, b) => a.tat - b.tat);
  ok(`① 자료 — STMJ 22번 장 데크 ${d22.length}대 · 짝 21↔${ST.pairs['21']} · 접안 ${FX.stmj.info.berthSide}(홀수 로우 해상쪽) · 실적 44대와 같은 컨`, d22.length === 44 && ST.pairs['21'] === '23' && !ST.even && d22.map((c) => c.cn).sort().join() === real.map((c) => c.cn).sort().join());
  //  실적 순서를 카드로 — 같은 로우·단의 21·23 이 잇달아 실리면 트윈 카드 하나
  const realCards = [];
  for (let i = 0; i < real.length; i++) {
    const c = real[i], nx = real[i + 1];
    if (!is40(c) && nx && !is40(nx) && nx.row === c.row && nx.tier === c.tier && nx.bay !== c.bay) { realCards.push(`${c.row}-${c.tier}`); i += 1; }
    else realCards.push(`${c.row}-${c.tier}`);
  }
  ok(`① 실적 카드 ${realCards.length}장(40피트 20 + 트윈 12)`, realCards.length === 32);

  //  ② 크기 블록 · 해상부터(선적 기본) — 실적과 카드 단위로 같다
  const qS = ST.build(d22, { loadOrder: 'size' });
  const appS = qS.map(rt);
  console.log('    크기 블록 해상부터 —', appS.join(' '));
  ok('② 크기 블록 해상부터 — 32장이 터미널 실적 순서와 같다', appS.join() === realCards.join(), `실적 ${realCards.join(' ')}`);
  ok('② 20피트 24대가 전부 트윈 카드 12장(21·23 짝, 앱 findTwin 경로)', qS.filter((cd) => cd.twin).length === 12 && qS.filter((cd) => cd.twin).every((cd) => [cd.main.bay, cd.twin.bay].sort().join() === '21,23' && cd.main.row === cd.twin.row && cd.main.tier === cd.twin.tier));
  ok('② 같은 컨 44대', cnsOf(qS) === d22.map((c) => c.cn).sort().join());

  //  ③ 육상부터 — 블록 순서가 반대(육상 40 → 20 → 해상 40), 블록 안은 단마다 육상→해상 로우
  const LAND = ['08', '06', '04', '02', '00', '01', '03', '05', '07'];
  const runs = []; for (const c of realCards) { const sz = ['01', '00', '02'].includes(c.split('-')[0]) ? '20' : c.split('-')[0] % 2 ? '40s' : '40l'; if (!runs.length || runs[runs.length - 1].k !== sz) runs.push({ k: sz, cs: [] }); runs[runs.length - 1].cs.push(c); }
  const expLand = runs.slice().reverse().flatMap((r) => r.cs.slice().sort((a, b) => (a.split('-')[1] - b.split('-')[1]) || (LAND.indexOf(a.split('-')[0]) - LAND.indexOf(b.split('-')[0]))));
  const qL = ST.build(d22, { loadOrder: 'size', rowFrom: 'land' });
  const appL = qL.map(rt);
  console.log('    크기 블록 육상부터 —', appL.join(' '));
  ok(`③ 크기 블록 육상부터 — 블록 ${runs.map((r) => r.k).join('→')} 이 ${runs.slice().reverse().map((r) => r.k).join('→')} 로 뒤집힌다`, runs.length === 3 && appL.join() === expLand.join(), `기대 ${expLand.join(' ')}`);

  //  ④ 하나씩 끝내며 다시 만들어도 같은 순서(남은 컨만 넣고 planAll 은 전체 계획 — 화면과 같은 호출)
  const walk = (s, targets, opt) => {
    let rem = targets.slice(); const done = new Set(); const seq = [];
    for (let k = 0; k < 400 && rem.length; k++) {
      const q = s.build(rem, opt, s.all.filter((c) => !done.has(c.cn)));
      if (!q.length) break;
      const cd = q[0]; seq.push(cd);
      for (const c of [cd.main, cd.twin].filter(Boolean)) done.add(c.cn);
      rem = rem.filter((c) => !done.has(c.cn));
    }
    return seq;
  };
  ok('④ 22번 데크 해상부터 — 한 장씩 끝내며 다시 만든 맨 앞 카드 순서 = 처음 큐', sig(walk(ST, d22, { loadOrder: 'size' })) === sig(qS));
  ok('④ 22번 데크 육상부터 — 같음', sig(walk(ST, d22, { loadOrder: 'size', rowFrom: 'land' })) === sig(qL));

  //  ⑤ 허공 적재 없음 — 같은 단(데크·홀드)·같은 로우에서 같은 베이 또는 한쪽이 40피트 베이(짝수)면 같은 열이다
  const floatAt = (q) => {
    const seen = [];
    for (const cd of q) {
      for (const c of [cd.main, cd.twin].filter(Boolean)) {
        const under = q.flatMap((o) => [o.main, o.twin].filter(Boolean)).filter((o) => o !== c && o.row === c.row && deckOf(o) === deckOf(c) && T(o) < T(c)
          && (parseInt(o.bay, 10) === parseInt(c.bay, 10) || (Math.abs(parseInt(o.bay, 10) - parseInt(c.bay, 10)) <= 1 && (parseInt(o.bay, 10) % 2 === 0 || parseInt(c.bay, 10) % 2 === 0))));
        for (const u of under) if (!seen.includes(u.cn)) return `${c.bay}-${c.row}-${c.tier} 가 ${u.bay}-${u.row}-${u.tier} 보다 먼저`;
      }
      for (const c of [cd.main, cd.twin].filter(Boolean)) seen.push(c.cn);
    }
    return '';
  };
  //  블록 번호 잣대(연막 쪽 따로 계산) — 장·단마다 로우 주인 = TEU(40피트 2 · 20피트 1)가 가장 많은 «규격|도착항»(같으면 낮은 단·이름 순), 로우 방향대로 늘어놓아 주인이 같은 이웃 로우를 한 블록.
  const blockIdOf = (s, g, rf) => {
    const rows = {}, low = {};
    for (const c of s.targetsOf(g)) { const k = `${is40(c) ? '40' : '20'}|${c.pod || ''}`; (rows[c.row] ||= {})[k] = (rows[c.row][k] || 0) + (is40(c) ? 2 : 1); low[k] = Math.min(low[k] ?? 999, T(c)); }
    const seaFirst = (r) => { const x = parseInt(r, 10); if (x === 0) return 1000; return (s.even ? x % 2 === 0 : x % 2 === 1) ? 1000 - x : 1000 + x; };
    const rank = (r) => (rf === 'land' ? -seaFirst(r) : seaFirst(r));
    const order = Object.keys(rows).sort((a, b) => rank(a) - rank(b));
    const id = {}; let cur = -1, last = null;
    for (const r of order) { const m = rows[r]; const o = Object.keys(m).sort((x, y) => (m[y] - m[x]) || (low[x] - low[y]) || (x < y ? -1 : 1))[0]; if (o !== last) { cur += 1; last = o; } id[r] = cur; }
    return id;
  };
  //  홀드 짝 없는 20피트(card.single — 5.32 시험에서 «현장은 홀드 20싱글을 먼저» 로 남긴 단계)는 모든 모드에서 맨 앞 단계라 블록 잣대에서 빼고, 맨 앞에만 있는지 따로 본다.
  const blocksUp = (q, id) => { let m = -1; const k = q.findIndex((cd) => !cd.single); if (k >= 0 && q.slice(k).some((cd) => cd.single)) return false; for (const cd of q) { if (cd.single) continue; const b = id[cd.main.row]; if (b < m) return false; m = b; } return true; };
  {
    let cases = 0, fl = [], diffSet = [], unstable = [], notUp = [];
    for (const s of SHIPS) for (const g of s.groups) for (const rf of DIRS) {
      const tg = s.targetsOf(g); cases += 1;
      const q = s.build(tg, { loadOrder: 'size', rowFrom: rf });
      const f = floatAt(q); if (f) fl.push(`${s.key} ${g} ${rf} ${f}`);
      if (cnsOf(q) !== cnsOf(s.build(tg, { loadOrder: 'pod', rowFrom: rf }))) diffSet.push(`${s.key} ${g} ${rf}`);
      const id = blockIdOf(s, g, rf);
      if (!blocksUp(q, id)) notUp.push(`${s.key} ${g} ${rf}`);
      if (tg.length <= 120 && !blocksUp(walk(s, tg, { loadOrder: 'size', rowFrom: rf }), id)) unstable.push(`${s.key} ${g} ${rf}`);
    }
    ok('⑤ 크기 블록 큐는 블록 하나를 다 싣고 다음 블록(연막 쪽 잣대로 블록 번호가 줄지 않는다 · 홀드 20싱글은 종전대로 맨 앞 단계)', !notUp.length, notUp.slice(0, 5).join(' | '));
    ok(`⑤ 세 배 장·단 ${cases}건(해상·육상) 크기 블록 — 허공 적재 0`, !fl.length, fl.slice(0, 5).join(' | '));
    ok('⑤ 같은 컨만 순서를 바꾼다(도착항 묶음과 같은 컨)', !diffSet.length, diffSet.slice(0, 5).join(' | '));
    //  카드 단위 같음은 22번 데크(위 ④)로 본다. 다른 장은 트윈 짝이 남은 컨에 따라 다시 잡히는 일(엠티 가상 짝 orphanTwinMate)이 종전 모드에도 있어 블록 단위로 본다.
    ok('④ 세 배 장·단 전부 — 하나씩 끝내며 다시 만들어도 블록이 흔들리지 않는다(블록 번호가 줄지 않는다)', !unstable.length, unstable.slice(0, 5).join(' | '));
  }
  //  ⑥ «포트마다» — 도착항이 둘 이상인 장에서 크기 블록은 같은 크기라도 도착항이 바뀌면 블록이 갈린다(로우 주인 = 규격+도착항)
  {
    const multi = [];
    for (const s of SHIPS) for (const g of s.groups) { const tg = s.targetsOf(g); const pods = new Set(tg.map((c) => c.pod)); if (pods.size > 1 && tg.length >= 10) multi.push([s, g, tg]); }
    let sw = 0, swPod = 0;
    for (const [s, g, tg] of multi) {
      const changes = (q) => { let k = 0; for (let i = 1; i < q.length; i++) if (q[i].main.pod !== q[i - 1].main.pod) k += 1; return k; };
      sw += changes(s.build(tg, { loadOrder: 'size' })); swPod += changes(s.build(tg, { loadOrder: 'block' }));
    }
    ok(`⑥ (참고) 도착항이 둘 이상인 장 ${multi.length}건 — 크기 블록 도착항 바뀜 ${sw}번 · 포트 블록 ${swPod}번(블록 단위는 위 ⑤ 잣대가 본다)`, multi.length > 0);
  }
  //  ⑦ 짝 없는 20피트(실자료에서 23-00-82 한 대를 빼서 21-00-82 를 싱글로) — 크기 블록에선 제 블록(20피트) 자리를 지킨다
  {
    const cut = d22.filter((c) => c.cn !== 'SEKU1593780');
    const allCut = ST.all.filter((c) => c.cn !== 'SEKU1593780');
    const qx = U.buildGuidedQueue({ containers: cut, mode: 'loading', evenRowsSeaSide: false, findTwin: U.guideTwinOf((t, a, used) => U.findTwinCandidate(t, a, used, '', 'STMJ', allCut)), planAll: allCut, bayPairs: ST.pairs, loadOrder: 'size' });
    const i = qx.findIndex((cd) => cd.main.cn === 'SEKU1730692');
    const qpx = U.buildGuidedQueue({ containers: cut, mode: 'loading', evenRowsSeaSide: false, findTwin: U.guideTwinOf((t, a, used) => U.findTwinCandidate(t, a, used, '', 'STMJ', allCut)), planAll: allCut, bayPairs: ST.pairs, loadOrder: 'pod' });
    const ip = qpx.findIndex((cd) => cd.main.cn === 'SEKU1730692');
    //  20싱글 먼저(1.57)는 블록 안에서 그대로 — 20피트 블록 맨 앞(11번째). 해상 40피트 블록(10장)을 넘지 않는다. 도착항 묶음은 종전대로 맨 앞(${ip + 1}번째).
    ok(`⑦ 싱글 21-00-82 가 ${i + 1}번째(도착항 묶음은 ${ip + 1}번째) — 해상 40피트 블록 10장 뒤, 20피트 블록 맨 앞 · 나머지 카드 순서는 실적 그대로`, i === 10 && !qx[i].twin && qx.filter((cd) => cd.main.cn !== 'SEKU1730692').map(rt).join() === realCards.filter((c) => c !== '00-82').join() && ip === 0);
  }
  //  ⑧ 기존 세 모드 — 5.52-05 결과와 같다
  {
    const B = JSON.parse(fs.readFileSync(BASEF, 'utf8')).base;
    const now = baseOf();
    const keys = Object.keys(B), diff = keys.filter((k) => now[k] !== B[k]);
    ok(`⑧ 도착항 묶음·로우 순서·포트 블록 × 해상·육상 — 세 배(STMJ·DPRT·PCSZ) 장·단 ${keys.length}건 5.52-05 결과와 같음`, keys.length > 100 && !diff.length && Object.keys(now).length === keys.length, diff.slice(0, 6).join(' | '));
    const q0 = ST.build(d22, {}), qp = ST.build(d22, { loadOrder: 'pod' });
    ok('⑧ loadOrder 를 안 주면 도착항 묶음과 같다 · 모르는 값도 도착항 묶음', sig(q0) === sig(qp) && sig(ST.build(d22, { loadOrder: 'xyz' })) === sig(qp));
    console.log('    (참고) 22번 데크 도착항 묶음 —', qp.map(rt).join(' '));
    console.log('    (참고) 22번 데크 포트 블록 —', ST.build(d22, { loadOrder: 'block' }).map(rt).join(' '));
  }
  //  ⑨ 저장 칸 — 읽기·쓰기·기본 판정·문구
  {
    const wo = U.workOrderOf({ workOrder: { '4호기': { rowFrom: 'land', prefs: '', loadOrder: 'size' } } }, '4호기');
    ok('⑨ 읽기 — workOrderOf·modeOrderOf 가 size 를 그대로 · 모르는 값은 pod', wo.loadOrder === 'size' && U.modeOrderOf(wo, 'loading').loadOrder === 'size' && U.modeOrderOf(wo, 'discharge').loadOrder === 'pod' && U.workOrderOf({ workOrder: { '4호기': { loadOrder: 'zz' } } }, '4호기').loadOrder === 'pod');
    const rec = U.workOrderRecord(U.nextWorkOrder(U.workOrderOf({}, '4호기'), 'loading', { loadOrder: 'size' }), 1, 'x');
    ok('⑨ 쓰기 — workOrderRecord 가 loadOrder size 를 적는다 · 기본 아님', rec.loadOrder === 'size' && !U.isDefaultWorkOrder({ loadOrder: 'size' }) && U.isDefaultWorkOrder({ loadOrder: 'pod' }));
    ok('⑨ 이름·문구 — «크기 블록» · «해상부터 · 크기 블록» · 키 넷', U.LOAD_ORDER_LABEL.size === '크기 블록' && U.workOrderText({ loadOrder: 'size' }, 'loading') === '해상부터 · 크기 블록' && JSON.stringify(U.LOAD_ORDER_KEYS) === '["pod","row","block","size"]');
  }
  //  ⑩ 화면·미르·설명
  {
    const gw = read('src/components/GuidedWorkPanel.jsx'), mir = read('src/mir.js');
    ok('⑩ 순서 창 묶음 줄 — 단추 넷(LOAD_ORDER_KEYS) · 작은 톱니 칩 약자 «크기»', /LOAD_ORDER_KEYS\.map\(\(k\) => \(\s*<button key=\{k\} onClick=\{\(\) => pickLoadOrder\(k\)\} data-gw-loadorder-pick=\{k\}/.test(gw) && /LO_SHORT = \{ pod: '', row: '로우', block: '블록', size: '크기' \}/.test(gw));
    ok('⑩ 창 아래 설명 줄에 크기 블록', /크기 블록 = [^<]*20·40/.test(gw));
    ok('⑩ 화면 큐·미르가 짝 사전(bayPairs)을 넘긴다', /bayPairs,\s+\/\/ 5\.53/.test(gw) && /bayPairs: pairs,\s+\/\/ 5\.53/.test(mir) && /loadOrder: mo\.loadOrder,/.test(mir));
    ok('⑩ 매뉴얼(helpData)·기능 찾기(featureIndex)에 크기 블록', /5\.53 선적 순서 «크기 블록»/.test(read('src/data/helpData.js')) && /선적 묶음 — 도착항 묶음 · 로우 순서 · 포트 블록 · 크기 블록/.test(read('src/data/featureIndex.js')));
    ok('⑩ 판 — TallyOne 5.53', /export const APP_VERSION = 'TallyOne 5\.53'/.test(read('src/utils.js')));
  }
} catch (e) { bad += 1; console.log('  ✘ 실행 오류 — ' + (e && e.stack || e)); }
console.log(`5.53 크기 블록 연막검사 ${n - bad}/${n}`);
process.exit(bad ? 1 : 0);
