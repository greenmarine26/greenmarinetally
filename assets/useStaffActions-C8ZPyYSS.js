import{b5 as u,ai as b}from"./vendor-lGikRizW.js";import{b$ as v,cJ as $e,cK as ve,cM as Se,cS as ye,dc as ke,O,cw as be,cx as Oe,cy as ge,dh as he,dQ as Ae,cD as xe,cC as Re,dz as F,cX as S,A as h,dG as A,aG as pe,bU as Ne,bQ as M,ca as Ee,cW as Be,bu as U,y as De,ef as Le,dk as Te,dj as _e,ee as Ce,aC as Fe,e$ as Me,e_ as Ue,bB as je,e5 as Ge,fv as j}from"./index-D4wFhbHF.js";const Ke=["대리","과장","차장","부장","실장","이사","상무이사","대표이사","회장"],Je=["검수","수석검수","부수석","실장","테스터"];function ze(t,c){const d=String(t||"").trim(),l=String(c||"").trim();return d&&l&&l!=="검수"?`${d}(${l})`:d||l||"검수"}function Qe(t,c){const d=String(t||"").trim(),l=String(c||"").trim();return["회장","대표이사","상무이사","이사"].includes(d)?d:l&&l!=="검수"?l:d==="실장"?"실장":"검수"}const y="저장 실패 — 네트워크를 확인하세요.",G={modal:{devOn:t=>`개발용 접근 부여: ${t}

수석 대시보드 화면을 볼 수 있게 됩니다.
· 직급은 바뀌지 않습니다.
· 비밀번호 잠금은 걸리지 않습니다.
· 마감 텔리 생성·복원·최종 저장은 여전히 수석만 가능합니다.`,devOff:t=>`개발용 접근 회수: ${t}`,devNotAdmin:"관리자만 개발용 접근을 주고 뺄 수 있습니다.",execOn:t=>`임원진 자격 부여: ${t}

수석과 같은 범위를 볼 수 있고 출력할 수 있습니다.
· 작업(완료·보고·호기)은 할 수 없습니다 — 늘 «조회만»으로 들어옵니다.
· 인원 관리·관리앱·베이매트릭스 같은 관리 화면은 보이지 않습니다.
· 직급과 비밀번호는 바뀌지 않습니다.`,execOff:t=>`임원진 자격 회수: ${t}`,execNotAdmin:"관리자만 임원진 자격을 주고 뺄 수 있습니다.",mxOn:t=>`매트릭스 편집 권한 부여: ${t}

베이 매트릭스(베이사전)를 만들고 고칠 수 있게 됩니다.
· 매트릭스는 배 구조의 정본입니다 — 잘못 고치면 전 화면이 틀어집니다.`,mxOff:t=>`매트릭스 편집 권한 회수: ${t}`,mxLast:"마지막 권한자는 회수할 수 없습니다(잠금 방지).",mxNotAuth:"관리자 또는 기존 권한자만 매트릭스 권한을 주고 뺄 수 있습니다.",testerOn:(t,c,d)=>`테스터 부여: ${t}

직책이 «${c||"검수"}» → «${d}» 로 바뀝니다.
· 수석 대시보드·마감텔리까지 전 기능을 쓸 수 있습니다(소유자 고유만 제외).
· 첫 로그인 때 본인 비밀번호(4자 이상)를 정하는 창이 뜹니다.`,testerOff:(t,c)=>`테스터 회수: ${t} — 직책이 «${c}» 로 돌아갑니다.`,offConfirm:t=>`접근 차단(오프): ${t}

· 이 사람 화면은 자물쇠 그림만 보이고 아무것도 쓸 수 없습니다.
· 지금 로그인해 있어도 바로 자물쇠로 덮입니다.
· 직책·관리자 권한·기록은 그대로입니다. 온으로 돌리면 메뉴가 바로 정상으로 보입니다.`,offNotAdmin:"관리자만 접근을 켜고 끌 수 있습니다.",offOwner:`${O} 님은 앱 소유자라 접근을 막을 수 없습니다.`,offSelf:"본인은 끌 수 없습니다(잠금 방지).",grantConfirm:t=>`"${t}" 님에게 관리자 권한을 주시겠습니까?

· 인원 관리 · 항차 삭제 · 기기 관리를 할 수 있게 됩니다.
· 비밀번호는 본인이 첫 선택 때 직접 정합니다(내 비밀번호는 알려주지 않아도 됩니다).
· 언제든 회수할 수 있고, 퇴사 처리하면 권한도 함께 사라집니다.`,grantDone:t=>`✅ "${t}" 관리자 권한 부여 완료.
그 분이 검수원 선택에서 자기 이름을 고르면 비밀번호를 정하게 됩니다.`,revokeOwner:`${O} 님은 앱 소유자입니다.
관리자 권한을 회수할 수 없습니다.`,revokeLast:`마지막 관리자는 회수할 수 없습니다.
먼저 다른 사람에게 권한을 준 뒤 회수하세요.`,revokeConfirm:t=>`"${t}" 님의 관리자 권한을 회수하시겠습니까?`,revokeDone:t=>`"${t}" 관리자 권한을 회수했습니다.`,delAdmin:t=>`"${t}" — 퇴사 처리하시겠습니까?

⚠ 관리자 권한도 함께 삭제됩니다.
(접속 차단 + 명단 숨김. 복구해도 권한은 다시 부여해야 합니다)`,delPlain:t=>`"${t}" — 퇴사 처리하시겠습니까?
(접속 차단 + 명단 숨김. 복구 가능)`,devRemove:t=>`신뢰 기기 해제: ${t}
이 기기에서는 앞으로 관리자 선택 시 비밀번호가 필요합니다.`,devRemoveFail:"해제 실패 — 네트워크를 확인하세요.",devRemoved:""},gate:{devOn:t=>`개발용 권한을 줍니다: ${t}

수석 대시보드 화면을 볼 수 있게 됩니다.
· 직급은 바뀌지 않습니다.
· 비밀번호 잠금은 걸리지 않습니다.
· 마감 텔리 생성·복원·최종 저장은 여전히 수석만 가능합니다.`,devOff:t=>`개발용 권한을 거둡니다: ${t}`,devNotAdmin:"관리자만 개발용 권한을 주고 거둘 수 있습니다.",execOn:t=>`임원진 자격을 줍니다: ${t}

수석과 같은 범위를 볼 수 있고 출력할 수 있습니다.
· 작업(완료·보고·호기)은 할 수 없습니다 — 늘 «조회만»으로 들어옵니다.
· 인원 관리·관리앱·베이매트릭스 같은 관리 화면은 보이지 않습니다.
· 직급과 비밀번호는 바뀌지 않습니다.`,execOff:t=>`임원진 자격을 거둡니다: ${t}`,execNotAdmin:"관리자만 임원진 자격을 주고 거둘 수 있습니다.",mxOn:t=>`매트릭스 편집 권한을 줍니다: ${t}

베이 매트릭스(베이사전)를 만들고 고칠 수 있게 됩니다.
· 매트릭스는 배 구조의 정본입니다 — 잘못 고치면 전 화면이 틀어집니다.`,mxOff:t=>`매트릭스 편집 권한을 거둡니다: ${t}`,mxLast:"마지막 권한자의 권한은 거둘 수 없습니다(잠금 방지).",mxNotAuth:"관리자 또는 기존 권한자만 매트릭스 권한을 주고 거둘 수 있습니다.",testerOn:(t,c,d)=>`테스터 권한을 줍니다: ${t}

직책이 «${c||"검수"}» → «${d}» 로 바뀝니다.
· 수석 대시보드·마감텔리까지 전 기능을 쓸 수 있습니다(소유자 고유만 제외).
· 첫 로그인 때 본인 비밀번호(4자 이상)를 정하는 창이 뜹니다.`,testerOff:(t,c)=>`테스터 권한을 거둡니다: ${t} — 직책이 «${c}» 로 돌아갑니다.`,offConfirm:t=>`${t} 님을 막습니다.

· 이 사람 화면은 자물쇠와 사용 요청서만 보이고 아무것도 쓸 수 없습니다.
· 지금 로그인해 있어도 바로 자물쇠로 덮입니다.
· 직책·관리자 권한·기록은 그대로입니다. 다시 열면 메뉴가 바로 정상으로 보입니다.`,offNotAdmin:"관리자만 사람을 막고 열 수 있습니다.",offOwner:`${O} 님은 앱 소유자라 막을 수 없습니다.`,offSelf:"본인은 막을 수 없습니다(잠금 방지).",grantConfirm:t=>`"${t}" 님에게 관리자 권한을 주시겠습니까?

· 인원 관리 · 항차 삭제 · 기기 관리를 할 수 있게 됩니다.
· 비밀번호는 본인이 첫 선택 때 직접 정합니다(내 비밀번호는 알려주지 않아도 됩니다).
· 언제든 거둘 수 있고, 퇴사 처리하면 권한도 함께 사라집니다.`,grantDone:t=>`✅ "${t}" 님에게 관리자 권한을 주었습니다.
그 분이 검수원 선택에서 자기 이름을 고르면 비밀번호를 정하게 됩니다.`,revokeOwner:`${O} 님은 앱 소유자입니다.
관리자 권한을 거둘 수 없습니다.`,revokeLast:`마지막 관리자의 권한은 거둘 수 없습니다.
먼저 다른 사람에게 권한을 준 뒤 거두세요.`,revokeConfirm:t=>`"${t}" 님의 관리자 권한을 거두시겠습니까?`,revokeDone:t=>`"${t}" 님의 관리자 권한을 거두었습니다.`,delAdmin:t=>`"${t}" — 퇴사 처리하시겠습니까?

⚠ 관리자 권한도 함께 삭제됩니다.
(로그인 못 함 + 명단 숨김. 복구해도 권한은 다시 주어야 합니다)`,delPlain:t=>`"${t}" — 퇴사 처리하시겠습니까?
(로그인 못 함 + 명단 숨김. 복구 가능)`,devRemove:t=>`신뢰 기기에서 뺍니다: ${t}
이 기기에서는 앞으로 관리자로 들어올 때 비밀번호를 묻습니다.`,devRemoveFail:"빼지 못했습니다 — 네트워크를 확인하세요.",devRemoved:"✅ 신뢰 기기에서 뺐습니다."}};function We({current:t,extraStaff:c={},inspectors:d={},words:l="modal",notify:x=null}){const r=G[l]||G.modal,a=e=>{typeof x=="function"?x(e):window.alert(e)},R=Object.fromEntries(Object.values(d||{}).filter(e=>e&&e.name).map(e=>[e.name,e])),[f,$]=u.useState(null);b.useEffect(()=>{let e=!0;return v().then(n=>{e&&$(n)}),()=>{e=!1}},[]);const[z,H]=u.useState({});b.useEffect(()=>$e(H),[]);const[P,p]=u.useState(""),V=async(e,n)=>{if(n&&!window.confirm(r.devOn(e))||!n&&!window.confirm(r.devOff(e)))return;p(e);const s=await be(t,e,n);p(""),s.ok||a(s.reason==="not_admin"?r.devNotAdmin:y)},[I,K]=u.useState({});b.useEffect(()=>ve(K),[]);const[J,N]=u.useState(""),Q=async(e,n)=>{if(n&&!window.confirm(r.execOn(e))||!n&&!window.confirm(r.execOff(e)))return;N(e);const s=await Oe(t,e,n);N(""),s.ok||a(s.reason==="not_admin"?r.execNotAdmin:s.reason==="is_admin"?`${e} 님은 관리자입니다 — 관리자 권한을 먼저 거둔 뒤 임원진을 켜 주세요.`:s.reason==="owner"?"소유자는 임원진으로 바꿀 수 없습니다.":y)},[g,W]=u.useState([]);b.useEffect(()=>Se(W),[]);const[q,E]=u.useState(""),X=async(e,n)=>{if(n&&!window.confirm(r.mxOn(e))||!n&&!window.confirm(r.mxOff(e)))return;if(!n&&g.length<=1){a(r.mxLast);return}E(e);const s=n?[...g,e]:g.filter(i=>i!==e),o=await ge(t,s);E(""),o.ok||a(o.reason==="not_authorized"?r.mxNotAuth:o.reason==="empty_not_allowed"?r.mxLast:y)},[Y,B]=u.useState(""),Z=e=>{const{rank:n}=j(e);return n&&n!=="검수"?`${n}(테스터)`:"테스터"},ee=e=>{const{rank:n}=j(e);return n&&n!=="테스터"?n:"검수"},te=async e=>{const n=he(e),s=!Ae(e),o=s?Z(n):ee(n);if(s&&!window.confirm(r.testerOn(e,n,o))||!s&&!window.confirm(r.testerOff(e,o)))return;B(e);const i=await xe(e,o);B(""),i||a(y)},[D,ne]=u.useState({});b.useEffect(()=>ye(ne),[]);const[se,L]=u.useState(""),oe=async(e,n)=>{const s=!D[e];if(s&&!(n&&n.noAsk)&&!window.confirm(r.offConfirm(e)))return;L(e);const o=await Re(t,e,s);return L(""),o.ok?o.reqLeft&&a(`${e} 님 ${s?"막기":"열기"}는 저장했지만 사용 요청 줄을 지우지 못했습니다. 네트워크를 확인하고 «출입»의 그 줄에서 [승인] 또는 [거부]를 다시 눌러 주십시오.`):a(o.reason==="not_admin"?r.offNotAdmin:o.reason==="owner"?r.offOwner:o.reason==="self"?r.offSelf:y),o},ae=ke(f),re=async e=>{if(F(f,e)||!window.confirm(r.grantConfirm(e)))return;if(!await S({[`admins/${e}/grantedBy`]:t,[`admins/${e}/grantedAt`]:Date.now(),[`admins/${e}/revoked`]:null})){a(y);return}!(f!=null&&f.admins)&&(f!=null&&f.pwHash)&&await S({[`admins/${h}/pwHash`]:f.pwHash,[`admins/${h}/salt`]:f.salt,[`admins/${h}/devices`]:f.devices||{},[`admins/${h}/grantedBy`]:"(초기)"});const s=await v();$(s),a(r.grantDone(e))},ie=async e=>{if(A(e)){a(r.revokeOwner);return}if(!pe(f,e)){a(r.revokeLast);return}if(e===t&&!window.confirm(`본인 권한을 내려놓습니다.
이후 관리 기능을 쓸 수 없게 됩니다. 계속할까요?`)||e!==t&&!window.confirm(r.revokeConfirm(e)))return;if(!await S({[`admins/${e}`]:null})){a(y);return}const s=await v();$(s),a(r.revokeDone(e))},fe=async e=>{const n=A(e),s=!n&&F(f,e),o=n?`"${e}" — 퇴사 처리하시겠습니까?

소유자이므로 관리자 권한과 앱 접속은 그대로 유지됩니다.
(명단에만 퇴사로 표시)`:s?r.delAdmin(e):r.delPlain(e);if(window.confirm(o))try{if(s&&!await S({[`admins/${e}`]:null})){a("관리자 권한 삭제 실패 — 네트워크를 확인하세요. 퇴사 처리를 중단합니다.");return}if(c[e]&&await Ne(e),R[e]&&await M(e),await Ee(e),s){const i=await v();$(i)}}catch(i){a("삭제 실패: "+i.message)}},ce=async(e,n)=>{const s=n||{};if(!window.confirm(`"${e}" — 복구하시겠습니까?
(다시 접속 가능)${s.inList===!1?`
명단에 없는 이름이라 직책 «검수»로 명단에 다시 넣습니다.`:""}`))return!1;try{await Be(s.key||e)}catch(o){return a("복구 실패: "+o.message),!1}if(s.inList===!1){try{await U(e,"검수")}catch(o){return console.warn("[퇴사자 복구] 명단에 다시 넣지 못했습니다",e,o),a(`"${e}" 님의 퇴사 표시는 지웠지만 명단에 다시 넣지 못했습니다 — ${o.message}. 지금은 사용자·막힌 사람 어디에도 나오지 않습니다. «기타 › 인원 추가»로 넣어 주십시오.`),!1}return l==="gate"&&a(`✅ "${e}" 님을 복구했습니다. 명단에 없던 이름이라 직책 «검수»로 명단에 다시 넣었습니다. 막혀 있던 사람이면 «출입»의 «급할 때»에서 [열기]를 누르면 바로 들어옵니다.`),!0}return l==="gate"&&a(`✅ "${e}" 님을 복구했습니다. 막혀 있던 사람이면 «출입»의 «급할 때»에서 [열기]를 누르면 바로 들어옵니다.`),!0},de=async(e,n,s)=>{const o=String(e||"").trim();if(!o)return!1;if(!/^[가-힣a-zA-Z0-9]{2,10}$/.test(o))return a("이름은 한글/영문 2~10자만 가능합니다."),!1;const i=Object.values(c||{}).filter(m=>m&&m.name);if(De.includes(o)||i.some(m=>m.name===o))return a(`"${o}" — 이미 명단에 있습니다.`),!1;const w=ze(n,s);if(!window.confirm(`"${o}" (${w}) — 신규 직원 추가하시겠습니까?
(Firebase 영구 저장 — 전 직원 접속 가능)`))return!1;try{return await U(o,w),l==="gate"&&a(`✅ "${o}" (${w}) 를 명단에 넣었습니다.`),!0}catch(m){return a("추가 실패: "+m.message),!1}},le=async(e,n)=>{if(!window.confirm(r.devRemove(n||e)))return!1;if(await S({[`admins/${t}/devices/${e}`]:null})){const o=await v();return $(o),r.devRemoved&&a(r.devRemoved),!0}return a(r.devRemoveFail),!1},ue=async()=>{const e=window.prompt(`${t} 새 비밀번호 (4자 이상):`);if(!e)return!1;if(e.length<4)return a("4자 이상으로 하세요."),!1;const n=Le(),s=await Te(e,n);if(await S({[`admins/${t}/pwHash`]:s,[`admins/${t}/salt`]:n})){a("✅ 비밀번호 변경 완료");const i=await v();return $(i),!0}return a("변경 실패 — 네트워크를 확인하세요."),!1},[we,T]=u.useState(""),me=async()=>{if(_e(f,t)&&!window.confirm(`${t} 님의 복구 코드가 이미 있습니다.

새로 만들면 **옛 코드는 그 순간 쓸 수 없게 됩니다.**
전에 받아 둔 파일이 있으면 버리셔야 합니다.

새로 만들까요?`))return!1;const n=Ce(),s=await Fe(n);if(!await S({[`recovery/${t}`]:s}))return a("⛔ 저장 실패 — 코드를 만들지 않았습니다. 네트워크를 확인하고 다시 해 주세요."),!1;try{const w=new Blob(["\uFEFF"+Me(t,n)],{type:"text/plain;charset=utf-8"}),m=URL.createObjectURL(w),k=document.createElement("a");k.href=m,k.download=Ue(t),document.body.appendChild(k),k.click(),k.remove(),setTimeout(()=>URL.revokeObjectURL(m),2e3)}catch(w){console.error("[복구 코드] 파일 저장 실패",w)}T(n);const i=await v();return $(i),!0},[_,C]=u.useState(!1);return{guardInfo:f,setGuardInfo:$,adminNames:ae,inspectorMap:R,devAccess:z,devBusy:P,handleToggleDev:V,execView:I,execBusy:J,handleToggleExec:Q,matrixEditors:g,mxBusy:q,handleToggleMatrix:X,testerBusy:Y,handleToggleTester:te,staffOff:D,offBusy:se,handleToggleOff:oe,handleGrantAdmin:re,handleRevokeAdmin:ie,handleDeleteStaff:fe,handleRestore:ce,handleKickInspector:async e=>{if(A(e)){a(`${O} 님은 앱 소유자입니다.
접속 기록을 제거할 수 없습니다.`);return}if(window.confirm(`"${e}" 접속 기록을 제거하시겠습니까?
(명단에는 남음, 다시 접속 가능)`))try{await M(e)}catch(n){a("제거 실패: "+n.message)}},handleAddStaff:de,handleRemoveDevice:le,handleChangePw:ue,handleMakeRecovery:me,recoveryShown:we,setRecoveryShown:T,downloadBackup:async()=>{if(_||!window.confirm(`Firebase 전체 데이터를 JSON 파일로 다운로드합니다.
(데이터 크기에 따라 수초 ~ 수십초 소요)
계속하시겠습니까?`))return!1;C(!0);try{const e=await je(),n=new Blob([JSON.stringify(e,null,2)],{type:"application/json"}),s=URL.createObjectURL(n),o=document.createElement("a"),i=Ge().slice(0,19).replace(/[:T]/g,"-");o.href=s,o.download=`tallyman_backup_${i}.json`,o.click(),URL.revokeObjectURL(s);const w=(n.size/1024/1024).toFixed(2);return a(`✅ 백업 완료
파일 크기: ${w} MB`),!0}catch(e){return a(`❌ 백업 실패: ${e.message||e}`),!1}finally{C(!1)}},backupBusy:_}}export{Je as S,Ke as a,ze as c,Qe as s,We as u};
