// 5.52-03 연막 — 양하 기본 순서는 맨 위 단을 육상→해상 끝까지 치우고 다음 단(검수사 2026-12-12 12:50). 5.52-02 «로우마다 3단» 은 틀린 해석이라 되돌림.
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
const {execSync}=require('child_process');
const ROOT=process.argv[2]||process.cwd(); const o='/tmp/band55203.cjs';
execSync(`npx esbuild "${ROOT}/src/guidedQueue.js" --bundle --platform=node --format=cjs --log-level=error --outfile=${o}`,{cwd:ROOT});
const G=require(o); let bad=0; const ok=(n,c)=>{console.log((c?'  ✔ ':'  ✘ ')+n); if(!c) bad++;};
const P={d84:'00 01 02 03 04 05 06 07 08 09 10',d82:'00 01 02 03 04 05 06 07 08'};
const cs=[]; for(const [k,rs] of Object.entries(P)) for(const r of rs.split(' ')) cs.push({cn:`T${k}${r}`,bay:'34',row:r,tier:k.slice(1),size:'40'});
const sig=(q)=>q.map(c=>c.main.row+'-'+c.main.tier).join(' ');
const port=G.buildGuidedQueue({containers:cs,mode:'discharge',evenRowsSeaSide:false,rowFrom:'land'});
ok('좌현 — 84단 육상 10부터 해상 09까지 먼저', sig(port.slice(0,11))==='10-84 08-84 06-84 04-84 02-84 00-84 01-84 03-84 05-84 07-84 09-84');
ok('좌현 — 그다음 82단 육상부터', sig(port.slice(11,13))==='08-82 06-82');
const stb=G.buildGuidedQueue({containers:cs,mode:'discharge',evenRowsSeaSide:true,rowFrom:'land'});
ok('우현 — 84단 육상 09부터', sig(stb.slice(0,2))==='09-84 07-84');
if(bad){console.log(`✗ 5.52-03 양하 기본 순서 연막 실패 ${bad}`);process.exit(1);} console.log('✓ 5.52-03 양하 기본 순서 연막 통과');
// 5.52-04 — 자동 가이드 목록(SearchPanel)도 맞바꿈 한 벌을 얹는다(시험장 DPRT 2614N 다른 컨 연달아 — 밀려난 컨이 사라지던 것)
{ const sp=require('fs').readFileSync(`${ROOT}/src/components/SearchPanel.jsx`,'utf8');
  if(!/_vSw = applyAutoSwap\(voyage\)/.test(sp) || !/const sec = _vSw\?\.\[m\]/.test(sp)){ console.log('✗ 5.52-04 목록 맞바꿈 연막 실패'); process.exit(1);} console.log('✓ 5.52-04 목록 맞바꿈 연막 통과'); }
{ const g=require('fs').readFileSync(`${ROOT}/src/components/GuidedWorkPanel.jsx`,'utf8');
  if(!/const _seat = /.test(g) || !/markDischargeSlot\(card\.main, card\.main\)/.test(g) || !/!_seat && \(slot\._comp/.test(g)){ console.log('✗ 5.52-05 맞바꿈 자리 적기 연막 실패'); process.exit(1);} console.log('✓ 5.52-05 맞바꿈 자리 적기 연막 통과'); }
