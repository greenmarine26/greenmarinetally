import{bn as B,bm as js,bg as e,aT as hs,b as ks,c as _s,ao as ft}from"./vendor-BnHnmyQ1.js";import{f5 as Mt,hw as fs,dI as Ps,gD as bs,dH as Es,g3 as zt,er as jt,bE as ms,fZ as us,f_ as xs,h2 as Ms,eu as Os,f2 as Ts,as as Rs,bG as As,aQ as $s,bK as vt,hk as Ls,aK as Ds,bS as ys,dT as Fs,eC as zs,bN as vs,hu as Bs,aJ as Ks,C as Hs,fF as Is,eq as Gs,aI as Vs,aP as Us,e1 as Ys,gh as Xs,eT as Ws,B as Js,dQ as Zs,z as qs,eM as Qs,hj as tn,aV as en,ep as sn,ee as nn,ar as rn,gY as ln,dJ as on,b7 as an,gj as dn,gB as cn,gy as pn,bI as hn,n as fn,bJ as bn,g1 as mn,eJ as un,fd as xn,g$ as gn,bH as es,gp as wn,go as Sn,a3 as yt,gq as Nn,aT as Cn,bw as jn,p as Ft,R as kn,Q as _n,ga as Pn,fL as En,fl as ss,fK as Mn,fM as On,ex as ns,ey as Tn,eS as Rn,gA as An,e9 as $n,fJ as rs,bR as Ln,W as Dn}from"./index-DmT5zMUe.js";import"./baydict-DBqSydwE.js";const yn=`
<div id="print-toolbar" class="print-toolbar" style="position:fixed;top:0;left:0;right:0;background:#1e293b;color:#fff;padding:8pt 10pt;display:flex;gap:8pt;justify-content:center;z-index:1000;border-bottom:2pt solid #f59e0b;font-family:'Malgun Gothic','맑은 고딕',sans-serif;">
  <button onclick="window.print()" style="background:#059669;color:#fff;border:none;padding:6pt 14pt;font-size:11pt;border-radius:4pt;cursor:pointer;font-weight:bold;">🖨 프린터 인쇄</button>
  <button onclick="window.__savePDF()" style="background:#0284c7;color:#fff;border:none;padding:6pt 14pt;font-size:11pt;border-radius:4pt;cursor:pointer;font-weight:bold;">📄 PDF 저장</button>
  <button onclick="window.__exportExcel()" style="background:#d97706;color:#fff;border:none;padding:6pt 14pt;font-size:11pt;border-radius:4pt;cursor:pointer;font-weight:bold;">📊 엑셀 다운로드</button>
  <button onclick="window.close()" style="background:#475569;color:#fff;border:none;padding:6pt 14pt;font-size:11pt;border-radius:4pt;cursor:pointer;">✕ 닫기</button>
</div>`,Fn=`
@media print { .print-toolbar { display: none !important; } body { padding-top: 0 !important; } }
body { padding-top: 50pt; }`,zn=`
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
    try { if (window.__onExcelSaved) window.__onExcelSaved(); } catch (e2) { /* 부른 화면이 닫혔다 — 파일은 이미 받았다 */ }
  } catch (e) {
    alert('엑셀 다운로드 실패: ' + e.message);
  }
};`;function vn(t){if(!(!t||!t.document))try{const s=t.document.createElement("style");s.textContent=Fn,t.document.head.appendChild(s),t.document.body.insertAdjacentHTML("afterbegin",yn);const h=t.document.createElement("script");h.textContent=zn,t.document.body.appendChild(h)}catch(s){console.error("toolbar 주입 실패:",s)}}function Bn(t,s="출력",h=null){const a=window.open("","_blank","width=900,height=1200");return a?(a.document.write(t),a.document.close(),h&&(a.__onExcelSaved=h),setTimeout(()=>{vn(a);try{a.focus()}catch{}},200),a):(alert("팝업이 차단되었습니다. 팝업 허용 후 다시 시도하세요."),null)}const Ot={KRPUS:"PUS",KRKAN:"KAN",KRPTK:"PTK",KRPYT:"PTK",KRINC:"INC",PYT:"PTK",KRPYOTM:"PTK",PYOTM:"PTK",KRPYO:"PTK",VNSGN:"SGN",VNHPP:"HPP",THLCH:"LCH",THBKK:"BKK",JPTYO:"TYO",JPYOK:"YOK",MYPEN:"PEN",MYPKG:"PKG",CNTAG:"TAG",CNNTG:"NTG",BSE:"PUS",HCC:"SGN",LCC:"LCH",PUS:"PUS",KAN:"KAN",PTK:"PTK",SGN:"SGN",LCH:"LCH",BKK:"BKK",TYO:"TYO",PEN:"PEN",PKG:"PKG",INC:"INC",HPP:"HPP",YOK:"YOK",TAG:"TAG",NTG:"NTG"},mt={DJSC:"DJS",NSSL:"NSL",HASL:"HAS",SNKO:"SKR",HSLI:"HSL",JEON:"HSL",DWIC:"DWS",EASK:"EAS",TJMS:"TJM",WDFC:"WDF",SCLK:"SIT"},is=["SKR","NSL","DJS","HAS","HSL"],ls=["PUS","KAN","SGN","LCH","BKK","PKG","PEN","TYO","YOK","HPP","INC","TAG","NTG"],os={D2:"20",D5:"HC",D4:"40",R5:"HC",R2:"20"};function as(t){if(!t)return"?";const s=String(t).trim().toUpperCase();return Ot[s]?Ot[s]:s.length>=3?s.slice(-3):"?"}function Kn(t,s){const h=s||(d=>String(d||"").toUpperCase().trim()),a=d=>h(String(d||"").slice(0,3).toUpperCase()),p=t.isBooking===!0||t.pendingCn===!0||typeof t.cn=="string"&&t.cn.startsWith("__BOOK_");if(t.op){const d=String(t.op).toUpperCase();return mt[d]?h(mt[d]):a(d)}if(t.bl&&t.bl.length>=4){const d=t.bl.slice(0,4).toUpperCase();if(mt[d])return h(mt[d])}if(t.carrierCode){const d=String(t.carrierCode).toUpperCase();return mt[d]?h(mt[d]):a(d)}return!p&&t.cn&&t.cn.length>=3?a(t.cn):"?"}function Hn(t){const s=String(t.iso||"").toUpperCase().trim();return os[s]?os[s]:s?/^4H/.test(s.replace(/\s/g,""))?"HC":Ms(t):t.cn&&/^[A-Z]{4}\d{7}$/.test(t.cn)&&parseInt(t.cn[10])>=4?"HC":"20"}function In(t){if(t.fe){const h=String(t.fe).toUpperCase().trim();return h==="E"||h==="EMPTY"||h==="MT"||h==="P"?"E":"F"}if(t.cargoType)return String(t.cargoType).toUpperCase()==="F"?"F":"E";const s=String(t.iso||"").toUpperCase();return Os(s)?"F":s.endsWith("E")?"E":"F"}function Gn(t,s){if(s==="disch")return as(t.pol);{const h=t.tsport||t.printpod||t.pod;let a=as(h);if(a==="?"&&t.bl){const p=String(t.bl).toUpperCase().match(/^[A-Z]{4}PT([A-Z]{3})/);p&&Ot[p[1]]&&(a=Ot[p[1]])}return a}}function Vn(t){const s=Array.from(t),h=ls.filter(p=>s.includes(p)),a=s.filter(p=>!ls.includes(p)).sort();return[...h,...a]}function Un(t,s="settlement"){var it;const h=[];for(const b of["discharge","loading"]){const O=(t==null?void 0:t[b])||{};for(const g of[O.ediContainers,O.records])for(const V of Object.values(g||{}))V&&V.op&&h.push(V.op)}const a=bs(String(((it=t==null?void 0:t.info)==null?void 0:it.vsl)||"").toUpperCase(),h),p={},d={};if(s==="actual"&&t.records&&new Set(Object.keys(t.records).map(b=>String(b).toUpperCase())),t){t=Es(t);const b=(O,g,V)=>{if(!O)return;const E=O.ediContainers||{},$=O.records||{};O.completed&&new Set(Object.keys(O.completed).map(f=>String(f).toUpperCase()));const U=V==="disch"&&s!=="actual"&&t.discharge===O?zt(t):null;let D;s==="actual"?D=O.completed&&Object.keys(O.completed).length>0?Object.keys(O.completed):Object.keys($):(D=U?[...U.set]:Object.keys($),!U&&D.length===0&&(D=Object.values(E).filter(f=>V==="disch"?jt(f.pod):jt(f.pol)).map(f=>f.cn))),D.forEach(f=>{var J;const H=String(f).toUpperCase(),S=E[H]||E[f]||U&&E[U.ediKeyOf.get(f)]||{},F=$[H]||$[f]||(U?ms(t,f):{});let P;if(S&&S.cn){P={...S};for(const[r,x]of Object.entries(F))(P[r]===null||P[r]===void 0||P[r]==="")&&x&&(P[r]=x);(F.op||S.op)&&(P.op=us(F.op,S.op,(J=t==null?void 0:t.info)==null?void 0:J.vsl)),V==="disch"&&S.pol&&(P.pol=xs(S.pol,F.pol,S.pod)),F.pod_pick&&F.pod&&(P.pod=F.pod)}else P={...F};if(P.cn=f,!P.cn)return;const q=Kn(P,a),z=Gn(P,V),L=Hn(P),N=In(P);g[q]||(g[q]={}),g[q][z]||(g[q][z]={}),g[q][z][L]||(g[q][z][L]={F:0,E:0}),g[q][z][L][N]++})};b(t.discharge||t.disch,p,"disch"),b(t.loading||t.load,d,"load")}const _={20:{F:0,E:0},40:{F:0,E:0},HC:{F:0,E:0},45:{F:0,E:0}},Y={20:{F:0,E:0},40:{F:0,E:0},HC:{F:0,E:0},45:{F:0,E:0}};for(const b of Object.keys(p))for(const O of Object.keys(p[b]))for(const g of Object.keys(p[b][O]))_[g]&&(_[g].F+=p[b][O][g].F,_[g].E+=p[b][O][g].E);for(const b of Object.keys(d))for(const O of Object.keys(d[b]))for(const g of Object.keys(d[b][O]))Y[g]&&(Y[g].F+=d[b][O][g].F,Y[g].E+=d[b][O][g].E);const K=Object.values(_).reduce((b,O)=>b+O.F+O.E,0),X=Object.values(Y).reduce((b,O)=>b+O.F+O.E,0);return{disch:p,load:d,totalDS:_,totalLD:Y,dischTotal:K,loadTotal:X}}function ds(t,s,h,a){const p=(a[t]||{})[s]||{};return["20","40","HC","45"].map(d=>{const _=(p[d]||{})[h]||0;return _>0?String(_):""})}function Yn(t,s="settlement",h={}){var m,c,y,tt,W,n,u,T,I,C;const{disch:a,load:p,totalDS:d,totalLD:_,dischTotal:Y,loadTotal:K}=Un(t,s),X=t.info||((m=t.discharge)==null?void 0:m.info)||((c=t.loading)==null?void 0:c.info)||{},it=X.vsl||X.vessel||X.vesselName||"VESSEL",b=h.dischVoy||((tt=(y=t.discharge)==null?void 0:y.info)==null?void 0:tt.voy)||((n=(W=t.discharge)==null?void 0:W.info)==null?void 0:n.voyNo)||X.voy_d||"",O=h.loadVoy||((T=(u=t.loading)==null?void 0:u.info)==null?void 0:T.voy)||((C=(I=t.loading)==null?void 0:I.info)==null?void 0:C.voyNo)||X.voy_l||"";let g;b&&O&&b!==O?g=`${b} & ${O}`:b?g=b:O?g=O:g=h.voy||X.voy||X.voyNo||"";const V=h.date||X.date||fs(),E=h.berth||X.berth||"";let $=X.pier;if(!$&&E){const A=String(E).match(/(\d+)\s*번선석/);if(A){const v=parseInt(A[1],10);v>=6&&v<=9?$="PCTC":v>=13&&v<=16&&($="PNCT")}}const U=$||"PCTC",D=E?Ps(E):"-",f=X.port||"PYEONGTAEK, KOREA",H=new Set([...Object.keys(a),...Object.keys(p)]),S=[...is.filter(A=>H.has(A)),...Array.from(H).filter(A=>!is.includes(A)).sort()],F=[];for(const A of S){const v=new Set([...Object.keys(a[A]||{}),...Object.keys(p[A]||{})]);if(v.size===0)continue;const nt=Vn(v),et=nt.length*2;let pt=!1;nt.forEach((ht,Tt)=>{const _t=Tt===nt.length-1;["F","E"].forEach(ct=>{const dt=[];pt||(dt.push(`<td rowspan="${et}" class="op-cell">${A}</td>`),pt=!0),ct==="F"&&dt.push(`<td rowspan="2" class="port-cell">${ht}</td>`),dt.push(`<td class="fe-cell">${ct}</td>`);const bt=ds(A,ht,ct,a);dt.push(`<td class="disch-first">${bt[0]}</td>`),dt.push(...bt.slice(1).map(gt=>`<td>${gt}</td>`));const xt=ds(A,ht,ct,p);dt.push(`<td class="load-first">${xt[0]}</td>`),dt.push(...xt.slice(1).map(gt=>`<td>${gt}</td>`)),dt.push('<td class="shift-first"></td><td></td><td></td><td></td>');const Rt=_t&&ct==="E"?' class="op-end"':"";F.push(`<tr${Rt}>${dt.join("")}</tr>`)})})}const P=(A,v)=>{const nt=[];v&&nt.push('<td colspan="2" rowspan="2" class="total-label">Total</td>'),nt.push(`<td class="fe-cell">${A}</td>`),["20","40","HC","45"].forEach(et=>{const pt=d[et][A],ht=et==="20"?' class="disch-first"':"";nt.push(`<td${ht}>${pt||"-"}</td>`)}),["20","40","HC","45"].forEach(et=>{const pt=_[et][A],ht=et==="20"?' class="load-first"':"";nt.push(`<td${ht}>${pt||"-"}</td>`)});for(let et=0;et<4;et++){const pt=et===0?' class="shift-first"':"";nt.push(`<td${pt}>-</td>`)}return`<tr class="total-row">${nt.join("")}</tr>`},L=273-78-5,N=25.4/72,J=F.length+2,x=Math.max(7.7,Math.min(11.5,L/Math.max(1,J)/N)),j=Math.max(6,Math.round(x*.78*10)/10),R=Math.max(5.4,Math.round(j*.89*10)/10),Q=Math.max(6.6,Math.round(j*1.11*10)/10),st=J*x*N>L+.5,w=Math.max(0,45-F.length-2),i=[];for(let A=0;A<w;A++){const v=[];if(A%3===0){const nt=Math.min(3,w-A);v.push(`<td rowspan="${nt}" class="op-cell"></td>`)}v.push("<td></td>"),v.push("<td></td>"),v.push('<td class="disch-first"></td>',"<td></td>","<td></td>","<td></td>"),v.push('<td class="load-first"></td>',"<td></td>","<td></td>","<td></td>"),v.push('<td class="shift-first"></td>',"<td></td>","<td></td>","<td></td>"),i.push(`<tr class="empty-row">${v.join("")}</tr>`)}let o;return Y>0&&K>0?o='<div class="bottom-row"><div><b>Remarks : Discharging</b></div><div><b>Remarks : Loading</b></div></div>':K>0?o='<div class="bottom-single"><div><b>Remarks : Loading</b></div></div>':o='<div class="bottom-single"><div><b>Remarks : Discharging</b></div></div>',`<!DOCTYPE html><html><head><meta charset="utf-8"><title>FINAL WORKING REPORT (VOUCHER)</title>
<style>
@page { size: A4 portrait; margin: 0.8cm; }
body { font-family: 'Malgun Gothic', '맑은 고딕', sans-serif; margin: 0; font-size: 9pt; color: #000; }
.content { padding: 4mm; }
.title { text-align: center; font-size: 18pt; font-weight: bold; margin-bottom: 4pt; }
.subtitle { text-align: center; font-size: 13pt; font-weight: bold; border: 1pt solid #000; padding: 3pt; margin-bottom: 6pt; }
.info-row { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8pt; margin-bottom: 6pt; font-size: 10pt; }
.info-row b { display: inline-block; min-width: 60pt; }
table.voucher { width: 100%; border-collapse: collapse; font-size: ${j}pt; border: 1.5pt solid #000; }
table.voucher th, table.voucher td { border: 0.5pt solid #000; text-align: center; padding: 0 2pt; height: ${x.toFixed(2)}pt; line-height: 1.05; }
table.voucher th { background: #f0f0f0; font-weight: bold; font-size: ${R}pt; }
.op-cell { font-weight: bold; vertical-align: middle; font-size: ${Q}pt; }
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
<div class="subtitle">FINAL WORKING REPORT (VOUCHER)${s==="actual"?" — 작업용 (현재 진행)":""}</div>
<div class="info-row">
<div><b>M/V :</b> ${it}</div>
<div><b>VOY # :</b> ${g}</div>
<div><b>DATE :</b> ${V}</div>
<div><b>PIER :</b> ${U}</div>
<div><b>BERTH :</b> ${D}</div>
<div><b>PORT :</b> ${f}</div>
</div>
<table class="voucher">
<thead><tr>
<th rowspan="2">OPERATOR</th><th rowspan="2">PORT</th><th rowspan="2">FULL (F)<br>EMPTY (E)</th>
<th colspan="4">DISCH (${Y})</th>
<th colspan="4">LOAD (${K})</th>
<th colspan="4">SHIFT (0)</th>
</tr><tr>
<th class="disch-first">20'</th><th>40'</th><th>HC</th><th>45'</th>
<th class="load-first">20'</th><th>40'</th><th>HC</th><th>45'</th>
<th class="shift-first">20'</th><th>40'</th><th>HC</th><th>45'</th>
</tr></thead>
<tbody>${F.join("")}${i.join("")}${P("F",!0)}${P("E",!1)}</tbody></table>
${o}${st?`<div class="too-tall">※ 선사 ${S.length}곳 · ${J}줄 — 읽을 수 있는 가장 작은 글자(${j}pt)로도 한 장에 안 들어갑니다. 둘째 장이 이어집니다.</div>`:""}
<div class="signs"><div>CHIEF CHECKER</div><div>CHIEF OFFICER</div></div>
</div></body></html>`}function cs(t,s={},h="settlement",a={}){const p=Yn(t,h,a),d=`FINAL WORKING REPORT ${h==="settlement"?"결재용":"작업용"}`,_={voyageKey:a.voyageKey,mode:""};Bn(p,"FINAL_WORKING_REPORT",()=>Mt(d,_,"엑셀"))&&Mt(d,_)}const Pt={style:"thin",color:{rgb:"000000"}},St={top:Pt,bottom:Pt,left:Pt,right:Pt},Nt=(t={})=>({name:"Arial",sz:8,...t}),Xn=t=>String(t||"").replace("#","").toUpperCase();function Wn(t,{plan:s,containers:h=[],xrayMap:a={},vsl:p="RIZHAO ORIENT",date:d="",fills:_={},mode:Y="discharge"}={}){const K=$s({plan:s,containers:h,xrayMap:a,termWork:{},vsl:p,date:d,mode:Y}),X=t.utils.book_new(),it=b=>K.fmtWt(b,!1);return K.pages.forEach((b,O)=>{const g={},V=[],E=(r,x,j,R)=>{if(j==null||j===""){R&&(g[t.utils.encode_cell({r,c:x})]={t:"s",v:"",s:R});return}g[t.utils.encode_cell({r,c:x})]={t:typeof j=="number"?"n":"s",v:j,...R?{s:R}:{}}},$=(r,x,j,R,Q,st)=>{for(let ot=r;ot<=j;ot++)for(let w=x;w<=R;w++)E(ot,w,ot===r&&w===x?Q:"",st);(j>r||R>x)&&V.push({s:{r,c:x},e:{r:j,c:R}})},U=b.px.cols,D=U+1,f=8,H=r=>({font:Nt({sz:r.sz||10,bold:!!r.bold}),alignment:{horizontal:r.h||"left",vertical:"center"}});$(0,1,0,U,`MV "${K.head.vsl}" _STOWAGE PLAN`,H({sz:16,bold:!0,h:"center"}));const S=Math.max(8,U-12);$(1,1,1,S-1,`"${b.label}" - DECK`,H({sz:12,bold:!0,h:"center"})),[["VOY. NO",K.head.voy],["DATE",K.head.dateShown],["L/PORT",K.head.lport],["D/PORT",K.head.dport]].forEach(([r,x],j)=>{E(2+j,1,r,H({})),E(2+j,2,":",H({})),E(2+j,3,x,H({}))});const F=b.totals,P=r=>({font:Nt({sz:9,bold:r}),alignment:{horizontal:"center",vertical:"center"},border:St});$(1,S,1,S+4,"SUB TOTAL",P(!0)),["SIZE","20'","40'","45'","TTL"].forEach((r,x)=>E(2,S+x,r,P(!1))),["CONT",F.n[20],F.n[40],F.n[45],F.ttl].forEach((r,x)=>E(3,S+x,r,P(!1))),["SIZE","20'","40'"].forEach((r,x)=>E(2,S+6+x,r,P(!1))),["CAPACITY",F.ch20,F.ch40].forEach((r,x)=>E(3,S+6+x,r,P(!1))),E(4,S+6,"Weight",P(!0)),$(4,S+7,4,S+8,it(F.wt),P(!1));const q=(r,x,j,R,Q)=>$(r,x,r+3,x+j-1,R.join(`
`),Q);for(const r of b.empties)r.slot&&q(f+r.ri*4,1+r.ci,r.span,[],{border:St});for(const r of b.cells){const x=[r.cn,r.wt,...r.lug?["LUG"]:[],r.type];r.letter&&x.push(r.letter),r.urgent&&!/긴급/.test(String(r.type||""))&&x.push("▲ 긴급"),r.xray&&x.push("★ X-RAY");const j=r.fill&&_[r.letter]?{patternType:"solid",fgColor:{rgb:Xn(_[r.letter])}}:void 0;q(f+r.ri*4,1+r.ci,r.span,x,{font:Nt({sz:8}),alignment:{horizontal:"center",vertical:"center",wrapText:!0},border:r.lug?{top:{style:"medium",color:{rgb:"7C3AED"}},bottom:{style:"medium",color:{rgb:"7C3AED"}},left:{style:"medium",color:{rgb:"7C3AED"}},right:{style:"medium",color:{rgb:"7C3AED"}}}:St,...j?{fill:j}:{}})}if(b.art){const r=x=>({ri:Math.round((x.y-b.px.y0)/b.px.uh),ci:Math.round((x.x-b.px.x0)/b.px.uw)});for(const x of[...b.art.hatch,...b.art.gray]){const j=r(x);$(f+j.ri*4,1+j.ci,f+j.ri*4+3,1+j.ci,"",{border:St,fill:{patternType:"solid",fgColor:{rgb:"D9D9D9"}}})}for(const x of b.art.cs){const j=r(x);$(f+j.ri*4,1+j.ci,f+j.ri*4+3,1+j.ci,`C/S
4000`,{font:Nt({sz:8}),alignment:{horizontal:"center",vertical:"center",wrapText:!0},border:St})}}for(let r=0;r<b.px.rows;r++)$(f+r*4,D,f+r*4+3,D,r+1,H({sz:12,bold:!0,h:"center"}));b.zone&&E(f+b.px.rows*4+1,1,`LOLO 구역(D덱 10~15칸) ${b.zone.count}대 — 출력(굵은 선)과 같은 칸`,H({sz:9}));let z=f+b.px.rows*4+3;if(O===0){const r=K.totals,x=["B","C","D"].filter(w=>r.decks[w]),j=w=>[w[20].D+w[20].R,w[20].D,w[20].R,w[40].D+w[40].R,w[40].D,w[40].R,w[45].D+w[45].R,w[45].D,w[45].R,w.L20,w.L40,w.n],R=z;["CHASSIS","20'","40'","Weight"].forEach((w,i)=>E(R,1+i,w,P(i===0))),$(R,5,R+1,5,"",P(!1)),["20'","D","R","40'","D","R","45'","D","R"].forEach((w,i)=>$(R,6+i,R+1,6+i,w,P(!1))),$(R,15,R,16,"LUG",P(!1)),E(R+1,15,"20'",P(!1)),E(R+1,16,"40'",P(!1)),$(R,17,R+1,17,"TTL",P(!1));const Q=x.map(w=>[`${w}-DECK`,r.decks[w].ch20,r.decks[w].ch40,it(r.decks[w].wt)]);Q.push(["TTL",r.ch20,r.ch40,it(r.wt)]);const st=[["F",j(r.F)],["E",j(r.E)],["TTL",j(r.TTL)]],ot=Math.max(Q.length,st.length+1);for(let w=0;w<ot;w++){const i=R+1+w;(Q[w]||["","","",""]).forEach((m,c)=>E(i,1+c,m,P(!1)));const o=w-(ot-st.length);o>=0&&(E(i,5,st[o][0],P(!1)),st[o][1].forEach((m,c)=>E(i,6+c,m,P(!1))))}z=R+1+ot+2}z+=2;const L={font:Nt({sz:11}),alignment:{horizontal:"center",vertical:"center"}};$(z,1,z,3,"",{border:{bottom:{style:"medium",color:{rgb:"000000"}}}}),$(z+1,1,z+1,3,"Chief Checker",L),$(z,5,z,7,"",{border:{bottom:{style:"medium",color:{rgb:"000000"}}}}),$(z+1,5,z+1,7,"Chief Officer",L);const N=z+2;g["!ref"]=t.utils.encode_range({s:{r:0,c:0},e:{r:N,c:Math.max(D,S+8,18)}}),g["!merges"]=V,g["!cols"]=Array.from({length:Math.max(D,S+8,18)+1},(r,x)=>({wch:x===0?2:x===D?5:11}));const J=[];for(let r=0;r<=N;r++)J.push({hpx:r>=f&&r<f+b.px.rows*4?13:16});g["!rows"]=J,t.utils.book_append_sheet(X,g,`${b.label==="UNDER"?"UNDER":b.label}-DECK`)}),X}const Jn={orientation:"landscape",paper:9,margin:.3937,centered:!0,fit:!0};async function Zn(t){const s=await Ts(),h=Wn(s,t),a=`STOWAGE_PLAN_${String(t.plan&&t.plan.voy||"RZOR").replace(/[^A-Za-z0-9_-]/g,"")}_DISCHARGE.xlsx`,p=Rs(s,s.write(h,{bookType:"xlsx",type:"array"}),[Jn]);return As(p,a),a}const qn=.55,gs=(t,s)=>Gs(t,s);function Qn(t){const s={};return Array.isArray(t)&&t.forEach(h=>{if(!h||!h.bay)return;const a=Is(h.bay);a&&(s[a]=s[a]||[]).push(h)}),s}function tr(t,s){s=s||{};const h=new Set;for(const d of t)d%2===0&&h.add(d);for(const[d,_]of Object.entries(s)){const Y=parseInt(d,10);if(Y%2===0&&h.add(Y),_&&_.pairEven!=null){const K=parseInt(_.pairEven,10);Number.isFinite(K)&&h.add(K)}}const a=new Set,p=[];for(const d of t.filter(_=>_%2===1).sort((_,Y)=>_-Y)){if(a.has(d))continue;const _=d-1;_>0&&h.has(_)&&!a.has(_)?(p.push({even:_,odd:d,key:`${_}-${d}`}),a.add(d),a.add(_)):(p.push({even:null,odd:d,key:`${d}`}),a.add(d))}for(const d of[...h].sort((_,Y)=>_-Y))a.has(d)||(p.push({even:d,odd:null,key:`${d}`}),a.add(d));return p.sort((d,_)=>(d.even??d.odd)-(_.even??_.odd)),p}const kt=14,Ct=1.067,Et=7,Bt=(t,s)=>{const h=(Number(t)||87)*.75,a=(Number(s)||48)*.75,p=d=>Math.floor(d*2+1e-6)/2;return Math.max(6,Math.min(p((h-3)/(kt*.6)),p((a-1.5)/(5*Ct))))},ut=t=>{let s=0;for(const h of String(t||""))s+=h.charCodeAt(0)>8192?2:1;return s},Kt=t=>(Number(t)||87)*.75-3,ws=(t,s,h)=>{const a=Number(h)||Bt(s,null),p=ut(t);if(p<=kt)return a;let d=a;for(;d>6&&p*.6*d>Kt(s)+1e-6;)d-=.5;return Math.max(6,d)},er=(t,s,h)=>{const a=Number(h)||Bt(s,null);if(ut(t)<=kt)return"";const p=ws(t,s,a),d=ut(t)*.6*p<=Kt(s)+1e-6;return p<=6&&(p<a||!d)?" wide x3":p<a?" wide x2":" wide"},Ht=[8.5,7.2,6.3],sr=[.7,.1,-.45],Ss=(t,s)=>Math.floor(((t||87)-8)/(Ht[s]*96/72*.6+sr[s])),nr=(t,s)=>{const h=ut(t);for(let a=0;a<Ht.length;a++)if(h<=Ss(s,a))return a?` x${a+1}`:"";return" x3"};function ps(t,s,h,a=!1){try{const p=String(t.pol||"").replace(/^KR/,"").slice(0,3)||"   ",d=String(t.pod||"").replace(/^KR/,"").slice(0,3)||"   ",_=String(t.via||""),Y=p===d,K=Y?`${p}/${d}`:`${p}/`,X=`*${Y?_||" ":_||d}`,it=String(t.cn||""),b=(typeof t.line=="string"&&/[A-Z]/i.test(t.line)?t.line:String(t.carrier||"")).toUpperCase();let O="C_K";b==="CKL"||b==="CK"?O="C_K":b==="SOC"||b.includes("SOC")?O="SOC":b&&(O=b.slice(0,3));const g=t.fe||(String(t.iso||"").endsWith("0")?"E":"F");let V="0.0";try{const j=parseFloat(t.wt);Number.isFinite(j)&&(V=(j/1e3).toFixed(1))}catch{}const E=`${g}${V}`,$=String(Qs(t.iso)||""),U=String(t.tmp??"").trim(),D=t._xray?`★${String(t._xraySealNo||"").trim()||"XRAY"}`:"",f=t.imdg?`${String(t.imdg)}`:U?`${U}C`:"";let H=[D,f].filter(Boolean).join(" ");const S=a?ut(H)>Ss(s,Ht.length-1):ut(H)*.6*6>Kt(s)+1e-6;D&&S&&(H=[D.replace("★",""),f].filter(Boolean).join(" "));const F=a?nr(H,s):er(H,s,h),P=!a&&F?ws(H,s,h):null,q=parseInt(t.bay,10),z=Number.isFinite(q)&&q>=100?String(q):String(Number.isFinite(q)?q:0).padStart(2,"0"),L=String(t.row??"00").padStart(2,"0"),N=String(t.tier??"00").padStart(2,"0"),J=`....${z}${L}${N}`,r=`${K.padEnd(7)}${X}`,x=`${O.padEnd(3)} ${g}${V.padStart(4)} ${$}`;return{left1:K,right1:X,line1:r,cn:it,carrier:O,fewt:E,type:$,line3:x,mid:H,midCls:F,midPt:P,midXray:!!D,pos:J}}catch(p){return console.error("[formatCellParts] error",p,t),{left1:"",right1:"",line1:"",cn:String(t&&t.cn||""),carrier:"",fewt:"",type:"",line3:"",mid:"",midCls:"",midPt:null,midXray:!1,pos:""}}}function rr({even:t,odd:s,bayMap:h,mode:a,voyageInfo:p,voyageKey:d,shipName:_,dictBay:Y,dictBaysSummary:K={},dictBayDef:X=null,globalRowRange:it,globalTiers:b,dictShipMeta:O,colorMap:g={},isPrintTarget:V=!0,uniformCell:E=null,keyInfo:$=null}){const U=[...t!=null&&h[String(t)]||[],...s!=null&&h[String(s)]||[]],D=B.useMemo(()=>{let n=0,u=0,T=!1;for(const A of[t,s]){if(A==null)continue;const v=K[parseInt(A,10)];if(!v)continue;const nt=v.rowMaxEvenLocal??v.rowMaxEven,et=v.rowMaxOddLocal??v.rowMaxOdd;nt&&(n=Math.max(n,nt)),et&&(u=Math.max(u,et))}for(const A of U){const v=parseInt(A.row),nt=parseInt(A.tier);if(!(!Number.isFinite(v)||!nt||v>=90)){if(v===0){T=!0;continue}v%2===0?n=Math.max(n,v):u=Math.max(u,v)}}if(!n&&!u)return["08","06","04","02","01","03","05","07"];const I=[];for(let A=n;A>=2;A-=2)I.push(String(A).padStart(2,"0"));const C=[];for(let A=1;A<=u;A+=2)C.push(String(A).padStart(2,"0"));return T?[...I,"00",...C]:[...I,...C]},[t,s,K,U]),f=D.length,H={};U.forEach(n=>{const u=String(n.tier).padStart(2,"0"),T=String(n.row||"00").padStart(2,"0");H[`${u}-${T}`]=n});const S=B.useMemo(()=>{const n=t!=null&&s!=null,u=t??s;if(u==null)return null;const T=n?`(${String(t).padStart(2,"0")})${String(s).padStart(2,"0")}`:String(u).padStart(2,"0");if(X)try{const I=Vs(X,T,{posMap:Us(U)});if(I&&I.nDeckCols>0)return I}catch(I){console.warn("[2.56] buildBayGrid 실패 — STD_ROWS 폴백",T,I)}return null},[t,s,X,U]),F=B.useMemo(()=>{const n=new Set,u=new Set;return[t,s].forEach(T=>{if(T==null)return;const I=K[parseInt(T,10)];I&&((I.deckTiersLocal||I.deckTiers||[]).forEach(C=>n.add(String(C).padStart(2,"0"))),(I.holdTiersLocal||I.holdTiers||[]).forEach(C=>u.add(String(C).padStart(2,"0"))))}),{deck:n,hold:u}},[t,s,K]),P=F.deck.size>0||F.hold.size>0,q=B.useMemo(()=>{if(S&&typeof S.hatchCount=="number")return S.hatchCount;for(const n of[t,s]){if(n==null)continue;const u=K[parseInt(n,10)];if(u!=null&&u.hatchCount)return Math.max(1,Math.min(3,u.hatchCount))}return 1},[S,s,t,K]),z=B.useMemo(()=>{let n=S&&Array.isArray(S.hatchRows)?S.hatchRows:null;if(!n)for(const u of[t,s]){if(u==null)continue;const T=K[parseInt(u,10)];if(T&&Array.isArray(T.hatchRows)){n=T.hatchRows;break}}return Ys(n,null)},[S,s,t,K]),L=Array.from(P?new Set([...F.deck,...F.hold,...U.map(n=>String(n.tier).padStart(2,"0")).filter(n=>n!=="NaN")]):new Set([...Array.isArray(b)?b.map(n=>String(n).padStart(2,"0")):[],...U.map(n=>String(n.tier).padStart(2,"0")).filter(n=>n!=="NaN")])),N=L.filter(n=>parseInt(n)>=80).sort((n,u)=>parseInt(u)-parseInt(n)),J=L.filter(n=>parseInt(n)<80).sort((n,u)=>parseInt(u)-parseInt(n)),r=Y?Y.hasHold!==!1:U.some(n=>parseInt(n.tier)<80),x=Y?Y.hasDeck!==!1:!0,j=n=>n>=100?String(n):String(n).padStart(2,"0");let R;t!=null&&s!=null?R=`BAY(${j(t)})${j(s)}`:t!=null?R=`BAY${j(t)}`:R=`BAY${j(s)}`;const Q=(p==null?void 0:p.voy_d)||"",st=(p==null?void 0:p.voy_l)||"",ot=(p==null?void 0:p.voy)||"";let w;a==="discharge"?w=Q||ot:a==="loading"?w=st||ot:Q&&st&&Q!==st?w=`양하 ${Q} / 선적 ${st}`:w=Q||st||ot;const i=(()=>{try{return Xs(p||{}).name||(p==null?void 0:p.vsl)||_||""}catch{return(p==null?void 0:p.vsl)||_||""}})(),o=a==="loading"?"POL : PTK":a==="discharge"?"POD : PTK":"POL : PTK",m=a==="loading"&&s!=null?Ws($,s,n=>{const[u,T]=n.split("-");return!!H[`${u.padStart(2,"0")}-${T}`]}):null,c=(n,u)=>{const T=H[`${n}-${u}`],I=!T&&m?m.get(`${parseInt(n,10)}-${String(u).padStart(2,"0")}`):null;if(I)return e.jsx("div",{className:"bd-cell empty","data-key-slot":I,style:{position:"relative",display:"flex",alignItems:"center",justifyContent:"center"},children:e.jsx(qs,{size:"11pt"})},`${n}-${u}`);if(!T)return e.jsx("div",{className:"bd-cell empty"},`${n}-${u}`);const C=ps(T,null,Et);return e.jsxs("div",{className:"bd-cell filled",children:[e.jsx("div",{className:"bd-r1",children:C.line1}),e.jsx("div",{className:"bd-r2",children:C.cn}),e.jsx("div",{className:"bd-r3",children:C.line3}),e.jsx("div",{className:`bd-r4${C.midCls||""}${C.midXray?" xr":""}`,style:C.midPt?{fontSize:`${C.midPt}pt`}:void 0,children:C.mid||" "}),e.jsx("div",{className:"bd-r5",children:C.pos})]},`${n}-${u}`)},y=(n,u)=>{const T=H[`${String(u).padStart(2,"0")}-${n.rowLbl}`];if(!T)return null;const I=!E,C=ps(T,E?E.w:null,E?E.fs:null,I);return e.jsxs("div",{className:"bd-cell-lines",children:[tt(T)&&e.jsxs("svg",{className:"bd-oog",viewBox:"0 0 3 2",preserveAspectRatio:"none","aria-hidden":"true",children:[tt(T).includes("W")&&e.jsxs(e.Fragment,{children:[e.jsx("polygon",{points:"1,1 0.5,1.5 1,2"}),e.jsx("polygon",{points:"2,1 2.5,1.5 2,2"})]}),tt(T).includes("H")&&e.jsxs(e.Fragment,{children:[e.jsx("polygon",{points:"1,1 1.5,0.3 2,1"}),e.jsx("rect",{x:"1.26",y:"0.15",width:"0.48",height:"0.85"})]})]}),I?e.jsxs("div",{className:"bd-r1",children:[e.jsx("span",{children:C.left1}),e.jsx("span",{children:C.right1})]}):e.jsx("div",{className:"bd-r1",children:C.line1}),e.jsx("div",{className:"bd-r2",children:C.cn}),I?e.jsxs("div",{className:"bd-r3",children:[e.jsx("span",{children:C.carrier}),e.jsx("span",{children:C.fewt}),e.jsx("span",{children:C.type})]}):e.jsx("div",{className:"bd-r3",children:C.line3}),e.jsx("div",{className:`bd-r4${C.midCls||""}${C.midXray?" xr":""}`,style:C.midPt?{fontSize:`${C.midPt}pt`}:void 0,children:C.mid||" "}),e.jsx("div",{className:"bd-r5",children:C.pos})]})},tt=n=>{if(!n)return"";const u=Number(n.ovh||0)>0,T=Number(n.ovw||0)>0||Number(n.oogL||0)>0||Number(n.oogR||0)>0;return(u?"H":"")+(T?"W":"")},W=(n,u)=>{const T=H[`${String(u).padStart(2,"0")}-${n.rowLbl}`];if(!T)return{};const I=gs(T,a),C=I?Zs(T,a):null;C&&g[C];const A=tt(T);return{className:`cpv2-cell bd-fill${I?" ptk":""}${A?` cpv2-oog-${A}`:""}`}};return e.jsxs("div",{className:`bd-page${V?"":" bd-noprint"}`,children:[!V&&e.jsx("div",{className:"bd-noprint-badge no-print",children:"인쇄 제외 (화면 표시용)"}),e.jsxs("div",{className:"bd-header",children:[e.jsx("span",{children:i}),e.jsxs("span",{children:["VOY NO : ",w]}),e.jsx("span",{children:o})]}),e.jsx("div",{className:"bd-title",children:R}),S?e.jsx("div",{className:`bd-cargo-wrap${E?" bd-uniform":""}`,style:E?{"--bdc-w":`${E.w}px`,"--bdc-h":`${E.h}px`,"--bdc-fs":`${E.fs}pt`,"--bdc-gc":String(Math.max(S.nDeckCols||0,S.nHoldCols||0,1))}:void 0,children:e.jsx(Js,{data:S,colorMap:g,gridCols:Math.max(S.nDeckCols||0,S.nHoldCols||0),globalHatch:{maxDeck:Math.max((S.deckTiers||[]).length,1),maxHold:Math.max((S.holdTiers||[]).length,1),maxSide:Math.max((S.deckTiers||[]).length,(S.holdTiers||[]).length,1)},renderCellContent:y,cellExtra:W,fixedCellVar:E?"--bdc-w":null,keyCells:m})}):e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"bd-row-labels-top",children:D.map((n,u)=>e.jsx("span",{className:"bd-rl",children:n},`${n}-${u}`))}),e.jsxs("div",{className:"bd-grid-wrap",children:[e.jsxs("div",{className:"bd-grid",children:[x&&N.map(n=>e.jsx("div",{className:"bd-tier-row",style:{gridTemplateColumns:`repeat(${f}, minmax(0, 1fr))`},children:D.map(u=>c(n,u))},n)),x&&r&&e.jsx("div",{className:"bd-hatch",children:(z||Array.from({length:q}).map(()=>0)).map((n,u)=>e.jsx("div",{className:"bd-hatch-seg",style:n>0?{flex:`${n} 1 0`}:void 0},u))}),r&&J.map(n=>e.jsx("div",{className:"bd-tier-row",style:{gridTemplateColumns:`repeat(${f}, minmax(0, 1fr))`},children:D.map(u=>c(n,u))},n))]}),e.jsxs("div",{className:"bd-tier-labels",children:[x&&N.map(n=>e.jsx("span",{children:n},n)),x&&r&&e.jsx("span",{className:"bd-tier-gap"}),r&&J.map(n=>e.jsx("span",{children:n},n))]})]}),e.jsx("div",{className:"bd-row-labels-bot",children:D.map(n=>e.jsx("span",{className:"bd-rl",children:n},n))})]})]})}const ir=typeof window<"u"&&("ontouchstart"in window||(navigator.maxTouchPoints||0)>0);function lr({onPrinted:t=null,containers:s,mode:h,voyageInfo:a,shipImo:p,shipName:d,voyageKey:_,globalRowRange:Y,globalTiers:K,onClose:X,xrayMap:it,xraySeals:b,keyInfo:O=null}){const g=B.useMemo(()=>(s||[]).map(i=>{if(!i)return i;let o=i;if(!o._xraySealNo&&it&&it[o.cn]){const c=String(((b||{})[o.cn]||{}).seal||(o._xraySeal||{}).seal||"").trim();o={...o,_xray:!0,_xraySealNo:c}}const m=vt(o);return m.src==="edi"||m.src==="rec"?o:{...o,bay:m.bay,row:m.row,tier:m.tier,_planBay:o.bay,_planRow:o.row,_planTier:o.tier}}),[s,it,b]),[V,E]=B.useState("all"),[$,U]=B.useState([]),[D,f]=B.useState(1),H=B.useRef(D);H.current=D;const S=B.useRef(null);Ls(S,()=>H.current,f,{min:.15,max:3});const F=B.useMemo(()=>Ds(g||[],h),[g,h]),P=B.useMemo(()=>{let i=0,o=0,m=!1,c=0,y=0,tt=!1;for(const W of g){if(!W.row||!W.tier)continue;const n=parseInt(W.row),u=parseInt(W.tier);if(!u)continue;const T=u>=80;if(n===0){T?m=!0:tt=!0;continue}T?n%2===0?i=Math.max(i,n):o=Math.max(o,n):n%2===0?c=Math.max(c,n):y=Math.max(y,n)}return{maxLeft:Math.max(i,c),maxRight:Math.max(o,y),has00:m||tt,deck:{maxLeft:i,maxRight:o,has00:m},hold:{maxLeft:c,maxRight:y,has00:tt}}},[g]),q=Y||P,z=B.useMemo(()=>Qn(g),[g]),L=B.useMemo(()=>{const i=new Set;for(const o of g||[]){const m=parseInt(o.bay,10);Number.isFinite(m)&&m>0&&i.add(m)}return i.size},[g]),N=B.useMemo(()=>{if(!p&&!d)return null;const i=(()=>{var W;try{return((W=ys({info:a}))==null?void 0:W.code)||""}catch{return""}})(),o=Fs(p,d,{ediBayCount:L,vslCode:i,callsign:(a==null?void 0:a.callsign)||"",vslFull:(a==null?void 0:a.vslFull)||d||""});if(!o)return null;const m=zs(o),c=vs({bayDef:o.bayDef},o._v5Matrix,g,m?"user":o.source);let y={...c.bayDef,source:o.source,_userOwned:m},tt=null;try{tt=Bs(y,g||[]),y=tt.def}catch(W){console.warn("[5.24] 출력 넓혀 그리기 실패 — 정본 그대로",W),tt=null}return{...o,_userOwned:m,bayDef:y,_enrichMeta:c._enrichMeta||o._enrichMeta,_gkWide:tt}},[p,d,g,a]),J=B.useMemo(()=>{var i;return(i=N==null?void 0:N.bayDef)!=null&&i.bayList?N.bayDef.bayList.map(o=>parseInt(o,10)).filter(o=>Number.isFinite(o)):null},[N]),r=B.useMemo(()=>{var o;if(!((o=N==null?void 0:N.bayDef)!=null&&o.baysSummary))return{};const i={};return N.bayDef.baysSummary.forEach(m=>{i[parseInt(m.bayNo,10)]=m}),i},[N]),x=B.useMemo(()=>{var i,o,m,c;return{rowMaxEven:(i=N==null?void 0:N.bayDef)==null?void 0:i.rowMaxEven,rowMaxOdd:(o=N==null?void 0:N.bayDef)==null?void 0:o.rowMaxOdd,deckTiers:(m=N==null?void 0:N.bayDef)==null?void 0:m.deckTiers,holdTiers:(c=N==null?void 0:N.bayDef)==null?void 0:c.holdTiers}},[N]),j=B.useMemo(()=>{const i=m=>Number.isFinite(m)&&m<99,o=new Set;return J&&J.forEach(m=>{i(m)&&o.add(m)}),Object.keys(r).forEach(m=>{const c=parseInt(m,10);i(c)&&o.add(c)}),Object.keys(z).forEach(m=>{const c=parseInt(m,10);i(c)&&o.add(c)}),[...o].sort((m,c)=>m-c)},[J,r,z]),R=B.useMemo(()=>{const i=N!=null&&N.bayDef?Ks(N.bayDef):null;if(!i||i.length===0)return tr(j,r);const o=new Set;i.forEach(c=>{c.even!=null&&o.add(c.even),c.odd!=null&&o.add(c.odd)});const m=i.map(c=>({even:c.even,odd:c.odd,key:c.even!=null&&c.odd!=null?`${c.even}-${c.odd}`:String(c.even!=null?c.even:c.odd)}));for(const c of j)o.has(c)||!(Number.isFinite(c)&&c<99)||(m.push(c%2===0?{even:c,odd:null,key:String(c)}:{even:null,odd:c,key:String(c)}),o.add(c));return m.sort((c,y)=>(c.even!=null&&c.odd!=null||c.even!=null?c.even:c.odd)-(y.even!=null&&y.odd!=null||y.even!=null?y.even:y.odd)),m},[N,j,r]),Q=B.useMemo(()=>{let i=0,o=0;for(const tt of R){const W=(tt.odd!=null?r[tt.odd]:null)||(tt.even!=null?r[tt.even]:null);if(!W||!(Array.isArray(W.deckCells)&&W.deckCells.length>0||Array.isArray(W.holdCells)&&W.holdCells.length>0))continue;const u=(W.deckCells||[]).map(Number).filter(et=>Number.isFinite(et)&&et>0),T=u.length>0?Math.max(...u):0,I=T>0?T:Number(W.rowCount)||9,C=(W.holdCells||[]).map(Number).filter(et=>Number.isFinite(et)&&et>0),A=C.length>0?Math.min(Math.max(...C),I):0;i=Math.max(i,I,A,1);const v=(W.deckTiersLocal||W.deckTiers||[]).length,nt=(W.holdTiersLocal||W.holdTiers||[]).length;o=Math.max(o,v+nt)}if(!i)return null;const m=Math.max(78,Math.min(118,Math.floor(1046/i))),c=Math.floor(655/Math.max(o,1)),y=Math.max(46,Math.min(84,c,Math.round(m*qn)));return{w:m,h:y,fs:Bt(m,y)}},[R,r]),st=R,ot=B.useMemo(()=>{const i=new Set;for(const o of R){const m=[...o.even!=null&&z[String(o.even)]||[],...o.odd!=null&&z[String(o.odd)]||[]];let c;V==="all"?c=m.length>0:V==="ptk"?c=m.some(y=>gs(y,h)):V==="single"?c=$.includes(o.key):c=!1,c&&i.add(o.key)}return i},[R,z,V,$,h]),w=ot.size;return js.createPortal(e.jsxs("div",{className:"fixed inset-0 z-50 bg-black/90 flex flex-col bd-print-modal",children:[e.jsxs("div",{className:"no-print flex flex-col p-3 bg-slate-900 border-b border-slate-700 gap-2",children:[e.jsxs("div",{className:"flex items-center justify-between flex-wrap gap-2",children:[e.jsxs("div",{className:"text-base font-bold text-slate-100 min-w-0",children:["📋 베이 상세 미리보기 (전체 ",st.length,"베이 · 인쇄 ",w,")"]}),e.jsxs("div",{className:"flex gap-2",children:[e.jsxs("div",{className:"flex gap-2 print:hidden",children:[e.jsx("button",{onClick:()=>{if(w===0){alert("인쇄할 베이가 없습니다. 출력 모드(전체/평택분/베이 지정)를 확인하세요.");return}t&&t("출력"),window.print()},className:"bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded whitespace-nowrap",children:"🖨 인쇄"}),e.jsx("button",{onClick:()=>{if(w===0){alert("인쇄할 베이가 없습니다. 출력 모드를 확인하세요.");return}alert('인쇄 창에서 "PDF로 저장" 선택하세요'),t&&t("출력"),setTimeout(()=>window.print(),100)},className:"bg-sky-600 hover:bg-sky-700 text-white font-bold py-2 px-3 rounded whitespace-nowrap",children:"📄 PDF"}),e.jsx("button",{onClick:async()=>{if(typeof window.XLSX>"u"){const i=document.createElement("script");i.src="https://cdn.sheetjs.com/xlsx-0.20.0/package/dist/xlsx.full.min.js",document.head.appendChild(i),await new Promise(o=>i.onload=o)}try{const i=document.querySelectorAll("table");if(!i.length){alert("테이블 없음");return}const o=window.XLSX.utils.book_new();i.forEach((c,y)=>{const tt=window.XLSX.utils.table_to_sheet(c);window.XLSX.utils.book_append_sheet(o,tt,"Sheet"+(y+1))});const m=fs();window.XLSX.writeFile(o,document.title+"_"+m+".xlsx"),t&&t("엑셀")}catch(i){alert("엑셀 실패: "+i.message)}},className:"bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-3 rounded whitespace-nowrap",children:"📊 엑셀"})]}),e.jsx("button",{onClick:X,className:"p-2 hover:bg-slate-800 rounded",children:e.jsx(hs,{className:"w-5 h-5 text-slate-300"})})]})]}),e.jsxs("div",{className:"flex gap-2 items-center flex-wrap",children:[e.jsx("span",{className:"text-xs text-slate-400 font-bold",children:"출력 모드:"}),e.jsx("button",{onClick:()=>E("all"),className:`px-3 py-1.5 rounded text-xs font-bold ${V==="all"?"bg-blue-600 text-white":"bg-slate-800 text-slate-300"}`,children:"📋 전체 일괄"}),e.jsx("button",{onClick:()=>E("ptk"),className:`px-3 py-1.5 rounded text-xs font-bold ${V==="ptk"?"bg-amber-600 text-white":"bg-slate-800 text-slate-300"}`,children:"⚓ 평택분만"}),e.jsx("button",{onClick:()=>E("single"),className:`px-3 py-1.5 rounded text-xs font-bold ${V==="single"?"bg-purple-600 text-white":"bg-slate-800 text-slate-300"}`,children:"🎯 베이 지정"}),!ir&&e.jsxs(e.Fragment,{children:[e.jsx("span",{className:"ml-2 text-xs text-slate-400 font-bold",children:"화면크기"}),e.jsx("button",{onClick:()=>f(i=>Math.max(.15,+(i-.1).toFixed(2))),className:"px-2 py-1.5 rounded text-sm font-black bg-slate-700 text-white",children:"−"}),e.jsxs("span",{className:"text-xs text-slate-300 font-bold mono",style:{minWidth:38,textAlign:"center"},children:[Math.round(D*100),"%"]}),e.jsx("button",{onClick:()=>f(i=>Math.min(3,+(i+.1).toFixed(2))),className:"px-2 py-1.5 rounded text-sm font-black bg-slate-700 text-white",children:"＋"}),e.jsx("button",{onClick:()=>f(.22),className:"px-2 py-1.5 rounded text-xs font-bold bg-slate-600 text-white",children:"맞춤"})]}),V==="single"&&e.jsxs("div",{className:"flex flex-wrap gap-1 items-center",children:[e.jsxs("span",{className:"text-xs text-slate-400",children:["선택(",$.length,"):"]}),R.map(i=>{const o=y=>y>=100?String(y):String(y).padStart(2,"0");let m;i.even!=null&&i.odd!=null?m=`(${o(i.even)})${o(i.odd)}`:i.even!=null?m=o(i.even):m=o(i.odd);const c=$.includes(i.key);return e.jsxs("button",{onClick:()=>{U(c?$.filter(y=>y!==i.key):[...$,i.key])},className:`px-2 py-1 rounded text-xs font-bold ${c?"bg-purple-600 text-white":"bg-slate-700 text-slate-300"}`,children:[c?"✓ ":"",m]},i.key)}),$.length>0&&e.jsx("button",{onClick:()=>U([]),className:"px-2 py-1 rounded text-xs bg-red-700 text-white",children:"전체해제"}),e.jsx("button",{onClick:()=>U(R.map(i=>i.key)),className:"px-2 py-1 rounded text-xs bg-slate-600 text-slate-100",children:"전체선택"})]})]})]}),N&&N._substituted&&e.jsxs("div",{className:"bg-amber-100 border border-amber-600 text-amber-900 px-3 py-2 text-xs",children:["⚠ ",N._substituted.fromCode," 베이정보가 없어 같은 계열 ",N._substituted.usedName?`${N._substituted.usedName}(${N._substituted.usedCode})`:N._substituted.usedCode,"(으)로 대체했습니다. 구조가 미세하게 다를 수 있습니다."]}),e.jsx("div",{ref:S,className:"flex-1 overflow-auto bg-white bd-print-container",onWheel:i=>{i.ctrlKey&&(i.preventDefault(),f(o=>Math.min(3,Math.max(.15,+(o-i.deltaY*.002).toFixed(3)))))},children:e.jsx("div",{className:"bd-zoom-wrap",style:{transform:`scale(${D})`,transformOrigin:"top left",width:D!==1?`${100/D}%`:"100%"},children:st.length===0?e.jsx("div",{className:"p-8 text-center text-slate-500",children:"표시할 베이가 없습니다. (EDI/베이사전에서 베이 정보를 찾지 못함)"}):st.map(i=>{const o=i.even!=null?r[i.even]:r[i.odd];return e.jsx(rr,{keyInfo:O,even:i.even,odd:i.odd,bayMap:z,mode:h,voyageInfo:a,voyageKey:_,shipName:d,dictBay:o,dictBaysSummary:r,dictBayDef:(N==null?void 0:N.bayDef)||null,globalRowRange:q,globalTiers:K,colorMap:F,isPrintTarget:ot.has(i.key),uniformCell:Q,dictShipMeta:x},i.key)})})}),e.jsx("style",{children:Hs}),e.jsx("style",{children:`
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
          font-size: ${Et}pt;
          line-height: calc(${Et}pt * ${Ct});   /* ★ 3.46-01: «수»가 아니라 «길이» — 아래 주석 · 3.69-04 카스피 줄 간격 */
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
        .bd-cell > .bd-r4.xr::before { height: calc(${Et}pt * ${Ct}); }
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
      `})]}),document.body)}function cr({voyage:t,voyageKey:s,onClose:h,initialMode:a="discharge",isLolo:p=!1,inspector:d="",viewDeckPlan:_=null,onXrayPrint:Y=null,xrayPrintOk:K=!1,autoAction:X=null,rfSkip:it=!1}){var Yt,Xt,Wt,Jt,Zt,qt,Qt,te,ee,se,ne,re,ie,le,oe,ae,de,ce,pe,he,fe,be,me,ue,xe,ge,we,Se,Ne,Ce,je,ke,_e,Pe,Ee,Me,Oe,Te,Re,Ae,$e,Le,De,ye,Fe,ze,ve,Be,Ke,He,Ie,Ge,Ve,Ue,Ye,Xe,We,Je,Ze,qe,Qe;const[b,O]=B.useState(((Xt=(Yt=t==null?void 0:t.loading)==null?void 0:Yt.info)==null?void 0:Xt.voy)||""),[g,V]=B.useState(((Jt=(Wt=t==null?void 0:t.discharge)==null?void 0:Wt.info)==null?void 0:Jt.voy)||""),[E,$]=B.useState(((Zt=t==null?void 0:t.info)==null?void 0:Zt.berth)||((Qt=(qt=t==null?void 0:t.discharge)==null?void 0:qt.info)==null?void 0:Qt.berth)||""),U=tn(t),D=(()=>{try{return en(d,sn(d))||nn(d)}catch{return!1}})(),[f,H]=B.useState(a==="loading"?"loading":"discharge"),[S,F]=B.useState(X==="cargo"?"cargo-v2":X==="detail"?"detail":null),P=()=>{X?h():F(null)},q=S==="cargo-v2"?"PLAN":S==="detail"?"베이 상세":"",z=(l="출력")=>Mt(q,{voyageKey:s,mode:f},l);B.useEffect(()=>{q&&z()},[q]);const L=(t==null?void 0:t[f])||{},N=L.ediContainers||{},J=L.records||{},r=L.completed||{},x=L.xrayList||{},j=L.xraySeals||{},R=B.useMemo(()=>rn(on(L),ln(t)),[(ee=(te=L==null?void 0:L.raw)==null?void 0:te.edi)==null?void 0:ee.uploadedAt,(ne=(se=L==null?void 0:L.raw)==null?void 0:se.edi)==null?void 0:ne.sizeBytes,N,t==null?void 0:t.swapFix]),Q=B.useMemo(()=>an(s,t),[(le=(ie=(re=t==null?void 0:t.discharge)==null?void 0:re.raw)==null?void 0:ie.edi)==null?void 0:le.uploadedAt,(de=(ae=(oe=t==null?void 0:t.loading)==null?void 0:oe.raw)==null?void 0:ae.edi)==null?void 0:de.uploadedAt,(he=(pe=(ce=t==null?void 0:t.discharge)==null?void 0:ce.raw)==null?void 0:pe.edi)==null?void 0:he.sizeBytes,(me=(be=(fe=t==null?void 0:t.loading)==null?void 0:fe.raw)==null?void 0:be.edi)==null?void 0:me.sizeBytes,s,t==null?void 0:t.swapFix,(xe=(ue=t==null?void 0:t.restowList)==null?void 0:ue._meta)==null?void 0:xe.at,(ge=t==null?void 0:t.info)==null?void 0:ge.berthShift,t==null?void 0:t.shiftManual,dn(t)]),st=B.useMemo(()=>{try{return cn(s,t)}catch(l){return console.warn("[4.16 출력 센터] 예측 시프팅 지도 실패 — 확정만 그립니다:",l),Q}},[Q,s,(we=t==null?void 0:t.info)==null?void 0:we.berthShift,(Se=t==null?void 0:t.info)==null?void 0:Se.terminalStatus,(Ne=t==null?void 0:t.info)==null?void 0:Ne.lane,(ke=(je=(Ce=t==null?void 0:t.discharge)==null?void 0:Ce.raw)==null?void 0:je.edi)==null?void 0:ke.uploadedAt,(Ee=(Pe=(_e=t==null?void 0:t.discharge)==null?void 0:_e.raw)==null?void 0:Pe.edi)==null?void 0:Ee.sizeBytes,t==null?void 0:t.keepOnboard,(Me=t==null?void 0:t.catosPlan)==null?void 0:Me.at]),ot=B.useMemo(()=>pn(s,t,st),[st,s,(Oe=t==null?void 0:t.info)==null?void 0:Oe.berthShift,(Te=t==null?void 0:t.info)==null?void 0:Te.terminalStatus,(Ae=(Re=t==null?void 0:t.restowList)==null?void 0:Re._meta)==null?void 0:Ae.mailAt,(Le=($e=t==null?void 0:t.restowList)==null?void 0:$e._meta)==null?void 0:Le.at,(Fe=(ye=(De=t==null?void 0:t.discharge)==null?void 0:De.raw)==null?void 0:ye.edi)==null?void 0:Fe.uploadedAt,(Be=(ve=(ze=t==null?void 0:t.loading)==null?void 0:ze.raw)==null?void 0:ve.edi)==null?void 0:Be.uploadedAt,(Ie=(He=(Ke=t==null?void 0:t.discharge)==null?void 0:Ke.raw)==null?void 0:He.edi)==null?void 0:Ie.sizeBytes,(Ue=(Ve=(Ge=t==null?void 0:t.loading)==null?void 0:Ge.raw)==null?void 0:Ve.edi)==null?void 0:Ue.sizeBytes]),w=new Set(Object.keys(Q||{}).filter(l=>l&&!l.startsWith("_"))),i=f==="discharge"?zt(t,w):null,o=!!(i&&i.basis!=="edi"),m=l=>!l||l.cn&&ns(w,J,f,l.cn)?!1:o?!!(l.cn&&i.set.has(l.cn)):l.cn&&J[l.cn]?!0:f==="discharge"?Tn(l)?!1:!l.pod||jt(l.pod):!l.pol||jt(l.pol),c=new Set(["pol","pod","npod","fpod","bay","row","tier","pos","iso","fe","rf","fr","ot","tk","dg","oog","voy","vsl"]),y=hn(R),W=[...new Set([...Object.keys(y),...Object.keys(J),...o?i.set:[]])].map(l=>{const k=y[l]||(J[l]||!o?{}:ms(t,l)),rt=J[l]||{},Z=!!y[l],G={...k};return Object.entries(rt).forEach(([M,lt])=>{var ts;if(lt===""||lt==null)return;if(Z&&rt.iso_pick&&(M==="iso"||M==="rf"||M==="fr"||M==="ot"||M==="tk")){G[M]=lt;return}const Dt=(M==="rf"||M==="fr"||M==="ot"||M==="tk"||M==="dg"||M==="oog")&&lt===!0&&k[M]!==!0;if(!(M==="tmp_missing"&&lt===!0&&k.tmp)){if(Z&&rt.pod_pick&&M==="pod"){G.pod=lt;return}if(M==="pol"&&Z){if(f!=="discharge"||!k.pol)return;const wt=xs(k.pol,lt,k.pod);wt!==k.pol&&(G.pol=wt);return}if(!(Z&&c.has(M)&&!Dt&&!(fn.has(M)&&bn(k,M)))){if(M==="wt"){const wt=mn(lt);wt>0&&(G.wt=wt);return}if(M==="op"){G.op=us(lt,k&&k.op,(ts=t==null?void 0:t.info)==null?void 0:ts.vsl);return}G[M]=lt}}}),Z&&rt.iso_pick&&(G.oog=un(rt,k.oog)),G.cn=Z&&!k.cn&&!J[l]?`__SLOT_${k.bay||""}_${k.row||""}_${k.tier||""}_${l}`:l,Z&&!k.cn&&!J[l]&&(G.pendingCn=!0,G._slot=!0),G._src=Z?J[l]?"both":"edi":"list",G._comp=r[l]||null,J[l]&&(G._inList=!0),x[l]&&(G._xray=!0,G._xraySealNo=String((j[l]||{}).seal||"").trim()),o?xn(G,i):G}),n=(Ye=t==null?void 0:t.info)==null?void 0:Ye.forecast,u=new Set(Array.isArray(n==null?void 0:n.urgentCns)?n.urgentCns:[]),T=new Set(Array.isArray(n==null?void 0:n.luggageCns)?n.luggageCns:[]),I=new Set((Array.isArray(n==null?void 0:n.specialCns)?n.specialCns:[]).map(l=>String(l||"").trim().toUpperCase()).filter(Boolean)),C=gn(W,u,T,(n==null?void 0:n.luggageSeals)||null,I),A=l=>{if(!l)return"";const k=l.bay||(l.pos?String(l.pos).slice(0,3):"");return k?String(k).padStart(3,"0").slice(0,3):""},v=l=>{if(!l)return"";const k=vt(l);if(k.inStorage)return"";const rt=k.bay||(l.pos?String(l.pos).slice(0,3):"");return rt?String(rt).padStart(3,"0").slice(0,3):""},nt=l=>!!(l&&l.cn&&Q&&Q[l.cn]),et=new Set;C.forEach(l=>{if(!m(l)&&!nt(l))return;const k=v(l);k&&k!=="000"&&et.add(k)});const pt=C.filter(l=>{const k=A(l);return k&&k!=="000"}),ht=C.filter(l=>{const k=v(l);return k&&et.has(k)}),Tt=bs(String(((Xe=t==null?void 0:t.info)==null?void 0:Xe.vsl)||"").toUpperCase(),C.map(l=>l&&l.op)),_t=C.filter(m).map(l=>{const k=l&&l.op?Tt(l.op):null;return k&&k!==l.op?{...l,op:k}:l}),ct=es(_t);let dt=0,bt=0;const xt=new Set;ht.forEach(l=>{const k=vt(l);if(k.row){const rt=parseInt(k.row);rt>0&&(rt%2===0?dt=Math.max(dt,rt):bt=Math.max(bt,rt))}k.tier&&xt.add(k.tier)});const Rt={maxLeft:dt,maxRight:bt},gt=Array.from(xt),at=(t==null?void 0:t.info)||{},It=at.imo||"",Gt=at.vsl||"",At=ct.length;C.length;const $t=f==="discharge"?"양하":"선적",Vt=l=>{if(l===f)return ct.length;if(l==="discharge")return zt(t,w).set.size;const k=(t==null?void 0:t[l])||{},rt=k.ediContainers||{},Z=k.records||{},G=[];return Object.entries(rt).forEach(([M,lt])=>{lt&&G.push({...lt,_src:Z[M]?"both":"edi",_inList:!!Z[M]})}),Object.keys(Z).forEach(M=>{rt[M]||G.push({...Z[M]||{},cn:M,_src:"list",_inList:!0})}),es(G).filter(M=>{if(M.cn&&ns(w,Z,l,M.cn))return!1;if(M._inList)return!0;const lt=l==="discharge"?M.pod:M.pol;return!lt||jt(lt)}).length},Ns=Vt("discharge"),Cs=Vt("loading"),Lt=(l=!1)=>{if(At===0){alert(`${$t} 컨테이너가 없습니다`);return}let k={};try{k=Rn(s,t,null,{confirmed:Q})||{}}catch(Z){console.warn("[4.48 출력 센터] 본선 잔류 예보 실패 — 별첨2 는 확정만 싣습니다:",Z),k={}}const rt=An({...Q,...k},R,t);if(l===!0){let Z=null;try{Z=$n(t,f)}catch(G){console.warn("[4.75 제출용] 작업 표기를 만들지 못했습니다 —",G),alert("작업 표기를 만들지 못해 제출용을 열지 못했습니다.");return}if(!Z||!Object.keys(Z.byCn).length){alert("앱으로 직접 입력한 호기가 없어 체크할 컨이 없습니다. 제출용을 열지 않습니다.");return}rs(ct,f,at,[],{appendix:!1,submit:!0,marks:Z,noReefer:it});return}rs(ct,f,at,rt,{appendix:D,noReefer:it,voyageKey:s})},Ut=B.useRef(!1);if(B.useEffect(()=>{X!=="inspection"||Ut.current||(Ut.current=!0,Lt(),h())},[]),S==="cargo")return F("cargo-v2"),null;if(S==="cargo-v2"){const l=p||/RZOR|RIZHAO/i.test(`${((We=t==null?void 0:t.info)==null?void 0:We.vsl)||""} ${s||""}`),rt=(f==="loading"?(()=>{try{return wn(t,C)}catch(M){return console.warn("[5.37] 수석 선적 입력 덱플랜 실패",M),null}})():null)||(Array.isArray((Je=L.stowagePlan)==null?void 0:Je.decks)&&L.stowagePlan.decks.length?L.stowagePlan:null),Z=l&&f==="loading"?{map:Nn(L).map,craneBay:Sn(L,yt(t))}:{map:L.termWork||{},craneBay:void 0};let G=null;if(l){if(rt)G=rt;else if(f==="loading"&&_&&f===a&&Array.isArray(_.decks)&&_.decks.length)G=_;else if(f==="loading")try{G=Cn({containers:C.filter(M=>M&&M.cn&&!M._slot&&!String(M.cn).startsWith("__")),termWork:Z.map,craneBay:Z.craneBay,bayWork:L.bayWork||null,assign:((Ze=L.stowagePlan)==null?void 0:Ze.assign)||null,voy:((qe=t==null?void 0:t.info)==null?void 0:qe.voy_l)||((Qe=t==null?void 0:t.info)==null?void 0:Qe.voy)||"",foreLolo:yt(t).n,foreLoloFull:yt(t).full})}catch(M){console.warn("[4.04] RZOR 덱플랜 생성 실패 — 카고플랜으로 연다",M)}}if(G&&Array.isArray(G.decks)&&G.decks.length){const M=String(at.vslFull||"RIZHAO ORIENT").toUpperCase(),lt=jn(at),Dt=f==="loading"?()=>Ln({plan:G,vsl:M,voy:at.voy_l||at.voy||(s||"").split("_").pop()||"",date:lt,inspector:d||""}):()=>Zn({plan:G,containers:C,xrayMap:x,vsl:M,date:lt,fills:Dn});return e.jsx(Ft,{name:"덱플랜 출력",onClose:P,children:e.jsx(kn,{plan:G,containers:C,xrayMap:x,termWork:Z.map,craneBay:Z.craneBay,voyageInfo:at,mode:f,inspector:d,onExcel:Dt,onPrinted:z,onClose:P})})}return e.jsx(Ft,{name:"양하/선적 PLAN",onClose:P,children:e.jsx(_n,{containers:pt,legendContainers:_t,mode:f,voyageInfo:at,shipImo:It,shipName:Gt,xrayMap:x,shiftingMap:st,keepOnboard:t==null?void 0:t.keepOnboard,shiftStatus:ot.label,keyInfo:f==="loading"?U:null,inspector:d,onPrinted:z,onClose:P})})}return S==="detail"?e.jsx(Ft,{name:"베이 상세 인쇄",onClose:P,children:e.jsx(lr,{containers:ht,xrayMap:L.xrayList||{},xraySeals:L.xraySeals||{},keyInfo:f==="loading"?U:null,mode:f,voyageInfo:at,voyageKey:s,shipImo:It,shipName:Gt,globalRowRange:Rt,globalTiers:gt,onPrinted:z,onClose:P})}):e.jsx("div",{className:"fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center",children:e.jsxs("div",{className:"bg-ink-900 w-full sm:max-w-lg sm:rounded-sheet rounded-t-sheet max-h-[95vh] overflow-y-auto flex flex-col pop-in border-2 border-ink-700",children:[e.jsxs("div",{className:"sticky top-0 z-10 bg-ink-900 rounded-t-sheet",style:{backgroundImage:"radial-gradient(110% 130% at 0% 0%, rgb(var(--st-lod) / .24), transparent 70%)"},children:[e.jsxs("div",{className:"flex items-center justify-between gap-3 px-4 pt-4 pb-3",children:[e.jsxs("h2",{className:"text-lg font-black text-dim-100 flex items-center gap-3 min-w-0",children:[e.jsx("span",{className:"print-ico",style:{width:44,height:44,fontSize:24,background:"linear-gradient(180deg, #f59e0b, #b45309)"},children:"🖨️"}),e.jsxs("span",{className:"min-w-0",children:[e.jsx("span",{className:"block leading-tight",children:"검수 자료 출력"}),e.jsx("span",{className:"block text-xs2 font-bold text-dim-300 leading-tight mt-0.5",children:"양하·선적 × 검수 리스트 · 양하/선적 PLAN · 베이 상세 · VGM · 작업 보고서"})]})]}),e.jsx("button",{onClick:h,className:"p-2 rounded-pill border-2 border-ink-700 bg-ink-850 hover:bg-ink-750 shrink-0","aria-label":"닫기",children:e.jsx(hs,{className:"w-5 h-5"})})]}),e.jsx("div",{className:"px-4 pb-3",children:e.jsxs("div",{className:"seg",children:[e.jsxs("button",{onClick:()=>H("discharge"),"aria-pressed":f==="discharge",className:`seg-btn ${f==="discharge"?"on-dis":""}`,children:[e.jsx(ks,{className:"w-4 h-4"}),"양하 (",Ns,")"]}),e.jsxs("button",{onClick:()=>H("loading"),"aria-pressed":f==="loading",className:`seg-btn ${f==="loading"?"on-lod":""}`,children:[e.jsx(_s,{className:"w-4 h-4"}),"선적 (",Cs,")"]})]})})]}),e.jsxs("div",{className:"p-4 space-y-3",children:[At===0?e.jsxs("div",{className:"text-center py-8 text-dim-300",children:[e.jsx("p",{className:"text-3xl mb-2",children:"📭"}),e.jsx("p",{children:"이 모드에 컨테이너 자료가 없습니다"}),e.jsx("p",{className:"text-xs mt-1",children:"[업로드] 탭에서 EDI/리스트를 올린 뒤 사용합니다"})]}):e.jsxs(e.Fragment,{children:[e.jsxs("p",{className:"text-xs text-dim-300",children:[$t," ",e.jsxs("strong",{className:"text-dim-100",children:[At,"대"]})," · 평택항 ",$t," 대상만 포함"]}),e.jsxs("button",{onClick:()=>Lt(),className:"print-tile",children:[e.jsx("span",{className:"print-ico",style:{background:"linear-gradient(180deg, #14b37d, #047857)"},children:"📋"}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsx("div",{className:"font-black text-dim-100",children:"검수 리스트"}),e.jsx("div",{className:"text-xs2 text-dim-300 mt-0.5 leading-snug",children:"A4 세로 세 단 · 인쇄 창 위 단추로 장 나누기(이어서·20/40·풀/엠티·선사별·포트별) · 시트1(전체) + 시트2(특수화물 별첨)"})]}),e.jsx(ft,{className:"w-5 h-5 text-dim-400 shrink-0"})]}),e.jsxs("button",{onClick:()=>Lt(!0),className:"print-tile","data-print-submit":"1",children:[e.jsx("span",{className:"print-ico",style:{background:"linear-gradient(180deg, #0ea5e9, #0369a1)"},children:"✔"}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsx("div",{className:"font-black text-dim-100",children:"검수 리스트 (제출용)"}),e.jsx("div",{className:"text-xs2 text-dim-300 mt-0.5 leading-snug",children:"위 리스트와 같은 양식 · 작업한 컨에 ✔호기 표기 · 머리 아래에 누가 몇 호기에서 몇 대 · 비고에 실오류·데미지 기록"})]}),e.jsx(ft,{className:"w-5 h-5 text-dim-400 shrink-0"})]}),e.jsxs("button",{onClick:()=>F("cargo-v2"),className:"print-tile",children:[e.jsx("span",{className:"print-ico",style:{background:"linear-gradient(180deg, #4f8ff7, #1d4ed8)"},children:"📐"}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsxs("div",{className:"font-black text-dim-100 leading-tight",children:[f==="loading"?"선적":"양하",e.jsx("span",{className:"block text-xs2 font-bold text-dim-300",children:f==="loading"?"(STOWAGE)PLAN":"(DISCHARGING)PLAN"})]}),e.jsx("div",{className:"text-xs2 text-dim-300 mt-0.5 leading-snug",children:"표준 도면 양식 그대로 · 베이별 단면 · 별첨(선사별·특수화물)"})]}),e.jsx(ft,{className:"w-5 h-5 text-dim-400 shrink-0"})]}),e.jsxs("button",{onClick:()=>F("detail"),className:"print-tile",children:[e.jsx("span",{className:"print-ico",style:{background:"linear-gradient(180deg, #8b5cf6, #5b21b6)"},children:"🚢"}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsx("div",{className:"font-black text-dim-100",children:"베이 상세"}),e.jsx("div",{className:"text-xs2 text-dim-300 mt-0.5 leading-snug",children:"베이별 슬롯 단위 컨테이너 위치 · 검수 현장용"})]}),e.jsx(ft,{className:"w-5 h-5 text-dim-400 shrink-0"})]}),f==="discharge"&&Y&&e.jsxs("button",{onClick:()=>{if(!K){alert("X-RAY 리스트는 양하 화면에서 출력을 열어야 나옵니다.");return}Y()},className:"print-tile","data-testid":"hub-xray",children:[e.jsx("span",{className:"print-ico",style:{background:"linear-gradient(180deg, #ef4444, #991b1b)"},children:"🔍"}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsx("div",{className:"font-black text-dim-100",children:"X-RAY 리스트"}),e.jsx("div",{className:"text-xs2 text-dim-300 mt-0.5 leading-snug",children:"세관 X-RAY 대상 · 봉인번호·봉인자 · 제출용/인계용 (양하)"})]}),e.jsx(ft,{className:"w-5 h-5 text-dim-400 shrink-0"})]}),D&&!it&&e.jsxs("button",{onClick:()=>{const l=Pn(C);if(!l.length){alert("이 항차에 풀 리퍼가 없습니다");return}En(l,{name:at.vslName||at.vsl||String(s||"").split("_")[0],voy:at.voy||String(s||"").split("_").slice(1).join("_"),modeLabel:f==="loading"?"선적":"양하",onOutput:k=>Mt("리퍼 온도 리스트",{voyageKey:s,mode:f},k),date:new Date(Date.now()+9*3600*1e3).toISOString().slice(0,10)})},className:"print-tile","data-testid":"hub-reefer",children:[e.jsx("span",{className:"print-ico",style:{background:"linear-gradient(180deg, #06b6d4, #0e7490)"},children:"❄"}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsx("div",{className:"font-black text-dim-100",children:"리퍼 온도 리스트"}),e.jsx("div",{className:"text-xs2 text-dim-300 mt-0.5 leading-snug",children:"리스트·셋팅·실제 온도 세 가지 · 수석 인계용 · 인쇄/PDF · 엑셀"})]}),e.jsx(ft,{className:"w-5 h-5 text-dim-400 shrink-0"})]}),f==="discharge"&&Object.keys(ss(t)).length>0&&e.jsxs("button",{onClick:()=>Mn(t.discharge.mfnList,s,at,d,t),className:"print-tile","data-testid":"hub-mfn",children:[e.jsx("span",{className:"print-ico",style:{background:"linear-gradient(180deg, #f59e0b, #b45309)"},children:"⚠"}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsx("div",{className:"font-black text-dim-100",children:"MFN 목록"}),e.jsxs("div",{className:"text-xs2 text-dim-300 mt-0.5 leading-snug",children:["화물은 있으나 양하 리스트에 없는 컨 ",Object.keys(ss(t)).length,"대 · 중국행 주의 · 인쇄/PDF · 엑셀"]})]}),e.jsx(ft,{className:"w-5 h-5 text-dim-400 shrink-0"})]}),f==="loading"&&D&&e.jsxs("button",{onClick:()=>{if(!ct.length){alert("선적 컨테이너가 없습니다");return}On(ct,at,s)},className:"print-tile",children:[e.jsx("span",{className:"print-ico",style:{background:"linear-gradient(180deg, #f59e0b, #b45309)"},children:"⚖️"}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsx("div",{className:"font-black text-dim-100",children:"VGM 리스트"}),e.jsx("div",{className:"text-xs2 text-dim-300 mt-0.5 leading-snug",children:"평택 선적분 컨별 VGM(kg) · 본선 요청 시 제출용 (영문)"})]}),e.jsx(ft,{className:"w-5 h-5 text-dim-400 shrink-0"})]})]}),D&&e.jsxs("div",{className:"quest-card space-y-2",style:{borderColor:"rgb(var(--st-lod) / .55)"},children:[e.jsx("div",{className:"text-sm2 font-black text-amber-200 mb-1",children:"📄 FINAL WORKING REPORT 출력"}),e.jsxs("div",{className:"grid grid-cols-2 gap-2",children:[e.jsxs("div",{children:[e.jsx("label",{className:"text-2xs text-dim-300 block mb-0.5",children:"양하 항차"}),e.jsx("input",{type:"text",value:g,onChange:l=>V(l.target.value),placeholder:"예: 0145N",className:"w-full bg-ink-850 border-2 border-line-strong rounded-pill px-3 py-2 text-sm text-dim-100"})]}),e.jsxs("div",{children:[e.jsx("label",{className:"text-2xs text-dim-300 block mb-0.5",children:"선적 항차"}),e.jsx("input",{type:"text",value:b,onChange:l=>O(l.target.value),placeholder:"예: 0146S",className:"w-full bg-ink-850 border-2 border-line-strong rounded-pill px-3 py-2 text-sm text-dim-100"})]})]}),e.jsxs("div",{children:[e.jsx("label",{className:"text-2xs text-dim-300 block mb-0.5",children:"BERTH"}),e.jsx("input",{type:"text",value:E,onChange:l=>$(l.target.value),placeholder:"예: 6",className:"w-full bg-ink-850 border-2 border-line-strong rounded-pill px-3 py-2 text-sm text-dim-100"})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-3 pt-1",children:[e.jsxs("button",{onClick:()=>cs(t,(t==null?void 0:t.info)||{},"settlement",{dischVoy:g,loadVoy:b,berth:E,voyageKey:s}),className:"pop-btn pop-amber",style:{flexDirection:"column",gap:0,minHeight:56},children:[e.jsx("span",{className:"text-sm2",children:"📄 결재용"}),e.jsx("span",{className:"text-2xs font-bold opacity-85",children:"완료 가정"})]}),e.jsxs("button",{onClick:()=>cs(t,(t==null?void 0:t.info)||{},"actual",{dischVoy:g,loadVoy:b,berth:E,voyageKey:s}),className:"pop-btn pop-blue",style:{flexDirection:"column",gap:0,minHeight:56},children:[e.jsx("span",{className:"text-sm2",children:"📄 작업용"}),e.jsx("span",{className:"text-2xs font-bold opacity-85",children:"진행 현황"})]})]})]})]}),e.jsxs("div",{className:"p-4 border-t-2 border-ink-700 text-xs text-dim-400 leading-relaxed",children:["출력을 누르면 미리보기가 뜹니다 — 검수 리스트",D?"·VGM·작업 보고서":"","는 새 창, 양하/선적 PLAN·베이 상세는 이 화면 위. 미리보기에서 인쇄하거나 PDF로 저장하세요(단추가 없는 창은 Ctrl+P).",e.jsx("br",{}),"💡 컬러 인쇄 권장 (특수화물 색상 구분)"]})]})})}export{cr as default};
