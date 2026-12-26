// 5.69 연막검사 — PORT-MIS 신고가 그 항차 작업 예정과 맞을 때만 붙는다(지난 기항·다음 기항 신고는 안 붙는다). 자료는 2026-12-24 17:04 실자료를 줄인 고정본.
//   기대값은 고정본의 planDate 와 신고 입·출항 시각을 눈으로 대조해 손으로 적은 표다(앱 함수로 만들지 않았다).
//   시각은 전부 «폰의 현지 시각» 문자열끼리 비교하므로 이 검사는 어느 시간대 기계에서 돌려도 같다(TZ 를 고치지 않는다).
'use strict';
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
const fs = require('fs'), path = require('path'), os = require('os');
const { execSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'pmfit569_'));
process.on('exit', () => { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { /* 임시 폴더 */ } });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0, bad = 0;
const ok = (m, c, d = '') => { n += 1; if (c) console.log(`  ✔ ${m}`); else { bad += 1; console.log(`  ✘ ${m}${d ? ' — ' + String(d).slice(0, 500) : ''}`); } };
const clone = (o) => JSON.parse(JSON.stringify(o));
const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const FX = JSON.parse(src('tools/fixtures/portmisfit569.json'));
const PM = FX.port_mis_data;
//  때 — 2026-12-24 17:04(현지 시각). 이 프로세스의 «지금» 을 그때로 세운다.
const NOW = new Date(2026, 11, 24, 17, 4).getTime();
const realNow = Date.now;
Date.now = () => NOW;

const stub = './tools/stub_fbdb_mem.js';
const alias = `--alias:firebase/app=${stub} --alias:firebase/database=${stub} --alias:firebase/storage=${stub} --alias:pdfjs-dist/build/pdf=./tools/stub_pdfjs.js`;
const LD = '--loader:.jsx=jsx --loader:.js=jsx --loader:.png=dataurl --loader:.json=json --loader:.css=empty --jsx=automatic';
const bundle = (code, out, extra) => { const e = path.join(TMP, path.basename(out) + '.src.jsx'); fs.writeFileSync(e, code); execSync(`npx esbuild "${e}" --bundle ${LD} ${alias} ${extra} --outfile="${out}" --log-level=error`, { cwd: ROOT, stdio: 'pipe' }); };

