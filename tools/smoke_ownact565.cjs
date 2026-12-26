// 5.65 연막검사 — ① 관리앱 «활동» 검수앱 쪽 «입력한 일»(ownerBoard.inputBoard 한 벌 · 화면 · 한 사람 기록 판) ② 자료 탭 «한꺼번에 놓으세요» 칸이 이름으로 못 가린 TXT 를 내용 첫머리로 가른다(dropRoute → autoRegApi.classifyTallyFile 한 벌).
//   고정본은 실물에서 옮긴 작은 것 — 이력은 DXQD 2649E 의 XRAY 열 대(시각 그대로 · 컨번호는 지어낸 것), TXT 는 메일박스 실물의 첫머리만(컨번호 없음 · ASC 만 앱이 내보내는 머리 꼴). 실 Firebase 로 나가는 통로는 없다. 번들이 안 묶여도 실패다(건너뜀 없음).
//   실행 — node tools/smoke_ownact565.cjs [repoRoot]
'use strict';
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
process.env.TZ = 'Asia/Seoul';
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let n = 0, bad = 0;
const ok = (m, c, d) => { n++; console.log(`  ${c ? '✔' : '✘'} ${m}${c || d === undefined ? '' : ' — ' + (typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 700)}`); if (!c) bad++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 5000) => { const t = Date.now(); while (Date.now() - t < ms) { if (fn()) return true; await wait(20); } return false; };
const T = (s) => new Date(s.replace(' ', 'T') + '+09:00').getTime();

// ───────── 고정본
const NOW = T('2026-12-23 12:00:00');
const SECRET = 'KR777';                                   // 실번호 값 — 어디에도 보이면 안 된다
const cn = (i) => `TSTU${String(9000000 + i)}`;          // 지어낸 컨번호
const x1 = (t, by, k) => ({ from: { seal: '', eseal: '', sealer: '' }, to: { seal: SECRET + k, eseal: '', sealer: '' }, by, at: T(t) });
const s1 = (t, by, to = SECRET, from = '') => ({ from, to, by, at: T(t) });
const DX = ['23:53:43', '23:53:50', '23:53:56', '23:54:04', '23:54:10', '23:54:16', '23:54:25', '23:54:31', '23:54:37', '23:54:43'];   // 실물 시각(12-22)
const dxqd = () => ({ DXQD_2649E: { info: { vsl: 'DXQD' }, discharge: { xraySeals: Object.fromEntries(DX.map((h, i) => [cn(i), { seal: SECRET, history: [x1(`2026-12-22 ${h}`, '송제욱', i)] }])) } } });

// ───────── TXT 첫머리(메일박스 실물 — 이름도 실물)
const HEAD = {
  un15: "UNB+UNOA:1+COSTACO(DL)+EPENDAL+261221:2125+1111+++++TSB 'UNH+1+BAPLIE:1:911:UN:SMDG15'BGM++1111+9'DTM+137:2612210925:201'TDT+20+2649E++H3OI:103::XINQUNDAO:++TSB",
  un22: "UNB+UNOA:2+COSTACO(DL)+OOCLIES+20261221:0925+1111+++++PON '\r\nUNH+1+BAPLIE:D:95B:UN:SMDG22'\r\nBGM++1111+9'\r\n",
  num: "00:BAPLIE:BAYPLAN:9:LYGWL:C-K:202608302211'\r\n10:TNJP:TEN JUPITER::26363E::::20260830::::'\r\n",
  ifc: "00:IFCSUM:MANIFEST:9:560100333:HTFR:20261222170806'\r\n10:HOAG:RIZHAO ORIENT:PA:R142E:::20261222:20261223::RIZHAO:::'\r\n",
  asc: '$604DJCT/DONGJIN/0231E/\r\n$600PORT ROTATION/\r\n',
  json: '{\r\n\t"version": "1.2",\r\n\t"serviceLaneCode": "PDX4",\r\n\t"imoNo": "",\r\n\t"vesselCode": "ATPR",\r\n',
  mani: '#A1    BH2809YP001                         OCEAN BLUE WHALE 2809E          KRPTK20261203  10',
  mail: '[2026-12-22 21:23] 오션블루웨일 2825E 양하 관련\r\n',
};
const F = (name, text) => new File([text], name);
const dead = (name) => ({ name, slice: () => ({ text: () => Promise.reject(new Error('NotReadable 흉내')) }) });
const hang = (name) => ({ name, slice: () => ({ text: () => new Promise(() => {}) }) });
const names = (a) => a.map((f) => f.name).join('|');

