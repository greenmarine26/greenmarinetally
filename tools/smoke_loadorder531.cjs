// 5.31 선적 순서 고르기 연막검사 — «도착항 묶음»(기본, 3.72-01) ⇄ «로우 순서»(같은 단은 로우대로). 실소스 guidedQueue·workOrder·firebase·mir·GuidedWorkPanel.
//   검수사 2026-11-29 11:10 «아무리 바꿔도 순서대로가 안됨»(사진 — NSFR 2623S 16번 데크 82단, 현장 09→07→05→03 인데 앱은 09 다음 03) → «여러모드로 놓아주면 됩니다».
//   자료 = tools/fixtures/loadorder531_nsfr.json(NSFR 2623S 선적 계획 125대 실측 GET · 완료는 11:09:40 5943(16-09-82)까지 38대).
'use strict';
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'); const path = require('path'); const os = require('os'); const { execSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.cwd());
let n = 0, bad = 0;
const ok = (name, cond, detail = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${detail ? ' — ' + String(detail).slice(0, 600) : ''}`); } };
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
try {
  const TMP = fs.mkdtempSync(path.join(fs.existsSync('/dev/shm/hometmp') ? '/dev/shm/hometmp' : os.tmpdir(), 'lo531_'));
  const ent = path.join(TMP, 'e.mjs'), out = path.join(TMP, 'b.cjs');
  fs.writeFileSync(ent, `export { buildGuidedQueue } from "${ROOT}/src/guidedQueue.js"; export { findTwinCandidate } from "${ROOT}/src/twin.js"; export { guideTwinOf } from "${ROOT}/src/utils.js"; export { workOrderOf, LOAD_ORDER_LABEL, LOAD_ORDER_KEYS, workOrderRecord, nextWorkOrder, modeOrderOf } from "${ROOT}/src/workOrder.js";`);
  const stub = './tools/stub_fbdb_mem.js';
  execSync(`npx esbuild "${ent}" --bundle --platform=node --format=cjs --outfile="${out}" --loader:.js=jsx --jsx=automatic --alias:firebase/app=${stub} --alias:firebase/database=${stub} --alias:firebase/storage=${stub} --log-level=error`, { cwd: ROOT, stdio: 'pipe' });
  const U = require(out);
  const FX = JSON.parse(read('tools/fixtures/loadorder531_nsfr.json'));
  const all = Object.values(FX.loading.ediContainers).map((c) => ({ ...c, _mode: 'loading', _ptk: true }));
  const done = new Set(Object.keys(FX.loading.completed));
  const gc = (b) => { const k = parseInt(b, 10); return k % 2 ? (k % 4 === 1 ? k + 1 : k - 1) : k; };
  const rem = all.filter((c) => !done.has(c.cn) && gc(c.bay) === 16 && parseInt(c.tier, 10) >= 80);
  const q = (lo) => U.buildGuidedQueue({ containers: rem, mode: 'loading', evenRowsSeaSide: FX.info.berthSide === 'starboard', findTwin: U.guideTwinOf((t, a, used) => U.findTwinCandidate(t, a, used, '', 'NSFR', rem)), planAll: all.filter((c) => gc(c.bay) === 16), loadOrder: lo });
  const s = (qq) => qq.slice(0, 6).map((cd) => `${cd.main.cn.slice(-4)}@${parseInt(cd.main.bay, 10)}-${cd.main.row}-${cd.main.tier}${cd.twin ? '+' + cd.twin.cn.slice(-4) : ''}`).join(' ');
  const qp = q('pod'), qr = q('row'), qd = q(undefined);
  ok(`① 자료 — 16장 데크 남은 컨 ${rem.length}대 · 5943(16-09-82) 완료`, done.has('TLLU8905943') && rem.length > 10);
  ok(`① 기본(도착항 묶음) — 종전 그대로 하이퐁 묶음 먼저: ${s(qp)}`, qp[0] && qp[0].main.pod === 'VNHPH', s(qp));
  ok('① loadOrder 를 안 주면 기본(도착항 묶음)과 같다', s(qd) === s(qp));
  ok(`① 로우 순서 — 82단을 현장처럼 07 → 05 → 03 (3481 → 0842 → 3855): ${s(qr)}`, /^3481@16-07-82/.test(s(qr)) && qr[1] && qr[1].main.cn.endsWith('0842') && qr[2] && qr[2].main.cn.endsWith('3855'), s(qr));
  ok('① 로우 순서 — 같은 단이 다 끝나기 전에 위 단(84)이 나오지 않는다', (() => { const t = qr.map((cd) => parseInt(cd.main.tier, 10)); return t.every((x, i) => i === 0 || x >= t[i - 1]); })(), qr.map((cd) => cd.main.tier).join());
  //  workOrder — 저장 칸
  ok('② workOrderOf — loadOrder 기본 pod · 호기 칸에 row 면 row · 양하 조건은 그대로', U.workOrderOf({}, '2호기').loadOrder === 'pod' && U.workOrderOf({ workOrder: { '2호기': { rowFrom: 'sea', prefs: 'RF', loadOrder: 'row' } } }, '2호기').loadOrder === 'row' && U.workOrderOf({ workOrder: { '2호기': { rowFrom: 'sea', prefs: 'RF', loadOrder: 'row' } } }, '2호기').rowFrom === 'sea' && U.LOAD_ORDER_LABEL.row === '로우 순서');
  const fb = read('src/firebase.js'), gw = read('src/components/GuidedWorkPanel.jsx'), mir = read('src/mir.js');
  //  ★ 5.32 — 저장 칸은 workOrderRecord 한 벌(fbSetWorkOrder 가 부른다) · 모드 칸만 바꾸는 nextWorkOrder · 화면·미르 같은 modeOrderOf
  const R0 = (o) => U.workOrderRecord(o, 1, 'x');
  ok('② 저장 칸 — loadOrder row·block 은 적고 기본(pod)은 칸을 두지 않는다 · fbSetWorkOrder 가 workOrderRecord 를 쓴다', R0({ rowFrom: 'land', prefs: [], loadOrder: 'row' }).loadOrder === 'row' && R0({ rowFrom: 'land', prefs: [], loadOrder: 'block' }).loadOrder === 'block' && !('loadOrder' in R0({ rowFrom: 'land', prefs: [], loadOrder: 'pod' })) && /const rec = workOrderRecord\(order, Date\.now\(\), by\)/.test(fb));
  const wo0 = U.workOrderOf({ workOrder: { '2호기': { rowFrom: 'land', prefs: '', loadOrder: 'row' } } }, '2호기');
  const nx = U.nextWorkOrder(wo0, 'discharge', { rowFrom: 'sea', prefs: ['RF'] });
  ok('② 양하 순서를 바꿔도(pickRow·pickPref) 선적 순서를 지우지 않는다', nx.loadOrder === 'row' && nx.rowFrom === 'sea' && nx.loadRowFrom === 'sea' && /saveWorkOrder\(nextWorkOrder\(b, mode, \{ rowFrom: r \}\)\)/.test(gw) && /saveWorkOrder\(nextWorkOrder\(b, mode, \{ prefs: togglePref\(modeOrderOf\(b, mode\)\.prefs, k\) \}\)\)/.test(gw) && /const b = woBase\(\)/.test(gw));
  ok('② 화면 큐·미르가 같은 loadOrder 를 쓴다(한 벌)', /loadOrder: mode === 'loading' \? mo\.loadOrder : 'pod', \/\/ 5\.31/.test(gw) && /loadOrder: mo\.loadOrder,\s+\/\/ 5\.31/.test(mir) && /bayFirst, mo\.loadOrder\]\);/.test(gw) && U.modeOrderOf(wo0, 'loading').loadOrder === 'row');
  ok('② 5.32 단추 자리 — 위 설정 줄(data-gw-order-btn) · 작업 화면 한 줄(data-gw-order-row) · 베이모드 한 줄(data-gw-mini-order) 은 양하·선적 같은 것 · 선적 묶음은 순서 창 안(data-gw-loadorder-row · 5.53 네 가지 LOAD_ORDER_KEYS)', /data-gw-order-btn=\{mode\}/.test(gw) && /data-gw-order-row=\{mode\}/.test(gw) && /data-gw-mini-order=\{mode\}/.test(gw) && /data-gw-loadorder-row="1"/.test(gw) && /LOAD_ORDER_KEYS\.map/.test(gw) && JSON.stringify(U.LOAD_ORDER_KEYS) === '["pod","row","block","size"]' && !/data-gw-mini-loadorder/.test(gw) && !/mode === 'discharge' && !hideOrder/.test(gw));
} catch (e) { bad += 1; console.log('  ✘ 실행 오류 — ' + (e && e.stack || e)); }
console.log(`5.31 선적 순서 연막검사 ${n - bad}/${n}`);
process.exit(bad ? 1 : 0);
