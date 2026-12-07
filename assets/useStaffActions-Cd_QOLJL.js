import{b5 as u,ai as h}from"./vendor-lGikRizW.js";import{bT as v,cw as ce,cy as de,cE as le,cY as ue,O as b,cl as we,cm as me,d1 as $e,dz as ve,cq as Se,cp as ke,di as M,cI as S,A,dp as g,aE as ye,bM as be,bI as C,c0 as Oe,cH as he,x as Ae,bq as ge,dZ as pe,d4 as Re,d3 as xe,dY as Ne,aA as De,eE as Ee,eD as Be,bw as Le,dQ as Te,f7 as _}from"./index-BmfsZkaW.js";const je=["대리","과장","차장","부장","실장","이사","상무이사","대표이사","회장"],He=["검수","수석검수","부수석","실장","테스터"];function Fe(t,c){const d=String(t||"").trim(),l=String(c||"").trim();return d&&l&&l!=="검수"?`${d}(${l})`:d||l||"검수"}function Ie(t,c){const d=String(t||"").trim(),l=String(c||"").trim();return["회장","대표이사","상무이사","이사"].includes(d)?d:l&&l!=="검수"?l:d==="실장"?"실장":"검수"}const k="저장 실패 — 네트워크를 확인하세요.",U={modal:{devOn:t=>`개발용 접근 부여: ${t}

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
이 기기에서는 앞으로 관리자로 들어올 때 비밀번호를 묻습니다.`,devRemoveFail:"빼지 못했습니다 — 네트워크를 확인하세요.",devRemoved:"✅ 신뢰 기기에서 뺐습니다."}};function ze({current:t,extraStaff:c={},inspectors:d={},words:l="modal",notify:p=null}){const a=U[l]||U.modal,o=e=>{typeof p=="function"?p(e):window.alert(e)},R=Object.fromEntries(Object.values(d||{}).filter(e=>e&&e.name).map(e=>[e.name,e])),[i,$]=u.useState(null);h.useEffect(()=>{let e=!0;return v().then(n=>{e&&$(n)}),()=>{e=!1}},[]);const[j,H]=u.useState({});h.useEffect(()=>ce(H),[]);const[I,x]=u.useState(""),z=async(e,n)=>{if(n&&!window.confirm(a.devOn(e))||!n&&!window.confirm(a.devOff(e)))return;x(e);const s=await we(t,e,n);x(""),s.ok||o(s.reason==="not_admin"?a.devNotAdmin:k)},[O,G]=u.useState([]);h.useEffect(()=>de(G),[]);const[P,N]=u.useState(""),q=async(e,n)=>{if(n&&!window.confirm(a.mxOn(e))||!n&&!window.confirm(a.mxOff(e)))return;if(!n&&O.length<=1){o(a.mxLast);return}N(e);const s=n?[...O,e]:O.filter(f=>f!==e),r=await me(t,s);N(""),r.ok||o(r.reason==="not_authorized"?a.mxNotAuth:r.reason==="empty_not_allowed"?a.mxLast:k)},[K,D]=u.useState(""),Y=e=>{const{rank:n}=_(e);return n&&n!=="검수"?`${n}(테스터)`:"테스터"},J=e=>{const{rank:n}=_(e);return n&&n!=="테스터"?n:"검수"},Z=async e=>{const n=$e(e),s=!ve(e),r=s?Y(n):J(n);if(s&&!window.confirm(a.testerOn(e,n,r))||!s&&!window.confirm(a.testerOff(e,r)))return;D(e);const f=await Se(e,r);D(""),f||o(k)},[E,Q]=u.useState({});h.useEffect(()=>le(Q),[]);const[V,B]=u.useState(""),W=async e=>{const n=!E[e];if(n&&!window.confirm(a.offConfirm(e)))return;B(e);const s=await ke(t,e,n);return B(""),s.ok?s.reqLeft&&o(`${e} 님 ${n?"막기":"열기"}는 저장했지만 사용 요청 줄을 지우지 못했습니다. 네트워크를 확인하고 «출입»의 그 줄에서 [승인] 또는 [거부]를 다시 눌러 주십시오.`):o(s.reason==="not_admin"?a.offNotAdmin:s.reason==="owner"?a.offOwner:s.reason==="self"?a.offSelf:k),s},X=ue(i),ee=async e=>{if(M(i,e)||!window.confirm(a.grantConfirm(e)))return;if(!await S({[`admins/${e}/grantedBy`]:t,[`admins/${e}/grantedAt`]:Date.now(),[`admins/${e}/revoked`]:null})){o(k);return}!(i!=null&&i.admins)&&(i!=null&&i.pwHash)&&await S({[`admins/${A}/pwHash`]:i.pwHash,[`admins/${A}/salt`]:i.salt,[`admins/${A}/devices`]:i.devices||{},[`admins/${A}/grantedBy`]:"(초기)"});const s=await v();$(s),o(a.grantDone(e))},te=async e=>{if(g(e)){o(a.revokeOwner);return}if(!ye(i,e)){o(a.revokeLast);return}if(e===t&&!window.confirm(`본인 권한을 내려놓습니다.
이후 관리 기능을 쓸 수 없게 됩니다. 계속할까요?`)||e!==t&&!window.confirm(a.revokeConfirm(e)))return;if(!await S({[`admins/${e}`]:null})){o(k);return}const s=await v();$(s),o(a.revokeDone(e))},ne=async e=>{const n=g(e),s=!n&&M(i,e),r=n?`"${e}" — 퇴사 처리하시겠습니까?

소유자이므로 관리자 권한과 앱 접속은 그대로 유지됩니다.
(명단에만 퇴사로 표시)`:s?a.delAdmin(e):a.delPlain(e);if(window.confirm(r))try{if(s&&!await S({[`admins/${e}`]:null})){o("관리자 권한 삭제 실패 — 네트워크를 확인하세요. 퇴사 처리를 중단합니다.");return}if(c[e]&&await be(e),R[e]&&await C(e),await Oe(e),s){const f=await v();$(f)}}catch(f){o("삭제 실패: "+f.message)}},se=async e=>{if(!window.confirm(`"${e}" — 복구하시겠습니까?
(다시 접속 가능)`))return!1;try{return await he(e),l==="gate"&&o(`✅ "${e}" 님을 복구했습니다. 막혀 있던 사람이면 «출입»의 «급할 때»에서 [열기]를 누르면 바로 들어옵니다.`),!0}catch(n){return o("복구 실패: "+n.message),!1}},oe=async(e,n,s)=>{const r=String(e||"").trim();if(!r)return!1;if(!/^[가-힣a-zA-Z0-9]{2,10}$/.test(r))return o("이름은 한글/영문 2~10자만 가능합니다."),!1;const f=Object.values(c||{}).filter(m=>m&&m.name);if(Ae.includes(r)||f.some(m=>m.name===r))return o(`"${r}" — 이미 명단에 있습니다.`),!1;const w=Fe(n,s);if(!window.confirm(`"${r}" (${w}) — 신규 직원 추가하시겠습니까?
(Firebase 영구 저장 — 전 직원 접속 가능)`))return!1;try{return await ge(r,w),l==="gate"&&o(`✅ "${r}" (${w}) 를 명단에 넣었습니다.`),!0}catch(m){return o("추가 실패: "+m.message),!1}},ae=async(e,n)=>{if(!window.confirm(a.devRemove(n||e)))return!1;if(await S({[`admins/${t}/devices/${e}`]:null})){const r=await v();return $(r),a.devRemoved&&o(a.devRemoved),!0}return o(a.devRemoveFail),!1},re=async()=>{const e=window.prompt(`${t} 새 비밀번호 (4자 이상):`);if(!e)return!1;if(e.length<4)return o("4자 이상으로 하세요."),!1;const n=pe(),s=await Re(e,n);if(await S({[`admins/${t}/pwHash`]:s,[`admins/${t}/salt`]:n})){o("✅ 비밀번호 변경 완료");const f=await v();return $(f),!0}return o("변경 실패 — 네트워크를 확인하세요."),!1},[fe,L]=u.useState(""),ie=async()=>{if(xe(i,t)&&!window.confirm(`${t} 님의 복구 코드가 이미 있습니다.

새로 만들면 **옛 코드는 그 순간 쓸 수 없게 됩니다.**
전에 받아 둔 파일이 있으면 버리셔야 합니다.

새로 만들까요?`))return!1;const n=Ne(),s=await De(n);if(!await S({[`recovery/${t}`]:s}))return o("⛔ 저장 실패 — 코드를 만들지 않았습니다. 네트워크를 확인하고 다시 해 주세요."),!1;try{const w=new Blob(["\uFEFF"+Ee(t,n)],{type:"text/plain;charset=utf-8"}),m=URL.createObjectURL(w),y=document.createElement("a");y.href=m,y.download=Be(t),document.body.appendChild(y),y.click(),y.remove(),setTimeout(()=>URL.revokeObjectURL(m),2e3)}catch(w){console.error("[복구 코드] 파일 저장 실패",w)}L(n);const f=await v();return $(f),!0},[T,F]=u.useState(!1);return{guardInfo:i,setGuardInfo:$,adminNames:X,inspectorMap:R,devAccess:j,devBusy:I,handleToggleDev:z,matrixEditors:O,mxBusy:P,handleToggleMatrix:q,testerBusy:K,handleToggleTester:Z,staffOff:E,offBusy:V,handleToggleOff:W,handleGrantAdmin:ee,handleRevokeAdmin:te,handleDeleteStaff:ne,handleRestore:se,handleKickInspector:async e=>{if(g(e)){o(`${b} 님은 앱 소유자입니다.
접속 기록을 제거할 수 없습니다.`);return}if(window.confirm(`"${e}" 접속 기록을 제거하시겠습니까?
(명단에는 남음, 다시 접속 가능)`))try{await C(e)}catch(n){o("제거 실패: "+n.message)}},handleAddStaff:oe,handleRemoveDevice:ae,handleChangePw:re,handleMakeRecovery:ie,recoveryShown:fe,setRecoveryShown:L,downloadBackup:async()=>{if(T||!window.confirm(`Firebase 전체 데이터를 JSON 파일로 다운로드합니다.
(데이터 크기에 따라 수초 ~ 수십초 소요)
계속하시겠습니까?`))return!1;F(!0);try{const e=await Le(),n=new Blob([JSON.stringify(e,null,2)],{type:"application/json"}),s=URL.createObjectURL(n),r=document.createElement("a"),f=Te().slice(0,19).replace(/[:T]/g,"-");r.href=s,r.download=`tallyman_backup_${f}.json`,r.click(),URL.revokeObjectURL(s);const w=(n.size/1024/1024).toFixed(2);return o(`✅ 백업 완료
파일 크기: ${w} MB`),!0}catch(e){return o(`❌ 백업 실패: ${e.message||e}`),!1}finally{F(!1)}},backupBusy:T}}export{He as S,je as a,Fe as c,Ie as s,ze as u};
