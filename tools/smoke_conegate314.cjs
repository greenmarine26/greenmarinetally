// ConeOne 3.14 승인 전 화면 연막검사 — 크로뮴에 실제 public/cone.html 을 띄우고 창구·DB·로그인을 흉내 내어 갈래마다 눌러 본다(02c 3장 G1~G24 · 실패 갈래 끊김·시간 초과·보내기 실패·읽기 실패).
//   실 Firebase 와 라이브 창구는 부르지 않는다(바깥 요청은 모두 이 파일이 답하거나 끊는다).
//   실행 — node tools/smoke_conegate314.cjs            (사진도 남기려면 SHOTS=폴더)
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(process.env.CONE_ROOT || path.join(__dirname, '..'));
const SHOTS = process.env.SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
let n = 0, bad = 0;
const ok = (m, c, d) => { n += 1; if (c) console.log(`  ✓ ${m}`); else { bad += 1; console.log(`  ✗ ${m}${d !== undefined ? ' — ' + JSON.stringify(d).slice(0, 600) : ''}`); } };
let pw; try { pw = require(path.join(ROOT, 'node_modules/playwright')); } catch (e) { try { pw = require('playwright'); } catch (e2) { console.log('  ✗ playwright 가 없다 — 화면을 못 재면 올리지 않는다'); process.exit(1); } }
const CHROME = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium/chrome-linux/chrome', '/opt/pw-browsers/chromium'].find((p) => { try { return fs.statSync(p).isFile(); } catch (e) { return false; } });

const DEV = 'qq11zzzz22zz';
const UID = 'testuid01';
const NOW = Date.UTC(2026, 11, 25, 2, 0, 0);   // 12-25 11:00 KST
const SENT_AT = Date.UTC(2026, 11, 24, 20, 33, 0);   // 12-25 05:33 KST
const T = {   // 화면에 그대로 나와야 하는 글(검수사가 정한 글자 · useReq.js)
  promise: '열어 주시면 꾸준히 사용할 것을 약속합니다',
  day18: '승인은 18시간이 기본입니다. 더 길게 쓰시려면 이름과 연락처를 함께 보내 주세요. 시간이 지나면 신청서를 다시 보내 주세요.',
  need: '약속에 표시해야 요청할 수 있습니다.',
  fail: '요청을 보내지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요.',
  sent: '사용 요청을 보냈습니다. 관리자가 열어 주면 이 화면이 바로 걷힙니다.',
  sentSub: '요청은 한 번이면 됩니다. 다시 보내지 않아도 관리자 화면에 남아 있습니다.',
  noHead: '이번에는 열어 드리지 못했습니다.',
  noBody: '요청서는 다시 써서 보낼 수 있습니다.',
  readFail: '요청 상태를 읽지 못했습니다. 연결을 확인해 주십시오. 요청서는 지금 써서 보낼 수 있습니다.',
  qrFirst: '먼저 요청을 보낸 뒤 관리자에게 보여 주십시오.',
  oldWords: /기기 번호|고유 코드|이 폰의 번호/,
};
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const hang = () => new Promise(() => {});

