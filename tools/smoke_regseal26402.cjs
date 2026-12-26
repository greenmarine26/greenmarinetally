// 수집기 MailPilot 2.64-02 연막 — 양하 자동 등록에서 세관 실과 선사 실을 맞대어 함께 넣는가(buildAutoPayload). 표는 SheetJS 로 지어 쓴다.
const path = require('path');
const BUNDLE = process.argv[2];
if (!BUNDLE) { console.error('사용법: node tools/smoke_regseal26402.cjs <번들.cjs>'); process.exit(1); }
global.window = global.window || globalThis;
global.document = global.document || { createElement: () => ({}) };
const U = require(path.resolve(BUNDLE));
console.warn = () => {};
let fail = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fail++; };
const J = JSON.stringify;
const cn = (base) => [...'0123456789'].map((d) => base + d).find((x) => U.isoCheckDigit(x) === true);
const [A, B, C, D, E, F] = [1, 2, 3, 4, 5, 6].map((i) => cn('MRKU10000' + i + ''));

(async () => {
  const XLSX = await U.loadSheetJS();
  const xls = (name, rows, mtime = 0, pod = 'KRPTK') => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Container No', 'Seal No', 'POD'], ...rows.map(([c, s]) => [c, s, pod])]), 'S');
    return { name, mtime, buffer: new Uint8Array(XLSX.write(wb, { bookType: 'xlsx', type: 'array' })) };
  };
  const EX = 'Excel_20261201100000_TEST.xls', EX2 = 'Excel_20261202100000_TEST.xls', CAR = 'StandardDischargeList_TEST.xlsx';
  const run = (files, mode = 'discharge', extra = {}) => U.buildAutoPayload(files, { vslCode: 'MCAT', voy: mode === 'loading' ? '1S' : '1N', mode, ...extra });
  const seal = (r) => J([r.sl, r.sl_orig, r.sl_src, r.sl_conflict]);
  const car = xls(CAR, [[A, 'MLPH0463390'], [B, '555555'], [C, 'PH0464757'], [D, ''], [E, '777777'], [F, '888888']]);
  const cus = xls(EX, [[A, 'MLPH046339'], [B, '555555'], [C, 'MLPH046475'], [D, '123456'], [E, '0000']]);

  console.log('① 다른 값 — 큰 실은 세관, 선사 값은 sl_conflict · 파일 순서 무관');
  const p1 = await run([car, cus]), p2 = await run([cus, car]);
  const a = p1.records[A];
  ok(a.sl === 'MLPH046339' && a.sl_orig === 'MLPH046339' && a.sl_src === EX, `큰 실 세관 ${a.sl} / ${a.sl_src}`);
  ok(J(a.sl_conflict) === J([{ sl: 'MLPH046339', src: EX }, { sl: 'MLPH0463390', src: CAR }]), `다른 자료 실 ${J(a.sl_conflict)}`);
  ok([A, B, C, D, F].every((c) => seal(p1.records[c]) === seal(p2.records[c])), '순서를 바꿔도 실 칸이 같다');   // E(세관 0000)는 실이 아니라 종전대로 먼저 온 값
  const c = p1.records[C];
  ok(c.sl === 'MLPH046475' && (c.sl_conflict || []).some((x) => x.sl === 'PH0464757'), 'PH 꼴과 MLPH 꼴은 값을 안 바꾸고 둘 다');


  console.log('② 같은 값·빈칸·0000·세관에 없는 컨은 그대로');
  const b = p1.records[B];
  ok(b.sl === '555555' && b.sl_src === undefined && b.sl_conflict === undefined, '같은 값은 칸이 안 생긴다');
  ok(p1.records[D].sl === '123456' && !p1.records[D].sl_conflict, '선사 빈칸은 세관으로 채우기만');
  ok(p1.records[E].sl === '777777' && !p1.records[E].sl_conflict, '세관 0000 은 실로 안 친다');
  ok(p1.records[F].sl === '888888' && !p1.records[F].sl_conflict && !p1.sealAux.cns[F], '세관에 없는 컨은 그대로');

  console.log('③ 세관 리스트 없음 · 선적은 지금과 같다');
  const n = await run([car, xls('OTHER LIST.xlsx', [[A, '999999']])]);
  ok(n.records[A].sl === 'MLPH0463390' && !n.records[A].sl_conflict && !Object.keys(n.sealAux.cns).length, '선사끼리 다른 값은 새로 안 적는다');
  const out = (name, src) => ({ ...xls(name, src, 0, '') });
  const l = await run([out(CAR, [[A, 'MLPH0463390']]), out(EX, [[A, 'MLPH046339']])], 'loading');
  ok(l.records[A].sl === 'MLPH046339' || l.records[A].sl === 'MLPH0463390', '선적 등록은 읽힌다');
  ok(Object.values(l.records).every((r) => !r.sl_conflict && !r.sl_src) && !l.sealAux && !l.sealTrunc, '선적은 sl_conflict·sl_src·보조 값 없음');

  console.log('④ RF CONTAINER LIST 는 지금대로');
  const rf = xls('1E RF CONTAINER LIST.xlsx', [[A, '46339'], [B, '1111']]);
  const r = await run([rf, car, cus]);
  ok(r.records[A].sl === 'MLPH046339' && !(r.records[A].sl_conflict || []).some((x) => /RF/.test(x.src)) && !r.records[B].sl_conflict, 'RF 값은 다른 자료 실에 안 넣는다');

  console.log('⑤ 세관이 고쳐 다시 보냄 — 새 세관이 큰 실, 묵은 세관 값은 안 남는다');
  const cus2 = xls(EX2, [[A, 'MLPH0463390'], [B, '555556']]);
  const s1 = await run([car, cus, cus2]), s2 = await run([cus2, cus, car]);
  ok(s1.records[A].sl === 'MLPH0463390' && !s1.records[A].sl_conflict, `풀린 다름 없음 ${seal(s1.records[A])}`);
  ok(s1.records[B].sl === '555556' && J((s1.records[B].sl_conflict || []).map((x) => x.sl)) === J(['555556', '555555']), `묵은 세관 값 대신 선사만 ${J(s1.records[B].sl_conflict)}`);
  ok([A, B].every((x) => s1.records[x].sl === s2.records[x].sl && J(s1.records[x].sl_conflict) === J(s2.records[x].sl_conflict)), '순서 무관');

  console.log('⑥ 실오류(끝자리 빠짐) 로그 재료 · 보조 값');
  ok(J(p1.sealTrunc) === J([{ cn: A, from: 'MLPH046339', to: 'MLPH0463390' }, { cn: 'MRKU1000035', from: 'MLPH046475', to: 'PH0464757' }]), `끝자리 빠짐 ${J(p1.sealTrunc)}`);   // 5.84-01: ML 을 떼고 견주면 MRKU1000035 도 끝자리 빠짐
  ok(p1.sealAux.cns[A] && p1.sealAux.cns[A].sl === 'MLPH046339' && p1.sealAux.rank[EX] === 2 && !p1.sealAux.rank[CAR], '보조 값 — 세관 값과 출처 등급');
  const k = await run([car, cus], 'discharge', { knownSrcs: ['CDL OLD.xlsx', '손입력'] });
  ok(k.sealAux.rank['CDL OLD.xlsx'] === 1 && !k.sealAux.rank['손입력'], '앱에 있던 출처의 세관 판정도 헬퍼가 돌려준다');
  const allow = new Set(['cn', 'sl', 'sl_orig', 'sl_src', 'sl_conflict']);
  const extra = Object.keys(a).filter((x) => !allow.has(x) && !(x in n.records[A]));
  ok(!extra.length, `records 에 새 칸 이름 없음 ${extra}`);

  console.log('⑦ 실 견줌용 선사 리스트(sealOnly) — 컨·다른 칸은 더하지 않고 실만');
  const ref = { ...car, sealOnly: true };
  const g = await run([cus, ref]), h = await run([cus]);
  ok(J(Object.keys(g.records)) === J(Object.keys(h.records)) && g.records[A].sl === 'MLPH046339' && g.records[A].sl_conflict.length === 2 && g.sealAux.files.includes(CAR), `컨 수 그대로 ${Object.keys(g.records).length} · 다른 자료 실 ${J(g.records[A].sl_conflict)}`);
  ok(Object.keys(h.records).every((x) => Object.keys(g.records[x]).every((k) => allow.has(k) || J(g.records[x][k]) === J(h.records[x][k]))), '실 칸 밖은 같다');
  const i = await run([ref]);
  ok(!Object.keys(i.records).length, '세관 없이 견줌용만 있으면 아무것도 안 더한다');

  console.log('⑧ 세관 원본이 있으면 CDL 은 큰 실을 못 이긴다');
  const CDL = 'CDL TEST.xlsx';
  const cdl = xls(CDL, [[A, 'MLPH0463390'], [B, '555557']]);
  for (const files of [[cdl, car, cus], [cus, car, cdl]]) {
    const q = await run(files);
    ok(q.records[A].sl === 'MLPH046339' && q.records[A].sl_src === EX && q.records[B].sl === '555555' && q.sealAux.cns[A].sl === 'MLPH046339', `큰 실 원본 ${q.records[A].sl} ${q.records[B].sl}`);
    ok((q.records[B].sl_conflict || []).some((x) => x.sl === '555557' && x.src === CDL) && q.sealTrunc.some((t) => t.cn === A), 'CDL 값은 다른 자료 실 · 끝자리 빠짐 잡힘');
  }
  const J4 = 'LF102335LF102350LF102345LF102336';
  const jo = await run([xls(EX, [[A, J4.slice(0, 20)]]), xls(CAR, [[A, J4]]), xls('Z LIST.xlsx', [[A, 'LF999999']])]);
  ok(jo.records[A].sl === J4 && jo.records[A].sl_conflict.length === 3, `이어 붙은 긴 씰은 종전 뜻대로 ${jo.records[A].sl}`);

  console.log('⑨ 컨번호·무게가 적힌 값은 실이 아니다');
  const x1 = await run([xls(EX, [[A, A]]), xls(CAR, [[A, 'ES123456']])]), x0 = await run([xls(CAR, [[A, 'ES123456']]), xls(EX, [[A, A]])]);
  ok(!x1.sealAux.cns[A] && !x1.records[A].sl_conflict && !x0.records[A].sl_conflict && x0.records[A].sl === 'ES123456', '세관 칸의 컨번호는 고르지 않는다');
  const x2 = await run([cus, xls(CAR, [[A, A.slice(0, 10)]])]);
  ok(x2.records[A].sl === 'MLPH046339' && !x2.records[A].sl_conflict, '선사 칸의 컨번호는 다른 자료 실에 안 넣는다');
  const wcar = (() => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Container No', 'Seal No', 'Weight', 'POD'], [B, '20130', 20130, 'KRPTK']]), 'S'); return { name: CAR, buffer: new Uint8Array(XLSX.write(wb, { bookType: 'xlsx', type: 'array' })) }; })();
  const x3 = await run([cus, wcar]);
  ok(x3.records[B].sl === '555555' && !x3.records[B].sl_conflict, `무게와 같은 숫자는 견줌에서 뺀다 ${J(x3.records[B].sl_conflict)}`);

  console.log('⑩ 한 대도 못 읽은 파일');
  const bad = xls('BROKEN DischargeList.xlsx', []);
  const e1 = await run([cus, { ...bad, sealOnly: true }]), e2 = await run([cus, bad]);
  ok([e1, e2].every((q) => !q.sealAux.files.includes(bad.name) && q.sealAux.empty.includes(bad.name) && q.sealAux.files.includes(EX)), '읽은 파일로 안 친다');

  console.log(fail ? `✗ 실패 ${fail}` : '✓ 모두 통과');
  process.exit(fail ? 1 : 0);
})();
