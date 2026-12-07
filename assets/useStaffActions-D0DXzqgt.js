import{b5 as u,ai as g}from"./vendor-lGikRizW.js";import{bX as v,cC as de,cE as le,cK as ue,d3 as we,O as b,cr as me,cs as $e,d8 as ve,dG as ke,cw as Se,cv as ye,dq as M,cO as k,A as h,dw as A,aF as be,bQ as Oe,bM as C,c5 as ge,cN as he,bt as _,y as Ae,e5 as Re,db as pe,da as xe,e4 as Ne,aB as Be,eP as De,eO as Le,bz as Ee,dX as Te,fi as U}from"./index-C3iGB3NJ.js";const je=["대리","과장","차장","부장","실장","이사","상무이사","대표이사","회장"],Ge=["검수","수석검수","부수석","실장","테스터"];function Fe(t,c){const d=String(t||"").trim(),l=String(c||"").trim();return d&&l&&l!=="검수"?`${d}(${l})`:d||l||"검수"}function Pe(t,c){const d=String(t||"").trim(),l=String(c||"").trim();return["회장","대표이사","상무이사","이사"].includes(d)?d:l&&l!=="검수"?l:d==="실장"?"실장":"검수"}const S="저장 실패 — 네트워크를 확인하세요.",j={modal:{devOn:t=>`개발용 접근 부여: ${t}

수석 대시보드 화면을 볼 수 있게 됩니다.
· 직급은 바뀌지 않습니다.
· 비밀번호 잠금은 걸리지 않습니다.
· 마감 텔리 생성·복원·최종 저장은 여전히 수석만 가능합니다.`,devOff:t=>`개발용 접근 회수: ${t}`,devNotAdmin:"관리자만 개발용 접근을 주고 뺄 수 있습니다.",mxOn:t=>`매트릭스 편집 권한 부여: ${t}

베이 매트릭스(베이사전)를 만들고 고칠 수 있게 됩니다.
· 매트릭스는 배 구조의 정본입니다 — 잘못 고치면 전 화면이 틀어집니다.`,mxOff:t=>`매트릭스 편집 권한 회수: ${t}`,mxLast:"마지막 권한자는 회수할 수 없습니다(잠금 방지).",mxNotAuth:"관리자 또는 기존 권한자만 매트릭스 권한을 주고 뺄 수 있습니다.",testerOn:(t,c,d)=>`테스터 부여: ${t}

직책이 «${c||"검수"}» → «${d}» 로 바뀝니다.
· 수석 대시보드·마감텔리까지 전 기능을 쓸 수 있습니다(소유자 고유만 제외).
· 첫 로그인 때 본인 비밀번호(4자 이상)를 정하는 창이 뜹니다.`,testerOff:(t,c)=>`테스터 회수: ${t} — 직책이 «${c}» 로 돌아갑니다.`,offConfirm:t=>`접근 차단(오프): ${t}

· 이 사람 화면은 자물쇠 그림만 보이고 아무것도 쓸 수 없습니다.
· 지금 로그인해 있어도 바로 자물쇠로 덮입니다.
· 직책·관리자 권한·기록은 그대로입니다. 온으로 돌리면 메뉴가 바로 정상으로 보입니다.`,offNotAdmin:"관리자만 접근을 켜고 끌 수 있습니다.",offOwner:`${b} 님은 앱 소유자라 접근을 막을 수 없습니다.`,offSelf:"본인은 끌 수 없습니다(잠금 방지).",grantConfirm:t=>`"${t}" 님에게 관리자 권한을 주시겠습니까?

· 인원 관리 · 항차 삭제 · 기기 관리를 할 수 있게 됩니다.
· 비밀번호는 본인이 첫 선택 때 직접 정합니다(내 비밀번호는 알려주지 않아도 됩니다).
· 언제든 회수할 수 있고, 퇴사 처리하면 권한도 함께 사라집니다.`,grantDone:t=>`✅ "${t}" 관리자 권한 부여 완료.
그 분이 검수원 선택에서 자기 이름을 고르면 비밀번호를 정하게 됩니다.`,revokeOwner:`${b} 님은 앱 소유자입니다.
관리자 권한을 회수할 수 없습니다.`,revokeLast:`마지막 관리자는 회수할 수 없습니다.
먼저 다른 사람에게 권한을 준 뒤 회수하세요.`,revokeConfirm:t=>`"${t}" 님의 관리자 권한을 회수하시겠습니까?`,revokeDone:t=>`"${t}" 관리자 권한을 회수했습니다.`,delAdmin:t=>`"${t}" — 퇴사 처리하시겠습니까?

⚠ 관리자 권한도 함께 삭제됩니다.
(접속 차단 + 명단 숨김. 복구해도 권한은 다시 부여해야 합니다)`,delPlain:t=>`"${t}" — 퇴사 처리하시겠습니까?
(접속 차단 + 명단 숨김. 복구 가능)`,devRemove:t=>`신뢰 기기 해제: ${t}
이 기기에서는 앞으로 관리자 선택 시 비밀번호가 필요합니다.`,devRemoveFail:"해제 실패 — 네트워크를 확인하세요.",devRemoved:""},gate:{devOn:t=>`개발용 권한을 줍니다: ${t}

수석 대시보드 화면을 볼 수 있게 됩니다.
· 직급은 바뀌지 않습니다.
· 비밀번호 잠금은 걸리지 않습니다.
· 마감 텔리 생성·복원·최종 저장은 여전히 수석만 가능합니다.`,devOff:t=>`개발용 권한을 거둡니다: ${t}`,devNotAdmin:"관리자만 개발용 권한을 주고 거둘 수 있습니다.",mxOn:t=>`매트릭스 편집 권한을 줍니다: ${t}

베이 매트릭스(베이사전)를 만들고 고칠 수 있게 됩니다.
· 매트릭스는 배 구조의 정본입니다 — 잘못 고치면 전 화면이 틀어집니다.`,mxOff:t=>`매트릭스 편집 권한을 거둡니다: ${t}`,mxLast:"마지막 권한자의 권한은 거둘 수 없습니다(잠금 방지).",mxNotAuth:"관리자 또는 기존 권한자만 매트릭스 권한을 주고 거둘 수 있습니다.",testerOn:(t,c,d)=>`테스터 권한을 줍니다: ${t}

직책이 «${c||"검수"}» → «${d}» 로 바뀝니다.
· 수석 대시보드·마감텔리까지 전 기능을 쓸 수 있습니다(소유자 고유만 제외).
· 첫 로그인 때 본인 비밀번호(4자 이상)를 정하는 창이 뜹니다.`,testerOff:(t,c)=>`테스터 권한을 거둡니다: ${t} — 직책이 «${c}» 로 돌아갑니다.`,offConfirm:t=>`${t} 님을 막습니다.

· 이 사람 화면은 자물쇠와 사용 요청서만 보이고 아무것도 쓸 수 없습니다.
· 지금 로그인해 있어도 바로 자물쇠로 덮입니다.
· 직책·관리자 권한·기록은 그대로입니다. 다시 열면 메뉴가 바로 정상으로 보입니다.`,offNotAdmin:"관리자만 사람을 막고 열 수 있습니다.",offOwner:`${b} 님은 앱 소유자라 막을 수 없습니다.`,offSelf:"본인은 막을 수 없습니다(잠금 방지).",grantConfirm:t=>`"${t}" 님에게 관리자 권한을 주시겠습니까?

· 인원 관리 · 항차 삭제 · 기기 관리를 할 수 있게 됩니다.
· 비밀번호는 본인이 첫 선택 때 직접 정합니다(내 비밀번호는 알려주지 않아도 됩니다).
· 언제든 거둘 수 있고, 퇴사 처리하면 권한도 함께 사라집니다.`,grantDone:t=>`✅ "${t}" 님에게 관리자 권한을 주었습니다.
그 분이 검수원 선택에서 자기 이름을 고르면 비밀번호를 정하게 됩니다.`,revokeOwner:`${b} 님은 앱 소유자입니다.
관리자 권한을 거둘 수 없습니다.`,revokeLast:`마지막 관리자의 권한은 거둘 수 없습니다.
먼저 다른 사람에게 권한을 준 뒤 거두세요.`,revokeConfirm:t=>`"${t}" 님의 관리자 권한을 거두시겠습니까?`,revokeDone:t=>`"${t}" 님의 관리자 권한을 거두었습니다.`,delAdmin:t=>`"${t}" — 퇴사 처리하시겠습니까?

⚠ 관리자 권한도 함께 삭제됩니다.
(로그인 못 함 + 명단 숨김. 복구해도 권한은 다시 주어야 합니다)`,delPlain:t=>`"${t}" — 퇴사 처리하시겠습니까?
(로그인 못 함 + 명단 숨김. 복구 가능)`,devRemove:t=>`신뢰 기기에서 뺍니다: ${t}
이 기기에서는 앞으로 관리자로 들어올 때 비밀번호를 묻습니다.`,devRemoveFail:"빼지 못했습니다 — 네트워크를 확인하세요.",devRemoved:"✅ 신뢰 기기에서 뺐습니다."}};function ze({current:t,extraStaff:c={},inspectors:d={},words:l="modal",notify:R=null}){const r=j[l]||j.modal,a=e=>{typeof R=="function"?R(e):window.alert(e)},p=Object.fromEntries(Object.values(d||{}).filter(e=>e&&e.name).map(e=>[e.name,e])),[f,$]=u.useState(null);g.useEffect(()=>{let e=!0;return v().then(n=>{e&&$(n)}),()=>{e=!1}},[]);const[G,P]=u.useState({});g.useEffect(()=>de(P),[]);const[z,x]=u.useState(""),H=async(e,n)=>{if(n&&!window.confirm(r.devOn(e))||!n&&!window.confirm(r.devOff(e)))return;x(e);const o=await me(t,e,n);x(""),o.ok||a(o.reason==="not_admin"?r.devNotAdmin:S)},[O,I]=u.useState([]);g.useEffect(()=>le(I),[]);const[K,N]=u.useState(""),q=async(e,n)=>{if(n&&!window.confirm(r.mxOn(e))||!n&&!window.confirm(r.mxOff(e)))return;if(!n&&O.length<=1){a(r.mxLast);return}N(e);const o=n?[...O,e]:O.filter(i=>i!==e),s=await $e(t,o);N(""),s.ok||a(s.reason==="not_authorized"?r.mxNotAuth:s.reason==="empty_not_allowed"?r.mxLast:S)},[J,B]=u.useState(""),X=e=>{const{rank:n}=U(e);return n&&n!=="검수"?`${n}(테스터)`:"테스터"},Q=e=>{const{rank:n}=U(e);return n&&n!=="테스터"?n:"검수"},V=async e=>{const n=ve(e),o=!ke(e),s=o?X(n):Q(n);if(o&&!window.confirm(r.testerOn(e,n,s))||!o&&!window.confirm(r.testerOff(e,s)))return;B(e);const i=await Se(e,s);B(""),i||a(S)},[D,W]=u.useState({});g.useEffect(()=>ue(W),[]);const[Y,L]=u.useState(""),Z=async(e,n)=>{const o=!D[e];if(o&&!(n&&n.noAsk)&&!window.confirm(r.offConfirm(e)))return;L(e);const s=await ye(t,e,o);return L(""),s.ok?s.reqLeft&&a(`${e} 님 ${o?"막기":"열기"}는 저장했지만 사용 요청 줄을 지우지 못했습니다. 네트워크를 확인하고 «출입»의 그 줄에서 [승인] 또는 [거부]를 다시 눌러 주십시오.`):a(s.reason==="not_admin"?r.offNotAdmin:s.reason==="owner"?r.offOwner:s.reason==="self"?r.offSelf:S),s},ee=we(f),te=async e=>{if(M(f,e)||!window.confirm(r.grantConfirm(e)))return;if(!await k({[`admins/${e}/grantedBy`]:t,[`admins/${e}/grantedAt`]:Date.now(),[`admins/${e}/revoked`]:null})){a(S);return}!(f!=null&&f.admins)&&(f!=null&&f.pwHash)&&await k({[`admins/${h}/pwHash`]:f.pwHash,[`admins/${h}/salt`]:f.salt,[`admins/${h}/devices`]:f.devices||{},[`admins/${h}/grantedBy`]:"(초기)"});const o=await v();$(o),a(r.grantDone(e))},ne=async e=>{if(A(e)){a(r.revokeOwner);return}if(!be(f,e)){a(r.revokeLast);return}if(e===t&&!window.confirm(`본인 권한을 내려놓습니다.
이후 관리 기능을 쓸 수 없게 됩니다. 계속할까요?`)||e!==t&&!window.confirm(r.revokeConfirm(e)))return;if(!await k({[`admins/${e}`]:null})){a(S);return}const o=await v();$(o),a(r.revokeDone(e))},se=async e=>{const n=A(e),o=!n&&M(f,e),s=n?`"${e}" — 퇴사 처리하시겠습니까?

소유자이므로 관리자 권한과 앱 접속은 그대로 유지됩니다.
(명단에만 퇴사로 표시)`:o?r.delAdmin(e):r.delPlain(e);if(window.confirm(s))try{if(o&&!await k({[`admins/${e}`]:null})){a("관리자 권한 삭제 실패 — 네트워크를 확인하세요. 퇴사 처리를 중단합니다.");return}if(c[e]&&await Oe(e),p[e]&&await C(e),await ge(e),o){const i=await v();$(i)}}catch(i){a("삭제 실패: "+i.message)}},oe=async(e,n)=>{const o=n||{};if(!window.confirm(`"${e}" — 복구하시겠습니까?
(다시 접속 가능)${o.inList===!1?`
명단에 없는 이름이라 직책 «검수»로 명단에 다시 넣습니다.`:""}`))return!1;try{await he(o.key||e)}catch(s){return a("복구 실패: "+s.message),!1}if(o.inList===!1){try{await _(e,"검수")}catch(s){return console.warn("[퇴사자 복구] 명단에 다시 넣지 못했습니다",e,s),a(`"${e}" 님의 퇴사 표시는 지웠지만 명단에 다시 넣지 못했습니다 — ${s.message}. 지금은 사용자·막힌 사람 어디에도 나오지 않습니다. «기타 › 인원 추가»로 넣어 주십시오.`),!1}return l==="gate"&&a(`✅ "${e}" 님을 복구했습니다. 명단에 없던 이름이라 직책 «검수»로 명단에 다시 넣었습니다. 막혀 있던 사람이면 «출입»의 «급할 때»에서 [열기]를 누르면 바로 들어옵니다.`),!0}return l==="gate"&&a(`✅ "${e}" 님을 복구했습니다. 막혀 있던 사람이면 «출입»의 «급할 때»에서 [열기]를 누르면 바로 들어옵니다.`),!0},ae=async(e,n,o)=>{const s=String(e||"").trim();if(!s)return!1;if(!/^[가-힣a-zA-Z0-9]{2,10}$/.test(s))return a("이름은 한글/영문 2~10자만 가능합니다."),!1;const i=Object.values(c||{}).filter(m=>m&&m.name);if(Ae.includes(s)||i.some(m=>m.name===s))return a(`"${s}" — 이미 명단에 있습니다.`),!1;const w=Fe(n,o);if(!window.confirm(`"${s}" (${w}) — 신규 직원 추가하시겠습니까?
(Firebase 영구 저장 — 전 직원 접속 가능)`))return!1;try{return await _(s,w),l==="gate"&&a(`✅ "${s}" (${w}) 를 명단에 넣었습니다.`),!0}catch(m){return a("추가 실패: "+m.message),!1}},re=async(e,n)=>{if(!window.confirm(r.devRemove(n||e)))return!1;if(await k({[`admins/${t}/devices/${e}`]:null})){const s=await v();return $(s),r.devRemoved&&a(r.devRemoved),!0}return a(r.devRemoveFail),!1},ie=async()=>{const e=window.prompt(`${t} 새 비밀번호 (4자 이상):`);if(!e)return!1;if(e.length<4)return a("4자 이상으로 하세요."),!1;const n=Re(),o=await pe(e,n);if(await k({[`admins/${t}/pwHash`]:o,[`admins/${t}/salt`]:n})){a("✅ 비밀번호 변경 완료");const i=await v();return $(i),!0}return a("변경 실패 — 네트워크를 확인하세요."),!1},[fe,E]=u.useState(""),ce=async()=>{if(xe(f,t)&&!window.confirm(`${t} 님의 복구 코드가 이미 있습니다.

새로 만들면 **옛 코드는 그 순간 쓸 수 없게 됩니다.**
전에 받아 둔 파일이 있으면 버리셔야 합니다.

새로 만들까요?`))return!1;const n=Ne(),o=await Be(n);if(!await k({[`recovery/${t}`]:o}))return a("⛔ 저장 실패 — 코드를 만들지 않았습니다. 네트워크를 확인하고 다시 해 주세요."),!1;try{const w=new Blob(["\uFEFF"+De(t,n)],{type:"text/plain;charset=utf-8"}),m=URL.createObjectURL(w),y=document.createElement("a");y.href=m,y.download=Le(t),document.body.appendChild(y),y.click(),y.remove(),setTimeout(()=>URL.revokeObjectURL(m),2e3)}catch(w){console.error("[복구 코드] 파일 저장 실패",w)}E(n);const i=await v();return $(i),!0},[T,F]=u.useState(!1);return{guardInfo:f,setGuardInfo:$,adminNames:ee,inspectorMap:p,devAccess:G,devBusy:z,handleToggleDev:H,matrixEditors:O,mxBusy:K,handleToggleMatrix:q,testerBusy:J,handleToggleTester:V,staffOff:D,offBusy:Y,handleToggleOff:Z,handleGrantAdmin:te,handleRevokeAdmin:ne,handleDeleteStaff:se,handleRestore:oe,handleKickInspector:async e=>{if(A(e)){a(`${b} 님은 앱 소유자입니다.
접속 기록을 제거할 수 없습니다.`);return}if(window.confirm(`"${e}" 접속 기록을 제거하시겠습니까?
(명단에는 남음, 다시 접속 가능)`))try{await C(e)}catch(n){a("제거 실패: "+n.message)}},handleAddStaff:ae,handleRemoveDevice:re,handleChangePw:ie,handleMakeRecovery:ce,recoveryShown:fe,setRecoveryShown:E,downloadBackup:async()=>{if(T||!window.confirm(`Firebase 전체 데이터를 JSON 파일로 다운로드합니다.
(데이터 크기에 따라 수초 ~ 수십초 소요)
계속하시겠습니까?`))return!1;F(!0);try{const e=await Ee(),n=new Blob([JSON.stringify(e,null,2)],{type:"application/json"}),o=URL.createObjectURL(n),s=document.createElement("a"),i=Te().slice(0,19).replace(/[:T]/g,"-");s.href=o,s.download=`tallyman_backup_${i}.json`,s.click(),URL.revokeObjectURL(o);const w=(n.size/1024/1024).toFixed(2);return a(`✅ 백업 완료
파일 크기: ${w} MB`),!0}catch(e){return a(`❌ 백업 실패: ${e.message||e}`),!1}finally{F(!1)}},backupBusy:T}}export{Ge as S,je as a,Fe as c,Pe as s,ze as u};