async function open(browser, opt) {
  const S = Object.assign({ admit: 'blocked', code: 'not_approved', adExp: 0, req: null, log: null, netDown: false, authHang: false, putMode: 'ok', tokFail: false, reqFail: false, logFail: false, lib: 'ok', w: 390, h: 844, ls: {}, perm: 'granted', gets: {}, puts: [] }, opt);
  const ctx = await browser.newContext({ viewport: { width: S.w, height: S.h }, hasTouch: true, isMobile: true, timezoneId: 'Asia/Seoul', locale: 'ko-KR', serviceWorkers: 'block' });
  const json = (route, o, status = 200) => route.fulfill({ status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' }, body: JSON.stringify(o) });
  await ctx.route(/^https?:/, async (route) => {
    try {
      const req = route.request(), u = new URL(req.url());
      if (req.method() === 'OPTIONS') return await json(route, {});
      if (u.hostname === 'greenmarine26.github.io') {
        const name = decodeURIComponent(u.pathname.replace('/greenmarinetally/', '')) || 'cone.html';
        if (name === 'cone-usereq.js' && S.lib === 'fail') return await route.fulfill({ status: 404, body: '' });
        if (name === 'cone-usereq.js' && S.lib === 'hang') return await hang();
        const f = path.join(ROOT, 'public', name);
        if (!fs.existsSync(f)) return await route.fulfill({ status: 404, body: '' });
        const ct = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.png': 'image/png', '.json': 'application/json' }[path.extname(f)] || 'application/octet-stream';
        return await route.fulfill({ status: 200, contentType: ct, body: fs.readFileSync(f) });
      }
      if (u.hostname === 'identitytoolkit.googleapis.com' || u.hostname === 'securetoken.googleapis.com') {
        if (S.authHang) await hang();
        if (S.netDown) return await route.abort();
        const t = 'x.' + b64({ exp: Math.floor(NOW / 1000) + 86400 * 30, user_id: UID }) + '.y';
        return await json(route, { idToken: t, id_token: t, refreshToken: 'r', refresh_token: 'r', localId: UID, user_id: UID });
      }
      if (u.pathname.endsWith('/admit')) {
        if (S.netDown || S.admit === 'down') return await route.abort();
        //  3.19: 알림을 허락한 폰이 번호를 맞추는 부탁(kind note) — 새 창구처럼 답한다(사용 요청·허가 판정과 따로)
        const b = JSON.parse(req.postData() || '{}');
        if (b.op === 'ask' && b.kind === 'note') { if (S.req && b.tok) S.req.push = { tok: b.tok, at: NOW }; return await json(route, { ok: true, kind: 'note', at: NOW }); }
        if (S.admit === 'ok') return await json(route, { ok: true, admitted: true, uid: UID, exp: S.adExp });
        return await json(route, { ok: true, admitted: false, uid: UID, code: S.code, why: S.code });
      }
      if (u.hostname.endsWith('firebasedatabase.app')) {
        if (S.netDown) return await route.abort();
        const p = decodeURIComponent(u.pathname.replace(/\.json$/, '')).replace(/^\//, '');
        const m = req.method();
        if (p === `db_req/cone/${UID}`) {
          if (m === 'GET') { S.gets.req = (S.gets.req || 0) + 1; if (S.reqFail) return await json(route, { error: 'x' }, 500); return await json(route, S.req); }
          S.puts.push({ p, body: req.postData() });
          if (S.putMode === 'hang') await hang();
          if (S.putMode === 'abort') return await route.abort();
          if (S.putMode === '500') return await json(route, { error: 'Internal' }, 500);
          if (S.putMode === 'slow') await sleep(2500);
          S.req = JSON.parse(req.postData()); S.req.at = S.req.at && S.req.at['.sv'] ? await page.evaluate(() => Date.now()) : S.req.at; return await json(route, S.req);
        }
        if (p === `db_req/cone/${UID}/tok`) { if (m === 'GET') return await json(route, S.req && S.req.tok); if (S.tokFail) return await json(route, { error: 'x' }, 401); if (S.req) S.req.tok = JSON.parse(req.postData()); return await json(route, JSON.parse(req.postData())); }
        if (p === `db_req_log/${UID}` && m === 'GET') { S.gets.log = (S.gets.log || 0) + 1; if (S.logFail) return await json(route, { error: 'x' }, 500); return await json(route, typeof S.log === 'function' ? S.log(S.gets.log) : S.log); }
        if (m !== 'GET') return await json(route, { name: 'x' });
        return await json(route, null);
      }
      return await route.abort();
    } catch (e) { try { await route.abort(); } catch (e2) { /* 닫힌 화면 */ } }
  });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.addInitScript(({ ls, perm, tok }) => {
    try { if (!sessionStorage.getItem('__seed')) { localStorage.clear(); for (const [k, v] of Object.entries(ls)) localStorage.setItem(k, v); sessionStorage.setItem('__seed', '1'); } } catch (e) { /* 막힌 저장 */ }
    window.Notification = { permission: perm, requestPermission: () => Promise.resolve(perm) };
    window.ConePush = { token: () => Promise.resolve(tok) };
  }, { ls: Object.assign({ tallyAccessDev: DEV }, S.ls), perm: S.perm, tok: 't'.repeat(60) });
  await page.clock.install({ time: NOW });
  await page.goto('https://greenmarine26.github.io/greenmarinetally/cone.html', { waitUntil: 'load' });
  return { S, ctx, page, errs };
}

//  화면에서 재는 손
const gate = (p) => p.evaluate(() => { const b = document.getElementById('coneGate'); return b ? { gate: b.getAttribute('data-gate'), view: b.getAttribute('data-req-view') } : null; });
const seen = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return ''; return e.textContent.trim(); }, sel);
const shown = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return !!(e && e.getClientRects().length); }, sel);
const all = (p) => p.evaluate(() => (document.getElementById('coneGate') || {}).innerText || '');
//  굴리지 않고 보이는가 — 맨 위에서 잰 아래끝이 화면 안
const first = (p, sel) => p.evaluate((s) => { const b = document.getElementById('coneGate'), e = document.querySelector(s); if (!b || !e || !e.getClientRects().length) return { miss: s }; b.scrollTop = 0; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: window.innerHeight, ok: r.top >= 0 && r.bottom <= window.innerHeight && r.right <= window.innerWidth + 0.5 && r.left >= -0.5 }; }, sel);
const wide = (p) => p.evaluate(() => { const b = document.getElementById('coneGate'); return b.scrollWidth <= b.clientWidth + 1; });
const wait = (p, sel, ms = 15000) => p.waitForSelector(sel, { timeout: ms }).then(() => true, () => false);
//  가짜 시계를 앞으로 — 한 걸음마다 진짜 시간을 조금 주어 요청이 돌아오게 한다
async function forward(p, ms, step = 15000) { for (let t = 0; t < ms; t += step) { await p.clock.runFor(Math.min(step, ms - t)); await sleep(25); } await sleep(300); }
const shot = async (p, name) => { if (SHOTS) { await p.evaluate(() => { const b = document.getElementById('coneGate'); if (b) b.scrollTop = 0; }); await p.screenshot({ path: path.join(SHOTS, name + '.png') }); } };
const visible = (p) => p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
const ready = (p) => wait(p, '#coneGate[data-req-view=form], #coneGate[data-req-view=sent], #coneGate[data-req-view=no]');
const revokedReq = { app: 'cone', at: SENT_AT, st: 'revoked', memo: '2호기 콘 작업자입니다' };
const okExp = { app: 'cone', at: SENT_AT, st: 'ok', exp: NOW - 1000 };
const dLine = (why, memo, at) => ({ d1: { t: 'done', app: 'cone', act: 'revoke', why, reqAt: SENT_AT, at: at || NOW - 60000, memo } });
const SIZES = [[390, 844], [360, 640]];

