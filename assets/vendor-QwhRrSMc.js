var $P=typeof globalThis<"u"?globalThis:typeof window<"u"?window:typeof global<"u"?global:typeof self<"u"?self:{};function T_(t){return t&&t.__esModule&&Object.prototype.hasOwnProperty.call(t,"default")?t.default:t}var Uc={exports:{}},Ls={},zc={exports:{}},te={};/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Ym;function Aw(){if(Ym)return te;Ym=1;var t=Symbol.for("react.element"),e=Symbol.for("react.portal"),n=Symbol.for("react.fragment"),s=Symbol.for("react.strict_mode"),o=Symbol.for("react.profiler"),l=Symbol.for("react.provider"),c=Symbol.for("react.context"),f=Symbol.for("react.forward_ref"),p=Symbol.for("react.suspense"),g=Symbol.for("react.memo"),y=Symbol.for("react.lazy"),v=Symbol.iterator;function w(C){return C===null||typeof C!="object"?null:(C=v&&C[v]||C["@@iterator"],typeof C=="function"?C:null)}var R={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},D=Object.assign,U={};function z(C,P,X){this.props=C,this.context=P,this.refs=U,this.updater=X||R}z.prototype.isReactComponent={},z.prototype.setState=function(C,P){if(typeof C!="object"&&typeof C!="function"&&C!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,C,P,"setState")},z.prototype.forceUpdate=function(C){this.updater.enqueueForceUpdate(this,C,"forceUpdate")};function fe(){}fe.prototype=z.prototype;function ce(C,P,X){this.props=C,this.context=P,this.refs=U,this.updater=X||R}var ie=ce.prototype=new fe;ie.constructor=ce,D(ie,z.prototype),ie.isPureReactComponent=!0;var ee=Array.isArray,Ue=Object.prototype.hasOwnProperty,Re={current:null},ze={key:!0,ref:!0,__self:!0,__source:!0};function He(C,P,X){var re,oe={},ae=null,ye=null;if(P!=null)for(re in P.ref!==void 0&&(ye=P.ref),P.key!==void 0&&(ae=""+P.key),P)Ue.call(P,re)&&!ze.hasOwnProperty(re)&&(oe[re]=P[re]);var pe=arguments.length-2;if(pe===1)oe.children=X;else if(1<pe){for(var Se=Array(pe),St=0;St<pe;St++)Se[St]=arguments[St+2];oe.children=Se}if(C&&C.defaultProps)for(re in pe=C.defaultProps,pe)oe[re]===void 0&&(oe[re]=pe[re]);return{$$typeof:t,type:C,key:ae,ref:ye,props:oe,_owner:Re.current}}function xt(C,P){return{$$typeof:t,type:C.type,key:P,ref:C.ref,props:C.props,_owner:C._owner}}function Ht(C){return typeof C=="object"&&C!==null&&C.$$typeof===t}function Er(C){var P={"=":"=0",":":"=2"};return"$"+C.replace(/[=:]/g,function(X){return P[X]})}var on=/\/+/g;function Ct(C,P){return typeof C=="object"&&C!==null&&C.key!=null?Er(""+C.key):P.toString(36)}function Wt(C,P,X,re,oe){var ae=typeof C;(ae==="undefined"||ae==="boolean")&&(C=null);var ye=!1;if(C===null)ye=!0;else switch(ae){case"string":case"number":ye=!0;break;case"object":switch(C.$$typeof){case t:case e:ye=!0}}if(ye)return ye=C,oe=oe(ye),C=re===""?"."+Ct(ye,0):re,ee(oe)?(X="",C!=null&&(X=C.replace(on,"$&/")+"/"),Wt(oe,P,X,"",function(St){return St})):oe!=null&&(Ht(oe)&&(oe=xt(oe,X+(!oe.key||ye&&ye.key===oe.key?"":(""+oe.key).replace(on,"$&/")+"/")+C)),P.push(oe)),1;if(ye=0,re=re===""?".":re+":",ee(C))for(var pe=0;pe<C.length;pe++){ae=C[pe];var Se=re+Ct(ae,pe);ye+=Wt(ae,P,X,Se,oe)}else if(Se=w(C),typeof Se=="function")for(C=Se.call(C),pe=0;!(ae=C.next()).done;)ae=ae.value,Se=re+Ct(ae,pe++),ye+=Wt(ae,P,X,Se,oe);else if(ae==="object")throw P=String(C),Error("Objects are not valid as a React child (found: "+(P==="[object Object]"?"object with keys {"+Object.keys(C).join(", ")+"}":P)+"). If you meant to render a collection of children, use an array instead.");return ye}function an(C,P,X){if(C==null)return C;var re=[],oe=0;return Wt(C,re,"","",function(ae){return P.call(X,ae,oe++)}),re}function dt(C){if(C._status===-1){var P=C._result;P=P(),P.then(function(X){(C._status===0||C._status===-1)&&(C._status=1,C._result=X)},function(X){(C._status===0||C._status===-1)&&(C._status=2,C._result=X)}),C._status===-1&&(C._status=0,C._result=P)}if(C._status===1)return C._result.default;throw C._result}var xe={current:null},L={transition:null},G={ReactCurrentDispatcher:xe,ReactCurrentBatchConfig:L,ReactCurrentOwner:Re};function j(){throw Error("act(...) is not supported in production builds of React.")}return te.Children={map:an,forEach:function(C,P,X){an(C,function(){P.apply(this,arguments)},X)},count:function(C){var P=0;return an(C,function(){P++}),P},toArray:function(C){return an(C,function(P){return P})||[]},only:function(C){if(!Ht(C))throw Error("React.Children.only expected to receive a single React element child.");return C}},te.Component=z,te.Fragment=n,te.Profiler=o,te.PureComponent=ce,te.StrictMode=s,te.Suspense=p,te.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=G,te.act=j,te.cloneElement=function(C,P,X){if(C==null)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+C+".");var re=D({},C.props),oe=C.key,ae=C.ref,ye=C._owner;if(P!=null){if(P.ref!==void 0&&(ae=P.ref,ye=Re.current),P.key!==void 0&&(oe=""+P.key),C.type&&C.type.defaultProps)var pe=C.type.defaultProps;for(Se in P)Ue.call(P,Se)&&!ze.hasOwnProperty(Se)&&(re[Se]=P[Se]===void 0&&pe!==void 0?pe[Se]:P[Se])}var Se=arguments.length-2;if(Se===1)re.children=X;else if(1<Se){pe=Array(Se);for(var St=0;St<Se;St++)pe[St]=arguments[St+2];re.children=pe}return{$$typeof:t,type:C.type,key:oe,ref:ae,props:re,_owner:ye}},te.createContext=function(C){return C={$$typeof:c,_currentValue:C,_currentValue2:C,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},C.Provider={$$typeof:l,_context:C},C.Consumer=C},te.createElement=He,te.createFactory=function(C){var P=He.bind(null,C);return P.type=C,P},te.createRef=function(){return{current:null}},te.forwardRef=function(C){return{$$typeof:f,render:C}},te.isValidElement=Ht,te.lazy=function(C){return{$$typeof:y,_payload:{_status:-1,_result:C},_init:dt}},te.memo=function(C,P){return{$$typeof:g,type:C,compare:P===void 0?null:P}},te.startTransition=function(C){var P=L.transition;L.transition={};try{C()}finally{L.transition=P}},te.unstable_act=j,te.useCallback=function(C,P){return xe.current.useCallback(C,P)},te.useContext=function(C){return xe.current.useContext(C)},te.useDebugValue=function(){},te.useDeferredValue=function(C){return xe.current.useDeferredValue(C)},te.useEffect=function(C,P){return xe.current.useEffect(C,P)},te.useId=function(){return xe.current.useId()},te.useImperativeHandle=function(C,P,X){return xe.current.useImperativeHandle(C,P,X)},te.useInsertionEffect=function(C,P){return xe.current.useInsertionEffect(C,P)},te.useLayoutEffect=function(C,P){return xe.current.useLayoutEffect(C,P)},te.useMemo=function(C,P){return xe.current.useMemo(C,P)},te.useReducer=function(C,P,X){return xe.current.useReducer(C,P,X)},te.useRef=function(C){return xe.current.useRef(C)},te.useState=function(C){return xe.current.useState(C)},te.useSyncExternalStore=function(C,P,X){return xe.current.useSyncExternalStore(C,P,X)},te.useTransition=function(){return xe.current.useTransition()},te.version="18.3.1",te}var Xm;function jd(){return Xm||(Xm=1,zc.exports=Aw()),zc.exports}/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Jm;function xw(){if(Jm)return Ls;Jm=1;var t=jd(),e=Symbol.for("react.element"),n=Symbol.for("react.fragment"),s=Object.prototype.hasOwnProperty,o=t.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,l={key:!0,ref:!0,__self:!0,__source:!0};function c(f,p,g){var y,v={},w=null,R=null;g!==void 0&&(w=""+g),p.key!==void 0&&(w=""+p.key),p.ref!==void 0&&(R=p.ref);for(y in p)s.call(p,y)&&!l.hasOwnProperty(y)&&(v[y]=p[y]);if(f&&f.defaultProps)for(y in p=f.defaultProps,p)v[y]===void 0&&(v[y]=p[y]);return{$$typeof:e,type:f,key:w,ref:R,props:v,_owner:o.current}}return Ls.Fragment=n,Ls.jsx=c,Ls.jsxs=c,Ls}var Zm;function Ow(){return Zm||(Zm=1,Uc.exports=xw()),Uc.exports}var qP=Ow(),xi=jd();const KP=T_(xi);var ba={},Bc={exports:{}},_t={},jc={exports:{}},Vc={};/**
 * @license React
 * scheduler.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var eg;function Mw(){return eg||(eg=1,(function(t){function e(L,G){var j=L.length;L.push(G);e:for(;0<j;){var C=j-1>>>1,P=L[C];if(0<o(P,G))L[C]=G,L[j]=P,j=C;else break e}}function n(L){return L.length===0?null:L[0]}function s(L){if(L.length===0)return null;var G=L[0],j=L.pop();if(j!==G){L[0]=j;e:for(var C=0,P=L.length,X=P>>>1;C<X;){var re=2*(C+1)-1,oe=L[re],ae=re+1,ye=L[ae];if(0>o(oe,j))ae<P&&0>o(ye,oe)?(L[C]=ye,L[ae]=j,C=ae):(L[C]=oe,L[re]=j,C=re);else if(ae<P&&0>o(ye,j))L[C]=ye,L[ae]=j,C=ae;else break e}}return G}function o(L,G){var j=L.sortIndex-G.sortIndex;return j!==0?j:L.id-G.id}if(typeof performance=="object"&&typeof performance.now=="function"){var l=performance;t.unstable_now=function(){return l.now()}}else{var c=Date,f=c.now();t.unstable_now=function(){return c.now()-f}}var p=[],g=[],y=1,v=null,w=3,R=!1,D=!1,U=!1,z=typeof setTimeout=="function"?setTimeout:null,fe=typeof clearTimeout=="function"?clearTimeout:null,ce=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function ie(L){for(var G=n(g);G!==null;){if(G.callback===null)s(g);else if(G.startTime<=L)s(g),G.sortIndex=G.expirationTime,e(p,G);else break;G=n(g)}}function ee(L){if(U=!1,ie(L),!D)if(n(p)!==null)D=!0,dt(Ue);else{var G=n(g);G!==null&&xe(ee,G.startTime-L)}}function Ue(L,G){D=!1,U&&(U=!1,fe(He),He=-1),R=!0;var j=w;try{for(ie(G),v=n(p);v!==null&&(!(v.expirationTime>G)||L&&!Er());){var C=v.callback;if(typeof C=="function"){v.callback=null,w=v.priorityLevel;var P=C(v.expirationTime<=G);G=t.unstable_now(),typeof P=="function"?v.callback=P:v===n(p)&&s(p),ie(G)}else s(p);v=n(p)}if(v!==null)var X=!0;else{var re=n(g);re!==null&&xe(ee,re.startTime-G),X=!1}return X}finally{v=null,w=j,R=!1}}var Re=!1,ze=null,He=-1,xt=5,Ht=-1;function Er(){return!(t.unstable_now()-Ht<xt)}function on(){if(ze!==null){var L=t.unstable_now();Ht=L;var G=!0;try{G=ze(!0,L)}finally{G?Ct():(Re=!1,ze=null)}}else Re=!1}var Ct;if(typeof ce=="function")Ct=function(){ce(on)};else if(typeof MessageChannel<"u"){var Wt=new MessageChannel,an=Wt.port2;Wt.port1.onmessage=on,Ct=function(){an.postMessage(null)}}else Ct=function(){z(on,0)};function dt(L){ze=L,Re||(Re=!0,Ct())}function xe(L,G){He=z(function(){L(t.unstable_now())},G)}t.unstable_IdlePriority=5,t.unstable_ImmediatePriority=1,t.unstable_LowPriority=4,t.unstable_NormalPriority=3,t.unstable_Profiling=null,t.unstable_UserBlockingPriority=2,t.unstable_cancelCallback=function(L){L.callback=null},t.unstable_continueExecution=function(){D||R||(D=!0,dt(Ue))},t.unstable_forceFrameRate=function(L){0>L||125<L?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):xt=0<L?Math.floor(1e3/L):5},t.unstable_getCurrentPriorityLevel=function(){return w},t.unstable_getFirstCallbackNode=function(){return n(p)},t.unstable_next=function(L){switch(w){case 1:case 2:case 3:var G=3;break;default:G=w}var j=w;w=G;try{return L()}finally{w=j}},t.unstable_pauseExecution=function(){},t.unstable_requestPaint=function(){},t.unstable_runWithPriority=function(L,G){switch(L){case 1:case 2:case 3:case 4:case 5:break;default:L=3}var j=w;w=L;try{return G()}finally{w=j}},t.unstable_scheduleCallback=function(L,G,j){var C=t.unstable_now();switch(typeof j=="object"&&j!==null?(j=j.delay,j=typeof j=="number"&&0<j?C+j:C):j=C,L){case 1:var P=-1;break;case 2:P=250;break;case 5:P=1073741823;break;case 4:P=1e4;break;default:P=5e3}return P=j+P,L={id:y++,callback:G,priorityLevel:L,startTime:j,expirationTime:P,sortIndex:-1},j>C?(L.sortIndex=j,e(g,L),n(p)===null&&L===n(g)&&(U?(fe(He),He=-1):U=!0,xe(ee,j-C))):(L.sortIndex=P,e(p,L),D||R||(D=!0,dt(Ue))),L},t.unstable_shouldYield=Er,t.unstable_wrapCallback=function(L){var G=w;return function(){var j=w;w=G;try{return L.apply(this,arguments)}finally{w=j}}}})(Vc)),Vc}var tg;function bw(){return tg||(tg=1,jc.exports=Mw()),jc.exports}/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var ng;function Dw(){if(ng)return _t;ng=1;var t=jd(),e=bw();function n(r){for(var i="https://reactjs.org/docs/error-decoder.html?invariant="+r,a=1;a<arguments.length;a++)i+="&args[]="+encodeURIComponent(arguments[a]);return"Minified React error #"+r+"; visit "+i+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}var s=new Set,o={};function l(r,i){c(r,i),c(r+"Capture",i)}function c(r,i){for(o[r]=i,r=0;r<i.length;r++)s.add(i[r])}var f=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),p=Object.prototype.hasOwnProperty,g=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,y={},v={};function w(r){return p.call(v,r)?!0:p.call(y,r)?!1:g.test(r)?v[r]=!0:(y[r]=!0,!1)}function R(r,i,a,u){if(a!==null&&a.type===0)return!1;switch(typeof i){case"function":case"symbol":return!0;case"boolean":return u?!1:a!==null?!a.acceptsBooleans:(r=r.toLowerCase().slice(0,5),r!=="data-"&&r!=="aria-");default:return!1}}function D(r,i,a,u){if(i===null||typeof i>"u"||R(r,i,a,u))return!0;if(u)return!1;if(a!==null)switch(a.type){case 3:return!i;case 4:return i===!1;case 5:return isNaN(i);case 6:return isNaN(i)||1>i}return!1}function U(r,i,a,u,d,h,m){this.acceptsBooleans=i===2||i===3||i===4,this.attributeName=u,this.attributeNamespace=d,this.mustUseProperty=a,this.propertyName=r,this.type=i,this.sanitizeURL=h,this.removeEmptyString=m}var z={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(r){z[r]=new U(r,0,!1,r,null,!1,!1)}),[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(r){var i=r[0];z[i]=new U(i,1,!1,r[1],null,!1,!1)}),["contentEditable","draggable","spellCheck","value"].forEach(function(r){z[r]=new U(r,2,!1,r.toLowerCase(),null,!1,!1)}),["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(r){z[r]=new U(r,2,!1,r,null,!1,!1)}),"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(r){z[r]=new U(r,3,!1,r.toLowerCase(),null,!1,!1)}),["checked","multiple","muted","selected"].forEach(function(r){z[r]=new U(r,3,!0,r,null,!1,!1)}),["capture","download"].forEach(function(r){z[r]=new U(r,4,!1,r,null,!1,!1)}),["cols","rows","size","span"].forEach(function(r){z[r]=new U(r,6,!1,r,null,!1,!1)}),["rowSpan","start"].forEach(function(r){z[r]=new U(r,5,!1,r.toLowerCase(),null,!1,!1)});var fe=/[\-:]([a-z])/g;function ce(r){return r[1].toUpperCase()}"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(r){var i=r.replace(fe,ce);z[i]=new U(i,1,!1,r,null,!1,!1)}),"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(r){var i=r.replace(fe,ce);z[i]=new U(i,1,!1,r,"http://www.w3.org/1999/xlink",!1,!1)}),["xml:base","xml:lang","xml:space"].forEach(function(r){var i=r.replace(fe,ce);z[i]=new U(i,1,!1,r,"http://www.w3.org/XML/1998/namespace",!1,!1)}),["tabIndex","crossOrigin"].forEach(function(r){z[r]=new U(r,1,!1,r.toLowerCase(),null,!1,!1)}),z.xlinkHref=new U("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1),["src","href","action","formAction"].forEach(function(r){z[r]=new U(r,1,!1,r.toLowerCase(),null,!0,!0)});function ie(r,i,a,u){var d=z.hasOwnProperty(i)?z[i]:null;(d!==null?d.type!==0:u||!(2<i.length)||i[0]!=="o"&&i[0]!=="O"||i[1]!=="n"&&i[1]!=="N")&&(D(i,a,d,u)&&(a=null),u||d===null?w(i)&&(a===null?r.removeAttribute(i):r.setAttribute(i,""+a)):d.mustUseProperty?r[d.propertyName]=a===null?d.type===3?!1:"":a:(i=d.attributeName,u=d.attributeNamespace,a===null?r.removeAttribute(i):(d=d.type,a=d===3||d===4&&a===!0?"":""+a,u?r.setAttributeNS(u,i,a):r.setAttribute(i,a))))}var ee=t.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,Ue=Symbol.for("react.element"),Re=Symbol.for("react.portal"),ze=Symbol.for("react.fragment"),He=Symbol.for("react.strict_mode"),xt=Symbol.for("react.profiler"),Ht=Symbol.for("react.provider"),Er=Symbol.for("react.context"),on=Symbol.for("react.forward_ref"),Ct=Symbol.for("react.suspense"),Wt=Symbol.for("react.suspense_list"),an=Symbol.for("react.memo"),dt=Symbol.for("react.lazy"),xe=Symbol.for("react.offscreen"),L=Symbol.iterator;function G(r){return r===null||typeof r!="object"?null:(r=L&&r[L]||r["@@iterator"],typeof r=="function"?r:null)}var j=Object.assign,C;function P(r){if(C===void 0)try{throw Error()}catch(a){var i=a.stack.trim().match(/\n( *(at )?)/);C=i&&i[1]||""}return`
`+C+r}var X=!1;function re(r,i){if(!r||X)return"";X=!0;var a=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(i)if(i=function(){throw Error()},Object.defineProperty(i.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(i,[])}catch(T){var u=T}Reflect.construct(r,[],i)}else{try{i.call()}catch(T){u=T}r.call(i.prototype)}else{try{throw Error()}catch(T){u=T}r()}}catch(T){if(T&&u&&typeof T.stack=="string"){for(var d=T.stack.split(`
`),h=u.stack.split(`
`),m=d.length-1,_=h.length-1;1<=m&&0<=_&&d[m]!==h[_];)_--;for(;1<=m&&0<=_;m--,_--)if(d[m]!==h[_]){if(m!==1||_!==1)do if(m--,_--,0>_||d[m]!==h[_]){var k=`
`+d[m].replace(" at new "," at ");return r.displayName&&k.includes("<anonymous>")&&(k=k.replace("<anonymous>",r.displayName)),k}while(1<=m&&0<=_);break}}}finally{X=!1,Error.prepareStackTrace=a}return(r=r?r.displayName||r.name:"")?P(r):""}function oe(r){switch(r.tag){case 5:return P(r.type);case 16:return P("Lazy");case 13:return P("Suspense");case 19:return P("SuspenseList");case 0:case 2:case 15:return r=re(r.type,!1),r;case 11:return r=re(r.type.render,!1),r;case 1:return r=re(r.type,!0),r;default:return""}}function ae(r){if(r==null)return null;if(typeof r=="function")return r.displayName||r.name||null;if(typeof r=="string")return r;switch(r){case ze:return"Fragment";case Re:return"Portal";case xt:return"Profiler";case He:return"StrictMode";case Ct:return"Suspense";case Wt:return"SuspenseList"}if(typeof r=="object")switch(r.$$typeof){case Er:return(r.displayName||"Context")+".Consumer";case Ht:return(r._context.displayName||"Context")+".Provider";case on:var i=r.render;return r=r.displayName,r||(r=i.displayName||i.name||"",r=r!==""?"ForwardRef("+r+")":"ForwardRef"),r;case an:return i=r.displayName||null,i!==null?i:ae(r.type)||"Memo";case dt:i=r._payload,r=r._init;try{return ae(r(i))}catch{}}return null}function ye(r){var i=r.type;switch(r.tag){case 24:return"Cache";case 9:return(i.displayName||"Context")+".Consumer";case 10:return(i._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return r=i.render,r=r.displayName||r.name||"",i.displayName||(r!==""?"ForwardRef("+r+")":"ForwardRef");case 7:return"Fragment";case 5:return i;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return ae(i);case 8:return i===He?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof i=="function")return i.displayName||i.name||null;if(typeof i=="string")return i}return null}function pe(r){switch(typeof r){case"boolean":case"number":case"string":case"undefined":return r;case"object":return r;default:return""}}function Se(r){var i=r.type;return(r=r.nodeName)&&r.toLowerCase()==="input"&&(i==="checkbox"||i==="radio")}function St(r){var i=Se(r)?"checked":"value",a=Object.getOwnPropertyDescriptor(r.constructor.prototype,i),u=""+r[i];if(!r.hasOwnProperty(i)&&typeof a<"u"&&typeof a.get=="function"&&typeof a.set=="function"){var d=a.get,h=a.set;return Object.defineProperty(r,i,{configurable:!0,get:function(){return d.call(this)},set:function(m){u=""+m,h.call(this,m)}}),Object.defineProperty(r,i,{enumerable:a.enumerable}),{getValue:function(){return u},setValue:function(m){u=""+m},stopTracking:function(){r._valueTracker=null,delete r[i]}}}}function So(r){r._valueTracker||(r._valueTracker=St(r))}function tf(r){if(!r)return!1;var i=r._valueTracker;if(!i)return!0;var a=i.getValue(),u="";return r&&(u=Se(r)?r.checked?"true":"false":r.value),r=u,r!==a?(i.setValue(r),!0):!1}function Io(r){if(r=r||(typeof document<"u"?document:void 0),typeof r>"u")return null;try{return r.activeElement||r.body}catch{return r.body}}function $l(r,i){var a=i.checked;return j({},i,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:a??r._wrapperState.initialChecked})}function nf(r,i){var a=i.defaultValue==null?"":i.defaultValue,u=i.checked!=null?i.checked:i.defaultChecked;a=pe(i.value!=null?i.value:a),r._wrapperState={initialChecked:u,initialValue:a,controlled:i.type==="checkbox"||i.type==="radio"?i.checked!=null:i.value!=null}}function rf(r,i){i=i.checked,i!=null&&ie(r,"checked",i,!1)}function ql(r,i){rf(r,i);var a=pe(i.value),u=i.type;if(a!=null)u==="number"?(a===0&&r.value===""||r.value!=a)&&(r.value=""+a):r.value!==""+a&&(r.value=""+a);else if(u==="submit"||u==="reset"){r.removeAttribute("value");return}i.hasOwnProperty("value")?Kl(r,i.type,a):i.hasOwnProperty("defaultValue")&&Kl(r,i.type,pe(i.defaultValue)),i.checked==null&&i.defaultChecked!=null&&(r.defaultChecked=!!i.defaultChecked)}function sf(r,i,a){if(i.hasOwnProperty("value")||i.hasOwnProperty("defaultValue")){var u=i.type;if(!(u!=="submit"&&u!=="reset"||i.value!==void 0&&i.value!==null))return;i=""+r._wrapperState.initialValue,a||i===r.value||(r.value=i),r.defaultValue=i}a=r.name,a!==""&&(r.name=""),r.defaultChecked=!!r._wrapperState.initialChecked,a!==""&&(r.name=a)}function Kl(r,i,a){(i!=="number"||Io(r.ownerDocument)!==r)&&(a==null?r.defaultValue=""+r._wrapperState.initialValue:r.defaultValue!==""+a&&(r.defaultValue=""+a))}var Xi=Array.isArray;function si(r,i,a,u){if(r=r.options,i){i={};for(var d=0;d<a.length;d++)i["$"+a[d]]=!0;for(a=0;a<r.length;a++)d=i.hasOwnProperty("$"+r[a].value),r[a].selected!==d&&(r[a].selected=d),d&&u&&(r[a].defaultSelected=!0)}else{for(a=""+pe(a),i=null,d=0;d<r.length;d++){if(r[d].value===a){r[d].selected=!0,u&&(r[d].defaultSelected=!0);return}i!==null||r[d].disabled||(i=r[d])}i!==null&&(i.selected=!0)}}function Gl(r,i){if(i.dangerouslySetInnerHTML!=null)throw Error(n(91));return j({},i,{value:void 0,defaultValue:void 0,children:""+r._wrapperState.initialValue})}function of(r,i){var a=i.value;if(a==null){if(a=i.children,i=i.defaultValue,a!=null){if(i!=null)throw Error(n(92));if(Xi(a)){if(1<a.length)throw Error(n(93));a=a[0]}i=a}i==null&&(i=""),a=i}r._wrapperState={initialValue:pe(a)}}function af(r,i){var a=pe(i.value),u=pe(i.defaultValue);a!=null&&(a=""+a,a!==r.value&&(r.value=a),i.defaultValue==null&&r.defaultValue!==a&&(r.defaultValue=a)),u!=null&&(r.defaultValue=""+u)}function lf(r){var i=r.textContent;i===r._wrapperState.initialValue&&i!==""&&i!==null&&(r.value=i)}function uf(r){switch(r){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function Ql(r,i){return r==null||r==="http://www.w3.org/1999/xhtml"?uf(i):r==="http://www.w3.org/2000/svg"&&i==="foreignObject"?"http://www.w3.org/1999/xhtml":r}var To,cf=(function(r){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(i,a,u,d){MSApp.execUnsafeLocalFunction(function(){return r(i,a,u,d)})}:r})(function(r,i){if(r.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in r)r.innerHTML=i;else{for(To=To||document.createElement("div"),To.innerHTML="<svg>"+i.valueOf().toString()+"</svg>",i=To.firstChild;r.firstChild;)r.removeChild(r.firstChild);for(;i.firstChild;)r.appendChild(i.firstChild)}});function Ji(r,i){if(i){var a=r.firstChild;if(a&&a===r.lastChild&&a.nodeType===3){a.nodeValue=i;return}}r.textContent=i}var Zi={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},b1=["Webkit","ms","Moz","O"];Object.keys(Zi).forEach(function(r){b1.forEach(function(i){i=i+r.charAt(0).toUpperCase()+r.substring(1),Zi[i]=Zi[r]})});function df(r,i,a){return i==null||typeof i=="boolean"||i===""?"":a||typeof i!="number"||i===0||Zi.hasOwnProperty(r)&&Zi[r]?(""+i).trim():i+"px"}function hf(r,i){r=r.style;for(var a in i)if(i.hasOwnProperty(a)){var u=a.indexOf("--")===0,d=df(a,i[a],u);a==="float"&&(a="cssFloat"),u?r.setProperty(a,d):r[a]=d}}var D1=j({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});function Yl(r,i){if(i){if(D1[r]&&(i.children!=null||i.dangerouslySetInnerHTML!=null))throw Error(n(137,r));if(i.dangerouslySetInnerHTML!=null){if(i.children!=null)throw Error(n(60));if(typeof i.dangerouslySetInnerHTML!="object"||!("__html"in i.dangerouslySetInnerHTML))throw Error(n(61))}if(i.style!=null&&typeof i.style!="object")throw Error(n(62))}}function Xl(r,i){if(r.indexOf("-")===-1)return typeof i.is=="string";switch(r){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var Jl=null;function Zl(r){return r=r.target||r.srcElement||window,r.correspondingUseElement&&(r=r.correspondingUseElement),r.nodeType===3?r.parentNode:r}var eu=null,oi=null,ai=null;function ff(r){if(r=ks(r)){if(typeof eu!="function")throw Error(n(280));var i=r.stateNode;i&&(i=Qo(i),eu(r.stateNode,r.type,i))}}function pf(r){oi?ai?ai.push(r):ai=[r]:oi=r}function mf(){if(oi){var r=oi,i=ai;if(ai=oi=null,ff(r),i)for(r=0;r<i.length;r++)ff(i[r])}}function gf(r,i){return r(i)}function _f(){}var tu=!1;function yf(r,i,a){if(tu)return r(i,a);tu=!0;try{return gf(r,i,a)}finally{tu=!1,(oi!==null||ai!==null)&&(_f(),mf())}}function es(r,i){var a=r.stateNode;if(a===null)return null;var u=Qo(a);if(u===null)return null;a=u[i];e:switch(i){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(u=!u.disabled)||(r=r.type,u=!(r==="button"||r==="input"||r==="select"||r==="textarea")),r=!u;break e;default:r=!1}if(r)return null;if(a&&typeof a!="function")throw Error(n(231,i,typeof a));return a}var nu=!1;if(f)try{var ts={};Object.defineProperty(ts,"passive",{get:function(){nu=!0}}),window.addEventListener("test",ts,ts),window.removeEventListener("test",ts,ts)}catch{nu=!1}function L1(r,i,a,u,d,h,m,_,k){var T=Array.prototype.slice.call(arguments,3);try{i.apply(a,T)}catch(A){this.onError(A)}}var ns=!1,Ro=null,No=!1,ru=null,F1={onError:function(r){ns=!0,Ro=r}};function U1(r,i,a,u,d,h,m,_,k){ns=!1,Ro=null,L1.apply(F1,arguments)}function z1(r,i,a,u,d,h,m,_,k){if(U1.apply(this,arguments),ns){if(ns){var T=Ro;ns=!1,Ro=null}else throw Error(n(198));No||(No=!0,ru=T)}}function Cr(r){var i=r,a=r;if(r.alternate)for(;i.return;)i=i.return;else{r=i;do i=r,(i.flags&4098)!==0&&(a=i.return),r=i.return;while(r)}return i.tag===3?a:null}function vf(r){if(r.tag===13){var i=r.memoizedState;if(i===null&&(r=r.alternate,r!==null&&(i=r.memoizedState)),i!==null)return i.dehydrated}return null}function wf(r){if(Cr(r)!==r)throw Error(n(188))}function B1(r){var i=r.alternate;if(!i){if(i=Cr(r),i===null)throw Error(n(188));return i!==r?null:r}for(var a=r,u=i;;){var d=a.return;if(d===null)break;var h=d.alternate;if(h===null){if(u=d.return,u!==null){a=u;continue}break}if(d.child===h.child){for(h=d.child;h;){if(h===a)return wf(d),r;if(h===u)return wf(d),i;h=h.sibling}throw Error(n(188))}if(a.return!==u.return)a=d,u=h;else{for(var m=!1,_=d.child;_;){if(_===a){m=!0,a=d,u=h;break}if(_===u){m=!0,u=d,a=h;break}_=_.sibling}if(!m){for(_=h.child;_;){if(_===a){m=!0,a=h,u=d;break}if(_===u){m=!0,u=h,a=d;break}_=_.sibling}if(!m)throw Error(n(189))}}if(a.alternate!==u)throw Error(n(190))}if(a.tag!==3)throw Error(n(188));return a.stateNode.current===a?r:i}function kf(r){return r=B1(r),r!==null?Ef(r):null}function Ef(r){if(r.tag===5||r.tag===6)return r;for(r=r.child;r!==null;){var i=Ef(r);if(i!==null)return i;r=r.sibling}return null}var Cf=e.unstable_scheduleCallback,Sf=e.unstable_cancelCallback,j1=e.unstable_shouldYield,V1=e.unstable_requestPaint,De=e.unstable_now,H1=e.unstable_getCurrentPriorityLevel,iu=e.unstable_ImmediatePriority,If=e.unstable_UserBlockingPriority,Po=e.unstable_NormalPriority,W1=e.unstable_LowPriority,Tf=e.unstable_IdlePriority,Ao=null,ln=null;function $1(r){if(ln&&typeof ln.onCommitFiberRoot=="function")try{ln.onCommitFiberRoot(Ao,r,void 0,(r.current.flags&128)===128)}catch{}}var $t=Math.clz32?Math.clz32:G1,q1=Math.log,K1=Math.LN2;function G1(r){return r>>>=0,r===0?32:31-(q1(r)/K1|0)|0}var xo=64,Oo=4194304;function rs(r){switch(r&-r){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return r&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return r&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return r}}function Mo(r,i){var a=r.pendingLanes;if(a===0)return 0;var u=0,d=r.suspendedLanes,h=r.pingedLanes,m=a&268435455;if(m!==0){var _=m&~d;_!==0?u=rs(_):(h&=m,h!==0&&(u=rs(h)))}else m=a&~d,m!==0?u=rs(m):h!==0&&(u=rs(h));if(u===0)return 0;if(i!==0&&i!==u&&(i&d)===0&&(d=u&-u,h=i&-i,d>=h||d===16&&(h&4194240)!==0))return i;if((u&4)!==0&&(u|=a&16),i=r.entangledLanes,i!==0)for(r=r.entanglements,i&=u;0<i;)a=31-$t(i),d=1<<a,u|=r[a],i&=~d;return u}function Q1(r,i){switch(r){case 1:case 2:case 4:return i+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return i+5e3;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function Y1(r,i){for(var a=r.suspendedLanes,u=r.pingedLanes,d=r.expirationTimes,h=r.pendingLanes;0<h;){var m=31-$t(h),_=1<<m,k=d[m];k===-1?((_&a)===0||(_&u)!==0)&&(d[m]=Q1(_,i)):k<=i&&(r.expiredLanes|=_),h&=~_}}function su(r){return r=r.pendingLanes&-1073741825,r!==0?r:r&1073741824?1073741824:0}function Rf(){var r=xo;return xo<<=1,(xo&4194240)===0&&(xo=64),r}function ou(r){for(var i=[],a=0;31>a;a++)i.push(r);return i}function is(r,i,a){r.pendingLanes|=i,i!==536870912&&(r.suspendedLanes=0,r.pingedLanes=0),r=r.eventTimes,i=31-$t(i),r[i]=a}function X1(r,i){var a=r.pendingLanes&~i;r.pendingLanes=i,r.suspendedLanes=0,r.pingedLanes=0,r.expiredLanes&=i,r.mutableReadLanes&=i,r.entangledLanes&=i,i=r.entanglements;var u=r.eventTimes;for(r=r.expirationTimes;0<a;){var d=31-$t(a),h=1<<d;i[d]=0,u[d]=-1,r[d]=-1,a&=~h}}function au(r,i){var a=r.entangledLanes|=i;for(r=r.entanglements;a;){var u=31-$t(a),d=1<<u;d&i|r[u]&i&&(r[u]|=i),a&=~d}}var me=0;function Nf(r){return r&=-r,1<r?4<r?(r&268435455)!==0?16:536870912:4:1}var Pf,lu,Af,xf,Of,uu=!1,bo=[],Fn=null,Un=null,zn=null,ss=new Map,os=new Map,Bn=[],J1="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");function Mf(r,i){switch(r){case"focusin":case"focusout":Fn=null;break;case"dragenter":case"dragleave":Un=null;break;case"mouseover":case"mouseout":zn=null;break;case"pointerover":case"pointerout":ss.delete(i.pointerId);break;case"gotpointercapture":case"lostpointercapture":os.delete(i.pointerId)}}function as(r,i,a,u,d,h){return r===null||r.nativeEvent!==h?(r={blockedOn:i,domEventName:a,eventSystemFlags:u,nativeEvent:h,targetContainers:[d]},i!==null&&(i=ks(i),i!==null&&lu(i)),r):(r.eventSystemFlags|=u,i=r.targetContainers,d!==null&&i.indexOf(d)===-1&&i.push(d),r)}function Z1(r,i,a,u,d){switch(i){case"focusin":return Fn=as(Fn,r,i,a,u,d),!0;case"dragenter":return Un=as(Un,r,i,a,u,d),!0;case"mouseover":return zn=as(zn,r,i,a,u,d),!0;case"pointerover":var h=d.pointerId;return ss.set(h,as(ss.get(h)||null,r,i,a,u,d)),!0;case"gotpointercapture":return h=d.pointerId,os.set(h,as(os.get(h)||null,r,i,a,u,d)),!0}return!1}function bf(r){var i=Sr(r.target);if(i!==null){var a=Cr(i);if(a!==null){if(i=a.tag,i===13){if(i=vf(a),i!==null){r.blockedOn=i,Of(r.priority,function(){Af(a)});return}}else if(i===3&&a.stateNode.current.memoizedState.isDehydrated){r.blockedOn=a.tag===3?a.stateNode.containerInfo:null;return}}}r.blockedOn=null}function Do(r){if(r.blockedOn!==null)return!1;for(var i=r.targetContainers;0<i.length;){var a=du(r.domEventName,r.eventSystemFlags,i[0],r.nativeEvent);if(a===null){a=r.nativeEvent;var u=new a.constructor(a.type,a);Jl=u,a.target.dispatchEvent(u),Jl=null}else return i=ks(a),i!==null&&lu(i),r.blockedOn=a,!1;i.shift()}return!0}function Df(r,i,a){Do(r)&&a.delete(i)}function e0(){uu=!1,Fn!==null&&Do(Fn)&&(Fn=null),Un!==null&&Do(Un)&&(Un=null),zn!==null&&Do(zn)&&(zn=null),ss.forEach(Df),os.forEach(Df)}function ls(r,i){r.blockedOn===i&&(r.blockedOn=null,uu||(uu=!0,e.unstable_scheduleCallback(e.unstable_NormalPriority,e0)))}function us(r){function i(d){return ls(d,r)}if(0<bo.length){ls(bo[0],r);for(var a=1;a<bo.length;a++){var u=bo[a];u.blockedOn===r&&(u.blockedOn=null)}}for(Fn!==null&&ls(Fn,r),Un!==null&&ls(Un,r),zn!==null&&ls(zn,r),ss.forEach(i),os.forEach(i),a=0;a<Bn.length;a++)u=Bn[a],u.blockedOn===r&&(u.blockedOn=null);for(;0<Bn.length&&(a=Bn[0],a.blockedOn===null);)bf(a),a.blockedOn===null&&Bn.shift()}var li=ee.ReactCurrentBatchConfig,Lo=!0;function t0(r,i,a,u){var d=me,h=li.transition;li.transition=null;try{me=1,cu(r,i,a,u)}finally{me=d,li.transition=h}}function n0(r,i,a,u){var d=me,h=li.transition;li.transition=null;try{me=4,cu(r,i,a,u)}finally{me=d,li.transition=h}}function cu(r,i,a,u){if(Lo){var d=du(r,i,a,u);if(d===null)Nu(r,i,u,Fo,a),Mf(r,u);else if(Z1(d,r,i,a,u))u.stopPropagation();else if(Mf(r,u),i&4&&-1<J1.indexOf(r)){for(;d!==null;){var h=ks(d);if(h!==null&&Pf(h),h=du(r,i,a,u),h===null&&Nu(r,i,u,Fo,a),h===d)break;d=h}d!==null&&u.stopPropagation()}else Nu(r,i,u,null,a)}}var Fo=null;function du(r,i,a,u){if(Fo=null,r=Zl(u),r=Sr(r),r!==null)if(i=Cr(r),i===null)r=null;else if(a=i.tag,a===13){if(r=vf(i),r!==null)return r;r=null}else if(a===3){if(i.stateNode.current.memoizedState.isDehydrated)return i.tag===3?i.stateNode.containerInfo:null;r=null}else i!==r&&(r=null);return Fo=r,null}function Lf(r){switch(r){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(H1()){case iu:return 1;case If:return 4;case Po:case W1:return 16;case Tf:return 536870912;default:return 16}default:return 16}}var jn=null,hu=null,Uo=null;function Ff(){if(Uo)return Uo;var r,i=hu,a=i.length,u,d="value"in jn?jn.value:jn.textContent,h=d.length;for(r=0;r<a&&i[r]===d[r];r++);var m=a-r;for(u=1;u<=m&&i[a-u]===d[h-u];u++);return Uo=d.slice(r,1<u?1-u:void 0)}function zo(r){var i=r.keyCode;return"charCode"in r?(r=r.charCode,r===0&&i===13&&(r=13)):r=i,r===10&&(r=13),32<=r||r===13?r:0}function Bo(){return!0}function Uf(){return!1}function It(r){function i(a,u,d,h,m){this._reactName=a,this._targetInst=d,this.type=u,this.nativeEvent=h,this.target=m,this.currentTarget=null;for(var _ in r)r.hasOwnProperty(_)&&(a=r[_],this[_]=a?a(h):h[_]);return this.isDefaultPrevented=(h.defaultPrevented!=null?h.defaultPrevented:h.returnValue===!1)?Bo:Uf,this.isPropagationStopped=Uf,this}return j(i.prototype,{preventDefault:function(){this.defaultPrevented=!0;var a=this.nativeEvent;a&&(a.preventDefault?a.preventDefault():typeof a.returnValue!="unknown"&&(a.returnValue=!1),this.isDefaultPrevented=Bo)},stopPropagation:function(){var a=this.nativeEvent;a&&(a.stopPropagation?a.stopPropagation():typeof a.cancelBubble!="unknown"&&(a.cancelBubble=!0),this.isPropagationStopped=Bo)},persist:function(){},isPersistent:Bo}),i}var ui={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(r){return r.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},fu=It(ui),cs=j({},ui,{view:0,detail:0}),r0=It(cs),pu,mu,ds,jo=j({},cs,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:_u,button:0,buttons:0,relatedTarget:function(r){return r.relatedTarget===void 0?r.fromElement===r.srcElement?r.toElement:r.fromElement:r.relatedTarget},movementX:function(r){return"movementX"in r?r.movementX:(r!==ds&&(ds&&r.type==="mousemove"?(pu=r.screenX-ds.screenX,mu=r.screenY-ds.screenY):mu=pu=0,ds=r),pu)},movementY:function(r){return"movementY"in r?r.movementY:mu}}),zf=It(jo),i0=j({},jo,{dataTransfer:0}),s0=It(i0),o0=j({},cs,{relatedTarget:0}),gu=It(o0),a0=j({},ui,{animationName:0,elapsedTime:0,pseudoElement:0}),l0=It(a0),u0=j({},ui,{clipboardData:function(r){return"clipboardData"in r?r.clipboardData:window.clipboardData}}),c0=It(u0),d0=j({},ui,{data:0}),Bf=It(d0),h0={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},f0={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},p0={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function m0(r){var i=this.nativeEvent;return i.getModifierState?i.getModifierState(r):(r=p0[r])?!!i[r]:!1}function _u(){return m0}var g0=j({},cs,{key:function(r){if(r.key){var i=h0[r.key]||r.key;if(i!=="Unidentified")return i}return r.type==="keypress"?(r=zo(r),r===13?"Enter":String.fromCharCode(r)):r.type==="keydown"||r.type==="keyup"?f0[r.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:_u,charCode:function(r){return r.type==="keypress"?zo(r):0},keyCode:function(r){return r.type==="keydown"||r.type==="keyup"?r.keyCode:0},which:function(r){return r.type==="keypress"?zo(r):r.type==="keydown"||r.type==="keyup"?r.keyCode:0}}),_0=It(g0),y0=j({},jo,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),jf=It(y0),v0=j({},cs,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:_u}),w0=It(v0),k0=j({},ui,{propertyName:0,elapsedTime:0,pseudoElement:0}),E0=It(k0),C0=j({},jo,{deltaX:function(r){return"deltaX"in r?r.deltaX:"wheelDeltaX"in r?-r.wheelDeltaX:0},deltaY:function(r){return"deltaY"in r?r.deltaY:"wheelDeltaY"in r?-r.wheelDeltaY:"wheelDelta"in r?-r.wheelDelta:0},deltaZ:0,deltaMode:0}),S0=It(C0),I0=[9,13,27,32],yu=f&&"CompositionEvent"in window,hs=null;f&&"documentMode"in document&&(hs=document.documentMode);var T0=f&&"TextEvent"in window&&!hs,Vf=f&&(!yu||hs&&8<hs&&11>=hs),Hf=" ",Wf=!1;function $f(r,i){switch(r){case"keyup":return I0.indexOf(i.keyCode)!==-1;case"keydown":return i.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function qf(r){return r=r.detail,typeof r=="object"&&"data"in r?r.data:null}var ci=!1;function R0(r,i){switch(r){case"compositionend":return qf(i);case"keypress":return i.which!==32?null:(Wf=!0,Hf);case"textInput":return r=i.data,r===Hf&&Wf?null:r;default:return null}}function N0(r,i){if(ci)return r==="compositionend"||!yu&&$f(r,i)?(r=Ff(),Uo=hu=jn=null,ci=!1,r):null;switch(r){case"paste":return null;case"keypress":if(!(i.ctrlKey||i.altKey||i.metaKey)||i.ctrlKey&&i.altKey){if(i.char&&1<i.char.length)return i.char;if(i.which)return String.fromCharCode(i.which)}return null;case"compositionend":return Vf&&i.locale!=="ko"?null:i.data;default:return null}}var P0={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function Kf(r){var i=r&&r.nodeName&&r.nodeName.toLowerCase();return i==="input"?!!P0[r.type]:i==="textarea"}function Gf(r,i,a,u){pf(u),i=qo(i,"onChange"),0<i.length&&(a=new fu("onChange","change",null,a,u),r.push({event:a,listeners:i}))}var fs=null,ps=null;function A0(r){hp(r,0)}function Vo(r){var i=mi(r);if(tf(i))return r}function x0(r,i){if(r==="change")return i}var Qf=!1;if(f){var vu;if(f){var wu="oninput"in document;if(!wu){var Yf=document.createElement("div");Yf.setAttribute("oninput","return;"),wu=typeof Yf.oninput=="function"}vu=wu}else vu=!1;Qf=vu&&(!document.documentMode||9<document.documentMode)}function Xf(){fs&&(fs.detachEvent("onpropertychange",Jf),ps=fs=null)}function Jf(r){if(r.propertyName==="value"&&Vo(ps)){var i=[];Gf(i,ps,r,Zl(r)),yf(A0,i)}}function O0(r,i,a){r==="focusin"?(Xf(),fs=i,ps=a,fs.attachEvent("onpropertychange",Jf)):r==="focusout"&&Xf()}function M0(r){if(r==="selectionchange"||r==="keyup"||r==="keydown")return Vo(ps)}function b0(r,i){if(r==="click")return Vo(i)}function D0(r,i){if(r==="input"||r==="change")return Vo(i)}function L0(r,i){return r===i&&(r!==0||1/r===1/i)||r!==r&&i!==i}var qt=typeof Object.is=="function"?Object.is:L0;function ms(r,i){if(qt(r,i))return!0;if(typeof r!="object"||r===null||typeof i!="object"||i===null)return!1;var a=Object.keys(r),u=Object.keys(i);if(a.length!==u.length)return!1;for(u=0;u<a.length;u++){var d=a[u];if(!p.call(i,d)||!qt(r[d],i[d]))return!1}return!0}function Zf(r){for(;r&&r.firstChild;)r=r.firstChild;return r}function ep(r,i){var a=Zf(r);r=0;for(var u;a;){if(a.nodeType===3){if(u=r+a.textContent.length,r<=i&&u>=i)return{node:a,offset:i-r};r=u}e:{for(;a;){if(a.nextSibling){a=a.nextSibling;break e}a=a.parentNode}a=void 0}a=Zf(a)}}function tp(r,i){return r&&i?r===i?!0:r&&r.nodeType===3?!1:i&&i.nodeType===3?tp(r,i.parentNode):"contains"in r?r.contains(i):r.compareDocumentPosition?!!(r.compareDocumentPosition(i)&16):!1:!1}function np(){for(var r=window,i=Io();i instanceof r.HTMLIFrameElement;){try{var a=typeof i.contentWindow.location.href=="string"}catch{a=!1}if(a)r=i.contentWindow;else break;i=Io(r.document)}return i}function ku(r){var i=r&&r.nodeName&&r.nodeName.toLowerCase();return i&&(i==="input"&&(r.type==="text"||r.type==="search"||r.type==="tel"||r.type==="url"||r.type==="password")||i==="textarea"||r.contentEditable==="true")}function F0(r){var i=np(),a=r.focusedElem,u=r.selectionRange;if(i!==a&&a&&a.ownerDocument&&tp(a.ownerDocument.documentElement,a)){if(u!==null&&ku(a)){if(i=u.start,r=u.end,r===void 0&&(r=i),"selectionStart"in a)a.selectionStart=i,a.selectionEnd=Math.min(r,a.value.length);else if(r=(i=a.ownerDocument||document)&&i.defaultView||window,r.getSelection){r=r.getSelection();var d=a.textContent.length,h=Math.min(u.start,d);u=u.end===void 0?h:Math.min(u.end,d),!r.extend&&h>u&&(d=u,u=h,h=d),d=ep(a,h);var m=ep(a,u);d&&m&&(r.rangeCount!==1||r.anchorNode!==d.node||r.anchorOffset!==d.offset||r.focusNode!==m.node||r.focusOffset!==m.offset)&&(i=i.createRange(),i.setStart(d.node,d.offset),r.removeAllRanges(),h>u?(r.addRange(i),r.extend(m.node,m.offset)):(i.setEnd(m.node,m.offset),r.addRange(i)))}}for(i=[],r=a;r=r.parentNode;)r.nodeType===1&&i.push({element:r,left:r.scrollLeft,top:r.scrollTop});for(typeof a.focus=="function"&&a.focus(),a=0;a<i.length;a++)r=i[a],r.element.scrollLeft=r.left,r.element.scrollTop=r.top}}var U0=f&&"documentMode"in document&&11>=document.documentMode,di=null,Eu=null,gs=null,Cu=!1;function rp(r,i,a){var u=a.window===a?a.document:a.nodeType===9?a:a.ownerDocument;Cu||di==null||di!==Io(u)||(u=di,"selectionStart"in u&&ku(u)?u={start:u.selectionStart,end:u.selectionEnd}:(u=(u.ownerDocument&&u.ownerDocument.defaultView||window).getSelection(),u={anchorNode:u.anchorNode,anchorOffset:u.anchorOffset,focusNode:u.focusNode,focusOffset:u.focusOffset}),gs&&ms(gs,u)||(gs=u,u=qo(Eu,"onSelect"),0<u.length&&(i=new fu("onSelect","select",null,i,a),r.push({event:i,listeners:u}),i.target=di)))}function Ho(r,i){var a={};return a[r.toLowerCase()]=i.toLowerCase(),a["Webkit"+r]="webkit"+i,a["Moz"+r]="moz"+i,a}var hi={animationend:Ho("Animation","AnimationEnd"),animationiteration:Ho("Animation","AnimationIteration"),animationstart:Ho("Animation","AnimationStart"),transitionend:Ho("Transition","TransitionEnd")},Su={},ip={};f&&(ip=document.createElement("div").style,"AnimationEvent"in window||(delete hi.animationend.animation,delete hi.animationiteration.animation,delete hi.animationstart.animation),"TransitionEvent"in window||delete hi.transitionend.transition);function Wo(r){if(Su[r])return Su[r];if(!hi[r])return r;var i=hi[r],a;for(a in i)if(i.hasOwnProperty(a)&&a in ip)return Su[r]=i[a];return r}var sp=Wo("animationend"),op=Wo("animationiteration"),ap=Wo("animationstart"),lp=Wo("transitionend"),up=new Map,cp="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");function Vn(r,i){up.set(r,i),l(i,[r])}for(var Iu=0;Iu<cp.length;Iu++){var Tu=cp[Iu],z0=Tu.toLowerCase(),B0=Tu[0].toUpperCase()+Tu.slice(1);Vn(z0,"on"+B0)}Vn(sp,"onAnimationEnd"),Vn(op,"onAnimationIteration"),Vn(ap,"onAnimationStart"),Vn("dblclick","onDoubleClick"),Vn("focusin","onFocus"),Vn("focusout","onBlur"),Vn(lp,"onTransitionEnd"),c("onMouseEnter",["mouseout","mouseover"]),c("onMouseLeave",["mouseout","mouseover"]),c("onPointerEnter",["pointerout","pointerover"]),c("onPointerLeave",["pointerout","pointerover"]),l("onChange","change click focusin focusout input keydown keyup selectionchange".split(" ")),l("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")),l("onBeforeInput",["compositionend","keypress","textInput","paste"]),l("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" ")),l("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" ")),l("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var _s="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),j0=new Set("cancel close invalid load scroll toggle".split(" ").concat(_s));function dp(r,i,a){var u=r.type||"unknown-event";r.currentTarget=a,z1(u,i,void 0,r),r.currentTarget=null}function hp(r,i){i=(i&4)!==0;for(var a=0;a<r.length;a++){var u=r[a],d=u.event;u=u.listeners;e:{var h=void 0;if(i)for(var m=u.length-1;0<=m;m--){var _=u[m],k=_.instance,T=_.currentTarget;if(_=_.listener,k!==h&&d.isPropagationStopped())break e;dp(d,_,T),h=k}else for(m=0;m<u.length;m++){if(_=u[m],k=_.instance,T=_.currentTarget,_=_.listener,k!==h&&d.isPropagationStopped())break e;dp(d,_,T),h=k}}}if(No)throw r=ru,No=!1,ru=null,r}function Ee(r,i){var a=i[bu];a===void 0&&(a=i[bu]=new Set);var u=r+"__bubble";a.has(u)||(fp(i,r,2,!1),a.add(u))}function Ru(r,i,a){var u=0;i&&(u|=4),fp(a,r,u,i)}var $o="_reactListening"+Math.random().toString(36).slice(2);function ys(r){if(!r[$o]){r[$o]=!0,s.forEach(function(a){a!=="selectionchange"&&(j0.has(a)||Ru(a,!1,r),Ru(a,!0,r))});var i=r.nodeType===9?r:r.ownerDocument;i===null||i[$o]||(i[$o]=!0,Ru("selectionchange",!1,i))}}function fp(r,i,a,u){switch(Lf(i)){case 1:var d=t0;break;case 4:d=n0;break;default:d=cu}a=d.bind(null,i,a,r),d=void 0,!nu||i!=="touchstart"&&i!=="touchmove"&&i!=="wheel"||(d=!0),u?d!==void 0?r.addEventListener(i,a,{capture:!0,passive:d}):r.addEventListener(i,a,!0):d!==void 0?r.addEventListener(i,a,{passive:d}):r.addEventListener(i,a,!1)}function Nu(r,i,a,u,d){var h=u;if((i&1)===0&&(i&2)===0&&u!==null)e:for(;;){if(u===null)return;var m=u.tag;if(m===3||m===4){var _=u.stateNode.containerInfo;if(_===d||_.nodeType===8&&_.parentNode===d)break;if(m===4)for(m=u.return;m!==null;){var k=m.tag;if((k===3||k===4)&&(k=m.stateNode.containerInfo,k===d||k.nodeType===8&&k.parentNode===d))return;m=m.return}for(;_!==null;){if(m=Sr(_),m===null)return;if(k=m.tag,k===5||k===6){u=h=m;continue e}_=_.parentNode}}u=u.return}yf(function(){var T=h,A=Zl(a),O=[];e:{var N=up.get(r);if(N!==void 0){var F=fu,V=r;switch(r){case"keypress":if(zo(a)===0)break e;case"keydown":case"keyup":F=_0;break;case"focusin":V="focus",F=gu;break;case"focusout":V="blur",F=gu;break;case"beforeblur":case"afterblur":F=gu;break;case"click":if(a.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":F=zf;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":F=s0;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":F=w0;break;case sp:case op:case ap:F=l0;break;case lp:F=E0;break;case"scroll":F=r0;break;case"wheel":F=S0;break;case"copy":case"cut":case"paste":F=c0;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":F=jf}var H=(i&4)!==0,Le=!H&&r==="scroll",S=H?N!==null?N+"Capture":null:N;H=[];for(var E=T,I;E!==null;){I=E;var b=I.stateNode;if(I.tag===5&&b!==null&&(I=b,S!==null&&(b=es(E,S),b!=null&&H.push(vs(E,b,I)))),Le)break;E=E.return}0<H.length&&(N=new F(N,V,null,a,A),O.push({event:N,listeners:H}))}}if((i&7)===0){e:{if(N=r==="mouseover"||r==="pointerover",F=r==="mouseout"||r==="pointerout",N&&a!==Jl&&(V=a.relatedTarget||a.fromElement)&&(Sr(V)||V[wn]))break e;if((F||N)&&(N=A.window===A?A:(N=A.ownerDocument)?N.defaultView||N.parentWindow:window,F?(V=a.relatedTarget||a.toElement,F=T,V=V?Sr(V):null,V!==null&&(Le=Cr(V),V!==Le||V.tag!==5&&V.tag!==6)&&(V=null)):(F=null,V=T),F!==V)){if(H=zf,b="onMouseLeave",S="onMouseEnter",E="mouse",(r==="pointerout"||r==="pointerover")&&(H=jf,b="onPointerLeave",S="onPointerEnter",E="pointer"),Le=F==null?N:mi(F),I=V==null?N:mi(V),N=new H(b,E+"leave",F,a,A),N.target=Le,N.relatedTarget=I,b=null,Sr(A)===T&&(H=new H(S,E+"enter",V,a,A),H.target=I,H.relatedTarget=Le,b=H),Le=b,F&&V)t:{for(H=F,S=V,E=0,I=H;I;I=fi(I))E++;for(I=0,b=S;b;b=fi(b))I++;for(;0<E-I;)H=fi(H),E--;for(;0<I-E;)S=fi(S),I--;for(;E--;){if(H===S||S!==null&&H===S.alternate)break t;H=fi(H),S=fi(S)}H=null}else H=null;F!==null&&pp(O,N,F,H,!1),V!==null&&Le!==null&&pp(O,Le,V,H,!0)}}e:{if(N=T?mi(T):window,F=N.nodeName&&N.nodeName.toLowerCase(),F==="select"||F==="input"&&N.type==="file")var W=x0;else if(Kf(N))if(Qf)W=D0;else{W=M0;var $=O0}else(F=N.nodeName)&&F.toLowerCase()==="input"&&(N.type==="checkbox"||N.type==="radio")&&(W=b0);if(W&&(W=W(r,T))){Gf(O,W,a,A);break e}$&&$(r,N,T),r==="focusout"&&($=N._wrapperState)&&$.controlled&&N.type==="number"&&Kl(N,"number",N.value)}switch($=T?mi(T):window,r){case"focusin":(Kf($)||$.contentEditable==="true")&&(di=$,Eu=T,gs=null);break;case"focusout":gs=Eu=di=null;break;case"mousedown":Cu=!0;break;case"contextmenu":case"mouseup":case"dragend":Cu=!1,rp(O,a,A);break;case"selectionchange":if(U0)break;case"keydown":case"keyup":rp(O,a,A)}var q;if(yu)e:{switch(r){case"compositionstart":var Q="onCompositionStart";break e;case"compositionend":Q="onCompositionEnd";break e;case"compositionupdate":Q="onCompositionUpdate";break e}Q=void 0}else ci?$f(r,a)&&(Q="onCompositionEnd"):r==="keydown"&&a.keyCode===229&&(Q="onCompositionStart");Q&&(Vf&&a.locale!=="ko"&&(ci||Q!=="onCompositionStart"?Q==="onCompositionEnd"&&ci&&(q=Ff()):(jn=A,hu="value"in jn?jn.value:jn.textContent,ci=!0)),$=qo(T,Q),0<$.length&&(Q=new Bf(Q,r,null,a,A),O.push({event:Q,listeners:$}),q?Q.data=q:(q=qf(a),q!==null&&(Q.data=q)))),(q=T0?R0(r,a):N0(r,a))&&(T=qo(T,"onBeforeInput"),0<T.length&&(A=new Bf("onBeforeInput","beforeinput",null,a,A),O.push({event:A,listeners:T}),A.data=q))}hp(O,i)})}function vs(r,i,a){return{instance:r,listener:i,currentTarget:a}}function qo(r,i){for(var a=i+"Capture",u=[];r!==null;){var d=r,h=d.stateNode;d.tag===5&&h!==null&&(d=h,h=es(r,a),h!=null&&u.unshift(vs(r,h,d)),h=es(r,i),h!=null&&u.push(vs(r,h,d))),r=r.return}return u}function fi(r){if(r===null)return null;do r=r.return;while(r&&r.tag!==5);return r||null}function pp(r,i,a,u,d){for(var h=i._reactName,m=[];a!==null&&a!==u;){var _=a,k=_.alternate,T=_.stateNode;if(k!==null&&k===u)break;_.tag===5&&T!==null&&(_=T,d?(k=es(a,h),k!=null&&m.unshift(vs(a,k,_))):d||(k=es(a,h),k!=null&&m.push(vs(a,k,_)))),a=a.return}m.length!==0&&r.push({event:i,listeners:m})}var V0=/\r\n?/g,H0=/\u0000|\uFFFD/g;function mp(r){return(typeof r=="string"?r:""+r).replace(V0,`
`).replace(H0,"")}function Ko(r,i,a){if(i=mp(i),mp(r)!==i&&a)throw Error(n(425))}function Go(){}var Pu=null,Au=null;function xu(r,i){return r==="textarea"||r==="noscript"||typeof i.children=="string"||typeof i.children=="number"||typeof i.dangerouslySetInnerHTML=="object"&&i.dangerouslySetInnerHTML!==null&&i.dangerouslySetInnerHTML.__html!=null}var Ou=typeof setTimeout=="function"?setTimeout:void 0,W0=typeof clearTimeout=="function"?clearTimeout:void 0,gp=typeof Promise=="function"?Promise:void 0,$0=typeof queueMicrotask=="function"?queueMicrotask:typeof gp<"u"?function(r){return gp.resolve(null).then(r).catch(q0)}:Ou;function q0(r){setTimeout(function(){throw r})}function Mu(r,i){var a=i,u=0;do{var d=a.nextSibling;if(r.removeChild(a),d&&d.nodeType===8)if(a=d.data,a==="/$"){if(u===0){r.removeChild(d),us(i);return}u--}else a!=="$"&&a!=="$?"&&a!=="$!"||u++;a=d}while(a);us(i)}function Hn(r){for(;r!=null;r=r.nextSibling){var i=r.nodeType;if(i===1||i===3)break;if(i===8){if(i=r.data,i==="$"||i==="$!"||i==="$?")break;if(i==="/$")return null}}return r}function _p(r){r=r.previousSibling;for(var i=0;r;){if(r.nodeType===8){var a=r.data;if(a==="$"||a==="$!"||a==="$?"){if(i===0)return r;i--}else a==="/$"&&i++}r=r.previousSibling}return null}var pi=Math.random().toString(36).slice(2),un="__reactFiber$"+pi,ws="__reactProps$"+pi,wn="__reactContainer$"+pi,bu="__reactEvents$"+pi,K0="__reactListeners$"+pi,G0="__reactHandles$"+pi;function Sr(r){var i=r[un];if(i)return i;for(var a=r.parentNode;a;){if(i=a[wn]||a[un]){if(a=i.alternate,i.child!==null||a!==null&&a.child!==null)for(r=_p(r);r!==null;){if(a=r[un])return a;r=_p(r)}return i}r=a,a=r.parentNode}return null}function ks(r){return r=r[un]||r[wn],!r||r.tag!==5&&r.tag!==6&&r.tag!==13&&r.tag!==3?null:r}function mi(r){if(r.tag===5||r.tag===6)return r.stateNode;throw Error(n(33))}function Qo(r){return r[ws]||null}var Du=[],gi=-1;function Wn(r){return{current:r}}function Ce(r){0>gi||(r.current=Du[gi],Du[gi]=null,gi--)}function ve(r,i){gi++,Du[gi]=r.current,r.current=i}var $n={},Ze=Wn($n),ht=Wn(!1),Ir=$n;function _i(r,i){var a=r.type.contextTypes;if(!a)return $n;var u=r.stateNode;if(u&&u.__reactInternalMemoizedUnmaskedChildContext===i)return u.__reactInternalMemoizedMaskedChildContext;var d={},h;for(h in a)d[h]=i[h];return u&&(r=r.stateNode,r.__reactInternalMemoizedUnmaskedChildContext=i,r.__reactInternalMemoizedMaskedChildContext=d),d}function ft(r){return r=r.childContextTypes,r!=null}function Yo(){Ce(ht),Ce(Ze)}function yp(r,i,a){if(Ze.current!==$n)throw Error(n(168));ve(Ze,i),ve(ht,a)}function vp(r,i,a){var u=r.stateNode;if(i=i.childContextTypes,typeof u.getChildContext!="function")return a;u=u.getChildContext();for(var d in u)if(!(d in i))throw Error(n(108,ye(r)||"Unknown",d));return j({},a,u)}function Xo(r){return r=(r=r.stateNode)&&r.__reactInternalMemoizedMergedChildContext||$n,Ir=Ze.current,ve(Ze,r),ve(ht,ht.current),!0}function wp(r,i,a){var u=r.stateNode;if(!u)throw Error(n(169));a?(r=vp(r,i,Ir),u.__reactInternalMemoizedMergedChildContext=r,Ce(ht),Ce(Ze),ve(Ze,r)):Ce(ht),ve(ht,a)}var kn=null,Jo=!1,Lu=!1;function kp(r){kn===null?kn=[r]:kn.push(r)}function Q0(r){Jo=!0,kp(r)}function qn(){if(!Lu&&kn!==null){Lu=!0;var r=0,i=me;try{var a=kn;for(me=1;r<a.length;r++){var u=a[r];do u=u(!0);while(u!==null)}kn=null,Jo=!1}catch(d){throw kn!==null&&(kn=kn.slice(r+1)),Cf(iu,qn),d}finally{me=i,Lu=!1}}return null}var yi=[],vi=0,Zo=null,ea=0,Ot=[],Mt=0,Tr=null,En=1,Cn="";function Rr(r,i){yi[vi++]=ea,yi[vi++]=Zo,Zo=r,ea=i}function Ep(r,i,a){Ot[Mt++]=En,Ot[Mt++]=Cn,Ot[Mt++]=Tr,Tr=r;var u=En;r=Cn;var d=32-$t(u)-1;u&=~(1<<d),a+=1;var h=32-$t(i)+d;if(30<h){var m=d-d%5;h=(u&(1<<m)-1).toString(32),u>>=m,d-=m,En=1<<32-$t(i)+d|a<<d|u,Cn=h+r}else En=1<<h|a<<d|u,Cn=r}function Fu(r){r.return!==null&&(Rr(r,1),Ep(r,1,0))}function Uu(r){for(;r===Zo;)Zo=yi[--vi],yi[vi]=null,ea=yi[--vi],yi[vi]=null;for(;r===Tr;)Tr=Ot[--Mt],Ot[Mt]=null,Cn=Ot[--Mt],Ot[Mt]=null,En=Ot[--Mt],Ot[Mt]=null}var Tt=null,Rt=null,Ie=!1,Kt=null;function Cp(r,i){var a=Ft(5,null,null,0);a.elementType="DELETED",a.stateNode=i,a.return=r,i=r.deletions,i===null?(r.deletions=[a],r.flags|=16):i.push(a)}function Sp(r,i){switch(r.tag){case 5:var a=r.type;return i=i.nodeType!==1||a.toLowerCase()!==i.nodeName.toLowerCase()?null:i,i!==null?(r.stateNode=i,Tt=r,Rt=Hn(i.firstChild),!0):!1;case 6:return i=r.pendingProps===""||i.nodeType!==3?null:i,i!==null?(r.stateNode=i,Tt=r,Rt=null,!0):!1;case 13:return i=i.nodeType!==8?null:i,i!==null?(a=Tr!==null?{id:En,overflow:Cn}:null,r.memoizedState={dehydrated:i,treeContext:a,retryLane:1073741824},a=Ft(18,null,null,0),a.stateNode=i,a.return=r,r.child=a,Tt=r,Rt=null,!0):!1;default:return!1}}function zu(r){return(r.mode&1)!==0&&(r.flags&128)===0}function Bu(r){if(Ie){var i=Rt;if(i){var a=i;if(!Sp(r,i)){if(zu(r))throw Error(n(418));i=Hn(a.nextSibling);var u=Tt;i&&Sp(r,i)?Cp(u,a):(r.flags=r.flags&-4097|2,Ie=!1,Tt=r)}}else{if(zu(r))throw Error(n(418));r.flags=r.flags&-4097|2,Ie=!1,Tt=r}}}function Ip(r){for(r=r.return;r!==null&&r.tag!==5&&r.tag!==3&&r.tag!==13;)r=r.return;Tt=r}function ta(r){if(r!==Tt)return!1;if(!Ie)return Ip(r),Ie=!0,!1;var i;if((i=r.tag!==3)&&!(i=r.tag!==5)&&(i=r.type,i=i!=="head"&&i!=="body"&&!xu(r.type,r.memoizedProps)),i&&(i=Rt)){if(zu(r))throw Tp(),Error(n(418));for(;i;)Cp(r,i),i=Hn(i.nextSibling)}if(Ip(r),r.tag===13){if(r=r.memoizedState,r=r!==null?r.dehydrated:null,!r)throw Error(n(317));e:{for(r=r.nextSibling,i=0;r;){if(r.nodeType===8){var a=r.data;if(a==="/$"){if(i===0){Rt=Hn(r.nextSibling);break e}i--}else a!=="$"&&a!=="$!"&&a!=="$?"||i++}r=r.nextSibling}Rt=null}}else Rt=Tt?Hn(r.stateNode.nextSibling):null;return!0}function Tp(){for(var r=Rt;r;)r=Hn(r.nextSibling)}function wi(){Rt=Tt=null,Ie=!1}function ju(r){Kt===null?Kt=[r]:Kt.push(r)}var Y0=ee.ReactCurrentBatchConfig;function Es(r,i,a){if(r=a.ref,r!==null&&typeof r!="function"&&typeof r!="object"){if(a._owner){if(a=a._owner,a){if(a.tag!==1)throw Error(n(309));var u=a.stateNode}if(!u)throw Error(n(147,r));var d=u,h=""+r;return i!==null&&i.ref!==null&&typeof i.ref=="function"&&i.ref._stringRef===h?i.ref:(i=function(m){var _=d.refs;m===null?delete _[h]:_[h]=m},i._stringRef=h,i)}if(typeof r!="string")throw Error(n(284));if(!a._owner)throw Error(n(290,r))}return r}function na(r,i){throw r=Object.prototype.toString.call(i),Error(n(31,r==="[object Object]"?"object with keys {"+Object.keys(i).join(", ")+"}":r))}function Rp(r){var i=r._init;return i(r._payload)}function Np(r){function i(S,E){if(r){var I=S.deletions;I===null?(S.deletions=[E],S.flags|=16):I.push(E)}}function a(S,E){if(!r)return null;for(;E!==null;)i(S,E),E=E.sibling;return null}function u(S,E){for(S=new Map;E!==null;)E.key!==null?S.set(E.key,E):S.set(E.index,E),E=E.sibling;return S}function d(S,E){return S=er(S,E),S.index=0,S.sibling=null,S}function h(S,E,I){return S.index=I,r?(I=S.alternate,I!==null?(I=I.index,I<E?(S.flags|=2,E):I):(S.flags|=2,E)):(S.flags|=1048576,E)}function m(S){return r&&S.alternate===null&&(S.flags|=2),S}function _(S,E,I,b){return E===null||E.tag!==6?(E=Oc(I,S.mode,b),E.return=S,E):(E=d(E,I),E.return=S,E)}function k(S,E,I,b){var W=I.type;return W===ze?A(S,E,I.props.children,b,I.key):E!==null&&(E.elementType===W||typeof W=="object"&&W!==null&&W.$$typeof===dt&&Rp(W)===E.type)?(b=d(E,I.props),b.ref=Es(S,E,I),b.return=S,b):(b=Ta(I.type,I.key,I.props,null,S.mode,b),b.ref=Es(S,E,I),b.return=S,b)}function T(S,E,I,b){return E===null||E.tag!==4||E.stateNode.containerInfo!==I.containerInfo||E.stateNode.implementation!==I.implementation?(E=Mc(I,S.mode,b),E.return=S,E):(E=d(E,I.children||[]),E.return=S,E)}function A(S,E,I,b,W){return E===null||E.tag!==7?(E=Dr(I,S.mode,b,W),E.return=S,E):(E=d(E,I),E.return=S,E)}function O(S,E,I){if(typeof E=="string"&&E!==""||typeof E=="number")return E=Oc(""+E,S.mode,I),E.return=S,E;if(typeof E=="object"&&E!==null){switch(E.$$typeof){case Ue:return I=Ta(E.type,E.key,E.props,null,S.mode,I),I.ref=Es(S,null,E),I.return=S,I;case Re:return E=Mc(E,S.mode,I),E.return=S,E;case dt:var b=E._init;return O(S,b(E._payload),I)}if(Xi(E)||G(E))return E=Dr(E,S.mode,I,null),E.return=S,E;na(S,E)}return null}function N(S,E,I,b){var W=E!==null?E.key:null;if(typeof I=="string"&&I!==""||typeof I=="number")return W!==null?null:_(S,E,""+I,b);if(typeof I=="object"&&I!==null){switch(I.$$typeof){case Ue:return I.key===W?k(S,E,I,b):null;case Re:return I.key===W?T(S,E,I,b):null;case dt:return W=I._init,N(S,E,W(I._payload),b)}if(Xi(I)||G(I))return W!==null?null:A(S,E,I,b,null);na(S,I)}return null}function F(S,E,I,b,W){if(typeof b=="string"&&b!==""||typeof b=="number")return S=S.get(I)||null,_(E,S,""+b,W);if(typeof b=="object"&&b!==null){switch(b.$$typeof){case Ue:return S=S.get(b.key===null?I:b.key)||null,k(E,S,b,W);case Re:return S=S.get(b.key===null?I:b.key)||null,T(E,S,b,W);case dt:var $=b._init;return F(S,E,I,$(b._payload),W)}if(Xi(b)||G(b))return S=S.get(I)||null,A(E,S,b,W,null);na(E,b)}return null}function V(S,E,I,b){for(var W=null,$=null,q=E,Q=E=0,qe=null;q!==null&&Q<I.length;Q++){q.index>Q?(qe=q,q=null):qe=q.sibling;var le=N(S,q,I[Q],b);if(le===null){q===null&&(q=qe);break}r&&q&&le.alternate===null&&i(S,q),E=h(le,E,Q),$===null?W=le:$.sibling=le,$=le,q=qe}if(Q===I.length)return a(S,q),Ie&&Rr(S,Q),W;if(q===null){for(;Q<I.length;Q++)q=O(S,I[Q],b),q!==null&&(E=h(q,E,Q),$===null?W=q:$.sibling=q,$=q);return Ie&&Rr(S,Q),W}for(q=u(S,q);Q<I.length;Q++)qe=F(q,S,Q,I[Q],b),qe!==null&&(r&&qe.alternate!==null&&q.delete(qe.key===null?Q:qe.key),E=h(qe,E,Q),$===null?W=qe:$.sibling=qe,$=qe);return r&&q.forEach(function(tr){return i(S,tr)}),Ie&&Rr(S,Q),W}function H(S,E,I,b){var W=G(I);if(typeof W!="function")throw Error(n(150));if(I=W.call(I),I==null)throw Error(n(151));for(var $=W=null,q=E,Q=E=0,qe=null,le=I.next();q!==null&&!le.done;Q++,le=I.next()){q.index>Q?(qe=q,q=null):qe=q.sibling;var tr=N(S,q,le.value,b);if(tr===null){q===null&&(q=qe);break}r&&q&&tr.alternate===null&&i(S,q),E=h(tr,E,Q),$===null?W=tr:$.sibling=tr,$=tr,q=qe}if(le.done)return a(S,q),Ie&&Rr(S,Q),W;if(q===null){for(;!le.done;Q++,le=I.next())le=O(S,le.value,b),le!==null&&(E=h(le,E,Q),$===null?W=le:$.sibling=le,$=le);return Ie&&Rr(S,Q),W}for(q=u(S,q);!le.done;Q++,le=I.next())le=F(q,S,Q,le.value,b),le!==null&&(r&&le.alternate!==null&&q.delete(le.key===null?Q:le.key),E=h(le,E,Q),$===null?W=le:$.sibling=le,$=le);return r&&q.forEach(function(Pw){return i(S,Pw)}),Ie&&Rr(S,Q),W}function Le(S,E,I,b){if(typeof I=="object"&&I!==null&&I.type===ze&&I.key===null&&(I=I.props.children),typeof I=="object"&&I!==null){switch(I.$$typeof){case Ue:e:{for(var W=I.key,$=E;$!==null;){if($.key===W){if(W=I.type,W===ze){if($.tag===7){a(S,$.sibling),E=d($,I.props.children),E.return=S,S=E;break e}}else if($.elementType===W||typeof W=="object"&&W!==null&&W.$$typeof===dt&&Rp(W)===$.type){a(S,$.sibling),E=d($,I.props),E.ref=Es(S,$,I),E.return=S,S=E;break e}a(S,$);break}else i(S,$);$=$.sibling}I.type===ze?(E=Dr(I.props.children,S.mode,b,I.key),E.return=S,S=E):(b=Ta(I.type,I.key,I.props,null,S.mode,b),b.ref=Es(S,E,I),b.return=S,S=b)}return m(S);case Re:e:{for($=I.key;E!==null;){if(E.key===$)if(E.tag===4&&E.stateNode.containerInfo===I.containerInfo&&E.stateNode.implementation===I.implementation){a(S,E.sibling),E=d(E,I.children||[]),E.return=S,S=E;break e}else{a(S,E);break}else i(S,E);E=E.sibling}E=Mc(I,S.mode,b),E.return=S,S=E}return m(S);case dt:return $=I._init,Le(S,E,$(I._payload),b)}if(Xi(I))return V(S,E,I,b);if(G(I))return H(S,E,I,b);na(S,I)}return typeof I=="string"&&I!==""||typeof I=="number"?(I=""+I,E!==null&&E.tag===6?(a(S,E.sibling),E=d(E,I),E.return=S,S=E):(a(S,E),E=Oc(I,S.mode,b),E.return=S,S=E),m(S)):a(S,E)}return Le}var ki=Np(!0),Pp=Np(!1),ra=Wn(null),ia=null,Ei=null,Vu=null;function Hu(){Vu=Ei=ia=null}function Wu(r){var i=ra.current;Ce(ra),r._currentValue=i}function $u(r,i,a){for(;r!==null;){var u=r.alternate;if((r.childLanes&i)!==i?(r.childLanes|=i,u!==null&&(u.childLanes|=i)):u!==null&&(u.childLanes&i)!==i&&(u.childLanes|=i),r===a)break;r=r.return}}function Ci(r,i){ia=r,Vu=Ei=null,r=r.dependencies,r!==null&&r.firstContext!==null&&((r.lanes&i)!==0&&(pt=!0),r.firstContext=null)}function bt(r){var i=r._currentValue;if(Vu!==r)if(r={context:r,memoizedValue:i,next:null},Ei===null){if(ia===null)throw Error(n(308));Ei=r,ia.dependencies={lanes:0,firstContext:r}}else Ei=Ei.next=r;return i}var Nr=null;function qu(r){Nr===null?Nr=[r]:Nr.push(r)}function Ap(r,i,a,u){var d=i.interleaved;return d===null?(a.next=a,qu(i)):(a.next=d.next,d.next=a),i.interleaved=a,Sn(r,u)}function Sn(r,i){r.lanes|=i;var a=r.alternate;for(a!==null&&(a.lanes|=i),a=r,r=r.return;r!==null;)r.childLanes|=i,a=r.alternate,a!==null&&(a.childLanes|=i),a=r,r=r.return;return a.tag===3?a.stateNode:null}var Kn=!1;function Ku(r){r.updateQueue={baseState:r.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function xp(r,i){r=r.updateQueue,i.updateQueue===r&&(i.updateQueue={baseState:r.baseState,firstBaseUpdate:r.firstBaseUpdate,lastBaseUpdate:r.lastBaseUpdate,shared:r.shared,effects:r.effects})}function In(r,i){return{eventTime:r,lane:i,tag:0,payload:null,callback:null,next:null}}function Gn(r,i,a){var u=r.updateQueue;if(u===null)return null;if(u=u.shared,(se&2)!==0){var d=u.pending;return d===null?i.next=i:(i.next=d.next,d.next=i),u.pending=i,Sn(r,a)}return d=u.interleaved,d===null?(i.next=i,qu(u)):(i.next=d.next,d.next=i),u.interleaved=i,Sn(r,a)}function sa(r,i,a){if(i=i.updateQueue,i!==null&&(i=i.shared,(a&4194240)!==0)){var u=i.lanes;u&=r.pendingLanes,a|=u,i.lanes=a,au(r,a)}}function Op(r,i){var a=r.updateQueue,u=r.alternate;if(u!==null&&(u=u.updateQueue,a===u)){var d=null,h=null;if(a=a.firstBaseUpdate,a!==null){do{var m={eventTime:a.eventTime,lane:a.lane,tag:a.tag,payload:a.payload,callback:a.callback,next:null};h===null?d=h=m:h=h.next=m,a=a.next}while(a!==null);h===null?d=h=i:h=h.next=i}else d=h=i;a={baseState:u.baseState,firstBaseUpdate:d,lastBaseUpdate:h,shared:u.shared,effects:u.effects},r.updateQueue=a;return}r=a.lastBaseUpdate,r===null?a.firstBaseUpdate=i:r.next=i,a.lastBaseUpdate=i}function oa(r,i,a,u){var d=r.updateQueue;Kn=!1;var h=d.firstBaseUpdate,m=d.lastBaseUpdate,_=d.shared.pending;if(_!==null){d.shared.pending=null;var k=_,T=k.next;k.next=null,m===null?h=T:m.next=T,m=k;var A=r.alternate;A!==null&&(A=A.updateQueue,_=A.lastBaseUpdate,_!==m&&(_===null?A.firstBaseUpdate=T:_.next=T,A.lastBaseUpdate=k))}if(h!==null){var O=d.baseState;m=0,A=T=k=null,_=h;do{var N=_.lane,F=_.eventTime;if((u&N)===N){A!==null&&(A=A.next={eventTime:F,lane:0,tag:_.tag,payload:_.payload,callback:_.callback,next:null});e:{var V=r,H=_;switch(N=i,F=a,H.tag){case 1:if(V=H.payload,typeof V=="function"){O=V.call(F,O,N);break e}O=V;break e;case 3:V.flags=V.flags&-65537|128;case 0:if(V=H.payload,N=typeof V=="function"?V.call(F,O,N):V,N==null)break e;O=j({},O,N);break e;case 2:Kn=!0}}_.callback!==null&&_.lane!==0&&(r.flags|=64,N=d.effects,N===null?d.effects=[_]:N.push(_))}else F={eventTime:F,lane:N,tag:_.tag,payload:_.payload,callback:_.callback,next:null},A===null?(T=A=F,k=O):A=A.next=F,m|=N;if(_=_.next,_===null){if(_=d.shared.pending,_===null)break;N=_,_=N.next,N.next=null,d.lastBaseUpdate=N,d.shared.pending=null}}while(!0);if(A===null&&(k=O),d.baseState=k,d.firstBaseUpdate=T,d.lastBaseUpdate=A,i=d.shared.interleaved,i!==null){d=i;do m|=d.lane,d=d.next;while(d!==i)}else h===null&&(d.shared.lanes=0);xr|=m,r.lanes=m,r.memoizedState=O}}function Mp(r,i,a){if(r=i.effects,i.effects=null,r!==null)for(i=0;i<r.length;i++){var u=r[i],d=u.callback;if(d!==null){if(u.callback=null,u=a,typeof d!="function")throw Error(n(191,d));d.call(u)}}}var Cs={},cn=Wn(Cs),Ss=Wn(Cs),Is=Wn(Cs);function Pr(r){if(r===Cs)throw Error(n(174));return r}function Gu(r,i){switch(ve(Is,i),ve(Ss,r),ve(cn,Cs),r=i.nodeType,r){case 9:case 11:i=(i=i.documentElement)?i.namespaceURI:Ql(null,"");break;default:r=r===8?i.parentNode:i,i=r.namespaceURI||null,r=r.tagName,i=Ql(i,r)}Ce(cn),ve(cn,i)}function Si(){Ce(cn),Ce(Ss),Ce(Is)}function bp(r){Pr(Is.current);var i=Pr(cn.current),a=Ql(i,r.type);i!==a&&(ve(Ss,r),ve(cn,a))}function Qu(r){Ss.current===r&&(Ce(cn),Ce(Ss))}var Ne=Wn(0);function aa(r){for(var i=r;i!==null;){if(i.tag===13){var a=i.memoizedState;if(a!==null&&(a=a.dehydrated,a===null||a.data==="$?"||a.data==="$!"))return i}else if(i.tag===19&&i.memoizedProps.revealOrder!==void 0){if((i.flags&128)!==0)return i}else if(i.child!==null){i.child.return=i,i=i.child;continue}if(i===r)break;for(;i.sibling===null;){if(i.return===null||i.return===r)return null;i=i.return}i.sibling.return=i.return,i=i.sibling}return null}var Yu=[];function Xu(){for(var r=0;r<Yu.length;r++)Yu[r]._workInProgressVersionPrimary=null;Yu.length=0}var la=ee.ReactCurrentDispatcher,Ju=ee.ReactCurrentBatchConfig,Ar=0,Pe=null,Be=null,We=null,ua=!1,Ts=!1,Rs=0,X0=0;function et(){throw Error(n(321))}function Zu(r,i){if(i===null)return!1;for(var a=0;a<i.length&&a<r.length;a++)if(!qt(r[a],i[a]))return!1;return!0}function ec(r,i,a,u,d,h){if(Ar=h,Pe=i,i.memoizedState=null,i.updateQueue=null,i.lanes=0,la.current=r===null||r.memoizedState===null?tw:nw,r=a(u,d),Ts){h=0;do{if(Ts=!1,Rs=0,25<=h)throw Error(n(301));h+=1,We=Be=null,i.updateQueue=null,la.current=rw,r=a(u,d)}while(Ts)}if(la.current=ha,i=Be!==null&&Be.next!==null,Ar=0,We=Be=Pe=null,ua=!1,i)throw Error(n(300));return r}function tc(){var r=Rs!==0;return Rs=0,r}function dn(){var r={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return We===null?Pe.memoizedState=We=r:We=We.next=r,We}function Dt(){if(Be===null){var r=Pe.alternate;r=r!==null?r.memoizedState:null}else r=Be.next;var i=We===null?Pe.memoizedState:We.next;if(i!==null)We=i,Be=r;else{if(r===null)throw Error(n(310));Be=r,r={memoizedState:Be.memoizedState,baseState:Be.baseState,baseQueue:Be.baseQueue,queue:Be.queue,next:null},We===null?Pe.memoizedState=We=r:We=We.next=r}return We}function Ns(r,i){return typeof i=="function"?i(r):i}function nc(r){var i=Dt(),a=i.queue;if(a===null)throw Error(n(311));a.lastRenderedReducer=r;var u=Be,d=u.baseQueue,h=a.pending;if(h!==null){if(d!==null){var m=d.next;d.next=h.next,h.next=m}u.baseQueue=d=h,a.pending=null}if(d!==null){h=d.next,u=u.baseState;var _=m=null,k=null,T=h;do{var A=T.lane;if((Ar&A)===A)k!==null&&(k=k.next={lane:0,action:T.action,hasEagerState:T.hasEagerState,eagerState:T.eagerState,next:null}),u=T.hasEagerState?T.eagerState:r(u,T.action);else{var O={lane:A,action:T.action,hasEagerState:T.hasEagerState,eagerState:T.eagerState,next:null};k===null?(_=k=O,m=u):k=k.next=O,Pe.lanes|=A,xr|=A}T=T.next}while(T!==null&&T!==h);k===null?m=u:k.next=_,qt(u,i.memoizedState)||(pt=!0),i.memoizedState=u,i.baseState=m,i.baseQueue=k,a.lastRenderedState=u}if(r=a.interleaved,r!==null){d=r;do h=d.lane,Pe.lanes|=h,xr|=h,d=d.next;while(d!==r)}else d===null&&(a.lanes=0);return[i.memoizedState,a.dispatch]}function rc(r){var i=Dt(),a=i.queue;if(a===null)throw Error(n(311));a.lastRenderedReducer=r;var u=a.dispatch,d=a.pending,h=i.memoizedState;if(d!==null){a.pending=null;var m=d=d.next;do h=r(h,m.action),m=m.next;while(m!==d);qt(h,i.memoizedState)||(pt=!0),i.memoizedState=h,i.baseQueue===null&&(i.baseState=h),a.lastRenderedState=h}return[h,u]}function Dp(){}function Lp(r,i){var a=Pe,u=Dt(),d=i(),h=!qt(u.memoizedState,d);if(h&&(u.memoizedState=d,pt=!0),u=u.queue,ic(zp.bind(null,a,u,r),[r]),u.getSnapshot!==i||h||We!==null&&We.memoizedState.tag&1){if(a.flags|=2048,Ps(9,Up.bind(null,a,u,d,i),void 0,null),$e===null)throw Error(n(349));(Ar&30)!==0||Fp(a,i,d)}return d}function Fp(r,i,a){r.flags|=16384,r={getSnapshot:i,value:a},i=Pe.updateQueue,i===null?(i={lastEffect:null,stores:null},Pe.updateQueue=i,i.stores=[r]):(a=i.stores,a===null?i.stores=[r]:a.push(r))}function Up(r,i,a,u){i.value=a,i.getSnapshot=u,Bp(i)&&jp(r)}function zp(r,i,a){return a(function(){Bp(i)&&jp(r)})}function Bp(r){var i=r.getSnapshot;r=r.value;try{var a=i();return!qt(r,a)}catch{return!0}}function jp(r){var i=Sn(r,1);i!==null&&Xt(i,r,1,-1)}function Vp(r){var i=dn();return typeof r=="function"&&(r=r()),i.memoizedState=i.baseState=r,r={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:Ns,lastRenderedState:r},i.queue=r,r=r.dispatch=ew.bind(null,Pe,r),[i.memoizedState,r]}function Ps(r,i,a,u){return r={tag:r,create:i,destroy:a,deps:u,next:null},i=Pe.updateQueue,i===null?(i={lastEffect:null,stores:null},Pe.updateQueue=i,i.lastEffect=r.next=r):(a=i.lastEffect,a===null?i.lastEffect=r.next=r:(u=a.next,a.next=r,r.next=u,i.lastEffect=r)),r}function Hp(){return Dt().memoizedState}function ca(r,i,a,u){var d=dn();Pe.flags|=r,d.memoizedState=Ps(1|i,a,void 0,u===void 0?null:u)}function da(r,i,a,u){var d=Dt();u=u===void 0?null:u;var h=void 0;if(Be!==null){var m=Be.memoizedState;if(h=m.destroy,u!==null&&Zu(u,m.deps)){d.memoizedState=Ps(i,a,h,u);return}}Pe.flags|=r,d.memoizedState=Ps(1|i,a,h,u)}function Wp(r,i){return ca(8390656,8,r,i)}function ic(r,i){return da(2048,8,r,i)}function $p(r,i){return da(4,2,r,i)}function qp(r,i){return da(4,4,r,i)}function Kp(r,i){if(typeof i=="function")return r=r(),i(r),function(){i(null)};if(i!=null)return r=r(),i.current=r,function(){i.current=null}}function Gp(r,i,a){return a=a!=null?a.concat([r]):null,da(4,4,Kp.bind(null,i,r),a)}function sc(){}function Qp(r,i){var a=Dt();i=i===void 0?null:i;var u=a.memoizedState;return u!==null&&i!==null&&Zu(i,u[1])?u[0]:(a.memoizedState=[r,i],r)}function Yp(r,i){var a=Dt();i=i===void 0?null:i;var u=a.memoizedState;return u!==null&&i!==null&&Zu(i,u[1])?u[0]:(r=r(),a.memoizedState=[r,i],r)}function Xp(r,i,a){return(Ar&21)===0?(r.baseState&&(r.baseState=!1,pt=!0),r.memoizedState=a):(qt(a,i)||(a=Rf(),Pe.lanes|=a,xr|=a,r.baseState=!0),i)}function J0(r,i){var a=me;me=a!==0&&4>a?a:4,r(!0);var u=Ju.transition;Ju.transition={};try{r(!1),i()}finally{me=a,Ju.transition=u}}function Jp(){return Dt().memoizedState}function Z0(r,i,a){var u=Jn(r);if(a={lane:u,action:a,hasEagerState:!1,eagerState:null,next:null},Zp(r))em(i,a);else if(a=Ap(r,i,a,u),a!==null){var d=ot();Xt(a,r,u,d),tm(a,i,u)}}function ew(r,i,a){var u=Jn(r),d={lane:u,action:a,hasEagerState:!1,eagerState:null,next:null};if(Zp(r))em(i,d);else{var h=r.alternate;if(r.lanes===0&&(h===null||h.lanes===0)&&(h=i.lastRenderedReducer,h!==null))try{var m=i.lastRenderedState,_=h(m,a);if(d.hasEagerState=!0,d.eagerState=_,qt(_,m)){var k=i.interleaved;k===null?(d.next=d,qu(i)):(d.next=k.next,k.next=d),i.interleaved=d;return}}catch{}finally{}a=Ap(r,i,d,u),a!==null&&(d=ot(),Xt(a,r,u,d),tm(a,i,u))}}function Zp(r){var i=r.alternate;return r===Pe||i!==null&&i===Pe}function em(r,i){Ts=ua=!0;var a=r.pending;a===null?i.next=i:(i.next=a.next,a.next=i),r.pending=i}function tm(r,i,a){if((a&4194240)!==0){var u=i.lanes;u&=r.pendingLanes,a|=u,i.lanes=a,au(r,a)}}var ha={readContext:bt,useCallback:et,useContext:et,useEffect:et,useImperativeHandle:et,useInsertionEffect:et,useLayoutEffect:et,useMemo:et,useReducer:et,useRef:et,useState:et,useDebugValue:et,useDeferredValue:et,useTransition:et,useMutableSource:et,useSyncExternalStore:et,useId:et,unstable_isNewReconciler:!1},tw={readContext:bt,useCallback:function(r,i){return dn().memoizedState=[r,i===void 0?null:i],r},useContext:bt,useEffect:Wp,useImperativeHandle:function(r,i,a){return a=a!=null?a.concat([r]):null,ca(4194308,4,Kp.bind(null,i,r),a)},useLayoutEffect:function(r,i){return ca(4194308,4,r,i)},useInsertionEffect:function(r,i){return ca(4,2,r,i)},useMemo:function(r,i){var a=dn();return i=i===void 0?null:i,r=r(),a.memoizedState=[r,i],r},useReducer:function(r,i,a){var u=dn();return i=a!==void 0?a(i):i,u.memoizedState=u.baseState=i,r={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:r,lastRenderedState:i},u.queue=r,r=r.dispatch=Z0.bind(null,Pe,r),[u.memoizedState,r]},useRef:function(r){var i=dn();return r={current:r},i.memoizedState=r},useState:Vp,useDebugValue:sc,useDeferredValue:function(r){return dn().memoizedState=r},useTransition:function(){var r=Vp(!1),i=r[0];return r=J0.bind(null,r[1]),dn().memoizedState=r,[i,r]},useMutableSource:function(){},useSyncExternalStore:function(r,i,a){var u=Pe,d=dn();if(Ie){if(a===void 0)throw Error(n(407));a=a()}else{if(a=i(),$e===null)throw Error(n(349));(Ar&30)!==0||Fp(u,i,a)}d.memoizedState=a;var h={value:a,getSnapshot:i};return d.queue=h,Wp(zp.bind(null,u,h,r),[r]),u.flags|=2048,Ps(9,Up.bind(null,u,h,a,i),void 0,null),a},useId:function(){var r=dn(),i=$e.identifierPrefix;if(Ie){var a=Cn,u=En;a=(u&~(1<<32-$t(u)-1)).toString(32)+a,i=":"+i+"R"+a,a=Rs++,0<a&&(i+="H"+a.toString(32)),i+=":"}else a=X0++,i=":"+i+"r"+a.toString(32)+":";return r.memoizedState=i},unstable_isNewReconciler:!1},nw={readContext:bt,useCallback:Qp,useContext:bt,useEffect:ic,useImperativeHandle:Gp,useInsertionEffect:$p,useLayoutEffect:qp,useMemo:Yp,useReducer:nc,useRef:Hp,useState:function(){return nc(Ns)},useDebugValue:sc,useDeferredValue:function(r){var i=Dt();return Xp(i,Be.memoizedState,r)},useTransition:function(){var r=nc(Ns)[0],i=Dt().memoizedState;return[r,i]},useMutableSource:Dp,useSyncExternalStore:Lp,useId:Jp,unstable_isNewReconciler:!1},rw={readContext:bt,useCallback:Qp,useContext:bt,useEffect:ic,useImperativeHandle:Gp,useInsertionEffect:$p,useLayoutEffect:qp,useMemo:Yp,useReducer:rc,useRef:Hp,useState:function(){return rc(Ns)},useDebugValue:sc,useDeferredValue:function(r){var i=Dt();return Be===null?i.memoizedState=r:Xp(i,Be.memoizedState,r)},useTransition:function(){var r=rc(Ns)[0],i=Dt().memoizedState;return[r,i]},useMutableSource:Dp,useSyncExternalStore:Lp,useId:Jp,unstable_isNewReconciler:!1};function Gt(r,i){if(r&&r.defaultProps){i=j({},i),r=r.defaultProps;for(var a in r)i[a]===void 0&&(i[a]=r[a]);return i}return i}function oc(r,i,a,u){i=r.memoizedState,a=a(u,i),a=a==null?i:j({},i,a),r.memoizedState=a,r.lanes===0&&(r.updateQueue.baseState=a)}var fa={isMounted:function(r){return(r=r._reactInternals)?Cr(r)===r:!1},enqueueSetState:function(r,i,a){r=r._reactInternals;var u=ot(),d=Jn(r),h=In(u,d);h.payload=i,a!=null&&(h.callback=a),i=Gn(r,h,d),i!==null&&(Xt(i,r,d,u),sa(i,r,d))},enqueueReplaceState:function(r,i,a){r=r._reactInternals;var u=ot(),d=Jn(r),h=In(u,d);h.tag=1,h.payload=i,a!=null&&(h.callback=a),i=Gn(r,h,d),i!==null&&(Xt(i,r,d,u),sa(i,r,d))},enqueueForceUpdate:function(r,i){r=r._reactInternals;var a=ot(),u=Jn(r),d=In(a,u);d.tag=2,i!=null&&(d.callback=i),i=Gn(r,d,u),i!==null&&(Xt(i,r,u,a),sa(i,r,u))}};function nm(r,i,a,u,d,h,m){return r=r.stateNode,typeof r.shouldComponentUpdate=="function"?r.shouldComponentUpdate(u,h,m):i.prototype&&i.prototype.isPureReactComponent?!ms(a,u)||!ms(d,h):!0}function rm(r,i,a){var u=!1,d=$n,h=i.contextType;return typeof h=="object"&&h!==null?h=bt(h):(d=ft(i)?Ir:Ze.current,u=i.contextTypes,h=(u=u!=null)?_i(r,d):$n),i=new i(a,h),r.memoizedState=i.state!==null&&i.state!==void 0?i.state:null,i.updater=fa,r.stateNode=i,i._reactInternals=r,u&&(r=r.stateNode,r.__reactInternalMemoizedUnmaskedChildContext=d,r.__reactInternalMemoizedMaskedChildContext=h),i}function im(r,i,a,u){r=i.state,typeof i.componentWillReceiveProps=="function"&&i.componentWillReceiveProps(a,u),typeof i.UNSAFE_componentWillReceiveProps=="function"&&i.UNSAFE_componentWillReceiveProps(a,u),i.state!==r&&fa.enqueueReplaceState(i,i.state,null)}function ac(r,i,a,u){var d=r.stateNode;d.props=a,d.state=r.memoizedState,d.refs={},Ku(r);var h=i.contextType;typeof h=="object"&&h!==null?d.context=bt(h):(h=ft(i)?Ir:Ze.current,d.context=_i(r,h)),d.state=r.memoizedState,h=i.getDerivedStateFromProps,typeof h=="function"&&(oc(r,i,h,a),d.state=r.memoizedState),typeof i.getDerivedStateFromProps=="function"||typeof d.getSnapshotBeforeUpdate=="function"||typeof d.UNSAFE_componentWillMount!="function"&&typeof d.componentWillMount!="function"||(i=d.state,typeof d.componentWillMount=="function"&&d.componentWillMount(),typeof d.UNSAFE_componentWillMount=="function"&&d.UNSAFE_componentWillMount(),i!==d.state&&fa.enqueueReplaceState(d,d.state,null),oa(r,a,d,u),d.state=r.memoizedState),typeof d.componentDidMount=="function"&&(r.flags|=4194308)}function Ii(r,i){try{var a="",u=i;do a+=oe(u),u=u.return;while(u);var d=a}catch(h){d=`
Error generating stack: `+h.message+`
`+h.stack}return{value:r,source:i,stack:d,digest:null}}function lc(r,i,a){return{value:r,source:null,stack:a??null,digest:i??null}}function uc(r,i){try{console.error(i.value)}catch(a){setTimeout(function(){throw a})}}var iw=typeof WeakMap=="function"?WeakMap:Map;function sm(r,i,a){a=In(-1,a),a.tag=3,a.payload={element:null};var u=i.value;return a.callback=function(){wa||(wa=!0,Sc=u),uc(r,i)},a}function om(r,i,a){a=In(-1,a),a.tag=3;var u=r.type.getDerivedStateFromError;if(typeof u=="function"){var d=i.value;a.payload=function(){return u(d)},a.callback=function(){uc(r,i)}}var h=r.stateNode;return h!==null&&typeof h.componentDidCatch=="function"&&(a.callback=function(){uc(r,i),typeof u!="function"&&(Yn===null?Yn=new Set([this]):Yn.add(this));var m=i.stack;this.componentDidCatch(i.value,{componentStack:m!==null?m:""})}),a}function am(r,i,a){var u=r.pingCache;if(u===null){u=r.pingCache=new iw;var d=new Set;u.set(i,d)}else d=u.get(i),d===void 0&&(d=new Set,u.set(i,d));d.has(a)||(d.add(a),r=yw.bind(null,r,i,a),i.then(r,r))}function lm(r){do{var i;if((i=r.tag===13)&&(i=r.memoizedState,i=i!==null?i.dehydrated!==null:!0),i)return r;r=r.return}while(r!==null);return null}function um(r,i,a,u,d){return(r.mode&1)===0?(r===i?r.flags|=65536:(r.flags|=128,a.flags|=131072,a.flags&=-52805,a.tag===1&&(a.alternate===null?a.tag=17:(i=In(-1,1),i.tag=2,Gn(a,i,1))),a.lanes|=1),r):(r.flags|=65536,r.lanes=d,r)}var sw=ee.ReactCurrentOwner,pt=!1;function st(r,i,a,u){i.child=r===null?Pp(i,null,a,u):ki(i,r.child,a,u)}function cm(r,i,a,u,d){a=a.render;var h=i.ref;return Ci(i,d),u=ec(r,i,a,u,h,d),a=tc(),r!==null&&!pt?(i.updateQueue=r.updateQueue,i.flags&=-2053,r.lanes&=~d,Tn(r,i,d)):(Ie&&a&&Fu(i),i.flags|=1,st(r,i,u,d),i.child)}function dm(r,i,a,u,d){if(r===null){var h=a.type;return typeof h=="function"&&!xc(h)&&h.defaultProps===void 0&&a.compare===null&&a.defaultProps===void 0?(i.tag=15,i.type=h,hm(r,i,h,u,d)):(r=Ta(a.type,null,u,i,i.mode,d),r.ref=i.ref,r.return=i,i.child=r)}if(h=r.child,(r.lanes&d)===0){var m=h.memoizedProps;if(a=a.compare,a=a!==null?a:ms,a(m,u)&&r.ref===i.ref)return Tn(r,i,d)}return i.flags|=1,r=er(h,u),r.ref=i.ref,r.return=i,i.child=r}function hm(r,i,a,u,d){if(r!==null){var h=r.memoizedProps;if(ms(h,u)&&r.ref===i.ref)if(pt=!1,i.pendingProps=u=h,(r.lanes&d)!==0)(r.flags&131072)!==0&&(pt=!0);else return i.lanes=r.lanes,Tn(r,i,d)}return cc(r,i,a,u,d)}function fm(r,i,a){var u=i.pendingProps,d=u.children,h=r!==null?r.memoizedState:null;if(u.mode==="hidden")if((i.mode&1)===0)i.memoizedState={baseLanes:0,cachePool:null,transitions:null},ve(Ri,Nt),Nt|=a;else{if((a&1073741824)===0)return r=h!==null?h.baseLanes|a:a,i.lanes=i.childLanes=1073741824,i.memoizedState={baseLanes:r,cachePool:null,transitions:null},i.updateQueue=null,ve(Ri,Nt),Nt|=r,null;i.memoizedState={baseLanes:0,cachePool:null,transitions:null},u=h!==null?h.baseLanes:a,ve(Ri,Nt),Nt|=u}else h!==null?(u=h.baseLanes|a,i.memoizedState=null):u=a,ve(Ri,Nt),Nt|=u;return st(r,i,d,a),i.child}function pm(r,i){var a=i.ref;(r===null&&a!==null||r!==null&&r.ref!==a)&&(i.flags|=512,i.flags|=2097152)}function cc(r,i,a,u,d){var h=ft(a)?Ir:Ze.current;return h=_i(i,h),Ci(i,d),a=ec(r,i,a,u,h,d),u=tc(),r!==null&&!pt?(i.updateQueue=r.updateQueue,i.flags&=-2053,r.lanes&=~d,Tn(r,i,d)):(Ie&&u&&Fu(i),i.flags|=1,st(r,i,a,d),i.child)}function mm(r,i,a,u,d){if(ft(a)){var h=!0;Xo(i)}else h=!1;if(Ci(i,d),i.stateNode===null)ma(r,i),rm(i,a,u),ac(i,a,u,d),u=!0;else if(r===null){var m=i.stateNode,_=i.memoizedProps;m.props=_;var k=m.context,T=a.contextType;typeof T=="object"&&T!==null?T=bt(T):(T=ft(a)?Ir:Ze.current,T=_i(i,T));var A=a.getDerivedStateFromProps,O=typeof A=="function"||typeof m.getSnapshotBeforeUpdate=="function";O||typeof m.UNSAFE_componentWillReceiveProps!="function"&&typeof m.componentWillReceiveProps!="function"||(_!==u||k!==T)&&im(i,m,u,T),Kn=!1;var N=i.memoizedState;m.state=N,oa(i,u,m,d),k=i.memoizedState,_!==u||N!==k||ht.current||Kn?(typeof A=="function"&&(oc(i,a,A,u),k=i.memoizedState),(_=Kn||nm(i,a,_,u,N,k,T))?(O||typeof m.UNSAFE_componentWillMount!="function"&&typeof m.componentWillMount!="function"||(typeof m.componentWillMount=="function"&&m.componentWillMount(),typeof m.UNSAFE_componentWillMount=="function"&&m.UNSAFE_componentWillMount()),typeof m.componentDidMount=="function"&&(i.flags|=4194308)):(typeof m.componentDidMount=="function"&&(i.flags|=4194308),i.memoizedProps=u,i.memoizedState=k),m.props=u,m.state=k,m.context=T,u=_):(typeof m.componentDidMount=="function"&&(i.flags|=4194308),u=!1)}else{m=i.stateNode,xp(r,i),_=i.memoizedProps,T=i.type===i.elementType?_:Gt(i.type,_),m.props=T,O=i.pendingProps,N=m.context,k=a.contextType,typeof k=="object"&&k!==null?k=bt(k):(k=ft(a)?Ir:Ze.current,k=_i(i,k));var F=a.getDerivedStateFromProps;(A=typeof F=="function"||typeof m.getSnapshotBeforeUpdate=="function")||typeof m.UNSAFE_componentWillReceiveProps!="function"&&typeof m.componentWillReceiveProps!="function"||(_!==O||N!==k)&&im(i,m,u,k),Kn=!1,N=i.memoizedState,m.state=N,oa(i,u,m,d);var V=i.memoizedState;_!==O||N!==V||ht.current||Kn?(typeof F=="function"&&(oc(i,a,F,u),V=i.memoizedState),(T=Kn||nm(i,a,T,u,N,V,k)||!1)?(A||typeof m.UNSAFE_componentWillUpdate!="function"&&typeof m.componentWillUpdate!="function"||(typeof m.componentWillUpdate=="function"&&m.componentWillUpdate(u,V,k),typeof m.UNSAFE_componentWillUpdate=="function"&&m.UNSAFE_componentWillUpdate(u,V,k)),typeof m.componentDidUpdate=="function"&&(i.flags|=4),typeof m.getSnapshotBeforeUpdate=="function"&&(i.flags|=1024)):(typeof m.componentDidUpdate!="function"||_===r.memoizedProps&&N===r.memoizedState||(i.flags|=4),typeof m.getSnapshotBeforeUpdate!="function"||_===r.memoizedProps&&N===r.memoizedState||(i.flags|=1024),i.memoizedProps=u,i.memoizedState=V),m.props=u,m.state=V,m.context=k,u=T):(typeof m.componentDidUpdate!="function"||_===r.memoizedProps&&N===r.memoizedState||(i.flags|=4),typeof m.getSnapshotBeforeUpdate!="function"||_===r.memoizedProps&&N===r.memoizedState||(i.flags|=1024),u=!1)}return dc(r,i,a,u,h,d)}function dc(r,i,a,u,d,h){pm(r,i);var m=(i.flags&128)!==0;if(!u&&!m)return d&&wp(i,a,!1),Tn(r,i,h);u=i.stateNode,sw.current=i;var _=m&&typeof a.getDerivedStateFromError!="function"?null:u.render();return i.flags|=1,r!==null&&m?(i.child=ki(i,r.child,null,h),i.child=ki(i,null,_,h)):st(r,i,_,h),i.memoizedState=u.state,d&&wp(i,a,!0),i.child}function gm(r){var i=r.stateNode;i.pendingContext?yp(r,i.pendingContext,i.pendingContext!==i.context):i.context&&yp(r,i.context,!1),Gu(r,i.containerInfo)}function _m(r,i,a,u,d){return wi(),ju(d),i.flags|=256,st(r,i,a,u),i.child}var hc={dehydrated:null,treeContext:null,retryLane:0};function fc(r){return{baseLanes:r,cachePool:null,transitions:null}}function ym(r,i,a){var u=i.pendingProps,d=Ne.current,h=!1,m=(i.flags&128)!==0,_;if((_=m)||(_=r!==null&&r.memoizedState===null?!1:(d&2)!==0),_?(h=!0,i.flags&=-129):(r===null||r.memoizedState!==null)&&(d|=1),ve(Ne,d&1),r===null)return Bu(i),r=i.memoizedState,r!==null&&(r=r.dehydrated,r!==null)?((i.mode&1)===0?i.lanes=1:r.data==="$!"?i.lanes=8:i.lanes=1073741824,null):(m=u.children,r=u.fallback,h?(u=i.mode,h=i.child,m={mode:"hidden",children:m},(u&1)===0&&h!==null?(h.childLanes=0,h.pendingProps=m):h=Ra(m,u,0,null),r=Dr(r,u,a,null),h.return=i,r.return=i,h.sibling=r,i.child=h,i.child.memoizedState=fc(a),i.memoizedState=hc,r):pc(i,m));if(d=r.memoizedState,d!==null&&(_=d.dehydrated,_!==null))return ow(r,i,m,u,_,d,a);if(h){h=u.fallback,m=i.mode,d=r.child,_=d.sibling;var k={mode:"hidden",children:u.children};return(m&1)===0&&i.child!==d?(u=i.child,u.childLanes=0,u.pendingProps=k,i.deletions=null):(u=er(d,k),u.subtreeFlags=d.subtreeFlags&14680064),_!==null?h=er(_,h):(h=Dr(h,m,a,null),h.flags|=2),h.return=i,u.return=i,u.sibling=h,i.child=u,u=h,h=i.child,m=r.child.memoizedState,m=m===null?fc(a):{baseLanes:m.baseLanes|a,cachePool:null,transitions:m.transitions},h.memoizedState=m,h.childLanes=r.childLanes&~a,i.memoizedState=hc,u}return h=r.child,r=h.sibling,u=er(h,{mode:"visible",children:u.children}),(i.mode&1)===0&&(u.lanes=a),u.return=i,u.sibling=null,r!==null&&(a=i.deletions,a===null?(i.deletions=[r],i.flags|=16):a.push(r)),i.child=u,i.memoizedState=null,u}function pc(r,i){return i=Ra({mode:"visible",children:i},r.mode,0,null),i.return=r,r.child=i}function pa(r,i,a,u){return u!==null&&ju(u),ki(i,r.child,null,a),r=pc(i,i.pendingProps.children),r.flags|=2,i.memoizedState=null,r}function ow(r,i,a,u,d,h,m){if(a)return i.flags&256?(i.flags&=-257,u=lc(Error(n(422))),pa(r,i,m,u)):i.memoizedState!==null?(i.child=r.child,i.flags|=128,null):(h=u.fallback,d=i.mode,u=Ra({mode:"visible",children:u.children},d,0,null),h=Dr(h,d,m,null),h.flags|=2,u.return=i,h.return=i,u.sibling=h,i.child=u,(i.mode&1)!==0&&ki(i,r.child,null,m),i.child.memoizedState=fc(m),i.memoizedState=hc,h);if((i.mode&1)===0)return pa(r,i,m,null);if(d.data==="$!"){if(u=d.nextSibling&&d.nextSibling.dataset,u)var _=u.dgst;return u=_,h=Error(n(419)),u=lc(h,u,void 0),pa(r,i,m,u)}if(_=(m&r.childLanes)!==0,pt||_){if(u=$e,u!==null){switch(m&-m){case 4:d=2;break;case 16:d=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:d=32;break;case 536870912:d=268435456;break;default:d=0}d=(d&(u.suspendedLanes|m))!==0?0:d,d!==0&&d!==h.retryLane&&(h.retryLane=d,Sn(r,d),Xt(u,r,d,-1))}return Ac(),u=lc(Error(n(421))),pa(r,i,m,u)}return d.data==="$?"?(i.flags|=128,i.child=r.child,i=vw.bind(null,r),d._reactRetry=i,null):(r=h.treeContext,Rt=Hn(d.nextSibling),Tt=i,Ie=!0,Kt=null,r!==null&&(Ot[Mt++]=En,Ot[Mt++]=Cn,Ot[Mt++]=Tr,En=r.id,Cn=r.overflow,Tr=i),i=pc(i,u.children),i.flags|=4096,i)}function vm(r,i,a){r.lanes|=i;var u=r.alternate;u!==null&&(u.lanes|=i),$u(r.return,i,a)}function mc(r,i,a,u,d){var h=r.memoizedState;h===null?r.memoizedState={isBackwards:i,rendering:null,renderingStartTime:0,last:u,tail:a,tailMode:d}:(h.isBackwards=i,h.rendering=null,h.renderingStartTime=0,h.last=u,h.tail=a,h.tailMode=d)}function wm(r,i,a){var u=i.pendingProps,d=u.revealOrder,h=u.tail;if(st(r,i,u.children,a),u=Ne.current,(u&2)!==0)u=u&1|2,i.flags|=128;else{if(r!==null&&(r.flags&128)!==0)e:for(r=i.child;r!==null;){if(r.tag===13)r.memoizedState!==null&&vm(r,a,i);else if(r.tag===19)vm(r,a,i);else if(r.child!==null){r.child.return=r,r=r.child;continue}if(r===i)break e;for(;r.sibling===null;){if(r.return===null||r.return===i)break e;r=r.return}r.sibling.return=r.return,r=r.sibling}u&=1}if(ve(Ne,u),(i.mode&1)===0)i.memoizedState=null;else switch(d){case"forwards":for(a=i.child,d=null;a!==null;)r=a.alternate,r!==null&&aa(r)===null&&(d=a),a=a.sibling;a=d,a===null?(d=i.child,i.child=null):(d=a.sibling,a.sibling=null),mc(i,!1,d,a,h);break;case"backwards":for(a=null,d=i.child,i.child=null;d!==null;){if(r=d.alternate,r!==null&&aa(r)===null){i.child=d;break}r=d.sibling,d.sibling=a,a=d,d=r}mc(i,!0,a,null,h);break;case"together":mc(i,!1,null,null,void 0);break;default:i.memoizedState=null}return i.child}function ma(r,i){(i.mode&1)===0&&r!==null&&(r.alternate=null,i.alternate=null,i.flags|=2)}function Tn(r,i,a){if(r!==null&&(i.dependencies=r.dependencies),xr|=i.lanes,(a&i.childLanes)===0)return null;if(r!==null&&i.child!==r.child)throw Error(n(153));if(i.child!==null){for(r=i.child,a=er(r,r.pendingProps),i.child=a,a.return=i;r.sibling!==null;)r=r.sibling,a=a.sibling=er(r,r.pendingProps),a.return=i;a.sibling=null}return i.child}function aw(r,i,a){switch(i.tag){case 3:gm(i),wi();break;case 5:bp(i);break;case 1:ft(i.type)&&Xo(i);break;case 4:Gu(i,i.stateNode.containerInfo);break;case 10:var u=i.type._context,d=i.memoizedProps.value;ve(ra,u._currentValue),u._currentValue=d;break;case 13:if(u=i.memoizedState,u!==null)return u.dehydrated!==null?(ve(Ne,Ne.current&1),i.flags|=128,null):(a&i.child.childLanes)!==0?ym(r,i,a):(ve(Ne,Ne.current&1),r=Tn(r,i,a),r!==null?r.sibling:null);ve(Ne,Ne.current&1);break;case 19:if(u=(a&i.childLanes)!==0,(r.flags&128)!==0){if(u)return wm(r,i,a);i.flags|=128}if(d=i.memoizedState,d!==null&&(d.rendering=null,d.tail=null,d.lastEffect=null),ve(Ne,Ne.current),u)break;return null;case 22:case 23:return i.lanes=0,fm(r,i,a)}return Tn(r,i,a)}var km,gc,Em,Cm;km=function(r,i){for(var a=i.child;a!==null;){if(a.tag===5||a.tag===6)r.appendChild(a.stateNode);else if(a.tag!==4&&a.child!==null){a.child.return=a,a=a.child;continue}if(a===i)break;for(;a.sibling===null;){if(a.return===null||a.return===i)return;a=a.return}a.sibling.return=a.return,a=a.sibling}},gc=function(){},Em=function(r,i,a,u){var d=r.memoizedProps;if(d!==u){r=i.stateNode,Pr(cn.current);var h=null;switch(a){case"input":d=$l(r,d),u=$l(r,u),h=[];break;case"select":d=j({},d,{value:void 0}),u=j({},u,{value:void 0}),h=[];break;case"textarea":d=Gl(r,d),u=Gl(r,u),h=[];break;default:typeof d.onClick!="function"&&typeof u.onClick=="function"&&(r.onclick=Go)}Yl(a,u);var m;a=null;for(T in d)if(!u.hasOwnProperty(T)&&d.hasOwnProperty(T)&&d[T]!=null)if(T==="style"){var _=d[T];for(m in _)_.hasOwnProperty(m)&&(a||(a={}),a[m]="")}else T!=="dangerouslySetInnerHTML"&&T!=="children"&&T!=="suppressContentEditableWarning"&&T!=="suppressHydrationWarning"&&T!=="autoFocus"&&(o.hasOwnProperty(T)?h||(h=[]):(h=h||[]).push(T,null));for(T in u){var k=u[T];if(_=d!=null?d[T]:void 0,u.hasOwnProperty(T)&&k!==_&&(k!=null||_!=null))if(T==="style")if(_){for(m in _)!_.hasOwnProperty(m)||k&&k.hasOwnProperty(m)||(a||(a={}),a[m]="");for(m in k)k.hasOwnProperty(m)&&_[m]!==k[m]&&(a||(a={}),a[m]=k[m])}else a||(h||(h=[]),h.push(T,a)),a=k;else T==="dangerouslySetInnerHTML"?(k=k?k.__html:void 0,_=_?_.__html:void 0,k!=null&&_!==k&&(h=h||[]).push(T,k)):T==="children"?typeof k!="string"&&typeof k!="number"||(h=h||[]).push(T,""+k):T!=="suppressContentEditableWarning"&&T!=="suppressHydrationWarning"&&(o.hasOwnProperty(T)?(k!=null&&T==="onScroll"&&Ee("scroll",r),h||_===k||(h=[])):(h=h||[]).push(T,k))}a&&(h=h||[]).push("style",a);var T=h;(i.updateQueue=T)&&(i.flags|=4)}},Cm=function(r,i,a,u){a!==u&&(i.flags|=4)};function As(r,i){if(!Ie)switch(r.tailMode){case"hidden":i=r.tail;for(var a=null;i!==null;)i.alternate!==null&&(a=i),i=i.sibling;a===null?r.tail=null:a.sibling=null;break;case"collapsed":a=r.tail;for(var u=null;a!==null;)a.alternate!==null&&(u=a),a=a.sibling;u===null?i||r.tail===null?r.tail=null:r.tail.sibling=null:u.sibling=null}}function tt(r){var i=r.alternate!==null&&r.alternate.child===r.child,a=0,u=0;if(i)for(var d=r.child;d!==null;)a|=d.lanes|d.childLanes,u|=d.subtreeFlags&14680064,u|=d.flags&14680064,d.return=r,d=d.sibling;else for(d=r.child;d!==null;)a|=d.lanes|d.childLanes,u|=d.subtreeFlags,u|=d.flags,d.return=r,d=d.sibling;return r.subtreeFlags|=u,r.childLanes=a,i}function lw(r,i,a){var u=i.pendingProps;switch(Uu(i),i.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return tt(i),null;case 1:return ft(i.type)&&Yo(),tt(i),null;case 3:return u=i.stateNode,Si(),Ce(ht),Ce(Ze),Xu(),u.pendingContext&&(u.context=u.pendingContext,u.pendingContext=null),(r===null||r.child===null)&&(ta(i)?i.flags|=4:r===null||r.memoizedState.isDehydrated&&(i.flags&256)===0||(i.flags|=1024,Kt!==null&&(Rc(Kt),Kt=null))),gc(r,i),tt(i),null;case 5:Qu(i);var d=Pr(Is.current);if(a=i.type,r!==null&&i.stateNode!=null)Em(r,i,a,u,d),r.ref!==i.ref&&(i.flags|=512,i.flags|=2097152);else{if(!u){if(i.stateNode===null)throw Error(n(166));return tt(i),null}if(r=Pr(cn.current),ta(i)){u=i.stateNode,a=i.type;var h=i.memoizedProps;switch(u[un]=i,u[ws]=h,r=(i.mode&1)!==0,a){case"dialog":Ee("cancel",u),Ee("close",u);break;case"iframe":case"object":case"embed":Ee("load",u);break;case"video":case"audio":for(d=0;d<_s.length;d++)Ee(_s[d],u);break;case"source":Ee("error",u);break;case"img":case"image":case"link":Ee("error",u),Ee("load",u);break;case"details":Ee("toggle",u);break;case"input":nf(u,h),Ee("invalid",u);break;case"select":u._wrapperState={wasMultiple:!!h.multiple},Ee("invalid",u);break;case"textarea":of(u,h),Ee("invalid",u)}Yl(a,h),d=null;for(var m in h)if(h.hasOwnProperty(m)){var _=h[m];m==="children"?typeof _=="string"?u.textContent!==_&&(h.suppressHydrationWarning!==!0&&Ko(u.textContent,_,r),d=["children",_]):typeof _=="number"&&u.textContent!==""+_&&(h.suppressHydrationWarning!==!0&&Ko(u.textContent,_,r),d=["children",""+_]):o.hasOwnProperty(m)&&_!=null&&m==="onScroll"&&Ee("scroll",u)}switch(a){case"input":So(u),sf(u,h,!0);break;case"textarea":So(u),lf(u);break;case"select":case"option":break;default:typeof h.onClick=="function"&&(u.onclick=Go)}u=d,i.updateQueue=u,u!==null&&(i.flags|=4)}else{m=d.nodeType===9?d:d.ownerDocument,r==="http://www.w3.org/1999/xhtml"&&(r=uf(a)),r==="http://www.w3.org/1999/xhtml"?a==="script"?(r=m.createElement("div"),r.innerHTML="<script><\/script>",r=r.removeChild(r.firstChild)):typeof u.is=="string"?r=m.createElement(a,{is:u.is}):(r=m.createElement(a),a==="select"&&(m=r,u.multiple?m.multiple=!0:u.size&&(m.size=u.size))):r=m.createElementNS(r,a),r[un]=i,r[ws]=u,km(r,i,!1,!1),i.stateNode=r;e:{switch(m=Xl(a,u),a){case"dialog":Ee("cancel",r),Ee("close",r),d=u;break;case"iframe":case"object":case"embed":Ee("load",r),d=u;break;case"video":case"audio":for(d=0;d<_s.length;d++)Ee(_s[d],r);d=u;break;case"source":Ee("error",r),d=u;break;case"img":case"image":case"link":Ee("error",r),Ee("load",r),d=u;break;case"details":Ee("toggle",r),d=u;break;case"input":nf(r,u),d=$l(r,u),Ee("invalid",r);break;case"option":d=u;break;case"select":r._wrapperState={wasMultiple:!!u.multiple},d=j({},u,{value:void 0}),Ee("invalid",r);break;case"textarea":of(r,u),d=Gl(r,u),Ee("invalid",r);break;default:d=u}Yl(a,d),_=d;for(h in _)if(_.hasOwnProperty(h)){var k=_[h];h==="style"?hf(r,k):h==="dangerouslySetInnerHTML"?(k=k?k.__html:void 0,k!=null&&cf(r,k)):h==="children"?typeof k=="string"?(a!=="textarea"||k!=="")&&Ji(r,k):typeof k=="number"&&Ji(r,""+k):h!=="suppressContentEditableWarning"&&h!=="suppressHydrationWarning"&&h!=="autoFocus"&&(o.hasOwnProperty(h)?k!=null&&h==="onScroll"&&Ee("scroll",r):k!=null&&ie(r,h,k,m))}switch(a){case"input":So(r),sf(r,u,!1);break;case"textarea":So(r),lf(r);break;case"option":u.value!=null&&r.setAttribute("value",""+pe(u.value));break;case"select":r.multiple=!!u.multiple,h=u.value,h!=null?si(r,!!u.multiple,h,!1):u.defaultValue!=null&&si(r,!!u.multiple,u.defaultValue,!0);break;default:typeof d.onClick=="function"&&(r.onclick=Go)}switch(a){case"button":case"input":case"select":case"textarea":u=!!u.autoFocus;break e;case"img":u=!0;break e;default:u=!1}}u&&(i.flags|=4)}i.ref!==null&&(i.flags|=512,i.flags|=2097152)}return tt(i),null;case 6:if(r&&i.stateNode!=null)Cm(r,i,r.memoizedProps,u);else{if(typeof u!="string"&&i.stateNode===null)throw Error(n(166));if(a=Pr(Is.current),Pr(cn.current),ta(i)){if(u=i.stateNode,a=i.memoizedProps,u[un]=i,(h=u.nodeValue!==a)&&(r=Tt,r!==null))switch(r.tag){case 3:Ko(u.nodeValue,a,(r.mode&1)!==0);break;case 5:r.memoizedProps.suppressHydrationWarning!==!0&&Ko(u.nodeValue,a,(r.mode&1)!==0)}h&&(i.flags|=4)}else u=(a.nodeType===9?a:a.ownerDocument).createTextNode(u),u[un]=i,i.stateNode=u}return tt(i),null;case 13:if(Ce(Ne),u=i.memoizedState,r===null||r.memoizedState!==null&&r.memoizedState.dehydrated!==null){if(Ie&&Rt!==null&&(i.mode&1)!==0&&(i.flags&128)===0)Tp(),wi(),i.flags|=98560,h=!1;else if(h=ta(i),u!==null&&u.dehydrated!==null){if(r===null){if(!h)throw Error(n(318));if(h=i.memoizedState,h=h!==null?h.dehydrated:null,!h)throw Error(n(317));h[un]=i}else wi(),(i.flags&128)===0&&(i.memoizedState=null),i.flags|=4;tt(i),h=!1}else Kt!==null&&(Rc(Kt),Kt=null),h=!0;if(!h)return i.flags&65536?i:null}return(i.flags&128)!==0?(i.lanes=a,i):(u=u!==null,u!==(r!==null&&r.memoizedState!==null)&&u&&(i.child.flags|=8192,(i.mode&1)!==0&&(r===null||(Ne.current&1)!==0?je===0&&(je=3):Ac())),i.updateQueue!==null&&(i.flags|=4),tt(i),null);case 4:return Si(),gc(r,i),r===null&&ys(i.stateNode.containerInfo),tt(i),null;case 10:return Wu(i.type._context),tt(i),null;case 17:return ft(i.type)&&Yo(),tt(i),null;case 19:if(Ce(Ne),h=i.memoizedState,h===null)return tt(i),null;if(u=(i.flags&128)!==0,m=h.rendering,m===null)if(u)As(h,!1);else{if(je!==0||r!==null&&(r.flags&128)!==0)for(r=i.child;r!==null;){if(m=aa(r),m!==null){for(i.flags|=128,As(h,!1),u=m.updateQueue,u!==null&&(i.updateQueue=u,i.flags|=4),i.subtreeFlags=0,u=a,a=i.child;a!==null;)h=a,r=u,h.flags&=14680066,m=h.alternate,m===null?(h.childLanes=0,h.lanes=r,h.child=null,h.subtreeFlags=0,h.memoizedProps=null,h.memoizedState=null,h.updateQueue=null,h.dependencies=null,h.stateNode=null):(h.childLanes=m.childLanes,h.lanes=m.lanes,h.child=m.child,h.subtreeFlags=0,h.deletions=null,h.memoizedProps=m.memoizedProps,h.memoizedState=m.memoizedState,h.updateQueue=m.updateQueue,h.type=m.type,r=m.dependencies,h.dependencies=r===null?null:{lanes:r.lanes,firstContext:r.firstContext}),a=a.sibling;return ve(Ne,Ne.current&1|2),i.child}r=r.sibling}h.tail!==null&&De()>Ni&&(i.flags|=128,u=!0,As(h,!1),i.lanes=4194304)}else{if(!u)if(r=aa(m),r!==null){if(i.flags|=128,u=!0,a=r.updateQueue,a!==null&&(i.updateQueue=a,i.flags|=4),As(h,!0),h.tail===null&&h.tailMode==="hidden"&&!m.alternate&&!Ie)return tt(i),null}else 2*De()-h.renderingStartTime>Ni&&a!==1073741824&&(i.flags|=128,u=!0,As(h,!1),i.lanes=4194304);h.isBackwards?(m.sibling=i.child,i.child=m):(a=h.last,a!==null?a.sibling=m:i.child=m,h.last=m)}return h.tail!==null?(i=h.tail,h.rendering=i,h.tail=i.sibling,h.renderingStartTime=De(),i.sibling=null,a=Ne.current,ve(Ne,u?a&1|2:a&1),i):(tt(i),null);case 22:case 23:return Pc(),u=i.memoizedState!==null,r!==null&&r.memoizedState!==null!==u&&(i.flags|=8192),u&&(i.mode&1)!==0?(Nt&1073741824)!==0&&(tt(i),i.subtreeFlags&6&&(i.flags|=8192)):tt(i),null;case 24:return null;case 25:return null}throw Error(n(156,i.tag))}function uw(r,i){switch(Uu(i),i.tag){case 1:return ft(i.type)&&Yo(),r=i.flags,r&65536?(i.flags=r&-65537|128,i):null;case 3:return Si(),Ce(ht),Ce(Ze),Xu(),r=i.flags,(r&65536)!==0&&(r&128)===0?(i.flags=r&-65537|128,i):null;case 5:return Qu(i),null;case 13:if(Ce(Ne),r=i.memoizedState,r!==null&&r.dehydrated!==null){if(i.alternate===null)throw Error(n(340));wi()}return r=i.flags,r&65536?(i.flags=r&-65537|128,i):null;case 19:return Ce(Ne),null;case 4:return Si(),null;case 10:return Wu(i.type._context),null;case 22:case 23:return Pc(),null;case 24:return null;default:return null}}var ga=!1,nt=!1,cw=typeof WeakSet=="function"?WeakSet:Set,B=null;function Ti(r,i){var a=r.ref;if(a!==null)if(typeof a=="function")try{a(null)}catch(u){Oe(r,i,u)}else a.current=null}function _c(r,i,a){try{a()}catch(u){Oe(r,i,u)}}var Sm=!1;function dw(r,i){if(Pu=Lo,r=np(),ku(r)){if("selectionStart"in r)var a={start:r.selectionStart,end:r.selectionEnd};else e:{a=(a=r.ownerDocument)&&a.defaultView||window;var u=a.getSelection&&a.getSelection();if(u&&u.rangeCount!==0){a=u.anchorNode;var d=u.anchorOffset,h=u.focusNode;u=u.focusOffset;try{a.nodeType,h.nodeType}catch{a=null;break e}var m=0,_=-1,k=-1,T=0,A=0,O=r,N=null;t:for(;;){for(var F;O!==a||d!==0&&O.nodeType!==3||(_=m+d),O!==h||u!==0&&O.nodeType!==3||(k=m+u),O.nodeType===3&&(m+=O.nodeValue.length),(F=O.firstChild)!==null;)N=O,O=F;for(;;){if(O===r)break t;if(N===a&&++T===d&&(_=m),N===h&&++A===u&&(k=m),(F=O.nextSibling)!==null)break;O=N,N=O.parentNode}O=F}a=_===-1||k===-1?null:{start:_,end:k}}else a=null}a=a||{start:0,end:0}}else a=null;for(Au={focusedElem:r,selectionRange:a},Lo=!1,B=i;B!==null;)if(i=B,r=i.child,(i.subtreeFlags&1028)!==0&&r!==null)r.return=i,B=r;else for(;B!==null;){i=B;try{var V=i.alternate;if((i.flags&1024)!==0)switch(i.tag){case 0:case 11:case 15:break;case 1:if(V!==null){var H=V.memoizedProps,Le=V.memoizedState,S=i.stateNode,E=S.getSnapshotBeforeUpdate(i.elementType===i.type?H:Gt(i.type,H),Le);S.__reactInternalSnapshotBeforeUpdate=E}break;case 3:var I=i.stateNode.containerInfo;I.nodeType===1?I.textContent="":I.nodeType===9&&I.documentElement&&I.removeChild(I.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(n(163))}}catch(b){Oe(i,i.return,b)}if(r=i.sibling,r!==null){r.return=i.return,B=r;break}B=i.return}return V=Sm,Sm=!1,V}function xs(r,i,a){var u=i.updateQueue;if(u=u!==null?u.lastEffect:null,u!==null){var d=u=u.next;do{if((d.tag&r)===r){var h=d.destroy;d.destroy=void 0,h!==void 0&&_c(i,a,h)}d=d.next}while(d!==u)}}function _a(r,i){if(i=i.updateQueue,i=i!==null?i.lastEffect:null,i!==null){var a=i=i.next;do{if((a.tag&r)===r){var u=a.create;a.destroy=u()}a=a.next}while(a!==i)}}function yc(r){var i=r.ref;if(i!==null){var a=r.stateNode;switch(r.tag){case 5:r=a;break;default:r=a}typeof i=="function"?i(r):i.current=r}}function Im(r){var i=r.alternate;i!==null&&(r.alternate=null,Im(i)),r.child=null,r.deletions=null,r.sibling=null,r.tag===5&&(i=r.stateNode,i!==null&&(delete i[un],delete i[ws],delete i[bu],delete i[K0],delete i[G0])),r.stateNode=null,r.return=null,r.dependencies=null,r.memoizedProps=null,r.memoizedState=null,r.pendingProps=null,r.stateNode=null,r.updateQueue=null}function Tm(r){return r.tag===5||r.tag===3||r.tag===4}function Rm(r){e:for(;;){for(;r.sibling===null;){if(r.return===null||Tm(r.return))return null;r=r.return}for(r.sibling.return=r.return,r=r.sibling;r.tag!==5&&r.tag!==6&&r.tag!==18;){if(r.flags&2||r.child===null||r.tag===4)continue e;r.child.return=r,r=r.child}if(!(r.flags&2))return r.stateNode}}function vc(r,i,a){var u=r.tag;if(u===5||u===6)r=r.stateNode,i?a.nodeType===8?a.parentNode.insertBefore(r,i):a.insertBefore(r,i):(a.nodeType===8?(i=a.parentNode,i.insertBefore(r,a)):(i=a,i.appendChild(r)),a=a._reactRootContainer,a!=null||i.onclick!==null||(i.onclick=Go));else if(u!==4&&(r=r.child,r!==null))for(vc(r,i,a),r=r.sibling;r!==null;)vc(r,i,a),r=r.sibling}function wc(r,i,a){var u=r.tag;if(u===5||u===6)r=r.stateNode,i?a.insertBefore(r,i):a.appendChild(r);else if(u!==4&&(r=r.child,r!==null))for(wc(r,i,a),r=r.sibling;r!==null;)wc(r,i,a),r=r.sibling}var Xe=null,Qt=!1;function Qn(r,i,a){for(a=a.child;a!==null;)Nm(r,i,a),a=a.sibling}function Nm(r,i,a){if(ln&&typeof ln.onCommitFiberUnmount=="function")try{ln.onCommitFiberUnmount(Ao,a)}catch{}switch(a.tag){case 5:nt||Ti(a,i);case 6:var u=Xe,d=Qt;Xe=null,Qn(r,i,a),Xe=u,Qt=d,Xe!==null&&(Qt?(r=Xe,a=a.stateNode,r.nodeType===8?r.parentNode.removeChild(a):r.removeChild(a)):Xe.removeChild(a.stateNode));break;case 18:Xe!==null&&(Qt?(r=Xe,a=a.stateNode,r.nodeType===8?Mu(r.parentNode,a):r.nodeType===1&&Mu(r,a),us(r)):Mu(Xe,a.stateNode));break;case 4:u=Xe,d=Qt,Xe=a.stateNode.containerInfo,Qt=!0,Qn(r,i,a),Xe=u,Qt=d;break;case 0:case 11:case 14:case 15:if(!nt&&(u=a.updateQueue,u!==null&&(u=u.lastEffect,u!==null))){d=u=u.next;do{var h=d,m=h.destroy;h=h.tag,m!==void 0&&((h&2)!==0||(h&4)!==0)&&_c(a,i,m),d=d.next}while(d!==u)}Qn(r,i,a);break;case 1:if(!nt&&(Ti(a,i),u=a.stateNode,typeof u.componentWillUnmount=="function"))try{u.props=a.memoizedProps,u.state=a.memoizedState,u.componentWillUnmount()}catch(_){Oe(a,i,_)}Qn(r,i,a);break;case 21:Qn(r,i,a);break;case 22:a.mode&1?(nt=(u=nt)||a.memoizedState!==null,Qn(r,i,a),nt=u):Qn(r,i,a);break;default:Qn(r,i,a)}}function Pm(r){var i=r.updateQueue;if(i!==null){r.updateQueue=null;var a=r.stateNode;a===null&&(a=r.stateNode=new cw),i.forEach(function(u){var d=ww.bind(null,r,u);a.has(u)||(a.add(u),u.then(d,d))})}}function Yt(r,i){var a=i.deletions;if(a!==null)for(var u=0;u<a.length;u++){var d=a[u];try{var h=r,m=i,_=m;e:for(;_!==null;){switch(_.tag){case 5:Xe=_.stateNode,Qt=!1;break e;case 3:Xe=_.stateNode.containerInfo,Qt=!0;break e;case 4:Xe=_.stateNode.containerInfo,Qt=!0;break e}_=_.return}if(Xe===null)throw Error(n(160));Nm(h,m,d),Xe=null,Qt=!1;var k=d.alternate;k!==null&&(k.return=null),d.return=null}catch(T){Oe(d,i,T)}}if(i.subtreeFlags&12854)for(i=i.child;i!==null;)Am(i,r),i=i.sibling}function Am(r,i){var a=r.alternate,u=r.flags;switch(r.tag){case 0:case 11:case 14:case 15:if(Yt(i,r),hn(r),u&4){try{xs(3,r,r.return),_a(3,r)}catch(H){Oe(r,r.return,H)}try{xs(5,r,r.return)}catch(H){Oe(r,r.return,H)}}break;case 1:Yt(i,r),hn(r),u&512&&a!==null&&Ti(a,a.return);break;case 5:if(Yt(i,r),hn(r),u&512&&a!==null&&Ti(a,a.return),r.flags&32){var d=r.stateNode;try{Ji(d,"")}catch(H){Oe(r,r.return,H)}}if(u&4&&(d=r.stateNode,d!=null)){var h=r.memoizedProps,m=a!==null?a.memoizedProps:h,_=r.type,k=r.updateQueue;if(r.updateQueue=null,k!==null)try{_==="input"&&h.type==="radio"&&h.name!=null&&rf(d,h),Xl(_,m);var T=Xl(_,h);for(m=0;m<k.length;m+=2){var A=k[m],O=k[m+1];A==="style"?hf(d,O):A==="dangerouslySetInnerHTML"?cf(d,O):A==="children"?Ji(d,O):ie(d,A,O,T)}switch(_){case"input":ql(d,h);break;case"textarea":af(d,h);break;case"select":var N=d._wrapperState.wasMultiple;d._wrapperState.wasMultiple=!!h.multiple;var F=h.value;F!=null?si(d,!!h.multiple,F,!1):N!==!!h.multiple&&(h.defaultValue!=null?si(d,!!h.multiple,h.defaultValue,!0):si(d,!!h.multiple,h.multiple?[]:"",!1))}d[ws]=h}catch(H){Oe(r,r.return,H)}}break;case 6:if(Yt(i,r),hn(r),u&4){if(r.stateNode===null)throw Error(n(162));d=r.stateNode,h=r.memoizedProps;try{d.nodeValue=h}catch(H){Oe(r,r.return,H)}}break;case 3:if(Yt(i,r),hn(r),u&4&&a!==null&&a.memoizedState.isDehydrated)try{us(i.containerInfo)}catch(H){Oe(r,r.return,H)}break;case 4:Yt(i,r),hn(r);break;case 13:Yt(i,r),hn(r),d=r.child,d.flags&8192&&(h=d.memoizedState!==null,d.stateNode.isHidden=h,!h||d.alternate!==null&&d.alternate.memoizedState!==null||(Cc=De())),u&4&&Pm(r);break;case 22:if(A=a!==null&&a.memoizedState!==null,r.mode&1?(nt=(T=nt)||A,Yt(i,r),nt=T):Yt(i,r),hn(r),u&8192){if(T=r.memoizedState!==null,(r.stateNode.isHidden=T)&&!A&&(r.mode&1)!==0)for(B=r,A=r.child;A!==null;){for(O=B=A;B!==null;){switch(N=B,F=N.child,N.tag){case 0:case 11:case 14:case 15:xs(4,N,N.return);break;case 1:Ti(N,N.return);var V=N.stateNode;if(typeof V.componentWillUnmount=="function"){u=N,a=N.return;try{i=u,V.props=i.memoizedProps,V.state=i.memoizedState,V.componentWillUnmount()}catch(H){Oe(u,a,H)}}break;case 5:Ti(N,N.return);break;case 22:if(N.memoizedState!==null){Mm(O);continue}}F!==null?(F.return=N,B=F):Mm(O)}A=A.sibling}e:for(A=null,O=r;;){if(O.tag===5){if(A===null){A=O;try{d=O.stateNode,T?(h=d.style,typeof h.setProperty=="function"?h.setProperty("display","none","important"):h.display="none"):(_=O.stateNode,k=O.memoizedProps.style,m=k!=null&&k.hasOwnProperty("display")?k.display:null,_.style.display=df("display",m))}catch(H){Oe(r,r.return,H)}}}else if(O.tag===6){if(A===null)try{O.stateNode.nodeValue=T?"":O.memoizedProps}catch(H){Oe(r,r.return,H)}}else if((O.tag!==22&&O.tag!==23||O.memoizedState===null||O===r)&&O.child!==null){O.child.return=O,O=O.child;continue}if(O===r)break e;for(;O.sibling===null;){if(O.return===null||O.return===r)break e;A===O&&(A=null),O=O.return}A===O&&(A=null),O.sibling.return=O.return,O=O.sibling}}break;case 19:Yt(i,r),hn(r),u&4&&Pm(r);break;case 21:break;default:Yt(i,r),hn(r)}}function hn(r){var i=r.flags;if(i&2){try{e:{for(var a=r.return;a!==null;){if(Tm(a)){var u=a;break e}a=a.return}throw Error(n(160))}switch(u.tag){case 5:var d=u.stateNode;u.flags&32&&(Ji(d,""),u.flags&=-33);var h=Rm(r);wc(r,h,d);break;case 3:case 4:var m=u.stateNode.containerInfo,_=Rm(r);vc(r,_,m);break;default:throw Error(n(161))}}catch(k){Oe(r,r.return,k)}r.flags&=-3}i&4096&&(r.flags&=-4097)}function hw(r,i,a){B=r,xm(r)}function xm(r,i,a){for(var u=(r.mode&1)!==0;B!==null;){var d=B,h=d.child;if(d.tag===22&&u){var m=d.memoizedState!==null||ga;if(!m){var _=d.alternate,k=_!==null&&_.memoizedState!==null||nt;_=ga;var T=nt;if(ga=m,(nt=k)&&!T)for(B=d;B!==null;)m=B,k=m.child,m.tag===22&&m.memoizedState!==null?bm(d):k!==null?(k.return=m,B=k):bm(d);for(;h!==null;)B=h,xm(h),h=h.sibling;B=d,ga=_,nt=T}Om(r)}else(d.subtreeFlags&8772)!==0&&h!==null?(h.return=d,B=h):Om(r)}}function Om(r){for(;B!==null;){var i=B;if((i.flags&8772)!==0){var a=i.alternate;try{if((i.flags&8772)!==0)switch(i.tag){case 0:case 11:case 15:nt||_a(5,i);break;case 1:var u=i.stateNode;if(i.flags&4&&!nt)if(a===null)u.componentDidMount();else{var d=i.elementType===i.type?a.memoizedProps:Gt(i.type,a.memoizedProps);u.componentDidUpdate(d,a.memoizedState,u.__reactInternalSnapshotBeforeUpdate)}var h=i.updateQueue;h!==null&&Mp(i,h,u);break;case 3:var m=i.updateQueue;if(m!==null){if(a=null,i.child!==null)switch(i.child.tag){case 5:a=i.child.stateNode;break;case 1:a=i.child.stateNode}Mp(i,m,a)}break;case 5:var _=i.stateNode;if(a===null&&i.flags&4){a=_;var k=i.memoizedProps;switch(i.type){case"button":case"input":case"select":case"textarea":k.autoFocus&&a.focus();break;case"img":k.src&&(a.src=k.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(i.memoizedState===null){var T=i.alternate;if(T!==null){var A=T.memoizedState;if(A!==null){var O=A.dehydrated;O!==null&&us(O)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(n(163))}nt||i.flags&512&&yc(i)}catch(N){Oe(i,i.return,N)}}if(i===r){B=null;break}if(a=i.sibling,a!==null){a.return=i.return,B=a;break}B=i.return}}function Mm(r){for(;B!==null;){var i=B;if(i===r){B=null;break}var a=i.sibling;if(a!==null){a.return=i.return,B=a;break}B=i.return}}function bm(r){for(;B!==null;){var i=B;try{switch(i.tag){case 0:case 11:case 15:var a=i.return;try{_a(4,i)}catch(k){Oe(i,a,k)}break;case 1:var u=i.stateNode;if(typeof u.componentDidMount=="function"){var d=i.return;try{u.componentDidMount()}catch(k){Oe(i,d,k)}}var h=i.return;try{yc(i)}catch(k){Oe(i,h,k)}break;case 5:var m=i.return;try{yc(i)}catch(k){Oe(i,m,k)}}}catch(k){Oe(i,i.return,k)}if(i===r){B=null;break}var _=i.sibling;if(_!==null){_.return=i.return,B=_;break}B=i.return}}var fw=Math.ceil,ya=ee.ReactCurrentDispatcher,kc=ee.ReactCurrentOwner,Lt=ee.ReactCurrentBatchConfig,se=0,$e=null,Fe=null,Je=0,Nt=0,Ri=Wn(0),je=0,Os=null,xr=0,va=0,Ec=0,Ms=null,mt=null,Cc=0,Ni=1/0,Rn=null,wa=!1,Sc=null,Yn=null,ka=!1,Xn=null,Ea=0,bs=0,Ic=null,Ca=-1,Sa=0;function ot(){return(se&6)!==0?De():Ca!==-1?Ca:Ca=De()}function Jn(r){return(r.mode&1)===0?1:(se&2)!==0&&Je!==0?Je&-Je:Y0.transition!==null?(Sa===0&&(Sa=Rf()),Sa):(r=me,r!==0||(r=window.event,r=r===void 0?16:Lf(r.type)),r)}function Xt(r,i,a,u){if(50<bs)throw bs=0,Ic=null,Error(n(185));is(r,a,u),((se&2)===0||r!==$e)&&(r===$e&&((se&2)===0&&(va|=a),je===4&&Zn(r,Je)),gt(r,u),a===1&&se===0&&(i.mode&1)===0&&(Ni=De()+500,Jo&&qn()))}function gt(r,i){var a=r.callbackNode;Y1(r,i);var u=Mo(r,r===$e?Je:0);if(u===0)a!==null&&Sf(a),r.callbackNode=null,r.callbackPriority=0;else if(i=u&-u,r.callbackPriority!==i){if(a!=null&&Sf(a),i===1)r.tag===0?Q0(Lm.bind(null,r)):kp(Lm.bind(null,r)),$0(function(){(se&6)===0&&qn()}),a=null;else{switch(Nf(u)){case 1:a=iu;break;case 4:a=If;break;case 16:a=Po;break;case 536870912:a=Tf;break;default:a=Po}a=Wm(a,Dm.bind(null,r))}r.callbackPriority=i,r.callbackNode=a}}function Dm(r,i){if(Ca=-1,Sa=0,(se&6)!==0)throw Error(n(327));var a=r.callbackNode;if(Pi()&&r.callbackNode!==a)return null;var u=Mo(r,r===$e?Je:0);if(u===0)return null;if((u&30)!==0||(u&r.expiredLanes)!==0||i)i=Ia(r,u);else{i=u;var d=se;se|=2;var h=Um();($e!==r||Je!==i)&&(Rn=null,Ni=De()+500,Mr(r,i));do try{gw();break}catch(_){Fm(r,_)}while(!0);Hu(),ya.current=h,se=d,Fe!==null?i=0:($e=null,Je=0,i=je)}if(i!==0){if(i===2&&(d=su(r),d!==0&&(u=d,i=Tc(r,d))),i===1)throw a=Os,Mr(r,0),Zn(r,u),gt(r,De()),a;if(i===6)Zn(r,u);else{if(d=r.current.alternate,(u&30)===0&&!pw(d)&&(i=Ia(r,u),i===2&&(h=su(r),h!==0&&(u=h,i=Tc(r,h))),i===1))throw a=Os,Mr(r,0),Zn(r,u),gt(r,De()),a;switch(r.finishedWork=d,r.finishedLanes=u,i){case 0:case 1:throw Error(n(345));case 2:br(r,mt,Rn);break;case 3:if(Zn(r,u),(u&130023424)===u&&(i=Cc+500-De(),10<i)){if(Mo(r,0)!==0)break;if(d=r.suspendedLanes,(d&u)!==u){ot(),r.pingedLanes|=r.suspendedLanes&d;break}r.timeoutHandle=Ou(br.bind(null,r,mt,Rn),i);break}br(r,mt,Rn);break;case 4:if(Zn(r,u),(u&4194240)===u)break;for(i=r.eventTimes,d=-1;0<u;){var m=31-$t(u);h=1<<m,m=i[m],m>d&&(d=m),u&=~h}if(u=d,u=De()-u,u=(120>u?120:480>u?480:1080>u?1080:1920>u?1920:3e3>u?3e3:4320>u?4320:1960*fw(u/1960))-u,10<u){r.timeoutHandle=Ou(br.bind(null,r,mt,Rn),u);break}br(r,mt,Rn);break;case 5:br(r,mt,Rn);break;default:throw Error(n(329))}}}return gt(r,De()),r.callbackNode===a?Dm.bind(null,r):null}function Tc(r,i){var a=Ms;return r.current.memoizedState.isDehydrated&&(Mr(r,i).flags|=256),r=Ia(r,i),r!==2&&(i=mt,mt=a,i!==null&&Rc(i)),r}function Rc(r){mt===null?mt=r:mt.push.apply(mt,r)}function pw(r){for(var i=r;;){if(i.flags&16384){var a=i.updateQueue;if(a!==null&&(a=a.stores,a!==null))for(var u=0;u<a.length;u++){var d=a[u],h=d.getSnapshot;d=d.value;try{if(!qt(h(),d))return!1}catch{return!1}}}if(a=i.child,i.subtreeFlags&16384&&a!==null)a.return=i,i=a;else{if(i===r)break;for(;i.sibling===null;){if(i.return===null||i.return===r)return!0;i=i.return}i.sibling.return=i.return,i=i.sibling}}return!0}function Zn(r,i){for(i&=~Ec,i&=~va,r.suspendedLanes|=i,r.pingedLanes&=~i,r=r.expirationTimes;0<i;){var a=31-$t(i),u=1<<a;r[a]=-1,i&=~u}}function Lm(r){if((se&6)!==0)throw Error(n(327));Pi();var i=Mo(r,0);if((i&1)===0)return gt(r,De()),null;var a=Ia(r,i);if(r.tag!==0&&a===2){var u=su(r);u!==0&&(i=u,a=Tc(r,u))}if(a===1)throw a=Os,Mr(r,0),Zn(r,i),gt(r,De()),a;if(a===6)throw Error(n(345));return r.finishedWork=r.current.alternate,r.finishedLanes=i,br(r,mt,Rn),gt(r,De()),null}function Nc(r,i){var a=se;se|=1;try{return r(i)}finally{se=a,se===0&&(Ni=De()+500,Jo&&qn())}}function Or(r){Xn!==null&&Xn.tag===0&&(se&6)===0&&Pi();var i=se;se|=1;var a=Lt.transition,u=me;try{if(Lt.transition=null,me=1,r)return r()}finally{me=u,Lt.transition=a,se=i,(se&6)===0&&qn()}}function Pc(){Nt=Ri.current,Ce(Ri)}function Mr(r,i){r.finishedWork=null,r.finishedLanes=0;var a=r.timeoutHandle;if(a!==-1&&(r.timeoutHandle=-1,W0(a)),Fe!==null)for(a=Fe.return;a!==null;){var u=a;switch(Uu(u),u.tag){case 1:u=u.type.childContextTypes,u!=null&&Yo();break;case 3:Si(),Ce(ht),Ce(Ze),Xu();break;case 5:Qu(u);break;case 4:Si();break;case 13:Ce(Ne);break;case 19:Ce(Ne);break;case 10:Wu(u.type._context);break;case 22:case 23:Pc()}a=a.return}if($e=r,Fe=r=er(r.current,null),Je=Nt=i,je=0,Os=null,Ec=va=xr=0,mt=Ms=null,Nr!==null){for(i=0;i<Nr.length;i++)if(a=Nr[i],u=a.interleaved,u!==null){a.interleaved=null;var d=u.next,h=a.pending;if(h!==null){var m=h.next;h.next=d,u.next=m}a.pending=u}Nr=null}return r}function Fm(r,i){do{var a=Fe;try{if(Hu(),la.current=ha,ua){for(var u=Pe.memoizedState;u!==null;){var d=u.queue;d!==null&&(d.pending=null),u=u.next}ua=!1}if(Ar=0,We=Be=Pe=null,Ts=!1,Rs=0,kc.current=null,a===null||a.return===null){je=1,Os=i,Fe=null;break}e:{var h=r,m=a.return,_=a,k=i;if(i=Je,_.flags|=32768,k!==null&&typeof k=="object"&&typeof k.then=="function"){var T=k,A=_,O=A.tag;if((A.mode&1)===0&&(O===0||O===11||O===15)){var N=A.alternate;N?(A.updateQueue=N.updateQueue,A.memoizedState=N.memoizedState,A.lanes=N.lanes):(A.updateQueue=null,A.memoizedState=null)}var F=lm(m);if(F!==null){F.flags&=-257,um(F,m,_,h,i),F.mode&1&&am(h,T,i),i=F,k=T;var V=i.updateQueue;if(V===null){var H=new Set;H.add(k),i.updateQueue=H}else V.add(k);break e}else{if((i&1)===0){am(h,T,i),Ac();break e}k=Error(n(426))}}else if(Ie&&_.mode&1){var Le=lm(m);if(Le!==null){(Le.flags&65536)===0&&(Le.flags|=256),um(Le,m,_,h,i),ju(Ii(k,_));break e}}h=k=Ii(k,_),je!==4&&(je=2),Ms===null?Ms=[h]:Ms.push(h),h=m;do{switch(h.tag){case 3:h.flags|=65536,i&=-i,h.lanes|=i;var S=sm(h,k,i);Op(h,S);break e;case 1:_=k;var E=h.type,I=h.stateNode;if((h.flags&128)===0&&(typeof E.getDerivedStateFromError=="function"||I!==null&&typeof I.componentDidCatch=="function"&&(Yn===null||!Yn.has(I)))){h.flags|=65536,i&=-i,h.lanes|=i;var b=om(h,_,i);Op(h,b);break e}}h=h.return}while(h!==null)}Bm(a)}catch(W){i=W,Fe===a&&a!==null&&(Fe=a=a.return);continue}break}while(!0)}function Um(){var r=ya.current;return ya.current=ha,r===null?ha:r}function Ac(){(je===0||je===3||je===2)&&(je=4),$e===null||(xr&268435455)===0&&(va&268435455)===0||Zn($e,Je)}function Ia(r,i){var a=se;se|=2;var u=Um();($e!==r||Je!==i)&&(Rn=null,Mr(r,i));do try{mw();break}catch(d){Fm(r,d)}while(!0);if(Hu(),se=a,ya.current=u,Fe!==null)throw Error(n(261));return $e=null,Je=0,je}function mw(){for(;Fe!==null;)zm(Fe)}function gw(){for(;Fe!==null&&!j1();)zm(Fe)}function zm(r){var i=Hm(r.alternate,r,Nt);r.memoizedProps=r.pendingProps,i===null?Bm(r):Fe=i,kc.current=null}function Bm(r){var i=r;do{var a=i.alternate;if(r=i.return,(i.flags&32768)===0){if(a=lw(a,i,Nt),a!==null){Fe=a;return}}else{if(a=uw(a,i),a!==null){a.flags&=32767,Fe=a;return}if(r!==null)r.flags|=32768,r.subtreeFlags=0,r.deletions=null;else{je=6,Fe=null;return}}if(i=i.sibling,i!==null){Fe=i;return}Fe=i=r}while(i!==null);je===0&&(je=5)}function br(r,i,a){var u=me,d=Lt.transition;try{Lt.transition=null,me=1,_w(r,i,a,u)}finally{Lt.transition=d,me=u}return null}function _w(r,i,a,u){do Pi();while(Xn!==null);if((se&6)!==0)throw Error(n(327));a=r.finishedWork;var d=r.finishedLanes;if(a===null)return null;if(r.finishedWork=null,r.finishedLanes=0,a===r.current)throw Error(n(177));r.callbackNode=null,r.callbackPriority=0;var h=a.lanes|a.childLanes;if(X1(r,h),r===$e&&(Fe=$e=null,Je=0),(a.subtreeFlags&2064)===0&&(a.flags&2064)===0||ka||(ka=!0,Wm(Po,function(){return Pi(),null})),h=(a.flags&15990)!==0,(a.subtreeFlags&15990)!==0||h){h=Lt.transition,Lt.transition=null;var m=me;me=1;var _=se;se|=4,kc.current=null,dw(r,a),Am(a,r),F0(Au),Lo=!!Pu,Au=Pu=null,r.current=a,hw(a),V1(),se=_,me=m,Lt.transition=h}else r.current=a;if(ka&&(ka=!1,Xn=r,Ea=d),h=r.pendingLanes,h===0&&(Yn=null),$1(a.stateNode),gt(r,De()),i!==null)for(u=r.onRecoverableError,a=0;a<i.length;a++)d=i[a],u(d.value,{componentStack:d.stack,digest:d.digest});if(wa)throw wa=!1,r=Sc,Sc=null,r;return(Ea&1)!==0&&r.tag!==0&&Pi(),h=r.pendingLanes,(h&1)!==0?r===Ic?bs++:(bs=0,Ic=r):bs=0,qn(),null}function Pi(){if(Xn!==null){var r=Nf(Ea),i=Lt.transition,a=me;try{if(Lt.transition=null,me=16>r?16:r,Xn===null)var u=!1;else{if(r=Xn,Xn=null,Ea=0,(se&6)!==0)throw Error(n(331));var d=se;for(se|=4,B=r.current;B!==null;){var h=B,m=h.child;if((B.flags&16)!==0){var _=h.deletions;if(_!==null){for(var k=0;k<_.length;k++){var T=_[k];for(B=T;B!==null;){var A=B;switch(A.tag){case 0:case 11:case 15:xs(8,A,h)}var O=A.child;if(O!==null)O.return=A,B=O;else for(;B!==null;){A=B;var N=A.sibling,F=A.return;if(Im(A),A===T){B=null;break}if(N!==null){N.return=F,B=N;break}B=F}}}var V=h.alternate;if(V!==null){var H=V.child;if(H!==null){V.child=null;do{var Le=H.sibling;H.sibling=null,H=Le}while(H!==null)}}B=h}}if((h.subtreeFlags&2064)!==0&&m!==null)m.return=h,B=m;else e:for(;B!==null;){if(h=B,(h.flags&2048)!==0)switch(h.tag){case 0:case 11:case 15:xs(9,h,h.return)}var S=h.sibling;if(S!==null){S.return=h.return,B=S;break e}B=h.return}}var E=r.current;for(B=E;B!==null;){m=B;var I=m.child;if((m.subtreeFlags&2064)!==0&&I!==null)I.return=m,B=I;else e:for(m=E;B!==null;){if(_=B,(_.flags&2048)!==0)try{switch(_.tag){case 0:case 11:case 15:_a(9,_)}}catch(W){Oe(_,_.return,W)}if(_===m){B=null;break e}var b=_.sibling;if(b!==null){b.return=_.return,B=b;break e}B=_.return}}if(se=d,qn(),ln&&typeof ln.onPostCommitFiberRoot=="function")try{ln.onPostCommitFiberRoot(Ao,r)}catch{}u=!0}return u}finally{me=a,Lt.transition=i}}return!1}function jm(r,i,a){i=Ii(a,i),i=sm(r,i,1),r=Gn(r,i,1),i=ot(),r!==null&&(is(r,1,i),gt(r,i))}function Oe(r,i,a){if(r.tag===3)jm(r,r,a);else for(;i!==null;){if(i.tag===3){jm(i,r,a);break}else if(i.tag===1){var u=i.stateNode;if(typeof i.type.getDerivedStateFromError=="function"||typeof u.componentDidCatch=="function"&&(Yn===null||!Yn.has(u))){r=Ii(a,r),r=om(i,r,1),i=Gn(i,r,1),r=ot(),i!==null&&(is(i,1,r),gt(i,r));break}}i=i.return}}function yw(r,i,a){var u=r.pingCache;u!==null&&u.delete(i),i=ot(),r.pingedLanes|=r.suspendedLanes&a,$e===r&&(Je&a)===a&&(je===4||je===3&&(Je&130023424)===Je&&500>De()-Cc?Mr(r,0):Ec|=a),gt(r,i)}function Vm(r,i){i===0&&((r.mode&1)===0?i=1:(i=Oo,Oo<<=1,(Oo&130023424)===0&&(Oo=4194304)));var a=ot();r=Sn(r,i),r!==null&&(is(r,i,a),gt(r,a))}function vw(r){var i=r.memoizedState,a=0;i!==null&&(a=i.retryLane),Vm(r,a)}function ww(r,i){var a=0;switch(r.tag){case 13:var u=r.stateNode,d=r.memoizedState;d!==null&&(a=d.retryLane);break;case 19:u=r.stateNode;break;default:throw Error(n(314))}u!==null&&u.delete(i),Vm(r,a)}var Hm;Hm=function(r,i,a){if(r!==null)if(r.memoizedProps!==i.pendingProps||ht.current)pt=!0;else{if((r.lanes&a)===0&&(i.flags&128)===0)return pt=!1,aw(r,i,a);pt=(r.flags&131072)!==0}else pt=!1,Ie&&(i.flags&1048576)!==0&&Ep(i,ea,i.index);switch(i.lanes=0,i.tag){case 2:var u=i.type;ma(r,i),r=i.pendingProps;var d=_i(i,Ze.current);Ci(i,a),d=ec(null,i,u,r,d,a);var h=tc();return i.flags|=1,typeof d=="object"&&d!==null&&typeof d.render=="function"&&d.$$typeof===void 0?(i.tag=1,i.memoizedState=null,i.updateQueue=null,ft(u)?(h=!0,Xo(i)):h=!1,i.memoizedState=d.state!==null&&d.state!==void 0?d.state:null,Ku(i),d.updater=fa,i.stateNode=d,d._reactInternals=i,ac(i,u,r,a),i=dc(null,i,u,!0,h,a)):(i.tag=0,Ie&&h&&Fu(i),st(null,i,d,a),i=i.child),i;case 16:u=i.elementType;e:{switch(ma(r,i),r=i.pendingProps,d=u._init,u=d(u._payload),i.type=u,d=i.tag=Ew(u),r=Gt(u,r),d){case 0:i=cc(null,i,u,r,a);break e;case 1:i=mm(null,i,u,r,a);break e;case 11:i=cm(null,i,u,r,a);break e;case 14:i=dm(null,i,u,Gt(u.type,r),a);break e}throw Error(n(306,u,""))}return i;case 0:return u=i.type,d=i.pendingProps,d=i.elementType===u?d:Gt(u,d),cc(r,i,u,d,a);case 1:return u=i.type,d=i.pendingProps,d=i.elementType===u?d:Gt(u,d),mm(r,i,u,d,a);case 3:e:{if(gm(i),r===null)throw Error(n(387));u=i.pendingProps,h=i.memoizedState,d=h.element,xp(r,i),oa(i,u,null,a);var m=i.memoizedState;if(u=m.element,h.isDehydrated)if(h={element:u,isDehydrated:!1,cache:m.cache,pendingSuspenseBoundaries:m.pendingSuspenseBoundaries,transitions:m.transitions},i.updateQueue.baseState=h,i.memoizedState=h,i.flags&256){d=Ii(Error(n(423)),i),i=_m(r,i,u,a,d);break e}else if(u!==d){d=Ii(Error(n(424)),i),i=_m(r,i,u,a,d);break e}else for(Rt=Hn(i.stateNode.containerInfo.firstChild),Tt=i,Ie=!0,Kt=null,a=Pp(i,null,u,a),i.child=a;a;)a.flags=a.flags&-3|4096,a=a.sibling;else{if(wi(),u===d){i=Tn(r,i,a);break e}st(r,i,u,a)}i=i.child}return i;case 5:return bp(i),r===null&&Bu(i),u=i.type,d=i.pendingProps,h=r!==null?r.memoizedProps:null,m=d.children,xu(u,d)?m=null:h!==null&&xu(u,h)&&(i.flags|=32),pm(r,i),st(r,i,m,a),i.child;case 6:return r===null&&Bu(i),null;case 13:return ym(r,i,a);case 4:return Gu(i,i.stateNode.containerInfo),u=i.pendingProps,r===null?i.child=ki(i,null,u,a):st(r,i,u,a),i.child;case 11:return u=i.type,d=i.pendingProps,d=i.elementType===u?d:Gt(u,d),cm(r,i,u,d,a);case 7:return st(r,i,i.pendingProps,a),i.child;case 8:return st(r,i,i.pendingProps.children,a),i.child;case 12:return st(r,i,i.pendingProps.children,a),i.child;case 10:e:{if(u=i.type._context,d=i.pendingProps,h=i.memoizedProps,m=d.value,ve(ra,u._currentValue),u._currentValue=m,h!==null)if(qt(h.value,m)){if(h.children===d.children&&!ht.current){i=Tn(r,i,a);break e}}else for(h=i.child,h!==null&&(h.return=i);h!==null;){var _=h.dependencies;if(_!==null){m=h.child;for(var k=_.firstContext;k!==null;){if(k.context===u){if(h.tag===1){k=In(-1,a&-a),k.tag=2;var T=h.updateQueue;if(T!==null){T=T.shared;var A=T.pending;A===null?k.next=k:(k.next=A.next,A.next=k),T.pending=k}}h.lanes|=a,k=h.alternate,k!==null&&(k.lanes|=a),$u(h.return,a,i),_.lanes|=a;break}k=k.next}}else if(h.tag===10)m=h.type===i.type?null:h.child;else if(h.tag===18){if(m=h.return,m===null)throw Error(n(341));m.lanes|=a,_=m.alternate,_!==null&&(_.lanes|=a),$u(m,a,i),m=h.sibling}else m=h.child;if(m!==null)m.return=h;else for(m=h;m!==null;){if(m===i){m=null;break}if(h=m.sibling,h!==null){h.return=m.return,m=h;break}m=m.return}h=m}st(r,i,d.children,a),i=i.child}return i;case 9:return d=i.type,u=i.pendingProps.children,Ci(i,a),d=bt(d),u=u(d),i.flags|=1,st(r,i,u,a),i.child;case 14:return u=i.type,d=Gt(u,i.pendingProps),d=Gt(u.type,d),dm(r,i,u,d,a);case 15:return hm(r,i,i.type,i.pendingProps,a);case 17:return u=i.type,d=i.pendingProps,d=i.elementType===u?d:Gt(u,d),ma(r,i),i.tag=1,ft(u)?(r=!0,Xo(i)):r=!1,Ci(i,a),rm(i,u,d),ac(i,u,d,a),dc(null,i,u,!0,r,a);case 19:return wm(r,i,a);case 22:return fm(r,i,a)}throw Error(n(156,i.tag))};function Wm(r,i){return Cf(r,i)}function kw(r,i,a,u){this.tag=r,this.key=a,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=i,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=u,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Ft(r,i,a,u){return new kw(r,i,a,u)}function xc(r){return r=r.prototype,!(!r||!r.isReactComponent)}function Ew(r){if(typeof r=="function")return xc(r)?1:0;if(r!=null){if(r=r.$$typeof,r===on)return 11;if(r===an)return 14}return 2}function er(r,i){var a=r.alternate;return a===null?(a=Ft(r.tag,i,r.key,r.mode),a.elementType=r.elementType,a.type=r.type,a.stateNode=r.stateNode,a.alternate=r,r.alternate=a):(a.pendingProps=i,a.type=r.type,a.flags=0,a.subtreeFlags=0,a.deletions=null),a.flags=r.flags&14680064,a.childLanes=r.childLanes,a.lanes=r.lanes,a.child=r.child,a.memoizedProps=r.memoizedProps,a.memoizedState=r.memoizedState,a.updateQueue=r.updateQueue,i=r.dependencies,a.dependencies=i===null?null:{lanes:i.lanes,firstContext:i.firstContext},a.sibling=r.sibling,a.index=r.index,a.ref=r.ref,a}function Ta(r,i,a,u,d,h){var m=2;if(u=r,typeof r=="function")xc(r)&&(m=1);else if(typeof r=="string")m=5;else e:switch(r){case ze:return Dr(a.children,d,h,i);case He:m=8,d|=8;break;case xt:return r=Ft(12,a,i,d|2),r.elementType=xt,r.lanes=h,r;case Ct:return r=Ft(13,a,i,d),r.elementType=Ct,r.lanes=h,r;case Wt:return r=Ft(19,a,i,d),r.elementType=Wt,r.lanes=h,r;case xe:return Ra(a,d,h,i);default:if(typeof r=="object"&&r!==null)switch(r.$$typeof){case Ht:m=10;break e;case Er:m=9;break e;case on:m=11;break e;case an:m=14;break e;case dt:m=16,u=null;break e}throw Error(n(130,r==null?r:typeof r,""))}return i=Ft(m,a,i,d),i.elementType=r,i.type=u,i.lanes=h,i}function Dr(r,i,a,u){return r=Ft(7,r,u,i),r.lanes=a,r}function Ra(r,i,a,u){return r=Ft(22,r,u,i),r.elementType=xe,r.lanes=a,r.stateNode={isHidden:!1},r}function Oc(r,i,a){return r=Ft(6,r,null,i),r.lanes=a,r}function Mc(r,i,a){return i=Ft(4,r.children!==null?r.children:[],r.key,i),i.lanes=a,i.stateNode={containerInfo:r.containerInfo,pendingChildren:null,implementation:r.implementation},i}function Cw(r,i,a,u,d){this.tag=i,this.containerInfo=r,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=ou(0),this.expirationTimes=ou(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=ou(0),this.identifierPrefix=u,this.onRecoverableError=d,this.mutableSourceEagerHydrationData=null}function bc(r,i,a,u,d,h,m,_,k){return r=new Cw(r,i,a,_,k),i===1?(i=1,h===!0&&(i|=8)):i=0,h=Ft(3,null,null,i),r.current=h,h.stateNode=r,h.memoizedState={element:u,isDehydrated:a,cache:null,transitions:null,pendingSuspenseBoundaries:null},Ku(h),r}function Sw(r,i,a){var u=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:Re,key:u==null?null:""+u,children:r,containerInfo:i,implementation:a}}function $m(r){if(!r)return $n;r=r._reactInternals;e:{if(Cr(r)!==r||r.tag!==1)throw Error(n(170));var i=r;do{switch(i.tag){case 3:i=i.stateNode.context;break e;case 1:if(ft(i.type)){i=i.stateNode.__reactInternalMemoizedMergedChildContext;break e}}i=i.return}while(i!==null);throw Error(n(171))}if(r.tag===1){var a=r.type;if(ft(a))return vp(r,a,i)}return i}function qm(r,i,a,u,d,h,m,_,k){return r=bc(a,u,!0,r,d,h,m,_,k),r.context=$m(null),a=r.current,u=ot(),d=Jn(a),h=In(u,d),h.callback=i??null,Gn(a,h,d),r.current.lanes=d,is(r,d,u),gt(r,u),r}function Na(r,i,a,u){var d=i.current,h=ot(),m=Jn(d);return a=$m(a),i.context===null?i.context=a:i.pendingContext=a,i=In(h,m),i.payload={element:r},u=u===void 0?null:u,u!==null&&(i.callback=u),r=Gn(d,i,m),r!==null&&(Xt(r,d,m,h),sa(r,d,m)),m}function Pa(r){if(r=r.current,!r.child)return null;switch(r.child.tag){case 5:return r.child.stateNode;default:return r.child.stateNode}}function Km(r,i){if(r=r.memoizedState,r!==null&&r.dehydrated!==null){var a=r.retryLane;r.retryLane=a!==0&&a<i?a:i}}function Dc(r,i){Km(r,i),(r=r.alternate)&&Km(r,i)}function Iw(){return null}var Gm=typeof reportError=="function"?reportError:function(r){console.error(r)};function Lc(r){this._internalRoot=r}Aa.prototype.render=Lc.prototype.render=function(r){var i=this._internalRoot;if(i===null)throw Error(n(409));Na(r,i,null,null)},Aa.prototype.unmount=Lc.prototype.unmount=function(){var r=this._internalRoot;if(r!==null){this._internalRoot=null;var i=r.containerInfo;Or(function(){Na(null,r,null,null)}),i[wn]=null}};function Aa(r){this._internalRoot=r}Aa.prototype.unstable_scheduleHydration=function(r){if(r){var i=xf();r={blockedOn:null,target:r,priority:i};for(var a=0;a<Bn.length&&i!==0&&i<Bn[a].priority;a++);Bn.splice(a,0,r),a===0&&bf(r)}};function Fc(r){return!(!r||r.nodeType!==1&&r.nodeType!==9&&r.nodeType!==11)}function xa(r){return!(!r||r.nodeType!==1&&r.nodeType!==9&&r.nodeType!==11&&(r.nodeType!==8||r.nodeValue!==" react-mount-point-unstable "))}function Qm(){}function Tw(r,i,a,u,d){if(d){if(typeof u=="function"){var h=u;u=function(){var T=Pa(m);h.call(T)}}var m=qm(i,u,r,0,null,!1,!1,"",Qm);return r._reactRootContainer=m,r[wn]=m.current,ys(r.nodeType===8?r.parentNode:r),Or(),m}for(;d=r.lastChild;)r.removeChild(d);if(typeof u=="function"){var _=u;u=function(){var T=Pa(k);_.call(T)}}var k=bc(r,0,!1,null,null,!1,!1,"",Qm);return r._reactRootContainer=k,r[wn]=k.current,ys(r.nodeType===8?r.parentNode:r),Or(function(){Na(i,k,a,u)}),k}function Oa(r,i,a,u,d){var h=a._reactRootContainer;if(h){var m=h;if(typeof d=="function"){var _=d;d=function(){var k=Pa(m);_.call(k)}}Na(i,m,r,d)}else m=Tw(a,i,r,d,u);return Pa(m)}Pf=function(r){switch(r.tag){case 3:var i=r.stateNode;if(i.current.memoizedState.isDehydrated){var a=rs(i.pendingLanes);a!==0&&(au(i,a|1),gt(i,De()),(se&6)===0&&(Ni=De()+500,qn()))}break;case 13:Or(function(){var u=Sn(r,1);if(u!==null){var d=ot();Xt(u,r,1,d)}}),Dc(r,1)}},lu=function(r){if(r.tag===13){var i=Sn(r,134217728);if(i!==null){var a=ot();Xt(i,r,134217728,a)}Dc(r,134217728)}},Af=function(r){if(r.tag===13){var i=Jn(r),a=Sn(r,i);if(a!==null){var u=ot();Xt(a,r,i,u)}Dc(r,i)}},xf=function(){return me},Of=function(r,i){var a=me;try{return me=r,i()}finally{me=a}},eu=function(r,i,a){switch(i){case"input":if(ql(r,a),i=a.name,a.type==="radio"&&i!=null){for(a=r;a.parentNode;)a=a.parentNode;for(a=a.querySelectorAll("input[name="+JSON.stringify(""+i)+'][type="radio"]'),i=0;i<a.length;i++){var u=a[i];if(u!==r&&u.form===r.form){var d=Qo(u);if(!d)throw Error(n(90));tf(u),ql(u,d)}}}break;case"textarea":af(r,a);break;case"select":i=a.value,i!=null&&si(r,!!a.multiple,i,!1)}},gf=Nc,_f=Or;var Rw={usingClientEntryPoint:!1,Events:[ks,mi,Qo,pf,mf,Nc]},Ds={findFiberByHostInstance:Sr,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},Nw={bundleType:Ds.bundleType,version:Ds.version,rendererPackageName:Ds.rendererPackageName,rendererConfig:Ds.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:ee.ReactCurrentDispatcher,findHostInstanceByFiber:function(r){return r=kf(r),r===null?null:r.stateNode},findFiberByHostInstance:Ds.findFiberByHostInstance||Iw,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){var Ma=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!Ma.isDisabled&&Ma.supportsFiber)try{Ao=Ma.inject(Nw),ln=Ma}catch{}}return _t.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=Rw,_t.createPortal=function(r,i){var a=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!Fc(i))throw Error(n(200));return Sw(r,i,null,a)},_t.createRoot=function(r,i){if(!Fc(r))throw Error(n(299));var a=!1,u="",d=Gm;return i!=null&&(i.unstable_strictMode===!0&&(a=!0),i.identifierPrefix!==void 0&&(u=i.identifierPrefix),i.onRecoverableError!==void 0&&(d=i.onRecoverableError)),i=bc(r,1,!1,null,null,a,!1,u,d),r[wn]=i.current,ys(r.nodeType===8?r.parentNode:r),new Lc(i)},_t.findDOMNode=function(r){if(r==null)return null;if(r.nodeType===1)return r;var i=r._reactInternals;if(i===void 0)throw typeof r.render=="function"?Error(n(188)):(r=Object.keys(r).join(","),Error(n(268,r)));return r=kf(i),r=r===null?null:r.stateNode,r},_t.flushSync=function(r){return Or(r)},_t.hydrate=function(r,i,a){if(!xa(i))throw Error(n(200));return Oa(null,r,i,!0,a)},_t.hydrateRoot=function(r,i,a){if(!Fc(r))throw Error(n(405));var u=a!=null&&a.hydratedSources||null,d=!1,h="",m=Gm;if(a!=null&&(a.unstable_strictMode===!0&&(d=!0),a.identifierPrefix!==void 0&&(h=a.identifierPrefix),a.onRecoverableError!==void 0&&(m=a.onRecoverableError)),i=qm(i,null,r,1,a??null,d,!1,h,m),r[wn]=i.current,ys(r),u)for(r=0;r<u.length;r++)a=u[r],d=a._getVersion,d=d(a._source),i.mutableSourceEagerHydrationData==null?i.mutableSourceEagerHydrationData=[a,d]:i.mutableSourceEagerHydrationData.push(a,d);return new Aa(i)},_t.render=function(r,i,a){if(!xa(i))throw Error(n(200));return Oa(null,r,i,!1,a)},_t.unmountComponentAtNode=function(r){if(!xa(r))throw Error(n(40));return r._reactRootContainer?(Or(function(){Oa(null,null,r,!1,function(){r._reactRootContainer=null,r[wn]=null})}),!0):!1},_t.unstable_batchedUpdates=Nc,_t.unstable_renderSubtreeIntoContainer=function(r,i,a,u){if(!xa(a))throw Error(n(200));if(r==null||r._reactInternals===void 0)throw Error(n(38));return Oa(r,i,a,!1,u)},_t.version="18.3.1-next-f1338f8080-20240426",_t}var rg;function R_(){if(rg)return Bc.exports;rg=1;function t(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(t)}catch(e){console.error(e)}}return t(),Bc.exports=Dw(),Bc.exports}var ig;function Lw(){if(ig)return ba;ig=1;var t=R_();return ba.createRoot=t.createRoot,ba.hydrateRoot=t.hydrateRoot,ba}var Fw=Lw();const GP=T_(Fw),Uw=()=>{};var sg={};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const N_={NODE_ADMIN:!1,SDK_VERSION:"${JSCORE_VERSION}"};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const M=function(t,e){if(!t)throw Vi(e)},Vi=function(t){return new Error("Firebase Database ("+N_.SDK_VERSION+") INTERNAL ASSERT FAILED: "+t)};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const P_=function(t){const e=[];let n=0;for(let s=0;s<t.length;s++){let o=t.charCodeAt(s);o<128?e[n++]=o:o<2048?(e[n++]=o>>6|192,e[n++]=o&63|128):(o&64512)===55296&&s+1<t.length&&(t.charCodeAt(s+1)&64512)===56320?(o=65536+((o&1023)<<10)+(t.charCodeAt(++s)&1023),e[n++]=o>>18|240,e[n++]=o>>12&63|128,e[n++]=o>>6&63|128,e[n++]=o&63|128):(e[n++]=o>>12|224,e[n++]=o>>6&63|128,e[n++]=o&63|128)}return e},zw=function(t){const e=[];let n=0,s=0;for(;n<t.length;){const o=t[n++];if(o<128)e[s++]=String.fromCharCode(o);else if(o>191&&o<224){const l=t[n++];e[s++]=String.fromCharCode((o&31)<<6|l&63)}else if(o>239&&o<365){const l=t[n++],c=t[n++],f=t[n++],p=((o&7)<<18|(l&63)<<12|(c&63)<<6|f&63)-65536;e[s++]=String.fromCharCode(55296+(p>>10)),e[s++]=String.fromCharCode(56320+(p&1023))}else{const l=t[n++],c=t[n++];e[s++]=String.fromCharCode((o&15)<<12|(l&63)<<6|c&63)}}return e.join("")},Vd={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(t,e){if(!Array.isArray(t))throw Error("encodeByteArray takes an array as a parameter");this.init_();const n=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,s=[];for(let o=0;o<t.length;o+=3){const l=t[o],c=o+1<t.length,f=c?t[o+1]:0,p=o+2<t.length,g=p?t[o+2]:0,y=l>>2,v=(l&3)<<4|f>>4;let w=(f&15)<<2|g>>6,R=g&63;p||(R=64,c||(w=64)),s.push(n[y],n[v],n[w],n[R])}return s.join("")},encodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(t):this.encodeByteArray(P_(t),e)},decodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(t):zw(this.decodeStringToByteArray(t,e))},decodeStringToByteArray(t,e){this.init_();const n=e?this.charToByteMapWebSafe_:this.charToByteMap_,s=[];for(let o=0;o<t.length;){const l=n[t.charAt(o++)],f=o<t.length?n[t.charAt(o)]:0;++o;const g=o<t.length?n[t.charAt(o)]:64;++o;const v=o<t.length?n[t.charAt(o)]:64;if(++o,l==null||f==null||g==null||v==null)throw new Bw;const w=l<<2|f>>4;if(s.push(w),g!==64){const R=f<<4&240|g>>2;if(s.push(R),v!==64){const D=g<<6&192|v;s.push(D)}}}return s},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let t=0;t<this.ENCODED_VALS.length;t++)this.byteToCharMap_[t]=this.ENCODED_VALS.charAt(t),this.charToByteMap_[this.byteToCharMap_[t]]=t,this.byteToCharMapWebSafe_[t]=this.ENCODED_VALS_WEBSAFE.charAt(t),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[t]]=t,t>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(t)]=t,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(t)]=t)}}};class Bw extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}}const A_=function(t){const e=P_(t);return Vd.encodeByteArray(e,!0)},Wa=function(t){return A_(t).replace(/\./g,"")},$a=function(t){try{return Vd.decodeString(t,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function jw(t){return x_(void 0,t)}function x_(t,e){if(!(e instanceof Object))return e;switch(e.constructor){case Date:const n=e;return new Date(n.getTime());case Object:t===void 0&&(t={});break;case Array:t=[];break;default:return e}for(const n in e)!e.hasOwnProperty(n)||!Vw(n)||(t[n]=x_(t[n],e[n]));return t}function Vw(t){return t!=="__proto__"}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Hw(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ww=()=>Hw().__FIREBASE_DEFAULTS__,$w=()=>{if(typeof process>"u"||typeof sg>"u")return;const t=sg.__FIREBASE_DEFAULTS__;if(t)return JSON.parse(t)},qw=()=>{if(typeof document>"u")return;let t;try{t=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}const e=t&&$a(t[1]);return e&&JSON.parse(e)},Hd=()=>{try{return Uw()||Ww()||$w()||qw()}catch(t){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${t}`);return}},Kw=t=>{var e,n;return(n=(e=Hd())===null||e===void 0?void 0:e.emulatorHosts)===null||n===void 0?void 0:n[t]},O_=t=>{const e=Kw(t);if(!e)return;const n=e.lastIndexOf(":");if(n<=0||n+1===e.length)throw new Error(`Invalid host ${e} with no separate hostname and port!`);const s=parseInt(e.substring(n+1),10);return e[0]==="["?[e.substring(1,n-1),s]:[e.substring(0,n),s]},M_=()=>{var t;return(t=Hd())===null||t===void 0?void 0:t.config},Gw=t=>{var e;return(e=Hd())===null||e===void 0?void 0:e[`_${t}`]};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Pt{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,n)=>{this.resolve=e,this.reject=n})}wrapCallback(e){return(n,s)=>{n?this.reject(n):this.resolve(s),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(n):e(n,s))}}}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Jr(t){try{return(t.startsWith("http://")||t.startsWith("https://")?new URL(t).hostname:t).endsWith(".cloudworkstations.dev")}catch{return!1}}async function b_(t){return(await fetch(t,{credentials:"include"})).ok}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function D_(t,e){if(t.uid)throw new Error('The "uid" field is no longer supported by mockUserToken. Please use "sub" instead for Firebase Auth User ID.');const n={alg:"none",type:"JWT"},s=e||"demo-project",o=t.iat||0,l=t.sub||t.user_id;if(!l)throw new Error("mockUserToken must contain 'sub' or 'user_id' field!");const c=Object.assign({iss:`https://securetoken.google.com/${s}`,aud:s,iat:o,exp:o+3600,auth_time:o,sub:l,user_id:l,firebase:{sign_in_provider:"custom",identities:{}}},t);return[Wa(JSON.stringify(n)),Wa(JSON.stringify(c)),""].join(".")}const Vs={};function Qw(){const t={prod:[],emulator:[]};for(const e of Object.keys(Vs))Vs[e]?t.emulator.push(e):t.prod.push(e);return t}function Yw(t){let e=document.getElementById(t),n=!1;return e||(e=document.createElement("div"),e.setAttribute("id",t),n=!0),{created:n,element:e}}let og=!1;function L_(t,e){if(typeof window>"u"||typeof document>"u"||!Jr(window.location.host)||Vs[t]===e||Vs[t]||og)return;Vs[t]=e;function n(w){return`__firebase__banner__${w}`}const s="__firebase__banner",l=Qw().prod.length>0;function c(){const w=document.getElementById(s);w&&w.remove()}function f(w){w.style.display="flex",w.style.background="#7faaf0",w.style.position="fixed",w.style.bottom="5px",w.style.left="5px",w.style.padding=".5em",w.style.borderRadius="5px",w.style.alignItems="center"}function p(w,R){w.setAttribute("width","24"),w.setAttribute("id",R),w.setAttribute("height","24"),w.setAttribute("viewBox","0 0 24 24"),w.setAttribute("fill","none"),w.style.marginLeft="-6px"}function g(){const w=document.createElement("span");return w.style.cursor="pointer",w.style.marginLeft="16px",w.style.fontSize="24px",w.innerHTML=" &times;",w.onclick=()=>{og=!0,c()},w}function y(w,R){w.setAttribute("id",R),w.innerText="Learn more",w.href="https://firebase.google.com/docs/studio/preview-apps#preview-backend",w.setAttribute("target","__blank"),w.style.paddingLeft="5px",w.style.textDecoration="underline"}function v(){const w=Yw(s),R=n("text"),D=document.getElementById(R)||document.createElement("span"),U=n("learnmore"),z=document.getElementById(U)||document.createElement("a"),fe=n("preprendIcon"),ce=document.getElementById(fe)||document.createElementNS("http://www.w3.org/2000/svg","svg");if(w.created){const ie=w.element;f(ie),y(z,U);const ee=g();p(ce,fe),ie.append(ce,D,z,ee),document.body.appendChild(ie)}l?(D.innerText="Preview backend disconnected.",ce.innerHTML=`<g clip-path="url(#clip0_6013_33858)">
<path d="M4.8 17.6L12 5.6L19.2 17.6H4.8ZM6.91667 16.4H17.0833L12 7.93333L6.91667 16.4ZM12 15.6C12.1667 15.6 12.3056 15.5444 12.4167 15.4333C12.5389 15.3111 12.6 15.1667 12.6 15C12.6 14.8333 12.5389 14.6944 12.4167 14.5833C12.3056 14.4611 12.1667 14.4 12 14.4C11.8333 14.4 11.6889 14.4611 11.5667 14.5833C11.4556 14.6944 11.4 14.8333 11.4 15C11.4 15.1667 11.4556 15.3111 11.5667 15.4333C11.6889 15.5444 11.8333 15.6 12 15.6ZM11.4 13.6H12.6V10.4H11.4V13.6Z" fill="#212121"/>
</g>
<defs>
<clipPath id="clip0_6013_33858">
<rect width="24" height="24" fill="white"/>
</clipPath>
</defs>`):(ce.innerHTML=`<g clip-path="url(#clip0_6083_34804)">
<path d="M11.4 15.2H12.6V11.2H11.4V15.2ZM12 10C12.1667 10 12.3056 9.94444 12.4167 9.83333C12.5389 9.71111 12.6 9.56667 12.6 9.4C12.6 9.23333 12.5389 9.09444 12.4167 8.98333C12.3056 8.86111 12.1667 8.8 12 8.8C11.8333 8.8 11.6889 8.86111 11.5667 8.98333C11.4556 9.09444 11.4 9.23333 11.4 9.4C11.4 9.56667 11.4556 9.71111 11.5667 9.83333C11.6889 9.94444 11.8333 10 12 10ZM12 18.4C11.1222 18.4 10.2944 18.2333 9.51667 17.9C8.73889 17.5667 8.05556 17.1111 7.46667 16.5333C6.88889 15.9444 6.43333 15.2611 6.1 14.4833C5.76667 13.7056 5.6 12.8778 5.6 12C5.6 11.1111 5.76667 10.2833 6.1 9.51667C6.43333 8.73889 6.88889 8.06111 7.46667 7.48333C8.05556 6.89444 8.73889 6.43333 9.51667 6.1C10.2944 5.76667 11.1222 5.6 12 5.6C12.8889 5.6 13.7167 5.76667 14.4833 6.1C15.2611 6.43333 15.9389 6.89444 16.5167 7.48333C17.1056 8.06111 17.5667 8.73889 17.9 9.51667C18.2333 10.2833 18.4 11.1111 18.4 12C18.4 12.8778 18.2333 13.7056 17.9 14.4833C17.5667 15.2611 17.1056 15.9444 16.5167 16.5333C15.9389 17.1111 15.2611 17.5667 14.4833 17.9C13.7167 18.2333 12.8889 18.4 12 18.4ZM12 17.2C13.4444 17.2 14.6722 16.6944 15.6833 15.6833C16.6944 14.6722 17.2 13.4444 17.2 12C17.2 10.5556 16.6944 9.32778 15.6833 8.31667C14.6722 7.30555 13.4444 6.8 12 6.8C10.5556 6.8 9.32778 7.30555 8.31667 8.31667C7.30556 9.32778 6.8 10.5556 6.8 12C6.8 13.4444 7.30556 14.6722 8.31667 15.6833C9.32778 16.6944 10.5556 17.2 12 17.2Z" fill="#212121"/>
</g>
<defs>
<clipPath id="clip0_6083_34804">
<rect width="24" height="24" fill="white"/>
</clipPath>
</defs>`,D.innerText="Preview backend running in this workspace."),D.setAttribute("id",R)}document.readyState==="loading"?window.addEventListener("DOMContentLoaded",v):v()}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ct(){return typeof navigator<"u"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function Wd(){return typeof window<"u"&&!!(window.cordova||window.phonegap||window.PhoneGap)&&/ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(ct())}function Xw(){return typeof navigator<"u"&&navigator.userAgent==="Cloudflare-Workers"}function Jw(){const t=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof t=="object"&&t.id!==void 0}function F_(){return typeof navigator=="object"&&navigator.product==="ReactNative"}function Zw(){const t=ct();return t.indexOf("MSIE ")>=0||t.indexOf("Trident/")>=0}function ek(){return N_.NODE_ADMIN===!0}function U_(){try{return typeof indexedDB=="object"}catch{return!1}}function z_(){return new Promise((t,e)=>{try{let n=!0;const s="validate-browser-context-for-indexeddb-analytics-module",o=self.indexedDB.open(s);o.onsuccess=()=>{o.result.close(),n||self.indexedDB.deleteDatabase(s),t(!0)},o.onupgradeneeded=()=>{n=!1},o.onerror=()=>{var l;e(((l=o.error)===null||l===void 0?void 0:l.message)||"")}}catch(n){e(n)}})}function tk(){return!(typeof navigator>"u"||!navigator.cookieEnabled)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const nk="FirebaseError";class vn extends Error{constructor(e,n,s){super(n),this.code=e,this.customData=s,this.name=nk,Object.setPrototypeOf(this,vn.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,Zr.prototype.create)}}class Zr{constructor(e,n,s){this.service=e,this.serviceName=n,this.errors=s}create(e,...n){const s=n[0]||{},o=`${this.service}/${e}`,l=this.errors[e],c=l?rk(l,s):"Error",f=`${this.serviceName}: ${c} (${o}).`;return new vn(o,f,s)}}function rk(t,e){return t.replace(ik,(n,s)=>{const o=e[s];return o!=null?String(o):`<${s}?>`})}const ik=/\{\$([^}]+)}/g;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Qs(t){return JSON.parse(t)}function Ve(t){return JSON.stringify(t)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const B_=function(t){let e={},n={},s={},o="";try{const l=t.split(".");e=Qs($a(l[0])||""),n=Qs($a(l[1])||""),o=l[2],s=n.d||{},delete n.d}catch{}return{header:e,claims:n,data:s,signature:o}},sk=function(t){const e=B_(t),n=e.claims;return!!n&&typeof n=="object"&&n.hasOwnProperty("iat")},ok=function(t){const e=B_(t).claims;return typeof e=="object"&&e.admin===!0};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function sn(t,e){return Object.prototype.hasOwnProperty.call(t,e)}function Vr(t,e){if(Object.prototype.hasOwnProperty.call(t,e))return t[e]}function qa(t){for(const e in t)if(Object.prototype.hasOwnProperty.call(t,e))return!1;return!0}function Ka(t,e,n){const s={};for(const o in t)Object.prototype.hasOwnProperty.call(t,o)&&(s[o]=e.call(n,t[o],o,t));return s}function Ys(t,e){if(t===e)return!0;const n=Object.keys(t),s=Object.keys(e);for(const o of n){if(!s.includes(o))return!1;const l=t[o],c=e[o];if(ag(l)&&ag(c)){if(!Ys(l,c))return!1}else if(l!==c)return!1}for(const o of s)if(!n.includes(o))return!1;return!0}function ag(t){return t!==null&&typeof t=="object"}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Hi(t){const e=[];for(const[n,s]of Object.entries(t))Array.isArray(s)?s.forEach(o=>{e.push(encodeURIComponent(n)+"="+encodeURIComponent(o))}):e.push(encodeURIComponent(n)+"="+encodeURIComponent(s));return e.length?"&"+e.join("&"):""}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ak{constructor(){this.chain_=[],this.buf_=[],this.W_=[],this.pad_=[],this.inbuf_=0,this.total_=0,this.blockSize=512/8,this.pad_[0]=128;for(let e=1;e<this.blockSize;++e)this.pad_[e]=0;this.reset()}reset(){this.chain_[0]=1732584193,this.chain_[1]=4023233417,this.chain_[2]=2562383102,this.chain_[3]=271733878,this.chain_[4]=3285377520,this.inbuf_=0,this.total_=0}compress_(e,n){n||(n=0);const s=this.W_;if(typeof e=="string")for(let v=0;v<16;v++)s[v]=e.charCodeAt(n)<<24|e.charCodeAt(n+1)<<16|e.charCodeAt(n+2)<<8|e.charCodeAt(n+3),n+=4;else for(let v=0;v<16;v++)s[v]=e[n]<<24|e[n+1]<<16|e[n+2]<<8|e[n+3],n+=4;for(let v=16;v<80;v++){const w=s[v-3]^s[v-8]^s[v-14]^s[v-16];s[v]=(w<<1|w>>>31)&4294967295}let o=this.chain_[0],l=this.chain_[1],c=this.chain_[2],f=this.chain_[3],p=this.chain_[4],g,y;for(let v=0;v<80;v++){v<40?v<20?(g=f^l&(c^f),y=1518500249):(g=l^c^f,y=1859775393):v<60?(g=l&c|f&(l|c),y=2400959708):(g=l^c^f,y=3395469782);const w=(o<<5|o>>>27)+g+p+y+s[v]&4294967295;p=f,f=c,c=(l<<30|l>>>2)&4294967295,l=o,o=w}this.chain_[0]=this.chain_[0]+o&4294967295,this.chain_[1]=this.chain_[1]+l&4294967295,this.chain_[2]=this.chain_[2]+c&4294967295,this.chain_[3]=this.chain_[3]+f&4294967295,this.chain_[4]=this.chain_[4]+p&4294967295}update(e,n){if(e==null)return;n===void 0&&(n=e.length);const s=n-this.blockSize;let o=0;const l=this.buf_;let c=this.inbuf_;for(;o<n;){if(c===0)for(;o<=s;)this.compress_(e,o),o+=this.blockSize;if(typeof e=="string"){for(;o<n;)if(l[c]=e.charCodeAt(o),++c,++o,c===this.blockSize){this.compress_(l),c=0;break}}else for(;o<n;)if(l[c]=e[o],++c,++o,c===this.blockSize){this.compress_(l),c=0;break}}this.inbuf_=c,this.total_+=n}digest(){const e=[];let n=this.total_*8;this.inbuf_<56?this.update(this.pad_,56-this.inbuf_):this.update(this.pad_,this.blockSize-(this.inbuf_-56));for(let o=this.blockSize-1;o>=56;o--)this.buf_[o]=n&255,n/=256;this.compress_(this.buf_);let s=0;for(let o=0;o<5;o++)for(let l=24;l>=0;l-=8)e[s]=this.chain_[o]>>l&255,++s;return e}}function lk(t,e){const n=new uk(t,e);return n.subscribe.bind(n)}class uk{constructor(e,n){this.observers=[],this.unsubscribes=[],this.observerCount=0,this.task=Promise.resolve(),this.finalized=!1,this.onNoObservers=n,this.task.then(()=>{e(this)}).catch(s=>{this.error(s)})}next(e){this.forEachObserver(n=>{n.next(e)})}error(e){this.forEachObserver(n=>{n.error(e)}),this.close(e)}complete(){this.forEachObserver(e=>{e.complete()}),this.close()}subscribe(e,n,s){let o;if(e===void 0&&n===void 0&&s===void 0)throw new Error("Missing Observer.");ck(e,["next","error","complete"])?o=e:o={next:e,error:n,complete:s},o.next===void 0&&(o.next=Hc),o.error===void 0&&(o.error=Hc),o.complete===void 0&&(o.complete=Hc);const l=this.unsubscribeOne.bind(this,this.observers.length);return this.finalized&&this.task.then(()=>{try{this.finalError?o.error(this.finalError):o.complete()}catch{}}),this.observers.push(o),l}unsubscribeOne(e){this.observers===void 0||this.observers[e]===void 0||(delete this.observers[e],this.observerCount-=1,this.observerCount===0&&this.onNoObservers!==void 0&&this.onNoObservers(this))}forEachObserver(e){if(!this.finalized)for(let n=0;n<this.observers.length;n++)this.sendOne(n,e)}sendOne(e,n){this.task.then(()=>{if(this.observers!==void 0&&this.observers[e]!==void 0)try{n(this.observers[e])}catch(s){typeof console<"u"&&console.error&&console.error(s)}})}close(e){this.finalized||(this.finalized=!0,e!==void 0&&(this.finalError=e),this.task.then(()=>{this.observers=void 0,this.onNoObservers=void 0}))}}function ck(t,e){if(typeof t!="object"||t===null)return!1;for(const n of e)if(n in t&&typeof t[n]=="function")return!0;return!1}function Hc(){}function Hr(t,e){return`${t} failed: ${e} argument `}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const dk=function(t){const e=[];let n=0;for(let s=0;s<t.length;s++){let o=t.charCodeAt(s);if(o>=55296&&o<=56319){const l=o-55296;s++,M(s<t.length,"Surrogate pair missing trail surrogate.");const c=t.charCodeAt(s)-56320;o=65536+(l<<10)+c}o<128?e[n++]=o:o<2048?(e[n++]=o>>6|192,e[n++]=o&63|128):o<65536?(e[n++]=o>>12|224,e[n++]=o>>6&63|128,e[n++]=o&63|128):(e[n++]=o>>18|240,e[n++]=o>>12&63|128,e[n++]=o>>6&63|128,e[n++]=o&63|128)}return e},pl=function(t){let e=0;for(let n=0;n<t.length;n++){const s=t.charCodeAt(n);s<128?e++:s<2048?e+=2:s>=55296&&s<=56319?(e+=4,n++):e+=3}return e};/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function de(t){return t&&t._delegate?t._delegate:t}class kt{constructor(e,n,s){this.name=e,this.instanceFactory=n,this.type=s,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Lr="[DEFAULT]";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class dd{constructor(e,n){this.name=e,this.container=n,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){const n=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(n)){const s=new Pt;if(this.instancesDeferred.set(n,s),this.isInitialized(n)||this.shouldAutoInitialize())try{const o=this.getOrInitializeService({instanceIdentifier:n});o&&s.resolve(o)}catch{}}return this.instancesDeferred.get(n).promise}getImmediate(e){var n;const s=this.normalizeInstanceIdentifier(e==null?void 0:e.identifier),o=(n=e==null?void 0:e.optional)!==null&&n!==void 0?n:!1;if(this.isInitialized(s)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:s})}catch(l){if(o)return null;throw l}else{if(o)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(fk(e))try{this.getOrInitializeService({instanceIdentifier:Lr})}catch{}for(const[n,s]of this.instancesDeferred.entries()){const o=this.normalizeInstanceIdentifier(n);try{const l=this.getOrInitializeService({instanceIdentifier:o});s.resolve(l)}catch{}}}}clearInstance(e=Lr){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){const e=Array.from(this.instances.values());await Promise.all([...e.filter(n=>"INTERNAL"in n).map(n=>n.INTERNAL.delete()),...e.filter(n=>"_delete"in n).map(n=>n._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=Lr){return this.instances.has(e)}getOptions(e=Lr){return this.instancesOptions.get(e)||{}}initialize(e={}){const{options:n={}}=e,s=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(s))throw Error(`${this.name}(${s}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);const o=this.getOrInitializeService({instanceIdentifier:s,options:n});for(const[l,c]of this.instancesDeferred.entries()){const f=this.normalizeInstanceIdentifier(l);s===f&&c.resolve(o)}return o}onInit(e,n){var s;const o=this.normalizeInstanceIdentifier(n),l=(s=this.onInitCallbacks.get(o))!==null&&s!==void 0?s:new Set;l.add(e),this.onInitCallbacks.set(o,l);const c=this.instances.get(o);return c&&e(c,o),()=>{l.delete(e)}}invokeOnInitCallbacks(e,n){const s=this.onInitCallbacks.get(n);if(s)for(const o of s)try{o(e,n)}catch{}}getOrInitializeService({instanceIdentifier:e,options:n={}}){let s=this.instances.get(e);if(!s&&this.component&&(s=this.component.instanceFactory(this.container,{instanceIdentifier:hk(e),options:n}),this.instances.set(e,s),this.instancesOptions.set(e,n),this.invokeOnInitCallbacks(s,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,s)}catch{}return s||null}normalizeInstanceIdentifier(e=Lr){return this.component?this.component.multipleInstances?e:Lr:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}}function hk(t){return t===Lr?void 0:t}function fk(t){return t.instantiationMode==="EAGER"}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class j_{constructor(e){this.name=e,this.providers=new Map}addComponent(e){const n=this.getProvider(e.name);if(n.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);n.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);const n=new dd(e,this);return this.providers.set(e,n),n}getProviders(){return Array.from(this.providers.values())}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ge;(function(t){t[t.DEBUG=0]="DEBUG",t[t.VERBOSE=1]="VERBOSE",t[t.INFO=2]="INFO",t[t.WARN=3]="WARN",t[t.ERROR=4]="ERROR",t[t.SILENT=5]="SILENT"})(ge||(ge={}));const pk={debug:ge.DEBUG,verbose:ge.VERBOSE,info:ge.INFO,warn:ge.WARN,error:ge.ERROR,silent:ge.SILENT},mk=ge.INFO,gk={[ge.DEBUG]:"log",[ge.VERBOSE]:"log",[ge.INFO]:"info",[ge.WARN]:"warn",[ge.ERROR]:"error"},_k=(t,e,...n)=>{if(e<t.logLevel)return;const s=new Date().toISOString(),o=gk[e];if(o)console[o](`[${s}]  ${t.name}:`,...n);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)};class $d{constructor(e){this.name=e,this._logLevel=mk,this._logHandler=_k,this._userLogHandler=null}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in ge))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?pk[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,ge.DEBUG,...e),this._logHandler(this,ge.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,ge.VERBOSE,...e),this._logHandler(this,ge.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,ge.INFO,...e),this._logHandler(this,ge.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,ge.WARN,...e),this._logHandler(this,ge.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,ge.ERROR,...e),this._logHandler(this,ge.ERROR,...e)}}const yk=(t,e)=>e.some(n=>t instanceof n);let lg,ug;function vk(){return lg||(lg=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function wk(){return ug||(ug=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}const V_=new WeakMap,hd=new WeakMap,H_=new WeakMap,Wc=new WeakMap,qd=new WeakMap;function kk(t){const e=new Promise((n,s)=>{const o=()=>{t.removeEventListener("success",l),t.removeEventListener("error",c)},l=()=>{n(On(t.result)),o()},c=()=>{s(t.error),o()};t.addEventListener("success",l),t.addEventListener("error",c)});return e.then(n=>{n instanceof IDBCursor&&V_.set(n,t)}).catch(()=>{}),qd.set(e,t),e}function Ek(t){if(hd.has(t))return;const e=new Promise((n,s)=>{const o=()=>{t.removeEventListener("complete",l),t.removeEventListener("error",c),t.removeEventListener("abort",c)},l=()=>{n(),o()},c=()=>{s(t.error||new DOMException("AbortError","AbortError")),o()};t.addEventListener("complete",l),t.addEventListener("error",c),t.addEventListener("abort",c)});hd.set(t,e)}let fd={get(t,e,n){if(t instanceof IDBTransaction){if(e==="done")return hd.get(t);if(e==="objectStoreNames")return t.objectStoreNames||H_.get(t);if(e==="store")return n.objectStoreNames[1]?void 0:n.objectStore(n.objectStoreNames[0])}return On(t[e])},set(t,e,n){return t[e]=n,!0},has(t,e){return t instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in t}};function Ck(t){fd=t(fd)}function Sk(t){return t===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...n){const s=t.call($c(this),e,...n);return H_.set(s,e.sort?e.sort():[e]),On(s)}:wk().includes(t)?function(...e){return t.apply($c(this),e),On(V_.get(this))}:function(...e){return On(t.apply($c(this),e))}}function Ik(t){return typeof t=="function"?Sk(t):(t instanceof IDBTransaction&&Ek(t),yk(t,vk())?new Proxy(t,fd):t)}function On(t){if(t instanceof IDBRequest)return kk(t);if(Wc.has(t))return Wc.get(t);const e=Ik(t);return e!==t&&(Wc.set(t,e),qd.set(e,t)),e}const $c=t=>qd.get(t);function ml(t,e,{blocked:n,upgrade:s,blocking:o,terminated:l}={}){const c=indexedDB.open(t,e),f=On(c);return s&&c.addEventListener("upgradeneeded",p=>{s(On(c.result),p.oldVersion,p.newVersion,On(c.transaction),p)}),n&&c.addEventListener("blocked",p=>n(p.oldVersion,p.newVersion,p)),f.then(p=>{l&&p.addEventListener("close",()=>l()),o&&p.addEventListener("versionchange",g=>o(g.oldVersion,g.newVersion,g))}).catch(()=>{}),f}function qc(t,{blocked:e}={}){const n=indexedDB.deleteDatabase(t);return e&&n.addEventListener("blocked",s=>e(s.oldVersion,s)),On(n).then(()=>{})}const Tk=["get","getKey","getAll","getAllKeys","count"],Rk=["put","add","delete","clear"],Kc=new Map;function cg(t,e){if(!(t instanceof IDBDatabase&&!(e in t)&&typeof e=="string"))return;if(Kc.get(e))return Kc.get(e);const n=e.replace(/FromIndex$/,""),s=e!==n,o=Rk.includes(n);if(!(n in(s?IDBIndex:IDBObjectStore).prototype)||!(o||Tk.includes(n)))return;const l=async function(c,...f){const p=this.transaction(c,o?"readwrite":"readonly");let g=p.store;return s&&(g=g.index(f.shift())),(await Promise.all([g[n](...f),o&&p.done]))[0]};return Kc.set(e,l),l}Ck(t=>({...t,get:(e,n,s)=>cg(e,n)||t.get(e,n,s),has:(e,n)=>!!cg(e,n)||t.has(e,n)}));/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Nk{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(n=>{if(Pk(n)){const s=n.getImmediate();return`${s.library}/${s.version}`}else return null}).filter(n=>n).join(" ")}}function Pk(t){const e=t.getComponent();return(e==null?void 0:e.type)==="VERSION"}const pd="@firebase/app",dg="0.13.2";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const bn=new $d("@firebase/app"),Ak="@firebase/app-compat",xk="@firebase/analytics-compat",Ok="@firebase/analytics",Mk="@firebase/app-check-compat",bk="@firebase/app-check",Dk="@firebase/auth",Lk="@firebase/auth-compat",Fk="@firebase/database",Uk="@firebase/data-connect",zk="@firebase/database-compat",Bk="@firebase/functions",jk="@firebase/functions-compat",Vk="@firebase/installations",Hk="@firebase/installations-compat",Wk="@firebase/messaging",$k="@firebase/messaging-compat",qk="@firebase/performance",Kk="@firebase/performance-compat",Gk="@firebase/remote-config",Qk="@firebase/remote-config-compat",Yk="@firebase/storage",Xk="@firebase/storage-compat",Jk="@firebase/firestore",Zk="@firebase/ai",eE="@firebase/firestore-compat",tE="firebase",nE="11.10.0";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const md="[DEFAULT]",rE={[pd]:"fire-core",[Ak]:"fire-core-compat",[Ok]:"fire-analytics",[xk]:"fire-analytics-compat",[bk]:"fire-app-check",[Mk]:"fire-app-check-compat",[Dk]:"fire-auth",[Lk]:"fire-auth-compat",[Fk]:"fire-rtdb",[Uk]:"fire-data-connect",[zk]:"fire-rtdb-compat",[Bk]:"fire-fn",[jk]:"fire-fn-compat",[Vk]:"fire-iid",[Hk]:"fire-iid-compat",[Wk]:"fire-fcm",[$k]:"fire-fcm-compat",[qk]:"fire-perf",[Kk]:"fire-perf-compat",[Gk]:"fire-rc",[Qk]:"fire-rc-compat",[Yk]:"fire-gcs",[Xk]:"fire-gcs-compat",[Jk]:"fire-fst",[eE]:"fire-fst-compat",[Zk]:"fire-vertex","fire-js":"fire-js",[tE]:"fire-js-all"};/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ga=new Map,iE=new Map,gd=new Map;function hg(t,e){try{t.container.addComponent(e)}catch(n){bn.debug(`Component ${e.name} failed to register with FirebaseApp ${t.name}`,n)}}function rn(t){const e=t.name;if(gd.has(e))return bn.debug(`There were multiple attempts to register component ${e}.`),!1;gd.set(e,t);for(const n of Ga.values())hg(n,t);for(const n of iE.values())hg(n,t);return!0}function Wi(t,e){const n=t.container.getProvider("heartbeat").getImmediate({optional:!0});return n&&n.triggerHeartbeat(),t.container.getProvider(e)}function yt(t){return t==null?!1:t.settings!==void 0}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const sE={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different options or config","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},dr=new Zr("app","Firebase",sE);/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class oE{constructor(e,n,s){this._isDeleted=!1,this._options=Object.assign({},e),this._config=Object.assign({},n),this._name=n.name,this._automaticDataCollectionEnabled=n.automaticDataCollectionEnabled,this._container=s,this.container.addComponent(new kt("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw dr.create("app-deleted",{appName:this._name})}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ei=nE;function aE(t,e={}){let n=t;typeof e!="object"&&(e={name:e});const s=Object.assign({name:md,automaticDataCollectionEnabled:!0},e),o=s.name;if(typeof o!="string"||!o)throw dr.create("bad-app-name",{appName:String(o)});if(n||(n=M_()),!n)throw dr.create("no-options");const l=Ga.get(o);if(l){if(Ys(n,l.options)&&Ys(s,l.config))return l;throw dr.create("duplicate-app",{appName:o})}const c=new j_(o);for(const p of gd.values())c.addComponent(p);const f=new oE(n,s,c);return Ga.set(o,f),f}function Kd(t=md){const e=Ga.get(t);if(!e&&t===md&&M_())return aE();if(!e)throw dr.create("no-app",{appName:t});return e}function wt(t,e,n){var s;let o=(s=rE[t])!==null&&s!==void 0?s:t;n&&(o+=`-${n}`);const l=o.match(/\s|\//),c=e.match(/\s|\//);if(l||c){const f=[`Unable to register library "${o}" with version "${e}":`];l&&f.push(`library name "${o}" contains illegal characters (whitespace or "/")`),l&&c&&f.push("and"),c&&f.push(`version name "${e}" contains illegal characters (whitespace or "/")`),bn.warn(f.join(" "));return}rn(new kt(`${o}-version`,()=>({library:o,version:e}),"VERSION"))}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const lE="firebase-heartbeat-database",uE=1,Xs="firebase-heartbeat-store";let Gc=null;function W_(){return Gc||(Gc=ml(lE,uE,{upgrade:(t,e)=>{switch(e){case 0:try{t.createObjectStore(Xs)}catch(n){console.warn(n)}}}}).catch(t=>{throw dr.create("idb-open",{originalErrorMessage:t.message})})),Gc}async function cE(t){try{const n=(await W_()).transaction(Xs),s=await n.objectStore(Xs).get($_(t));return await n.done,s}catch(e){if(e instanceof vn)bn.warn(e.message);else{const n=dr.create("idb-get",{originalErrorMessage:e==null?void 0:e.message});bn.warn(n.message)}}}async function fg(t,e){try{const s=(await W_()).transaction(Xs,"readwrite");await s.objectStore(Xs).put(e,$_(t)),await s.done}catch(n){if(n instanceof vn)bn.warn(n.message);else{const s=dr.create("idb-set",{originalErrorMessage:n==null?void 0:n.message});bn.warn(s.message)}}}function $_(t){return`${t.name}!${t.options.appId}`}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const dE=1024,hE=30;class fE{constructor(e){this.container=e,this._heartbeatsCache=null;const n=this.container.getProvider("app").getImmediate();this._storage=new mE(n),this._heartbeatsCachePromise=this._storage.read().then(s=>(this._heartbeatsCache=s,s))}async triggerHeartbeat(){var e,n;try{const o=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),l=pg();if(((e=this._heartbeatsCache)===null||e===void 0?void 0:e.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((n=this._heartbeatsCache)===null||n===void 0?void 0:n.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===l||this._heartbeatsCache.heartbeats.some(c=>c.date===l))return;if(this._heartbeatsCache.heartbeats.push({date:l,agent:o}),this._heartbeatsCache.heartbeats.length>hE){const c=gE(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(c,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(s){bn.warn(s)}}async getHeartbeatsHeader(){var e;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((e=this._heartbeatsCache)===null||e===void 0?void 0:e.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";const n=pg(),{heartbeatsToSend:s,unsentEntries:o}=pE(this._heartbeatsCache.heartbeats),l=Wa(JSON.stringify({version:2,heartbeats:s}));return this._heartbeatsCache.lastSentHeartbeatDate=n,o.length>0?(this._heartbeatsCache.heartbeats=o,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),l}catch(n){return bn.warn(n),""}}}function pg(){return new Date().toISOString().substring(0,10)}function pE(t,e=dE){const n=[];let s=t.slice();for(const o of t){const l=n.find(c=>c.agent===o.agent);if(l){if(l.dates.push(o.date),mg(n)>e){l.dates.pop();break}}else if(n.push({agent:o.agent,dates:[o.date]}),mg(n)>e){n.pop();break}s=s.slice(1)}return{heartbeatsToSend:n,unsentEntries:s}}class mE{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return U_()?z_().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){const n=await cE(this.app);return n!=null&&n.heartbeats?n:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){var n;if(await this._canUseIndexedDBPromise){const o=await this.read();return fg(this.app,{lastSentHeartbeatDate:(n=e.lastSentHeartbeatDate)!==null&&n!==void 0?n:o.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){var n;if(await this._canUseIndexedDBPromise){const o=await this.read();return fg(this.app,{lastSentHeartbeatDate:(n=e.lastSentHeartbeatDate)!==null&&n!==void 0?n:o.lastSentHeartbeatDate,heartbeats:[...o.heartbeats,...e.heartbeats]})}else return}}function mg(t){return Wa(JSON.stringify({version:2,heartbeats:t})).length}function gE(t){if(t.length===0)return-1;let e=0,n=t[0].date;for(let s=1;s<t.length;s++)t[s].date<n&&(n=t[s].date,e=s);return e}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function _E(t){rn(new kt("platform-logger",e=>new Nk(e),"PRIVATE")),rn(new kt("heartbeat",e=>new fE(e),"PRIVATE")),wt(pd,dg,t),wt(pd,dg,"esm2017"),wt("fire-js","")}_E("");var yE="firebase",vE="11.10.0";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */wt(yE,vE,"app");var gg={};const _g="@firebase/database",yg="1.0.20";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let q_="";function Gd(t){q_=t}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class wE{constructor(e){this.domStorage_=e,this.prefix_="firebase:"}set(e,n){n==null?this.domStorage_.removeItem(this.prefixedName_(e)):this.domStorage_.setItem(this.prefixedName_(e),Ve(n))}get(e){const n=this.domStorage_.getItem(this.prefixedName_(e));return n==null?null:Qs(n)}remove(e){this.domStorage_.removeItem(this.prefixedName_(e))}prefixedName_(e){return this.prefix_+e}toString(){return this.domStorage_.toString()}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class kE{constructor(){this.cache_={},this.isInMemoryStorage=!0}set(e,n){n==null?delete this.cache_[e]:this.cache_[e]=n}get(e){return sn(this.cache_,e)?this.cache_[e]:null}remove(e){delete this.cache_[e]}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const K_=function(t){try{if(typeof window<"u"&&typeof window[t]<"u"){const e=window[t];return e.setItem("firebase:sentinel","cache"),e.removeItem("firebase:sentinel"),new wE(e)}}catch{}return new kE},Ur=K_("localStorage"),_d=K_("sessionStorage");/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Oi=new $d("@firebase/database"),G_=(function(){let t=1;return function(){return t++}})(),Q_=function(t){const e=dk(t),n=new ak;n.update(e);const s=n.digest();return Vd.encodeByteArray(s)},lo=function(...t){let e="";for(let n=0;n<t.length;n++){const s=t[n];Array.isArray(s)||s&&typeof s=="object"&&typeof s.length=="number"?e+=lo.apply(null,s):typeof s=="object"?e+=Ve(s):e+=s,e+=" "}return e};let Br=null,vg=!0;const Y_=function(t,e){M(!e||t===!0||t===!1,"Can't turn on custom loggers persistently."),t===!0?(Oi.logLevel=ge.VERBOSE,Br=Oi.log.bind(Oi),e&&_d.set("logging_enabled",!0)):typeof t=="function"?Br=t:(Br=null,_d.remove("logging_enabled"))},Qe=function(...t){if(vg===!0&&(vg=!1,Br===null&&_d.get("logging_enabled")===!0&&Y_(!0)),Br){const e=lo.apply(null,t);Br(e)}},uo=function(t){return function(...e){Qe(t,...e)}},yd=function(...t){const e="FIREBASE INTERNAL ERROR: "+lo(...t);Oi.error(e)},gn=function(...t){const e=`FIREBASE FATAL ERROR: ${lo(...t)}`;throw Oi.error(e),new Error(e)},rt=function(...t){const e="FIREBASE WARNING: "+lo(...t);Oi.warn(e)},EE=function(){typeof window<"u"&&window.location&&window.location.protocol&&window.location.protocol.indexOf("https:")!==-1&&rt("Insecure Firebase access from a secure page. Please use https in calls to new Firebase().")},gl=function(t){return typeof t=="number"&&(t!==t||t===Number.POSITIVE_INFINITY||t===Number.NEGATIVE_INFINITY)},CE=function(t){if(document.readyState==="complete")t();else{let e=!1;const n=function(){if(!document.body){setTimeout(n,Math.floor(10));return}e||(e=!0,t())};document.addEventListener?(document.addEventListener("DOMContentLoaded",n,!1),window.addEventListener("load",n,!1)):document.attachEvent&&(document.attachEvent("onreadystatechange",()=>{document.readyState==="complete"&&n()}),window.attachEvent("onload",n))}},pr="[MIN_NAME]",Dn="[MAX_NAME]",ti=function(t,e){if(t===e)return 0;if(t===pr||e===Dn)return-1;if(e===pr||t===Dn)return 1;{const n=wg(t),s=wg(e);return n!==null?s!==null?n-s===0?t.length-e.length:n-s:-1:s!==null?1:t<e?-1:1}},SE=function(t,e){return t===e?0:t<e?-1:1},Fs=function(t,e){if(e&&t in e)return e[t];throw new Error("Missing required key ("+t+") in object: "+Ve(e))},Qd=function(t){if(typeof t!="object"||t===null)return Ve(t);const e=[];for(const s in t)e.push(s);e.sort();let n="{";for(let s=0;s<e.length;s++)s!==0&&(n+=","),n+=Ve(e[s]),n+=":",n+=Qd(t[e[s]]);return n+="}",n},X_=function(t,e){const n=t.length;if(n<=e)return[t];const s=[];for(let o=0;o<n;o+=e)o+e>n?s.push(t.substring(o,n)):s.push(t.substring(o,o+e));return s};function Ye(t,e){for(const n in t)t.hasOwnProperty(n)&&e(n,t[n])}const J_=function(t){M(!gl(t),"Invalid JSON number");const e=11,n=52,s=(1<<e-1)-1;let o,l,c,f,p;t===0?(l=0,c=0,o=1/t===-1/0?1:0):(o=t<0,t=Math.abs(t),t>=Math.pow(2,1-s)?(f=Math.min(Math.floor(Math.log(t)/Math.LN2),s),l=f+s,c=Math.round(t*Math.pow(2,n-f)-Math.pow(2,n))):(l=0,c=Math.round(t/Math.pow(2,1-s-n))));const g=[];for(p=n;p;p-=1)g.push(c%2?1:0),c=Math.floor(c/2);for(p=e;p;p-=1)g.push(l%2?1:0),l=Math.floor(l/2);g.push(o?1:0),g.reverse();const y=g.join("");let v="";for(p=0;p<64;p+=8){let w=parseInt(y.substr(p,8),2).toString(16);w.length===1&&(w="0"+w),v=v+w}return v.toLowerCase()},IE=function(){return!!(typeof window=="object"&&window.chrome&&window.chrome.extension&&!/^chrome/.test(window.location.href))},TE=function(){return typeof Windows=="object"&&typeof Windows.UI=="object"};function RE(t,e){let n="Unknown Error";t==="too_big"?n="The data requested exceeds the maximum size that can be accessed with a single request.":t==="permission_denied"?n="Client doesn't have permission to access the desired data.":t==="unavailable"&&(n="The service is unavailable");const s=new Error(t+" at "+e._path.toString()+": "+n);return s.code=t.toUpperCase(),s}const NE=new RegExp("^-?(0*)\\d{1,10}$"),PE=-2147483648,AE=2147483647,wg=function(t){if(NE.test(t)){const e=Number(t);if(e>=PE&&e<=AE)return e}return null},$i=function(t){try{t()}catch(e){setTimeout(()=>{const n=e.stack||"";throw rt("Exception was thrown by user callback.",n),e},Math.floor(0))}},xE=function(){return(typeof window=="object"&&window.navigator&&window.navigator.userAgent||"").search(/googlebot|google webmaster tools|bingbot|yahoo! slurp|baiduspider|yandexbot|duckduckbot/i)>=0},Hs=function(t,e){const n=setTimeout(t,e);return typeof n=="number"&&typeof Deno<"u"&&Deno.unrefTimer?Deno.unrefTimer(n):typeof n=="object"&&n.unref&&n.unref(),n};/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class OE{constructor(e,n){this.appCheckProvider=n,this.appName=e.name,yt(e)&&e.settings.appCheckToken&&(this.serverAppAppCheckToken=e.settings.appCheckToken),this.appCheck=n==null?void 0:n.getImmediate({optional:!0}),this.appCheck||n==null||n.get().then(s=>this.appCheck=s)}getToken(e){if(this.serverAppAppCheckToken){if(e)throw new Error("Attempted reuse of `FirebaseServerApp.appCheckToken` after previous usage failed.");return Promise.resolve({token:this.serverAppAppCheckToken})}return this.appCheck?this.appCheck.getToken(e):new Promise((n,s)=>{setTimeout(()=>{this.appCheck?this.getToken(e).then(n,s):n(null)},0)})}addTokenChangeListener(e){var n;(n=this.appCheckProvider)===null||n===void 0||n.get().then(s=>s.addTokenListener(e))}notifyForInvalidToken(){rt(`Provided AppCheck credentials for the app named "${this.appName}" are invalid. This usually indicates your app was not initialized correctly.`)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ME{constructor(e,n,s){this.appName_=e,this.firebaseOptions_=n,this.authProvider_=s,this.auth_=null,this.auth_=s.getImmediate({optional:!0}),this.auth_||s.onInit(o=>this.auth_=o)}getToken(e){return this.auth_?this.auth_.getToken(e).catch(n=>n&&n.code==="auth/token-not-initialized"?(Qe("Got auth/token-not-initialized error.  Treating as null token."),null):Promise.reject(n)):new Promise((n,s)=>{setTimeout(()=>{this.auth_?this.getToken(e).then(n,s):n(null)},0)})}addTokenChangeListener(e){this.auth_?this.auth_.addAuthTokenListener(e):this.authProvider_.get().then(n=>n.addAuthTokenListener(e))}removeTokenChangeListener(e){this.authProvider_.get().then(n=>n.removeAuthTokenListener(e))}notifyForInvalidToken(){let e='Provided authentication credentials for the app named "'+this.appName_+'" are invalid. This usually indicates your app was not initialized correctly. ';"credential"in this.firebaseOptions_?e+='Make sure the "credential" property provided to initializeApp() is authorized to access the specified "databaseURL" and is from the correct project.':"serviceAccount"in this.firebaseOptions_?e+='Make sure the "serviceAccount" property provided to initializeApp() is authorized to access the specified "databaseURL" and is from the correct project.':e+='Make sure the "apiKey" and "databaseURL" properties provided to initializeApp() match the values provided for your app at https://console.firebase.google.com/.',rt(e)}}class Mi{constructor(e){this.accessToken=e}getToken(e){return Promise.resolve({accessToken:this.accessToken})}addTokenChangeListener(e){e(this.accessToken)}removeTokenChangeListener(e){}notifyForInvalidToken(){}}Mi.OWNER="owner";/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Yd="5",Z_="v",ey="s",ty="r",ny="f",ry=/(console\.firebase|firebase-console-\w+\.corp|firebase\.corp)\.google\.com/,iy="ls",sy="p",vd="ac",oy="websocket",ay="long_polling";/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ly{constructor(e,n,s,o,l=!1,c="",f=!1,p=!1,g=null){this.secure=n,this.namespace=s,this.webSocketOnly=o,this.nodeAdmin=l,this.persistenceKey=c,this.includeNamespaceInQueryParams=f,this.isUsingEmulator=p,this.emulatorOptions=g,this._host=e.toLowerCase(),this._domain=this._host.substr(this._host.indexOf(".")+1),this.internalHost=Ur.get("host:"+e)||this._host}isCacheableHost(){return this.internalHost.substr(0,2)==="s-"}isCustomHost(){return this._domain!=="firebaseio.com"&&this._domain!=="firebaseio-demo.com"}get host(){return this._host}set host(e){e!==this.internalHost&&(this.internalHost=e,this.isCacheableHost()&&Ur.set("host:"+this._host,this.internalHost))}toString(){let e=this.toURLString();return this.persistenceKey&&(e+="<"+this.persistenceKey+">"),e}toURLString(){const e=this.secure?"https://":"http://",n=this.includeNamespaceInQueryParams?`?ns=${this.namespace}`:"";return`${e}${this.host}/${n}`}}function bE(t){return t.host!==t.internalHost||t.isCustomHost()||t.includeNamespaceInQueryParams}function uy(t,e,n){M(typeof e=="string","typeof type must == string"),M(typeof n=="object","typeof params must == object");let s;if(e===oy)s=(t.secure?"wss://":"ws://")+t.internalHost+"/.ws?";else if(e===ay)s=(t.secure?"https://":"http://")+t.internalHost+"/.lp?";else throw new Error("Unknown connection type: "+e);bE(t)&&(n.ns=t.namespace);const o=[];return Ye(n,(l,c)=>{o.push(l+"="+c)}),s+o.join("&")}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class DE{constructor(){this.counters_={}}incrementCounter(e,n=1){sn(this.counters_,e)||(this.counters_[e]=0),this.counters_[e]+=n}get(){return jw(this.counters_)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Qc={},Yc={};function Xd(t){const e=t.toString();return Qc[e]||(Qc[e]=new DE),Qc[e]}function LE(t,e){const n=t.toString();return Yc[n]||(Yc[n]=e()),Yc[n]}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class FE{constructor(e){this.onMessage_=e,this.pendingResponses=[],this.currentResponseNum=0,this.closeAfterResponse=-1,this.onClose=null}closeAfter(e,n){this.closeAfterResponse=e,this.onClose=n,this.closeAfterResponse<this.currentResponseNum&&(this.onClose(),this.onClose=null)}handleResponse(e,n){for(this.pendingResponses[e]=n;this.pendingResponses[this.currentResponseNum];){const s=this.pendingResponses[this.currentResponseNum];delete this.pendingResponses[this.currentResponseNum];for(let o=0;o<s.length;++o)s[o]&&$i(()=>{this.onMessage_(s[o])});if(this.currentResponseNum===this.closeAfterResponse){this.onClose&&(this.onClose(),this.onClose=null);break}this.currentResponseNum++}}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const kg="start",UE="close",zE="pLPCommand",BE="pRTLPCB",cy="id",dy="pw",hy="ser",jE="cb",VE="seg",HE="ts",WE="d",$E="dframe",fy=1870,py=30,qE=fy-py,KE=25e3,GE=3e4;class lr{constructor(e,n,s,o,l,c,f){this.connId=e,this.repoInfo=n,this.applicationId=s,this.appCheckToken=o,this.authToken=l,this.transportSessionId=c,this.lastSessionId=f,this.bytesSent=0,this.bytesReceived=0,this.everConnected_=!1,this.log_=uo(e),this.stats_=Xd(n),this.urlFn=p=>(this.appCheckToken&&(p[vd]=this.appCheckToken),uy(n,ay,p))}open(e,n){this.curSegmentNum=0,this.onDisconnect_=n,this.myPacketOrderer=new FE(e),this.isClosed_=!1,this.connectTimeoutTimer_=setTimeout(()=>{this.log_("Timed out trying to connect."),this.onClosed_(),this.connectTimeoutTimer_=null},Math.floor(GE)),CE(()=>{if(this.isClosed_)return;this.scriptTagHolder=new Jd((...l)=>{const[c,f,p,g,y]=l;if(this.incrementIncomingBytes_(l),!!this.scriptTagHolder)if(this.connectTimeoutTimer_&&(clearTimeout(this.connectTimeoutTimer_),this.connectTimeoutTimer_=null),this.everConnected_=!0,c===kg)this.id=f,this.password=p;else if(c===UE)f?(this.scriptTagHolder.sendNewPolls=!1,this.myPacketOrderer.closeAfter(f,()=>{this.onClosed_()})):this.onClosed_();else throw new Error("Unrecognized command received: "+c)},(...l)=>{const[c,f]=l;this.incrementIncomingBytes_(l),this.myPacketOrderer.handleResponse(c,f)},()=>{this.onClosed_()},this.urlFn);const s={};s[kg]="t",s[hy]=Math.floor(Math.random()*1e8),this.scriptTagHolder.uniqueCallbackIdentifier&&(s[jE]=this.scriptTagHolder.uniqueCallbackIdentifier),s[Z_]=Yd,this.transportSessionId&&(s[ey]=this.transportSessionId),this.lastSessionId&&(s[iy]=this.lastSessionId),this.applicationId&&(s[sy]=this.applicationId),this.appCheckToken&&(s[vd]=this.appCheckToken),typeof location<"u"&&location.hostname&&ry.test(location.hostname)&&(s[ty]=ny);const o=this.urlFn(s);this.log_("Connecting via long-poll to "+o),this.scriptTagHolder.addTag(o,()=>{})})}start(){this.scriptTagHolder.startLongPoll(this.id,this.password),this.addDisconnectPingFrame(this.id,this.password)}static forceAllow(){lr.forceAllow_=!0}static forceDisallow(){lr.forceDisallow_=!0}static isAvailable(){return lr.forceAllow_?!0:!lr.forceDisallow_&&typeof document<"u"&&document.createElement!=null&&!IE()&&!TE()}markConnectionHealthy(){}shutdown_(){this.isClosed_=!0,this.scriptTagHolder&&(this.scriptTagHolder.close(),this.scriptTagHolder=null),this.myDisconnFrame&&(document.body.removeChild(this.myDisconnFrame),this.myDisconnFrame=null),this.connectTimeoutTimer_&&(clearTimeout(this.connectTimeoutTimer_),this.connectTimeoutTimer_=null)}onClosed_(){this.isClosed_||(this.log_("Longpoll is closing itself"),this.shutdown_(),this.onDisconnect_&&(this.onDisconnect_(this.everConnected_),this.onDisconnect_=null))}close(){this.isClosed_||(this.log_("Longpoll is being closed."),this.shutdown_())}send(e){const n=Ve(e);this.bytesSent+=n.length,this.stats_.incrementCounter("bytes_sent",n.length);const s=A_(n),o=X_(s,qE);for(let l=0;l<o.length;l++)this.scriptTagHolder.enqueueSegment(this.curSegmentNum,o.length,o[l]),this.curSegmentNum++}addDisconnectPingFrame(e,n){this.myDisconnFrame=document.createElement("iframe");const s={};s[$E]="t",s[cy]=e,s[dy]=n,this.myDisconnFrame.src=this.urlFn(s),this.myDisconnFrame.style.display="none",document.body.appendChild(this.myDisconnFrame)}incrementIncomingBytes_(e){const n=Ve(e).length;this.bytesReceived+=n,this.stats_.incrementCounter("bytes_received",n)}}class Jd{constructor(e,n,s,o){this.onDisconnect=s,this.urlFn=o,this.outstandingRequests=new Set,this.pendingSegs=[],this.currentSerial=Math.floor(Math.random()*1e8),this.sendNewPolls=!0;{this.uniqueCallbackIdentifier=G_(),window[zE+this.uniqueCallbackIdentifier]=e,window[BE+this.uniqueCallbackIdentifier]=n,this.myIFrame=Jd.createIFrame_();let l="";this.myIFrame.src&&this.myIFrame.src.substr(0,11)==="javascript:"&&(l='<script>document.domain="'+document.domain+'";<\/script>');const c="<html><body>"+l+"</body></html>";try{this.myIFrame.doc.open(),this.myIFrame.doc.write(c),this.myIFrame.doc.close()}catch(f){Qe("frame writing exception"),f.stack&&Qe(f.stack),Qe(f)}}}static createIFrame_(){const e=document.createElement("iframe");if(e.style.display="none",document.body){document.body.appendChild(e);try{e.contentWindow.document||Qe("No IE domain setting required")}catch{const s=document.domain;e.src="javascript:void((function(){document.open();document.domain='"+s+"';document.close();})())"}}else throw"Document body has not initialized. Wait to initialize Firebase until after the document is ready.";return e.contentDocument?e.doc=e.contentDocument:e.contentWindow?e.doc=e.contentWindow.document:e.document&&(e.doc=e.document),e}close(){this.alive=!1,this.myIFrame&&(this.myIFrame.doc.body.textContent="",setTimeout(()=>{this.myIFrame!==null&&(document.body.removeChild(this.myIFrame),this.myIFrame=null)},Math.floor(0)));const e=this.onDisconnect;e&&(this.onDisconnect=null,e())}startLongPoll(e,n){for(this.myID=e,this.myPW=n,this.alive=!0;this.newRequest_(););}newRequest_(){if(this.alive&&this.sendNewPolls&&this.outstandingRequests.size<(this.pendingSegs.length>0?2:1)){this.currentSerial++;const e={};e[cy]=this.myID,e[dy]=this.myPW,e[hy]=this.currentSerial;let n=this.urlFn(e),s="",o=0;for(;this.pendingSegs.length>0&&this.pendingSegs[0].d.length+py+s.length<=fy;){const c=this.pendingSegs.shift();s=s+"&"+VE+o+"="+c.seg+"&"+HE+o+"="+c.ts+"&"+WE+o+"="+c.d,o++}return n=n+s,this.addLongPollTag_(n,this.currentSerial),!0}else return!1}enqueueSegment(e,n,s){this.pendingSegs.push({seg:e,ts:n,d:s}),this.alive&&this.newRequest_()}addLongPollTag_(e,n){this.outstandingRequests.add(n);const s=()=>{this.outstandingRequests.delete(n),this.newRequest_()},o=setTimeout(s,Math.floor(KE)),l=()=>{clearTimeout(o),s()};this.addTag(e,l)}addTag(e,n){setTimeout(()=>{try{if(!this.sendNewPolls)return;const s=this.myIFrame.doc.createElement("script");s.type="text/javascript",s.async=!0,s.src=e,s.onload=s.onreadystatechange=function(){const o=s.readyState;(!o||o==="loaded"||o==="complete")&&(s.onload=s.onreadystatechange=null,s.parentNode&&s.parentNode.removeChild(s),n())},s.onerror=()=>{Qe("Long-poll script failed to load: "+e),this.sendNewPolls=!1,this.close()},this.myIFrame.doc.body.appendChild(s)}catch{}},Math.floor(1))}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const QE=16384,YE=45e3;let Qa=null;typeof MozWebSocket<"u"?Qa=MozWebSocket:typeof WebSocket<"u"&&(Qa=WebSocket);class Ut{constructor(e,n,s,o,l,c,f){this.connId=e,this.applicationId=s,this.appCheckToken=o,this.authToken=l,this.keepaliveTimer=null,this.frames=null,this.totalFrames=0,this.bytesSent=0,this.bytesReceived=0,this.log_=uo(this.connId),this.stats_=Xd(n),this.connURL=Ut.connectionURL_(n,c,f,o,s),this.nodeAdmin=n.nodeAdmin}static connectionURL_(e,n,s,o,l){const c={};return c[Z_]=Yd,typeof location<"u"&&location.hostname&&ry.test(location.hostname)&&(c[ty]=ny),n&&(c[ey]=n),s&&(c[iy]=s),o&&(c[vd]=o),l&&(c[sy]=l),uy(e,oy,c)}open(e,n){this.onDisconnect=n,this.onMessage=e,this.log_("Websocket connecting to "+this.connURL),this.everConnected_=!1,Ur.set("previous_websocket_failure",!0);try{let s;ek(),this.mySock=new Qa(this.connURL,[],s)}catch(s){this.log_("Error instantiating WebSocket.");const o=s.message||s.data;o&&this.log_(o),this.onClosed_();return}this.mySock.onopen=()=>{this.log_("Websocket connected."),this.everConnected_=!0},this.mySock.onclose=()=>{this.log_("Websocket connection was disconnected."),this.mySock=null,this.onClosed_()},this.mySock.onmessage=s=>{this.handleIncomingFrame(s)},this.mySock.onerror=s=>{this.log_("WebSocket error.  Closing connection.");const o=s.message||s.data;o&&this.log_(o),this.onClosed_()}}start(){}static forceDisallow(){Ut.forceDisallow_=!0}static isAvailable(){let e=!1;if(typeof navigator<"u"&&navigator.userAgent){const n=/Android ([0-9]{0,}\.[0-9]{0,})/,s=navigator.userAgent.match(n);s&&s.length>1&&parseFloat(s[1])<4.4&&(e=!0)}return!e&&Qa!==null&&!Ut.forceDisallow_}static previouslyFailed(){return Ur.isInMemoryStorage||Ur.get("previous_websocket_failure")===!0}markConnectionHealthy(){Ur.remove("previous_websocket_failure")}appendFrame_(e){if(this.frames.push(e),this.frames.length===this.totalFrames){const n=this.frames.join("");this.frames=null;const s=Qs(n);this.onMessage(s)}}handleNewFrameCount_(e){this.totalFrames=e,this.frames=[]}extractFrameCount_(e){if(M(this.frames===null,"We already have a frame buffer"),e.length<=6){const n=Number(e);if(!isNaN(n))return this.handleNewFrameCount_(n),null}return this.handleNewFrameCount_(1),e}handleIncomingFrame(e){if(this.mySock===null)return;const n=e.data;if(this.bytesReceived+=n.length,this.stats_.incrementCounter("bytes_received",n.length),this.resetKeepAlive(),this.frames!==null)this.appendFrame_(n);else{const s=this.extractFrameCount_(n);s!==null&&this.appendFrame_(s)}}send(e){this.resetKeepAlive();const n=Ve(e);this.bytesSent+=n.length,this.stats_.incrementCounter("bytes_sent",n.length);const s=X_(n,QE);s.length>1&&this.sendString_(String(s.length));for(let o=0;o<s.length;o++)this.sendString_(s[o])}shutdown_(){this.isClosed_=!0,this.keepaliveTimer&&(clearInterval(this.keepaliveTimer),this.keepaliveTimer=null),this.mySock&&(this.mySock.close(),this.mySock=null)}onClosed_(){this.isClosed_||(this.log_("WebSocket is closing itself"),this.shutdown_(),this.onDisconnect&&(this.onDisconnect(this.everConnected_),this.onDisconnect=null))}close(){this.isClosed_||(this.log_("WebSocket is being closed"),this.shutdown_())}resetKeepAlive(){clearInterval(this.keepaliveTimer),this.keepaliveTimer=setInterval(()=>{this.mySock&&this.sendString_("0"),this.resetKeepAlive()},Math.floor(YE))}sendString_(e){try{this.mySock.send(e)}catch(n){this.log_("Exception thrown from WebSocket.send():",n.message||n.data,"Closing connection."),setTimeout(this.onClosed_.bind(this),0)}}}Ut.responsesRequiredToBeHealthy=2;Ut.healthyTimeout=3e4;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Fi{static get ALL_TRANSPORTS(){return[lr,Ut]}static get IS_TRANSPORT_INITIALIZED(){return this.globalTransportInitialized_}constructor(e){this.initTransports_(e)}initTransports_(e){const n=Ut&&Ut.isAvailable();let s=n&&!Ut.previouslyFailed();if(e.webSocketOnly&&(n||rt("wss:// URL used, but browser isn't known to support websockets.  Trying anyway."),s=!0),s)this.transports_=[Ut];else{const o=this.transports_=[];for(const l of Fi.ALL_TRANSPORTS)l&&l.isAvailable()&&o.push(l);Fi.globalTransportInitialized_=!0}}initialTransport(){if(this.transports_.length>0)return this.transports_[0];throw new Error("No transports available")}upgradeTransport(){return this.transports_.length>1?this.transports_[1]:null}}Fi.globalTransportInitialized_=!1;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const XE=6e4,JE=5e3,ZE=10*1024,eC=100*1024,Xc="t",Eg="d",tC="s",Cg="r",nC="e",Sg="o",Ig="a",Tg="n",Rg="p",rC="h";class iC{constructor(e,n,s,o,l,c,f,p,g,y){this.id=e,this.repoInfo_=n,this.applicationId_=s,this.appCheckToken_=o,this.authToken_=l,this.onMessage_=c,this.onReady_=f,this.onDisconnect_=p,this.onKill_=g,this.lastSessionId=y,this.connectionCount=0,this.pendingDataMessages=[],this.state_=0,this.log_=uo("c:"+this.id+":"),this.transportManager_=new Fi(n),this.log_("Connection created"),this.start_()}start_(){const e=this.transportManager_.initialTransport();this.conn_=new e(this.nextTransportId_(),this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,null,this.lastSessionId),this.primaryResponsesRequired_=e.responsesRequiredToBeHealthy||0;const n=this.connReceiver_(this.conn_),s=this.disconnReceiver_(this.conn_);this.tx_=this.conn_,this.rx_=this.conn_,this.secondaryConn_=null,this.isHealthy_=!1,setTimeout(()=>{this.conn_&&this.conn_.open(n,s)},Math.floor(0));const o=e.healthyTimeout||0;o>0&&(this.healthyTimeout_=Hs(()=>{this.healthyTimeout_=null,this.isHealthy_||(this.conn_&&this.conn_.bytesReceived>eC?(this.log_("Connection exceeded healthy timeout but has received "+this.conn_.bytesReceived+" bytes.  Marking connection healthy."),this.isHealthy_=!0,this.conn_.markConnectionHealthy()):this.conn_&&this.conn_.bytesSent>ZE?this.log_("Connection exceeded healthy timeout but has sent "+this.conn_.bytesSent+" bytes.  Leaving connection alive."):(this.log_("Closing unhealthy connection after timeout."),this.close()))},Math.floor(o)))}nextTransportId_(){return"c:"+this.id+":"+this.connectionCount++}disconnReceiver_(e){return n=>{e===this.conn_?this.onConnectionLost_(n):e===this.secondaryConn_?(this.log_("Secondary connection lost."),this.onSecondaryConnectionLost_()):this.log_("closing an old connection")}}connReceiver_(e){return n=>{this.state_!==2&&(e===this.rx_?this.onPrimaryMessageReceived_(n):e===this.secondaryConn_?this.onSecondaryMessageReceived_(n):this.log_("message on old connection"))}}sendRequest(e){const n={t:"d",d:e};this.sendData_(n)}tryCleanupConnection(){this.tx_===this.secondaryConn_&&this.rx_===this.secondaryConn_&&(this.log_("cleaning up and promoting a connection: "+this.secondaryConn_.connId),this.conn_=this.secondaryConn_,this.secondaryConn_=null)}onSecondaryControl_(e){if(Xc in e){const n=e[Xc];n===Ig?this.upgradeIfSecondaryHealthy_():n===Cg?(this.log_("Got a reset on secondary, closing it"),this.secondaryConn_.close(),(this.tx_===this.secondaryConn_||this.rx_===this.secondaryConn_)&&this.close()):n===Sg&&(this.log_("got pong on secondary."),this.secondaryResponsesRequired_--,this.upgradeIfSecondaryHealthy_())}}onSecondaryMessageReceived_(e){const n=Fs("t",e),s=Fs("d",e);if(n==="c")this.onSecondaryControl_(s);else if(n==="d")this.pendingDataMessages.push(s);else throw new Error("Unknown protocol layer: "+n)}upgradeIfSecondaryHealthy_(){this.secondaryResponsesRequired_<=0?(this.log_("Secondary connection is healthy."),this.isHealthy_=!0,this.secondaryConn_.markConnectionHealthy(),this.proceedWithUpgrade_()):(this.log_("sending ping on secondary."),this.secondaryConn_.send({t:"c",d:{t:Rg,d:{}}}))}proceedWithUpgrade_(){this.secondaryConn_.start(),this.log_("sending client ack on secondary"),this.secondaryConn_.send({t:"c",d:{t:Ig,d:{}}}),this.log_("Ending transmission on primary"),this.conn_.send({t:"c",d:{t:Tg,d:{}}}),this.tx_=this.secondaryConn_,this.tryCleanupConnection()}onPrimaryMessageReceived_(e){const n=Fs("t",e),s=Fs("d",e);n==="c"?this.onControl_(s):n==="d"&&this.onDataMessage_(s)}onDataMessage_(e){this.onPrimaryResponse_(),this.onMessage_(e)}onPrimaryResponse_(){this.isHealthy_||(this.primaryResponsesRequired_--,this.primaryResponsesRequired_<=0&&(this.log_("Primary connection is healthy."),this.isHealthy_=!0,this.conn_.markConnectionHealthy()))}onControl_(e){const n=Fs(Xc,e);if(Eg in e){const s=e[Eg];if(n===rC){const o=Object.assign({},s);this.repoInfo_.isUsingEmulator&&(o.h=this.repoInfo_.host),this.onHandshake_(o)}else if(n===Tg){this.log_("recvd end transmission on primary"),this.rx_=this.secondaryConn_;for(let o=0;o<this.pendingDataMessages.length;++o)this.onDataMessage_(this.pendingDataMessages[o]);this.pendingDataMessages=[],this.tryCleanupConnection()}else n===tC?this.onConnectionShutdown_(s):n===Cg?this.onReset_(s):n===nC?yd("Server Error: "+s):n===Sg?(this.log_("got pong on primary."),this.onPrimaryResponse_(),this.sendPingOnPrimaryIfNecessary_()):yd("Unknown control packet command: "+n)}}onHandshake_(e){const n=e.ts,s=e.v,o=e.h;this.sessionId=e.s,this.repoInfo_.host=o,this.state_===0&&(this.conn_.start(),this.onConnectionEstablished_(this.conn_,n),Yd!==s&&rt("Protocol version mismatch detected"),this.tryStartUpgrade_())}tryStartUpgrade_(){const e=this.transportManager_.upgradeTransport();e&&this.startUpgrade_(e)}startUpgrade_(e){this.secondaryConn_=new e(this.nextTransportId_(),this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,this.sessionId),this.secondaryResponsesRequired_=e.responsesRequiredToBeHealthy||0;const n=this.connReceiver_(this.secondaryConn_),s=this.disconnReceiver_(this.secondaryConn_);this.secondaryConn_.open(n,s),Hs(()=>{this.secondaryConn_&&(this.log_("Timed out trying to upgrade."),this.secondaryConn_.close())},Math.floor(XE))}onReset_(e){this.log_("Reset packet received.  New host: "+e),this.repoInfo_.host=e,this.state_===1?this.close():(this.closeConnections_(),this.start_())}onConnectionEstablished_(e,n){this.log_("Realtime connection established."),this.conn_=e,this.state_=1,this.onReady_&&(this.onReady_(n,this.sessionId),this.onReady_=null),this.primaryResponsesRequired_===0?(this.log_("Primary connection is healthy."),this.isHealthy_=!0):Hs(()=>{this.sendPingOnPrimaryIfNecessary_()},Math.floor(JE))}sendPingOnPrimaryIfNecessary_(){!this.isHealthy_&&this.state_===1&&(this.log_("sending ping on primary."),this.sendData_({t:"c",d:{t:Rg,d:{}}}))}onSecondaryConnectionLost_(){const e=this.secondaryConn_;this.secondaryConn_=null,(this.tx_===e||this.rx_===e)&&this.close()}onConnectionLost_(e){this.conn_=null,!e&&this.state_===0?(this.log_("Realtime connection failed."),this.repoInfo_.isCacheableHost()&&(Ur.remove("host:"+this.repoInfo_.host),this.repoInfo_.internalHost=this.repoInfo_.host)):this.state_===1&&this.log_("Realtime connection lost."),this.close()}onConnectionShutdown_(e){this.log_("Connection shutdown command received. Shutting down..."),this.onKill_&&(this.onKill_(e),this.onKill_=null),this.onDisconnect_=null,this.close()}sendData_(e){if(this.state_!==1)throw"Connection is not connected";this.tx_.send(e)}close(){this.state_!==2&&(this.log_("Closing realtime connection."),this.state_=2,this.closeConnections_(),this.onDisconnect_&&(this.onDisconnect_(),this.onDisconnect_=null))}closeConnections_(){this.log_("Shutting down all connections"),this.conn_&&(this.conn_.close(),this.conn_=null),this.secondaryConn_&&(this.secondaryConn_.close(),this.secondaryConn_=null),this.healthyTimeout_&&(clearTimeout(this.healthyTimeout_),this.healthyTimeout_=null)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class my{put(e,n,s,o){}merge(e,n,s,o){}refreshAuthToken(e){}refreshAppCheckToken(e){}onDisconnectPut(e,n,s){}onDisconnectMerge(e,n,s){}onDisconnectCancel(e,n){}reportStats(e){}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class gy{constructor(e){this.allowedEvents_=e,this.listeners_={},M(Array.isArray(e)&&e.length>0,"Requires a non-empty array")}trigger(e,...n){if(Array.isArray(this.listeners_[e])){const s=[...this.listeners_[e]];for(let o=0;o<s.length;o++)s[o].callback.apply(s[o].context,n)}}on(e,n,s){this.validateEventType_(e),this.listeners_[e]=this.listeners_[e]||[],this.listeners_[e].push({callback:n,context:s});const o=this.getInitialEvent(e);o&&n.apply(s,o)}off(e,n,s){this.validateEventType_(e);const o=this.listeners_[e]||[];for(let l=0;l<o.length;l++)if(o[l].callback===n&&(!s||s===o[l].context)){o.splice(l,1);return}}validateEventType_(e){M(this.allowedEvents_.find(n=>n===e),"Unknown event: "+e)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ya extends gy{static getInstance(){return new Ya}constructor(){super(["online"]),this.online_=!0,typeof window<"u"&&typeof window.addEventListener<"u"&&!Wd()&&(window.addEventListener("online",()=>{this.online_||(this.online_=!0,this.trigger("online",!0))},!1),window.addEventListener("offline",()=>{this.online_&&(this.online_=!1,this.trigger("online",!1))},!1))}getInitialEvent(e){return M(e==="online","Unknown event type: "+e),[this.online_]}currentlyOnline(){return this.online_}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ng=32,Pg=768;class he{constructor(e,n){if(n===void 0){this.pieces_=e.split("/");let s=0;for(let o=0;o<this.pieces_.length;o++)this.pieces_[o].length>0&&(this.pieces_[s]=this.pieces_[o],s++);this.pieces_.length=s,this.pieceNum_=0}else this.pieces_=e,this.pieceNum_=n}toString(){let e="";for(let n=this.pieceNum_;n<this.pieces_.length;n++)this.pieces_[n]!==""&&(e+="/"+this.pieces_[n]);return e||"/"}}function ue(){return new he("")}function J(t){return t.pieceNum_>=t.pieces_.length?null:t.pieces_[t.pieceNum_]}function mr(t){return t.pieces_.length-t.pieceNum_}function _e(t){let e=t.pieceNum_;return e<t.pieces_.length&&e++,new he(t.pieces_,e)}function Zd(t){return t.pieceNum_<t.pieces_.length?t.pieces_[t.pieces_.length-1]:null}function sC(t){let e="";for(let n=t.pieceNum_;n<t.pieces_.length;n++)t.pieces_[n]!==""&&(e+="/"+encodeURIComponent(String(t.pieces_[n])));return e||"/"}function Js(t,e=0){return t.pieces_.slice(t.pieceNum_+e)}function _y(t){if(t.pieceNum_>=t.pieces_.length)return null;const e=[];for(let n=t.pieceNum_;n<t.pieces_.length-1;n++)e.push(t.pieces_[n]);return new he(e,0)}function Te(t,e){const n=[];for(let s=t.pieceNum_;s<t.pieces_.length;s++)n.push(t.pieces_[s]);if(e instanceof he)for(let s=e.pieceNum_;s<e.pieces_.length;s++)n.push(e.pieces_[s]);else{const s=e.split("/");for(let o=0;o<s.length;o++)s[o].length>0&&n.push(s[o])}return new he(n,0)}function Z(t){return t.pieceNum_>=t.pieces_.length}function lt(t,e){const n=J(t),s=J(e);if(n===null)return e;if(n===s)return lt(_e(t),_e(e));throw new Error("INTERNAL ERROR: innerPath ("+e+") is not within outerPath ("+t+")")}function oC(t,e){const n=Js(t,0),s=Js(e,0);for(let o=0;o<n.length&&o<s.length;o++){const l=ti(n[o],s[o]);if(l!==0)return l}return n.length===s.length?0:n.length<s.length?-1:1}function eh(t,e){if(mr(t)!==mr(e))return!1;for(let n=t.pieceNum_,s=e.pieceNum_;n<=t.pieces_.length;n++,s++)if(t.pieces_[n]!==e.pieces_[s])return!1;return!0}function zt(t,e){let n=t.pieceNum_,s=e.pieceNum_;if(mr(t)>mr(e))return!1;for(;n<t.pieces_.length;){if(t.pieces_[n]!==e.pieces_[s])return!1;++n,++s}return!0}class aC{constructor(e,n){this.errorPrefix_=n,this.parts_=Js(e,0),this.byteLength_=Math.max(1,this.parts_.length);for(let s=0;s<this.parts_.length;s++)this.byteLength_+=pl(this.parts_[s]);yy(this)}}function lC(t,e){t.parts_.length>0&&(t.byteLength_+=1),t.parts_.push(e),t.byteLength_+=pl(e),yy(t)}function uC(t){const e=t.parts_.pop();t.byteLength_-=pl(e),t.parts_.length>0&&(t.byteLength_-=1)}function yy(t){if(t.byteLength_>Pg)throw new Error(t.errorPrefix_+"has a key path longer than "+Pg+" bytes ("+t.byteLength_+").");if(t.parts_.length>Ng)throw new Error(t.errorPrefix_+"path specified exceeds the maximum depth that can be written ("+Ng+") or object contains a cycle "+Fr(t))}function Fr(t){return t.parts_.length===0?"":"in property '"+t.parts_.join(".")+"'"}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class th extends gy{static getInstance(){return new th}constructor(){super(["visible"]);let e,n;typeof document<"u"&&typeof document.addEventListener<"u"&&(typeof document.hidden<"u"?(n="visibilitychange",e="hidden"):typeof document.mozHidden<"u"?(n="mozvisibilitychange",e="mozHidden"):typeof document.msHidden<"u"?(n="msvisibilitychange",e="msHidden"):typeof document.webkitHidden<"u"&&(n="webkitvisibilitychange",e="webkitHidden")),this.visible_=!0,n&&document.addEventListener(n,()=>{const s=!document[e];s!==this.visible_&&(this.visible_=s,this.trigger("visible",s))},!1)}getInitialEvent(e){return M(e==="visible","Unknown event type: "+e),[this.visible_]}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Us=1e3,cC=300*1e3,Ag=30*1e3,dC=1.3,hC=3e4,fC="server_kill",xg=3;class Bt extends my{constructor(e,n,s,o,l,c,f,p){if(super(),this.repoInfo_=e,this.applicationId_=n,this.onDataUpdate_=s,this.onConnectStatus_=o,this.onServerInfoUpdate_=l,this.authTokenProvider_=c,this.appCheckTokenProvider_=f,this.authOverride_=p,this.id=Bt.nextPersistentConnectionId_++,this.log_=uo("p:"+this.id+":"),this.interruptReasons_={},this.listens=new Map,this.outstandingPuts_=[],this.outstandingGets_=[],this.outstandingPutCount_=0,this.outstandingGetCount_=0,this.onDisconnectRequestQueue_=[],this.connected_=!1,this.reconnectDelay_=Us,this.maxReconnectDelay_=cC,this.securityDebugCallback_=null,this.lastSessionId=null,this.establishConnectionTimer_=null,this.visible_=!1,this.requestCBHash_={},this.requestNumber_=0,this.realtime_=null,this.authToken_=null,this.appCheckToken_=null,this.forceTokenRefresh_=!1,this.invalidAuthTokenCount_=0,this.invalidAppCheckTokenCount_=0,this.firstConnection_=!0,this.lastConnectionAttemptTime_=null,this.lastConnectionEstablishedTime_=null,p)throw new Error("Auth override specified in options, but not supported on non Node.js platforms");th.getInstance().on("visible",this.onVisible_,this),e.host.indexOf("fblocal")===-1&&Ya.getInstance().on("online",this.onOnline_,this)}sendRequest(e,n,s){const o=++this.requestNumber_,l={r:o,a:e,b:n};this.log_(Ve(l)),M(this.connected_,"sendRequest call when we're not connected not allowed."),this.realtime_.sendRequest(l),s&&(this.requestCBHash_[o]=s)}get(e){this.initConnection_();const n=new Pt,o={action:"g",request:{p:e._path.toString(),q:e._queryObject},onComplete:c=>{const f=c.d;c.s==="ok"?n.resolve(f):n.reject(f)}};this.outstandingGets_.push(o),this.outstandingGetCount_++;const l=this.outstandingGets_.length-1;return this.connected_&&this.sendGet_(l),n.promise}listen(e,n,s,o){this.initConnection_();const l=e._queryIdentifier,c=e._path.toString();this.log_("Listen called for "+c+" "+l),this.listens.has(c)||this.listens.set(c,new Map),M(e._queryParams.isDefault()||!e._queryParams.loadsAllData(),"listen() called for non-default but complete query"),M(!this.listens.get(c).has(l),"listen() called twice for same path/queryId.");const f={onComplete:o,hashFn:n,query:e,tag:s};this.listens.get(c).set(l,f),this.connected_&&this.sendListen_(f)}sendGet_(e){const n=this.outstandingGets_[e];this.sendRequest("g",n.request,s=>{delete this.outstandingGets_[e],this.outstandingGetCount_--,this.outstandingGetCount_===0&&(this.outstandingGets_=[]),n.onComplete&&n.onComplete(s)})}sendListen_(e){const n=e.query,s=n._path.toString(),o=n._queryIdentifier;this.log_("Listen on "+s+" for "+o);const l={p:s},c="q";e.tag&&(l.q=n._queryObject,l.t=e.tag),l.h=e.hashFn(),this.sendRequest(c,l,f=>{const p=f.d,g=f.s;Bt.warnOnListenWarnings_(p,n),(this.listens.get(s)&&this.listens.get(s).get(o))===e&&(this.log_("listen response",f),g!=="ok"&&this.removeListen_(s,o),e.onComplete&&e.onComplete(g,p))})}static warnOnListenWarnings_(e,n){if(e&&typeof e=="object"&&sn(e,"w")){const s=Vr(e,"w");if(Array.isArray(s)&&~s.indexOf("no_index")){const o='".indexOn": "'+n._queryParams.getIndex().toString()+'"',l=n._path.toString();rt(`Using an unspecified index. Your data will be downloaded and filtered on the client. Consider adding ${o} at ${l} to your security rules for better performance.`)}}}refreshAuthToken(e){this.authToken_=e,this.log_("Auth token refreshed"),this.authToken_?this.tryAuth():this.connected_&&this.sendRequest("unauth",{},()=>{}),this.reduceReconnectDelayIfAdminCredential_(e)}reduceReconnectDelayIfAdminCredential_(e){(e&&e.length===40||ok(e))&&(this.log_("Admin auth credential detected.  Reducing max reconnect time."),this.maxReconnectDelay_=Ag)}refreshAppCheckToken(e){this.appCheckToken_=e,this.log_("App check token refreshed"),this.appCheckToken_?this.tryAppCheck():this.connected_&&this.sendRequest("unappeck",{},()=>{})}tryAuth(){if(this.connected_&&this.authToken_){const e=this.authToken_,n=sk(e)?"auth":"gauth",s={cred:e};this.authOverride_===null?s.noauth=!0:typeof this.authOverride_=="object"&&(s.authvar=this.authOverride_),this.sendRequest(n,s,o=>{const l=o.s,c=o.d||"error";this.authToken_===e&&(l==="ok"?this.invalidAuthTokenCount_=0:this.onAuthRevoked_(l,c))})}}tryAppCheck(){this.connected_&&this.appCheckToken_&&this.sendRequest("appcheck",{token:this.appCheckToken_},e=>{const n=e.s,s=e.d||"error";n==="ok"?this.invalidAppCheckTokenCount_=0:this.onAppCheckRevoked_(n,s)})}unlisten(e,n){const s=e._path.toString(),o=e._queryIdentifier;this.log_("Unlisten called for "+s+" "+o),M(e._queryParams.isDefault()||!e._queryParams.loadsAllData(),"unlisten() called for non-default but complete query"),this.removeListen_(s,o)&&this.connected_&&this.sendUnlisten_(s,o,e._queryObject,n)}sendUnlisten_(e,n,s,o){this.log_("Unlisten on "+e+" for "+n);const l={p:e},c="n";o&&(l.q=s,l.t=o),this.sendRequest(c,l)}onDisconnectPut(e,n,s){this.initConnection_(),this.connected_?this.sendOnDisconnect_("o",e,n,s):this.onDisconnectRequestQueue_.push({pathString:e,action:"o",data:n,onComplete:s})}onDisconnectMerge(e,n,s){this.initConnection_(),this.connected_?this.sendOnDisconnect_("om",e,n,s):this.onDisconnectRequestQueue_.push({pathString:e,action:"om",data:n,onComplete:s})}onDisconnectCancel(e,n){this.initConnection_(),this.connected_?this.sendOnDisconnect_("oc",e,null,n):this.onDisconnectRequestQueue_.push({pathString:e,action:"oc",data:null,onComplete:n})}sendOnDisconnect_(e,n,s,o){const l={p:n,d:s};this.log_("onDisconnect "+e,l),this.sendRequest(e,l,c=>{o&&setTimeout(()=>{o(c.s,c.d)},Math.floor(0))})}put(e,n,s,o){this.putInternal("p",e,n,s,o)}merge(e,n,s,o){this.putInternal("m",e,n,s,o)}putInternal(e,n,s,o,l){this.initConnection_();const c={p:n,d:s};l!==void 0&&(c.h=l),this.outstandingPuts_.push({action:e,request:c,onComplete:o}),this.outstandingPutCount_++;const f=this.outstandingPuts_.length-1;this.connected_?this.sendPut_(f):this.log_("Buffering put: "+n)}sendPut_(e){const n=this.outstandingPuts_[e].action,s=this.outstandingPuts_[e].request,o=this.outstandingPuts_[e].onComplete;this.outstandingPuts_[e].queued=this.connected_,this.sendRequest(n,s,l=>{this.log_(n+" response",l),delete this.outstandingPuts_[e],this.outstandingPutCount_--,this.outstandingPutCount_===0&&(this.outstandingPuts_=[]),o&&o(l.s,l.d)})}reportStats(e){if(this.connected_){const n={c:e};this.log_("reportStats",n),this.sendRequest("s",n,s=>{if(s.s!=="ok"){const l=s.d;this.log_("reportStats","Error sending stats: "+l)}})}}onDataMessage_(e){if("r"in e){this.log_("from server: "+Ve(e));const n=e.r,s=this.requestCBHash_[n];s&&(delete this.requestCBHash_[n],s(e.b))}else{if("error"in e)throw"A server-side error has occurred: "+e.error;"a"in e&&this.onDataPush_(e.a,e.b)}}onDataPush_(e,n){this.log_("handleServerMessage",e,n),e==="d"?this.onDataUpdate_(n.p,n.d,!1,n.t):e==="m"?this.onDataUpdate_(n.p,n.d,!0,n.t):e==="c"?this.onListenRevoked_(n.p,n.q):e==="ac"?this.onAuthRevoked_(n.s,n.d):e==="apc"?this.onAppCheckRevoked_(n.s,n.d):e==="sd"?this.onSecurityDebugPacket_(n):yd("Unrecognized action received from server: "+Ve(e)+`
Are you using the latest client?`)}onReady_(e,n){this.log_("connection ready"),this.connected_=!0,this.lastConnectionEstablishedTime_=new Date().getTime(),this.handleTimestamp_(e),this.lastSessionId=n,this.firstConnection_&&this.sendConnectStats_(),this.restoreState_(),this.firstConnection_=!1,this.onConnectStatus_(!0)}scheduleConnect_(e){M(!this.realtime_,"Scheduling a connect when we're already connected/ing?"),this.establishConnectionTimer_&&clearTimeout(this.establishConnectionTimer_),this.establishConnectionTimer_=setTimeout(()=>{this.establishConnectionTimer_=null,this.establishConnection_()},Math.floor(e))}initConnection_(){!this.realtime_&&this.firstConnection_&&this.scheduleConnect_(0)}onVisible_(e){e&&!this.visible_&&this.reconnectDelay_===this.maxReconnectDelay_&&(this.log_("Window became visible.  Reducing delay."),this.reconnectDelay_=Us,this.realtime_||this.scheduleConnect_(0)),this.visible_=e}onOnline_(e){e?(this.log_("Browser went online."),this.reconnectDelay_=Us,this.realtime_||this.scheduleConnect_(0)):(this.log_("Browser went offline.  Killing connection."),this.realtime_&&this.realtime_.close())}onRealtimeDisconnect_(){if(this.log_("data client disconnected"),this.connected_=!1,this.realtime_=null,this.cancelSentTransactions_(),this.requestCBHash_={},this.shouldReconnect_()){this.visible_?this.lastConnectionEstablishedTime_&&(new Date().getTime()-this.lastConnectionEstablishedTime_>hC&&(this.reconnectDelay_=Us),this.lastConnectionEstablishedTime_=null):(this.log_("Window isn't visible.  Delaying reconnect."),this.reconnectDelay_=this.maxReconnectDelay_,this.lastConnectionAttemptTime_=new Date().getTime());const e=Math.max(0,new Date().getTime()-this.lastConnectionAttemptTime_);let n=Math.max(0,this.reconnectDelay_-e);n=Math.random()*n,this.log_("Trying to reconnect in "+n+"ms"),this.scheduleConnect_(n),this.reconnectDelay_=Math.min(this.maxReconnectDelay_,this.reconnectDelay_*dC)}this.onConnectStatus_(!1)}async establishConnection_(){if(this.shouldReconnect_()){this.log_("Making a connection attempt"),this.lastConnectionAttemptTime_=new Date().getTime(),this.lastConnectionEstablishedTime_=null;const e=this.onDataMessage_.bind(this),n=this.onReady_.bind(this),s=this.onRealtimeDisconnect_.bind(this),o=this.id+":"+Bt.nextConnectionId_++,l=this.lastSessionId;let c=!1,f=null;const p=function(){f?f.close():(c=!0,s())},g=function(v){M(f,"sendRequest call when we're not connected not allowed."),f.sendRequest(v)};this.realtime_={close:p,sendRequest:g};const y=this.forceTokenRefresh_;this.forceTokenRefresh_=!1;try{const[v,w]=await Promise.all([this.authTokenProvider_.getToken(y),this.appCheckTokenProvider_.getToken(y)]);c?Qe("getToken() completed but was canceled"):(Qe("getToken() completed. Creating connection."),this.authToken_=v&&v.accessToken,this.appCheckToken_=w&&w.token,f=new iC(o,this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,e,n,s,R=>{rt(R+" ("+this.repoInfo_.toString()+")"),this.interrupt(fC)},l))}catch(v){this.log_("Failed to get token: "+v),c||(this.repoInfo_.nodeAdmin&&rt(v),p())}}}interrupt(e){Qe("Interrupting connection for reason: "+e),this.interruptReasons_[e]=!0,this.realtime_?this.realtime_.close():(this.establishConnectionTimer_&&(clearTimeout(this.establishConnectionTimer_),this.establishConnectionTimer_=null),this.connected_&&this.onRealtimeDisconnect_())}resume(e){Qe("Resuming connection for reason: "+e),delete this.interruptReasons_[e],qa(this.interruptReasons_)&&(this.reconnectDelay_=Us,this.realtime_||this.scheduleConnect_(0))}handleTimestamp_(e){const n=e-new Date().getTime();this.onServerInfoUpdate_({serverTimeOffset:n})}cancelSentTransactions_(){for(let e=0;e<this.outstandingPuts_.length;e++){const n=this.outstandingPuts_[e];n&&"h"in n.request&&n.queued&&(n.onComplete&&n.onComplete("disconnect"),delete this.outstandingPuts_[e],this.outstandingPutCount_--)}this.outstandingPutCount_===0&&(this.outstandingPuts_=[])}onListenRevoked_(e,n){let s;n?s=n.map(l=>Qd(l)).join("$"):s="default";const o=this.removeListen_(e,s);o&&o.onComplete&&o.onComplete("permission_denied")}removeListen_(e,n){const s=new he(e).toString();let o;if(this.listens.has(s)){const l=this.listens.get(s);o=l.get(n),l.delete(n),l.size===0&&this.listens.delete(s)}else o=void 0;return o}onAuthRevoked_(e,n){Qe("Auth token revoked: "+e+"/"+n),this.authToken_=null,this.forceTokenRefresh_=!0,this.realtime_.close(),(e==="invalid_token"||e==="permission_denied")&&(this.invalidAuthTokenCount_++,this.invalidAuthTokenCount_>=xg&&(this.reconnectDelay_=Ag,this.authTokenProvider_.notifyForInvalidToken()))}onAppCheckRevoked_(e,n){Qe("App check token revoked: "+e+"/"+n),this.appCheckToken_=null,this.forceTokenRefresh_=!0,(e==="invalid_token"||e==="permission_denied")&&(this.invalidAppCheckTokenCount_++,this.invalidAppCheckTokenCount_>=xg&&this.appCheckTokenProvider_.notifyForInvalidToken())}onSecurityDebugPacket_(e){this.securityDebugCallback_?this.securityDebugCallback_(e):"msg"in e&&console.log("FIREBASE: "+e.msg.replace(`
`,`
FIREBASE: `))}restoreState_(){this.tryAuth(),this.tryAppCheck();for(const e of this.listens.values())for(const n of e.values())this.sendListen_(n);for(let e=0;e<this.outstandingPuts_.length;e++)this.outstandingPuts_[e]&&this.sendPut_(e);for(;this.onDisconnectRequestQueue_.length;){const e=this.onDisconnectRequestQueue_.shift();this.sendOnDisconnect_(e.action,e.pathString,e.data,e.onComplete)}for(let e=0;e<this.outstandingGets_.length;e++)this.outstandingGets_[e]&&this.sendGet_(e)}sendConnectStats_(){const e={};let n="js";e["sdk."+n+"."+q_.replace(/\./g,"-")]=1,Wd()?e["framework.cordova"]=1:F_()&&(e["framework.reactnative"]=1),this.reportStats(e)}shouldReconnect_(){const e=Ya.getInstance().currentlyOnline();return qa(this.interruptReasons_)&&e}}Bt.nextPersistentConnectionId_=0;Bt.nextConnectionId_=0;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ne{constructor(e,n){this.name=e,this.node=n}static Wrap(e,n){return new ne(e,n)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class _l{getCompare(){return this.compare.bind(this)}indexedValueChanged(e,n){const s=new ne(pr,e),o=new ne(pr,n);return this.compare(s,o)!==0}minPost(){return ne.MIN}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Da;class vy extends _l{static get __EMPTY_NODE(){return Da}static set __EMPTY_NODE(e){Da=e}compare(e,n){return ti(e.name,n.name)}isDefinedOn(e){throw Vi("KeyIndex.isDefinedOn not expected to be called.")}indexedValueChanged(e,n){return!1}minPost(){return ne.MIN}maxPost(){return new ne(Dn,Da)}makePost(e,n){return M(typeof e=="string","KeyIndex indexValue must always be a string."),new ne(e,Da)}toString(){return".key"}}const pn=new vy;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class La{constructor(e,n,s,o,l=null){this.isReverse_=o,this.resultGenerator_=l,this.nodeStack_=[];let c=1;for(;!e.isEmpty();)if(e=e,c=n?s(e.key,n):1,o&&(c*=-1),c<0)this.isReverse_?e=e.left:e=e.right;else if(c===0){this.nodeStack_.push(e);break}else this.nodeStack_.push(e),this.isReverse_?e=e.right:e=e.left}getNext(){if(this.nodeStack_.length===0)return null;let e=this.nodeStack_.pop(),n;if(this.resultGenerator_?n=this.resultGenerator_(e.key,e.value):n={key:e.key,value:e.value},this.isReverse_)for(e=e.left;!e.isEmpty();)this.nodeStack_.push(e),e=e.right;else for(e=e.right;!e.isEmpty();)this.nodeStack_.push(e),e=e.left;return n}hasNext(){return this.nodeStack_.length>0}peek(){if(this.nodeStack_.length===0)return null;const e=this.nodeStack_[this.nodeStack_.length-1];return this.resultGenerator_?this.resultGenerator_(e.key,e.value):{key:e.key,value:e.value}}}class Ge{constructor(e,n,s,o,l){this.key=e,this.value=n,this.color=s??Ge.RED,this.left=o??vt.EMPTY_NODE,this.right=l??vt.EMPTY_NODE}copy(e,n,s,o,l){return new Ge(e??this.key,n??this.value,s??this.color,o??this.left,l??this.right)}count(){return this.left.count()+1+this.right.count()}isEmpty(){return!1}inorderTraversal(e){return this.left.inorderTraversal(e)||!!e(this.key,this.value)||this.right.inorderTraversal(e)}reverseTraversal(e){return this.right.reverseTraversal(e)||e(this.key,this.value)||this.left.reverseTraversal(e)}min_(){return this.left.isEmpty()?this:this.left.min_()}minKey(){return this.min_().key}maxKey(){return this.right.isEmpty()?this.key:this.right.maxKey()}insert(e,n,s){let o=this;const l=s(e,o.key);return l<0?o=o.copy(null,null,null,o.left.insert(e,n,s),null):l===0?o=o.copy(null,n,null,null,null):o=o.copy(null,null,null,null,o.right.insert(e,n,s)),o.fixUp_()}removeMin_(){if(this.left.isEmpty())return vt.EMPTY_NODE;let e=this;return!e.left.isRed_()&&!e.left.left.isRed_()&&(e=e.moveRedLeft_()),e=e.copy(null,null,null,e.left.removeMin_(),null),e.fixUp_()}remove(e,n){let s,o;if(s=this,n(e,s.key)<0)!s.left.isEmpty()&&!s.left.isRed_()&&!s.left.left.isRed_()&&(s=s.moveRedLeft_()),s=s.copy(null,null,null,s.left.remove(e,n),null);else{if(s.left.isRed_()&&(s=s.rotateRight_()),!s.right.isEmpty()&&!s.right.isRed_()&&!s.right.left.isRed_()&&(s=s.moveRedRight_()),n(e,s.key)===0){if(s.right.isEmpty())return vt.EMPTY_NODE;o=s.right.min_(),s=s.copy(o.key,o.value,null,null,s.right.removeMin_())}s=s.copy(null,null,null,null,s.right.remove(e,n))}return s.fixUp_()}isRed_(){return this.color}fixUp_(){let e=this;return e.right.isRed_()&&!e.left.isRed_()&&(e=e.rotateLeft_()),e.left.isRed_()&&e.left.left.isRed_()&&(e=e.rotateRight_()),e.left.isRed_()&&e.right.isRed_()&&(e=e.colorFlip_()),e}moveRedLeft_(){let e=this.colorFlip_();return e.right.left.isRed_()&&(e=e.copy(null,null,null,null,e.right.rotateRight_()),e=e.rotateLeft_(),e=e.colorFlip_()),e}moveRedRight_(){let e=this.colorFlip_();return e.left.left.isRed_()&&(e=e.rotateRight_(),e=e.colorFlip_()),e}rotateLeft_(){const e=this.copy(null,null,Ge.RED,null,this.right.left);return this.right.copy(null,null,this.color,e,null)}rotateRight_(){const e=this.copy(null,null,Ge.RED,this.left.right,null);return this.left.copy(null,null,this.color,null,e)}colorFlip_(){const e=this.left.copy(null,null,!this.left.color,null,null),n=this.right.copy(null,null,!this.right.color,null,null);return this.copy(null,null,!this.color,e,n)}checkMaxDepth_(){const e=this.check_();return Math.pow(2,e)<=this.count()+1}check_(){if(this.isRed_()&&this.left.isRed_())throw new Error("Red node has red child("+this.key+","+this.value+")");if(this.right.isRed_())throw new Error("Right child of ("+this.key+","+this.value+") is red");const e=this.left.check_();if(e!==this.right.check_())throw new Error("Black depths differ");return e+(this.isRed_()?0:1)}}Ge.RED=!0;Ge.BLACK=!1;class pC{copy(e,n,s,o,l){return this}insert(e,n,s){return new Ge(e,n,null)}remove(e,n){return this}count(){return 0}isEmpty(){return!0}inorderTraversal(e){return!1}reverseTraversal(e){return!1}minKey(){return null}maxKey(){return null}check_(){return 0}isRed_(){return!1}}class vt{constructor(e,n=vt.EMPTY_NODE){this.comparator_=e,this.root_=n}insert(e,n){return new vt(this.comparator_,this.root_.insert(e,n,this.comparator_).copy(null,null,Ge.BLACK,null,null))}remove(e){return new vt(this.comparator_,this.root_.remove(e,this.comparator_).copy(null,null,Ge.BLACK,null,null))}get(e){let n,s=this.root_;for(;!s.isEmpty();){if(n=this.comparator_(e,s.key),n===0)return s.value;n<0?s=s.left:n>0&&(s=s.right)}return null}getPredecessorKey(e){let n,s=this.root_,o=null;for(;!s.isEmpty();)if(n=this.comparator_(e,s.key),n===0){if(s.left.isEmpty())return o?o.key:null;for(s=s.left;!s.right.isEmpty();)s=s.right;return s.key}else n<0?s=s.left:n>0&&(o=s,s=s.right);throw new Error("Attempted to find predecessor key for a nonexistent key.  What gives?")}isEmpty(){return this.root_.isEmpty()}count(){return this.root_.count()}minKey(){return this.root_.minKey()}maxKey(){return this.root_.maxKey()}inorderTraversal(e){return this.root_.inorderTraversal(e)}reverseTraversal(e){return this.root_.reverseTraversal(e)}getIterator(e){return new La(this.root_,null,this.comparator_,!1,e)}getIteratorFrom(e,n){return new La(this.root_,e,this.comparator_,!1,n)}getReverseIteratorFrom(e,n){return new La(this.root_,e,this.comparator_,!0,n)}getReverseIterator(e){return new La(this.root_,null,this.comparator_,!0,e)}}vt.EMPTY_NODE=new pC;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function mC(t,e){return ti(t.name,e.name)}function nh(t,e){return ti(t,e)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let wd;function gC(t){wd=t}const wy=function(t){return typeof t=="number"?"number:"+J_(t):"string:"+t},ky=function(t){if(t.isLeafNode()){const e=t.val();M(typeof e=="string"||typeof e=="number"||typeof e=="object"&&sn(e,".sv"),"Priority must be a string or number.")}else M(t===wd||t.isEmpty(),"priority of unexpected type.");M(t===wd||t.getPriority().isEmpty(),"Priority nodes can't have a priority of their own.")};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Og;class Ke{static set __childrenNodeConstructor(e){Og=e}static get __childrenNodeConstructor(){return Og}constructor(e,n=Ke.__childrenNodeConstructor.EMPTY_NODE){this.value_=e,this.priorityNode_=n,this.lazyHash_=null,M(this.value_!==void 0&&this.value_!==null,"LeafNode shouldn't be created with null/undefined value."),ky(this.priorityNode_)}isLeafNode(){return!0}getPriority(){return this.priorityNode_}updatePriority(e){return new Ke(this.value_,e)}getImmediateChild(e){return e===".priority"?this.priorityNode_:Ke.__childrenNodeConstructor.EMPTY_NODE}getChild(e){return Z(e)?this:J(e)===".priority"?this.priorityNode_:Ke.__childrenNodeConstructor.EMPTY_NODE}hasChild(){return!1}getPredecessorChildName(e,n){return null}updateImmediateChild(e,n){return e===".priority"?this.updatePriority(n):n.isEmpty()&&e!==".priority"?this:Ke.__childrenNodeConstructor.EMPTY_NODE.updateImmediateChild(e,n).updatePriority(this.priorityNode_)}updateChild(e,n){const s=J(e);return s===null?n:n.isEmpty()&&s!==".priority"?this:(M(s!==".priority"||mr(e)===1,".priority must be the last token in a path"),this.updateImmediateChild(s,Ke.__childrenNodeConstructor.EMPTY_NODE.updateChild(_e(e),n)))}isEmpty(){return!1}numChildren(){return 0}forEachChild(e,n){return!1}val(e){return e&&!this.getPriority().isEmpty()?{".value":this.getValue(),".priority":this.getPriority().val()}:this.getValue()}hash(){if(this.lazyHash_===null){let e="";this.priorityNode_.isEmpty()||(e+="priority:"+wy(this.priorityNode_.val())+":");const n=typeof this.value_;e+=n+":",n==="number"?e+=J_(this.value_):e+=this.value_,this.lazyHash_=Q_(e)}return this.lazyHash_}getValue(){return this.value_}compareTo(e){return e===Ke.__childrenNodeConstructor.EMPTY_NODE?1:e instanceof Ke.__childrenNodeConstructor?-1:(M(e.isLeafNode(),"Unknown node type"),this.compareToLeafNode_(e))}compareToLeafNode_(e){const n=typeof e.value_,s=typeof this.value_,o=Ke.VALUE_TYPE_ORDER.indexOf(n),l=Ke.VALUE_TYPE_ORDER.indexOf(s);return M(o>=0,"Unknown leaf type: "+n),M(l>=0,"Unknown leaf type: "+s),o===l?s==="object"?0:this.value_<e.value_?-1:this.value_===e.value_?0:1:l-o}withIndex(){return this}isIndexed(){return!0}equals(e){if(e===this)return!0;if(e.isLeafNode()){const n=e;return this.value_===n.value_&&this.priorityNode_.equals(n.priorityNode_)}else return!1}}Ke.VALUE_TYPE_ORDER=["object","boolean","number","string"];/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Ey,Cy;function _C(t){Ey=t}function yC(t){Cy=t}class vC extends _l{compare(e,n){const s=e.node.getPriority(),o=n.node.getPriority(),l=s.compareTo(o);return l===0?ti(e.name,n.name):l}isDefinedOn(e){return!e.getPriority().isEmpty()}indexedValueChanged(e,n){return!e.getPriority().equals(n.getPriority())}minPost(){return ne.MIN}maxPost(){return new ne(Dn,new Ke("[PRIORITY-POST]",Cy))}makePost(e,n){const s=Ey(e);return new ne(n,new Ke("[PRIORITY-POST]",s))}toString(){return".priority"}}const ke=new vC;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const wC=Math.log(2);class kC{constructor(e){const n=l=>parseInt(Math.log(l)/wC,10),s=l=>parseInt(Array(l+1).join("1"),2);this.count=n(e+1),this.current_=this.count-1;const o=s(this.count);this.bits_=e+1&o}nextBitIsOne(){const e=!(this.bits_&1<<this.current_);return this.current_--,e}}const Xa=function(t,e,n,s){t.sort(e);const o=function(p,g){const y=g-p;let v,w;if(y===0)return null;if(y===1)return v=t[p],w=n?n(v):v,new Ge(w,v.node,Ge.BLACK,null,null);{const R=parseInt(y/2,10)+p,D=o(p,R),U=o(R+1,g);return v=t[R],w=n?n(v):v,new Ge(w,v.node,Ge.BLACK,D,U)}},l=function(p){let g=null,y=null,v=t.length;const w=function(D,U){const z=v-D,fe=v;v-=D;const ce=o(z+1,fe),ie=t[z],ee=n?n(ie):ie;R(new Ge(ee,ie.node,U,null,ce))},R=function(D){g?(g.left=D,g=D):(y=D,g=D)};for(let D=0;D<p.count;++D){const U=p.nextBitIsOne(),z=Math.pow(2,p.count-(D+1));U?w(z,Ge.BLACK):(w(z,Ge.BLACK),w(z,Ge.RED))}return y},c=new kC(t.length),f=l(c);return new vt(s||e,f)};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Jc;const Ai={};class Pn{static get Default(){return M(Ai&&ke,"ChildrenNode.ts has not been loaded"),Jc=Jc||new Pn({".priority":Ai},{".priority":ke}),Jc}constructor(e,n){this.indexes_=e,this.indexSet_=n}get(e){const n=Vr(this.indexes_,e);if(!n)throw new Error("No index defined for "+e);return n instanceof vt?n:null}hasIndex(e){return sn(this.indexSet_,e.toString())}addIndex(e,n){M(e!==pn,"KeyIndex always exists and isn't meant to be added to the IndexMap.");const s=[];let o=!1;const l=n.getIterator(ne.Wrap);let c=l.getNext();for(;c;)o=o||e.isDefinedOn(c.node),s.push(c),c=l.getNext();let f;o?f=Xa(s,e.getCompare()):f=Ai;const p=e.toString(),g=Object.assign({},this.indexSet_);g[p]=e;const y=Object.assign({},this.indexes_);return y[p]=f,new Pn(y,g)}addToIndexes(e,n){const s=Ka(this.indexes_,(o,l)=>{const c=Vr(this.indexSet_,l);if(M(c,"Missing index implementation for "+l),o===Ai)if(c.isDefinedOn(e.node)){const f=[],p=n.getIterator(ne.Wrap);let g=p.getNext();for(;g;)g.name!==e.name&&f.push(g),g=p.getNext();return f.push(e),Xa(f,c.getCompare())}else return Ai;else{const f=n.get(e.name);let p=o;return f&&(p=p.remove(new ne(e.name,f))),p.insert(e,e.node)}});return new Pn(s,this.indexSet_)}removeFromIndexes(e,n){const s=Ka(this.indexes_,o=>{if(o===Ai)return o;{const l=n.get(e.name);return l?o.remove(new ne(e.name,l)):o}});return new Pn(s,this.indexSet_)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let zs;class K{static get EMPTY_NODE(){return zs||(zs=new K(new vt(nh),null,Pn.Default))}constructor(e,n,s){this.children_=e,this.priorityNode_=n,this.indexMap_=s,this.lazyHash_=null,this.priorityNode_&&ky(this.priorityNode_),this.children_.isEmpty()&&M(!this.priorityNode_||this.priorityNode_.isEmpty(),"An empty node cannot have a priority")}isLeafNode(){return!1}getPriority(){return this.priorityNode_||zs}updatePriority(e){return this.children_.isEmpty()?this:new K(this.children_,e,this.indexMap_)}getImmediateChild(e){if(e===".priority")return this.getPriority();{const n=this.children_.get(e);return n===null?zs:n}}getChild(e){const n=J(e);return n===null?this:this.getImmediateChild(n).getChild(_e(e))}hasChild(e){return this.children_.get(e)!==null}updateImmediateChild(e,n){if(M(n,"We should always be passing snapshot nodes"),e===".priority")return this.updatePriority(n);{const s=new ne(e,n);let o,l;n.isEmpty()?(o=this.children_.remove(e),l=this.indexMap_.removeFromIndexes(s,this.children_)):(o=this.children_.insert(e,n),l=this.indexMap_.addToIndexes(s,this.children_));const c=o.isEmpty()?zs:this.priorityNode_;return new K(o,c,l)}}updateChild(e,n){const s=J(e);if(s===null)return n;{M(J(e)!==".priority"||mr(e)===1,".priority must be the last token in a path");const o=this.getImmediateChild(s).updateChild(_e(e),n);return this.updateImmediateChild(s,o)}}isEmpty(){return this.children_.isEmpty()}numChildren(){return this.children_.count()}val(e){if(this.isEmpty())return null;const n={};let s=0,o=0,l=!0;if(this.forEachChild(ke,(c,f)=>{n[c]=f.val(e),s++,l&&K.INTEGER_REGEXP_.test(c)?o=Math.max(o,Number(c)):l=!1}),!e&&l&&o<2*s){const c=[];for(const f in n)c[f]=n[f];return c}else return e&&!this.getPriority().isEmpty()&&(n[".priority"]=this.getPriority().val()),n}hash(){if(this.lazyHash_===null){let e="";this.getPriority().isEmpty()||(e+="priority:"+wy(this.getPriority().val())+":"),this.forEachChild(ke,(n,s)=>{const o=s.hash();o!==""&&(e+=":"+n+":"+o)}),this.lazyHash_=e===""?"":Q_(e)}return this.lazyHash_}getPredecessorChildName(e,n,s){const o=this.resolveIndex_(s);if(o){const l=o.getPredecessorKey(new ne(e,n));return l?l.name:null}else return this.children_.getPredecessorKey(e)}getFirstChildName(e){const n=this.resolveIndex_(e);if(n){const s=n.minKey();return s&&s.name}else return this.children_.minKey()}getFirstChild(e){const n=this.getFirstChildName(e);return n?new ne(n,this.children_.get(n)):null}getLastChildName(e){const n=this.resolveIndex_(e);if(n){const s=n.maxKey();return s&&s.name}else return this.children_.maxKey()}getLastChild(e){const n=this.getLastChildName(e);return n?new ne(n,this.children_.get(n)):null}forEachChild(e,n){const s=this.resolveIndex_(e);return s?s.inorderTraversal(o=>n(o.name,o.node)):this.children_.inorderTraversal(n)}getIterator(e){return this.getIteratorFrom(e.minPost(),e)}getIteratorFrom(e,n){const s=this.resolveIndex_(n);if(s)return s.getIteratorFrom(e,o=>o);{const o=this.children_.getIteratorFrom(e.name,ne.Wrap);let l=o.peek();for(;l!=null&&n.compare(l,e)<0;)o.getNext(),l=o.peek();return o}}getReverseIterator(e){return this.getReverseIteratorFrom(e.maxPost(),e)}getReverseIteratorFrom(e,n){const s=this.resolveIndex_(n);if(s)return s.getReverseIteratorFrom(e,o=>o);{const o=this.children_.getReverseIteratorFrom(e.name,ne.Wrap);let l=o.peek();for(;l!=null&&n.compare(l,e)>0;)o.getNext(),l=o.peek();return o}}compareTo(e){return this.isEmpty()?e.isEmpty()?0:-1:e.isLeafNode()||e.isEmpty()?1:e===co?-1:0}withIndex(e){if(e===pn||this.indexMap_.hasIndex(e))return this;{const n=this.indexMap_.addIndex(e,this.children_);return new K(this.children_,this.priorityNode_,n)}}isIndexed(e){return e===pn||this.indexMap_.hasIndex(e)}equals(e){if(e===this)return!0;if(e.isLeafNode())return!1;{const n=e;if(this.getPriority().equals(n.getPriority()))if(this.children_.count()===n.children_.count()){const s=this.getIterator(ke),o=n.getIterator(ke);let l=s.getNext(),c=o.getNext();for(;l&&c;){if(l.name!==c.name||!l.node.equals(c.node))return!1;l=s.getNext(),c=o.getNext()}return l===null&&c===null}else return!1;else return!1}}resolveIndex_(e){return e===pn?null:this.indexMap_.get(e.toString())}}K.INTEGER_REGEXP_=/^(0|[1-9]\d*)$/;class EC extends K{constructor(){super(new vt(nh),K.EMPTY_NODE,Pn.Default)}compareTo(e){return e===this?0:1}equals(e){return e===this}getPriority(){return this}getImmediateChild(e){return K.EMPTY_NODE}isEmpty(){return!1}}const co=new EC;Object.defineProperties(ne,{MIN:{value:new ne(pr,K.EMPTY_NODE)},MAX:{value:new ne(Dn,co)}});vy.__EMPTY_NODE=K.EMPTY_NODE;Ke.__childrenNodeConstructor=K;gC(co);yC(co);/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const CC=!0;function Ae(t,e=null){if(t===null)return K.EMPTY_NODE;if(typeof t=="object"&&".priority"in t&&(e=t[".priority"]),M(e===null||typeof e=="string"||typeof e=="number"||typeof e=="object"&&".sv"in e,"Invalid priority type found: "+typeof e),typeof t=="object"&&".value"in t&&t[".value"]!==null&&(t=t[".value"]),typeof t!="object"||".sv"in t){const n=t;return new Ke(n,Ae(e))}if(!(t instanceof Array)&&CC){const n=[];let s=!1;if(Ye(t,(c,f)=>{if(c.substring(0,1)!=="."){const p=Ae(f);p.isEmpty()||(s=s||!p.getPriority().isEmpty(),n.push(new ne(c,p)))}}),n.length===0)return K.EMPTY_NODE;const l=Xa(n,mC,c=>c.name,nh);if(s){const c=Xa(n,ke.getCompare());return new K(l,Ae(e),new Pn({".priority":c},{".priority":ke}))}else return new K(l,Ae(e),Pn.Default)}else{let n=K.EMPTY_NODE;return Ye(t,(s,o)=>{if(sn(t,s)&&s.substring(0,1)!=="."){const l=Ae(o);(l.isLeafNode()||!l.isEmpty())&&(n=n.updateImmediateChild(s,l))}}),n.updatePriority(Ae(e))}}_C(Ae);/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class rh extends _l{constructor(e){super(),this.indexPath_=e,M(!Z(e)&&J(e)!==".priority","Can't create PathIndex with empty path or .priority key")}extractChild(e){return e.getChild(this.indexPath_)}isDefinedOn(e){return!e.getChild(this.indexPath_).isEmpty()}compare(e,n){const s=this.extractChild(e.node),o=this.extractChild(n.node),l=s.compareTo(o);return l===0?ti(e.name,n.name):l}makePost(e,n){const s=Ae(e),o=K.EMPTY_NODE.updateChild(this.indexPath_,s);return new ne(n,o)}maxPost(){const e=K.EMPTY_NODE.updateChild(this.indexPath_,co);return new ne(Dn,e)}toString(){return Js(this.indexPath_,0).join("/")}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class SC extends _l{compare(e,n){const s=e.node.compareTo(n.node);return s===0?ti(e.name,n.name):s}isDefinedOn(e){return!0}indexedValueChanged(e,n){return!e.equals(n)}minPost(){return ne.MIN}maxPost(){return ne.MAX}makePost(e,n){const s=Ae(e);return new ne(n,s)}toString(){return".value"}}const ih=new SC;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Sy(t){return{type:"value",snapshotNode:t}}function Ui(t,e){return{type:"child_added",snapshotNode:e,childName:t}}function Zs(t,e){return{type:"child_removed",snapshotNode:e,childName:t}}function eo(t,e,n){return{type:"child_changed",snapshotNode:e,childName:t,oldSnap:n}}function IC(t,e){return{type:"child_moved",snapshotNode:e,childName:t}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class sh{constructor(e){this.index_=e}updateChild(e,n,s,o,l,c){M(e.isIndexed(this.index_),"A node must be indexed if only a child is updated");const f=e.getImmediateChild(n);return f.getChild(o).equals(s.getChild(o))&&f.isEmpty()===s.isEmpty()||(c!=null&&(s.isEmpty()?e.hasChild(n)?c.trackChildChange(Zs(n,f)):M(e.isLeafNode(),"A child remove without an old child only makes sense on a leaf node"):f.isEmpty()?c.trackChildChange(Ui(n,s)):c.trackChildChange(eo(n,s,f))),e.isLeafNode()&&s.isEmpty())?e:e.updateImmediateChild(n,s).withIndex(this.index_)}updateFullNode(e,n,s){return s!=null&&(e.isLeafNode()||e.forEachChild(ke,(o,l)=>{n.hasChild(o)||s.trackChildChange(Zs(o,l))}),n.isLeafNode()||n.forEachChild(ke,(o,l)=>{if(e.hasChild(o)){const c=e.getImmediateChild(o);c.equals(l)||s.trackChildChange(eo(o,l,c))}else s.trackChildChange(Ui(o,l))})),n.withIndex(this.index_)}updatePriority(e,n){return e.isEmpty()?K.EMPTY_NODE:e.updatePriority(n)}filtersNodes(){return!1}getIndexedFilter(){return this}getIndex(){return this.index_}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class to{constructor(e){this.indexedFilter_=new sh(e.getIndex()),this.index_=e.getIndex(),this.startPost_=to.getStartPost_(e),this.endPost_=to.getEndPost_(e),this.startIsInclusive_=!e.startAfterSet_,this.endIsInclusive_=!e.endBeforeSet_}getStartPost(){return this.startPost_}getEndPost(){return this.endPost_}matches(e){const n=this.startIsInclusive_?this.index_.compare(this.getStartPost(),e)<=0:this.index_.compare(this.getStartPost(),e)<0,s=this.endIsInclusive_?this.index_.compare(e,this.getEndPost())<=0:this.index_.compare(e,this.getEndPost())<0;return n&&s}updateChild(e,n,s,o,l,c){return this.matches(new ne(n,s))||(s=K.EMPTY_NODE),this.indexedFilter_.updateChild(e,n,s,o,l,c)}updateFullNode(e,n,s){n.isLeafNode()&&(n=K.EMPTY_NODE);let o=n.withIndex(this.index_);o=o.updatePriority(K.EMPTY_NODE);const l=this;return n.forEachChild(ke,(c,f)=>{l.matches(new ne(c,f))||(o=o.updateImmediateChild(c,K.EMPTY_NODE))}),this.indexedFilter_.updateFullNode(e,o,s)}updatePriority(e,n){return e}filtersNodes(){return!0}getIndexedFilter(){return this.indexedFilter_}getIndex(){return this.index_}static getStartPost_(e){if(e.hasStart()){const n=e.getIndexStartName();return e.getIndex().makePost(e.getIndexStartValue(),n)}else return e.getIndex().minPost()}static getEndPost_(e){if(e.hasEnd()){const n=e.getIndexEndName();return e.getIndex().makePost(e.getIndexEndValue(),n)}else return e.getIndex().maxPost()}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class TC{constructor(e){this.withinDirectionalStart=n=>this.reverse_?this.withinEndPost(n):this.withinStartPost(n),this.withinDirectionalEnd=n=>this.reverse_?this.withinStartPost(n):this.withinEndPost(n),this.withinStartPost=n=>{const s=this.index_.compare(this.rangedFilter_.getStartPost(),n);return this.startIsInclusive_?s<=0:s<0},this.withinEndPost=n=>{const s=this.index_.compare(n,this.rangedFilter_.getEndPost());return this.endIsInclusive_?s<=0:s<0},this.rangedFilter_=new to(e),this.index_=e.getIndex(),this.limit_=e.getLimit(),this.reverse_=!e.isViewFromLeft(),this.startIsInclusive_=!e.startAfterSet_,this.endIsInclusive_=!e.endBeforeSet_}updateChild(e,n,s,o,l,c){return this.rangedFilter_.matches(new ne(n,s))||(s=K.EMPTY_NODE),e.getImmediateChild(n).equals(s)?e:e.numChildren()<this.limit_?this.rangedFilter_.getIndexedFilter().updateChild(e,n,s,o,l,c):this.fullLimitUpdateChild_(e,n,s,l,c)}updateFullNode(e,n,s){let o;if(n.isLeafNode()||n.isEmpty())o=K.EMPTY_NODE.withIndex(this.index_);else if(this.limit_*2<n.numChildren()&&n.isIndexed(this.index_)){o=K.EMPTY_NODE.withIndex(this.index_);let l;this.reverse_?l=n.getReverseIteratorFrom(this.rangedFilter_.getEndPost(),this.index_):l=n.getIteratorFrom(this.rangedFilter_.getStartPost(),this.index_);let c=0;for(;l.hasNext()&&c<this.limit_;){const f=l.getNext();if(this.withinDirectionalStart(f))if(this.withinDirectionalEnd(f))o=o.updateImmediateChild(f.name,f.node),c++;else break;else continue}}else{o=n.withIndex(this.index_),o=o.updatePriority(K.EMPTY_NODE);let l;this.reverse_?l=o.getReverseIterator(this.index_):l=o.getIterator(this.index_);let c=0;for(;l.hasNext();){const f=l.getNext();c<this.limit_&&this.withinDirectionalStart(f)&&this.withinDirectionalEnd(f)?c++:o=o.updateImmediateChild(f.name,K.EMPTY_NODE)}}return this.rangedFilter_.getIndexedFilter().updateFullNode(e,o,s)}updatePriority(e,n){return e}filtersNodes(){return!0}getIndexedFilter(){return this.rangedFilter_.getIndexedFilter()}getIndex(){return this.index_}fullLimitUpdateChild_(e,n,s,o,l){let c;if(this.reverse_){const v=this.index_.getCompare();c=(w,R)=>v(R,w)}else c=this.index_.getCompare();const f=e;M(f.numChildren()===this.limit_,"");const p=new ne(n,s),g=this.reverse_?f.getFirstChild(this.index_):f.getLastChild(this.index_),y=this.rangedFilter_.matches(p);if(f.hasChild(n)){const v=f.getImmediateChild(n);let w=o.getChildAfterChild(this.index_,g,this.reverse_);for(;w!=null&&(w.name===n||f.hasChild(w.name));)w=o.getChildAfterChild(this.index_,w,this.reverse_);const R=w==null?1:c(w,p);if(y&&!s.isEmpty()&&R>=0)return l!=null&&l.trackChildChange(eo(n,s,v)),f.updateImmediateChild(n,s);{l!=null&&l.trackChildChange(Zs(n,v));const U=f.updateImmediateChild(n,K.EMPTY_NODE);return w!=null&&this.rangedFilter_.matches(w)?(l!=null&&l.trackChildChange(Ui(w.name,w.node)),U.updateImmediateChild(w.name,w.node)):U}}else return s.isEmpty()?e:y&&c(g,p)>=0?(l!=null&&(l.trackChildChange(Zs(g.name,g.node)),l.trackChildChange(Ui(n,s))),f.updateImmediateChild(n,s).updateImmediateChild(g.name,K.EMPTY_NODE)):e}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class yl{constructor(){this.limitSet_=!1,this.startSet_=!1,this.startNameSet_=!1,this.startAfterSet_=!1,this.endSet_=!1,this.endNameSet_=!1,this.endBeforeSet_=!1,this.limit_=0,this.viewFrom_="",this.indexStartValue_=null,this.indexStartName_="",this.indexEndValue_=null,this.indexEndName_="",this.index_=ke}hasStart(){return this.startSet_}isViewFromLeft(){return this.viewFrom_===""?this.startSet_:this.viewFrom_==="l"}getIndexStartValue(){return M(this.startSet_,"Only valid if start has been set"),this.indexStartValue_}getIndexStartName(){return M(this.startSet_,"Only valid if start has been set"),this.startNameSet_?this.indexStartName_:pr}hasEnd(){return this.endSet_}getIndexEndValue(){return M(this.endSet_,"Only valid if end has been set"),this.indexEndValue_}getIndexEndName(){return M(this.endSet_,"Only valid if end has been set"),this.endNameSet_?this.indexEndName_:Dn}hasLimit(){return this.limitSet_}hasAnchoredLimit(){return this.limitSet_&&this.viewFrom_!==""}getLimit(){return M(this.limitSet_,"Only valid if limit has been set"),this.limit_}getIndex(){return this.index_}loadsAllData(){return!(this.startSet_||this.endSet_||this.limitSet_)}isDefault(){return this.loadsAllData()&&this.index_===ke}copy(){const e=new yl;return e.limitSet_=this.limitSet_,e.limit_=this.limit_,e.startSet_=this.startSet_,e.startAfterSet_=this.startAfterSet_,e.indexStartValue_=this.indexStartValue_,e.startNameSet_=this.startNameSet_,e.indexStartName_=this.indexStartName_,e.endSet_=this.endSet_,e.endBeforeSet_=this.endBeforeSet_,e.indexEndValue_=this.indexEndValue_,e.endNameSet_=this.endNameSet_,e.indexEndName_=this.indexEndName_,e.index_=this.index_,e.viewFrom_=this.viewFrom_,e}}function RC(t){return t.loadsAllData()?new sh(t.getIndex()):t.hasLimit()?new TC(t):new to(t)}function NC(t,e){const n=t.copy();return n.limitSet_=!0,n.limit_=e,n.viewFrom_="l",n}function PC(t,e){const n=t.copy();return n.limitSet_=!0,n.limit_=e,n.viewFrom_="r",n}function kd(t,e,n){const s=t.copy();return s.startSet_=!0,e===void 0&&(e=null),s.indexStartValue_=e,n!=null?(s.startNameSet_=!0,s.indexStartName_=n):(s.startNameSet_=!1,s.indexStartName_=""),s}function AC(t,e,n){let s;return t.index_===pn||n?s=kd(t,e,n):s=kd(t,e,Dn),s.startAfterSet_=!0,s}function Ed(t,e,n){const s=t.copy();return s.endSet_=!0,e===void 0&&(e=null),s.indexEndValue_=e,n!==void 0?(s.endNameSet_=!0,s.indexEndName_=n):(s.endNameSet_=!1,s.indexEndName_=""),s}function xC(t,e,n){let s;return t.index_===pn||n?s=Ed(t,e,n):s=Ed(t,e,pr),s.endBeforeSet_=!0,s}function vl(t,e){const n=t.copy();return n.index_=e,n}function Mg(t){const e={};if(t.isDefault())return e;let n;if(t.index_===ke?n="$priority":t.index_===ih?n="$value":t.index_===pn?n="$key":(M(t.index_ instanceof rh,"Unrecognized index type!"),n=t.index_.toString()),e.orderBy=Ve(n),t.startSet_){const s=t.startAfterSet_?"startAfter":"startAt";e[s]=Ve(t.indexStartValue_),t.startNameSet_&&(e[s]+=","+Ve(t.indexStartName_))}if(t.endSet_){const s=t.endBeforeSet_?"endBefore":"endAt";e[s]=Ve(t.indexEndValue_),t.endNameSet_&&(e[s]+=","+Ve(t.indexEndName_))}return t.limitSet_&&(t.isViewFromLeft()?e.limitToFirst=t.limit_:e.limitToLast=t.limit_),e}function bg(t){const e={};if(t.startSet_&&(e.sp=t.indexStartValue_,t.startNameSet_&&(e.sn=t.indexStartName_),e.sin=!t.startAfterSet_),t.endSet_&&(e.ep=t.indexEndValue_,t.endNameSet_&&(e.en=t.indexEndName_),e.ein=!t.endBeforeSet_),t.limitSet_){e.l=t.limit_;let n=t.viewFrom_;n===""&&(t.isViewFromLeft()?n="l":n="r"),e.vf=n}return t.index_!==ke&&(e.i=t.index_.toString()),e}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ja extends my{reportStats(e){throw new Error("Method not implemented.")}static getListenId_(e,n){return n!==void 0?"tag$"+n:(M(e._queryParams.isDefault(),"should have a tag if it's not a default query."),e._path.toString())}constructor(e,n,s,o){super(),this.repoInfo_=e,this.onDataUpdate_=n,this.authTokenProvider_=s,this.appCheckTokenProvider_=o,this.log_=uo("p:rest:"),this.listens_={}}listen(e,n,s,o){const l=e._path.toString();this.log_("Listen called for "+l+" "+e._queryIdentifier);const c=Ja.getListenId_(e,s),f={};this.listens_[c]=f;const p=Mg(e._queryParams);this.restRequest_(l+".json",p,(g,y)=>{let v=y;if(g===404&&(v=null,g=null),g===null&&this.onDataUpdate_(l,v,!1,s),Vr(this.listens_,c)===f){let w;g?g===401?w="permission_denied":w="rest_error:"+g:w="ok",o(w,null)}})}unlisten(e,n){const s=Ja.getListenId_(e,n);delete this.listens_[s]}get(e){const n=Mg(e._queryParams),s=e._path.toString(),o=new Pt;return this.restRequest_(s+".json",n,(l,c)=>{let f=c;l===404&&(f=null,l=null),l===null?(this.onDataUpdate_(s,f,!1,null),o.resolve(f)):o.reject(new Error(f))}),o.promise}refreshAuthToken(e){}restRequest_(e,n={},s){return n.format="export",Promise.all([this.authTokenProvider_.getToken(!1),this.appCheckTokenProvider_.getToken(!1)]).then(([o,l])=>{o&&o.accessToken&&(n.auth=o.accessToken),l&&l.token&&(n.ac=l.token);const c=(this.repoInfo_.secure?"https://":"http://")+this.repoInfo_.host+e+"?ns="+this.repoInfo_.namespace+Hi(n);this.log_("Sending REST request for "+c);const f=new XMLHttpRequest;f.onreadystatechange=()=>{if(s&&f.readyState===4){this.log_("REST Response for "+c+" received. status:",f.status,"response:",f.responseText);let p=null;if(f.status>=200&&f.status<300){try{p=Qs(f.responseText)}catch{rt("Failed to parse JSON response for "+c+": "+f.responseText)}s(null,p)}else f.status!==401&&f.status!==404&&rt("Got unsuccessful REST response for "+c+" Status: "+f.status),s(f.status);s=null}},f.open("GET",c,!0),f.send()})}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class OC{constructor(){this.rootNode_=K.EMPTY_NODE}getNode(e){return this.rootNode_.getChild(e)}updateSnapshot(e,n){this.rootNode_=this.rootNode_.updateChild(e,n)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Za(){return{value:null,children:new Map}}function qi(t,e,n){if(Z(e))t.value=n,t.children.clear();else if(t.value!==null)t.value=t.value.updateChild(e,n);else{const s=J(e);t.children.has(s)||t.children.set(s,Za());const o=t.children.get(s);e=_e(e),qi(o,e,n)}}function Cd(t,e){if(Z(e))return t.value=null,t.children.clear(),!0;if(t.value!==null){if(t.value.isLeafNode())return!1;{const n=t.value;return t.value=null,n.forEachChild(ke,(s,o)=>{qi(t,new he(s),o)}),Cd(t,e)}}else if(t.children.size>0){const n=J(e);return e=_e(e),t.children.has(n)&&Cd(t.children.get(n),e)&&t.children.delete(n),t.children.size===0}else return!0}function Sd(t,e,n){t.value!==null?n(e,t.value):MC(t,(s,o)=>{const l=new he(e.toString()+"/"+s);Sd(o,l,n)})}function MC(t,e){t.children.forEach((n,s)=>{e(s,n)})}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class bC{constructor(e){this.collection_=e,this.last_=null}get(){const e=this.collection_.get(),n=Object.assign({},e);return this.last_&&Ye(this.last_,(s,o)=>{n[s]=n[s]-o}),this.last_=e,n}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Dg=10*1e3,DC=30*1e3,LC=300*1e3;class FC{constructor(e,n){this.server_=n,this.statsToReport_={},this.statsListener_=new bC(e);const s=Dg+(DC-Dg)*Math.random();Hs(this.reportStats_.bind(this),Math.floor(s))}reportStats_(){const e=this.statsListener_.get(),n={};let s=!1;Ye(e,(o,l)=>{l>0&&sn(this.statsToReport_,o)&&(n[o]=l,s=!0)}),s&&this.server_.reportStats(n),Hs(this.reportStats_.bind(this),Math.floor(Math.random()*2*LC))}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Jt;(function(t){t[t.OVERWRITE=0]="OVERWRITE",t[t.MERGE=1]="MERGE",t[t.ACK_USER_WRITE=2]="ACK_USER_WRITE",t[t.LISTEN_COMPLETE=3]="LISTEN_COMPLETE"})(Jt||(Jt={}));function oh(){return{fromUser:!0,fromServer:!1,queryId:null,tagged:!1}}function ah(){return{fromUser:!1,fromServer:!0,queryId:null,tagged:!1}}function lh(t){return{fromUser:!1,fromServer:!0,queryId:t,tagged:!0}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class el{constructor(e,n,s){this.path=e,this.affectedTree=n,this.revert=s,this.type=Jt.ACK_USER_WRITE,this.source=oh()}operationForChild(e){if(Z(this.path)){if(this.affectedTree.value!=null)return M(this.affectedTree.children.isEmpty(),"affectedTree should not have overlapping affected paths."),this;{const n=this.affectedTree.subtree(new he(e));return new el(ue(),n,this.revert)}}else return M(J(this.path)===e,"operationForChild called for unrelated child."),new el(_e(this.path),this.affectedTree,this.revert)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class no{constructor(e,n){this.source=e,this.path=n,this.type=Jt.LISTEN_COMPLETE}operationForChild(e){return Z(this.path)?new no(this.source,ue()):new no(this.source,_e(this.path))}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Wr{constructor(e,n,s){this.source=e,this.path=n,this.snap=s,this.type=Jt.OVERWRITE}operationForChild(e){return Z(this.path)?new Wr(this.source,ue(),this.snap.getImmediateChild(e)):new Wr(this.source,_e(this.path),this.snap)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class zi{constructor(e,n,s){this.source=e,this.path=n,this.children=s,this.type=Jt.MERGE}operationForChild(e){if(Z(this.path)){const n=this.children.subtree(new he(e));return n.isEmpty()?null:n.value?new Wr(this.source,ue(),n.value):new zi(this.source,ue(),n)}else return M(J(this.path)===e,"Can't get a merge for a child not on the path of the operation"),new zi(this.source,_e(this.path),this.children)}toString(){return"Operation("+this.path+": "+this.source.toString()+" merge: "+this.children.toString()+")"}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class gr{constructor(e,n,s){this.node_=e,this.fullyInitialized_=n,this.filtered_=s}isFullyInitialized(){return this.fullyInitialized_}isFiltered(){return this.filtered_}isCompleteForPath(e){if(Z(e))return this.isFullyInitialized()&&!this.filtered_;const n=J(e);return this.isCompleteForChild(n)}isCompleteForChild(e){return this.isFullyInitialized()&&!this.filtered_||this.node_.hasChild(e)}getNode(){return this.node_}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class UC{constructor(e){this.query_=e,this.index_=this.query_._queryParams.getIndex()}}function zC(t,e,n,s){const o=[],l=[];return e.forEach(c=>{c.type==="child_changed"&&t.index_.indexedValueChanged(c.oldSnap,c.snapshotNode)&&l.push(IC(c.childName,c.snapshotNode))}),Bs(t,o,"child_removed",e,s,n),Bs(t,o,"child_added",e,s,n),Bs(t,o,"child_moved",l,s,n),Bs(t,o,"child_changed",e,s,n),Bs(t,o,"value",e,s,n),o}function Bs(t,e,n,s,o,l){const c=s.filter(f=>f.type===n);c.sort((f,p)=>jC(t,f,p)),c.forEach(f=>{const p=BC(t,f,l);o.forEach(g=>{g.respondsTo(f.type)&&e.push(g.createEvent(p,t.query_))})})}function BC(t,e,n){return e.type==="value"||e.type==="child_removed"||(e.prevName=n.getPredecessorChildName(e.childName,e.snapshotNode,t.index_)),e}function jC(t,e,n){if(e.childName==null||n.childName==null)throw Vi("Should only compare child_ events.");const s=new ne(e.childName,e.snapshotNode),o=new ne(n.childName,n.snapshotNode);return t.index_.compare(s,o)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function wl(t,e){return{eventCache:t,serverCache:e}}function Ws(t,e,n,s){return wl(new gr(e,n,s),t.serverCache)}function Iy(t,e,n,s){return wl(t.eventCache,new gr(e,n,s))}function tl(t){return t.eventCache.isFullyInitialized()?t.eventCache.getNode():null}function $r(t){return t.serverCache.isFullyInitialized()?t.serverCache.getNode():null}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Zc;const VC=()=>(Zc||(Zc=new vt(SE)),Zc);class we{static fromObject(e){let n=new we(null);return Ye(e,(s,o)=>{n=n.set(new he(s),o)}),n}constructor(e,n=VC()){this.value=e,this.children=n}isEmpty(){return this.value===null&&this.children.isEmpty()}findRootMostMatchingPathAndValue(e,n){if(this.value!=null&&n(this.value))return{path:ue(),value:this.value};if(Z(e))return null;{const s=J(e),o=this.children.get(s);if(o!==null){const l=o.findRootMostMatchingPathAndValue(_e(e),n);return l!=null?{path:Te(new he(s),l.path),value:l.value}:null}else return null}}findRootMostValueAndPath(e){return this.findRootMostMatchingPathAndValue(e,()=>!0)}subtree(e){if(Z(e))return this;{const n=J(e),s=this.children.get(n);return s!==null?s.subtree(_e(e)):new we(null)}}set(e,n){if(Z(e))return new we(n,this.children);{const s=J(e),l=(this.children.get(s)||new we(null)).set(_e(e),n),c=this.children.insert(s,l);return new we(this.value,c)}}remove(e){if(Z(e))return this.children.isEmpty()?new we(null):new we(null,this.children);{const n=J(e),s=this.children.get(n);if(s){const o=s.remove(_e(e));let l;return o.isEmpty()?l=this.children.remove(n):l=this.children.insert(n,o),this.value===null&&l.isEmpty()?new we(null):new we(this.value,l)}else return this}}get(e){if(Z(e))return this.value;{const n=J(e),s=this.children.get(n);return s?s.get(_e(e)):null}}setTree(e,n){if(Z(e))return n;{const s=J(e),l=(this.children.get(s)||new we(null)).setTree(_e(e),n);let c;return l.isEmpty()?c=this.children.remove(s):c=this.children.insert(s,l),new we(this.value,c)}}fold(e){return this.fold_(ue(),e)}fold_(e,n){const s={};return this.children.inorderTraversal((o,l)=>{s[o]=l.fold_(Te(e,o),n)}),n(e,this.value,s)}findOnPath(e,n){return this.findOnPath_(e,ue(),n)}findOnPath_(e,n,s){const o=this.value?s(n,this.value):!1;if(o)return o;if(Z(e))return null;{const l=J(e),c=this.children.get(l);return c?c.findOnPath_(_e(e),Te(n,l),s):null}}foreachOnPath(e,n){return this.foreachOnPath_(e,ue(),n)}foreachOnPath_(e,n,s){if(Z(e))return this;{this.value&&s(n,this.value);const o=J(e),l=this.children.get(o);return l?l.foreachOnPath_(_e(e),Te(n,o),s):new we(null)}}foreach(e){this.foreach_(ue(),e)}foreach_(e,n){this.children.inorderTraversal((s,o)=>{o.foreach_(Te(e,s),n)}),this.value&&n(e,this.value)}foreachChild(e){this.children.inorderTraversal((n,s)=>{s.value&&e(n,s.value)})}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class tn{constructor(e){this.writeTree_=e}static empty(){return new tn(new we(null))}}function $s(t,e,n){if(Z(e))return new tn(new we(n));{const s=t.writeTree_.findRootMostValueAndPath(e);if(s!=null){const o=s.path;let l=s.value;const c=lt(o,e);return l=l.updateChild(c,n),new tn(t.writeTree_.set(o,l))}else{const o=new we(n),l=t.writeTree_.setTree(e,o);return new tn(l)}}}function Id(t,e,n){let s=t;return Ye(n,(o,l)=>{s=$s(s,Te(e,o),l)}),s}function Lg(t,e){if(Z(e))return tn.empty();{const n=t.writeTree_.setTree(e,new we(null));return new tn(n)}}function Td(t,e){return ni(t,e)!=null}function ni(t,e){const n=t.writeTree_.findRootMostValueAndPath(e);return n!=null?t.writeTree_.get(n.path).getChild(lt(n.path,e)):null}function Fg(t){const e=[],n=t.writeTree_.value;return n!=null?n.isLeafNode()||n.forEachChild(ke,(s,o)=>{e.push(new ne(s,o))}):t.writeTree_.children.inorderTraversal((s,o)=>{o.value!=null&&e.push(new ne(s,o.value))}),e}function hr(t,e){if(Z(e))return t;{const n=ni(t,e);return n!=null?new tn(new we(n)):new tn(t.writeTree_.subtree(e))}}function Rd(t){return t.writeTree_.isEmpty()}function Bi(t,e){return Ty(ue(),t.writeTree_,e)}function Ty(t,e,n){if(e.value!=null)return n.updateChild(t,e.value);{let s=null;return e.children.inorderTraversal((o,l)=>{o===".priority"?(M(l.value!==null,"Priority writes must always be leaf nodes"),s=l.value):n=Ty(Te(t,o),l,n)}),!n.getChild(t).isEmpty()&&s!==null&&(n=n.updateChild(Te(t,".priority"),s)),n}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function kl(t,e){return Ay(e,t)}function HC(t,e,n,s,o){M(s>t.lastWriteId,"Stacking an older write on top of newer ones"),o===void 0&&(o=!0),t.allWrites.push({path:e,snap:n,writeId:s,visible:o}),o&&(t.visibleWrites=$s(t.visibleWrites,e,n)),t.lastWriteId=s}function WC(t,e,n,s){M(s>t.lastWriteId,"Stacking an older merge on top of newer ones"),t.allWrites.push({path:e,children:n,writeId:s,visible:!0}),t.visibleWrites=Id(t.visibleWrites,e,n),t.lastWriteId=s}function $C(t,e){for(let n=0;n<t.allWrites.length;n++){const s=t.allWrites[n];if(s.writeId===e)return s}return null}function qC(t,e){const n=t.allWrites.findIndex(f=>f.writeId===e);M(n>=0,"removeWrite called with nonexistent writeId.");const s=t.allWrites[n];t.allWrites.splice(n,1);let o=s.visible,l=!1,c=t.allWrites.length-1;for(;o&&c>=0;){const f=t.allWrites[c];f.visible&&(c>=n&&KC(f,s.path)?o=!1:zt(s.path,f.path)&&(l=!0)),c--}if(o){if(l)return GC(t),!0;if(s.snap)t.visibleWrites=Lg(t.visibleWrites,s.path);else{const f=s.children;Ye(f,p=>{t.visibleWrites=Lg(t.visibleWrites,Te(s.path,p))})}return!0}else return!1}function KC(t,e){if(t.snap)return zt(t.path,e);for(const n in t.children)if(t.children.hasOwnProperty(n)&&zt(Te(t.path,n),e))return!0;return!1}function GC(t){t.visibleWrites=Ry(t.allWrites,QC,ue()),t.allWrites.length>0?t.lastWriteId=t.allWrites[t.allWrites.length-1].writeId:t.lastWriteId=-1}function QC(t){return t.visible}function Ry(t,e,n){let s=tn.empty();for(let o=0;o<t.length;++o){const l=t[o];if(e(l)){const c=l.path;let f;if(l.snap)zt(n,c)?(f=lt(n,c),s=$s(s,f,l.snap)):zt(c,n)&&(f=lt(c,n),s=$s(s,ue(),l.snap.getChild(f)));else if(l.children){if(zt(n,c))f=lt(n,c),s=Id(s,f,l.children);else if(zt(c,n))if(f=lt(c,n),Z(f))s=Id(s,ue(),l.children);else{const p=Vr(l.children,J(f));if(p){const g=p.getChild(_e(f));s=$s(s,ue(),g)}}}else throw Vi("WriteRecord should have .snap or .children")}}return s}function Ny(t,e,n,s,o){if(!s&&!o){const l=ni(t.visibleWrites,e);if(l!=null)return l;{const c=hr(t.visibleWrites,e);if(Rd(c))return n;if(n==null&&!Td(c,ue()))return null;{const f=n||K.EMPTY_NODE;return Bi(c,f)}}}else{const l=hr(t.visibleWrites,e);if(!o&&Rd(l))return n;if(!o&&n==null&&!Td(l,ue()))return null;{const c=function(g){return(g.visible||o)&&(!s||!~s.indexOf(g.writeId))&&(zt(g.path,e)||zt(e,g.path))},f=Ry(t.allWrites,c,e),p=n||K.EMPTY_NODE;return Bi(f,p)}}}function YC(t,e,n){let s=K.EMPTY_NODE;const o=ni(t.visibleWrites,e);if(o)return o.isLeafNode()||o.forEachChild(ke,(l,c)=>{s=s.updateImmediateChild(l,c)}),s;if(n){const l=hr(t.visibleWrites,e);return n.forEachChild(ke,(c,f)=>{const p=Bi(hr(l,new he(c)),f);s=s.updateImmediateChild(c,p)}),Fg(l).forEach(c=>{s=s.updateImmediateChild(c.name,c.node)}),s}else{const l=hr(t.visibleWrites,e);return Fg(l).forEach(c=>{s=s.updateImmediateChild(c.name,c.node)}),s}}function XC(t,e,n,s,o){M(s||o,"Either existingEventSnap or existingServerSnap must exist");const l=Te(e,n);if(Td(t.visibleWrites,l))return null;{const c=hr(t.visibleWrites,l);return Rd(c)?o.getChild(n):Bi(c,o.getChild(n))}}function JC(t,e,n,s){const o=Te(e,n),l=ni(t.visibleWrites,o);if(l!=null)return l;if(s.isCompleteForChild(n)){const c=hr(t.visibleWrites,o);return Bi(c,s.getNode().getImmediateChild(n))}else return null}function ZC(t,e){return ni(t.visibleWrites,e)}function eS(t,e,n,s,o,l,c){let f;const p=hr(t.visibleWrites,e),g=ni(p,ue());if(g!=null)f=g;else if(n!=null)f=Bi(p,n);else return[];if(f=f.withIndex(c),!f.isEmpty()&&!f.isLeafNode()){const y=[],v=c.getCompare(),w=l?f.getReverseIteratorFrom(s,c):f.getIteratorFrom(s,c);let R=w.getNext();for(;R&&y.length<o;)v(R,s)!==0&&y.push(R),R=w.getNext();return y}else return[]}function tS(){return{visibleWrites:tn.empty(),allWrites:[],lastWriteId:-1}}function nl(t,e,n,s){return Ny(t.writeTree,t.treePath,e,n,s)}function uh(t,e){return YC(t.writeTree,t.treePath,e)}function Ug(t,e,n,s){return XC(t.writeTree,t.treePath,e,n,s)}function rl(t,e){return ZC(t.writeTree,Te(t.treePath,e))}function nS(t,e,n,s,o,l){return eS(t.writeTree,t.treePath,e,n,s,o,l)}function ch(t,e,n){return JC(t.writeTree,t.treePath,e,n)}function Py(t,e){return Ay(Te(t.treePath,e),t.writeTree)}function Ay(t,e){return{treePath:t,writeTree:e}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class rS{constructor(){this.changeMap=new Map}trackChildChange(e){const n=e.type,s=e.childName;M(n==="child_added"||n==="child_changed"||n==="child_removed","Only child changes supported for tracking"),M(s!==".priority","Only non-priority child changes can be tracked.");const o=this.changeMap.get(s);if(o){const l=o.type;if(n==="child_added"&&l==="child_removed")this.changeMap.set(s,eo(s,e.snapshotNode,o.snapshotNode));else if(n==="child_removed"&&l==="child_added")this.changeMap.delete(s);else if(n==="child_removed"&&l==="child_changed")this.changeMap.set(s,Zs(s,o.oldSnap));else if(n==="child_changed"&&l==="child_added")this.changeMap.set(s,Ui(s,e.snapshotNode));else if(n==="child_changed"&&l==="child_changed")this.changeMap.set(s,eo(s,e.snapshotNode,o.oldSnap));else throw Vi("Illegal combination of changes: "+e+" occurred after "+o)}else this.changeMap.set(s,e)}getChanges(){return Array.from(this.changeMap.values())}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class iS{getCompleteChild(e){return null}getChildAfterChild(e,n,s){return null}}const xy=new iS;class dh{constructor(e,n,s=null){this.writes_=e,this.viewCache_=n,this.optCompleteServerCache_=s}getCompleteChild(e){const n=this.viewCache_.eventCache;if(n.isCompleteForChild(e))return n.getNode().getImmediateChild(e);{const s=this.optCompleteServerCache_!=null?new gr(this.optCompleteServerCache_,!0,!1):this.viewCache_.serverCache;return ch(this.writes_,e,s)}}getChildAfterChild(e,n,s){const o=this.optCompleteServerCache_!=null?this.optCompleteServerCache_:$r(this.viewCache_),l=nS(this.writes_,o,n,1,s,e);return l.length===0?null:l[0]}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function sS(t){return{filter:t}}function oS(t,e){M(e.eventCache.getNode().isIndexed(t.filter.getIndex()),"Event snap not indexed"),M(e.serverCache.getNode().isIndexed(t.filter.getIndex()),"Server snap not indexed")}function aS(t,e,n,s,o){const l=new rS;let c,f;if(n.type===Jt.OVERWRITE){const g=n;g.source.fromUser?c=Nd(t,e,g.path,g.snap,s,o,l):(M(g.source.fromServer,"Unknown source."),f=g.source.tagged||e.serverCache.isFiltered()&&!Z(g.path),c=il(t,e,g.path,g.snap,s,o,f,l))}else if(n.type===Jt.MERGE){const g=n;g.source.fromUser?c=uS(t,e,g.path,g.children,s,o,l):(M(g.source.fromServer,"Unknown source."),f=g.source.tagged||e.serverCache.isFiltered(),c=Pd(t,e,g.path,g.children,s,o,f,l))}else if(n.type===Jt.ACK_USER_WRITE){const g=n;g.revert?c=hS(t,e,g.path,s,o,l):c=cS(t,e,g.path,g.affectedTree,s,o,l)}else if(n.type===Jt.LISTEN_COMPLETE)c=dS(t,e,n.path,s,l);else throw Vi("Unknown operation type: "+n.type);const p=l.getChanges();return lS(e,c,p),{viewCache:c,changes:p}}function lS(t,e,n){const s=e.eventCache;if(s.isFullyInitialized()){const o=s.getNode().isLeafNode()||s.getNode().isEmpty(),l=tl(t);(n.length>0||!t.eventCache.isFullyInitialized()||o&&!s.getNode().equals(l)||!s.getNode().getPriority().equals(l.getPriority()))&&n.push(Sy(tl(e)))}}function Oy(t,e,n,s,o,l){const c=e.eventCache;if(rl(s,n)!=null)return e;{let f,p;if(Z(n))if(M(e.serverCache.isFullyInitialized(),"If change path is empty, we must have complete server data"),e.serverCache.isFiltered()){const g=$r(e),y=g instanceof K?g:K.EMPTY_NODE,v=uh(s,y);f=t.filter.updateFullNode(e.eventCache.getNode(),v,l)}else{const g=nl(s,$r(e));f=t.filter.updateFullNode(e.eventCache.getNode(),g,l)}else{const g=J(n);if(g===".priority"){M(mr(n)===1,"Can't have a priority with additional path components");const y=c.getNode();p=e.serverCache.getNode();const v=Ug(s,n,y,p);v!=null?f=t.filter.updatePriority(y,v):f=c.getNode()}else{const y=_e(n);let v;if(c.isCompleteForChild(g)){p=e.serverCache.getNode();const w=Ug(s,n,c.getNode(),p);w!=null?v=c.getNode().getImmediateChild(g).updateChild(y,w):v=c.getNode().getImmediateChild(g)}else v=ch(s,g,e.serverCache);v!=null?f=t.filter.updateChild(c.getNode(),g,v,y,o,l):f=c.getNode()}}return Ws(e,f,c.isFullyInitialized()||Z(n),t.filter.filtersNodes())}}function il(t,e,n,s,o,l,c,f){const p=e.serverCache;let g;const y=c?t.filter:t.filter.getIndexedFilter();if(Z(n))g=y.updateFullNode(p.getNode(),s,null);else if(y.filtersNodes()&&!p.isFiltered()){const R=p.getNode().updateChild(n,s);g=y.updateFullNode(p.getNode(),R,null)}else{const R=J(n);if(!p.isCompleteForPath(n)&&mr(n)>1)return e;const D=_e(n),z=p.getNode().getImmediateChild(R).updateChild(D,s);R===".priority"?g=y.updatePriority(p.getNode(),z):g=y.updateChild(p.getNode(),R,z,D,xy,null)}const v=Iy(e,g,p.isFullyInitialized()||Z(n),y.filtersNodes()),w=new dh(o,v,l);return Oy(t,v,n,o,w,f)}function Nd(t,e,n,s,o,l,c){const f=e.eventCache;let p,g;const y=new dh(o,e,l);if(Z(n))g=t.filter.updateFullNode(e.eventCache.getNode(),s,c),p=Ws(e,g,!0,t.filter.filtersNodes());else{const v=J(n);if(v===".priority")g=t.filter.updatePriority(e.eventCache.getNode(),s),p=Ws(e,g,f.isFullyInitialized(),f.isFiltered());else{const w=_e(n),R=f.getNode().getImmediateChild(v);let D;if(Z(w))D=s;else{const U=y.getCompleteChild(v);U!=null?Zd(w)===".priority"&&U.getChild(_y(w)).isEmpty()?D=U:D=U.updateChild(w,s):D=K.EMPTY_NODE}if(R.equals(D))p=e;else{const U=t.filter.updateChild(f.getNode(),v,D,w,y,c);p=Ws(e,U,f.isFullyInitialized(),t.filter.filtersNodes())}}}return p}function zg(t,e){return t.eventCache.isCompleteForChild(e)}function uS(t,e,n,s,o,l,c){let f=e;return s.foreach((p,g)=>{const y=Te(n,p);zg(e,J(y))&&(f=Nd(t,f,y,g,o,l,c))}),s.foreach((p,g)=>{const y=Te(n,p);zg(e,J(y))||(f=Nd(t,f,y,g,o,l,c))}),f}function Bg(t,e,n){return n.foreach((s,o)=>{e=e.updateChild(s,o)}),e}function Pd(t,e,n,s,o,l,c,f){if(e.serverCache.getNode().isEmpty()&&!e.serverCache.isFullyInitialized())return e;let p=e,g;Z(n)?g=s:g=new we(null).setTree(n,s);const y=e.serverCache.getNode();return g.children.inorderTraversal((v,w)=>{if(y.hasChild(v)){const R=e.serverCache.getNode().getImmediateChild(v),D=Bg(t,R,w);p=il(t,p,new he(v),D,o,l,c,f)}}),g.children.inorderTraversal((v,w)=>{const R=!e.serverCache.isCompleteForChild(v)&&w.value===null;if(!y.hasChild(v)&&!R){const D=e.serverCache.getNode().getImmediateChild(v),U=Bg(t,D,w);p=il(t,p,new he(v),U,o,l,c,f)}}),p}function cS(t,e,n,s,o,l,c){if(rl(o,n)!=null)return e;const f=e.serverCache.isFiltered(),p=e.serverCache;if(s.value!=null){if(Z(n)&&p.isFullyInitialized()||p.isCompleteForPath(n))return il(t,e,n,p.getNode().getChild(n),o,l,f,c);if(Z(n)){let g=new we(null);return p.getNode().forEachChild(pn,(y,v)=>{g=g.set(new he(y),v)}),Pd(t,e,n,g,o,l,f,c)}else return e}else{let g=new we(null);return s.foreach((y,v)=>{const w=Te(n,y);p.isCompleteForPath(w)&&(g=g.set(y,p.getNode().getChild(w)))}),Pd(t,e,n,g,o,l,f,c)}}function dS(t,e,n,s,o){const l=e.serverCache,c=Iy(e,l.getNode(),l.isFullyInitialized()||Z(n),l.isFiltered());return Oy(t,c,n,s,xy,o)}function hS(t,e,n,s,o,l){let c;if(rl(s,n)!=null)return e;{const f=new dh(s,e,o),p=e.eventCache.getNode();let g;if(Z(n)||J(n)===".priority"){let y;if(e.serverCache.isFullyInitialized())y=nl(s,$r(e));else{const v=e.serverCache.getNode();M(v instanceof K,"serverChildren would be complete if leaf node"),y=uh(s,v)}y=y,g=t.filter.updateFullNode(p,y,l)}else{const y=J(n);let v=ch(s,y,e.serverCache);v==null&&e.serverCache.isCompleteForChild(y)&&(v=p.getImmediateChild(y)),v!=null?g=t.filter.updateChild(p,y,v,_e(n),f,l):e.eventCache.getNode().hasChild(y)?g=t.filter.updateChild(p,y,K.EMPTY_NODE,_e(n),f,l):g=p,g.isEmpty()&&e.serverCache.isFullyInitialized()&&(c=nl(s,$r(e)),c.isLeafNode()&&(g=t.filter.updateFullNode(g,c,l)))}return c=e.serverCache.isFullyInitialized()||rl(s,ue())!=null,Ws(e,g,c,t.filter.filtersNodes())}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class fS{constructor(e,n){this.query_=e,this.eventRegistrations_=[];const s=this.query_._queryParams,o=new sh(s.getIndex()),l=RC(s);this.processor_=sS(l);const c=n.serverCache,f=n.eventCache,p=o.updateFullNode(K.EMPTY_NODE,c.getNode(),null),g=l.updateFullNode(K.EMPTY_NODE,f.getNode(),null),y=new gr(p,c.isFullyInitialized(),o.filtersNodes()),v=new gr(g,f.isFullyInitialized(),l.filtersNodes());this.viewCache_=wl(v,y),this.eventGenerator_=new UC(this.query_)}get query(){return this.query_}}function pS(t){return t.viewCache_.serverCache.getNode()}function mS(t){return tl(t.viewCache_)}function gS(t,e){const n=$r(t.viewCache_);return n&&(t.query._queryParams.loadsAllData()||!Z(e)&&!n.getImmediateChild(J(e)).isEmpty())?n.getChild(e):null}function jg(t){return t.eventRegistrations_.length===0}function _S(t,e){t.eventRegistrations_.push(e)}function Vg(t,e,n){const s=[];if(n){M(e==null,"A cancel should cancel all event registrations.");const o=t.query._path;t.eventRegistrations_.forEach(l=>{const c=l.createCancelEvent(n,o);c&&s.push(c)})}if(e){let o=[];for(let l=0;l<t.eventRegistrations_.length;++l){const c=t.eventRegistrations_[l];if(!c.matches(e))o.push(c);else if(e.hasAnyCallback()){o=o.concat(t.eventRegistrations_.slice(l+1));break}}t.eventRegistrations_=o}else t.eventRegistrations_=[];return s}function Hg(t,e,n,s){e.type===Jt.MERGE&&e.source.queryId!==null&&(M($r(t.viewCache_),"We should always have a full cache before handling merges"),M(tl(t.viewCache_),"Missing event cache, even though we have a server cache"));const o=t.viewCache_,l=aS(t.processor_,o,e,n,s);return oS(t.processor_,l.viewCache),M(l.viewCache.serverCache.isFullyInitialized()||!o.serverCache.isFullyInitialized(),"Once a server snap is complete, it should never go back"),t.viewCache_=l.viewCache,My(t,l.changes,l.viewCache.eventCache.getNode(),null)}function yS(t,e){const n=t.viewCache_.eventCache,s=[];return n.getNode().isLeafNode()||n.getNode().forEachChild(ke,(l,c)=>{s.push(Ui(l,c))}),n.isFullyInitialized()&&s.push(Sy(n.getNode())),My(t,s,n.getNode(),e)}function My(t,e,n,s){const o=s?[s]:t.eventRegistrations_;return zC(t.eventGenerator_,e,n,o)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let sl;class by{constructor(){this.views=new Map}}function vS(t){M(!sl,"__referenceConstructor has already been defined"),sl=t}function wS(){return M(sl,"Reference.ts has not been loaded"),sl}function kS(t){return t.views.size===0}function hh(t,e,n,s){const o=e.source.queryId;if(o!==null){const l=t.views.get(o);return M(l!=null,"SyncTree gave us an op for an invalid query."),Hg(l,e,n,s)}else{let l=[];for(const c of t.views.values())l=l.concat(Hg(c,e,n,s));return l}}function Dy(t,e,n,s,o){const l=e._queryIdentifier,c=t.views.get(l);if(!c){let f=nl(n,o?s:null),p=!1;f?p=!0:s instanceof K?(f=uh(n,s),p=!1):(f=K.EMPTY_NODE,p=!1);const g=wl(new gr(f,p,!1),new gr(s,o,!1));return new fS(e,g)}return c}function ES(t,e,n,s,o,l){const c=Dy(t,e,s,o,l);return t.views.has(e._queryIdentifier)||t.views.set(e._queryIdentifier,c),_S(c,n),yS(c,n)}function CS(t,e,n,s){const o=e._queryIdentifier,l=[];let c=[];const f=_r(t);if(o==="default")for(const[p,g]of t.views.entries())c=c.concat(Vg(g,n,s)),jg(g)&&(t.views.delete(p),g.query._queryParams.loadsAllData()||l.push(g.query));else{const p=t.views.get(o);p&&(c=c.concat(Vg(p,n,s)),jg(p)&&(t.views.delete(o),p.query._queryParams.loadsAllData()||l.push(p.query)))}return f&&!_r(t)&&l.push(new(wS())(e._repo,e._path)),{removed:l,events:c}}function Ly(t){const e=[];for(const n of t.views.values())n.query._queryParams.loadsAllData()||e.push(n);return e}function fr(t,e){let n=null;for(const s of t.views.values())n=n||gS(s,e);return n}function Fy(t,e){if(e._queryParams.loadsAllData())return El(t);{const s=e._queryIdentifier;return t.views.get(s)}}function Uy(t,e){return Fy(t,e)!=null}function _r(t){return El(t)!=null}function El(t){for(const e of t.views.values())if(e.query._queryParams.loadsAllData())return e;return null}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let ol;function SS(t){M(!ol,"__referenceConstructor has already been defined"),ol=t}function IS(){return M(ol,"Reference.ts has not been loaded"),ol}let TS=1;class Wg{constructor(e){this.listenProvider_=e,this.syncPointTree_=new we(null),this.pendingWriteTree_=tS(),this.tagToQueryMap=new Map,this.queryToTagMap=new Map}}function fh(t,e,n,s,o){return HC(t.pendingWriteTree_,e,n,s,o),o?Ki(t,new Wr(oh(),e,n)):[]}function RS(t,e,n,s){WC(t.pendingWriteTree_,e,n,s);const o=we.fromObject(n);return Ki(t,new zi(oh(),e,o))}function ur(t,e,n=!1){const s=$C(t.pendingWriteTree_,e);if(qC(t.pendingWriteTree_,e)){let l=new we(null);return s.snap!=null?l=l.set(ue(),!0):Ye(s.children,c=>{l=l.set(new he(c),!0)}),Ki(t,new el(s.path,l,n))}else return[]}function ho(t,e,n){return Ki(t,new Wr(ah(),e,n))}function NS(t,e,n){const s=we.fromObject(n);return Ki(t,new zi(ah(),e,s))}function PS(t,e){return Ki(t,new no(ah(),e))}function AS(t,e,n){const s=ph(t,n);if(s){const o=mh(s),l=o.path,c=o.queryId,f=lt(l,e),p=new no(lh(c),f);return gh(t,l,p)}else return[]}function al(t,e,n,s,o=!1){const l=e._path,c=t.syncPointTree_.get(l);let f=[];if(c&&(e._queryIdentifier==="default"||Uy(c,e))){const p=CS(c,e,n,s);kS(c)&&(t.syncPointTree_=t.syncPointTree_.remove(l));const g=p.removed;if(f=p.events,!o){const y=g.findIndex(w=>w._queryParams.loadsAllData())!==-1,v=t.syncPointTree_.findOnPath(l,(w,R)=>_r(R));if(y&&!v){const w=t.syncPointTree_.subtree(l);if(!w.isEmpty()){const R=MS(w);for(let D=0;D<R.length;++D){const U=R[D],z=U.query,fe=Vy(t,U);t.listenProvider_.startListening(qs(z),ro(t,z),fe.hashFn,fe.onComplete)}}}!v&&g.length>0&&!s&&(y?t.listenProvider_.stopListening(qs(e),null):g.forEach(w=>{const R=t.queryToTagMap.get(Sl(w));t.listenProvider_.stopListening(qs(w),R)}))}bS(t,g)}return f}function zy(t,e,n,s){const o=ph(t,s);if(o!=null){const l=mh(o),c=l.path,f=l.queryId,p=lt(c,e),g=new Wr(lh(f),p,n);return gh(t,c,g)}else return[]}function xS(t,e,n,s){const o=ph(t,s);if(o){const l=mh(o),c=l.path,f=l.queryId,p=lt(c,e),g=we.fromObject(n),y=new zi(lh(f),p,g);return gh(t,c,y)}else return[]}function Ad(t,e,n,s=!1){const o=e._path;let l=null,c=!1;t.syncPointTree_.foreachOnPath(o,(w,R)=>{const D=lt(w,o);l=l||fr(R,D),c=c||_r(R)});let f=t.syncPointTree_.get(o);f?(c=c||_r(f),l=l||fr(f,ue())):(f=new by,t.syncPointTree_=t.syncPointTree_.set(o,f));let p;l!=null?p=!0:(p=!1,l=K.EMPTY_NODE,t.syncPointTree_.subtree(o).foreachChild((R,D)=>{const U=fr(D,ue());U&&(l=l.updateImmediateChild(R,U))}));const g=Uy(f,e);if(!g&&!e._queryParams.loadsAllData()){const w=Sl(e);M(!t.queryToTagMap.has(w),"View does not exist, but we have a tag");const R=DS();t.queryToTagMap.set(w,R),t.tagToQueryMap.set(R,w)}const y=kl(t.pendingWriteTree_,o);let v=ES(f,e,n,y,l,p);if(!g&&!c&&!s){const w=Fy(f,e);v=v.concat(LS(t,e,w))}return v}function Cl(t,e,n){const o=t.pendingWriteTree_,l=t.syncPointTree_.findOnPath(e,(c,f)=>{const p=lt(c,e),g=fr(f,p);if(g)return g});return Ny(o,e,l,n,!0)}function OS(t,e){const n=e._path;let s=null;t.syncPointTree_.foreachOnPath(n,(g,y)=>{const v=lt(g,n);s=s||fr(y,v)});let o=t.syncPointTree_.get(n);o?s=s||fr(o,ue()):(o=new by,t.syncPointTree_=t.syncPointTree_.set(n,o));const l=s!=null,c=l?new gr(s,!0,!1):null,f=kl(t.pendingWriteTree_,e._path),p=Dy(o,e,f,l?c.getNode():K.EMPTY_NODE,l);return mS(p)}function Ki(t,e){return By(e,t.syncPointTree_,null,kl(t.pendingWriteTree_,ue()))}function By(t,e,n,s){if(Z(t.path))return jy(t,e,n,s);{const o=e.get(ue());n==null&&o!=null&&(n=fr(o,ue()));let l=[];const c=J(t.path),f=t.operationForChild(c),p=e.children.get(c);if(p&&f){const g=n?n.getImmediateChild(c):null,y=Py(s,c);l=l.concat(By(f,p,g,y))}return o&&(l=l.concat(hh(o,t,s,n))),l}}function jy(t,e,n,s){const o=e.get(ue());n==null&&o!=null&&(n=fr(o,ue()));let l=[];return e.children.inorderTraversal((c,f)=>{const p=n?n.getImmediateChild(c):null,g=Py(s,c),y=t.operationForChild(c);y&&(l=l.concat(jy(y,f,p,g)))}),o&&(l=l.concat(hh(o,t,s,n))),l}function Vy(t,e){const n=e.query,s=ro(t,n);return{hashFn:()=>(pS(e)||K.EMPTY_NODE).hash(),onComplete:o=>{if(o==="ok")return s?AS(t,n._path,s):PS(t,n._path);{const l=RE(o,n);return al(t,n,null,l)}}}}function ro(t,e){const n=Sl(e);return t.queryToTagMap.get(n)}function Sl(t){return t._path.toString()+"$"+t._queryIdentifier}function ph(t,e){return t.tagToQueryMap.get(e)}function mh(t){const e=t.indexOf("$");return M(e!==-1&&e<t.length-1,"Bad queryKey."),{queryId:t.substr(e+1),path:new he(t.substr(0,e))}}function gh(t,e,n){const s=t.syncPointTree_.get(e);M(s,"Missing sync point for query tag that we're tracking");const o=kl(t.pendingWriteTree_,e);return hh(s,n,o,null)}function MS(t){return t.fold((e,n,s)=>{if(n&&_r(n))return[El(n)];{let o=[];return n&&(o=Ly(n)),Ye(s,(l,c)=>{o=o.concat(c)}),o}})}function qs(t){return t._queryParams.loadsAllData()&&!t._queryParams.isDefault()?new(IS())(t._repo,t._path):t}function bS(t,e){for(let n=0;n<e.length;++n){const s=e[n];if(!s._queryParams.loadsAllData()){const o=Sl(s),l=t.queryToTagMap.get(o);t.queryToTagMap.delete(o),t.tagToQueryMap.delete(l)}}}function DS(){return TS++}function LS(t,e,n){const s=e._path,o=ro(t,e),l=Vy(t,n),c=t.listenProvider_.startListening(qs(e),o,l.hashFn,l.onComplete),f=t.syncPointTree_.subtree(s);if(o)M(!_r(f.value),"If we're adding a query, it shouldn't be shadowed");else{const p=f.fold((g,y,v)=>{if(!Z(g)&&y&&_r(y))return[El(y).query];{let w=[];return y&&(w=w.concat(Ly(y).map(R=>R.query))),Ye(v,(R,D)=>{w=w.concat(D)}),w}});for(let g=0;g<p.length;++g){const y=p[g];t.listenProvider_.stopListening(qs(y),ro(t,y))}}return c}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class _h{constructor(e){this.node_=e}getImmediateChild(e){const n=this.node_.getImmediateChild(e);return new _h(n)}node(){return this.node_}}class yh{constructor(e,n){this.syncTree_=e,this.path_=n}getImmediateChild(e){const n=Te(this.path_,e);return new yh(this.syncTree_,n)}node(){return Cl(this.syncTree_,this.path_)}}const FS=function(t){return t=t||{},t.timestamp=t.timestamp||new Date().getTime(),t},$g=function(t,e,n){if(!t||typeof t!="object")return t;if(M(".sv"in t,"Unexpected leaf node or priority contents"),typeof t[".sv"]=="string")return US(t[".sv"],e,n);if(typeof t[".sv"]=="object")return zS(t[".sv"],e);M(!1,"Unexpected server value: "+JSON.stringify(t,null,2))},US=function(t,e,n){switch(t){case"timestamp":return n.timestamp;default:M(!1,"Unexpected server value: "+t)}},zS=function(t,e,n){t.hasOwnProperty("increment")||M(!1,"Unexpected server value: "+JSON.stringify(t,null,2));const s=t.increment;typeof s!="number"&&M(!1,"Unexpected increment value: "+s);const o=e.node();if(M(o!==null&&typeof o<"u","Expected ChildrenNode.EMPTY_NODE for nulls"),!o.isLeafNode())return s;const c=o.getValue();return typeof c!="number"?s:c+s},Hy=function(t,e,n,s){return wh(e,new yh(n,t),s)},vh=function(t,e,n){return wh(t,new _h(e),n)};function wh(t,e,n){const s=t.getPriority().val(),o=$g(s,e.getImmediateChild(".priority"),n);let l;if(t.isLeafNode()){const c=t,f=$g(c.getValue(),e,n);return f!==c.getValue()||o!==c.getPriority().val()?new Ke(f,Ae(o)):t}else{const c=t;return l=c,o!==c.getPriority().val()&&(l=l.updatePriority(new Ke(o))),c.forEachChild(ke,(f,p)=>{const g=wh(p,e.getImmediateChild(f),n);g!==p&&(l=l.updateImmediateChild(f,g))}),l}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class kh{constructor(e="",n=null,s={children:{},childCount:0}){this.name=e,this.parent=n,this.node=s}}function Il(t,e){let n=e instanceof he?e:new he(e),s=t,o=J(n);for(;o!==null;){const l=Vr(s.node.children,o)||{children:{},childCount:0};s=new kh(o,s,l),n=_e(n),o=J(n)}return s}function ri(t){return t.node.value}function Eh(t,e){t.node.value=e,xd(t)}function Wy(t){return t.node.childCount>0}function BS(t){return ri(t)===void 0&&!Wy(t)}function Tl(t,e){Ye(t.node.children,(n,s)=>{e(new kh(n,t,s))})}function $y(t,e,n,s){n&&e(t),Tl(t,o=>{$y(o,e,!0)})}function jS(t,e,n){let s=t.parent;for(;s!==null;){if(e(s))return!0;s=s.parent}return!1}function fo(t){return new he(t.parent===null?t.name:fo(t.parent)+"/"+t.name)}function xd(t){t.parent!==null&&VS(t.parent,t.name,t)}function VS(t,e,n){const s=BS(n),o=sn(t.node.children,e);s&&o?(delete t.node.children[e],t.node.childCount--,xd(t)):!s&&!o&&(t.node.children[e]=n.node,t.node.childCount++,xd(t))}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const HS=/[\[\].#$\/\u0000-\u001F\u007F]/,WS=/[\[\].#$\u0000-\u001F\u007F]/,ed=10*1024*1024,Rl=function(t){return typeof t=="string"&&t.length!==0&&!HS.test(t)},qy=function(t){return typeof t=="string"&&t.length!==0&&!WS.test(t)},$S=function(t){return t&&(t=t.replace(/^\/*\.info(\/|$)/,"/")),qy(t)},io=function(t){return t===null||typeof t=="string"||typeof t=="number"&&!gl(t)||t&&typeof t=="object"&&sn(t,".sv")},_n=function(t,e,n,s){s&&e===void 0||po(Hr(t,"value"),e,n)},po=function(t,e,n){const s=n instanceof he?new aC(n,t):n;if(e===void 0)throw new Error(t+"contains undefined "+Fr(s));if(typeof e=="function")throw new Error(t+"contains a function "+Fr(s)+" with contents = "+e.toString());if(gl(e))throw new Error(t+"contains "+e.toString()+" "+Fr(s));if(typeof e=="string"&&e.length>ed/3&&pl(e)>ed)throw new Error(t+"contains a string greater than "+ed+" utf8 bytes "+Fr(s)+" ('"+e.substring(0,50)+"...')");if(e&&typeof e=="object"){let o=!1,l=!1;if(Ye(e,(c,f)=>{if(c===".value")o=!0;else if(c!==".priority"&&c!==".sv"&&(l=!0,!Rl(c)))throw new Error(t+" contains an invalid key ("+c+") "+Fr(s)+`.  Keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]"`);lC(s,c),po(t,f,s),uC(s)}),o&&l)throw new Error(t+' contains ".value" child '+Fr(s)+" in addition to actual children.")}},qS=function(t,e){let n,s;for(n=0;n<e.length;n++){s=e[n];const l=Js(s);for(let c=0;c<l.length;c++)if(!(l[c]===".priority"&&c===l.length-1)){if(!Rl(l[c]))throw new Error(t+"contains an invalid key ("+l[c]+") in path "+s.toString()+`. Keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]"`)}}e.sort(oC);let o=null;for(n=0;n<e.length;n++){if(s=e[n],o!==null&&zt(o,s))throw new Error(t+"contains a path "+o.toString()+" that is ancestor of another path "+s.toString());o=s}},Ky=function(t,e,n,s){const o=Hr(t,"values");if(!(e&&typeof e=="object")||Array.isArray(e))throw new Error(o+" must be an object containing the children to replace.");const l=[];Ye(e,(c,f)=>{const p=new he(c);if(po(o,f,Te(n,p)),Zd(p)===".priority"&&!io(f))throw new Error(o+"contains an invalid value for '"+p.toString()+"', which must be a valid Firebase priority (a string, finite number, server value, or null).");l.push(p)}),qS(o,l)},Ch=function(t,e,n){if(gl(e))throw new Error(Hr(t,"priority")+"is "+e.toString()+", but must be a valid Firebase priority (a string, finite number, server value, or null).");if(!io(e))throw new Error(Hr(t,"priority")+"must be a valid Firebase priority (a string, finite number, server value, or null).")},mo=function(t,e,n,s){if(n!==void 0&&!Rl(n))throw new Error(Hr(t,e)+'was an invalid key = "'+n+`".  Firebase keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]").`)},Nl=function(t,e,n,s){if(!(s&&n===void 0)&&!qy(n))throw new Error(Hr(t,e)+'was an invalid path = "'+n+`". Paths must be non-empty strings and can't contain ".", "#", "$", "[", or "]"`)},KS=function(t,e,n,s){n&&(n=n.replace(/^\/*\.info(\/|$)/,"/")),Nl(t,e,n,s)},Zt=function(t,e){if(J(e)===".info")throw new Error(t+" failed = Can't modify data under /.info/")},Gy=function(t,e){const n=e.path.toString();if(typeof e.repoInfo.host!="string"||e.repoInfo.host.length===0||!Rl(e.repoInfo.namespace)&&e.repoInfo.host.split(":")[0]!=="localhost"||n.length!==0&&!$S(n))throw new Error(Hr(t,"url")+`must be a valid firebase URL and the path can't contain ".", "#", "$", "[", or "]".`)};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class GS{constructor(){this.eventLists_=[],this.recursionDepth_=0}}function Pl(t,e){let n=null;for(let s=0;s<e.length;s++){const o=e[s],l=o.getPath();n!==null&&!eh(l,n.path)&&(t.eventLists_.push(n),n=null),n===null&&(n={events:[],path:l}),n.events.push(o)}n&&t.eventLists_.push(n)}function Qy(t,e,n){Pl(t,n),Yy(t,s=>eh(s,e))}function At(t,e,n){Pl(t,n),Yy(t,s=>zt(s,e)||zt(e,s))}function Yy(t,e){t.recursionDepth_++;let n=!0;for(let s=0;s<t.eventLists_.length;s++){const o=t.eventLists_[s];if(o){const l=o.path;e(l)?(QS(t.eventLists_[s]),t.eventLists_[s]=null):n=!1}}n&&(t.eventLists_=[]),t.recursionDepth_--}function QS(t){for(let e=0;e<t.events.length;e++){const n=t.events[e];if(n!==null){t.events[e]=null;const s=n.getEventRunner();Br&&Qe("event: "+n.toString()),$i(s)}}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Xy="repo_interrupt",YS=25;class XS{constructor(e,n,s,o){this.repoInfo_=e,this.forceRestClient_=n,this.authTokenProvider_=s,this.appCheckProvider_=o,this.dataUpdateCount=0,this.statsListener_=null,this.eventQueue_=new GS,this.nextWriteId_=1,this.interceptServerDataCallback_=null,this.onDisconnect_=Za(),this.transactionQueueTree_=new kh,this.persistentConnection_=null,this.key=this.repoInfo_.toURLString()}toString(){return(this.repoInfo_.secure?"https://":"http://")+this.repoInfo_.host}}function JS(t,e,n){if(t.stats_=Xd(t.repoInfo_),t.forceRestClient_||xE())t.server_=new Ja(t.repoInfo_,(s,o,l,c)=>{qg(t,s,o,l,c)},t.authTokenProvider_,t.appCheckProvider_),setTimeout(()=>Kg(t,!0),0);else{if(typeof n<"u"&&n!==null){if(typeof n!="object")throw new Error("Only objects are supported for option databaseAuthVariableOverride");try{Ve(n)}catch(s){throw new Error("Invalid authOverride provided: "+s)}}t.persistentConnection_=new Bt(t.repoInfo_,e,(s,o,l,c)=>{qg(t,s,o,l,c)},s=>{Kg(t,s)},s=>{ZS(t,s)},t.authTokenProvider_,t.appCheckProvider_,n),t.server_=t.persistentConnection_}t.authTokenProvider_.addTokenChangeListener(s=>{t.server_.refreshAuthToken(s)}),t.appCheckProvider_.addTokenChangeListener(s=>{t.server_.refreshAppCheckToken(s.token)}),t.statsReporter_=LE(t.repoInfo_,()=>new FC(t.stats_,t.server_)),t.infoData_=new OC,t.infoSyncTree_=new Wg({startListening:(s,o,l,c)=>{let f=[];const p=t.infoData_.getNode(s._path);return p.isEmpty()||(f=ho(t.infoSyncTree_,s._path,p),setTimeout(()=>{c("ok")},0)),f},stopListening:()=>{}}),Sh(t,"connected",!1),t.serverSyncTree_=new Wg({startListening:(s,o,l,c)=>(t.server_.listen(s,l,o,(f,p)=>{const g=c(f,p);At(t.eventQueue_,s._path,g)}),[]),stopListening:(s,o)=>{t.server_.unlisten(s,o)}})}function Jy(t){const n=t.infoData_.getNode(new he(".info/serverTimeOffset")).val()||0;return new Date().getTime()+n}function go(t){return FS({timestamp:Jy(t)})}function qg(t,e,n,s,o){t.dataUpdateCount++;const l=new he(e);n=t.interceptServerDataCallback_?t.interceptServerDataCallback_(e,n):n;let c=[];if(o)if(s){const p=Ka(n,g=>Ae(g));c=xS(t.serverSyncTree_,l,p,o)}else{const p=Ae(n);c=zy(t.serverSyncTree_,l,p,o)}else if(s){const p=Ka(n,g=>Ae(g));c=NS(t.serverSyncTree_,l,p)}else{const p=Ae(n);c=ho(t.serverSyncTree_,l,p)}let f=l;c.length>0&&(f=ji(t,l)),At(t.eventQueue_,f,c)}function Kg(t,e){Sh(t,"connected",e),e===!1&&n2(t)}function ZS(t,e){Ye(e,(n,s)=>{Sh(t,n,s)})}function Sh(t,e,n){const s=new he("/.info/"+e),o=Ae(n);t.infoData_.updateSnapshot(s,o);const l=ho(t.infoSyncTree_,s,o);At(t.eventQueue_,s,l)}function Al(t){return t.nextWriteId_++}function e2(t,e,n){const s=OS(t.serverSyncTree_,e);return s!=null?Promise.resolve(s):t.server_.get(e).then(o=>{const l=Ae(o).withIndex(e._queryParams.getIndex());Ad(t.serverSyncTree_,e,n,!0);let c;if(e._queryParams.loadsAllData())c=ho(t.serverSyncTree_,e._path,l);else{const f=ro(t.serverSyncTree_,e);c=zy(t.serverSyncTree_,e._path,l,f)}return At(t.eventQueue_,e._path,c),al(t.serverSyncTree_,e,n,null,!0),l},o=>(Gi(t,"get for query "+Ve(e)+" failed: "+o),Promise.reject(new Error(o))))}function Ih(t,e,n,s,o){Gi(t,"set",{path:e.toString(),value:n,priority:s});const l=go(t),c=Ae(n,s),f=Cl(t.serverSyncTree_,e),p=vh(c,f,l),g=Al(t),y=fh(t.serverSyncTree_,e,p,g,!0);Pl(t.eventQueue_,y),t.server_.put(e.toString(),c.val(!0),(w,R)=>{const D=w==="ok";D||rt("set at "+e+" failed: "+w);const U=ur(t.serverSyncTree_,g,!D);At(t.eventQueue_,e,U),yr(t,o,w,R)});const v=Rh(t,e);ji(t,v),At(t.eventQueue_,v,[])}function t2(t,e,n,s){Gi(t,"update",{path:e.toString(),value:n});let o=!0;const l=go(t),c={};if(Ye(n,(f,p)=>{o=!1,c[f]=Hy(Te(e,f),Ae(p),t.serverSyncTree_,l)}),o)Qe("update() called with empty data.  Don't do anything."),yr(t,s,"ok",void 0);else{const f=Al(t),p=RS(t.serverSyncTree_,e,c,f);Pl(t.eventQueue_,p),t.server_.merge(e.toString(),n,(g,y)=>{const v=g==="ok";v||rt("update at "+e+" failed: "+g);const w=ur(t.serverSyncTree_,f,!v),R=w.length>0?ji(t,e):e;At(t.eventQueue_,R,w),yr(t,s,g,y)}),Ye(n,g=>{const y=Rh(t,Te(e,g));ji(t,y)}),At(t.eventQueue_,e,[])}}function n2(t){Gi(t,"onDisconnectEvents");const e=go(t),n=Za();Sd(t.onDisconnect_,ue(),(o,l)=>{const c=Hy(o,l,t.serverSyncTree_,e);qi(n,o,c)});let s=[];Sd(n,ue(),(o,l)=>{s=s.concat(ho(t.serverSyncTree_,o,l));const c=Rh(t,o);ji(t,c)}),t.onDisconnect_=Za(),At(t.eventQueue_,ue(),s)}function r2(t,e,n){t.server_.onDisconnectCancel(e.toString(),(s,o)=>{s==="ok"&&Cd(t.onDisconnect_,e),yr(t,n,s,o)})}function Gg(t,e,n,s){const o=Ae(n);t.server_.onDisconnectPut(e.toString(),o.val(!0),(l,c)=>{l==="ok"&&qi(t.onDisconnect_,e,o),yr(t,s,l,c)})}function i2(t,e,n,s,o){const l=Ae(n,s);t.server_.onDisconnectPut(e.toString(),l.val(!0),(c,f)=>{c==="ok"&&qi(t.onDisconnect_,e,l),yr(t,o,c,f)})}function s2(t,e,n,s){if(qa(n)){Qe("onDisconnect().update() called with empty data.  Don't do anything."),yr(t,s,"ok",void 0);return}t.server_.onDisconnectMerge(e.toString(),n,(o,l)=>{o==="ok"&&Ye(n,(c,f)=>{const p=Ae(f);qi(t.onDisconnect_,Te(e,c),p)}),yr(t,s,o,l)})}function o2(t,e,n){let s;J(e._path)===".info"?s=Ad(t.infoSyncTree_,e,n):s=Ad(t.serverSyncTree_,e,n),Qy(t.eventQueue_,e._path,s)}function Od(t,e,n){let s;J(e._path)===".info"?s=al(t.infoSyncTree_,e,n):s=al(t.serverSyncTree_,e,n),Qy(t.eventQueue_,e._path,s)}function Zy(t){t.persistentConnection_&&t.persistentConnection_.interrupt(Xy)}function a2(t){t.persistentConnection_&&t.persistentConnection_.resume(Xy)}function Gi(t,...e){let n="";t.persistentConnection_&&(n=t.persistentConnection_.id+":"),Qe(n,...e)}function yr(t,e,n,s){e&&$i(()=>{if(n==="ok")e(null);else{const o=(n||"error").toUpperCase();let l=o;s&&(l+=": "+s);const c=new Error(l);c.code=o,e(c)}})}function l2(t,e,n,s,o,l){Gi(t,"transaction on "+e);const c={path:e,update:n,onComplete:s,status:null,order:G_(),applyLocally:l,retryCount:0,unwatcher:o,abortReason:null,currentWriteId:null,currentInputSnapshot:null,currentOutputSnapshotRaw:null,currentOutputSnapshotResolved:null},f=Th(t,e,void 0);c.currentInputSnapshot=f;const p=c.update(f.val());if(p===void 0)c.unwatcher(),c.currentOutputSnapshotRaw=null,c.currentOutputSnapshotResolved=null,c.onComplete&&c.onComplete(null,!1,c.currentInputSnapshot);else{po("transaction failed: Data returned ",p,c.path),c.status=0;const g=Il(t.transactionQueueTree_,e),y=ri(g)||[];y.push(c),Eh(g,y);let v;typeof p=="object"&&p!==null&&sn(p,".priority")?(v=Vr(p,".priority"),M(io(v),"Invalid priority returned by transaction. Priority must be a valid string, finite number, server value, or null.")):v=(Cl(t.serverSyncTree_,e)||K.EMPTY_NODE).getPriority().val();const w=go(t),R=Ae(p,v),D=vh(R,f,w);c.currentOutputSnapshotRaw=R,c.currentOutputSnapshotResolved=D,c.currentWriteId=Al(t);const U=fh(t.serverSyncTree_,e,D,c.currentWriteId,c.applyLocally);At(t.eventQueue_,e,U),xl(t,t.transactionQueueTree_)}}function Th(t,e,n){return Cl(t.serverSyncTree_,e,n)||K.EMPTY_NODE}function xl(t,e=t.transactionQueueTree_){if(e||Ol(t,e),ri(e)){const n=tv(t,e);M(n.length>0,"Sending zero length transaction queue"),n.every(o=>o.status===0)&&u2(t,fo(e),n)}else Wy(e)&&Tl(e,n=>{xl(t,n)})}function u2(t,e,n){const s=n.map(g=>g.currentWriteId),o=Th(t,e,s);let l=o;const c=o.hash();for(let g=0;g<n.length;g++){const y=n[g];M(y.status===0,"tryToSendTransactionQueue_: items in queue should all be run."),y.status=1,y.retryCount++;const v=lt(e,y.path);l=l.updateChild(v,y.currentOutputSnapshotRaw)}const f=l.val(!0),p=e;t.server_.put(p.toString(),f,g=>{Gi(t,"transaction put response",{path:p.toString(),status:g});let y=[];if(g==="ok"){const v=[];for(let w=0;w<n.length;w++)n[w].status=2,y=y.concat(ur(t.serverSyncTree_,n[w].currentWriteId)),n[w].onComplete&&v.push(()=>n[w].onComplete(null,!0,n[w].currentOutputSnapshotResolved)),n[w].unwatcher();Ol(t,Il(t.transactionQueueTree_,e)),xl(t,t.transactionQueueTree_),At(t.eventQueue_,e,y);for(let w=0;w<v.length;w++)$i(v[w])}else{if(g==="datastale")for(let v=0;v<n.length;v++)n[v].status===3?n[v].status=4:n[v].status=0;else{rt("transaction at "+p.toString()+" failed: "+g);for(let v=0;v<n.length;v++)n[v].status=4,n[v].abortReason=g}ji(t,e)}},c)}function ji(t,e){const n=ev(t,e),s=fo(n),o=tv(t,n);return c2(t,o,s),s}function c2(t,e,n){if(e.length===0)return;const s=[];let o=[];const c=e.filter(f=>f.status===0).map(f=>f.currentWriteId);for(let f=0;f<e.length;f++){const p=e[f],g=lt(n,p.path);let y=!1,v;if(M(g!==null,"rerunTransactionsUnderNode_: relativePath should not be null."),p.status===4)y=!0,v=p.abortReason,o=o.concat(ur(t.serverSyncTree_,p.currentWriteId,!0));else if(p.status===0)if(p.retryCount>=YS)y=!0,v="maxretry",o=o.concat(ur(t.serverSyncTree_,p.currentWriteId,!0));else{const w=Th(t,p.path,c);p.currentInputSnapshot=w;const R=e[f].update(w.val());if(R!==void 0){po("transaction failed: Data returned ",R,p.path);let D=Ae(R);typeof R=="object"&&R!=null&&sn(R,".priority")||(D=D.updatePriority(w.getPriority()));const z=p.currentWriteId,fe=go(t),ce=vh(D,w,fe);p.currentOutputSnapshotRaw=D,p.currentOutputSnapshotResolved=ce,p.currentWriteId=Al(t),c.splice(c.indexOf(z),1),o=o.concat(fh(t.serverSyncTree_,p.path,ce,p.currentWriteId,p.applyLocally)),o=o.concat(ur(t.serverSyncTree_,z,!0))}else y=!0,v="nodata",o=o.concat(ur(t.serverSyncTree_,p.currentWriteId,!0))}At(t.eventQueue_,n,o),o=[],y&&(e[f].status=2,(function(w){setTimeout(w,Math.floor(0))})(e[f].unwatcher),e[f].onComplete&&(v==="nodata"?s.push(()=>e[f].onComplete(null,!1,e[f].currentInputSnapshot)):s.push(()=>e[f].onComplete(new Error(v),!1,null))))}Ol(t,t.transactionQueueTree_);for(let f=0;f<s.length;f++)$i(s[f]);xl(t,t.transactionQueueTree_)}function ev(t,e){let n,s=t.transactionQueueTree_;for(n=J(e);n!==null&&ri(s)===void 0;)s=Il(s,n),e=_e(e),n=J(e);return s}function tv(t,e){const n=[];return nv(t,e,n),n.sort((s,o)=>s.order-o.order),n}function nv(t,e,n){const s=ri(e);if(s)for(let o=0;o<s.length;o++)n.push(s[o]);Tl(e,o=>{nv(t,o,n)})}function Ol(t,e){const n=ri(e);if(n){let s=0;for(let o=0;o<n.length;o++)n[o].status!==2&&(n[s]=n[o],s++);n.length=s,Eh(e,n.length>0?n:void 0)}Tl(e,s=>{Ol(t,s)})}function Rh(t,e){const n=fo(ev(t,e)),s=Il(t.transactionQueueTree_,e);return jS(s,o=>{td(t,o)}),td(t,s),$y(s,o=>{td(t,o)}),n}function td(t,e){const n=ri(e);if(n){const s=[];let o=[],l=-1;for(let c=0;c<n.length;c++)n[c].status===3||(n[c].status===1?(M(l===c-1,"All SENT items should be at beginning of queue."),l=c,n[c].status=3,n[c].abortReason="set"):(M(n[c].status===0,"Unexpected transaction status in abort"),n[c].unwatcher(),o=o.concat(ur(t.serverSyncTree_,n[c].currentWriteId,!0)),n[c].onComplete&&s.push(n[c].onComplete.bind(null,new Error("set"),!1,null))));l===-1?Eh(e,void 0):n.length=l+1,At(t.eventQueue_,fo(e),o);for(let c=0;c<s.length;c++)$i(s[c])}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function d2(t){let e="";const n=t.split("/");for(let s=0;s<n.length;s++)if(n[s].length>0){let o=n[s];try{o=decodeURIComponent(o.replace(/\+/g," "))}catch{}e+="/"+o}return e}function h2(t){const e={};t.charAt(0)==="?"&&(t=t.substring(1));for(const n of t.split("&")){if(n.length===0)continue;const s=n.split("=");s.length===2?e[decodeURIComponent(s[0])]=decodeURIComponent(s[1]):rt(`Invalid query segment '${n}' in query '${t}'`)}return e}const Md=function(t,e){const n=f2(t),s=n.namespace;n.domain==="firebase.com"&&gn(n.host+" is no longer supported. Please use <YOUR FIREBASE>.firebaseio.com instead"),(!s||s==="undefined")&&n.domain!=="localhost"&&gn("Cannot parse Firebase url. Please use https://<YOUR FIREBASE>.firebaseio.com"),n.secure||EE();const o=n.scheme==="ws"||n.scheme==="wss";return{repoInfo:new ly(n.host,n.secure,s,o,e,"",s!==n.subdomain),path:new he(n.pathString)}},f2=function(t){let e="",n="",s="",o="",l="",c=!0,f="https",p=443;if(typeof t=="string"){let g=t.indexOf("//");g>=0&&(f=t.substring(0,g-1),t=t.substring(g+2));let y=t.indexOf("/");y===-1&&(y=t.length);let v=t.indexOf("?");v===-1&&(v=t.length),e=t.substring(0,Math.min(y,v)),y<v&&(o=d2(t.substring(y,v)));const w=h2(t.substring(Math.min(t.length,v)));g=e.indexOf(":"),g>=0?(c=f==="https"||f==="wss",p=parseInt(e.substring(g+1),10)):g=e.length;const R=e.slice(0,g);if(R.toLowerCase()==="localhost")n="localhost";else if(R.split(".").length<=2)n=R;else{const D=e.indexOf(".");s=e.substring(0,D).toLowerCase(),n=e.substring(D+1),l=s}"ns"in w&&(l=w.ns)}return{host:e,port:p,domain:n,subdomain:s,secure:c,scheme:f,pathString:o,namespace:l}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Qg="-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz",p2=(function(){let t=0;const e=[];return function(n){const s=n===t;t=n;let o;const l=new Array(8);for(o=7;o>=0;o--)l[o]=Qg.charAt(n%64),n=Math.floor(n/64);M(n===0,"Cannot push at time == 0");let c=l.join("");if(s){for(o=11;o>=0&&e[o]===63;o--)e[o]=0;e[o]++}else for(o=0;o<12;o++)e[o]=Math.floor(Math.random()*64);for(o=0;o<12;o++)c+=Qg.charAt(e[o]);return M(c.length===20,"nextPushId: Length should be 20."),c}})();/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class rv{constructor(e,n,s,o){this.eventType=e,this.eventRegistration=n,this.snapshot=s,this.prevName=o}getPath(){const e=this.snapshot.ref;return this.eventType==="value"?e._path:e.parent._path}getEventType(){return this.eventType}getEventRunner(){return this.eventRegistration.getEventRunner(this)}toString(){return this.getPath().toString()+":"+this.eventType+":"+Ve(this.snapshot.exportVal())}}class iv{constructor(e,n,s){this.eventRegistration=e,this.error=n,this.path=s}getPath(){return this.path}getEventType(){return"cancel"}getEventRunner(){return this.eventRegistration.getEventRunner(this)}toString(){return this.path.toString()+":cancel"}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Nh{constructor(e,n){this.snapshotCallback=e,this.cancelCallback=n}onValue(e,n){this.snapshotCallback.call(null,e,n)}onCancel(e){return M(this.hasCancelCallback,"Raising a cancel event on a listener with no cancel callback"),this.cancelCallback.call(null,e)}get hasCancelCallback(){return!!this.cancelCallback}matches(e){return this.snapshotCallback===e.snapshotCallback||this.snapshotCallback.userCallback!==void 0&&this.snapshotCallback.userCallback===e.snapshotCallback.userCallback&&this.snapshotCallback.context===e.snapshotCallback.context}}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class sv{constructor(e,n){this._repo=e,this._path=n}cancel(){const e=new Pt;return r2(this._repo,this._path,e.wrapCallback(()=>{})),e.promise}remove(){Zt("OnDisconnect.remove",this._path);const e=new Pt;return Gg(this._repo,this._path,null,e.wrapCallback(()=>{})),e.promise}set(e){Zt("OnDisconnect.set",this._path),_n("OnDisconnect.set",e,this._path,!1);const n=new Pt;return Gg(this._repo,this._path,e,n.wrapCallback(()=>{})),n.promise}setWithPriority(e,n){Zt("OnDisconnect.setWithPriority",this._path),_n("OnDisconnect.setWithPriority",e,this._path,!1),Ch("OnDisconnect.setWithPriority",n);const s=new Pt;return i2(this._repo,this._path,e,n,s.wrapCallback(()=>{})),s.promise}update(e){Zt("OnDisconnect.update",this._path),Ky("OnDisconnect.update",e,this._path);const n=new Pt;return s2(this._repo,this._path,e,n.wrapCallback(()=>{})),n.promise}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Et{constructor(e,n,s,o){this._repo=e,this._path=n,this._queryParams=s,this._orderByCalled=o}get key(){return Z(this._path)?null:Zd(this._path)}get ref(){return new jt(this._repo,this._path)}get _queryIdentifier(){const e=bg(this._queryParams),n=Qd(e);return n==="{}"?"default":n}get _queryObject(){return bg(this._queryParams)}isEqual(e){if(e=de(e),!(e instanceof Et))return!1;const n=this._repo===e._repo,s=eh(this._path,e._path),o=this._queryIdentifier===e._queryIdentifier;return n&&s&&o}toJSON(){return this.toString()}toString(){return this._repo.toString()+sC(this._path)}}function Ml(t,e){if(t._orderByCalled===!0)throw new Error(e+": You can't combine multiple orderBy calls.")}function kr(t){let e=null,n=null;if(t.hasStart()&&(e=t.getIndexStartValue()),t.hasEnd()&&(n=t.getIndexEndValue()),t.getIndex()===pn){const s="Query: When ordering by key, you may only pass one argument to startAt(), endAt(), or equalTo().",o="Query: When ordering by key, the argument passed to startAt(), startAfter(), endAt(), endBefore(), or equalTo() must be a string.";if(t.hasStart()){if(t.getIndexStartName()!==pr)throw new Error(s);if(typeof e!="string")throw new Error(o)}if(t.hasEnd()){if(t.getIndexEndName()!==Dn)throw new Error(s);if(typeof n!="string")throw new Error(o)}}else if(t.getIndex()===ke){if(e!=null&&!io(e)||n!=null&&!io(n))throw new Error("Query: When ordering by priority, the first argument passed to startAt(), startAfter() endAt(), endBefore(), or equalTo() must be a valid priority value (null, a number, or a string).")}else if(M(t.getIndex()instanceof rh||t.getIndex()===ih,"unknown index type."),e!=null&&typeof e=="object"||n!=null&&typeof n=="object")throw new Error("Query: First argument passed to startAt(), startAfter(), endAt(), endBefore(), or equalTo() cannot be an object.")}function bl(t){if(t.hasStart()&&t.hasEnd()&&t.hasLimit()&&!t.hasAnchoredLimit())throw new Error("Query: Can't combine startAt(), startAfter(), endAt(), endBefore(), and limit(). Use limitToFirst() or limitToLast() instead.")}class jt extends Et{constructor(e,n){super(e,n,new yl,!1)}get parent(){const e=_y(this._path);return e===null?null:new jt(this._repo,e)}get root(){let e=this;for(;e.parent!==null;)e=e.parent;return e}}class vr{constructor(e,n,s){this._node=e,this.ref=n,this._index=s}get priority(){return this._node.getPriority().val()}get key(){return this.ref.key}get size(){return this._node.numChildren()}child(e){const n=new he(e),s=qr(this.ref,e);return new vr(this._node.getChild(n),s,ke)}exists(){return!this._node.isEmpty()}exportVal(){return this._node.val(!0)}forEach(e){return this._node.isLeafNode()?!1:!!this._node.forEachChild(this._index,(s,o)=>e(new vr(o,qr(this.ref,s),ke)))}hasChild(e){const n=new he(e);return!this._node.getChild(n).isEmpty()}hasChildren(){return this._node.isLeafNode()?!1:!this._node.isEmpty()}toJSON(){return this.exportVal()}val(){return this._node.val()}}function ov(t,e){return t=de(t),t._checkNotDeleted("ref"),e!==void 0?qr(t._root,e):t._root}function m2(t,e){t=de(t),t._checkNotDeleted("refFromURL");const n=Md(e,t._repo.repoInfo_.nodeAdmin);Gy("refFromURL",n);const s=n.repoInfo;return!t._repo.repoInfo_.isCustomHost()&&s.host!==t._repo.repoInfo_.host&&gn("refFromURL: Host name does not match the current database: (found "+s.host+" but expected "+t._repo.repoInfo_.host+")"),ov(t,n.path.toString())}function qr(t,e){return t=de(t),J(t._path)===null?KS("child","path",e,!1):Nl("child","path",e,!1),new jt(t._repo,Te(t._path,e))}function g2(t){return t=de(t),new sv(t._repo,t._path)}function _2(t,e){t=de(t),Zt("push",t._path),_n("push",e,t._path,!0);const n=Jy(t._repo),s=p2(n),o=qr(t,s),l=qr(t,s);let c;return e!=null?c=Ph(l,e).then(()=>l):c=Promise.resolve(l),o.then=c.then.bind(c),o.catch=c.then.bind(c,void 0),o}function y2(t){return Zt("remove",t._path),Ph(t,null)}function Ph(t,e){t=de(t),Zt("set",t._path),_n("set",e,t._path,!1);const n=new Pt;return Ih(t._repo,t._path,e,null,n.wrapCallback(()=>{})),n.promise}function v2(t,e){t=de(t),Zt("setPriority",t._path),Ch("setPriority",e);const n=new Pt;return Ih(t._repo,Te(t._path,".priority"),e,null,n.wrapCallback(()=>{})),n.promise}function w2(t,e,n){if(Zt("setWithPriority",t._path),_n("setWithPriority",e,t._path,!1),Ch("setWithPriority",n),t.key===".length"||t.key===".keys")throw"setWithPriority failed: "+t.key+" is a read-only object.";const s=new Pt;return Ih(t._repo,t._path,e,n,s.wrapCallback(()=>{})),s.promise}function k2(t,e){Ky("update",e,t._path);const n=new Pt;return t2(t._repo,t._path,e,n.wrapCallback(()=>{})),n.promise}function E2(t){t=de(t);const e=new Nh(()=>{}),n=new _o(e);return e2(t._repo,t,n).then(s=>new vr(s,new jt(t._repo,t._path),t._queryParams.getIndex()))}class _o{constructor(e){this.callbackContext=e}respondsTo(e){return e==="value"}createEvent(e,n){const s=n._queryParams.getIndex();return new rv("value",this,new vr(e.snapshotNode,new jt(n._repo,n._path),s))}getEventRunner(e){return e.getEventType()==="cancel"?()=>this.callbackContext.onCancel(e.error):()=>this.callbackContext.onValue(e.snapshot,null)}createCancelEvent(e,n){return this.callbackContext.hasCancelCallback?new iv(this,e,n):null}matches(e){return e instanceof _o?!e.callbackContext||!this.callbackContext?!0:e.callbackContext.matches(this.callbackContext):!1}hasAnyCallback(){return this.callbackContext!==null}}class Dl{constructor(e,n){this.eventType=e,this.callbackContext=n}respondsTo(e){let n=e==="children_added"?"child_added":e;return n=n==="children_removed"?"child_removed":n,this.eventType===n}createCancelEvent(e,n){return this.callbackContext.hasCancelCallback?new iv(this,e,n):null}createEvent(e,n){M(e.childName!=null,"Child events should have a childName.");const s=qr(new jt(n._repo,n._path),e.childName),o=n._queryParams.getIndex();return new rv(e.type,this,new vr(e.snapshotNode,s,o),e.prevName)}getEventRunner(e){return e.getEventType()==="cancel"?()=>this.callbackContext.onCancel(e.error):()=>this.callbackContext.onValue(e.snapshot,e.prevName)}matches(e){return e instanceof Dl?this.eventType===e.eventType&&(!this.callbackContext||!e.callbackContext||this.callbackContext.matches(e.callbackContext)):!1}hasAnyCallback(){return!!this.callbackContext}}function yo(t,e,n,s,o){let l;if(typeof s=="object"&&(l=void 0,o=s),typeof s=="function"&&(l=s),o&&o.onlyOnce){const p=n,g=(y,v)=>{Od(t._repo,t,f),p(y,v)};g.userCallback=n.userCallback,g.context=n.context,n=g}const c=new Nh(n,l||void 0),f=e==="value"?new _o(c):new Dl(e,c);return o2(t._repo,t,f),()=>Od(t._repo,t,f)}function av(t,e,n,s){return yo(t,"value",e,n,s)}function C2(t,e,n,s){return yo(t,"child_added",e,n,s)}function S2(t,e,n,s){return yo(t,"child_changed",e,n,s)}function I2(t,e,n,s){return yo(t,"child_moved",e,n,s)}function T2(t,e,n,s){return yo(t,"child_removed",e,n,s)}function R2(t,e,n){let s=null;const o=n?new Nh(n):null;e==="value"?s=new _o(o):e&&(s=new Dl(e,o)),Od(t._repo,t,s)}class Vt{}class lv extends Vt{constructor(e,n){super(),this._value=e,this._key=n,this.type="endAt"}_apply(e){_n("endAt",this._value,e._path,!0);const n=Ed(e._queryParams,this._value,this._key);if(bl(n),kr(n),e._queryParams.hasEnd())throw new Error("endAt: Starting point was already set (by another call to endAt, endBefore or equalTo).");return new Et(e._repo,e._path,n,e._orderByCalled)}}function N2(t,e){return mo("endAt","key",e),new lv(t,e)}class P2 extends Vt{constructor(e,n){super(),this._value=e,this._key=n,this.type="endBefore"}_apply(e){_n("endBefore",this._value,e._path,!1);const n=xC(e._queryParams,this._value,this._key);if(bl(n),kr(n),e._queryParams.hasEnd())throw new Error("endBefore: Starting point was already set (by another call to endAt, endBefore or equalTo).");return new Et(e._repo,e._path,n,e._orderByCalled)}}function A2(t,e){return mo("endBefore","key",e),new P2(t,e)}class uv extends Vt{constructor(e,n){super(),this._value=e,this._key=n,this.type="startAt"}_apply(e){_n("startAt",this._value,e._path,!0);const n=kd(e._queryParams,this._value,this._key);if(bl(n),kr(n),e._queryParams.hasStart())throw new Error("startAt: Starting point was already set (by another call to startAt, startBefore or equalTo).");return new Et(e._repo,e._path,n,e._orderByCalled)}}function x2(t=null,e){return mo("startAt","key",e),new uv(t,e)}class O2 extends Vt{constructor(e,n){super(),this._value=e,this._key=n,this.type="startAfter"}_apply(e){_n("startAfter",this._value,e._path,!1);const n=AC(e._queryParams,this._value,this._key);if(bl(n),kr(n),e._queryParams.hasStart())throw new Error("startAfter: Starting point was already set (by another call to startAt, startAfter, or equalTo).");return new Et(e._repo,e._path,n,e._orderByCalled)}}function M2(t,e){return mo("startAfter","key",e),new O2(t,e)}class b2 extends Vt{constructor(e){super(),this._limit=e,this.type="limitToFirst"}_apply(e){if(e._queryParams.hasLimit())throw new Error("limitToFirst: Limit was already set (by another call to limitToFirst or limitToLast).");return new Et(e._repo,e._path,NC(e._queryParams,this._limit),e._orderByCalled)}}function D2(t){if(typeof t!="number"||Math.floor(t)!==t||t<=0)throw new Error("limitToFirst: First argument must be a positive integer.");return new b2(t)}class L2 extends Vt{constructor(e){super(),this._limit=e,this.type="limitToLast"}_apply(e){if(e._queryParams.hasLimit())throw new Error("limitToLast: Limit was already set (by another call to limitToFirst or limitToLast).");return new Et(e._repo,e._path,PC(e._queryParams,this._limit),e._orderByCalled)}}function F2(t){if(typeof t!="number"||Math.floor(t)!==t||t<=0)throw new Error("limitToLast: First argument must be a positive integer.");return new L2(t)}class U2 extends Vt{constructor(e){super(),this._path=e,this.type="orderByChild"}_apply(e){Ml(e,"orderByChild");const n=new he(this._path);if(Z(n))throw new Error("orderByChild: cannot pass in empty path. Use orderByValue() instead.");const s=new rh(n),o=vl(e._queryParams,s);return kr(o),new Et(e._repo,e._path,o,!0)}}function z2(t){if(t==="$key")throw new Error('orderByChild: "$key" is invalid.  Use orderByKey() instead.');if(t==="$priority")throw new Error('orderByChild: "$priority" is invalid.  Use orderByPriority() instead.');if(t==="$value")throw new Error('orderByChild: "$value" is invalid.  Use orderByValue() instead.');return Nl("orderByChild","path",t,!1),new U2(t)}class B2 extends Vt{constructor(){super(...arguments),this.type="orderByKey"}_apply(e){Ml(e,"orderByKey");const n=vl(e._queryParams,pn);return kr(n),new Et(e._repo,e._path,n,!0)}}function j2(){return new B2}class V2 extends Vt{constructor(){super(...arguments),this.type="orderByPriority"}_apply(e){Ml(e,"orderByPriority");const n=vl(e._queryParams,ke);return kr(n),new Et(e._repo,e._path,n,!0)}}function H2(){return new V2}class W2 extends Vt{constructor(){super(...arguments),this.type="orderByValue"}_apply(e){Ml(e,"orderByValue");const n=vl(e._queryParams,ih);return kr(n),new Et(e._repo,e._path,n,!0)}}function $2(){return new W2}class q2 extends Vt{constructor(e,n){super(),this._value=e,this._key=n,this.type="equalTo"}_apply(e){if(_n("equalTo",this._value,e._path,!1),e._queryParams.hasStart())throw new Error("equalTo: Starting point was already set (by another call to startAt/startAfter or equalTo).");if(e._queryParams.hasEnd())throw new Error("equalTo: Ending point was already set (by another call to endAt/endBefore or equalTo).");return new lv(this._value,this._key)._apply(new uv(this._value,this._key)._apply(e))}}function K2(t,e){return mo("equalTo","key",e),new q2(t,e)}function G2(t,...e){let n=de(t);for(const s of e)n=s._apply(n);return n}vS(jt);SS(jt);/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Q2="FIREBASE_DATABASE_EMULATOR_HOST",bd={};let cv=!1;function Y2(t,e,n,s){const o=e.lastIndexOf(":"),l=e.substring(0,o),c=Jr(l);t.repoInfo_=new ly(e,c,t.repoInfo_.namespace,t.repoInfo_.webSocketOnly,t.repoInfo_.nodeAdmin,t.repoInfo_.persistenceKey,t.repoInfo_.includeNamespaceInQueryParams,!0,n),s&&(t.authTokenProvider_=s)}function Ah(t,e,n,s,o){let l=s||t.options.databaseURL;l===void 0&&(t.options.projectId||gn("Can't determine Firebase Database URL. Be sure to include  a Project ID when calling firebase.initializeApp()."),Qe("Using default host for project ",t.options.projectId),l=`${t.options.projectId}-default-rtdb.firebaseio.com`);let c=Md(l,o),f=c.repoInfo,p,g;typeof process<"u"&&gg&&(g=gg[Q2]),g?(p=!0,l=`http://${g}?ns=${f.namespace}`,c=Md(l,o),f=c.repoInfo):p=!c.repoInfo.secure;const y=o&&p?new Mi(Mi.OWNER):new ME(t.name,t.options,e);Gy("Invalid Firebase Database URL",c),Z(c.path)||gn("Database URL must point to the root of a Firebase Database (not including a child path).");const v=J2(f,t,y,new OE(t,n));return new dv(v,t)}function X2(t,e){const n=bd[e];(!n||n[t.key]!==t)&&gn(`Database ${e}(${t.repoInfo_}) has already been deleted.`),Zy(t),delete n[t.key]}function J2(t,e,n,s){let o=bd[e.name];o||(o={},bd[e.name]=o);let l=o[t.toURLString()];return l&&gn("Database initialized multiple times. Please make sure the format of the database URL matches with each database() call."),l=new XS(t,cv,n,s),o[t.toURLString()]=l,l}function Z2(t){cv=t}let dv=class{constructor(e,n){this._repoInternal=e,this.app=n,this.type="database",this._instanceStarted=!1}get _repo(){return this._instanceStarted||(JS(this._repoInternal,this.app.options.appId,this.app.options.databaseAuthVariableOverride),this._instanceStarted=!0),this._repoInternal}get _root(){return this._rootInternal||(this._rootInternal=new jt(this._repo,ue())),this._rootInternal}_delete(){return this._rootInternal!==null&&(X2(this._repo,this.app.name),this._repoInternal=null,this._rootInternal=null),Promise.resolve()}_checkNotDeleted(e){this._rootInternal===null&&gn("Cannot call "+e+" on a deleted database.")}};function hv(){Fi.IS_TRANSPORT_INITIALIZED&&rt("Transport has already been initialized. Please call this function before calling ref or setting up a listener")}function eI(){hv(),lr.forceDisallow()}function tI(){hv(),Ut.forceDisallow(),lr.forceAllow()}function nI(t=Kd(),e){const n=Wi(t,"database").getImmediate({identifier:e});if(!n._instanceStarted){const s=O_("database");s&&fv(n,...s)}return n}function fv(t,e,n,s={}){t=de(t),t._checkNotDeleted("useEmulator");const o=`${e}:${n}`,l=t._repoInternal;if(t._instanceStarted){if(o===t._repoInternal.repoInfo_.host&&Ys(s,l.repoInfo_.emulatorOptions))return;gn("connectDatabaseEmulator() cannot initialize or alter the emulator configuration after the database instance has started.")}let c;if(l.repoInfo_.nodeAdmin)s.mockUserToken&&gn('mockUserToken is not supported by the Admin SDK. For client access with mock users, please use the "firebase" package instead of "firebase-admin".'),c=new Mi(Mi.OWNER);else if(s.mockUserToken){const f=typeof s.mockUserToken=="string"?s.mockUserToken:D_(s.mockUserToken,t.app.options.projectId);c=new Mi(f)}Jr(e)&&(b_(e),L_("Database",!0)),Y2(l,o,s,c)}function rI(t){t=de(t),t._checkNotDeleted("goOffline"),Zy(t._repo)}function iI(t){t=de(t),t._checkNotDeleted("goOnline"),a2(t._repo)}function sI(t,e){Y_(t,e)}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function oI(t){Gd(ei),rn(new kt("database",(e,{instanceIdentifier:n})=>{const s=e.getProvider("app").getImmediate(),o=e.getProvider("auth-internal"),l=e.getProvider("app-check-internal");return Ah(s,o,l,n)},"PUBLIC").setMultipleInstances(!0)),wt(_g,yg,t),wt(_g,yg,"esm2017")}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const aI={".sv":"timestamp"};function lI(){return aI}function uI(t){return{".sv":{increment:t}}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class pv{constructor(e,n){this.committed=e,this.snapshot=n}toJSON(){return{committed:this.committed,snapshot:this.snapshot.toJSON()}}}function cI(t,e,n){var s;if(t=de(t),Zt("Reference.transaction",t._path),t.key===".length"||t.key===".keys")throw"Reference.transaction failed: "+t.key+" is a read-only object.";const o=(s=n==null?void 0:n.applyLocally)!==null&&s!==void 0?s:!0,l=new Pt,c=(p,g,y)=>{let v=null;p?l.reject(p):(v=new vr(y,new jt(t._repo,t._path),ke),l.resolve(new pv(g,v)))},f=av(t,()=>{});return l2(t._repo,t._path,e,c,f,o),l.promise}Bt.prototype.simpleListen=function(t,e){this.sendRequest("q",{p:t},e)};Bt.prototype.echo=function(t,e){this.sendRequest("echo",{d:t},e)};const dI=function(t){const e=Bt.prototype.put;return Bt.prototype.put=function(n,s,o,l){l!==void 0&&(l=t()),e.call(this,n,s,o,l)},function(){Bt.prototype.put=e}},hI=function(t){Z2(t)};/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function fI({app:t,url:e,version:n,customAuthImpl:s,customAppCheckImpl:o,nodeAdmin:l=!1}){Gd(n);const c=new j_("database-standalone"),f=new dd("auth-internal",c);let p;return o&&(p=new dd("app-check-internal",c),p.setComponent(new kt("app-check-internal",()=>o,"PRIVATE"))),f.setComponent(new kt("auth-internal",()=>s,"PRIVATE")),Ah(t,f,p,e,l)}oI();const YP=Object.freeze(Object.defineProperty({__proto__:null,DataSnapshot:vr,Database:dv,OnDisconnect:sv,QueryConstraint:Vt,TransactionResult:pv,_QueryImpl:Et,_QueryParams:yl,_ReferenceImpl:jt,_TEST_ACCESS_forceRestClient:hI,_TEST_ACCESS_hijackHash:dI,_initStandalone:fI,_repoManagerDatabaseFromApp:Ah,_setSDKVersion:Gd,_validatePathString:Nl,_validateWritablePath:Zt,child:qr,connectDatabaseEmulator:fv,enableLogging:sI,endAt:N2,endBefore:A2,equalTo:K2,forceLongPolling:tI,forceWebSockets:eI,get:E2,getDatabase:nI,goOffline:rI,goOnline:iI,increment:uI,limitToFirst:D2,limitToLast:F2,off:R2,onChildAdded:C2,onChildChanged:S2,onChildMoved:I2,onChildRemoved:T2,onDisconnect:g2,onValue:av,orderByChild:z2,orderByKey:j2,orderByPriority:H2,orderByValue:$2,push:_2,query:G2,ref:ov,refFromURL:m2,remove:y2,runTransaction:cI,serverTimestamp:lI,set:Ph,setPriority:v2,setWithPriority:w2,startAfter:M2,startAt:x2,update:k2},Symbol.toStringTag,{value:"Module"}));/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const mv="firebasestorage.googleapis.com",gv="storageBucket",pI=120*1e3,mI=600*1e3;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class be extends vn{constructor(e,n,s=0){super(nd(e),`Firebase Storage: ${n} (${nd(e)})`),this.status_=s,this.customData={serverResponse:null},this._baseMessage=this.message,Object.setPrototypeOf(this,be.prototype)}get status(){return this.status_}set status(e){this.status_=e}_codeEquals(e){return nd(e)===this.code}get serverResponse(){return this.customData.serverResponse}set serverResponse(e){this.customData.serverResponse=e,this.customData.serverResponse?this.message=`${this._baseMessage}
${this.customData.serverResponse}`:this.message=this._baseMessage}}var Me;(function(t){t.UNKNOWN="unknown",t.OBJECT_NOT_FOUND="object-not-found",t.BUCKET_NOT_FOUND="bucket-not-found",t.PROJECT_NOT_FOUND="project-not-found",t.QUOTA_EXCEEDED="quota-exceeded",t.UNAUTHENTICATED="unauthenticated",t.UNAUTHORIZED="unauthorized",t.UNAUTHORIZED_APP="unauthorized-app",t.RETRY_LIMIT_EXCEEDED="retry-limit-exceeded",t.INVALID_CHECKSUM="invalid-checksum",t.CANCELED="canceled",t.INVALID_EVENT_NAME="invalid-event-name",t.INVALID_URL="invalid-url",t.INVALID_DEFAULT_BUCKET="invalid-default-bucket",t.NO_DEFAULT_BUCKET="no-default-bucket",t.CANNOT_SLICE_BLOB="cannot-slice-blob",t.SERVER_FILE_WRONG_SIZE="server-file-wrong-size",t.NO_DOWNLOAD_URL="no-download-url",t.INVALID_ARGUMENT="invalid-argument",t.INVALID_ARGUMENT_COUNT="invalid-argument-count",t.APP_DELETED="app-deleted",t.INVALID_ROOT_OPERATION="invalid-root-operation",t.INVALID_FORMAT="invalid-format",t.INTERNAL_ERROR="internal-error",t.UNSUPPORTED_ENVIRONMENT="unsupported-environment"})(Me||(Me={}));function nd(t){return"storage/"+t}function xh(){const t="An unknown error occurred, please check the error payload for server response.";return new be(Me.UNKNOWN,t)}function gI(t){return new be(Me.OBJECT_NOT_FOUND,"Object '"+t+"' does not exist.")}function _I(t){return new be(Me.QUOTA_EXCEEDED,"Quota for bucket '"+t+"' exceeded, please view quota on https://firebase.google.com/pricing/.")}function yI(){const t="User is not authenticated, please authenticate using Firebase Authentication and try again.";return new be(Me.UNAUTHENTICATED,t)}function vI(){return new be(Me.UNAUTHORIZED_APP,"This app does not have permission to access Firebase Storage on this project.")}function wI(t){return new be(Me.UNAUTHORIZED,"User does not have permission to access '"+t+"'.")}function kI(){return new be(Me.RETRY_LIMIT_EXCEEDED,"Max retry time for operation exceeded, please try again.")}function EI(){return new be(Me.CANCELED,"User canceled the upload/download.")}function CI(t){return new be(Me.INVALID_URL,"Invalid URL '"+t+"'.")}function SI(t){return new be(Me.INVALID_DEFAULT_BUCKET,"Invalid default bucket '"+t+"'.")}function II(){return new be(Me.NO_DEFAULT_BUCKET,"No default bucket found. Did you set the '"+gv+"' property when initializing the app?")}function TI(){return new be(Me.CANNOT_SLICE_BLOB,"Cannot slice blob for upload. Please retry the upload.")}function RI(){return new be(Me.NO_DOWNLOAD_URL,"The given file does not have any download URLs.")}function NI(t){return new be(Me.UNSUPPORTED_ENVIRONMENT,`${t} is missing. Make sure to install the required polyfills. See https://firebase.google.com/docs/web/environments-js-sdk#polyfills for more information.`)}function Dd(t){return new be(Me.INVALID_ARGUMENT,t)}function _v(){return new be(Me.APP_DELETED,"The Firebase app was deleted.")}function PI(t){return new be(Me.INVALID_ROOT_OPERATION,"The operation '"+t+"' cannot be performed on a root reference, create a non-root reference using child, such as .child('file.png').")}function Ks(t,e){return new be(Me.INVALID_FORMAT,"String does not match format '"+t+"': "+e)}function js(t){throw new be(Me.INTERNAL_ERROR,"Internal error: "+t)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ut{constructor(e,n){this.bucket=e,this.path_=n}get path(){return this.path_}get isRoot(){return this.path.length===0}fullServerUrl(){const e=encodeURIComponent;return"/b/"+e(this.bucket)+"/o/"+e(this.path)}bucketOnlyServerUrl(){return"/b/"+encodeURIComponent(this.bucket)+"/o"}static makeFromBucketSpec(e,n){let s;try{s=ut.makeFromUrl(e,n)}catch{return new ut(e,"")}if(s.path==="")return s;throw SI(e)}static makeFromUrl(e,n){let s=null;const o="([A-Za-z0-9.\\-_]+)";function l(ee){ee.path.charAt(ee.path.length-1)==="/"&&(ee.path_=ee.path_.slice(0,-1))}const c="(/(.*))?$",f=new RegExp("^gs://"+o+c,"i"),p={bucket:1,path:3};function g(ee){ee.path_=decodeURIComponent(ee.path)}const y="v[A-Za-z0-9_]+",v=n.replace(/[.]/g,"\\."),w="(/([^?#]*).*)?$",R=new RegExp(`^https?://${v}/${y}/b/${o}/o${w}`,"i"),D={bucket:1,path:3},U=n===mv?"(?:storage.googleapis.com|storage.cloud.google.com)":n,z="([^?#]*)",fe=new RegExp(`^https?://${U}/${o}/${z}`,"i"),ie=[{regex:f,indices:p,postModify:l},{regex:R,indices:D,postModify:g},{regex:fe,indices:{bucket:1,path:2},postModify:g}];for(let ee=0;ee<ie.length;ee++){const Ue=ie[ee],Re=Ue.regex.exec(e);if(Re){const ze=Re[Ue.indices.bucket];let He=Re[Ue.indices.path];He||(He=""),s=new ut(ze,He),Ue.postModify(s);break}}if(s==null)throw CI(e);return s}}class AI{constructor(e){this.promise_=Promise.reject(e)}getPromise(){return this.promise_}cancel(e=!1){}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function xI(t,e,n){let s=1,o=null,l=null,c=!1,f=0;function p(){return f===2}let g=!1;function y(...z){g||(g=!0,e.apply(null,z))}function v(z){o=setTimeout(()=>{o=null,t(R,p())},z)}function w(){l&&clearTimeout(l)}function R(z,...fe){if(g){w();return}if(z){w(),y.call(null,z,...fe);return}if(p()||c){w(),y.call(null,z,...fe);return}s<64&&(s*=2);let ie;f===1?(f=2,ie=0):ie=(s+Math.random())*1e3,v(ie)}let D=!1;function U(z){D||(D=!0,w(),!g&&(o!==null?(z||(f=2),clearTimeout(o),v(0)):z||(f=1)))}return v(0),l=setTimeout(()=>{c=!0,U(!0)},n),U}function OI(t){t(!1)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function MI(t){return t!==void 0}function bI(t){return typeof t=="object"&&!Array.isArray(t)}function Oh(t){return typeof t=="string"||t instanceof String}function Yg(t){return Mh()&&t instanceof Blob}function Mh(){return typeof Blob<"u"}function Ld(t,e,n,s){if(s<e)throw Dd(`Invalid value for '${t}'. Expected ${e} or greater.`);if(s>n)throw Dd(`Invalid value for '${t}'. Expected ${n} or less.`)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function vo(t,e,n){let s=e;return n==null&&(s=`https://${e}`),`${n}://${s}/v0${t}`}function yv(t){const e=encodeURIComponent;let n="?";for(const s in t)if(t.hasOwnProperty(s)){const o=e(s)+"="+e(t[s]);n=n+o+"&"}return n=n.slice(0,-1),n}var jr;(function(t){t[t.NO_ERROR=0]="NO_ERROR",t[t.NETWORK_ERROR=1]="NETWORK_ERROR",t[t.ABORT=2]="ABORT"})(jr||(jr={}));/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function DI(t,e){const n=t>=500&&t<600,o=[408,429].indexOf(t)!==-1,l=e.indexOf(t)!==-1;return n||o||l}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class LI{constructor(e,n,s,o,l,c,f,p,g,y,v,w=!0,R=!1){this.url_=e,this.method_=n,this.headers_=s,this.body_=o,this.successCodes_=l,this.additionalRetryCodes_=c,this.callback_=f,this.errorCallback_=p,this.timeout_=g,this.progressCallback_=y,this.connectionFactory_=v,this.retry=w,this.isUsingEmulator=R,this.pendingConnection_=null,this.backoffId_=null,this.canceled_=!1,this.appDelete_=!1,this.promise_=new Promise((D,U)=>{this.resolve_=D,this.reject_=U,this.start_()})}start_(){const e=(s,o)=>{if(o){s(!1,new Fa(!1,null,!0));return}const l=this.connectionFactory_();this.pendingConnection_=l;const c=f=>{const p=f.loaded,g=f.lengthComputable?f.total:-1;this.progressCallback_!==null&&this.progressCallback_(p,g)};this.progressCallback_!==null&&l.addUploadProgressListener(c),l.send(this.url_,this.method_,this.isUsingEmulator,this.body_,this.headers_).then(()=>{this.progressCallback_!==null&&l.removeUploadProgressListener(c),this.pendingConnection_=null;const f=l.getErrorCode()===jr.NO_ERROR,p=l.getStatus();if(!f||DI(p,this.additionalRetryCodes_)&&this.retry){const y=l.getErrorCode()===jr.ABORT;s(!1,new Fa(!1,null,y));return}const g=this.successCodes_.indexOf(p)!==-1;s(!0,new Fa(g,l))})},n=(s,o)=>{const l=this.resolve_,c=this.reject_,f=o.connection;if(o.wasSuccessCode)try{const p=this.callback_(f,f.getResponse());MI(p)?l(p):l()}catch(p){c(p)}else if(f!==null){const p=xh();p.serverResponse=f.getErrorText(),this.errorCallback_?c(this.errorCallback_(f,p)):c(p)}else if(o.canceled){const p=this.appDelete_?_v():EI();c(p)}else{const p=kI();c(p)}};this.canceled_?n(!1,new Fa(!1,null,!0)):this.backoffId_=xI(e,n,this.timeout_)}getPromise(){return this.promise_}cancel(e){this.canceled_=!0,this.appDelete_=e||!1,this.backoffId_!==null&&OI(this.backoffId_),this.pendingConnection_!==null&&this.pendingConnection_.abort()}}class Fa{constructor(e,n,s){this.wasSuccessCode=e,this.connection=n,this.canceled=!!s}}function FI(t,e){e!==null&&e.length>0&&(t.Authorization="Firebase "+e)}function UI(t,e){t["X-Firebase-Storage-Version"]="webjs/"+(e??"AppManager")}function zI(t,e){e&&(t["X-Firebase-GMPID"]=e)}function BI(t,e){e!==null&&(t["X-Firebase-AppCheck"]=e)}function jI(t,e,n,s,o,l,c=!0,f=!1){const p=yv(t.urlParams),g=t.url+p,y=Object.assign({},t.headers);return zI(y,e),FI(y,n),UI(y,l),BI(y,s),new LI(g,t.method,y,t.body,t.successCodes,t.additionalRetryCodes,t.handler,t.errorHandler,t.timeout,t.progressCallback,o,c,f)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function VI(){return typeof BlobBuilder<"u"?BlobBuilder:typeof WebKitBlobBuilder<"u"?WebKitBlobBuilder:void 0}function HI(...t){const e=VI();if(e!==void 0){const n=new e;for(let s=0;s<t.length;s++)n.append(t[s]);return n.getBlob()}else{if(Mh())return new Blob(t);throw new be(Me.UNSUPPORTED_ENVIRONMENT,"This browser doesn't seem to support creating Blobs")}}function WI(t,e,n){return t.webkitSlice?t.webkitSlice(e,n):t.mozSlice?t.mozSlice(e,n):t.slice?t.slice(e,n):null}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function $I(t){if(typeof atob>"u")throw NI("base-64");return atob(t)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const fn={RAW:"raw",BASE64:"base64",BASE64URL:"base64url",DATA_URL:"data_url"};class rd{constructor(e,n){this.data=e,this.contentType=n||null}}function qI(t,e){switch(t){case fn.RAW:return new rd(vv(e));case fn.BASE64:case fn.BASE64URL:return new rd(wv(t,e));case fn.DATA_URL:return new rd(GI(e),QI(e))}throw xh()}function vv(t){const e=[];for(let n=0;n<t.length;n++){let s=t.charCodeAt(n);if(s<=127)e.push(s);else if(s<=2047)e.push(192|s>>6,128|s&63);else if((s&64512)===55296)if(!(n<t.length-1&&(t.charCodeAt(n+1)&64512)===56320))e.push(239,191,189);else{const l=s,c=t.charCodeAt(++n);s=65536|(l&1023)<<10|c&1023,e.push(240|s>>18,128|s>>12&63,128|s>>6&63,128|s&63)}else(s&64512)===56320?e.push(239,191,189):e.push(224|s>>12,128|s>>6&63,128|s&63)}return new Uint8Array(e)}function KI(t){let e;try{e=decodeURIComponent(t)}catch{throw Ks(fn.DATA_URL,"Malformed data URL.")}return vv(e)}function wv(t,e){switch(t){case fn.BASE64:{const o=e.indexOf("-")!==-1,l=e.indexOf("_")!==-1;if(o||l)throw Ks(t,"Invalid character '"+(o?"-":"_")+"' found: is it base64url encoded?");break}case fn.BASE64URL:{const o=e.indexOf("+")!==-1,l=e.indexOf("/")!==-1;if(o||l)throw Ks(t,"Invalid character '"+(o?"+":"/")+"' found: is it base64 encoded?");e=e.replace(/-/g,"+").replace(/_/g,"/");break}}let n;try{n=$I(e)}catch(o){throw o.message.includes("polyfill")?o:Ks(t,"Invalid character found")}const s=new Uint8Array(n.length);for(let o=0;o<n.length;o++)s[o]=n.charCodeAt(o);return s}class kv{constructor(e){this.base64=!1,this.contentType=null;const n=e.match(/^data:([^,]+)?,/);if(n===null)throw Ks(fn.DATA_URL,"Must be formatted 'data:[<mediatype>][;base64],<data>");const s=n[1]||null;s!=null&&(this.base64=YI(s,";base64"),this.contentType=this.base64?s.substring(0,s.length-7):s),this.rest=e.substring(e.indexOf(",")+1)}}function GI(t){const e=new kv(t);return e.base64?wv(fn.BASE64,e.rest):KI(e.rest)}function QI(t){return new kv(t).contentType}function YI(t,e){return t.length>=e.length?t.substring(t.length-e.length)===e:!1}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class rr{constructor(e,n){let s=0,o="";Yg(e)?(this.data_=e,s=e.size,o=e.type):e instanceof ArrayBuffer?(n?this.data_=new Uint8Array(e):(this.data_=new Uint8Array(e.byteLength),this.data_.set(new Uint8Array(e))),s=this.data_.length):e instanceof Uint8Array&&(n?this.data_=e:(this.data_=new Uint8Array(e.length),this.data_.set(e)),s=e.length),this.size_=s,this.type_=o}size(){return this.size_}type(){return this.type_}slice(e,n){if(Yg(this.data_)){const s=this.data_,o=WI(s,e,n);return o===null?null:new rr(o)}else{const s=new Uint8Array(this.data_.buffer,e,n-e);return new rr(s,!0)}}static getBlob(...e){if(Mh()){const n=e.map(s=>s instanceof rr?s.data_:s);return new rr(HI.apply(null,n))}else{const n=e.map(c=>Oh(c)?qI(fn.RAW,c).data:c.data_);let s=0;n.forEach(c=>{s+=c.byteLength});const o=new Uint8Array(s);let l=0;return n.forEach(c=>{for(let f=0;f<c.length;f++)o[l++]=c[f]}),new rr(o,!0)}}uploadData(){return this.data_}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function bh(t){let e;try{e=JSON.parse(t)}catch{return null}return bI(e)?e:null}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function XI(t){if(t.length===0)return null;const e=t.lastIndexOf("/");return e===-1?"":t.slice(0,e)}function JI(t,e){const n=e.split("/").filter(s=>s.length>0).join("/");return t.length===0?n:t+"/"+n}function Ev(t){const e=t.lastIndexOf("/",t.length-2);return e===-1?t:t.slice(e+1)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ZI(t,e){return e}class at{constructor(e,n,s,o){this.server=e,this.local=n||e,this.writable=!!s,this.xform=o||ZI}}let Ua=null;function eT(t){return!Oh(t)||t.length<2?t:Ev(t)}function Cv(){if(Ua)return Ua;const t=[];t.push(new at("bucket")),t.push(new at("generation")),t.push(new at("metageneration")),t.push(new at("name","fullPath",!0));function e(l,c){return eT(c)}const n=new at("name");n.xform=e,t.push(n);function s(l,c){return c!==void 0?Number(c):c}const o=new at("size");return o.xform=s,t.push(o),t.push(new at("timeCreated")),t.push(new at("updated")),t.push(new at("md5Hash",null,!0)),t.push(new at("cacheControl",null,!0)),t.push(new at("contentDisposition",null,!0)),t.push(new at("contentEncoding",null,!0)),t.push(new at("contentLanguage",null,!0)),t.push(new at("contentType",null,!0)),t.push(new at("metadata","customMetadata",!0)),Ua=t,Ua}function tT(t,e){function n(){const s=t.bucket,o=t.fullPath,l=new ut(s,o);return e._makeStorageReference(l)}Object.defineProperty(t,"ref",{get:n})}function nT(t,e,n){const s={};s.type="file";const o=n.length;for(let l=0;l<o;l++){const c=n[l];s[c.local]=c.xform(s,e[c.server])}return tT(s,t),s}function Sv(t,e,n){const s=bh(e);return s===null?null:nT(t,s,n)}function rT(t,e,n,s){const o=bh(e);if(o===null||!Oh(o.downloadTokens))return null;const l=o.downloadTokens;if(l.length===0)return null;const c=encodeURIComponent;return l.split(",").map(g=>{const y=t.bucket,v=t.fullPath,w="/b/"+c(y)+"/o/"+c(v),R=vo(w,n,s),D=yv({alt:"media",token:g});return R+D})[0]}function iT(t,e){const n={},s=e.length;for(let o=0;o<s;o++){const l=e[o];l.writable&&(n[l.server]=t[l.local])}return JSON.stringify(n)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Xg="prefixes",Jg="items";function sT(t,e,n){const s={prefixes:[],items:[],nextPageToken:n.nextPageToken};if(n[Xg])for(const o of n[Xg]){const l=o.replace(/\/$/,""),c=t._makeStorageReference(new ut(e,l));s.prefixes.push(c)}if(n[Jg])for(const o of n[Jg]){const l=t._makeStorageReference(new ut(e,o.name));s.items.push(l)}return s}function oT(t,e,n){const s=bh(n);return s===null?null:sT(t,e,s)}class Ll{constructor(e,n,s,o){this.url=e,this.method=n,this.handler=s,this.timeout=o,this.urlParams={},this.headers={},this.body=null,this.errorHandler=null,this.progressCallback=null,this.successCodes=[200],this.additionalRetryCodes=[]}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Dh(t){if(!t)throw xh()}function aT(t,e){function n(s,o){const l=Sv(t,o,e);return Dh(l!==null),l}return n}function lT(t,e){function n(s,o){const l=oT(t,e,o);return Dh(l!==null),l}return n}function uT(t,e){function n(s,o){const l=Sv(t,o,e);return Dh(l!==null),rT(l,o,t.host,t._protocol)}return n}function Lh(t){function e(n,s){let o;return n.getStatus()===401?n.getErrorText().includes("Firebase App Check token is invalid")?o=vI():o=yI():n.getStatus()===402?o=_I(t.bucket):n.getStatus()===403?o=wI(t.path):o=s,o.status=n.getStatus(),o.serverResponse=s.serverResponse,o}return e}function Iv(t){const e=Lh(t);function n(s,o){let l=e(s,o);return s.getStatus()===404&&(l=gI(t.path)),l.serverResponse=o.serverResponse,l}return n}function cT(t,e,n,s,o){const l={};e.isRoot?l.prefix="":l.prefix=e.path+"/",n.length>0&&(l.delimiter=n),s&&(l.pageToken=s),o&&(l.maxResults=o);const c=e.bucketOnlyServerUrl(),f=vo(c,t.host,t._protocol),p="GET",g=t.maxOperationRetryTime,y=new Ll(f,p,lT(t,e.bucket),g);return y.urlParams=l,y.errorHandler=Lh(e),y}function dT(t,e,n){const s=e.fullServerUrl(),o=vo(s,t.host,t._protocol),l="GET",c=t.maxOperationRetryTime,f=new Ll(o,l,uT(t,n),c);return f.errorHandler=Iv(e),f}function hT(t,e){const n=e.fullServerUrl(),s=vo(n,t.host,t._protocol),o="DELETE",l=t.maxOperationRetryTime;function c(p,g){}const f=new Ll(s,o,c,l);return f.successCodes=[200,204],f.errorHandler=Iv(e),f}function fT(t,e){return t&&t.contentType||e&&e.type()||"application/octet-stream"}function pT(t,e,n){const s=Object.assign({},n);return s.fullPath=t.path,s.size=e.size(),s.contentType||(s.contentType=fT(null,e)),s}function mT(t,e,n,s,o){const l=e.bucketOnlyServerUrl(),c={"X-Goog-Upload-Protocol":"multipart"};function f(){let ie="";for(let ee=0;ee<2;ee++)ie=ie+Math.random().toString().slice(2);return ie}const p=f();c["Content-Type"]="multipart/related; boundary="+p;const g=pT(e,s,o),y=iT(g,n),v="--"+p+`\r
Content-Type: application/json; charset=utf-8\r
\r
`+y+`\r
--`+p+`\r
Content-Type: `+g.contentType+`\r
\r
`,w=`\r
--`+p+"--",R=rr.getBlob(v,s,w);if(R===null)throw TI();const D={name:g.fullPath},U=vo(l,t.host,t._protocol),z="POST",fe=t.maxUploadRetryTime,ce=new Ll(U,z,aT(t,n),fe);return ce.urlParams=D,ce.headers=c,ce.body=R.uploadData(),ce.errorHandler=Lh(e),ce}class gT{constructor(){this.sent_=!1,this.xhr_=new XMLHttpRequest,this.initXhr(),this.errorCode_=jr.NO_ERROR,this.sendPromise_=new Promise(e=>{this.xhr_.addEventListener("abort",()=>{this.errorCode_=jr.ABORT,e()}),this.xhr_.addEventListener("error",()=>{this.errorCode_=jr.NETWORK_ERROR,e()}),this.xhr_.addEventListener("load",()=>{e()})})}send(e,n,s,o,l){if(this.sent_)throw js("cannot .send() more than once");if(Jr(e)&&s&&(this.xhr_.withCredentials=!0),this.sent_=!0,this.xhr_.open(n,e,!0),l!==void 0)for(const c in l)l.hasOwnProperty(c)&&this.xhr_.setRequestHeader(c,l[c].toString());return o!==void 0?this.xhr_.send(o):this.xhr_.send(),this.sendPromise_}getErrorCode(){if(!this.sent_)throw js("cannot .getErrorCode() before sending");return this.errorCode_}getStatus(){if(!this.sent_)throw js("cannot .getStatus() before sending");try{return this.xhr_.status}catch{return-1}}getResponse(){if(!this.sent_)throw js("cannot .getResponse() before sending");return this.xhr_.response}getErrorText(){if(!this.sent_)throw js("cannot .getErrorText() before sending");return this.xhr_.statusText}abort(){this.xhr_.abort()}getResponseHeader(e){return this.xhr_.getResponseHeader(e)}addUploadProgressListener(e){this.xhr_.upload!=null&&this.xhr_.upload.addEventListener("progress",e)}removeUploadProgressListener(e){this.xhr_.upload!=null&&this.xhr_.upload.removeEventListener("progress",e)}}class _T extends gT{initXhr(){this.xhr_.responseType="text"}}function Fl(){return new _T}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Kr{constructor(e,n){this._service=e,n instanceof ut?this._location=n:this._location=ut.makeFromUrl(n,e.host)}toString(){return"gs://"+this._location.bucket+"/"+this._location.path}_newRef(e,n){return new Kr(e,n)}get root(){const e=new ut(this._location.bucket,"");return this._newRef(this._service,e)}get bucket(){return this._location.bucket}get fullPath(){return this._location.path}get name(){return Ev(this._location.path)}get storage(){return this._service}get parent(){const e=XI(this._location.path);if(e===null)return null;const n=new ut(this._location.bucket,e);return new Kr(this._service,n)}_throwIfRoot(e){if(this._location.path==="")throw PI(e)}}function yT(t,e,n){t._throwIfRoot("uploadBytes");const s=mT(t.storage,t._location,Cv(),new rr(e,!0),n);return t.storage.makeRequestWithTokens(s,Fl).then(o=>({metadata:o,ref:t}))}function vT(t){const e={prefixes:[],items:[]};return Tv(t,e).then(()=>e)}async function Tv(t,e,n){const o=await wT(t,{pageToken:n});e.prefixes.push(...o.prefixes),e.items.push(...o.items),o.nextPageToken!=null&&await Tv(t,e,o.nextPageToken)}function wT(t,e){e!=null&&typeof e.maxResults=="number"&&Ld("options.maxResults",1,1e3,e.maxResults);const n=e||{},s=cT(t.storage,t._location,"/",n.pageToken,n.maxResults);return t.storage.makeRequestWithTokens(s,Fl)}function kT(t){t._throwIfRoot("getDownloadURL");const e=dT(t.storage,t._location,Cv());return t.storage.makeRequestWithTokens(e,Fl).then(n=>{if(n===null)throw RI();return n})}function ET(t){t._throwIfRoot("deleteObject");const e=hT(t.storage,t._location);return t.storage.makeRequestWithTokens(e,Fl)}function CT(t,e){const n=JI(t._location.path,e),s=new ut(t._location.bucket,n);return new Kr(t.storage,s)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ST(t){return/^[A-Za-z]+:\/\//.test(t)}function IT(t,e){return new Kr(t,e)}function Rv(t,e){if(t instanceof Fh){const n=t;if(n._bucket==null)throw II();const s=new Kr(n,n._bucket);return e!=null?Rv(s,e):s}else return e!==void 0?CT(t,e):t}function TT(t,e){if(e&&ST(e)){if(t instanceof Fh)return IT(t,e);throw Dd("To use ref(service, url), the first argument must be a Storage instance.")}else return Rv(t,e)}function Zg(t,e){const n=e==null?void 0:e[gv];return n==null?null:ut.makeFromBucketSpec(n,t)}function RT(t,e,n,s={}){t.host=`${e}:${n}`;const o=Jr(e);o&&(b_(`https://${t.host}/b`),L_("Storage",!0)),t._isUsingEmulator=!0,t._protocol=o?"https":"http";const{mockUserToken:l}=s;l&&(t._overrideAuthToken=typeof l=="string"?l:D_(l,t.app.options.projectId))}class Fh{constructor(e,n,s,o,l,c=!1){this.app=e,this._authProvider=n,this._appCheckProvider=s,this._url=o,this._firebaseVersion=l,this._isUsingEmulator=c,this._bucket=null,this._host=mv,this._protocol="https",this._appId=null,this._deleted=!1,this._maxOperationRetryTime=pI,this._maxUploadRetryTime=mI,this._requests=new Set,o!=null?this._bucket=ut.makeFromBucketSpec(o,this._host):this._bucket=Zg(this._host,this.app.options)}get host(){return this._host}set host(e){this._host=e,this._url!=null?this._bucket=ut.makeFromBucketSpec(this._url,e):this._bucket=Zg(e,this.app.options)}get maxUploadRetryTime(){return this._maxUploadRetryTime}set maxUploadRetryTime(e){Ld("time",0,Number.POSITIVE_INFINITY,e),this._maxUploadRetryTime=e}get maxOperationRetryTime(){return this._maxOperationRetryTime}set maxOperationRetryTime(e){Ld("time",0,Number.POSITIVE_INFINITY,e),this._maxOperationRetryTime=e}async _getAuthToken(){if(this._overrideAuthToken)return this._overrideAuthToken;const e=this._authProvider.getImmediate({optional:!0});if(e){const n=await e.getToken();if(n!==null)return n.accessToken}return null}async _getAppCheckToken(){if(yt(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;const e=this._appCheckProvider.getImmediate({optional:!0});return e?(await e.getToken()).token:null}_delete(){return this._deleted||(this._deleted=!0,this._requests.forEach(e=>e.cancel()),this._requests.clear()),Promise.resolve()}_makeStorageReference(e){return new Kr(this,e)}_makeRequest(e,n,s,o,l=!0){if(this._deleted)return new AI(_v());{const c=jI(e,this._appId,s,o,n,this._firebaseVersion,l,this._isUsingEmulator);return this._requests.add(c),c.getPromise().then(()=>this._requests.delete(c),()=>this._requests.delete(c)),c}}async makeRequestWithTokens(e,n){const[s,o]=await Promise.all([this._getAuthToken(),this._getAppCheckToken()]);return this._makeRequest(e,n,s,o).getPromise()}}const e_="@firebase/storage",t_="0.13.14";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Nv="storage";function XP(t,e,n){return t=de(t),yT(t,e,n)}function JP(t){return t=de(t),vT(t)}function ZP(t){return t=de(t),kT(t)}function eA(t){return t=de(t),ET(t)}function tA(t,e){return t=de(t),TT(t,e)}function nA(t=Kd(),e){t=de(t);const s=Wi(t,Nv).getImmediate({identifier:e}),o=O_("storage");return o&&NT(s,...o),s}function NT(t,e,n,s={}){RT(t,e,n,s)}function PT(t,{instanceIdentifier:e}){const n=t.getProvider("app").getImmediate(),s=t.getProvider("auth-internal"),o=t.getProvider("app-check-internal");return new Fh(n,s,o,e,ei)}function AT(){rn(new kt(Nv,PT,"PUBLIC").setMultipleInstances(!0)),wt(e_,t_,""),wt(e_,t_,"esm2017")}AT();/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xT=t=>t.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Pv=(...t)=>t.filter((e,n,s)=>!!e&&e.trim()!==""&&s.indexOf(e)===n).join(" ").trim();/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var OT={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const MT=xi.forwardRef(({color:t="currentColor",size:e=24,strokeWidth:n=2,absoluteStrokeWidth:s,className:o="",children:l,iconNode:c,...f},p)=>xi.createElement("svg",{ref:p,...OT,width:e,height:e,stroke:t,strokeWidth:s?Number(n)*24/Number(e):n,className:Pv("lucide",o),...f},[...c.map(([g,y])=>xi.createElement(g,y)),...Array.isArray(l)?l:[l]]));/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x=(t,e)=>{const n=xi.forwardRef(({className:s,...o},l)=>xi.createElement(MT,{ref:l,iconNode:e,className:Pv(`lucide-${xT(t)}`,s),...o}));return n.displayName=`${t}`,n};/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rA=x("Activity",[["path",{d:"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",key:"169zse"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iA=x("Anchor",[["path",{d:"M12 22V8",key:"qkxhtm"}],["path",{d:"M5 12H2a10 10 0 0 0 20 0h-3",key:"1hv3nh"}],["circle",{cx:"12",cy:"5",r:"3",key:"rqqgnr"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sA=x("ArrowDown",[["path",{d:"M12 5v14",key:"s699le"}],["path",{d:"m19 12-7 7-7-7",key:"1idqje"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oA=x("ArrowUp",[["path",{d:"m5 12 7-7 7 7",key:"hav0vg"}],["path",{d:"M12 19V5",key:"x0mq9r"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const aA=x("BellOff",[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0",key:"vwvbt9"}],["path",{d:"M17 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 .258-1.742",key:"178tsu"}],["path",{d:"m2 2 20 20",key:"1ooewy"}],["path",{d:"M8.668 3.01A6 6 0 0 1 18 8c0 2.687.77 4.653 1.707 6.05",key:"1hqiys"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lA=x("Bell",[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0",key:"vwvbt9"}],["path",{d:"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",key:"11g9vi"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uA=x("BookOpen",[["path",{d:"M12 7v14",key:"1akyts"}],["path",{d:"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",key:"ruj8y"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cA=x("Bot",[["path",{d:"M12 8V4H8",key:"hb8ula"}],["rect",{width:"16",height:"12",x:"4",y:"8",rx:"2",key:"enze0r"}],["path",{d:"M2 14h2",key:"vft8re"}],["path",{d:"M20 14h2",key:"4cs60a"}],["path",{d:"M15 13v2",key:"1xurst"}],["path",{d:"M9 13v2",key:"rq6x2g"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dA=x("Box",[["path",{d:"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z",key:"hh9hay"}],["path",{d:"m3.3 7 8.7 5 8.7-5",key:"g66t2b"}],["path",{d:"M12 22V12",key:"d0xqtd"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hA=x("CalendarClock",[["path",{d:"M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5",key:"1osxxc"}],["path",{d:"M16 2v4",key:"4m81vk"}],["path",{d:"M8 2v4",key:"1cmpym"}],["path",{d:"M3 10h5",key:"r794hk"}],["path",{d:"M17.5 17.5 16 16.3V14",key:"akvzfd"}],["circle",{cx:"16",cy:"16",r:"6",key:"qoo3c4"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fA=x("Camera",[["path",{d:"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z",key:"1tc9qg"}],["circle",{cx:"12",cy:"13",r:"3",key:"1vg3eu"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pA=x("Check",[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mA=x("ChevronDown",[["path",{d:"m6 9 6 6 6-6",key:"qrunsl"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gA=x("ChevronLeft",[["path",{d:"m15 18-6-6 6-6",key:"1wnfg3"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _A=x("ChevronRight",[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yA=x("ChevronUp",[["path",{d:"m18 15-6-6-6 6",key:"153udz"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vA=x("CircleAlert",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12",key:"1pkeuh"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16",key:"4dfq90"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wA=x("CircleCheckBig",[["path",{d:"M21.801 10A10 10 0 1 1 17 3.335",key:"yps3ct"}],["path",{d:"m9 11 3 3L22 4",key:"1pflzl"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kA=x("CircleCheck",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const EA=x("CircleHelp",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3",key:"1u773s"}],["path",{d:"M12 17h.01",key:"p32p05"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const CA=x("ClipboardPaste",[["path",{d:"M15 2H9a1 1 0 0 0-1 1v2c0 .6.4 1 1 1h6c.6 0 1-.4 1-1V3c0-.6-.4-1-1-1Z",key:"1pp7kr"}],["path",{d:"M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2M16 4h2a2 2 0 0 1 2 2v2M11 14h10",key:"2ik1ml"}],["path",{d:"m17 10 4 4-4 4",key:"vp2hj1"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const SA=x("Clock",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["polyline",{points:"12 6 12 12 16 14",key:"68esgv"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const IA=x("CloudOff",[["path",{d:"m2 2 20 20",key:"1ooewy"}],["path",{d:"M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193",key:"yfwify"}],["path",{d:"M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07",key:"jlfiyv"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const TA=x("Construction",[["rect",{x:"2",y:"6",width:"20",height:"8",rx:"1",key:"1estib"}],["path",{d:"M17 14v7",key:"7m2elx"}],["path",{d:"M7 14v7",key:"1cm7wv"}],["path",{d:"M17 3v3",key:"1v4jwn"}],["path",{d:"M7 3v3",key:"7o6guu"}],["path",{d:"M10 14 2.3 6.3",key:"1023jk"}],["path",{d:"m14 6 7.7 7.7",key:"1s8pl2"}],["path",{d:"m8 6 8 8",key:"hl96qh"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const RA=x("Copy",[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2",key:"17jyea"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",key:"zix9uf"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const NA=x("Database",[["ellipse",{cx:"12",cy:"5",rx:"9",ry:"3",key:"msslwz"}],["path",{d:"M3 5V19A9 3 0 0 0 21 19V5",key:"1wlel7"}],["path",{d:"M3 12A9 3 0 0 0 21 12",key:"mv7ke4"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const PA=x("Dices",[["rect",{width:"12",height:"12",x:"2",y:"10",rx:"2",ry:"2",key:"6agr2n"}],["path",{d:"m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6",key:"1o487t"}],["path",{d:"M6 18h.01",key:"uhywen"}],["path",{d:"M10 14h.01",key:"ssrbsk"}],["path",{d:"M15 6h.01",key:"cblpky"}],["path",{d:"M18 9h.01",key:"2061c0"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const AA=x("DoorOpen",[["path",{d:"M13 4h3a2 2 0 0 1 2 2v14",key:"hrm0s9"}],["path",{d:"M2 20h3",key:"1gaodv"}],["path",{d:"M13 20h9",key:"s90cdi"}],["path",{d:"M10 12v.01",key:"vx6srw"}],["path",{d:"M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z",key:"199qr4"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xA=x("Download",[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"7 10 12 15 17 10",key:"2ggqvy"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3",key:"1vk2je"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const OA=x("EllipsisVertical",[["circle",{cx:"12",cy:"12",r:"1",key:"41hilf"}],["circle",{cx:"12",cy:"5",r:"1",key:"gxeob9"}],["circle",{cx:"12",cy:"19",r:"1",key:"lyex9k"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const MA=x("ExternalLink",[["path",{d:"M15 3h6v6",key:"1q9fwt"}],["path",{d:"M10 14 21 3",key:"gplh6r"}],["path",{d:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",key:"a6xqqp"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bA=x("EyeOff",[["path",{d:"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",key:"ct8e1f"}],["path",{d:"M14.084 14.158a3 3 0 0 1-4.242-4.242",key:"151rxh"}],["path",{d:"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",key:"13bj9a"}],["path",{d:"m2 2 20 20",key:"1ooewy"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const DA=x("Eye",[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",key:"1nclc0"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const LA=x("FileDown",[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",key:"1rqfz7"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4",key:"tnqrlb"}],["path",{d:"M12 18v-6",key:"17g6i2"}],["path",{d:"m9 15 3 3 3-3",key:"1npd3o"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const FA=x("FileSpreadsheet",[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",key:"1rqfz7"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4",key:"tnqrlb"}],["path",{d:"M8 13h2",key:"yr2amv"}],["path",{d:"M14 13h2",key:"un5t4a"}],["path",{d:"M8 17h2",key:"2yhykz"}],["path",{d:"M14 17h2",key:"10kma7"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const UA=x("FileText",[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",key:"1rqfz7"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4",key:"tnqrlb"}],["path",{d:"M10 9H8",key:"b1mrlr"}],["path",{d:"M16 13H8",key:"t4e002"}],["path",{d:"M16 17H8",key:"z1uh3a"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zA=x("FileWarning",[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",key:"1rqfz7"}],["path",{d:"M12 9v4",key:"juzpu7"}],["path",{d:"M12 17h.01",key:"p32p05"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const BA=x("FlaskConical",[["path",{d:"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2",key:"18mbvz"}],["path",{d:"M6.453 15h11.094",key:"3shlmq"}],["path",{d:"M8.5 2h7",key:"csnxdl"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jA=x("FolderOpen",[["path",{d:"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2",key:"usdka0"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const VA=x("Hand",[["path",{d:"M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2",key:"1fvzgz"}],["path",{d:"M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2",key:"1kc0my"}],["path",{d:"M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8",key:"10h0bg"}],["path",{d:"M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15",key:"1s1gnw"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const HA=x("Hash",[["line",{x1:"4",x2:"20",y1:"9",y2:"9",key:"4lhtct"}],["line",{x1:"4",x2:"20",y1:"15",y2:"15",key:"vyu0kd"}],["line",{x1:"10",x2:"8",y1:"3",y2:"21",key:"1ggp8o"}],["line",{x1:"16",x2:"14",y1:"3",y2:"21",key:"weycgp"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const WA=x("History",[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}],["path",{d:"M12 7v5l4 2",key:"1fdv2h"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $A=x("House",[["path",{d:"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8",key:"5wwlr5"}],["path",{d:"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",key:"1d0kgt"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qA=x("Info",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"M12 16v-4",key:"1dtifu"}],["path",{d:"M12 8h.01",key:"e9boi3"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const KA=x("Key",[["path",{d:"m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4",key:"g0fldk"}],["path",{d:"m21 2-9.6 9.6",key:"1j0ho8"}],["circle",{cx:"7.5",cy:"15.5",r:"5.5",key:"yqb3hr"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const GA=x("Languages",[["path",{d:"m5 8 6 6",key:"1wu5hv"}],["path",{d:"m4 14 6-6 2-3",key:"1k1g8d"}],["path",{d:"M2 5h12",key:"or177f"}],["path",{d:"M7 2h1",key:"1t2jsx"}],["path",{d:"m22 22-5-10-5 10",key:"don7ne"}],["path",{d:"M14 18h6",key:"1m8k6r"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const QA=x("Layers",[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",key:"zw3jo"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",key:"1wduqc"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",key:"kqbvx6"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const YA=x("LayoutGrid",[["rect",{width:"7",height:"7",x:"3",y:"3",rx:"1",key:"1g98yp"}],["rect",{width:"7",height:"7",x:"14",y:"3",rx:"1",key:"6d4xhi"}],["rect",{width:"7",height:"7",x:"14",y:"14",rx:"1",key:"nxv5o0"}],["rect",{width:"7",height:"7",x:"3",y:"14",rx:"1",key:"1bb6yr"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const XA=x("Library",[["path",{d:"m16 6 4 14",key:"ji33uf"}],["path",{d:"M12 6v14",key:"1n7gus"}],["path",{d:"M8 8v12",key:"1gg7y9"}],["path",{d:"M4 4v16",key:"6qkkli"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const JA=x("Link2",[["path",{d:"M9 17H7A5 5 0 0 1 7 7h2",key:"8i5ue5"}],["path",{d:"M15 7h2a5 5 0 1 1 0 10h-2",key:"1b9ql8"}],["line",{x1:"8",x2:"16",y1:"12",y2:"12",key:"1jonct"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ZA=x("LoaderCircle",[["path",{d:"M21 12a9 9 0 1 1-6.219-8.56",key:"13zald"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ex=x("Loader",[["path",{d:"M12 2v4",key:"3427ic"}],["path",{d:"m16.2 7.8 2.9-2.9",key:"r700ao"}],["path",{d:"M18 12h4",key:"wj9ykh"}],["path",{d:"m16.2 16.2 2.9 2.9",key:"1bxg5t"}],["path",{d:"M12 18v4",key:"jadmvz"}],["path",{d:"m4.9 19.1 2.9-2.9",key:"bwix9q"}],["path",{d:"M2 12h4",key:"j09sii"}],["path",{d:"m4.9 4.9 2.9 2.9",key:"giyufr"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tx=x("LockOpen",[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2",key:"1w4ew1"}],["path",{d:"M7 11V7a5 5 0 0 1 9.9-1",key:"1mm8w8"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nx=x("Lock",[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2",key:"1w4ew1"}],["path",{d:"M7 11V7a5 5 0 0 1 10 0v4",key:"fwvmzm"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rx=x("LogIn",[["path",{d:"M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4",key:"u53s6r"}],["polyline",{points:"10 17 15 12 10 7",key:"1ail0h"}],["line",{x1:"15",x2:"3",y1:"12",y2:"12",key:"v6grx8"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ix=x("LogOut",[["path",{d:"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",key:"1uf3rs"}],["polyline",{points:"16 17 21 12 16 7",key:"1gabdz"}],["line",{x1:"21",x2:"9",y1:"12",y2:"12",key:"1uyos4"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sx=x("MapPin",[["path",{d:"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0",key:"1r0f0z"}],["circle",{cx:"12",cy:"10",r:"3",key:"ilqhr7"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ox=x("MessageCircle",[["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22Z",key:"vv11sd"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ax=x("MessageSquareReply",[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",key:"1lielz"}],["path",{d:"m10 7-3 3 3 3",key:"1eugdv"}],["path",{d:"M17 13v-1a2 2 0 0 0-2-2H7",key:"ernfh3"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lx=x("MicOff",[["line",{x1:"2",x2:"22",y1:"2",y2:"22",key:"a6p6uj"}],["path",{d:"M18.89 13.23A7.12 7.12 0 0 0 19 12v-2",key:"80xlxr"}],["path",{d:"M5 10v2a7 7 0 0 0 12 5",key:"p2k8kg"}],["path",{d:"M15 9.34V5a3 3 0 0 0-5.68-1.33",key:"1gzdoj"}],["path",{d:"M9 9v3a3 3 0 0 0 5.12 2.12",key:"r2i35w"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22",key:"x3vr5v"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ux=x("Mic",[["path",{d:"M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z",key:"131961"}],["path",{d:"M19 10v2a7 7 0 0 1-14 0v-2",key:"1vc78b"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22",key:"x3vr5v"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cx=x("NotebookPen",[["path",{d:"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4",key:"re6nr2"}],["path",{d:"M2 6h4",key:"aawbzj"}],["path",{d:"M2 10h4",key:"l0bgd4"}],["path",{d:"M2 14h4",key:"1gsvsf"}],["path",{d:"M2 18h4",key:"1bu2t1"}],["path",{d:"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z",key:"pqwjuv"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dx=x("OctagonAlert",[["path",{d:"M12 16h.01",key:"1drbdi"}],["path",{d:"M12 8v4",key:"1got3b"}],["path",{d:"M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z",key:"1fd625"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hx=x("Package",[["path",{d:"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z",key:"1a0edw"}],["path",{d:"M12 22V12",key:"d0xqtd"}],["path",{d:"m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7",key:"yx3hmr"}],["path",{d:"m7.5 4.27 9 5.15",key:"1c824w"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fx=x("Pause",[["rect",{x:"14",y:"4",width:"4",height:"16",rx:"1",key:"zuxfzm"}],["rect",{x:"6",y:"4",width:"4",height:"16",rx:"1",key:"1okwgv"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const px=x("PenLine",[["path",{d:"M12 20h9",key:"t2du7b"}],["path",{d:"M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z",key:"1ykcvy"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mx=x("Pencil",[["path",{d:"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",key:"1a8usu"}],["path",{d:"m15 5 4 4",key:"1mk7zo"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gx=x("Phone",[["path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z",key:"foiqr5"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _x=x("Play",[["polygon",{points:"6 3 20 12 6 21 6 3",key:"1oa8hb"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yx=x("Plus",[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vx=x("Printer",[["path",{d:"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2",key:"143wyd"}],["path",{d:"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6",key:"1itne7"}],["rect",{x:"6",y:"14",width:"12",height:"8",rx:"1",key:"1ue0tg"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wx=x("QrCode",[["rect",{width:"5",height:"5",x:"3",y:"3",rx:"1",key:"1tu5fj"}],["rect",{width:"5",height:"5",x:"16",y:"3",rx:"1",key:"1v8r4q"}],["rect",{width:"5",height:"5",x:"3",y:"16",rx:"1",key:"1x03jg"}],["path",{d:"M21 16h-3a2 2 0 0 0-2 2v3",key:"177gqh"}],["path",{d:"M21 21v.01",key:"ents32"}],["path",{d:"M12 7v3a2 2 0 0 1-2 2H7",key:"8crl2c"}],["path",{d:"M3 12h.01",key:"nlz23k"}],["path",{d:"M12 3h.01",key:"n36tog"}],["path",{d:"M12 16v.01",key:"133mhm"}],["path",{d:"M16 12h1",key:"1slzba"}],["path",{d:"M21 12v.01",key:"1lwtk9"}],["path",{d:"M12 21v-1",key:"1880an"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kx=x("RefreshCw",[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",key:"v9h5vc"}],["path",{d:"M21 3v5h-5",key:"1q7to0"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",key:"3uifl3"}],["path",{d:"M8 16H3v5",key:"1cv678"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ex=x("RotateCcw",[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cx=x("Save",[["path",{d:"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",key:"1c8476"}],["path",{d:"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7",key:"1ydtos"}],["path",{d:"M7 3v4a1 1 0 0 0 1 1h7",key:"t51u73"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sx=x("Search",[["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}],["path",{d:"m21 21-4.3-4.3",key:"1qie3q"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ix=x("SendHorizontal",[["path",{d:"M3.714 3.048a.498.498 0 0 0-.683.627l2.843 7.627a2 2 0 0 1 0 1.396l-2.842 7.627a.498.498 0 0 0 .682.627l18-8.5a.5.5 0 0 0 0-.904z",key:"117uat"}],["path",{d:"M6 12h16",key:"s4cdu5"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tx=x("Send",[["path",{d:"M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",key:"1ffxy3"}],["path",{d:"m21.854 2.147-10.94 10.939",key:"12cjpa"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rx=x("ShieldCheck",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nx=x("Shield",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Px=x("Ship",[["path",{d:"M12 10.189V14",key:"1p8cqu"}],["path",{d:"M12 2v3",key:"qbqxhf"}],["path",{d:"M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6",key:"qpkstq"}],["path",{d:"M19.38 20A11.6 11.6 0 0 0 21 14l-8.188-3.639a2 2 0 0 0-1.624 0L3 14a11.6 11.6 0 0 0 2.81 7.76",key:"7tigtc"}],["path",{d:"M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1",key:"1924j5"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ax=x("Snowflake",[["path",{d:"m10 20-1.25-2.5L6 18",key:"18frcb"}],["path",{d:"M10 4 8.75 6.5 6 6",key:"7mghy3"}],["path",{d:"m14 20 1.25-2.5L18 18",key:"1chtki"}],["path",{d:"m14 4 1.25 2.5L18 6",key:"1b4wsy"}],["path",{d:"m17 21-3-6h-4",key:"15hhxa"}],["path",{d:"m17 3-3 6 1.5 3",key:"11697g"}],["path",{d:"M2 12h6.5L10 9",key:"kv9z4n"}],["path",{d:"m20 10-1.5 2 1.5 2",key:"1swlpi"}],["path",{d:"M22 12h-6.5L14 15",key:"1mxi28"}],["path",{d:"m4 10 1.5 2L4 14",key:"k9enpj"}],["path",{d:"m7 21 3-6-1.5-3",key:"j8hb9u"}],["path",{d:"m7 3 3 6h4",key:"1otusx"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xx=x("Sparkles",[["path",{d:"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",key:"4pj2yx"}],["path",{d:"M20 3v4",key:"1olli1"}],["path",{d:"M22 5h-4",key:"1gvqau"}],["path",{d:"M4 17v2",key:"vumght"}],["path",{d:"M5 18H3",key:"zchphs"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ox=x("Star",[["path",{d:"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z",key:"r04s7s"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mx=x("StickyNote",[["path",{d:"M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z",key:"qazsjp"}],["path",{d:"M15 3v4a2 2 0 0 0 2 2h4",key:"40519r"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bx=x("Sun",[["circle",{cx:"12",cy:"12",r:"4",key:"4exip2"}],["path",{d:"M12 2v2",key:"tus03m"}],["path",{d:"M12 20v2",key:"1lh1kg"}],["path",{d:"m4.93 4.93 1.41 1.41",key:"149t6j"}],["path",{d:"m17.66 17.66 1.41 1.41",key:"ptbguv"}],["path",{d:"M2 12h2",key:"1t8f8n"}],["path",{d:"M20 12h2",key:"1q8mjw"}],["path",{d:"m6.34 17.66-1.41 1.41",key:"1m8zz5"}],["path",{d:"m19.07 4.93-1.41 1.41",key:"1shlcs"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dx=x("Thermometer",[["path",{d:"M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z",key:"17jzev"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lx=x("Trash2",[["path",{d:"M3 6h18",key:"d0wm0j"}],["path",{d:"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6",key:"4alrt4"}],["path",{d:"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2",key:"v07s0e"}],["line",{x1:"10",x2:"10",y1:"11",y2:"17",key:"1uufr5"}],["line",{x1:"14",x2:"14",y1:"11",y2:"17",key:"xtxkd"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fx=x("TriangleAlert",[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",key:"wmoenq"}],["path",{d:"M12 9v4",key:"juzpu7"}],["path",{d:"M12 17h.01",key:"p32p05"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ux=x("Truck",[["path",{d:"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2",key:"wrbu53"}],["path",{d:"M15 18H9",key:"1lyqi6"}],["path",{d:"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14",key:"lysw3i"}],["circle",{cx:"17",cy:"18",r:"2",key:"332jqn"}],["circle",{cx:"7",cy:"18",r:"2",key:"19iecd"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zx=x("Type",[["polyline",{points:"4 7 4 4 20 4 20 7",key:"1nosan"}],["line",{x1:"9",x2:"15",y1:"20",y2:"20",key:"swin9y"}],["line",{x1:"12",x2:"12",y1:"4",y2:"20",key:"1tx1rr"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bx=x("Undo2",[["path",{d:"M9 14 4 9l5-5",key:"102s5s"}],["path",{d:"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11",key:"f3b9sd"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jx=x("Upload",[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"17 8 12 3 7 8",key:"t8dd8p"}],["line",{x1:"12",x2:"12",y1:"3",y2:"15",key:"widbto"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vx=x("UserPlus",[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",key:"1yyitq"}],["circle",{cx:"9",cy:"7",r:"4",key:"nufk8"}],["line",{x1:"19",x2:"19",y1:"8",y2:"14",key:"1bvyxn"}],["line",{x1:"22",x2:"16",y1:"11",y2:"11",key:"1shjgl"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hx=x("Users",[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",key:"1yyitq"}],["circle",{cx:"9",cy:"7",r:"4",key:"nufk8"}],["path",{d:"M22 21v-2a4 4 0 0 0-3-3.87",key:"kshegd"}],["path",{d:"M16 3.13a4 4 0 0 1 0 7.75",key:"1da9ce"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wx=x("Volume2",[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",key:"uqj9uw"}],["path",{d:"M16 9a5 5 0 0 1 0 6",key:"1q6k2b"}],["path",{d:"M19.364 18.364a9 9 0 0 0 0-12.728",key:"ijwkga"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $x=x("VolumeX",[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",key:"uqj9uw"}],["line",{x1:"22",x2:"16",y1:"9",y2:"15",key:"1ewh16"}],["line",{x1:"16",x2:"22",y1:"9",y2:"15",key:"5ykzw1"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qx=x("Wrench",[["path",{d:"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z",key:"cbrjhi"}]]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kx=x("X",[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]);var Gx=R_();function Uh(t,e){var n={};for(var s in t)Object.prototype.hasOwnProperty.call(t,s)&&e.indexOf(s)<0&&(n[s]=t[s]);if(t!=null&&typeof Object.getOwnPropertySymbols=="function")for(var o=0,s=Object.getOwnPropertySymbols(t);o<s.length;o++)e.indexOf(s[o])<0&&Object.prototype.propertyIsEnumerable.call(t,s[o])&&(n[s[o]]=t[s[o]]);return n}function Av(){return{"dependent-sdk-initialized-before-auth":"Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK."}}const bT=Av,xv=new Zr("auth","Firebase",Av());/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ll=new $d("@firebase/auth");function DT(t,...e){ll.logLevel<=ge.WARN&&ll.warn(`Auth (${ei}): ${t}`,...e)}function Ba(t,...e){ll.logLevel<=ge.ERROR&&ll.error(`Auth (${ei}): ${t}`,...e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function yn(t,...e){throw Bh(t,...e)}function nn(t,...e){return Bh(t,...e)}function zh(t,e,n){const s=Object.assign(Object.assign({},bT()),{[e]:n});return new Zr("auth","Firebase",s).create(e,{appName:t.name})}function Mn(t){return zh(t,"operation-not-supported-in-this-environment","Operations that alter the current user are not supported in conjunction with FirebaseServerApp")}function Ul(t,e,n){const s=n;if(!(e instanceof s))throw s.name!==e.constructor.name&&yn(t,"argument-error"),zh(t,"argument-error",`Type of ${e.constructor.name} does not match expected instance.Did you pass a reference from a different Auth SDK?`)}function Bh(t,...e){if(typeof t!="string"){const n=e[0],s=[...e.slice(1)];return s[0]&&(s[0].appName=t.name),t._errorFactory.create(n,...s)}return xv.create(t,...e)}function Y(t,e,...n){if(!t)throw Bh(e,...n)}function An(t){const e="INTERNAL ASSERTION FAILED: "+t;throw Ba(e),new Error(e)}function Ln(t,e){t||An(e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Fd(){var t;return typeof self<"u"&&((t=self.location)===null||t===void 0?void 0:t.href)||""}function LT(){return n_()==="http:"||n_()==="https:"}function n_(){var t;return typeof self<"u"&&((t=self.location)===null||t===void 0?void 0:t.protocol)||null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function FT(){return typeof navigator<"u"&&navigator&&"onLine"in navigator&&typeof navigator.onLine=="boolean"&&(LT()||Jw()||"connection"in navigator)?navigator.onLine:!0}function UT(){if(typeof navigator>"u")return null;const t=navigator;return t.languages&&t.languages[0]||t.language||null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class wo{constructor(e,n){this.shortDelay=e,this.longDelay=n,Ln(n>e,"Short delay should be less than long delay!"),this.isMobile=Wd()||F_()}get(){return FT()?this.isMobile?this.longDelay:this.shortDelay:Math.min(5e3,this.shortDelay)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function jh(t,e){Ln(t.emulator,"Emulator should always be set here");const{url:n}=t.emulator;return e?`${n}${e.startsWith("/")?e.slice(1):e}`:n}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ov{static initialize(e,n,s){this.fetchImpl=e,n&&(this.headersImpl=n),s&&(this.responseImpl=s)}static fetch(){if(this.fetchImpl)return this.fetchImpl;if(typeof self<"u"&&"fetch"in self)return self.fetch;if(typeof globalThis<"u"&&globalThis.fetch)return globalThis.fetch;if(typeof fetch<"u")return fetch;An("Could not find fetch implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static headers(){if(this.headersImpl)return this.headersImpl;if(typeof self<"u"&&"Headers"in self)return self.Headers;if(typeof globalThis<"u"&&globalThis.Headers)return globalThis.Headers;if(typeof Headers<"u")return Headers;An("Could not find Headers implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static response(){if(this.responseImpl)return this.responseImpl;if(typeof self<"u"&&"Response"in self)return self.Response;if(typeof globalThis<"u"&&globalThis.Response)return globalThis.Response;if(typeof Response<"u")return Response;An("Could not find Response implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const zT={CREDENTIAL_MISMATCH:"custom-token-mismatch",MISSING_CUSTOM_TOKEN:"internal-error",INVALID_IDENTIFIER:"invalid-email",MISSING_CONTINUE_URI:"internal-error",INVALID_PASSWORD:"wrong-password",MISSING_PASSWORD:"missing-password",INVALID_LOGIN_CREDENTIALS:"invalid-credential",EMAIL_EXISTS:"email-already-in-use",PASSWORD_LOGIN_DISABLED:"operation-not-allowed",INVALID_IDP_RESPONSE:"invalid-credential",INVALID_PENDING_TOKEN:"invalid-credential",FEDERATED_USER_ID_ALREADY_LINKED:"credential-already-in-use",MISSING_REQ_TYPE:"internal-error",EMAIL_NOT_FOUND:"user-not-found",RESET_PASSWORD_EXCEED_LIMIT:"too-many-requests",EXPIRED_OOB_CODE:"expired-action-code",INVALID_OOB_CODE:"invalid-action-code",MISSING_OOB_CODE:"internal-error",CREDENTIAL_TOO_OLD_LOGIN_AGAIN:"requires-recent-login",INVALID_ID_TOKEN:"invalid-user-token",TOKEN_EXPIRED:"user-token-expired",USER_NOT_FOUND:"user-token-expired",TOO_MANY_ATTEMPTS_TRY_LATER:"too-many-requests",PASSWORD_DOES_NOT_MEET_REQUIREMENTS:"password-does-not-meet-requirements",INVALID_CODE:"invalid-verification-code",INVALID_SESSION_INFO:"invalid-verification-id",INVALID_TEMPORARY_PROOF:"invalid-credential",MISSING_SESSION_INFO:"missing-verification-id",SESSION_EXPIRED:"code-expired",MISSING_ANDROID_PACKAGE_NAME:"missing-android-pkg-name",UNAUTHORIZED_DOMAIN:"unauthorized-continue-uri",INVALID_OAUTH_CLIENT_ID:"invalid-oauth-client-id",ADMIN_ONLY_OPERATION:"admin-restricted-operation",INVALID_MFA_PENDING_CREDENTIAL:"invalid-multi-factor-session",MFA_ENROLLMENT_NOT_FOUND:"multi-factor-info-not-found",MISSING_MFA_ENROLLMENT_ID:"missing-multi-factor-info",MISSING_MFA_PENDING_CREDENTIAL:"missing-multi-factor-session",SECOND_FACTOR_EXISTS:"second-factor-already-in-use",SECOND_FACTOR_LIMIT_EXCEEDED:"maximum-second-factor-count-exceeded",BLOCKING_FUNCTION_ERROR_RESPONSE:"internal-error",RECAPTCHA_NOT_ENABLED:"recaptcha-not-enabled",MISSING_RECAPTCHA_TOKEN:"missing-recaptcha-token",INVALID_RECAPTCHA_TOKEN:"invalid-recaptcha-token",INVALID_RECAPTCHA_ACTION:"invalid-recaptcha-action",MISSING_CLIENT_TYPE:"missing-client-type",MISSING_RECAPTCHA_VERSION:"missing-recaptcha-version",INVALID_RECAPTCHA_VERSION:"invalid-recaptcha-version",INVALID_REQ_TYPE:"invalid-req-type"};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const BT=["/v1/accounts:signInWithCustomToken","/v1/accounts:signInWithEmailLink","/v1/accounts:signInWithIdp","/v1/accounts:signInWithPassword","/v1/accounts:signInWithPhoneNumber","/v1/token"],jT=new wo(3e4,6e4);function zl(t,e){return t.tenantId&&!e.tenantId?Object.assign(Object.assign({},e),{tenantId:t.tenantId}):e}async function Qi(t,e,n,s,o={}){return Mv(t,o,async()=>{let l={},c={};s&&(e==="GET"?c=s:l={body:JSON.stringify(s)});const f=Hi(Object.assign({key:t.config.apiKey},c)).slice(1),p=await t._getAdditionalHeaders();p["Content-Type"]="application/json",t.languageCode&&(p["X-Firebase-Locale"]=t.languageCode);const g=Object.assign({method:e,headers:p},l);return Xw()||(g.referrerPolicy="no-referrer"),t.emulatorConfig&&Jr(t.emulatorConfig.host)&&(g.credentials="include"),Ov.fetch()(await Dv(t,t.config.apiHost,n,f),g)})}async function Mv(t,e,n){t._canInitEmulator=!1;const s=Object.assign(Object.assign({},zT),e);try{const o=new VT(t),l=await Promise.race([n(),o.promise]);o.clearNetworkTimeout();const c=await l.json();if("needConfirmation"in c)throw za(t,"account-exists-with-different-credential",c);if(l.ok&&!("errorMessage"in c))return c;{const f=l.ok?c.errorMessage:c.error.message,[p,g]=f.split(" : ");if(p==="FEDERATED_USER_ID_ALREADY_LINKED")throw za(t,"credential-already-in-use",c);if(p==="EMAIL_EXISTS")throw za(t,"email-already-in-use",c);if(p==="USER_DISABLED")throw za(t,"user-disabled",c);const y=s[p]||p.toLowerCase().replace(/[_\s]+/g,"-");if(g)throw zh(t,y,g);yn(t,y)}}catch(o){if(o instanceof vn)throw o;yn(t,"network-request-failed",{message:String(o)})}}async function bv(t,e,n,s,o={}){const l=await Qi(t,e,n,s,o);return"mfaPendingCredential"in l&&yn(t,"multi-factor-auth-required",{_serverResponse:l}),l}async function Dv(t,e,n,s){const o=`${e}${n}?${s}`,l=t,c=l.config.emulator?jh(t.config,o):`${t.config.apiScheme}://${o}`;return BT.includes(n)&&(await l._persistenceManagerAvailable,l._getPersistenceType()==="COOKIE")?l._getPersistence()._getFinalTarget(c).toString():c}class VT{clearNetworkTimeout(){clearTimeout(this.timer)}constructor(e){this.auth=e,this.timer=null,this.promise=new Promise((n,s)=>{this.timer=setTimeout(()=>s(nn(this.auth,"network-request-failed")),jT.get())})}}function za(t,e,n){const s={appName:t.name};n.email&&(s.email=n.email),n.phoneNumber&&(s.phoneNumber=n.phoneNumber);const o=nn(t,e,s);return o.customData._tokenResponse=n,o}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function HT(t,e){return Qi(t,"POST","/v1/accounts:delete",e)}async function ul(t,e){return Qi(t,"POST","/v1/accounts:lookup",e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Gs(t){if(t)try{const e=new Date(Number(t));if(!isNaN(e.getTime()))return e.toUTCString()}catch{}}async function WT(t,e=!1){const n=de(t),s=await n.getIdToken(e),o=Vh(s);Y(o&&o.exp&&o.auth_time&&o.iat,n.auth,"internal-error");const l=typeof o.firebase=="object"?o.firebase:void 0,c=l==null?void 0:l.sign_in_provider;return{claims:o,token:s,authTime:Gs(id(o.auth_time)),issuedAtTime:Gs(id(o.iat)),expirationTime:Gs(id(o.exp)),signInProvider:c||null,signInSecondFactor:(l==null?void 0:l.sign_in_second_factor)||null}}function id(t){return Number(t)*1e3}function Vh(t){const[e,n,s]=t.split(".");if(e===void 0||n===void 0||s===void 0)return Ba("JWT malformed, contained fewer than 3 sections"),null;try{const o=$a(n);return o?JSON.parse(o):(Ba("Failed to decode base64 JWT payload"),null)}catch(o){return Ba("Caught error parsing JWT payload as JSON",o==null?void 0:o.toString()),null}}function r_(t){const e=Vh(t);return Y(e,"internal-error"),Y(typeof e.exp<"u","internal-error"),Y(typeof e.iat<"u","internal-error"),Number(e.exp)-Number(e.iat)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function so(t,e,n=!1){if(n)return e;try{return await e}catch(s){throw s instanceof vn&&$T(s)&&t.auth.currentUser===t&&await t.auth.signOut(),s}}function $T({code:t}){return t==="auth/user-disabled"||t==="auth/user-token-expired"}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class qT{constructor(e){this.user=e,this.isRunning=!1,this.timerId=null,this.errorBackoff=3e4}_start(){this.isRunning||(this.isRunning=!0,this.schedule())}_stop(){this.isRunning&&(this.isRunning=!1,this.timerId!==null&&clearTimeout(this.timerId))}getInterval(e){var n;if(e){const s=this.errorBackoff;return this.errorBackoff=Math.min(this.errorBackoff*2,96e4),s}else{this.errorBackoff=3e4;const o=((n=this.user.stsTokenManager.expirationTime)!==null&&n!==void 0?n:0)-Date.now()-3e5;return Math.max(0,o)}}schedule(e=!1){if(!this.isRunning)return;const n=this.getInterval(e);this.timerId=setTimeout(async()=>{await this.iteration()},n)}async iteration(){try{await this.user.getIdToken(!0)}catch(e){(e==null?void 0:e.code)==="auth/network-request-failed"&&this.schedule(!0);return}this.schedule()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ud{constructor(e,n){this.createdAt=e,this.lastLoginAt=n,this._initializeTime()}_initializeTime(){this.lastSignInTime=Gs(this.lastLoginAt),this.creationTime=Gs(this.createdAt)}_copy(e){this.createdAt=e.createdAt,this.lastLoginAt=e.lastLoginAt,this._initializeTime()}toJSON(){return{createdAt:this.createdAt,lastLoginAt:this.lastLoginAt}}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function oo(t){var e;const n=t.auth,s=await t.getIdToken(),o=await so(t,ul(n,{idToken:s}));Y(o==null?void 0:o.users.length,n,"internal-error");const l=o.users[0];t._notifyReloadListener(l);const c=!((e=l.providerUserInfo)===null||e===void 0)&&e.length?Lv(l.providerUserInfo):[],f=GT(t.providerData,c),p=t.isAnonymous,g=!(t.email&&l.passwordHash)&&!(f!=null&&f.length),y=p?g:!1,v={uid:l.localId,displayName:l.displayName||null,photoURL:l.photoUrl||null,email:l.email||null,emailVerified:l.emailVerified||!1,phoneNumber:l.phoneNumber||null,tenantId:l.tenantId||null,providerData:f,metadata:new Ud(l.createdAt,l.lastLoginAt),isAnonymous:y};Object.assign(t,v)}async function KT(t){const e=de(t);await oo(e),await e.auth._persistUserIfCurrent(e),e.auth._notifyListenersIfCurrent(e)}function GT(t,e){return[...t.filter(s=>!e.some(o=>o.providerId===s.providerId)),...e]}function Lv(t){return t.map(e=>{var{providerId:n}=e,s=Uh(e,["providerId"]);return{providerId:n,uid:s.rawId||"",displayName:s.displayName||null,email:s.email||null,phoneNumber:s.phoneNumber||null,photoURL:s.photoUrl||null}})}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function QT(t,e){const n=await Mv(t,{},async()=>{const s=Hi({grant_type:"refresh_token",refresh_token:e}).slice(1),{tokenApiHost:o,apiKey:l}=t.config,c=await Dv(t,o,"/v1/token",`key=${l}`),f=await t._getAdditionalHeaders();f["Content-Type"]="application/x-www-form-urlencoded";const p={method:"POST",headers:f,body:s};return t.emulatorConfig&&Jr(t.emulatorConfig.host)&&(p.credentials="include"),Ov.fetch()(c,p)});return{accessToken:n.access_token,expiresIn:n.expires_in,refreshToken:n.refresh_token}}async function YT(t,e){return Qi(t,"POST","/v2/accounts:revokeToken",zl(t,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class bi{constructor(){this.refreshToken=null,this.accessToken=null,this.expirationTime=null}get isExpired(){return!this.expirationTime||Date.now()>this.expirationTime-3e4}updateFromServerResponse(e){Y(e.idToken,"internal-error"),Y(typeof e.idToken<"u","internal-error"),Y(typeof e.refreshToken<"u","internal-error");const n="expiresIn"in e&&typeof e.expiresIn<"u"?Number(e.expiresIn):r_(e.idToken);this.updateTokensAndExpiration(e.idToken,e.refreshToken,n)}updateFromIdToken(e){Y(e.length!==0,"internal-error");const n=r_(e);this.updateTokensAndExpiration(e,null,n)}async getToken(e,n=!1){return!n&&this.accessToken&&!this.isExpired?this.accessToken:(Y(this.refreshToken,e,"user-token-expired"),this.refreshToken?(await this.refresh(e,this.refreshToken),this.accessToken):null)}clearRefreshToken(){this.refreshToken=null}async refresh(e,n){const{accessToken:s,refreshToken:o,expiresIn:l}=await QT(e,n);this.updateTokensAndExpiration(s,o,Number(l))}updateTokensAndExpiration(e,n,s){this.refreshToken=n||null,this.accessToken=e||null,this.expirationTime=Date.now()+s*1e3}static fromJSON(e,n){const{refreshToken:s,accessToken:o,expirationTime:l}=n,c=new bi;return s&&(Y(typeof s=="string","internal-error",{appName:e}),c.refreshToken=s),o&&(Y(typeof o=="string","internal-error",{appName:e}),c.accessToken=o),l&&(Y(typeof l=="number","internal-error",{appName:e}),c.expirationTime=l),c}toJSON(){return{refreshToken:this.refreshToken,accessToken:this.accessToken,expirationTime:this.expirationTime}}_assign(e){this.accessToken=e.accessToken,this.refreshToken=e.refreshToken,this.expirationTime=e.expirationTime}_clone(){return Object.assign(new bi,this.toJSON())}_performRefresh(){return An("not implemented")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function nr(t,e){Y(typeof t=="string"||typeof t>"u","internal-error",{appName:e})}class en{constructor(e){var{uid:n,auth:s,stsTokenManager:o}=e,l=Uh(e,["uid","auth","stsTokenManager"]);this.providerId="firebase",this.proactiveRefresh=new qT(this),this.reloadUserInfo=null,this.reloadListener=null,this.uid=n,this.auth=s,this.stsTokenManager=o,this.accessToken=o.accessToken,this.displayName=l.displayName||null,this.email=l.email||null,this.emailVerified=l.emailVerified||!1,this.phoneNumber=l.phoneNumber||null,this.photoURL=l.photoURL||null,this.isAnonymous=l.isAnonymous||!1,this.tenantId=l.tenantId||null,this.providerData=l.providerData?[...l.providerData]:[],this.metadata=new Ud(l.createdAt||void 0,l.lastLoginAt||void 0)}async getIdToken(e){const n=await so(this,this.stsTokenManager.getToken(this.auth,e));return Y(n,this.auth,"internal-error"),this.accessToken!==n&&(this.accessToken=n,await this.auth._persistUserIfCurrent(this),this.auth._notifyListenersIfCurrent(this)),n}getIdTokenResult(e){return WT(this,e)}reload(){return KT(this)}_assign(e){this!==e&&(Y(this.uid===e.uid,this.auth,"internal-error"),this.displayName=e.displayName,this.photoURL=e.photoURL,this.email=e.email,this.emailVerified=e.emailVerified,this.phoneNumber=e.phoneNumber,this.isAnonymous=e.isAnonymous,this.tenantId=e.tenantId,this.providerData=e.providerData.map(n=>Object.assign({},n)),this.metadata._copy(e.metadata),this.stsTokenManager._assign(e.stsTokenManager))}_clone(e){const n=new en(Object.assign(Object.assign({},this),{auth:e,stsTokenManager:this.stsTokenManager._clone()}));return n.metadata._copy(this.metadata),n}_onReload(e){Y(!this.reloadListener,this.auth,"internal-error"),this.reloadListener=e,this.reloadUserInfo&&(this._notifyReloadListener(this.reloadUserInfo),this.reloadUserInfo=null)}_notifyReloadListener(e){this.reloadListener?this.reloadListener(e):this.reloadUserInfo=e}_startProactiveRefresh(){this.proactiveRefresh._start()}_stopProactiveRefresh(){this.proactiveRefresh._stop()}async _updateTokensIfNecessary(e,n=!1){let s=!1;e.idToken&&e.idToken!==this.stsTokenManager.accessToken&&(this.stsTokenManager.updateFromServerResponse(e),s=!0),n&&await oo(this),await this.auth._persistUserIfCurrent(this),s&&this.auth._notifyListenersIfCurrent(this)}async delete(){if(yt(this.auth.app))return Promise.reject(Mn(this.auth));const e=await this.getIdToken();return await so(this,HT(this.auth,{idToken:e})),this.stsTokenManager.clearRefreshToken(),this.auth.signOut()}toJSON(){return Object.assign(Object.assign({uid:this.uid,email:this.email||void 0,emailVerified:this.emailVerified,displayName:this.displayName||void 0,isAnonymous:this.isAnonymous,photoURL:this.photoURL||void 0,phoneNumber:this.phoneNumber||void 0,tenantId:this.tenantId||void 0,providerData:this.providerData.map(e=>Object.assign({},e)),stsTokenManager:this.stsTokenManager.toJSON(),_redirectEventId:this._redirectEventId},this.metadata.toJSON()),{apiKey:this.auth.config.apiKey,appName:this.auth.name})}get refreshToken(){return this.stsTokenManager.refreshToken||""}static _fromJSON(e,n){var s,o,l,c,f,p,g,y;const v=(s=n.displayName)!==null&&s!==void 0?s:void 0,w=(o=n.email)!==null&&o!==void 0?o:void 0,R=(l=n.phoneNumber)!==null&&l!==void 0?l:void 0,D=(c=n.photoURL)!==null&&c!==void 0?c:void 0,U=(f=n.tenantId)!==null&&f!==void 0?f:void 0,z=(p=n._redirectEventId)!==null&&p!==void 0?p:void 0,fe=(g=n.createdAt)!==null&&g!==void 0?g:void 0,ce=(y=n.lastLoginAt)!==null&&y!==void 0?y:void 0,{uid:ie,emailVerified:ee,isAnonymous:Ue,providerData:Re,stsTokenManager:ze}=n;Y(ie&&ze,e,"internal-error");const He=bi.fromJSON(this.name,ze);Y(typeof ie=="string",e,"internal-error"),nr(v,e.name),nr(w,e.name),Y(typeof ee=="boolean",e,"internal-error"),Y(typeof Ue=="boolean",e,"internal-error"),nr(R,e.name),nr(D,e.name),nr(U,e.name),nr(z,e.name),nr(fe,e.name),nr(ce,e.name);const xt=new en({uid:ie,auth:e,email:w,emailVerified:ee,displayName:v,isAnonymous:Ue,photoURL:D,phoneNumber:R,tenantId:U,stsTokenManager:He,createdAt:fe,lastLoginAt:ce});return Re&&Array.isArray(Re)&&(xt.providerData=Re.map(Ht=>Object.assign({},Ht))),z&&(xt._redirectEventId=z),xt}static async _fromIdTokenResponse(e,n,s=!1){const o=new bi;o.updateFromServerResponse(n);const l=new en({uid:n.localId,auth:e,stsTokenManager:o,isAnonymous:s});return await oo(l),l}static async _fromGetAccountInfoResponse(e,n,s){const o=n.users[0];Y(o.localId!==void 0,"internal-error");const l=o.providerUserInfo!==void 0?Lv(o.providerUserInfo):[],c=!(o.email&&o.passwordHash)&&!(l!=null&&l.length),f=new bi;f.updateFromIdToken(s);const p=new en({uid:o.localId,auth:e,stsTokenManager:f,isAnonymous:c}),g={uid:o.localId,displayName:o.displayName||null,photoURL:o.photoUrl||null,email:o.email||null,emailVerified:o.emailVerified||!1,phoneNumber:o.phoneNumber||null,tenantId:o.tenantId||null,providerData:l,metadata:new Ud(o.createdAt,o.lastLoginAt),isAnonymous:!(o.email&&o.passwordHash)&&!(l!=null&&l.length)};return Object.assign(p,g),p}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const i_=new Map;function xn(t){Ln(t instanceof Function,"Expected a class definition");let e=i_.get(t);return e?(Ln(e instanceof t,"Instance stored in cache mismatched with class"),e):(e=new t,i_.set(t,e),e)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Fv{constructor(){this.type="NONE",this.storage={}}async _isAvailable(){return!0}async _set(e,n){this.storage[e]=n}async _get(e){const n=this.storage[e];return n===void 0?null:n}async _remove(e){delete this.storage[e]}_addListener(e,n){}_removeListener(e,n){}}Fv.type="NONE";const s_=Fv;/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ja(t,e,n){return`firebase:${t}:${e}:${n}`}class Di{constructor(e,n,s){this.persistence=e,this.auth=n,this.userKey=s;const{config:o,name:l}=this.auth;this.fullUserKey=ja(this.userKey,o.apiKey,l),this.fullPersistenceKey=ja("persistence",o.apiKey,l),this.boundEventHandler=n._onStorageEvent.bind(n),this.persistence._addListener(this.fullUserKey,this.boundEventHandler)}setCurrentUser(e){return this.persistence._set(this.fullUserKey,e.toJSON())}async getCurrentUser(){const e=await this.persistence._get(this.fullUserKey);if(!e)return null;if(typeof e=="string"){const n=await ul(this.auth,{idToken:e}).catch(()=>{});return n?en._fromGetAccountInfoResponse(this.auth,n,e):null}return en._fromJSON(this.auth,e)}removeCurrentUser(){return this.persistence._remove(this.fullUserKey)}savePersistenceForRedirect(){return this.persistence._set(this.fullPersistenceKey,this.persistence.type)}async setPersistence(e){if(this.persistence===e)return;const n=await this.getCurrentUser();if(await this.removeCurrentUser(),this.persistence=e,n)return this.setCurrentUser(n)}delete(){this.persistence._removeListener(this.fullUserKey,this.boundEventHandler)}static async create(e,n,s="authUser"){if(!n.length)return new Di(xn(s_),e,s);const o=(await Promise.all(n.map(async g=>{if(await g._isAvailable())return g}))).filter(g=>g);let l=o[0]||xn(s_);const c=ja(s,e.config.apiKey,e.name);let f=null;for(const g of n)try{const y=await g._get(c);if(y){let v;if(typeof y=="string"){const w=await ul(e,{idToken:y}).catch(()=>{});if(!w)break;v=await en._fromGetAccountInfoResponse(e,w,y)}else v=en._fromJSON(e,y);g!==l&&(f=v),l=g;break}}catch{}const p=o.filter(g=>g._shouldAllowMigration);return!l._shouldAllowMigration||!p.length?new Di(l,e,s):(l=p[0],f&&await l._set(c,f.toJSON()),await Promise.all(n.map(async g=>{if(g!==l)try{await g._remove(c)}catch{}})),new Di(l,e,s))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function o_(t){const e=t.toLowerCase();if(e.includes("opera/")||e.includes("opr/")||e.includes("opios/"))return"Opera";if(jv(e))return"IEMobile";if(e.includes("msie")||e.includes("trident/"))return"IE";if(e.includes("edge/"))return"Edge";if(Uv(e))return"Firefox";if(e.includes("silk/"))return"Silk";if(Hv(e))return"Blackberry";if(Wv(e))return"Webos";if(zv(e))return"Safari";if((e.includes("chrome/")||Bv(e))&&!e.includes("edge/"))return"Chrome";if(Vv(e))return"Android";{const n=/([a-zA-Z\d\.]+)\/[a-zA-Z\d\.]*$/,s=t.match(n);if((s==null?void 0:s.length)===2)return s[1]}return"Other"}function Uv(t=ct()){return/firefox\//i.test(t)}function zv(t=ct()){const e=t.toLowerCase();return e.includes("safari/")&&!e.includes("chrome/")&&!e.includes("crios/")&&!e.includes("android")}function Bv(t=ct()){return/crios\//i.test(t)}function jv(t=ct()){return/iemobile/i.test(t)}function Vv(t=ct()){return/android/i.test(t)}function Hv(t=ct()){return/blackberry/i.test(t)}function Wv(t=ct()){return/webos/i.test(t)}function Hh(t=ct()){return/iphone|ipad|ipod/i.test(t)||/macintosh/i.test(t)&&/mobile/i.test(t)}function XT(t=ct()){var e;return Hh(t)&&!!(!((e=window.navigator)===null||e===void 0)&&e.standalone)}function JT(){return Zw()&&document.documentMode===10}function $v(t=ct()){return Hh(t)||Vv(t)||Wv(t)||Hv(t)||/windows phone/i.test(t)||jv(t)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function qv(t,e=[]){let n;switch(t){case"Browser":n=o_(ct());break;case"Worker":n=`${o_(ct())}-${t}`;break;default:n=t}const s=e.length?e.join(","):"FirebaseCore-web";return`${n}/JsCore/${ei}/${s}`}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ZT{constructor(e){this.auth=e,this.queue=[]}pushCallback(e,n){const s=l=>new Promise((c,f)=>{try{const p=e(l);c(p)}catch(p){f(p)}});s.onAbort=n,this.queue.push(s);const o=this.queue.length-1;return()=>{this.queue[o]=()=>Promise.resolve()}}async runMiddleware(e){if(this.auth.currentUser===e)return;const n=[];try{for(const s of this.queue)await s(e),s.onAbort&&n.push(s.onAbort)}catch(s){n.reverse();for(const o of n)try{o()}catch{}throw this.auth._errorFactory.create("login-blocked",{originalMessage:s==null?void 0:s.message})}}}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function eR(t,e={}){return Qi(t,"GET","/v2/passwordPolicy",zl(t,e))}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const tR=6;class nR{constructor(e){var n,s,o,l;const c=e.customStrengthOptions;this.customStrengthOptions={},this.customStrengthOptions.minPasswordLength=(n=c.minPasswordLength)!==null&&n!==void 0?n:tR,c.maxPasswordLength&&(this.customStrengthOptions.maxPasswordLength=c.maxPasswordLength),c.containsLowercaseCharacter!==void 0&&(this.customStrengthOptions.containsLowercaseLetter=c.containsLowercaseCharacter),c.containsUppercaseCharacter!==void 0&&(this.customStrengthOptions.containsUppercaseLetter=c.containsUppercaseCharacter),c.containsNumericCharacter!==void 0&&(this.customStrengthOptions.containsNumericCharacter=c.containsNumericCharacter),c.containsNonAlphanumericCharacter!==void 0&&(this.customStrengthOptions.containsNonAlphanumericCharacter=c.containsNonAlphanumericCharacter),this.enforcementState=e.enforcementState,this.enforcementState==="ENFORCEMENT_STATE_UNSPECIFIED"&&(this.enforcementState="OFF"),this.allowedNonAlphanumericCharacters=(o=(s=e.allowedNonAlphanumericCharacters)===null||s===void 0?void 0:s.join(""))!==null&&o!==void 0?o:"",this.forceUpgradeOnSignin=(l=e.forceUpgradeOnSignin)!==null&&l!==void 0?l:!1,this.schemaVersion=e.schemaVersion}validatePassword(e){var n,s,o,l,c,f;const p={isValid:!0,passwordPolicy:this};return this.validatePasswordLengthOptions(e,p),this.validatePasswordCharacterOptions(e,p),p.isValid&&(p.isValid=(n=p.meetsMinPasswordLength)!==null&&n!==void 0?n:!0),p.isValid&&(p.isValid=(s=p.meetsMaxPasswordLength)!==null&&s!==void 0?s:!0),p.isValid&&(p.isValid=(o=p.containsLowercaseLetter)!==null&&o!==void 0?o:!0),p.isValid&&(p.isValid=(l=p.containsUppercaseLetter)!==null&&l!==void 0?l:!0),p.isValid&&(p.isValid=(c=p.containsNumericCharacter)!==null&&c!==void 0?c:!0),p.isValid&&(p.isValid=(f=p.containsNonAlphanumericCharacter)!==null&&f!==void 0?f:!0),p}validatePasswordLengthOptions(e,n){const s=this.customStrengthOptions.minPasswordLength,o=this.customStrengthOptions.maxPasswordLength;s&&(n.meetsMinPasswordLength=e.length>=s),o&&(n.meetsMaxPasswordLength=e.length<=o)}validatePasswordCharacterOptions(e,n){this.updatePasswordCharacterOptionsStatuses(n,!1,!1,!1,!1);let s;for(let o=0;o<e.length;o++)s=e.charAt(o),this.updatePasswordCharacterOptionsStatuses(n,s>="a"&&s<="z",s>="A"&&s<="Z",s>="0"&&s<="9",this.allowedNonAlphanumericCharacters.includes(s))}updatePasswordCharacterOptionsStatuses(e,n,s,o,l){this.customStrengthOptions.containsLowercaseLetter&&(e.containsLowercaseLetter||(e.containsLowercaseLetter=n)),this.customStrengthOptions.containsUppercaseLetter&&(e.containsUppercaseLetter||(e.containsUppercaseLetter=s)),this.customStrengthOptions.containsNumericCharacter&&(e.containsNumericCharacter||(e.containsNumericCharacter=o)),this.customStrengthOptions.containsNonAlphanumericCharacter&&(e.containsNonAlphanumericCharacter||(e.containsNonAlphanumericCharacter=l))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class rR{constructor(e,n,s,o){this.app=e,this.heartbeatServiceProvider=n,this.appCheckServiceProvider=s,this.config=o,this.currentUser=null,this.emulatorConfig=null,this.operations=Promise.resolve(),this.authStateSubscription=new a_(this),this.idTokenSubscription=new a_(this),this.beforeStateQueue=new ZT(this),this.redirectUser=null,this.isProactiveRefreshEnabled=!1,this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION=1,this._canInitEmulator=!0,this._isInitialized=!1,this._deleted=!1,this._initializationPromise=null,this._popupRedirectResolver=null,this._errorFactory=xv,this._agentRecaptchaConfig=null,this._tenantRecaptchaConfigs={},this._projectPasswordPolicy=null,this._tenantPasswordPolicies={},this._resolvePersistenceManagerAvailable=void 0,this.lastNotifiedUid=void 0,this.languageCode=null,this.tenantId=null,this.settings={appVerificationDisabledForTesting:!1},this.frameworks=[],this.name=e.name,this.clientVersion=o.sdkClientVersion,this._persistenceManagerAvailable=new Promise(l=>this._resolvePersistenceManagerAvailable=l)}_initializeWithPersistence(e,n){return n&&(this._popupRedirectResolver=xn(n)),this._initializationPromise=this.queue(async()=>{var s,o,l;if(!this._deleted&&(this.persistenceManager=await Di.create(this,e),(s=this._resolvePersistenceManagerAvailable)===null||s===void 0||s.call(this),!this._deleted)){if(!((o=this._popupRedirectResolver)===null||o===void 0)&&o._shouldInitProactively)try{await this._popupRedirectResolver._initialize(this)}catch{}await this.initializeCurrentUser(n),this.lastNotifiedUid=((l=this.currentUser)===null||l===void 0?void 0:l.uid)||null,!this._deleted&&(this._isInitialized=!0)}}),this._initializationPromise}async _onStorageEvent(){if(this._deleted)return;const e=await this.assertedPersistence.getCurrentUser();if(!(!this.currentUser&&!e)){if(this.currentUser&&e&&this.currentUser.uid===e.uid){this._currentUser._assign(e),await this.currentUser.getIdToken();return}await this._updateCurrentUser(e,!0)}}async initializeCurrentUserFromIdToken(e){try{const n=await ul(this,{idToken:e}),s=await en._fromGetAccountInfoResponse(this,n,e);await this.directlySetCurrentUser(s)}catch(n){console.warn("FirebaseServerApp could not login user with provided authIdToken: ",n),await this.directlySetCurrentUser(null)}}async initializeCurrentUser(e){var n;if(yt(this.app)){const c=this.app.settings.authIdToken;return c?new Promise(f=>{setTimeout(()=>this.initializeCurrentUserFromIdToken(c).then(f,f))}):this.directlySetCurrentUser(null)}const s=await this.assertedPersistence.getCurrentUser();let o=s,l=!1;if(e&&this.config.authDomain){await this.getOrInitRedirectPersistenceManager();const c=(n=this.redirectUser)===null||n===void 0?void 0:n._redirectEventId,f=o==null?void 0:o._redirectEventId,p=await this.tryRedirectSignIn(e);(!c||c===f)&&(p!=null&&p.user)&&(o=p.user,l=!0)}if(!o)return this.directlySetCurrentUser(null);if(!o._redirectEventId){if(l)try{await this.beforeStateQueue.runMiddleware(o)}catch(c){o=s,this._popupRedirectResolver._overrideRedirectResult(this,()=>Promise.reject(c))}return o?this.reloadAndSetCurrentUserOrClear(o):this.directlySetCurrentUser(null)}return Y(this._popupRedirectResolver,this,"argument-error"),await this.getOrInitRedirectPersistenceManager(),this.redirectUser&&this.redirectUser._redirectEventId===o._redirectEventId?this.directlySetCurrentUser(o):this.reloadAndSetCurrentUserOrClear(o)}async tryRedirectSignIn(e){let n=null;try{n=await this._popupRedirectResolver._completeRedirectFn(this,e,!0)}catch{await this._setRedirectUser(null)}return n}async reloadAndSetCurrentUserOrClear(e){try{await oo(e)}catch(n){if((n==null?void 0:n.code)!=="auth/network-request-failed")return this.directlySetCurrentUser(null)}return this.directlySetCurrentUser(e)}useDeviceLanguage(){this.languageCode=UT()}async _delete(){this._deleted=!0}async updateCurrentUser(e){if(yt(this.app))return Promise.reject(Mn(this));const n=e?de(e):null;return n&&Y(n.auth.config.apiKey===this.config.apiKey,this,"invalid-user-token"),this._updateCurrentUser(n&&n._clone(this))}async _updateCurrentUser(e,n=!1){if(!this._deleted)return e&&Y(this.tenantId===e.tenantId,this,"tenant-id-mismatch"),n||await this.beforeStateQueue.runMiddleware(e),this.queue(async()=>{await this.directlySetCurrentUser(e),this.notifyAuthListeners()})}async signOut(){return yt(this.app)?Promise.reject(Mn(this)):(await this.beforeStateQueue.runMiddleware(null),(this.redirectPersistenceManager||this._popupRedirectResolver)&&await this._setRedirectUser(null),this._updateCurrentUser(null,!0))}setPersistence(e){return yt(this.app)?Promise.reject(Mn(this)):this.queue(async()=>{await this.assertedPersistence.setPersistence(xn(e))})}_getRecaptchaConfig(){return this.tenantId==null?this._agentRecaptchaConfig:this._tenantRecaptchaConfigs[this.tenantId]}async validatePassword(e){this._getPasswordPolicyInternal()||await this._updatePasswordPolicy();const n=this._getPasswordPolicyInternal();return n.schemaVersion!==this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION?Promise.reject(this._errorFactory.create("unsupported-password-policy-schema-version",{})):n.validatePassword(e)}_getPasswordPolicyInternal(){return this.tenantId===null?this._projectPasswordPolicy:this._tenantPasswordPolicies[this.tenantId]}async _updatePasswordPolicy(){const e=await eR(this),n=new nR(e);this.tenantId===null?this._projectPasswordPolicy=n:this._tenantPasswordPolicies[this.tenantId]=n}_getPersistenceType(){return this.assertedPersistence.persistence.type}_getPersistence(){return this.assertedPersistence.persistence}_updateErrorMap(e){this._errorFactory=new Zr("auth","Firebase",e())}onAuthStateChanged(e,n,s){return this.registerStateListener(this.authStateSubscription,e,n,s)}beforeAuthStateChanged(e,n){return this.beforeStateQueue.pushCallback(e,n)}onIdTokenChanged(e,n,s){return this.registerStateListener(this.idTokenSubscription,e,n,s)}authStateReady(){return new Promise((e,n)=>{if(this.currentUser)e();else{const s=this.onAuthStateChanged(()=>{s(),e()},n)}})}async revokeAccessToken(e){if(this.currentUser){const n=await this.currentUser.getIdToken(),s={providerId:"apple.com",tokenType:"ACCESS_TOKEN",token:e,idToken:n};this.tenantId!=null&&(s.tenantId=this.tenantId),await YT(this,s)}}toJSON(){var e;return{apiKey:this.config.apiKey,authDomain:this.config.authDomain,appName:this.name,currentUser:(e=this._currentUser)===null||e===void 0?void 0:e.toJSON()}}async _setRedirectUser(e,n){const s=await this.getOrInitRedirectPersistenceManager(n);return e===null?s.removeCurrentUser():s.setCurrentUser(e)}async getOrInitRedirectPersistenceManager(e){if(!this.redirectPersistenceManager){const n=e&&xn(e)||this._popupRedirectResolver;Y(n,this,"argument-error"),this.redirectPersistenceManager=await Di.create(this,[xn(n._redirectPersistence)],"redirectUser"),this.redirectUser=await this.redirectPersistenceManager.getCurrentUser()}return this.redirectPersistenceManager}async _redirectUserForId(e){var n,s;return this._isInitialized&&await this.queue(async()=>{}),((n=this._currentUser)===null||n===void 0?void 0:n._redirectEventId)===e?this._currentUser:((s=this.redirectUser)===null||s===void 0?void 0:s._redirectEventId)===e?this.redirectUser:null}async _persistUserIfCurrent(e){if(e===this.currentUser)return this.queue(async()=>this.directlySetCurrentUser(e))}_notifyListenersIfCurrent(e){e===this.currentUser&&this.notifyAuthListeners()}_key(){return`${this.config.authDomain}:${this.config.apiKey}:${this.name}`}_startProactiveRefresh(){this.isProactiveRefreshEnabled=!0,this.currentUser&&this._currentUser._startProactiveRefresh()}_stopProactiveRefresh(){this.isProactiveRefreshEnabled=!1,this.currentUser&&this._currentUser._stopProactiveRefresh()}get _currentUser(){return this.currentUser}notifyAuthListeners(){var e,n;if(!this._isInitialized)return;this.idTokenSubscription.next(this.currentUser);const s=(n=(e=this.currentUser)===null||e===void 0?void 0:e.uid)!==null&&n!==void 0?n:null;this.lastNotifiedUid!==s&&(this.lastNotifiedUid=s,this.authStateSubscription.next(this.currentUser))}registerStateListener(e,n,s,o){if(this._deleted)return()=>{};const l=typeof n=="function"?n:n.next.bind(n);let c=!1;const f=this._isInitialized?Promise.resolve():this._initializationPromise;if(Y(f,this,"internal-error"),f.then(()=>{c||l(this.currentUser)}),typeof n=="function"){const p=e.addObserver(n,s,o);return()=>{c=!0,p()}}else{const p=e.addObserver(n);return()=>{c=!0,p()}}}async directlySetCurrentUser(e){this.currentUser&&this.currentUser!==e&&this._currentUser._stopProactiveRefresh(),e&&this.isProactiveRefreshEnabled&&e._startProactiveRefresh(),this.currentUser=e,e?await this.assertedPersistence.setCurrentUser(e):await this.assertedPersistence.removeCurrentUser()}queue(e){return this.operations=this.operations.then(e,e),this.operations}get assertedPersistence(){return Y(this.persistenceManager,this,"internal-error"),this.persistenceManager}_logFramework(e){!e||this.frameworks.includes(e)||(this.frameworks.push(e),this.frameworks.sort(),this.clientVersion=qv(this.config.clientPlatform,this._getFrameworks()))}_getFrameworks(){return this.frameworks}async _getAdditionalHeaders(){var e;const n={"X-Client-Version":this.clientVersion};this.app.options.appId&&(n["X-Firebase-gmpid"]=this.app.options.appId);const s=await((e=this.heartbeatServiceProvider.getImmediate({optional:!0}))===null||e===void 0?void 0:e.getHeartbeatsHeader());s&&(n["X-Firebase-Client"]=s);const o=await this._getAppCheckToken();return o&&(n["X-Firebase-AppCheck"]=o),n}async _getAppCheckToken(){var e;if(yt(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;const n=await((e=this.appCheckServiceProvider.getImmediate({optional:!0}))===null||e===void 0?void 0:e.getToken());return n!=null&&n.error&&DT(`Error while retrieving App Check token: ${n.error}`),n==null?void 0:n.token}}function ii(t){return de(t)}class a_{constructor(e){this.auth=e,this.observer=null,this.addObserver=lk(n=>this.observer=n)}get next(){return Y(this.observer,this.auth,"internal-error"),this.observer.next.bind(this.observer)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Wh={async loadJS(){throw new Error("Unable to load external scripts")},recaptchaV2Script:"",recaptchaEnterpriseScript:"",gapiScript:""};function iR(t){Wh=t}function sR(t){return Wh.loadJS(t)}function oR(){return Wh.gapiScript}function aR(t){return`__${t}${Math.floor(Math.random()*1e6)}`}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Qx(t,e){const n=Wi(t,"auth");if(n.isInitialized()){const o=n.getImmediate(),l=n.getOptions();if(Ys(l,e??{}))return o;yn(o,"already-initialized")}return n.initialize({options:e})}function lR(t,e){const n=(e==null?void 0:e.persistence)||[],s=(Array.isArray(n)?n:[n]).map(xn);e!=null&&e.errorMap&&t._updateErrorMap(e.errorMap),t._initializeWithPersistence(s,e==null?void 0:e.popupRedirectResolver)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Kv{constructor(e,n){this.providerId=e,this.signInMethod=n}toJSON(){return An("not implemented")}_getIdTokenResponse(e){return An("not implemented")}_linkToIdToken(e,n){return An("not implemented")}_getReauthenticationResolver(e){return An("not implemented")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Li(t,e){return bv(t,"POST","/v1/accounts:signInWithIdp",zl(t,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const uR="http://localhost";class Gr extends Kv{constructor(){super(...arguments),this.pendingToken=null}static _fromParams(e){const n=new Gr(e.providerId,e.signInMethod);return e.idToken||e.accessToken?(e.idToken&&(n.idToken=e.idToken),e.accessToken&&(n.accessToken=e.accessToken),e.nonce&&!e.pendingToken&&(n.nonce=e.nonce),e.pendingToken&&(n.pendingToken=e.pendingToken)):e.oauthToken&&e.oauthTokenSecret?(n.accessToken=e.oauthToken,n.secret=e.oauthTokenSecret):yn("argument-error"),n}toJSON(){return{idToken:this.idToken,accessToken:this.accessToken,secret:this.secret,nonce:this.nonce,pendingToken:this.pendingToken,providerId:this.providerId,signInMethod:this.signInMethod}}static fromJSON(e){const n=typeof e=="string"?JSON.parse(e):e,{providerId:s,signInMethod:o}=n,l=Uh(n,["providerId","signInMethod"]);if(!s||!o)return null;const c=new Gr(s,o);return c.idToken=l.idToken||void 0,c.accessToken=l.accessToken||void 0,c.secret=l.secret,c.nonce=l.nonce,c.pendingToken=l.pendingToken||null,c}_getIdTokenResponse(e){const n=this.buildRequest();return Li(e,n)}_linkToIdToken(e,n){const s=this.buildRequest();return s.idToken=n,Li(e,s)}_getReauthenticationResolver(e){const n=this.buildRequest();return n.autoCreate=!1,Li(e,n)}buildRequest(){const e={requestUri:uR,returnSecureToken:!0};if(this.pendingToken)e.pendingToken=this.pendingToken;else{const n={};this.idToken&&(n.id_token=this.idToken),this.accessToken&&(n.access_token=this.accessToken),this.secret&&(n.oauth_token_secret=this.secret),n.providerId=this.providerId,this.nonce&&!this.pendingToken&&(n.nonce=this.nonce),e.postBody=Hi(n)}return e}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Yi{constructor(e){this.providerId=e,this.defaultLanguageCode=null,this.customParameters={}}setDefaultLanguage(e){this.defaultLanguageCode=e}setCustomParameters(e){return this.customParameters=e,this}getCustomParameters(){return this.customParameters}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ko extends Yi{constructor(){super(...arguments),this.scopes=[]}addScope(e){return this.scopes.includes(e)||this.scopes.push(e),this}getScopes(){return[...this.scopes]}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ir extends ko{constructor(){super("facebook.com")}static credential(e){return Gr._fromParams({providerId:ir.PROVIDER_ID,signInMethod:ir.FACEBOOK_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return ir.credentialFromTaggedObject(e)}static credentialFromError(e){return ir.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return ir.credential(e.oauthAccessToken)}catch{return null}}}ir.FACEBOOK_SIGN_IN_METHOD="facebook.com";ir.PROVIDER_ID="facebook.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class sr extends ko{constructor(){super("google.com"),this.addScope("profile")}static credential(e,n){return Gr._fromParams({providerId:sr.PROVIDER_ID,signInMethod:sr.GOOGLE_SIGN_IN_METHOD,idToken:e,accessToken:n})}static credentialFromResult(e){return sr.credentialFromTaggedObject(e)}static credentialFromError(e){return sr.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthIdToken:n,oauthAccessToken:s}=e;if(!n&&!s)return null;try{return sr.credential(n,s)}catch{return null}}}sr.GOOGLE_SIGN_IN_METHOD="google.com";sr.PROVIDER_ID="google.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class or extends ko{constructor(){super("github.com")}static credential(e){return Gr._fromParams({providerId:or.PROVIDER_ID,signInMethod:or.GITHUB_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return or.credentialFromTaggedObject(e)}static credentialFromError(e){return or.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return or.credential(e.oauthAccessToken)}catch{return null}}}or.GITHUB_SIGN_IN_METHOD="github.com";or.PROVIDER_ID="github.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ar extends ko{constructor(){super("twitter.com")}static credential(e,n){return Gr._fromParams({providerId:ar.PROVIDER_ID,signInMethod:ar.TWITTER_SIGN_IN_METHOD,oauthToken:e,oauthTokenSecret:n})}static credentialFromResult(e){return ar.credentialFromTaggedObject(e)}static credentialFromError(e){return ar.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthAccessToken:n,oauthTokenSecret:s}=e;if(!n||!s)return null;try{return ar.credential(n,s)}catch{return null}}}ar.TWITTER_SIGN_IN_METHOD="twitter.com";ar.PROVIDER_ID="twitter.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function cR(t,e){return bv(t,"POST","/v1/accounts:signUp",zl(t,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class wr{constructor(e){this.user=e.user,this.providerId=e.providerId,this._tokenResponse=e._tokenResponse,this.operationType=e.operationType}static async _fromIdTokenResponse(e,n,s,o=!1){const l=await en._fromIdTokenResponse(e,s,o),c=l_(s);return new wr({user:l,providerId:c,_tokenResponse:s,operationType:n})}static async _forOperation(e,n,s){await e._updateTokensIfNecessary(s,!0);const o=l_(s);return new wr({user:e,providerId:o,_tokenResponse:s,operationType:n})}}function l_(t){return t.providerId?t.providerId:"phoneNumber"in t?"phone":null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Yx(t){var e;if(yt(t.app))return Promise.reject(Mn(t));const n=ii(t);if(await n._initializationPromise,!((e=n.currentUser)===null||e===void 0)&&e.isAnonymous)return new wr({user:n.currentUser,providerId:null,operationType:"signIn"});const s=await cR(n,{returnSecureToken:!0}),o=await wr._fromIdTokenResponse(n,"signIn",s,!0);return await n._updateCurrentUser(o.user),o}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class cl extends vn{constructor(e,n,s,o){var l;super(n.code,n.message),this.operationType=s,this.user=o,Object.setPrototypeOf(this,cl.prototype),this.customData={appName:e.name,tenantId:(l=e.tenantId)!==null&&l!==void 0?l:void 0,_serverResponse:n.customData._serverResponse,operationType:s}}static _fromErrorAndOperation(e,n,s,o){return new cl(e,n,s,o)}}function Gv(t,e,n,s){return(e==="reauthenticate"?n._getReauthenticationResolver(t):n._getIdTokenResponse(t)).catch(l=>{throw l.code==="auth/multi-factor-auth-required"?cl._fromErrorAndOperation(t,l,e,s):l})}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function dR(t){return new Set(t.map(({providerId:e})=>e).filter(e=>!!e))}async function hR(t,e,n=!1){const s=await so(t,e._linkToIdToken(t.auth,await t.getIdToken()),n);return wr._forOperation(t,"link",s)}async function fR(t,e,n){await oo(e);const s=dR(e.providerData);Y(s.has(n)===t,e.auth,"provider-already-linked")}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function pR(t,e,n=!1){const{auth:s}=t;if(yt(s.app))return Promise.reject(Mn(s));const o="reauthenticate";try{const l=await so(t,Gv(s,o,e,t),n);Y(l.idToken,s,"internal-error");const c=Vh(l.idToken);Y(c,s,"internal-error");const{sub:f}=c;return Y(t.uid===f,s,"user-mismatch"),wr._forOperation(t,o,l)}catch(l){throw(l==null?void 0:l.code)==="auth/user-not-found"&&yn(s,"user-mismatch"),l}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Qv(t,e,n=!1){if(yt(t.app))return Promise.reject(Mn(t));const s="signIn",o=await Gv(t,s,e),l=await wr._fromIdTokenResponse(t,s,o);return n||await t._updateCurrentUser(l.user),l}async function Xx(t,e){return Qv(ii(t),e)}function Jx(t,e,n,s){return de(t).onIdTokenChanged(e,n,s)}function Zx(t){return de(t).signOut()}const dl="__sak";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Yv{constructor(e,n){this.storageRetriever=e,this.type=n}_isAvailable(){try{return this.storage?(this.storage.setItem(dl,"1"),this.storage.removeItem(dl),Promise.resolve(!0)):Promise.resolve(!1)}catch{return Promise.resolve(!1)}}_set(e,n){return this.storage.setItem(e,JSON.stringify(n)),Promise.resolve()}_get(e){const n=this.storage.getItem(e);return Promise.resolve(n?JSON.parse(n):null)}_remove(e){return this.storage.removeItem(e),Promise.resolve()}get storage(){return this.storageRetriever()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const mR=1e3,gR=10;class Xv extends Yv{constructor(){super(()=>window.localStorage,"LOCAL"),this.boundEventHandler=(e,n)=>this.onStorageEvent(e,n),this.listeners={},this.localCache={},this.pollTimer=null,this.fallbackToPolling=$v(),this._shouldAllowMigration=!0}forAllChangedKeys(e){for(const n of Object.keys(this.listeners)){const s=this.storage.getItem(n),o=this.localCache[n];s!==o&&e(n,o,s)}}onStorageEvent(e,n=!1){if(!e.key){this.forAllChangedKeys((c,f,p)=>{this.notifyListeners(c,p)});return}const s=e.key;n?this.detachListener():this.stopPolling();const o=()=>{const c=this.storage.getItem(s);!n&&this.localCache[s]===c||this.notifyListeners(s,c)},l=this.storage.getItem(s);JT()&&l!==e.newValue&&e.newValue!==e.oldValue?setTimeout(o,gR):o()}notifyListeners(e,n){this.localCache[e]=n;const s=this.listeners[e];if(s)for(const o of Array.from(s))o(n&&JSON.parse(n))}startPolling(){this.stopPolling(),this.pollTimer=setInterval(()=>{this.forAllChangedKeys((e,n,s)=>{this.onStorageEvent(new StorageEvent("storage",{key:e,oldValue:n,newValue:s}),!0)})},mR)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}attachListener(){window.addEventListener("storage",this.boundEventHandler)}detachListener(){window.removeEventListener("storage",this.boundEventHandler)}_addListener(e,n){Object.keys(this.listeners).length===0&&(this.fallbackToPolling?this.startPolling():this.attachListener()),this.listeners[e]||(this.listeners[e]=new Set,this.localCache[e]=this.storage.getItem(e)),this.listeners[e].add(n)}_removeListener(e,n){this.listeners[e]&&(this.listeners[e].delete(n),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.detachListener(),this.stopPolling())}async _set(e,n){await super._set(e,n),this.localCache[e]=JSON.stringify(n)}async _get(e){const n=await super._get(e);return this.localCache[e]=JSON.stringify(n),n}async _remove(e){await super._remove(e),delete this.localCache[e]}}Xv.type="LOCAL";const eO=Xv;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Jv extends Yv{constructor(){super(()=>window.sessionStorage,"SESSION")}_addListener(e,n){}_removeListener(e,n){}}Jv.type="SESSION";const _R=Jv;/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function yR(t){return Promise.all(t.map(async e=>{try{return{fulfilled:!0,value:await e}}catch(n){return{fulfilled:!1,reason:n}}}))}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Bl{constructor(e){this.eventTarget=e,this.handlersMap={},this.boundEventHandler=this.handleEvent.bind(this)}static _getInstance(e){const n=this.receivers.find(o=>o.isListeningto(e));if(n)return n;const s=new Bl(e);return this.receivers.push(s),s}isListeningto(e){return this.eventTarget===e}async handleEvent(e){const n=e,{eventId:s,eventType:o,data:l}=n.data,c=this.handlersMap[o];if(!(c!=null&&c.size))return;n.ports[0].postMessage({status:"ack",eventId:s,eventType:o});const f=Array.from(c).map(async g=>g(n.origin,l)),p=await yR(f);n.ports[0].postMessage({status:"done",eventId:s,eventType:o,response:p})}_subscribe(e,n){Object.keys(this.handlersMap).length===0&&this.eventTarget.addEventListener("message",this.boundEventHandler),this.handlersMap[e]||(this.handlersMap[e]=new Set),this.handlersMap[e].add(n)}_unsubscribe(e,n){this.handlersMap[e]&&n&&this.handlersMap[e].delete(n),(!n||this.handlersMap[e].size===0)&&delete this.handlersMap[e],Object.keys(this.handlersMap).length===0&&this.eventTarget.removeEventListener("message",this.boundEventHandler)}}Bl.receivers=[];/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function jl(t="",e=10){let n="";for(let s=0;s<e;s++)n+=Math.floor(Math.random()*10);return t+n}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class vR{constructor(e){this.target=e,this.handlers=new Set}removeMessageHandler(e){e.messageChannel&&(e.messageChannel.port1.removeEventListener("message",e.onMessage),e.messageChannel.port1.close()),this.handlers.delete(e)}async _send(e,n,s=50){const o=typeof MessageChannel<"u"?new MessageChannel:null;if(!o)throw new Error("connection_unavailable");let l,c;return new Promise((f,p)=>{const g=jl("",20);o.port1.start();const y=setTimeout(()=>{p(new Error("unsupported_event"))},s);c={messageChannel:o,onMessage(v){const w=v;if(w.data.eventId===g)switch(w.data.status){case"ack":clearTimeout(y),l=setTimeout(()=>{p(new Error("timeout"))},3e3);break;case"done":clearTimeout(l),f(w.data.response);break;default:clearTimeout(y),clearTimeout(l),p(new Error("invalid_response"));break}}},this.handlers.add(c),o.port1.addEventListener("message",c.onMessage),this.target.postMessage({eventType:e,eventId:g,data:n},[o.port2])}).finally(()=>{c&&this.removeMessageHandler(c)})}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function mn(){return window}function wR(t){mn().location.href=t}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Zv(){return typeof mn().WorkerGlobalScope<"u"&&typeof mn().importScripts=="function"}async function kR(){if(!(navigator!=null&&navigator.serviceWorker))return null;try{return(await navigator.serviceWorker.ready).active}catch{return null}}function ER(){var t;return((t=navigator==null?void 0:navigator.serviceWorker)===null||t===void 0?void 0:t.controller)||null}function CR(){return Zv()?self:null}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const e1="firebaseLocalStorageDb",SR=1,hl="firebaseLocalStorage",t1="fbase_key";class Eo{constructor(e){this.request=e}toPromise(){return new Promise((e,n)=>{this.request.addEventListener("success",()=>{e(this.request.result)}),this.request.addEventListener("error",()=>{n(this.request.error)})})}}function Vl(t,e){return t.transaction([hl],e?"readwrite":"readonly").objectStore(hl)}function IR(){const t=indexedDB.deleteDatabase(e1);return new Eo(t).toPromise()}function zd(){const t=indexedDB.open(e1,SR);return new Promise((e,n)=>{t.addEventListener("error",()=>{n(t.error)}),t.addEventListener("upgradeneeded",()=>{const s=t.result;try{s.createObjectStore(hl,{keyPath:t1})}catch(o){n(o)}}),t.addEventListener("success",async()=>{const s=t.result;s.objectStoreNames.contains(hl)?e(s):(s.close(),await IR(),e(await zd()))})})}async function u_(t,e,n){const s=Vl(t,!0).put({[t1]:e,value:n});return new Eo(s).toPromise()}async function TR(t,e){const n=Vl(t,!1).get(e),s=await new Eo(n).toPromise();return s===void 0?null:s.value}function c_(t,e){const n=Vl(t,!0).delete(e);return new Eo(n).toPromise()}const RR=800,NR=3;class n1{constructor(){this.type="LOCAL",this._shouldAllowMigration=!0,this.listeners={},this.localCache={},this.pollTimer=null,this.pendingWrites=0,this.receiver=null,this.sender=null,this.serviceWorkerReceiverAvailable=!1,this.activeServiceWorker=null,this._workerInitializationPromise=this.initializeServiceWorkerMessaging().then(()=>{},()=>{})}async _openDb(){return this.db?this.db:(this.db=await zd(),this.db)}async _withRetries(e){let n=0;for(;;)try{const s=await this._openDb();return await e(s)}catch(s){if(n++>NR)throw s;this.db&&(this.db.close(),this.db=void 0)}}async initializeServiceWorkerMessaging(){return Zv()?this.initializeReceiver():this.initializeSender()}async initializeReceiver(){this.receiver=Bl._getInstance(CR()),this.receiver._subscribe("keyChanged",async(e,n)=>({keyProcessed:(await this._poll()).includes(n.key)})),this.receiver._subscribe("ping",async(e,n)=>["keyChanged"])}async initializeSender(){var e,n;if(this.activeServiceWorker=await kR(),!this.activeServiceWorker)return;this.sender=new vR(this.activeServiceWorker);const s=await this.sender._send("ping",{},800);s&&!((e=s[0])===null||e===void 0)&&e.fulfilled&&!((n=s[0])===null||n===void 0)&&n.value.includes("keyChanged")&&(this.serviceWorkerReceiverAvailable=!0)}async notifyServiceWorker(e){if(!(!this.sender||!this.activeServiceWorker||ER()!==this.activeServiceWorker))try{await this.sender._send("keyChanged",{key:e},this.serviceWorkerReceiverAvailable?800:50)}catch{}}async _isAvailable(){try{if(!indexedDB)return!1;const e=await zd();return await u_(e,dl,"1"),await c_(e,dl),!0}catch{}return!1}async _withPendingWrite(e){this.pendingWrites++;try{await e()}finally{this.pendingWrites--}}async _set(e,n){return this._withPendingWrite(async()=>(await this._withRetries(s=>u_(s,e,n)),this.localCache[e]=n,this.notifyServiceWorker(e)))}async _get(e){const n=await this._withRetries(s=>TR(s,e));return this.localCache[e]=n,n}async _remove(e){return this._withPendingWrite(async()=>(await this._withRetries(n=>c_(n,e)),delete this.localCache[e],this.notifyServiceWorker(e)))}async _poll(){const e=await this._withRetries(o=>{const l=Vl(o,!1).getAll();return new Eo(l).toPromise()});if(!e)return[];if(this.pendingWrites!==0)return[];const n=[],s=new Set;if(e.length!==0)for(const{fbase_key:o,value:l}of e)s.add(o),JSON.stringify(this.localCache[o])!==JSON.stringify(l)&&(this.notifyListeners(o,l),n.push(o));for(const o of Object.keys(this.localCache))this.localCache[o]&&!s.has(o)&&(this.notifyListeners(o,null),n.push(o));return n}notifyListeners(e,n){this.localCache[e]=n;const s=this.listeners[e];if(s)for(const o of Array.from(s))o(n)}startPolling(){this.stopPolling(),this.pollTimer=setInterval(async()=>this._poll(),RR)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}_addListener(e,n){Object.keys(this.listeners).length===0&&this.startPolling(),this.listeners[e]||(this.listeners[e]=new Set,this._get(e)),this.listeners[e].add(n)}_removeListener(e,n){this.listeners[e]&&(this.listeners[e].delete(n),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&this.stopPolling()}}n1.type="LOCAL";const tO=n1;new wo(3e4,6e4);/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Co(t,e){return e?xn(e):(Y(t._popupRedirectResolver,t,"argument-error"),t._popupRedirectResolver)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class $h extends Kv{constructor(e){super("custom","custom"),this.params=e}_getIdTokenResponse(e){return Li(e,this._buildIdpRequest())}_linkToIdToken(e,n){return Li(e,this._buildIdpRequest(n))}_getReauthenticationResolver(e){return Li(e,this._buildIdpRequest())}_buildIdpRequest(e){const n={requestUri:this.params.requestUri,sessionId:this.params.sessionId,postBody:this.params.postBody,tenantId:this.params.tenantId,pendingToken:this.params.pendingToken,returnSecureToken:!0,returnIdpCredential:!0};return e&&(n.idToken=e),n}}function PR(t){return Qv(t.auth,new $h(t),t.bypassAuthState)}function AR(t){const{auth:e,user:n}=t;return Y(n,e,"internal-error"),pR(n,new $h(t),t.bypassAuthState)}async function xR(t){const{auth:e,user:n}=t;return Y(n,e,"internal-error"),hR(n,new $h(t),t.bypassAuthState)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class r1{constructor(e,n,s,o,l=!1){this.auth=e,this.resolver=s,this.user=o,this.bypassAuthState=l,this.pendingPromise=null,this.eventManager=null,this.filter=Array.isArray(n)?n:[n]}execute(){return new Promise(async(e,n)=>{this.pendingPromise={resolve:e,reject:n};try{this.eventManager=await this.resolver._initialize(this.auth),await this.onExecution(),this.eventManager.registerConsumer(this)}catch(s){this.reject(s)}})}async onAuthEvent(e){const{urlResponse:n,sessionId:s,postBody:o,tenantId:l,error:c,type:f}=e;if(c){this.reject(c);return}const p={auth:this.auth,requestUri:n,sessionId:s,tenantId:l||void 0,postBody:o||void 0,user:this.user,bypassAuthState:this.bypassAuthState};try{this.resolve(await this.getIdpTask(f)(p))}catch(g){this.reject(g)}}onError(e){this.reject(e)}getIdpTask(e){switch(e){case"signInViaPopup":case"signInViaRedirect":return PR;case"linkViaPopup":case"linkViaRedirect":return xR;case"reauthViaPopup":case"reauthViaRedirect":return AR;default:yn(this.auth,"internal-error")}}resolve(e){Ln(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.resolve(e),this.unregisterAndCleanUp()}reject(e){Ln(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.reject(e),this.unregisterAndCleanUp()}unregisterAndCleanUp(){this.eventManager&&this.eventManager.unregisterConsumer(this),this.pendingPromise=null,this.cleanUp()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const OR=new wo(2e3,1e4);async function nO(t,e,n){if(yt(t.app))return Promise.reject(nn(t,"operation-not-supported-in-this-environment"));const s=ii(t);Ul(t,e,Yi);const o=Co(s,n);return new cr(s,"signInViaPopup",e,o).executeNotNull()}async function rO(t,e,n){const s=de(t);Ul(s.auth,e,Yi);const o=Co(s.auth,n);return new cr(s.auth,"linkViaPopup",e,o,s).executeNotNull()}class cr extends r1{constructor(e,n,s,o,l){super(e,n,o,l),this.provider=s,this.authWindow=null,this.pollId=null,cr.currentPopupAction&&cr.currentPopupAction.cancel(),cr.currentPopupAction=this}async executeNotNull(){const e=await this.execute();return Y(e,this.auth,"internal-error"),e}async onExecution(){Ln(this.filter.length===1,"Popup operations only handle one event");const e=jl();this.authWindow=await this.resolver._openPopup(this.auth,this.provider,this.filter[0],e),this.authWindow.associatedEvent=e,this.resolver._originValidation(this.auth).catch(n=>{this.reject(n)}),this.resolver._isIframeWebStorageSupported(this.auth,n=>{n||this.reject(nn(this.auth,"web-storage-unsupported"))}),this.pollUserCancellation()}get eventId(){var e;return((e=this.authWindow)===null||e===void 0?void 0:e.associatedEvent)||null}cancel(){this.reject(nn(this.auth,"cancelled-popup-request"))}cleanUp(){this.authWindow&&this.authWindow.close(),this.pollId&&window.clearTimeout(this.pollId),this.authWindow=null,this.pollId=null,cr.currentPopupAction=null}pollUserCancellation(){const e=()=>{var n,s;if(!((s=(n=this.authWindow)===null||n===void 0?void 0:n.window)===null||s===void 0)&&s.closed){this.pollId=window.setTimeout(()=>{this.pollId=null,this.reject(nn(this.auth,"popup-closed-by-user"))},8e3);return}this.pollId=window.setTimeout(e,OR.get())};e()}}cr.currentPopupAction=null;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const MR="pendingRedirect",Va=new Map;class bR extends r1{constructor(e,n,s=!1){super(e,["signInViaRedirect","linkViaRedirect","reauthViaRedirect","unknown"],n,void 0,s),this.eventId=null}async execute(){let e=Va.get(this.auth._key());if(!e){try{const s=await DR(this.resolver,this.auth)?await super.execute():null;e=()=>Promise.resolve(s)}catch(n){e=()=>Promise.reject(n)}Va.set(this.auth._key(),e)}return this.bypassAuthState||Va.set(this.auth._key(),()=>Promise.resolve(null)),e()}async onAuthEvent(e){if(e.type==="signInViaRedirect")return super.onAuthEvent(e);if(e.type==="unknown"){this.resolve(null);return}if(e.eventId){const n=await this.auth._redirectUserForId(e.eventId);if(n)return this.user=n,super.onAuthEvent(e);this.resolve(null)}}async onExecution(){}cleanUp(){}}async function DR(t,e){const n=o1(e),s=s1(t);if(!await s._isAvailable())return!1;const o=await s._get(n)==="true";return await s._remove(n),o}async function i1(t,e){return s1(t)._set(o1(e),"true")}function LR(t,e){Va.set(t._key(),e)}function s1(t){return xn(t._redirectPersistence)}function o1(t){return ja(MR,t.config.apiKey,t.name)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function iO(t,e,n){return FR(t,e,n)}async function FR(t,e,n){if(yt(t.app))return Promise.reject(Mn(t));const s=ii(t);Ul(t,e,Yi),await s._initializationPromise;const o=Co(s,n);return await i1(o,s),o._openRedirect(s,e,"signInViaRedirect")}function sO(t,e,n){return UR(t,e,n)}async function UR(t,e,n){const s=de(t);Ul(s.auth,e,Yi),await s.auth._initializationPromise;const o=Co(s.auth,n);await fR(!1,s,e.providerId),await i1(o,s.auth);const l=await zR(s);return o._openRedirect(s.auth,e,"linkViaRedirect",l)}async function oO(t,e){return await ii(t)._initializationPromise,a1(t,e,!1)}async function a1(t,e,n=!1){if(yt(t.app))return Promise.reject(Mn(t));const s=ii(t),o=Co(s,e),c=await new bR(s,o,n).execute();return c&&!n&&(delete c.user._redirectEventId,await s._persistUserIfCurrent(c.user),await s._setRedirectUser(null,e)),c}async function zR(t){const e=jl(`${t.uid}:::`);return t._redirectEventId=e,await t.auth._setRedirectUser(t),await t.auth._persistUserIfCurrent(t),e}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const BR=600*1e3;class jR{constructor(e){this.auth=e,this.cachedEventUids=new Set,this.consumers=new Set,this.queuedRedirectEvent=null,this.hasHandledPotentialRedirect=!1,this.lastProcessedEventTime=Date.now()}registerConsumer(e){this.consumers.add(e),this.queuedRedirectEvent&&this.isEventForConsumer(this.queuedRedirectEvent,e)&&(this.sendToConsumer(this.queuedRedirectEvent,e),this.saveEventToCache(this.queuedRedirectEvent),this.queuedRedirectEvent=null)}unregisterConsumer(e){this.consumers.delete(e)}onEvent(e){if(this.hasEventBeenHandled(e))return!1;let n=!1;return this.consumers.forEach(s=>{this.isEventForConsumer(e,s)&&(n=!0,this.sendToConsumer(e,s),this.saveEventToCache(e))}),this.hasHandledPotentialRedirect||!VR(e)||(this.hasHandledPotentialRedirect=!0,n||(this.queuedRedirectEvent=e,n=!0)),n}sendToConsumer(e,n){var s;if(e.error&&!l1(e)){const o=((s=e.error.code)===null||s===void 0?void 0:s.split("auth/")[1])||"internal-error";n.onError(nn(this.auth,o))}else n.onAuthEvent(e)}isEventForConsumer(e,n){const s=n.eventId===null||!!e.eventId&&e.eventId===n.eventId;return n.filter.includes(e.type)&&s}hasEventBeenHandled(e){return Date.now()-this.lastProcessedEventTime>=BR&&this.cachedEventUids.clear(),this.cachedEventUids.has(d_(e))}saveEventToCache(e){this.cachedEventUids.add(d_(e)),this.lastProcessedEventTime=Date.now()}}function d_(t){return[t.type,t.eventId,t.sessionId,t.tenantId].filter(e=>e).join("-")}function l1({type:t,error:e}){return t==="unknown"&&(e==null?void 0:e.code)==="auth/no-auth-event"}function VR(t){switch(t.type){case"signInViaRedirect":case"linkViaRedirect":case"reauthViaRedirect":return!0;case"unknown":return l1(t);default:return!1}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function HR(t,e={}){return Qi(t,"GET","/v1/projects",e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const WR=/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,$R=/^https?/;async function qR(t){if(t.config.emulator)return;const{authorizedDomains:e}=await HR(t);for(const n of e)try{if(KR(n))return}catch{}yn(t,"unauthorized-domain")}function KR(t){const e=Fd(),{protocol:n,hostname:s}=new URL(e);if(t.startsWith("chrome-extension://")){const c=new URL(t);return c.hostname===""&&s===""?n==="chrome-extension:"&&t.replace("chrome-extension://","")===e.replace("chrome-extension://",""):n==="chrome-extension:"&&c.hostname===s}if(!$R.test(n))return!1;if(WR.test(t))return s===t;const o=t.replace(/\./g,"\\.");return new RegExp("^(.+\\."+o+"|"+o+")$","i").test(s)}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const GR=new wo(3e4,6e4);function h_(){const t=mn().___jsl;if(t!=null&&t.H){for(const e of Object.keys(t.H))if(t.H[e].r=t.H[e].r||[],t.H[e].L=t.H[e].L||[],t.H[e].r=[...t.H[e].L],t.CP)for(let n=0;n<t.CP.length;n++)t.CP[n]=null}}function QR(t){return new Promise((e,n)=>{var s,o,l;function c(){h_(),gapi.load("gapi.iframes",{callback:()=>{e(gapi.iframes.getContext())},ontimeout:()=>{h_(),n(nn(t,"network-request-failed"))},timeout:GR.get()})}if(!((o=(s=mn().gapi)===null||s===void 0?void 0:s.iframes)===null||o===void 0)&&o.Iframe)e(gapi.iframes.getContext());else if(!((l=mn().gapi)===null||l===void 0)&&l.load)c();else{const f=aR("iframefcb");return mn()[f]=()=>{gapi.load?c():n(nn(t,"network-request-failed"))},sR(`${oR()}?onload=${f}`).catch(p=>n(p))}}).catch(e=>{throw Ha=null,e})}let Ha=null;function YR(t){return Ha=Ha||QR(t),Ha}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const XR=new wo(5e3,15e3),JR="__/auth/iframe",ZR="emulator/auth/iframe",eN={style:{position:"absolute",top:"-100px",width:"1px",height:"1px"},"aria-hidden":"true",tabindex:"-1"},tN=new Map([["identitytoolkit.googleapis.com","p"],["staging-identitytoolkit.sandbox.googleapis.com","s"],["test-identitytoolkit.sandbox.googleapis.com","t"]]);function nN(t){const e=t.config;Y(e.authDomain,t,"auth-domain-config-required");const n=e.emulator?jh(e,ZR):`https://${t.config.authDomain}/${JR}`,s={apiKey:e.apiKey,appName:t.name,v:ei},o=tN.get(t.config.apiHost);o&&(s.eid=o);const l=t._getFrameworks();return l.length&&(s.fw=l.join(",")),`${n}?${Hi(s).slice(1)}`}async function rN(t){const e=await YR(t),n=mn().gapi;return Y(n,t,"internal-error"),e.open({where:document.body,url:nN(t),messageHandlersFilter:n.iframes.CROSS_ORIGIN_IFRAMES_FILTER,attributes:eN,dontclear:!0},s=>new Promise(async(o,l)=>{await s.restyle({setHideOnLeave:!1});const c=nn(t,"network-request-failed"),f=mn().setTimeout(()=>{l(c)},XR.get());function p(){mn().clearTimeout(f),o(s)}s.ping(p).then(p,()=>{l(c)})}))}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const iN={location:"yes",resizable:"yes",statusbar:"yes",toolbar:"no"},sN=500,oN=600,aN="_blank",lN="http://localhost";class f_{constructor(e){this.window=e,this.associatedEvent=null}close(){if(this.window)try{this.window.close()}catch{}}}function uN(t,e,n,s=sN,o=oN){const l=Math.max((window.screen.availHeight-o)/2,0).toString(),c=Math.max((window.screen.availWidth-s)/2,0).toString();let f="";const p=Object.assign(Object.assign({},iN),{width:s.toString(),height:o.toString(),top:l,left:c}),g=ct().toLowerCase();n&&(f=Bv(g)?aN:n),Uv(g)&&(e=e||lN,p.scrollbars="yes");const y=Object.entries(p).reduce((w,[R,D])=>`${w}${R}=${D},`,"");if(XT(g)&&f!=="_self")return cN(e||"",f),new f_(null);const v=window.open(e||"",f,y);Y(v,t,"popup-blocked");try{v.focus()}catch{}return new f_(v)}function cN(t,e){const n=document.createElement("a");n.href=t,n.target=e;const s=document.createEvent("MouseEvent");s.initMouseEvent("click",!0,!0,window,1,0,0,0,0,!1,!1,!1,!1,1,null),n.dispatchEvent(s)}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const dN="__/auth/handler",hN="emulator/auth/handler",fN=encodeURIComponent("fac");async function p_(t,e,n,s,o,l){Y(t.config.authDomain,t,"auth-domain-config-required"),Y(t.config.apiKey,t,"invalid-api-key");const c={apiKey:t.config.apiKey,appName:t.name,authType:n,redirectUrl:s,v:ei,eventId:o};if(e instanceof Yi){e.setDefaultLanguage(t.languageCode),c.providerId=e.providerId||"",qa(e.getCustomParameters())||(c.customParameters=JSON.stringify(e.getCustomParameters()));for(const[y,v]of Object.entries({}))c[y]=v}if(e instanceof ko){const y=e.getScopes().filter(v=>v!=="");y.length>0&&(c.scopes=y.join(","))}t.tenantId&&(c.tid=t.tenantId);const f=c;for(const y of Object.keys(f))f[y]===void 0&&delete f[y];const p=await t._getAppCheckToken(),g=p?`#${fN}=${encodeURIComponent(p)}`:"";return`${pN(t)}?${Hi(f).slice(1)}${g}`}function pN({config:t}){return t.emulator?jh(t,hN):`https://${t.authDomain}/${dN}`}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const sd="webStorageSupport";class mN{constructor(){this.eventManagers={},this.iframes={},this.originValidationPromises={},this._redirectPersistence=_R,this._completeRedirectFn=a1,this._overrideRedirectResult=LR}async _openPopup(e,n,s,o){var l;Ln((l=this.eventManagers[e._key()])===null||l===void 0?void 0:l.manager,"_initialize() not called before _openPopup()");const c=await p_(e,n,s,Fd(),o);return uN(e,c,jl())}async _openRedirect(e,n,s,o){await this._originValidation(e);const l=await p_(e,n,s,Fd(),o);return wR(l),new Promise(()=>{})}_initialize(e){const n=e._key();if(this.eventManagers[n]){const{manager:o,promise:l}=this.eventManagers[n];return o?Promise.resolve(o):(Ln(l,"If manager is not set, promise should be"),l)}const s=this.initAndGetManager(e);return this.eventManagers[n]={promise:s},s.catch(()=>{delete this.eventManagers[n]}),s}async initAndGetManager(e){const n=await rN(e),s=new jR(e);return n.register("authEvent",o=>(Y(o==null?void 0:o.authEvent,e,"invalid-auth-event"),{status:s.onEvent(o.authEvent)?"ACK":"ERROR"}),gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER),this.eventManagers[e._key()]={manager:s},this.iframes[e._key()]=n,s}_isIframeWebStorageSupported(e,n){this.iframes[e._key()].send(sd,{type:sd},o=>{var l;const c=(l=o==null?void 0:o[0])===null||l===void 0?void 0:l[sd];c!==void 0&&n(!!c),yn(e,"internal-error")},gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER)}_originValidation(e){const n=e._key();return this.originValidationPromises[n]||(this.originValidationPromises[n]=qR(e)),this.originValidationPromises[n]}get _shouldInitProactively(){return $v()||zv()||Hh()}}const aO=mN;var m_="@firebase/auth",g_="1.10.8";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class gN{constructor(e){this.auth=e,this.internalListeners=new Map}getUid(){var e;return this.assertAuthConfigured(),((e=this.auth.currentUser)===null||e===void 0?void 0:e.uid)||null}async getToken(e){return this.assertAuthConfigured(),await this.auth._initializationPromise,this.auth.currentUser?{accessToken:await this.auth.currentUser.getIdToken(e)}:null}addAuthTokenListener(e){if(this.assertAuthConfigured(),this.internalListeners.has(e))return;const n=this.auth.onIdTokenChanged(s=>{e((s==null?void 0:s.stsTokenManager.accessToken)||null)});this.internalListeners.set(e,n),this.updateProactiveRefresh()}removeAuthTokenListener(e){this.assertAuthConfigured();const n=this.internalListeners.get(e);n&&(this.internalListeners.delete(e),n(),this.updateProactiveRefresh())}assertAuthConfigured(){Y(this.auth._initializationPromise,"dependent-sdk-initialized-before-auth")}updateProactiveRefresh(){this.internalListeners.size>0?this.auth._startProactiveRefresh():this.auth._stopProactiveRefresh()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function _N(t){switch(t){case"Node":return"node";case"ReactNative":return"rn";case"Worker":return"webworker";case"Cordova":return"cordova";case"WebExtension":return"web-extension";default:return}}function yN(t){rn(new kt("auth",(e,{options:n})=>{const s=e.getProvider("app").getImmediate(),o=e.getProvider("heartbeat"),l=e.getProvider("app-check-internal"),{apiKey:c,authDomain:f}=s.options;Y(c&&!c.includes(":"),"invalid-api-key",{appName:s.name});const p={apiKey:c,authDomain:f,clientPlatform:t,apiHost:"identitytoolkit.googleapis.com",tokenApiHost:"securetoken.googleapis.com",apiScheme:"https",sdkClientVersion:qv(t)},g=new rR(s,o,l,p);return lR(g,n),g},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,n,s)=>{e.getProvider("auth-internal").initialize()})),rn(new kt("auth-internal",e=>{const n=ii(e.getProvider("auth").getImmediate());return(s=>new gN(s))(n)},"PRIVATE").setInstantiationMode("EXPLICIT")),wt(m_,g_,_N(t)),wt(m_,g_,"esm2017")}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const vN=300;Gw("authIdTokenMaxAge");function wN(){var t,e;return(e=(t=document.getElementsByTagName("head"))===null||t===void 0?void 0:t[0])!==null&&e!==void 0?e:document}iR({loadJS(t){return new Promise((e,n)=>{const s=document.createElement("script");s.setAttribute("src",t),s.onload=e,s.onerror=o=>{const l=nn("internal-error");l.customData=o,n(l)},s.type="text/javascript",s.charset="UTF-8",wN().appendChild(s)})},gapiScript:"https://apis.google.com/js/api.js",recaptchaV2Script:"https://www.google.com/recaptcha/api.js",recaptchaEnterpriseScript:"https://www.google.com/recaptcha/enterprise.js?render="});yN("Browser");const u1="@firebase/installations",qh="0.6.18";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const c1=1e4,d1=`w:${qh}`,h1="FIS_v2",kN="https://firebaseinstallations.googleapis.com/v1",EN=3600*1e3,CN="installations",SN="Installations";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const IN={"missing-app-config-values":'Missing App configuration value: "{$valueName}"',"not-registered":"Firebase Installation is not registered.","installation-not-found":"Firebase Installation not found.","request-failed":'{$requestName} request failed with error "{$serverCode} {$serverStatus}: {$serverMessage}"',"app-offline":"Could not process request. Application offline.","delete-pending-registration":"Can't delete installation while there is a pending registration request."},Qr=new Zr(CN,SN,IN);function f1(t){return t instanceof vn&&t.code.includes("request-failed")}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function p1({projectId:t}){return`${kN}/projects/${t}/installations`}function m1(t){return{token:t.token,requestStatus:2,expiresIn:RN(t.expiresIn),creationTime:Date.now()}}async function g1(t,e){const s=(await e.json()).error;return Qr.create("request-failed",{requestName:t,serverCode:s.code,serverMessage:s.message,serverStatus:s.status})}function _1({apiKey:t}){return new Headers({"Content-Type":"application/json",Accept:"application/json","x-goog-api-key":t})}function TN(t,{refreshToken:e}){const n=_1(t);return n.append("Authorization",NN(e)),n}async function y1(t){const e=await t();return e.status>=500&&e.status<600?t():e}function RN(t){return Number(t.replace("s","000"))}function NN(t){return`${h1} ${t}`}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function PN({appConfig:t,heartbeatServiceProvider:e},{fid:n}){const s=p1(t),o=_1(t),l=e.getImmediate({optional:!0});if(l){const g=await l.getHeartbeatsHeader();g&&o.append("x-firebase-client",g)}const c={fid:n,authVersion:h1,appId:t.appId,sdkVersion:d1},f={method:"POST",headers:o,body:JSON.stringify(c)},p=await y1(()=>fetch(s,f));if(p.ok){const g=await p.json();return{fid:g.fid||n,registrationStatus:2,refreshToken:g.refreshToken,authToken:m1(g.authToken)}}else throw await g1("Create Installation",p)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function v1(t){return new Promise(e=>{setTimeout(e,t)})}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function AN(t){return btoa(String.fromCharCode(...t)).replace(/\+/g,"-").replace(/\//g,"_")}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const xN=/^[cdef][\w-]{21}$/,Bd="";function ON(){try{const t=new Uint8Array(17);(self.crypto||self.msCrypto).getRandomValues(t),t[0]=112+t[0]%16;const n=MN(t);return xN.test(n)?n:Bd}catch{return Bd}}function MN(t){return AN(t).substr(0,22)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Hl(t){return`${t.appName}!${t.appId}`}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const w1=new Map;function k1(t,e){const n=Hl(t);E1(n,e),bN(n,e)}function E1(t,e){const n=w1.get(t);if(n)for(const s of n)s(e)}function bN(t,e){const n=DN();n&&n.postMessage({key:t,fid:e}),LN()}let zr=null;function DN(){return!zr&&"BroadcastChannel"in self&&(zr=new BroadcastChannel("[Firebase] FID Change"),zr.onmessage=t=>{E1(t.data.key,t.data.fid)}),zr}function LN(){w1.size===0&&zr&&(zr.close(),zr=null)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const FN="firebase-installations-database",UN=1,Yr="firebase-installations-store";let od=null;function Kh(){return od||(od=ml(FN,UN,{upgrade:(t,e)=>{switch(e){case 0:t.createObjectStore(Yr)}}})),od}async function fl(t,e){const n=Hl(t),o=(await Kh()).transaction(Yr,"readwrite"),l=o.objectStore(Yr),c=await l.get(n);return await l.put(e,n),await o.done,(!c||c.fid!==e.fid)&&k1(t,e.fid),e}async function C1(t){const e=Hl(t),s=(await Kh()).transaction(Yr,"readwrite");await s.objectStore(Yr).delete(e),await s.done}async function Wl(t,e){const n=Hl(t),o=(await Kh()).transaction(Yr,"readwrite"),l=o.objectStore(Yr),c=await l.get(n),f=e(c);return f===void 0?await l.delete(n):await l.put(f,n),await o.done,f&&(!c||c.fid!==f.fid)&&k1(t,f.fid),f}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Gh(t){let e;const n=await Wl(t.appConfig,s=>{const o=zN(s),l=BN(t,o);return e=l.registrationPromise,l.installationEntry});return n.fid===Bd?{installationEntry:await e}:{installationEntry:n,registrationPromise:e}}function zN(t){const e=t||{fid:ON(),registrationStatus:0};return S1(e)}function BN(t,e){if(e.registrationStatus===0){if(!navigator.onLine){const o=Promise.reject(Qr.create("app-offline"));return{installationEntry:e,registrationPromise:o}}const n={fid:e.fid,registrationStatus:1,registrationTime:Date.now()},s=jN(t,n);return{installationEntry:n,registrationPromise:s}}else return e.registrationStatus===1?{installationEntry:e,registrationPromise:VN(t)}:{installationEntry:e}}async function jN(t,e){try{const n=await PN(t,e);return fl(t.appConfig,n)}catch(n){throw f1(n)&&n.customData.serverCode===409?await C1(t.appConfig):await fl(t.appConfig,{fid:e.fid,registrationStatus:0}),n}}async function VN(t){let e=await __(t.appConfig);for(;e.registrationStatus===1;)await v1(100),e=await __(t.appConfig);if(e.registrationStatus===0){const{installationEntry:n,registrationPromise:s}=await Gh(t);return s||n}return e}function __(t){return Wl(t,e=>{if(!e)throw Qr.create("installation-not-found");return S1(e)})}function S1(t){return HN(t)?{fid:t.fid,registrationStatus:0}:t}function HN(t){return t.registrationStatus===1&&t.registrationTime+c1<Date.now()}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function WN({appConfig:t,heartbeatServiceProvider:e},n){const s=$N(t,n),o=TN(t,n),l=e.getImmediate({optional:!0});if(l){const g=await l.getHeartbeatsHeader();g&&o.append("x-firebase-client",g)}const c={installation:{sdkVersion:d1,appId:t.appId}},f={method:"POST",headers:o,body:JSON.stringify(c)},p=await y1(()=>fetch(s,f));if(p.ok){const g=await p.json();return m1(g)}else throw await g1("Generate Auth Token",p)}function $N(t,{fid:e}){return`${p1(t)}/${e}/authTokens:generate`}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Qh(t,e=!1){let n;const s=await Wl(t.appConfig,l=>{if(!I1(l))throw Qr.create("not-registered");const c=l.authToken;if(!e&&GN(c))return l;if(c.requestStatus===1)return n=qN(t,e),l;{if(!navigator.onLine)throw Qr.create("app-offline");const f=YN(l);return n=KN(t,f),f}});return n?await n:s.authToken}async function qN(t,e){let n=await y_(t.appConfig);for(;n.authToken.requestStatus===1;)await v1(100),n=await y_(t.appConfig);const s=n.authToken;return s.requestStatus===0?Qh(t,e):s}function y_(t){return Wl(t,e=>{if(!I1(e))throw Qr.create("not-registered");const n=e.authToken;return XN(n)?Object.assign(Object.assign({},e),{authToken:{requestStatus:0}}):e})}async function KN(t,e){try{const n=await WN(t,e),s=Object.assign(Object.assign({},e),{authToken:n});return await fl(t.appConfig,s),n}catch(n){if(f1(n)&&(n.customData.serverCode===401||n.customData.serverCode===404))await C1(t.appConfig);else{const s=Object.assign(Object.assign({},e),{authToken:{requestStatus:0}});await fl(t.appConfig,s)}throw n}}function I1(t){return t!==void 0&&t.registrationStatus===2}function GN(t){return t.requestStatus===2&&!QN(t)}function QN(t){const e=Date.now();return e<t.creationTime||t.creationTime+t.expiresIn<e+EN}function YN(t){const e={requestStatus:1,requestTime:Date.now()};return Object.assign(Object.assign({},t),{authToken:e})}function XN(t){return t.requestStatus===1&&t.requestTime+c1<Date.now()}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function JN(t){const e=t,{installationEntry:n,registrationPromise:s}=await Gh(e);return s?s.catch(console.error):Qh(e).catch(console.error),n.fid}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function ZN(t,e=!1){const n=t;return await eP(n),(await Qh(n,e)).token}async function eP(t){const{registrationPromise:e}=await Gh(t);e&&await e}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function tP(t){if(!t||!t.options)throw ad("App Configuration");if(!t.name)throw ad("App Name");const e=["projectId","apiKey","appId"];for(const n of e)if(!t.options[n])throw ad(n);return{appName:t.name,projectId:t.options.projectId,apiKey:t.options.apiKey,appId:t.options.appId}}function ad(t){return Qr.create("missing-app-config-values",{valueName:t})}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const T1="installations",nP="installations-internal",rP=t=>{const e=t.getProvider("app").getImmediate(),n=tP(e),s=Wi(e,"heartbeat");return{app:e,appConfig:n,heartbeatServiceProvider:s,_delete:()=>Promise.resolve()}},iP=t=>{const e=t.getProvider("app").getImmediate(),n=Wi(e,T1).getImmediate();return{getId:()=>JN(n),getToken:o=>ZN(n,o)}};function sP(){rn(new kt(T1,rP,"PUBLIC")),rn(new kt(nP,iP,"PRIVATE"))}sP();wt(u1,qh);wt(u1,qh,"esm2017");/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const oP="/firebase-messaging-sw.js",aP="/firebase-cloud-messaging-push-scope",R1="BDOU99-h67HcA6JeFXHbSNMu7e2yNNu3RzoMj8TM4W88jITfq7ZmPvIM1Iv-4_l2LxQcYwhqby2xGpWwzjfAnG4",lP="https://fcmregistrations.googleapis.com/v1",N1="google.c.a.c_id",uP="google.c.a.c_l",cP="google.c.a.ts",dP="google.c.a.e",v_=1e4;var w_;(function(t){t[t.DATA_MESSAGE=1]="DATA_MESSAGE",t[t.DISPLAY_NOTIFICATION=3]="DISPLAY_NOTIFICATION"})(w_||(w_={}));/**
 * @license
 * Copyright 2018 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License"); you may not use this file except
 * in compliance with the License. You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under the License
 * is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express
 * or implied. See the License for the specific language governing permissions and limitations under
 * the License.
 */var ao;(function(t){t.PUSH_RECEIVED="push-received",t.NOTIFICATION_CLICKED="notification-clicked"})(ao||(ao={}));/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Nn(t){const e=new Uint8Array(t);return btoa(String.fromCharCode(...e)).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_")}function hP(t){const e="=".repeat((4-t.length%4)%4),n=(t+e).replace(/\-/g,"+").replace(/_/g,"/"),s=atob(n),o=new Uint8Array(s.length);for(let l=0;l<s.length;++l)o[l]=s.charCodeAt(l);return o}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ld="fcm_token_details_db",fP=5,k_="fcm_token_object_Store";async function pP(t){if("databases"in indexedDB&&!(await indexedDB.databases()).map(l=>l.name).includes(ld))return null;let e=null;return(await ml(ld,fP,{upgrade:async(s,o,l,c)=>{var f;if(o<2||!s.objectStoreNames.contains(k_))return;const p=c.objectStore(k_),g=await p.index("fcmSenderId").get(t);if(await p.clear(),!!g){if(o===2){const y=g;if(!y.auth||!y.p256dh||!y.endpoint)return;e={token:y.fcmToken,createTime:(f=y.createTime)!==null&&f!==void 0?f:Date.now(),subscriptionOptions:{auth:y.auth,p256dh:y.p256dh,endpoint:y.endpoint,swScope:y.swScope,vapidKey:typeof y.vapidKey=="string"?y.vapidKey:Nn(y.vapidKey)}}}else if(o===3){const y=g;e={token:y.fcmToken,createTime:y.createTime,subscriptionOptions:{auth:Nn(y.auth),p256dh:Nn(y.p256dh),endpoint:y.endpoint,swScope:y.swScope,vapidKey:Nn(y.vapidKey)}}}else if(o===4){const y=g;e={token:y.fcmToken,createTime:y.createTime,subscriptionOptions:{auth:Nn(y.auth),p256dh:Nn(y.p256dh),endpoint:y.endpoint,swScope:y.swScope,vapidKey:Nn(y.vapidKey)}}}}}})).close(),await qc(ld),await qc("fcm_vapid_details_db"),await qc("undefined"),mP(e)?e:null}function mP(t){if(!t||!t.subscriptionOptions)return!1;const{subscriptionOptions:e}=t;return typeof t.createTime=="number"&&t.createTime>0&&typeof t.token=="string"&&t.token.length>0&&typeof e.auth=="string"&&e.auth.length>0&&typeof e.p256dh=="string"&&e.p256dh.length>0&&typeof e.endpoint=="string"&&e.endpoint.length>0&&typeof e.swScope=="string"&&e.swScope.length>0&&typeof e.vapidKey=="string"&&e.vapidKey.length>0}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const gP="firebase-messaging-database",_P=1,Xr="firebase-messaging-store";let ud=null;function Yh(){return ud||(ud=ml(gP,_P,{upgrade:(t,e)=>{switch(e){case 0:t.createObjectStore(Xr)}}})),ud}async function P1(t){const e=Jh(t),s=await(await Yh()).transaction(Xr).objectStore(Xr).get(e);if(s)return s;{const o=await pP(t.appConfig.senderId);if(o)return await Xh(t,o),o}}async function Xh(t,e){const n=Jh(t),o=(await Yh()).transaction(Xr,"readwrite");return await o.objectStore(Xr).put(e,n),await o.done,e}async function yP(t){const e=Jh(t),s=(await Yh()).transaction(Xr,"readwrite");await s.objectStore(Xr).delete(e),await s.done}function Jh({appConfig:t}){return t.appId}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const vP={"missing-app-config-values":'Missing App configuration value: "{$valueName}"',"only-available-in-window":"This method is available in a Window context.","only-available-in-sw":"This method is available in a service worker context.","permission-default":"The notification permission was not granted and dismissed instead.","permission-blocked":"The notification permission was not granted and blocked instead.","unsupported-browser":"This browser doesn't support the API's required to use the Firebase SDK.","indexed-db-unsupported":"This browser doesn't support indexedDb.open() (ex. Safari iFrame, Firefox Private Browsing, etc)","failed-service-worker-registration":"We are unable to register the default service worker. {$browserErrorMessage}","token-subscribe-failed":"A problem occurred while subscribing the user to FCM: {$errorInfo}","token-subscribe-no-token":"FCM returned no token when subscribing the user to push.","token-unsubscribe-failed":"A problem occurred while unsubscribing the user from FCM: {$errorInfo}","token-update-failed":"A problem occurred while updating the user from FCM: {$errorInfo}","token-update-no-token":"FCM returned no token when updating the user to push.","use-sw-after-get-token":"The useServiceWorker() method may only be called once and must be called before calling getToken() to ensure your service worker is used.","invalid-sw-registration":"The input to useServiceWorker() must be a ServiceWorkerRegistration.","invalid-bg-handler":"The input to setBackgroundMessageHandler() must be a function.","invalid-vapid-key":"The public VAPID key must be a string.","use-vapid-key-after-get-token":"The usePublicVapidKey() method may only be called once and must be called before calling getToken() to ensure your VAPID key is used."},it=new Zr("messaging","Messaging",vP);/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function wP(t,e){const n=await ef(t),s=x1(e),o={method:"POST",headers:n,body:JSON.stringify(s)};let l;try{l=await(await fetch(Zh(t.appConfig),o)).json()}catch(c){throw it.create("token-subscribe-failed",{errorInfo:c==null?void 0:c.toString()})}if(l.error){const c=l.error.message;throw it.create("token-subscribe-failed",{errorInfo:c})}if(!l.token)throw it.create("token-subscribe-no-token");return l.token}async function kP(t,e){const n=await ef(t),s=x1(e.subscriptionOptions),o={method:"PATCH",headers:n,body:JSON.stringify(s)};let l;try{l=await(await fetch(`${Zh(t.appConfig)}/${e.token}`,o)).json()}catch(c){throw it.create("token-update-failed",{errorInfo:c==null?void 0:c.toString()})}if(l.error){const c=l.error.message;throw it.create("token-update-failed",{errorInfo:c})}if(!l.token)throw it.create("token-update-no-token");return l.token}async function A1(t,e){const s={method:"DELETE",headers:await ef(t)};try{const l=await(await fetch(`${Zh(t.appConfig)}/${e}`,s)).json();if(l.error){const c=l.error.message;throw it.create("token-unsubscribe-failed",{errorInfo:c})}}catch(o){throw it.create("token-unsubscribe-failed",{errorInfo:o==null?void 0:o.toString()})}}function Zh({projectId:t}){return`${lP}/projects/${t}/registrations`}async function ef({appConfig:t,installations:e}){const n=await e.getToken();return new Headers({"Content-Type":"application/json",Accept:"application/json","x-goog-api-key":t.apiKey,"x-goog-firebase-installations-auth":`FIS ${n}`})}function x1({p256dh:t,auth:e,endpoint:n,vapidKey:s}){const o={web:{endpoint:n,auth:e,p256dh:t}};return s!==R1&&(o.web.applicationPubKey=s),o}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const EP=10080*60*1e3;async function CP(t){const e=await TP(t.swRegistration,t.vapidKey),n={vapidKey:t.vapidKey,swScope:t.swRegistration.scope,endpoint:e.endpoint,auth:Nn(e.getKey("auth")),p256dh:Nn(e.getKey("p256dh"))},s=await P1(t.firebaseDependencies);if(s){if(RP(s.subscriptionOptions,n))return Date.now()>=s.createTime+EP?IP(t,{token:s.token,createTime:Date.now(),subscriptionOptions:n}):s.token;try{await A1(t.firebaseDependencies,s.token)}catch(o){console.warn(o)}return E_(t.firebaseDependencies,n)}else return E_(t.firebaseDependencies,n)}async function SP(t){const e=await P1(t.firebaseDependencies);e&&(await A1(t.firebaseDependencies,e.token),await yP(t.firebaseDependencies));const n=await t.swRegistration.pushManager.getSubscription();return n?n.unsubscribe():!0}async function IP(t,e){try{const n=await kP(t.firebaseDependencies,e),s=Object.assign(Object.assign({},e),{token:n,createTime:Date.now()});return await Xh(t.firebaseDependencies,s),n}catch(n){throw n}}async function E_(t,e){const s={token:await wP(t,e),createTime:Date.now(),subscriptionOptions:e};return await Xh(t,s),s.token}async function TP(t,e){const n=await t.pushManager.getSubscription();return n||t.pushManager.subscribe({userVisibleOnly:!0,applicationServerKey:hP(e)})}function RP(t,e){const n=e.vapidKey===t.vapidKey,s=e.endpoint===t.endpoint,o=e.auth===t.auth,l=e.p256dh===t.p256dh;return n&&s&&o&&l}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function C_(t){const e={from:t.from,collapseKey:t.collapse_key,messageId:t.fcmMessageId};return NP(e,t),PP(e,t),AP(e,t),e}function NP(t,e){if(!e.notification)return;t.notification={};const n=e.notification.title;n&&(t.notification.title=n);const s=e.notification.body;s&&(t.notification.body=s);const o=e.notification.image;o&&(t.notification.image=o);const l=e.notification.icon;l&&(t.notification.icon=l)}function PP(t,e){e.data&&(t.data=e.data)}function AP(t,e){var n,s,o,l,c;if(!e.fcmOptions&&!(!((n=e.notification)===null||n===void 0)&&n.click_action))return;t.fcmOptions={};const f=(o=(s=e.fcmOptions)===null||s===void 0?void 0:s.link)!==null&&o!==void 0?o:(l=e.notification)===null||l===void 0?void 0:l.click_action;f&&(t.fcmOptions.link=f);const p=(c=e.fcmOptions)===null||c===void 0?void 0:c.analytics_label;p&&(t.fcmOptions.analyticsLabel=p)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function xP(t){return typeof t=="object"&&!!t&&N1 in t}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function OP(t){if(!t||!t.options)throw cd("App Configuration Object");if(!t.name)throw cd("App Name");const e=["projectId","apiKey","appId","messagingSenderId"],{options:n}=t;for(const s of e)if(!n[s])throw cd(s);return{appName:t.name,projectId:n.projectId,apiKey:n.apiKey,appId:n.appId,senderId:n.messagingSenderId}}function cd(t){return it.create("missing-app-config-values",{valueName:t})}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class MP{constructor(e,n,s){this.deliveryMetricsExportedToBigQueryEnabled=!1,this.onBackgroundMessageHandler=null,this.onMessageHandler=null,this.logEvents=[],this.isLogServiceStarted=!1;const o=OP(e);this.firebaseDependencies={app:e,appConfig:o,installations:n,analyticsProvider:s}}_delete(){return Promise.resolve()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function O1(t){try{t.swRegistration=await navigator.serviceWorker.register(oP,{scope:aP}),t.swRegistration.update().catch(()=>{}),await bP(t.swRegistration)}catch(e){throw it.create("failed-service-worker-registration",{browserErrorMessage:e==null?void 0:e.message})}}async function bP(t){return new Promise((e,n)=>{const s=setTimeout(()=>n(new Error(`Service worker not registered after ${v_} ms`)),v_),o=t.installing||t.waiting;t.active?(clearTimeout(s),e()):o?o.onstatechange=l=>{var c;((c=l.target)===null||c===void 0?void 0:c.state)==="activated"&&(o.onstatechange=null,clearTimeout(s),e())}:(clearTimeout(s),n(new Error("No incoming service worker found.")))})}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function DP(t,e){if(!e&&!t.swRegistration&&await O1(t),!(!e&&t.swRegistration)){if(!(e instanceof ServiceWorkerRegistration))throw it.create("invalid-sw-registration");t.swRegistration=e}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function LP(t,e){e?t.vapidKey=e:t.vapidKey||(t.vapidKey=R1)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function M1(t,e){if(!navigator)throw it.create("only-available-in-window");if(Notification.permission==="default"&&await Notification.requestPermission(),Notification.permission!=="granted")throw it.create("permission-blocked");return await LP(t,e==null?void 0:e.vapidKey),await DP(t,e==null?void 0:e.serviceWorkerRegistration),CP(t)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function FP(t,e,n){const s=UP(e);(await t.firebaseDependencies.analyticsProvider.get()).logEvent(s,{message_id:n[N1],message_name:n[uP],message_time:n[cP],message_device_time:Math.floor(Date.now()/1e3)})}function UP(t){switch(t){case ao.NOTIFICATION_CLICKED:return"notification_open";case ao.PUSH_RECEIVED:return"notification_foreground";default:throw new Error}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function zP(t,e){const n=e.data;if(!n.isFirebaseMessaging)return;t.onMessageHandler&&n.messageType===ao.PUSH_RECEIVED&&(typeof t.onMessageHandler=="function"?t.onMessageHandler(C_(n)):t.onMessageHandler.next(C_(n)));const s=n.data;xP(s)&&s[dP]==="1"&&await FP(t,n.messageType,s)}const S_="@firebase/messaging",I_="0.12.22";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const BP=t=>{const e=new MP(t.getProvider("app").getImmediate(),t.getProvider("installations-internal").getImmediate(),t.getProvider("analytics-internal"));return navigator.serviceWorker.addEventListener("message",n=>zP(e,n)),e},jP=t=>{const e=t.getProvider("messaging").getImmediate();return{getToken:s=>M1(e,s)}};function VP(){rn(new kt("messaging",BP,"PUBLIC")),rn(new kt("messaging-internal",jP,"PRIVATE")),wt(S_,I_),wt(S_,I_,"esm2017")}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function HP(){try{await z_()}catch{return!1}return typeof window<"u"&&U_()&&tk()&&"serviceWorker"in navigator&&"PushManager"in window&&"Notification"in window&&"fetch"in window&&ServiceWorkerRegistration.prototype.hasOwnProperty("showNotification")&&PushSubscription.prototype.hasOwnProperty("getKey")}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function WP(t){if(!navigator)throw it.create("only-available-in-window");return t.swRegistration||await O1(t),SP(t)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function lO(t=Kd()){return HP().then(e=>{if(!e)throw it.create("unsupported-browser")},e=>{throw it.create("indexed-db-unsupported")}),Wi(de(t),"messaging").getImmediate()}async function uO(t,e){return t=de(t),M1(t,e)}function cO(t){return t=de(t),WP(t)}VP();export{nx as $,rA as A,lA as B,hA as C,NA as D,OA as E,DA as F,bA as G,LA as H,FA as I,UA as J,zA as K,BA as L,jA as M,sr as N,VA as O,HA as P,WA as Q,$A as R,qA as S,KA as T,GA as U,QA as V,YA as W,XA as X,JA as Y,ex as Z,ZA as _,iA as a,iI as a$,tx as a0,rx as a1,ix as a2,sx as a3,ox as a4,ax as a5,ux as a6,lx as a7,cx as a8,dx as a9,Lx as aA,Fx as aB,Ux as aC,zx as aD,Bx as aE,jx as aF,Vx as aG,Hx as aH,Wx as aI,$x as aJ,qx as aK,Kx as aL,eO as aM,aO as aN,Fw as aO,$P as aP,eA as aQ,cO as aR,E2 as aS,nI as aT,T_ as aU,ZP as aV,lO as aW,oO as aX,nA as aY,uO as aZ,rI as a_,hx as aa,fx as ab,px as ac,mx as ad,gx as ae,_x as af,yx as ag,vx as ah,wx as ai,KP as aj,GP as ak,kx as al,Ex as am,Cx as an,Sx as ao,Tx as ap,Ix as aq,Nx as ar,Rx as as,Px as at,Ax as au,xx as av,Ox as aw,Mx as ax,bx as ay,Dx as az,sA as b,YP as b0,tO as b1,aE as b2,Qx as b3,HP as b4,qP as b5,rO as b6,sO as b7,JP as b8,R2 as b9,Jx as ba,av as bb,_2 as bc,Gx as bd,xi as be,ov as bf,tA as bg,y2 as bh,cI as bi,Ph as bj,Yx as bk,Xx as bl,nO as bm,iO as bn,Zx as bo,k2 as bp,XP as bq,oA as c,aA as d,uA as e,cA as f,dA as g,fA as h,pA as i,mA as j,gA as k,_A as l,yA as m,vA as n,kA as o,wA as p,EA as q,CA as r,SA as s,IA as t,TA as u,RA as v,PA as w,AA as x,xA as y,MA as z};
