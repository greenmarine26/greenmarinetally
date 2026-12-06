import{b5 as d,ai as v}from"./vendor-lGikRizW.js";import{bW as O,cz as Y,cB as q,cH as J,c$ as Q,O as $,co as X,cp as Z,d4 as nn,dC as tn,ct as en,cs as sn,dl as N,cL as A,A as k,ds as S,aE as on,bP as fn,bL as E,c3 as rn,cK as an,f7 as R}from"./index-DYypH6FU.js";const l="저장 실패 — 네트워크를 확인하세요.",B={modal:{devOn:t=>`개발용 접근 부여: ${t}

수석 대시보드 화면을 볼 수 있게 됩니다.
· 직급은 바뀌지 않습니다.
· 비밀번호 잠금은 걸리지 않습니다.
· 마감 텔리 생성·복원·최종 저장은 여전히 수석만 가능합니다.`,devOff:t=>`개발용 접근 회수: ${t}`,devNotAdmin:"관리자만 개발용 접근을 주고 뺄 수 있습니다.",mxOn:t=>`매트릭스 편집 권한 부여: ${t}

베이 매트릭스(베이사전)를 만들고 고칠 수 있게 됩니다.
· 매트릭스는 배 구조의 정본입니다 — 잘못 고치면 전 화면이 틀어집니다.`,mxOff:t=>`매트릭스 편집 권한 회수: ${t}`,mxLast:"마지막 권한자는 회수할 수 없습니다(잠금 방지).",mxNotAuth:"관리자 또는 기존 권한자만 매트릭스 권한을 주고 뺄 수 있습니다.",testerOn:(t,a,u)=>`테스터 부여: ${t}

직책이 «${a||"검수"}» → «${u}» 로 바뀝니다.
· 수석 대시보드·마감텔리까지 전 기능을 쓸 수 있습니다(소유자 고유만 제외).
· 첫 로그인 때 본인 비밀번호(4자 이상)를 정하는 창이 뜹니다.`,testerOff:(t,a)=>`테스터 회수: ${t} — 직책이 «${a}» 로 돌아갑니다.`,offConfirm:t=>`접근 차단(오프): ${t}

· 이 사람 화면은 자물쇠 그림만 보이고 아무것도 쓸 수 없습니다.
· 지금 로그인해 있어도 바로 자물쇠로 덮입니다.
· 직책·관리자 권한·기록은 그대로입니다. 온으로 돌리면 메뉴가 바로 정상으로 보입니다.`,offNotAdmin:"관리자만 접근을 켜고 끌 수 있습니다.",offOwner:`${$} 님은 앱 소유자라 접근을 막을 수 없습니다.`,offSelf:"본인은 끌 수 없습니다(잠금 방지).",grantConfirm:t=>`"${t}" 님에게 관리자 권한을 주시겠습니까?

· 인원 관리 · 항차 삭제 · 기기 관리를 할 수 있게 됩니다.
· 비밀번호는 본인이 첫 선택 때 직접 정합니다(내 비밀번호는 알려주지 않아도 됩니다).
· 언제든 회수할 수 있고, 퇴사 처리하면 권한도 함께 사라집니다.`,grantDone:t=>`✅ "${t}" 관리자 권한 부여 완료.
그 분이 검수원 선택에서 자기 이름을 고르면 비밀번호를 정하게 됩니다.`,revokeOwner:`${$} 님은 앱 소유자입니다.
관리자 권한을 회수할 수 없습니다.`,revokeLast:`마지막 관리자는 회수할 수 없습니다.
먼저 다른 사람에게 권한을 준 뒤 회수하세요.`,revokeConfirm:t=>`"${t}" 님의 관리자 권한을 회수하시겠습니까?`,revokeDone:t=>`"${t}" 관리자 권한을 회수했습니다.`,delAdmin:t=>`"${t}" — 퇴사 처리하시겠습니까?

⚠ 관리자 권한도 함께 삭제됩니다.
(접속 차단 + 명단 숨김. 복구해도 권한은 다시 부여해야 합니다)`,delPlain:t=>`"${t}" — 퇴사 처리하시겠습니까?
(접속 차단 + 명단 숨김. 복구 가능)`},gate:{devOn:t=>`개발용 권한을 줍니다: ${t}

수석 대시보드 화면을 볼 수 있게 됩니다.
· 직급은 바뀌지 않습니다.
· 비밀번호 잠금은 걸리지 않습니다.
· 마감 텔리 생성·복원·최종 저장은 여전히 수석만 가능합니다.`,devOff:t=>`개발용 권한을 거둡니다: ${t}`,devNotAdmin:"관리자만 개발용 권한을 주고 거둘 수 있습니다.",mxOn:t=>`매트릭스 편집 권한을 줍니다: ${t}

베이 매트릭스(베이사전)를 만들고 고칠 수 있게 됩니다.
· 매트릭스는 배 구조의 정본입니다 — 잘못 고치면 전 화면이 틀어집니다.`,mxOff:t=>`매트릭스 편집 권한을 거둡니다: ${t}`,mxLast:"마지막 권한자의 권한은 거둘 수 없습니다(잠금 방지).",mxNotAuth:"관리자 또는 기존 권한자만 매트릭스 권한을 주고 거둘 수 있습니다.",testerOn:(t,a,u)=>`테스터 권한을 줍니다: ${t}

직책이 «${a||"검수"}» → «${u}» 로 바뀝니다.
· 수석 대시보드·마감텔리까지 전 기능을 쓸 수 있습니다(소유자 고유만 제외).
· 첫 로그인 때 본인 비밀번호(4자 이상)를 정하는 창이 뜹니다.`,testerOff:(t,a)=>`테스터 권한을 거둡니다: ${t} — 직책이 «${a}» 로 돌아갑니다.`,offConfirm:t=>`${t} 님을 막습니다.

· 이 사람 화면은 자물쇠와 사용 요청서만 보이고 아무것도 쓸 수 없습니다.
· 지금 로그인해 있어도 바로 자물쇠로 덮입니다.
· 직책·관리자 권한·기록은 그대로입니다. 다시 열면 메뉴가 바로 정상으로 보입니다.`,offNotAdmin:"관리자만 사람을 막고 열 수 있습니다.",offOwner:`${$} 님은 앱 소유자라 막을 수 없습니다.`,offSelf:"본인은 막을 수 없습니다(잠금 방지).",grantConfirm:t=>`"${t}" 님에게 관리자 권한을 주시겠습니까?

· 인원 관리 · 항차 삭제 · 기기 관리를 할 수 있게 됩니다.
· 비밀번호는 본인이 첫 선택 때 직접 정합니다(내 비밀번호는 알려주지 않아도 됩니다).
· 언제든 거둘 수 있고, 퇴사 처리하면 권한도 함께 사라집니다.`,grantDone:t=>`✅ "${t}" 님에게 관리자 권한을 주었습니다.
그 분이 검수원 선택에서 자기 이름을 고르면 비밀번호를 정하게 됩니다.`,revokeOwner:`${$} 님은 앱 소유자입니다.
관리자 권한을 거둘 수 없습니다.`,revokeLast:`마지막 관리자의 권한은 거둘 수 없습니다.
먼저 다른 사람에게 권한을 준 뒤 거두세요.`,revokeConfirm:t=>`"${t}" 님의 관리자 권한을 거두시겠습니까?`,revokeDone:t=>`"${t}" 님의 관리자 권한을 거두었습니다.`,delAdmin:t=>`"${t}" — 퇴사 처리하시겠습니까?

⚠ 관리자 권한도 함께 삭제됩니다.
(로그인 못 함 + 명단 숨김. 복구해도 권한은 다시 주어야 합니다)`,delPlain:t=>`"${t}" — 퇴사 처리하시겠습니까?
(로그인 못 함 + 명단 숨김. 복구 가능)`}};function vn({current:t,extraStaff:a={},inspectors:u={},words:C="modal",notify:g=null}){const s=B[C]||B.modal,f=n=>{typeof g=="function"?g(n):window.alert(n)},h=Object.fromEntries(Object.values(u||{}).filter(n=>n&&n.name).map(n=>[n.name,n])),[r,w]=d.useState(null);v.useEffect(()=>{let n=!0;return O().then(e=>{n&&w(e)}),()=>{n=!1}},[]);const[L,M]=d.useState({});v.useEffect(()=>Y(M),[]);const[T,b]=d.useState(""),_=async(n,e)=>{if(e&&!window.confirm(s.devOn(n))||!e&&!window.confirm(s.devOff(n)))return;b(n);const o=await X(t,n,e);b(""),o.ok||f(o.reason==="not_admin"?s.devNotAdmin:l)},[m,G]=d.useState([]);v.useEffect(()=>q(G),[]);const[H,x]=d.useState(""),P=async(n,e)=>{if(e&&!window.confirm(s.mxOn(n))||!e&&!window.confirm(s.mxOff(n)))return;if(!e&&m.length<=1){f(s.mxLast);return}x(n);const o=e?[...m,n]:m.filter(c=>c!==n),i=await Z(t,o);x(""),i.ok||f(i.reason==="not_authorized"?s.mxNotAuth:i.reason==="empty_not_allowed"?s.mxLast:l)},[I,y]=d.useState(""),K=n=>{const{rank:e}=R(n);return e&&e!=="검수"?`${e}(테스터)`:"테스터"},j=n=>{const{rank:e}=R(n);return e&&e!=="테스터"?e:"검수"},z=async n=>{const e=nn(n),o=!tn(n),i=o?K(e):j(e);if(o&&!window.confirm(s.testerOn(n,e,i))||!o&&!window.confirm(s.testerOff(n,i)))return;y(n);const c=await en(n,i);y(""),c||f(l)},[D,U]=d.useState({});v.useEffect(()=>J(U),[]);const[W,p]=d.useState(""),F=async n=>{const e=!D[n];if(e&&!window.confirm(s.offConfirm(n)))return;p(n);const o=await sn(t,n,e);return p(""),o.ok||f(o.reason==="not_admin"?s.offNotAdmin:o.reason==="owner"?s.offOwner:o.reason==="self"?s.offSelf:l),o},V=Q(r);return{guardInfo:r,setGuardInfo:w,adminNames:V,inspectorMap:h,devAccess:L,devBusy:T,handleToggleDev:_,matrixEditors:m,mxBusy:H,handleToggleMatrix:P,testerBusy:I,handleToggleTester:z,staffOff:D,offBusy:W,handleToggleOff:F,handleGrantAdmin:async n=>{if(N(r,n)||!window.confirm(s.grantConfirm(n)))return;if(!await A({[`admins/${n}/grantedBy`]:t,[`admins/${n}/grantedAt`]:Date.now(),[`admins/${n}/revoked`]:null})){f(l);return}!(r!=null&&r.admins)&&(r!=null&&r.pwHash)&&await A({[`admins/${k}/pwHash`]:r.pwHash,[`admins/${k}/salt`]:r.salt,[`admins/${k}/devices`]:r.devices||{},[`admins/${k}/grantedBy`]:"(초기)"});const o=await O();w(o),f(s.grantDone(n))},handleRevokeAdmin:async n=>{if(S(n)){f(s.revokeOwner);return}if(!on(r,n)){f(s.revokeLast);return}if(n===t&&!window.confirm(`본인 권한을 내려놓습니다.
이후 관리 기능을 쓸 수 없게 됩니다. 계속할까요?`)||n!==t&&!window.confirm(s.revokeConfirm(n)))return;if(!await A({[`admins/${n}`]:null})){f(l);return}const o=await O();w(o),f(s.revokeDone(n))},handleDeleteStaff:async n=>{const e=S(n),o=!e&&N(r,n),i=e?`"${n}" — 퇴사 처리하시겠습니까?

소유자이므로 관리자 권한과 앱 접속은 그대로 유지됩니다.
(명단에만 퇴사로 표시)`:o?s.delAdmin(n):s.delPlain(n);if(window.confirm(i))try{if(o&&!await A({[`admins/${n}`]:null})){f("관리자 권한 삭제 실패 — 네트워크를 확인하세요. 퇴사 처리를 중단합니다.");return}if(a[n]&&await fn(n),h[n]&&await E(n),await rn(n),o){const c=await O();w(c)}}catch(c){f("삭제 실패: "+c.message)}},handleRestore:async n=>{if(window.confirm(`"${n}" — 복구하시겠습니까?
(다시 접속 가능)`))try{await an(n)}catch(e){f("복구 실패: "+e.message)}},handleKickInspector:async n=>{if(S(n)){f(`${$} 님은 앱 소유자입니다.
접속 기록을 제거할 수 없습니다.`);return}if(window.confirm(`"${n}" 접속 기록을 제거하시겠습니까?
(명단에는 남음, 다시 접속 가능)`))try{await E(n)}catch(e){f("제거 실패: "+e.message)}}}}export{vn as u};
