// 시험장 번들 — 본 앱 소스(src)를 그대로 묶되 firebase 네 모듈만 메모리 DB(src/sandbox/memfb.js)로 갈아 끼운다. 산출물은 저장소 밖(임시 폴더)에 둔다.
//   쓰는 법: node tools/sandbox/bundle.mjs <나갈 폴더> [local]   · local = 로그인 화면 없이 항차 화면을 «클로드»로 바로 띄우는 판(자동 시험용)
import * as esbuild from 'esbuild';
import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.resolve(process.argv[2] || '/tmp/gm_sandbox'); const LOCAL = process.argv[3] === 'local';
fs.mkdirSync(OUT, { recursive: true });
const M = path.join(ROOT, 'src/sandbox/memfb.js');
const swap = { name: 'swap', setup(b) { b.onResolve({ filter: /boot\.jsx$/ }, (a) => (LOCAL && a.importer.includes('sandbox')) ? { path: path.join(ROOT, 'tools/sandbox/localboot.jsx') } : null); } };
await esbuild.build({ entryPoints: [path.join(ROOT, 'src/sandbox/entry.jsx')], bundle: true, outfile: path.join(OUT, LOCAL ? 'gm_local.js' : 'gm_sandbox.js'), format: 'iife', platform: 'browser', jsx: 'automatic',
  loader: { '.js': 'jsx', '.png': 'dataurl', '.json': 'json', '.css': 'empty', '.webp': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' },
  alias: { 'pdfjs-dist/build/pdf': path.join(ROOT, 'tools/stub_pdfjs.js'), 'firebase/app': M, 'firebase/database': M, 'firebase/storage': M, 'firebase/messaging': M },
  external: ['fs', 'path', 'url'], plugins: [swap], minify: !!process.env.MIN, logLevel: 'error' });
const css = fs.readdirSync(path.join(ROOT, 'dist/assets')).find((f) => /^index-.*\.css$/.test(f));
if (!css) { console.error('✗ dist/assets 에 빌드한 CSS 가 없다 — bash build.sh 를 먼저 돌린다'); process.exit(1); }
fs.copyFileSync(path.join(ROOT, 'dist/assets', css), path.join(OUT, 'app.css'));
const html = (js) => `<!doctype html><html lang="ko" class="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>TallyOne 시험장</title><link rel="stylesheet" href="./app.css"><style>body{margin:0;background:#0b0f14}</style></head><body><div id="root"></div><script src="./${js}"></script></body></html>`;
fs.writeFileSync(path.join(OUT, LOCAL ? 'local.html' : 'page.html'), html(LOCAL ? 'gm_local.js' : 'gm_sandbox.js'));
console.log('시험장 번들 완료 →', OUT, LOCAL ? '(local)' : '');