(async () => {
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'oa565_'));
  process.on('exit', () => fs.rmSync(TMP, { recursive: true, force: true }));
  const esb = require(path.join(ROOT, 'node_modules/esbuild'));
  const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
  const loader = { '.js': 'jsx', '.jsx': 'jsx', '.png': 'dataurl', '.json': 'json', '.css': 'empty', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl' };
  const build = (code, o) => esb.build({ stdin: { contents: code, resolveDir: ROOT, loader: 'jsx' }, bundle: true, write: false, logLevel: 'error', loader, jsx: 'automatic', ...o });

  // ═════════ 1. 판정 한 벌(순수 함수)
  const S = path.join(ROOT, 'tools/stub_fbdb_mem.js');
  const r1 = await build('export * as B from "./src/ownerBoard.js"; export * as D from "./src/dropRoute.js"; export { suggestTarget } from "./src/mailboxFs.js"; export { classifyTallyFile, isAscHead } from "./src/autoRegApi.js"; export { APP_VERSION, APP_NOTE } from "./src/utils.js";',
    { platform: 'node', format: 'cjs', alias: { 'firebase/app': S, 'firebase/database': S, 'firebase/storage': S } });
  fs.writeFileSync(path.join(TMP, 'p.cjs'), r1.outputFiles[0].text);
  const P = require(path.join(TMP, 'p.cjs')), { B, D } = P;
  const days = B.ownerDayKeys(7, NOW).slice().reverse();
  const run = (v, skip = []) => B.inputBoard(v, { days, skip });
  const line = (r) => `${r.who} ${B.fmtHM(r.at)} ${r.text}`;
  const rec = (hist, mode = 'discharge', key = 'SWAL_1N', f = 'sl_history') => ({ [key]: { info: { vsl: key.split('_')[0] }, [mode]: { records: Object.fromEntries(hist.map((h, i) => [cn(i), { [f]: h }])) } } });

  console.log('[1] 입력한 일 — inputBoard');
  {
    const o = run(dxqd());
    ok('실물 DXQD — «송제욱 23:53 DXQD XRAY 입력 10대» 한 줄 · 날은 12-22', o.length === 1 && line(o[0]) === '송제욱 23:53 DXQD XRAY 입력 10대' && o[0].day === '261222', o);
    ok('컨번호와 실번호 값이 나가지 않는다', !JSON.stringify(o).includes('TSTU') && !JSON.stringify(o).includes(SECRET), o);
    ok('한 대면 대수를 안 붙인다', line(run(rec([[s1('2026-12-23 09:00:00', '가')]]))[0]) === '가 09:00 SWAL 실번호 입력');
    const twice = run(rec([[s1('2026-12-23 09:00:00', '가'), s1('2026-12-23 09:03:00', '가', 'B', 'A')]]));
    ok('같은 컨을 두 번 고쳐도 한 대', twice.length === 1 && twice[0].text === 'SWAL 실번호 입력', twice);
    const es = run(rec([[s1('2026-12-23 09:00:00', '가')], [s1('2026-12-23 09:01:00', '가')]], 'loading', 'STSE_2W', 'eseal_history'));
    ok('선적 엠티실', es.length === 1 && es[0].text === 'STSE 엠티실 입력 2대' && es[0].mode === 'loading', es);
    const g10 = run(rec([[s1('2026-12-23 09:00:00', '가')], [s1('2026-12-23 09:10:00', '가')], [s1('2026-12-23 09:20:00', '가')]]));
    ok('사이가 꼭 10분이면 이어진 것 — 앞 것과의 사이로 잰다(20분이어도 한 줄 3대 · 시각은 처음)', g10.length === 1 && g10[0].n === 3 && B.fmtHM(g10[0].at) === '09:00', g10);
    const g11 = run(rec([[s1('2026-12-23 09:00:00', '가')], [{ ...s1('2026-12-23 09:10:00', '가'), at: T('2026-12-23 09:10:00') + 1 }]]));
    ok('10분을 넘기면 두 줄 · 최신이 위', g11.length === 2 && g11.map((r) => B.fmtHM(r.at)).join() === '09:10,09:00', g11);
    const mid = run(rec([[s1('2026-12-23 00:04:00', '가')], [s1('2026-12-22 23:58:00', '가')]]));
    ok('자정을 넘겨 이어 넣으면 한 줄 — 처음 시각의 날(12-22)', mid.length === 1 && mid[0].day === '261222' && mid[0].n === 2 && B.fmtHM(mid[0].at) === '23:58', mid);
    const mix = { ...rec([[s1('2026-12-23 09:00:00', '가')], [s1('2026-12-23 09:01:00', '나')]]), ...rec([[s1('2026-12-23 09:02:00', '가')]], 'discharge', 'KSKM_1N') };
    mix.SWAL_1N.loading = { records: { [cn(5)]: { sl_history: [s1('2026-12-23 09:03:00', '가')], eseal_history: [s1('2026-12-23 09:04:00', '가')] } } };
    ok('사람·배·모드·종류가 다르면 따로', run(mix).length === 5, run(mix).map(line));
    const obj = dxqd(); for (const x of Object.values(obj.DXQD_2649E.discharge.xraySeals)) x.history = { 0: x.history[0], 2: null };
    ok('이력이 객체로 와도 같은 답', JSON.stringify(run(obj)) === JSON.stringify(run(dxqd())));
    ok('배열에 빈 칸이 있어도 된다', run(rec([[null, s1('2026-12-23 09:00:00', '가')]])).length === 1);
    const odd = rec([[s1('2026-12-23 09:00:00', '')], [s1('2026-12-23 09:00:00', '  ')], [{ from: '', to: 'A', by: '가' }], [{ from: '', to: 'A', at: T('2026-12-23 09:00:00') }]]);
    ok('이름이 비었거나 시각이 없으면 뺀다', run(odd).length === 0, run(odd));
    const sp = run(rec([[s1('2026-12-23 09:00:00', ' 가 ')], [s1('2026-12-23 09:01:00', '가')]]));
    ok('이름 앞뒤 빈칸은 같은 사람', sp.length === 1 && sp[0].who === '가' && sp[0].n === 2, sp);
    ok('소유자·숨김 이름은 뺀다(이력 이름이나 목록에 빈칸이 있어도)', run(rec([[s1('2026-12-23 09:00:00', ' 클로드 ')], [s1('2026-12-23 09:01:00', '주인')]]), ['클로드', ' 주인 ']).length === 0);
    ok('7일 — 첫날(12-17) 0시는 들고 그 전은 뺀다', run(rec([[s1('2026-12-17 00:00:00', '가')], [s1('2026-12-16 23:59:59', '나')]])).map((r) => r.who).join() === '가');
    ok('선적 칸의 xraySeals 는 읽지 않는다 · 빈 자료도 오류 없이 빈 목록', run({ A_1: { loading: { xraySeals: { x: { history: [x1('2026-12-23 09:00:00', '가', 1)] } } } } }).length === 0 && run(null).length === 0 && run({ A_1: null, B_1: { discharge: null, loading: { records: { x: null } } } }).length === 0);
    ok('항차 정보에 배 이름이 없으면 항차 열쇠 앞부분', run({ KBTR_2606E: { discharge: { records: { x: { sl_history: [s1('2026-12-23 09:00:00', '가')] } } } } })[0].text === 'KBTR 실번호 입력');
    //  지운 것·봉인자 — 새 값이 무엇인지로 가른다(이력 꼴은 firebase.js fbUpdateRecordSeal·fbSetEmptySeal·fbSetXraySeal 그대로)
    const D1 = '2026-12-23 09:0', hx = (i, from, to) => ({ from: { seal: '', eseal: '', sealer: '', ...from }, to: { seal: '', eseal: '', sealer: '', ...to }, by: '가', at: T(`${D1}${i}:00`) });
    const he = (i, from, to) => ({ from: { eseal: '', wrong: '', reseal: '', ...from }, to: { eseal: '', wrong: '', reseal: '', ...to }, by: '가', at: T(`${D1}${i}:00`), mode: 'attach' });
    const xr = (...hs) => ({ OBWH_2825E: { info: { vsl: 'OBWH' }, discharge: { xraySeals: Object.fromEntries(hs.map((h, i) => [cn(i), { history: [h] }])) } } });
    const L = (v) => run(v).map((r) => r.text).sort().join('/');
    const eL = L(rec([[he(0, {}, { eseal: 'A' })], [he(1, { eseal: 'A' }, {})], [he(2, { eseal: 'B' }, {})]], 'loading', 'OBWH_2W', 'eseal_history'));
    ok('엠티실을 지운 것은 «지움» — 입력과 다른 줄 · 대수도 따로', eL === 'OBWH 엠티실 입력/OBWH 엠티실 지움 2대', eL);
    const eO = (from, to) => L(rec([[he(0, from, to)]], 'loading', 'OBWH_2W', 'eseal_history'));
    const eM = [eO({ eseal: 'A', wrong: 'W' }, { eseal: 'A' }), eO({ eseal: 'A' }, { reseal: 'R' })];
    ok('엠티실 — 틀린실만 지우면(엠티실은 남아도) 지움 · 하나를 비우며 다른 것을 넣으면 입력', eM.join('/') === 'OBWH 엠티실 지움/OBWH 엠티실 입력', eM);
    const sL = L(rec([[s1(`${D1}0:00`, '가')], [s1(`${D1}1:00`, '가', '', SECRET)]]));
    ok('실번호를 지운 것도 «지움»', sL === 'SWAL 실번호 입력/SWAL 실번호 지움', sL);
    const xL = L(xr(hx(0, {}, { seal: 'A' }), hx(1, { seal: 'A' }, {}), hx(2, { seal: 'A' }, { seal: 'A', sealer: '나' }), hx(3, { seal: 'A', sealer: '나' }, { seal: 'A' }), hx(4, { seal: 'A' }, { seal: 'A' })));
    ok('XRAY — 번호 지움은 «지움» · 번호 그대로 봉인자만 바뀐 것은 «봉인자 바꿈» · 아무것도 안 바뀐 것은 뺀다', xL === 'OBWH XRAY 봉인자 바꿈 2대/OBWH XRAY 입력/OBWH XRAY 지움', xL);
    const xB = L(xr(hx(0, {}, { seal: 'A', sealer: '나' }), hx(1, {}, { eseal: 'E' }), hx(2, { seal: 'A', sealer: '나' }, {})));
    ok('XRAY — 번호와 봉인자를 같이 넣으면 입력 · 전자봉인만 넣어도 입력 · 같이 지우면 지움', xB === 'OBWH XRAY 입력 2대/OBWH XRAY 지움', xB);
    //  구독 손질이 가린 줄
    const a = s1('2026-12-23 09:00:00', '가', 'A1'), hid = rec([[a]]);
    hid.SWAL_1N.discharge._otherPortRows = { [cn(7)]: { sl_history: [s1('2026-12-23 09:01:00', '가', 'A2')] } };
    hid.SWAL_1N.discharge._cnFoldRows = { [cn(8)]: { sl_history: [a] } };
    ok('화면에서 가린 줄도 센다 — 옛 번호 줄에 같은 이력이 또 있으면 한 번만', run(hid).length === 1 && run(hid)[0].n === 2, run(hid));
    ok('보이는 두 컨에 같은 시각·같은 값이 적혀도 두 대', run(rec([[a], [{ ...a }]]))[0].n === 2);
    const before = dxqd(), copy = JSON.stringify(before); run(before);
    ok('받은 자료를 고치지 않는다', JSON.stringify(before) === copy);
  }

  console.log('[2] 한꺼번에 놓기 — splitDroppedFiles');
  {
    const real = [F('XUD2649E（1.5）.txt', HEAD.un15), F('XUD2649E（2.2）.txt', HEAD.un22), F('TNJP26363E.txt', HEAD.num), F('R142E.TXT', HEAD.ifc), F('DJCT.txt', HEAD.asc), F('bom.txt', '\uFEFF\r\n' + HEAD.un22)];
    const s = await D.splitDroppedFiles(real, 'discharge');
    ok('이름으로 못 가린 EDI·ASC·매니페스트 TXT 는 EDI 칸(원본 File 그대로 · 놓은 차례)', s.edi.length === 6 && s.edi.every((f, i) => f === real[i]) && !s.skipped.length, [names(s.edi), s.skipped]);
    const no = await D.splitDroppedFiles([F('ATPR_2657W_KRPTK1.txt', HEAD.json), F('2809E.txt', HEAD.mani), F('2825E_메일본문.txt', HEAD.mail), F('빈.txt', ''), F('_log.txt', HEAD.un15), F('메모.hwp', HEAD.un15)], 'discharge');
    ok('EDI 가 아닌 TXT·수집기 기록·모르는 확장자는 까닭과 함께 건너뛴다', !no.edi.length && !no.list.length && no.skipped.length === 6 && no.skipped.every((x) => /종류를 읽지 못했습니다/.test(x.why)), no);
    const memo = await D.splitDroppedFiles([F('해치.txt', '00:15 해치 오픈\r\n01:20 양하 시작'), F('해치2.txt', '\uFEFF\r\n00:00 시작'), F('숫자.txt', '00:'), F('TNJP26363E.txt', HEAD.num), F('R142E.txt', HEAD.ifc)], 'discharge');
    ok('«00:15 해치 오픈» 같은 메모는 EDI 칸으로 안 간다(그 칸은 0대여도 보관된 원문을 덮는다) · 00:BAPLIE·00:IFCSUM 은 간다', names(memo.edi) === 'TNJP26363E.txt|R142E.txt' && memo.skipped.length === 3 && memo.skipped.every((x) => /종류를 읽지 못했습니다/.test(x.why)), [names(memo.edi), memo.skipped]);
    ok('수집기와 같이 쓰는 classifyTallyFile 의 답은 그대로', P.classifyTallyFile('a.txt', '00:15 해치 오픈') === 'edi');
    //  이름으로 가려지던 것은 내용을 읽지 않고 종전 답 — 읽으면 터지는 파일로 확인
    const NM = ['a.edi', 'b.ASC', 'XUD2648E(UN15).txt', 'OCEAN EDI.txt', 'STOWAGE.pdf', 'list.xls', 'list.XLSX', '컨테이너목록조회.xlsx', 'xray.txt', 'p.jpg', 'q.HEIC'];
    const old = await D.splitDroppedFiles(NM.map(dead), 'discharge');
    ok('이름으로 가려지던 파일의 답은 그대로(읽지도 않는다)', names(old.edi) === 'a.edi|b.ASC|XUD2648E(UN15).txt|OCEAN EDI.txt|STOWAGE.pdf' && names(old.list) === 'list.xls|list.XLSX|p.jpg|q.HEIC' && names(old.xray) === '컨테이너목록조회.xlsx|xray.txt' && !old.skipped.length, old);
    const ld = await D.splitDroppedFiles([dead('xray.xlsx'), F('XUD2649E.txt', HEAD.un15)], 'loading');
    ok('선적 — X-RAY 는 양하에만 · TXT 가르기는 같다', !ld.xray.length && /양하에만/.test(ld.skipped[0].why) && ld.edi.length === 1);
    //  읽기 실패·멈춤 — 기다림 10초는 시계만 줄여 확인
    const st = global.setTimeout, waits = [], cw = console.warn, warned = [];
    global.setTimeout = (fn, ms, ...a) => { waits.push(ms); return st(fn, ms > 1000 ? 20 : ms, ...a); }; console.warn = (...a) => warned.push(a.join(' '));
    let f;
    try { f = await Promise.race([D.splitDroppedFiles([dead('깨진.txt'), hang('멈춘.txt'), { name: '빈칸.txt' }, F('XUD2649E（2.2）.txt', HEAD.un22), F('리스트.xls', '')], 'discharge'), new Promise((r) => st(() => r(null), 3000))]); }
    finally { global.setTimeout = st; console.warn = cw; }
    ok('읽기에 실패·멈춘 파일이 있어도 나머지는 올라간다', !!f && names(f.edi) === 'XUD2649E（2.2）.txt' && names(f.list) === '리스트.xls' && f.skipped.map((x) => x.name).join() === '깨진.txt,멈춘.txt,빈칸.txt' && f.skipped.every((x) => /파일을 읽지 못했습니다\(.+\) — 아래/.test(x.why)), f);
    ok('실패는 콘솔에 남고, 멈춘 파일은 30초 안에 놓는다', warned.length === 3 && Math.max(...waits) <= 30000, [warned, waits]);
    ok('빈 목록', JSON.stringify(await D.splitDroppedFiles(null, 'discharge')) === '{"edi":[],"list":[],"xray":[],"skipped":[]}');
    ok('나눈 결과 글', D.describeSplit(f)[0] === 'EDI 칸 1개 — XUD2649E（2.2）.txt' && D.describeSplit(f).filter((x) => /^건너뜀 /.test(x)).length === 3, f && D.describeSplit(f));
    ok('폴더 목록의 추천 표시(suggestTarget)는 그대로 — 이름만 본다', P.suggestTarget('XUD2649E（2.2）.txt') === '' && P.suggestTarget('XUD2648E(UN15).txt') === 'edi');
    ok('ASC 머리 판정 한 벌 — 가르기와 EDI 칸이 같은 답', ['$604', '$600', '$609', '\r\n$604'].every((h) => P.isAscHead(h) && P.classifyTallyFile('a.txt', h) === 'asc') && !P.isAscHead(HEAD.un15) && !P.isAscHead('') && !P.isAscHead(undefined));
  }

  // ═════════ 3. 화면
  console.log('[3] 화면 — 활동 탭 · 한 사람 기록 판 · 한꺼번에 놓는 칸');
  const M = path.join(ROOT, 'tools/smoke_usereq542_memfb.js');
  const r2 = await build(`import React from 'react'; import { createRoot } from 'react-dom/client'; import OwnerActivity from './src/components/OwnerActivity.jsx'; import { OneDropBox } from './src/pages/VoyagePage.jsx';
    const roots = {}; const mount = (id, C) => (p) => { if (!roots[id]) { const h = document.createElement('div'); h.id = id; document.body.appendChild(h); roots[id] = createRoot(h); } roots[id].render(React.createElement(C, p)); };
    window.__T = { act: mount('act', OwnerActivity), drop: mount('drop', OneDropBox) };`,
  { platform: 'browser', format: 'iife', define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, external: ['fs', 'path', 'url'],
    alias: { 'pdfjs-dist/build/pdf': path.join(ROOT, 'tools/stub_pdfjs.js'), 'firebase/app': M, 'firebase/database': M, 'firebase/storage': M, 'firebase/messaging': M } });
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
  const w = dom.window, doc = w.document, net = [], errs = [];
  w.fetch = (...a) => { net.push(String(a[0])); return Promise.reject(new Error('연막 — 밖으로 나가지 않는다')); };
  w.scrollTo = () => {}; w.addEventListener('error', (e) => errs.push(e.message)); w.console.error = (...a) => errs.push(a.join(' ').slice(0, 200)); w.console.warn = () => {};
  w.eval(r2.outputFiles[0].text);
  const $ = (q, e) => (e || doc).querySelector(q), $$ = (q, e) => [...(e || doc).querySelectorAll(q)];
  const click = (e) => e.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  {
    const v = { ...dxqd(), ...rec([[s1('2026-12-23 09:00:00', '이형출')], [s1('2026-12-23 09:01:00', '클로드')]]) };
    const rows = [{ id: 'r1', who: '송제욱', type: 'login', at: T('2026-12-22 23:50:00'), day: '261222' }, { id: 'r2', who: '송제욱', type: 'view', route: 'voyage', voyageKey: 'DXQD_2649E', at: T('2026-12-22 23:58:00'), day: '261222' }];
    const props = { side: 'tally', onSide: () => {}, voyages: v, days, tally: { rows, err: '' }, cone: { rows: [], err: '' }, coneAllow: {}, skip: ['주인', '클로드'], onReload: () => {}, busy: false };
    w.__T.act(props); await until(() => $('[data-act-inputs]'));
    const act = $('#act'), txt = act.textContent, L = () => $$('[data-act-input]', act).map((e) => e.textContent);
    ok('맨 위 칸 «한 일 · 7일 · 출력과 입력»(5.66 이름 바뀜) — «누가 썼나»보다 먼저', txt.includes('한 일') && txt.includes('7일 · 출력과 입력') && txt.indexOf('한 일') < txt.indexOf('누가 썼나'), txt.slice(0, 200));
    ok('한 줄 «이름 시각 배 무엇 입력» · 최신이 위 · 숨김 이름 없음', L().join('/') === '이형출 09:00 SWAL 실번호 입력/송제욱 23:53 DXQD XRAY 입력 10대', L());
    ok('날짜가 갈리는 자리 — 오늘 줄에는 없고 12-22 앞에 하나', $$('[data-act-inputday]', act).map((e) => e.getAttribute('data-act-inputday')).join() === '261222' && !!($('[data-act-inputday]', act).compareDocumentPosition($$('[data-act-input]', act)[1]) & 4) && !!($('[data-act-inputday]', act).compareDocumentPosition($$('[data-act-input]', act)[0]) & 2));
    ok('화면에 컨번호·실번호 값이 없다', !act.innerHTML.includes('TSTU') && !act.innerHTML.includes(SECRET));
    click($('[data-act-inputwho="송제욱"]')); await until(() => $('[data-act-log="송제욱"]'));
    const lg = $$('[data-act-log="송제욱"] [data-act-type]');
    ok('이름을 누르면 그 사람 기록 판에 시간 순서로 섞인다(23:58 열람 → 23:53 입력 → 23:50 로그인)', lg.map((e) => e.getAttribute('data-act-type')).join() === 'view,input,login' && lg[1].textContent.replace(/\s+/g, '') === '23:53DXQDXRAY입력10대', lg.map((e) => e.textContent));
    const col = (e) => e.querySelectorAll('span')[1].style.color;
    ok('입력 줄은 열람 줄과 색이 다르다', col(lg[1]) && col(lg[1]) !== col(lg[0]), [col(lg[0]), col(lg[1])]);
    click($('[data-owner-sheet-close]')); await until(() => !$('[data-act-log]'));
    //  기록을 못 읽어도 입력한 일은 보이고 판도 열린다
    w.__T.act({ ...props, tally: { rows: null, err: '신호 없음' } }); await until(() => $('[data-act-err]'));
    ok('활동 기록을 못 읽어도 «입력한 일»은 보인다', L().length === 2);
    click($('[data-act-inputwho="이형출"]')); await until(() => $('[data-act-log="이형출"]'));
    ok('그때 이름을 눌러도 판이 뜬다', $$('[data-act-log="이형출"] [data-act-type="input"]').length === 1);
    click($('[data-owner-sheet-close]')); await until(() => !$('[data-act-log]'));
    //  접기 — 30분 간격 13줄
    const many = rec(Array.from({ length: 13 }, (_, i) => [s1(`2026-12-23 ${String(3 + (i >> 1)).padStart(2, '0')}:${i % 2 ? '30' : '00'}:00`, '이형출')]));
    w.__T.act({ ...props, voyages: many }); await until(() => $('[data-act-inputmore]'));
    ok('많으면 열 줄만 · «더보기 (3줄 남음)»', L().length === 10 && $('[data-act-inputmore]').textContent === '더보기 (3줄 남음)', [L().length, $('[data-act-inputmore]').textContent]);
    click($('[data-act-inputmore]')); await until(() => L().length === 13);
    ok('더보기를 누르면 다 보이고 [접기]로 되돌아간다', L().length === 13 && $('[data-act-inputmore]').textContent === '접기');
    w.__T.act({ ...props, voyages: { A_1: { info: { vsl: 'A' } } } }); await until(() => $('[data-act-inputempty]'));
    ok('없으면 없다고 한 줄', $('[data-act-inputempty]').textContent === '7일 동안 한 일이 없습니다.');
    w.__T.act({ ...props, side: 'cone', voyages: v }); await until(() => !$('#act').textContent.includes('한 일'));
    ok('콘앱 쪽에는 없다', !$('#act').textContent.includes('한 일') && $('#act').textContent.includes('누가 썼나'));
  }
  {
    const calls = []; let open; const gate = new Promise((r) => { open = r; });
    const h = (k) => async (fs2) => { calls.push(`${k}:${names(fs2)}`); if (k === 'edi') await gate; };
    w.__T.drop({ mode: 'discharge', onEdi: h('edi'), onList: h('list'), onXray: h('xray') }); await until(() => $('[data-onedrop]'));
    const box = $('[data-onedrop]'), inp = $('input[type=file]', box);
    const put = (list) => { Object.defineProperty(inp, 'files', { value: list, configurable: true }); inp.dispatchEvent(new w.Event('change', { bubbles: true })); };
    ok('안내 글 — 이름으로 모르는 TXT 는 내용을 읽는다고 적는다', /이름으로 모르는 TXT 파일은 내용을 읽어 EDI면 EDI 칸에 올립니다/.test(box.textContent) && !/[:：]\s*$/.test(box.textContent), box.textContent);
    const live = [F('조회 검수업체.xlsx', ''), F('리스트.xls', ''), F('XUD2649E（2.2）.txt', HEAD.un22), dead('깨진.txt'), F('2825E_메일본문.txt', HEAD.mail)];
    put(live); live.length = 0;   // 입력 칸이 곧바로 비워지는 것(브라우저의 살아 있는 FileList)
    await until(() => calls.length);
    ok('EDI 를 먼저 올리고 끝날 때까지 기다린다 · 그동안 «올리는 중…»', calls.join() === 'edi:XUD2649E（2.2）.txt' && await until(() => /올리는 중…/.test(box.textContent)), calls);
    put([F('XUD2649E（1.5）.txt', HEAD.un15), F('늦은.xls', '')]); await until(() => $('[data-onedrop-note]'));
    ok('올리는 중에 또 놓으면 받지 않고 까닭 한 줄', calls.length === 1 && /올리는 중이라 방금 놓은 2개는 받지 않았습니다/.test(($('[data-onedrop-note]') || { textContent: '' }).textContent) && /EDI 칸 1개 — XUD2649E（2\.2）\.txt/.test($('[data-onedrop-result]').textContent), [calls, box.textContent]);
    open(); await until(() => calls.length === 3 && !/올리는 중…/.test(box.textContent));
    ok('EDI → 리스트 → X-RAY 차례 — 아래 세 칸이 쓰는 같은 핸들러', calls.join() === 'edi:XUD2649E（2.2）.txt,list:리스트.xls,xray:조회 검수업체.xlsx', calls);
    const res = $('[data-onedrop-result]').textContent;
    ok('건너뛴 두 파일의 까닭이 화면에 남는다', /건너뜀 깨진\.txt — 파일을 읽지 못했습니다/.test(res) && /건너뜀 2825E_메일본문\.txt — 종류를 읽지 못했습니다/.test(res), res);
    calls.length = 0;
    const ev = new w.Event('drop', { bubbles: true, cancelable: true }); ev.dataTransfer = { files: [F('메모.txt', '안녕')] };
    $('label', box).dispatchEvent(ev); await until(() => !/깨진\.txt/.test(box.textContent));
    await until(() => /메모\.txt/.test($('[data-onedrop-result]').textContent)); await wait(30);
    ok('끌어 놓아도 같다 · 올릴 것이 없으면 핸들러를 부르지 않고 칸이 풀린다', !calls.length && ev.defaultPrevented && /여기에 한꺼번에 놓으세요/.test(box.textContent), [calls, box.textContent]);
  }
  {
    //  읽기가 느린 파일 — 첫 번째를 나누는 동안에도(핸들러를 부르기 전) 두 번째를 받지 않는다. 새로 놓으면 앞번 글은 곧바로 지운다
    const calls = []; let go; const slow = { name: '느린.txt', slice: () => ({ text: () => new Promise((r) => { go = () => r(HEAD.un15); }) }) };
    w.__T.drop({ mode: 'discharge', onEdi: async (a) => { calls.push(names(a)); }, onList: async () => {}, onXray: async () => {} }); await wait(20);
    const box = $('[data-onedrop]'), lab = $('label', box);
    const drop = (list) => { const ev = new w.Event('drop', { bubbles: true, cancelable: true }); ev.dataTransfer = { files: list }; lab.dispatchEvent(ev); };
    ok('(앞번 결과 글이 남아 있다)', !!$('[data-onedrop-result]'));
    drop([slow]); drop([F('빠른.txt', HEAD.un22)]);   // 화면이 다시 그려지기 전에 잇달아
    await until(() => $('[data-onedrop-note]')); await wait(30);
    ok('새로 놓으면 앞번 결과 글이 지워진다 · 읽는 동안 놓은 것은 받지 않는다', !$('[data-onedrop-result]') && !!$('[data-onedrop-note]') && !calls.length, [box.textContent, calls]);
    go(); await until(() => calls.length && /여기에 한꺼번에/.test(box.textContent)); await wait(30);
    ok('먼저 놓은 것만 올라간다(차례가 뒤집히지 않는다)', calls.join() === '느린.txt', calls);
    drop([F('빠른.txt', HEAD.un22)]); await until(() => calls.length === 2);
    ok('끝난 뒤에는 다시 받고 «받지 않았습니다» 줄도 지운다', calls[1] === '빠른.txt' && !$('[data-onedrop-note]'), [calls, box.textContent]);
    w.__T.drop({ mode: 'discharge', onEdi: async () => { throw new Error('핸들러 실패 흉내'); }, onList: async () => {}, onXray: async () => {} }); await wait(20);
    const quiet = (e) => { e.preventDefault(); }; w.addEventListener('unhandledrejection', quiet); const onRej = () => {}; process.on('unhandledRejection', onRej);
    drop([F('빠른.txt', HEAD.un22)]); await wait(80); process.off('unhandledRejection', onRej);
    ok('올리기가 실패해도 칸은 풀린다', /여기에 한꺼번에 놓으세요/.test(box.textContent), box.textContent);
  }
  ok('화면 오류 없음 · 밖으로 나간 요청 0건', !errs.length && !net.length, [errs, net]);

  // ═════════ 4. 연결 구조
  console.log('[4] 연결 구조');
  const vp = read('src/data-tab/useDataTab.js') + '\n' + read('src/pages/VoyagePage.jsx'), dr = read('src/dropRoute.js'), ow = read('src/pages/OwnerPage.jsx'), ob = read('src/ownerBoard.js');
  ok('EDI 칸·자료 재처리가 ASC 머리를 같은 한 벌(isAscHead)로 본다', (vp.match(/\.asc\$\/i\.test\([^)]*\) \|\| isAscHead\(/g) || []).length === 2 && !/\/\^\\\$60/.test(vp));
  ok('가르기 부르는 곳은 기다린다(await)', (vp.match(/[^.\w]splitDroppedFiles\(/g) || []).length === 1 && /await splitDroppedFiles\(/.test(vp));
  ok('가르기 판정은 classifyTallyFile 한 벌 — dropRoute 는 시각 메모(00:)만 덜어 낸다', /EDI_KINDS\.has\(classifyTallyFile\(name, head\)\)/.test(dr) && !/UNB|\$60|startsWith/.test(dr));
  ok('관리앱이 «활동»에 지금 항차와 빼는 이름을 넘긴다', /<OwnerActivity[^>]*voyages=\{voyages\}[^>]*skip=\{actSkip\}/s.test(ow));
  ok('집계는 읽기만 — ownerBoard 가 firebase 를 부르지 않는다', !/from '\.\/firebase|from 'firebase/.test(ob));
  ok('버전 5.65 이상 · 배너 글은 콜론으로 끝나지 않는다', parseFloat(P.APP_VERSION.replace('TallyOne ', '')) >= 5.65 && !/[:：]\s*$/.test(P.APP_NOTE), P.APP_VERSION);

  if (bad) { console.log(`\n✗ 5.65 입력한 일·TXT 가르기 연막검사 — ${n}건 중 ${bad}건 실패`); process.exit(1); }
  console.log(`\n✓ 5.65 입력한 일·TXT 가르기 연막검사 통과 (${n}건)`);
  process.exit(0);
})().catch((e) => { console.error('✗ 5.65 연막검사 오류', e); process.exit(1); });
