// 엠티실 기록지 사진 판독(TallyOne 3.60)을 ATPR 2643W 실사진의 AI 실응답 두 번으로 재는 연막검사 — 세 자리를 여섯 자리로 만들고 틀린 짝을 자동으로 넣지 않는가
const fs = require('fs'); const path = require('path');
const B = process.argv[2]; if (!B) { console.error('사용법: node tools/smoke_esealphoto.cjs <esealPhoto번들.cjs>'); process.exit(1); }
const M = require(path.resolve(B));
const F = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/esealphoto_atpr2643w.json'), 'utf8'));
let fail = 0; const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fail++; };
console.log('엠티실 기록지 사진 — ATPR 2643W 57줄 (TallyOne 3.60)');
const pool = []; for (const r of F.ranges) { for (let n = parseInt(r.from, 10); n <= parseInt(r.to, 10); n++) pool.push(String(n).padStart(r.from.length, '0')); }
ok(pool.length === 200 && pool[0] === '036601' && pool[199] === '036900', `배정 구간 전개 200개 (${pool.length})`);
ok(M.ESEAL_MODEL && !/flash/i.test(M.ESEAL_MODEL), `판독 모델이 Flash 가 아니다 (${M.ESEAL_MODEL}) — Flash 는 두 번 모두 같은 줄 밀림으로 틀린 짝 9줄을 자동 체크했다`);
{ let a = 0, w = 0; for (const run of F.runs) for (const r of M.matchEsealItems(run, F.targets, pool, {})) if (r.ok) (F.truth[r.cn] === r.hand ? a++ : w++);
  ok(w === 0 && a >= 100, `실응답 두 번의 줄 판정 — 맞음 ${a} · 틀림 ${w}`);
  ok(M.matchEsealRuns(F.runs, F.targets, pool, {}).every((r) => !r.ok), '빈 줄이 사이사이 있는 그 종이는 자동 0'); }
{ const x = M.expandSeal('654', pool); ok(x.seal === '036654', `654 → ${x.seal}`); }
{ const x = M.expandSeal('700', pool); ok(x.seal === '036700', `구간 끝 700 → ${x.seal}`); }
{ const x = M.expandSeal('750', pool); ok(!x.seal && /없어요/.test(x.why), '구간 밖 750(036701~036800 은 배정 안 됨) → 확인 필요'); }
{ const x = M.expandSeal('036654', pool); ok(x.seal === '036654', '여섯 자리를 다 적었으면 그대로'); }
{ const x = M.expandSeal('6?4', pool); ok(!x.seal, '흐린 자리(?)가 있으면 자동 안 함'); }
{ const p2 = ['521654', '523654']; const x = M.expandSeal('654', p2); ok(!x.seal && x.choices.length === 2, '앞자리가 다른 구간 둘에 같은 끝 세 자리가 있으면 골라 달라고 한다'); }
{ const it = [{ no: 1, cn: 'BMOU5407731', seal: '654' }, { no: 2, cn: 'HLHU6421955', seal: '654' }];
  const m = M.matchEsealItems(it, F.targets, pool, {}); ok(m.every((r) => !r.ok), '같은 실이 두 컨에 읽히면 둘 다 확인 필요'); }
{ const it = [{ no: 1, cn: 'BMOU5407731', seal: '654' }];
  const m = M.matchEsealItems(it, F.targets, pool, { '036654': 'HLHU6421955' }); ok(!m[0].ok && /이미/.test(m[0].why), '이미 다른 컨에 붙은 실이면 확인 필요'); }
{ const it = [{ no: 1, cn: 'ZZZU0000000', seal: '654' }];
  const m = M.matchEsealItems(it, F.targets, pool, {}); ok(!m[0].ok, '대상에 없는 컨은 자동 안 함'); }
{ const it = [{ no: 1, cn: 'BMOU5407781', seal: '654' }];
  const m = M.matchEsealItems(it, F.targets, pool, {}); ok(m[0].ok && m[0].cn === 'BMOU5407731', '인쇄 컨번호 한 글자 오독은 유일할 때만 대상 컨으로 바로잡는다'); }
{ const t = JSON.stringify({ items: [{ no: 1, cn: 'BMOU5407731', seal: '654' }, { no: 2, cn: 'HLHU6401476', seal: '' }, { no: 3, cn: 'HLHU6421955', seal: '626' }] });
  const r = M.parseEsealResponse(t); ok(r.length === 2, '손글씨 없는 줄은 버린다');
  const bad = t.replace('}, {"no":2', '} {"no":2'); ok(M.parseEsealResponse(bad).length >= 1, '깨진 JSON 이 와도 성한 줄은 읽는다'); }