(async () => {
  const core = path.join(TMP, 'core.cjs');
  bundle([`export * from "${ROOT}/src/portMisCore.js";`, `export * from "${ROOT}/src/portMisMatch.js";`,
    `export { answerOneRaw, buildDataPack } from "${ROOT}/src/mir.js";`, `export { buildIdleRows } from "${ROOT}/src/chiefIdle.js";`, `export { termBoardHtml } from "${ROOT}/src/termBoard.js";`, `export { resolveShipDisplayName } from "${ROOT}/src/components/ShipIntroCard.jsx";`].join('\n'), core, '--platform=node --format=cjs --external:firebase --external:firebase/*');
  global.window = { __fbShipBayDict: clone(FX.dict), addEventListener() {}, removeEventListener() {} };
  const M = require(core);
  const need = ['matchPortMis', 'matchPortMisById', 'lookPortMis', 'lookPortMisById', 'portMisFitOf', 'portMisMissText', 'portMisMissHow', 'portMisCarrierOf', 'shownBerthOf', 'shownInfo', 'shownInfoLite'];
  const miss = need.filter((k) => typeof M[k] !== 'function');
  ok('판정 한 벌 함수가 있다(맞나 portMisFitOf · 찾기와 까닭 lookPortMis · 까닭 글 portMisMissText)', !miss.length, '없음 ' + miss.join('·'));
  if (miss.length) { console.log(`\n✘ 5.69 PORT-MIS 신고 판정 연막검사 — 함수가 없어 더 못 잰다`); process.exit(1); }
  const csOf = (r) => (r ? r.callsign : null);

  console.log('■ ① 지금 항차 18척 — 이번 신고만 붙는다(17:04 고정)');
  const LIVE = { ATPR_2657E: '9V7919', DJCF_0155N: 'D7XF', DJCT_0231E: 'D7VD', KSKM_2623N: '3E8980', MCAT_650N: '5LRE4', NSDC_2612N: 'V7A5451', OBWH_2827E: 'D5MO4',
    PCSZ_2639E: '9V8012', STSE_26101E: 'VRSC3', TNJP_26383E: '3E8470', YKTD_2619E: 'D7GC',
    DXQD_2649W: 'past', RZOR_R143E: 'past', SWSR_2613N: 'past', TMPZ_2044E: 'past', XTPG_555E: 'past', PSGT_2501W: 'none', SMYA_638W: 'none' };
  ok('고정본 항차와 기대표가 같은 18척', Object.keys(FX.live).sort().join() === Object.keys(LIVE).sort().join());
  const chk = (set, table) => { for (const [k, w] of Object.entries(table)) {
    const L = M.lookPortMis(PM, set[k]), r = M.matchPortMis(PM, set[k]);
    const none = ['past', 'next', 'none'].includes(w);
    ok(`${k} → ${none ? { past: '안 붙음(지난 기항 것만 있음)', next: '안 붙음(다음 기항 것만 있음)', none: '안 붙음(신고가 아예 없음)' }[w] : w}`,
      none ? (r === null && L.rec === null && L.why === w && (w === 'none' ? !L.near : !!L.near)) : (csOf(r) === w && L.rec === r && L.why === 'ok'), `${csOf(r)} · ${L.why}`);
  } };
  chk(FX.live, LIVE);
  console.log('■ ② 끝난 항차 33척 — 작업이 끝났어도 자기 신고는 자기 항차에, 다음 배편 신고는 안 붙는다');
  const nx = (ks) => Object.fromEntries(ks.map((k) => [k, 'next']));
  const ARCH = { DPRT_2614N: 'V7A5452', DXQD_2649E: 'H3OI', MCAP_649N: 'V2EE9', MCSC_648N: '9VMY6', NSFR_2623N: 'V7A2845', RZOR_R142E: 'HOAG', STMJ_2679E: 'VRKS5', SWAL_2612N: 'D8MY', SWBT_2619N: 'D7IL', TMPZ_2043E: 'BOPY4', XTPG_554E: 'BSDU',
    ...nx(['ATPR_2654E', 'ATPR_2655E', 'ATPR_2656E', 'ATPR_2657W', 'DJCT_0230E', 'OBWH_2813E', 'OBWH_2815E', 'OBWH_2817E', 'OBWH_2819E', 'OBWH_2821E', 'OBWH_2823E', 'OBWH_2825E', 'PCSZ_2637E', 'PCSZ_2638E', 'RZOR_R137E', 'RZOR_R138E', 'RZOR_R139E', 'RZOR_R140E', 'RZOR_R141E', 'STSE_2697E', 'STSE_2699E', 'TNJP_26382E']) };
  ok('고정본 끝난 항차와 기대표가 같은 33척', Object.keys(FX.arch).sort().join() === Object.keys(ARCH).sort().join());
  chk(FX.arch, ARCH);
  ok('terminalStatus 는 묻지 않는다 — departed·working·빈 값이 같은 답', ['departed', 'working', ''].every((s) => csOf(M.matchPortMis(PM, { ...FX.live.KSKM_2623N, terminalStatus: s })) === '3E8980' && M.matchPortMis(PM, { ...FX.live.TMPZ_2044E, terminalStatus: s }) === null));

  console.log('■ ③ 경계 — 출항은 작업 시작 12시간 전까지, 입항은 작업 끝 24시간 뒤까지(앞뒤 1분)');
  const P = { planDate: '2026-12-26 08:00 ~ 2026-12-26 20:00' }, P1 = { planDate: '2026-12-26 08:00' };
  const fit = (eta, etd, info) => M.portMisFitOf({ eta, etd }, info);
  const T = [
    ['출항이 딱 12시간 전(12-25 20:00) — 맞음', '2026-12-25 04:00', '2026-12-25 20:00', P, 'ok'],
    ['출항이 12시간 1분 전(19:59) — 지난 기항', '2026-12-25 04:00', '2026-12-25 19:59', P, 'past'],
    ['출항이 11시간 59분 전(20:01) — 맞음', '2026-12-25 04:00', '2026-12-25 20:01', P, 'ok'],
    ['입항이 딱 24시간 뒤(12-27 20:00) — 맞음', '2026-12-27 20:00', '2026-12-28 09:00', P, 'ok'],
    ['입항이 24시간 1분 뒤(20:01) — 다음 기항', '2026-12-27 20:01', '2026-12-28 09:00', P, 'next'],
    ['입항이 23시간 59분 뒤(19:59) — 맞음', '2026-12-27 19:59', '2026-12-28 09:00', P, 'ok'],
    ['끝 시각 없음 — 시작에서 24시간(12-27 08:00) 맞음', '2026-12-27 08:00', '2026-12-28 09:00', P1, 'ok'],
    ['끝 시각 없음 — 시작에서 24시간 1분 다음 기항', '2026-12-27 08:01', '2026-12-28 09:00', P1, 'next'],
    ['끝 자리가 빈 물결(«시작 ~ ») 도 끝 없음', '2026-12-27 08:01', '', { planDate: '2026-12-26 08:00 ~ ' }, 'next'],
    ['신고 출항 없음 — 입항으로 지난 기항', '2026-12-25 19:59', '', P, 'past'],
    ['신고 출항 없음 — 입항 딱 12시간 전 맞음', '2026-12-25 20:00', '', P, 'ok'],
    ['신고 입항 없음 — 출항으로 다음 기항', '', '2026-12-27 20:01', P, 'next'],
    ['신고 입항 없음 — 출항 딱 24시간 뒤 맞음', '', '2026-12-27 20:00', P, 'ok'],
    ['신고 시각이 둘 다 없음 — 종전대로 통과', '', '', P, 'ok'],
    ['신고 시각을 못 읽음 — 종전대로 통과', '미정', '-', P, 'ok'],
    ['지금보다 앞선 작업이라도 자기 신고면 맞음(지금을 안 본다)', '2026-12-10 08:00', '2026-12-10 20:00', { planDate: '2026-12-10 09:00 ~ 2026-12-10 18:00' }, 'ok'],
    ['작업 예정 없음 — 지금 기준 12시간 전(05:04) 맞음', '2026-12-23 08:00', '2026-12-24 05:04', {}, 'ok'],
    ['작업 예정 없음 — 12시간 1분 전(05:03) 지난 기항', '2026-12-23 08:00', '2026-12-24 05:03', {}, 'past'],
    ['작업 예정 없음 — 먼 앞날 신고도 종전대로 맞음', '2027-01-20 08:00', '2027-01-21 08:00', {}, 'ok'],
    ['작업 예정을 못 읽음(«미정») — 지금 기준', '2026-12-23 08:00', '2026-12-24 05:03', { planDate: '미정' }, 'past'],
    ['작업 예정에 날짜만 — 지금 기준', '2026-12-23 08:00', '2026-12-24 05:04', { planDate: '2026-12-30' }, 'ok'],
    ['항차 정보가 없어도(null) 안 죽는다 — 지금 기준', '2026-12-23 08:00', '2026-12-24 05:03', null, 'past'],
  ];
  for (const [name, a, d, info, w] of T) { const g = fit(a, d, info); ok(name, g === w, g); }

  console.log('■ ④ 다섯 길 모두 같은 함수로 거른다 — 한 길에서 떨어지면 다음 길을 본다');
  {
    const plan = '2026-12-26 08:00 ~ 2026-12-26 20:00';
    const good = { eta: '2026-12-26 05:00', etd: '2026-12-26 22:00', updatedAt: NOW - 3600e3 }, past = { eta: '2026-12-20 05:00', etd: '2026-12-20 22:00', updatedAt: NOW - 60e3 }, next = { eta: '2027-01-02 05:00', etd: '2027-01-02 22:00', updatedAt: NOW - 30e3 };
    const id = { code: 'ZZTT', callsign: 'ABCD1', imo: '9123456', name: 'TEST PIONEER' };
    const info = { vsl: 'ZZTT', planDate: plan };
    const one = (pm, i = id) => M.lookPortMisById(pm, info, i);
    const rec = { vesselName: 'TEST PIONEER' };
    const ways = [
      ['0 콜사인이 열쇠', (t) => ({ ABCD1: { ...rec, ...t } }), { ...id, imo: '', name: '', code: '' }],
      ['1 콜사인 칸', (t) => ({ K9: { ...rec, callsign: 'ABCD', ...t } }), { ...id, imo: '', name: '', code: '' }],
      ['2 선박명', (t) => ({ K9: { ...rec, callsign: 'QQQQ9', ...t } }), { ...id, imo: '', code: '' }],
      ['3 IMO', (t) => ({ K9: { vesselName: 'TEST', callsign: 'QQQQ9', imo: '9123456', ...t } }), { ...id, code: '' }],
      ['4 선박코드가 열쇠', (t) => ({ ZZTT: { vesselName: 'TEST', callsign: 'QQQQ9', ...t } }), { ...id, imo: '' }],
    ];
    for (const [nm, mk, i] of ways) {
      ok(`길 ${nm} — 이번 신고는 붙는다`, !!one(mk(good), i).rec);
      const a = one(mk(past), i), b = one(mk(next), i);
      ok(`길 ${nm} — 지난 기항은 null · 까닭 past`, a.rec === null && a.why === 'past' && !!a.near, `${csOf(a.rec)} ${a.why}`);
      ok(`길 ${nm} — 다음 기항은 null · 까닭 next`, b.rec === null && b.why === 'next' && !!b.near, `${csOf(b.rec)} ${b.why}`);
    }
    const L0 = { ABCD1: { ...rec, callsign: 'ABCD1', ...past } };
    const step = (add, nm) => { const pm = { ...L0, ...add }; const r = one(pm); ok(`0번 길 신고가 지난 기항이면 ${nm} 의 이번 신고를 쓴다`, !!r.rec && r.rec.eta === good.eta && r.why === 'ok', JSON.stringify(r).slice(0, 160)); };
    step({ K1: { ...rec, callsign: 'ABCD', ...good } }, '1번 길');
    step({ K2: { ...rec, callsign: 'QQQQ9', ...good } }, '2번 길');
    step({ K3: { vesselName: 'TEST', callsign: 'QQQQ9', imo: '9123456', ...good } }, '3번 길');
    step({ ZZTT: { vesselName: 'TEST', callsign: 'QQQQ9', ...good } }, '4번 길');
    const two = one({ A: { ...rec, callsign: 'ABCD', ...past }, B: { ...rec, callsign: 'ABCD1X', ...good } });
    ok('한 길에 둘이면 맞는 것만 — 지난 것이 더 늦게 저장됐어도 이번 것', !!two.rec && two.rec.eta === good.eta);
    const both = one({ A: { ...rec, callsign: 'ABCD', ...past }, B: { ...rec, callsign: 'ABCD1X', ...next } });
    ok('지난 것·다음 것만 있으면 null — 작업에 더 가까운 신고를 까닭으로 든다(12-20 이 01-02 보다 가깝다)', both.rec === null && both.why === 'past' && both.near.eta === past.eta, both.why);
    const old = { ...good, updatedAt: NOW - 9 * 86400e3 };
    ok('이름 길 — 작업 예정과 맞으면 저장한 지 9일이 지났어도 붙는다(수집기는 바뀐 배만 새로 적는다)', !!one({ K9: { ...rec, callsign: 'QQQQ9', ...old } }).rec);
    ok('이름 길 — 작업 예정이 없으면 종전대로 7일이 지난 저장은 안 쓴다', M.lookPortMisById({ K9: { ...rec, callsign: 'QQQQ9', ...old } }, { vsl: 'ZZTT' }, { ...id, imo: '', code: '' }).rec === null);
    ok('시각이 둘 다 없는 신고 — 콜사인 열쇠 길은 종전대로 붙는다', !!one({ ABCD1: { ...rec, callsign: 'ABCD1' }, X: { vesselName: 'OTHER SHIP', ...good } }).rec);
    ok('빈 자료·null 은 «신고 없음»', [null, undefined, {}].every((x) => { const r = one(x); return r.rec === null && r.why === 'none' && !r.near; }));
    const sis = M.lookPortMis(PM, { vsl: 'SWTD', vslFull: 'SAWASDEE THAILAND', callsign: 'D7EE', planDate: '2026-12-24 08:00 ~ 2026-12-25 20:00' });
    ok('자매선(SAWASDEE) 신고는 까닭으로도 안 든다', sis.rec === null && sis.why === 'none', csOf(sis.near));
  }

  console.log('■ ⑤ 까닭 글 한 벌');
  {
    const L = (k) => M.lookPortMis(PM, FX.live[k] || FX.arch[k]), g = (k, o) => M.portMisMissText(L(k), o);
    ok('TMPZ 2044E — 아직 없음 + 지난 기항 시각', g('TMPZ_2044E') === 'PORT-MIS에 이 항차 신고가 아직 없습니다 (있는 것은 지난 기항 신고 12-20 10:00 ~ 12-21 05:00)', g('TMPZ_2044E'));
    ok('RZOR R137E — «다음 기항 신고로 바뀌었습니다» + 시각, «아직»·«올라오면» 이라 하지 않는다', g('RZOR_R137E') === 'PORT-MIS가 다음 기항 신고로 바뀌었습니다 (12-23 18:00 ~ 12-24 02:00)' && !/아직|올라오면/.test(g('RZOR_R137E') + M.portMisMissHow(L('RZOR_R137E')) + g('RZOR_R137E', { short: true })), g('RZOR_R137E'));
    ok('신고가 아예 없으면 괄호 없이', g('SMYA_638W') === 'PORT-MIS에 이 항차 신고가 아직 없습니다' && /올라오면/.test(M.portMisMissHow(L('SMYA_638W'))));
    ok('번호까지 보일 때 — 시각 뒤에, 번호가 비면 «없음»', /05:00 · 번호 26TJMS2043I\)$/.test(g('TMPZ_2044E', { no: '26TJMS2043I' })) && /· 번호 없음\)$/.test(g('TMPZ_2044E', { no: '' })));
    const h = M.portMisMissText({ rec: null, why: 'past', near: { eta: '2026-12-20 10:00', etd: '' } });
    ok('출항 칸이 비면 «미정» 으로', /12-20 10:00 ~ 미정/.test(h), h);
    ok('번호의 선사 부호 — 입항·출항 어느 번호에서나 · 꼴이 아니면 빈 글', M.portMisCarrierOf(PM.HOAG) === 'HTFR' && M.portMisCarrierOf({ mrnIn: '', mrnOut: '26SNKO4349E' }) === 'SNKO' && M.portMisCarrierOf({ mrn: '없음' }) === '' && M.portMisCarrierOf(null) === '');
    ok('글이 한 벌 — 화면과 미르에 따로 적은 까닭 글이 없다', ['src/mir.js', 'src/pages/VoyagePage.jsx', 'src/xray/useXray.js'].every((f) => !/이 항차 신고가 아직 없습니다|신고는 아직\)|다음 기항 신고로 바뀌/.test(src(f).replace(/\/\/.*$/gm, '')) && /portMisMissText\(/.test(src(f))) && ['src/old/XrayOld.jsx', 'src/new/XrayNew.jsx', 'src/xray2/Xray2.jsx', 'src/components/XrayTab.jsx'].every((f) => !/이 항차 신고가 아직 없습니다|신고는 아직\)|다음 기항 신고로 바뀌/.test(src(f).replace(/\/\/.*$/gm, ''))));
  }

  console.log('■ ⑥ 선박 이름 — 지난 기항 신고라도 그 배의 이름은 이름이다(종전 답 그대로)');
  { const d0 = global.window.__fbShipBayDict; global.window.__fbShipBayDict = { XTPG: { code: 'XTPG', callsign: 'BSDU' } };
    const r = M.resolveShipDisplayName({ vsl: 'XTPG', planDate: FX.live.XTPG_555E.planDate }, PM);
    ok('풀네임이 신고에만 있는 배 — XIN TAI PING', r.name === 'XIN TAI PING' && r.from === 'portmis', JSON.stringify(r)); global.window.__fbShipBayDict = d0; }

  console.log('■ ⑥-1 항차에 적힌 선석(info.berth) — 이 항차 신고가 없고 지난 기항 신고의 선석과 같을 때만 비운다');
  {
    const T44 = FX.live.TMPZ_2044E, sb = (i, pm = PM) => M.shownBerthOf(i, M.lookPortMis(pm, i)), B = (k, berth) => ({ ...(FX.live[k] || FX.arch[k]), berth });
    ok('TMPZ 2044E — 지난 신고(BOPY4)와 같은 15번선석은 비운다', T44.berth === '동부두 15번선석' && sb(T44) === '');
    ok('띄어쓰기만 달라도 같은 선석이다', sb(B('TMPZ_2044E', '동부두15번 선석')) === '');
    ok('TMPZ 2044E — 선석이 다르면(13번) 적힌 그대로', sb(B('TMPZ_2044E', '동부두 13번선석')) === '동부두 13번선석');
    ok('다음 기항 신고의 선석과 같으면 그대로 보인다(ATPR 2656E · 2657W 16번 — 늘 같은 선석에 붙는 배)', ['ATPR_2656E', 'ATPR_2657W'].every((k) => FX.arch[k].berth === '동부두 16번선석' && M.lookPortMis(PM, FX.arch[k]).why === 'next' && sb(FX.arch[k]) === '동부두 16번선석'));
    ok('지난 것(13번)과 다음 것(15번)이 함께 있으면 지난 것하고만 견준다', sb(T44, { A: { ...PM.BOPY4, berth: '동부두 13번선석' }, B: { ...PM.BOPY4, eta: '2027-01-10 10:00', etd: '2027-01-11 05:00' } }) === T44.berth && sb(T44, { A: PM.BOPY4, B: { ...PM.BOPY4, berth: '동부두 13번선석', eta: '2027-01-10 10:00', etd: '2027-01-11 05:00' } }) === '');
    ok('맞는 신고가 있으면 적힌 그대로 — 같아도(KSKM 8번) 달라도(6번)', sb(FX.live.KSKM_2623N) === '동부두 8번선석' && sb(B('KSKM_2623N', '동부두 6번선석')) === '동부두 6번선석');
    ok('신고가 아예 없으면 적힌 그대로(SMYA · 자료 없음)', sb(B('SMYA_638W', '동부두 14번선석')) === '동부두 14번선석' && sb(T44, {}) === T44.berth && sb(T44, null) === T44.berth);
    ok('어긋난 신고에 선석 칸이 비었으면 적힌 그대로', sb(T44, { BOPY4: { ...PM.BOPY4, berth: '' } }) === T44.berth);
    ok('지난 기항 신고가 둘이면 어느 쪽 선석과 같아도 비운다(가까운 것만 보지 않는다)', sb(T44, { BOPY4: { ...PM.BOPY4, berth: '동부두 16번선석' }, BOPY4X: { ...PM.BOPY4, eta: '2026-11-01 10:00', etd: '2026-11-02 05:00' } }) === '');
    const c = M.shownInfo(PM, T44), l = M.shownInfoLite(PM, T44);
    ok('항차 정보 사본 — 선석만 비고 나머지(부두·터미널 배정 berthNo T3)는 그대로 · 원본은 안 바뀐다 · 콘앱도 같은 답', c.berth === '' && l.berth === '' && c.berthNo === 'T3' && c.pier === 'PNCT' && c.planDate === T44.planDate && T44.berth === '동부두 15번선석');
    ok('비울 것이 없으면 받은 것을 그대로 돌려준다(사본 없음)', M.shownInfo(PM, FX.live.KSKM_2623N) === FX.live.KSKM_2623N && M.shownInfo(PM, FX.live.PSGT_2501W) === FX.live.PSGT_2501W && M.shownInfo(PM, null) === null);
    const hid = Object.keys(FX.live).filter((k) => FX.live[k].berth && !sb(FX.live[k]));
    const ha = Object.keys(FX.arch).filter((k) => FX.arch[k].berth && !sb(FX.arch[k]));
    ok('지금 항차 18척에서 비는 것은 TMPZ 2044E 한 척뿐', Object.keys(FX.live).length === 18 && hid.join() === 'TMPZ_2044E', hid.join());
    ok('끝난 항차 33척에서 비는 것은 0척(선석이 적힌 배 32척)', Object.keys(FX.arch).length === 33 && Object.values(FX.arch).filter((i) => i.berth).length === 32 && !ha.length, ha.join());
  }

  console.log('■ ⑦ 미르 — 검수앱·콘앱 모두 지난 신고로 답하지 않는다');
  {
    const ask = (k, q, cone) => { const info = clone(FX.live[k] || FX.arch[k]), v = { info, discharge: { ediContainers: {} }, loading: {} };
      const c = { app: cone ? 'cone' : 'tally', voyageKey: k, voyage: v, info, vsl: info.vsl, vslFull: info.vslFull || '', mode: 'discharge', modeChoice: 'both', containers: [], compMap: {}, diagAlerts: [], pilotForecast: {}, portMisData: PM, _trace: {}, voyages: { [k]: v }, flat: [] };
      if (!cone) c.lookPortMis = M.lookPortMis;
      if (cone) { c.cone = { rows: [], dischRows: [], stowRows: [] }; c.info.callsign = (FX.dict[info.vsl] || {}).callsign || ''; } else c.matchPortMis = M.matchPortMis;
      return String(M.answerOneRaw(q, c) || '').replace(/\s+/g, ' '); };
    for (const cone of [false, true]) { const w = cone ? '콘앱' : '검수앱';
      const a = ask('TMPZ_2044E', '출항 언제', cone); ok(`${w} TMPZ 2044E «출항 언제» — 작업 계획과 «신고는 아직»(12-21 05:00 · 15번선석 없음)`, /2026-12-28 14:00/.test(a) && /신고는 아직/.test(a) && !/05:00|15번선석/.test(a), a);
      const z = ask('RZOR_R137E', '출항 언제', cone); ok(`${w} RZOR R137E(끝난 배) «출항 언제» — «다음 기항 신고로 바뀌었습니다», «아직» 이라 하지 않는다`, /2026-12-12 09:00/.test(z) && /PORT-MIS는 다음 기항 신고로 바뀌었습니다/.test(z) && !/아직/.test(z), z);
      const b = ask('KSKM_2623N', '출항 언제', cone); ok(`${w} KSKM 2623N «출항 언제» — 이번 신고 17:00 · 8번선석`, /17:00/.test(b) && /8번선석/.test(b), b);
      const n1 = ask('TMPZ_2044E', '다음 기항 어디야', cone); ok(`${w} TMPZ 2044E «다음 기항» — 지난 신고의 차항지(NINGBO)를 이번 것으로 말하지 않는다`, !!n1 && !/NINGBO|차항지/.test(n1), n1);
      const n2 = ask('YKTD_2619E', '다음 기항 어디야', cone); ok(`${w} YKTD 2619E «다음 기항» — 이번 신고 차항지 HAIPHONG(종전 그대로)`, /HAIPHONG/.test(n2) && /PORT-MIS 차항지/.test(n2), n2);
      const o = ask('RZOR_R143E', '브리핑', cone); ok(`${w} RZOR R143E 개요 — PORT-MIS 줄에 지난 입항(12/23 18:00)이 없다`, /R143E/.test(o) && !/12\/23|18:00 · |12-24 02:00/.test(o), o); }
  }

  {
    const pf = { TMPZ: { nextArr: '2026-12-28 12:00', nextDep: '2026-12-29 14:00', rows: [] } };
    const run = (k, q, cone, berth) => { const info = clone(FX.live[k]); if (berth) info.berth = berth; const v = { info, discharge: { ediContainers: {} }, loading: {} };
      const c = { app: cone ? 'cone' : 'tally', voyageKey: k, voyage: v, info, vsl: info.vsl, vslFull: info.vslFull || '', mode: 'discharge', modeChoice: 'both', containers: [], compMap: {}, diagAlerts: [], pilotForecast: pf, portMisData: PM, _trace: {}, voyages: { [k]: v }, flat: [], ...(cone ? { cone: { rows: [], dischRows: [], stowRows: [] } } : { matchPortMis: M.matchPortMis, lookPortMis: M.lookPortMis }) };
      return q === '자료' ? JSON.stringify(M.buildDataPack('선석 어디야', c)) : String(M.answerOneRaw(q, c) || '').replace(/\s+/g, ' '); };
    for (const cone of [false, true]) { const w = cone ? '콘앱' : '검수앱';
      for (const [q, re] of [['브리핑', /부두: PNCT/], ['도선 언제야', /작업 예정 12\/28 14:00/], ['우리가 작업해야 하는 배야', /부두: PNCT|작업 대상/], ['자료', /"부두":"PNCT","선석":""/]]) {
        const a = run('TMPZ_2044E', q, cone); ok(`${w} TMPZ 2044E «${q === '자료' ? '모델에 넘기는 자료' : q}» — 지난 선석(15번)을 말하지 않는다`, re.test(a) && !/15번선석/.test(a), a.slice(0, 300));
        if (q !== '우리가 작업해야 하는 배야') { const b = run('TMPZ_2044E', q, cone, '동부두 13번선석'); ok(`${w} TMPZ 2044E «${q === '자료' ? '모델에 넘기는 자료' : q}» — 선석이 다르면(13번) 그대로 말한다`, /13번선석/.test(b), b.slice(0, 300)); }
      } }
    //  홈에서 «오늘 브리핑»(배 여럿) — 그 갈래도 같은 판정
    //  5.77: 브리핑의 «오늘·내일»은 new Date() 를 읽어 Date.now 를 묶어도 진짜 날이다 — 12-25 로 못 박아 두니 12-26 부터 떨어졌다. 진짜 오늘 18시부터 내일 9시로 만든다.
    const _dk = (o) => { const d = new Date(realNow()); d.setDate(d.getDate() + o); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
    const BRIEF_PLAN = `${_dk(0)} 18:00 ~ ${_dk(1)} 09:00`;
    const info = { ...clone(FX.live.TMPZ_2044E), planDate: BRIEF_PLAN }, v = { info, discharge: { ediContainers: {} }, loading: {} };
    const h = String(M.answerOneRaw('오늘 브리핑', { app: 'tally', voyages: { TMPZ_2044E: v }, flat: [], containers: [], pilotForecast: {}, portMisData: PM, matchPortMis: M.matchPortMis, lookPortMis: M.lookPortMis, isChief: true, _trace: {} }) || '');
    ok('홈 «오늘 브리핑» — 배별 개요도 지난 선석을 말하지 않는다', /부두: PNCT/.test(h) && !/15번선석/.test(h), h.slice(0, 300));
    //  수석 대기 화면 줄 · 본선 현황 표
    const V = { TMPZ_2044E: { info: clone(FX.live.TMPZ_2044E) }, KSKM_2623N: { info: clone(FX.live.KSKM_2623N) } };
    const rows = Object.fromEntries(M.buildIdleRows(V, { infoOf: (i) => M.shownInfo(PM, i), now: NOW }).map((r) => [r.key, r]));
    ok('수석 대기 화면 줄 — TMPZ 는 부두만, KSKM 은 8번선석', rows.TMPZ_2044E.berth === '' && rows.TMPZ_2044E.pier === 'PNCT' && rows.KSKM_2623N.berth === '동부두 8번선석');
    const tb = { ...clone(FX.live.TMPZ_2044E), qcWork: { QC101: { qc: 'QC101', total: 10, disDone: 1, disRest: 9, lodDone: 0, lodRest: 0 } } };
    ok('본선 현황 표 머리 — «동방 15번선석» 이 «동방» 으로', /동방 15번선석/.test(M.termBoardHtml(tb, NOW)) && /동방/.test(M.termBoardHtml(M.shownInfo(PM, tb), NOW)) && !/15번선석/.test(M.termBoardHtml(M.shownInfoLite(PM, tb), NOW)));
  }

  console.log('■ ⑧ 실제 화면 — 홈 · 항차 · X-RAY 탭 (jsdom · Firebase 는 메모리 스텁)');
  const out = path.join(TMP, 'ui.js');
  bundle([
    `import React from "${ROOT}/node_modules/react/index.js";`, `import { createRoot } from "${ROOT}/node_modules/react-dom/client.js";`,
    `import HomePage from "${ROOT}/src/pages/HomePage.jsx";`, `import VoyagePage from "${ROOT}/src/pages/VoyagePage.jsx";`, `import LoginPage from "${ROOT}/src/pages/LoginPage.jsx";`, `import { PhoneShipCard, LiveShipCard } from "${ROOT}/src/pages/ChiefDashboard.jsx";`, `import XrayTab from "${ROOT}/src/components/XrayTab.jsx";`,
    `import { setActiveWorkChoice } from "${ROOT}/src/workChoice.js";`,
    `const nop = () => {}; const E = React.createElement; const go = (el) => { const r = createRoot(document.getElementById('root')); r.render(el); };`,
    `window.__home = (v, pm) => { setActiveWorkChoice({ mode: 'work', voyageKey: '' }); go(E(HomePage, { voyages: v, inspectors: {}, inspector: '연막', portMisData: pm, pilotForecast: {}, heartbeat: null, collectorHb: null, onRefreshData: nop, refreshing: false, refreshedAt: 0, onOpenVoyage: nop, onOpenChiefDashboard: nop, onOpenAux: nop })); };`,
    `window.__voy = (k, v, pm) => go(E(VoyagePage, { voyageKey: k, voyage: v, inspector: '연막', inspectors: [], portMisData: pm, pilotForecast: {}, onGoHome: nop, onModeChange: nop, initModeOverride: 'discharge' }));`,
    `window.__login = (v, pm) => go(E(LoginPage, { inspectors: {}, voyages: v, voyagesLoaded: true, portMisData: pm, choiceFor: '연막', onSelect: nop, onCancelChoice: nop }));`,
    `window.__phone = (k, v, pm) => go(E(PhoneShipCard, { portMisData: pm, v: { key: k, info: v.info, totalAll: 10, totalDone: 1, dis: { total: 10, done: 1 }, loa: { total: 0, done: 0 } }, voyage: v, onOpen: nop }));`,
    `window.__live = (k, v, pm) => go(E(LiveShipCard, { portMisData: pm, v: { key: k, info: v.info, totalAll: 10, totalDone: 1, dis: { total: 10, done: 1 }, loa: { total: 0, done: 0 } }, voyage: v, workers: [], cranes: [], onOpen: nop }));`,
    `window.__xray = (k, v, pm, mode) => go(E(XrayTab, { voyageKey: k, voyage: v, mode, containers: [{ cn: 'TEMU0398517', iso: '22G1', bay: '01', row: '02', tier: '82' }], xrayMap: { TEMU0398517: { cn: 'TEMU0398517' } }, portMisData: pm, inspector: '연막' }));`,
  ].join('\n'), out, '--external:fs --external:path --external:url');
  const code = fs.readFileSync(out, 'utf8');
  const { JSDOM } = require(path.join(ROOT, 'node_modules/jsdom'));
  const boot = async (fn, voyages) => {
    const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
    const W = dom.window, errs = [];
    W.addEventListener('error', (e) => errs.push(e.message)); W.console.warn = () => {}; W.console.log = () => {}; W.console.error = () => {};
    W.eval('(function(){var R=Date,T=new R(2026,11,24,17,4).getTime();window.Date=class extends R{constructor(...a){if(a.length)super(...a);else super(T);}static now(){return T;}};})()');
    W.matchMedia = (q) => ({ matches: /min-width/.test(q), addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
    W.scrollTo = () => {}; W.scrollBy = () => {}; W.HTMLElement.prototype.scrollIntoView = function () {}; W.open = () => ({ document: { write: (h) => { W.__print = String(h); }, close() {} }, focus() {}, print() {} }); W.global = W; W.alert = () => {}; W.speechSynthesis = { speak() {}, cancel() {}, getVoices() { return []; } };
    W.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }; W.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
    W.localStorage.setItem('master_active_inspector_v1', '연막'); W.__fbShipBayDict = clone(FX.dict);
    W.__memdb = { voyages: clone(voyages), ship_bay_dict_v3: clone(FX.dict), port_mis_data: clone(PM) };
    W.eval(code); fn(W); await sleep(900);
    return { W, errs, body: () => W.document.body.textContent.replace(/\s+/g, ' '), log: () => (W.__memlog || []), end: () => { try { W.close(); } catch (e) { /* 끝 */ } } };
  };
  const VOY = Object.fromEntries(Object.entries(FX.live).map(([k, i]) => [k, { key: k, info: { ...i, createdAt: NOW - 86400e3 }, discharge: { records: {}, ediContainers: {}, completed: {} }, loading: {} }]));
  {
    const H = await boot((W) => W.__home(JSON.parse(JSON.stringify(VOY)), clone(PM)), VOY);
    const row = (k) => H.W.document.querySelector(`[data-ship-row="${k}"]`);
    const detOf = async (k) => { const r = row(k); if (!r) return '(줄 없음)'; r.dispatchEvent(new H.W.MouseEvent('click', { bubbles: true })); await sleep(250); const d = H.W.document.querySelector(`[data-ship-detail="${k}"]`); return d ? d.textContent.replace(/\s+/g, ' ') : '(상세 없음)'; };
    const y = await detOf('YKTD_2619E'); ok('홈 YKTD — 오늘 신고는 시각만 «🚢신고도착 16:00»', /🚢신고도착 16:00/.test(y), y.slice(0, 300));
    const k = await detOf('KSKM_2623N'); ok('홈 KSKM — 내일 신고는 날짜까지 «🚢신고도착 12-25 04:00»', /🚢신고도착 12-25 04:00/.test(k), k.slice(0, 300));
    const x = await detOf('XTPG_555E'); ok('홈 XTPG 555E — 신고도착 없음 · 지난 선석(7번) 없음 · 부두는 배정목록 PCTC', /PCTC/.test(x) && !/신고도착/.test(x) && !/7번|E7\b/.test(x), x.slice(0, 300));
    const r = await detOf('RZOR_R143E'); ok('홈 RZOR R143E — 신고도착 없음 · 지난 선석(14번) 없음 · 부두는 PNCT', /PNCT/.test(r) && !/신고도착/.test(r) && !/14번|E14\b/.test(r), r.slice(0, 300));
    const t = await detOf('TMPZ_2044E'); ok('홈 TMPZ 2044E — 신고도착 없음 · 지난 선석(15번) 없음 · 부두는 PNCT', /📍 PNCT/.test(t) && !/E15|15번|신고도착/.test(t), t.slice(0, 300));
    ok('홈 줄 TMPZ 2044E — 줄에도 15번이 없고 부두만', /PNCT/.test(row('TMPZ_2044E').textContent) && !/E15|15번/.test(row('TMPZ_2044E').textContent), row('TMPZ_2044E').textContent.slice(0, 200));
    ok('홈 — 저장된 선석은 그대로 · 항차 정보에 쓰기 0', H.W.__memdb.voyages.TMPZ_2044E.info.berth === '동부두 15번선석' && !H.log().some((l) => /TMPZ_2044E\/info/.test(l.path)), JSON.stringify(H.log()).slice(0, 200));
    ok('홈 — 오류 0', !H.errs.length, H.errs.join(' | ')); H.end();
  }
  const XT = async (k, mode, more) => { const info = { ...(FX.live[k] || FX.arch[k]), ...(more || {}) }, v = { key: k, info, discharge: { records: {}, ediContainers: {}, completed: {} }, loading: {} };
    const H = await boot((W) => W.__xray(k, clone(v), clone(PM), mode || 'discharge'), { [k]: v }); const b = H.body(), e = H.errs.join(' | ');
    const pb = [...H.W.document.querySelectorAll('button')].find((x) => /^출력/.test(x.textContent.trim())); if (pb) { pb.dispatchEvent(new H.W.MouseEvent('click', { bubbles: true })); await sleep(120); }
    const cell = (t) => { const m = (H.W.__print || '').match(new RegExp(`<th>${t}</th><td[^>]*>([^<]*)</td>`)); return m ? m[1].trim() : '(칸 없음)'; }; const o = { b: b + (e ? ' ⚠오류 ' + e : ''), carrier: cell('운항선사'), eta: cell('입항일자'), call: cell('선박 호출부호'), print: H.W.__print || '' }; H.end(); return o; };
  {
    const a = await XT('TMPZ_2044E');
    ok('X-RAY 탭 TMPZ 2044E — «아직 없습니다» + 지난 신고 시각과 그 번호', /PORT-MIS에 이 항차 신고가 아직 없습니다 \(있는 것은 지난 기항 신고 12-20 10:00 ~ 12-21 05:00 · 번호 26TJMS2043I\)/.test(a.b) && /그 번호를 직접 적어 넣으십시오/.test(a.b), (a.b.match(/MRN 을 못 찾았습니다.{0,220}/) || [a.b.slice(0, 300)])[0]);
    ok('X-RAY 탭 TMPZ 2044E — 번호는 까닭 글에 한 번뿐이고 서류에는 안 찍힌다', (a.b.match(/26TJMS2043I/g) || []).length === 1 && a.print.length > 500 && !/26TJMS2043/.test(a.print) && !/이 배[^.]{0,30}를 못 찾았습니다/.test(a.b) && !/⚠오류/.test(a.b));
    ok('X-RAY 서류 TMPZ 2044E — 입항일자는 작업 예정 앞자리 2026.12.28', a.eta === '2026.12.28', a.eta);
    const z = await XT('RZOR_R143E'); ok('X-RAY 서류 RZOR R143E — 이번 신고가 비어도 운항선사는 선사 부호 HTFR(항로 RZPT 아님)', FX.live.RZOR_R143E.lane === 'RZPT' && z.carrier === 'HTFR', z.carrier);
    const n = await XT('RZOR_R137E'); ok('X-RAY 탭 RZOR R137E(끝난 배) — «다음 기항 신고로 바뀌었습니다» + 시각, «아직»·«올라오면» 없음', /PORT-MIS가 다음 기항 신고로 바뀌었습니다 \(12-23 18:00 ~ 12-24 02:00\)/.test(n.b) && !/신고가 아직|올라오면/.test(n.b), (n.b.match(/MRN 을 못 찾았습니다.{0,220}/) || [''])[0]);
    {
      const off = { dischargeDone: null, loadingDone: null, atdActual: '', terminalStatus: 'working' }, hid = (x, no) => !x.b.includes(no) && !/· 번호|그 번호를 직접/.test(x.b) && /MRN 을 못 찾았습니다/.test(x.b);
      const w = await XT('ATPR_2657W', 'discharge'), t = await XT('TMPZ_2044E', 'discharge', { dischargeDone: true }), o = await XT('RZOR_R137E', 'discharge', off);
      ok('X-RAY 탭 — 양하가 끝난 항차(R137E · 지난 기항이어도 TMPZ)와 다음 기항으로 덮인 끝난 배(ATPR 2657W)는 번호도 «직접 적어» 안내도 없다 · 안 끝난 배는 그대로 보인다',
        FX.arch.RZOR_R137E.dischargeDone === true && hid(n, '26HTFR142EI') && !FX.arch.ATPR_2657W.dischargeDone && hid(w, '26SNKO4646I') && hid(t, '26TJMS2043I') && /· 번호 26HTFR142EI\)/.test(o.b) && /그 번호를 직접/.test(o.b),
        [n, w, t, o].map((x) => (x.b.match(/MRN 을 못 찾았습니다.{0,150}/) || [''])[0]).join(' ▏ '));
    }
    const l = await XT('DXQD_2649W', 'loading'); ok('X-RAY 탭 DXQD 2649W 선적 — 어긋난 신고에 출항 번호가 없으면 입항 번호를 내밀지 않고 «번호 없음»', /· 번호 없음\)/.test(l.b) && !/26NOLS649EI/.test(l.b), (l.b.match(/PORT-MIS에 이.{0,120}/) || [''])[0]);
    const b = await XT('SMYA_638W'); ok('X-RAY 탭 SMYA 638W — 신고가 아예 없으면 괄호 없이', /PORT-MIS에 이 항차 신고가 아직 없습니다(?! ?\()/.test(b.b), (b.b.match(/MRN 을 못 찾았습니다.{0,120}/) || [''])[0]);
    const c = await XT('KSKM_2623N'); ok('X-RAY 탭 KSKM 2623N — 이번 신고의 MRN 26KMTCKA25I · 운항선사 KMTC', /26KMTCKA25I/.test(c.b) && !/못 찾았습니다/.test(c.b) && c.carrier === 'KMTC', c.carrier);
  }
  {
    const g = async (fn, berth) => { const vs = clone(VOY); vs.TMPZ_2044E.info.planDate = '2026-12-24 18:00 ~ 2026-12-25 09:00'; if (berth) vs.TMPZ_2044E.info.berth = berth; vs.TMPZ_2044E.info.qcWork = { QC101: { qc: 'QC101', total: 10, disDone: 1, disRest: 9, lodDone: 0, lodRest: 0 } };
      const H = await boot((W) => (fn === '__login' ? W.__login(vs, clone(PM)) : W[fn]('TMPZ_2044E', vs.TMPZ_2044E, clone(PM))), vs); const e = H.W.document.querySelector('[data-choice-voyage="TMPZ_2044E"]'); const b = fn === '__login' ? (e ? e.textContent : '(줄 없음) ' + H.body()) : H.body(); H.end(); return b.replace(/\s+/g, ' ') + (H.errs.length ? ' ⚠오류 ' + H.errs.join('|') : ''); };
    for (const [fn, nm, seen] of [['__login', '로그인 작업 선박 줄', /PNCT/], ['__phone', '수석 폰 카드', /TMPZ/], ['__live', '수석 상황판 카드(본선 현황 표)', /동방/]]) {
      const a = await g(fn), b = await g(fn, '동부두 13번선석');
      ok(`${nm} — 지난 선석 15번은 안 보이고, 다른 선석(13번)은 그대로 보인다`, seen.test(a) && !/15번/.test(a) && /13번/.test(b) && !/⚠오류/.test(a + b), a.slice(0, 220) + ' ▏' + b.slice(0, 220));
    }
  }
  const VP = async (k, pm = PM) => { const VV = VOY[k] ? VOY : { [k]: { key: k, info: { ...FX.arch[k] }, discharge: { records: {}, ediContainers: {}, completed: {} }, loading: {} } }; const H = await boot((W) => W.__voy(k, clone(VV[k]), clone(pm)), VV); const o = { b: H.body(), log: H.log().filter((l) => /\/info/.test(l.path)), info: ((H.W.__memdb.voyages || {})[k] || {}).info || {}, errs: H.errs.join(' | ') }; H.end(); return o; };
  {
    const a = await VP('RZOR_R143E');
    ok('항차 화면 RZOR R143E — «이 항차 신고가 아직 없습니다» + 지난 신고 시각, 입항·출항 카드 없음', /평택 PORT-MIS에 이 항차 신고가 아직 없습니다 ?\([^)]*12-23 18:00 ~ 12-24 02:00\)/.test(a.b) && !/⚓ PORT-MIS/.test(a.b), (a.b.match(/평택 PORT-MIS.{0,160}/) || [a.b.slice(0, 200)])[0]);
    ok('항차 화면 RZOR R143E — 지난 선석을 이 항차에 저장하지 않는다', !a.info.berth && !a.errs, JSON.stringify(a.info.berth) + a.errs);
    const b = await VP('PSGT_2501W'); ok('항차 화면 PSGT 2501W — 신고가 아예 없으면 괄호 없이', /이 항차 신고가 아직 없습니다(?! ?\()/.test(b.b) && !b.errs, (b.b.match(/평택 PORT-MIS.{0,120}/) || [''])[0] + b.errs);
    const n = await VP('RZOR_R137E'); ok('항차 화면 RZOR R137E(끝난 배) — «다음 기항 신고로 바뀌었습니다», «올라오면» 이라 하지 않는다', /평택 PORT-MIS가 다음 기항 신고로 바뀌었습니다 \(12-23 18:00 ~ 12-24 02:00\)/.test(n.b) && !/신고가 아직 없습니다|올라오면 저절로/.test(n.b) && !n.errs, (n.b.match(/평택 PORT-MIS.{0,160}/) || [''])[0] + n.errs);
    const c = await VP('YKTD_2619E'); ok('항차 화면 YKTD 2619E — 이번 신고 카드 12/24 16:00 · 선석 저장(7번)', /⚓ PORT-MIS/.test(c.b) && /12\/24 16:00/.test(c.b) && c.info.berth === '동부두 7번선석', JSON.stringify(c.info.berth) + (c.b.match(/⚓ PORT-MIS.{0,120}/) || [''])[0]);
    //  같은 배가 다른 항만 신고로 잡힐 때 평택 신고를 다시 찾는 자리 — 그 자리도 지난 기항 평택 신고를 쓰지 않는다.
    const pm2 = { V7A5451: { ...PM.V7A5451, port: '부산' }, OLDP: { ...PM.V7A5451, callsign: 'V7A5451', eta: '2026-12-10 07:00', etd: '2026-12-10 17:00', berth: '동부두 13번선석' } };
    const d = await VP('NSDC_2612N', pm2); ok('항차 화면 — 평택 신고 다시 찾기도 지난 기항은 안 쓴다(타항 안내로)', /평택 PORT-MIS 등록 없음/.test(d.b) && !/12\/10|13번/.test(d.b), (d.b.match(/⚓ PORT-MIS.{0,200}/) || [d.b.slice(0, 200)])[0]);
  }

  console.log('■ ⑨ 정적 — 되돌아가는 길 없음 · 손으로 신고를 고르는 자리 없음');
  {
    const c = src('src/portMisCore.js');
    ok('portMisCore 에 «통과한 것이 없으면 지난 것이라도» 가 없다', !/fresh\.length \? fresh : arr/.test(c));
    ok('portMisCore 가 terminalStatus 를 판정에 쓰지 않는다', !/\.terminalStatus/.test(c));
    const vp = src('src/pages/VoyagePage.jsx'), i = vp.indexOf('const pyeongtaekEntry');
    ok('항차 화면의 평택 신고 다시 찾기도 portMisFitOf 로 거른다', i > 0 && /portMisFitOf\(p, /.test(vp.slice(i, i + 700)));
  }
  {
    //  선석을 보이거나 말하는 자리가 판정을 거치는가 — 새 자리가 생기면 여기서 걸린다(인쇄물 셋과 부두만 고르는 자리는 뺀다)
    const OK = { 'src/home/useHome.js': 1, 'src/chiefAnswers.js': 1, 'src/nlSearch.js': 1, 'src/termBoard.js': 1, 'src/pages/VoyagePage.jsx': 1, 'src/voyage/useVoyage.js': 1, 'src/portMisCore.js': 1, 'src/portMisMatch.js': 1 }, OUT = { 'src/tallyReport.js': 1, 'src/workingReport.js': 1, 'src/components/PrintHubModal.jsx': 1 };
    const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(d + '/' + e.name) : /\.jsx?$/.test(e.name) ? [d + '/' + e.name] : []));
    const left = []; for (const f of walk('src')) { if (OK[f] || OUT[f]) continue; src(f).split('\n').forEach((ln, i) => { const code = ln.replace(/\/\/.*$/, ''); if (/\b(?:info|inf|i|_info)\)?\??\.berth\b/.test(code) && !/getPierFromBerth|voyagePierOf|normPier|shownInfo|infoOf|동부두\|PCTC|piers = \[/.test(code)) left.push(`${f}:${i + 1} ${code.trim().slice(0, 90)}`); }); }
    ok('소스 — 판정을 안 거치고 선석(info.berth)을 읽는 자리가 남아 있지 않다', !left.length, left.join(' ▏'));
    ok('미르의 개요·도선·모델 자료가 모두 _shownInfo/_shownVoy 를 거친다', !/answerShipOverview\((?!_shownVoy)/.test(src('src/mir.js')) && !/return generatePilotAnswer\((?!_shownInfo)/.test(src('src/mir.js')));
    { const all = walk('src').filter((f) => /portMisData/.test(src(f))), badDef = all.filter((f) => /portMisData\s*=\s*\{\s*\}/.test(src(f))), lp = src('src/pages/LoginPage.jsx'), i0 = lp.indexOf('const board = React.useMemo'), dep = (lp.slice(i0).match(/\n  \}, \[([^\]]*)\]\)/) || [])[1];
      ok('신고 자료 인자의 기본값이 고정 빈 값(NO_PORTMIS) 한 벌이다(«= {}» 는 그릴 때마다 새 값) · 로그인 현황판은 신고 자료에 다시 돌지 않는다 · App 은 상태 값을 넘긴다', !badDef.length && all.length > 5 && dep === 'voyages' && /const \[portMisData, setPortMisData\] = useState\(\{\}\);/.test(src('src/App.jsx')) && !/portMisData=\{(?!portMisData\})/.test(src('src/App.jsx')), badDef.join() + ' ' + dep); }
    ok('미르를 부르는 화면 넷이 lookPortMis 를 싣는다', ['src/components/SearchPanel.jsx', 'src/pages/GlobalSearchPage.jsx', 'src/components/MirFab.jsx', 'src/pages/VoyagePage.jsx'].every((f) => (src(f).match(/matchPortMis,(?! lookPortMis)/g) || []).length === 0));
    //  콘앱 본선 현황 표 — 실제 함수를 떼어 돌린다(신고를 받는 동안 비움 → 받은 뒤 판정 → 못 받으면 적힌 그대로)
    const cone = src('public/cone.html'), a = cone.indexOf('const _ctPm = {'), z = cone.indexOf('function ctTermBoardHtml(){', a);
    const mk = (fetcher) => new Function('CT', 'TW', 'fbFetch', 'ctRender', 'twDraw', 'console', cone.slice(a, z) + '\nreturn ctTbShown;')({ tb: { ...clone(FX.live.TMPZ_2044E), qcWork: { QC101: {} } } }, { on: false }, fetcher, () => {}, () => {}, { warn() {} });
    let hits = 0; const f1 = mk(async () => { hits += 1; return { ok: true, json: async () => clone(PM) }; }), f2 = mk(async () => ({ ok: false, status: 401 })), f3 = mk(async () => ({ ok: true, json: async () => ({ BOPY4: { ...PM.BOPY4, berth: '동부두 13번선석' } }) }));
    const w0 = f1(M).berth; f2(M); f3(M); await sleep(30); f1(M);
    ok('콘앱 본선 현황 표 — 받는 동안 비움 · 지난 선석이면 비움 · 못 받거나 다른 선석이면 적힌 그대로 · 한 번만 받는다', a > 0 && w0 === '' && f1(M).berth === '' && f2(M).berth === '동부두 15번선석' && f3(M).berth === '동부두 15번선석' && hits === 1, `${w0} ${f1(M).berth} ${f2(M).berth} ${f3(M).berth} ${hits}`);
    ok('콘앱 번들 입구가 shownInfoLite 를 내보낸다', /export \{ shownInfoLite \} from '\.\/portMisCore\.js'/.test(src('src/mirCore.entry.js')) && /termBoardHtml\(ctTbShown\(M\), /.test(cone));
  }
  Date.now = realNow;
  console.log(`\n${bad ? '✘' : '✔'} 5.69 PORT-MIS 신고 판정 연막검사 — ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✘ 5.69 연막검사가 죽었다 —', e && e.stack || e); process.exit(1); });
