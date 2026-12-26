// 5.32 양하·선적 순서 한 벌 연막검사 — 선적 육상부터·포트 블록·위험물부터(양하·선적)·부류 조건 저장 칸. 실소스 guidedQueue·workOrder, 실자료 ATPR 2644W·NSFR 2623S 선적.
//   실자료 — ATPR 2644W 28장(도착항이 단으로 나뉨) · DJCF 0151N 2장(도착항이 로우로 나뉨, tools/fixtures/order532_djcf0151n.json — 2026-11-30 보관소 GET).
//   검수사 2026-11-30 «선적과 양하에서만 되는기능만 빼고 나머지는 둘다 적용되는것이라면 버튼 순서도 같게» · «포트별로 야적했는지 베이별로 야적했는지에 따라 순서대로 아니면 포트블럭대로가 적용될수 있습니다»
//   · «위험물은 일반적으로 따로 순서를 두지는 않습니다 … 야적장 상태에 따라 위험물을 모아서 선적할때도 있습니다».
'use strict';
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'); const path = require('path'); const os = require('os'); const { execSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.cwd());
let n = 0, bad = 0;
const ok = (name, cond, detail = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${detail ? ' — ' + String(detail).slice(0, 600) : ''}`); } };
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
try {
  const TMP = fs.mkdtempSync(path.join(fs.existsSync('/dev/shm/hometmp') ? '/dev/shm/hometmp' : os.tmpdir(), 'or532_'));
  const ent = path.join(TMP, 'e.mjs'), out = path.join(TMP, 'b.cjs');
  fs.writeFileSync(ent, `export { buildGuidedQueue } from "${ROOT}/src/guidedQueue.js"; export { findTwinCandidate } from "${ROOT}/src/twin.js"; export { guideTwinOf, isDgContainer, berthSideGuessOf } from "${ROOT}/src/utils.js"; export * from "${ROOT}/src/workOrder.js";`);
  const stub = './tools/stub_fbdb_mem.js';
  execSync(`npx esbuild "${ent}" --bundle --platform=node --format=cjs --outfile="${out}" --loader:.js=jsx --jsx=automatic --alias:firebase/app=${stub} --alias:firebase/database=${stub} --alias:firebase/storage=${stub} --log-level=error`, { cwd: ROOT, stdio: 'pipe' });
  const U = require(out);
  const gc = (b) => { const k = parseInt(b, 10); return k % 2 ? (k % 4 === 1 ? k + 1 : k - 1) : k; };
  const T = (c) => parseInt(c.tier, 10);
  const cnsOf = (q) => q.flatMap((cd) => [cd.main.cn, cd.twin && cd.twin.cn]).filter(Boolean).sort().join(',');
  const noFloat = (q) => { const top = new Map(); for (const cd of q) for (const c of [cd.main, cd.twin].filter(Boolean)) { const k = `${parseInt(c.bay, 10)}|${c.row}`; if ((top.get(k) || 0) > T(c)) return false; top.set(k, Math.max(top.get(k) || 0, T(c))); } return true; };

  //  ① 자료 — ATPR 2644W 선적 28베이(WEI·DLC 가 로우로 나뉨)
  const AT = JSON.parse(read('tools/fixtures/atpr_2644W_loading_plan.json'));
  const atAll = Object.values(AT.ediContainers).map((c) => ({ ...c, _mode: 'loading', _ptk: true }));
  const h28 = atAll.filter((c) => gc(c.bay) === 28);
  const ft = U.guideTwinOf((t, a, used) => U.findTwinCandidate(t, a, used, '', 'ATPR', h28));
  const q = (extra) => U.buildGuidedQueue({ containers: h28, mode: 'loading', evenRowsSeaSide: true, findTwin: ft, planAll: h28, ...extra });
  const qPod = q({ loadOrder: 'pod' }), qBlk = q({ loadOrder: 'block' }), qLand = q({ loadOrder: 'pod', rowFrom: 'land' });
  ok(`① 자료 — ATPR 2644W 28장 선적 ${h28.length}대 · 도착항 ${[...new Set(h28.map((c) => c.pod))].join('·')}`, h28.length > 20 && new Set(h28.map((c) => c.pod)).size >= 2);
  ok('① 기본(조건 없음)은 loadOrder pod 와 같다', JSON.stringify(q({}).map((x) => x.main.cn)) === JSON.stringify(qPod.map((x) => x.main.cn)));
  //  ② 포트 블록 — 같은 카드 · 허공 적재 없음 · 데크 한 베이 안에서 블록 번호가 줄지 않는다(블록 하나를 다 싣고 다음 블록)
  ok('② 포트 블록 — 같은 컨만 순서를 바꾼다', cnsOf(qBlk) === cnsOf(qPod));
  ok('② 포트 블록 — 같은 자리 아래 단보다 위 단이 먼저 나오지 않는다', noFloat(qBlk));
  ok('② 포트 블록 — 순서가 도착항 묶음과 다르다(블록 단위로 위 단까지)', qBlk.map((x) => x.main.cn).join() !== qPod.map((x) => x.main.cn).join());
  {
    //  ATPR 28베이는 도착항이 단으로 나뉜다(아래 WEI·위 DLC) — 포트 블록이 맞지 않는 장이다. 로우로 나뉜 장은 DJCF 0151N 2장(홀수 로우 VNSGN · 짝수 로우 KRPUS, 카토스 실적).
    const DJ = JSON.parse(read('tools/fixtures/order532_djcf0151n.json'));
    const dj = Object.values(DJ.ediContainers).map((c) => ({ ...c, _mode: 'loading', _ptk: true }));
    const ftd = U.guideTwinOf((t, a, used) => U.findTwinCandidate(t, a, used, '', 'DJCF', dj));
    const qb = U.buildGuidedQueue({ containers: dj, mode: 'loading', evenRowsSeaSide: false, findTwin: ftd, planAll: dj, loadOrder: 'block' });
    const qp = U.buildGuidedQueue({ containers: dj, mode: 'loading', evenRowsSeaSide: false, findTwin: ftd, planAll: dj, loadOrder: 'pod' });
    const sw = (qq, bay) => { const seq = qq.filter((cd) => T(cd.main) >= 80 && parseInt(cd.main.bay, 10) === bay).map((cd) => cd.main.pod); let k = 0; for (let i = 1; i < seq.length; i++) if (seq[i] !== seq[i - 1]) k += 1; return [k, seq.join(' ')]; };
    const [b1, s1] = sw(qb, 1), [p1] = sw(qp, 1);
    ok(`② 포트 블록 — DJCF 0151N 1베이 데크 도착항 바뀜 ${b1}번(블록 둘 — 도착항 묶음은 ${p1}번)`, b1 <= 1 && b1 <= p1, s1);
    ok('② 포트 블록 — DJCF 같은 컨 · 허공 적재 없음', cnsOf(qb) === cnsOf(qp) && noFloat(qb));
    globalThis.__DJ = { dj, ftd };
  }
  //  ③ 선적 육상부터 — 같은 카드 · 허공 적재 없음 · 첫 단 첫 로우가 반대쪽
  ok('③ 선적 육상부터 — 같은 컨만 · 허공 적재 없음', cnsOf(qLand) === cnsOf(qPod) && noFloat(qLand));
  ok(`③ 선적 육상부터 — 맨 앞이 해상부터와 다르다 (해상 ${qPod[0].main.row} · 육상 ${qLand[0].main.row})`, qPod[0].main.cn !== qLand[0].main.cn);
  //  ④ 위험물부터 — 판정 한 벌 · 실을 수 있는 위험물이 앞으로
  const { dj: nsAll } = globalThis.__DJ;
  const dgs = nsAll.filter((c) => U.isDgContainer(c));
  ok(`④ 위험물 판정 한 벌(utils.isDgContainer) — DJCF 0151N 2장 선적 위험물 ${dgs.length}대`, dgs.length > 0 && U.isDgContainer({ un: '1263' }) && U.isDgContainer({ imdg: '3' }) && !U.isDgContainer({ cn: 'X' }));
  {
    const hs = nsAll;
    const ftn = U.guideTwinOf((t, a, used) => U.findTwinCandidate(t, a, used, '', 'DJCF', hs));
    const base = { containers: hs, mode: 'loading', evenRowsSeaSide: false, findTwin: ftn, planAll: hs };
    const q0 = U.buildGuidedQueue(base), qd = U.buildGuidedQueue({ ...base, orderPrefs: ['DG'] });
    const firstDg = (qq) => qq.findIndex((cd) => U.isDgContainer(cd.main) || (cd.twin && U.isDgContainer(cd.twin)));
    ok(`④ 선적 위험물부터 — 첫 위험물 카드 ${firstDg(q0) + 1}번째 → ${firstDg(qd) + 1}번째 · 같은 컨 · 허공 적재 없음`, firstDg(qd) < firstDg(q0) && cnsOf(qd) === cnsOf(q0) && noFloat(qd));
    const hd = hs.map((c) => ({ ...c, _mode: 'discharge' }));
    const d0 = U.buildGuidedQueue({ ...base, containers: hd, mode: 'discharge', planAll: null }), dd = U.buildGuidedQueue({ ...base, containers: hd, mode: 'discharge', planAll: null, orderPrefs: ['DG'] });
    ok(`④ 양하 위험물부터 — 같은 자료를 양하로 보면 첫 위험물 카드 ${firstDg(d0) + 1}번째 → ${firstDg(dd) + 1}번째`, firstDg(dd) <= firstDg(d0) && cnsOf(dd) === cnsOf(d0));
  }
  //  ⑤ 저장 칸 · 모드 칸 분리
  const wo = U.workOrderOf({ workOrder: { '3호기': { rowFrom: 'sea', prefs: 'RF', loadRowFrom: 'land', loadPrefs: '20,DG', loadOrder: 'block' } } }, '3호기');
  ok('⑤ 읽기 — 양하 칸(해상부터·리퍼)과 선적 칸(육상부터·20→위험물·포트 블록)이 따로', JSON.stringify(U.modeOrderOf(wo, 'discharge')) === JSON.stringify({ rowFrom: 'sea', prefs: ['RF'], loadOrder: 'pod' }) && JSON.stringify(U.modeOrderOf(wo, 'loading')) === JSON.stringify({ rowFrom: 'land', prefs: ['20', 'DG'], loadOrder: 'block' }));
  ok('⑤ 문구 — 선적은 «육상부터 · 포트 블록 · 20부터 → 위험물부터»', U.workOrderText(wo, 'loading') === '육상부터 · 포트 블록 · 20부터 → 위험물부터' && U.workOrderText(wo) === '해상부터 · 리퍼부터');
  const rec = U.workOrderRecord(U.nextWorkOrder(wo, 'loading', { rowFrom: 'sea', prefs: [], loadOrder: 'pod' }), 1, 'x');
  ok('⑤ 선적만 기본으로 — 양하 칸은 남고 선적 칸(loadRowFrom·loadPrefs·loadOrder)은 없다', rec.rowFrom === 'sea' && rec.prefs === 'RF' && !('loadRowFrom' in rec) && !('loadPrefs' in rec) && !('loadOrder' in rec));
  ok('⑤ 모두 기본이면 칸을 지운다(isDefaultWorkOrder)', U.isDefaultWorkOrder(U.nextWorkOrder(U.workOrderOf({}, '1호기'), 'loading', { rowFrom: 'sea' })) && !U.isDefaultWorkOrder({ loadRowFrom: 'land' }));
  //  ⑥ 화면 — 두 모드 같은 단추(창 한 벌 · 위험물 칩 · 선적 묶음 셋 · 3번 연속 다르면 선적도 순서 바꾸기)
  const gw = read('src/components/GuidedWorkPanel.jsx');
  ok('⑥ 순서 창은 두 모드가 같은 함수(orderSheet) · 양하 전용 조건 없음', (gw.match(/orderOpen && orderSheet\(\)/g) || []).length >= 4 && !/mode === 'discharge' && orderOpen/.test(gw));
  ok('⑥ 3번 연속 다르면 선적도 [순서 바꾸기 ⚙]', /cancelLabel: '순서 바꾸기 ⚙'/.test(gw) && !/cancelLabel: mode === 'discharge' \? '순서 바꾸기 ⚙' : '수동으로'/.test(gw));
  ok('⑥ 부류 칩 순서 = ORDER_PREF_KEYS(풀·엠티·일반·리퍼·20·40·트윈·싱글·위험물)', U.ORDER_PREF_KEYS.join() === 'F,E,GEN,RF,20,40,TW,SG,DG' && U.ORDER_PREF_LABEL.DG === '위험물');
  //  5.32-01 접안 방향 — 묻기 전에 앱이 먼저 정한다(RZOR 좌현 · 나머지 우현), 화면은 정한 쪽을 내민다
  ok('5.32-01 접안 짐작 — RZOR 좌현 · 그 밖 우현 · 화면이 정한 방향을 내민다(data-gw-berth-guess)', U.berthSideGuessOf({ vsl: 'RZOR' }) === 'port' && U.berthSideGuessOf({}, 'PCSZ_2636E') === 'starboard' && U.berthSideGuessOf(null, 'RZOR_R132E') === 'port' && /data-gw-berth-guess=\{berthGuess\}/.test(gw) && /앱이 정한 방향/.test(gw));
  //  ⑦ 매뉴얼·기능 찾기
  ok('⑦ 매뉴얼(helpData) 5.32 · 기능 찾기(featureIndex) 선적 묶음·위험물부터', /5\.32 양하·선적 순서 한 벌/.test(read('src/data/helpData.js')) && /선적 묶음 — 도착항 묶음 · 로우 순서 · 포트 블록/.test(read('src/data/featureIndex.js')) && /'위험물부터'/.test(read('src/data/featureIndex.js')));
} catch (e) { bad += 1; console.log('  ✘ 실행 오류 — ' + (e && e.stack || e)); }
console.log(`5.32 양하·선적 순서 연막검사 ${n - bad}/${n}`);
process.exit(bad ? 1 : 0);