// ── 5.85-06 줄 밀림 — 밀릴 자리가 없는 단만 자동 ──
{
  const cn = (i) => 'TEMU' + String(1000000 + i * 137).padStart(7, '0');
  const T = Array.from({ length: 200 }, (_, i) => cn(i));
  const P = Array.from({ length: 200 }, (_, i) => String(36601 + i).padStart(6, '0'));
  const s3 = (i) => P[i].slice(-3);
  const col = (from, len, no = from) => Array.from({ length: len }, (_, k) => ({ no: no + k, cn: cn(from - 1 + k), seal: s3(from - 1 + k) }));
  const read = (l) => M.parseEsealResponse(JSON.stringify({ items: l }));
  const run = (a, b) => M.matchEsealRuns([read(a), read(b || a)], T, P, {});
  const auto = (a, b) => run(a, b).filter((r) => r.ok);
  //  틀린 자동 = 그 컨의 실이 아닌데 체크된 줄
  const wrong = (l) => auto(l).filter((r) => r.sealPick !== P[T.indexOf(r.cn)]).length;
  const set = (l, i, o) => l.map((r, k) => (k === i ? { ...r, ...o } : r));
  const full = col(1, 50), two = full.concat(col(51, 50));
  { const r = read(set(full, 9, { seal: '' })); ok(r.length === 49 && r.all && r.all.length === 50 && r.all[9].seal === '', '돌려주는 줄은 종전대로 · 빈 줄은 all 에 남는다'); }
  { const r = auto(full); ok(r.length === 50 && r.every((x) => /^036\d{3}$/.test(x.seal) && x.seal.endsWith(x.hand) && x.sealPick === P[T.indexOf(x.cn)]), `꽉 찬 50줄 — 자동 ${r.length} · 실은 036 + 손글씨 세 자리 · 틀림 0`); }
  ok(auto(two).length === 100, '두 단 모두 차면 100');
  { const r = auto(set(two, 49, { seal: '' })); ok(r.length === 50 && r.every((x) => x.no >= 51), '50번이 비면 — 왼쪽 0 · 꽉 찬 오른쪽은 자동'); }
  ok(auto(set(two, 10, { seal: '' })).length === 0, '50→51 로 이어진 묶음이 못 믿을 단에 걸치면 0');
  { const r = auto(set(two, 50, { seal: '' })); ok(r.length === 50 && r.every((x) => x.no <= 50), '왼쪽만 차고 51번이 빈 종이 — 50 자동'); }
  ok(auto(full.concat(set(col(51, 50), 30, { seal: '' }))).length === 0, '묶음이 다음 단 가운데서 끝나면 앞 단도 0');
  ok(auto(full.concat(col(51, 20))).length === 0, '다음 단이 덜 읽혔는데 이어지면 0');
  { const x = two.map((r, k) => ({ ...r, seal: k ? s3(k - 1) : '052' })); ok(auto(x).length === 0 && wrong(x) === 0, '100줄이 아래로 밀리고 1번 «052» — 0'); }
  { const x = two.map((r, k) => ({ ...r, seal: k < 99 ? s3(k + 1) : '' })); ok(auto(x).length === 0 && wrong(x) === 0, '100줄이 위로 밀리고 100번 빔 — 0'); }
  //  두 번 맞추기
  { const r = run(full, set(full, 4, { seal: s3(120) })); ok(r.filter((x) => x.ok).length === 49 && !r[4].ok && /다시 읽으니 실이/.test(r[4].why), '두 번 읽은 실이 다르면 그 줄 확인 필요'); }
  { const r = run(full, set(full, 4, { sure: false })); ok(r.filter((x) => x.ok).length === 49 && !r[4].ok, '두 번째 읽기에서 걸린 줄은 실이 같아도 확인 필요'); }
  { const r = run(set(full, 4, { sure: false })); ok(r.filter((x) => x.ok).length === 49 && !r[4].ok, 'sure=false 는 그 줄만'); }
  { const r = run(full, full.concat({ no: 51, cn: cn(60), seal: '' }, { no: 52, cn: cn(4), seal: s3(120) })); ok(r.filter((x) => x.ok).length === 49 && /다시 읽으니 이 컨이 두 줄/.test(r[4].why), '두 번째 읽기에 같은 컨이 두 줄이면 확인 필요'); }
  ok(auto(full, set(full, 10, { seal: '' })).length === 0 && auto(set(full, 10, { seal: '' }), full).length === 0, '두 읽기 가운데 하나만 비었다고 해도 0');
  //  단 하나가 어긋나면 그 단 전체
  ok(auto(set(full, 0, { seal: '' })).length === 0 && auto(set(full, 49, { seal: '' })).length === 0, '첫 줄·끝 줄이 비어도 0');
  for (const [name, seal] of [['052', '052'], ['?', '?'], ['5?2', '5?2']]) { const x = set(col(1, 50), 0, { seal }).map((r, k) => (k ? { ...r, seal: s3(k - 1) } : r)); ok(auto(x).length === 0 && wrong(x) === 0, `아래로 밀리고 첫 줄 «${name}» — 0`); }
  { const x = full.map((r, k) => ({ ...r, seal: k < 49 ? s3(k + 1) : '?' })); ok(auto(x).length === 0, '위로 밀리고 끝 줄 «?» — 0'); }
  { const x = two.map((r, k) => (k < 49 ? { ...r, seal: s3(k + 1) } : k === 49 ? { ...r, seal: s3(60) } : r)); ok(wrong(x) === 0 && auto(x).every((r) => r.no > 50), '위로 밀리고 끝 줄이 옆 단 값과 같음 — 틀린 자동 0'); }
  { const x = full.map((r, k) => (k === 9 ? { ...r, seal: '?' } : k > 9 && k < 30 ? { ...r, seal: s3(k - 1) } : r)); ok(auto(x).length === 0, '10~30 만 밀리고 빈 자리 «?» — 0'); }
  { const x = full.map((r, k) => (k < 9 ? r : { ...r, seal: k < 49 ? s3(k + 1) : '?' })); ok(auto(x).length === 0, '10번이 비었고 11~50 이 위로 밀리고 50번 «?» — 0'); }
  ok(auto(set(full, 40, { seal: s3(3) })).length === 0, '단 안에 같은 실(멀리 떨어져도) — 0');
  ok(auto(set(full, 11, { seal: s3(10) })).length === 0, '이웃 두 줄이 같은 실 — 0');
  ok(auto(set(full, 7, { seal: '950' })).length === 0, '배정 구간에 없는 실이 하나라도 있으면 0');
  ok(auto(set(full, 7, { cn: 'ZZZU0000000' })).length === 0, '대상에 없는 컨이 하나라도 있으면 0');
  ok(auto(set(full, 7, { cn: cn(3) })).length === 0, '한 단에 같은 컨이 두 줄이면 0');
  //  단의 자리
  ok(auto(full.filter((_, k) => k !== 25)).length === 0, 'AI 가 가운데 빈 줄을 빠뜨리면 0');
  ok(auto(full.slice(0, 40)).length === 0, '40줄만이면 0');
  { const r = auto(full.filter((_, k) => k !== 25).concat(col(51, 50))); ok(r.length === 0, '왼쪽에서 빠진 줄이 있으면 오른쪽 단도 자리를 몰라 0'); }
  ok(auto(set(full, 7, { no: null })).length === 0 && auto([full[1], full[0]].concat(full.slice(2))).length === 0, '번호·순서를 믿을 수 없으면 0');
  ok(auto(col(2, 50, 2)).length === 0, '첫 No 가 단의 첫 번호가 아니면 0');
  { const app = col(1, 100).map((r, k) => ({ ...r, no: k < 30 ? k + 1 : k - 29 })); ok(auto(app).length === 0, '앱 인쇄본 HC 1~30 뒤 RH 1~ — 중간에 1 로 돌아간 곳은 잇지 않는다'); }
  { const x = col(101, 20, 1).concat(col(1, 50).map((r, k) => ({ ...r, seal: k ? s3(k - 1) : s3(150) }))); ok(auto(x).length === 0, '20줄 장 뒤 1~50 장(뒤 장이 밀림) — 0'); }
  { const r = auto(col(101, 20, 1).concat(col(51, 50))); ok(r.length === 50 && r.every((x) => x.no >= 51), '20줄 왼쪽 쪽 + 51~100 오른쪽 단 — 오른쪽만 자동'); }
  { const bad = JSON.stringify({ items: full }).replace('},{"no":2,', '} {"no":2,'); const b = M.parseEsealResponse(bad); ok(M.matchEsealRuns([b, b], T, P, {}).every((r) => !r.ok), '깨진 JSON 은 자동 0'); }
  { const r = run(set(full, 25, { seal: '' }))[0]; ok(!r.ok && r.sealPick === P[0] && /밀렸을 수/.test(r.why), `확인 줄은 값을 채워 두고 까닭을 보인다 (${r.why})`); }
}
// 3.60-01 — 씰체결 작업 리스트 양식(검수사 종이 ATPR 2643W 와 같은 순서·표기)
if (M.esealSheetPages) {
  const iso = { BMOU5407731: '450E', FSCU5897071: '453E', HLHU6401476: '450E', BEAU2477263: '220E', SKRU1400448: '223E' };
  const rows = Object.keys(iso).map((cn) => ({ cn, iso: iso[cn], seal: cn === 'BMOU5407731' ? '036654' : '' }));
  const pg = M.esealSheetPages(rows);
  ok(pg.length === 2 && pg[0].map((r) => r.cn).join() === 'BMOU5407731,HLHU6401476,FSCU5897071' && pg[1].map((r) => r.cn).join() === 'BEAU2477263,SKRU1400448',
     '40피트 장(HC→RH, 컨번호순)과 20피트 장(20\'→20\'RF)이 따로, 종이와 같은 순서');
  ok(pg[0].map((r) => r.size).join() === 'HC,HC,RH' && pg[1].map((r) => r.size).join() === "20',20'RF" && pg[1][0].no === 1, `Size 표기 HC·RH·20'·20'RF, 장마다 번호 1부터`);
  const h = M.esealSheetHTML({ vsl: 'ATLANTIC PIONEER', voy: '2643W', pod: 'CNWEI', date: '2026-09-24', rows, remain: ['036655'] });
  ok(/공컨테이너 씰체결 작업 리스트/.test(h) && /036654/.test(h) && /잔여 실 1개/.test(h), '양식에 제목·실번호·잔여 실이 들어간다');
} else ok(false, '양식 함수가 번들에 없다');
if (fail) { console.error(`✗ 엠티실 사진 연막 ${fail}건 실패`); process.exit(1); }
console.log('✓ 엠티실 사진 연막 통과');
