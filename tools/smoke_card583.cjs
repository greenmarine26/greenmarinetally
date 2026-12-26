// 5.84 인사 카드 연막 — 기간 경계·시각대·확인 표시(이름·공용 PC·콘앱 같은 저장소)·서버 실패 갈래(저장 실패·시간 초과·동시 실행·되읽기 불일치)·화면·콘앱 문지기·sw 제외·진짜 App 로그인.
//   실행 — node tools/smoke_card583.cjs [repoRoot]. src 실소스를 esbuild 로 묶고 Firebase 만 메모리 스텁. 바깥 요청은 막는다(실 쓰기 없음).
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || path.resolve(__dirname, '..'));
const esbuild = require(path.join(ROOT, 'node_modules/esbuild'));
let pw; try { pw = require(path.join(ROOT, 'node_modules/playwright')); } catch (e) { pw = require('playwright'); }
const CHROME = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find((p) => fs.existsSync(p));
const TMP = fs.mkdtempSync(path.join(fs.existsSync('/dev/shm/hometmp') ? '/dev/shm/hometmp' : os.tmpdir(), 'card583-'));
const STUB = path.join(ROOT, 'tools/stub_fbdb_mem.js');
const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let n = 0, bad = 0;
const ok = (c, m, extra) => { n++; if (c) console.log('  ✔ ' + m); else { bad++; console.log('  ✘ ' + m + (extra === undefined ? '' : ' → ' + String(extra).slice(0, 500))); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const kst = (s) => Date.parse(s + '+09:00');
const mem = () => { const m = {}; return { m, getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } }; };
//  서버 흉내 — 칸 하나씩 읽고 쓴다. 고장은 옵션으로.
const srv = (o = {}) => { const db = {}; const log = []; return { db, log,
  read: (id, key) => { log.push(['read', id, key]); if (o.readHang) return new Promise(() => {}); if (o.readFail) return Promise.reject(new Error('Client is offline')); if (o.readLate) return new Promise((r) => setTimeout(() => r(db[id + '/' + key] || o.lateValue || null), o.readLate)); return Promise.resolve(o.readNull ? null : (db[id + '/' + key] || null)); },
  write: (id, key, rec) => { log.push(['write', id, key]); if (o.writeFail) return Promise.reject(new Error('PERMISSION_DENIED 흉내')); if (o.writeHang) return new Promise(() => {}); if (!o.writeDrop) db[id + '/' + key] = rec; return Promise.resolve(); } }; };

async function core() {
  console.log('■ 판정 (src/card/cardCore.js)');
  const out = path.join(TMP, 'core.cjs');
  await esbuild.build({ entryPoints: [path.join(ROOT, 'src/card/cardCore.js')], bundle: true, platform: 'node', format: 'cjs', outfile: out, logLevel: 'error' });
  const C0 = require(out);
  //  C 는 배포값 그대로(서버 켬). 끈 때는 serverOn:false 를 주어 아래 «서버 끔» 절에서 본다.
  const C = C0;
  const off = { ...C0, decideCard: (o) => C0.decideCard({ ...o, serverOn: false }), confirmCard: (id, o) => C0.confirmCard(id, { ...o, serverOn: false }) };
  const warns = []; const w0 = console.warn; console.warn = (...a) => warns.push(a.map(String).join(' '));
  try {
    ok(C.cardIdAt(kst('2026-12-26T16:00:00')) === 'bye2026', '지금(12/26)은 송년');
    ok(C.cardIdAt(kst('2026-12-31T23:59:59')) === 'bye2026' && C.cardIdAt(kst('2026-12-31T23:59:59') + 999) === 'bye2026', '12/31 23:59:59 까지 송년');
    ok(C.cardIdAt(kst('2027-01-01T00:00:00')) === 'new2027', '1/1 00:00:00 부터 신년');
    ok(C.cardIdAt(kst('2027-01-15T23:59:59') + 999) === 'new2027' && C.cardIdAt(kst('2027-01-16T00:00:00')) === '', '1/15 23:59:59 까지 · 1/16 부터 없음');
    ok(C.cardIdAt(kst('2026-12-25T23:59:59')) === '' && C.cardIdAt(kst('2027-12-31T12:00:00')) === '', '기간 밖(앞·다음 해)은 없음');
    //  기기 시각대와 상관없이 — 시각대를 바꾼 새 프로세스에서 같은 답
    for (const tz of ['UTC', 'America/Los_Angeles', 'Pacific/Kiritimati']) {
      const got = execFileSync(process.execPath, ['-e', `const C=require(${JSON.stringify(out)});console.log([C.cardIdAt(${kst('2026-12-31T23:59:59')}),C.cardIdAt(${kst('2027-01-01T00:00:00')})].join())`], { env: { ...process.env, TZ: tz } }).toString().trim();
      ok(got === 'bye2026,new2027', `시각대 ${tz} 에서도 경계가 같다`, got);
    }
    ok(C.cardKey(' 김.성#일$[a]/b ') === '김_성_일__a__b' && C.cardKey('   ') === '' && !/[.#$[\]/\u0000-\u001f\u007f]/.test(C.cardKey('a\u0001b.c\u007f')), '서버 열쇠에 금지 글자가 없다');

    const bye = 'bye2026', now = kst('2026-12-27T09:00:00');
    let st = mem(), s = srv();
    ok(await C.decideCard({ name: '홍길동', now, storage: st, server: s }) === bye && s.log.length === 1 && s.log[0][2] === '홍길동', '처음이면 뜬다 — 그 사람 칸 하나만 읽는다');
    ok(await C.decideCard({ name: '홍길동', now: kst('2027-02-01T00:00:00'), storage: st, server: s }) === null && s.log.length === 1, '카드 때가 아니면 서버 요청 0');
    let r = await C.confirmCard(bye, { name: '홍길동', storage: st, server: s, now });
    ok(Object.keys(s.db['bye2026/홍길동']).join() === 'at', '서버 값의 칸은 때 하나뿐', JSON.stringify(s.db['bye2026/홍길동']));
    ok(r === 'sent' && s.db['bye2026/홍길동'].at === now && s.log.filter((x) => x[0] === 'write').length === 1, '확인하면 서버 새 칸에 남고 되읽는다', r);
    const reads = s.log.length;
    ok(await C.decideCard({ name: '홍길동', now, storage: st, server: s }) === null && s.log.length === reads, '이 기기에 표시가 있으면 서버를 보지 않는다');
    ok(await C.decideCard({ name: '김철수', now, storage: st, server: s }) === bye, '같은 폰이라도 다른 이름은 뜬다');
    ok(C.seenLocal(bye, { cone: true, storage: st }) === true, '검수앱에서 확인한 기기는 콘앱에서 안 뜬다');
    ok(C.seenLocal('new2027', { cone: true, storage: st }) === false && await C.decideCard({ name: '홍길동', now: kst('2027-01-02T00:00:00'), storage: st, server: srv() }) === 'new2027', '송년을 확인해도 신년은 뜬다');
    let st2 = mem(); C.markSeen(bye, { cone: true, at: now, storage: st2 });
    ok(await C.decideCard({ name: '홍길동', now, storage: st2, server: srv() }) === null, '콘앱에서 확인한 기기는 검수앱에서 안 뜬다');
    ok(await C.decideCard({ name: '홍길동', now, storage: st2, shared: true, server: srv() }) === bye, '공용 PC 는 콘앱 표시로 가리지 않는다(이름마다)');
    let st3 = mem(); C.markSeen(bye, { name: '홍길동', at: now, sent: 1, storage: st3 });
    ok(C.seenLocal(bye, { cone: true, shared: true, storage: st3 }) === false && C.seenLocal(bye, { name: '김철수', shared: true, storage: st3 }) === false && C.seenLocal(bye, { name: '홍길동', shared: true, storage: st3 }) === true, '공용 PC — 이름마다 따로');
    s = srv(); s.db['bye2026/홍길동'] = { at: 1 }; st = mem();
    ok(await C.decideCard({ name: '홍길동', now, storage: st, server: s }) === null && C.seenLocal(bye, { name: '홍길동', storage: st }), '다른 기기에서 확인한 사람 — 안 뜨고 이 기기에도 적는다');

    console.log('■ 실패 갈래');
    st = mem(); s = srv({ readFail: true });
    ok(await C.decideCard({ name: '홍길동', now, storage: st, server: s }) === bye && warns.some((x) => /읽지 못/.test(x)), '서버 읽기 실패 — 카드는 뜨고 까닭을 남긴다');
    st = mem(); s = srv({ readHang: true }); let t0 = Date.now();
    ok(await C.decideCard({ name: '홍길동', now, storage: st, server: s, timeoutMs: 60 }) === bye && Date.now() - t0 < 1500, '서버 읽기 시간 초과 — 정한 시간 안에 띄운다');
    st = mem(); s = srv({ readLate: 120, lateValue: { at: 5 } });
    ok(await C.decideCard({ name: '홍길동', now, storage: st, server: s, timeoutMs: 30 }) === bye, '늦게 오는 답 — 일단 띄운다');
    await sleep(200);
    ok(C.seenLocal(bye, { name: '홍길동', storage: st }) === true, '늦게 «확인한 사람» 답이 오면 표시만 남긴다(다음부터 안 뜸)');
    ok(C.DECIDE_TIMEOUT === 2500, '시간 제한 2.5초');
    st = mem(); s = srv({ writeFail: true }); warns.length = 0;
    r = await C.confirmCard(bye, { name: '홍길동', storage: st, server: s, now });
    ok(r === 'failed' && C.seenLocal(bye, { name: '홍길동', storage: st }) && warns.some((x) => /PERMISSION_DENIED/.test(x)), '저장 실패 — 이 기기 표시는 남고 까닭이 콘솔에', r);
    const s2 = srv();
    ok(await C.decideCard({ name: '홍길동', now, storage: st, server: s2 }) === null, '저장이 실패했던 사람 — 다시 뜨지 않는다');
    await sleep(30);
    ok(!!s2.db['bye2026/홍길동'] && s2.db['bye2026/홍길동'].at === now, '못 보낸 확인은 다음 로그인에 다시 보낸다(확인한 때 그대로)');
    st = mem(); s = srv({ writeHang: true }); t0 = Date.now();
    const pend = C.confirmCard(bye, { name: '홍길동', storage: st, server: s, now, timeoutMs: 60 });
    ok(C.seenLocal(bye, { name: '홍길동', storage: st }), '확인 표시는 서버를 기다리지 않고 그 자리에서 남는다');
    ok(await pend === 'failed' && Date.now() - t0 < 1500, '저장 시간 초과 — 끝이 난다');
    st = mem(); s = srv({ writeDrop: true }); warns.length = 0;
    r = await C.confirmCard(bye, { name: '홍길동', storage: st, server: s, now });
    ok(r === 'failed' && warns.some((x) => /되읽/.test(x)) && JSON.parse(st.m.gmCardSeen).bye2026.names['홍길동'].sent === 0, '되읽기 불일치 — 보냄 표시를 안 하고 까닭을 남긴다', r);
    st = mem(); s = srv();
    const both = await Promise.all([C.confirmCard(bye, { name: '홍길동', storage: st, server: s, now }), C.confirmCard(bye, { name: '홍길동', storage: st, server: s, now })]);
    ok(both.join() === 'sent,sent' && s.log.filter((x) => x[0] === 'write').length === 1, '동시에 두 번 확인 — 쓰기 한 번', both.join() + ' ' + s.log.length);
    st = mem(); await Promise.all([C.confirmCard(bye, { name: '갑', storage: st, server: srv(), now }), C.confirmCard(bye, { name: '을', storage: st, server: srv(), now })]);
    ok(C.seenLocal(bye, { name: '갑', storage: st }) && C.seenLocal(bye, { name: '을', storage: st }), '두 이름이 함께 확인해도 서로 지우지 않는다');
    const broken = { getItem: () => { throw new Error('SecurityError'); }, setItem: () => { throw new Error('QuotaExceededError'); } };
    warns.length = 0; r = await C.confirmCard(bye, { name: '저장불가', storage: broken, server: srv({ writeFail: true }), now });
    ok(C.seenLocal(bye, { name: '저장불가', storage: broken }) === true && warns.length > 0, '저장소가 막혀도 던지지 않고 이번 실행은 다시 안 띄운다');
    const junk = mem(); junk.m.gmCardSeen = '{깨짐';
    ok(await C.decideCard({ name: '홍길동', now, storage: junk, server: srv() }) === bye, '저장 칸이 깨져도 판정한다');
    ok(await C.decideCard({ name: '', now, storage: mem(), server: srv() }) === bye, '이름이 비어도 던지지 않는다');
    console.log('■ 임원진 — 서버에 쓰지 않는다');
    st = mem(); s = srv(); warns.length = 0;
    r = await C.confirmCard(bye, { name: '임원', storage: st, server: s, now, mayWrite: false });
    ok(r === 'local' && s.log.length === 0 && C.seenLocal(bye, { name: '임원', storage: st }) && warns.length === 0, '임원진 [확인] — 이 기기에만 · 서버 요청 0 · 경고 없음', r + ' ' + JSON.stringify(s.log));
    ok(await C.decideCard({ name: '임원', now, storage: st, server: s, mayWrite: false }) === null, '임원진 — 다시 뜨지 않는다');
    await sleep(30);
    ok(s.log.length === 0, '못 보낸 표시가 있어도 다음 로그인에 보내지 않는다', JSON.stringify(s.log));
    console.log('■ 서버 끔 (상수를 껐을 때)');
    ok(C0.CARD_SERVER_ON === true, 'CARD_SERVER_ON 은 켜져 있다(검수사 2026-12-26 18:50 허락)');
    st = mem(); s = srv(); s.db['bye2026/홍길동'] = { at: 1 };
    ok(await off.decideCard({ name: '홍길동', now, storage: st, server: s }) === bye && s.log.length === 0, '서버를 읽지 않는다 — 이 기기 표시만');
    ok(await off.confirmCard(bye, { name: '홍길동', storage: st, server: s, now }) === 'local' && s.log.length === 0 && C0.seenLocal(bye, { name: '홍길동', storage: st }), '확인해도 서버에 쓰지 않고 이 기기에 남는다');
    ok(await off.decideCard({ name: '홍길동', now, storage: st, server: s }) === null && s.log.length === 0, '못 보낸 표시가 있어도 끈 동안은 보내지 않는다');
    s = srv(); ok(await C.decideCard({ name: '홍길동', now, storage: st, server: s }) === null, '켠 뒤 다음 로그인');
    await sleep(30);
    ok(!!s.db['bye2026/홍길동'], '켠 뒤에는 끈 동안의 확인이 올라간다');
    //  저장분에 남은 카드 파일 지우기
    const del = [];
    const fake = { keys: async () => ['a'], open: async () => ({ keys: async () => [{ url: 'https://x/g/card/bye2026.mp4' }, { url: 'https://x/g/assets/index.js' }, { url: 'https://x/g/card/card400.woff2?v=1' }], delete: async (q) => { del.push(q.url); return true; } }) };
    await C.purgeCardFiles(fake);
    ok(del.length === 2 && del.every((u) => u.includes('/card/')), '저장분의 카드 파일만 지운다', del.join());
    await C.purgeCardFiles(undefined); ok(true, 'caches 가 없어도 던지지 않는다');
  } finally { console.warn = w0; }
}

//  ── 화면·콘앱·App 은 진짜 브라우저로 — 작은 서버가 저장소 파일(card/ 는 public/card)과 시험 페이지를 준다.
const pages = new Map();
function serve() {
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.css': 'text/css' };
  const s = http.createServer((q, res) => {
    const u = decodeURIComponent(q.url.split('?')[0]);
    let body = pages.get(u);
    if (body === undefined && u.startsWith('/card/')) { try { body = fs.readFileSync(path.join(ROOT, 'public', u)); } catch (e) { body = undefined; } }
    if (body === undefined) { res.writeHead(404); return res.end(); }
    const type = types[path.extname(u)] || 'text/html; charset=utf-8';
    const m = /bytes=(\d*)-(\d*)/.exec(q.headers.range || '');
    if (m && Buffer.isBuffer(body)) { const a = Number(m[1] || 0), z = m[2] ? Number(m[2]) : body.length - 1; res.writeHead(206, { 'content-type': type, 'accept-ranges': 'bytes', 'content-range': `bytes ${a}-${z}/${body.length}` }); return res.end(body.subarray(a, z + 1)); }
    res.writeHead(200, { 'content-type': type, 'accept-ranges': 'bytes' }); res.end(body);
  });
  return new Promise((r) => s.listen(0, '127.0.0.1', () => r(s)));
}
const cardReqs = (list) => list.filter((u) => /\/card\//.test(u));

async function browser() {
  const server = await serve();
  const B = `http://127.0.0.1:${server.address().port}`;
  const br = await pw.chromium.launch({ executablePath: CHROME, args: ['--autoplay-policy=no-user-gesture-required'] });
  const open = async (url, { w = 360, h = 640, now, reduced = false, block, ls, hold } = {}) => {
    const ctx = await br.newContext({ viewport: { width: w, height: h }, timezoneId: 'America/Los_Angeles', locale: 'ko-KR', reducedMotion: reduced ? 'reduce' : 'no-preference' });
    const reqs = [], errs = [];
    await ctx.route(/^https?:/, (r) => {
      const u = r.request().url();
      if (!u.startsWith(B)) return r.abort();
      reqs.push(u);
      if (block && block.test(u)) return r.abort();
      if (hold && hold.test(u)) return;   // 답 없음
      return r.continue();
    });
    if (now) await ctx.addInitScript(`(() => { const R = Date; const off = ${now} - R.now(); class F extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } } window.Date = F; })()`);
    if (ls) await ctx.addInitScript(`(() => { if (sessionStorage.getItem('__seeded')) return; sessionStorage.setItem('__seeded', '1'); const d = ${JSON.stringify(ls)}; for (const k in d) localStorage.setItem(k, d[k]); })()`);
    const pg = await ctx.newPage();
    pg.setDefaultTimeout(8000);
    pg.on('pageerror', (e) => errs.push(e.message));
    pg.on('dialog', (d) => { console.log('    알림창:', d.message().slice(0, 200)); d.dismiss(); });
    await pg.goto(B + url);
    return { ctx, pg, reqs, errs };
  };
  try {
    for (const id of ['bye2026', 'new2027']) pages.set(`/card/${id}.mp3`, MP3);
    await view(open);
    await cone(open);
    await app(open);
  } finally { await br.close(); server.close(); }
}

async function view(open) {
  console.log('■ 카드 화면 (src/card/cardView.js)');
  const out = await esbuild.build({ stdin: { contents: "import { openCardView } from './src/card/cardView.js'; window.__open = (o) => { window.__log = []; window.__v = openCardView({ id: o, onConfirm: () => window.__log.push('confirm') }); };", resolveDir: ROOT, loader: 'js' }, bundle: true, write: false, format: 'iife', logLevel: 'error' });
  pages.set('/view.html', '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="font-family:sans-serif"><button id="under" style="position:fixed;inset:0">밑</button><script src="/view.js"></script></body></html>');
  pages.set('/view.js', Buffer.from(out.outputFiles[0].contents));
  const ns = await esbuild.build({ plugins: [{ name: 'nosound', setup(b) { b.onLoad({ filter: /\/src\/card\/cardCore\.js$/ }, () => ({ loader: 'js', contents: rd('src/card/cardCore.js').replace(/^\s*sound: .*\n/gm, '') })); } }], stdin: { contents: "import { openCardView } from './src/card/cardView.js'; window.__open = (o) => openCardView({ id: o });", resolveDir: ROOT, loader: 'js' }, bundle: true, write: false, format: 'iife', logLevel: 'error' });
  pages.set('/nosound.js', Buffer.from(ns.outputFiles[0].contents));
  pages.set('/nosound.html', pages.get('/view.html').replace('/view.js', '/nosound.js'));
  const lines = (pg) => pg.$$eval('[data-card-line]', (ps) => ps.map((p) => p.classList.contains('on')));
  let c = await open('/view.html');
  ok(cardReqs(c.reqs).length === 0, '열기 전에는 카드 파일 요청 0');
  await c.pg.evaluate(() => window.__open('bye2026'));
  await c.pg.waitForSelector('[data-gm-card="bye2026"]');
  await sleep(900);
  ok(cardReqs(c.reqs).some((u) => u.endsWith('bye2026.mp4')) && !cardReqs(c.reqs).some((u) => u.includes('new2027')), '열면 그 카드 파일만 받는다');
  const txt = await c.pg.textContent('[data-gm-card]');
  ok(/올 한 해 수고 많으셨습니다\./.test(txt) && /한 해 마무리 잘 되셨는지요\?/.test(txt) && /연지아빠 드림/.test(txt), '송년 글 셋');
  ok((await lines(c.pg)).join() === 'false,false,false', '처음에는 글이 안 보인다');
  const t = await c.pg.evaluate(() => { const v = document.querySelector('[data-card-video]'); return v ? v.currentTime : -1; });
  if (t > 0) ok(true, '영상이 돈다'); else ok(false, '영상이 돈다', t);
  await c.pg.mouse.click(180, 300);
  ok((await lines(c.pg)).join() === 'true,true,true', '화면을 누르면 글이 다 나온다');
  const box = await c.pg.$eval('[data-card-confirm]', (b) => { const r = b.getBoundingClientRect(); return [r.left, r.bottom, r.width, r.height, window.innerHeight]; });
  ok(box[0] < 40 && box[4] - box[1] < 40 && box[2] >= 84 && box[3] >= 44, '[확인]은 왼쪽 아래', box.join());
  const top = await c.pg.evaluate(() => document.elementFromPoint(300, 600).closest('[data-gm-card]') !== null);
  ok(top, '전체 화면을 덮는다');
  await c.pg.click('[data-card-confirm]');
  ok((await c.pg.evaluate(() => window.__log.join())) === 'confirm', '[확인]이 부른 쪽에 알린다');
  await c.ctx.close();

  c = await open('/view.html');
  await c.pg.evaluate(() => window.__open('new2027'));
  await c.pg.waitForSelector('[data-card-video]');
  await c.pg.evaluate(() => new Promise((r) => { const v = document.querySelector('[data-card-video]'); const set = () => { v.pause(); v.currentTime = 6; v.addEventListener('seeked', () => { v.dispatchEvent(new Event('timeupdate')); r(); }, { once: true }); }; if (v.readyState >= 3) set(); else v.addEventListener('canplay', set, { once: true }); }));
  ok((await lines(c.pg)).join() === 'true,false,false', '신년 6초 — 첫 줄만(5.2·7.4·9.0)');
  ok(/새해엔 뜻하는 바를 이루시길 바랍니다\./.test(await c.pg.textContent('[data-gm-card]')), '신년 글');
  await c.ctx.close();

  await sound(open);

  for (const [name, o] of [['영상이 오류', { block: /\.mp4/ }], ['영상이 3초 안에 안 옴', { hold: /\.mp4/ }]]) {
    c = await open('/view.html', o);
    await c.pg.evaluate(() => window.__open('bye2026'));
    await sleep(o.hold ? 3600 : 900);
    ok(!(await c.pg.$('[data-card-video]')) && (await lines(c.pg)).every(Boolean) && await c.pg.$eval('[data-card-img]', (i) => i.complete && i.naturalWidth > 0 && getComputedStyle(i).opacity === '1'), name + ' — 그림과 글');
    await c.ctx.close();
  }
  c = await open('/view.html', { block: /\/card\// });
  await c.pg.evaluate(() => window.__open('bye2026'));
  await sleep(900);
  ok(!(await c.pg.$('[data-card-img]')) && (await lines(c.pg)).every(Boolean) && !!(await c.pg.$('[data-card-confirm]')) && c.errs.length === 0, '그림도 없으면 색 바탕과 글 · 던지지 않는다', c.errs.join());
  await c.ctx.close();
  c = await open('/view.html', { reduced: true });
  await c.pg.evaluate(() => window.__open('bye2026'));
  await sleep(600);
  ok(!(await c.pg.$('[data-card-video]')) && !c.reqs.some((u) => u.endsWith('.mp4')) && (await lines(c.pg)).every(Boolean), '움직임 줄이기 — 그림과 글만(영상 요청 0)');
  await c.ctx.close();
  for (const [w, h] of [[360, 640], [360, 740], [390, 844], [360, 560], [1280, 720], [740, 360], [600, 700]]) {
    c = await open('/view.html', { w, h, reduced: true });
    await c.pg.evaluate(() => window.__open('bye2026'));
    await sleep(300);
    const g = await c.pg.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const i = r('[data-card-img]'), col = r('[data-card-col]'); return { iw: i.width, ih: i.height, ib: i.bottom, il: i.left, ir: i.right, cl: col.left, cw: col.width, ch: col.height, W: innerWidth, H: innerHeight }; });
    const whole = Math.abs(g.ib - g.H) < 1 && g.il >= -0.5 && g.ir <= g.W + 0.5 && Math.abs(g.ih - g.iw * 16 / 9) < 1.5;
    const clip = Math.max(0, g.ih - g.H) / g.ih;
    ok(whole && clip <= 0.251 && (w > h ? (clip < 0.002 && Math.abs(g.cl + g.cw / 2 - g.W / 2) < 1) : true), `${w}×${h} — 아래는 늘 다 보이고 잘려도 하늘만(${Math.round(clip * 100)}%)`, JSON.stringify(g));
    await c.ctx.close();
  }
}

//  시험용 소리 — 조용한 MP3(MPEG1 L3 128k 44.1k 모노 프레임 되풀이). 영상(12초)보다 긴 20초. 진짜 노래 파일과 상관없이 돈다.
const MP3 = (() => { const f = Buffer.alloc(417); f.set([0xff, 0xfb, 0x90, 0xc4]); return Buffer.concat(Array.from({ length: 766 }, () => f)); })();
const vstate = (pg) => pg.evaluate(() => { const v = document.querySelector('[data-card-video]'); return v ? { muted: v.muted, paused: v.paused, ended: v.ended, t: v.currentTime } : null; });
const astate = (pg) => pg.evaluate(() => { const a = document.querySelector('[data-card-audio]'); return a ? { muted: a.muted, paused: a.paused, t: a.currentTime, d: a.duration } : null; });
const label = (pg) => pg.evaluate(() => { const b = document.querySelector('[data-card-sound]'); return b ? b.textContent : null; });
const lit = (pg) => pg.$$eval('[data-card-line]', (ps) => ps.filter((p) => p.classList.contains('on')).length);
const seek = (pg, t, sel = '[data-card-video]') => pg.evaluate(([t, sel]) => new Promise((r) => { const v = document.querySelector(sel); const set = () => { v.addEventListener('seeked', () => { v.dispatchEvent(new Event('timeupdate')); r(); }, { once: true }); v.currentTime = t; }; if (v.readyState >= 3) set(); else v.addEventListener('canplay', set, { once: true }); }), [t, sel]);
const hide = (pg, h) => pg.evaluate((h) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }, h);
const keep = (pg) => pg.evaluate(() => { window.__au = document.querySelector('[data-card-audio]'); });
const kept = (pg) => pg.evaluate(() => ({ paused: window.__au.paused, src: window.__au.getAttribute('src'), in: window.__au.isConnected }));
const mp3Reqs = (c) => c.reqs.filter((u) => /\.mp3/.test(u));
const openCard = async (open, o, id = 'bye2026', page = '/view.html') => { const c = await open(page, o); await c.pg.evaluate((id) => window.__open(id), id); await c.pg.waitForSelector('[data-gm-card]'); return c; };
async function sound(open) {
  console.log('■ 노래 ([소리 켜기] · 따로 받는 mp3)');
  let c = await openCard(open);
  await sleep(900);
  ok((await label(c.pg)) === '소리 켜기' && !(await astate(c.pg)) && mp3Reqs(c).length === 0 && (await vstate(c.pg)).muted, '누르지 않으면 소리 요청 0 · 영상은 소리 없이', mp3Reqs(c).join());
  await seek(c.pg, 8);
  ok((await lit(c.pg)) === 3, '8초 — 글이 다 나온 상태');
  await c.pg.click('[data-card-sound]'); await sleep(400);
  let a = await astate(c.pg), v = await vstate(c.pg);
  ok(!!a && !a.paused && !a.muted && a.t < 2 && (await label(c.pg)) === '소리 끄기' && mp3Reqs(c).some((u) => u.endsWith('card/bye2026.mp3')), '누르면 그때 받아 노래가 처음부터', JSON.stringify(a));
  ok(v.muted && !v.paused && v.t < 2 && (await lit(c.pg)) === 0, '영상과 글도 처음부터(단추가 «다 나오기»에 걸리지 않는다)', JSON.stringify(v));
  await sleep(3500);
  ok((await lit(c.pg)) === 1 && !!(await vstate(c.pg)), '그 때에 맞춰 첫 줄 · 처음으로 되돌린 것을 멈춤으로 보지 않는다', await lit(c.pg));
  await keep(c.pg);
  const t1 = (await vstate(c.pg)).t;
  await c.pg.click('[data-card-sound]'); await sleep(300);
  v = await vstate(c.pg); let k = await kept(c.pg);
  ok(k.paused && !k.src && !v.paused && v.t >= t1 && (await label(c.pg)) === '소리 켜기' && (await lit(c.pg)) === 1, '다시 누르면 소리만 꺼진다', JSON.stringify([k, v]));
  await c.pg.click('[data-card-sound]'); await sleep(300);
  a = await astate(c.pg);
  ok(a.t < 1.5 && (await vstate(c.pg)).t < 1.5, '다시 켜면 둘 다 처음부터', JSON.stringify(a));
  await seek(c.pg, 11.6); await c.pg.waitForFunction(() => document.querySelector('[data-card-video]').ended, null, { timeout: 4000 });
  await sleep(300);
  a = await astate(c.pg);
  ok((await vstate(c.pg)).ended && !!a && !a.paused && a.d > 15 && (await label(c.pg)) === '소리 끄기', '영상이 끝나면 마지막 장면에 머물고 노래는 이어진다', JSON.stringify(a));
  await keep(c.pg); await seek(c.pg, 19.7, '[data-card-audio]');
  await c.pg.waitForFunction(() => !document.querySelector('[data-card-audio]'), null, { timeout: 4000 }).catch(() => {});
  ok(!(await astate(c.pg)) && (await label(c.pg)) === '소리 켜기' && (await vstate(c.pg)).ended, '노래가 끝나면(한 번) 단추가 [소리 켜기]로', await label(c.pg));
  await c.pg.click('[data-card-sound]'); await sleep(500);
  v = await vstate(c.pg); a = await astate(c.pg);
  ok(!!a && !a.paused && !v.paused && v.t < 2, '끝난 뒤에 눌러도 처음부터', JSON.stringify([a, v]));
  await keep(c.pg); await hide(c.pg, true); await sleep(200);
  k = await kept(c.pg);
  ok(k.paused && !k.src && (await label(c.pg)) === '소리 켜기', '앱이 뒤로 가면 소리가 멎는다', JSON.stringify(k));
  await hide(c.pg, false); await sleep(300);
  ok(!(await astate(c.pg)), '돌아와도 노래는 저절로 다시 나지 않는다');
  await c.pg.click('[data-card-sound]'); await sleep(200); await keep(c.pg);
  await c.pg.evaluate(() => window.dispatchEvent(new Event('pagehide'))); await sleep(150);
  ok((await kept(c.pg)).paused, '화면을 떠나면(pagehide) 소리가 멎는다');
  await c.pg.click('[data-card-sound]'); await sleep(200); await keep(c.pg);
  await c.pg.evaluate(() => window.__v.close()); await sleep(200);
  k = await kept(c.pg);
  ok(k.paused && !k.src && !k.in, '카드가 닫히면 소리가 멎는다', JSON.stringify(k));
  await c.ctx.close();
  //  3초 시작 감시 — 뜨자마자 누른다
  c = await openCard(open, {}, 'new2027');
  await c.pg.click('[data-card-sound]'); await sleep(3800);
  v = await vstate(c.pg);
  ok(!!v && !v.paused && v.t > 2 && !(await astate(c.pg)).paused, '뜨자마자 눌러도 영상이 살아 있다', JSON.stringify(v));
  await c.ctx.close();
  //  영상이 없는 카드에서도 켤 수 있다 — 글은 다 나온 채
  for (const [name, o] of [['움직임 줄이기', { reduced: true }], ['영상 오류', { block: /\.mp4/ }]]) {
    c = await openCard(open, o); await sleep(900);
    await c.pg.click('[data-card-sound]'); await sleep(500);
    a = await astate(c.pg);
    ok(!(await vstate(c.pg)) && !!a && !a.paused && (await lit(c.pg)) === 3 && (await label(c.pg)) === '소리 끄기', name + ' — 노래는 켤 수 있고 글은 다 나온 채', JSON.stringify(a));
    await c.ctx.close();
  }
  //  못 받음 · 거절 · 답 없음 — 단추만 사라지고 카드는 그대로
  for (const [name, o, pre, wait] of [['소리를 못 받음', { block: /\.mp3/ }, null, 900], ['재생 거절', {}, () => { HTMLAudioElement.prototype.play = () => Promise.reject(Object.assign(new Error('x'), { name: 'NotAllowedError' })); }, 500], ['8초 동안 답 없음', { hold: /\.mp3/ }, null, 8800]]) {
    c = await openCard(open, o);
    const warns = []; c.pg.on('console', (m) => { if (m.type() === 'warning') warns.push(m.text()); });
    await sleep(700);
    if (pre) await c.pg.evaluate(pre);
    await c.pg.click('[data-card-sound]'); await sleep(wait);
    v = await vstate(c.pg);
    ok(!(await c.pg.$('[data-card-sound]')) && !(await astate(c.pg)) && !!(await c.pg.$('[data-card-confirm]')) && !!v && v.muted && (!v.paused || v.ended) && warns.some((x) => /소리/.test(x)) && c.errs.length === 0, name + ' — 단추만 사라지고 카드는 그대로(까닭은 콘솔)', JSON.stringify([v, warns]));
    await c.ctx.close();
  }
  //  카드 자료의 sound 한 줄을 지우면 — 단추도 요청도 없다
  c = await openCard(open, {}, 'bye2026', '/nosound.html'); await sleep(900);
  ok(!(await c.pg.$('[data-card-sound]')) && !!(await c.pg.$('[data-card-video]')) && mp3Reqs(c).length === 0, 'sound 를 안 적으면 단추도 요청도 없다');
  await c.ctx.close();
  //  크기 — 44px 이상 · [확인]과 안 겹침 · 화면 안
  for (const [w, h] of [[360, 640], [390, 844], [1280, 720], [740, 360]]) {
    c = await openCard(open, { w, h }); await c.pg.waitForSelector('[data-card-sound]'); await sleep(200);
    const g = await c.pg.evaluate(() => { const r = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, w: b.width, h: b.height }; }; return { s: r('[data-card-sound]'), c: r('[data-card-confirm]'), col: r('[data-card-col]'), H: innerHeight }; });
    const apart = g.s.l >= g.c.r + 4 || g.s.b <= g.c.t - 4;
    ok(g.s.w >= 44 && g.s.h >= 44 && apart && g.s.r <= g.col.r && g.s.l >= g.col.l && g.s.b <= g.H, `${w}×${h} — 소리 단추 44px 이상 · [확인]과 안 겹침`, JSON.stringify(g));
    await c.ctx.close();
  }
}

async function cone(open) {
  console.log('■ 콘앱 (src/card/coneCard.entry.js + public/cone.html)');
  const out = await esbuild.build({ entryPoints: [path.join(ROOT, 'src/card/coneCard.entry.js')], bundle: true, write: false, format: 'iife', logLevel: 'error' });
  const js = Buffer.from(out.outputFiles[0].contents);
  pages.set('/cone-card.js', js);
  ok(!/firebase/i.test(js.toString()) && js.length < 30 * 1024, `콘앱 번들은 작고 firebase 가 없다 (${(js.length / 1024).toFixed(1)}KB)`);
  const page = (state) => `<!doctype html><html><head><meta charset="utf-8"></head><body><div>콘앱</div><script>window.__coneGate={state:'${state}', pass:function(){ return Promise.resolve({}); }};</script><script src="/cone-card.js"></script></body></html>`;
  pages.set('/cone-ok.html', page('ok')); pages.set('/cone-blocked.html', page('blocked')); pages.set('/cone-check.html', page('check'));
  const now = kst('2026-12-28T10:00:00');
  for (const s of ['blocked', 'check']) {
    const c = await open(`/cone-${s}.html`, { now });
    await sleep(1800);
    ok(!(await c.pg.$('[data-gm-card]')) && cardReqs(c.reqs).length === 0, `문지기 «${s}» 위에는 뜨지 않는다(요청 0)`);
    if (s === 'blocked') { await c.pg.evaluate(() => { window.__coneGate.state = 'ok'; }); await c.pg.waitForSelector('[data-gm-card]', { timeout: 4000 }).then(() => ok(true, '승인되어 열리면 그때 뜬다'), () => ok(false, '승인되어 열리면 그때 뜬다'));
      await c.pg.evaluate(() => { window.__coneGate.state = 'blocked'; }); await sleep(1200);
      ok(!(await c.pg.$('[data-gm-card]')) && !(await c.pg.evaluate(() => localStorage.getItem('gmCardSeen'))), '뜬 뒤 다시 막히면 걷는다(확인 아님)'); }
    await c.ctx.close();
  }
  let c = await open('/cone-ok.html', { now });
  await c.pg.waitForSelector('[data-gm-card="bye2026"]');
  await sleep(300);
  ok((await vstate(c.pg)).muted === true && (await label(c.pg)) === '소리 켜기' && mp3Reqs(c).length === 0, '콘앱에도 같은 단추 · 누르기 전 소리 요청 0');
  await c.pg.click('[data-card-sound]'); await sleep(300);
  await keep(c.pg);
  await c.pg.goBack(); await sleep(500);
  ok(!(await c.pg.$('[data-gm-card]')) && /cone-ok/.test(c.pg.url()) && !(await c.pg.evaluate(() => localStorage.getItem('gmCardSeen'))), '뒤로가기 — 닫히기만 하고 확인 아님');
  ok((await kept(c.pg)).paused, '뒤로가기로 닫으면 소리가 멎는다');
  await c.pg.reload(); await c.pg.waitForSelector('[data-gm-card="bye2026"]');
  ok(true, '다음에 열면 다시 뜬다');
  await c.pg.click('[data-card-confirm]'); await sleep(500);
  const mark = JSON.parse(await c.pg.evaluate(() => localStorage.getItem('gmCardSeen')) || '{}');
  ok(!(await c.pg.$('[data-gm-card]')) && mark.bye2026 && mark.bye2026.cone > 0 && /cone-ok/.test(c.pg.url()) && !(await c.pg.evaluate(() => history.state && history.state.gmCard)), '[확인] — 기기 표시가 남고 쌓은 칸을 거둔다');
  const k = c.reqs.length; await c.pg.reload(); await sleep(1500);
  ok(!(await c.pg.$('[data-gm-card]')) && cardReqs(c.reqs.slice(k)).length === 0, '확인한 기기는 다시 안 뜨고 카드 요청 0');
  await c.ctx.close();
  c = await open('/cone-ok.html', { now, ls: { gmCardSeen: JSON.stringify({ bye2026: { names: { 홍길동: { at: 1, sent: 1 } } } }) } });
  await sleep(1500);
  ok(!(await c.pg.$('[data-gm-card]')), '검수앱에서 확인한 기기는 콘앱에서 안 뜬다');
  await c.ctx.close();
  c = await open('/cone-ok.html', { now: kst('2027-01-16T00:00:01') });
  await sleep(1500);
  ok(!(await c.pg.$('[data-gm-card]')) && cardReqs(c.reqs).length === 0, '카드 때가 아니면 요청 0');
  await c.ctx.close();
}

const APP_ENTRY = `
import React from 'react';
import { createRoot } from 'react-dom/client';
import ErrorBoundary from './src/components/ErrorBoundary.jsx';
import App from './src/App.jsx';
import { stashForUpdate } from './src/updateResume.js';
window.__stash = stashForUpdate;
createRoot(document.getElementById('root')).render(<ErrorBoundary name="앱 전체" reloadButton><App /></ErrorBoundary>);
`;
async function app(open) {
  for (const serverOn of [true, false]) await appRun(open, serverOn);
  await sharedRun(open);
}
//  02h — 회사 공용 PC: 확인 표시(이름이 든다)는 sessionStorage 에만. 진짜 CardHost·cardCore·sharedPc, DB 는 메모리.
async function sharedRun(open) {
  console.log('■ 회사 공용 PC — 로그인 이름을 localStorage 에 남기지 않는다');
  const entry = `
    import React from 'react';
    import { createRoot } from 'react-dom/client';
    import CardHost, { loginCard } from './src/card/CardHost.jsx';
    import { setServerRoles, setExecView } from './src/staffList.js';
    import { sharedLearn, SHARED_MEMO } from './src/sharedPc.js';
    setServerRoles({}); setExecView({});
    const root = createRoot(document.getElementById('root'));
    window.__login = async (name) => { const id = await loginCard(name); if (id) root.render(<CardHost id={id} name={name} onDone={() => root.render(null)} />); return id; };
    window.__toShared = () => sharedLearn({ st: 'ok', app: 'tally', memo: SHARED_MEMO, name: 'PC' }, { uid: 'u', state: 'ok', mine: true });
  `;
  const out = await esbuild.build({ stdin: { contents: entry, resolveDir: ROOT, loader: 'jsx' }, bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'error', absWorkingDir: ROOT,
    loader: { '.js': 'jsx' }, define: { global: 'window', 'process.env.NODE_ENV': '"development"', 'import.meta.env': '{}' }, alias: { 'firebase/app': STUB, 'firebase/database': STUB } });
  pages.set('/shared.js', Buffer.from(out.outputFiles[0].contents));
  pages.set('/shared.html', '<!doctype html><html lang="ko"><head><meta charset="utf-8"></head><body><div id="root"></div><script src="/shared.js"></script></body></html>');
  const now = kst('2026-12-28T10:00:00'), NAME = '장문영';
  const c = await open('/shared.html', { now, ls: { gmSharedPc: JSON.stringify({ on: 1, name: 'PC', uid: 'u' }) } });
  let db = {};
  //  «브라우저를 닫았다 연다» = sessionStorage 를 비우고 새로 연다(localStorage 는 그대로 · 서버 DB 는 넘겨 준다)
  const reopen = async (fail) => { db = await c.pg.evaluate(() => window.__memdb || {}); await c.pg.evaluate(() => { sessionStorage.clear(); sessionStorage.setItem('__seeded', '1'); }); await c.pg.reload(); await c.pg.evaluate(([d, f]) => { window.__memdb = d; if (f) { window.__memfail = () => true; window.__setfail = () => true; } }, [db, !!fail]); };
  const login = (name) => c.pg.evaluate((n) => window.__login(n), name);
  const confirm = async () => { await c.pg.click('[data-card-confirm]', { timeout: 4000 }); await sleep(400); };
  const local = () => c.pg.evaluate(() => JSON.stringify({ ...localStorage }));
  ok(await login(NAME) === 'bye2026', '공용 PC — 처음이면 뜬다');
  await confirm();
  ok(!(await local()).includes(NAME), '[확인] 뒤 localStorage 어디에도 이름이 없다', await local());
  ok((await c.pg.evaluate(() => sessionStorage.getItem('gmCardSeen') || '')).includes(NAME), '표시는 sessionStorage 에 있다');
  await reopen();
  ok(await login(NAME) === null && !(await local()).includes(NAME), '닫았다 열어 같은 사람 — 서버 칸이 가려 안 뜬다(읽은 표시도 localStorage 에 안 남는다)', await local());
  await reopen();
  ok(await login('홍길동') === 'bye2026', '다른 사람은 뜬다');
  await reopen(true);
  ok(await login('김철수') === 'bye2026', '서버가 막혀도 뜬다');
  await confirm();
  ok(!(await local()).includes('김철수'), '서버 저장이 막힌 [확인] — 이름이 localStorage 에 없다', await local());
  await reopen(true);
  ok(await login('김철수') === 'bye2026', '서버가 막혀 못 남겼으면 다음에 다시 뜬다');
  await c.ctx.close();

  //  개인 기기였다가 공용으로 바뀌는 순간 앞 표시(이름)를 지운다
  const d = await open('/shared.html', { now, ls: { gmCardSeen: JSON.stringify({ bye2026: { names: { [NAME]: { at: 1, sent: 1 } } } }) } });
  ok((await d.pg.evaluate(() => localStorage.getItem('gmCardSeen') || '')).includes(NAME), '개인 기기 — 표시는 localStorage 에');
  await d.pg.evaluate(() => window.__toShared());
  ok((await d.pg.evaluate(() => localStorage.getItem('gmCardSeen'))) === null, '공용 PC 로 바뀌면 지운다');
  await d.ctx.close();
}
async function appRun(open, serverOn) {
  console.log(`■ 검수앱 (진짜 App.jsx 로그인 · 서버 ${serverOn ? '켬' : '끔'})`);
  //  비밀번호 창구(서버)는 흉내 — 이 기기를 검수사 신뢰 기기로 두어 일반 검수원이 이름만으로 들어가게
  const guardStub = { name: 'guard', setup(b) {
    b.onLoad({ filter: /\/src\/guardApi\.js$/ }, () => {
      const names = [...rd('src/guardApi.js').matchAll(/^export (?:async )?function (\w+)/gm)].map((x) => x[1]);
      return { loader: 'js', contents: names.map((n) => (n === 'guardGet' ? "export async function guardGet() { return { admins: { '김성일': { pwHash: 'x', salt: 'y', devices: { 'dev-smoke': { label: '시험' } } } }, locks: {} }; }" : `export function ${n}() { return ${n === 'guardAuthBits' ? '{ tokens: {} }' : "''"}; }`)).join('\n') };
    });
    if (!serverOn) b.onLoad({ filter: /\/src\/card\/cardCore\.js$/ }, () => ({ loader: 'js', contents: rd('src/card/cardCore.js').replace('CARD_SERVER_ON = true', 'CARD_SERVER_ON = false') }));
  } };
  const out = await esbuild.build({ plugins: [guardStub], stdin: { contents: APP_ENTRY, resolveDir: ROOT, loader: 'jsx' }, bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'error', absWorkingDir: ROOT, outdir: path.join(TMP, 'app'),
    loader: { '.js': 'jsx', '.png': 'dataurl', '.json': 'json', '.css': 'empty', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl' }, external: ['fs', 'path', 'url'],
    define: { global: 'window', 'process.env.NODE_ENV': '"development"', 'import.meta.env': '{}' },
    alias: { 'firebase/app': STUB, 'firebase/database': STUB, 'firebase/storage': STUB, 'pdfjs-dist/build/pdf': path.join(ROOT, 'tools/stub_pdfjs.js') } });
  pages.set('/app.js', Buffer.from(out.outputFiles.find((f) => f.path.endsWith('.js')).contents));
  //  메모리 DB 는 새로 고침을 넘겨 남게 sessionStorage 에 되적는다
  pages.set('/app.html', `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script>
    window.__memdb = JSON.parse(sessionStorage.getItem('__db') || '{}'); window.__memlog = []; addEventListener('beforeunload', function(){ sessionStorage.setItem('__db', JSON.stringify(window.__memdb)); });
    window.__memlate = function(p){ return !!sessionStorage.getItem('__late') && /^voyages/.test(p); };
    window.__getlog = []; window.__memfail = function(p){ window.__getlog.push(p); return !!sessionStorage.getItem('__offline') && /^card_seen/.test(p); };
  </script><script src="/app.js"></script></body></html>`);
  const now = kst('2026-12-28T10:00:00');
  const login = async (pg, name = '장문영') => {
    await pg.waitForSelector('input');
    await pg.locator('input:visible').first().fill(name);
    await pg.locator('button:visible').filter({ hasText: /^선택$/ }).first().click();
    await pg.locator('button:visible').filter({ hasText: /님으로 시작/ }).first().click();
    await sleep(600);
  };
  //  일반 검수원의 «오늘 기억한 작업 선택»(조회만) — 선택 화면 없이 바로 들어간다
  const lsOn = (ymd) => ({ master_skin_intro_v1: '1', gm_admin_device_id_v1: 'dev-smoke', tallyone_work_choice: JSON.stringify({ name: '장문영', ymd, mode: 'view', voyageKey: '', equip: '', shift: '' }) });
  const LS = lsOn('2026-12-28');
  const inApp = (pg) => !/#\/login/.test(pg.url());
  const greet = async (pg) => (await pg.locator('text=환영합니다').count()) > 0;
  const seen = (pg) => pg.evaluate(() => localStorage.getItem('gmCardSeen'));
  const cardPaths = (pg) => pg.evaluate(() => window.__getlog.filter((p) => /^card_seen/.test(p)));

  let c = await open('/app.html', { now, ls: LS });
  await sleep(800);
  ok(cardReqs(c.reqs).length === 0 && (await cardPaths(c.pg)).length === 0, '로그인 화면에서는 카드 요청 0');
  await login(c.pg);
  const shown = await c.pg.waitForSelector('[data-gm-card="bye2026"]', { timeout: 6000 }).then(() => true, () => false);
  ok(shown && inApp(c.pg), '로그인 바로 뒤에 송년 카드', c.errs.join() + ' ' + c.pg.url());
  await sleep(1200);
  ok(!(await greet(c.pg)), '카드가 뜬 로그인에는 인사 창이 없다');
  if (serverOn) ok((await cardPaths(c.pg)).every((p) => p === 'card_seen/bye2026/장문영') && (await cardPaths(c.pg)).length >= 1, '그 사람 칸 하나만 읽는다');
  else ok((await cardPaths(c.pg)).length === 0, '서버를 끄면 카드 칸 읽기 0');
  const urlBefore = c.pg.url();
  await c.pg.goBack(); await sleep(700);
  ok(!(await c.pg.$('[data-gm-card]')) && !(await seen(c.pg)) && c.pg.url() === urlBefore && !(await greet(c.pg)), '뒤로가기 — 카드만 닫힌다(확인 아님 · 화면 그대로)', c.pg.url());
  //  새 판 뒤 자동 재로그인 — 뜨지 않는다
  await c.pg.evaluate(() => window.__stash('장문영')); await c.pg.reload(); await sleep(2500);
  ok(inApp(c.pg) && !(await c.pg.$('[data-gm-card]')), '새 판 뒤 자동 재로그인에서는 뜨지 않는다', c.pg.url());
  //  앱을 새로 켜고 손으로 로그인 — 다시 뜬다
  await c.pg.evaluate(() => { const d = JSON.stringify(window.__memdb); sessionStorage.clear(); sessionStorage.setItem('__seeded', '1'); sessionStorage.setItem('__db', d); window.__memdb = JSON.parse(d); });
  await c.pg.goto(c.pg.url().replace(/#.*/, '')); await c.pg.reload();
  await login(c.pg);
  ok(await c.pg.waitForSelector('[data-gm-card]', { timeout: 6000 }).then(() => true, () => false), '확인을 안 했으면 다음 로그인에 다시 뜬다');
  await c.pg.click('[data-card-confirm]'); await sleep(800);
  const rec = await c.pg.evaluate(() => window.__memdb.card_seen);
  const sent = JSON.parse(await seen(c.pg)).bye2026.names['장문영'].sent;
  const writes = await c.pg.evaluate(() => window.__memlog.filter((x) => /^card_seen/.test(x.path)).map((x) => x.path).join());
  if (serverOn) {
    ok(!(await c.pg.$('[data-gm-card]')) && rec && rec.bye2026['장문영'].at > 0 && sent === 1 && inApp(c.pg), '[확인] — 서버 새 칸과 이 기기에 남는다', JSON.stringify(rec));
    ok(writes === 'card_seen/bye2026/장문영', '쓰기는 그 사람 칸 하나', writes);
    ok(Object.keys(rec.bye2026['장문영']).join() === 'at', '진짜 App 이 쓴 값도 때 하나뿐', JSON.stringify(rec));
  } else ok(!(await c.pg.$('[data-gm-card]')) && !rec && writes === '' && sent === 0 && inApp(c.pg) && (await cardPaths(c.pg)).length === 0, '[확인] — 이 기기에만 남고 서버 읽기·쓰기 0', JSON.stringify([rec, writes, sent]));
  //  확인한 사람은 다음 로그인에 안 뜬다
  await c.pg.evaluate(() => { const d = JSON.stringify(window.__memdb); sessionStorage.clear(); sessionStorage.setItem('__seeded', '1'); sessionStorage.setItem('__db', d); window.__memdb = JSON.parse(d); });
  await c.pg.goto(c.pg.url().replace(/#.*/, '')); await c.pg.reload();
  await login(c.pg); await sleep(1500);
  ok(inApp(c.pg) && !(await c.pg.$('[data-gm-card]')), '확인한 뒤에는 다시 뜨지 않는다');
  await c.ctx.close();

  if (serverOn) {
  //  다른 기기에서 확인한 사람 — 카드는 번쩍도 않는다 · 인사 창은 종전대로
  c = await open('/app.html', { now, ls: LS });
  await c.pg.evaluate(() => { window.__memdb.card_seen = { bye2026: { 장문영: { at: 1 } } }; });
  await c.pg.evaluate(() => { window.__flash = 0; new MutationObserver(() => { if (document.querySelector('[data-gm-card]')) window.__flash++; }).observe(document.body, { childList: true, subtree: true }); });
  await login(c.pg); await sleep(2500);
  ok(inApp(c.pg) && (await c.pg.evaluate(() => window.__flash)) === 0 && cardReqs(c.reqs).length === 0, '이미 확인한 사람 — 카드도 카드 파일도 없다');
  ok(await greet(c.pg), '그 로그인에는 종전 인사 창');
  await c.ctx.close();

  c = await open('/app.html', { now, ls: LS });
  await c.pg.evaluate(() => sessionStorage.setItem('__offline', '1'));
  await login(c.pg);
  ok(await c.pg.waitForSelector('[data-gm-card]', { timeout: 6000 }).then(() => true, () => false) && inApp(c.pg), '서버 읽기 실패 — 로그인은 되고 카드는 뜬다');
  await c.ctx.close();

  }
  if (serverOn) {
  //  임원진 — 카드는 뜨고 [확인]은 이 기기에만. «저장하지 않았습니다» 띠도 없다
  c = await open('/app.html', { now, ls: LS });
  await c.pg.evaluate(() => { window.__memdb.exec_view = { 장문영: { name: '장문영' } }; sessionStorage.setItem('__db', JSON.stringify(window.__memdb)); window.addEventListener('viewOnlyBlocked', () => { window.__blocked = 1; }); });
  await c.pg.reload(); await c.pg.evaluate(() => window.addEventListener('viewOnlyBlocked', () => { window.__blocked = 1; }));
  await login(c.pg);
  const ex = await c.pg.waitForSelector('[data-gm-card]', { timeout: 6000 }).then(() => true, () => false);
  ok(ex, '임원진에게도 카드는 뜬다', c.pg.url());
  if (ex) {
    await c.pg.click('[data-card-sound]'); await sleep(300);
    await keep(c.pg);
    await c.pg.click('[data-card-confirm]'); await sleep(900);
    const e = await c.pg.evaluate(() => ({ rec: window.__memdb.card_seen || null, w: window.__memlog.filter((x) => /^card_seen/.test(x.path)).length, blocked: window.__blocked || 0, m: JSON.parse(localStorage.getItem('gmCardSeen') || '{}'), quiet: window.__au.paused }));
    ok(!e.rec && e.w === 0 && e.m.bye2026 && e.m.bye2026.names['장문영'].sent === 0, '임원진 [확인] — 서버 쓰기 0 · 이 기기에만', JSON.stringify(e));
    ok(e.blocked === 0 && !(await c.pg.locator('text=저장하지 않았습니다').count()), '쓰지 않았다는 띠를 띄우지 않는다');
    ok(e.quiet, '[확인]으로 닫으면 소리가 멎는다');
  }
  await c.ctx.close();
  }
  if (serverOn) await backRun(open, login, now);
  c = await open('/app.html', { now: kst('2027-01-20T10:00:00'), ls: lsOn('2027-01-20') });
  await login(c.pg); await sleep(1500);
  ok(inApp(c.pg) && !(await c.pg.$('[data-gm-card]')) && cardReqs(c.reqs).length === 0 && (await cardPaths(c.pg)).length === 0 && await greet(c.pg), '카드 때가 아니면 요청 0 · 인사 창 그대로');
  await c.ctx.close();
}

//  02g — 카드를 닫은 뒤의 주소·화면·이름 기록이 카드가 없던 때와 같다. 같은 자료·같은 날에 «이미 확인한 사람»(카드 없음)과 견준다.
async function backRun(open, login, now) {
  console.log('■ 카드를 닫은 뒤 주소·이름 기록 (카드 없던 때와 견줌)');
  const KEY = 'TEST_2612E';
  const box = () => ({ TSTU0000001: { cn: 'TSTU0000001', bay: '01', row: '01', tier: '02', iso: '22G1', fe: 'F' } });
  const voy = (modes) => ({ [KEY]: { key: KEY, info: { vsl: 'TEST', voy: '2612E' }, ...Object.fromEntries(modes.map((m) => [m, { ediContainers: box(), completed: {} }])) } });
  const choice = (name, mode, voyageKey) => ({ master_skin_intro_v1: '1', gm_admin_device_id_v1: 'dev-smoke', gm_equip_no: '1호기', master_last_greeting_day_v1: '2026-12-28', tallyone_work_choice: JSON.stringify({ name, ymd: '2026-12-28', mode, voyageKey, equip: voyageKey ? '1호기' : '', shift: '' }) });
  const state = (pg, name) => pg.evaluate((name) => ({ hash: location.href.replace(/^https?:\/\/[^/]+/, ''), mode: ((window.__memdb.inspectors || {})[name] || {}).lastMode || null, voy: ((window.__memdb.inspectors || {})[name] || {}).lastVoyage || null, card: !!document.querySelector('[data-gm-card]') }), name);
  //  close: null(카드 없음) | 'confirm' | 'back'. during: 카드가 떠 있는 동안 밑의 화면이 하는 일
  const run = async ({ name = '장문영', ls, db, hash = '', during, late }, close) => {
    const c = await open('/app.html' + hash, { now, ls });
    const seed = { ...db, ...(close ? {} : { card_seen: { bye2026: { [name]: { at: 1 } } } }) };
    await c.pg.evaluate((s) => { sessionStorage.setItem('__db', JSON.stringify(s)); Object.assign(window.__memdb, s); }, seed);
    if (late) await c.pg.evaluate(() => sessionStorage.setItem('__late', '1'));
    await login(c.pg, name);
    if (close) await c.pg.waitForSelector('[data-gm-card]', { timeout: 6000 }).catch(() => {});
    await sleep(1200);
    if (late) await sleep(3000);
    if (during) await during(c.pg);
    const up = await state(c.pg, name);
    if (close === 'confirm') await c.pg.click('[data-card-confirm]', { timeout: 3000 }).catch(() => {});
    if (close === 'back') await c.pg.goBack();
    await sleep(900);
    const after = await state(c.pg, name);
    //  그다음 뒤로가기 두 번이 닿는 자리
    const trail = [];
    for (let i = 0; i < 2; i++) { await c.pg.goBack().catch(() => {}); await sleep(900); trail.push(c.pg.url().replace(/^https?:\/\/[^/]+/, '')); }
    const next = trail.join(' → ');
    const errs = c.errs.join();
    await c.ctx.close();
    return { up, after, next, errs };
  };
  const cases = [
    ['선적 배 화면', { ls: choice('장문영', 'work', KEY), db: { voyages: voy(['loading']) } }, `/voyage/${KEY}/loading`, 'loading'],
    ['양하 배 화면', { ls: choice('장문영', 'work', KEY), db: { voyages: voy(['discharge']) } }, `/voyage/${KEY}/discharge`, 'discharge'],
    ['홈', { ls: choice('장문영', 'view', ''), db: {} }, '#/', null],
    ['수석 화면', { name: '김성일', ls: choice('김성일', 'view', ''), db: {} }, '#/chief', null],
    ['관리앱', { name: '김성일', ls: choice('김성일', 'view', ''), db: {}, hash: '#/owner' }, '#/owner', null],
    //  카드가 떠 있는 동안 밑의 화면이 주소를 바꾼다
    ['없는 항차(2초 뒤 첫 화면으로 옮김)', { ls: choice('장문영', 'work', 'GONE_2612E'), db: { voyages: voy(['loading']) }, during: () => sleep(2500) }, '#/', null],
    //  새 작업 화면·찾기를 켠 기기 · 배 자료가 카드보다 늦게 와 배 화면이 카드 위에 제 칸을 쌓는다
    ['선적 배 · 새 작업 화면', { ls: { ...choice('장문영', 'work', KEY), t1_scr_work: '1', t1_scr_find: '1' }, db: { voyages: voy(['loading']) } }, `/voyage/${KEY}/loading`, 'loading'],
    ['늦게 온 배 자료', { ls: choice('장문영', 'work', KEY), db: { voyages: voy(['loading']) }, late: true }, `/voyage/${KEY}/loading`, 'loading'],
    ['늦게 온 배 자료 · 새 작업 화면', { ls: { ...choice('장문영', 'work', KEY), t1_scr_work: '1', t1_scr_find: '1' }, db: { voyages: voy(['loading']) }, late: true }, `/voyage/${KEY}/loading`, 'loading'],
  ];
  for (const [label, o, want, mode] of cases) {
    const base = await run(o, null);
    ok(base.after.hash.includes(want) && base.after.mode === mode && !base.after.card, `${label} — 카드 없는 판(견줌) 자리`, JSON.stringify(base));
    for (const how of ['confirm', 'back']) {
      const r = await run(o, how);
      ok(r.up.card && !r.after.card && r.after.hash === base.after.hash && r.after.mode === base.after.mode && r.after.voy === base.after.voy, `${label} — ${how === 'back' ? '뒤로가기' : '[확인]'}로 닫은 뒤 주소·이름 기록이 같다`, JSON.stringify([r.up, r.after, base.after, r.errs]));
      ok(r.next === base.next, `${label} — 그다음 뒤로가기가 같은 자리`, JSON.stringify([r.next, base.next]));
    }
  }
}

//  검수사·직원이 보는 글(매뉴얼·기능 찾기·미르 사용법 답)에는 카드 이야기가 없다 — 주석이 아니라 내보낸 값과 답을 본다
async function manual() {
  console.log('■ 매뉴얼·기능 찾기·미르 사용법 — 카드 말 없음');
  const out = path.join(TMP, 'manual.cjs');
  await esbuild.build({ stdin: { contents: "export * as help from './src/data/helpData.js'; export * as feat from './src/data/featureIndex.js'; export * as nl from './src/nlSearch.js';", resolveDir: ROOT, loader: 'js' }, bundle: true, platform: 'node', format: 'cjs', outfile: out, logLevel: 'error', loader: { '.js': 'jsx', '.png': 'dataurl', '.json': 'json' }, alias: { 'firebase/app': STUB, 'firebase/database': STUB, 'firebase/storage': STUB } });
  const M = require(out);
  const WORDS = /인사 ?카드|연하장|연말 ?인사|송년|신년|새해/;
  const shown = JSON.stringify([M.help, M.feat]);
  ok(shown.length > 20000 && !WORDS.test(shown), '매뉴얼·기능 찾기의 보이는 글', (shown.match(new RegExp('.{0,30}(' + WORDS.source + ').{0,30}')) || [])[0]);
  //  답이 물은 말을 되풀이하는 것은 빼고 본다
  for (const q of ['신년 인사', '새해 인사 카드 어디서 봐', '인사 카드 사용법 알려줘', '연하장 어떻게 봐', '송년 인사 어디 있어', '카드 미리보기 어떻게 해']) {
    const got = [M.nl.generateHowToAnswer(q, null, { isChief: true }), M.nl.featureHelpExact(q, { isChief: true }), M.nl.featureHelpLoose(q, { isChief: true })].map((a) => String(a || '').split(q).join('')).join('\n');
    ok(!/두 장|\[인사 카드\]|인사 카드 미리보기|연하장|송년|신년|새해/.test(got), '미르 사용법 답 — «' + q + '»', got.slice(0, 200));
  }
}

function statics() {
  console.log('■ 서비스워커·묶기·매뉴얼');
  //  sw 두 벌을 가짜 워커 자리에서 돌려 card/ 요청을 손대지 않는지 본다
  for (const f of ['public/sw.js', 'public/cone-sw.js']) {
    const hs = {};
    const self = { location: { origin: 'https://x', href: 'https://x/g/sw.js' }, addEventListener: (t, h) => { hs[t] = h; }, clients: {}, registration: {} };
    const caches = { match: async () => undefined, open: async () => ({ put: async () => {}, keys: async () => [] }), keys: async () => [] };
    new Function('self', 'caches', 'fetch', rd(f))(self, caches, () => Promise.resolve({ ok: true, clone: () => ({}) }));
    const hit = (url) => { let took = false; hs.fetch({ request: { method: 'GET', url, mode: 'no-cors' }, respondWith: (p) => { took = true; Promise.resolve(p).catch(() => {}); } }); return took; };
    ok(!hit('https://x/g/card/bye2026.mp4') && !hit('https://x/g/card/card400.woff2') && !hit('https://x/g/card/new2027.jpg') && !hit('https://x/g/card/bye2026.mp3'), f + ' — 카드 파일을 저장분에 넣지 않는다(손대지 않음)');
    ok(hit('https://x/g/assets/index-abcdefgh.js'), f + ' — 다른 파일은 종전대로');
  }
  const bs = rd('build.sh');
  ok(!/PRECACHE_EXTRA[^\n]*card/.test(bs) && /dist\/card/.test(bs) && /esbuild src\/card\/coneCard\.entry\.js --bundle --outfile=public\/cone-card\.js/.test(bs) && /node tools\/smoke_card583\.cjs/.test(bs), 'build.sh — card/ 를 루트로 옮기고 콘앱 번들·이 연막을 건다');
  ok(/cone-card\.js/.test(rd('public/cone.html')), 'cone.html 이 콘앱 번들을 싣는다');
  const appSrc = rd('src/App.jsx');
  ok(!/^import [^\n]*?from '\.\/card\/(CardHost|cardCore|cardView|cardServer)/m.test(appSrc) && /import\('\.\/card\/CardHost\.jsx'\)/.test(appSrc), 'App 본체는 카드 부품을 때가 맞는 로그인에서만 받는다');
  ok(/'cone-card\.js'/.test(rd('tools/build_machine.py')), '빌드 머신이 콘앱 번들을 만든 파일로 안다');
  for (const f of ['bye2026.mp4', 'bye2026.jpg', 'new2027.mp4', 'new2027.jpg', 'card400.woff2', 'card700.woff2']) if (!fs.existsSync(path.join(ROOT, 'public/card', f))) ok(false, 'public/card/' + f);
  const u = rd('src/utils.js');
  ok(/export const APP_NOTE = '5\.84 연말 인사 한 장이 뜹니다\.'/.test(u), 'APP_NOTE 한 문장');
  const etc = rd('src/components/OwnerEtc.jsx');
  ok(/isOwnerName\(me\) && <Tile k="card"/.test(etc) && /preview/.test(etc), '관리앱 «기타» 타일은 소유자만');
  for (const id of ['bye2026', 'new2027']) ok(!fs.readFileSync(path.join(ROOT, 'public/card', id + '.mp4')).includes('mp4a'), id + '.mp4 는 소리 없는 영상이다');
  ok((rd('src/card/cardCore.js').match(/^\s*sound: '(bye2026|new2027)\.mp3',/gm) || []).length === 2, '카드마다 sound 는 한 줄');
  for (const id of ['bye2026', 'new2027']) { const f = path.join(ROOT, 'public/card', id + '.mp3'); ok(fs.existsSync(f) && fs.statSync(f).size > 100 * 1024, 'public/card/' + id + '.mp3 — 노래 파일이 있다'); }
  ok(/sed -n "s\/\^ \*sound:/.test(bs) && /card\/\$_f\(노래\)/.test(bs), 'build.sh — sound 줄에 적힌 노래가 없으면 멈춘다');
  ok(!/임원진도 남긴다/.test(rd('src/card/cardServer.js')), '머리 주석이 «임원진은 쓰지 않는다»와 맞다');
  ok(/card\.preview|!preview/.test(rd('src/card/CardHost.jsx')), '미리보기 [확인]은 표시를 남기지 않는다');
}

(async () => {
  try { await core(); await browser(); await manual(); statics(); }
  catch (e) { bad++; console.log('  ✘ 실행 오류 — ' + (e && e.stack || e)); }
  console.log(`\n5.84 인사 카드 연막검사 — ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})();
