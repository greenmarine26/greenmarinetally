// «끝난 배» 새 화면 연막검사 — ① 옮긴 처리기의 줄이 앞 판과 같다 ② 표 만들기·마감 줄 셈 ③ firebase 새 인자 ④ 화면(smoke_done2ui.cjs).
//   실행 — node tools/smoke_done2.cjs [repoRoot]. DONE2_VOY=<보관 항차 json 폴더> 를 주면 실제 보관본 셈도 견준다. 실 DB 로 나가는 읽기·쓰기는 없다(fetch 를 막는다).
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.cwd());
const esbuild = require(path.join(ROOT, 'node_modules', 'esbuild'));
const BASE = '3e4d1ed0';   // 견줄 앞 판 — 라이브 5.77 커밋
const VOY = process.env.DONE2_VOY || '';
process.env.TZ = 'Asia/Seoul';
global.fetch = () => Promise.reject(new Error('연막검사 — 실 요청 금지'));

let n = 0, bad = 0;
const ok = (c, m, extra) => { n++; if (c) console.log('  ✓ ' + m); else { bad++; console.log('  ✗ ' + m + (extra === undefined ? '' : ' → ' + String(extra).slice(0, 500))); } };
const git = (f) => cp.execFileSync('git', ['show', `${BASE}:${f}`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8 });
const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const load = async (contents, plugins = []) => {
  const out = (await esbuild.build({ stdin: { contents, resolveDir: ROOT, loader: 'js' }, bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', loader: { '.js': 'jsx', '.json': 'json', '.png': 'dataurl' }, external: ['fs', 'path', 'url', 'pdfjs-dist', 'pdfjs-dist/*'], plugins, logLevel: 'error', absWorkingDir: ROOT, define: { 'import.meta.url': '"file:///x"' } })).outputFiles[0].text;
  const m = { exports: {} }; new Function('module', 'exports', 'require', out)(m, m.exports, require); return m.exports;
};
const memAlias = { name: 'memfb', setup(b) { b.onResolve({ filter: /^firebase\// }, () => ({ path: path.join(ROOT, 'src/sandbox/memfb.js') })); } };
const T = (s) => Date.parse(s + '+09:00');

async function moved() {
  console.log('■ 옮긴 처리기 — 앞 판의 줄이 그대로 있다');
  const base = git('src/pages/ChiefDashboard.jsx').split('\n'), now = rd('src/doneCore.js').split('\n').map((x) => x.trim()), cd = rd('src/pages/ChiefDashboard.jsx');
  const block = (from, to) => { const a = base.findIndex((x) => x.includes(from)); const b = base.findIndex((x, i) => i > a && x.includes(to)); return base.slice(a + 1, b); };
  //  바뀔 수 있는 줄 — 항차를 읽는 자리(voyageOf)·가져오기 경로·화면의 물음(부르는 쪽에 남음).
  const allow = [/voyages\[(row\.)?key\]/, /import\('\.\./, /\}\s*=\s*await import/, /window\.confirm\(`"\$\{key\}"/, /window\.confirm\('1년/, /복원은 수석검수사만/, /정리는 수석검수사만/];
  for (const [name, from, to] of [['완료 저장', 'const doComplete = async', '── V8.93'], ['서류', 'const _ediMeta = ', 'const startExcelToEdi'], ['마감텔리', 'const gen = async (row)', '<section className="bg-ink-900 border border-emerald-800/60'], ['엑셀 읽기', 'const onExcelpicked', '4.24: «자료 대기»']]) {
    let i = 0; const miss = [];
    let src = block(from, to).map((x) => x.trim()).filter((x) => x && !allow.some((r) => r.test(x)));
    if (name === '마감텔리') src = src.slice(0, src.lastIndexOf('return ('));
    if (src[src.length - 1] === '};') src = src.slice(0, -1);   // 닫는 줄은 함수 모양이 달라진다
    if (name === '엑셀 읽기') src = src.slice(src.findIndex((x) => x.startsWith('try {')));
    for (const line of src) { const j = now.indexOf(line, i); if (j < 0) miss.push(line); else i = j + 1; }
    ok(src.length > 5 && !miss.length, `${name} ${src.length}줄이 차례대로 있다`, miss.slice(0, 3).join(' ‖ '));
  }
  ok(!/const doComplete = async|const _ediMeta|const _saveOrDownload|const gen = async|buildActualBaplie\(|fbArchiveVoyageBeforeDelete|fbCleanupArchive\(/.test(cd), 'CD 에는 옮긴 처리기의 본문이 남아 있지 않다(한 벌)');
}

async function calc() {
  const M = await load(`export * from './src/done2/doneRows.js'; export * from './src/done2/closeRows.js'; export { countPtkSection } from './src/pages/ChiefDashboard.jsx'; export { computeStats } from './src/boardCore.js'; export { shiftSplitOf } from './src/utils.js';`, [memAlias]);
  console.log('■ 표 만들기');
  const meta = (d, l, at, more = {}) => ({ discharge_ptk: d, loading_ptk: l, completed_at: at, ...more });
  const ships = {
    A: { voyages: { HAYN_9001E: meta(10, 5, T('2026-09-01T10:00:00')) } }, B: { voyages: { HAYN_9001E: meta(0, 0, T('2026-09-03T10:00:00')), TMPZ_2035E: meta(7, 0, T('2026-09-02T10:00:00')) } },
    C: { voyages: { TMPZ_2035E: meta(8, 0, T('2026-09-04T10:00:00')), XTPG_536E: meta(3, 3, T('2026-09-05T10:00:00')), ATRP_1E: meta(1, 0, 1), ATPR_2E: meta(1, 0, 2), DONGJINCONTINENTAL_1E: meta(1, 0, 3), DJCT_2E: meta(1, 0, 4), SWBT_1N: meta(1, 0, 5), SWAT_1N: meta(1, 0, 6), OPEN_1E: { discharge_ptk: 9, analyzed_at: 10 } } },
    D: { voyages: { XTPG_536E: meta(9, 9, T('2026-09-05T09:00:00')) } },
  };
  const now = T('2026-12-26T12:00:00');
  const R = M.buildDoneRows({ ships, pending: [], live: { OPEN_1E: { info: {} } }, now });
  const by = (k) => R.rows.filter((r) => r.key === k);
  ok(by('HAYN_9001E').length === 1 && by('HAYN_9001E')[0].dis === 10 && by('TMPZ_2035E').length === 1 && by('TMPZ_2035E')[0].dis === 8 && by('XTPG_536E').length === 1 && by('XTPG_536E')[0].dis === 3, '겹친 세 항차가 한 줄씩 · 대수 0 인 늦은 줄에 지지 않고 늦게 보관한 줄', JSON.stringify(R.rows.filter((r) => /HAYN|TMPZ|XTPG/.test(r.key)).map((r) => [r.key, r.dis])));
  ok(M.shipAbbrOf('ATRP_1E') === 'ATPR' && M.shipAbbrOf('DONGJINCONTINENTAL_1E') === 'DJCT' && M.shipAbbrOf('SWBT_1N') !== M.shipAbbrOf('SWAT_1N'), '약자 둘만 합친다(SWBT·SWAT 는 안 합친다)');
  ok(by('OPEN_1E').length === 0, 'EDI 만 올린 열린 배는 줄에 없다');
  const st = (pending, key, extra = {}, live = {}) => M.buildDoneRows({ ships: { X: { voyages: { [key]: meta(1, 1, extra.at || T('2026-12-20T10:00:00')) } } }, pending, live, now }).rows[0];
  ok(st([], 'A_1E', { at: T('2026-07-01T10:00:00') }).state === 'before' && st([], 'A_1E').state === 'noindex' && st(null, 'A_1E', { at: T('2026-07-01T10:00:00') }).state === 'before' && st(null, 'A_1E').state === 'todo' && !st(null, 'A_1E').fresh, '만들기 전(색인을 못 읽어도) · 색인에 없음 · 색인 뒤 줄은 못 읽으면 단정하지 않고 초록도 끈다');
  ok(st([{ voyageKey: 'A_1E', tallyMadeAt: 5 }], 'A_1E').state === 'made' && st([{ voyageKey: 'A_1E', tallyMadeAt: 0 }], 'A_1E').fresh === true, '만듦 · 7일 안에 안 만든 줄은 초록');
  ok(st([], 'A_1E', {}, { A_1E: { info: {} } }).state === 'open' && /작업 중으로 돌림/.test(st([], 'A_1E', {}, { A_1E: { info: { restoredAt: 1 } } }).stateText), '열린 항차는 open · 되살린 것은 «작업 중으로 돌림»');
  const cache = new Map(); const a1 = M.buildDoneRows({ ships, pending: [], live: {}, now, cache }).rows; const s2 = JSON.parse(JSON.stringify(ships)); s2.C.voyages.ATPR_2E.inspectors = { 가: { count: 3 } };
  const a2 = M.buildDoneRows({ ships: s2, pending: [], live: {}, now, cache }).rows;
  ok(a1.length === a2.length && a1.every((r, i) => r === a2[i]), '검수원 수만 바뀌면 줄 객체가 그대로다');
  const many = M.buildDoneRows({ ships: { X: { voyages: { ATPR_2657E: meta(1, 2, now, { voy_d: '2657E', voy_l: '2657W', imo: '9999999', vslFull: 'ATLANTIC PIONEER' }) } } }, pending: [], live: {}, now }).rows;
  ok(['atpr', '2657W', 'ATPR 2657', '9999999', 'atlanticpio', '2657E/2657W'].every((q) => M.findRows(many, q).length === 1) && M.findRows(many, 'ATPR 1111').length === 0 && many[0].voy === '2657E/2657W', '찾기 — 약자·항차 둘·IMO·이름');
  ok(M.periodsOf([6, 7, 8, 9, 10, 11, 12].map((m) => ({ at: T(`2026-${String(m).padStart(2, '0')}-02T10:00:00`) })), now).map((p) => p.label).join() === '지난 7일,12월,11월,10월,9월,8월,7월,6월', '달이 일곱이면 마지막 하나는 그 달 이름');
  console.log('■ 못 읽음과 없음의 글');
  const texts = [['loading'], ['slow'], ['fail'], ['empty']].map(([s]) => M.loadText(s));
  ok(new Set(texts).size === 4 && /읽지 못했습니다/.test(texts[2]) && /없습니다/.test(texts[3]), '받는 중·늦음·못 읽음·빔이 서로 다르다', texts.join(' / '));
  console.log('■ 지금 마감할 배');
  const close = (voyages, at, chiefs = [], boardKeys = []) => M.closeRowsOf({ voyages, stats: Object.entries(voyages).map(([k, v]) => { const sp = M.shiftSplitOf(k, v).set; return { key: k, info: v.info, dis: M.computeStats(v.discharge, 'discharge', sp, v.keepOnboard), loa: M.computeStats(v.loading, 'loading', sp) }; }), boardKeys, chiefs, now: at, schedOf: () => ({}) });
  const cn = (at) => ({ ediContainers: { AAAU1111111: { cn: 'AAAU1111111', pod: 'KRPTK' }, AAAU2222222: { cn: 'AAAU2222222', pod: 'KRPTK' } }, completed: { AAAU1111111: { at } } });
  const open = (info) => ({ X_1E: { info: { vsl: 'X', ...info }, discharge: cn(T('2026-12-23T11:00:00')) } });
  ok(close(open({}), T('2026-12-23T12:40:00')).length === 0, '밥 시간 100분은 안 뜬다');
  const gone = close(open({ terminalStatus: 'departed' }), T('2026-12-23T11:10:00'));
  ok(gone.length === 1 && gone[0].kind === 'left' && /양하 1대 남음 · 마지막 확인 11:00/.test(gone[0].text), '출항 표식이면 바로', JSON.stringify(gone));
  ok(close(open({}), T('2026-12-23T13:00:00')).length === 1 && close(open({}), T('2026-12-23T13:00:00'), [], ['X_1E']).length === 0, '두 시간 뒤에는 뜨고, 상황판에 있으면 안 뜬다');
  ok(close({ X_1E: { info: { vsl: 'X', terminalStatus: 'done' } } }, now)[0]?.text === '받은 자료 없음', '자료 없이 나간 배 — «받은 자료 없음»');
  const done = { X_1E: { info: { vsl: 'X', dischargeDone: true, dischargeDoneAuto: true, dischargeDoneAt: T('2026-12-23T21:59:00') }, discharge: cn(T('2026-12-23T21:59:00')) } };
  const d1 = close(done, T('2026-12-23T22:05:00'), [{ name: '수', lastInputAt: T('2026-12-23T21:00:00') }], ['X_1E']);
  ok(d1.length === 1 && d1[0].kind === 'done' && d1[0].text === '앱이 21:59 끝냄 · 이대로 두면 22:29 저절로 보관', '다 끝난 배는 상황판에 있어도 · 22:29', JSON.stringify(d1));
  done.X_1E.info.restoredAt = T('2026-12-23T22:00:00');
  ok(close(done, T('2026-12-23T22:05:00'))[0].text === '되살린 배 · 저절로 보관되지 않습니다', '되살린 배');

  if (VOY) {
    console.log('■ 실제 보관본');
    const J = (f) => JSON.parse(fs.readFileSync(path.join(VOY, f), 'utf8'));
    const mc = J('MCAP_649N.json');
    ok(M.countPtkSection(mc.discharge, 'discharge', { ...mc, key: 'MCAP_649N' }) === 304 && mc._discharge_ptk === 303, 'MCAP 649N 다시 세면 304(보관본에 적힌 303)');
    const keys = Object.keys(J('_info.json'));
    const all = M.buildDoneRows({ ships: { X: { voyages: Object.fromEntries(keys.map((k) => [k, meta(1, 0, 1)])) } }, pending: [], live: {}, now });
    ok(keys.length === 215 && all.counts.ships === 40, `사본 ${keys.length}항차 → ${all.counts.ships}척`);
    const ob = J('OBWH_2825E.json'); const vo = { OBWH_2825E: Object.fromEntries(Object.entries(ob).filter(([k]) => !k.startsWith('_'))) };
    delete vo.OBWH_2825E.info.restoredAt;
    const c = close(vo, T('2026-12-23T22:05:00'), [{ name: '수', lastInputAt: T('2026-12-23T21:00:00') }]);
    ok(c.length === 1 && c[0].sides.map((x) => x.n).join() === '250,247' && /22:29 저절로 보관/.test(c[0].text), 'OBWH 2825E — 양하 250 · 선적 247 · 22:29', JSON.stringify(c));
  } else console.log('  (DONE2_VOY 없음 — 실제 보관본 셈은 건너뜀)');
}

async function fb() {
  console.log('■ firebase 새 인자');
  const src = rd('src/firebase.js');
  const F = await load(`export * from './src/firebase.js'; export { sbx } from './src/sandbox/memfb.js';`, [memAlias]);
  const S = F.sbx.state;
  S.db.archive = { K_1: { info: { vsl: 'K' }, photos: { 1: { data: 'x' } }, _archivedAt: 5 } };
  const whole = await F.fbGetArchiveVoyage('K_1');
  const realFetch = global.fetch;
  global.fetch = async () => ({ ok: true, json: async () => ({ info: true, photos: true, _archivedAt: true }) });
  const part = await F.fbGetArchiveVoyage('K_1', { skip: ['photos'] });
  global.fetch = realFetch;
  const fail = await F.fbGetArchiveVoyage('K_1', { skip: ['photos'] });
  ok(whole.photos && !part.photos && part.info.vsl === 'K' && fail && fail.info.vsl === 'K', 'skip — 사진을 받지 않고 · 열쇠를 못 읽으면 통째로');
  S.db.voyages = { K_1: { info: { vsl: 'K', mark: 1 } } };
  const before = JSON.stringify(S.db.voyages);
  ok((await F.fbRestoreVoyageFromArchive('K_1', { onlyIfClosed: true })) === 'open' && JSON.stringify(S.db.voyages) === before, 'onlyIfClosed — 열린 항차는 덮지 않는다');
  delete S.db.voyages.K_1; S.log.length = 0;
  ok((await F.fbRestoreVoyageFromArchive('K_1', { onlyIfClosed: true })) === true && S.db.voyages.K_1.info.restoredAt > 0, 'onlyIfClosed — 닫힌 항차는 되돌린다');
  S.log.length = 0;
  await F.fbRestoreVoyageFromArchive('K_1');
  ok(S.log.length === 1 && S.log[0].op === 'set' && S.log[0].path === 'voyages/K_1', '인자 없는 [복원]은 종전처럼 set 한 번');
  ok(/export function fbSubscribeShipLibrary\(callback, onErr\)/.test(src), 'ships 구독에 실패를 알리는 길');
}

(async () => {
  await moved(); await calc(); await fb();
  if (process.env.DONE2_ONLY !== 'ui') await require('./smoke_done2s4.cjs')({ ROOT, BASE, ok });
  if (process.env.DONE2_ONLY !== 'calc' && process.env.DONE2_ONLY !== 's4') await require('./smoke_done2ui.cjs')({ ROOT, BASE, ok });
  console.log(`\n${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log(e.stack || e); process.exit(1); });
