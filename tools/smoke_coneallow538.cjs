// 5.38 연막검사 — 콘앱 허가 기기. ① 순수 함수(coneAllow.js) ② cone.html 문지기를 jsdom 에서 경우마다 돌린다(가짜 fetch·저장소) ③ QR 주소 ↔ 관리앱 주소 해석이 같은 기기를 가리킨다 ④ 연결 구조
//   실행 — node tools/smoke_coneallow538.cjs <repoRoot>. 실패하면 빌드를 세운다
const path = require('path');
const fs = require('fs');
const root = path.resolve(process.argv[2] || process.cwd());
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const noCmt = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');
let n = 0, bad = 0;
const ok = (c, m) => { n++; console.log((c ? '  PASS ' : '  FAIL ') + m); if (!c) bad++; };

const esb = require(path.join(root, 'node_modules/esbuild'));
const out = esb.buildSync({ entryPoints: [path.join(root, 'src/coneAllow.js')], bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'error' });
const mod = { exports: {} }; new Function('module', 'exports', 'require', out.outputFiles[0].text)(mod, mod.exports, require);
const A = mod.exports;

console.log('[1] 순수 함수');
ok(A.isConeDevId('tt98jeqb7ued') && !A.isConeDevId('abc') && !A.isConeDevId('TT98JEQB7UED') && !A.isConeDevId('tt98-jeqb'), '기기 꼴 — 소문자·숫자 8~24자만');
ok(A.normConeDevInput(' TT98 jeqb-7UED ') === 'tt98jeqb7ued', '손으로 친 번호 정리(띄움·하이픈·대문자)');
ok(A.fmtConeDev('tt98jeqb7ued') === 'tt98 jeqb 7ued', '네 글자씩 띄움');
ok(A.coneDevFromHash('#/owner/cone/tt98jeqb7ued') === 'tt98jeqb7ued' && A.coneDevFromHash('#/owner') === '' && A.coneDevFromHash('#/owner/cone/x!') === '' && A.coneDevFromHash('#/owner/cone/%E0%A4') === '', '주소에서 기기 꺼내기 — 꼴이 아니면 빈 값');
const rows = [
  { t: 'cone', d: 'aaaaaaaa11', day: '261201' }, { t: 'cone', d: 'aaaaaaaa11', day: '261202' }, { t: 'cone', d: 'aaaaaaaa11', day: '261202' },
  { t: 'cone', d: 'bbbbbbbb22', day: '261203' },
  { t: 'cone', d: 'cccccccc33', day: '261130' }, { t: 'cone', d: 'cccccccc33', day: '261201' }, { t: 'cone', d: 'cccccccc33', day: '261202' },
  { t: 'cone', d: 'oooooooo99', day: '261204' }, { t: 'skip', d: 'oooooooo99', n: '김성일' },
  { t: 'coneVoy', d: 'dddddddd44', day: '261204', k: 'X_1' },
];
const R = A.coneAllowRows({ aaaaaaaa11: { at: 5, how: 'seed' }, zzzzzzzz00: { at: 9, how: 'qr' }, broken: 'x' }, rows, 10);
ok(R.allowed.map((o) => o.dev).join() === 'aaaaaaaa11,zzzzzzzz00' && R.allowed[0].days === 2 && R.allowed[0].last === '261202' && R.allowed[1].days === 0, `허가 목록 — 쓴 날 많은 순 · 같은 날 두 줄은 하루 · 모양 깨진 칸은 뺌 — ${JSON.stringify(R.allowed)}`);
ok(R.waiting.map((o) => o.dev).join() === 'bbbbbbbb22,cccccccc33', `허가 없이 연 기기 — 최근 순 · 소유자 기기·coneVoy 줄은 뺌 — ${JSON.stringify(R.waiting)}`);
ok(A.coneAllowRows(null, null).allowed.length === 0 && A.coneAllowRows({}, rows, 1).waiting.length === 1, '빈 값·대수 제한');

