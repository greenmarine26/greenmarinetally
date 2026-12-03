// 5.37 연막검사 — RZOR 선적 입력(수석 엑셀 LOAD.xlsm 흡수). R133W 실자료 고정본으로 실소스(src/rzorLoad.js)를 돌려 엑셀 결과와 견준다.
//   고정본 tools/fixtures/rzor_r133w_load.json — 선사 LOADING LIST(LLIST.xls) 줄 · 엑셀 Lseq 193줄 · 엑셀 Llist Sp_wgt(플랜 무게) · STOWAGE PLAN 샤시표.
const path = require('path');
const fs = require('fs');
const ROOT = process.argv[2] || process.cwd();
let fail = 0;
const ok = (c, m, d) => { console.log((c ? '  ✓ ' : '  ✗ ') + m + (c ? '' : ' — ' + (d || ''))); if (!c) fail++; };
(async () => {
  globalThis.localStorage = { getItem: () => '', setItem() {}, removeItem() {} };
  const L = await import(path.join(ROOT, 'src/rzorLoad.js'));
  const XLSX = require(path.join(ROOT, 'node_modules/xlsx'));
  const FX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/rzor_r133w_load.json'), 'utf8'));

  // ① LOADING LIST 읽기 — PLAN W/T · F/E(ITEM «공컨테이너») · 규격
  const lm = L.parseRzorLoadingList(FX.listRows);
  ok(lm && Object.keys(lm).length === 193, `LOADING LIST 193대 읽음 (${lm && Object.keys(lm).length})`);
  ok(lm && lm.UETU7254462 && lm.UETU7254462.planWt === 12099.277 && lm.UETU7254462.gross === 4199.277, 'UETU7254462 PLAN W/T 12099.277 · Gross 4199.277', JSON.stringify(lm && lm.UETU7254462));
  ok(L.parseRzorLoadingList([['x'], ['CONTAINER', 'SEAL']]) === null, '머리줄(CONTAINER·PLAN W/T)이 없으면 null — 빈 것으로 넘기지 않는다');

  // ② 엑셀 입력 순서 그대로 다시 넣기 — 막힘 0 · 순번·자리·규격·F/E·샤시 코드·Wgt_id 같음
  let list = [], blocked = [];
  const seq = FX.seq;
  for (let i = 0; i < seq.length;) {
    const s = seq[i];
    const pair = s.code === 1 && seq[i + 1] && seq[i + 1].code === 2;
    const p = L.rzorParsePos(s.pos);
    const first = { cn: s.cn, ...(lm[s.cn] || {}) };
    const second = pair ? { cn: seq[i + 1].cn, ...(lm[seq[i + 1].cn] || {}) } : null;
    const items = [{ cn: first.cn, pos: s.pos, sz: L.rzorSzTpOf(first.sztp).sz }];
    if (second) items.push({ cn: second.cn, pos: L.rzorPosCode(p.deck, p.pos + 1, p.line), sz: L.rzorSzTpOf(second.sztp).sz });
    const why = L.rzorCheckAdd(list, items);
    if (why) blocked.push(`${s.cn} ${why}`);
    const ent = L.rzorBuildEntries({ list, deck: p.deck, pos: p.pos, line: p.line, ground: !!s.gr, first, second });
    ent.forEach((e, k) => list.push({ ...e, id: `x${list.length + k}`, at: list.length + k }));
    i += pair ? 2 : 1;
  }
  ok(!blocked.length, `엑셀 193줄을 다시 넣어 막힘 0 (${blocked.length})`, blocked.slice(0, 3).join(' / '));
  const same = (k) => seq.filter((s, i) => list[i] && String(list[i][k]) === String(s[k])).length;
  for (const k of ['n', 'pos', 'cn', 'sztp', 'fe', 'code', 'gr']) ok(same(k) === 193, `엑셀 Lseq 와 같은 ${k} 193/193 (${same(k)})`);

  // ③ 엑셀 매크로가 막던 것 — 이미 넣은 번호 · 같은 자리 · 샤시 초과
  ok(/입력한 번호입니다/.test(L.rzorCheckAdd(list, [{ cn: seq[0].cn, pos: 'C2608', sz: '40' }])), '이미 넣은 번호는 «입력한 번호입니다»');
  ok(/중복되는 셀입니다/.test(L.rzorCheckAdd(list, [{ cn: 'ABCD1234567', pos: seq[0].pos, sz: '40' }])), '같은 자리는 «중복되는 셀입니다»');
  ok(/샤시 초과/.test(L.rzorCheckAdd([], [{ cn: 'AAAA1111111', pos: 'C2001', sz: '20' }, { cn: 'BBBB2222222', pos: 'C2101', sz: '40' }])), '20\' 다음 40\' 짝은 «샤시 초과 물량 입니다»');
  ok(/자리를 다시/.test(L.rzorCheckAdd([], [{ cn: 'AAAA1111111', pos: 'C2709', sz: '40' }])), '칸 27·줄 9 같은 없는 자리는 막는다');

  // ④ STOWAGE PLAN 모양 — 덱 대수 · 샤시표 · 무게(PLAN W/T, 그라운드 −2000/−4000) = 엑셀 Sp_wgt
  const plan = L.rzorSeqToPlan({ list, listMap: lm, containers: [], voy: 'R133W' });
  const n = Object.fromEntries(plan.decks.map((d) => [d.deck, d.slots.length]));
  ok(n.D === 106 && n.C === 72 && n.U === 15 && plan.total === 193, `덱 D 106 · C 72 · U 15 (${JSON.stringify(n)})`);
  const cap = Object.fromEntries(plan.decks.map((d) => [d.deck, d.capacity]));
  ok(['D', 'C', 'U'].every((d) => JSON.stringify(cap[d]) === JSON.stringify(FX.capacity[d])), `샤시표 = 실물 STOWAGE PLAN D [4,55] · C [6,64] · U [15,0] (${JSON.stringify(cap)})`);
  const slots = plan.decks.flatMap((d) => d.slots);
  const wtSame = slots.filter((s) => Math.abs((s.wtExact || 0) - (FX.spWgt[s.cn] || 0)) < 0.01).length;
  ok(wtSame === 193, `무게 = 엑셀 Sp_wgt 193/193 (${wtSame})`);
  const u = slots.find((s) => s.cn === 'UETU7254462');
  ok(u && u.wt === 8099 && u.ground, `UETU7254462 그라운드 12,099 − 4,000 = 8,099 (${u && u.wt})`);
  ok(plan.noPlan === 0 && plan.lolo === 47, `PLAN W/T 없는 컨 0 · LOLO 47 = 수석 마감텔리 갠트리 40' 풀 26 + 엠티 21 (${plan.noPlan} · ${plan.lolo})`);
  const lf = slots.filter((s) => s.lolo);
  ok(lf.filter((s) => s.fe === 'F').length === 26 && lf.filter((s) => s.fe === 'E').length === 21, `LOLO 풀 26 · 엠티 21 (5.37-01 · ${lf.filter((s) => s.fe === 'F').length}/${lf.filter((s) => s.fe === 'E').length})`);
  const w2 = L.rzorSlotWeight(null, { wt: 5000 }, true, '20');
  ok(w2.wt === null && w2.noPlan === true, 'PLAN W/T 를 모르면 무게를 비우고 noPlan(Gross·VGM 으로 대신하지 않는다 — 감사 중-2)');
  const lug = slots.find((s) => s.cn === 'SPSU2009664');
  ok(lug && lug.flags.includes('LUG') && /20 GP/.test(lug.iso), `«20'L» SPSU2009664 = 수화물 표식 LUG (감사 중-1 · ${lug && JSON.stringify(lug.flags)})`);
  ok(plan.decks.length === 3 && plan.decks.map((d) => d.lines).join() === '8,8,3', `덱 셋 늘 그림 · 줄 D 8 · C 8 · U 3 (${plan.decks.map((d) => d.deck + d.lines).join()})`);
  ok(/26칸에는 짝을/.test(L.rzorCheckAdd([], [{ cn: 'AAAA1111111', pos: 'C2601', sz: '20' }, { cn: 'BBBB2222222', pos: 'C2701', sz: '20' }])), '26칸 20+20 짝은 이유를 말하고 막는다');
  const e26 = L.rzorBuildEntries({ list: [], deck: 'C', pos: 26, line: 1, first: { cn: 'CCCC3333333', sztp: "40'H" } });
  const p26 = L.rzorSeqToPlan({ list: e26.map((e, i) => ({ ...e, id: 'z' + i })), listMap: { CCCC3333333: { planWt: 10000 } } });
  ok(p26.decks.find((d) => d.deck === 'C').slots[0].span === 1, '26칸 40피트는 한 칸(옆 칸이 없다)');
  const eN = L.rzorBuildEntries({ list, deck: 'C', pos: 20, line: 8, first: { cn: 'DDDD4444444', sztp: "40'H" }, n: 7 });
  ok(eN[0].n === 7, '순번을 주면 그 순번으로(지우고 다시 넣기)');

  // ⑤ 엑셀 내보내기 — 시퀀스 시트 머리·줄 · STOWAGE PLAN 엑셀(있던 내보내기)이 이 모양을 그대로 받는다
  const wb = L.buildRzorSeqWorkbook(XLSX, { list, voy: 'R133W', date: '2026-12-03' });
  const aoa = XLSX.utils.sheet_to_json(wb.Sheets.Lseq, { header: 1, defval: '' });
  ok(aoa[1][0] === 'SEQUENCE SHEET(LOADING)' && aoa[4][0] === 'Seq' && aoa.length === 5 + 193, `시퀀스 시트 193줄 (${aoa.length - 5})`);
  ok(aoa[5][2] === 'C0103' && aoa[5][3] === 'LYGU4030789' && aoa[5][6] === 4 && aoa[2][13] === 0 && aoa[2][14] === 47, `첫 줄 C0103 LYGU4030789 C 4 · 그라운드 20' 0 · 40' 47 (${aoa[5].slice(0, 9)} · ${aoa[2][13]}/${aoa[2][14]})`);
  const PE = await import(path.join(ROOT, 'src/rzorPlanExcel.js'));
  let pw = null; try { pw = PE.buildCheckerPlanWorkbook(XLSX, { plan, vsl: 'RIZHAO ORIENT', voy: 'R133W', date: '2026-12-03' }); } catch (e) { ok(false, 'STOWAGE PLAN 엑셀 만들기', e.message); }
  if (pw) {
    const ws = pw.Sheets[pw.SheetNames[0]];
    const txt = Object.keys(ws).filter((k) => k[0] !== '!').map((k) => String(ws[k].v)).join('|');
    ok(/UETU7254462/.test(txt) && /\|8099\|/.test(txt), 'STOWAGE PLAN 엑셀에 UETU7254462 · 8099 가 실린다');
  }
  // ⑥ C/S(빈 샤시)·BULK — 샤시표에 들어가고 컨 대수에는 안 든다
  const cs = L.rzorBuildEntries({ list: [], deck: 'C', pos: 20, line: 8, mark: 'CS40' });
  const p2 = L.rzorSeqToPlan({ list: cs.map((e, i) => ({ ...e, id: 'c' + i })), listMap: {}, containers: [] });
  ok(cs[0].sztp === '40CS' && p2.total === 0 && JSON.stringify(p2.decks.find((d) => d.deck === 'C').capacity) === '[0,1]' && p2.decks.find((d) => d.deck === 'C').marks[0].wt === 4000, 'C/S 40 — 샤시 40\' 하나 · 무게 4000 · 컨 대수 0');

  console.log(fail ? `✗ 5.37 RZOR 선적 입력 연막검사 실패 ${fail}` : '✓ 5.37 RZOR 선적 입력 연막검사 통과');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('✗ 5.37 연막검사 오류', e); process.exit(1); });
