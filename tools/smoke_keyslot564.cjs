// 5.64 연막검사 — 키자리(자료에 없는 20피트 빈 컨이 실린 홀드 싱글자리) 한 벌: 빈 칸·바로 위 컨·트윈·없는 번호·초과 막기·키자리 의심·선적의 막힌 칸(화면·저장·추천·인쇄)을 실자료(OBWH 2823E 줄임본)와 실제 화면(jsdom)으로 잰다
'use strict';
const { verGe, curVer } = require('./verGe.cjs');   // 판 번호 견주기 한 벌
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'), path = require('path'), os = require('os');
const { execSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let bad = 0;
const ok = (m, c, d = '') => { console.log(`  ${c ? '✔' : '✘'} ${m}${c ? '' : ' — ' + String(d).slice(0, 700)}`); if (!c) bad++; };
const clone = (o) => JSON.parse(JSON.stringify(o));
const FX = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/obwh2823e_keyslot.json'), 'utf8'));
const K = FX.key, KEYS = ['07-03-02', '07-04-02', '07-05-04', '07-06-04', '11-05-02', '11-06-02', '11-07-04', '11-08-04', '15-07-02', '15-08-02'];
const base = () => { const v = clone(FX); delete v.shipDict; return v; };
const BLOCK = '키자리라 막아 놓은 칸입니다. 선사 지시로 싣는 컨이면 선적 자료에 들어옵니다.';
const GHOST = 'SPSU2099990', G40 = 'SPSU6099998';   // 자료에 없는 번호
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

(async () => {
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'ks564_'));
  const stub = './tools/stub_fbdb_mem.js';
  const alias = `--alias:firebase/app=${stub} --alias:firebase/database=${stub} --alias:firebase/storage=${stub}`;
  const pe = path.join(TMP, 'p.js'), po = path.join(TMP, 'p.cjs');
  fs.writeFileSync(pe, `export * as S from "${ROOT}/src/keySlots.js"; export * as U from "${ROOT}/src/utils.js"; export { reconcileSources } from "${ROOT}/src/sourceRecon.js"; export { runDiagnostics } from "${ROOT}/src/diagnostics.js"; export { computeTallyData } from "${ROOT}/src/tallyReport.js"; export { mfnPackOf } from "${ROOT}/src/mfnList.js"; export * as P from "${ROOT}/src/planEditCore.js";`);
  execSync(`npx esbuild "${pe}" --bundle --platform=node --format=cjs --loader:.js=jsx --loader:.jsx=jsx --loader:.png=dataurl --jsx=automatic --outfile="${po}" --log-level=error`, { cwd: ROOT, stdio: 'pipe' });
  const { S, U, reconcileSources, runDiagnostics, computeTallyData, mfnPackOf, P } = require(po);
  const L20 = Object.values(FX.loading.ediContainers).find((c) => +c.bay % 2 === 1), L40 = Object.values(FX.loading.ediContainers).find((c) => +c.bay % 2 === 0);

  console.log('[1] 표와 빈 칸');
  {
    const v = base(), I = S.keySlotInfoOf(v);
    ok('OBWH 열 칸 — 검수사가 알려 준 칸 그대로', JSON.stringify(S.KEY_SLOTS.OBWH.slots) === JSON.stringify(KEYS) && Object.keys(S.KEY_SLOTS).length === 1);
    ok('자료에 컨이 없는 키자리 열 칸이 모두 열려 있다', I.slots.map((s) => s.key).join() === KEYS.join(), I.slots.map((s) => s.key).join());
    const up = { '07-03-02': 'SPSU2742331', '07-04-02': 'SPSU2876752', '07-05-04': 'SPSU6387786', '07-06-04': 'SJLU4721258', '11-05-02': 'SPSU2081226', '11-06-02': 'SPSU2277625', '11-07-04': 'JDSU1877221', '11-08-04': 'CICU9645943', '15-07-02': 'SPSU2511245', '15-08-02': 'SPSU2732565' };
    ok('바로 위 컨 열 대 — 20피트 여섯 · 짝수 베이 40피트 넷(원자료 자리로 따로 셈)', Object.entries(up).every(([k, cn]) => S.keyBelowOf(I, cn).map((s) => s.key).join() === k) && I.above.size === 10, JSON.stringify([...I.above].map(([c, s]) => [c, s.map((x) => x.key)])));
    ok('두 단 위 컨은 아니다(07-03-06 SPSU6977740)', !S.keyBelowOf(I, 'SPSU6977740').length);
    const mate = Object.values(v.discharge.ediContainers).find((c) => +c.bay === 5 && c.row === '03' && c.tier === '04');
    ok('트윈 — 뒤(07)만 키자리 위여도 두 대를 넘기면 잡는다 · 앞(05) 혼자는 아니다', !!mate && S.keyBelowOf(I, [mate.cn, 'SPSU2742331']).length === 1 && !S.keyBelowOf(I, [mate.cn]).length, mate && mate.cn);
    const o = base(); o.key = 'TNJP_1'; o.info = { vsl: 'TNJP' };
    ok('다른 배는 추정하지 않는다', !S.keySlotInfoOf(o).slots.length && !S.keyUnknownOf(o, '9990') && !S.keyExtraBlocked(o, 'discharge', GHOST, { size: '20', fe: 'E' }));
    const n = base(); delete n.key; n.info.vsl = 'OCEAN BLUE WHALE';
    ok('항차 키 없이 선박 이름으로 와도 알아본다', S.keySlotInfoOf(n).slots.length === 10);
    ok('빈 자료·필드 없음 — 오류 없이 답한다', S.keySlotInfoOf(null).slots.length === 0 && S.keySlotInfoOf({}).slots.length === 0 && S.keySlotInfoOf({ key: K }).slots.length === 10 && S.keySuspectsOf({ key: K, discharge: null }).suspects.size === 0 && S.keySuspectsOf(undefined).suspects.size === 0 && S.foldKeySuspects(null) === null);
  }
  console.log('[2] 자료로 컨이 있으면 보통 칸');
  {
    const one = (f) => { const v = base(); f(v); return S.keySlotInfoOf(v).slots.length; };
    const row = { cn: 'AAAU1111111', _slotKey: 'AAAU1111111', bay: '7', row: '03', tier: '02', iso: '22G1', fe: 'E', pod: 'KRPTK' };
    ok('양하 EDI 가 그 칸에', one((v) => { v.discharge.ediContainers.AAAU1111111 = row; }) === 9);
    ok('선적 계획이 그 칸에(베이 «07» 꼴)', one((v) => { v.loading.ediContainers.AAAU1111111 = { ...row, bay: '07', pod: 'CNYNT' }; }) === 9);
    ok('양하 원문의 통과화물이 그 칸에 — 그 컨 자리라 «키» 가 아니다', one((v) => { v.discharge.raw = { edi: { uploadedAt: 3, sizeBytes: 4, text: "UNB+UNOA:1+A+B'\nUNH+1+BAPLIE:1:911:UN:SMDG15'\nLOC+147+0070302::5'\nMEA+WT++KGM:2200'\nLOC+6+CNYNT'\nLOC+12+CNTAO'\nRFF+BM:1'\nEQD+CN+SPSU2099990+22G1+++4'\nNAD+CA+YTF:172:20'\nUNT+1+1'\n" } }; }) === 9);
    ok('터미널 선적 계획(카토스)·선사 시프팅 목록이 그 칸에', one((v) => { v.catosPlan = { load: { AAAU1111111: { to: '0070302' } } }; }) === 9 && one((v) => { v.restowList = { AAAU1111111: { from: '0170584', to: '0070302' } }; }) === 9);
    const LCN = Object.keys(base().loading.ediContainers)[0];
    ok('검수원·수석이 고른 자리는 풀지 못한다 — 실제 자리', one((v) => { Object.assign(v.loading.records[LCN], { bay_actual: '07', row_actual: '03', tier_actual: '02' }); v.discharge.records.SPSU2742331.bay_actual = '07'; Object.assign(v.discharge.records.SPSU2742331, { row_actual: '04', tier_actual: '02' }); }) === 10);
    ok('검수원·수석이 고른 자리는 풀지 못한다 — 정한 자리·옮긴 기록·수석 플랜 확정·수동 시프팅', one((v) => { Object.assign(v.loading.records[LCN], { bay_assign: '7', row_assign: '03', tier_assign: '02', bay: '7', row: '03', tier: '02', bay_orig: '9', row_orig: '03', tier_orig: '82' }); }) === 10
      && one((v) => { Object.assign(v.loading.ediContainers[LCN], { bay_edi0: v.loading.ediContainers[LCN].bay, row_edi0: v.loading.ediContainers[LCN].row, tier_edi0: v.loading.ediContainers[LCN].tier, bay: '07', row: '03', tier: '02' }); }) === 10
      && one((v) => { v.shiftManual = { AAAU1111111: { cn: 'AAAU1111111', from: '0170584', to: '0070302', at: 1 } }; }) === 10);
    ok('양하 EDI 가 아직 없으면(선적만 온 항차) 막힌 칸 그대로', one((v) => { delete v.discharge; }) === 10);
    ok('짝수 베이 40피트가 덮어도(06-03-02)', one((v) => { v.loading.ediContainers.AAAU1111111 = { ...row, bay: '6', iso: '45G1' }; }) === 9);
    ok('이웃 홀수 베이(05-03-02)는 그 칸이 아니다', one((v) => { v.loading.ediContainers.AAAU1111111 = { ...row, bay: '5' }; }) === 10);
    const v = base(); v.discharge.ediContainers.AAAU1111111 = row;
    ok('그 칸이 보통 칸이면 위 컨 신호도 없다', !S.keyBelowOf(v, 'SPSU2742331').length && S.keyBelowOf(v, 'SPSU2876752').length === 1);
    const m = base(); m.discharge.records.SPSU2742331 = { ...m.discharge.records.SPSU2742331, bay_actual: '07', row_actual: '01', tier_actual: '04' };
    ok('자리를 고친 컨은 실제 자리로 본다', !S.keyBelowOf(m, 'SPSU2742331').length);
  }
  {
    const I = S.keySlotInfoOf(base()), u = { 7: [{ bay: '7', row: '03', tier: '02' }, { bay: '7', row: '03', tier: '04' }] };
    const m = S.markKeyCells(u, I), a = S.markKeyCells(u, I, true), Pl = P.buildState([{ cn: L20.cn, iso: '22G1', bay: '09', row: '03', tier: '82', pol: 'KRPTK' }, { cn: L40.cn, iso: '45G1', bay: '10', row: '03', tier: '82', pol: 'KRPTK' }], [], [], { blockedOf: (p) => (S.keySlotAt(I, p.bay, p.row, p.tier) ? 'X' : '') });
    ok('칸 목록 — 막힌 칸만 표시 · 없는 키자리는 붙임 · 다른 배는 받은 목록 그대로', m['7'][0].key === true && !m['7'][1].key && a['7'].length === 5 && a['15'].length === 2 && S.markKeyCells(u, { slots: [] }) === u);
    ok('수석 편집 자리 — 한 대·40피트·여러 대 모두 막힌 칸에 못 놓는다', !P.placeAt(Pl, L20.cn, '07', '03', '02').ok && !P.placeAt(Pl, L40.cn, '06', '03', '02').ok && !P.placeMany(Pl, [{ cn: L20.cn, bay: '07', row: '03', tier: '02' }]).ok && P.placeAt(Pl, L20.cn, '07', '03', '04').ok);
  }
  console.log('[3] 자료에 없는 번호');
  {
    const v = base();
    ok('끝 4자리·숫자부 7자리·전체 번호 — 없으면 알린다', ['9990', '2099990', GHOST, 'spsu 2099990'].every((q) => S.keyUnknownOf(v, q)));
    ok('치는 도중(2·3·5·6자리 · 글자만)은 조용하다', ['99', '999', '20999', '209999', 'SPSU', 'SPSU2', ''].every((q) => !S.keyUnknownOf(v, q)));
    ok('양하·선적 자료에 있으면 조용하다', !S.keyUnknownOf(v, '2331') && !S.keyUnknownOf(v, 'SPSU2742331') && !S.keyUnknownOf(v, Object.keys(v.loading.ediContainers)[0]));
    ok('끝 4자리는 같아도 전체 번호가 없으면 알린다', S.keyUnknownOf(v, 'ABCU2742331'));
    ok('말 속의 끝 4자리(«9990 어디»)도', S.keyUnknownOf(v, '9990 어디 있어', '9990'));
    const has = (f, q = GHOST) => { const x = base(); f(x); return !S.keyUnknownOf(x, q); };
    ok('통과화물(EDI 원문)에 있으면 자료에 있는 번호', has((x) => { x.discharge.raw = { edi: { uploadedAt: 1, sizeBytes: 2, text: "UNB+UNOA:1+A+B'\nUNH+1+BAPLIE:1:911:UN:SMDG15'\nLOC+147+0170584::5'\nMEA+WT++KGM:2200'\nLOC+6+CNYNT'\nLOC+12+CNTAO'\nRFF+BM:1'\nEQD+CN+SPSU2099990+22G1+++4'\nNAD+CA+YTF:172:20'\nUNT+1+1'\n" } }; }));
    ok('검산 틀려 뺀 리스트 번호·X-RAY 리스트·시프팅 목록·터미널 선적 계획도 자료다', has((x) => { x.loading.ckBad = { [GHOST]: { src: '리스트' } }; }) && has((x) => { x.discharge.xrayList = { [GHOST]: true }; }) && has((x) => { x.restowList = { [GHOST]: { from: '0170584', to: '0170586' } }; }) && has((x) => { x.termPlan = { load: { [GHOST]: { fe: 'E' } } }; }));
    ok('터미널 양하 계획(카토스)에 있는 번호도 자료다 — 의심도 아니다', has((x) => { x.catosPlan = { dis: { [GHOST]: '0170584' } }; }) && (() => { const x = base(); x.catosPlan = { dis: { [GHOST]: '0170584' } }; x.discharge.completed[GHOST] = { at: 1, src: 'term', iso: '22G1', fe: 'E' }; return S.keySuspectsOf(x).suspects.size === 0 && S.keySlotInfoOf(x).slots.length === 10; })());
    {
      const w = (f) => { const x = base(); f(x); return x; };
      const cnt = { 초과기록40: w((x) => { x.discharge.extras = { [G40]: { size: '40HC', fe: 'E', flag: 'extra' } }; x.discharge.completed[G40] = { at: 1, by: '검수원', flag: 'extra', size: '40HC', fe: 'E' }; }), MFN목록: w((x) => { x.discharge.mfnList = { items: { [G40]: { cn: G40, iso: '45G1', fe: 'F' } } }; }), 풀완료: w((x) => { x.discharge.completed[G40] = { at: 1, src: 'term', iso: '22G1', fe: 'F' }; }) };
      ok('앱이 이미 세는 컨(초과 기록·MFN 목록·풀 완료)을 조회하면 빨간 안내가 없다', Object.values(cnt).every((x) => S.keyUnknownKind && S.keyUnknownKind(x, G40) === '' && S.keyUnknownKind(x, '9998') === ''), JSON.stringify(Object.entries(cnt).map(([n, x]) => [n, S.keyUnknownOf(x, G40), S.keyUnknownOf(x, '9998')])));
      const dq = w((x) => { x.discharge.completed[GHOST] = { at: 1, src: 'term' }; }), sq = w((x) => { x.discharge.completed[GHOST] = { at: 1, src: 'term', iso: '22G1', fe: 'E' }; });
      ok('규격을 모르는 완료는 «키자리인지 확인» 까지만 · 의심은 빨간 안내 그대로(가린 뒤에도)', !!S.keyUnknownKind && S.keyUnknownKind(dq, '9990') === 'doubt' && !S.keyUnknownOf(dq, GHOST) && S.keyUnknownOf(sq, GHOST) && S.keyUnknownOf(S.foldKeySuspects(sq), '9990'));
      ok('조회만 넓혔다 — 초과 막기와 의심은 그대로', S.keyExtraBlocked(dq, 'discharge', GHOST, { size: '20', fe: 'E' }) && S.keySuspectsOf(sq).suspects.has(GHOST) && !S.knownCnsOf(dq).has(GHOST));
    }
    ok('검수원이 고친 칸만 든 행은 자료가 아니다(풀리는 길은 리스트·EDI 하나)', !has((x) => { x.discharge.records[GHOST] = { iso: '22G1', iso_orig: '', edits: { iso: [{ from: null, to: '22G1' }] } }; x.discharge.ediContainers[GHOST] = { iso: '22G1' }; }));
  }
  console.log('[4] 초과 컨 추가');
  {
    const v = base(), B = (cn, info, x = v, m = 'discharge') => S.keyExtraBlocked(x, m, cn, info);
    ok('자료에 없는 번호 + 20피트 + 공 — 막는다', B(GHOST, { size: '20', fe: 'E' }));
    ok('풀컨·40피트·45피트·선적은 종전대로', !B(GHOST, { size: '20', fe: 'F' }) && !B(G40, { size: '40HC', fe: 'E' }) && !B(G40, { size: '45', fe: 'E' }) && !B(GHOST, { size: '20', fe: 'E' }, v, 'loading') && !B(GHOST, {}));
    ok('자료에 있는 번호는 종전대로', !B('SPSU2742331', { size: '20', fe: 'E' }));
  }
  console.log('[5] 터미널이 내린 것으로 온 컨');
  {
    const run = (x) => { U.attachCatosPlanToSec(x); const ss = U.shiftCnSetOf(x.key, x); const D = U.ptkDischargeUnitsOf(x), P = U.progressOf(x.discharge, 'discharge', ss, null), R = reconcileSources(x, 'discharge', { voyageKey: K }); return { D, P, R, n: D.set.size, mfn: D.mfn.size, ex: D.extra.size, sus: D.keySus.size, dbt: D.keyDoubt.size }; };
    const z = run(base()), N = z.n;
    ok('기준 — 의심 없음 · 받은 항차 그대로(같은 객체)', z.sus === 0 && z.mfn === 0 && z.ex === 0 && (() => { const x = base(); return S.foldKeySuspects(x) === x; })());
    const AT = Object.values(FX.discharge.completed)[0].at;
    const mk = (o = {}, f = null) => { const x = base(); x.discharge.completed[GHOST] = { at: AT, by: '', src: 'term', equip: '1호기', ...o }; if (f) f(x); return x; };
    const a = run(mk({ iso: '22G1', fe: 'E' }));
    ok('20피트·공 확인 — 총계·완료·MFN·추가분·무적 어디에도 안 든다', a.n === N && a.P.ptk.total === N && a.P.ptk.done === z.P.ptk.done && a.P.extra === 0 && a.mfn === 0 && a.ex === 0 && a.sus === 1, JSON.stringify([a.n, N, a.P.ptk, a.P.extra, a.mfn, a.ex, a.sus]));
    ok('자료별 대조 — 어긋남 0 그대로 · 의심은 번호로 따로 · 완료 수에도 안 든다', a.R.total === 0 && a.R.keySus.map((x) => x.cn).join() === GHOST && a.R.sources.done.n === z.R.sources.done.n && !a.R.mfn);
    const dg = runDiagnostics({ containers: [], voyage: mk({ iso: '22G1', fe: 'E' }), mode: 'discharge', voyageKey: K });
    const al = (Array.isArray(dg) ? dg : (dg && dg.alerts) || []).find((x) => x.code === 'key_suspect');
    ok('자료 점검 상자 — «키자리 의심 1대 — 다시 실어야 합니다» + 번호', !!al && al.msg.includes('키자리 의심 1대 — 다시 실어야 합니다') && al.msg.includes(GHOST), al && al.msg);
    ok('마감텔리 — 의심 전과 같은 표 · MFN 목록에 없음', JSON.stringify({ ...computeTallyData(mk({ iso: '22G1', fe: 'E' }), 'discharge'), date: 0 }) === JSON.stringify({ ...computeTallyData(base(), 'discharge'), date: 0 }) && !Object.keys(U.mfnItemsOf(mk({ iso: '22G1', fe: 'E' }))).length);
    const viaMfn = run(mk({}, (x) => { x.discharge.mfnList = { items: { [GHOST]: { cn: GHOST, iso: '22G1', fe: 'E', pod: 'KRPTK' } } }; }));
    ok('규격이 이동지시 목록(mfnList)에 있어도 같다', viaMfn.n === N && viaMfn.mfn === 0 && viaMfn.sus === 1);
    const viaEx = run(mk({ src: undefined, by: '검수원', flag: 'extra', size: '20', fe: 'E' }, (x) => { x.discharge.extras = { [GHOST]: { size: '20', fe: 'E', flag: 'extra' } }; }));
    ok('앞 판에서 초과로 저장된 20피트 공도 같다', viaEx.n === N && viaEx.sus === 1);
    const un = run(mk());
    ok('규격·풀/공을 모르면 종전대로 MFN 으로 세고 «키자리인지 확인» 꼬리표', un.n === N + 1 && un.mfn === 1 && un.sus === 0 && un.dbt === 1 && un.R.mfn.items[0].tag.includes('키자리인지 확인') && U.markDischargeUnit({ cn: GHOST }, un.D)._keyDoubt === true, JSON.stringify([un.n, un.mfn, un.sus, un.dbt]));
    const hand = run(mk({ src: undefined, by: '검수원' }));
    ok('검수원 손 완료(규격 모름)는 종전대로 추가분', hand.n === N + 1 && hand.ex === 1 && hand.mfn === 0 && hand.sus === 0);
    const full = run(mk({ iso: '22G1', fe: 'F' })), f40 = run(mk({ iso: '45G1', fe: 'E' }));
    ok('풀컨·40피트로 확인되면 종전 MFN · 꼬리표 없음', full.mfn === 1 && !full.dbt && !full.sus && f40.mfn === 1 && !f40.dbt && !f40.sus);
    ok('자료끼리 풀/공이 다르면 모르는 것', run(mk({ iso: '22G1', fe: 'E' }, (x) => { x.discharge.termWork = { [GHOST]: { at: AT, fe: 'F' } }; })).dbt === 1);
    ok('누락 표식은 내린 컨이 아니다', run(mk({ iso: '22G1', fe: 'E', flag: 'missing' })).sus === 0);
    const list = run(mk({ iso: '22G1', fe: 'E' }, (x) => { x.discharge.records[GHOST] = { cn: GHOST, _customs: true, _source: 'x.xls', iso: '22G1', fe: 'E' }; }));
    ok('리스트가 나중에 오면 저절로 정상 양하(완료까지)', list.n === N + 1 && list.sus === 0 && list.mfn === 0 && list.ex === 0 && list.P.ptk.done === z.P.ptk.done + 1);
    const edi = run(mk({ iso: '22G1', fe: 'E' }, (x) => { x.discharge.ediContainers[GHOST] = { cn: GHOST, _slotKey: GHOST, bay: '7', row: '03', tier: '02', iso: '22G1', fe: 'E', pod: 'KRPTK' }; }));
    ok('EDI 가 나중에 와도 정상 양하 · 그 칸은 보통 칸', edi.n === N + 1 && edi.sus === 0);
    const hold = run((() => { const x = base(); x.discharge.liveHold = { n: 1, whole: false, cns: { [GHOST]: { at: AT, equip: '' } } }; return x; })());
    ok('수집기가 보류한 컨(liveHold — 규격 없음)은 대수 그대로 · 확인 꼬리표 재료', hold.n === N && hold.sus === 0 && hold.dbt === 1);
    const all = run(mk({ iso: '22G1', fe: 'E' }, (x) => { KEYS.forEach((k, i) => { const [b, r, t] = k.split('-'); const cn = `AAAU00000${10 + i}`; x.loading.ediContainers[cn] = { cn, _slotKey: cn, bay: b, row: r, tier: t, iso: '22G1', fe: 'F', pol: 'KRPTK' }; }); }));
    ok('열 칸이 모두 보통 칸인 항차면 키자리 의심이 없다(종전 MFN)', all.sus === 0 && all.mfn === 1);
    const oth = mk({ iso: '22G1', fe: 'E' }); oth.key = 'STSE_1'; oth.info = { vsl: 'STSE' }; const o2 = run(oth);
    ok('다른 배는 종전대로 MFN', o2.mfn === 1 && o2.sus === 0 && o2.dbt === 0);
    //  문지기 — completed 를 바로 세는 화면이 같은 답을 보게 가렸다가 보관 때 그대로 되돌린다
    const raw = mk({ iso: '22G1', fe: 'E' }), g = S.foldKeySuspects(raw);
    ok('문지기 — 완료 기록에서 가리고(원본은 안 건드림) 의심은 계속 안다', !g.discharge.completed[GHOST] && !!raw.discharge.completed[GHOST] && S.keySuspectsOf(g).suspects.has(GHOST) && Object.keys(g.discharge.completed).length === Object.keys(FX.discharge.completed).length);
    ok('보관 때 원래 기록 그대로', JSON.stringify(U.restoreStaleRawEdi(g).discharge.completed[GHOST]) === JSON.stringify(raw.discharge.completed[GHOST]) && !('_keyHeld' in U.restoreStaleRawEdi(g).discharge));
    const later = clone(g); later.discharge.records[GHOST] = { cn: GHOST, _customs: true, _source: 'x.xls', iso: '22G1' };
    ok('가린 뒤 리스트가 오면 완료가 되살아난다', !!S.foldKeySuspects(later).discharge.completed[GHOST]);
  }

  console.log('[6] 실제 화면');
  const ent = path.join(TMP, 'e.jsx'), out = path.join(TMP, 'e.js');
  fs.writeFileSync(ent, [
    `import React from "${ROOT}/node_modules/react/index.js";`, `import { createRoot } from "${ROOT}/node_modules/react-dom/client.js";`,
    `import VoyagePage from "${ROOT}/src/pages/VoyagePage.jsx";`, `import { KeySlotHost, KeySuspectLine } from "${ROOT}/src/components/KeySlotNotice.jsx";`,
    `import PositionEditModal from "${ROOT}/src/components/PositionEditModal.jsx"; import PrintableCargoPlanV2 from "${ROOT}/src/components/PrintableCargoPlanV2.jsx"; import PrintableBayDetail from "${ROOT}/src/components/PrintableBayDetail.jsx"; import LoadingPlanEdit from "${ROOT}/src/components/LoadingPlanEdit.jsx"; import BayPlan from "${ROOT}/src/components/BayPlan.jsx"; import { keySlotInfoOf } from "${ROOT}/src/keySlots.js";`,
    `import { fbAddExtraContainer, fbCompleteContainer, fbSetActualPosition, fbReassignContainerPosition, fbPlaceAndCompleteLoading, fbCommitPlan } from "${ROOT}/src/firebase.js"; import { setActiveWorkChoice } from "${ROOT}/src/workChoice.js"; import { speakDone } from "${ROOT}/src/voice.js";`,
    `let root = null; const R = (x) => { if (!root) root = createRoot(document.getElementById('root')); root.render(x); };`,
    `const el = (v, key, mode) => React.createElement(React.Fragment, null, React.createElement(KeySlotHost, { voyages: { [key]: v } }), React.createElement(VoyagePage, { voyageKey: key, voyage: v, inspector: '연막', inspectors: [], portMisData: {}, pilotForecast: {}, onGoHome() {}, onModeChange() {}, initModeOverride: mode }));`,
    `window.__T = { go: (j, k, m = 'discharge') => R(el(JSON.parse(j), k, m)), fbAddExtraContainer, fbCompleteContainer, fbSetActualPosition, fbReassignContainerPosition, fbPlaceAndCompleteLoading, fbCommitPlan, speakDone, setActive: setActiveWorkChoice,`,
    ` pos: (j, k, cn) => { const v = JSON.parse(j); const all = Object.values(v.loading.ediContainers).map((c) => ({ ...c, ...(v.loading.records[c.cn] || {}), _mode: 'loading', _ptk: true })); window.__saved = []; const T = {}; const N = (() => { T.x = 1; return null; }); R(React.createElement(React.Fragment, null, React.createElement(KeySlotHost, { voyages: { [k]: v } }), React.createElement(PositionEditModal, { open: true, voyage: v, container: all.find((c) => c.cn === cn), allContainers: all, onClose: N, shipCode: 'OBWH', onSave: async (...a) => { window.__saved.push(a); return { ok: true }; } }))); },`,
    ` bay: (j, k, mode) => { const v = JSON.parse(j); R(React.createElement(BayPlan, { keyInfo: keySlotInfoOf(v), containers: Object.values(v[mode].ediContainers), compMap: {}, xrayMap: {}, mode, onOpenContainer() {}, shipName: 'OBWH', voyageInfo: v.info })); },`,
    ` cargo: (j, mode, ki) => { const v = JSON.parse(j); R(React.createElement(PrintableCargoPlanV2, { containers: Object.values(v[mode].ediContainers), mode, voyageInfo: v.info, shipName: v.info.vsl, ...(ki ? { keyInfo: keySlotInfoOf(v) } : {}), onClose() {} })); },`,
    ` detail: (j, mode, ki) => { const v = JSON.parse(j); R(React.createElement(PrintableBayDetail, { containers: Object.values(v[mode].ediContainers), mode, voyageInfo: v.info, shipName: v.info.vsl, ...(ki ? { keyInfo: keySlotInfoOf(v) } : {}), onClose() {} })); },`,
    ` plan: (j, k) => R(React.createElement(LoadingPlanEdit, { voyage: JSON.parse(j), voyageKey: k, inspector: '연막', onClose() {} })),`,
    ` clear: () => R(null),`,
    ` chief: (j) => R(React.createElement(KeySuspectLine, { voyage: JSON.parse(j) })) };`,
  ].join('\n'));
  execSync(`npx esbuild "${ent}" --bundle --loader:.jsx=jsx --loader:.js=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic --external:fs --external:path --external:url ${alias} --outfile="${out}" --log-level=error`, { cwd: ROOT, stdio: 'pipe' });
  const src = fs.readFileSync(out, 'utf8');
  const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
  const boot = (V, code = src) => {
    const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
    const W = dom.window, d = W.document, errs = [], said = [];
    W.addEventListener('error', (e) => errs.push(e.message)); W.console.warn = () => {}; W.console.log = () => {};
    W.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
    W.scrollTo = () => {}; W.scrollBy = () => {}; W.HTMLElement.prototype.scrollIntoView = function () {};
    W.global = W; W.SpeechSynthesisUtterance = function (t) { this.text = t; }; W.speechSynthesis = { speak(u) { said.push(u.text); }, cancel() {}, getVoices() { return []; } }; W.alert = (m) => said.push('[alert]' + m);
    W.localStorage.setItem('gm_equip_no', '1호기'); W.localStorage.setItem('master_active_inspector_v1', '연막');
    W.__memdb = { voyages: { [K]: clone(V) }, ship_bay_dict_v3: { OBWH: clone(FX.shipDict) } }; W.__fbShipBayDict = { OBWH: clone(FX.shipDict) };
    W.eval(code);
    const H = { W, d, T: W.__T, errs, said, txt: (b) => b.textContent.replace(/\s+/g, ' ').trim(), body: () => d.body.textContent.replace(/\s+/g, ' ') };
    H.click = async (b, ms = 300) => { if (b) { b.dispatchEvent(new W.MouseEvent('click', { bubbles: true })); await sleep(ms); } return !!b; };
    H.btn = (re) => [...d.querySelectorAll('button')].find((b) => re.test(H.txt(b)) && !b.disabled);
    H.until = async (fn, ms = 5000) => { const e = Date.now() + ms; let v = fn(); while (!v && Date.now() < e) { await sleep(60); v = fn(); } return v; };
    H.type = async (inp, t, ms = 350) => { if (!inp) return false; Object.getOwnPropertyDescriptor(W.HTMLInputElement.prototype, 'value').set.call(inp, t); inp.dispatchEvent(new W.Event('input', { bubbles: true })); await sleep(ms); return true; };
    H.end = () => { try { W.close(); } catch (e) { /* 끝 */ } };
    return H;
  };
  const only = (keep) => { const v = base(); for (const cn of keep) delete v.discharge.completed[cn]; return v; };
  {
    const H = boot(base()); H.T.bay(JSON.stringify(base()), K, 'discharge'); await sleep(500);
    const marks = () => [...H.d.querySelectorAll('[data-key-slot]')].map((x) => `${x.getAttribute('data-key-slot')}${H.txt(x)}`).sort().join();
    ok('베이 그림(양하) — 열 칸이 «키»', marks() === KEYS.map((k) => k + '키').sort().join(), marks());
    H.T.bay(JSON.stringify(base()), K, 'loading'); await sleep(400);
    ok('베이 그림(선적) — 열 칸이 막힌 칸(X·«키»)', marks() === KEYS.map((k) => k + '키').sort().join() && H.d.querySelectorAll('[data-key-blocked] svg').length === 10, marks());
    H.said.length = 0; await H.click(H.d.querySelector('[data-key-blocked]'));
    ok('누르면 막힌 까닭만', H.said.join() === '[alert]' + BLOCK, H.said.join('|')); H.end();
  }
  {   // 작업 카드 → 완료 → 띠
    const UP = 'SPSU2742331', V = only([UP]), H = boot(V); H.T.go(JSON.stringify(V), K); await sleep(500);
    H.T.speakDone({ cn: 'SPSU6977740' });
    await H.type(await H.until(() => H.d.querySelector('[data-vsearch] input')), '2331', 500);
    ok('리스트 탭 — 있는 번호는 빨간 안내 없음', !H.d.querySelector('[data-key-unknown]'));
    await H.type(H.d.querySelector('[data-vsearch] input'), '9990', 1200);
    ok('리스트 탭 — 없는 번호면 빨간 안내 + 짧은 음성', !!H.d.querySelector('[data-key-unknown]') && H.body().includes('자료에 없는 번호입니다. 번호를 다시 보고, 맞으면 키자리 컨일 수 있습니다. 내리지 마세요. 이미 내렸으면 다시 실어 놓으세요.') && H.said.some((t) => /키자리 컨일 수 있습니다/.test(t)), H.said.join('|'));
    H.said.length = 0;
    await H.T.fbCompleteContainer(K, 'discharge', UP, '연막', 'normal', '', '1호기'); H.T.speakDone({ cn: UP }); await sleep(200);
    const band = H.d.querySelector('[data-key-band]');
    ok('완료하면 띠 «🔑 이 아래는 키자리 컨입니다. 내리지 마세요.» — 누를 것 없음', !!band && band.getAttribute('data-key-band') === '07-03-02' && H.txt(band).includes('🔑 이 아래는 키자리 컨입니다. 내리지 마세요.') && !band.querySelector('button') && /pointer-events-none/.test(band.className), H.body().slice(0, 200));
    ok('완료 음성 끝에 한 번만', H.said.filter((t) => /아래는 키자리입니다/.test(t)).length === 1, H.said.join('|'));
    H.T.speakDone({ cn: UP }); ok('같은 컨은 다시 읽지 않는다', H.said.filter((t) => /아래는 키자리입니다/.test(t)).length === 1);
    ok('완료 기록은 종전 꼴 그대로', JSON.stringify(Object.keys(H.W.__memdb.voyages[K].discharge.completed[UP]).sort()) === '["at","by","equip"]');
    ok('화면 오류 없음', !H.errs.length, H.errs.join()); H.end();
  }
  {   // 자동 가이드 트윈 카드
    const UP = 'SPSU2742331', MATE = Object.values(FX.discharge.ediContainers).find((c) => +c.bay === 5 && c.row === '03' && c.tier === '04').cn;
    const V = only([UP, MATE]), H = boot(V); V.info.berthSidePick = 'starboard'; H.T.go(JSON.stringify(V), K); await sleep(400);
    await H.click(await H.until(() => H.btn(/작업 시작$/)), 500); 
    await H.click(H.btn(/자동 가이드$/), 500);
    for (let i = 0; i < 8 && !H.d.querySelector('[data-gw-card]'); i += 1) await H.click(H.btn(/^B5·6·7/) || H.btn(/홀드/) || H.btn(/그대로$/), 500);
    const cards = [...H.d.querySelectorAll('[data-gw-card]')];
    ok('자동 가이드 트윈 — 두 대 카드 · 키자리 위(07) 카드에만 신호', cards.length === 2 && cards.filter((c) => c.querySelector('[data-key-below]')).map((c) => c.getAttribute('data-gw-cn')).join() === UP, `${cards.length} ${H.body().slice(-500)}`);
    ok('자동 가이드 음성 — «아래는 키자리입니다. 내리지 마세요» 한 번', H.said.filter((t) => /아래는 키자리입니다/.test(t)).length === 1, H.said.join('|'));
    ok('화면 오류 없음', !H.errs.length, H.errs.join()); H.end();
  }
  {   // 저장 함수
    const H = boot(base()); const E = async (...a) => { try { await H.T.fbAddExtraContainer(...a); return ''; } catch (e) { return e.message; } };
    ok('저장 함수 — 자료에 없는 20피트 공은 저장하지 않는다', /키자리 컨입니다\. 다시 실어 놓으세요\. 선사 지시로 내리는 컨이면 리스트에 들어옵니다\./.test(await E(K, 'discharge', GHOST, '연막', { size: '20', fe: 'E', ctype: '일반' }, '1호기')) && !H.W.__memdb.voyages[K].discharge.completed[GHOST] && !H.W.__memdb.voyages[K].discharge.extras);
    ok('저장 함수 — 풀컨·40피트는 종전대로 저장', (await E(K, 'discharge', GHOST, '연막', { size: '20', fe: 'F' }, '1호기')) === '' && (await E(K, 'discharge', G40, '연막', { size: '40HC', fe: 'E' }, '1호기')) === '' && H.W.__memdb.voyages[K].discharge.completed[GHOST].flag === 'extra' && !!H.W.__memdb.voyages[K].discharge.extras[G40]);
    H.end();
  }
  const noAct = (V) => { V.loading.completed = {}; for (const r of Object.values(V.loading.records)) for (const f of ['bay_actual', 'row_actual', 'tier_actual', 'actual_at']) delete r[f]; return V; };
  const L7 = Object.values(FX.loading.ediContainers).find((c) => +c.bay === 7 && c.tier === '02'), P40 = Object.values(FX.loading.ediContainers).find((c) => +c.bay === 6);
  {   // 선적 — 자리 창
    const V = noAct(base()), H = boot(V); H.T.pos(JSON.stringify(V), K, L7.cn); await sleep(300);
    const slot = () => H.d.querySelector('[data-key-slot="7-03-02"]');
    if (!slot()) { await H.click(H.btn(/베이 다시 선택/)); await H.click(H.btn(/^B7/)); }
    ok('실은 칸 고르기 — 막힌 키자리가 X·«키»로 보인다', !!slot() && /키$/.test(H.txt(slot())) && !!slot().querySelector('svg'), H.body().slice(0, 400));
    await H.click(slot());
    const stop = () => H.d.querySelector('[data-key-stop]');
    ok('누르면 막힌 까닭만 보이고 고를 수 없다(확인 단계로 안 간다)', !!stop() && H.txt(stop()).includes(BLOCK) && stop().querySelectorAll('button').length === 1 && !H.btn(/변경 확정/), H.body().slice(-300));
    await H.click(H.btn(/^닫기$/));
    if (!H.d.querySelector('input[placeholder="14"]')) await H.click(H.btn(/직접 입력/));
    const put = async (b, r, t) => { for (const [i, x] of [b, r, t].entries()) await H.type(H.d.querySelectorAll('input[inputmode="numeric"]')[i], x, 30); await H.click(H.btn(/^다음/)); await H.click(H.btn(/변경 확정/)); };
    await put('07', '3', '2');
    ok('직접 입력해도 저장하지 않는다 · 자리만 다시 고른다', H.W.__saved.length === 0 && !!stop() && !!H.d.querySelector('input[placeholder="14"]'), JSON.stringify(H.W.__saved));
    await H.click(H.btn(/^닫기$/)); await put('07', L7.row, L7.tier);
    ok('보통 칸은 종전대로 저장', H.W.__saved.length === 1 && String(H.W.__saved[0][2]) === L7.tier, JSON.stringify(H.W.__saved)); H.end();
  }
  {   // 선적 — 저장 함수(자리를 쓰는 모든 길)
    const H = boot(noAct(base())), db = () => H.W.__memdb.voyages[K].loading, J = () => JSON.stringify(H.W.__memdb.voyages[K].loading), E = async (f, ...a) => { try { await H.T[f](...a); return ''; } catch (e) { return e.message; } };
    const j0 = J(), A = L7.cn;
    const r = [await E('fbSetActualPosition', K, 'loading', A, '07', '03', '02', '연막'), await E('fbReassignContainerPosition', K, 'loading', A, '7', '03', '02', '연막', { seqConfirmed: true }), await E('fbPlaceAndCompleteLoading', K, A, '07', '03', '02', '연막', '1호기'), await E('fbCommitPlan', K, { [A]: { bay: '07', row: '03', tier: '02' } }, '연막')];
    ok('실제 자리·재배정·빈 칸 넣기·플랜 확정 넷 다 막고 아무것도 쓰지 않는다', r.every((x) => x === BLOCK) && J() === j0, JSON.stringify(r));
    ok('40피트가 덮는 짝수 베이 칸도 막는다', (await E('fbSetActualPosition', K, 'loading', P40.cn, '06', '03', '02', '연막')) === BLOCK && J() === j0);
    ok('양하는 종전대로 적는다 · 보통 칸도 종전대로', (await E('fbSetActualPosition', K, 'discharge', 'SPSU2742331', '07', '03', '02', '연막')) === '' && (await E('fbSetActualPosition', K, 'loading', A, '07', L7.row, L7.tier, '연막')) === '' && db().records[A].bay_actual === '07');
    H.W.__memdb.voyages.TNJP_1 = { info: { vsl: 'TNJP' }, loading: { ediContainers: { [A]: { ...L7 } }, records: { [A]: { cn: A } } } };
    ok('다른 배는 종전대로 적는다', (await E('fbSetActualPosition', 'TNJP_1', 'loading', A, '07', '03', '02', '연막')) === '' && H.W.__memdb.voyages.TNJP_1.loading.records[A].row_actual === '03');
    H.W.__memdb.voyages[K].discharge.ediContainers.AAAU1111111 = { cn: 'AAAU1111111', _slotKey: 'AAAU1111111', bay: '7', row: '03', tier: '02', iso: '22G1', fe: 'F', pod: 'KRPTK' };
    ok('양하 EDI 평택분에 그 칸이 있으면 저장된다', (await E('fbSetActualPosition', K, 'loading', A, '07', '03', '02', '연막')) === '' && db().records[A].row_actual === '03'); H.end();
  }
  {   // 앞서 잘못 골라 둔 자리 — 완료는 막지 않고 키자리는 안 적는다
    const V = noAct(base()), A = L7.cn; Object.assign(V.loading.records[A], { bay: '7', row: '03', tier: '02', bay_orig: L7.bay, row_orig: L7.row, tier_orig: L7.tier, bay_assign: '7', row_assign: '03', tier_assign: '02', assign_by: '연막', assign_at: 1 });
    const g = S.foldKeySuspects(V), g2 = g.loading.records[A];
    ok('들어오는 자리 문지기 — 안 실은 컨의 키자리 자리를 가려 계획 자리로 간다(가이드·트윈·남은 수·그림)', !g2.bay_assign && g2.bay === L7.bay && U.effectivePos({ ...L7, ...g2 }).row === L7.row && V.loading.records[A].bay_assign === '7');
    ok('보관 때 원래 기록 그대로', JSON.stringify(U.restoreStaleRawEdi(g).loading) === JSON.stringify(V.loading));
    const D = clone(V); D.loading.completed[A] = { by: '연막', at: 1 }; ok('이미 실은 컨의 기록은 가리지 않는다', S.foldKeySuspects(D).loading.records[A].bay_assign === '7');
    const H = boot(V), note = []; H.W.addEventListener('writeNotice', (e) => note.push(e.detail.message));
    await H.T.fbCompleteContainer(K, 'loading', A, '연막', 'normal', '', '1호기'); await sleep(400);
    const L = H.W.__memdb.voyages[K].loading, q = L.records[A];
    ok('선적확인 — 완료는 적히고 자리는 계획 자리로 · 다시 고르라고 알린다', !!L.completed[A] && `${+q.bay_actual}-${q.row_actual}-${q.tier_actual}` === `${+L7.bay}-${L7.row}-${L7.tier}` && !q.bay_assign && `${+q.bay}-${q.row}` === `${+L7.bay}-${L7.row}` && note.some((x) => /키자리라 쓰지 않고 원래 계획 자리/.test(x)), JSON.stringify([q, note])); H.end();
  }
  {   // 선적확인 — 어디서 온 자리든 적기 직전 마지막 값을 본다(검수 중1·하1)
    const A = L7.cn, run = async (f, cut = false) => {
      const V = noAct(base()); for (const r of Object.values(V.loading.records)) for (const x of ['bay', 'row', 'tier']) delete r[x]; f(V.loading, V);
      const H = boot(V), note = []; H.W.addEventListener('writeNotice', (e) => note.push(e.detail.message));
      if (cut) H.W.__memfail = (p) => String(p).replace(/^\//, '') === `voyages/${K}`;
      await H.T.fbCompleteContainer(K, 'loading', A, '연막', 'normal', '', '1호기'); await sleep(cut ? 2200 : 450);
      const L = H.W.__memdb.voyages[K].loading, q = L.records[A] || {}, o = { done: !!L.completed[A], at: q.bay_actual ? `${+q.bay_actual}-${q.row_actual}-${q.tier_actual}` : '', rec: q.bay ? `${+q.bay}-${q.row}-${q.tier}` : '', note: note.join('|') }; H.end(); return o;
    };
    const toKey = (e, z = {}) => Object.assign(e, { bay: '07', row: '03', tier: '02', ...z }), own = `${+L7.bay}-${L7.row}-${L7.tier}`, edi0 = { bay_edi0: L7.bay, row_edi0: L7.row, tier_edi0: L7.tier };
    let x = await run((L) => toKey(L.ediContainers[A], edi0));
    ok('수석이 확정 플랜으로 키자리에 옮긴 컨 — 완료는 저장, 실자리는 원래 EDI 자리 + 알림', x.done && x.at === own && /키자리라 쓰지 않고/.test(x.note), JSON.stringify(x));
    x = await run((L) => toKey(L.ediContainers[A], { bay_edi0: '', row_edi0: '', tier_edi0: '' }));
    ok('원래 자리도 없으면 — 완료만 적고 실자리는 안 적고 알린다', x.done && !x.at && /자리를 다시 골라 주세요/.test(x.note), JSON.stringify(x));
    const B = Object.values(FX.loading.ediContainers).find((c) => c.cn !== A && +c.bay % 2 === 1).cn;
    x = await run((L) => { toKey(L.ediContainers[A], edi0); L.records[B] = { cn: B, bay_actual: L7.bay, row_actual: L7.row, tier_actual: L7.tier }; L.completed[B] = { by: '연막', at: 1 }; });
    ok('원래 자리에 이미 다른 컨이 실렸으면 — 한 칸 두 대로 적지 않고 알린다', x.done && !x.at && /자리를 다시 골라 주세요/.test(x.note), JSON.stringify(x));
    x = await run((L) => { toKey(L.ediContainers[B], { bay_edi0: '9', row_edi0: '03', tier_edi0: '82' }); L.records[B] = { cn: B, bay_actual: L7.bay, row_actual: L7.row, tier_actual: L7.tier }; L.completed[B] = { by: '연막', at: 1 }; Object.assign(L.ediContainers[B], { iso: L7.iso, fe: L7.fe, pod: L7.pod, op: L7.op }); });
    ok('자동 맞교환 자리가 키자리여도 적지 않는다', x.done && x.at !== '7-03-02', JSON.stringify(x));
    x = await run((L) => toKey(L.ediContainers[A]));
    ok('선사 EDI 가 정말 그 칸에 계획했으면 종전대로 적는다', x.done && x.at === '7-03-02' && !x.note, JSON.stringify(x));
    x = await run((L) => toKey(L.ediContainers[A], edi0), true);
    ok('자료를 못 읽으면 — 완료는 됐고 자리만 다시 고르라고 알린다', x.done && !x.at && /완료는 저장됐습니다.*자리를 다시 골라 주세요/.test(x.note), JSON.stringify(x));
    const P0 = noAct(base()); toKey(P0.loading.ediContainers[A], edi0); const g = S.foldKeySuspects(P0);
    ok('화면도 그 컨을 키자리로 보내지 않는다 · 보관 때 원래대로', g.loading.ediContainers[A].bay === L7.bay && JSON.stringify(U.restoreStaleRawEdi(g).loading) === JSON.stringify(P0.loading));
  }
  {   // 수석 플랜 편집기(planedit — 따로 여는 한 장짜리)
    const e2 = path.join(TMP, 'pe.js');
    execSync(`npx esbuild src/planedit.entry.jsx --bundle --loader:.jsx=jsx --loader:.js=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic --external:fs --external:path --external:url ${alias} --outfile="${e2}" --log-level=error`, { cwd: ROOT, stdio: 'pipe' });
    const edi = (vsl, cs, call) => [`UNB+UNOA:1+A+B'`, `UNH+1+BAPLIE:1:911:UN:SMDG15'`, `TDT+20+2824W+++YTF:172:20+++${call}:103::${vsl}'`, `LOC+5+KRPTK:139:6'`, ...cs.map((c) => `LOC+147+${String(+c.bay).padStart(3, '0')}${c.row}${c.tier}::5'\nMEA+WT++KGM:2200'\nLOC+9+KRPTK'\nLOC+11+CNYNT'\nRFF+BM:1'\nEQD+CN+${c.cn}+${c.iso}+++4'\nNAD+CA+YTF:172:20'`), `UNT+1+1'`].join('\n');
    const show = async (vsl, call, cs) => {
      const H = boot(base(), fs.readFileSync(e2, 'utf8')); await sleep(200);
      const inp = [...H.d.querySelectorAll('input[type=file]')][0]; const b = Buffer.from(edi(vsl, cs, call), 'latin1');
      Object.defineProperty(inp, 'files', { configurable: true, value: [{ name: 'a.edi', arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }] }); inp.dispatchEvent(new H.W.Event('change', { bubbles: true })); await sleep(900);
      const sel = H.d.querySelector('.pe-shipsel'); if (sel && vsl === 'OCEAN BLUE WHALE' && [...sel.options].some((o) => o.value === 'OBWH')) { Object.getOwnPropertyDescriptor(H.W.HTMLSelectElement.prototype, 'value').set.call(sel, 'OBWH'); sel.dispatchEvent(new H.W.Event('change', { bubbles: true })); await sleep(300); }
      await H.click(H.btn(/^편집 시작$/), 500); await H.click(H.btn(/PLAN 보기/), 700);
      const n = new Set([...H.d.querySelectorAll('[data-key-slot]')].map((y) => y.getAttribute('data-key-slot'))).size, has = !!H.d.querySelector('.cpv2-page, .cpv2-bay-section'), t = H.body().slice(0, 300); H.end(); return { n, has, t };
    };
    const CS = Object.values(FX.loading.ediContainers), k1 = await show('OCEAN BLUE WHALE', 'D5MO4', CS), k2 = await show('OCEAN BLUE WHALE', 'D5MO4', [...CS, { cn: GHOST, bay: '07', row: '03', tier: '02', iso: '22G1' }]), k3 = await show('TEN JUPITER', 'V7TJ1', CS);
    ok('수석 플랜 편집기 — 선적 플랜에 막힌 열 칸 · EDI 가 그 칸에 계획하면 아홉 · 다른 배는 없음', k1.has && k1.n === 10 && k2.n === 9 && k3.n === 0, JSON.stringify([k1, k2, k3]));
  }
  {   // 선적 — 인쇄(카고플랜·베이 상세)와 수석 플랜 편집
    const V = base(), H = boot(V), J = JSON.stringify(V), html = async (f) => { H.T.clear(); await sleep(60); f(); await sleep(500); return H.d.body.innerHTML; };
    const keys = () => [...H.d.querySelectorAll('[data-key-slot]')].map((x) => `${x.getAttribute('data-key-slot')}${H.txt(x)}${x.querySelector('svg') ? 'X' : ''}`).sort().join(), want = KEYS.map((k) => k + '키X').sort().join();
    for (const [nm, f] of [['카고플랜', 'cargo'], ['베이 상세', 'detail']]) {
      const cells = () => [...H.d.querySelectorAll('.cpv2-cell')]; const l0 = await html(() => H.T[f](J, 'loading', false)), c0 = cells().map((x) => x.outerHTML); await html(() => H.T[f](J, 'loading', true));
      ok(`${nm} 선적 — 열 칸이 X·«키»`, keys() === want, keys());
      ok(`${nm} 선적 — 막힌 칸 말고는 그대로`, !/data-key-slot/.test(l0) && c0.length > 100 && cells().length === c0.length && cells().every((x, i) => x.hasAttribute('data-key-slot') || x.outerHTML === c0[i]));
      const d0 = await html(() => H.T[f](J, 'discharge', false)), d1 = await html(() => H.T[f](J, 'discharge', true));
      ok(`${nm} 양하 — 고치기 전과 같은 HTML`, d0 === d1 && d0.length > 5000 && !/data-key-slot/.test(d1), `${d0.length} ${d1.length}`);
      const O = clone(V); O.info = { ...O.info, vsl: 'TNJP', vslFull: 'TEN JUPITER' }; O.key = 'TNJP_1'; const o0 = await html(() => H.T[f](JSON.stringify(O), 'loading', false)), o1 = await html(() => H.T[f](JSON.stringify(O), 'loading', true));
      ok(`${nm} 다른 배 선적 — 같은 HTML`, o0 === o1 && o0.length > 5000);
    }
    const W = noAct(clone(V)); W.loading.ediContainers[L7.cn].plan_unassigned = true;
    await html(() => H.T.plan(JSON.stringify(W), K)); await H.click([...H.d.querySelectorAll('.bge-nav button')].find((b) => /07/.test(H.txt(b))), 400);
    const kc = H.d.querySelector('[data-key-slot="07-03-02"]'); await H.click(kc);
    ok('수석 플랜 편집 — 막힌 칸은 컨 고르기 창이 안 뜨고 까닭만', !!kc && !H.d.querySelector('.bge-pick') && H.txt(H.d.querySelector('.bge-msg')) === BLOCK, H.d.querySelector('.bge-msg') && H.txt(H.d.querySelector('.bge-msg')));
    ok('화면 오류 없음', !H.errs.length, H.errs.join()); H.end();
  }
  {   // 수석 상황판 줄
    const V = base(); V.discharge.completed[GHOST] = { at: 1, src: 'term', iso: '22G1', fe: 'E' };
    const H = boot(V); H.T.chief(JSON.stringify(V)); await sleep(150);
    ok('수석 상황판 — «키자리 의심 1대 — 다시 실어야 합니다» + 번호', H.body().includes('키자리 의심 1대 — 다시 실어야 합니다') && H.body().includes(GHOST), H.body()); H.end();
  }
  console.log('[7] 물린 자리 · 글');
  {
    ok('판정은 keySlots.js 한 벌 — 칸 표가 다른 소스에 없다', !['src/utils.js', 'src/components/BayPlan.jsx', 'src/components/SearchPanel.jsx', 'src/components/KeySlotNotice.jsx'].some((f) => /07-03-02'/.test(read(f))));
    ok('검수리스트·그림 격자 계산은 건드리지 않는다 · 인쇄는 선적에만 넘긴다', !['src/inspectionList.js', 'src/cargoPlanCore.js'].some((f) => /keySlots|KeySlot/.test(read(f))) && (read('src/components/PrintHubModal.jsx').match(/keyInfo=\{mode === 'loading' \? keyInfo : null\}/g) || []).length === 2);
    ok('묻는 창(예·아니오)은 없다', !/askKeyLoad|그래도 여기에/.test(['src/components/KeySlotNotice.jsx', 'src/components/SearchPanel.jsx', 'src/components/PositionEditModal.jsx', 'src/pages/VoyagePage.jsx'].map(read).join('')));
    ok('화면 글에 콜론이 없다', !Object.entries(S).filter(([k, v]) => /^KEY_/.test(k) && typeof v === 'string').some(([, v]) => v.includes(':')));
    ok('App 에 띠·물음 창 하나 · 수석 상황판 · 매뉴얼', /<KeySlotHost voyages=\{voyages\}/.test(read('src/App.jsx')) && (read('src/pages/ChiefDashboard.jsx').match(/<KeySuspectLine /g) || []).length === 3 && /5\.64 — \*\*키자리/.test(read('src/data/helpData.js')));
    ok('구독 문지기와 보관소 읽기에 물렸다', ((read('src/voyageFold.js') + read('src/firebase.js')).match(/foldKeySuspects\(/g) || []).length === 2);   // 5.82: 손질이 voyageFold.js 로 옮김
    ok('판 TallyOne 5.64 이상', verGe(curVer(read('src/utils.js')), '5.64'));
  }
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(bad ? `✘ 5.64 키자리 연막검사 — ${bad}건 실패` : '✔ 5.64 키자리 연막검사 통과');
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
