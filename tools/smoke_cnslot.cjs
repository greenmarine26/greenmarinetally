// 5.38-01 (02c) 번호 변경 완료 칸 연막 — 옛 번호 완료가 새 번호 칸에 보이는 컨을 새 번호로 취소·다시 완료·자리 고치기 했을 때 DB 가 같은 칸을 따라가는가.
//   돌려보냄 2 — 종전엔 새 번호로 취소하면 completed/새번호 를 지우려다 없는데 ok, 다음 스냅샷에 옛 번호 완료가 다시 보였고, 다시 완료하면 옛·새 두 기록이 됐다.
//   실소스(src/firebase.js) + 메모리 Firebase 스텁(tools/stub_fbdb_mem.js). 실 Firebase 에 쓰지 않는다. 실측 OBWH 2810W DYSU0061696 → DSYU0061696.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const ROOT = process.argv[2] || process.cwd();
const TMP = fs.mkdtempSync(path.join(fs.existsSync('/dev/shm/hometmp') ? '/dev/shm/hometmp' : require('os').tmpdir(), 'cnslot_'));
let n = 0, bad = 0;
const ok = (name, cond, detail = '') => { n += 1; if (cond) console.log(`  ✔ ${name}`); else { bad += 1; console.log(`  ✘ ${name}${detail ? ' — ' + detail : ''}`); } };
const notices = [];
global.window = { addEventListener() {}, dispatchEvent(ev) { if (ev && ev.type === 'writeNotice') notices.push(ev.detail && ev.detail.message); return true; }, location: { href: '' } };
global.localStorage = { _m: {}, getItem(k) { return this._m[k] ?? null; }, setItem(k, v) { this._m[k] = String(v); }, removeItem(k) { delete this._m[k]; } };
global.document = { addEventListener() {}, createElement: () => ({ style: {} }), documentElement: { style: {}, setAttribute() {} }, body: { style: {} } };
global.CustomEvent = class { constructor(t, o) { this.type = t; this.detail = o && o.detail; } };
try { Object.defineProperty(global, 'navigator', { value: { userAgent: 'node', language: 'ko-KR' }, configurable: true }); } catch (e) { /* 있음 */ }
const J = (x) => JSON.stringify(x);
const OLD = 'DYSU0061696', NEW = 'DSYU0061696', MID = 'TEMU1234565', SEAL = 'BHGJ2025005259';
(async () => {
  try {
    const O = path.join(TMP, 'fb.cjs'), stub = './tools/stub_fbdb_mem.js';
    execSync(`npx esbuild src/firebase.js --bundle --platform=node --format=cjs --log-level=error --alias:firebase/app=${stub} --alias:firebase/database=${stub} --alias:firebase/storage=${stub} --outfile=${O}`, { cwd: ROOT, stdio: 'pipe' });
    const FB = require(O);
    const U2 = path.join(TMP, 'u.cjs');
    execSync(`npx esbuild src/utils.js --bundle --platform=node --format=cjs --log-level=error --external:firebase --external:firebase/* --outfile=${U2}`, { cwd: ROOT, stdio: 'pipe' });
    const U = require(U2);
    const other = { ABCU1234560: { cn: 'ABCU1234560', bay: '02', row: '01', tier: '82', _mode: 'loading' } };
    const seed = (completed, o = {}) => {
      global.__memdb = { voyages: { V1: { info: { voy_l: '2810W' }, loading: {
        ediContainers: { ...other, [NEW]: { cn: NEW, bay: '02', row: '03', tier: '82', iso: '4500', _mode: 'loading', _slotKey: NEW, ...(o.noPrev ? {} : { prevCn: OLD }) } },
        records: { ABCU1234560: { cn: 'ABCU1234560', sl: 'X1', _source: 'L' }, [NEW]: { cn: NEW, sl: SEAL, op: 'YTF', _source: 'L', ...(o.noPrev ? {} : { prevCn: o.chain ? `${OLD},${MID}` : OLD }) }, ...(o.stale ? { [OLD]: { cn: OLD, sl: SEAL, _source: 'L0' } } : {}) },
        completed: { ...completed },
      } } } };
      global.__memlog = [];
    };
    const C = () => global.__memdb.voyages.V1.loading.completed || {};
    const shown = () => U.foldCnChange(global.__memdb.voyages.V1).loading.completed || {};   // 다음 스냅샷에 화면이 보는 것
    const HUM = { by: '검수원A', at: 1796383326954, equip: '3호기' };

    console.log('■ 02c-1 새 번호로 완료 취소 — 옛 번호 완료 기록까지 지워지고 다음 스냅샷에도 미완료');
    seed({ [OLD]: HUM }, { stale: true });
    ok('취소 전 — 화면(foldCnChange)은 새 번호 칸이 완료', !!shown()[NEW] && !shown()[OLD]);
    let r = await FB.fbCancelComplete('V1', 'loading', NEW, { by: '검수원A' });
    ok('취소는 성공으로 답하고 DB 의 옛 번호 기록이 지워진다', r.ok === true && !C()[OLD] && !C()[NEW], J({ r, c: C() }));
    ok('다음 스냅샷에도 새 번호 칸은 미완료', !shown()[NEW] && !shown()[OLD], J(shown()));
    seed({ [OLD]: { ...HUM, termCn: NEW } }, { noPrev: true });
    r = await FB.fbCancelComplete('V1', 'loading', NEW, { by: '검수원A' });
    ok('termCn(2.57-01 오타 짝)만 있는 칸도 새 번호로 취소하면 옛 열쇠가 지워진다', r.ok === true && !C()[OLD], J({ r, c: C() }));
    seed({ [MID]: HUM }, { chain: true });
    r = await FB.fbCancelComplete('V1', 'loading', NEW, { by: '검수원A' });
    ok('두 번 바뀐 사슬의 가운데 번호로 적힌 완료도 지워진다', r.ok === true && !C()[MID], J({ r, c: C() }));

    console.log('■ 02c-2 다시 완료 — 기록은 한 건 · 이미 완료 검사도 옛 번호를 본다');
    seed({ [OLD]: HUM });
    r = await FB.fbCompleteContainer('V1', 'loading', NEW, '검수원B', 'normal', '', '2호기');
    ok('옛 번호에 사람 완료가 있으면 새 번호 완료는 «이미 완료» — 새 기록을 안 만든다', r.already === true && r.prev && r.prev.by === '검수원A' && !C()[NEW] && Object.keys(C()).length === 1, J({ r, c: C() }));
    r = await FB.fbCompleteContainersAtomic('V1', 'loading', [NEW], '검수원B', '2호기');
    ok('트윈(묶음) 완료도 같다', r.already === true && !C()[NEW], J({ r, c: C() }));
    r = await FB.fbPlaceAndCompleteLoading('V1', NEW, '02', '03', '82', '검수원B', '2호기');
    ok('빈 칸 넣기(자리+완료)도 같다', r.already === true && !C()[NEW], J({ r, c: C() }));
    ok('실렸나 보기(fbPeekCompleted)도 옛 번호 완료를 본다', (await FB.fbPeekCompleted('V1', 'loading', NEW)) === true);
    await FB.fbCancelComplete('V1', 'loading', NEW, { by: '검수원A' });
    r = await FB.fbCompleteContainer('V1', 'loading', NEW, '검수원B', 'normal', '', '2호기');
    ok('취소 뒤 새 번호로 다시 완료하면 기록 한 건(새 번호)', r.ok === true && Object.keys(C()).filter((k) => k === NEW || k === OLD).length === 1 && C()[NEW] && C()[NEW].by === '검수원B', J(C()));
    seed({ [OLD]: { by: '', src: 'term', at: 5, equip: '3호기', termCn: NEW } }, { noPrev: true });
    r = await FB.fbCompleteContainer('V1', 'loading', NEW, '검수원B', 'normal', '', '2호기');
    ok('옛 번호에 자동 기록(터미널)만 있으면 사람 완료는 그 옛 열쇠를 덮는다 — 두 기록 금지 · termCn 남김', r.ok === true && !C()[NEW] && C()[OLD].by === '검수원B' && C()[OLD].termCn === NEW, J(C()));
    ok('덮은 뒤에도 화면은 새 번호 칸 완료', !!shown()[NEW] && shown()[NEW].by === '검수원B', J(shown()));
    seed({ [OLD]: { by: '', src: 'term', at: 5 } });
    r = await FB.fbCompleteContainersAtomic('V1', 'loading', [NEW, 'ABCU1234560'], '검수원C', '1호기');
    ok('묶음 완료 — 옛 열쇠 자동 기록 칸은 그 열쇠에, 다른 컨은 제 열쇠에', r.ok === true && C()[OLD].by === '검수원C' && !C()[NEW] && C().ABCU1234560 && C().ABCU1234560.by === '검수원C', J(C()));

    console.log('■ 02c-3 완료 수정(자리 고치기) — 같은 칸을 «실린 컨» 으로 본다');
    seed({ [OLD]: HUM });
    await FB.fbReassignContainerPosition('V1', 'loading', NEW, '04', '02', '84', '검수원A', {});
    const recN = global.__memdb.voyages.V1.loading.records[NEW] || {};
    ok('옛 번호로 완료된 컨의 자리 고치기는 실자리(bay_actual)로 적힌다 — 이름표(assign)가 아니라', parseInt(recN.bay_actual, 10) === 4 && !recN.bay_assign, J(recN));
    ok('완료 기록 자체는 그대로 한 건(옛 번호 열쇠)', Object.keys(C()).length === 1 && C()[OLD] && C()[OLD].by === '검수원A', J(C()));

    console.log('■ 02c-4 쓰기가 안 닿았으면 ok 를 돌려주지 않는다');
    seed({});
    r = await FB.fbCancelComplete('V1', 'loading', NEW, { by: '검수원A' });
    ok('지울 완료 기록이 없으면 성공이라 답하지 않는다', r.ok === false && r.notCompleted === true, J(r));
    seed({ [OLD]: HUM });
    global.__updDrop = (p) => p === '';
    r = await FB.fbCancelComplete('V1', 'loading', NEW, { by: '검수원A' });
    global.__updDrop = null;
    ok('지우기가 서버에 안 닿으면(되읽어 남아 있음) 실패로 답한다', r.ok === false && /닿지 않았어요/.test(r.error || '') && C()[OLD], J(r));

    console.log('■ 02d-1 같은 칸에 사람(옛 열쇠)·터미널(새 열쇠) — 쓰기도 사람 기록을 대표로');
    seed({ [OLD]: HUM, [NEW]: { by: '', src: 'term', at: 9, equip: '1호기' } });
    r = await FB.fbCompleteContainer('V1', 'loading', NEW, '검수원B', 'normal', '', '2호기');
    ok('«이미 완료» 가 사람 기록(검수원A·3호기)을 알린다 — 화면 대표와 같음', r.already === true && r.prev && r.prev.by === '검수원A' && shown()[NEW].by === '검수원A' && shown()[NEW].equip === '3호기', J({ r, s: shown()[NEW] }));
    r = await FB.fbCancelComplete('V1', 'loading', NEW, { by: '검수원A' });
    ok('취소는 두 기록 다 지운다', r.ok === true && !C()[OLD] && !C()[NEW], J({ r, c: C() }));

    console.log('■ 02d-2 완료 기록을 못 읽은 길(종전 길) 취소도 끝에 되읽어 남아 있으면 ok 금지');
    seed({ [OLD]: HUM });
    let firstFull = true;
    global.__memfail = (p) => { if (/\/loading\/completed$/.test(p) && firstFull) { firstFull = false; return true; } return false; };
    r = await FB.fbCancelComplete('V1', 'loading', NEW, { by: '검수원A' });
    global.__memfail = null;
    ok('처음엔 못 읽어 새 번호 열쇠만 지웠어도, 다시 읽어 옛 번호 완료가 남았으면 ok:false', r.ok === false && /아직 완료로 남은 기록/.test(r.error || '') && C()[OLD], J({ r, c: C() }));
    seed({ [NEW]: HUM }, { noPrev: true });
    firstFull = true;
    global.__memfail = (p) => { if (/\/loading\/completed$/.test(p) && firstFull) { firstFull = false; return true; } return false; };
    r = await FB.fbCancelComplete('V1', 'loading', NEW, { by: '검수원A' });
    global.__memfail = null;
    ok('못 읽은 길이라도 다 지워졌으면 종전대로 ok', r.ok === true && !C()[NEW], J({ r, c: C() }));

    console.log('■ 02d-3·4 화면 문구 · 시험장 부분 취소 수');
    seed({});
    r = await FB.fbCancelComplete('V1', 'loading', NEW, { by: '검수원A' });
    ok('기록이 없으면 notCompleted · 문구 «이미 취소되었거나 완료 기록이 없습니다»', r.ok === false && r.notCompleted === true && r.error === '이미 취소되었거나 완료 기록이 없습니다', J(r));
    const comp3 = ['BigResultCard', 'ContainerDetailModal', 'ContainerList'].map((f) => fs.readFileSync(path.join(ROOT, `src/components/${f}.jsx`), 'utf8'));
    ok('카드·상세·목록 세 곳이 cancelFailNotice 한 벌로 알린다(옛 «신호를 확인» 고정 문구 없음)', comp3.every((s) => /cancelFailNotice\(c\.cn, r\)/.test(s) && !/notify\('취소하지 못했습니다', `\$\{c\.cn\}\\n신호를 확인/.test(s)));
    const TL = fs.readFileSync(path.join(ROOT, 'src/components/TestLabModal.jsx'), 'utf8');
    ok('시험장 부분 취소는 돌려받은 결과가 ok 일 때만 센다', /const r = await fbCancelComplete\(voyageKey, mode, cn\); if \(r && r\.ok\) ok\+\+; else fail\+\+;/.test(TL) && !/await fbCancelComplete\(voyageKey, mode, cn\); ok\+\+;/.test(TL));

    console.log('■ 판정 한 벌 — firebase.js 는 utils.cnSlotOf 를 부른다');
    const F = fs.readFileSync(path.join(ROOT, 'src/firebase.js'), 'utf8');
    const body = (name) => (F.split(`export async function ${name}(`)[1] || '').split('\nexport ')[0];
    ok('_slotOf 가 cnSlotOf 를 부르고 완료·묶음 완료·빈 칸 넣기·완료 취소·실렸나 보기가 _slotOf 를 부른다',
      /cnSlotOf\(sec, cn\)/.test(F) && ['fbCompleteContainer', 'fbCompleteContainersAtomic', 'fbPlaceAndCompleteLoading', 'fbCancelComplete', 'fbPeekCompleted'].every((f) => /_slotOf\(/.test(body(f))));
    ok('3.60-09 문지기 줄 그대로(사람 완료는 덮지 않는다)', body('fbCompleteContainer').includes('if (prev && !isAutoDone(prev))'));
  } catch (e) { bad += 1; console.log('  ✘ 예외 — ' + (e && e.stack || e)); }
  console.log(`${bad ? '✗' : '✓'} 5.38-01 번호 변경 완료 칸 연막 — 통과 ${n - bad} · 실패 ${bad}`);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { /* 임시 */ }
  process.exit(bad ? 1 : 0);
})();
