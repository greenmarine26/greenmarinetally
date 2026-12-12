// 5.52-02 연막 — 양하 가이드가 육상 로우부터 3단씩 내려가는지(DPRT 2614N 26베이 실자리, 좌현·우현).
const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
const ROOT=process.argv[2]||process.cwd(); const o='/tmp/band55202.cjs';
execSync(`npx esbuild "${ROOT}/src/guidedQueue.js" --bundle --platform=node --format=cjs --log-level=error --outfile=${o}`,{cwd:ROOT});
const G=require(o); let bad=0; const ok=(n,c)=>{console.log((c?'  ✔ ':'  ✘ ')+n); if(!c) bad++;};
const P={d86:'00 01 02 03 04 05 06 07 08 09 10',d84:'00 01 02 03 04 05 06 07 08 09 10',d82:'00 01 02 03 04 05 06 09 10',h10:'02 03 04 05 06 07 08',h08:'00 01 02 03 04 05 06 07 08'};
const cs=[]; for(const [k,rs] of Object.entries(P)) for(const r of rs.split(' ')) cs.push({cn:`T${k}${r}`,bay:'26',row:r,tier:k.slice(1),size:'40'});
const sig=(q)=>q.map(c=>c.main.row+'-'+c.main.tier).join(' ');
const port=G.buildGuidedQueue({containers:cs,mode:'discharge',evenRowsSeaSide:false,rowFrom:'land'});
ok('좌현 — 육상 10로우 86·84·82 를 먼저 내리고 08로우로', sig(port.slice(0,5))==='10-86 10-84 10-82 08-86 08-84');
const stb=G.buildGuidedQueue({containers:cs,mode:'discharge',evenRowsSeaSide:true,rowFrom:'land'});
ok('우현 — 육상 09로우 86·84·82 먼저', sig(stb.slice(0,3))==='09-86 09-84 09-82');
const sea=G.buildGuidedQueue({containers:cs,mode:'discharge',evenRowsSeaSide:false,rowFrom:'sea'});
ok('해상부터 — 09로우 86·84·82 먼저', sig(sea.slice(0,3))==='09-86 09-84 09-82');
const seen=new Set(); let air=false; for(const c of port){ const t=+c.main.tier; for(const x of cs) if(x.row===c.main.row && (+x.tier>=80)===(t>=80) && +x.tier>t && !seen.has(x.cn)) air=true; seen.add(c.main.cn);} 
ok('같은 로우 위 칸이 남은 채 아래 칸을 내리지 않는다', !air);
ok('데크를 다 내린 뒤 홀드', port.findIndex(c=>+c.main.tier<80) === cs.filter(c=>+c.tier>=80).length);
if(bad){console.log(`✗ 5.52-02 양하 3단 연막 실패 ${bad}`);process.exit(1);} console.log('✓ 5.52-02 양하 육상부터 3단 연막 통과');