console.log('[2] cone.html 문지기 — jsdom');
const { JSDOM } = require(path.join(root, 'node_modules/jsdom'));
const cone = rd('public/cone.html');
const gm = cone.match(/<script>\n\/\/ ── ★ ConeOne 3\.07[\s\S]*?<\/script>/);
ok(!!gm, '문지기 스크립트가 cone.html 에 있다');
const gate = gm ? gm[0].replace(/^<script>/, '').replace(/<\/script>$/, '') : '';
ok(cone.indexOf(gm ? gm[0] : '@@') < cone.indexOf('// ============ 콘 계산 엔진'), '문지기가 본체 스크립트보다 먼저 돈다');
const qrLib = rd('public/cone-qr.js');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function run({ skip = false, cache = false, resp, dev = 'tt98jeqb7ued' }) {
  const dom = new JSDOM('<!doctype html><html><head></head><body><div id="app">본체</div></body></html>', { url: 'https://greenmarine26.github.io/greenmarinetally/cone.html?x=1#y', runScripts: 'outside-only' });
  const w = dom.window;
  if (dev) w.localStorage.setItem('tallyAccessDev', dev);
  if (skip) w.localStorage.setItem('tallyAccessSkip', '1');
  if (cache) w.localStorage.setItem('coneAllowOk', dev);
  const calls = [];
  //  5.56(ConeOne 3.11) — 문지기가 출입증(db-pass.js) 답을 먼저 기다린다. 여기서는 창구 «모름»을 바로 주어 종전 판정(자기 칸 읽기)을 그대로 잰다 — 창구 답이 이기는 경우는 smoke_dbpass556 이 잰다.
  w.DbPass = { start: () => Promise.resolve({ state: 'error' }), recheck: () => Promise.resolve({ state: 'error' }), uid: () => '' };
  w.fetch = (u) => { calls.push(String(u)); if (resp === 'throw') return Promise.reject(new Error('Failed to fetch')); if (resp === 500) return Promise.resolve({ ok: false, status: 500 }); return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(resp) }); };
  const warns = []; w.console.warn = (...a) => warns.push(a.join(' '));
  w.eval(qrLib);
  w.eval(gate);
  await wait(30);
  const box = w.document.getElementById('coneGate');
  return { w, calls, warns, box, state: w.__coneGate && w.__coneGate.state, text: box ? box.textContent : '', cacheNow: w.localStorage.getItem('coneAllowOk') };
}
(async () => {
  let r = await run({ skip: true, resp: null });
  ok(r.state === 'owner' && r.calls.length === 0 && !r.box, '소유자·클로드 기기 — 묻지 않고 연다');
  r = await run({ resp: null });
  ok(r.state === 'blocked' && r.box && r.box.getAttribute('data-gate') === 'blocked', '허가 칸 없음 — 막힌 화면');
  ok(/콘앱 이용 안내/.test(r.text) && /양해를 부탁드립니다/.test(r.text) && /죄송합니다/.test(r.text) && !/불필요/.test(r.text), '정중한 안내 문구(«불필요» 같은 말 없음)');
  ok(/tt98 jeqb 7ued/.test(r.text), '기기 번호를 네 글자씩 보인다');
  ok(r.calls[0] && /\/cone_allow\/tt98jeqb7ued\.json\?_ck=\d+$/.test(r.calls[0]), `자기 칸 하나만 GET — ${r.calls[0]}`);
  const svg = r.w.document.querySelector('#coneGateQr svg');
  ok(!!svg, 'QR 그림(svg)이 그려진다');
  const q = r.w.qrcode(0, 'M');
  const expect = 'https://greenmarine26.github.io/greenmarinetally/#/owner/cone/tt98jeqb7ued';
  ok(r.w.__coneGate.qrUrl() === expect && A.coneDevFromHash(new URL(r.w.__coneGate.qrUrl()).hash) === 'tt98jeqb7ued', `QR 주소 = 검수앱 관리앱 주소 · 관리앱이 같은 기기로 읽는다 — ${r.w.__coneGate.qrUrl()}`);
  ok(gate.includes("'#/owner/cone/'") && A.CONE_ALLOW_ROUTE === '#/owner/cone/', '콘앱 QR 주소 꼴 = 관리앱 해석 꼴');
  void q;
  ok(r.cacheNow === null, '막히면 저장된 허가를 지운다');
  r = await run({ resp: { at: 1, by: '김성일', how: 'seed' } });
  ok(r.state === 'ok' && !r.box && r.cacheNow === 'tt98jeqb7ued', '허가 칸 있음 — 열고 저장해 둔다');
  r = await run({ cache: true, resp: 'throw' });
  ok(r.state === 'ok' && !r.box && r.warns.some((x) => /확인 실패/.test(x)), '저장된 허가 + 신호 없음 — 그대로 연다(경고 한 줄)');
  r = await run({ resp: 'throw' });
  ok(r.state === 'neterr' && /확인하지 못했습니다/.test(r.text), '저장된 허가 없음 + 신호 없음 — 연결 안내');
  r = await run({ resp: 500 });
  ok(r.state === 'neterr', '서버 오류 — 막힘으로 단정하지 않고 연결 안내');
  r = await run({ cache: true, resp: null });
  ok(r.state === 'blocked' && r.cacheNow === null, '저장된 허가가 있어도 서버에서 지워졌으면 막는다([막기] 반영)');
  r = await run({ dev: '', resp: null });
  ok(/^[a-z0-9]{8,24}$/.test(r.w.localStorage.getItem('tallyAccessDev') || ''), '기기 값이 없으면 접속 기록과 같은 꼴로 만든다');
  //  3.14: 요청서를 쓰는 화면에는 [다시 확인]이 없다(G23) — 폰을 다시 켜면 바로 한 번 묻고(G15), [다시 확인]은 끊김 화면에 있다
  const r2 = await run({ resp: 'throw' });
  r2.w.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ at: 2 }) });
  r2.w.document.getElementById('coneGateRetry').click();
  await wait(30);
  ok(!r2.w.document.getElementById('coneGate') && r2.w.__coneGate.state === 'ok', '[다시 확인] — 허용된 뒤 누르면 바로 열린다');
  const r3 = await run({ resp: null });
  ok(!r3.w.document.getElementById('coneGateRetry'), '요청서 화면에는 [다시 확인]이 없다');
  r3.w.eval(rd('public/cone-usereq.js'));
  const sc = [...r3.w.document.querySelectorAll('script')].find((x) => /cone-usereq\.js/.test(x.src));
  sc.onload(); await wait(30);
  r3.w.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ at: 3 }) });
  Object.defineProperty(r3.w.document, 'hidden', { configurable: true, get: () => false });
  r3.w.document.dispatchEvent(new r3.w.Event('visibilitychange'));
  await wait(30);
  ok(!r3.w.document.getElementById('coneGate') && r3.w.__coneGate.state === 'ok', '허용된 뒤 폰을 다시 켜면 바로 열린다');

  console.log('[3] 연결 구조');
  const fb = noCmt(rd('src/firebase.js'));
  ok(/export async function fbGetConeAllow\(by\)\s*\{\s*assertOwner\(/.test(fb) && /export async function fbSetConeAllow\([^)]*\)\s*\{\s*assertOwner\(/.test(fb), '허가 읽기·쓰기 — 소유자만');
  ok(/fbSetConeAllow[\s\S]{0,900}get\(r\)/.test(fb), '쓰고 되읽는다');
  const own = rd('src/pages/OwnerPage.jsx');
  ok(/<ConeAllowAsk by=\{inspector\} \/>/.test(own) && own.indexOf('<ConeAllowAsk') > own.indexOf('if (!owner)'), '허용 카드는 소유자 문지기 뒤에 그린다');
  const ask = noCmt(rd('src/components/ConeAllowAsk.jsx'));
  ok(/fbSetConeAllow\(by, dev, true, 'qr'\)/.test(ask) && /coneDevFromHash/.test(ask) && />\s*\{busy \? '저장 중…' : '열기'\}/.test(ask) && /이 폰을 열까요\?/.test(ask) && !/허용/.test(ask), 'QR 로 연 주소 → «이 폰을 열까요?» [열기](5.43 — «허용» 낱말 없음)');
  const pan = noCmt(rd('src/components/ConeDevList.jsx'));   // 5.42: 허가 기기 목록은 접속 기록 패널에서 «출입»의 [목록](ConeDevList)으로 옮겼다
  //  5.43: [목록] 화면 → 사용 기기 칩(판에서 [막기]) · «급할 때» 막힌 기기 목록(기기 번호로 [열기]) — 저장은 useConeDevSave 한 곳
  ok(/fbGetConeAllow\(by\)/.test(pan) && /fbSetConeAllow\(by, dev, on, how\)/.test(pan) && (pan.match(/fbSetConeAllow\(/g) || []).length === 1 && /data-coneallow-add/.test(pan) && /save\(devInNorm, true, 'code'\)/.test(pan) && /cone\.save\((dev|id), false\)/.test(own) && /<ConeDevList board=\{board\}/.test(own), '콘앱 기기 — 칩 판 [막기] · 급할 때 기기 번호로 [열기](저장 한 곳)');   // 5.44: 판 [막기]는 askBlock(승인받았던 기기면 그때의 요청서 판 먼저)을 거쳐 cone.save(id, false) — 저장 한 곳은 그대로
  ok(/콘앱 허가/.test(rd('src/data/featureIndex.js')), '기능 찾기 낱말');
  ok(/'cone_allow'/.test(rd('src/sandbox/memfb.js')), '연습장 빈 노드에 cone_allow');
  ok(/window\.__CONEV='ConeOne (?:3\.(?:0[7-9]|[1-9]\d)|[4-9]\.\d\d)(?:-\d\d)?'/.test(cone), '콘앱 판 3.07 이후');   // 5.42: 뒤 판(3.08~)도 통과

  console.log(`\n${bad ? '⛔' : '✅'} 콘앱 허가 기기 연막검사 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('⛔ 연막검사 실행 실패', e); process.exit(1); });
