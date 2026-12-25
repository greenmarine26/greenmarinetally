// ConeOne 3.00-03 연막검사 — 콘앱 아래 줄 오른쪽 끝 «🐱 미르» 단추(검수사 2026-11-14 «콘앱에 미르를 부를곳이 없습니다» · «이곳 오른쪽 끝부분이 좋을듯합니다»)
//   실행 — node tools/smoke_conemir30003.cjs
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
let pass = 0, fail = 0;
const ok = (m, c) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (c) pass++; else fail++; };
console.log('ConeOne 3.00-03 — 미르 단추');
const cone = fs.readFileSync(path.join(ROOT, 'public/cone.html'), 'utf8');
ok('판 ConeOne 3.00-03 이상', /window\.__CONEV='ConeOne 3\.00-(0[3-9]|[1-9]\d)'/.test(cone));
ok('미르 단추(#mirCall)가 bindMirFab 안에서 만들어지고 중복으로 안 만든다', /getElementById\('mirCall'\)/.test(cone) && /if\(!mc\)\{/.test(cone));
//  3.13: 떠 있던 단추가 아래 탭 넷째 칸으로 들어갔다(검수사 2026-12-24 첫 화면 개편) — 뜻(아래 줄에서 늘 부를 수 있다)은 그대로 본다
ok('아래 탭 줄(#cxNav) 안에 미르 자리가 있고 단추가 그 자리에 들어간다', /<nav id="cxNav"[\s\S]*?id="cxNavMir"[\s\S]*?<\/nav>/.test(cone) && /getElementById\('cxNavMir'\)/.test(cone) && /slot\.replaceWith\(mc\)/.test(cone) && /mc\.className='cx-tab'/.test(cone));
ok('아래 탭 줄은 화면 바닥에 고정(bottom:0)이고 도면 겹(z 50) 아래에 있다', /\.cx-nav\{position:fixed; left:0; right:0; bottom:0;[^}]*z-index:40/.test(cone));
ok('누르면 시트를 열고(fab.onclick) 바깥 막(back)과 20초 닫힘 시계(_idleStart)를 건다', /mc\.onclick=\(\)=>\{ if\(sheet\.style\.display!=='block'\) fab\.onclick\(\); back\.style\.display='block'; _idleStart\(\); \};/.test(cone));
ok('떠 있는 얼굴(fab)은 그대로 숨김(2.79) — 단추만 추가', /fab\.style\.display='none';/.test(cone));
ok('TOP 단추는 새 단추 왼쪽으로(right:92px) — 포개지지 않는다', /\.bv-top\{position:fixed; right:92px;/.test(cone));
const hd = fs.readFileSync(path.join(ROOT, 'src/data/helpData.js'), 'utf8');
ok('매뉴얼(helpData)에 콘앱 미르 단추 안내', /ConeOne 3\.13 — \*\*콘앱 아래 탭 넷째 칸이 「🐱 미르」/.test(hd));
const fi = fs.readFileSync(path.join(ROOT, 'src/data/featureIndex.js'), 'utf8');
ok('기능 색인에 «콘앱 미르 부르기»', /🐱 콘앱 미르 부르기/.test(fi));
console.log(`\n${pass} 통과 · ${fail} 실패`);
process.exit(fail ? 1 : 0);