(async () => {
  console.log('ConeOne 3.14 승인 전 화면');
  const browser = await pw.chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), args: ['--no-sandbox'] });
  let t = null;
  const run = async (name, f) => { console.log(name); try { await f(); } catch (e) { ok(name + ' — 끝까지 돈다', false, String((e && e.message) || e).slice(0, 400)); } if (t) { ok(name + ' — 화면 오류 없음', t.errs.length === 0, t.errs); await t.ctx.close().catch(() => {}); t = null; } };
  const go = async (o) => { t = await open(browser, o); return t.page; };

  for (const [w, h] of SIZES) {
    const tag = `${w}x${h}`;
    await run(`[${tag}] 확인하는 중 → 10초 끊김 (G1·G2·G23)`, async () => {
      const p = await go({ w, h, authHang: true });
      await wait(p, '#coneGate[data-gate=check]');
      ok('G1 «이용 허가를 확인하고 있습니다»', /이용 허가를 확인하고 있습니다/.test(await all(p)));
      await shot(p, `${tag}_01_확인중`);
      await forward(p, 9000, 3000);
      ok('G1 9초까지는 그대로', (await gate(p)).gate === 'check', await gate(p));
      await forward(p, 2000, 1000);
      ok('G1·G2 10초가 지나면 끊김 화면', (await gate(p)).gate === 'neterr', await gate(p));
      ok('G2 까닭 글과 [다시 확인]이 첫 화면에', /확인하지 못했습니다/.test(await all(p)) && (await first(p, '#coneGateRetry')).ok, await first(p, '#coneGateRetry'));
      ok('G6 끊김 화면에도 기기인식번호 한 곳', /기기인식번호/.test(await all(p)) && await seen(p, '#coneGateDev') === 'qq11 zzzz 22zz' && !T.oldWords.test(await all(p)), await all(p));
      await shot(p, `${tag}_02_끊김`);
      t.S.authHang = false;
      await p.click('#coneGateRetry');
      ok('[다시 확인] → 신호가 돌아오면 요청서', await ready(p) && (await gate(p)).view === 'form', await gate(p));
    });

    await run(`[${tag}] 처음 폰 (G3·G5·G6·G7·G9·G11·G21·G22·G23)`, async () => {
      const p = await go({ w, h });
      await ready(p);
      ok('머리 «콘앱 사용 요청»과 그림 글', await seen(p, '[data-cone-title]') === '콘앱 사용 요청' && await seen(p, '[data-cone-lead]') === '어떻게 쓰실지 고르고 요청을 보내 주세요.', [await seen(p, '[data-cone-title]'), await seen(p, '[data-cone-lead]')]);
      ok('G5 자물쇠 28px', await p.evaluate(() => { const s = document.querySelector('[data-cone-lock]'); return !!s && Math.round(s.getBoundingClientRect().height) === 28; }));
      ok('G6 «이 폰의 기기인식번호» 한 곳', /이 폰의 기기인식번호/.test(await all(p)) && await p.evaluate(() => document.querySelectorAll('#coneGateDev').length) === 1 && await seen(p, '#coneGateDev') === 'qq11 zzzz 22zz');
      ok('G7 약속 표시 칸', await shown(p, '[data-usereq-promise]') && (await all(p)).includes(T.promise));
      ok('G3 18시간 — 첫 화면은 «일반» 칸에, 노란 칸은 없다(그림 ConeBlockedNew)', (await seen(p, '[data-cone-mode=general]')).includes('18시간') && !(await shown(p, '[data-cone-notice]')), await seen(p, '[data-cone-mode=general]'));
      ok('단추가 첫 화면에', (await first(p, '[data-usereq-send]')).ok, await first(p, '[data-usereq-send]'));
      ok('G23 요청서를 쓰는 중에는 [다시 확인] 없음', !(await shown(p, '#coneGateRetry')) && !(await shown(p, '[data-usereq-recheck]')));
      ok('G9 하고 싶은 말은 눌러야 펴진다', !(await shown(p, '[data-usereq-memo]')) && await seen(p, '[data-usereq-memoopen]') === '하고 싶은 말, 언제까지 쓸지 적기');
      ok('안내·QR 은 접혀 있다', !(await shown(p, '#coneWhy')) && !(await shown(p, '#coneQrBox')));
      ok('두 단추 [왜 승인을 받나요] [QR 보여 주기]가 첫 화면에', (await first(p, '[data-cone-whybtn]')).ok && (await first(p, '[data-cone-qrbtn]')).ok, [await first(p, '[data-cone-whybtn]'), await first(p, '[data-cone-qrbtn]')]);
      ok('가로로 안 넘친다', await wide(p));
      ok('22 옛 낱말 없음', !T.oldWords.test(await p.evaluate(() => document.getElementById('coneGate').textContent)));
      await shot(p, `${tag}_03_처음`);
      await p.click('[data-usereq-send]', { force: true }); await sleep(200);
      ok('G11 표시 없이 누르면 단추 아래 까닭 · 보내지 않음', await seen(p, '[data-usereq-err]') === T.need && t.S.puts.length === 0 && await p.evaluate(() => document.querySelector('[data-usereq-err]').getBoundingClientRect().top >= document.querySelector('[data-usereq-send]').getBoundingClientRect().bottom), await seen(p, '[data-usereq-err]'));
      await shot(p, `${tag}_04_표시없이누름`);
      await p.click('[data-usereq-memoopen]');
      ok('G9 누르면 칸이 펴지고 200자', await shown(p, '[data-usereq-memo]') && await p.getAttribute('[data-usereq-memo]', 'maxlength') === '200');
      await p.click('[data-cone-whybtn]');
      const why = await seen(p, '#coneWhy');
      ok('G3·G21 [왜 승인을 받나요] — 네 줄 전부와 이용 안내', await shown(p, '#coneWhy') && why.includes('콘앱 사용 방식이 바뀌었습니다.') && why.includes('12월 14일 밤') && why.includes(T.day18) && why.includes('불편을 드려 죄송합니다. 아래 신청서를') && why.includes('양해를 부탁드립니다') && why.includes('이 폰은 지금 콘앱을 쓸 수 없습니다'), why);
      await p.click('[data-cone-qrbtn]');
      ok('G22 [QR 보여 주기] — QR 과 «먼저 요청을 보낸 뒤»', await shown(p, '#coneGateQr svg') && (await seen(p, '#coneQrBox')).includes(T.qrFirst), await seen(p, '#coneQrBox'));
      ok('가로로 안 넘친다(펼친 뒤)', await wide(p));
      if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `${tag}_18_안내와QR펼침.png`), fullPage: true });
      await p.click('[data-cone-qrbtn]');
      ok('다시 누르면 접힌다', !(await shown(p, '#coneQrBox')));
    });

    await run(`[${tag}] 보내는 중 → 보낸 뒤 → 저절로 열림 (G10·G14·G15·G16·G17)`, async () => {
      const p = await go({ w, h, putMode: 'slow' });
      await ready(p);
      await p.click('[data-usereq-promise]');
      await p.click('[data-usereq-send]');
      ok('G10 «보내는 중…»', await seen(p, '[data-usereq-send]') === '보내는 중…', await seen(p, '[data-usereq-send]'));
      await p.evaluate(() => { const b = document.querySelector('[data-usereq-send]'); if (b) b.click(); });
      await shot(p, `${tag}_05_보내는중`);
      ok('보낸 뒤 화면', await wait(p, '[data-usereq-sent]'));
      ok('두 번 눌러도 한 번만 보낸다', t.S.puts.length === 1, t.S.puts.length);
      const s = await seen(p, '[data-usereq-sent]');
      ok('G14 «보냈습니다» · «요청은 한 번이면 됩니다»', s.includes(T.sent) && s.includes(T.sentSub), s);
      await wait(p, '[data-usereq-notify]');
      ok('G17 알림 줄은 지금 그대로(🔔) · «울리지는 않습니다» 없음', /🔔 결과를 이 폰으로 알려 드립니다\./.test(await seen(p, '[data-usereq-notify]')) && !/울리지는/.test(await p.evaluate(() => document.getElementById('coneGate').textContent)), await seen(p, '[data-usereq-notify]'));
      ok('G16 [다시 확인]은 보낸 모습에 늘', (await first(p, '[data-usereq-recheck]')).ok, await first(p, '[data-usereq-recheck]'));
      await shot(p, `${tag}_06_보낸뒤`);
      let g0 = t.S.gets.req; await visible(p); await sleep(700);
      ok('G15 폰을 다시 켜면 바로 한 번 묻는다', t.S.gets.req === g0 + 1, [g0, t.S.gets.req]);
      g0 = t.S.gets.req; await forward(p, 16000, 1000);
      ok('G15 15초마다 묻는 간격은 그대로', t.S.gets.req === g0 + 1, [g0, t.S.gets.req]);
      t.S.netDown = true; await p.click('[data-usereq-recheck]');
      ok('[다시 확인]이 끊기면 알린다(보낸 모습은 그대로)', await wait(p, '[data-usereq-askfail]') && (await gate(p)).view === 'sent', await gate(p));
      await shot(p, `${tag}_07_다시확인_끊김`);
      t.S.netDown = false; await p.click('[data-usereq-recheck]'); await sleep(900);
      ok('신호가 돌아오면 그 줄이 걷힌다', !(await shown(p, '[data-usereq-askfail]')));
      t.S.admit = 'ok'; await forward(p, 30000, 5000);
      ok('G15 승인되면 저절로 콘앱으로', (await gate(p)) === null, await gate(p));
    });

    await run(`[${tag}] 알림을 못 받는 폰 (G17)`, async () => {
      const p = await go({ w, h, perm: 'denied' });
      await ready(p); await p.click('[data-usereq-promise]'); await p.click('[data-usereq-send]');
      await wait(p, '[data-usereq-notify=off]');
      ok('G17 🔕 줄은 지금 그대로', /🔕 이 폰은 알림을 받을 수 없습니다/.test(await seen(p, '[data-usereq-notify]')), await seen(p, '[data-usereq-notify]'));
    });

    for (const [mode, label] of [['abort', '끊김'], ['500', '서버 오류'], ['hang', '답 없음(시간 초과)']]) {
      await run(`[${tag}] 보내기 실패 — ${label} (G12)`, async () => {
        const p = await go({ w, h, putMode: mode });
        await ready(p); await p.click('[data-usereq-promise]'); await p.click('[data-usereq-send]');
        if (mode === 'hang') await forward(p, 12000, 1000);
        ok('까닭 글이 뜬다', await wait(p, '[data-usereq-err]'));
        const e = await seen(p, '[data-usereq-err]');
        ok('G12 같은 말을 되풀이하지 않고 까닭은 한 벌(useReqSendFailText · 5.73-01)', mode === '500' ? e === '요청을 보내지 못했습니다 — 저장 실패 HTTP 500' : e === T.fail && !/[A-Za-z]/.test(e), e);
        ok('보낸 모습이 아니고 다시 누를 수 있다', (await gate(p)).view === 'form' && await seen(p, '[data-usereq-send]') === '사용 요청하기' && (await first(p, '[data-usereq-send]')).ok, [await gate(p), await seen(p, '[data-usereq-send]')]);
        if (mode === 'abort') await shot(p, `${tag}_08_보내기실패`);
        t.S.putMode = 'ok'; await p.click('[data-usereq-send]');
        ok('다시 누르면 보내진다', await wait(p, '[data-usereq-sent]') && !(await shown(p, '[data-usereq-err]')));
      });
    }

    await run(`[${tag}] 묻기를 멈춘 뒤 (G16)`, async () => {
      const p = await go({ w, h, req: { app: 'cone', at: NOW - 1000, st: 'wait' } });
      await wait(p, '[data-usereq-sent]');
      ok('다시 열어도 보낸 모습', (await gate(p)).view === 'sent');
      await forward(p, 45 * 60e3, 15000);
      const g0 = t.S.gets.req; await forward(p, 5 * 60e3, 30000);
      ok('70번 물은 뒤에는 묻지 않는다', t.S.gets.req === g0 && g0 >= 70 && g0 <= 73, [g0, t.S.gets.req]);
      ok('[다시 확인]이 첫 화면에', (await first(p, '[data-usereq-recheck]')).ok);
      await shot(p, `${tag}_09_묻기멈춤`);
      await visible(p); await sleep(700);
      ok('G15 멈춘 뒤에도 폰을 켜면 한 번 묻는다', t.S.gets.req === g0 + 1, [g0, t.S.gets.req]);
      t.S.admit = 'ok'; await p.click('[data-usereq-recheck]'); await sleep(1500);
      ok('[다시 확인] → 열림', (await gate(p)) === null, await gate(p));
    });

    await run(`[${tag}] 거부 (G18·G19·G7)`, async () => {
      const p = await go({ w, h, code: 'expired', req: { app: 'cone', at: SENT_AT, st: 'no' } });
      await wait(p, '[data-usereq-no]');
      const s = await seen(p, '[data-usereq-no]');
      ok('G18 거부 글(요금 때문에 인원) · useReq 글자', s.includes(T.noHead) && s.includes(T.noBody) && /자료 사용 요금/.test(s), s);
      ok('G19 [다시 요청서 쓰기]가 큰 단추로 첫 화면에', await seen(p, '[data-usereq-again]') === '다시 요청서 쓰기' && (await first(p, '[data-usereq-again]')).ok && await p.evaluate(() => document.querySelector('[data-usereq-again]').getBoundingClientRect().height >= 56));
      ok('거부 화면 머리는 «18시간이 지나»가 아니다', await seen(p, '[data-cone-title]') === '콘앱 사용 요청', await seen(p, '[data-cone-title]'));
      await shot(p, `${tag}_10_거부`);
      await p.click('[data-usereq-again]');
      ok('G7 거부된 뒤에는 약속 표시를 다시(18시간 지난 폰이어도)', await shown(p, '[data-usereq-promise]') && !(await p.isChecked('[data-usereq-promise]')) && await seen(p, '[data-usereq-send]') === '사용 요청하기');
      await p.click('[data-usereq-send]', { force: true }); await sleep(200);
      ok('표시 없이는 안 보낸다', t.S.puts.length === 0 && await seen(p, '[data-usereq-err]') === T.need);
      await p.click('[data-usereq-promise]'); await p.click('[data-usereq-send]');
      ok('표시하면 보낸다', await wait(p, '[data-usereq-sent]'));
    });

    await run(`[${tag}] 18시간 지난 폰 — 한 번에 다시 요청 (G4·G8)`, async () => {
      const p = await go({ w, h, code: 'expired', req: okExp });
      await ready(p);
      ok('G4 «시간이 지나 닫혔습니다» + 실제 닫힌 때', await seen(p, '[data-cone-title]') === '시간이 지나 닫혔습니다' && /^(\d+월 \d+일 )?\d\d:\d\d에 닫혔습니다\. 한 번 누르면 다시 요청합니다\.$/.test(await seen(p, '[data-cone-lead]')), [await seen(p, '[data-cone-title]'), await seen(p, '[data-cone-lead]')]);
      ok('G8 «전에 하신 약속» 한 줄 · 표시 칸 없음', await seen(p, '[data-cone-promised]') === `전에 하신 약속: ${T.promise}.` && !(await shown(p, '[data-usereq-promise]')), await seen(p, '[data-cone-promised]'));
      ok('단추 «다시 요청하기»가 첫 화면에', await seen(p, '[data-usereq-send]') === '다시 요청하기' && (await first(p, '[data-usereq-send]')).ok);
      ok('G9 다시 요청할 때도 하고 싶은 말(펴진 칸 · 그림 ConeExpiredNew)', await shown(p, '[data-usereq-memo]'));
      await p.click('[data-cone-whybtn]');
      ok('G4 네 줄의 첫 줄도 바뀐다', (await seen(p, '#coneWhy')).includes('에 닫혔습니다.') && !(await seen(p, '#coneWhy')).includes('사용 승인 시간(18시간)'));
      await p.click('[data-cone-whybtn]');
      await shot(p, `${tag}_11_18시간`);
      await p.click('[data-usereq-send]');
      ok('한 번 눌러 보낸다', await wait(p, '[data-usereq-sent]') && t.S.puts.length === 1, t.S.puts);
    });

    await run(`[${tag}] 그냥 막힘 (G7)`, async () => {
      const p = await go({ w, h, req: revokedReq, log: dLine('', '2호기 콘 작업자입니다') });
      await ready(p); await sleep(500);
      ok('처음 모습(약속 표시) · 까닭 칸 없음', await shown(p, '[data-usereq-promise]') && !(await shown(p, '[data-usereq-cut]')) && await seen(p, '[data-cone-title]') === '콘앱 사용 요청');
      await shot(p, `${tag}_12_그냥막힘`);
    });

    await run(`[${tag}] 약속 위반으로 막힘 (G20)`, async () => {
      const p = await go({ w, h, req: revokedReq, log: dLine('promise', '2호기 콘 작업자입니다') });
      await ready(p);
      ok('G20 까닭 칸이 뜬다', await wait(p, '[data-usereq-cut]', 4000));
      const s = await seen(p, '[data-usereq-cut]');
      ok('G20 «약속 위반으로 막았습니다» + 그때 요청서(보낸 때·남긴 말)', s.includes('약속 위반으로 막았습니다.') && s.includes('12-25 05:33') && s.includes('2호기 콘 작업자입니다'), s);
      ok('G20 맨 위 한 칸 · 표시 다시 · 단추는 첫 화면', await p.evaluate(() => document.querySelector('[data-usereq-cut]').getBoundingClientRect().bottom <= document.querySelector('[data-cone-title]').getBoundingClientRect().top + 1) && await shown(p, '[data-usereq-promise]') && (await first(p, '[data-usereq-send]')).ok, await first(p, '[data-usereq-send]'));
      await shot(p, `${tag}_13_약속위반`);
      await p.click('[data-usereq-promise]'); await p.click('[data-usereq-send]');
      ok('새 요청을 보내면 까닭 칸을 걷는다', await wait(p, '[data-usereq-sent]') && !(await shown(p, '[data-usereq-cut]')));
    });
  }

  await run('18시간 지난 폰인데 요청 칸을 못 읽음 · 거둔 칸', async () => {
    const p = await go({ code: 'expired', reqFail: true });
    await ready(p);
    ok('G13 «못 읽었습니다 … 지금 써서 보낼 수 있습니다»', await seen(p, '[data-usereq-readerr]') === T.readFail, await seen(p, '[data-usereq-readerr]'));
    ok('거부인지 모르니 약속 표시를 받는다', await shown(p, '[data-usereq-promise]'));
    await shot(p, '390x844_14_읽기실패');
    await p.click('[data-usereq-promise]'); await p.click('[data-usereq-send]'); await sleep(1500);
    ok('읽기가 안 되어도 쓰기는 나간다', t.S.puts.length === 1, t.S.puts);
    await t.ctx.close(); t = null;
    const q = await go({ code: 'expired', req: revokedReq, log: dLine('', '') });
    await ready(q);
    ok('거둔 칸이면 창구가 expired 여도 약속 표시', await shown(q, '[data-usereq-promise]') && await seen(q, '[data-usereq-send]') === '사용 요청하기');
  });

  await run('까닭 — 늦게 옴 · 끝내 없음 · 읽기 실패 · 앱이 붙인 말', async () => {
    let p = await go({ req: revokedReq, log: (k) => (k < 3 ? null : dLine('promise', '[자동] 앱이 붙인 말')) });
    await ready(p); await sleep(500);
    ok('처음에는 없다', !(await shown(p, '[data-usereq-cut]')));
    await p.click('[data-usereq-memoopen]'); await p.fill('[data-usereq-memo]', '적는 중'); await p.focus('[data-usereq-memo]');
    await forward(p, 31000, 1000);
    ok('다시 읽어 뜬다(15초마다)', await wait(p, '[data-usereq-cut]', 3000), t.S.gets);
    ok('쓰던 글과 커서는 그대로', await p.inputValue('[data-usereq-memo]') === '적는 중' && await p.evaluate(() => document.activeElement === document.querySelector('[data-usereq-memo]')));
    ok('[자동] 표시는 본인 말이 아니라 뺀다', !(await seen(p, '[data-usereq-cut]')).includes('[자동]'));
    await t.ctx.close(); t = null;
    p = await go({ req: revokedReq, log: null });
    await ready(p); await forward(p, 3 * 60e3, 5000);
    ok('검수앱 화면처럼 네 번만 읽는다', t.S.gets.log === 4, t.S.gets);
    await t.ctx.close(); t = null;
    p = await go({ req: revokedReq, logFail: true });
    await ready(p); await forward(p, 3 * 60e3, 5000);
    ok('읽기 실패도 네 번까지 · 요청서는 쓸 수 있다', t.S.gets.log === 4 && await shown(p, '[data-usereq-send]') && !(await shown(p, '[data-usereq-cut]')), t.S.gets);
  });

  await run('쓰는 도중 만료 (G24)', async () => {
    const p = await go({ admit: 'ok', adExp: NOW + 60000, ls: { coneAllowOk: DEV, cone_seen_intro: '1' } });
    await sleep(2000);
    ok('승인된 폰은 문 없이', (await gate(p)) === null, await gate(p));
    t.S.admit = 'blocked'; t.S.code = 'expired'; t.S.req = { app: 'cone', at: SENT_AT, st: 'ok', exp: NOW + 60000 };
    await forward(p, 70000, 5000);
    ok('G24 만료 시각에 화면이 덮인다', !!(await gate(p)) && (await gate(p)).gate === 'blocked', await gate(p));
    await ready(p);
    ok('G24 «시간이 지나 닫혔습니다» · 한 번에 다시 요청', await seen(p, '[data-cone-title]') === '시간이 지나 닫혔습니다' && await seen(p, '[data-usereq-send]') === '다시 요청하기');
    await shot(p, '390x844_15_쓰는도중만료');
  });

  await run('요청서 부품을 못 받음 · 답이 없음 (G13)', async () => {
    let p = await go({ lib: 'fail' });
    await wait(p, '[data-usereq-libfail]');
    ok('못 받으면 알리고 [다시 확인]', /불러오지 못했습니다/.test(await seen(p, '[data-usereq-libfail]')) && (await first(p, '#coneGateRetry')).ok && await seen(p, '#coneGateDev') === 'qq11 zzzz 22zz');
    await shot(p, '390x844_16_부품실패');
    t.S.lib = 'ok'; await p.click('#coneGateRetry');
    ok('[다시 확인] → 요청서', await ready(p));
    await t.ctx.close(); t = null;
    p = await go({ lib: 'hang' });
    await wait(p, '#coneGate[data-gate=blocked]'); await forward(p, 12000, 1000);
    ok('답이 없으면 10초 뒤 같은 알림', await shown(p, '[data-usereq-libfail]') && await shown(p, '#coneGateRetry'));
  });

  await run('알림 주소를 못 붙임', async () => {
    const p = await go({ tokFail: true });
    await ready(p); await p.click('[data-usereq-promise]'); await p.click('[data-usereq-send]');
    await wait(p, '[data-usereq-notify=off]');
    ok('요청은 보냈고 «받을 수 없습니다»', await shown(p, '[data-usereq-sent]') && /🔕/.test(await seen(p, '[data-usereq-notify]')));
  });

  await run('밝은 화면', async () => {
    for (const [w, h] of SIZES) {
      const p = await go({ w, h, code: 'expired', req: okExp, ls: { master_brightness_v1: '4', master_skin_v1: '2' } });
      await ready(p);
      const c = await p.evaluate(() => {
        const lum = (s) => { const m = s.match(/[\d.]+/g).map(Number); const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
        const bg = (e) => { for (; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (!/rgba\(.*, 0\)$/.test(c)) return c; } return 'rgb(0,0,0)'; };
        return ['[data-cone-title]', '[data-cone-lead]', '#coneGateDev', '[data-cone-promised]', '[data-usereq-send]', '[data-cone-whybtn]', '[data-cone-other]'].map((s) => { const e = document.querySelector(s); const a = lum(getComputedStyle(e).color), b = lum(bg(e)); return [s, Math.round((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) * 10) / 10]; });
      });
      ok(`밝은 화면 ${w} — 글 대비 4.5 이상`, c.every((x) => x[1] >= 4.5), c);
      await shot(p, `${w}x${h}_17_밝은화면`);
      await t.ctx.close(); t = null;
    }
  });

  await browser.close();
  console.log(`\n${bad ? '✗' : '✓'} ConeOne 3.14 승인 전 화면 연막검사 — ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('✗ 연막검사 실행 실패', e); process.exit(1); });
