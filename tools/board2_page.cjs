// 수석 상황판 새 화면 크로뮴 검사 둘(머리 · 숫자판)이 같이 쓰는 묶기 — Header 와 ChiefDashboard 를 App 처럼 세운 한 쪽짜리 페이지와 CSS 를 만든다.
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
module.exports = function board2Page({ ROOT, TMP, BASE }) {
const esbuild = require(path.join(ROOT, 'node_modules', 'esbuild'));
const git = (f) => cp.execFileSync('git', ['show', `${BASE}:${f}`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8 });
const ENTRY = `
import React from 'react';
import { createRoot } from 'react-dom/client';
import Header from './src/components/Header.jsx';
import ChiefDashboard from './src/pages/ChiefDashboard.jsx';
import { APP_VERSION } from './src/utils.js';
import { setActiveWorkChoice } from './src/workChoice.js';
import * as S from './src/staffList.js';
import { setMirDock, setMirOpener } from './src/faceDock.js';   // 미르 칸까지 있는 가장 넓은 머리줄로 잰다
let root = null;
window.__calls = [];
const call = (fn) => () => window.__calls.push(fn);
setMirOpener(call('mir')); setMirDock({ ready: true });
window.__H = { APP_VERSION, S,
  unmount() { if (root) { root.unmount(); root = null; } },
  mount(p) {
    const wc = p.view ? { mode: 'view', offShift: !!p.offShift, shift: 'day' } : { mode: 'work', voyageKey: Object.keys(p.voyages)[0] };
    setActiveWorkChoice(wc);
    const el = <div className="min-h-screen bg-ink-950 text-dim-100">
      <Header version={APP_VERSION} inspector={p.inspector} online={p.online !== false} route={{ name: 'chief' }} voyages={p.voyages} workChoice={wc}
        onChangeWork={call('changeWork')} onSwitchWorker={p.offShift ? call('switchWorker') : null} onChangeInspector={call('changeName')} onGoHome={call('home')}
        onOpenAux={call('aux')} onLogout={call('logout')} onOpenOwner={p.owner ? call('owner') : null} ownerReqCount={p.owner ? 3 : 0} />
      <main className="pb-20" data-app-main="1"><ChiefDashboard voyages={p.voyages} inspectors={p.inspectors} inspector={p.inspector} collectorHb={p.hb} pilotForecast={{}} portMisData={{}}
        onRefreshData={call('refresh')} refreshedAt={0} onOpenVoyage={call('voyage')} onGoHome={call('home')} onMirPlan={call('plan')} onOpenGlobalSearch={call('search')} /></main>
      <footer data-app-footer="1">©</footer></div>;
    if (!root) root = createRoot(document.getElementById('root'));
    root.render(el);
  } };
`;
//  앞 판 소스는 판 번호를 줄이지 않고 그린다(27.01.001). 판 번호 표기는 견줄 거리가 아니라서 앞 판에도 같은 셈(src/verShort.js)을 물려 글자까지 견준다.
const shortOld = (src) => src.replace(/^import \{ APP_VERSION \} from '\.\.\/utils\.js';[^\n]*$/m,
  "import { APP_VERSION as RAW_VERSION } from '../utils.js';\nimport { shortVer as shortRaw } from '../verShort.js';\nconst APP_VERSION = shortRaw(RAW_VERSION);");
//  old = 앞 판 Header·CD 로 묶기 · crash = 머리줄을 시키면 죽는 것으로 바꿔 묶기.
async function page(name, { old = false, crash = false, css }) {
  const plugin = { name: 'v', setup(b) {
    if (old) for (const [re, f] of [[/components\/Header\.jsx$/, 'src/components/Header.jsx'], [/pages\/ChiefDashboard\.jsx$/, 'src/pages/ChiefDashboard.jsx']]) {
      b.onResolve({ filter: re }, () => ({ path: f, namespace: 'base' }));
      b.onLoad({ filter: new RegExp(f.replace(/[./]/g, '\\$&') + '$'), namespace: 'base' }, () => ({ contents: shortOld(git(f)), loader: 'jsx', resolveDir: path.join(ROOT, path.dirname(f)) }));
    }
    if (crash) {
      b.onResolve({ filter: /^\.\/HeadBar\.jsx$/ }, () => ({ path: 'crash', namespace: 'crash' }));
      b.onLoad({ filter: /.*/, namespace: 'crash' }, () => ({ loader: 'jsx', resolveDir: path.join(ROOT, 'src/board2'), contents:
        "import React, { useEffect, useState } from 'react'; import Real from './HeadBar.jsx?real';\nexport default function C(p) { const [k, set] = useState(0); useEffect(() => { window.__crash = () => set(1); }, []); if (k) throw new Error('일부러 죽임'); return <Real {...p} />; }" }));
      b.onResolve({ filter: /HeadBar\.jsx\?real$/ }, () => ({ path: path.join(ROOT, 'src/board2/HeadBar.jsx') }));
    }
  } };
  const stub = path.join(ROOT, 'tools/stub_fbdb_mem.js');
  const out = path.join(TMP, name + '.js');
  await esbuild.build({ stdin: { contents: ENTRY, resolveDir: ROOT, loader: 'jsx' }, bundle: true, format: 'iife', outfile: out, jsx: 'automatic', logLevel: 'error', absWorkingDir: ROOT,
    loader: { '.js': 'jsx', '.png': 'dataurl', '.json': 'json' }, external: ['fs', 'path', 'url'], plugins: [plugin], define: { global: 'window', 'process.env.NODE_ENV': '"development"' },
    alias: { 'firebase/app': stub, 'firebase/database': stub, 'firebase/storage': stub, 'pdfjs-dist/build/pdf': path.join(ROOT, 'tools/stub_pdfjs.js') } });
  const html = path.join(TMP, name + '.html');
  fs.writeFileSync(html, `<!doctype html><html lang="ko"><head><meta charset="utf-8"><link rel="stylesheet" href="file://${css}"></head><body><div id="root"></div><script src="file://${out}"></script></body></html>`);
  return html;
}
function buildCss() {
  const src = ['src/styles/tokens.css', 'src/index.css', 'src/brightLight.css', 'src/skinText.css']
    .map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/@import '\.\/styles\/tokens\.css';[^\n]*/, '')).join('\n');
  const i = path.join(TMP, 'in.css'), o = path.join(TMP, 'out.css');
  fs.writeFileSync(i, src);
  cp.execFileSync(path.join(ROOT, 'node_modules/.bin/tailwindcss'), ['-c', path.join(ROOT, 'tailwind.config.js'), '-i', i, '-o', o], { cwd: ROOT, stdio: 'pipe' });
  return o;
}

return { page, buildCss, git };
};
