import{bn as H,bm as Ss,bg as e,aT as as,b as Ns,c as Cs,ao as bt}from"./vendor-BnHnmyQ1.js";import{gu as ds,dg as js,fL as cs,df as ks,fm as Lt,dY as jt,bl as ps,fh as hs,fi as fs,g6 as _s,d$ as Ps,ew as Es,ah as Ms,bn as Os,aF as Ts,br as Dt,gm as As,az as Rs,bz as $s,dr as Ls,e6 as Ds,bu as ys,gt as Fs,ay as zs,C as vs,f1 as Ks,dX as Hs,ax as Bs,aE as Is,dB as Gs,fu as Vs,en as Us,B as Ys,dn as Xs,v as Ws,eg as Js,gl as Zs,aK as qs,dW as Qs,dN as tn,ag as en,g1 as sn,dh as nn,aW as rn,fw as ln,fJ as on,fG as an,bp as dn,E as cn,bq as pn,fk as hn,ed as fn,eD as bn,g4 as mn,bo as Je,fA as un,aI as xn,T as Ze,bd as gn,m as $t,x as wn,P as Sn,fp as Nn,f6 as Cn,eK as qe,f5 as jn,f7 as kn,e1 as Qe,e2 as _n,em as Pn,fI as En,dI as Mn,f4 as ts,by as On,I as Tn}from"./index-B8vxSb5s.js";import"./baydict-DBqSydwE.js";const An=`
<div id="print-toolbar" class="print-toolbar" style="position:fixed;top:0;left:0;right:0;background:#1e293b;color:#fff;padding:8pt 10pt;display:flex;gap:8pt;justify-content:center;z-index:1000;border-bottom:2pt solid #f59e0b;font-family:'Malgun Gothic','맑은 고딕',sans-serif;">
  <button onclick="window.print()" style="background:#059669;color:#fff;border:none;padding:6pt 14pt;font-size:11pt;border-radius:4pt;cursor:pointer;font-weight:bold;">🖨 프린터 인쇄</button>
  <button onclick="window.__savePDF()" style="background:#0284c7;color:#fff;border:none;padding:6pt 14pt;font-size:11pt;border-radius:4pt;cursor:pointer;font-weight:bold;">📄 PDF 저장</button>
  <button onclick="window.__exportExcel()" style="background:#d97706;color:#fff;border:none;padding:6pt 14pt;font-size:11pt;border-radius:4pt;cursor:pointer;font-weight:bold;">📊 엑셀 다운로드</button>
  <button onclick="window.close()" style="background:#475569;color:#fff;border:none;padding:6pt 14pt;font-size:11pt;border-radius:4pt;cursor:pointer;">✕ 닫기</button>
</div>`,Rn=`
@media print { .print-toolbar { display: none !important; } body { padding-top: 0 !important; } }
body { padding-top: 50pt; }`,$n=`
window.__savePDF = function() {
  alert('인쇄 창에서 프린터를 "PDF로 저장"으로 선택하세요.\\n(Chrome: 대상 → PDF로 저장 / Edge: Microsoft Print to PDF)');
  setTimeout(() => window.print(), 100);
};
window.__exportExcel = function() {
  if (typeof XLSX === 'undefined') {
    const s = document.createElement('script');
    s.src = 'https://cdn.sheetjs.com/xlsx-0.20.0/package/dist/xlsx.full.min.js';
    s.onload = window.__doExport;
    s.onerror = () => alert('엑셀 라이브러리 로드 실패. 인터넷 연결 확인.');
    document.head.appendChild(s);
  } else {
    window.__doExport();
  }
};
window.__doExport = function() {
  try {
    const tables = document.querySelectorAll('table');
    if (tables.length === 0) { alert('내보낼 테이블이 없습니다.'); return; }
    const wb = XLSX.utils.book_new();
    tables.forEach((table, i) => {
      const sheetName = (table.getAttribute('data-sheet-name') || ('Sheet' + (i+1))).slice(0, 31);
      const ws = XLSX.utils.table_to_sheet(table);
      XLSX.utils.book_append_sheet(wb, ws, sheetName);
    });
    const date = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);   // 4.88: 새 창에 넣는 글 코드라 import 를 못 한다 — meToday.ymdKST 와 같은 식(KST)
    const title = (document.title || '출력물').replace(/[^가-힣a-zA-Z0-9_]/g, '_').slice(0, 30);
    XLSX.writeFile(wb, title + '_' + date + '.xlsx');
  } catch (e) {
    alert('엑셀 다운로드 실패: ' + e.message);
  }
};`;function Ln(t){if(!(!t||!t.document))try{const n=t.document.createElement("style");n.textContent=Rn,t.document.head.appendChild(n),t.document.body.insertAdjacentHTML("afterbegin",An);const a=t.document.createElement("script");a.textContent=$n,t.document.body.appendChild(a)}catch(n){console.error("toolbar 주입 실패:",n)}}function Dn(t,n="출력"){const a=window.open("","_blank","width=900,height=1200");return a?(a.document.write(t),a.document.close(),setTimeout(()=>{Ln(a);try{a.focus()}catch{}},200),a):(alert("팝업이 차단되었습니다. 팝업 허용 후 다시 시도하세요."),null)}const Ot={KRPUS:"PUS",KRKAN:"KAN",KRPTK:"PTK",KRPYT:"PTK",KRINC:"INC",PYT:"PTK",KRPYOTM:"PTK",PYOTM:"PTK",KRPYO:"PTK",VNSGN:"SGN",VNHPP:"HPP",THLCH:"LCH",THBKK:"BKK",JPTYO:"TYO",JPYOK:"YOK",MYPEN:"PEN",MYPKG:"PKG",CNTAG:"TAG",CNNTG:"NTG",BSE:"PUS",HCC:"SGN",LCC:"LCH",PUS:"PUS",KAN:"KAN",PTK:"PTK",SGN:"SGN",LCH:"LCH",BKK:"BKK",TYO:"TYO",PEN:"PEN",PKG:"PKG",INC:"INC",HPP:"HPP",YOK:"YOK",TAG:"TAG",NTG:"NTG"},ut={DJSC:"DJS",NSSL:"NSL",HASL:"HAS",SNKO:"SKR",HSLI:"HSL",JEON:"HSL",DWIC:"DWS",EASK:"EAS",TJMS:"TJM",WDFC:"WDF",SCLK:"SIT"},es=["SKR","NSL","DJS","HAS","HSL"],ss=["PUS","KAN","SGN","LCH","BKK","PKG","PEN","TYO","YOK","HPP","INC","TAG","NTG"],ns={D2:"20",D5:"HC",D4:"40",R5:"HC",R2:"20"};function rs(t){if(!t)return"?";const n=String(t).trim().toUpperCase();return Ot[n]?Ot[n]:n.length>=3?n.slice(-3):"?"}function yn(t,n){const a=n||(p=>String(p||"").toUpperCase().trim()),h=p=>a(String(p||"").slice(0,3).toUpperCase()),c=t.isBooking===!0||t.pendingCn===!0||typeof t.cn=="string"&&t.cn.startsWith("__BOOK_");if(t.op){const p=String(t.op).toUpperCase();return ut[p]?a(ut[p]):h(p)}if(t.bl&&t.bl.length>=4){const p=t.bl.slice(0,4).toUpperCase();if(ut[p])return a(ut[p])}if(t.carrierCode){const p=String(t.carrierCode).toUpperCase();return ut[p]?a(ut[p]):h(p)}return!c&&t.cn&&t.cn.length>=3?h(t.cn):"?"}function Fn(t){const n=String(t.iso||"").toUpperCase().trim();return ns[n]?ns[n]:n?/^4H/.test(n.replace(/\s/g,""))?"HC":_s(t):t.cn&&/^[A-Z]{4}\d{7}$/.test(t.cn)&&parseInt(t.cn[10])>=4?"HC":"20"}function zn(t){if(t.fe){const a=String(t.fe).toUpperCase().trim();return a==="E"||a==="EMPTY"||a==="MT"||a==="P"?"E":"F"}if(t.cargoType)return String(t.cargoType).toUpperCase()==="F"?"F":"E";const n=String(t.iso||"").toUpperCase();return Ps(n)?"F":n.endsWith("E")?"E":"F"}function vn(t,n){if(n==="disch")return rs(t.pol);{const a=t.tsport||t.printpod||t.pod;let h=rs(a);if(h==="?"&&t.bl){const c=String(t.bl).toUpperCase().match(/^[A-Z]{4}PT([A-Z]{3})/);c&&Ot[c[1]]&&(h=Ot[c[1]])}return h}}function Kn(t){const n=Array.from(t),a=ss.filter(c=>n.includes(c)),h=n.filter(c=>!ss.includes(c)).sort();return[...a,...h]}function Hn(t,n="settlement"){var nt;const a=[];for(const b of["discharge","loading"]){const S=(t==null?void 0:t[b])||{};for(const N of[S.ediContainers,S.records])for(const J of Object.values(N||{}))J&&J.op&&a.push(J.op)}const h=cs(String(((nt=t==null?void 0:t.info)==null?void 0:nt.vsl)||"").toUpperCase(),a),c={},p={};if(n==="actual"&&t.records&&new Set(Object.keys(t.records).map(b=>String(b).toUpperCase())),t){t=ks(t);const b=(S,N,J)=>{if(!S)return;const C=S.ediContainers||{},L=S.records||{};S.completed&&new Set(Object.keys(S.completed).map(f=>String(f).toUpperCase()));const K=J==="disch"&&n!=="actual"&&t.discharge===S?Lt(t):null;let y;n==="actual"?y=S.completed&&Object.keys(S.completed).length>0?Object.keys(S.completed):Object.keys(L):(y=K?[...K.set]:Object.keys(L),!K&&y.length===0&&(y=Object.values(C).filter(f=>J==="disch"?jt(f.pod):jt(f.pol)).map(f=>f.cn))),y.forEach(f=>{var X;const I=String(f).toUpperCase(),j=C[I]||C[f]||K&&C[K.ediKeyOf.get(f)]||{},F=L[I]||L[f]||(K?ps(t,f):{});let _;if(j&&j.cn){_={...j};for(const[i,w]of Object.entries(F))(_[i]===null||_[i]===void 0||_[i]==="")&&w&&(_[i]=w);(F.op||j.op)&&(_.op=hs(F.op,j.op,(X=t==null?void 0:t.info)==null?void 0:X.vsl)),J==="disch"&&j.pol&&(_.pol=fs(j.pol,F.pol,j.pod)),F.pod_pick&&F.pod&&(_.pod=F.pod)}else _={...F};if(_.cn=f,!_.cn)return;const E=yn(_,h),W=vn(_,J),u=Fn(_),rt=zn(_);N[E]||(N[E]={}),N[E][W]||(N[E][W]={}),N[E][W][u]||(N[E][W][u]={F:0,E:0}),N[E][W][u][rt]++})};b(t.discharge||t.disch,c,"disch"),b(t.loading||t.load,p,"load")}const M={20:{F:0,E:0},40:{F:0,E:0},HC:{F:0,E:0},45:{F:0,E:0}},Y={20:{F:0,E:0},40:{F:0,E:0},HC:{F:0,E:0},45:{F:0,E:0}};for(const b of Object.keys(c))for(const S of Object.keys(c[b]))for(const N of Object.keys(c[b][S]))M[N]&&(M[N].F+=c[b][S][N].F,M[N].E+=c[b][S][N].E);for(const b of Object.keys(p))for(const S of Object.keys(p[b]))for(const N of Object.keys(p[b][S]))Y[N]&&(Y[N].F+=p[b][S][N].F,Y[N].E+=p[b][S][N].E);const B=Object.values(M).reduce((b,S)=>b+S.F+S.E,0),V=Object.values(Y).reduce((b,S)=>b+S.F+S.E,0);return{disch:c,load:p,totalDS:M,totalLD:Y,dischTotal:B,loadTotal:V}}function is(t,n,a,h){const c=(h[t]||{})[n]||{};return["20","40","HC","45"].map(p=>{const M=(c[p]||{})[a]||0;return M>0?String(M):""})}function Bn(t,n="settlement",a={}){var d,R,tt,O,at,r,g,k,G,T;const{disch:h,load:c,totalDS:p,totalLD:M,dischTotal:Y,loadTotal:B}=Hn(t,n),V=t.info||((d=t.discharge)==null?void 0:d.info)||((R=t.loading)==null?void 0:R.info)||{},nt=V.vsl||V.vessel||V.vesselName||"VESSEL",b=a.dischVoy||((O=(tt=t.discharge)==null?void 0:tt.info)==null?void 0:O.voy)||((r=(at=t.discharge)==null?void 0:at.info)==null?void 0:r.voyNo)||V.voy_d||"",S=a.loadVoy||((k=(g=t.loading)==null?void 0:g.info)==null?void 0:k.voy)||((T=(G=t.loading)==null?void 0:G.info)==null?void 0:T.voyNo)||V.voy_l||"";let N;b&&S&&b!==S?N=`${b} & ${S}`:b?N=b:S?N=S:N=a.voy||V.voy||V.voyNo||"";const J=a.date||V.date||ds(),C=a.berth||V.berth||"";let L=V.pier;if(!L&&C){const A=String(C).match(/(\d+)\s*번선석/);if(A){const z=parseInt(A[1],10);z>=6&&z<=9?L="PCTC":z>=13&&z<=16&&(L="PNCT")}}const K=L||"PCTC",y=C?js(C):"-",f=V.port||"PYEONGTAEK, KOREA",I=new Set([...Object.keys(h),...Object.keys(c)]),j=[...es.filter(A=>I.has(A)),...Array.from(I).filter(A=>!es.includes(A)).sort()],F=[];for(const A of j){const z=new Set([...Object.keys(h[A]||{}),...Object.keys(c[A]||{})]);if(z.size===0)continue;const Z=Kn(z),ot=Z.length*2;let ct=!1;Z.forEach((pt,ft)=>{const gt=ft===Z.length-1;["F","E"].forEach(ht=>{const dt=[];ct||(dt.push(`<td rowspan="${ot}" class="op-cell">${A}</td>`),ct=!0),ht==="F"&&dt.push(`<td rowspan="2" class="port-cell">${pt}</td>`),dt.push(`<td class="fe-cell">${ht}</td>`);const _t=is(A,pt,ht,h);dt.push(`<td class="disch-first">${_t[0]}</td>`),dt.push(..._t.slice(1).map(mt=>`<td>${mt}</td>`));const Pt=is(A,pt,ht,c);dt.push(`<td class="load-first">${Pt[0]}</td>`),dt.push(...Pt.slice(1).map(mt=>`<td>${mt}</td>`)),dt.push('<td class="shift-first"></td><td></td><td></td><td></td>');const it=gt&&ht==="E"?' class="op-end"':"";F.push(`<tr${it}>${dt.join("")}</tr>`)})})}const _=(A,z)=>{const Z=[];z&&Z.push('<td colspan="2" rowspan="2" class="total-label">Total</td>'),Z.push(`<td class="fe-cell">${A}</td>`),["20","40","HC","45"].forEach(ot=>{const ct=p[ot][A],pt=ot==="20"?' class="disch-first"':"";Z.push(`<td${pt}>${ct||"-"}</td>`)}),["20","40","HC","45"].forEach(ot=>{const ct=M[ot][A],pt=ot==="20"?' class="load-first"':"";Z.push(`<td${pt}>${ct||"-"}</td>`)});for(let ot=0;ot<4;ot++){const ct=ot===0?' class="shift-first"':"";Z.push(`<td${ct}>-</td>`)}return`<tr class="total-row">${Z.join("")}</tr>`},u=273-78-5,rt=25.4/72,X=F.length+2,w=Math.max(7.7,Math.min(11.5,u/Math.max(1,X)/rt)),x=Math.max(6,Math.round(w*.78*10)/10),D=Math.max(5.4,Math.round(x*.89*10)/10),et=Math.max(6.6,Math.round(x*1.11*10)/10),Q=X*w*rt>u+.5,s=Math.max(0,45-F.length-2),l=[];for(let A=0;A<s;A++){const z=[];if(A%3===0){const Z=Math.min(3,s-A);z.push(`<td rowspan="${Z}" class="op-cell"></td>`)}z.push("<td></td>"),z.push("<td></td>"),z.push('<td class="disch-first"></td>',"<td></td>","<td></td>","<td></td>"),z.push('<td class="load-first"></td>',"<td></td>","<td></td>","<td></td>"),z.push('<td class="shift-first"></td>',"<td></td>","<td></td>","<td></td>"),l.push(`<tr class="empty-row">${z.join("")}</tr>`)}let m;return Y>0&&B>0?m='<div class="bottom-row"><div><b>Remarks : Discharging</b></div><div><b>Remarks : Loading</b></div></div>':B>0?m='<div class="bottom-single"><div><b>Remarks : Loading</b></div></div>':m='<div class="bottom-single"><div><b>Remarks : Discharging</b></div></div>',`<!DOCTYPE html><html><head><meta charset="utf-8"><title>FINAL WORKING REPORT (VOUCHER)</title>
<style>
@page { size: A4 portrait; margin: 0.8cm; }
body { font-family: 'Malgun Gothic', '맑은 고딕', sans-serif; margin: 0; font-size: 9pt; color: #000; }
.content { padding: 4mm; }
.title { text-align: center; font-size: 18pt; font-weight: bold; margin-bottom: 4pt; }
.subtitle { text-align: center; font-size: 13pt; font-weight: bold; border: 1pt solid #000; padding: 3pt; margin-bottom: 6pt; }
.info-row { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8pt; margin-bottom: 6pt; font-size: 10pt; }
.info-row b { display: inline-block; min-width: 60pt; }
table.voucher { width: 100%; border-collapse: collapse; font-size: ${x}pt; border: 1.5pt solid #000; }
table.voucher th, table.voucher td { border: 0.5pt solid #000; text-align: center; padding: 0 2pt; height: ${w.toFixed(2)}pt; line-height: 1.05; }
table.voucher th { background: #f0f0f0; font-weight: bold; font-size: ${D}pt; }
.op-cell { font-weight: bold; vertical-align: middle; font-size: ${et}pt; }
.port-cell { font-weight: bold; vertical-align: middle; }
.fe-cell { font-weight: bold; }
.total-row { font-weight: bold; background: #f8f8f8; }
.total-label { text-align: center; font-weight: bold; vertical-align: middle; }
table.voucher .disch-first { border-left: 1.5pt solid #000; }
table.voucher .load-first { border-left: 1.5pt solid #000; }
table.voucher .shift-first { border-left: 1.5pt solid #000; }
table.voucher thead th[colspan="4"] { border-left: 1.5pt solid #000; border-right: 1.5pt solid #000; }
table.voucher tr.op-end > td { border-bottom: 1.5pt solid #000; }
table.voucher tr.total-row:first-of-type > td { border-top: 1.5pt solid #000; }
.bottom-row { display: grid; grid-template-columns: 7fr 8fr; gap: 0; }
.bottom-row > div { border: 1pt solid #000; min-height: 55pt; padding: 4pt; font-size: 9pt; }
.bottom-row > div:nth-child(2) { border-left: none; }
.bottom-single > div { border: 1pt solid #000; min-height: 55pt; padding: 4pt; font-size: 9pt; }
.too-tall { font-size: 7pt; color: #b23a2a; margin-top: 3pt; }   /* 3.29: 한 장에 못 넣었으면 조용히 넘기지 않는다 */
.signs { display: grid; grid-template-columns: 1fr 1fr; gap: 0; margin-top: 20pt; }
.signs > div { text-align: center; padding-top: 4pt; font-weight: bold; font-size: 10pt; border-top: 0.5pt solid #000; }
</style></head><body><div class="content">
<div class="title">GREEN MARINE CO., LTD.</div>
<div class="subtitle">FINAL WORKING REPORT (VOUCHER)${n==="actual"?" — 작업용 (현재 진행)":""}</div>
<div class="info-row">
<div><b>M/V :</b> ${nt}</div>
<div><b>VOY # :</b> ${N}</div>
<div><b>DATE :</b> ${J}</div>
<div><b>PIER :</b> ${K}</div>
<div><b>BERTH :</b> ${y}</div>
<div><b>PORT :</b> ${f}</div>
</div>
<table class="voucher">
<thead><tr>
<th rowspan="2">OPERATOR</th><th rowspan="2">PORT</th><th rowspan="2">FULL (F)<br>EMPTY (E)</th>
<th colspan="4">DISCH (${Y})</th>
<th colspan="4">LOAD (${B})</th>
<th colspan="4">SHIFT (0)</th>
</tr><tr>
<th class="disch-first">20'</th><th>40'</th><th>HC</th><th>45'</th>
<th class="load-first">20'</th><th>40'</th><th>HC</th><th>45'</th>
<th class="shift-first">20'</th><th>40'</th><th>HC</th><th>45'</th>
</tr></thead>
<tbody>${F.join("")}${l.join("")}${_("F",!0)}${_("E",!1)}</tbody></table>
${m}${Q?`<div class="too-tall">※ 선사 ${j.length}곳 · ${X}줄 — 읽을 수 있는 가장 작은 글자(${x}pt)로도 한 장에 안 들어갑니다. 둘째 장이 이어집니다.</div>`:""}
<div class="signs"><div>CHIEF CHECKER</div><div>CHIEF OFFICER</div></div>
</div></body></html>`}function ls(t,n={},a="settlement",h={}){const c=Bn(t,a,h);Dn(c,"FINAL_WORKING_REPORT")}const Et={style:"thin",color:{rgb:"000000"}},St={top:Et,bottom:Et,left:Et,right:Et},Nt=(t={})=>({name:"Arial",sz:8,...t}),In=t=>String(t||"").replace("#","").toUpperCase();function Gn(t,{plan:n,containers:a=[],xrayMap:h={},vsl:c="RIZHAO ORIENT",date:p="",fills:M={},mode:Y="discharge"}={}){const B=Ts({plan:n,containers:a,xrayMap:h,termWork:{},vsl:c,date:p,mode:Y}),V=t.utils.book_new(),nt=b=>B.fmtWt(b,!1);return B.pages.forEach((b,S)=>{const N={},J=[],C=(i,w,x,D)=>{if(x==null||x===""){D&&(N[t.utils.encode_cell({r:i,c:w})]={t:"s",v:"",s:D});return}N[t.utils.encode_cell({r:i,c:w})]={t:typeof x=="number"?"n":"s",v:x,...D?{s:D}:{}}},L=(i,w,x,D,et,Q)=>{for(let q=i;q<=x;q++)for(let s=w;s<=D;s++)C(q,s,q===i&&s===w?et:"",Q);(x>i||D>w)&&J.push({s:{r:i,c:w},e:{r:x,c:D}})},K=b.px.cols,y=K+1,f=8,I=i=>({font:Nt({sz:i.sz||10,bold:!!i.bold}),alignment:{horizontal:i.h||"left",vertical:"center"}});L(0,1,0,K,`MV "${B.head.vsl}" _STOWAGE PLAN`,I({sz:16,bold:!0,h:"center"}));const j=Math.max(8,K-12);L(1,1,1,j-1,`"${b.label}" - DECK`,I({sz:12,bold:!0,h:"center"})),[["VOY. NO",B.head.voy],["DATE",B.head.dateShown],["L/PORT",B.head.lport],["D/PORT",B.head.dport]].forEach(([i,w],x)=>{C(2+x,1,i,I({})),C(2+x,2,":",I({})),C(2+x,3,w,I({}))});const F=b.totals,_=i=>({font:Nt({sz:9,bold:i}),alignment:{horizontal:"center",vertical:"center"},border:St});L(1,j,1,j+4,"SUB TOTAL",_(!0)),["SIZE","20'","40'","45'","TTL"].forEach((i,w)=>C(2,j+w,i,_(!1))),["CONT",F.n[20],F.n[40],F.n[45],F.ttl].forEach((i,w)=>C(3,j+w,i,_(!1))),["SIZE","20'","40'"].forEach((i,w)=>C(2,j+6+w,i,_(!1))),["CAPACITY",F.ch20,F.ch40].forEach((i,w)=>C(3,j+6+w,i,_(!1))),C(4,j+6,"Weight",_(!0)),L(4,j+7,4,j+8,nt(F.wt),_(!1));const E=(i,w,x,D,et)=>L(i,w,i+3,w+x-1,D.join(`
`),et);for(const i of b.empties)i.slot&&E(f+i.ri*4,1+i.ci,i.span,[],{border:St});for(const i of b.cells){const w=[i.cn,i.wt,...i.lug?["LUG"]:[],i.type];i.letter&&w.push(i.letter),i.urgent&&!/긴급/.test(String(i.type||""))&&w.push("▲ 긴급"),i.xray&&w.push("★ X-RAY");const x=i.fill&&M[i.letter]?{patternType:"solid",fgColor:{rgb:In(M[i.letter])}}:void 0;E(f+i.ri*4,1+i.ci,i.span,w,{font:Nt({sz:8}),alignment:{horizontal:"center",vertical:"center",wrapText:!0},border:i.lug?{top:{style:"medium",color:{rgb:"7C3AED"}},bottom:{style:"medium",color:{rgb:"7C3AED"}},left:{style:"medium",color:{rgb:"7C3AED"}},right:{style:"medium",color:{rgb:"7C3AED"}}}:St,...x?{fill:x}:{}})}if(b.art){const i=w=>({ri:Math.round((w.y-b.px.y0)/b.px.uh),ci:Math.round((w.x-b.px.x0)/b.px.uw)});for(const w of[...b.art.hatch,...b.art.gray]){const x=i(w);L(f+x.ri*4,1+x.ci,f+x.ri*4+3,1+x.ci,"",{border:St,fill:{patternType:"solid",fgColor:{rgb:"D9D9D9"}}})}for(const w of b.art.cs){const x=i(w);L(f+x.ri*4,1+x.ci,f+x.ri*4+3,1+x.ci,`C/S
4000`,{font:Nt({sz:8}),alignment:{horizontal:"center",vertical:"center",wrapText:!0},border:St})}}for(let i=0;i<b.px.rows;i++)L(f+i*4,y,f+i*4+3,y,i+1,I({sz:12,bold:!0,h:"center"}));b.zone&&C(f+b.px.rows*4+1,1,`LOLO 구역(D덱 10~15칸) ${b.zone.count}대 — 출력(굵은 선)과 같은 칸`,I({sz:9}));let W=f+b.px.rows*4+3;if(S===0){const i=B.totals,w=["B","C","D"].filter(s=>i.decks[s]),x=s=>[s[20].D+s[20].R,s[20].D,s[20].R,s[40].D+s[40].R,s[40].D,s[40].R,s[45].D+s[45].R,s[45].D,s[45].R,s.L20,s.L40,s.n],D=W;["CHASSIS","20'","40'","Weight"].forEach((s,l)=>C(D,1+l,s,_(l===0))),L(D,5,D+1,5,"",_(!1)),["20'","D","R","40'","D","R","45'","D","R"].forEach((s,l)=>L(D,6+l,D+1,6+l,s,_(!1))),L(D,15,D,16,"LUG",_(!1)),C(D+1,15,"20'",_(!1)),C(D+1,16,"40'",_(!1)),L(D,17,D+1,17,"TTL",_(!1));const et=w.map(s=>[`${s}-DECK`,i.decks[s].ch20,i.decks[s].ch40,nt(i.decks[s].wt)]);et.push(["TTL",i.ch20,i.ch40,nt(i.wt)]);const Q=[["F",x(i.F)],["E",x(i.E)],["TTL",x(i.TTL)]],q=Math.max(et.length,Q.length+1);for(let s=0;s<q;s++){const l=D+1+s;(et[s]||["","","",""]).forEach((d,R)=>C(l,1+R,d,_(!1)));const m=s-(q-Q.length);m>=0&&(C(l,5,Q[m][0],_(!1)),Q[m][1].forEach((d,R)=>C(l,6+R,d,_(!1))))}W=D+1+q+2}W+=2;const u={font:Nt({sz:11}),alignment:{horizontal:"center",vertical:"center"}};L(W,1,W,3,"",{border:{bottom:{style:"medium",color:{rgb:"000000"}}}}),L(W+1,1,W+1,3,"Chief Checker",u),L(W,5,W,7,"",{border:{bottom:{style:"medium",color:{rgb:"000000"}}}}),L(W+1,5,W+1,7,"Chief Officer",u);const rt=W+2;N["!ref"]=t.utils.encode_range({s:{r:0,c:0},e:{r:rt,c:Math.max(y,j+8,18)}}),N["!merges"]=J,N["!cols"]=Array.from({length:Math.max(y,j+8,18)+1},(i,w)=>({wch:w===0?2:w===y?5:11}));const X=[];for(let i=0;i<=rt;i++)X.push({hpx:i>=f&&i<f+b.px.rows*4?13:16});N["!rows"]=X,t.utils.book_append_sheet(V,N,`${b.label==="UNDER"?"UNDER":b.label}-DECK`)}),V}const Vn={orientation:"landscape",paper:9,margin:.3937,centered:!0,fit:!0};async function Un(t){const n=await Es(),a=Gn(n,t),h=`STOWAGE_PLAN_${String(t.plan&&t.plan.voy||"RZOR").replace(/[^A-Za-z0-9_-]/g,"")}_DISCHARGE.xlsx`,c=Ms(n,n.write(a,{bookType:"xlsx",type:"array"}),[Vn]);return Os(c,h),h}const Yn=.55,bs=(t,n)=>Hs(t,n);function Xn(t){const n={};return Array.isArray(t)&&t.forEach(a=>{if(!a||!a.bay)return;const h=Ks(a.bay);h&&(n[h]=n[h]||[]).push(a)}),n}function Wn(t,n){n=n||{};const a=new Set;for(const p of t)p%2===0&&a.add(p);for(const[p,M]of Object.entries(n)){const Y=parseInt(p,10);if(Y%2===0&&a.add(Y),M&&M.pairEven!=null){const B=parseInt(M.pairEven,10);Number.isFinite(B)&&a.add(B)}}const h=new Set,c=[];for(const p of t.filter(M=>M%2===1).sort((M,Y)=>M-Y)){if(h.has(p))continue;const M=p-1;M>0&&a.has(M)&&!h.has(M)?(c.push({even:M,odd:p,key:`${M}-${p}`}),h.add(p),h.add(M)):(c.push({even:null,odd:p,key:`${p}`}),h.add(p))}for(const p of[...a].sort((M,Y)=>M-Y))h.has(p)||(c.push({even:p,odd:null,key:`${p}`}),h.add(p));return c.sort((p,M)=>(p.even??p.odd)-(M.even??M.odd)),c}const kt=14,Ct=1.067,Mt=7,yt=(t,n)=>{const a=(Number(t)||87)*.75,h=(Number(n)||48)*.75,c=p=>Math.floor(p*2+1e-6)/2;return Math.max(6,Math.min(c((a-3)/(kt*.6)),c((h-1.5)/(5*Ct))))},xt=t=>{let n=0;for(const a of String(t||""))n+=a.charCodeAt(0)>8192?2:1;return n},Ft=t=>(Number(t)||87)*.75-3,ms=(t,n,a)=>{const h=Number(a)||yt(n,null),c=xt(t);if(c<=kt)return h;let p=h;for(;p>6&&c*.6*p>Ft(n)+1e-6;)p-=.5;return Math.max(6,p)},Jn=(t,n,a)=>{const h=Number(a)||yt(n,null);if(xt(t)<=kt)return"";const c=ms(t,n,h),p=xt(t)*.6*c<=Ft(n)+1e-6;return c<=6&&(c<h||!p)?" wide x3":c<h?" wide x2":" wide"},zt=[8.5,7.2,6.3],Zn=[.7,.1,-.45],us=(t,n)=>Math.floor(((t||87)-8)/(zt[n]*96/72*.6+Zn[n])),qn=(t,n)=>{const a=xt(t);for(let h=0;h<zt.length;h++)if(a<=us(n,h))return h?` x${h+1}`:"";return" x3"};function os(t,n,a,h=!1){try{const c=String(t.pol||"").replace(/^KR/,"").slice(0,3)||"   ",p=String(t.pod||"").replace(/^KR/,"").slice(0,3)||"   ",M=String(t.via||""),Y=c===p,B=Y?`${c}/${p}`:`${c}/`,V=`*${Y?M||" ":M||p}`,nt=String(t.cn||""),b=(typeof t.line=="string"&&/[A-Z]/i.test(t.line)?t.line:String(t.carrier||"")).toUpperCase();let S="C_K";b==="CKL"||b==="CK"?S="C_K":b==="SOC"||b.includes("SOC")?S="SOC":b&&(S=b.slice(0,3));const N=t.fe||(String(t.iso||"").endsWith("0")?"E":"F");let J="0.0";try{const x=parseFloat(t.wt);Number.isFinite(x)&&(J=(x/1e3).toFixed(1))}catch{}const C=`${N}${J}`,L=String(Js(t.iso)||""),K=String(t.tmp??"").trim(),y=t._xray?`★${String(t._xraySealNo||"").trim()||"XRAY"}`:"",f=t.imdg?`${String(t.imdg)}`:K?`${K}C`:"";let I=[y,f].filter(Boolean).join(" ");const j=h?xt(I)>us(n,zt.length-1):xt(I)*.6*6>Ft(n)+1e-6;y&&j&&(I=[y.replace("★",""),f].filter(Boolean).join(" "));const F=h?qn(I,n):Jn(I,n,a),_=!h&&F?ms(I,n,a):null,E=parseInt(t.bay,10),W=Number.isFinite(E)&&E>=100?String(E):String(Number.isFinite(E)?E:0).padStart(2,"0"),u=String(t.row??"00").padStart(2,"0"),rt=String(t.tier??"00").padStart(2,"0"),X=`....${W}${u}${rt}`,i=`${B.padEnd(7)}${V}`,w=`${S.padEnd(3)} ${N}${J.padStart(4)} ${L}`;return{left1:B,right1:V,line1:i,cn:nt,carrier:S,fewt:C,type:L,line3:w,mid:I,midCls:F,midPt:_,midXray:!!y,pos:X}}catch(c){return console.error("[formatCellParts] error",c,t),{left1:"",right1:"",line1:"",cn:String(t&&t.cn||""),carrier:"",fewt:"",type:"",line3:"",mid:"",midCls:"",midPt:null,midXray:!1,pos:""}}}function Qn({even:t,odd:n,bayMap:a,mode:h,voyageInfo:c,voyageKey:p,shipName:M,dictBay:Y,dictBaysSummary:B={},dictBayDef:V=null,globalRowRange:nt,globalTiers:b,dictShipMeta:S,colorMap:N={},isPrintTarget:J=!0,uniformCell:C=null,keyInfo:L=null}){const K=[...t!=null&&a[String(t)]||[],...n!=null&&a[String(n)]||[]],y=H.useMemo(()=>{let r=0,g=0,k=!1;for(const A of[t,n]){if(A==null)continue;const z=B[parseInt(A,10)];if(!z)continue;const Z=z.rowMaxEvenLocal??z.rowMaxEven,ot=z.rowMaxOddLocal??z.rowMaxOdd;Z&&(r=Math.max(r,Z)),ot&&(g=Math.max(g,ot))}for(const A of K){const z=parseInt(A.row),Z=parseInt(A.tier);if(!(!Number.isFinite(z)||!Z||z>=90)){if(z===0){k=!0;continue}z%2===0?r=Math.max(r,z):g=Math.max(g,z)}}if(!r&&!g)return["08","06","04","02","01","03","05","07"];const G=[];for(let A=r;A>=2;A-=2)G.push(String(A).padStart(2,"0"));const T=[];for(let A=1;A<=g;A+=2)T.push(String(A).padStart(2,"0"));return k?[...G,"00",...T]:[...G,...T]},[t,n,B,K]),f=y.length,I={};K.forEach(r=>{const g=String(r.tier).padStart(2,"0"),k=String(r.row||"00").padStart(2,"0");I[`${g}-${k}`]=r});const j=H.useMemo(()=>{const r=t!=null&&n!=null,g=t??n;if(g==null)return null;const k=r?`(${String(t).padStart(2,"0")})${String(n).padStart(2,"0")}`:String(g).padStart(2,"0");if(V)try{const G=Bs(V,k,{posMap:Is(K)});if(G&&G.nDeckCols>0)return G}catch(G){console.warn("[2.56] buildBayGrid 실패 — STD_ROWS 폴백",k,G)}return null},[t,n,V,K]),F=H.useMemo(()=>{const r=new Set,g=new Set;return[t,n].forEach(k=>{if(k==null)return;const G=B[parseInt(k,10)];G&&((G.deckTiersLocal||G.deckTiers||[]).forEach(T=>r.add(String(T).padStart(2,"0"))),(G.holdTiersLocal||G.holdTiers||[]).forEach(T=>g.add(String(T).padStart(2,"0"))))}),{deck:r,hold:g}},[t,n,B]),_=F.deck.size>0||F.hold.size>0,E=H.useMemo(()=>{if(j&&typeof j.hatchCount=="number")return j.hatchCount;for(const r of[t,n]){if(r==null)continue;const g=B[parseInt(r,10)];if(g!=null&&g.hatchCount)return Math.max(1,Math.min(3,g.hatchCount))}return 1},[j,n,t,B]),W=H.useMemo(()=>{let r=j&&Array.isArray(j.hatchRows)?j.hatchRows:null;if(!r)for(const g of[t,n]){if(g==null)continue;const k=B[parseInt(g,10)];if(k&&Array.isArray(k.hatchRows)){r=k.hatchRows;break}}return Gs(r,null)},[j,n,t,B]),u=Array.from(_?new Set([...F.deck,...F.hold,...K.map(r=>String(r.tier).padStart(2,"0")).filter(r=>r!=="NaN")]):new Set([...Array.isArray(b)?b.map(r=>String(r).padStart(2,"0")):[],...K.map(r=>String(r.tier).padStart(2,"0")).filter(r=>r!=="NaN")])),rt=u.filter(r=>parseInt(r)>=80).sort((r,g)=>parseInt(g)-parseInt(r)),X=u.filter(r=>parseInt(r)<80).sort((r,g)=>parseInt(g)-parseInt(r)),i=Y?Y.hasHold!==!1:K.some(r=>parseInt(r.tier)<80),w=Y?Y.hasDeck!==!1:!0,x=r=>r>=100?String(r):String(r).padStart(2,"0");let D;t!=null&&n!=null?D=`BAY(${x(t)})${x(n)}`:t!=null?D=`BAY${x(t)}`:D=`BAY${x(n)}`;const et=(c==null?void 0:c.voy_d)||"",Q=(c==null?void 0:c.voy_l)||"",q=(c==null?void 0:c.voy)||"";let s;h==="discharge"?s=et||q:h==="loading"?s=Q||q:et&&Q&&et!==Q?s=`양하 ${et} / 선적 ${Q}`:s=et||Q||q;const l=(()=>{try{return Vs(c||{}).name||(c==null?void 0:c.vsl)||M||""}catch{return(c==null?void 0:c.vsl)||M||""}})(),m=h==="loading"?"POL : PTK":h==="discharge"?"POD : PTK":"POL : PTK",d=h==="loading"&&n!=null?Us(L,n,r=>{const[g,k]=r.split("-");return!!I[`${g.padStart(2,"0")}-${k}`]}):null,R=(r,g)=>{const k=I[`${r}-${g}`],G=!k&&d?d.get(`${parseInt(r,10)}-${String(g).padStart(2,"0")}`):null;if(G)return e.jsx("div",{className:"bd-cell empty","data-key-slot":G,style:{position:"relative",display:"flex",alignItems:"center",justifyContent:"center"},children:e.jsx(Ws,{size:"11pt"})},`${r}-${g}`);if(!k)return e.jsx("div",{className:"bd-cell empty"},`${r}-${g}`);const T=os(k,null,Mt);return e.jsxs("div",{className:"bd-cell filled",children:[e.jsx("div",{className:"bd-r1",children:T.line1}),e.jsx("div",{className:"bd-r2",children:T.cn}),e.jsx("div",{className:"bd-r3",children:T.line3}),e.jsx("div",{className:`bd-r4${T.midCls||""}${T.midXray?" xr":""}`,style:T.midPt?{fontSize:`${T.midPt}pt`}:void 0,children:T.mid||" "}),e.jsx("div",{className:"bd-r5",children:T.pos})]},`${r}-${g}`)},tt=(r,g)=>{const k=I[`${String(g).padStart(2,"0")}-${r.rowLbl}`];if(!k)return null;const G=!C,T=os(k,C?C.w:null,C?C.fs:null,G);return e.jsxs("div",{className:"bd-cell-lines",children:[O(k)&&e.jsxs("svg",{className:"bd-oog",viewBox:"0 0 3 2",preserveAspectRatio:"none","aria-hidden":"true",children:[O(k).includes("W")&&e.jsxs(e.Fragment,{children:[e.jsx("polygon",{points:"1,1 0.5,1.5 1,2"}),e.jsx("polygon",{points:"2,1 2.5,1.5 2,2"})]}),O(k).includes("H")&&e.jsxs(e.Fragment,{children:[e.jsx("polygon",{points:"1,1 1.5,0.3 2,1"}),e.jsx("rect",{x:"1.26",y:"0.15",width:"0.48",height:"0.85"})]})]}),G?e.jsxs("div",{className:"bd-r1",children:[e.jsx("span",{children:T.left1}),e.jsx("span",{children:T.right1})]}):e.jsx("div",{className:"bd-r1",children:T.line1}),e.jsx("div",{className:"bd-r2",children:T.cn}),G?e.jsxs("div",{className:"bd-r3",children:[e.jsx("span",{children:T.carrier}),e.jsx("span",{children:T.fewt}),e.jsx("span",{children:T.type})]}):e.jsx("div",{className:"bd-r3",children:T.line3}),e.jsx("div",{className:`bd-r4${T.midCls||""}${T.midXray?" xr":""}`,style:T.midPt?{fontSize:`${T.midPt}pt`}:void 0,children:T.mid||" "}),e.jsx("div",{className:"bd-r5",children:T.pos})]})},O=r=>{if(!r)return"";const g=Number(r.ovh||0)>0,k=Number(r.ovw||0)>0||Number(r.oogL||0)>0||Number(r.oogR||0)>0;return(g?"H":"")+(k?"W":"")},at=(r,g)=>{const k=I[`${String(g).padStart(2,"0")}-${r.rowLbl}`];if(!k)return{};const G=bs(k,h),T=G?Xs(k,h):null;T&&N[T];const A=O(k);return{className:`cpv2-cell bd-fill${G?" ptk":""}${A?` cpv2-oog-${A}`:""}`}};return e.jsxs("div",{className:`bd-page${J?"":" bd-noprint"}`,children:[!J&&e.jsx("div",{className:"bd-noprint-badge no-print",children:"인쇄 제외 (화면 표시용)"}),e.jsxs("div",{className:"bd-header",children:[e.jsx("span",{children:l}),e.jsxs("span",{children:["VOY NO : ",s]}),e.jsx("span",{children:m})]}),e.jsx("div",{className:"bd-title",children:D}),j?e.jsx("div",{className:`bd-cargo-wrap${C?" bd-uniform":""}`,style:C?{"--bdc-w":`${C.w}px`,"--bdc-h":`${C.h}px`,"--bdc-fs":`${C.fs}pt`,"--bdc-gc":String(Math.max(j.nDeckCols||0,j.nHoldCols||0,1))}:void 0,children:e.jsx(Ys,{data:j,colorMap:N,gridCols:Math.max(j.nDeckCols||0,j.nHoldCols||0),globalHatch:{maxDeck:Math.max((j.deckTiers||[]).length,1),maxHold:Math.max((j.holdTiers||[]).length,1),maxSide:Math.max((j.deckTiers||[]).length,(j.holdTiers||[]).length,1)},renderCellContent:tt,cellExtra:at,fixedCellVar:C?"--bdc-w":null,keyCells:d})}):e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"bd-row-labels-top",children:y.map((r,g)=>e.jsx("span",{className:"bd-rl",children:r},`${r}-${g}`))}),e.jsxs("div",{className:"bd-grid-wrap",children:[e.jsxs("div",{className:"bd-grid",children:[w&&rt.map(r=>e.jsx("div",{className:"bd-tier-row",style:{gridTemplateColumns:`repeat(${f}, minmax(0, 1fr))`},children:y.map(g=>R(r,g))},r)),w&&i&&e.jsx("div",{className:"bd-hatch",children:(W||Array.from({length:E}).map(()=>0)).map((r,g)=>e.jsx("div",{className:"bd-hatch-seg",style:r>0?{flex:`${r} 1 0`}:void 0},g))}),i&&X.map(r=>e.jsx("div",{className:"bd-tier-row",style:{gridTemplateColumns:`repeat(${f}, minmax(0, 1fr))`},children:y.map(g=>R(r,g))},r))]}),e.jsxs("div",{className:"bd-tier-labels",children:[w&&rt.map(r=>e.jsx("span",{children:r},r)),w&&i&&e.jsx("span",{className:"bd-tier-gap"}),i&&X.map(r=>e.jsx("span",{children:r},r))]})]}),e.jsx("div",{className:"bd-row-labels-bot",children:y.map(r=>e.jsx("span",{className:"bd-rl",children:r},r))})]})]})}const tr=typeof window<"u"&&("ontouchstart"in window||(navigator.maxTouchPoints||0)>0);function er({containers:t,mode:n,voyageInfo:a,shipImo:h,shipName:c,voyageKey:p,globalRowRange:M,globalTiers:Y,onClose:B,xrayMap:V,xraySeals:nt,keyInfo:b=null}){const S=H.useMemo(()=>(t||[]).map(s=>{if(!s)return s;let l=s;if(!l._xraySealNo&&V&&V[l.cn]){const d=String(((nt||{})[l.cn]||{}).seal||(l._xraySeal||{}).seal||"").trim();l={...l,_xray:!0,_xraySealNo:d}}const m=Dt(l);return m.src==="edi"||m.src==="rec"?l:{...l,bay:m.bay,row:m.row,tier:m.tier,_planBay:l.bay,_planRow:l.row,_planTier:l.tier}}),[t,V,nt]),[N,J]=H.useState("all"),[C,L]=H.useState([]),[K,y]=H.useState(1),f=H.useRef(K);f.current=K;const I=H.useRef(null);As(I,()=>f.current,y,{min:.15,max:3});const j=H.useMemo(()=>Rs(S||[],n),[S,n]),F=H.useMemo(()=>{let s=0,l=0,m=!1,d=0,R=0,tt=!1;for(const O of S){if(!O.row||!O.tier)continue;const at=parseInt(O.row),r=parseInt(O.tier);if(!r)continue;const g=r>=80;if(at===0){g?m=!0:tt=!0;continue}g?at%2===0?s=Math.max(s,at):l=Math.max(l,at):at%2===0?d=Math.max(d,at):R=Math.max(R,at)}return{maxLeft:Math.max(s,d),maxRight:Math.max(l,R),has00:m||tt,deck:{maxLeft:s,maxRight:l,has00:m},hold:{maxLeft:d,maxRight:R,has00:tt}}},[S]),_=M||F,E=H.useMemo(()=>Xn(S),[S]),W=H.useMemo(()=>{const s=new Set;for(const l of S||[]){const m=parseInt(l.bay,10);Number.isFinite(m)&&m>0&&s.add(m)}return s.size},[S]),u=H.useMemo(()=>{if(!h&&!c)return null;const s=(()=>{var O;try{return((O=$s({info:a}))==null?void 0:O.code)||""}catch{return""}})(),l=Ls(h,c,{ediBayCount:W,vslCode:s,callsign:(a==null?void 0:a.callsign)||"",vslFull:(a==null?void 0:a.vslFull)||c||""});if(!l)return null;const m=Ds(l),d=ys({bayDef:l.bayDef},l._v5Matrix,S,m?"user":l.source);let R={...d.bayDef,source:l.source,_userOwned:m},tt=null;try{tt=Fs(R,S||[]),R=tt.def}catch(O){console.warn("[5.24] 출력 넓혀 그리기 실패 — 정본 그대로",O),tt=null}return{...l,_userOwned:m,bayDef:R,_enrichMeta:d._enrichMeta||l._enrichMeta,_gkWide:tt}},[h,c,S,a]),rt=H.useMemo(()=>{var s;return(s=u==null?void 0:u.bayDef)!=null&&s.bayList?u.bayDef.bayList.map(l=>parseInt(l,10)).filter(l=>Number.isFinite(l)):null},[u]),X=H.useMemo(()=>{var l;if(!((l=u==null?void 0:u.bayDef)!=null&&l.baysSummary))return{};const s={};return u.bayDef.baysSummary.forEach(m=>{s[parseInt(m.bayNo,10)]=m}),s},[u]),i=H.useMemo(()=>{var s,l,m,d;return{rowMaxEven:(s=u==null?void 0:u.bayDef)==null?void 0:s.rowMaxEven,rowMaxOdd:(l=u==null?void 0:u.bayDef)==null?void 0:l.rowMaxOdd,deckTiers:(m=u==null?void 0:u.bayDef)==null?void 0:m.deckTiers,holdTiers:(d=u==null?void 0:u.bayDef)==null?void 0:d.holdTiers}},[u]),w=H.useMemo(()=>{const s=m=>Number.isFinite(m)&&m<99,l=new Set;return rt&&rt.forEach(m=>{s(m)&&l.add(m)}),Object.keys(X).forEach(m=>{const d=parseInt(m,10);s(d)&&l.add(d)}),Object.keys(E).forEach(m=>{const d=parseInt(m,10);s(d)&&l.add(d)}),[...l].sort((m,d)=>m-d)},[rt,X,E]),x=H.useMemo(()=>{const s=u!=null&&u.bayDef?zs(u.bayDef):null;if(!s||s.length===0)return Wn(w,X);const l=new Set;s.forEach(d=>{d.even!=null&&l.add(d.even),d.odd!=null&&l.add(d.odd)});const m=s.map(d=>({even:d.even,odd:d.odd,key:d.even!=null&&d.odd!=null?`${d.even}-${d.odd}`:String(d.even!=null?d.even:d.odd)}));for(const d of w)l.has(d)||!(Number.isFinite(d)&&d<99)||(m.push(d%2===0?{even:d,odd:null,key:String(d)}:{even:null,odd:d,key:String(d)}),l.add(d));return m.sort((d,R)=>(d.even!=null&&d.odd!=null||d.even!=null?d.even:d.odd)-(R.even!=null&&R.odd!=null||R.even!=null?R.even:R.odd)),m},[u,w,X]),D=H.useMemo(()=>{let s=0,l=0;for(const tt of x){const O=(tt.odd!=null?X[tt.odd]:null)||(tt.even!=null?X[tt.even]:null);if(!O||!(Array.isArray(O.deckCells)&&O.deckCells.length>0||Array.isArray(O.holdCells)&&O.holdCells.length>0))continue;const r=(O.deckCells||[]).map(Number).filter(Z=>Number.isFinite(Z)&&Z>0),g=r.length>0?Math.max(...r):0,k=g>0?g:Number(O.rowCount)||9,G=(O.holdCells||[]).map(Number).filter(Z=>Number.isFinite(Z)&&Z>0),T=G.length>0?Math.min(Math.max(...G),k):0;s=Math.max(s,k,T,1);const A=(O.deckTiersLocal||O.deckTiers||[]).length,z=(O.holdTiersLocal||O.holdTiers||[]).length;l=Math.max(l,A+z)}if(!s)return null;const m=Math.max(78,Math.min(118,Math.floor(1046/s))),d=Math.floor(655/Math.max(l,1)),R=Math.max(46,Math.min(84,d,Math.round(m*Yn)));return{w:m,h:R,fs:yt(m,R)}},[x,X]),et=x,Q=H.useMemo(()=>{const s=new Set;for(const l of x){const m=[...l.even!=null&&E[String(l.even)]||[],...l.odd!=null&&E[String(l.odd)]||[]];let d;N==="all"?d=m.length>0:N==="ptk"?d=m.some(R=>bs(R,n)):N==="single"?d=C.includes(l.key):d=!1,d&&s.add(l.key)}return s},[x,E,N,C,n]),q=Q.size;return Ss.createPortal(e.jsxs("div",{className:"fixed inset-0 z-50 bg-black/90 flex flex-col bd-print-modal",children:[e.jsxs("div",{className:"no-print flex flex-col p-3 bg-slate-900 border-b border-slate-700 gap-2",children:[e.jsxs("div",{className:"flex items-center justify-between flex-wrap gap-2",children:[e.jsxs("div",{className:"text-base font-bold text-slate-100 min-w-0",children:["📋 베이 상세 미리보기 (전체 ",et.length,"베이 · 인쇄 ",q,")"]}),e.jsxs("div",{className:"flex gap-2",children:[e.jsxs("div",{className:"flex gap-2 print:hidden",children:[e.jsx("button",{onClick:()=>{if(q===0){alert("인쇄할 베이가 없습니다. 출력 모드(전체/평택분/베이 지정)를 확인하세요.");return}window.print()},className:"bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded whitespace-nowrap",children:"🖨 인쇄"}),e.jsx("button",{onClick:()=>{if(q===0){alert("인쇄할 베이가 없습니다. 출력 모드를 확인하세요.");return}alert('인쇄 창에서 "PDF로 저장" 선택하세요'),setTimeout(()=>window.print(),100)},className:"bg-sky-600 hover:bg-sky-700 text-white font-bold py-2 px-3 rounded whitespace-nowrap",children:"📄 PDF"}),e.jsx("button",{onClick:async()=>{if(typeof window.XLSX>"u"){const s=document.createElement("script");s.src="https://cdn.sheetjs.com/xlsx-0.20.0/package/dist/xlsx.full.min.js",document.head.appendChild(s),await new Promise(l=>s.onload=l)}try{const s=document.querySelectorAll("table");if(!s.length){alert("테이블 없음");return}const l=window.XLSX.utils.book_new();s.forEach((d,R)=>{const tt=window.XLSX.utils.table_to_sheet(d);window.XLSX.utils.book_append_sheet(l,tt,"Sheet"+(R+1))});const m=ds();window.XLSX.writeFile(l,document.title+"_"+m+".xlsx")}catch(s){alert("엑셀 실패: "+s.message)}},className:"bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-3 rounded whitespace-nowrap",children:"📊 엑셀"})]}),e.jsx("button",{onClick:B,className:"p-2 hover:bg-slate-800 rounded",children:e.jsx(as,{className:"w-5 h-5 text-slate-300"})})]})]}),e.jsxs("div",{className:"flex gap-2 items-center flex-wrap",children:[e.jsx("span",{className:"text-xs text-slate-400 font-bold",children:"출력 모드:"}),e.jsx("button",{onClick:()=>J("all"),className:`px-3 py-1.5 rounded text-xs font-bold ${N==="all"?"bg-blue-600 text-white":"bg-slate-800 text-slate-300"}`,children:"📋 전체 일괄"}),e.jsx("button",{onClick:()=>J("ptk"),className:`px-3 py-1.5 rounded text-xs font-bold ${N==="ptk"?"bg-amber-600 text-white":"bg-slate-800 text-slate-300"}`,children:"⚓ 평택분만"}),e.jsx("button",{onClick:()=>J("single"),className:`px-3 py-1.5 rounded text-xs font-bold ${N==="single"?"bg-purple-600 text-white":"bg-slate-800 text-slate-300"}`,children:"🎯 베이 지정"}),!tr&&e.jsxs(e.Fragment,{children:[e.jsx("span",{className:"ml-2 text-xs text-slate-400 font-bold",children:"화면크기"}),e.jsx("button",{onClick:()=>y(s=>Math.max(.15,+(s-.1).toFixed(2))),className:"px-2 py-1.5 rounded text-sm font-black bg-slate-700 text-white",children:"−"}),e.jsxs("span",{className:"text-xs text-slate-300 font-bold mono",style:{minWidth:38,textAlign:"center"},children:[Math.round(K*100),"%"]}),e.jsx("button",{onClick:()=>y(s=>Math.min(3,+(s+.1).toFixed(2))),className:"px-2 py-1.5 rounded text-sm font-black bg-slate-700 text-white",children:"＋"}),e.jsx("button",{onClick:()=>y(.22),className:"px-2 py-1.5 rounded text-xs font-bold bg-slate-600 text-white",children:"맞춤"})]}),N==="single"&&e.jsxs("div",{className:"flex flex-wrap gap-1 items-center",children:[e.jsxs("span",{className:"text-xs text-slate-400",children:["선택(",C.length,"):"]}),x.map(s=>{const l=R=>R>=100?String(R):String(R).padStart(2,"0");let m;s.even!=null&&s.odd!=null?m=`(${l(s.even)})${l(s.odd)}`:s.even!=null?m=l(s.even):m=l(s.odd);const d=C.includes(s.key);return e.jsxs("button",{onClick:()=>{L(d?C.filter(R=>R!==s.key):[...C,s.key])},className:`px-2 py-1 rounded text-xs font-bold ${d?"bg-purple-600 text-white":"bg-slate-700 text-slate-300"}`,children:[d?"✓ ":"",m]},s.key)}),C.length>0&&e.jsx("button",{onClick:()=>L([]),className:"px-2 py-1 rounded text-xs bg-red-700 text-white",children:"전체해제"}),e.jsx("button",{onClick:()=>L(x.map(s=>s.key)),className:"px-2 py-1 rounded text-xs bg-slate-600 text-slate-100",children:"전체선택"})]})]})]}),u&&u._substituted&&e.jsxs("div",{className:"bg-amber-100 border border-amber-600 text-amber-900 px-3 py-2 text-xs",children:["⚠ ",u._substituted.fromCode," 베이정보가 없어 같은 계열 ",u._substituted.usedName?`${u._substituted.usedName}(${u._substituted.usedCode})`:u._substituted.usedCode,"(으)로 대체했습니다. 구조가 미세하게 다를 수 있습니다."]}),e.jsx("div",{ref:I,className:"flex-1 overflow-auto bg-white bd-print-container",onWheel:s=>{s.ctrlKey&&(s.preventDefault(),y(l=>Math.min(3,Math.max(.15,+(l-s.deltaY*.002).toFixed(3)))))},children:e.jsx("div",{className:"bd-zoom-wrap",style:{transform:`scale(${K})`,transformOrigin:"top left",width:K!==1?`${100/K}%`:"100%"},children:et.length===0?e.jsx("div",{className:"p-8 text-center text-slate-500",children:"표시할 베이가 없습니다. (EDI/베이사전에서 베이 정보를 찾지 못함)"}):et.map(s=>{const l=s.even!=null?X[s.even]:X[s.odd];return e.jsx(Qn,{keyInfo:b,even:s.even,odd:s.odd,bayMap:E,mode:n,voyageInfo:a,voyageKey:p,shipName:c,dictBay:l,dictBaysSummary:X,dictBayDef:(u==null?void 0:u.bayDef)||null,globalRowRange:_,globalTiers:Y,colorMap:j,isPrintTarget:Q.has(s.key),uniformCell:D,dictShipMeta:i},s.key)})})}),e.jsx("style",{children:vs}),e.jsx("style",{children:`
        .bd-cargo-wrap { background: white; padding: 4px 8px; width: 100%; flex: 1 1 0; min-height: 0; box-sizing: border-box; display: flex; flex-direction: column; }
        .bd-cargo-wrap .cpv2-bay-section { flex: 1 1 0; min-height: 0; display: flex; flex-direction: column; }
        /* V7.98-15: 베이번호 중복 제거 — bd-title(큰 제목)만 쓰고 BayBoxV2 자체 베이제목은 숨김 */
        .bd-cargo-wrap .cpv2-bay-title-row { display: none !important; }
        .bd-cargo-wrap .cpv2-cell.bd-fill { flex-direction: column; align-items: stretch; justify-content: space-evenly; line-height: 1.15; overflow: hidden; font-weight: normal; padding: 2px 4px; }   /* 3.69-03: 카스피와 같은 보통 굵기(검수사 «선굵기와 글씨 진하기는 카스피와 같게») */
        /* V7.98-15: 셀 내용 중앙정렬 (CASPI 스타일) — 4줄을 가운데로 가지런히 */
        /* 2.98: OOG 도형 — 셀 밖(좌·우 한 칸, 위 한 단)으로 뻗는다. 선만, 채우지 않는다. */
        /* 2.98-01: :has() 대신 셀에 이미 붙는 OOG 클래스로 건다 — :has 가 안 먹으면
           도형이 셀의 overflow:hidden 에 통째로 잘려 «베이플랜은 안보입니다»(검수사 실측).
           그리고 형제 셀의 흰 배경이 나중에 그려져 덮으므로
           z-index 로 올린다 — 둘 중 하나만 빠져도 안 보인다. */
        .bd-cargo-wrap .cpv2-cell[class*="cpv2-oog-"] { overflow: visible; z-index: 3; box-shadow: 0 0 0 0.1875pt #000, inset 0 0 0 0.1875pt #000 !important; }   /* 3.69-03: 굵은 선은 끄되(2.98-04) 칸 선은 다른 칸과 같은 0.375pt — none 이면 FR 칸만 선이 반쪽이 된다(2차 감사) */
        /* 2.98-04: 카고플랜용 «안쪽 굵은 선»(2.97)을 베이상세에서는 끈다 — 도형과 이중이 된다.
           검수사 확정 *"아까 보신대로만 그려 주세요. FR 표기법이 공용 표기법입니다"* —
           선사 베이플랜 원본은 셀 테두리를 굵게 하지 않고 **도형만** 그린다. */
        .bd-cargo-wrap .cpv2-cell .bd-oog { position: absolute; left: -100%; top: -100%; width: 300%; height: 200%; pointer-events: none; z-index: 2; }
        /* 2.98: 안은 **비워 둔다** — 검수사가 실측 숫자를 손으로 적는 자리다(검수사 확정).
           선은 인쇄에서 확실히 보이되 글씨를 방해하지 않을 굵기로. */
        .bd-cargo-wrap .cpv2-cell .bd-oog polygon,
        .bd-cargo-wrap .cpv2-cell .bd-oog rect { fill: none; stroke: #000; stroke-width: 0.8; vector-effect: non-scaling-stroke; }
        .bd-cargo-wrap .cpv2-cell .bd-cell-lines { display: flex; flex-direction: column; width: 100%; height: 100%; font-size: 8pt; font-family: 'Courier New', monospace; line-height: 1.15em; align-items: stretch; justify-content: space-evenly; }   /* ★ 3.46-01: «수»가 아니라 «길이» — 아래 주석 */
        .bd-cargo-wrap .cpv2-cell .bd-cell-lines > div { white-space: nowrap; overflow: hidden; text-overflow: clip; width: 100%; padding: 0; }   /* V8.25-05: text-align 제거 — 줄별 정렬(bd-r2 좌/ bd-r4·r5 중앙)이 살도록 */
        /*  ★ 3.69-04 — 카스피 칸 안 배치(26척 실측) — **고정 칸 격자(bd-uniform)에만** 건다.
            14글자 폭 덩어리 한 열을 칸 한가운데에 놓고, 다섯 줄은 그 열의 같은 왼쪽 선에서 시작한다.
            글자 크기는 칸 크기로 계산한 --bdc-fs(bdCellPt). 줄 간격은 «길이»(글자 × 1.067) — 3.46-01: 4번째 줄 글꼴이 작아져도 줄 자리는 안 움직인다.
            열 폭 = 14글자(줄마다 최소 폭) ~ 칸 폭 − 3pt(fit-content) — 컨번호 없는 부킹 자리(«__SLOT_…»)처럼 줄이 비정상으로 길어도
            덩어리가 칸 밖으로 밀리지 않고 좌우 1.5pt 를 남긴다(긴 줄 끝만 잘린다 · 2차 감사).
            isolation — X-RAY 노란 띠(::before, z-index −1)가 흰 칸 바탕 위·글자 아래에 그려지게. 이것이 빠지면 띠가 칸 바탕 밑에 깔려 안 보인다.
            ⚠ 사전에 칸 수(deckCells)가 없어 칸 폭이 글자로 정해지는 격자(bd-uniform 아님)에는 걸지 않는다 — 3줄이 14자가 되면
              칸이 93.2px → 97.5px 로 넓어진다(2차 감사 실측 23척). «셀크기는 절대 변경하면 안됩니다». */
        .bd-cargo-wrap.bd-uniform .cpv2-cell .bd-cell-lines { display: grid; grid-template-columns: fit-content(calc(100% - 3pt)); justify-content: safe center; align-content: safe center; font-size: var(--bdc-fs, 8pt); line-height: calc(var(--bdc-fs, 8pt) * ${Ct}); isolation: isolate; }
        .bd-cargo-wrap.bd-uniform .cpv2-cell .bd-cell-lines > div { white-space: pre; width: auto; min-width: ${kt}ch; }   /* pre — 카스피 글자열의 빈칸(«KAN/   *VNS» · «F 4.4») 그대로 */
        .bd-cargo-wrap .cpv2-cell .bd-line3 { font-size: 7.5pt; letter-spacing: -0.2px; }
        .bd-cargo-wrap .cpv2-cell .bd-pos { font-size: 7.5pt; color: inherit; }
        /* ── V8.98-14: 카스피식 고정격자 (bd-uniform) ─────────────────────────
           원리: 셀 폭·행 높이를 항차 공통 CSS 변수(--bdc-w/--bdc-h)로 완전 고정.
           · flex 채움 폐기(행/영역 flex: none) → 페이지·행·베이 간 크기 동일
           · 모든 칸(점유/빈/비활성) 동일 고정폭 → padding·border 가산 불균일 소멸
           · 격자·라벨·해치는 가운데 정렬, 남는 공간은 여백 (카스피 양식) */
        /* 세로 중앙: auto 마진 (공간 부족 시 0으로 접혀 위 잘림 없음 — safe center) */
        .bd-cargo-wrap.bd-uniform .cpv2-bay-section { flex: 0 0 auto; margin-top: auto; margin-bottom: auto; }
        .bd-cargo-wrap.bd-uniform .cpv2-bay-content { flex: 0 0 auto; }
        .bd-cargo-wrap.bd-uniform .cpv2-deck-area,
        .bd-cargo-wrap.bd-uniform .cpv2-hold-area,
        .bd-cargo-wrap.bd-uniform .cpv2-grid-row-wrap { flex: 0 0 auto !important; }
        .bd-cargo-wrap.bd-uniform .cpv2-grid-row-wrap { justify-content: center; }
        .bd-cargo-wrap.bd-uniform .cpv2-grid { flex: 0 0 auto; min-width: 0; }
        .bd-cargo-wrap.bd-uniform .cpv2-tier-row {
          flex: 0 0 var(--bdc-h);
          min-height: var(--bdc-h); max-height: var(--bdc-h);
        }
        .bd-cargo-wrap.bd-uniform .cpv2-tier-row > * {
          flex: 0 0 var(--bdc-w) !important;
          width: var(--bdc-w); min-width: var(--bdc-w); max-width: var(--bdc-w);
          box-sizing: border-box;
        }
        .bd-cargo-wrap.bd-uniform .cpv2-tier-row .cpv2-cell-empty { border: 0.5px solid transparent; }
        /*  ★ 3.69-03 — 선 굵기는 카스피 도면 값 그대로(ATRP2622EBAY.pdf 칸 선 0.375pt 검정 · 해치 막대 1.8pt).
            검수사 2026-09-29 «선굵기와 글씨 진하기는 카스피와 같게 해주세요».
            ⚠ border 는 1px 아래로 못 내린다(크롬이 0.375pt 를 0.75pt 로 올림 — PDF 실측). 그래서 테두리 대신
              바깥·안쪽 그림자를 반씩(0.1875pt) 깐다 — 이웃 칸의 반쪽과 같은 자리에 겹쳐 0.375pt 한 줄이 된다.
            ⚠ 그림자는 칸 크기에 안 들어간다 — 칸 크기는 그대로다(3.46-01 «셀크기는 절대 변경하면 안됩니다»). */
        .bd-cargo-wrap .cpv2-tier-row .cpv2-cell { border: none; box-shadow: 0 0 0 0.1875pt #000, inset 0 0 0 0.1875pt #000; }
        .bd-cargo-wrap .cpv2-hatch-seg { border-top: none; height: 0; margin: 0 0.9pt; box-shadow: 0 0 0 0.9pt #000; }   /* 좌우 0.9pt 를 들여 그림자 번짐만큼 — 커버 사이 틈(4px)은 그대로 */
        /*  ⚠ 테두리(인쇄 1px)를 없애 칸 안쪽 상자가 가로·세로 2px 커졌다. FR 도형(.bd-oog)은 그 상자 기준 %라
              꼭짓점이 옆 칸 한가운데에서 서로 닿아 «X» 가 됐다(2차 감사 실측 — STMJ 2659E 10쪽).
              2.98-06 확정 «> < 로 마주보되 닿지 않는다» 를 지키려고 옛 상자(테두리 1px 안쪽) 기하로 되돌린다. */
        .bd-cargo-wrap .cpv2-tier-row .cpv2-cell .bd-oog { left: calc(-100% + 3px); top: calc(-100% + 3px); width: calc(300% - 6px); height: calc(200% - 4px); }
        .bd-cargo-wrap .cpv2-row-labels, .bd-cargo-wrap .cpv2-tier-labels { color: #000; }
        .bd-cargo-wrap.bd-uniform .cpv2-cell.bd-fill { padding: 0; }
        .bd-cargo-wrap.bd-uniform .cpv2-cell .bd-cell-lines { padding: 0; box-sizing: border-box; }   /* 3.69-04: 여백은 덩어리 가운데 놓기가 만든다(카스피와 같은 계산) */
        .bd-cargo-wrap.bd-uniform .cpv2-row-labels { justify-content: center; margin-right: 12px; }   /* 5.15: 단 번호 칸 16→12px 과 짝 */
        .bd-cargo-wrap.bd-uniform .cpv2-row-labels > span {
          flex: 0 0 var(--bdc-w); min-width: var(--bdc-w); max-width: var(--bdc-w);
        }
        .bd-cargo-wrap.bd-uniform .cpv2-tier-labels > span { flex: 0 0 var(--bdc-h); }
        .bd-cargo-wrap.bd-uniform .cpv2-hatch-break {
          width: calc(var(--bdc-w) * var(--bdc-gc) + 12px);   /* 5.15: 단 번호 칸 12px */
          margin: 3px auto;
        }
        @media print {
          .bd-cargo-wrap { box-shadow: none !important; margin: 0 !important; }
        }
      `}),e.jsx("style",{children:`
        /* M4.9d-fix: 베이상세 인쇄 — 좌우 짤림 종합 픽스
           1. box-sizing: border-box 전역 적용 (padding/border가 width에 포함되어 폭 초과 방지)
           2. visibility 토글 패턴으로 메인 화면 숨김 (M4.9c)
           3. @page margin 0.5cm — 폰/프린터 자체 minimum margin 절충
           4. 셀 폰트/패딩 축소로 11자리 컨번호 안전 표시 */
        @media print {
          /* V7.01: 화면 확대/축소는 인쇄에 영향 없게 — scale 무시 */
          .bd-zoom-wrap {
            transform: none !important;
            width: 100% !important;
          }
          /* 0. 모든 요소에 box-sizing 강제 — padding/border 폭 초과 방지 */
          *, *::before, *::after {
            box-sizing: border-box !important;
          }
          /* 1. 모든 컨텐츠 숨김 */
          body * {
            visibility: hidden !important;
          }
          /* 2. 인쇄 모달과 그 자식만 보이게 */
          .bd-print-modal,
          .bd-print-modal * {
            visibility: visible !important;
          }
          /* 3. 모달 위치 절대 좌상단 — width 100% 명시로 페이지 폭에 맞춤 */
          .bd-print-modal {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
            overflow: visible !important;
            display: block !important;
          }
          .bd-print-container {
            display: block !important;
            overflow: visible !important;
            height: auto !important;
            flex: none !important;
            background: white !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .no-print {
            display: none !important;
          }
          .bd-page {
            page-break-after: always !important;
            break-after: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            /*  ★ 3.69-03 — 머리 줄(선박명·VOY·POL)이 종이 끝 3.9mm 에 붙어 프린터가 못 찍었다(검수사 2026-09-29
                «베이상세는 윗부분 항차 부분이 잘렸습니다»). @page 0.3cm 에 쪽 안 여백 5mm 를 더해 8~9mm 안으로.
                border-box 라 쪽 크기(291×204mm)와 칸 크기는 그대로다. */
            padding: 5mm 5mm 0 5mm !important;
            margin: 0 !important;
            border-bottom: none !important;
            width: 100% !important;
            max-width: 100% !important;
            overflow: hidden !important;
          }
          .bd-page:last-child {
            page-break-after: auto !important;
            break-after: auto !important;
          }
          /* V7.98-13: 인쇄 제외 베이는 인쇄에서만 숨김 (화면엔 보임) */
          .bd-page.bd-noprint { display: none !important; }
          /* 페어 짝꿍으로 인쇄 대상이 마지막일 때 빈 페이지 방지 — noprint 다음의 마지막 출력 페이지 */
          /*  ★ 3.69-03 — 위 5mm 를 들인 만큼 큰 베이(PCSZ·STMJ BAY19·21·23 — 데크+홀드)는 격자가 내려와
              아래 줄번호가 종이 끝 5.4mm 까지 내려왔다(옛 8.0mm, 실항차 PDF 실측). 머리·베이번호 글자 크기와 순서는
              그대로 두고 줄 높이만 1.15 로 좁혀 아래를 7.5mm 로 되찾는다. 칸 크기는 안 바뀐다(고정 격자 실측). */
          .bd-header, .bd-title { line-height: 1.15 !important; }
          /* 폰/프린터 minimum margin 대응 */
          @page { size: A4 landscape; margin: 0.3cm; }
        }
        .bd-page {
          color: black; background: white;
          font-family: Arial, sans-serif;
          padding: 4px 8px;
          border-bottom: 1px dashed #ddd;
          /* M5.37: 페이지 고정 + flex column → 선박별 티어/로우 수에 따라 셀이 자동 분배 */
          width: 291mm;
          min-height: 204mm;
          height: 204mm;
          display: flex;
          flex-direction: column;
          box-sizing: border-box;
          page-break-after: always;
          position: relative;
        }
        /* V7.98-13: 화면에서 인쇄 제외 베이는 살짝 흐리게 (보이되 구분). 인쇄엔 영향 없음 */
        .bd-page.bd-noprint { opacity: 0.45; background: #fafafa; }
        .bd-noprint-badge {
          position: absolute; top: 6px; right: 8px; z-index: 2;
          background: #64748b; color: #fff; font-size: 10pt; font-weight: 700;
          padding: 2px 8px; border-radius: 4px;
        }
        .bd-title {
          text-align: center; font-size: 20pt; font-weight: 500;
          margin-top: 2px; margin-bottom: 3px;   /* 2.91-01: 머리 밑줄 아래로 내려왔다 */
          flex-shrink: 0;
        }
        .bd-header {
          /* 2.92-01 (검수사 «베이 정중앙에 베이넘버가 있는데 위에 항차수는 벗어나 보입니다») —
             space-between 은 세 칸의 **글자 길이**로 위치가 정해져 가운데 칸이 진짜 중앙이 아니다.
             선박명·항구 칸을 같은 폭으로 잡고 항차를 그 사이 정중앙에 세운다 — 아래 BAY 번호와 한 줄로 맞는다. */
          display: flex; align-items: baseline;
          font-size: 10pt; margin-bottom: 3px;
          flex-shrink: 0;
        }
        .bd-header > span:nth-child(1) { flex: 1 1 0; text-align: left; }
        .bd-header > span:nth-child(2) { flex: 0 0 auto; text-align: center; }
        .bd-header > span:nth-child(3) { flex: 1 1 0; text-align: right; }
        .bd-row-labels-top, .bd-row-labels-bot {
          display: flex; justify-content: space-evenly;
          font-size: 7pt;
          margin: 1px 4px;
          flex-shrink: 0;
        }
        .bd-rl { flex: 1; text-align: center; }
        /* M5.37: 그리드가 페이지 안 빈 세로 공간 자동 차지 */
        .bd-grid-wrap {
          display: flex; align-items: stretch;
          width: 100%;
          max-width: 100%;
          overflow: hidden;
          box-sizing: border-box;
          flex: 1;
          min-height: 0;
        }
        .bd-grid {
          flex: 1;
          min-width: 0;
          max-width: 100%;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }
        /* M6.30: 셀 높이 CSS 변수로 통합 — 한 곳만 바꾸면 셀+tier 라벨 자동 동기화
           --bd-row-h: 셀 한 행 높이 (인쇄 기준).
           셀 안 텍스트 4-5줄 (CNT/PTK, 컨번호, ISO/무게, 실번호, 위치) 들어가도록 충분히 크게.
           7pt × 1.05 × 5줄 ≈ 49px + padding/border ≈ 52px */
        .bd-grid-wrap, .bd-tier-labels {
          --bd-row-h: 52px;
        }
        .bd-tier-row {
          display: grid;
          border: none;   /* 3.69-03: 칸마다 선을 그리므로 줄 테두리는 겹친다 */
          flex: 1 1 0;                  /* M6.94.17: 페이지 세로 가득 채움 (고정 52px→동적). tier 적은 베이 여백 제거 */
          min-height: var(--bd-row-h);  /* 텍스트 4-5줄 최소 보장 */
          box-sizing: border-box;
        }
        .bd-cell {
          border: none;   /* 3.69-03: 카스피 선 — 0.375pt 검정 한 줄(위 매트릭스 격자와 같은 그림자 방식) */
          box-shadow: 0 0 0 0.1875pt #000, inset 0 0 0 0.1875pt #000;
          padding: 1px 2px;
          font-size: ${Mt}pt;
          line-height: calc(${Mt}pt * ${Ct});   /* ★ 3.46-01: «수»가 아니라 «길이» — 아래 주석 · 3.69-04 카스피 줄 간격 */
          font-family: 'Courier New', monospace;
          overflow: hidden;
          min-width: 0;
          /* M6.32: 단어 절대 안 깨짐 — "DC20", "BEAU2917911" 한 단위 유지
             기존 anywhere가 keep-all을 무력화 → "DC"와 "20" 분리 발생
             변경: normal — 공백/하이픈에서만 wrap, 단어 내부는 절대 안 깨짐
             단어가 셀 폭보다 길면 overflow: hidden으로 잘림 (4줄 보장 우선) */
          word-break: keep-all;
          overflow-wrap: normal;
          height: 100%;
          box-sizing: border-box;
          /* 3.69-04: 폴백 격자도 카스피 배치 — 14글자 폭 덩어리를 칸 가운데(칸이 더 좁으면 칸 폭), 다섯 줄 같은 왼쪽 선.
             글자 크기는 칸 크기가 쪽마다 달라 계산하지 않고 종전 7pt 그대로 둔다. */
          display: grid;
          grid-template-columns: fit-content(calc(100% - 3pt));
          justify-content: safe center;
          align-content: safe center;
          position: relative;
          isolation: isolate;
          font-weight: normal;   /* 3.69-03: 카스피와 같은 보통 굵기 */
        }
        /* M6.32: 셀 안 각 줄도 한 줄 보장 — 한 항목이 두 줄로 안 나뉨. 3.69-04: pre — 카스피 글자열 빈칸 그대로 */
        .bd-cell > div {
          white-space: pre;
          overflow: hidden;
          text-overflow: clip;
          min-width: ${kt}ch;
        }
        /* V8.25-04: 5줄 분배 — 줄1 양끝, 줄3 3등분, 컨번호 좌측, 온도·위치 중앙.
           3.69-04: 칸 폭이 글자로 정해지는 매트릭스 격자(bd-uniform 아님)에만 남는다 — 그 칸 크기를 안 바꾸려고. */
        .bd-cargo-wrap .cpv2-cell .bd-r1, .bd-cargo-wrap .cpv2-cell .bd-r3 { display: flex; flex-direction: row; justify-content: space-between; width: 100%; }
        .bd-cargo-wrap .cpv2-cell .bd-r2 { text-align: left; letter-spacing: 0.3px; }
        .bd-cargo-wrap .cpv2-cell .bd-r4, .bd-cargo-wrap .cpv2-cell .bd-r5 { text-align: center; }
        .bd-cargo-wrap .cpv2-cell .bd-r1, .bd-cargo-wrap .cpv2-cell .bd-r3, .bd-cargo-wrap .cpv2-cell .bd-r4, .bd-cargo-wrap .cpv2-cell .bd-r5 { letter-spacing: 0.7px; }
        /* ★ 3.69-04: 다섯 줄 모두 같은 왼쪽 선 · 자간 0 — 카스피 실측(26척). 고정 칸 격자와 폴백 격자(.bd-cell — 칸 폭은 줄 격자가 정한다)에 건다.
           종전 V8.25-04 «줄1 양끝 · 줄3 3등분 · 줄4·5 가운데 · 자간 0.7px» 는 줄마다 시작 자리가 달라 어수선했다(검수사 «조잡해 보인다»). */
        .bd-cell > .bd-r1, .bd-cell > .bd-r2, .bd-cell > .bd-r3, .bd-cell > .bd-r4, .bd-cell > .bd-r5,
        .bd-cargo-wrap.bd-uniform .cpv2-cell .bd-cell-lines > .bd-r1, .bd-cargo-wrap.bd-uniform .cpv2-cell .bd-cell-lines > .bd-r2, .bd-cargo-wrap.bd-uniform .cpv2-cell .bd-cell-lines > .bd-r3, .bd-cargo-wrap.bd-uniform .cpv2-cell .bd-cell-lines > .bd-r4, .bd-cargo-wrap.bd-uniform .cpv2-cell .bd-cell-lines > .bd-r5 { display: block; width: auto; text-align: left; letter-spacing: 0; }
        /*  ★ 3.46 — 4번째 줄(X-RAY 봉인번호 · IMDG · 리퍼 온도)이 칸을 넘으면 **조용히 잘린다**
            (.bd-cell-lines > div 가 overflow:hidden). 그래서 길이에 따라 줄여 담는다.
            ⚠ (칸 폭이 글자로 정해지는 격자) 자간이 0.7px 로 벌어져 있어 등급마다 자간도 같이 좁힌다 — 글꼴만 줄이면 모자란다.
              고정 칸 격자·폴백 격자(3.69-04)는 자간 0 이라 글꼴 크기만 0.5pt씩 줄인다(MID_PT_OF).
            ⚠ 선택자는 두 격자(.bd-cell = 폴백 · .cpv2-cell = 매트릭스)에 **둘 다** 건다.
              이 파일의 옛 .bd-line3/.bd-pos 규칙은 JSX 가 내는 클래스(bd-r3·bd-r5)와 안 맞아 죽어 있다. */
        /*  ★ 3.46-01 — **칸 안 다섯 줄의 자리는 X-RAY 가 붙어도 안 움직인다.**
            검수사 2026-09-14 «셀크기가 바뀌면 안되는데 바뀌었네요 셀크기는 절대 변경하면 안됩니다. 어렵게 맞춰 논것이라».
            3.46 초판은 4번째 줄 글꼴만 줄였는데, 위 두 곳의 line-height 가 «수»(1.15 · 1.1) 라
            자식마다 **자기 글꼴로 다시 계산**됐다. 그래서 그 줄 상자까지 같이 작아지고
            space-evenly 가 남는 자리를 나머지 네 줄에 나눠 줬다
            (크로뮴 실측 MCSC — 줄 높이 8.8px 가 전부 9.28px 로, 자리는 최대 1.45px 이동).
            ⇒ «길이»(1.15em · 1.1em) 로 주면 계산된 절대값이 그대로 상속돼 글꼴과 무관하게 같은 높이를 쓴다.
              글꼴이 같은 나머지 네 줄은 계산값이 종전과 똑같아 아무것도 안 변한다.
            ⚠ 커스텀 속성(--bd-lh: 1.15em)으로 푸는 길은 **안 된다** — 속성 안의 em 은 선언한 쪽이 아니라
              **쓰는 쪽(자식)** 글꼴로 풀려서 6.3pt 기준 9.66px 가 나왔다(크로뮴 실측). */

        /*  ⚠ 격자마다 바탕 글꼴이 다르다 — 고정 칸 격자는 칸 크기로 계산(6~8.5pt) · 폴백 7pt · 칸 폭이 글자로 정해지는 격자 8pt.
            4번째 줄을 줄일 때는 «바탕보다 크지 않게»(MID_PT_OF 가 바탕에서 시작) · 6pt 아래로는 안 내려간다. */
        /*  ★ 3.46-01 — **봉인번호가 적힌 그 줄만 노란 바탕.**
            검수사 2026-09-14 «그부분만 바탕에 노란색 처리 해주세요 흑백으로 인쇄해도 구분이 되게».
            색은 검수 리스트의 X-RAY 노랑과 **같은 한 벌**(inspectionList COLOR.xray = #ffe066) —
            같은 배 같은 표식이 종이마다 다른 색이면 안 된다.
            ⚠ print-color-adjust: exact — 브라우저 인쇄는 기본적으로 배경색을 **안 찍는다**.
              이것이 없으면 화면엔 노랗고 종이엔 하얗게 나가 «흑백에서 구분» 이 아예 성립하지 않는다.
            ⚠ 바탕색만 바꾼다 — 여백·테두리를 주면 칸 안 줄 자리가 움직인다(그게 이 판의 사고였다).
            ★ 3.69-04 — 줄이 14글자 폭 덩어리 안에 들어가 좁아졌다. 노랑은 종전처럼 **칸 폭 전체**(좌우 1.5pt 안쪽)에
              깔리도록 줄 상자 대신 ::before 띠로 칠한다. 칸(.cpv2-cell · .bd-cell)이 기준 상자이고 높이는 줄 간격 한 줄이다. */
        .bd-cargo-wrap .cpv2-cell .bd-r4.xr {   /* 칸 폭이 글자로 정해지는 격자 — 3.69-03 그대로 줄 상자를 칠한다 */
          background: #ffe066;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .bd-cell > .bd-r4.xr, .bd-cargo-wrap.bd-uniform .cpv2-cell .bd-cell-lines > .bd-r4.xr {
          background: none;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .bd-cell > .bd-r4.xr::before, .bd-cargo-wrap.bd-uniform .cpv2-cell .bd-cell-lines > .bd-r4.xr::before {
          content: ''; position: absolute; left: 1.5pt; right: 1.5pt; z-index: -1;
          height: calc(var(--bdc-fs, 8pt) * ${Ct});
          background: #ffe066;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .bd-cell > .bd-r4.xr::before { height: calc(${Mt}pt * ${Ct}); }
        /*  옛 등급(칸 폭이 글자로 정해지는 격자 전용 · midFitLegacy) — 고정 칸 격자·폴백 격자는 JSX 가 글자 크기를 인라인으로 준다.
            ⚠ 바닥에서는 **글꼴 대신 자간을 좁힌다.** 실봉인 최장 「DJHN225094」(10자)에 리퍼 온도가 겹치면 17자가 되는데
            6.3pt·자간 -0.1px 로는 84px 라 79px 칸을 넘어 조용히 잘렸다(3.46 감사·연막 실측). */
        .bd-cargo-wrap .cpv2-cell .bd-r4.x2 { font-size: min(7.2pt, 1em); letter-spacing: 0.1px; }
        .bd-cargo-wrap .cpv2-cell .bd-r4.x3 { font-size: min(6.3pt, 0.92em); letter-spacing: -0.45px; }
        /*  ★ 3.69-04 — 14폭을 넘는 4번째 줄(봉인번호 + 온도 · DG)은 칸 한가운데에 둔다. 줄 상자는 덩어리 폭(열) 그대로 두고
            (폭 0 · 최소 100% — 긴 줄이 덩어리를 넓혀 다른 네 줄을 밀지 않게) 글자만 양옆으로 고르게 넘친다.
            글자 크기는 JSX 가 인라인으로 준다(MID_PT_OF — 칸 폭 − 3pt 안에 들 때까지 0.5pt씩, 6pt 바닥). */
        .bd-cell > .bd-r4.wide, .bd-cargo-wrap.bd-uniform .cpv2-cell .bd-cell-lines > .bd-r4.wide { width: 0; min-width: 100%; display: flex; justify-content: center; overflow: visible; }
        .bd-cell .bd-r5, .bd-cargo-wrap .cpv2-cell .bd-r5 { color: #000; }   /* 3.69-03: 카스피는 칸 글씨가 전부 검정 */
        /* M6.33: 3번째 줄(상태+무게+규격)만 폰트 축소 — 정보 밀도 높아 한 줄에 안 들어감
           예: "C_K E 2.2 DC20" → 14자 + 공백 → 6pt로 줄여서 한 줄 보장 */
        .bd-cell .bd-line3 {
          font-size: 6pt;
          letter-spacing: -0.2px;
        }
        .bd-cell.empty { background: white; }
        .bd-cell.filled.ptk { background: white; }   /* 3.69-03: 바탕은 흰색 */
        .bd-cell.filled { background: white; }
        .bd-pos { color: #555; }
        .bd-hatch {
          height: 4px; margin: 2px 0; display: flex; gap: 6px;
        }
        .bd-hatch-seg { flex: 1 1 0; height: 0; margin: 2px 0.9pt 0; box-shadow: 0 0 0 0.9pt #000; }   /* 3.69-03: 카스피 해치 막대 1.8pt — 좌우 0.9pt 들여 커버 사이 틈 그대로 */
        .bd-tier-labels {
          display: flex; flex-direction: column;
          padding-left: 6px;
          font-size: 9pt;
          flex-shrink: 0;
        }
        /* tier 라벨 높이도 셀 행과 동일하게 flex로 동기화 (M6.94.17) */
        .bd-tier-labels span {
          flex: 1 1 0;
          min-height: var(--bd-row-h);
          display: flex; align-items: center; justify-content: center;
        }
        .bd-tier-gap { height: 8px !important; }
      `})]}),document.body)}function ir({voyage:t,voyageKey:n,onClose:a,initialMode:h="discharge",isLolo:c=!1,inspector:p="",viewDeckPlan:M=null,onXrayPrint:Y=null,xrayPrintOk:B=!1,autoAction:V=null,rfSkip:nt=!1}){var Bt,It,Gt,Vt,Ut,Yt,Xt,Wt,Jt,Zt,qt,Qt,te,ee,se,ne,re,ie,le,oe,ae,de,ce,pe,he,fe,be,me,ue,xe,ge,we,Se,Ne,Ce,je,ke,_e,Pe,Ee,Me,Oe,Te,Ae,Re,$e,Le,De,ye,Fe,ze,ve,Ke,He,Be,Ie,Ge,Ve,Ue,Ye,Xe;const[b,S]=H.useState(((It=(Bt=t==null?void 0:t.loading)==null?void 0:Bt.info)==null?void 0:It.voy)||""),[N,J]=H.useState(((Vt=(Gt=t==null?void 0:t.discharge)==null?void 0:Gt.info)==null?void 0:Vt.voy)||""),[C,L]=H.useState(((Ut=t==null?void 0:t.info)==null?void 0:Ut.berth)||((Xt=(Yt=t==null?void 0:t.discharge)==null?void 0:Yt.info)==null?void 0:Xt.berth)||""),K=Zs(t),y=(()=>{try{return qs(p,Qs(p))||tn(p)}catch{return!1}})(),[f,I]=H.useState(h==="loading"?"loading":"discharge"),[j,F]=H.useState(V==="cargo"?"cargo-v2":V==="detail"?"detail":null),_=()=>{V?a():F(null)},E=(t==null?void 0:t[f])||{},W=E.ediContainers||{},u=E.records||{},rt=E.completed||{},X=E.xrayList||{},i=E.xraySeals||{},w=H.useMemo(()=>en(nn(E),sn(t)),[(Jt=(Wt=E==null?void 0:E.raw)==null?void 0:Wt.edi)==null?void 0:Jt.uploadedAt,(qt=(Zt=E==null?void 0:E.raw)==null?void 0:Zt.edi)==null?void 0:qt.sizeBytes,W,t==null?void 0:t.swapFix]),x=H.useMemo(()=>rn(n,t),[(ee=(te=(Qt=t==null?void 0:t.discharge)==null?void 0:Qt.raw)==null?void 0:te.edi)==null?void 0:ee.uploadedAt,(re=(ne=(se=t==null?void 0:t.loading)==null?void 0:se.raw)==null?void 0:ne.edi)==null?void 0:re.uploadedAt,(oe=(le=(ie=t==null?void 0:t.discharge)==null?void 0:ie.raw)==null?void 0:le.edi)==null?void 0:oe.sizeBytes,(ce=(de=(ae=t==null?void 0:t.loading)==null?void 0:ae.raw)==null?void 0:de.edi)==null?void 0:ce.sizeBytes,n,t==null?void 0:t.swapFix,(he=(pe=t==null?void 0:t.restowList)==null?void 0:pe._meta)==null?void 0:he.at,(fe=t==null?void 0:t.info)==null?void 0:fe.berthShift,t==null?void 0:t.shiftManual,ln(t)]),D=H.useMemo(()=>{try{return on(n,t)}catch(o){return console.warn("[4.16 출력 센터] 예측 시프팅 지도 실패 — 확정만 그립니다:",o),x}},[x,n,(be=t==null?void 0:t.info)==null?void 0:be.berthShift,(me=t==null?void 0:t.info)==null?void 0:me.terminalStatus,(ue=t==null?void 0:t.info)==null?void 0:ue.lane,(we=(ge=(xe=t==null?void 0:t.discharge)==null?void 0:xe.raw)==null?void 0:ge.edi)==null?void 0:we.uploadedAt,(Ce=(Ne=(Se=t==null?void 0:t.discharge)==null?void 0:Se.raw)==null?void 0:Ne.edi)==null?void 0:Ce.sizeBytes,t==null?void 0:t.keepOnboard,(je=t==null?void 0:t.catosPlan)==null?void 0:je.at]),et=H.useMemo(()=>an(n,t,D),[D,n,(ke=t==null?void 0:t.info)==null?void 0:ke.berthShift,(_e=t==null?void 0:t.info)==null?void 0:_e.terminalStatus,(Ee=(Pe=t==null?void 0:t.restowList)==null?void 0:Pe._meta)==null?void 0:Ee.mailAt,(Oe=(Me=t==null?void 0:t.restowList)==null?void 0:Me._meta)==null?void 0:Oe.at,(Re=(Ae=(Te=t==null?void 0:t.discharge)==null?void 0:Te.raw)==null?void 0:Ae.edi)==null?void 0:Re.uploadedAt,(De=(Le=($e=t==null?void 0:t.loading)==null?void 0:$e.raw)==null?void 0:Le.edi)==null?void 0:De.uploadedAt,(ze=(Fe=(ye=t==null?void 0:t.discharge)==null?void 0:ye.raw)==null?void 0:Fe.edi)==null?void 0:ze.sizeBytes,(He=(Ke=(ve=t==null?void 0:t.loading)==null?void 0:ve.raw)==null?void 0:Ke.edi)==null?void 0:He.sizeBytes]),Q=new Set(Object.keys(x||{}).filter(o=>o&&!o.startsWith("_"))),q=f==="discharge"?Lt(t,Q):null,s=!!(q&&q.basis!=="edi"),l=o=>!o||o.cn&&Qe(Q,u,f,o.cn)?!1:s?!!(o.cn&&q.set.has(o.cn)):o.cn&&u[o.cn]?!0:f==="discharge"?_n(o)?!1:!o.pod||jt(o.pod):!o.pol||jt(o.pol),m=new Set(["pol","pod","npod","fpod","bay","row","tier","pos","iso","fe","rf","fr","ot","tk","dg","oog","voy","vsl"]),d=dn(w),tt=[...new Set([...Object.keys(d),...Object.keys(u),...s?q.set:[]])].map(o=>{const P=d[o]||(u[o]||!s?{}:ps(t,o)),st=u[o]||{},U=!!d[o],v={...P};return Object.entries(st).forEach(([$,lt])=>{var We;if(lt===""||lt==null)return;if(U&&st.iso_pick&&($==="iso"||$==="rf"||$==="fr"||$==="ot"||$==="tk")){v[$]=lt;return}const ws=($==="rf"||$==="fr"||$==="ot"||$==="tk"||$==="dg"||$==="oog")&&lt===!0&&P[$]!==!0;if(!($==="tmp_missing"&&lt===!0&&P.tmp)){if(U&&st.pod_pick&&$==="pod"){v.pod=lt;return}if($==="pol"&&U){if(f!=="discharge"||!P.pol)return;const wt=fs(P.pol,lt,P.pod);wt!==P.pol&&(v.pol=wt);return}if(!(U&&m.has($)&&!ws&&!(cn.has($)&&pn(P,$)))){if($==="wt"){const wt=hn(lt);wt>0&&(v.wt=wt);return}if($==="op"){v.op=hs(lt,P&&P.op,(We=t==null?void 0:t.info)==null?void 0:We.vsl);return}v[$]=lt}}}),U&&st.iso_pick&&(v.oog=fn(st,P.oog)),v.cn=U&&!P.cn&&!u[o]?`__SLOT_${P.bay||""}_${P.row||""}_${P.tier||""}_${o}`:o,U&&!P.cn&&!u[o]&&(v.pendingCn=!0,v._slot=!0),v._src=U?u[o]?"both":"edi":"list",v._comp=rt[o]||null,u[o]&&(v._inList=!0),X[o]&&(v._xray=!0,v._xraySealNo=String((i[o]||{}).seal||"").trim()),s?bn(v,q):v}),O=(Be=t==null?void 0:t.info)==null?void 0:Be.forecast,at=new Set(Array.isArray(O==null?void 0:O.urgentCns)?O.urgentCns:[]),r=new Set(Array.isArray(O==null?void 0:O.luggageCns)?O.luggageCns:[]),g=new Set((Array.isArray(O==null?void 0:O.specialCns)?O.specialCns:[]).map(o=>String(o||"").trim().toUpperCase()).filter(Boolean)),k=mn(tt,at,r,(O==null?void 0:O.luggageSeals)||null,g),G=o=>{if(!o)return"";const P=o.bay||(o.pos?String(o.pos).slice(0,3):"");return P?String(P).padStart(3,"0").slice(0,3):""},T=o=>{if(!o)return"";const P=Dt(o);if(P.inStorage)return"";const st=P.bay||(o.pos?String(o.pos).slice(0,3):"");return st?String(st).padStart(3,"0").slice(0,3):""},A=o=>!!(o&&o.cn&&x&&x[o.cn]),z=new Set;k.forEach(o=>{if(!l(o)&&!A(o))return;const P=T(o);P&&P!=="000"&&z.add(P)});const Z=k.filter(o=>{const P=G(o);return P&&P!=="000"}),ot=k.filter(o=>{const P=T(o);return P&&z.has(P)}),ct=cs(String(((Ie=t==null?void 0:t.info)==null?void 0:Ie.vsl)||"").toUpperCase(),k.map(o=>o&&o.op)),pt=k.filter(l).map(o=>{const P=o&&o.op?ct(o.op):null;return P&&P!==o.op?{...o,op:P}:o}),ft=Je(pt);let gt=0,ht=0;const dt=new Set;ot.forEach(o=>{const P=Dt(o);if(P.row){const st=parseInt(P.row);st>0&&(st%2===0?gt=Math.max(gt,st):ht=Math.max(ht,st))}P.tier&&dt.add(P.tier)});const _t={maxLeft:gt,maxRight:ht},Pt=Array.from(dt),it=(t==null?void 0:t.info)||{},mt=it.imo||"",vt=it.vsl||"",Tt=ft.length;k.length;const At=f==="discharge"?"양하":"선적",Kt=o=>{if(o===f)return ft.length;if(o==="discharge")return Lt(t,Q).set.size;const P=(t==null?void 0:t[o])||{},st=P.ediContainers||{},U=P.records||{},v=[];return Object.entries(st).forEach(([$,lt])=>{lt&&v.push({...lt,_src:U[$]?"both":"edi",_inList:!!U[$]})}),Object.keys(U).forEach($=>{st[$]||v.push({...U[$]||{},cn:$,_src:"list",_inList:!0})}),Je(v).filter($=>{if($.cn&&Qe(Q,U,o,$.cn))return!1;if($._inList)return!0;const lt=o==="discharge"?$.pod:$.pol;return!lt||jt(lt)}).length},xs=Kt("discharge"),gs=Kt("loading"),Rt=(o=!1)=>{if(Tt===0){alert(`${At} 컨테이너가 없습니다`);return}let P={};try{P=Pn(n,t,null,{confirmed:x})||{}}catch(U){console.warn("[4.48 출력 센터] 본선 잔류 예보 실패 — 별첨2 는 확정만 싣습니다:",U),P={}}const st=En({...x,...P},w,t);if(o===!0){let U=null;try{U=Mn(t,f)}catch(v){console.warn("[4.75 제출용] 작업 표기를 만들지 못했습니다 —",v),alert("작업 표기를 만들지 못해 제출용을 열지 못했습니다.");return}if(!U||!Object.keys(U.byCn).length){alert("앱으로 직접 입력한 호기가 없어 체크할 컨이 없습니다. 제출용을 열지 않습니다.");return}ts(ft,f,it,[],{appendix:!1,submit:!0,marks:U,noReefer:nt});return}ts(ft,f,it,st,{appendix:y,noReefer:nt})},Ht=H.useRef(!1);if(H.useEffect(()=>{V!=="inspection"||Ht.current||(Ht.current=!0,Rt(),a())},[]),j==="cargo")return F("cargo-v2"),null;if(j==="cargo-v2"){const o=c||/RZOR|RIZHAO/i.test(`${((Ge=t==null?void 0:t.info)==null?void 0:Ge.vsl)||""} ${n||""}`),st=(f==="loading"?(()=>{try{return un(t,k)}catch(v){return console.warn("[5.37] 수석 선적 입력 덱플랜 실패",v),null}})():null)||(Array.isArray((Ve=E.stowagePlan)==null?void 0:Ve.decks)&&E.stowagePlan.decks.length?E.stowagePlan:null);let U=null;if(o){if(st)U=st;else if(f==="loading"&&M&&f===h&&Array.isArray(M.decks)&&M.decks.length)U=M;else if(f==="loading")try{U=xn({containers:k.filter(v=>v&&v.cn&&!v._slot&&!String(v.cn).startsWith("__")),termWork:E.termWork||{},bayWork:E.bayWork||null,assign:((Ue=E.stowagePlan)==null?void 0:Ue.assign)||null,voy:((Ye=t==null?void 0:t.info)==null?void 0:Ye.voy_l)||((Xe=t==null?void 0:t.info)==null?void 0:Xe.voy)||"",foreLolo:Ze(t).n,foreLoloFull:Ze(t).full})}catch(v){console.warn("[4.04] RZOR 덱플랜 생성 실패 — 카고플랜으로 연다",v)}}if(U&&Array.isArray(U.decks)&&U.decks.length){const v=String(it.vslFull||"RIZHAO ORIENT").toUpperCase(),$=gn(it),lt=f==="loading"?()=>On({plan:U,vsl:v,voy:it.voy_l||it.voy||(n||"").split("_").pop()||"",date:$,inspector:p||""}):()=>Un({plan:U,containers:k,xrayMap:X,vsl:v,date:$,fills:Tn});return e.jsx($t,{name:"덱플랜 출력",onClose:_,children:e.jsx(wn,{plan:U,containers:k,xrayMap:X,termWork:E.termWork||{},voyageInfo:it,mode:f,inspector:p,onExcel:lt,onClose:_})})}return e.jsx($t,{name:"양하/선적 PLAN",onClose:_,children:e.jsx(Sn,{containers:Z,legendContainers:pt,mode:f,voyageInfo:it,shipImo:mt,shipName:vt,xrayMap:X,shiftingMap:D,keepOnboard:t==null?void 0:t.keepOnboard,shiftStatus:et.label,keyInfo:f==="loading"?K:null,inspector:p,onClose:_})})}return j==="detail"?e.jsx($t,{name:"베이 상세 인쇄",onClose:_,children:e.jsx(er,{containers:ot,xrayMap:E.xrayList||{},xraySeals:E.xraySeals||{},keyInfo:f==="loading"?K:null,mode:f,voyageInfo:it,voyageKey:n,shipImo:mt,shipName:vt,globalRowRange:_t,globalTiers:Pt,onClose:_})}):e.jsx("div",{className:"fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center",children:e.jsxs("div",{className:"bg-ink-900 w-full sm:max-w-lg sm:rounded-sheet rounded-t-sheet max-h-[95vh] overflow-y-auto flex flex-col pop-in border-2 border-ink-700",children:[e.jsxs("div",{className:"sticky top-0 z-10 bg-ink-900 rounded-t-sheet",style:{backgroundImage:"radial-gradient(110% 130% at 0% 0%, rgb(var(--st-lod) / .24), transparent 70%)"},children:[e.jsxs("div",{className:"flex items-center justify-between gap-3 px-4 pt-4 pb-3",children:[e.jsxs("h2",{className:"text-lg font-black text-dim-100 flex items-center gap-3 min-w-0",children:[e.jsx("span",{className:"print-ico",style:{width:44,height:44,fontSize:24,background:"linear-gradient(180deg, #f59e0b, #b45309)"},children:"🖨️"}),e.jsxs("span",{className:"min-w-0",children:[e.jsx("span",{className:"block leading-tight",children:"검수 자료 출력"}),e.jsx("span",{className:"block text-xs2 font-bold text-dim-300 leading-tight mt-0.5",children:"양하·선적 × 검수 리스트 · 양하/선적 PLAN · 베이 상세 · VGM · 작업 보고서"})]})]}),e.jsx("button",{onClick:a,className:"p-2 rounded-pill border-2 border-ink-700 bg-ink-850 hover:bg-ink-750 shrink-0","aria-label":"닫기",children:e.jsx(as,{className:"w-5 h-5"})})]}),e.jsx("div",{className:"px-4 pb-3",children:e.jsxs("div",{className:"seg",children:[e.jsxs("button",{onClick:()=>I("discharge"),"aria-pressed":f==="discharge",className:`seg-btn ${f==="discharge"?"on-dis":""}`,children:[e.jsx(Ns,{className:"w-4 h-4"}),"양하 (",xs,")"]}),e.jsxs("button",{onClick:()=>I("loading"),"aria-pressed":f==="loading",className:`seg-btn ${f==="loading"?"on-lod":""}`,children:[e.jsx(Cs,{className:"w-4 h-4"}),"선적 (",gs,")"]})]})})]}),e.jsxs("div",{className:"p-4 space-y-3",children:[Tt===0?e.jsxs("div",{className:"text-center py-8 text-dim-300",children:[e.jsx("p",{className:"text-3xl mb-2",children:"📭"}),e.jsx("p",{children:"이 모드에 컨테이너 자료가 없습니다"}),e.jsx("p",{className:"text-xs mt-1",children:"[업로드] 탭에서 EDI/리스트를 올린 뒤 사용합니다"})]}):e.jsxs(e.Fragment,{children:[e.jsxs("p",{className:"text-xs text-dim-300",children:[At," ",e.jsxs("strong",{className:"text-dim-100",children:[Tt,"대"]})," · 평택항 ",At," 대상만 포함"]}),e.jsxs("button",{onClick:()=>Rt(),className:"print-tile",children:[e.jsx("span",{className:"print-ico",style:{background:"linear-gradient(180deg, #14b37d, #047857)"},children:"📋"}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsx("div",{className:"font-black text-dim-100",children:"검수 리스트"}),e.jsx("div",{className:"text-xs2 text-dim-300 mt-0.5 leading-snug",children:"A4 세로 세 단 · 인쇄 창 위 단추로 장 나누기(이어서·20/40·풀/엠티·선사별·포트별) · 시트1(전체) + 시트2(특수화물 별첨)"})]}),e.jsx(bt,{className:"w-5 h-5 text-dim-400 shrink-0"})]}),e.jsxs("button",{onClick:()=>Rt(!0),className:"print-tile","data-print-submit":"1",children:[e.jsx("span",{className:"print-ico",style:{background:"linear-gradient(180deg, #0ea5e9, #0369a1)"},children:"✔"}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsx("div",{className:"font-black text-dim-100",children:"검수 리스트 (제출용)"}),e.jsx("div",{className:"text-xs2 text-dim-300 mt-0.5 leading-snug",children:"위 리스트와 같은 양식 · 작업한 컨에 ✔호기 표기 · 머리 아래에 누가 몇 호기에서 몇 대 · 비고에 실오류·데미지 기록"})]}),e.jsx(bt,{className:"w-5 h-5 text-dim-400 shrink-0"})]}),e.jsxs("button",{onClick:()=>F("cargo-v2"),className:"print-tile",children:[e.jsx("span",{className:"print-ico",style:{background:"linear-gradient(180deg, #4f8ff7, #1d4ed8)"},children:"📐"}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsxs("div",{className:"font-black text-dim-100 leading-tight",children:[f==="loading"?"선적":"양하",e.jsx("span",{className:"block text-xs2 font-bold text-dim-300",children:f==="loading"?"(STOWAGE)PLAN":"(DISCHARGING)PLAN"})]}),e.jsx("div",{className:"text-xs2 text-dim-300 mt-0.5 leading-snug",children:"표준 도면 양식 그대로 · 베이별 단면 · 별첨(선사별·특수화물)"})]}),e.jsx(bt,{className:"w-5 h-5 text-dim-400 shrink-0"})]}),e.jsxs("button",{onClick:()=>F("detail"),className:"print-tile",children:[e.jsx("span",{className:"print-ico",style:{background:"linear-gradient(180deg, #8b5cf6, #5b21b6)"},children:"🚢"}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsx("div",{className:"font-black text-dim-100",children:"베이 상세"}),e.jsx("div",{className:"text-xs2 text-dim-300 mt-0.5 leading-snug",children:"베이별 슬롯 단위 컨테이너 위치 · 검수 현장용"})]}),e.jsx(bt,{className:"w-5 h-5 text-dim-400 shrink-0"})]}),f==="discharge"&&Y&&e.jsxs("button",{onClick:()=>{if(!B){alert("X-RAY 리스트는 양하 화면에서 출력을 열어야 나옵니다.");return}Y()},className:"print-tile","data-testid":"hub-xray",children:[e.jsx("span",{className:"print-ico",style:{background:"linear-gradient(180deg, #ef4444, #991b1b)"},children:"🔍"}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsx("div",{className:"font-black text-dim-100",children:"X-RAY 리스트"}),e.jsx("div",{className:"text-xs2 text-dim-300 mt-0.5 leading-snug",children:"세관 X-RAY 대상 · 봉인번호·봉인자 · 제출용/인계용 (양하)"})]}),e.jsx(bt,{className:"w-5 h-5 text-dim-400 shrink-0"})]}),y&&!nt&&e.jsxs("button",{onClick:()=>{const o=Nn(k);if(!o.length){alert("이 항차에 풀 리퍼가 없습니다");return}Cn(o,{name:it.vslName||it.vsl||String(n||"").split("_")[0],voy:it.voy||String(n||"").split("_").slice(1).join("_"),modeLabel:f==="loading"?"선적":"양하",date:new Date(Date.now()+9*3600*1e3).toISOString().slice(0,10)})},className:"print-tile","data-testid":"hub-reefer",children:[e.jsx("span",{className:"print-ico",style:{background:"linear-gradient(180deg, #06b6d4, #0e7490)"},children:"❄"}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsx("div",{className:"font-black text-dim-100",children:"리퍼 온도 리스트"}),e.jsx("div",{className:"text-xs2 text-dim-300 mt-0.5 leading-snug",children:"리스트·셋팅·실제 온도 세 가지 · 수석 인계용 · 인쇄/PDF · 엑셀"})]}),e.jsx(bt,{className:"w-5 h-5 text-dim-400 shrink-0"})]}),f==="discharge"&&Object.keys(qe(t)).length>0&&e.jsxs("button",{onClick:()=>jn(t.discharge.mfnList,n,it,p,t),className:"print-tile","data-testid":"hub-mfn",children:[e.jsx("span",{className:"print-ico",style:{background:"linear-gradient(180deg, #f59e0b, #b45309)"},children:"⚠"}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsx("div",{className:"font-black text-dim-100",children:"MFN 목록"}),e.jsxs("div",{className:"text-xs2 text-dim-300 mt-0.5 leading-snug",children:["화물은 있으나 양하 리스트에 없는 컨 ",Object.keys(qe(t)).length,"대 · 중국행 주의 · 인쇄/PDF · 엑셀"]})]}),e.jsx(bt,{className:"w-5 h-5 text-dim-400 shrink-0"})]}),f==="loading"&&y&&e.jsxs("button",{onClick:()=>{if(!ft.length){alert("선적 컨테이너가 없습니다");return}kn(ft,it)},className:"print-tile",children:[e.jsx("span",{className:"print-ico",style:{background:"linear-gradient(180deg, #f59e0b, #b45309)"},children:"⚖️"}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsx("div",{className:"font-black text-dim-100",children:"VGM 리스트"}),e.jsx("div",{className:"text-xs2 text-dim-300 mt-0.5 leading-snug",children:"평택 선적분 컨별 VGM(kg) · 본선 요청 시 제출용 (영문)"})]}),e.jsx(bt,{className:"w-5 h-5 text-dim-400 shrink-0"})]})]}),y&&e.jsxs("div",{className:"quest-card space-y-2",style:{borderColor:"rgb(var(--st-lod) / .55)"},children:[e.jsx("div",{className:"text-sm2 font-black text-amber-200 mb-1",children:"📄 FINAL WORKING REPORT 출력"}),e.jsxs("div",{className:"grid grid-cols-2 gap-2",children:[e.jsxs("div",{children:[e.jsx("label",{className:"text-2xs text-dim-300 block mb-0.5",children:"양하 항차"}),e.jsx("input",{type:"text",value:N,onChange:o=>J(o.target.value),placeholder:"예: 0145N",className:"w-full bg-ink-850 border-2 border-line-strong rounded-pill px-3 py-2 text-sm text-dim-100"})]}),e.jsxs("div",{children:[e.jsx("label",{className:"text-2xs text-dim-300 block mb-0.5",children:"선적 항차"}),e.jsx("input",{type:"text",value:b,onChange:o=>S(o.target.value),placeholder:"예: 0146S",className:"w-full bg-ink-850 border-2 border-line-strong rounded-pill px-3 py-2 text-sm text-dim-100"})]})]}),e.jsxs("div",{children:[e.jsx("label",{className:"text-2xs text-dim-300 block mb-0.5",children:"BERTH"}),e.jsx("input",{type:"text",value:C,onChange:o=>L(o.target.value),placeholder:"예: 6",className:"w-full bg-ink-850 border-2 border-line-strong rounded-pill px-3 py-2 text-sm text-dim-100"})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-3 pt-1",children:[e.jsxs("button",{onClick:()=>ls(t,(t==null?void 0:t.info)||{},"settlement",{dischVoy:N,loadVoy:b,berth:C}),className:"pop-btn pop-amber",style:{flexDirection:"column",gap:0,minHeight:56},children:[e.jsx("span",{className:"text-sm2",children:"📄 결재용"}),e.jsx("span",{className:"text-2xs font-bold opacity-85",children:"완료 가정"})]}),e.jsxs("button",{onClick:()=>ls(t,(t==null?void 0:t.info)||{},"actual",{dischVoy:N,loadVoy:b,berth:C}),className:"pop-btn pop-blue",style:{flexDirection:"column",gap:0,minHeight:56},children:[e.jsx("span",{className:"text-sm2",children:"📄 작업용"}),e.jsx("span",{className:"text-2xs font-bold opacity-85",children:"진행 현황"})]})]})]})]}),e.jsxs("div",{className:"p-4 border-t-2 border-ink-700 text-xs text-dim-400 leading-relaxed",children:["출력을 누르면 미리보기가 뜹니다 — 검수 리스트",y?"·VGM·작업 보고서":"","는 새 창, 양하/선적 PLAN·베이 상세는 이 화면 위. 미리보기에서 인쇄하거나 PDF로 저장하세요(단추가 없는 창은 Ctrl+P).",e.jsx("br",{}),"💡 컬러 인쇄 권장 (특수화물 색상 구분)"]})]})})}export{ir as default};
