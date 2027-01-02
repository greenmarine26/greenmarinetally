// 새 화면에서 돌아오는 길 연막 — 새 화면 다섯(홈 · 돌아오기와 찾기 · X-RAY · 검수원 작업 · 수석 상황판)을 하나씩 일부러 멈추게 하고 오류 화면의 [지금 화면으로 돌아가기]로 지금 화면이 열리는지 본다.
//   실행 — node tools/smoke_screenback577.cjs [repoRoot]. 크로뮴 · firebase 는 메모리 스텁, 바깥 요청은 막는다.
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
const fs = require('fs');
const os = require('os');
const path = require('path');
const ROOT = path.resolve(process.argv[2] || process.cwd());
let pw; try { pw = require(path.join(ROOT, 'node_modules/playwright')); } catch (e) { pw = require('playwright'); }
const esbuild = require(path.join(ROOT, 'node_modules/esbuild'));
const CHROME = ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome', '/opt/pw-browsers/chromium/chrome-linux/chrome'].find((p) => fs.existsSync(p));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'sback-'));
let n = 0, bad = 0;
const ok = (c, m, extra) => { n++; if (c) console.log('  ✓ ' + m); else { bad++; console.log('  ✗ ' + m + (extra === undefined ? '' : ' → ' + String(extra).slice(0, 400))); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const F = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/chief424_board.json'), 'utf8'));
const KEY = Object.keys(F.voyages).find((k) => Object.keys(F.voyages[k].discharge?.ediContainers || {}).length > 5);

const ENTRY = `
import React from 'react';
import { createRoot } from 'react-dom/client';
import ErrorBoundary from './src/components/ErrorBoundary.jsx';
import Header from './src/components/Header.jsx';
import HomePage from './src/pages/HomePage.jsx';
import VoyagePage from './src/pages/VoyagePage.jsx';
import ChiefDashboard from './src/pages/ChiefDashboard.jsx';
import OwnerPage from './src/pages/OwnerPage.jsx';
import { OWNER_NAME } from './src/adminGuard.js';
import { APP_VERSION } from './src/utils.js';
import { setLiveLogin } from './src/updateResume.js';
const no = () => {};
window.__mount = (d) => {
  const page = sessionStorage.getItem('__page'), k = d.key, voyages = d.voyages, inspector = '김성일';
  sessionStorage.setItem('__loads', String(Number(sessionStorage.getItem('__loads') || 0) + 1));
  setLiveLogin('홍길동');   // 로그인해 있는 상태 — 진짜 App 의 갈래는 아래 «로그인해 있는 사람만» 에서 본다
  const el = page === 'owner' ? <OwnerPage inspector={OWNER_NAME} voyages={voyages} onGoHome={no} />
    : page === 'home' ? <HomePage voyages={voyages} inspectors={{}} inspector={inspector} onOpenVoyage={no} onOpenChiefDashboard={no} />
    : page === 'board' ? <><Header version={APP_VERSION} inspector={inspector} online route={{ name: 'chief' }} voyages={voyages} workChoice={{ mode: 'work', voyageKey: k }} onGoHome={no} onChangeInspector={no} onLogout={no} />
        <ChiefDashboard voyages={voyages} inspectors={{}} inspector={inspector} collectorHb={d.hb} pilotForecast={{}} portMisData={{}} onOpenVoyage={no} onGoHome={no} onMirPlan={no} onOpenGlobalSearch={no} /></>
    : <VoyagePage voyageKey={k} voyage={{ key: k, ...voyages[k] }} inspector="홍길동" inspectors={{}} onGoHome={no} onModeChange={no} initModeOverride="discharge" />;
  createRoot(document.getElementById('root')).render(<ErrorBoundary name="앱 전체" reloadButton>{el}</ErrorBoundary>);
};
`;
//  멈추게 할 새 화면 — 그 화면의 부품 파일을 그리면 죽는 것으로 바꿔 묶는다(지금 화면은 그 파일을 안 쓴다).
const CASES = [
  { name: 'home', label: '항차 홈', page: 'home', file: 'home2/HomePage.jsx' },
  { name: 'find', label: '돌아오기와 찾기', page: 'voyage', file: 'find2/FindHome.jsx', },
  { name: 'xray', label: 'X-RAY 봉인', page: 'voyage', file: 'xray2/Xray2.jsx', steps: [/더보기/, /🔍 X-RAY$/] },
  { name: 'work', label: '검수원 작업', page: 'voyage', file: 'work2/Work2Head.jsx', steps: [/작업 시작/, /^베이뷰 작업/] },
  { name: 'board', label: '수석 상황판(컴)', page: 'board', file: 'board2/Board2.jsx' },
  { name: 'gate', label: '출입 새 장', page: 'owner', file: 'components/GateBoard.jsx' },   // 화면 표(SCREENS) 밖의 칸(gateSwitch)
];
async function bundle(c, css) {
  const stub = path.join(ROOT, 'tools/stub_fbdb_mem.js');
  const plugin = { name: 'crash', setup(b) {
    b.onLoad({ filter: new RegExp('/src/' + c.file.replace(/[./]/g, '\\$&') + '$') }, () => {
      const src = fs.readFileSync(path.join(ROOT, 'src', c.file), 'utf8');
      const names = [...new Set([...src.matchAll(/^export (?:async )?(?:function|const|let) (\w+)/gm)].map((x) => x[1]))];
      return { loader: 'jsx', contents: `const die = () => { throw new Error('일부러 멈춤 ${c.name}'); };\nexport default function Crash() { die(); }\n` + names.map((x) => `export function ${x}() { die(); }`).join('\n') };
    });
  } };
  const out = path.join(TMP, c.name + '.js');
  await esbuild.build({ stdin: { contents: ENTRY, resolveDir: ROOT, loader: 'jsx' }, bundle: true, format: 'iife', outfile: out, jsx: 'automatic', logLevel: 'error', absWorkingDir: ROOT,
    loader: { '.js': 'jsx', '.png': 'dataurl', '.json': 'json', '.css': 'empty', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl' }, external: ['fs', 'path', 'url'], plugins: [plugin],
    define: { global: 'window', 'process.env.NODE_ENV': '"development"', 'import.meta.env': '{}' },
    alias: { 'firebase/app': stub, 'firebase/database': stub, 'firebase/storage': stub, 'pdfjs-dist/build/pdf': path.join(ROOT, 'tools/stub_pdfjs.js') } });
  const data = { key: KEY, voyages: F.voyages, hb: F.collector_heartbeat };
  const html = path.join(TMP, c.name + '.html');
  fs.writeFileSync(html, `<!doctype html><html lang="ko"><head><meta charset="utf-8"><link rel="stylesheet" href="file://${css}"></head><body><div id="root"></div><script src="file://${out}"></script>`
    + `<script>window.__posts=[];window.fetch=(u,o)=>{window.__posts.push(o&&o.body);sessionStorage.setItem('__post',o&&o.body||'');return Promise.resolve({ok:true,json:()=>Promise.resolve(null),text:()=>Promise.resolve('')});};window.__memdb={voyages:${JSON.stringify(F.voyages).replace(/</g, '\\u003c')}};window.__mount(${JSON.stringify(data).replace(/</g, '\\u003c')});</script></body></html>`);
  return html;
}

(async () => {
  const { buildCss } = require('./board2_page.cjs')({ ROOT, TMP, BASE: 'HEAD' });
  const css = buildCss();
  const browser = await pw.chromium.launch({ executablePath: CHROME });
  try {
    for (const c of process.env.SB_ONLY ? [] : CASES) {
      console.log('■ ' + c.label);
      try {
        const html = await bundle(c, css);
        const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
        await ctx.route(/^https?:/, (r) => r.abort());
        const pg = await ctx.newPage(); pg.setDefaultTimeout(5000);
        //  새 화면이 있는 자리까지 누른다(없으면 지나간다 — 오류 화면이 이미 떠 있거나 그 단추가 없는 것).
        const walk = async () => { for (const re of c.steps || []) { const b = pg.locator('button:visible, [role="tab"]:visible').filter({ hasText: re }).first(); if (await b.count() && !(await pg.locator('text=앱 전체 크래시').count())) { await b.click(); await sleep(900); } } };
        const open = async (on) => {
          await pg.goto('file://' + html);
          await pg.evaluate(({ c, on }) => {
            localStorage.clear(); sessionStorage.clear(); sessionStorage.setItem('__page', c.page);
            localStorage.setItem('t1_keep_login', '홍길동'); localStorage.setItem('t1_lastPlace', '{"name":"홍길동"}');
            if (on) localStorage.setItem({ home: 't1_newHome', find: 't1_scr_find', xray: 't1_newXray', work: 't1_scr_work', board: 't1_scr_board', gate: 't1_gateNew' }[c.name], '1');
          }, { c, on });
          await pg.reload(); await sleep(900);
          await walk();
        };
        const keys = () => pg.evaluate(() => ['t1_newHome', 't1_scr_find', 't1_newXray', 't1_scr_work', 't1_scr_board', 't1_gateNew'].filter((k) => localStorage.getItem(k) !== null));
        const body = () => pg.locator('body').innerText();
        await open(true);
        const t = await body();
        ok(/앱 전체 크래시/.test(t) && /일부러 멈춤/.test(t) && (await pg.locator('[data-eb-oldscreen]').count()) === 1, '멈추면 오류 화면에 [지금 화면으로 돌아가기]', t.slice(0, 200));
        const post = await pg.evaluate(() => sessionStorage.getItem('__post'));
        const j = JSON.parse(post || '{}');
        ok(String(j.msg || '').includes(`새 화면: ${c.label}`) && Object.keys(j).sort().join() === 'appVersion,at,comp,kind,msg,q,route,stack,status,where', '오류 신고 글에 켜져 있던 새 화면 이름 · 칸은 그대로', post);
        await pg.locator('[data-eb-oldscreen]').click(); await sleep(1500);
        await walk();   // 같은 길을 다시 — 지금 화면의 그 자리가 열려야 한다
        const after = await body();
        const kept = await pg.evaluate(() => localStorage.getItem('t1_keep_login') === '홍길동' && !!localStorage.getItem('t1_lastPlace'));
        ok(!/크래시/.test(after) && after.length > 100 && !(await keys()).length && kept, '누르면 새 화면이 모두 꺼지고 지금 화면이 열림 · 로그인·저장 자료 그대로', `${await keys()} ${kept} ${after.slice(0, 200)}`);
        await ctx.close();
      } catch (e) { ok(false, c.label + ' — 도중에 멈춤', e.message.split('\n')[0]); }
    }
    console.log('■ 여럿을 켠 채 · 로그인과 보던 자리 · 다시 멈추면 홈 · 공용 PC');
    {
      const html = await bundle({ name: 'all', file: 'components/GateBoard.jsx' }, css);
      const still = await bundle({ name: 'still', file: 'pages/HomePage.jsx' }, css);   // 새 화면을 꺼도 또 멈추는 자리
      const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
      await ctx.route(/^https?:/, (r) => r.abort());
      const pg = await ctx.newPage(); pg.setDefaultTimeout(5000);
      const go = async (file, page, { shared = false } = {}) => {
        await pg.goto('file://' + file);
        await pg.evaluate(({ page, shared }) => {
          localStorage.clear(); sessionStorage.clear(); sessionStorage.setItem('__page', page);
          for (const k of ['t1_newHome', 't1_scr_find', 't1_newXray', 't1_scr_work', 't1_scr_board', 't1_gateNew']) localStorage.setItem(k, '1');
          if (shared) { localStorage.setItem('gmSharedPc', JSON.stringify({ on: 1, name: 'pc', uid: 'u' })); sessionStorage.setItem('master_active_inspector_v1', '홍길동'); }
          else localStorage.setItem('master_active_inspector_v1', '홍길동');
          location.hash = '#/voyage/ABCD_1E';
        }, { page, shared });
        await pg.reload(); await sleep(900);
      };
      const st = () => pg.evaluate(() => ({ on: ['t1_newHome', 't1_scr_find', 't1_newXray', 't1_scr_work', 't1_scr_board', 't1_gateNew'].filter((k) => localStorage.getItem(k) !== null),
        stash: JSON.parse(sessionStorage.getItem('gm_update_resume') || 'null'), hash: location.hash, loads: Number(sessionStorage.getItem('__loads') || 0) }));
      await go(html, 'owner');
      await pg.locator('[data-eb-oldscreen]').click(); await sleep(1500);
      let r = await st();
      ok(!r.on.length, '여섯을 다 켠 채 — 출입 새 장까지 모두 꺼진다', JSON.stringify(r));
      ok(r.stash && r.stash.inspector === '홍길동' && r.stash.hash === '#/voyage/ABCD_1E', '로그인 이름과 보던 자리를 맡겨 두고 다시 연다(updateResume)', JSON.stringify(r));
      await go(still, 'home');
      await pg.locator('[data-eb-oldscreen]').click(); await sleep(3500);
      r = await st();
      ok(r.hash === '#/' && r.stash && r.stash.hash === '#/' && r.loads === 3, '다시 연 뒤에도 멈추면 홈으로 한 번(되풀이 없음)', JSON.stringify(r));
      await go(html, 'owner', { shared: true });
      await pg.locator('[data-eb-oldscreen]').click(); await sleep(1500);
      r = await st();
      ok(!r.on.length && !r.stash, '공용 PC — 이름을 따로 남기지 않는다', JSON.stringify(r));
      await ctx.close();
    }
    console.log('■ 로그인해 있는 사람만 맡긴다 (앱 통째)');
    {
      //  진짜 App 을 그대로 묶는다. 업데이트 안내 자리에 «부르면 죽는» 부품을 둔다 — 어느 화면 · 어느 때든 멈출 수 있다.
      const ent = `import React from 'react'; import { createRoot } from 'react-dom/client'; import App from './src/App.jsx'; import ErrorBoundary from './src/components/ErrorBoundary.jsx';
window.__mount = () => createRoot(document.getElementById('root')).render(<ErrorBoundary name="앱 전체" reloadButton><App/></ErrorBoundary>);`;
      const boom = { name: 'boom', setup(b) { b.onLoad({ filter: /\/src\/components\/UpdatePrompt\.jsx$/ }, () => ({ loader: 'jsx', contents:
        `import { useState, useEffect } from 'react';\nexport default function Boom() { const [, set] = useState(0); useEffect(() => { const h = () => { window.__boom = 1; set(1); }; addEventListener('boom', h); return () => removeEventListener('boom', h); }, []); if (window.__boom || sessionStorage.getItem('__still')) throw new Error('일부러 멈춤 app'); return null; }` })); } };
      const out = path.join(TMP, 'app.js');
      await esbuild.build({ stdin: { contents: ent, resolveDir: ROOT, loader: 'jsx' }, bundle: true, format: 'iife', outfile: out, jsx: 'automatic', logLevel: 'error', absWorkingDir: ROOT,
        loader: { '.js': 'jsx', '.png': 'dataurl', '.json': 'json', '.css': 'empty', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl' }, external: ['fs', 'path', 'url'], plugins: [boom],
        define: { global: 'window', 'process.env.NODE_ENV': '"development"', 'import.meta.env': '{}' },
        alias: { 'firebase/app': path.join(ROOT, 'tools/stub_fbdb_mem.js'), 'firebase/database': path.join(ROOT, 'tools/stub_fbdb_mem.js'), 'firebase/storage': path.join(ROOT, 'tools/stub_fbdb_mem.js'), 'pdfjs-dist/build/pdf': path.join(ROOT, 'tools/stub_pdfjs.js') } });
      const html = path.join(TMP, 'app.html');
      fs.writeFileSync(html, `<!doctype html><html lang="ko"><head><meta charset="utf-8"><link rel="stylesheet" href="file://${css}"></head><body><div id="root"></div><script src="file://${out}"></script><script>window.fetch=()=>Promise.resolve({ok:false,json:()=>Promise.resolve(null),text:()=>Promise.resolve('')});window.__memdb={voyages:{}};window.__mount();</script></body></html>`);
      const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
      await ctx.route(/^https?:/, (r) => r.abort());
      let pg;
      const fresh = async (shared = false) => {
        if (pg) await pg.close();
        pg = await ctx.newPage(); pg.setDefaultTimeout(5000); pg.on('dialog', (d) => d.accept());
        await pg.goto('file://' + html);
        await pg.evaluate((shared) => {
          localStorage.clear(); sessionStorage.clear();
          for (const k of ['t1_newHome', 't1_scr_find', 't1_newXray', 't1_scr_work', 't1_scr_board', 't1_gateNew']) localStorage.setItem(k, '1');
          localStorage.setItem('master_active_inspector_v1', '김성일');   // 앱을 닫기 전에 남은 앞 사람 이름
          if (shared) { localStorage.setItem('gmSharedPc', JSON.stringify({ on: 1, name: 'pc', uid: 'u' })); sessionStorage.setItem('master_active_inspector_v1', '김성일'); }
          history.replaceState(null, '', '#/login');
        }, shared);
        await pg.reload(); await sleep(900);
      };
      const boomNow = async () => { await pg.evaluate(() => dispatchEvent(new Event('boom'))); await sleep(500); };
      const back = async (ms = 1800) => { await pg.locator('[data-eb-oldscreen]').click(); await sleep(ms); };
      const st = () => pg.evaluate(() => ({ hash: location.hash, stash: sessionStorage.getItem('gm_update_resume'), crash: /앱 전체 크래시/.test(document.body.innerText), pick: /작업자를 선택해주세요/.test(document.body.innerText) }));
      //  로그인해 있는지는 다시 연 뒤의 주소와 로그아웃 단추로 본다.
      const inApp = () => pg.evaluate(() => !location.hash.startsWith('#/login'));
      const atLogin = async (m) => { const r = await st(); ok(!r.crash && r.hash === '#/login' && !r.stash && r.pick, m, JSON.stringify(r)); };
      const pick = async (name) => {   // 이름 직접 입력 → [선택] → [… 님으로 시작]
        await pg.locator('input[placeholder]:visible').last().fill(name);
        await pg.locator('button:visible').filter({ hasText: /^선택$/ }).first().click(); await sleep(300);
        await pg.locator('button:visible').filter({ hasText: '님으로 시작' }).first().click(); await sleep(900);
      };
      //  로그인은 App 의 «업데이트 새로 고침 되살리기» 길로 — 비밀번호 설정 없이 handleSelectInspector 를 그대로 탄다.
      const login = async (name) => {
        await pg.evaluate((name) => {   // 오늘 «조회만» 을 골라 둔 기억 + 되살리기 표
          localStorage.setItem('tallyone_work_choice', JSON.stringify({ name, ymd: new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), mode: 'view' }));
          sessionStorage.setItem('gm_update_resume', JSON.stringify({ inspector: name, hash: '', at: Date.now() }));
        }, name);
        await pg.reload(); await sleep(1200);
      };
      const NAME = '최관식';
      const step = async (m, fn) => { try { await fn(); } catch (e) { ok(false, m + ' — 도중에 멈춤', e.message.split('\n').slice(0, 4).join(' ') + ' || ' + (await pg.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 700)); } };
      await step('로그인 화면', async () => { await fresh(); await boomNow(); await back(); await atLogin('로그인 화면에서 멈춘 뒤 — 앞 사람 이름으로 들어가지 않는다'); });
      await step('로그인 뒤', async () => { await fresh(); await login(NAME); ok(await inApp(), '연막이 로그인까지 간다', (await st()).hash + ' ' + (await pg.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 900)); await boomNow(); await back(); ok(await inApp() && !(await st()).crash, '로그인해 있으면 — 다시 열어도 로그인 그대로', JSON.stringify(await st())); });
      const logout = async () => {
        await login(NAME);
        await pg.locator('button[aria-label="메뉴"]:visible').first().dispatchEvent('click'); await sleep(400);   // 머리띠 위를 덮는 것이 있어 눌림 사건을 바로 보낸다
        await pg.locator('button:visible').filter({ hasText: /^\s*로그아웃\s*$/ }).first().dispatchEvent('click'); await sleep(500);
        await pg.locator('button:visible').filter({ hasText: /^로그아웃/ }).last().dispatchEvent('click'); await sleep(1500);
      };
      //  27.01.006: 로그아웃은 확인하자마자 이름·호기를 지우고 주소를 로그인으로 바꾼 뒤 마침 화면을 덮는다(종전 «작별 인사 창» 자리).
      await step('마침 화면', async () => {
        await fresh(); await logout();
        const left = await pg.evaluate(() => ({ hash: location.hash, shown: !!document.querySelector('[data-farewell]'), who: ['master_active_inspector_v1', 'gm_login_inspector', 'gm_login_time', 'gm_equip_no', 'tallyone_work_choice'].filter((k) => localStorage.getItem(k)) }));
        ok(left.shown && left.hash === '#/login' && !left.who.length, '마침 화면이 떠 있는 때 — 이름·호기·배는 벌써 지워졌다', JSON.stringify(left));
        await boomNow(); await back(); await atLogin('로그아웃을 확인한 뒤(마침 화면) 멈춤 — 로그인 화면');
        const kept = await pg.evaluate(() => ['master_active_inspector_v1', 'gm_login_inspector', 'gm_login_time', 'gm_equip_no'].filter((k) => localStorage.getItem(k)));
        ok(!kept.length, '돌아온 뒤에도 앞 사람 것이 되살아나지 않는다', JSON.stringify(kept));
      });
      await step('비밀번호 창', async () => { await fresh(); await pick('김성일'); ok(await pg.locator('input[type="password"]:visible').count() > 0, '비밀번호 창이 선다'); await boomNow(); await back(); await atLogin('비밀번호 창에서 멈춤 — 들어가지 않는다'); });
      await step('자동 로그아웃', async () => {
        await fresh(); await login(NAME);
        await pg.evaluate(() => { const real = Date.now.bind(Date); Date.now = () => real() + 31 * 60e3; document.dispatchEvent(new Event('visibilitychange')); }); await sleep(900);
        ok(!(await inApp()), '30분 자동 로그아웃이 된다', (await st()).hash); await boomNow(); await back(); await atLogin('자동 로그아웃 뒤 멈춤 — 로그인 화면');
      });
      await step('공용 PC', async () => {
        await fresh(true); await boomNow(); await back(); await atLogin('공용 PC · 로그인 화면에서 멈춤 — 로그인 화면');
        await fresh(true); await pg.evaluate(() => sessionStorage.setItem('__still', '1')); await boomNow(); await back(3500);
        const r = await st(); const nm = await pg.evaluate(() => sessionStorage.getItem('master_active_inspector_v1'));
        ok(r.hash === '#/login' && !r.stash, '공용 PC · 다시 열어도 또 멈춤 — 홈으로 보내며 로그인시키지 않는다', JSON.stringify(r) + ' ' + nm);
      });
      await step('로그인 화면에서 거듭 멈춤', async () => { await fresh(); await pg.evaluate(() => sessionStorage.setItem('__still', '1')); await boomNow(); await back(3500); const r = await st(); ok(r.hash === '#/login' && !r.stash, '개인 기기 · 로그인 화면에서 거듭 멈춤 — 주소를 홈으로 바꾸지도 맡기지도 않는다', JSON.stringify(r)); });
      await ctx.close();
    }
    console.log('■ 모두 지금 화면일 때');
    {
      //  지금 화면을 그리다 멈춘 것처럼 — 홈 부품 대신 죽는 것을 홈 자리에 둔 묶음에서 칸을 모두 끄고 연다.
      const off = await bundle({ name: 'off', file: 'pages/HomePage.jsx' }, css);
      const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
      await ctx.route(/^https?:/, (r) => r.abort());
      const pg = await ctx.newPage();
      await pg.goto('file://' + off);
      await pg.evaluate(() => { localStorage.clear(); sessionStorage.clear(); sessionStorage.setItem('__page', 'home'); });
      await pg.reload(); await sleep(700);
      ok(/앱 전체 크래시/.test(await pg.locator('body').innerText()) && (await pg.locator('[data-eb-oldscreen]').count()) === 0, '새 화면이 꺼져 있으면 단추가 없다');
      await ctx.close();
    }
  } finally { await browser.close(); fs.rmSync(TMP, { recursive: true, force: true }); }
  console.log(`\n${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log(e.stack || e); process.exit(1); });
