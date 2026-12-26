// 5.31-02 연막검사 — 앱 리스트 올리기의 타항분 거르기(listOtherPortDrops)와 ⚡ 지금 처리 항차 고르기. 실소스 utils·HomePage.
//   검수사 2026-11-29 19:04 «리스트를 첨부해서 넣었더니 다른 터미널까지 읽어 들입니다» — KKLC 2611N 828대(평택 170 · 인천 419 · 광양 152 · 부산 71 · 필리핀 16).
//   자료 = tools/fixtures/listdrop53102_kklc.json(KKLC 2611N 양하 records 828 · EDI 170 실측 GET, 컨번호·POD·POL 만).
'use strict';
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'); const path = require('path'); const os = require('os'); const { execSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.cwd());
let n = 0, bad = 0;
const ok = (name, cond, detail = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${detail ? ' — ' + String(detail).slice(0, 600) : ''}`); } };
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
try {
  const TMP = fs.mkdtempSync(path.join(fs.existsSync('/dev/shm/hometmp') ? '/dev/shm/hometmp' : os.tmpdir(), 'ld53102_'));
  const ent = path.join(TMP, 'e.mjs'), out = path.join(TMP, 'b.cjs');
  fs.writeFileSync(ent, `export { listOtherPortDrops, isOppositeDirRecord, dropOtherPortRecords, ptkDischargeUnitsOf, restoreStaleRawEdi } from "${ROOT}/src/utils.js";`);
  const stub = './tools/stub_fbdb_mem.js';
  execSync(`npx esbuild "${ent}" --bundle --platform=node --format=cjs --outfile="${out}" --loader:.js=jsx --jsx=automatic --alias:firebase/app=${stub} --alias:firebase/database=${stub} --alias:firebase/storage=${stub} --log-level=error`, { cwd: ROOT, stdio: 'pipe' });
  const U = require(out);
  const FX = JSON.parse(read('tools/fixtures/listdrop53102_kklc.json'));
  const R = FX.records, E = FX.edi;
  const d = U.listOtherPortDrops(R, 'discharge', E, {});
  const left = Object.keys(R).filter((cn) => !d.includes(cn));
  ok(`① KKLC 2611N 리스트 ${Object.keys(R).length}대 → 타항 ${d.length}대 뺌 · ${left.length}대 남음`, Object.keys(R).length === 828 && d.length === 658 && left.length === 170, `${d.length}/${left.length}`);
  ok('① 남은 170대 = EDI 평택분 170대 그대로', left.length === Object.keys(E).length && left.every((cn) => E[cn]));
  ok('① 종전 기준(반대 방향만)은 하나도 못 뺐다 — 이번 사건의 원인', Object.keys(R).filter((cn) => U.isOppositeDirRecord(R[cn], 'discharge')).length === 0);
  //  ② 남기는 것 — 환적(리스트 POD 가 최종지, EDI 는 평택) · 완료 기록 · 항구 빈칸
  const cnI = d[0];
  ok('② EDI 가 평택분으로 담은 컨은 리스트 POD 가 인천이어도 남긴다(환적)', !U.listOtherPortDrops({ [cnI]: R[cnI] }, 'discharge', { [cnI]: { pod: 'KRPTK' } }, {}).length);
  ok('② 완료 기록이 있는 컨은 남긴다', !U.listOtherPortDrops(R, 'discharge', E, { [cnI]: { at: 1 } }).includes(cnI));
  ok('② 항구 칸이 빈 컨은 남긴다', !U.listOtherPortDrops({ ...R, ZZZU0000001: { cn: 'ZZZU0000001', pod: '' } }, 'discharge', E, {}).includes('ZZZU0000001'));
  //  ③ 근거 없으면 안 뺀다 — EDI 도 없고 파일에 평택 항구도 없으면 통째로 남긴다
  const noPtk = Object.fromEntries(d.slice(0, 20).map((cn) => [cn, R[cn]]));
  ok('③ EDI 없고 파일에 평택이 하나도 없으면 빼지 않는다', U.listOtherPortDrops(noPtk, 'discharge', {}, {}).length === 0);
  ok('③ EDI 없어도 파일에 평택이 섞였으면 타항만 뺀다', U.listOtherPortDrops(R, 'discharge', {}, {}).length === 658);
  //  ④ 선적은 POL 로 본다
  ok('④ 선적 — EDI 가 있으면 POL 이 평택이 아닌 컨을 뺀다', U.listOtherPortDrops({ AAAU0000001: { cn: 'AAAU0000001', pol: 'KRPTK' }, BBBU0000002: { cn: 'BBBU0000002', pol: 'KRINC' } }, 'loading', { AAAU0000001: { pol: 'KRPTK' } }, {}).join() === 'BBBU0000002');
  ok('④ 선적 — EDI 가 없으면 빼지 않는다(환적 POL 이 원 출발항으로 적힌 리스트)', U.listOtherPortDrops({ A: { cn: 'A', pol: 'KRPTK' }, B: { cn: 'B', pol: 'CNTAO' } }, 'loading', {}, {}).length === 0);
  //  감사(상) — 세관 목록은 POD 칸이 최종항이다 · 검수사가 POD 를 고른 행 · 한글 항구 · 자리표시 키 EDI
  ok('④ 세관 목록 행(_customs)은 최종항이 타항이어도 남긴다', U.listOtherPortDrops({ A: { cn: 'A', pod: 'KRPTK', _customs: 1 }, B: { cn: 'B', pod: 'CNDAL', _customs: 1 } }, 'discharge', { B: { pod: 'CNDAL', _mode: 'transit' } }, {}).length === 0);
  ok('④ pod_pick 행(검수사가 POD 를 고름)은 남긴다', U.listOtherPortDrops({ A: { cn: 'A', pod: 'KRPTK' }, C: { cn: 'C', pod: 'KRINC', pod_pick: 'edi' } }, 'discharge', {}, {}).length === 0);
  ok('④ 한글 «평택» 항구를 평택으로 본다', U.listOtherPortDrops({ A: { cn: 'A', pod: '평택' }, B: { cn: 'B', pod: '인천' } }, 'discharge', {}, {}).join() === 'B');
  ok('④ EDI 키가 자리표시(__SLOT_)여도 컨번호로 찾아 남긴다', U.listOtherPortDrops({ A: { cn: 'A', pod: 'KRPTK' }, MKCU0000001: { cn: 'MKCU0000001', pod: 'KRINC' } }, 'discharge', { __SLOT_1_1_1: { cn: 'MKCU0000001', pod: 'KRPTK' } }, {}).length === 0);
  //  ⑥ 읽어 올 때 — 이미 들어간 828대도 앱은 평택분 170대만 본다(RTDB 는 그대로) · 콘앱이 쓰는 양하 대수 한 벌도 170
  const V = { key: 'KKLC_2611N', info: { vsl: 'KKLC', voy: '2611N' }, discharge: { records: R, ediContainers: Object.fromEntries(Object.entries(E).map(([k, e]) => [k, { ...e, cn: k }])), completed: {} } };
  const V2 = U.dropOtherPortRecords(V);
  ok(`⑥ 읽어 올 때 가림 — 리스트 ${Object.keys(V2.discharge.records).length}대 · 가린 수 ${V2.discharge._otherPortHidden}`, Object.keys(V2.discharge.records).length === 170 && V2.discharge._otherPortHidden === 658);
  ok('⑥ 보관할 때 되돌린다 — restoreStaleRawEdi 뒤 리스트 828대', Object.keys(U.restoreStaleRawEdi(V2).discharge.records).length === 828 && !('_otherPortRows' in U.restoreStaleRawEdi(V2).discharge));
  ok('⑥ 홈 상세 자료 줄이 «타항 N 제외»를 밝힌다(조용히 가리지 않음)', /data-ship-otherport=\{sec\._otherPortHidden\}/.test(require('./home_src.cjs').homeSrc()));
  ok('⑥ 원본 객체는 건드리지 않는다', Object.keys(V.discharge.records).length === 828);
  const u = U.ptkDischargeUnitsOf(V, new Set());
  ok(`⑥ 평택 양하분(콘앱·검수앱 한 벌) — 가리기 전 자료를 줘도 ${u.set.size}대`, u.set.size === 170, u.set.size);
  ok('⑥ 타항분이 없는 배는 그대로 돌려준다', U.dropOtherPortRecords({ discharge: { records: { A: { cn: 'A', pod: 'KRPTK' } } } }).discharge.records.A.pod === 'KRPTK');
  //  ⑤ 화면 — 올리기가 이 한 벌을 부르고, ⚡ 지금 처리가 방향마다 그 방향 항차를 보낸다
  const vp = read('src/data-tab/useDataTab.js'), hp = require('./home_src.cjs').homeSrc();
  ok('⑤ 들어오는 자리(_postVoyage·보관 항차)가 dropOtherPortRecords 를 부른다', ((read('src/voyageFold.js') + read('src/firebase.js')).match(/dropOtherPortRecords\(/g) || []).length >= 2);
  ok('⑤ 리스트 올리기가 listOtherPortDrops 를 부른다', /listOtherPortDrops\(cnMap, mode, sec\.ediContainers, sec\.completed\)/.test(vp));
  ok('⑤ ⚡ 지금 처리 — 양하 voy_d||voy · 선적 voy_l 을 자료 있는 방향마다(선적 항차 먼저 고르던 줄 없음)', /modeDone\?\.hasD \? _dV/.test(hp) && /modeDone\?\.hasL \? _lV/.test(hp) && !/const _voy = voyage\?\.info\?\.voy_l \|\|/.test(hp));
} catch (e) { bad += 1; console.log('  ✘ 실행 오류 — ' + (e && e.stack || e)); }
console.log(`5.31-02 타항 리스트·지금 처리 연막검사 ${n - bad}/${n}`);
process.exit(bad ? 1 : 0);
